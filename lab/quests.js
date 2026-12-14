import {$,init,read,save,mark,link,options,esc,busy,packed} from './core.js';
import {parseWorld} from './world.js';
import {routes} from './paths.js';
import {nano} from './vision.js';
init();
const names=new Map([...MLG_ITEMS.items,...MLG_ITEM_ADDITIONS.items].map(r=>[r[1],r[2]]));
const stages=['はじめたばかり','鉄の道具を使う','ダイヤを入手','ネザーに到達','エンド探索'];
const advancements=[
 ['story/mine_stone','石器時代','cobblestone'],['story/upgrade_tools','石の道具を作る','stone_pickaxe'],['story/smelt_iron','鉄インゴットを得る','iron_ingot'],['story/iron_tools','鉄のツルハシを作る','iron_pickaxe'],['story/mine_diamond','ダイヤモンドを手に入れる','diamond'],['story/enter_the_nether','ネザーに入る','obsidian'],['story/enchant_item','エンチャントする','enchanting_table'],['story/enter_the_end','エンドに入る','ender_eye'],['end/kill_dragon','ドラゴンを倒す','bow'],['end/elytra','エリトラを見つける','elytra'],['nether/find_fortress','ネザー要塞を見つける','blaze_rod'],['adventure/adventuring_time','冒険の時間','compass']
];
const biomes={plains:'平原',forest:'森林',birch_forest:'シラカバの森',meadow:'草地',cherry_grove:'サクラの林',desert:'砂漠',swamp:'沼地',mangrove_swamp:'マングローブの沼地',jungle:'ジャングル',badlands:'荒野',snowy_plains:'雪原',taiga:'タイガ',mushroom_fields:'キノコ島',deep_dark:'ディープダーク',lush_caves:'繁茂した洞窟'};
const tasks=[
 [0,10,'冒険','石の道具をそろえる','石を採掘し、ツルハシと斧を作ります。',{stone_pickaxe:1,stone_axe:1}],
 [0,20,'建築','釣り場を作る','水辺に柵と足場を置き、釣り竿を作ります。',{oak_planks:24,oak_fence:6,fishing_rod:1}],
 [0,25,'協力','花壇を3色で飾る','色ごとに担当を決め、拠点に花を持ち寄ります。',{poppy:3,dandelion:3,cornflower:3}],
 [0,15,'建築','玄関から畑まで照らす','夜に通る道に灯りを置き、段差を整えます。',{torch:16,oak_slab:12}],
 [0,30,'装置','サトウキビの収穫区画を作る','水ぎわに植え、自動化する前に成長を確認します。',{sugar_cane:8,water_bucket:1},'sugar-cane'],
 [1,30,'装置','自動かまどを組む','上に素材、横に燃料、下に回収用ホッパーをつなぎます。',{hopper:3,furnace:1,chest:3}],
 [1,45,'建築','小さな山小屋を建てる','立体図を開き、屋根と壁を選びます。',{spruce_log:24,glass:8},'house'],
 [1,30,'冒険','地下探索の拠点を作る','松明・盾・予備のツルハシを用意し、戻れる道を作ります。',{shield:1,torch:32,iron_pickaxe:1}],
 [1,60,'装置','製鉄所のための場所を選ぶ','周辺の村と干渉しない場所を探し、村人の移送路を計画します。',{bed:0,rail:16,minecart:1},'iron-golem'],
 [2,30,'協力','地図を持って未踏の方角へ','コンパスを準備して別方向に探索し、帰還後に地図を並べます。',{compass:2,map:2}],
 [2,60,'冒険','エンチャント部屋を用意','机と本棚の間を空け、先に机を設置します。',{enchanting_table:1,bookshelf:15}],
 [3,30,'協力','ネザーの道を整備する','片方は資材、もう片方は安全な通路を担当します。',{cobblestone:128,torch:16}],
 [3,15,'建築','玄関に目印の照明を作る','グロウストーンとトラップドアを組み合わせます。',{glowstone:2,oak_trapdoor:8}],
 [4,45,'冒険','空の旅に備える','エリトラの耐久を確かめ、打ち上げ花火を準備します。',{paper:16,gunpowder:16}]
];
const day=new Date().toLocaleDateString('sv-SE'),dayNum=Number(day.replaceAll('-',''));
$('work').innerHTML='<div class="pane"><div class="line"><label class="grow">この端末の保存先<select id="slot">'+options([1,2,3,4,5].map(i=>[i,'ワールド '+i]),read('slot',1))+'</select></label><button id="clear" class="quiet">この記録を消去</button></div><label class="row">Java版の統計・進捗・持ち物（複数選択可）<input type="file" multiple id="files" accept=".json,.dat"></label><p class="hint">ワールド内の stats と advancements の各 JSON、playerdata の .dat または level.dat を同じ保存先に追加できます。元ファイルは保存せず、必要な項目だけをこの端末に保存します。</p><p class="status" id="status" role="status"></p><div class="trio"><label>進み具合<select id="level">'+options(stages.map((x,i)=>[i,x]))+'</select></label><label>持ち時間<select id="time">'+options([[15,'15分'],[30,'30分'],[60,'1時間以上']],30)+'</select></label><label>遊び方<select id="focus">'+options(['おまかせ','冒険','装置','建築','協力'])+'</select></label></div></div><div class="result" id="today"></div><div class="pane" id="stats"></div>';
let data;
const key=()=>'world-'+$('slot').value;
function load(){data=read(key(),{});$('level').value=data.level||0;$('time').value=data.time||30;$('focus').value=data.focus||'おまかせ';$('status').textContent='';show()}
function estimate(){const a=data.achieved||[],s=[...(data.seen||[]),...(data.items||[]).map(x=>x[0])];return a.includes('story/enter_the_end')||s.includes('elytra')?4:a.includes('story/enter_the_nether')||s.includes('netherrack')?3:a.includes('story/mine_diamond')||s.includes('diamond')?2:a.includes('story/smelt_iron')||s.includes('iron_ingot')?1:0}
function show(){
 const level=+$('level').value,time=+$('time').value,focus=$('focus').value;Object.assign(data,{level,time,focus});if(data.day!==day){data.day=day;data.done=[]}save(key(),data);
 const stock=new Map();for(const [k,n] of data.items||[])stock.set(k,n+(stock.get(k)||0));
 const linkItem=k=>link('/minecraft/strategy/items/detail/'+k,names.get(k)||k);
 const scored=tasks.map(([lvl,minutes,tag,name,desc,need,tool],id)=>{
  const list=Object.entries(need).filter(([k,n])=>n&&names.has(k)),fit=list.filter(([k,n])=>stock.get(k)>=n).length;
  return {minutes,tag,name,desc,list,tool,id,value:(lvl>level||minutes>time?-100:0)+(focus===tag?8:0)+fit+lvl*.5+Math.sin((dayNum+id*13+Number($('slot').value))*45)*2}
 }).filter(a=>a.value>-50).sort((a,b)=>b.value-a.value);
 const picked=scored.slice(0,3);
 $('today').innerHTML='<div class="headrow"><h2>'+day+' のクエスト</h2><span class="badge">'+esc(stages[level])+'</span></div><p class="muted">時間と進行度を優先し、好みや手持ちで順番を調整します。材料は準備の目安です。</p><div class="cards">'+picked.map(a=>'<article class="tile"><span class="badge">'+a.tag+' · 約'+a.minutes+'分</span><h3 class="row">'+a.name+'</h3><p>'+a.desc+'</p><p class="muted">'+a.list.map(([k,n])=>linkItem(k)+' ×'+n+(data.items?'（不足 '+Math.max(0,n-(stock.get(k)||0))+'）':'')).join('、')+'</p><div class="line">'+link(routes.materials+'#list='+packed({t:a.list,s:[...stock]}),'材料を確認')+(a.tool?link(a.tool==='house'?routes.build:'/minecraft/strategy/farm-designer/'+a.tool,'設計を開く'):'')+'</div><label><input type="checkbox" value="'+a.id+'" '+(data.done.includes(a.id)?'checked':'')+'>今日の目標を達成</label></article>').join('')+'</div><div class="line"><button id="ai" class="quiet">端末AIで今日の手順を作る</button><span class="hint">対応ブラウザ限定。初回にモデルを取得する場合があります。</span></div><p class="status" id="advice" style="white-space:pre-wrap"></p>';
 $('today').onchange=e=>{const k=+e.target.value;data.done=data.done.filter(i=>i!==k);if(e.target.checked)data.done.push(k);save(key(),data)};
 const missing=[...names.keys()].filter(k=>!data.seen?.includes(k)&&!stock.has(k)&&!k.endsWith('_spawn_egg'));
 $('stats').innerHTML='<h2>このワールドの記録</h2><p>'+[data.seen?'統計に登場 '+data.seen.length+'種 ・ 約'+data.hours+'時間':'統計なし',data.achieved?'進捗達成 '+data.achieved.length+'件':'進捗なし',data.items?'持ち物 '+stock.size+'種':'持ち物なし'].join('　')+'</p>'+
 (data.achieved?'<details><summary>主要な進捗と未確認のバイオーム</summary>'+advancements.map(([k,n,i])=>'<p>'+(data.achieved.includes(k)?'達成済み':'未確認')+'　'+n+'　'+linkItem(i)+'</p>').join('')+'<p>「冒険の時間」の記録で未確認の例　'+(data.achieved.includes('adventure/adventuring_time')?'対象進捗を達成済み':Object.keys(biomes).filter(k=>!data.biomes.includes(k)).map(k=>biomes[k]).join('、')||'候補なし')+'</p></details>':'')+
 (data.seen?'<details><summary>統計・持ち物で未確認のアイテム</summary><p>記録にないものを表示します。未入手と断定できず、サバイバルで入手できないものも含みます。</p><label>図鑑名で絞り込む<input type="search" id="filter"></label><div id="missing"></div></details>':'')+'<div class="line">'+link('/minecraft/world-development','発展度を採点する')+link('/minecraft/strategy/farm-designer/','自動装置を調べる')+'</div>';
 if($('filter')){const list=()=>{let m=missing.filter(k=>names.get(k).includes($('filter').value)||k.includes($('filter').value));$('missing').innerHTML='<p>'+m.length+'件中、先頭60件</p>'+m.slice(0,60).map(linkItem).join('、')};$('filter').oninput=list;list()}
 $('ai').onclick=e=>busy(e.target,async()=>{const out=$('advice');out.textContent='端末内で提案を作成しています…';try{out.textContent=await nano('Minecraftの攻略。'+stages[level]+'、持ち時間'+time+'分。'+picked.map(a=>a.name).join('、')+'の中で一つを選び、必要な作業を日本語で簡潔に3つ。ゲーム内で実行できることだけ。')}catch{out.textContent='端末AIを利用できません。上の目標と作業手順は引き続き利用できます。'}})
}
$('slot').onchange=()=>{save('slot',$('slot').value);load()};$('clear').onclick=()=>{if(confirm('この保存先の統計・持ち物と達成記録を削除しますか？')){save(key(),{});load()}};
for(const k of ['level','time','focus'])$(k).onchange=show;
$('files').onchange=async e=>{const list=[...e.target.files].slice(0,4),slot=key(),d=data,notes=[];e.target.value='';for(const f of list){try{const x=await parseWorld(f,names);Object.assign(d,x);notes.push(x.items?'持ち物を更新':x.seen?'統計を更新':'進捗を更新')}catch{notes.push('読み取れないファイルがあります。Java版のJSONまたはDATを確認してください。')}}
 if(slot!==key()||d!==data)return;$('status').textContent=notes.join(' ／ ');$('level').value=estimate();show();mark('use')};
load();
