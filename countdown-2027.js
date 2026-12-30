/* Countdown Spesial Tahun Baru ARV: semua skill Rp2.027, 1 Jan 2027 00.00-24.00 WIB.
   Waktu acuan dari header Date server (fetch HEAD no-store), bukan jam HP pembeli.
   Gagal ambil waktu server -> pakai jam perangkat sebagai cadangan. */
(function () {
  var MULAI = Date.parse('2026-12-31T17:00:00Z'); /* 1 Jan 2027 00.00 WIB */
  var SELESAI = Date.parse('2027-01-01T17:00:00Z'); /* 2 Jan 2027 00.00 WIB */
  var el = document.getElementById('cd2027');
  if (!el) return;
  var elTeks = el.querySelector('.cd2027-waktu');
  var elAngka = el.querySelector('.cd2027-angka');
  var selisihServer = 0; /* serverNow - clientNow */
  var timer = null;

  function sekarang() { return Date.now() + selisihServer; }
  function dua(n) { return (n < 10 ? '0' : '') + n; }

  function render() {
    var now = sekarang();
    if (now >= SELESAI) {
      el.hidden = true;
      if (timer) clearInterval(timer);
      return;
    }
    el.hidden = false;
    if (now < MULAI) {
      var sisa = Math.floor((MULAI - now) / 1000);
      var j = Math.floor(sisa / 3600);
      var m = Math.floor((sisa % 3600) / 60);
      var d = sisa % 60;
      elTeks.firstChild.textContent = 'Mulai dalam ';
      elAngka.textContent = dua(j) + ':' + dua(m) + ':' + dua(d);
    } else {
      elTeks.firstChild.textContent = 'Promo dimulai — hari ini saja sampai 24.00 WIB. Sisa ';
      var sisa2 = Math.floor((SELESAI - now) / 1000);
      var j2 = Math.floor(sisa2 / 3600);
      var m2 = Math.floor((sisa2 % 3600) / 60);
      var d2 = sisa2 % 60;
      elAngka.textContent = dua(j2) + ':' + dua(m2) + ':' + dua(d2);
    }
  }

  function mulai() {
    render();
    timer = setInterval(render, 1000);
  }

  try {
    fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var tgl = r.headers.get('date');
      if (tgl) {
        var server = Date.parse(tgl);
        if (!isNaN(server)) selisihServer = server - Date.now();
      }
      mulai();
    }).catch(mulai);
  } catch (e) { mulai(); }
})();
