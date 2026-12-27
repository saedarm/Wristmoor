// Builds: three skill trees, destinies unlocked by how you spend points, coats, active skills, and Unheld.
'use strict';
const TREE = G.TREE = { grip: ['Grip', 'Stand still and win.'], sleight: ['Sleight', 'Be somewhere else.'], cinder: ['Cinder', 'Set it alight.'] };
// need = points already in that tree. fx = what each rank adds.
const SK = G.SK = {
  heavy: { tr: 'grip', n: 'Heavy hand', max: 5, need: 0, fx: { melee: .06 } },
  hide: { tr: 'grip', n: 'Thick skin', max: 5, need: 0, fx: { hp: 12, dr: .02 } },
  stomp: { tr: 'grip', n: 'Stomp', max: 3, need: 1, act: 24, t: 'Hit the ground. Hurts and staggers everything around you.' },
  unmoved: { tr: 'grip', n: 'Unmoved', max: 3, need: 3, fx: { block: .14 } },
  drag: { tr: 'grip', n: 'Drag', max: 3, need: 4, act: 18, t: 'Pull your target to you and stagger it.' },
  breaker: { tr: 'grip', n: 'Breaker', max: 3, need: 7, fx: { stance: .16 } },
  iron: { tr: 'grip', n: 'Iron grip', max: 3, need: 9, act: 32, t: 'For a few seconds nothing interrupts you and hits hurt far less.' },
  quick: { tr: 'sleight', n: 'Quick hands', max: 5, need: 0, fx: { spd: .035 } },
  feet: { tr: 'sleight', n: 'Light feet', max: 4, need: 0, fx: { roll: .09, sta: 5 } },
  flense: { tr: 'sleight', n: 'Flense', max: 3, need: 1, act: 18, t: 'Dash straight through your target. It bleeds.' },
  veins: { tr: 'sleight', n: 'Open veins', max: 3, need: 3, fx: { bleed: .12 } },
  snare: { tr: 'sleight', n: 'Snare', max: 3, need: 4, act: 20, t: 'Leave a hand in the ground. It grabs the next thing that walks over it.' },
  chance: { tr: 'sleight', n: 'Opportunist', max: 3, need: 7, fx: { crit: .18 } },
  vanish: { tr: 'sleight', n: 'Vanish', max: 3, need: 9, act: 34, t: 'They lose sight of you. Your next hit does far more.' },
  kindle: { tr: 'cinder', n: 'Kindling', max: 5, need: 0, fx: { skill: .08 } },
  well: { tr: 'cinder', n: 'Deep well', max: 5, need: 0, fx: { will: 9, regen: .4 } },
  bolt: { tr: 'cinder', n: 'Ember bolts', max: 3, need: 1, act: 15, t: 'Three burning bolts that follow your target.' },
  slow: { tr: 'cinder', n: 'Slow burn', max: 3, need: 3, fx: { burn: .25 } },
  ring: { tr: 'cinder', n: 'Ring of fire', max: 3, need: 4, act: 28, t: 'A burst of fire around you that keeps burning.' },
  feed: { tr: 'cinder', n: 'Feedback', max: 3, need: 7, fx: { feed: 1.5 } },
  pyre: { tr: 'cinder', n: 'Pyre', max: 3, need: 9, act: 40, t: 'Call down a column of fire on your target.' }
};
// destiny cards: q = points needed in grip, sleight, cinder. art = crop of the picture (x, y, width)
const DEST = G.DEST = {
  nobody: { n: 'Nobody', q: [0, 0, 0], fx: {}, art: [570, 960, 170] },
  fist: { n: 'The Fist', q: [5, 0, 0], fx: { melee: .1, hp: 15 }, art: [120, 80, 260] },
  vise: { n: 'The Vise', q: [12, 0, 0], fx: { melee: .16, hp: 35, block: .2 }, art: [660, 40, 300] },
  holder: { n: 'The One Who Holds', q: [20, 0, 0], fx: { melee: .24, hp: 60, dr: .08, armor: 1 }, art: [700, 60, 380] },
  pocket: { n: 'The Pickpocket', q: [0, 5, 0], fx: { crit: .15, roll: .1 }, art: [0, 690, 130] },
  thinman: { n: 'The Thin Man', q: [0, 12, 0], fx: { crit: .25, spd: .06, bleed: .1 }, art: [700, 675, 150] },
  nowhere: { n: 'Nobody Behind You', q: [0, 20, 0], fx: { crit: .4, spd: .1, bleed: .18, roll: .2 }, art: [560, 620, 330] },
  match: { n: 'The Match', q: [0, 0, 5], fx: { skill: .12, will: 12 }, art: [600, 750, 150] },
  lantern: { n: 'The Lantern', q: [0, 0, 12], fx: { skill: .22, will: 25, burn: .25 }, art: [230, 40, 260] },
  burning: { n: 'The Burning Man', q: [0, 0, 20], fx: { skill: .35, will: 45, burn: .5, blink: 1 }, art: [260, 770, 160] },
  poacher: { n: 'The Poacher', q: [4, 4, 0], fx: { melee: .1, bleed: .12 }, art: [230, 640, 120] },
  hangman: { n: 'The Hangman', q: [9, 9, 0], fx: { melee: .16, crit: .2, bleed: .15, leech: .02 }, art: [150, 420, 150] },
  smith: { n: 'The Smith', q: [4, 0, 4], fx: { melee: .08, skill: .08, dr: .04 }, art: [280, 440, 230] },
  furnace: { n: 'The Furnace', q: [9, 0, 9], fx: { melee: .14, skill: .15, dr: .08, back: .3 }, art: [820, 350, 140] },
  moth: { n: 'The Moth', q: [0, 4, 4], fx: { skill: .1, roll: .12, feed: 1 }, art: [430, 660, 130] },
  wisp: { n: 'The Wisp', q: [0, 9, 9], fx: { skill: .18, crit: .15, will: 20, blink: 1 }, art: [500, 500, 240] },
  open: { n: 'The Open Hand', q: [3, 3, 3], fx: { melee: .06, skill: .06, crit: .06, hp: 15, embers: .1 }, art: [510, 350, 200] },
  many: { n: 'The Many-Handed', q: [7, 7, 7], fx: { melee: .12, skill: .12, crit: .12, hp: 30, will: 15, embers: .2 }, art: [0, 0, 1080] }
};
// coats: wt 0 light, 1 medium, 2 heavy. Weight changes the roll.
const COAT = G.COAT = {
  flight: { n: 'Flight Suit', wt: 0, fx: {}, t: 'What you came down in.' },
  moth: { n: 'Moth Coat', wt: 0, fx: { roll: .12, spd: .03, dr: .03 }, t: 'Light, and always a little warm.' },
  ash: { n: 'Ash Shroud', wt: 0, fx: { will: 25, skill: .1, dr: .02 }, t: 'It used to be somebody.' },
  thorn: { n: 'Thorn Mail', wt: 1, fx: { dr: .12, back: .35 }, t: 'Hitting you is a mistake.' },
  hunter: { n: "Hanger's Hide", wt: 1, fx: { dr: .1, crit: .15, bleed: .08 }, t: 'Cut from something that dropped on someone.' },
  bark: { n: 'Bark Plate', wt: 2, fx: { dr: .22, hp: 25 }, t: 'Slow to put on, slow to move in, slow to die in.' },
  slate: { n: 'Slate Mantle', wt: 2, fx: { dr: .16, stance: .2, melee: .06, armor: 1 }, t: 'Heavy attacks no longer stop when you are hit.' }
};
const WT = ['Light, full roll', 'Medium, shorter roll', 'Heavy, slow roll'];
const FXN = { melee: ['weapon damage', 1], skill: ['skill damage', 1], hp: ['health', 0], sta: ['stamina', 0], will: ['will', 0], dr: ['less damage taken', 1], crit: ['riposte and backstab damage', 1], spd: ['attack speed', 1], bleed: ['chance to cause bleeding', 1], burn: ['burn damage', 1], stance: ['stance damage', 1], block: ['cheaper blocking', 1], roll: ['cheaper rolls', 1], feed: ['will per hit', 0], regen: ['will per second', 0], leech: ['of damage dealt comes back as health', 1], embers: ['embers', 1], back: ['of damage taken is returned', 1] };
G.fxText = (fx, k = 1) => Object.entries(fx).map(([a, v]) => a === 'blink' ? 'Your roll becomes a short jump through space' : a === 'armor' ? 'Heavy attacks can\'t be interrupted' : `${FXN[a][1] ? Math.round(v * k * 100) + '%' : '+' + +(v * k).toFixed(1)} ${FXN[a][0]}`).join(', ');

const B = G.build = {
  spent(s = G.save) { const o = { grip: 0, sleight: 0, cinder: 0 }; for (const k in s.sk) if (SK[k]) o[SK[k].tr] += s.sk[k]; return o; },
  left(s = G.save) { const p = this.spent(s); return s.lvl + s.bones - p.grip - p.sleight - p.cinder; },
  can(k) { const s = G.save, d = SK[k]; return this.left() > 0 && (s.sk[k] || 0) < d.max && this.spent()[d.tr] >= d.need; },
  open(id) { const p = this.spent(), q = DEST[id].q; return p.grip >= q[0] && p.sleight >= q[1] && p.cinder >= q[2]; },
  calc() { // add up everything the player has on
    const M = { melee: 0, skill: 0, hp: 0, sta: 0, will: 0, dr: 0, crit: 0, spd: 0, bleed: 0, burn: 0, stance: 0, block: 0, roll: 0, feed: 0, regen: 0, leech: 0, embers: 0, back: 0, armor: 0, blink: 0 }, s = G.save, add = (fx, k) => { for (const a in fx) M[a] += fx[a] * k; };
    for (const k in s.sk) if (SK[k]?.fx) add(SK[k].fx, s.sk[k]); if (!DEST[s.dest] || !this.open(s.dest)) s.dest = 'nobody'; add(DEST[s.dest].fx, 1); const co = COAT[G.it(s.coat)?.k || 'flight']; add(co.fx, 1); add(G.people().fx, 1); let hv = 0; for (const t of 'hgfk') { const q = G.gear(t); if (q) { add(q.fx, 1); hv += q.wt; } } for (const i of G.worn()) add(i.af, 1); const sc = G.setCount(); for (const k in sc) { if (sc[k] >= 2) add(SETS[k].two, 1); if (sc[k] >= 3) add(SETS[k].three, 1); } M.dr = Math.min(.55, M.dr); M.roll = Math.min(.6, M.roll); M.block = Math.min(.7, M.block); M.wt = Math.min(2, co.wt + (hv >= 3 ? 1 : 0)); M.pts = this.spent(); for (const k in s.buffs) for (const a in s.buffs[k].fx) M[a] += s.buffs[k].fx[a]; const B0 = s.boons || {}; M.melee += (B0.seeds || 0) * .08; M.skill += (B0.seeds || 0) * .08; M.hp -= (B0.seeds || 0) * 10; M.dr = Math.min(.6, M.dr + (B0.styx || 0) * .06); G.M = M; if (G.player) { G.dressUp(); G.player.hp = Math.min(G.player.hp, G.player.maxHp); } return M;
  },
  learn(k) { const s = G.save; if (!this.can(k)) return false; const was = Object.keys(DEST).filter(d => this.open(d)); s.sk[k] = (s.sk[k] || 0) + 1; if (SK[k].tr === 'cinder') { const n = this.spent().cinder; if ([2, 4, 7, 10, 14].includes(n)) G.after(() => G.tome(), 200); } if (SK[k].act && !s.slots.includes(k)) { const i = s.slots.indexOf(null); if (i >= 0) s.slots[i] = k; } this.calc(); const now = Object.keys(DEST).find(d => this.open(d) && !was.includes(d)); if (now) { if (s.dest === 'nobody' || was.length === 1) { s.dest = now; this.calc(); } G.ui.toast(`New destiny: ${DEST[now].n}`); G.snd.play('quest'); } return true; },
  forgetCost: () => G.save.stat.forgot ? Math.round(40 + G.save.lvl * 14) : 0, // the first time is free
  forget() { const s = G.save; s.sk = {}; s.stat.forgot = (s.stat.forgot || 0) + 1; s.slots = s.slots.map(k => k && k.startsWith('sp:') ? k : null); s.dest = 'nobody'; this.calc(); },
  convert(s) { // saves from v1 had life, breath and might
    if (s.st) { s.lvl = s.st.life + s.st.breath + s.st.might; delete s.st; } if (s.lvl === undefined) s.lvl = 0; G.convertItems(s); if (s.weapon === s.off || !s.off) s.off = s.items.find(i => i.t === 'w' && i.id !== s.weapon)?.id || null; if (s.tut === undefined) s.tut = 9; if (!s.home) { s.home = []; for (const n of Object.values(s.npc)) if (n.n) s.home.push({ n: n.n, role: ORDER.find(q => !s.home.some(h => h.role === q)) || '' }); } return s;
  }
};

// ---------- active skills ----------
G.aoe = (x, z, r, d, po, o = {}) => { for (const t of G.targets()) if (dist2(t.x, t.z, x, z) < r + t.r) { t.owner.hurt(d, po, { x, z }, t.mult); if (o.burn) G.dot(t.owner, 'burn', d * .5, 4); if (o.bleed) G.dot(t.owner, 'bleed', d * .5, 5); if (o.hold && !t.owner.d.boss) { t.owner.go('stagger'); t.owner.stl = o.hold; t.owner.kx = t.owner.kz = 0; } } };
G.dot = (e, k, total, sec) => { if (!e.alive) return; const n = total * (k === 'burn' ? (1 + G.M.burn) * (G.dun ? 1 : G.sky.w === 'rain' ? .65 : G.sky.w === 'ash' ? 1.2 : 1) : 1) / sec; e.dots = e.dots || {}; const o = e.dots[k]; e.dots[k] = { d: Math.max(n, o ? o.d : 0), t: sec }; };
G.dots = dt => { for (const e of G.enemies) if (e.dots && e.alive) { let d = 0; for (const k in e.dots) { const o = e.dots[k]; o.t -= dt; d += o.d * dt; if (o.t <= 0) delete e.dots[k]; else if (Math.random() < dt * 9) FX.emit(e.x, e.y + 1.1 * (e.s || 1), e.z, 1, k === 'burn' ? { v: .7, up: 1.6, g: -1, l: .8, r: .7, s: .09 } : { v: .5, up: 0, g: 9, l: .6, c: [.6, .03, .02], s: .08 }); } if (d) { e.show = e.dt = G.time; e.dn = (e.dn || 0) + d; if (e.hp - d <= 0) e.hurt(d + 1, 0, G.player, 1, 'dot'); else e.hp -= d; } } };
const rank = k => G.save.sk[k] || 0, up = (k, a) => 1 + a * (rank(k) - 1);
const spell = m => (24 + G.save.lvl * 1.5 + (G.held()?.up || 0) * 2.5) * m * (1 + G.M.skill + G.M.pts.cinder * .015);
const foe = (p, far) => p.lockT || G.targets().filter(t => dist2(t.x, t.z, p.x, p.z) < far && Math.abs(angDiff(G.cam.yaw, Math.atan2(t.x - p.x, t.z - p.z))) < 1).sort((a, b) => dist2(a.x, a.z, p.x, p.z) - dist2(b.x, b.z, p.x, p.z))[0];
// an = body animation, w/r = wind-up and recovery seconds, go = the effect
const ACT = G.ACT = {
  stomp: { an: 'over', w: .34, r: .4, go(p) { const r = 4 + rank('stomp') * .5; G.aoe(p.x, p.z, r, p.dmg() * 1.5 * up('stomp', .25), 50 * (1 + G.M.stance)); FX.emit(p.x, p.y + .2, p.z, 46, { r: 3, v: 6, up: 4 }); FX.ring(p.x, p.z, r, .25); G.shake(.6); G.snd.play('slam'); } },
  drag: { an: 'cast', w: .2, r: .35, go(p) { const t = foe(p, 17); if (!t) return; const e = t.owner, a = Math.atan2(t.x - p.x, t.z - p.z); for (let i = 1; i < 9; i++) FX.emit(lerp(p.x, t.x, i / 9), p.y + 1.2, lerp(p.z, t.z, i / 9), 3, { v: .5 }); FX.grab(t.x, t.z, 1); e.hurt(p.dmg() * .7 * up('drag', .3), 45, p); if (!e.d.boss && e.alive) { e.x = p.x + Math.sin(a) * 1.7; e.z = p.z + Math.cos(a) * 1.7; e.go('stagger'); e.stl = .9 + rank('drag') * .25; e.kx = e.kz = 0; e.atk = null; } G.snd.play('spit'); G.shake(.2); } },
  iron: { an: 'cast', w: .22, r: .2, go(p) { p.iron = 5 + rank('iron') * 1.5; G.snd.play('parry'); FX.emit(p.x, p.y + 1, p.z, 40, { v: 3, c: [.8, .9, .9] }); } },
  flense: { an: 'thrust', w: .1, r: .28, dash: 1, go(p) { const t = foe(p, 9), a = t ? Math.atan2(t.x - p.x, t.z - p.z) : p.yaw, D = t ? Math.min(9, dist2(t.x, t.z, p.x, p.z) + t.r + 1.6) : 6; p.yaw = a; const hit = new Set(); for (let d = 0; d < D; d += .4) { const ox = p.x, oz = p.z; p.x += Math.sin(a) * .4; p.z += Math.cos(a) * .4; const cx = p.x, cz = p.z; W.collide(p, p.r); if (Math.hypot(p.x - cx, p.z - cz) > .3) { p.x = ox; p.z = oz; break; } FX.emit(p.x, p.y + 1, p.z, 2, { v: .6, c: [.7, .85, .85] }); for (const k of G.targets()) if (!hit.has(k) && dist2(k.x, k.z, p.x, p.z) < k.r + 1) { hit.add(k); k.owner.hurt(p.dmg() * 1.3 * up('flense', .25), 20, p, k.mult); G.dot(k.owner, 'bleed', p.dmg() * 1.1, 5); } } p.inv = .3; G.snd.play('swing', .7); if (hit.size) { G.snd.play('hit'); G.stop(.05); } } },
  snare: { an: 'over', w: .22, r: .25, go(p) { G.snares = (G.snares || []).slice(-1); G.snares.push({ x: p.x + Math.sin(p.yaw) * 1.4, z: p.z + Math.cos(p.yaw) * 1.4, t: 25 }); G.snd.play('ui'); } },
  vanish: { an: 'cast', w: .16, r: .15, go(p) { p.hidden = 4 + rank('vanish'); p.lockT = null; FX.emit(p.x, p.y + 1, p.z, 50, { r: 1, v: 2, g: 0, l: 1.2, c: [.3, .4, .42], s: .16 }); G.snd.play('roll'); } },
  bolt: { an: 'thrust', w: .2, r: .22, go(p) { const t = foe(p, 26), n = 2 + rank('bolt'); for (let i = 0; i < n; i++) { const a = p.yaw + (i - (n - 1) / 2) * .35; G.shoot(p.x + Math.sin(a) * .6, p.y + 1.4, p.z + Math.cos(a) * .6, p.x + Math.sin(a) * 9, p.y + 1.6, p.z + Math.cos(a) * 9, 15, spell(.55), { mine: 1, home: t, burn: 1, s: .8, t: 2.4 }); } G.snd.play('spit'); } },
  ring: { an: 'cast', w: .3, r: .32, go(p) { const r = 4.4 + rank('ring') * .6; G.aoe(p.x, p.z, r, spell(1.25 * up('ring', .2)), 34, { burn: 1 }); FX.ring(p.x, p.z, r, .3); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; FX.emit(p.x + Math.cos(a) * r * .8, p.y + .4, p.z + Math.sin(a) * r * .8, 2, { v: 1.5, up: 4, g: 3, s: .13 }); } G.shake(.35); G.snd.play('fire'); } },
  pyre: { an: 'cast', w: .36, r: .35, go(p) { const t = foe(p, 24), x = t ? t.x : p.x + Math.sin(p.yaw) * 8, z = t ? t.z : p.z + Math.cos(p.yaw) * 8; G.haz.push({ x, z, r: 3.2 + rank('pyre') * .3, t: .6, dmg: spell(3 * up('pyre', .22)), mine: 1, grab: 0, burn: 1, pillar: 1 }); FX.ring(x, z, 3.4, .6); G.snd.play('warn'); } }
};
G.cast = (p, i) => {
  const s = G.save, k = s.slots[i], Q = G.slot(k); if (!Q) { G.ui.toast('Nothing in that slot yet.'); return false; } const c = G.unheld > 0 ? 0 : Q.c; if (p.will < c) { G.snd.play('no'); G.ui.toast('Not enough will.'); return false; }
  p.will -= c; p.ab = Q.q ? G.spellAct(Q.q) : ACT[k]; p.abDone = false; p.go('skill'); if (p.lockT) p.yaw = Math.atan2(p.lockT.x - p.x, p.lockT.z - p.z); else if (!['stomp', 'iron', 'vanish', 'ring'].includes(k)) { const t = foe(p, 20); p.yaw = t ? Math.atan2(t.x - p.x, t.z - p.z) : G.cam.yaw; } return true;
};
G.snareTick = dt => { if (!G.snares) return; for (const q of G.snares) { q.t -= dt; if (Math.random() < dt * 6) FX.emit(q.x, W.h(q.x, q.z) + .1, q.z, 1, { v: .3, up: .8, g: 0, c: [.7, .85, .85] }); const e = G.targets().find(t => !t.hand && dist2(t.x, t.z, q.x, q.z) < t.r + 1.1); if (e) { q.t = 0; FX.grab(q.x, q.z, 1.3); G.aoe(q.x, q.z, 1.8, G.player.dmg() * 1.2 * up('snare', .3), 40, { hold: 2 + rank('snare') * .5 }); G.snd.play('break'); } } G.snares = G.snares.filter(q => q.t > 0); };
G.fate = n => { const s = G.save; if (G.unheld > 0) return; const was = s.fate; s.fate = Math.min(100, s.fate + n); if (was < 100 && s.fate >= 100) { G.ui.sub(I.touch ? 'The grip on you is slipping. Press Unheld.' : `The grip on you is slipping. Press ${I.pad ? 'Select' : 'T'}.`); G.snd.play('level'); } };
G.release = () => { const s = G.save, p = G.player; if (s.fate < 100 || G.unheld > 0) { G.snd.play('no'); return; } s.fate = 0; G.unheld = 9; p.will = p.maxWill; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * .25); G.ui.title('Unheld', ''); G.snd.play('win'); G.shake(.5); FX.emit(p.x, p.y + 1, p.z, 80, { v: 7, up: 3, c: [1, .85, .45] }); };
