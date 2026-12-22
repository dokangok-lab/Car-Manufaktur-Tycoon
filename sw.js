const VERSION = 'autowerk-0.12.1';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'calc.js', 'art.js', 'ui.js', 'game.js', 'view3d.js', 'engine-audio.js', 'info.js', 'vendor/three.module.min.js', 'vendor/addons/OrbitControls.js', 'vendor/addons/BufferGeometryUtils.js', 'vendor/addons/RoundedBoxGeometry.js', 'manifest.webmanifest', 'browserconfig.xml', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.ico', 'icons/favicon.svg', 'icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); });
