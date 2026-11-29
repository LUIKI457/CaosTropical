/* net.js — multiplayer em tempo real via Supabase Realtime (Presence + Broadcast).
   Sem servidor próprio: o "anfitrião" da sala (presença mais antiga) arbitra moedas e carros;
   todos espelham o estado. Mensagens são agrupadas a cada TICK ms pra caber no plano grátis. */
(function () {
  'use strict';
  const MAX_ROOM = 16, TICK = 200, PEND_MS = 1800, COINS = 50;
  const ID = /^[a-z0-9]{3,12}$/i, COL = /^#[0-9a-f]{3,8}$/i, EMO = ['😂', '👋', '❤️', '💥'];
  const num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const N = { on: false, room: null, isHost: false, peers: [], lobby: [], _l: {} };
  let G = null, sb = null, ch = null, lob = null, gen = 0, stopped = true, retry = 0, retryT = null, flushT = null, syncT = null;
  let queue = [], latest = {}, lastState = '', lastStateAt = 0, pend = new Map(), synced = false, lastSnap = 0;

  N.onEvt = (e, f) => ((N._l[e] = N._l[e] || new Set()).add(f), () => N._l[e].delete(f));
  const emit = e => (N._l[e] || []).forEach(f => { try { f() } catch (_) {} });
  const isPublic = n => /^mundo-\d+$/.test(n);

  N.enabled = () => !!(window.CaosCloud && window.CaosCloud.client());

  function clean(t, d) { // tudo que chega de outros jogadores é não-confiável
    const id = ID.test(d.id) ? d.id : null;
    switch (t) {
      case 'state': return id && { id, x: num(d.x, 0, 3600), y: num(d.y, 0, 3600), name: str(d.name, 14), color: COL.test(d.color) ? d.color : '#ff5a5f', h: str(d.h, 12), p: str(d.p, 12), ch: str(d.ch, 12), pa: str(d.pa, 12), cr: d.cr == null ? null : num(d.cr, -7, 7) };
      case 'chat': return id && { id, txt: str(d.txt, 80) };
      case 'emo': return id && EMO.includes(d.e) && { id, e: d.e };
      case 'bonk': return typeof d.to === 'string' && { to: d.to.slice(0, 12), kx: num(d.kx, -800, 800), ky: num(d.ky, -800, 800) };
      case 'car': return id && int(d.i, 0, 5) && { id, i: d.i, x: num(d.x, 0, 3600), y: num(d.y, 0, 3600), a: num(d.a, -7, 7) };
      case 'cexit': return id && int(d.i, 0, 5) && { id, i: d.i };
      case 'race': return id && (d.ev === 'start' || d.ev === 'win') && { id, ev: d.ev };
      case 'take': return id && int(d.k, 0, COINS - 1) && { id, k: d.k, x: num(d.x, 0, 3600), y: num(d.y, 0, 3600) };
      case 'coin': return int(d.k, 0, COINS - 1) && { k: d.k, x: num(d.x, 0, 3600), y: num(d.y, 0, 3600), by: typeof d.by === 'string' ? d.by.slice(0, 12) : null };
      case 'coins': return Array.isArray(d.c) && d.c.length === COINS && d.c.every(q => Array.isArray(q)) && d.c.map(q => [num(q[0], 0, 3600), num(q[1], 0, 3600)]);
      case 'cars': return Array.isArray(d.c) && d.c.slice(0, 6).map(q => Array.isArray(q) ? [num(q[0], 0, 3600), num(q[1], 0, 3600), num(q[2], -7, 7), typeof q[3] === 'string' ? q[3].slice(0, 12) : null] : null);
      case 'sync': return id && { id };
    }
    return null;
  }

  function onMsg(p) {
    if (!p || !Array.isArray(p.m)) return;
    for (const e of p.m.slice(0, 40)) {
      if (!e || typeof e.t !== 'string' || !e.d || typeof e.d !== 'object') continue;
      const d = clean(e.t, e.d); if (!d) continue;
      if (e.t === 'take') { if (N.isHost) hostTake(d.k, d.x, d.y, d.id) }
      else if (e.t === 'sync') { if (N.isHost) snapshot() }
      else if (e.t === 'coins') { synced = true; G.recv({ t: 'coins', d: d }) }
      else if (e.t === 'cars') { synced = true; G.recv({ t: 'cars', d: d }) }
      else if (e.t === 'coin') { clearPend(d.k); G.recv({ t: 'coin', d }) }
      else G.recv({ t: e.t, d });
    }
  }
  const clearPend = k => { const t = pend.get(k); if (t) { clearTimeout(t); pend.delete(k) } };

  // ---- anfitrião: arbitra moedas ----
  function hostTake(k, x, y, by) {
    const cs = G.coinsGet(), c = cs[k]; if (!c) return;
    if (Math.hypot(c.x - x, c.y - y) > 40) { // cliente desatualizado: manda a posição certa
      queue.push({ t: 'coin', d: { k, x: c.x | 0, y: c.y | 0, by: null } }); return;
    }
    if (by !== G.me.id) { const o = G.others.get(by); if (!o || Math.hypot(o.x - c.x, o.y - c.y) > 150) return } // anti "coleta remota"
    const p = G.newCoin(), d = { k, x: p.x | 0, y: p.y | 0, by };
    G.recv({ t: 'coin', d }); queue.push({ t: 'coin', d });
  }
  function snapshot() {
    const n = Date.now(); if (n - lastSnap < 1000) return; lastSnap = n;
    queue.push({ t: 'coins', d: { c: G.coinsGet().map(c => [c.x | 0, c.y | 0]) } });
    queue.push({ t: 'cars', d: { c: G.cars.map(c => [c.x | 0, c.y | 0, +c.a.toFixed(2), c.drv === G.me ? G.me.id : (c.rem || null)]) } });
  }
  function requestSync(tries = 0) {
    clearTimeout(syncT); if (N.isHost || synced || tries > 4 || !N.on) return;
    queue.push({ t: 'sync', d: { id: G.me.id } }); syncT = setTimeout(() => requestSync(tries + 1), 2500);
  }

  // ---- API usada pelo jogo ----
  N.send = function (t, d) {
    if (!N.on) return;
    if (t === 'state') {
      const j = JSON.stringify(d), n = Date.now();
      if (j === lastState && n - lastStateAt < 1000) return; // parado: 1 msg/s
      lastState = j; lastStateAt = n; latest.state = d; return;
    }
    if (t === 'car') { latest.car = d; return }
    if (t === 'take') {
      if (N.isHost) return hostTake(d.k, d.x, d.y, G.me.id);
      if (pend.has(d.k)) return;
      queue.push({ t, d: { id: G.me.id, k: d.k, x: d.x | 0, y: d.y | 0 } });
      pend.set(d.k, setTimeout(() => { pend.delete(d.k); const c = G.coinsGet()[d.k]; if (c) c.gone = 0 }, PEND_MS)); return;
    }
    queue.push({ t, d });
  };
  function flush() {
    if (!N.on || !ch) return;
    const m = []; if (latest.state) m.push({ t: 'state', d: latest.state }); if (latest.car) m.push({ t: 'car', d: latest.car }); latest = {};
    while (queue.length && m.length < 40) m.push(queue.shift());
    if (queue.length > 200) queue = queue.slice(-100);
    if (m.length) Promise.resolve(ch.send({ type: 'broadcast', event: 'm', payload: { m } })).catch(() => {});
  }

  function setOn(v) {
    if (N.on === v) return; N.on = v;
    if (!v) { G.others.clear(); G.cars.forEach(c => { if (c.rem) { c.drv = null; c.rem = null } }); N.isHost = false; N.peers = [] }
    emit('status');
  }

  function onPresence(my) {
    if (my !== gen || !ch) return;
    const st = ch.presenceState(), list = [];
    for (const k in st) if (st[k] && st[k][0]) list.push(st[k][0]);
    list.sort((a, b) => (a.t - b.t) || (a.id < b.id ? -1 : 1));
    const idx = list.findIndex(m => m.id === G.me.id);
    if (idx >= MAX_ROOM && isPublic(N.room)) { N.join('mundo-' + (parseInt(N.room.split('-')[1], 10) + 1)); return } // sala cheia
    N.peers = list; const host = idx === 0;
    if (host && !synced) synced = true; N.isHost = host;
    const ids = new Set(list.map(m => m.id));
    for (const id of [...G.others.keys()]) if (!ids.has(id)) G.recv({ t: 'leave', d: { id } });
    emit('presence');
  }

  const track = () => lob && Promise.resolve(lob.track({ uid: window.CaosCloud.uid(), name: G.me.name, room: N.room, id: G.me.id, t: Date.now() })).catch(() => {});

  async function drop() { // remove canais antigos
    const a = ch, b = lob; ch = lob = null; sb = window.CaosCloud.client();
    try { if (a) await sb.removeChannel(a) } catch (_) {}
    try { if (b) await sb.removeChannel(b) } catch (_) {}
  }

  N.join = async function (name) {
    if (!G) return; stopped = false; const my = ++gen; clearTimeout(retryT); retryT = null; synced = false; setOn(false);
    await drop(); if (my !== gen) return;
    N.room = name; sb = window.CaosCloud.client(); const key = G.me.id;
    const c = sb.channel('room:' + name, { config: { broadcast: { self: false, ack: false }, presence: { key } } });
    ch = c;
    c.on('broadcast', { event: 'm' }, ({ payload }) => { if (my === gen) onMsg(payload) });
    c.on('presence', { event: 'sync' }, () => onPresence(my));
    c.subscribe(async st => {
      if (my !== gen) return;
      if (st === 'SUBSCRIBED') {
        retry = 0; await c.track({ id: key, name: G.me.name, uid: window.CaosCloud.uid(), t: Date.now() });
        if (my !== gen) return; setOn(true); onPresence(my); requestSync();
      } else if ((st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') && !stopped) scheduleRetry();
    });
    const l = sb.channel('lobby', { config: { presence: { key } } }); lob = l;
    l.on('presence', { event: 'sync' }, () => { if (my !== gen) return; const s = l.presenceState(), a = []; for (const k in s) if (s[k] && s[k][0]) a.push(s[k][0]); N.lobby = a; emit('lobby') });
    l.subscribe(st => { if (my === gen && st === 'SUBSCRIBED') track() });
    emit('room');
  };

  function scheduleRetry() {
    if (retryT || stopped) return; setOn(false);
    const d = Math.min(15000, 1000 * 2 ** retry++) + Math.random() * 500;
    retryT = setTimeout(() => { retryT = null; N.join(N.room) }, d);
  }

  N.start = function (game) {
    G = game || G; if (!G || !N.enabled()) return;
    const url = new URLSearchParams(location.search).get('sala');
    const code = url && ID.test(url) ? 'sala-' + url.toLowerCase() : null;
    clearInterval(flushT); flushT = setInterval(flush, TICK);
    N.join(code || N.room || ((window.CAOS && window.CAOS.ROOM) || 'mundo') + '-1');
  };
  N.rename = () => { track(); if (ch && N.on) ch.track({ id: G.me.id, name: G.me.name, uid: window.CaosCloud.uid(), t: (N.peers.find(p => p.id === G.me.id) || {}).t || Date.now() }) };
  N.stop = function () { stopped = true; gen++; clearTimeout(retryT); retryT = null; clearInterval(flushT); drop(); setOn(false) };
  addEventListener('online', () => { if (!stopped && !N.on) { retry = 0; N.join(N.room) } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !stopped && !N.on && !retryT) N.join(N.room) });
  window.CaosNet = N;
})();
