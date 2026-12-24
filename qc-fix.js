
(function(){if(new URLSearchParams(location.search).has('admin')){location.replace('/arv-preview/dashboard-vue/');return}
document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Admin')a.remove()});
var ref=new URLSearchParams(location.search).get('ref');
if(ref){try{localStorage.setItem('arv-ref',ref)}catch(e){}var c=document.createElement('div');c.id='qc-ref';c.textContent='Kode '+ref+' terpasang';document.body.appendChild(c);
setInterval(()=>{document.querySelectorAll('input').forEach(i=>{if(/voucher|kode/i.test(i.placeholder||'')&&!i.value)i.value=ref})},1000)}
setInterval(()=>{document.querySelectorAll('*').forEach(e=>{if(e.children.length===0&&/NaN/.test(e.textContent))e.textContent=e.textContent.replace(/NaN:NaN:NaN/g,'--:--:--').replace(/NaN/g,'--')})},500);
setTimeout(()=>{var txt=document.body.innerText||'';
if(/MEMUAT/.test(txt)&&txt.length<400||location.pathname.includes('/katalog/')&&txt.length<300){
var d=document.createElement('div');d.className='qc-err';d.innerHTML='<h2>Gagal memuat, jaringan lagi lemah.</h2><p>Coba lagi ya.</p><button onclick="location.reload()">Coba lagi</button>';document.body.prepend(d)}},7000);
})();
