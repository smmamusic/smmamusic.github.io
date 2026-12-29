/* Shared by KS3 Theory (notes.html) and GCSE Theory (gtheory.html), 29 Dec 2026: one copy of what both pages need. */
window.THEORY_KIT=function(){
const $=s=>document.querySelector(s), esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const run=(fn,...a)=>window.SMMA_API_P.then(A=>A.call(fn,...a)), rnd=a=>a[Math.floor(Math.random()*a.length)];
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
window.$=$; window.esc=esc; window.HASFONT=false;
/* ---------- answers kept on this device until the server has them ----------
   get() gives the page's record {items, sent, ...}. sent: on the way to the server; they stay in the copy here until it confirms them. */
function keep(OUTK,get){
function outSave(){ const all=(get().sent||[]).concat(get().items);
  try{ all.length?localStorage.setItem(OUTK,JSON.stringify(Object.assign({},get(),{items:all,sent:undefined}))):localStorage.removeItem(OUTK); outWarn(false); return true; }catch(e){ outWarn(true); return false; } }
function outWarn(on){ let n=$("#outFull"); if(!on){ if(n) n.remove(); return; } if(n) return;   // storage full or blocked: say so, and send each answer at once
  n=document.createElement("p"); n.id="outFull"; n.className="note"; n.setAttribute("role","status"); n.textContent="This device cannot keep a spare copy of your answers. They are still being sent, so stay online and keep this page open until you finish."; $("#card").before(n); }
const outGo=x=>{ get().sent=(get().sent||[]).concat(x); }, outBack=x=>{ get().sent=(get().sent||[]).filter(i=>!x.includes(i)); };
function outLoad(){ try{ const o=JSON.parse(localStorage.getItem(OUTK)||"null"); return o&&Array.isArray(o.items)?o:null; }catch(e){ return null; } }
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
return {$,esc,run,rnd,fmt,keep,fontReady}; };
