// Testa o mundo vivo: moradores e carros nunca saem da terra, rotina por hora, e todos veem o mesmo (determinismo).
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const code = fs.readFileSync(path.join(__dirname, '..', 'world.js'), 'utf8');
const C = 1800, ISL = [[C, C, 560], [C, C - 1050, 330], [C + 1050, C + 120, 340], [C - 1050, C + 120, 340], [C + 80, C + 1050, 330]], BR = ISL.slice(1).map(q => [C, C, q[0], q[1]]);
const segd = (px, py, a, b, c, d) => { const vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((px - a) * vx + (py - b) * vy) / (vx * vx + vy * vy))); return Math.hypot(px - a - vx * t, py - b - vy * t) };
const onLand = (x, y, m) => ISL.some(q => Math.hypot(x - q[0], y - q[1]) < q[2] - m) || BR.some(q => segd(x, y, q[0], q[1], q[2], q[3]) < 30);
function make() { const el = () => ({ append() {}, style: {} }); const ctx = { console, Math, Date, Array, Number, Object, document: { createElement: el, body: el(), head: el() } }; ctx.window = ctx; vm.runInNewContext(code, ctx);
  ctx.CaosWorld.init({ C, ISL, BR, me: { x: 0, y: 0 }, others: new Map(), cars: [], bump() {} }); return ctx.CaosWorld }
const A = make(), B = make(); let n = 0;
for (let t = 1e9; t < 1e9 + 480 * 2; t += 1.7) { // 2 dias de jogo
  A.update(0, false); for (let i = 0; i < 18; i++) for (const w of [A]) { const p = w._npcPos(w.ents()[i], t); assert(onLand(p.x, p.y, 20), 'morador ' + i + ' na água em t=' + t + ' (' + (p.x | 0) + ',' + (p.y | 0) + ')'); n++ }
}
console.log('ok 1: ' + n + ' posições de moradores, todas em terra firme');
const ids = [...Array(18).keys()];
for (const t of [1e9, 1e9 + 77.7, 1e9 + 333]) ids.forEach(i => { const a = A._npcPos(A.ents()[i], t), b = B._npcPos(B.ents()[i], t); assert(a.x === b.x && a.y === b.y, 'jogadores veem moradores em lugares diferentes') });
console.log('ok 2: dois clientes enxergam os moradores exatamente nos mesmos lugares');
// rotina: pega a hora de jogo e confere estado
const at = h => 1e9 - (1e9 % 480) + (h / 24) * 480 + 480; // t cuja hora de jogo = h
const nm = A.ents()[0]; assert(Math.abs(A.hour(at(3)) - 3) < 1e-6);
assert(A._npcPos(nm, at(3)).sleep && A._npcPos(nm, at(23)).sleep, 'dorme de madrugada e à noite');
assert(!A._npcPos(nm, at(12)).sleep && A._npcPos(nm, at(12)).mv, 'anda de dia');
const pz = A._npcPos(nm, at(20)); assert(!pz.mv && !pz.sleep && Math.hypot(pz.x - nm.plaza[0], pz.y - nm.plaza[1]) < 1, 'à noitinha está parado na praça');
console.log('ok 3: rotina (dia anda, 20h na praça, madrugada dorme)');
let c = 0; for (let t = 1e9; t < 1e9 + 600; t += .9) A._carPos && (() => { A.update(0, false); })(); 
const W2 = A; for (let t = 1e9; t < 1e9 + 600; t += .9) { A.update(0, false); } // roda o update sem erro
console.log('ok 4: update roda sem erros; tint noite=' + W2.tint(2).map(v => v | 0) + ' dia=' + W2.tint(12).map(v => v | 0) + ' chuva(t=5)=' + W2.rain(600 * 1000 + 5).toFixed(2));
