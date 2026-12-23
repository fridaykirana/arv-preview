// Dashboard satu pintu v8 — data asli BACA SAJA.
// Auth: Google OAuth Supabase yang sama dengan admin toko/ArviPay sekarang,
// allowlist dua email admin. Tanpa login tidak ada data dimuat; server
// menolak anon (pay-dashboard 401, tabel admin RLS email admin saja).
// Tidak ada aksi tulis: semua tombol tulis disabled di tampilan, dan kode
// ini tidak memanggil endpoint tulis apa pun.
const SUPABASE_URL = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
const ADMIN_ALLOWLIST = ["fridaykirana@gmail.com", "sayfuddd@gmail.com"];
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const { createApp } = Vue;
createApp({
  data() {
    return {
      masuk: false, email: '', memuat: false, galat: '', dimuatPada: '—',
      bagian: 'arvipay', modeUpload: 'free', formUploadTampil: false, formTickerTampil: false,
      arahGeser: 'geser-kanan', halamanPay: 'order', halamanToko: 'pesanan',
      filterAktif: 'Semua', filterPay: ['Semua', 'Menunggu', 'Lunas', 'Kedaluwarsa'], cari: '',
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
      transaksi: [], tidakCocok: [], tidakCocokTotal: 0, affiliator: [], masukan: [], katalog: [],
      statHariIni: { paid: {count:0,total:0}, pending: {count:0,total:0}, expired: {count:0,total:0} },
      totalHariIni: '0', tanggalHariIni: '—', antrean: 0, gagalBaca: 0,
      listenerNama: '—', listenerOnline: false, listenerDetak: '—', listenerBaterai: '—',
      downloadGratisHariIni: 0, telurRingkas: '—', flashRingkas: '—', katalogRingkas: 'Memuat katalog…',
    };
  },
  computed: {
    belumDibaca() { return this.tidakCocokTotal; },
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
    fmt(n) { return Number(n || 0).toLocaleString('id-ID'); },
    beralihKe(tujuan) { if (!this.masuk || tujuan === this.bagian) return; this.arahGeser = tujuan === 'toko' ? 'geser-kanan' : 'geser-kiri'; this.bagian = tujuan; window.scrollTo(0, 0); },
    async loginGoogle() {
      if (!sb) { this.galat = 'Pustaka login gagal termuat. Muat ulang halaman.'; return; }
      this.memuat = true; this.galat = '';
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) { this.memuat = false; this.galat = 'Login gagal: ' + error.message; }
    },
    async keluar() { if (sb) await sb.auth.signOut(); this.masuk = false; this.email = ''; },
    tglWib(iso) {
      const d = new Date(iso);
      return {
        tanggal: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(d),
        jam: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(d).replace('.', ':'),
      };
    },
    async muatData() {
      if (!sb) return;
      this.memuat = true; this.galat = '';
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) { this.masuk = false; return; }
        if (!ADMIN_ALLOWLIST.includes(session.user.email)) {
          await sb.auth.signOut(); this.masuk = false;
          this.galat = 'Email ' + session.user.email + ' tidak ada di daftar admin.';
          return;
        }
        this.email = session.user.email;
        const res = await fetch(SUPABASE_URL + '/functions/v1/pay-dashboard', {
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + session.access_token },
        });
        if (!res.ok) throw new Error('pay-dashboard HTTP ' + res.status);
        const d = await res.json();
        const today = d.today || {};
        for (const k of ['paid','pending','expired']) this.statHariIni[k] = today[k] || {count:0,total:0};
        this.totalHariIni = this.fmt(this.statHariIni.paid.total);
        this.tanggalHariIni = d.today_wib || '—';
        const STATUS = { paid: ['Lunas','paid'], pending: ['Menunggu','pending'], expired: ['Kedaluwarsa','expired'], cancelled: ['Dibatalkan','expired'] };
        this.transaksi = (d.orders || []).map(o => {
          const t = this.tglWib(o.created_at); const st = STATUS[o.status] || [o.status, 'pending'];
          return { id: o.order_id, nama: o.buyer_name || '(tanpa nama)', tier: o.egg_tier || null,
            produk: o.product_name || o.product || '', tanggal: t.tanggal, jam: t.jam,
            nominal: this.fmt(o.amount), status: st[0], kelas: st[1] };
        });
        const telur = {};
        for (const o of (d.orders || [])) if (o.egg_tier) telur[o.egg_tier] = (telur[o.egg_tier] || 0) + 1;
        this.telurRingkas = Object.keys(telur).length
          ? Object.entries(telur).map(([k,v]) => k + '×' + v).join(', ') : 'belum ada';
        this.tidakCocokTotal = (typeof d.unmatched_total === 'number') ? d.unmatched_total : (d.unmatched || []).length;
        this.tidakCocok = (d.unmatched || []).map((u, i) => {
          const t = this.tglWib(u.received_at);
          return { id: i, nominal: this.fmt(u.amount), tanggal: t.tanggal, jam: t.jam, dibaca: false };
        });
        const listeners = d.listeners || [];
        this.antrean = listeners.reduce((a, l) => a + (l.queue_pending_count || 0), 0);
        const main = [...listeners].sort((a,b) => (a.heartbeat_age_seconds ?? 1e9) - (b.heartbeat_age_seconds ?? 1e9))[0];
        if (main) {
          this.listenerNama = main.device_name || main.device_id || 'Listener';
          this.listenerOnline = main.heartbeat_age_seconds !== null && main.heartbeat_age_seconds !== undefined && main.heartbeat_age_seconds <= 300;
          const s = main.heartbeat_age_seconds;
          this.listenerDetak = s === null || s === undefined ? 'tidak ada sinyal' : s < 60 ? s + ' detik lalu' : s < 3600 ? Math.floor(s/60) + ' menit lalu' : Math.floor(s/3600) + ' jam lalu';
          let batt = main.battery_level ?? main.battery_percent ?? main.battery;
          if (batt !== null && batt !== undefined && batt !== '') { batt = Number(batt); if (batt > 0 && batt <= 1) batt *= 100; this.listenerBaterai = Math.round(batt) + '%'; }
        }
        this.gagalBaca = (d.unreadable_today && d.unreadable_today.count) || 0;
        this.downloadGratisHariIni = (d.free_leads && d.free_leads.today_count) || 0;
        const [aff, kom, fb, kat] = await Promise.all([
          sb.from('affiliates').select('id,name,code,is_active').is('archived_at', null).order('created_at', { ascending: true }),
          sb.from('affiliate_commissions').select('affiliate_id,commission_amount,status').eq('is_test', false),
          sb.from('feedback').select('id,created_at,buyer_name,message,skill_title').order('created_at', { ascending: false }).limit(50),
          sb.from('shared_files').select('*').order('created_at', { ascending: true }),
        ]);
        if (aff.error) throw aff.error;
        const komisiPer = {};
        for (const c of (kom.data || [])) komisiPer[c.affiliate_id] = (komisiPer[c.affiliate_id] || 0) + Number(c.commission_amount || 0);
        this.affiliator = (aff.data || []).map(a => ({ nama: a.name, kode: a.code, komisi: this.fmt(komisiPer[a.id] || 0) }));
        this.masukan = (fb.data || []).map(m => ({ id: m.id, nama: m.buyer_name || '(tanpa nama)', isi: m.message || '' }));
        const rows = kat.data || [];
        this.katalog = rows.map(r => ({
          id: r.id, nama: r.title || r.name || r.id, kategori: r.category || '—',
          hargaNum: Number(r.price || 0), harga: this.fmt(r.price),
          coret: r.strike_price ? this.fmt(r.strike_price) : null,
          terjual: r.sold_count ?? 0,
          stok: r.stock_limit ? 'limit ' + r.stock_limit : (Number(r.price || 0) ? 'tanpa batas' : 'gratis'),
          tersembunyi: r.visible === false,
        }));
        const vis = rows.filter(r => r.visible !== false);
        const gratis = vis.filter(r => !Number(r.price || 0)).length;
        this.katalogRingkas = vis.length + ' skill tayang (' + gratis + ' gratis + ' + (vis.length - gratis) + ' berbayar) • ' + (rows.length - vis.length) + ' tersembunyi';
        const flash = rows.filter(r => ['spesial-pagi','spesial-minggu'].includes(r.id));
        this.flashRingkas = flash.map(r => (r.id === 'spesial-pagi' ? 'pagi' : 'malam') + ' Rp' + this.fmt(r.price) + ' limit ' + (r.stock_limit || '—')).join(' · ') || '—';
        this.dimuatPada = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(new Date()).replace('.', ':');
        this.masuk = true;
      } catch (e) {
        this.galat = 'Gagal memuat data asli: ' + (e.message || e);
      } finally { this.memuat = false; }
    },
  },
  async mounted() {
    if (!sb) { this.galat = 'Pustaka login gagal termuat. Muat ulang halaman.'; return; }
    await this.muatData();
    sb.auth.onAuthStateChange((_e, session) => { if (session && !this.masuk) this.muatData(); });
  },
}).mount('#app');
