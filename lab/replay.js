import {$,esc,init,mark,fav,score,platform,platforms,read,save,params,shareUrl,link,copy} from './core.js';
import {routes} from './paths.js';
import {bedlinks,scenes} from './scenes.js';
import {imagePanel,bindImage} from './vision.js';
init();
const mods=[...new Map(Object.values(window.MLG_MOD_DATA?.lists||{}).flat().map(x=>[x.slug,x])).values()];
const chips=rows=>rows.map(([id,title])=>'<button type="button" class="quiet" data-scene="'+id+'">'+esc(title)+'</button>').join('');
$('work').innerHTML='<form class="pane" id="find"><div class="line"><label class="grow">動画で見たもの、やりたいこと<input type="search" id="words" maxlength="160" placeholder="例　木を切ると全部倒れる"></label><label>遊ぶ機種<select id="system"></select></label><button>候補を探す</button></div><p class="hint">名前が分からなくても、画面の位置・見た目・動きを書いてください。</p><div class="tabs">'+chips(scenes.slice(0,5))+'</div></form>'+imagePanel('pic','スクリーンショットから探す')+'<div class="stack" id="hits" aria-live="polite"></div><details><summary>再現したい遊び方を一覧から選ぶ（'+scenes.length+'件）</summary><div class="tabs">'+chips(scenes)+'</div></details>';
const system=platform(),box=$('words'),hits=$('hits');
let picks=[],visual=false,community={};
function present(s){
 const [id,title,,,slug,name,clue,bKey,bed]=s,java=system.value==='java',key=java?(slug?'mod':'skies'):bKey;
 const [label,path]=key==='mod'?[name,'']:bedlinks[key];
 const url=key==='mod'?'https://modrinth.com/mod/'+slug:'https://www.minecraft.net/ja-jp/'+path;
 const status=key==='mod'?'Java版 MOD候補':key==='market'?'対応未確認':key==='base'||key==='skies'?'標準機能で近づける':'統合版 アドオン候補';
 const img=mods.find(x=>x.slug===slug)?.icon,device=system.selectedOptions[0].textContent;
 const id2=id+'-'+system.value;
 const liked=read('votes',{})[id2];
 return '<article class="result"><div class="headrow"><span class="badge">'+esc(device)+' · '+status+'</span>'+fav('scene-'+id2,title+'（'+device+'）',routes.replay+'#case='+id+'&on='+system.value)+'</div><h2 class="row">'+esc(title)+'</h2>'+
 (java&&img?'<img loading="lazy" class="thumb" alt="" src="'+esc(img)+'">':'')+
 '<h3>'+esc(label)+'</h3><p>'+esc(java?clue:bed)+'</p>'+
 (!java&&slug?'<p class="muted">動画がJava版なら '+esc(name)+' が候補です。'+esc(clue)+' Java版のMODファイルは統合版には使えません。</p>':'')+
 '<p class="muted">'+(key==='mod'?'配布ページのVersionsでゲーム版とローダーを選び、必要な前提MODも確認してください。':key==='market'?'一致する配布物は確認できていません。説明欄で配布の有無も確認してください。':key==='base'||key==='skies'?'標準機能は追加購入不要です。対応バージョンを確認してください。':'マーケットプレイスで候補名を検索し、機種対応・価格・既存ワールドでの利用可否を確認。導入前に世界をコピーしてください。')+'</p>'+
 '<div class="line">'+link(url,key==='mod'?'Modrinthで確認':label+'を確認',true)+link(java?'/minecraft/mods/install':'https://www.minecraft.net/ja-jp/article/introducing-add-ons-jp',java?'導入手順':'アドオンの使い方')+
 (id==='pegasus'?link('https://www.minecraft.net/ja-jp/article/chase-the-skies-and-vibrant-visuals-playable-today-jp','飛び方を確認'):'')+
 '<button type="button" class="quiet" data-share="'+id+'">この候補を共有</button></div><div class="line" data-votes="'+id2+'">'+[['found','これだった！'],['different','似ているけど違う'],['worked','導入できた'],['failed','動かなかった']].map(([k,t])=>'<button type="button" class="quiet" aria-pressed="'+(liked===k)+'" data-vote="'+k+'">'+t+'</button>').join('')+'</div><small>'+esc(community[id2]||'感想は機種・候補ごとに集計します。画像・検索語は含みません。')+'</small></article>'
}
function render(){
 let q=box.value.trim(),java=system.value==='java';
 let list=picks.length?picks.map(k=>scenes.find(s=>s[0]===k)).filter(Boolean):scenes.map(s=>[s,score(q,[s[1],...s[2].split(' '),s[5],s[4]])+(read('votes',{})[s[0]+'-'+system.value]==='found'?0.3:0)]).filter(a=>a[1]>=1.3).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);
 let more=java&&!picks.length&&q?mods.map(m=>[m,score(q,[m.title,m.slug,m.description])]).filter(([m,n])=>n>=1.8&&!list.some(s=>s[4]===m.slug)).sort((a,b)=>b[1]-a[1]).slice(0,5):[];
 if(!q&&!picks.length){hits.innerHTML='<div class="pane"><h2>最近の標準機能もチェック</h2><p>空を飛ぶ乗り物や、光や水の映像表現は標準機能でも実現できる場合があります。</p><div class="line">'+chips(scenes.filter(s=>['shadow','pegasus'].includes(s[0])))+link('/minecraft/strategy/updates/','新しくできること')+'</div></div>';return}
 hits.innerHTML=(list.length?'<p class="banner">'+(visual?'画像の特徴に近い順です。':'似た遊び方の候補です。')+'動画と同じ配布物かは未確認です。</p>':'')+list.map(present).join('')+
 (more.length?'<div class="pane"><h2>人気MODからも探す</h2>'+more.map(([m])=>'<p>'+link('https://modrinth.com/mod/'+m.slug,m.title,true)+'　'+esc(m.description)+'</p>').join('')+'</div>':'');
 if(!list.length&&!more.length){hits.innerHTML='<div class="pane"><h2>候補が見つかりません</h2><p>「地図」「体力」など短い特徴に変えるか、スクショで探してください。実況者専用の非公開データや動画編集の場合もあります。</p>'+link('/minecraft/mod-ranking','人気MODを見る')+'</div>';mark('miss')}
 else mark('use',list[0]?.[0]||'ranking')
}
function select(ids,image=false){picks=ids;visual=image;box.value=image?'':scenes.find(s=>s[0]===ids[0])?.[1]||'';render()}
$('find').onsubmit=e=>{e.preventDefault();picks=[];visual=false;render()};
box.oninput=()=>{picks=[];visual=false};system.onchange=render;
$('work').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.scene){select([d.scene]);hits.scrollIntoView({block:'start'})}
 if(d.share){copy(shareUrl({case:d.share,on:system.value}),b);mark('share')}
 if(d.vote){const row=b.parentElement,k=row.dataset.votes,v=read('votes',{});if(v[k]===d.vote)return;
  v[k]=d.vote;save('votes',v);mark(d.vote,k);for(const c of row.children)c.setAttribute('aria-pressed',String(c===b));row.nextElementSibling.textContent='回答を記録しました。'}
});
bindImage('pic',{labels:scenes.map(s=>[s[0],s[3]]),onResult:ids=>select(ids.slice(0,3),true),onText:t=>{picks=[];visual=false;box.value=t.slice(0,160);render()}});
const prm=params();if(platforms.some(p=>p[0]===prm.get('on')))system.value=prm.get('on');
if(scenes.some(s=>s[0]===prm.get('case')))select([prm.get('case')]);else{try{box.value=sessionStorage.getItem('mlg6.next')||'';sessionStorage.removeItem('mlg6.next')}catch{}render()}
window.addEventListener('hashchange',()=>{
 const p=params(),id=p.get('case');
 if(!scenes.some(s=>s[0]===id))return;
 if(platforms.some(s=>s[0]===p.get('on')))system.value=p.get('on');
 select([id]);hits.scrollIntoView({block:'start'})
});
if(location.hostname==='mlabg.com')fetch('/api/guide-feedback').then(r=>r.json()).then(v=>{for(const r of v.results||[])if(Number(r.n)>=5)community[r.id]='過去30日間の回答　参考になった・導入できた '+Number(r.yes)+' / '+Number(r.n)+'件（概算）';
 for(const row of hits.querySelectorAll('[data-votes]'))if(community[row.dataset.votes])row.nextElementSibling.textContent=community[row.dataset.votes]
}).catch(()=>{});
