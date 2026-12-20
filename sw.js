const CACHE='bitemate-v86';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','startup-1206x2622.png','photos/p1.webp','photos/p2.webp','photos/p3.webp','photos/p4.webp','photos/p5.webp','photos/p6.webp','photos/p7.webp','photos/p8.webp','photos/p9.webp','photos/p10.webp','photos/p11.webp','vendor/gsap.min.js','vendor/SplitText.min.js','vendor/CustomEase.min.js','vendor/Flip.min.js','art/splash/craft.webp','art/chef/card-idle.mp4','art/chef/card-wave.mp4','art/chef/card-laugh.mp4','art/chef/card-think.mp4','art/chef/card-wink.mp4','art/chef/card-cheer.mp4','art/chef/card-talk.mp4','art/chef/card-tickle.mp4','art/chef/full-greet.mp4','art/chef/full-celebrate.mp4','art/chef/card-poster.webp','art/chef/full-poster.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(/\.(mp4|webm)$/.test(new URL(e.request.url).pathname)){e.respondWith(media(e.request));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>hit||caches.match('index.html'));
    return hit||net;
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){c.navigate&&c.navigate('./#stock');return c.focus()}}
    return self.clients.openWindow('./#stock');
  }));
});

/* v85: video needs byte-range replies (Safari asks for ranges and refuses a plain 200), and no background re-download */
async function media(req){
  const hit=await caches.match(req,{ignoreSearch:true});
  if(!hit)return fetch(req);
  const range=req.headers.get('range');if(!range)return hit;
  const buf=await hit.arrayBuffer(),size=buf.byteLength,m=/bytes=(\d*)-(\d*)/.exec(range);
  let s=m&&m[1]!==''?+m[1]:NaN,en=m&&m[2]!==''?+m[2]:NaN;
  if(isNaN(s)){if(isNaN(en))return hit;s=Math.max(0,size-en);en=size-1}else if(isNaN(en)||en>=size)en=size-1;
  if(s>en||s>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(buf.slice(s,en+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Range':'bytes '+s+'-'+en+'/'+size,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}});
}
