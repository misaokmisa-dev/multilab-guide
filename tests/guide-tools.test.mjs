import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packed,unpack,score} from '../lab/core.js';
import {scenes,bedlinks} from '../lab/scenes.js';
import {registry} from '../lab/stock.js';
import {overlap,house} from '../lab/geometry.js';
import {inventory,parseWorld} from '../lab/world.js';
import {ballot,matchGame} from '../lab/roblox.js';
import {routes} from '../lab/paths.js';
import {guideApi} from '../worker/guide-api.js';
globalThis.window=globalThis;
for(const file of ['items-data','items-2026-data','recipes-data','recipes-2026-data'])await import('../minecraft/strategy/items/'+file+'.js');
const r=registry();
const fixture=path=>read(new URL('../'+path,import.meta.url),'utf8');
test('every tool has a canonical, sitemap entry, entry module and an accessible control area',()=>{
 const xml=fixture('sitemap.xml');
 for(const [key,route] of Object.entries(routes)){
  const path='https://mlabg.com'+route,src=fixture(route.slice(1)+'.html');
  assert.ok(src.includes('rel="canonical" href="'+path+'"')&&xml.includes('<loc>'+path+'</loc>'));
  assert.ok(fixture('lab/'+key+'.js').includes('init()')&&src.includes('id="work"'));
  assert.ok(src.includes('data-compact-ads')&&src.includes('mlg-auto-placed-ad'));
 }
});
test('video cases have unique feedback IDs, a Bedrock alternative and a Japanese search match',()=>{
 assert.equal(new Set(scenes.map(s=>s[0])).size,24);
 for(const s of scenes){assert.ok(bedlinks[s[7]]);assert.ok(s[6]&&s[8]);assert.ok(fixture('worker/guide-api.js').includes(s[0]))}
 for(const [q,id] of [['ペガサス','pegasus'],['右上に地図','map'],['木を切ると全部倒れる','trees']]){
  const matches=scenes.map(s=>[s[0],score(q,[s[1],...s[2].split(' '),s[5],s[4]])]).sort((a,b)=>b[1]-a[1]);
  assert.equal(matches[0][0],id);assert.ok(matches[0][1]>=1.3,q);
 }
});
test('materials handle full-width numbers, English IDs and retain invalid lines for correction',()=>{
 assert.ok(r.all.size>=1686);
 assert.deepEqual(r.parse('オークの階段 48\nガラス×２０\nminecraft:oak_log x 4\n木の本 8'),{lines:[['oak_stairs',48],['glass',20],['oak_log',4]],errors:['木の本 8']});
 assert.equal(r.parse('ガラス -3\nガラス 3.1').errors.length,2);
});
test('crafting consumes finished products and partial ingredients once, then rounds up to whole batches',()=>{
 const a=r.plan([['oak_stairs',48]],[['oak_stairs',8],['oak_planks',30]]);
 assert.deepEqual([...a.raw],[['oak_log',8]]);assert.equal(a.available.get('oak_planks'),2);
 assert.equal(a.steps.get('oak_stairs'),10);
 assert.equal(r.plan([['oak_stairs',48]],[['oak_stairs',48]]).raw.size,0);
});
test('all house layers agree with bill of materials, one door spans two blocks',()=>{
 for(const w of [5,9,17])for(const d of [5,7,19])for(const style of ['flat','gable']){
  const a=house(w,d,4,'oak',style);
  assert.equal(a.counts.get('oak_door'),1);assert.equal([...a.counts.values()].reduce((a,b)=>a+b),a.blocks.size-1);
  assert.ok([...a.counts.keys()].every(k=>r.all.has(k)));
  assert.equal(Math.max(...[...a.blocks.values()].map(b=>b.y)),a.layers-1);
 }
 const d=house(9,7,4);assert.equal(d.counts.get('glass'),20);assert.equal(d.counts.get('stone_bricks'),9*7*2);
});
test('paired AFK shells honor altitude, inner exclusion and inclusive outer surface',()=>{
 const a={x:0,y:64,z:0,min:24,max:44},b={...a,x:60};
 const v=overlap([a,b],64);assert.equal(v.valid.length,927);assert.equal(v.best.x,30);
 assert.equal(overlap([a,b],109).best,null);assert.equal(overlap([a,{...b,x:89}],64).best,null);
 assert.equal(overlap([a,{...b,x:88}],64).valid.length,1);
 assert.ok(!v.valid.some(([x,z])=>Math.hypot(x,z)<=24));assert.equal(overlap([],64).best,null);
});
test('Java stats and advancements remain distinct and unrelated JSON is rejected',async()=>{
 const file=o=>new File([JSON.stringify(o)],'demo.json');
 const stats=await parseWorld(file({stats:{'minecraft:custom':{'minecraft:play_time':72000},'minecraft:picked_up':{'minecraft:glass':13}}}),r.all);
 assert.deepEqual(stats,{seen:['glass'],picked:['glass'],hours:1});
 const adv=await parseWorld(file({'minecraft:story/root':{done:true},'minecraft:adventure/adventuring_time':{done:false,criteria:{'minecraft:desert':'day'}}}),r.all);
 assert.deepEqual(adv,{achieved:['story/root'],biomes:['desert']});await assert.rejects(parseWorld(file({}),r.all));
});
test('NBT reader checks bounds and reads a gzipped inventory without persisting other fields',async()=>{
 const str=s=>[0,s.length,...new TextEncoder().encode(s)];
 const bytes=Uint8Array.from([10,0,0,9,...str('Inventory'),10,0,0,0,1,8,...str('id'),...str('minecraft:glass'),3,...str('count'),0,0,0,6,0,0]);
 assert.deepEqual(inventory(bytes.buffer),[['glass',6]]);assert.throws(()=>inventory(bytes.slice(0,15).buffer));
 assert.deepEqual((await parseWorld(new File([gzipSync(bytes)],'test.dat'),r.all)).items,[['glass',6]]);
});
test('a remembered hotel hallway suggests DOORS from the real catalog',()=>{
 const games=JSON.parse(fixture('roblox/data/catalog.json')).games;
 const out=games.map(g=>[g,matchGame(g,'ホテルで扉を開けて、ロッカーに隠れる').n]).sort((a,b)=>b[1]-a[1]);
 assert.match(out[0][0].name,/DOORS/i);
});
test('ballots survive link round trips and unanimity requires all ballots',()=>{
 const a={n:3,ids:['1','2'],votes:[['1'],['1','2']]};
 assert.deepEqual(unpack(packed(a)),a);assert.equal(unpack('bad@link'),null);
 assert.deepEqual(ballot(a.n,a.ids,a.votes).winners,[]);
 a.votes.push(['1']);assert.deepEqual(ballot(a.n,a.ids,a.votes).winners,['1']);
 a.votes[2]=['2'];assert.deepEqual(ballot(a.n,a.ids,a.votes).winners,[]);
});
test('guide feedback rejects foreign origins and noncategorical input, and requires bounded year IDs',async()=>{
 const url=new URL('https://mlabg.com/api/guide-feedback'),saved=[];
 const send=async(id,origin=url.origin)=>{const body=JSON.stringify({tool:'replay',action:'found',id});const req=new Request(url,{method:'POST',headers:{origin,'content-type':'application/json','content-length':String(body.length)},body});
 return (await guideApi(req,{MLG_EVENTS:{writeDataPoint:v=>saved.push(v)}},url)).status};
 assert.equal(await send('pegasus-switch'),200);assert.equal(await send('arbitrary'),400);assert.equal(await send('map-java','https://example.com'),403);assert.equal(saved.length,1);
 const years=new URL('https://mlabg.com/api/guide-years?ids=foo');assert.equal((await guideApi(new Request(years),{},years)).status,400);
});

