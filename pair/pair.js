// The fragment is portable, not a secret. v1 bits refer to stable option IDs.
// Links are scoped to one theme. No user-provided text is rendered.
(() => {
 'use strict';
 const $ = s => document.querySelector(s);
 const theme = Number(document.body.dataset.topic);
 const address = location.origin + location.pathname;
 const cards = [...document.querySelectorAll('.option')];
 const plans = [...document.querySelectorAll('#plans details')];
 const label = i => cards[i].querySelector('b').textContent;
 const idea = i => plans[i].querySelector('p').textContent;
 const indices = m => cards.map((_,i)=>i).filter(i=>m & (1<<i));
 const section = $('#screen'), picker = $('#pick'), tabs = $('nav');
 const status = $('#status');
 const title = $('h1').textContent;
 let mode = 'host', mask = 0, first = 0;
 // A chat may open another invitation in a tab that's already on this page.
 window.addEventListener('hashchange',()=>{
   if(location.hash.length===9 && /^#[0-9a-fir]+$/.test(location.hash))location.reload();
 });
 const incoming = location.hash==='#help' ? '' : location.hash.slice(1) || history.state?.pairCode || '';
 if (incoming && location.hash) {
   try { history.replaceState({pairCode:incoming},'',location.pathname); } catch {}
 }
 // Count steps only. Neither fragments nor answers are event parameters.
 function track(key,event='click'){
   if(location.hostname!=='mlabg.com')return;
   const data={event,platform:'site',path:location.pathname,item:'funnel:pair-'+key};
   try {navigator.sendBeacon('/api/affiliate-event',new Blob([JSON.stringify(data)],{type:'application/json'}));}catch{}
   if(typeof window.gtag==='function')window.gtag('event','pair_'+key,{page_location:address});
 }
 if(!location.hash){
   const analytics = document.createElement('script');
   analytics.src='/affiliate-tracker.js?v=20261028full';
   document.head.append(analytics);
 }
 function code(kind,m,id=0){
   const body='1'+theme+kind+m.toString(16).padStart(2,'0')+id;
   const check=[...body].reduce((n,c)=>(n*31+c.charCodeAt(0))%251,0);
   return body+check.toString(16).padStart(2,'0');
 }
 function parse(s){
   if(!/^1[0-5][ir][0-9a-f]{2}[0-7][0-9a-f]{2}$/.test(s))return;
   const m=parseInt(s.slice(3,5),16),id=Number(s[5]);
   if(!m||s!==code(s[2],m,id)||(s[2]==='i'?id!==0:!(m & (1<<id))))return;
   return {kind:s[2],m,id};
 }
 const clean=()=>{status.textContent='';$('#error').hidden=true};
 function show(html){
   clean();
   picker.hidden=tabs.hidden=true;
   section.innerHTML=html;
   section.hidden=false;
   section.focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 function resetButton(){
   return '<a class="text" href="'+location.pathname+'">最初からやり直す</a>';
 }
 function sync(){
   for(const b of cards)b.setAttribute('aria-pressed',String(Boolean(mask & (1<<Number(b.dataset.id)))));
   $('#count').textContent=indices(mask).length+' / 8';
   $('#go').disabled=$('#local').disabled=!mask;
 }
 for(const b of cards)b.addEventListener('click',()=>{
   clean();
   mask^=1<<Number(b.dataset.id);
   sync();
 });
 function second(m,kind){
   clean();mode=kind;first=m;mask=0;sync();
   section.hidden=tabs.hidden=$('#local').hidden=$('#solo').hidden=true;
   picker.hidden=false;
   $('#intro').textContent=kind==='guest'?'お誘いが届きました。あなたの番です！':'2人目の番です。自分の気分で選んでね。';
   $('#prompt').textContent='あなたがやりたいことは？';
   $('#guide').textContent='複数選択OK。ふたりとも選んだ案が結果に出ます。';
   $('#note').textContent='結果は自動送信されません。';
   $('#go').textContent='せーの！ 結果を見る';
   $('#prompt').focus({preventScroll:true});window.scrollTo(0,0);
 }
 function shareBlock(link,heading){
   return '<div class="actions">'+(navigator.share?'<button class="cta" id="share">'+heading+'</button>':'')+
    '<button id="copy" class="'+(navigator.share?'alt':'cta')+'">リンクをコピー</button></div>'+
    '<input readonly aria-label="共有リンク" id="link" value="'+link+'">';
 }
 function wireShare(key,message){
   const field=$('#link'),url=field.value;
   field.onclick=()=>field.select();
   $('#copy').onclick=async()=>{
     try{await navigator.clipboard.writeText(url);status.textContent='コピーしました。チャットに貼り付けて送ってください。';track(key+'_copy')}
     catch{field.focus();field.select();status.textContent='リンクを選択しました。長押しまたは Ctrl+C でコピーしてください。'}
     status.scrollIntoView({block:'nearest'});
   };
   const share=$('#share');
   if(share)share.onclick=async()=>{
     try{await navigator.share({title:'ふたりで、せーの！',text:message,url});track(key+'_share')}
     catch(e){if(e.name!=='AbortError')status.textContent='リンクをコピーして送ってください。'}
   };
 }
 function invite(){
   $('#intro').textContent='1人目の選択が終わりました。';
   track('invite_create');
   show('<img src="/pair/duo.svg" alt=""><h2>相手にリンクを送ろう</h2><p>相手が選ぶと、相手の画面に結果が出ます。結果リンクを送り返してもらってね。</p>'+
     shareBlock(address+'#'+code('i',mask),'相手を招待する')+
     '<p class="note">リンクにはあなたの選択が含まれます。信頼できる相手だけに送ってください。</p><button class="text" id="edit">選び直す</button>');
   wireShare('invite',title+' 私は選んだよ！ 合った案で遊ぼう。結果を送り返してね。');
   $('#edit').onclick=()=>{clean();$('#intro').textContent='お互いに選んだ案から、今日のプランが決まる。';section.hidden=true;picker.hidden=tabs.hidden=false;$('#go').focus()};
 }
 $('#local').onclick=()=>{
   track('pass');
   show('<img src="/pair/duo.svg" alt=""><h2>スマホを交代しよう</h2><p>1人目の選択は画面から隠しました。<br>次の人にこの画面を見せてね。</p><div class="actions"><button id="next" class="cta">2人目が選ぶ</button></div>'+resetButton());
   $('#next').onclick=()=>second(mask,'pass');
 };
 function draw(m,prev=-1){
   const pool=indices(m).filter(i=>i!==prev);
   return pool[Math.floor(Math.random()*pool.length)];
 }
 const tools=['/minecraft/tools/house-studio','/minecraft/tools/world-quests','/minecraft/tools/stack-calculator','/minecraft/tools/material-planner','/minecraft/tools/material-check','/minecraft/tools/item-command-search','/minecraft/strategy/items/','/minecraft/strategy/items/'];
 function related(id){
   if(theme===5)return '<a class="product" data-mlg-funnel="pair-minecraft" href="'+tools[id]+'">マイクラの攻略ツールを開く →</a>';
   if(theme===4&&id===2)return '<a class="product" data-mlg-funnel="pair-roblox" href="/roblox/group-vote">ROBLOXで遊ぶゲームを決める →</a>';
   const item=[['','','','トランプ','','','','レジャーシート'],['','','レジャーシート','','','トラベルポーチ','',''],[],['','ポップコーン','トランプ','スケッチブック','','','',''],['','スケッチブック','','','スマホスタンド','','','']][theme][id];
   return item?'<a class="product" rel="sponsored noopener noreferrer" target="_blank" href="https://www.amazon.co.jp/s?k='+encodeURIComponent(item)+'&amp;tag=multilabguide-22">広告｜Amazonで'+item+'を見る ↗</a>':'';
 }
 function saveCard(id,solo){
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   canvas.width=1080;canvas.height=1350;
   ctx.fillStyle='#ffdf61';ctx.fillRect(0,0,1080,1350);
   ctx.fillStyle='#fffdf6';ctx.fillRect(54,54,972,1242);ctx.strokeStyle='#1d2133';ctx.lineWidth=6;ctx.strokeRect(54,54,972,1242);
   ctx.fillStyle='#1d2133';ctx.textAlign='center';
   function line(s,y,size){ctx.font='bold '+size+'px sans-serif';ctx.fillText(s,540,y,860)}
   line('ふたりで、せーの！',166,54);
   const art=$('.pair-cover img');if(art.naturalWidth)ctx.drawImage(art,220,206,640,331);
   line(solo?'今日のプラン':'ふたりが選んだプラン',630,40);
   line(label(id),770,100);
   const chars=Array.from(idea(id));
   for(let j=0;chars.length;j++)line(chars.splice(0,21).join(''),880+62*j,38);
   line('MULTI LAB GUIDE   /   mlabg.com/pair/',1210,34);
   const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='pair-plan.png';a.click();track('save');
 }
 function result(m,id,solo=false){
   $('#intro').textContent=solo?'今日の候補が決まりました。':'ふたりの答えを合わせた結果はこちら！';
   const pool=indices(m);
   const rlink=address+'#'+code('r',m,id);
   show('<p class="stamp">'+(solo?'今日のルーレット':'ふたりの一致　'+pool.length+' 件')+'</p>'+
    cards[id].querySelector('svg').outerHTML+'<h2>'+label(id)+'</h2><p class="plan">'+idea(id)+'</p>'+
    (pool.length>1?'<p class="note">ほかの候補　'+pool.filter(i=>i!==id).map(label).join(' / ')+'</p><button class="alt" id="again">別の候補を引く</button>':'')+
    (solo?'':shareBlock(rlink,'結果を送る')+'<p class="note">結果リンクには一致した案だけが含まれます。</p>')+
    '<button id="save" class="text">プランを画像で保存</button>'+resetButton()+related(id));
   if(!solo)wireShare('result','「'+label(id)+'」が一致したよ！ 一緒にどう？');
   $('#save').onclick=()=>saveCard(id,solo);
   if($('#again'))$('#again').onclick=()=>result(m,draw(m,id),solo);
 }
 $('#go').onclick=()=>{
   if(!mask)return;
   if(mode==='host'){invite();return}
   $('#intro').textContent='ふたりの答えを合わせた結果はこちら！';
   const match=mask&first;
   track(mode+'_complete');
   if(match)result(match,draw(match));
   else{
     show('<img src="/pair/duo.svg" alt=""><h2>今日は気分が別々みたい。</h2><p>一致した案はありませんでした。今は無理に決めず、「今日は何分くらい遊べそう？」から話してみよう。</p><button class="alt" id="retry">もう一度選ぶ</button>'+resetButton());
     $('#retry').onclick=()=>second(first,mode);
   }
 };
 $('#solo').onclick=()=>{track('solo');result(mask||255,draw(mask||255),true)};
 if(incoming){
   const data=parse(incoming);
   if(!data){$('#error').hidden=false}
   else if(data.kind==='i'){second(data.m,'guest');track('invite_open','impression')}
   else{result(data.m,data.id);track('result_open','impression')}
 }
})();
