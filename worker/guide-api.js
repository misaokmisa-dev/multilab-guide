// Bounded, categorical, anonymous usage events. Do not store free text, IP or files.
const reply=(o,status=200,cache='no-store')=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','x-content-type-options':'nosniff','cache-control':cache}});
const actions=new Set(['found','different','worked','failed','miss','use','share']);
const tools=new Set(['launcher','replay','materials','afk','build','remember','party','fix','desk','quests']);
const scenes=new Set('map trees village hp pegasus shadow recipe block gears pack lights warp grave terrain food ruins zoom range ride hunger train sleep voice sort ranking'.split(' '));
export async function guideApi(request,env,url){
 if(url.pathname==='/api/guide-years'){
  const ids=url.searchParams.get('ids')||'';
  if(request.method!=='GET'||!/^\d{1,20}(,\d{1,20}){0,39}$/.test(ids))return reply({},400);
  try{const r=await fetch('https://games.roblox.com/v1/games?universeIds='+ids,{signal:AbortSignal.timeout(5500),cf:{cacheTtl:86400,cacheEverything:true}});if(!r.ok)throw Error();
   let out={};for(const d of (await r.json()).data||[]){let y=new Date(d.created).getUTCFullYear();if(y>=2000)out[d.id]=y}return reply(out,200,'public, max-age=86400')
  }catch{return reply({},503)}
 }
 if(request.method==='POST'){
  if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return reply({},403);
  const length=Number(request.headers.get('content-length'));
  if(length<=0||length>300)return reply({},413);
  let v;try{v=await request.json()}catch{return reply({},400)}
  if(!tools.has(v?.tool)||!actions.has(v?.action)||typeof v.id!=='string'||(v.id&&(!scenes.has(v.id.split('-')[0])||!/^\w{1,14}(-(java|mobile|win|ps|xbox|switch))?$/.test(v.id))))return reply({},400);
  try{if(!env.MLG_EVENTS)throw Error();
   env.MLG_EVENTS.writeDataPoint({indexes:['guide'],blobs:['guide',v.tool,v.action,v.id||'none',new Date().toISOString().slice(0,10)],doubles:[1]});return reply({ok:true})
  }catch{return reply({},503)}
 }
 if(request.method!=='GET')return reply({},405);
 try{
  const rows=await env.MLG_SQL.query({query:"SELECT blob4 AS id,SUM(_sample_interval) AS n,SUM(if(blob3 IN ('worked','found'),_sample_interval,0)) AS yes FROM events.analyticsEngine.mlg_site_events WHERE blob1='guide' AND blob2='replay' AND blob3 IN ('worked','found','failed','different') AND timestamp >= NOW() - INTERVAL '30' DAY GROUP BY id HAVING n >= 5 LIMIT 160"});
  return reply({results:(rows.data||rows.rows||[]).map(r=>({id:r.id,n:+r.n,yes:+r.yes}))},200,'public, max-age=900')
 }catch{return reply({results:[]},503)}
}
