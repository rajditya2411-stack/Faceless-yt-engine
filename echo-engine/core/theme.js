// ECHO Engine — Ink & Signal Design Tokens

export const PAL = {
  ink: '#111110',
  matte: '#1D1D1A',
  paper: '#F1EFE8',
  ivory: '#F5F2E9',
  paperText: '#161614',
  mutedDark: '#A7A39B',
  mutedLight: '#5E5B54',
  ruleDark: '#4A4842',
  ruleLight: '#C7C2B7',
  signal: '#F0784A',
  onSignal: '#111110',
  burnt: '#A63E24',
  onBurnt: '#F5F2E9',
  altBlue: '#5B8DB8',
  // Sheet 02 Accent Color Groups (secondary DATA-CODING ONLY — never replace Signal Orange as ECHO's hero brand DBA!)
  clinicalBlue: '#4A8FE7',
  onClinicalBlue: '#111110',
  cortisolCrimson: '#B92B27',
  cortisolOnDark: '#EB5E57', // WCAG 5.64:1 on #111110 (up from 3.09:1!)
  onCortisolCrimson: '#F1EFE8',
  neuralViolet: '#9D8DF1',
  onNeuralViolet: '#111110',
  black: '#000000',
};

export const ECHO_ACCENT_GROUPS = Object.freeze({
  signalOrange: Object.freeze({
    id: 'signal-orange',
    label: 'Signal Orange',
    accent: PAL.signal,
    onAccent: PAL.onSignal,
    darkText: PAL.signal,
    lightText: PAL.burnt,
  }),
  clinicalBlue: Object.freeze({
    id: 'clinical-blue',
    label: 'Clinical Blue',
    accent: PAL.clinicalBlue,
    onAccent: PAL.onClinicalBlue,
    darkText: PAL.clinicalBlue,
    lightText: PAL.ink,
  }),
  cortisolCrimson: Object.freeze({
    id: 'cortisol-crimson',
    label: 'Cortisol Crimson',
    accent: PAL.cortisolCrimson,
    onAccent: PAL.onCortisolCrimson,
    darkText: PAL.cortisolOnDark,
    lightText: PAL.cortisolCrimson,
  }),
  neuralViolet: Object.freeze({
    id: 'neural-violet',
    label: 'Neural Violet',
    accent: PAL.neuralViolet,
    onAccent: PAL.onNeuralViolet,
    darkText: PAL.neuralViolet,
    lightText: PAL.ink,
  }),
});

export const FONT = {
  display: '"Barlow Condensed", sans-serif',
  reading: '"Commissioner", sans-serif',
  mono: '"Spline Sans Mono", monospace',
};

export const FONT_LOAD_LIST = [
  '800 48px "Barlow Condensed"',
  '900 64px "Barlow Condensed"',
  '500 28px "Commissioner"',
  '600 28px "Commissioner"',
  '500 20px "Spline Sans Mono"',
];
