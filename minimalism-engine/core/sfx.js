// Minimalism Engine — Procedural Web Audio SFX & Minimal Ambient Music Kit
// Crisp tactile clicks, paper slides, muted harmonic tones, deep impacts, airy whooshes.
import { clamp, rng } from './math.js';

import { decodeFoley, foleyFallback, playFoley } from '../../shared/foley.js';

export const SFX = (() => {
  const SEMI = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const hz = (n) => {
    if (typeof n === 'number') return n;
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
    if (!m) return 440;
    return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12) / 12);
  };

  function kit(ac, o = {}) {
    const VO = !!o.voiceover;
    const SR = ac.sampleRate;
    const T0 = o.from || 0;
    const base = ac.currentTime + (o.lead || 0);
    const at = (t) => (Math.round((base + (t - T0)) * SR) + 0.3) / SR;
    const skip = (t, dur) => at(t) < ac.currentTime - 0.002 || at(t) + dur < ac.currentTime || (t < T0 - 0.005 && dur < 1.2);

    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.16;
    const master = ac.createGain();
    master.gain.value = o.master == null ? 0.85 : o.master;
    comp.connect(master);
    master.connect(o.dest || ac.destination);

    const mk = (g) => { const n = ac.createGain(); n.gain.value = g; n.connect(comp); return n; };
    const bus = { fx: mk(VO ? 0.72 : 0.9), music: mk(VO ? 0.24 : 0.55), amb: mk(0.35) };
    const duckIn = ac.createGain();
    duckIn.connect(bus.music);
    const DUCKS = [];

    // Warm minimal plate reverb
    const verb = ac.createConvolver();
    {
      const n = Math.floor(1.2 * SR), ir = ac.createBuffer(2, n, SR);
      for (let ch = 0; ch < 2; ch++) {
        const r = rng('min_plate_' + ch), d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < n; i++) {
          const u = i / n;
          lp += (0.55 - 0.35 * u) * ((r() * 2 - 1) - lp);
          d[i] = lp * Math.pow(1 - u, 2.9) * 0.75;
        }
      }
      verb.buffer = ir;
    }
    const verbIn = ac.createGain(); verbIn.gain.value = 0.65; verbIn.connect(verb); verb.connect(comp);

    const NB = {};
    {
      const n = Math.floor(2 * SR);
      for (const kind of ['white', 'pink', 'brown']) {
        const b = ac.createBuffer(1, n, SR), d = b.getChannelData(0), r = rng('min_nz_' + kind);
        let b0 = 0, b1 = 0, b2 = 0, br = 0;
        for (let i = 0; i < n; i++) {
          const w = r() * 2 - 1;
          if (kind === 'white') d[i] = w;
          else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18; }
          else { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.4; }
        }
        NB[kind] = b;
      }
    }

    const ramp = (param, v, t) => {
      if (!Array.isArray(v)) { param.setValueAtTime(v, t); return; }
      param.setValueAtTime(Math.max(1e-3, v[0][1]), t + v[0][0]);
      for (let i = 1; i < v.length; i++) param.exponentialRampToValueAtTime(Math.max(1e-3, v[i][1]), t + v[i][0]);
    };
    const env = (g, t, peak, dur, a = 0.004, hold = 0) => {
      a = Math.min(a, dur * 0.9); hold = Math.min(hold, dur - a);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      if (hold > 0) g.gain.setValueAtTime(peak, t + a + hold);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      g.gain.setValueAtTime(0, t + dur + 0.002);
    };
    const level = (p, d) => (p.gain == null ? d : p.gain) * (VO && p.soft ? 0.55 : 1);
    const route = (node, p, t) => {
      const pan = ac.createStereoPanner();
      if (Array.isArray(p.pan)) { pan.pan.setValueAtTime(p.pan[0], t); pan.pan.linearRampToValueAtTime(p.pan[1], t + (p.dur || 0.2)); }
      else pan.pan.value = clamp(p.pan || 0, -1, 1);
      node.connect(pan);
      pan.connect(p.bus === 'music' ? duckIn : bus[p.bus || 'fx']);
      if (p.verb) { const s = ac.createGain(); s.gain.value = p.verb; pan.connect(s); s.connect(verbIn); }
    };
    const filt = (p, t) => {
      if (!p.filter) return null;
      const f = ac.createBiquadFilter();
      f.type = p.filter;
      f.Q.value = p.q == null ? 0.9 : p.q;
      ramp(f.frequency, p.ff == null ? 1200 : p.ff, t);
      return f;
    };

    function voice(time, p) {
      const dur = p.dur || 0.2; if (skip(time, dur)) return;
      const t = at(time);
      const osc = ac.createOscillator();
      osc.type = p.type || 'sine';
      ramp(osc.frequency, Array.isArray(p.f) ? p.f.map(([d, v]) => [d, hz(v)]) : hz(p.f || 440), t);
      const g = ac.createGain();
      env(g, t, level(p, 0.3), dur, p.a, p.hold);
      const f = filt(p, t);
      if (f) { osc.connect(f); f.connect(g); } else osc.connect(g);
      route(g, p, t);
      osc.start(t); osc.stop(t + dur + 0.03);
    }

    function hiss(time, p) {
      const dur = p.dur || 0.2; if (skip(time, dur)) return;
      const t = at(time);
      const src = ac.createBufferSource();
      src.buffer = NB[p.color || 'white']; src.loop = true;
      if (p.rate) src.playbackRate.value = p.rate;
      const g = ac.createGain();
      env(g, t, level(p, 0.3), dur, p.a, p.hold);
      const f = filt(p, t);
      if (f) { src.connect(f); f.connect(g); } else src.connect(g);
      route(g, p, t);
      src.start(t, rng('min_off_' + time)() * 1.5);
      src.stop(t + dur + 0.03);
    }

    function duck(t, depth = 0.5, hold = 0.25) { DUCKS.push({ t, depth, hold }); }

    const S = {
      whoosh: (t, o) => {
        const d = o.dur || 0.32, dir = o.dir || 1;
        hiss(t, { color: 'pink', dur: d, filter: 'bandpass', ff: [[0, 240], [d * 0.5, o.top || 1900], [d, 420]], q: 0.75, gain: 0.42 * o.g, a: d * 0.45, pan: [-0.6 * dir, 0.6 * dir], verb: 0.14, soft: o.soft });
      },
      click: (t, o) => {
        voice(t, { f: [[0, 1200], [0.025, 420]], dur: 0.035, gain: 0.22 * o.g, pan: o.pan, soft: o.soft });
        hiss(t, { dur: 0.015, filter: 'bandpass', ff: 2600, q: 2, gain: 0.16 * o.g, pan: o.pan, soft: o.soft });
      },
      tap: (t, o) => voice(t, { type: 'triangle', f: [[0, (o.f || 320) * 1.3], [0.06, o.f || 320]], dur: 0.12, gain: 0.24 * o.g, pan: o.pan, soft: o.soft }),
      pop: (t, o) => voice(t, { f: [[0, (o.f || 540) * 1.35], [0.06, o.f || 540]], dur: 0.11, gain: 0.2 * o.g, pan: o.pan, soft: o.soft }),
      slide: (t, o) => hiss(t, { color: 'pink', dur: o.dur || 0.28, filter: 'lowpass', ff: 1100, gain: 0.28 * o.g, a: 0.08, pan: o.pan, soft: o.soft }),
      thud: (t, o) => {
        voice(t, { f: [[0, 130], [0.14, 46]], dur: 0.26, gain: 0.48 * o.g, pan: o.pan });
        hiss(t, { color: 'brown', dur: 0.12, filter: 'lowpass', ff: 520, gain: 0.22 * o.g, pan: o.pan });
      },
      boom: (t, o) => {
        voice(t, { f: [[0, 96], [0.1, 48], [1.4, 30]], dur: 1.5, gain: 0.72 * o.g, a: 0.008, hold: 0.14 });
        hiss(t, { color: 'brown', dur: 0.75, filter: 'lowpass', ff: [[0, 680], [0.7, 90]], gain: 0.4 * o.g, verb: 0.3 });
        duck(t, 0.7, 0.4);
      },
      riser: (t, o) => {
        const d = o.dur || 0.9;
        hiss(t, { color: 'pink', dur: d, filter: 'bandpass', ff: [[0, 220], [d, 3200]], q: 1.0, gain: 0.28 * o.g, a: d * 0.94, verb: 0.2, soft: o.soft });
      },
      roar: (t, o) => {
        const d = o.dur || 1.1;
        voice(t, { type: 'sawtooth', f: [[0, 115], [d * 0.3, 135], [d, 64]], dur: d, gain: 0.22 * o.g, filter: 'lowpass', ff: [[0, 620], [d, 220]], verb: 0.25 });
        hiss(t, { color: 'brown', dur: d, filter: 'bandpass', ff: [[0, 420], [d, 180]], q: 0.9, gain: 0.36 * o.g, a: 0.12, verb: 0.25 });
      },
    };

    function play(name, t, opts = {}) {
      const sample = o.foley?.[name];
      if (sample) {
        if (!skip(t, sample.duration)) playFoley(ac, bus.fx, sample, at(t), opts);
        return;
      }
      const fn = S[foleyFallback(name, 'thud')];
      if (!fn) throw new Error('unknown Minimalism sound ' + name);
      fn(t, Object.assign({}, opts, { g: opts.gain == null ? 1 : opts.gain }));
    }

    function music(t0, t1, p = {}) {
      const bpm = p.bpm || 92, step = 60 / bpm / 2, bar = step * 8, g = p.gain == null ? 1 : p.gain;
      const chords = p.chords || [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['E3', 'G3', 'B3']];
      const roots = p.roots || ['A2', 'F2', 'D2', 'E2'];
      let bi = 0;
      for (let tb = t0; tb < t1 - 0.05; tb += bar, bi++) {
        const ch = chords[bi % chords.length], rt = roots[bi % roots.length];
        const blen = Math.min(bar, t1 - tb);
        ch.forEach((n, k) => voice(tb, { type: 'sine', f: n, dur: blen + 0.2, gain: 0.032 * g, a: 0.25, hold: Math.max(0.05, blen - 0.5), pan: (k - 1) * 0.3, verb: 0.3, bus: 'music' }));
        for (let s = 0; s < 8; s++) {
          const ts = tb + s * step;
          if (ts >= t1 - 0.04) break;
          if (s % 2 === 0) voice(ts, { type: 'triangle', f: rt, dur: step * 1.4, gain: 0.14 * g, a: 0.008, filter: 'lowpass', ff: 340, bus: 'music' });
          if (s === 2 || s === 6) voice(ts, { type: 'sine', f: ch[s % ch.length], dur: 0.35, gain: 0.04 * g, a: 0.004, verb: 0.25, bus: 'music' });
        }
      }
    }

    function finish() {
      DUCKS.sort((a, b) => a.t - b.t);
      for (const e of DUCKS) {
        const s = at(e.t);
        if (s + e.hold < ac.currentTime) continue;
        duckIn.gain.setTargetAtTime(1 - e.depth, Math.max(s, ac.currentTime), 0.01);
        duckIn.gain.setTargetAtTime(1, s + e.hold, 0.16);
      }
    }

    return { play, voice, hiss, music, duck, finish, hz, vo: VO };
  }

  async function render(score, dur, sr = 48000, opts = {}) {
    const len = Math.ceil(dur * sr), ac = new OfflineAudioContext(2, len, sr);
    const foley = opts.samples ? await decodeFoley(ac, opts.samples) : undefined;
    const k = kit(ac, { ...opts, foley, from: 0 });
    score(k);
    k.finish();
    const buf = await ac.startRendering();
    const L = buf.getChannelData(0), R = buf.getChannelData(1), inter = new Float32Array(len * 2);
    let peak = 0;
    for (let i = 0; i < len; i++) {
      inter[2 * i] = L[i];
      inter[2 * i + 1] = R[i];
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    return { inter, peak, sr, frames: len };
  }

  function live(score, from = 0, opts = {}) {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const k = kit(ac, Object.assign({}, opts, { from, lead: 0.04 }));
    score(k);
    k.finish();
    return () => { try { ac.close(); } catch (e) {} };
  }

  return { kit, live, render, hz };
})();
