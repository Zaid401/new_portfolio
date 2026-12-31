// Sets the dashboard password: node scripts/set-admin-password.mjs
// Only the hash is saved (ADMIN_HASH in .env); the password is never stored.
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const file = process.argv[2] ?? ".env";
if (!existsSync(file)) {
  console.error(file + " not found. Run this from the project folder.");
  process.exit(1);
}

const input = createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: process.stdin.isTTY,
});
// Don't show what is typed.
input._writeToOutput = () => {};
const lines = input[Symbol.asyncIterator]();
async function ask(label) {
  process.stdout.write(label);
  const { value } = await lines.next();
  process.stdout.write("\n");
  return value ?? "";
}

const password = await ask("New dashboard password (hidden while you type): ");
const again = await ask("Type it again: ");
input.close();

if (password.length < 10) {
  console.error("Use at least 10 characters. Nothing was changed.");
  process.exit(1);
}
if (password !== again) {
  console.error("The passwords don't match. Nothing was changed.");
  process.exit(1);
}

// Must match the settings in app/[vault]/actions.ts.
const salt = randomBytes(16).toString("hex");
const key = scryptSync(password, salt, 64, { N: 131072, maxmem: 268435456 });
const line = "ADMIN_HASH=" + salt + ":" + key.toString("hex");

const text = readFileSync(file, "utf8");
const eol = text.includes("\r\n") ? "\r\n" : "\n";
const current = /^[ \t]*ADMIN_HASH[ \t]*=.*$/m;
writeFileSync(
  file,
  current.test(text)
    ? text.replace(/^[ \t]*ADMIN_HASH[ \t]*=[^\r\n]*/m, line)
    : text + (text && !text.endsWith("\n") ? eol : "") + line + eol,
);
console.log("Password changed. The new hash is saved in " + file + ".");
