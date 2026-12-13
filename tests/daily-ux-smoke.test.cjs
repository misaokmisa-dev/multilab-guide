"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("home offers direct guide selection and GET item search",()=>{
 const s=read("index.html");
 assert.match(s,/<form[^>]+class="mlg-direct-item-search"[^>]+method="get"[^>]+action="\/minecraft\/strategy\/items\/"/);
 assert.match(s,/<input[^>]+id="mlg-direct-item-query"[^>]+name="q"/);
 assert.doesNotMatch(s,/id="mlg-home-rotator"/);
 assert.match(s,/class="sb-device-art"/);
 assert.match(read("playroom.js"),/ArrowRight/);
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
test("mobile task controls meet comfortable touch target sizes",()=>{
 const header=read("global-site-header.css");
 const item=read("minecraft/strategy/items/encyclopedia.css");
 const tools=read("minecraft/tools/tools.css");
 const roblox=read("roblox/seo-pages.css");
 assert.match(header,/mlg-site-context-link\{[^}]*min-height:44px!important/);
 assert.match(item,/button\.ency-button\{[^}]*min-height:44px/);
 assert.match(tools,/\.tool-switch\{[^}]*min-height:48px/);
 assert.match(roblox,/\.rb-seo-page \.rb-active-visit\{[^}]*min-height:44px/);
});
test("Roblox SEO ranking bounds live refresh and preserves a dated fallback",()=>{
 const js=read("roblox/seo-active.js");
 const css=read("roblox/seo-pages.css");
 assert.match(js,/new AbortController\(\)/);
 assert.match(js,/controller\.abort\(\),8000/);
 assert.match(js,/signal:controller\.signal/);
 assert.match(js,/status\.dataset\.updatedAt/);
 assert.match(js,/window\.clearTimeout\(fetchTimeout\)/);
 assert.match(css,/rbSeoFallbackReveal/);
 assert.match(css,/rbSeoLoadingHide/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
test("Roblox ranking page loads the refreshed fallback and mobile navigation assets",()=>{
 const html=read("roblox/active-ranking.html");
 const css=read("roblox/seo-pages.css");
 assert.match(html,/seo-pages\.css\?v=20261211resilience1/);
 assert.match(html,/seo-active\.js\?v=20261211resilience1/);
 assert.match(css,/\.rb-seo-page \.mlg-site-context-link\{[^}]*min-height:44px/);
});
test("Changed public JavaScript files parse",()=>{
 const {execFileSync}=require("node:child_process");
 for(const name of ["minecraft/tools/tools.js","minecraft/tools/crash-log-analyzer.js","roblox/active.js","roblox/seo-active.js","minecraft/mod-ranking.js"]){
  execFileSync(process.execPath,["--check",path.join(__dirname,"..",name)],{stdio:"pipe"});
 }
});

test("human-centered design system and page-specific visual hierarchy",()=>{
 const style=read("site-unified.css");
 const nav=read("global-site-header.css");
 const product=read("devices/ranking-theme.css");
 assert.ok(style.includes("MLG HUMAN FACTORS UI 2026-12-02"));
 assert.ok(!style.includes(String.fromCharCode(92)+"n@media"),"literal \\n before a media query will disable the rule");
 assert.ok(style.includes(".portal-card.minecraft .portal-action{background:#01e427"));
 assert.ok(style.includes(".portal-card.roblox .portal-action{background:#e7ddff"));
 assert.ok(style.includes(".portal-card.devices .portal-action{background:#be401d"));
 assert.ok(style.includes(".rb-body .rb-mode-btn.is-active"));
 assert.ok(style.includes(".dv-body.device-hub .dv-grid{grid-template-columns:repeat(3"));
 assert.ok(style.includes("@media(prefers-reduced-motion:reduce)"));
 assert.ok(style.includes(":focus-visible"));
 assert.ok(nav.includes("MLG NAV FEEDBACK 2026-12-02"));
 assert.ok(product.includes("DEVICE COMPARISON TACTILE UX 2026-12-02"));
 const luminance=(hex)=>{
  const n=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const rgb=n.map(c=>c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4));
  return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
 };
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
 for(const bg of ["#be401d","#ad3416","#ba4022","#7b4cdb","#6840da","#1166cb","#004ebc"])
  assert.ok(contrast("#ffffff",bg)>=4.5,"CTA text contrast below AA: "+bg);

 const themePages=["index.html","minecraft/index.html","minecraft/strategy/index.html","minecraft/strategy/updates/index.html","roblox/index.html","roblox/active-ranking.html","devices/index.html"];
 for(const page of themePages){
  const html=read(page);
  assert.ok(html.includes("site-unified.css?v=20261202kinetic1"),page+" missing theme version");
 }
 const navPages=[...themePages,"minecraft/mods/index.html","minecraft/tools/index.html","minecraft/strategy/items/index.html"];
 for(const page of navPages){
  const html=read(page);
  const navVersion="20261211touch1";
  assert.ok(html.includes("global-site-header.css?v="+navVersion),page+" missing nav version "+navVersion);
 }
 for(const type of ["gaming-pc","gaming-laptop","monitors","mice","keyboards","audio"]){
  const html=read("devices/"+type+".html");
  assert.ok(html.includes("ranking-theme.css?v=20261211touch2"),type+" missing product theme");
  assert.ok(html.includes("global-site-header.css?v=20261211touch1"),type+" missing nav version");
 }
 for(const [name,css] of [["global",style],["navigation",nav],["ranking",product]]){
  const text=css.replace(/\/\*[\s\S]*?\*\//g,"").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'""');
  let depth=0;
  for(const ch of text){if(ch==="{")depth++;if(ch==="}")depth--;assert.ok(depth>=0,name+" has an unexpected closing brace")}
  assert.equal(depth,0,name+" has unbalanced CSS braces");
 }
});


test("current theme supports accessible navigation rather than retired decorative layers",()=>{
 const css=read("playroom.css"),js=read("playroom.js");
 assert.ok(css.includes("SWITCH 2 HOME STUDY"));assert.match(css,/:focus-visible/);assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(js,/createElementNS/);assert.match(js,/ArrowRight/);assert.match(js,/ArrowLeft/);
 assert.match(js,/document\.createElement\("details"\)/);
});
