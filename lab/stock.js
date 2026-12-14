import {norm} from './core.js';
export function registry(src=globalThis){
 const data=[...src.MLG_ITEMS.items,...(src.MLG_ITEM_ADDITIONS?.items||[])],recipes={...src.MLG_RECIPES,...src.MLG_RECIPES_2026};
 const ids=new Map(),all=new Map(),names=new Map();
 for(const [id,key,name,en,cat,stack] of data){
  const row={id,key,name,en,stack:stack||64};ids.set(id,row);all.set(key,row);
  for(const n of [key,name,en])if(n)names.set(norm(n),row)
 }
 const lookup=s=>names.get(norm(s.replace(/^minecraft:/i,'')));
 function parse(text){
  const lines=[],errors=[];
  for(let raw of text.normalize('NFKC').split(/[\n、;；|]+/)){
   raw=raw.trim().replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/個$|本$|枚$|つ$/,'').trim();
   if(!raw)continue;
   let m=raw.match(/^(.+?)\s*[:xX×*＝=]?\s*(\d+)\s*$/);
   if(!m){const r=raw.match(/^(\d+)\s*(?:個の|x|×|\*)?\s*(.+)$/);if(r)m=[raw,r[2],r[1]]}
   const item=m&&lookup(m[1].replace(/^[・\-•]+/,'').trim());
   if(!item||+m[2]>99999||+m[2]<=0||/[.\-]\s*\d+$/.test(raw)){errors.push(raw);continue}
   lines.push([item.key,+m[2]])
  }
  return {lines,errors}
 }
 function plan(target,stock,wood='oak'){
  const available=new Map(stock),raw=new Map(),steps=new Map();
  const add=(map,k,n)=>map.set(k,(map.get(k)||0)+n);
  const base=/^(?:(iron|gold|copper|netherite)_ingot|coal|charcoal|redstone|lapis_lazuli|diamond|emerald|wheat|bone|slime_ball|melon_slice|dried_kelp|nether_wart|raw_.*|amethyst_shard|quartz|bamboo|honeycomb|leather|snowball|clay_ball|string|flint|glowstone_dust|gunpowder|paper_base|sandstone_base)$/;
  function need(k,qty,path){
   const use=Math.min(qty,available.get(k)||0);if(use){available.set(k,available.get(k)-use);qty-=use}
   if(qty<=0)return;
   const item=all.get(k),list=recipes[item?.id]||[];
   const choices=list.map(r=>({out:r.c||1,parts:(r.i||r.s?.flat()||[]).filter(v=>v!=null).map(x=>ids.get(x)?.key)})).filter(r=>r.parts.length&&r.parts.every(Boolean));
   const recipe=choices.find(r=>r.parts.includes(wood+'_planks'))||choices.find(r=>r.parts.includes('oak_planks'))||choices[0];
   if(!recipe||base.test(k)||path.includes(k)||path.length>12||recipe.parts.includes(k)){add(raw,k,qty);return}
   const batches=Math.ceil(qty/recipe.out),amount=recipe.out*batches,group=new Map();
   for(const part of recipe.parts)add(group,part,batches);
   for(const [part,n] of group)need(part,n,path.concat(k));
   add(available,k,amount-qty);add(steps,k,batches)
  }
  const remains=[];
  for(const [k,n] of target){
   const used=Math.min(n,available.get(k)||0);available.set(k,(available.get(k)||0)-used);
   if(used<n)remains.push([k,n-used])
  }
  for(const [k,n] of remains)need(k,n,[]);
  return {raw,steps,available}
 }
 return {all,lookup,plan,parse}
}

