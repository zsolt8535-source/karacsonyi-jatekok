// Messengerből, Facebookból, Instagramból a játék a telefon rendes böngészőjében nyíljon meg. Máshol nem csinál semmit.
// Egy gomb, más választás nincs. Ha a gomb nem tud átvinni (az alkalmazás nem engedi), csak akkor jelenik meg a kiút.
(function(){
  var u=navigator.userAgent,android=/Android/i.test(u);
  if((!android&&!/iPhone|iPad|iPod/i.test(u))||!/FBAN|FBAV|FB_IAB|Orca|Messenger|Instagram/i.test(u))return;
  // Android: böngészőt nem nevezünk meg, így az alapértelmezett nyílik. A cím végi #kód is megmarad (az utolsó „#Intent;” előtti rész a cím).
  // iPhone: weboldalról csak a Safari hívható (x-safari-), az alapértelmezett böngészőre nincs mód.
  var cel=!android?'x-safari-'+location.href:'intent://'+location.host+location.pathname+location.search+location.hash+'#Intent;scheme='+location.protocol.slice(0,-1)+';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url='+encodeURIComponent(location.href)+';end';
  function uj(n,t,s){var e=document.createElement(n);if(t)e.textContent=t;e.style.cssText=s;return e}
  var d=uj('div','','position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;background:#0d1b45;color:#fff7e6;text-align:center;overflow:auto;font:700 18px/1.35 system-ui,sans-serif');
  d.id='bongeszobe';
  var a=uj('a','Megnyitás böngészőben','display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;max-width:340px;min-height:64px;padding:8px 16px;background:#d7354a;color:#fff;border-radius:999px;font-size:21px;font-weight:800;text-decoration:none');
  a.href=cel;
  var kep=uj('img','','display:block;flex:none;width:100%;max-width:340px;max-height:42vh;object-fit:cover;border-radius:18px');kep.decoding='sync';kep.src='videok/nyitokep.jpg';kep.alt='';
  d.appendChild(kep);d.appendChild(uj('p','Karácsonyi Családi Kupa','margin:0;font-size:24px;font-weight:900'));
  d.appendChild(a);
  var idozito;a.addEventListener('click',function(){if(idozito)return;idozito=setTimeout(function(){
    d.appendChild(uj('p','Nem nyílt meg? Koppints fent a ⋯ jelre, és nyisd meg böngészőben.','margin:0;font-size:15px;font-weight:600;max-width:340px'));
    var x=uj('button','Folytatom itt','min-height:44px;padding:4px 20px;background:none;border:0;color:#fff7e6;font:600 16px system-ui,sans-serif;text-decoration:underline');
    x.type='button';x.onclick=function(){d.remove()};d.appendChild(x)},2000)});
  document.body.appendChild(d);
  try{if(sessionStorage.getItem('bongeszobe'))return;sessionStorage.setItem('bongeszobe','1')}catch(e){return}
  location.href=cel;
})();
