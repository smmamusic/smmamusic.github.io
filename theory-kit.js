/* Shared by KS3 Theory (notes.html) and GCSE Theory (gtheory.html), 29 Dec 2026: one copy of what both pages need. */
window.THEORY_KIT=function(){
const $=s=>document.querySelector(s), esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const run=(fn,...a)=>window.SMMA_API_P.then(A=>A.call(fn,...a)), rnd=a=>a[Math.floor(Math.random()*a.length)];
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
window.$=$; window.esc=esc; window.HASFONT=false;
/* ---------- answers kept on this device until the server has them ----------
   get() gives the page's record {items, sent, ...}. sent: on the way to the server; they stay in the copy here until it confirms them.
   re: it may have reached the server already, so the server checks before writing it (30 Dec 2026). */
function keep(OUTK,get){
function outSave(){ const all=(get().sent||[]).concat(get().items);
  try{ all.length?localStorage.setItem(OUTK,JSON.stringify(Object.assign({},get(),{items:all,sent:undefined}))):localStorage.removeItem(OUTK); outWarn(false); return true; }catch(e){ outWarn(true); return false; } }
function outWarn(on){ let n=$("#outFull"); if(!on){ if(n) n.remove(); return; } if(n) return;   // storage full or blocked: say so, and send each answer at once
  n=document.createElement("p"); n.id="outFull"; n.className="note"; n.setAttribute("role","status"); n.textContent="This device cannot keep a spare copy of your answers. They are still being sent, so stay online and keep this page open until you finish."; $("#card").before(n); }
const outGo=x=>{ get().sent=(get().sent||[]).concat(x); }, outBack=x=>{ x.forEach(i=>{ i.re=1; }); get().sent=(get().sent||[]).filter(i=>!x.includes(i)); };
function outLoad(){ try{ const o=JSON.parse(localStorage.getItem(OUTK)||"null"); if(!o||!Array.isArray(o.items)) return null; o.items.forEach(i=>{ i.re=1; }); return o; }catch(e){ return null; } }
return {outSave,outGo,outBack,outLoad}; }
/* ---------- MetDemo font (treble clef and minims). Kept on this device after the first visit. ---------- */
const FONTK="smma-metdemo-v1";
function useFont(b64){ try{ const f=new FontFace("MetDemo","url(data:font/ttf;base64,"+b64+")",{display:"block"}); document.fonts.add(f); return f.load().then(()=>{ window.HASFONT=true; },()=>{}); }catch(e){ return Promise.resolve(); } }
function fontReady(){
  let b=null; try{ b=localStorage.getItem(FONTK); }catch(e){}
  if(b) return useFont(b);
  // The font is the one the Apps Script page carries in its own styles (metdemo_ in Notes.gs): read from that page once.
  const fromPage=()=>run("smmaAppPage",{g:"notes"}).then(r=>{ const m=/MetDemo";src:url\(data:font\/ttf;base64,([A-Za-z0-9+\/=]+)\)/.exec(String(r&&r.html||"")); return m?m[1]:""; });
  const get=run("getMetdemo").then(x=>x||fromPage(),fromPage).then(x=>{ if(x){ try{ localStorage.setItem(FONTK,x); }catch(e){} return useFont(x); } }).catch(()=>{});
  return Promise.race([get,new Promise(r=>setTimeout(r,8000))]);
}
/* ---------- the sitting's clock (29 Dec 2026, Ngoni) ----------
   It stops when the pupil leaves the page (another tab, app or window, a closed lid) or does nothing at all for 30 seconds. The question is
   covered until they press Carry on, so stopping the clock gives nobody extra time to work an answer out.
   o: { left, mins (both of the sitting), key (where this device keeps it), id: {who, sit}, tick(left), sent() (the server needs telling), hush() } */
const IDLE=30000;
function clockOf(key){ try{ return JSON.parse(localStorage.getItem(key)||"null"); }catch(e){ return null; } }
function clock(o){
  const total=o.mins*60000, C={paused:false,dirty:false,extra:{}}; let used=total-o.left*1000, last=Date.now(), act=last, wait=[], over=false;
  const count=()=>{ const n=Date.now(), dt=n-last; last=n; if(C.paused||over) return; if(dt>5000||dt<0) return pause("away"); used+=dt; };   // a long gap: the device was asleep
  const keepIt=sent=>{ if(!o.id||over) return; try{ localStorage.setItem(o.key,JSON.stringify(Object.assign({},C.extra,o.id,{used:Math.round(used/1000),sent:!!sent}))); }catch(e){} };
  function pause(why){ if(C.paused||over) return; used+=Math.max(0,Math.min(5000,Date.now()-last)); last=Date.now(); C.paused=true; o.hush();
    const card=$("#card"), p=document.createElement("section"); p.className="panel"; p.id="paused";
    p.innerHTML='<p class="q">Paused</p><p role="status">'+(why==="idle"?"Nothing was pressed for 30 seconds, so your clock has stopped.":"You left this page, so your clock has stopped.")+' You have '+fmt((total-used)/1000)+' left.</p><p><button class="btn" type="button" id="carryOn">Carry on</button></p>';
    card.style.display="none"; card.before(p); $("#carryOn").onclick=resume; if(!document.hidden) $("#carryOn").focus({preventScroll:true});
    C.dirty=true; keepIt(false); o.sent(); }
  function resume(){ if(!C.paused||over) return; clear(); C.paused=false; last=act=Date.now(); C.dirty=true; o.sent(); const i=$("#wIn"); if(i&&!i.disabled) i.focus({preventScroll:true}); wait.splice(0).forEach(f=>f()); }
  function clear(){ const p=$("#paused"); if(p) p.remove(); $("#card").style.display=""; }
  const acted=()=>{ act=Date.now(); }, evs=["pointerdown","pointermove","keydown","input","wheel","touchstart","touchmove"], hid=()=>{ if(document.visibilityState==="hidden"){ count(); pause("away"); } }, gone=()=>{ count(); pause("away"); };
  evs.forEach(e=>document.addEventListener(e,acted,{capture:true,passive:true})); document.addEventListener("visibilitychange",hid); window.addEventListener("pagehide",gone);
  const t=setInterval(()=>{ count(); if(over) return; if(!C.paused&&Date.now()-act>=IDLE) pause("idle"); o.tick(C.left()); },500);
  return Object.assign(C,{ pause, keepIt,
    now:()=>used+(C.paused||over?0:Math.max(0,Math.min(5000,Date.now()-last))),   // milliseconds played: stands still while paused
    left:()=>(total-C.now())/1000,
    report:()=>({used:Math.min(o.mins*60,Math.round(C.now()/1000)),run:!C.paused,sit:o.id&&o.id.sit}),
    then:f=>{ C.paused?wait.push(f):f(); },   // now, or once they carry on
    stop:()=>{ C.now()>used&&(used=C.now()); over=true; clearInterval(t); clear(); evs.forEach(e=>document.removeEventListener(e,acted,{capture:true})); document.removeEventListener("visibilitychange",hid); window.removeEventListener("pagehide",gone); } }); }
return {$,esc,run,rnd,fmt,keep,fontReady,clock,clockOf}; };
