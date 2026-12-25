/* Perbaikan QC regresi 24 Des malam (SW v85): gate TikTok saja,
   admin pisah, ref affiliator, NaN countdown, fallback gagal muat,
   info Bundle Spesial Natal yang benar. */
(function () {
  var base = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
  if (new URLSearchParams(location.search).has("admin")) {
    location.replace(base + "/dashboard-vue/");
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

  /* Bundle Spesial Natal: info benar 6 skill, jendela 25 Des 00.00
     sampai 26 Des 00.00 WIB, tombol beli terkunci di luar jendela
     (server juga menolak; ini supaya pembeli tidak menabrak error). */
  if (location.pathname.indexOf("spesial-natal") > -1) {
    var buka = Date.UTC(2026, 11, 24, 17, 0, 0);
    var tutup = Date.UTC(2026, 11, 25, 17, 0, 0);
    var box = document.createElement("div");
    box.className = "qc-natal";
    var status = Date.now() < buka
      ? "Dibuka 25 Des jam 00.00 WIB — sampai 26 Des jam 00.00 WIB."
      : Date.now() < tutup
        ? "Sedang dibuka — ditutup 26 Des jam 00.00 WIB."
        : "Promo Natal sudah berakhir 26 Des jam 00.00 WIB.";
    box.innerHTML = "<strong>🎄 Bundle Spesial Natal — 6 skill sekaligus</strong>" +
      "<p>Lirik Coding v2, 3D Social Lirik, Dynamic Island WA Lirik, Keyglow Lirik Media, " +
      "BloodRed NCS Lyric Video, dan Intro Iklan Produk. Rp14.700 dari total satuan Rp44.200 (hemat 67%), pool 20.</p>" +
      "<p>" + status + " Voucher Telur Misteri tidak berlaku untuk bundle; kode affiliator tetap bisa dipakai.</p>";
    var wadah = document.querySelector("#download-view") || document.body;
    wadah.prepend(box);
    var kunci = setInterval(function () {
      var diLuar = Date.now() < buka || Date.now() >= tutup;
      document.querySelectorAll("#btn-beli,#btn-continue-pay").forEach(function (b) {
        if (diLuar && !b.dataset.qcNatalKunci) {
          b.dataset.qcNatalKunci = "1";
          b.disabled = true;
          b.textContent = Date.now() < buka ? "Dibuka 25 Des Jam 00.00" : "Promo Berakhir";
        }
      });
      if (!diLuar) clearInterval(kunci);
    }, 700);
    setTimeout(function () { clearInterval(kunci); }, 30000);
  }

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
  /* S5 Bundle Natal: countdown tutup + sisa stok live di detail dan
     kartu beranda; kartu beranda hilang sesudah 26 Des 00.00 WIB. */
  var tutupNatal = Date.UTC(2026, 11, 25, 17, 0, 0);
  var kotak = document.querySelector(".qc-natal");
  var kartu = document.querySelector(".flash-natal");
  if (kotak || kartu) {
    var countEl = null, stokEl = null, countKartu = null, stokKartu = null;
    if (kotak && !kotak.querySelector(".qc-natal-live")) {
      var live = document.createElement("p");
      live.className = "qc-natal-live";
      live.innerHTML = '<span class="qc-natal-count">Menghitung…</span>' +
        '<span class="qc-natal-stok">Sisa …/20</span>';
      kotak.appendChild(live);
      countEl = live.querySelector(".qc-natal-count");
      stokEl = live.querySelector(".qc-natal-stok");
    }
    if (kartu && !kartu.querySelector(".tb-count")) {
      countKartu = document.createElement("span");
      countKartu.className = "tb-count";
      stokKartu = document.createElement("span");
      stokKartu.className = "tb-stok";
      stokKartu.textContent = "Sisa …/20";
      kartu.appendChild(countKartu);
      kartu.appendChild(stokKartu);
    }
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var tick = function () {
      var sisa = tutupNatal - Date.now();
      if (sisa <= 0) {
        if (countEl) countEl.textContent = "Promo sudah berakhir";
        if (kartu) kartu.style.setProperty("display", "none", "important");
        return false;
      }
      var t = Math.floor(sisa / 1000);
      var jam = pad(Math.floor(t / 3600)) + ":" + pad(Math.floor(t % 3600 / 60)) +
        ":" + pad(t % 60);
      if (countEl) countEl.textContent = "Ditutup dalam " + jam;
      if (countKartu) countKartu.innerHTML = "<small>Ditutup dalam</small><b>" + jam + "</b>";
      return true;
    };
    if (tick()) {
      var iv = setInterval(function () { if (!tick()) clearInterval(iv); }, 1000);
    }
    fetch("https://ekqkzxsamvstdxmxqrsf.supabase.co/functions/v1/bundle-stock?product=spesial-natal",
      { headers: { apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE" } })
      .then(function (r) { return r.json(); })
      .then(function (e) {
        if (!e || typeof e.remaining !== "number") return;
        var limit = Number.isInteger(e.limit) && e.limit > 0 ? e.limit : 20;
        var teks = "Sisa " + Math.max(0, Math.min(e.remaining, limit)) + "/" + limit;
        if (stokEl) stokEl.textContent = teks;
        if (stokKartu) stokKartu.textContent = teks;
        if (e.open === false && Date.now() >= tutupNatal && kartu)
          kartu.style.setProperty("display", "none", "important");
      }).catch(function () {});
  }
})();
