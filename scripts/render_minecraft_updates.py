"""Render both public update summaries from the same verified release records.

Edit minecraft/strategy/updates/releases.json, then run this script and --check.
Include sitemap.xml in a partial checkout to sync the two lastmod dates too.
Dates are those printed in the official changelog. Only add 'japan' when
an official Japanese date exists. Never promote a test release by renaming it.
The feature and its practical article change only for a new content drop.
"""
from datetime import date, datetime, timedelta, timezone
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import json
import re

BASE = Path(__file__).resolve().parents[1] / "minecraft/strategy"
SITEMAP = BASE.parents[1] / "sitemap.xml"
ROUTE = "/minecraft/strategy/updates/"
URL = "https://mlabg.com" + ROUTE
GUIDE_URL = URL.removesuffix("updates/")
DATA = BASE / "updates/releases.json"
CHANNELS = {"java": "Java版", "bedrock": "統合版",
            "java-test": "Java版", "bedrock-test": "統合版"}
JST = timezone(timedelta(hours=9))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def official(url, image=False):
    u = urlsplit(url)
    require(u.scheme == "https" and u.netloc in ("www.minecraft.net", "feedback.minecraft.net"),
            "An official Minecraft URL is required")
    if image:
        require(u.netloc == "www.minecraft.net" and u.path.startswith("/content/dam/minecraftnet/")
                and re.search(r"\.(jpg|jpeg|png|webp)$", u.path, re.I), "Invalid official illustration")
    else:
        require(re.match(r"^/(?:[a-z]{2}-[a-z]{2}/(?:article|updates)/[^\s]+|hc/en-us/articles/\d+)", u.path), "Use a direct source")
    return escape(url, quote=True)


def validate(data):
    review = datetime.fromisoformat(data["reviewed"])
    require(review.utcoffset() == timedelta(hours=9) and review <= datetime.now(JST), "Invalid review time")
    feature = data["feature"]
    official(feature["photo"], image=True)
    for key in ("source", "announcement"):
        official(feature[key])
    for key in ("name", "english", "lead", "caption", "alt"):
        require(feature[key].strip(), "Empty feature field")
    require(date.fromisoformat(feature["date"]) <= review.date(), "Unreleased feature")
    seen, sources, latest, previous = set(), set(), {}, {}
    for item in data["releases"]:
        channel, version = item["channel"], item["version"]
        require(channel in CHANNELS and (channel, version.casefold()) not in seen, "Invalid channel or duplicate release")
        seen.add((channel, version.casefold()))
        require(item["source"] not in sources, "Duplicate changelog URL")
        sources.add(item["source"])
        official(item["source"])
        require(10 <= len(item["summary"].strip()) <= 320, "Write a short, concrete summary")
        stable = re.fullmatch(r"\d+\.\d+(?:\.\d+){0,2}", version)
        if channel.endswith("-test"):
            if channel == "java-test":
                require(re.fullmatch(r"\d+\.\d+(?:\.\d+)? (?:Release Candidate|Pre-Release|Snapshot) \d+|\d{2}w\d{2}[a-z]", version, re.I), "Bad Java test build")
            else:
                require(re.fullmatch(r"(?:Preview|Beta) \d+\.\d+(?:\.\d+){1,2}", version, re.I), "Bad Bedrock test build")
        else:
            require(stable and not re.search(r"preview|beta|snapshot|pre-release|release-candidate", item["source"], re.I), "Unverified stable build")
        day = date.fromisoformat(item["date"])
        require(day <= review.date(), "Unpublished entry")
        if item.get("japan"):
            local = date.fromisoformat(item["japan"])
            require(abs(day-local).days <= 1 and local <= review.date(), "Invalid local date")
        if channel in previous:
            require(item["date"] <= previous[channel]["date"], "Put new builds before earlier ones")
            if stable:
                require(tuple(map(int, version.split("."))) < tuple(map(int, previous[channel]["version"].split("."))), "Version rollback")
        else:
            latest[channel] = item
        previous[channel] = item
    require(set(latest) == set(CHANNELS), "All four channels are required")
    return latest


def jp(d, year=True):
    dt = date.fromisoformat(d)
    return (f"{dt.year}年" if year else "") + f"{dt.month}月{dt.day}日"


def link(url, label, cls="mu-source"):
    return f'<a class="{cls}" href="{official(url)}" target="_blank" rel="noopener noreferrer">{escape(label)} <span aria-hidden="true">↗</span></a>'


def search_head(title, description, *, article=None):
    """Use plain text for structured data and escape once for HTML."""
    trail = [("マイクラTOP", "https://mlabg.com/minecraft/"), ("攻略ガイド", GUIDE_URL)]
    if article:
        trail.append(("最新アップデート情報", URL))
        page = {"@type": "TechArticle", "headline": title,
                "mainEntityOfPage": {"@type": "WebPage", "@id": URL},
                "author": {"@type": "Organization", "name": "MULTI LAB GUIDE"}, **article}
    else:
        page = {"@type": "CollectionPage", "name": title, "url": GUIDE_URL}
    page.update(description=description, inLanguage="ja-JP")
    breadcrumbs = {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": pos, "name": name, "item": url}
        for pos, (name, url) in enumerate(trail, 1)
    ]}
    graph = {"@context": "https://schema.org", "@graph": [page, breadcrumbs]}
    structured = json.dumps(graph, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    url = trail[-1][1]
    title, desc = escape(title), escape(description)
    modified = f'<meta property="article:modified_time" content="{escape(article["dateModified"])}">\n' if article else ""
    return f'''<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="MULTI LAB GUIDE"><meta property="og:locale" content="ja_JP">
<meta property="og:type" content="{"article" if article else "website"}"><meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
{modified}<script type="application/ld+json">{structured}</script>'''


def render(data):
    latest = validate(data)
    stamp = data["reviewed"]
    review = f'<time datetime="{stamp}">{jp(stamp[:10])} 更新</time>'
    raw = data["feature"]
    feature = {k:escape(v) for k,v in raw.items()}
    versions = {k:escape(v["version"]) for k,v in latest.items()}
    guide_head = search_head(
        "【マイクラ】攻略ガイド｜アイテム図鑑・レアモブ・便利ツール",
        "マインクラフトのアイテム図鑑で入手方法やクラフトレシピを検索。レアモブの出現条件や統合版・Java版の最新アップデートを調べられます。スライムチャンク検索やネザー座標計算も使えます。")
    bedrock, java = latest["bedrock"]["version"], latest["java"]["version"]
    head = search_head(
        f"【マイクラ】最新アップデートの変更点｜統合版{bedrock}・Java版{java}",
        f'最新バージョンは統合版{bedrock}とJava版{java}。大型アプデ「{raw["name"]}」は日本時間{jp(raw["date"])}配信。{raw["lead"]}',
        article={"dateModified": stamp, "citation": [r["source"] for r in latest.values()]
                 + [raw["source"], raw["announcement"]]})
    photo = f'''<figure class="mu-shot">
<a class="mu-zoom" href="{feature['photo']}" aria-label="{feature['alt']}を拡大"><img src="{feature['photo']}" width="1280" height="720" fetchpriority="high" decoding="async" referrerpolicy="no-referrer" alt="{feature['alt']}"></a>
<figcaption>{feature['caption']} {link(raw['source'],'画像引用元　Minecraft公式')} <small>© Mojang AB</small></figcaption>
</figure>'''
    badges = "".join(f'<span class="mu-ver">{CHANNELS[k]} <b>{versions[k]}</b></span>' for k in ("bedrock","java"))
    testline = f'<span>Java版 {versions["java-test"]}</span> <span>統合版 {versions["bedrock-test"]}</span>'
    preview = f'''<section class="mc-news mu-lead mu-brief" id="mc-news" aria-labelledby="mc-news-heading">
<div class="mu-copy"><div class="mu-ribbon"><span class="mu-live">正式版</span>{review}</div>
<h2 id="mc-news-heading"><a href="{ROUTE}">最新アップデート情報</a></h2>
<div class="mu-releases">{badges}</div>
<p>{feature["lead"]}</p>
<a class="mu-primary" href="{ROUTE}">配信日と変更点を見る <span aria-hidden="true">→</span></a>
</div>{photo}
<div class="mu-testing-strip"><span class="mu-lab">テスト版</span><span class="mu-tracks">{testline}</span><a href="{ROUTE}#latest-builds">変更点を見る <span aria-hidden="true">→</span></a></div></section>'''
    hero = f'''<section class="mu-lead" aria-labelledby="mu-title">
<div class="mu-copy"><div class="mu-ribbon"><span class="mu-live">正式版</span>{review}</div>
<h1 id="mu-title"><span>マイクラ</span><span>最新アップデート情報</span></h1>
<div class="mu-releases">{badges}</div>
<p class="mu-drop"><strong>{feature["name"]}</strong> <span>{feature["english"]}</span></p>
<p>{feature["lead"]}</p>
<div class="mu-when">{link(raw["announcement"],jp(raw["date"])+" 配信（日本時間）")}</div></div>
{photo}
</section>'''
    def entry(item, history=False):
        channel = item["channel"]
        build = escape(item["version"])
        test = channel.endswith("-test")
        label = "テスト版" if test else "正式版"
        id_ = ""
        if not history:
            id_ = ' id="' + {"bedrock-test":"bedrock-preview","java-test":"java-test","bedrock":"bedrock-stable","java":"java-stable"}[channel]+'"'
        extra = ""
        if item.get("details"):
            points = "".join(f"<li>{escape(p)}</li>" for p in item["details"])
            extra = f'<details><summary>その他の修正を読む</summary><ul>{points}</ul></details>'
        actual = item.get("japan",item["date"])
        when = jp(actual, history or actual[:4]!=stamp[:4]) + ("（日本時間）" if "japan" in item else "（公式表記）")
        tag = "mu-lab" if test else "mu-live"
        url = link(item["source"],"公式変更履歴")
        return f'''<article{id_} class="mu-entry" data-build="{channel}" data-version="{build}">
<div class="mu-ribbon"><span class="{tag}">{label}</span><time datetime="{actual}">{when}</time></div>
<h3>{CHANNELS[channel]} <span>{build}</span></h3><p>{escape(item["summary"])}</p>{extra}{url}</article>'''
    stable = ''.join(entry(latest[k]) for k in ('bedrock','java'))
    tests = ''.join(entry(latest[k]) for k in ('java-test','bedrock-test'))
    others = [r for r in data["releases"] if r not in latest.values()]
    others.sort(key=lambda r:r.get("japan",r["date"]),reverse=True)
    history = "\n".join(entry(r,True) for r in others)
    return {"guide-head":guide_head, "head":head, "brief":preview, "hero":hero, "stable":stable, "testing":tests, "history":history}


def outputs(data):
    blocks = render(data)
    files = {}
    for path, names in ((BASE/"index.html",["guide-head","brief"]),(BASE/"updates/index.html",["head","hero","stable","testing","history"])):
        text = path.read_text(encoding="utf-8")
        for name in names:
            begin, end = f"<!-- mc:{name} -->", f"<!-- /mc:{name} -->"
            require(text.count(begin)==text.count(end)==1 and text.index(begin)<text.index(end), "Missing render boundary: "+name)
            text = text.split(begin)[0]+begin+"\n"+blocks[name]+"\n"+end+text.split(end)[1]
        files[path]=text
    return files


def sitemap_dates(xml, reviewed):
    """Advance just the two guide entries, preserving any newer editorial dates."""
    day = reviewed[:10]
    for url in (GUIDE_URL, URL):
        tag = rf'(<loc>{re.escape(url)}</loc>\s*<lastmod>)(\d{{4}}-\d{{2}}-\d{{2}})(</lastmod>)'
        xml, count = re.subn(tag, lambda m: m[1] + max(m[2], day) + m[3], xml)
        require(count == 1, "Expected one sitemap date for " + url)
    return xml


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    check=parser.parse_args().check
    data = json.loads(DATA.read_text(encoding="utf-8"))
    rendered = outputs(data)
    if SITEMAP.exists():
        rendered[SITEMAP] = sitemap_dates(SITEMAP.read_text(encoding="utf-8"), data["reviewed"])
    changed=[p for p,text in rendered.items() if p.read_text(encoding="utf-8")!=text]
    if check and changed:
        raise SystemExit("Rebuild update files: "+", ".join(map(str,changed)))
    for path in changed:
        path.write_text(rendered[path], encoding="utf-8")
    print(f"{len(rendered)} files checked, {len(changed)} rebuilt.")
