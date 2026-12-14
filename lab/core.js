/*
 * Shared client utilities. Only predefined slugs and actions are measured.
 * All screenshots, input phrases and world data stay on the device.
 */
export const $=id=>document.getElementById(id);
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).replace(/[\p{P}\p{S}\s]+/gu,'');
export const num=x=>Number(x).toLocaleString('ja-JP');
export const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('mlg6.'+key))??d}catch{return d}};
export function save(key,data){try{localStorage.setItem('mlg6.'+key,JSON.stringify(data));return true}catch{if($('lab-save'))$('lab-save').textContent='このブラウザの保存領域が使えません。閉じる前に結果をコピーしてください。';return false}}
export function mark(action,id=''){
  if(!['mlabg.com','www.mlabg.com'].includes(location.hostname))return;
  const tool=document.body.dataset.lab||'launcher';
  if(!/^[a-z-]{1,32}$/.test(action)||!/^[a-z0-9-]{0,60}$/.test(id))return;
  try{window.gtag?.('event','guide_use',{guide_tool:tool,guide_action:action,guide_id:id})}catch{}
  if(['found','different','worked','failed','miss','use','share'].includes(action)){
    fetch('/api/guide-feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({tool,action,id}),keepalive:true}).catch(()=>{});
  }
}
export function link(url,label,blank=false){return '<a href="'+esc(url)+'"'+(blank?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>'}
export function options(rows,sel){return rows.map(v=>{const [k,l]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(k)+'"'+(String(k)===String(sel)?' selected':'')+'>'+esc(l)+'</option>'}).join('')}
export async function copy(value,button){
  const old=button.textContent;
  try{await navigator.clipboard.writeText(value);button.textContent='コピーしました';setTimeout(()=>button.textContent=old,1900)}
  catch{window.prompt('コピー用テキスト',value)}
}
export function packed(o){return btoa(Array.from(new TextEncoder().encode(JSON.stringify(o)),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
export function unpack(s){if(!s||s.length>24000||!/^[a-zA-Z0-9_-]+$/.test(s))return null;try{return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))}catch{return null}}
export function params(){return new URLSearchParams(location.hash.slice(1))}
export function shareUrl(data){return location.origin+location.pathname+'#'+new URLSearchParams(data)}
export function score(query,fields){
  const q=norm(query);if(!q)return 0;
  let n=0;
  const pairs=new Set(Array.from({length:q.length-1},(_,i)=>q.slice(i,i+2)));
  fields.forEach((field,k)=>{
    const t=norm(field);if(!t)return;
    const weight=k===0?2:1;
    if(q===t)n+=32*weight;
    else if(t.includes(q))n+=12*weight;
    else if(q.includes(t)&&t.length>1)n+=(6+Math.min(t.length,8))*weight;
    else if(q.length>=2){let hits=0;for(const pair of pairs)if(t.includes(pair))hits++;
      if(hits)n+=weight*hits*2/Math.max(2,Math.min(t.length,q.length)-1)}
  });
  return n
}
export const platforms=[['java','PC・Java版'],['switch','Nintendo Switch'],['mobile','スマホ・タブレット'],['win','PC・統合版'],['ps','PlayStation'],['xbox','Xbox']];
export function platform(id='system'){
 const f=$(id);f.innerHTML=options(platforms,read('system','java'));f.addEventListener('change',()=>save('system',f.value));return f
}
export function pin(key,name,url){
  const f=read('pins',{});if(f[key])delete f[key];else f[key]=[name,url];save('pins',f);return !!f[key]
}
export const fav=(key,name,url)=>'<button type="button" class="quiet" data-pin="'+esc(key)+'" data-url="'+esc(url)+'" data-title="'+esc(name)+'" aria-pressed="'+!!read('pins',{})[key]+'">'+(read('pins',{})[key]?'★ 保存済み':'☆ お気に入り')+'</button>';
export function init(){
  const id=document.body.dataset.lab;
  if(id&&id!=='desk'){const name=document.querySelector('h1').textContent,path=location.pathname;
    save('recent',[[name,path],...read('recent',[]).filter(x=>x[1]!==path)].slice(0,7));
    $('toolpin').innerHTML=fav('page-'+id,name,path)}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(!b)return;let on=pin(b.dataset.pin,b.dataset.title,b.dataset.url);b.textContent=on?'★ 保存済み':'☆ お気に入り';b.setAttribute('aria-pressed',String(on));mark('favorite')})
}
export function busy(btn,fn){const s=btn.textContent;btn.disabled=true;btn.textContent='処理中…';return Promise.resolve().then(fn).catch(err=>{console.warn(err?.name||'Error');$('lab-save').textContent='処理できませんでした。入力や通信環境を確認してください。'}).finally(()=>{btn.disabled=false;btn.textContent=s})}
export function safeUrl(u){try{const x=new URL(u,location.origin);if(x.origin===location.origin||x.origin==='https://modrinth.com'||x.origin==='https://www.roblox.com')return x.href}catch{}return '#'}
export function validateFile(f,limit=12){if(!f||!f.size||f.size>limit*1024*1024)throw Error('空のファイル、または '+limit+' MB を超えるファイルです。')}

