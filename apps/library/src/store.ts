import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

export type FileKind = "video" | "audio" | "pdf" | "image" | "other";

export interface LibraryFile {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: FileKind;
  createdAt: string;
}

export interface AddFileInput {
  name: string;
  mime: string;
  data: ArrayBuffer;
}

const EXTENSION_KINDS: Record<string, FileKind> = {
  mp4: "video",
  m4v: "video",
  webm: "video",
  mov: "video",
  mkv: "video",
  avi: "video",
  mp3: "audio",
  m4a: "audio",
  aac: "audio",
  wav: "audio",
  ogg: "audio",
  oga: "audio",
  opus: "audio",
  flac: "audio",
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  bmp: "image",
};

export function kindFromMime(mime: string, name: string): FileKind {
  const type = mime.toLowerCase();
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (type === "application/pdf" || name.toLowerCase().endsWith(".pdf")) return "pdf";
  if (type.startsWith("image/")) return "image";
  const dot = name.lastIndexOf(".");
  if (dot > 0) {
    const ext = name.slice(dot + 1).toLowerCase();
    const kind = EXTENSION_KINDS[ext];
    if (kind) return kind;
  }
  return "other";
}

export function sanitizeName(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? "";
  // Strip control characters while keeping Persian/Unicode names intact.
  const cleaned = base.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (cleaned || "فایل").slice(0, 200);
}

interface IndexFile {
  files: LibraryFile[];
}

export class LibraryStore {
  private readonly files = new Map<string, LibraryFile>();
  private readonly ready: Promise<void>;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(private readonly root: string) {
    this.ready = this.load();
  }

  get indexFile(): string {
    return join(this.root, "index.json");
  }

  get blobsDir(): string {
    return join(this.root, "files");
  }

  blobPath(id: string): string {
    return join(this.blobsDir, id);
  }

  private async load(): Promise<void> {
    await mkdir(this.blobsDir, { recursive: true });
    let parsed: unknown;
    try {
      parsed = JSON.parse(await readFile(this.indexFile, "utf8"));
    } catch {
      return;
    }
    const entries = (parsed as Partial<IndexFile> | null)?.files;
    if (!Array.isArray(entries)) return;
    for (const entry of entries) {
      if (isLibraryFile(entry)) {
        this.files.set(entry.id, entry);
      }
    }
  }

  private persist(): Promise<void> {
    const snapshot = JSON.stringify(
      { files: [...this.files.values()] } satisfies IndexFile,
      null,
      2,
    );
    this.writeQueue = this.writeQueue.then(async () => {
      const tmp = `${this.indexFile}.tmp`;
      await writeFile(tmp, snapshot);
      await rename(tmp, this.indexFile);
    });
    return this.writeQueue;
  }

  async list(): Promise<LibraryFile[]> {
    await this.ready;
    return [...this.files.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async get(id: string): Promise<LibraryFile | undefined> {
    await this.ready;
    return this.files.get(id);
  }

  async add(input: AddFileInput): Promise<LibraryFile> {
    await this.ready;
    const id = randomUUID();
    const file: LibraryFile = {
      id,
      name: sanitizeName(input.name),
      mime: input.mime || "application/octet-stream",
      size: input.data.byteLength,
      kind: kindFromMime(input.mime, input.name),
      createdAt: new Date().toISOString(),
    };
    await writeFile(this.blobPath(id), new Uint8Array(input.data));
    this.files.set(id, file);
    try {
      await this.persist();
    } catch (error) {
      this.files.delete(id);
      await rm(this.blobPath(id), { force: true });
      throw error;
    }
    return file;
  }

  async rename(id: string, name: string): Promise<LibraryFile | undefined> {
    await this.ready;
    const existing = this.files.get(id);
    if (!existing) return undefined;
    const updated: LibraryFile = { ...existing, name: sanitizeName(name) };
    this.files.set(id, updated);
    await this.persist();
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    await this.ready;
    if (!this.files.has(id)) return false;
    this.files.delete(id);
    await this.persist();
    await rm(this.blobPath(id), { force: true });
    return true;
  }
}

function isLibraryFile(value: unknown): value is LibraryFile {
  if (!value || typeof value !== "object") return false;
  const file = value as Record<string, unknown>;
  return (
    typeof file.id === "string" &&
    typeof file.name === "string" &&
    typeof file.mime === "string" &&
    typeof file.size === "number" &&
    typeof file.kind === "string" &&
    typeof file.createdAt === "string"
  );
}
