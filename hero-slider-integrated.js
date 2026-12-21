/* Hero slider terintegrasi ARV — preview resmi. CSS transform murni, tanpa pustaka. */
(function () {
  var BASE = "/arv-preview";
  var q = new URLSearchParams(location.search);
  var rp = function (n) { return "Rp" + Number(n).toLocaleString("id-ID"); };
  var poster = function (id) { return BASE + "/" + id + "-preview-poster.jpg"; };
  var detailUrl = function (id) { return BASE + "/katalog/" + id; };

  var PRODUK = [
    { id: "lirik-coding", nama: "Lirik Coding", kat: "01 · Video Lirik", harga: 3000, coret: 0, sinyal: "Terlaris" },
    { id: "stickman-25d-story", nama: "Stickman 2,5D Story", kat: "03 · Starter Kreator", harga: 12600, coret: 84000, sinyal: "Terbaru" },
    { id: "lirik-coding-jj", nama: "Lirik Coding JJ", kat: "01 · Video Lirik", harga: 0, coret: 0, gratis: true, sinyal: "GRATIS" },
    { id: "3d-blocky-story", nama: "3D Blocky Story", kat: "03 · Starter Kreator", harga: 14600, coret: 84000 }
  ];

  function wibParts() {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = Number(p.value); });
    return { h: o.hour % 24, m: o.minute, s: o.second };
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function fmtDur(sec) { sec = Math.max(0, Math.floor(sec)); return pad(Math.floor(sec / 3600)) + ":" + pad(Math.floor(sec % 3600 / 60)) + ":" + pad(sec % 60); }

  var simMode = q.get("fs") || "asli"; // asli | aktif | terkunci
  function flashState() {
    var t = wibParts(); var now = t.h * 3600 + t.m * 60 + t.s;
    var pagi = { id: "spesial-pagi", nama: "Bundle Flash Sale Pagi", mulai: 6 * 3600, selesai: 10 * 3600, pool: 10, coret: 20500, posterId: "phone-ui-lyric-video", stokId: "fs-pagi-stock", isi: "Phone UI + BloodRed + Keyglow" };
    var malam = { id: "spesial-minggu", nama: "Bundle Flash Sale", mulai: 18 * 3600, selesai: 22 * 3600, pool: 20, coret: 22500, posterId: "lirik-coding", stokId: "fs-home-stock", isi: "Lirik Coding + Dynamic Island + 3D Social" };
    if (simMode === "aktif") return { bundle: malam, aktif: true, sisa: malam.selesai - (19 * 3600 + 30 * 60), label: "Berakhir dalam" };
    if (simMode === "terkunci") return { bundle: malam, aktif: false, sisa: malam.mulai - (13 * 3600 + 40 * 60), label: "Dibuka lagi jam 18:00" };
    if (now >= pagi.mulai && now < pagi.selesai) return { bundle: pagi, aktif: true, sisa: pagi.selesai - now, label: "Berakhir dalam" };
    if (now >= malam.mulai && now < malam.selesai) return { bundle: malam, aktif: true, sisa: malam.selesai - now, label: "Berakhir dalam" };
    if (now < pagi.mulai) return { bundle: pagi, aktif: false, sisa: pagi.mulai - now, label: "Dibuka lagi jam 06:00" };
    if (now < malam.mulai) return { bundle: malam, aktif: false, sisa: malam.mulai - now, label: "Dibuka lagi jam 18:00" };
    return { bundle: pagi, aktif: false, sisa: (24 * 3600 - now) + pagi.mulai, label: "Dibuka lagi jam 06:00" };
  }
  function stokTeks(bundle) {
    var el = document.getElementById(bundle.stokId);
    var txt = el ? el.textContent.trim() : "";
    return /Sisa\s*\d+\/\d+/.test(txt) ? txt : ("Sisa …/" + bundle.pool);
  }
  function flashItem() {
    var st = flashState(); var b = st.bundle;
    return { id: b.id, nama: b.nama, kat: "FLASH SALE", harga: 9800, coret: b.coret, flash: true, aktif: st.aktif, sisa: st.sisa, label: st.label, stok: stokTeks(b), isi: b.isi, posterId: b.posterId };
  }

  var q = new URLSearchParams(location.search);
  var stage = document.getElementById("hsi-stage");
  if (stage) {
  var dotsEl = document.getElementById("hsi-dots");
  var items = [];
  var kartu = [];
  var aktif = 0;

  function bangun() {
    items = [flashItem()].concat(PRODUK);
    stage.innerHTML = ""; dotsEl.innerHTML = ""; kartu = [];
    items.forEach(function (p, i) {
      var el = document.createElement("div");
      el.className = "hsi-card"; el.setAttribute("role", "button"); el.setAttribute("aria-label", p.nama);
      var chip = p.flash ? '<span class="hsi-chip flash">⚡ FLASH SALE</span>' : '<span class="hsi-chip">' + p.kat + (p.sinyal ? " · " + p.sinyal : "") + "</span>";
      var lock = p.flash && !p.aktif ? '<span class="hsi-lock">TERKUNCI</span>' : "";
      el.innerHTML = chip + lock + '<img src="' + poster(p.posterId || p.id) + '" alt="' + p.nama + '" decoding="async"' + (i === aktif ? "" : ' loading="lazy"') + '><div class="hsi-nama-kecil">' + p.nama + "</div>";
      el.addEventListener("click", function () { if (i === aktif) location.href = detailUrl(p.id); else setAktif(i); });
      stage.appendChild(el); kartu.push(el);
      var d = document.createElement("button");
      d.className = "hsi-dot"; d.type = "button"; d.setAttribute("aria-label", "Ke " + p.nama);
      d.addEventListener("click", function () { setAktif(i); });
      dotsEl.appendChild(d);
    });
    render();
  }
  function offsetSirkular(i) { var o = i - aktif, n = items.length; if (o > n / 2) o -= n; if (o < -n / 2) o += n; return o; }
  function render() {
    kartu.forEach(function (el, i) {
      var o = offsetSirkular(i), a = Math.abs(o);
      el.style.transform = "translateX(" + o * 64 + "px) translateZ(" + -a * 110 + "px) rotateY(" + o * -36 + "deg) scale(" + (o === 0 ? 1.05 : 1 - a * 0.09) + ")";
      el.style.zIndex = String(10 - a); el.style.opacity = a > 2 ? "0" : "1"; el.style.pointerEvents = a > 2 ? "none" : "auto";
      el.classList.toggle("aktif", o === 0);
    });
    Array.prototype.forEach.call(dotsEl.children, function (d, i) { d.classList.toggle("on", i === aktif); });
    var p = items[aktif]; if (!p) return;
    var kat = document.getElementById("hsi-kat");
    kat.textContent = p.flash ? "⚡ FLASH SALE" : p.kat; kat.classList.toggle("flash", !!p.flash);
    document.getElementById("hsi-nama").textContent = p.nama;
    document.getElementById("hsi-harga").innerHTML = p.gratis ? "GRATIS" : (p.coret ? "<s>" + rp(p.coret) + "</s>" : "") + rp(p.harga);
    var meta = document.getElementById("hsi-flash-meta");
    if (p.flash) {
      meta.hidden = false;
      meta.innerHTML = p.isi + " · " + p.stok + " · " + p.label + '<span class="hsi-count">' + fmtDur(p.sisa) + "</span>";
    } else meta.hidden = true;
    var lihat = document.getElementById("hsi-lihat"); lihat.href = detailUrl(p.id);
    var beli = document.getElementById("hsi-beli"); beli.href = detailUrl(p.id);
    beli.classList.toggle("terkunci", !!(p.flash && !p.aktif));
    beli.textContent = p.flash && !p.aktif ? "Terkunci — " + p.label : p.gratis ? "Ambil Gratis" : "Beli — " + rp(p.harga);
    beli.onclick = function () { try { sessionStorage.setItem("arv-preview-beli", p.id); } catch (e) {} };
  }
  function setAktif(i) { aktif = (i + items.length) % items.length; render(); }
  document.getElementById("hsi-prev").addEventListener("click", function () { setAktif(aktif - 1); });
  document.getElementById("hsi-next").addEventListener("click", function () { setAktif(aktif + 1); });
  var sentuhX = null;
  stage.addEventListener("pointerdown", function (e) { sentuhX = e.clientX; });
  stage.addEventListener("pointerup", function (e) { if (sentuhX === null) return; var dx = e.clientX - sentuhX; sentuhX = null; if (dx < -36) setAktif(aktif + 1); else if (dx > 36) setAktif(aktif - 1); });

  aktif = Math.min(5, Math.max(0, parseInt(q.get("s") || "0", 10) || 0));
  bangun();
  setInterval(function () { var i = aktif; bangun(); aktif = i; render(); }, 30000);
  setInterval(function () { if (items[aktif] && items[aktif].flash) { items[0] = flashItem(); render(); } }, 1000);

  /* auto-advance pelan ±4 detik; berhenti saat disentuh/digeser/scroll */
  var autoJedaSampai = 0;
  function autoJeda(ms) { autoJedaSampai = Date.now() + ms; }
  stage.addEventListener("pointerdown", function () { autoJeda(9000); });
  stage.addEventListener("wheel", function () { autoJeda(9000); }, { passive: true });
  addEventListener("scroll", function () { autoJeda(5000); }, { passive: true });
  setInterval(function () {
    if (q.has("s") || q.get("auto") === "0") return;
    if (document.hidden || document.body.classList.contains("hsi-off")) return;
    if (Date.now() < autoJedaSampai) return;
    if (scrollY > 420) return;
    setAktif(aktif + 1);
  }, 4000);

  /* saklar preview */
  var swSlider = document.getElementById("hsi-sw-slider");
  var swFp = document.getElementById("hsi-sw-fp");
  var swFs = document.getElementById("hsi-sw-fs");
  function terapkan() {
    var off = document.body.classList.contains("hsi-off");
    swSlider.textContent = "Slider: " + (off ? "Mati" : "Hidup"); swSlider.classList.toggle("on", !off);
    var fpOff = document.body.classList.contains("hsi-fp-off");
    swFp.textContent = "Cara beli: " + (fpOff ? "Mati" : "Hidup"); swFp.classList.toggle("on", !fpOff);
    swFs.textContent = "Flash: " + (simMode === "asli" ? "Asli" : simMode === "aktif" ? "Simulasi aktif" : "Simulasi terkunci");
    swFs.classList.toggle("on", simMode !== "asli");
  }
  swSlider.addEventListener("click", function () { document.body.classList.toggle("hsi-off"); terapkan(); });
  swFp.addEventListener("click", function () { document.body.classList.toggle("hsi-fp-off"); terapkan(); });
  swFs.addEventListener("click", function () { simMode = simMode === "asli" ? "aktif" : simMode === "aktif" ? "terkunci" : "asli"; var i = aktif; bangun(); aktif = i; render(); terapkan(); });
  if (q.get("off") === "1") document.body.classList.add("hsi-off");
  if (q.get("fp") === "0") document.body.classList.add("hsi-fp-off");
  terapkan();

  /* jeda animasi kartu saat scroll (aturan peringanan) */
  var jedaTimer = null;
  addEventListener("scroll", function () { document.body.classList.add("hsi-jeda"); clearTimeout(jedaTimer); jedaTimer = setTimeout(function () { document.body.classList.remove("hsi-jeda"); }, 160); }, { passive: true });

  } /* akhir slider */

  /* follow path */
  var path = document.getElementById("hsi-fp-path"), pathIsi = document.getElementById("hsi-fp-path-isi"), dot = document.getElementById("hsi-fp-dot"), fpWrap = document.getElementById("hsi-fp-wrap");
  if (path && dot && fpWrap) {
    var langkahEls = Array.prototype.slice.call(document.querySelectorAll(".hsi-fp-langkah"));
    var panjang = path.getTotalLength(); pathIsi.style.strokeDasharray = panjang;
    var terkunci = q.has("fpt") ? Math.min(1, Math.max(0, parseFloat(q.get("fpt")) || 0)) : null;
    function gambar(t) {
      var pt = path.getPointAtLength(panjang * t);
      dot.style.transform = "translate(" + (fpWrap.clientWidth / 2 + (pt.x - 60) * (fpWrap.clientWidth / 120)) + "px," + pt.y + "px)";
      pathIsi.style.strokeDashoffset = panjang * (1 - t);
      langkahEls.forEach(function (el, i) { el.classList.toggle("aktif", t >= i / 3 - 0.02); });
    }
    function dariScroll() {
      if (terkunci !== null) { gambar(terkunci); return; }
      var r = fpWrap.getBoundingClientRect();
      gambar(Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / (r.height + innerHeight * 0.2))));
    }
    var raf = false;
    addEventListener("scroll", function () { if (!raf) { raf = true; requestAnimationFrame(function () { dariScroll(); raf = false; }); } }, { passive: true });
    gambar(terkunci !== null ? terkunci : 0);
  }

  /* tombol Beli dari slider: sesudah detail asli terbuka, lanjutkan ke checkout asli */
  try {
    var beliId = sessionStorage.getItem("arv-preview-beli");
    if (beliId && location.pathname.indexOf("/katalog/" + beliId) !== -1) {
      sessionStorage.removeItem("arv-preview-beli");
      var coba = 0;
      var iv = setInterval(function () {
        var b = document.getElementById("btn-beli");
        var dv = document.getElementById("download-view");
        if (b && dv && !dv.classList.contains("hidden") && !b.disabled) { clearInterval(iv); b.click(); }
        if (++coba > 40) clearInterval(iv);
      }, 250);
    }
  } catch (e) {}

  if (q.get("ke") === "katalog") setTimeout(function () { document.getElementById("showcase").scrollIntoView(); }, 600);
  if (q.get("ke") === "carabeli") setTimeout(function () { document.getElementById("hsi-carabeli").scrollIntoView(); }, 600);

  /* mode ukur anggaran ringan (?ukur=1) */
  if (q.get("ukur") === "1") {
    (async function () {
      await new Promise(function (r) { setTimeout(r, 1500); });
      var animDiam = document.getAnimations().filter(function (a) { return a.playState === "running"; }).map(function (a) { return a.animationName || "(tanpa nama)"; });
      var deltas = [], last = performance.now(), stop = false;
      function loop(t) { deltas.push(t - last); last = t; if (!stop) requestAnimationFrame(loop); }
      requestAnimationFrame(loop);
      var t0 = performance.now(), arah = 1;
      while (performance.now() - t0 < 8000) {
        scrollBy(0, 240 * arah);
        await new Promise(function (r) { setTimeout(r, 110); });
        if (scrollY + innerHeight >= document.body.scrollHeight - 40) arah = -1;
        if (scrollY <= 0) arah = 1;
      }
      stop = true;
      var d = deltas.filter(function (x) { return x > 0 && x < 1000; });
      var fps = d.map(function (x) { return 1000 / x; }).sort(function (a, b) { return a - b; });
      var hasil = { animasiDiam: animDiam.length, namaAnimasiDiam: animDiam, fpsAvg: Math.round(fps.reduce(function (a, b) { return a + b; }, 0) / fps.length * 10) / 10, fpsP5: Math.round(fps[Math.floor(fps.length * 0.05)] * 10) / 10, fpsMin: Math.round(fps[0] * 10) / 10, frameDiatas50ms: d.filter(function (x) { return x > 50; }).length, frames: d.length };
      var pre = document.createElement("pre"); pre.id = "hsi-ukur-hasil"; pre.textContent = JSON.stringify(hasil); document.body.appendChild(pre);
      document.title = "UKUR-SELESAI";
    })();
  }
})();
