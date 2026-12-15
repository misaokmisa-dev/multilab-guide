/* Private workbench. No analytics, storage, form submission or network calls. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('bench'),mode=location.hash.slice(1);
const fmt=n=>n.toLocaleString('ja-JP',{maximumFractionDigits:2});
const yen=n=>'約'+fmt(Math.round(n*100)/100)+'円';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(id,label,val,min=0,max=10000000,step='any')=>'<label>'+label+'<input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" required inputmode="'+(step===1?'numeric':'decimal')+'"></label>';
const file=(id,label,accept='.json')=>'<label>'+label+'<input type="file" id="'+id+'" accept="'+accept+'"></label>';
const select=(id,label,opts)=>'<label>'+label+'<select id="'+id+'">'+opts.map(([v,o])=>'<option value="'+v+'">'+o+'</option>').join('')+'</select></label>';
const fields=(...inputs)=>'<div class="fields">'+inputs.join('')+'</div>';
const val=id=>$(id).value, n=id=>$(id).valueAsNumber;
const set=(id,v)=>{$(id).value=v};
const stats=(...pairs)=>'<div class="stat">'+pairs.map(([name,value])=>'<div>'+name+'<b>'+esc(value)+'</b></div>').join('')+'</div>';
const big=t=>'<strong class="big">'+esc(t)+'</strong>';
const para=t=>'<p>'+esc(t)+'</p>';
const loading='読み込み中です。完了後にお試しください。';
function message(action) {
 if(parent!==window)parent.postMessage({mlgLab:action,height:Math.ceil(root.getBoundingClientRect().height)},'*');
}
function setup(title,form,action,description=''){
 root.innerHTML='<p class="status">端末内で処理します。ファイルや入力内容は外部に送信しません。</p><h2>'+title+'</h2>'+description+
 '<form id="inputs" autocomplete="off" class="stack">'+form+'<p id="error" class="error" role="alert" hidden></p><div class="row"><button class="btn" id="run" type="submit">'+action+' →</button><button class="btn white" type="reset">リセット</button></div></form><section class="result-ai stack" aria-live="polite" tabindex="-1" id="out" hidden></section>';
 $('inputs').addEventListener('submit',e=>{e.preventDefault();run(true)});
 $('inputs').addEventListener('input',()=>{clear()});
 $('inputs').addEventListener('reset',e=>{e.preventDefault();location.reload()});
}
function clear(){$('error').hidden=true;$('out').hidden=true}
function fail(e){$('error').hidden=false;$('out').hidden=true;$('error').textContent=e instanceof Error?e.message:String(e)}
let calc,after=()=>{};
function run(move){
 clear();
 try{
  if(busy.size)throw Error(loading);
  if(bad.size)throw Error([...bad.values()][0]);
  $('out').innerHTML=calc();$('out').hidden=false;after();
  if(move){$('out').focus({preventScroll:true});message('result')}
 }catch(e){fail(e)}
}
const busy=new Set(),bad=new Map();
function watch(id,fn){
 const input=$(id),status=document.createElement('p');
 status.className='note';status.role='status';input.parentElement.after(status);
 input.onchange=async()=>{
  clear();bad.delete(id);busy.add(id);input.disabled=true;status.textContent=loading;
  try{status.textContent=await fn(Array.from(input.files))||''}
  catch(e){status.textContent='';const t=e.message||'ファイルを確認してください。';bad.set(id,t);fail(t);input.value=''}
  finally{busy.delete(id);input.disabled=false}
 };
}
async function json(f,cap=5e6){
 if(!f||!f.name.toLowerCase().endsWith('.json')||f.size>cap)throw Error('JSON形式で'+cap/1e6+'MB以内のファイルを選んでください。');
 let obj;try{obj=JSON.parse((await f.text()).replace(/^\uFEFF/,''))}catch{throw Error('JSONの形式を確認してください。')}
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('オブジェクト形式のJSONが必要です。');
 return obj;
}
function copyButton(id){
 $('copy').onclick=async()=>{
  const box=$(id);box.focus();box.select();
  try{if(!document.execCommand('copy'))throw Error();$('copy').textContent='コピーしました'}
  catch{$('copy').textContent='選択部分を手動でコピーしてください'}
 };
}
function hosting(){
 setup('アプリの構成をチェック',
 '<div class="fields"><label>フォルダで判定（任意）<input id="folder" type="file" webkitdirectory multiple></label>'+file('manifest','個別に選ぶ場合（任意）','package.json,.json,.html,.htm,.py,.js,.mjs,.txt,.toml')+'</div>'+
 '<p class="note">フォルダはファイル名と直下の package.json の依存関係を確認します。ZIPは展開してから選択。読み込まずに質問だけでも診断できます。</p>'+
 fields(select('kind','何を作りましたか？',[['auto','ファイルから判定'],['static','HTML / CSS / 静的なWebサイト'],['spa','Viteなどのビルド型フロント'],['server','サーバー付きアプリ・API'],['bot','常時稼働のBot・自動処理']]),
 select('store','データの保存先',[['none','保存しない・ブラウザ内だけ'],['external','外部サービスで保存'],['disk','サーバー内にDBやファイルを保存']]),
 select('key','秘密のAPIキーを使いますか？',[['no','使わない'],['yes','使う・分からない']]),
 num('visits','ピーク時の想定同時利用者数（人）',10,1,1e6,1),num('rate','1人あたりのリクエスト数（回/分）',12,0.01,60000),num('through','テスト済みの処理能力（回/秒・未計測は0）',0,0,1e7),
 num('monthly','追加費用（月額・円）',0),num('other','ドメインなどの年間費用（円）',0)),
 '公開方法を診断する');
 let detected='',reason='',risk=false;
 $('manifest').multiple=true;
 for(const id of ['folder','manifest'])watch(id,async files=>{
  detected='';reason='';risk=false;
  const other=id==='folder'?'manifest':'folder';
  if(busy.has(other))throw Error('別のファイルの読み込み完了を待ってください。');
  $(other).value='';bad.delete(other);$(other).parentElement.nextElementSibling.textContent='';
  if(!files.length)return;
  if(files.length>30000)throw Error('3万ファイル以内にしてください。node_modules などを除くと軽くなります。');
  const all=files.map(f=>({f,path:(f.webkitRelativePath?f.webkitRelativePath.split('/').slice(1).join('/'):f.name).toLowerCase()})).filter(x=>!/(^|\/)(node_modules|\.git|\.venv|__pycache__)\//.test(x.path));
  risk=all.some(x=>/(^|\/)(\.env(\..+)?|id_rsa|.*\.(pem|key))$/.test(x.path));
  const paths=all.map(x=>x.path),pkg=all.find(x=>x.path==='package.json');
  let names=[],build=false;
  if(pkg){
   const j=await json(pkg.f,1e6);
   names=Object.keys({...j.dependencies,...j.devDependencies});build=typeof j.scripts?.build==='string';
  }
  const has=regex=>names.some(x=>regex.test(x));
  if(has(/^(discord.js|telegraf|grammy|node-telegram-bot-api)$/)||paths.includes('bot.py')){detected='bot';reason='Bot関連の依存関係またはファイル'}
  else if(has(/^(express|fastify|next|nuxt|koa|@nestjs\/core|hono)$/)||paths.some(x=>/^(api\/|functions\/|server\/|server\.(js|mjs|ts)|requirements\.txt|pyproject\.toml|.*\.py$|.*\.php$|dockerfile$)/.test(x))){detected='server';reason='サーバー処理の可能性がある構成'}
  else if(build||has(/^(react|vite|vue|astro|svelte)$/)){detected='spa';reason='フロントの依存関係またはビルド設定'}
  else if(paths.some(x=>/\.html?$/.test(x))){detected='static';reason='HTMLあり。バックエンドは検出されませんでした'}
  return (reason||'自動判定できません。種類を選択してください。')+'（'+all.length+'ファイル）'+(risk?' 機密設定らしきファイルがあります。公開対象から外してください。':'');
 });
 calc=()=>{
  const type=val('kind')==='auto'?detected:val('kind');
  if(!type)throw Error('フォルダを選ぶか、作ったものの種類を指定してください。');
  const persistent=type==='bot'||val('store')==='disk', backend=type==='server'||persistent||val('key')==='yes';
  const route=persistent?'常駐サーバーと永続ストレージを検討':backend?'サーバー側の処理を分けて公開':type==='spa'?'ビルド成果物を静的公開':'無料枠で静的公開を試す';
  const plan=persistent?'Botの自動再起動、データ保存場所、復元手順を確認。管理できる場合はVPS、保守を省きたい場合は対応するマネージド環境を選びます。':backend?'APIや認証が必要な処理はサーバー側に分離。短い処理はサーバーレスの無料枠も候補です。Next.jsなどで静的出力が可能なら、生成したファイルだけを公開できます。':(type==='spa'?'ビルド内容を確認し、生成した dist などの出力先だけを使います。':'公開用フォルダの直下に index.html を置きます。')+' Cloudflare PagesのDirect Uploadでプレビューしてリンクと画像を確認します。';
  const fee=n('monthly')+n('other')/12,requests=n('visits')*n('rate')/60;
  const description='想定 '+fmt(requests)+'回/秒。'+(n('through')?'計測値の70%を上限とする仮定で、同じ利用頻度なら約'+fmt(Math.floor(n('through')*.7*60/n('rate')))+'人までが検証目安です。':'同時接続の上限は実測が必要です。')+' ピークの偏り、DBや外部APIの制限も別途確認してください。';
  const prompt='次の方針で、私のプロジェクトを公開するための確認リストと必要な修正案を作ってください。\n方針　'+route+'\n'+plan+'\n'+description+'\n保存方式　'+$('store').selectedOptions[0].textContent+'\n公開用ファイルと非公開の設定を分け、秘密情報を表示せず、費用・制限・バックアップ・切り戻し手順を整理してください。契約、実行、公開はせず、不明点を先に挙げてください。';
  return big(route)+(risk?'<p class="notice">秘密情報の可能性があるファイルを検出。フォルダをそのまま公開しないでください。</p>':'')+
  para(plan)+stats(['月額目安',yen(fee+(persistent?2480:0))],['年間目安',yen((fee+(persistent?2480:0))*12)])+
  para((persistent?'VPS 4GB・SSD 50GBを1か月ずつ継続する例（月2,480円）。容量の適合は要検証。':'無料枠に収まる場合の例。')+'入力した追加費用と年額の月割りを含みます。')+para(description)+
  '<label>AIに渡す公開準備の指示文<textarea id="prompt" readonly rows="6">'+esc(prompt)+'</textarea></label><button class="btn white" id="copy">指示文をコピー</button>';
 };
 after=()=>copyButton('prompt');
}
function cost(){
 setup('自動化の月額を計算',file('flow','n8n ワークフローJSON（任意）')+
 '<p class="note">定期実行の間隔から月の実行数を推定します。Webhookや複雑な条件は実行履歴から手入力してください。</p>'+
 fields(num('runs','月間実行数（回）',30,0,1e8,1),num('retry','再実行の見込み（%）',0,0,1000),num('api','1実行あたり外部API費（円）',0),num('eur','1ユーロの仮定（円）',170,1,1000),num('service','自前運用の月額費（円）',2480),num('maint','月の管理時間の費用換算（円）',0)),
 '月額を比較する');
 const preset=new URLSearchParams(location.search).get('runs');
 if(['30','120'].includes(preset))set('runs',preset);
 watch('flow',async files=>{
  if(!files.length)return;
  const obj=await json(files[0]);
  if(!Array.isArray(obj.nodes)||!obj.nodes.some(x=>x?.type?.startsWith?.('n8n-nodes-base.')))throw Error('n8nのワークフローJSONを指定してください。');
  const nodes=obj.nodes.filter(x=>x?.type&&!x.disabled);
  const triggers=nodes.filter(x=>x.type==='n8n-nodes-base.scheduleTrigger');
  let runs=0,unknown=false;
  for(const t of triggers)for(const r of t.parameters?.rule?.interval||[]){
   const scale={seconds:2592000,minutes:43200,hours:720,days:30,weeks:30/7}[r.field];
   const amount=Number(r[r.field+'Interval']??1);
   if(!scale||!(amount>0)||amount>100000){unknown=true;continue}
   runs+=scale/amount*(r.field==='weeks'?(r.triggerAtDay?.length||1):1);
  }
  if(runs&&!unknown)set('runs',Math.ceil(runs));else set('runs','');
  return nodes.length+'ノード、定期実行 '+triggers.length+'個。'+(runs&&!unknown?'30日換算の定期実行分を入力しました。ほかの起動条件は加算してください。':'実行数は手入力してください。');
 });
 calc=()=>{
  const runs=Math.ceil(n('runs')*(100+n('retry'))/100),api=runs*n('api'),host=n('service')+n('maint')+api;
  const plan=runs<=2500?'Starter':runs<=10000?'Pro':'要見積もり';
  const cost=plan==='Starter'?20:plan==='Pro'?50:0;
  return big('月 '+fmt(runs)+' 回の実行を想定')+stats(['Cloud '+plan,cost?yen(cost*n('eur')+api):'料金表で確認'],['自前運用の例',yen(host)],['各総額に含むAPI費',yen(api)])+
   para(cost?'Cloudは年払いの月換算。基本料は年'+fmt(cost*12)+'ユーロ相当。実行数だけで選んだ例です。':'1万回を超える場合は追加枠や上位プランを公式で確認してください。')+
   para('ノード数を実行数に掛ける必要はありません。自前運用はCommunity Editionが利用目的に合う場合の目安です。サーバー保守とライセンス条件も確認しましょう。');
 };
}

function gpu(){
 setup('画像・動画のコストを比べる',
 fields(select('preset','作りたいもの',[['sd','画像・軽量モデル'],['xl','画像・高解像度モデル'],['video','動画・小型モデル'],['big','大型動画モデル・複数モデル'],['custom','手元の実測から選ぶ']]),
 num('vram','今のGPUのVRAM（GB・不明は0）',8,0,1024),
 num('peak','生成時のピークVRAM（GB・未計測は0）',0,0,1024),
 num('count','月に作る枚数・本数',100,1,1e7,1),
 num('seconds','手元で1枚・1本にかかる秒数',15,.01,86400),
 num('power','PC全体の消費電力（W）',250,0,1e5),
 num('kwh','電力量単価（円/kWh）',31),
 num('price','PCの購入・増設費（円）',180000),
 num('cloudsec','クラウドで1枚・1本にかかる秒数',8,.01,86400),
 num('hourly','クラウドGPUの時間単価（円）',150),
 num('idle','クラウドの準備・待機時間（月間合計分）',10,0,44640),
 num('disk','保存・転送などの月額（円）',0))+
 '<details><summary>実測を反映する（任意）</summary><div class="stack"><p>同じ設定で1回につき1枚または1本を生成したComfyUIのログを貼り付けると、秒数の中央値を入力できます。差し替え前に単位を確認してください。</p><label>実行ログ<textarea id="times" rows="3" maxlength="150000" placeholder="Prompt executed in 15.80 seconds"></textarea></label><button class="chip" id="measure" type="button">ログの中央値を使う</button><p id="summary" role="status"></p>'+file('benchfile','GPU計測ツールの結果（JSON）')+'</div></details>',
 '時間・費用・VRAMを計算','<p class="note">初期値は計算例です。型番のベンチマーク値や現在の相場ではありません。下の実測欄や契約条件に合わせて調整してください。</p>');
 $('measure').onclick=()=>{
  const times=Array.from(val('times').matchAll(/prompt executed in\s+(\d+(?:\.\d+)?)\s+seconds?/ig),m=>+m[1]).filter(x=>x>0&&x<=86400).sort((a,b)=>a-b);
  if(!times.length){$('summary').textContent='秒表記の実行時間が見つかりませんでした。';return}
  const center=Math.floor(times.length/2),median=(times[center]+times[Math.floor((times.length-1)/2)])/2;
  set('seconds',median);$('summary').textContent=times.length+'回の中央値 '+fmt(median)+'秒を反映しました。';clear();
 };
 watch('benchfile',async files=>{
  if(!files.length)return;
  const {totalMiB,peakMiB}=await json(files[0],50000);
  if(!Number.isInteger(totalMiB)||!Number.isInteger(peakMiB)||peakMiB<1||peakMiB>totalMiB||totalMiB>1048576)throw Error('GPU計測ツールの出力を指定してください。');
  set('peak',Math.ceil(peakMiB/1024*100)/100);set('vram',Math.round(totalMiB/1024));return '計測したVRAMの総容量とピークを反映しました。';
 });
 calc=()=>{
  const hours=n('count')*n('seconds')/3600,cloud=n('count')*n('cloudsec')/3600+n('idle')/60;
  const electricity=hours*n('power')/1000*n('kwh'),rental=cloud*n('hourly')+n('disk'),saved=rental-electricity;
  const peak=n('peak'),profile=val('preset'),vram=n('vram');
  if(peak&&vram&&peak>vram)throw Error('実測ピークが今のGPUの容量を超えています。値と単位を確認してください。');
  if(!peak&&profile==='custom')throw Error('実測ピークを入力してください。');
  const target=peak?Math.ceil(peak*1.2):({sd:8,xl:12,video:12,big:24})[profile];
  const size=[6,8,10,12,16,20,24,32,48,64,80,96].find(x=>x>=target)||target;
  const caution=peak?'ピークに20%の余裕を足した独自の目安です。メモリ退避が発生した計測では過小評価する場合があります。':'用途別に比較を始める容量です。動作の最低条件はモデル、量子化、解像度、枚数、フレーム数で変わります。';
  return big('VRAM '+size+'GBから比較')+para((vram?(vram>=target?'まず今のPCでテスト。':'解像度やバッチを下げて1回試し、足りなければ増設やクラウドを比較。'):'')+caution)+
   stats(['手元の生成時間',fmt(hours)+'時間/月'],['月の電気代',yen(electricity)],['クラウド利用',fmt(cloud)+'時間/月'],['クラウド費用',yen(rental)],['手元で100件',fmt(n('seconds')*100/60)+'分'],['100件の電気代',yen(n('seconds')*100*n('power')*n('kwh')/3600000)])+
   para(saved>0?(n('price')?'購入費を月々の差額で回収するには約'+fmt(Math.ceil(n('price')/saved))+'か月。':'手元の方が月'+yen(saved)+'安い試算です。'):'この条件では電気代だけでクラウド代以上になります。購入費は回収できません。')+
   para('手元で1年間使う総額は購入費込みで'+yen(n('price')+electricity*12)+'、クラウドは'+yen(rental*12)+'。修理費や売却額は含みません。')+
   ((hours>720||cloud>720)?'<p class="notice">月720時間を超える計算です。1台で30日以内に処理できる件数を再確認してください。</p>':'');
 };
}
function comfyui(){
 setup('ワークフロー・エラーを調べる',file('flow','ワークフローJSON（通常形式 / API形式）')+
 file('installed','インストール済みの object_info.json（任意）')+
 '<label>エラーか実行ログ（任意）<textarea rows="5" id="log" maxlength="200000" placeholder="例　CUDA out of memory"></textarea></label><button type="button" class="chip" id="example">練習用のデータを使う</button>',
 '原因と確認手順を見る','<p class="note">JSONかログ、どちらか一つだけでも使えます。出力にプロンプトやログ原文は載せません。</p>');
 let workflow,installed;
 watch('flow',async files=>{workflow=files.length?await json(files[0],12e6):null;return workflow?'JSONを読み込みました。':''});
 watch('installed',async files=>{
  installed=null;if(!files.length)return;
  const obj=await json(files[0],50e6);
  if(!Object.values(obj).some(x=>x?.input&&x?.output))throw Error('ComfyUI の object_info JSON 形式を確認してください。');
  installed=obj;return Object.keys(obj).length+'種類のノードを照合できます。';
 });
 $('example').onclick=()=>{
  if(busy.size)return;
  workflow={nodes:[{type:'KSampler'},{type:'EmptyLatentImage',widgets_values:[1024,1024,4]},{type:'CheckpointLoaderSimple',widgets_values:['example.safetensors']}]};
  installed=null;bad.clear();
  for(const id of ['flow','installed']){$(id).value='';$(id).parentElement.nextElementSibling.textContent=''}
  set('log','CUDA out of memory');$('flow').parentElement.nextElementSibling.textContent='練習データを使用中';run(true);
 };
 calc=()=>{
  const log=val('log').trim();
  if(!workflow&&!log)throw Error('ワークフローかログを入れてください。');
  let report='';
  if(workflow){
   const api=workflow.prompt||workflow;
   const nodes=Array.isArray(workflow.nodes)?workflow.nodes:Object.values(api).filter(x=>x?.class_type);
   const names=[...new Set(nodes.map(x=>x?.type||x?.class_type).filter(x=>typeof x==='string'&&x.length<220))];
   if(!names.length)throw Error('ComfyUIの保存形式かAPI形式のJSONを指定してください。');
   const models=new Set(),sizes=new Set();
   for(const node of nodes){
    if(!node)continue;
    const kind=String(node.type||node.class_type||''),props=node.inputs||{},v=Array.isArray(node.widgets_values)?node.widgets_values:[];
    if(/loader|lora|checkpoint|unet|vae|clip/i.test(kind))for(const item of [v[0],v[1],props.ckpt_name,props.unet_name,props.lora_name,props.vae_name,props.clip_name,props.clip_name1,props.clip_name2,props.model_name]){
     if(typeof item==='string'&&/\.(safetensors|ckpt|gguf|pt|pth|bin)$/i.test(item))models.add(item.split(/[\\/]/).pop().slice(0,135));
    }
    if(/^Empty(SD3)?LatentImage$/.test(kind)){
     const [w,h,b]=[props.width??v[0],props.height??v[1],props.batch_size??v[2]];
     if([w,h].every(Number.isInteger))sizes.add(w+' × '+h+(Number.isInteger(b)?' / '+b+'枚':''));
    }
   }
   const missing=installed?names.filter(k=>!['Note','Reroute','PrimitiveNode','MarkdownNote'].includes(k)&&!Object.hasOwn(installed,k)):[];
   report=big('構成を読み取りました')+stats(['ノード',nodes.length+'個'],['種類',names.length+'種類'],['モデル名',models.size+'件'])+
   para('ノード名　'+names.slice(0,30).join('、')+(names.length>30?' ほか':''))+
   para('モデル候補　'+([...models].slice(0,20).join('、')||'標準的なファイル名を検出できませんでした'))+
   (sizes.size?para('画像サイズ　'+[...sizes].slice(0,5).join('、')):'')+
   para(!installed?'不足ノードの照合には object_info.json が必要です。':missing.length?'未登録の候補　'+missing.slice(0,30).join('、')+'。画面専用のノードを含む場合があります。':'照合した範囲で未登録の候補はありません。');
  }
  const cases=[
   [/out of memory|allocation on device|cuda_error_out_of_memory|insufficient memory/i,'GPUメモリ不足の可能性','ほかのGPUアプリを閉じ、バッチを1にして再試行。次に画像サイズや動画のフレーム数を下げて比較します。'],
   [/missing node|node types? (?:were|was) not found|not (?:a )?registered node|unknown node|class_type.*does not exist/i,'ノードが見つからない','配布元が指定するノード名とバージョンを確認。信頼できる提供元を確認し、導入後は再起動します。'],
   [/modulenotfounderror|no module named|importerror|failed to import/i,'Python環境や依存関係','ComfyUIが使っているPython環境と、拡張機能が想定するバージョンを確認します。'],
   [/value not in list|checkpoint.*not found|filenotfounderror|no such file/i,'モデルやファイル名の不一致','モデルの種類と保存先を照合。モデル一覧を更新して該当ノードでファイルを選び直します。'],
   [/mat1 and mat2|size mismatch|shapes? cannot be multiplied|shape .*invalid/i,'モデルの組み合わせ','ベースモデルに対応するLoRA、VAE、テキストエンコーダーを確認。追加要素を一つずつ戻して比較します。'],
   [/nan detected|black image|black output|黒い画像|真っ黒/i,'黒い出力や数値エラー','標準ワークフローを同じモデルで試し、対応するVAEや推奨精度を確認してください。'],
   [/cuda.*(not available|driver|not compiled)|torch not compiled/i,'GPU実行環境','ドライバー、PyTorch、GPUの対応状況を確認し、まず標準の構成で起動を確認します。'],
   [/permission denied|access is denied|winerror 5/i,'保存権限','書き込み可能な出力先を指定し、対象フォルダを別のアプリが使用中でないか確認してください。']
  ];
  if(log){
   const hits=cases.filter(([re])=>re.test(log));
   report+='<h3>ログからの候補</h3>'+(hits.length?hits.map(([,t,s])=>'<p><strong>'+t+'</strong><br>'+s+'</p>').join(''):para('一致する原因が見つかりません。エラー直前のノード名と最初の例外を確認してください。'));
  }
  return report;
 };
}
function goods(){
 setup('仕上がりと利益を計算',file('art','元画像（PNG / JPEG、任意）','image/png,image/jpeg')+
 fields(num('width','仕上がり幅（mm）',70,1,3000),num('height','仕上がり高さ（mm）',70,1,3000),num('bleed','塗り足し片側（mm）',3,0,100),num('dpi','指定解像度（dpi）',350,1,2400),
 num('quantity','製作数（個）',20,1,1e6,1),num('sell','販売予定数（個）',15,0,1e6,1),
 num('unit','製作単価（税込・円）',400),num('setup','初期費用・仕入送料の合計（円）',1000),num('sale','販売価格（円/個）',1200),num('pack','発送・梱包費（円/個）',200),num('fee','販売手数料（%）',10,0,100)),
 '入稿サイズと採算を見る','<p class="note">初期値は架空の計算例です。印刷会社が指定するサイズと見積額に合わせてください。</p>');
 let pixels=null;
 watch('art',async files=>{
  pixels=null;
  if(!files.length)return;
  const f=files[0];
  if(!['image/png','image/jpeg'].includes(f.type)||f.size>20e6)throw Error('PNGかJPEGで20MB以内の画像を選んでください。');
  const url=URL.createObjectURL(f),img=new Image();
  try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(Error('画像を読み取れませんでした。'));img.src=url});pixels=[img.naturalWidth,img.naturalHeight];return pixels.join(' × ')+' px を読み込みました。'}
  finally{URL.revokeObjectURL(url)}
 });
 calc=()=>{
  if(n('sell')>n('quantity'))throw Error('販売予定数を製作数以下にしてください。');
  const [w,h]=['width','height'].map(x=>Math.ceil((n(x)+2*n('bleed'))/25.4*n('dpi')));
  const up=n('quantity')*n('unit')+n('setup'),net=n('sale')*(100-n('fee'))/100-n('pack'),min=net>0?Math.ceil(up/net):Infinity;
  return big('必要な画像は '+w+' × '+h+' px')+
   (pixels?para((pixels[0]>=w&&pixels[1]>=h?'指定したピクセル数を満たします。':'解像度が不足。仕上がりを小さくするか、原画から大きく書き出します。')+(Math.abs(pixels[0]/pixels[1]/(w/h)-1)>.02?'縦横比が違います。端の切れや余白に注意してください。':'')):'')+
   stats(['製作費の総額',yen(up)],['販売予定数での収支',yen(n('sell')*net-up)],['費用回収に必要な個数',min<=n('quantity')?min+'個':'条件の見直しが必要'])+
   para('売れ残り分も含めて製作費を計上します。税金、返品、作業時間、決済ごとの端数処理は含みません。透明部分、色、カット線、権利関係は別に確認してください。');
 };
}
const start={hosting,cost,gpu,comfyui,goods}[mode];
if(typeof start==='function'){
 addEventListener('message',e=>{if(e.source===parent&&e.data==='measure')message('resize')});
 start();new ResizeObserver(()=>message('resize')).observe(root);message('resize');
}
})();
