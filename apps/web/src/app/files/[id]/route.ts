import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { NextResponse } from "next/server";

import { contentDisposition } from "@/features/library/library-file";
import { getDb } from "@/lib/db";
import { localDataDir, resolveLocalPath } from "@/lib/local-storage";
import { getS3Config, presignS3Url } from "@/lib/s3";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function streamFile(path: string, start?: number, end?: number): ReadableStream<Uint8Array> {
  const nodeStream =
    start === undefined ? createReadStream(path) : createReadStream(path, { start, end });
  return Readable.toWeb(nodeStream) as unknown as ReadableStream<Uint8Array>;
}

async function serveLocalFile(
  request: Request,
  row: { name: string; mime: string; storageKey: string },
): Promise<Response> {
  const target = resolveLocalPath(localDataDir(), row.storageKey);
  if (!target) {
    return new Response("Not Found", { status: 404 });
  }

  let fileStat;
  try {
    fileStat = await stat(target);
  } catch {
    return new Response("Not Found", { status: 404 });
  }
  if (!fileStat.isFile()) {
    return new Response("Not Found", { status: 404 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  const size = fileStat.size;
  const headers = new Headers({
    "accept-ranges": "bytes",
    "cache-control": "private, no-store",
    "content-disposition": contentDisposition(row.name, download),
    "content-type": row.mime || "application/octet-stream",
    "x-content-type-options": "nosniff",
  });

  if (download) {
    headers.set("content-length", String(size));
    return new Response(request.method === "HEAD" ? null : streamFile(target), { headers });
  }

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      const startText = match[1] ?? "";
      const endText = match[2] ?? "";
      const start = startText === "" ? Math.max(size - Number(endText), 0) : Number(startText);
      const end =
        startText === "" || endText === "" ? size - 1 : Math.min(Number(endText), size - 1);

      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start >= 0 &&
        start <= end &&
        start < size
      ) {
        headers.set("content-range", `bytes ${start}-${end}/${size}`);
        headers.set("content-length", String(end - start + 1));
        return new Response(request.method === "HEAD" ? null : streamFile(target, start, end), {
          status: 206,
          headers,
        });
      }

      headers.set("content-range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
  }

  headers.set("content-length", String(size));
  return new Response(request.method === "HEAD" ? null : streamFile(target), { headers });
}

async function handle(request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  let id: string;
  try {
    id = decodeURIComponent(rawId);
  } catch {
    return new Response("Not Found", { status: 404 });
  }

  const db = getDb();
  if (!db) {
    return new Response("Service Unavailable", { status: 503 });
  }
  const row = await db.libraryFile.findUnique({ where: { id } });
  if (!row) {
    return new Response("Not Found", { status: 404 });
  }

  const s3 = getS3Config();
  if (!s3) {
    return serveLocalFile(request, row);
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  const url = presignS3Url(s3, {
    method: "GET",
    key: row.storageKey,
    expiresIn: 3600,
    query: {
      "response-content-disposition": contentDisposition(row.name, download),
    },
  });

  const response = NextResponse.redirect(url, 307);
  response.headers.set("cache-control", "private, no-store");
  return response;
}

export async function GET(request: Request, context: RouteContext) {
  return handle(request, context);
}

export async function HEAD(request: Request, context: RouteContext) {
  return handle(request, context);
}
