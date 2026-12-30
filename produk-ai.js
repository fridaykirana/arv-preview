/* Preview Produk AI: lembar detail + persetujuan risiko sebelum bayar.
   Hanya preview GitHub Pages; checkout live belum disambungkan. */
(function () {
  "use strict";
  var PRODUK = {
    "akun-claude-muse": {
      nama: "Akun Muse baru 1B token",
      harga: "Rp5.000 / akun",
      stok: "Stok 50",
      isi: [
        "Muse AI 1 miliar token (NW). Format kiriman: mail | link mailbox.",
        "Cara login: buka muse.ai, masukkan email, ambil kode OTP dari link mailbox, selesai. VPN US disarankan supaya bisa membuat video dan menghindari batas wilayah.",
        "Produk ini bisa tidak stabil dan bisa mati kapan saja. Akun dibuat memakai script dan dapat dibanned Meta kapan saja, jadi pakai segera sesudah membeli, jangan disimpan.",
        "Garansi hanya 1 jam sejak produk terkirim. Klaim sesudah 1 jam tidak diterima, sudah login atau belum.",
        "Hanya beli kalau kamu bisa menerima risikonya. Beli = setuju."
      ]
    },
    "boost-token-muse": {
      nama: "Boost Token Muse",
      harga: "Rp2.000 / 1B",
      stok: "1–30B per order",
      isi: [
        "Tambahan token Muse per 1B, dikirim ke kode tujuan (invite code) Muse kamu.",
        "Siapkan kode tujuan yang benar sebelum membayar; kode yang salah atau sudah kena batas referral tidak bisa diproses ulang.",
        "Token terkirim otomatis sesudah pembayaran cocok. Beli = setuju."
      ]
    }
  };
  var gaya = document.createElement("style");
  gaya.textContent = [
    "#pa-latar{position:fixed;inset:0;z-index:9998;background:rgba(4,10,20,.72);display:flex;align-items:flex-end;justify-content:center}",
    "#pa-lembar{background:#13233a;color:#fffef9;width:min(100%,520px);max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:22px 20px 28px;box-sizing:border-box;font-family:inherit}",
    "html[data-tema='siang'] #pa-lembar,body.tema-siang #pa-lembar{background:#fffef9;color:#13233a}",
    "#pa-lembar h2{margin:0 32px 4px 0;font-size:24px;line-height:1.15}",
    "#pa-harga{font-size:20px;font-weight:800;color:#ffc81a;margin:6px 0}",
    "#pa-stok{opacity:.75;font-size:13px;margin-bottom:12px}",
    "#pa-isi p{font-size:14px;line-height:1.55;margin:0 0 10px}",
    "#pa-setuju{display:flex;gap:10px;align-items:flex-start;background:rgba(200,31,30,.14);border:1px solid rgba(200,31,30,.55);border-radius:12px;padding:12px;font-size:14px;line-height:1.45;margin:14px 0}",
    "#pa-setuju input{width:20px;height:20px;flex:0 0 auto;margin-top:1px}",
    "#pa-beli{width:100%;border:0;border-radius:12px;padding:15px;font-size:16px;font-weight:800;background:#c81f1e;color:#fff;cursor:pointer}",
    "#pa-beli:disabled{opacity:.4;cursor:not-allowed}",
    "#pa-tutup{position:absolute;top:10px;right:12px;border:0;background:transparent;color:inherit;font-size:26px;cursor:pointer;line-height:1}",
    "#pa-catatan{font-size:12px;opacity:.7;text-align:center;margin-top:10px}"
  ].join("");
  document.head.appendChild(gaya);

  function buka(id) {
    var p = PRODUK[id];
    if (!p) return;
    tutup();
    var latar = document.createElement("div");
    latar.id = "pa-latar";
    latar.innerHTML =
      '<div id="pa-lembar" role="dialog" aria-modal="true" aria-label="' + p.nama + '" style="position:relative">' +
      '<button type="button" id="pa-tutup" aria-label="Tutup">&times;</button>' +
      "<h2>" + p.nama + "</h2>" +
      '<div id="pa-harga">' + p.harga + "</div>" +
      '<div id="pa-stok">' + p.stok + " &middot; Produk AI</div>" +
      '<div id="pa-isi">' + p.isi.map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div>" +
      '<label id="pa-setuju"><input type="checkbox" id="pa-cek"><span>Saya sudah membaca keterangan di atas dan setuju membeli dengan risiko tersebut.</span></label>' +
      '<button type="button" id="pa-beli" disabled>Saya sudah membaca, saya setuju membeli</button>' +
      '<div id="pa-catatan">Preview &mdash; belum live, pembayaran belum dibuka.</div></div>';
    document.body.appendChild(latar);
    var cek = latar.querySelector("#pa-cek");
    var beli = latar.querySelector("#pa-beli");
    cek.addEventListener("change", function () { beli.disabled = !cek.checked; });
    beli.addEventListener("click", function () {
      beli.textContent = "Preview — pembayaran belum dibuka";
      beli.disabled = true;
    });
    latar.querySelector("#pa-tutup").addEventListener("click", tutup);
    latar.addEventListener("click", function (e) { if (e.target === latar) tutup(); });
  }
  function tutup() {
    var l = document.getElementById("pa-latar");
    if (l) l.remove();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var m = /\/katalog\/(akun-claude-muse|boost-token-muse)\/?$/.exec(a.getAttribute("href") || "");
    if (m) { e.preventDefault(); buka(m[1]); }
  });
  window.__paBuka = buka;
})();
