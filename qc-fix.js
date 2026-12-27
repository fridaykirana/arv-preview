/* Perbaikan QC regresi 24 Des malam (SW v85): gate TikTok saja,
   admin pisah, ref affiliator, NaN countdown, fallback gagal muat,
   */
(function () {
  var base = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
  if (new URLSearchParams(location.search).has("admin")) {
    location.replace(base + "/admin-upload.html");
    return;
  }
  function bersihkan() {
    document.querySelectorAll("a").forEach(function (a) {
      if (a.textContent.trim() === "Admin") a.remove();
    });
    var bx = document.getElementById("gate-btn-x");
    if (bx) bx.remove();
    var hint = document.getElementById("gate-hint");
    if (hint && /follow X/i.test(hint.textContent))
      hint.textContent = "Tombol download menyala sesudah follow TikTok selesai.";
  }
  bersihkan();
  setTimeout(bersihkan, 800);
  setTimeout(bersihkan, 2500);

  /* Kode affiliator dari link ?ref= : tampilkan, isi kolom voucher
     sekali saat kolom muncul, jangan isi ulang sesudah pembeli
     mengubah/menghapusnya sendiri. */
  var ref = new URLSearchParams(location.search).get("ref");
  if (ref && /^[A-Za-z0-9]{3,20}$/.test(ref)) {
    ref = ref.toUpperCase();
    try { localStorage.setItem("arv-ref", ref); } catch (e) {}
    var chip = document.createElement("div");
    chip.id = "qc-ref";
    chip.textContent = "Kode " + ref + " terpasang";
    document.body.appendChild(chip);
    setTimeout(function () { chip.remove(); }, 6000);
    var sudahIsi = false, batas = Date.now() + 60000;
    var iv = setInterval(function () {
      if (sudahIsi || Date.now() > batas) { clearInterval(iv); return; }
      document.querySelectorAll("input").forEach(function (i) {
        if (!sudahIsi && /voucher|kode/i.test(i.placeholder || "") && !i.value) {
          i.value = ref;
          i.dispatchEvent(new Event("input", { bubbles: true }));
          sudahIsi = true;
        }
      });
    }, 700);
  }

  /* Countdown jangan pernah menampilkan NaN ke pembeli. */
  setInterval(function () {
    document.querySelectorAll("[id*='count'],[class*='count'],[class*='timer'],[class*='hitung']")
      .forEach(function (e) {
        if (e.children.length === 0 && /NaN/.test(e.textContent))
          e.textContent = e.textContent.replace(/NaN:NaN:NaN/g, "--:--:--").replace(/NaN/g, "--");
      });
  }, 1000);


  /* Gagal muat jaringan lemah: halaman detail/katalog lama yang
     isinya nyaris kosong sesudah 8 detik diberi jalan coba lagi,
     bukan dibiarkan kosong. */
  setTimeout(function () {
    if (document.querySelector(".qc-err")) return;
    var txt = (document.body.innerText || "").trim();
    var detailKosong = location.pathname.indexOf("/katalog/") > -1 && txt.length < 600;
    var katalogStuck = /MEMUAT/.test(txt) && txt.length < 500;
    if (detailKosong || katalogStuck) {
      var d = document.createElement("div");
      d.className = "qc-err";
      d.innerHTML = "<h2>Gagal memuat, jaringan lagi lemah.</h2><p>Coba lagi ya.</p>" +
        "<button type='button' onclick='location.reload()'>Coba lagi</button>";
      document.body.prepend(d);
    }
  }, 8000);
})();

/* Perbaikan audit preview 25 Des 2026 (SW v108). */
(function () {
  /* P5 tombol Buka Vault telur di beranda: pembelian-terakhir.js
     tidak dimuat di index, jadi ARVPeti kosong dan tombolnya mati.
     Cadangan: buka tab Vault aplikasi langsung. */
  if (!window.ARVPeti) {
    window.ARVPeti = {
      bukaHadiah: function () {
        if (window.ARVTampilLayar) window.ARVTampilLayar("peti");
        else {
          var b = document.querySelector('.bar-bawah [data-tab="peti"]');
          if (b) b.click();
        }
      }
    };
  }
  /* S6 tombol Beli Bundle di slider isi bundle: saat Flash tutup
     tombolnya terkunci + label jam buka, sama seperti bar bawah;
     klik tanpa umpan balik tidak boleh terjadi lagi. */
  setInterval(function () {
    var kosong0 = document.getElementById("kosong");
    var panels0 = document.getElementById("panels");
    if (kosong0 && panels0)
      panels0.style.display = kosong0.style.display === "block" ? "none" : "";
    var beli = document.getElementById("btn-beli");
    if (!beli) return;
    document.querySelectorAll(".tb-bundle-beli").forEach(function (b) {
      if (beli.disabled) {
        var label = (beli.textContent || "").trim();
        b.disabled = true;
        b.setAttribute("aria-disabled", "true");
        if (label && b.textContent !== label) b.textContent = label;
      } else if (b.disabled) {
        b.disabled = false;
        b.removeAttribute("aria-disabled");
        b.textContent = "Beli Bundle — Rp9.800";
      }
    });
    /* S7 kosong pencarian: panel kategori kosong disembunyikan
       supaya teks "Tidak ada skill" tampil di layar, bukan
       terdorong jauh ke bawah panel kosong. */
    var kosong = document.getElementById("kosong");
    var panels = document.getElementById("panels");
    if (kosong && panels) {
      var tampil = kosong.style.display === "block";
      panels.style.display = tampil ? "none" : "";
    }
  }, 700);
})();

/* Perbaikan putaran kedua 25 Des 2026 (SW v109). */
(function () {
  /* S4 header sticky dapat latar saat halaman digeser. */
  var headers = document.querySelectorAll("header,.site-header");
  if (headers.length) {
    var cekScroll = function () {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      headers.forEach(function (h) { h.classList.toggle("qc-scrolled", y > 8); });
    };
    addEventListener("scroll", cekScroll, { passive: true });
    cekScroll();
  }
  /* S3 kill feed jangan menutupi CTA hero: selama baris harga +
     tombol Lihat detail/Beli hero terlihat, feed disembunyikan. */
  var feed = document.getElementById("kf-feed");
  if (feed) {
    // Slider hero dibangun ulang sesudah data katalog datang, jadi
    // elemen CTA berganti: periksa elemen terkini berkala, jangan
    // mengamati satu elemen yang bisa terlepas dari DOM.
    var cekFeed = function () {
      var cta = document.querySelector(".priceline");
      var terlihat = false;
      if (cta && document.body.dataset.layar !== "katalog") {
        var r = cta.getBoundingClientRect();
        terlihat = r.height > 0 && r.bottom > 0 && r.top < innerHeight;
      }
      feed.classList.toggle("qc-kf-sembunyi", terlihat);
    };
    cekFeed();
    setInterval(cekFeed, 700);
    addEventListener("scroll", cekFeed, { passive: true });
  }
})();

/* Keyglow FREE FIRST 10: kartu katalog mengikuti sisa kuota resmi.
   Detail sudah Rp0 + label sisa; kartu statis masih Rp7.000 (27 Des). */
(function () {
  function terapkan(sisa) {
    if (!(sisa > 0)) return;
    var en = location.pathname.indexOf("/en/") !== -1;
    document.querySelectorAll("article.kecil-card").forEach(function (card) {
      if (!card.querySelector('a[href*="keyglow-lirik-media"]')) return;
      if (card.dataset.keyglowFree) return;
      card.dataset.keyglowFree = "1";
      card.querySelectorAll("*").forEach(function (el) {
        if (el.children.length) return;
        var t = el.textContent.trim();
        if (t === "Beli — Rp7.000" || t === "Buy — $1.25" || t === "Pay with crypto") el.textContent = en ? "Get it free" : "Ambil Gratis";
        else if (t === "-88%") el.textContent = "-100%";
        else if (t === "Rp7.000" || t === "$1.25") el.textContent = en ? "FREE" : "GRATIS";
      });
      var badge = document.createElement("div");
      badge.textContent = en ? ("FREE FIRST 10 · " + sisa + "/10 left") : ("GRATIS 10 PERTAMA · Sisa " + sisa + "/10");
      badge.style.cssText = "background:#C81F1E;color:#fff;font-weight:800;font-size:11px;padding:4px 8px;border-radius:8px;margin:6px 0;text-align:center";
      var btn = card.querySelector("a.btn-beli, a.kecil-beli");
      if (btn && btn.parentNode) btn.parentNode.insertBefore(badge, btn);
    });
  }
  fetch("https://ekqkzxsamvstdxmxqrsf.supabase.co/functions/v1/free-quota-stock?product=keyglow-lirik-media")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var sisa = Number(d && d.remaining) || 0;
      terapkan(sisa);
      [800, 2000, 4000].forEach(function (ms) { setTimeout(function () { terapkan(sisa); }, ms); });
    })
    .catch(function () {});
})();
