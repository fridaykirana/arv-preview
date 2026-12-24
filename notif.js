/* Notif web ARV (preview 24 Des): baris Lainnya -> panel saklar,
   tombol izin. Saklar jenis default AKTIF (perintah bos), izin HP
   tetap diklik sekali. Langganan push server (VAPID/Supabase) aktif sejak backend 24 Des. */
(function () {
  "use strict";
  var buka = document.getElementById("notif-buka");
  var panel = document.getElementById("notif-panel");
  if (!buka || !panel) return;
  var menu = document.querySelector(".menu-lainnya");
  var kembali = document.getElementById("notif-kembali");
  var tombol = document.getElementById("notif-nyalakan");
  var note = document.getElementById("notif-note");
  var barisStatus = document.getElementById("notif-status-baris");

  /* Preferensi jenis: default semua aktif */
  var pref = { flash: true, skill: true, voucher: true };
  try {
    var simpan = JSON.parse(localStorage.getItem("arv-notif-pref") || "null");
    if (simpan) for (var k in pref) if (typeof simpan[k] === "boolean") pref[k] = simpan[k];
  } catch (e) {}
  document.querySelectorAll(".notif-sw").forEach(function (sw) {
    var jenis = sw.dataset.notifJenis;
    sw.setAttribute("aria-checked", pref[jenis] ? "true" : "false");
    sw.addEventListener("click", function () {
      pref[jenis] = !pref[jenis];
      sw.setAttribute("aria-checked", pref[jenis] ? "true" : "false");
      try { localStorage.setItem("arv-notif-pref", JSON.stringify(pref)); } catch (e) {}
      langgananServer();
    });
  });


  /* Langganan push server (backend 24 Des): sesudah izin aktif,
     daftar ke pushManager pakai VAPID lalu simpan ke Supabase.
     Jalan diam-diam tiap kunjungan bila izin sudah granted, jadi
     pembeli lama cukup refresh sekali. */
  var VAPID_PUBLIC = "BN0_SzIDVxs6zBPFOqrB3F9hMENDAANrl4jB6mRk3Fahgew2SR3PArmdu3sYopyjUQ4fRPtnd41bVp9bwHZdGMY";
  function kunciVapid(s) {
    var pad = "=".repeat((4 - s.length % 4) % 4);
    var b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function langgananServer() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return Promise.resolve(false);
    if (!("Notification" in window) || Notification.permission !== "granted") return Promise.resolve(false);
    return navigator.serviceWorker.ready.then(function (reg) {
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
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  buka.addEventListener("click", function () {
    if (menu) menu.hidden = true;
    panel.hidden = false;
    window.scrollTo(0, 0);
  });
  kembali.addEventListener("click", function () {
    panel.hidden = true;
    if (menu) menu.hidden = false;
  });

  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  var iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);

  /* Tombol TIDAK pernah disabled: kalau izin sudah ditolak browser,
     klik lama tidak memunculkan apa-apa dan pembeli mengira rusak
     (bos 24 Des 21:05). Sekarang klik selalu memberi hasil terlihat:
     pop-up izin, notif tes, atau cara membuka izin yang ditolak. */
  function segarkan() {
    tombol.disabled = false;
    if (!("Notification" in window)) {
      tombol.textContent = iphone && !standalone
        ? "Pasang aplikasi dulu buat notif"
        : "Browser ini belum mendukung notif";
      if (iphone && !standalone)
        note.textContent = "Di iPhone, pasang ARV Supply ke layar utama dulu, lalu buka dari ikonnya.";
      return;
    }
    if (Notification.permission === "granted") {
      tombol.textContent = "Notif aktif ✓ — ketuk buat tes";
      note.textContent = "Izin sudah aktif. Ketuk tombolnya buat kirim notif tes ke HP kamu.";
      if (barisStatus) barisStatus.textContent = "Aktif — Flash Sale, skill baru, voucher & download";
    } else if (Notification.permission === "denied") {
      tombol.textContent = "Notif ditolak browser — ketuk buat cara nyalakan";
      note.textContent = "Browser kamu memblokir notif situs ini, jadi pop-up izin tidak bisa muncul lagi dari tombol. Ketuk tombolnya buat lihat caranya.";
      if (barisStatus) barisStatus.textContent = "Mati — nyalakan dari pengaturan browser";
    } else {
      tombol.textContent = "Nyalakan notif";
      note.textContent = "Ketuk tombolnya, lalu pilih Izinkan di pop-up browser. Kabar Flash Sale dan skill baru saja.";
    }
  }
  segarkan();
  langgananServer();
  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: "notifications" }).then(function (st) {
      st.onchange = segarkan;
    }).catch(function () {});
  }

  function kirimTes() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.showNotification("Notif ARV aktif 🔔", {
        body: "Kamu bakal dikabari pas Flash Sale dibuka dan skill baru rilis.",
        icon: "icon-192.png",
        badge: "icon-192.png",
        vibrate: [80, 40, 80],
        data: { url: "./#lainnya" }
      });
    }).then(function () {
      note.textContent = "Notif tes terkirim — cek bar notifikasi HP kamu.";
    }).catch(function () {
      note.textContent = "Izin aktif, tapi notif tes gagal tampil. Coba refresh sekali lalu ketuk lagi.";
    });
  }

  tombol.addEventListener("click", function () {
    if (!("Notification" in window)) { segarkan(); return; }
    if (Notification.permission === "granted") { kirimTes(); return; }
    if (Notification.permission === "denied") {
      note.textContent = "Caranya: ketuk ikon gembok/setelan di kiri alamat situs di atas → Izin → Notifikasi → Izinkan. Habis itu refresh halaman ini dan ketuk tombolnya lagi.";
      return;
    }
    /* permission "default": minta izin LANGSUNG di klik ini,
       tanpa await/timer sebelumnya, biar pop-up browser muncul. */
    var sudah = false;
    var selesai = function (hasil) {
      if (sudah) return;
      sudah = true;
      segarkan();
      if (hasil === "granted") { langgananServer(); kirimTes(); }
      else if (hasil === "denied")
        note.textContent = "Izin ditolak. Kalau berubah pikiran: ikon gembok/setelan di kiri alamat situs → Izin → Notifikasi → Izinkan, lalu refresh.";
      else
        note.textContent = "Pop-up izin tidak muncul? Cek ikon lonceng di bar alamat browser, atau refresh lalu ketuk lagi.";
    };
    try {
      var janji = Notification.requestPermission(selesai);
      if (janji && janji.then) janji.then(selesai).catch(function () { selesai(Notification.permission); });
    } catch (e) {
      try { Notification.requestPermission(selesai); }
      catch (e2) { selesai(Notification.permission); }
    }
  });
})();
