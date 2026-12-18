// Legacy helper: generates a PBKDF2 hash and random session secret.
// Plain `APP_PASSWORD` is the preferred setup; this remains for APP_PASSWORD_HASH.
//   bun run auth:hash "your-password"
import { hashPassword } from "../src/lib/auth";

const password = process.argv[2];
if (!password) {
  console.error('Usage: bun run auth:hash "<password>"');
  process.exit(1);
}

const hash = await hashPassword(password);
const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");

console.log(`APP_PASSWORD_HASH="${hash}"`);
console.log(`AUTH_SECRET="${secret}"`);
