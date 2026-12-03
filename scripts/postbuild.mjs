/**
 * Cross-platform post-build step (used by `npm run build:win`).
 * Copies static assets into the standalone output so the production
 * server can serve them. Equivalent to the `cp -r` steps on macOS/Linux.
 */
import { cpSync, existsSync, mkdirSync } from "fs";

const pairs = [
  [".next/static", ".next/standalone/.next/static"],
  ["public", ".next/standalone/public"],
];

for (const [from, to] of pairs) {
  if (!existsSync(from)) {
    console.warn(`skip: ${from} not found (did you run "next build" first?)`);
    continue;
  }
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log(`copied ${from} → ${to}`);
}
console.log("standalone output ready: node .next/standalone/server.js");
