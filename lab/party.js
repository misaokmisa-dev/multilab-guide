import {$,init,mark,copy,packed,unpack,shareUrl,params,options,link,esc} from './core.js';
import {catalog,card,genre,sample,ballot} from './roblox.js';
init();const games=await catalog(),index=new Map(games.map(g=>[g.placeId,g]));
const valid=r=>r&&Number.isInteger(r.n)&&r.n>=2&&r.n<=10&&Array.isArray(r.ids)&&r.ids.length>1&&r.ids.length<=12&&new Set(r.ids).size===r.ids.length&&r.ids.every(id=>index.has(id))&&Array.isArray(r.votes)&&r.votes.length<=r.n&&r.votes.every(v=>Array.isArray(v)&&v.length>0&&v.length<=r.ids.length&&new Set(v).size===v.length&&v.every(id=>r.ids.includes(id)));
let room=unpack(params().get('vote')),chosen=new Set(),filter='',amount=3;
function create(error=''){
 let saved=room?.ids;room=null;chosen.clear();
 $('work').innerHTML='<div class="pane"><h2>候補を選んでリンクを回す</h2><p>1人目が投票後、次の人へリンクを送ります。最後の人が結果リンクを共有すれば全員で確認できます。手渡しでも遊べます。</p><div class="line"><label>人数<select id="count">'+options([2,3,4,5,6,7,8,9,10],amount)+'</select></label>'+genre(games)+'<label>プレイ時間の目安<select id="mins">'+options([[999,'指定なし'],[10,'10分まで'],[20,'20分まで'],[30,'30分まで']])+'</select></label><button id="pick" class="quiet">候補を入れ替える</button></div><p class="warn" id="error" role="status">'+esc(error)+'</p><div class="line"><label class="grow">ゲーム名から追加<input type="search" list="game-options" id="manual" maxlength="100"></label><datalist id="game-options">'+games.map(g=>'<option value="'+esc(g.name)+'"></option>').join('')+'</datalist><button class="quiet" id="add">候補に追加</button></div><div id="choices" class="cards row"></div><div class="line"><button id="start">投票を始める</button><span id="size"></span></div></div>';
 let ids=saved||[];
 function show(){ $('choices').innerHTML=ids.map(id=>card(index.get(id),'<button data-id="'+id+'" class="quiet">候補から外す</button>')).join('');$('size').textContent=ids.length+' / 12件（2件以上）';$('start').disabled=ids.length<2}
 function pick(){const pool=games.filter(g=>g.with!=='solo'&&(!$('genre').value||$('genre').value===g.genre)&&g.minutes<=+$('mins').value);ids=sample(pool,6).map(g=>g.placeId);show()}
 $('genre').onchange=$('mins').onchange=$('pick').onclick=pick;
 $('add').onclick=()=>{const g=games.find(x=>x.name===$('manual').value);if(!g||ids.length===12||ids.includes(g.placeId)){$('error').textContent='未登録のゲームを一覧から選んでください（最大12件）。';return}ids.push(g.placeId);$('manual').value='';$('error').textContent='';show()};
 $('choices').onclick=e=>{if(e.target.dataset.id){ids=ids.filter(v=>v!==e.target.dataset.id);show()}};
 $('start').onclick=()=>{room={n:amount=+$('count').value,ids,votes:[]};draw()};if(saved)show();else pick()
}
function draw(sent=false){
 const {n,ids,votes}=room,total=votes.length,done=total===n;
 const url=shareUrl({vote:packed(room)});history.replaceState(null,'',url);
 const result=ballot(n,ids,votes);
 $('work').innerHTML='<div class="result"><div class="headrow"><h2>'+(done?(result.winners.length?'満場一致！ '+result.winners.length+'作品':'全員一致なし。得票順に相談しよう'):sent?'次の人に回そう':(total+1)+'人目の投票')+'</h2><span class="badge">'+total+' / '+n+'人が投票済み</span></div><progress value="'+total+'" max="'+n+'"></progress>'+
 (done||sent?'<div class="line"><button id="share">'+(done?'結果のリンクをコピー':'次の人用リンクをコピー')+'</button>'+(sent&&!done?'<button class="quiet" id="pass">この端末で続ける</button>':'')+'</div><p class="muted">リンクには候補と全投票内容が含まれます。同じリンクから別々に投票しても合算されません。最新のリンクを順番に渡してください。</p>':'<p>遊びたいものをすべて選んでください。前の人の票は集計後に表示します。</p>')+
 (!sent||done?'<div class="cards">'+(done?result.rank:ids.map(id=>[id,0])).map(([id,count])=>card(index.get(id),done?'<strong class="badge">'+(count===n?'全員一致　':'')+count+'票</strong>':'<button data-id="'+id+'" aria-pressed="false">遊びたい</button>')).join('')+'</div>':'')+
 '<div class="line">'+(!done&&!sent?'<button id="cast" disabled>投票を確定</button>':'')+'<button id="again" class="quiet">候補選びに戻る</button></div></div>';
 $('again').onclick=()=>{history.replaceState(null,'',location.pathname);create()};
 if($('share'))$('share').onclick=e=>{mark('share');copy(url,e.target)};
 if($('pass'))$('pass').onclick=()=>draw();
 if($('cast'))$('cast').onclick=()=>{if(!chosen.size)return;room.votes.push([...chosen]);chosen.clear();mark('use');draw(true);$('work').scrollIntoView()};
}
$('work').addEventListener('click',e=>{const id=e.target.dataset.id;if(!room||!id||!$('cast'))return;chosen.has(id)?chosen.delete(id):chosen.add(id);e.target.setAttribute('aria-pressed',String(chosen.has(id)));e.target.textContent=chosen.has(id)?'選択済み':'遊びたい';$('cast').disabled=!chosen.size});
if(valid(room))draw();else{room=null;create(params().has('vote')?'投票リンクが不完全か、候補が更新されました。新しい投票を作れます。':'')}

