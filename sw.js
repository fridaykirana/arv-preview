/* ARV Supply preview PWA — cache ringan, network-first untuk halaman
   supaya versi baru tidak tertahan cache lama. */
var VERSION = "arv-preview-pwa-v69-slider-diskon";
var CORE = ["./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./arv-v1-horizontal.webp"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(u).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === VERSION ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return; /* Supabase/API: selalu jaringan */
  if (/\.(mp4|gif)$/i.test(url.pathname)) return; /* media besar: jangan cache */
  var isPage = req.mode === "navigate" || /\.(html|css|js|webmanifest)$/i.test(url.pathname);
  if (isPage) {
    /* network-first: versi terbaru dulu, cache hanya cadangan offline */
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match("./index.html");
      });
    }));
  } else {
    /* aset statis (gambar/font): cache-first, isi dari jaringan bila belum ada */
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    }));
  }
});
