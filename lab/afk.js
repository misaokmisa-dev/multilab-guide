import {$,esc,init,options,num,save,read,params,packed,unpack,shareUrl,copy,mark} from './core.js';
import {overlap} from './geometry.js';
init();
const presets=[['spawn','スポナー（半径16）',0,16],['java','Java版・自然湧き',24,128],['b4','統合版・距離4',24,44],['b6','統合版・距離6以上',24,128],['custom','任意の距離',0,64]];
const example={y:64,p:[{x:0,y:64,z:0,min:24,max:44,t:'b4'},{x:60,y:64,z:0,min:24,max:44,t:'b4'}]};
function valid(p){return p&&['x','y','z','min','max'].every(k=>Number.isInteger(p[k])&&Math.abs(p[k])<=30000000)&&p.max<=192&&p.min>=0&&p.min<p.max&&presets.some(x=>x[0]===p.t)}
const from=unpack(params().get('map'))||read('afk',example);
let places=Array.isArray(from.p)&&from.p.length>0&&from.p.length<=10&&from.p.every(valid)?from.p:example.p,chosen=null;
$('work').innerHTML='<div class="pane"><div class="headrow"><h2>稼働させたい場所</h2><button class="quiet" id="demo">記入例に戻す</button></div><p class="hint">初回は2台の記入例です。装置ごとの代表点をブロック単位で入力。広い湧き層は四隅と最も近い点も登録してください。</p><div id="points"></div><div class="line"><button id="add">地点を追加</button><label>待機場所の高さ Y<input id="height" type="number" value="64" min="-2048" max="2048"></label><button class="quiet" id="auto">周囲の高さも探す</button></div></div><div class="result"><div id="result" aria-live="polite"></div><canvas id="map" class="screen" width="900" height="540" aria-label="緑色がすべての距離条件を満たす範囲"></canvas><p class="hint">緑は距離条件を満たす待機点、青い数字は登録地点、橙は候補です。地図をタップして距離を確認できます。上が北（−Z）です。</p><div id="info"></div><div class="line"><button id="share">地図のリンクをコピー</button><button id="coords" class="quiet">座標をコピー</button></div></div>';
if(Number.isInteger(from.y)&&Math.abs(from.y)<=2048)$('height').value=from.y;
function fields(){
 $('points').innerHTML=places.map((p,i)=>'<div class="line"><label class="grow">地点 '+(i+1)+'<select data-i="'+i+'" data-k="t">'+options(presets,p.t)+'</select></label>'+['x','y','z','min','max'].map((k,j)=>'<label style="flex:1 1 76px">'+['X','Y','Z','除外半径','外半径'][j]+'<input type="number" data-i="'+i+'" data-k="'+k+'" value="'+p[k]+'" '+(j>=3&&p.t!=='custom'?'readonly':'')+'></label>').join('')+'<button class="quiet" data-del="'+i+'" '+(places.length<=1?'disabled':'')+'>削除</button></div>').join('');
 $('add').disabled=places.length>=10;render()
}
function render(){
 const y=+$('height').value,canvas=$('map'),c=canvas.getContext('2d');
 const ok=places.length>0&&places.every(valid)&&Number.isInteger(y)&&Math.abs(y)<=2048&&$('height').value!=='';
 $('auto').disabled=$('share').disabled=!ok;canvas.hidden=!ok;
 if(!ok){$('result').textContent='座標は整数、半径は0〜192で外半径を大きく、待機Yは−2048〜2048にしてください。';$('info').textContent='';$('coords').disabled=true;return}
 save('afk',{y,p:places});const {valid:points,best}=overlap(places,y);
 const xmin=Math.min(...places.map(p=>p.x-p.max)),xmax=Math.max(...places.map(p=>p.x+p.max)),zmin=Math.min(...places.map(p=>p.z-p.max)),zmax=Math.max(...places.map(p=>p.z+p.max));
 const scale=Math.min(824/(xmax-xmin),456/(zmax-zmin)),mx=(xmin+xmax)/2,mz=(zmin+zmax)/2,X=x=>450+(x-mx)*scale,Z=z=>270+(z-mz)*scale;
 c.fillStyle='#ebf1f8';c.fillRect(0,0,900,540);c.fillStyle='#3db691';
 for(const [x,z] of points)c.fillRect(X(x)-scale/2,Z(z)-scale/2,scale+.3,scale+.3);
 function circle(x,z,r,fill,color){c.beginPath();c.arc(X(x),Z(z),r,0,Math.PI*2);c[fill?'fillStyle':'strokeStyle']=color;fill?c.fill():c.stroke()}
 places.forEach((p,i)=>{
  c.lineWidth=2;for(const r of [p.min,p.max])if(r&&r>=Math.abs(y-p.y))circle(p.x,p.z,scale*Math.sqrt(r*r-(p.y-y)**2),false,r===p.min?'#a96852':'#3972bc');
  circle(p.x,p.z,15,true,'#1d488b');c.fillStyle='white';c.font='bold 20px sans-serif';c.textAlign='center';c.fillText(i+1,X(p.x),Z(p.z)+7)
 });
 const a=chosen||best;
 $('result').innerHTML='<h2>'+(best?'候補 '+num(points.length)+'地点　おすすめ '+[best.x,y,best.z].join(' / '):'この高さでは条件が重なりません')+'</h2><p>'+(best?'各境界までの最小の余裕は約'+best.slack.toFixed(1)+'ブロックです。':'Yや装置の位置を変えて再計算してください。')+'</p>';
 $('info').textContent='';$('coords').disabled=!a;
 if(a){circle(a.x,a.z,10,true,'#fc861d');circle(a.x,a.z,10,false,'#713500');
  $('info').innerHTML='<strong>選択地点　'+[a.x,y,a.z].join(' / ')+'</strong><div class="line">'+places.map((p,i)=>{let d=Math.hypot(p.x-a.x,p.y-y,p.z-a.z),v=(!p.min||d>p.min)&&d<=p.max;return '<span class="'+(v?'ok':'warn')+'">'+(i+1)+'　'+d.toFixed(1)+' '+(v?'範囲内':'範囲外')+'</span>'}).join('')+'</div>';
  $('coords').onclick=e=>copy([a.x,y,a.z].join(' '),e.target)
 }
 canvas.onclick=e=>{const b=canvas.getBoundingClientRect();chosen={x:Math.round(mx+((e.clientX-b.left)*900/b.width-450)/scale),z:Math.round(mz+((e.clientY-b.top)*540/b.height-270)/scale)};render()}
}
$('points').onchange=e=>{const {i,k}=e.target.dataset,p=places[i];if(!p)return;
 chosen=null;if(k==='t'){const a=presets.find(x=>x[0]===e.target.value);Object.assign(p,{t:a[0],min:a[2],max:a[3]});fields()}else{p[k]=e.target.value===''?NaN:+e.target.value;render()}mark('use')};
$('points').onclick=e=>{if(e.target.dataset.del!=null){places.splice(+e.target.dataset.del,1);chosen=null;fields()}};
$('height').onchange=()=>{chosen=null;render()};$('add').onclick=()=>{places.push({...places.at(-1),x:places.at(-1).x+16});chosen=null;fields()};
$('demo').onclick=()=>{places=structuredClone(example.p);$('height').value=64;chosen=null;fields()};
$('share').onclick=e=>{copy(shareUrl({map:packed({p:places,y:+$('height').value})}),e.target);mark('share')};
$('auto').onclick=()=>{const y=+$('height').value;for(let d=0;d<=192;d++)for(const v of [y+d,y-d])if(Math.abs(v)<=2048&&overlap(places,v).best){$('height').value=v;chosen=null;render();return}$('result').textContent='上下192ブロックに重なる高さがありません。地点と距離条件を確認してください。'};
places=structuredClone(places);fields();
