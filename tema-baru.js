(function(){document.body.classList.add('tb');
var strip=document.createElement('div');strip.className='tb-strip';strip.textContent='Semua skill jalan di HP · Gemini gratis cukup · tanpa laptop, tanpa langganan';
var main=document.querySelector('main');if(main)main.prepend(strip);
var hero=document.getElementById('hsi-hero');
var panel=document.createElement('section');panel.className='tb-panel';panel.innerHTML='<h2>Pilih <em>kategori</em></h2><div class="tb-rail" id="tb-rail"></div>';
if(hero&&hero.after)hero.after(panel);
var labels={'semua':'Semua Skill','video-lirik':'Video Lirik','mixed-media':'Mixed Media','starter-kreator':'Starter Kreator','iklan-produk':'Iklan Produk'};
function build(){var rail=document.getElementById('tb-rail');if(!rail||rail.children.length)return;
var secs=[].slice.call(document.querySelectorAll('.cat-section'));
var cats=[{cat:'semua',count:document.querySelectorAll('#skill-grid .skill-card').length}].concat(secs.map(function(s){return{cat:s.dataset.cat,count:s.querySelectorAll('.skill-card').length,el:s}}));
if(cats.length<2)return;
cats.forEach(function(c,idx){var b=document.createElement('button');b.type='button';b.className='tb-cat'+(idx===0?' on':'');
b.innerHTML='<span>'+c.count+' skill</span><b>'+(labels[c.cat]||c.cat)+'</b><i></i>';
b.onclick=function(){rail.querySelectorAll('.tb-cat').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
var pill=document.querySelector('.pill[data-cat="'+c.cat+'"]');if(pill)pill.click();
else{secs.forEach(function(s){s.style.display=(c.cat==='semua'||s.dataset.cat===c.cat)?'':'none'});}
var target=c.el||document.getElementById('showcase');if(target)setTimeout(function(){target.scrollIntoView({behavior:'smooth'})},60);};
rail.appendChild(b);});}
var tries=0;var iv=setInterval(function(){build();if(document.getElementById('tb-rail').children.length||++tries>40)clearInterval(iv)},500);
var audio=document.querySelector('audio');if(audio){audio.pause();audio.removeAttribute('autoplay');}
})();
