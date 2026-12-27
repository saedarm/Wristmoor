// Loot: random items, sets, one-of-a-kind weapons, things lying on the ground, and each weapon's art.
'use strict';
const RAR = G.RAR = [['Plain', '#b9c1b6', [.6, .68, .64]], ['Marked', '#86c9b8', [.4, .9, .8]], ['Strange', '#f0ab3f', [1, .66, .2]], ['Named', '#ff6347', [1, .3, .16]]];
// bonus: [low, high, word used in the item's name]
const AF = { melee: [.04, .1, 'Heavy'], skill: [.05, .12, 'Kindled'], crit: [.08, .18, 'Spiteful'], spd: [.02, .05, 'Quick'], bleed: [.04, .1, 'Barbed'], burn: [.1, .25, 'Smouldering'], stance: [.08, .16, 'Blunt'], leech: [.005, .015, 'Thirsty'], feed: [.5, 1.2, 'Humming'], hp: [8, 24, 'Stout'], sta: [6, 14, 'Tireless'], will: [6, 16, 'Deep'], dr: [.02, .05, 'Stubborn'], embers: [.05, .12, 'Greedy'], roll: [.05, .1, 'Slippery'], block: [.06, .14, 'Patient'] };
const AFOK = { w: ['melee', 'skill', 'crit', 'spd', 'bleed', 'burn', 'stance', 'leech', 'feed'], c: ['hp', 'sta', 'will', 'dr', 'roll', 'block', 'skill', 'embers'], b: Object.keys(AF) };
const BAND = { bone: 'Bone Band', wire: 'Wire Band', coal: 'Coal Band' };
const SETS = G.SETS = {
  wood: { n: "Woodcutter's", two: { crit: .2 }, three: { bleed: .2, spd: .06 } }, coral: { n: 'Kiln', two: { skill: .15 }, three: { burn: .6, will: 25 } },
  bog: { n: 'Drowned', two: { hp: 35 }, three: { leech: .03, dr: .06 } }, slate: { n: 'Quarry', two: { stance: .25 }, three: { dr: .1, armor: 1, melee: .1 } }
};
// one-of-a-kind weapons. The effect lives in G.unique below
const UNIQ = G.UNIQ = {
  tail: { k: 'spar', n: 'Tail Number', fx: { block: .25, melee: .1 }, t: 'A parry gives back 15% of your health.' }, ninth: { k: 'nails', n: 'The Ninth Nail', fx: { crit: .2, spd: .04 }, t: 'Every ninth hit lands three times as hard.' },
  goodbye: { k: 'thorn', n: 'The Long Goodbye', fx: { bleed: .15, melee: .06 }, t: 'Reaches a metre further than it should.' }, puller: { k: 'sickle', n: 'Moonpuller', fx: { melee: .08, skill: .08 }, t: 'Heavy attacks drag everything nearby towards you.' },
  thumb: { k: 'cleaver', n: "Old Grip's Thumb", fx: { stance: .2, hp: 20 }, t: 'Half again as much damage to bosses.' }, goodnight: { k: 'maul', n: 'Goodnight', fx: { stance: .25, melee: .06 }, t: 'Anything it kills shakes the ground around it.' },
  lastword: { k: 'bow', n: 'The Last Word', fx: { crit: .2, sta: 12 }, t: 'Heavy shots explode.' }, wick: { k: 'candle', n: "Widow's Wick", fx: { skill: .14, feed: 1 }, t: 'Every spark is two sparks.' }, trick: { k: 'rings', n: 'Coin Trick', fx: { spd: .05, skill: .08 }, t: 'Throws one ring more.' }
};
const pickOf = (l, r) => l[r() * l.length | 0];
G.newId = () => 'i' + (G.save.nid = (G.save.nid || 0) + 1);
G.make = (o = {}) => { // roll an item
  const r = o.rnd || Math.random, T = o.tier || 1, q = r() + (T - 1) * .006 + (o.luck || 0); let rar = Math.max(o.min || 0, q > .965 ? 3 : q > .78 ? 2 : q > .38 ? 1 : 0); const reg = o.reg || 'wood';
  if (o.u || (rar === 3 && (!o.t || o.t === 'w') && r() < .75)) { const left = Object.keys(UNIQ).filter(u => !G.save.items.some(i => i.u === u)), u = o.u || (left.length ? pickOf(left, r) : null); if (u) { const d = UNIQ[u]; return { id: G.newId(), t: 'w', k: d.k, r: 3, u, n: d.n, af: { ...d.fx }, up: 0 }; } }
  const t = o.t || (r() < .46 ? 'w' : r() < .5 ? 'c' : 'b'), k = o.k || pickOf(t === 'w' ? Object.keys(WEAP) : t === 'c' ? Object.keys(COAT).filter(c => c !== 'flight') : Object.keys(BAND), r), af = {}, pool = [...AFOK[t]], base = t === 'w' ? WEAP[k].n : t === 'c' ? COAT[k].n : BAND[k];
  const n = [0, 1, 2, 3][rar] + (t === 'b' && rar < 3 ? 1 : 0); for (let i = 0; i < n; i++) { const a = pool.splice(r() * pool.length | 0, 1)[0], [lo, hi] = AF[a]; af[a] = +((lo + (hi - lo) * r()) * (1 + Math.min(1.2, (T - 1) * .16))).toFixed(3); }
  const it = { id: G.newId(), t, k, r: rar, af, up: 0 }, w = Object.keys(af)[0]; if (rar >= 2 && r() < .6) it.set = reg; it.n = it.set ? `${SETS[it.set].n} ${base.split(' ').pop()}` : (w ? AF[w][2] + ' ' : '') + base; return it;
};
G.it = id => G.save.items.find(i => i.id === id); G.held = () => G.it(G.save.weapon) || G.save.items.find(i => i.t === 'w'); G.kinds = k => G.save.items.some(i => i.k === k);
G.worn = () => { const s = G.save; return [G.held(), G.it(s.coat), G.it(s.b1), G.it(s.b2)].filter(Boolean); };
G.setCount = () => { const o = {}; for (const i of [...G.worn(), G.it(G.save.off)]) if (i && i.set) o[i.set] = (o[i.set] || 0) + 1; return o; };
G.worth = i => Math.round([45, 130, 330, 900][i.r] * (1 + (i.up || 0) * .25)); G.scrap = i => [0, 1, 2, 5][i.r] + Math.floor((i.up || 0) / 2);
const CAP = 40; G.full = () => G.save.items.length >= CAP;
G.addItem = (it, quiet) => { const s = G.save; if (G.full()) return false; s.items.push(it); it.nu = 1; if (it.t === 'w' && !s.off && it.id !== s.weapon) s.off = it.id; if (!quiet) { G.ui.get(it.n, `${RAR[it.r][0]} ${it.t === 'w' ? 'weapon' : it.t === 'c' ? 'coat' : 'band'}. ${it.u ? UNIQ[it.u].t : G.fxText(it.af) || 'No bonuses.'}`, RAR[it.r][1]); G.snd.play(it.r > 1 ? 'quest' : 'get'); } return true; };
G.convertItems = s => { // older saves kept plain lists of weapon and coat names
  if (!s.items) { s.items = (s.weapons || ['spar']).map(k => ({ id: k, t: 'w', k, r: 0, af: {}, up: (s.up || {})[k] || 0, n: WEAP[k].n })); for (const c of s.coats || ['flight']) s.items.push({ id: 'c_' + c, t: 'c', k: c, r: 0, af: {}, up: 0, n: COAT[c].n }); s.coat = 'c_' + (s.coat || 'flight'); } delete s.weapons; delete s.coats; delete s.up; if (!s.items.some(i => i.id === s.weapon && i.t === 'w')) s.weapon = s.items.find(i => i.t === 'w').id; if (s.off && !s.items.some(i => i.id === s.off)) s.off = null; return s;
};
// ---------- things on the ground ----------
G.loots = []; G.dropItem = (x, z, it) => { G.loots.push({ x: x + Math.random() - .5, z: z + Math.random() - .5, it, t: 0 }); G.snd.play(it.r > 1 ? 'level' : 'ember'); };
G.lootTick = dt => {
  const p = G.player; for (const l of G.loots) { l.t += dt; const d = dist2(l.x, l.z, p.x, p.z); if (d < 45) { const c = RAR[l.it.r][2], y = W.h(l.x, l.z); if (Math.random() < dt * (14 + l.it.r * 16)) FX.emit(l.x, y + .2, l.z, 1, { v: .12, up: 2 + l.it.r * 1.1, g: 0, l: .9 + l.it.r * .25, r: .18, c, s: .07 + l.it.r * .015 }); } if (d < 1.5 && l.t > .5 && p.st !== 'dead') { if (G.addItem(l.it)) { l.x0 = 1; G.build.calc(); } else if (!l.warn) { l.warn = 1; G.ui.toast('Your pack is full. Break something down.'); G.snd.play('no'); } } if (d > 170) l.x0 = 1; } G.loots = G.loots.filter(l => !l.x0);
};
G.rollDrop = e => { // what an enemy leaves
  const T = W.tier(e.x, e.z), reg = W.region(e.x, e.z).k, red = G.red > 0 ? 2 : 1; if (e.type === 'bird' || e.type === 'hound') return; if (e.type === 'walker') { G.dropItem(e.x, e.z, G.make({ tier: T, reg, min: 3 })); G.dropItem(e.x, e.z, G.make({ tier: T, reg, min: 2 })); return; } if (e.elite) return G.dropItem(e.x, e.z, G.make({ tier: T, reg, min: 1, luck: .2 })); if (e.xp && Math.random() < .085 * red) G.dropItem(e.x, e.z, G.make({ tier: T, reg, luck: red > 1 ? .12 : 0 }));
};
G.unique = u => G.held()?.u === u;

// ---------- weapon arts: hold block and press heavy, or V ----------
const arc = (p, r, a, m, po, o = {}) => { let n = 0; for (const t of G.targets()) { const d = dist2(t.x, t.z, p.x, p.z) - t.r; if (d < r && (a >= TAU || Math.abs(angDiff(p.yaw, Math.atan2(t.x - p.x, t.z - p.z))) < a / 2)) { const q = p.dmg() * m; t.owner.hurt(q, po, p, t.mult); p.onHit(t, q); if (o.burn) G.dot(t.owner, 'burn', q * .5, 4); FX.emit(t.x, p.y + 1.1, t.z, 8, { v: 4 }); n++; } } if (n) { G.snd.play('hit'); G.stop(.03); G.shake(.12); } return n; };
G.ART = {
  spar: { n: 'Propeller', t: 'Spin forward through whatever is there', an: 'spin', w: .22, r: .3, dur: .75, tick(p, dt) { p.spinA = (p.spinA || 0) + dt * 17; p.vx = Math.sin(p.yaw) * 6; p.vz = Math.cos(p.yaw) * 6; if ((p.tk = (p.tk || 0) - dt) < 0) { p.tk = .19; G.snd.play('swing'); arc(p, 2.6, TAU, .75, 14); } p.addTrail(); } },
  nails: { n: 'Flurry', t: 'Six stabs in one breath', an: 'stab', w: .12, r: .26, dur: .62, tick(p, dt) { p.vx = Math.sin(p.yaw) * 2.2; p.vz = Math.cos(p.yaw) * 2.2; if ((p.tk = (p.tk || 0) - dt) < 0) { p.tk = .105; p.jab = !p.jab; G.snd.play('swing', .6); arc(p, 2.3, 1.7, .72, 7); } } },
  thorn: { n: 'Vault', t: 'Jump, and come down on the point', an: 'over', w: .1, r: .3, go(p) { p.go('jump'); p.hv = 7.6; p.plunge = 2.1; p.jv = p.lockT ? clamp((dist2(p.lockT.x, p.lockT.z, p.x, p.z) - p.lockT.r - .9) / .8, 0, 9) : 5; p.sta += 5; } },
  sickle: { n: 'Crescent', t: 'The cut keeps going', an: 'swingR', w: .26, r: .3, go(p) { for (const o of [-.16, .16]) { G.shoot(p.x + Math.sin(p.yaw + o) * .9, p.y + 1.1, p.z + Math.cos(p.yaw + o) * .9, p.x + Math.sin(p.yaw + o) * 9, p.y + 1.1, p.z + Math.cos(p.yaw + o) * 9, 19, p.dmg() * 1.25, { mine: 1, wp: 1, po: 24, t: .85, s: 1.7, mat: W.grey, pierce: new Set() }); } G.snd.play('swing', 1.3); } },
  cleaver: { n: 'Fell', t: 'A cut that opens the ground in a line', an: 'over', w: .55, r: .5, go(p) { G.shake(.6); G.snd.play('slam'); arc(p, 3.4, 1.6, 1.8, 60); for (let i = 1; i < 6; i++) G.haz.push({ x: p.x + Math.sin(p.yaw) * (1.6 + i * 1.9), z: p.z + Math.cos(p.yaw) * (1.6 + i * 1.9), r: 1.7, t: i * .07, dmg: p.dmg() * .95, mine: 1 }); } },
  maul: { n: 'Ring the bell', t: 'Everything close stops for a moment', an: 'over', w: .5, r: .5, go(p) { G.shake(.8); G.snd.play('slam'); G.snd.play('parry'); G.aoe(p.x, p.z, 5.4, p.dmg() * 1.1, 60, { hold: 2.1 }); FX.ring(p.x, p.z, 5.4, .3); FX.emit(p.x, p.y + .2, p.z, 60, { r: 3, v: 7, up: 3 }); } },
  bow: { n: 'Volley', t: 'Seven arrows, spread', an: 'draw', w: .38, r: .3, go(p) { const L = p.lockT; for (let i = -3; i <= 3; i++) { const a = p.yaw + i * .085, D = L ? dist2(L.x, L.z, p.x, p.z) : 14; G.shoot(p.x + Math.sin(a) * .7, p.y + 1.4, p.z + Math.cos(a) * .7, p.x + Math.sin(a) * D, L ? L.y + 1.1 : p.y + 1.2, p.z + Math.cos(a) * D, 32, p.dmg() * .85, { mine: 1, wp: 1, po: 10, t: 1, mat: W.grey }); } G.snd.play('swing', .6); } },
  candle: { n: 'Snuff', t: 'Breathe fire over everything in front of you', an: 'cast', w: .3, r: .35, go(p) { for (let i = 0; i < 90; i++) { const a = p.yaw + (Math.random() - .5) * 1.2, v = 7 + Math.random() * 9; FX.emit(p.x, p.y + 1.3, p.z, 1, { v: .4, dx: Math.sin(a) * v, dz: Math.cos(a) * v, up: .8, g: -1, l: .55, s: .22 }); } G.snd.play('fire'); arc(p, 7.5, 1.5, 2.1, 34, { burn: 1 }); } },
  rings: { n: 'Orbit', t: 'Rings circle you for a while', an: 'cast', w: .22, r: .2, go(p) { p.orbit = 6; G.snd.play('swing', 1.2); } }
};
G.artCost = 20; G.castArt = p => { const a = G.ART[p.wk]; if (!(G.unheld > 0) && p.will < G.artCost) { G.snd.play('no'); G.ui.toast('Not enough will.'); return false; } if (!(G.unheld > 0)) p.will -= G.artCost; p.ab = a; p.abDone = !a.go; p.tk = 0; p.spinA = 0; p.go('skill'); if (p.lockT) p.yaw = Math.atan2(p.lockT.x - p.x, p.lockT.z - p.z); else p.yaw = p.aim(Math.sin(p.yaw), Math.cos(p.yaw)); return true; };
G.orbitTick = (p, dt) => { if (!(p.orbit > 0)) { if (p.om) { p.om.forEach(m => G.scene.remove(m)); p.om = null; } return; } p.orbit -= dt; if (!p.om) { const g = new Geo().add(new THREE.TorusGeometry(.36, .05, 6, 18), null, 1).done(); p.om = [0, 1, 2].map(() => { const m = new THREE.Mesh(g, G.emberMat); G.scene.add(m); return m; }); } p.om.forEach((m, i) => { const a = G.time * 5 + i * TAU / 3; m.position.set(p.x + Math.cos(a) * 1.9, p.y + 1.1, p.z + Math.sin(a) * 1.9); m.rotation.set(Math.PI / 2, 0, G.time * 20); }); if ((p.ot = (p.ot || 0) - dt) < 0) { p.ot = .32; for (const t of G.targets()) if (dist2(t.x, t.z, p.x, p.z) < 2.6 + t.r) { const q = p.dmg() * .5; t.owner.hurt(q, 8, p, t.mult); p.onHit(t, q); FX.emit(t.x, p.y + 1, t.z, 6, { v: 4 }); G.snd.play('hit'); } } };
