import {readFile, mkdir} from "node:fs/promises";
import {join, resolve} from "node:path";
import {bundle} from "@remotion/bundler";
import {openBrowser, renderStill, selectComposition} from "@remotion/renderer";

const [jobPath, directory] = process.argv.slice(2);
const {episode, frames, publicDir} = JSON.parse(await readFile(jobPath, "utf8"));
const inputProps = {episode: {...episode, narration: null}};
const serveUrl = await bundle({
  entryPoint: resolve("src/character-engine/render-entry.tsx"),
  outDir: join(directory, "bundle"),
  publicDir,
  rspack: true,
});
const browser = await openBrowser("chrome", {
  browserExecutable: process.env.CHARACTER_BROWSER_EXECUTABLE || null,
});
try {
  const common = {serveUrl, inputProps, puppeteerInstance: browser};
  const composition = await selectComposition({...common, id: "CharacterEngineEpisode"});
  await mkdir(join(directory, "frames"));
  for (const frame of frames) {
    await renderStill({
      ...common,
      composition,
      frame,
      output: join(directory, "frames", `frame-${frame}.png`),
      imageFormat: "png",
    });
  }
} finally {
  await browser.close({silent: true});
}
