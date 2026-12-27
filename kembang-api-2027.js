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

  /* SFX nempel ke efek visual (koreksi bos 25 Des 21:08 WIB): bunyi dipicu
     persis saat roket meluncur / ledakan visualnya, tidak terikat pause
     ambience. Browser HP menahan autoplay, jadi AudioContext baru dibuat
     dan file dimuat sesudah sentuhan pertama pengunjung.
     Sumber: pilihan bos 25 Des 21:35 WIB (Mixkit dinilai jelek),
     YouTube "Fireworks Green Screen Effect" Green Screen Lab
     https://youtu.be/ZAfuoX3aUJ8 -> besar (ledakan 1,8 dtk + ekor),
     kecil (ledakan 0,4 dtk), crackle (ekor 2,7 dtk). Mono 64kbps,
     total +-47 KB. Siulan sintetis dihapus 25 Des 21:50 WIB (bos:
     bikin jelek) — SFX hanya file pilihan bos.
     26 Des 05:09 WIB bos: volume siulan kurangi 50%, ledakan sudah pas.
     Siulan ternyata isi file itu sendiri: kecil = siulan 4400->3170 Hz
     sepanjang file, besar = siulan ~2700-2880 Hz 0-0,5 dtk mengelilingi
     ledakan. File -116: pita siulan saja diredam -6 dB (rasio terukur
     0,485), ledakan utuh (RMS -0,28 dB murni encode), crackle sama
     persis hanya ganti nama. Besar/kecil di-encode 192kbps supaya
     ledakan tidak ikut turun karena encode ulang. */
  /* Perbaikan 25 Des 21:14 WIB (bos: tidak ada suaranya): gain lama terlalu
     kecil untuk speaker HP (ledakan latar puncak efektif -22 dB, crackle
     -40 dB, whistle -35 dB, kalah ambience), AudioContext tidak di-resume
     saat dibuat sehingga bisa lahir suspended dan cue terjadwal tidak
     pernah bunyi, dan cue dibuang sampai ketiga buffer selesai dimuat.
     Sekarang: master gain + kompresor, gain cue jelas terdengar, context
     di-unlock di dalam gestur sentuhan, file diunduh duluan saat halaman
     dimuat, dan tiap buffer boleh bunyi sendiri begitu siap. */
  var sfxCtx = null, sfxMaster = null, sfxBuf = {}, sfxTerakhir = {}, sfxHitung = 0;
  var sfxBase = (document.currentScript && document.currentScript.src || location.href)
    .replace(/[^/]*$/, "");
  // Unduh file duluan (bukan audio, tidak kena blokir autoplay) supaya
  // sesudah sentuhan pertama tinggal decode dan langsung bisa bunyi.
  var sfxUnduh = {};
  function sfxAmbil(nama) {
    // Perbaikan 25 Des 21:25 WIB (bos: masih tidak ada suaranya): unduhan
    // yang gagal sekali di jaringan HP dulu membuat SFX mati selamanya
    // sesi itu karena cue dibuang diam-diam. Sekarang tiap gestur mencoba
    // lagi sampai buffer-nya benar-benar siap.
    if (sfxBuf[nama]) return Promise.resolve(sfxBuf[nama]);
    if (!sfxUnduh[nama]) {
      // Nama file bermarker versi (25 Des 21:42 WIB, bos: masih suara lama):
      // GitHub Pages max-age=600 + nama sama = browser HP menyajikan MP3
      // lama dari cache HTTP. Ganti nama tiap ganti isi SFX.
      sfxUnduh[nama] = fetch(sfxBase + "kembang-sfx-" + nama + "-116.mp3")
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .catch(function () { sfxUnduh[nama] = null; return null; });
    }
    if (!sfxCtx) return Promise.resolve(null);
    return sfxUnduh[nama].then(function (b) {
      if (!b || sfxBuf[nama]) return sfxBuf[nama] || null;
      return sfxCtx.decodeAudioData(b.slice(0)).then(function (buf) {
        sfxBuf[nama] = buf;
        if (sfxBuf.besar && sfxBuf.kecil && sfxBuf.crackle) cv.dataset.sfxSiap = "1";
        return buf;
      });
    }).catch(function () { sfxUnduh[nama] = null; return null; });
  }
  ["besar", "kecil", "crackle"].forEach(sfxAmbil);
  function sfxCatat(nama) {
    sfxHitung++;
    cv.dataset.sfx = sfxHitung;
    cv.dataset.sfxTerakhir = nama;
    cv.dataset.sfxState = sfxCtx ? sfxCtx.state : "-";
  }
  function sfxSiapBunyi() { return sfxCtx && sfxCtx.state === "running" && !document.hidden; }
  /* Kendali bos 25 Des 21:26 WIB: posisi SFX samakan ambience jangkrik —
     dua suara muter berdampingan, masing-masing pause sendiri di tab
     Lainnya. Default bunyi sesudah sentuhan pertama. */
  var sfxOn = true;
  try { sfxOn = localStorage.getItem("arv-kembang-sfx") !== "off"; } catch (e) {}
  if (!sfxOn) cv.style.display = "none"; // pause tersimpan: visual ikut mati
  function sfxMain(nama, gain, tunda) {
    if (!sfxOn || !sfxBuf[nama] || document.hidden) return;
    if (sfxCtx.state === "suspended") sfxCtx.resume();
    var kini = performance.now();
    if (sfxTerakhir[nama] && kini - sfxTerakhir[nama] < 220) return;
    sfxTerakhir[nama] = kini;
    var src = sfxCtx.createBufferSource();
    src.buffer = sfxBuf[nama];
    src.playbackRate.value = 0.94 + Math.random() * 0.12;
    var g = sfxCtx.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(sfxMaster);
    src.start(sfxCtx.currentTime + (tunda || 0));
    sfxCatat(nama);
  }
  function sfxMulai() {
    if (!sfxOn) return; // pause kembang api: jangan dibangunkan gestur lain
    if (sfxCtx && sfxCtx.state === "running" && sfxBuf.besar && sfxBuf.kecil && sfxBuf.crackle) return;
    try {
      if (!sfxCtx) {
        sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
        // Master keras tapi aman: kompresor menahan puncak tumpukan ledakan.
        var komp = sfxCtx.createDynamicsCompressor();
        komp.threshold.value = -18; komp.knee.value = 18;
        komp.ratio.value = 8; komp.attack.value = 0.003; komp.release.value = 0.24;
        sfxMaster = sfxCtx.createGain(); sfxMaster.gain.value = 0.8;
        sfxMaster.connect(komp); komp.connect(sfxCtx.destination);
      }
      ["besar", "kecil", "crackle"].forEach(sfxAmbil); // retry sampai siap
      // Unlock di dalam gestur: resume + buffer senyap 1 sampel (Safari iOS
      // melahirkan context suspended dan baru membuka sesudah bunyi pertama
      // dimainkan di dalam gestur pengguna).
      if (sfxCtx.state === "suspended") sfxCtx.resume();
      var senyap = sfxCtx.createBufferSource();
      senyap.buffer = sfxCtx.createBuffer(1, 1, 22050);
      senyap.connect(sfxCtx.destination); senyap.start(0);
      cv.dataset.sfxState = sfxCtx.state;
    } catch (e) {}
  }
  ["pointerdown", "touchstart", "touchend", "click", "keydown", "touchmove", "scroll", "wheel"].forEach(function (ev) {
    addEventListener(ev, sfxMulai, { passive: true });
  });

  /* Tombol pause kembang api di tab Lainnya, sejajar tombol pause
     ambience (bos 21:26 WIB). Menu Lainnya dibangun skrip tema, jadi
     tunggu tombol ambience muncul lalu sisipkan sesudahnya. */
  function pasangTombolSfx() {
    if (document.getElementById("kembang-sfx-toggle")) return true;
    var amb = document.getElementById("ambience-toggle");
    if (!amb || !amb.parentNode) return false;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "kembang-sfx-toggle";
    btn.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:16px";
    function label() {
      btn.innerHTML = "<span><strong>Kembang api</strong><span>" +
        (sfxOn ? "Visual + suara ledakan Tahun Baru" : "Mati — visual & suara berhenti") +
        '</span></span><span class="amb-ikon" aria-hidden="true">' + (sfxOn ? "⏸" : "▶") + "</span>";
      btn.setAttribute("aria-pressed", sfxOn ? "true" : "false");
      btn.setAttribute("aria-label", sfxOn ? "Jeda kembang api" : "Putar kembang api");
    }
    label();
    btn.addEventListener("click", function () {
      sfxOn = !sfxOn;
      try { localStorage.setItem("arv-kembang-sfx", sfxOn ? "on" : "off"); } catch (e) {}
      label();
      if (sfxOn) {
        cv.style.display = "";
        // Ketukan ini gestur pasti: unlock + bunyi bukti ledakan besar.
        sfxMulai();
        sfxAmbil("besar").then(function () { sfxMain("besar", 1.0); });
        sfxAmbil("crackle").then(function () { sfxMain("crackle", 0.9, 0.35); });
      } else {
        cv.style.display = "none";
        if (sfxCtx) sfxCtx.suspend();
      }
    });
    amb.parentNode.insertBefore(btn, amb.nextSibling);
    return true;
  }
  if (!pasangTombolSfx()) {
    var coba = 0, timerTombol = setInterval(function () {
      if (pasangTombolSfx() || ++coba > 40) clearInterval(timerTombol);
    }, 500);
  }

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
    var d = g.getImageData(0, 0, 340, 110).data, pts = [], langkah = 4;
    for (var y = 0; y < 110; y += langkah) for (var x = 0; x < 340; x += langkah) {
      if (d[(y * 340 + x) * 4 + 3] > 128) pts.push({ x: (x - 170) / 340, y: (y - 58) / 110 });
    }
    return pts;
  }
  var P26 = titikAngka("2026"), P27 = titikAngka("2027");
  var N = Math.min(520, Math.max(P26.length, P27.length));
  var angka = [];
  for (var i = 0; i < N; i++) {
    angka.push({
      a: P26[(i * P26.length / N) | 0], b: P27[(i * P27.length / N) | 0],
      sx: (acak() - 0.5) * 1.5, sy: (acak() - 0.5) * 2.6,
      dx: (acak() - 0.5) * 2.4, dy: (acak() - 0.72) * 2.2,
      tunda: acak() * 0.35, fase: acak() * 6.28,
      wi: (acak() * 6) | 0, r: 1.9 + acak() * 1.5
    });
  }
  var lebarAngka = 0, tinggiAngka = 0, pusatX = 0, pusatY = 0;
  function susunAngka() {
    // BESAR memenuhi lebar langit beranda (koreksi bos: jangan kecil).
    lebarAngka = Math.min(560, W * 0.94);
    tinggiAngka = Math.min(118, lebarAngka * 110 / 340 * 1.18);
    pusatX = W / 2;
    // Langit di bawah header, di atas headline hero.
    var header = document.querySelector("header");
    pusatY = (header ? header.getBoundingClientRect().bottom : 50) + tinggiAngka / 2 - 10;
  }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function easeOut(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); }

  // Garis waktu momen tahun, LOOP tiap 14 detik (koreksi bos: jangan sekali):
  // 0.0-1.2 berkumpul 2026 | 1.2-2.6 menyala | 2.6-3.4 meledak
  // 3.4-4.8 berkumpul 2027 | 4.8-7.4 menyala besar | 7.4-8.8 memudar
  // 8.8-14 kembang api latar meriah, lalu momen berulang dari awal.
  var SIKLUS = 14;
  function gambarAngka(t) {
    if (t > 8.8) return;
    var s = siang();
    for (var j = 0; j < angka.length; j++) {
      var p = angka[j], x, y, alpha;
      var ax = pusatX + p.a.x * lebarAngka, ay = pusatY + p.a.y * tinggiAngka;
      var bx = pusatX + p.b.x * lebarAngka, by = pusatY + p.b.y * tinggiAngka;
      if (t < 2.6) {
        var k = ease((t - p.tunda) / 0.95);
        x = pusatX + p.sx * lebarAngka + (ax - (pusatX + p.sx * lebarAngka)) * k;
        y = pusatY + p.sy * tinggiAngka + (ay - (pusatY + p.sy * tinggiAngka)) * k;
        alpha = 0.25 + 0.75 * k;
      } else if (t < 3.4) {
        var e = easeOut((t - 2.6) / 0.8);
        x = ax + p.dx * lebarAngka * 0.42 * e;
        y = ay + p.dy * tinggiAngka * 1.5 * e + 46 * e * e;
        alpha = 1 - 0.35 * e;
      } else if (t < 7.4) {
        var ex = ax + p.dx * lebarAngka * 0.42, ey = ay + p.dy * tinggiAngka * 1.5 + 46;
        var g = ease((t - 3.4 - p.tunda) / 1.05);
        x = ex + (bx - ex) * g; y = ey + (by - ey) * g;
        alpha = 0.65 + 0.35 * g;
      } else {
        var f = (t - 7.4) / 1.4;
        x = bx + Math.sin(p.fase) * 6 * f; y = by - 34 * f;
        alpha = 1 - f;
      }
      var kelip = 0.72 + 0.28 * Math.sin(t * 7 + p.fase * 3);
      ctx.globalAlpha = Math.max(0, alpha * kelip) * (s ? 0.95 : 1) * alphaFaktor;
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
  var MAKS = 180, partikel = [], roket = [];
  function ledak(x, y, besar, diam) {
    if (!diam) sfxMain("kecil", besar ? 0.75 : 0.55); // sinkron ledakan visual
    var n = besar ? 58 : 38, wi = (Math.random() * 6) | 0;
    for (var i = 0; i < n && partikel.length < MAKS; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.25;
      var v = (besar ? 3.1 : 2.3) * (0.45 + Math.random() * 0.75);
      partikel.push({
        x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        hidup: 1, luruh: 0.008 + Math.random() * 0.01,
        wi: Math.random() < 0.25 ? (Math.random() * 6) | 0 : wi,
        r: 2.1 + Math.random() * 2.1
      });
    }
  }
  function luncur() {
    var r = {
      x: W * (0.12 + Math.random() * 0.76), y: H + 6,
      vy: -(6.2 + Math.random() * 2.2), targetY: H * (0.10 + Math.random() * 0.34),
      wi: (Math.random() * 6) | 0
    };
    roket.push(r);
  }
  function gambarLatar(dt) {
    var s = siang(), i, p, r;
    for (i = roket.length - 1; i >= 0; i--) {
      r = roket[i]; r.y += r.vy * dt;
      ctx.globalAlpha = 0.9 * alphaFaktor; ctx.fillStyle = warna(r.wi);
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.35 * alphaFaktor; ctx.fillRect(r.x - 0.7, r.y, 1.4, 12);
      if (r.y <= r.targetY) { ledak(r.x, r.y, Math.random() < 0.3); roket.splice(i, 1); }
    }
    for (i = partikel.length - 1; i >= 0; i--) {
      p = partikel[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.022 * dt; p.vx *= 0.992;
      p.hidup -= p.luruh * dt;
      if (p.hidup <= 0) { partikel.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.hidup, 0) * (s ? 0.9 : 1) * alphaFaktor;
      ctx.strokeStyle = warna(p.wi); ctx.lineWidth = p.r * p.hidup + 0.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p.x - p.vx * 3.2, p.y - p.vy * 3.2); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.fillStyle = warna(p.wi);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.hidup + 0.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  var alphaFaktor = 1;
  function layarLain() {
    var l = document.body && document.body.dataset ? document.body.dataset.layar : "";
    return !!l && l !== "beranda";
  }
  function gambar(t, dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = siang() ? "source-over" : "lighter";
    // Di Katalog/Vault/Lainnya angka 2027 besar ditiadakan dan ledakan
    // diredupkan supaya teks terbaca; beranda tidak berubah.
    alphaFaktor = layarLain() ? 0.32 : 1;
    gambarLatar(dt);
    if (alphaFaktor === 1) gambarAngka(t);
    ctx.globalCompositeOperation = "source-over";
  }

  resize();
  addEventListener("resize", function () { resize(); if (fase || reduce) gambarBeku(); });

  function gambarBeku() {
    var t = fase === "2026" ? 2.0 : fase === "ledak" ? 3.05 : fase === "diam" ? 10.5 : 6.0;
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

  var mulai = performance.now(), terakhir = mulai, jeda = 900, siklusLalu = -1, ledakSiklus = -1, rayakanSiklus = -1;
  var visualMati = false;
  function frame(now) {
    var dt = Math.min((now - terakhir) / 16.7, 3); terakhir = now;
    if (!sfxOn) { // pause di Lainnya: visual berhenti, bukan cuma suara
      if (!visualMati) { ctx.clearRect(0, 0, W, H); cv.style.display = "none"; visualMati = true; }
      mulai += 16.7 * dt; requestAnimationFrame(frame); return;
    }
    if (visualMati) { visualMati = false; cv.style.display = ""; }
    if (!document.hidden) { // tab tidak aktif: berhenti menggambar
      var total = (now - mulai) / 1000;
      var siklus = Math.floor(total / SIKLUS), t = total % SIKLUS;
      cv.dataset.siklus = siklus; cv.dataset.faseT = t.toFixed(2);
      if (ledakSiklus !== siklus && t >= 2.6) {
        // Angka 2026 meledak: ledakan besar + crackle sesudahnya.
        sfxMain("besar", 0.9); sfxMain("crackle", 0.8, 0.35);
        ledak(W * 0.14, H * 0.15, true, true); ledak(W * 0.88, H * 0.13, true, true);
        ledak(W * 0.5, H * 0.08, false, true);
        ledakSiklus = siklus;
      }
      if (rayakanSiklus !== siklus && t >= 4.8) {
        // Momen 2027 menyala: ledakan terbesar + crackle.
        sfxMain("besar", 1.0); sfxMain("crackle", 0.9, 0.4);
        ledak(W * 0.08, H * 0.22, true, true); ledak(W * 0.94, H * 0.2, true, true);
        rayakanSiklus = siklus;
      }
      jeda -= 16.7 * dt;
      if (jeda <= 0 && roket.length < 3) {
        luncur(); if (Math.random() < 0.45) luncur();
        jeda = 850 + Math.random() * 1300;
      }
      gambar(t, dt);
    } else {
      mulai += 16.7 * dt; // momen tahun ikut berhenti saat tab disembunyikan
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
