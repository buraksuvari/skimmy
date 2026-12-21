const V='skimmy-v1.1.1';
const ASSETS=["./", "./index.html", "./manifest.webmanifest", "./apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./fonts/anton-latin-400-normal.woff2", "./fonts/anton-latin-ext-400-normal.woff2", "./fonts/rubik-latin-500-normal.woff2", "./fonts/rubik-latin-700-normal.woff2", "./fonts/rubik-latin-800-normal.woff2", "./fonts/rubik-latin-ext-500-normal.woff2", "./fonts/rubik-latin-ext-700-normal.woff2", "./fonts/rubik-latin-ext-800-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    // Always try the network first so testers get new versions; fall back to the saved copy offline.
    e.respondWith(Promise.race([fetch(r.url,{cache:'no-cache',credentials:'same-origin'}),new Promise((_,no)=>setTimeout(no,3500))])
      .then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp));return res})
      .catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
});
