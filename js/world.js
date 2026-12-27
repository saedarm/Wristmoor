// World: endless terrain, hand-trees, and the places scattered through it. All of it comes from the seed.
'use strict';
const W = G.world = {};
const CH = 40, CELL = 84, VIEW = 4;
W.special = []; W.cells = new Map(); W.chunks = new Map(); W.live = new Map();

W.reset = () => {
  for (const c of W.chunks.values()) { G.scene.remove(c.mesh); c.mesh.geometry.dispose(); }
  for (const p of W.live.values()) G.scene.remove(p.g);
  W.chunks.clear(); W.sites.clear(); W.cells.clear(); W.live.clear(); W.special = []; W.cc = null;
  const a0 = W.a0 = hash(1, 2, 77) * TAU, dir = hash(3, 1, 77) < .5 ? 1 : -1;
  W.special.push({ id: 'start', type: 'start', x: 0, z: 0, r: 20 });
  G.BOSSES.forEach((b, i) => {
    if (b.home) return; const a = a0 + dir * i * 2.1 + (hash(i, 5, 77) - .5) * .5, d = [215, 350, 500][i], x = Math.sin(a) * d, z = Math.cos(a) * d;
    W.special.push({ id: 'boss' + i, type: 'boss', boss: i, x, z, r: 27, reg: b.reg });
    if (i === 0) W.special.push({ id: 'hollow0', type: 'hollow', x: Math.sin(a + dir * .7) * 118, z: Math.cos(a + dir * .7) * 118, r: 12, name: 'The First Hollow' });
    W.special.push({ id: 'bfire' + i, type: 'fire', x: x - Math.sin(a) * 46, z: z - Math.cos(a) * 46, r: 9, name: b.fire });
  });
  if (G.save?.camp) W.pitch(); const at = (id, type, t, d, r) => { const a = a0 + dir * t, q = { id, type, x: Math.sin(a) * d, z: Math.cos(a) * d, r }; W.special.push(q); return q; }; at('well', 'well', 4.9, 84, 9); at('ferry', 'ferry', 2.65, 128, 10); { const q = at('roost0', 'roost', -.75, 96, 8); q.name = 'The First Roost'; }
  for (const [k, t, d] of [['iris', 1.15, 172], ['odd', 3.25, 215], ['tally', 5.5, 150]]) { const q = at('story:' + k, 'story', t, d, 8); if (k !== 'tally') for (let i = 0; i < 3; i++) { const b = a0 + i * 2.09 + t; W.special.push({ id: `spot:${k}:${i}`, type: 'spot', x: q.x + Math.sin(b) * 58, z: q.z + Math.cos(b) * 58, r: 7 }); } }
  W.placeTowns();
};
// ---------- regions: big patches of land with their own shape, light and dead ----------
const REG = G.REG = {
  wood: { n: 'The Wood', fog: [.078, .165, .173], sl: [.17, .27, .31], den: .0125, foes: [['still', 5], ['hand', 1, 1.15, 3], ['bristle', .4, 1.5, 3], ['hanger', .8, 1.3, 2.6], ['runner', 0, 2, 1.6], ['warden', 0, 2.4, 2]] },
  coral: { n: 'The Burning Shelf', fog: [.26, .085, .06], sl: [.32, .16, .14], den: .014, foes: [['host', 4], ['runner', 3], ['bristle', 2], ['still', 1], ['warden', 0, 2.8, 1.4]] },
  bog: { n: 'The Drowned Hands', fog: [.1, .17, .11], sl: [.17, .3, .22], den: .021, foes: [['drowned', 4.5], ['hand', 4], ['bristle', 1.4], ['lamp', .8, 1.8, 1.4]] },
  slate: { n: 'The Bare Hills', fog: [.13, .19, .27], sl: [.27, .35, .43], den: .0095, foes: [['door', 3.4], ['still', 3], ['lamp', 1.6], ['bristle', 1.4], ['warden', 0, 2.2, 2]] }
};
const RK = Object.keys(REG), VS = 290; W.sites = new Map();
const site = (i, j) => { const k = i * 4099 + j; let s = W.sites.get(k); if (!s) { const home = i === 0 && j === 0; s = { x: home ? 0 : (i + (hash(i, j, 90) - .5) * .7) * VS, z: home ? 0 : (j + (hash(i, j, 91) - .5) * .7) * VS, k: home ? 'wood' : RK[hash(i, j, 92) * 4 | 0] }; W.sites.set(k, s); } return s; };
W.region = (x, z) => { // nearest region and how far inside it we are (0 at the border, 1 well in)
  if (G.dun) return { k: G.dun.reg, w: 1 }; const wx = x + (noise(x / 60, z / 60, 93) - .5) * 60, wz = z + (noise(x / 60, z / 60, 94) - .5) * 60, i0 = Math.round(wx / VS), j0 = Math.round(wz / VS); let a = null, d1 = 1e9, d2 = 1e9; const l = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = site(i0 + i, j0 + j); l.push([dist2(s.x, s.z, wx, wz), s.k]); } for (const s of W.special) if (s.reg) l.push([dist2(s.x, s.z, wx, wz) - 60, s.reg]);
  for (const s of l) if (s[0] < d1) { d1 = s[0]; a = s[1]; } for (const s of l) if (s[1] !== a && s[0] < d2) d2 = s[0]; return { k: a, w: smooth((d2 - d1) / 70) };
};
const BOG = -3.4;
W.wet = (x, z) => { if (G.dun) return 0; const r = W.region(x, z); return r.k === 'bog' && r.w > .5 && Math.abs(W.h(x, z) - BOG) < .12 ? 1 : 0; };
W.tier = (x, z) => G.dun ? G.dun.tier : 1 + Math.hypot(x, z) / 170 + (G.save?.cycle || 0) * 2.2;

const FN1 = ['Low', 'Far', 'Third', 'Quiet', 'Split', 'Cold', 'Widow', 'Long', 'Blind', 'Last', 'Thumb', 'Bent'], FN2 = ['Knuckle', 'Palm', 'Wrist', 'Hollow', 'Hill', 'Reach', 'Lantern', 'Crossing', 'Bank', 'Root', 'Stair', 'Field'];
W.cell = (cx, cz) => {
  const k = cx + ',' + cz; let p = W.cells.get(k); if (p !== undefined) return p;
  const x = (cx + .5 + (hash(cx, cz, 1) - .5) * .5) * CELL, z = (cz + .5 + (hash(cx, cz, 2) - .5) * .5) * CELL;
  const r2 = hash(cx, cz, 7), lattice = (((cx + 2 * cz) % 4) + 4) % 4 === 0, r = hash(cx, cz, 3);
  let type = lattice ? 'fire' : r < .28 ? 'nest' : r < .46 ? 'ruin' : r < .66 ? 'hollow' : r < .83 ? 'lost' : r < .94 ? 'elite' : null; if (type !== 'fire' && type !== 'lost' && type !== 'hollow') { if (r2 < .19) type = 'roost'; else if (r2 > .79) type = 'camp'; else if (type === null || r > .36 && r < .46 || type === 'elite' && r > .9) type = 'farm'; else if ((((cx + 2 * cz) % 4) + 4) % 4 === 2 && r2 < .5) type = 'fire'; }
  if (type && W.special.some(s => s.id !== 'camp' && dist2(s.x, s.z, x, z) < (s.type === 'fire' ? 40 : s.type === 'town' ? 80 : s.type === 'side' ? 28 : s.type === 'spot' ? 24 : s.type === 'story' || s.type === 'well' || s.type === 'ferry' || s.type === 'roost' ? 32 : 62))) type = null;
  p = type ? { id: type + k, type, x, z, cx, cz, r: type === 'nest' || type === 'camp' ? 12 : type === 'farm' ? 13 : type === 'elite' || type === 'hollow' ? 12 : 9, name: FN1[hash(cx, cz, 4) * FN1.length | 0] + ' ' + FN2[hash(cx, cz, 5) * FN2.length | 0] } : null;
  if (p && type === 'fire') p.npc = hash(cx, cz, 6) < .6;
  W.cells.set(k, p); return p;
};
W.near = (x, z, rad = 1) => {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), o = [];
  for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) { const p = W.cell(cx + i, cz + j); if (p) o.push(p); }
  for (const s of W.special) if (dist2(s.x, s.z, x, z) < CELL * (rad + 1)) o.push(s); return o;
};
W.find = id => id === 'house' ? { id: 'house', type: 'house', house: 1, x: 7777, z: 3331, name: 'The House Below' } : id.startsWith('well:') ? G.wellPoi(+id.slice(5)) : W.special.find(s => s.id === id) || (() => { const m = id.match(/^([a-z]+)(-?\d+),(-?\d+)$/); return m ? W.cell(+m[2], +m[3]) : null; })();
const raw = (x, z) => {
  const b = noise(x / 74, z / 74, 20), m = noise(x / 29, z / 29, 21), h = b * 15 + m * 4.5 + noise(x / 10, z / 10, 22) * .8 - 9, r = W.region(x, z); if (r.k === 'wood' || r.w <= 0) return h; let t = h;
  if (r.k === 'bog') t = BOG + Math.max(0, m - .44) * 7 + Math.max(0, b - .6) * 5;
  if (r.k === 'slate') { const q = 1 - Math.abs(noise(x / 48, z / 48, 23) * 2 - 1); t = h * 1.1 + q * q * 17 - 3; const u = t / 7.5, f = Math.floor(u); t = lerp(t, (f + smooth((u - f - .5) / .5)) * 7.5, .85); }
  if (r.k === 'coral') { const q = (b * 15 + m * 6) / 4.2, f = Math.floor(q); t = (f + smooth((q - f - .7) / .3)) * 4.2 - 9; }
  return lerp(h, t, r.w);
};
W.h = (x, z, list) => {
  if (G.dun) return 0; let h = raw(x, z);
  for (const p of list || W.near(x, z)) { const d = dist2(p.x, p.z, x, z); if (d < p.r * 1.9) h = lerp(p.y ?? (p.y = raw(p.x, p.z)), h, smooth((d - p.r * .85) / (p.r * 1.05))); }
  return h;
};

// ---------- meshes ----------
const M4 = new THREE.Matrix4();
function addHead(g, m, R, kind, lo) {
  const Q = (x, y, z, rx, ry, rz, s, sy, sz) => m.clone().multiply(G.xf(x * R, y * R, z * R, rx, ry, rz, s * R, (sy ?? s) * R, (sz ?? s) * R));
  g.add(new THREE.SphereGeometry(1, lo ? 7 : 12, lo ? 5 : 9), Q(0, 0, 0, 0, 0, 0, 1), .95);
  const n = lo ? 16 : 54; const c = V(0, 0, 0), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * 1.75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); c.set(Math.cos(a) * r, y, Math.sin(a) * r);
    if (c.z > .45 && c.y < .45) continue; q.setFromUnitVectors(V(0, 1, 0), c); const L = .5 + .35 * hash(i, 3, 5);
    g.add(new THREE.ConeGeometry(.075, L * 1.25, 4), m.clone().multiply(new THREE.Matrix4().compose(c.clone().multiplyScalar(R * (.93 + L * .6)), q, V(R, R, R))), 1.05);
  }
  if (kind === 'mouth') {
    g.add(new THREE.SphereGeometry(.9, 8, 6), Q(0, -.3, .32, 0, 0, 0, .95, .55, .9), .02);
    const t = lo ? 6 : 13; for (let i = 0; i < t; i++) { const a = (i / (t - 1) - .5) * 2.2; g.add(new THREE.ConeGeometry(.07, .28, 4), Q(Math.sin(a) * 1.02, -.02, Math.cos(a) * 1.02, Math.PI, 0, 0, 1), 1.3); }
  } else {
    g.add(new THREE.SphereGeometry(1, 9, 7), Q(0, -.38, .5, 0, 0, 0, .66, .56, .66), .07);
    for (const s of kind === 'three' ? [-1, 1, 0] : [-1, 1]) g.add(new THREE.SphereGeometry(.2, 7, 5), Q(s * .42, s ? .2 : .56, .88 - (s ? 0 : .06), 0, 0, 0, 1), 2);
  }
}
G.addHead = addHead;
function finger(g, base, dir, len, r, lo, hot = 1) {
  const pts = [], bend = V(0, 1, 0), n = lo ? 4 : 9, p = base.clone(), d = dir.clone().normalize();
  for (let i = 0; i <= n; i++) { pts.push(p.clone()); const f = i / n; if (Math.abs(f - .5) < .16) d.lerp(bend, .24).normalize(); p.addScaledVector(d, len / n); }
  g.tube(pts, f => r * (1.12 - .5 * f) * (1 + .2 * Math.exp(-(((f - .5) / .07) ** 2)) + .12 * Math.exp(-(((f - .8) / .05) ** 2))) * (f > .93 ? Math.sqrt(Math.max(.02, 1 - ((f - .93) / .075) ** 2)) : 1), f => .1 + hot * (1.05 * Math.exp(-(((f - .52) / .1) ** 2)) + .85 * Math.exp(-(((f - .8) / .06) ** 2)) + .3 * f), lo ? 5 : 8, .05);
  if (!lo) for (let i = 0; i < 3; i++) { const q = pts[4 + i * 2 | 0]; g.add(new THREE.ConeGeometry(r * .16, r * 1.3, 4), new THREE.Matrix4().compose(q.clone().add(V(Math.sin(i * 2.2) * r * .8, r * .2, Math.cos(i * 2.2) * r * .8)), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.sin(i * 2.2), .7, Math.cos(i * 2.2)).normalize()), V(1, 1, 1)), .9); }
  return pts[n];
}
function buildTree(s, lo, big) {
  const r = rngFrom(s), g = new Geo(), H = big ? 13 : 8 + r() * 3, R = big ? 3.1 : 1.35 + r() * .35, pts = [];
  for (let i = 0; i <= (lo ? 4 : 12); i++) { const f = i / (lo ? 4 : 12); pts.push(V(Math.sin(f * 2 + s * 9) * .25, f * H - .5, Math.cos(f * 3) * .2)); }
  g.tube(pts, f => R * (1 + 1.1 * Math.exp(-f * 9) + .35 * Math.exp(-(((f - .92) / .2) ** 2))), (f, a) => .1 + .2 * Math.max(0, Math.sin(a * 6 + f * 2)) + .3 * f * f, lo ? 7 : 18, .07);
  if (!lo) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(), l = R * (1.8 + r()); g.tube([0, .3, .6, 1].map(f => V(Math.cos(a) * (R * .9 + l * f), .9 * (1 - f) ** 2 - .35 * f, Math.sin(a) * (R * .9 + l * f))), f => R * .34 * (1 - f * .85), f => .22, 5); }
  const n = big ? 12 : 7 + r() * 3 | 0;
  for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .5, up = i % 3 === 0 ? 1.3 + r() : .12 + r() * .6; finger(g, V(Math.cos(a) * R * .55, H * (.74 + r() * .22), Math.sin(a) * R * .55), V(Math.cos(a), up, Math.sin(a)), (big ? 9 : 6) + r() * 3.4, R * (.25 + r() * .08), lo); }
  g.tube([V(0, H - .62, 0), V(0, H - .56, 0), V(0, H - .52, 0)], f => R * (1.32 - f * 1.3), () => .3, lo ? 7 : 16); // the palm, flat enough to stand on
  for (let i = 0; i < 3; i++) finger(g, V(Math.cos(i * 2.1 + s * 9) * R * .95, H - .6, Math.sin(i * 2.1 + s * 9) * R * .95), V(Math.cos(i * 2.1 + s * 9) * .35 + (r() - .5) * .3, 1, Math.sin(i * 2.1 + s * 9) * .35 + (r() - .5) * .3), (big ? 8 : 5) + r() * 3, R * .26, lo);
  const heads = big ? 0 : 2 + r() * 3 | 0;
  for (let i = 0; i < heads; i++) { const a = r() * TAU, hr = R * (.62 + r() * .2); addHead(g, G.xf(Math.sin(a) * R * 1.12, H * (.6 + r() * .28), Math.cos(a) * R * 1.12, .25, a, 0), hr, ['eyes', 'mouth', 'three'][r() * 3 | 0], lo); }
  return g.done();
}
function buildCoral(big) {
  const g = new Geo(), r = rngFrom(big ? .31 : .77), n = big ? 30 : 12;
  for (let i = 0; i < n; i++) { const a = i / n * TAU * 2.4, o = r() * .5, L = (big ? 1.5 : .9) * (1.2 - o) * (.7 + r() * .5), p = []; for (let k = 0; k <= 6; k++) { const f = k / 6; p.push(V(Math.cos(a) * (o * .7 + f * .35) + Math.sin(f * 7 + a) * .09, f * L, Math.sin(a) * (o * .7 + f * .35) + Math.cos(f * 6 + a) * .09)); } g.tube(p, f => .062 * (1.1 - f * .75), f => .45 + f * .6, 5); }
  return g.done();
}
function buildStar() { const g = new Geo(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.tube([0, .5, 1].map(f => V(Math.cos(a) * f * .45, .05 + Math.sin(f * 2.4) * .16, Math.sin(a) * f * .45)), f => .035 * (1 - f * .8), () => .75, 3); } return g.done(); }
function buildRock() { const g = new Geo(), s = new THREE.IcosahedronGeometry(1, 1), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const k = .75 + .4 * hash(p.getX(i) * 50, p.getY(i) * 50 + p.getZ(i) * 90, 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .7, p.getZ(i) * k); } s.computeVertexNormals(); g.add(s, null, .04); return g.done(); }
// a hand: palm at the origin, fingers up. Returned as parts so it can open and close
W.handParts = (mat, s = 1) => {
  if (!W._hp) { const p = new Geo(); p.tube([V(0, -1.9, 0), V(0, -1.2, 0), V(0, -.75, 0), V(0, -.35, 0), V(0, .1, 0), V(0, .42, 0), V(0, .56, 0), V(0, .6, 0)], f => [.24, .25, .27, .42, .56, .53, .34, .02][Math.round(f * 7)], (f, a) => .16 + .55 * Math.exp(-(((f - .3) / .09) ** 2)) + .5 * smooth(f * 2 - 1), 10, .05); for (let i = 0; i < p.p.length; i += 3) if (p.p[i + 1] > -.6) p.p[i + 2] *= .58; const a = new Geo(); a.tube([0, .12, .3, .5, .75, .9, 1].map(f => V(0, f * .72, 0)), f => .135 * (1 + .3 * Math.exp(-((f / .14) ** 2)) - .3 * f) * (f > .95 ? .25 : 1), f => .22 + .95 * Math.exp(-((f / .17) ** 2)) + .25 * f, 7); W._hp = [p.done(), a.done()]; }
  const g = new THREE.Group(); g.add(new THREE.Mesh(W._hp[0], mat)); g.f = [];
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(W._hp[1], mat), t = new THREE.Mesh(W._hp[1], mat), th = i === 4; b.position.set(th ? .5 : -.42 + i * .28, th ? 0 : .5, th ? .12 : 0); b.rotation.z = th ? -.9 : (1.5 - i) * .14; t.position.y = .68; t.scale.set(.86, .95, .86); b.add(t); g.add(b); g.f.push([b, t]); }
  g.curl = c => g.f.forEach(([b, t], i) => { b.rotation.x = c * (i === 4 ? .9 : 1.45); t.rotation.x = c * 1.5; }); g.scale.setScalar(s); g.curl(.3); return g;
};
W.wreck = () => {
  const g = new Geo(), T = (a, b, r = .06) => g.tube([a, a.clone().lerp(b, .5).add(V(0, .05, 0)), b], () => r, () => 0, 5);
  T(V(-7, .6, 0), V(7, 1.1, .6), .11); T(V(-6.6, .5, 1.5), V(5.5, .9, 1.9), .08); for (let i = -6; i < 7; i++) T(V(i, .7 + i * .03, .1), V(i * .95, .6 + i * .03, 1.7), .05);
  T(V(0, .4, 3.5), V(-.4, 1, -5), .13); T(V(.8, .3, 3), V(.3, .9, -5), .08); T(V(-.8, .3, 3), V(-1, .9, -5), .08);
  for (let i = 0; i < 7; i++) { const z = 3 - i * 1.25, p = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * (i % 3 === 1 ? .6 : 1); p.push(V(Math.cos(a) * 1.1 - .1, Math.sin(a) * 1.45 + .2, z)); } g.tube(p, () => .055, () => 0, 5); }
  T(V(-.4, 1, -5), V(-.9, 6.8, -5.6), .1); T(V(-.7, 5, -5.4), V(-2.6, 3.3, -5), .06); T(V(-.6, 3.6, -5.2), V(1.8, 4.4, -5.8), .06); T(V(1.8, 4.4, -5.8), V(2.4, 2.6, -5.7), .05);
  T(V(-3, .7, 1), V(-4.4, 2.6, .4), .05); T(V(4, .9, 1), V(5.2, 2.2, 1.6), .05); return g.done();
};

W.init = scene => {
  W.mat = G.mat({}); W.soft = G.mat({ sway: 1 }); W.gmat = G.mat({ ground: 1, cold: 1.9 }); W.grey = G.mat({ mono: 1, double: true });
  W.pool = {}; const mk = (n, geo, mat, max) => { const m = new THREE.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.count = 0; scene.add(m); W.pool[n] = m; };
  for (let i = 0; i < 4; i++) { mk('t' + i, buildTree(.13 + i * .21, false), W.mat, 60); mk('l' + i, buildTree(.13 + i * .21, true), W.mat, 260); }
  mk('bigcoral', buildCoral(true), W.soft, 260); mk('reed', (() => { const g = new Geo(); finger(g, V(0, -.6, 0), V(.12, 1, .05), 4.2, .2, false, .8); return g.done(); })(), W.mat, 260); mk('slab', (() => { const g = new Geo(), s = new THREE.CylinderGeometry(.35, 1, 5, 5, 4), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const k = .8 + .4 * hash(p.getX(i) * 40, p.getY(i) * 7 + p.getZ(i) * 60, 4); p.setXYZ(i, p.getX(i) * k + p.getY(i) * .1, p.getY(i) + 2, p.getZ(i) * k * .5); } s.computeVertexNormals(); g.add(s, null, .02); return g.done(); })(), W.mat, 260);
  mk('herb', (() => { const g = new Geo(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.tube([V(0, 0, 0), V(Math.cos(a) * .1, .3, Math.sin(a) * .1), V(Math.cos(a) * .32, .52, Math.sin(a) * .32)], f => .04 * (1.1 - f * .5), f => .3 + f, 4); g.add(new THREE.SphereGeometry(.075, 6, 5), G.xf(Math.cos(a) * .32, .54, Math.sin(a) * .32), 1.9); } return g.done(); })(), W.soft, 200); mk('coral', buildCoral(false), W.soft, 500); mk('star', buildStar(), W.soft, 1100); mk('rock', buildRock(), W.mat, 400);
  W.geo = { head0: (() => { const g = new Geo(); addHead(g, G.xf(0, 0, 0), .8, 'eyes'); return g.done(); })(), head1: (() => { const g = new Geo(); addHead(g, G.xf(0, 0, 0), .8, 'mouth'); return g.done(); })(), head2: (() => { const g = new Geo(); addHead(g, G.xf(0, 0, 0), .8, 'three'); return g.done(); })(),
    hole: (() => { const g = new Geo(); g.add(new THREE.CircleGeometry(1, 20), G.xf(0, 1.5, .1, 0, 0, 0, 1.25, 1.9, 1), 0); g.add(new THREE.TorusGeometry(1, .13, 7, 26), G.xf(0, 1.5, .1, 0, 0, 0, 1.3, 1.95, 1.4), 1.25); for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI; g.add(new THREE.ConeGeometry(.09, .55, 5), G.xf(Math.cos(a) * 1.12, 1.5 + Math.sin(a) * 1.7, .2, 0, 0, a + Math.PI / 2, 1), 1); } return g.done(); })(), fire: buildCoral(true), coral: buildCoral(false), wreck: W.wreck(), big: buildTree(.42, false, true), post: (() => { const g = new Geo(); finger(g, V(0, -1, 0), V(.1, 1, 0), 6, .55, false); return g.done(); })() };
  // sky and moon
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { m: shared.uMoonDir, red: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 m,tint;uniform float red;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=clamp(n.y,0.,1.);vec3 c=mix(vec3(.05,.102,.108),vec3(.068,.125,.125),smoothstep(0.,.2,y));c=mix(c,vec3(.035,.07,.078),smoothstep(.2,.9,y));
    c*=tint;float g=max(dot(n,normalize(m)),0.);c+=vec3(.2,.2,.1)*pow(g,26.)+vec3(.06,.08,.05)*pow(g,5.);c=mix(c,c*vec3(2.,.55,.45),red);
    vec3 q=n*150.;vec3 f=floor(q);float s=step(.9965,h(f))*(1.-smoothstep(.1,.42,length(fract(q)-.5)))*y;c+=s*vec3(.5,.55,.45);gl_FragColor=vec4(c,1.);}`
  })); W.sky.renderOrder = -2; W.sky.frustumCulled = false; scene.add(W.sky);
  const tx = new THREE.TextureLoader().load(window.MOON_SRC); W.moon = new THREE.Mesh(new THREE.PlaneGeometry(82, 82), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, color: 0xc9c0ae })); W.moon.renderOrder = -1; W.moon.frustumCulled = false; scene.add(W.moon);
};

W.chunk = (cx, cz) => {
  const N = 20, c = { cx, cz, x: cx * CH, z: cz * CH, items: [], col: [], spawns: [], vents: [], herbs: [], reg: W.region(cx * CH + CH / 2, cz * CH + CH / 2).k }, near = W.near(c.x + CH / 2, c.z + CH / 2);
  const g = new THREE.BufferGeometry(), P = [], H = [], Ix = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = c.x + i / N * CH, z = c.z + j / N * CH; P.push(x, W.h(x, z, near), z);
    const v = noise(x / 7, z / 7, 30), s = noise(x / 19, z / 19, 31); let h = Math.max(0, 1 - Math.abs(v - .5) * 16) * (s > .5 ? .5 : .12);
    for (const p of near) if (p.type === 'nest' || p.type === 'boss' || p.type === 'fire' && p.id !== 'camp') h += .4 * clamp(1 - dist2(p.x, p.z, x, z) / (p.r * 1.1), 0, 1); const R = W.region(x, z); if (R.k === 'coral') h += .3 * R.w * noise(x / 5, z / 5, 33); if (R.k === 'slate') h *= 1 - .8 * R.w; if (R.k === 'bog' && Math.abs(P[P.length - 2] - BOG) < .12) h = -1; if (near.some(p => p.type === 'ferry' && dist2(p.x, p.z, x, z) < 9 && dist2(p.x, p.z, x, z) > 2.6)) h = -1; H.push(h);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; Ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('heat', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(Ix);
  // normals from the height field so chunk seams do not show
  const Nn = []; for (let i = 0; i < P.length; i += 3) { const x = P[i], z = P[i + 2], e = 1.2, nx = W.h(x - e, z, near) - W.h(x + e, z, near), nz = W.h(x, z - e, near) - W.h(x, z + e, near), l = Math.hypot(nx, 2 * e, nz); Nn.push(nx / l, 2 * e / l, nz / l); }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); c.mesh = new THREE.Mesh(g, W.gmat); G.scene.add(c.mesh);
  const r = rngFrom(hash(cx, cz, 9)), clear = (x, z, m) => near.every(p => dist2(p.x, p.z, x, z) > p.r + m);
  const put = (k, n, m, s0, s1, col) => { for (let i = 0; i < n; i++) { const x = c.x + r() * CH, z = c.z + r() * CH, s = s0 + r() * (s1 - s0), a = r() * TAU, v = r(); if (!clear(x, z, m)) continue; if (k === 't' && c.items.some(o => o.k === 't' && dist2(o.x, o.z, x, z) < 9)) continue; c.items.push({ k, x, z, y: W.h(x, z, near), s, a, v }); if (col) c.col.push({ x, z, r: col * s }); } };
  const RG = c.reg, dens = noise(cx * .37, cz * .37, 40);
  if (RG === 'wood') { put('t', dens < .36 ? r() * 1.4 | 0 : dens * 7.4 - 1 | 0, 5, .75, 1.55, 1.75); put('rock', 3, 1, .4, 1.5, .8); put('coral', 4, -4, .6, 1.5, 0); put('star', 9, -8, .7, 1.7, 0); }
  if (RG === 'coral') { put('t', dens * 2 | 0, 5, .6, 1, 1.75); put('bigcoral', 6, 1, 1, 2.6, .45); put('coral', 12, -4, .9, 2.2, 0); put('rock', 3, 1, .5, 1.6, .8); for (let i = 0; i < 3; i++) { const x = c.x + r() * CH, z = c.z + r() * CH; if (clear(x, z, 1)) c.vents.push({ x, z, t: r() * 4 }); } }
  if (RG === 'bog') { put('t', dens * 2.4 | 0, 5, .55, .9, 1.75); put('reed', 7, -2, .5, 1.3, .22); put('star', 5, -8, .7, 1.4, 0); }
  if (RG === 'slate') { put('slab', 5, 2, .6, 2, .75); put('rock', 6, 1, .5, 2.4, .8); put('star', 2, -8, .6, 1, 0); }
  for (let i = 0; i < 3; i++) { const x = c.x + r() * CH, z = c.z + r() * CH, q = r(); if (q < .72 && clear(x, z, -3)) c.herbs.push({ x, z, y: W.h(x, z, near), id: `h${cx},${cz},${i}`, k: { wood: q < .6 ? 'petal' : 'moss', coral: q < .58 ? 'coral' : 'petal', bog: q < .6 ? 'moss' : 'petal', slate: q < .5 ? 'dust' : 'petal' }[RG] }); }
  const T = W.tier(c.x, c.z), n = (r() * 2.2 + Math.min(1.3, T * .25)) | 0;
  for (let i = 0; i < n; i++) { const x = c.x + r() * CH, z = c.z + r() * CH, w = r(), v = r(); if (!clear(x, z, 9) || Math.hypot(x, z) < 38) continue; c.spawns.push({ id: `${cx},${cz},${i}`, x, z, type: pickType(w, T, RG), sleep: v < .5, elite: false }); }
  for (const s of c.spawns) if (s.type === 'hanger') { const t = c.items.find(o => o.k === 't' && dist2(o.x, o.z, s.x, s.z) < 26); if (t) { const a = r() * TAU, q = 1.75 * t.s + 2.4; s.x = t.x + Math.cos(a) * q; s.z = t.z + Math.sin(a) * q; } else s.type = 'still'; }
  return c;
};
function pickType(w, T, reg = 'wood') { const l = REG[reg].foes.map(f => [f[0], f[2] && T > f[2] ? f[3] : f[1]]); let q = l.reduce((a, b) => a + b[1], 0) * w; for (const [k, v] of l) if ((q -= v) <= 0) return k; return l[0][0]; }
G.pickType = pickType;

W.fill = (px, pz) => {
  const p = W.pool; for (const k in p) p[k].count = 0; const e = new THREE.Euler(), q = new THREE.Quaternion();
  for (const c of W.chunks.values()) for (const o of c.items) {
    const d = dist2(o.x, o.z, px, pz); let m; if (o.k === 't') m = p[(d < 62 ? 't' : 'l') + (o.v * 4 | 0)]; else { if (d > (o.k === 'rock' || o.k === 'slab' || o.k === 'bigcoral' ? 135 : 72)) continue; m = p[o.k]; }
    if (m.count >= m.instanceMatrix.count) continue; e.set(0, o.a, 0); q.setFromEuler(e); M4.compose(V(o.x, o.y - .1, o.z), q, V(o.s, o.s, o.s)); m.setMatrixAt(m.count++, M4);
  }
  for (const c of W.chunks.values()) for (const h of c.herbs) { if (G.picked?.has(h.id) || dist2(h.x, h.z, px, pz) > 62 || p.herb.count > 198) continue; q.identity(); M4.compose(V(h.x, h.y, h.z), q, V(1.15, 1.15, 1.15)); p.herb.setMatrixAt(p.herb.count++, M4); }
  for (const k in p) p[k].instanceMatrix.needsUpdate = true;
};
W.update = (px, pz, all) => {
  if (G.dun) return;
  const cx = Math.floor(px / CH), cz = Math.floor(pz / CH), key = cx + ',' + cz;
  if (W.cc !== key || W.todo) {
    let made = 0; W.todo = false; const need = [];
    for (let i = -VIEW; i <= VIEW; i++) for (let j = -VIEW; j <= VIEW; j++) if (i * i + j * j <= VIEW * VIEW + 2) need.push([i * i + j * j, cx + i, cz + j]);
    need.sort((a, b) => a[0] - b[0]); const keep = new Set(need.map(n => n[1] + ',' + n[2]));
    for (const [k, c] of W.chunks) if (!keep.has(k)) { G.scene.remove(c.mesh); c.mesh.geometry.dispose(); W.chunks.delete(k); }
    for (const [, x, z] of need) { const k = x + ',' + z; if (W.chunks.has(k)) continue; if (made >= 1 && !all) { W.todo = true; break; } W.chunks.set(k, W.chunk(x, z)); made++; }
    W.cc = key; W.fill(px, pz);
  }
  if (W.cells.size > 3000) W.cells.clear();
};
W.collide = (o, r, min = 0) => { // push a circle out of trees, rocks and props
  if (G.dun) return G.dun.collide(o, r, min);
  const cx = Math.floor(o.x / CH), cz = Math.floor(o.z / CH);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = W.chunks.get((cx + i) + ',' + (cz + j)); if (c) for (const k of c.col) if (k.r >= min) push(o, r, k); }
  for (const p of W.live.values()) for (const k of p.col) if (k.r >= min) push(o, r, k); if (!min) W.boxes(o, r);
};
function push(o, r, k) { const dx = o.x - k.x, dz = o.z - k.z, m = r + k.r, d = dx * dx + dz * dz; if (d < m * m && d > 1e-6) { const s = m / Math.sqrt(d); o.x = k.x + dx * s; o.z = k.z + dz * s; } }
W.show = v => { for (const k in W.pool) W.pool[k].visible = v; for (const c of W.chunks.values()) c.mesh.visible = v; W.sky.visible = W.moon.visible = v; };
