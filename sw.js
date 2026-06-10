// sw.js — Service Worker (PWA Offline Support)
const CACHE_NAME  = "ica-portal-v2";
const STATIC_URLS = ["/","/index.html","/css/style.css","/js/app.js","/js/ui.js","/js/lib/firebase.js","/js/lib/db.js","/js/views/views.js","/manifest.json"];

self.addEventListener("install",  e => { e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(STATIC_URLS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.hostname.includes("firebaseio.com")||url.hostname.includes("googleapis.com")||url.hostname.includes("anthropic.com")||url.hostname.includes("gstatic.com")) {
    e.respondWith(fetch(e.request).catch(()=>new Response("",{status:503}))); return;
  }
  e.respondWith(caches.match(e.request).then(cached=>{
    if (cached) return cached;
    return fetch(e.request).then(res=>{ if(e.request.method==="GET"&&res.status===200){const cl=res.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,cl));} return res; })
    .catch(()=>e.request.destination==="document"?caches.match("/index.html"):new Response("",{status:503}));
  }));
});
self.addEventListener("message", e=>{ if(e.data==="skipWaiting") self.skipWaiting(); });
