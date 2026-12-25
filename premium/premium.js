var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* judul: kata naik berurutan */
(function(){
  var h=document.getElementById('title'),i=0;
  function wrap(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(part){
          if(!part)return;
          if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(' '));return}
          var w=document.createElement('span');w.className='w';
          var s=document.createElement('span');s.style.setProperty('--i',i++);s.textContent=part;
          w.appendChild(s);frag.appendChild(w);
        });
        node.replaceChild(frag,n);
      }else if(n.nodeType===1&&n.tagName==='EM'){
        var w=document.createElement('span');w.className='w';
        var s=document.createElement('span');s.style.setProperty('--i',i++);
        node.replaceChild(w,n);s.appendChild(n);w.appendChild(s);
      }else if(n.nodeType===1){wrap(n)}
    });
  }
  if(!reduced)wrap(h);
})();
/* marquee */
(function(){
  var items=['Gemini HP','Tanpa Laptop','Draft Dulu Baru Final','Prompt Siap Salin','Dibantu Sampai Jadi','1080×1920'];
  var html=items.map(function(t){return t+'<b>✦</b>'}).join('');
  document.getElementById('mq').innerHTML='<span>'+html+'</span><span>'+html+'</span>';
})();
/* reveal + garis progres langkah */
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
var steps=document.getElementById('steps'),ticking=false;
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(function(){
    ticking=false;
    var r=steps.getBoundingClientRect(),vh=innerHeight;
    var p=Math.min(1,Math.max(0,(vh*.72-r.top)/Math.max(1,r.height)));
    steps.style.setProperty('--prog',(p*100)+'%');
  });
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* tilt halus bingkai video (pointer halus saja) */
if(!reduced&&matchMedia('(pointer:fine)').matches){
  document.querySelectorAll('[data-tilt]').forEach(function(f){
    f.addEventListener('pointermove',function(e){
      var r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      f.style.transform='perspective(900px) rotateY('+(x*5)+'deg) rotateX('+(-y*5)+'deg)';
    });
    f.addEventListener('pointerleave',function(){f.style.transform=''});
    f.style.transition='transform .35s cubic-bezier(.2,.8,.2,1)';
  });
}
/* salin prompt */
document.getElementById('copy-btn').addEventListener('click',function(){
  var t=document.getElementById('prompt-text').textContent,b=this;
  function done(){b.textContent='Prompt Tersalin ✓';b.classList.add('ok');setTimeout(function(){b.textContent='Salin Prompt';b.classList.remove('ok')},2200)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,done)}
  else{var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}
});
/* faq mulus */
document.querySelectorAll('.faq details').forEach(function(d){
  var ans=d.querySelector('.ans');
  d.querySelector('summary').addEventListener('click',function(e){
    e.preventDefault();
    if(d.open){ans.style.maxHeight=ans.scrollHeight+'px';requestAnimationFrame(function(){ans.style.maxHeight='0'});setTimeout(function(){d.open=false},reduced?0:430)}
    else{d.open=true;ans.style.maxHeight='0';requestAnimationFrame(function(){ans.style.maxHeight=ans.scrollHeight+'px'});setTimeout(function(){ans.style.maxHeight='none'},reduced?0:470)}
  });
});
/* bar kategori: indikator meluncur + kartu pop berurutan */
var bar=document.getElementById('catbar'),pill=document.getElementById('pill'),cards=document.querySelectorAll('#grid .card');
function movePill(btn){pill.style.left=btn.offsetLeft+'px';pill.style.width=btn.offsetWidth+'px'}
function popCards(){
  var n=0;
  cards.forEach(function(c){
    c.classList.remove('pop');
    if(!c.classList.contains('hide')){c.style.setProperty('--i',n++);void c.offsetWidth;c.classList.add('pop')}
  });
}
bar.addEventListener('click',function(e){
  var btn=e.target.closest('button');if(!btn)return;
  bar.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===btn)});
  movePill(btn);
  var cat=btn.dataset.cat;
  cards.forEach(function(c){c.classList.toggle('hide',cat!=='semua'&&c.dataset.cat!==cat)});
  popCards();
  document.getElementById('katalog').scrollIntoView({behavior:reduced?'auto':'smooth'});
});
addEventListener('resize',function(){movePill(bar.querySelector('button.on'))});
movePill(bar.querySelector('button.on'));
setTimeout(function(){movePill(bar.querySelector('button.on'))},350);
/* Latar papercut malam DOF parallax: lapisan jauh blur bergerak paling
   lambat, dekat lebih tajam dan lebih cepat. Ringan: SVG inline, transform
   saja, rAF saat gulir, reduced-motion diam. */
(function(){
 if(document.querySelector(".tb-parallax"))return;
 var bintang="";
 for(var i=0;i<46;i++){
  var x=(i*83)%400,y=(i*47)%170,r=(i%3)*0.7+1.1;
  bintang+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#dfe7ff" opacity="'+(0.55+(i%5)*0.11)+'"/>';
 }
 function awan(warna){
  return '<svg viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">'
   +'<g fill="'+warna+'">'
   +'<ellipse cx="60" cy="58" rx="72" ry="24"/><ellipse cx="118" cy="44" rx="52" ry="26"/>'
   +'<ellipse cx="215" cy="62" rx="86" ry="22"/><ellipse cx="282" cy="46" rx="48" ry="24"/>'
   +'<ellipse cx="360" cy="60" rx="70" ry="20"/></g></svg>';
 }
 /* Jendela kota bertingkat sampai tengah layar (bos 22 Des 17:05). */
 var jendela="";
 for(var kx=0;kx<14;kx++)for(var ky=0;ky<6;ky++){
  if((kx*7+ky*3)%3===0)continue;
  jendela+='<rect x="'+(18+kx*27)+'" y="'+(42+ky*17)+'" width="4" height="3"/>';
 }
 var lap=document.createElement("div");
 lap.className="tb-parallax";lap.setAttribute("aria-hidden","true");
 lap.innerHTML=
  '<div class="lapis langit"><svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMin slice" aria-hidden="true">'
  +bintang
  /* Bulan sabit wajar: masker lingkaran segaris horizontal (simetris,
     ujung atas-bawah), ukuran sedang dan utuh di bawah header — bukan
     lingkaran penutup meleset diagonal yang terpotong tepi layar. */
  +'<defs><radialGradient id="tbHalo"><stop offset="0%" stop-color="#f7f2df" stop-opacity=".50"/><stop offset="55%" stop-color="#f7f2df" stop-opacity=".16"/><stop offset="100%" stop-color="#f7f2df" stop-opacity="0"/></radialGradient>'
  +'<mask id="tbSabit"><circle cx="268" cy="76" r="21" fill="#fff"/><circle cx="258" cy="76" r="18.5" fill="#000"/></mask></defs>'
  +'<circle cx="268" cy="76" r="44" fill="url(#tbHalo)"/><circle cx="268" cy="76" r="21" fill="#f7f2df" mask="url(#tbSabit)"/>'
  +'</svg></div>'
  +'<div class="lapis awan-jauh">'+awan("#546fae")+'</div>'
  +'<div class="lapis awan-dekat">'+awan("#7188c0")+'</div>'
  +'<div class="lapis bukit-jauh"><svg viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92 Q70 44 150 78 T400 66 V150 H0 Z" fill="#38538f"/></svg></div>'
  +'<div class="lapis kota"><svg viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150 V86 h24 V52 h20 v40 h16 V34 h24 v58 h18 V66 h22 V22 h20 v70 h16 V48 h24 v44 h18 V38 h22 v54 h16 V70 h24 V44 h20 v48 h16 V60 h22 v32 h18 V54 h22 v38 h16 V76 h22 v74 Z" fill="#1e3163"/>'
  +'<g fill="#ffd97a" opacity=".95">'+jendela+'</g></svg></div>'
  +'<div class="lapis bukit-dekat"><svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74 Q90 34 190 62 T400 52 V120 H0 Z" fill="#0b152e"/></svg></div>';
 document.body.insertBefore(lap,document.body.firstChild);
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 var lapisan=[].slice.call(lap.children);
 /* Parallax terus bergerak sepanjang halaman (bos 22 Des 17:14: berhenti
    di tengah tidak boleh; gedung boleh lewat pergi, awan/langit yang
    penting terus bergerak). Gerak dihitung dari proporsi scroll halaman
    penuh (0 di atas, 1 di bawah), jadi tidak ada titik berhenti di
    tengah. Perjalanan tiap lapisan sebanding kecepatan rasa awal
    (0,03/0,06/0,11/0,08/0,14/0,2) dikali 2800: langit 84px, awan jauh
    168px, awan dekat 308px, bukit jauh 260px, kota 540px, bukit dekat
    660px dari atas sampai bawah halaman — kota/bukit dekat memang
    turun lewat pergi, awan/langit tetap bergerak sampai bawah.
    Smoothing (lerp) dipertahankan: halus dari nol, tanpa lompat awal.
    Gerak awan horizontal persis rasa awal (CSS tbAwan) tidak diubah. */
 var perjalanan=[84,168,308,260,540,660],sekarang=0,berjalan=false;
 function target(){
  var maks=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  return Math.min(1,Math.max(0,(window.scrollY||0)/maks));
 }
 function gerak(){
  var t=target(),selisih=t-sekarang;
  sekarang+=selisih*0.14;
  if(Math.abs(selisih)<0.0005)sekarang=t;
  for(var j=0;j<lapisan.length;j++)
   lapisan[j].style.transform="translate3d(0,"+(sekarang*perjalanan[j]).toFixed(1)+"px,0)";
  if(sekarang!==t){requestAnimationFrame(gerak);}
  else berjalan=false;
 }
 function mulai(){if(!berjalan){berjalan=true;requestAnimationFrame(gerak);}}
 addEventListener("scroll",mulai,{passive:true});
 mulai();
})();
