const files=["./shifts.js","./commute.js","./account.js","./firebase-config.js","./index-ne.html","./calc-ne.html","./kalender-ne.html","./index-my.html","./calc-my.html","./kalender-my.html","./index-pt-BR.html","./calc-pt-BR.html","./kalender-pt-BR.html","./push-config.js","./index-ja.html","./calc-ja.html","./kalender-ja.html","./index-fil.html","./calc-fil.html","./kalender-fil.html","./index-zh.html","./calc-zh.html","./kalender-zh.html","./calc-id.html","./calc-en.html","./calc-vi.html",'./demo.html',"./index-id.html","./kalender.html","./kalender-en.html","./kalender-vi.html","./potongan.html", "./index.html", "./target-vi.html", "./index-vi.html", "./biaya-hidup-jepang.html", "./privasi-en.html", "./target.html", "./gaji-vi.html", "./gaji-en.html", "./biaya-hidup-jepang-vi.html", "./privasi.html", "./statistik.js", "./tentang-vi.html", "./privasi-vi.html", "./potongan-en.html", "./512.png", "./gaji.html", "./favicon.svg", "./tentang-en.html", "./biaya-hidup-jepang-en.html", "./index-en.html", "./potongan-vi.html", "./target-en.html", "./tentang.html", "./osaka.html", "./manifest.webmanifest", "./192.png", "./180.png"]
const key='japanlife-v4-beta7.7'
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.location.href),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ns=>Promise.all(ns.filter(n=>n.startsWith('japanlife-')&&n!==key).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 const f='.'+(u.pathname==='/'?'/index.html':u.pathname)
 if(files.includes(f))e.respondWith(caches.open(key).then(c=>c.match(f)).then(r=>r||fetch(e.request)))
})

self.addEventListener('push',e=>{
 const x=e.data.json()
 e.waitUntil(self.registration.showNotification('JapanLife Tools',{body:x.text,icon:'./192.png',tag:x.tag,data:x.lang}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 const lang=e.notification.data
 e.waitUntil(self.clients.openWindow('./index'+(['vi','id','ja','fil','zh','ne','my','pt-BR'].includes(lang)?'-'+lang:'')+'.html'))
})
