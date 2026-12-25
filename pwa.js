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
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    tampil();
  });
  function tampil() {
    if (document.getElementById("arv-pwa-pasang")) return;
    var b = document.createElement("button");
    b.id = "arv-pwa-pasang";
    b.type = "button";
    b.textContent = "Pasang aplikasi";
    b.setAttribute("aria-label", "Pasang ARV Supply sebagai aplikasi");
    b.style.cssText = "display:block;margin:10px auto 0;" +
      "background:#f5f5f6;color:#1a2a4f;border:1px solid #24335c;border-radius:999px;" +
      "padding:9px 14px;font:600 13px Archivo,system-ui,sans-serif;cursor:pointer";
    var x = document.createElement("span");
    x.textContent = " \u00d7";
    x.style.cssText = "opacity:.55;padding-left:4px";
    b.appendChild(x);
    x.addEventListener("click", function (ev) {
      ev.stopPropagation();
      try { localStorage.setItem("arv-pwa-tutup", "1"); } catch (e) {}
      b.remove();
    });
    b.addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; b.remove(); });
    });
    /* Banner sebaris sesudah header: mendorong isi, tidak menimpa apa pun. */
    var header=document.querySelector("header");
    if(header&&header.parentNode)header.parentNode.insertBefore(b,header.nextSibling);
    else document.body.insertBefore(b,document.body.firstChild);
  }
  window.addEventListener("appinstalled", function () {
    var b = document.getElementById("arv-pwa-pasang");
    if (b) b.remove();
  });
})();
