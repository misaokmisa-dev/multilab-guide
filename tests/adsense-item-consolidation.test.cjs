const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const code=read('worker/affiliate-analytics.js');
assert.ok(code.includes('export default {'),'Worker export missing');
const context=vm.createContext({Request,Response,Headers,URL,URLSearchParams,TextEncoder,crypto:require('node:crypto').webcrypto,console});
vm.runInContext(code.replace('export default {','globalThis.__worker = {'),context,{timeout:3000});
const handler=context.__worker;
const env={ASSETS:{fetch:async()=>new Response('public page asset',{status:200,headers:{'content-type':'text/plain'}})}};
async function test(pathname,expectedStatus){
 const r=await handler.fetch(new Request('https://mlabg.com'+pathname),env,{});
 assert.equal(r.status,expectedStatus,pathname+' HTTP status');
 assert.ok(!r.headers.get('location')?.includes('/items/view'),'Old links should not redirect to viewer');
}
(async()=>{
 await test('/minecraft/strategy/items/detail/stone',200);
 await test('/minecraft/strategy/items/detail/stone.html',200);
 await test('/minecraft/strategy/items/detail/diamond_sword',200);
 await test('/minecraft/strategy/items/detail/new.html?item=diamond_sword',200);
 await test('/minecraft/strategy/items/detail/not_real_at_all',404);
 await test('/minecraft/strategy/items/detail/..%2F..%2Fadmin',404);
 await test('/minecraft/strategy/rare-mobs/blue-axolotl',200);
 await test('/api/world-score-submit',405);
 assert.match(read('minecraft/strategy/items/encyclopedia.js'),/return B\+"detail\/"/);
 assert.doesNotMatch(read('.assetsignore'),/minecraft\/strategy\/items\/detail\/\*\*/);
 assert.match(read('ad-config.js'),/reviewMode: false/);
 assert.match(read('ad-review-gate.js'),/var PAUSED = false/);
 assert.doesNotMatch(read('ad-review.css'),/display:none!important/);
 // AdSense review's old blanket CSS rule once hid EVERY restored AdMax creative.
 // Never allow a generic whole-site ad hiding selector to ship again.
 const adCss=read('ad-system.css');
 assert.doesNotMatch(adCss,/\.as-slot\s*,\s*\.as-rail\s*,\s*\.as-rail-right\s*,\s*\.as-fixed-bottom/);
 assert.doesNotMatch(adCss,/\.as-interstitial\s*,\s*\.mlg-ad-rail\s*,\s*\.mlg-auto-ninja\s*,\s*\.as-ad-content\s*\{\s*display\s*:\s*none\s*!important\s*\}/);
 assert.match(read('top-ad-loader.js'),/adm\.shinobi\.jp/);
 assert.match(read('sitemap.xml'),/minecraft\/strategy\/items\/detail\/stone/);
 assert.match(read('sitemap.xml'),/minecraft\/strategy\/rare-mobs\/blue-axolotl/);
 console.log('Public item routes and Ninja AdMax smoke checks passed.');
})().catch(err=>{console.error(err);process.exitCode=1});
