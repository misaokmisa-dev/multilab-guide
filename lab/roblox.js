import {$,esc,read,save,score,norm,link,options,fav} from './core.js';
export async function catalog(){
 try{let r=await fetch('/roblox/data/catalog.json');if(!r.ok)throw Error();const j=await r.json();
 const list=[...new Map(j.games.filter(x=>/^\d+$/.test(x.placeId)&&x.name).map(x=>[String(x.placeId),{...x,placeId:String(x.placeId)}])).values()];
 if(!list.length)throw Error();return list
 }catch{$('work').innerHTML='<p class="warn">ゲーム一覧を取得できません。通信を確認して再読み込みしてください。</p>';throw Error('catalog')}
}
export const gameUrl=g=>'https://www.roblox.com/ja/games/'+g.placeId;
export function card(g,extra){
 return '<div class="tile"><img class="thumb" width="72" height="72" alt="" loading="lazy" src="/api/roblox-icon?universeId='+encodeURIComponent(g.universeId)+'"><h3>'+link(gameUrl(g),g.name,true)+'</h3><small>'+esc(g.genre)+' ・ 目安 '+esc(g.minutes)+'分</small><p style="clear:both">'+esc(g.short||g.reason)+'</p><div class="line">'+(extra??fav('game-'+g.placeId,g.name,gameUrl(g)))+'</div></div>'
}
export const genre=games=>'<label>ジャンル<select id="genre">'+options([['','すべて'],...new Set(games.map(g=>g.genre))])+'</select></label>';
export function sample(games,n){let s=games.slice();for(let i=0;i<Math.min(n,s.length);i++){let j=i+Math.floor(Math.random()*(s.length-i));[s[i],s[j]]=[s[j],s[i]]}return s.slice(0,n)}
export function ballot(total,ids,votes){const rank=ids.map(id=>[id,votes.filter(v=>v.includes(id)).length]).sort((a,b)=>b[1]-a[1]);return {rank,winners:rank.filter(([id,count])=>votes.length===total&&count===total).map(p=>p[0])}}
export const hints=[
 ['doors','ホテル 廊下 ラッシュ ドア ロッカー エレベーター 扉を開け 開けて クローゼット 扉 開ける 100 暗い 隠れる ドアーズ','a dark hotel corridor with numbered doors and closets',/doors|ドアーズ/i],
 ['escape','鬼ごっこ 迷路 脱出 逃げる 鍵 追いかけ','a player escaping a monster through a maze',/迷路|脱出|追いかけ|逃げ|evade|escape/i],
 ['rp','街 町 家 車 生活 ブルックヘイブン 病院 学校 ロールプレイ','a city role play game with houses cars and schools',/ブルックヘイブン|brookhaven|ロールプレイ|タウン/i],
 ['obby','落ちたら 障害物 パルクール ジャンプ カラフル タワー 地獄の塔','rainbow colored platform jumps and a tall obstacle tower',/タワー|obby|アスレ|ジャンプ/i],
 ['pet','赤ちゃん 動物 家族 ペット 交換 トレード タマゴ 孵化 養子','cute pets pet eggs and babies in a colorful town',/adopt me|ペット|孵化/i],
 ['fruit','海賊 果物 船 島 海 フルーツ 能力 悪魔の実','a pirate adventure with islands fruit and ships',/海賊|フルーツ|果物/i],
 ['mystery','保安官 探偵 犯人 役職 コイン 3つ 投票 市民 ミステリー','a murder mystery detective round inside a mansion',/murder mystery|ミステリー|人狼/i],
 ['disaster','災害 津波 地震 火山 雷 生き延びる サバイバル','tornados floods natural disasters on an island',/災害|津波|地震|disaster/i],
 ['farm','植物 庭 畑 種 育てる 果物 農園','growing crops in a vegetable garden',/庭|植物|農園|garden/i],
 ['forest','夜 森 鹿 たき火 子ども 救出 キャンプ','campfire survival game in a forest with a deer at night',/99.*(夜|night)|森|キャンプ/i],
 ['car','レース 車 運転 ドリフト バイク','racing cars on a road',/レース|運転|ドリフト|車/i],
 ['sport','スポーツ サッカー スタジアム ボール ゴール','a soccer stadium or basketball court',/サッカー|バスケ|スポーツ/i]
];
if(typeof document!=='undefined')document.addEventListener('error',e=>{if(e.target?.classList?.contains('thumb'))e.target.hidden=true},true);

export function matchGame(g,q,visual=[],clues=hints.filter(([id,t])=>visual.includes(id)||t.split(' ').some(s=>norm(q).includes(norm(s))))){
 const fields=[g.name,g.originalName,g.short,g.reason,g.genre,...(g.tags||[])],str=fields.join(' ');
 const hit=clues.filter(h=>h[3].test(str));
 let n=score(q,fields);
 for(const h of hit){
  const words=h[1].split(' ').filter(w=>norm(q).includes(norm(w)));
  const direct=h[3].test(g.name+' '+(g.originalName||''));
  n+=(direct?10:4)+Math.min(4,words.length)*(direct?5:2)+(visual.includes(h[0])?8-visual.indexOf(h[0])*2:0)
 }
 return {hit,n}
}
