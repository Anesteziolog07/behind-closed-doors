const CACHE_PREFIX = 'behind-closed-doors-';
const CACHE = CACHE_PREFIX + '565f6d654a96';
const shell = ["./", "index.html", "app.js", "manifest.webmanifest", "lighthouse.html", "greenhouse.html", "kitchen.html", "rail.html", "studio.html", "observatory.html", "printshop.html", "archive.html", "assets/style.css", "assets/menu.css", "assets/menu.js", "assets/three.min.js", "assets/GLTFLoader.js", "assets/onest.woff2", "assets/LICENSE-Onest.txt", "assets/backdrop-coast.jpg", "assets/cover-lighthouse.jpg", "assets/backdrop-winter.jpg", "assets/cover-greenhouse.jpg", "assets/winter-window-village.jpg", "assets/view-kitchen.jpg", "assets/cover-kitchen.jpg", "assets/view-rail.jpg", "assets/cover-rail.jpg", "assets/view-studio.jpg", "assets/cover-studio.jpg", "assets/view-observatory.jpg", "assets/cover-observatory.jpg", "assets/view-printshop.jpg", "assets/cover-printshop.jpg", "assets/view-archive.jpg", "assets/chapters.js", "assets/greenhouse.js", "assets/lighthouse.js", "assets/campaign.js", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/sounds/tap-a.wav", "assets/sounds/tap-b.wav", "assets/sounds/switch.wav", "assets/sounds/drawer.wav", "assets/sounds/drawer-close.wav", "assets/sounds/door.wav", "assets/sounds/door-close.wav", "assets/sounds/radio.wav", "assets/sounds/bell.wav", "assets/sounds/purr.wav", "assets/sounds/pages.wav", "assets/sounds/hanger.wav", "assets/sounds/cloth.wav", "assets/sounds/air-ru.mp3", "assets/sounds/air-ru-lit.mp3", "assets/sounds/air-en.mp3", "assets/sounds/air-en-lit.mp3", "assets/sounds/air-de.mp3", "assets/sounds/air-de-lit.mp3", "assets/sounds/air-es.mp3", "assets/sounds/air-es-lit.mp3", "assets/sounds/air-fr.mp3", "assets/sounds/air-fr-lit.mp3"];
const assets = new Set(["./", "index.html", "app.js", "manifest.webmanifest", "lighthouse.html", "greenhouse.html", "kitchen.html", "rail.html", "studio.html", "observatory.html", "printshop.html", "archive.html", "assets/style.css", "assets/menu.css", "assets/menu.js", "assets/three.min.js", "assets/GLTFLoader.js", "assets/onest.woff2", "assets/LICENSE-Onest.txt", "assets/backdrop-coast.jpg", "assets/cover-lighthouse.jpg", "assets/backdrop-winter.jpg", "assets/cover-greenhouse.jpg", "assets/winter-window-village.jpg", "assets/view-kitchen.jpg", "assets/cover-kitchen.jpg", "assets/view-rail.jpg", "assets/cover-rail.jpg", "assets/view-studio.jpg", "assets/cover-studio.jpg", "assets/view-observatory.jpg", "assets/cover-observatory.jpg", "assets/view-printshop.jpg", "assets/cover-printshop.jpg", "assets/view-archive.jpg", "assets/chapters.js", "assets/greenhouse.js", "assets/lighthouse.js", "assets/campaign.js", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/sounds/tap-a.wav", "assets/sounds/tap-b.wav", "assets/sounds/switch.wav", "assets/sounds/drawer.wav", "assets/sounds/drawer-close.wav", "assets/sounds/door.wav", "assets/sounds/door-close.wav", "assets/sounds/radio.wav", "assets/sounds/bell.wav", "assets/sounds/purr.wav", "assets/sounds/pages.wav", "assets/sounds/hanger.wav", "assets/sounds/cloth.wav", "assets/sounds/air-ru.mp3", "assets/sounds/air-ru-lit.mp3", "assets/sounds/air-en.mp3", "assets/sounds/air-en-lit.mp3", "assets/sounds/air-de.mp3", "assets/sounds/air-de-lit.mp3", "assets/sounds/air-es.mp3", "assets/sounds/air-es-lit.mp3", "assets/sounds/air-fr.mp3", "assets/sounds/air-fr-lit.mp3", "assets/coast.jpg", "assets/room.glb", "assets/greenhouse.glb"].map(path => new URL(path,self.registration.scope).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !assets.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request,response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(request,{ignoreSearch:true});
      if (cached) return cached;
      throw error;
    }
  })());
});
