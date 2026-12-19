(()=>{
// ---------- shared helpers ----------
const DPR=()=>Math.min(2,window.devicePixelRatio||1);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const C={};const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
function readColors(){for(const k of['ink','mute','line','card','hot','cold','ok','bg','note']){probe.style.color=`var(--${k})`;C[k]=getComputedStyle(probe).color}}
readColors();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{readColors();labs.forEach(l=>l.dirty=true)});
const FONT='"IBM Plex Sans","Noto Sans TC","PingFang TC",sans-serif',MONO='"IBM Plex Mono",ui-monospace,monospace';
const alpha=(col,a)=>col.replace(/^rgb\(([^)]+)\)$/,`rgba($1,${a})`).replace(/^rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)$/,`rgba($1,$2,$3,${a})`);
const labs=[];const REG={};
function Lab(sec,o={}){
 const L={sec,ratio:o.ratio||.56,min:o.min||260,max:o.max||440,dirty:true,vis:false,t:0};
 const cv=document.createElement('canvas');sec.appendChild(cv);L.cv=cv;L.ctx=cv.getContext('2d');
 L.ctl=document.createElement('div');L.ctl.className='ctl';sec.appendChild(L.ctl);
 L.outEl=document.createElement('div');L.outEl.className='out';L.outEl.setAttribute('aria-live','polite');sec.appendChild(L.outEl);
 if(o.hint){const h=document.createElement('div');h.className='hint';h.textContent=o.hint;sec.appendChild(h)}
 cv.setAttribute('role','img');cv.setAttribute('aria-label',o.label||'互動實驗');
 L.size=()=>{const W=sec.clientWidth,H=Math.round(clamp(W*L.ratio,L.min,L.max)),d=DPR();cv.width=W*d;cv.height=H*d;cv.style.height=H+'px';L.W=W;L.H=H;L.ctx.setTransform(d,0,0,d,0,0);L.dirty=true;L.onSize&&L.onSize()};
 L.out=t=>{if(L._o!==t){L._o=t;L.outEl.textContent=t}};
 L.btn=(label,fn,pressed)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);b.onclick=()=>{fn(b);L.dirty=true};return b};
 L.grp=(items,val,fn,aria)=>{const g=document.createElement('div');g.className='grp';g.setAttribute('role','group');if(aria)g.setAttribute('aria-label',aria);const bs=items.map(([k,l])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.setAttribute('aria-pressed',k===val);b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(k);L.dirty=true};g.appendChild(b);return b});L.ctl.appendChild(g);return g};
 L.range=(label,min,max,step,val,fn,fmt)=>{const lb=document.createElement('label');const r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=val;const s=document.createElement('span');const upd=()=>{s.textContent=fmt?fmt(+r.value):r.value};upd();r.oninput=()=>{upd();fn(+r.value);L.dirty=true};lb.append(label,r,s);L.ctl.appendChild(lb);return r};
 L.add=b=>{L.ctl.appendChild(b);return b};
 L.ptr=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 labs.push(L);return L;
}
function arrow(ctx,x1,y1,x2,y2,h=6){const a=Math.atan2(y2-y1,x2-x1);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-h*Math.cos(a-.45),y2-h*Math.sin(a-.45));ctx.lineTo(x2-h*Math.cos(a+.45),y2-h*Math.sin(a+.45));ctx.closePath();ctx.fill()}
function text(ctx,s,x,y,o={}){ctx.font=`${o.w||400} ${o.size||13}px ${o.mono?MONO:FONT}`;ctx.fillStyle=o.col||C.ink;ctx.textAlign=o.align||'left';ctx.textBaseline=o.base||'alphabetic';ctx.fillText(s,x,y)}
function needle(ctx,x,y,len,ang,w=5){ // ang: radians from screen-up, clockwise
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);
 ctx.fillStyle=C.hot;ctx.beginPath();ctx.moveTo(0,-len);ctx.lineTo(w,0);ctx.lineTo(-w,0);ctx.closePath();ctx.fill();
 ctx.fillStyle=C.mute;ctx.beginPath();ctx.moveTo(0,len);ctx.lineTo(w,0);ctx.lineTo(-w,0);ctx.closePath();ctx.fill();
 ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(0,0,2.5,0,7);ctx.fill();ctx.restore()}

// ---------- LAB 1: field lines / iron filings ----------
REG.field=sec=>{const L=Lab(sec,{ratio:.58,label:'兩塊條形磁鐵與周圍鐵屑排列的模擬',hint:'拖動磁鐵移動；點兩下磁鐵可以把它掉頭。'});if(!L)return;
 let mode='filings',showB=true;
 const M=[{x:.3,y:.5,a:0},{x:.72,y:.5,a:0}];
 let pts=[];
 L.onSize=()=>{pts=[];let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const step=Math.max(9,L.W/80);for(let y=step/2;y<L.H;y+=step)for(let x=step/2;x<L.W;x+=step)pts.push([x+(rnd()-.5)*step*.9,y+(rnd()-.5)*step*.9])};
 const hl=()=>L.W*.09,th=()=>Math.max(16,L.W*.045);
 const mags=()=>M.slice(0,showB?2:1);
 function poles(){const P=[];for(const m of mags()){const cx=m.x*L.W,cy=m.y*L.H,h=hl()*.82;P.push([cx+h*Math.cos(m.a),cy+h*Math.sin(m.a),1],[cx-h*Math.cos(m.a),cy-h*Math.sin(m.a),-1])}return P}
 function B(x,y,P){let bx=0,by=0;for(const[px,py,q]of P){const dx=x-px,dy=y-py;let r2=dx*dx+dy*dy;r2=Math.max(r2,25);const r3=r2*Math.sqrt(r2);bx+=q*dx/r3;by+=q*dy/r3}return[bx,by]}
 function inside(m,x,y,pad=0){const cx=m.x*L.W,cy=m.y*L.H,dx=x-cx,dy=y-cy,c=Math.cos(-m.a),s=Math.sin(-m.a),u=dx*c-dy*s,v=dx*s+dy*c;return Math.abs(u)<hl()+pad&&Math.abs(v)<th()/2+pad}
 L.add(L.btn('翻轉磁鐵 A',()=>{M[0].a+=Math.PI}));
 const bB=L.add(L.btn('翻轉磁鐵 B',()=>{M[1].a+=Math.PI}));
 L.add(L.btn('磁鐵 B',b=>{showB=!showB;b.setAttribute('aria-pressed',showB);bB.disabled=!showB},true));
 L.grp([['filings','鐵屑'],['lines','磁力線']],mode,k=>mode=k,'顯示方式');
 let drag=null;
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);const ms=mags();for(let i=ms.length-1;i>=0;i--)if(inside(ms[i],p.x,p.y,8)){drag={i,dx:p.x-ms[i].x*L.W,dy:p.y-ms[i].y*L.H};L.cv.setPointerCapture(e.pointerId);e.preventDefault();return}});
 L.cv.addEventListener('pointermove',e=>{if(!drag)return;const p=L.ptr(e);const m=M[drag.i];m.x=clamp((p.x-drag.dx)/L.W,.1,.9);m.y=clamp((p.y-drag.dy)/L.H,.12,.88);drag.moved=true;L.dirty=true});
 const end=e=>{if(!drag)return;const now=performance.now();if(!drag.moved){if(L._lt&&now-L._lt.t<380&&L._lt.i===drag.i){M[drag.i].a+=Math.PI;L._lt=null;L.dirty=true}else L._lt={t:now,i:drag.i}}drag=null};
 L.cv.addEventListener('pointerup',end);L.cv.addEventListener('pointercancel',end);
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const P=poles(),ms=mags();
  if(mode==='filings'){ctx.strokeStyle=C.ink;ctx.lineWidth=1.1;for(const[x,y]of pts){if(ms.some(m=>inside(m,x,y,3)))continue;const[bx,by]=B(x,y,P);const mag=Math.hypot(bx,by);if(!mag)continue;const a=clamp(.25+Math.log10(mag*4e4)*.28,.08,.95);const l=3.4;ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(x-bx/mag*l,y-by/mag*l);ctx.lineTo(x+bx/mag*l,y+by/mag*l);ctx.stroke()}ctx.globalAlpha=1}
  else{ctx.strokeStyle=C.ink;ctx.fillStyle=C.ink;ctx.lineWidth=1;const npl=P.filter(p=>p[2]>0);const nl=14;for(const[px,py]of npl)for(let k=0;k<nl;k++){const a0=(k+.5)/nl*Math.PI*2;let x=px+7*Math.cos(a0),y=py+7*Math.sin(a0);ctx.globalAlpha=.75;ctx.beginPath();ctx.moveTo(x,y);let arrowAt=0;for(let s=0;s<1600;s++){const[bx,by]=B(x,y,P);const m=Math.hypot(bx,by);if(!m)break;const st=2.5;const mx=x+bx/m*st/2,my=y+by/m*st/2;const[bx2,by2]=B(mx,my,P);const m2=Math.hypot(bx2,by2);x+=bx2/m2*st;y+=by2/m2*st;ctx.lineTo(x,y);if(x<-40||y<-40||x>W+40||y>H+40)break;if(P.some(p=>p[2]<0&&Math.hypot(x-p[0],y-p[1])<6))break;if(s===60){arrowAt=[x,y,bx2/m2,by2/m2]}}ctx.stroke();if(arrowAt){const[ax,ay,ux,uy]=arrowAt;arrow(ctx,ax-ux*4,ay-uy*4,ax+ux*2,ay+uy*2,5)}}ctx.globalAlpha=1}
  for(const m of ms){ctx.save();ctx.translate(m.x*W,m.y*H);ctx.rotate(m.a);const h=hl(),t=th();ctx.fillStyle=C.hot;ctx.fillRect(0,-t/2,h,t);ctx.fillStyle=C.cold;ctx.fillRect(-h,-t/2,h,t);ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.strokeRect(-h,-t/2,2*h,t);ctx.rotate(-m.a);const c=Math.cos(m.a),s=Math.sin(m.a);text(ctx,'N',h*.55*c,h*.55*s,{col:'#fff',w:500,size:14,align:'center',base:'middle'});text(ctx,'S',-h*.55*c,-h*.55*s,{col:'#fff',w:500,size:14,align:'center',base:'middle'});ctx.restore()}
  text(ctx,'A',ms[0].x*W,ms[0].y*H-th()/2-8,{col:C.mute,mono:1,size:11,align:'center'});if(showB)text(ctx,'B',M[1].x*W,M[1].y*H-th()/2-8,{col:C.mute,mono:1,size:11,align:'center'});
  if(!showB)L.out('一塊磁鐵：磁力線從 N 極出發，繞到 S 極，兩端最密，所以兩極吸力最強。');
  else{let best=1e9,pair=null;const pa=P.slice(0,2),pb=P.slice(2);for(const a of pa)for(const b of pb){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<best){best=d;pair=[a,b]}}
   if(best>W*.45)L.out('兩塊磁鐵離得遠，各自的磁力線互不干擾。把它們拖近一點。');
   else if(pair[0][2]===pair[1][2])L.out(`同極相對（${pair[0][2]>0?'N 對 N':'S 對 S'}）：磁力線互相推開，中間出現沒有鐵屑的空白，兩塊磁鐵互相排斥。`);
   else L.out('異極相對（N 對 S）：磁力線從一塊的 N 極直接連到另一塊的 S 極，兩塊磁鐵互相吸引。');}
 };
};

// ---------- LAB 2: Oersted ----------
REG.oersted=sec=>{const L=Lab(sec,{ratio:.56,label:'俯視圖：通電導線放在磁針上方或下方，磁針偏轉',hint:'俯視圖，上方是北。右下角小圖是從南邊看過去的截面：圓圈是導線周圍的磁力線。'});if(!L)return;
 let on=true,dir=1,pos='above',I=6;let th=0,om=0;
 L.add(L.btn('通電',b=>{on=!on;b.setAttribute('aria-pressed',on);b.textContent=on?'通電':'斷電'},true));
 L.grp([[1,'電流 南→北'],[-1,'電流 北→南']],dir,k=>dir=k,'電流方向');
 L.grp([['above','導線在磁針上方'],['below','導線在磁針下方']],pos,k=>pos=k,'導線位置');
 L.range('電流大小',1,10,1,I,v=>I=v);
 const target=()=>{if(!on)return 0;const s=(pos==='above'?-1:1)*dir;return Math.atan2(s*I*.2,1)};
 L.step=dt=>{const t=target();om+=(-(th-t)*40-om*6)*dt;th+=om*dt;if(Math.abs(om)>1e-3||Math.abs(th-t)>1e-3)L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);
  const cx=W*.4,cy=H*.5,R=Math.min(H*.36,W*.25);
  const wireW=Math.max(16,R*.22);
  const drawWire=(over)=>{ctx.save();if(over){ctx.globalAlpha=.55;ctx.fillStyle=C.hot;ctx.fillRect(cx-wireW/2,10,wireW,H-20);ctx.globalAlpha=1;ctx.strokeStyle=C.ink;ctx.strokeRect(cx-wireW/2,10,wireW,H-20)}else{ctx.setLineDash([5,4]);ctx.strokeStyle=C.mute;ctx.strokeRect(cx-wireW/2,10,wireW,H-20)}ctx.restore();
   if(on){ctx.fillStyle=over?'#fff':C.hot;const ph=(-L.t*60*dir)%30;for(let y=10+((ph%30)+30)%30;y<H-14;y+=30){const yy=y;ctx.beginPath();if(dir>0){ctx.moveTo(cx,yy-6);ctx.lineTo(cx+5,yy+3);ctx.lineTo(cx-5,yy+3)}else{ctx.moveTo(cx,yy+6);ctx.lineTo(cx+5,yy-3);ctx.lineTo(cx-5,yy-3)}ctx.fill()}}};
  if(pos==='below')drawWire(false);
  ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.stroke();
  ctx.strokeStyle=C.line;for(let k=0;k<36;k++){const a=k/36*Math.PI*2,l=k%9===0?10:5;ctx.beginPath();ctx.moveTo(cx+Math.sin(a)*R,cy-Math.cos(a)*R);ctx.lineTo(cx+Math.sin(a)*(R-l),cy-Math.cos(a)*(R-l));ctx.stroke()}
  [['北',0],['東',1],['南',2],['西',3]].forEach(([s,k])=>{const a=k*Math.PI/2;text(ctx,s,cx+Math.sin(a)*(R+14),cy-Math.cos(a)*(R+14),{align:'center',base:'middle',col:C.mute,size:13})});
  needle(ctx,cx,cy,R*.82,th,Math.max(4,R*.07));
  if(pos==='above')drawWire(true);
  // inset: section seen from the south
  const ix=W*.76,iy=H*.5,iw=Math.min(W*.2,H*.42);ctx.strokeStyle=C.line;ctx.strokeRect(ix-iw/2,iy-iw*.75,iw,iw*1.5);
  text(ctx,'從南邊看',ix,iy-iw*.75-6,{align:'center',size:11,col:C.mute});
  const wy=iy+(pos==='above'?-iw*.42:iw*.42),ny=iy;
  if(on){ctx.strokeStyle=C.mute;ctx.fillStyle=C.mute;for(const r of[iw*.2,iw*.34,iw*.48]){ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(ix,wy,r,0,7);ctx.stroke();const cw=dir>0;const a=Math.PI/2*(pos==='above'?1:-1);const px=ix+r*Math.cos(a),py=wy+r*Math.sin(a);const tx=-Math.sin(a)*(cw?1:-1),ty=Math.cos(a)*(cw?1:-1);ctx.globalAlpha=1;arrow(ctx,px-tx*5,py-ty*5,px+tx*4,py+ty*4,5)}}
  ctx.strokeStyle=C.ink;ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(ix,wy,iw*.09,0,7);ctx.fill();ctx.stroke();
  if(on){if(dir>0){const k=iw*.055;ctx.beginPath();ctx.moveTo(ix-k,wy-k);ctx.lineTo(ix+k,wy+k);ctx.moveTo(ix+k,wy-k);ctx.lineTo(ix-k,wy+k);ctx.stroke()}else{ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(ix,wy,2.5,0,7);ctx.fill()}}
  ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(ix-iw*.32,ny);ctx.lineTo(ix+iw*.32,ny);ctx.stroke();text(ctx,'磁針',ix,ny+14,{align:'center',size:11,col:C.mute});
  text(ctx,'西',ix-iw/2+6,iy+iw*.75-6,{size:11,col:C.mute});text(ctx,'東',ix+iw/2-6,iy+iw*.75-6,{size:11,col:C.mute,align:'right'});
  const deg=Math.round(Math.abs(th)*180/Math.PI);
  if(!on)L.out('沒有電流：磁針只受地磁影響，指北極指向北方。');
  else L.out(`指北極偏向${th<0?'西':'東'} ${deg}°。${pos==='above'?'導線在上方':'導線在下方'}、電流${dir>0?'由南向北':'由北向南'}。電流越大，偏得越多，這就是檢流計的原理。`);
 };
};

// ---------- LAB 3: electromagnet ----------
REG.emag=sec=>{const L=Lab(sec,{ratio:.5,min:250,label:'電磁鐵側視圖：線圈繞在鐵芯上，兩端吊著迴紋針',hint:'把電流拉到 0 就是斷電。比較軟鐵和鋼斷電後的差別。'});if(!L)return;
 let I=1,N=200,core='soft',dir=1,resid=0,hang=[0,0];const falling=[];let floor=[0,0];
 L.range('電流',0,2,.1,I,v=>I=v,v=>v.toFixed(1)+' A');
 L.range('圈數',20,400,20,N,v=>N=v,v=>v+' 圈');
 L.grp([['none','無鐵芯'],['soft','軟鐵芯'],['steel','鋼芯']],core,k=>{core=k;resid=0},'鐵芯');
 L.add(L.btn('電流反向',()=>{dir=-dir}));
 L.add(L.btn('撿回迴紋針',()=>{floor=[0,0]}));
 const mu={none:1,soft:40,steel:15};
 function Mag(){const live=dir*N*I*mu[core];if(core==='steel'){if(live!==0&&(Math.abs(live*.5)>Math.abs(resid)||Math.sign(live)!==Math.sign(resid)&&Math.abs(live)>Math.abs(resid)))resid=live*.5;return live!==0?live:resid}return live}
 L.step=dt=>{const m=Mag();const want=Math.min(8,Math.floor(Math.abs(m)/1300));for(const s of[0,1]){if(hang[s]>want){for(let k=want;k<hang[s];k++)falling.push({s,k,y:0,v:0});hang[s]=want;L.dirty=true}else if(hang[s]<want){floor[s]-=Math.min(want-hang[s],floor[s]);hang[s]=want;L.dirty=true}}
  for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.v+=1400*dt;f.y+=f.v*dt;L.dirty=true;if(f.y>L.H){falling.splice(i,1);floor[f.s]++}}
  if(I>0)L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const m=Mag(),cy=H*.34,x0=W*.27,x1=W*.73,ch=Math.max(18,H*.09);
  const strength=Math.abs(m),rightN=m>0;
  // field lines
  const nl=Math.min(5,Math.ceil(strength/2500));ctx.strokeStyle=C.mute;ctx.fillStyle=C.mute;ctx.lineWidth=1;
  for(let k=1;k<=nl;k++){const ry=ch*.5+k*H*.05,rx=(x1-x0)/2+k*W*.03;ctx.globalAlpha=clamp(strength/8000,.15,.6);ctx.beginPath();ctx.ellipse(W/2,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();const dirx=rightN?-1:1;arrow(ctx,W/2-dirx*5,cy-ry,W/2+dirx*5,cy-ry,5)}
  ctx.globalAlpha=1;
  // core
  if(core!=='none'){ctx.fillStyle=core==='soft'?alpha(C.mute,.35):alpha(C.cold,.35);ctx.strokeStyle=C.ink;ctx.fillRect(x0,cy-ch/2,x1-x0,ch);ctx.strokeRect(x0,cy-ch/2,x1-x0,ch)}
  // coil
  const turns=Math.round(6+N/400*22);ctx.strokeStyle=I>0?C.hot:C.ink;ctx.lineWidth=1.4;for(let k=0;k<turns;k++){const x=x0+(x1-x0)*.12+(x1-x0)*.76*k/(turns-1);ctx.beginPath();ctx.ellipse(x,cy,3,ch*.78,0,0,Math.PI*2);ctx.stroke()}
  // wires to battery
  const bx=W/2,by=H*.62;ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0+(x1-x0)*.12,cy+ch*.78);ctx.lineTo(x0+(x1-x0)*.12,by);ctx.lineTo(bx-14,by);ctx.moveTo(bx+14,by);ctx.lineTo(x0+(x1-x0)*.88,by);ctx.lineTo(x0+(x1-x0)*.88,cy+ch*.78);ctx.stroke();
  ctx.lineWidth=2;const pl=dir>0?-1:1;ctx.beginPath();ctx.moveTo(bx-6*pl,by-12);ctx.lineTo(bx-6*pl,by+12);ctx.moveTo(bx+6*pl,by-6);ctx.lineTo(bx+6*pl,by+6);ctx.stroke();ctx.lineWidth=1;
  text(ctx,I>0?`${I.toFixed(1)} A`:'斷電',bx,by+28,{align:'center',size:12,col:C.mute,mono:1});
  if(I>0){ctx.fillStyle=C.hot;const ph=(L.t*.6)%1;for(let k=0;k<4;k++){const f=(k/4+ph*dir+1)%1;const xx=x0+(x1-x0)*.12+((x1-x0)*.76)*f;arrow(ctx,xx-dir*4,by,xx+dir*4,by,5)}}
  // poles
  if(strength>150){text(ctx,rightN?'S':'N',x0-14,cy,{align:'right',base:'middle',size:16,w:500,col:rightN?C.cold:C.hot});text(ctx,rightN?'N':'S',x1+14,cy,{base:'middle',size:16,w:500,col:rightN?C.hot:C.cold})}
  // clips
  const clip=(x,y)=>{ctx.strokeStyle=C.ink;ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect?ctx.roundRect(x-4,y,8,16,4):ctx.rect(x-4,y,8,16);ctx.stroke()};
  for(const s of[0,1]){const ex=s?x1-6:x0+6;for(let k=0;k<hang[s];k++)clip(ex,cy+ch/2+k*14);}
  for(const f of falling){const ex=f.s?x1-6:x0+6;clip(ex,cy+ch/2+f.k*14+f.y)}
  for(const s of[0,1]){const ex=s?x1+20:x0-20;for(let k=0;k<floor[s];k++){ctx.save();ctx.translate(ex+(k%4)*10*(s?1:-1),H-8-Math.floor(k/4)*5);ctx.rotate(Math.PI/2);clip(0,-8);ctx.restore()}}
  ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(0,H-2);ctx.lineTo(W,H-2);ctx.stroke();
  const n=hang[0];
  let msg;if(core==='none')msg=I>0?`沒有鐵芯：只有線圈的磁力很弱，${n?`吊得起 ${n} 根迴紋針`:'吊不起迴紋針'}。放進軟鐵芯看看。`:'斷電了。';
  else if(I===0)msg=core==='steel'?(n>0?`鋼芯斷電後還留著磁性，仍吊著 ${n} 根。這就是做永久磁鐵的方法。`:'鋼芯留下的磁性太弱，吊不住迴紋針。先通大一點的電流，再斷電看看。'):'軟鐵芯一斷電就失去磁性，迴紋針全掉下來了。';
  else msg=`每一端吊得起約 ${n} 根迴紋針。${rightN?'右端':'左端'}是 N 極。${core==='steel'?'鋼比軟鐵難磁化，但斷電後會保留磁性。':'電流或圈數加倍，磁力也大約加倍。'}`;
  L.out(msg)};
};

// ---------- LAB 4: Faraday induction ----------
REG.induct=sec=>{const L=Lab(sec,{ratio:.52,min:260,label:'磁鐵推進線圈時，檢流計指針偏轉的模擬',hint:'左右拖動磁鐵。快快推、慢慢推、停住不動，各看一次指針。'});if(!L)return;
 let x=.18,pol=1,N=200,auto=false,ph=0,prevPhi=null,emf=0,nd=0,nv=0;const hist=[];
 const coil=[.56,.8],cxc=(coil[0]+coil[1])/2,a=.12,y0=.42;
 L.add(L.btn('磁鐵掉頭',()=>{pol=-pol;prevPhi=null}));
 L.grp([[50,'50 圈'],[200,'200 圈'],[400,'400 圈']],N,k=>N=k,'線圈圈數');
 const ab=L.add(L.btn('自動推拉',b=>{auto=!auto;b.setAttribute('aria-pressed',auto)},false));
 const phi=xx=>{const u=(xx-cxc)/a;return pol*Math.pow(1+u*u,-1.5)};
 let drag=null;
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);const mx=x*L.W,my=y0*L.H;if(Math.abs(p.x-mx)<L.W*.1&&Math.abs(p.y-my)<L.H*.12){drag=p.x-mx;L.cv.setPointerCapture(e.pointerId);if(auto){auto=false;ab.setAttribute('aria-pressed',false)}e.preventDefault()}});
 L.cv.addEventListener('pointermove',e=>{if(drag===null)return;x=clamp((L.ptr(e).x-drag)/L.W,.08,.95)});
 const end=()=>drag=null;L.cv.addEventListener('pointerup',end);L.cv.addEventListener('pointercancel',end);
 L.step=dt=>{if(auto){ph+=dt;x=coil[0]-.17+.17*(1-Math.cos(ph*Math.PI))/2+.02}
  const p=phi(x);if(prevPhi===null)prevPhi=p;const raw=-N*(p-prevPhi)/Math.max(dt,1e-3)*.0011;prevPhi=p;emf+=(raw-emf)*Math.min(1,dt*18);
  const tgt=clamp(emf,-1.2,1.2);nv+=(-(nd-tgt)*90-nv*11)*dt;nd+=nv*dt;
  hist.push(emf);if(hist.length>240)hist.shift();L.dirty=true;L._dphi=p;};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const cy=y0*H,x0=coil[0]*W,x1=coil[1]*W,cr=H*.13;
  // coil
  const turns=Math.round(6+N/400*20);ctx.lineWidth=1.4;
  const act=Math.abs(emf)>.04;
  for(let k=0;k<turns;k++){const xx=x0+(x1-x0)*k/(turns-1);ctx.strokeStyle=act?C.hot:C.ink;ctx.beginPath();ctx.ellipse(xx,cy,4,cr,0,-Math.PI/2,Math.PI/2);ctx.stroke()}
  // magnet (drawn between back and front halves)
  const mx=x*W,ml=W*.16,mt=H*.09;ctx.save();ctx.translate(mx,cy);const rN=pol>0;ctx.fillStyle=rN?C.hot:C.cold;ctx.fillRect(0,-mt/2,ml/2,mt);ctx.fillStyle=rN?C.cold:C.hot;ctx.fillRect(-ml/2,-mt/2,ml/2,mt);ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.strokeRect(-ml/2,-mt/2,ml,mt);text(ctx,rN?'N':'S',ml/4,0,{col:'#fff',align:'center',base:'middle',w:500});text(ctx,rN?'S':'N',-ml/4,0,{col:'#fff',align:'center',base:'middle',w:500});ctx.restore();
  for(let k=0;k<turns;k++){const xx=x0+(x1-x0)*k/(turns-1);ctx.strokeStyle=act?C.hot:C.ink;ctx.beginPath();ctx.ellipse(xx,cy,4,cr,0,Math.PI/2,Math.PI*1.5);ctx.stroke()}
  if(drag===null&&!auto){ctx.fillStyle=C.mute;text(ctx,'⇠ 拖我 ⇢',mx,cy-mt/2-10,{align:'center',size:12,col:C.mute})}
  // leads to galvanometer
  const gx=(x0+x1)/2,gy=H*.12,gr=Math.min(H*.1,48);ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,cy-cr);ctx.lineTo(x0,gy);ctx.lineTo(gx-gr,gy);ctx.moveTo(x1,cy-cr);ctx.lineTo(x1,gy);ctx.lineTo(gx+gr,gy);ctx.stroke();
  ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(gx,gy+gr*.35,gr,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
  for(let k=-4;k<=4;k++){const an=k/4*.9;ctx.beginPath();ctx.moveTo(gx+Math.sin(an)*gr*.85,gy+gr*.35-Math.cos(an)*gr*.85);ctx.lineTo(gx+Math.sin(an)*gr*.97,gy+gr*.35-Math.cos(an)*gr*.97);ctx.stroke()}
  const na=clamp(nd,-1.2,1.2)*.75;ctx.strokeStyle=C.hot;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy+gr*.35);ctx.lineTo(gx+Math.sin(na)*gr*.9,gy+gr*.35-Math.cos(na)*gr*.9);ctx.stroke();ctx.lineWidth=1;text(ctx,'G',gx,gy+gr*.35-4,{align:'center',size:11,mono:1,col:C.mute});
  // trace
  const tx=W*.06,tw=W*.88,ty=H*.84,th=H*.11;ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+tw,ty);ctx.stroke();text(ctx,'感應電壓（相對值）',tx,ty-th-4,{size:11,col:C.mute});
  ctx.strokeStyle=C.hot;ctx.lineWidth=1.5;ctx.beginPath();hist.forEach((v,i)=>{const px=tx+tw*(i/(240-1)),py=ty-clamp(v,-1.2,1.2)/1.2*th;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();ctx.lineWidth=1;
  let msg;if(!act)msg='磁鐵不動，或離線圈太遠：穿過線圈的磁力線沒有變化，沒有感應電流。';
  else{const dphi=(emf*-pol)>0;msg=`穿過線圈的磁力線正在${dphi?'變多':'變少'}，指針偏向${nd>0?'右':'左'}。${N>=400?'圈數多，電壓也大。':'動得越快，指針偏得越大。'}`}
  L.out(msg)};
};

// ---------- LAB 5: dynamo ----------
REG.dynamo=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'發電機端視圖、整流方式與輸出電壓波形',hint:'可以直接在左邊的磁場裡拖著線圈轉，當作手搖發電機。'});if(!L)return;
 let rps=1.5,mode='ac',phi=0,run=true,manual=null,omS=0;const hist=[],raw=[];
 const sp=L.range('轉速',0,3,.25,rps,v=>rps=v,v=>v+' 轉/秒');
 L.grp([['ac','滑環（交流）'],['dc','整流子（直流）']],mode,k=>mode=k,'收集電流的方式');
 L.add(L.btn('暫停',b=>{run=!run;b.textContent=run?'暫停':'繼續'}));
 const geo=()=>({cx:L.W*.2,cy:L.H*.42,r:Math.min(L.H*.22,L.W*.11)});
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e),g=geo();if(Math.hypot(p.x-g.cx,p.y-g.cy)<g.r*1.8){manual={a0:Math.atan2(p.y-g.cy,p.x-g.cx)-phi,last:performance.now(),lp:phi};L.cv.setPointerCapture(e.pointerId);e.preventDefault()}});
 L.cv.addEventListener('pointermove',e=>{if(!manual)return;const p=L.ptr(e),g=geo();let np=Math.atan2(p.y-g.cy,p.x-g.cx)-manual.a0;while(np-phi>Math.PI)np-=2*Math.PI;while(np-phi<-Math.PI)np+=2*Math.PI;manual.target=np});
 const end=()=>{manual=null};L.cv.addEventListener('pointerup',end);L.cv.addEventListener('pointercancel',end);
 L.step=dt=>{let om;if(manual){const t=manual.target??phi;om=(t-phi)/Math.max(dt,1e-3);phi=t}else{om=run?rps*2*Math.PI:0;phi+=om*dt}
  omS+=(om-omS)*Math.min(1,dt*10);const e=omS*Math.cos(phi)/(2.5*2*Math.PI);raw.push(e);hist.push(mode==='ac'?e:Math.abs(e));if(hist.length>300){hist.shift();raw.shift()}L.dirty=true;L._e=e};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const{cx,cy,r}=geo();
  // pole pieces
  const pw=r*.7,ph=r*2.6;ctx.fillStyle=C.hot;ctx.fillRect(cx-r*1.75-pw,cy-ph/2,pw,ph);ctx.fillStyle=C.cold;ctx.fillRect(cx+r*1.75,cy-ph/2,pw,ph);text(ctx,'N',cx-r*1.75-pw/2,cy,{col:'#fff',align:'center',base:'middle',w:500,size:16});text(ctx,'S',cx+r*1.75+pw/2,cy,{col:'#fff',align:'center',base:'middle',w:500,size:16});
  ctx.strokeStyle=C.line;ctx.fillStyle=C.line;for(let k=-2;k<=2;k++){const y=cy+k*ph/5.5;arrow(ctx,cx-r*1.7,y,cx+r*1.7,y,5)}
  // coil (end view)
  const ux=Math.cos(phi),uy=Math.sin(phi),p1=[cx+r*ux,cy+r*uy],p2=[cx-r*ux,cy-r*uy];ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.stroke();ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(cx,cy,3,0,7);ctx.fillStyle=C.ink;ctx.fill();
  const e=L._e||0;const sym=(p,s)=>{ctx.fillStyle=C.card;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(p[0],p[1],9,0,7);ctx.fill();ctx.stroke();if(Math.abs(e)<.03)return;ctx.strokeStyle=C.hot;ctx.fillStyle=C.hot;if(s>0){ctx.beginPath();ctx.arc(p[0],p[1],2.8,0,7);ctx.fill()}else{ctx.beginPath();ctx.moveTo(p[0]-4.5,p[1]-4.5);ctx.lineTo(p[0]+4.5,p[1]+4.5);ctx.moveTo(p[0]+4.5,p[1]-4.5);ctx.lineTo(p[0]-4.5,p[1]+4.5);ctx.stroke()}};
  sym(p1,e);sym(p2,-e);
  text(ctx,'線圈端視圖',cx,cy-ph/2-8,{align:'center',size:11,col:C.mute});
  // collector schematic
  const sx=cx,sy=H*.86,sr=Math.min(H*.07,26);ctx.strokeStyle=C.ink;
  if(mode==='ac'){ctx.beginPath();ctx.arc(sx-sr*.9,sy,sr*.6,0,7);ctx.stroke();ctx.beginPath();ctx.arc(sx+sr*.9,sy,sr*.6,0,7);ctx.stroke();ctx.fillStyle=C.mute;ctx.fillRect(sx-sr*.9-3,sy-sr*.6-9,6,9);ctx.fillRect(sx+sr*.9-3,sy-sr*.6-9,6,9);text(ctx,'兩個滑環',sx,sy+sr+14,{align:'center',size:11,col:C.mute})}
  else{ctx.lineWidth=3;for(const off of[0,Math.PI]){ctx.strokeStyle=off?C.cold:C.hot;ctx.beginPath();ctx.arc(sx,sy,sr,phi+off+.18,phi+off+Math.PI-.18);ctx.stroke()}ctx.lineWidth=1;ctx.fillStyle=C.mute;ctx.fillRect(sx-sr-11,sy-4,9,8);ctx.fillRect(sx+sr+2,sy-4,9,8);text(ctx,'對開的整流子',sx,sy+sr+14,{align:'center',size:11,col:C.mute})}
  // lamp
  const lx=W*.43,ly=H*.82,out=mode==='ac'?e:Math.abs(e),b=clamp(Math.abs(out),0,1);ctx.fillStyle=`rgba(242,193,78,${b})`;ctx.beginPath();ctx.arc(lx,ly,14,0,7);ctx.fill();ctx.strokeStyle=C.ink;ctx.stroke();if(b>.2){ctx.save();ctx.shadowColor='#f2c14e';ctx.shadowBlur=24*b;ctx.beginPath();ctx.arc(lx,ly,14,0,7);ctx.fill();ctx.restore()}text(ctx,'燈泡',lx,ly+30,{align:'center',size:11,col:C.mute});
  // graph
  const gx=W*.53,gw=W*.43,gy=H*.45,gh=H*.33;ctx.strokeStyle=C.line;ctx.strokeRect(gx,gy-gh,gw,gh*2);ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();text(ctx,'+',gx-8,gy-gh+10,{size:11,col:C.mute,align:'center'});text(ctx,'−',gx-8,gy+gh-2,{size:11,col:C.mute,align:'center'});text(ctx,'輸出電壓 → 時間',gx,gy-gh-6,{size:11,col:C.mute});
  const plot=(arr,col,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=dash?1:1.8;ctx.setLineDash(dash?[3,3]:[]);ctx.beginPath();arr.forEach((v,i)=>{const px=gx+gw*i/299,py=gy-clamp(v,-1.1,1.1)/1.1*gh;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1};
  if(mode==='dc')plot(raw,C.mute,true);plot(hist,C.hot);
  const f=manual?'手搖中':`${rps} 轉/秒`;
  if(!run&&!manual||rps===0&&!manual)L.out('線圈不轉，就沒有切割磁力線，燈不亮。');
  else if(mode==='ac')L.out(`${f}。線圈每轉半圈，電流就換一次方向，這是交流電。線圈平面和磁力線平行時切得最快，電壓最高。臺灣電網的交流電每秒來回 60 次。`);
  else L.out(`${f}。整流子每轉半圈就把兩個接頭對調，輸出永遠朝同一個方向，這是直流電，但大小仍會起伏（虛線是沒整流前的交流）。`)};
};

// ---------- LAB: friction & pith ball ----------
REG.friction=sec=>{const L=Lab(sec,{ratio:.6,min:300,label:'摩擦起電與通草球的模擬',hint:'拖著布在棒子上來回擦，再把棒子或布拿近通草球。'});if(!L)return;
 let mat='glass',qr=0,qc=0,qb=0;const R={x:.3,y:.56},Cl={x:.16,y:.84};let ball=null,pv=null;
 L.grp([['glass','玻璃棒＋絲綢'],['wax','封蠟棒＋貓毛']],mat,k=>{mat=k;qr=qc=qb=0},'材料');
 L.add(L.btn('摸一下小球（接地）',()=>{qb=0}));
 L.add(L.btn('全部歸零',()=>{qr=qc=qb=0}));
 const geo=()=>{const W=L.W,H=L.H;return{rl:W*.26,rt:14,cw:W*.13,ch:H*.1,px:W*.72,py:H*.06,len:H*.5,br:11}};
 L.onSize=()=>{const g=geo();ball={x:g.px,y:g.py+g.len,ox:g.px,oy:g.py+g.len}};
 const rodBox=()=>{const g=geo();return{x0:R.x*L.W-g.rl/2,x1:R.x*L.W+g.rl/2,y0:R.y*L.H-g.rt/2,y1:R.y*L.H+g.rt/2}};
 const clBox=()=>{const g=geo();return{x0:Cl.x*L.W-g.cw/2,x1:Cl.x*L.W+g.cw/2,y0:Cl.y*L.H-g.ch/2,y1:Cl.y*L.H+g.ch/2}};
 const near=(b,x,y)=>[clamp(x,b.x0,b.x1),clamp(y,b.y0,b.y1)];
 const inBox=(b,x,y,p=0)=>x>b.x0-p&&x<b.x1+p&&y>b.y0-p&&y<b.y1+p;
 let drag=null;
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);const o=inBox(clBox(),p.x,p.y,8)?Cl:inBox(rodBox(),p.x,p.y,10)?R:null;if(!o)return;drag={o,dx:p.x-o.x*L.W,dy:p.y-o.y*L.H};L.cv.setPointerCapture(e.pointerId);e.preventDefault()});
 L.cv.addEventListener('pointermove',e=>{if(!drag)return;const p=L.ptr(e);drag.o.x=clamp((p.x-drag.dx)/L.W,.06,.94);drag.o.y=clamp((p.y-drag.dy)/L.H,.1,.94)});
 const end=()=>drag=null;L.cv.addEventListener('pointerup',end);L.cv.addEventListener('pointercancel',end);
 L.step=dt=>{if(!ball)return;const g=geo(),W=L.W,H=L.H;
  // rubbing
  const rel=[(Cl.x-R.x)*W,(Cl.y-R.y)*H];if(pv){const v=Math.hypot(rel[0]-pv[0],rel[1]-pv[1])/Math.max(dt,1e-3);const rb=rodBox(),cb=clBox();const ov=cb.x1>rb.x0&&cb.x0<rb.x1&&cb.y1>rb.y0-6&&cb.y0<rb.y1+6;if(ov&&v>20){const dq=Math.min(v,1500)*dt*.0009,s=mat==='glass'?1:-1;qr=clamp(qr+s*dq,-1,1);qc=clamp(qc-s*dq,-1,1)}}pv=rel;
  // ball forces
  let ax=0,ay=900;for(const[b,q,id]of[[rodBox(),qr,'r'],[clBox(),qc,'c']]){if(Math.abs(q)<1e-3)continue;const[nx,ny]=near(b,ball.x,ball.y);let dx=ball.x-nx,dy=ball.y-ny,r=Math.max(Math.hypot(dx,dy),12);dx/=r;dy/=r;const f=7e6*q*qb/(r*r)-2.6e8*q*q/(r*r*r);ax+=f*dx;ay+=f*dy;
   if(r<g.br+3){const t=(q*.35-qb)*.6;qb+=t;if(id==='r')qr-=t;else qc-=t;}}
  // verlet + constraint
  const vx=(ball.x-ball.ox)*.985,vy=(ball.y-ball.oy)*.985;ball.ox=ball.x;ball.oy=ball.y;ball.x+=vx+ax*dt*dt;ball.y+=vy+ay*dt*dt;
  let dx=ball.x-g.px,dy=ball.y-g.py,d=Math.hypot(dx,dy);ball.x=g.px+dx/d*g.len;ball.y=g.py+dy/d*g.len;
  for(const b of[rodBox(),clBox()]){if(inBox(b,ball.x,ball.y,g.br)){const[nx,ny]=near(b,ball.x,ball.y);let ex=ball.x-nx,ey=ball.y-ny,er=Math.hypot(ex,ey)||1;if(er<g.br){ball.x=nx+ex/er*g.br;ball.y=ny+ey/er*g.br;if(!er||er===1){ball.y=b.y1+g.br}}}}
  L.dirty=true};
 const marks=(x0,y0,len,q,vert)=>{const n=Math.round(Math.abs(q)*9);for(let i=0;i<n;i++){const t=(i+.5)/n;const x=vert?x0:x0+len*t,y=vert?y0+len*t:y0;text(L.ctx,q>0?'+':'−',x,y,{align:'center',base:'middle',size:14,w:500,col:q>0?C.hot:C.cold})}};
 L.draw=()=>{if(!L.dirty||!ball)return;L.dirty=false;const{ctx,W,H}=L,g=geo();ctx.clearRect(0,0,W,H);
  // support
  ctx.strokeStyle=C.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(g.px-50,g.py);ctx.lineTo(g.px+40,g.py);ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle=C.mute;ctx.beginPath();ctx.moveTo(g.px,g.py);ctx.lineTo(ball.x,ball.y);ctx.stroke();text(ctx,'絲線',g.px+6,g.py+20,{size:11,col:C.mute});
  // ball
  ctx.fillStyle=C.card;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(ball.x,ball.y,g.br,0,7);ctx.fill();ctx.stroke();if(Math.abs(qb)>.03)text(ctx,qb>0?'+':'−',ball.x,ball.y+1,{align:'center',base:'middle',size:15,w:500,col:qb>0?C.hot:C.cold});
  text(ctx,'通草球',ball.x+g.br+6,ball.y+4,{size:11,col:C.mute});
  // rod
  const rb=rodBox();ctx.fillStyle=mat==='glass'?alpha(C.cold,.18):alpha(C.hot,.35);ctx.fillRect(rb.x0,rb.y0,rb.x1-rb.x0,rb.y1-rb.y0);ctx.strokeRect(rb.x0,rb.y0,rb.x1-rb.x0,rb.y1-rb.y0);marks(rb.x0,rb.y0-10,rb.x1-rb.x0,qr);text(ctx,mat==='glass'?'玻璃棒':'封蠟棒',rb.x0,rb.y1+16,{size:11,col:C.mute});
  // cloth
  const cb=clBox();ctx.fillStyle=mat==='glass'?alpha(C.mute,.18):alpha(C.mute,.4);ctx.beginPath();ctx.roundRect?ctx.roundRect(cb.x0,cb.y0,cb.x1-cb.x0,cb.y1-cb.y0,8):ctx.rect(cb.x0,cb.y0,cb.x1-cb.x0,cb.y1-cb.y0);ctx.fill();ctx.stroke();marks(cb.x0,(cb.y0+cb.y1)/2,cb.x1-cb.x0,qc);text(ctx,mat==='glass'?'絲綢':'貓毛',cb.x0,cb.y1+15,{size:11,col:C.mute});
  if(!drag&&Math.abs(qr)<.05)text(ctx,'⇠ 拖著布來回擦 ⇢',(cb.x0+cb.x1)/2,cb.y0-10,{align:'center',size:12,col:C.mute});
  const sg=q=>q>0?'正':'負',rn=mat==='glass'?'玻璃棒':'封蠟棒',cn=mat==='glass'?'絲綢':'貓毛';
  let m;if(Math.abs(qr)<.05&&Math.abs(qc)<.05)m='還沒有帶電。拖著布在棒子上來回擦。';
  else if(Math.abs(qb)<.05)m=`${rn}帶${sg(qr)}電，${cn}帶${sg(qc)}電，數量相等。小球不帶電，但靠近任何一個都會被感應吸過去。讓它碰一下看看。`;
  else m=`小球帶${sg(qb)}電：被同樣帶${sg(qb)}電的${qb*qr>0?rn:cn}排斥，被帶${sg(-qb)}電的${qb*qr>0?cn:rn}吸引。同種電相斥，異種電相吸。`;
  L.out(m)};
};

// ---------- LAB: voltaic cells ----------
REG.cell=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'伏打電池組與 LED 的模擬',hint:'電壓數值是教學用的約略值。紅色 LED 大約要 1.8 伏特才會亮。'});if(!L)return;
 const NEG={zn:['鋅',-.76],fe:['鐵',-.44],pb:['鉛',-.13]},POS={cu:['銅',.34],ag:['銀',.8],c:['石墨',.6]};
 let ng='zn',ps='cu',n=1,par=false,depol=false,pol=0,flow=0;
 L.grp(Object.entries(NEG).map(([k,v])=>[k,'負極：'+v[0]]),ng,k=>ng=k,'負極金屬');
 L.grp(Object.entries(POS).map(([k,v])=>[k,'正極：'+v[0]]),ps,k=>ps=k,'正極金屬');
 L.range('電池數',1,6,1,n,v=>n=v,v=>v+' 個');
 L.grp([[false,'串聯'],[true,'並聯']],par,k=>par=k,'接法');
 L.add(L.btn('丹尼爾式（去極化）',b=>{depol=!depol;b.setAttribute('aria-pressed',depol)},false));
 L.add(L.btn('清洗極板',()=>{pol=0}));
 const calc=()=>{const e0=Math.max(0,POS[ps][1]-NEG[ng][1]);const e=e0*(1-.55*pol);const r=2;const V=par?e:e*n,Ri=par?r/n:r*n;const I=V>1.8?(V-1.8)/(Ri+25):0;return{e0,e,V,Ri,I}};
 L.step=dt=>{const c=calc();if(!depol&&c.I>0)pol=Math.min(1,pol+dt/(14*(par?n:1)));else if(!depol&&c.V>0)pol=Math.min(1,pol+dt/40);flow+=c.I*dt*40;L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const c=calc();
  const bw=Math.min(70,W*.6/Math.max(n,1)-12),bh=H*.36,y0=H*.32,x0=W*.06;
  const pos=[];for(let i=0;i<n;i++){const x=par?x0+(W*.6-bw)/2+(i-(n-1)/2)*0:x0+i*(bw+14);pos.push(x)}
  const drawCell=(x,y,w,h)=>{ctx.strokeStyle=C.ink;ctx.fillStyle=alpha(depol?C.cold:C.ok,.15);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w,y);ctx.stroke();ctx.fillRect(x+1,y+h*.25,w-2,h*.75-1);
   ctx.fillStyle=C.mute;ctx.fillRect(x+w*.18,y-8,w*.14,h*.85);ctx.fillStyle=ps==='cu'?'#c0703a':ps==='ag'?'#bfc4c8':'#555';ctx.fillRect(x+w*.68,y-8,w*.14,h*.85);
   const nb=depol?0:Math.round(pol*10);ctx.strokeStyle=C.ink;for(let k=0;k<nb;k++){ctx.beginPath();ctx.arc(x+w*.62-(k%2)*3,y+h*.8-k*h*.06,2.2,0,7);ctx.stroke()}
   text(ctx,'−',x+w*.25,y-12,{align:'center',size:13,col:C.cold,w:500});text(ctx,'+',x+w*.75,y-12,{align:'center',size:13,col:C.hot,w:500})};
  let ax,bx,wy=y0-26;
  if(!par){pos.forEach(x=>drawCell(x,y0,bw,bh));ctx.strokeStyle=C.ink;for(let i=0;i<n-1;i++){ctx.beginPath();ctx.moveTo(pos[i]+bw*.75,y0-8);ctx.lineTo(pos[i]+bw*.75,wy+10);ctx.lineTo(pos[i+1]+bw*.25,wy+10);ctx.lineTo(pos[i+1]+bw*.25,y0-8);ctx.stroke()}ax=pos[0]+bw*.25;bx=pos[n-1]+bw*.75}
  else{const gap=Math.min(bw*.6,22);for(let i=0;i<n;i++)drawCell(x0+i*(bw+gap),y0,bw,bh);ctx.strokeStyle=C.ink;ctx.beginPath();for(let i=0;i<n;i++){const x=x0+i*(bw+gap);ctx.moveTo(x+bw*.25,y0-8);ctx.lineTo(x+bw*.25,wy+16);ctx.moveTo(x+bw*.75,y0-8);ctx.lineTo(x+bw*.75,wy)}ctx.moveTo(x0+bw*.25,wy+16);ctx.lineTo(x0+(n-1)*(bw+gap)+bw*.25,wy+16);ctx.moveTo(x0+bw*.75,wy);ctx.lineTo(x0+(n-1)*(bw+gap)+bw*.75,wy);ctx.stroke();ax=x0+bw*.25;bx=x0+(n-1)*(bw+gap)+bw*.75}
  // external circuit to LED
  const lx=W*.82,ly=y0+bh*.4,top=par?wy:wy,botY=H*.9;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(bx,top);ctx.lineTo(lx,top);ctx.lineTo(lx,ly-14);ctx.moveTo(lx,ly+14);ctx.lineTo(lx,botY);ctx.lineTo(ax-14,botY);ctx.lineTo(ax-14,par?wy+16:y0-8);ctx.lineTo(ax,par?wy+16:y0-8);ctx.stroke();
  const br=clamp(c.I/.02,0,1);ctx.fillStyle=`rgba(230,60,50,${.12+br*.88})`;ctx.beginPath();ctx.moveTo(lx-10,ly-10);ctx.lineTo(lx+10,ly-10);ctx.lineTo(lx,ly+8);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(lx-10,ly+8);ctx.lineTo(lx+10,ly+8);ctx.stroke();if(br>.15){ctx.save();ctx.shadowColor='rgba(230,60,50,.9)';ctx.shadowBlur=26*br;ctx.beginPath();ctx.arc(lx,ly-2,7,0,7);ctx.fill();ctx.restore()}
  text(ctx,'LED',lx+16,ly+4,{size:11,col:C.mute});
  if(c.I>0){ctx.fillStyle=C.cold;const path=[[ax-14,botY],[lx,botY],[lx,top],[bx,top]];const L1=(lx-ax+14)+(botY-top)+(lx-bx);for(let k=0;k<8;k++){let d=((flow*20+k*L1/8)%L1+L1)%L1;// electrons flow from negative outward: ax->bottom->LED->top->bx
    const segs=[[ax-14,botY,lx,botY],[lx,botY,lx,top],[lx,top,bx,top]];for(const[x1,y1,x2,y2]of segs){const sl=Math.hypot(x2-x1,y2-y1);if(d<=sl){ctx.beginPath();ctx.arc(x1+(x2-x1)*d/sl,y1+(y2-y1)*d/sl,2.5,0,7);ctx.fill();break}d-=sl}}}
  text(ctx,`${c.V.toFixed(2)} V`,W*.66,H*.16,{size:20,mono:1,w:500,align:'center'});text(ctx,'電池組電壓',W*.66,H*.16+16,{size:11,col:C.mute,align:'center'});
  let m=`每個電池 ${NEG[ng][0]}–${POS[ps][0]} 約 ${c.e0.toFixed(2)} V。`;
  if(c.e0===0)m='兩片極板要用不同的金屬，否則沒有電壓。';
  else if(c.V<1.8)m+=par?' 並聯只增加電量、不增加電壓，還不到 1.8 V，LED 不亮。改成串聯試試。':` 串聯 ${n} 個只有 ${c.V.toFixed(2)} V，還不到 1.8 V，LED 不亮。`;
  else m+=` 總電壓 ${c.V.toFixed(2)} V，LED 電流約 ${(c.I*1000).toFixed(0)} mA。`;
  if(!depol&&pol>.25)m+=' 銅板上冒出氫氣泡，電壓越來越低，這就是「極化」。';
  L.out(m)};
};

// ---------- LAB: thermocouple ----------
REG.thermo=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'熱電偶加熱接點、檢流計偏轉的模擬',hint:'把酒精燈拖到接點下方加熱，再拖開讓它冷卻。'});if(!L)return;
 const PAIR={bisb:['鉍','銻',110],cuns:['銅','德國銀',25],cufe:['銅','鐵',12]};let pr='bisb',n=1,T=20,fl={x:.5,y:.82},nd=0,nv=0;
 L.grp(Object.entries(PAIR).map(([k,v])=>[k,v[0]+'–'+v[1]]),pr,k=>pr=k,'金屬對');
 L.range('電偶對數',1,30,1,n,v=>n=v,v=>v+' 對');
 let drag=null;
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);if(Math.abs(p.x-fl.x*L.W)<40&&Math.abs(p.y-fl.y*L.H)<50){drag={dx:p.x-fl.x*L.W,dy:p.y-fl.y*L.H};L.cv.setPointerCapture(e.pointerId);e.preventDefault()}});
 L.cv.addEventListener('pointermove',e=>{if(!drag)return;const p=L.ptr(e);fl.x=clamp((p.x-drag.dx)/L.W,.06,.94);fl.y=clamp((p.y-drag.dy)/L.H,.5,.9)});
 const end=()=>drag=null;L.cv.addEventListener('pointerup',end);L.cv.addEventListener('pointercancel',end);
 const J=()=>({x:L.W*.18,y:L.H*.42});
 L.step=dt=>{const j=J();const fx=fl.x*L.W,fy=fl.y*L.H-L.H*.16;const d=Math.hypot(fx-j.x,fy-j.y);const heat=Math.exp(-(d*d)/(2*(L.H*.12)**2));T+=(heat*420-(T-20)*.9)*dt*.9;T=clamp(T,20,420);
  const mv=PAIR[pr][2]*n*(T-20)/1000;const tgt=clamp(mv/20,0,1.15);nv+=(-(nd-tgt)*60-nv*9)*dt;nd+=nv*dt;L.dirty=true;L._mv=mv};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const j=J(),p=PAIR[pr];
  const ex=W*.55,ey1=H*.24,ey2=H*.6,th=12;const hot=clamp((T-20)/400,0,1);
  const bar=(x1,y1,x2,y2,col)=>{ctx.strokeStyle=col;ctx.lineWidth=th;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.lineWidth=1;ctx.lineCap='butt'};
  bar(j.x,j.y,ex,ey1,alpha(C.cold,.55));bar(j.x,j.y,ex,ey2,alpha(C.hot,.55));
  ctx.fillStyle=`rgba(255,${Math.round(200-hot*140)},60,${.25+hot*.75})`;ctx.beginPath();ctx.arc(j.x,j.y,11,0,7);ctx.fill();ctx.strokeStyle=C.ink;ctx.stroke();
  text(ctx,p[0],(j.x+ex)/2,(j.y+ey1)/2-14,{align:'center',size:13});text(ctx,p[1],(j.x+ex)/2,(j.y+ey2)/2+22,{align:'center',size:13});
  text(ctx,`熱接點 ${Math.round(T)} °C`,j.x,j.y-22,{align:'center',size:12,mono:1});text(ctx,'冷端 20 °C',ex+8,(ey1+ey2)/2+4,{size:11,col:C.mute,mono:1});
  if(n>1)text(ctx,`× ${n} 對串聯`,ex-10,ey2+28,{align:'right',size:12,col:C.mute});
  // wires to galvanometer
  const gx=W*.8,gy=H*.44,gr=Math.min(H*.17,60);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(ex,ey1);ctx.lineTo(gx,ey1);ctx.lineTo(gx,gy-gr*.6);ctx.moveTo(ex,ey2);ctx.lineTo(gx,ey2);ctx.lineTo(gx,gy+gr*.3);ctx.stroke();
  ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(gx,gy,gr,Math.PI,0);ctx.lineTo(gx+gr,gy+gr*.3);ctx.lineTo(gx-gr,gy+gr*.3);ctx.closePath();ctx.fill();ctx.stroke();
  for(let k=0;k<=10;k++){const a=-Math.PI*.8+k/10*Math.PI*.6;ctx.beginPath();ctx.moveTo(gx+Math.cos(a)*gr*.82,gy+Math.sin(a)*gr*.82);ctx.lineTo(gx+Math.cos(a)*gr*.95,gy+Math.sin(a)*gr*.95);ctx.stroke()}
  const a=-Math.PI*.8+clamp(nd,0,1.1)*Math.PI*.6;ctx.strokeStyle=C.hot;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+Math.cos(a)*gr*.88,gy+Math.sin(a)*gr*.88);ctx.stroke();ctx.lineWidth=1;
  const mv=L._mv||0;text(ctx,mv<1?`${(mv*1000).toFixed(0)} µV`:`${mv.toFixed(1)} mV`,gx,gy+gr*.3+18,{align:'center',size:13,mono:1});text(ctx,'0–20 mV',gx,gy+gr*.3+34,{align:'center',size:10,col:C.mute,mono:1});
  // lamp
  const lx=fl.x*W,ly=fl.y*H;ctx.fillStyle=alpha(C.cold,.2);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.ellipse(lx,ly,22,14,0,0,7);ctx.fill();ctx.stroke();ctx.fillRect(lx-3,ly-22,6,10);
  const fh=H*.1*(1+.08*Math.sin(L.t*23)+.05*Math.sin(L.t*37));ctx.fillStyle='rgba(242,150,40,.85)';ctx.beginPath();ctx.moveTo(lx-7,ly-22);ctx.quadraticCurveTo(lx-9,ly-22-fh*.5,lx,ly-22-fh);ctx.quadraticCurveTo(lx+9,ly-22-fh*.5,lx+7,ly-22);ctx.closePath();ctx.fill();
  if(!drag&&T<25)text(ctx,'拖我',lx,ly+28,{align:'center',size:12,col:C.mute});
  let m;if(T<22)m='接點和冷端一樣溫度，沒有溫差，就沒有電流。';
  else m=`溫差 ${Math.round(T-20)} °C，${n} 對${p[0]}–${p[1]}產生約 ${mv<1?(mv*1000).toFixed(0)+' 微伏特':mv.toFixed(1)+' 毫伏特'}。${pr==='cufe'?'銅–鐵比鉍–銻弱得多，正如原書說的。':pr==='bisb'?'鉍和銻在熱電序列表中離得最遠之一，效果最強。':''}${mv>20?' 已超出刻度。':''}`;
  L.out(m)};
};

// ---------- loop & visibility ----------
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;for(const l of labs){if(!l.vis)continue;l.t+=dt;l.step&&l.step(dt);l.draw&&l.draw()}requestAnimationFrame(frame)}
const io=new IntersectionObserver(es=>es.forEach(e=>{const l=labs.find(x=>x.sec===e.target);if(l){l.vis=e.isIntersecting;l.dirty=true}}),{rootMargin:'80px'});
window.LABS={mount(root){for(let i=labs.length-1;i>=0;i--)if(!document.contains(labs[i].sec)){io.unobserve(labs[i].sec);labs.splice(i,1)}
  root.querySelectorAll('.lab[data-lab]').forEach(sec=>{if(sec._m)return;const f=REG[sec.dataset.lab];if(!f)return;sec._m=1;f(sec);const l=labs[labs.length-1];if(l&&l.sec===sec){l.size();io.observe(sec)}})},
 resize(){labs.forEach(l=>l.size())}};
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>labs.forEach(l=>l.size()),120)});
requestAnimationFrame(frame);
})();
