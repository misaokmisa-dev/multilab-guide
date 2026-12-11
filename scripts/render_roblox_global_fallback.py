#!/usr/bin/env python3
"""Render the last successful Roblox global chart into the public static fallback."""
import argparse
import json
import re
import sys
from datetime import datetime
from html import escape
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "roblox/data/global-active.json"
PAGE = ROOT / "roblox/active-ranking.html"


def render_page() -> str:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    games = data.get("games")
    if not isinstance(games, list) or len(games) != 30:
        raise ValueError("global-active.json must contain exactly 30 games")
    raw_updated = data.get("updatedAt")
    if not isinstance(raw_updated, str):
        raise ValueError("global-active.json is missing updatedAt")
    updated = datetime.fromisoformat(raw_updated.replace("Z", "+00:00")).astimezone(ZoneInfo("Asia/Tokyo"))
    stamp = updated.strftime("%Y/%m/%d %H:%M")
    status = (
        '<p class="rb-seo-source" id="rb-seo-active-status" role="status" '
        'aria-live="polite" aria-atomic="true" data-updated-at="'
        + escape(raw_updated, quote=True)
        + '">保存済み公式チャート（現在の人数ではありません）：'
        + stamp
        + ' JST。ページ表示時に最新APIを再取得します。最新値の取得に失敗した場合は、この保存値を参考表示します。</p>'
    )
    rows = []
    for index, game in enumerate(games, 1):
        place_id = str(game.get("placeId", ""))
        universe_id = str(game.get("universeId", ""))
        if not place_id.isdigit() or not universe_id.isdigit():
            raise ValueError(f"Invalid placeId/universeId at rank {index}")
        playing = game.get("playing")
        if isinstance(playing, bool) or not isinstance(playing, (int, float)) or playing < 0:
            raise ValueError(f"Invalid player count at rank {index}")
        proxy = f"/api/roblox-icon?universeId={universe_id}"
        icon = game.get("icon")
        if not isinstance(icon, str) or not icon.startswith("https://tr.rbxcdn.com/"):
            icon = proxy
            fallback = ""
        else:
            fallback = f' data-fallback-src="{escape(proxy, quote=True)}"'
        name = escape(str(game.get("name") or game.get("officialName") or "ROBLOXゲーム"))
        rows.append(
            '<li class="rb-seo-rank-item"><span class="rb-seo-rank-num">'
            + f"{index:02d}"
            + '</span><img class="rb-seo-game-icon rb-seo-rank-thumb" src="'
            + escape(icon, quote=True)
            + '" data-universe-id="'
            + universe_id
            + '"'
            + fallback
            + ' loading="'
            + ("eager" if index <= 4 else "lazy")
            + '" decoding="async" referrerpolicy="no-referrer" alt=""><div><h3>'
            + name
            + '</h3><p>取得時点の同時プレイヤー数：<b>'
            + f"{round(playing):,}"
            + '人</b></p></div><a class="rb-active-visit" href="https://www.roblox.com/games/'
            + place_id
            + '" rel="nofollow noopener noreferrer" target="_blank">プレイ ↗</a></li>'
        )
    page = PAGE.read_text(encoding="utf-8")
    status_pattern = r'<p\b[^>]*id="rb-seo-active-status"[^>]*>.*?</p>'
    list_pattern = r'<ol\b[^>]*id="rb-seo-active-list"[^>]*>.*?</ol>'
    page, status_count = re.subn(status_pattern, status, page, count=1, flags=re.S)
    page, list_count = re.subn(
        list_pattern,
        '<ol class="rb-seo-rank-list" id="rb-seo-active-list" aria-live="polite" aria-busy="false">'
        + "".join(rows)
        + "</ol>",
        page,
        count=1,
        flags=re.S,
    )
    if status_count != 1 or list_count != 1:
        raise ValueError("Could not locate the ROBLOX static fallback anchors")
    page = re.sub(r"(/roblox/seo-pages\\.css\\?v=)[^\\\"]+", r"\\g<1>20261211resilience1", page)
    page = re.sub(r"(/roblox/seo-active\\.js\\?v=)[^\\\"]+", r"\\g<1>20261211resilience1", page)
    return page


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="fail if the static fallback is stale")
    args = parser.parse_args()
    expected = render_page()
    current = PAGE.read_text(encoding="utf-8")
    if args.check:
        if current != expected:
            print("ROBLOX static ranking fallback is stale; run scripts/render_roblox_global_fallback.py")
            return 1
        print("ROBLOX static ranking fallback matches global-active.json")
        return 0
    PAGE.write_text(expected, encoding="utf-8")
    print("Rendered 30 ROBLOX fallback rows from global-active.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
