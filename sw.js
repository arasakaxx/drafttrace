
const prefix='drafttrace:'+self.registration.scope+':'
const name=prefix+'e5375f1430d39f111fd5eb4b8f44576098f27e32bf2427eeb57874c8549db123'
const paths=["app.js","core.js","guide.js","illustration.svg","index.html","mark.svg","paper.css","metrics.js","samples.js"]
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(paths)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(!url.href.startsWith(self.registration.scope))return
 const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 e.respondWith(caches.open(name).then(c=>c.match(path)).then(r=>r||new Response('',{status:404})))
}
