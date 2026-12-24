/* Visitor counter + fallback cache (24 Des malam).
   Angka terakhir yang berhasil diambil disimpan di localStorage dan
   langsung ditampilkan pada kunjungan berikutnya; fetch jaringan
   memperbaruinya. Bila jaringan gagal, angka cache tetap tampil
   (bukan angka karangan). Tanpa cache dan jaringan gagal: pill
   tetap sembunyi. */
(function () {
  var pill = document.getElementById("visitor-pill");
  var total = document.getElementById("visitor-total");
  if (!pill || !total) return;
  if (/[?&]admin\b/.test(location.search)) return;

  var CACHE_KEY = "arv-visitor-total";
  function tampil(n) {
    if (typeof n !== "number" || !isFinite(n) || n < 0) return false;
    total.textContent = Math.round(n).toLocaleString("id-ID");
    pill.hidden = false;
    return true;
  }
  try {
    var cache = Number(localStorage.getItem(CACHE_KEY));
    if (cache > 0) tampil(cache);
  } catch (e) {}

  var path = location.pathname;
  var beranda = path === "/" || path === "/index.html" ||
    path === "/arv-preview/" || path === "/arv-preview/index.html";
  var sudah = false;
  try { sudah = sessionStorage.getItem("arv-visit-counted") === "1"; } catch (e) {}
  var rpc = (!beranda || sudah) ? "visitor_total" : "bump_visitor";
  var key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
  fetch("https://ekqkzxsamvstdxmxqrsf.supabase.co/rest/v1/rpc/" + rpc, {
    method: "POST",
    signal: ctrl ? ctrl.signal : undefined,
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: "{}"
  }).then(function (res) {
    if (timer) clearTimeout(timer);
    return res.ok ? res.json() : null;
  }).then(function (n) {
    if (tampil(n)) {
      try {
        sessionStorage.setItem("arv-visit-counted", "1");
        localStorage.setItem(CACHE_KEY, String(Math.round(n)));
      } catch (e) {}
    }
  }).catch(function () { /* fallback: angka cache di atas tetap tampil */ });
})();
