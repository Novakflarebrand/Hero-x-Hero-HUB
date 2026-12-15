#!/usr/bin/env python3
"""Detect new HERO x HERO developer-post links and publish a review feed.

Uses only Python's standard library. It detects announcements; it does not
infer Hero availability from opening Soul Blocks or invent drop chances.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

BASE = "https://queststoredb.com/game/hero-x-hero-25431670133092051/posts"
PAGES = [BASE, BASE + "?page=2"]
STATE_PATH = Path("scanner-state.json")
FEED_PATH = Path("scanner-feed.json")


class PostParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.href: str | None = None
        self.parts: list[str] = []
        self.posts: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() != "a":
            return
        values = dict(attrs)
        href = values.get("href") or ""
        if "developer-post/" in href:
            self._finish()
            self.href = urljoin(BASE, href)
            self.parts = []

    def handle_data(self, data: str) -> None:
        if self.href is not None:
            self.parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "a" and self.href is not None:
            self._finish()

    def _finish(self) -> None:
        if self.href is None:
            return
        title = " ".join(" ".join(self.parts).split())
        path = urlparse(self.href).path.rstrip("/")
        match = re.search(r"/developer-post/(\d+)$", path)
        if title and match:
            self.posts.append({
                "id": match.group(1),
                "title": title,
                "url": self.href,
            })
        self.href = None
        self.parts = []


def fetch_posts() -> list[dict[str, str]]:
    combined: dict[str, dict[str, str]] = {}
    for page_url in PAGES:
        request = Request(
            page_url,
            headers={"User-Agent": "Hero-x-Hero-Hub-Mechaman-Scanner/1.0"},
        )
        try:
            with urlopen(request, timeout=30) as response:
                html = response.read().decode("utf-8", errors="replace")
        except (URLError, TimeoutError, OSError) as exc:
            raise RuntimeError(f"Could not read public developer-post page: {page_url}") from exc

        parser = PostParser()
        parser.feed(html)
        for post in parser.posts:
            combined.setdefault(post["id"], post)

    if not combined:
        raise RuntimeError(
            "No developer-post links were found. The source page may have changed; "
            "existing scanner data was left untouched."
        )
    return list(combined.values())


def read_json(path: Path) -> dict:
    if not path.exists():
        return {}
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
        return value if isinstance(value, dict) else {}
    except (OSError, json.JSONDecodeError):
        raise RuntimeError(f"{path} exists but could not be read as valid JSON.")


def write_json(path: Path, value: dict) -> None:
    path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main() -> int:
    posts = fetch_posts()
    timestamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
    today = datetime.now(timezone.utc).date().isoformat()

    old_state = read_json(STATE_PATH)
    state_exists = bool(old_state.get("seen_ids"))
    seen = set(old_state.get("seen_ids", []))
    current_ids = {post["id"] for post in posts}

    if state_exists:
        new_posts = [dict(post, first_seen_on=today) for post in posts if post["id"] not in seen]
        status = "updated" if new_posts else "checked"
    else:
        # First successful run creates a baseline; it does not call old posts new.
        new_posts = []
        status = "baseline"

    feed = {
        "source_name": "Quest Store DB developer-post index",
        "source_url": BASE,
        "status": status,
        "checked_at_utc": timestamp,
        "post_count": len(posts),
        "new_posts": new_posts,
        "recent_posts": posts[:8],
        "note": (
            "This feed detects developer announcements only. A new post must be "
            "reviewed to confirm whether it concerns Heroes obtainable by opening "
            "Soul Blocks, new Soul Blocks, or official drop chances. Unknown odds "
            "must remain unknown."
        ),
    }
    new_state = {
        "seen_ids": sorted(seen | current_ids),
        "last_successful_scan_utc": timestamp,
    }
    write_json(FEED_PATH, feed)
    write_json(STATE_PATH, new_state)

    print(f"Read {len(posts)} developer-post links.")
    print(f"Detected {len(new_posts)} new post(s).")
    print(f"Scanner feed updated: {FEED_PATH}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Mechaman Scanner failed safely: {exc}", file=sys.stderr)
        raise SystemExit(1)
