/* PLAYROOM: accessible navigation enhancement, no tracking or network requests. */
(()=>{
"use strict";
function init(){
 if(!document.body.classList.contains("mlg-playroom"))return;
 const nav=document.querySelector(".mlg-site-primary");
 if(nav&&!nav.querySelector(".pr-search-link")){
  const search=document.createElement("a");
  search.className="mlg-site-link pr-search-link";search.href="/sitemap.html#mlg-sitemap-query";
  search.textContent="ページを探す";nav.append(search);
 }
 const main=document.querySelector("main");
 if(!main||location.pathname==="/"||/^\/admin\//.test(location.pathname))return;
 // Only list visible document sections; avoid quiz steps, generated results,
 // ad headings, and hidden ranking modes. A short page needs no jump menu.
 const headings=[...main.querySelectorAll("h2")].filter(h=>{
  if(h.closest("[hidden], [aria-hidden='true'], .as-slot, .as-rail, .mlg-command-deck, .rb-gacha-modal, .mlg-site-header, form, [role='dialog'], .rb-game, .rank-item, .ml-card, .dv-topic, .ency-item-link"))return false;
  if(h.textContent.trim().length<3||h.getClientRects().length===0)return false;
  return h.textContent.trim().length<85;
 }).slice(0,12);
 if(headings.length<4)return;
 const box=document.createElement("details");box.className="pr-jump";
 const summary=document.createElement("summary");summary.textContent="このページの内容（"+headings.length+"項目）";
 const list=document.createElement("ul");
 headings.forEach((h,i)=>{
  if(!h.id){let id="pr-section-"+(i+1);while(document.getElementById(id))id+="x";h.id=id;}
  const li=document.createElement("li"),a=document.createElement("a");a.href="#"+encodeURIComponent(h.id);a.textContent=h.textContent.trim().replace(/\s+/g," ");li.append(a);list.append(li);
 });
 box.append(summary,list);
 // Insert after the hero if present, otherwise before first real content heading.
 const first=headings[0],section=first.closest("section");
 if(section&&section.parentElement&&main.contains(section)&&!section.contains(main))section.before(box);
 else first.before(box);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
