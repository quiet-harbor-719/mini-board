/* Keeps a copy of the board so the display still starts when the internet is down.
   Only the board itself is served from cache; other pages (e.g. snd.html) load normally. */
const C='mini-board-2',PAGE='./';
const isBoard=u=>{const p=new URL(u).pathname;return p.endsWith('/')||p.endsWith('/index.html')};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(PAGE,{cache:'reload'}))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate'||!isBoard(e.request.url))return;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(PAGE);
    const net=fetch(PAGE,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(PAGE,r.clone());else if(old)return old.clone();return r});
    e.waitUntil(net.catch(()=>{}));
    if(!old)return net;
    return Promise.race([net,new Promise(r=>setTimeout(()=>r(old.clone()),5000))]).catch(()=>old.clone())})())});
