/* Notif web ARV (preview 24 Des): baris Lainnya -> panel saklar,
   tombol izin. Saklar jenis default AKTIF (perintah bos), izin HP
   tetap diklik sekali. Langganan push server (VAPID/Supabase)
   menyusul tahap backend rancangan; di sini izin + preferensi lokal. */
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
    });
  });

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
      note.textContent = "Ketuk tombolnya, lalu pilih Izinkan di pop-up browser. Maksimal 2 notif promo per hari.";
    }
  }
  segarkan();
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
      if (hasil === "granted") kirimTes();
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
