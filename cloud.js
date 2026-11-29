/* cloud.js — contas, perfil, save na nuvem, amigos e mensagens (Supabase Auth + Postgres + RPC).
   Tudo que mexe em economia/amizade passa por funções SQL (RPC) validadas no servidor; o navegador
   só tem a chave publishable e as políticas RLS decidem o que cada conta enxerga. */
(function () {
  'use strict';
  const cfg = window.CAOS || {}, C = { _l: {} };
  let sb = null, session = null, profile = null, ver = 0, dirty = false, pushing = false, lastPush = 0, G = null, dbCh = null;
  C.onEvt = (e, f) => ((C._l[e] = C._l[e] || new Set()).add(f), () => C._l[e].delete(f));
  const emit = (e, a) => (C._l[e] || []).forEach(f => { try { f(a) } catch (_) {} });

  C.client = function () {
    if (sb) return sb;
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY || /COLE_/.test(cfg.SUPABASE_KEY) || !window.supabase) return null;
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 20 } } });
    sb.auth.onAuthStateChange((ev, s) => { session = s; setTimeout(() => emit('auth', ev), 0) }); // sem await dentro do callback
    return sb;
  };
  C.session = () => session; C.uid = () => (session && session.user.id) || null;
  C.profile = () => profile; C.isGuest = () => !!(session && session.user.is_anonymous);
  C.status = () => !sb ? 'offline' : !session ? 'out' : session.user.is_anonymous ? 'guest' : 'user';
  const errMsg = e => (e && e.message) || 'erro de rede';

  C.init = async function (game) {
    G = game; if (!C.client()) return;
    try { const { data } = await sb.auth.getSession(); session = data.session; if (session) await afterLogin() } catch (_) {}
    emit('auth', 'INIT');
  };

  async function afterLogin() {
    const uid = C.uid(); if (!uid) return;
    const [p, s] = await Promise.all([sb.from('profiles').select('*').eq('id', uid).maybeSingle(), sb.from('saves').select('data,version').eq('user_id', uid).maybeSingle()]);
    profile = p.data || null;
    if (profile) { G.setName(profile.username) }
    const loc = G.getSave(), row = s.data;
    if (!row) { // conta nova: sobe o progresso deste aparelho (se ele não é de outra conta)
      if (!loc.owner || loc.owner === uid) { ver = 0; dirty = true; await C.push() } else { G.applySave({}); ver = 0 }
    } else if (loc.owner === uid && loc.ver === row.version) { ver = row.version; dirty = true; await C.push() }
    else { try { localStorage.setItem('caos_bak', JSON.stringify(loc.data)) } catch (_) {} G.applySave(Object.assign({}, row.data, { owner: uid, ver: row.version })); ver = row.version }
    subscribeDb(); emit('ready');
  }

  C.signUp = async function (email, password, username) {
    if (!C.client()) return { ok: false, msg: 'Supabase não configurado' };
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username } } });
    if (error) return { ok: false, msg: errMsg(error) };
    if (!data.session) return { ok: true, confirm: true };
    await afterLogin(); return { ok: true };
  };
  C.signIn = async function (email, password) {
    if (!C.client()) return { ok: false, msg: 'Supabase não configurado' };
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, msg: errMsg(error) };
    await afterLogin(); return { ok: true };
  };
  C.guest = async function (username) {
    if (!C.client()) return { ok: false, msg: 'Supabase não configurado' };
    if (session) return { ok: true };
    const { error } = await sb.auth.signInAnonymously({ options: { data: { username: username || '' } } });
    if (error) return { ok: false, msg: errMsg(error) };
    await afterLogin(); return { ok: true };
  };
  C.signOut = async function () {
    await C.push(true); unsub();
    try { await sb.auth.signOut() } catch (_) {}
    try { localStorage.removeItem('caos') } catch (_) {}
    location.reload();
  };

  // ---- save na nuvem (autosave + controle de concorrência por versão) ----
  C.markDirty = () => { dirty = true };
  C.push = async function (force) {
    if (!sb || !session || pushing || (!dirty && !force)) return;
    pushing = true; lastPush = Date.now();
    try {
      const s = G.getSave(), { data, error } = await sb.rpc('save_progress', { p_data: s.data, p_expected: ver });
      if (error) throw error;
      if (data.ok) { ver = data.version; dirty = false; G.setMeta(C.uid(), ver); emit('saved') }
      else { // servidor vence: outro aparelho avançou ou ganho suspeito
        G.applySave(Object.assign({}, data.data, { owner: C.uid(), ver: data.version })); ver = data.version; dirty = false;
        emit('restored', data.reason);
      }
    } catch (_) { /* sem rede: continua marcado como sujo e tenta de novo */ } finally { pushing = false }
  };
  setInterval(() => { if (dirty && Date.now() - lastPush > 15000) C.push() }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) C.push() });
  addEventListener('pagehide', () => C.push());
  addEventListener('online', () => C.push());

  // ---- amigos / mensagens ----
  const rpc = async (fn, a) => { try { const { data, error } = await sb.rpc(fn, a); if (error) return { ok: false, reason: errMsg(error) }; return data } catch (e) { return { ok: false, reason: errMsg(e) } } };
  C.request = name => rpc('friend_request', { p_username: name });
  C.respond = (id, accept) => rpc('friend_respond', { p_id: id, p_accept: accept });
  C.unfriend = id => rpc('friend_remove', { p_id: id });
  C.sendDm = (to, body) => rpc('send_dm', { p_to: to, p_body: body });
  C.setUsername = async name => { const r = await rpc('set_username', { p_name: name }); if (r.ok) { profile = Object.assign({}, profile, { username: r.username }); G.setName(r.username) } return r };
  C.friends = async function () {
    const me = C.uid(); if (!me) return [];
    const { data: rows } = await sb.from('friendships').select('id,requester,addressee,status'); if (!rows || !rows.length) return [];
    const ids = [...new Set(rows.map(r => r.requester === me ? r.addressee : r.requester))];
    const { data: ps } = await sb.from('profiles').select('id,username,color').in('id', ids), m = new Map((ps || []).map(p => [p.id, p]));
    return rows.map(r => { const o = r.requester === me ? r.addressee : r.requester, p = m.get(o) || {}; return { fid: r.id, uid: o, name: p.username || '?', color: p.color, status: r.status, incoming: r.addressee === me && r.status === 'pending' } });
  };
  C.thread = async function (other) {
    const me = C.uid(), { data } = await sb.from('direct_messages').select('id,sender,recipient,body,created_at')
      .or(`and(sender.eq.${me},recipient.eq.${other}),and(sender.eq.${other},recipient.eq.${me})`).order('id', { ascending: false }).limit(50);
    return (data || []).reverse();
  };
  C.publicProfile = async uid => { const { data } = await sb.from('profiles').select('id,username,color,stats,created_at').eq('id', uid).maybeSingle(); return data };
  function subscribeDb() {
    unsub(); const uid = C.uid(); if (!uid) return;
    dbCh = sb.channel('db:' + uid)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, p => emit('dm', p.new))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, () => emit('friends'))
      .subscribe();
  }
  function unsub() { if (dbCh && sb) { sb.removeChannel(dbCh); dbCh = null } }
  window.CaosCloud = C;
})();
