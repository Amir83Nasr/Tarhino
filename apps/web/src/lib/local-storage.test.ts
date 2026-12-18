import { describe, expect, it } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  localDataDir,
  removeLocalFile,
  repoRootDir,
  resolveLocalPath,
  saveLocalFile,
} from "./local-storage";

describe("local storage paths", () => {
  it("defaults to <repo>/data and honors LOCAL_STORAGE_DIR", () => {
    expect(localDataDir({ TARHINO_REPO_ROOT: "/repo" })).toBe("/repo/data");
    expect(localDataDir({ TARHINO_REPO_ROOT: "/repo", LOCAL_STORAGE_DIR: "custom" })).toBe(
      "/repo/custom",
    );
    expect(repoRootDir({ TARHINO_REPO_ROOT: "/repo" })).toBe("/repo");
  });

  it("rejects path traversal keys", () => {
    expect(resolveLocalPath("/repo/data", "library/abc")).toBe("/repo/data/library/abc");
    expect(resolveLocalPath("/repo/data", "../secret")).toBeNull();
    expect(resolveLocalPath("/repo/data", "library/../../secret")).toBeNull();
    expect(resolveLocalPath("/repo/data", "/etc/passwd")).toBeNull();
    expect(resolveLocalPath("/repo/data", "")).toBeNull();
  });
});

describe("saveLocalFile / removeLocalFile", () => {
  it("streams a body to disk and removes it", async () => {
    const dir = await mkdtemp(join(tmpdir(), "tarhino-local-"));
    try {
      const target = resolveLocalPath(dir, "library/file-1");
      expect(target).not.toBeNull();
      const body = new Response("hello tarhino").body;
      const bytes = await saveLocalFile(target!, body);
      expect(bytes).toBe(13);
      expect(await readFile(target!, "utf8")).toBe("hello tarhino");
      await removeLocalFile(target!);
      await expect(readFile(target!, "utf8")).rejects.toThrow();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
