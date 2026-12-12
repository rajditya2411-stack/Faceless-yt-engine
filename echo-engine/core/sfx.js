// ECHO Engine — Deterministic Web Audio SFX Synthesis + Earshot Sample Support
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SFX = {
  async render(scoreFn, dur, sr = 48000, opts = {}) {
    const samples = opts.samples || {};
    const len = Math.max(1, Math.ceil(dur * sr));
    const ctx = new OfflineAudioContext(2, len, sr);
    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    const decoded = {};
    for (const [name, b64] of Object.entries(samples)) {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        decoded[name] = await ctx.decodeAudioData(bin.buffer);
      } catch (_) {}
    }

    const SAMPLE_ALIASES = {
      click: 'type',
      type: 'click',
      slam: 'thump',
      thump: 'slam',
    };
    const resolveSample = (type) => {
      if (decoded[type]) return decoded[type];
      const alias = SAMPLE_ALIASES[type];
      return alias && decoded[alias] ? decoded[alias] : null;
    };

    const rand = mulberry32(1337);
    const k = {
      play(type, t, cfg = {}) {
        const at = Math.max(0, Number(t) || 0);
        const gain = Number(cfg.gain ?? 0.35);
        const sampleBuf = resolveSample(type);
        if (sampleBuf) {
          const src = ctx.createBufferSource();
          src.buffer = sampleBuf;
          const g = ctx.createGain();
          g.gain.setValueAtTime(gain, at);
          src.connect(g);
          g.connect(master);
          src.start(at);
          return;
        }
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        if (type === 'thump' || type === 'slam' || type === 'boom') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(140, at);
          osc.frequency.exponentialRampToValueAtTime(42, at + 0.18);
          g.gain.setValueAtTime(gain, at);
          g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
        } else if (type === 'whoosh') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240 + rand() * 30, at);
          osc.frequency.exponentialRampToValueAtTime(90, at + 0.22);
          g.gain.setValueAtTime(gain * 0.65, at);
          g.gain.exponentialRampToValueAtTime(0.001, at + 0.24);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(type === 'bell' ? 880 : 520, at);
          osc.frequency.exponentialRampToValueAtTime(340, at + 0.09);
          g.gain.setValueAtTime(gain * 0.6, at);
          g.gain.exponentialRampToValueAtTime(0.001, at + 0.11);
        }
        osc.connect(g);
        g.connect(master);
        osc.start(at);
        osc.stop(at + 0.26);
      },
    };

    scoreFn(k);
    const buf = await ctx.startRendering();
    const L = buf.getChannelData(0);
    const R = buf.getChannelData(1);
    const inter = new Float32Array(len * 2);
    let peak = 0;
    for (let i = 0; i < len; i++) {
      inter[i * 2] = L[i];
      inter[i * 2 + 1] = R[i];
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    return { inter, peak, sr };
  },
};
