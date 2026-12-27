// Music: written as short patterns and played by the synth. Each region and each boss has its own.
'use strict';
// notes are semitones above the root, '.' is a rest. Every line is 16 steps; pads change every bar.
const TUNE = {
  wood: { r: 55, bpm: 62, pad: [[0, 7, 15], [-2, 5, 13], [-4, 3, 12], [-5, 7, 11]], bell: '0 . . . . . 15 . . . 14 . . . . .|. . 12 . . . . . 7 . . . . . . .', bass: '0 . . . . . . . . . . . 0 . . .' },
  coral: { r: 49, bpm: 78, pad: [[0, 6, 12], [1, 7, 13], [0, 6, 15], [-1, 5, 11]], bell: '. . 18 . 17 . . . . . 13 . . . . .|12 . . . . . 13 . . . . . 6 . . .', bass: '0 . . 0 . . 1 . 0 . . . . . 6 .', drum: 'k . . . . . h . . . k . . . h .' },
  bog: { r: 46, bpm: 54, pad: [[0, 3, 10], [0, 3, 8], [-2, 3, 10], [-4, 3, 7]], bell: '. . . . 19 . . . . . . . . . 15 .|. . . . . . 14 . . . 10 . . . . .', bass: '0 . . . . . . . . . . . . . . .' },
  slate: { r: 58, bpm: 58, pad: [[0, 7, 14], [-5, 2, 10], [-4, 3, 7], [-2, 5, 12]], bell: '24 . . . . . . . 22 . . . 19 . . .|. . . . 17 . . . . . . . . . 14 .', bass: '. . . . . . . . 0 . . . . . . .' },
  hollow: { r: 41, bpm: 66, pad: [[0, 1, 12], [0, 3, 12], [0, 1, 13], [-1, 6, 11]], bell: '. . . . . . . 25 . . . . . . . .|. . . 24 . . . . . . . . . . . .', bass: '0 . . . . . 0 . . . . . 1 . . .', drum: 'k . . . . . . . . . k . . . . .' },
  home: { r: 65, bpm: 60, pad: [[0, 4, 9], [-3, 4, 12], [-5, 2, 11], [0, 7, 16]], bell: '16 . . 14 . . 12 . . . 9 . . . . .|12 . . . 14 . . . 16 . . . . . . .', bass: '0 . . . . . . . -5 . . . . . . .' },
  fight: { r: 55, bpm: 104, pad: [[0, 7, 12], [-2, 5, 10], [1, 8, 13], [0, 7, 12]], bass: '0 . 0 . . 0 . 0 . 0 . . 1 . -2 .', drum: 'k . h . s . h k . k h . s . h .' },
  b0: { r: 49, bpm: 116, pad: [[0, 7, 12], [1, 8, 13], [-2, 5, 10], [0, 6, 12]], lead: '12 . . 13 . . 12 . 7 . . . 8 . . .|12 . . 15 . . 13 . 12 . 8 . 7 . . .', bass: '0 . 0 0 . 0 . 0 1 . 1 . 0 . -2 .', drum: 'k . . k s . . . k . k . s . h h' },
  b1: { r: 52, bpm: 132, pad: [[0, 3, 7], [-4, 3, 8], [-2, 5, 10], [-1, 6, 11]], lead: '0 . 7 . 12 . 7 . 3 . 7 . 15 . 14 .|12 . 7 . 11 . 7 . 10 . 7 . 8 . . .', bass: '0 0 . 0 0 . 0 . -4 -4 . -4 -2 . -1 .', drum: 'k . h . s . h . k k h . s . h .' },
  b2: { r: 46, bpm: 108, pad: [[0, 7, 16], [1, 8, 16], [3, 10, 19], [1, 8, 13]], lead: '19 . . . 20 . . . 19 . . . 16 . . .|15 . . . 16 . 15 . 13 . . . 12 . . .', bass: '0 . . 0 . . 0 . 1 . . 1 . . 1 .', drum: 'k . . h . . k . s . . h . . h .' },
  b3: { r: 55, bpm: 126, pad: [[0, 3, 7], [-4, 0, 8], [-5, 2, 7], [-2, 5, 8]], lead: '12 . 14 15 . 14 12 . 7 . . 8 . 7 . .|12 . 14 15 . 19 . 18 . 15 . 14 . 11 . .', bass: '0 . 0 . 0 0 . 0 -4 . -4 . -5 . -1 .', drum: 'k . h k s . h . k h k . s . h s' },
  mini: { r: 44, bpm: 120, pad: [[0, 6, 12], [0, 7, 13], [-1, 6, 11], [0, 6, 15]], bass: '0 . 0 . 0 1 . 0 . 0 . 0 6 . 5 .', drum: 'k . h . s . k . k . h k s . h .' },
  rival: { r: 57, bpm: 138, pad: [[0, 7, 14], [-3, 4, 12], [-5, 2, 11], [-1, 6, 11]], lead: '. . 12 . 14 . 16 . 19 . . 18 . 14 . .|. . 12 . 11 . 7 . 9 . . 11 . . . .', bass: '0 . 0 0 . 0 . 0 -3 . -3 -3 . -5 . -5', drum: 'k . h h s . h . k . k h s . h h' }
};
for (const t of Object.values(TUNE)) for (const k of ['bell', 'bass', 'drum', 'lead']) if (t[k]) t[k] = t[k].split('|').map(b => b.trim().split(/\s+/));
G.music = {
  vol: .6, step: 0, t: 0, key: '',
  want() { if (G.mode === 'end') return 'home'; if (G.boss) return G.boss.i < 0 ? 'mini' : 'b' + G.boss.i; if (G.rival && G.rival.alive && !G.rival.ending) return 'rival'; if (G.engaged && G.enemies.some(e => e.elite && e.awake || e.d.stroll && e.awake)) return 'fight'; if (G.dun) return 'hollow'; const p = G.player; if (Math.hypot(p.x, p.z - 5) < 22) return 'home'; for (const o of W.live.values()) if (o.p.type === 'town' && dist2(o.p.x, o.p.z, p.x, p.z) < 24 && G.save.done.includes('clear:' + o.p.k)) return 'home'; return W.region(p.x, p.z).k; },
  voice(n, dur, g, type, cut, wet, at) { const c = S.ctx, s = c.currentTime + at, o = c.createOscillator(), f = c.createBiquadFilter(), a = c.createGain(); o.type = type; o.frequency.value = n; f.type = 'lowpass'; f.frequency.value = cut; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g * this.vol, s + Math.min(.6, dur * .25)); a.gain.linearRampToValueAtTime(0, s + dur); o.connect(f); f.connect(a); a.connect(S.out); if (wet) a.connect(S.rev); o.start(s); o.stop(s + dur + .05); },
  tick(dt) {
    if (!S.ctx || !this.vol) return; this.t -= dt; if (this.t > 0) return; const w = this.want(), beat = this.step % 16 === 0; if (w !== this.key && (beat || G.boss || this.key[0] === 'b')) { this.key = w; this.step = 0; } const T = TUNE[this.key || w]; if (!T) return; const st = 15 / T.bpm; this.t = Math.max(this.t + st, 0); if (this.t < .01) this.t = st;
    const i = this.step % 16, bar = this.step / 16 | 0, f = n => T.r * 2 ** (n / 12), get = l => l && l[bar % l.length][i], loud = T.lead || T.drum && T.bpm > 100; this.step++;
    if (i === 0) for (const n of T.pad[bar % 4]) { this.voice(f(n) * 2, st * 17, loud ? .035 : .05, 'sawtooth', loud ? 700 : 520, 1, 0); this.voice(f(n) * 2.006, st * 17, .03, 'triangle', 900, 1, 0); }
    let n = get(T.bass); if (n && n !== '.') this.voice(f(+n), st * (loud ? 1.6 : 6), loud ? .22 : .16, loud ? 'sawtooth' : 'sine', loud ? 380 : 300, 0, 0); n = get(T.bell); if (n && n !== '.' && bar % 4 !== 3) S.tone(f(+n) * 2, f(+n) * 2, 2.6, .055 * this.vol, 'triangle', 0, 1); n = get(T.lead); if (n && n !== '.' && bar % 8 > 1) this.voice(f(+n) * 4, st * 2.2, .055, 'square', 1500, 1, 0);
    n = get(T.drum); const v = this.vol; if (n === 'k') { S.tone(110, 34, .26, .42 * v, 'sine'); S.noise(160, 60, .08, .2 * v, .7, 'lowpass'); } if (n === 's') S.noise(1700, 700, .16, .2 * v, .6, 'bandpass', 0, 1); if (n === 'h') S.noise(7000, 5000, .05, .05 * v, 1, 'highpass');
  }
};
