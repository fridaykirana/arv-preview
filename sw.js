/* ARV Supply live PWA — cache ringan, network-first untuk halaman
   supaya versi baru tidak tertahan cache lama. */
var VERSION = "arv-preview-pwa-v124-en-kripto-live-27des5";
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
  if (/\.(mp4|gif|mp3)$/i.test(url.pathname)) return; /* media besar: jangan cache */
  /* URL detail tanpa slash akhir membuat path relatif ../../ salah
     kedalaman (CSS/logo 404, halaman mentah): luruskan dulu. */
  if (req.mode === "navigate" && /\/(katalog|f)\/[^\/]+\/{0,2}$/.test(url.pathname) && !/index\.html$/.test(url.pathname)) {
    var bersih = url.pathname.replace(/\/+$/, "") + "/";
    if (bersih !== url.pathname) {
      e.respondWith(Response.redirect(url.origin + bersih + url.search + url.hash, 301));
      return;
    }
  }
  var isPage = req.mode === "navigate" || /\.(html|css|js|webmanifest)$/i.test(url.pathname);
  if (isPage) {
    /* network-first: versi terbaru dulu, cache hanya cadangan offline */
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        /* Fallback beranda hanya untuk akar: menyajikan index di URL
           detail membuat semua path relatif salah kedalaman. */
        var scope = new URL("./", location.href).pathname;
        if (url.pathname === scope || url.pathname === scope + "index.html") {
          return caches.match("./index.html");
        }
        return new Response("<!DOCTYPE html><html lang=\"id\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>ARV Supply</title></head><body style=\"background:#0b1626;color:#f1efe8;font-family:system-ui,sans-serif;padding:32px 20px;text-align:center\"><h1>Koneksi lagi putus</h1><p>Halaman ini belum tersimpan di HP kamu. Coba lagi sesudah sinyal balik ya.</p></body></html>",
          { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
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

/* Notif web (24 Des): tampilkan push + ketuk buka halaman tujuan */
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  var judul = d.title || "ARV Supply";
  e.waitUntil(self.registration.showNotification(judul, {
    body: d.body || "",
    icon: d.icon || "./icon-192.png",
    badge: "./icon-192.png",
    image: d.image || undefined,
    vibrate: [80, 40, 80],
    data: { url: d.url || "./" },
    actions: d.actions || [{ action: "lihat", title: "Lihat" }]
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var tujuan = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (daftar) {
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].url.indexOf(location.origin) === 0 && "focus" in daftar[i]) {
        daftar[i].navigate(tujuan);
        return daftar[i].focus();
      }
    }
    return clients.openWindow(tujuan);
  }));
});
