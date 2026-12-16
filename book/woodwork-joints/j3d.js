/* 木工接合 3D：共用的參數化元件庫
   每個接頭 = 數個「部件」(2D 斷面 → 擠出) + 組裝步驟 + 爆炸位移 + 剖切方向。 */
(()=>{
const T=window.THREE;if(!T){console.warn('three.js missing');return;}
const D2R=Math.PI/180;
// ---------- 2D 斷面小工具 ----------
const R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
function arc(cx,cy,r,a0,a1,n=18){const p=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D2R;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}return p;}
const rev=a=>a.slice().reverse();
function offsetPath(path,d){const out=[];for(let i=0;i<path.length;i++){const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const L=Math.hypot(tx,ty)||1;tx/=L;ty/=L;out.push([path[i][0]-ty*d,path[i][1]+tx*d]);}return out;}
function band(path,d){return path.concat(rev(offsetPath(path,d)));}
function blankOf(pts){ // 對齊弦線的外接矩形（加工前的方料）
 const a=pts[0],b=pts[pts.length-1];let ux=b[0]-a[0],uy=b[1]-a[1];const L=Math.hypot(ux,uy);ux/=L;uy/=L;const vx=-uy,vy=ux;
 let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;pts.forEach(p=>{const u=(p[0]-a[0])*ux+(p[1]-a[1])*uy,v=(p[0]-a[0])*vx+(p[1]-a[1])*vy;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);});
 return [[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[a[0]+u*ux+v*vx,a[1]+u*uy+v*vy]);}
const P=(o)=>o; // part literal

// ---------- 木料外觀 ----------
const WOOD={pine:0xe0c58f,white:0xeee2c4,hard:0x9a5233,oak:0xc89c63,beech:0xd6ad7d,iron:0x6a6e72,glue:0xe2a11c,ghost:0x999999};
let grainTex=null;
function grain(){if(grainTex)return grainTex;const c=document.createElement('canvas');c.width=256;c.height=8;const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#fff';g.fillRect(0,0,256,8);let x=0;let s=7;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
 while(x<256){const w=2+rnd()*9;const l=Math.round(200+rnd()*50);g.fillStyle=`rgb(${l},${l},${l})`;g.fillRect(x,0,w*.5,8);x+=w;}
 grainTex=new T.CanvasTexture(c);grainTex.wrapS=grainTex.wrapT=T.RepeatWrapping;grainTex.repeat.set(1/1.8,1/30);return grainTex;}

// ---------- 接頭資料 ----------
const t=0.875; // 7/8 吋板厚
const LIB={};
function J(id,o){o.id=id;LIB[id]=o;}

J('rub',{zh:'平拼擦膠接',en:'Rubbed (butt) joint',figs:'圖 1–4',
 note:'最基本的拼板：兩塊板的邊刨到完全密貼，上膠後前後擦動，把多餘的膠擠出，靠膠本身黏住。按「剖切」可看到中間那條膠層。',
 steps:[['兩塊板的接合邊刨直，疊起來用直尺檢查','Plane both edges straight; test them together with a straight edge'],['接合面烘熱、刷上熱膠','Warm the edges and brush on hot glue'],['上板合上，前後擦動擠出餘膠，放著待乾','Rub the top board to and fro to drive out surplus glue, then set aside to dry']],
 view:[1.2,.55,1],cut:[0,0,-1],
 parts:()=>[
  P({n:'下板（夾在虎鉗）',en:'lower board (in vice)',p:R(-t/2,-4.5,t/2,0),d:22,w:'pine',s:-1,rings:{c:[0,-9],dr:.35}}),
  P({n:'膠層',en:'glue',p:R(-t/2,-.03,t/2,.03),d:22,w:'glue',s:1,glue:1}),
  P({n:'上板（手持擦動）',en:'upper board (rubbed)',p:R(-t/2,0,t/2,4.5),d:22,w:'pine',s:2,ex:[0,3,0],wig:[0,0,1.6],rings:{c:[.4,10],dr:.32}})]});

J('grain',{zh:'拼板的木紋配置',en:'Arranging the grain',figs:'圖 8、10–13',
 note:'這不是接頭本身，而是拼板前最要緊的選料。切換三種擺法，按 ▶ 看乾燥後的變形（放大數倍）：同向會整片翹成弧，交錯會成波浪，徑切材幾乎不動。',
 steps:[['看端面年輪，決定每塊板怎麼擺','Read the end grain and decide which way each board goes'],['接合邊上膠拼合','Glue the edges together'],['乾燥收縮後的變形（誇大顯示）','How the panel casts as it dries (exaggerated)']],
 view:[.25,.5,1.25],cut:[0,0,-1],modes:[['one','心材面同向','heart one way'],['alt','交錯排列','alternated'],['qtr','徑切材','quartered']],
 parts:(m)=>{const B=3.4,out=[];for(let i=0;i<3;i++){const x0=(i-1.5)*B,h=m==='alt'?(i%2?-1:1):1;
   const rings=m==='qtr'?{c:[x0-14,t/2],dr:.3}:{c:[x0+B/2,h>0?t+5.2:-5.2],dr:.3};
   out.push(P({n:`第 ${i+1} 塊板`,en:`board ${i+1}`,p:R(x0,0,x0+B,t),d:14,w:'pine',s:i===1?-1:1,ex:[i===0?-2.2:2.2,0,0],rings,heart:h}));
   if(i<2)out.push(P({n:'膠層',en:'glue',p:R(x0+B-.03,0,x0+B+.03,t),d:14,w:'glue',s:1,glue:1}));}
  return out;},
 deform:(m)=>{ // 回傳 (x,y,z,a)=>[x,y,z]
  const B=3.4,x0=-1.5*B,N=240,k=.055,hs=m==='alt'?[1,-1,1]:[1,1,1];
  if(m==='qtr')return (x,y,z,a)=>[x,y*(1-.07*a),z];
  const th=[0],px=[x0],py=[0];let ang=0,X=x0,Y=0;const ds=3*B/N;
  for(let i=0;i<N;i++){const s=x0+(i+.5)*ds,bi=Math.min(2,Math.floor((s-x0)/B));const kap=-k*hs[bi];ang+=kap*ds;X+=Math.cos(ang)*ds;Y+=Math.sin(ang)*ds;th.push(ang);px.push(X);py.push(Y);}
  // 讓中心不動
  const mi=N/2,cx=px[mi]-0,cy=py[mi],ca=th[mi];
  return (x,y,z,a)=>{const f=Math.max(0,Math.min(N,(x-x0)/ds));const i=Math.floor(f),u=f-i,j=Math.min(N,i+1);
   let qx=px[i]+(px[j]-px[i])*u-cx,qy=py[i]+(py[j]-py[i])*u-cy,an=th[i]+(th[j]-th[i])*u-ca;
   const c=Math.cos(-ca),s2=Math.sin(-ca);const rx=qx*c-qy*s2,ry=qx*s2+qy*c;
   const X2=rx+px[mi]*0,nx=-Math.sin(an),ny=Math.cos(an);
   const fx=X2+nx*y,fy=ry+ny*y;return [x+(fx-x)*a,y+(fy-y)*a,z];};}});

J('slip',{zh:'硬木封邊條',en:'Glued slip',figs:'圖 7A',
 note:'便宜的松木層板，只在看得見的前緣膠上一條硬木。剖切看斷面：封邊條和層板同厚，只靠一條膠縫。',
 steps:[['層板前緣與封邊條都刨直，上膠','True the shelf edge and the slip; glue them'],['封邊條壓上、夾緊至乾，再一起刨平上漆','Press the slip on and cramp till dry; plane flush and polish']],
 view:[-.9,.6,1],cut:[0,0,-1],
 parts:()=>[P({n:'松木層板',en:'pine shelf',p:R(0,0,9,.75),d:18,w:'pine',s:-1,rings:{c:[4.5,-6],dr:.35}}),
  P({n:'膠層',en:'glue',p:R(-.03,0,.03,.75),d:18,w:'glue',s:0,glue:1}),
  P({n:'硬木封邊條',en:'hardwood slip',p:R(-.4,0,0,.75),d:18,w:'hard',s:1,ex:[-2,0,0]})]});

const mouldPts=(()=>{const top=.75,p=[[0,top],[-.25,top],[-.25,.6]];for(let i=0;i<=14;i++){const u=i/14,sm=u*u*(3-2*u);p.push([-.32-.55*sm,.5-.85*u]);}
 p.push([-.95,-.42],[-.95,-.58],[-.38,-.58],[-.38,-1.05],[0,-1.05]);return p;})();
J('mould',{zh:'層板膠合線板',en:'Glued moulding',figs:'圖 7B',
 note:'線板比層板厚，往下伸出，剛好擋住層板下方掛布簾的小鐵桿。剖切看看鐵桿藏在哪裡。',
 steps:[['線板背面與層板前緣刨平、上膠','True the back of the moulding and the shelf edge; glue'],['線板膠合到層板前緣','Glue the moulding to the shelf edge'],['層板下方穿入 3/8 吋鐵桿掛布簾','Thread the 3/8-in. curtain rod in under the shelf']],
 view:[-1,.15,1],cut:[0,0,-1],
 parts:()=>[P({n:'硬木層板',en:'hardwood shelf',p:R(0,0,8,.75),d:18,w:'hard',s:-1}),
  P({n:'膠層',en:'glue',p:R(-.03,0,.03,.75),d:18,w:'glue',s:0,glue:1}),
  P({n:'線板',en:'moulding',p:mouldPts,d:18,w:'hard',s:1,ex:[-2,0,0]}),
  P({n:'掛簾鐵桿',en:'curtain rod',p:arc(.35,-.6,.19,0,360,24).slice(0,-1),d:20,w:'iron',s:2,ex:[0,0,22]})]});

J('wing',{zh:'櫃體橫檔加翼片',en:'Carcase wing-pieces',figs:'圖 14',
 note:'櫃體上橫檔兩端膠上翼片，讓橫檔和側板有更寬的接觸面（之後再和側板做鳩尾接，見第十章）。',
 steps:[['上橫檔就位，後緣刨直','The top bearer, its back edge trued'],['翼片接合邊刨直、上膠','Shoot and glue the edges of the wing-pieces'],['兩片翼片擦合到橫檔兩端後緣','Rub the wing-pieces on at each end']],
 view:[.2,1.4,.9],cut:[-1,0,0],grot:[-90,0,0],
 parts:()=>{const L=30,Wd=3,tt=.875;return[
  P({n:'上橫檔',en:'top bearer',p:R(0,0,L,Wd),d:tt,w:'pine',s:-1,z0:1}),
  P({n:'膠層',en:'glue',p:R(0,Wd-.03,5,Wd+.03),d:tt,w:'glue',s:1,glue:1,z0:1}),
  P({n:'膠層',en:'glue',p:R(L-5,Wd-.03,L,Wd+.03),d:tt,w:'glue',s:1,glue:1,z0:1}),
  P({n:'左翼片',en:'left wing-piece',p:[[0,Wd],[5,Wd],[2.2,Wd+3.2],[0,Wd+3.2]],d:tt,w:'pine',s:2,ex:[0,3,0],z0:1}),
  P({n:'右翼片',en:'right wing-piece',p:[[L,Wd],[L-5,Wd],[L-2.2,Wd+3.2],[L,Wd+3.2]],d:tt,w:'pine',s:2,ex:[0,3,0],z0:1})];}});

const footPts=[[0,0],[2,0],[2,.35]].concat(arc(2.6,.35,.6,180,90,10)).concat([[7.5,.95],[7.5,4],[0,4]]);
J('mitre',{zh:'45° 斜接（箱腳）',en:'Butting mitred angle',figs:'圖 15',
 note:'兩片腳座板的端部各刨成 45°，對合成直角，外面看不到端面木紋。純膠合的斜接主要靠膠，實務上常在內側再加三角塊補強。',
 steps:[['兩片腳座板放樣、鋸出造型','Set out and saw the shaped foot pieces'],['端部刨成 45° 斜面','Plane the ends to 45°'],['上膠，把兩片合成直角','Glue the mitre together at a right angle']],
 view:[-1.1,.55,-1],cut:[0,-1,0],
 parts:()=>[
  P({n:'腳座板 A',en:'foot piece A',p:footPts,d:t,w:'oak',s:-1,z0:1,xf:(x,y,z)=>[x+z*(1-x/7.5),y,z],sw:1}),
  P({n:'膠層',en:'glue',p:R(-.02,0,.02,4),d:t*Math.SQRT2,w:'glue',s:1,glue:1,r:[0,45,0],at:[t/2,0,t/2]}),
  P({n:'腳座板 B',en:'foot piece B',p:footPts,d:t,w:'oak',s:2,ex:[-2.2,0,2.2],z0:1,xf:(x,y,z)=>[x+z*(1-x/7.5),y,z],swap:1})]});

const ogeeTop=x=>[x,1.1*Math.sin(2*Math.PI*x/12)],ogeeD=x=>1.1*2*Math.PI/12*Math.cos(2*Math.PI*x/12);
function ogeeStave(a,b,th){const top=[],bot=[];for(let i=0;i<=14;i++){const x=a+(b-a)*i/14,p=ogeeTop(x),d=ogeeD(x),L=Math.hypot(1,d),nx=-d/L,ny=1/L;top.push(p);bot.push([p[0]-nx*th,p[1]-ny*th]);}return top.concat(rev(bot));}
function ogeeGlue(x,th){const p=ogeeTop(x),d=ogeeD(x),L=Math.hypot(1,d),tx=1/L,ty=d/L,nx=-ty,ny=tx,e=.03;return[[p[0]+tx*e,p[1]+ty*e],[p[0]-nx*th+tx*e,p[1]-ny*th+ty*e],[p[0]-nx*th-tx*e,p[1]-ny*th-ty*e],[p[0]-tx*e,p[1]-ty*e]];}
J('ogee',{zh:'反曲（S 形）面板拼接',en:'Ogee-shaped panel',figs:'圖 16',
 note:'彎曲面板不是整塊挖出來，而是依弧度切成數條、拼接邊沿放射方向刨，膠合後再刨出曲面。虛線框是加工前的方料。',
 steps:[['依弧度把木料切成數條，拼接邊刨成放射方向','Cut the stuff in strips, shooting the joints radially'],['上膠拼合','Glue the strips together'],['膠乾後刨削成反曲面','When dry, work the panel to the ogee shape']],
 view:[.15,.6,1.2],cut:[0,0,-1],
 parts:()=>{const th=.7,cuts=[0,4,8,12],o=[];for(let i=0;i<3;i++){const pts=ogeeStave(cuts[i],cuts[i+1],th);
   o.push(P({n:'方料（加工前）',en:'rough stuff',p:blankOf(pts),d:16,w:'ghost',s:2,ghost:1,ex:i===1?[0,0,0]:[i?2:-2,0,0],gs:1}));
   o.push(P({n:`第 ${i+1} 條`,en:`strip ${i+1}`,p:pts,d:16,w:'beech',s:i===1?-1:1,ex:[i?2:-2,0,0]}));}
  o.push(P({n:'膠層',en:'glue',p:ogeeGlue(4,th),d:16,w:'glue',s:1,glue:1}),P({n:'膠層',en:'glue',p:ogeeGlue(8,th),d:16,w:'glue',s:1,glue:1}));return o;}});

const ang30=(()=>{const d=[-.5,-.866],nr=[.866,-.5],w=.8,L=6.9,p1=[-.45,6.0],p4=[p1[0]+d[0]*L,p1[1]+d[1]*L],p3=[p4[0]+nr[0]*w,p4[1]+nr[1]*w],p2=[-.45,6.0-1.6];return[p1,p4,p3,p2];})();
J('angle',{zh:'30° 與 90° 對接',en:'Jointed at 30° and 90°',figs:'圖 17',
 note:'木料端面刨成需要的角度，直接膠在直立件的側面。90° 刨方即可；30° 要先放樣出斜角再刨。端面吃膠多、強度低，今天多半再加木釘或螺絲。',
 steps:[['直立件就位','The upright piece'],['90° 件：端面刨方、上膠對接','90° piece: shoot the end square, glue and butt it'],['30° 件：端面依角度刨斜、上膠對接','30° piece: shoot the end to the angle, glue and butt it']],
 view:[.2,.2,1.3],cut:[0,0,-1],
 parts:()=>[P({n:'直立件',en:'upright',p:R(-.45,-.2,.45,10),d:8,w:'pine',s:-1}),
  P({n:'膠層',en:'glue',p:R(.45,3,.5,3.8),d:8,w:'glue',s:1,glue:1}),
  P({n:'90° 件',en:'piece at 90°',p:R(.45,3,6.5,3.8),d:8,w:'pine',s:1,ex:[2.6,0,0]}),
  P({n:'膠層',en:'glue',p:R(-.5,4.4,-.45,6),d:8,w:'glue',s:2,glue:1}),
  P({n:'30° 件',en:'piece at 30°',p:ang30,d:8,w:'pine',s:2,ex:[-2.4,0,0]})]});

const Rc=2.0;
J('convex',{zh:'凸圓角拼接',en:'Convex (quarter-circle) corner',figs:'圖 18',
 note:'圓角櫃的做法：兩側板之間膠一塊角料，膠乾後把外角刨成四分之一圓。虛線是刨圓以前的方角料。',
 steps:[['兩片側板就位','The two side pieces'],['角料（方料）上膠，合到兩板端面','Glue the corner block, still square, to both ends'],['膠乾後把外角刨成圓弧','When dry, round the outside to a quarter circle']],
 view:[.5,.5,1.2],cut:[0,0,-1],
 parts:()=>{const blk=arc(0,0,Rc,90,0,18).concat([[Rc-t,0],[0,Rc-t]]);return[
  P({n:'頂板',en:'top piece',p:R(-7,Rc-t,0,Rc),d:10,w:'oak',s:-1}),
  P({n:'側板',en:'side piece',p:R(Rc-t,-7,Rc,0),d:10,w:'oak',s:-1}),
  P({n:'膠層',en:'glue',p:R(-.03,Rc-t,.03,Rc),d:10,w:'glue',s:1,glue:1}),
  P({n:'膠層',en:'glue',p:R(Rc-t,-.03,Rc,.03),d:10,w:'glue',s:1,glue:1}),
  P({n:'方角料（加工前）',en:'square block',p:[[0,Rc],[Rc,Rc],[Rc,0],[Rc-t,0],[0,Rc-t]],d:10,w:'ghost',s:2,ghost:1,ex:[1.6,1.6,0],gs:1}),
  P({n:'圓角料',en:'corner block',p:blk,d:10,w:'oak',s:1,ex:[1.6,1.6,0]})];}});

J('concave',{zh:'凹圓角拼接',en:'Concave corner',figs:'圖 19',
 note:'做法和凸圓角相同，只是角料外面挖成內凹的弧面。兩側板端部刨成斜面，和角料斜接。',
 steps:[['兩片側板就位，端部刨斜','The two side pieces, ends bevelled'],['厚角料上膠，合入兩板之間','Glue the thick corner block between them'],['膠乾後把外面挖成凹弧','When dry, hollow the face to a concave curve']],
 view:[-.7,-.5,1.2],cut:[0,0,-1],
 parts:()=>{const r=Rc,blk=arc(0,0,r,90,0,18).concat([[r+t,t],[r+t,r+t],[t,r+t]]);return[
  P({n:'頂板',en:'top piece',p:[[-7,r],[0,r],[t,r+t],[-7,r+t]],d:10,w:'oak',s:-1}),
  P({n:'側板',en:'side piece',p:[[r,0],[r+t,t],[r+t,-7],[r,-7]],d:10,w:'oak',s:-1}),
  P({n:'方角料（加工前）',en:'square block',p:[[0,r],[r,0],[r+t,t],[r+t,r+t],[t,r+t]],d:10,w:'ghost',s:2,ghost:1,ex:[1.5,1.5,0],gs:1}),
  P({n:'凹弧角料',en:'corner block',p:blk,d:10,w:'oak',s:1,ex:[1.5,1.5,0]})];}});

const sp=(()=>{const a=arc(7,0,6,90,180,22);return a;})();
J('spandrel',{zh:'造型拱肩板拼寬',en:'Shaped spandrel',figs:'圖 20',
 note:'料寬不夠時，先把兩塊紋理、顏色相近的料拼到需要的寬度，膠乾後再照樣板鋸出內弧。虛線是鋸切前的方料。',
 steps:[['挑紋理、顏色相近的兩塊料','Choose two pieces of matching grain and colour'],['接合邊刨直、上膠拼寬','Shoot, glue and joint them to width'],['膠乾後照樣板鋸出內弧','When dry, saw and spokeshave the curve']],
 view:[.25,.1,1.3],cut:[0,-1,0],
 parts:()=>{const y0=1.8,up=sp.filter(p=>p[1]>=y0),xAt=7-Math.sqrt(36-y0*y0);
  return[P({n:'方料（加工前）',en:'rough stuff',p:R(0,y0,7,7),d:t,w:'ghost',s:2,ghost:1,gs:1}),
   P({n:'方料（加工前）',en:'rough stuff',p:R(0,0,7,y0),d:t,w:'ghost',s:2,ghost:1,ex:[0,-1.8,0],gs:1}),
   P({n:'拱肩板主料',en:'main piece',p:[[0,y0],[xAt,y0]].concat(rev(up)).concat([[7,7],[0,7]]),d:t,w:'hard',s:-1}),
   P({n:'膠層',en:'glue',p:R(0,y0-.03,xAt,y0+.03),d:t,w:'glue',s:1,glue:1}),
   P({n:'拼寬小料',en:'widening piece',p:[[0,0],[1,0]].concat(sp.filter(p=>p[1]>0&&p[1]<y0).reverse()).concat([[xAt,y0],[0,y0]]),d:t,w:'hard',s:1,ex:[0,-1.8,0]})];}});

const pianoOuter=[[0,0],[0,2.6]].concat(arc(1.4,2.6,1.4,180,90,16).slice(1)).concat([[10,4]]);
J('piano',{zh:'鋼琴前蓋芯材堆疊',en:'Piano fall core built up',figs:'圖 21',
 note:'琴蓋的 L 形曲面斷面用幾塊料拼疊：頂板、前板、轉角方料、下緣橫紋封條。膠乾後把轉角刨圓，最後全面貼木皮。',
 steps:[['頂板與前板就位','The top and front boards'],['轉角疊上方料、下緣加封條，一起膠合','Glue on the corner block and the bottom lipping'],['把轉角刨成圓弧','Work the corner to the round'],['外表全面貼上木皮','Veneer the face']],
 view:[-1,.4,1],cut:[0,0,-1],
 parts:()=>[P({n:'頂板',en:'top board',p:R(1.5,3.25,10,4),d:20,w:'pine',s:-1}),
  P({n:'前板',en:'front board',p:R(0,.35,.75,2.5),d:20,w:'pine',s:-1}),
  P({n:'方料（加工前）',en:'rough block',p:[[0,2.5],[.75,2.5],[.75,3.25],[1.5,3.25],[1.5,4],[0,4]],d:20,w:'ghost',s:2,ghost:1,ex:[-1.2,1.2,0],gs:1}),
  P({n:'轉角料',en:'corner block',p:[[0,2.5],[.75,2.5],[.75,3.25],[1.5,3.25],[1.5,4],[1.4,4]].concat(rev(arc(1.4,2.6,1.4,180,90,16)).slice(1)),d:20,w:'pine',s:1,ex:[-1.2,1.2,0]}),
  P({n:'下緣封條',en:'bottom lipping',p:R(0,0,.9,.35),d:20,w:'hard',s:1,ex:[0,-1.2,0]}),
  P({n:'木皮',en:'veneer',p:band(rev(pianoOuter),.05),d:20,w:'hard',s:3,ex:[-1,.8,0]})]});

function sector(r0,r1,a0,a1){return arc(0,0,r1,a0,a1,8).concat(rev(arc(0,0,r0,a0,a1,8)));}
J('lamin',{zh:'環形疊層（皮帶輪胚）',en:'Laminated circular rim',figs:'圖 23',
 note:'每一層由 6 塊扇形料端對端拼成一圈，上下層錯開半塊，像砌磚一樣。疊好膠乾後再車圓。虛線是車削前的直邊方料。',
 steps:[['第一層：6 塊扇形料拼成一圈','First course: six segments butted into a ring'],['第二層錯開半塊疊上、上膠','Second course, staggered half a segment, glued on'],['第三層再錯開疊上','Third course, staggered again'],['膠乾後車削成正圓','When dry, turn true']],
 view:[.6,.9,.9],cut:[0,0,-1],grot:[-90,0,0],
 parts:()=>{const r0=4.2,r1=6,h=.75,o=[];for(let k=0;k<3;k++){for(let i=0;i<6;i++){const a0=i*60+k*30,a1=a0+60,am=(a0+30)*D2R;
   const ex=k===0?[Math.cos(am)*2,Math.sin(am)*2,0]:[0,0,2.6+k*1.4];
   const bl=[[r0*Math.cos(a0*D2R),r0*Math.sin(a0*D2R)],[r1/Math.cos(30*D2R)*Math.cos(a0*D2R),r1/Math.cos(30*D2R)*Math.sin(a0*D2R)],[r1/Math.cos(30*D2R)*Math.cos(a1*D2R),r1/Math.cos(30*D2R)*Math.sin(a1*D2R)],[r0*Math.cos(a1*D2R),r0*Math.sin(a1*D2R)]];
   o.push(P({n:`第 ${k+1} 層扇形料`,en:`course ${k+1} segment`,p:sector(r0,r1,a0,a1),d:h,w:k%2?'beech':'pine',s:k,ex,at:[0,0,k*h],z0:1,grp:`L${k}`}));
   o.push(P({n:'方料（加工前）',en:'rough segment',p:bl,d:h,w:'ghost',s:3,ghost:1,ex,at:[0,0,k*h],z0:1,gs:1}));}
   if(k)o.push(P({n:'膠層',en:'glue',p:sector(r0,r1,0,359.9),d:.04,w:'glue',s:k,glue:1,at:[0,0,k*h-.02],z0:1}));}
  return o;}});

J('plough',{zh:'抽屜底板槽條',en:'Ploughslip to drawer side',figs:'圖 24',
 note:'抽屜側板太薄，不好直接開槽，就在內側下緣膠一條「槽條」，槽條上開槽承托底板，頂部倒成圓角。底板從抽屜後方滑進去。',
 steps:[['抽屜側板就位','The drawer side'],['槽條上膠，貼合側板內面下緣','Glue the ploughslip to the inside bottom edge'],['膠乾後，底板從後方滑入槽中','When dry, slide the bottom in from the back']],
 view:[1,.7,1.1],cut:[0,0,-1],
 parts:()=>{const slip=[[.5,0],[1.1,0],[1.1,.25],[.85,.25],[.85,.5],[1.1,.5],[1.1,.55]].concat(arc(.5,.55,.6,0,90,12).slice(1));return[
  P({n:'抽屜側板',en:'drawer side',p:R(0,0,.5,5),d:12,w:'oak',s:-1}),
  P({n:'膠層',en:'glue',p:R(.5,0,.54,1.15),d:12,w:'glue',s:1,glue:1}),
  P({n:'槽條',en:'ploughslip',p:slip,d:12,w:'oak',s:1,ex:[1.6,0,0]}),
  P({n:'抽屜底板',en:'drawer bottom',p:R(.87,.26,8,.49),d:12,w:'white',s:2,ex:[0,0,-14]})];}});

function dog(x,yEnd,far){const s=far?-1:1,pts=[[-1,-.15],[1,-.15],[.95,.7],[.85,.7],[.8,-.05],[-.8,-.05],[-.85,.7],[-.95,.7]].map(([a,b])=>[x+a,yEnd+s*b]);return far?rev(pts):pts;}
J('cramp',{zh:'楔子夾具與鐵狗釘',en:'Wedge cramp and iron dogs',figs:'圖 25、27',
 note:'沒有鐵夾時的土法：底板上鎖兩塊硬木擋塊，拼板放中間，兩片楔子反向敲入就能夾緊；板端再打入鐵狗釘，爪是楔形的，打得愈深拉得愈緊。',
 steps:[['底板上鎖好兩塊硬木擋塊','Screw two hardwood blocks to a baseboard'],['拼板上膠，放進兩塊擋塊之間','Glue the boards and lay them between the blocks'],['兩片楔子反方向敲入，把接縫擠緊','Drive the two wedges in opposite directions to close the joints'],['板端打入鐵狗釘','Drive iron dogs into the ends']],
 view:[.5,1.1,1.1],cut:[0,0,-1],grot:[-90,0,0],
 parts:()=>{const o=[],B=3.5,L=14,Lx=y=>-1.2+.08*(y-7);
  o.push(P({n:'底板',en:'baseboard',p:R(-3,4,12,10),d:.75,w:'pine',s:-1,at:[0,0,-.75],z0:1}));
  o.push(P({n:'左擋塊',en:'hardwood block',p:R(-2.6,5,-1.6,9),d:1,w:'hard',s:-1,z0:1}),P({n:'右擋塊',en:'hardwood block',p:R(10.5,5,11.5,9),d:1,w:'hard',s:-1,z0:1}));
  for(let i=0;i<3;i++){o.push(P({n:`拼板 ${i+1}`,en:`board ${i+1}`,p:R(i*B,0,i*B+B-.0,L),d:t,w:'white',s:1,ex:[0,0,3],z0:1}));if(i<2)o.push(P({n:'膠層',en:'glue',p:R(i*B+B-.03,0,i*B+B+.03,L),d:t,w:'glue',s:1,glue:1,z0:1}));}
  o[3].ex=[-1.2,0,3];o[5].ex=[-.6,0,3];
  o.push(P({n:'楔子',en:'wedge',p:[[-1.6,4.6],[Lx(4.6),4.6],[Lx(9.4),9.4],[-1.6,9.4]],d:.9,w:'hard',s:2,ex:[0,-4,0],z0:1}));
  o.push(P({n:'楔子',en:'wedge',p:[[Lx(4.6),4.6],[0,4.6],[0,9.4],[Lx(9.4),9.4]],d:.9,w:'hard',s:2,ex:[0,4,0],z0:1}));
  [B,2*B].forEach(x=>{o.push(P({n:'鐵狗釘',en:'iron dog',p:dog(x,0,0),d:.14,w:'iron',s:3,ex:[0,-1.6,0],at:[0,0,.37],z0:1}));o.push(P({n:'鐵狗釘',en:'iron dog',p:dog(x,L,1),d:.14,w:'iron',s:3,ex:[0,1.6,0],at:[0,0,.37],z0:1}));});
  return o;}});

// ---------- 建構場景 ----------
function inkColor(){const c=getComputedStyle(document.body).color;return new T.Color(c);}
function buildGeo(pt){const sh=new T.Shape(pt.p.map(q=>new T.Vector2(q[0],q[1])));
 let g=new T.ExtrudeGeometry(sh,{depth:pt.d,bevelEnabled:false,curveSegments:8});
 if(!pt.z0)g.translate(0,0,-pt.d/2);
 if(pt.xf||pt.swap){const a=g.attributes.position;for(let i=0;i<a.count;i++){let v=[a.getX(i),a.getY(i),a.getZ(i)];if(pt.xf)v=pt.xf(...v);if(pt.swap)v=[v[2],v[1],v[0]];a.setXYZ(i,...v);}
  if(pt.swap){const arrs=[g.attributes.position,g.attributes.uv,g.attributes.normal];arrs.forEach(at=>{if(!at)return;const s=at.itemSize,A=at.array;for(let i=0;i<at.count;i+=3){for(let k=0;k<s;k++){const x=A[(i+1)*s+k];A[(i+1)*s+k]=A[(i+2)*s+k];A[(i+2)*s+k]=x;}}});}
  g.computeVertexNormals();}
 return g;}
function ringLines(pt,mat){ // 端面年輪
 const pts=pt.p,inside=(x,y)=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;};
 let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;pts.forEach(([x,y])=>{bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);by0=Math.min(by0,y);by1=Math.max(by1,y);});
 const[cx,cy]=pt.rings.c,dr=pt.rings.dr;let rmin=1e9,rmax=0;[[bx0,by0],[bx1,by0],[bx1,by1],[bx0,by1]].forEach(([x,y])=>{const r=Math.hypot(x-cx,y-cy);rmax=Math.max(rmax,r);});
 rmin=Math.max(0,Math.hypot(Math.max(bx0,Math.min(cx,bx1))-cx,Math.max(by0,Math.min(cy,by1))-cy));
 const v=[],z0=pt.z0?0:-pt.d/2,z1=z0+pt.d,e=.004;
 for(let r=Math.ceil(rmin/dr)*dr;r<rmax;r+=dr){const n=Math.max(24,Math.round(r*40));let prev=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);const ok=inside(x,y);if(ok&&prev){[z0-e,z1+e].forEach(z=>v.push(prev[0],prev[1],z,x,y,z));}prev=ok?[x,y]:null;}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));return new T.LineSegments(g,mat);}

function makeScene(def,mode,clip,ink){
 const root=new T.Group();if(def.grot)root.rotation.set(...def.grot.map(a=>a*D2R));
 const parts=def.parts(mode),objs=[];const tex=grain();
 const lineMat=new T.LineBasicMaterial({color:ink,clippingPlanes:[clip],transparent:true,opacity:.85});
 const ringMat=new T.LineBasicMaterial({color:ink,clippingPlanes:[clip],transparent:true,opacity:.28});
 parts.forEach((pt,idx)=>{const outer=new T.Group(),inner=new T.Group();outer.add(inner);root.add(outer);
  if(pt.at)inner.position.set(...pt.at);if(pt.r)inner.rotation.set(...pt.r.map(a=>a*D2R));
  const g=buildGeo(pt);const col=new T.Color(WOOD[pt.w]||WOOD.pine);
  const o={pt,outer,inner,g,mats:[],lines:[],idx};
  if(pt.ghost){const m=new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.05,depthWrite:false,clippingPlanes:[clip]});const me=new T.Mesh(g,m);inner.add(me);o.mats.push(m);
   const lm=new T.LineDashedMaterial({color:ink,dashSize:.18,gapSize:.12,transparent:true,opacity:.7,clippingPlanes:[clip]});const ls=new T.LineSegments(new T.EdgesGeometry(g,25),lm);ls.computeLineDistances();inner.add(ls);o.lines.push(lm);}
  else if(pt.glue){const m=new T.MeshLambertMaterial({color:col,transparent:true,opacity:.75,depthWrite:false,clippingPlanes:[clip],side:T.DoubleSide});inner.add(new T.Mesh(g,m));o.mats.push(m);}
  else{const side=new T.MeshLambertMaterial({color:col,map:pt.w==='iron'?null:tex,clippingPlanes:[clip]});const cap=new T.MeshLambertMaterial({color:col.clone().multiplyScalar(.86),clippingPlanes:[clip]});
   const me=new T.Mesh(g,[cap,side]);inner.add(me);o.mats.push(cap,side);
   const back=new T.Mesh(g,new T.MeshBasicMaterial({color:col.clone().multiplyScalar(.55),side:T.BackSide,clippingPlanes:[clip]}));inner.add(back);o.back=back;o.mats.push(back.material);
   const lm=lineMat.clone();const ls=new T.LineSegments(new T.EdgesGeometry(g,22),lm);inner.add(ls);o.lines.push(lm);o.edge=ls;
   if(pt.rings){const rl=ringLines(pt,ringMat.clone());inner.add(rl);o.lines.push(rl.material);o.ring=rl;}}
  if(def.deform){[o.g,o.edge&&o.edge.geometry,o.ring&&o.ring.geometry].forEach(gg=>{if(gg)gg.userData.p0=gg.attributes.position.array.slice();});}
  objs.push(o);});
 return {root,objs,N:def.steps.length};}

const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function pose(S,tt,amt,def,mode,showCut){
 const def2=def;let dfn=null;
 S.objs.forEach(o=>{const pt=o.pt,s=pt.s==null?0:pt.s;let f=s<0?0:1-ease(tt-s);if(pt.gs&&!pt.ex)f=0;
  const ex=pt.ex||[0,0,0];let w=[0,0,0];
  if(pt.wig&&s>=0){const u=Math.max(0,Math.min(1,tt-s));if(u>.45&&u<1){const k=(u-.45)/.55;const a=Math.sin(k*Math.PI*4)*(1-k);w=pt.wig.map(x=>x*a);}}
  o.outer.position.set(ex[0]*f+w[0],ex[1]*f+w[1],ex[2]*f+w[2]);
  let vis=1;
  if(pt.glue){const g=ease((tt-s)*3);vis=g;o.mats.forEach(m=>m.opacity=.75*g);o.outer.visible=g>.01;}
  if(pt.ghost){const g=1-ease(tt-s);o.mats.forEach(m=>m.opacity=.05*g);o.lines.forEach(m=>m.opacity=.7*g);o.outer.visible=g>.01;}
  if(o.back)o.back.visible=showCut;});
 if(def.deform){const a=amt*ease(tt-2);if(S._a!==a||S._m!==mode){S._a=a;S._m=mode;const fn=def.deform(mode);
  S.objs.forEach(o=>{[o.g,o.edge&&o.edge.geometry,o.ring&&o.ring.geometry].forEach(gg=>{if(!gg||!gg.userData.p0)return;const p0=gg.userData.p0,A=gg.attributes.position.array;for(let i=0;i<A.length;i+=3){const r=fn(p0[i],p0[i+1],p0[i+2],a);A[i]=r[0];A[i+1]=r[1];A[i+2]=r[2];}gg.attributes.position.needsUpdate=true;if(gg===o.g)gg.computeVertexNormals();gg.computeBoundingSphere();});});}}}

// ---------- 共用 renderer ----------
let RD=null,TH=null;
function renderer(){if(RD)return RD;RD=new T.WebGLRenderer({antialias:true,alpha:true});RD.setPixelRatio(Math.min(2,devicePixelRatio||1));RD.localClippingEnabled=true;RD.setClearColor(0,0);return RD;}
function thumbR(){if(TH)return TH;TH=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TH.setPixelRatio(1.5);TH.localClippingEnabled=true;TH.setClearColor(0,0);return TH;}
function lights(sc){sc.add(new T.HemisphereLight(0xffffff,0x8a7a66,.75));const d=new T.DirectionalLight(0xffffff,.7);d.position.set(4,7,5);sc.add(d);const d2=new T.DirectionalLight(0xffffff,.25);d2.position.set(-5,2,-3);sc.add(d2);}
function fit(S,cam,def,ctr){S.objs.forEach(o=>o.outer.position.set(0,0,0));S.root.updateMatrixWorld(true);const box=new T.Box3();S.objs.forEach(o=>{if(!o.pt.ghost)box.expandByObject(o.inner);});
 const c=box.getCenter(new T.Vector3()),r=box.getSize(new T.Vector3()).length()/2;const v=new T.Vector3(...def.view).normalize();
 const hf=cam.fov*D2R/2,hw=Math.atan(Math.tan(hf)*cam.aspect);const dist=r*.92/Math.sin(Math.min(hf,hw));cam.position.copy(c).addScaledVector(v,dist);cam.near=dist/50;cam.far=dist*20;cam.updateProjectionMatrix();cam.lookAt(c);if(ctr){ctr.target.copy(c);ctr.update();}
 return box;}

// ---------- 卡片 ----------
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function card(id){const d=LIB[id];if(!d)return'';const n=d.steps.length;
 return `<figure class="j3" data-j="${id}">
<div class="j3h"><span class="tag">3D</span><b class="zh">${esc(d.zh)}</b><i class="en" lang="en">${esc(d.en)}</i><span class="ref">${esc(d.figs)}</span></div>
<div class="stage"><img alt="${esc(d.zh)} 3D 模型" hidden><div class="ph">載入 3D…</div><button class="go">操作 3D</button>
<div class="cap"><span class="sn"></span><span class="zh"></span><span class="en" lang="en"></span></div></div>
<div class="ctl">
${d.modes?`<div class="seg mode">${d.modes.map((m,i)=>`<button data-m="${m[0]}" aria-pressed="${i===0}" title="${esc(m[2])}">${esc(m[1])}</button>`).join('')}</div>`:''}
<button class="play">▶ 組裝</button>
<label class="sl"><span>拆解</span><input class="ex" type="range" min="0" max="1" step=".01" value="0" aria-label="拆解程度"></label>
<label class="sl"><span><input class="cutOn" type="checkbox"> 剖切</span><input class="cut" type="range" min="0" max="1" step=".01" value=".5" aria-label="剖切位置" disabled></label>
${d.deform?`<label class="sl"><span>變形放大</span><input class="amt" type="range" min="0" max="1.6" step=".01" value="1" aria-label="變形放大"></label>`:''}
<button class="reset" title="視角重設">⟲ 視角</button>
</div>
<ol class="steps">${d.steps.map((s,i)=>`<li data-i="${i}"><span class="zh">${esc(s[0])}</span><span class="en" lang="en">${esc(s[1])}</span></li>`).join('')}</ol>
<p class="j3n">${esc(d.note)}</p>
</figure>`;}

let active=null;
function legendFor(S){}
function activate(fig){
 if(active&&active.fig===fig)return active;
 if(active)deactivate();
 const id=fig.dataset.j,def=LIB[id],stage=fig.querySelector('.stage');const rd=renderer();
 const ink=inkColor();const clip=new T.Plane(new T.Vector3(...def.cut),1e6);
 let mode=def.modes?def.modes[0][0]:null;const mb=fig.querySelector('.mode [aria-pressed=true]');if(mb)mode=mb.dataset.m;
 const sc=new T.Scene();lights(sc);let S=makeScene(def,mode,clip,ink);sc.add(S.root);
 const cam=new T.PerspectiveCamera(30,1,.1,1000);
 stage.appendChild(rd.domElement);stage.classList.add('on');fig.classList.add('on');
 const ctr=new T.OrbitControls(cam,rd.domElement);ctr.enableDamping=true;ctr.dampingFactor=.12;ctr.rotateSpeed=.8;
 const st={fig,def,S,sc,cam,ctr,clip,mode,tt:S.N,playing:false,amt:1,cutOn:false,cutV:.5,box:null};
 function size(){const w=stage.clientWidth,h=stage.clientHeight;rd.setSize(w,h,false);rd.domElement.style.width=w+'px';rd.domElement.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix();}
 size();st.box=fit(S,cam,def,ctr);
 st.ro=new ResizeObserver(()=>{size();});st.ro.observe(stage);
 const exI=fig.querySelector('.ex'),cutI=fig.querySelector('.cut'),cutOn=fig.querySelector('.cutOn'),amtI=fig.querySelector('.amt'),play=fig.querySelector('.play');
 function setCut(){const n=clip.normal;if(!st.cutOn){clip.constant=1e6;return;}
  // 世界座標下的 bbox 投影
  S.objs.forEach(o=>o.outer.position.set(0,0,0));S.root.updateMatrixWorld(true);const b=new T.Box3();S.objs.forEach(o=>{if(!o.pt.ghost)b.expandByObject(o.inner);});
  let smin=1e9,smax=-1e9;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const s=n.x*x+n.y*y+n.z*z;smin=Math.min(smin,s);smax=Math.max(smax,s);}
  clip.constant=-(smin+(st.cutV)*(smax-smin));}
 st.setCut=setCut;
 const steps=[...fig.querySelectorAll('.steps li')],cap=fig.querySelector('.cap');
 function caption(){const k=Math.min(S.N-1,Math.max(0,Math.floor(st.tt-1e-6)));const s=def.steps[k];cap.querySelector('.sn').textContent=`${k+1}/${S.N}`;cap.querySelector('.zh').textContent=s[0];cap.querySelector('.en').textContent=s[1];steps.forEach((li,i)=>li.classList.toggle('cur',i===k));}
 st.caption=caption;
 let last=performance.now();
 function loop(now){if(active!==st)return;const dt=Math.min(.05,(now-last)/1000);last=now;
  if(st.playing){st.tt+=dt/1.25;if(st.tt>=S.N){st.tt=S.N;st.playing=false;play.textContent='▶ 組裝';}exI.value=1-st.tt/S.N;caption();}
  pose(S,st.tt,st.amt,def,st.mode,st.cutOn);setCut();ctr.update();rd.render(sc,cam);st.raf=requestAnimationFrame(loop);}
 active=st;
 play.onclick=()=>{if(st.playing){st.playing=false;play.textContent='▶ 組裝';return;}if(st.tt>=S.N-1e-3)st.tt=0;st.playing=true;play.textContent='❚❚ 暫停';};
 exI.oninput=()=>{st.playing=false;play.textContent='▶ 組裝';st.tt=S.N*(1-+exI.value);caption();};
 cutOn.onchange=()=>{st.cutOn=cutOn.checked;cutI.disabled=!cutOn.checked;};
 cutI.oninput=()=>{st.cutV=+cutI.value;};
 if(amtI)amtI.oninput=()=>{st.amt=+amtI.value;S._a=null;};
 fig.querySelector('.reset').onclick=()=>{fit(S,cam,def,ctr);};
 fig.querySelectorAll('.mode button').forEach(b=>b.onclick=()=>{fig.querySelectorAll('.mode button').forEach(x=>x.setAttribute('aria-pressed',x===b));st.mode=b.dataset.m;sc.remove(S.root);disposeS(S);S=makeScene(def,st.mode,clip,ink);st.S=S;sc.add(S.root);S._a=null;if(!st.playing){st.tt=0;st.playing=true;play.textContent='❚❚ 暫停';}});
 caption();
 // 第一次打開：自動播放組裝
 st.tt=0;st.playing=true;play.textContent='❚❚ 暫停';
 st.raf=requestAnimationFrame(loop);
 return st;}
function disposeS(S){S.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});}
function deactivate(){const st=active;if(!st)return;active=null;cancelAnimationFrame(st.raf);st.ro.disconnect();
 try{pose(st.S,st.tt,st.amt,st.def,st.mode,st.cutOn);st.setCut();RD.render(st.sc,st.cam);const img=st.fig.querySelector('.stage img');img.src=RD.domElement.toDataURL('image/png');img.hidden=false;}catch(e){}
 st.ctr.dispose();disposeS(st.S);const st2=st.fig.querySelector('.stage');st2.classList.remove('on');st.fig.classList.remove('on');if(RD.domElement.parentNode)RD.domElement.remove();}

// 縮圖：用第二個小 renderer，進入畫面才算
const queue=[];let busy=false;
function thumb(fig){const id=fig.dataset.j,def=LIB[id];const img=fig.querySelector('.stage img'),ph=fig.querySelector('.ph');
 const w=Math.max(280,fig.querySelector('.stage').clientWidth),h=Math.round(w*.58);const rd=thumbR();rd.setSize(w,h,false);
 const ink=inkColor(),clip=new T.Plane(new T.Vector3(0,0,-1),1e6),sc=new T.Scene();lights(sc);const mode=def.modes?def.modes[0][0]:null;const S=makeScene(def,mode,clip,ink);sc.add(S.root);
 const cam=new T.PerspectiveCamera(30,w/h,.1,1000);fit(S,cam,def,null);pose(S,S.N-.35,1,def,mode,false);rd.render(sc,cam);img.src=rd.domElement.toDataURL('image/png');img.hidden=false;if(ph)ph.remove();disposeS(S);}
function pump(){if(busy)return;const f=queue.shift();if(!f)return;busy=true;requestAnimationFrame(()=>{try{thumb(f);}catch(e){console.warn(e);}busy=false;pump();});}
let io=null;
function mount(root){
 if(active&&!document.body.contains(active.fig)){const st=active;active=null;cancelAnimationFrame(st.raf);st.ro.disconnect();st.ctr.dispose();disposeS(st.S);}
 if(io)io.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);queue.push(e.target);pump();}}),{rootMargin:'300px'});
 root.querySelectorAll('figure.j3').forEach(fig=>{io.observe(fig);
  const on=()=>activate(fig);fig.querySelector('.go').onclick=on;
  fig.querySelectorAll('.ctl button,.ctl input').forEach(el=>el.addEventListener('pointerdown',()=>{if(!active||active.fig!==fig){const st=activate(fig);if(el.classList.contains('play')){st.playing=false;}}},{capture:true}));
  const done=document.createElement('button');done.className='done';done.textContent='完成';done.onclick=e=>{e.stopPropagation();deactivate();};fig.querySelector('.stage').appendChild(done);});}
window.J3D={card,mount,LIB,count:()=>Object.keys(LIB).length,_make:makeScene,_pose:pose,_fit:fit};
})();
