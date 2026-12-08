"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");

test("Minecraft update summaries reflect the latest official RC2 and distinguish Preview tracks",()=>{
 const page=read("minecraft/strategy/index.html");
 const detail=read("minecraft/strategy/updates/index.html");
 const items=read("minecraft/strategy/items/index.html");
 assert.match(page,/2026年12月8日10:50 JSTに再確認/);
 assert.match(page,/Release Candidate 2/);
 assert.match(page,/12月9日（日本時間）/);
 assert.match(page,/deep-freeze-official-release-date-jp/);
 assert.match(page,/50972710029069/);
 assert.match(page,/50854070328845/);
 assert.doesNotMatch(page,/直近72時間に新しいJava／BedrockのRelease・Snapshot・Pre-Release・RC・Previewは確認できませんでした/);
 assert.match(detail,/2026年12月8日10:50 JST/);
 assert.match(detail,/Release Candidate 2/);
 assert.match(detail,/12月9日（日本時間）/);
 assert.match(detail,/deep-freeze-official-release-date-jp/);
 assert.doesNotMatch(detail,/12月8日配信予定/);
 assert.match(detail,/50972710029069/);
 assert.match(detail,/Snapshot 8〜9/);
 assert.doesNotMatch(detail,/Snapshot 8〜10/);
 assert.match(detail,/deep-freeze-official-release-date/);
 assert.match(detail,/Deep Freeze系列Preview：26\.70\.26/);
 assert.match(detail,/別系列最新Preview：27\.0\.20/);
 assert.match(items,/2026年12月8日10:50 JST/);
 assert.match(items,/50972710029069/);
});

test("item encyclopedia discloses Snapshot 7+ omissions before the first ad",()=>{
 const page=read("minecraft/strategy/items/index.html");
 assert.match(page,/Snapshot 7で追加された方解石の建材セット・音楽ディスク/);
 assert.ok(page.indexOf("Snapshot 7で追加された")<page.indexOf('<aside class="as-slot as-inline-single"'));
 assert.match(page,/公式Snapshot 7/);
 assert.match(page,/Java版26\.3までの正式実装情報/);
 assert.doesNotMatch(page,/Minecraft Java 1\.21\.11のアイテム情報を基に/);
});

test("MOD pages scope their candidate set and expose a live refresh control",()=>{
 for(const path of ["minecraft/mod-ranking.html","minecraft/mod-ranking-adventure.html","minecraft/mod-ranking-utility.html"]){
  const page=read(path);
  assert.match(page,/Modrinth全体の最新TOP100ではありません/);
  assert.match(page,/id="md-refresh-downloads"/);
  assert.match(page,/aria-live="polite"/);
  assert.match(page,/<option value="26\.4">26\.4（開発版）<\/option>/);
 }
 const js=read("minecraft/mod-ranking.js");
 assert.match(js,/function loadCompatibility\(key,force=false\)/);
 assert.match(js,/item\.downloads=live\.downloads/);
 assert.match(js,/AbortController/);
 assert.match(js,/loadCompatibility\(category\)/);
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
  assert.doesNotMatch(page,/毎日更新|売れ筋ランキング/);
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

test("mobile browser chrome matches the dark site shell",()=>{
 assert.match(read("index.html"),/name="theme-color" content="#07111f"/);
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
