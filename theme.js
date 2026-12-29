/* The colour setting and the answer chimes, for every page that is kept here (29 Dec 2026: one copy; it used to be repeated in each page).
   After a change, raise its ?v= in the pages, port.js and app.html. */
/* Light / Dark / System colour setting (24 Nov 2026). Saved per browser; "System" follows the device. Runs before the page paints, so there is no white flash. */
(function(){var K='lg-theme',d=document.documentElement,mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function pref(){try{var v=localStorage.getItem(K);return v==='light'||v==='dark'||v==='system'?v:/CrOS/.test(navigator.userAgent)?'light':'system'}catch(e){return 'system'}}
function apply(){var p=pref(),dark=p==='dark'||(p==='system'&&mq&&mq.matches);d.classList.toggle('dark',!!dark);d.setAttribute('data-theme-pref',p);var b=document.querySelectorAll('.lg-theme button');for(var i=0;i<b.length;i++)b[i].setAttribute('aria-pressed',b[i].getAttribute('data-v')===p?'true':'false')}
window.lgSetTheme=function(v){try{localStorage.setItem(K,v)}catch(e){}apply()};
apply();if(mq){mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply)}
window.addEventListener('storage',function(e){if(e.key===K)apply()});
function ui(){if(document.querySelector('.lg-theme'))return;var w=document.createElement('div');w.className='lg-theme';w.setAttribute('role','group');w.setAttribute('aria-label','Colour mode');
var o=[['light','Light','<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>'],['dark','Dark','<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>'],['system','System','<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>']];
w.innerHTML=o.map(function(x){return '<button type="button" data-v="'+x[0]+'" title="'+x[1]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+x[2]+'</svg><span>'+x[1]+'</span></button>'}).join('');
w.addEventListener('click',function(e){var b=e.target.closest('button');if(b)lgSetTheme(b.getAttribute('data-v'))});document.body.appendChild(w);apply()}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ui):ui()})();

/* Answer chimes (27 Nov 2026, Ngoni: correct and wrong chimes like Duolingo). Made in the browser with Web Audio, so there are no sound files to load and they play instantly.
   lgChime(true) = correct, lgChime(false) = wrong, lgChime("up") = stage up / puzzle solved. The speaker button beside Light / Dark / System turns sound on or off (saved per browser). */
(function(){var K='lg-sound',ctx=null,bus=null;
function on(){try{return localStorage.getItem(K)!=='off'}catch(e){return true}}
function ac(){if(!ctx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ctx=new A();bus=ctx.createDynamicsCompressor();bus.connect(ctx.destination)}catch(e){ctx=null;return null}}if(ctx.state==='suspended'&&ctx.resume)ctx.resume();return ctx}
function tone(c,o){var t=o.t,d=o.d,v=c.createOscillator(),g=c.createGain(),out=g;v.type=o.type||'sine';v.frequency.setValueAtTime(o.f,t);if(o.f2)v.frequency.exponentialRampToValueAtTime(o.f2,t+d);
 if(o.lp){var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;g.connect(f);out=f}
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.v,t+(o.a||0.008));g.gain.exponentialRampToValueAtTime(0.0001,t+d);v.connect(g);out.connect(bus);v.start(t);v.stop(t+d+0.03)}
function bell(c,f,t,d,v){tone(c,{f:f,t:t,d:d,v:v});tone(c,{f:f*2,t:t,d:d*0.5,v:v*0.22});tone(c,{f:f,t:t,d:d*0.35,v:v*0.3,type:'triangle'})}
window.lgChime=function(k){if(!on())return;var c=ac();if(!c)return;var t=c.currentTime+0.005;
 if(k==='up'){[784,987.8,1174.7,1568].forEach(function(f,i){bell(c,f,t+i*0.085,i===3?0.7:0.35,0.2)});return}
 if(k===true||k==='ok'){bell(c,1046.5,t,0.28,0.24);bell(c,1568,t+0.09,0.55,0.24);return}
 /* wrong (27 Nov 2026, softer): a quick, rounded 'bu-bum' falling a minor third, B flat to G, like a muted mallet */
 tone(c,{f:233,f2:220,t:t,d:0.14,v:0.2,type:'triangle',a:0.004});tone(c,{f:233,f2:220,t:t,d:0.12,v:0.07,type:'square',lp:650,a:0.004});tone(c,{f:116.5,t:t,d:0.12,v:0.12,a:0.004});
 tone(c,{f:196,f2:180,t:t+0.12,d:0.34,v:0.22,type:'triangle',a:0.004});tone(c,{f:196,f2:180,t:t+0.12,d:0.26,v:0.07,type:'square',lp:550,a:0.004});tone(c,{f:98,f2:92,t:t+0.12,d:0.3,v:0.14,a:0.004})};
document.addEventListener('pointerdown',function(){if(on())ac()},{capture:true,once:true});
var IC_ON='<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',IC_OFF='<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>';
function paint(b){var s=on();b.setAttribute('aria-pressed',s?'true':'false');b.title=s?'Sound on – click to mute':'Sound off – click to turn on';b.setAttribute('aria-label',s?'Sound on':'Sound off');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(s?IC_ON:IC_OFF)+'</svg>'}
function ui(){var w=document.querySelector('.lg-theme');if(!w||w.querySelector('.lg-snd'))return;var b=document.createElement('button');b.type='button';b.className='lg-snd';paint(b);
 b.addEventListener('click',function(e){e.stopPropagation();try{localStorage.setItem(K,on()?'off':'on')}catch(x){}paint(b);if(on())lgChime(true)});w.appendChild(b)}
window.addEventListener('storage',function(e){if(e.key===K){var b=document.querySelector('.lg-snd');if(b)paint(b)}});
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ui):ui()})();
