/* Tema bersih ARV — Peti, Masukan, Chat, Bantuan, bar bawah, loading premium.
   Jalur data sama dengan live: localStorage Peti, RPC submit_feedback,
   get_testimonials, visitor_total, bundle-stock. Chat: belum ada tabel
   produksi — pesan tersimpan di perangkat + mockup notif admin berlabel contoh. */
(function () {
"use strict";
var BASE = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
var SB = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
var isHome = /(^|\/)(index\.html)?$/.test(location.pathname) && !/\/(katalog|f|premium)\//.test(location.pathname);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
 return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function bacaJson(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function rpc(name,payload){
 return fetch(SB+"/rest/v1/rpc/"+name,{method:"POST",
  headers:{apikey:ANON,Authorization:"Bearer "+ANON,"Content-Type":"application/json"},
  body:JSON.stringify(payload||{})}).then(function(r){return r.json().catch(function(){return null;});});
}

/* ---------- loading premium (ganti kucing) ---------- */
var loading=document.createElement("div");loading.id="tb-loading";loading.setAttribute("aria-hidden","true");
loading.innerHTML='<img src="'+BASE+'/arv-v1-horizontal.webp" alt="ARV Supply">'+
 '<div class="tb-bar"><i></i></div><div class="tb-teks">MEMUAT TOKO</div>';
document.body.appendChild(loading);
document.documentElement.classList.add("tb-siap");
function loadingPergi(){loading.classList.add("tb-pergi");
 setTimeout(function(){loading.remove();},500);}
var tbParam=new URLSearchParams(location.search).get("tb");
if(tbParam==="loading"){/* tahan untuk bukti tangkapan */}
else if(document.readyState==="complete")setTimeout(loadingPergi,350);
else{window.addEventListener("load",function(){setTimeout(loadingPergi,250);});
 setTimeout(loadingPergi,3500);}

var IKON_KAT={"semua": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"4.5\" y=\"4.5\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"/><rect x=\"13\" y=\"4.5\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"/><rect x=\"4.5\" y=\"13\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"/><rect x=\"13\" y=\"13\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"/></svg>", "video-lirik": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 18.5V6l10-2v11.5\"/><circle cx=\"6.5\" cy=\"18.5\" r=\"2.5\"/><circle cx=\"16.5\" cy=\"15.5\" r=\"2.5\"/></svg>", "mixed-media": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4l8.5 4.5L12 13 3.5 8.5z\"/><path d=\"M4.5 13L12 17l7.5-4\"/><path d=\"M4.5 16.5L12 20.5l7.5-4\"/></svg>", "starter-kreator": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 15c4.5-1.8 6.5-6 6.8-11.2C13.6 4.2 9.4 6.4 7.6 11L5 10l1 4-2.6 2.6L7 15.6 8 19.6l2.6-2.6z\"/><circle cx=\"13.5\" cy=\"9.5\" r=\"1.8\"/></svg>", "iklan-produk": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10v4l3 .5V9.5z\"/><path d=\"M7 9.5L19 5v13l-12-3.5\"/><path d=\"M9.5 15l1.3 4.5h3L12.6 15.4\"/></svg>", "gratis": "<svg class=\"ikon-svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 8.5h16V20H4z\"/><path d=\"M3 5.5h18v3H3z\"/><path d=\"M12 5.5V20\"/><path d=\"M12 5.5c-2.8 0-4-1-4-2.2C8 2 9.3 1.5 10.3 2.2c1.2.9 1.7 3.3 1.7 3.3zm0 0c2.8 0 4-1 4-2.2 0-1.3-1.3-1.8-2.3-1.1-1.2.9-1.7 3.3-1.7 3.3z\"/></svg>"};
/* ---------- tema halaman lama ---------- */
if(!isHome){document.body.classList.add("tb-tema","tb-ada-bar");
 var bar=document.createElement("nav");bar.id="tb-bar";bar.setAttribute("aria-label","Kategori");
 [["Video Lirik","video-lirik"],["Mixed Media","mixed-media"],
  ["Starter Kreator","starter-kreator"],["Iklan Produk","iklan-produk"]]
 .forEach(function(k){
  var a=document.createElement("a");
  a.href=BASE+"/#katalog";a.dataset.cat=k[1];a.innerHTML=(IKON_KAT[k[1]||"semua"]||"")+"<span>"+k[0]+"</span>";
  a.addEventListener("click",function(){try{sessionStorage.setItem("tb-kat",k[1]);}catch(e){}});
  bar.appendChild(a);});
 var ex=document.createElement("button");ex.type="button";ex.className="tb-expand-btn";
 ex.setAttribute("aria-expanded","false");ex.setAttribute("aria-label","Buka menu Masukan, Chat, Bantuan");
 ex.innerHTML='<svg class="ikon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Lainnya</span>';
 bar.appendChild(ex);
 document.body.appendChild(bar);
}

/* ---------- sheet bersama ---------- */
var scrim=document.createElement("div");scrim.className="tb-scrim";document.body.appendChild(scrim);
var sheets={};
function buatSheet(id,html){
 var s=document.createElement("section");s.className="tb-sheet";s.id="tb-"+id;
 s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");
 s.innerHTML='<button type="button" class="tb-tutup" aria-label="Tutup">✕</button>'+html;
 document.body.appendChild(s);sheets[id]=s;
 s.querySelector(".tb-tutup").addEventListener("click",function(){tutupSemua();});
 return s;
}
function buka(id){if(typeof tutupExpand==="function")tutupExpand();tutupSemua(true);scrim.classList.add("on");sheets[id].classList.add("on");}
function tutupSemua(keepScrim){Object.keys(sheets).forEach(function(k){sheets[k].classList.remove("on");});
 if(keepScrim!==true)scrim.classList.remove("on");}
scrim.addEventListener("click",function(){tutupSemua();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")tutupSemua();});

/* ---------- Peti ---------- */
var petiSheet=buatSheet("peti",
 '<h3>Peti <em>kamu</em></h3><p class="tb-sub">Hadiah voucher dan pembelian terakhir di perangkat ini. '+
 'Pembelian yang belum ter-download tetap tampil sampai kamu unduh.</p><div id="tb-peti-isi"></div>');
function voucherList(){
 var list=bacaJson("arv-mystery-vouchers",[]);
 if(!Array.isArray(list))list=[];
 var old=bacaJson("arv-mystery-voucher",null);
 if(old&&old.code&&!list.some(function(v){return v&&v.code===old.code;}))list=list.concat([old]);
 return list.filter(function(v){return v&&v.code;});
}
function renderPeti(){
 var isi=petiSheet.querySelector("#tb-peti-isi");
 var vouchers=voucherList();
 var gratis=bacaJson("arv-free-downloads",[]);if(!Array.isArray(gratis))gratis=[];
 var orders=bacaJson("arv-peti-orders",{});
 var paidIds=(orders&&typeof orders==="object")?Object.keys(orders):[];
 var html='<div class="tb-seksi">HADIAH KAMU</div>';
 if(vouchers.length){
  html+=vouchers.map(function(v){
   return '<div class="tb-kartu"><strong>Voucher '+(v.tier?esc(v.tier):"Telur Misteri")+'</strong>'+
    '<p>Kode: <span class="tb-kode">'+esc(v.code)+'</span>'+
    (v.skill_title?' · untuk '+esc(v.skill_title):"")+
    (v.expires_at?' · berlaku sampai '+esc(new Date(v.expires_at).toLocaleDateString("id-ID")):"")+
    '</p></div>';}).join("");
 }else html+='<div class="tb-kosong">Belum ada hadiah.<br>Voucher dari Telur Misteri akan muncul di sini.</div>';
 html+='<div class="tb-seksi">PEMBELIAN TERAKHIR KAMU</div>';
 var items=[];
 gratis.forEach(function(r){if(r&&r.file_id)items.push({judul:r.title||r.file_id,
  meta:"Diambil gratis"+(r.at?" · "+new Date(Number(r.at)).toLocaleDateString("id-ID"):""),
  href:BASE+"/katalog/"+encodeURIComponent(r.file_id)});});
 paidIds.forEach(function(oid){var rec=orders[oid]||{};
  if(rec.product)items.push({judul:rec.product,
   meta:rec.downloaded_at?"Sudah ter-download":"Sudah lunas · belum ter-download",
   href:BASE+"/katalog/"+encodeURIComponent(rec.product)});});
 if(items.length){
  html+=items.map(function(it){
   return '<div class="tb-kartu"><strong>'+esc(it.judul)+'</strong><p>'+esc(it.meta)+'</p>'+
    '<a class="tb-btn tb-btn-hijau" href="'+it.href+'">Download</a></div>';}).join("");
 }else html+='<div class="tb-kosong">Petimu masih kosong.<br>Skill yang baru kamu beli atau ambil gratis akan muncul di sini.</div>';
 isi.innerHTML=html;
 return vouchers.length+items.length;
}

/* ---------- Masukan ---------- */
var rating=0;
var masukanSheet=buatSheet("masukan",
 '<h3>Gimana hasil <em>video pertamamu?</em></h3>'+
 '<p class="tb-sub">Masukanmu masuk privat ke dashboard penjual.</p>'+
 '<div id="tb-fb-form"><label class="tb-label">Nilai skill-nya</label>'+
 '<div class="tb-bintang" id="tb-bintang"></div><div class="tb-rate-lbl" id="tb-rate-lbl">Ketuk bintang untuk menilai</div>'+
 '<label class="tb-label">Skill-nya</label><select class="tb-select" id="tb-fb-skill"></select>'+
 '<label class="tb-label">Masukanmu</label><textarea class="tb-area" id="tb-fb-msg" rows="3" '+
 'placeholder="Ceritakan hasil videomu, atau kendala yang kamu temui…"></textarea>'+
 '<label class="tb-label">Nama <span>(opsional, tampil kalau jadi testimoni)</span></label>'+
 '<input class="tb-input" id="tb-fb-name" type="text" autocomplete="name">'+
 '<p class="tb-err" id="tb-fb-err"></p>'+
 '<button type="button" class="tb-btn tb-btn-merah" id="tb-fb-send">Kirim Masukan</button></div>'+
 '<div id="tb-fb-thanks" hidden><div class="tb-kosong"><strong style="color:var(--tb-teks);font-size:16px">✓ Makasih masukannya!</strong><br>'+
 'Sudah masuk ke dashboard penjual. Belum tampil di toko — penjual yang memilih mana yang jadi testimoni.</div></div>');
var RATE=["","Kecewa","Kurang oke","Biasa aja","Bagus!","Mantap banget!"];
var bintangWrap=masukanSheet.querySelector("#tb-bintang");
for(var i=1;i<=5;i++){(function(n){
 var b=document.createElement("button");b.type="button";b.textContent="★";
 b.setAttribute("aria-label",n+" bintang");
 b.addEventListener("click",function(){rating=n;
  [].slice.call(bintangWrap.children).forEach(function(x,idx){x.classList.toggle("lit",idx<n);});
  masukanSheet.querySelector("#tb-rate-lbl").textContent=RATE[n];
  masukanSheet.querySelector("#tb-fb-err").classList.remove("on");});
 bintangWrap.appendChild(b);})(i);}
fetch(SB+"/rest/v1/shared_files?select=id,title&visible=eq.true&order=title.asc",
 {headers:{apikey:ANON,Authorization:"Bearer "+ANON}})
.then(function(r){return r.json();}).then(function(rows){
 var sel=masukanSheet.querySelector("#tb-fb-skill");
 if(Array.isArray(rows))sel.innerHTML=rows.map(function(s){
  return '<option value="'+esc(s.id)+'">'+esc(s.title)+"</option>";}).join("")+
  '<option value="">Skill lain</option>';
}).catch(function(){});
masukanSheet.querySelector("#tb-fb-send").addEventListener("click",function(){
 var err=masukanSheet.querySelector("#tb-fb-err");
 var msg=masukanSheet.querySelector("#tb-fb-msg").value.trim();
 function gagal(m){err.textContent=m;err.classList.add("on");}
 if(!rating)return gagal("Pilih bintangnya dulu ya.");
 if(msg.length<4)return gagal("Tulis masukannya sedikit ya.");
 var btn=this;btn.disabled=true;btn.textContent="Mengirim…";
 rpc("submit_feedback",{p_rating:rating,
  p_skill_id:masukanSheet.querySelector("#tb-fb-skill").value||null,
  p_message:msg,p_name:masukanSheet.querySelector("#tb-fb-name").value.trim(),
  p_source:"fab",p_stage:2}).then(function(res){
  btn.disabled=false;btn.textContent="Kirim Masukan";
  if(res==="ok"||res==="duplicate"){
   masukanSheet.querySelector("#tb-fb-form").hidden=true;
   masukanSheet.querySelector("#tb-fb-thanks").hidden=false;
  }else if(res==="rate_limited")gagal("Terlalu sering mengirim. Coba lagi nanti ya.");
  else gagal("Gagal mengirim. Coba lagi ya.");
 }).catch(function(){btn.disabled=false;btn.textContent="Kirim Masukan";
  gagal("Gagal mengirim. Cek koneksimu lalu coba lagi.");});
});

/* ---------- Chat pembeli (tampilan + mockup notif admin) ---------- */
var chatSheet=buatSheet("chat",
 '<h3>Chat <em>penjual</em></h3><p class="tb-sub">Tanya soal skill, pembayaran, atau download yang bermasalah.</p>'+
 '<div class="tb-chat-log" id="tb-chat-log"></div>'+
 '<label class="tb-label">Nama / kontak <span>(WA atau email, supaya bisa dibalas)</span></label>'+
 '<input class="tb-input" id="tb-chat-nama" type="text" autocomplete="name">'+
 '<label class="tb-label">Pesan</label>'+
 '<textarea class="tb-area" id="tb-chat-msg" rows="3" placeholder="Tulis pertanyaanmu…"></textarea>'+
 '<p class="tb-err" id="tb-chat-err"></p>'+
 '<button type="button" class="tb-btn tb-btn-hijau" id="tb-chat-send">Kirim Pesan</button>'+
 '<div class="tb-seksi">MOCKUP NOTIFIKASI DASHBOARD ADMIN <span class="tb-contoh-tag">· CONTOH</span></div>'+
 '<div class="tb-kartu"><strong>🔔 Pesan chat baru <span class="tb-contoh-tag">CONTOH</span></strong>'+
 '<p id="tb-admin-contoh">Belum ada pesan. Pesan pembeli akan muncul di sini dengan badge notif di dashboard admin.</p></div>');
function chatTersimpan(){var a=bacaJson("tb-chat-pesan",[]);return Array.isArray(a)?a:[];}
function renderChat(){
 var log=chatSheet.querySelector("#tb-chat-log");
 var pesan=chatTersimpan();
 log.innerHTML=pesan.length?pesan.map(function(p){
  return '<div class="tb-gelembung saya">'+esc(p.msg)+'</div>';}).join("")+
  '<div class="tb-gelembung admin">Pesanmu tersimpan di perangkat ini. Fitur kirim ke penjual sedang disiapkan.</div>'
  :'<div class="tb-gelembung admin">Halo! Ada yang bisa dibantu soal skill atau pembayaran?</div>';
 var contoh=chatSheet.querySelector("#tb-admin-contoh");
 if(pesan.length){var p=pesan[pesan.length-1];
  contoh.textContent=(p.nama||"Pembeli")+": "+p.msg;}
}
chatSheet.querySelector("#tb-chat-send").addEventListener("click",function(){
 var err=chatSheet.querySelector("#tb-chat-err");
 var nama=chatSheet.querySelector("#tb-chat-nama").value.trim();
 var msg=chatSheet.querySelector("#tb-chat-msg").value.trim();
 if(msg.length<2){err.textContent="Tulis pesannya dulu ya.";err.classList.add("on");return;}
 err.classList.remove("on");
 var pesan=chatTersimpan();pesan.push({nama:nama,msg:msg,at:Date.now()});
 try{localStorage.setItem("tb-chat-pesan",JSON.stringify(pesan));}catch(e){}
 chatSheet.querySelector("#tb-chat-msg").value="";
 renderChat();perbaruiLencana();
});

/* ---------- Bantuan cepat ---------- */
var FAQ=[
 ["Cara pakai skill-nya gimana?","Beli/unduh skill-nya, pasang di Gemini lewat menu Tugas (unggah file, kirim “install skill ini”), kirim lagu/foto + perintahnya, lalu unduh MP4-nya."],
 ["Kenapa skill tidak jalan di Gemini?","Biasanya karena diketik di menu Obrolan. Jalankan dari menu Tugas; kalau menunya tidak muncul di aplikasi, buka Gemini web di browser."],
 ["Hasil video beda dari contoh?","Hasil mengikuti bahanmu: sebutkan mulai reff pertama atau detik tertentu dan durasi yang jelas, lalu render ulang. Pastikan nama skill yang dipanggil benar."],
 ["File tidak masuk email?","Link download tampil di halaman toko sesudah pembayaran cocok, bukan lewat email. Link berlaku 10 menit dan bisa diterbitkan ulang dalam 24 jam."],
 ["Bisa dipakai dari HP?","Bisa — beli lewat QRIS, pasang di aplikasi Gemini atau Gemini web, kirim lagu, unduh MP4. Semua dari HP."]];
buatSheet("bantuan",'<h3>Bantuan <em>cepat</em></h3>'+
 '<p class="tb-sub">Jawaban cepat pertanyaan yang paling sering ditanyakan pembeli.</p>'+
 FAQ.map(function(f){
  return '<div class="tb-faq"><button type="button">'+esc(f[0])+'<span>+</span></button>'+
   '<div class="tb-jawab">'+esc(f[1])+"</div></div>";}).join("")+
 '<a class="tb-btn" href="'+BASE+'/panduan">Buka panduan lengkap</a>');
sheets.bantuan.querySelectorAll(".tb-faq button").forEach(function(b){
 b.addEventListener("click",function(){b.parentElement.classList.toggle("on");});});

/* ---------- tombol melayang ---------- */
var fabs=document.createElement("div");fabs.id="tb-fabs";
fabs.innerHTML='<button type="button" id="tb-btn-peti"><span class="tb-ikon"><svg class="ikon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8 5 0 0 1 16 0v1H4z"/><path d="M4 11v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M4 14h16"/><circle cx="12" cy="14" r="1.6"/><path d="M12 15.6V18"/></svg></span>Peti<span class="tb-lencana" id="tb-peti-badge"></span></button>';
document.body.appendChild(fabs);
var expandPanel=document.createElement("div");expandPanel.id="tb-expand";expandPanel.setAttribute("role","menu");
expandPanel.innerHTML=
 '<button type="button" id="tb-btn-masukan"><span class="tb-ikon"><svg class="ikon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.8l5-.7z"/></svg></span>Masukan</button>'+
 '<button type="button" id="tb-btn-chat"><span class="tb-ikon"><svg class="ikon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4.5 3.5V6A1 1 0 0 1 5 5z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/></svg></span>Chat<span class="tb-lencana" id="tb-chat-badge"></span></button>'+
 '<button type="button" id="tb-btn-bantuan"><span class="tb-ikon"><svg class="ikon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.4a2.3 2.3 0 1 1 3.4 2c-.7.35-1.2.8-1.2 1.7"/><path d="M12 16.6h.01"/></svg></span>Bantuan</button>';
document.body.appendChild(expandPanel);
function tutupExpand(){expandPanel.classList.remove("on");
 document.querySelectorAll(".tb-expand-btn").forEach(function(b){b.classList.remove("terbuka");b.setAttribute("aria-expanded","false");});}
document.querySelectorAll(".tb-expand-btn").forEach(function(b){
 b.addEventListener("click",function(e){e.stopPropagation();
  var bukaBaru=!expandPanel.classList.contains("on");
  tutupExpand();
  if(bukaBaru){expandPanel.classList.add("on");b.classList.add("terbuka");b.setAttribute("aria-expanded","true");}
 });});
document.addEventListener("click",function(e){if(!expandPanel.contains(e.target))tutupExpand();});
function perbaruiLencana(){
 var n=voucherList().length+
  (bacaJson("arv-free-downloads",[])||[]).length+
  Object.keys(bacaJson("arv-peti-orders",{})||{}).length;
 var b=document.getElementById("tb-peti-badge");
 b.textContent=n;b.classList.toggle("on",n>0);
 var c=document.getElementById("tb-chat-badge");
 var cn=chatTersimpan().length;c.textContent=cn;c.classList.toggle("on",cn>0);document.querySelectorAll(".tb-expand-btn").forEach(function(b){b.classList.toggle("ada-lencana",cn>0);});
}
document.getElementById("tb-btn-peti").addEventListener("click",function(){renderPeti();buka("peti");});
document.getElementById("tb-btn-masukan").addEventListener("click",function(){buka("masukan");});
document.getElementById("tb-btn-chat").addEventListener("click",function(){renderChat();buka("chat");});
document.getElementById("tb-btn-bantuan").addEventListener("click",function(){buka("bantuan");});
perbaruiLencana();
window.addEventListener("storage",perbaruiLencana);

/* ---------- beranda: Kata Pembeli, pengunjung, countdown+stok ---------- */
if(isHome){
 var main=document.querySelector("main");
 var seksi=document.createElement("section");seksi.className="tb-seksi-beranda reveal";
 seksi.innerHTML='<h2>Kata <em>pembeli</em></h2><p class="tb-agg" id="tb-agg"></p><div id="tb-testi"></div>'+
  '<p class="tb-visitor" id="tb-visitor" hidden>👁 Total pengunjung: <b></b></p>';
 if(main)main.appendChild(seksi);
 rpc("get_testimonials",{}).then(function(rows){
  if(!Array.isArray(rows)||!rows.length)return;
  var avg=rows.reduce(function(a,r){return a+(r.rating||0);},0)/rows.length;
  document.getElementById("tb-agg").innerHTML="<b>★</b> "+
   avg.toFixed(1).replace(".",",")+" dari "+rows.length+" ulasan pembeli";
  var full=rows.filter(function(r){return String(r.message||"").trim().length>=20;});
  var mini=rows.filter(function(r){return String(r.message||"").trim().length<20;});
  document.getElementById("tb-testi").innerHTML=full.concat(mini).map(function(r){
   var msg=String(r.message||"").trim();
   var stars="";for(var s=1;s<=5;s++)stars+='<span class="'+(s<=(r.rating||0)?"":"off")+'">★</span>';
   return '<article class="tb-testi"><div class="tb-stars">'+stars+"</div>"+
    (msg.length>=20?"<p>“"+esc(msg)+"”</p>":"<p>Memberi penilaian bintang untuk skill ini.</p>")+
    "<small>"+esc(r.skill_title||"Skill ARV")+
    (r.buyer_name&&r.buyer_name!=="Pembeli"?" · "+esc(r.buyer_name):"")+
    " · Pembeli terverifikasi ✓</small></article>";}).join("");
 }).catch(function(){});
 rpc("visitor_total",{}).then(function(total){
  if(typeof total!=="number"||!isFinite(total))return;
  var pill=document.getElementById("tb-visitor");
  pill.querySelector("b").textContent=total.toLocaleString("id-ID");
  pill.hidden=false;
 }).catch(function(){});
 /* countdown + stok flash sale dari endpoint live */
 function stokFlash(sel,url){
  var kartu=document.querySelector(sel);if(!kartu)return;
  var pagi=sel.indexOf("pagi")>-1;
  var qjam=new URLSearchParams(location.search).get("jam");
  var wib=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Jakarta"}));
  var jam=qjam!==null?parseFloat(qjam):wib.getHours()+wib.getMinutes()/60;
  var buka=jam>=(pagi?7:18)&&jam<(pagi?10:22);
  kartu.classList.toggle("is-on",buka);kartu.classList.toggle("is-off",!buka);
  var count=document.createElement("span");count.className="tb-count";
  var stok=document.createElement("span");stok.className="tb-stok";
  kartu.appendChild(count);kartu.appendChild(stok);
  var ivLokal=null,terakhirCount="";
  function tulisCount(label,waktu){
   var kunci=label+"|"+waktu;if(kunci===terakhirCount)return;terakhirCount=kunci;
   count.innerHTML="<small>"+label+"</small><b>"+waktu+"</b>";}
  (function(){var akhir=pagi?10:22,mulai=pagi?7:18;
   function tickLokal(){var w=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Jakarta"}));
    var jj=qjam!==null?parseFloat(qjam):w.getHours()+w.getMinutes()/60+w.getSeconds()/3600;
    var sisa=buka?(akhir-jj)*3600:((jj<mulai?mulai:mulai+24)-jj)*3600;
    sisa=Math.max(0,Math.floor(sisa));
    tulisCount(buka?"Berakhir dalam":"Dibuka lagi dalam",
     String(Math.floor(sisa/3600)).padStart(2,"0")+":"+String(Math.floor(sisa%3600/60)).padStart(2,"0")+":"+String(sisa%60).padStart(2,"0"));}
   tickLokal();if(qjam===null)ivLokal=setInterval(tickLokal,1000);})();
  var cobaStok=0;
  (function ambilStok(){
  fetch(SB+url,{headers:{apikey:ANON,Authorization:"Bearer "+ANON}})
  .then(function(r){return r.json();}).then(function(d){
   if(!d||typeof d.remaining!=="number")return;
   var pool=pagi?10:20;stok.textContent="Sisa "+Math.max(0,Math.min(d.remaining,pool))+"/"+pool;
   if(qjam===null){kartu.classList.toggle("is-on",!!d.open);kartu.classList.toggle("is-off",!d.open);}
   if(ivLokal){clearInterval(ivLokal);ivLokal=null;}
   var target=new Date(d.open?d.window_close_at:d.next_open_at).getTime();
   function tick(){
    var sisa=Math.max(0,target-Date.now());
    var j=Math.floor(sisa/3600000),m=Math.floor(sisa%3600000/60000),dt=Math.floor(sisa%60000/1000);
    tulisCount(kartu.classList.contains("is-on")?"Berakhir dalam":"Dibuka lagi dalam",
     String(j).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(dt).padStart(2,"0"));
   }
   tick();setInterval(tick,1000);
  }).catch(function(){if(++cobaStok<3)setTimeout(ambilStok,3000);});
  })();
 }
 stokFlash('.flash[href$="spesial-pagi"]',"/functions/v1/bundle-stock?product=spesial-pagi");
 stokFlash('.flash[href$="spesial-minggu"]',"/functions/v1/bundle-stock");
 /* lompat kategori dari bar halaman lain */
 try{var kat=sessionStorage.getItem("tb-kat");
  if(kat){sessionStorage.removeItem("tb-kat");
   setTimeout(function(){var sec=document.querySelector('.panel[data-cat="'+kat+'"]');
    if(sec)sec.scrollIntoView({behavior:"smooth"});},600);}}catch(e){}
}
})();
/* hook bukti tangkapan: ?tb=peti|masukan|chat|bantuan|loading */
(function(){var SB="https://ekqkzxsamvstdxmxqrsf.supabase.co";
var ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrcWt6eHNhbXZzdGR4bXhxcnNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1ODE1MTQsImV4cCI6MjExMjE1NzUxNH0.HzsRv3H9zITEWv4rgTmsqbP0rNAGncqjygnKZBD9ZDE";
var q=new URLSearchParams(location.search);var t=q.get("tb");
 if(t==="loading"){var l=document.getElementById("tb-loading");
  if(l){l.classList.remove("tb-pergi");}return;}
 if(t&&document.getElementById("tb-btn-"+t))
  setTimeout(function(){document.getElementById("tb-btn-"+t).click();},700);
/* ---------- info terjual halaman detail ---------- */
var mDetail=location.pathname.match(/\/katalog\/([^\/]+)\/?$/);
if(mDetail&&mDetail[1]!=="spesial-minggu"&&mDetail[1]!=="spesial-pagi"){
 fetch(SB+"/rest/v1/shared_files?select=title,sold_count&id=eq."+encodeURIComponent(mDetail[1]),
  {headers:{apikey:ANON,Authorization:"Bearer "+ANON}})
 .then(function(r){return r.json();})
 .then(function(rows){if(!rows||!rows.length||rows[0].sold_count==null)return;
  document.querySelectorAll(".tb-terjual").forEach(function(x){x.remove();});
  var meta=document.getElementById("dl-meta");
  var name=document.getElementById("dl-name");
  var anchor=(meta&&meta.parentNode)?meta:name;
  if(!anchor||!anchor.parentNode||!anchor.closest("#download-view"))return;
  var el=document.createElement("p");el.className="tb-terjual";
  el.textContent=Number(rows[0].sold_count).toLocaleString("id-ID")+" terjual";
  anchor.parentNode.insertBefore(el,anchor);
 }).catch(function(){});
}
})();

/* Angka bergulir halus (terjual + countdown), hormati reduced-motion. */
(function(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 function gulir(el){
  if(!el||el.dataset.tbGulirSibuk)return;
  el.dataset.tbGulirSibuk="1";
  el.classList.remove("tb-gulir");void el.offsetWidth;el.classList.add("tb-gulir");
  setTimeout(function(){delete el.dataset.tbGulirSibuk;},360);
 }
 var target=".info .terjual,.tb-terjual,.info .harga";
 var obs=new MutationObserver(function(muts){
  muts.forEach(function(m){
   var el=m.target.nodeType===1?m.target:m.target.parentElement;
   if(el&&el.closest){var t=el.closest(target);if(t)gulir(t);}
  });
 });
 function pasang(){
  document.querySelectorAll(target).forEach(function(el){
   if(el.dataset.tbGulir)return;el.dataset.tbGulir="1";
   obs.observe(el,{childList:true,characterData:true,subtree:true});
  });
 }
 pasang();
 /* elemen countdown/terjual lahir belakangan (fetch katalog): pasang ulang berkala ringan */
 var n=0,iv=setInterval(function(){pasang();if(++n>12)clearInterval(iv);},1000);
})();

/* Search pill + tombol filter + chip kategori geser (beranda, referensi bos 13:21). */
(function(){
 var cari=document.querySelector(".cari input");
 if(!cari||document.querySelector(".tb-chiprow"))return;
 var wrap=document.createElement("div");wrap.className="tb-cari-wrap";
 cari.parentNode.insertBefore(wrap,cari);wrap.appendChild(cari);
 var filter=document.createElement("button");
 filter.type="button";filter.className="tb-filter";filter.setAttribute("aria-label","Filter kategori");
 filter.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>';
 wrap.appendChild(filter);
 var kats=[["unggulan","Unggulan"],["video-lirik","Video Lirik"],["mixed-media","Mixed Media"],
  ["starter-kreator","Starter Kreator"],["iklan-produk","Iklan Produk"],["gratis","Gratis"]];
 var row=document.createElement("div");row.className="tb-chiprow";
 kats.forEach(function(k,i){
  var b=document.createElement("button");b.type="button";b.textContent=k[1];
  if(i===0)b.className="aktif";
  b.addEventListener("click",function(){
   row.querySelectorAll("button").forEach(function(x){x.classList.remove("aktif");});
   b.classList.add("aktif");
   var sec=document.querySelector('.panel[data-cat="'+k[0]+'"]');
   if(sec)sec.scrollIntoView({behavior:"smooth"});
  });
  row.appendChild(b);
 });
 wrap.parentNode.appendChild(row);
 var hero=document.querySelector(".hero"),slider=document.getElementById("hero-slider");
 var cariBox=document.querySelector(".cari");
 if(hero&&slider&&cariBox)hero.insertBefore(cariBox,slider);
 filter.addEventListener("click",function(){
  row.scrollIntoView({behavior:"smooth",block:"nearest"});
  cari.focus({preventScroll:true});
 });
})();
