/* Prototipe dashboard admin Vue — SATU pintu, dua bagian: Toko ARV + ArviPay.
   Data contoh lokal saja. Tidak ada panggilan jaringan, tidak ada kredensial. */
const { createApp, ref, computed } = Vue;
const rp = n => "Rp" + n.toLocaleString("id-ID");

const App = {
  setup() {
    const masuk = ref(false);
    const panel = ref("ringkasan");
    const bagian = ref("toko");           // bagian aktif: "toko" (kiri) atau "pay" (kanan)
    const terakhir = { toko: "ringkasan", pay: "pay-merchant" };
    const bukaBagian = b => { bagian.value = b; panel.value = terakhir[b]; };
    const pilih = p => { panel.value = p; terakhir[bagian.value] = p; };
    const grup = computed(() => panel.value.startsWith("pay-") ? "ArviPay" : "Toko ARV");

    /* ---------- data contoh Toko ARV ---------- */
    const pesanan = ref([
      { id: "ARV-261223-014", pembeli: "Rizky Pratama", produk: "Lirik coding v2", total: 5578, status: "lunas", jam: "06:58", unduh: "sudah" },
      { id: "ARV-261223-013", pembeli: "Sinta Dewi", produk: "Stickman 2.5D Story V2", total: 14678, status: "lunas", jam: "06:41", unduh: "belum" },
      { id: "ARV-261223-012", pembeli: "Bima Aditya", produk: "Bundle Flash Sale Pagi", total: 9878, status: "menunggu QR", jam: "06:37", unduh: "-" },
      { id: "ARV-261223-011", pembeli: "Nadia Putri", produk: "UI Lirik", total: 0, status: "voucher 100%", jam: "06:22", unduh: "sudah" },
      { id: "ARV-261223-010", pembeli: "Fajar Nugroho", produk: "3D Blocky Story", total: 14678, status: "lunas", jam: "05:54", unduh: "sudah" },
      { id: "ARV-261223-009", pembeli: "Laras Ayu", produk: "Lirik Coding JJ (gratis)", total: 0, status: "gratis", jam: "05:31", unduh: "sudah" },
    ]);
    const filterPesanan = ref("semua");
    const pesananTampil = computed(() =>
      filterPesanan.value === "semua" ? pesanan.value : pesanan.value.filter(p => p.status === filterPesanan.value));

    const takCocok = ref([
      { id: 1, nominal: 20000, sumber: "DANA", jam: "22 Des 20:06", ket: "Tidak ada pesanan cocok di sekitar jam itu", dibaca: false },
      { id: 2, nominal: 92000, sumber: "DANA", jam: "20 Des 21:14", ket: "Belum diputuskan: tes atau telusuri", dibaca: false },
      { id: 3, nominal: 13000, sumber: "QRIS", jam: "19 Des 18:02", ket: "Sudah dicek, sinyal lama", dibaca: true },
    ]);
    const belumDibaca = computed(() => takCocok.value.filter(t => !t.dibaca).length);
    const tandaiSemua = () => takCocok.value.forEach(t => t.dibaca = true);

    const telur = ref([
      { tier: "Common 10%", kode: "TC-••••-8K2", untuk: "Sinta Dewi", sisa: "2 hari 7 jam", status: "belum dipakai" },
      { tier: "Rare 25%", kode: "TR-••••-41M", untuk: "Bima Aditya", sisa: "1 hari 3 jam", status: "belum dipakai" },
      { tier: "Legendary 100%", kode: "TL-••••-9QX", untuk: "Nadia Putri", sisa: "-", status: "sudah dipakai" },
      { tier: "Epic 50%", kode: "TE-••••-77B", untuk: "(belum dibuka)", sisa: "3 hari", status: "telur belum dibuka" },
    ]);

    const affiliator = ref([
      { nama: "Andreas", kode: "CHRIS20", klik: 142, penjualan: 0, komisi: 0, status: "lanjut + bahan" },
      { nama: "Irvan", kode: "AKSARA20", klik: 118, penjualan: 0, komisi: 0, status: "lanjut + bahan" },
      { nama: "Ikhwan", kode: "IKHWAN20", klik: 96, penjualan: 0, komisi: 0, status: "lanjut + bahan" },
      { nama: "Dzikri", kode: "DZIKRI20", klik: 54, penjualan: 0, komisi: 0, status: "perbaiki jalur dashboard" },
      { nama: "Kiki", kode: "KIKI20", klik: 21, penjualan: 0, komisi: 0, status: "tenggat terakhir" },
      { nama: "Aga", kode: "ABYAZ20", klik: 17, penjualan: 0, komisi: 0, status: "tenggat terakhir" },
      { nama: "Ditzzmods", kode: "DITZZ20", klik: 9, penjualan: 0, komisi: 0, status: "dihentikan" },
    ]);

    const katalog = ref([
      { nama: "Lirik Coding", harga: 3000, coret: 30000, terjual: 412, stok: "tanpa batas", tampil: true },
      { nama: "Lirik coding v2", harga: 5500, coret: 55000, terjual: 3, stok: "tanpa batas", tampil: true },
      { nama: "Stickman 2.5D Story V1", harga: 12600, coret: 84000, terjual: 17, stok: "sisa 3 / 20", tampil: true },
      { nama: "Stickman 2.5D Story V2", harga: 14600, coret: 84000, terjual: 6, stok: "sisa 14 / 20", tampil: true },
      { nama: "3D Blocky Story", harga: 14600, coret: 84000, terjual: 11, stok: "sisa 14 / 25", tampil: true },
      { nama: "UI Lirik", harga: 7000, coret: 70000, terjual: 188, stok: "tanpa batas", tampil: true },
      { nama: "Lirik Coding JJ", harga: 0, coret: 0, terjual: 1204, stok: "gratis", tampil: true },
    ]);
    const cari = ref("");
    const katalogTampil = computed(() =>
      katalog.value.filter(k => k.nama.toLowerCase().includes(cari.value.toLowerCase())));

    const flash = ref([
      { nama: "Flash Sale Pagi 07:00–10:00", harga: 9800, isi: "Phone UI + BloodRed + Keyglow", pool: 10, sisa: 8, buka: true },
      { nama: "Bundle Flash Sale Malam 18:00–22:00", harga: 9800, isi: "Kombinasi 1", pool: 20, sisa: 17, buka: false },
    ]);

    /* ---------- data contoh ArviPay ---------- */
    const merchant = ref([
      { nama: "ARV Supply (toko sendiri)", qris: "NMID ••••3819", penerima: "DANA", status: "aktif", hariIni: 14, nominal: 109104 },
      { nama: "LOMA STORE (uji Mode Warung)", qris: "belum diterbitkan", penerima: "DANA", status: "menunggu uji", hariIni: 0, nominal: 0 },
    ]);
    const transaksi = ref([
      { id: "PAY-8F31", merchant: "ARV Supply", nominal: 5578, cocok: "ARV-261223-014", jam: "06:58", status: "terkonfirmasi otomatis" },
      { id: "PAY-8F2C", merchant: "ARV Supply", nominal: 14678, cocok: "ARV-261223-013", jam: "06:41", status: "terkonfirmasi otomatis" },
      { id: "PAY-8E90", merchant: "ARV Supply", nominal: 20000, cocok: "tidak cocok", jam: "22 Des 20:06", status: "perlu keputusan bos" },
    ]);
    const listener = ref([
      { nama: "Poco X6 Pro (HP bos)", peran: "soundbox + listener", terhubung: true, detak: "12 detik lalu", baterai: "64%" },
      { nama: "HP DANA lama", peran: "listener cadangan", terhubung: false, detak: "3 hari lalu", baterai: "-" },
    ]);

    const navToko = [
      ["ringkasan", "Ringkasan"], ["pesanan", "Pesanan"], ["takcocok", "Pembayaran tidak cocok"],
      ["telur", "Telur Misteri"], ["affiliator", "Affiliator"], ["katalog", "Katalog & stok"],
      ["flash", "Flash Sale"],
    ];
    const navPay = [
      ["pay-merchant", "Merchant"], ["pay-transaksi", "Transaksi QRIS"], ["pay-listener", "Listener / Soundbox"],
    ];
    const judul = computed(() => [...navToko, ...navPay].find(n => n[0] === panel.value)[1]);

    return { masuk, panel, bagian, bukaBagian, pilih, grup, judul, navToko, navPay, rp,
      pesanan, filterPesanan, pesananTampil, takCocok, belumDibaca, tandaiSemua,
      telur, affiliator, katalog, cari, katalogTampil, flash, merchant, transaksi, listener };
  },
  template: `
  <div v-if="!masuk" class="login">
    <form class="login-card" @submit.prevent="masuk = true">
      <div class="logo">ARV <b>ADMIN</b></div>
      <p>Satu pintu admin: Toko ARV dan ArviPay dalam satu alamat.</p>
      <label>Email admin</label>
      <input type="email" placeholder="admin@contoh.id" autocomplete="off">
      <label>Kata sandi</label>
      <input type="password" placeholder="••••••••" autocomplete="off">
      <button class="btn full" type="submit">Masuk (prototipe)</button>
      <p class="note">Prototipe: login hanya tampilan, tidak tersambung ke akun asli.</p>
    </form>
  </div>

  <div v-else class="shell">
    <aside class="side">
      <div class="logo">ARV <b>ADMIN</b></div>
      <div class="sub">Satu alamat, dua bagian</div>
      <!-- kanan-kiri: aktif lebar + menu tampil, tidak aktif satu tombol vertikal di sisinya -->
      <div class="switcher">
        <nav v-if="bagian==='toko'" class="bagian toko" aria-label="Menu Toko ARV">
          <h3><i></i>Toko ARV</h3>
          <div class="nav">
            <button v-for="n in navToko" :key="n[0]" class="toko" :class="{on: panel===n[0]}" @click="pilih(n[0])">
              <span>{{ n[1] }}</span>
              <span v-if="n[0]==='takcocok' && belumDibaca" class="badge">{{ belumDibaca }}</span>
            </button>
          </div>
        </nav>
        <button v-else class="sisi toko" @click="bukaBagian('toko')" aria-label="Buka menu Toko ARV">
          <span class="panah">‹</span><span class="tegak">Toko ARV</span>
          <span v-if="belumDibaca" class="badge">{{ belumDibaca }}</span>
          <span class="mini">ketuk untuk buka</span>
        </button>

        <nav v-if="bagian==='pay'" class="bagian pay" aria-label="Menu ArviPay">
          <h3><i></i>ArviPay</h3>
          <div class="nav">
            <button v-for="n in navPay" :key="n[0]" class="pay" :class="{on: panel===n[0]}" @click="pilih(n[0])">
              <span>{{ n[1] }}</span>
              <span v-if="n[0]==='pay-listener'" class="badge ok">terhubung</span>
            </button>
          </div>
        </nav>
        <button v-else class="sisi pay" @click="bukaBagian('pay')" aria-label="Buka menu ArviPay">
          <span class="panah">›</span><span class="tegak">ArviPay</span>
          <span class="dot"></span>
          <span class="mini">ketuk untuk buka</span>
        </button>
      </div>
      <button class="keluar" @click="masuk=false">Keluar</button>
    </aside>

    <main class="main">
      <div class="banner">DATA CONTOH — prototipe Vue, belum tersambung data live. Angka di sini contoh tampilan.</div>
      <div class="head">
        <div><div class="crumb" :class="bagian">{{ grup }}</div><h1>{{ judul }}</h1></div>
        <span class="pill mut">Rabu, 23 Des 2026</span>
      </div>

      <section v-if="panel==='ringkasan'">
        <div class="cards">
          <div class="card a-crim"><div class="atas"><div class="k">Pesanan lunas hari ini</div><span class="ikon"><svg viewBox="0 0 24 24"><path d="M4 7h16l-1.5 12h-13z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg></span></div><div class="v">14</div><div class="d">contoh: {{ rp(109104) }}</div></div>
          <div class="card a-blue"><div class="atas"><div class="k">Download gratis</div><span class="ikon"><svg viewBox="0 0 24 24"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M5 20h14"/></svg></span></div><div class="v">32</div><div class="d">JJ 31 · Year-End 1</div></div>
          <div class="card a-warn"><div class="atas"><div class="k">Pembayaran tidak cocok</div><span class="ikon"><svg viewBox="0 0 24 24"><path d="M12 4 3 20h18z"/><path d="M12 10v5m0 3v.5"/></svg></span></div><div class="v">{{ belumDibaca }}</div><div class="d">belum dibaca, perlu keputusan bos</div></div>
          <div class="card a-ok"><div class="atas"><div class="k">Listener ArviPay</div><span class="ikon"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 15.5a4 4 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="#fff"/></svg></span></div><div class="v"><span class="dot"></span> Hidup</div><div class="d">detak 12 detik lalu</div></div>
        </div>
        <div class="panel"><h2>Perlu perhatian bos</h2>
          <table class="perhatian"><tbody>
            <tr><td>Pembayaran {{ rp(20000) }} tidak cocok (22 Des 20:06)</td><td><button class="btn small ghost" @click="pilih('takcocok')">Lihat</button></td></tr>
            <tr><td>Pesanan lunas belum diunduh: Stickman V2</td><td><button class="btn small ghost" @click="pilih('pesanan')">Lihat</button></td></tr>
            <tr><td>Flash Sale Pagi sedang buka, sisa 8/10</td><td><button class="btn small ghost" @click="pilih('flash')">Lihat</button></td></tr>
          </tbody></table>
        </div>
      </section>

      <section v-if="panel==='pesanan'">
        <div class="chips">
          <button v-for="f in ['semua','lunas','menunggu QR','gratis','voucher 100%']" :key="f"
            :class="{on: filterPesanan===f}" @click="filterPesanan=f">{{ f }}</button>
        </div>
        <div class="panel"><table>
          <thead><tr><th>Pesanan</th><th class="hide-m">Produk</th><th>Total</th><th>Status</th><th class="hide-m">Unduh</th></tr></thead>
          <tbody><tr v-for="p in pesananTampil" :key="p.id">
            <td><b>{{ p.pembeli }}</b><div class="mut">{{ p.id }} · {{ p.jam }}</div><div class="mut">{{ p.produk }}</div></td>
            <td class="hide-m">{{ p.produk }}</td><td>{{ rp(p.total) }}</td>
            <td><span class="pill" :class="p.status==='lunas'?'ok':p.status==='menunggu QR'?'warn':'mut'">{{ p.status }}</span></td>
            <td class="hide-m">{{ p.unduh }}</td>
          </tr></tbody></table></div>
      </section>

      <section v-if="panel==='takcocok'">
        <div class="panel">
          <div class="row" style="margin-bottom:12px">
            <p class="mut">{{ belumDibaca }} belum dibaca. Menandai dibaca tidak mengubah pembayaran apa pun.</p>
            <button class="btn small" @click="tandaiSemua">Tandai semua dibaca</button>
          </div>
          <table><thead><tr><th>Nominal</th><th class="hide-m">Sumber</th><th>Keterangan</th><th></th></tr></thead>
          <tbody><tr v-for="t in takCocok" :key="t.id" :class="{unread: !t.dibaca}">
            <td><b>{{ rp(t.nominal) }}</b><div class="mut">{{ t.jam }}</div></td>
            <td class="hide-m">{{ t.sumber }}</td><td>{{ t.ket }}</td>
            <td><button v-if="!t.dibaca" class="btn small ghost" @click="t.dibaca=true">Tandai dibaca</button>
                <span v-else class="pill mut">dibaca</span></td>
          </tr></tbody></table>
        </div>
      </section>

      <section v-if="panel==='telur'">
        <div class="cards">
          <div class="card"><div class="k">Voucher aktif</div><div class="v">3</div><div class="d">terikat kontak pembeli</div></div>
          <div class="card"><div class="k">Telur belum dibuka</div><div class="v">1</div><div class="d">menunggu pembeli</div></div>
        </div>
        <div class="panel"><table>
          <thead><tr><th>Tier</th><th class="hide-m">Kode</th><th>Untuk</th><th>Sisa</th><th>Status</th></tr></thead>
          <tbody><tr v-for="t in telur" :key="t.kode">
            <td><b>{{ t.tier }}</b></td><td class="hide-m">{{ t.kode }}</td><td>{{ t.untuk }}</td>
            <td>{{ t.sisa }}</td><td><span class="pill mut">{{ t.status }}</span></td>
          </tr></tbody></table></div>
      </section>

      <section v-if="panel==='affiliator'">
        <div class="panel"><table>
          <thead><tr><th>Affiliator</th><th class="hide-m">Klik</th><th>Penjualan kode</th><th class="hide-m">Komisi</th><th>Status</th></tr></thead>
          <tbody><tr v-for="a in affiliator" :key="a.kode">
            <td><b>{{ a.nama }}</b><div class="mut">{{ a.kode }} · 20%/25%</div></td>
            <td class="hide-m">{{ a.klik }}</td><td>{{ a.penjualan }}</td><td class="hide-m">{{ rp(a.komisi) }}</td>
            <td><span class="pill" :class="a.status.startsWith('lanjut')?'ok':a.status==='dihentikan'?'bad':'warn'">{{ a.status }}</span></td>
          </tr></tbody></table>
          <p class="mut" style="margin-top:10px">Penjualan berkode masih {{ rp(0) }} — angka contoh mengikuti keadaan terakhir yang dicatat.</p>
        </div>
      </section>

      <section v-if="panel==='katalog'">
        <div class="panel">
          <input v-model="cari" placeholder="Cari skill…" style="margin-bottom:12px">
          <table><thead><tr><th>Skill</th><th>Harga</th><th class="hide-m">Terjual</th><th>Stok</th><th>Tampil</th></tr></thead>
          <tbody><tr v-for="k in katalogTampil" :key="k.nama">
            <td><b>{{ k.nama }}</b></td>
            <td>{{ k.harga ? rp(k.harga) : 'GRATIS' }}<div class="mut" v-if="k.coret"><s>{{ rp(k.coret) }}</s></div></td>
            <td class="hide-m">{{ k.terjual }}</td><td>{{ k.stok }}</td>
            <td><span class="pill ok">tampil</span></td>
          </tr></tbody></table>
          <p class="mut" style="margin-top:10px">22 skill tampil di katalog; tabel contoh menampilkan sebagian.</p>
        </div>
      </section>

      <section v-if="panel==='flash'">
        <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
          <div class="card" v-for="f in flash" :key="f.nama">
            <div class="k">{{ f.nama }}</div>
            <div class="v">{{ rp(f.harga) }}</div>
            <div class="d">{{ f.isi }}</div>
            <div class="d" style="margin-top:10px">Sisa <b>{{ f.sisa }}/{{ f.pool }}</b>
              <span class="pill" :class="f.buka?'ok':'mut'" style="margin-left:6px">{{ f.buka?'SEDANG BUKA':'tutup' }}</span></div>
            <div class="bar"><i :class="{ok:f.buka}" :style="{width:(f.sisa/f.pool*100)+'%'}"></i></div>
          </div>
        </div>
      </section>

      <section v-if="panel==='pay-merchant'">
        <div class="panel"><table>
          <thead><tr><th>Merchant</th><th class="hide-m">Penerima</th><th>Hari ini</th><th>Status</th></tr></thead>
          <tbody><tr v-for="m in merchant" :key="m.nama">
            <td><b>{{ m.nama }}</b><div class="mut">QRIS {{ m.qris }}</div></td>
            <td class="hide-m">{{ m.penerima }}</td>
            <td>{{ m.hariIni }} trx<div class="mut">{{ rp(m.nominal) }}</div></td>
            <td><span class="pill" :class="m.status==='aktif'?'ok':'warn'">{{ m.status }}</span></td>
          </tr></tbody></table></div>
      </section>

      <section v-if="panel==='pay-transaksi'">
        <div class="panel"><table>
          <thead><tr><th>Transaksi QRIS</th><th>Nominal</th><th class="hide-m">Cocok ke pesanan</th><th>Status</th></tr></thead>
          <tbody><tr v-for="t in transaksi" :key="t.id">
            <td><b>{{ t.id }}</b><div class="mut">{{ t.merchant }} · {{ t.jam }}</div></td>
            <td>{{ rp(t.nominal) }}</td><td class="hide-m">{{ t.cocok }}</td>
            <td><span class="pill" :class="t.status.startsWith('terkonfirmasi')?'ok':'bad'">{{ t.status }}</span></td>
          </tr></tbody></table></div>
      </section>

      <section v-if="panel==='pay-listener'">
        <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
          <div class="card" v-for="l in listener" :key="l.nama">
            <div class="k">{{ l.peran }}</div>
            <div class="v" style="font-size:19px"><span class="dot" :class="{off:!l.terhubung}"></span>
              {{ l.terhubung ? 'Terhubung' : 'Tidak terhubung' }}</div>
            <div class="d"><b>{{ l.nama }}</b></div>
            <div class="d">Detak terakhir: {{ l.detak }} · Baterai: {{ l.baterai }}</div>
          </div>
        </div>
        <div class="panel"><p class="mut">Status contoh. Di versi tersambung, titik hijau + detak ini dibaca dari listener asli; bukan tombol on/off.</p></div>
      </section>
    </main>
  </div>`
};
createApp(App).mount("#app");
