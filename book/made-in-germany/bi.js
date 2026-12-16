(()=>{
const css=`
.bi{display:flex;flex-direction:column;margin:0 0 1.15em}
.bi>*{margin:0!important}
.bi>.en{font-family:"Noto Serif","Georgia","Times New Roman",serif;text-align:left;hyphens:auto;-webkit-hyphens:auto;letter-spacing:.005em}
.bi.hd{margin:2em 0 .7em}.bi.ttl{margin:4px 0 6px}.bi.ttl>.sec{font-size:.5em;margin-top:.3em!important;letter-spacing:.04em}
.bi.hd>h3,.bi.hd>h4{margin:0!important}
.bi>.sec{font-size:.8em;line-height:1.75;color:var(--mute);margin-top:.4em!important}
.bi.hd>.sec{font-size:.72em;font-weight:400;letter-spacing:.04em;border-top:0!important;padding-top:0!important;margin-top:.25em!important}
html[data-bi=en] .bi{flex-direction:column-reverse}
html[data-bi=en] .bi.hd>h3.en{border-top:1px solid var(--line);padding-top:.9em}
html[data-bi=en] .bi.hd>h3.zh{border-top:0;padding-top:0}
html[data-bi=en] .bi>.sec{margin-top:0!important;margin-bottom:.4em!important}
html[data-bi=en] .bi.hd>.sec{margin-bottom:.25em!important}
html[data-bi=zh1] .bi>.en,html[data-bi=en1] .bi>.zh{display:none}
html[data-bi=zh1] .bi>.sec,html[data-bi=en1] .bi>.sec{font-size:1em;color:inherit;margin-top:0!important}
html[data-bi=en1] .bi.hd>h3.en,html[data-bi=en1] .bi.hd>h4.en{font-size:inherit;font-weight:500;letter-spacing:.02em;border-top:1px solid var(--line)!important;padding-top:.9em!important}
li>.bi{margin:0}
.read h2.en{font-family:"Noto Serif",Georgia,serif;letter-spacing:.02em}
html:not([data-bi=zh1]) .read .orig.dup{display:none}
.read .bi>aside.n{padding:12px 16px}
.speaking .en span.w{transition:color .12s}.speaking .en span.w-done{color:var(--ink)}.speaking .en span.w-on{color:light-dark(#a8482a,#e08a64);box-shadow:inset 0 -2px 0 currentColor}.speaking .en:has(span.w-on) span.w:not(.w-on):not(.w-done){color:var(--mute)}
.speaking{background:light-dark(#e6e1d6,#24231f);box-shadow:0 0 0 6px light-dark(#e6e1d6,#24231f);border-radius:2px}
.bi.tap{cursor:pointer}
#bibar{position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:7;display:flex;flex-wrap:wrap;align-items:center;gap:6px;max-width:calc(100vw - 20px);padding:6px;background:var(--bg);border:1px solid var(--line);box-shadow:0 6px 24px rgb(0 0 0/.08);font:400 12px var(--mono,ui-monospace);letter-spacing:.06em}
#bibar[hidden]{display:none}
#bibar .seg{display:flex;border:1px solid var(--line)}
#bibar button,#bibar select{font:inherit;letter-spacing:inherit;color:var(--mute);background:none;border:0;min-height:34px;padding:0 10px;cursor:pointer}
#bibar .seg button+button{border-left:1px solid var(--line)}
#bibar button[aria-pressed=true]{color:var(--bg);background:var(--ink)}
#bibar button:hover{color:var(--ink)}#bibar button[aria-pressed=true]:hover{color:var(--bg)}
#bibar .tts{display:flex;align-items:center;border:1px solid var(--line)}
#bibar .tts>*+*{border-left:1px solid var(--line)}
#bibar select{appearance:none;-webkit-appearance:none;padding:0 8px}
#bibar .play{color:var(--ink);min-width:72px}
body{padding-bottom:84px}
@media(max-width:560px){#bibar{font-size:11px;gap:4px}#bibar button,#bibar select{padding:0 7px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.documentElement;
let mode='zh';try{mode=localStorage.getItem('mig-bi')||'zh'}catch(e){}
root.dataset.bi=mode;
const bar=document.createElement('div');bar.id='bibar';bar.hidden=true;bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','語言與朗讀');
const M=[['zh','中主英輔','中文大、英文小'],['en','EN 主','English large, Chinese small'],['zh1','只看中文','只顯示中文'],['en1','EN only','English only']];
bar.innerHTML=`<div class="seg">${M.map(([k,l,t])=>`<button data-m="${k}" title="${t}" aria-pressed="${k===mode}">${l}</button>`).join('')}</div>
<div class="tts"><button class="play" aria-label="朗讀">▶ 朗讀</button><button class="stop" aria-label="停止" hidden>■</button><select class="who" aria-label="朗讀語言"><option value="main">讀主語言</option><option value="zh">讀中文</option><option value="en">讀英文</option><option value="both">中英都讀</option></select><select class="rate" aria-label="語速"><option value="0.8">慢</option><option value="1" selected>中</option><option value="1.2">快</option></select></div>`;
document.body.appendChild(bar);
const segBtns=[...bar.querySelectorAll('[data-m]')];
segBtns.forEach(b=>b.onclick=()=>{mode=b.dataset.m;root.dataset.bi=mode;segBtns.forEach(x=>x.setAttribute('aria-pressed',x===b));try{localStorage.setItem('mig-bi',mode)}catch(e){}if(playing)restartAt(cur);});
const play=bar.querySelector('.play'),stopB=bar.querySelector('.stop'),who=bar.querySelector('.who'),rate=bar.querySelector('.rate');
const SS=window.speechSynthesis;if(!SS){bar.querySelector('.tts').hidden=true;}
try{who.value=localStorage.getItem('mig-who')||'main';rate.value=localStorage.getItem('mig-rate')||'1'}catch(e){}
who.onchange=()=>{try{localStorage.setItem('mig-who',who.value)}catch(e){}if(playing)restartAt(cur)};
rate.onchange=()=>{try{localStorage.setItem('mig-rate',rate.value)}catch(e){}if(playing)restartAt(cur)};
let units=[];
function pair(el,en,list,cls){
 if(el.tagName==='LI'){const z=document.createElement('span'),e=document.createElement('span');z.className='zh';e.className='en';e.lang='en';z.innerHTML=el.innerHTML;e.innerHTML=en;const w=document.createElement('div');w.className='bi';w.append(z,e);el.innerHTML='';el.append(w);list.push(w);return;}
 const t=document.createElement(el.tagName);t.className=(el.className?el.className+' ':'')+'en';t.lang='en';t.innerHTML=en;
 el.classList.add('zh');const w=document.createElement('div');w.className='bi'+(cls?' '+cls:'');el.before(w);w.append(el,t);list.push(w);
}
function BI(v,R){
 stop();units=[];
 const A=R.querySelector('.read');if(!A){bar.hidden=true;return;}
 bar.hidden=false;
 const key=v==='preface'?'front':v,E=(window.BIEN||{})[key];
 const h2=A.querySelector(':scope>h2'),orig=A.querySelector(':scope>.orig');
 if(h2&&orig){orig.classList.add('dup');pair(h2,orig.textContent.trim(),[],'ttl');}
 if(!E)return;
 const bl=[...A.querySelectorAll(':scope>h3,:scope>h4,:scope>p:not(.no):not(.orig),:scope>aside.n,:scope>ol>li')];
 if(bl.length!==E.length){console.warn('bilingual mismatch',key,bl.length,E.length);return;}
 bl.forEach((el,i)=>pair(el,E[i],units,/^H[34]$/.test(el.tagName)?'hd':''));
 units.forEach((w,i)=>w.addEventListener('click',e=>{if(e.target.closest('a'))return;if(playing||paused)restartAt(i);}));
 sec();
}
function sec(){units.forEach(w=>{const z=w.querySelector(':scope>.zh'),e=w.querySelector(':scope>.en');if(!z||!e)return;const enMain=mode==='en'||mode==='en1';z.classList.toggle('sec',enMain);e.classList.toggle('sec',!enMain);w.classList.toggle('tap',playing||paused);});
 const h=document.querySelector('.read .bi.hd'); }
const _set=root.dataset;new MutationObserver(sec).observe(root,{attributes:true,attributeFilter:['data-bi']});
// headings pair for h2 also need sec classes
function secAll(){document.querySelectorAll('.read .bi').forEach(w=>{const z=w.querySelector(':scope>.zh'),e=w.querySelector(':scope>.en');if(!z||!e)return;const enMain=mode==='en'||mode==='en1';z.classList.toggle('sec',enMain);e.classList.toggle('sec',!enMain);});}
new MutationObserver(secAll).observe(root,{attributes:true,attributeFilter:['data-bi']});
// ---- speech ----
let voices=[];function lv(){voices=SS?SS.getVoices():[]}lv();if(SS)SS.onvoiceschanged=lv;
function pick(lang){const pref=lang==='zh'?['zh-TW','zh_TW','zh-HK','cmn','zh']:['en-GB','en_GB','en-US','en'];
 for(const p of pref){const v=voices.find(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith(p.replace('_','-').toLowerCase()));if(v)return v;}return null;}
function chunks(t,lang){t=t.replace(/\s+/g,' ').trim();if(!t)return[];
 const parts=lang==='zh'?t.match(/[^。！？；]+[。！？；」』）]*|.+$/g):t.match(/[^.!?;]+[.!?;"'’”)]*\s*|.+$/g);
 const out=[];let b='';for(const p of parts||[t]){if((b+p).length>180&&b){out.push(b);b=p}else b+=p}if(b.trim())out.push(b);return out;}
let playing=false,paused=false,cur=0,queue=[],gen=0;
function langsFor(){const w=who.value;if(w==='both')return mode==='en'||mode==='en1'?['en','zh']:['zh','en'];if(w==='main')return[mode==='en'||mode==='en1'?'en':'zh'];return[w];}
function textOf(w,l){const el=w.querySelector(':scope>.'+l);if(!el)return'';const c=el.cloneNode(true);c.querySelectorAll('b').forEach(b=>{if(b.parentElement&&b.parentElement.matches('aside'))b.append(l==='zh'?'。':'. ')});return c.textContent;}
function wrapWords(el){if(el.dataset.ww)return;el.dataset.ww=1;const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ns=[];while(tw.nextNode())ns.push(tw.currentNode);
 for(const n of ns){const parts=n.data.split(/(\S+)/);if(parts.length<2)continue;const f=document.createDocumentFragment();parts.forEach((x,j)=>{if(!x)return;if(j%2){const sp=document.createElement('span');sp.className='w';sp.textContent=x;f.append(sp)}else f.append(x)});n.replaceWith(f);}}
function enChunks(el){wrapWords(el);const ws=[...el.querySelectorAll('span.w')];const out=[];let t='',m=[];
 ws.forEach((sp,j)=>{const x=sp.textContent;if(t)t+=' ';m.push([t.length,sp]);t+=x;const end=/[.!?;:]["'’”)]*$/.test(x)||j===ws.length-1;
  if(end&&(t.length>120||j===ws.length-1)){out.push({t,m});t='';m=[]}else if(t.length>200){out.push({t,m});t='';m=[]}});if(t)out.push({t,m});return out;}
let wOn=null,wTimer=null;
function clrW(all=1){clearInterval(wTimer);wTimer=null;if(wOn)wOn.classList.remove('w-on');wOn=null;if(all)document.querySelectorAll('.read span.w-done').forEach(x=>x.classList.remove('w-done'));}
function setW(m,ci){let k=0;for(let j=0;j<m.length;j++){if(m[j][0]<=ci)k=j;else break}const sp=m[k][1];if(sp===wOn)return;if(wOn)wOn.classList.remove('w-on');for(let j=0;j<k;j++)m[j][1].classList.add('w-done');sp.classList.add('w-on');wOn=sp;}
function track(u,m){let got=false,t0=0,pa=0;const tick=()=>{if(got){clearInterval(wTimer);return}setW(m,(performance.now()-t0)/1000*14*(+rate.value||1))};
 u.onboundary=e=>{if(e.name&&e.name!=='word')return;got=true;clearInterval(wTimer);setW(m,e.charIndex)};
 u.onstart=()=>{t0=performance.now();setW(m,0);clearInterval(wTimer);wTimer=setInterval(tick,120)};
 u.onpause=()=>{pa=performance.now();clearInterval(wTimer)};
 u.onresume=()=>{t0+=performance.now()-pa;if(!got){clearInterval(wTimer);wTimer=setInterval(tick,120)}};}
function speakUnit(i,g){
 if(g!==gen)return;
 if(i>=units.length){stop();return;}
 cur=i;clrW();units.forEach(u=>u.classList.remove('speaking'));const w=units[i];w.classList.add('speaking');
 const r=w.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)w.scrollIntoView({block:'center',behavior:'smooth'});
 const q=[];for(const l of langsFor()){if(l==='en'){const el=w.querySelector(':scope>.en');if(el){for(const c of enChunks(el))q.push([c.t,l,c.m]);continue;}}for(const c of chunks(textOf(w,l),l))q.push([c,l]);}
 if(!q.length){speakUnit(i+1,g);return;}
 let k=0;const next=()=>{if(g!==gen)return;if(k>=q.length){speakUnit(i+1,g);return;}const[c,l]=q[k++];const u=new SpeechSynthesisUtterance(c);u.lang=l==='zh'?'zh-TW':'en-GB';const v=pick(l);if(v)u.voice=v;u.rate=+rate.value;const m=q[k-1][2];if(m)track(u,m);u.onend=()=>{clrW(0);next()};u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')next();};SS.speak(u);};next();
}
function firstVisible(){for(let i=0;i<units.length;i++){const r=units[i].getBoundingClientRect();if(r.bottom>80)return i;}return 0;}
function restartAt(i){gen++;clrW();SS.cancel();playing=true;paused=false;ui();const g=gen;setTimeout(()=>speakUnit(i,g),60);}
function stop(){gen++;clrW();if(SS)SS.cancel();playing=false;paused=false;units.forEach(u=>u.classList.remove('speaking'));ui();}
function ui(){play.textContent=playing&&!paused?'❚❚ 暫停':paused?'▶ 繼續':'▶ 朗讀';stopB.hidden=!(playing||paused);units.forEach(w=>w.classList.toggle('tap',playing||paused));}
play.onclick=()=>{if(!SS)return;if(playing&&!paused){SS.pause();paused=true;ui();return;}if(paused){SS.resume();paused=false;ui();return;}if(!units.length)return;restartAt(firstVisible());};
stopB.onclick=stop;
addEventListener('hashchange',stop);addEventListener('pagehide',stop);
window.BI=(v,R)=>{BI(v,R);secAll();};
})();
