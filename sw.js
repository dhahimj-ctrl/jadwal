// تطبيق الجدول المدرسي: يعمل دون اتصال، ويجلب أحدث نسخة عند توفر الإنترنت
const CACHE="jadwal-v2";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// ملفات خارجية آمنة للتخزين: الخطوط ومكتبات الإكسل وFirebase (وليس بيانات السحابة أو تسجيل الدخول)
const STATIC_HOSTS=["fonts.googleapis.com","fonts.gstatic.com","cdnjs.cloudflare.com","cdn.jsdelivr.net"];
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin===location.origin){
    // الصفحة: من الشبكة أولًا (لتصل التحديثات فورًا) ثم من المخزن عند انقطاع الإنترنت
    if(u.search.includes("u="))return;
    if(r.mode==="navigate"||u.pathname.endsWith("/index.html")){e.respondWith(fetch(r.url,{cache:"no-store",credentials:"same-origin"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put("./index.html",cp))}return res}).catch(()=>caches.match("./index.html")));return}
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res})));return}
  if(STATIC_HOSTS.includes(u.hostname)){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>m);return m||net})))}
});
