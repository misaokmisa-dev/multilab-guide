import {$,esc,init,read,save,score,options,mark,link,norm} from './core.js';
import {imagePanel,bindImage} from './vision.js';
import {catalog,card,genre,hints,matchGame} from './roblox.js';
init();const games=await catalog();
$('work').innerHTML='<form class="pane" id="hunt"><h2>覚えていることを教えてください</h2><label>ゲーム内の景色・ルール・名前の一部<input type="search" id="q" maxlength="150" placeholder="例　ホテルで扉を開けて、ロッカーに隠れる"></label><div class="line">'+genre(games)+'<label>遊んだ時期<select id="when">'+options([['','不明'],...Array.from({length:new Date().getFullYear()-2005},(_,i)=>new Date().getFullYear()-i)])+'</select></label><label>遊び方<select id="group">'+options([['','どちらも'],['friends','友達と'],['solo','ひとり']])+'</select></label><button>候補を探す</button></div><p class="muted">公開リスト '+games.length.toLocaleString()+'件を照合します。時期を指定すると、上位候補の公開年を取得できた場合に限り後発の作品を除きます。旧アイコンや非公開作品は対象外です。</p><div class="line">'+['迷路','タワー','ホテル','ペット','海賊','学校','災害'].map(t=>'<button type="button" class="quiet">'+t+'</button>').join('')+'</div></form>'+imagePanel('snap','昔のゲーム画面から探す')+'<div class="result"><h2 id="count" aria-live="polite"></h2><div class="cards" id="hits"></div><button class="quiet row" id="more">さらに見る</button></div>';
let visual=[],limit=9,seq=0,results=[];
function show(){
 $('count').textContent=results.length?'候補 '+results.length+'件'+(visual.length?' ・ 画像の場面に似た候補':''):'条件に合う候補がありません。単語を減らしてください。';
 $('hits').innerHTML=results.slice(0,limit).map(([g,n,labels,date])=>card(g,(labels.length?'<small>手がかり　'+esc(labels.join('、'))+'</small>':'')+(date?'<small>'+date+'年公開</small>':'')+'<button class="quiet" data-choose="'+g.placeId+'">'+(read('picked',[]).includes(g.placeId)?'★ 見つけた作品':'これだった！')+'</button>')).join('');
 $('more').hidden=results.length<=limit
}
async function search(){
 const key=++seq,q=$('q').value.trim(),genre=$('genre').value,group=$('group').value,year=+$('when').value;
 const clues=hints.filter(([id,t])=>visual.includes(id)||t.split(' ').some(s=>norm(q).includes(norm(s))));
 limit=9;
 results=games.filter(g=>(!genre||g.genre===genre)&&(!group||g.with===group||g.with==='both'||g.playModes?.includes(group))).map(g=>{
  let {hit,n}=matchGame(g,q,visual,clues);
  return [g,n,hit.map(h=>h[1].split(' ')[0])]
 }).filter(x=>!q&&!visual.length||x[1]>=1.15).sort((a,b)=>b[1]-a[1]);
 if(year&&results.length){
  $('count').textContent='公開年を確認中…';
  try{let ids=results.slice(0,40).map(([x])=>x.universeId).join(',');
   const reply=await fetch('/api/guide-years?ids='+ids,{signal:AbortSignal.timeout(6500)}),dict=await reply.json();if(key!==seq)return;
   results=results.filter(r=>{const v=dict[r[0].universeId];if(Number.isInteger(v)){r[3]=v;return v<=year}return true}).sort((a,b)=>Number(!!b[3])-Number(!!a[3]))
  }catch{}if(key!==seq)return;
 }
 show()
}
$('hunt').onsubmit=e=>{e.preventDefault();visual=[];search();mark('use')};
$('hunt').onclick=e=>{if(e.target.type==='button'){$('q').value=e.target.textContent;visual=[];search()}};
$('hits').onclick=e=>{let id=e.target.dataset.choose;if(!id)return;const a=read('picked',[]);save('picked',a.includes(id)?a.filter(k=>k!==id):[id,...a].slice(0,40));mark('found');show()};
$('more').onclick=()=>{limit+=12;show()};
bindImage('snap',{labels:hints.map(h=>[h[0],h[2]]),onResult:r=>{visual=r.slice(0,3);$('q').value='';search()},onText:t=>{visual=[];$('q').value=t.slice(0,145);search()}});search();

