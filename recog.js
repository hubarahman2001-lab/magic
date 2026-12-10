/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shape recogniser: resamples a drawn stroke and compares it with built-in templates.
(function(G){
const N=64,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const plen=p=>{let d=0;for(let i=1;i<p.length;i++)d+=dist(p[i-1],p[i]);return d;};
function resample(pts,n){const q=pts.map(a=>({x:a.x,y:a.y})),I=plen(q)/(n-1),out=[{x:q[0].x,y:q[0].y}];let D=0;
  for(let i=1;i<q.length;i++){const d=dist(q[i-1],q[i]);if(d>0&&D+d>=I){const t=(I-D)/d,np={x:q[i-1].x+t*(q[i].x-q[i-1].x),y:q[i-1].y+t*(q[i].y-q[i-1].y)};out.push(np);q.splice(i,0,np);D=0;}else D+=d;}
  while(out.length<n)out.push({x:q[q.length-1].x,y:q[q.length-1].y});return out.slice(0,n);}
function bbox(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;p.forEach(q=>{a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x);d=Math.max(d,q.y);});return{x:a,y:b,w:c-a,h:d-b,cx:(a+c)/2,cy:(b+d)/2};}
function norm(p){const b=bbox(p),s=Math.max(b.w,b.h)||1;return p.map(q=>({x:(q.x-b.cx)/s,y:(q.y-b.cy)/s}));}
const gap=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=dist(a[i],b[i]);return s/a.length;};
const TAU=Math.PI*2,poly=(v,closed)=>{const o=[];for(let i=0;i<v.length-1;i++)for(let k=0;k<20;k++){const t=k/20;o.push({x:v[i][0]+(v[i+1][0]-v[i][0])*t,y:v[i][1]+(v[i+1][1]-v[i][1])*t});}o.push({x:v[v.length-1][0],y:v[v.length-1][1]});return o;};
const T=[];
function add(name,pts,closed){const base=norm(resample(pts,N));
  if(closed){for(const dir of[1,-1])for(let s=0;s<N;s+=4){const r=[];for(let i=0;i<N;i++)r.push(base[((dir>0?i:-i)+s+N*2)%N]);T.push({name,pts:r,closed:true});}}
  else{T.push({name,pts:base,closed:false});T.push({name,pts:base.slice().reverse(),closed:false});}}
{const c=[];for(let k=0;k<=96;k++){const a=k/96*TAU-Math.PI/2;c.push({x:Math.cos(a),y:Math.sin(a)});}add('flower',c,true);}
{const v=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i*Math.PI*4/5;v.push([Math.cos(a),Math.sin(a)]);}add('star',poly(v),true);
 const w=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.45:1;w.push([Math.cos(a)*r,Math.sin(a)*r]);}add('star',poly(w),true);}
{const h=[];for(let k=0;k<=96;k++){const t=k/96*TAU;h.push({x:16*Math.pow(Math.sin(t),3),y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))});}add('heart',h,true);}
for(const turns of[1.4,1.8,2.3,3])for(const m of[1,-1]){const s=[];for(let k=0;k<=120;k++){const t=k/120,a=t*TAU*turns;s.push({x:m*Math.cos(a)*(.04+t),y:Math.sin(a)*(.04+t)});}add('spiral',s,false);}
{const z=poly([[0,0],[.3,1],[.5,0],[.7,1],[1,0]]);add('storm',z,false);add('storm',z.map(p=>({x:p.x,y:1-p.y})),false);add('storm',z.map(p=>({x:p.y,y:p.x})),false);add('storm',z.map(p=>({x:1-p.y,y:p.x})),false);
 const l=poly([[0,0],[.9,.15],[.3,.5],[1,.7],[.2,1]]);add('storm',l,false);add('storm',l.map(p=>({x:p.y,y:p.x})),false);}
add('tree',poly([[.5,0],[1,1],[0,1],[.5,0]]),true);
G.recognize=function(raw){
  if(!raw||raw.length<8)return null;const L=plen(raw);if(L<90)return null;
  const b=bbox(raw),side=Math.max(b.w,b.h);
  const end=dist(raw[0],raw[raw.length-1]);
  if(end/L>.9&&L>140)return{name:'comet',score:0,box:b};
  const p=norm(resample(raw,N)),closed=end<side*.4;let best=null;
  for(const t of T){if(t.closed!==closed)continue;const d=gap(p,t.pts);if(!best||d<best.score)best={name:t.name,score:d};}
  if(!best||best.score>.17)return{name:null,score:best?best.score:1,box:b};
  best.box=b;return best;};
G.bbox=bbox;
})(window.MG=window.MG||{});
