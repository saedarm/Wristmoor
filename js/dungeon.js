// Hollows: dungeons inside the great trees. Rooms sit on a small grid; the plan is one of a few templates, turned and mirrored.
'use strict';
const TL = 2, GN = 128, STEP = 13; // tile size in metres, grid size, tiles between room centres
// S start, C the room before the boss (always beside S, so its gate is the shortcut), Z boss, K key, L loot, X trapped loot
const PLANS = [
  { r: { S: [0, 0], A: [0, 1], B: [1, 1], C: [1, 0], Z: [2, 0], K: [1, 2], L: [-1, 1] }, e: ['SA', 'AB', 'BC', 'BK', 'AL'] },
  { r: { S: [0, 0], A: [0, 1], B: [0, 2], E: [1, 2], F: [1, 1], C: [1, 0], Z: [2, 0], K: [-1, 2], L: [2, 2], X: [2, 1] }, e: ['SA', 'AB', 'BE', 'EF', 'FC', 'BK', 'EL', 'FX'] },
  { r: { S: [0, 0], A: [-1, 0], B: [-1, 1], E: [0, 1], C: [1, 0], F: [1, 1], Z: [2, 0], K: [0, 2], X: [-2, 1], L: [2, 1] }, e: ['SA', 'AB', 'BE', 'EF', 'FC', 'EK', 'BX', 'FL'] }
];
const MINI = { wood: 'gaoler', coral: 'mother', bog: 'sump', slate: 'sexton' };
class Hollow extends Tiles {
  constructor(p) {
    super();
    this.id = p.id; this.poi = p; const reg = this.reg = (G.dun = null, p.house ? 'bog' : p.floor ? RK[(p.floor + G.save.seed) % 4] : W.region(p.x, p.z).k); this.tier = p.house ? 1.5 + (G.save.crossed || 0) * .35 : p.floor ? 1.5 + p.floor * .4 : W.tier(p.x, p.z) * (p.id === 'hollow0' ? 1 : 1.08); const r = rngFrom(hash(p.x, p.z, 80)); this.s = G.save.dun[p.id] ||= { loot: [] };
    const plan = PLANS[p.id === 'hollow0' ? 0 : r() * 3 | 0], turn = r() * 4 | 0, flip = r() < .5; this.rooms = {};
    for (const k in plan.r) { let [x, z] = plan.r[k]; if (flip) x = -x; for (let i = 0; i < turn; i++) [x, z] = [z, -x]; this.rooms[k] = { k, x: x * STEP * TL, z: z * STEP * TL }; } const { C, S, Z } = this.rooms, dx = Math.sign(Z.x - C.x), dz = Math.sign(Z.z - C.z); Z.x += dx * 8; Z.z += dz * 8;
    { const all = Object.values(this.rooms), cand = []; for (const R of all) if ('ABKLEF'.includes(R.k)) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = R.x + a * STEP * TL, z = R.z + b * STEP * TL; if (all.every(q => dist2(q.x, q.z, x, z) > (q.k === 'Z' ? 27 : 12))) cand.push([R, x, z]); } if (cand.length) { const [R, x, z] = cand[r() * cand.length | 0]; this.rooms.H = { k: 'H', x, z }; this.hide = R; } }
    for (const R of Object.values(this.rooms)) { const q = R.r = R.k === 'Z' ? 7.2 : R.k === 'S' ? 4 : 3.8 + r() * 1.2, a0 = r() * 9; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const a = Math.atan2(j, i); if (Math.hypot(i, j) < q + (R.k === 'Z' ? 0 : .6 * sp(a * 3 + a0))) this.set(R.x / TL + i, R.z / TL + j, 1); } }
    this.halls = plan.e.map(e => [this.rooms[e[0]], this.rooms[e[1]]]); this.halls.push([C, Z], [S, C]); if (this.rooms.H) this.halls.unshift([this.hide, this.rooms.H]); for (const [a, b] of this.halls) { const n = Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) / TL, ux = Math.sign(b.x - a.x), uz = Math.sign(b.z - a.z); for (let i = 0; i <= n; i++) for (let w = -1; w <= 1; w++) this.set(a.x / TL + ux * i + uz * w, a.z / TL + uz * i + ux * w, 1); }
    G.dun = this; this.gates = {}; this.gate('boss', C, Z, this.s.gate); this.gate('cut', C, S, this.s.cut); if (this.rooms.H) this.gate('wall', this.hide, this.rooms.H, this.s.wall); this.build(r);
  }
  gate(k, a, b, isOpen) { const dx = Math.sign(b.x - a.x), dz = Math.sign(b.z - a.z), off = k === 'boss' ? 7 : 6.5, i = Math.round(a.x / TL + dx * off), j = Math.round(a.z / TL + dz * off), g = this.gates[k] = { x: i * TL, z: j * TL, dx, dz, tiles: [], open: isOpen }; for (let w = -1; w <= 1; w++) { g.tiles.push([i + dz * w, j + dx * w]); if (!isOpen) this.set(i + dz * w, j + dx * w, 2); } }
  release(k) { const g = this.gates[k]; g.open = true; g.t = 0; for (const [i, j] of g.tiles) this.set(i, j, 1); G.snd.play('break'); G.snd.play('slam'); G.shake(.4); }
  build(r) {
    const p0 = this.poi;
    const o = this.o = { p: { id: 'dun', type: 'dun', x: 0, z: 0 }, g: new THREE.Group(), col: [], use: [], en: [], lights: [], traps: [] }, { S, C, Z } = this.rooms;
    this.shell();
    const mesh = (geo, mat, x, z, s = 1, a = 0, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = a; m.scale.setScalar(s); o.g.add(m); return m; }, light = (x, z, rr, p, y = 2) => o.lights.push({ x, y, z, r: rr, p: () => p });
    // the fire at the bottom of the way in
    o.fm = G.mat({ sway: 1 }); mesh(W.geo.fire, o.fm, S.x, S.z, .8); o.fx = S.x; o.fz = S.z; light(S.x, S.z, 14, 1.05, 1); o.use.push({ x: S.x, z: S.z, r: 2.4, label: () => 'Rest', act: () => G.restDun() });
    const far = Math.atan2(S.x - this.rooms.A.x, S.z - this.rooms.A.z), ex = S.x + sp(far) * 6, ez = S.z + Math.cos(far) * 6; mesh(W.geo.hole, W.mat, S.x + sp(far) * 7.4, S.z + Math.cos(far) * 7.4, 1, far + Math.PI, .1); o.use.push({ x: ex, z: ez, r: 2.6, label: () => 'Climb out', act: () => G.leaveDun() }); light(ex, ez, 8, .5);
    // gates
    for (const k in this.gates) { const g = this.gates[k]; g.m = []; if (g.open) continue; if (k === 'wall') { const m = new THREE.Mesh(new Geo().add(new THREE.BoxGeometry(7.4, 8, .7, 8, 7, 1), G.xf(0, 3.8, 0), (x, y) => Math.max(0, .5 - Math.abs(noise(x * .9 + 40, y * .7, 97) - .5) * 5) + (y < .4 ? .3 : .03)).done(), W.mat); m.position.set(g.x, 0, g.z); m.rotation.y = g.dx ? Math.PI / 2 : 0; o.g.add(m); g.m.push(m); continue; } for (let i = -2; i <= 2; i++) g.m.push(mesh(W.geo.post, k === 'boss' ? G.emberMat : W.grey, g.x + g.dz * i * 1.25, g.z + g.dx * i * 1.25, .72, i * 2, -.4)); light(g.x, g.z, 7, .5); }
    const gb = this.gates.boss, gc = this.gates.cut, gw = this.gates.wall; if (gw) o.use.push({ x: gw.x, z: gw.z, r: 3, on: () => !gw.open, label: () => 'The wall is thin here', act: () => { this.s.wall = 1; this.release('wall'); G.ui.sub('Somebody has been here before you.'); G.store(); } }); o.use.push({ x: gb.x, z: gb.z, r: 3.2, on: () => !gb.open, label: () => this.s.key ? 'Use the nail key' : 'Shut. It wants a nail', act: () => { if (!this.s.key) return G.snd.play('no'); this.s.gate = 1; this.release('boss'); G.store(); } }, { x: gc.x, z: gc.z, r: 3.2, on: () => !gc.open, label: () => this.side() ? 'Pull the fingers apart' : 'It opens from the other side', act: () => { if (!this.side()) return G.snd.play('no'); this.s.cut = 1; this.release('cut'); G.ui.sub('That leads straight back to the fire.'); G.store(); } });
    // rooms
    const foes = (R, n) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = 2.5 + r() * 3, id = `${this.id}:${R.k}${i}`, type = G.pickType(r(), this.tier + .4, this.reg), sl = r() < .45; if (G.killed.has(id)) continue; const e = new Enemy(type, R.x + Math.cos(a) * d, R.z + sp(a) * d, { id, sleep: sl, poi: 'dun' }); G.enemies.push(e); o.en.push(e); } };
    const fist = (R, k, act, lbl) => { const h = W.handParts(G.mat({}), 1), dn = () => k === 'K' ? this.s.key : this.s.loot.includes(k); h.position.set(R.x, 1.1, R.z); h.curl(dn() ? 0 : 1); o.g.add(h); o.col.push({ x: R.x, z: R.z, r: .6 }); light(R.x, R.z, 10, .75); o.use.push({ x: R.x, z: R.z, r: 2.3, on: () => !dn(), label: () => lbl, act: () => { act(); G.after(() => h.curl(0), 200); G.snd.play('quest'); FX.emit(R.x, 1.7, R.z, 30, { v: 2, up: 3, g: 2 }); G.store(); } }); };
    const n = (this.tier > 2.2 ? 1 : 0) + (p0.floor && p0.floor % 3 === 0 ? 1 : 0);
    for (const R of Object.values(this.rooms)) {
      if (R.k === 'S') continue; if (R.k === 'H') { light(R.x, R.z, 11, .5); fist(R, 'H', () => { this.s.loot.push('H'); G.addItem(G.make({ tier: this.tier, reg: this.reg, min: 2, luck: .15 })) || G.dropItem(R.x, R.z + 1.5, G.make({ tier: this.tier, reg: this.reg, min: 2 })); G.findNote(); }, 'Open the fist'); continue; } for (let i = 0; i < (R.k === 'Z' ? 10 : 3); i++) { const a = r() * TAU, d = (R.r - .4) * TL * (R.k === 'Z' ? .97 : .82), x = R.x + Math.cos(a) * d, z = R.z + sp(a) * d; if (this.halls.some(([p, q]) => Math.abs(q.x - p.x) > Math.abs(q.z - p.z) ? Math.abs(z - p.z) < 3.8 && (p === R || q === R) : Math.abs(x - p.x) < 3.8 && (p === R || q === R))) continue; if (r() < .5) { mesh(W.geo.post, W.mat, x, z, .7 + r() * .5, r() * 6); o.col.push({ x, z, r: .5 }); } else mesh(W.geo.coral, W.soft, x, z, .9 + r() * .8, r() * 6); }
      const h = r() * TAU, hd = mesh(W.geo['head' + (r() * 3 | 0)], W.mat, R.x + sp(h) * R.r * TL * .98, R.z + Math.cos(h) * R.r * TL * .98, .8 + r() * .5, h + Math.PI, 2.6 + r()); light(R.x, R.z, R.k === 'Z' ? 24 : 13, R.k === 'Z' ? .7 : .55, 3);
      if (R.k === 'Z' || R.k === 'C') { if (R.k === 'C') foes(R, 2 + n); continue; } if (R.k === 'K') { foes(R, 3 + n); fist(R, 'K', () => { this.s.key = 1; G.ui.get('Nail key', 'Opens the gate to whatever lives at the bottom.'); }, 'Open the fist'); continue; }
      if (R.k === 'L' || R.k === 'X') { if (R.k === 'L') foes(R, 1 + n); else for (let i = 0; i < 6; i++) o.traps.push({ k: 'spike', x: R.x + Math.cos(i / 6 * TAU) * 3, z: R.z + sp(i / 6 * TAU) * 3, t: i * .45, e: 2.7 }); fist(R, R.k, () => { this.s.loot.push(R.k); G.dunLoot(this, R.k); }, 'Open the fist'); continue; } foes(R, 2 + (r() * 1.6 | 0) + n);
    }
    this.halls.slice(1, -2).forEach(([a, b], i) => { const ux = Math.sign(b.x - a.x), uz = Math.sign(b.z - a.z), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (i % 2 === 0) for (let k = -1; k <= 1; k++) o.traps.push({ k: 'spike', x: mx + ux * k * 2.6, z: mz + uz * k * 2.6, t: k * .5 + 1, e: 2.5 }); else { const y = 1.15, x = mx + uz * 2.7, z = mz + ux * 2.7; mesh(W.geo.head1, W.mat, x + uz * .5, z + ux * .5, .62, Math.atan2(-uz, -ux), y); o.traps.push({ k: 'mouth', x, z, dx: -uz, dz: -ux, y, t: 1, e: 1.5 }); } });
    // the thing at the bottom
    if (!this.s.done) { const e = p0.house ? new Creature('hound', Z.x, Z.z, { tier: this.tier, sleep: true }) : new Enemy(MINI[this.reg], Z.x, Z.z, { tier: 1 + (this.tier - 1) * .75, sleep: true, yaw: Math.atan2(Z.x - C.x, Z.z - C.z) }); e.ghost = true; G.enemies.push(e); this.boss = e; }
    if (p0.house && this.s.done) G.hadesIn(this); o.use.push({ x: Z.x, z: Z.z, r: 3, on: () => this.s.done && !G.boss && !p0.house, label: () => p0.floor ? `Go down to floor ${p0.floor + 1}` : 'Climb out', act: () => p0.floor ? G.nextFloor() : G.leaveDun() }); G.scene.add(o.g);
  }
  side() { const p = G.player, { S, C } = this.rooms; return dist2(p.x, p.z, C.x, C.z) < dist2(p.x, p.z, S.x, S.z); }
  tick(dt) {
    const p = G.player; p.wet = 0; const D = 15 * (1 + (this.tier - 1) * .2); for (const t of this.o.traps) { if (dist2(t.x, t.z, p.x, p.z) > 15) continue; t.t -= dt * (G.unheld > 0 ? .4 : 1); if (t.t < 0) { t.t = t.e; if (t.k === 'spike') G.hazard(t.x, t.z, 1.35, .75, D); else { G.shoot(t.x + t.dx * .4, t.y, t.z + t.dz * .4, t.x + t.dx * 9, t.y, t.z + t.dz * 9, 11, D, { t: 1.2, s: 1.2 }); G.snd.play('spit'); } } }
    for (const k in this.gates) { const g = this.gates[k]; if (g.open && g.t < 1) { g.t += dt; for (const m of g.m) m.position.y = -.4 - g.t * 5; } }
    this.look();
    const Z = this.rooms.Z; if (this.boss && !G.boss && p.st !== 'dead' && dist2(p.x, p.z, Z.x, Z.z) < 10) { const e = this.boss; this.boss = null; G.startBoss(-1, Z.x, Z.z, [e]); }
  }
}
G.enterDun = (p, quiet) => { const s = G.save; if (!G.dun) s.above = [G.player.x, G.player.z]; G.dropAll(); G.dun = null; G.dun = new Hollow(p); s.inDun = p.id; W.live.set('dun', G.dun.o); W.show(false); G.r.setClearColor(0x0a0607); const S = G.dun.rooms.S, A = G.dun.rooms.A, pl = G.player, a = Math.atan2(A.x - S.x, A.z - S.z); pl.x = S.x - sp(a) * 3; pl.z = S.z - Math.cos(a) * 3; pl.y = 0; pl.yaw = G.cam.yaw = a; pl.vx = pl.vz = 0; G.cam.tx = undefined; if (!quiet) { G.ui.title(p.name || 'The Hollow', REG[G.dun.reg].n); G.snd.play('boss'); } G.store(); };
G.dropAll = () => { G.dun?.free(); G.pets = G.pets?.forEach(p => G.scene.remove(p.h)) || []; for (const id of [...W.live.keys()]) G.PL.close(id); if (G.dun) { G.scene.remove(G.dun.o.g); W.live.delete('dun'); } G.enemies.forEach(e => !e.gone && e.remove()); G.enemies = []; for (const c of W.chunks.values()) c.spawns.forEach(s => s.e = null); G.clearShots(); };
G.quitDun = () => { if (!G.dun) return; G.dropAll(); G.dun = null; G.save.inDun = null; W.show(true); G.r.setClearColor(0x0c1719); };
G.nextFloor = () => { const n = G.dun.poi.floor + 1, p = G.wellPoi(n), ab = G.save.above; delete G.save.dun[G.dun.id]; delete G.save.dun[p.id]; G.killed.clear(); G.enterDun(p); G.save.above = ab; };
G.leaveDun = () => { if (G.dun.poi.house) return G.leaveHouse(); if (G.dun.poi.floor) delete G.save.dun[G.dun.id]; const [x, z] = G.save.above || [0, 0]; G.quitDun(); G.killed.clear(); const p = G.player; p.x = x; p.z = z; G.cam.tx = undefined; G.settle(); G.ui.title(REG[W.region(x, z).k].n, ''); G.store(); };
G.restDun = () => { const s = G.save, p = G.player, id = G.dun.poi; p.hp = p.maxHp; p.will = p.maxWill; s.sap = s.sapMax; s.cinders = Math.max(s.cinders, 3); G.killed.clear(); G.enterDun(id, true); p.go('rest'); s.oddUsed = 0; G.stat('rests'); if (G.role('merchant')) G.restock(); G.snd.play('drink'); G.ui.menu('level', true); };
G.dunLoot = (d, k) => { // the two fists in a hollow: one weapon you don't have yet, one good item
  const s = G.save, r = hash(d.poi.x, d.poi.z, k === 'X' ? 87 : 86), miss = Object.keys(WEAP).filter(w => !G.kinds(w)), give = o => G.addItem(o) || G.dropItem(G.player.x, G.player.z, o); G.gain(130 * d.tier); s.amber += 2; G.ui.toast('2 amber');
  if (k === 'X' || r < .4) G.tome(); if (k === 'L' && miss.length) give(G.make({ t: 'w', k: miss[r * miss.length | 0], tier: d.tier, reg: d.reg, min: 1 })); else give(G.make({ t: k === 'X' ? 'c' : undefined, tier: d.tier, reg: d.reg, min: 1, luck: .2 }));
};
G.miniWon = () => {
  if (G.dun.poi.house) return G.houndDown();
  const s = G.save, d = G.dun, f = d.poi.floor; d.s.done = 1; s.amber += 2; G.gain(420 * d.tier); G.snd.play('win'); G.fate(30); G.ui.title(f ? `Floor ${f} is quiet` : 'The hollow is quiet', ''); if (f) s.best = Math.max(s.best || 0, f); else { s.done.push(d.id); s.bones++; }
  G.after(() => { if (!f) G.ui.get('Knuckle bone', 'One more skill point.'); else if (f % 3 === 0) { s.bones++; G.ui.get('Knuckle bone', 'One more skill point.'); } const it = G.make({ tier: d.tier, reg: d.reg, min: 2, luck: .12 + (f || 0) * .02 }); G.addItem(it) || G.dropItem(G.player.x, G.player.z, it); G.ui.sub(f ? 'There is a way down. The door by the fire still leads up.' : 'There is a way up from here.'); }, 1800); G.questEvent('hollow', { id: d.id }); G.store();
};
