/*
  "Can you brake in time?": the reaction-time game from our course presentation, adapted for the article.
  Full-page version: https://simao-g.github.io/can-you-brake/

  The driving scene, physics and sound are the same as in the full version. Changes for the article:
  - every element id starts with "bg-", so nothing clashes with the rest of the page;
  - colours and fonts come from css/style.css (the driving scene keeps its own colours);
  - results show the last round, the comparison chart and a short tally (no history table);
  - the space bar only stops page scrolling while a round is running;
  - a round is stopped if the game scrolls out of view or the reader switches tab.
  No libraries. Rounds are kept only while the page is open.
*/
(function () {
"use strict";
if (!document.getElementById("brake-game")) return;
const $=id=>document.getElementById("bg-"+id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Number(x).toFixed(2),m1=x=>Number(x).toFixed(1);
const cv=$('cv'),ctx=cv.getContext('2d'),game=$('screen');
const TTC=2.4,H_CAM=1.2,RAMP=.3;
const CONDS={dia:{l:'Day',A:10},noite:{l:'Night',A:10},chuva:{l:'Rain',A:7.5},nevoeiro:{l:'Fog',A:8.5}};
const DIF={facil:[1.4,1.8],normal:[.9,1.4],dificil:[.6,.9]};
const PCOL=['#b8403a','#2f5d8a','#d9d4c7','#3b3f45','#7a8a5a','#c9a227'];
const REFS=[
 {t:.29,l:'Autonomous vehicle (optimised)',s:'Autoware, after optimisation',c:'var(--ink)'},
 {t:.52,l:'Autonomous vehicle (typical)',s:'Autoware, measured average',c:'var(--ink)'},
 {t:.75,l:'Driver expecting the signal',s:'Green 2000',c:'var(--ink-2)'},
 {t:1.25,l:'Driver, unexpected signal',s:'Green 2000',c:'var(--ink-2)'},
 {t:1.5,l:'Driver taken by surprise',s:'Green 2000',c:'var(--ink-2)'}];
const HAZ=['pedestrian','fallen box','car pulling out of a side road','cyclist','dog','car in front brakes'];
const DECOYS=['pedestrian on the pavement','dog on the pavement','car waiting at a side road'];
const DEF_MSGS=[
 {de:'Messages',t:'Have you left yet? We’re all waiting for you 😅'},{de:'Messages',t:'Meeting moved to 3pm, ok?'},
 {de:'Messages',t:'Did you see the video I sent you??'},{de:'Parcels',t:'Your parcel is on its way'},
 {de:'Mum',t:'Call me when you can'},{de:'AI & Society group',t:'Who’s doing the slides?'},
 {de:'Class group',t:'Has anyone got yesterday’s notes?'},{de:'Calendar',t:'Assignment due tomorrow at 23:59'},
 {de:'Bank',t:'Purchase of €23.90 approved on card ending 4821'},{de:'Social media',t:'Rita commented on your post'},
 {de:'Email',t:'Lecturer: Re: question about the assignment'},{de:'Deliveries',t:'Your courier is 2 minutes away 🛵'},
 {de:'System',t:'Low battery: 10% remaining'},{de:'Dad',t:'Where are you?'},
 {de:'Maps',t:'Heavy traffic 2 km ahead'},{de:'Messages',t:'Answer!! It’s urgent'}];

let hist=[]; /* rounds are kept only while the page is open */
let st='idle',kmh=50,v=0,s=0,cond='dia',A=7,K=0,hzType=0,hzX=0,gap=0,vl=0,al=0,lead=false,sc=null,onset=0,waitS=0,rt=null,braking=false,crash=false,impact=0,last=0,W=0,H=0,dpr=1,nTimer=0,nextDecoy=0,nextCar=0,cars=[],decoys=[],parked=[],budget=1,sDue=0,newHaz=false,pitchV=0,jit=0,settle=0,sBrake=0,tBrake=0,bStats=null,brakeS=null,brakeT=0,dec=0,pitch=0;

/* ---------- drawing ---------- */
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;draw()}
const ro=new ResizeObserver(size);ro.observe(cv);
function P(X,Y,z){const f=H*.95,y0=H*.44-pitch-jit;return[W/2+f*(X+K*z*z)/z,y0+f*(H_CAM-Y)/z,f/z]}
function quad(a,b,c,d,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.fill()}
function strip(X1,X2,z1,z2,col){quad(P(X1,0,z2),P(X2,0,z2),P(X2,0,z1),P(X1,0,z1),col)}
const HX={};const hx=c=>HX[c]||(HX[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
function mix(a,b,k){if(k>=.999)return a;const p=hx(a),q=hx(b);return 'rgb('+p.map((x,i)=>Math.round(x*k+q[i]*(1-k))).join(',')+')'}
function vis(z){return cond==='nevoeiro'?Math.exp(-z/42):cond==='noite'?Math.min(.8,.8*Math.exp(-(z-4)/60)):cond==='chuva'?Math.exp(-z/130):1}
function box(X1,X2,Y1,Y2,z,col){const a=P(X1,Y2,z),b=P(X2,Y1,z);ctx.fillStyle=col;ctx.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}
function dot(X,Y,z,r,col){const p=P(X,Y,z);ctx.fillStyle=col;ctx.beginPath();ctx.arc(p[0],p[1],Math.max(1,r*p[2]),0,7);ctx.fill()}
function draw(){
 if(!W)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;
 const y0=H*.44-pitch-jit,fogC='#c4c9cd';
 let g=ctx.createLinearGradient(0,0,0,y0);
 const sky=cond==='noite'?['#03050b','#0d1526','#16213a']:cond==='chuva'?['#5d6670','#858e97','#a2a9b0']:cond==='nevoeiro'?[fogC,fogC,fogC]:['#3b4a6b','#d98b5f','#f3c27a'];
 g.addColorStop(0,sky[0]);g.addColorStop(.7,sky[1]);g.addColorStop(1,sky[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,y0+1);
 ctx.fillStyle=cond==='noite'?'#020304':cond==='nevoeiro'?fogC:cond==='chuva'?'#3d4a2f':'#4f6133';ctx.fillRect(0,y0,W,H-y0);
 if(cond==='dia'||cond==='chuva'){ctx.fillStyle=cond==='dia'?'#4d5a3c':'#59615c';ctx.beginPath();ctx.moveTo(0,y0);for(let i=0;i<=12;i++)ctx.lineTo(W*i/12,y0-H*(.03+.025*Math.sin(i*1.7)));ctx.lineTo(W,y0);ctx.fill()}
 const zs=[];for(let z=1.6;z<400;z=z*1.05+.3)zs.push(z);
 const grass=cond==='chuva'?'#3d4a2f':'#4f6133',asph=cond==='chuva'?'#2b2d30':'#3c3d40';
 const bgc=cond==='noite'?'#020304':cond==='nevoeiro'?fogC:'#5d6670';
 for(const[X1,X2,c]of[[-90,90,grass],[-6.2,2.6,'#8a8578'],[-5.25,1.75,asph],[-5.1,-4.98,'#e8e6df'],[1.48,1.6,'#e8e6df']])
  for(let i=zs.length-2;i>=0;i--){const z1=zs[i],z2=zs[i+1]*1.004+.02;strip(X1,X2,z1,z2,mix(c,bgc,vis(z1)))}
 const off=s%12;
 for(let z=12-off;z<160;z+=12){const z1=Math.max(1.6,z),z2=z+4;if(z2<=1.6)continue;strip(-1.82,-1.68,z1,z2,mix('#efe9d6',bgc,vis(z1)))}
 ctx.globalAlpha=1;
 const items=[];
 for(let z=25-(s%25);z<220;z+=25)items.push({z,t:'post',X:2.7},{z,t:'post',X:-6.7});
 for(let z=40-((s+13)%40);z<300;z+=40){const k=Math.floor((s+z)/40);items.push({z,t:'tree',X:(k%2?6:8),h:5+(k%3)},{z:z+20,t:'tree',X:-(k%2?10:12),h:6+(k%2)})}
 for(const c of cars)items.push({z:c.z,t:'car'});
 for(const d of decoys)items.push({z:d.ws-s,t:'decoy',k:d.k});
 for(const q of parked){const z=q.ws-s;if(z>1.7&&z<260)items.push({z,t:'park',c:q.c})}
 if(lead||st==='hazard'||st==='after')items.push({z:gap+1.6,t:'haz'});
 items.sort((a,b)=>b.z-a.z);
 for(const it of items){if(it.z<1.7)continue;ctx.globalAlpha=it.t==='haz'&&cond==='noite'?Math.min(1,vis(it.z)*1.8):vis(it.z);
  if(it.t==='post'){const a=P(it.X,1,it.z),b=P(it.X,0,it.z),w=Math.max(1,.12*a[2]);ctx.fillStyle='#f4f2ea';ctx.fillRect(a[0]-w/2,a[1],w,b[1]-a[1]);ctx.globalAlpha=Math.max(vis(it.z),cond==='noite'&&it.z<70?.9:0);ctx.fillStyle='#f2a400';ctx.fillRect(a[0]-w/2,a[1]+w*.6,w,w*1.2)}
  else if(it.t==='tree'){const b=P(it.X,0,it.z),t=P(it.X,it.h,it.z),sc=t[2],hh=b[1]-t[1];ctx.fillStyle='#4a3524';ctx.fillRect(b[0]-.2*sc,t[1]+hh*.55,.4*sc,hh*.45);ctx.fillStyle='#2f4a26';ctx.beginPath();ctx.ellipse(t[0],t[1]+hh*.35,1.8*sc,hh*.4,0,0,7);ctx.fill();ctx.fillStyle='#3f6332';ctx.beginPath();ctx.ellipse(t[0]-.5*sc,t[1]+hh*.3,1.1*sc,hh*.28,0,0,7);ctx.fill()}
  else if(it.t==='car')carFront(-3.5,it.z);
  else if(it.t==='decoy')drawDecoy(it.k,it.z);
  else if(it.t==='park'){shadow(2.9,it.z,1);carRear(2.9,it.z,false,it.c)}
  else drawHaz(it.z)}
 ctx.globalAlpha=1;
 if(cond==='chuva'){ctx.strokeStyle='rgba(220,230,240,.35)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<90;i++){const x=Math.random()*W,y=Math.random()*H*.85;ctx.moveTo(x,y);ctx.lineTo(x-4,y+18)}ctx.stroke()}
 drawDash();
 if(crash){ctx.fillStyle='rgba(232,37,26,.35)';ctx.fillRect(0,0,W,H)}
}
function shadow(X,z,w){const p=P(X,0,z);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(p[0],p[1],w*p[2],.12*p[2],0,0,7);ctx.fill()}
function person(x,z,shirt){box(x-.18,x-.04,0,.85,z,'#24283a');box(x+.04,x+.18,0,.85,z,'#24283a');box(x-.25,x+.25,.8,1.45,z,shirt);box(x-.25,x+.25,1.05,1.12,z,'#f4f2b0');dot(x,1.62,z,.14,'#e7b58f');const h=P(x,1.62,z);ctx.fillStyle='#2a1c14';ctx.beginPath();ctx.arc(h[0],h[1]-.04*h[2],.14*h[2],Math.PI,0);ctx.fill()}
function dog(x,z){box(x-.4,x+.3,.35,.62,z,'#8a5a33');box(x-.38,x-.3,0,.4,z,'#6b4426');box(x+.2,x+.28,0,.4,z,'#6b4426');box(x-.55,x-.32,.5,.78,z,'#8a5a33');box(x-.62,x-.5,.55,.65,z,'#1b1b1b');box(x+.3,x+.5,.55,.6,z,'#8a5a33')}
function carSide(x,z,col){box(x-2.2,x+2.2,.25,.95,z,col);box(x-1.2,x+1,.95,1.45,z,col);box(x-1.05,x-.15,1,1.38,z,'#a9c4e8');box(x,x+.85,1,1.38,z,'#a9c4e8');for(const wx of[-1.4,1.4])dot(x+wx,.32,z,.32,'#111');box(x-2.2,x-2.05,.6,.8,z,'#ffd25a')}
function carFront(x,z){box(x-.9,x+.9,.3,1,z,'#7d8a93');box(x-.75,x+.75,1,1.45,z,'#5d6870');box(x-.65,x+.65,1.03,1.38,z,'#26313a');const a=ctx.globalAlpha;ctx.globalAlpha=cond==='noite'||cond==='nevoeiro'?1:a;dot(x-.62,.7,z,cond==='noite'?.28:.12,'#fff6c8');dot(x+.62,.7,z,cond==='noite'?.28:.12,'#fff6c8');ctx.globalAlpha=a}
function carRear(x,z,on,col='#b8403a'){box(x-.9,x+.9,.3,1.05,z,col);box(x-.75,x+.75,1.05,1.48,z,col);box(x-.65,x+.65,1.08,1.42,z,'#26313a');box(x-.3,x+.3,.42,.55,z,'#f1f1f1');for(const sx of[-1,1])dot(x+sx*.72,.82,z,.07,'#222');const a=ctx.globalAlpha;ctx.globalAlpha=Math.max(a,on||cond==='noite'?1:a);for(const sx of[-1,1]){const p=P(x+sx*.72,.82,z);if(on){ctx.fillStyle='rgba(255,40,30,.35)';ctx.beginPath();ctx.arc(p[0],p[1],.45*p[2],0,7);ctx.fill()}ctx.fillStyle=on?'#ff2a1a':'#7a1410';ctx.beginPath();ctx.arc(p[0],p[1],.13*p[2],0,7);ctx.fill()}if(on)box(x-.18,x+.18,1.5,1.54,z,'#ff2a1a');ctx.globalAlpha=a}
function bike(x,z){for(const wx of[-.55,.55]){const p=P(x+wx,.35,z);ctx.strokeStyle='#111';ctx.lineWidth=Math.max(1,.06*p[2]);ctx.beginPath();ctx.arc(p[0],p[1],.33*p[2],0,7);ctx.stroke()}box(x-.5,x+.5,.55,.6,z,'#1f9e6a');box(x-.15,x+.2,.95,1.55,z,'#f0c020');dot(x+.1,1.7,z,.15,'#e7b58f');box(x-.08,x+.28,1.75,1.86,z,'#d23a2a')}
function drawHaz(z){
 const x=hzX;shadow(x,z,hzType===2?2.3:.7);
 if(hzType===0)person(x,z,'#d23a2a');else if(hzType===1){box(x-.45,x+.45,0,.55,z,'#b9864c');box(x-.45,x+.45,.45,.55,z,'#cf9c60');box(x-.06,x+.06,0,.55,z,'#d9c39a')}
 else if(hzType===2)carSide(x,z,'#1f5fbf');else if(hzType===3)bike(x,z);else if(hzType===4)dog(x,z);else carRear(0,z,st==='hazard'||st==='after')}
function drawDecoy(k,z){if(k===0){shadow(4.6,z,.6);person(4.6,z,'#3a7bd5')}else if(k===1){shadow(4.5,z,.6);dog(4.5,z)}else carSide(6,z,'#7a7f86')}
function drawDash(){
 const top=H*.84;ctx.fillStyle='#101114';ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,top+H*.02);ctx.quadraticCurveTo(W/2,top-H*.05,W,top+H*.02);ctx.lineTo(W,H);ctx.fill();
 ctx.fillStyle='#1c1e22';ctx.beginPath();ctx.ellipse(W*.32,H*1.02,W*.2,H*.13,0,Math.PI,0);ctx.fill();
 const cx=W*.32,cy=H*.985,r=Math.min(W*.06,H*.11);
 ctx.strokeStyle='#3a3d44';ctx.lineWidth=r*.12;ctx.beginPath();ctx.arc(cx,cy,r,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
 const kv=v*3.6;ctx.strokeStyle='#ffc400';ctx.beginPath();ctx.arc(cx,cy,r,Math.PI*1.1,Math.PI*1.1+Math.PI*.8*Math.min(1,kv/140));ctx.stroke();
 ctx.fillStyle='#fff';ctx.font=`700 ${Math.round(r*.55)}px "IBM Plex Sans",system-ui,sans-serif`;ctx.textAlign='center';ctx.fillText(Math.round(kv),cx,cy-r*.2);
 ctx.fillStyle='#9a9ca3';ctx.font=`600 ${Math.max(11,Math.round(r*.2))}px "IBM Plex Sans",system-ui,sans-serif`;ctx.fillText('km/h',cx,cy+r*.08);
 if(braking){ctx.fillStyle='#e8251a';ctx.beginPath();ctx.arc(W*.5,H*.95,Math.max(6,r*.15),0,7);ctx.fill()}
}

/* ---------- sound ---------- */
let ac=null,nb=null,eng=null,engG=null,rainS=null;
const sound=()=>$('som').checked&&ac;
function audioInit(){if(!$('som').checked)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();if(!nb){nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch(e){ac=null}}
function noise(dur,type,f,g0,loop){const t=ac.currentTime,src=ac.createBufferSource(),bf=ac.createBiquadFilter(),gg=ac.createGain();src.buffer=nb;src.loop=!!loop;bf.type=type;bf.frequency.value=f;gg.gain.setValueAtTime(g0,t);if(!loop)gg.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(bf).connect(gg).connect(ac.destination);src.start();if(!loop)src.stop(t+dur);return{src,gg}}
function engineOn(){if(!sound())return;try{eng=ac.createOscillator();const lp=ac.createBiquadFilter();engG=ac.createGain();eng.type='sawtooth';lp.type='lowpass';lp.frequency.value=320;engG.gain.value=.04;eng.connect(lp).connect(engG).connect(ac.destination);eng.start();if(cond==='chuva')rainS=noise(0,'highpass',1800,.035,true)}catch(e){}}
function engineOff(){try{const t=ac.currentTime;if(eng){engG.gain.setTargetAtTime(0,t,.15);eng.stop(t+1);eng=null}if(rainS){rainS.gg.gain.setTargetAtTime(0,t,.2);rainS.src.stop(t+1);rainS=null}}catch(e){}}
function brakeSndOn(){if(!sound())return;try{const t=ac.currentTime,src=ac.createBufferSource(),bf=ac.createBiquadFilter(),gg=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();src.buffer=nb;src.loop=true;bf.type='bandpass';bf.frequency.value=2300;bf.Q.value=.8;gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(.09,t+.08);lfo.type='square';lfo.frequency.value=13;lg.gain.value=.035;lfo.connect(lg).connect(gg.gain);src.connect(bf).connect(gg).connect(ac.destination);src.start();lfo.start();brakeS={src,gg,lfo}}catch(e){}}
function brakeSndOff(stopped){if(!brakeS||!ac)return;try{const t=ac.currentTime;brakeS.gg.gain.cancelScheduledValues(t);brakeS.gg.gain.setTargetAtTime(0,t,.03);brakeS.src.stop(t+.3);brakeS.lfo.stop(t+.3);if(stopped){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26)}}catch(e){}brakeS=null}
function ping(){if(!sound())return;try{const t=ac.currentTime;for(const[i,f]of[[0,880],[1,1320]].entries()){const o=ac.createOscillator(),gg=ac.createGain();o.frequency.value=f[1];gg.gain.setValueAtTime(.07,t+i*.12);gg.gain.exponentialRampToValueAtTime(.001,t+i*.12+.15);o.connect(gg).connect(ac.destination);o.start(t+i*.12);o.stop(t+i*.12+.16)}}catch(e){}}

/* ---------- physics ---------- */
function sim(t,v0,D0,vl0,al0,Ad){let vv=v0,vlv=vl0,g=D0,tr=0,ti=0;const dt=.002;while(ti<30){if(ti>=t)vv=Math.max(0,vv-Ad*Math.min(1,(ti-t)/RAMP)*dt);vlv=Math.max(0,vlv-al0*Math.min(1,ti/RAMP)*dt);g+=(vlv-vv)*dt;tr+=vv*dt;ti+=dt;if(g<=0)return{ok:false,tr,dr:Math.min(t,ti)*v0,vi:(vv-vlv)*3.6};if(vv===0)break}return{ok:true,tr,dr:Math.min(t*v0,tr),gap:g}}

/* ---------- game ---------- */
function start(){
 audioInit();
 kmh=+$('spd').value;rt=null;braking=false;crash=false;impact=0;cars=[];decoys=[];parked=[];s=0;dec=0;pitch=0;pitchV=0;jit=0;settle=0;bStats=null;
 cond=$('cond').value==='rnd'?['dia','noite','chuva','nevoeiro'][Math.floor(Math.random()*4)]:$('cond').value;A=CONDS[cond].A;
 const fogCap=cond==='nevoeiro'&&kmh>60;if(fogCap)kmh=60;v=kmh/3.6;
 const [b0,b1]=DIF[$('dif').value]||DIF.normal;budget=b0+Math.random()*(b1-b0);
 waitS=$('demo').checked?1+Math.random()*9:1+Math.random()*59;sDue=v*waitS;
 hzType=Math.floor(Math.random()*HAZ.length);lead=hzType===5;
 hzX=[1.9,-.2,3.2,1.9,1.9,0][hzType];
 if(lead){gap=v*budget+1;vl=v;al=0;sc={D0:gap,vl:v,al:A,A}}else{gap=v*(budget+RAMP/2)+v*v/(2*A)+1;vl=0;al=0;sc={D0:gap,vl:0,al:0,A}}
 const hazW=sDue+gap+1.6;for(let w=35+Math.random()*50;w<hazW+300;w+=45+Math.random()*110)if(Math.abs(w-hazW)>25)parked.push({ws:w,c:PCOL[Math.floor(Math.random()*PCOL.length)]});
 if([0,3,4].includes(hzType))parked.push({ws:hazW-1.3,c:PCOL[Math.floor(Math.random()*PCOL.length)]});
 const now=performance.now();last=now;nextDecoy=now+2500+Math.random()*6000;nextCar=now+1500+Math.random()*4000;st='driving';
 $('ovStart').hidden=true;$('ovMsg').hidden=true;game.classList.add('playing');
 game.scrollIntoView({block:'nearest'});game.focus({preventScroll:true}); /* article: bring the whole game on screen */
 $('hud').textContent=CONDS[cond].l+' · '+kmh+'\u00a0km/h'+(fogCap?' (reduced because of fog)':'');$('hud').style.display='block';
 engineOn();if($('distract').checked)scheduleNotif();
 requestAnimationFrame(loop);
}
function allMsgs(){return DEF_MSGS}
function scheduleNotif(){clearTimeout(nTimer);nTimer=setTimeout(()=>{if(st!=='driving'&&st!=='hazard')return;const l=allMsgs();if(l.length){const m=l[Math.floor(Math.random()*l.length)];$('nFrom').textContent=(m.de||'Messages')+' · now';$('nTxt').textContent=m.t;$('notif').classList.add('on');ping();setTimeout(()=>$('notif').classList.remove('on'),3500)}scheduleNotif()},3000+Math.random()*7000)}
function step(dt,tm){
 K=.0007*Math.sin(s/170)+.0004*Math.sin(s/61+1);
 for(const c of cars)c.z-=(v+12)*dt;cars=cars.filter(c=>c.z>1);
 if(tm>nextCar&&st==='driving'){cars.push({z:260});nextCar=tm+5000+Math.random()*8000}
 decoys=decoys.filter(d=>d.ws-s>1);
 if(st==='driving'){
  if($('decoys').checked&&tm>nextDecoy&&(sDue-s)/v>5&&!decoys.length){decoys.push({ws:s+75,k:Math.floor(Math.random()*DECOYS.length)});nextDecoy=tm+7000+Math.random()*9000}
  s+=v*dt;
  if(s>=sDue){st='hazard';onset=tm;newHaz=true;if(lead)al=sc.al}
 }else if(st==='hazard'){
  if(braking){dec=A*Math.min(1,Math.max(0,tm-brakeT)/(RAMP*1000));v=Math.max(0,v-dec*dt)}
  vl=Math.max(0,vl-al*Math.min(1,Math.max(0,tm-onset)/(RAMP*1000))*dt);const d=v*dt;s+=d;gap+=vl*dt-d;
  if(hzType===0)hzX=Math.max(-.2,hzX-1.6*dt);else if(hzType===2)hzX=Math.max(0,hzX-1.8*dt);else if(hzType===3)hzX=Math.max(.1,hzX-2.5*dt);else if(hzType===4)hzX=Math.max(0,hzX-3.5*dt);
  if(gap<=0&&!crash){crash=true;impact=(v-vl)*3.6;if(braking)bStats={t:(tm-brakeT)/1000,d:s-sBrake};v=0;brakeSndOff(false);if(sound())noise(.9,'lowpass',420,.7);pitchV+=H*.9;finish(tm)}
  else if(v===0&&!crash){if(braking)bStats={t:(tm-brakeT)/1000,d:s-sBrake};brakeSndOff(true);finish(tm)}
  else if(!braking&&tm-onset>8000)finish(tm);
 }
 /* car pitch: damped spring, dips under braking and rocks back when stopping */
 const target=braking&&v>0?H*.055*dec/10:0;
 pitchV+=(140*(target-pitch)-15*pitchV)*dt;pitch+=pitchV*dt;
}
function loop(now){
 let rem=Math.min(.25,Math.max(0,(now-last)/1000));const t0=now-rem*1000;let el=0;last=now;
 while(rem>1e-6){const h=Math.min(1/120,rem);el+=h;rem-=h;step(h,t0+el*1000)}
 if(newHaz){onset=now;newHaz=false} /* the timer starts on the frame where the hazard is drawn */
 jit=braking&&v>0?(Math.random()-.5)*H*.006:0;
 if(ac&&eng)try{eng.frequency.setTargetAtTime(28+v*3.2,ac.currentTime,.1)}catch(e){}
 draw();
 if(st==='driving'||st==='hazard'||(st==='after'&&now<settle))requestAnimationFrame(loop);
}
function press(t){
 if(st==='driving'){
  const d=decoys.find(d=>{const z=d.ws-s;return z>2&&z<55});
  clearTimeout(nTimer);engineOff();$('hud').style.display='none';
  if(d){st='after';addRow({res:'isco',haz:DECOYS[d.k],rt:null});showMsg('False alarm','You braked for: '+DECOYS[d.k]+'. There was no hazard. This is recorded as unnecessary braking.')}
  else{st='false';showMsg('You braked too early','There was no hazard yet. This round doesn’t count.')}
  return}
 if(st==='hazard'&&!braking){braking=true;brakeT=t;sBrake=s;rt=Math.max(0,(t-onset)/1000);brakeSndOn()}
}
/* article: stop a running round that the reader can no longer see */
function cancel(t,p){
 if(st!=='driving'&&st!=='hazard')return;
 st='false';clearTimeout(nTimer);$('notif').classList.remove('on');engineOff();$('hud').style.display='none';showMsg(t,p);
}
function addRow(o){const row={n:hist.length+1,kmh,cond,dis:$('distract').checked,wait:+waitS.toFixed(1),impact:0,sc,t:Date.now(),...o};hist.push(row);renderTally();render(row);return row}
function finish(tm){
 st='after';settle=(tm||performance.now())+1000;clearTimeout(nTimer);$('notif').classList.remove('on');engineOff();$('hud').style.display='none';draw();
 const row=addRow({need:+needT({kmh,sc}).toFixed(2),haz:HAZ[hzType],rt:rt==null?null:+rt.toFixed(3),res:rt==null?'nao':crash?'colisao':'parou',impact:Math.round(impact),gap:+Math.max(0,gap).toFixed(1),bt:bStats?+bStats.t.toFixed(2):null,bd:bStats?+bStats.d.toFixed(1):null});
 let t,p;
 if(rt==null){t='You didn’t brake';p='The car crashed without braking at all.'}
 else if(crash){t=fmt(rt)+'\u00a0s: collision';p='You braked, but still hit it at about '+row.impact+'\u00a0km/h.'}
 else{t=fmt(rt)+'\u00a0s: you stopped in time';p='You stopped '+m1(row.gap)+'\u00a0m from the hazard.'}
 if(row.bt!=null)p+=' Braking took '+m1(row.bt)+'\u00a0s over '+m1(row.bd)+'\u00a0m.';
 p+=' In this round, you needed to react in under '+fmt(row.need)+'\u00a0s to stop in time.';
 setTimeout(()=>showMsg(t,p),700);
}
function showMsg(t,p){game.classList.remove('playing');brakeSndOff(false);$('mT').textContent=t;$('mP').textContent=p;$('ovMsg').hidden=false}

/* ---------- results ---------- */
function needT(row){let lo=0,hi=4;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(outcome(m,row).ok)lo=m;else hi=m}return lo}
function outcome(t,row){const ms=row.kmh/3.6,c=row.sc||{D0:ms*TTC-1.6,vl:0,al:0,A:7};return sim(t,ms,c.D0,c.vl,c.al,c.A)}
function render(row){
 if(row.res==='isco'){$('rtBig').textContent='—';$('rtVerdict').textContent='False alarm: you braked for “'+row.haz+'”, which was not a hazard.';$('rtCtx').textContent='Autonomous vehicles have this problem too: it is called phantom braking.';return}
 const ms=row.kmh/3.6,c=row.sc||{D0:ms*TTC-1.6,vl:0,al:0,A:7},wall=c.D0+(c.al?c.vl*c.vl/(2*c.al):0);
 if(row.rt==null){$('rtBig').textContent='—';$('rtVerdict').textContent='You didn’t brake before the collision.'}
 else{$('rtBig').innerHTML=fmt(row.rt)+'<small>s</small>';
  $('rtVerdict').textContent=row.rt<.29?'Faster than every reference, including the machine.':row.rt<.52?'Between the two autonomous-vehicle reference values.':row.rt<.75?'Slower than the autonomous vehicle, but better than a typical alert driver.':row.rt<1.25?'In the range of a driver facing an unexpected signal.':'In the range of a driver taken by surprise, or slower.'}
 const av=outcome(.52,row),you=row.rt==null?null:outcome(row.rt,row);
 $('rtCtx').textContent='Conditions: '+(CONDS[row.cond]||CONDS.dia).l.toLowerCase()+', '+row.kmh+'\u00a0km/h ('+m1(ms)+'\u00a0m per second). '+(you?'While you reacted, you travelled '+m1(you.dr)+'\u00a0m without braking; the typical autonomous vehicle would travel '+m1(av.dr)+'\u00a0m. ':'')+(row.bt!=null?'Once you braked, the car '+(row.res==='colisao'?'hit the hazard after ':'stopped in ')+m1(row.bt)+'\u00a0s and '+m1(row.bd)+'\u00a0m. ':'')+(row.need!=null?'To stop in time you needed to react in under '+fmt(row.need)+'\u00a0s.':'');
 $('chartSub').textContent=(row.sc&&row.sc.vl?'The car in front braked '+m1(c.D0)+'\u00a0m ahead and stopped '+m1(wall-c.D0)+'\u00a0m further on.':'The hazard appeared '+m1(c.D0)+'\u00a0m ahead.')+' Distance travelled until stopping; the vertical line is where the hazard is.';
 const list=[...(row.rt==null?[]:[{l:'You',s:row.haz+(row.dis?', distracted':''),t:row.rt,c:'var(--you)',you:1}]),...REFS].map(r=>({...r,o:outcome(r.t,row)})).sort((a,b)=>a.t-b.t);
 const max=Math.max(wall*1.25,...list.map(r=>r.o.tr))*1.05;
 /* article: the outcome sits in its own column instead of on the bar; a collision is hatched, not coloured */
 $('rows').innerHTML=list.map(r=>{const o=r.o,end=o.tr,rx=Math.min(o.dr,end);
  return `<div class="row"><div class="lab"${r.you?' style="font-weight:700"':''}>${esc(r.l)} · ${fmt(r.t)}\u00a0s<span>${esc(r.s)}</span></div><div class="track"><div class="bar" style="width:${end/max*100}%"><i class="r" style="width:${end?rx/end*100:0}%;background:${r.c}"></i><i${o.ok?` style="flex:1;background:${r.c}"`:' class="x" style="flex:1"'}></i></div><div class="wall" style="left:${wall/max*100}%"></div></div><div class="out${o.ok?'':' hit'}">${o.ok?'stops '+m1(o.gap)+'\u00a0m short':'hits at '+Math.max(1,Math.round(o.vi))+'\u00a0km/h'}</div></div>`}).join('');
}
function renderTally(){
 const val=hist.filter(r=>r.rt!=null).map(r=>r.rt),avg=val.length?val.reduce((a,b)=>a+b,0)/val.length:null;
 $('tally').innerHTML=hist.length?[['Rounds',hist.length],['Average',avg==null?'—':fmt(avg)+'\u00a0s'],['Best',val.length?fmt(Math.min(...val))+'\u00a0s':'—'],['Collisions',hist.filter(r=>r.res==='colisao'||r.res==='nao').length],['False alarms',hist.filter(r=>r.res==='isco').length]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join(''):'';
 $('res').hidden=!hist.length;
}

/* ---------- controls ---------- */
$('goBtn').onclick=start;$('againBtn').onclick=start;
$('setBtn').onclick=()=>{$('ovMsg').hidden=true;$('ovStart').hidden=false;st='idle';cars=[];decoys=[];lead=false;draw()};
/* article: space only stops the page from scrolling during a round, or when the game itself has focus */
addEventListener('keydown',e=>{if(e.code!=='Space')return;if(st==='driving'||st==='hazard'){e.preventDefault();press(performance.now())}else if(e.target===game)e.preventDefault()});
$('brakeBtn').addEventListener('pointerdown',e=>{e.preventDefault();press(performance.now())});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{for(const e of es)if(e.intersectionRatio<.5)cancel('Round stopped','The game scrolled out of view, so this round doesn’t count.')},{threshold:[0,.5]}).observe(game);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel('Round stopped','You left the page, so this round doesn’t count.')});
document.fonts&&document.fonts.ready.then(draw);
})();
