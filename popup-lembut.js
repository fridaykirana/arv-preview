/* Popup lembut notif + pasang PWA (preview 27 Des 2026, perintah bos).
   Tidak muncul saat baru masuk: sekali sesudah pengunjung terlibat
   (detail/katalog: 10 detik + scroll 240px; halaman lain: 20 detik +
   scroll 240px). Bisa ditutup, pilihan disimpan, tidak mengganggu lagi.
   Izin notif asli hanya diminta sesudah tombolnya diketuk. Tombol pasang
   hanya tampil bila tawaran install Chrome benar-benar tersedia
   (iPhone: petunjuk manual, tanpa janji tombol). Tidak tampil saat
   sheet checkout/QR terbuka. Semua gaya terkunci di #arv-popup. */
(function () {
  "use strict";
  var EN = location.pathname.indexOf("/en/") !== -1;
  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  var iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function simpan(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  if (baca("arv-popup-lembut-tutup") === "1") return;

  var T = EN ? {
    judul: "Stay in the loop?",
    sub: "Flash Sale alerts and new skills, no spam.",
    notif: "Turn on notifications",
    notifOk: "Notifications on ✓",
    notifTolak: "Permission denied. You can enable it later in browser settings.",
    pasang: "Install the app",
    pasangSub: "Opens faster from your home screen.",
    iphone: "Add to Home Screen: tap Share, then \"Add to Home Screen\".",
    tutup: "Close"
  } : {
    judul: "Biar gak ketinggalan?",
    sub: "Kabar Flash Sale dan skill baru, tanpa spam.",
    notif: "Nyalakan notif",
    notifOk: "Notif aktif ✓",
    notifTolak: "Izin ditolak. Nanti bisa dinyalakan dari pengaturan browser.",
    pasang: "Pasang aplikasi",
    pasangSub: "Lebih cepat dibuka dari layar utama.",
    iphone: "Tambahkan ke Layar Utama: ketuk Bagikan, lalu \"Tambah ke Layar Utama\".",
    tutup: "Tutup"
  };

  /* Tawaran install Chrome: tangkap sendiri, prompt() hanya dari klik. */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
  });
  window.addEventListener("appinstalled", function () {
    deferred = null;
    simpan("arv-popup-lembut-tutup", "1");
    var el = document.getElementById("arv-popup");
    if (el) el.remove();
  });

  function notifDitawarkan() {
    return ("Notification" in window) && Notification.permission === "default";
  }
  function pasangDitawarkan() {
    if (standalone) return false;
    if (baca("arv-pwa-tutup") === "1") return false;
    return !!deferred || iphone;
  }

  /* Langganan push sesudah izin aktif (sama seperti notif.js). */
  var VAPID_PUBLIC = "BN0_SzIDVxs6zBPFOqrB3F9hMENDAANrl4jB6mRk3Fahgew2SR3PArmdu3sYopyjUQ4fRPtnd41bVp9bwHZdGMY";
  function kunciVapid(s) {
    var pad = "=".repeat((4 - s.length % 4) % 4);
    var b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function langgananServer() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var pref = { flash: true, skill: true, voucher: true };
    try {
      var s = JSON.parse(localStorage.getItem("arv-notif-pref") || "null");
      if (s) for (var k in pref) if (typeof s[k] === "boolean") pref[k] = s[k];
    } catch (e) {}
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (ada) {
        return ada || reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: kunciVapid(VAPID_PUBLIC)
        });
      });
    }).then(function (sub) {
      return fetch("https://ekqkzxsamvstdxmxqrsf.supabase.co/functions/v1/push-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON(), pref: pref, origin: location.origin })
      });
    }).catch(function () {});
  }

  var css = document.createElement("style");
  css.textContent =
    "#arv-popup{position:fixed;left:12px;right:12px;z-index:60;max-width:430px;margin:0 auto;" +
    "background:var(--tb-panel,#22335c);color:var(--tb-teks,#f5f5f6);" +
    "border:2.5px solid var(--tb-teks,#f5f5f6);border-radius:18px;" +
    "box-shadow:5px 5px 0 rgba(0,0,0,.45);padding:16px 16px 14px;" +
    "font-family:Archivo,system-ui,sans-serif;transform:translateY(16px);opacity:0;" +
    "transition:transform .35s cubic-bezier(.32,.9,.3,1),opacity .35s}" +
    "#arv-popup.arv-popup-tampil{transform:none;opacity:1}" +
    "#arv-popup .arv-popup-judul{font-weight:900;font-size:17px;line-height:1.2;padding-right:34px}" +
    "#arv-popup .arv-popup-sub{font-size:13px;font-weight:600;color:var(--tb-redup,#a7b0c4);margin-top:3px}" +
    "#arv-popup .arv-popup-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:none;" +
    "background:none;color:inherit;font-size:20px;font-weight:900;cursor:pointer;line-height:1}" +
    "#arv-popup .arv-popup-baris{display:flex;gap:10px;margin-top:13px}" +
    "#arv-popup .arv-popup-btn{flex:1;border:2.5px solid var(--tb-teks,#f5f5f6);border-radius:13px;" +
    "padding:11px 8px;font:900 13.5px Archivo,system-ui,sans-serif;cursor:pointer;line-height:1.25}" +
    "#arv-popup .arv-popup-notif{background:#ffd23f;color:#1a2a4f}" +
    "#arv-popup .arv-popup-pasang{background:transparent;color:var(--tb-teks,#f5f5f6)}" +
    "#arv-popup .arv-popup-note{font-size:12px;font-weight:700;color:var(--tb-redup,#a7b0c4);margin-top:10px;display:none}";
  document.head.appendChild(css);

  var sudahTampil = false;
  function checkoutTerbuka() {
    var sheet = document.getElementById("sd-sheet");
    if (sheet && sheet.getAttribute("aria-hidden") === "false") return true;
    /* Form checkout aktif: label tombol Beli berubah jadi Lanjutkan. */
    var beli = document.getElementById("btn-beli");
    return !!(beli && /lanjutkan|continue/i.test(beli.textContent || ""));
  }

  function tampil() {
    if (sudahTampil || document.getElementById("arv-popup")) return;
    var adaNotif = notifDitawarkan();
    var adaPasang = pasangDitawarkan();
    if (!adaNotif && !adaPasang) return;
    if (checkoutTerbuka()) return; /* coba lagi di putaran berikut */
    sudahTampil = true;

    var el = document.createElement("div");
    el.id = "arv-popup";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", T.judul);
    /* Duduk tepat di atas bar Beli (tingginya diukur, bukan ditebak)
       atau di atas tab bar bila tidak ada bar Beli. */
    var beliBar = document.getElementById("beli-bar");
    var rb = beliBar ? beliBar.getBoundingClientRect() : null;
    var alas = (rb && rb.height > 0 && rb.top < window.innerHeight)
      ? Math.round(window.innerHeight - rb.top) + 12 : 98;
    el.style.bottom = "calc(" + alas + "px + env(safe-area-inset-bottom,0px))";

    var html = '<button type="button" class="arv-popup-x" aria-label="' + T.tutup + '">×</button>' +
      '<div class="arv-popup-judul">' + T.judul + "</div>" +
      '<div class="arv-popup-sub">' + T.sub + "</div>" +
      '<div class="arv-popup-baris">';
    if (adaNotif)
      html += '<button type="button" class="arv-popup-btn arv-popup-notif">' + T.notif + "</button>";
    if (adaPasang && deferred)
      html += '<button type="button" class="arv-popup-btn arv-popup-pasang">' + T.pasang + "</button>";
    html += '</div><div class="arv-popup-note"></div>';
    el.innerHTML = html;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("arv-popup-tampil"); });

    var note = el.querySelector(".arv-popup-note");
    function catat(teks) { note.textContent = teks; note.style.display = "block"; }
    if (adaPasang && !deferred && iphone) catat(T.iphone);
    else if (adaPasang && deferred) catat(T.pasangSub);

    function tutupSimpan() {
      simpan("arv-popup-lembut-tutup", "1");
      el.remove();
    }
    el.querySelector(".arv-popup-x").addEventListener("click", tutupSimpan);

    var sisa = (adaNotif ? 1 : 0) + ((adaPasang && deferred) ? 1 : 0);
    function satuSelesai(btn) {
      if (btn) btn.remove();
      sisa--;
      if (sisa <= 0) setTimeout(tutupSimpan, 1600);
    }

    var btnNotif = el.querySelector(".arv-popup-notif");
    if (btnNotif) btnNotif.addEventListener("click", function () {
      /* Minta izin LANGSUNG di klik ini, tanpa await/timer sebelumnya. */
      var sudah = false;
      var selesai = function (hasil) {
        if (sudah) return;
        sudah = true;
        if (hasil === "granted") {
          langgananServer();
          catat(T.notifOk);
          satuSelesai(btnNotif);
        } else {
          catat(T.notifTolak);
          satuSelesai(btnNotif);
        }
      };
      try {
        var janji = Notification.requestPermission(selesai);
        if (janji && janji.then) janji.then(selesai).catch(function () { selesai(Notification.permission); });
      } catch (e) {
        try { Notification.requestPermission(selesai); }
        catch (e2) { selesai(Notification.permission); }
      }
    });

    var btnPasang = el.querySelector(".arv-popup-pasang");
    if (btnPasang) btnPasang.addEventListener("click", function () {
      if (!deferred) { satuSelesai(btnPasang); return; }
      var d = deferred;
      deferred = null;
      d.prompt();
      d.userChoice.then(function (pilihan) {
        if (pilihan && pilihan.outcome === "accepted") tutupSimpan();
        else satuSelesai(btnPasang);
      }).catch(function () { satuSelesai(btnPasang); });
    });

    /* Checkout/QR mulai: popup minggir, tidak menutupi. */
    if (window.MutationObserver) {
      var pengamat = new MutationObserver(function () {
        if (checkoutTerbuka()) { el.remove(); pengamat.disconnect(); }
      });
      var sheet = document.getElementById("sd-sheet");
      if (sheet) pengamat.observe(sheet, { attributes: true, attributeFilter: ["aria-hidden"] });
      var btnBeli = document.getElementById("btn-beli");
      if (btnBeli) pengamat.observe(btnBeli, { childList: true, characterData: true, subtree: true });
    }
  }

  /* Pemicu keterlibatan: dwell + scroll, dicek tiap detik maks 3 menit. */
  var mulai = Date.now();
  var halamanBelanja = /\/(katalog|catalog)(\/|$)/.test(location.pathname);
  var perluDetik = halamanBelanja ? 10 : 20;
  var tergulir = false;
  window.addEventListener("scroll", function () {
    if (window.scrollY >= 240) tergulir = true;
  }, { passive: true });
  if (window.scrollY >= 240) tergulir = true;
  var putaran = setInterval(function () {
    if (Date.now() - mulai > 180000) { clearInterval(putaran); return; }
    if (tergulir && (Date.now() - mulai) / 1000 >= perluDetik) {
      tampil();
      if (sudahTampil) clearInterval(putaran);
    }
  }, 1000);
})();
