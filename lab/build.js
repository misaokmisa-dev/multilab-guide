import {$,options,init,save,read,shareUrl,params,packed,unpack,copy,mark} from './core.js';
import {house} from './geometry.js';
import {routes} from './paths.js';
init();
const woods={oak:['オーク','#e3b56b','#805430'],spruce:['トウヒ','#ae7442','#563828'],cherry:['サクラ','#ffcecd','#713e53'],birch:['シラカバ','#efdda4','#e0dfd2']},stones={stone_bricks:['石レンガ','#929ca6'],bricks:['レンガ','#b95b48'],deepslate_tiles:['深層岩タイル','#4e5465']};
const settings={w:['幅',[5,7,9,11,13,15,17]],d:['奥行き',[5,7,9,11,13,15,17,19]],h:['壁の高さ',[3,4,5,6]],wood:['木材',Object.entries(woods).map(([k,v])=>[k,v[0]])],stone:['床・屋根',Object.entries(stones).map(([k,v])=>[k,v[0]])],style:['屋根',[['gable','階段状の切妻'],['flat','平屋根']]]};
let defaults={w:9,d:7,h:4,wood:'oak',stone:'stone_bricks',style:'gable'},incoming=unpack(params().get('home'))||read('home',defaults);
$('work').innerHTML='<div class="pane"><h2>外観を選ぶ</h2><div class="trio">'+Object.entries(settings).map(([k,[name,rows]])=>'<label>'+name+'<select id="'+k+'">'+options(rows,incoming[k])+'</select></label>').join('')+'</div></div><div class="duo"><div class="pane"><div class="headrow"><h2>立体プレビュー</h2><button id="spin" class="quiet">90° 回転</button></div><canvas id="view" class="screen" width="760" height="690" aria-label="家の立体図"></canvas><label><input type="checkbox" id="cut">選んだ段までを表示</label></div><div class="pane"><div class="headrow"><h2 id="step"></h2><div class="line"><button class="quiet" id="prev">前の段</button><button class="quiet" id="next">次の段</button></div></div><input type="range" id="layer" min="1" max="10" value="1" aria-label="表示する段"><canvas id="plan" class="screen" width="720" height="610" aria-label="真上から見た配置図"></canvas><p id="desc"></p></div></div><div class="result"><h2>必要なブロック</h2><p class="muted">ドアは上下で1個です。色付きの記号は上の配置図と対応します。玄関は配置図の下側です。</p><div class="board" id="parts"></div><div class="line"><a class="act" id="go">手持ちを引いて原材料を計算</a><button class="quiet" id="share">設計を共有</button><button class="quiet" id="png">全段の画像を保存</button></div></div>';
let model,conf,angle=0,palette;
const tone=(s,v)=>'rgb('+s.slice(1).match(/../g).map(x=>Math.min(255,Math.round(parseInt(x,16)*v))).join(',')+')';
function draw(){
 const {w,d}=conf,L=+$('layer').value,cut=$('cut').checked,ctx=$('view').getContext('2d');
 ctx.clearRect(0,0,760,690);
 let a=(angle+.52)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
 const size=Math.min(700/(Math.abs(c)*w+Math.abs(s)*d),615/((Math.abs(s)*w+Math.abs(c)*d)*.5+model.layers*.86));
 function xy(x,y,z){x-=w/2;z-=d/2;return [380+size*(x*c-z*s),345+size*((x*s+z*c)*.5-(y-model.layers/2)*.86)]}
 const face=(points,color)=>{ctx.beginPath();for(const p of points)ctx.lineTo(...xy(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#15273845';ctx.lineWidth=.95;ctx.stroke()};
 const visible=(x,y,z)=>model.blocks.has([x,y,z].join(','))&&(!cut||y<L);
 for(const {x,y,z,type} of [...model.blocks.values()].filter(b=>!cut||b.y<L).sort((p,q)=>(p.x-q.x)*s+(p.z-q.z)*c+(p.y-q.y)*.58)){
  const fill=palette[type][1],X=x+(s>0?1:0),Z=z+(c>0?1:0);
  if(!visible(x,y+1,z))face([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]],tone(fill,1.12));
  if(!visible(x+Math.sign(s),y,z))face([[X,y,z],[X,y,z+1],[X,y+1,z+1],[X,y+1,z]],tone(fill,.75));
  if(!visible(x,y,z+Math.sign(c)))face([[x,y,Z],[x+1,y,Z],[x+1,y+1,Z],[x,y+1,Z]],fill)
 }
 grid($('plan'),L);
 $('step').textContent=L+' / '+model.layers+'段目';
 $('desc').textContent=L===1?'床を長方形に敷きます。':L===2?'正面中央にドアを設置し、四隅に柱を立てます。':L===3?'ドア上半分にはブロックを置かず、窓をはめます。':L<=conf.h+1?'柱と壁を配置。窓の位置を確認します。':'図の位置だけに屋根と妻壁を置きます。空白は空洞です。';
 $('next').disabled=L===model.layers;$('prev').disabled=L===1;save('home',{...conf,layer:L});$('share').dataset.href=shareUrl({home:packed({...conf,layer:L})})
}
function grid(el,L){
 let ctx=el.getContext('2d'),{w,d}=conf,size=Math.min(665/w,540/d);
 ctx.fillStyle='#eff5fb';ctx.fillRect(0,0,720,610);ctx.textAlign='center';ctx.textBaseline='middle';
 for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  const bx=360+(x-w/2)*size,bz=284+((d-1-z)-d/2)*size,cell=model.blocks.get([x,L-1,z].join(','));
  ctx.fillStyle=cell?palette[cell.type][1]:'#fff';ctx.fillRect(bx,bz,size-1,size-1);
  if(cell){ctx.fillStyle='#fff';ctx.font='bold '+Math.floor(size*.52)+'px sans-serif';ctx.strokeStyle='#122239';ctx.lineWidth=3;const args=[palette[cell.type][2],bx+size/2,bz+size/2];ctx.strokeText(...args);ctx.fillText(...args)}
 }
 ctx.fillStyle='#1b3f61';ctx.font='bold 23px sans-serif';ctx.fillText('玄関側　・　'+L+'段目',360,582)
}
function update(first=false){
 conf=Object.fromEntries(Object.keys(settings).map(k=>[k,['w','h','d'].includes(k)?+$(k).value:$(k).value]));
 const {w,d,h,wood,stone,style}=conf;model=house(w,d,h,wood,style,stone);
 $('layer').max=model.layers;$('layer').value=first&&Number.isInteger(incoming.layer)?incoming.layer:1;
 const [name,planks,log]=woods[wood];palette={[stone]:[...stones[stone],'床'],[wood+'_planks']:[name+'の板材',planks,'板'],[wood+'_log']:[name+'の原木',log,'柱'],[wood+'_door']:[name+'のドア','#ae5927','扉'],glass:['ガラス','#6fcde5','窓']};
 $('parts').innerHTML='<table><tr><th>記号</th><th>種類</th><th>必要数</th></tr>'+Array.from(model.counts,([k,n])=>'<tr><td><span style="border-left:14px solid '+palette[k][1]+'"> '+palette[k][2]+'</span></td><td><a href="/minecraft/strategy/items/detail/'+k+'">'+palette[k][0]+'</a></td><td>'+n+'</td></tr>').join('')+'</table>';
 $('go').href=routes.materials+'#list='+packed({t:[...model.counts],s:[],wood});draw()
}
for(const k in settings)$(k).onchange=()=>{update();mark('use')};
$('spin').onclick=()=>{angle=(angle+1)%4;draw()};$('layer').oninput=$('cut').onchange=draw;
for(const [id,n] of [['next',1],['prev',-1]])$(id).onclick=()=>{$('layer').value=+$('layer').value+n;draw()};
$('share').onclick=e=>{copy(e.target.dataset.href,e.target);mark('share')};
$('png').onclick=()=>{const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');sheet.width=1440;sheet.height=Math.ceil(model.layers/2)*610+135;ctx.fillStyle='white';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.fillStyle='#172742';ctx.font='bold 27px sans-serif';ctx.fillText('MULTI LAB GUIDE　'+conf.w+' × '+conf.d+'　建築設計図',20,45);ctx.font='22px sans-serif';ctx.fillText(Array.from(model.counts,([k,n])=>palette[k][2]+' = '+palette[k][0]+' × '+n).join('　'),20,100,1380);for(let i=0;i<model.layers;i++){grid($('plan'),i+1);ctx.drawImage($('plan'),i%2*720,135+Math.floor(i/2)*610)}draw();let a=document.createElement('a');a.download='mlabg-house.png';a.href=sheet.toDataURL();a.click()};
update(true);
