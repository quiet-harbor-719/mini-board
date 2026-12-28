/* Keeps a copy of the page so the display still starts when the internet is down. */
const C='mini-board-1',PAGE='./';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(PAGE,{cache:'reload'}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(PAGE);
    const net=fetch(PAGE,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(PAGE,r.clone());else if(old)return old.clone();return r});
    e.waitUntil(net.catch(()=>{}));
    if(!old)return net;
    return Promise.race([net,new Promise(r=>setTimeout(()=>r(old.clone()),5000))]).catch(()=>old.clone())})())});
