// Entry for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261213-2000), Node 22, standard library only.
//
// The entry itself is the four X posts listed in POSTS.json: each one quotes
// or directly replies to a different newest @makefunai post, carries make.fun
// and the play code makefun-antelope-balcony-lobster in its own words, and the
// same account liked each make.fun post answered. The house reads POSTS.json
// from this repository and the posts' reposts, quotes and likes from X.
//
// This program only copies POSTS.json into the output directory and exits 0,
// deterministically, with no network access. Nothing it writes is scored.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly on a malformed list instead of handing the house a bad file:
// POSTS.json must name 1 to 4 X post addresses, all from the one account,
// with no address repeated.
const listed = JSON.parse(readFileSync(join(botDir, 'POSTS.json'), 'utf8')) as { posts?: unknown };
const posts = Array.isArray(listed.posts) ? listed.posts : [];
const address = /^https:\/\/(x|twitter)\.com\/nurhamdani_96\/status\/\d+$/;
const unique = new Set(posts);
if (
  posts.length < 1 ||
  posts.length > 4 ||
  unique.size !== posts.length ||
  !posts.every((p) => typeof p === 'string' && address.test(p))
) {
  console.error('POSTS.json must list 1 to 4 distinct https://x.com/nurhamdani_96/status/<id> addresses');
  process.exit(1);
}

// The four posts answer four different pool posts, so their own ids must
// also be four different numbers, never one post listed under two spellings
// of the host name.
const postIds = posts.map((p) => String(p).split('/status/')[1]);
if (new Set(postIds).size !== postIds.length) {
  console.error('POSTS.json lists the same post id more than once');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
