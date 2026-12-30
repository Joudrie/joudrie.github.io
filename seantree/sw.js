// Opens the page from the saved copy right away, then updates that copy in the background.
const C='seantree-1',F=['./','rubik.woff2','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('seantree-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),nav=e.request.mode==='navigate';
 if(e.request.method!=='GET'||u.origin!==location.origin||!nav&&!/rubik\.woff2$|icon-180\.png$/.test(u.pathname))return;
 const key=nav?'./':e.request;
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(key),net=fetch(nav?new Request('./',{cache:'no-cache'}):e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
