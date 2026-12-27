/* ARV Supply preview PWA: daftar service worker + petunjuk pasang halus. */
(function () {
  "use strict";
  var BASE = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
  if ("serviceWorker" in navigator) {
    /* Versi baru mengambil alih: muat ulang sekali supaya halaman lama
       (cache/service worker lama) tidak tertahan di HP pembeli. */
    var sudahMuatUlang = false;
    var adaControllerAwal = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (sudahMuatUlang || !adaControllerAwal) { adaControllerAwal = true; return; }
      sudahMuatUlang = true;
      location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(BASE + "/sw.js", { scope: BASE + "/" })
        .then(function (reg) { return reg.update(); })
        .catch(function () {});
    });
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  if (standalone) return;
  try { if (localStorage.getItem("arv-pwa-tutup") === "1") return; } catch (e) {}
  /* Tombol install kecil lama diganti popup lembut (popup-lembut.js,
     preview 27 Des): tawaran Chrome ditahan di sini, popup yang
     menangkapnya sendiri dan menampilkannya sesudah pengunjung terlibat. */
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
  });
  window.addEventListener("appinstalled", function () {
    var b = document.getElementById("arv-pwa-pasang");
    if (b) b.remove();
  });
})();
