/* MULTI LAB GUIDE – PRETRANSLATED site language switcher.
 * Translations are generated at build time and loaded as static JS.
 * Switching languages performs zero translation requests and requires no reload.
 */
(() => {
 'use strict';
 if(window.__mlgLanguageLoaded)return;
 window.__mlgLanguageLoaded=true;
 // Website analytics: existing connected Metricool brand. One anonymous
 // visit per document load; no cookies or URL query strings stored locally.
 // Keeps the tracker on every content page, including item detail pages.
 if(/^(www\.)?mlabg\.com$/.test(location.hostname)&&!location.pathname.startsWith('/admin/')&&!window.__mlgMetricoolLoaded){
   window.__mlgMetricoolLoaded=true;
   const metricool=document.createElement('script');
   metricool.async=true;
   metricool.src='https://tracker.metricool.com/resources/be.js';
   metricool.onload=()=>{
     try{if(window.beTracker&&typeof window.beTracker.t==='function'){
       window.beTracker.t({hash:'8559c7a0ab6f61f3f3a6da59ca9350bd'});
     }}catch(_){/* Analytics must never interrupt the site. */}
   };
   document.head.appendChild(metricool);
 }
 const LANGS={ja:'日本語',en:'English',ko:'한국어',zh:'简体中文'};
 const CODES={ja:'JA',en:'EN',ko:'KO',zh:'中文'};
 const STORE='mlg-language-v1';
 const valid=l=>Object.hasOwn(LANGS,l)?l:'ja';
 let lang='ja';
 try{lang=valid(localStorage.getItem(STORE));}catch(_){}
 document.documentElement.lang=lang==='zh'?'zh-CN':lang;
 const UI = [
  ["ページを探す", "Find a page", "페이지 찾기", "查找页面"],
  ["閉じる", "Close", "닫기", "关闭"],
  ["メニュー", "Menu", "메뉴", "菜单"],
  ["検索結果", "Results", "검색 결과", "搜索结果"],
  ["該当するページがありません", "No matching pages", "일치하는 페이지가 없습니다", "没有匹配的页面"],
  ["記事一覧からページを探せます。", "Browse all articles to find a page.", "글 목록에서 찾아보세요.", "请在文章列表中查找。"],
  ["例：MOD、マイクラ、PC、座標", "Try mods, Minecraft, PC or coordinates", "예: MOD, 마인크래프트, PC, 좌표", "如 MOD、Minecraft、PC、坐标"],
  ["例：ダイヤ、ネザライト、収納", "Try diamond or netherite", "예: 다이아몬드, 네더라이트", "如 钻石、下界合金"],
  ["ゲームガイドと便利ツール", "Game guides and tools", "게임 가이드와 도구", "游戏指南和工具"],
  ["Minecraft ガイド", "Minecraft Guide", "Minecraft 가이드", "Minecraft 指南"],
  ["ROBLOX ガイド", "ROBLOX Guide", "ROBLOX 가이드", "ROBLOX 指南"],
  ["攻略・MOD・サーバー診断", "Guides, mods and server options", "공략, MOD, 서버 추천", "攻略、MOD 和服务器推荐"],
  ["人気ランキング・ジャンル別ゲーム", "Rankings and games by genre", "인기 순위와 장르별 게임", "排行榜和游戏分类"],
  ["ゲーミングデバイス", "Gaming Gear", "게이밍 기기", "游戏设备"],
  ["PC・モニター・周辺機器の比較", "Compare PCs, displays and peripherals", "PC, 모니터, 주변기기 비교", "比较电脑、显示器和外设"],
  ["マイクラ便利ツール", "Minecraft Tools", "마인크래프트 도구", "Minecraft 工具"],
  ["座標・材料・スタック数の計算", "Coordinates, materials and stack counts", "좌표, 재료, 스택 계산", "坐标、材料和堆叠计算"],
  ["便利ツール", "Tools", "도구", "工具"],
  ["よく使う機能", "Shortcuts", "바로가기", "快捷方式"],
  ["選択", "Select", "선택", "选择"],
  ["開く", "Open", "열기", "打开"],
  ["材料計算", "Materials", "재료 계산", "材料计算"],
  ["スライム探索", "Slime finder", "슬라임 찾기", "查找史莱姆"],
  ["ワールド採点", "World score", "월드 점수", "世界评分"],
  ["同接TOP", "Live charts", "동접 순위", "在线排行"],
  ["図鑑", "Items", "도감", "图鉴"],
  ["座標検索", "Coordinates", "좌표 찾기", "坐标查询"],
  ["採点", "Score", "점수", "评分"],
  ["マイクラのアイテム検索", "Find a Minecraft item", "마인크래프트 아이템 찾기", "搜索 Minecraft 物品"],
  ["マイクラ全アイテム図鑑で探す", "Search all Minecraft items", "마인크래프트 전체 아이템 검색", "搜索所有 Minecraft 物品"],
  ["マイクラの計算・採点ツール", "Minecraft calculators and scores", "마인크래프트 계산 및 채점 도구", "Minecraft 计算与评分工具"],
  ["座標や材料の計算、ワールドの採点ができます。すべて無料で、登録は不要です。", "Calculate coordinates and materials or score a world for free. No sign-up needed.", "좌표와 재료 계산, 월드 채점을 회원가입 없이 무료로 이용하세요.", "免费计算坐标和材料、评估世界，无需注册。"],
  ["座標を探す", "Coordinates", "좌표 찾기", "查找坐标"],
  ["材料を集計", "Materials", "재료 합계", "统计材料"],
  ["履歴を振り返る", "Statistics", "기록 확인", "查看记录"],
  ["編集方針", "Editorial policy", "편집 방침", "编辑方针"],
  ["攻略情報", "Guides", "공략 정보", "攻略信息"],
  ["アイテムの入手方法やクラフトを調べたり、遊び方に合うMODを探したりできます。", "Look up recipes and item sources, or find mods that fit your play style.", "아이템 획득 방법과 제작법을 알아보거나 플레이 스타일에 맞는 MOD를 찾아보세요.", "查询物品获取方法和合成配方，或寻找适合你的 MOD。"],
  ["人気MOD TOP100", "Top 100 mods", "인기 MOD 100", "热门 MOD 前100"],
  ["MOD向けPCを比較", "Compare PCs for mods", "MOD용 PC 비교", "比较适用 MOD 的电脑"],
  ["同時プレイヤー数や急上昇ランキング、好きなジャンルから次に遊ぶゲームを探せます。", "Browse live player counts, trending games and your favorite genres.", "동시 접속자 수, 급상승 순위 또는 장르별로 게임을 찾아보세요.", "根据在线人数、上升榜或喜爱的类型查找游戏。"],
  ["ランキングを見る", "View rankings", "순위 보기", "查看排行"],
  ["デバイスガイド", "Device guide", "기기 가이드", "设备指南"],
  ["今日の結果を見る", "Today's pick", "오늘의 결과", "今日结果"],
  ["ガチャを引く", "Random game", "게임 뽑기", "随机抽取游戏"],
  ["PCや周辺機器の仕様と参考価格を比較できます。掲載順は当サイトの独自基準で、販売台数ランキングではありません。", "Compare PC and accessory specs and prices. Rankings reflect our own criteria, independent of sales volume.", "PC와 주변기기의 사양 및 참고 가격을 비교하세요. 순위는 판매량과 무관하게 자체 기준으로 정합니다.", "对比电脑和外设的规格及参考价。本站按独立标准排序，与销量无关。"],
  ["PC診断（8問）", "PC finder (8 Qs)", "PC 추천 (8문항)", "电脑推荐（8题）"],
  ["ゲーミングPC診断（8問）", "PC finder (8 questions)", "게이밍 PC 추천 (8문항)", "游戏电脑推荐（8题）"],
  ["バージョンと収録範囲", "Versions and coverage", "버전과 수록 범위", "版本与收录范围"],
  ["Java版26.4正式版までの全1,686種類。名前や用途から入手方法・作り方を探せます。", "Search all 1,686 items through Java 26.4 by name or use to find sources and recipes.", "Java 26.4까지의 아이템 1,686개를 이름이나 용도로 검색하고 획득 방법과 제작법을 확인하세요.", "按名称或用途搜索截至 Java 26.4 正式版的全部 1,686 种物品，查看来源和配方。"],
  ['英語名（English）','English name','영어 이름','英文名称'],
  ['アイテムID','Item ID','아이템 ID','物品 ID'],
  ['コピー','Copy','복사','复制'],
  ['コピー済み','Copied','복사 완료','已复制'],
  ['コピーできません','Copy failed','복사 실패','复制失败'],
  ['白いカエルの確率・出現条件【よくある質問】','White Frog: Spawn Chance & Conditions — FAQ','흰색 개구리 출현 조건 및 확률 FAQ','白色青蛙出现条件及概率常见问题'],
  ['マイクラ最新アップデート情報','Latest Minecraft Updates','마인크래프트 최신 업데이트 정보','Minecraft 最新更新资讯'],
  ['最新アップデート情報','Latest Update Information','최신 업데이트 정보','最新更新资讯'],
  ['最新アップデートを見る →','See Latest Updates →','최신 업데이트 보기 →','查看最新更新 →'],
  ['マイクラ全アイテム図鑑','Minecraft Complete Item Encyclopedia','마인크래프트 전체 아이템 도감','Minecraft 全物品图鉴'],
  ['アイテム図鑑','Item Encyclopedia','아이템 도감','物品图鉴'],
  ['アイテム図鑑を開く →','Open Item Encyclopedia →','아이템 도감 열기 →','打开物品图鉴 →'],
  ['アイテム入手難易度ランキングTOP10','Top 10 Hardest Items to Obtain','획득하기 어려운 아이템 TOP 10','最难获取的10种物品'],
  ['アイテム入手難易度ランキング','Item Acquisition Difficulty Ranking','아이템 획득 난이도 순위','物品获取难度排行'],
  ['入手難易度ランキング','Acquisition Difficulty Ranking','획득 난이도 순위','获取难度排行'],
  ['入手方法・作り方を見る','See How to Obtain and Craft','획득 및 제작 방법 보기','查看获取和合成方法'],
  ['攻略が難しいアイテム10選','10 Hardest Items to Obtain','획득하기 어려운 아이템 10선','十大最难获取的物品'],
  ['選定基準','Ranking Criteria','선정 기준','排名标准'],
  ['公式の難易度ランキングではありません。','This is not an official difficulty ranking.','공식 난이도 순위가 아닙니다.','这不是官方难度排名。'],
  ['もっとアイテムを調べたい人へ','Explore More Items','더 많은 아이템 알아보기','探索更多物品'],
  ['マイクラ全アイテム図鑑を見る','View Complete Item Encyclopedia','전체 아이템 도감 보기','查看全物品图鉴'],
  ['最新アップデート','Latest Update','최신 업데이트','最新更新'],
  ['目玉情報','Key Highlights','주요 내용','重点内容'],
  ['目玉の新要素をチェック','Explore New Features','새로운 주요 기능 보기','查看新增重点内容'],
  ['次期アップデート・正式版は未実装','Upcoming Update — Not Yet Released','예정된 업데이트 — 정식 미출시','即将推出的更新——尚未正式发布'],
  ['2026年冬のゲームドロップ（名称未発表）','Winter 2026 Game Drop (Name TBA)','2026년 겨울 게임 드롭 (이름 미정)','2026年冬季游戏更新（名称待定）'],
  ['実装日未定','Release Date TBA','출시일 미정','发布日期待定'],
  ['新バイオーム「氷の洞窟」','New Biome: Ice Caves','새 바이옴: 얼음 동굴','新生物群系：冰洞'],
  ['新敵「フロストバイト」＆凍結攻撃','New Enemy: Frostbite & Freezing Attacks','새 몬스터: 프로스트바이트와 빙결 공격','新敌人：霜噬者与冰冻攻击'],
  ['「脆い氷」＆裂け目','Fragile Ice & Crevasses','깨지기 쉬운 얼음과 균열','易碎冰与裂隙'],
  ['ジュークボックスの連続再生','Continuous Jukebox Playback','주크박스 연속 재생','唱片机连续播放'],
  ['他に発表された変更','Other Announced Changes','그 밖에 발표된 변경 사항','其他已公布的改动'],
  ['過去のアップデート情報一覧','Past Update History','지난 업데이트 목록','历史更新记录'],
  ['公式発表を確認する','Read Official Announcements','공식 발표 확인하기','查看官方公告'],
  ['マイクラ アイテム入手難易度ランキング｜攻略が大変なTOP10 | MULTI LAB GUIDE','Minecraft\'s 10 Hardest Items to Obtain | MULTI LAB GUIDE','마인크래프트 획득 난이도 TOP 10 | MULTI LAB GUIDE','Minecraft 十大最难获取的物品 | MULTI LAB GUIDE'],
  ['ホーム','Home','홈','首页'], ['記事一覧','Articles','기사 목록','文章列表'],
  ['デバイス','Devices','기기','设备'], ['マイクラTOP','Minecraft Home','마인크래프트 홈','我的世界首页'],
  ['人気MOD','Popular Mods','인기 MOD','热门 MOD'], ['MOD診断','Mod Finder','MOD 추천','MOD 推荐'],
  ['サーバー診断','Server Finder','서버 추천','服务器推荐'], ['MODガイド','Mod Guide','MOD 가이드','MOD 指南'],
  ['解説記事','Articles','가이드 기사','攻略文章'], ['ROBLOXトップ','Roblox Home','로블록스 홈','Roblox 首页'],
  ['同接TOP30','Live Top 30','동접 TOP30','在线人数 TOP30'],
  ['ホラーゲーム','Horror Games','공포 게임','恐怖游戏'],
  ['育成・収集ゲーム','Collection Games','육성·수집 게임','养成·收集游戏'],
  ['ゲーミングPC','Gaming PCs','게이밍 PC','游戏台式电脑'],
  ['ゲーミングノートPC','Gaming Laptops','게이밍 노트북','游戏笔记本电脑'],
  ['ノートPC','Laptops','노트북','笔记本电脑'], ['モニター','Monitors','모니터','显示器'],
  ['マウス','Mice','마우스','鼠标'], ['キーボード','Keyboards','키보드','键盘'],
  ['ヘッドセット','Headsets','헤드셋','耳机'], ['周辺機器','Accessories','주변기기','外设'],
  ['PC診断','PC Finder','PC 추천','电脑推荐'], ['購入ガイド','Buying Guide','구매 가이드','购买指南'],
  ['同接ランキング','Live Player Ranking','실시간 접속자 순위','实时在线人数排行'],
  ['ROBLOXランキング','Roblox Rankings','로블록스 순위','Roblox 排行榜'],
  ['ROBLOX総合ランキング','Roblox Rankings','로블록스 종합 순위','Roblox 综合排行'],
  ['ROBLOX総合ガイドを見る →','Explore Roblox Guide →','로블록스 가이드 보기 →','查看 Roblox 指南 →'],
  ['この記事を読む ↓','Read this article ↓','이 글 읽기 ↓','阅读本文 ↓'],
  ['総合トップ','Home','전체 홈','首页'], ['戻る','Back','뒤로','返回'],
  ['詳細を見る','View Details','자세히 보기','查看详情'],
  ['プレイ','Play','플레이','开始游戏'], ['もっと見る','Show More','더 보기','查看更多'],
  ['ランキング','Ranking','순위','排行榜'], ['人気ランキング','Popular Rankings','인기 순위','热门排行'],
  ['更新','Refresh','새로고침','刷新'], ['更新中','Updating','업데이트 중','更新中'],
  ['読み込み中…','Loading…','불러오는 중…','加载中…'],
  ['読み込み中...','Loading...','불러오는 중...','加载中...'],
  ['データ取得中','Fetching data','데이터 불러오는 중','正在获取数据'],
  ['検索','Search','검색','搜索'], ['検索する','Search','검색하기','搜索'],
  ['絞り込み','Filter','필터','筛选'], ['すべて','All','전체','全部'],
  ['公式サイト','Official Site','공식 사이트','官方网站'],
  ['詳細','Details','상세','详情'], ['価格','Price','가격','价格'],
  ['無料','Free','무료','免费'], ['有料','Paid','유료','付费'],
  ['おすすめ','Recommended','추천','推荐'], ['カテゴリを選ぶ','Choose a Category','카테고리 선택','选择分类'],
  ['記事一覧を見る','Browse Articles','기사 보기','浏览文章'],
  ['プライバシーポリシー','Privacy Policy','개인정보 처리방침','隐私政策'],
  ['運営方針・広告について','About & Advertising','운영 정책 및 광고','关于我们及广告'],
  ['広告','Ad','광고','广告'], ['スポンサー','Sponsored','스폰서','赞助'],
  ['目次','Contents','목차','目录'], ['次へ','Next','다음','下一步'],
  ['前へ','Previous','이전','上一步'], ['選択する','Select','선택','选择'],
  ['結果を見る','See Results','결과 보기','查看结果'],
  ['あなたにおすすめ','Recommended for You','나를 위한 추천','为你推荐'],
  ['診断をはじめる','Start Quiz','진단 시작','开始测评'],
  ['診断する','Start Quiz','진단하기','开始测评'],
  ['人気のゲーム','Popular Games','인기 게임','热门游戏'],
  ['総合','Overall','종합','综合'], ['週間','Weekly','주간','每周'],
  ['月間','Monthly','월간','每月'], ['急上昇','Trending','급상승','飙升'],
  ['今すぐ遊ぶ','Play Now','지금 플레이','立即游玩'],
  ['最終更新','Last Updated','마지막 업데이트','最后更新'],
  ['ゲームを探す','Find Games','게임 찾기','查找游戏'],
  ['リンクを開く','Open Link','링크 열기','打开链接'],
  ['日本語','Japanese','일본어','日语'], ['英語','English','영어','英语'],
  ['韓国語','Korean','한국어','韩语'], ['中国語','Chinese','중국어','中文'],
  ['言語','Language','언어','语言']
 ];
 const idx={ja:0,en:1,ko:2,zh:3};
 const standard={};
 for(const l of Object.keys(idx))standard[l]=new Map(UI.map(row=>[row[0],row[idx[l]]]));
 const pretranslated={en:new Map(),ko:new Map(),zh:new Map()};
 let root,trigger,menu,observer,scheduled=false;
 const records=new WeakMap();
 let originalTitle=document.title,lastTitle=originalTitle;
 function hydrateCatalog(){
   const d=window.MLG_I18N_CATALOG||{};
   const encyclopedia=location.pathname.startsWith('/minecraft/strategy/items/')?(window.MLG_ENCYCLOPEDIA_I18N||{}):{};
   for(const l of ['en','ko','zh']) {
     const items=d[l]&&typeof d[l]==='object'?d[l]:{};
     pretranslated[l]=new Map([...Object.entries(items),...Object.entries(encyclopedia[l]||{})]);
   }
   if(lang!=='ja')repaint();
 }
 let catalogRequested=false;
 function ensureCatalog(){
   if(catalogRequested)return;
   catalogRequested=true;
   preloadCatalog();preloadEncyclopediaCatalog();
 }
 function preloadCatalog(){
   if(window.MLG_I18N_CATALOG){hydrateCatalog();return;}
   const s=document.createElement('script');
   // Short-lived cache key: published article changes refresh the catalog without a hard reload.
   s.async=true;s.src='/i18n/catalog.js?v='+Math.floor(Date.now()/300000);
   s.onload=hydrateCatalog;
   s.onerror=()=>{console.warn('Pretranslated language catalog was not available.');};
   document.head.appendChild(s);
 }
 function preloadEncyclopediaCatalog(){
   if(!location.pathname.startsWith('/minecraft/strategy/items/'))return;
   if(window.MLG_ENCYCLOPEDIA_I18N){hydrateCatalog();return;}
   const s=document.createElement('script');s.async=true;
   s.src='/i18n/encyclopedia-locale.js?v=20261029locale02';
   s.onload=hydrateCatalog;
   s.onerror=()=>console.warn('Item language dictionary was not available.');
   document.head.appendChild(s);
 }
 const japanese=s=>/[\u3040-\u30ff\u3400-\u9fff]/.test(s);
 function skipped(node){
   const el=node.nodeType===1?node:node.parentElement;
   return !el||!!el.closest('[data-i18n-ignore],script,style,noscript,svg,math,textarea,code,pre,kbd,samp,[contenteditable="true"],.mlg-site-brand-name');
 }
 function sourceOf(node,field,current) {
   let r=records.get(node);
   if(!r){r={};records.set(node,r);}
   if(!r[field])r[field]={origin:current,last:current};
   else if(current!==r[field].last&&current!==r[field].origin)r[field]={origin:current,last:current};
   return r[field];
 }
 function segment(s){
   if(s.length<=230)return [s];
   const a=[];let b='';
   for(let p of s.split(/(?<=[。！？!?])/u)){
     if(b&&b.length+p.length>230){a.push(b);b='';}
     while(p.length>230){a.push(p.slice(0,225));p=p.slice(225);}
     b+=p;
   }
   if(b)a.push(b);
   return a;
 }
 function translateEncyclopediaDynamic(source){
  if(!location.pathname.startsWith('/minecraft/strategy/items/')||lang==='ja')return '';
  const dict=pretranslated[lang];const word=s=>dict.get(s)||s;
  let m;
  // Search-result titles for both pre-rendered and dynamic Minecraft items.
  if((m=source.match(/^【マイクラ】 (.+?)の(入手方法|作り方と使い方)$/))){
    const name=word(m[1]),crafted=m[2]==='作り方と使い方';
    if(lang==='en')return '【Minecraft】 '+name+(crafted?' — Crafting and Uses':' — How to Obtain');
    if(lang==='ko')return '【마인크래프트】 '+name+(crafted?' 제작법과 사용법':' 획득 방법');
    return '【Minecraft】 '+name+(crafted?'——合成方法与用途':'——获取方法');
  }
  // Item detail static HTML is generated for 1,500+ items; translate its
  // structured metadata and description without thousands of duplicate entries.
  if((m=source.match(/^(.+?)はMinecraft Java ([\d.]+)の(.+?)カテゴリにあるアイテム・ブロックです。1スロットに最大(\d+)個持てます。(.*)$/))){
    const item=word(m[1]),category=word(m[3]),version=m[2],stack=m[4];
    if(lang==='en')return item+' is a '+category+' item/block in Minecraft Java '+version+'. Max stack size: '+stack+'. See this page for crafting, obtaining methods and related items.';
    if(lang==='ko')return item+'은(는) Minecraft Java '+version+'의 '+category+' 아이템/블록입니다. 최대 중첩 수: '+stack+'개. 이 페이지에서 제작법, 획득 방법 및 관련 아이템을 확인하세요.';
    return item+'是 Minecraft Java '+version+'中的'+category+'物品/方块。最大堆叠数量：'+stack+'。本页介绍合成配方、获取方式和相关物品。';
  }
  if((m=source.match(/^(.+?)のMinecraftゲーム内テクスチャ(?:画像)?$/))){
    const item=word(m[1]);
    return lang==='en'?item+' in-game Minecraft texture':lang==='ko'?item+' 마인크래프트 게임 내 텍스처':item+'的 Minecraft 游戏内纹理';
  }
  if((m=source.match(/^(.+?)の入手方法・作り方・使い道 \| MULTI LAB GUIDE$/))){
    const item=word(m[1]);
    return lang==='en'?item+' — How to get, craft and use | MULTI LAB GUIDE':lang==='ko'?item+' — 획득·제작·사용법 | MULTI LAB GUIDE':item+'——获取、合成与用途 | MULTI LAB GUIDE';
  }
  if((m=source.match(/^MINECRAFT \/ (.+)$/)))return 'MINECRAFT / '+word(m[1]);
  if((m=source.match(/^(.+?)の一覧$/))){
    const category=word(m[1]);
    return lang==='en'?category+' items':lang==='ko'?category+' 목록':category+'列表';
  }
  if((m=source.match(/^([^（）]+)（英語名：(.+?)）は、Minecraftの「(.+?)」に分類されるアイテム・ブロックです。追加バージョン：(.+?)。1スロットに持てる上限は(\d+)個です。$/))){
   const item=word(m[1]),category=word(m[3]),release=m[4],max=m[5];
   if(lang==='en')return item+' ('+m[2]+') is a Minecraft '+category+' item/block. Added in '+release+'. Stack size: '+max+'.';
   if(lang==='ko')return item+' ('+m[2]+')은(는) 마인크래프트의 '+category+' 아이템/블록입니다. 추가 버전: '+release+'. 최대 중첩: '+max+'개.';
   return item+'（'+m[2]+'）属于 Minecraft 的'+category+'。加入版本：'+release+'。最大堆叠：'+max+'。';
  }
  if((m=source.match(/^掲載アイテム：([\d,]+)件$/)))return lang==='en'?'Listed items: '+m[1]:lang==='ko'?'등록 아이템: '+m[1]+'개':'已收录物品：'+m[1]+' 件';
  if((m=source.match(/^「(.+)」の検索結果：([\d,]+)件$/)))return lang==='en'?m[1]+': '+m[2]+' results':lang==='ko'?'「'+m[1]+'」 검색 결과: '+m[2]+'개':'“'+m[1]+'”搜索结果：'+m[2]+' 条';
  if((m=source.match(/^もっと表示（残り([\d,]+)件）$/)))return lang==='en'?'Show more ('+m[1]+' left)':lang==='ko'?'더 보기 (남은 '+m[1]+'개)':'显示更多（剩余 '+m[1]+' 件）';
  if((m=source.match(/^([\d,]+)種類の一覧を見る ›$/)))return lang==='en'?'Browse '+m[1]+' items ›':lang==='ko'?m[1]+'종 보기 ›':'查看 '+m[1]+' 种物品 ›';

  if((m=source.match(/^(.+?)の入手方法・作り方・使い道(?: \| MULTI LAB GUIDE)?$/)))return lang==='en'?word(m[1])+' — Obtaining, crafting and uses':lang==='ko'?word(m[1])+' — 획득 방법·제작법·사용처':word(m[1])+'——获取、合成与用途';
  if((m=source.match(/^(.+?)の作り方・入手方法 \| Minecraft (.+?) \| MULTI LAB GUIDE$/)))return lang==='en'?word(m[1])+' — Crafting & obtaining | Minecraft '+m[2]+' | MULTI LAB GUIDE':lang==='ko'?word(m[1])+' 제작·획득 방법 | Minecraft '+m[2]+' | MULTI LAB GUIDE':word(m[1])+' 合成与获取 | Minecraft '+m[2]+' | MULTI LAB GUIDE';
  if((m=source.match(/^(.+?)のアイテム一覧(?:｜マイクラ全アイテム図鑑)?$/)))return lang==='en'?word(m[1])+' — Item list':lang==='ko'?word(m[1])+' — 아이템 목록':word(m[1])+'——物品列表';
  if((m=source.match(/^(.+?) \/ Java (.+?)$/)))return word(m[1])+' / Java '+m[2];
  if((m=source.match(/^完成した「(.+?)」×(\d+)を取り出します。$/)))return lang==='en'?'Collect '+m[2]+' × '+word(m[1])+'.':lang==='ko'?word(m[1])+' '+m[2]+'개를 회수합니다.':'取出 '+m[2]+' 个'+word(m[1])+'。';
  if((m=source.match(/^このほかにも([\d,]+)種類のクラフトレシピで材料として使われます。$/)))return lang==='en'?'Used in '+m[1]+' additional recipes.':lang==='ko'?'다른 제작법 '+m[1]+'개에도 사용됩니다.':'还用于其他 '+m[1]+' 种合成配方。';
  if((m=source.match(/^Minecraft Wiki（(.+?)）$/)))return 'Minecraft Wiki ('+word(m[1])+')';
  return '';
 }
 function translate(source){
   if(lang==='ja'||!japanese(source))return source;
   const match=source.match(/^(\s*)([\s\S]*?)(\s*)$/);
   if(!match)return source;
   const text=match[2];if(!text)return source;
   const map=pretranslated[lang];
   const exact=standard[lang].get(text)||map.get(text);
   if(exact)return match[1]+exact+match[3];
   const dynamic=translateEncyclopediaDynamic(text);
   if(dynamic)return match[1]+dynamic+match[3];
   const pieces=segment(text);
   let changed=false;
   const result=pieces.map(s=>{
     const found=standard[lang].get(s)||map.get(s);
     if(found){changed=true;return found;}
     return s;
   }).join('');
   return changed?match[1]+result+match[3]:source;
 }
 function updateNode(node){
   if(skipped(node))return;
   if(node.nodeType===3){
      const current=node.nodeValue||'';
      const record=sourceOf(node,'text',current);
      const result=translate(record.origin);
      if(current!==result)node.nodeValue=result;
      record.last=result;
   }else if(node.nodeType===1){
      for(const field of ['title','placeholder','aria-label','alt','value']){
        if(!node.hasAttribute(field))continue;
        if(field==='value'&&node.tagName!=='INPUT')continue;
        const current=node.getAttribute(field);
        const record=sourceOf(node,field,current);
        const result=translate(record.origin);
        if(current!==result)node.setAttribute(field,result);
        record.last=result;
      }
   }
 }
 function scan(){
   if(!document.body)return;
   observer?.disconnect();
   try{
      const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
      let node,n=0;
      while((node=walker.nextNode())&&n++<25000)updateNode(node);
      if(document.title!==lastTitle && document.title!==originalTitle)originalTitle=document.title;
      const title=translate(originalTitle);
      if(document.title!==title)document.title=title;
      lastTitle=title;
   }finally{if(observer)observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label','alt']});}
 }
 function repaint(){if(!document.body)return;scan();}
 function schedule(){
   if(scheduled)return;
   scheduled=true;
   requestAnimationFrame(()=>{scheduled=false;repaint();});
 }
 function updateUI(){
    if(!root)return;
    trigger.querySelector('.mlg-lang-value').textContent=window.matchMedia('(max-width:760px)').matches?CODES[lang]:LANGS[lang];
    trigger.setAttribute('aria-label','Language / 言語: '+LANGS[lang]);
    menu.querySelectorAll('button[data-lang]').forEach(button=>{
       const selected=button.dataset.lang===lang;
       button.classList.toggle('is-current',selected);
       button.setAttribute('aria-selected',String(selected));
    });
 }
 function open(open){
    if(open)ensureCatalog();
    root.classList.toggle('is-open',open);
    trigger.setAttribute('aria-expanded',String(open));
    menu.hidden=!open;
 }
 function select(next){
   const newLang=valid(next);
   open(false);
   if(newLang===lang)return;
   lang=newLang;
   document.documentElement.lang=lang==='zh'?'zh-CN':lang;
   try{localStorage.setItem(STORE,lang);}catch(_){}
   if(lang!=='ja')ensureCatalog();
   updateUI();repaint();
   document.dispatchEvent(new CustomEvent('mlg:languagechange',{detail:{lang}}));
 }
 function mount(){
   const nav=document.querySelector('.mlg-site-header .mlg-site-primary');
   if(!nav||document.querySelector('.mlg-site-lang'))return;
   const style=document.createElement('link');
   style.rel='stylesheet';style.href='/site-language.css?v=20261213switchlang1';document.head.appendChild(style);
   root=document.createElement('div');
   root.className='mlg-site-lang';root.dataset.i18nIgnore='';
   root.innerHTML='<button type="button" class="mlg-lang-trigger" aria-haspopup="listbox" aria-controls="mlg-lang-options" aria-expanded="false" aria-label="Language / 言語"><span class="mlg-lang-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg></span><span class="mlg-lang-value"></span><span class="mlg-lang-caret" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg></span></button><div class="mlg-lang-menu" role="listbox" id="mlg-lang-options" aria-label="Language / 言語" hidden><span class="mlg-lang-heading" role="presentation" aria-hidden="true">Language / 言語</span></div>';
   trigger=root.querySelector('.mlg-lang-trigger');
   menu=root.querySelector('.mlg-lang-menu');
   for(const [code,label] of Object.entries(LANGS)){
     const btn=document.createElement('button');
     btn.type='button';btn.dataset.lang=code;
     btn.setAttribute('role','option');btn.lang=code==='zh'?'zh-CN':code;btn.textContent=label;
     btn.addEventListener('click',()=>{select(code);trigger.focus();});
     menu.appendChild(btn);
   }
   (nav.parentElement.querySelector('.pr-search-link')||nav).insertAdjacentElement('afterend',root);
   const options=()=>Array.from(menu.querySelectorAll('button[data-lang]'));
   const focusCurrent=()=>{(menu.querySelector('.is-current')||options()[0])?.focus();};
   trigger.addEventListener('click',()=>{const show=menu.hidden;open(show);if(show)focusCurrent();});
   trigger.addEventListener('keydown',e=>{
     if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(true);focusCurrent();}
   });
   menu.addEventListener('keydown',e=>{
     const list=options(),i=list.indexOf(document.activeElement);
     if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
     e.preventDefault();
     const next=e.key==='Home'?0:e.key==='End'?list.length-1:e.key==='ArrowDown'?(i+1)%list.length:(i-1+list.length)%list.length;
     list[next]?.focus();
   });
   document.addEventListener('click',e=>{if(!root.contains(e.target))open(false)});
   root.addEventListener('focusout',e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))open(false);});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();open(false);trigger.focus();}});
   window.matchMedia('(max-width:760px)').addEventListener('change',updateUI);
   updateUI();
   observer=new MutationObserver(changes=>{
     if(lang==='ja'||changes.every(change=>{
       const el=change.target.nodeType===1?change.target:change.target.parentElement;
       return el?.closest?.('.mlg-site-lang');
     }))return;
     schedule();
   });
   if(lang!=='ja'){repaint();ensureCatalog();}
 }
 // Let the switcher work while the rest of a long page is still being parsed.
 if(document.readyState==='loading'){
   const available=()=>document.querySelector('.mlg-site-header .mlg-site-primary')&&document.querySelector('main');
   let watch;
   if(available())mount();
   else{
     watch=new MutationObserver(()=>{if(available()){watch.disconnect();mount();}});
     watch.observe(document.documentElement,{childList:true,subtree:true});
   }
   document.addEventListener('DOMContentLoaded',()=>{watch?.disconnect();if(!root)mount();else if(lang!=='ja')schedule();},{once:true});
 }else mount();
})();