const { createApp } = Vue;
createApp({
  data() {
    return {
      masuk: false,
      bagian: 'arvipay',
      modeUpload: 'free',
      formUploadTampil: false,
      formTickerTampil: false,
      arahGeser: 'geser-kanan',
      halamanPay: 'order',
      halamanToko: 'pesanan',
      filterAktif: 'Semua',
      filterPay: ['Semua', 'Menunggu', 'Lunas', 'Kedaluwarsa'],
      cari: '',
      navPay: [
        { id: 'order', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>', label: 'Order' }, { id: 'perangkat', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18.5" x2="13" y2="18.5"/></svg>', label: 'Perangkat' },
        { id: 'affiliate', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.6M18.5 15.3c1.6.7 2.7 2.3 3.1 4.7"/></svg>', label: 'Affiliate' }, { id: 'feedback', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>', label: 'Masukan' },
        { id: 'lainnya', ico: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>', label: 'Lainnya' },
      ],
      navToko: [
        { id: 'pesanan', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>', label: 'Pesanan' }, { id: 'tidakcocok', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18.5" x2="13" y2="18.5"/></svg>', label: 'Tidak Cocok' },
        { id: 'telur', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.6M18.5 15.3c1.6.7 2.7 2.3 3.1 4.7"/></svg>', label: 'Telur' }, { id: 'katalog', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>', label: 'Katalog' },
        { id: 'lainnya', ico: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>', label: 'Lainnya' },
      ],
      transaksi: [
        { id: 1, nama: 'Rizky', tier: 'R', produk: 'Lirik coding v2', tanggal: 'Rab, 23 Des 2026', jam: '06.58', nominal: '5.549', status: 'Lunas', kelas: 'paid' },
        { id: 2, nama: 'Sinta', tier: 'C', produk: 'Stickman 2.5D Story V2', tanggal: 'Rab, 23 Des 2026', jam: '06.41', nominal: '14.649', status: 'Lunas', kelas: 'paid' },
        { id: 3, nama: 'Bryan Vincent', tier: null, produk: 'Lirik Coding', tanggal: 'Rab, 23 Des 2026', jam: '06.12', nominal: '2.153', status: 'Menunggu', kelas: 'pending' },
        { id: 4, nama: 'Dimas', tier: 'E', produk: 'Bundle Flash Sale', tanggal: 'Sel, 22 Des 2026', jam: '19.55', nominal: '9.878', status: 'Lunas', kelas: 'paid' },
        { id: 5, nama: 'Putri', tier: null, produk: 'UI Lirik', tanggal: 'Sel, 22 Des 2026', jam: '18.20', nominal: '7.049', status: 'Kedaluwarsa', kelas: 'expired' },
      ],
      tidakCocok: [
        { id: 1, nominal: '20.000', tanggal: 'Sel, 22 Des 2026', jam: '20.06', dibaca: false },
        { id: 2, nominal: '92.000', tanggal: 'Min, 20 Des 2026', jam: '21.14', dibaca: false },
      ],
      affiliator: [
        { nama: 'Andreas', kode: 'CHRIS20', komisi: '0' },
        { nama: 'Irvan', kode: 'AKSARA20', komisi: '0' },
        { nama: 'Kiki', kode: 'KIKI20', komisi: '0' },
        { nama: 'Dzikri', kode: 'DZIKRI20', komisi: '0' },
        { nama: 'Aga', kode: 'ABYAZ20', komisi: '0' },
        { nama: 'Ikhwan', kode: 'IKHWAN20', komisi: '0' },
      ],
      masukan: [
        { id: 1, nama: 'Andi', isi: 'Skill JJ-nya mantap, hasil videonya mulus.' },
        { id: 2, nama: 'Rina', isi: 'Minta tutorial pasang skill di Gemini dong.' },
      ],
      katalog: [
        { nama: 'Lirik Coding', kategori: 'Video Lirik', harga: '3.000', terjual: 412, stok: 'tanpa batas' },
        { nama: 'Lirik coding v2', kategori: 'Video Lirik', harga: '5.500', terjual: 3, stok: 'tanpa batas' },
        { nama: 'Stickman 2.5D Story V2', kategori: 'Story', harga: '14.600', terjual: 3, stok: 'sisa 17/20' },
        { nama: '3D Blocky Story', kategori: 'Story', harga: '14.600', terjual: 9, stok: 'sisa 16/25' },
        { nama: 'UI Lirik', kategori: 'Video Lirik', harga: '7.000', terjual: 88, stok: 'tanpa batas' },
        { nama: 'Lirik Coding JJ', kategori: 'Gratis', harga: '0', terjual: 31, stok: 'gratis' },
      ],
    };
  },
  computed: {
    belumDibaca() { return this.tidakCocok.filter(u => !u.dibaca).length; },
    transaksiTampil() {
      if (this.filterAktif === 'Semua') return this.transaksi;
      return this.transaksi.filter(t => t.status === this.filterAktif);
    },
    katalogTampil() {
      const q = this.cari.trim().toLowerCase();
      return q ? this.katalog.filter(k => k.nama.toLowerCase().includes(q)) : this.katalog;
    },
  },
  methods: {
    tandaiSemua() { this.tidakCocok.forEach(u => { u.dibaca = true; }); },
    beralihKe(tujuan) { if (!this.masuk || tujuan === this.bagian) return; this.arahGeser = tujuan === 'toko' ? 'geser-kanan' : 'geser-kiri'; this.bagian = tujuan; window.scrollTo(0, 0); },
  },
}).mount('#app');
