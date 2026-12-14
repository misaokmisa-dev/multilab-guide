/* MULTI LAB GUIDE: eight-question PC buying guide, 2026-12.
 * Advisory comparison (not measured FPS or official per-title certification).
 */
(() => {
  "use strict";
  const form = document.getElementById("pc-quiz");
  if (!form) return;
  const title = document.getElementById("pc-question");
  const help = document.getElementById("pc-help");
  const options = document.getElementById("pc-options");
  const number = document.getElementById("pc-step-number");
  const progress = document.getElementById("pc-progress-fill");
  const progressBar = document.getElementById("pc-progress-bar");
  const error = document.getElementById("pc-error");
  const back = document.getElementById("pc-back");
  const next = document.getElementById("pc-next");
  const results = document.getElementById("pc-results");
  const summary = document.getElementById("pc-summary");
  const cards = document.getElementById("pc-result-grid");
  const redo = document.getElementById("pc-redo");
  const amazonTag = "multilabguide-22";
  let step = 0;
  const answers = Array(8).fill(null);

  const gamesByGenre = {
    fps: [
      ["valorant","VALORANT / CS2",0],
      ["fortnite","Fortnite / Apex Legends",1],
      ["tarkov","Escape from Tarkov / ARC Raiders",2],
      ["otherfps","いろいろな対戦FPSを遊ぶ",1]
    ],
    aaa: [
      ["wilds","モンスターハンターワイルズ",3],
      ["cyberpunk","Cyberpunk 2077 / 黒神話：悟空",3],
      ["elden","ELDEN RING / バイオハザード",2],
      ["otheraaa","これから出る大型ゲームも遊ぶ",3]
    ],
    rpg: [
      ["genshin","原神 / 崩壊：スターレイル",1],
      ["ff14","FINAL FANTASY XIV",2],
      ["hogwarts","ホグワーツ・レガシー / Starfield",3],
      ["otherrpg","色々なRPG・MMORPG",2]
    ],
    sandbox: [
      ["minecraft","Minecraft（バニラ中心）",0],
      ["shadermc","Minecraft（影MOD・大型MOD）",3],
      ["ark","ARK: Survival Ascended / パルワールド",3],
      ["othersandbox","サバイバル・建築ゲーム全般",2]
    ],
    casual: [
      ["indie","インディー・2D・軽めのゲーム",0],
      ["sims","シミュレーション / The Sims",1],
      ["st6","ストリートファイター6",1],
      ["othercasual","複数ジャンルを幅広く",1]
    ],
    sim: [
      ["racing","Forza Horizon / レーシング",2],
      ["flight","Microsoft Flight Simulator",3],
      ["city","Cities: Skylines II / 重いシミュレーション",3],
      ["othersim","レース・乗り物・シミュレーション全般",2]
    ]
  };
  const questions = [
    {key:"genre", title:"主にどんなジャンルのゲームで遊びたい？", help:"一番よく遊ぶジャンルを1つ選んでください。", choices:[
      ["fps","FPS・対戦・バトルロイヤル"],
      ["aaa","最新の大型アクション・高画質ゲーム"],
      ["rpg","RPG・MMORPG・オープンワールド"],
      ["sandbox","Minecraft・サバイバル・建築"],
      ["casual","インディー・軽め・格闘ゲーム"],
      ["sim","レース・フライト・シミュレーション"]
    ]},
    {key:"game",title:"特に遊びたいゲームは？",help:"ジャンル内で最も近いものを選択。動作の重さを考慮します。",choices:()=>gamesByGenre[answers[0]]||gamesByGenre.fps},
    {key:"resolution",title:"どの画面のきれいさで遊びたい？",help:"使っているモニターに合わせてください。わからなければフルHDで十分です。",choices:[
      ["fhd","フルHD（1920×1080）"],
      ["wqhd","WQHD（2560×1440）"],
      ["4k","4K（3840×2160）"],
      ["unsure","未定・よくわからない"]
    ]},
    {key:"fps",title:"なめらかさはどのくらい重視する？",help:"高fpsには対応モニターも必要です。ゲーム側の上限がある場合もあります。",choices:[
      ["60","60fps前後で十分"],
      ["120","120〜165fpsを目指したい"],
      ["240","240fps以上を優先したい"],
      ["quality","fpsより映像のきれいさを優先"]
    ]},
    {key:"use",title:"ゲーム以外に何をする？",help:"作業の並行利用が増えるほどCPU・メモリも重要です。",choices:[
      ["game","ゲーム・動画視聴・ネット中心"],
      ["stream","ゲーム実況・ライブ配信もしたい"],
      ["video","動画編集・イラスト制作をする"],
      ["heavy","3D制作・重い編集・AI処理をする"]
    ]},
    {key:"multitask",title:"ゲーム中、ほかのアプリをどれくらい同時に使う？",help:"通話・ブラウザ・録画などを一緒に使うほど、メモリに余裕が必要です。",choices:[
      ["none","ゲームだけで遊ぶことが多い"],
      ["some","Discordで通話やブラウザを見る"],
      ["many","通話・動画・ブラウザなどを複数開く"],
      ["extreme","配信・録画をしながら複数のアプリも使う"]
    ]},
    {key:"budget",title:"PC本体の予算は？",help:"モニター・キーボード等を除く、税込み本体予算の目安です。",choices:[
      ["under12","12万円未満"],
      ["12-18","12万〜18万円"],
      ["18-25","18万〜25万円"],
      ["25-35","25万〜35万円"],
      ["35plus","35万円以上"],
      ["unknown","まだ決めていない"]
    ]},
    {key:"future",title:"これから何年くらい使いたい？",help:"長く使いたい場合はGPUとメモリに余裕のある構成を推奨します。",choices:[
      ["now","まずは今のゲームができればOK"],
      ["3years","3年程度は快適に使いたい"],
      ["5years","4〜5年、なるべく長く使いたい"],
      ["upgrade","後からパーツを交換して育てたい"]
    ]}
  ];

  const tiers = [
    { gpu:"GeForce RTX 4060 クラス", short:"RTX 4060",vram:"8GB級",cpu:"Ryzen 5 7500F / Core i5級",ram:16,ssd:"500GB〜1TB NVMe SSD",range:"約13万〜19万円台を想定",games:["VALORANT","Minecraft（バニラ）","原神","ストリートファイター6"]},
    { gpu:"GeForce RTX 5060 クラス",short:"RTX 5060",vram:"8GB級",cpu:"Ryzen 5 / Core Ultra 5級",ram:16,ssd:"1TB NVMe SSD",range:"約15万〜22万円台を想定",games:["Apex Legends","Fortnite","原神","FINAL FANTASY XIV"]},
    { gpu:"GeForce RTX 5060 Ti 16GB クラス",short:"RTX 5060 Ti 16GB",vram:"16GB版を優先",cpu:"Ryzen 5〜7 / Core Ultra 5〜7級",ram:32,ssd:"1TB NVMe SSD",range:"約20万〜30万円台を想定",games:["モンスターハンターワイルズ","ホグワーツ・レガシー","Apex Legends","Minecraft（影MOD）"]},
    { gpu:"GeForce RTX 5070 クラス",short:"RTX 5070",vram:"12GB級",cpu:"Ryzen 7 / Core Ultra 7級",ram:32,ssd:"1〜2TB NVMe SSD",range:"約25万〜40万円台を想定",games:["Cyberpunk 2077","モンスターハンターワイルズ","ARC Raiders","FINAL FANTASY XIV"]},
    { gpu:"GeForce RTX 5070 Ti クラス",short:"RTX 5070 Ti",vram:"16GB級",cpu:"Ryzen 7 / Core Ultra 7級",ram:32,ssd:"2TB NVMe SSD推奨",range:"約32万〜47万円台を想定",games:["Cyberpunk 2077","Microsoft Flight Simulator","黒神話：悟空","ARK: Survival Ascended"]},
    { gpu:"GeForce RTX 5080 クラス",short:"RTX 5080",vram:"16GB級",cpu:"Ryzen 7 X3D系 / Core Ultra 7級",ram:32,ssd:"2TB NVMe SSD推奨",range:"約42万円以上を想定",games:["Cyberpunk 2077","Microsoft Flight Simulator","黒神話：悟空","ARK: Survival Ascended"]}
  ];
  const genreLabels = {fps:"対戦FPS",aaa:"大型アクション",rpg:"RPG",sandbox:"Minecraft・サバイバル",casual:"カジュアルゲーム",sim:"シミュレーション"};
  const budgetLimits = {"under12":-1,"12-18":1,"18-25":2,"25-35":3,"35plus":5,"unknown":5};
  const budgetText = {"under12":"12万円未満","12-18":"12万〜18万円","18-25":"18万〜25万円","25-35":"25万〜35万円","35plus":"35万円以上","unknown":"未定"};
  let preset=null;
  try{
    const cached=JSON.parse(sessionStorage.getItem('mlg:quiz-band')||'null');
    sessionStorage.removeItem('mlg:quiz-band');
    if(cached && location.hash==='#diagnosis' && Date.now()-cached.at<600000 &&
       Object.hasOwn(budgetLimits,cached.band)) preset=answers[6]=cached.band;
  }catch {}
  const gameSuggestions = {
    fps:["VALORANT","Fortnite","Apex Legends","Counter-Strike 2","ARC Raiders"],
    aaa:["ELDEN RING","モンスターハンターワイルズ","Cyberpunk 2077","黒神話：悟空","バイオハザード RE:4"],
    rpg:["原神","FINAL FANTASY XIV","ホグワーツ・レガシー","Starfield","崩壊：スターレイル"],
    sandbox:["Minecraft","パルワールド","ARK: Survival Ascended","Terraria","Valheim"],
    casual:["Minecraft","原神","ストリートファイター6","Stardew Valley","Hades"],
    sim:["Forza Horizon","Microsoft Flight Simulator","Cities: Skylines II","Euro Truck Simulator 2"]
  };
  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function selected() {
    return form.querySelector('input[name="pc-choice"]:checked');
  }
  function render() {
    const q = questions[step];
    title.textContent = q.title;
    help.textContent = q.help;
    if(preset && step===0)help.textContent+=" 本体予算は「"+budgetText[preset]+"」で仮選択しました。7問目で変更できます。";
    if(preset && step===6 && answers[6]===preset)help.textContent+=" 予算計算の結果を仮選択しています。";
    number.textContent = "質問 " + (step+1) + " / 8";
    progress.style.width = ((step+1)/8*100) + "%";
    progressBar.setAttribute("aria-valuenow", String(Math.round((step+1)/8*100)));
    error.textContent = "";
    options.replaceChildren();
    const choices = typeof q.choices === "function" ? q.choices() : q.choices;
    choices.forEach(([value,label]) => {
      const option = el("label","pc-quiz-choice");
      const input = el("input");
      input.type="radio";input.name="pc-choice";input.value=value;input.required=true;
      if(answers[step] === value) input.checked = true;
      const content = el("span","pc-choice-inner",label);
      option.append(input,content);
      options.append(option);
    });
    next.textContent = step===7?"診断結果を見る →":"次の質問へ →";
    back.disabled = step===0;
    next.disabled = !selected();
  }
  function getRequirement(a) {
    const genre = a[0],game=a[1];
    let level={fps:0,aaa:2,rpg:1,sandbox:0,casual:0,sim:2}[genre]||0;
    const gameInfo=(gamesByGenre[genre]||[]).find(v=>v[0]===game);
    if(gameInfo)level=Math.max(level,gameInfo[2]);
    if(a[2]==="wqhd") level=Math.max(level,Math.min(level+1,4));
    if(a[2]==="4k") level=Math.max(level+2,4);
    if(a[3]==="120") level+=(genre==="fps"?1:0);
    if(a[3]==="240") level+=(genre==="fps"?2:1);
    if(a[3]==="quality") level=Math.max(level,genre==="aaa"?3:level);
    if(a[4]==="stream") level=Math.max(level,2);
    if(a[4]==="heavy") level=Math.max(level,3);
    if(a[5]==="many") level=Math.max(level,2);
    if(a[5]==="extreme") level=Math.max(level,3);
    if(a[7]==="5years")level++;
    return Math.min(5,level);
  }
  function createSpecs(tierIndex,a) {
    const t=tiers[tierIndex];
    let ram=t.ram;
    if(["stream","video","heavy"].includes(a[4])||["many","extreme"].includes(a[5]))ram=Math.max(ram,32);
    if(a[4]==="heavy"&&tierIndex>=4)ram=64;
    const ssd=(a[5]==="extreme"||a[4]==="video"||a[4]==="heavy")?"2TB NVMe SSD推奨":t.ssd;
    return {ram,ssd};
  }
  function reasons(tierIndex,a,kind) {
    const t=tiers[tierIndex];
    const notes=[genreLabels[a[0]]+"向けのグラフィック性能を中心に調整しています。"];
    if(a[2]==="4k")notes.push("4KではGPU負荷が大きく、画質調整やアップスケーリングの利用も想定してください。");
    else if(a[2]==="wqhd")notes.push("WQHDでの画質とフレームレートの両立を意識した構成です。");
    if(a[3]==="240")notes.push("240fps級はゲーム設定とCPU性能、モニターの対応も重要です。");
    if(["stream","video","heavy"].includes(a[4]))notes.push("配信や制作作業と並行するため、メモリ32GB以上を推奨します。");
    if(["many","extreme"].includes(a[5]))notes.push("ゲーム以外のアプリも同時に使うため、メモリに余裕を持たせます。");
    if(kind==="budget")notes.push("費用を抑えるため、重いゲームでは画質・fpsを下げる想定です。");
    if(kind==="premium")notes.push("新作タイトルや今後の用途拡大への余裕を重視しています。");
    return notes.join("");
  }
  function gameExamples(a,tierIndex) {
    const genre=a[0],base=gameSuggestions[genre]||[];
    // Omit very heavy games on low-tier cards, rather than implying that
    // they are suited to the user's preferred high-quality settings.
    const minimumClass = {
      "VALORANT":0,"Fortnite":0,"Apex Legends":1,
      "Counter-Strike 2":0,"ARC Raiders":2,
      "ELDEN RING":1,"モンスターハンターワイルズ":2,
      "Cyberpunk 2077":3,"黒神話：悟空":3,
      "バイオハザード RE:4":1,
      "原神":0,"FINAL FANTASY XIV":1,
      "ホグワーツ・レガシー":2,"Starfield":3,
      "崩壊：スターレイル":0,"Minecraft":0,
      "パルワールド":2,"ARK: Survival Ascended":3,
      "Terraria":0,"Valheim":1,"ストリートファイター6":0,
      "Stardew Valley":0,"Hades":0,
      "Forza Horizon":2,"Microsoft Flight Simulator":3,
      "Cities: Skylines II":3,"Euro Truck Simulator 2":0
    };
    const relevant=base.filter(g=>(minimumClass[g]??2)<=tierIndex);
    const list=Array.from(new Set([...relevant,...tiers[tierIndex].games]));
    return list.slice(0,5);
  }
  // Search the chosen configuration instead of linking to a similarly named ASIN
  // whose RAM, SSD or laptop GPU may differ from the result.
  function amazonSearch(gpu,spec) {
    const disk = spec.ssd.startsWith("2TB") ? " SSD 2TB" : "";
    const q="ゲーミングPC デスクトップ " + gpu + " メモリ" + spec.ram + "GB" + disk;
    return "https://www.amazon.co.jp/s?k="+encodeURIComponent(q)+"&tag="+amazonTag;
  }
  function choose(need,cap) {
    if(cap<0)return {focus:-1,indices:[0,1,Math.max(2,need)]};
    const focus=Math.min(need,cap);
    if (cap<need)return {focus,indices:[focus-1,focus,need]};
    const low=Math.max(0,Math.min(3,need-1));
    return {focus,indices:[low,low+1,low+2]};
  }
  const configText=document.getElementById("gear-config");
  const copyStatus=document.getElementById("copy-info");
  document.getElementById("copy-spec").addEventListener("click",async()=>{
    try{
      await navigator.clipboard.writeText(configText.textContent);
      copyStatus.textContent="構成をコピーしました。";
    }catch{
      const range=document.createRange();
      range.selectNodeContents(configText);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyStatus.textContent="構成を選択しました。端末のコピー機能をお使いください。";
    }
  });
  function showResults(){
    const a=answers.slice();
    const need=getRequirement(a);
    const cap=budgetLimits[a[6]];
    const {focus,indices}=choose(need,cap);
    const target=focus<0 ? need : focus;
    const first=tiers[target], hardware=createSpecs(target,a);
    copyStatus.textContent="";
    configText.textContent=(focus<0?"希望条件の構成例（予算外）　":"見積もり用の構成例　")+
      [first.short, first.cpu, "メモリ "+hardware.ram+"GB", hardware.ssd].join(" ／ ");
    summary.replaceChildren();
    summary.append(el("strong","",genreLabels[a[0]]+" × "+budgetText[a[6]]+" の診断結果"));
    const warning=msg=>summary.append(el("p","pc-diag-warning",msg));
    if(focus<0) {
      warning("12万円未満に収まる新品構成はこの3案にはありません。中古を検討する場合も、遊ぶゲームの推奨GPUと保証期間を照合してください。");
    } else {
      summary.append(el("p","pc-summary-muted","第一候補は "+first.short+"、メモリ"+hardware.ram+"GB。"+first.range+"。構成や送料で予算を超える場合があります。"));
      if(cap<need)warning("希望の画質や用途では"+tiers[need].short+"クラスが目安です。予算を優先した第一候補では、画質や目標fpsを下げる必要があります。");
    }
    const routes=results.querySelector(".gear-result-routes");
    routes.querySelector("h3").textContent=focus<0?"中古の条件と新品の見積もりを比べる":"第一候補の構成で購入先を探す";
    routes.classList.toggle("gear-used-first",focus<0);
    const offer=document.getElementById("gear-quiz-offer");
    offer.replaceChildren();
    if(focus>=0){
      const link=el("a","gear-amz","Amazonで"+first.short+"・メモリ"+hardware.ram+"GBを探す ↗");
      link.href=amazonSearch(first.short,hardware);
      link.dataset.deviceItem="quiz-focus-tier"+focus;
      link.target="_blank";link.rel="nofollow sponsored noopener noreferrer";
      offer.append(link);
    }
    if(typeof window.gtag==="function")window.gtag("event","mlg_device_action",{device_action:"quiz_complete",device_page:"pc-diagnosis",page_path:location.pathname});
    cards.replaceChildren();
    indices.forEach((idx,n)=>{
      const t=tiers[idx],spec=createSpecs(idx,a);
      const kind=idx===focus?"recommended":idx<target?"budget":"premium";
      const card=el("article","pc-result is-"+kind);
      const rankHead=el("div","pc-rank-head");
      const label=idx>cap?"予算を上げる場合":idx===focus?"第一候補":idx<focus?"費用を抑える案":"性能を重視する案";
      rankHead.append(el("span","pc-rank-medal",idx===focus?"1位":"案 "+(n+1)),el("span","pc-result-kicker",label));
      card.append(rankHead);
      if(idx>cap)card.append(el("p","pc-diag-warning","想定する価格帯が予算を超えています。"));
      const heading=el("h3","",t.gpu);
      heading.append(el("span","",t.range));
      card.append(heading);
      const quick=el("div","pc-result-quick");
      quick.append(el("span","",t.short),el("span","","メモリ "+spec.ram+"GB"));
      card.append(quick);
      const dl=el("dl","pc-result-spec");
      [["GPU",t.gpu],["VRAM",t.vram],["CPU",t.cpu],["メモリ",spec.ram+"GB"],["ストレージ",spec.ssd]].forEach(([name,value])=>{
        dl.append(el("dt","",name),el("dd","",value));
      });
      card.append(dl);
      card.append(el("div","pc-result-detail-label","この構成を選ぶ理由"));
      card.append(el("p","pc-result-reason",reasons(idx,a,kind)));
      card.append(el("strong","pc-result-games-title","検討できるゲームの例"));
      const badges=el("div","pc-example-games");
      gameExamples(a,idx).forEach(game=>badges.append(el("span","",game)));
      card.append(badges);
      const action=el("a","pc-action","Amazonでこの構成を探す ↗");
      action.href=amazonSearch(t.short,spec);
      action.dataset.deviceItem="quiz-"+kind+"-tier"+idx;
      action.target="_blank";action.rel="nofollow sponsored noopener noreferrer";
      card.append(action,el("p","pc-shopnote","PR　GPUとメモリを指定した検索です。CPU・SSD・保証と、検索結果の構成を照合してください。"));
      cards.append(card);
    });
    form.closest(".pc-quiz-card").hidden=true;
    results.hidden=false;
    results.tabIndex=-1;results.focus({preventScroll:true});
    results.scrollIntoView({block:"start"});
  }

  options.addEventListener("change",()=>{error.textContent="";next.disabled=!selected();});
  back.addEventListener("click",()=>{if(step===0)return;step--;render();title.tabIndex=-1;title.focus();});
  form.addEventListener("submit",ev=>{
    ev.preventDefault();
    const choice=selected();
    if(!choice){error.textContent="回答を1つ選んでください。";return;}
    if(step===0 && answers[0]!==choice.value)answers[1]=null;
    answers[step]=choice.value;
    if(step<7){step++;render();title.tabIndex=-1;title.focus();}else showResults();
  });
  redo.addEventListener("click",()=>{
    step=0;preset=null;answers.fill(null);results.hidden=true;
    form.closest(".pc-quiz-card").hidden=false;render();
    document.getElementById("diagnosis").scrollIntoView({behavior:"smooth",block:"start"});
  });
  render();
})();
