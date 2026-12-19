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

// ---------- shared audio ----------
let _ac=null;const AC=()=>{if(!_ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;_ac=new A()}if(_ac.state==='suspended')_ac.resume();return _ac};
function click(){const a=AC();if(!a)return;const b=a.createBuffer(1,a.sampleRate*.03,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(a.sampleRate*.004));const s=a.createBufferSource();s.buffer=b;const g=a.createGain();g.gain.value=.5;s.connect(g).connect(a.destination);s.start()}

// ---------- LAB: Ohm's law water analogy ----------
REG.ohm=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'水流與電流對照的歐姆定律模擬',hint:'左邊是作者的水壩比喻，右邊是同一組數字的電路。'});if(!L)return;
 let V=6,R=3,ang=0;const ps=[];
 L.range('電壓（水位差）',1,12,1,V,v=>V=v,v=>v+' V');
 L.range('電阻（水管窄）',1,12,1,R,v=>R=v,v=>v+' Ω');
 L.step=dt=>{const I=V/R;ang+=I*dt*1.2;for(const p of ps)p.t+=I*dt*.18;for(let i=ps.length-1;i>=0;i--)if(ps[i].t>1)ps.splice(i,1);if(Math.random()<I*dt*6)ps.push({t:0,o:Math.random()});L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const I=V/R,P=V*I;
  // water side
  const tx=W*.04,tw=W*.12,tb=H*.86,th=H*.12+V/12*H*.6,ty=tb-th;ctx.strokeStyle=C.ink;ctx.strokeRect(tx,H*.12,tw,tb-H*.12);ctx.fillStyle=alpha(C.cold,.35);ctx.fillRect(tx+1,ty,tw-2,tb-ty);text(ctx,'水壩',tx+tw/2,H*.09,{align:'center',size:11,col:C.mute});
  const pipeH=Math.max(4,22-R*1.5),py=tb-pipeH-2,px0=tx+tw,px1=W*.42;ctx.fillStyle=alpha(C.cold,.25);ctx.fillRect(px0,py,px1-px0,pipeH);ctx.strokeRect(px0,py,px1-px0,pipeH);
  ctx.fillStyle=C.cold;for(const p of ps){ctx.beginPath();ctx.arc(px0+(px1-px0)*p.t,py+pipeH*(.2+.6*p.o),1.6,0,7);ctx.fill()}
  const wx=W*.33,wy=py-26,wr=24;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(wx,wy,wr,0,7);ctx.stroke();for(let k=0;k<8;k++){const a=ang+k*Math.PI/4;ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx+Math.cos(a)*wr,wy+Math.sin(a)*wr);ctx.stroke()}text(ctx,'水車',wx,wy-wr-6,{align:'center',size:11,col:C.mute});
  ctx.setLineDash([3,3]);ctx.strokeStyle=C.mute;ctx.beginPath();ctx.moveTo(tx+tw+4,ty);ctx.lineTo(px1,ty);ctx.moveTo(px1-4,ty);ctx.lineTo(px1-4,tb);ctx.stroke();ctx.setLineDash([]);text(ctx,'水頭',px1+2,(ty+tb)/2,{size:11,col:C.mute});
  // circuit side
  const cx0=W*.56,cx1=W*.94,cy0=H*.2,cy1=H*.8;ctx.strokeStyle=C.ink;ctx.strokeRect(cx0,cy0,cx1-cx0,cy1-cy0);
  ctx.fillStyle=C.card;ctx.fillRect(cx0-8,(cy0+cy1)/2-18,16,36);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx0-10,(cy0+cy1)/2-8);ctx.lineTo(cx0+10,(cy0+cy1)/2-8);ctx.moveTo(cx0-5,(cy0+cy1)/2+4);ctx.lineTo(cx0+5,(cy0+cy1)/2+4);ctx.stroke();ctx.lineWidth=1;text(ctx,`${V} V`,cx0-14,(cy0+cy1)/2+4,{align:'right',size:13,mono:1});
  const rx=(cx0+cx1)/2;ctx.fillStyle=C.card;ctx.fillRect(rx-30,cy0-8,60,16);ctx.strokeRect(rx-30,cy0-8,60,16);text(ctx,`${R} Ω`,rx,cy0-14,{align:'center',size:13,mono:1});
  const lx=cx1,ly=(cy0+cy1)/2,b=clamp(P/144,0,1);ctx.fillStyle=`rgba(242,193,78,${.1+.9*b})`;ctx.beginPath();ctx.arc(lx,ly,13,0,7);ctx.fill();ctx.stroke();if(b>.2){ctx.save();ctx.shadowColor='#f2c14e';ctx.shadowBlur=20*b;ctx.beginPath();ctx.arc(lx,ly,13,0,7);ctx.fill();ctx.restore()}
  ctx.fillStyle=C.hot;const per=2*((cx1-cx0)+(cy1-cy0));for(let k=0;k<10;k++){let d=((ang*30+k*per/10)%per+per)%per;let x,y;const w=cx1-cx0,h=cy1-cy0;if(d<w){x=cx0+d;y=cy0}else if(d<w+h){x=cx1;y=cy0+d-w}else if(d<2*w+h){x=cx1-(d-w-h);y=cy1}else{x=cx0;y=cy1-(d-2*w-h)}ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill()}
  text(ctx,`I = V ÷ R = ${V} ÷ ${R} = ${I.toFixed(2)} A`,(cx0+cx1)/2,cy1+26,{align:'center',size:14,mono:1,w:500});
  L.out(`電壓 ${V} V、電阻 ${R} Ω，電流 ${I.toFixed(2)} A，功率 ${P.toFixed(1)} W。水位差越高、水管越寬，水車轉得越快；電壓越高、電阻越小，電流越大，燈越亮。`)};
};

// ---------- LAB: electroplating ----------
REG.plate=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'電鍍槽中金屬離子從陽極移到陰極的模擬',hint:'模擬時間加速：畫面上 1 秒等於 1 分鐘。'});if(!L)return;
 const MET={cu:['銅',.000329,'#c0703a','rgba(70,130,210,.28)'],ag:['銀',.001118,'#c9ccd0','rgba(200,200,200,.18)'],ni:['鎳',.000304,'#a7a9a3','rgba(90,170,110,.26)']};
 let m='cu',I=1,rev=false,run=true,Q=0;const ions=[];
 L.grp(Object.entries(MET).map(([k,v])=>[k,'鍍'+v[0]]),m,k=>{m=k;Q=0},'金屬');
 L.range('電流',.1,2,.1,I,v=>I=v,v=>v.toFixed(1)+' A');
 L.add(L.btn('正負極對調',b=>{rev=!rev;b.setAttribute('aria-pressed',rev)},false));
 L.add(L.btn('暫停',b=>{run=!run;b.textContent=run?'暫停':'繼續'}));
 L.add(L.btn('重來',()=>{Q=0;ions.length=0}));
 L.step=dt=>{if(!run)return;Q+=(rev?-1:1)*I*dt*60;if(Math.random()<I*dt*14)ions.push({x:0,y:Math.random()});for(const p of ions)p.x+=dt*.35*(.6+I*.3);for(let i=ions.length-1;i>=0;i--)if(ions[i].x>1)ions.splice(i,1);L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const M=MET[m],mass=Q*M[1];
  const bx=W*.18,bw=W*.5,by=H*.3,bh=H*.6;ctx.fillStyle=M[3];ctx.fillRect(bx,by+bh*.12,bw,bh*.88);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx,by+bh);ctx.lineTo(bx+bw,by+bh);ctx.lineTo(bx+bw,by);ctx.stroke();
  const ax=bx+bw*.15,kx=bx+bw*.8,ey0=by-14,ey1=by+bh*.82;const dep=clamp(Math.abs(mass)/1.5,0,1)*10;
  const leftIsAnode=!rev;const plateX=leftIsAnode?ax:kx,keyX=leftIsAnode?kx:ax;
  // anode plate (metal) and cathode (key)
  const aw=16-clamp(Math.abs(mass)/1.5,0,1)*8;ctx.fillStyle=M[2];ctx.fillRect(ax-aw/2,ey0,aw,ey1-ey0);ctx.strokeRect(ax-aw/2,ey0,aw,ey1-ey0);
  // key shape at kx
  ctx.fillStyle=C.mute;const kw=6;ctx.fillRect(kx-kw/2,ey0,kw,ey1-ey0-30);ctx.beginPath();ctx.arc(kx,ey1-18,16,0,7);ctx.fill();
  if(!rev&&dep>0){ctx.strokeStyle=M[2];ctx.lineWidth=dep*.8+1;ctx.strokeRect(kx-kw/2-dep*.4,by+bh*.12,kw+dep*.8,ey1-30-by-bh*.12);ctx.beginPath();ctx.arc(kx,ey1-18,16+dep*.4,0,7);ctx.stroke();ctx.lineWidth=1}
  if(rev&&dep>0){ctx.fillStyle=M[3];for(let k=0;k<dep*2;k++){ctx.beginPath();ctx.arc(kx+(k%3-1)*8,ey1-18+(k%4-2)*6,2.5,0,7);ctx.fill()}}
  text(ctx,leftIsAnode?'陽極（＋）':'陰極（－）',ax,ey0-6,{align:'center',size:11,col:C.mute});text(ctx,leftIsAnode?'陰極（－）鑰匙':'陽極（＋）鑰匙',kx,ey0-6,{align:'center',size:11,col:C.mute});
  ctx.fillStyle=M[2];ctx.strokeStyle=C.ink;for(const p of ions){const x=leftIsAnode?ax+(kx-ax)*p.x:kx-(kx-ax)*p.x,y=by+bh*.2+p.y*bh*.55;ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill();ctx.stroke()}
  // battery and wires
  const tx=W*.84,ty=H*.22;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(ax,ey0);ctx.lineTo(ax,H*.08);ctx.lineTo(tx,H*.08);ctx.lineTo(tx,ty-14);ctx.moveTo(tx,ty+14);ctx.lineTo(tx,ty+30);ctx.lineTo(W*.75,ty+30);ctx.lineTo(W*.75,H*.08+18);ctx.lineTo(kx,H*.08+18);ctx.lineTo(kx,ey0);ctx.stroke();
  ctx.lineWidth=2;const top=rev?6:-6;ctx.beginPath();ctx.moveTo(tx-12,ty+top);ctx.lineTo(tx+12,ty+top);ctx.moveTo(tx-6,ty-top);ctx.lineTo(tx+6,ty-top);ctx.stroke();ctx.lineWidth=1;text(ctx,'電池',tx+16,ty+4,{size:11,col:C.mute});
  const min=Math.abs(Q)/I/60;text(ctx,`${Math.abs(mass).toFixed(3)} g`,W*.86,H*.62,{align:'center',size:20,mono:1,w:500});text(ctx,rev?'鑰匙被溶掉的'+M[0]:'鍍在鑰匙上的'+M[0],W*.86,H*.62+18,{align:'center',size:11,col:C.mute});text(ctx,`${Math.round(Math.abs(Q))} 庫侖`,W*.86,H*.8,{align:'center',size:13,mono:1,col:C.mute});
  L.out(rev?`正負極接反了：鑰匙變成陽極，表面的金屬反而被溶進溶液，約 ${Math.abs(mass).toFixed(3)} 公克。`:`${I.toFixed(1)} 安培通電約 ${min.toFixed(0)} 分鐘，共 ${Math.round(Q)} 庫侖，依法拉第定律，鑰匙上鍍了約 ${mass.toFixed(3)} 公克的${M[0]}，陽極也少了同樣多。電流或時間加倍，鍍上的量也加倍。`)};
};

// ---------- LAB: telegraph with earth return ----------
REG.telegraph=sec=>{const L=Lab(sec,{ratio:.46,min:260,label:'兩站之間的電報電路，可切換用大地或回路導線',hint:'按住畫面上的電鍵或下面的按鈕發報；對方的發聲器會喀一聲。'});if(!L)return;
 let km=50,earth=true,down=false,arm=0,flow=0;
 L.range('線路長度',5,200,5,km,v=>km=v,v=>v+' 公里');
 L.grp([[true,'用大地當回路'],[false,'用回路導線']],earth,k=>earth=k,'回路');
 const kb=document.createElement('button');kb.type='button';kb.textContent='按住電鍵';L.add(kb);
 const press=v=>{if(v&&!down){down=true;const c=calc();if(c.I>=.03)click()}else if(!v&&down){down=false;const c=calc();if(c.I>=.03)setTimeout(click,10)}kb.setAttribute('aria-pressed',down);L.dirty=true};
 kb.addEventListener('pointerdown',e=>{e.preventDefault();press(true)});kb.addEventListener('pointerup',()=>press(false));kb.addEventListener('pointerleave',()=>press(false));
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);if(p.x<L.W*.3&&p.y>L.H*.35){press(true);L.cv.setPointerCapture(e.pointerId);e.preventDefault()}});L.cv.addEventListener('pointerup',()=>press(false));
 const calc=()=>{const Rl=km*8,R=earth?Rl+20+6:2*Rl+20;return{R,I:40/R}};
 L.step=dt=>{const c=calc();const want=down&&c.I>=.03?1:0;arm+=(want-arm)*Math.min(1,dt*30);if(down)flow+=dt*c.I*80;L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const c=calc();
  const ax=W*.12,bx=W*.86,ly=H*.18,gy=H*.82;
  // poles
  ctx.strokeStyle=C.mute;for(let k=0;k<6;k++){const x=W*.24+k*(W*.5/5);ctx.beginPath();ctx.moveTo(x,ly-6);ctx.lineTo(x,gy);ctx.stroke()}
  ctx.strokeStyle=C.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ax,ly);ctx.lineTo(bx,ly);ctx.stroke();ctx.lineWidth=1;text(ctx,`線路 ${km} 公里`,W/2,ly-10,{align:'center',size:11,col:C.mute});
  if(!earth){ctx.beginPath();ctx.moveTo(ax,ly+16);ctx.lineTo(bx,ly+16);ctx.stroke();text(ctx,'回路導線',W/2,ly+30,{align:'center',size:11,col:C.mute})}
  // ground
  ctx.fillStyle=alpha(C.mute,.12);ctx.fillRect(0,gy,W,H-gy);ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke();if(earth)text(ctx,'大地',W/2,gy+18,{align:'center',size:11,col:C.mute});
  // station A: battery + key
  ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(ax,ly);ctx.lineTo(ax,H*.4);ctx.stroke();
  const kx=ax,ky=H*.5;ctx.beginPath();ctx.moveTo(kx-24,ky+10);ctx.lineTo(kx+20,ky+10-(down?0:10));ctx.stroke();ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(kx+22,ky+10-(down?0:10),4,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(ax,H*.4);ctx.lineTo(ax+16,ky+10);ctx.stroke();text(ctx,'電鍵',kx-30,ky,{size:11,col:C.mute,align:'right'});
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax-10,H*.64);ctx.lineTo(ax+10,H*.64);ctx.moveTo(ax-5,H*.68);ctx.lineTo(ax+5,H*.68);ctx.stroke();ctx.lineWidth=1;text(ctx,'電池',ax+14,H*.67,{size:11,col:C.mute});
  ctx.beginPath();ctx.moveTo(ax-24,ky+10);ctx.lineTo(ax-24,H*.6);ctx.lineTo(ax,H*.6);ctx.lineTo(ax,H*.64);ctx.moveTo(ax,H*.68);ctx.lineTo(ax,earth?gy+8:ly+16);ctx.stroke();if(earth){ctx.fillStyle=C.ink;ctx.fillRect(ax-10,gy+8,20,4)}
  // station B: sounder
  const sx=bx,sy=H*.45;ctx.beginPath();ctx.moveTo(bx,ly);ctx.lineTo(bx,sy-20);ctx.stroke();ctx.fillStyle=alpha(C.hot,.25);ctx.fillRect(sx-12,sy-20,24,30);ctx.strokeRect(sx-12,sy-20,24,30);
  const armY=sy-30+arm*6;ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx-30,sy-34);ctx.lineTo(sx+20,armY);ctx.stroke();ctx.lineWidth=1;text(ctx,'發聲器',sx+18,sy+26,{size:11,col:C.mute});
  ctx.beginPath();ctx.moveTo(sx,sy+10);ctx.lineTo(sx,earth?gy+8:ly+16);ctx.stroke();if(earth){ctx.fillStyle=C.ink;ctx.fillRect(sx-10,gy+8,20,4)}
  if(down&&c.I>.003){ctx.fillStyle=C.hot;const path=earth?[[ax,H*.4],[ax,ly],[bx,ly],[bx,gy+10],[ax,gy+10],[ax,H*.68]]:[[ax,H*.4],[ax,ly],[bx,ly],[bx,ly+16],[ax,ly+16],[ax,H*.68]];let tot=0;const seg=[];for(let i=0;i<path.length-1;i++){const l=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);seg.push(l);tot+=l}
   for(let k=0;k<14;k++){let d=((flow*40+k*tot/14)%tot+tot)%tot;for(let i=0;i<seg.length;i++){if(d<=seg[i]){const t=d/seg[i];ctx.beginPath();ctx.arc(path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t,2.4,0,7);ctx.fill();break}d-=seg[i]}}}
  const ok=c.I>=.03;L.out(`電路總電阻約 ${Math.round(c.R)} Ω，40 V 的電池送出 ${(c.I*1000).toFixed(0)} mA。${ok?'夠推動對方的發聲器。':'電流太小，對方的發聲器動不了。'}${earth?'用大地當回路，只要一條線，電阻也幾乎減半。':'多一條回路導線，電阻變成將近兩倍。'}`)};
};

// ---------- LAB: submarine cable ----------
REG.cable=sec=>{const L=Lab(sec,{ratio:.52,min:300,label:'長海底電纜使訊號變形的模擬',hint:'發出的是雙電流訊號：點朝上、劃朝下，長度一樣。'});if(!L)return;
 let km=500,cond=false,wpm=12;const seq=[];
 const CODE={S:'...',O:'---'};'SOS'.split('').forEach((ch,i)=>{for(const e of CODE[ch]){seq.push(e==='.'?1:-1,0)}seq.push(0,0)});seq.push(0,0,0,0);
 L.range('電纜長度',50,4000,50,km,v=>km=v,v=>v+' 公里');
 L.range('發報速度',5,40,1,wpm,v=>wpm=v,v=>v+' 字/分');
 L.add(L.btn('加電容器（第 50 段）',b=>{cond=!cond;b.setAttribute('aria-pressed',cond)},false));
 function sim(){const N=seq.length,sub=40,out=[],inp=[];const tau=Math.max(.02,(km/1000)**2*.09*(wpm/12));let y=0,y2=0,prev=0;for(let r=0;r<2;r++)for(let i=0;i<N;i++)for(let j=0;j<sub;j++){const s=seq[i];const dt=1/sub;y+=(s-y)*Math.min(1,dt/tau);y2+=(y-y2)*Math.min(1,dt/tau);let o=y2;if(cond){o=y2+(y2-prev)/dt*tau*.9;}prev=y2;if(r===1){inp.push(s);out.push(o)}}return{inp,out,tau}}
 let res=sim();const re=()=>{res=sim()};sec.addEventListener('input',re);sec.addEventListener('click',()=>setTimeout(re,0));
 L.step=dt=>{L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const{inp,out,tau}=res;
  const gx=W*.06,gw=W*.88;const row=(y0,arr,lab,col,sc)=>{const h=H*.12;ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(gx,y0);ctx.lineTo(gx+gw,y0);ctx.stroke();text(ctx,lab,gx,y0-h-6,{size:11,col:C.mute});ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();arr.forEach((v,i)=>{const x=gx+gw*i/(arr.length-1),y=y0-clamp(v*sc,-1.3,1.3)*h;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.lineWidth=1};
  row(H*.2,inp,'送出的訊號：S O S（點朝上、劃朝下）',C.ink,1);
  let mx=0;out.forEach(v=>mx=Math.max(mx,Math.abs(v)));const sc=mx>0?1/Math.max(mx,.15):1;
  row(H*.52,out,`收到的電流（已放大 ${sc.toFixed(1)} 倍）`,C.hot,sc);
  // mirror galvanometer spot
  const t=(L.t*.35)%1,idx=Math.floor(t*(out.length-1)),v=out[idx]*sc;const sy=H*.84,sx=W/2+clamp(v,-1.3,1.3)*W*.3;
  ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(W*.15,sy);ctx.lineTo(W*.85,sy);ctx.stroke();for(let k=-5;k<=5;k++){ctx.beginPath();ctx.moveTo(W/2+k*W*.06,sy-5);ctx.lineTo(W/2+k*W*.06,sy+5);ctx.stroke()}
  ctx.save();ctx.fillStyle='rgba(242,193,78,.95)';ctx.shadowColor='#f2c14e';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(sx,sy,6,0,7);ctx.fill();ctx.restore();text(ctx,'鏡式檢流計的光點',W/2,sy+22,{align:'center',size:11,col:C.mute});
  ctx.strokeStyle=C.mute;ctx.beginPath();ctx.moveTo(gx+gw*t,H*.06);ctx.lineTo(gx+gw*t,H*.66);ctx.stroke();
  const clear=tau<.25;L.out(`${km} 公里的電纜像一個巨大的萊頓瓶，訊號被拖慢、抹平。${clear?'現在點和劃還分得清楚。':tau<.8?'點和劃開始黏在一起，只看得出起伏。':'訊號幾乎糊成一片，必須放慢發報速度。'}${cond?'加了電容器，波形變得比較尖銳。':''}`)};
};

// ---------- LAB: telephone ----------
REG.phone=sec=>{const L=Lab(sec,{ratio:.52,min:300,label:'貝爾電話與碳粒送話器傳送聲音的比較',hint:'按「聽聽看」會發出聲音，模擬對方聽筒聽到的音量。'});if(!L)return;
 let type='bell',km=10,vol=.7,fq=330,listen=false,osc=null,gn=null;
 L.grp([['bell','貝爾式（磁鐵線圈）'],['carbon','愛迪生碳粒送話器＋電池']],type,k=>type=k,'送話器');
 L.range('線路長度',1,200,1,km,v=>km=v,v=>v+' 公里');
 L.range('說話音量',0,1,.05,vol,v=>vol=v,v=>Math.round(v*100)+'%');
 L.grp([[220,'低音'],[330,'中音'],[523,'高音']],fq,k=>fq=k,'音高');
 const lb=L.add(L.btn('聽聽看',b=>{listen=!listen;b.setAttribute('aria-pressed',listen);if(listen){const a=AC();if(!a)return;osc=a.createOscillator();gn=a.createGain();gn.gain.value=0;osc.connect(gn).connect(a.destination);osc.start()}else if(osc){osc.stop();osc=null}},false));
 addEventListener('hashchange',()=>{if(osc){osc.stop();osc=null;listen=false;lb.setAttribute('aria-pressed',false)}});
 const recv=()=>type==='bell'?vol*.35*Math.exp(-km/30):vol*Math.min(1,.9*Math.exp(-km/90));
 L.step=dt=>{if(osc){osc.frequency.value=fq;gn.gain.setTargetAtTime(recv()*.3,_ac.currentTime,.05)}if(!document.contains(sec)&&osc){osc.stop();osc=null}L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const r=recv(),t=L.t;
  const dia=(x,y,amp,lab)=>{ctx.strokeStyle=C.ink;ctx.strokeRect(x-26,y-40,52,80);const d=Math.sin(t*fq/40)*amp*8;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-30,y-44);ctx.quadraticCurveTo(x-30+d,y,x-30,y+44);ctx.stroke();ctx.lineWidth=1;ctx.fillStyle=alpha(C.cold,.3);ctx.fillRect(x-8,y-24,40,14);ctx.fillStyle=alpha(C.hot,.4);ctx.fillRect(x-14,y-28,12,22);text(ctx,lab,x,y+58,{align:'center',size:11,col:C.mute})};
  dia(W*.14,H*.4,vol,type==='bell'?'送話器：磁鐵＋線圈':'送話器：碳粒＋電池');dia(W*.86,H*.4,r,'受話器（貝爾式）');
  if(type==='carbon'){ctx.lineWidth=2;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(W*.14-10,H*.82);ctx.lineTo(W*.14+10,H*.82);ctx.moveTo(W*.14-5,H*.86);ctx.lineTo(W*.14+5,H*.86);ctx.stroke();ctx.lineWidth=1;text(ctx,'電池',W*.14+16,H*.85,{size:11,col:C.mute})}
  const gx=W*.24,gw=W*.52,y0=H*.4;ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(gx,y0);ctx.lineTo(gx+gw,y0);ctx.stroke();text(ctx,`線路 ${km} 公里`,W/2,y0+H*.2+14,{align:'center',size:11,col:C.mute});
  ctx.strokeStyle=C.hot;ctx.lineWidth=1.6;ctx.beginPath();for(let i=0;i<=200;i++){const f=i/200,x=gx+gw*f;const a=(type==='bell'?vol*.35:vol*.9)*Math.exp(-km*f/(type==='bell'?30:90));const y=y0-Math.sin(f*fq/12-t*fq/40)*a*H*.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.lineWidth=1;
  L.out(`對方聽到的音量約是你說話的 ${Math.round(r/Math.max(vol,.01)*100)}%。${type==='bell'?'貝爾電話靠聲音本身發電，電流很弱，線路一長就聽不清楚。':'碳粒送話器只負責「控制」電池的電流，聲音強得多，可以傳得更遠。'}`)};
};

// ---------- LAB: filament temperature & glow ----------
REG.glow=sec=>{const L=Lab(sec,{ratio:.48,min:280,label:'燈絲溫度、發光顏色與發光效率的模擬',hint:'溫度越高，看得見的光所占比例越高；但超過熔點，燈絲就燒斷了。'});if(!L)return;
 const MAT={pt:['鉑',1768],c:['碳',3550],w:['鎢',3422]};let mat='c',T=1800;
 L.grp(Object.entries(MAT).map(([k,v])=>[k,v[0]+'絲']),mat,k=>mat=k,'燈絲材料');
 const r=L.range('溫度',400,3600,50,T,v=>T=v,v=>v+' °C');
 const planck=(lam,K)=>Math.pow(lam,-5)/(Math.exp(0.014388/(lam*K))-1);
 const visFrac=K=>{let tot=0,vis=0;for(let l=1e-7;l<4e-5;l*=1.01){const b=planck(l,K)*l*.01;tot+=b;if(l>=3.8e-7&&l<=7.5e-7)vis+=b}return vis/tot};
 const col=K=>{const t=K/100;let r,g,b;if(t<=66){r=255;g=99.47*Math.log(t)-161.12;b=t<=19?0:138.52*Math.log(t-10)-305.04}else{r=329.7*Math.pow(t-60,-.1332);g=288.12*Math.pow(t-60,-.0755);b=255}return[r,g,b].map(x=>clamp(x,0,255)|0)};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const K=T+273,melt=T>MAT[mat][1],vf=visFrac(K),pw=Math.pow(K/2073,4);const lum=clamp(vf*pw/(visFrac(2873)*Math.pow(2873/2073,4)),0,1.4);
  const cx=W*.3,cy=H*.48,br=Math.min(H*.36,W*.2);
  const[rr,gg,bb]=col(K);const glowA=melt?0:clamp(Math.pow(lum,.5),0,1);
  if(glowA>.02){const g=ctx.createRadialGradient(cx,cy,4,cx,cy,br*1.4);g.addColorStop(0,`rgba(${rr},${gg},${bb},${.85*glowA})`);g.addColorStop(1,`rgba(${rr},${gg},${bb},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,br*1.4,0,7);ctx.fill()}
  ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(cx,cy-br*.1,br*.8,Math.PI*.7,Math.PI*2.3);ctx.lineTo(cx+br*.3,cy+br*.95);ctx.lineTo(cx-br*.3,cy+br*.95);ctx.closePath();ctx.stroke();
  ctx.strokeRect(cx-br*.32,cy+br*.95,br*.64,br*.3);
  ctx.lineWidth=2.5;ctx.strokeStyle=melt?C.mute:(T<550?C.ink:`rgb(${rr},${gg},${bb})`);ctx.beginPath();ctx.moveTo(cx-br*.2,cy+br*.9);ctx.lineTo(cx-br*.2,cy);if(!melt){ctx.quadraticCurveTo(cx,cy-br*.6,cx+br*.2,cy)}else{ctx.lineTo(cx-br*.05,cy-br*.25);ctx.moveTo(cx+br*.05,cy-br*.25);ctx.lineTo(cx+br*.2,cy)}ctx.lineTo(cx+br*.2,cy+br*.9);ctx.stroke();ctx.lineWidth=1;
  // bars
  const bx=W*.58,bw=W*.36;const bar=(y,lab,v,txt,c)=>{text(ctx,lab,bx,y-6,{size:12,col:C.mute});ctx.strokeStyle=C.line;ctx.strokeRect(bx,y,bw,12);ctx.fillStyle=c;ctx.fillRect(bx,y,bw*clamp(v,0,1),12);text(ctx,txt,bx+bw,y-6,{size:12,mono:1,align:'right'})};
  bar(H*.2,'看得見的光占全部輻射',vf/0.45,(vf*100).toFixed(1)+'%',C.hot);
  bar(H*.4,'亮度（相對）',lum/1.4,melt?'0':lum.toFixed(2),'#f2c14e');
  // melting scale
  const sy=H*.7;ctx.strokeStyle=C.line;ctx.beginPath();ctx.moveTo(bx,sy);ctx.lineTo(bx+bw,sy);ctx.stroke();const X=t=>bx+bw*(t-400)/3200;
  for(const[k,[n,m]]of Object.entries(MAT)){ctx.strokeStyle=C.mute;ctx.beginPath();ctx.moveTo(X(m),sy-6);ctx.lineTo(X(m),sy+6);ctx.stroke();text(ctx,n,X(m),sy+20,{size:11,align:'center',col:k===mat?C.ink:C.mute})}
  ctx.fillStyle=C.hot;ctx.beginPath();ctx.moveTo(X(T),sy-8);ctx.lineTo(X(T)-5,sy-16);ctx.lineTo(X(T)+5,sy-16);ctx.closePath();ctx.fill();text(ctx,'熔點（°C）',bx,sy+36,{size:11,col:C.mute});
  let m;if(melt)m=`${MAT[mat][0]}的熔點約 ${MAT[mat][1]} °C，燈絲燒斷了。`;else if(T<550)m='還不到 550 °C，看不到光，只有紅外線的熱。';else m=`${T} °C 時，看得見的光只占全部輻射的 ${(vf*100).toFixed(1)}%，其餘都是熱。溫度越高，比例越高，所以作者說燈絲要盡量燒熱。${mat==='pt'?'但鉑太早熔化。':mat==='w'?'鎢的熔點高，後來取代了碳絲。':''}`;L.out(m)};
};

// ---------- LAB: series vs parallel lamps ----------
REG.lamps=sec=>{const L=Lab(sec,{ratio:.46,min:260,label:'串聯與並聯電燈的比較，可點燈泡讓燈絲燒斷',hint:'點一下燈泡，讓它的燈絲燒斷；再點一次換新燈泡。'});if(!L)return;
 let par=true;const broken=[false,false,false,false];const n=4;
 L.grp([[false,'串聯（像一串珠子）'],[true,'並聯（像梯子的橫檔）']],par,k=>par=k,'接法');
 L.add(L.btn('全部換新',()=>broken.fill(false)));
 const pos=()=>{const W=L.W,H=L.H;return broken.map((_,i)=>par?[W*.3+i*W*.17,H*.5]:[W*.22+i*W*.19,H*.28])};
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e);pos().forEach(([x,y],i)=>{if(Math.hypot(p.x-x,p.y-y)<22){broken[i]=!broken[i];if(broken[i])try{click()}catch(_){}L.dirty=true}})});
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const P=pos();const any=broken.some(b=>b),on=par?broken.map(b=>!b):broken.map(()=>!any);const bright=par?1:1/(n*n);
  ctx.strokeStyle=C.ink;const sx=W*.08;
  if(par){const top=H*.22,bot=H*.78;ctx.beginPath();ctx.moveTo(sx,top);ctx.lineTo(W*.86,top);ctx.moveTo(sx,bot);ctx.lineTo(W*.86,bot);ctx.moveTo(sx,top);ctx.lineTo(sx,H*.44);ctx.moveTo(sx,H*.56);ctx.lineTo(sx,bot);ctx.stroke();P.forEach(([x,y])=>{ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,y-14);ctx.moveTo(x,y+14);ctx.lineTo(x,bot);ctx.stroke()})}
  else{const y=P[0][1],bot=H*.78;ctx.beginPath();ctx.moveTo(sx,H*.44);ctx.lineTo(sx,y);P.forEach(([x],i)=>{ctx.lineTo(x-14,y);ctx.moveTo(x+14,y)});ctx.lineTo(W*.9,y);ctx.lineTo(W*.9,bot);ctx.lineTo(sx,bot);ctx.lineTo(sx,H*.56);ctx.stroke()}
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx-10,H*.44);ctx.lineTo(sx+10,H*.44);ctx.moveTo(sx-5,H*.56);ctx.lineTo(sx+5,H*.56);ctx.stroke();ctx.lineWidth=1;text(ctx,'110 V',sx+14,H*.52,{size:12,mono:1});
  P.forEach(([x,y],i)=>{const b=on[i]?bright:0;ctx.fillStyle=`rgba(242,193,78,${.08+.92*Math.sqrt(b)})`;ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill();ctx.strokeStyle=C.ink;ctx.stroke();if(b>.1){ctx.save();ctx.shadowColor='#f2c14e';ctx.shadowBlur=22*b;ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill();ctx.restore()}
   ctx.strokeStyle=broken[i]?C.mute:C.ink;ctx.beginPath();if(broken[i]){ctx.moveTo(x-7,y+6);ctx.lineTo(x-3,y-4);ctx.moveTo(x+3,y-4);ctx.lineTo(x+7,y+6)}else{ctx.moveTo(x-7,y+6);ctx.quadraticCurveTo(x,y-14,x+7,y+6)}ctx.stroke();if(broken[i])text(ctx,'燒斷',x,y+30,{align:'center',size:11,col:C.hot})});
  let m;if(par)m=`並聯：每盞燈都直接接 110 V，一樣亮。${any?'燒斷的那盞熄了，其他照樣亮，所以家裡的燈和插座都用並聯。':'點一盞燈讓它燒斷看看。'}`;
  else m=any?'串聯：只要一盞燒斷，電路就斷了，全部熄滅。老式聖誕燈串就有這個毛病。':`串聯：110 V 由 4 盞燈分，每盞只分到 27.5 V，亮度只剩並聯的 1/16。`;L.out(m)};
};

// ---------- LAB: power transmission voltage ----------
REG.power=sec=>{const L=Lab(sec,{ratio:.46,min:260,label:'不同電壓輸電時線路損耗的比較',hint:'假設要把 100 kW 送到遠方的小鎮，線路每公里電阻 0.2 Ω（來回合計）。'});if(!L)return;
 let V=2000,km=20,flow=0;
 L.grp([[110,'110 V'],[2000,'2,000 V'],[20000,'2 萬 V'],[161000,'16.1 萬 V'],[345000,'34.5 萬 V']],V,k=>V=k,'輸電電壓');
 L.range('距離',1,200,1,km,v=>km=v,v=>v+' 公里');
 const calc=()=>{const P=1e5,R=.2*km,I=P/V,loss=I*I*R;return{P,R,I,loss,eff:P/(P+loss)}};
 L.step=dt=>{flow+=dt;L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const c=calc();const hot=clamp(c.loss/c.P,0,1);
  const y=H*.42,x0=W*.14,x1=W*.86;
  ctx.strokeStyle=C.ink;ctx.strokeRect(W*.02,y-26,W*.1,52);text(ctx,'發電廠',W*.07,y+44,{align:'center',size:11,col:C.mute});
  for(const[x,lab]of[[x0+12,'升壓'],[x1-12,'降壓']]){ctx.beginPath();ctx.arc(x-5,y,9,0,7);ctx.arc(x+5,y,9,0,7);ctx.stroke();text(ctx,lab,x,y+28,{align:'center',size:10,col:C.mute})}
  ctx.lineWidth=3;ctx.strokeStyle=`rgb(${Math.round(80+175*hot)},${Math.round(80-40*hot)},${Math.round(80-40*hot)})`;ctx.beginPath();ctx.moveTo(x0+24,y-6);ctx.lineTo(x1-24,y-6);ctx.moveTo(x0+24,y+6);ctx.lineTo(x1-24,y+6);ctx.stroke();ctx.lineWidth=1;
  if(hot>.05){ctx.save();ctx.shadowColor='rgba(255,80,40,.9)';ctx.shadowBlur=18*hot;ctx.strokeStyle='rgba(255,90,40,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0+24,y-6);ctx.lineTo(x1-24,y-6);ctx.stroke();ctx.restore()}
  text(ctx,`${V.toLocaleString()} V · ${km} km · 電流 ${c.I<10?c.I.toFixed(2):Math.round(c.I)} A`,W/2,y-18,{align:'center',size:12,mono:1});
  // houses
  const lit=c.eff;for(let k=0;k<4;k++){const hx=W*.9+((k%2)*W*.05)-W*.025,hy=y-20+Math.floor(k/2)*30;ctx.strokeStyle=C.ink;ctx.strokeRect(hx-9,hy,18,14);ctx.beginPath();ctx.moveTo(hx-11,hy);ctx.lineTo(hx,hy-9);ctx.lineTo(hx+11,hy);ctx.stroke();ctx.fillStyle=`rgba(242,193,78,${lit})`;ctx.fillRect(hx-4,hy+4,8,6)}
  // bars
  const bx=W*.14,bw=W*.72,by=H*.72;ctx.strokeStyle=C.line;ctx.strokeRect(bx,by,bw,16);ctx.fillStyle=C.ok;ctx.fillRect(bx,by,bw*c.eff,16);ctx.fillStyle=C.hot;ctx.fillRect(bx+bw*c.eff,by,bw*(1-c.eff),16);
  text(ctx,`送到小鎮 ${(c.eff*100).toFixed(c.eff>.999?2:1)}%`,bx,by+32,{size:12,col:C.ok});text(ctx,`線路上變成熱 ${((1-c.eff)*100).toFixed(1)}%`,bx+bw,by+32,{size:12,col:C.hot,align:'right'});
  L.out(c.loss>c.P?`用 ${V} V 送 100 kW 要 ${Math.round(c.I)} A 的大電流，導線上的損耗比送到的電還多，根本送不過去。`:`電壓 ${V.toLocaleString()} V 時電流 ${c.I<10?c.I.toFixed(2):Math.round(c.I)} A，線路損耗 ${(c.loss/1000).toFixed(c.loss<1000?3:1)} kW。電壓提高 10 倍，電流變 1/10，損耗變 1/100，所以要用變壓器升到高壓再送。`)};
};

// ---------- LAB: hydro power calculator ----------
REG.hydro=sec=>{const L=Lab(sec,{ratio:.46,min:260,label:'依流量與落差計算水力發電功率',hint:'功率＝水的密度 × 重力加速度 × 流量 × 落差 × 效率（以 85% 計）。'});if(!L)return;
 let Q=8495,h=84,ang=0;const drops=[];
 const qs=L.range('流量',1,10000,1,Q,v=>Q=v,v=>v.toLocaleString()+' m³/s');
 const hs=L.range('落差',1,200,1,h,v=>h=v,v=>v+' m');
 const preset=(q,hh)=>{Q=q;h=hh;qs.value=q;hs.value=hh;qs.dispatchEvent(new Event('input'));hs.dispatchEvent(new Event('input'))};
 L.add(L.btn('原書的尼加拉',()=>preset(8495,84)));L.add(L.btn('一條小溪',()=>preset(5,20)));
 const Pw=()=>1000*9.81*Q*h*.85;
 L.step=dt=>{const P=Pw();ang+=dt*clamp(Math.cbrt(P/1e6),.2,6);if(Math.random()<dt*clamp(Q/200,1,40))drops.push({x:Math.random(),y:0,v:0});for(const d of drops){d.v+=9.8*dt*.6;d.y+=d.v*dt*.12}for(let i=drops.length-1;i>=0;i--)if(drops[i].y>1)drops.splice(i,1);L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const P=Pw();
  const cx=W*.08,cw=W*.2,top=H*.12,fall=clamp(h/200,.1,1)*H*.62;ctx.fillStyle=alpha(C.cold,.35);ctx.fillRect(0,top,cx+cw*.3,8+clamp(Q/10000,0,1)*16);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(cx+cw*.3,top+24);ctx.lineTo(cx+cw*.3,top+fall);ctx.lineTo(W*.42,top+fall);ctx.stroke();
  ctx.fillStyle=alpha(C.cold,.6);for(const d of drops){ctx.beginPath();ctx.arc(cx+cw*.3+4+d.x*clamp(Q/10000*30,4,30),top+16+d.y*fall,1.8,0,7);ctx.fill()}
  ctx.setLineDash([3,3]);ctx.strokeStyle=C.mute;ctx.beginPath();ctx.moveTo(cx+cw*.3-14,top+8);ctx.lineTo(cx+cw*.3-14,top+fall);ctx.stroke();ctx.setLineDash([]);text(ctx,`${h} m`,cx+cw*.3-18,top+fall/2,{size:11,col:C.mute,align:'right'});
  const tx=cx+cw*.3+40,ty=top+fall-20,tr=16;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(tx,ty,tr,0,7);ctx.stroke();for(let k=0;k<6;k++){const a=ang+k*Math.PI/3;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+Math.cos(a)*tr,ty+Math.sin(a)*tr);ctx.stroke()}text(ctx,'渦輪機',tx,ty+tr+14,{align:'center',size:11,col:C.mute});
  const fmt=w=>w>=1e9?(w/1e9).toFixed(2)+' GW':w>=1e6?(w/1e6).toFixed(1)+' MW':w>=1e3?(w/1e3).toFixed(1)+' kW':Math.round(w)+' W';
  const bx=W*.5;text(ctx,fmt(P),bx,H*.3,{size:26,mono:1,w:500});text(ctx,'發電功率',bx,H*.3+18,{size:11,col:C.mute});
  text(ctx,`${Math.round(P/746).toLocaleString()} 馬力`,bx,H*.52,{size:16,mono:1});text(ctx,`約 ${Math.round(P/400).toLocaleString()} 戶家庭的平均用電`,bx,H*.52+20,{size:12,col:C.mute});text(ctx,'（每戶以平均 0.4 kW 估算）',bx,H*.52+36,{size:10,col:C.mute});
  L.out(`每秒 ${Q.toLocaleString()} 立方公尺的水落下 ${h} 公尺，扣掉損耗大約是 ${fmt(P)}。${Q>8000&&Q<9000&&h>78&&h<90?'原書說尼加拉約有九百萬馬力，扣掉渦輪機損耗約七百萬馬力，和這裡算的差不多。':'流量和落差任何一個加倍，功率就加倍。'}`)};
};

// ---------- CH9: trembling bell ----------
function ding(){const a=AC();if(!a)return;const t=a.currentTime;const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.5);g.connect(a.destination);for(const[f,v]of[[1320,1],[2680,.45],[3950,.2]]){const o=a.createOscillator();o.frequency.value=f;const gg=a.createGain();gg.gain.value=v;o.connect(gg).connect(g);o.start(t);o.stop(t+.52)}}
REG.bell=sec=>{const L=Lab(sec,{ratio:.56,min:280,label:'顫動電鈴的電路與機構，按住按鈕讓錘子連續敲鈴',hint:'按住畫面左下的按鈕（或下面的按鈕）不放。開慢動作，看接點怎樣一開一合。'});if(!L)return;
 let pressed=false,slow=false,snd=true,a=0,v=0,hits=[],lastHit=0;
 const kb=L.add(L.btn('按住按鈕',()=>{}));kb.setAttribute('aria-pressed',false);
 const set=p=>{pressed=p;kb.setAttribute('aria-pressed',p);L.dirty=true};
 kb.onclick=null;kb.addEventListener('pointerdown',e=>{e.preventDefault();set(true)});['pointerup','pointerleave','pointercancel'].forEach(ev=>kb.addEventListener(ev,()=>set(false)));
 kb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}});kb.addEventListener('keyup',()=>set(false));
 L.add(L.btn('慢動作',b=>{slow=!slow;b.setAttribute('aria-pressed',slow)},false));
 L.add(L.btn('聲音',b=>{snd=!snd;b.setAttribute('aria-pressed',snd)},true));
 const P=()=>({bx:L.W*.13,by:L.H*.8,r:Math.max(16,L.W*.035)});
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e),q=P();if(Math.hypot(p.x-q.bx,p.y-q.by)<q.r*1.6){L.cv.setPointerCapture(e.pointerId);set(true);e.preventDefault()}});
 ['pointerup','pointercancel'].forEach(ev=>L.cv.addEventListener(ev,()=>{if(pressed)set(false)}));
 const contact=()=>a<.22;const closed=()=>pressed&&contact();
 L.step=dt=>{const sp=slow?.07:1;const h=dt*sp;const n=Math.max(1,Math.ceil(h/.002));for(let i=0;i<n;i++){const d=h/n;const acc=(closed()?5040:0)-1800*a;v+=acc*d;a+=v*d;if(a>=1){a=1;if(v>0){v=-v*.35;const now=performance.now();hits.push(now);if(snd&&now-lastHit>45)try{ding()}catch(_){};lastHit=now}}if(a<=0){a=0;if(v<0)v=0}}
  const now=performance.now();hits=hits.filter(t=>now-t<1000);if(pressed||a>0||v!==0)L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);
  const on=closed(),gap=Math.max(10,W*.03);
  const mx0=W*.34,mx1=W*.5,my=H*.5,ch=Math.max(16,H*.07),pd=H*.11; // two coils at my±pd, poles facing right
  const ax=mx1+gap*(1-a)+6,ay0=my-pd-ch,ay1=my+pd+ch; // armature x
  const Tx=ax+16,Ty=my+pd*.2; // contact screw
  const hx=ax-gap*1.2,hy=H*.13; // hammer ball (lever amplifies)
  const gx=mx1+gap*.25-gap*1.2-Math.max(26,W*.06),gy=hy;
  // wires
  const q=P();const wc=on?C.hot:C.ink;ctx.lineWidth=on?2:1.2;ctx.strokeStyle=wc;
  const bat={x:W*.13,y:H*.38};
  ctx.beginPath();ctx.moveTo(bat.x,bat.y+14);ctx.lineTo(bat.x,q.by-q.r);ctx.stroke(); // battery - to button
  ctx.beginPath();ctx.moveTo(q.bx+q.r,q.by);ctx.lineTo(mx0-12,q.by);ctx.lineTo(mx0-12,my+pd);ctx.lineTo(mx0,my+pd);ctx.stroke(); // button to coil
  ctx.beginPath();ctx.moveTo(mx0,my-pd);ctx.lineTo(mx0-12,my-pd);ctx.lineTo(mx0-12,H*.86);ctx.lineTo(W*.72,H*.86);ctx.lineTo(W*.72,ay1+6);ctx.stroke(); // coil to spring base
  ctx.beginPath();ctx.moveTo(Tx+18,Ty);ctx.lineTo(W*.8,Ty);ctx.lineTo(W*.8,H*.06);ctx.lineTo(bat.x,H*.06);ctx.lineTo(bat.x,bat.y-14);ctx.stroke(); // T back to battery +
  ctx.lineWidth=1;
  // battery
  ctx.strokeStyle=C.ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(bat.x-14,bat.y-6);ctx.lineTo(bat.x+14,bat.y-6);ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bat.x-8,bat.y+6);ctx.lineTo(bat.x+8,bat.y+6);ctx.stroke();ctx.lineWidth=1;
  text(ctx,'B 電池',bat.x+20,bat.y+4,{size:12,col:C.mute});
  // button
  ctx.fillStyle=pressed?C.hot:C.card;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.arc(q.bx,q.by,q.r,0,7);ctx.fill();ctx.stroke();text(ctx,'P',q.bx,q.by,{align:'center',base:'middle',w:500,col:pressed?'#fff':C.ink});text(ctx,pressed?'按住中':'按這裡',q.bx,q.by+q.r+14,{align:'center',size:11,col:C.mute});
  // coils + yoke
  ctx.fillStyle=alpha(C.mute,.35);ctx.strokeStyle=C.ink;ctx.fillRect(mx0-6,my-pd-ch/2,8,2*pd+ch);ctx.strokeRect(mx0-6,my-pd-ch/2,8,2*pd+ch);
  for(const yy of[my-pd,my+pd]){ctx.fillStyle=alpha(C.mute,.35);ctx.fillRect(mx0,yy-ch/2,mx1-mx0,ch);ctx.strokeRect(mx0,yy-ch/2,mx1-mx0,ch);ctx.strokeStyle=on?C.hot:C.ink;const t=9;for(let k=0;k<t;k++){const x=mx0+5+(mx1-mx0-10)*k/(t-1);ctx.beginPath();ctx.ellipse(x,yy,2.5,ch*.72,0,0,7);ctx.stroke()}ctx.strokeStyle=C.ink}
  text(ctx,'M 電磁鐵',(mx0+mx1)/2,my+4,{align:'center',size:12,col:C.mute});
  if(on){ctx.strokeStyle=C.mute;ctx.globalAlpha=.6;for(const yy of[my-pd,my+pd]){ctx.beginPath();ctx.moveTo(mx1+2,yy);ctx.lineTo(ax-2,yy);ctx.stroke()}ctx.globalAlpha=1}
  // spring leaf S from base to armature bottom, and armature A
  ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W*.72,ay1+6);ctx.lineTo(ax+4,ay1+6);ctx.stroke();ctx.lineWidth=1;
  ctx.fillStyle=C.card;ctx.fillRect(W*.72-4,ay1+2,8,10);ctx.strokeRect(W*.72-4,ay1+2,8,10);
  ctx.fillStyle=alpha(C.mute,.5);ctx.fillRect(ax,ay0,8,ay1-ay0+6);ctx.strokeRect(ax,ay0,8,ay1-ay0+6);text(ctx,'A',ax+4,ay1+24,{align:'center',size:12,col:C.mute});
  // contact spring on armature back touching T
  const tip=ax+8+12;ctx.strokeStyle=on?C.hot:C.ink;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(ax+8,Ty+18);ctx.quadraticCurveTo(tip,Ty+10,tip,Ty);ctx.stroke();ctx.lineWidth=1;
  ctx.fillStyle=C.card;ctx.strokeStyle=C.ink;const sx=Tx+6+(gap*.22);ctx.fillRect(sx,Ty-5,22,10);ctx.strokeRect(sx,Ty-5,22,10);text(ctx,'T',sx+11,Ty-10,{align:'center',size:12,col:C.mute});
  if(contact()){ctx.fillStyle=pressed?C.hot:C.ink;ctx.beginPath();ctx.arc(sx,Ty,2.5,0,7);ctx.fill()}
  // hammer rod and ball
  ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax+4,ay0);ctx.lineTo(hx+8,hy+8);ctx.stroke();ctx.lineWidth=1;ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx,hy,7,0,7);ctx.fill();text(ctx,'H',hx+12,hy-8,{size:12,col:C.mute});
  // gong
  const gr=Math.max(26,W*.06);ctx.strokeStyle=C.ink;ctx.lineWidth=3;const shake=(performance.now()-lastHit<180)?Math.sin(performance.now()/12)*1.5:0;ctx.beginPath();ctx.arc(gx+shake,gy+gr*.15,gr,-Math.PI*.42,Math.PI*.42);ctx.stroke();ctx.lineWidth=1;text(ctx,'E 鈴碗',gx-gr*.2,gy+gr+20,{align:'center',size:12,col:C.mute});
  if(performance.now()-lastHit<120){ctx.strokeStyle=C.hot;for(let k=1;k<=2;k++){ctx.globalAlpha=.6/k;ctx.beginPath();ctx.arc(gx,gy,gr+k*8,-Math.PI*.4,Math.PI*.4);ctx.stroke()}ctx.globalAlpha=1}
  const rate=hits.length;
  if(!pressed)L.out(a>0?'放開按鈕：電路斷開，錘子回到原位。':'按住按鈕 P，電流就從電池流過電磁鐵，再經彈簧片和接點 T 回來。');
  else if(on&&slow)L.out('接點 T 閉合，電流流過電磁鐵（紅色），把銜鐵 A 吸過去，錘子朝鈴碗揮。');
  else L.out(`銜鐵一被吸開，彈簧片就離開接點 T，電路斷了，磁力消失，彈簧又把它拉回來，接點再閉合……${slow?'（慢動作）':`現在每秒大約敲 ${rate} 下。`}`);
 };
};

// ---------- CH9: X-ray fluoroscope ----------
REG.xray=sec=>{const L=Lab(sec,{ratio:.6,min:300,label:'X 光螢光屏：把屏幕拖到物體上，看穿它的內部',hint:'拖動虛線框的螢光屏。管電壓越高，X 光穿透力越強。'});if(!L)return;
 let obj='hand',kv=60,sc={x:.5,y:.5};
 L.grp([['hand','手'],['purse','錢包'],['pencil','鉛筆'],['razor','角柄剃刀']],obj,k=>obj=k,'物體');
 L.range('管電壓',25,120,5,kv,v=>kv=v,v=>v+' kV');
 const MU={flesh:.35,leather:.4,wood:.3,horn:.45,paper:.12,bone:2.2,graphite:1.4,metal:18};
 const VIS={flesh:'#e2b99a',leather:'#7a4a2b',wood:'#d8a35d',horn:'#5b4636',paper:'#eee',bone:null,graphite:null,metal:'#b8b8b8'};
 // shapes: [type, material, thickness, params...]; units relative to box (0..1)
 function shapes(){const S=[];const R=(m,t,x,y,w,h,r=.02,rot=0)=>S.push({k:'r',m,t,x,y,w,h,r,rot});const E=(m,t,x,y,rx,ry=rx)=>S.push({k:'e',m,t,x,y,rx,ry});const Ln=(m,t,x1,y1,x2,y2,w)=>S.push({k:'l',m,t,x1,y1,x2,y2,w});
  if(obj==='hand'){R('flesh',1,.32,.5,.36,.4,.08);const fx=[[.35,.5,-.22],[.44,.47,-.06],[.53,.47,.02],[.62,.5,.1]];fx.forEach(([x,top,a],i)=>{const len=i===0||i===3?.26:.3;R('flesh',.8,x-.04+Math.sin(a)*.1,top-len,.08,len+.04,.04,a)});R('flesh',.8,.2,.56,.08,.24,.04,-.9);
   // bones
   for(let i=0;i<4;i++){const x=.37+i*.09;Ln('bone',1,x,.84,x+(i-1.5)*.015,.52,.025)}
   fx.forEach(([x,top,a],i)=>{const len=i===0||i===3?.24:.28;const x0=x+(i-1.5)*.015,y0=.5;const dx=Math.sin(a)*len,dy=-len;const seg=[.42,.33,.25];let px=x0,py=y0;let acc=0;seg.forEach(s=>{acc+=s;const nx=x0+dx*acc,ny=y0+dy*acc;Ln('bone',1,px,py-.01,nx,ny+.01,.022);px=nx;py=ny})});
   Ln('bone',1,.3,.75,.22,.62,.026);Ln('bone',1,.22,.62,.16,.5,.022);
   for(let k=0;k<6;k++)E('bone',1,.38+(k%3)*.07,.88+Math.floor(k/3)*.04,.025);
   Ln('bone',1.2,.38,.98,.36,1.1,.05);Ln('bone',1.2,.55,.98,.57,1.1,.04);
   E('metal',1,.44+Math.sin(-.06)*.05,.47-.07,.035,.012); // ring on finger
  }else if(obj==='purse'){R('leather',1,.2,.3,.6,.42,.06);E('metal',1,.35,.46,.06);E('metal',1,.47,.55,.05);E('metal',1,.6,.45,.07);E('metal',1,.42,.6,.04);Ln('metal',1,.62,.62,.74,.62,.02);E('metal',1,.6,.62,.03);R('metal',1,.3,.27,.4,.04,.01)}
  else if(obj==='pencil'){R('wood',1,.1,.45,.72,.1,.01);Ln('graphite',1,.1,.5,.9,.5,.025);S.push({k:'tip',m:'wood',t:1});R('metal',.6,.78,.44,.06,.12,.005);R('flesh',1.2,.84,.45,.06,.1,.03)}
  else{R('horn',1.4,.12,.45,.5,.1,.05);R('metal',1,.58,.42,.32,.12,.01);E('metal',1,.6,.5,.015);E('metal',1,.2,.5,.012);E('metal',1,.5,.5,.012)}
  return S}
 const box=()=>{const s=Math.min(L.W*.7,L.H*.92);return{x:(L.W-s)/2,y:(L.H-s)/2,s}};
 function path(ctx,sh,b){const X=v=>b.x+v*b.s,Y=v=>b.y+v*b.s;ctx.beginPath();
  if(sh.k==='r'){ctx.save();const cx=X(sh.x+sh.w/2),cy=Y(sh.y+sh.h/2);ctx.translate(cx,cy);ctx.rotate(sh.rot);const w=sh.w*b.s,h=sh.h*b.s,r=sh.r*b.s;if(ctx.roundRect)ctx.roundRect(-w/2,-h/2,w,h,r);else ctx.rect(-w/2,-h/2,w,h);ctx.restore()}
  else if(sh.k==='e')ctx.ellipse(X(sh.x),Y(sh.y),sh.rx*b.s,sh.ry*b.s,0,0,7);
  else if(sh.k==='tip'){ctx.moveTo(X(.1),Y(.45));ctx.lineTo(X(.03),Y(.5));ctx.lineTo(X(.1),Y(.55));ctx.closePath()}
  else if(sh.k==='l'){const a=Math.atan2(sh.y2-sh.y1,sh.x2-sh.x1),w=sh.w*b.s/2,nx=-Math.sin(a)*w,ny=Math.cos(a)*w;ctx.moveTo(X(sh.x1)+nx,Y(sh.y1)+ny);ctx.lineTo(X(sh.x2)+nx,Y(sh.y2)+ny);ctx.lineTo(X(sh.x2)-nx,Y(sh.y2)-ny);ctx.lineTo(X(sh.x1)-nx,Y(sh.y1)-ny);ctx.closePath()}}
 const scr=()=>{const s=Math.min(L.W*.36,L.H*.6);return{w:s,h:s*.8,x:sc.x*L.W-s/2,y:sc.y*L.H-s*.4}};
 let drag=null;
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e),r=scr();if(p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h){drag={dx:p.x-sc.x*L.W,dy:p.y-sc.y*L.H};L.cv.setPointerCapture(e.pointerId);e.preventDefault()}});
 L.cv.addEventListener('pointermove',e=>{if(!drag)return;const p=L.ptr(e);sc.x=clamp((p.x-drag.dx)/L.W,.12,.88);sc.y=clamp((p.y-drag.dy)/L.H,.15,.85);L.dirty=true});
 ['pointerup','pointercancel'].forEach(ev=>L.cv.addEventListener(ev,()=>drag=null));
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const b=box(),S=shapes();
  // visible view
  for(const sh of S){if(!VIS[sh.m])continue;path(ctx,sh,b);ctx.fillStyle=VIS[sh.m];ctx.fill();ctx.strokeStyle=alpha(C.ink,.35);ctx.stroke()}
  // fluoroscope
  const r=scr();ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
  const glow='rgb(176,232,150)';ctx.fillStyle='#0e1a0e';ctx.fillRect(r.x,r.y,r.w,r.h);
  const f=Math.pow(60/kv,2.2),fl=Math.min(1,kv/30);ctx.globalAlpha=fl;ctx.fillStyle=glow;ctx.fillRect(r.x,r.y,r.w,r.h);ctx.globalAlpha=1;
  for(const sh of S){const T=Math.exp(-MU[sh.m]*sh.t*f);path(ctx,sh,b);ctx.fillStyle=`rgba(14,26,14,${(1-T)*.97})`;ctx.fill()}
  ctx.restore();
  ctx.strokeStyle=C.ink;ctx.setLineDash([6,4]);ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.setLineDash([]);
  text(ctx,`螢光屏 · ${kv} kV`,r.x+6,r.y-6,{size:11,col:C.mute,mono:1});
  const msg={hand:'手：肉讓 X 光穿過，骨頭擋住它，所以屏上骨頭是暗的，戒指最黑。',purse:'錢包：皮革幾乎透明，硬幣和鑰匙清清楚楚。',pencil:'鉛筆：木頭透明，只看得到中間的筆芯和金屬箍。',razor:'角柄剃刀：牛角柄幾乎看不見，只剩鋼刀片和鉚釘。'}[obj];
  if(kv<40)L.out(`管電壓太低，X 光太弱，連肉都穿不透，屏上一片暗。${obj==='hand'?'把電壓調高。':''}`);
  else if(kv>100)L.out(`電壓很高，X 光穿透力強，連${obj==='hand'?'骨頭':'較薄的東西'}都開始變淡，對比變差。醫院會依部位挑合適的電壓。`);
  else L.out(msg);
 };
};

// ---------- CH10: spark transmitter & coherer receiver ----------
function crackle(){const a=AC();if(!a)return;const n=a.sampleRate*.06,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()<.08?(Math.random()*2-1):0)*Math.exp(-i/n*2);const s=a.createBufferSource();s.buffer=b;const g=a.createGain();g.gain.value=.35;s.connect(g).connect(a.destination);s.start()}
REG.wireless=sec=>{const L=Lab(sec,{ratio:.56,min:300,label:'火花發報機發出電波，遠方的粉末檢波器收報機接收並記在紙帶上',hint:'按住電鍵發報。發報機和收報機的頻率要調到一樣，收報機才會動。'});if(!L)return;
 let key=false,fT=3,fR=2.2,dist=300,night=false,big=false,coh=false,tap=0,waves=[],tape=[],lastSpark=0,offT=0;
 const kb=L.add(L.btn('按住電鍵',()=>{}));kb.onclick=null;kb.setAttribute('aria-pressed',false);
 const set=p=>{if(p===key)return;key=p;kb.setAttribute('aria-pressed',p);if(!p)offT=performance.now();L.dirty=true};
 kb.addEventListener('pointerdown',e=>{e.preventDefault();set(true)});['pointerup','pointerleave','pointercancel'].forEach(ev=>kb.addEventListener(ev,()=>set(false)));
 kb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}});kb.addEventListener('keyup',()=>set(false));
 L.range('發報機頻率',1,5,.1,fT,v=>fT=v,v=>(v*100).toFixed(0)+' kHz');
 L.range('收報機調諧',1,5,.1,fR,v=>fR=v,v=>(v*100).toFixed(0)+' kHz');
 L.range('距離',50,3500,50,dist,v=>dist=v,v=>v+' km');
 L.grp([[false,'白天'],[true,'夜晚']],night,k=>night=k,'時段');
 L.grp([[false,'小功率'],[true,'大功率']],big,k=>big=k,'發報功率');
 const kp=()=>({x:L.W*.1,y:L.H*.78});
 L.cv.addEventListener('pointerdown',e=>{const p=L.ptr(e),q=kp();if(Math.hypot(p.x-q.x,p.y-q.y)<36){L.cv.setPointerCapture(e.pointerId);set(true);e.preventDefault()}});
 ['pointerup','pointercancel'].forEach(ev=>L.cv.addEventListener(ev,()=>set(false)));
 const strength=()=>{const res=1/(1+Math.pow((fT-fR)/.25,2));return res*(night?1:.4)*(big?5:1)*2000/dist};
 L.step=dt=>{const now=performance.now();
  if(key){if(now-lastSpark>70){lastSpark=now;waves.push(0);try{crackle()}catch(_){}}if(strength()>=1)coh=true}
  if(!key&&coh&&now-offT>60){coh=false;tap=1;try{click()}catch(_){}}
  tap=Math.max(0,tap-dt*6);
  for(let i=waves.length-1;i>=0;i--){waves[i]+=dt*1.2;if(waves[i]>1.15)waves.splice(i,1)}
  tape.push(coh?1:0);if(tape.length>600)tape.shift();
  L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);
  const tx=W*.16,ty=H*.38,rx=W*.8,ry=H*.38;const s=strength();
  // sky band
  ctx.fillStyle=alpha(night?C.cold:C.note,.08);ctx.fillRect(0,0,W,H*.12);text(ctx,night?'夜晚：高空電離層反射，傳得遠':'白天：陽光讓低空電離層吸收電波',W/2,H*.08,{align:'center',size:11,col:C.mute});
  // waves
  const maxR=Math.hypot(rx-tx,0);for(const w of waves){const rr=w*maxR;ctx.strokeStyle=C.cold;ctx.globalAlpha=Math.max(0,.6*(1-w))*(big?1:.7);ctx.lineWidth=big?2:1.2;ctx.beginPath();ctx.arc(tx,ty,rr,-Math.PI*.45,Math.PI*.45);ctx.stroke()}ctx.globalAlpha=1;ctx.lineWidth=1;
  // transmitter: antenna, balls, coil box, key
  ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(tx,ty-14);ctx.lineTo(tx,H*.14);ctx.stroke();
  const br=6;for(const[dx,rr]of[[-20,5],[-8,br],[8,br],[20,5]]){ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(tx+dx,ty,rr,0,7);ctx.fill();ctx.stroke()}
  if(key&&performance.now()-lastSpark<50){ctx.strokeStyle=C.hot;ctx.lineWidth=2;for(const[a,b]of[[-15,-14],[-2,2],[14,15]]){ctx.beginPath();ctx.moveTo(tx+a,ty);ctx.lineTo(tx+(a+b)/2,ty-4);ctx.lineTo(tx+b,ty+3);ctx.stroke()}ctx.lineWidth=1}
  text(ctx,'D 火花間隙',tx,ty+22,{align:'center',size:11,col:C.mute});
  const cbx=tx-28,cby=H*.55;ctx.strokeStyle=C.ink;ctx.strokeRect(cbx,cby,56,24);text(ctx,'C 感應線圈',tx,cby+16,{align:'center',size:11,col:key?C.hot:C.mute});
  ctx.beginPath();ctx.moveTo(tx-20,ty+5);ctx.lineTo(tx-20,cby);ctx.moveTo(tx+20,ty+5);ctx.lineTo(tx+20,cby);ctx.stroke();
  const q=kp();ctx.strokeStyle=key?C.hot:C.ink;ctx.beginPath();ctx.moveTo(cbx+10,cby+24);ctx.lineTo(cbx+10,q.y);ctx.lineTo(q.x+24,q.y);ctx.stroke();
  ctx.fillStyle=C.card;ctx.strokeStyle=C.ink;ctx.fillRect(q.x-26,q.y+6,52,8);ctx.strokeRect(q.x-26,q.y+6,52,8);ctx.save();ctx.translate(q.x-20,q.y+2);ctx.rotate(key?.0:-.18);ctx.fillStyle=key?C.hot:C.ink;ctx.fillRect(0,-3,44,5);ctx.beginPath();ctx.arc(40,-6,6,0,7);ctx.fill();ctx.restore();text(ctx,'K 電鍵（按這裡）',q.x,q.y+30,{align:'center',size:11,col:C.mute});
  // receiver: resonator rods, coherer tube, tapper, morse
  ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(rx-60,ry);ctx.lineTo(rx-22,ry);ctx.moveTo(rx+22,ry);ctx.lineTo(rx+60,ry);ctx.stroke();text(ctx,'V',rx-62,ry-8,{size:11,col:C.mute});text(ctx,'V1',rx+52,ry-8,{size:11,col:C.mute});
  ctx.fillStyle=alpha(C.card,1);ctx.beginPath();if(ctx.roundRect)ctx.roundRect(rx-22,ry-8,44,16,8);else ctx.rect(rx-22,ry-8,44,16);ctx.fill();ctx.stroke();
  ctx.fillStyle=C.mute;for(let i=0;i<22;i++){const px=rx-8+((i*37)%16),py=ry-3+((i*13)%7);const cx=coh?rx-4+(i%8):px;ctx.fillRect(cx,py,1.6,1.6)}
  text(ctx,'d 粉末檢波器',rx,ry+24,{align:'center',size:11,col:coh?C.hot:C.mute});
  const hx=rx+26+tap*0,hy=ry-26+(tap>0?tap*14:0);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(rx+40,ry-40);ctx.lineTo(hx,hy);ctx.stroke();ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx,hy,4,0,7);ctx.fill();text(ctx,'小錘',rx+44,ry-42,{size:11,col:C.mute});
  ctx.strokeStyle=coh?C.hot:C.ink;ctx.beginPath();ctx.moveTo(rx-22,ry);ctx.lineTo(rx-30,ry+44);ctx.lineTo(rx-30,H*.6);ctx.moveTo(rx+22,ry);ctx.lineTo(rx+30,ry+44);ctx.lineTo(rx+30,H*.6);ctx.stroke();
  ctx.strokeStyle=C.ink;ctx.strokeRect(rx-40,H*.6,80,22);text(ctx,'R 摩斯收報機',rx,H*.6+15,{align:'center',size:11,col:coh?C.hot:C.mute});
  // tape
  const tx0=W*.3,tx1=W*.95,tyy=H*.9;ctx.fillStyle=C.card;ctx.fillRect(tx0,tyy-9,tx1-tx0,18);ctx.strokeStyle=C.line;ctx.strokeRect(tx0,tyy-9,tx1-tx0,18);
  ctx.strokeStyle=C.ink;ctx.lineWidth=3;const n=tape.length,pxPer=(tx1-tx0)/600;ctx.beginPath();for(let i=0;i<n;i++){if(tape[i]){const x=tx1-(n-i)*pxPer;ctx.moveTo(x,tyy);ctx.lineTo(x+pxPer+.3,tyy)}}ctx.stroke();ctx.lineWidth=1;
  text(ctx,'紙帶',tx0-6,tyy+4,{align:'right',size:11,col:C.mute});
  // distance label
  text(ctx,`相距 ${dist} km`,(tx+rx)/2,ty-12,{align:'center',size:12,col:C.mute,mono:1});
  const res=1/(1+Math.pow((fT-fR)/.25,2));
  let msg;
  if(res<.5)msg=`收報機沒有調到發報機的頻率（差 ${Math.round(Math.abs(fT-fR)*100)} kHz），電波過去了它也不共振，粉末不會黏起來。把兩個頻率調成一樣。`;
  else if(s<1)msg=`頻率對了，可是 ${dist} km 太遠，${night?'':'白天電波被吸收得多，'}到達的電波太弱，粉末不會黏起來。${night?'':'試試夜晚，'}${big?'':'或加大功率。'}`;
  else msg=key?'電波穿過玻璃管，金屬粉末黏在一起，電阻變小，電池的電流推動收報機，在紙帶上畫線。':'收得到。放開電鍵時，小錘「叮」地敲一下，把粉末震鬆，準備收下一個信號。點一下是點，按久一點是劃。';
  L.out(msg);
 };
};

// ---------- CH11: Heroult arc furnace ----------
REG.eaf=sec=>{const L=Lab(sec,{ratio:.52,min:280,label:'埃魯電弧爐煉鋼的五個步驟',hint:'按「下一步」走完一爐鋼。時間加速：真正一爐三噸要八到十小時。'});if(!L)return;
 const PH=[['charge','裝料'],['melt','通電熔化'],['refine','吹氣去雜質'],['deslag','傾倒爐渣'],['tap','出鋼']];
 let ph=0,m=0,imp=1,tilt=0,pour=0,temp=25,elec=0,bub=[];
 const nb=L.add(L.btn('下一步：通電熔化',()=>{if(ph<4){if(ph===1){m=1;temp=Math.max(temp,1600);elec=.15}ph++;}else{ph=0;m=0;imp=1;tilt=0;pour=0;temp=25}nb.textContent=ph<4?'下一步：'+PH[ph+1][1]:'重來一爐'}));
 L.step=dt=>{const k=PH[ph][0];
  if(k==='melt'){m=Math.min(1,m+dt/5);temp=Math.min(1650,temp+dt*360);elec+=(m<.6?-1:1)*dt*.2;elec=clamp(elec,-.6,.15)}
  else if(k==='charge'){elec=clamp(elec+dt*.5,0,.2)}
  if(k==='refine'){imp=Math.max(0,imp-dt/5);if(Math.random()<.5)bub.push({x:Math.random(),y:1})}
  if(k==='deslag'){tilt=Math.max(-.32,tilt-dt*.25);pour=Math.min(1,pour+(tilt<-.25?dt/2.5:0))}
  if(k==='tap'){tilt=Math.min(.42,tilt+dt*.35)}
  if(k==='charge'){tilt=0}
  for(let i=bub.length-1;i>=0;i--){bub[i].y-=dt*1.5;if(bub[i].y<0)bub.splice(i,1)}
  L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const k=PH[ph][0];
  const cx=W*.46,cy=H*.6,bw=Math.min(W*.42,H*.9),bh=bw*.42;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);
  // shell
  ctx.fillStyle=alpha(C.mute,.25);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(-bw/2,-bh/2);ctx.lineTo(-bw/2+12,bh/2);ctx.lineTo(bw/2-12,bh/2);ctx.lineTo(bw/2,-bh/2);ctx.lineTo(bw/2-14,-bh/2);ctx.lineTo(bw/2-24,bh/2-14);ctx.lineTo(-bw/2+24,bh/2-14);ctx.lineTo(-bw/2+14,-bh/2);ctx.closePath();ctx.fill();ctx.stroke();
  // spouts
  ctx.beginPath();ctx.moveTo(-bw/2,-bh/2);ctx.lineTo(-bw/2-16,-bh/2-6);ctx.moveTo(bw/2,-bh/2);ctx.lineTo(bw/2+16,-bh/2-6);ctx.stroke();
  const inner=(y)=>{const f=(y+bh/2)/(bh-14);return[-bw/2+14+10*f,bw/2-14-10*f]};
  const bottom=bh/2-14;
  // molten metal
  const steelTop=bottom-(bh*.42)*m*(k==='tap'?Math.max(0,1-(tilt/.42)):1);
  if(m>0){const[x0,x1]=inner(steelTop);ctx.fillStyle=temp>1400?'rgb(255,150,40)':'rgb(200,90,40)';ctx.beginPath();ctx.moveTo(x0,steelTop);ctx.lineTo(x1,steelTop);const[b0,b1]=inner(bottom);ctx.lineTo(b1,bottom);ctx.lineTo(b0,bottom);ctx.closePath();ctx.fill();
   // slag layer
   const sl=k==='deslag'||k==='tap'?Math.max(0,1-pour):1;if(sl>0&&k!=='tap'){const st=steelTop-10*sl;const[s0,s1]=inner(st);ctx.fillStyle=alpha(C.ink,.35+.4*(1-imp));ctx.fillRect(s0,st,s1-s0,10*sl)}
   ctx.fillStyle='rgba(255,255,255,.7)';for(const b of bub){const[x0,x1]=inner(steelTop);ctx.beginPath();ctx.arc(x0+(x1-x0)*b.x,steelTop+(bottom-steelTop)*b.y,2.5,0,7);ctx.fill()}}
  // scrap pieces
  if(m<1){const n=14;for(let i=0;i<n;i++){if(i/n<m)continue;const x=-bw*.3+((i*53)%100)/100*bw*.6,y=bottom-8-((i*37)%5)*9-(1-m)*4;ctx.fillStyle=alpha(C.mute,.8);ctx.save();ctx.translate(x,y);ctx.rotate((i%5-2)*.3);ctx.fillRect(-11,-4,22,8);ctx.strokeRect(-11,-4,22,8);ctx.restore()}}
  ctx.restore();
  // electrodes (not tilting for simplicity; lifted when tilting)
  const lift=Math.abs(tilt)>0.02?bh:0;const eTop=H*.04,eLen=cy-bh*.25-eTop+elec*bh-lift;
  for(const dx of[-bw*.14,bw*.14]){ctx.fillStyle=alpha(C.ink,.75);ctx.fillRect(cx+dx-8,eTop,16,Math.max(10,eLen));
   if(k==='melt'&&!lift){const ey=eTop+eLen;ctx.strokeStyle='rgb(255,240,180)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+dx,ey);for(let j=1;j<=4;j++)ctx.lineTo(cx+dx+(Math.random()-.5)*10,ey+j*5);ctx.stroke();ctx.lineWidth=1;ctx.fillStyle='rgba(255,230,150,.25)';ctx.beginPath();ctx.arc(cx+dx,ey+10,26,0,7);ctx.fill()}}
  text(ctx,'碳電極',cx+bw*.14+14,eTop+14,{size:11,col:C.mute});
  // ladle for tap / slag pot for deslag
  if(k==='tap'){const lx=cx+bw*.62,ly=H*.84;ctx.strokeStyle=C.ink;ctx.strokeRect(lx-26,ly-30,52,30);const f=Math.max(0,(tilt-.25)/.17);ctx.fillStyle='rgb(255,150,40)';ctx.fillRect(lx-25,ly-1-28*f,50,28*f);if(tilt>.25){ctx.strokeStyle='rgb(255,150,40)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx+bw/2*Math.cos(tilt)+10,cy+bw/2*Math.sin(tilt)-bh*.4);ctx.lineTo(lx,ly-28*f-4);ctx.stroke();ctx.lineWidth=1}text(ctx,'盛鋼桶',lx,ly+14,{align:'center',size:11,col:C.mute})}
  if(k==='deslag'){const lx=cx-bw*.62,ly=H*.84;ctx.strokeStyle=C.ink;ctx.strokeRect(lx-22,ly-24,44,24);ctx.fillStyle=alpha(C.ink,.6);ctx.fillRect(lx-21,ly-1-22*pour,42,22*pour);text(ctx,'渣桶',lx,ly+14,{align:'center',size:11,col:C.mute})}
  // gauges
  const gx=W*.86;text(ctx,`${Math.round(temp)} °C`,gx,H*.14,{align:'center',size:15,w:500,mono:1,col:temp>1400?C.hot:C.ink});text(ctx,'溫度',gx,H*.2,{align:'center',size:11,col:C.mute});
  text(ctx,`S、P ${Math.round(imp*100)}%`,gx,H*.32,{align:'center',size:13,mono:1});text(ctx,'雜質（相對）',gx,H*.38,{align:'center',size:11,col:C.mute});
  PH.forEach(([kk,l],i)=>text(ctx,`${i<ph?'✓':i===ph?'▶':'·'} ${l}`,10,18+i*17,{size:12,col:i===ph?C.ink:C.mute}));
  const msg={charge:'把廢鋼、生鐵、鐵礦和石灰裝上爐床。',
   melt:m<1?`兩根碳電極和爐料之間打出電弧：120 伏特、4,000 安培的交流電，溫度比任何燃料火焰都高。熔化中 ${Math.round(m*100)}%。`:'全部熔化了。石灰和矽酸鹽形成爐渣浮在上面，保護鋼水不被氧化。電極壓進爐渣裡，改靠熔池的電阻發熱。',
   refine:imp>0?'吹進空氣，把硫和磷氧化，帶進爐渣。爐渣顏色越來越深。':'雜質大多進了爐渣，可以倒掉了。',
   deslag:pour<1?'把爐子往一邊傾倒，倒出含雜質的爐渣。':'爐渣倒完了。實際上會加新石灰、重複幾次，再加入含碳合金調成分。',
   tap:'往另一邊傾倒，把鋼水倒進盛鋼桶，送去澆鑄。今天的電弧爐用廢鋼為主，一爐鋼不到一小時。'}[k];
  L.out(msg);
 };
};

// ---------- CH11: aluminum electrolysis ----------
REG.alu=sec=>{const L=Lab(sec,{ratio:.46,min:260,label:'霍爾–埃魯電解槽：電流與時間決定能煉出多少鋁',hint:'以法拉第定律計算，槽電壓以 4.2 伏特、電流效率以 95% 計。一個鋁罐約 15 公克。'});if(!L)return;
 let I=300,hrs=24;
 L.range('電流',10,500,10,I,v=>I=v,v=>v+' kA');
 L.range('時間',1,24,1,hrs,v=>hrs=v,v=>v+' 小時');
 const calc=()=>{const q=I*1e3*hrs*3600;const g=q*26.98/(3*96485)*.95;const kwh=I*hrs*4.2;return{kg:g/1000,kwh,cans:g/15,per:kwh/(g/1000)}};
 L.step=()=>{L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const c=calc();
  const x0=W*.06,x1=W*.56,y0=H*.22,y1=H*.88;
  ctx.fillStyle=alpha(C.ink,.7);ctx.fillRect(x0,y0,x1-x0,y1-y0);ctx.fillStyle=C.card;ctx.fillRect(x0+8,y0+6,x1-x0-16,y1-y0-14);
  const bathTop=y0+(y1-y0)*.28;ctx.fillStyle='rgba(255,170,60,.35)';ctx.fillRect(x0+8,bathTop,x1-x0-16,y1-8-bathTop);
  const al=Math.min(.45,c.kg/4000*.45+.04);const alTop=y1-8-(y1-y0)*al;ctx.fillStyle='rgb(200,205,212)';ctx.fillRect(x0+8,alTop,x1-x0-16,y1-8-alTop);
  text(ctx,'熔融鋁',(x0+x1)/2,y1-12,{align:'center',size:11,col:'#333'});text(ctx,'冰晶石＋氧化鋁（約 960 °C）',(x0+x1)/2,bathTop+16,{align:'center',size:11,col:C.mute});
  const na=4;for(let i=0;i<na;i++){const ax=x0+20+(x1-x0-40)*(i+.5)/na;const aw=(x1-x0-40)/na*.7;ctx.fillStyle=alpha(C.ink,.8);ctx.fillRect(ax-aw/2,H*.06,aw,bathTop+(y1-y0)*.22-H*.06);
   ctx.fillStyle='rgba(255,255,255,.6)';for(let j=0;j<3;j++){const t=(L.t*.8+i*.3+j*.33)%1;ctx.beginPath();ctx.arc(ax-aw/2-4+((i+j)%2)*(aw+8),bathTop+(y1-y0)*.2-t*(y1-y0)*.18,2.5,0,7);ctx.fill()}}
  text(ctx,'碳陽極（＋）',x1+6,H*.1,{size:11,col:C.mute});text(ctx,'碳襯槽底是陰極（－）',x1+6,y1,{size:11,col:C.mute});
  const rx=W*.62;const row=(l,v,y,big)=>{text(ctx,l,rx,y,{size:12,col:C.mute});text(ctx,v,rx,y+20,{size:big?18:14,w:500,mono:1})};
  row('煉出的鋁',c.kg>=1000?(c.kg/1000).toFixed(2)+' 噸':Math.round(c.kg)+' kg',H*.12,1);
  row('相當於鋁罐',Math.round(c.cans).toLocaleString()+' 個',H*.34);
  row('用電',Math.round(c.kwh).toLocaleString()+' 度',H*.56);
  row('回收同樣多的鋁罐只要',Math.round(c.kwh*.05).toLocaleString()+' 度',H*.78);
  L.out(`${I} kA 的電流跑 ${hrs} 小時，煉出約 ${c.kg>=1000?(c.kg/1000).toFixed(2)+' 噸':Math.round(c.kg)+' 公斤'}鋁，每公斤要 ${c.per.toFixed(1)} 度電。鋁離子帶 3 個正電荷，所以同樣的電量，煉出的鋁比鍍出的銅少。`);
 };
};

// ---------- CH12: steam vs electric, headway ----------
REG.traction=sec=>{const L=Lab(sec,{ratio:.5,min:280,label:'蒸汽機車與電聯車的加速、站間行車時間與班距比較',hint:'假設最高速 60 km/h、每站停 30 秒、每列車載 1,000 人。加速度：蒸汽列車 0.25 m/s²，電聯車 1.0 m/s²。'});if(!L)return;
 let type='emu',gap=1.5,head=3;
 L.grp([['steam','蒸汽機車'],['emu','電聯車']],type,k=>{type=k},'列車');
 L.range('站距',.5,5,.1,gap,v=>gap=v,v=>v.toFixed(1)+' km');
 L.range('班距',1,10,.5,head,v=>head=v,v=>v+' 分');
 const A={steam:[.25,.3],emu:[1,1]},VM=60/3.6;
 function seg(t,d){const[a,b]=A[t];const ta=VM/a,tb=VM/b,da=VM*ta/2,db=VM*tb/2;if(da+db>=d){const v=Math.sqrt(2*d*a*b/(a+b));return{T:v/a+v/b,prof:[[0,0],[v/a,v],[v/a+v/b,0]]}}const tc=(d-da-db)/VM;return{T:ta+tc+tb,prof:[[0,0],[ta,VM],[ta+tc,VM],[ta+tc+tb,0]]}}
 const minHead=t=>{const[a,b]=A[t];return (VM/b+30+VM/a)/60+.4}; // braking + dwell + clearing, plus margin (min)
 L.step=()=>{L.dirty=true};
 L.draw=()=>{if(!L.dirty)return;L.dirty=false;const{ctx,W,H}=L;ctx.clearRect(0,0,W,H);const d=gap*1000;
  const S=seg('steam',d),E=seg('emu',d);const Tmax=Math.max(S.T,E.T);
  const gx=48,gy=16,gw=W*.55-gx,gh=H*.62;ctx.strokeStyle=C.line;ctx.strokeRect(gx,gy,gw,gh);
  text(ctx,'速度',gx-6,gy+10,{align:'right',size:11,col:C.mute});text(ctx,'時間',gx+gw,gy+gh+14,{align:'right',size:11,col:C.mute});text(ctx,'60',gx-6,gy+gh*.1+4,{align:'right',size:10,col:C.mute,mono:1});
  const plot=(s,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();s.prof.forEach(([t,v],i)=>{const x=gx+t/Tmax*gw,y=gy+gh-v/VM*gh*.9;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.lineWidth=1};
  plot(S,type==='steam'?C.hot:alpha(C.mute,.6),type==='steam'?2.5:1.2);plot(E,type==='emu'?C.hot:alpha(C.mute,.6),type==='emu'?2.5:1.2);
  text(ctx,`蒸汽 ${Math.round(S.T)} 秒`,gx+S.T/Tmax*gw-4,gy+gh-6,{align:'right',size:11,col:type==='steam'?C.hot:C.mute});text(ctx,`電聯車 ${Math.round(E.T)} 秒`,gx+E.T/Tmax*gw-4,gy+gh-22,{align:'right',size:11,col:type==='emu'?C.hot:C.mute});
  text(ctx,`一個站間 ${gap.toFixed(1)} km`,gx+8,gy+14,{size:11,col:C.mute});
  // line with trains
  const ly=H*.86,lx0=20,lx1=W-20;ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(lx0,ly);ctx.lineTo(lx1,ly);ctx.stroke();
  const ns=Math.max(2,Math.min(12,Math.round(10/gap)+1));for(let i=0;i<ns;i++){const x=lx0+(lx1-lx0)*i/(ns-1);ctx.fillStyle=C.card;ctx.beginPath();ctx.arc(x,ly,4,0,7);ctx.fill();ctx.stroke()}
  const cur=type==='steam'?S:E,cycle=cur.T+30,runT=cycle*(ns-1),hs=head*60,speedUp=60;
  for(let k=0;k<12;k++){let t=(L.t*speedUp-k*hs);if(t<0)continue;t%=runT+hs*12;if(t>runT)continue;const si=Math.floor(t/cycle),tt=t-si*cycle;let f=0;if(tt<cur.T){const p=cur.prof;let dist=0;for(let j=1;j<p.length;j++){const[t0,v0]=p[j-1],[t1,v1]=p[j];if(tt<=t0)break;const te=Math.min(tt,t1),vt=v0+(v1-v0)*(te-t0)/(t1-t0||1);dist+=(v0+vt)/2*(te-t0)}f=dist/d}else f=1;const x=lx0+(lx1-lx0)*(si+Math.min(1,f))/(ns-1);ctx.fillStyle=type==='steam'?C.ink:C.hot;ctx.fillRect(x-9,ly-12,18,8)}
  text(ctx,'10 km 路線（動畫加速 60 倍）',lx0,ly+18,{size:11,col:C.mute});
  // stats
  const rx=W*.6;const trip=((ns-1)*(cur.T+30))/60,avg=10/(trip/60),mh=minHead(type),ok=head>=mh,tph=60/head;
  const row=(l,v,y)=>{text(ctx,l,rx,y,{size:12,col:C.mute});text(ctx,v,rx,y+19,{size:15,w:500,mono:1})};
  row('跑完 10 km',trip.toFixed(1)+' 分',H*.08);row('平均速度',avg.toFixed(0)+' km/h',H*.27);row('每小時運量',ok?Math.round(tph*1000).toLocaleString()+' 人':'班距太短',H*.46);
  L.out(ok?`${type==='steam'?'蒸汽列車':'電聯車'}跑完 10 公里、停 ${ns-2} 站要 ${trip.toFixed(1)} 分鐘。班距 ${head} 分鐘，每小時 ${tph.toFixed(1)} 班。${type==='steam'?'站距越短，蒸汽車慢慢加速的時間就越吃虧。':'電聯車加速、煞車都快，站距短也不怕，這就是書中說波士頓班距能從三分鐘縮到兩分鐘的道理。'}`:`班距 ${head} 分鐘太短了：${type==='steam'?'蒸汽列車':'電聯車'}進站煞車、停站、再加速離站，前後至少要隔 ${mh.toFixed(1)} 分鐘才安全。${type==='steam'?'換成電聯車試試。':''}`);
 };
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
