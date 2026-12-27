// Actors: jointed bodies, the player, the undead, the bosses, and everything they throw.
'use strict';
// ---------- body ----------
const RG = {};
function limb(k, r0, r1, len, heat) { return RG[k] ||= (() => { const g = new Geo(), p = []; for (let i = 0; i <= 6; i++) p.push(V(0, -len * i / 6, 0)); g.tube([V(0, .03, 0), ...p, V(0, -len - .03, 0)], f => f < .02 || f > .98 ? .015 : lerp(r0, r1, f) * (1 + .18 * Math.sin(f * 3.1)), f => heat + .2 * Math.sin(f * 9), 7); return g.done(); })(); }
const WEAP = G.WEAP = {
  spar: { tr: '', n: 'Broken Spar', d: 22, sp: 1, rng: 2.7, arc: 2, st: 15, po: 18, set: ['swingR', 'swingL', 'over'], hv: 'over', t: 'A length of the wreck. It never burns.' },
  nails: { tr: 'sleight', n: 'Twin Nails', d: 14, sp: .64, rng: 2.1, arc: 1.9, st: 9, po: 10, set: ['swingR', 'swingL', 'thrust', 'swingR'], hv: 'spin', crit: 1.6, t: 'Quick and short. Terrible things happen to an open guard.' },
  thorn: { tr: 'sleight', n: 'Long Thorn', d: 21, sp: 1, rng: 4, arc: .75, st: 15, po: 16, set: ['thrust', 'thrust', 'swingR'], hv: 'thrust', t: 'Grown, not forged. Keeps hands at a distance.' },
  sickle: { tr: 'cinder', n: 'Moon Sickle', d: 27, sp: 1.12, rng: 3.3, arc: 3.2, st: 19, po: 20, set: ['swingR', 'swingL', 'spin'], hv: 'spin', t: 'Cuts wide. Good against company.' },
  cleaver: { tr: 'grip', n: 'Finger Cleaver', d: 42, sp: 1.42, rng: 3.3, arc: 2.2, st: 26, po: 44, set: ['swingR', 'over'], hv: 'over', t: 'One finger off one tree, sharpened along the nail.' },
  bow: { tr: 'sleight', n: 'Tendon Bow', d: 19, sp: 1.15, rng: 26, arc: .4, st: 13, po: 11, set: ['draw'], hv: 'draw', kind: 'bow', t: 'Hold the heavy shot for a hard one. Hits to the back count as backstabs.' },
  candle: { tr: 'cinder', n: 'Finger Candle', d: 15, sp: .95, rng: 22, arc: .4, st: 8, po: 9, set: ['thrust', 'swingR', 'thrust'], hv: 'cast', kind: 'candle', t: 'A lit finger. It throws sparks that follow, and uses skill damage.' },
  rings: { tr: 'cinder', n: 'Nail Rings', d: 17, sp: .9, rng: 9, arc: 1, st: 12, po: 13, set: ['swingR', 'swingL', 'spin'], hv: 'spin', kind: 'rings', t: 'Thrown out and caught again. They hit on the way back too.' },
  maul: { tr: 'grip', n: 'Knuckle Maul', d: 50, sp: 1.68, rng: 2.9, arc: 1.6, st: 30, po: 62, set: ['over', 'swingL'], hv: 'over', aoe: 3.2, t: 'Four knuckles on a post. Breaks stances, and ground.' }
};
function weaponMesh(k, mat) {
  const g = new Geo(), T = (pts, r, h) => g.tube(pts.map(p => V(...p)), r, h, 6), hot = k === 'spar' || k === 'sickle' ? 0 : .6;
  if (k === 'spar') { T([[0, 0, -.2], [0, 0, .5], [.02, 0, 1], [0, .03, 1.45]], f => .05 * (1.1 - f * .7), () => 0); T([[-.18, 0, .16], [.18, 0, .16]], () => .035, () => 0); T([[0, 0, .8], [.12, .1, .95]], () => .02, () => 0); }
  if (k === 'nails') T([[0, 0, -.12], [0, 0, .3], [0, 0, .8]], f => .05 * (1.05 - f), f => .3 + f);
  if (k === 'thorn') { T([[0, 0, -1], [0, 0, 0], [0, 0, 1.4], [0, .02, 2.2]], f => .045 * (1.1 - f), f => .2 + f); for (let i = 0; i < 5; i++) T([[0, 0, .3 + i * .3], [Math.sin(i * 2) * .14, Math.cos(i * 2) * .14, .42 + i * .3]], f => .02 * (1.1 - f), () => 1); }
  if (k === 'sickle') { T([[0, 0, -.6], [0, 0, .4], [0, 0, 1.3]], () => .035, () => 0); T([0, .2, .4, .6, .8, 1].map(f => [0, -Math.sin(f * 2.3) * .85, 1.3 + Math.cos(f * 2.3) * .5 - .5]), f => .07 * (1.05 - f), () => 0); }
  if (k === 'cleaver') { T([[0, 0, -.4], [0, 0, .3]], () => .045, () => .2); const f = new Geo(); T([[0, 0, .25], [0, 0, .6], [0, 0, 1], [0, .04, 1.4], [0, .1, 1.8], [0, .12, 1.9]], f => .17 * (1 + .25 * Math.exp(-(((f - .5) / .08) ** 2))) * (f > .95 ? .4 : f < .05 ? .25 : 1), f => .25 + Math.exp(-(((f - .5) / .1) ** 2))); }
  if (k === 'maul') { T([[0, 0, -.6], [0, 0, 1.2]], () => .05, () => .15); for (let i = 0; i < 4; i++) g.add(new THREE.SphereGeometry(.2, 8, 6), G.xf(-.24 + i * .16, 0, 1.3 + (i % 3 ? .06 : 0)), 1); g.add(new THREE.SphereGeometry(.3, 8, 6), G.xf(0, 0, 1.15), .3); }
  if (k === 'bow') { T([0, .2, .4, .6, .8, 1].map(f => [0, -.32 * Math.sin(f * Math.PI) + .16, (f - .5) * 1.7]), f => .035 * (1.3 - Math.abs(f - .5) * 1.4), f => .25 + .5 * Math.abs(f - .5)); T([[0, .16, -.85], [0, .16, .85]], () => .008, () => .9); }
  if (k === 'candle') { T([[0, 0, -.7], [0, 0, .2], [0, 0, .95]], () => .038, () => .1); T([[0, 0, .95], [0, 0, 1.15], [0, 0, 1.3], [0, 0, 1.36]], f => .06 * (1.1 - f * .6), f => .3 + f * 1.4); g.add(new THREE.SphereGeometry(.07, 7, 6), G.xf(0, 0, 1.45, 0, 0, 0, 1, 1, 1.7), 2); }
  if (k === 'rings') T(Array.from({ length: 13 }, (_, i) => [0, Math.sin(i / 12 * TAU) * .3, .3 + Math.cos(i / 12 * TAU) * .3]), () => .035, (f) => .7 + .5 * Math.sin(f * 40));
  if (k === 'slab') { g.add(new THREE.BoxGeometry(1.05, .12, 1.75, 5, 1, 7), G.xf(0, -.14, .15), (x, y, z) => Math.abs(x) > .45 || Math.abs(z - .15) > .8 ? 1 : .34); }
  if (k === 'lamp') { T([[0, 0, -.5], [0, 0, .9]], () => .03, () => .1); g.add(new THREE.SphereGeometry(.17, 9, 7), G.xf(0, -.15, .95), 2.2); }
  if (k === 'claw') for (let i = -1; i < 2; i++) T([[i * .05, 0, 0], [i * .08, -.12, .14], [i * .09, -.16, .32]], f => .025 * (1.1 - f), () => 1.1);
  const m = new THREE.Mesh(g.done(), mat); m.userData.tip = { spar: 1.45, nails: .8, thorn: 2.2, sickle: 1.4, cleaver: 1.9, maul: 1.45, claw: .4, bow: .8, candle: 1.4, rings: .6, slab: 1, lamp: .9 }[k]; return m;
}
class Rig {
  constructor(o) {
    const mat = this.mat = o.mat, h = o.heat ?? .5, k = o.key || 'a', w = o.wide || 1; this.g = new THREE.Group(); this.g.scale.setScalar(o.s || 1);
    const mk = (geo, par, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (geo) g.add(new THREE.Mesh(geo, mat)); par.add(g); return g; };
    this.body = mk(null, this.g, 0, .95);
    const tg = RG['t' + k] ||= (() => { const g = new Geo(); g.tube([-.12, -.1, 0, .15, .32, .48, .58, .64].map((y, i) => V(0, y, 0)), f => [.02, .15, .165, .15, .19, .2, .1, .06][Math.round(f * 7)] * w, f => h + .18 * Math.sin(f * 11), 9); return g.done(); })();
    this.torso = mk(tg, this.body, 0, 0);
    this.head = mk(null, this.torso, 0, .68);
    if (o.head) { const g = RG['h' + o.head] ||= (() => { const g = new Geo(); addHead(g, G.xf(0, .1, .02), .27, o.head, false); return g.done(); })(); this.head.add(new THREE.Mesh(g, mat)); }
    else { const g = RG['hp' + k] ||= (() => { const g = new Geo(); g.add(new THREE.SphereGeometry(.13, 12, 10), G.xf(0, .1, .015, 0, 0, 0, 1, 1.25, 1.08), h); if (o.eyes) for (const s of [-1, 1]) g.add(new THREE.SphereGeometry(.024, 6, 5), G.xf(s * .05, .12, .14), 2); return g.done(); })(); this.head.add(new THREE.Mesh(g, mat)); }
    const A = limb('au' + k, .068 * w, .05 * w, .31, h), B = limb('al' + k, .05 * w, .036 * w, .33, h + .1), C = limb('lu' + k, .095 * w, .066 * w, .46, h), D = limb('ll' + k, .066 * w, .04 * w, .46, h);
    this.ru = mk(A, this.torso, -.25 * w, .5); this.rl = mk(B, this.ru, 0, -.31); this.lu = mk(A, this.torso, .25 * w, .5); this.ll = mk(B, this.lu, 0, -.31);
    this.Ru = mk(C, this.body, -.1 * w, -.02); this.Rl = mk(D, this.Ru, 0, -.46); this.Lu = mk(C, this.body, .1 * w, -.02); this.Ll = mk(D, this.Lu, 0, -.46);
    const F = RG['f' + k] ||= (() => { const g = new Geo(); g.add(new THREE.SphereGeometry(.07, 7, 5), G.xf(0, -.46, .06, 0, 0, 0, .8, .6, 1.7), h); return g.done(); })(); this.Rl.add(new THREE.Mesh(F, mat)); this.Ll.add(new THREE.Mesh(F, mat));
    this.hold = mk(null, this.rl, 0, -.34); this.hold2 = mk(null, this.ll, 0, -.34); this.P = {}; this.ph = Math.random() * 6; if (o.weapon) this.arm(o.weapon);
  }
  arm(k) { this.hold.clear(); this.hold2.clear(); this.wk = k; this.wm = weaponMesh(k, this.mat); (k === 'bow' ? this.hold2 : this.hold).add(this.wm); if (k === 'nails' || k === 'claw' || k === 'rings') this.hold2.add(weaponMesh(k, this.mat)); }
  dress(k) { // coats change the outline: shoulders, chest, skirt
    if (this.ck === k) return; this.ck = k; (this.cm || []).forEach(m => m.parent.remove(m)); this.cm = []; if (k === 'flight') return; const wt = G.COAT[k].wt, add = (par, f) => { const g = new Geo(); f(g); const m = new THREE.Mesh(g.done(), this.mat); par.add(m); this.cm.push(m); }, spiky = k === 'thorn' || k === 'hunter';
    add(this.torso, g => { g.tube([V(0, .02, 0), V(0, .3, 0), V(0, .52, 0), V(0, .6, 0)], f => (wt === 2 ? .27 : .225) * (1 + .12 * Math.sin(f * 3)) * (f > .95 ? .55 : 1), () => 0, 9, wt === 2 ? .06 : .02); if (spiky) for (let i = 0; i < 12; i++) { const a = i * 2.4; g.add(new THREE.ConeGeometry(.02, .16, 4), new THREE.Matrix4().compose(V(Math.sin(a) * .25, .12 + i * .035, Math.cos(a) * .25), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.sin(a), .3, Math.cos(a)).normalize()), V(1, 1, 1)), .3); } });
    add(this.body, g => g.tube([V(0, .06, 0), V(0, -.2, 0), V(0, wt ? -.36 : -.62, 0)], f => .19 + f * (wt ? .1 : .15), () => 0, 9, .07)); if (wt === 2) for (const p of [this.ru, this.lu]) add(p, g => g.add(new THREE.SphereGeometry(.15, 9, 6), G.xf(0, .01, 0, 0, 0, 0, 1, .8, 1), 0));
  }
  pose(T, dt, rate = 14) {
    const P = this.P, k = 1 - Math.exp(-rate * dt); for (const n of JN) P[n] = lerp(P[n] || 0, T[n] || 0, k);
    this.body.position.y = .95 + P.hy; this.body.rotation.set(P.hx + (this.tumble || 0), P.hry, 0); this.torso.rotation.set(P.tx, P.ty, P.tz); this.head.rotation.set(P.hdx, P.hdy - P.ty * .5, 0);
    this.ru.rotation.set(P.rx, P.ry, P.rz); this.rl.rotation.x = P.re; this.lu.rotation.set(P.lx, P.ly, P.lz); this.ll.rotation.x = P.le;
    this.Ru.rotation.x = P.Rl; this.Rl.rotation.x = P.Rk; this.Lu.rotation.x = P.Ll; this.Ll.rotation.x = P.Lk; this.hold.rotation.x = P.wr; this.hold2.rotation.x = this.wk === 'rings' || this.wk === 'nails' ? P.wr : 0;
  }
}
const JN = ['hy', 'hx', 'hry', 'tx', 'ty', 'tz', 'hdx', 'hdy', 'rx', 'ry', 'rz', 're', 'lx', 'ly', 'lz', 'le', 'wr', 'Rl', 'Rk', 'Ll', 'Lk'];
const POSE = {
  idle: { rx: -.25, rz: -.12, re: -.55, lx: -.1, lz: .12, le: -.35, wr: .25, tx: .06, Rl: .05, Rk: .1, Ll: -.12, Lk: .14 },
  guard: { rx: -.75, rz: -.2, re: -.9, lx: -.7, lz: .1, le: -1, wr: .3, tx: .12, ty: -.2, Rl: .2, Rk: .25, Ll: -.35, Lk: .35, hy: -.05 },
  block: { rx: -1.25, rz: .35, re: -1.1, lx: -1.35, lz: -.2, le: -1.1, wr: .1, tx: .15, Rl: .3, Rk: .3, Ll: -.45, Lk: .5, hy: -.1 },
  drink: { lx: -1.7, le: -1.9, lz: -.2, hdx: -.45, rx: -.2, re: -.3, Rl: .05, Ll: -.1 },
  wave: { rx: -2.75, rz: -.1, re: -.25, lx: -2.1, le: -.5, hdx: -.35, tx: -.1, Rl: .25, Rk: .4, Ll: -.3, Lk: .5, hy: -.06 },
  sit: { hy: -.68, Rl: -1.5, Rk: 2.1, Ll: -1.35, Lk: 2, tx: .35, hdx: .35, rx: -.7, re: -.8, lx: -.7, le: -.8 },
  hurt: { tx: -.4, hdx: -.4, rx: .3, lx: .3, rz: -.5, lz: .5, Rl: -.2, Rk: .4, Ll: .2, Lk: .3 },
  broken: { tx: .75, hdx: .5, hy: -.32, Rl: -.9, Rk: 1.4, Ll: .2, Lk: 1.1, rx: .2, lx: .2, rz: -.3, lz: .3 },
  dead: { hx: -1.5, hy: -.78, rz: -1.1, lz: 1.1, tx: -.1, Rl: .1, Ll: -.1 }, tuck: { tx: .9, hdx: .6, Rl: -1.7, Rk: 2.1, Ll: -1.7, Lk: 2.1, rx: -1.2, re: -1.5, lx: -1.2, le: -1.5, hy: -.42 },
  held: { tx: -.35, hdx: -.5, rx: -.6, lx: -.6, rz: -.7, lz: .7, re: -1.5, le: -1.5, Rl: -.2, Rk: .5, Ll: .2, Lk: .6 }, shield: { rx: -1.35, rz: .5, re: -.55, wr: -.1, lx: -.5, le: -.9, tx: .15, Rl: .25, Rk: .25, Ll: -.35, Lk: .4, hy: -.08 }, hang: { rx: -3, lx: -3, rz: -.2, lz: .2, Rl: -.5, Rk: 1.4, Ll: -.3, Lk: 1.1, hdx: .5 },
  turned: { tx: .1, hdx: .15, lz: .06, rz: -.06, rx: -.03, lx: -.03 }, slump: { tx: .5, hdx: .7, rx: -.3, lx: -.3 }
};
const ATK = {
  swingR: [{ ty: -1.05, rx: -1.45, rz: -.95, re: -.7, wr: .4, tx: .1, Rl: .4, Ll: -.4, Lk: .3 }, { ty: 1, rx: -1.45, rz: .55, re: -.05, wr: 1.35, tx: .25, Rl: .35, Ll: -.65, Lk: .6, hy: -.08 }],
  swingL: [{ ty: 1.05, rx: -1.4, rz: .8, re: -1.2, wr: .6, tx: .1, Rl: -.4, Rk: .3, Ll: .4 }, { ty: -.95, rx: -1.4, rz: -1.05, re: -.05, wr: 1.35, tx: .2, Rl: -.6, Rk: .5, Ll: .4, hy: -.08 }],
  over: [{ tx: -.3, rx: -2.95, re: -.8, lx: -2.7, le: -1, lz: -.3, wr: .3, hdx: -.2, Ll: -.5, Lk: .6 }, { tx: .65, rx: -.95, re: -.05, lx: -1, le: -.2, lz: -.3, wr: 1.35, hy: -.18, Rl: .4, Rk: .4, Ll: -.8, Lk: .9 }],
  thrust: [{ ty: -.85, rx: .55, re: -2, wr: 1.45, lx: -1.2, tx: .1, Rl: .4, Ll: -.3 }, { ty: .7, rx: -1.5, re: 0, wr: 1.5, lx: .3, tx: .35, Rl: .6, Ll: -.9, Lk: .9, hy: -.14 }],
  spin: [{ ty: -.9, rx: -1.3, rz: -1.1, re: -.5, wr: .8, hy: -.15, Rl: .3, Rk: .5, Ll: -.4, Lk: .6 }, { ty: .3, rx: -1.4, rz: -.9, re: 0, wr: 1.5, hy: -.15, Rl: .3, Rk: .4, Ll: -.4, Lk: .6 }],
  draw: [{ ty: -.75, lx: -1.5, lz: .75, le: 0, rx: -1.45, rz: .2, re: -2.1, hdy: .3, Rl: .3, Ll: -.35, Lk: .25 }, { ty: -.8, lx: -1.5, lz: .75, le: 0, rx: -1.2, rz: -.5, re: -2.2, hdy: .3, Rl: .3, Ll: -.35, Lk: .25 }],
  cast: [{ tx: -.3, rx: -2.8, lx: -2.8, rz: -.4, lz: .4, hdx: -.4 }, { tx: .4, rx: -1.4, lx: -1.4, rz: .2, lz: -.2, hdx: .2 }]
};
const sp = Math.sin;
function attackPose(an, wind, act, rec, t, idle) { // returns target pose and follow rate for time t
  const [A, B] = ATK[an]; if (t < wind) return [A, 5 / Math.max(.12, wind)]; if (t < wind + act) return [B, 3.4 / act]; const f = (t - wind - act) / rec; return f < .4 ? [B, 12] : [idle, 9];
}
function gait(T, ph, amt, run) { const s = sp(ph), c = Math.cos(ph), o = { ...T }; const a = (run ? 1 : .65) * amt; o.Rl = (o.Rl || 0) * (1 - amt) + s * a; o.Ll = (o.Ll || 0) * (1 - amt) - s * a; o.Rk = (o.Rk || 0) * (1 - amt) + Math.max(0, -c) * a * 1.5 + .12; o.Lk = (o.Lk || 0) * (1 - amt) + Math.max(0, c) * a * 1.5 + .12; o.hy = (o.hy || 0) + Math.abs(c) * .05 * amt - .03; o.lx = (o.lx || 0) + s * a * .6; o.rx = (o.rx || 0) - s * a * .3; o.tx = (o.tx || 0) + (run ? .22 : .06) * amt; return o; }

// ---------- particles, trails, warnings ----------
const FX = G.fx = {
  init(sc) {
    const n = this.n = 700; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.s = new Float32Array(n); this.d = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0;
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('sz', new THREE.BufferAttribute(this.s, 1));
    const m = this.m = new THREE.ShaderMaterial({ uniforms: { h: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 col;attribute float sz;uniform float h;varying vec3 c;void main(){c=col;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=sz>0.?clamp(sz*h/-v.z,1.5,60.):0.;}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(c*(1.-smoothstep(.25,.5,d)),1.);}' });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; sc.add(this.pts); this.sc = sc; this.tele = []; this.pop = [];
    const tm = new THREE.BufferGeometry(); this.tp = new Float32Array(24 * 2 * 3); this.ta = new Float32Array(48); tm.setAttribute('position', new THREE.BufferAttribute(this.tp, 3)); tm.setAttribute('a', new THREE.BufferAttribute(this.ta, 1)); const ix = []; for (let i = 0; i < 23; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); tm.setIndex(ix);
    this.trail = new THREE.Mesh(tm, new THREE.ShaderMaterial({ side: 2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(.2, .24, .24) } }, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 c;void main(){gl_FragColor=vec4(c*v,1.);}' })); this.trail.frustumCulled = false; sc.add(this.trail); this.tr = [];
    this.tg = new THREE.PlaneGeometry(2, 2); this.tg.rotateX(-Math.PI / 2);
  },
  emit(x, y, z, n, o = {}) { for (let k = 0; k < n; k++) { const q = this.d[this.i], a = Math.random() * TAU, u = Math.random() * 2 - .7, v = (o.v ?? 3) * (.4 + Math.random()); this.p.set([x + (Math.random() - .5) * (o.r ?? .3), y + (Math.random() - .5) * (o.r ?? .3), z + (Math.random() - .5) * (o.r ?? .3)], this.i * 3); q.vx = Math.cos(a) * v + (o.dx || 0); q.vz = Math.sin(a) * v + (o.dz || 0); q.vy = u * v * .7 + (o.up ?? 1.5); q.g = o.g ?? 6; q.l = q.L = (o.l ?? .7) * (.6 + Math.random() * .8); q.s = (o.s ?? .06) * (.6 + Math.random() * .9); q.c = o.c || (Math.random() < .3 ? [1, .75, .35] : [1, .36, .13]); q.to = o.to; this.i = (this.i + 1) % this.n; } },
  update(dt) {
    for (let i = 0; i < this.n; i++) { const q = this.d[i]; if (q.l <= 0) { this.s[i] = 0; continue; } q.l -= dt; const j = i * 3, f = clamp(q.l / q.L, 0, 1); if (q.to && f < .75) { const k = 9 * dt; q.vx = lerp(q.vx, (q.to.x - this.p[j]) * 7, k); q.vy = lerp(q.vy, (q.to.y + 1 - this.p[j + 1]) * 7, k); q.vz = lerp(q.vz, (q.to.z - this.p[j + 2]) * 7, k); } else q.vy -= q.g * dt; this.p[j] += q.vx * dt; this.p[j + 1] += q.vy * dt; this.p[j + 2] += q.vz * dt; this.s[i] = q.s * Math.sqrt(f); for (let k = 0; k < 3; k++) this.c[j + k] = q.c[k] * f; }
    for (const k of ['position', 'col', 'sz']) this.geo.attributes[k].needsUpdate = true;
    for (const t of this.tr) t.l -= dt * 5; this.tr = this.tr.filter(t => t.l > 0).slice(0, 24);
    for (let i = 0; i < 24; i++) { const t = this.tr[Math.min(i, this.tr.length - 1)]; if (t) { this.tp.set([...t.a, ...t.b], i * 6); this.ta[i * 2] = i < this.tr.length ? t.l * .15 : 0; this.ta[i * 2 + 1] = i < this.tr.length ? t.l : 0; } else this.ta[i * 2] = this.ta[i * 2 + 1] = 0; }
    this.trail.geometry.attributes.position.needsUpdate = this.trail.geometry.attributes.a.needsUpdate = true;
    for (const t of this.tele) { t.t += dt; t.m.material.uniforms.f.value = t.t / t.d; if (t.t >= t.d && !t.done) { t.done = true; this.sc.remove(t.m); t.m.material.dispose(); } } this.tele = this.tele.filter(t => !t.done);
    for (const p of this.pop) { p.t += dt; const f = p.t / p.d; p.g.position.y = p.y + (f < .12 ? lerp(-3, 0, f / .12) : f < .55 ? 0 : lerp(0, -3.4, (f - .55) / .45)) * p.s; p.g.curl(clamp((f - .1) * 4, 0, 1) * .95); if (f >= 1) { this.sc.remove(p.g); p.x = true; } } this.pop = this.pop.filter(p => !p.x);
  },
  trailAdd(a, b) { this.tr.unshift({ a: a.toArray(), b: b.toArray(), l: 1 }); },
  ring(x, z, r, d) { const m = new THREE.Mesh(this.tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { f: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float f;void main(){float d=length(u);if(d>1.)discard;float a=smoothstep(.9,.97,d)*.9+step(d,f)*.3+.07;gl_FragColor=vec4(vec3(1.,.22,.08)*a,1.);}' })); m.position.set(x, W.h(x, z) + .22, z); m.scale.setScalar(r); this.sc.add(m); this.tele.push({ m, t: 0, d }); },
  grab(x, z, s) { const g = W.handParts(G.emberMat, s); g.position.set(x, 0, z); g.rotation.y = Math.random() * TAU; this.sc.add(g); this.pop.push({ g, t: 0, d: .95, y: W.h(x, z) + .5 * s, s }); }
};
G.haz = []; G.proj = [];
G.hazard = (x, z, r, delay, dmg, o = {}) => { FX.ring(x, z, r, delay); G.haz.push({ x, z, r, t: delay, dmg, ...o }); };
const spikeG = (() => { let g; return () => g ||= new Geo().add(new THREE.ConeGeometry(.11, .9, 6), G.xf(0, 0, 0, Math.PI / 2), 1.5).add(new THREE.SphereGeometry(.13, 7, 5), G.xf(0, 0, -.4), 1.2).done(); })();
G.shoot = (x, y, z, tx, ty, tz, v, dmg, o = {}) => { const m = new THREE.Mesh(o.geo || spikeG(), o.mat || G.emberMat), d = V(tx - x, ty - y, tz - z).normalize(); m.position.set(x, y, z); m.lookAt(x + d.x, y + d.y, z + d.z); m.scale.setScalar(o.s || 1); G.scene.add(m); G.proj.push({ m, vx: d.x * v, vy: d.y * v + (o.up || 0), vz: d.z * v, g: o.g || 0, t: o.t || 3.2, dmg, ...o }); };
G.shots = dt => {
  const pl = G.player;
  for (const h of G.haz) { h.t -= dt * (h.mine || !(G.unheld > 0) ? 1 : .4); if (h.t <= 0) { h.x0 = 1; FX.emit(h.x, W.h(h.x, h.z) + .3, h.z, 14 + h.r * 3, { r: h.r, v: 2 + h.r, up: 4, g: 11 }); if (h.grab !== 0) FX.grab(h.x, h.z, Math.min(1.9, .6 + h.r * .35)); G.shake(.12 + h.r * .04, h.x, h.z); if (h.r > 2.5) G.snd.play('slam'); else G.snd.play('hit'); if (h.pillar) for (let i = 0; i < 70; i++) FX.emit(h.x, W.h(h.x, h.z) + i * .09, h.z, 1, { r: 2.2, v: 1.4, up: 5, g: 0, s: .2 }); if (h.any || h.mine) for (const t of G.targets()) if (t.owner !== h.by && dist2(t.x, t.z, h.x, h.z) < h.r + t.r) { t.owner.hurt(h.dmg, 40, { x: h.x, z: h.z }, t.mult); if (h.burn) G.dot(t.owner, 'burn', h.dmg * .4, 4); } if (h.mine) { } else if (dist2(pl.x, pl.z, h.x, h.z) < h.r + .2) pl.hurt(h.dmg, { x: h.x, z: h.z }, { block: h.block }); } } G.haz = G.haz.filter(h => !h.x0);
  const slow = G.unheld > 0 ? .4 : 1; for (const p of G.proj) {
    const q0 = p.m.position; if (p.ring) { // thrown rings go out, turn, and come back
      p.t += dt; const back = p.t > p.out; if (back) { const dx = pl.x - q0.x, dz = pl.z - q0.z, d = Math.hypot(dx, dz) || 1, v = 17 + p.t * 6; if (!p.turned) { p.turned = 1; p.hit.clear(); } q0.x += dx / d * v * dt; q0.z += dz / d * v * dt; q0.y = lerp(q0.y, pl.y + 1.1, dt * 6); if (d < .9) p.x0 = 1; } else { const k = 1 - p.t / p.out * .75; q0.x += (p.vx * k + Math.cos(p.yaw) * p.side * (.5 - p.t / p.out) * 9) * dt; q0.z += (p.vz * k - Math.sin(p.yaw) * p.side * (.5 - p.t / p.out) * 9) * dt; q0.y = W.h(q0.x, q0.z) + 1.1; }
      p.m.rotation.set(Math.PI / 2, 0, G.time * 26); for (const t of G.targets()) if (!p.hit.has(t) && dist2(t.x, t.z, q0.x, q0.z) < t.r + .75) { p.hit.add(t); t.owner.hurt(p.dmg, p.po, pl, t.mult); pl.onHit(t, p.dmg); FX.emit(q0.x, q0.y, q0.z, 9, { v: 4 }); G.snd.play('hit'); } if (Math.random() < dt * 40) FX.emit(q0.x, q0.y, q0.z, 1, { v: .4, up: 0, g: 0, l: .35 }); if (p.x0 || p.t > 4) { p.x0 = 1; G.scene.remove(p.m); } continue;
    }
    const dt0 = dt; if (!p.mine) dt = dt0 * slow; if (p.home && p.home.owner.alive && p.home.on()) { const T = p.home, v = Math.hypot(p.vx, p.vz), a = Math.atan2(p.vx, p.vz), w = Math.atan2(T.x - q0.x, T.z - q0.z), n = a + clamp(angDiff(a, w), -7 * dt, 7 * dt); p.vx = Math.sin(n) * v; p.vz = Math.cos(n) * v; p.vy = (T.y + 1.2 * Math.min(2, T.owner.s || 1) - q0.y) * 3; p.m.lookAt(q0.x + p.vx, q0.y + p.vy, q0.z + p.vz); }
    p.t -= dt; p.vy -= p.g * dt; const q = p.m.position; q.x += p.vx * dt; q.y += p.vy * dt; q.z += p.vz * dt; if (p.g) p.m.lookAt(q.x + p.vx, q.y + p.vy, q.z + p.vz); if (Math.random() < dt * 30) FX.emit(q.x, q.y, q.z, 1, { v: .4, up: .2, g: .5, l: .4 });
    let hit = p.t <= 0 || q.y < W.h(q.x, q.z);
    if (!hit) { const o = { x: q.x, z: q.z }; W.collide(o, 0); if (o.x !== q.x && q.y < W.h(q.x, q.z) + 6) hit = true; }
    if (p.mine) { if (!hit) for (const t of G.targets()) if (dist2(t.x, t.z, q.x, q.z) < t.r + .5 && q.y < t.y + 3 * (t.owner.s || 1)) { hit = true; if (!p.boom) { const e = t.owner, bk = p.crit && (!e.awake || Math.abs(angDiff(e.yaw ?? 0, Math.atan2(pl.x - e.x, pl.z - e.z))) > 1.9), n = p.dmg * (bk && e.rig ? 1.8 + G.M.crit : 1); e.hurt(n, p.po || 12, pl, t.mult); if (p.wp) pl.onHit(t, n); if (p.burn) G.dot(e, 'burn', p.dmg * .5, 3); G.snd.play('hit'); } break; } if (hit && p.boom) { G.haz.push({ x: q.x, z: q.z, r: 3, t: 0, dmg: p.dmg, mine: 1, grab: 0, burn: 1 }); } }
    else if (!hit && dist2(pl.x, pl.z, q.x, q.z) < .62 && Math.abs(q.y - pl.y - .95) < 1.25 && !pl.iframe()) { hit = true; const r = pl.hurt(p.dmg, { x: q.x - p.vx, z: q.z - p.vz }, { block: 1, proj: p }); if (r === 'parry') { hit = false; p.mine = 1; p.vx *= -1.5; p.vz *= -1.5; p.vy = 0; p.t = 2; p.dmg = p.dmg * 1.6; p.m.rotation.y += Math.PI; } }
    if (hit) { p.x0 = 1; G.scene.remove(p.m); FX.emit(q.x, q.y, q.z, 7, { v: 3 }); } dt = dt0;
  } G.proj = G.proj.filter(p => !p.x0);
};
G.clearShots = () => { G.proj.forEach(p => G.scene.remove(p.m)); G.proj = []; G.haz = []; G.snares = []; FX.tele.forEach(t => FX.sc.remove(t.m)); FX.tele = []; };

// ---------- the player ----------
class Player {
  constructor() { this.mat = G.mat({ mono: 1, fine: 2 }); this.rig = new Rig({ mat: this.mat, key: 'p', heat: 0, weapon: 'spar', s: 1.02 }); this.g = this.rig.g; G.scene.add(this.g); this.x = this.z = this.y = 0; this.yaw = 0; this.r = .38; this.vx = this.vz = 0; this.reset(); }
  reset() { this.st = 'free'; this.t = 0; this.hp = this.maxHp; this.sta = this.maxSta; this.will = this.maxWill; this.iron = this.hidden = 0; this.staW = 0; this.combo = 0; this.buf = null; this.bufT = 0; this.lockT = null; this.blockT = -9; this.inv = 0; this.moveA = 0; this.mat.uniforms.uFade.value = 0; this.g.visible = true; this.rig.tumble = 0; }
  has(c) { return G.save.on.includes(c); }
  get maxHp() { return 100 + (G.save?.lvl || 0) * 5 + (G.M?.hp || 0); } get maxSta() { return 95 + (G.save?.lvl || 0) * 2 + (G.M?.sta || 0); } get maxWill() { return 50 + (G.save?.lvl || 0) + (G.M?.will || 0); }
  get wp() { return WEAP[G.save.weapon]; }
  dmg() { const s = G.save; let d = this.wp.d * (1 + .13 * (s.up[s.weapon] || 0)) * (1 + .02 * s.lvl) * (1 + (this.wp.kind === 'candle' ? G.M.skill : G.M.melee) + (this.wp.tr ? G.M.pts[this.wp.tr] * .015 : 0)) * (G.unheld > 0 ? 1.5 : 1); if (this.has('thread') && this.hp < this.maxHp * .4) d *= 1.2; return d; }
  iframe() { return this.inv > 0 || (this.st === 'roll' && this.t > .03 && this.t < .4) || this.st === 'dead' || this.st === 'rest' || this.st === 'crit' || this.st === 'blink' || (this.st === 'skill' && this.ab.dash); }
  onHit(t, d) { const M = G.M; if (Math.random() < M.bleed) G.dot(t.owner, 'bleed', d * .9, 5); this.will = Math.min(this.maxWill, this.will + (this.wp.kind === 'candle' ? 1.5 : 3) + M.feed); if (M.leech) this.hp = Math.min(this.maxHp, this.hp + d * M.leech); G.fate(Math.min(4, 1 + d * .02)); }
  go(s) { this.st = s; this.t = 0; this.hitSet = null; }
  spend(n) { this.sta -= n; this.staW = this.sta <= 0 ? 1.15 : .55; }
  aim(x, y) { // choose the direction of an attack
    const L = this.lockT; if (L) return Math.atan2(L.x - this.x, L.z - this.z); if (this.wp.kind) { let b = G.cam.yaw, s = .3; for (const t of G.targets()) { const a = Math.atan2(t.x - this.x, t.z - this.z), q = Math.abs(angDiff(G.cam.yaw, a)); if (dist2(t.x, t.z, this.x, this.z) < this.wp.rng + 2 && q < s) { s = q; b = a; } } return b; } let best = null, bd = 1e9, want = Math.hypot(x, y) > .2 ? Math.atan2(x, y) : this.yaw;
    for (const t of G.targets()) { const d = dist2(t.x, t.z, this.x, this.z) - t.r, a = Math.atan2(t.x - this.x, t.z - this.z); if (d < 4.2 && Math.abs(angDiff(want, a)) < .95 && d < bd) { bd = d; best = a; } } return best ?? want;
  }
  update(dt) {
    const s = G.save, w = this.wp, cy = G.cam.yaw; this.t += dt; this.inv = Math.max(0, this.inv - dt); this.staW -= dt; const old = this.st;
    // camera-relative stick
    const f = I.y, r = I.x, mx = Math.sin(cy) * f - Math.cos(cy) * r, mz = Math.cos(cy) * f + Math.sin(cy) * r, mag = Math.hypot(mx, mz);
    this.iron -= dt; if (this.hidden > 0) this.hidden -= dt; if (this.st !== 'dead') this.mat.uniforms.uFade.value = this.hidden > 0 ? .5 : 0; this.mat.uniforms.uGlow.value = this.iron > 0 || G.unheld > 0 ? 1.6 : 1; this.will = Math.min(this.maxWill, this.will + dt * (1.1 + G.M.regen)); if (I.take('free')) G.release();
    for (const a of ['light', 'heavy', 'roll', 'drink', 'throw', 's1', 's2', 's3', 's4']) if (I.take(a)) { this.buf = a; this.bufT = .42; } if ((this.bufT -= dt) < 0) this.buf = null;
    if (I.take('lock')) this.toggleLock(); if (I.take('swap') && s.off && (this.st === 'free' || this.st === 'atk' && this.t > this.tw + this.ta)) { const o = s.off; s.off = s.weapon; G.equip(o); }
    if (I.take('block')) { const n = G.time; if (n - this.blockT > .42) this.parryT = n; this.blockT = n; }
    if (this.lockT && (!this.lockT.owner.alive || !this.lockT.on() || dist2(this.lockT.x, this.lockT.z, this.x, this.z) > 34)) { const was = this.lockT; this.lockT = null; if (!was.owner.alive || !was.on()) this.toggleLock(true); }
    let tvx = 0, tvz = 0, acc = 16, pose = s.weapon && G.engaged ? POSE.guard : POSE.idle, rate = 12; this.blocking = false; const idle = pose;
    const free = () => { // what the player can start from here
      if (this.buf === 'roll' && this.sta > 0) { this.buf = null; this.go('roll'); this.spend((this.has('moth') ? 15 : 22) * (1 - G.M.roll) * [1, 1.08, 1.25][G.M.wt]); this.rd = mag > .2 ? Math.atan2(mx, mz) : this.yaw + Math.PI; this.back = mag <= .2; if (!this.back) this.yaw = this.rd; G.snd.play('roll'); if (G.M.blink) { this.go('blink'); FX.emit(this.x, this.y + 1, this.z, 24, { r: .8, v: 2, l: .5 }); for (let i = 0; i < 12; i++) { const ox = this.x, oz = this.z; this.x += Math.sin(this.rd) * .4; this.z += Math.cos(this.rd) * .4; const cx = this.x, cz = this.z; W.collide(this, this.r); if (Math.hypot(this.x - cx, this.z - cz) > .3) { this.x = ox; this.z = oz; break; } } FX.emit(this.x, this.y + 1, this.z, 24, { r: .8, v: 2, l: .5 }); } return true; }
      if ((this.buf === 'light' || this.buf === 'heavy') && this.sta > 0) {
        const heavy = this.buf === 'heavy'; this.buf = null;
        const c = G.targets().find(t => { const d = dist2(t.x, t.z, this.x, this.z) - t.r; if (d > 2.4 || !t.owner.critable) return false; return t.owner.critable(this); });
        if (c) { this.go('crit'); this.ct = c; this.yaw = Math.atan2(c.x - this.x, c.z - this.z); this.didCrit = false; c.owner.held = .9; return true; }
        this.combo = heavy ? 0 : (old === 'atk' && !this.heavy ? (this.combo + 1) % w.set.length : 0); this.heavy = heavy; this.an = heavy ? w.hv : w.set[this.combo]; const k = w.sp / (1 + G.M.spd);
        this.tw = (heavy ? .46 : this.combo ? .19 : .23) * k; this.ta = (heavy ? .15 : .12) * Math.max(.8, k); this.trc = (heavy ? .56 : .37) * k; this.yaw = this.aim(mx, mz); this.charge = 0; this.go('atk'); this.spend(w.st * (heavy ? 1.6 : 1)); this.sw = false; return true;
      }
      if (this.buf && this.buf[0] === 's' && this.buf.length === 2) { const i = +this.buf[1] - 1; this.buf = null; if (G.cast(this, i)) return true; }
      if (this.buf === 'drink') { this.buf = null; if (s.sap > 0) { this.go('drink'); this.dr = false; return true; } G.ui.toast('The flask is empty. Rest at a fire.'); G.snd.play('no'); }
      if (this.buf === 'throw') { this.buf = null; if (s.cinders > 0) { this.go('throw'); this.dr = false; this.yaw = this.aim(mx, mz); return true; } G.ui.toast('No cinders left.'); G.snd.play('no'); }
      return false;
    };
    switch (this.st) {
      case 'free': {
        if (free()) break; this.blocking = I.k.block && this.sta > 0; const run = I.running && mag > .3 && this.sta > 0 && !this.blocking && !(this.winded > 0), v = (this.blocking ? 2 : run ? 7.4 : 4.4) * (this.wet ? .62 : 1) * (G.M.wt === 2 ? .93 : 1) * (this.hidden > 0 ? 1.15 : 1);
        tvx = mx * v; tvz = mz * v; if (run && G.engaged) { this.sta -= 13 * dt; this.staW = .3; if (this.sta <= 0) this.winded = 1; } this.running = run;
        const L = this.lockT; if (L && !run) this.yaw += angDiff(this.yaw, Math.atan2(L.x - this.x, L.z - this.z)) * Math.min(1, dt * 14); else if (mag > .1) this.yaw += angDiff(this.yaw, Math.atan2(mx, mz)) * Math.min(1, dt * 13);
        const sv = Math.hypot(this.vx, this.vz); this.rig.ph += dt * (3 + sv * 1.45); this.moveA = lerp(this.moveA, clamp(sv / 4, 0, 1), dt * 12);
        if (this.blocking) pose = POSE.block; if (sv > .4) { pose = gait(pose, this.rig.ph, this.moveA, run); const h = sp(this.rig.ph); if (h > 0 !== this.sh) { this.sh = h > 0; G.snd.play('step', run ? 1.6 : 1); if (run) FX.emit(this.x, this.y + .05, this.z, 1, { v: .6, up: .6, l: .4, c: [.5, .25, .15] }); } } else { pose = { ...pose, hy: (pose.hy || 0) + sp(G.time * 1.8) * .012, tx: (pose.tx || 0) + sp(G.time * 1.8) * .02 }; } rate = 16; break;
      }
      case 'blink': pose = POSE.tuck; rate = 26; this.rig.tumble = 0; if (this.t > .2) { this.go('free'); free(); } break;
      case 'skill': { const a = this.ab; [pose, rate] = attackPose(a.an, a.w, .1, a.r, this.t, idle); if (this.t >= a.w && !this.abDone) { this.abDone = true; a.go(this); } if (this.t > a.w + .1 + a.r * .5 && this.buf && free()) break; if (this.t > a.w + .1 + a.r) this.go('free'); break; }
      case 'held': { pose = POSE.held; rate = 20; const h = this.holder; for (const a of ['light', 'roll', 'heavy']) if (this.buf === a) { this.buf = null; this.brk = (this.brk || 0) + 1; G.shake(.08); } if (!h || !h.alive || h.st !== 'atk' || this.t > 2.2 || this.brk > 6) { if (h && h.alive) { h.go('stagger'); h.stl = .8; h.kx = h.kz = 0; } this.brk = 0; this.inv = .6; this.go('free'); break; } this.tick = (this.tick || 0) - dt; if (this.tick <= 0) { this.tick = .4; this.hp -= h.hd * (1 - G.M.dr); G.hurtFx = .6; G.snd.play('hurt'); if (this.hp <= 0) this.die(); } break; }
      case 'roll': { const T = [.56, .58, .68][G.M.wt], k = this.t / T, v = [10.5, 9.6, 7.6][G.M.wt] * (1 - .72 * k); tvx = Math.sin(this.rd) * v * (this.back ? .75 : 1); tvz = Math.cos(this.rd) * v * (this.back ? .75 : 1); acc = 60; pose = POSE.tuck; rate = 24; this.rig.tumble = smooth(k * 1.08) * TAU * (this.back ? -1 : 1); if (this.t > T) { this.rig.tumble = 0; this.go('free'); free(); } break; }
      case 'atk': {
        if (this.heavy && I.k.heavy && this.t > this.tw * .85 && this.charge < .6) { this.t = this.tw * .85; this.charge += dt; if (Math.random() < dt * 40) FX.emit(this.x, this.y + 1.6, this.z, 1, { v: 1, c: [.7, .85, .85] }); }
        const wd = this.tw, a = this.ta; if (this.t < wd * .7 && this.lockT) this.yaw += angDiff(this.yaw, Math.atan2(this.lockT.x - this.x, this.lockT.z - this.z)) * Math.min(1, dt * 12);
        [pose, rate] = attackPose(this.an, wd, a, this.trc, this.t, idle); if (this.t > wd * .6 && this.t < wd + a) { const v = w.kind ? 0 : this.heavy ? 5.2 : 3.6; tvx = Math.sin(this.yaw) * v; tvz = Math.cos(this.yaw) * v; acc = 40; }
        if (this.t >= wd && !this.sw) { this.sw = true; G.snd.play('swing', w.sp); this.hitSet = new Set(); }
        this.spinA = this.an === 'spin' ? clamp((this.t - wd) / (a * 1.6), 0, 1) * TAU : 0;
        if (w.kind) { if (this.sw && !this.shotDone) { this.shotDone = true; this.fire(); } if (!this.sw) this.shotDone = false; } else if (this.sw && this.t < wd + a + .05) { this.strike(dt); this.addTrail(); }
        if (this.t > wd + a + this.trc * .34 && this.buf) { this.spinA = 0; if (free()) break; } if (this.t > wd + a + this.trc) { this.spinA = 0; this.go('free'); } break;
      }
      case 'crit': { const c = this.ct, d = dist2(c.x, c.z, this.x, this.z); if (this.t < .22 && d > c.r + 1.2) { tvx = Math.sin(this.yaw) * 6; tvz = Math.cos(this.yaw) * 6; } acc = 50; [pose, rate] = attackPose('thrust', .24, .1, .5, this.t, idle); if (this.t > .3 && !this.didCrit) { this.didCrit = true; const k = (3.1 + G.M.crit * 3) * (w.crit || 1) * (this.has('nail') ? 1.3 : 1); G.fate(8); c.owner.hurt(this.dmg() * k, 0, this, 1, true); G.snd.play('crit'); G.stop(.14); G.shake(.4); } if (this.t > .8) this.go('free'); break; }
      case 'drink': { const T = this.has('ash') ? .75 : 1.15; pose = POSE.drink; tvx = mx * 1.3; tvz = mz * 1.3; if (this.t > T * .62 && !this.dr) { this.dr = true; s.sap--; const h = this.maxHp * .52 + 10; this.hp = Math.min(this.maxHp, this.hp + h); G.snd.play('drink'); FX.emit(this.x, this.y + 1, this.z, 16, { v: 1.2, up: 1, g: -1, c: [1, .7, .35] }); } if (this.t > T) this.go('free'); break; }
      case 'throw': [pose, rate] = attackPose('over', .28, .1, .3, this.t, idle); if (this.t > .3 && !this.dr) { this.dr = true; s.cinders--; const L = this.lockT, d = L ? dist2(L.x, L.z, this.x, this.z) : 11, v = 15, tm = d / v; G.shoot(this.x, this.y + 1.7, this.z, this.x + Math.sin(this.yaw), this.y + 1.7, this.z + Math.cos(this.yaw), v, 46 * (1 + .04 * G.level()) * (1 + G.M.skill), { mine: 1, boom: 1, g: 14, up: 14 * tm / 2 - 1.2 / Math.max(.2, tm), s: .9 }); G.snd.play('spit'); } if (this.t > .66) this.go('free'); break;
      case 'hurt': pose = POSE.hurt; rate = 20; tvx = this.kx * Math.max(0, 1 - this.t * 3); tvz = this.kz * Math.max(0, 1 - this.t * 3); acc = 50; if (this.t > .2 && this.buf === 'roll') { if (free()) break; } if (this.t > this.hl) this.go('free'); break;
      case 'rest': pose = POSE.sit; rate = 6; break;
      case 'talk': pose = POSE.idle; rate = 6; break;
      case 'dead': pose = POSE.dead; rate = 5; this.mat.uniforms.uFade.value = clamp((this.t - 1.1) / 1.6, 0, 1); break;
    }
    if (this.winded > 0) this.winded -= dt;
    if (this.staW <= 0 && this.st !== 'atk') this.sta = Math.min(this.maxSta, this.sta + dt * (this.blocking ? 14 : 42) * (this.has('cord') ? 1.3 : 1));
    const k = 1 - Math.exp(-acc * dt); this.vx = lerp(this.vx, tvx, k); this.vz = lerp(this.vz, tvz, k); this.x += this.vx * dt; this.z += this.vz * dt;
    W.collide(this, this.r); for (const e of G.enemies) if (e.alive && !e.ghost && this.st !== 'roll') { const m = this.r + e.r * .8, d = dist2(e.x, e.z, this.x, this.z); if (d < m && d > .01) { this.x += (this.x - e.x) / d * (m - d); this.z += (this.z - e.z) / d * (m - d); } }
    if (G.boss) { const b = G.boss, d = dist2(b.x, b.z, this.x, this.z); const R = b.r || 21; if (d > R) { this.x = b.x + (this.x - b.x) / d * R; this.z = b.z + (this.z - b.z) / d * R; } }
    this.y = lerp(this.y, W.h(this.x, this.z), Math.min(1, dt * 18)); this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.yaw + (this.spinA || 0); this.rig.pose(pose, dt, rate);
    this.mat.uniforms.uFlash.value *= Math.exp(-dt * 9);
  }
  fire() { // ranged weapons
    const w = this.wp, m = this.heavy ? 1.8 + this.charge * 1.1 : 1, d = this.dmg() * m * (this.hidden > 0 ? 2.4 : 1), L = this.lockT, a = this.yaw, y = this.y + 1.4, D = L ? dist2(L.x, L.z, this.x, this.z) : 14, ty = L ? L.y + 1.1 * Math.min(2.2, L.owner.s || 1) : this.y + 1.3, c = { mine: 1, wp: 1, po: w.po * (this.heavy ? 2.2 : 1) }; this.hidden = 0;
    const at = (o, v, q) => G.shoot(this.x + Math.sin(a + o) * .7, y, this.z + Math.cos(a + o) * .7, this.x + Math.sin(a + o) * D, ty, this.z + Math.cos(a + o) * D, v, q, { ...c });
    if (w.kind === 'bow') { at(0, 34, d); Object.assign(G.proj.at(-1), { crit: 1, t: 1.1 }); G.proj.at(-1).m.material = W.grey; G.snd.play('swing', .6); }
    if (w.kind === 'candle') { const n = this.heavy ? 3 : 1; for (let i = 0; i < n; i++) { at((i - (n - 1) / 2) * .3, 17, d / (n > 1 ? 1.7 : 1)); const q = G.proj.at(-1); q.home = L || G.targets().find(t => dist2(t.x, t.z, this.x, this.z) < 22 && Math.abs(angDiff(a, Math.atan2(t.x - this.x, t.z - this.z))) < .3); q.burn = Math.random() < .3; q.t = 1.8; q.m.scale.setScalar(.6); } G.snd.play('spit'); }
    if (w.kind === 'rings') { const both = this.an === 'spin'; for (const s of both ? [-1, 1] : [this.an === 'swingR' ? 1 : -1]) { const g = RG.tring ||= new Geo().add(new THREE.TorusGeometry(.36, .05, 6, 18), null, 1).done(), mm = new THREE.Mesh(g, G.emberMat); mm.position.set(this.x, y, this.z); G.scene.add(mm); G.proj.push({ m: mm, ring: 1, t: 0, out: .42 + (this.heavy ? .14 : 0), vx: Math.sin(a) * 25, vz: Math.cos(a) * 25, yaw: a, side: s, dmg: d * .78, po: c.po, hit: new Set(), mine: 1 }); } G.snd.play('swing', 1); }
  }
  addTrail() { const m = this.rig.wm; if (!m) return; m.updateWorldMatrix(true, false); FX.trailAdd(m.localToWorld(V(0, 0, m.userData.tip * .35)), m.localToWorld(V(0, 0, m.userData.tip * 1.05))); }
  strike() {
    const w = this.wp, arc = this.an === 'spin' ? TAU : this.an === 'thrust' ? Math.min(w.arc, .9) : w.arc, rng = w.rng * (this.heavy ? 1.1 : 1);
    for (const t of G.targets()) { if (this.hitSet.has(t)) continue; const d = dist2(t.x, t.z, this.x, this.z) - t.r, a = Math.atan2(t.x - this.x, t.z - this.z); if (d < rng - .35 && (d < .5 || Math.abs(angDiff(this.yaw, a)) < arc / 2 + .25)) { this.hitSet.add(t); const m = this.heavy ? 1.9 + this.charge * .9 : this.combo === w.set.length - 1 ? 1.25 : 1; const q = this.dmg() * m * (this.hidden > 0 ? 2.4 + G.M.crit : 1); if (this.hidden > 0) { this.hidden = .01; G.snd.play('crit'); } t.owner.hurt(q, w.po * (this.heavy ? 2.1 : 1) * (1 + G.M.stance), this, t.mult); this.onHit(t, q); G.stop(this.heavy ? .085 : .045); G.shake(this.heavy ? .22 : .1); G.snd.play('hit'); FX.emit(t.x - Math.sin(a) * t.r * .8, this.y + 1.15, t.z - Math.cos(a) * t.r * .8, this.heavy ? 22 : 11, { v: 4, dx: Math.sin(this.yaw) * 2, dz: Math.cos(this.yaw) * 2 }); } }
    if (w.aoe && this.heavy && !this.boom) { this.boom = 1; G.after(() => this.boom = 0, 500); const x = this.x + Math.sin(this.yaw) * 1.9, z = this.z + Math.cos(this.yaw) * 1.9; FX.emit(x, this.y + .2, z, 24, { r: 1.5, v: 4, up: 4 }); G.snd.play('slam'); for (const t of G.targets()) if (!this.hitSet.has(t) && dist2(t.x, t.z, x, z) < w.aoe + t.r) { this.hitSet.add(t); t.owner.hurt(this.dmg() * .9, w.po, this, t.mult); } }
  }
  toggleLock(auto) {
    if (this.lockT && !auto) { this.lockT = null; return; } let b = null, bs = 1e9; const cy = G.cam.yaw;
    for (const t of G.targets()) { const d = dist2(t.x, t.z, this.x, this.z); if (d > (auto ? 13 : 27) || (auto && !t.owner.awake)) continue; const a = Math.abs(angDiff(cy, Math.atan2(t.x - this.x, t.z - this.z))); if (a > (auto ? 2 : 1.15)) continue; const s = d + a * 9 + (t.hand ? 12 : 0); if (s < bs) { bs = s; b = t; } } this.lockT = b; if (!b && !auto) G.cam.reset = this.yaw;
  }
  hurt(d, from, o = {}) {
    if (this.iframe() || G.mode === 'cut') return 'miss'; const a = Math.atan2(from.x - this.x, from.z - this.z), front = Math.abs(angDiff(this.yaw, a)) < 1.35;
    if (front && (o.parry || o.proj) && G.time - (this.parryT ?? -9) < (this.has('glove') ? .27 : .19) && this.st === 'free') { G.snd.play('parry'); G.stop(.12); G.shake(.2); FX.emit(this.x + Math.sin(this.yaw) * .7, this.y + 1.3, this.z + Math.cos(this.yaw) * .7, 24, { v: 6, c: [1, .95, .7] }); this.sta = Math.min(this.maxSta, this.sta + 14); this.inv = .3; G.fate(6); this.will = Math.min(this.maxWill, this.will + 8); G.stat('parry'); return 'parry'; }
    if (front && this.blocking && !o.heavy) { this.spend(d * .95 * (1 - G.M.block)); G.snd.play('block'); FX.emit(this.x + Math.sin(this.yaw) * .6, this.y + 1.2, this.z + Math.cos(this.yaw) * .6, 8, { v: 3 }); d *= .15; if (this.sta <= 0) { G.snd.play('break'); this.go('hurt'); this.hl = .95; this.kx = this.kz = 0; } this.hp -= d; if (this.hp <= 0) this.die(); return 'block'; }
    if (this.sta <= 0 && this.blocking) d *= 1.1; d *= 1 - Math.min(.8, G.M.dr + (this.iron > 0 ? .4 : 0)); this.hp -= d; if (G.M.back && from.hurt && from.alive) from.hurt(d * G.M.back + 4, 4, this); this.mat.uniforms.uFlash.value = .9; G.hurtFx = Math.min(1, G.hurtFx + .4 + d / 90); G.snd.play('hurt'); G.shake(.3 + d * .008); G.stop(.05); FX.emit(this.x, this.y + 1.1, this.z, 12, { v: 3.4, c: [.75, .85, .85] }); this.rig.tumble = 0; this.spinA = 0;
    if (this.hp <= 0) { this.die(); return 'dead'; } if (this.iron > 0 || (G.M.armor && this.st === 'atk' && this.heavy)) { this.inv = .25; return 'hit'; } this.go('hurt'); this.hl = o.heavy ? .72 : .36; const k = o.heavy ? 9 : 5; this.kx = -Math.sin(a) * k; this.kz = -Math.cos(a) * k; this.inv = .32; return 'hit';
  }
  die() { if (this.st === 'dead') return; this.hp = 0; this.go('dead'); this.rig.tumble = 0; this.lockT = null; G.onDeath(); }
}
G.Player = Player;

// ---------- the undead ----------
// attack: an(imation) w(ind-up) a(ctive) r(ecovery) rng arc d(amage) min/max distance, wt weight, lunge speed, p = can be parried, then = follow-up
const A = (an, w, a, r, rng, arc, d, o = {}) => ({ an, w, a, r, rng, arc, d, min: 0, max: rng + .3, wt: 1, lunge: 2.5, p: 1, ...o });
const DEF = G.DEF = {
  still: { n: 'Still One', hp: 72, sp: 2.5, r: .4, po: 24, xp: 32, s: 1.04, key: 's', heat: .56, weapon: 'claw', atk: { a: A('swingR', .62, .16, .75, 2.1, 1.8, 19, { wt: 3, then: ['b', .5] }), b: A('swingL', .42, .15, .85, 2.1, 1.8, 17, { wt: 0 }), c: A('over', .95, .15, 1, 2.5, 1.1, 28, { lunge: 6, max: 4.2, wt: 1.4 }) } },
  hand: { n: 'Crawling Hand', hand: 1, hp: 34, sp: 4.2, r: .5, po: 8, xp: 22, s: .8, atk: { a: A('leap', .55, .42, .8, 1.25, 6, 15, { lunge: 9.5, min: 2, max: 6, wt: 3, leap: 1.5 }), b: A('leap', .45, .22, .7, 1.4, 3, 12, { lunge: 4, max: 2.2, wt: 1, leap: .6 }) } },
  bristle: { n: 'Bristlehead', hp: 46, sp: 2.4, r: .4, po: 16, xp: 46, s: 1.08, key: 's', heat: .45, head: 'eyes', keep: 11, atk: { a: A('cast', .8, .1, .9, 0, 0, 16, { min: 4, max: 19, wt: 3, proj: 1, p: 0, lunge: 0 }), t: A('cast', 1.05, .1, 1.1, 0, 0, 14, { min: 5, max: 16, wt: 1.4, proj: 3, p: 0, lunge: 0 }), b: A('over', .6, .14, .9, 2, 1.4, 17, { max: 2.4, wt: 5 }) } },
  runner: { n: 'Coal Runner', hp: 60, sp: 6, r: .36, po: 14, xp: 52, s: .98, key: 'r', heat: .85, weapon: 'claw', eyes: 1, atk: { a: A('swingR', .34, .12, .3, 2.1, 1.8, 13, { wt: 3, lunge: 5, max: 3.2, then: ['b', .9] }), b: A('swingL', .24, .12, .34, 2.1, 1.8, 13, { wt: 0, lunge: 5, then: ['c', .5] }), c: A('over', .42, .14, 1, 2.3, 1.3, 20, { wt: 1, lunge: 8, max: 5 }) } },
  warden: { n: 'Bark Warden', hp: 165, sp: 2, r: .6, po: 62, xp: 130, s: 1.42, key: 'w', heat: .42, wide: 1.5, head: 'mouth', weapon: 'cleaver', atk: { a: A('swingR', .95, .18, .9, 3.9, 2, 34, { wt: 3, lunge: 3, then: ['b', .55] }), b: A('swingL', .7, .18, 1.1, 3.9, 2, 32, { wt: 0, lunge: 3 }), c: A('over', 1.25, .16, 1.3, 4, .9, 48, { wt: 2, p: 0, lunge: 4, heavy: 1, haz: 2.4 }), d: A('thrust', .75, .16, 1, 4.4, .7, 30, { wt: 1.5, lunge: 8, max: 6.5 }) } },
  door: { n: 'Door-Bearer', hp: 88, sp: 2, r: .5, po: 46, xp: 84, s: 1.16, key: 's', heat: .4, weapon: 'slab', shield: 1, atk: { a: A('thrust', .7, .16, 1, 2.5, 1.2, 24, { wt: 3, lunge: 7, max: 4 }), b: A('over', 1.05, .16, 1.2, 2.7, 1.2, 34, { wt: 1.5, lunge: 3, p: 0, heavy: 1 }) } },
  drowned: { n: 'Drowned Man', hp: 80, sp: 1.9, r: .45, po: 30, xp: 58, s: 1.12, key: 'd', heat: .34, wide: 1.15, atk: { a: A('cast', .95, .3, 1.5, 1.9, 1.3, 30, { wt: 3, lunge: 6.5, max: 4.2, p: 0, grab: 1 }), b: A('swingR', .6, .16, .8, 2.1, 1.8, 18, { wt: 2 }) } },
  host: { n: 'Coral Host', hp: 34, sp: 5.2, r: .4, po: 10, xp: 44, s: .98, key: 'r', heat: .85, back: 1, atk: { a: A('cast', .72, .1, .1, 0, 0, 36, { max: 2.7, p: 0, lunge: 2, boom: 1 }) } },
  lamp: { n: 'Lamp-Keeper', hp: 52, sp: 3, r: .4, po: 12, xp: 92, s: 1.1, key: 'v', heat: .5, head: 'three', weapon: 'lamp', keep: 13, heal: 1, atk: { a: A('cast', 1, .1, 1.2, 0, 0, 15, { min: 6, max: 18, wt: 1, proj: 1, p: 0, lunge: 0 }), b: A('swingR', .6, .14, .9, 2.3, 1.6, 14, { max: 2.5, wt: 4 }) } },
  hanger: { n: 'Hanger', hp: 44, sp: 5, r: .38, po: 12, xp: 56, s: 1, key: 'y', heat: .55, wide: .85, weapon: 'claw', head: 'mouth', atk: { a: A('swingR', .4, .12, .3, 2.1, 1.8, 14, { wt: 3, lunge: 6, max: 3.6, then: ['b', .7] }), b: A('swingL', .3, .12, .8, 2.1, 1.8, 14, { wt: 0, lunge: 5 }) } },
  // what waits at the bottom of a hollow
  gaoler: { n: 'The Gaoler', boss: 1, mini: 1, hp: 900, sp: 2.2, r: .75, po: 150, xp: 0, s: 1.75, key: 'w', heat: .42, wide: 1.5, head: 'mouth', weapon: 'cleaver', atk: { a: A('swingR', .85, .2, .5, 4.8, 2.1, 27, { wt: 3, lunge: 5, then: ['b', .7] }), b: A('swingL', .55, .2, 1, 4.8, 2.1, 27, { wt: 0, lunge: 4 }), c: A('over', 1.1, .16, 1.2, 4.6, 1, 38, { wt: 2, p: 0, heavy: 1, haz: 3, lunge: 7, max: 7 }), d: A('cast', 1, .12, .8, 0, 0, 20, { wt: 1.6, min: 3, max: 16, wave: 1, p: 0, lunge: 0 }) } },
  mother: { n: 'Mother Cinder', boss: 1, mini: 1, hp: 760, sp: 2.8, r: .6, po: 115, xp: 0, s: 1.6, key: 'v', heat: .8, head: 'three', keep: 7, back: 1, atk: { a: A('cast', .8, .1, .6, 0, 0, 15, { wt: 3, min: 3, max: 18, proj: 5, p: 0, lunge: 0 }), b: A('cast', 1, .12, .9, 0, 0, 20, { wt: 2, min: 0, max: 18, rain: 6, p: 0, lunge: 0 }), c: A('spin', .7, .2, .9, 3.8, 6.4, 24, { wt: 4, max: 4, lunge: 3, p: 0 }) } },
  sump: { n: 'The Sump', boss: 1, mini: 1, hp: 1000, sp: 1.9, r: .85, po: 160, xp: 0, s: 1.85, key: 'd', heat: .36, wide: 1.45, head: 'mouth', atk: { a: A('cast', 1, .34, 1.4, 3, 1.4, 34, { wt: 2, lunge: 9, max: 7, p: 0, grab: 1 }), b: A('swingR', .75, .18, .5, 3.7, 2, 24, { wt: 3, lunge: 5, then: ['c', .8] }), c: A('over', .8, .16, 1.1, 3.8, 1.2, 34, { wt: 1.4, heavy: 1, p: 0, haz: 3.2, lunge: 4 }), d: A('over', .95, .16, 1.2, 3.6, 1.2, 32, { wt: 2, min: 6, max: 13, lunge: 12, leap: 3, heavy: 1, p: 0, haz: 3.4 }) } },
  sexton: { n: 'The Sexton', boss: 1, mini: 1, hp: 760, sp: 2.4, r: .65, po: 130, xp: 0, s: 1.6, key: 's', heat: .45, wide: 1.2, weapon: 'slab', shield: 1, atk: { a: A('thrust', .65, .16, .6, 3.9, 1.1, 26, { wt: 3, lunge: 10, max: 7, then: ['b', .5] }), b: A('swingL', .55, .18, .9, 3.8, 2, 24, { wt: 1, lunge: 4 }), c: A('over', 1, .16, 1.4, 4, 1.2, 36, { wt: 2, p: 0, heavy: 1, haz: 3.4, lunge: 4 }) } },
  // bosses
  cleft: { n: 'The Elder Back', boss: 1, hp: 1000, sp: 2.3, r: .75, po: 130, xp: 0, s: 1.85, key: 'e', heat: .5, wide: 1.2, weapon: 'cleaver', atk: { a: A('swingR', .9, .2, .55, 5, 2.1, 25, { wt: 3, lunge: 5, then: ['b', .8] }), b: A('swingL', .55, .2, .9, 5, 2.1, 25, { wt: 0, lunge: 5, then: ['c', .35] }), c: A('over', 1.2, .16, 1.2, 5.2, .9, 36, { wt: 2, p: 0, heavy: 1, haz: 3, lunge: 5 }), d: A('over', .9, .16, 1.2, 4.6, 1.1, 34, { wt: 2, min: 6, max: 13, lunge: 13, leap: 3, p: 0, heavy: 1, haz: 3.2 }) } },
  thin: { n: 'The Younger Back', boss: 1, hp: 700, sp: 3.7, r: .6, po: 85, xp: 0, s: 1.6, key: 'y', heat: .6, wide: .85, weapon: 'thorn', keep: 7, atk: { a: A('thrust', .62, .14, .5, 5.6, .7, 20, { wt: 3, lunge: 7, max: 7, then: ['b', .6] }), b: A('swingR', .5, .18, .85, 5, 2.4, 19, { wt: 0, lunge: 3 }), c: A('cast', .9, .1, .8, 0, 0, 13, { min: 6, max: 20, wt: 2.4, proj: 5, p: 0, lunge: 0 }) } },
  waver: { n: 'The Waving Man', boss: 1, hp: 3200, sp: 3.6, r: .55, po: 165, xp: 0, s: 1.35, key: 'v', heat: .72, wide: .95, weapon: 'claw', eyes: 1, atk: {
      a: A('swingR', .5, .14, .28, 3.3, 2, 24, { wt: 3, lunge: 7, max: 5, then: ['b', .9] }), b: A('swingL', .34, .14, .34, 3.3, 2, 24, { wt: 0, lunge: 7, then: ['c', .65] }), c: A('over', .82, .16, 1, 3.6, 1.2, 38, { wt: 1, lunge: 7, heavy: 1 }), d: A('thrust', .6, .16, .9, 3.8, .7, 32, { wt: 2, min: 5, max: 12, lunge: 17 }), e: A('cast', .9, .12, .7, 0, 0, 20, { wt: 2, min: 5, max: 20, wave: 1, p: 0, lunge: 0 }), f: A('spin', .8, .22, .9, 4, 6.4, 30, { wt: 1.2, lunge: 2, p: 0 }), g: A('over', .8, .16, 1, 4, 1.2, 40, { ph: 2, wt: 2.4, min: 5, max: 15, lunge: 15, leap: 3.4, heavy: 1, p: 0, haz: 3.4 }), h: A('cast', 1.1, .12, .9, 0, 0, 22, { ph: 2, wt: 2, min: 0, max: 20, rain: 7, p: 0, lunge: 0 }) } }
};
const EN = ['Harrow', 'Oswin', 'Mother Tally', 'Pell', 'The Ferryman', 'Crooked Anselm', 'Hob', 'Sister Vane', 'Lorn', 'Big Quill', 'Tam Under', 'The Glazier'], EA = ['the Unfinished', 'who Would Not Kneel', 'the Counted', 'of the Ninth Finger', 'Twice Buried', 'the Good Neighbour', 'with No Shadow', 'the Late'];
class Enemy {
  constructor(type, x, z, o = {}) {
    const d = this.d = DEF[type], T = o.tier ?? W.tier(x, z); Object.assign(this, { type, x, z, id: o.id, elite: !!o.elite, home: { x, z }, poi: o.poi, alive: true, st: o.sleep ? 'sleep' : 'idle', t: Math.random(), yaw: o.yaw ?? Math.random() * TAU, vx: 0, vz: 0, hop: 0, cd: 1, quest: o.quest });
    const e = o.elite ? 1 : 0; this.s = d.s * (e ? 1.22 : 1); this.r = d.r * (e ? 1.2 : 1); this.maxHp = this.hp = d.hp * (1 + (T - 1) * .34) * (e ? 2.5 : 1); this.dm = (1 + (T - 1) * .2) * (e ? 1.15 : 1); this.maxPo = this.po = d.po * (e ? 1.7 : 1); this.xp = d.xp * (1 + (T - 1) * .42) * (e ? 4 : 1);
    this.name = o.name || (e ? EN[hash(x, z, 8) * EN.length | 0] + ' ' + EA[hash(x, z, 9) * EA.length | 0] : d.n); this.mat = G.mat({ glow: e ? 1.25 : 1, fine: 1.7 }); this.phase = 1; this.strafe = Math.random() < .5 ? -1 : 1;
    if (d.hand) { this.g = new THREE.Group(); this.h = W.handParts(this.mat, this.s); this.h.rotation.x = Math.PI / 2 - .25; this.h.position.y = .55 * this.s; this.g.add(this.h); } else { this.rig = new Rig({ mat: this.mat, key: d.key, heat: d.heat, head: d.head, weapon: d.weapon, s: this.s, wide: d.wide, eyes: d.eyes }); this.g = this.rig.g; }
    G.scene.add(this.g); this.y = W.h(x, z); this.place(); this.tg = { owner: this, get x() { return this.owner.x; }, get z() { return this.owner.z; }, get y() { return this.owner.y; }, r: this.r, mult: 1, on: () => this.alive && !this.ghost }; if (this.rig) { this.idleP = o.sleep ? POSE.turned : POSE.idle; if (type === 'hanger' && !o.awake) { this.st = 'hang'; this.ghost = true; this.hop = 6; this.idleP = POSE.hang; this.rig.tumble = Math.PI; } if (d.back) { const c = new THREE.Mesh(W.geo.coral, this.mat); c.position.set(0, .25, -.12); c.rotation.x = -.7; c.scale.setScalar(.62); this.rig.torso.add(c); } this.rig.pose(this.idleP, 1, 50); }
  }
  get awake() { return this.st !== 'sleep' && this.st !== 'idle' && this.st !== 'hang'; }
  place() { this.g.position.set(this.x, this.y + this.hop, this.z); this.g.rotation.y = this.yaw + (this.spin || 0); }
  go(s) { this.st = s; this.t = 0; }
  wake(quiet) { if (this.awake || this.ghost) return; this.go('chase'); this.cd = .3 + Math.random() * .7; if (!quiet) { G.snd.play('growl', this.s); for (const e of G.enemies) if (e !== this && !e.awake && dist2(e.x, e.z, this.x, this.z) < 9) G.after(() => e.alive && e.wake(true), 250 + Math.random() * 500); } }
  critable(p) { if (this.st === 'broken' && !this.critted) return true; if (this.d.boss) return false; const a = Math.atan2(p.x - this.x, p.z - this.z); return !this.awake && Math.abs(angDiff(this.yaw, a)) > 1.7; }
  pick(d) { const o = []; let s = 0; for (const k in this.d.atk) { const a = this.d.atk[k]; if (!a.wt || d < a.min || d > a.max + this.r || (a.ph || 1) > this.phase) continue; o.push([a, a.wt]); s += a.wt; } let r = Math.random() * s; for (const [a, w] of o) if ((r -= w) <= 0) return a; return null; }
  start(a) { this.atk = a; this.go('atk'); this.did = false; this.hitP = false; this.warned = false; const sp = this.haste || 1; this.w = a.w / sp * (.92 + Math.random() * .2); this.rc = a.r / sp; }
  update(dt) {
    const p = G.player, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), D = this.d; this.t += dt; if (this.held > 0) { this.held -= dt; } let vx = 0, vz = 0, pose = this.rig ? (this.awake ? POSE.guard : this.idleP) : null, rate = 9, turn = 0;
    if (this.po < this.maxPo && this.st !== 'broken') { this.pw = (this.pw || 0) - dt; if (this.pw <= 0) this.po = Math.min(this.maxPo, this.po + this.maxPo * .5 * dt); } this.cd -= dt;
    const pd = p.st === 'dead' || p.st === 'rest', hid = p.hidden > 0 && !D.boss; if (D.shield && pose === POSE.guard) pose = POSE.shield;
    if (D.heal && this.awake && this.alive && (this.ht = (this.ht ?? 2) - dt) < 0) { this.ht = 3.6; const q = G.enemies.find(e => e !== this && e.alive && !e.d.boss && e.hp < e.maxHp * .85 && dist2(e.x, e.z, this.x, this.z) < 15); if (q) { q.hp = Math.min(q.maxHp, q.hp + q.maxHp * .35); q.show = G.time; q.mat.uniforms.uFlash.value = .5; for (let i = 0; i < 22; i++) FX.emit(lerp(this.x, q.x, i / 22), this.y + 1.7, lerp(this.z, q.z, i / 22), 1, { v: .3, up: .4, g: 0, c: [1, .8, .4], s: .1 }); G.snd.play('ember'); } }
    switch (this.st) {
      case 'hang': pose = POSE.hang; this.rig.tumble = Math.PI; if (!pd && !hid && d < 4.2) { this.go('drop'); FX.ring(this.x, this.z, 1.9, .5); G.snd.play('growl', .8); this.dx = p.x; this.dz = p.z; } break;
      case 'drop': { pose = this.t < .35 ? POSE.hang : POSE.guard; const f = clamp(this.t / .5, 0, 1); this.hop = 6 * (1 - f * f); this.rig.tumble = Math.PI * (1 - f); if (f >= 1) { this.rig.tumble = 0; this.hop = 0; this.ghost = false; if (d < 1.9) p.hurt(20 * this.dm, this, { heavy: 1 }); FX.emit(this.x, this.y + .2, this.z, 20, { v: 4, up: 3 }); G.snd.play('hit'); this.go('chase'); this.cd = .6; } break; }
      case 'sleep': if (!pd && !hid && (d < 5.2 || (d < 9 && p.running))) this.wake(); break;
      case 'idle': if (!pd && !hid && d < (!G.dun && W.region(this.x, this.z).k === 'slate' ? 30 : 19) && (d < 8 || Math.abs(angDiff(this.yaw, to)) < 1.25)) this.wake(); if (sp(G.time * .3 + this.home.x) > .5) turn = angDiff(this.yaw, this.yaw + sp(this.home.z + G.time * .1)) * .3; break;
      case 'chase': {
        if (pd) { this.go('home'); break; } if (hid) { this.cd = Math.max(this.cd, .7); turn = Math.sin(G.time * 2 + this.home.x) * 2; break; } if (!this.d.boss && !this.quest && !G.dun && dist2(this.x, this.z, this.home.x, this.home.z) > 48 && d > 10) { this.go('home'); break; }
        turn = angDiff(this.yaw, to) * (D.shield ? 2.6 : 7); const at = D.boss ? !(G.boss && G.boss.list.length > 1 && G.enemies.some(e => e !== this && e.alive && e.d.boss && e.st === 'atk' && e.t < e.w + .4)) : G.attackers < G.maxAtk; if (this.cd <= 0 && at) { const a = this.pick(d); if (a) { this.start(a); break; } }
        const keep = D.keep || (at || this.cd > .6 ? (this.cd > 0 ? 3.4 * Math.max(1, this.s * .8) : 1.4) : 4.8); let v = D.sp * (this.haste || 1); const run = d > 9 ? 1.45 : 1; let mv = d > keep + .5 ? 1 : d < keep - 1 ? -.55 : 0; const st = d < keep + 3 && this.cd > 0 || !at ? this.strafe * .5 : 0; if (Math.random() < dt * .3) this.strafe *= -1; const s = Math.sin(this.yaw), c = Math.cos(this.yaw); vx = (s * mv * run + c * st) * v; vz = (c * mv * run - s * st) * v; break;
      }
      case 'home': { const h = Math.atan2(this.home.x - this.x, this.home.z - this.z), k = dist2(this.x, this.z, this.home.x, this.home.z); turn = angDiff(this.yaw, h) * 5; if (k < 1.5) { this.go('idle'); this.hp = this.maxHp; } else { vx = Math.sin(h) * D.sp; vz = Math.cos(h) * D.sp; } if (!pd && d < 8 && k < 40) this.go('chase'); break; }
      case 'atk': {
        const a = this.atk, w = this.w, t = this.t; if (this.rig) [pose, rate] = attackPose(a.an === 'leap' ? 'over' : a.an, w, a.a, this.rc, t, POSE.guard); if (t < w * .8) turn = angDiff(this.yaw, to) * (D.boss ? 7 : 5.5);
        if (t > w - .24 && !this.warned) { this.warned = true; if (!a.p) { this.mat.uniforms.uFlash.value = .5; if (D.boss || a.heavy) G.snd.play('warn'); } }
        if (t > w - (a.leap ? .1 : .08) && t < w + a.a) { const k = a.leap ? clamp(d / 6, .3, 1.15) : 1; vx = Math.sin(this.yaw) * a.lunge * k; vz = Math.cos(this.yaw) * a.lunge * k; if (d < this.r + .9) vx = vz = 0; }
        if (a.leap) { const L = w > .5 && D.boss ? .55 : .1, f = clamp((t - w + L) / (a.a + L), 0, 1); this.hop = Math.sin(f * Math.PI) * a.leap; if (D.boss && t > w - L && t < w) { vx = Math.sin(this.yaw) * Math.min(a.lunge, Math.max(0, d - 1.8) / .45); vz = Math.cos(this.yaw) * Math.min(a.lunge, Math.max(0, d - 1.8) / .45); } }
        this.spin = a.an === 'spin' ? clamp((t - w) / a.a, 0, 1) * TAU : 0;
        if (t >= w && !this.did) { this.did = true; if (a.rng) G.snd.play('swing', this.s * 1.1); this.special(a); }
        if (t >= w && t < w + a.a && a.rng && !this.hitP) { const rr = a.rng * (this.elite ? 1.15 : 1), dd = d - p.r; if (dd < rr && this.hop < 1.4 && Math.abs(angDiff(this.yaw, to)) < a.arc / 2 + .15) { if (a.grab) { if (!p.iframe() && !(p.iron > 0) && p.st !== 'held') { this.hitP = true; p.go('held'); p.holder = this; p.brk = 0; p.tick = .15; p.buf = null; this.hd = a.d * this.dm * .3; this.t = w + a.a - .01; this.rc = 2.6; G.shake(.4); G.snd.play('break'); G.ui.sub(I.touch ? 'It has you. Tap Strike to break loose.' : 'It has you. Mash attack to break loose.'); } } else { const r = p.hurt(a.d * this.dm, this, { parry: a.p, heavy: a.heavy, block: 1 }); if (r !== 'miss') this.hitP = true; if (r === 'parry') { this.po = 0; this.broken(D.boss ? 2.2 : 2.4); this.hop = 0; break; } } } }
        if (t > w + a.a + this.rc * (a.then ? .25 : 1)) { this.hop = 0; this.spin = 0; if (a.then && Math.random() < a.then[1] && d < 7) { this.start(D.atk[a.then[0]]); } else if (t > w + a.a + this.rc) { this.go('chase'); this.cd = (D.boss ? .35 : .8) + Math.random() * (D.boss ? .9 : 1.5); if (this.haste) this.cd *= .6; } } break;
      }
      case 'stagger': pose = POSE.hurt; rate = 18; if (this.t > (this.stl || .55)) { this.stl = 0; this.go('chase'); this.cd = .25; } vx = (this.kx || 0) * Math.max(0, 1 - this.t * 4); vz = (this.kz || 0) * Math.max(0, 1 - this.t * 4); break;
      case 'broken': pose = POSE.broken; rate = 10; if (this.t > this.bl) { this.po = this.maxPo; this.critted = false; this.go('chase'); this.cd = .3; } break;
      case 'dead': pose = POSE.dead; rate = 7; this.mat.uniforms.uFade.value = clamp((this.t - .35) / 1.2, 0, 1); if (this.t > 1.7) this.gone = true; break;
    }
    if (this.held > 0) vx = vz = turn = 0; this.yaw += clamp(turn, -7, 7) * dt; const k = 1 - Math.exp(-10 * dt); this.vx = lerp(this.vx, vx, this.st === 'atk' ? Math.min(1, k * 3) : k); this.vz = lerp(this.vz, vz, this.st === 'atk' ? Math.min(1, k * 3) : k);
    if (this.alive) { this.x += this.vx * dt; this.z += this.vz * dt; if (Math.abs(this.vx) + Math.abs(this.vz) > .05) W.collide(this, this.r); for (const e of G.enemies) if (e !== this && e.alive) { const m = this.r + e.r, q = dist2(e.x, e.z, this.x, this.z); if (q < m && q > .01) { this.x += (this.x - e.x) / q * (m - q) * .5; this.z += (this.z - e.z) / q * (m - q) * .5; } } }
    if (G.boss && this.d.boss) { const b = G.boss, q = dist2(b.x, b.z, this.x, this.z); const R = (b.r || 21) - 1; if (q > R) { this.x = b.x + (this.x - b.x) / q * R; this.z = b.z + (this.z - b.z) / q * R; } }
    this.y = lerp(this.y, W.h(this.x, this.z), Math.min(1, dt * 14)); this.place(); const v = Math.hypot(this.vx, this.vz);
    if (this.rig) { this.rig.ph += dt * (2 + v * 1.7 / this.s); if (v > .3 && ['chase', 'home'].includes(this.st)) pose = gait(pose, this.rig.ph, clamp(v / 3, .3, 1), v > 5); else if (this.st === 'chase' || this.st === 'idle') pose = { ...pose, hy: (pose.hy || 0) + sp(G.time * 2 + this.home.x) * .02 }; this.rig.pose(pose, dt, rate); }
    else { const f = this.h.f, w = this.st === 'atk' && this.t < this.w; this.hph = (this.hph || 0) + dt * v * 4; f.forEach(([b, t], i) => { const c = this.st === 'sleep' ? 1 : this.st === 'dead' ? 1.3 : w ? .1 : .65 + sp(this.hph + i * 1.5) * .35 * clamp(v, 0, 1); b.rotation.x = lerp(b.rotation.x, c * .75, .3); t.rotation.x = lerp(t.rotation.x, c, .3); }); this.h.rotation.x = lerp(this.h.rotation.x, w ? Math.PI / 2 - 1 : this.st === 'broken' || this.st === 'dead' ? Math.PI / 2 + 2.6 : Math.PI / 2 - .3, .2); this.h.position.y = .55 * this.s; }
    this.mat.uniforms.uFlash.value *= Math.exp(-dt * 10);
  }
  special(a) {
    const p = G.player, y = this.y + 1.6 * this.s, D = a.d * this.dm;
    if (a.proj) { const l = p.st === 'free' ? .35 : 0, tx = p.x + p.vx * l, tz = p.z + p.vz * l; for (let i = 0; i < a.proj; i++) { const o = (i - (a.proj - 1) / 2) * .2, c = Math.cos(o), s = Math.sin(o), dx = tx - this.x, dz = tz - this.z; G.shoot(this.x + Math.sin(this.yaw) * .5, y, this.z + Math.cos(this.yaw) * .5, this.x + dx * c - dz * s, p.y + 1, this.z + dx * s + dz * c, 14, D); } G.snd.play('spit'); }
    if (a.boom) { this.boomed = 1; G.haz.push({ x: this.x, z: this.z, r: 3.5, t: 0, dmg: D, grab: 0, any: 1, by: this }); this.die(); return; }
    if (a.haz) { const q = 2.2 * this.s, x = this.x + Math.sin(this.yaw) * q * .8, z = this.z + Math.cos(this.yaw) * q * .8; FX.emit(x, this.y + .2, z, 30, { r: 2, v: 4, up: 4 }); G.shake(.5, x, z); G.snd.play('slam'); if (!this.hitP && dist2(p.x, p.z, x, z) < a.haz && a.leap) { p.hurt(D * .8, this, { heavy: 1 }); this.hitP = true; } }
    if (a.wave) for (let i = 1; i < 8; i++) for (const o of this.phase > 1 ? [-.42, 0, .42] : [0]) G.hazard(this.x + Math.sin(this.yaw + o) * (1.5 + i * 2.3), this.z + Math.cos(this.yaw + o) * (1.5 + i * 2.3), 1.35, .3 + i * .11, D);
    if (a.rain) for (let i = 0; i < a.rain; i++) { const r = i ? 2 + Math.random() * 7 : 0, q = Math.random() * TAU; G.hazard(p.x + Math.cos(q) * r, p.z + Math.sin(q) * r, 2, .9 + i * .17, D); }
  }
  broken(t) { this.go('broken'); this.bl = t; this.critted = false; this.spin = 0; this.hop = 0; FX.emit(this.x, this.y + 1.4 * this.s, this.z, 20, { v: 5, c: [1, .9, .6] }); G.snd.play('break'); }
  hurt(d, po, from, mult = 1, crit) {
    if (!this.alive || this.ghost) return; if (this.d.shield && this.awake && !crit && from && !['broken', 'stagger', 'dead'].includes(this.st) && !(this.st === 'atk' && this.did) && Math.abs(angDiff(this.yaw, Math.atan2(from.x - this.x, from.z - this.z))) < 1.15) { d *= .15; if (po < 40) po *= .3; G.snd.play('block'); FX.emit(this.x + Math.sin(this.yaw) * .7, this.y + 1.2, this.z + Math.cos(this.yaw) * .7, 8, { v: 4, c: [1, .9, .7] }); } if (!this.awake) { this.wake(); if (!crit) d *= 1.25; } d *= mult; this.hp -= d; this.show = G.time; this.dn = (G.time - (this.dt || 0) < 1.6 ? this.dn : 0) + d; this.dt = G.time; this.mat.uniforms.uFlash.value = crit ? 1 : .75; this.pw = 3.5;
    if (crit === 'dot') crit = false; if (crit) { this.critted = true; this.bl = this.t + .9; }
    if (this.hp <= 0) return this.die(); if (this.d.boss && this.type === 'waver' && this.phase === 1 && this.hp < this.maxHp * .5) { this.phase = 2; this.haste = 1.15; this.mat.uniforms.uGlow.value = 1.5; G.ui.sub('“I have been doing this a very long time.”'); G.snd.play('boss'); G.haz.push({ x: this.x, z: this.z, r: 5.5, t: .7, dmg: 20 * this.dm }); FX.ring(this.x, this.z, 5.5, .7); }
    if (this.st === 'broken' || crit) return; this.po -= po; if (this.po <= 0) { if (this.d.boss || this.d.po > 50) return this.broken(2.6); this.po = this.maxPo; this.hop = 0; this.spin = 0; const a = Math.atan2(this.x - from.x, this.z - from.z); this.kx = Math.sin(a) * 6; this.kz = Math.cos(a) * 6; this.go('stagger'); }
  }
  die() { this.alive = false; this.hp = 0; this.hop = 0; this.spin = 0; this.go('dead'); FX.emit(this.x, this.y + 1, this.z, 26, { r: .8, v: 2, up: 2, g: 1, l: 1.4, to: G.player }); G.snd.play('growl', 1.6); if (this.d.back && !this.d.boss && !this.boomed) { G.haz.push({ x: this.x, z: this.z, r: 2.6, t: .45, dmg: 22 * this.dm, grab: 0, any: 1, by: this }); FX.ring(this.x, this.z, 2.6, .45); } G.after(() => G.snd.play('ember'), 350); G.onKill(this); }
  remove() { G.scene.remove(this.g); this.mat.dispose(); this.gone = true; }
}
G.Enemy = Enemy;

// ---------- a Holder: a great tree with one hand on the moon and two for you ----------
class Holder {
  constructor(x, z, o) {
    Object.assign(this, { x, z, y: W.h(x, z), s: 3, alive: true, st: 'sleep', cd: 2.2, t: 0, phase: 1, kind: o.kind, name: o.name, last: '' }); const T = o.tier; this.maxHp = this.hp = o.hp * (1 + (T - 1) * .22); this.dm = 1 + (T - 1) * .13; this.maxPo = this.po = 170;
    this.mat = G.mat({}); this.hmat = G.mat({ glow: 1.35 }); this.hmat.uniforms.uFade = this.mat.uniforms.uFade; this.hmat.uniforms.uFlash = this.mat.uniforms.uFlash; this.g = new THREE.Group(); this.g.position.set(x, this.y, z); this.g.add(new THREE.Mesh(W.geo.big, this.mat)); G.scene.add(this.g);
    this.heads = []; const n = o.kind === 'choir' ? 9 : 5; for (let i = 0; i < n; i++) { const a = i / n * TAU, hg = RG['bh' + i % 3] ||= (() => { const g = new Geo(); addHead(g, G.xf(0, 0, 0), 1, ['eyes', 'mouth', 'three'][i % 3], false); return g.done(); })(), m = new THREE.Mesh(hg, this.mat), h = 2.6 + (i * 1.7) % 4.6; m.position.set(Math.sin(a) * 3, h, Math.cos(a) * 3); m.rotation.y = a; m.scale.setScalar(1.15 + (i % 2) * .3); this.g.add(m); this.heads.push({ m, a, h }); }
    const seg = RG.seg ||= new Geo().tube([V(0, 0, 0), V(0, .33, 0), V(0, .66, 0), V(0, 1, 0)], f => .62, f => .2 + .7 * Math.exp(-((f / .16) ** 2)), 9, .05).done();
    this.hands = [-1, 1].map(sd => { const h = W.handParts(this.hmat, 2.7), a = new THREE.Mesh(seg, this.hmat), b = new THREE.Mesh(seg, this.hmat); G.scene.add(h, a, b); const q = { sd, h, a, b, st: 'rest', t: 0, p: V(x + sd * 7, this.y + 9, z), owner: this }; q.tg = { owner: this, hand: 1, mult: 1.25, r: 1.5, y: this.y, get x() { return q.p.x; }, get z() { return q.p.z; }, on: () => this.alive && q.st === 'stuck' }; return q; });
    this.tg = { owner: this, x, z, y: this.y + 1, r: 3.3, mult: 1, on: () => this.alive }; this.col = { x, z, r: 3.1 };
  }
  get awake() { return this.st !== 'sleep'; } get d() { return { boss: 1 }; }
  wake() { this.st = 'fight'; }
  critable() { return this.st === 'broken' && !this.critted; }
  handTarget(q, dt) {
    const p = G.player, a = Math.atan2(p.x - this.x, p.z - this.z), H = q.p, base = this.y; q.t += dt; let tx, ty, tz, k = 3, curl = .3 + sp(G.time * 1.4 + q.sd) * .15, face = 0; const fast = this.phase > 1 ? 1.25 : 1;
    switch (q.st) {
      case 'rest': { const b = a + q.sd * 1.15; tx = this.x + Math.sin(b) * 8; tz = this.z + Math.cos(b) * 8; ty = base + 8.5 + sp(G.time * 1.1 + q.sd * 2); break; }
      case 'wind': tx = q.tx; tz = q.tz; ty = base + 8.5; k = 7; curl = .05; face = Math.PI; if (q.t < q.w * .55) { q.tx = lerp(q.tx, p.x, dt * 6); q.tz = lerp(q.tz, p.z, dt * 6); } else if (!q.ring) { q.ring = 1; FX.ring(q.tx, q.tz, 2.7, q.w * .45 + .1); } if (q.t > q.w) { q.st = 'drop'; q.t = 0; } break;
      case 'drop': tx = q.tx; tz = q.tz; ty = base + 1.5; k = 34; face = Math.PI; curl = .1; if (q.t > .1 && !q.hit) { q.hit = 1; G.snd.play('slam'); G.shake(.7, tx, tz); FX.emit(tx, base + .3, tz, 40, { r: 2.6, v: 5, up: 4, g: 10 }); if (dist2(p.x, p.z, tx, tz) < 2.8) p.hurt(34 * this.dm, { x: this.x, z: this.z }, { heavy: 1 }); if (this.phase > 1) for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; G.hazard(tx + Math.cos(b) * 4.4, tz + Math.sin(b) * 4.4, 1.3, .55, 20 * this.dm); } } if (q.t > .2) { q.st = 'stuck'; q.t = 0; } break;
      case 'stuck': tx = q.tx; tz = q.tz; ty = base + 1.5; k = 20; face = Math.PI; curl = .5 + sp(G.time * 14) * .06; if (q.t > 1.9 / fast) { q.st = 'rest'; q.t = 0; } break;
      case 'swind': { const b = q.a0; tx = this.x + Math.sin(b) * q.rd; tz = this.z + Math.cos(b) * q.rd; ty = base + 1.5; k = 6; curl = .6; if (q.t > q.w) { q.st = 'sweep'; q.t = 0; q.hit = 0; G.snd.play('swing', 3); } break; }
      case 'sweep': { const T = .72 / fast, f = clamp(q.t / T, 0, 1), b = q.a0 - q.sd * 2.7 * f; tx = this.x + Math.sin(b) * q.rd; tz = this.z + Math.cos(b) * q.rd; ty = base + 1.2; k = 40; curl = .8; FX.emit(H.x, base + .2, H.z, 2, { v: 2, up: 3 }); if (!q.hit && dist2(H.x, H.z, p.x, p.z) < 2.3) { const r = p.hurt(30 * this.dm, H, { heavy: 1 }); if (r !== 'miss') q.hit = 1; } if (f >= 1) { q.st = 'rest'; q.t = 0; } break; }
    }
    const e = 1 - Math.exp(-k * dt); H.x = lerp(H.x, tx, e); H.y = lerp(H.y, ty, e); H.z = lerp(H.z, tz, e); q.fc = lerp(q.fc || 0, face, 1 - Math.exp(-9 * dt)); q.cl = lerp(q.cl || 0, curl, 1 - Math.exp(-10 * dt));
    const S = V(this.x + Math.sin(a + q.sd * 1.3) * 2.2, base + 9.4, this.z + Math.cos(a + q.sd * 1.3) * 2.2), E = S.clone().lerp(H, .5); E.y += 2.6 + Math.max(0, 5 - S.distanceTo(H)) * .4; const o = H.clone().sub(V(this.x, H.y, this.z)).normalize(); E.addScaledVector(o, 1.2); q.h.position.copy(H); q.h.rotation.set(.55 + q.fc * .68, Math.atan2(o.x, o.z), 0, 'YXZ'); q.h.curl(q.cl); const wrist = V(0, -1.35 * 2.7, 0).applyQuaternion(q.h.quaternion).add(H); const link = (m, A, B) => { const v = B.clone().sub(A), l = v.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(V(0, 1, 0), v.divideScalar(l)); m.scale.set(1.15, l, 1.15); }; link(q.a, S, E); link(q.b, E, wrist);
  }
  slam(q, w) { q.st = 'wind'; q.t = 0; q.w = w; q.tx = G.player.x; q.tz = G.player.z; q.hit = 0; q.ring = 0; G.snd.play('growl', 2.5); }
  update(dt) {
    const p = G.player; this.t += dt; const u = this.mat.uniforms; u.uFlash.value *= Math.exp(-dt * 9);
    if (this.st === 'dead') { u.uFade.value = clamp((this.t - .8) / 3, 0, 1); this.g.position.y = this.y - this.t * .6; for (const q of this.hands) { q.p.y -= dt * 2; q.h.position.y -= dt * 2; } if (Math.random() < dt * 40) FX.emit(this.x, this.y + Math.random() * 12, this.z, 2, { r: 5, v: 2, g: -.5, l: 1.6 }); if (this.t > 4) this.gone = true; return; }
    for (const q of this.hands) this.handTarget(q, dt); for (const h of this.heads) { const a = Math.atan2(p.x - this.x, p.z - this.z), d = clamp(angDiff(h.a, a), -.6, .6); h.m.rotation.y = lerp(h.m.rotation.y, h.a + d, dt * 3); h.m.rotation.x = .25 + sp(G.time * 2 + h.a) * .08; } this.g.rotation.z = sp(G.time * .8) * .012;
    if (this.st === 'broken') { u.uGlow.value = .5; if (this.t > this.bl) { this.st = 'fight'; this.po = this.maxPo; this.cd = .8; u.uGlow.value = this.phase > 1 ? 1.35 : 1; } return; } if (this.st !== 'fight' || p.st === 'dead') return; if (this.po < this.maxPo) this.po += dt * 4; this.cd -= dt; if (this.cd > 0) return;
    const d = dist2(p.x, p.z, this.x, this.z), fr = this.hands.filter(h => h.st === 'rest'), ch = this.kind === 'choir', o = []; if (fr.length) { o.push(['slam', 3]); if (d > 5) o.push(['sweep', 2.2]); } if (d < 7.5) o.push(['pulse', 3]); o.push(['roots', ch ? 2 : 1.5]); if (ch) { o.push(['fan', 3], ['ring', 2]); } if (this.phase > 1 && G.enemies.filter(e => e.alive).length < 2) o.push(['call', 1]); if (this.phase > 1 && fr.length > 1) o.push(['clap', 2]);
    const oo = o.filter(k => k[0] !== this.last || o.length === 1); let s = oo.reduce((a, b) => a + b[1], 0) * Math.random(), n = oo[0][0]; for (const [k, w] of oo) if ((s -= w) <= 0) { n = k; break; } this.last = n; const D = this.dm, hs = this.phase > 1 ? .8 : 1; this.cd = (1.7 + Math.random() * .7) * hs; const q = fr[Math.random() * fr.length | 0];
    if (n === 'slam') { this.slam(q, 1.15 * hs); if (this.phase > 1 && fr.length > 1) G.after(() => { const o = this.hands.find(h => h !== q); if (this.alive && o.st === 'rest') this.slam(o, 1); }, 650); }
    if (n === 'clap') { this.slam(fr[0], 1.1); G.after(() => this.alive && fr[1].st === 'rest' && this.slam(fr[1], .95), 350); this.cd += .5; }
    if (n === 'sweep') { const a = Math.atan2(p.x - this.x, p.z - this.z); q.st = 'swind'; q.t = 0; q.w = .95 * hs; q.a0 = a + q.sd * 1.35; q.rd = clamp(d, 5.5, 15); G.snd.play('growl', 2); this.cd += .5; }
    if (n === 'pulse') { G.hazard(this.x, this.z, 8.2, 1.15 * hs, 30 * D, { grab: 0 }); G.snd.play('warn'); }
    if (n === 'roots') { const c = this.phase > 1 ? 7 : 5; for (let i = 0; i < c; i++) G.after(() => this.alive && G.hazard(p.x + p.vx * .25, p.z + p.vz * .25, 1.7, .72, 24 * D), i * 330); this.cd += .9; }
    if (n === 'fan') { for (let r = 0; r < (this.phase > 1 ? 3 : 2); r++) G.after(() => { if (!this.alive) return; const a = Math.atan2(p.x - this.x, p.z - this.z); for (let i = -3; i <= 3; i++) { const b = a + i * .17 + r * .08; G.shoot(this.x + Math.sin(b) * 3.8, this.y + 3, this.z + Math.cos(b) * 3.8, this.x + Math.sin(b) * d, p.y + 1, this.z + Math.cos(b) * d, 13, 18 * D, { s: 1.3 }); } G.snd.play('spit'); }, 500 + r * 560); G.snd.play('growl', 1); this.cd += .9; }
    if (n === 'ring') { G.snd.play('warn'); G.after(() => { if (!this.alive) return; for (let i = 0; i < 26; i++) { const b = i / 26 * TAU; G.shoot(this.x + Math.sin(b) * 3.8, this.y + 1.3, this.z + Math.cos(b) * 3.8, this.x + Math.sin(b) * 20, this.y + 1.1, this.z + Math.cos(b) * 20, 9.5, 20 * D, { s: 1.4 }); } G.snd.play('spit'); }, 700); }
    if (n === 'call') { for (let i = 0; i < 3; i++) { const b = Math.random() * TAU, e = new Enemy(i || ch ? 'hand' : 'still', this.x + Math.cos(b) * 13, this.z + Math.sin(b) * 13, { tier: 1.3, quest: 'boss' }); e.wake(true); e.xp = 0; G.enemies.push(e); FX.emit(e.x, e.y, e.z, 20, { up: 4 }); } G.snd.play('growl', 2); }
  }
  hurt(d, po, from, mult = 1, crit) {
    if (!this.alive || !this.awake) return; if (crit === 'dot') crit = false; d *= mult; this.hp -= d; this.show = G.time; this.dn = (G.time - (this.dt || 0) < 1.6 ? this.dn : 0) + d; this.dt = G.time; this.mat.uniforms.uFlash.value = crit ? .8 : .35; if (crit) { this.critted = true; this.bl = this.t + 1; }
    if (this.phase === 1 && this.hp < this.maxHp * .5) { this.phase = 2; this.mat.uniforms.uGlow.value = 1.35; G.snd.play('boss'); G.shake(.8); G.ui.sub('Its fingers loosen on the moon.'); }
    if (this.hp <= 0) { this.alive = false; this.st = 'dead'; this.t = 0; G.snd.play('slam'); G.snd.play('growl', 3); G.onKill(this); return; } if (this.st === 'broken') return; this.po -= po; if (this.po <= 0) { this.st = 'broken'; this.critted = false; this.t = 0; this.bl = 4; G.snd.play('break'); for (const q of this.hands) { q.st = 'rest'; q.t = 0; } }
  }
  remove() { G.scene.remove(this.g); this.hands.forEach(q => G.scene.remove(q.h, q.a, q.b)); this.gone = true; }
}
G.Holder = Holder;
G.targets = () => { const o = []; for (const e of G.enemies) { if (!e.alive || e.ghost) continue; o.push(e.tg); if (e.hands) for (const h of e.hands) if (h.st === 'stuck') o.push(h.tg); } return o; };
