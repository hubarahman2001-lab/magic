/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
(function(){
const MG=window.MG,$=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const cv=$('#cv'),c=cv.getContext('2d'),vid=$('#vid');
let W=0,H=0,stars=[];
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';c.setTransform(d,0,0,d,0,0);
  stars=Array.from({length:Math.round(W*H/5500)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.3,p:Math.random()*TAU,s:Math.random()*2+.6}));}
addEventListener('resize',resize);resize();

// ---------- sound ----------
let AC=null,soundOn=true;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==='suspended')AC.resume();return AC;}
function tone(f,t0,dur,vol,type='sine'){const a=audio();if(!a||!soundOn)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,a.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol,a.currentTime+t0+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+dur);o.connect(g);g.connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+dur+.05);}
const PENT=[0,2,4,7,9,12,14,16];
function arp(base,n,gap=.09,type='sine'){for(let i=0;i<n;i++)tone(base*Math.pow(2,PENT[i%8]/12),i*gap,1.1,.07,type);}
MG.onCast=name=>{if(name==='flower')arp(330,5);else if(name==='star')arp(440,7,.12,'triangle');else if(name==='heart'){tone(392,0,.8,.08);tone(523,.15,.9,.08);tone(659,.3,1.1,.08);}
  else if(name==='spiral'){for(let i=0;i<9;i++)tone(220*Math.pow(2,i/7),i*.07,.7,.05,'triangle');}else if(name==='tree'){arp(262,6,.1,'triangle');}else if(name==='comet'){const a=audio();if(!a||!soundOn)return;const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(300,a.currentTime);o.frequency.exponentialRampToValueAtTime(2400,a.currentTime+.8);g.gain.setValueAtTime(.06,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.9);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+1);}
  else if(name==='fizzle'){tone(180,0,.25,.05,'sawtooth');tone(130,.12,.3,.05,'sawtooth');}};
MG.onThunder=()=>{const a=audio();if(!a||!soundOn)return;const n=a.sampleRate*.9,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.04*(Math.random()*2-1))/1.04;d[i]=l*4*Math.pow(1-i/n,2);}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=260;const g=a.createGain();g.gain.value=.9;s.connect(f);f.connect(g);g.connect(a.destination);s.start();};

// ---------- the spell book ----------
const BOOK=[['flower','Flower','<circle cx="20" cy="20" r="12"/>'],['star','Stars','<path d="M20 5l4 11h12L26 23l4 12-10-7-10 7 4-12L4 16h12z" transform="translate(0 0)"/>'],['heart','Butterflies','<path d="M20 34C8 25 5 17 9 11c4-5 9-3 11 2 2-5 7-7 11-2 4 6 1 14-11 23z"/>'],['spiral','Galaxy','<path d="M20 20c0-2 3-2 3 1s-5 4-7 0 3-9 9-7 8 10 2 15-15 3-17-5"/>'],['storm','Storm','<path d="M6 30l8-20 6 20 6-20 8 20"/>'],['tree','Tree','<path d="M20 5l11 24H9z"/><path d="M20 29v7"/>'],['comet','Comet','<path d="M6 32L33 8M33 8l-8 1M33 8l-1 8"/>']];
const book=$('#book');
BOOK.forEach(([k,n,svg])=>{const b=document.createElement('button');b.dataset.k=k;b.setAttribute('aria-label','Cast '+n);b.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>'+n;b.onclick=()=>{audio();demo(k);};book.appendChild(b);});
{const s=document.createElement('i');s.className='sep';book.appendChild(s);
 const cl=document.createElement('button');cl.setAttribute('aria-label','Clear the sky');cl.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 32L28 12M26 8l6 6M12 8v6M9 11h6M32 26v6M29 29h6"/></svg>Clear';cl.onclick=()=>MG.clear();book.appendChild(cl);
 const sn=document.createElement('button');sn.id='snd';sn.setAttribute('aria-label','Sound on or off');sn.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16v8h6l9 7V9l-9 7H7z"/><path id="sw" d="M27 15a7 7 0 0 1 0 10M31 11a12 12 0 0 1 0 18"/></svg>Sound';sn.onclick=()=>{soundOn=!soundOn;$('#sw').style.opacity=soundOn?1:0;audio();};book.appendChild(sn);}
function demoPath(k,cx,cy,r){const o=[],n=80;
  if(k==='heart'){for(let i=0;i<=n;i++){const t=i/n*TAU;o.push({x:cx+16*Math.pow(Math.sin(t),3)*r/17,y:cy-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*r/17});}}
  else if(k==='comet'){for(let i=0;i<=20;i++)o.push({x:cx-r+i*r/10,y:cy+r*.4-i*r/25});}
  else for(let i=0;i<=n;i++){const a=i/n*TAU;o.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r});}
  return o;}
function demo(k){const cx=W/2+(Math.random()-.5)*W*.2,cy=H*.4,r=Math.min(W,H)*.17,pts=demoPath(k,cx,cy,r),box=MG.bbox(pts);release(k,pts,box,true);}

// ---------- camera and hand tracking ----------
const MP_VER='0.4.1675469240',CDNS=['https://cdn.jsdelivr.net/npm/@mediapipe/hands@'+MP_VER+'/','https://unpkg.com/@mediapipe/hands@'+MP_VER+'/'];
let camOn=false,model=null,busy=false,raw=[];
const status=(t,k)=>{$('#stxt').textContent=t;$('#status').className='pill'+(k?' '+k:'');};
let toastT=0;function toast(t,ms=3200){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms);}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no();};document.head.appendChild(s);});}
async function startCamera(){
  try{status('Asking for camera');const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});vid.srcObject=st;await vid.play();camOn=true;}
  catch(e){status('No camera · use the mouse','err');toast('No camera found. You can draw with the mouse or your finger.');return;}
  status('Loading hand tracking');
  for(const b of CDNS){try{if(typeof Hands==='undefined')await loadScript(b+'hands.js');const h=new Hands({locateFile:f=>b+f});h.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.5});h.onResults(r=>{raw=r.multiHandLandmarks||[];});await h.initialize();model=h;break;}catch(e){}}
  if(!model){status('Hand tracking blocked · use the mouse','err');return;}
  status('Show your hand · pinch to write','ok');
  (async function pump(){if(model&&vid.readyState>=2&&!busy){busy=true;try{await model.send({image:vid});}catch(e){}busy=false;}requestAnimationFrame(pump);})();
}
function camRect(){const vw=vid.videoWidth||1280,vh=vid.videoHeight||720,s=Math.max(W/vw,H/vh),dw=vw*s,dh=vh*s;return{ox:(W-dw)/2,oy:(H-dh)/2,dw,dh};}
$('#goCam').onclick=()=>{audio();$('#intro').classList.add('off');startCamera();};
$('#goMouse').onclick=()=>{audio();$('#intro').classList.add('off');status('Draw with the mouse or your finger','ok');};

// ---------- writing ----------
let stroke=null,ghosts=[],wand={x:W/2,y:H/2,on:false,pinch:false,lost:0},pinching=false;
function begin(x,y){stroke={pts:[{x,y}],t:0};}
function add(x,y){if(!stroke)return;const l=stroke.pts[stroke.pts.length-1];if(Math.hypot(x-l.x,y-l.y)>5)stroke.pts.push({x,y});}
function end(){if(!stroke)return;const pts=stroke.pts;stroke=null;if(pts.length<8){return;}
  const r=MG.recognize(pts);if(!r){return;}ghosts.push({pts,t:0});
  if(!r.name){MG.fizzle(r.box.cx,r.box.cy);toast('Not a spell I know. Try a circle, star, heart, spiral, zigzag, triangle or a line.');return;}
  release(r.name,pts,r.box);}
function release(name,pts,box,isDemo){
  const f=MG[name==='comet'?'comet':name];const sz=Math.max(box.w,box.h);
  // the ink turns into sparks
  if(!isDemo)for(let i=0;i<pts.length;i+=2)MG.spark(pts[i].x,pts[i].y,{vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,h:45,size:10,life:.8});
  document.querySelectorAll('#book button').forEach(b=>{b.classList.toggle('on',b.dataset.k===name);});setTimeout(()=>document.querySelectorAll('#book button.on').forEach(b=>b.classList.remove('on')),900);
  f(box.cx,box.cy,sz,box,pts);}
// mouse and touch
cv.addEventListener('pointerdown',e=>{audio();cv.setPointerCapture(e.pointerId);wand.x=e.clientX;wand.y=e.clientY;wand.on=true;begin(e.clientX,e.clientY);});
cv.addEventListener('pointermove',e=>{wand.x=e.clientX;wand.y=e.clientY;wand.on=true;if(stroke&&!model)add(e.clientX,e.clientY);});
const up=()=>{if(!model)end();};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// hand: pinch to write
function readHand(dt){
  if(!raw.length){wand.lost+=dt;if(pinching&&wand.lost>.25){pinching=false;end();}if(wand.lost>.6&&model)wand.on=false;return;}
  const lm=raw[0],m=camRect(),P=i=>({x:m.ox+(1-lm[i].x)*m.dw,y:m.oy+lm[i].y*m.dh}),sz=Math.hypot(lm[0].x-lm[9].x,lm[0].y-lm[9].y)||.2,pd=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y)/sz;
  const a=P(4),b=P(8);wand.lost=0;wand.on=true;
  const pin=pinching?pd<.5:pd<.32,tx=pin?(a.x+b.x)/2:b.x,ty=pin?(a.y+b.y)/2:b.y,k=1-Math.exp(-dt*26);wand.x=lerp(wand.x,tx,k);wand.y=lerp(wand.y,ty,k);
  if(pin&&!pinching){pinching=true;begin(wand.x,wand.y);}else if(!pin&&pinching){pinching=false;end();}
  if(pinching)add(wand.x,wand.y);wand.pinch=pinching;}

// ---------- drawing ----------
function background(t){
  if(camOn&&vid.readyState>=2){const m=camRect();c.save();c.translate(m.ox+m.dw,m.oy);c.scale(-1,1);c.drawImage(vid,0,0,m.dw,m.dh);c.restore();c.fillStyle='rgba(10,6,44,.5)';c.fillRect(0,0,W,H);}
  else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a0733');g.addColorStop(.6,'#1d1260');g.addColorStop(1,'#3a1a6e');c.fillStyle=g;c.fillRect(0,0,W,H);}
  const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(5,3,30,0)');v.addColorStop(1,'rgba(5,3,30,.65)');c.fillStyle=v;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';stars.forEach(s=>{c.globalAlpha=(.35+.35*Math.sin(t*s.s+s.p))*(camOn?.6:1);c.fillStyle='#dfe6ff';c.fillRect(s.x,s.y,s.r,s.r);});c.globalAlpha=1;c.globalCompositeOperation='source-over';}
function ink(pts,a){if(pts.length<2)return;c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  [[22,.12,'#ff9f5a'],[10,.35,'#ffd36b'],[3.2,1,'#fff6d8']].forEach(([w,al,col])=>{c.globalAlpha=al*a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();});c.globalAlpha=1;}
let last=performance.now(),T=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  if(model)readHand(dt);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;background(T);
  MG.frame(c,dt,W,H);
  c.globalCompositeOperation='source-over';
  for(let i=ghosts.length-1;i>=0;i--){const g=ghosts[i];g.t+=dt;if(g.t>.7){ghosts.splice(i,1);continue;}ink(g.pts,1-g.t/.7);}
  if(stroke)ink(stroke.pts,1);
  if(wand.on){c.globalCompositeOperation='lighter';c.globalAlpha=stroke?1:.75;const r=stroke?26:18;c.drawImage(MG.spr(45),wand.x-r,wand.y-r,r*2,r*2);c.globalAlpha=1;
    if(Math.random()<dt*(stroke?60:16))MG.spark(wand.x+(Math.random()-.5)*8,wand.y+(Math.random()-.5)*8,{vx:(Math.random()-.5)*40,vy:Math.random()*30,h:40+Math.random()*30,size:6+Math.random()*6,life:.7,g:40});}
  c.globalCompositeOperation='source-over';requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.__magic={demo,recognize:MG.recognize,setRaw:r=>{raw=r;model=model||{fake:true};},stroke:(pts)=>{begin(pts[0].x,pts[0].y);pts.forEach(p=>add(p.x,p.y));stroke.pts=pts.slice();const m=model;model=null;end();model=m;}};
})();
