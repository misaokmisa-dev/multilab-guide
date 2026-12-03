/* MULTI LAB GUIDE · overdrive physical UI, progressive enhancement only.
   No requests, no persistence, no tracking; no ad nodes are touched. */
(()=>{
 "use strict";
 function boot(){
  if(!document.body?.classList.contains("mlg-overdrive"))return;
  // Reading progress is genuinely useful on long guides and doesn't block the header.
  const track=document.createElement("div");
  track.className="mlg-read-progress";
  track.setAttribute("aria-hidden","true");
  const fill=document.createElement("span");
  track.appendChild(fill);document.body.appendChild(track);
  let scrollQueued=false;
  function paintProgress(){
   scrollQueued=false;
   const root=document.documentElement;
   const available=Math.max(0,root.scrollHeight-window.innerHeight);
   const ratio=available?Math.max(0,Math.min(1,window.scrollY/available)):0;
   fill.style.width=(ratio*100).toFixed(2)+"%";
  }
  function requestProgress(){
   if(scrollQueued)return;scrollQueued=true;requestAnimationFrame(paintProgress);
  }
  window.addEventListener("scroll",requestProgress,{passive:true});
  window.addEventListener("resize",requestProgress,{passive:true});
  requestProgress();
  // Moving light across physical deck keys follows mouse, but never ads or CTA text.
  const finePointer=window.matchMedia?.("(hover: hover) and (pointer: fine)");
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if(finePointer?.matches&&!reduced?.matches){
   let pending=null;
   let pointerQueued=false;
   function paintPointer(){
    pointerQueued=false;
    if(!pending)return;
    const {key,x,y}=pending,rect=key.getBoundingClientRect();
    const dx=Math.min(100,Math.max(0,(x-rect.left)/Math.max(rect.width,1)*100));
    const dy=Math.min(100,Math.max(0,(y-rect.top)/Math.max(rect.height,1)*100));
    key.style.setProperty("--od-x",dx.toFixed(1)+"%");
    key.style.setProperty("--od-y",dy.toFixed(1)+"%");
   }
   document.addEventListener("pointermove",e=>{
    const key=e.target.closest?.(".mlg-deck-tile");
    if(!key)return;
    pending={key,x:e.clientX,y:e.clientY};
    if(!pointerQueued){pointerQueued=true;requestAnimationFrame(paintPointer);}
   },{passive:true});
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
 else boot();
})();