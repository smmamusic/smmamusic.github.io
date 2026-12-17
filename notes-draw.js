(function(){
/* ---------- notation: MetDemo for every sign it has, set as its own guide says; the signs it lacks are exact outlines from Leland 0.80 (SIL Open Font Licence) ---------- */
const INKC="#1b2130", OKC="#1f7a4a", S=20, NS="http://www.w3.org/2000/svg", GL=NOTE_GLYPHS;
function el(n,a,parent){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);parent&&parent.appendChild(e);return e}
const HC=.095, FB=.185, EM=S*4.13;   // MetDemo at its own proportions: at this size its stave has exactly our line spacing, so every sign keeps the size it was designed at
// visible edges of each MetDemo sign in ems [left, bottom, right, top], read from the font file
const MB={":":[.018,-.526,.649,1.27],"$":[.006,-.017,.736,.862],G:[.036,-.063,.303,.808],H:[.056,-.04,.344,.783],J:[.044,-.027,.287,.785],W:[.042,-.027,.393,.822],Q:[.04,-.026,.367,.768],E:[.052,-.026,.613,.78],A:[.08,-.035,.365,.715],S:[.088,.089,.351,.55],U:[-.091,.675,.168,.768],
 R:[-.091,-.026,.514,.768],T:[-.091,-.026,.514,.768],Y:[-.091,-.026,.514,.768],I:[.022,.063,.123,.165],".":[.071,-.014,.179,.094],3:[.002,-.115,.435,.51]};
const MET={G:":",F:"$","#":"G",b:"H",n:"J"};
// MetDemo sign ch with the left edge of its ink at x and its baseline at y
function met(svg,ch,x,y,col,at,z){ z=EM*(z||1); const t=el("text",Object.assign({x:x-MB[ch][0]*z,y:y,"font-size":z,style:"font-family:MetDemo",fill:col||INKC},at||{}),svg); t.textContent=ch; return t; }
// Leland sign k, untouched: left edge of its ink at x, its own zero line at y, one stave space = 250 units; z only scales it
function out(svg,k,x,y,col,z){ const g=GL[k]; z=(z||1)*S/250; return el("path",{d:g.d,fill:col||INKC,transform:`translate(${x-g.b[0]*z},${y}) scale(${z})`},svg); }
const gw=(k,z)=>GL[k].b[2]*S/250*(z||1), mid=(svg,k,x,y,col,z)=>out(svg,k,x-gw(k,z)/2,y,col,z);   // mid: centred on x
const CLX=24, CLW=68;   // every example opens with its clef here, then key signature, then time signature
function clef(svg,c,bot){ const yOf=p=>bot-p*S/2;
  if(c==="t"){ HASFONT?met(svg,":",CLX,bot-.105*EM):out(svg,"G",CLX,yOf(2)); }
  else if(c==="b"){ HASFONT?met(svg,"$",CLX,bot-.105*EM):out(svg,"F",CLX,yOf(6)); }
  else out(svg,"C",CLX,yOf(c==="a"?4:6)); }
function stave(svg,top,W,c){ for(let k=0;k<5;k++) line(svg,14,top+k*S,W-10,top+k*S,2); clef(svg,c,top+4*S); }
const ACK={"-2":"bb","-1":"b","0":"n","1":"#","2":"x"}, AZ=1.33, ACW={"-2":1.98,"-1":1.19,"0":1,"1":1.1,"2":1.47};   // AZ: MetDemo's accidentals are a third larger than Leland's, so Leland's are scaled to match
function accid(svg,a,x,y,col){ const k=ACK[a], w=ACW[a]*S; if(!HASFONT||Math.abs(a)===2) return mid(svg,k,x,y,col,AZ); return met(svg,MET[k],x-w/2,y+(a<0?FB:a==0?.379:.3725)*EM,col); }
const line=(svg,x1,y1,x2,y2,w,c)=>el("line",{x1:x1,y1:y1,x2:x2,y2:y2,stroke:c||INKC,"stroke-width":w||2},svg);
const label=(svg,x,y,t,size,col,anchor)=>{const e=el("text",{x:x,y:y,"text-anchor":anchor||"middle","font-size":size||26,"font-weight":700,style:"font-family:Arial,Arimo,sans-serif",fill:col||INKC},svg); String(t).split(/([♯♭♮])/).forEach(c=>{ const m={"♯":"G","♭":"H","♮":"J"}[c]; if(m&&HASFONT) el("tspan",{style:"font-family:MetDemo;font-weight:400"},e).textContent=m; else if(c) e.appendChild(document.createTextNode(c)); }); return e};
const plain=s=>String(s).replace(/𝄪/g,"x").replace(/𝄫/g,"♭♭");
function minim(svg,x,y,down,col){ const at=down?{transform:`rotate(180 ${x} ${y})`}:null; if(HASFONT){ met(svg,"W",x-.1755*EM,y+HC*EM,col,at); return; }
  const p=mid(svg,"n2",x,y,col); if(down) p.setAttribute("transform",`rotate(180 ${x} ${y}) `+p.getAttribute("transform")); }
const KG=S*1.14, KSP={s:[8,5,9,6,3,7,4],f:[4,7,3,6,2,5,1]}, KSO={t:0,b:-2,a:-1,n:1};
function keysig(svg,c,f,x,yOf){ const n=Math.abs(f); for(let i=0;i<n;i++){ const p=(f>0?KSP.s:KSP.f)[i]+KSO[c]; accid(svg,f>0?1:-1,x+i*KG,yOf(p)); } return n*KG; }
function drawStaves(svg,D,o){
  const pOf=(c,n)=>n.d-NT.BASE[c], cols=Math.max(1,...D.staves.map(s=>s.items.length)), kw=Math.max(...D.staves.map(s=>Math.abs(s.f)))*KG, one=D.staves.every(s=>s.items.every(it=>it.n.length===1)), W=cols>13?1120:cols>9?1000:cols>6?800:640, X0=CLX+CLW+12+kw+(kw?14:0); let y=0; const ys=[];
  D.staves.forEach((s,i)=>{ const P=[].concat(...s.items.map(it=>[].concat(...it.n.map(n=>{ const p=pOf(s.c,n), k=n.a!==NT.ks(((n.d%7)+7)%7,s.f); return k?[p,p+(n.a===2?1:n.a<0?4:2.6),p-(n.a===2?1:n.a<0?1:2.6)]:[p]; })))), hi=Math.max(11,...P), lo=Math.min(-2,...P); const top=y+(hi-8)*S/2+24, bot=top+4*S, yOf=p=>bot-p*S/2; ys.push([top,bot]); y=bot+(-lo)*S/2+22+(o.labels?30:0); const ly=y-8;
    stave(svg,top,W,s.c); line(svg,W-10,top,W-10,bot,2);
    if(s.f) keysig(svg,s.c,s.f,CLX+CLW+22,yOf);
    const gap=Math.min(120,(W-X0-30)/cols), off=cols===1?(W-X0-30-gap)/2:cols<4?(W-X0-30-gap*cols)/2:0;
    s.items.forEach((it,j)=>{ const x=X0+off+gap*(j+.5), ns=it.n.slice().sort((a,b)=>a.d-b.d), col=o.col||INKC; let shift=false, last=null; const used=[];
      ns.forEach(n=>{ const p=pOf(s.c,n); shift=last!==null&&n.d-last===1?!shift:false; last=n.d; const nx=x+(shift?S*1.55:0);
        for(let q=-2;q>=p;q-=2) line(svg,nx-S*1.15,yOf(q),nx+S*1.15,yOf(q),2); for(let q=10;q<=p;q+=2) line(svg,nx-S*1.15,yOf(q),nx+S*1.15,yOf(q),2);
        if(it.min||one) minim(svg,nx,yOf(p),p>=4,col); else mid(svg,"w",nx,yOf(p),col); });
      ns.slice().reverse().forEach(n=>{ if(n.a===NT.ks(((n.d%7)+7)%7,s.f)) return; const w=ACW[n.a]*S, e=x-S*(one?1:1.18), L=used.filter(u=>Math.abs(u.d-n.d)<8).sort((a,b)=>b.l-a.l); let r=e; L.forEach(u=>{ if(r>u.l-2&&r-w<u.r+2) r=u.l-3; }); used.push({d:n.d,l:r-w,r:r}); accid(svg,n.a,r-w/2,yOf(pOf(s.c,n)),col); });
      if(o.labels) label(svg,x,ly,ns.map(n=>plain(NT.nm(n))).join(" "),cols>9?20:24,col); }); });
  if(D.grand&&ys.length>1){ const a=ys[0][0], b=ys[1][1], m=(a+b)/2; line(svg,14,a,14,b,2); line(svg,W-10,a,W-10,b,2); { const g=GL.brace, z=(b-a)/g.b[3]; el("path",{d:g.d,fill:INKC,transform:`translate(${11-(g.b[0]+g.b[2])*z},${b-(g.b[1]+g.b[3])*z}) scale(${z})`},svg); } svg.setAttribute("viewBox",`-10 0 ${W+10} ${y}`); }
  else svg.setAttribute("viewBox",`0 0 ${W} ${y}`); }
/* rhythms, single notes, rests, signs and time signatures: always on a stave that opens with a treble clef; notes sit on A */
const NP=3, HW=.1635;   // stave position of the notes; half the width of a MetDemo crotchet head
function restAt(svg,v,x,top){ const yOf=p=>top+4*S-p*S/2;   // semibreve rest hangs from the fourth line, the others are placed from the middle line
  if(HASFONT&&v===1) return met(svg,"A",x-.1425*EM,yOf(4)+.34*EM); if(HASFONT&&v===.5) return met(svg,"S",x-.1315*EM,yOf(4)+.32*EM);
  mid(svg,{4:"r1",2:"r2",1:"r4",.5:"r8",.25:"r16"}[v],x,yOf(v===4?6:4)); }
function noteAt(svg,v,x,y){ if(v==="w") return mid(svg,"w",x,y); if(v==="h") return minim(svg,x,y,false,INKC);   // x: middle of the head
  if(HASFONT&&v!=="s") return met(svg,v==="q"?"Q":"E",x-HW*EM,y+HC*EM); out(svg,{q:"n4",e:"n8",s:"n16"}[v],x-gw("q0")/2,y); }
const dot=(svg,x,y)=>HASFONT?met(svg,"I",x-.05*EM,y+.114*EM):mid(svg,"dot",x,y);
// beamed notes as MetDemo's guide types them: Q first, then R (one beam), T (two), U . Y (dotted quaver and semiquaver)
const ADV={Q:.43,R:.56,T:.56,Y:.56,".":.25,U:0};
const beamed=t=>t.n.map((n,i)=>(i===0?"Q":n.v==="s"?(t.n[i-1].v==="s"?"T":t.n[i-1].dot?"Y":"R"):"R")+(n.dot?"U.":"")).join("");
const BMW=str=>[...str].reduce((a,c)=>a+ADV[c],0)*EM;
function beamAt(svg,t,x,y){ const b=y+HC*EM, xs=[]; let p=x;
  if(HASFONT){ [...beamed(t)].forEach(c=>{ if(c==="U") el("text",{x:p,y:b,"font-size":EM,style:"font-family:MetDemo",fill:INKC},svg).textContent="U"; else { met(svg,c,p+MB[c][0]*EM,b); if(c!==".") xs.push(p+MB[c][2]*EM); } p+=ADV[c]*EM; }); }
  else { const st=[]; t.n.forEach(n=>{ out(svg,"n4",p,y); st.push(p+1.25*S); p+=2.4*S+(n.dot?.8*S:0); if(n.dot) mid(svg,"dot",p-1.3*S,y); }); const top=y-3.5*S, r=(a,c,l)=>el("rect",{x:a,y:top+l*.75*S,width:c-a,height:.5*S,fill:INKC},svg), L=st.length; r(st[0]-.05*S,st[L-1]+.05*S,0);
    t.n.forEach((n,i)=>{ if(i&&n.v==="s") r(t.n[i-1].v==="s"?st[i-1]:t.n[i-1].dot?st[i]-S:st[i-1],st[i],1); }); xs.push(...st); }
  if(t.tri){ const c=(xs[0]+xs[xs.length-1])/2, yt=y-(HASFONT?2.75:3.5)*S-8; HASFONT?met(svg,"3",c-.107*EM,yt-.058*EM,INKC,null,.5):label(svg,c,yt,"3",20); } }
const base=(svg,W,H)=>{ svg.setAttribute("viewBox",`0 0 ${W} ${H}`); const top=52; stave(svg,top,W,"t"); line(svg,W-10,top,W-10,top+4*S,2); return top; };
function drawOne(svg,q){ const top=base(svg,640,170), x=340, y=top+4*S-NP*S/2; if(q.rest) restAt(svg,4/q.v,x,top); else noteAt(svg,{1:"w",2:"h",4:"q",8:"e",16:"s"}[q.v],x,y); if(q.dot) dot(svg,x+S*(q.rest?1.2:q.v>=8?2:1.3),top+2.5*S); }
function drawSign(svg,a){ const top=base(svg,640,170), y=top+4*S-NP*S/2; accid(svg,a,340-S*(1+ACW[a]/2),y); minim(svg,340,y,false,INKC); }
function drawRhythm(svg,r){ const T=r.split(" ").map(NT.rtok), wOf=t=>t.n.length>1&&!t.n[0].rest?(HASFONT?BMW(beamed(t)):t.n.reduce((a,n)=>a+2.4*S+(n.dot?.8*S:0),0))+16:t.n.reduce((b,n)=>b+34+26*Math.sqrt(n.len),0)+10, tot=T.reduce((a,t)=>a+wOf(t),0), X=CLX+CLW+26, W=Math.max(640,X+tot+24); let x=X+(W-X-24-tot)/2;
  const top=base(svg,W,170), y=top+4*S-NP*S/2;
  T.forEach(t=>{ const x0=x; x+=wOf(t); if(t.n.length>1&&!t.n[0].rest) return beamAt(svg,t,x0,y); let u=x0; t.n.forEach(n=>{ const cx=u+16; if(n.rest) restAt(svg,n.v==="w"?4:n.v==="h"?2:n.v==="q"?1:n.v==="e"?.5:.25,cx,top); else noteAt(svg,n.v,cx,y); if(n.dot) dot(svg,cx+S*(n.rest?1.2:n.v==="e"||n.v==="s"?2:1.3),top+2.5*S); u+=34+26*Math.sqrt(n.len); }); }); }
function drawTS(svg,ts){ const top=base(svg,640,170), cx=CLX+CLW+44; ts.split("/").forEach((n,i)=>{ const D=[...n].map(d=>"ts"+d); let x=cx-D.reduce((a,k)=>a+gw(k)+2,-2)/2; D.forEach(k=>{ out(svg,k,x,top+(i?3:1)*S); x+=gw(k)+2; }); }); }
function render(svg,D,o){ svg.innerHTML=""; o=o||{}; if(D.staves) drawStaves(svg,D,o); else if(D.rh) drawRhythm(svg,D.rh,D.bar); else if(D.one) drawOne(svg,D.one); else if(D.ts) drawTS(svg,D.ts); else drawSign(svg,D.sign); }
// double sharps and flats as small drawings, because many phones and Chromebooks have no letter for them
// sharps, flats and naturals in the words are MetDemo too; the rest are small drawings
const INL={"♯":["G","sharp"],"♭":["H","flat"],"♮":["J","natural"]};
const H=s=>esc(s).replace(/([A-G]?)(𝄪|𝄫|[♯♭♮])/gu,(a,L,m)=>{ const f=c=>`<span class="mt" aria-hidden="true">${c}</span>`, w=(t,n)=>`<span role="img" aria-label="${n}">${t}</span>`, j=t=>L?`<span style="white-space:nowrap">${L}${t}</span>`:t;
  if(INL[m]&&HASFONT) return j(w(f(INL[m][0]),INL[m][1])); if(INL[m]) return L+m;
  const g=GL[m==="𝄪"?"x":"bb"], b=g.b; return j(`<svg class="mu" role="img" aria-label="${m==="𝄪"?"double sharp":"double flat"}" viewBox="${b[0]} ${b[1]} ${b[2]} ${b[3]}" style="height:${m==="𝄪"?.55:.95}em;width:auto;display:inline-block;vertical-align:${m==="𝄪"?".1em":"-.02em"};margin-left:.06em"><path d="${g.d}" fill="currentColor"/></svg>`); });

/* ---------- sound: made in the browser, so there is nothing to load ---------- */
const SND={c:null,on:[]};
function ac(){ if(!SND.c){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; try{ SND.c=new A(); }catch(e){ return null; } } if(SND.c.state!=="running") SND.c.resume&&SND.c.resume(); return SND.c; }
function hush(){ SND.on.forEach(v=>{ try{ v.stop(); }catch(e){} }); SND.on=[]; }
function tone(c,m,t,d,vol){ const f=440*Math.pow(2,(m-69)/12), g=c.createGain(); g.connect(c.destination); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(vol*.35,t+Math.min(.5,d*.6)); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  [[1,"triangle",1],[2,"sine",.35],[3,"sine",.12]].forEach(([k,ty,a])=>{ const v=c.createOscillator(), h=c.createGain(); v.type=ty; v.frequency.value=f*k; h.gain.value=a; v.connect(h); h.connect(g); v.start(t); v.stop(t+d+.03); SND.on.push(v); }); }
function sound(b){ const c=ac(); if(!c) return; hush(); let t=c.currentTime+.06;
  if(b.beat){ const q=.62, t0=t; let n=0; b.beat.split(" ").map(NT.rtok).forEach(k=>k.n.forEach(x=>{ if(!x.rest) tone(c,72,t,x.len*q*.95,.22); t+=x.len*q; n+=x.len; })); for(let i=0;i<Math.round(n);i++) tone(c,48,t0+i*q,.09,.1); return; }
  (b.play||[]).forEach(s=>{ if(!s){ t+=.35; return; } const d=b.long?1.25:s.length>1?1.5:b.play.length>8?.34:.5; s.forEach(n=>tone(c,NT.midi(n),t,d*1.15,.26/Math.sqrt(s.length))); t+=d; }); }
const soundOn=()=>{ try{ return localStorage.getItem("lg-sound")!=="off"; }catch(e){ return true; } };
Object.assign(window,{render:render,H:H,plain:plain,sound:sound,hush:hush,ac:ac,soundOn:soundOn,OKC:OKC});
})();
