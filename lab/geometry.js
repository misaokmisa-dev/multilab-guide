export function house(width,depth,height,wood='oak',style='gable',stone='stone_bricks'){
 const blocks=new Map(),counts=new Map();
 const put=(x,y,z,type)=>blocks.set(x+','+y+','+z,{x,y,z,type});
 const cx=(width-1)/2,cz=(depth-1)/2;
 for(let x=0;x<width;x++)for(let z=0;z<depth;z++){
  put(x,0,z,stone);
  const end=x===0||x===width-1,side=z===0||z===depth-1;
  if(!end&&!side)continue;
  for(let y=1;y<=height;y++){
   if(z===0&&x===cx&&y<=2){put(x,y,z,wood+'_door');continue}
   const pane=(y===2||height>=4&&y===3)&&(end?Math.abs(z-cz)<=1:Math.abs(x-cx)===1);
   put(x,y,z,end&&side?wood+'_log':pane?'glass':wood+'_planks')
  }
 }
 const peak=style==='flat'?0:cx;
 for(let layer=0;layer<=peak;layer++){
  const inset=layer;
  for(let x=inset;x<width-inset;x++)for(let z=0;z<depth;z++){
   const ridge=x===inset||x===width-1-inset;
   if(style==='flat'||ridge)put(x,height+1+layer,z,stone);
   else if(z===0||z===depth-1)put(x,height+1+layer,z,wood+'_planks')
  }
 }
 for(const b of blocks.values()){if(b.type.endsWith('_door')&&b.y===2)continue;counts.set(b.type,1+(counts.get(b.type)||0))}
 return {blocks,counts,layers:height+2+peak}
}
// At a fixed Y, find the intersection of permitted spherical shells.
// Only integer positions inside all outer bounding boxes are enumerated.
export function overlap(places,y){
 if(!places.length||places.some(p=>Math.abs(y-p.y)>p.max))return {valid:[],best:null};
 const limits=places.map(p=>({...p,rr:p.max**2-(y-p.y)**2}));
 const bounds=(key,fn,sign)=>fn(...limits.map(p=>p[key]+sign*Math.floor(Math.sqrt(Math.max(0,p.rr)))));
 const x0=bounds('x',Math.max,-1),x1=bounds('x',Math.min,1),z0=bounds('z',Math.max,-1),z1=bounds('z',Math.min,1);
 const valid=[];let best=null;
 for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
  let slack=Infinity;
  for(const p of places){
   let d=Math.hypot(x-p.x,y-p.y,z-p.z);
   if(d>p.max||(p.min>0&&d<=p.min)){slack=-1;break}
   slack=Math.min(slack,p.max-d,p.min>0?d-p.min:Infinity)
  }
  if(slack<0)continue;
  valid.push([x,z]);if(!best||slack>best.slack)best={x,y,z,slack}
 }
 return {best,valid}
}
