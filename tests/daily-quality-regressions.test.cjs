"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const read=p=>fs.readFileSync(p,"utf8");

test("Minecraft update summaries are dated and link to official changelogs",()=>{
 const page=read("minecraft/strategy/index.html");
 const detail=read("minecraft/strategy/updates/index.html");
 assert.match(page,/2026年12月7日に再確認/);
 assert.match(page,/Release Candidate 1/);
 assert.match(page,/50880648202509/);
 assert.match(page,/50854070328845/);
 assert.match(detail,/deep-freeze-official-release-date/);
 assert.match(detail,/Deep Freeze系列Preview：26\.70\.26/);
 assert.match(detail,/別系列最新Preview：27\.0\.20/);
});

test("item encyclopedia discloses Snapshot 7+ omissions before the first ad",()=>{
 const page=read("minecraft/strategy/items/index.html");
 assert.match(page,/Snapshot 7以降の追加要素/);
 assert.ok(page.indexOf("Snapshot 7以降")<page.indexOf('<aside class="as-slot as-inline-single"'));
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
 const script=read("devices/device-choice.js");
 assert.ok(hub.indexOf('aria-label="ゲーミングPCスペック診断"')<hub.indexOf('class="mlg-command-deck'));
 assert.match(script,/if\(!old\)hero\.after/);
 for(const path of ["devices/gaming-pc.html","devices/gaming-laptop.html","devices/monitors.html","devices/mice.html","devices/keyboards.html","devices/audio.html"]){
  const page=read(path);
  assert.match(page,/<title>[^<]*比較ランキング/);
  assert.match(page,/Amazonの最新レビュー評価は未確認の場合/);
  assert.match(page,/dv-ranking-method-note/);
  assert.doesNotMatch(page,/rank-review-star-wrap|rank-review-star-base|★★★★★/);
  assert.match(page,/rank-review-unavailable/);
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
