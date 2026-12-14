// A bounded reader for the player's Inventory list only. No coordinates, identifiers or files are persisted.
export function inventory(buffer){
 const view=new DataView(buffer);let at=0,budget=300000;
 const take=n=>{if(!Number.isInteger(n)||n<0||at+n>view.byteLength)throw Error('範囲外');const p=at;at+=n;return p};
 const byte=()=>view.getUint8(take(1)),integer=()=>view.getInt32(take(4));
 const decoder=new TextDecoder();
 const name=()=>{const n=view.getUint16(take(2));return decoder.decode(new Uint8Array(buffer,take(n),n))};
 const items=[];
 function tag(t,depth,kind=''){
  if(depth>48||--budget<0)throw Error('長すぎます');
  switch(t){
   case 1:return byte();
   case 2:return view.getInt16(take(2));
   case 3:return integer();
   case 4:case 6:take(8);return;
   case 5:take(4);return;
   case 7:case 11:case 12:take(integer()*({7:1,11:4,12:8}[t]));return;
   case 8:return name();
   case 9:{const type=byte(),len=integer();if(len<0||len>budget)throw Error();
    for(let i=0;i<len;i++)tag(type,depth+1,kind==='Inventory'?'slot':'');return}
   case 10:{let id,n;
    while(true){const type=byte();if(!type)break;const k=name(),v=tag(type,depth+1,k);
      if(k==='id')id=v;if(k==='count'||k==='Count')n=v}
    if(kind==='slot'&&typeof id==='string'&&id.startsWith('minecraft:')&&Number.isInteger(n)&&n>0)items.push([id.slice(10),n]);return}
   default:throw Error('形式が未対応です')
  }
 }
 if(byte()!==10)throw Error('NBTを確認してください');name();tag(10,0);return items
}
export async function parseWorld(file,keys){
 if(!file.size||file.size>12*1024*1024)throw Error('12 MB以下を選んでください。');
 if(file.name.toLowerCase().endsWith('.dat')){
  let data=await file.arrayBuffer();
  if(new Uint8Array(data)[0]===31){
   const reader=file.stream().pipeThrough(new DecompressionStream('gzip')).getReader(),parts=[];let size=0;
   for(;;){let {value,done}=await reader.read();if(done)break;size+=value.length;if(size>16*1024*1024){await reader.cancel();throw Error('展開サイズが大きすぎます')}parts.push(value)}
   data=await new Blob(parts).arrayBuffer()
  }
  const rows=inventory(data).filter(([k])=>keys.has(k));if(!rows.length)throw Error('対応する持ち物がありません。');return {items:rows}
 }
 const json=JSON.parse(await file.text());
 if(json?.stats&&typeof json.stats==='object'&&Object.keys(json.stats).some(k=>k.startsWith('minecraft:'))){
  const get=k=>json.stats['minecraft:'+k]||{},names=k=>Object.entries(get(k)).filter(([k,v])=>k.startsWith('minecraft:')&&keys.has(k.slice(10))&&+v>0).map(([k])=>k.slice(10));
  return {seen:[...new Set(['picked_up','crafted','mined','used'].flatMap(names))],picked:names('picked_up'),hours:Math.floor(Math.max(0,Number(get('custom')['minecraft:play_time'])||0)/7200)/10}
 }
 const adv=Object.entries(json||{}).filter(([k,v])=>/^minecraft:(story|adventure|nether|end|husbandry)\//.test(k)&&typeof v?.done==='boolean');
 if(!adv.length)throw Error('統計または進捗のJSONを選択してください。');
 const biomes=Object.keys(json['minecraft:adventure/adventuring_time']?.criteria||{}).filter(k=>/^minecraft:[a-z_]+$/.test(k)).map(k=>k.slice(10));
 return {achieved:adv.filter(([,v])=>v.done).map(([k])=>k.slice(10)),biomes}
}
