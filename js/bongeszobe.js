// Messengerből, Facebookból, Instagramból (Androidon) a játék a rendes böngészőben nyíljon meg. Máshol nem csinál semmit.
// Egyszer magától megpróbálja; ha az alkalmazás nem engedi, a tetején lévő gomb koppintásra átviszi.
(function(){
  var u=navigator.userAgent;
  if(!/Android/i.test(u)||!/FBAN|FBAV|FB_IAB|Orca|Messenger|Instagram/i.test(u))return;
  // a cím végi #kód is megmarad: az Android az utolsó „#Intent;” előtti részt tekinti címnek
  var cel='intent://'+location.host+location.pathname+location.search+location.hash+'#Intent;scheme='+location.protocol.slice(0,-1)+';package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.href)+';end';
  var d=document.createElement('div');d.id='bongeszobe';
  d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;display:flex;gap:8px;padding:8px;background:#fff7e6;border-radius:16px;box-shadow:0 6px 24px #0008;font:700 16px system-ui,sans-serif';
  var a=document.createElement('a');a.href=cel;a.textContent='Megnyitás a böngészőben';
  a.style.cssText='flex:1;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 8px;background:#d7354a;color:#fff;border-radius:12px;text-decoration:none;text-align:center';
  var x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Bezárás');
  x.style.cssText='flex:none;width:48px;min-height:48px;margin:0;padding:0;border:0;border-radius:12px;background:#e4dccb;color:#0d1b45;font:700 18px system-ui,sans-serif';
  x.onclick=function(){d.remove()};d.appendChild(a);d.appendChild(x);document.body.appendChild(d);
  try{if(sessionStorage.getItem('bongeszobe'))return;sessionStorage.setItem('bongeszobe','1')}catch(e){return}
  location.href=cel;
})();
