// Őrszem a telefonos oldalakon: ha gyenge wifin valami nem tölt le, ne kelljen kézzel újratölteni.
// Sima (nem modul) script, így akkor is fut, ha a játék kódja el sem indult.
(function(){
  // a nem betöltött stíluslapot még kétszer megpróbálja
  addEventListener('error',function(e){var l=e.target;if(!l||l.tagName!=='LINK'||l.rel!=='stylesheet')return;var n=+l.dataset.ujra||0;if(n>1)return;l.dataset.ujra=n+1;setTimeout(function(){l.href=l.href.split('?')[0]+'?u'+Date.now()},1500)},true);
  // ha a játék nem indult el, egyszer magától újratölt, utána egy nagy gombot mutat
  var KULCS='orszem:'+location.pathname,tar={ad:function(){try{return sessionStorage.getItem(KULCS)}catch(e){return'1'}},be:function(v){try{v?sessionStorage.setItem(KULCS,v):sessionStorage.removeItem(KULCS)}catch(e){}}};
  var ido=Date.now(),t=setInterval(function(){
    if(window.__megy){clearInterval(t);tar.be('');return}
    if(document.hidden||Date.now()-ido<20000)return;clearInterval(t);
    if(!tar.ad()){tar.be('1');location.reload();return}
    var l=document.getElementById('lap');if(l)l.innerHTML='<p class="kozep">Nem töltött be teljesen.</p><button class="fo" onclick="location.reload()">Újratöltöm</button>'},1000);
})();
