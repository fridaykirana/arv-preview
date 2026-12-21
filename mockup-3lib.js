/* Mockup ARV — 3 library animasi (add-only, progressive enhancement).
   GSAP + ScrollTrigger: judul section muncul per kata saat masuk layar.
   Motion (vanilla): kartu katalog masuk berurutan + hover/tap membesar ringan.
   Lenis: smooth scroll, disinkronkan ke ScrollTrigger via gsap.ticker.
   Saklar "Animasi: Hidup/Mati": mati = library tidak dimuat sama sekali,
   perilaku persis live. prefers-reduced-motion selalu menang. */
(function () {
  "use strict";
  var KEY = "arv-mockup-anim3";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  if (reduced) on = false;

  var btn = document.createElement("button");
  btn.id = "mockup-anim-toggle";
  btn.type = "button";
  btn.textContent = "Animasi: " + (on ? "Hidup" : "Mati") + (reduced ? " (reduced-motion)" : "");
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.addEventListener("click", function () {
    try { localStorage.setItem(KEY, on ? "off" : "on"); } catch (e) {}
    location.reload();
  });
  document.body.appendChild(btn);
  window.__anim3 = { on: on, ready: false, headings: 0, cards: 0 };
  if (!on) return;

  var here = (document.currentScript && document.currentScript.src) || location.href;
  var root = here.slice(0, here.lastIndexOf("/") + 1);
  var V = "?v=mockup3lib1";
  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = root + src + V;
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  Promise.all([
    load("vendor/gsap.min.js"),
    load("vendor/lenis.min.js"),
    load("vendor/motion.min.js"),
  ]).then(function () { return load("vendor/ScrollTrigger.min.js"); })
    .then(init)
    .catch(function () { /* library gagal termuat: halaman tetap utuh seperti live */ });

  function init() {
    if (!window.gsap || !window.ScrollTrigger || !window.Lenis || !window.Motion) return;
    document.documentElement.classList.add("anim3-on");
    gsap.registerPlugin(ScrollTrigger);

    /* ---- Lenis smooth scroll, sinkron dengan ScrollTrigger ---- */
    var lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__anim3.lenis = lenis;
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -70, duration: 1.1 });
    });

    /* ---- GSAP: judul muncul per kata saat masuk layar ---- */
    function splitWords(el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      var count = 0;
      nodes.forEach(function (node) {
        if (!node.nodeValue.trim()) return;
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var span = document.createElement("span");
          span.className = "w3";
          span.textContent = part;
          frag.appendChild(span);
          count++;
        });
        node.parentNode.replaceChild(frag, node);
      });
      return count;
    }
    var headingSel = ".featured-title, #showcase h2, .catalog-section h2, " +
      "main h2:not(#gate-title):not(#dl-name), .tentang-title, .panduan-hero h1, .panduan-section h2";
    var seen = new Set();
    document.querySelectorAll(headingSel).forEach(function (h) {
      if (seen.has(h) || h.closest(".hidden")) return;
      seen.add(h);
      if (splitWords(h) < 1) return;
      window.__anim3.headings++;
      gsap.fromTo(h.querySelectorAll(".w3"),
        { y: 26, opacity: 0, rotateX: -35 },
        {
          y: 0, opacity: 1, rotateX: 0, duration: 0.55, ease: "power3.out",
          stagger: 0.055,
          scrollTrigger: { trigger: h, start: "top 88%", toggleActions: "play none none reverse" },
        });
    });

    /* ---- Motion: kartu masuk berurutan + hover/tap ---- */
    var Motion = window.Motion;
    var cardSel = "#skill-grid .skill-card, #bundle-card, #bundle-pagi-card, .bundle-skill-card, .review-card";
    var batch = 0;
    function armCard(card) {
      if (card.dataset.anim3) return;
      card.dataset.anim3 = "1";
      window.__anim3.cards++;
      Motion.inView(card, function () {
        var i = batch++ % 6;
        Motion.animate(card,
          { opacity: [0, 1], transform: ["translateY(30px) scale(.97)", "translateY(0px) scale(1)"] },
          { duration: 0.55, delay: i * 0.07, easing: [0.22, 1, 0.36, 1] });
      }, { amount: 0.15 });
      Motion.hover(card, function () {
        Motion.animate(card, { transform: "translateY(-3px) scale(1.025)" }, { duration: 0.22 });
        return function () {
          Motion.animate(card, { transform: "translateY(0px) scale(1)" }, { duration: 0.25 });
        };
      });
      Motion.press(card, function () {
        Motion.animate(card, { transform: "scale(.985)" }, { duration: 0.12 });
        return function () {
          Motion.animate(card, { transform: "scale(1)" }, { duration: 0.18 });
        };
      });
    }
    function armAll() { document.querySelectorAll(cardSel).forEach(armCard); }
    armAll();
    /* kartu katalog dirender app.js sesudah data Supabase tiba */
    var mo = new MutationObserver(function () { armAll(); ScrollTrigger.refresh(); });
    var grid = document.getElementById("skill-grid");
    if (grid) mo.observe(grid, { childList: true });

    /* ---- Detail contoh: isi detail muncul halus saat dibuka ---- */
    var detail = document.getElementById("download-view");
    if (detail) {
      var wasHidden = detail.classList.contains("hidden");
      new MutationObserver(function () {
        var hidden = detail.classList.contains("hidden");
        if (wasHidden && !hidden) {
          Motion.animate(detail,
            { opacity: [0, 1], transform: ["translateY(18px)", "translateY(0px)"] },
            { duration: 0.45, easing: [0.22, 1, 0.36, 1] });
          var name = document.getElementById("dl-name");
          if (name && name.textContent.trim()) {
            if (!name.dataset.anim3) { name.dataset.anim3 = "1"; splitWords(name); }
            gsap.fromTo(name.querySelectorAll(".w3"),
              { y: 18, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power3.out" });
          }
          lenis.scrollTo(0, { immediate: true });
          ScrollTrigger.refresh();
        }
        wasHidden = hidden;
      }).observe(detail, { attributes: true, attributeFilter: ["class"] });
    }

    window.__anim3.ready = true;
    ScrollTrigger.refresh();
  }
})();
