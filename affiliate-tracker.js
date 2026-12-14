/* Cookie-free, first-party link engagement: no identity or query strings. */
(() => {
 'use strict';
 if(!/^(www\.)?mlabg\.com$/.test(location.hostname))return;
 if(location.pathname.startsWith('/admin/'))return;
 const API='/api/affiliate-event';
 const devices=location.pathname.startsWith('/devices/');
 const monitored=new WeakSet(),seen=new WeakSet();
 const detect=a=>{
   let u;try{u=new URL(a.href,location.href)}catch{return null}
   if(!/^https?:$/.test(u.protocol))return null;
   const host=u.hostname.toLowerCase();
   if(host==='www.amazon.co.jp'||host==='amazon.co.jp'||host.endsWith('.amazon.co.jp'))return 'amazon';
   if(host==='px.a8.net'||host.endsWith('.a8.net'))return 'a8';
   if(a.rel?.includes('sponsored')&&u.origin!==location.origin)return 'other';
   return null;
 };
 const label=a=>{
   // Short, stable placement and product keys, independent of translated CTA text.
   const key=a.closest('[data-device-item]')?.dataset.deviceItem;
   if(key && /^[a-zA-Z0-9-]{1,75}$/.test(key))return 'device:'+key;
   let t=(a.getAttribute('aria-label')||a.innerText||a.textContent||'affiliate-link').trim();
   return t.replace(/\s+/g,' ').slice(0,120);
 };
 const send=(event,platform,item)=>{
   try{
    const payload=JSON.stringify({event,platform,path:location.pathname,item});
    if(navigator.sendBeacon){navigator.sendBeacon(API,new Blob([payload],{type:'application/json'}));}
    else fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:payload,keepalive:true}).catch(()=>{});
   }catch(_){}
 };
 send('pageview','site','page');
 const io='IntersectionObserver'in window?new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&(!devices||e.intersectionRatio>=0.5)&&!seen.has(e.target)){
     seen.add(e.target);
     send('impression',detect(e.target)||'other',label(e.target));
     io.unobserve(e.target);
   }
 },{threshold:0.5}):null;
 const add=()=>{
  document.querySelectorAll('a[href]').forEach(a=>{
   if(monitored.has(a))return;
   const platform=detect(a);
   if(!platform)return;
   monitored.add(a);
   if(io)io.observe(a);
   a.addEventListener('click',()=>{
     const item=label(a);
     send('click',platform,item);
     // A separate GA4 event allows daily link-click comparisons even if
     // Cloudflare's private affiliate-summary token has not been configured.
     // No URL query, visitor ID, or personal information is transmitted.
     if(typeof window.gtag==='function'){
       window.gtag('event','mlg_affiliate_click',{
         link_platform:platform,
         page_path:location.pathname,
         link_label:item
       });
     }
   },{capture:true});
  });
 };
 // Track only explicitly marked, contextual guide-to-comparison CTAs.
 // This is an internal navigation event, not an affiliate conversion or an ad impression.
 const trackedFunnel=new WeakSet();
 // Count a guide CTA only after at least half of it becomes visible.
 // These are internal link views, not paid-ad impressions or unique visitors.
 const funnelSeen=new WeakSet();
 const funnelObserver='IntersectionObserver'in window?new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting||(devices&&entry.intersectionRatio<0.5)||funnelSeen.has(entry.target))continue;
   const a=entry.target,key=a.dataset.mlgFunnel;
   if(!/^[a-z0-9-]{1,60}$/.test(key||''))continue;
   funnelSeen.add(a);
   send('impression','site','funnel:'+key);
   if(typeof window.gtag==='function')window.gtag('event','mlg_funnel_view',{
    funnel_name:key,page_path:location.pathname
   });
   funnelObserver.unobserve(a);
  }
 },{threshold:0.5}):null;
 const addFunnel=()=>{
  document.querySelectorAll('a[data-mlg-funnel]').forEach(a=>{
   if(trackedFunnel.has(a))return;
   const key=a.dataset.mlgFunnel;
   if(!/^[a-z0-9-]{1,60}$/.test(key||''))return;
   let target;try{target=new URL(a.href,location.href)}catch{return}
   if(target.origin!==location.origin)return;
   trackedFunnel.add(a);
   if(funnelObserver)funnelObserver.observe(a);
   a.addEventListener('click',()=>{
    send('click','site','funnel:'+key);
    if(typeof window.gtag==='function')window.gtag('event','mlg_funnel_click',{
     funnel_name:key,page_path:location.pathname
    });
   },{capture:true});
  });
 };
 const originalAdd=add;
 const addAll=()=>{originalAdd();addFunnel()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addAll,{once:true});else addAll();
 if('MutationObserver'in window){
   const ob=new MutationObserver(()=>{if(document.readyState==='loading')return;addAll()});
   ob.observe(document.documentElement,{subtree:true,childList:true});
 }
})();

/* Google Analytics 4 pageview measurement. */
(() => {
 'use strict';
 if(!/^(www\.)?mlabg\.com$/.test(location.hostname))return;
 const id='G-XHNKY16YHE';
 if(location.pathname.startsWith('/admin/')||window.__mlgGa4Installed)return;
 window.__mlgGa4Installed=true;
 window.dataLayer=window.dataLayer||[];
 window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
 window.gtag('js',new Date());
 window.gtag('config',id,{page_location:location.origin+location.pathname});
 const s=document.createElement('script');
 s.async=true;
 s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
 document.head.appendChild(s);
})();
