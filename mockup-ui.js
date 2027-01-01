(function(){
  function pasangGlow(el){
    if(el.dataset.mkGlow)return; el.dataset.mkGlow=1; el.classList.add('mk-glow');
    var timer=null;
    function nyala(e){
      var r=el.getBoundingClientRect(), t=e.touches?e.touches[0]:e;
      if(t&&t.clientX!=null){
        el.style.setProperty('--mx',((t.clientX-r.left)/r.width*100)+'%');
        el.style.setProperty('--my',((t.clientY-r.top)/r.height*100)+'%');
      }
      el.classList.add('mk-on'); clearTimeout(timer);
    }
    function mati(){clearTimeout(timer);timer=setTimeout(function(){el.classList.remove('mk-on')},650);}
    el.addEventListener('pointerdown',nyala);
    el.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||e.buttons)nyala(e);});
    el.addEventListener('touchstart',nyala,{passive:true});
    el.addEventListener('touchmove',nyala,{passive:true});
    el.addEventListener('pointerup',mati);
    el.addEventListener('pointerleave',mati);
    el.addEventListener('touchend',mati,{passive:true});
  }
  function buatOdo(digit){
    var bungkus=document.createElement('span'); bungkus.className='mk-odo';
    digit.split('').forEach(function(ch,idx){
      if(idx>0&&(digit.length-idx)%3===0)bungkus.appendChild(document.createTextNode('.'));
      var kolom=document.createElement('span'); kolom.className='d';
      var strip=document.createElement('i');
      for(var n=0;n<=9;n++){var s=document.createElement('span');s.textContent=n;strip.appendChild(s);}
      kolom.appendChild(strip); bungkus.appendChild(kolom);
      requestAnimationFrame(function(){setTimeout(function(){strip.style.transform='translateY(-'+ch+'em)'},90*idx);});
    });
    return bungkus;
  }
  function odometer(el){
    if(el.dataset.mk)return;
    var teks=el.textContent.trim();
    var m=teks.match(/^(.*?Rp\s?)([\d.]+)(.*)$/); if(!m)return;
    var digit=m[2].replace(/\./g,''); if(digit.length<3)return;
    el.dataset.mk=1; el.setAttribute('aria-label',teks);
    el.textContent=m[1]; el.appendChild(buatOdo(digit));
    if(m[3])el.appendChild(document.createTextNode(m[3]));
  }
  var pengamat=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){odometer(e.target);pengamat.unobserve(e.target);}});
  },{threshold:.25});
  var antri=false;
  function pindai(){
    document.querySelectorAll('article,[class*="card"]').forEach(pasangGlow);
    document.querySelectorAll('a.btn-beli,a.kecil-beli,.harga,.kecil-harga s,s,del,[class*="price"]').forEach(function(el){
      if(el.dataset.mk&&!el.querySelector('.mk-odo'))delete el.dataset.mk;
      if(el.children.length===0&&/Rp\s?[\d.]+/.test(el.textContent)&&!el.dataset.mk)pengamat.observe(el);
    });
  }
  function pindaiNanti(){if(antri)return;antri=true;setTimeout(function(){antri=false;pindai();},150);}
  pindai();
  var putaran=0, iv=setInterval(function(){pindai(); if(++putaran>80)clearInterval(iv);},700);
  new MutationObserver(pindaiNanti).observe(document.body,{childList:true,subtree:true});
  // Glow terlihat saat scroll di HP: kartu di tengah layar menyala lembut
  var tengah=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){e.target.style.setProperty('--mx','50%');e.target.style.setProperty('--my','40%');e.target.classList.add('mk-on');}
      else e.target.classList.remove('mk-on');
    });
  },{rootMargin:'-38% 0px -38% 0px'});
  setInterval(function(){document.querySelectorAll('article.kecil-card').forEach(function(el){if(!el.dataset.mkTengah){el.dataset.mkTengah=1;tengah.observe(el);}});},900);
})();
