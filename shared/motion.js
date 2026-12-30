// Measured easing formulas adapted from Tejas Makwana's Motionmaxxing runtime.
// SPDX-License-Identifier: Apache-2.0
// See motionmaxxing-LICENSE.txt for the upstream license and attribution.
const powerOut = p => t => 1 - (1 - t) ** p;
const powerIn = p => t => t ** p;
const unit = curve => t => t <= 0 ? 0 : t >= 1 ? 1 : curve(t);
const normalize = curve => {
  const end = curve(1);
  return unit(t => curve(t) / end);
};
const dampedEase = (decay, frequency) => normalize(t => 1 - Math.exp(-decay * t) * (
  Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t)
));

export const measuredEases = {
  crashIn: normalize(t => (1 + 2 * Math.exp(-t / 0.218)) * (1 - Math.exp(-t / 0.19))),
  popOver: dampedEase(2.67, 4.36),
  bounceHard: dampedEase(1.34, 5.07),
  snapSettle: normalize(t => 0.942 * (1 - Math.exp(-t / 0.118)) + 0.058 * t),
  softLand: normalize(t => 1 - Math.exp(-3.41 * t)),
  whip: unit(powerOut(2.52)),
  glide: unit(powerOut(1.7)),
  cruise: unit(t => t),
  softInOut: unit(t => t ** 1.42 / (t ** 1.42 + (1 - t) ** 1.42)),
  gentleIn: unit(powerIn(2.07)),
  accelExit: unit(powerIn(2.6)),
  crashOut: unit(powerIn(3.97)),
};
