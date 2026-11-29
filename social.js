/* social.js — interface de conta, jogadores online, amigos, mensagens privadas e convites. */
(function () {
  'use strict';
  const C = window.CaosCloud, N = window.CaosNet; let G = null, tab = 'online', chat = null, friends = [], unread = 0, msg = '';
  const $ = id => document.getElementById(id);
  const el = (tag, props, ...kids) => { const e = document.createElement(tag); Object.assign(e, props || {}); kids.flat().forEach(k => e.append(k)); return e };
  const btn = (txt, fn, cls) => el('button', { textContent: txt, onclick: fn, className: 'sb ' + (cls || '') });
  const st = document.createElement('style');
  st.textContent = `#soc{position:fixed;inset:0;z-index:40;background:#000a;display:none;place-items:center}#soc.show{display:grid}
#sc2{width:min(420px,94vw);max-height:88vh;overflow:auto;background:#0a4f5a;color:#fff;border:3px solid #fff;border-radius:18px;padding:12px;touch-action:pan-y;font:15px/1.3 system-ui,sans-serif}
#sc2 *{touch-action:pan-y}#sc2 input{touch-action:auto;font-size:16px;padding:9px;border-radius:10px;border:0;width:100%;margin:4px 0}
.stab{display:flex;gap:6px;margin-bottom:8px}.stab button{flex:1;padding:8px 2px;border:0;border-radius:10px;background:#fff3;color:#fff;font-weight:700}.stab button.act{background:#ffd23f;color:#3a2b00}
.sb{border:0;border-radius:10px;background:#fff;color:#073;padding:7px 10px;margin:2px;font-weight:700}.sb.y{background:#ffd23f;color:#3a2b00}.sb.r{background:#e63946;color:#fff}
.sr{display:flex;align-items:center;gap:6px;padding:6px;border-radius:10px;background:#fff2;margin:4px 0}.sr b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dot{width:10px;height:10px;border-radius:50%;background:#7f8;flex:none}.dot.off{background:#889}.sm{font-size:12px;opacity:.85}
.msgs{max-height:34vh;overflow:auto;margin:6px 0}.bub{padding:6px 9px;border-radius:12px;margin:3px 0;max-width:85%;word-break:break-word}.bub.me{background:#ffd23f;color:#3a2b00;margin-left:auto}.bub.th{background:#fff3}
#socb .bd{position:absolute;top:-4px;right:-4px;background:#e63946;border-radius:9px;font-size:11px;padding:1px 5px;color:#fff}
#toast{position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);z-index:45;display:flex;flex-direction:column;gap:6px;width:min(360px,92vw)}
.tt{background:#0a4f5af0;color:#fff;border:2px solid #fff;border-radius:12px;padding:8px 10px;font:14px system-ui,sans-serif}`;
  document.head.append(st);
  const soc = el('div', { id: 'soc' }), card = el('div', { id: 'sc2' }); soc.append(card);
  soc.addEventListener('pointerdown', e => { if (e.target === soc) close() });
  const toast = el('div', { id: 'toast' }); document.body.append(soc, toast);
  const socb = el('button', { id: 'socb', className: 'rb', textContent: '👥', onclick: () => open('online') }); socb.style.top = 'calc(150px + env(safe-area-inset-top))'; document.body.append(socb);
  const badge = () => { let b = socb.querySelector('.bd'); if (b) b.remove(); if (unread > 0) socb.append(el('span', { className: 'bd', textContent: unread > 9 ? '9+' : unread })) };
  function tip(t, actions) { const x = el('div', { className: 'tt' }, t, ...(actions || [])); toast.append(x); setTimeout(() => x.remove(), actions ? 12000 : 3500) }

  const open = t => { tab = t || tab; chat = chat && tab === 'amigos' ? chat : null; soc.classList.add('show'); render() };
  const close = () => soc.classList.remove('show');
  window.CaosSocial = { open, close, tip };
  const status = () => C.status();
  const social = () => status() === 'user' || status() === 'guest';

  async function render() {
    card.replaceChildren();
    card.append(el('div', { className: 'stab' }, ...[['online', '🌴 Online'], ['amigos', '🤝 Amigos'], ['conta', '👤 Conta']].map(([k, l]) => { const b = el('button', { textContent: l, className: tab === k ? 'act' : '' }); b.onclick = () => { chat = null; msg = ''; tab = k; render() }; return b }), btn('✖', close, 'r')));
    if (msg) card.append(el('p', { className: 'sm', textContent: msg }));
    if (tab === 'online') await rOnline(); else if (tab === 'amigos') await rFriends(); else rAccount();
  }
  const roomLabel = r => !r ? '' : /^mundo-(\d+)$/.test(r) ? 'Mundo ' + r.split('-')[1] : 'Sala privada';
  async function rOnline() {
    const mine = N.room;
    card.append(el('div', { className: 'sm', textContent: '📍 Você está: ' + (N.on ? roomLabel(mine) + ' • ' + N.peers.length + ' na sala' : 'sem conexão (jogando solo)') }));
    const row = el('div', { className: 'sr' }, btn('🔒 Criar sala privada', () => { const c = Math.random().toString(36).slice(2, 8); N.join('sala-' + c); history.replaceState(null, '', '?sala=' + c); msg = 'Sala criada! Convide amigos na aba Amigos ou mande o link.'; render() }, 'y'), btn('🌍 Mundo público', () => { history.replaceState(null, '', location.pathname); N.join('mundo-1'); msg = ''; render() }));
    card.append(row);
    const list = N.lobby.filter(p => p.id !== G.me.id);
    if (!list.length) card.append(el('p', { className: 'sm', textContent: N.on ? 'Ninguém mais online agora. Chame alguém!' : 'Conecte-se pra ver quem está online.' }));
    const fr = new Set(friends.filter(f => f.status === 'accepted').map(f => f.uid));
    list.forEach(p => {
      const r = el('div', { className: 'sr' }, el('i', { className: 'dot' }), el('b', { textContent: p.name || '?' }), el('span', { className: 'sm', textContent: roomLabel(p.room) }));
      if (p.uid) { r.append(btn('👤', () => profile(p.uid)));
        if (social() && p.uid !== C.uid() && !fr.has(p.uid)) r.append(btn('➕', async () => { const x = await C.request(p.name); msg = x.ok ? (x.accepted ? 'Agora vocês são amigos!' : 'Pedido enviado!') : x.reason; render() })) }
      card.append(r);
    });
  }
  async function profile(uid) {
    const p = await C.publicProfile(uid); if (!p) { msg = 'Perfil indisponível'; return render() }
    const s = p.stats || {}; card.replaceChildren(el('div', { className: 'sr' }, el('i', { className: 'dot', style: 'background:' + (/^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#fff') }), el('b', { textContent: p.username })),
      el('p', { textContent: '🪙 ' + (s.coins | 0) + '   🎒 ' + (s.items | 0) + ' itens' }), el('p', { className: 'sm', textContent: 'Na ilha desde ' + new Date(p.created_at).toLocaleDateString('pt-BR') }), btn('Voltar', () => render()));
  }
  async function rFriends() {
    if (!social()) { card.append(el('p', { textContent: 'Entre na sua conta ou jogue como convidado pra ter amigos e mensagens.' })); return }
    friends = await C.friends();
    if (chat) return rChat();
    const online = new Map(N.lobby.filter(p => p.uid).map(p => [p.uid, p]));
    const inc = friends.filter(f => f.incoming), out = friends.filter(f => f.status === 'pending' && !f.incoming), ok = friends.filter(f => f.status === 'accepted');
    const add = el('input', { placeholder: 'Nome do jogador', maxLength: 14 });
    card.append(el('div', { className: 'sr' }, add, btn('Adicionar', async () => { const x = await C.request(add.value.trim()); msg = x.ok ? (x.accepted ? 'Agora vocês são amigos!' : 'Pedido enviado!') : x.reason; render() }, 'y')));
    if (inc.length) card.append(el('b', { textContent: 'Pedidos recebidos' }));
    inc.forEach(f => card.append(el('div', { className: 'sr' }, el('b', { textContent: f.name }), btn('✔', async () => { await C.respond(f.fid, true); render() }, 'y'), btn('✖', async () => { await C.respond(f.fid, false); render() }, 'r'))));
    if (out.length) card.append(el('b', { textContent: 'Pedidos enviados' }));
    out.forEach(f => card.append(el('div', { className: 'sr' }, el('b', { textContent: f.name }), el('span', { className: 'sm', textContent: 'aguardando' }), btn('✖', async () => { await C.unfriend(f.fid); render() }, 'r'))));
    card.append(el('b', { textContent: 'Amigos (' + ok.length + ')' }));
    if (!ok.length) card.append(el('p', { className: 'sm', textContent: 'Ainda sem amigos. Adicione alguém da aba Online.' }));
    ok.forEach(f => { const o = online.get(f.uid);
      card.append(el('div', { className: 'sr' }, el('i', { className: 'dot' + (o ? '' : ' off') }), el('b', { textContent: f.name }), el('span', { className: 'sm', textContent: o ? roomLabel(o.room) : 'offline' }),
        btn('💬', () => { chat = f; unread = 0; badge(); render() }), btn('🎮', () => invite(f)), btn('🗑', async () => { if (confirm('Desfazer amizade com ' + f.name + '?')) { await C.unfriend(f.fid); render() } }, 'r'))) });
  }
  async function invite(f) {
    let r = N.room; if (!/^sala-/.test(r || '')) { const c = Math.random().toString(36).slice(2, 8); await N.join('sala-' + c); r = 'sala-' + c; history.replaceState(null, '', '?sala=' + c) }
    const x = await C.sendDm(f.uid, '[[convite:' + r.slice(5) + ']]'); msg = x.ok ? 'Convite enviado pra ' + f.name + '! Você já está na sala.' : x.reason; render();
  }
  const INV = /^\[\[convite:([a-z0-9]{3,12})\]\]$/i;
  async function rChat() {
    const me = C.uid(), rows = await C.thread(chat.uid), box = el('div', { className: 'msgs' });
    rows.forEach(m => box.append(bubble(m, me)));
    const inp = el('input', { placeholder: 'Mensagem…', maxLength: 200 });
    const send = async () => { const t = inp.value.trim(); if (!t) return; inp.value = ''; const x = await C.sendDm(chat.uid, t); if (!x.ok) msg = x.reason; render() };
    inp.onkeydown = e => { if (e.key === 'Enter') send() };
    card.append(el('div', { className: 'sr' }, btn('←', () => { chat = null; render() }), el('b', { textContent: '💬 ' + chat.name })), box, el('div', { className: 'sr' }, inp, btn('➤', send, 'y')));
    box.scrollTop = box.scrollHeight;
  }
  function bubble(m, me) {
    const mine = m.sender === me, i = INV.exec(m.body), b = el('div', { className: 'bub ' + (mine ? 'me' : 'th') });
    if (i) { b.append(mine ? '🎮 Você enviou um convite' : '🎮 Convite pra jogar! '); if (!mine) b.append(btn('Entrar', () => { N.join('sala-' + i[1].toLowerCase()); history.replaceState(null, '', '?sala=' + i[1].toLowerCase()); close() }, 'y')) }
    else b.textContent = m.body; return b;
  }
  function rAccount() {
    const s = status(), p = C.profile();
    if (s === 'offline') { card.append(el('p', { textContent: 'Modo solo: o Supabase não está configurado (ou sem internet). Preencha config.js e recarregue.' })); return }
    if (s === 'user' || s === 'guest') {
      card.append(el('p', { textContent: (s === 'guest' ? '🎭 Convidado: ' : '✅ Conta: ') + (p ? p.username : '…') }));
      if (s === 'guest') card.append(el('p', { className: 'sm', textContent: 'Convidado fica só neste aparelho. Crie uma conta pra jogar em outros dispositivos.' }));
      const nm = el('input', { value: p ? p.username : '', maxLength: 14, placeholder: 'Novo nome' });
      card.append(el('div', { className: 'sr' }, nm, btn('Trocar nome', async () => { const x = await C.setUsername(nm.value.trim()); msg = x.ok ? 'Nome alterado!' : x.reason; if (x.ok && N.rename) N.rename(); render() })));
      card.append(btn('🚪 Sair da conta', async () => { if (confirm(s === 'guest' ? 'Convidado perde o progresso ao sair. Sair mesmo?' : 'Sair da conta?')) C.signOut() }, 'r'));
      return;
    }
    const em = el('input', { type: 'email', placeholder: 'E-mail', autocomplete: 'email' }), pw = el('input', { type: 'password', placeholder: 'Senha (mín. 6)', autocomplete: 'current-password' }), un = el('input', { placeholder: 'Apelido (só no cadastro)', maxLength: 14 });
    const go = async fn => { msg = 'Aguarde…'; render(); const x = await fn(); msg = x.ok ? (x.confirm ? 'Conta criada! Confirme o e-mail e depois entre.' : '') : x.msg; render() };
    card.append(em, pw, un, el('div', { className: 'sr' },
      btn('Entrar', () => go(() => C.signIn(em.value.trim(), pw.value)), 'y'),
      btn('Criar conta', () => go(() => C.signUp(em.value.trim(), pw.value, un.value.trim())))),
      btn('🎭 Jogar como convidado', () => go(() => C.guest())));
  }
  C && C.onEvt('dm', m => {
    if (m.recipient !== C.uid()) return; const i = INV.exec(m.body), f = friends.find(x => x.uid === m.sender), who = f ? f.name : 'Alguém';
    if (i) tip('🎮 ' + who + ' te convidou!', [btn('Entrar', () => { N.join('sala-' + i[1].toLowerCase()); history.replaceState(null, '', '?sala=' + i[1].toLowerCase()) }, 'y')]);
    else tip('💬 ' + who + ': ' + m.body.slice(0, 60));
    if (!(soc.classList.contains('show') && chat && chat.uid === m.sender)) { unread++; badge() } else render();
  });
  C && C.onEvt('friends', async () => { friends = await C.friends(); if (soc.classList.contains('show') && tab === 'amigos') render(); else tip('🤝 Atualização de amizades') });
  C && C.onEvt('restored', r => tip(r === 'conflict' ? '☁️ Progresso mais novo carregado da nuvem.' : '⚠️ Ganho de moedas inválido: progresso restaurado do servidor.'));
  N && N.onEvt('lobby', () => { if (soc.classList.contains('show') && tab === 'online') render() });
  N && N.onEvt('room', () => { if (soc.classList.contains('show') && tab === 'online') setTimeout(render, 600) });
  window.CaosSocial.init = g => { G = g; C.onEvt('ready', async () => { friends = await C.friends() }) };
})();
