/* Promo Tahun Baru 2027 ARV: semua skill Rp2.027, 1 Jan 2027 00.00-24.00 WIB.
   Konfigurasi yang sama dibaca checkout server (tabel promo_config):
   enabled=false adalah saklar bunuh promo di tampilan + server.
   Flag sinkron dari jendela waktu supaya harga katalog/detail langsung
   benar saat render pertama; konfigurasi server diverifikasi async,
   bila saklar mati halaman dimuat ulang sekali tanpa promo. */
(function () {
  var MULAI = Date.parse('2026-12-31T17:00:00Z');
  var SELESAI = Date.parse('2027-01-01T17:00:00Z');
  var HARGA = 2027;
  var now = Date.now();
  var aktif = now >= MULAI && now < SELESAI;
  try {
    if (sessionStorage.getItem('arv-promo2027-mati') === '1') aktif = false;
  } catch (e) {}
  window.__promo2027Aktif = aktif;
  window.__promo2027Harga = HARGA;

  function sembunyikanFlash() {
    document.querySelectorAll('.flash-wrap').forEach(function (el) { el.hidden = true; });
    document.querySelectorAll('.judul-katalog').forEach(function (el) {
      if (/Flash Sale/i.test(el.textContent || '')) el.hidden = true;
    });
    ['bundle-card', 'bundle-pagi-card', 'bundle-detail-extra'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }
  function kunciVoucher() {
    var input = document.getElementById('voucher-code');
    if (!input || input.dataset.promo2027) return;
    input.dataset.promo2027 = '1';
    input.disabled = true;
    input.value = '';
    input.placeholder = 'Promo Rp2.027 tidak bisa digabung kode';
    var btn = document.getElementById('btn-voucher-apply');
    if (btn) btn.disabled = true;
    var msg = document.getElementById('voucher-msg');
    if (msg) {
      msg.hidden = false;
      msg.textContent = 'Kode affiliator dan voucher libur selama promo 1 Januari.';
      msg.className = 'voucher-msg';
    }
  }
  function terapkan() {
    if (!window.__promo2027Aktif) return;
    sembunyikanFlash();
    kunciVoucher();
  }
  if (aktif) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', terapkan);
    } else terapkan();
    new MutationObserver(terapkan).observe(document.documentElement, { childList: true, subtree: true });
  }

  /* Verifikasi konfigurasi + waktu server (saklar bunuh). */
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE';
  fetch('https://ekqkzxsamvstdxmxqrsf.supabase.co/rest/v1/promo_config?select=enabled,starts_at,ends_at,price&id=eq.1', {
    headers: { apikey: ANON, Authorization: 'Bearer ' + ANON }, cache: 'no-store'
  }).then(function (r) {
    var tgl = r.headers.get('date');
    var serverNow = tgl ? Date.parse(tgl) : Date.now();
    return r.json().then(function (rows) { return { rows: rows, serverNow: serverNow }; });
  }).then(function (out) {
    var cfg = out.rows && out.rows[0];
    if (!cfg) return;
    var serverAktif = cfg.enabled === true &&
      out.serverNow >= Date.parse(cfg.starts_at) &&
      out.serverNow < Date.parse(cfg.ends_at);
    if (serverAktif !== aktif) {
      try {
        if (!serverAktif) sessionStorage.setItem('arv-promo2027-mati', '1');
        else sessionStorage.removeItem('arv-promo2027-mati');
      } catch (e) {}
      location.reload();
    }
  }).catch(function () {});
})();
