// mystery-egg.js — Telur Misteri ARV Supply (tema baru, disetujui bos
// 22 Des 2026 22:44 WIB). Telur 3D navy retak oranye menyala, ketuk 3x
// makin besar + makin retak, getar hebat, pecah meledak berkeping,
// flashbang putih polos dari dalam telur DITAHAN selama kode voucher
// dimuat dari server, reda ke tiket horizontal yang sudah di tempatnya.
// Latar overlay transparan + burem + gelap (DOF): halaman di belakang
// samar, telur/tiket tajam. Klaim tetap mystery-claim server (tier acak
// server, kode TC-/TR-/TE-/TL-), mock hanya ?mock=1.
(function () {
  "use strict";
  var TIERS = [
    { percent: 10, weight: 30 }, { percent: 25, weight: 45 },
    { percent: 50, weight: 20 }, { percent: 100, weight: 5 }
  ];
  var FREE_TIERS = [
    { percent: 10, weight: 70 }, { percent: 25, weight: 25 },
    { percent: 50, weight: 5 }
  ];
  var RARITY = {
    10: { name: "Common", key: "common", ink: "#2c3038",
      foil: "linear-gradient(135deg,#7d838d,#c9ced6 34%,#eef1f5 52%,#a7adb8 72%,#5f656f)" },
    25: { name: "Rare", key: "rare", ink: "#14294f",
      foil: "linear-gradient(135deg,#1d4e9e,#4f83d8 34%,#bcd6ff 52%,#2f66bd 72%,#163a75)" },
    50: { name: "Epic", key: "epic", ink: "#2c1450",
      foil: "linear-gradient(135deg,#5b2ea6,#8b5cf6 34%,#ddd0ff 52%,#6d3fd1 72%,#3d1a78)" },
    100: { name: "Legendary", key: "legendary", ink: "#46330a",
      foil: "linear-gradient(135deg,#8a6d1f,#d4af37 34%,#f6e27a 52%,#b8912a 72%,#6e5514)" }
  };
  function rarityOf(p) { return RARITY[p] || RARITY[10]; }
  var scriptEl = document.currentScript;
  var BASE = scriptEl && scriptEl.src ? scriptEl.src.replace(/mystery-egg\.js.*$/, "") : "/";
  function asset(p) { return BASE + p; }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- klaim (mesin lama, tidak diubah) ---------- */
  function roll(list) {
    var total = list.reduce(function (a, t) { return a + t.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < list.length; i++) { r -= list[i].weight; if (r < 0) return list[i].percent; }
    return 10;
  }
  function mockCode(percent) {
    var chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
    var prefix = percent === 100 ? "TL" : percent === 50 ? "TE" : percent === 25 ? "TR" : "TC";
    return prefix + "-" + s;
  }
  function claimMock() {
    var free = state.detail && state.detail.kind === "free";
    return new Promise(function (resolve) {
      setTimeout(function () {
        var pct = free ? roll(FREE_TIERS) : roll(TIERS);
        resolve({ code: mockCode(pct), discount_percent: pct,
          expires_at: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(),
          source_type: free ? "free" : "paid" });
      }, 1900); // mock meniru muat server: flash menahan selama ini
    });
  }
  function claimEgg() {
    var d = state.detail || {};
    if (new URLSearchParams(location.search).has("mock")) return claimMock();
    var free = d.kind === "free";
    if (free && !d.mystery_claim_token) return Promise.reject(new Error("missing_token"));
    if (!free && (!d.order_id || !d.download_token)) return Promise.reject(new Error("missing_token"));
    var base = window.ARV_SUPABASE_URL || "https://ekqkzxsamvstdxmxqrsf.supabase.co";
    var key = window.ARV_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
    return fetch(base + "/functions/v1/mystery-claim", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: "Bearer " + key },
      body: JSON.stringify(free ? { claim_token: d.mystery_claim_token }
        : { order_id: d.order_id, download_token: d.download_token })
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok || !j || !j.code) throw new Error((j && j.error) || "claim_failed");
        return j;
      });
    }).catch(function (err) {
      var msg = String((err && err.message) || err);
      window.__eggStatus = { phase: "claim_error", error: msg };
      state.claimFails = (state.claimFails || 0) + 1;
      if (msg === "test_order" || state.claimFails >= 3) {
        toast("Telurnya belum bisa dibuka — tunggu sebentar lalu coba lagi ya.");
        state.phase = "done"; close(); throw err;
      }
      toast("Telurnya belum bisa dibuka — coba lagi dari halaman ini ya.");
      resetEgg(2);
      throw err;
    });
  }

  /* ---------- voucher tersimpan / Peti (mesin lama) ---------- */
  function loadSavedVouchers() {
    var list = [];
    try {
      var rawList = localStorage.getItem("arv-mystery-vouchers");
      if (rawList) list = JSON.parse(rawList) || [];
      var rawOld = localStorage.getItem("arv-mystery-voucher");
      if (rawOld) {
        var old = JSON.parse(rawOld);
        if (old && old.code && !list.some(function (x) { return x.code === old.code; })) list.push(old);
        localStorage.removeItem("arv-mystery-voucher");
      }
    } catch (e) {}
    var now = Date.now();
    list = list.filter(function (x) { return x && x.code && x.expires_at && new Date(x.expires_at).getTime() > now; });
    list.sort(function (a, b) { return new Date(a.expires_at) - new Date(b.expires_at); });
    return list;
  }
  function saveSavedVouchers(list) {
    try { localStorage.setItem("arv-mystery-vouchers", JSON.stringify(list)); } catch (e) {}
  }
  function clearVoucherStatusThrottle() {
    try { sessionStorage.removeItem("arv-voucher-status-check"); } catch (e) {}
  }
  function addSavedVoucher(v) {
    var current = loadSavedVouchers();
    var existing = current.filter(function (x) { return x.code === v.code; })[0];
    var list = current.filter(function (x) { return x.code !== v.code; });
    list.push({ code: v.code, percent: v.discount_percent, expires_at: v.expires_at });
    saveSavedVouchers(list);
    if (!existing || Number(existing.percent) !== Number(v.discount_percent) || existing.expires_at !== v.expires_at) {
      clearVoucherStatusThrottle();
    }
    return list;
  }
  function removeSavedVoucher(code) {
    var list = loadSavedVouchers().filter(function (x) { return x.code !== code; });
    saveSavedVouchers(list); return list;
  }
  function voucherStatusSignature(list) {
    return list.map(function (v) { return v.code; }).sort().join("|");
  }
  function pruneSavedVouchersServer() {
    var list = loadSavedVouchers();
    if (list.length === 0) return Promise.resolve(list);
    var sig = voucherStatusSignature(list);
    try {
      var last = JSON.parse(sessionStorage.getItem("arv-voucher-status-check") || "null");
      if (last && last.sig === sig && Date.now() - last.at < 60000) return Promise.resolve(list);
    } catch (e) {}
    var base = window.ARV_SUPABASE_URL || "https://ekqkzxsamvstdxmxqrsf.supabase.co";
    var key = window.ARV_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
    return fetch(base + "/functions/v1/voucher-status", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: "Bearer " + key },
      body: JSON.stringify({ codes: list.map(function (v) { return v.code; }) })
    }).then(function (r) { return r.json(); }).then(function (j) {
      var statuses = (j && j.statuses) || {};
      var kept = list.filter(function (v) {
        var st = statuses[v.code];
        return !(st === "redeemed" || st === "expired" || st === "not_found");
      });
      if (kept.length !== list.length) saveSavedVouchers(kept);
      if (state.voucher && !kept.some(function (x) { return x.code === state.voucher.code; })) {
        state.voucher = kept.length ? { code: kept[kept.length - 1].code,
          discount_percent: Number(kept[kept.length - 1].percent) || 0,
          expires_at: kept[kept.length - 1].expires_at } : null;
      }
      try { sessionStorage.setItem("arv-voucher-status-check",
        JSON.stringify({ sig: voucherStatusSignature(kept), at: Date.now() })); } catch (e) {}
      return kept;
    }).catch(function () { return list; });
  }
  function restoreVoucherChip() {
    var list = loadSavedVouchers();
    saveSavedVouchers(list);
    if (list.length === 0) return;
    if (!state.voucher) {
      var v = list[list.length - 1];
      state.voucher = { code: v.code, discount_percent: Number(v.percent) || 0, expires_at: v.expires_at };
      state.detail = state.detail || { kind: "paid" };
    }
    pruneSavedVouchersServer().then(function () {
      try { window.dispatchEvent(new CustomEvent("arv-peti-refresh")); } catch (e) {}
    });
  }

  /* ---------- DOM + gaya (DOF: transparan, burem, gelap) ---------- */
  var CSS =
  ".egg-scrim{position:fixed;inset:0;z-index:1300;display:flex;align-items:center;justify-content:center;" +
  "padding:16px;opacity:0;transition:opacity .25s ease;overflow-y:auto;" +
  "background:rgba(7,12,26,.42);-webkit-backdrop-filter:blur(14px) brightness(.55) saturate(.85);" +
  "backdrop-filter:blur(14px) brightness(.55) saturate(.85)}" +
  ".egg-scrim.hidden{display:none}.egg-scrim.show{opacity:1}" +
  ".egg-panel{max-width:400px;width:100%;margin:auto;text-align:center;color:#f5f5f6;" +
  "font-family:Archivo,system-ui,sans-serif;background:transparent;border:0;box-shadow:none}" +
  ".egg-title{font-size:24px;font-weight:800;margin:0 0 2px;text-shadow:0 2px 18px rgba(0,0,0,.6)}" +
  ".egg-sub{margin:0 0 6px;font-size:14px;color:#c7d2ea;text-shadow:0 1px 12px rgba(0,0,0,.6)}" +
  ".egg-stage{position:relative;height:330px;perspective:900px}" +
  ".egg-stage.violent{animation:eggViolent .72s linear}" +
  "@keyframes eggViolent{0%,100%{transform:translate(0,0) rotate(0)}10%{transform:translate(-9px,3px) rotate(-1.6deg)}" +
  "22%{transform:translate(9px,-4px) rotate(1.6deg)}34%{transform:translate(-11px,-2px) rotate(-2deg)}" +
  "46%{transform:translate(11px,4px) rotate(2deg)}58%{transform:translate(-8px,5px) rotate(-1.4deg)}" +
  "70%{transform:translate(8px,-5px) rotate(1.4deg)}84%{transform:translate(-5px,2px) rotate(-.8deg)}}" +
  ".egg-gl{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:pointer;touch-action:manipulation;" +
  "-webkit-tap-highlight-color:transparent}" +
  ".egg-ripple{position:absolute;width:18px;height:18px;border:3px solid #ffd75e;border-radius:50%;" +
  "transform:translate(-50%,-50%);pointer-events:none;z-index:6;box-shadow:0 0 18px #ffb300;" +
  "animation:eggRip .65s ease-out forwards}@keyframes eggRip{to{width:170px;height:170px;opacity:0;border-width:1px}}" +
  ".egg-shard{position:absolute;background:linear-gradient(145deg,#6d8ac0,#16233f);border:1px solid #ffd75e;" +
  "clip-path:polygon(50% 0,100% 72%,68% 100%,8% 82%,0 28%);pointer-events:none;z-index:7;" +
  "animation:eggFly 1.25s cubic-bezier(.1,.75,.3,1) forwards}" +
  "@keyframes eggFly{30%{opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--rr)) scale(.45);opacity:0}}" +
  ".egg-flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:1400}" +
  ".egg-flash.born{animation:eggFlashBorn .45s ease-out forwards}" +
  "@keyframes eggFlashBorn{from{opacity:0}to{opacity:1}}" +
  ".egg-flash.hold{opacity:1;animation:eggFlashHold 1.6s ease-in-out infinite}" +
  "@keyframes eggFlashHold{0%,100%{opacity:1}50%{opacity:.93}}" +
  ".egg-flash.fade{animation:eggFlashFade .8s ease-out forwards}" +
  "@keyframes eggFlashFade{from{opacity:1}to{opacity:0}}" +
  ".egg-dots{display:flex;gap:8px;justify-content:center;margin:2px 0 10px}" +
  ".egg-dot{width:9px;height:9px;border-radius:50%;border:1px solid #c9a94e}" +
  ".egg-dot.on{background:#ffd75e;box-shadow:0 0 12px #ffb300}" +
  ".egg-ticketwrap{position:absolute;left:50%;top:104px;width:min(340px,94%);opacity:0;" +
  "transform:translateX(-50%);z-index:3;pointer-events:none}" +
  ".egg-ticketwrap.show{opacity:1;pointer-events:auto}" +
  ".egg-ticket{padding:6px;border-radius:12px;box-shadow:0 0 44px rgba(255,205,64,.45),0 18px 36px rgba(0,0,0,.45);" +
  "transform-style:preserve-3d;cursor:grab;touch-action:none}" +
  ".egg-ticket-in{border:1px solid rgba(0,0,0,.28);border-radius:8px;padding:10px 12px;position:relative;" +
  "overflow:hidden;display:flex;align-items:stretch;gap:10px;text-align:left;transform:translateZ(24px)}" +
  ".egg-ticket-in:before{content:\"\";position:absolute;inset:4px;border:1px solid rgba(0,0,0,.18);" +
  "border-radius:5px;pointer-events:none}" +
  ".egg-shine{position:absolute;inset:-40%;pointer-events:none;" +
  "background:linear-gradient(105deg,transparent 34%,rgba(255,255,255,.75) 49%,transparent 64%);transform:translateX(-70%)}" +
  ".egg-tk-left{flex:1.25;min-width:0}.egg-tk-right{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}" +
  ".egg-tk-logo{width:104px;height:auto;display:block;margin-bottom:4px}" +
  ".egg-tk-tier{font-size:10px;font-weight:800;letter-spacing:.3em}" +
  ".egg-tk-off{font-family:Georgia,serif;font-size:27px;line-height:1.05}" +
  ".egg-tk-note{font-size:11px;opacity:.85}" +
  ".egg-tk-perf{width:0;border-left:2px dashed rgba(0,0,0,.35);position:relative}" +
  ".egg-tk-code{font-family:ui-monospace,monospace;font-size:14px;font-weight:800;letter-spacing:.06em;word-break:break-all}" +
  ".egg-tk-exp{font-size:11px;opacity:.85;margin-top:3px}" +
  ".egg-actions{display:flex;gap:8px;justify-content:center;margin-top:12px}" +
  ".egg-actions.hidden,.egg-voucher.hidden{display:none}" +
  ".egg-btn{font-family:inherit;font-weight:800;font-size:14px;padding:11px 18px;border-radius:999px;" +
  "border:1px solid rgba(245,245,246,.5);background:rgba(26,42,79,.72);color:#f5f5f6;cursor:pointer}" +
  ".egg-btn-primary{background:#af1b32;border-color:#af1b32}" +
  ".egg-btn-ghost{background:transparent;border:0;text-decoration:underline;margin-top:8px}" +
  ".egg-toast{min-height:20px;font-size:13px;font-weight:700;margin:8px 0 0;color:#f6e27a}" +
  "@media(prefers-reduced-motion:reduce){.egg-stage.violent,.egg-flash.hold{animation:none}}";

  var scrim = null, raf = null;
  var state = { phase: "idle", taps: 0, voucher: null, detail: null,
    buyerName: "", claimFails: 0 };
  var glState = { taps: 0, shownCrack: 0, shakeUntil: 0, shakeAmp: 1,
    openAt: 0, hit: [0, 0], locked: false };

  function ensureDom() {
    if (scrim) return scrim;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    scrim = document.createElement("div");
    scrim.className = "egg-scrim hidden";
    scrim.setAttribute("role", "dialog");
    scrim.setAttribute("aria-modal", "true");
    scrim.setAttribute("aria-labelledby", "egg-title");
    scrim.innerHTML =
      '<div class="egg-flash" id="egg-flash"></div>' +
      '<div class="egg-panel">' +
        '<h3 class="egg-title" id="egg-title">Telur Misteri</h3>' +
        '<p class="egg-sub" id="egg-sub">Ketuk telurnya 3 kali</p>' +
        '<div class="egg-stage" id="egg-stage">' +
          '<canvas class="egg-gl" id="egg-gl" aria-label="Telur misteri, ketuk tiga kali"></canvas>' +
          '<div class="egg-ticketwrap" id="egg-ticketwrap">' +
            '<div class="egg-ticket" id="egg-ticket"><div class="egg-ticket-in" id="egg-ticket-in">' +
              '<div class="egg-shine" id="egg-shine"></div>' +
              '<div class="egg-tk-left">' +
                '<img class="egg-tk-logo" id="egg-tk-logo" alt="ARV Supply">' +
                '<div class="egg-tk-tier" id="egg-tk-tier"></div>' +
                '<div class="egg-tk-off" id="egg-tk-off"></div>' +
                '<div class="egg-tk-note">Untuk satu skill pilihanmu</div>' +
              '</div><div class="egg-tk-perf"></div>' +
              '<div class="egg-tk-right">' +
                '<div class="egg-tk-code" id="egg-tk-code"></div>' +
                '<div class="egg-tk-exp" id="egg-tk-exp"></div>' +
              '</div>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="egg-dots"><div class="egg-dot"></div><div class="egg-dot"></div><div class="egg-dot"></div></div>' +
        '<div class="egg-voucher hidden" id="egg-voucher">' +
          '<div class="egg-actions">' +
            '<button type="button" class="egg-btn egg-btn-primary" id="egg-peti">Buka Peti</button>' +
            '<button type="button" class="egg-btn" id="egg-copy">Salin kode</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="egg-btn egg-btn-ghost" id="egg-close">Nanti saja</button>' +
        '<p class="egg-toast" id="egg-toast" role="status"></p>' +
      '</div>';
    document.body.appendChild(scrim);
    var canvas = scrim.querySelector("#egg-gl");
    canvas.addEventListener("click", function (e) { onTap(e); });
    scrim.querySelector("#egg-close").addEventListener("click", close);
    scrim.addEventListener("click", function (e) { if (e.target === scrim) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && scrim && !scrim.classList.contains("hidden")) close();
    });
    scrim.querySelector("#egg-peti").addEventListener("click", openPetiHadiah);
    scrim.querySelector("#egg-copy").addEventListener("click", function () {
      if (state.voucher) copyCodeText(state.voucher.code);
    });
    initTicketDrag();
    initGl();
    return scrim;
  }
  function toast(msg) {
    var el = scrim && scrim.querySelector("#egg-toast");
    if (el) el.textContent = msg;
  }
  function copyCodeText(text) {
    function ok() { toast("Kode tersalin! Tempel di kolom voucher saat checkout ya."); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { toast("Catat kodenya manual ya: " + text); });
    } else toast("Catat kodenya manual ya: " + text);
  }

  /* ---------- WebGL telur 3D (mockup bos) ---------- */
  var gl = null, prog = null, uni = {};
  function initGl() {
    var canvas = scrim.querySelector("#egg-gl");
    gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;
    var vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    var fs = [
      "precision highp float;uniform vec2 R;uniform float T;uniform float OPEN;",
      "uniform float SHAKE;uniform float CRACK;uniform vec2 HIT;",
      "mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
      "float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}",
      "float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
      "return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),",
      "mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}",
      "float eggSDF(vec3 p){float grow=(.82+CRACK*.34+SHAKE*.06)*(1.+OPEN*1.15);p/=grow;",
      "p.y+=.12*sin(T*2.2)*(1.-OPEN);p.x+=SHAKE*sin(T*72.)*.075;p.y+=SHAKE*cos(T*64.)*.05;",
      "p.xz*=rot(T*.55+OPEN*2.2);p.xy*=rot(sin(T*1.7)*.05+SHAKE*sin(T*55.)*.09);",
      "vec3 q=p/vec3(.92,1.24,.92);float taper=1.+.16*smoothstep(-1.2,1.3,p.y);",
      "return (length(q*taper)-1.12)*.92*grow;}",
      "vec3 eggNormal(vec3 p){float e=.012;vec2 k=vec2(1.,-1.);",
      "return normalize(k.xyy*eggSDF(p+k.xyy*e)+k.yyx*eggSDF(p+k.yyx*e)+k.yxy*eggSDF(p+k.yxy*e)+k.xxx*eggSDF(p+k.xxx*e));}",
      "void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 col=vec3(0.);float alpha=0.;",
      "float halo=exp(-length(uv-vec2(0.,-.08))*1.9);",
      "col+=vec3(1.,.55,.08)*halo*(.2+CRACK*.42+SHAKE*.4+OPEN*.8);alpha=max(alpha,halo*.45);",
      "float ringY=-1.08+.10*sin(uv.x*2.2);",
      "float ring=exp(-abs(uv.y-ringY)*38.)*smoothstep(1.3,.45,abs(uv.x));",
      "float dashes=.55+.45*sin(atan(uv.y+1.,uv.x)*26.-T*7.);",
      "col+=vec3(1.,.58,.05)*ring*dashes*1.8;alpha=max(alpha,ring);",
      "vec3 ro=vec3(0.,.05,4.6),rd=normalize(vec3(uv,-2.35));float t=0.;bool hit=false;vec3 p;",
      "for(int i=0;i<80;i++){p=ro+rd*t;float d=eggSDF(p);if(d<.008){hit=true;break;}t+=d*.8;if(t>10.)break;}",
      "if(hit&&OPEN<.98){vec3 lp=p;lp.xz*=rot(T*.55+OPEN*2.2);",
      "float holes=noise(lp*5.2+vec3(0.,OPEN*3.,0.));",
      "if(OPEN>.04&&holes<OPEN*1.05){col+=vec3(1.,.9,.55)*exp(-abs(holes-OPEN*1.05)*16.)*2.;alpha=max(alpha,.95);}",
      "else{vec3 n=eggNormal(p);",
      "float crack=pow(1.-abs(noise(lp*3.2)-.5)*2.,13.);",
      "float crack2=pow(1.-abs(noise(lp*6.8+4.7)-.5)*2.,20.);",
      "float crack3=pow(1.-abs(noise(lp*11.+9.1)-.5)*2.,30.);",
      "float glow=(crack*1.7+crack2+crack3*CRACK)*(.08+CRACK*1.65)+exp(-length(uv-HIT)*3.)*SHAKE*1.6;",
      "vec3 base=mix(vec3(.035,.07,.16),vec3(.24,.37,.62),clamp(n.y*.5+.62,0.,1.));",
      "base=mix(base,vec3(.36,.19,.05),clamp(-p.y*.32+.2,0.,.65));",
      "vec3 L=normalize(vec3(-.55,.75,.85));float dif=max(dot(n,L),0.);",
      "float spec=pow(max(dot(reflect(-L,n),-rd),0.),72.);",
      "float rim=pow(1.-max(dot(n,-rd),0.),2.5);",
      "vec3 c=base*(.32+dif*1.08)+vec3(1.)*spec*.9+vec3(1.,.62,.12)*rim*.9;",
      "c+=vec3(1.,.42,.03)*glow*(1.2+SHAKE*1.5+OPEN*3.);",
      "c+=vec3(1.,.94,.66)*pow(glow,2.2)*1.5;",
      "c+=vec3(1.,.9,.5)*exp(-abs(holes-OPEN*1.05)*13.)*OPEN*2.2;",
      "col=c;alpha=1.;}}",
      "for(int i=0;i<60;i++){float fi=float(i);",
      "vec2 sp=vec2(sin(fi*37.7)*(1.1+OPEN*.7),mod(fi*.37+T*(.16+fract(fi*.61)*.3),2.4)-1.3);",
      "float s=exp(-length(uv-sp)*84.)*(.25+1.2*CRACK+SHAKE+OPEN*1.4)*(.45+.55*sin(T*4.+fi));",
      "col+=vec3(1.,.72,.18)*s;alpha=max(alpha,s*.85);}",
      "gl_FragColor=vec4(col,alpha);}"
    ].join("\n");
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
    }
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["R", "T", "OPEN", "SHAKE", "CRACK", "HIT"].forEach(function (n) {
      uni[n] = gl.getUniformLocation(prog, n);
    });
  }
  function resizeGl() {
    if (!gl) return;
    var canvas = scrim.querySelector("#egg-gl");
    var r = canvas.parentElement.getBoundingClientRect();
    var d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(2, r.width * d);
    canvas.height = Math.max(2, r.height * d);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function loop(now) {
    if (!scrim || scrim.classList.contains("hidden")) return;
    now = performance.now();
    if (gl && prog) {
      glState.shownCrack += (glState.taps / 3 - glState.shownCrack) * 0.12;
      var open = glState.openAt ? Math.min(1, (now - glState.openAt) / 620) : 0;
      var shake = now < glState.shakeUntil
        ? Math.min(1, (glState.shakeUntil - now) / 260) * glState.shakeAmp : 0;
      var canvas = scrim.querySelector("#egg-gl");
      canvas.style.opacity = String(1 - open);
      gl.uniform2f(uni.R, canvas.width, canvas.height);
      gl.uniform1f(uni.T, reduced ? 0 : now / 1000);
      gl.uniform1f(uni.OPEN, open);
      gl.uniform1f(uni.SHAKE, shake);
      gl.uniform1f(uni.CRACK, glState.shownCrack);
      gl.uniform2f(uni.HIT, glState.hit[0], glState.hit[1]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    raf = requestAnimationFrame(loop);
  }

  /* ---------- serpihan + tiket ---------- */
  function burst(x, y, n, big) {
    var stage = scrim.querySelector("#egg-stage");
    for (var i = 0; i < n; i++) {
      var s = document.createElement("div");
      s.className = "egg-shard";
      var sz = big ? 16 + Math.random() * 42 : 12 + Math.random() * 18;
      s.style.width = sz + "px"; s.style.height = sz * 1.35 + "px";
      s.style.left = (x + (Math.random() * 90 - 45)) + "px";
      s.style.top = (y + (Math.random() * 120 - 70)) + "px";
      var a = Math.random() * Math.PI * 2;
      var d = (big ? 150 : 55) + Math.random() * (big ? 260 : 80);
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", (Math.sin(a) * d * 0.75 + 110) + "px");
      s.style.setProperty("--rr", (Math.random() * 900 - 450) + "deg");
      stage.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 1300); })(s);
    }
  }
  function fillTicket(v) {
    var rar = rarityOf(v.discount_percent);
    var ticket = scrim.querySelector("#egg-ticket");
    var inner = scrim.querySelector("#egg-ticket-in");
    ticket.style.background = rar.foil;
    inner.style.background = "linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.18) 55%,rgba(255,255,255,.45))";
    inner.style.color = rar.ink;
    scrim.querySelector("#egg-tk-logo").src = asset("assets/egg-logo-" + rar.key + ".png");
    scrim.querySelector("#egg-tk-tier").textContent = rar.name.toUpperCase();
    scrim.querySelector("#egg-tk-off").textContent = "Voucher " + v.discount_percent + "%";
    scrim.querySelector("#egg-tk-code").textContent = v.code;
    var expTxt = "Berlaku 3 hari · sekali pakai";
    if (v.expires_at) {
      var expD = new Date(v.expires_at);
      if (!isNaN(expD.getTime())) {
        var hh = ("0" + expD.getHours()).slice(-2), mm = ("0" + expD.getMinutes()).slice(-2);
        var tgl = expD.getDate() + " " + ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][expD.getMonth()];
        expTxt = "Berlaku sampai " + tgl + " " + hh + ":" + mm;
      }
    }
    scrim.querySelector("#egg-tk-exp").textContent = expTxt;
  }
  function initTicketDrag() {
    var ticket = scrim.querySelector("#egg-ticket");
    var shine = scrim.querySelector("#egg-shine");
    var drag = null, ry = 0, rx = 0;
    function apply() {
      ticket.style.transform = "rotateY(" + ry + "deg) rotateX(" + rx + "deg)";
      shine.style.transform = "translateX(" + (-70 + ry * 2.2) + "%)";
    }
    ticket.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, ry: ry, rx: rx };
      try { ticket.setPointerCapture(e.pointerId); } catch (err) {}
    });
    ticket.addEventListener("pointermove", function (e) {
      if (!drag) return;
      ry = Math.max(-38, Math.min(38, drag.ry + (e.clientX - drag.x) * 0.45));
      rx = Math.max(-24, Math.min(24, drag.rx - (e.clientY - drag.y) * 0.35));
      apply();
    });
    ticket.addEventListener("pointerup", function () {
      drag = null;
      var back = setInterval(function () {
        ry *= 0.82; rx *= 0.82; apply();
        if (Math.abs(ry) < 0.2 && Math.abs(rx) < 0.2) clearInterval(back);
      }, 16);
    });
  }

  /* ---------- alur ketuk ---------- */
  function setDots(n) {
    var dots = scrim.querySelectorAll(".egg-dot");
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("on", i < n);
  }
  function setSub(txt) { scrim.querySelector("#egg-sub").textContent = txt; }
  function resetEgg(taps) {
    state.taps = taps || 0;
    state.phase = state.taps ? "cracked" : "idle";
    glState.taps = state.taps;
    glState.shownCrack = state.taps / 3;
    glState.openAt = 0; glState.locked = false; glState.shakeUntil = 0;
    scrim.querySelector("#egg-stage").classList.remove("violent");
    scrim.querySelector("#egg-gl").style.opacity = "1";
    var flash = scrim.querySelector("#egg-flash");
    flash.className = "egg-flash";
    scrim.querySelector("#egg-ticketwrap").classList.remove("show");
    scrim.querySelector("#egg-voucher").classList.add("hidden");
    setDots(state.taps);
    setSub(state.taps === 2 ? "Hampir meledak… sekali lagi" : "Ketuk telurnya 3 kali");
    window.__eggStatus = { phase: state.phase, taps: state.taps };
  }
  function onTap(e) {
    if (state.phase !== "idle" && state.phase !== "cracked") return;
    if (glState.locked) return;
    var stage = scrim.querySelector("#egg-stage");
    var r = stage.getBoundingClientRect();
    var x = e && e.clientX ? e.clientX - r.left : r.width / 2;
    var y = e && e.clientY ? e.clientY - r.top : r.height / 2;
    var m = Math.min(r.width, r.height);
    glState.hit = [(x / r.width * 2 - 1) * (r.width / m), -(y / r.height * 2 - 1) * (r.height / m)];
    state.taps += 1;
    glState.taps = state.taps;
    glState.shakeAmp = state.taps === 3 ? 1.7 : 1;
    glState.shakeUntil = performance.now() + (state.taps === 3 ? 760 : 520);
    var rip = document.createElement("div");
    rip.className = "egg-ripple";
    rip.style.left = x + "px"; rip.style.top = y + "px";
    stage.appendChild(rip);
    setTimeout(function () { rip.remove(); }, 700);
    setDots(state.taps);
    if (state.taps === 1) {
      state.phase = "cracked";
      setSub("Makin besar, makin retak…");
      burst(x, y, 8, false);
      if (navigator.vibrate) navigator.vibrate(40);
      window.__eggStatus = { phase: "cracked", taps: 1 };
      return;
    }
    if (state.taps === 2) {
      state.phase = "cracked";
      setSub("Hampir meledak… sekali lagi");
      burst(x, y, 14, false);
      if (navigator.vibrate) navigator.vibrate(55);
      window.__eggStatus = { phase: "cracked", taps: 2 };
      return;
    }
    // Ketuk 3: getar hebat dulu, meledak + flashbang, flash DITAHAN
    // selama kode dimuat dari server, reda sesudah kode siap.
    glState.locked = true;
    state.phase = "claiming";
    setSub("Getar hebat…");
    stage.classList.add("violent");
    if (navigator.vibrate) navigator.vibrate([45, 35, 45, 35, 70, 45, 220]);
    window.__eggStatus = { phase: "claiming", taps: 3 };
    var claimPromise = claimEgg();
    setTimeout(function () {
      setSub("Meledak!");
      burst(r.width / 2, r.height * 0.52, 90, true);
      glState.openAt = performance.now();
      var flash = scrim.querySelector("#egg-flash");
      flash.className = "egg-flash born";
      setTimeout(function () {
        if (state.phase === "claiming") flash.className = "egg-flash hold";
      }, 450);
      window.__eggStatus = { phase: "flash", taps: 3 };
    }, reduced ? 60 : 740);
    claimPromise.then(function (voucher) {
      state.voucher = voucher;
      fillTicket(voucher);
      // Tiket sudah di tempatnya di balik flash; flash reda, tanpa pop-up.
      scrim.querySelector("#egg-ticketwrap").classList.add("show");
      scrim.querySelector("#egg-voucher").classList.remove("hidden");
      var rar = rarityOf(voucher.discount_percent);
      setSub("Kamu dapat " + rar.name + "!");
      state.phase = "voucher";
      addSavedVoucher(voucher);
      try { window.dispatchEvent(new CustomEvent("arv-peti-refresh")); } catch (err) {}
      var flash = scrim.querySelector("#egg-flash");
      flash.className = "egg-flash fade";
      setTimeout(function () { flash.className = "egg-flash"; }, 850);
      window.__eggStatus = { phase: "voucher", taps: 3,
        percent: voucher.discount_percent, code: voucher.code, rarity: rar.name };
    }).catch(function () {
      var flash = scrim.querySelector("#egg-flash");
      flash.className = "egg-flash";
    });
  }

  function show(detail) {
    state.detail = detail || {};
    state.voucher = null;
    state.claimFails = 0;
    var root = ensureDom();
    root.querySelector("#egg-title").textContent = "Telur Misteri";
    toast("");
    resetEgg(0);
    if (state.detail.kind === "free") setSub("Ketuk telurnya 3 kali — diskon hingga 50%");
    root.classList.remove("hidden");
    requestAnimationFrame(function () {
      root.classList.add("show");
      resizeGl();
    });
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
    window.__eggStatus = { phase: "idle", taps: 0 };
  }
  function close() {
    if (!scrim) return;
    cancelAnimationFrame(raf);
    scrim.classList.remove("show");
    setTimeout(function () { scrim.classList.add("hidden"); }, 220);
    if (state.voucher) addSavedVoucher(state.voucher);
    try { window.dispatchEvent(new CustomEvent("arv-peti-refresh")); } catch (e) {}
  }
  function openPetiHadiah() {
    close();
    setTimeout(function () {
      if (window.ARVPeti && window.ARVPeti.bukaHadiah) window.ARVPeti.bukaHadiah();
    }, 240);
  }
  function hasPendingEgg() {
    return !!(state.detail && !state.voucher &&
      (state.phase === "idle" || state.phase === "cracked" || state.phase === "claiming"));
  }
  function openPending() {
    if (state.voucher) { openPetiHadiah(); return; }
    var root = ensureDom();
    root.classList.remove("hidden");
    requestAnimationFrame(function () { root.classList.add("show"); resizeGl(); });
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", function () {
    if (scrim && !scrim.classList.contains("hidden")) resizeGl();
  });
  window.addEventListener("arv-downloaded", function (e) {
    var detail = (e && e.detail) || {};
    var isPaid = detail.kind === "paid";
    var isFree = detail.kind === "free";
    if (!isPaid && !isFree) return;
    var mockPreview = new URLSearchParams(location.search).has("mock");
    if (!mockPreview && isPaid && (!detail.order_id || !detail.download_token)) return;
    if (!mockPreview && isFree && !detail.mystery_claim_token) return;
    var key = "arv-egg-" + (detail.order_id || ((isFree ? "free-" : "") + (detail.skill_id || "x")));
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (err) {}
    setTimeout(function () { show(detail); }, 250);
  });
  window.addEventListener("arv-voucher-used", function (e) {
    var code = e && e.detail && e.detail.code;
    if (!code) return;
    removeSavedVoucher(code);
    clearVoucherStatusThrottle();
    if (state.voucher && state.voucher.code === code) state.voucher = null;
  });

  restoreVoucherChip();

  /* Mode tes ?mock=1: telur beranda membuka overlay telur contoh.
     Tanpa ini handler beranda hanya menulis "muncul sesudah pembelian"
     karena tidak ada telur pending, jadi mock tidak bisa diketuk. */
  if (new URLSearchParams(location.search).has("mock")) {
    var bindMockEgg = function () {
      var btn = document.getElementById("egg-beranda");
      if (!btn || btn.dataset.eggMockBound) return;
      btn.dataset.eggMockBound = "1";
      btn.addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        show({ kind: "paid", order_id: "mock", download_token: "mock" });
      });
      var st = document.getElementById("egg-beranda-status");
      if (st) st.textContent = "Mode tes: ketuk telurnya";
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bindMockEgg);
    } else {
      bindMockEgg();
    }
  }

  window.ARVMysteryEgg = {
    show: show, tap: onTap, close: close,
    hasPendingEgg: hasPendingEgg, openPending: openPending,
    getState: function () { return state; },
    TIERS: TIERS
  };
})();
