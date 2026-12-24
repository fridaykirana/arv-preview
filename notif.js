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

  function segarkan() {
    if (!("Notification" in window)) {
      tombol.textContent = iphone && !standalone
        ? "Pasang aplikasi dulu buat notif"
        : "Browser ini belum mendukung notif";
      tombol.disabled = true;
      if (iphone && !standalone)
        note.textContent = "Di iPhone, pasang ARV Supply ke layar utama dulu, lalu buka dari ikonnya.";
      return;
    }
    if (Notification.permission === "granted") {
      tombol.textContent = "Notif aktif ✓";
      tombol.disabled = true;
      if (barisStatus) barisStatus.textContent = "Aktif — Flash Sale, skill baru, voucher & download";
    } else if (Notification.permission === "denied") {
      tombol.textContent = "Notif mati — nyalakan dari pengaturan browser";
      tombol.disabled = true;
      if (barisStatus) barisStatus.textContent = "Mati — nyalakan dari pengaturan browser";
    }
  }
  segarkan();

  tombol.addEventListener("click", function () {
    if (!("Notification" in window) || Notification.permission !== "default") return;
    Notification.requestPermission().then(function (hasil) {
      segarkan();
      if (hasil === "granted" && "serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then(function (reg) {
          reg.showNotification("Notif ARV aktif 🔔", {
            body: "Kamu bakal dikabari pas Flash Sale dibuka dan skill baru rilis.",
            icon: "icon-192.png",
            badge: "icon-192.png",
            vibrate: [80, 40, 80],
            data: { url: "./#lainnya" }
          }).catch(function () {});
        }).catch(function () {});
      }
    }).catch(function () {});
  });
})();
