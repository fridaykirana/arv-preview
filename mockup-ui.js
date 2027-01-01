(function(){
  // Glow mengikuti sentuhan/kursor pada kartu
  function pasangGlow(el){
    if(el.dataset.mkGlow)return; el.dataset.mkGlow=1; el.classList.add('mk-glow');
    function gerak(e){
      var r=el.getBoundingClientRect(), t=e.touches?e.touches[0]:e;
      el.style.setProperty('--mx',((t.clientX-r.left)/r.width*100)+'%');
      el.style.setProperty('--my',((t.clientY-r.top)/r.height*100)+'%');
      el.classList.add('mk-on');
    }
    el.addEventListener('pointermove',gerak);
    el.addEventListener('touchmove',gerak,{passive:true});
    el.addEventListener('pointerleave',function(){el.classList.remove('mk-on')});
    el.addEventListener('touchend',function(){setTimeout(function(){el.classList.remove('mk-on')},350)});
  }
  // Odometer: digit harga bergulir saat elemen masuk layar.
  // Hanya elemen yang isinya persis satu harga, supaya teks lain tidak rusak.
  function odometer(el){
    if(el.dataset.mk)return;
    var teks=el.textContent.trim();
    var m=teks.match(/^Rp\s?([\d.]+)$/); if(!m)return;
    var digit=m[1].replace(/\./g,''); if(digit.length<3)return;
    el.dataset.mk=1;
    var bungkus=document.createElement('span');
    bungkus.className='mk-odo';
    bungkus.setAttribute('aria-label',teks);
    digit.split('').forEach(function(ch,idx){
      if(idx>0&&(digit.length-idx)%3===0)bungkus.appendChild(document.createTextNode('.'));
      var kolom=document.createElement('span'); kolom.className='d';
      var strip=document.createElement('i');
      for(var n=0;n<=9;n++){var s=document.createElement('span');s.textContent=n;strip.appendChild(s);}
      kolom.appendChild(strip); bungkus.appendChild(kolom);
      requestAnimationFrame(function(){setTimeout(function(){strip.style.transform='translateY(-'+ch+'em)'},60*idx);});
    });
    el.textContent='Rp'; el.appendChild(bungkus);
  }
  var pengamat=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){odometer(e.target);pengamat.unobserve(e.target);}});
  },{threshold:.4});
  function pindai(){
    document.querySelectorAll('[class*="card"],article').forEach(pasangGlow);
    document.querySelectorAll('s,del,button,[class*="price"],[class*="harga"],strong,span').forEach(function(el){
      if(el.children.length===0&&/^Rp\s?[\d.]+$/.test(el.textContent.trim())&&!el.dataset.mk)pengamat.observe(el);
    });
  }
  pindai();
  var putaran=0, iv=setInterval(function(){pindai(); if(++putaran>14)clearInterval(iv);},700);
})();
