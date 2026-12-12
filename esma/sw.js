const C='esma-v2-3';
const SHELL=['./','index.html','app.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','esma-99-isim.pdf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Önce ağ (güncel sürüm hemen gelsin), ağ yoksa veya 4 sn içinde cevap gelmezse önbellek (çevrimdışı çalışsın)
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const fromCache=()=>cache.match(r,{ignoreSearch:true}).then(h=>h||cache.match('index.html'));
    try{
      const res=await Promise.race([fetch(r),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),4000))]);
      if(res&&res.ok){cache.put(r,res.clone())}
      return res;
    }catch(err){return fromCache()}
  })());
});
