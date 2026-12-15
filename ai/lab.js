(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const lab=document.querySelector('main[data-lab]');
 if(!lab)return;
 const key=lab.dataset.lab;
 function record(item){
  if(!/^(www\.)?mlabg\.com$/.test(location.hostname)||!/^[a-z0-9-]{1,55}$/.test(item))return;
  const path=location.pathname;
  try{
   if(typeof window.gtag==='function')window.gtag('event','mlg_lab_action',{page_path:path,lab_action:item});
   const body=JSON.stringify({event:'click',platform:'site',path,item:'lab:'+item});
   if(!navigator.sendBeacon?.('/api/affiliate-event',new Blob([body],{type:'application/json'})))
    fetch('/api/affiliate-event',{method:'POST',body,headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{});
  }catch{}
 }
 // Only use a partner-issued link after approval. Keep the public URL as the default.
 const approved={};
 for(const a of lab.querySelectorAll('a[data-service]')){
  const name=a.dataset.service;
  if(approved[name]&&/^https:\/\//.test(approved[name])){
   a.href=approved[name];a.rel='sponsored nofollow noopener noreferrer';
   a.prepend('PR　');a.title='広告リンクです。お申し込みにより当サイトに報酬が発生する場合があります。';
  }else a.addEventListener('click',()=>record('official-'+name));
 }
 for(const a of lab.querySelectorAll('a[data-action]'))a.addEventListener('click',()=>record(a.dataset.action));
 const args=new URLSearchParams(location.search);
 if(args.get('via')==='button')record('button-arrival');
 const frame=$('bench');
 if(frame){
  window.addEventListener('message',e=>{
   if(e.source!==frame.contentWindow||e.origin!=='null')return;
   const signal=e.data?.mlgLab,h=e.data?.height;
   if(!['resize','result'].includes(signal)||!Number.isFinite(h)||h<1||h>25000)return;
   frame.style.height=(h+2)+'px';
   if(signal==='result')record('result-'+key);
  });
  const preset=args.get('runs');
  if(key==='cost'&&['30','120'].includes(preset))frame.src='/ai/workbench?runs='+preset+'#cost';
  frame.addEventListener('load',()=>frame.contentWindow.postMessage('measure','*'));
  frame.contentWindow.postMessage('measure','*');
 }
 if($('find')){
  const chips=[...lab.querySelectorAll('.filter .chip')],tiles=[...lab.querySelectorAll('[data-filter]')];
  const normal=s=>s.normalize('NFKC').toLowerCase();
  let active=chips[0];
  const draw=()=>{
   const words=normal($('find').value.trim()).split(/\s+/);
   let count=0;
   for(const t of tiles){
    const doc=normal(t.textContent+' '+t.dataset.terms);
    t.hidden=(active!==chips[0]&&active.dataset.value!==t.dataset.filter)||!words.every(w=>doc.includes(w));
    if(!t.hidden)count++;
   }
   $('count').textContent=count?'全'+tiles.length+'件中 '+count+'件を表示':'該当なし。キーワードを短くするか「すべて」を選んでください。';
  };
  chips.forEach((c,i)=>{
   c.dataset.value=['すべて','仕事','発信','販売','ゲーム'][i];
   c.onclick=()=>{active=c;chips.forEach(x=>x.setAttribute('aria-pressed',String(x===c)));draw()};
  });
  $('find').oninput=draw;
 }
 if($('dest')){
  const update=()=>{
   const a=document.createElement('a'),title=$('dest').selectedOptions[0].textContent+'｜MULTI LAB GUIDE';
   a.href='https://mlabg.com'+$('dest').value+'?via=button';
   a.rel='noopener noreferrer';a.target='_blank';
   a.style.cssText='display:inline-block;padding:12px 18px;color:#fff;background:'+ $('shade').value+';border-radius:12px;font:700 15px/1.6 system-ui;text-decoration:none;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere';
   a.textContent=title;
   $('preview').replaceChildren(a);
   $('code').value=a.outerHTML;$('md').value='['+title+']('+a.href+')';
  };
  $('dest').onchange=$('shade').onchange=update;update();
  for(const b of lab.querySelectorAll('[data-copy]')){
   const initial=b.textContent;
   b.onclick=async()=>{
    const box=$(b.dataset.copy);
    try{
     if(navigator.clipboard)await navigator.clipboard.writeText(box.value);
     else {box.select();if(!document.execCommand('copy'))throw Error()}
     b.textContent='コピーしました';record('copy-'+b.dataset.copy);
    }catch{box.select();b.textContent='選択した部分をコピーしてください'}
    setTimeout(()=>b.textContent=initial,2500);
   };
  }
 }
 if($('choice')){
  const selectors=['edition','addons','open','save'].map($);
  for(const s of selectors)if(Array.from(s.options).some(o=>o.value===args.get(s.id)))s.value=args.get(s.id);
  function choose(){
   const [edition,addons,time,save]=selectors.map(x=>x.value);
   const java=edition==='java',mods=addons==='mod',local=time==='together';
   let title=local?'まず無料のマルチプレイを確認':mods?'追加要素の互換性を優先':'Realmsとゲーム専用サーバーを比較';
   const note=local?'同じ場所ならLAN、離れて遊ぶならホストの参加条件を確認しましょう。':mods?'追加要素に対応したゲーム専用サーバーを比較。サーバーごとに編集できるファイルが異なります。':'保守の手間を減らしたいなら同じエディションのRealmsが候補です。人数と端末の制限も確認してください。';
   const rule=java?mods?'Java版のMODはローダー、MOD本体、前提MODのバージョンを照合。Realmsではサーバー側への独自MOD導入を前提にできません。':'Java版用のプランを選び、参加する全員のバージョンを確認します。':mods?'統合版のアドオンやビヘイビアーパックが移行先で使えるかを事前に確認します。':'統合版対応と端末ごとの接続方法を確認します。家庭用ゲーム機ではRealmsで遊べるかを先に確認しましょう。';
   const move=save==='keep'?'旧環境を解約する前に、ワールドの書き出しと移行先への取り込みができるか確認してください。':'初期ワールドで参加テストをしてから、長期の契約を検討しましょう。';
   $('choice').replaceChildren(...[title,note,rule,move].map((text,i)=>{const p=document.createElement(i?'p':'strong');p.textContent=text;if(!i)p.className='big';return p}));
   lab.querySelector('[data-service="realms"]').hidden=java&&mods;
  }
  selectors.forEach(s=>s.onchange=()=>{choose();record('server-option')});choose();
 }
})();
