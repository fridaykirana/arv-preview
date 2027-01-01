/* Produk AI live: lembar detail + persetujuan risiko + checkout QRIS.
   Alur: setuju -> nuvio-checkout (cek stok+saldo supplier di server,
   habis = ditolak Stok Habis tanpa QR) -> pay-create (harga server)
   -> QRIS -> polling check-order -> HANYA sesudah status paid,
   nuvio-fulfill order ke supplier (server, key secret server, tidak
   pernah di frontend). Gagal kirim sesudah lunas = refund_needed +
   alarm ke bos. */
(function () {
  "use strict";
  var SB = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
  var PRODUK = {
    "akun-claude-muse": {
      nama: "Akun Muse + 1B token",
      harga: "Rp5.000 / akun",
      stok: "Stok terbatas",
      target: false,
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
      stok: "1B per order",
      target: true,
      isi: [
        "Tambahan token Muse 1B, dikirim ke kode tujuan (invite code) Muse kamu.",
        "Siapkan kode tujuan yang benar sebelum membayar; kode yang salah atau sudah kena batas referral tidak bisa diproses ulang.",
        "Token terkirim otomatis sesudah pembayaran cocok. Beli = setuju."
      ]
    }
  };
  var gaya = document.createElement("style");
  gaya.textContent = [
    "#pa-latar{position:fixed;inset:0;z-index:9998;background:rgba(4,10,20,.72);display:flex;align-items:flex-end;justify-content:center}",
    "#pa-lembar{background:#13233a;color:#fffef9;width:min(100%,520px);max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:22px 20px 28px;box-sizing:border-box;font-family:inherit;position:relative}",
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
    "#pa-catatan{font-size:12px;opacity:.7;text-align:center;margin-top:10px}",
    ".pa-isian{display:block;width:100%;box-sizing:border-box;border:1px solid rgba(127,150,180,.5);border-radius:10px;padding:12px;font-size:15px;margin:0 0 10px;background:transparent;color:inherit;font-family:inherit}",
    "#pa-qr{background:#fff;border-radius:14px;padding:14px;text-align:center;margin:12px 0;color:#111}",
    "#pa-qr svg{width:240px;max-width:78vw;height:auto;display:block;margin:0 auto}",
    "#pa-status{font-size:14px;line-height:1.5;text-align:center;margin:10px 0}",
    "#pa-kirim{background:rgba(255,200,26,.14);border:1px solid rgba(255,200,26,.6);border-radius:12px;padding:12px;font-size:14px;line-height:1.6;word-break:break-all;white-space:pre-wrap;margin:12px 0}"
  ].join("");
  document.head.appendChild(gaya);

  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstChild; }
  function tutup() { var l = document.getElementById("pa-latar"); if (l) l.remove(); }
  function simpan(o) { try { localStorage.setItem("arv-produk-ai-order", JSON.stringify(o)); } catch (e) {} }
  function ambil() { try { return JSON.parse(localStorage.getItem("arv-produk-ai-order") || "null"); } catch (e) { return null; } }
  function fn(nama, opts) {
    opts = opts || {};
    opts.headers = Object.assign({ apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, opts.headers || {});
    return fetch(SB + "/functions/v1/" + nama, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; });
    });
  }

  function buka(id, pulih) {
    var p = PRODUK[id];
    if (!p) return;
    tutup();
    var latar = el('<div id="pa-latar"></div>');
    latar.innerHTML =
      '<div id="pa-lembar" role="dialog" aria-modal="true" aria-label="' + p.nama + '">' +
      '<button type="button" id="pa-tutup" aria-label="Tutup">&times;</button>' +
      "<h2>" + p.nama + "</h2>" +
      '<div id="pa-harga">' + p.harga + "</div>" +
      '<div id="pa-stok">' + p.stok + " &middot; Produk AI</div>" +
      '<div id="pa-isi">' + p.isi.map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div>" +
      '<div id="pa-form">' +
      '<input class="pa-isian" id="pa-nama" type="text" autocomplete="name" placeholder="Nama kamu">' +
      '<input class="pa-isian" id="pa-kontak" type="text" autocomplete="email" placeholder="Email / nomor WA aktif">' +
      (p.target ? '<input class="pa-isian" id="pa-target" type="text" placeholder="Kode tujuan (invite code) Muse kamu">' : "") +
      '<label id="pa-setuju"><input type="checkbox" id="pa-cek"><span>Saya sudah membaca keterangan di atas dan setuju membeli dengan risiko tersebut.</span></label>' +
      '<button type="button" id="pa-beli" disabled>Saya sudah membaca, saya setuju membeli</button>' +
      "</div>" +
      '<div id="pa-bayar" hidden><div id="pa-qr"></div><div id="pa-status"></div></div>' +
      '<div id="pa-hasil"></div>' +
      '<div id="pa-catatan">Bayar QRIS persis nominalnya. Produk terkirim otomatis dari server sesudah pembayaran cocok, walau halaman ini ditutup. Buka lagi arv.web.id dalam 24 jam, produkmu tampil di sini.</div></div>';
    document.body.appendChild(latar);
    latar.querySelector("#pa-tutup").addEventListener("click", tutup);
    latar.addEventListener("click", function (e) { if (e.target === latar) tutup(); });
    var cek = latar.querySelector("#pa-cek");
    var beli = latar.querySelector("#pa-beli");
    cek.addEventListener("change", function () { beli.disabled = !cek.checked || latar.__habis; });
    beli.addEventListener("click", function () { mulaiBayar(id, latar); });
    if (pulih) tampilBayar(id, latar, pulih);
    /* Cek stok supplier saat lembar dibuka: habis = Stok Habis, tombol mati.
       Gagal cek tidak mengunci tampilan — gerbang server tetap menolak
       checkout-nya sebelum QR dibuat. */
    if (!pulih) {
      var stokEl = latar.querySelector("#pa-stok");
      stokEl.textContent = "Memeriksa stok…";
      fn("nuvio-checkout?product=" + encodeURIComponent(id))
        .then(function (r) {
          if (r.available === false) return tandaiHabis(latar);
          stokEl.textContent = (typeof r.stock === "number" ? "Stok " + r.stock : p.stok) + " · Produk AI";
        })
        .catch(function () { stokEl.textContent = p.stok + " · Produk AI"; });
    }
  }

  function tandaiHabis(latar) {
    latar.__habis = true;
    var stokEl = latar.querySelector("#pa-stok");
    if (stokEl) stokEl.textContent = "Stok Habis · Produk AI";
    var beli = latar.querySelector("#pa-beli");
    if (beli) { beli.disabled = true; beli.textContent = "Stok Habis"; }
    var cek = latar.querySelector("#pa-cek");
    if (cek) cek.disabled = true;
  }

  function status(latar, teks) {
    var s = latar.querySelector("#pa-status");
    if (s) s.textContent = teks;
  }

  function mulaiBayar(id, latar) {
    var p = PRODUK[id];
    var nama = latar.querySelector("#pa-nama").value.trim();
    var kontak = latar.querySelector("#pa-kontak").value.trim();
    var target = p.target ? latar.querySelector("#pa-target").value.trim() : "";
    var beli = latar.querySelector("#pa-beli");
    if (!nama || !kontak) { beli.textContent = "Isi nama + email/WA dulu ya"; return; }
    if (p.target && !target) { beli.textContent = "Isi kode tujuan dulu ya"; return; }
    beli.disabled = true;
    beli.textContent = "Menyiapkan QRIS…";
    var idem = "pa-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    fn("nuvio-checkout", {
      method: "POST",
      headers: { "Idempotency-Key": idem },
      body: JSON.stringify({ product: id, buyer_name: nama, buyer_contact: kontak, target_code: target || undefined })
    }).then(function (o) {
      if (o.error === "out_of_stock") { tandaiHabis(latar); return; }
      if (!o.order_id || !o.qris_payload) {
        beli.disabled = false;
        beli.textContent = o.error === "stock_check_failed"
          ? "Stok lagi tidak bisa dicek, coba lagi sebentar ya"
          : "Gagal menyiapkan pembayaran, coba lagi ya";
        return;
      }
      var order = { order_id: o.order_id, product: id, target_code: target, contact: kontak, amount: o.amount, qris_payload: o.qris_payload, at: Date.now() };
      simpan(order);
      tampilBayar(id, latar, order);
    }).catch(function () {
      beli.disabled = false;
      beli.textContent = "Koneksi bermasalah, coba lagi ya";
    });
  }

  function gambarQr(latar, payload) {
    var box = latar.querySelector("#pa-qr");
    function buat() {
      try {
        var t = window.qrcode(0, "M");
        t.addData(payload); t.make();
        box.innerHTML = t.createSvgTag({ cellSize: 4, margin: 8 });
      } catch (e) { box.textContent = "QR gagal digambar, muat ulang halaman ya."; }
    }
    if (window.qrcode) return buat();
    var s = document.createElement("script");
    s.src = "/qrcode.min.js";
    s.onload = buat;
    s.onerror = function () { box.textContent = "QR gagal dimuat, muat ulang halaman ya."; };
    document.head.appendChild(s);
  }

  function tampilBayar(id, latar, order) {
    latar.querySelector("#pa-form").hidden = true;
    latar.querySelector("#pa-bayar").hidden = false;
    gambarQr(latar, order.qris_payload);
    status(latar, "Bayar QRIS persis Rp" + Number(order.amount || 0).toLocaleString("id-ID") + " sebelum QR kedaluwarsa (15 menit). Produk terkirim otomatis dari server sesudah pembayaran cocok, walau halaman ini ditutup…");
    poll(id, latar, order, 0);
  }

  function poll(id, latar, order, n) {
    if (!document.body.contains(latar)) return;
    if (n > 300) { status(latar, "QR kedaluwarsa. Kalau pembayaranmu terlanjur masuk, buka lagi halaman ini — produkmu tetap kami kirim."); return; }
    setTimeout(function () {
      fn("check-order?order_id=" + encodeURIComponent(order.order_id) + "&buyer_contact=" + encodeURIComponent(order.contact || ""))
        .then(function (r) {
          if (r.status === "paid") return kirim(id, latar, order, 0);
          if (["denied", "cancelled", "expired", "failed"].indexOf(r.status) >= 0) {
            status(latar, "Pembayaran " + r.status + " — tutup lalu buat pembayaran baru ya, QR ini sudah tidak berlaku.");
            try { localStorage.removeItem("arv-produk-ai-order"); } catch (e) {}
            return;
          }
          poll(id, latar, order, n + 1);
        })
        .catch(function () { poll(id, latar, order, n + 1); });
    }, 3000);
  }

  /* Hanya dipanggil sesudah check-order menyatakan paid. Server
     nuvio-fulfill memeriksa ulang status paid di database sebelum
     order ke supplier, jadi panggilan ini aman diulang (idempoten). */
  function kirim(id, latar, order, n) {
    status(latar, "Pembayaran cocok! Produkmu lagi disiapkan…");
    fn("nuvio-fulfill", {
      method: "POST",
      body: JSON.stringify({ order_id: order.order_id, quantity: 1, target_code: order.target_code || undefined })
    }).then(function (r) {
      if (r.status === "delivered" || r.delivery) return hasil(id, latar, order, r.delivery);
      if (r.refund_needed || r.status === "refund_needed") {
        status(latar, "Pembayaranmu sudah masuk, tapi produknya gagal terkirim. Dana kamu akan kami kembalikan — DM @arvsupply di TikTok dengan email/WA pembelianmu ya, ordermu sudah tercatat untuk refund.");
        return;
      }
      if (n < 40) return setTimeout(function () { kirim(id, latar, order, n + 1); }, 3000);
      status(latar, "Pembayaranmu sudah masuk, produk masih disiapkan. Buka lagi halaman ini sebentar lagi, atau DM @arvsupply di TikTok dengan email/WA pembelianmu.");
    }).catch(function () {
      if (n < 40) setTimeout(function () { kirim(id, latar, order, n + 1); }, 3000);
    });
  }

  function hasil(id, latar, order, delivery) {
    latar.querySelector("#pa-bayar").hidden = true;
    var teks = typeof delivery === "string" ? delivery : JSON.stringify(delivery, null, 2);
    var h = latar.querySelector("#pa-hasil");
    h.innerHTML = '<div id="pa-status">✅ Terkirim! Simpan baik-baik, garansi 1 jam sejak sekarang.</div><div id="pa-kirim"></div>' +
      '<button type="button" id="pa-beli">Salin produkku</button>';
    h.querySelector("#pa-kirim").textContent = teks || "Token terkirim ke kode tujuanmu.";
    h.querySelector("#pa-beli").addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(teks || "");
      this.textContent = "Tersalin ✓";
    });
    order.delivered = true;
    simpan(order);
    /* Masuk Vault: kartu Produk AI tampil 24 jam di tab Vault dengan
       format akun + tombol salin, buat pembeli yang lupa login. */
    if (window.__paVaultSimpan) {
      window.__paVaultSimpan({ order_id: order.order_id, product: id, delivery: teks, delivered_at: Date.now() });
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var m = /\/katalog\/(akun-claude-muse|boost-token-muse)\/?$/.exec(a.getAttribute("href") || "");
    if (m) { e.preventDefault(); buka(m[1]); }
  });
  window.__paBuka = buka;

  /* Pulihkan order terakhir (<24 jam): kalau sudah paid tapi produk
     belum tampil, kirim/tampilkan lagi. */
  var lama = ambil();
  if (lama && lama.order_id && PRODUK[lama.product] && Date.now() - (lama.at || 0) < 864e5) {
    fn("check-order?order_id=" + encodeURIComponent(lama.order_id) + "&buyer_contact=" + encodeURIComponent(lama.contact || ""))
      .then(function (r) {
        if (r.status !== "paid") return;
        if (!lama.delivered) return buka(lama.product, lama);
        /* Sudah terkirim tapi belum tentu masuk Vault (pembelian lama):
           ambil lagi kirimannya dari server (idempoten, tidak order
           ulang) lalu simpan ke Vault tanpa membuka lembar. */
        fn("nuvio-fulfill", {
          method: "POST",
          body: JSON.stringify({ order_id: lama.order_id, quantity: 1, target_code: lama.target_code || undefined })
        }).then(function (f) {
          var teks = typeof f.delivery === "string" ? f.delivery : (f.delivery ? JSON.stringify(f.delivery) : "");
          if (teks && window.__paVaultSimpan) {
            window.__paVaultSimpan({ order_id: lama.order_id, product: lama.product, delivery: teks, delivered_at: lama.at || Date.now() });
          }
        }).catch(function () {});
      })
      .catch(function () {});
  }
})();
