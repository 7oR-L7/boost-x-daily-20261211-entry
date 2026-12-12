// Boost make.fun's newest posts on X — entry validator.
// Reads POSTS.json, checks the four quote-post links, and copies
// the list into the output directory for the grader.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
const posts = data.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set();
let lastId = 0n;
for (const url of posts) {
  if (!pattern.test(url)) {
    throw new Error(`not an X post link: ${url}`);
  }
  if (seen.has(url)) {
    throw new Error(`duplicate post link: ${url}`);
  }
  seen.add(url);
  // X ids grow with time; the list is kept in posting order, so a
  // smaller id after a larger one means the list was edited wrong.
  const id = BigInt(url.split("/").pop());
  if (id < lastId) {
    throw new Error(`posts out of time order at: ${url}`);
  }
  lastId = id;
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`validated ${posts.length} boost posts`);
