// Preload a project-local vector asset before the first captured frame.
export async function loadSvgAsset(projectModule, name) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(name)) {
    throw new Error("Expected a lowercase SVG asset name");
  }
  const url = new URL(`./assets/unlimited-svg/${name}.svg`, projectModule);
  const image = new Image();
  image.src = url.href;
  try {
    await image.decode();
  } catch (error) {
    throw new Error(`Cannot decode SVG asset ${url.pathname}`, { cause: error });
  }
  return image;
}
