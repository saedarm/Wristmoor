// Tiles and digging. Hollows and the ground under the wood are both made of 2 m tiles, and any solid one can be dug out.
'use strict';
class Tiles {
  constructor() { this.open = new Uint8Array(GN * GN); this.seen = new Uint8Array(GN * GN); this.gx = this.gz = 0; this.parts = new Map(); this.top = 8.5; }
  ix(i, j) { return (Math.round(i) + 64) * GN + Math.round(j) + 64; } set(i, j, v) { this.open[this.ix(i, j)] = v; } at(i, j) { return this.open[this.ix(i, j)] === 1; }
  collide(o, r, min) {
    const i0 = Math.round(o.x / TL), j0 = Math.round(o.z / TL); if (!this.at(i0, j0)) { o.x += .013; return; }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (this.at(i0 + i, j0 + j)) continue; const cx = (i0 + i) * TL, cz = (j0 + j) * TL, qx = clamp(o.x, cx - TL / 2, cx + TL / 2), qz = clamp(o.z, cz - TL / 2, cz + TL / 2), dx = o.x - qx, dz = o.z - qz, d = Math.hypot(dx, dz); if (d < r && d > 1e-5) { o.x = qx + dx / d * r; o.z = qz + dz / d * r; } }
    if (this.o) for (const k of this.o.col) if (k.r >= min) push(o, r, k);
  }
  // walls and floor, built in squares of 12 tiles so that digging only rebuilds what changed
  part(a, b) {
    const k = a + ',' + b, old = this.parts.get(k); if (old) for (const m of old) { this.o.g.remove(m); m.geometry.dispose(); } const P = [], N = [], H = [], F = [], FN = [], FH = [], { gx, gz, top } = this, jx = (i, j, n) => (hash(i + gx, j + gz, 81 + n) - .5) * .63, L = 5;
    const quad = (A, B, nx, nz) => { for (let q = 0; q < L; q++) { const y0 = q / L * top, y1 = (q + 1) / L * top, pt = (c, y) => { const n = Math.round(y / top * L), b = .28 * sp(y * 1.1 + c[0] * 1.7 + c[1] * 2.3); return [c[0] * TL - TL / 2 + jx(c[0], c[1], n) - nx * b, y, c[1] * TL - TL / 2 + jx(c[0], c[1], n + 9) - nz * b]; }, v = [pt(A, y0), pt(B, y0), pt(B, y1), pt(A, y1)], e = V(...v[1]).sub(V(...v[0])), f = V(...v[3]).sub(V(...v[0])), n = e.cross(f).normalize(); if (n.x * nx + n.z * nz < 0) { n.negate(); v.reverse(); } for (const c of [0, 1, 2, 0, 2, 3]) { const y = v[c][1]; P.push(...v[c]); N.push(n.x, n.y, n.z); H.push(Math.max(0, .62 * Math.exp(-(((noise(v[c][0] / 3 + gx, v[c][2] / 3 + y / 2.4 + gz, 84) - .5) * 9) ** 2)) * (1 - y / 9)) + (y < .2 ? .25 : .04)); } } };
    for (let i = a * 12; i < a * 12 + 12; i++) for (let j = b * 12; j < b * 12 + 12; j++) { if (Math.abs(i) > 61 || Math.abs(j) > 61 || !this.open[this.ix(i, j)]) continue; const x = i * TL, z = j * TL; for (const c of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { F.push(x + c[0], 0, z + c[1]); FN.push(0, 1, 0); FH.push(Math.max(0, .5 - Math.abs(noise((x + c[0]) / 5 + gx, (z + c[1]) / 5 + gz, 85) - .5) * 9)); } for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!this.open[this.ix(i + p, j + q)]) { const A = [i + (p > 0 ? 1 : 0), j + (q > 0 ? 1 : 0)]; quad(A, p ? [A[0], A[1] + 1] : [A[0] + 1, A[1]], -p, -q); } }
    const mk = (p, n, h, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('heat', new THREE.Float32BufferAttribute(h, 1)); const q = new THREE.Mesh(g, m); this.o.g.add(q); return q; }; this.parts.set(k, P.length || F.length ? [mk(P, N, H, Tiles.wall ||= G.mat({ double: true, cold: .8 })), mk(F, FN, FH, Tiles.floor ||= G.mat({ ground: 1, cold: 1.1 }))] : []);
  }
  shell() { for (let a = -6; a <= 5; a++) for (let b = -6; b <= 5; b++) this.part(a, b); }
  dig(i, j) { if (Math.abs(i) > 58 || Math.abs(j) > 58 || this.open[this.ix(i, j)]) return false; this.set(i, j, 1); const done = new Set(); for (const [p, q] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = Math.floor((i + p) / 12), b = Math.floor((j + q) / 12), k = a + ',' + b; if (!done.has(k)) { done.add(k); this.part(a, b); } } return true; }
  look() { const p = G.player, i = Math.round(p.x / TL), j = Math.round(p.z / TL); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) this.seen[this.ix(i + a, j + b)] = 1; }
  free() { for (const l of this.parts.values()) for (const m of l) m.geometry.dispose(); }
}

// ---------- under the wood ----------
class Under extends Tiles {
  constructor(x, z) {
    super(); this.under = 1; this.ox = Math.round(x / TL) * TL; this.oz = Math.round(z / TL) * TL; this.gx = this.ox / TL; this.gz = this.oz / TL; this.top = 5.4; this.reg = (G.dun = null, W.region(x, z).k); this.tier = W.tier(x, z) + .25; G.dun = this; this.id = 'under'; this.poi = { id: 'under' }; this.rooms = {}; this.gates = {};
    const o = this.o = { p: { id: 'dun', type: 'dun', x: 0, z: 0 }, g: new THREE.Group(), col: [], use: [], en: [], lights: [], traps: [] };
    for (let i = -59; i < 60; i++) for (let j = -59; j < 60; j++) { const a = i + this.gx, b = j + this.gz, n = noise(a / 6.5, b / 6.5, 110) * .72 + noise(a / 2.6, b / 2.6, 111) * .28; if (n > .625 || Math.hypot(i, j) < 1.8) this.set(i, j, 1); } this.shell(); G.scene.add(o.g);
    const mesh = (g, m, x, z, s) => { const q = new THREE.Mesh(g, m); q.position.set(x, 0, z); q.rotation.y = hash(x, z, 112) * TAU; q.scale.setScalar(s); o.g.add(q); }; // caverns have light, things living in them, and now and then a fist
    for (let i = -58; i < 59; i++) for (let j = -58; j < 59; j++) { if (!this.at(i, j) || Math.hypot(i, j) < 7) continue; const a = i + this.gx, b = j + this.gz, h = hash(a, b, 113), X = i * TL, Z = j * TL; if (h < .022) { mesh(W.geo.coral, W.soft, X, Z, .8 + h * 20); o.lights.push({ x: X, y: 1.4, z: Z, r: 11, p: () => .7 }); } else if (h < .034) { const id = `u${a},${b}`; if (!G.killed.has(id)) { const e = new Enemy(G.pickType(hash(a, b, 114), this.tier, this.reg), X, Z, { id, sleep: h < .03, poi: 'dun', awake: 1 }); G.enemies.push(e); o.en.push(e); } } else if (h < .0375 && !G.save.palms.includes(`f${a},${b}`)) this.fist(X, Z, `f${a},${b}`); }
  }
  fist(x, z, id) { const o = this.o, h = W.handParts(G.mat({}), 1), s = G.save; h.position.set(x, 1.1, z); h.curl(1); o.g.add(h); const c = { x, z, r: .6 }; o.col.push(c); o.lights.push({ x, y: 1.6, z, r: 9, p: () => s.palms.includes(id) ? .2 : .8 }); o.use.push({ x, z, r: 2.3, on: () => !s.palms.includes(id), label: () => 'Open the buried fist', act: () => { s.palms.push(id); h.curl(0); G.snd.play('quest'); const it = G.make({ tier: this.tier, reg: this.reg, min: 1, luck: .15 }); G.addItem(it) || G.dropItem(x, z + 1.5, it); G.bagAdd('obol', 1); if (hash(x, z, 115) < .35) G.tome(); G.store(); } }); }
  tick(dt) { const p = G.player; p.wet = 0; this.look(); if (Math.hypot(p.x, p.z) > 104 && !this.far) { this.far = 1; G.ui.sub('It gets too hard to dig past here. Go up, walk on, and dig down again.'); } }
  found(i, j) { // what was in the tile you just broke
    const s = G.save, a = i + this.gx, b = j + this.gz, h = hash(a, b, 116), x = i * TL, z = j * TL; if (h < .1) G.gain(10 + 14 * this.tier); else if (h < .135) { s.amber++; G.ui.toast('1 amber'); G.snd.play('get'); } else if (h < .175) G.bagAdd(['dust', 'moss', 'coral', 'dust'][h * 1e4 % 4 | 0], 1); else if (h < .183) G.bagAdd('obol', 1); else if (h < .19) { G.dropItem(x, z, G.make({ tier: this.tier, reg: this.reg, min: 1 })); G.ui.sub('There was something buried here.'); } else if (h < .212) { FX.grab(x, z, .9); const e = new Enemy('hand', x, z, { tier: this.tier, quest: 'x' }); e.wake(); e.cd = .8; G.enemies.push(e); G.ui.sub('You dug into somebody.'); } G.stat('dug');
  }
}
G.enterUnder = () => { const p = G.player, x = p.x, z = p.z; G.dropAll(); G.save.above = [x, z]; const u = new Under(x, z); W.live.set('dun', u.o); W.show(false); G.r.setClearColor(0x0a0607); p.x = p.z = 0; p.y = 0; p.hop = 0; p.vx = p.vz = 0; G.cam.tx = undefined; G.snd.play('slam'); G.ui.title('Under the wood', G.save.stat.under ? '' : `Hold ${G.ui.key('dig')} to dig. Press ${I.touch ? 'Use' : I.pad ? 'A' : G.ui.key('use')} to come back up`); G.stat('under'); };
G.surface = () => { const u = G.dun, p = G.player, x = u.ox + p.x, z = u.oz + p.z; if (W.special.some(s => s.type === 'boss' && !G.save.bosses.includes(s.boss) && dist2(s.x, s.z, x, z) < 30)) { G.snd.play('no'); G.ui.sub('Something enormous is rooted right above you. Dig further on.'); return; } G.quitDun(); p.x = x; p.z = z; G.cam.tx = undefined; G.settle(); W.collide(p, .6); p.go('jump'); p.hv = 6; p.jv = 0; p.plunge = 0; FX.emit(x, p.y + .2, z, 50, { r: 1.2, v: 4, up: 5, c: [.4, .3, .25] }); G.snd.play('slam'); G.shake(.3); G.store(); };
// called every frame while the player is in the dig state; true when the swing is over
G.digStart = p => {
  if (G.boss || p.perch) return false; if (!G.dun) { if (p.wet) { G.ui.toast('It fills up as fast as you dig.'); return false; } p.digUp = 0; p.digT = null; p.go('dig'); return true; }
  const c = [1.3, 2.1].map(d => [Math.round((p.x + Math.sin(p.yaw) * d) / TL), Math.round((p.z + Math.cos(p.yaw) * d) / TL)]).find(([i, j]) => !G.dun.open[G.dun.ix(i, j)]); if (!c) { if (G.time - (p.digW || 0) > 2) { p.digW = G.time; G.ui.toast('Face a wall to dig.'); } return false; } p.digT = c; p.go('dig'); return true;
};
G.digTick = p => {
  const T = p.digT ? .5 / (1 + G.M.spd + G.M.pts.grip * .012) : 1.5; if ((p.digS = (p.digS || 0) + 1) % 9 === 0) { FX.emit(p.x + Math.sin(p.yaw) * 1.1, p.y + (p.digT ? 1 : .1), p.z + Math.cos(p.yaw) * 1.1, 5, { v: 3, up: 2.5, c: [.5, .35, .28], l: .6 }); G.snd.play('step', 2.2); } if (p.t < T) return false; if (!p.digT) { G.enterUnder(); return true; }
  const [i, j] = p.digT; if (G.dun.dig(i, j)) { G.snd.play('hit'); G.shake(.1); FX.emit(i * TL, 1, j * TL, 22, { r: 1.4, v: 3, up: 2, c: [.55, .38, .3], l: .8 }); if (G.dun.found) G.dun.found(i, j); } return true;
};
