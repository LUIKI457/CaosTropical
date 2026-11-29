/* world.js — mundo vivo: ciclo dia/noite com luzes neon, chuva, moradores com rotina e trânsito.
   Tudo é função do relógio (Date.now): todos os jogadores veem a mesma hora, o mesmo clima, os mesmos
   moradores e carros nos mesmos lugares, sem gastar nenhuma mensagem de rede. */
(function () {
  'use strict';
  const W = {}, DAY = 480, RAIN_EVERY = 600, RAIN_LEN = 120; // dia = 8 min; chove 2 min a cada 10
  let G = null, NPC = [], CARS = [], LAMPS = [], dk = null, dkx = null, bumpCd = 0, clEl = null, clT = 0;
  const clock = () => Date.now() / 1000, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sm = (h, a, b) => { const k = clamp((h - a) / (b - a)); return k * k * (3 - 2 * k) };
  const lerp = (a, b, k) => a + (b - a) * k;
  const mul = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };

  W.hour = (t = clock()) => 24 * ((t % DAY) / DAY);
  W.rain = (t = clock()) => { const p = t % RAIN_EVERY; return p >= RAIN_LEN ? 0 : Math.min(1, Math.min(p, RAIN_LEN - p) / 12) };
  const KEY = [[0, 14, 20, 70, .52], [5, 20, 26, 80, .50], [6.5, 255, 150, 110, .22], [8, 255, 200, 150, .07], [10, 255, 255, 255, 0], [16, 255, 255, 255, 0], [17.5, 255, 140, 60, .15], [19, 255, 90, 70, .25], [20.5, 40, 40, 110, .42], [22, 14, 20, 70, .52], [24, 14, 20, 70, .52]];
  W.tint = h => { let i = 0; while (i < KEY.length - 2 && h >= KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], f = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * f) };

  // ---- moradores: rotina por hora (passeia -> praça à noitinha -> dorme em casa) ----
  W._npcPos = function (n, t) {
    const h = W.hour(t), th = n.ph + n.w * t;
    const S = [n.cx + n.ox + Math.cos(th) * n.rx, n.cy + n.oy + Math.sin(th) * n.ry];
    const wP = sm(h, 17.5, 18.25) * (1 - sm(h, 21.75, 22.5)), wH = h < 12 ? 1 - sm(h, 6, 6.75) : sm(h, 21.75, 22.5);
    const a = [lerp(S[0], n.plaza[0], wP), lerp(S[1], n.plaza[1], wP)];
    return { x: lerp(a[0], n.home[0], wH), y: lerp(a[1], n.home[1], wH), mv: !(wP > .98 || wH > .98), sleep: wH > .98 };
  };
  const SHUT = 150, PAUSE = 4;
  W._carPos = function (c, t) {
    if (c.kind === 'ring') { const th = c.ph + c.w * t; return { x: G.C + Math.cos(th) * c.r, y: G.C + Math.sin(th) * c.r, a: th + (c.w > 0 ? Math.PI / 2 : -Math.PI / 2), sp: Math.abs(c.w) * c.r } }
    const u = (t + c.off) % c.P, T1 = c.L / SHUT; let s, fwd, mv = true;
    if (u < T1) { s = u * SHUT; fwd = true } else if (u < T1 + PAUSE) { s = c.L; fwd = true; mv = false }
    else if (u < 2 * T1 + PAUSE) { s = c.L - (u - T1 - PAUSE) * SHUT; fwd = false } else { s = 0; fwd = false; mv = false }
    const k = s / c.L, l = fwd ? 15 : -15;
    return { x: c.b[0] + c.dx * k + c.nx * l, y: c.b[1] + c.dy * k + c.ny * l, a: Math.atan2(c.dy, c.dx) + (fwd ? 0 : Math.PI), sp: mv ? SHUT : 0 };
  };

  W.init = function (g) {
    G = g; const r = mul(20261128), COLS = ['#ff5a5f', '#ffb400', '#2ec4b6', '#4361ee', '#9b5de5', '#f15bb5'], HATS = ['', '', '', '🌺', '🕶️', '🎩'];
    NPC = []; CARS = []; LAMPS = [];
    for (let i = 0; i < 18; i++) {
      const iso = i < 8 ? 0 : 1 + ((i - 8) % 4), q = G.ISL[iso], R = q[2];
      const rx = 70 + r() * (R - 220), ry = 70 + r() * (R - 220), sp = 28 + r() * 28, d = r() < .5 ? -1 : 1;
      const a = r() * 6.283, rp = 40 + r() * 110, a2 = r() * 6.283, rh = R * .25 + r() * R * .3;
      NPC.push({ id: 'npc' + i, npc: 1, x: q[0], y: q[1], cx: q[0], cy: q[1], rx, ry, w: d * sp / ((rx + ry) / 2), ph: r() * 6.283, ox: (r() - .5) * 60, oy: (r() - .5) * 60,
        plaza: [q[0] + Math.cos(a) * rp, q[1] + (iso ? 0 : 100) + Math.sin(a) * rp], home: [q[0] + Math.cos(a2) * rh, q[1] + Math.sin(a2) * rh],
        color: COLS[i % 6], h: HATS[(r() * 6) | 0], p: '', mv: true, spin: 0, hurt: 0, say: '', sayT: 0, emo: '', emoT: 0, name: '' });
    }
    for (let i = 0; i < 4; i++) { const rr = 290 + i * 16; CARS.push({ kind: 'ring', r: rr, w: (i % 2 ? -1 : 1) * 75 / rr, ph: i * 1.57, color: COLS[(i + 2) % 6], x: 0, y: 0, a: 0, sp: 0 }) }
    G.BR.forEach((b, i) => { const dx = b[2] - b[0], dy = b[3] - b[1], L = Math.hypot(dx, dy); CARS.push({ kind: 'shuttle', b, dx, dy, L, nx: -dy / L, ny: dx / L, P: 2 * (L / SHUT + PAUSE), off: i * 17, color: COLS[(i + 4) % 6], x: 0, y: 0, a: 0, sp: 0 }) });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .4; LAMPS.push([G.C + Math.cos(a) * 330, G.C + Math.sin(a) * 330]) }
    G.BR.forEach(b => { const dx = b[2] - b[0], dy = b[3] - b[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; [.3, .55, .8].forEach(f => LAMPS.push([b[0] + dx * f + nx * 42, b[1] + dy * f + ny * 42])) });
    G.ISL.slice(1).forEach(q => LAMPS.push([q[0] + 60, q[1] + 60], [q[0] - 60, q[1] - 60]));
    clEl = document.createElement('div'); clEl.id = 'cl'; document.body.append(clEl);
    const st = document.createElement('style'); st.textContent = '#cl{position:fixed;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);color:#fff;font:700 14px system-ui,sans-serif;text-shadow:0 2px 0 #0006;pointer-events:none;z-index:5}body:not(.pl) #cl{display:none}'; document.head.append(st);
    W.update(0, false);
  };
  W.ents = () => NPC;
  W.drawCars = (carDraw, vis) => { for (const c of CARS) if (vis(c)) carDraw(c, c.a, c.color) };

  W.update = function (dt, started) {
    if (!G) return; const t = clock();
    for (const n of NPC) { const p = W._npcPos(n, t); n.x = p.x; n.y = p.y; n.mv = p.mv; n.emo = p.sleep ? '💤' : ''; n.emoT = p.sleep ? 1 : 0 }
    for (const c of CARS) { const p = W._carPos(c, t); c.x = p.x; c.y = p.y; c.a = p.a; c.sp = p.sp }
    bumpCd -= dt; const me = G.me;
    if (started && bumpCd <= 0 && !me.hurt) for (const c of CARS) {
      const d = Math.hypot(me.x - c.x, me.y - c.y), fast = me.car && Math.hypot(me.car.vx, me.car.vy) > 200;
      if (d < 44 && (c.sp > 20 || fast)) { bumpCd = 1; G.bump((me.x - c.x) / (d || 1), (me.y - c.y) / (d || 1)); break }
    }
    if (clEl && (clT -= dt) <= 0) { clT = 1; const h = W.hour(t), hh = h | 0, mm = ((h - hh) * 60) | 0, ic = h >= 5 && h < 7 ? '🌅' : h < 17 && h >= 7 ? '☀️' : h >= 17 && h < 20 ? '🌇' : '🌙';
      clEl.textContent = ic + ' ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + (W.rain(t) > 0 ? ' 🌧️' : '') }
  };

  // ---- iluminação: camada escura com buracos de luz + brilho neon + chuva ----
  W.after = function (x, cam, cw, ch, dpr) {
    if (!G) return; const t = clock(), h = W.hour(t), rn = W.rain(t); let [tr, tg, tb, ta] = W.tint(h);
    if (rn > 0) { const k = .35 * rn; tr = lerp(tr, 70, k); tg = lerp(tg, 90, k); tb = lerp(tb, 110, k); ta = Math.min(.68, ta + .12 * rn) }
    const night = clamp((ta - .12) / .5), sx = wx => (wx - cam.x) * cam.z + cw / 2, sy = wy => (wy - cam.y) * cam.z + ch / 2;
    const on = (px, py, m) => Math.abs(px - cam.x) < cw / cam.z / 2 + m && Math.abs(py - cam.y) < ch / cam.z / 2 + m;
    LAMPS.forEach(([lx, ly]) => { if (on(lx, ly, 60)) { x.fillStyle = '#2a1a0a'; x.fillRect(lx - 2.5, ly - 28, 5, 28); x.fillStyle = '#0003'; x.beginPath(); x.ellipse(lx, ly + 1, 9, 4, 0, 0, 7); x.fill() } });
    const L = []; // luzes: [x, y, raio, cor]
    if (ta > .02) {
      LAMPS.forEach(([lx, ly], i) => { if (on(lx, ly, 240)) L.push([lx, ly - 26, 135, ['#ffd27a', '#6ff3ff', '#ff6fd8'][i % 3]]) });
      const me = G.me; L.push([me.x, me.y, me.car ? 95 : 105, '#ffe9b0']);
      if (me.car) L.push([me.x + Math.cos(me.car.a) * 90, me.y + Math.sin(me.car.a) * 90, 125, '#fff3c4']);
      for (const o of G.others.values()) if (on(o.x, o.y, 160)) L.push([o.x, o.y, 85, '#ffe9b0']);
      for (const c of CARS) if (on(c.x, c.y, 200)) L.push([c.x + Math.cos(c.a) * 70, c.y + Math.sin(c.a) * 70, 115, '#fff3c4']);
      for (const c of G.cars) if (c.drv && c.drv !== me && on(c.x, c.y, 200)) L.push([c.x + Math.cos(c.a) * 70, c.y + Math.sin(c.a) * 70, 110, '#fff3c4']);
      const w = x.canvas.width, hgt = x.canvas.height;
      if (!dk || dk.width !== w || dk.height !== hgt) { dk = document.createElement('canvas'); dk.width = w; dk.height = hgt; dkx = dk.getContext('2d') }
      const d = dkx; d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, hgt);
      d.fillStyle = `rgba(${tr | 0},${tg | 0},${tb | 0},${ta})`; d.fillRect(0, 0, w, hgt);
      d.setTransform(dpr, 0, 0, dpr, 0, 0); d.globalCompositeOperation = 'destination-out';
      for (const [lx, ly, r] of L.slice(0, 60)) { const px = sx(lx), py = sy(ly), rr = r * cam.z, g = d.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(px - rr, py - rr, rr * 2, rr * 2) }
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(dk, 0, 0); x.restore();
      if (night > .05) { x.save(); x.globalCompositeOperation = 'lighter';
        for (const [lx, ly, r, col] of L.slice(0, 60)) { if (col === '#ffe9b0') continue; const g = x.createRadialGradient(lx, ly, 0, lx, ly, r * .7); g.addColorStop(0, col + Math.round(clamp(.24 * night) * 255).toString(16).padStart(2, '0')); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(lx - r, ly - r, r * 2, r * 2) } x.restore() }
    }
    LAMPS.forEach(([lx, ly], i) => { if (on(lx, ly, 60)) { x.fillStyle = ['#ffd27a', '#6ff3ff', '#ff6fd8'][i % 3]; x.globalAlpha = .55 + .45 * night; x.beginPath(); x.arc(lx, ly - 30, 5.5, 0, 7); x.fill(); x.globalAlpha = 1 } });
    if (rn > 0) { x.save(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.strokeStyle = 'rgba(200,225,255,.5)'; x.lineWidth = 1.4; x.beginPath();
      const n = (150 * rn) | 0; for (let i = 0; i < n; i++) { const px = ((i * 97.3 + t * 70) % (cw + 60)) - 30, py = ((i * 53.7 + t * 640) % (ch + 80)) - 40; x.moveTo(px, py); x.lineTo(px - 6, py + 16) } x.stroke(); x.restore() }
  };
  window.CaosWorld = W;
})();
