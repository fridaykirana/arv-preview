// Penjaga overlay loading ARV — dimuat tepat sesudah overlay,
// sebelum skrip lain. Tugas tunggal: overlay WAJIB hilang paling
// lambat 3,5 detik sejak navigasi mulai, apa pun yang terjadi
// (cache dingin, jaringan lambat, app.js gagal jalan). Batas
// dihitung dari performance.now() (waktu sejak navigasi mulai),
// bukan dari kapan berkas ini selesai diunduh.
(function () {
  var LIMIT_MS = 3500;
  function hide() {
    var el = document.getElementById("arv-loading");
    if (!el || el.classList.contains("is-done")) return;
    el.classList.add("is-done");
    setTimeout(function () { try { el.remove(); } catch (e) {} }, 450);
  }
  // DOM siap lebih dulu → sembunyikan sekarang, jangan tunggu aset.
  if (document.readyState !== "loading") {
    hide();
  } else {
    document.addEventListener("DOMContentLoaded", hide, { once: true });
  }
  // Batas keras: sisa waktu menuju 3,5 dtk sejak navigasi mulai.
  var elapsed = (window.performance && performance.now) ? performance.now() : 0;
  var remaining = LIMIT_MS - elapsed;
  setTimeout(hide, remaining > 0 ? remaining : 0);
})();
