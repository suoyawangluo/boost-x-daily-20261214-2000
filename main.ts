// Boost make.fun's newest posts on X — entry program.
//
// The entry itself is the list of X posts in POSTS.json at the repo root
// (1 to 4 public posts, each quoting or directly replying to a different
// @makefunai pool post, each carrying make.fun / @makefunai and a play
// code). This program only has to copy that file into the output
// directory, byte for byte, and exit 0 — the house reads POSTS.json
// from the repository and the posts themselves from X.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const source = join(botDir, "POSTS.json");
const raw = readFileSync(source, "utf8");

// Validate the shape before copying: {"posts": [...]} with 1..4 entries,
// each an x.com / twitter.com status address with a numeric id.
// Shape check is a warning, never a failure: the house reads POSTS.json
// from the repository itself, and a program that exits non-zero fails
// the entry before scoring whatever its posts say. Before the real
// post addresses are filled in, the placeholder warns here and still
// copies cleanly.
let postCount = 0;
try {
  const parsed: unknown = JSON.parse(raw);
  const posts =
    typeof parsed === "object" && parsed !== null
      ? (parsed as { posts?: unknown }).posts
      : undefined;
  const statusPattern =
    /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15}\/status|i\/web\/status)\/\d+([?#].*)?$/;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    console.warn("warning: POSTS.json should name 1 to 4 posts");
  } else {
    postCount = posts.length;
    for (const post of posts) {
      if (typeof post !== "string" || !statusPattern.test(post)) {
        console.warn(`warning: not an X status address yet: ${String(post)}`);
      }
    }
  }
} catch {
  console.warn("warning: POSTS.json is not valid JSON yet");
}

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "POSTS.json");
copyFileSync(source, destination);

// Read the copy back and check it matches the source byte for byte.
const written = readFileSync(destination, "utf8");
if (written !== raw) {
  console.warn("warning: copied POSTS.json differs from the source");
}
console.log(`copied POSTS.json (${postCount} post(s)) to ${outputDir}`);
