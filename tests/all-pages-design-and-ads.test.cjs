"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const ROOT=path.join(__dirname,"..");
function walk(dir){
 const out=[];
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if([".git","node_modules",".github"].includes(entry.name))continue;
  const p=path.join(dir,entry.name);
  if(entry.isDirectory())out.push(...walk(p));
  else if(entry.isFile()&&p.endsWith(".html"))out.push(p);
 }
 return out;
}
test("all content pages load only the neutral console-inspired theme and retain advertising",()=>{
 const pages=walk(ROOT);
 let count=0,ads=0,redirects=0,minecraft=0,languageHeaders=0;
 for(const full of pages){
  const rel=path.relative(ROOT,full).replace(/\\/g,"/"),html=fs.readFileSync(full,"utf8");
  if(/<meta\b[^>]*http-equiv\s*=\s*["']refresh|\blocation\.(?:replace|assign)\s*\(/i.test(html)||!/<\/main\s*>/i.test(html)){redirects++;continue}
  count++;
  if(rel.startsWith("minecraft/")){
   assert.match(html,/<body\b[^>]*class=["'][^"']*\bmlg-minecraft\b[^"']*["']/i,rel+" missing Minecraft design scope");
   minecraft++;
  }
  if(html.includes('class="mlg-site-header"')){
   assert.match(html,/src="\/site-language\.js\?v=20261213lang2"/,rel+" outdated language control");
   languageHeaders++;
  }
  assert.match(html,/<body\b[^>]*class=["'][^"']*\bmlg-playroom\b[^"']*["']/i,rel+" theme scope");
  assert.equal((html.match(/<meta name="theme-color" content="#ffffff">/g)||[]).length,1,rel+" unified mobile browser bar");
  assert.equal((html.match(/href="\/playroom\.css\?v=20261213home4"/g)||[]).length,1,rel+" theme CSS");
  assert.equal((html.match(/src="\/playroom\.js\?v=20261213home4"/g)||[]).length,1,rel+" theme JS");
  assert.doesNotMatch(html,/<(?:link|script)\b[^>]*(?:design-depth\.css|arcade-overdrive\.(?:css|js))/i,rel+" retired theme");
  if(!rel.startsWith("admin/")){assert.match(html,/ad-review-gate\.js|adm\.shinobi\.jp\/s\/|\/ad-system\.js|data-admax-id\s*=/i,rel+" ad loader");ads++}
  else assert.doesNotMatch(html,/mlg-auto-placed-ad/,rel+" private report");
 }
 assert.ok(count>=1750);assert.ok(ads>=1750);assert.ok(redirects>=1);
 assert.ok(minecraft>=1700);console.log(JSON.stringify({html:pages.length,themed:count,minecraft,languageHeaders,adPages:ads,redirects}));
});
test("six previously ad-free content pages have clear publisher markup",()=>{
 const paths=[
  "guides/minecraft-workflow.html","minecraft/mods/lag-fix.html",
  "minecraft/tools/crash-log-analyzer.html","roblox/active-ranking.html",
  "roblox/horror-games.html","roblox/raising-games.html"
 ];
 for(const name of paths){
  const html=fs.readFileSync(path.join(ROOT,name),"utf8");
  assert.match(html,/<aside class="as-slot as-inline-single mlg-auto-placed-ad" aria-label="広告">/,name);
  assert.match(html,/data-admax-id="8f484decc94c10e43e237e6221290bc5"/,name);
  assert.match(html,/<span class="as-slot-label">広告<\/span>/,name);
 }
});
test("Switch 2 study uses neutral colors and a direct image launcher",()=>{
 const css=fs.readFileSync(path.join(ROOT,"playroom.css"),"utf8"),js=fs.readFileSync(path.join(ROOT,"playroom.js"),"utf8"),home=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
 for(const token of ["SWITCH 2 HOME STUDY","--ui-bg:#ebebeb","--ui-white:#ffffff","--ui-focus:#245bc1",".sb-device-art",".mlg-deck-icon svg","prefers-reduced-motion:reduce",":focus-visible","min-height:44px"])assert.ok(css.includes(token),token);
 assert.doesNotMatch(css,/#f5f3ed|#fffdf5/i);
 assert.doesNotMatch(home,/id="mlg-home-rotator"/);
 assert.match(home,/<span class="sb-device-art"/);
 assert.equal((home.match(/class="portal-card (?:minecraft|roblox|devices)"/g)||[]).length,3);
 assert.match(home,/class="portal-card tools"/);
 assert.equal((home.match(/class="quick-circle"/g)||[]).length,8);
 assert.match(home,/<form class="mlg-direct-item-search" method="get" action="\/minecraft\/strategy\/items\/"/);
 assert.ok(home.includes("/assets/home/covers-v1.webp")&&css.includes("/assets/home/covers-v1.webp"));
 assert.ok(fs.statSync(path.join(ROOT,"assets/home/covers-v1.webp")).size<400*1024);
 assert.match(js,/createElementNS/);assert.match(js,/ArrowRight/);assert.match(js,/sitemap\.html#mlg-sitemap-query/);
 require("node:child_process").execFileSync(process.execPath,["--check",path.join(ROOT,"playroom.js")]);
});

test("Minecraft subpage families have actual component-level neutral theme rules",()=>{
 const css=fs.readFileSync(path.join(ROOT,"playroom.css"),"utf8").split("MINECRAFT FAMILY COMPLETION")[1];
 assert.ok(css);
 for(const cls of [".md-hero",".md-ranking-panel",".md-tab",".quiz-card",".st-card",".st-detail-head",".st-hero-odds",".ency-detail-hero",".ency-detail-joined",".fs-hero",".fs-step",".sc-hero",".sc-map-panel",".hard-rank-hero",".upd-hero",".ml-i-hero",".cl-hero",".wd-hero",".wd-panel",".tool-switch"]){assert.ok(css.includes(cls),cls)}
 assert.match(css,/background:#ebebeb!important/);
 assert.match(css,/background:#fff!important/);
 assert.match(css,/\.tool-switch\[aria-pressed=true\]/);
});
