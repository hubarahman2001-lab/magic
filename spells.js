/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// The spells: each one is drawn on the canvas with additive light, no pictures or libraries.
(function(G){
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-Math.pow(1-clamp(t,0,1),3),eb=t=>{t=clamp(t,0,1);const c=1.8;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const sprites={};
function spr(h,s=70,l=62){const k=h+'/'+s+'/'+l;if(sprites[k])return sprites[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'hsla('+h+',100%,96%,1)');g.addColorStop(.2,'hsla('+h+','+s+'%,'+l+'%,.75)');g.addColorStop(.55,'hsla('+h+','+s+'%,'+(l-14)+'%,.18)');g.addColorStop(1,'hsla('+h+','+s+'%,'+l+'%,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return sprites[k]=c;}
G.spr=spr;
// ----- particles -----
const P=[];
G.spark=(x,y,o={})=>{if(P.length>3200)return;P.push({x,y,vx:o.vx||0,vy:o.vy||0,life:0,max:o.life||rnd(.6,1.4),size:o.size||rnd(8,18),h:o.h??rnd(35,60),g:o.g||0,d:o.d??.98,s:o.s??70,l:o.l??62,a:o.a??1,tw:o.tw||0});};
G.burst=(x,y,n,o={})=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(o.v0||40,o.v1||220);G.spark(x,y,Object.assign({},o,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,h:o.h==null?rnd(30,60):o.h+rnd(-12,12)}));}};
function drawParticles(c,dt){c.globalCompositeOperation='lighter';for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;if(p.life>=p.max){P.splice(i,1);continue;}
  p.vx*=Math.pow(p.d,dt*60);p.vy=p.vy*Math.pow(p.d,dt*60)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=p.life/p.max,a=p.a*(1-q)*(p.tw?.6+.4*Math.sin(p.life*p.tw):1),sz=p.size*(1-q*.5);
  c.globalAlpha=clamp(a,0,1);c.drawImage(spr(Math.round(p.h/6)*6,p.s,p.l),p.x-sz,p.y-sz,sz*2,sz*2);}c.globalAlpha=1;}
function flare(c,x,y,r,h,a=1){c.globalCompositeOperation='lighter';c.globalAlpha=a;c.drawImage(spr(h),x-r,y-r,r*2,r*2);c.strokeStyle='hsla('+h+',100%,92%,'+(.8*a)+')';c.lineWidth=1.6;c.beginPath();c.moveTo(x-r*1.5,y);c.lineTo(x+r*1.5,y);c.moveTo(x,y-r*1.5);c.lineTo(x,y+r*1.5);c.stroke();c.globalAlpha=1;}
const spells=[];
G.spells=spells;
G.clear=()=>{spells.length=0;P.length=0;};
G.frame=(c,dt,W,H)=>{for(let i=spells.length-1;i>=0;i--){const s=spells[i];s.t+=dt;if(s.t>s.life){spells.splice(i,1);continue;}c.save();s.draw(c,dt,s.t,W,H);c.restore();}drawParticles(c,dt);};
const cast=(f,life)=>(cx,cy,sz,box,pts)=>{const s={t:0,life};f(s,cx,cy,sz,box,pts);spells.push(s);return s;};
const NAMES=['Lyra Minor','Aurora','Vega’s Crown','Stella Nova','Astra','Cygnus Wing','The Silver Fox','Orion’s Lantern'];

// 1. circle -> a flower blooms
G.flower=cast((s,cx,cy,sz)=>{const r=Math.max(40,sz*.5),hue=[335,20,285,48,200][(Math.random()*5)|0],n=10,bend=rnd(-.3,.3)*r;s.draw=(c,dt,t)=>{
  const fade=1-clamp((t-8)/1.4,0,1),sw=Math.sin(t*1.3)*.04,gx=cx+bend,gy=cy+r*2.4;c.translate(cx,cy);c.rotate(sw);c.translate(-cx,-cy);
  const sp=eo(t/.9);c.globalAlpha=fade;c.strokeStyle='hsl(125,60%,'+(38+8*Math.sin(t))+'%)';c.lineWidth=Math.max(4,r*.09);c.lineCap='round';c.beginPath();c.moveTo(cx,cy);
  for(let k=1;k<=24;k++){const q=k/24*sp,x=lerp(lerp(cx,cx+bend*1.4,q),lerp(cx+bend*1.4,gx,q),q),y=lerp(cy,gy,q);c.lineTo(x,y);}c.stroke();
  for(const sd of[-1,1]){const lt=eb((t-.5)/.8);if(lt>0){const lx=lerp(cx,gx,.55)+bend*.3,ly=lerp(cy,gy,.55);c.save();c.translate(lx,ly);c.rotate(sd*.9);c.scale(lt,lt);c.fillStyle='hsl(130,55%,42%)';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(sd*r*.5,-r*.35,sd*r*.9,-r*.05);c.quadraticCurveTo(sd*r*.45,r*.18,0,0);c.fill();c.restore();}}
  const o=eb((t-.8)/1.4);c.globalCompositeOperation='lighter';c.globalAlpha=fade*.5*o;c.drawImage(spr(hue),cx-r*2,cy-r*2,r*4,r*4);c.globalCompositeOperation='source-over';c.globalAlpha=fade;
  for(let ring=0;ring<2;ring++){const m=ring?8:n,L=r*(ring?.62:1)*o,w=ring?.55:.48,off=ring?TAU/16:0;for(let i=0;i<m;i++){const a=i/m*TAU+off+t*.05*(ring?-1:1);c.save();c.translate(cx,cy);c.rotate(a);
    const g=c.createRadialGradient(0,0,0,L*.8,0,L*.8);g.addColorStop(0,'hsl('+hue+',90%,'+(ring?78:66)+'%)');g.addColorStop(1,'hsl('+(hue+14)+',95%,'+(ring?90:80)+'%)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.55,-L*w,L,0);c.quadraticCurveTo(L*.55,L*w,0,0);c.fill();c.strokeStyle='hsla('+hue+',90%,96%,.45)';c.lineWidth=1.5;c.stroke();c.restore();}}
  if(o>0){c.fillStyle='hsl(46,95%,58%)';c.beginPath();c.arc(cx,cy,r*.2*o,0,TAU);c.fill();c.fillStyle='hsl(36,90%,40%)';for(let i=0;i<9;i++){const a=i*2.4;c.beginPath();c.arc(cx+Math.cos(a)*r*.11*o,cy+Math.sin(a)*r*.11*o,r*.022,0,TAU);c.fill();}}
  if(t>.9&&Math.random()<dt*20*fade)G.spark(cx+rnd(-r,r),cy+rnd(-r,r),{vy:rnd(-60,-20),vx:rnd(-20,20),h:hue+rnd(-10,30),size:rnd(6,12),life:rnd(1,2)});
  if(t>8.1&&t<8.2)G.burst(cx,cy,40,{h:hue,v1:160,life:1.6,g:30});};
 if(G.onCast)G.onCast('flower');},9.6);

// 2. star -> a constellation
G.star=cast((s,cx,cy,sz)=>{const R=Math.max(60,sz*.55),pts=[];for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*4/5;pts.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R]);}pts.push(pts[0]);
  const extra=[[cx-R*1.5,cy-R*.4],[cx+R*1.55,cy+R*.2],[cx+R*.7,cy-R*1.5],[cx-R*.9,cy+R*1.4]];extra.forEach((e,i)=>pts.push(e));
  const label=NAMES[(Math.random()*NAMES.length)|0];s.draw=(c,dt,t,W,H)=>{const fade=1-clamp((t-7.5)/1.5,0,1);c.globalCompositeOperation='lighter';
  [[cx-R*.6,cy,'260'],[cx+R*.7,cy+R*.3,'200'],[cx,cy-R*.7,'310']].forEach(([x,y,h])=>{c.globalAlpha=.22*eo(t/1.5)*fade;c.drawImage(spr(+h,80,55),x-R*1.4,y-R*1.4,R*2.8,R*2.8);});
  const segs=[[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[1,7],[0,8],[2,9]],prog=clamp(t/2.2,0,1)*segs.length;c.globalAlpha=fade;c.strokeStyle='rgba(190,215,255,.7)';c.lineWidth=1.6;c.beginPath();
  segs.forEach(([i,j],k)=>{const q=clamp(prog-k,0,1);if(q<=0)return;c.moveTo(pts[i][0],pts[i][1]);c.lineTo(lerp(pts[i][0],pts[j][0],q),lerp(pts[i][1],pts[j][1],q));});c.stroke();
  pts.forEach((p,i)=>{const k=eb((t-i*.18)/.5);if(k>0){const tw=.75+.25*Math.sin(t*3+i*1.7);flare(c,p[0],p[1],(i<5?18:11)*k*tw,i%2?215:45,fade);}});
  c.globalCompositeOperation='source-over';c.globalAlpha=eo((t-2)/1.2)*fade;c.fillStyle='#ffe9a8';c.font='italic 30px Almendra,serif';c.textAlign='center';c.shadowColor='#ffd36b';c.shadowBlur=14;c.fillText(label,cx,cy+R*1.9);
  if(t>3&&Math.random()<dt*.9){const y=rnd(0,H*.5),x=rnd(W*.2,W);for(let i=0;i<22;i++)G.spark(x-i*10,y+i*5,{vx:-420,vy:210,size:12-i*.4,h:210,life:.55,d:1});}};
  if(G.onCast)G.onCast('star');},9);

// 3. heart -> butterflies
G.heart=cast((s,cx,cy,sz,box,pts)=>{const R=Math.max(70,sz*1.1),B=Array.from({length:14},(_,i)=>({a:rnd(0,TAU),r:rnd(.3,1),sp:rnd(.5,1.2),ph:rnd(0,TAU),h:[330,345,10,28,290,320][i%6],x:cx,y:cy,fa:0,lx:cx,ly:cy}));
  s.draw=(c,dt,t)=>{const fade=1-clamp((t-8)/1.5,0,1);
   if(pts&&t<1.4){c.globalCompositeOperation='lighter';c.globalAlpha=(1-t/1.4)*(.6+.4*Math.sin(t*14));c.strokeStyle='hsl(340,100%,72%)';c.shadowColor='#ff5c93';c.shadowBlur=22;c.lineWidth=5;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.shadowBlur=0;}
   c.globalCompositeOperation='source-over';
   B.forEach((b,i)=>{if(t<.5+i*.06)return;const age=t-.5-i*.06,rr=R*(.25+eo(age/2)*1.4*b.r)*(1+.18*Math.sin(t*b.sp+b.ph)),a=b.a+t*b.sp*.7;b.lx=b.x;b.ly=b.y;
    b.x=cx+Math.cos(a)*rr*1.3+Math.sin(t*1.9+b.ph)*18;b.y=cy+Math.sin(a*1.3)*rr*.85-age*(t>6?60:12);
    const hd=Math.atan2(b.y-b.ly,b.x-b.lx)+Math.PI/2,fl=Math.sin(t*(16+i)+b.ph),w=Math.abs(fl)*.85+.15,sc=(.8+b.r*.5)*(R/110+.4)*.5;
    if(Math.random()<dt*14)G.spark(b.x,b.y,{h:b.h,size:7,life:.9,vy:12,vx:rnd(-8,8)});
    c.save();c.globalAlpha=fade;c.translate(b.x,b.y);c.rotate(hd);c.scale(sc,sc);
    for(const sd of[-1,1]){c.save();c.scale(sd*w,1);const g=c.createLinearGradient(0,0,30,0);g.addColorStop(0,'hsl('+b.h+',95%,72%)');g.addColorStop(1,'hsl('+(b.h+25)+',95%,86%)');c.fillStyle=g;c.beginPath();c.moveTo(2,-3);c.bezierCurveTo(26,-34,48,-16,34,2);c.bezierCurveTo(46,16,24,28,2,6);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(30,-10,3.4,0,TAU);c.arc(26,12,2.4,0,TAU);c.fill();c.restore();}
    c.fillStyle='#3a1630';c.beginPath();c.ellipse(0,0,2.6,11,0,0,TAU);c.fill();c.restore();});
   c.globalCompositeOperation='lighter';const pk=eo(t/.7)*(1-eo((t-1)/1));if(pk>0.01){c.globalAlpha=pk;c.drawImage(spr(340),cx-R*1.4,cy-R*1.4,R*2.8,R*2.8);}};
  if(G.onCast)G.onCast('heart');},9.6);

// 4. spiral -> a galaxy
G.spiral=cast((s,cx,cy,sz)=>{const R=Math.max(80,sz*1.05),N=900,S=Array.from({length:N},()=>{const arm=(Math.random()*3)|0,rho=Math.pow(Math.random(),.65),th=arm*TAU/3+rho*5.2+rnd(-.28,.28)*(1.4-rho);return{rho,th,h:lerp(48,265,Math.pow(rho,.8))+rnd(-18,18),sz:rnd(5,13)*(1.1-rho*.5),y:rnd(-.05,.05)};});
  s.draw=(c,dt,t)=>{const grow=eo(t/1.4),col=1-eo((t-8)/1.2),sc=R*grow*(1+.06*Math.sin(t*2)*(t>8?3:0))*(t>8?Math.max(.05,1-eo((t-8)/1.2)):1),gx=cx+Math.sin(t*.4)*8,gy=cy+Math.cos(t*.35)*6;
   c.globalCompositeOperation='lighter';c.globalAlpha=.55*grow*col;c.drawImage(spr(35,90,65),gx-sc*.7,gy-sc*.7,sc*1.4,sc*1.4);c.globalAlpha=.3*grow*col;c.drawImage(spr(265,90,55),gx-sc*1.4,gy-sc*1.1,sc*2.8,sc*2.2);
   for(const p of S){const a=p.th+t*(1.4/(.25+p.rho)),x=gx+Math.cos(a)*p.rho*sc*1.35,y=gy+Math.sin(a)*p.rho*sc*.55+p.y*sc*.2;c.globalAlpha=.7*col*(.5+.5*Math.sin(t*3+p.th*9));const z=p.sz*grow;c.drawImage(spr(Math.round(p.h/6)*6),x-z,y-z,z*2,z*2);}
   if(t>8.9&&t<9)G.burst(gx,gy,50,{h:45,v1:260,life:1.2});};
  if(G.onCast)G.onCast('spiral');},10);

// 5. zigzag -> a storm, then a rainbow
G.storm=cast((s,cx,cy,sz,box)=>{const W0=Math.max(220,box.w*1.4),top=Math.max(70,box.y-40),ground=Math.min(innerHeight-40,Math.max(box.y+box.h+120,top+sz*2)),bolts=[],drops=Array.from({length:170},()=>({x:rnd(-.5,.5),y:Math.random(),v:rnd(.8,1.3)}));let next=.6,flash=0;
  const bolt=(x0,y0,x1,y1,d,out)=>{const mx=(x0+x1)/2+rnd(-1,1)*Math.hypot(x1-x0,y1-y0)*.28,my=(y0+y1)/2;if(d<=0||Math.hypot(x1-x0,y1-y0)<14){out.push([x0,y0,x1,y1]);return;}bolt(x0,y0,mx,my,d-1,out);bolt(mx,my,x1,y1,d-1,out);if(Math.random()<.22)bolt(mx,my,mx+rnd(-1,1)*90,my+rnd(40,120),d-2,out);};
  s.draw=(c,dt,t,W,H)=>{const fade=1-clamp((t-8)/1.2,0,1),gr=eo(t/.8);c.globalCompositeOperation='source-over';
   for(let i=0;i<9;i++){const bx=cx+(i-4)*W0*.12,by=top+Math.sin(i*1.7+t*.8)*8+(i%2)*14,r=W0*.1*(1+.25*Math.sin(i*2.3))*gr;const g=c.createRadialGradient(bx,by,0,bx,by,r);g.addColorStop(0,'rgba(70,60,120,'+.95*fade+')');g.addColorStop(1,'rgba(30,26,70,0)');c.fillStyle=g;c.fillRect(bx-r,by-r,r*2,r*2);}
   if(t>.5&&t<6){c.globalCompositeOperation='lighter';c.strokeStyle='rgba(170,200,255,.55)';c.lineWidth=1.6;c.beginPath();drops.forEach(d=>{d.y+=dt*d.v*1.3;if(d.y>1)d.y-=1;const x=cx+d.x*W0+d.y*40,y=top+30+d.y*(ground-top-30);c.moveTo(x,y);c.lineTo(x-4,y-17);});c.stroke();}
   if(t>.6&&t<6&&t>next){next=t+rnd(.5,1.1);flash=.2;const out=[];const bx=cx+rnd(-.35,.35)*W0;bolt(bx,top+30,bx+rnd(-60,60),ground,5,out);bolts.push({segs:out,t:0});G.onThunder&&G.onThunder();}
   for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.t+=dt;if(b.t>.35){bolts.splice(i,1);continue;}c.globalCompositeOperation='lighter';c.globalAlpha=1-b.t/.35;c.shadowColor='#8cb5ff';c.shadowBlur=26;c.strokeStyle='#cfe2ff';c.lineWidth=7;c.beginPath();b.segs.forEach(q=>{c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);});c.stroke();c.shadowBlur=0;c.strokeStyle='#fff';c.lineWidth=2.4;c.stroke();c.globalAlpha=1;}
   if(flash>0){flash-=dt;c.globalCompositeOperation='lighter';c.fillStyle='rgba(150,180,255,'+clamp(flash*1.2,0,.28)+')';c.fillRect(0,0,W,H);}
   const rb=eo((t-5.2)/1.2)*fade;if(rb>0){const rr=W0*.55,ry=ground+30;c.globalCompositeOperation='lighter';c.globalAlpha=rb*.55;c.lineWidth=9;['#ff5b6b','#ff9a4d','#ffd84d','#6be07f','#5bc8ff','#7a7dff','#c26bff'].forEach((col,i)=>{c.strokeStyle=col;c.beginPath();c.arc(cx,ry,rr-i*9,Math.PI,TAU);c.stroke();});c.globalAlpha=1;}};
  if(G.onCast)G.onCast('storm');},9.4);

// 6. triangle -> a glowing tree
G.tree=cast((s,cx,cy,sz,box)=>{const bw=Math.max(130,box.w),bh=Math.max(150,box.h),base=box.y+box.h,bobs=Array.from({length:16},()=>({u:Math.random(),v:Math.random(),h:[0,40,200,330,280][(Math.random()*5)|0],ph:rnd(0,TAU)}));
  s.draw=(c,dt,t,W,H)=>{const fade=1-clamp((t-8)/1.4,0,1),tr=eo(t/.5);c.globalCompositeOperation='source-over';c.globalAlpha=fade;c.fillStyle='#7a4a2a';c.fillRect(cx-bw*.05,base-bh*.1*tr,bw*.1,bh*.1*tr+4);
   for(let i=0;i<3;i++){const k=eo((t-.4-i*.5)/.8);if(k<=0)continue;const w=bw*(1-i*.24)*.62*k,h=bh*.5*k,y1=base-bh*.08-i*bh*.27,x=cx;c.beginPath();c.moveTo(x,y1-h);c.lineTo(x+w,y1);c.quadraticCurveTo(x+w*.5,y1+h*.06,x,y1+h*.04);c.quadraticCurveTo(x-w*.5,y1+h*.06,x-w,y1);c.closePath();const g=c.createLinearGradient(0,y1-h,0,y1);g.addColorStop(0,'#33b66c');g.addColorStop(1,'#0d5a3d');c.fillStyle=g;c.shadowColor='#5dffa0';c.shadowBlur=18;c.fill();c.shadowBlur=0;c.strokeStyle='rgba(220,255,230,.5)';c.lineWidth=2;c.stroke();}
   c.globalCompositeOperation='lighter';bobs.forEach((b,i)=>{const k=eb((t-1.6-i*.08)/.5);if(k<=0)return;const row=b.u,y=base-bh*.1-bh*(.12+b.v*.62),half=bw*.3*(1-(base-y)/bh*.95),x=cx+(row*2-1)*half;c.globalAlpha=fade*(.6+.4*Math.sin(t*3+b.ph));c.drawImage(spr(b.h,95,60),x-12*k,y-12*k,24*k,24*k);});
   const sk=eb((t-2.6)/.6);if(sk>0)flare(c,cx,base-bh*.1-bh*.86,24*sk*(.85+.15*Math.sin(t*4)),48,fade);
   if(t>2&&Math.random()<dt*26*fade)G.spark(cx+rnd(-bw*.6,bw*.6),base-bh*1.05,{vy:rnd(40,90),vx:rnd(-20,20),h:200,s:30,l:92,size:rnd(4,8),life:rnd(1.5,2.6),tw:9});};
  if(G.onCast)G.onCast('tree');},9.4);

// 7. a straight line -> a comet
G.comet=cast((s,cx,cy,sz,box,pts)=>{const a=pts?pts[0]:{x:cx-100,y:cy},b=pts?pts[pts.length-1]:{x:cx+100,y:cy},ang=Math.atan2(b.y-a.y,b.x-a.x),sp=1250;let x=b.x,y=b.y,gone=false;
  s.draw=(c,dt,t,W,H)=>{x+=Math.cos(ang)*sp*dt;y+=Math.sin(ang)*sp*dt;if(x<-200||x>W+200||y<-200||y>H+200)gone=true;if(!gone){for(let k=0;k<5;k++){G.spark(x-Math.cos(ang)*k*10,y-Math.sin(ang)*k*10,{h:(t*260+k*40)%360,size:rnd(10,20),life:rnd(.5,1.1),vx:rnd(-30,30),vy:rnd(-30,30),d:.94});}
   G.spark(x,y,{h:200,s:30,l:96,size:30,life:.12});c.globalCompositeOperation='lighter';flare(c,x,y,26,205);}else if(t>2)s.life=0;};
  if(G.onCast)G.onCast('comet');},3.5);

// nothing matched
G.fizzle=(x,y)=>{G.burst(x,y,22,{h:260,s:15,l:70,v1:90,life:.9,g:-20,size:10});if(G.onCast)G.onCast('fizzle');};
})(window.MG=window.MG||{});
