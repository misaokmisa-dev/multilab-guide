"use strict";
/* Progressive enhancement: without JS, all site-map links remain available. */
(()=>{
 const input=document.querySelector("#mlg-sitemap-query");
 const clear=document.querySelector("#mlg-sitemap-clear");
 const status=document.querySelector("#mlg-sitemap-count");
 if(!input||!clear||!status)return;
 const groups=[...document.querySelectorAll("main .sitemap-group")];
 const entries=groups.map(group=>({group,items:[...group.querySelectorAll("li")]})).filter(g=>g.items.length);
 const total=entries.reduce((sum,g)=>sum+g.items.length,0);
 const normal=s=>String(s||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s　]+/g,"");
 function draw(){
  const q=normal(input.value);
  let shown=0;
  for(const {group,items} of entries){
   let local=0;
   for(const li of items){
    const match=!q||normal(li.textContent).includes(q);
    li.hidden=!match;
    if(match){shown++;local++}
   }
   group.hidden=local===0;
  }
  clear.disabled=!input.value;
  status.textContent=q?shown+"件のページが見つかりました"+(shown?"":"。別のキーワードでもお試しください。"):"全"+total+"件のページを表示中";
 }
 input.addEventListener("input",draw);
 clear.addEventListener("click",()=>{input.value="";draw();input.focus()});
 draw();
})();
