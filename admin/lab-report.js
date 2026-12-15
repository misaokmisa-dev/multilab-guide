(()=>{
 'use strict';
 const $=id=>document.getElementById(id),groups=['AI自動化','アプリ公開','生成AI・PC','グッズ','ゲームサーバー','他の案件・帰属不明'];
 const fmt=n=>n.toLocaleString('ja-JP',{maximumFractionDigits:2});
 const text=(tag,message)=>{const p=document.createElement(tag);p.textContent=message;return p};
 let lines=[];
 for(const name of groups){
  const el=document.createElement('div');el.append(text('h3',name));
  const fields=document.createElement('div');fields.className='fields';
  for(const heading of ['広告クリック数','承認報酬（円）']){
   const label=text('label',heading),input=document.createElement('input');
   input.type='number';input.min='0';input.max='100000000';input.step='1';input.value='0';input.required=true;
   label.append(input);fields.append(label);
  }
  el.append(fields,text('p',''));$('segments').append(el);
 }
 function draw(){
  let total=0;
  lines=[['分野','広告クリック数','承認報酬（円）','1クリック当たり（円）']];
  for(const [i,el] of [...$('segments').children].entries()){
   const inputs=[...el.querySelectorAll('input')];
   if(inputs.some(x=>!x.checkValidity())){
    $('totals').textContent='0〜1億までの整数で入力してください。';$('save').disabled=true;return;
   }
   const [hits,amount]=inputs.map(x=>x.valueAsNumber);
   lines.push([groups[i],hits,amount,hits?Math.round(100*amount/hits)/100:'']);
   el.lastChild.textContent=(hits?fmt(amount/hits)+'円 / クリック':'単価未算出')+'　'+(hits>=100?'100クリック到達':'100回まで残り'+(100-hits)+'回');
   total+=amount;
  }
  $('totals').textContent='承認報酬 '+fmt(total)+'円　'+(total>=50000?'目標達成':'目標まで '+fmt(50000-total)+'円');
  $('save').disabled=false;
 }
 $('segments').oninput=draw;draw();
 $('save').onclick=()=>{
  const a=document.createElement('a');
  a.download='mlg-'+new Date().toISOString().slice(0,10)+'.csv';
  a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
 $('load').onclick=async()=>{
  const token=$('key').value.trim();$('key').value='';
  if(!token){$('state').textContent='管理用トークンが必要です。';return}
  $('state').textContent='読み込み中…';$('traffic').replaceChildren();
  try{
   const r=await fetch('/api/affiliate-summary?days=30',{headers:{Authorization:'Bearer '+token},cache:'no-store',redirect:'error',credentials:'omit'});
   if(!r.ok)throw Error(String(r.status));
   const data=await r.json(),summary=new Map();
   for(const {page,event,platform,item,hits} of data.rows){
    if(!/^\/(?:ai\/|devices\/|minecraft\/(?:server|articles|mods))/.test(page))continue;
    const bucket=summary.get(page)||[0,0,0,0,0];
    if(event==='pageview')bucket[0]+=Number(hits);
    if(event==='click'){
     if(platform==='site'){
      if(item.startsWith('lab:result-'))bucket[1]+=Number(hits);
      if(item.startsWith('lab:download-'))bucket[2]+=Number(hits);
      if(item.startsWith('lab:official-'))bucket[3]+=Number(hits);
     }else if(['a8','amazon','other'].includes(platform))bucket[4]+=Number(hits);
    }
    summary.set(page,bucket);
   }
   for(const [page,stats] of [...summary].sort((a,b)=>b[1][0]-a[1][0])){
    const section=document.createElement('div');section.append(text('strong',page),text('p',['閲覧','診断','保存','公式','広告'].map((x,i)=>x+' '+fmt(stats[i])).join('　')));
    $('traffic').append(section);
   }
   $('state').textContent=summary.size+'ページの推計値';
  }catch(e){$('state').textContent=e.message==='401'?'認証に失敗しました。':'データを取得できません。計測設定やトークンの設定を確認してください。'}
 };
})();
