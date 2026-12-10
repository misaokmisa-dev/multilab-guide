const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const files=[
 'minecraft/strategy/items/items-data.js',
 'minecraft/strategy/items/recipes-data.js',
 'minecraft/strategy/items/texture-index.js',
 'minecraft/strategy/items/items-2026-data.js',
 'minecraft/strategy/items/recipes-2026-data.js',
 'minecraft/strategy/items/texture-index-2026.js',
 'minecraft/strategy/items/encyclopedia.js'
];
function render(slug){
 const html=read('minecraft/strategy/items/view.html');
 const dom=new JSDOM(html,{url:'https://mlabg.com/minecraft/strategy/items/view?item='+encodeURIComponent(slug),runScripts:'outside-only'});
 try{
  for(const file of files)dom.window.eval(read(file));
  return dom;
 }catch(e){dom.window.close();throw e}
}
for(const [slug,expectedJapanese] of [['stone','石'],['diamond_sword','ダイヤモンドの剣'],['golden_dandelion','金のタンポポ']]){
 const dom=render(slug);const d=dom.window.document;
 const title=d.querySelector('#ency-detail h1');
 assert.ok(title,'Missing item detail header for '+slug);
 assert.equal(title.textContent.trim(),expectedJapanese);
 assert.ok(d.querySelector('#ency-detail').textContent.includes('minecraft:'+slug),'Missing correct item ID: '+slug);
 if(slug==='diamond_sword') assert.ok(d.querySelector('.ency-craft-grid'),'Expected actual 3x3 recipe for '+slug);
 dom.window.close();
}

const tag=render("name_tag");
assert.equal(tag.window.document.querySelector("#ency-detail h1")?.textContent.trim(),"名札");
assert.ok(tag.window.document.querySelector("#ency-detail .ency-craft-grid"),"Expected the Java 26.4 name-tag recipe");
assert.match(tag.window.document.title,/名札の作り方と使い方/);
tag.window.close();
const diamond=render("diamond");
assert.equal(diamond.window.document.querySelector("#ency-detail h1")?.textContent.trim(),"ダイヤモンド");
assert.ok(diamond.window.document.querySelector("#ency-detail .ency-craft-grid"),"Diamond is craftable from a diamond block");
assert.match(diamond.window.document.title,/ダイヤモンドの作り方と使い方/);
diamond.window.close();
const bedrock=render("bedrock");
assert.equal(bedrock.window.document.querySelector("#ency-detail h1")?.textContent.trim(),"岩盤");
assert.equal(bedrock.window.document.querySelector("#ency-detail .ency-craft-grid"),null,"Non-craftable bedrock must not show a 3x3 recipe");
assert.match(bedrock.window.document.title,/岩盤の入手方法/);
bedrock.window.close();
const bad=render('not_a_real_item_name');
assert.match(bad.window.document.querySelector('#ency-detail').textContent,/見つかりません/);
bad.window.close();
console.log('Unified Minecraft item browser DOM: stone, diamond sword, name tag 26.4 recipe, diamond recipe, bedrock no-recipe, 2026 added item, unknown item passed.');
