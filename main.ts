// Entry program for make.fun's boost-x-daily-20261203-0800 bounty (Node 22, standard library only).
//
// The entry itself lives on X: four posts from my account (@hazelwrenghxg), each one quoting a
// different one of make.fun's newest posts on x.com/makefunai, each carrying @makefunai and one of
// my play codes in its own words, and each pool post liked from the same account. This program's
// whole job is to hand the house the list of those posts: it copies POSTS.json from the repository
// root into the output directory and exits 0. Nothing it computes is scored.
//
// In the grader's container the repository sits at /bot and results go to /output; outside it,
// MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for those two paths:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

// Read POSTS.json once, up front. A file that cannot even be read means there is
// no entry to hand over, so fail here with the path that failed.
let raw: string;
try {
  raw = readFileSync(POSTS_PATH, 'utf8');
} catch (err) {
  console.error(`could not read POSTS.json at ${POSTS_PATH}: ${(err as Error).message}`);
  process.exit(1);
}

// Validate the shape before copying: POSTS.json must be a JSON object whose
// "posts" field is an array of post addresses. Handing over a malformed file
// would only waste the grader's run, so refuse it loudly instead.
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as SyntaxError).message}`);
  process.exit(1);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts) ||
  !(parsed as { posts: unknown[] }).posts.every((p) => typeof p === 'string')
) {
  console.error('POSTS.json is malformed: expected an object with a "posts" array of strings');
  process.exit(1);
}

// The output directory may not exist yet on a fresh run, so create it before copying.
mkdirSync(OUTPUT_DIR, { recursive: true });

const OUTPUT_PATH = join(OUTPUT_DIR, 'POSTS.json');

try {
  copyFileSync(POSTS_PATH, OUTPUT_PATH);
} catch (err) {
  // Name both ends of the failed copy: the source that could not be read and
  // the destination that was not written.
  console.error(`could not copy POSTS.json from ${POSTS_PATH} to ${OUTPUT_PATH}: ${(err as Error).message}`);
  process.exit(1);
}

console.log('POSTS.json copied to', OUTPUT_PATH);
