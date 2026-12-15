"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");

test("Minecraft update summaries and structured data match all four official release channels",()=>{
 const page=read("minecraft/strategy/index.html");
 const detail=read("minecraft/strategy/updates/index.html");
 const feed=JSON.parse(read("minecraft/strategy/updates/releases.json"));
 const items=read("minecraft/strategy/items/index.html");
 const article=JSON.parse(detail.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])["@graph"].find(o=>o["@type"]==="TechArticle");
 assert.equal(article.dateModified,feed.reviewed);
 for(const c of ["bedrock","java","bedrock-test","java-test"]){
  const row=feed.releases.find(r=>r.channel===c);
  const key=c.endsWith("-test")?"testing":"stable";
  const block=detail.split("<!-- mc:"+key+" -->")[1].split("<!-- /mc:"+key+" -->")[0];
  assert.ok(block.includes('data-build="'+c+'" data-version="'+row.version+'"'));
  assert.ok(block.includes('href="'+row.source+'"'));
  assert.ok(block.includes('datetime="'+(row.japan||row.date)+'"'));
  assert.ok(article.citation.includes(row.source));
  assert.ok(page.includes(row.version));
  if(!c.endsWith("-test")) assert.ok(article.headline.includes(row.version));
 }
 for(const html of [page,detail]){
  assert.ok(html.includes('datetime="'+feed.reviewed+'"'));
  assert.ok(html.includes('src="'+feed.feature.photo+'"'));
  assert.doesNotMatch(html,/正式版の公開は未確認|配信予定日は12月9日|Release Candidate 2が最新の開発版/);
 }
 assert.match(items,/Java版26\.4正式版までの全1,686種類/);
 assert.match(items,/2026年12月11日/);
 require("node:child_process").execFileSync("python3",["scripts/render_minecraft_updates.py","--check"]);
 require("node:child_process").execFileSync("python3",["tests/test_minecraft_updates.py"],{stdio:"pipe"});
});

test("item encyclopedia includes the Java 26.4 additions and complete static fallback",()=>{
 const page=read("minecraft/strategy/items/index.html");
 const base=read("minecraft/strategy/items/items-data.js");
 const data=read("minecraft/strategy/items/items-2026-data.js");
 const recipeText=read("minecraft/strategy/items/recipes-2026-data.js");
 assert.match(page,/方解石ブロックセット/);
 assert.match(page,/レコード「Flurry」/);
 assert.match(page,/模様入りのソウルシェール/);
 assert.ok(page.indexOf("正式版：Java 26.4")<page.indexOf('<aside class="as-slot as-inline-single"'));
 assert.equal((page.match(/class="ency-item-link"/g)||[]).length,1686);
 const js=read("minecraft/strategy/items/encyclopedia.js");
 assert.equal((page.match(/href="\/minecraft\/strategy\/items\/detail\/[^"]+\.html"/g)||[]).length,1686);
 assert.ok(js.includes('function itemUrl(i){return B+"detail/"+encodeURIComponent(i.name)+".html";}'));
 assert.match(base,/"version":"Java 26\.4"/);
 assert.match(data,/"latestStable":"26\.4"/);
 assert.match(data,/chiseled_soulshale/);
 assert.match(data,/music_disc_flurry/);
 const recipes=JSON.parse(recipeText.match(/window\.MLG_RECIPES_2026=(\{[\s\S]*\});/)[1]);
 assert.ok(recipes["1677"]);
 assert.ok(recipes["1681"]);
 for(const id of [1673,1674,1675,1676,1678,1679,1680,1682,1683,1684])assert.equal(recipes[String(id)],undefined);
 assert.doesNotMatch(page,/Snapshot 7で追加された方解石の建材セット・音楽ディスク/);
});

test("item detail static fallback and SEO title reflect real crafting availability",()=>{
 const diamond=read("minecraft/strategy/items/detail/diamond.html");
 const bedrock=read("minecraft/strategy/items/detail/bedrock.html");
 const nameTag=read("minecraft/strategy/items/detail/name_tag.html");
 const generator=read("scripts/update_item_english_names.py");
 const workflow=read(".github/workflows/update-item-seo-titles.yml");
 assert.match(diamond,/<title>【マイクラ】 ダイヤモンドの作り方と使い方<\/title>/);
 assert.match(diamond,/name="description" content="[^"]*作り方と使い方を紹介/);
 assert.match(diamond,/3×3クラフトの配置図/);
 assert.match(bedrock,/<title>【マイクラ】 岩盤の入手方法<\/title>/);
 assert.match(bedrock,/name="description" content="[^"]*入手方法を紹介/);
 assert.doesNotMatch(bedrock,/岩盤の作り方と使い方|クラフトの3×3配置図|3×3クラフトの配置図/);
 assert.match(nameTag,/recipes-2026-data\.js\?v=20261210deepfreeze2/);
 assert.match(nameTag,/名札の作り方と使い方/);
 assert.match(generator,/\(\?:クラフトの\)\?3×3/);
 assert.match(workflow,/!contains\(github\.event\.head_commit\.message, 'Standardize/);
});

test("item SEO generation keeps all 1,686 items indexable and cache-busted",()=>{
 const seo=read("scripts/update_item_seo_titles.py");
 const english=read("scripts/update_item_english_names.py");
 assert.match(seo,/len\(new\) != 182/);
 assert.match(seo,/!= 1686/);
 assert.doesNotMatch(seo,/AdSense quality review|marked noindex/);
 assert.match(seo,/canonical_entries/);
 assert.match(seo,/canonical_item_urls/);
 assert.match(english,/VERSION = "20261210deepfreeze2"/);
 assert.match(english,/texture-index-2026\.js/);
 const sitemap=read("sitemap.xml");
 const itemUrls=[...sitemap.matchAll(/<loc>(https:\/\/mlabg\.com\/minecraft\/strategy\/items\/detail\/[^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.equal(itemUrls.length,1686);
 assert.equal(new Set(itemUrls).size,1686);
 assert.ok(itemUrls.every(url=>url.endsWith(".html")));
});

test("MOD ranking uses a current Java 26.4-compatible Modrinth top 100 and keeps curated subsets dated",()=>{
 const main=read("minecraft/mod-ranking.html");
 const adventure=read("minecraft/mod-ranking-adventure.html");
 const utility=read("minecraft/mod-ranking-utility.html");
 for(const page of [main,adventure,utility]){
  assert.match(page,/id="md-refresh-downloads"/);
  assert.match(page,/aria-live="polite"/);
  assert.match(page,/<option value="26\.4\.1-rc-1">26\.4\.1 RC1（テスト版）<\/option>/);
  assert.match(page,/<option value="26\.4">26\.4（正式版）<\/option>/);
 }
 assert.match(main,/2026年12月11日/);
 assert.match(main,/Java版26\.4正式版に対応する累計ダウンロード上位100件/);
 assert.match(main,/Java版26\.4正式版に対応するMODの累計ダウンロード上位100件を比較/);
 assert.match(main,/mod-data\.js\?v=20261211snapshot1/);
 assert.match(main,/mod-ranking\.js\?v=20261211snapshot1/);
 assert.match(main,/保存スナップショット：2026年12月11日/);
 assert.match(adventure,/保存スナップショット：2026年10月26日/);
 assert.match(utility,/保存スナップショット：2026年10月26日/);
 assert.match(adventure,/Modrinth全体の最新TOP100ではありません/);
 assert.match(utility,/Modrinth全体の最新TOP100ではありません/);
 const source=read("minecraft/mod-data.js");
 const data=JSON.parse(source.match(/window\.MLG_MOD_DATA=(\{[\s\S]*?\});/)[1]);
 assert.equal(data.asOf,"2026-12-11");
 assert.equal(data.categoryAsOf.all,"2026-12-11");
 assert.equal(data.categoryAsOf.utility,"2026-10-26");
 assert.equal(data.categoryAsOf.play,"2026-10-26");
 assert.equal(data.lists.all.length,100);
 assert.equal(new Set(data.lists.all.map(x=>x.slug)).size,100);
 assert.equal(data.lists.all[0].slug,"fabric-api");
 assert.ok(data.lists.all.every((x,i,a)=>i===0||a[i-1].downloads>=x.downloads));
 const js=read("minecraft/mod-ranking.js");
 assert.match(js,/snapshot\.categoryAsOf\?\./);
 assert.match(js,/item\.downloads=live\.downloads/);
});

test("ROBLOX static catalog is not blocked by optional stats and live calls time out",()=>{
 const app=read("roblox/app.js");
 const active=read("roblox/active.js");
 const page=read("roblox/index.html");
 assert.match(app,/catalogPromise/);
 assert.match(app,/filter\(x=>\/\^\\d\+\$\/\.test/);
 assert.match(app,/feedPromise/);
 assert.match(app,/fetchWithTimeout/);
 assert.match(active,/fetchWithTimeout/);
 assert.match(active,/10000/);
 assert.match(active,/6000/);
 assert.match(page,/id="freshness"[^>]*aria-live="polite"/);
 assert.match(app,/if\(mode==="short"\)return minutes<=15/);
 assert.match(app,/if\(mode==="long"\)return minutes>=25/);
 assert.doesNotMatch(app,/discoveryRank\)\s*<=\s*100/);
 assert.match(page,/「短時間」は15分以内、「じっくり」は25分以上/);
});

test("device diagnosis is server-rendered in place and rankings disclose their methodology",()=>{
 const hub=read("devices/index.html");
 const home=read("index.html");
 assert.match(home,/ゲーミングPC 独自比較/);
 assert.match(home,/モニター 独自比較/);
 assert.match(home,/マウス 独自比較/);
 assert.match(home,/ROBLOX期間平均・同接ランキング/);
 assert.doesNotMatch(home,/ゲーミングPC 売れ筋|モニター 売れ筋|マウス 売れ筋/);
 assert.match(hub,/<title>【毎日更新】/);
  assert.match(read("devices/extras.html"),/<title>【毎日更新】/);
 assert.match(hub,/販売台数ランキングではありません/);
 const script=read("devices/device-choice.js");
 assert.ok(hub.indexOf('aria-label="ゲーミングPCスペック診断"')<hub.indexOf('class="mlg-command-deck'));
 assert.match(script,/if\(!old\)hero\.after/);
 for(const path of ["devices/gaming-pc.html","devices/gaming-laptop.html","devices/monitors.html","devices/mice.html","devices/keyboards.html","devices/audio.html"]){
  const page=read(path);
  assert.match(page,/<title>【毎日更新】[^<]*比較ランキング/);
  assert.match(page,/Amazonの最新レビュー評価は未確認の場合/);
  assert.match(page,/dv-ranking-method-note/);
  assert.doesNotMatch(page,/rank-review-star-wrap|rank-review-star-base|★★★★★/);
  assert.match(page,/rank-review-unavailable/);
  assert.doesNotMatch(page,/売れ筋ランキング/);
  assert.match(page,/独自比較ランキング TOP10/);
 }
});

test("device specification rows remain independent semantic groups",()=>{
 for(const path of ["devices/gaming-pc.html","devices/gaming-laptop.html"]){
  const page=read(path);
  assert.equal(page.includes('</dd><div class="rank-feature-row">'),false,path+" contains a nested feature row");
 }
});
test("homepage carousel leaves enough time to read and respects reduced motion",()=>{
 const slider=read("home-hero-slider.js");
 assert.match(slider,/const duration=7000/);
 assert.match(slider,/prefers-reduced-motion/);
 assert.match(slider,/aria-pressed/);
});

test("audio affiliate hero uses the promoted partner brand image",()=>{
 const audio=read("devices/audio.html");
 assert.match(audio,/api\.myearfun\.com\/image\/product\/587ip79ofvy\.jpg/);
 assert.match(audio,/EarFun公式「Air Pro 4」製品画像/);
});

test("fixed bottom ad reserves scroll space only when visible",()=>{
 const js=read("ad-system.js");
 const css=read("ad-system.css");
 assert.match(js,/mlg-has-fixed-ad/);
 assert.match(js,/getComputedStyle\(bottom\)\.display/);
 assert.match(js,/MutationObserver/);
 assert.match(css,/body\.mlg-has-fixed-ad\{padding-bottom:calc\(148px/);
 assert.match(css,/padding-bottom:calc\(138px/);
});

test("mobile browser chrome matches the white navigation bar",()=>{
 assert.match(read("index.html"),/name="theme-color" content="#ffffff"/);
});

test("ROBLOX global ranking fallback is synchronized with its saved official snapshot",()=>{
 const data=JSON.parse(read("roblox/data/global-active.json"));
 const page=read("roblox/active-ranking.html");
 const workflow=read(".github/workflows/update-roblox-global.yml");
 assert.equal((page.match(/class="rb-seo-rank-item"/g)||[]).length,30);
 assert.ok(page.includes('data-updated-at="'+data.updatedAt+'"'));
 assert.ok(page.includes(data.games[0].name));
 assert.ok(page.includes(data.games[0].playing.toLocaleString("ja-JP")));
 assert.match(page,/id="rb-seo-active-list"[^>]*aria-live="polite"/);
 assert.match(page,/id="rb-seo-active-status"[^>]*role="status"[^>]*aria-live="polite"/);
 assert.match(workflow,/render_roblox_global_fallback\.py/);
 assert.match(workflow,/git add roblox\/data\/global-active\.json roblox\/active-ranking\.html/);
 assert.match(read("scripts/render_roblox_global_fallback.py"),/--check/);
 assert.match(page,/保存済み公式チャート（現在の人数ではありません）/);
 assert.match(read("scripts/render_roblox_global_fallback.py"),/現在の人数ではありません/);
});

test("ROBLOX ranking loading states and result counts are announced accessibly",()=>{
 const page=read("roblox/index.html"),app=read("roblox/app.js"),active=read("roblox/active.js"),seo=read("roblox/seo-active.js");
 assert.match(page,/id="rb-count"[^>]*role="status"[^>]*aria-live="polite"/);
 assert.match(page,/data-tab="week"[^>]*><span>過去7日<\/span>/);
 assert.match(page,/data-tab="month"[^>]*><span>過去30日<\/span>/);
 assert.match(page,/id="rb-ranking-method"[^>]*role="status"/);
 assert.match(page,/id="rb-grid-extra"[^>]*aria-live="polite"/);
 assert.match(page,/aria-controls="rb-grid-extra"/);
 assert.match(app,/function updateRankingMethod\(measured\)/);
 assert.match(app,/過去7日間の平均同時プレイヤー数/);
 assert.match(app,/ゲーム統計最終取得/);
 assert.match(app,/chosen\.slice\(20,state\.limit\)/);
 assert.match(app,/active-ranking\.html/);
 assert.match(page,/id="rb-grid"[^>]*aria-busy="true"/);
 assert.match(app,/setAttribute\("aria-busy","false"\)/);
 assert.match(page,/id="rb-active-view"[^>]*aria-busy="true"/);
 assert.match(active,/activeView\?\.setAttribute\("aria-busy","true"\)/);
 assert.match(active,/activeView\?\.setAttribute\("aria-busy","false"\)/);
 assert.match(seo,/box\.setAttribute\("aria-busy","true"\)/);
 assert.match(seo,/box\.setAttribute\("aria-busy","false"\)/);
});


test("ROBLOX candidate discovery refreshes daily and fails closed on weak source coverage",()=>{
 const script=read("scripts/expand_roblox_catalog.py");
 const workflow=read(".github/workflows/expand-roblox-catalog.yml");
 assert.match(script,/from datetime import datetime, timezone, timedelta/);
 assert.match(script,/JST=timezone\(timedelta\(hours=9\)\)/);
 assert.match(script,/successful_genres/);
 assert.match(script,/len\(found\)<80/);
 assert.match(script,/len\(successful_genres\)<5/);
 assert.match(script,/datetime\.now\(timezone\.utc\)\.astimezone\(JST\)/);
 assert.doesNotMatch(script,/original\["date"\]\s*=\s*["']2026-10-26["']/);
 assert.match(workflow,/cron: '15 0 \* \* \*'/);
 assert.match(workflow,/concurrency:/);
});

test("ROBLOX popular and global rankings disclose stale/fallback data",()=>{
 const app=read("roblox/app.js"),active=read("roblox/active.js");
 assert.match(app,/age>8\*60\*60\*1000/);
 assert.match(app,/更新遅延・最終取得/);
 assert.match(app,/classList\.toggle\("is-stale",stale\)/);
 assert.match(active,/function setFreshness\(message,stale=false\)/);
 assert.match(active,/現在の人数ではありません/);
 assert.match(active,/公式の最新値を取得できませんでした/);
});

test("mobile device rankings and Minecraft category tiles remain readable on narrow screens",()=>{
 const device=read("devices/ranking-theme.css"),items=read("minecraft/strategy/items/encyclopedia.css");
 assert.match(device,/@media\(max-width:680px\)/);
 assert.match(device,/@media\(max-width:380px\)/);
 assert.match(device,/grid-template-columns:minmax\(0,1fr\)/);
 assert.match(device,/font-size:15px/);
 assert.match(device,/min-height:48px/);
 assert.match(items,/MOBILE CATEGORY LEGIBILITY/);
 assert.match(items,/min-height:88px/);
 assert.match(items,/flex:0 0 48px!important/);
});

test("device review disclosure no longer claims stale November 2 rating data",()=>{
 const pages=["devices/gaming-pc.html","devices/gaming-laptop.html","devices/monitors.html","devices/mice.html","devices/keyboards.html","devices/audio.html"];
 for(const path of pages){
  const page=read(path);
  assert.match(page,/Amazonの星評価・レビュー件数は最新の認証済みデータを確認できないため表示していません/);
  assert.doesNotMatch(page,/Amazon星評価・件数は2026年11月2日に確認した参考情報です/);
  assert.match(page,/ranking-theme\.css\?v=20261211touch2/);
 }
 assert.match(read("minecraft/strategy/items/index.html"),/encyclopedia\.css\?v=20261211touch1/);
});


test("Minecraft strategy overview keeps test releases, articles and advertising separate",()=>{
 const page=read("minecraft/strategy/index.html");
 const brief=page.split("<!-- mc:brief -->")[1].split("<!-- /mc:brief -->")[0];
 const stable=brief.split('class="mu-testing-strip"')[0];
 const test=brief.split('class="mu-testing-strip"')[1];
 assert.match(stable,/正式版/);
 assert.doesNotMatch(stable,/Preview|Release Candidate|Snapshot|Pre-Release/);
 assert.match(test,/テスト版/);
 assert.match(test,/updates\/#latest-builds/);
 assert.doesNotMatch(brief,/<aside|data-admax-id|as-mosaic|<a [^>]*>(?:(?!<\/a>).)*<a /s);
 assert.ok(brief.includes('class="mu-primary" href="/minecraft/strategy/updates/"'));
 assert.equal((brief.match(/class="mu-ver"/g)||[]).length,2);
 assert.match(page,/\/minecraft\/tools\/world-quests/);
 assert.match(page,/\/minecraft\/strategy\/items\//);
});

test("item SEO generator and sitemap audit agree on canonical .html URLs",()=>{
 const generator=read("scripts/update_item_seo_titles.py");
 const audit=read("scripts/seo-audit.cjs");
 assert.match(generator,/def change_canonical\(path: Path, slug: str\)/);
 assert.match(generator,/items\/detail\/\{slug\}\.html/);
 assert.match(generator,/if change_canonical\(path, slug\)/);
 assert.match(audit,/function isNoindex\(s\)/);
 assert.match(audit,/else if\(c!==url\)/);
 assert.match(audit,/noncanonicalSitemapUrls:wrong\.map/);
 assert.match(audit,/rare-mobs/);
 assert.match(audit,/declared\.slice\(0,-5\)/);
 assert.match(audit,/noncanonicalSitemapUrls:wrong\.map/);
 const globalWorkflow=read('.github/workflows/update-roblox-global.yml');
 assert.match(globalWorkflow,/roblox\/data\/catalog\.json/);
});


test("Cloudflare production deployment is serialized and dry-run validated",()=>{
 const workflow=read(".github/workflows/deploy-cloudflare-worker.yml");
 assert.match(workflow,/branches:\s*\[main\]/);
 assert.match(workflow,/group:\s*cloudflare-production/);
 assert.match(workflow,/CLOUDFLARE_API_TOKEN/);
 assert.match(workflow,/deploy --config wrangler\.jsonc --dry-run/);
 assert.match(workflow,/command:\s*deploy --config wrangler\.jsonc/);
 assert.match(workflow,/wranglerVersion: '3\.90\.0'/);
});


test("ROBLOX static fallback no longer exposes an obsolete candidate date and cache-busts freshness scripts",()=>{
 const page=read("roblox/index.html");
 assert.doesNotMatch(page,/2026年10月26日選定/);
 assert.match(page,/候補カタログの更新日を基準/);
 assert.match(page,/app\.js\?v=20261209metric2/);
 assert.match(page,/active\.js\?v=20261209freshness1/);
});


test("ROBLOX per-game statistics older than eight hours are hidden and labeled",()=>{
 const app=read("roblox/app.js"),css=read("roblox/roblox.css");
 assert.ok(app.includes("const METRIC_MAX_AGE_MS=8*60*60*1000"));
 assert.ok(app.includes("function isFreshMetric"));
 assert.ok(app.includes("metricStale:true"));
 assert.ok(app.includes("人数データ未更新"));
 assert.ok(app.includes("古い人数・評価は非表示"));
 assert.ok(css.includes("min-width:44px;min-height:44px"));
 assert.ok(css.includes("min-height:48px"));
});

test("Minecraft tool directory labels all seven tools and numbers the six core tools in order",()=>{
 const page=read("minecraft/tools/index.html");
 assert.ok(page.includes("7つの無料ツールを使い分ける"));
 for(const label of ["04 / FARM STUDIO","05 / MATERIAL PLANNER","06 / ITEM ID"])assert.ok(page.includes(label));
 assert.ok(!page.includes("06 / FARM STUDIO")&&!page.includes("04 / MATERIAL PLANNER")&&!page.includes("05 / ITEM ID"));
});

test("Minecraft MOD server availability note is checked against the current official status",()=>{
 const page=read("minecraft/mods/index.html");
 const guide=read("minecraft/server-guide/index.html");
 assert.ok(page.includes("2026年12月15日確認"));
 assert.ok(page.includes("ConoHa for GAMEとXServer VPS for Gameは新規受付を一時停止"));
 assert.ok(page.includes('href="/minecraft/server-guide/"'));
 assert.ok(guide.includes("https://game.conoha.jp/ems/")&&guide.includes("view_id=20182"));
 assert.ok(guide.includes("既存契約者はサーバーの追加が可能"));
 assert.ok(!page.includes("空きが非常に少ない状況です"));
 assert.ok(!page.includes("2026年11月6日確認"));
});

test("Minecraft hub pages provide a keyboard skip link past the sticky navigation",()=>{
 const css=read("global-site-header.css");
 assert.ok(css.includes(".mlg-skip-link{"));
 assert.ok(css.includes("@media(prefers-reduced-motion:reduce)"));
 for(const path of ["minecraft/index.html","minecraft/strategy/index.html","minecraft/strategy/updates/index.html","minecraft/mods/index.html","minecraft/tools/index.html","minecraft/strategy/items/index.html"]){
  const page=read(path);
  assert.ok(page.includes('<a class="mlg-skip-link" href="#main">本文へ移動</a>'),path+" missing skip link");
  assert.match(page,/<main[^>]*id="main"[^>]*tabindex="-1"/,path+" main target must receive focus");
 }
});

test("homepage carousel CTA keeps a 44px minimum touch target at tablet widths",()=>{
 const css=read("home-hero-slider.css");
 assert.ok(css.includes(".mlg-home-slide-cta{"));
 assert.ok(!css.includes("min-height:38px"));
});


test("daily UX CSS and script changes use fresh cache keys on affected pages",()=>{
 const home=read("index.html"),roblox=read("roblox/index.html");
 const manifest=read("scripts/apply_overdrive_all_pages.py");
 for(const key of ["PLAY_CSS","PLAY_JS"]){
  const asset=manifest.split(key+'="')[1].split('"')[0];
  assert.match(asset,/^\/playroom\.(css|js)\?v=\d{8}[a-z]+\d+$/);
  assert.ok(home.includes('"'+asset+'"'),key+" cache key must match the shared release");
 }
 assert.ok(!home.includes("home-hero-slider.css"));
 assert.ok(home.includes("/assets/home/covers-v1.webp"));
 assert.ok(roblox.includes("/roblox/roblox.css?v=20261211touch2"));
 assert.ok(roblox.includes("/roblox/app.js?v=20261209metric2"));
 for(const path of ["minecraft/index.html","minecraft/strategy/index.html","minecraft/strategy/updates/index.html","minecraft/mods/index.html","minecraft/tools/index.html","minecraft/strategy/items/index.html"]){
  assert.ok(read(path).includes("/global-site-header.css?v=20261211touch1"),path+" has stale header stylesheet cache key");
 }
});


test("official Minecraft links, illustrated field notes and stable catalog boundaries",()=>{
 const detail=read("minecraft/strategy/updates/index.html");
 const items=read("minecraft/strategy/items/index.html");
 const feed=JSON.parse(read("minecraft/strategy/updates/releases.json"));
 for(const row of feed.releases){
  assert.ok(detail.includes('data-build="'+row.channel+'" data-version="'+row.version+'"'));
  assert.ok(detail.includes('href="'+row.source+'"'));
 }
 for(const needle of ["51053298222477","51028856552845-Minecraft-Beta-Preview-27-0-22","5GBを超えるワールド","50315932701837","minecraft-java-edition-26-4"])assert.ok(detail.includes(needle));
 const shots=Array.from(detail.matchAll(/<figure class="mu-shot">([\s\S]*?)<\/figure>/g));
 assert.ok(shots.length>=5);
 for(const [,figure] of shots){
  assert.match(figure,/<img src="https:\/\/www\.minecraft\.net\/content\/dam\/minecraftnet\/[^"]+"[^>]+alt="[^"]+"/);
  assert.match(figure,/<figcaption>.*画像引用元.*Minecraft公式.*© Mojang AB/);
 }
 const ids=new Set([...detail.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
 for(const [,ref] of detail.matchAll(/href="#([^"]+)"/g))assert.ok(ids.has(ref),ref);
 for(const [,ref] of detail.matchAll(/href="(\/minecraft\/strategy\/items\/detail\/[^"]+)"/g))assert.ok(items.includes('href="'+ref+'"'),ref);
 assert.equal((detail.match(/href="\/minecraft\/strategy\/updates\/ver-/g)||[]).length,9);
 assert.ok(items.includes("最終確認日：2026年12月11日"));
 assert.ok(items.includes("Bedrock Preview 27.0.22はテスト版"));
});

test("device price footnotes are card-specific and all Amazon CTAs meet a 48px target",()=>{
 const pages=["devices/gaming-laptop.html","devices/monitors.html","devices/mice.html","devices/keyboards.html","devices/audio.html"];
 for(const path of pages){
  const page=read(path);
  assert.ok(page.includes("価格・在庫は商品カードに記載した販売先・確認日・価格区分"),path);
  assert.ok(!page.includes("表示している金額は2026年10月25日"),path);
 }
 const css=read("devices/ranking-theme.css");
 assert.ok(css.includes(".amazon-cta{")&&css.includes("min-height:48px"));
});

test("ROBLOX hub play and gacha-close controls meet thumb-size and keyboard-focus requirements",()=>{
 const css=read("roblox/roblox.css");
 assert.ok(css.includes(".rb-active-visit{")&&css.includes("min-height:44px"));
 assert.ok(css.includes(".rb-gacha-close{")&&css.includes("min-width:44px")&&css.includes("min-height:44px"));
 assert.ok(css.includes(".rb-active-visit,.rb-gacha-close,.rb-tab):focus-visible"));
});

test("device and ROBLOX public pages load the current mobile header and page CSS",()=>{
 const pages=[
  "devices/audio.html","devices/extras.html","devices/gaming-laptop.html","devices/gaming-pc.html",
  "devices/index.html","devices/keyboards.html","devices/mice.html","devices/monitors.html",
  "devices/pc-diagnosis.html","devices/shop-guide.html",
  "roblox/index.html","roblox/active-ranking.html","roblox/horror-games.html","roblox/raising-games.html"
 ];
 for(const path of pages)assert.ok(read(path).includes("global-site-header.css?v=20261211touch1"),path+" has stale mobile header CSS");
 for(const path of ["devices/gaming-pc.html","devices/gaming-laptop.html","devices/monitors.html","devices/mice.html","devices/keyboards.html","devices/audio.html"])
  assert.ok(read(path).includes("ranking-theme.css?v=20261211touch2"),path+" has stale CTA CSS");
 assert.ok(read("roblox/index.html").includes("roblox.css?v=20261211touch2"));
 assert.ok(read("roblox/index.html").includes("seo-pages.css?v=20261211resilience1"));
});
