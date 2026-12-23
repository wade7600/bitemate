const CACHE='bitemate-v90';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','startup-1206x2622.png','photos/p1.webp','photos/p2.webp','photos/p3.webp','photos/p4.webp','photos/p5.webp','photos/p6.webp','photos/p7.webp','photos/p8.webp','photos/p9.webp','photos/p10.webp','photos/p11.webp','vendor/gsap.min.js','vendor/SplitText.min.js','vendor/CustomEase.min.js','vendor/Flip.min.js','art/splash/craft.webp','art/chef/card-idle.mp4','art/chef/card-wave.mp4','art/chef/card-laugh.mp4','art/chef/card-think.mp4','art/chef/card-wink.mp4','art/chef/card-cheer.mp4','art/chef/card-talk.mp4','art/chef/card-tickle.mp4','art/chef/full-greet.mp4','art/chef/full-celebrate.mp4','art/chef/card-poster.webp','art/chef/full-poster.webp','art/icons/assorted.webp','art/icons/bag.webp','art/icons/basket.webp','art/icons/bell.webp','art/icons/bowlpack.webp','art/icons/box.webp','art/icons/bread.webp','art/icons/carrot.webp','art/icons/chicken.webp','art/icons/cloche.webp','art/icons/coins.webp','art/icons/cubes.webp','art/icons/cucumber.webp','art/icons/cup.webp','art/icons/cupcake.webp','art/icons/dots.webp','art/icons/egg.webp','art/icons/fish.webp','art/icons/flame.webp','art/icons/flour.webp','art/icons/foil.webp','art/icons/friedrice.webp','art/icons/garlic.webp','art/icons/greens.webp','art/icons/grilled.webp','art/icons/house.webp','art/icons/jar.webp','art/icons/jollof.webp','art/icons/meat.webp','art/icons/milk.webp','art/icons/oil.webp','art/icons/onion.webp','art/icons/pasta.webp','art/icons/pepper.webp','art/icons/plantain.webp','art/icons/rice.webp','art/icons/sack.webp','art/icons/saladpic.webp','art/icons/salt.webp','art/icons/sausage.webp','art/icons/sparkle.webp','art/icons/sugar.webp','art/icons/tin.webp','art/icons/waakye.webp','art/icons/banku.webp','art/icons/fufu.webp','art/icons/kenkey.webp','art/icons/redred.webp','art/icons/kelewele.webp','art/icons/kontomire.webp','art/icons/beans.webp','art/icons/tomato.webp','art/icons/utensils.webp','art/icons/van.webp','art/icons/wrench.webp','art/icons/yam.webp','art/empty/customers.webp','art/empty/done.webp','art/empty/money.webp','art/empty/orders.webp','art/empty/recipes.webp','art/empty/stock.webp','art/avatars/m1.webp','art/avatars/m2.webp','art/avatars/m3.webp','art/avatars/m4.webp','art/avatars/m5.webp','art/avatars/m6.webp','art/avatars/m7.webp','art/avatars/m8.webp','art/avatars/m9.webp','art/avatars/m10.webp','art/avatars/m11.webp','art/avatars/m12.webp','art/avatars/m13.webp','art/avatars/m14.webp','art/avatars/m15.webp','art/avatars/m16.webp','art/avatars/m17.webp','art/avatars/m18.webp','art/avatars/m19.webp','art/avatars/m20.webp','art/avatars/f1.webp','art/avatars/f2.webp','art/avatars/f3.webp','art/avatars/f4.webp','art/avatars/f5.webp','art/avatars/f6.webp','art/avatars/f7.webp','art/avatars/f8.webp','art/avatars/f9.webp','art/avatars/f10.webp','art/avatars/f11.webp','art/avatars/f12.webp','art/avatars/f13.webp','art/avatars/f14.webp','art/avatars/f15.webp','art/avatars/f16.webp','art/avatars/f17.webp','art/avatars/f18.webp','art/avatars/f19.webp','art/avatars/f20.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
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
