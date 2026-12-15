/* MULTI LAB GUIDE — device discovery + comparison.
   Product cards are the source of the dated reference prices. */
(() => {
  'use strict';
  // Cloudflare serves extensionless URLs, GitHub Pages also accepts .html.
  const slug = document.querySelector('main[data-device-guide]')?.dataset.deviceGuide ||
    location.pathname.replace(/\.html$|\/$/,'').split('/').pop();
  const isHub = slug === 'index' || slug === 'devices';
  const page = slug+'.html';
  const meta = {
    'gaming-pc.html': {name:'ゲーミングPC',fields:['GPU','メモリ','CPU','SSD']},
    'gaming-laptop.html': {name:'ゲーミングノートPC',fields:['GPU','メモリ','画面Hz','重量','SSD','CPU']},
    'monitors.html': {name:'ゲーミングモニター',fields:['サイズ','解像度','Hz','タイプ']},
    'mice.html': {name:'ゲーミングマウス',fields:['重量','接続','特長']},
    'keyboards.html': {name:'ゲーミングキーボード',fields:['配列','サイズ','スイッチ','機能','タイプ']},
    'audio.html': {name:'ヘッドセット・イヤホン',fields:['接続','特長','マイク','機能','用途']}
  };
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const funnel = (name,href,label,cls='') => '<a class="'+esc(cls)+'" href="'+esc(href)+'" data-mlg-funnel="'+esc(name)+'">'+esc(label)+'</a>';

  function diagnosisBanner(forHub){
    const element = document.createElement('section');
    element.className = forHub ? 'mlg-diagnosis-callout' : 'mlg-rank-pick';
    element.setAttribute('aria-label','ゲーミングPCスペック無料診断');
    if(forHub){
      element.innerHTML = '<div><span class="mlg-guide-kicker">✦ 無料・登録不要 ✦ PC SPEC DIAGNOSIS</span><h2>あなたに必要なPCスペック、8問でわかる！</h2><p>遊びたいゲーム・予算・配信・MODなどを選択するだけ。おすすめのGPU・CPU・メモリを3構成で比較できます。</p><div class="mlg-diagnosis-badges"><span>8問で診断</span><span>完全無料</span><span>おすすめ構成を3案表示</span></div></div><div class="mlg-diag-actions">'+funnel('device-top-to-pc-diagnosis','pc-diagnosis.html#diagnosis','無料でPC診断を始める →','mlg-diag-primary')+funnel('device-top-to-pc-ranking','gaming-pc.html','診断せずにPCランキングを見る','mlg-diag-secondary')+'</div>';
    }else{
      element.innerHTML = '<span class="mlg-guide-kicker">✦ PCの選び方に迷ったら</span><h2>どのスペックを買えばいい？ 8問で無料診断</h2><p>ゲーム・予算・MOD・配信から、必要なGPU・CPU・メモリを選びます。</p>'+funnel('device-ranking-to-pc-diagnosis','pc-diagnosis.html#diagnosis','自分に合うPCスペックを診断する →','mlg-diag-primary');
    }
    return element;
  }

  const purposes = [
    {title:'ゲーミングPCを買いたい',hint:'性能・価格・スペック',heading:'まずはPC本体を比較',desc:'家でゲームを楽しむならデスクトップPC。必要な性能がわからない場合は無料の8問診断から選べます。',links:[['ゲーミングPC TOP10','gaming-pc.html','purpose-to-pc'],['8問のPCスペック診断','pc-diagnosis.html#diagnosis','purpose-to-diagnosis']]},
    {title:'持ち運べるPCが欲しい',hint:'学校・外出先・省スペース',heading:'ゲーミングノートPCを比較',desc:'持ち運びや設置スペースも考えながら、GPU・CPU・画面のリフレッシュレートを見比べましょう。',links:[['ノートPC TOP10','gaming-laptop.html','purpose-to-laptop'],['スペックを無料診断','pc-diagnosis.html#diagnosis','purpose-laptop-to-diagnosis']]},
    {title:'FPSをもっと快適に',hint:'対戦ゲーム・高Hz・軽量',heading:'モニターとマウスを見直す',desc:'滑らかな映像にはリフレッシュレート、素早い操作にはマウスの重量・接続方式を比較。PC側のfpsも合わせて確認。',links:[['モニター比較表','monitors.html#mlg-compare','purpose-fps-to-monitors'],['マウス比較表','mice.html#mlg-compare','purpose-fps-to-mice']]},
    {title:'映像をきれいに見たい',hint:'解像度・大画面・Hz',heading:'画質と画面サイズで選ぶ',desc:'FHD・WQHDなどの解像度、画面サイズ、Hzを比べて、遊ぶゲームやPCに合うモニターを探せます。',links:[['モニター TOP10','monitors.html','purpose-visual-to-monitors'],['PCスペックを確認','pc-diagnosis.html#diagnosis','purpose-visual-to-diagnosis']]},
    {title:'操作性を改善したい',hint:'キーボード・マウス',heading:'入力デバイスを比較',desc:'マウスの重さ・接続、キーボードのサイズ・スイッチ・機能を比較して、自分の操作スタイルに合うものを検討。',links:[['マウス TOP10','mice.html','purpose-input-to-mice'],['キーボード TOP10','keyboards.html','purpose-input-to-keyboards']]},
    {title:'音・ボイスチャットを改善',hint:'ヘッドセット・イヤホン',heading:'音声デバイスを選ぶ',desc:'接続方式やマイクの有無、遅延の特徴を比べて、ゲーム・通話の使い方に合う製品を探せます。',links:[['音声デバイス TOP10','audio.html','purpose-audio-to-headsets'],['周辺機器も見る','extras.html','purpose-audio-to-extras']]},
    {title:'机まわりを整えたい',hint:'マイク・スタンド・周辺機器',heading:'周辺機器とPC環境を整える',desc:'配信や作業環境の改善に必要な周辺機器を、設置スペースや接続方法から整理しましょう。',links:[['周辺機器ガイド','extras.html','purpose-desk-to-extras'],['キーボード比較','keyboards.html','purpose-desk-to-keyboards']]}
  ];
  function makePurpose(){
    const s = document.createElement('section');
    s.className='dv-wrap mlg-purpose';
    s.id='purpose';
    s.setAttribute('aria-labelledby','mlg-purpose-title');
    s.innerHTML='<span class="mlg-guide-kicker">目的から探す / CHOOSE YOUR GOAL</span><h2 id="mlg-purpose-title">何を改善したい？ 目的からデバイスを選ぶ</h2><p>まだ商品が決まっていなくても大丈夫。気になる使い方を押すと、比較すべきカテゴリがすぐにわかります。</p><div class="mlg-purpose-options" role="group" aria-label="デバイスを探す目的">'+purposes.map((p,i)=>'<button type="button" class="mlg-purpose-button" data-index="'+i+'" aria-pressed="'+(i===0?'true':'false')+'"><strong>'+esc(p.title)+'</strong><small>'+esc(p.hint)+'</small></button>').join('')+'</div><div class="mlg-purpose-result" id="mlg-purpose-result" aria-live="polite"></div>';
    const result=s.querySelector('#mlg-purpose-result');
    const buttons=[...s.querySelectorAll('button[data-index]')];
    function show(i){
      const p=purposes[i];if(!p)return;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      result.innerHTML='<div><h3>'+esc(p.heading)+'</h3><p>'+esc(p.desc)+'</p></div><div class="mlg-purpose-links">'+p.links.map(a=>funnel(a[2],a[1],a[0]+' →')).join('')+'</div>';
    }
    buttons.forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.index))));
    show(0);
    return s;
  }
  function hub(){
    const hero=document.querySelector('main .dv-hero');
    const categories=document.querySelector('#categories');
    if(!hero||!categories||document.querySelector('.mlg-purpose'))return;
    const old=document.querySelector('section[aria-label="ゲーミングPCスペック診断"]');
    // Keep the server-rendered fallback in place; moving/replacing it after hydration caused a visible layout jump.
    if(!old)hero.after(diagnosisBanner(true));
    categories.after(makePurpose());
  }
  function specs(card){
    const values={};
    card.querySelectorAll('.rank-feature-row').forEach(row=>{
      const k=row.querySelector('dt')?.textContent.trim();
      const v=row.querySelector('dd')?.textContent.trim();
      if(k&&v)values[k]=v;
    });
    return values;
  }
  const groups = {
    'gaming-pc':[
      ['メモリ32GB以上',s=>parseInt(s['メモリ'])>=32],
      ['RTX 5060系',s=>/5060/.test(s.GPU)],
      ['RTX 5070・5080',s=>/50[78]0/.test(s.GPU)]
    ],
    'gaming-laptop':[
      ['2kg未満',s=>parseFloat((s['重量']||'').replace('約',''))<2],
      ['SSD 1TB',s=>/1TB/.test(s.SSD)],
      ['メモリ32GB以上',s=>parseInt(s['メモリ'])>=32],
      ['165Hz以上',s=>parseInt(s['画面Hz'])>=165]
    ],
    monitors:[
      ['24型前後のFHD',s=>s['解像度']==='FHD' && parseFloat(s['サイズ'])<25],
      ['27型 WQHD',s=>s['解像度']==='WQHD' && parseFloat(s['サイズ'])===27],
      ['240Hz以上',s=>parseInt(s.Hz)>=240]
    ],
    mice:[
      ['60g以下',s=>parseFloat(s['重量'])<=60],
      ['有線',s=>s['接続']==='有線'],
      ['ワイヤレス',s=>s['接続']==='ワイヤレス'],
      ['80g以上',s=>parseFloat(s['重量'])>=80]
    ],
    keyboards:[
      ['日本語配列あり',(s,n)=>/JIS|日本語/.test([s['配列'],n].join(' '))],
      ['テンキーレス',(s,n)=>/TKL|テンキーレス/.test([s['サイズ'],n].join(' '))],
      ['ラピッドトリガー',s=>/ラピッドトリガー|RT /.test(s['機能'])],
      ['無線',s=>s['接続']==='ワイヤレス']
    ],
    audio:[
      ['有線',s=>s['接続']==='有線'],['ワイヤレス',s=>/ワイヤレス/.test(s['接続'])],
      ['マイクの記載あり',s=>s['マイク']==='あり'],['ノイズ低減',s=>s['機能']==='ANC']
    ]
  };
  function rank(){
    const box=document.getElementById('mlg-compare');
    const config=meta[page];
    if (!box || !config || !groups[slug]) return;
    const records=[...document.querySelectorAll('.rank-list > article.rank-item')].map(card=>({
      id:card.dataset.gearAsin, card, anchor:card.id, name:card.querySelector('.rank-product-title').textContent.trim(),
      spec:specs(card), note:card.querySelector('.gear-advice').textContent.trim(),
      url:card.querySelector('.amazon-cta').getAttribute('href')
    }));
    if(!records.length)return;
    // Keep the price type, currency, source and date together, even in the narrow table.
    // Only the full product card contains the outbound citation.
    function compactPrice(card){
      const price=card.querySelector('.gear-cost')?.cloneNode(true);
      if(!price)return '';
      price.querySelector('.gear-price-note')?.remove();
      const source=price.querySelector('.gear-byline a');
      if(source)source.replaceWith(source.textContent.replace(' ↗',''));
      return price.outerHTML;
    }
    for(const r of records)r.price=compactPrice(r.card);
    for(const pick of document.querySelectorAll('.gear-pick')){
      const id=pick.querySelector('a[href^="#mlg-product-"]')?.hash.slice(1);
      const record=records.find(r=>r.anchor===id);
      if(record?.price)pick.querySelector('.gear-pick-actions')?.insertAdjacentHTML('afterbegin',record.price);
    }
    const storageKey='mlg:device-compare:'+slug;
    let chosen=new Set();
    try {
      const ids=JSON.parse(sessionStorage.getItem(storageKey)||'[]');
      chosen=new Set(ids.filter(id=>records.some(r=>r.id===id)).slice(0,3));
    } catch { /* Stay usable with browser storage disabled. */ }
    const fields=[...new Set([...config.fields,...records.flatMap(r=>Object.keys(r.spec))])]
      .filter(f=>records.some(r=>r.spec[f]));
    const toStore=(r,place)=>'<a class="gear-amz" data-device-item="'+place+'-'+esc(r.id)+'" href="'+esc(r.url)+'" rel="sponsored nofollow noopener noreferrer" target="_blank" aria-label="'+esc(r.name)+'の価格をAmazonで確認">Amazonで確認 ↗</a>';
    const toggler=r=>'<button type="button" class="gear-toggle" data-choose="'+esc(r.id)+'" aria-pressed="false" aria-label="'+esc(r.name)+'を比較候補にする">＋ 比較</button>';
    const filters=[['すべて',()=>true],...groups[slug]];
    const rows=records.map((r,i)=>{
      const points=fields.filter(k=>r.spec[k]).slice(0,4)
        .map(f=>'<span>'+esc(r.spec[f])+'</span>').join('');
      return '<li class="gear-row"><div><a class="gear-name" href="#'+esc(r.anchor)+'" data-mlg-funnel="compare-to-product-'+(i+1)+'">'+esc(r.name)+' <span>詳細 ↓</span></a><div class="gear-facts">'+points+'</div></div>'+r.price+'<div class="gear-row-actions">'+toggler(r)+toStore(r,'table')+'</div><button type="button" hidden data-compare-open data-gear-event="compare"></button></li>';
    }).join('');
    box.innerHTML='<div class="gear-head"><h2 id="mlg-compare-title">'+esc(config.name)+'を絞り込む</h2><a href="#ranking">詳しい仕様へ ↓</a></div>'+
      '<p>掲載仕様が条件に合う商品を表示します。2〜3件を選ぶと、違いだけを並べて比べられます。</p>'+
      '<div role="group" class="gear-presets" aria-label="絞り込み条件">'+filters.map(([label],i)=>'<button type="button" data-gear-event="filter" data-filter="'+i+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+'</div>'+
      '<div class="gear-counter"><span role="status"></span><button type="button" data-compare-open data-gear-event="compare" disabled>選んだ商品を比較</button><button type="button" data-clear>選択解除</button></div>'+
      '<p class="gear-disclosure"><b>PR</b> 赤字は各出典の参考価格です。「詳細」で条件と出典を確認できます。Amazonの価格・在庫はリンク先でご確認ください。</p>'+
      '<ul class="gear-rows">'+rows+'</ul><div class="gear-bottom"><button type="button" data-compare-open data-gear-event="compare" disabled>選んだ商品を比較</button></div>';
    box.setAttribute('role','region');
    box.setAttribute('aria-labelledby','mlg-compare-title');
    const list=[...box.querySelectorAll('.gear-row')];
    const buttons=[...box.querySelectorAll('[data-filter]')];
    const status=box.querySelector('[role=status]');
    const clear=box.querySelector('[data-clear]');
    const dialog=document.createElement('dialog');
    dialog.className='gear gear-dialog';
    dialog.setAttribute('aria-labelledby','gear-dialog-title');
    dialog.innerHTML='<div class="gear-head"><h2 id="gear-dialog-title">選んだ商品の比較</h2><button type="button" data-close autofocus>閉じる ×</button></div><label class="gear-diff"><input type="checkbox" checked> 異なる項目だけ表示</label><p class="gear-disclosure"><b>PR</b> 赤字は各出典の参考価格です。Amazonの価格・在庫は購入先でご確認ください。「—」は掲載情報なし。</p><p class="gear-swipe">横にスクロールして比較 →</p><div class="gear-grid-scroll" tabindex="0" role="region" aria-label="選択した商品の仕様比較"></div>';
    document.body.append(dialog);
    function openCompare(){
      if (chosen.size<2) return;
      const selected=records.filter(r=>chosen.has(r.id));
      const row=(name,fn)=>'<tr><th scope="row">'+esc(name)+'</th>'+selected.map(r=>'<td>'+fn(r)+'</td>').join('')+'</tr>';
      const visible=fields.filter(f=>selected.some(r=>r.spec[f]) &&
        (!dialog.querySelector('input').checked || new Set(selected.map(r=>r.spec[f])).size>1));
      const body=visible.map(f=>row(f,r=>esc(r.spec[f]||'—'))).join('');
      const grid=dialog.querySelector('.gear-grid-scroll');
      grid.innerHTML='<table><thead><tr><th scope="col">商品</th>'+selected.map(r=>'<th scope="col">'+esc(r.name)+'</th>').join('')+'</tr></thead><tbody>'+
        row('参考価格',r=>r.price||'—')+
        (body || '<tr><td colspan="'+(selected.length+1)+'">掲載仕様に違いはありません。</td></tr>')+
        row('選ぶ目安',r=>esc(r.note))+row('購入先',r=>toStore(r,'shortlist'))+'</tbody></table>';
      if(!dialog.open){grid.scrollLeft=0;dialog.showModal();}
    }
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.querySelector('input').addEventListener('change',openCompare);
    const reset=()=>{chosen.clear();refresh();};
    clear.addEventListener('click',reset);
    for(const r of records){
      const tray=document.createElement('div');
      tray.className='gear gear-tray';
      tray.innerHTML=toggler(r)+'<button type="button" data-compare-open data-gear-event="compare"></button><a href="#mlg-compare">比較表に戻る ↑</a>';
      r.card.querySelector('.rank-details').append(tray);
    }
    const toggles=[...document.querySelectorAll('[data-choose]')], opens=[...document.querySelectorAll('[data-compare-open]')];
    function refresh(){
      status.textContent=list.filter(li=>!li.hidden).length+'件表示 ・ '+chosen.size+'/3件選択'+(chosen.size===3?'（入れ替えは選択を解除）':'');
      for(const b of toggles){
        const on=chosen.has(b.dataset.choose);
        b.setAttribute('aria-pressed',String(on));
        b.textContent=on?'✓ 選択中':'＋ 比較';
        b.disabled=!on && chosen.size===3;
      }
      for(const b of opens){
        b.textContent='選んだ'+chosen.size+'件を比較';
        b.disabled=chosen.size<2;
        const row=b.closest('.gear-row');
        b.hidden=row ? chosen.size<2 || !chosen.has(row.querySelector('[data-choose]').dataset.choose) :
          !!b.closest('.gear-tray') && chosen.size<2;
      }
      clear.disabled=!chosen.size;
      try {sessionStorage.setItem(storageKey,JSON.stringify([...chosen]));}catch {}
    }
    for(const b of toggles)b.addEventListener('click',()=>{
      const id=b.dataset.choose;
      if(chosen.has(id))chosen.delete(id);else if(chosen.size<3)chosen.add(id);
      refresh();
    });
    for(const b of opens)b.addEventListener('click',openCompare);
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{
      buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      records.forEach((r,j)=>{list[j].hidden=!filters[i][1](r.spec,r.name);});
      refresh();
    }));
    refresh();
    if(/^#mlg-(?:compare|product-\d+)$/.test(location.hash)){
      requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}));
    }
  }
  const run=()=>isHub?hub():rank();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
