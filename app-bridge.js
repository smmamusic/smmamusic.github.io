/* SMMA app port (8 Dec 2026): this page runs from smmamusic.github.io inside the app. It talks to the same Apps Script
   functions through the app's data bridge, so every answer is saved exactly as on the original page. */
(function(){
  var inApp=false; try{ inApp=window.parent!==window&&!!window.parent.SMMA_OPEN&&window.parent.location.origin===location.origin; }catch(e){}
  window.SMMA_IN_APP=inApp;
  // Every link to another page goes through the app, in the same window
  window.smmaGo=function(u){ if(inApp) window.parent.SMMA_OPEN(u); else location.href=/^https:\/\/script\.google\.com\//.test(u)?'index.html':u; };
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href]'); if(!a||e.defaultPrevented) return;
    var h=a.getAttribute('href')||''; if(!/^https:\/\/script\.google\.com\//.test(h)&&h!=='index.html') return;
    e.preventDefault(); e.stopImmediatePropagation(); window.smmaGo(h==='index.html'?window.SMMA_CONFIG.execUrl:h); },true);
  window.SMMA_API_P=new Promise(function(res){
    if(inApp) return res(window.parent.SMMA_API);
    var add=function(src,cb){ var x=document.createElement('script'); x.src=src; x.onload=cb; document.head.appendChild(x); };
    add('config.js',function(){ add('api.js',function(){ res(window.SMMA_API); }); });
  });
})();
