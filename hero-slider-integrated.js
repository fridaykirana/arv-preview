/* Hero slider terintegrasi — revisi 21 Des 2026 */
(function(){
"use strict";
var BASE="/arv-preview";
var DATA=[
 {id:"spesial-minggu",name:"Bundle Flash Sale",price:"Rp9.800",strike:"Rp22.500",beli:"Beli — Rp9.800",flash:true},
 {id:"lirik-coding",name:"Lirik Coding",price:"Rp3.000",strike:"",beli:"Beli — Rp3.000"},
 {id:"stickman-25d-story",name:"Stickman 2,5D Story",price:"Rp12.600",strike:"Rp84.000",beli:"Beli — Rp12.600"},
 {id:"lirik-coding-jj",name:"Lirik Coding JJ",price:"GRATIS",strike:"",beli:"Ambil Gratis",free:true},
 {id:"3d-blocky-story",name:"3D Blocky Story",price:"Rp14.600",strike:"Rp84.000",beli:"Beli — Rp14.600"}
];
var cards=[].slice.call(document.querySelectorAll(".hsi-card"));
var dotsWrap=document.getElementById("hsi-dots");
var cur=2, timer=null, pauseUntil=0;
function posClass(i){
 var d=(i-cur+cards.length)%cards.length;
 if(d===0)return"is-active"; if(d===1)return"pos-r1"; if(d===2)return"pos-r2";
 if(d===cards.length-1)return"pos-l1"; return"pos-l2";
}
function render(){
 cards.forEach(function(c,i){c.className="hsi-card "+posClass(i);});
 var d=DATA[cur];
 document.getElementById("hsi-name").textContent=d.name;
 document.getElementById("hsi-price").textContent=d.price;
 var st=document.getElementById("hsi-strike"); st.textContent=d.strike||""; st.style.display=d.strike?"":"none";
 document.getElementById("hsi-beli").textContent=d.beli;
 document.getElementById("hsi-flashline").hidden=!d.flash;
 if(dotsWrap){[].slice.call(dotsWrap.children).forEach(function(dot,i){dot.classList.toggle("is-on",i===cur);});}
}
function go(i){cur=(i+cards.length)%cards.length;render();}
function poke(ms){pauseUntil=Date.now()+ms;}
if(cards.length){
 DATA.forEach(function(_,i){var b=document.createElement("button");b.className="hsi-dot";b.type="button";b.setAttribute("aria-label","Produk "+(i+1));b.addEventListener("click",function(){go(i);poke(9000);});dotsWrap.appendChild(b);});
 document.getElementById("hsi-next").addEventListener("click",function(){go(cur+1);poke(9000);});
 document.getElementById("hsi-prev").addEventListener("click",function(){go(cur-1);poke(9000);});
 cards.forEach(function(c,i){c.addEventListener("click",function(){if(i===cur){location.href=BASE+"/arv-preview/katalog/"+DATA[i].id;}else{go(i);poke(9000);}});});
 document.getElementById("hsi-detail").addEventListener("click",function(){location.href=BASE+"/arv-preview/katalog/"+DATA[cur].id;});
 document.getElementById("hsi-beli").addEventListener("click",function(){
   if(DATA[cur].free){location.href=BASE+"/arv-preview/katalog/"+DATA[cur].id;return;}
   try{sessionStorage.setItem("arv-slider-beli",DATA[cur].id);}catch(e){}
   location.href=BASE+"/arv-preview/katalog/"+DATA[cur].id;
 });
 var stage=document.getElementById("hsi-stage"),sx=null;
 stage.addEventListener("touchstart",function(e){sx=e.touches[0].clientX;poke(9000);},{passive:true});
 stage.addEventListener("touchend",function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>36)go(cur+(dx<0?1:-1));sx=null;},{passive:true});
 window.addEventListener("scroll",function(){poke(5000);if(window.scrollY>420)pauseUntil=Date.now()+60000;},{passive:true});
 timer=setInterval(function(){if(Date.now()>=pauseUntil&&!document.body.classList.contains("hsi-slider-off"))go(cur+1);},4000);
 render();
}
/* beli flag: di halaman detail, lanjutkan ke tombol Beli asli */
try{
 var flag=sessionStorage.getItem("arv-slider-beli");
 if(flag){
   sessionStorage.removeItem("arv-slider-beli");
   var tries=0,iv=setInterval(function(){
     var b=document.getElementById("btn-beli");
     if(b&&b.offsetParent!==null){clearInterval(iv);b.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){b.click();},450);}
     if(++tries>40)clearInterval(iv);
   },250);
 }
}catch(e){}
/* saklar preview */
var pvSlider=document.getElementById("hsi-pv-slider");
if(pvSlider){pvSlider.addEventListener("click",function(){
 var off=document.body.classList.toggle("hsi-slider-off");
 pvSlider.textContent="Slider: "+(off?"Mati":"Hidup");pvSlider.classList.toggle("is-on",!off);
});}
var pvCb=document.getElementById("hsi-pv-carabeli");
if(pvCb){pvCb.addEventListener("click",function(){
 var off=document.body.classList.toggle("hsi-carabeli-off");
 pvCb.textContent="Cara beli: "+(off?"Mati":"Hidup");pvCb.classList.toggle("is-on",!off);
});}
/* Flash: Asli / Simulasi aktif / Simulasi terkunci */
var flashMode=0, simEnd=Date.now()+3*3600*1000+59*60*1000;
var pvFlash=document.getElementById("hsi-pv-flash");
function fmt(ms){if(ms<0)ms=0;var s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;function p(n){return(n<10?"0":"")+n;}return p(h)+":"+p(m)+":"+p(x);}
function nextWindow(h){var n=new Date(),t=new Date(n);t.setHours(h,0,0,0);if(t<=n)t.setDate(t.getDate()+1);return t-n;}
function setT(el,v){if(el&&el.textContent!==v)el.textContent=v;}
function applyFlash(){
 var caps=[{el:document.getElementById("fs-home-capsule"),st:document.getElementById("fs-home-status"),ct:document.getElementById("fs-home-count"),sk:document.getElementById("fs-home-stock"),open:"18:00",stock:"Sisa 20/20"},
           {el:document.getElementById("fs-pagi-capsule"),st:document.getElementById("fs-pagi-status"),ct:document.getElementById("fs-pagi-count"),sk:document.getElementById("fs-pagi-stock"),open:"06:00",stock:"Sisa 8/10"}];
 if(flashMode===1){caps.forEach(function(c){if(!c.el)return;c.el.classList.add("is-open");c.el.classList.remove("is-locked");setT(c.st,"Berakhir dalam");setT(c.ct,fmt(simEnd-Date.now()));setT(c.sk,c.stock);});}
 else if(flashMode===2){caps.forEach(function(c){if(!c.el)return;c.el.classList.remove("is-open");c.el.classList.add("is-locked");setT(c.st,"Dibuka lagi jam "+c.open);setT(c.ct,fmt(nextWindow(parseInt(c.open))));setT(c.sk,c.stock);});}
 /* cerminkan kapsul malam ke kartu slider */
 var mc=document.getElementById("fs-home-count"),ms=document.getElementById("fs-home-status"),mk=document.getElementById("fs-home-stock");
 if(mc)setT(document.getElementById("hsi-flash-count"),mc.textContent);
 if(ms)setT(document.getElementById("hsi-flash-status"),ms.textContent);
 if(mk)setT(document.getElementById("hsi-flash-stock"),mk.textContent);
}
if(pvFlash){pvFlash.addEventListener("click",function(){
 flashMode=(flashMode+1)%3; simEnd=Date.now()+3*3600*1000+59*60*1000;
 pvFlash.textContent="Flash: "+(["Asli","Simulasi aktif","Simulasi terkunci"][flashMode]);
 pvFlash.classList.toggle("is-on",flashMode!==0); applyFlash();
});}
setInterval(applyFlash,500); applyFlash();
/* jaga teks simulasi dari timpaan app.js */
["fs-home-count","fs-home-status","fs-home-stock","fs-pagi-count","fs-pagi-status","fs-pagi-stock"].forEach(function(id){
 var el=document.getElementById(id); if(!el)return;
 new MutationObserver(function(){ if(flashMode!==0) applyFlash(); }).observe(el,{childList:true,characterData:true,subtree:true});
});
/* Cara beli follow-path */
var cb=document.getElementById("hsi-carabeli");
if(cb){
 var path=document.getElementById("hsi-cb-line"),bolt=document.getElementById("hsi-cb-bolt"),steps=[].slice.call(cb.querySelectorAll(".hsi-cb-step"));
 var len=path.getTotalLength();
 function upd(){
   var r=cb.getBoundingClientRect(),vh=window.innerHeight;
   var p=Math.min(1,Math.max(0,(vh*0.85-r.top)/(r.height+vh*0.3)));
   var pt=path.getPointAtLength(len*p); bolt.setAttribute("cx",pt.x); bolt.setAttribute("cy",pt.y);
   steps.forEach(function(s,i){s.classList.toggle("is-lit",p>=i/steps.length);});
 }
 window.addEventListener("scroll",upd,{passive:true}); upd();
}
})();
