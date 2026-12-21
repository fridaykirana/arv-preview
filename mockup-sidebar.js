/* Mockup sidebar per kategori (konsep @kodebin): Scroll Progress / Radial / Vertical Typography.
   Mati = katalog persis live. Kategori dari data-cat kartu (kolom category database). */
(function () {
  var KEY = "arv-mockup-sidebar-v2";
  var ORDER = ["video-lirik", "mixed-media", "starter-kreator", "iklan-produk"];
  var LABELS = { "video-lirik": "Video Lirik", "mixed-media": "Mixed Media", "starter-kreator": "Starter Kreator", "iklan-produk": "Iklan Produk" };
  var STYLES = ["typo", "scroll", "radial", "mati"];
  var NAMES = { scroll: "Scroll", radial: "Radial", typo: "Typo", mati: "Mati" };
  var style = "typo";
  try { var saved = localStorage.getItem(KEY); if (STYLES.indexOf(saved) >= 0) style = saved; } catch (e) {}
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var originalOrder = null, grouped = false, sections = [], observer = null, ui = {};

  function label(slug) {
    return LABELS[slug] || String(slug || "").replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function grid() { return document.getElementById("skill-grid"); }
  function cards() { var g = grid(); return g ? Array.prototype.slice.call(g.querySelectorAll(".skill-card")) : []; }

  function group() {
    var g = grid(); if (!g || grouped) return;
    var cs = cards(); if (!cs.length) return;
    originalOrder = cs.slice();
    var byCat = {};
    cs.forEach(function (c) { var cat = c.dataset.cat || "video-lirik"; (byCat[cat] = byCat[cat] || []).push(c); });
    var cats = ORDER.filter(function (c) { return byCat[c]; }).concat(Object.keys(byCat).filter(function (c) { return ORDER.indexOf(c) < 0; }));
    sections = [];
    cats.forEach(function (cat, i) {
      var sec = document.createElement("div");
      sec.className = "cat-section"; sec.id = "cat-" + cat; sec.dataset.cat = cat;
      var head = document.createElement("div"); head.className = "cat-head";
      head.innerHTML = '<span class="cat-num">' + String(i + 1).padStart(2, "0") + '</span><h3>' + label(cat) + '</h3><span class="cat-count">' + byCat[cat].length + " skill</span>";
      var cg = document.createElement("div"); cg.className = "cat-grid";
      byCat[cat].forEach(function (c) { cg.appendChild(c); });
      sec.appendChild(head); sec.appendChild(cg); g.appendChild(sec);
      sections.push({ cat: cat, el: sec, label: label(cat), count: byCat[cat].length });
    });
    grouped = true;
    document.body.classList.add("sb-on");
    watchEmpty();
  }
  function ungroup() {
    var g = grid(); if (!g || !grouped) return;
    if (observer) { observer.disconnect(); observer = null; }
    (originalOrder || cards()).forEach(function (c) { g.appendChild(c); });
    sections.forEach(function (s) { s.el.remove(); });
    sections = []; grouped = false;
    document.body.classList.remove("sb-on");
  }
  function watchEmpty() {
    var g = grid(); if (!g) return;
    var check = function () {
      sections.forEach(function (s) {
        var any = Array.prototype.some.call(s.el.querySelectorAll(".skill-card"), function (c) { return c.style.display !== "none" && !c.classList.contains("hidden"); });
        s.el.classList.toggle("sb-empty", !any);
      });
    };
    observer = new MutationObserver(check);
    observer.observe(g, { attributes: true, subtree: true, attributeFilter: ["style", "class"] });
    check();
  }
  function jump(cat) {
    var el = document.getElementById("cat-" + cat); if (!el) return;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  function clearUI() {
    ["sb-scroll", "sb-radial", "sb-radial-btn", "sb-typo"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    document.body.classList.remove("sb-typo-on");
    document.body.classList.remove("sb-scroll-on");
    ui = {};
  }
  function buildScroll() {
    document.body.classList.add("sb-scroll-on");
    var wrap = document.createElement("div"); wrap.id = "sb-scroll";
    ui.btns = {};
    sections.forEach(function (s) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", s.label);
      b.innerHTML = '<span class="lbl">' + s.label + '</span><span class="dot"></span>';
      b.addEventListener("click", function () { jump(s.cat); });
      wrap.appendChild(b); ui.btns[s.cat] = b;
    });
    document.body.appendChild(wrap);
    function setActive() {
      var band = window.innerHeight * 0.475, cur = null;
      sections.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        if (r.top <= band && r.bottom > band) cur = s.cat;
      });
      if (cur) Object.keys(ui.btns).forEach(function (k) { ui.btns[k].classList.toggle("active", k === cur); });
    }
    var io = new IntersectionObserver(setActive, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s.el); });
    ui.io = io;
  }
  function buildRadial() {
    var btn = document.createElement("button"); btn.id = "sb-radial-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Menu kategori"); btn.textContent = "☰";
    var wrap = document.createElement("div"); wrap.id = "sb-radial";
    var open = false;
    sections.forEach(function (s, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = s.label;
      var ang = (-96 + i * 25) * Math.PI / 180, r = 104 + i * 44;
      b.dataset.tx = Math.max(-4, Math.round(Math.cos(ang) * r)); b.dataset.ty = Math.round(Math.sin(ang) * r);
      b.addEventListener("click", function () { jump(s.cat); toggle(false); });
      wrap.appendChild(b);
    });
    function toggle(force) {
      open = typeof force === "boolean" ? force : !open;
      wrap.classList.toggle("open", open);
      btn.textContent = open ? "✕" : "☰";
      Array.prototype.forEach.call(wrap.children, function (b, i) {
        b.style.transitionDelay = open ? (i * 45) + "ms" : "0ms";
        b.style.transform = open ? "translate(" + b.dataset.tx + "px," + b.dataset.ty + "px) scale(1)" : "translate(0,0) scale(.4)";
      });
    }
    btn.addEventListener("click", function () { toggle(); });
    document.body.appendChild(wrap); document.body.appendChild(btn);
  }
  function buildTypo() {
    document.body.classList.add("sb-typo-on");
    /* Mitigasi 1: satu pintu kategori — reset filter pill ke "Semua" supaya
       tidak ada kartu tersembunyi oleh filter lama; pill disembunyikan CSS. */
    var semua = document.querySelector('.pill[data-cat="semua"]');
    if (semua && !semua.classList.contains("active")) semua.click();
    var wrap = document.createElement("div"); wrap.id = "sb-typo";
    ui.btns = {};
    sections.forEach(function (s, i) {
      var num = String(i + 1).padStart(2, "0");
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Kategori " + s.label);
      /* Mitigasi 3: chip horizontal untuk kategori aktif.
         Mitigasi 4: tombol selebar 44px (area sentuh), visual rel di .trail. */
      b.innerHTML = '<span class="tchip">' + num + " · " + s.label + '</span><span class="trail"><span class="tnum">' + num + "</span>" + s.label.toUpperCase() + "</span>";
      b.addEventListener("click", function () { jump(s.cat); });
      wrap.appendChild(b); ui.btns[s.cat] = b;
    });
    document.body.appendChild(wrap);
    /* Kategori aktif ditentukan geometris (section yang memuat garis tengah
       layar) supaya lompat jauh tidak meninggalkan label aktif yang salah. */
    function setActive() {
      var band = window.innerHeight * 0.475, cur = null;
      sections.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        if (r.top <= band && r.bottom > band) cur = s.cat;
      });
      if (cur) Object.keys(ui.btns).forEach(function (k) { ui.btns[k].classList.toggle("active", k === cur); });
    }
    var io = new IntersectionObserver(setActive, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s.el); });
    ui.io = io;
    setActive();
    /* Mitigasi 2: rel hanya tampil saat section katalog (#showcase) di layar —
       tersembunyi di hero/bundle dan sesudah katalog (footer). */
    var showcase = document.getElementById("showcase");
    if (showcase && "IntersectionObserver" in window) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { wrap.classList.toggle("sb-rail-show", en.isIntersecting); });
      }, { rootMargin: "-8% 0px -12% 0px" });
      rio.observe(showcase);
      ui.railIo = rio;
    } else {
      wrap.classList.add("sb-rail-show");
    }
  }
  function apply() {
    if (ui.io) { ui.io.disconnect(); ui.io = null; }
    if (ui.railIo) { ui.railIo.disconnect(); ui.railIo = null; }
    clearUI();
    if (style === "mati") { ungroup(); return; }
    group();
    if (!grouped) return;
    if (style === "scroll") buildScroll();
    else if (style === "radial") buildRadial();
    else if (style === "typo") buildTypo();
  }
  function switcher() {
    var b = document.createElement("button"); b.id = "arv-sb-switch"; b.type = "button";
    function paint() { b.textContent = "Sidebar: " + NAMES[style]; }
    paint();
    b.addEventListener("click", function () {
      style = STYLES[(STYLES.indexOf(style) + 1) % STYLES.length];
      try { localStorage.setItem(KEY, style); } catch (e) {}
      paint(); apply();
    });
    document.body.appendChild(b);
  }
  function waitCards() {
    var last = -1, stable = 0;
    var t = setInterval(function () {
      var n = cards().length;
      if (n > 0 && n === last) { stable++; } else { stable = 0; }
      last = n;
      if (n > 0 && stable >= 2) { clearInterval(t); apply(); }
    }, 300);
    setTimeout(function () { clearInterval(t); apply(); }, 12000);
  }
  function init() { if (!grid()) return; switcher(); waitCards(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
