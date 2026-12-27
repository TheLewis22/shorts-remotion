// Uso: node scripts/stills.mjs <compositionId> <outDir> name:frame name:frame ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [id, out, ...pairs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id });
for (const p of pairs) {
  const [name, frame] = p.split(":");
  await renderStill({ serveUrl, composition, frame: Number(frame), output: path.join(out, `${name}.jpg`), imageFormat: "jpeg", jpegQuality: 70, scale: 0.34, chromiumOptions: { gl: process.env.GL || undefined } });
  console.log("ok", name);
}
