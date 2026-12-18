export type FileKind = "video" | "audio" | "pdf" | "image" | "other";

export interface LibraryFileMeta {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: FileKind;
  createdAt: string;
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

export function contentDisposition(name: string, download: boolean): string {
  const fallback = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const type = download ? "attachment" : "inline";
  return `${type}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

export function maxUploadBytes(env: Record<string, string | undefined> = process.env): number {
  const parsed = Number.parseInt(env.LIBRARY_MAX_UPLOAD_MB ?? "", 10);
  const mb = Number.isFinite(parsed) && parsed > 0 ? parsed : 1024;
  return mb * 1024 * 1024;
}
