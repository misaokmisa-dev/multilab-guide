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
test("all non-redirect HTML files use overdrive, and all public content has an ad delivery path",()=>{
 const pages=walk(ROOT);
 assert.ok(pages.length>=1750,"Unexpected loss of content pages");
 let count=0,redirects=0,ads=0;
 for(const full of pages){
  const rel=path.relative(ROOT,full).replace(/\\/g,"/");
  const html=fs.readFileSync(full,"utf8");
  if(/<meta\b[^>]*http-equiv\s*=\s*["']refresh|\blocation\.(?:replace|assign)\s*\(/i.test(html)||!/<\/main\s*>/i.test(html)){
   redirects++;continue;
  }
  count++;
  assert.match(html,/<body\b[^>]*class=["'][^"']*\bmlg-depth-ui\b[^"']*\bmlg-overdrive\b[^"']*["']/i,rel+" lacks design scope");
  assert.ok(html.includes("/design-depth.css?v=20261204depth2"),rel+" lacks base depth CSS");
  assert.ok(html.includes("/arcade-overdrive.css?v=20261204chromatic2"),rel+" lacks full arcade design CSS");
  assert.ok(html.includes("/arcade-overdrive.js?v=20261204arcade1"),rel+" lacks feedback JS");
  assert.match(html,/<body\b[^>]*class=["'][^"']*\bmlg-playroom\b[^"']*["']/i,rel+" lacks Playroom scope");
  assert.ok(html.includes("/playroom.css?v=20261213a"),rel+" lacks new theme");
  assert.ok(html.includes("/playroom.js?v=20261213a"),rel+" lacks new navigation");
  assert.ok(html.indexOf("/playroom.css?v=20261213a")>html.indexOf("/arcade-overdrive.css?v="),rel+" loads old palette after Playroom");
  if(!rel.startsWith("admin/")){
   assert.match(html,/ad-review-gate\.js|adm\.shinobi\.jp\/s\/|\/ad-system\.js|data-admax-id\s*=/i,rel+" has no actual publisher ad loading path");
   ads++;
  }else{
   assert.doesNotMatch(html,/mlg-auto-placed-ad/,rel+" must not contain a publisher ad");
  }
 }
 assert.ok(count>=1750,"Content rollout incomplete");
 assert.ok(ads>=1750,"Some content pages lack advertising");
 assert.ok(redirects>=1,"Expected the existing update-history redirect to be excluded");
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
test("individual articles and reference pages have true tactile design, not just a loaded CSS filename",()=>{
 const css=fs.readFileSync(path.join(ROOT,"arcade-overdrive.css"),"utf8");
 for(const klass of [".ency-panel",".ency-category",".ency-item-link",".rare-card",".rare-panel",".tool-panel",".tool-action",".upd-feature",".upd-panel",".rb-seo-panel",".mlg-article section"]){
  assert.ok(css.includes(klass),"missing surfaced content styling: "+klass);
 }
 for(const required of ["@media(prefers-reduced-motion:reduce)",":focus-visible",":active","box-shadow"]){
  assert.ok(css.includes(required),"missing accessible interaction: "+required);
 }
});

test("the full site uses a legible chromatic gaming palette with distinct brand channels",()=>{
 const css=fs.readFileSync(path.join(ROOT,"arcade-overdrive.css"),"utf8");
 assert.match(css,/CHROMATIC FOUNDRY V1/);
 for(const signal of ["--cf-night:#050f0b","--cf-night:#0e091d","--cf-night:#080f1c",
  "--cf-neon:#01e427","--cf-neon:#ac7bff","--cf-neon:#54d4ff",
  ".mlg-editorial-front",".portal-card.minecraft",".portal-card.roblox",".portal-card.devices",
  ".ency-panel",".rare-panel",".tool-panel",".upd-panel",".rb-seo-panel",".rank-item",
  "@media(prefers-reduced-motion:reduce)",":focus-visible"]){
  assert.ok(css.includes(signal),"missing palette system element: "+signal);
 }
 // All ads remain outside of this theme: the new palette must never target their wrappers.
 assert.doesNotMatch(css,/body\.mlg-overdrive\s+\.as-(?:slot|rail|fixed-bottom|ad-content)/);
 // Verify true reading-surface contrast in dark shell and lighter reference cards.
 const contrast=(a,b)=>{
  const lum=h=>{const p=h.replace("#","").match(/.{2}/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*p[0]+.7152*p[1]+.0722*p[2];};
  const [lo,hi]=[lum(a),lum(b)].sort((x,y)=>x-y);
  return (hi+.05)/(lo+.05);
 };
 for(const [label,foreground,background] of [
  ["Minecraft main text","#e9ffef","#050f0b"],
  ["Roblox main text","#f6efff","#0e091d"],
  ["Device main text","#edf7ff","#080f1c"],
  ["Minecraft reading panel","#173e25","#e0f4e5"],
  ["Roblox reading panel","#34215b","#eee5ff"],
  ["Device reading panel","#1b304b","#dfeaf5"],
  ["Minecraft CTA","#07230c","#01e427"]]){
  assert.ok(contrast(foreground,background)>=4.5,label+" must preserve WCAG AA text contrast");
 }
});

test("Playroom prioritizes discoverability and inclusive touch/keyboard access",()=>{
 const css=fs.readFileSync(path.join(ROOT,"playroom.css"),"utf8");
 const js=fs.readFileSync(path.join(ROOT,"playroom.js"),"utf8");
 for(const v of ["PLAYROOM 2026-12-13","--pr-bg:#f5f3ed","--pr-accent:#176c42","--pr-accent:#6538b5","--pr-accent:#175e95",".pr-jump",".pr-search-link",":focus-visible","prefers-reduced-motion:reduce","min-height:44px"]){assert.ok(css.includes(v),"missing "+v)}
 assert.match(js,/sitemap\.html#mlg-sitemap-query/);
 assert.match(js,/document\.createElement\("details"\)/);
 assert.doesNotMatch(js,/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage/);
 require("node:child_process").execFileSync(process.execPath,["--check",path.join(ROOT,"playroom.js")]);
 const home=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
 assert.ok(home.indexOf('id="categories"')<home.indexOf("mlg-command-deck--home"),"main categories should precede quick tools");
 const contrast=(a,b)=>{const L=h=>h.match(/.{2}/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);const [lo,hi]=[L(a),L(b)].sort((x,y)=>x-y);return(hi+.05)/(lo+.05)};
 for(const [fg,bg] of [["ffffff","145dba"],["ffffff","176c42"],["ffffff","6538b5"],["ffffff","175e95"],["202d3b","f5f3ed"],["4c5e70","edf4e8"]])assert.ok(contrast(fg,bg)>=4.5,fg+" on "+bg);
});
