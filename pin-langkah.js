// Pin langkah beli: fase ganti mengikuti scroll selama section ke-pin.
(function () {
  var wrap = document.getElementById("pin-langkah-wrap");
  if (!wrap) return;
  var qr = document.getElementById("pin-qr");
  if (qr && !qr.children.length) {
    var seed = 7;
    for (var i = 0; i < 49; i++) {
      seed = (seed * 37 + 11) % 97;
      var el = document.createElement("i");
      if (seed % 2) el.className = "b";
      qr.appendChild(el);
    }
  }
  var teks = [
    ["Pilih skill", "Geser panel kategori, ketuk kartu buat lihat contoh dan detailnya."],
    ["Bayar QRIS", "Checkout langsung di toko ini, QR tampil, bayar dari e-wallet atau m-banking apa pun."],
    ["Pembayaran & download berhasil", "Berkas skill langsung terunduh, siap dipasang di Gemini, Claude, Muse, dan AI gratis lainnya."],
    ["Telur Misteri keluar", "Setiap pembelian, termasuk order Rp0, berkesempatan membuka telur ini. Voucher-nya masuk Vault."],
    ["Berkesempatan dapat voucher", "Voucher diskon masuk Vault, dari Common -10% sampai Legendary -100%."]
  ];
  var phases = wrap.querySelectorAll(".pin-phase");
  var dots = wrap.querySelectorAll(".pin-dots b");
  var ct = document.getElementById("pin-caption-judul");
  var cp = document.getElementById("pin-caption-teks");
  var cur = -1;
  function setPhase(n, p) {
    if (n !== cur) {
      cur = n;
      phases.forEach(function (e, i) { e.classList.toggle("aktif", i === n); });
      ct.innerHTML = '<span class="pin-num">' + (n + 1) + "</span>" + teks[n][0];
      cp.textContent = teks[n][1];
    }
    dots.forEach(function (d, i) {
      d.className = i < n ? "on" : i === n ? "now" : "";
      if (i === n) d.style.setProperty("--p", p);
    });
  }
  var ticking = false;
  function update() {
    ticking = false;
    var r = wrap.getBoundingClientRect();
    var total = wrap.offsetHeight - window.innerHeight;
    if (total <= 0) { setPhase(0, 1); return; }
    var prog = Math.min(0.999, Math.max(0, -r.top / total));
    setPhase(Math.floor(prog * 5), (prog * 5) % 1);
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  update();
})();
