// 錨式擒縱＋擺錘 原理動畫（示意模型，不是工程模擬）
(()=>{
const css=`
.esc{margin:1.8em 0 2.4em;border:1px solid var(--ink);font:400 15px/1.6 var(--sans);background:var(--bg)}
.esc-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:10px 14px;border-bottom:1px solid var(--line)}
.esc-h .tag{font:500 11px var(--mono);letter-spacing:.12em;border:1px solid var(--ink);padding:0 5px;align-self:center}
.esc-h b{font-weight:500;font-size:16px}
.esc-h i{font:400 12px var(--mono);font-style:normal;color:var(--mute)}
.esc-st{position:relative;background:var(--note);touch-action:pan-y}
.esc-st canvas{display:block;width:100%}
.esc-ph{position:absolute;left:10px;top:10px;right:10px;font:400 13.5px/1.5 var(--sans);pointer-events:none}
.esc-ph b{font-weight:500;color:var(--acc)}
.esc-ph span{display:block;color:var(--mute);font-size:12.5px}
.esc-ro{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));border-top:1px solid var(--line)}
.esc-ro div{padding:8px 12px;border-right:1px solid var(--line)}
.esc-ro div:last-child{border-right:0}
.esc-ro small{display:block;font:400 11px var(--mono);letter-spacing:.08em;color:var(--mute)}
.esc-ro output{font:500 17px var(--mono)}
.esc-ro output.warn{color:var(--acc)}
.esc-ctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:10px 14px;border-top:1px solid var(--line)}
.esc-ctl button{background:none;color:var(--ink);border:1px solid var(--line);min-height:40px;padding:0 12px;font:400 14px var(--sans);cursor:pointer}
.esc-ctl button:hover{border-color:var(--ink)}
.esc-ctl .seg{display:flex}.esc-ctl .seg button+button{border-left:0}
.esc-ctl button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.esc-ctl label{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--mute);min-height:40px}
.esc-ctl input[type=range]{width:150px;accent-color:var(--ink)}
.esc-ctl .grow{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.esc-n{margin:0;padding:10px 14px 14px;border-top:1px solid var(--line);font-size:14px;line-height:1.75;color:var(--mute)}
@media(max-width:560px){.esc-ctl{padding:10px}.esc-ctl input[type=range]{width:120px}.esc-ctl button{padding:0 10px;font-size:13.5px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function card(){return `<section class="esc" aria-label="原理動畫：擒縱器與擺錘">
<div class="esc-h"><span class="tag">原理動畫</span><b>擒縱器：一擋一放</b><i>Anchor escapement & pendulum</i></div>
<div class="esc-st"><canvas aria-label="擒縱輪、錨形擋片、擺錘與重錘的動畫"></canvas><div class="esc-ph" aria-live="polite"></div></div>
<div class="esc-ro">
<div><small>擺長 L</small><output data-o="L"></output></div>
<div><small>算出來的週期</small><output data-o="T"></output></div>
<div><small>量到的週期</small><output data-o="Tm"></output></div>
<div><small>這座鐘一天</small><output data-o="day"></output></div></div>
<div class="esc-ctl">
<button data-a="play" style="min-width:6.5em">❚❚ 暫停</button>
<div class="seg" role="group" aria-label="模式"><button data-m="run" aria-pressed="true">正常走時</button><button data-m="free">拿掉擺錘</button></div>
<button data-a="wind">上鍊</button>
<label><input type="checkbox" data-a="slow"> 慢動作</label>
<div class="grow"><label>擺長 <input type="range" min="0.25" max="1.5" step="0.005" value="0.994" data-a="L" aria-label="擺長（公尺）"></label><button data-a="sec">秒擺 0.994 m</button>
<div class="seg" role="group" aria-label="重力"><button data-g="9.81" aria-pressed="true">地球</button><button data-g="3.71">火星</button><button data-g="1.62">月球</button></div></div>
</div>
<p class="esc-n">這座鐘把每一次擺動當作 1 秒：擒縱輪有 30 齒，每擺一次放過半齒，擺 60 次輪子轉一圈，輪軸上就裝秒針。擺長不對，鐘就會快或慢；真正的擺鐘是轉擺錘下面的螺帽來微調擺長。錨式擒縱約在 1670 年才出現，比書裡的故事晚一點，但它是最常見、也最容易看懂的擺鐘擒縱。畫面中的擺長、擺角和重錘下降都是示意比例。</p>
</section>`;}

function mount(root){root.querySelectorAll('.esc').forEach(init);}

function init(el){
 const cv=el.querySelector('canvas'),cx=cv.getContext('2d'),ph=el.querySelector('.esc-ph');
 const O=k=>el.querySelector(`[data-o=${k}]`);
 const S={L:0.994,g:9.81,th:0.11,v:0,mode:'run',run:true,slow:false,
  wheel:0,base:0,drop:null,wt:0,wtMax:1,A:0.11,lastSide:1,tUp:null,Tm:null,t:0,ex:0.11,beats:0,wv:0,runawayT:0};
 const A0=0.105,U=0.035,TEETH=30,STEP=Math.PI*2/TEETH/2;
 let W=0,H=0,dpr=1,raf=0,vis=true,last=0;
 const col={};
 const probe=document.createElement('i');probe.style.cssText='position:absolute;width:0;height:0;overflow:hidden';el.appendChild(probe);
 function colors(){['--ink','--mute','--line','--note','--bg','--acc'].forEach(k=>{probe.style.color=`var(${k})`;col[k]=getComputedStyle(probe).color||'#888';});}
 function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth||600;H=Math.round(Math.min(520,Math.max(380,W*0.82)));cv.style.height=H+'px';cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);colors();draw();}
 // ---- physics ----
 function step(dt){
  const g=S.g,L=S.L,w2=g/L;
  if(S.mode==='free'){ // 沒有擺錘：重錘直接拉著輪子越轉越快
   if(S.wt<S.wtMax){S.wv+=dt*6;S.wv*=1-dt*0.05;S.wheel+=S.wv*dt;S.wt+=S.wv*dt*0.05;if(S.wt>=S.wtMax){S.wt=S.wtMax;S.wv=0;}}
   S.th=0;S.v=0;S.t+=dt;return;}
  const drive=S.wt<S.wtMax;
  let a=-w2*Math.sin(S.th)-0.12*S.v;
  if(drive&&Math.abs(S.th)<U){const err=(A0-S.A)/A0;const F=w2*A0*0.11*Math.max(0.2,Math.min(3,1+4*err));a+=Math.sign(S.v||1)*F;}
  const v0=S.v;S.v+=a*dt;const th0=S.th;S.th+=S.v*dt;S.t+=dt;
  if(v0>0&&S.v<=0){S.A=Math.abs(S.th);S.ex=S.th;}
  if(v0<0&&S.v>=0){S.A=Math.abs(S.th);S.ex=S.th;}
  if(th0<0&&S.th>=0){if(S.tUp!=null)S.Tm=S.t-S.tUp;S.tUp=S.t;}
  // 擒縱輪：擺錘通過中間區時被推過一個齒距的一部分，離開時「落下」到另一片擋片
  if(drive){
   const inZone=Math.abs(S.th)<U;
   if(inZone){const p=(S.th*Math.sign(S.v||1)+U)/(2*U);S.wheel=S.base+STEP*0.8*Math.max(0,Math.min(1,p));S.zone=true;}
   else if(S.zone){S.zone=false;S.base+=STEP;S.beats++;S.wt=Math.min(S.wtMax,S.wt+0.004);S.drop=0.06;}
   if(!inZone){const rec=Math.max(0,Math.abs(S.th)-U)*0.35;S.wheel=S.base-rec;}
   if(S.drop!=null){S.drop-=dt;if(S.drop<=0)S.drop=null;}
  }
 }
 // ---- drawing ----
 function draw(){
  const ink=col['--ink'],mute=col['--mute'],line=col['--line'],acc=col['--acc'],bg=col['--bg'];
  cx.clearRect(0,0,W,H);
  const R=Math.min(W*0.15,H*0.16),wx=W*0.42,wy=H*0.36;
  const ax=wx,ay=wy-R*1.42;
  // 重錘與繩
  const dr=R*0.32,cordX=wx+R*1.55,topY=wy,bot=H-30,wy0=wy+R*0.6;
  const wyNow=wy0+(bot-46-wy0)*Math.min(1,S.wt/S.wtMax);
  cx.strokeStyle=mute;cx.lineWidth=1;cx.beginPath();cx.moveTo(wx+dr,wy);cx.lineTo(cordX,wy-R*0.25);cx.lineTo(cordX,wyNow);cx.stroke();
  cx.fillStyle=ink;cx.fillRect(cordX-13,wyNow,26,40);
  cx.font='12px "Noto Sans TC",sans-serif';cx.fillStyle=mute;cx.textAlign='left';
  cx.fillText('重錘',cordX+18,wyNow+24);
  cx.strokeStyle=line;cx.beginPath();cx.moveTo(cordX-30,bot);cx.lineTo(cordX+30,bot);cx.stroke();
  // 擒縱輪
  cx.save();cx.translate(wx,wy);cx.rotate(S.wheel);
  cx.beginPath();
  for(let i=0;i<TEETH;i++){const a0=i*2*Math.PI/TEETH,a1=a0+2*Math.PI/TEETH;
   const p=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)];
   const r0=R*0.84;const [x0,y0]=p(r0,a0),[x1,y1]=p(R,a0+0.03),[x2,y2]=p(r0,a1);
   if(i===0)cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.lineTo(x2,y2);}
  cx.closePath();cx.fillStyle=bg;cx.fill();cx.strokeStyle=ink;cx.lineWidth=1.4;cx.stroke();
  cx.lineWidth=1;cx.strokeStyle=mute;
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5;cx.beginPath();cx.moveTo(0,0);cx.lineTo(R*0.8*Math.sin(a),-R*0.8*Math.cos(a));cx.stroke();}
  cx.beginPath();cx.arc(0,0,R*0.2,0,7);cx.stroke();
  // 秒針
  cx.restore();
  cx.save();cx.translate(wx,wy);cx.rotate(S.base*1+ (S.wheel-S.base));cx.strokeStyle=acc;cx.lineWidth=2;cx.beginPath();cx.moveTo(0,R*0.18);cx.lineTo(0,-R*0.72);cx.stroke();cx.restore();
  cx.fillStyle=ink;cx.beginPath();cx.arc(wx,wy,3,0,7);cx.fill();
  // 錨與擺
  const th=S.th;
  cx.save();cx.translate(ax,ay);cx.rotate(-th);
  const Lpx=Math.min(H-ay-34,(H-ay-34)*(0.35+0.65*(S.L-0.25)/1.25));
  // 擺桿
  cx.strokeStyle=ink;cx.lineWidth=2;cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,Lpx);cx.stroke();
  cx.fillStyle=ink;cx.beginPath();cx.arc(0,Lpx,Math.max(10,R*0.22),0,7);cx.fill();
  // 錨臂
  const pa=Math.PI/4,pr=R*1.02;
  const pt=s=>{const gx=s*R*Math.sin(pa),gy=-R*Math.cos(pa)+R*1.42;return [gx,gy];};
  const [lx,ly]=pt(-1),[rx,ry]=pt(1);
  cx.strokeStyle=ink;cx.lineWidth=5;cx.lineJoin='round';cx.beginPath();cx.moveTo(lx,ly-R*0.18);cx.quadraticCurveTo(0,-R*0.25,rx,ry-R*0.18);cx.stroke();
  const deep=th; // 擺往右（th>0 畫面上往左轉）→ 左擋片進齒
  [[-1,lx,ly],[1,rx,ry]].forEach(([s,x,y])=>{const on=(s<0?th>U*0.5:th<-U*0.5)||(S.drop!=null&&(s<0?th>0:th<0));
   cx.save();cx.translate(x,y);const ang=Math.atan2(-y+R*1.42-0,-x);
   cx.rotate(Math.atan2(R*1.42-y, -x)-Math.PI/2);
   cx.fillStyle=on&&S.mode==='run'?acc:mute;cx.beginPath();cx.moveTo(-5,-R*0.2);cx.lineTo(5,-R*0.2);cx.lineTo(4,R*0.06);cx.lineTo(-3,R*0.1);cx.closePath();cx.fill();cx.restore();});
  cx.restore();
  cx.fillStyle=ink;cx.beginPath();cx.arc(ax,ay,4,0,7);cx.fill();
  // 標籤
  cx.fillStyle=mute;cx.font='12px "Noto Sans TC",sans-serif';cx.textAlign='right';
  cx.fillText('錨（兩片擋片）',ax-R*0.95,ay+6);
  cx.fillText('擒縱輪 30 齒',wx-R*1.12,wy+4);
  cx.textAlign='left';
  const bob=[ax+Math.sin(th)*Lpx,ay+Math.cos(th)*Lpx];
  cx.fillText('擺錘',bob[0]+Math.max(14,R*0.28),bob[1]+4);
  cx.textAlign='right';cx.fillStyle=acc;cx.fillText('紅針＝秒針',wx-R*1.12,wy+R*0.62);
 }
 function phase(){
  if(S.mode==='free'){ph.innerHTML=S.wt>=S.wtMax?'<b>重錘一下子就掉到底了。</b><span>沒有東西擋著，輪子越轉越快，鐘「一下子就走完」。按「正常走時」把擺錘裝回去，再上鍊。</span>':'<b>拿掉擺錘：沒有東西擋。</b><span>重錘拉著輪子越轉越快，就是書裡說的「A 會越掉越快」。</span>';return;}
  if(S.wt>=S.wtMax){ph.innerHTML='<b>重錘到底，沒有力了。</b><span>擒縱輪不再推擺錘，擺幅越來越小。按「上鍊」把重錘拉回去。</span>';return;}
  const z=Math.abs(S.th)<U;
  ph.innerHTML=z?'<b>放開、推一下</b><span>擺錘經過中間，抬起一片擋片，齒滑過去時順勢推擋片一下，補回擺錘損失的力。</span>':'<b>擋住</b><span>另一片擋片卡住輪齒，輪子停住；擺錘擺到盡頭時還會把輪子往回頂一點點。</span>';
 }
 let phT=0;
 function ro(){
  const T=2*Math.PI*Math.sqrt(S.L/S.g);
  O('L').textContent=S.L.toFixed(3)+' m';
  O('T').textContent=T.toFixed(2)+' s';
  O('Tm').textContent=S.mode==='free'?'—':S.Tm?S.Tm.toFixed(2)+' s':'量測中';
  const gain=86400*(2/T-1);const d=O('day');
  if(Math.abs(gain)<30){d.textContent='幾乎不快不慢';d.classList.remove('warn');}
  else{const m=Math.abs(gain)/60;d.textContent=(gain>0?'快 ':'慢 ')+(m>=60?(m/60).toFixed(1)+' 小時':Math.round(m)+' 分');d.classList.add('warn');}
 }
 function loop(ts){
  raf=0;if(!vis||!S.run)return;
  const real=Math.max(0,Math.min(0.05,(ts-(last||ts))/1000));last=ts;
  const sim=real*(S.slow?0.2:1);const n=Math.max(1,Math.ceil(sim/0.0015));
  for(let i=0;i<n;i++)step(sim/n);
  draw();phT+=real;if(phT>0.12){phT=0;phase();ro();}
  raf=requestAnimationFrame(loop);
 }
 function go(){if(!raf&&vis&&S.run){last=0;raf=requestAnimationFrame(loop);}}
 const play=el.querySelector('[data-a=play]');
 play.onclick=()=>{S.run=!S.run;play.textContent=S.run?'❚❚ 暫停':'▶ 播放';go();};
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;el.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  if(S.mode==='run'){S.th=A0;S.v=0;S.A=A0;S.wt=0;S.wv=0;S.Tm=null;S.tUp=null;S.base=S.wheel;}else{S.wv=0.3;}
  phase();ro();draw();go();});
 el.querySelector('[data-a=wind]').onclick=()=>{S.wt=0;S.wv=0;if(S.mode==='run'&&S.A<0.02){S.th=A0;S.v=0;S.A=A0;}phase();draw();go();};
 el.querySelector('[data-a=slow]').onchange=e=>{S.slow=e.target.checked;};
 const Ls=el.querySelector('[data-a=L]');
 const setL=v=>{S.L=+v;Ls.value=v;S.Tm=null;S.tUp=null;ro();draw();};
 Ls.oninput=()=>setL(Ls.value);
 el.querySelector('[data-a=sec]').onclick=()=>setL(0.994);
 el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.g=+b.dataset.g;el.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b));S.Tm=null;S.tUp=null;ro();});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){S.run=false;play.textContent='▶ 播放';}
 new ResizeObserver(size).observe(cv);
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{colors();draw();});
 new MutationObserver(()=>{colors();draw();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)go();},{threshold:0.05}).observe(el);
 document.addEventListener('visibilitychange',()=>{vis=!document.hidden;if(vis)go();});
 size();phase();ro();go();
}
window.ESC={card,mount};
})();
