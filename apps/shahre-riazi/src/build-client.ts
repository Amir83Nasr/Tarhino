// ── CLIENT BUILD ───────────────────────────────────────────
// Bundles the React client, stylesheet, HTML shell, and audio assets
// into a self-contained `dist/client` folder for the Bun server (or any
// static host).

import { cp, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const clientSrc = join(root, "src", "client");
const sharedFontsDir = resolve(root, "..", "..", "packages", "ui", "fonts", "iran-yekan-x");
const outDir = join(root, "dist", "client");

const minify = process.env.NODE_ENV !== "development";

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const js = await Bun.build({
  entrypoints: [join(clientSrc, "main.tsx")],
  outdir: outDir,
  target: "browser",
  minify,
  naming: "app.[ext]",
  sourcemap: minify ? "none" : "linked",
});
if (!js.success) {
  console.error("Client script build failed:");
  for (const log of js.logs) console.error(log);
  process.exit(1);
}

const css = await Bun.build({
  entrypoints: [join(clientSrc, "styles.css")],
  outdir: outDir,
  minify,
  naming: "styles.[ext]",
  external: ["./fonts/*"],
});
if (!css.success) {
  console.error("Client stylesheet build failed:");
  for (const log of css.logs) console.error(log);
  process.exit(1);
}

const html = Bun.file(join(clientSrc, "index.html"));
await Bun.write(join(outDir, "index.html"), html);
// Static hosts serve one HTML shell for every page route.
await Bun.write(join(outDir, "world.html"), html);
await cp(join(clientSrc, "assets"), join(outDir, "assets"), { recursive: true });
await cp(sharedFontsDir, join(outDir, "fonts"), { recursive: true });
await cp(join(clientSrc, "public"), outDir, { recursive: true });

console.log(`Built Shahr Riyazi client → ${outDir}`);
