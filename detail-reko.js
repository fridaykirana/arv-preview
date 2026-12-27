/* Detail: lipat deskripsi + rekomendasi sekategori "Mungkin kamu juga suka".
   Preview 27 Des 2026 (mockup bos). Kategori dari kolom category shared_files:
   video-lirik, mixed-media, starter-kreator (animasi/story), iklan-produk.
   Rekomendasi: sekategori dulu (terlaris), sisanya diisi populer lain. */
(function () {
  "use strict";
  var m = location.pathname.match(/\/(?:katalog|en\/catalog)\/([^/]+)\/?$/);
  if (!m) return;
  var slug = decodeURIComponent(m[1]);
  var EN = location.pathname.indexOf("/en/catalog/") !== -1;
  var BASE = location.pathname.indexOf("/arv-preview/") === 0 ? "/arv-preview" : "";
  var SB = "https://ekqkzxsamvstdxmxqrsf.supabase.co";
  var KEY = "";
  var PRICE_USD = {3000:0.5,4600:0.75,5500:1,6500:1.25,7000:1.25,8500:1.5,8600:1.5,9700:1.75,9800:1.75,11600:2,12600:2,14600:2.5,38600:6};
  var T = EN
    ? {more:"...see more", close:"Close", title:'You might also <em>like</em>', swipe:"Swipe to see more skills →",
       free:"FREE", freeFirst:function(r,l){return "FREE FIRST 10 · "+r+"/"+l+" left";}, limited:"LIMITED"}
    : {more:"...lihat selengkapnya", close:"Tutup", title:'Mungkin kamu juga <em>suka</em>', swipe:"Geser buat lihat skill lain →",
       free:"GRATIS", freeFirst:function(r,l){return "GRATIS 10 PERTAMA · Sisa "+r+"/"+l;}, limited:"LIMITED"};

  var css = document.createElement("style");
  css.textContent =
    "#dl-desc.reko-lipat{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}" +
    ".reko-tombol{margin-top:8px;background:none;border:none;font-family:inherit;cursor:pointer;color:#ffd23f;font-weight:900;font-size:15px;padding:6px 2px;display:inline-flex;align-items:center;gap:6px}" +
    "html[data-tema='siang'] .reko-tombol{color:#b97d00}" +
    ".reko-tombol .panah{transition:transform .25s;display:inline-block}" +
    ".reko-tombol[aria-expanded='true'] .panah{transform:rotate(180deg)}" +
    "#dl-points.reko-sembunyi{display:none!important}" +
    ".reko{margin-top:26px;width:100%;max-width:calc(100vw - 36px);overflow:hidden}" +
    ".reko h2{font-size:20px!important;font-weight:900;letter-spacing:-.3px;margin:0;text-align:left!important;text-transform:none!important;line-height:1.2}" +
    ".reko h2 em{color:var(--tb-merah,#b51b32);font-style:normal}" +
    ".reko-deret{display:flex;gap:12px;overflow-x:auto;max-width:100%;box-sizing:border-box;padding:14px 2px 8px;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
    ".reko-deret::-webkit-scrollbar{display:none}" +
    ".reko-kartu{flex:0 0 148px;scroll-snap-align:start;border:2.5px solid var(--tb-teks,#f5f5f6);border-radius:16px;overflow:hidden;background:var(--tb-panel,#22335c);box-shadow:4px 4px 0 rgba(0,0,0,.4);text-decoration:none;color:var(--tb-teks,#f5f5f6);display:block}" +
    ".reko-kartu img{width:100%;aspect-ratio:3/3.4;object-fit:cover;display:block;background:#13233a}" +
    ".reko-kb{padding:9px 11px 12px}" +
    ".reko-nama{font-weight:900;font-size:14px;line-height:1.25;min-height:35px}" +
    ".reko-harga{font-weight:900;font-size:14px;white-space:nowrap;margin-top:5px;color:#ffd23f}" +
    "html[data-tema='siang'] .reko-harga{color:#b97d00}" +
    ".reko-coret{color:var(--tb-redup,#a7b0c4);font-size:11px;text-decoration:line-through;font-weight:700;margin-left:5px}" +
    ".reko-tag{display:inline-block;margin-top:6px;background:rgba(127,127,127,.18);color:var(--tb-redup,#a7b0c4);font-size:10.5px;font-weight:900;letter-spacing:.6px;padding:2.5px 8px;border-radius:99px}" +
    ".reko-geser{color:var(--tb-redup,#a7b0c4);font-size:12px;font-weight:700}" +
    "#beli-bar{bottom:calc(86px + env(safe-area-inset-bottom,0px))!important}" +
    /* ikon mata: sisa blur CSS lama tidak pernah direset tema baru, posisi
       fixed top:58px lebih turun dari baris logo — reset + sejajarkan logo */
    ".visitor-pill{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:transparent!important;border:0!important;box-shadow:none!important;top:calc(17px + env(safe-area-inset-top,0px))!important}";
  document.head.appendChild(css);

  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function rp(n){return "Rp"+Number(n||0).toLocaleString("id-ID");}
  function usd(n){var v=PRICE_USD[Number(n)];return v==null?"$"+(Number(n)/5800).toFixed(2).replace(/0+$/,"").replace(/\.$/,""):"$"+v;}
  function poster(p){
    if(!p) return "";
    var u=String(p).replace(/^https?:\/\/(arvsupply\.vercel\.app|arv\.web\.id|arv-supply\.pages\.dev)(?=\/|$)/i,"");
    if(/\.gif(?=[?#]|$)/i.test(u)) u=u.replace(/\.gif(?=[?#]|$)/i,"-poster.jpg");
    if(u.charAt(0)==="/"&&BASE&&u.indexOf(BASE+"/")!==0) u=BASE+u;
    return u;
  }

  /* --- lipat deskripsi --- */
  var desc=document.getElementById("dl-desc");
  var points=document.getElementById("dl-points");
  if(!desc) return;
  var tombol=null, section=null;
  function pasangLipat(){
    if(tombol) return true;
    var teks=(desc.textContent||"").trim();
    if(teks.length<40) return false;
    desc.classList.add("reko-lipat");
    var lh=parseFloat(getComputedStyle(desc).lineHeight)||24;
    if(desc.scrollHeight<=lh*3.4){ desc.classList.remove("reko-lipat"); return true; }
    if(points) points.classList.add("reko-sembunyi");
    tombol=document.createElement("button");
    tombol.type="button"; tombol.className="reko-tombol"; tombol.id="reko-expand";
    tombol.setAttribute("aria-expanded","false");
    tombol.innerHTML="<span>"+esc(T.more)+"</span><span class='panah'>▾</span>";
    desc.insertAdjacentElement("afterend",tombol);
    tombol.addEventListener("click",function(){
      var buka=desc.classList.toggle("reko-lipat")===false;
      if(points) points.classList.toggle("reko-sembunyi",!buka);
      tombol.setAttribute("aria-expanded",buka?"true":"false");
      tombol.querySelector("span").textContent=buka?T.close:T.more;
      if(!buka) desc.scrollIntoView({behavior:"smooth",block:"start"});
    });
    if(section) (points||tombol).insertAdjacentElement("afterend",section);
    return true;
  }
  var coba=0;
  var iv=setInterval(function(){ coba++; if(pasangLipat()||coba>60) clearInterval(iv); },250);
  new MutationObserver(function(){ if(pasangLipat()) clearInterval(iv); })
    .observe(desc,{childList:true,characterData:true,subtree:true});

  /* --- rekomendasi sekategori --- */
  function kartu(r,fq){
    var href=BASE+(EN?"/en/catalog/":"/katalog/")+encodeURIComponent(r.id)+"/";
    var harga,tag="";
    if(r.id==="keyglow-lirik-media"&&fq&&fq.remaining>0){
      harga=EN?"$0":rp(0); tag=T.freeFirst(fq.remaining,fq.limit||10);
    }else if(!r.is_paid||!r.price){
      harga=T.free;
    }else{
      harga=EN?usd(r.price):rp(r.price);
      if(r.stock_limit>0) tag=T.limited+" "+r.stock_limit;
    }
    var coret=r.strike_price&&r.is_paid&&!EN?"<span class='reko-coret'>"+rp(r.strike_price)+"</span>":"";
    return "<a class='reko-kartu' href='"+esc(href)+"'>" +
      (poster(r.preview_path)?"<img src='"+esc(poster(r.preview_path))+"' alt='Preview "+esc(r.title||"")+"' loading='lazy' decoding='async'>":"") +
      "<div class='reko-kb'><div class='reko-nama'>"+esc(r.title||r.id)+"</div>" +
      "<div class='reko-harga'>"+esc(harga)+coret+"</div>" +
      (tag?"<span class='reko-tag'>"+esc(tag)+"</span>":"")+"</div></a>";
  }
  function render(rows,fq){
    var kini=null;
    rows.forEach(function(r){ if(r.id===slug) kini=r; });
    var kat=kini?(kini.category||"video-lirik"):null;
    var lain=rows.filter(function(r){return r.id!==slug;});
    var sekat=kat?lain.filter(function(r){return (r.category||"video-lirik")===kat;}):[];
    var sisa=lain.filter(function(r){return sekat.indexOf(r)===-1;});
    var pilih=sekat.slice(0,8);
    if(pilih.length<5) pilih=pilih.concat(sisa.slice(0,5-pilih.length));
    if(!pilih.length) return;
    section=document.createElement("section");
    section.className="reko"; section.id="reko-section";
    section.innerHTML="<h2>"+T.title+"</h2><div class='reko-deret'>"+
      pilih.map(function(r){return kartu(r,fq);}).join("")+
      "</div><div class='reko-geser'>"+esc(T.swipe)+"</div>";
    (points||tombol||desc).insertAdjacentElement("afterend",section);
  }
  /* anon key publik yang sama dengan app.js — ambil dari sana bila tersedia */
  function ambilKey(){
    var s=document.querySelector("script[src*='app.js']");
    return fetch(s?s.src:BASE+"/app.js").then(function(r){return r.text();})
      .then(function(t){var mm=t.match(/SUPABASE_ANON_KEY="([^"]+)"/);return mm?mm[1]:KEY;})
      .catch(function(){return KEY;});
  }
  ambilKey().then(function(key){
    var h={apikey:key,Authorization:"Bearer "+key};
    var q=SB+"/rest/v1/shared_files?select=id,title,category,price,strike_price,is_paid,sold_count,stock_limit,preview_path&visible=eq.true&order=sold_count.desc&order=created_at.desc";
    return Promise.all([
      fetch(q,{headers:h}).then(function(r){return r.json();}),
      fetch(SB+"/functions/v1/free-quota-stock?product=keyglow-lirik-media")
        .then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
    ]);
  }).then(function(res){
    if(Array.isArray(res[0])) render(res[0],res[1]);
  }).catch(function(){});
})();
