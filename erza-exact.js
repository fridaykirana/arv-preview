/* ERZA EXACT v60 */
(function(){"use strict";
try{if(localStorage.getItem("arv-erza60")!=="1"){localStorage.setItem("arv-erza60","1");localStorage.setItem("arv-tema","malam");document.documentElement.classList.remove("tema-siang");}}catch(e){}
function siap(){
 var h=document.querySelector(".hero h1");
 if(h)h.innerHTML='Skill AI siap pakai,<br>buat bahan<br><em>kreasimu.</em>';
 var hero=document.querySelector(".hero");
 if(hero&&!document.querySelector(".ez-stats")){
  var d=document.createElement("div");
  d.innerHTML='<div class="ez-stats"><div><b>22</b><small>SKILL</small></div><div><b>Rp3rb</b><small>MULAI DARI</small></div><div><b>QRIS</b><small>LANGSUNG DOWNLOAD</small></div></div>'
  +'<div class="ez-sec"><h2>Terlaris</h2><a href="#katalog" data-ke-tab="katalog">Semua skill →</a></div>'
  +'<a class="ez-card" href="katalog/lirik-coding-v2"><div class="ez-poster"><code>const lagu = "teh hijau"<br>play(<b>liriknya jalan sendiri</b>)<br>// dari HP, tanpa ribet</code><div class="ez-play">▶</div></div><div class="ez-cbody"><h3>Lirik Coding v2</h3><div class="ez-meta">Video lirik · sudah dites sendiri</div><div class="ez-prow"><div class="ez-price"><s>Rp55.000</s>Rp5.500</div><div class="ez-buy">Beli</div></div></div></a>'
  +'<div class="ez-rows">'
  +'<a class="ez-row" href="katalog/phone-ui-lyric-video"><div><h4>Phone UI Lyric Video</h4><small>Video lirik</small></div><div class="p">Rp7.000</div></a>'
  +'<a class="ez-row" href="katalog/3d-social-lirik"><div><h4>3D Social Lirik</h4><small>Video lirik</small></div><div class="p">Rp7.000</div></a>'
  +'<a class="ez-row" href="katalog/spesial-natal"><div><h4>Bundle Spesial Natal</h4><small>6 skill · dibuka 00.00</small></div><div class="p">Rp14.700</div></a></div>';
  hero.appendChild(d);
  d.querySelectorAll("[data-ke-tab]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();window.ARVTampilLayar&&ARVTampilLayar("katalog")})});
 }
 var kj=document.querySelector("#layar-katalog .layar-judul");if(kj)kj.textContent="Katalog";
 var ks=document.querySelector("#layar-katalog .layar-sub");if(ks)ks.textContent="22 skill & tools siap pakai dari HP.";
 var vj=document.querySelector("#layar-peti .layar-judul");if(vj)vj.textContent="Vault";
 var vs=document.querySelector("#layar-peti .layar-sub");if(vs)vs.textContent="Skill yang sudah kamu beli, tersimpan di sini sampai kamu unduh.";
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",siap);else siap();
})();
