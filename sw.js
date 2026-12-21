// ARV Supply — service worker pembersih (2026-12-16).
// Build lama sempat mendaftarkan service worker yang menyimpan app shell
// lama (kartu limited besar). SW ini menggantikannya: hapus semua cache,
// ambil alih klien, lalu lepas registrasi dan muat ulang halaman sekali
// supaya pengunjung lama langsung mendapat shell baru dari jaringan.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    await self.clients.claim();
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((client) => client.navigate(client.url));
  })());
});

// Selama SW ini masih aktif sesaat, semua permintaan langsung ke jaringan.
self.addEventListener('fetch', () => {});
