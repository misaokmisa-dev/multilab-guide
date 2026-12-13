/* SWITCHBOARD: native links, directional launcher navigation, article index. */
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
 // Consistent original vector symbols, rather than platform-dependent emoji.
 const symbols={
  book:["#2677bd","M4 5h6a2 2 0 0 1 2 2v13a4 4 0 0 0-3-2H4z M20 5h-6a2 2 0 0 0-2 2v13a4 4 0 0 1 3-2h5z"],
  ranking:["#8c36be","M4 14h4v7H4z M10 9h4v12h-4z M16 4h4v17h-4z"],
  monitor:["#176eb4","M3 4h18v13H3z M12 17v4 M8 21h8"],
  calc:["#238546","M5 3h14v18H5z M8 7h8 M8 11h1 M15 11h1 M8 15h1 M15 15h1 M8 18h1 M15 18h1"],
  sliders:["#b45309","M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4"],
  star:["#a86c00","M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3L3.8 9.7l6.4-.9z"],
  game:["#8154c9","M7 7h10a4 4 0 0 1 4 3l1 5a3 3 0 0 1-5 3l-3-3h-4l-3 3a3 3 0 0 1-5-3l1-5a4 4 0 0 1 4-3z M6 10v4 M4 12h4 M17 11h.1 M19 13h.1"],
  ghost:["#7356b8","M5 20V11a7 7 0 0 1 14 0v9l-3-2-4 2-4-2z M9 11h.1 M15 11h.1"],
  plant:["#24864c","M12 21V10 M12 14C5 14 3 9 3 5c5 0 9 2 9 7 M12 10c0-4 4-7 9-7 0 5-3 9-9 9"],
  mouse:["#176eb4","M6 9a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0z M12 3v8 M10 10h4"]
 };
 const kind=href=>href.includes("material-planner")?"calc":href.includes("mod-diagnosis")||href.includes("pc-diagnosis")?"sliders":href.includes("rare-mobs")?"star":href.includes("active-ranking")?"ranking":href.includes("horror")?"ghost":href.includes("raising")?"plant":href.includes("mice")?"mouse":href.includes("/devices/")?"monitor":href.includes("/roblox/")?"game":"book";
 document.querySelectorAll("a.mlg-deck-tile").forEach(a=>{
  const icon=a.querySelector(".mlg-deck-icon");if(!icon)return;
  const [color,d]=symbols[kind(a.getAttribute("href")||"")];
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
  svg.style.color=color;
  const path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d",d);
  svg.append(path);icon.replaceChildren(svg);
 });
 // HOME launcher uses ordinary links; directional keys move focus but never activate.
 const launcher=document.querySelector("#categories .portal-grid");
 if(launcher){
  launcher.addEventListener("keydown",event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   const links=[...launcher.querySelectorAll("a.portal-card")],i=links.indexOf(event.target.closest("a.portal-card"));
   if(i<0)return;
   const next=event.key==="ArrowRight"?i+1:event.key==="ArrowLeft"?i-1:event.key==="Home"?0:event.key==="End"?links.length-1:-1;
   if(!["ArrowRight","ArrowLeft","Home","End"].includes(event.key))return;
   event.preventDefault();links[Math.max(0,Math.min(links.length-1,next))]?.focus();
  });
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
