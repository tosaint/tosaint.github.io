(()=>{
const root=document.documentElement,B=window.BOOK||{};
const META=[['pre','序','Preface','序','作者序與出版者說明'],['ch1','一','The Electricity of Friction','摩擦生電','琥珀、萊頓瓶與富蘭克林的風箏'],['ch2','二','The Electricity of Chemistry','化學生電','青蛙腿、伏打電堆與各種電池'],['ch3','三','The Electricity of Heat','熱生電','熱電偶、熱電堆與通電致冷'],['ch4','四','The Electricity of Magnetism','磁生電','奧斯特、安培、法拉第，發電機與電動機'],['ch5','五','Electrolysis','電解','電流分解化合物、電鍍'],['ch6','六','The Telegraph and Telephone','電報與電話','摩斯碼、海底電纜、貝爾電話'],['ch7','七','Electric Light and Heat','電燈與電熱','弧光燈、愛迪生白熾燈'],['ch8','八','Electric Power','電力','發電廠與動力傳輸'],['ch9','九','Minor Uses of Electricity','電的其他用途','電鈴、電鐘、X 光與醫療'],['ch10','十','The Wireless Telegraph','無線電報','赫茲電波、馬可尼'],['ch11','十一','Electro-chemistry and Electro-metallurgy','電化學與電冶金','電爐、鋁與碳化鈣'],['ch12','十二','Electric Railways','電氣鐵路','電車、幹線電氣化，附計量單位']];
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const LABT={friction:['摩擦起電','擦一擦，再靠近通草球'],cell:['伏打電池','換金屬、串聯與並聯'],thermo:['熱電偶','加熱接點，看指針偏轉'],field:['磁力線','拖動兩塊磁鐵，看鐵屑怎麼排'],oersted:['奧斯特實驗','電流讓磁針轉向'],emag:['電磁鐵','線圈＋鐵芯，通電才有磁'],induct:['法拉第電磁感應','把磁鐵推進線圈'],dynamo:['發電機','交流與直流'],ohm:['歐姆定律','水壩比喻與電路對照'],plate:['電鍍','法拉第定律：電量決定鍍多少'],telegraph:['電報電路','以大地當回路'],cable:['海底電纜','訊號被拖慢、抹平'],phone:['電話','貝爾式與碳粒送話器'],glow:['燈絲的溫度','越熱越亮，但會熔化'],lamps:['串聯與並聯','點一盞燈讓它燒斷'],power:['高壓輸電','電壓越高，損耗越少'],hydro:['水力發電','流量 × 落差 ＝ 功率'],bell:['顫動電鈴','接點一開一合，錘子連續敲'],xray:['X 光螢光屏','拖動屏幕，看穿手和錢包'],wireless:['無線電報','火花發報、調諧、粉末檢波器'],eaf:['電弧爐煉鋼','裝料、熔化、去雜質、出鋼'],alu:['電解煉鋁','電流 × 時間 ＝ 多少鋁'],traction:['蒸汽與電聯車','加速度、站距與班距']};
const has=k=>!!B[k];const doneN=META.filter(m=>m[0]!=='pre'&&has(m[0])).length;
// nav, toc, progress
document.getElementById('nav').innerHTML='<a href="#home" data-k="home">封面</a>'+META.map(m=>`<a href="#${m[0]}" data-k="${m[0]}"${has(m[0])?'':' class="off" aria-disabled="true" tabindex="-1"'}>${m[1]}</a>`).join('');
document.getElementById('toc').innerHTML=META.map(m=>{const inner=`<span class="k">${m[1]}</span><b>${m[3]}${has(m[0])?'':'<span class="tag">翻譯中</span>'}</b><small>${m[4]}</small>`;return has(m[0])?`<li><a href="#${m[0]}">${inner}</a></li>`:`<li class="off"><div>${inner}</div></li>`}).join('');
document.getElementById('prog').textContent=`已完成 ${doneN} / 12 章`;
// render
const views=document.getElementById('views'),rendered={};
function render(k){if(rendered[k])return rendered[k];const m=META.find(x=>x[0]===k),d=B[k];const a=document.createElement('section');a.className='view';a.id='v-'+k;a.hidden=true;
 const h=[];let lab=0;const no=k==='pre'?'PREFACE · 序':`CHAPTER ${ROMAN[+k.slice(2)]} · 第${m[1]}章`;
 h.push(`<article class="read"><p class="no">${no}</p>`);
 for(const it of d.items){
  if(it.t==='h2')h.push(`<div class="bi ttl"><h2 class="zh">${it.zh}</h2><h2 class="en" lang="en">${it.en}</h2></div><p class="pre">原書插圖未收入電子版。文中圖號照原書保留，相關段落旁改放可以動手玩的實驗。</p>`);
  else if(it.t==='h')h.push(`<div class="bi hd"><h3 class="zh">${it.zh}</h3><h3 class="en" lang="en">${it.en}</h3></div>`);
  else if(it.t==='p')h.push(`<div class="bi"><p class="zh">${it.zh}</p><p class="en" lang="en">${it.en}</p></div>`);
  else if(it.t==='note')h.push(`<aside class="n"><b>編按</b>${it.zh}</aside>`);
  else if(it.t==='table'&&it.d){const t=it.d;h.push(`<table class="ser"><thead><tr><th colspan="2">${t.cols[0]}</th></tr></thead><tbody><tr class="end"><td colspan="2">${t.head}</td></tr>${t.rows.map(r=>`<tr><td>${r[0]}<span class="e">${r[1]}</span></td></tr>`).join('')}<tr class="end"><td>${t.foot}</td></tr></tbody></table>`)}
  else if(it.t==='table'){const P=[['鐵','Iron'],['鎳','Nickel'],['鈷','Cobalt'],['鋁','Aluminium'],['錳','Manganese'],['鉻','Chromium'],['鈰','Cerium'],['鈦','Titanium'],['鉑','Platinum'],['上述金屬的許多礦石和鹽類','Many ores and salts of the above metals'],['氧','Oxygen']],D=[['鉍','Bismuth'],['磷','Phosphorus'],['銻','Antimony'],['鋅','Zinc'],['汞','Mercury'],['鉛','Lead'],['銀','Silver'],['銅','Copper'],['水','Water'],['酒精','Alcohol'],['碲','Tellurium'],['硒','Selenium'],['硫','Sulphur'],['鉈','Thallium'],['氫','Hydrogen'],['空氣','Air']];
   h.push(`<table class="mag"><thead><tr><th>順磁性 PARAMAGNETIC</th><th>反磁性 DIAMAGNETIC</th></tr></thead><tbody>${D.map((x,i)=>`<tr><td>${P[i]?P[i][0]+'<span class="e">'+P[i][1]+'</span>':''}</td><td>${x[0]}<span class="e">${x[1]}</span></td></tr>`).join('')}</tbody></table>`)}
  else if(it.t==='lab'){lab++;const L=LABT[it.id]||[it.id,''];h.push(`<section class="lab" data-lab="${it.id}"><header><b>${L[0]}</b><span>LAB ${lab} · ${L[1]}</span></header></section>`)}
 }
 h.push('</article>');if(d.extras)h.push(d.extras);
 const av=META.filter(x=>has(x[0])),i=av.findIndex(x=>x[0]===k),pv=av[i-1],nx=av[i+1];
 const lbl=x=>x[0]==='pre'?'序':`第${x[1]}章 ${x[3]}`;
 h.push(`<div class="pn">${pv?`<a href="#${pv[0]}"><small>上一篇</small>${lbl(pv)}</a>`:''}${nx?`<a class="nx" href="#${nx[0]}"><small>下一篇</small>${lbl(nx)}</a>`:`<a class="nx" href="#home"><small>回到</small>封面與目錄</a>`}</div>`);
 a.innerHTML=h.join('');views.appendChild(a);
 a.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.copy);const t=el.textContent.replace(b.textContent,'');if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{b.textContent='已複製';setTimeout(()=>b.textContent='複製',1500)}).catch(()=>{})});
 a.querySelectorAll('.bi').forEach(w=>w.addEventListener('click',e=>{if(e.target.closest('a'))return;if(playing||paused)restartAt(units.indexOf(w))}));
 rendered[k]=a;return a}
const home=document.getElementById('v-home');let cur='home';
function route(){let k=location.hash.slice(1)||'home';if(k!=='home'&&!has(k))k='home';stop();
 home.hidden=k!=='home';Object.values(rendered).forEach(v=>v.hidden=true);
 if(k!=='home'){const a=render(k);a.hidden=false;window.LABS&&LABS.mount(a);window.LABS&&LABS.resize();window.initMorse&&initMorse();units=[...a.querySelectorAll('.read .bi')];bb.hidden=false}else{units=[];bb.hidden=true}
 if(cur!==k)window.scrollTo(0,0);cur=k;sec();
 document.querySelectorAll('#nav a').forEach(x=>x.toggleAttribute('aria-current',x.dataset.k===k));
 const cn=document.querySelector('#nav a[aria-current]');if(cn)cn.scrollIntoView({block:'nearest',inline:'center'});}
// font size / progress
let fs=18;try{fs=+localStorage.getItem('soe-fs')||18}catch(e){}
const setFs=()=>{root.style.setProperty('--fs',fs+'px');try{localStorage.setItem('soe-fs',fs)}catch(e){}};setFs();
document.getElementById('sm').onclick=()=>{fs=Math.max(14,fs-1);setFs()};document.getElementById('lg').onclick=()=>{fs=Math.min(26,fs+1);setFs()};
const bar=document.getElementById('bar');addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
// bilingual + speech
let mode='zh';try{mode=localStorage.getItem('soe-bi')||'zh'}catch(e){}
root.dataset.bi=mode;let units=[];
function sec(){const enMain=mode==='en'||mode==='en1';document.querySelectorAll('.read .bi').forEach(w=>{w.querySelector('.zh').classList.toggle('sec2',enMain);w.querySelector('.en').classList.toggle('sec2',!enMain);w.classList.toggle('tap',playing||paused)})}
const bb=document.createElement('div');bb.id='bibar';bb.setAttribute('role','toolbar');bb.setAttribute('aria-label','語言與朗讀');bb.hidden=true;
const M=[['zh','中主英輔'],['en','EN 主'],['zh1','只看中文'],['en1','EN only']];
bb.innerHTML=`<div class="seg">${M.map(([k,l])=>`<button data-m="${k}" aria-pressed="${k===mode}">${l}</button>`).join('')}</div><div class="tts"><button class="play">▶ 朗讀</button><button class="stop" hidden aria-label="停止">■</button><select class="who" aria-label="朗讀語言"><option value="main">讀主語言</option><option value="zh">讀中文</option><option value="en">讀英文</option><option value="both">中英都讀</option></select><select class="rate" aria-label="語速"><option value="0.8">慢</option><option value="1" selected>中</option><option value="1.2">快</option></select></div>`;
document.body.appendChild(bb);const style=document.createElement('style');style.textContent='#bibar[hidden]{display:none}';document.head.appendChild(style);
const segB=[...bb.querySelectorAll('[data-m]')];
segB.forEach(b=>b.onclick=()=>{mode=b.dataset.m;root.dataset.bi=mode;segB.forEach(x=>x.setAttribute('aria-pressed',x===b));try{localStorage.setItem('soe-bi',mode)}catch(e){}sec();if(playing)restartAt(cur2)});
const play=bb.querySelector('.play'),stopB=bb.querySelector('.stop'),who=bb.querySelector('.who'),rate=bb.querySelector('.rate');
const SS=window.speechSynthesis;if(!SS)bb.querySelector('.tts').hidden=true;
let voices=[];const lv=()=>{voices=SS?SS.getVoices():[]};lv();if(SS)SS.onvoiceschanged=lv;
function pick(l){const pref=l==='zh'?['zh-tw','zh-hk','cmn','zh']:['en-us','en-gb','en'];for(const p of pref){const v=voices.find(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith(p));if(v)return v}return null}
function chunks(t,l){t=t.replace(/\s+/g,' ').trim();if(!t)return[];const parts=l==='zh'?t.match(/[^。！？；]+[。！？；」』）]*|.+$/g):t.match(/[^.!?;]+[.!?;"'’”)]*\s*|.+$/g);const out=[];let b='';for(const p of parts||[t]){if((b+p).length>180&&b){out.push(b);b=p}else b+=p}if(b.trim())out.push(b);return out}
let playing=false,paused=false,cur2=0,gen=0;
function langs(){const w=who.value,en=mode==='en'||mode==='en1';if(w==='both')return en?['en','zh']:['zh','en'];if(w==='main')return[en?'en':'zh'];return[w]}
function speakUnit(i,g){if(g!==gen)return;if(i>=units.length){stop();return}cur2=i;units.forEach(u=>u.classList.remove('speaking'));const w=units[i];w.classList.add('speaking');
 const r=w.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)w.scrollIntoView({block:'center',behavior:'smooth'});
 const q=[];for(const l of langs())for(const c of chunks(w.querySelector('.'+l).textContent,l))q.push([c,l]);
 let k=0;const next=()=>{if(g!==gen)return;if(k>=q.length){speakUnit(i+1,g);return}const[c,l]=q[k++];const u=new SpeechSynthesisUtterance(c);u.lang=l==='zh'?'zh-TW':'en-US';const v=pick(l);if(v)u.voice=v;u.rate=+rate.value;u.onend=next;u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')next()};SS.speak(u)};next();}
function firstVisible(){for(let i=0;i<units.length;i++){if(units[i].getBoundingClientRect().bottom>80)return i}return 0}
function restartAt(i){if(i<0)return;gen++;SS.cancel();playing=true;paused=false;ui();const g=gen;setTimeout(()=>speakUnit(i,g),60)}
function stop(){gen++;if(SS)SS.cancel();playing=false;paused=false;units.forEach(u=>u.classList.remove('speaking'));ui()}
function ui(){play.textContent=playing&&!paused?'❚❚ 暫停':paused?'▶ 繼續':'▶ 朗讀';stopB.hidden=!(playing||paused);sec()}
play.onclick=()=>{if(!SS)return;if(playing&&!paused){SS.pause();paused=true;ui();return}if(paused){SS.resume();paused=false;ui();return}if(units.length)restartAt(firstVisible())};
stopB.onclick=stop;who.onchange=rate.onchange=()=>{if(playing)restartAt(cur2)};
addEventListener('pagehide',stop);addEventListener('hashchange',route);
route();
})();
