let hidden = null;
window.hideFeature = value => { hidden = value; };
export const featureHidden = (id, part) => hidden === id + '.' + part;
