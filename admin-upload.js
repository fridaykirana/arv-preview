// Admin upload skill ARV Supply — dihidupkan lagi 27 Des 2026 dari sumber asli file-share-site.
const SUPABASE_URL = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
const BUCKET = "shared-files";
const MAX_BYTES = 100 * 1024 * 1024; // 100 MB per file
const MAX_PREVIEW_BYTES = 3 * 1024 * 1024; // preview di atas 3 MB diberi peringatan
const ADMIN_EMAILS = ["fridaykirana@gmail.com", "sayfuddd@gmail.com"];

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (s) => document.querySelector(s);

// ---------- Statistik sederhana (gratis, Supabase): gerbang download gratis dilihat / lolos / download ----------
// Fire-and-forget: gagal kirim pun situs tetap jalan normal, tidak ada yang terasa pengunjung.
function trackStat(event, fileId) {
  try {
    sb.from("site_stats").insert({ event, file_id: fileId || null }).then(() => {}, () => {});
  } catch (e) {}
}

function randomId(len = 12) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"; // tanpa huruf/angka yang mirip
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return [...arr].map((n) => chars[n % chars.length]).join("");
}

function formatBytes(n) {
  // Null / bukan angka (baris DB tidak lengkap) jangan jadi "null B".
  if (n == null || isNaN(n)) return "—";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return (n / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

function formatDate(iso) {
  // Null / tanggal tidak valid jangan jadi "1 Jan 1970" (epoch).
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function shareUrl(id) {
  return location.origin + "/f/" + id;
}

function publicUrl(path) {
  return SUPABASE_URL + "/storage/v1/object/public/" + BUCKET + "/" + path;
}

// ---------- Katalog dinamis (dari tabel shared_files) ----------
const CAT_LABELS = { "video-lirik": "Video Lirik", "mixed-media": "Mixed Media" };
function catLabel(slug) {
  if (CAT_LABELS[slug]) return CAT_LABELS[slug];
  return String(slug || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function catSlug(label) {
  return (label || "Video Lirik").trim().toLowerCase().replace(/\s+/g, "-") || "video-lirik";
}
// Kategori di form upload/edit: <select> (bisa diklik, jalan di iOS —
// datalist <input list> panahnya tidak bisa diklik di Safari iPhone) +
// opsi "＋ Kategori baru…" yang memunculkan kolom ketik sendiri.
// readCatValue: kalau pilih "baru", pakai isi kolom ketik; kalau tidak,
// pakai nilai select. bindCatSelect: tampilkan/sembunyikan kolom ketik.
function readCatValue(selectId, customId) {
  const sel = $(selectId);
  if (!sel) return "video-lirik";
  if (sel.value === "__new__") {
    const custom = $(customId);
    return catSlug(custom ? custom.value : "");
  }
  return catSlug(sel.value);
}
function bindCatSelect(selectId, customId) {
  const sel = $(selectId);
  const custom = $(customId);
  if (!sel || !custom) return;
  sel.addEventListener("change", () => {
    const isNew = sel.value === "__new__";
    custom.classList.toggle("hidden", !isNew);
    if (isNew) custom.focus();
  });
}
// Opsi <select> kategori untuk form edit: kategori yang sudah ada +
// kategori baris ini + "＋ Kategori baru…".
function catSelectOptions(currentLabel) {
  const labels = [...new Set(Object.values(ADMIN_ROWS || {}).map((r) => catLabel(r.category || "video-lirik")))];
  if (!labels.includes("Video Lirik")) labels.unshift("Video Lirik");
  if (!labels.includes("Mixed Media")) labels.push("Mixed Media");
  if (currentLabel && !labels.includes(currentLabel)) labels.push(currentLabel);
  return labels.map((l) => '<option value="' + escapeHtml(l) + '"' + (l === currentLabel ? " selected" : "") + '>' + escapeHtml(l) + '</option>').join("") +
    '<option value="__new__">＋ Kategori baru…</option>';
}
// Isi ulang semua <select> kategori dengan kategori yang sudah ada di
// database (supaya kategori baru yang bos buat muncul sebagai pilihan),
// sambil mempertahankan opsi "＋ Kategori baru…" di akhir.
function refreshCatSelects(cats) {
  const labels = [...new Set((cats || []).map((c) => catLabel(c)))];
  if (!labels.includes("Video Lirik")) labels.unshift("Video Lirik");
  if (!labels.includes("Mixed Media")) labels.push("Mixed Media");
  ["#up-cat", "#up-cat-paid"].forEach((id) => {
    const sel = $(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = labels.map((l) => '<option value="' + escapeHtml(l) + '"' + (l === catLabel(cur) ? " selected" : "") + '>' + escapeHtml(l) + '</option>').join("") +
      '<option value="__new__">＋ Kategori baru…</option>';
    if (cur === "__new__") sel.value = "__new__";
  });
}
// Kategori yang punya tombol tutorial: Video Lirik dan Mixed Media —
// keduanya dipasang dan dipanggil lewat Gemini (menu Tugas) dengan cara
// yang sama, hanya perintahnya yang beda.
function hasTutorial(cat) {
  return ["video-lirik", "mixed-media"].includes(cat || "video-lirik");
}
// Ukuran file gaya kartu lama: koma desimal Indonesia ("12,5 KB").
function idBytes(n) {
  return formatBytes(n).replace(".", ",");
}
function badgeFor(fileName, mime) {
  const name = (fileName || "").toLowerCase();
  if (name.endsWith(".md") || (mime || "").includes("markdown")) return ".MD";
  if (name.endsWith(".zip") || (mime || "").includes("zip")) return ".ZIP";
  return "";
}

// Baris skill yang sudah dimuat (id -> row), dipakai halaman detail.
let SKILL_ROWS = {};

// Produk berbayar yang sedang dibuka di halaman detail (id baris DB) — dipakai tombol Beli.
let currentPaidProduct = null;
let currentPaidPrice = 5000;

// Harga rupiah gaya bos: R besar, p kecil, titik setelah Rp, angka polos
// tanpa pemisah ribuan: 5000 -> "Rp.5000", 0 -> "Rp.0".
function formatRp(n) {
  const v = Math.round(Number(n) || 0);
  return "Rp." + String(v);
}

async function loadCatalog(){}
function discChip(price, strike) {
  const p = Number(price) || 0;
  const s = Number(strike) || 0;
  if (!s || s <= p) return "";
  const pct = Math.round((1 - p / s) * 100);
  if (pct <= 0) return "";
  return '<span class="status-chip disc-chip"><i></i>-' + pct + '%</span>';
}

function isAdmin(session) {
  return session && session.user && ADMIN_EMAILS.includes(session.user.email);
}

// Tolak login dari email di luar allowlist: langsung sign out + catat emailnya,
// lalu arahkan ke halaman admin yang menampilkan penolakan. RLS Supabase
// tetap jadi pengaman terakhir kalau ada yang lolos dari UI ini.
function updateAuthUI(session) {
  const admin = isAdmin(session);
  // Link "Admin" di footer SELALU tampil (jangan disembunyikan saat sudah
  // login) — supaya admin yang sedang di halaman utama bisa kembali ke
  // halaman admin. Kalau belum login, link yang sama membuka halaman login.
  const loginBtn = $("#auth-login");
  if (loginBtn) loginBtn.classList.remove("hidden");
  const logoutBtn = $("#auth-logout");
  if (logoutBtn) logoutBtn.classList.toggle("hidden", !admin);
  const status = $("#auth-status");
  if (admin) {
    if (status) status.textContent = "Masuk sebagai " + session.user.email;
  } else if (session && session.user) {
    if (status) status.textContent = "Masuk sebagai " + session.user.email + " — akun ini tidak diizinkan.";
    try { sessionStorage.setItem("arv-rejected-email", session.user.email); } catch (e) {}
    sb.auth.signOut();
    if (!new URLSearchParams(location.search).has("admin")) {
      location.replace("/?admin");
    }
  } else if (status) {
    status.textContent = "";
  }
}

async function initAuth() {
  const { data } = await sb.auth.getSession();
  updateAuthUI(data.session || null);
  sb.auth.onAuthStateChange((_event, session) => updateAuthUI(session));
  return data.session || null;
}

// ---------- Halaman admin (?admin) ----------
// Terpisah dari beranda: tanpa hero/katalog/tutorial. Di bawah form upload
// ada daftar sederhana semua skill yang sudah tayang (info lengkap).
// Baris admin yang sudah dimuat (id -> row), dipakai form edit / hapus / ganti status.
let ADMIN_ROWS = {};

async function loadAdminList() {
  const wrap = $("#admin-list");
  const count = $("#admin-count");
  if (!wrap) return;
  // Muat SEMUA baris (termasuk yang tersembunyi) supaya admin bisa
  // menampilkan lagi skill yang disembunyikan. Katalog publik tetap
  // hanya memakai visible=true (lihat loadCatalog).
  const { data, error } = await sb.from("shared_files")
    .select("*").order("created_at", { ascending: true });
  if (error || !data) {
    wrap.innerHTML = '<p class="muted">Gagal memuat daftar skill.</p>';
    return;
  }
  // Cache baris untuk edit / hapus / ganti status (tanpa fetch ulang).
  ADMIN_ROWS = {};
  data.forEach((r) => { ADMIN_ROWS[r.id] = r; });
  if (count) {
    const visibleRows = data.filter((r) => r.visible !== false);
    const hiddenCount = data.length - visibleRows.length;
    const paidDb = visibleRows.filter((r) => r.is_paid).length;
    const freeDb = visibleRows.length - paidDb;
    count.textContent = visibleRows.length + " skill tayang (" + freeDb + " gratis + " + paidDb + " berbayar)" + (hiddenCount ? " • " + hiddenCount + " tersembunyi" : "");
  }
  wrap.innerHTML = data.map((row, i) => {
    const paidTag = row.is_paid
      ? ' ' + discChip(row.price, row.strike_price) + ' <span class="admin-price">' + formatRp(row.price) + (row.strike_price ? " <s>" + formatRp(row.strike_price) + "</s>" : "") + '</span>'
      : "";
    const fotoTag = row.custom_foto ? ' <span class="admin-tag">📷 Custom Foto</span>' : "";
    const toggleLabel = row.is_paid ? "Jadikan Gratis" : "Jadikan Berbayar";
    const hiddenTag = row.visible === false ? ' <span class="admin-tag hidden-tag">🔒 Tersembunyi</span>' : "";
    const visLabel = row.visible === false ? "👁 Tampilkan" : "🙈 Sembunyikan";
    return '<div class="admin-row' + (row.visible === false ? " is-hidden" : "") + '" data-id="' + escapeHtml(row.id) + '">' +
    '<div class="admin-row-title"><span class="admin-num">' + String(i + 1).padStart(2, "0") + '</span> ' +
    '<a href="/f/' + row.id + '">' + escapeHtml(row.title || row.file_name) + '</a>' + paidTag + fotoTag + hiddenTag + '</div>' +
    '<div class="muted small">' + escapeHtml(catLabel(row.category)) + ' • ' + idBytes(row.file_size) +
    ' • Diunggah ' + formatDate(row.created_at) + '<br>ID: ' + escapeHtml(row.id) +
    ' • File: ' + escapeHtml(row.file_name) + '</div>' +
    '<div class="admin-row-actions">' +
    '<button type="button" class="admin-btn edit" data-act="edit">✏️ Edit</button>' +
    '<button type="button" class="admin-btn toggle" data-act="toggle">' + toggleLabel + '</button>' +
    '<button type="button" class="admin-btn vis" data-act="vis">' + visLabel + '</button>' +
    '<button type="button" class="admin-btn del" data-act="del">🗑 Hapus</button>' +
    '</div>' +
    '<div class="admin-edit-slot"></div>' +
    '</div>';
  }).join("");
  // Isi ulang pilihan kategori di form upload (supaya kategori baru muncul).
  refreshCatSelects(data.map((r) => r.category || "video-lirik"));
}

// ---------- Edit / Hapus / Ganti status skill (halaman admin) ----------

// Ambil path object di bucket shared-files dari preview_path. preview_path
// bisa berupa URL publik penuh, path root situs ("/...gif"), atau kosong.
// Hanya URL publik yang mengarah ke storage yang bisa dihapus.
function previewStoragePath(previewPath) {
  if (!previewPath) return null;
  const prefix = SUPABASE_URL + "/storage/v1/object/public/" + BUCKET + "/";
  if (previewPath.indexOf(prefix) === 0) return previewPath.slice(prefix.length);
  return null;
}

// Hapus satu file dari bucket lewat Storage API (best effort).
async function removeStorageFile(bucket, path) {
  if (!path) return true;
  try {
    const { error } = await sb.storage.from(bucket).remove([path]);
    return !error;
  } catch (e) { return false; }
}

// Tutup form inline di baris ini + batalkan persenjataan tombol hapus.
function closeRowForms(rowEl) {
  const slot = rowEl.querySelector(".admin-edit-slot");
  if (slot) slot.innerHTML = "";
  const del = rowEl.querySelector('[data-act="del"]');
  if (del) { del.classList.remove("armed"); del.textContent = "🗑 Hapus"; }
}

// Buka form edit inline di bawah baris, terisi data skill saat ini.
// Tidak bisa mengubah gratis <-> berbayar (pakai tombol Jadikan Berbayar/Gratis).
function openEditForm(rowEl, row) {
  closeRowForms(rowEl);
  const slot = rowEl.querySelector(".admin-edit-slot");
  if (!slot) return;
  const points = (row.points || []).join("\n");
  const priceFields = row.is_paid
    ? '<label>Harga tayang (Rp) *<input type="number" data-f="price" step="500" value="' + (row.price || "") + '"></label>' +
      '<label>Harga coret (Rp) — opsional<input type="number" data-f="strike" step="500" value="' + (row.strike_price || "") + '"></label>'
    : "";
  slot.innerHTML =
    '<form class="admin-edit">' +
    '<label>Nama skill *<input type="text" data-f="title" maxlength="60" value="' + escapeHtml(row.title || "") + '"></label>' +
    '<label>Deskripsi singkat (1 kalimat) *<input type="text" data-f="desc" maxlength="140" value="' + escapeHtml(row.description || "") + '"></label>' +
    '<label>Kategori<select data-f="cat">' + catSelectOptions(catLabel(row.category)) + '</select>' +
    '<input type="text" data-f="cat-custom" maxlength="30" placeholder="Tulis kategori baru" class="hidden" style="margin-top:6px"></label>' +
    '<label class="check-row"><input type="checkbox" data-f="custom-foto"' + (row.custom_foto ? " checked" : "") + '> Bisa custom pakai foto sendiri</label>' +
    '<label>Kelebihan skill (satu poin satu baris)<textarea data-f="points" rows="3" maxlength="600">' + escapeHtml(points) + '</textarea></label>' +
    '<label>Gambar preview baru (opsional — kosongkan kalau tidak diganti)<input type="file" data-f="preview" accept="image/*"></label>' +
    '<label>File skill baru (opsional — kosongkan kalau tidak diganti)<input type="file" data-f="file" accept=".md,.zip"></label>' +
    priceFields +
    '<div class="admin-edit-actions">' +
    '<button type="submit" class="admin-btn edit">💾 Simpan Perubahan</button>' +
    '<button type="button" class="admin-btn" data-act="cancel-edit">Batal</button>' +
    '</div>' +
    '<p class="admin-edit-status"></p>' +
    '</form>';
  slot.querySelector("form").addEventListener("submit", (e) => submitEditForm(e, rowEl, row));
  // Dropdown kategori di form edit (select + kolom ketik untuk kategori baru).
  const editCatSel = slot.querySelector('[data-f="cat"]');
  const editCatCustom = slot.querySelector('[data-f="cat-custom"]');
  if (editCatSel && editCatCustom) {
    editCatSel.addEventListener("change", () => {
      const isNew = editCatSel.value === "__new__";
      editCatCustom.classList.toggle("hidden", !isNew);
      if (isNew) editCatCustom.focus();
    });
  }
}

async function submitEditForm(e, rowEl, row) {
  e.preventDefault();
  const form = e.target;
  const status = form.querySelector(".admin-edit-status");
  const q = (f) => form.querySelector('[data-f="' + f + '"]');
  const setErr = (msg) => { status.textContent = "❌ " + msg; status.classList.add("err"); };
  const title = q("title").value.trim();
  const desc = q("desc").value.trim();
  const catSel = q("cat");
  const catCustom = q("cat-custom");
  const cat = catSel.value === "__new__" ? catSlug(catCustom ? catCustom.value : "") : catSlug(catSel.value);
  const points = q("points").value.split("\n").map((s) => s.trim()).filter(Boolean);
  const customFoto = q("custom-foto").checked;
  const newPreview = q("preview").files[0] || null;
  const newFile = q("file").files[0] || null;
  let price = row.price, strike = row.strike_price;
  if (row.is_paid) {
    price = parseInt(q("price").value, 10);
    const sv = q("strike").value.trim();
    strike = sv ? parseInt(sv, 10) : null;
    if (!price || price < 1000) { setErr("Harga tayang minimal Rp1.000."); return; }
    if (strike !== null && strike <= price) { setErr("Harga coret harus lebih besar dari harga tayang."); return; }
  }
  if (!title || !desc) { setErr("Nama dan deskripsi wajib diisi."); return; }
  if (newFile) {
    if (!/\.(md|zip)$/i.test(newFile.name)) { setErr("File harus .md atau .zip."); return; }
    if (newFile.size > MAX_BYTES) { setErr("File skill lebih dari 100 MB."); return; }
    if (newFile.size === 0) { setErr("File skill kosong."); return; }
  }
  if (newPreview && newPreview.size > MAX_PREVIEW_BYTES) {
    status.textContent = "⚠️ Preview di atas 3 MB (" + idBytes(newPreview.size) + ") — sebaiknya minta Friday kompres dulu, tapi penyimpanan tetap dilanjutkan.";
    status.classList.remove("err");
  }
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  status.textContent = "Menyimpan…";
  status.classList.remove("err");
  const bucket = "paid-files"; // semua file skill di bucket privat paid-files
  const oldPreviewPath = previewStoragePath(row.preview_path);
  let previewPath = row.preview_path || null;
  let storagePath = row.storage_path;
  let fileName = row.file_name, fileSize = row.file_size, mimeType = row.mime_type;
  try {
    if (newPreview) {
      const safePrev = encodeURIComponent(newPreview.name).replace(/%2F/g, "_");
      let prevPath = row.id + "/preview-" + safePrev;
      // Nama sama dengan preview lama -> path bentrok (x-upsert: false):
      // beri suffix waktu supaya upload tidak gagal.
      if (oldPreviewPath && prevPath === oldPreviewPath) prevPath = row.id + "/preview-" + Date.now() + "-" + safePrev;
      status.textContent = "Mengunggah preview baru…";
      await uploadFileXHR(newPreview, prevPath, () => {});
      previewPath = publicUrl(prevPath);
    }
    if (newFile) {
      const safeName = encodeURIComponent(newFile.name).replace(/%2F/g, "_");
      let path = row.id + "/" + safeName;
      if (row.storage_path && path === row.storage_path) path = row.id + "/" + Date.now() + "-" + safeName;
      status.textContent = "Mengunggah file skill baru…";
      await uploadFileXHR(newFile, path, () => {}, bucket);
      storagePath = path; fileName = newFile.name; fileSize = newFile.size;
      mimeType = newFile.type || "application/octet-stream";
    }
    const upd = {
      title, description: desc, category: cat,
      points: points.length ? points : null,
      preview_path: previewPath, storage_path: storagePath,
      file_name: fileName, file_size: fileSize, mime_type: mimeType,
      custom_foto: customFoto,
    };
    if (row.is_paid) { upd.price = price; upd.strike_price = strike; }
    const { error } = await sb.from("shared_files").update(upd).eq("id", row.id);
    if (error) throw new Error(error.message);
    // Hapus file lama yang sudah diganti (best effort, hanya kalau path beda).
    if (newPreview && oldPreviewPath && previewPath && previewStoragePath(previewPath) !== oldPreviewPath) {
      await removeStorageFile(BUCKET, oldPreviewPath);
    }
    if (newFile && row.storage_path && row.storage_path !== storagePath) {
      await removeStorageFile(bucket, row.storage_path);
    }
    uploadStatus("✅ '" + escapeHtml(title) + "' sudah diperbarui.");
    await loadAdminList();
    await loadCatalog();
  } catch (err) {
    setErr(err.message);
    btn.disabled = false;
  }
}

// Hapus: klik pertama mempersenjatai ("Yakin hapus?"), klik kedua mengeksekusi.
// Baris DB dihapus dulu supaya katalog langsung bersih, lalu file (best effort).
async function deleteSkill(rowEl, row) {
  const btn = rowEl.querySelector('[data-act="del"]');
  if (!btn) return;
  if (!btn.classList.contains("armed")) {
    document.querySelectorAll(".admin-btn.del.armed").forEach((b) => {
      b.classList.remove("armed"); b.textContent = "🗑 Hapus";
      const c = b.parentElement.querySelector('[data-act="cancel-del"]');
      if (c) c.remove();
    });
    btn.classList.add("armed");
    btn.textContent = "Yakin hapus?";
    // Tombol Batal di sampingnya (batalkan persenjataan).
    if (!rowEl.querySelector('[data-act="cancel-del"]')) {
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "admin-btn";
      cancel.dataset.act = "cancel-del";
      cancel.textContent = "Batal";
      btn.after(cancel);
    }
    return;
  }
  btn.disabled = true;
  btn.textContent = "Menghapus…";
  const bucket = "paid-files"; // semua file skill di bucket privat paid-files
  const previewPath = previewStoragePath(row.preview_path);
  const { error } = await sb.from("shared_files").delete().eq("id", row.id);
  if (error) {
    uploadStatus("❌ Gagal menghapus '" + escapeHtml(row.title || row.id) + "': " + escapeHtml(error.message), true);
    btn.disabled = false;
    btn.classList.remove("armed");
    btn.textContent = "🗑 Hapus";
    const c = rowEl.querySelector('[data-act="cancel-del"]');
    if (c) c.remove();
    return;
  }
  const warns = [];
  if (!(await removeStorageFile(bucket, row.storage_path))) warns.push("file skill lama gagal dihapus dari storage");
  if (previewPath && !(await removeStorageFile(BUCKET, previewPath))) warns.push("preview lama gagal dihapus dari storage");
  uploadStatus("✅ '" + escapeHtml(row.title || row.id) + "' sudah dihapus." +
    (warns.length ? " (Catatan: " + warns.join("; ") + ".)" : ""));
  await loadAdminList();
  await loadCatalog();
}

// Ganti status gratis <-> berbayar: form mini inline di baris.
// Ke berbayar minta harga dulu; ke gratis hanya konfirmasi.
// Hanya ubah flag DB — file TIDAK pindah (semua file sudah di satu
// bucket privat paid-files).
function openToggleForm(rowEl, row) {
  closeRowForms(rowEl); // toggle tidak jalan saat form edit sedang terbuka
  const slot = rowEl.querySelector(".admin-edit-slot");
  if (!slot) return;
  const toPaid = !row.is_paid;
  const body = toPaid
    ? '<label>Harga tayang (Rp) *<input type="number" data-f="price" step="500" placeholder="cth: 5000"></label>' +
      '<label>Harga coret (Rp) — opsional<input type="number" data-f="strike" step="500" placeholder="cth: 25000"></label>'
    : '<p style="font-weight:700">Jadikan skill ini GRATIS? Pengunjung bisa mengunduhnya lewat tombol Beli — Rp.0 (tanpa bayar).</p>';
  const submitLabel = toPaid ? "Jadikan Berbayar" : "Ya, jadikan gratis";
  slot.innerHTML =
    '<form class="admin-edit">' + body +
    '<div class="admin-edit-actions">' +
    '<button type="submit" class="admin-btn toggle">' + submitLabel + '</button>' +
    '<button type="button" class="admin-btn" data-act="cancel-edit">Batal</button>' +
    '</div>' +
    '<p class="admin-edit-status"></p>' +
    '</form>';
  slot.querySelector("form").addEventListener("submit", (e) => submitToggleForm(e, rowEl, row, toPaid));
}

// Saat gratis -> berbayar, pastikan file skill TIDAK tersisa di bucket
// PUBLIK (shared-files). Salinan publik adalah sisa upload lama (sebelum
// semua file skill masuk bucket privat); kalau tidak dipindah, skill
// berbayar tetap bisa diunduh gratis lewat link langsung (bocor 2x:
// UI Lirik + Mixed Kinetik, lalu 3 skill gratis, Des 2026).
// Urutan aman: salin dulu ke privat (upsert false = jangan timpa file
// privat yang sudah ada; 409 = sudah ada, lanjut), baru hapus salinan
// publik. Kalau ada langkah yang gagal, return error dan flag berbayar
// TIDAK diubah. Kalau tidak ada salinan publik, tidak ada yang dilakukan.
async function moveSkillFileToPrivate(row) {
  const path = row.storage_path;
  if (!path) return { moved: false, error: "File skill tidak tercatat (storage_path kosong) — status tidak diubah." };
  const pubUrl = SUPABASE_URL + "/storage/v1/object/public/shared-files/" + path;
  let pubExists = false;
  try {
    const head = await fetch(pubUrl, { method: "HEAD" });
    pubExists = head.ok;
  } catch (e) { pubExists = false; }
  if (!pubExists) return { moved: false, error: null };
  let blob;
  try {
    const res = await fetch(pubUrl);
    if (!res.ok) return { moved: false, error: "Salinan publik tidak bisa dibaca — status tidak diubah." };
    blob = await res.blob();
  } catch (e) { return { moved: false, error: "Gagal membaca salinan publik — status tidak diubah." }; }
  try {
    await uploadFileXHR(blob, path, function () {}, "paid-files");
  } catch (e) {
    if (String((e && e.message) || e).indexOf("(409)") === -1) {
      return { moved: false, error: "Gagal menyalin file ke tempat privat: " + ((e && e.message) || e) + " — status tidak diubah." };
    }
    // 409 = file sudah ada di privat, lanjut hapus salinan publik.
  }
  const removed = await removeStorageFile("shared-files", path);
  if (!removed) return { moved: false, error: "File sudah aman di privat, tapi salinan publik gagal dihapus — status tidak diubah. Coba lagi." };
  return { moved: true, error: null };
}

// Ganti status = UPDATE flag DB (is_paid + price/strike_price).
// Arah gratis -> berbayar: pindahkan dulu salinan publik ke privat
// (moveSkillFileToPrivate). Arah berbayar -> gratis: file tetap di
// privat, free-download memang mengambil dari sana.
async function submitToggleForm(e, rowEl, row, toPaid) {
  e.preventDefault();
  const form = e.target;
  const status = form.querySelector(".admin-edit-status");
  const q = (f) => form.querySelector('[data-f="' + f + '"]');
  const setErr = (msg) => { status.textContent = "❌ " + msg; status.classList.add("err"); };
  let price = null, strike = null;
  if (toPaid) {
    price = parseInt(q("price").value, 10);
    const sv = q("strike").value.trim();
    strike = sv ? parseInt(sv, 10) : null;
    if (!price || price < 1000) { setErr("Harga tayang minimal Rp1.000."); return; }
    if (strike !== null && strike <= price) { setErr("Harga coret harus lebih besar dari harga tayang."); return; }
  }
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  status.textContent = "Menyimpan…";
  status.classList.remove("err");
  let moved = false;
  if (toPaid) {
    const res = await moveSkillFileToPrivate(row);
    if (res.error) {
      setErr(res.error);
      btn.disabled = false;
      return;
    }
    moved = res.moved;
  }
  const upd = toPaid
    ? { is_paid: true, price: price, strike_price: strike }
    : { is_paid: false, price: null, strike_price: null };
  const { error } = await sb.from("shared_files").update(upd).eq("id", row.id);
  if (error) {
    setErr("Gagal mengubah status: " + error.message);
    btn.disabled = false;
    return;
  }
  uploadStatus(toPaid
    ? "✅ '" + escapeHtml(row.title || row.id) + "' sekarang berbayar (" + formatRp(price) + (strike ? ", coret " + formatRp(strike) : "") + ")." + (moved ? " File dipindah dari publik ke privat." : "")
    : "✅ '" + escapeHtml(row.title || row.id) + "' sekarang gratis.");
  await loadAdminList();
  await loadCatalog();
}

// Sembunyikan / tampilkan skill: form mini inline di baris.
// Hanya ubah flag DB visible — file & harga TIDAK berubah.
// Skill tersembunyi tidak muncul di katalog dan halaman detailnya
// menampilkan "tidak ditemukan", tapi tetap ada di daftar admin
// supaya bisa ditampilkan lagi.
function openVisForm(rowEl, row) {
  closeRowForms(rowEl); // tidak jalan saat form edit sedang terbuka
  const slot = rowEl.querySelector(".admin-edit-slot");
  if (!slot) return;
  const toVisible = row.visible === false;
  const body = toVisible
    ? '<p style="font-weight:700">Tampilkan lagi skill ini di katalog?</p>'
    : '<p style="font-weight:700">Sembunyikan skill ini dari katalog? Pengunjung tidak akan melihatnya (dan halaman detailnya tidak bisa dibuka) sampai ditampilkan lagi.</p>';
  const submitLabel = toVisible ? "Ya, tampilkan" : "Ya, sembunyikan";
  slot.innerHTML =
    '<form class="admin-edit">' + body +
    '<div class="admin-edit-actions">' +
    '<button type="submit" class="admin-btn vis">' + submitLabel + '</button>' +
    '<button type="button" class="admin-btn" data-act="cancel-edit">Batal</button>' +
    '</div>' +
    '<p class="admin-edit-status"></p>' +
    '</form>';
  slot.querySelector("form").addEventListener("submit", (e) => submitVisForm(e, rowEl, row, toVisible));
}

// Sembunyikan/tampilkan = UPDATE flag DB visible saja.
async function submitVisForm(e, rowEl, row, toVisible) {
  e.preventDefault();
  const form = e.target;
  const status = form.querySelector(".admin-edit-status");
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  status.textContent = "Menyimpan…";
  status.classList.remove("err");
  const { error } = await sb.from("shared_files").update({ visible: toVisible }).eq("id", row.id);
  if (error) {
    status.textContent = "❌ Gagal mengubah: " + error.message;
    status.classList.add("err");
    btn.disabled = false;
    return;
  }
  uploadStatus(toVisible
    ? "✅ '" + escapeHtml(row.title || row.id) + "' sekarang tampil di katalog."
    : "✅ '" + escapeHtml(row.title || row.id) + "' sekarang tersembunyi dari katalog.");
  await loadAdminList();
  await loadCatalog();
}
function showAdmin(session) {
  document.body.classList.add("admin-mode");
  window.__followGateAdmin = true; // admin tidak diganggu gerbang follow download gratis
  $("#admin-view").classList.remove("hidden");
  const loginCard = $("#admin-login");
  const rejectedCard = $("#admin-rejected");
  const content = $("#admin-content");
  let rejectedEmail = null;
  try { rejectedEmail = sessionStorage.getItem("arv-rejected-email"); } catch (e) {}
  if (session && isAdmin(session)) {
    try { sessionStorage.removeItem("arv-rejected-email"); } catch (e) {}
    loginCard.classList.add("hidden");
    rejectedCard.classList.add("hidden");
    content.classList.remove("hidden");
    $("#admin-email").textContent = session.user.email;
    loadAdminList();
    initTickerAdmin();
  } else if (rejectedEmail) {
    loginCard.classList.add("hidden");
    content.classList.add("hidden");
    $("#admin-rejected-email").textContent = rejectedEmail;
    rejectedCard.classList.remove("hidden");
  } else {
    rejectedCard.classList.add("hidden");
    content.classList.add("hidden");
    loginCard.classList.remove("hidden");
  }
}
function uploadFileXHR(file, path, onProgress, bucket) {
  return new Promise(async (resolve, reject) => {
    const { data } = await sb.auth.getSession();
    const token = data.session ? data.session.access_token : SUPABASE_ANON_KEY;
    const xhr = new XMLHttpRequest();
    xhr.open("POST", SUPABASE_URL + "/storage/v1/object/" + (bucket || BUCKET) + "/" + path);
    xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Authorization", "Bearer " + token);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error("Upload gagal (" + xhr.status + "): " + xhr.responseText));
    };
    xhr.onerror = () => reject(new Error("Koneksi gagal saat mengunggah."));
    xhr.send(file);
  });
}

function escapeHtml(s) {
  // Null-safe: satu baris dengan title DAN file_name null tidak boleh
  // meledakkan seluruh katalog (bug 2026-12-08: escapeHtml(null) throw).
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ---------- Unggah skill baru (dua form admin, dua jalur berbeda) ----------
// SEMUA file skill -> bucket PRIVAT paid-files (gratis maupun berbayar).
// Gratis diunduh lewat signed URL dari Edge Function free-download;
// berbayar lewat checkout Lunasi + paid-download. Preview SELALU ke
// bucket publik shared-files (preview memang untuk dilihat semua orang).
// Harga checkout dibaca server dari baris database, bukan dari browser.
async function submitSkillUpload(e, paid) {
  e.preventDefault();
  const p = paid ? "-paid" : "";
  const file = $("#up-file" + p).files[0];
  const preview = $("#up-preview" + p).files[0] || null;
  const title = $("#up-title" + p).value.trim();
  const desc = $("#up-desc" + p).value.trim();
  const cat = readCatValue("#up-cat" + p, "#up-cat" + p + "-custom");
  const points = $("#up-points" + p).value.split("\n").map((s) => s.trim()).filter(Boolean);
  const customFoto = $("#up-custom-foto" + p).checked;
  let price = null;
  let strike = null;
  if (paid) {
    price = parseInt($("#up-price").value, 10);
    const sv = $("#up-strike").value.trim();
    strike = sv ? parseInt(sv, 10) : null;
    if (!price || price < 1000) {
      uploadStatus("❌ Harga tayang minimal Rp1.000.", true);
      return;
    }
    if (strike !== null && strike <= price) {
      uploadStatus("❌ Harga coret harus lebih besar dari harga tayang.", true);
      return;
    }
  }
  if (!file || !title || !desc) {
    uploadStatus("❌ File, nama, dan deskripsi wajib diisi.", true);
    return;
  }
  if (!/\.(md|zip)$/i.test(file.name)) {
    uploadStatus("❌ File harus .md atau .zip.", true);
    return;
  }
  if (file.size > MAX_BYTES) {
    uploadStatus("❌ File skill lebih dari 100 MB.", true);
    return;
  }
  if (file.size === 0) {
    uploadStatus("❌ File skill kosong.", true);
    return;
  }
  if (preview && preview.size > MAX_PREVIEW_BYTES) {
    uploadStatus("⚠️ Preview di atas 3 MB (" + idBytes(preview.size) + ") — sebaiknya minta Friday kompres dulu, tapi upload tetap dilanjutkan.", false);
  }

  const st = uploadStatus("Menyiapkan…");
  const id = randomId();
  try {
    let previewPath = null;
    if (preview) {
      const safePrev = encodeURIComponent(preview.name).replace(/%2F/g, "_");
      const prevPath = id + "/preview-" + safePrev;
      st.setText("Mengunggah preview… 0%");
      await uploadFileXHR(preview, prevPath, (pct) => {
        st.setPct(pct);
        st.setText("Mengunggah preview… " + pct + "%");
      });
      previewPath = publicUrl(prevPath);
    }
    const safeName = encodeURIComponent(file.name).replace(/%2F/g, "_");
    const path = id + "/" + safeName;
    st.setText("Mengunggah file skill… 0%");
    await uploadFileXHR(file, path, (pct) => {
      st.setPct(pct);
      st.setText("Mengunggah file skill… " + pct + "%");
    }, "paid-files");
    st.setText("Menyimpan…");
    const { error } = await sb.from("shared_files").insert({
      id, file_name: file.name, file_size: file.size,
      mime_type: file.type || "application/octet-stream", storage_path: path,
      title, description: desc, preview_path: previewPath,
      category: cat, points: points.length ? points : null, visible: true,
      is_paid: paid, price, strike_price: strike, custom_foto: customFoto,
    });
    if (error) throw new Error(error.message);
    st.setPct(100);
    st.setText("✅ Selesai — sudah muncul di katalog");
    const link = shareUrl(id);
    const div = document.createElement("div");
    div.className = "share-link";
    div.innerHTML =
      '<input readonly value="' + link + '">' +
      '<button class="btn">📋 Salin</button>' +
      '<a class="btn" href="' + link + '" target="_blank" rel="noopener">Buka</a>';
    div.querySelector("button").onclick = (ev) => copyText(link, ev.currentTarget);
    div.querySelector("input").onclick = (ev) => ev.currentTarget.select();
    st.el.appendChild(div);
    // Di halaman admin: segarkan daftar skill; di beranda: segarkan katalog.
    if (document.body.classList.contains("admin-mode")) await loadAdminList();
    else await loadCatalog();
    e.target.reset();
    $("#up-cat" + p).value = "Video Lirik";
    const customReset = $("#up-cat" + p + "-custom");
    if (customReset) { customReset.classList.add("hidden"); customReset.value = ""; }
  } catch (err) {
    st.setText("❌ " + err.message);
    st.el.querySelector(".progress > div").style.background = "#ef4444";
  }
}

// Status upload (progress + pesan) di bawah form admin.
function uploadStatus(html, isError) {
  const list = $("#upload-list");
  if (!list) return null;
  const item = document.createElement("div");
  item.className = "upload-item";
  item.innerHTML = '<div class="row"><span class="status">' + html + '</span></div>' +
    '<div class="progress"><div></div></div>';
  if (isError) item.querySelector(".progress > div").style.background = "#ef4444";
  list.prepend(item);
  return {
    el: item,
    setText(t) { item.querySelector(".status").textContent = t; },
    setPct(p) { item.querySelector(".progress > div").style.width = p + "%"; },
  };
}

// ---------- Tulisan berjalan (ticker) ----------
// Teks ticker dibaca dari tabel site_settings (key ticker_text); kalau
// gagal / belum ada, pakai teks bawaan yang sama dengan index.html.
// Admin mengubahnya dari kartu "Tulisan berjalan" di halaman admin
// (?admin) — tersimpan langsung, tanpa deploy.
const TICKER_DEFAULT = "MOTION GRAFIK ✦ VIDEO LIRIK ✦ INSTALL SKILL AI ✦ TUTORIAL ✦ ";
function tickerPhrasesFromText(text) {
  return String(text || "").split("✦").map((s) => s.trim()).filter(Boolean);
}
function tickerTextFromPhrases(phrases) {
  const clean = (phrases || []).map((s) => String(s || "").trim()).filter(Boolean);
  if (!clean.length) return "";
  return clean.join(" ✦ ") + " ✦ ";
}
function applyTickerText(text) {
  const spans = document.querySelectorAll(".ticker-track span");
  if (!spans.length) return;
  const t = (text && String(text).trim()) || TICKER_DEFAULT;
  spans.forEach((sp) => { sp.textContent = t; });
}
async function loadTickerText() {
  try {
    const { data, error } = await sb.from("site_settings").select("value").eq("key", "ticker_text").maybeSingle();
    if (!error && data && data.value) applyTickerText(data.value);
  } catch (e) { /* gagal muat: biarkan teks bawaan */ }
}
// Isi 4 kolom admin dari nilai tersimpan + simpan / kembalikan ke bawaan.
async function initTickerAdmin() {
  const form = $("#ticker-form");
  if (!form) return;
  const inputs = [1, 2, 3, 4].map((i) => $("#ticker-" + i));
  const preview = $("#ticker-preview");
  const status = $("#ticker-status");
  const readPhrases = () => inputs.map((el) => el ? el.value : "");
  const refreshPreview = () => {
    if (preview) preview.textContent = tickerTextFromPhrases(readPhrases()) || "(kosong — ticker pakai teks bawaan)";
  };
  inputs.forEach((el) => { if (el) el.addEventListener("input", refreshPreview); });
  try {
    const { data } = await sb.from("site_settings").select("value").eq("key", "ticker_text").maybeSingle();
    const phrases = tickerPhrasesFromText((data && data.value) || TICKER_DEFAULT);
    inputs.forEach((el, i) => { if (el) el.value = phrases[i] || ""; });
  } catch (e) { /* gagal muat: kolom tetap kosong */ }
  refreshPreview();
  const saveTicker = async (value) => {
    if (status) status.textContent = "Menyimpan…";
    try {
      const { error } = await sb.from("site_settings").upsert({ key: "ticker_text", value });
      if (error) throw new Error(error.message);
      applyTickerText(value);
      return true;
    } catch (err) {
      if (status) status.textContent = "❌ " + err.message;
      return false;
    }
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = tickerTextFromPhrases(readPhrases()) || TICKER_DEFAULT;
    if (await saveTicker(text)) {
      if (status) status.textContent = "✅ Tersimpan — tulisan berjalan sudah berubah.";
    }
  });
  const resetBtn = $("#ticker-reset");
  if (resetBtn) resetBtn.addEventListener("click", async () => {
    const phrases = tickerPhrasesFromText(TICKER_DEFAULT);
    inputs.forEach((el, i) => { if (el) el.value = phrases[i] || ""; });
    refreshPreview();
    if (await saveTicker(TICKER_DEFAULT)) {
      if (status) status.textContent = "✅ Kembali ke teks bawaan.";
    }
  });
}

// ---------- Init halaman admin upload ----------
(async function initAdminUpload(){
  const logoutBtn = $("#auth-logout");
  if (logoutBtn) logoutBtn.addEventListener("click", async () => {
    await sb.auth.signOut(); showAdmin(null);
  });
  const adminLoginBtn = $("#admin-login-btn");
  if (adminLoginBtn) adminLoginBtn.addEventListener("click", () => {
    sb.auth.signInWithOAuth({ provider: "google",
      options: { redirectTo: location.origin + "/?admin" } });
  });
  const session = await initAuth();
  showAdmin(session);
  document.querySelectorAll(".upload-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".upload-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const paid = tab.dataset.mode === "paid";
      $("#upload-form").classList.toggle("hidden", paid);
      $("#upload-form-paid").classList.toggle("hidden", !paid);
    });
  });
  const form = $("#upload-form");
  if (form) form.addEventListener("submit", (e) => submitSkillUpload(e, false));
  const formPaid = $("#upload-form-paid");
  if (formPaid) formPaid.addEventListener("submit", (e) => submitSkillUpload(e, true));
  bindCatSelect("#up-cat", "#up-cat-custom");
  bindCatSelect("#up-cat-paid", "#up-cat-paid-custom");
  const adminList = $("#admin-list");
  if (adminList) adminList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]"); if (!btn) return;
    const rowEl = btn.closest(".admin-row");
    if (!rowEl || !rowEl.dataset.id) return;
    const act = btn.dataset.act;
    if (act === "cancel-edit") { const s = rowEl.querySelector(".admin-edit-slot"); if (s) s.innerHTML = ""; return; }
    if (act === "cancel-del") { const d = rowEl.querySelector('[data-act="del"].armed');
      if (d) { d.classList.remove("armed"); d.textContent = "🗑 Hapus"; } btn.remove(); return; }
    const row = ADMIN_ROWS[rowEl.dataset.id]; if (!row) return;
    if (act === "edit") openEditForm(rowEl, row);
    else if (act === "del") deleteSkill(rowEl, row);
    else if (act === "toggle") openToggleForm(rowEl, row);
    else if (act === "vis") openVisForm(rowEl, row);
  });
})();
