'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const flows = fs.readdirSync(path.join(__dirname,'../ai/flows')).filter(f=>f.endsWith('.json'));
const node = (flow,name)=>flow.nodes.find(n=>n.name===name);
const execute = (n,items=[],state={})=>vm.runInNewContext('(function(){'+n.parameters.jsCode+'\n})()',
 {$input:{all:()=>items},$getWorkflowStaticData:()=>state},{timeout:1000});
test('Lab pages have canonical URLs, discoverable links and private workbenches',()=>{
 const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/mlabg\.com(\/(?:ai|minecraft\/server-guide)\/[^<]*)<\/loc>/g)].map(m=>m[1]);
 assert.equal(new Set(urls).size,19);
 const map=read('sitemap.html');
 for(const url of urls){
  const page=read('.'+url+'index.html');
  assert.ok(map.includes('href="'+url+'"'));
  assert.ok(page.includes('rel="canonical" href="https://mlabg.com'+url+'"'));
  assert.equal((page.match(/<h1>/g)||[]).length,1);
  if(page.includes('id="bench"'))assert.ok(page.includes('sandbox="allow-scripts allow-forms"'));
  assert.ok(page.includes('ad-review-gate.js')&&page.includes('affiliate-tracker.js'));
 }
 assert.match(read('ai/workbench.html'),/connect-src 'none'/);
 assert.doesNotMatch(read('ai/bench.js'),/\b(?:fetch|navigator\.sendBeacon|XMLHttpRequest|localStorage|eval)\b/);
});
const expected={youtube:'マイクラ×2',stock:'再入荷',social:'初めて',jobs:'在宅 データ整理',listing:'USBマイク',minecraft:'Java版',invoices:'請求書',refresh:'料金ガイド',events:'20:00',sales:'1660'};
for(const file of flows)test('Workflow sample and delivery guard: '+file,()=>{
 const slug=file.replace('.json',''),flow=JSON.parse(read('ai/flows/'+file));
 assert.equal(flow.active,false);assert.equal(flows.length,10);
 assert.ok(read('ai/automation/'+slug+'/index.html').includes('/ai/flows/'+file));
 const ids=flow.nodes.map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
 for(const [name,edges] of Object.entries(flow.connections)){
  assert.ok(node(flow,name));
  for(const edge of edges.main.flat())assert.ok(node(flow,edge.node));
 }
 for(const n of flow.nodes){
  assert.ok(!n.credentials);
  if(n.type==='n8n-nodes-base.discord'||n.parameters.operation==='addLabels')assert.equal(n.disabled,true);
 }
 const demo=execute(node(flow,'練習データ')||node(flow,'商品情報を編集'));
 const action=node(flow,'集計と条件設定');
 const result=execute(action,demo);
 assert.ok(JSON.stringify(result).includes(expected[slug]));
 const gate=node(flow,'練習時は送らない')||node(flow,'本番のみメールIDを抽出');
 if(gate)assert.equal(execute(gate,result).length,0);
 if(slug==='jobs')assert.doesNotMatch(result[0].json.message,/出社必須/);
 if(slug==='minecraft'){
  const state={},entries=JSON.parse(read('minecraft/strategy/updates/releases.json')).releases;
  assert.equal(execute(action,[{json:{releases:entries}}],state)[0].json.baseline,true);
  const newer=[{channel:'java-test',version:'ignore',source:'https://www.minecraft.net/'},{channel:'bedrock',version:'new',source:'https://www.minecraft.net/'},...entries];
  const next=execute(action,[{json:{releases:newer}}],state);
  const sent=execute(gate,next);
  assert.equal(sent.length,1);assert.match(sent[0].json.message,/統合版 new/);
  assert.doesNotMatch(sent[0].json.message,/ignore/);
  assert.ok(!execute(action,[{json:{releases:newer}}],state)[0].json.message);
 }
 if(slug==='stock'){
  const state={},product={id:'x',price:300,inStock:true};
  assert.ok(execute(action,[{json:product}],state)[0].json.baseline);
  assert.equal(execute(action,[{json:product}],state).length,0);
  assert.match(execute(action,[{json:{...product,price:250}}],state)[0].json.message,/250円/);
 }
});
