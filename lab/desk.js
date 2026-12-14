import {$,init,read,save,platform,link,esc,options,safeUrl,mark,busy} from './core.js';
import {routes} from './paths.js';
init();
const titles={replay:'動画の再現検索',materials:'材料チェック',quests:'今日のクエスト',build:'3D建築設計',fix:'装置の画像診断',afk:'同時稼働マップ',remember:'うろ覚え検索',party:'みんなの投票'};
const mods=Object.values(window.MLG_MOD_DATA?.lists||{}).flat();
let list=read('pins',{}),basket=read('basket',{}),world=read('world-'+read('slot',1),{}),recent=read('recent',[]),picked=read('picked',[]);
const versionSet=[...new Set(['26.4','26.3','26.2','26.1','1.21.11','1.21.10','1.21.8','1.21.4','1.21.1','1.20.1',...mods.map(x=>x.latest).filter(Boolean)])];
$('work').innerHTML='<div class="pane"><h2>プレイ環境</h2><div class="line"><label class="grow">機種<select id="system"></select></label><label>Java版バージョン<input id="ver" list="vers" maxlength="32" placeholder="指定なし"><datalist id="vers">'+options(versionSet)+'</datalist></label><label>ローダー<select id="loader">'+options([['','指定なし'],'fabric','forge','neoforge','quilt'],read('loader',''))+'</select></label></div><p class="hint">機種を動画検索と装置診断に、Java版の設定を下の更新確認に使用します。記録は同じブラウザでのみ利用できます。</p></div><div class="duo"><div class="pane"><h2>あなたへのおすすめ</h2><div id="recommend"></div></div><div class="pane"><h2>最近使ったツール</h2>'+(recent.map(([t,u])=>'<p>'+link(safeUrl(u),t)+'</p>').join('')||'<p>使ったツールがここに並びます。</p>')+'</div></div><div class="pane"><div class="headrow"><h2>お気に入り</h2><button id="refresh">MOD更新を確認</button></div><p>人気MODの星を押すと、今のバージョンとローダーに合う公開ファイルの更新を確認できます。</p><div id="pins"></div><div id="news" role="status"></div></div><div class="pane"><h2>見つけたROBLOXゲーム</h2><div id="rob">' + (picked.length?'読み込み中…':link(routes.remember,'ゲームを探す'))+'</div></div><div class="pane"><h2>ツール一覧</h2>'+Object.entries(titles).map(([id,name])=>'<p>'+link(routes[id],name)+'</p>').join('')+'<button class="quiet" id="clear">この端末の新ツールの記録を消去</button></div>';
const system=platform();$('ver').value=read('ver','');
function recommend(){
 let ids=new Set([basket.t?.length?'materials':null,world.seen||world.items?'quests':null,read('home',null)?'build':null,picked.length?'party':null,read('repair',null)?'fix':null,system.value==='java'?'quests':'replay','build','remember'].filter(Boolean));
 $('recommend').innerHTML=[...ids].slice(0,4).map(k=>'<p>'+link(routes[k],titles[k])+(k==='materials'?'　'+basket.t.length+'種を準備中':k==='quests'&&world.done?'　達成 '+world.done.length+'件':'')+'</p>').join('')
}
system.onchange=recommend;$('loader').onchange=()=>save('loader',$('loader').value);$('ver').oninput=()=>save('ver',$('ver').value.trim());
const watched=()=>Object.keys(list).filter(k=>k.startsWith('mod-')&&/^[a-z0-9-]+$/i.test(k));
function draw(){
 $('pins').innerHTML=Object.entries(list).map(([k,[t,u]])=>'<div class="headrow row">'+link(safeUrl(u),t,true)+'<button class="quiet" data-remove="'+esc(k)+'">解除</button></div>').join('')||'<p>'+link('/minecraft/mod-ranking','人気MODを探す')+'</p>';
 $('refresh').disabled=watched().length===0
}
$('pins').onclick=e=>{const k=e.target.dataset.remove;if(k){delete list[k];save('pins',list);$('news').textContent='';draw()}};
$('refresh').onclick=e=>busy(e.target,async()=>{
 const v=$('ver').value.trim(),l=$('loader').value,seen=read('versions',{});$('news').textContent='確認中…';
 const q=new URLSearchParams();if(v)q.set('game_versions',JSON.stringify([v]));if(l)q.set('loaders',JSON.stringify([l]));
 const out=[];for(const key of watched()){
   const slug=key.slice(4);let note;
   try{const r=await fetch('https://api.modrinth.com/v2/project/'+slug+'/version?'+q,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();
    const a=(await r.json()).sort((a,b)=>Date.parse(b.date_published)-Date.parse(a.date_published))[0],k=slug+'/'+v+'/'+l;
    note=a?(seen[k]&&seen[k]!==a.id?'新着　':!seen[k]?'初回確認　':'前回と同じ　')+a.version_number+'（'+a.version_type+'） '+a.date_published.slice(0,10):'該当ファイルなし';
    if(a)seen[k]=a.id
   }catch{note='取得できません。配布ページを確認してください。'}
   out.push('<p>'+link('https://modrinth.com/mod/'+slug+'/versions',list[key]?.[0]||slug,true)+'　'+esc(note)+'</p>');$('news').innerHTML=out.join('')
 }save('versions',seen);mark('use')
});
if(picked.length)fetch('/roblox/data/catalog.json').then(r=>r.json()).then(d=>{$('rob').innerHTML=picked.map(id=>'<p>'+link('https://www.roblox.com/ja/games/'+encodeURIComponent(id),d.games.find(x=>String(x.placeId)===id)?.name||id,true)+'</p>').join('')}).catch(()=>$('rob').textContent='現在一覧を取得できません。');
$('clear').onclick=()=>{if(!confirm('新ツールで保存した記録とお気に入りを全て消去しますか？'))return;for(const k of Object.keys(localStorage))if(k.startsWith('mlg6.'))localStorage.removeItem(k);location.reload()};draw();recommend();
