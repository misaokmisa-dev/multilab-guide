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
  assert.ok(html.includes("/arcade-overdrive.css?v=20261204arcade3"),rel+" lacks full arcade design CSS");
  assert.ok(html.includes("/arcade-overdrive.js?v=20261204arcade1"),rel+" lacks feedback JS");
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
