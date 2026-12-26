(function(){
/* ---------- notation: MetDemo for every sign it has, set as its own guide says; the signs it lacks are exact outlines from Leland 0.80 (SIL Open Font Licence),
   or from Finale Maestro where a page loads gt-glyphs.js instead of notes-glyphs.js.
   19 Dec 2026 (Ngoni: "follow the exact expectation of sheet music"): MetDemo is drawn from its own outlines (metdemo-glyphs.js), so no sign can go missing
   while the font loads, and accidentals are set at engraving size (about 2.7 stave spaces tall, as in Leland and Finale Maestro), not MetDemo's larger 3.5.
   Key-signature accidentals are spaced so they never touch, and every accidental stands a quarter of a space clear of its note. ---------- */
const INKC="#1b2130", OKC="#1f7a4a", S=20, NS="http://www.w3.org/2000/svg", GL=NOTE_GLYPHS, MDG=typeof METDEMO_GLYPHS!=="undefined"?METDEMO_GLYPHS:null;
const MDOK=()=>!!MDG||HASFONT;
function el(n,a,parent){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);parent&&parent.appendChild(e);return e}
const HC=.095, FB=.185, EM=S*4.13;   // MetDemo at its own proportions: at this size its stave has exactly our line spacing, so every sign keeps the size it was designed at
// visible edges of each MetDemo sign in ems [left, bottom, right, top], read from the font file
const MB={":":[.018,-.526,.649,1.27],"$":[.006,-.017,.736,.862],G:[.036,-.063,.303,.808],H:[.056,-.04,.344,.783],J:[.044,-.027,.287,.785],W:[.042,-.027,.393,.822],Q:[.04,-.026,.367,.768],E:[.052,-.026,.613,.78],A:[.08,-.035,.365,.715],S:[.088,.089,.351,.55],U:[-.091,.675,.168,.768],
 R:[-.091,-.026,.514,.768],T:[-.091,-.026,.514,.768],Y:[-.091,-.026,.514,.768],I:[.022,.063,.123,.165],".":[.071,-.014,.179,.094],3:[.002,-.115,.435,.51]};
const MET={G:":",F:"$","#":"G",b:"H",n:"J"};
// MetDemo sign ch with the left edge of its ink at x and its baseline at y
function met(svg,ch,x,y,col,at,z){ z=EM*(z||1);
  if(MDG&&MDG[ch]!=null){ const tr=(at&&at.transform?at.transform+" ":"")+`translate(${x-MB[ch][0]*z},${y}) scale(${z/1000},${-z/1000})`; return el("path",{d:MDG[ch],fill:col||INKC,transform:tr},svg); }
  const t=el("text",Object.assign({x:x-MB[ch][0]*z,y:y,"font-size":z,style:"font-family:MetDemo",fill:col||INKC},at||{}),svg); t.textContent=ch; return t; }
// Leland sign k, untouched: left edge of its ink at x, its own zero line at y, one stave space = 250 units; z only scales it
function out(svg,k,x,y,col,z){ const g=GL[k]; z=(z||1)*S/250; return el("path",{d:g.d,fill:col||INKC,transform:`translate(${x-g.b[0]*z},${y}) scale(${z})`},svg); }
const gw=(k,z)=>GL[k].b[2]*S/250*(z||1), mid=(svg,k,x,y,col,z)=>out(svg,k,x-gw(k,z)/2,y,col,z);   // mid: centred on x
const CLX=24, CLW=68;   // every example opens with its clef here, then key signature, then time signature
function clef(svg,c,bot){ const yOf=p=>bot-p*S/2;
  if(c==="t"){ MDOK()?met(svg,":",CLX,bot-.105*EM):out(svg,"G",CLX,yOf(2)); }
  else if(c==="b"){ MDOK()?met(svg,"$",CLX,bot-.105*EM):out(svg,"F",CLX,yOf(6)); }
  else out(svg,"C",CLX,yOf(c==="a"?4:6)); }
function stave(svg,top,W,c){ for(let k=0;k<5;k++) line(svg,14,top+k*S,W-10,top+k*S,2); clef(svg,c,top+4*S); }
// AC: MetDemo's sharp, flat and natural at the compact size of a Henle edition (scaled only); ZD: double sharps and flats to match.
// z: a further shrink, used only in chords, so that every accidental of a chord can stand in one column without touching
const ACK={"-2":"bb","-1":"b","0":"n","1":"#","2":"x"}, AC=.64, ZD=.84, AGAP=.22*S;
const accW=(a,z)=>{ z=z||1; const k=ACK[a]; if(!MDOK()||Math.abs(a)===2) return gw(k,ZD*z); const m=MB[MET[k]]; return (m[2]-m[0])*EM*AC*z; };   // width of the accidental's ink
// how far an accidental reaches below and above its note, in stave spaces: [below, above]
const accExt=(a,zz)=>{ zz=zz||1; const k=ACK[a]; if(!MDOK()||Math.abs(a)===2){ const b=GL[k].b, f=ZD*zz; return [(b[1]+b[3])/250*f,-b[1]/250*f]; } const m=MB[MET[k]], off=a<0?FB:a==0?.379:.3725, z=EM*AC*zz/S; return [(off-m[1])*z,(m[3]-off)*z]; };
function accid(svg,a,x,y,col,z){ z=z||1; const k=ACK[a], w=accW(a,z); if(!MDOK()||Math.abs(a)===2) return mid(svg,k,x,y,col,ZD*z); return met(svg,MET[k],x-w/2,y+(a<0?FB:a==0?.379:.3725)*EM*AC*z,col,null,AC*z); }
const line=(svg,x1,y1,x2,y2,w,c)=>el("line",{x1:x1,y1:y1,x2:x2,y2:y2,stroke:c||INKC,"stroke-width":w||2},svg);
const label=(svg,x,y,t,size,col,anchor)=>{const e=el("text",{x:x,y:y,"text-anchor":anchor||"middle","font-size":size||26,"font-weight":700,style:"font-family:'Hanken Grotesk',Arial,Arimo,sans-serif",fill:col||INKC},svg); String(t).split(/([♯♭♮])/).forEach(c=>{ const m={"♯":"G","♭":"H","♮":"J"}[c]; if(m&&HASFONT) el("tspan",{style:"font-family:MetDemo;font-weight:400"},e).textContent=m; else if(c) e.appendChild(document.createTextNode(c)); }); return e};
const plain=s=>String(s).replace(/𝄪/g,"x").replace(/𝄫/g,"♭♭");
function minim(svg,x,y,down,col){ const at=down?{transform:`rotate(180 ${x} ${y})`}:null; if(MDOK()){ met(svg,"W",x-.1755*EM,y+HC*EM,col,at); return; }
  const p=mid(svg,"n2",x,y,col); if(down) p.setAttribute("transform",`rotate(180 ${x} ${y}) `+p.getAttribute("transform")); }
// key signatures: the usual positions for each clef, each accidental a fifth of a space clear of the one before
const KSP={s:[8,5,9,6,3,7,4],f:[4,7,3,6,2,5,1]}, KSO={t:0,b:-2,a:-1,n:1}, KGAP=.2*S, KG=f=>accW(f>0?1:-1)+KGAP;
function keysig(svg,c,f,x,yOf){ const n=Math.abs(f), w=accW(f>0?1:-1); for(let i=0;i<n;i++){ const p=(f>0?KSP.s:KSP.f)[i]+KSO[c]; accid(svg,f>0?1:-1,x+i*KG(f)+w/2,yOf(p)); } return n*KG(f); }
/* accidentals in a chord (Ngoni, 19 Dec 2026): every accidental of a chord in ONE column, right-aligned, never staggered.
   Where they would touch, all of that chord's accidentals are made smaller together until each stands clear of the next. */
function accSet(ns,s){ const acc=ns.filter(n=>n.a!==NT.ks(((n.d%7)+7)%7,s.f)).sort((a,b)=>b.d-a.d), cols=[], off=[];
  // 19 Dec 2026 (Ngoni: "you can slightly stagger accidentals"): full size always. Working down from the top note, each accidental goes in the
  // column nearest the chord where it touches nothing already there; a column further out starts just clear of the widest sign before it.
  const clear=(n,m)=>Math.abs(n.d-m.d)/2-(n.d>m.d?accExt(n.a)[0]+accExt(m.a)[1]:accExt(m.a)[0]+accExt(n.a)[1])>=.08;
  acc.forEach(n=>{ let k=0; while(cols[k]&&cols[k].some(m=>!clear(n,m))) k++; (cols[k]=cols[k]||[]).push(n); off.push(k); });
  const cw=cols.map(c=>Math.max(...c.map(n=>accW(n.a)))), at=[]; let x=0; cw.forEach((w,k)=>{ at.push(x); x+=w+AGAP*.6; });
  return { acc:acc.map((n,i)=>Object.assign({},n,{x:at[off[i]]})), z:1, w:x?x-AGAP*.6:0, cw:cw, off:off }; }
const accLeft=(ns,s)=>{ const a=accSet(ns,s); return a.acc.length?S*.68+AGAP+a.w:S*.68; };   // from the middle of the chord to the left edge of its accidentals
function drawStaves(svg,D,o){ svg.__g=null;
  const pOf=(c,n)=>n.d-NT.BASE[c], cols=Math.max(1,...D.staves.map(s=>s.items.length)), kw=Math.max(...D.staves.map(s=>Math.max(Math.abs(s.f)*KG(s.f||1),(s.kres||0)*KG(1)))), one=D.staves.every(s=>s.items.every(it=>it.n.length===1)), W0=cols>13?1120:cols>9?1000:cols>6?800:640, X0=CLX+CLW+12+kw+(kw?14:0); let y=0; const ys=[];
  // where each chord goes: evenly spread, but never closer than its accidentals need (the widest stave in that column decides)
  const XS=(()=>{ const L=[], R=S*1.6; for(let j=0;j<cols;j++){ let l=S*.68; D.staves.forEach(s=>{ const it=s.items[j]; if(it) l=Math.max(l,accLeft(it.n.slice().sort((a,b)=>a.d-b.d),s)+(it.n.some((n,i,a)=>a.some(m=>Math.abs(m.d-n.d)===1))?0:0)); }); L.push(l); }
    const room=W0-X0-30, gap=Math.min(120,room/cols), xs=[]; let x=0;
    for(let j=0;j<cols;j++){ x=j?Math.max(x+gap,x+R+L[j]+S*.5):Math.max(gap/2,L[0]); xs.push(x); }
    const used=xs[cols-1]+gap/2, sh=used<room?(cols===1?(room-gap)/2:cols<4?(room-gap*cols)/2:0):0; return xs.map(v=>X0+v+Math.max(0,sh)); })(), W=Math.max(W0,Math.ceil(XS[XS.length-1]+S*1.6+30));
  D.staves.forEach((s,i)=>{ const P=[].concat(...s.items.map(it=>[].concat(...it.n.map(n=>{ const p=pOf(s.c,n), k=n.a!==NT.ks(((n.d%7)+7)%7,s.f); return k?[p,p+(n.a===2?1:n.a<0?4:2.6),p-(n.a===2?1:n.a<0?1:2.6)]:[p]; })))), hi=Math.max(11,s.rhi==null?11:s.rhi,...P), lo=Math.min(-2,s.rlo==null?-2:s.rlo,...P); const top=y+(hi-8)*S/2+24, bot=top+4*S, yOf=p=>bot-p*S/2; ys.push([top,bot]); (svg.__g=svg.__g||{st:[],xs:XS,kx:CLX+CLW+14}).st.push({top:top,bot:bot,c:s.c,f:s.f||0}); y=bot+(-lo)*S/2+22+(o.labels?30:0); const ly=y-8;
    stave(svg,top,W,s.c); line(svg,W-10,top,W-10,bot,2);
    if(s.f) keysig(svg,s.c,s.f,CLX+CLW+14,yOf);
    if(s.kacc){ let kx=CLX+CLW+14; s.kacc.forEach(n=>{ const w=accW(n.a); accid(svg,n.a,kx+w/2,yOf(pOf(s.c,n)),n.col||o.col||INKC); kx+=KG(n.a); }); }
    s.items.forEach((it,j)=>{ const x=XS[j], ns=it.n.slice().sort((a,b)=>a.d-b.d), col=o.col||INKC; let shift=false, last=null; const used=[];
      // ledger lines a third of a space wider than the notehead each side; a second's upper note sits just clear of the lower one
      const mn=!!(it.min||one), HWd=mn?S*.68:gw("w")/2, LH=HWd+S*.32;
      ns.forEach(n=>{ const p=pOf(s.c,n); shift=last!==null&&n.d-last===1?!shift:false; last=n.d; const nx=x+(shift?HWd*2-1:0), col=n.col||o.col||INKC;
        for(let q=-2;q>=p;q-=2) line(svg,nx-LH,yOf(q),nx+LH,yOf(q),2); for(let q=10;q<=p;q+=2) line(svg,nx-LH,yOf(q),nx+LH,yOf(q),2);
        if(it.min||one) minim(svg,nx,yOf(p),p>=4,col); else mid(svg,"w",nx,yOf(p),col); });
      // the chord's accidentals, right-aligned, staggered only where they would touch (see accSet)
      { const r=x-S*.68-AGAP, A=accSet(ns,s); A.acc.forEach(n=>{ const w=accW(n.a); accid(svg,n.a,r-n.x-w/2,yOf(pOf(s.c,n)),n.col||col); }); }
      if(o.labels) label(svg,x,ly,ns.map(n=>plain(NT.nm(n))).join(" "),cols>9?20:24,col); }); });
  if(D.grand&&ys.length>1){ const a=ys[0][0], b=ys[1][1], m=(a+b)/2; line(svg,14,a,14,b,2); line(svg,W-10,a,W-10,b,2); { const g=GL.brace, z=(b-a)/g.b[3], L=Math.min(-10,Math.floor(11-g.b[2]*z-4)); el("path",{d:g.d,fill:INKC,transform:`translate(${11-(g.b[0]+g.b[2])*z},${b-(g.b[1]+g.b[3])*z}) scale(${z})`},svg); svg.setAttribute("viewBox",`${L} 0 ${W-L} ${y}`); } }
  else svg.setAttribute("viewBox",`0 0 ${W} ${y}`); }
/* rhythms, single notes, rests, signs and time signatures: always on a stave that opens with a treble clef; notes sit on A */
const NP=3, HW=.1635;   // stave position of the notes; half the width of a MetDemo crotchet head
function restAt(svg,v,x,top){ const yOf=p=>top+4*S-p*S/2;   // semibreve rest hangs from the fourth line, the others are placed from the middle line
  if(MDOK()&&v===1) return met(svg,"A",x-.1425*EM,yOf(4)+.34*EM); if(MDOK()&&v===.5) return met(svg,"S",x-.1315*EM,yOf(4)+.32*EM);
  mid(svg,{4:"r1",2:"r2",1:"r4",.5:"r8",.25:"r16"}[v],x,yOf(v===4?6:4)); }
function noteAt(svg,v,x,y){ if(v==="w") return mid(svg,"w",x,y); if(v==="h") return minim(svg,x,y,false,INKC);   // x: middle of the head
  if(MDOK()&&v!=="s") return met(svg,v==="q"?"Q":"E",x-HW*EM,y+HC*EM); out(svg,{q:"n4",e:"n8",s:"n16"}[v],x-gw("q0")/2,y); }
const dot=(svg,x,y)=>MDOK()?met(svg,"I",x-.05*EM,y+.114*EM):mid(svg,"dot",x,y);
// beamed notes as MetDemo's guide types them: Q first, then R (one beam), T (two), U . Y (dotted quaver and semiquaver)
const ADV={Q:.43,R:.56,T:.56,Y:.56,".":.25,U:0};
const beamed=t=>t.n.map((n,i)=>(i===0?"Q":n.v==="s"?(t.n[i-1].v==="s"?"T":t.n[i-1].dot?"Y":"R"):"R")+(n.dot?"U.":"")).join("");
const BMW=str=>[...str].reduce((a,c)=>a+ADV[c],0)*EM;
function beamAt(svg,t,x,y){ const b=y+HC*EM, xs=[]; let p=x;
  if(MDOK()){ [...beamed(t)].forEach(c=>{ if(c==="U"){ if(MDG) el("path",{d:MDG.U,fill:INKC,transform:`translate(${p},${b}) scale(${EM/1000},${-EM/1000})`},svg); else el("text",{x:p,y:b,"font-size":EM,style:"font-family:MetDemo",fill:INKC},svg).textContent="U"; } else { met(svg,c,p+MB[c][0]*EM,b); if(c!==".") xs.push(p+MB[c][2]*EM); } p+=ADV[c]*EM; }); }
  else { const st=[]; t.n.forEach(n=>{ out(svg,"n4",p,y); st.push(p+1.25*S); p+=2.4*S+(n.dot?.8*S:0); if(n.dot) mid(svg,"dot",p-1.3*S,y); }); const top=y-3.5*S, r=(a,c,l)=>el("rect",{x:a,y:top+l*.75*S,width:c-a,height:.5*S,fill:INKC},svg), L=st.length; r(st[0]-.05*S,st[L-1]+.05*S,0);
    t.n.forEach((n,i)=>{ if(i&&n.v==="s") r(t.n[i-1].v==="s"?st[i-1]:t.n[i-1].dot?st[i]-S:st[i-1],st[i],1); }); xs.push(...st); }
  if(t.tri){ const c=(xs[0]+xs[xs.length-1])/2, yt=y-(MDOK()?2.75:3.5)*S-8; MDOK()?met(svg,"3",c-.107*EM,yt-.058*EM,INKC,null,.5):label(svg,c,yt,"3",20); } }
const base=(svg,W,H)=>{ svg.setAttribute("viewBox",`0 0 ${W} ${H}`); const top=52; stave(svg,top,W,"t"); line(svg,W-10,top,W-10,top+4*S,2); return top; };
function drawOne(svg,q){ const top=base(svg,640,170), x=340, y=top+4*S-NP*S/2; if(q.rest) restAt(svg,4/q.v,x,top); else noteAt(svg,{1:"w",2:"h",4:"q",8:"e",16:"s"}[q.v],x,y); if(q.dot) dot(svg,x+S*(q.rest?1.2:q.v>=8?2:1.3),top+2.5*S); }
function drawSign(svg,a){ const top=base(svg,640,170), y=top+4*S-NP*S/2; accid(svg,a,340-S*.68-AGAP-accW(a)/2,y); minim(svg,340,y,false,INKC); }
function drawRhythm(svg,r,ts){ const T=String(r).split(" ").filter(Boolean).map(NT.rtok), wOf=t=>t.n.length>1&&!t.n[0].rest?(MDOK()?BMW(beamed(t)):t.n.reduce((a,n)=>a+2.4*S+(n.dot?.8*S:0),0))+16:t.n.reduce((b,n)=>b+34+26*Math.sqrt(n.len),0)+10, tot=T.reduce((a,t)=>a+wOf(t),0), X=CLX+CLW+26+(ts?44:0), W=Math.max(640,X+tot+24); let x=X+(W-X-24-tot)/2;
  const top=base(svg,W,170), y=top+4*S-NP*S/2; if(ts) tsAt(svg,ts,CLX+CLW+30,top);
  T.forEach(t=>{ const x0=x; x+=wOf(t); if(t.n.length>1&&!t.n[0].rest) return beamAt(svg,t,x0,y); let u=x0; t.n.forEach(n=>{ const cx=u+16; if(n.rest) restAt(svg,n.v==="w"?4:n.v==="h"?2:n.v==="q"?1:n.v==="e"?.5:.25,cx,top); else noteAt(svg,n.v,cx,y); if(n.dot) dot(svg,cx+S*(n.rest?1.2:n.v==="e"||n.v==="s"?2:1.3),top+2.5*S); u+=34+26*Math.sqrt(n.len); }); }); }
function tsAt(svg,ts,cx,top){ ts.split("/").forEach((n,i)=>{ const D=[...n].map(d=>"ts"+d); let x=cx-D.reduce((a,k)=>a+gw(k)+2,-2)/2; D.forEach(k=>{ out(svg,k,x,top+(i?3:1)*S); x+=gw(k)+2; }); }); }
function drawTS(svg,ts){ const top=base(svg,640,170), cx=CLX+CLW+44; ts.split("/").forEach((n,i)=>{ const D=[...n].map(d=>"ts"+d); let x=cx-D.reduce((a,k)=>a+gw(k)+2,-2)/2; D.forEach(k=>{ out(svg,k,x,top+(i?3:1)*S); x+=gw(k)+2; }); }); }
function render(svg,D,o){ svg.innerHTML=""; o=o||{}; if(D.staves) drawStaves(svg,D,o); else if(D.rh) drawRhythm(svg,D.rh,D.tsig); else if(D.one) drawOne(svg,D.one); else if(D.ts) drawTS(svg,D.ts); else drawSign(svg,D.sign); }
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
