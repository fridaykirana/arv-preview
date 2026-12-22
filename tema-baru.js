(function(){
document.body.classList.add('tb');
var strip=document.createElement('div');strip.className='tb-strip';
strip.textContent='Semua skill jalan di HP · Gemini gratis cukup · tanpa laptop, tanpa langganan';
var main=document.querySelector('main');if(main&&!document.querySelector('.tb-strip'))main.prepend(strip);
var audio=document.querySelector('audio');if(audio){audio.pause();audio.removeAttribute('autoplay');}
function killRail(){var r=document.getElementById('sb-typo');if(r)r.remove();}
killRail();setInterval(killRail,1000);
/* Hero: label selalu sinkron kartu aktif */
function syncHero(){
  var act=document.querySelector('.hsi-card.is-active');if(!act)return;
  var nm=act.querySelector('.hsi-cardname');
  var nameEl=document.getElementById('hsi-name');
  if(nm&&nameEl&&nameEl.textContent!==nm.textContent)nameEl.textContent=nm.textContent;
}
setInterval(syncHero,300);
/* Panel slider per kategori */
var built=false;
function buildPanels(){
  if(built)return true;
  var secs=[].slice.call(document.querySelectorAll('.cat-section'));
  if(!secs.length)return false;
  built=true;
  secs.forEach(function(sec){
    var grid=sec.querySelector('.cat-grid');if(!grid)return;
    var cards=[].slice.call(grid.querySelectorAll('.skill-card'));
    var head=sec.querySelector('.cat-head');
    if(head&&!head.querySelector('.tb-nav')){
      var nav=document.createElement('div');nav.className='tb-nav';
      nav.innerHTML='<button type="button" aria-label="Geser kiri">‹</button><button type="button" aria-label="Geser kanan">›</button>';
      head.appendChild(nav);
      var step=function(){var c=cards[0];return c?c.offsetWidth+14:300;};
      nav.children[0].onclick=function(){grid.scrollBy({left:-step(),behavior:'smooth'});};
      nav.children[1].onclick=function(){grid.scrollBy({left:step(),behavior:'smooth'});};
    }
    if(!sec.querySelector('.tb-dots')){
      var dots=document.createElement('div');dots.className='tb-dots';
      cards.forEach(function(_,i){var d=document.createElement('i');if(i===0)d.className='on';dots.appendChild(d);});
      sec.appendChild(dots);
      var tick=false;
      grid.addEventListener('scroll',function(){
        if(tick)return;tick=true;
        requestAnimationFrame(function(){
          tick=false;
          var c=cards[0];if(!c)return;
          var idx=Math.round(grid.scrollLeft/(c.offsetWidth+14));
          idx=Math.max(0,Math.min(cards.length-1,idx));
          [].slice.call(dots.children).forEach(function(d,i){d.classList.toggle('on',i===idx);});
        });
      },{passive:true});
    }
  });
  /* Panel Gratis: klon kartu gratis, klik meneruskan ke kartu asli */
  var grid0=document.getElementById('skill-grid');
  var free=[].slice.call(document.querySelectorAll('.cat-grid .skill-card')).filter(function(c){
    return /gratis/i.test(c.textContent)&&!/Rp[1-9]/.test((c.querySelector('[class*="price"]')||{}).textContent||'');
  });
  if(grid0&&free.length&&!document.getElementById('cat-gratis')){
    var sec=document.createElement('div');sec.className='cat-section';sec.id='cat-gratis';sec.dataset.cat='gratis';
    sec.innerHTML='<div class="cat-head"><h3>Gratis</h3><span class="cat-count">'+free.length+' skill</span></div>';
    var g=document.createElement('div');g.className='cat-grid';
    free.forEach(function(c){
      var cl=c.cloneNode(true);cl.removeAttribute('id');
      cl.addEventListener('click',function(){c.click();});
      g.appendChild(cl);
    });
    sec.appendChild(g);grid0.appendChild(sec);
    built=false;buildPanels();
  }
  return true;
}
var tries=0;var iv=setInterval(function(){if(buildPanels()||++tries>60)clearInterval(iv);},500);
})();
