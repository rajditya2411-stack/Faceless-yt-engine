import {readFile} from "node:fs/promises";
import {resolve, join} from "node:path";
import {bundle} from "@remotion/bundler";
import {renderMedia, selectComposition} from "@remotion/renderer";

const [directory, stage] = process.argv.slice(2);
const {props, focus} = JSON.parse(await readFile(join(directory, "edit.json"), "utf8"));
props.pages = [];
const serveUrl = await bundle({
  entryPoint: resolve("src/podcast-entry.tsx"),
  publicDir: join(directory, "public"),
  outDir: join(directory, "bundle"),
  rspack: true,
});
const composition = await selectComposition({serveUrl, id: "PodcastReel", inputProps: props});
const common = {serveUrl, composition, inputProps: props};
const preview = stage === "preview";
const count = Math.min(120, props.frames);
const start = Math.max(0, Math.min(props.frames - count, focus - Math.floor(count / 2)));
await renderMedia({
  ...common, codec: "h264", muted: true, concurrency: 3, crf: 17,
  outputLocation: join(directory, "picture.mp4"),
  ...(preview ? {frameRange: [start, start + count - 1], scale: 0.5, isProduction: false} : {}),
});
