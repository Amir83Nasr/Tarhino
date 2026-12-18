import { describe, expect, it } from "bun:test";

import { encodeRfc3986, getS3Config, presignS3Url, type S3Config } from "./s3";

const virtualHostConfig: S3Config = {
  endpoint: "https://s3.amazonaws.com",
  region: "us-east-1",
  bucket: "examplebucket",
  accessKeyId: "AKIAIOSFODNN7EXAMPLE",
  secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  forcePathStyle: false,
};

describe("getS3Config", () => {
  it("returns null when required env vars are missing", () => {
    expect(getS3Config({})).toBeNull();
    expect(getS3Config({ S3_ENDPOINT: "https://s3.ir-thr-at1.arvanstorage.ir" })).toBeNull();
  });

  it("defaults region and path-style when unset", () => {
    const config = getS3Config({
      S3_ENDPOINT: "https://s3.example.com",
      S3_BUCKET: "tarhino",
      S3_ACCESS_KEY_ID: "key",
      S3_SECRET_ACCESS_KEY: "secret",
    });
    expect(config).toEqual({
      endpoint: "https://s3.example.com",
      region: "us-east-1",
      bucket: "tarhino",
      accessKeyId: "key",
      secretAccessKey: "secret",
      forcePathStyle: true,
    });
  });
});

describe("encodeRfc3986", () => {
  it("encodes reserved characters", () => {
    expect(encodeRfc3986("a b/c")).toBe("a%20b%2Fc");
    expect(encodeRfc3986("!()*'")).toBe("%21%28%29%2A%27");
  });
});

describe("presignS3Url", () => {
  it("matches the AWS SigV4 presigned GET example", () => {
    const url = presignS3Url(virtualHostConfig, {
      method: "GET",
      key: "test.txt",
      expiresIn: 86400,
      now: new Date("2013-05-24T00:00:00Z"),
    });
    expect(url).toBe(
      "https://examplebucket.s3.amazonaws.com/test.txt" +
        "?X-Amz-Algorithm=AWS4-HMAC-SHA256" +
        "&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3%2Faws4_request" +
        "&X-Amz-Date=20130524T000000Z" +
        "&X-Amz-Expires=86400" +
        "&X-Amz-SignedHeaders=host" +
        "&X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404",
    );
  });

  it("uses path style and signs custom query params", () => {
    const url = presignS3Url(
      { ...virtualHostConfig, endpoint: "https://s3.example.com", forcePathStyle: true },
      {
        method: "PUT",
        key: "library/file name.mp4",
        query: { "response-content-disposition": 'inline; filename="a.mp4"' },
        now: new Date("2026-01-01T12:34:56Z"),
      },
    );
    expect(url.startsWith("https://s3.example.com/examplebucket/library/file%20name.mp4?")).toBe(
      true,
    );
    expect(url).toContain("X-Amz-Algorithm=AWS4-HMAC-SHA256");
    expect(url).toContain("response-content-disposition=");
    expect(/X-Amz-Signature=[0-9a-f]{64}$/.test(url)).toBe(true);
  });
});
