const files=["./index-id.html","./kalender.html","./kalender-en.html","./kalender-vi.html","./potongan.html", "./index.html", "./target-vi.html", "./index-vi.html", "./biaya-hidup-jepang.html", "./privasi-en.html", "./target.html", "./gaji-vi.html", "./gaji-en.html", "./biaya-hidup-jepang-vi.html", "./privasi.html", "./statistik.js", "./tentang-vi.html", "./privasi-vi.html", "./potongan-en.html", "./512.png", "./gaji.html", "./favicon.svg", "./tentang-en.html", "./biaya-hidup-jepang-en.html", "./index-en.html", "./potongan-vi.html", "./target-en.html", "./tentang.html", "./osaka.html", "./manifest.webmanifest", "./192.png", "./180.png"]
const key='japanlife-v3-51'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ns=>Promise.all(ns.filter(n=>n.startsWith('japanlife-')&&n!==key).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 const f='.'+(u.pathname==='/'?'/index.html':u.pathname)
 if(files.includes(f))e.respondWith(caches.open(key).then(c=>c.match(f)).then(r=>r||fetch(e.request)))
})
