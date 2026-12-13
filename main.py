#!/usr/bin/env python3
"""Same entry as main.ts, as a Python program (standard library only).

Copies POSTS.json from the repository root into the output directory and
exits 0, deterministically, with no network access. The entry is the four
X posts in POSTS.json; nothing this program writes is scored.

Local run:
    MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out python3 main.py
"""

import json
import os
import re
import shutil
import sys


def main() -> int:
    bot_dir = os.environ.get("MAKEFUN_BOT_DIR", "/bot")
    output_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    # Mirror main.ts: refuse a list that is not 1 to 4 distinct post
    # addresses from the one account, so a bad edit fails here first.
    with open(os.path.join(bot_dir, "POSTS.json"), encoding="utf-8") as fh:
        posts = json.load(fh).get("posts", [])
    pattern = re.compile(r"^https://(x|twitter)\.com/nurhamdani_96/status/\d+$")
    if not 1 <= len(posts) <= 4 or len(set(posts)) != len(posts):
        print("POSTS.json must list 1 to 4 distinct post addresses", file=sys.stderr)
        return 1
    if not all(isinstance(p, str) and pattern.match(p) for p in posts):
        print("POSTS.json holds an address that is not a post of the account", file=sys.stderr)
        return 1
    os.makedirs(output_dir, exist_ok=True)
    try:
        shutil.copyfile(
            os.path.join(bot_dir, "POSTS.json"),
            os.path.join(output_dir, "POSTS.json"),
        )
    except OSError as err:
        print(f"POSTS.json could not be copied from {bot_dir}: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
