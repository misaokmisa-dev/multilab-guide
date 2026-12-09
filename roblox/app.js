"use strict";
(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fetchWithTimeout=(url,options={},ms=12000)=>{const controller=new AbortController();const timer=window.setTimeout(()=>controller.abort(),ms);return fetch(url,{...options,signal:controller.signal}).finally(()=>window.clearTimeout(timer));};
const state={tab:"week",genre:"all",party:"all",time:"all",query:"",limit:20, catalog:[],catalogDate:null,feed:null,bookmarks:new Set(),randomPick:null};
const COLORS=["sky","pink","blue","violet","forest","red","yellow","dark","orange"];
const safeString=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number.isFinite(Number(n))?new Intl.NumberFormat("ja-JP",{notation:"compact",maximumFractionDigits:1}).format(Number(n)):"–";
const formatJst=raw=>{const d=new Date(raw);return Number.isNaN(d.getTime())?"時刻不明":d.toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})+" JST";};
const roUrl=id=>"https://www.roblox.com/games/"+encodeURIComponent(id);
const METRIC_MAX_AGE_MS=8*60*60*1000;
const METRIC_CLOCK_SKEW_MS=5*60*1000;
const last=()=>state.feed?.games||{};
const hist=()=>state.feed?.rankings||{};
function isFreshMetric(m){
 const ts=Date.parse(m?.sampledAt||"");
 const age=Date.now()-ts;
 return Number.isFinite(ts)&&age>=-METRIC_CLOCK_SKEW_MS&&age<=METRIC_MAX_AGE_MS;
}
function metric(g){
 const m=last()[g.placeId]||{};
 return isFreshMetric(m)?m:{...m,playing:null,rating:null,metricStale:true};
}
function validImg(url){try{return /^https:$/i.test(new URL(url).protocol)&&(/\.rbxcdn\.com$/.test(new URL(url).hostname)||new URL(url).hostname==="tr.rbxcdn.com")}catch{return false}}
function modes(){let h=hist();let measured={week:!!h.week?.ready,month:!!h.month?.ready,rising:!!h.rising?.ready};return measured}
function updateRankingMethod(measured){
 const h=hist(),date=state.catalogDate||"不明";
 const tabs={
  week:["過去7日",measured.week?"平均同接・実測":"観測中・候補順"],
  month:["過去30日",measured.month?"平均同接・実測":"観測中・候補順"],
  rising:["急上昇",measured.rising?"24時間比較":"観測中・候補順"],
  beginner:["編集部おすすめ","編集部選定"]
 };
 Object.entries(tabs).forEach(([key,value])=>{
  const button=$('.rb-tab[data-tab="'+key+'"]');if(!button)return;
  const label=button.querySelector("span"),small=button.querySelector("small");
  if(label)label.textContent=value[0];if(small)small.textContent=value[1];
 });
 let message="";
 if(state.tab==="week"){
  message=measured.week
   ?"過去7日間の平均同時プレイヤー数による実測順位です（"+((h.week.ranks||[]).length)+"作品）。平均値を取得できない候補は現在の同時プレイヤー数を補助順に使います。"
   :"過去7日平均は観測回数・期間が不足しているため、候補リストの初期順を表示しています。候補選定日："+date+"。実測が揃うまで「今週の順位」とは扱いません。";
 }else if(state.tab==="month"){
  message=measured.month
   ?"過去30日間の平均同時プレイヤー数による実測順位です（"+((h.month.ranks||[]).length)+"作品）。カレンダー月の順位ではありません。"
   :"過去30日平均は観測が不足しているため、候補リストの初期順を表示しています。候補選定日："+date+"。";
 }else if(state.tab==="rising"){
  message=measured.rising
   ?"急上昇は約24時間前との同時プレイヤー数の増減率による実測順位です。比較できない候補は補助順になります。"
   :"約24時間前との比較に必要な観測が不足しているため、候補リストの初期順を表示しています。候補選定日："+date+"。";
 }else{
  message="編集部が選定したおすすめ順です。実測の人気順位ではありません。";
 }
 const note=$("#rb-ranking-method");if(note&&note.textContent!==message)note.textContent=message;
 const freshness=$("#freshness");
 const metricRows=Object.values(last());
 const freshMetricCount=metricRows.filter(isFreshMetric).length;
 const metricTotal=state.catalog.length||metricRows.length;
 const metricCoverage="個別データ："+freshMetricCount+"/"+metricTotal+"件が8時間以内（古い人数・評価は非表示）";
 let stamp="ゲーム統計の取得時刻は未確認（候補選定日："+date+"）",stale=false;
 if(state.feed?.updatedAt){
  const observed=new Date(state.feed.updatedAt).getTime(),age=Date.now()-observed;
  if(!Number.isFinite(observed)||age < -5*60*1000){
   stale=true;stamp="統計の取得時刻を確認できません（候補選定日："+date+"）";
  }else{
   const ageLabel=age<60000?"1分未満前":age<3600000?Math.floor(age/60000)+"分前":Math.floor(age/3600000)+"時間前";
   stale=age>8*60*60*1000;
   stamp=(stale?"更新遅延・最終取得：":"ゲーム統計最終取得：")+formatJst(state.feed.updatedAt)+"（"+ageLabel+"）";
  }
 }
 if(freshness){
  freshness.textContent=stamp+" ／ "+metricCoverage;freshness.classList.toggle("is-stale",stale);
  freshness.style.border=stale?"1px solid #c58a42":"";
  freshness.style.background=stale?"#342414":"";
  freshness.style.color=stale?"#ffe0b5":"";
  freshness.style.padding=stale?"7px 10px":"";
  freshness.style.borderRadius=stale?"8px":"";
  freshness.style.fontWeight=stale?"850":"";
 }
}
function ordering(g){
 const mode=state.tab, observed=hist()[mode], ranks=observed?.ranks||[];
 const playing=Number(metric(g).playing)||0;
 if(observed?.ready){
   const pos=ranks.findIndex(x=>String(x.id)===g.placeId);
   return pos>=0?pos:100000-playing/1000000;
 }
 if(Number.isFinite(Number(g[mode])))return Number(g[mode]);
 // Newly discovered games are sorted by verified current players, not imaginary week/month ranks.
 return 1000-Math.log10(1+playing)*10+(Number(g.discoveryRank)||999)/100000;
}
// A game can suit both a 15-minute visit and a longer session.
// The visible duration filter is an editorial play-style guide, not a fixed game time limit.
function durationFit(g, mode){
 if(mode==="all")return true;
 const minutes=Number(g.minutes);
 if(!Number.isFinite(minutes))return false;
 if(mode==="short")return minutes<=15;
 if(mode==="long")return minutes>=25;
 return true;
}
function applyFilters(g){
 const q=state.query.trim().toLocaleLowerCase();
 const genres=[g.genre,...(Array.isArray(g.genres)?g.genres:[])];
 return(state.genre==="all"||genres.includes(state.genre))
    &&(state.party==="all"||(state.party==="friends"?g.with!=="solo":g.with!=="friends"))
    && durationFit(g,state.time)
    &&(!q||[g.name,g.genre,g.short,g.reason,g.originalName||"",...(g.tags||[])].join(" ").toLocaleLowerCase().includes(q));
}
function render(){
 const measured=modes();
 const chosen=state.catalog.filter(applyFilters).sort((a,b)=>ordering(a)-ordering(b));
 const visible=Math.min(state.limit,chosen.length);
 $("#rb-count").textContent=visible+"件表示 / "+chosen.length+"候補";
 const first=chosen.slice(0,10),second=chosen.slice(10,20),extra=chosen.slice(20,state.limit);
 $("#rb-empty").hidden=chosen.length!==0;
 $("#rb-more-btn").hidden=chosen.length<=state.limit;
 $("#rb-more-btn").textContent="もっと見る（次の"+Math.min(10,Math.max(0,chosen.length-state.limit))+"件） ↓";
 $("#rb-popular-mid-ads").hidden=chosen.length<=10;
 $("#rb-popular-after20").hidden=chosen.length===0;
 $("#rb-grid").innerHTML=first.map((g,i)=>card(g,i+1,measured)).join("");
 $("#rb-grid-more").innerHTML=second.map((g,i)=>card(g,i+11,measured)).join("");
 $("#rb-grid-extra").innerHTML=extra.map((g,i)=>card(g,i+21,measured)).join("");
 $("#rb-grid").setAttribute("aria-busy","false");
 $("#rb-grid-more").setAttribute("aria-busy","false");
 $("#rb-grid-extra").setAttribute("aria-busy","false");
 updateRankingMethod(measured);
 $$(".rb-cover img").forEach(img=>img.addEventListener("error",()=>{img.remove()}, {once:true}));
 $$(".rb-save").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.save;if(state.bookmarks.has(id))state.bookmarks.delete(id);else state.bookmarks.add(id);try{localStorage.setItem("mlg-roblox-bookmarks",JSON.stringify([...state.bookmarks]))}catch{}render()}));
}
function card(g,rank,measured){const m=metric(g), url=validImg(m.icon)?m.icon:"", fav=state.bookmarks.has(g.placeId), observed=hist()[state.tab], stat=observed?.ready?(observed.ranks||[]).find(x=>String(x.id)===g.placeId):null;
 let extra=stat?(state.tab==="rising"?"↗ "+(stat.value>=0?"+":"")+Math.round(stat.value)+"%":"平均 "+fmt(stat.value)+"人"):"";
 const staleNote=m.metricStale?`<span class="rb-data-stale" title="${safeString(m.sampledAt?"最終観測："+formatJst(m.sampledAt):"観測データなし")}">人数データ未更新</span>`:"";
 return `<article class="rb-game"><div class="rb-cover tone-${safeString(COLORS.includes(g.tone)?g.tone:"blue")}"><span class="rb-emoji" aria-hidden="true">${safeString(g.icon)}</span>${url?`<img src="${safeString(url)}" alt="${safeString(g.name)} の公式ゲームアイコン" loading="lazy" referrerpolicy="no-referrer">`:""}<span class="rb-number ${rank<=3?"top3":""}">#${String(rank).padStart(2,"0")}</span></div>
 <div class="rb-card-body"><div class="rb-card-top"><span class="rb-tag">${safeString(g.genre)}</span><button type="button" class="rb-save ${fav?"saved":""}" data-save="${safeString(g.placeId)}" aria-label="${fav?"お気に入りから削除":"お気に入りに追加"}" title="お気に入り">${fav?"♥":"♡"}</button></div>
 <h3>${safeString(g.name)}</h3><p class="rb-desc">${safeString(g.short)}</p>
 <div class="rb-stats"><span>⏱ ${g.minutes}分〜</span><span>${safeString(g.difficulty)}</span>${Number.isFinite(m.playing)?`<span>👥 ${fmt(m.playing)}人</span>`:""}${Number.isFinite(m.rating)?`<span>👍 ${Math.round(m.rating)}%</span>`:""}${staleNote}${extra?`<span class="rb-hot">${safeString(extra)}</span>`:""}</div>
 <div class="rb-card-bottom"><small>${safeString(g.tags.slice(0,2).join(" / "))}</small><a class="rb-play" href="${roUrl(g.placeId)}" target="_blank" rel="nofollow noopener noreferrer">ゲームを開く ↗</a></div></div></article>`}
function initControls(){
 try{const arr=JSON.parse(localStorage.getItem("mlg-roblox-bookmarks")||"[]");if(Array.isArray(arr))state.bookmarks=new Set(arr.map(String))}catch{}
 $("#rb-genre").innerHTML='<option value="all">すべてのジャンル</option>'+[...new Set(state.catalog.map(x=>x.genre))].sort().map(v=>`<option value="${safeString(v)}">${safeString(v)}</option>`).join("");
 $$(".rb-tab").forEach(b=>b.addEventListener("click",()=>{state.tab=b.dataset.tab;state.limit=20;$$(".rb-tab").forEach(x=>{x.classList.toggle("is-active",x===b);x.setAttribute("aria-selected",String(x===b))});render()}));
 $("#rb-search").addEventListener("input",e=>{state.query=e.target.value;state.limit=20;render()});
 [["#rb-genre","genre"],["#rb-party","party"],["#rb-time","time"]].forEach(([s,k])=>$(s).addEventListener("change",e=>{state[k]=e.target.value;state.limit=20;render()}));
 $("#rb-reset").addEventListener("click",reset);
 $("#rb-empty-reset").addEventListener("click",reset);
 $("#rb-more-btn").addEventListener("click",()=>{state.limit+=10;render()});
 $$(".rb-suggestion").forEach(b=>b.addEventListener("click",()=>{if($("#rb-popular-view")?.hidden)$("#rb-show-popular")?.click();reset();let pick=b.dataset.pick;if(pick==="friends"){state.party="friends";$("#rb-party").value="friends"}else{state.time=pick;$("#rb-time").value=pick}render();$("#ranking").scrollIntoView({behavior:"smooth",block:"start"})}));

}
function reset(){state.query="";state.genre="all";state.party="all";state.time="all";state.limit=20;$("#rb-search").value="";$("#rb-genre").value="all";$("#rb-party").value="all";$("#rb-time").value="all";render()}
const catalogPromise=fetchWithTimeout("/roblox/data/catalog.json",{cache:"no-cache"},12000).then(r=>{if(!r.ok)throw new Error("catalog "+r.status);return r.json()});
const feedPromise=fetchWithTimeout("/roblox/data/state.json",{cache:"no-cache"},5000).then(r=>r.ok?r.json():null).catch(()=>null);
catalogPromise.then(catalog=>{
 state.catalogDate=catalog.date||null;
 state.catalog=(catalog.games||[]).filter(x=>/^\d+$/.test(String(x.placeId))&&x.name);
 state.feed=null;
 initControls();
 $("#freshness").textContent="公開統計を取得中…";
 render();
 return feedPromise.then(feed=>{
  state.feed=feed;
  render();
 });
}).catch(()=>{
 $("#freshness").textContent="候補一覧を読み込めませんでした";
 $("#rb-count").textContent="候補一覧を読み込めませんでした";
 $("#rb-grid").setAttribute("aria-busy","false");
 $("#rb-grid-more").setAttribute("aria-busy","false");
 $("#rb-grid-extra").setAttribute("aria-busy","false");
 $("#rb-grid").innerHTML='<p class="rb-loading">人気候補一覧を読み込めませんでした。<br><a href="/roblox/active-ranking.html">同接ランキングを見る</a> ・ <a href="/roblox/horror-games.html">ホラーゲーム</a> ・ <a href="/roblox/raising-games.html">育成・収集ゲーム</a></p>';
});
})();
