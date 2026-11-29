// Teste do multiplayer (net.js) com um "Realtime" falso em memória: mundo global, anfitrião, moedas e reconexão.
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const code = fs.readFileSync(path.join(__dirname, '..', 'net.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rooms = new Map(); // nome do canal -> Set de canais
class Ch {
  constructor(name, opts) { this.name = name; this.key = opts.config.presence && opts.config.presence.key; this.h = []; this.meta = null; this.alive = true }
  on(type, f, cb) { this.h.push({ type, f, cb }); return this }
  subscribe(cb) { (rooms.get(this.name) || rooms.set(this.name, new Set()).get(this.name)).add(this); this.cb = cb; setTimeout(() => cb('SUBSCRIBED'), 1); return this }
  async track(m) { this.meta = m; this.members().forEach(c => c.fire('presence', 'sync')); return 'ok' }
  members() { return [...(rooms.get(this.name) || [])] }
  presenceState() { const o = {}; this.members().forEach(c => { if (c.meta) o[c.key] = [c.meta] }); return o }
  fire(type, ev, payload) { this.h.filter(x => x.type === type && x.f.event === ev).forEach(x => x.cb(payload)) }
  send(msg) { this.members().filter(c => c !== this).forEach(c => c.fire('broadcast', msg.event, { payload: JSON.parse(JSON.stringify(msg.payload)) })); return Promise.resolve('ok') }
}
function client(id, search = '') {
  const ctx = { console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, JSON, Math, Date, Map, Set, Array, Number, Object, URLSearchParams, location: { search }, document: { addEventListener() {}, hidden: false }, addEventListener() {} };
  ctx.window = ctx; ctx.CAOS = { ROOM: 'caos-global' };
  const sb = { channel: (n, o) => new Ch(n, o), async removeChannel(c) { const s = rooms.get(c.name); if (s) { s.delete(c); c.meta = null; [...s].forEach(x => x.fire('presence', 'sync')) } } };
  ctx.CaosCloud = { client: () => sb, uid: () => 'uid-' + id };
  const G = { me: { id, name: id }, others: new Map(), cars: Array.from({ length: 6 }, () => ({ x: 0, y: 0, a: 0, drv: null, rem: null })), coins: Array.from({ length: 50 }, (_, i) => ({ x: 100 + i * 10, y: 100 })), awards: 0, log: [], nc: 0,
    coinsGet() { return this.coins }, newCoin() { this.nc++; return { x: 2000 + Math.floor(Math.random() * 500), y: 2000 + this.nc } },
    recv({ t, d }) { this.log.push(t);
      if (t === 'state') { this.others.set(d.id, { ...(this.others.get(d.id) || {}), ...d }) } else if (t === 'leave') this.others.delete(d.id);
      else if (t === 'coins') this.coins = d.map(q => ({ x: q[0], y: q[1] }));
      else if (t === 'coin') { const o = this.coins[d.k]; this.coins[d.k] = { x: d.x, y: d.y }; if (d.by === this.me.id && o) this.awards++ } } };
  vm.runInNewContext(code, ctx); return { N: ctx.CaosNet, G, ctx };
}
(async () => {
  // 1) host + sync
  const A = client('aaa111'); A.N.start(A.G); await sleep(20);
  A.G.coins = A.G.coins.map((c, i) => ({ x: 500 + i, y: 600 })); // estado "verdadeiro" do anfitrião
  const B = client('bbb222'); B.N.start(B.G); await sleep(20);
  const C = client('ccc333'); C.N.start(C.G); await sleep(30);
  assert(A.N.isHost && !B.N.isHost && !C.N.isHost, 'só o mais antigo é anfitrião');
  await sleep(500);
  assert.deepStrictEqual(B.G.coins.map(c => c.x), A.G.coins.map(c => c.x), 'B recebeu as moedas do anfitrião');
  assert.deepStrictEqual(C.G.coins.map(c => c.y), A.G.coins.map(c => c.y), 'C recebeu as moedas do anfitrião');
  console.log('ok 1: anfitrião eleito e estado sincronizado');
  // 2) estado + sanitização
  B.N.send('state', { id: 'bbb222', x: 500, y: 600, name: 'Bia', color: '#ff0000', cr: null }); B.N.send('state', { id: 'bbb222', x: 500, y: 600, name: 'Bia', color: '#ff0000', cr: null });
  C.N.send('state', { id: 'ccc333', x: NaN, y: 99999, name: 'X'.repeat(50), color: 'javascript:1', cr: null });
  await sleep(450);
  assert(A.G.others.get('bbb222') && A.G.others.get('bbb222').name === 'Bia', 'A viu B');
  const cc = A.G.others.get('ccc333'); assert(cc.x === 0 && cc.y === 3600 && cc.name.length === 14 && cc.color === '#ff5a5f', 'valores maliciosos foram limpos');
  console.log('ok 2: estado replicado e sanitizado');
  // 3) moeda: B e C pegam a MESMA moeda ao mesmo tempo -> só um ganha
  C.N.send('state', { id: 'ccc333', x: 500, y: 600, name: 'Cid', color: '#00ff00', cr: null }); await sleep(450);
  const k = 7, c0 = A.G.coins[k]; B.G.coins[k].gone = 1; C.G.coins[k].gone = 1;
  B.N.send('take', { k, x: c0.x, y: c0.y }); C.N.send('take', { k, x: c0.x, y: c0.y }); await sleep(500);
  assert.strictEqual(B.G.awards + C.G.awards + A.G.awards, 1, 'recompensa NÃO duplicada');
  assert(A.G.coins[k].x >= 2000 && B.G.coins[k].x === A.G.coins[k].x && C.G.coins[k].x === A.G.coins[k].x, 'moeda reposicionada igual pra todos');
  console.log('ok 3: disputa de moeda sem duplicar recompensa');
  // 3b) coleta remota (longe) é recusada
  B.N.send('state', { id: 'bbb222', x: 3000, y: 3000, name: 'Bia', color: '#ff0000', cr: null }); await sleep(450);
  const before = B.G.awards, c1 = A.G.coins[9]; B.N.send('take', { k: 9, x: c1.x, y: c1.y }); await sleep(450);
  assert.strictEqual(B.G.awards, before, 'coleta de longe recusada'); assert.strictEqual(A.G.coins[9].x, c1.x);
  console.log('ok 3b: coleta remota recusada pelo anfitrião');
  // 4) anfitrião sai -> B assume
  A.N.stop(); await sleep(60);
  assert(B.N.isHost, 'B virou anfitrião'); assert(!C.N.isHost);
  B.N.send('state', { id: 'bbb222', x: 500, y: 600, name: 'Bia', color: '#ff0000', cr: null }); await sleep(450);
  assert(!C.G.others.has('aaa111'), 'A saiu da lista de C');
  const c2 = B.G.coins[11]; C.G.awards = 0; C.N.send('state', { id: 'ccc333', x: c2.x, y: c2.y, name: 'Cid', color: '#00ff00', cr: null }); await sleep(450);
  B.N.send('state', { id: 'bbb222', x: 0, y: 0, name: 'Bia', color: '#ff0000', cr: null });
  C.G.coins[11].gone = 1; C.N.send('take', { k: 11, x: c2.x, y: c2.y }); await sleep(500);
  assert.strictEqual(C.G.awards, 1, 'C ganhou moeda arbitrada pelo novo anfitrião');
  console.log('ok 4: troca de anfitrião');
  // 5) queda e reconexão automática (backoff)
  const ch = C.N.room; let st = null; const m = [...rooms.get('room:' + ch)].find(c => c.key === 'ccc333');
  await m.cb('CHANNEL_ERROR'); assert(!C.N.on, 'C ficou offline após erro'); await sleep(2100);
  assert(C.N.on, 'C reconectou sozinho'); assert(C.N.peers.length === 2, 'presença refeita');
  console.log('ok 5: reconexão automática');
  // 6) mundo global único: clientes adicionais continuam no mesmo canal
  const many = []; for (let i = 0; i < 16; i++) { const c = client('p' + String(i).padStart(3, '0')); c.N.start(c.G); many.push(c); await sleep(4) } await sleep(100);
  const oldLink = client('legacy', '?sala=secret'); oldLink.N.start(oldLink.G); await sleep(30);
  assert(many.every(c => c.N.room === 'caos-global'), 'todos permanecem no mundo global');
  assert.strictEqual(oldLink.N.room, 'caos-global', 'parâmetro de sala antigo é ignorado');
  const globalPlayers = new Set(); rooms.get('room:caos-global').forEach(c => c.meta && globalPlayers.add(c.key));
  assert(globalPlayers.size === 19, 'todos os clientes estão no mesmo canal global: ' + globalPlayers.size);
  console.log('ok 6: mundo global único (' + globalPlayers.size + ' jogadores no mesmo canal)');
  process.exit(0);
})().catch(e => { console.error('FALHOU:', e.message); process.exit(1) });
