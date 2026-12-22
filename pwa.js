/* ARV Supply preview PWA: daftar service worker + petunjuk pasang halus. */
(function () {
  "use strict";
  var BASE = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(BASE + "/sw.js", { scope: BASE + "/" })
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
    b.style.cssText = "position:fixed;left:10px;bottom:calc(90px + env(safe-area-inset-bottom));z-index:9998;" +
      "transition:opacity .22s ease,transform .28s ease;" +
      "background:#f5f5f6;color:#1a2a4f;border:1px solid #24335c;border-radius:999px;" +
      "padding:9px 14px;font:600 13px Archivo,system-ui,sans-serif;" +
      "box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer";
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
    document.body.appendChild(b);
    /* Jangan menimpa nama/kartu besar: sembunyi selama panggung kartu
       terlihat, muncul di atas bar bawah kiri sesudahnya. */
    var stages=document.querySelectorAll(".stage");
    if(stages.length&&"IntersectionObserver" in window){
      var terlihat=new Set();
      var io=new IntersectionObserver(function(es){
        es.forEach(function(en){
          if(en.isIntersecting)terlihat.add(en.target);
          else terlihat.delete(en.target);
        });
        var sembunyi=terlihat.size>0;
        b.style.opacity=sembunyi?"0":"1";
        b.style.transform=sembunyi?"translateY(72px)":"";
        b.style.pointerEvents=sembunyi?"none":"";
      },{threshold:0.08});
      stages.forEach(function(st){io.observe(st);});
    }
  }
  window.addEventListener("appinstalled", function () {
    var b = document.getElementById("arv-pwa-pasang");
    if (b) b.remove();
  });
})();
