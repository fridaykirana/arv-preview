/* Vault Produk AI: kartu Akun Muse / Boost Token di tab Vault.
   Pembelian Produk AI yang sudah terkirim tampil 24 jam di perangkat
   ini (seperti Peti paid), lengkap email akun dan tombol salin email, supaya pembeli yang lupa login bisa lihat lagi.
   Data hanya di localStorage browser pembeli; tidak ada akun yang
   dikirim ke mana pun dari file ini. */
(function () {
  "use strict";
  var KUNCI = "arv-produk-ai-vault";
  var SEHARI = 864e5;
  var NAMA = {
    "akun-claude-muse": "Akun Muse + 1B token",
    "boost-token-muse": "Boost Token Muse"
  };

  var gaya = document.createElement("style");
  gaya.textContent = [
    "#pa-vault-seksi{margin:0 0 18px}",
    ".pa-vault-kartu{background:#13233a;color:#fffef9;border:1px solid rgba(255,200,26,.55);border-radius:16px;padding:16px;margin:0 0 12px;box-sizing:border-box}",
    "html.tema-siang .pa-vault-kartu,body.tema-siang .pa-vault-kartu{background:#fffef9;color:#13233a}",
    ".pa-vault-kartu h3{margin:0 0 4px;font-size:17px;line-height:1.25}",
    ".pa-vault-meta{font-size:12.5px;opacity:.78;line-height:1.55;margin:0 0 10px}",
    ".pa-vault-akun{background:rgba(255,200,26,.13);border:1px solid rgba(255,200,26,.55);border-radius:12px;padding:12px;font-size:13.5px;line-height:1.6;word-break:break-all;white-space:pre-wrap;margin:0 0 10px;font-family:ui-monospace,Menlo,Consolas,monospace}",
    ".pa-vault-aksi{display:flex;gap:8px;flex-wrap:wrap}",
    ".pa-vault-salin{flex:1 1 150px;border:0;border-radius:11px;padding:13px 10px;font-size:14.5px;font-weight:800;background:#c81f1e;color:#fff;cursor:pointer;font-family:inherit}",
    ".pa-vault-mailbox{flex:1 1 120px;border-radius:11px;padding:13px 10px;font-size:14.5px;font-weight:800;background:transparent;color:inherit;border:1.5px solid rgba(255,200,26,.8);cursor:pointer;font-family:inherit;text-align:center;text-decoration:none;box-sizing:border-box}",
    ".pa-vault-expand{display:block;width:100%;margin:12px 0 0;border:0;background:transparent;color:inherit;font-family:inherit;font-size:13.5px;font-weight:800;text-align:left;padding:10px 2px;cursor:pointer}",
    ".pa-vault-expand .pa-vault-panah{display:inline-block;transition:transform .25s ease}",
    ".pa-vault-expand[aria-expanded='true'] .pa-vault-panah{transform:rotate(180deg)}",
    ".pa-vault-cara{font-size:12.5px;opacity:.85;line-height:1.6;margin:4px 0 0;padding-left:18px}",
    ".pa-vault-cara li{margin:0 0 3px}",
    ".pa-vault-aman{font-size:12.5px;opacity:.78;line-height:1.55;margin:8px 0 0}"
  ].join("");
  document.head.appendChild(gaya);

  function baca() {
    try {
      var a = JSON.parse(localStorage.getItem(KUNCI) || "[]");
      if (!Array.isArray(a)) return [];
      var kini = Date.now();
      return a.filter(function (e) {
        return e && e.delivery && kini - (e.delivered_at || 0) < SEHARI;
      });
    } catch (e) { return []; }
  }
  function tulis(a) {
    try { localStorage.setItem(KUNCI, JSON.stringify(a.slice(0, 20))); } catch (e) {}
  }

  /* Dipanggil produk-ai.js sesudah server menyatakan delivered.
     Satu kartu per order, jadi pembeli yang beli banyak akun
     (mis. 2-3 akun) melihat semuanya, bukan tertimpa yang terakhir. */
  window.__paVaultSimpan = function (entry) {
    if (!entry || !entry.order_id || !entry.delivery) return;
    var a = baca().filter(function (e) { return e.order_id !== entry.order_id; });
    a.unshift({
      order_id: entry.order_id,
      product: entry.product,
      delivery: String(entry.delivery),
      delivered_at: entry.delivered_at || Date.now()
    });
    tulis(a);
    gambar();
  };

  function jam(ts) {
    return new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).replace(":", ".");
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  /* Delivery asli formatnya: email |tempmail.plus
     Situs tempmail.plus membaca alamat sesudah tanda tanya di URL
     (terbukti dari index.js situs itu sendiri, readEmail), jadi
     https://tempmail.plus/?email@domain langsung membuka inbox
     alamat itu. @ harus tetap apa adanya, jangan di-encode. */
  function emailAkun(teks) {
    var m = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.exec(teks || "");
    return m ? m[0] : "";
  }
  function formatSalin(teks) {
    var email = emailAkun(teks);
    return email || String(teks || "");
  }
  function linkMailbox(teks) {
    var email = emailAkun(teks);
    return email ? "https://tempmail.plus/?" + email : "";
  }

  function kartu(e) {
    var nama = NAMA[e.product] || "Produk AI";
    var garansiSampai = e.delivered_at + 36e5;
    var tampilSampai = e.delivered_at + SEHARI;
    var link = linkMailbox(e.delivery);
    var format = formatSalin(e.delivery);
    var d = document.createElement("div");
    d.className = "pa-vault-kartu";
    d.innerHTML =
      "<h3>" + esc(nama) + "</h3>" +
      '<p class="pa-vault-meta">Terkirim jam ' + jam(e.delivered_at) +
      " WIB &middot; garansi 1 jam sampai jam " + jam(garansiSampai) +
      " WIB &middot; kartu ini tampil sampai jam " + jam(tampilSampai) + " WIB besok.</p>" +
      '<div class="pa-vault-akun"></div>' +
      '<div class="pa-vault-aksi">' +
      '<button type="button" class="pa-vault-salin">Salin email</button>' +
      (link ? '<a class="pa-vault-mailbox" target="_blank" rel="noopener">Buka mailbox</a>' : "") +
      "</div>" +
      (link ?
        '<button type="button" class="pa-vault-expand" aria-expanded="false">Cara login <span class="pa-vault-panah">&#9662;</span></button>' +
        '<div class="pa-vault-tutor" hidden>' +
        '<ol class="pa-vault-cara">' +
        "<li>Buka muse.ai, login pakai email di atas.</li>" +
        "<li>Muse minta kode OTP yang masuk ke mailbox. Klik Buka mailbox di atas, inbox emailmu langsung terbuka.</li>" +
        "<li>Salin kode OTP-nya. Belum muncul? Tunggu sebentar lalu refresh.</li>" +
        "<li>Balik ke muse.ai, tempel kodenya. Selesai login, pakai VPN US supaya bisa buat video.</li>" +
        "</ol>" +
        '<p class="pa-vault-aman">Simpan email ini baik-baik, jangan dibagikan ke orang lain.</p>' +
        "</div>"
        : "");
    d.querySelector(".pa-vault-akun").textContent = format;
    var salin = d.querySelector(".pa-vault-salin");
    salin.addEventListener("click", function () {
      function beres() { salin.textContent = "Tersalin ✓"; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(format).then(beres, function () { salin.textContent = "Salin manual ya"; });
      } else {
        var ta = document.createElement("textarea");
        ta.value = format; document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); beres(); } catch (err) { salin.textContent = "Salin manual ya"; }
        ta.remove();
      }
    });
    if (link) {
      d.querySelector(".pa-vault-mailbox").href = link;
      var expand = d.querySelector(".pa-vault-expand");
      var tutor = d.querySelector(".pa-vault-tutor");
      expand.addEventListener("click", function () {
        var terbuka = expand.getAttribute("aria-expanded") === "true";
        expand.setAttribute("aria-expanded", terbuka ? "false" : "true");
        tutor.hidden = terbuka;
      });
    }
    return d;
  }


  /* Demo preview saja: ?demo-vault=1 mengisi kartu contoh berisi
     email tes bos sendiri supaya bisa dicoba di HP. File ini hanya
     ada di preview, tidak dipasang ke live. */
  try {
    if (/[?&]demo-vault=1(&|$)/.test(location.search)) {
      var sisa = baca().filter(function (e) { return e.order_id !== "demo-tes-bos"; });
      sisa.unshift({ order_id: "demo-tes-bos", product: "akun-claude-muse",
        delivery: "atmb11x5j7@any.pink |tempmail.plus", delivered_at: Date.now() - 6 * 60000 });
      tulis(sisa);
      setTimeout(function () {
        var t = document.querySelector("[data-tab='peti']");
        if (t) t.click(); gambar();
      }, 900);
    }
  } catch (e) {}

  var menggambar = false;
  function gambar() {
    var wadah = document.getElementById("peti-layar-isi");
    if (!wadah || menggambar) return;
    var daftar = baca();
    var lama = document.getElementById("pa-vault-seksi");
    if (!daftar.length) { if (lama) lama.remove(); return; }
    menggambar = true;
    var seksi = document.createElement("div");
    seksi.id = "pa-vault-seksi";
    var judul = document.createElement("div");
    judul.className = "tb-seksi";
    judul.textContent = "PRODUK AI KAMU";
    seksi.appendChild(judul);
    daftar.forEach(function (e) { seksi.appendChild(kartu(e)); });
    if (lama) lama.replaceWith(seksi); else wadah.insertBefore(seksi, wadah.firstChild);
    menggambar = false;
  }

  /* Isi Vault digambar ulang oleh tema setiap tab dibuka; jaga kartu
     Produk AI tetap menempel di atas sesudah gambar ulang itu. */
  function awasi() {
    var wadah = document.getElementById("peti-layar-isi");
    if (!wadah) return setTimeout(awasi, 500);
    gambar();
    new MutationObserver(function () {
      if (!document.getElementById("pa-vault-seksi") && baca().length) gambar();
    }).observe(wadah, { childList: true });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", awasi);
  } else awasi();
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-tab='peti']");
    if (t) setTimeout(gambar, 350);
  });
})();
