/* 希羅機關圖鑑：五個動態剖面。每個裝置照原書圖的結構與字母重繪；數值只是示意。 */
(()=>{
const NS='http://www.w3.org/2000/svg';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function lab(x,y,t,anchor){return `<text class="lb" data-l="${t}" x="${x}" y="${y}"${anchor?` text-anchor="${anchor}"`:''}>${t}</text>`}
function shell(host,o){
  host.innerHTML=`<div class="simhd"><b>動態剖面</b><span>${o.sub}</span></div>
  <svg viewBox="${o.vb}" role="img" aria-label="${o.aria}">${o.svg}</svg>
  <div class="simrd" aria-live="polite"></div>
  <div class="simctl">${o.ctl}</div>
  <p class="simtip">${o.tip}</p>`;
  const q=s=>host.querySelector(s);
  return {q,svg:q('svg'),rd:q('.simrd')};
}
function runner(host,step){
  let raf=0,last=0,vis=true,alive=true;
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf&&alive){last=0;raf=requestAnimationFrame(tick)}},{threshold:0});
  io.observe(host);
  function tick(t){raf=0;if(!alive)return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;step(dt,t/1000);if(vis&&!document.hidden)raf=requestAnimationFrame(tick);}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis&&!raf&&alive){last=0;raf=requestAnimationFrame(tick)}});
  raf=requestAnimationFrame(tick);
  return ()=>{alive=false;io.disconnect();if(raf)cancelAnimationFrame(raf)};
}
function seg(q,sel,cb){const bs=[...q.querySelectorAll(sel)];bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)});}

/* ---------- No.1 彎管虹吸 ---------- */
function s1(host){
  const yA=380,y0=200,OUT={C:200,K:300,L:440};
  const jar='M205,66 L205,104 C205,124 130,134 130,190 L130,370 C130,395 160,405 240,405 C320,405 350,395 350,370 L350,190 C350,134 275,124 275,104 L275,66 Z';
  const svg=`<defs><clipPath id="s1c"><path d="${jar}"/></clipPath></defs>
  <rect id="w" x="120" y="200" width="240" height="220" class="water" clip-path="url(#s1c)"/>
  <line id="wl" x1="120" x2="360" y1="200" y2="200" class="wline" clip-path="url(#s1c)"/>
  <path d="${jar}" class="ln" fill="none"/>
  <path d="M190,66 L290,66" class="ln"/>
  <path d="M195,405 L190,420 L290,420 L285,405" class="ln" fill="none"/>
  <path id="tubeO" class="tubeO" d=""/><path id="tubeI" class="tubeI" d=""/><path id="tubeW" class="tubeW" d=""/>
  <path id="str" class="stream" d=""/>
  <g id="hole" style="display:none"><circle cx="152" cy="30" r="5" class="holec"/></g>
  <path d="M10,458 L120,458" class="ln"/><path d="M30,446 L30,458 M110,446 L110,458" class="ln"/>
  ${lab(248,385,'A')}${lab(152,16,'B','middle')}${lab(372,130,'D')}${lab(116,300,'E','end')}
  <text id="lG" class="lb" data-l="G" x="140" y="196">G</text><text id="lF" class="lb" data-l="F" x="340" y="196" text-anchor="end">F</text>
  <text id="lH" class="lb" data-l="H" x="248" y="196">H</text>
  <g id="outs">${Object.entries(OUT).map(([k,y])=>`<g data-o="${k}"><path d="M60,${y} L80,${y}" class="tick"/>${lab(54,y+5,k,'end')}</g>`).join('')}</g>`;
  const ctl=`<div class="row"><button class="pri" id="prime">從出口吸氣</button><button id="bore">在 B 鑽孔</button><button id="refill">重新裝水</button></div>
  <div class="row"><span class="lbl">出口高度</span><span class="seg"><button data-v="C" aria-pressed="true">C 和水面同高</button><button data-v="K" aria-pressed="false">K 較低</button><button data-v="L" aria-pressed="false">L 更低</button></span></div>`;
  const {q,rd}=shell(host,{sub:'依原書圖 1 重繪',vb:'0 0 420 462',aria:'彎管虹吸的動態剖面',svg,ctl,
    tip:'先選出口高度，再按「從出口吸氣」把管子灌滿水。出口比水面低才會流，流到水面和出口一樣高，或降到管口 A 為止。'});
  let out='C',yW=y0,a=0,b=0,primed=false,priming=false,hole=false,flow=0,msg='',Lp=0;
  const P=()=>`M240,${yA} L240,60 Q240,30 210,30 L100,30 Q70,30 70,60 L70,${OUT[out]}`;
  function setPath(){const d=P();['#tubeO','#tubeI','#tubeW'].forEach(s=>q(s).setAttribute('d',d));Lp=q('#tubeW').getTotalLength();
    q('#outs').querySelectorAll('g').forEach(g=>g.classList.toggle('on',g.dataset.o===out));}
  setPath();a=yA-yW;
  function brk(m){primed=false;priming=false;msg=m;}
  q('#prime').onclick=()=>{if(hole){msg='B 的孔還開著，空氣會從孔跑進去，吸不上來。先把孔堵上。';return}
    if(yW>=yA-1){msg='水面已經低於管口 A，吸不到水了。按「重新裝水」。';return}
    if(primed)return;priming=true;msg='吸氣中：管裡的空氣被吸走，水跟著爬上來。';};
  q('#bore').onclick=()=>{hole=!hole;q('#bore').textContent=hole?'把 B 的孔堵上':'在 B 鑽孔';q('#hole').style.display=hole?'':'none';
    if(hole&&(primed||priming))brk('B 鑽了孔，空氣跑進去，水柱從最高點斷開，兩邊各自落下。');else if(!hole)msg='孔堵上了。';};
  q('#refill').onclick=()=>{yW=y0;primed=false;priming=false;a=yA-yW;b=0;msg='容器重新裝滿到原來的水面 F G。';};
  seg(q('.simctl'),'.seg button',v=>{out=v;const keep=primed;setPath();if(keep)a=Lp;msg=`出口改到 ${v}。`});
  return runner(host,dt=>{
    const yo=OUT[out],dh=yo-yW,still=Math.max(0,yA-yW);
    flow=0;
    if(priming){a+=dt*260;if(a>=Lp){a=Lp;priming=false;primed=true;msg=dh>2?'管子灌滿了，水開始流出。':'管子灌滿了。'}}
    if(primed){a=Lp;b=0;
      if(dh>2){flow=Math.sqrt(dh);yW+=dt*1.9*flow;if(yW>=yA){yW=yA;brk('水面降到管口 A，空氣從 A 跑進去，虹吸斷了。');}}
      else if(dh<-2){brk('出口比水面高，管裡的水往容器倒流，虹吸斷了。');}
      else msg='出口 C 和水面一樣高：管子充滿了水，卻不流，像天平兩臂一樣平衡。';}
    else if(!priming){ if(a>still){const ovr=a-still;const outerLen=yo-60;if(b===0&&ovr>0){b=Math.min(outerLen,ovr*0.6)} a=Math.max(still,a-dt*320)} else a=Math.min(still,a+dt*200);
      if(b>0){b=Math.max(0,b-dt*420);flow=b>0?3:0}}
    // draw
    q('#w').setAttribute('y',yW);q('#wl').setAttribute('y1',yW);q('#wl').setAttribute('y2',yW);
    q('#lG').setAttribute('y',yW-4);q('#lF').setAttribute('y',yW-4);q('#lH').setAttribute('y',yW-4);
    q('#lH').style.opacity=(!primed&&!priming&&yW<yA)?1:0;
    const A=Math.min(a,Lp),B=Math.min(b,Lp-A);
    q('#tubeW').setAttribute('stroke-dasharray',A>=Lp-1?`${Lp+10} 1`:B<0.5?`${Math.max(.01,A)} ${Lp*2}`:`${Math.max(.01,A)} ${Lp-A-B} ${B} ${Lp+10}`);
    if(flow>0){const w=clamp(1.2+flow*0.35,1.5,5);q('#str').setAttribute('d',`M70,${yo} L70,458`);q('#str').style.strokeWidth=w;q('#str').style.display='';}
    else q('#str').style.display='none';
    const cm=(dh/10).toFixed(1);
    rd.innerHTML=`<span>出口比水面${dh>=0?'低':'高'} <b>${Math.abs(cm)}</b> 公分（示意）</span><span>${msg}</span>`;
  });
}

/* ---------- No.14 流水讓鳥鳴叫 ---------- */
function s14(host){
  const top=230,bot=380,full=246;
  const pipe='M290,246 L290,148 Q290,126 268,126 L248,126 Q232,126 232,142 L232,';
  const svg=`<rect x="85" y="26" width="52" height="20" rx="3" class="ln" fill="none"/><text x="111" y="20" class="sm" text-anchor="middle">流水</text>
  <path id="pour" class="stream" d="M111,46 L111,214"/>
  <rect id="w" x="41" y="380" width="298" height="0" class="water"/>
  <rect id="wf" x="105" y="380" width="10" height="0" class="water"/>
  <path d="M102,${top} L40,${top} L40,${bot} L340,${bot} L340,${top} L118,${top}" class="ln" fill="none"/>
  <path d="M74,194 L146,194 L118,222 L118,368 M102,368 L102,222 L74,194" class="ln" fill="none"/>
  <text id="air" x="210" y="300" class="sm" text-anchor="middle">空氣</text>
  <path d="M212,188 L252,188 L246,214 L218,214 Z" class="ln" fill="none"/><path d="M232,214 L232,${top} M222,${top} L242,${top}" class="ln"/>
  <rect id="cw" x="214" y="196" width="36" height="17" class="water"/>
  <path id="pO" class="tubeO thin" d=""/><path id="pI" class="tubeI thin" d=""/>
  <g id="dots"></g><g id="bub"></g>
  <g id="bird" transform="translate(296,104)"><path d="M-18,6 C-10,-6 8,-8 14,0 C16,6 8,12 -4,12 Z" class="birdb"/><circle cx="14" cy="-4" r="6" class="birdb"/>
   <path id="beak" d="M19,-5 L28,-4 L19,-2 Z" class="birdb"/><path d="M-18,6 L-30,2 L-26,10 Z" class="birdb"/><path d="M-4,12 L-6,22 M4,12 L6,22" class="ln"/></g>
  <g id="notes"></g>
  ${lab(30,226,'A','end')}${lab(348,226,'D')}${lab(30,392,'B','end')}${lab(348,392,'C')}
  ${lab(70,190,'E','end')}${lab(150,190,'F')}${lab(300,256,'G')}${lab(300,222,'H')}${lab(222,180,'K','end')}${lab(206,212,'L','end')}`;
  const ctl=`<div class="row"><button class="pri" id="go">開始倒水</button><button id="cup">L 杯：有水</button><button id="snd" aria-pressed="false">聲音：關</button><button id="rst">排空重來</button></div>
  <div class="row"><label class="lbl" for="dep">管口浸水深度</label><input id="dep" type="range" min="0" max="2" step="1" value="1"><span id="depv" class="sm2">中</span></div>`;
  const {q,rd}=shell(host,{sub:'依原書圖 14 重繪',vb:'0 0 400 400',aria:'流水讓鳥鳴叫的動態剖面',svg,ctl,
    tip:'按「開始倒水」：水從漏斗 E F 流進密閉的底座，同樣體積的空氣被擠進 G H K 管發聲。L 杯有水是咕嚕的鳥叫聲，沒水只有哨音。聲音要自己打開。'});
  let pouring=false,yW=bot,cup=true,dep=1,snd=false,ac=null,osc=null,gn=null,nextJ=0,msg='',dots=[],bubs=[],notes=[],nt=0;
  const dEl=q('#dots'),bEl=q('#bub'),nEl=q('#notes');
  function setPipe(){const end=cup?196+[6,11,16][dep]:208;const d=pipe+end;q('#pO').setAttribute('d',d);q('#pI').setAttribute('d',d);
    q('#cw').setAttribute('y',cup?[200,196,192][dep]:213);q('#cw').setAttribute('height',cup?213-[200,196,192][dep]:0);return end}
  let kEnd=setPipe();
  q('#go').onclick=()=>{if(yW<=full+1){msg='底座已經滿了，先排空。';return}pouring=!pouring;q('#go').textContent=pouring?'停止倒水':'開始倒水';msg=pouring?'':'停止倒水，空氣不再被擠出，聲音停了。'};
  q('#cup').onclick=()=>{cup=!cup;q('#cup').textContent=cup?'L 杯：有水':'L 杯：沒水';kEnd=setPipe();};
  q('#dep').oninput=e=>{dep=+e.target.value;q('#depv').textContent=['淺','中','深'][dep];kEnd=setPipe();};
  q('#rst').onclick=()=>{pouring=false;yW=bot;q('#go').textContent='開始倒水';msg='底座排空，又充滿了空氣。'};
  q('#snd').onclick=()=>{snd=!snd;q('#snd').textContent=snd?'聲音：開':'聲音：關';q('#snd').setAttribute('aria-pressed',snd);
    if(snd&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();osc=ac.createOscillator();osc.type='sine';gn=ac.createGain();gn.gain.value=0;osc.connect(gn).connect(ac.destination);osc.start()}catch(e){snd=false;q('#snd').textContent='這台裝置不能發聲'}}
    if(ac&&ac.state==='suspended')ac.resume();};
  const pathEl=q('#pI');
  const stop=runner(host,(dt,t)=>{
    let air=0;
    if(pouring){yW-=dt*14;air=1;if(yW<=full){yW=full;pouring=false;q('#go').textContent='開始倒水';msg='底座滿了，裡面的空氣都被擠出去了。'}}
    q('#w').setAttribute('y',yW);q('#w').setAttribute('height',bot-yW);
    const tubeTop=pouring?222:Math.max(yW,222);q('#wf').setAttribute('y',tubeTop);q('#wf').setAttribute('height',Math.max(0,368-tubeTop));
    q('#pour').style.display=pouring?'':'none';
    q('#air').setAttribute('y',(top+yW)/2+5);q('#air').style.opacity=yW-top>30?1:0;
    // air dots along pipe
    const L=pathEl.getTotalLength();
    if(air){nt+=dt;while(nt>0.12){nt-=0.12;dots.push(0)}}
    dots=dots.map(s=>s+dt*120).filter(s=>s<L);
    dEl.innerHTML=dots.map(s=>{const p=pathEl.getPointAtLength(s);return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="1.8" class="airdot"/>`}).join('');
    if(air&&cup&&Math.random()<dt*14)bubs.push({x:232+(Math.random()-.5)*4,y:kEnd,r:1.5+Math.random()*2});
    const surf=cup?[200,196,192][dep]:213;
    bubs=bubs.map(b=>({...b,y:b.y-dt*40,x:b.x+(Math.random()-.5)*0.6})).filter(b=>b.y>surf);
    bEl.innerHTML=bubs.map(b=>`<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" class="bubble"/>`).join('');
    // bird
    const open=air?(cup?(Math.sin(t*38)>0?1:0.3):1):0;
    q('#beak').setAttribute('d',`M19,-5 L28,${-4-open*3} L19,-3 M19,-3 L27,${-1+open*3} L19,-1`);
    if(air&&Math.random()<dt*3)notes.push({x:330,y:96,a:1,c:cup?'♪':'～'});
    notes=notes.map(n=>({...n,x:n.x+dt*18,y:n.y-dt*22,a:n.a-dt*0.6})).filter(n=>n.a>0);
    nEl.innerHTML=notes.map(n=>`<text x="${n.x.toFixed(1)}" y="${n.y.toFixed(1)}" class="note" opacity="${n.a.toFixed(2)}">${n.c}</text>`).join('');
    // sound
    if(ac&&gn){const now=ac.currentTime,f0=[2700,2350,2000][dep];
      if(snd&&air){if(cup){if(t>nextJ){nextJ=t+0.05+Math.random()*0.07;osc.frequency.setTargetAtTime(f0*(0.82+Math.random()*0.4),now,0.012);gn.gain.setTargetAtTime(0.03+Math.random()*0.05,now,0.01)}}
        else{osc.frequency.setTargetAtTime(3000+Math.sin(t*9)*40,now,0.02);gn.gain.setTargetAtTime(0.045,now,0.03)}}
      else gn.gain.setTargetAtTime(0,now,0.03);}
    const pct=Math.round((bot-yW)/(bot-full)*100);
    rd.innerHTML=`<span>倒進底座的水 <b>${pct}%</b>，就擠出同樣多的空氣</span><span>${msg||(cup?'L 杯有水：氣泡讓聲音忽高忽低，像鳥叫。':'L 杯沒水：只有哨音。')}</span>`;
  });
  return ()=>{stop();if(ac)try{ac.close()}catch(e){}};
}

/* ---------- No.21 投幣聖水器 ---------- */
function s21(host){
  const Nx=235,Ny=170,arm=90,lidRest=340,mLid=30,mPlate=20,COIN={big:18,small:6};
  const svg=`<path d="M70,96 L300,96 L300,72 L350,72 L350,96 L360,96 L360,404 L70,404 Z" class="ln" fill="none"/>
  <path d="M315,72 L335,72" class="slot"/>
  <rect id="w" x="106" y="240" width="78" height="154" class="water"/>
  <path d="M105,210 L105,395 L185,395 L185,210" class="ln" fill="none"/>
  <rect id="wb" x="128" y="372" width="34" height="0" class="water"/>
  <path d="M127,340 L127,372 L163,372 L163,340" class="ln" fill="none"/>
  <path d="M127,357 L30,357 L30,378 M127,367 L40,367 L40,378" class="ln" fill="none"/>
  <rect id="wp" x="30" y="358" width="97" height="8" class="water" style="opacity:0"/>
  <path id="str" class="stream" d="M35,378 L35,440"/>
  <path d="M8,430 Q35,456 62,430" class="ln" fill="none"/>
  <path d="M${Nx},${Ny} L${Nx},397" class="ln thick"/><path d="M${Nx-14},397 L${Nx+14},397" class="ln"/>
  <g id="lev"><path d="M${Nx-arm},${Ny} L${Nx+arm},${Ny}" class="ln thick"/><path d="M${Nx+arm-26},${Ny-2} L${Nx+arm+26},${Ny-2}" class="ln plate"/></g>
  <circle cx="${Nx}" cy="${Ny}" r="4" class="pivot"/>
  <g id="lid"><path id="rod" d="" class="ln"/><rect id="lidr" x="123" y="334" width="44" height="8" class="lidc"/></g>
  <g id="coins"></g>
  ${lab(325,62,'A','middle')}${lab(62,250,'B','end')}${lab(368,250,'D')}${lab(215,422,'C','middle')}
  ${lab(98,206,'K','end')}${lab(192,206,'F')}${lab(98,406,'H','end')}${lab(192,406,'G')}
  ${lab(170,352,'L')}${lab(22,394,'M','end')}<text id="lN" class="lb" data-l="N" x="${Nx+8}" y="${Ny-8}">N</text>${lab(Nx+8,392,'X')}
  <text id="lP" class="lb" data-l="P" x="0" y="0">P</text><text id="lO" class="lb" data-l="O" x="0" y="0">O</text><text id="lR" class="lb" data-l="R" x="0" y="0">R</text><text id="lS" class="lb" data-l="S" x="0" y="0">S</text>`;
  const ctl=`<div class="row"><button class="pri" id="drop">投一枚硬幣</button><span class="seg"><button data-v="big" aria-pressed="true">五德拉克馬銀幣</button><button data-v="small" aria-pressed="false">較輕的小銅幣</button></span></div>
  <div class="row"><button id="rst">重新裝水、清空硬幣</button></div>
  <div class="bars"><div><span>盒蓋 S 這一邊</span><i id="bl"></i><b id="vl"></b></div><div><span>平板 R＋硬幣這一邊</span><i id="br"></i><b id="vr"></b></div></div>`;
  const {q,rd}=shell(host,{sub:'依原書圖 21 重繪',vb:'0 0 400 460',aria:'投幣聖水器的動態剖面',svg,ctl,
    tip:'投進硬幣，平板 R 那一邊變重，槓桿把盒蓋 S 提起，水從 L M 流出；硬幣滑落後蓋子落回，水就停。換成較輕的硬幣試試。重量是示意值，兩臂一樣長。'});
  let th=0,kind='big',coin=null,pile=[],level=240,outNow=0,outAll=0,msg='';
  seg(q('.simctl'),'.seg button',v=>{kind=v;msg=v==='big'?'換成五德拉克馬銀幣（示意 18 克）。':'換成較輕的小銅幣（示意 6 克）。'});
  q('#drop').onclick=()=>{if(coin){msg='上一枚還在動，等一下。';return}coin={st:'fall',x:325,y:60,vy:0,u:0,vu:0,m:COIN[kind]};outNow=0;msg='';};
  q('#rst').onclick=()=>{level=240;pile=[];outAll=0;outNow=0;msg='重新裝滿水。'};
  const rot=(x,y)=>{const c=Math.cos(th),s=Math.sin(th),dx=x-Nx,dy=y-Ny;return [Nx+dx*c-dy*s,Ny+dx*s+dy*c]};
  return runner(host,dt=>{
    const on=coin&&(coin.st==='on'||coin.st==='slide')?coin.m:0;
    const tq=(mPlate+on)-mLid, tmax=14*Math.PI/180;
    th=tq>0?Math.min(tmax,th+dt*0.5):Math.max(0,th-dt*0.6);
    const lift=Math.max(0,arm*Math.sin(th));
    // coin
    if(coin){const c=coin;
      if(c.st==='fall'){c.vy+=dt*900;c.y+=c.vy*dt;const py=rot(c.x,Ny-2)[1]-5;if(c.y>=py){c.y=py;c.st='on';c.u=c.x-(Nx+arm);msg=tq+c.m>0||(mPlate+c.m-mLid)>0?'':'硬幣太輕，壓不過盒蓋，水不會流。'}}
      else if(c.st==='on'||c.st==='slide'){const sl=Math.sin(th)-0.17;if(sl>0){c.st='slide';c.vu+=dt*900*sl}c.u+=c.vu*dt;
        const p=rot(Nx+arm+c.u,Ny-7);c.x=p[0];c.y=p[1];
        if(c.u>27){c.st='drop';c.vx=c.vu*Math.cos(th);c.vy=c.vu*Math.sin(th)}
        if(c.st==='on'&&(mPlate+c.m-mLid)<=0&&!msg)msg='硬幣太輕，壓不過盒蓋，水不會流。';}
      else if(c.st==='drop'){c.vy+=dt*900;c.x+=c.vx*dt;c.y+=c.vy*dt;c.x=Math.min(c.x,352);const floor=398-Math.min(10,pile.length*1.5);if(c.y>=floor){pile.push({x:c.x-4+Math.random()*8,y:floor,m:c.m});coin=null;msg=`這枚硬幣換到 ${Math.round(outNow)} 毫升水（示意）。`}}}
    // water
    let flow=0;
    if(lift>2&&level<lidRest-2){const head=lidRest-level;flow=Math.min(1,lift/12)*Math.sqrt(head)*6;level=Math.min(lidRest,level+flow*dt*0.25);outNow+=flow*dt*2;outAll+=flow*dt*2;}
    if(lift>2&&level>=lidRest-2&&!msg)msg='容器裡的水已經低於小盒 L，流不出來了。';
    // draw
    q('#lev').setAttribute('transform',`rotate(${(th*180/Math.PI).toFixed(2)} ${Nx} ${Ny})`);
    const Pp=rot(Nx-arm,Ny),Op=rot(Nx+arm,Ny);
    const lidY=lidRest-lift;
    q('#rod').setAttribute('d',`M${Pp[0].toFixed(1)},${Pp[1].toFixed(1)} L145,${lidY.toFixed(1)}`);q('#lidr').setAttribute('y',(lidY-6).toFixed(1));
    q('#lP').setAttribute('x',Pp[0]-16);q('#lP').setAttribute('y',Pp[1]-6);q('#lO').setAttribute('x',Op[0]-4);q('#lO').setAttribute('y',Op[1]+20);
    q('#lR').setAttribute('x',Op[0]+30);q('#lR').setAttribute('y',Op[1]+2);q('#lS').setAttribute('x',172);q('#lS').setAttribute('y',lidY);
    q('#w').setAttribute('y',level);q('#w').setAttribute('height',395-level);
    q('#wb').setAttribute('y',flow>0?342:372);q('#wb').setAttribute('height',flow>0?30:0);q('#wp').style.opacity=flow>0?1:0;
    q('#str').style.display=flow>0?'':'none';q('#str').style.strokeWidth=clamp(flow/12,1.5,4);
    q('#coins').innerHTML=pile.map(p=>`<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${p.m>10?6:4.5}" ry="2" class="coin"/>`).join('')+(coin?`<ellipse cx="${coin.x.toFixed(1)}" cy="${coin.y.toFixed(1)}" rx="${coin.m>10?7:5}" ry="${coin.st==='fall'?7:2.5}" class="coin"/>`:'');
    const L=mLid,R=mPlate+on,mx=Math.max(L,R,50);
    q('#bl').style.width=(L/mx*100)+'%';q('#br').style.width=(R/mx*100)+'%';q('#vl').textContent=L+' 克';q('#vr').textContent=`${mPlate}${on?'＋'+on:''} 克`;
    q('#br').classList.toggle('win',R>L);
    rd.innerHTML=`<span>盒蓋提起 <b>${(lift/10).toFixed(1)}</b> 公分；已流出 <b>${Math.round(outAll)}</b> 毫升（示意）</span><span>${msg||(lift>2?'盒蓋打開，聖水從 M 流出。':'盒蓋比平板重，平時把小盒 L 蓋住。')}</span>`;
  });
}

/* ---------- No.37 火開廟門 ---------- */
function s37(host){
  const gc={x:95,y:370,r:55},Vg=4,W0=2,Vair=4;
  const siph='M126,412 L126,300 Q126,278 148,278 L210,278 Q228,278 228,296 L228,388';
  const svg=`<defs><clipPath id="s37g"><circle cx="${gc.x}" cy="${gc.y}" r="${gc.r}"/></clipPath><pattern id="s37h" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0,8 L8,0" class="hatch"/></pattern></defs>
  <rect x="0" y="252" width="540" height="228" fill="url(#s37h)" opacity=".5"/>
  <text x="530" y="472" class="sm" text-anchor="end">地下（信眾看不到）</text>
  <path d="M0,250 L540,250 M0,256 L540,256" class="ln"/>
  <rect x="300" y="84" width="150" height="166" class="inside"/>
  <path d="M362,250 L362,200 Q375,160 388,200 L388,250 M375,178 m-9,0 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0" class="statue"/>
  <path d="M288,70 L462,70 L462,60 L288,60 Z M296,70 L296,250 M454,70 L454,250 M300,84 L450,84" class="ln" fill="none"/>
  <g id="dl"></g><g id="dr"></g>
  <rect x="40" y="172" width="100" height="78" class="ln" fill="none"/><path d="M34,172 L146,172" class="ln thick"/>
  <g id="fire"></g>
  <rect id="wg" x="40" y="370" width="110" height="60" class="water" clip-path="url(#s37g)"/>
  <circle cx="${gc.x}" cy="${gc.y}" r="${gc.r}" class="ln" fill="none"/>
  <path d="M84,240 L84,358 M100,240 L100,358" class="ln"/><path d="M84,240 L100,240" class="ln dash"/>
  <g id="airar"></g>
  <path d="${siph}" class="tubeO thin"/><path id="sp" d="${siph}" class="tubeI thin"/><path id="sw" d="${siph}" class="tubeW thin"/>
  <path d="M110,320 L110,314" class="ln"/>
  <g id="buck"><path d="M200,0 L204,60 L252,60 L256,0" class="ln" fill="none"/><rect id="wb" x="204" y="60" width="48" height="0" class="water"/><path d="M200,0 Q228,-18 256,0" class="ln" fill="none"/></g>
  <circle cx="228" cy="266" r="7" class="ln" fill="none"/>
  <path id="rb" d="" class="rope"/><path id="r1" d="" class="rope"/>
  <g id="ax"></g>
  <path id="r2" d="" class="rope"/><circle cx="505" cy="440" r="8" class="ln" fill="none"/><path id="rw" d="" class="rope"/><rect id="wt" x="495" y="0" width="20" height="22" rx="3" class="lead"/>
  ${lab(4,246,'A')}${lab(532,246,'C','end')}${lab(4,474,'B')}${lab(32,168,'E','end')}${lab(146,246,'D')}
  ${lab(104,236,'F')}${lab(104,356,'G')}${lab(42,320,'H','end')}${lab(102,318,'P')}${lab(132,422,'K')}${lab(170,272,'L')}<text id="lM" class="lb" data-l="M" x="234" y="388">M</text>
  <text id="lN" class="lb" data-l="N" x="190" y="0">N</text><text id="lX" class="lb" data-l="X" x="262" y="0">X</text>`;
  const ctl=`<div class="row"><button class="pri" id="ign">在祭壇點火</button><span class="seg"><button data-v="1" aria-pressed="true">正常速度</button><button data-v="3" aria-pressed="false">快轉 ×3</button></span></div>`;
  const {q,rd}=shell(host,{sub:'依原書圖 37 重繪',vb:'0 0 540 480',aria:'祭壇點火開廟門的動態剖面',svg,ctl,
    tip:'點火：祭壇裡的空氣變熱膨脹，經 F G 擠進圓球，把水經虹吸管 K L M 壓進吊桶；吊桶變重下降，拉轉門軸，門打開。熄火後空氣冷卻，水被吸回圓球，鉛錘把門拉回。溫度與時間都是示意。'});
  let on=false,T=25,Vb=0,th=0,sp=1,dT=0,dV=0,ph=0;
  q('#ign').onclick=()=>{on=!on;q('#ign').textContent=on?'熄火':'在祭壇點火'};
  seg(q('.simctl'),'.seg button',v=>sp=+v);
  function segLevel(frac){let lo=-gc.r,hi=gc.r;for(let i=0;i<30;i++){const h=(lo+hi)/2;const d=h; // water from bottom up to y=cy+d (d from -r..r, measured downward)
      const hh=gc.r-d;const A=gc.r*gc.r*Math.acos((gc.r-hh)/gc.r)-(gc.r-hh)*Math.sqrt(Math.max(0,2*gc.r*hh-hh*hh));const f=A/(Math.PI*gc.r*gc.r);if(f>frac)lo=h;else hi=h;}return gc.y+(lo+hi)/2;}
  function door(el,hx,dir){const w=75*Math.cos(th*Math.PI/180);const x=dir>0?hx:hx-w;const pan=w>6?`<path d="M${x+w*.18},96 L${x+w*.82},96 L${x+w*.82},160 L${x+w*.18},160 Z M${x+w*.18},176 L${x+w*.82},176 L${x+w*.82},240 L${x+w*.18},240 Z" class="ln thin2" fill="none"/>`:'';
    el.innerHTML=`<rect x="${x.toFixed(1)}" y="84" width="${Math.max(1,w).toFixed(1)}" height="166" class="doorc"/>${pan}`;}
  return runner(host,(dt0,t)=>{
    const dt=dt0*sp;
    const T0=T;T+=dt*(on?(230-T)/6:(25-T)/8);dT=(T-T0)/(dt||1);
    const Vt=clamp(Vair*((T+273)/298-1),0,1.9);const V0=Vb;Vb+=clamp(Vt-Vb,-0.3*dt,0.35*dt);dV=(Vb-V0)/(dt||1);
    const tt=90*sstep((Vb-0.35)/1.1);th+=clamp(tt-th,-45*dt,45*dt);
    ph+=dt;
    const drop=30*th/90;
    // draw
    q('#buck').setAttribute('transform',`translate(0,${(330+drop).toFixed(1)})`);
    const bh=Vb/1.9*44;q('#wb').setAttribute('y',(60-bh).toFixed(1));q('#wb').setAttribute('height',bh.toFixed(1));
    q('#lN').setAttribute('y',326+drop);q('#lX').setAttribute('y',392+drop);
    const wl=segLevel((W0-Vb)/Vg);q('#wg').setAttribute('y',wl.toFixed(1));q('#wg').setAttribute('height',(gc.y+gc.r-wl+2).toFixed(1));
    q('#sw').style.opacity=Vb>0.02||true?1:0;
    q('#rb').setAttribute('d',`M228,${(330+drop-12).toFixed(1)} L228,266`);
    q('#r1').setAttribute('d',`M235,262 L303,286 M303,286 L447,294`);
    q('#r2').setAttribute('d',`M303,438 L447,438 L505,432`);
    const wy=455-drop*1.2;q('#rw').setAttribute('d',`M513,440 L513,${wy.toFixed(1)}`);q('#wt').setAttribute('y',wy.toFixed(1));
    // axles with stripes
    const off=(th/90*36)%9;let ax='';for(const x of [303,447]){ax+=`<rect x="${x-7}" y="256" width="14" height="200" class="axle"/>`;for(let y=262+off;y<452;y+=9)ax+=`<path d="M${x-7},${(y+4).toFixed(1)} L${x+7},${y.toFixed(1)}" class="ln thin2"/>`;}
    q('#ax').innerHTML=ax;
    door(q('#dl'),300,1);door(q('#dr'),450,-1);
    // fire
    const fl=on?1:clamp((T-25)/200,0,.25);
    if(fl>0.02){let f='';for(let i=0;i<5;i++){const x=56+i*17,h=(18+10*Math.sin(t*9+i*1.7))*fl;f+=`<path d="M${x},172 Q${x+4},${172-h*0.6} ${x+8},${172-h} Q${x+12},${172-h*0.6} ${x+16},172 Z" class="flame"/>`}q('#fire').innerHTML=f}else q('#fire').innerHTML='';
    // air arrows in F G and water dots in siphon
    let ar='';if(Math.abs(dT)>0.3){const dir=dT>0?1:-1;for(let i=0;i<3;i++){const y=250+((ph*40*dir%40+40)%40)+i*36;ar+=`<path d="M92,${(y-6*dir).toFixed(1)} L92,${(y+6*dir).toFixed(1)} M88,${(y+2*dir).toFixed(1)} L92,${(y+6*dir).toFixed(1)} L96,${(y+2*dir).toFixed(1)}" class="arr"/>`;}}
    q('#airar').innerHTML=ar;
    q('#sw').setAttribute('stroke-dasharray',Math.abs(dV)>0.01?'5 7':'none');q('#sw').setAttribute('stroke-dashoffset',(-(dV>0?1:-1)*ph*40).toFixed(1));
    rd.innerHTML=`<span>祭壇內空氣 <b>${Math.round(T)}</b>°C；吊桶的水 <b>${Vb.toFixed(2)}</b> 公升；門開 <b>${Math.round(th)}</b>°（皆為示意）</span><span>${on?(th>85?'門全開了。':dT>0.3?'空氣受熱膨脹，水被擠進吊桶。':'加熱中。'):(Vb>0.05?'火熄了，空氣冷卻收縮，水被吸回圓球，門慢慢關上。':'門關著。鉛錘比空吊桶重。')}</span>`;
  });
}

/* ---------- No.50 汽轉球 ---------- */
function s50(host){
  const cx=230,cy=170,R=62,ix=412,iy=74,ir=30;
  const svg=`<path d="M60,300 C70,372 160,390 240,390 C320,390 410,372 420,300" class="ln" fill="none"/>
  <path d="M110,380 L80,432 M370,380 L400,432 M240,390 L240,432" class="ln thick"/>
  <g id="fire"></g>
  <ellipse cx="240" cy="300" rx="180" ry="22" class="ln bowlrim"/><ellipse cx="240" cy="298" rx="150" ry="15" class="ln" fill="none"/>
  <g id="back"></g>
  <path d="M360,298 L360,${cy} L${cx+R-4},${cy}" class="tubeO"/><path d="M360,298 L360,${cy} L${cx+R-4},${cy}" class="tubeI"/><path id="stm" d="M360,298 L360,${cy} L${cx+R-4},${cy}" class="steam"/>
  <path d="M120,298 L120,${cy} L${cx-R+4},${cy}" class="tubeO"/><path d="M120,298 L120,${cy} L${cx-R+4},${cy}" class="tubeI"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" class="ball"/><g id="mer"></g>
  <g id="front"></g>
  <circle cx="${ix}" cy="${iy}" r="${ir}" class="ln" fill="none"/><circle cx="${ix}" cy="${iy}" r="2" class="pivot"/><g id="ins"></g>
  <text x="${ix}" y="${iy+48}" class="sm" text-anchor="middle">沿軸線看</text>
  ${lab(54,300,'A','end')}${lab(426,300,'B')}${lab(96,314,'C')}${lab(384,314,'D','end')}${lab(368,292,'E')}${lab(368,cy-6,'F')}${lab(cx+R+4,cy-8,'G')}
  ${lab(110,cy-8,'L','end')}${lab(110,292,'M','end')}<text id="lH" class="lb" data-l="H" x="0" y="0">H</text><text id="lK" class="lb" data-l="K" x="0" y="0">K</text>`;
  const ctl=`<div class="row"><label class="lbl" for="fr">火力</label><input id="fr" type="range" min="0" max="100" value="0"><span id="frv" class="sm2">熄火</span></div>
  <div class="row"><span class="lbl">兩根噴管</span><span class="seg"><button data-v="1" aria-pressed="true">彎向相反（原書）</button><button data-v="0" aria-pressed="false">彎向同一邊</button></span></div>
  <div class="bars"><div><span>鍋內蒸汽</span><i id="bp"></i><b id="vp"></b></div><div><span>轉速</span><i id="bw"></i><b id="vw"></b></div></div>`;
  const {q,rd}=shell(host,{sub:'依原書圖 50 重繪',vb:'0 0 480 440',aria:'汽轉球的動態剖面',svg,ctl,
    tip:'把火力往右拉。水燒開後，蒸汽經 E F G 進入球中，從兩根彎管噴出；噴氣把球往反方向推，球就繞著 G 與 L 之間的軸轉。改成兩根彎向同一邊，推力抵消，球就停下來。右上角是從軸的方向看過去的樣子。'});
  let fire=0,p=0,w=0,phi=0.6,opp=1,puffs=[],acc=0;
  q('#fr').oninput=e=>{fire=+e.target.value/100;q('#frv').textContent=fire===0?'熄火':fire<.4?'小火':fire<.75?'中火':'大火'};
  seg(q('.simctl'),'.seg button',v=>opp=+v);
  const P=(y,z)=>[cx,cy-y,z];
  return runner(host,(dt,t)=>{
    p+=dt*(fire-p)/3;const pe=Math.max(0,(p-0.15)/0.85);
    const tau=7*pe*opp;w+=dt*(tau-0.45*w-0.09*w*Math.abs(w));phi+=w*dt;
    // nozzles
    const noz=[];for(let j=0;j<2;j++){const f=phi+j*Math.PI;const ry=Math.cos(f),rz=Math.sin(f);const vy=-Math.sin(f),vz=Math.cos(f);
      const sgn=(j===1&&!opp)?1:-1;const jy=sgn*vy,jz=sgn*vz;
      const b0=[R*ry,R*rz],b1=[(R+13)*ry,(R+13)*rz],b2=[b1[0]+16*jy,b1[1]+16*jz];noz.push({j,b0,b1,b2,jy,jz,z:b2[1]});}
    const draw=n=>`<path d="M${cx},${(cy-n.b0[0]).toFixed(1)} L${cx},${(cy-n.b1[0]).toFixed(1)} L${(cx+n.b2[1]*0.22).toFixed(1)},${(cy-n.b2[0]).toFixed(1)}" class="nozO"/><path d="M${cx},${(cy-n.b0[0]).toFixed(1)} L${cx},${(cy-n.b1[0]).toFixed(1)} L${(cx+n.b2[1]*0.22).toFixed(1)},${(cy-n.b2[0]).toFixed(1)}" class="nozI"/><circle cx="${(cx+n.b2[1]*0.22).toFixed(1)}" cy="${(cy-n.b2[0]).toFixed(1)}" r="${n.jz>0.5?3.2:1.6}" class="mouth"/>`;
    // puffs
    if(pe>0.02){acc+=dt*pe*40;while(acc>1){acc--;for(const n of noz)puffs.push({y:n.b2[0],z:n.b2[1],vy:n.jy*(60+Math.random()*30)+(Math.random()-.5)*10,vz:n.jz*(60+Math.random()*30),r:2,a:.8})}}
    puffs=puffs.map(s=>({...s,y:s.y+s.vy*dt,z:s.z+s.vz*dt,r:s.r+dt*14,a:s.a-dt*1.1})).filter(s=>s.a>0);
    const pf=s=>`<circle cx="${(cx+s.z*0.22).toFixed(1)}" cy="${(cy-s.y).toFixed(1)}" r="${s.r.toFixed(1)}" class="puff" opacity="${s.a.toFixed(2)}"/>`;
    q('#back').innerHTML=noz.filter(n=>n.z<0).map(draw).join('')+puffs.filter(s=>s.z<0).map(pf).join('');
    q('#front').innerHTML=noz.filter(n=>n.z>=0).map(draw).join('')+puffs.filter(s=>s.z>=0).map(pf).join('');
    // meridians
    let m='';for(let k=0;k<8;k++){const ps=phi+k*Math.PI/4;if(Math.sin(ps)<=0.05)continue;let d='';for(let i=0;i<=20;i++){const x=-R+2*R*i/20;const r=Math.sqrt(Math.max(0,R*R-x*x));d+=(i?'L':'M')+(cx+x).toFixed(1)+','+(cy-r*Math.cos(ps)).toFixed(1)}m+=`<path d="${d}" class="mer" opacity="${(0.25+0.6*Math.sin(ps)).toFixed(2)}"/>`}
    q('#mer').innerHTML=m;
    const h=noz[0],k=noz[1];q('#lH').setAttribute('x',cx+14);q('#lH').setAttribute('y',(cy-h.b1[0]+4).toFixed(1));q('#lK').setAttribute('x',cx+14);q('#lK').setAttribute('y',(cy-k.b1[0]+4).toFixed(1));
    // inset (z to right, y up)
    let ins='';for(const n of noz){const bx=ix+ir*n.b0[1]/R,by=iy-ir*n.b0[0]/R,ex=ix+(ir+8)*n.b1[1]/R,ey=iy-(ir+8)*n.b1[0]/R,mx=ex+9*n.jz,my=ey-9*n.jy;
      ins+=`<path d="M${bx.toFixed(1)},${by.toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)} L${mx.toFixed(1)},${my.toFixed(1)}" class="nozIn"/>`;
      if(pe>0.05){ins+=`<path d="M${mx.toFixed(1)},${my.toFixed(1)} l${(14*n.jz).toFixed(1)},${(-14*n.jy).toFixed(1)}" class="jet"/>`;
        const fx=-n.jz,fy=-n.jy;ins+=`<path d="M${ex.toFixed(1)},${ey.toFixed(1)} l${(12*fx).toFixed(1)},${(-12*fy).toFixed(1)}" class="force" marker-end="url(#s50a)"/>`;}}
    q('#ins').innerHTML=`<defs><marker id="s50a" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L6,3 L0,6 Z" class="forcehead"/></marker></defs>`+ins;
    // fire
    if(fire>0){let f='';for(let i=0;i<6;i++){const x=180+i*20,hh=(14+20*fire)*(0.7+0.3*Math.sin(t*10+i*1.3));f+=`<path d="M${x},${428} Q${x+5},${428-hh*.6} ${x+10},${428-hh} Q${x+15},${428-hh*.6} ${x+20},428 Z" class="flame"/>`}q('#fire').innerHTML=f}else q('#fire').innerHTML='';
    q('#stm').style.opacity=pe>0.02?1:0;q('#stm').setAttribute('stroke-dashoffset',(t*-40).toFixed(1));
    q('#bp').style.width=(p*100)+'%';q('#vp').textContent=p<0.15?'還沒燒開':pe<0.4?'少':pe<0.75?'中':'多';
    const rps=Math.abs(w)/(2*Math.PI);q('#bw').style.width=Math.min(100,rps/1.25*100)+'%';q('#vw').textContent=rps.toFixed(2)+' 圈/秒';
    rd.innerHTML=`<span>轉速 <b>${rps.toFixed(2)}</b> 圈/秒（畫面示意，真的汽轉球可以轉得快很多）</span><span>${fire===0&&rps<0.02?'還沒生火。':p<0.15?'水還沒燒開，沒有蒸汽。':!opp?'兩根噴管彎向同一邊，推力互相抵消，球轉不起來。':rps<0.05?'蒸汽開始噴出。':'噴出的蒸汽把球往反方向推，球越轉越快，直到推力和摩擦平衡。'}</span>`;
  });
}

window.SIMS={1:s1,14:s14,21:s21,37:s37,50:s50};
})();
