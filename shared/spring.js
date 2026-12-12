// Unit step response of a mass-spring-damper starting from rest.
export function spring({ frame, fps, config = {} }) {
  const { damping = 10, mass = 1, stiffness = 100, overshootClamping = false } = config;
  if (!Number.isFinite(frame) || ![fps, damping, mass, stiffness].every(x => Number.isFinite(x) && x > 0)) {
    throw new RangeError('spring requires a finite frame and positive finite physics parameters');
  }
  if (frame <= 0) return 0;

  const t = frame / fps;
  const natural = Math.sqrt(stiffness / mass);
  const decay = damping / (2 * mass);
  const ratio = decay / natural;
  let displacement;
  if (Math.abs(ratio - 1) < 1e-7) {
    const elapsed = natural * t;
    displacement = elapsed > 750 ? 0 : Math.exp(-elapsed) * (1 + elapsed);
  } else if (ratio < 1) {
    const frequency = natural * Math.sqrt(1 - ratio ** 2);
    displacement = decay * t > 750 ? 0 : Math.exp(-decay * t) * (
      Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t)
    );
  } else {
    const spread = decay * Math.sqrt(1 - (natural / decay) ** 2);
    const fast = decay + spread;
    const slow = natural * (natural / fast);
    displacement = (Math.exp(-slow * t) - (slow / fast) * Math.exp(-fast * t)) / (1 - slow / fast);
  }
  const progress = 1 - displacement;
  return overshootClamping ? Math.min(1, progress) : progress;
}
