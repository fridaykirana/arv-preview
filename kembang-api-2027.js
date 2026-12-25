/* Overlay Kembang Api Tahun Baru 2026 -> 2027 (preview, 25 Des 2026 - 1 Jan 2027).
   HANYA menambah canvas kembang api: di atas background+parallax (.tb-parallax
   z-index:-1, canvas ini sesudahnya di DOM dengan z-index sama), di bawah semua
   konten utama/kartu/tab. pointer-events:none, tidak menangkap sentuhan.
   Dicabut 1 Jan 2027 malam; penjaga tanggal di bawah membuat overlay mati
   sendiri sesudah 1 Jan 2027 23.59 WIB bila pencabutan terlewat. */
(function () {
  "use strict";
  if (Date.now() > Date.parse("2027-01-01T23:59:59+07:00")) return;
  if (document.getElementById("kembang-api-2027")) return;

  var q = new URLSearchParams(location.search);
  var fase = q.get("kembang"); // untuk QC screenshot: 2026 | ledak | 2027 | diam
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function siang() { return document.documentElement.classList.contains("tema-siang"); }

  var cv = document.createElement("canvas");
  cv.id = "kembang-api-2027";
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
  var parallax = document.querySelector(".tb-parallax");
  if (parallax && parallax.parentNode) parallax.parentNode.insertBefore(cv, parallax.nextSibling);
  else document.body.insertBefore(cv, document.body.firstChild);

  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); // ringan di HP low-end
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    susunAngka();
  }

  // Palet emas/merah ARV + aksen tahun baru. Siang lebih pekat supaya terlihat di krem.
  var PALET = {
    malam: ["#ffd166", "#ff8c42", "#ff4d6d", "#f4f1e8", "#6ee7ff", "#b388ff"],
    siang: ["#d7263d", "#e07b00", "#c77400", "#1c6e8c", "#7b2d8b", "#1e8c5a"]
  };
  function warna(i) { var p = siang() ? PALET.siang : PALET.malam; return p[i % p.length]; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var acak = mulberry(2027); // deterministik: bentuk angka sama tiap muat

  /* Angka tahun dari partikel kembang api: titik diambil dari bentuk huruf
     angka (canvas tersembunyi), partikel menyusun 2026 -> meledak -> 2027. */
  function titikAngka(teks) {
    var c = document.createElement("canvas"); c.width = 340; c.height = 110;
    var g = c.getContext("2d");
    g.font = "900 84px Archivo, Arial, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(teks, 170, 58);
    var d = g.getImageData(0, 0, 340, 110).data, pts = [], langkah = 5;
    for (var y = 0; y < 110; y += langkah) for (var x = 0; x < 340; x += langkah) {
      if (d[(y * 340 + x) * 4 + 3] > 128) pts.push({ x: (x - 170) / 340, y: (y - 58) / 110 });
    }
    return pts;
  }
  var P26 = titikAngka("2026"), P27 = titikAngka("2027");
  var N = Math.min(320, Math.max(P26.length, P27.length));
  var angka = [];
  for (var i = 0; i < N; i++) {
    angka.push({
      a: P26[(i * P26.length / N) | 0], b: P27[(i * P27.length / N) | 0],
      sx: (acak() - 0.5) * 1.5, sy: (acak() - 0.5) * 2.6,
      dx: (acak() - 0.5) * 2.4, dy: (acak() - 0.72) * 2.2,
      tunda: acak() * 0.35, fase: acak() * 6.28,
      wi: (acak() * 6) | 0, r: 1.5 + acak() * 1.3
    });
  }
  var lebarAngka = 0, tinggiAngka = 0, pusatX = 0, pusatY = 0;
  function susunAngka() {
    lebarAngka = Math.min(196, W * 0.52);
    tinggiAngka = lebarAngka * 110 / 340;
    pusatX = W / 2;
    // Langit di bawah header, di atas headline hero.
    var header = document.querySelector("header");
    pusatY = (header ? header.getBoundingClientRect().bottom : 50) + 58;
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function easeOut(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); }

  // Garis waktu momen tahun (detik):
  // 0.0-1.5 berkumpul membentuk 2026 | 1.5-2.9 2026 menyala
  // 2.9-3.7 meledak berhamburan      | 3.7-5.1 berkumpul membentuk 2027
  // 5.1-7.0 2027 menyala             | 7.0-8.4 memudar naik, hilang halus
  function gambarAngka(t) {
    if (t > 8.4) return;
    var s = siang();
    for (var j = 0; j < angka.length; j++) {
      var p = angka[j], x, y, alpha;
      var ax = pusatX + p.a.x * lebarAngka, ay = pusatY + p.a.y * tinggiAngka;
      var bx = pusatX + p.b.x * lebarAngka, by = pusatY + p.b.y * tinggiAngka;
      if (t < 2.9) {
        var k = ease((t - p.tunda) / 1.15);
        x = pusatX + p.sx * lebarAngka + (ax - (pusatX + p.sx * lebarAngka)) * k;
        y = pusatY + p.sy * tinggiAngka + (ay - (pusatY + p.sy * tinggiAngka)) * k;
        alpha = 0.25 + 0.75 * k;
      } else if (t < 3.7) {
        var e = easeOut((t - 2.9) / 0.8);
        x = ax + p.dx * lebarAngka * 0.42 * e;
        y = ay + p.dy * tinggiAngka * 1.5 * e + 46 * e * e;
        alpha = 1 - 0.35 * e;
      } else if (t < 7.0) {
        var ex = ax + p.dx * lebarAngka * 0.42, ey = ay + p.dy * tinggiAngka * 1.5 + 46;
        var g = ease((t - 3.7 - p.tunda) / 1.05);
        x = ex + (bx - ex) * g; y = ey + (by - ey) * g;
        alpha = 0.65 + 0.35 * g;
      } else {
        var f = (t - 7.0) / 1.4;
        x = bx + Math.sin(p.fase) * 6 * f; y = by - 34 * f;
        alpha = 1 - f;
      }
      var kelip = 0.72 + 0.28 * Math.sin(t * 7 + p.fase * 3);
      ctx.globalAlpha = Math.max(0, alpha * kelip) * (s ? 0.95 : 1);
      ctx.fillStyle = warna(p.wi);
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
      if (!s) {
        ctx.globalAlpha *= 0.75; ctx.fillStyle = "#fff8e7";
        ctx.beginPath(); ctx.arc(x, y, p.r * 0.42, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* Kembang api sesekali di latar */
  var MAKS = 110, partikel = [], roket = [];
  function ledak(x, y, besar) {
    var n = besar ? 42 : 28, wi = (Math.random() * 6) | 0;
    for (var i = 0; i < n && partikel.length < MAKS; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.25;
      var v = (besar ? 2.6 : 1.9) * (0.45 + Math.random() * 0.75);
      partikel.push({
        x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        hidup: 1, luruh: 0.008 + Math.random() * 0.01,
        wi: Math.random() < 0.25 ? (Math.random() * 6) | 0 : wi,
        r: 1.9 + Math.random() * 1.9
      });
    }
  }
  function luncur() {
    roket.push({
      x: W * (0.12 + Math.random() * 0.76), y: H + 6,
      vy: -(6.2 + Math.random() * 2.2), targetY: H * (0.10 + Math.random() * 0.34),
      wi: (Math.random() * 6) | 0
    });
  }
  function gambarLatar(dt) {
    var s = siang(), i, p, r;
    for (i = roket.length - 1; i >= 0; i--) {
      r = roket[i]; r.y += r.vy * dt;
      ctx.globalAlpha = 0.9; ctx.fillStyle = warna(r.wi);
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillRect(r.x - 0.7, r.y, 1.4, 12);
      if (r.y <= r.targetY) { ledak(r.x, r.y, Math.random() < 0.3); roket.splice(i, 1); }
    }
    for (i = partikel.length - 1; i >= 0; i--) {
      p = partikel[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.022 * dt; p.vx *= 0.992;
      p.hidup -= p.luruh * dt;
      if (p.hidup <= 0) { partikel.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.hidup, 0) * (s ? 0.9 : 1);
      ctx.strokeStyle = warna(p.wi); ctx.lineWidth = p.r * p.hidup + 0.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p.x - p.vx * 3.2, p.y - p.vy * 3.2); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.fillStyle = warna(p.wi);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.hidup + 0.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function gambar(t, dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = siang() ? "source-over" : "lighter";
    gambarLatar(dt);
    gambarAngka(t);
    ctx.globalCompositeOperation = "source-over";
  }

  resize();
  addEventListener("resize", function () { resize(); if (fase || reduce) gambarBeku(); });

  function gambarBeku() {
    var t = fase === "2026" ? 2.2 : fase === "ledak" ? 3.35 : fase === "diam" ? 9.5 : 6.0;
    if (fase === "diam" || !fase) {
      ledak(W * 0.18, H * 0.13, true); ledak(W * 0.84, H * 0.24, true);
      ledak(W * 0.58, H * 0.08, false); ledak(W * 0.30, H * 0.42, false);
      ledak(W * 0.88, H * 0.54, false);
      for (var s = 0; s < 17; s++) partikel.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.022; p.hidup -= p.luruh;
      });
    }
    gambar(t, 0);
  }
  if (fase || reduce) { gambarBeku(); return; }

  var mulai = performance.now(), terakhir = mulai, jeda = 2600, sudahLedak = false;
  function frame(now) {
    var dt = Math.min((now - terakhir) / 16.7, 3); terakhir = now;
    if (!document.hidden) { // tab tidak aktif: berhenti menggambar
      var t = (now - mulai) / 1000;
      if (!sudahLedak && t >= 2.9) {
        ledak(W * 0.16, H * 0.16, true); ledak(W * 0.86, H * 0.14, true);
        sudahLedak = true;
      }
      jeda -= 16.7 * dt;
      if (t > 8.4 && jeda <= 0 && roket.length < 2) {
        luncur(); jeda = 1800 + Math.random() * 2600;
      }
      gambar(t, dt);
    } else {
      mulai += 16.7 * dt; // momen tahun ikut berhenti saat tab disembunyikan
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
