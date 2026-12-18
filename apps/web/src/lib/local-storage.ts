import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

/** Repository root as seen from apps/web (used for the dev `data/` folder). */
export function repoRootDir(env: Record<string, string | undefined> = process.env): string {
  return env.TARHINO_REPO_ROOT?.trim() || resolve(process.cwd(), "../..");
}

/** Local object-storage directory (defaults to `<repo>/data`). */
export function localDataDir(env: Record<string, string | undefined> = process.env): string {
  const configured = env.LOCAL_STORAGE_DIR?.trim() || "data";
  return resolve(repoRootDir(env), configured);
}

/** Maps a storage key (e.g. `library/<uuid>`) to a safe path inside dataDir. */
export function resolveLocalPath(dataDir: string, storageKey: string): string | null {
  if (!storageKey || storageKey.includes("\0")) return null;
  const root = resolve(dataDir);
  const target = resolve(root, storageKey);
  const rel = relative(root, target);
  if (!rel || rel.startsWith("..") || rel.includes(`..${sep}`) || resolve(target) === root) {
    return null;
  }
  return target;
}

/** Streams an upload body to disk atomically (temp file + rename). */
export async function saveLocalFile(
  targetPath: string,
  body: ReadableStream<Uint8Array> | null,
): Promise<number> {
  if (!body) throw new Error("Empty upload body");
  await mkdir(dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${randomUUID()}.tmp`;
  let bytes = 0;
  const counter = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      controller.enqueue(chunk);
    },
  });
  try {
    const webStream = body.pipeThrough(counter);
    await pipeline(
      Readable.fromWeb(webStream as unknown as import("node:stream/web").ReadableStream),
      createWriteStream(tmpPath),
    );
    await rename(tmpPath, targetPath);
    return bytes;
  } catch (error) {
    await rm(tmpPath, { force: true });
    throw error;
  }
}

export async function removeLocalFile(targetPath: string): Promise<void> {
  await rm(targetPath, { force: true });
}
