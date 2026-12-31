// ── CLIENT BUILD ───────────────────────────────────────────
// Bundles the React client, stylesheet, HTML shell, and audio assets
// into a self-contained `dist/client` folder for the Bun server (or any
// static host).

import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

import { WORLD_PATH_PATTERN_SOURCE } from "./routes";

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

const html = await Bun.file(join(clientSrc, "index.html")).text();
await Bun.write(join(outDir, "index.html"), html);
// Canonical clean world route: `/world/` works on both the Bun server (directory
// index) and GitHub Pages. The `<base>` tag keeps relative assets at the app root.
await mkdir(join(outDir, "world"), { recursive: true });
const worldHtml = html.replace("<head>", '<head>\n    <base href="../" />');
await Bun.write(join(outDir, "world", "index.html"), worldHtml);
// Legacy `/world.html` shell stays available for old static-host bookmarks.
await Bun.write(join(outDir, "world.html"), html);
await cp(join(clientSrc, "assets"), join(outDir, "assets"), { recursive: true });
await cp(sharedFontsDir, join(outDir, "fonts"), { recursive: true });
await cp(join(clientSrc, "public"), outDir, { recursive: true });

// Stamp the service worker with the full precache list and a content hash so
// every new build automatically busts old caches and works completely offline.
async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

const allFiles = (await listFiles(outDir)).sort();
const precacheFiles = allFiles.filter((file) => {
  const rel = relative(outDir, file).split(sep).join("/");
  return rel !== "sw.js" && !rel.endsWith(".map");
});

const hasher = new Bun.CryptoHasher("sha256");
for (const file of precacheFiles) {
  const rel = relative(outDir, file).split(sep).join("/");
  hasher.update(rel);
  hasher.update(await readFile(file));
}
const cacheVersion = hasher.digest("hex").slice(0, 12);
const precacheAssets = [
  "./",
  ...precacheFiles.map((file) => `./${relative(outDir, file).split(sep).join("/")}`),
];

const swPath = join(outDir, "sw.js");
const swTemplate = await readFile(swPath, "utf8");
const swOutput = swTemplate
  .replace("__CACHE_VERSION__", cacheVersion)
  .replace("__PRECACHE_ASSETS__", JSON.stringify(precacheAssets, null, 2))
  .replace("__WORLD_PATH_PATTERN__", JSON.stringify(WORLD_PATH_PATTERN_SOURCE));
await Bun.write(swPath, swOutput);

console.log(
  `Built Shahr Danayi client → ${outDir} (SW cache: ${cacheVersion}, ${precacheAssets.length} assets)`,
);
