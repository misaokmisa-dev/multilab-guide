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
