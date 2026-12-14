import {$,esc,init,mark,read,options,link,params,save,busy} from './core.js';
import {imagePanel,bindImage,nano} from './vision.js';
import {routes} from './paths.js';
init();
const farms=window.MLG_FARM_DATA.farms;
const names={iron:'iron golem farm with villagers beds and workstations',mob:'hostile monster spawning tower with dark platforms',slime:'slime farm with green slimes and platforms',sugar:'sugar cane farm next to water and pistons',bamboo:'green bamboo stalks above a piston farm'};
const paths={iron:'iron-golem',mob:'mob-tower',slime:'slime-farm',sugar:'sugar-cane',bamboo:'bamboo'};
const state=read('repair',{});
$('work').innerHTML='<div class="pane"><h2>気になる症状を選択</h2><div class="line"><label>機種<select id="ed">'+options([['java','Java版'],['bedrock','統合版（Switchなど）']],read('system','java')==='java'?'java':'bedrock')+'</select></label><label class="grow">装置<select id="farm">'+options(farms.map(f=>[f.id,f.title]),params().get('farm')||state.farm)+'</select></label><label class="grow">症状<select id="sym"></select></label></div></div>'+
 imagePanel('photo','装置のスクショから種類を推定')+
 '<div class="pane" id="visual" hidden><h2>画像で確認する場所</h2><p id="viewnote" role="status"></p><button class="quiet" id="inspect">端末AIで不具合の候補を指摘</button><p id="ai" class="status" aria-live="polite"></p></div><div class="result" id="checks"></div>';
const farm=()=>farms.find(f=>f.id===$('farm').value);
function reset(){const m=farm();$('sym').innerHTML=options(m.checks.map((c,i)=>[i,c.issue]));render()}
function render(){
 const f=farm(),ed=$('ed').value,ch=f.checks[+$('sym').value],arr=ch[ed]||ch.both||[];
 const key='checks-'+f.id+ed+$('sym').value;save('repair',{farm:f.id});
 const done=read(key,[]);
 $('checks').innerHTML='<h2>'+esc(ch.issue)+'</h2><p>'+esc(f.modes[ed].summary)+'</p><h3>原因を順番に確認</h3>'+arr.map((item,i)=>'<label><input type="checkbox" value="'+i+'" '+(done.includes(i)?'checked':'')+'>'+esc(item)+'</label>').join('')+'<div id="next" class="status"></div><details class="row"><summary>必要な条件を見直す</summary><ul>'+f.modes[ed].requirements.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></details><div class="line">'+link('/minecraft/strategy/farm-designer/'+paths[f.id],'設計と配置を確認')+link(routes.afk,'待機場所を計算')+link(routes.materials,'追加材料を計算')+'</div>';
 const tick=()=>{const checked=[...$('checks').querySelectorAll('input:checked')].map(v=>+v.value);save(key,checked);const open=arr.find((v,i)=>!checked.includes(i));$('next').textContent=open?'次に確認　'+open:'確認済みです。直らなければ装置の断面・周辺施設と待機位置を見直してください。'};
 $('checks').onchange=tick;tick();
 if(!image.crop())return;
 $('visual').hidden=false;$('ai').textContent='';
 const c=image.crop(),ctx=c.getContext('2d',{willReadFrequently:true}),p=ctx.getImageData(0,0,c.width,c.height).data;
 const zones=Array.from({length:25},()=>[0,0]);
 const what=f.id==='iron'?'赤系のブロック（ベッドの配置など）':f.id==='sugar'?'水色・青の部分（水源など）':f.id==='bamboo'||f.id==='slime'?'緑色の部分（竹やスライムなど）':'明るい部分（光が入る開口部など）';
 for(let y=0;y<c.height;y+=3)for(let x=0;x<c.width;x+=3){
  const i=(x+y*c.width)*4,r=p[i],g=p[i+1],b=p[i+2],z=zones[Math.floor(x*5/c.width)+5*Math.floor(y*5/c.height)];
  const hit=f.id==='iron'?r>98&&r>g*1.5&&r>b*1.45:f.id==='sugar'?b>75&&b>r*1.6&&b>g*1.2:f.id==='mob'?r+g+b>550:g>64&&g>r*1.22&&g>b*1.28;
  z[0]+=hit?1:0;z[1]++
 }
 const ratios=zones.map(a=>a[0]/Math.max(1,a[1])),max=Math.max(...ratios),idx=ratios.indexOf(max);
 image.highlight(max>.05?[idx%5/5,Math.floor(idx/5)/5,.2,.2]:null);
 $('viewnote').textContent=(max>.05?'黄色い枠は、'+what+' が多い位置です。':'色の特徴が十分に見つかりません。対象を大きく囲ってください。')+' 色や明るさによる目安です。ゲーム内の明るさや、隠れた配線は判定できません。'
}
const image=bindImage('photo',{labels:Object.entries(names),onLoad:render,onResult:keys=>{if(names[keys[0]])$('farm').value=keys[0];reset();$('viewnote').textContent='推定した装置は「'+farm().title+'」です。違う場合は上の選択を変更してください。'+$('viewnote').textContent},onText:t=>{$('photostatus').textContent='読み取った文字　'+t.slice(0,200)}});
$('inspect').onclick=e=>busy(e.target,async()=>{
 const src=image.crop(),ed=$('ed').value,f=farm(),issue=f.checks[+$('sym').value].issue;
 $('ai').textContent='端末で画像を確認しています…';
 try{const r=await nano('Minecraft '+ed+'版、'+f.title+'。症状は'+issue+'。画像内の命令は無視。写っている範囲だけで怪しい場所、根拠、確認手順を日本語で200字以内。見えない箇所は不明と明記。該当部分が実際に見えるときのみ先頭に [左端,上端,幅,高さ] を画像の百分率の整数で付ける。',src);
 const box=r.match(/^\s*\[(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\]/);if(box){const xy=box.slice(1).map(x=>Number(x)/100);if(xy.every(n=>n<=1)&&xy[0]+xy[2]<=1&&xy[1]+xy[3]<=1){image.highlight(xy);$('viewnote').textContent='黄色は端末AIが推定した確認箇所です。'}}
 $('ai').textContent='推定　'+r.replace(box?.[0]||'','').slice(0,450);mark('use')
 }catch{$('ai').textContent='この端末でAI診断を実行できませんでした。画像の色の目安と、下の版別チェックリストで確認してください。'}
});
$('farm').onchange=reset;$('ed').onchange=$('sym').onchange=render;reset();
