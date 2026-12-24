// Dashboard satu pintu v9 — data asli BISA DIPAKAI v11.
// Auth: Google OAuth Supabase yang sama dengan admin toko/ArviPay sekarang,
// allowlist dua email admin. Tanpa login tidak ada data dimuat; server
// menolak anon (pay-dashboard 401, tabel admin RLS email admin saja).
// Aksi tulis tahap aman aktif dengan konfirmasi: tandai lunas, pairing, arsip/pulihkan perangkat, affiliator aktif/dibayar, masukan tampil, ticker, katalog tampil/edit dasar. Upload/hapus/refund tetap mati.
// Model: 1 backend Supabase yang sama, 2 frontend (dashboard admin ini +
// toko pembeli). Sesi admin hidup di localStorage origin dashboard; alamat
// final sebaiknya origin terpisah dari toko supaya sesi tidak berbagi.
const SUPABASE_URL = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
const ADMIN_ALLOWLIST = ["fridaykirana@gmail.com", "sayfuddd@gmail.com"];
const CAT_LABELS = { "video-lirik": "Video Lirik", "mixed-media": "Mixed Media", "iklan-produk": "Iklan Produk", "starter-kreator": "Starter Kreator", "bundle": "Bundle" };
const AFF_LEVELS = [
  { level: 0, name: "Baru Mulai", threshold: 0, delta: 0 }, { level: 1, name: "Penjual Pertama", threshold: 1, delta: 1 },
  { level: 2, name: "Mulai Jalan", threshold: 3, delta: 2 }, { level: 3, name: "Konsisten", threshold: 8, delta: 3 },
  { level: 4, name: "Andalan", threshold: 20, delta: 4 }, { level: 5, name: "Top Seller", threshold: 50, delta: 6 },
  { level: 6, name: "Elite", threshold: 100, delta: 8 }, { level: 7, name: "Partner", threshold: 180, delta: 10 },
  { level: 8, name: "Legenda", threshold: 300, delta: 12 },
];
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const { createApp } = Vue;
createApp({
  data() {
    return {
      masuk: false, email: '', memuat: false, galat: '', dimuatPada: '—', tersalin: '', aksiSibuk:false, statusAksi:'', kodePairing:'',
      bagian: 'arvipay', modeUpload: 'free', formUploadTampil: false, formTickerTampil: false, formAffTampil: false,
      arahGeser: 'geser-kanan', halamanPay: 'order',
      filterAktif: 'Semua', filterPay: ['Semua', 'Menunggu', 'Lunas', 'Kedaluwarsa'], filterHari: 'semua', orderTampil: 10,
      tidakCocokBuka: false, arsipBuka: false, freeBuka: false, freeTampil: 5,
      fbFilter: 'semua', cari: '', filterKatalog: 'semua', panelKatalog: {},
      navPay: [
        { id: 'order', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>', label: 'Order' }, { id: 'perangkat', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18.5" x2="13" y2="18.5"/></svg>', label: 'Perangkat' },
        { id: 'affiliate', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.6M18.5 15.3c1.6.7 2.7 2.3 3.1 4.7"/></svg>', label: 'Affiliate' }, { id: 'feedback', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>', label: 'Masukan' },
        { id: 'lainnya', ico: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>', label: 'Lainnya' },
      ],
      transaksi: [], tidakCocok: [], tidakCocokTotal: 0, listeners: [], arsipListeners: [],
      affiliator: [], affArsip: [], affTotalPenghasilan: 0, affTotalOrder: 0,
      masukan: [], targetEmail: [], targetEmailGalat: '', katalog: [], kategori: [],
      tickerFrasa: ['', '', '', ''],
      statHariIni: { paid: {count:0,total:0}, pending: {count:0,total:0}, expired: {count:0,total:0} },
      totalHariIni: '0', tanggalHariIni: '—', antrean: 0, gagalBaca: 0, gagalBacaEvents: [],
      downloadGratisHariIni: 0, freeLeads: [], telurRingkas: '—', flashDetail: [], katalogRingkas: 'Memuat katalog…',
      pwaStatus: (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone ? 'Terpasang (standalone)' : 'Tab browser',
    };
  },
  computed: {
    belumDibaca() { return this.tidakCocokTotal; },
    listenerUtama() {
      const urut = [...this.listeners].sort((a, b) => (a.online ? 0 : 1) - (b.online ? 0 : 1) || (a.detik ?? 1e9) - (b.detik ?? 1e9));
      return urut[0] || null;
    },
    hariOptions() {
      const per = new Map();
      for (const t of this.transaksi) {
        if (!per.has(t.hariKey)) per.set(t.hariKey, { key: t.hariKey, label: t.hariLabel, lunas: 0, jumlah: 0 });
        const h = per.get(t.hariKey); h.jumlah++;
        if (t.status === 'Lunas') h.lunas += t.nominalNum;
      }
      return [...per.values()].sort((a, b) => b.key.localeCompare(a.key));
    },
    transaksiFilter() {
      return this.transaksi.filter(t =>
        (this.filterAktif === 'Semua' || t.status === this.filterAktif) &&
        (this.filterHari === 'semua' || t.hariKey === this.filterHari));
    },
    transaksiTampil() { return this.transaksiFilter.slice(0, this.orderTampil); },
    tidakCocokTampil() { return this.tidakCocokBuka ? this.tidakCocok : this.tidakCocok.slice(0, 3); },
    masukanTampil() {
      if (this.fbFilter === 'semua') return this.masukan;
      if (this.fbFilter === 'shown') return this.masukan.filter(m => m.shown);
      return this.masukan.filter(m => String(m.stage) === this.fbFilter);
    },
    fbStats() {
      const s2 = this.masukan.filter(m => m.stage === 2 && m.rating);
      return { total: this.masukan.length, tampil: this.masukan.filter(m => m.shown).length,
        rata2: s2.length ? (s2.reduce((a, m) => a + m.rating, 0) / s2.length).toFixed(1).replace('.', ',') : '–' };
    },
    targetSiap() { return this.targetEmail.filter(t => t.due && !t.already_sent && !t.has_stage2).length; },
    tickerTeks() { const f=this.tickerFrasa.map(x=>String(x||'').trim()).filter(Boolean); return f.length ? f.join(' ✦ ') + ' ✦' : '— (kosong, tidak bisa disimpan)'; },
    katalogTampil() {
      const q = this.cari.trim().toLowerCase();
      return this.katalog.filter(k => {
        if (q && !(k.nama.toLowerCase().includes(q) || k.id.toLowerCase().includes(q))) return false;
        if (this.filterKatalog === 'tayang') return !k.tersembunyi;
        if (this.filterKatalog === 'sembunyi') return k.tersembunyi;
        if (this.filterKatalog === 'gratis') return !k.berbayar;
        if (this.filterKatalog === 'berbayar') return k.berbayar;
        return true;
      });
    },
  },
  methods: {
    fmt(n) { return Number(n || 0).toLocaleString('id-ID'); },
    katSlug(label){ const inv=Object.fromEntries(Object.entries(CAT_LABELS).map(([k,v])=>[v,k])); return inv[label]||String(label||'').toLowerCase().replace(/\s+/g,'-'); },
    catLabel(slug) { return CAT_LABELS[slug] || String(slug || '—').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); },
    ukuran(n) {
      n = Number(n || 0); if (!n) return '—';
      if (n < 1024) return n + ' B';
      if (n < 1048576) return (n / 1024).toFixed(1).replace('.', ',') + ' KB';
      return (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
    },

    async sesiToken(){ const {data:{session}}=await sb.auth.getSession(); if(!session) throw new Error('Sesi habis, masuk lagi.'); return session.access_token; },
    async panggilFungsi(path,body){ const token=await this.sesiToken(); const res=await fetch(SUPABASE_URL+'/functions/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}); const d=await res.json().catch(()=>({})); if(!res.ok) throw new Error((d&&d.error)||(path+' HTTP '+res.status)); return d; },
    async ubahBaris(q){ const {data,error}=await q; if(error)throw error; if(!data||!data.length)throw new Error('tidak ada baris yang berubah — sesi/izin admin perlu dicek'); },
    async aksi(label,fn){ if(this.aksiSibuk)return; this.aksiSibuk=true; this.statusAksi=label+'…'; try{ await fn(); await this.muatData(); this.statusAksi=this.galat ? '⚠️ '+label+' terkirim, tapi data gagal dimuat ulang: '+this.galat : '✅ '+label+' berhasil.'; }catch(e){ this.statusAksi='❌ '+label+' gagal: '+(e.message||e); } finally{ this.aksiSibuk=false; } },
    tandaiLunas(t){ if(confirm('Tandai order '+t.nama+' Rp'+this.fmt(t.nominalNum)+' lunas manual?')) this.aksi('Tandai lunas',()=>this.panggilFungsi('pay-confirm-manual',{order_id:t.id})); },
    buatPairing(){ this.aksi('Buat kode pairing',async()=>{ const d=await this.panggilFungsi('pay-pair-code'); if(!d.code)throw new Error('server tidak memberi kode'); this.kodePairing=d.code; }); },
    arsipPerangkat(l){ if(confirm('Arsipkan '+l.nama+'? Riwayat tetap tersimpan.')) this.aksi('Arsip perangkat',()=>this.panggilFungsi('pay-device-archive',{device_id:l.deviceId})); },
    pulihkanPerangkat(l){ if(confirm('Pulihkan '+l.nama+'?')) this.aksi('Pulihkan perangkat',()=>this.panggilFungsi('pay-device-restore',{device_id:l.deviceId})); },
    toggleAffiliator(a){ const aktif=!a.aktif; if(confirm((aktif?'Aktifkan':'Matikan')+' kode '+a.kode+'?')) this.aksi('Ubah affiliator',async()=>{ await this.ubahBaris(sb.from('affiliates').update({is_active:aktif}).eq('id',a.id).select('id')); }); },
    tandaiAffiliatorDibayar(a){ if(confirm('Tandai Rp'+this.fmt(a.terkumpul)+' untuk '+a.nama+' sudah dibayar?')) this.aksi('Tandai komisi dibayar',async()=>{ const {data,error}=await sb.rpc('mark_affiliate_paid',{p_affiliate_id:a.id,p_cutoff:new Date().toISOString(),p_expected_net:a.terkumpul,p_paid_out_by:this.email,p_destination:a.bayar+' · '+a.akun}); if(error||!data||data.ok!==true)throw new Error(error?.message||'angka berubah, muat ulang'); }); },
    toggleMasukan(m){ if(confirm((m.shown?'Sembunyikan masukan ':'Tampilkan masukan ')+m.nama+(m.shown?' dari toko?':' sebagai testimoni di toko?'))) this.aksi('Ubah tampilan masukan',()=>this.ubahBaris(sb.from('feedback').update({shown:!m.shown}).eq('id',m.id).select('id'))); },
    simpanTicker(){ const frasa=this.tickerFrasa.map(s=>String(s||'').trim()).filter(Boolean); if(!frasa.length){ this.statusAksi='❌ Tulisan berjalan tidak disimpan: minimal satu frasa harus terisi.'; return; } const value=frasa.join(' ✦ ')+' ✦ '; if(confirm('Simpan tulisan berjalan: '+value+'?')) this.aksi('Simpan tulisan berjalan',()=>this.ubahBaris(sb.from('site_settings').upsert({key:'ticker_text',value}).select('key'))); },
    resetTicker(){ if(confirm('Kembalikan tulisan berjalan ke bawaan? Tulisan sekarang akan tertimpa.')){ this.tickerFrasa=['MOTION GRAFIK','VIDEO LIRIK','INSTALL SKILL AI','TUTORIAL']; const value=this.tickerFrasa.join(' ✦ ')+' ✦ '; this.aksi('Simpan tulisan berjalan',()=>this.ubahBaris(sb.from('site_settings').upsert({key:'ticker_text',value}).select('key'))); } },
    toggleKatalog(k){ if(confirm((k.tersembunyi?'Tampilkan ':'Sembunyikan ')+k.nama+'?')) this.aksi('Ubah katalog',async()=>{ await this.ubahBaris(sb.from('shared_files').update({visible:k.tersembunyi}).eq('id',k.id).select('id')); }); },
    simpanEditKatalog(k,ev){ const f=new FormData(ev.target); const upd={custom_foto:f.has('custom_foto')}; for(const [key,val] of f.entries()){ if(key==='custom_foto') continue; if(['price','strike_price','stock_limit'].includes(key)) upd[key]=val===''?null:Number(val); else if(key==='points') upd[key]=String(val).split('\n').map(s=>s.trim()).filter(Boolean); else upd[key]=val; } if(upd.category===this.katSlug(k.kategori)&&k.kategoriSlug) upd.category=k.kategoriSlug; if(confirm('Simpan perubahan '+k.nama+'?')) this.aksi('Simpan edit katalog',()=>this.ubahBaris(sb.from('shared_files').update(upd).eq('id',k.id).select('id'))); },
    beralihKe(tujuan) { if (!this.masuk || tujuan === this.bagian) return; this.arahGeser = tujuan === 'toko' ? 'geser-kanan' : 'geser-kiri'; this.bagian = tujuan; window.scrollTo(0, 0); },
    bukaPanel(id, mode) { this.panelKatalog = { ...this.panelKatalog, [id]: this.panelKatalog[id] === mode ? '' : mode }; },
    async salin(teks, label) {
      try { await navigator.clipboard.writeText(teks); this.tersalin = label; }
      catch (e) { this.tersalin = 'gagal'; }
      setTimeout(() => { this.tersalin = ''; }, 2500);
    },
    bersihkanData() {
      this.masuk = false; this.email = ''; this.transaksi = []; this.tidakCocok = []; this.tidakCocokTotal = 0;
      this.listeners = []; this.arsipListeners = []; this.affiliator = []; this.affArsip = [];
      this.masukan = []; this.targetEmail = []; this.katalog = []; this.freeLeads = [];
      this.statHariIni = { paid: {count:0,total:0}, pending: {count:0,total:0}, expired: {count:0,total:0} };
      this.totalHariIni = '0'; this.antrean = 0; this.gagalBaca = 0; this.panelKatalog = {};
      this.kodePairing = ''; this.statusAksi = ''; this.tersalin = ''; this.tickerFrasa = ['', '', '', ''];
      this.flashDetail = []; this.gagalBacaEvents = []; this.targetEmailGalat = ''; this.katalogRingkas = 'Memuat katalog…';
    },
    async loginGoogle() {
      if (!sb) { this.galat = 'Pustaka login gagal termuat. Muat ulang halaman.'; return; }
      this.memuat = true; this.galat = '';
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) { this.memuat = false; this.galat = 'Login gagal: ' + error.message; }
    },
    async keluar() { if (sb) await sb.auth.signOut(); this.bersihkanData(); this.galat = ''; },
    tglWib(iso) {
      const d = new Date(iso);
      return {
        tanggal: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(d),
        jam: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(d).replace('.', ':'),
        hariKey: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d),
      };
    },
    hariLabel(key) {
      const kini = this.tglWib(new Date().toISOString()).hariKey;
      const kemarin = this.tglWib(new Date(Date.now() - 864e5).toISOString()).hariKey;
      if (key === kini) return 'Hari ini';
      if (key === kemarin) return 'Kemarin';
      return new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(key + 'T12:00:00+07:00'));
    },
    async muatData() {
      if (!sb) return;
      this.memuat = true; this.galat = '';
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) { this.bersihkanData(); return; }
        if (!ADMIN_ALLOWLIST.includes(session.user.email)) {
          await sb.auth.signOut(); this.bersihkanData();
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
        const EGG = { C: 'Common', R: 'Rare', E: 'Epic', L: 'Legendary' };
        this.transaksi = (d.orders || []).map(o => {
          const t = this.tglWib(o.created_at); const st = STATUS[o.status] || [o.status, 'pending'];
          return { id: o.order_id, nama: o.buyer_name || '(tanpa nama)', kontak: o.buyer_contact || '',
            tier: o.egg_tier || null, tierJudul: o.egg_tier ? 'Telur ' + (EGG[o.egg_tier] || o.egg_tier) + (o.egg_percent ? ' ' + o.egg_percent + '%' : '') : '',
            voucher: o.voucher_code || '', manual: !!(o.status === 'paid' && o.manual_confirmed),
            produk: o.product_name || o.product || '', tanggal: t.tanggal, jam: t.jam, hariKey: t.hariKey, hariLabel: this.hariLabel(t.hariKey),
            nominal: this.fmt(o.amount), nominalNum: Number(o.amount || 0), status: st[0], kelas: st[1] };
        });
        const telur = {};
        for (const o of (d.orders || [])) if (o.egg_tier) telur[o.egg_tier] = (telur[o.egg_tier] || 0) + 1;
        this.telurRingkas = Object.keys(telur).length
          ? Object.entries(telur).map(([k,v]) => (EGG[k] || k) + '×' + v).join(', ') : 'belum ada';
        this.tidakCocokTotal = (typeof d.unmatched_total === 'number') ? d.unmatched_total : (d.unmatched || []).length;
        this.tidakCocok = (d.unmatched || []).map((u, i) => {
          const t = this.tglWib(u.received_at); const c = u.candidate || null;
          return { id: i, nominal: this.fmt(u.amount), tanggal: t.tanggal, jam: t.jam,
            perangkat: u.device_name || u.device_id || 'Listener', deviceId: u.device_id || '—',
            kandidat: c ? { nama: c.buyer_name || '(tanpa nama)', kontak: c.buyer_contact || '(tanpa kontak)', produk: c.product || '', orderId: c.order_id || '',
              selisih: typeof c.gap_minutes === 'number' ? (c.gap_minutes >= 0 ? 'kadaluarsa ' + c.gap_minutes + ' mnt sebelum sinyal' : 'kadaluarsa ' + (-c.gap_minutes) + ' mnt sesudah sinyal') : '' } : null };
        });
        const mapListener = l => {
          const s = l.heartbeat_age_seconds;
          let batt = l.battery_level ?? l.battery_percent ?? l.battery;
          if (batt !== null && batt !== undefined && batt !== '') { batt = Number(batt); if (batt > 0 && batt <= 1) batt *= 100; batt = Math.round(batt) + '%'; } else batt = '—';
          return { nama: l.device_name || l.device_id || 'Listener', deviceId: l.device_id || '—', detik: s,
            online: s !== null && s !== undefined && s <= 300,
            detak: s === null || s === undefined ? 'tidak ada sinyal' : s < 60 ? s + ' detik lalu' : s < 3600 ? Math.floor(s/60) + ' menit lalu' : Math.floor(s/3600) + ' jam lalu',
            sinyal: l.last_heartbeat_at ? this.tglWib(l.last_heartbeat_at).tanggal + ' · ' + this.tglWib(l.last_heartbeat_at).jam + ' WIB' : '—',
            baterai: batt, antrean: l.queue_pending_count ?? 0, bateraiDioptimasi: !!l.battery_optimized };
        };
        this.listeners = (d.listeners || []).map(mapListener);
        this.arsipListeners = (d.archived_listeners || []).map(mapListener);
        this.antrean = this.listeners.reduce((a, l) => a + (l.antrean || 0), 0);
        this.gagalBaca = (d.unreadable_today && d.unreadable_today.count) || 0;
        this.gagalBacaEvents = ((d.unreadable_today && d.unreadable_today.events) || []).slice(0, 10).map(e => ({
          waktu: this.tglWib(e.received_at).tanggal + ' · ' + this.tglWib(e.received_at).jam + ' WIB', deviceId: e.device_id || '—' }));
        this.downloadGratisHariIni = (d.free_leads && d.free_leads.today_count) || 0;
        this.freeLeads = ((d.free_leads && d.free_leads.leads) || []).map((l, i) => ({
          id: i, nama: l.buyer_name || '—', email: l.buyer_email || '—', produk: l.product_name || l.file_id || '',
          waktu: l.created_at ? this.tglWib(l.created_at).tanggal + ' · ' + this.tglWib(l.created_at).jam + ' WIB' : '—' }));
        const [aff, kom, bon, fb, kat, set] = await Promise.all([
          sb.from('affiliates').select('id,name,code,is_active,discount_percent,commission_percent,account_name,email,payment_method,payment_provider,created_at,archived_at').order('created_at', { ascending: true }),
          sb.from('affiliate_commissions').select('id,affiliate_id,order_id,discounted_amount,commission_amount,status,is_test,is_self_purchase,clawback_applied_at'),
          sb.from('affiliate_level_bonuses').select('id,affiliate_id,level,amount,status'),
          sb.from('feedback').select('id,created_at,rating,skill_title,message,buyer_name,stage,shown').order('created_at', { ascending: false }).limit(200),
          sb.from('shared_files').select('id,title,description,category,price,strike_price,is_paid,sold_count,stock_limit,visible,custom_foto,file_name,file_size,points,created_at').order('created_at', { ascending: true }),
          sb.from('site_settings').select('key,value').eq('key', 'ticker_text').maybeSingle(),
        ]);
        if (aff.error) throw aff.error;
        if (kat.error) throw kat.error;
        const komisi = kom.data || [], bonus = bon.data || [];
        const statsAff = a => {
          const mine = komisi.filter(c => String(c.affiliate_id) === String(a.id) && c.is_test !== true);
          const rows = mine.filter(c => c.status !== 'batal' && c.status !== 'batal_dibayar');
          const sum = arr => arr.reduce((t, c) => t + Number(c.commission_amount || 0), 0);
          const myBonus = bonus.filter(b => String(b.affiliate_id) === String(a.id));
          const bonusTerkumpul = myBonus.filter(b => b.status === 'terkumpul').reduce((t, b) => t + Number(b.amount || 0), 0);
          const bonusDibayar = myBonus.filter(b => b.status === 'dibayar').reduce((t, b) => t + Number(b.amount || 0), 0);
          const clawback = sum(mine.filter(c => c.status === 'batal_dibayar' && !c.clawback_applied_at));
          const qualifying = rows.filter(c => c.is_self_purchase !== true).length;
          const floor = myBonus.filter(b => b.status !== 'batal').reduce((m, b) => Math.max(m, Number(b.level || 0)), 0);
          let lvl = AFF_LEVELS[0];
          for (const L of AFF_LEVELS) if (qualifying >= L.threshold) lvl = L;
          lvl = AFF_LEVELS[Math.max(lvl.level, floor)];
          const terkumpul = sum(rows.filter(c => c.status === 'terkumpul')) + bonusTerkumpul - clawback;
          const dibayar = sum(rows.filter(c => c.status === 'dibayar')) + bonusDibayar;
          return { orders: rows.length, terkumpul, dibayar, total: terkumpul + dibayar,
            levelNama: 'Lv ' + lvl.level + ' · ' + lvl.name, levelRate: Math.min(100, Number(a.commission_percent ?? 25) + lvl.delta) };
        };
        const mapAff = a => ({ id: a.id, nama: a.name, kode: a.code, aktif: a.is_active !== false,
          diskon: a.discount_percent ?? 10, komisiPersen: a.commission_percent ?? 25,
          akun: a.account_name || '—', email: a.email || '—',
          bayar: [a.payment_method, a.payment_provider].filter(Boolean).join(' · ') || '—', ...statsAff(a) });
        this.affiliator = (aff.data || []).filter(a => !a.archived_at).map(mapAff);
        this.affArsip = (aff.data || []).filter(a => a.archived_at).map(mapAff);
        this.affTotalPenghasilan = this.affiliator.reduce((t, a) => t + a.total, 0);
        this.affTotalOrder = this.affiliator.reduce((t, a) => t + a.orders, 0);
        this.masukan = (fb.data || []).map(m => ({ id: m.id, nama: m.buyer_name || '(tanpa nama)', isi: m.message || '',
          skill: m.skill_title || '', rating: m.rating || 0, bintang: '★★★★★'.slice(0, m.rating || 0) + '☆☆☆☆☆'.slice(0, 5 - (m.rating || 0)),
          stage: m.stage || 1, shown: !!m.shown,
          waktu: m.created_at ? this.tglWib(m.created_at).tanggal + ' · ' + this.tglWib(m.created_at).jam + ' WIB' : '—' }));
        try {
          const tg = await sb.rpc('get_feedback_targets', {}, { get: true });
          if (tg.error) throw tg.error;
          this.targetEmail = (tg.data || []).map((t2, i) => ({ id: i,
            emailSamar: String(t2.email || '').replace(/^(.{2})[^@]*/, '$1•••'),
            skill: t2.skill_title || t2.skill_id || '—', skillId: t2.skill_id || '',
            due: !!t2.due, already_sent: !!t2.already_sent, has_stage2: !!t2.has_stage2,
            status: t2.has_stage2 ? 'Sudah tahap 2' : t2.already_sent ? 'Sudah dikirim' : t2.due ? 'Siap dikirim' : 'Belum waktunya' }));
          this.targetEmailGalat = '';
        } catch (e) { this.targetEmail = []; this.targetEmailGalat = 'Target email belum termuat di mode baca saja.'; }
        const rows = kat.data || [];
        this.katalog = rows.map(r => ({
          id: r.id, nama: r.title || r.file_name || r.id, deskripsi: r.description || '',
          kategori: this.catLabel(r.category), kategoriSlug: r.category || '',
          berbayar: !!r.is_paid, hargaNum: Number(r.price || 0), harga: this.fmt(r.price),
          coret: r.strike_price ? this.fmt(r.strike_price) : null,
          diskon: r.is_paid && r.strike_price && r.price ? Math.round((1 - r.price / r.strike_price) * 100) : 0,
          terjual: r.sold_count ?? 0,
          stok: r.stock_limit ? 'limit ' + r.stock_limit : (r.is_paid ? 'tanpa batas' : 'gratis'),
          tersembunyi: r.visible === false, customFoto: !!r.custom_foto,
          file: r.file_name || '—', ukuran: this.ukuran(r.file_size),
          points: Array.isArray(r.points) ? r.points.join('\n') : '',
        }));
        const vis = rows.filter(r => r.visible !== false);
        const gratis = vis.filter(r => !r.is_paid).length;
        this.katalogRingkas = vis.length + ' skill tayang (' + gratis + ' gratis + ' + (vis.length - gratis) + ' berbayar) • ' + (rows.length - vis.length) + ' tersembunyi';
        this.kategori = [...new Set(rows.map(r => this.catLabel(r.category)))];
        for (const wajib of ['Video Lirik', 'Mixed Media']) if (!this.kategori.includes(wajib)) this.kategori.push(wajib);
        this.flashDetail = rows.filter(r => ['spesial-pagi','spesial-minggu'].includes(r.id)).map(r => ({
          id: r.id, nama: r.id === 'spesial-pagi' ? 'Flash Sale Pagi' : 'Flash Sale Malam',
          harga: this.fmt(r.price), limit: r.stock_limit || '—', terjual: r.sold_count ?? 0, sisa: null, buka: null,
          tampil: r.visible === false ? 'tersembunyi dari katalog (tampil lewat panel flash sale)' : 'tayang' }));
        // Sisa pool flash sale dari endpoint publik yang sama dengan toko pembeli.
        for (const f of this.flashDetail) {
          try {
            const br = await fetch(SUPABASE_URL + '/functions/v1/bundle-stock?product=' + encodeURIComponent(f.id));
            if (br.ok) { const bd = await br.json(); f.sisa = bd.remaining; f.buka = !!bd.open; if (bd.limit) f.limit = bd.limit; }
          } catch (e) { /* sisa tidak termuat, angka katalog tetap tampil */ }
        }
        const ticker = (set.data && set.data.value) || 'MOTION GRAFIK ✦ VIDEO LIRIK ✦ INSTALL SKILL AI ✦ TUTORIAL ✦ ';
        const frasa = String(ticker).split('✦').map(s => s.trim()).filter(Boolean);
        this.tickerFrasa = [frasa[0] || '', frasa[1] || '', frasa[2] || '', frasa[3] || ''];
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
    sb.auth.onAuthStateChange((_e, session) => {
      if (session && !this.masuk) this.muatData();
      if (!session && this.masuk) { this.bersihkanData(); this.galat = 'Sesi berakhir. Masuk lagi sebagai admin.'; }
    });
  },
}).mount('#app');
