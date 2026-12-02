"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("home offers GET item search and slider controls",()=>{
 const s=read("index.html");
 assert.match(s,/<form[^>]+class="mlg-direct-item-search"[^>]+method="get"[^>]+action="\/minecraft\/strategy\/items\/"/);
 assert.match(s,/<input[^>]+id="mlg-direct-item-query"[^>]+name="q"/);
 assert.match(s,/id="mlg-home-pause"[^>]+aria-label="自動切替を停止"/);
});
test("carousel pauses and mobile targets reach 44px",()=>{
 const js=read("home-hero-slider.js"),css=read("home-hero-slider.css");
 assert.match(js,/userPaused=!userPaused/);assert.match(js,/userPaused\|\|hover/);
 assert.match(css,/\.mlg-home-slide-step\{width:44px!important;height:44px!important/);
 assert.match(css,/\.mlg-home-slide-cta\{min-height:44px!important/);
});
test("item index announces results and supports share links",()=>{
 const js=read("minecraft/strategy/items/encyclopedia.js");
 assert.match(js,/count\.setAttribute\("aria-live","polite"\)/);
 assert.match(js,/url\.searchParams\.set\("q",query\)/);
 assert.match(js,/history\.replaceState/);
});
test("mobile ranking and Roblox tabs are usable",()=>{
 const rb=read("roblox/roblox.css"),dv=read("devices/ranking-theme.css"),ch=read("devices/device-choice.css");
 assert.match(rb,/\.rb-body \.rb-tabs\{display:flex!important/);
 assert.match(rb,/\.rb-body \.rb-tab\{flex:0 0 125px;min-height:48px/);
 assert.match(dv,/\.ranking-page \.rank-tab\{min-height:44px/);
 assert.match(ch,/\.dv-body \.mlg-rank-shortcuts a\{min-height:44px/);
});
test("ad close affordances do not disable advertising",()=>{
 const css=read("ad-system.css");
 assert.match(css,/\.as-fixed-bottom-close\{display:grid;place-items:center;width:44px;height:44px/);
 assert.doesNotMatch(css,/\.as-fixed-bottom\s*\{display:none!important\}/);
});

test("site map can filter 80+ links by Japanese keywords",()=>{
 const html=read("sitemap.html"),js=read("sitemap-search.js");
 assert.match(html,/id="mlg-sitemap-query"/);
 assert.match(html,/ゲーミングノートPC 売れ筋ランキング TOP10/);
 assert.match(js,/li\.hidden=!match/);
 assert.match(js,/clear\.addEventListener\("click"/);
});

test("Nether copy explicitly labels X and Z if optional Y is blank",()=>{
 const js=read("minecraft/tools/tools.js");
 assert.match(js,/last=y===null\?"X "\+tx\+" \/ Z "\+tz/);
 const html=read("minecraft/tools/nether-coordinates.html");
 assert.match(html,/tools\.js\?v=20261202coords1/);
});
test("Crash log uploads invalidate stale results and support copy fallback",()=>{
 const js=read("minecraft/tools/crash-log-analyzer.js");
 assert.match(js,/fileReadSequence\+\+/);
 assert.match(js,/raw='';summary='';results\.hidden=true/);
 assert.match(js,/if\(seq!==fileReadSequence\)return/);
 assert.match(js,/cl-manual-copy/);
 assert.match(js,/document\.execCommand\('copy'\)/);
});
test("Crash log uses the unified navigation with the correct active section",()=>{
 const html=read("minecraft/tools/crash-log-analyzer.html");
 assert.match(html,/<header class="mlg-site-header" data-section="minecraft">/);
 assert.match(html,/href="\/minecraft\/tools\/" aria-current="page">便利ツール/);
 assert.doesNotMatch(html,/class="cl-top"/);
});
test("Roblox refresh distinguishes stale counts, has accessible control",()=>{
 const js=read("roblox/active.js"),html=read("roblox/index.html"),css=read("roblox/roblox.css");
 assert.match(js,/15\*60\*1000/);
 assert.match(js,/取得時刻が古い可能性/);
 assert.match(js,/refresh\?\.addEventListener\('click',load\)/);
 assert.match(html,/id="rb-active-refresh"[^>]+aria-label="同接ランキングの最新データを再取得"/);
 assert.match(css,/\.rb-active-refresh\{[^}]*min-height:44px/);
});
test("Changed public JavaScript files parse",()=>{
 const {execFileSync}=require("node:child_process");
 for(const name of ["minecraft/tools/tools.js","minecraft/tools/crash-log-analyzer.js","roblox/active.js"]){
  execFileSync(process.execPath,["--check",path.join(__dirname,"..",name)],{stdio:"pipe"});
 }
});
