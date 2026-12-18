/* MULTI LAB GUIDE · navigation, launcher, shortcuts and section index. */
(() => {
 "use strict";
 const paths={
  pair:"M10 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM2 19a5 5 0 0 1 10 0 5 5 0 0 1 10 0",
  ai:"M12 2c-1 6-4 9-10 10 6 1 9 4 10 10 1-6 4-9 10-10-6-1-9-4-10-10ZM20 2v5m-2.5-2.5h5",
  home:"M3 10 12 3l9 7v10h-6v-6H9v6H3Z",
  minecraft:"M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
  roblox:"M6 2 22 6l-4 16L2 18z M10.5 9.5l4 1-1 4-4-1z",
  devices:"M3 4h18v13H3z M12 17v4 M8 21h8",
  articles:"M4 4h16v16H4z M8 8h3v4H8z M14 8h2 M14 12h2 M8 16h8",
  search:"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z M16 16l5 5",
  menu:"M4 6h16M4 12h16M4 18h16",
  close:"M6 6l12 12M6 18 18 6",
  book:"M2 4.5Q7 3 12 6v15q-5-3-10-1.5ZM22 4.5Q17 3 12 6v15q5-3 10-1.5Z M5.5 8.5l3 .6 M5.5 12l3 .6",
  chart:"M3 20v-9h4v9z M10 20V4h4v16z M17 20v-6h4v6z",
  desktop:"M3 4h18v13H3zM12 17v4M8 21h8 M6.5 11h2l1.8-4 3.1 7 1.7-4h2.4",
  blocks:"M3 3h7v7H3z M3 14h7v7H3z M14 14h7v7h-7z M14 6.5h7M17.5 3v7",
  cube:"M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
  compass:"M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z M16.6 7.4l-3.2 6-6 3.2 3.2-6Z",
  trophy:"M7 3h10v6a5 5 0 0 1-10 0Z M7 5H3v2c0 3 2 5 5 5 M17 5h4v2c0 3-2 5-5 5 M12 14v4 M8 21l1-3h6l1 3Z",
  grid:"M4 4h5v5H4z M15 4h5v5h-5z M4 15h5v5H4z M15 15h5v5h-5z",
  box:"M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M8 4.5l9 5V13",
  sliders:"M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11 M9 4v4 M18 10v4 M6 16v4",
  star:"m12 2 3 6.5 7 .8-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-5 7-.8Z",
  game:"M7 6h10a4 4 0 0 1 4 3l1 7a3 3 0 0 1-5 2l-3-3h-4l-3 3a3 3 0 0 1-5-2l1-7a4 4 0 0 1 4-3z M7 9v4 M5 11h4 M16 12h.1 M18 10h.1",
  ghost:"M5 21V10a7 7 0 0 1 14 0v11l-3-2-4 2-4-2Z M9 10v1 M15 10v1",
  plant:"M12 21V10M12 15C5 15 3 10 3 6c5 0 9 2 9 7 M12 11c0-4 4-7 9-7 0 5-3 9-9 9",
  mouse:"M6 9a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0Z M12 3v7 M6 11h12",
  dice:"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M8 8h.2 M16 8h.2 M8 16h.2 M16 16h.2 M12 12h.2",
  list:"M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"
 };
 function icon(key) {
  const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
  svg.setAttribute("class","mlg-symbol");svg.setAttribute("width","24");svg.setAttribute("height","24");
  path.setAttribute("d",paths[key]||paths.grid);svg.append(path);return svg;
 }
 const el=(tag,cls,text)=>{
  const e=document.createElement(tag);e.className=cls;
  if(text)e.textContent=text;return e;
 };
 const one=(selector,root=document)=>root.querySelector(selector);
 const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
 const modified=e=>e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing||e.defaultPrevented;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 function symbols(){
  for(const item of all("[data-symbol]:empty"))item.replaceChildren(icon(item.dataset.symbol));
  for(const a of all(".mlg-deck-tile")){
   const box=one(".mlg-deck-icon",a);
   if(!box)continue;
   const key=[["material-planner","cube"],["diagnosis","sliders"],["rare-mobs","star"],["active-ranking","chart"],["horror","ghost"],["raising","plant"],["mice","mouse"],["monitors","devices"],["ranking","trophy"],["roblox","game"]].find(([s])=>a.href.includes(s));
   box.replaceChildren(icon(key?.[1]||"book"));
  }
 }
 function header(){
  const top=one(".mlg-site-topline"),nav=one(".mlg-site-primary",top||document);
  if(!top||!nav)return;
  if(!one('[data-nav="ai"]',nav)){
   const ai=el('a','mlg-site-link','AIツール');
   ai.href='/ai/';ai.dataset.nav='ai';ai.dataset.mlgFunnel='open-ai';
   nav.insertBefore(ai,one('[data-nav="articles"]',nav));
  }
  if(!one('[data-nav="pair"]',nav)){
   const pair=el('a','mlg-site-link','ふたりで');
   pair.href='/pair/';pair.dataset.nav='pair';pair.dataset.mlgFunnel='open-pair';
   nav.insertBefore(pair,one('[data-nav="articles"]',nav));
  }
  for(const a of all("[data-nav]",nav))a.prepend(icon(a.dataset.nav));
  const search=el("a","pr-search-link");search.href="/sitemap.html#mlg-sitemap-query";
  search.append(icon("search"),el("span","mlg-sr","ページを探す"));
  nav.after(search);
  const menu=el("button","pr-menu-button");menu.type="button";
  menu.append(icon("menu"),el("span","mlg-sr","メニュー"));
  top.append(menu);nav.id="mlg-primary-nav";menu.setAttribute("aria-controls",nav.id);
  const narrow=matchMedia("(max-width: 920px)");
  function expand(on) {
   top.classList.toggle("is-expanded",on);
   menu.setAttribute("aria-expanded",String(on));
   const key=on?"close":"menu";
   one("path",menu).setAttribute("d",paths[key]);
  }
  expand(false);
  menu.addEventListener("click",()=>{
   const opening=!top.classList.contains("is-expanded");
   expand(opening);
   if(opening)one("a",nav)?.focus({preventScroll:true});
  });
  const dismiss=(e)=>{
   if(!top.classList.contains("is-expanded"))return;
   // A pointer can land on the icon path inside this button.
   const chain=e.composedPath();
   if(!chain.includes(nav)&&!chain.includes(menu))expand(false);
  };
  document.addEventListener("click",dismiss);
  document.addEventListener("focusin",dismiss);
  document.addEventListener("keydown",e=>{
   if(e.key==="Escape"&&top.classList.contains("is-expanded")){expand(false);menu.focus();}
  });
  narrow.addEventListener("change",()=>expand(false));
  const rail=one(".mlg-site-context-inner");
  if(rail){
   const current=one("[aria-current]",rail);
   function center(){
    if(!current||rail.scrollWidth<=rail.clientWidth)return;
    const r=current.getBoundingClientRect(),v=rail.getBoundingClientRect();
    if(r.left<v.left||r.right>v.right)rail.scrollLeft+=r.left-v.left+(r.width-v.width)/2;
   }
   requestAnimationFrame(center);
   document.addEventListener("mlg:languagechange",center);
  }
  for(const group of [nav,rail].filter(Boolean)){
   group.addEventListener("keydown",e=>{
    if(modified(e)||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
    const links=all("a",group),i=links.indexOf(e.target.closest("a"));
    if(i<0)return;
    e.preventDefault();
    const next=e.key==="Home"?0:e.key==="End"?links.length-1:i+(e.key==="ArrowLeft"?-1:1);
    links[Math.max(0,Math.min(links.length-1,next))].focus();
   });
  }
  pageSearch(search);
 }
 // Read the existing sitemap on demand. Native link is the no-dialog fallback.
 function pageSearch(opener){
  if(typeof HTMLDialogElement==="undefined"||!HTMLDialogElement.prototype.showModal)return;
  const dialog=el("dialog","pr-finder");dialog.setAttribute("aria-labelledby","pr-finder-title");
  const title=el("h2","","ページを探す");title.id="pr-finder-title";
  const close=el("button","pr-dismiss");close.type="button";close.append(icon("close"),el("span","mlg-sr","閉じる"));
  const bar=el("div","pr-finder-bar");bar.append(title,close);
  const field=el("div","pr-finder-field"),input=el("input","pr-input");
  input.type="search";input.autocomplete="off";input.placeholder="例：MOD、マイクラ、PC、座標";input.setAttribute("aria-labelledby",title.id);
  field.append(icon("search"),input);
  const status=el("p","pr-finder-status");status.setAttribute("role","status");
  const list=el("div","pr-matches"),fallback=el("a","pr-all","記事一覧を見る");
  fallback.href=opener.href;dialog.append(bar,field,status,list,fallback);
  let loaded=false,loading=false;
  const normalize=text=>text.normalize("NFKC").toLowerCase().replace(/\s+/g,"").replace(/マイクラ(フト)?/g,"minecraft").replace(/ロブロックス/g,"roblox");
  function filter(){
   if(!loaded)return;
   const query=normalize(input.value);let count=0;
   for(const link of list.children){
    const show=!query||normalize(link.textContent+" "+link.dataset.source).includes(query);
    link.hidden=!show;if(show)count++;
   }
   status.textContent=!count?"該当するページがありません":query?"検索結果":"記事一覧";
   list.scrollTop=0;
  }
  async function load(){
   if(loaded||loading)return;
   loading=true;status.textContent="読み込み中…";
   try{
    const res=await fetch("/sitemap.html",{signal:AbortSignal.timeout(9000)});
    if(!res.ok)throw Error("sitemap");
    // Parse in an inert template. Copy only text and safe same-site destinations.
    const template=document.createElement("template");template.innerHTML=await res.text();
    const entries=document.createDocumentFragment(),seen=new Set();
    for(const node of all(".sitemap-group li a[href]",template.content)){
     const url=new URL(node.getAttribute("href"),res.url);
     if(url.origin!==location.origin||seen.has(url.href))continue;
     seen.add(url.href);
     const item=el("a","pr-result",node.textContent.trim());
     item.href=url.href;item.dataset.source=node.closest("li").textContent;
     entries.append(item);
    }
    if(!seen.size)throw Error("empty");
    list.replaceChildren(entries);loaded=true;filter();
   }catch{status.textContent="記事一覧からページを探せます。";}
   finally{loading=false;}
  }
  opener.addEventListener("click",e=>{
   if(modified(e)||e.button!==0)return;
   e.preventDefault();if(!dialog.isConnected)document.body.append(dialog);
   dialog.showModal();input.focus();input.select();load();
  });
  input.addEventListener("input",filter);
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>opener.focus({preventScroll:true}));
  dialog.addEventListener("click",e=>{
   if(e.target.closest(".pr-result,.pr-all"))dialog.close();
   else if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
   }
  });
  dialog.addEventListener("keydown",e=>{
   if(modified(e))return;
   if(e.key==="Escape"){e.preventDefault();dialog.close();return;}
   const entries=all(".pr-result:not([hidden])",list),i=entries.indexOf(e.target);
   if(e.target!==input&&i<0)return;
   if(e.key==="Enter"&&e.target===input&&input.value.trim()&&entries.length){e.preventDefault();entries[0].click();}
   if(!["ArrowDown","ArrowUp"].includes(e.key))return;
   e.preventDefault();
   if(e.key==="ArrowUp"&&i<=0)input.focus();
   else entries[Math.min(i+(e.key==="ArrowUp"?-1:1),entries.length-1)]?.focus();
  });
  document.addEventListener("mlg:languagechange",filter);
 }
 function launcher(){
  const home=one(".home-menu"),tiles=all(".home-menu .portal-card");
  const groups=all("[data-directional],.mlg-deck-grid");
  if(!groups.length)return;
  let selected=tiles[0];
  function select(tile){
   if(!tile)return;
   selected?.classList.remove("is-focused");selected=tile;selected.classList.add("is-focused");
   one(".home-now strong",home).textContent=one(".card-name",tile).textContent;
   one(".home-now span",home).textContent=one(".card-summary",tile).textContent;
  }
  if(home&&tiles.length){
   select(selected);
   for(const tile of tiles){
    tile.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"&&!home.querySelector(":focus-visible"))select(tile);});
    tile.addEventListener("focus",()=>select(tile));
   }
   document.addEventListener("mlg:languagechange",()=>select(selected));
   // No autofocus on arrival. An arrow can start navigation on the home screen.
   document.addEventListener("keydown",e=>{
    if(modified(e)||e.target!==document.body||window.scrollY>36||!["ArrowRight","ArrowLeft"].includes(e.key))return;
    e.preventDefault();
    tiles[Math.max(0,Math.min(tiles.length-1,tiles.indexOf(selected)+(e.key==="ArrowRight"?1:-1)))].focus();
   });
  }
  // Geometry accounts for wrapped rows, variable label lengths and zoom.
  for(const group of groups)group.addEventListener("keydown",e=>{
   if(modified(e)||!["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(e.key))return;
   const a=e.target.closest("a");if(!a)return;
   const links=all("a",group);
   let next;
   if(e.key==="Home"||e.key==="End")next=e.key==="Home"?links[0]:links.at(-1);
   else if(e.key==="ArrowRight"||e.key==="ArrowLeft")next=links[links.indexOf(a)+(e.key==="ArrowRight"?1:-1)];
   else{
    const dir=e.key==="ArrowDown"?1:-1,r=a.getBoundingClientRect();
    let best=Infinity;
    for(const item of groups.flatMap(g=>all("a",g))){
     const p=item.getBoundingClientRect(),dy=(p.y-r.y)*dir;
     if(dy<10||!p.width)continue;
     const score=dy*4+Math.abs(p.x+p.width/2-r.x-r.width/2);
     if(score<best){best=score;next=item;}
    }
    if(!next&&dir>0&&home)next=one("#mlg-direct-item-query");
    if(!next)return;
   }
   e.preventDefault();if(!next)return;
   next.focus({preventScroll:true});next.scrollIntoView({block:"nearest",inline:"nearest",behavior:reduced.matches?"instant":"smooth"});
  });
 }
 function sectionIndex(){
 const main=document.querySelector("main");
 if(!main||document.body.matches(".is-home,.guide-home,[data-mode=index],[data-mode=category]")||/^\/admin\//.test(location.pathname))return;
 // Only list visible document sections; avoid quiz steps, generated results,
 // ad headings, and hidden ranking modes. A short page needs no jump menu.
 const headings=[...main.querySelectorAll("h2")].filter(h=>{
  if(h.closest("[hidden], [aria-hidden='true'], .as-slot, .as-rail, .mlg-command-deck, .rb-gacha-modal, .mlg-site-header, form, [role='dialog'], .rb-game, .rank-item, .ml-card, .dv-topic, .ency-item-link,.portal-grid,.tool-index-grid,.mlg-compare,.rb-active,.rb-ranking,.dv-grid,.rank-list,.mlg-review-guide,.pr-finder,.mlg-purpose"))return false;
  if(h.textContent.trim().length<3||h.getClientRects().length===0)return false;
  return h.textContent.trim().length<85;
 }).slice(0,12);
 if(headings.length<4)return;
 const box=document.createElement("details");box.className="pr-jump";
 const summary=document.createElement("summary");summary.append(icon("list"),el("span","","目次"));
 const list=document.createElement("ul");
 headings.forEach((h,i)=>{
  if(!h.id){let id="pr-section-"+(i+1);while(document.getElementById(id))id+="x";h.id=id;}
  const li=document.createElement("li"),a=document.createElement("a");a.href="#"+encodeURIComponent(h.id);a.textContent=h.textContent.trim().replace(/\s+/g," ");li.append(a);list.append(li);
 });
 box.append(summary,list);
 // Insert after the hero if present, otherwise before first real content heading.
 const first=headings[0],section=first.closest("section");
 const before=section||first;
 if(!main.contains(before)||before.closest(".ency-detail-joined, .ml-i-search, .rb-guide-grid, .sc-grid"))return;
 before.before(box);
}

 // Bind the header and home controls as soon as their markup is complete.
 // Ad slots farther down the page can still be loading at that point.
 let headerReady=false,launcherReady=false;
 function bindAvailable(){
  const body=document.body;
  if(!body?.classList.contains("mlg-playroom"))return false;
  if(!headerReady&&one(".mlg-site-primary")&&one("main")){
   header();headerReady=true;
  }
  if(!launcherReady&&headerReady){
   const home=body.classList.contains("is-home"),guide=body.classList.contains("guide-home");
   if(home&&!one("#mlg-direct-item-query"))return false;
   if(guide&&!one(".mlg-command-deck ~ *"))return false;
   if(home||guide){symbols();launcher();}
   launcherReady=home||guide;
   return true;
  }
  return headerReady;
 }
 function finish(){
  if(!document.body?.classList.contains("mlg-playroom"))return;
  if(!headerReady)header();
  if(!launcherReady){symbols();launcher();}
  if(!document.body.dataset.lab&&!document.body.dataset.fastRank)sectionIndex();
 }
 if(document.readyState==="loading"){
  let observer;
  if(!bindAvailable()){
   observer=new MutationObserver(()=>{if(bindAvailable())observer.disconnect();});
   observer.observe(document.documentElement,{childList:true,subtree:true});
  }
  document.addEventListener("DOMContentLoaded",()=>{observer?.disconnect();finish();},{once:true});
 }else finish();
})();
