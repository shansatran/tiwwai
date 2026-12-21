/* ติวไว ก.พ. — เก็บไฟล์แอปไว้ในเครื่องเพื่อเปิดใช้ได้แม้ไม่มีเน็ต
   เปลี่ยนเลข VERSION ทุกครั้งที่อัปเดตแอป เครื่องลูกค้าจะดึงไฟล์ชุดใหม่เอง */
const VERSION = 'tiwwai-1.0.1';
const FILES = ['./', 'index.html', 'styles.css', 'config.js', 'gen.js', 'app.js', 'data/bank.js', 'data/codes.js', 'privacy.html', 'manifest.webmanifest',
  'fonts/looped-thai-400.woff2', 'fonts/looped-latin-400.woff2', 'fonts/looped-thai-600.woff2', 'fonts/looped-latin-600.woff2', 'fonts/sans-thai-700.woff2', 'fonts/sans-latin-700.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // ไฟล์โค้ดและข้อมูล: ลองเน็ตก่อนเพื่อให้ได้รุ่นล่าสุด ถ้าไม่มีเน็ตใช้ที่เก็บไว้
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
