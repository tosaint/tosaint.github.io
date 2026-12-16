(()=>{
const css=`
.qz{max-width:44em;margin:8px auto 40px;padding:0 max(5vw,16px);font-size:var(--fs)}
.qz-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-top:1px solid var(--ink);padding-top:14px;margin-bottom:14px}
.qz-h h2{margin:0;font-weight:300;letter-spacing:.06em;font-size:1.5em}
.qz-h span{font:400 11px var(--mono,monospace);letter-spacing:.14em;color:var(--mute)}
.qz-tabs{display:flex;border:1px solid var(--line);margin-bottom:16px}
.qz-tabs button{flex:1}
.qz button{font:400 13px var(--mono,monospace);letter-spacing:.08em;color:var(--mute);background:none;border:0;min-height:44px;padding:0 14px;cursor:pointer}
.qz-tabs button+button{border-left:1px solid var(--line)}
.qz-tabs button[aria-selected=true]{background:var(--ink);color:var(--bg)}
.qz .box{border:1px solid var(--line);padding:clamp(14px,3vw,24px)}
.qz .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.qz .btn{border:1px solid var(--line);color:var(--ink)}
.qz .btn:hover{border-color:var(--ink)}
.qz .btn.pri{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.qz .btn[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 -2px 0 var(--ink)}
.qz .muted{color:var(--mute);font-size:.85em}
.qz .hud{display:flex;justify-content:space-between;font:500 13px var(--mono,monospace);letter-spacing:.08em;margin-bottom:8px}
.qz .tbar{height:4px;background:var(--line);margin-bottom:18px;overflow:hidden}
.qz .tbar i{display:block;height:100%;background:var(--ink);transition:width .1s linear}
.qz .prompt{text-align:center;font-size:2em;line-height:1.3;margin:.4em 0 .2em;font-family:"Noto Serif",Georgia,serif;min-height:1.3em}
.qz .prompt.zhp{font-family:inherit;letter-spacing:.08em}
.qz .sub{text-align:center;color:var(--mute);font-size:.8em;min-height:1.4em;margin-bottom:14px}
.qz .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.qz .opts button{border:1px solid var(--line);color:var(--ink);font:400 1em/1.35 inherit;letter-spacing:.02em;padding:10px;min-height:56px;text-align:left}
.qz .opts button kbd{font:400 11px var(--mono,monospace);color:var(--mute);margin-right:8px}
.qz .opts button.ok{background:light-dark(#dfe8d8,#243021);border-color:light-dark(#7c9a6c,#6c8a5c)}
.qz .opts button.no{background:light-dark(#f0dcd6,#3a2420);border-color:light-dark(#b07a6c,#9a6a5c)}
.qz .combo{display:inline-block;transition:transform .15s}
.qz .combo.pop{transform:scale(1.35)}
.qz .big{font:300 3em/1 var(--mono,monospace);text-align:center;margin:.2em 0}
.qz ul.miss{list-style:none;padding:0;margin:12px 0 0}
.qz ul.miss li{border-top:1px solid var(--line);padding:10px 0}
.qz ul.miss b{font-family:"Noto Serif",Georgia,serif;font-size:1.1em}
.qz mark{background:none;box-shadow:inset 0 -.38em 0 light-dark(#e2ddd2,#2c2b28);color:inherit}
.qz .lk{color:var(--mute);font-size:.85em;cursor:pointer;text-decoration:underline;text-underline-offset:3px;background:none;border:0;padding:0;min-height:0;font-family:inherit;letter-spacing:0}
.qz .q{border-top:1px solid var(--line);padding:16px 0}
.qz .q:first-child{border-top:0;padding-top:0}
.qz .q p{margin:0 0 .3em}
.qz .q .qe{color:var(--mute);font-size:.82em;font-family:"Noto Serif",Georgia,serif}
.qz .q label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid transparent;cursor:pointer;line-height:1.5}
.qz .q label:hover{border-color:var(--line)}
.qz .q label input{margin-top:.35em;accent-color:var(--ink)}
.qz .q label small{display:block;color:var(--mute);font-family:"Noto Serif",Georgia,serif}
.qz .q label.ok{background:light-dark(#dfe8d8,#243021)}
.qz .q label.no{background:light-dark(#f0dcd6,#3a2420)}
.qz .why{background:var(--note);border-left:1px solid var(--mute);padding:10px 14px;font-size:.86em;color:var(--mute);margin-top:8px}
.qz .why small{display:block;font-family:"Noto Serif",Georgia,serif;margin-top:4px}
.flash{animation:qzf 1.6s ease-out}@keyframes qzf{0%{box-shadow:0 0 0 8px light-dark(#e2ddd2,#2c2b28);background:light-dark(#e2ddd2,#2c2b28)}100%{box-shadow:0 0 0 8px transparent}}
@media(max-width:520px){.qz .opts{grid-template-columns:1fr}.qz .prompt{font-size:1.6em}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const enMain=()=>/^en/.test(document.documentElement.dataset.bi||'');
const SS=window.speechSynthesis;
function say(t,l='en'){if(!SS)return;SS.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=l==='en'?'en-GB':'zh-TW';const vs=SS.getVoices(),p=l==='en'?['en-gb','en-us','en']:['zh-tw','zh-hk','zh'];for(const x of p){const v=vs.find(v=>(v.lang||'').toLowerCase().replace('_','-').startsWith(x));if(v){u.voice=v;break}}u.rate=.9;SS.speak(u);}
function goto(i){const u=[...document.querySelectorAll('.read .bi:not(.ttl)')][i];if(!u)return;u.scrollIntoView({block:'center',behavior:'smooth'});u.classList.remove('flash');void u.offsetWidth;u.classList.add('flash');}
function hl(ex,w){const i=ex.toLowerCase().indexOf(w.toLowerCase());return i<0?esc(ex):esc(ex.slice(0,i))+'<mark>'+esc(ex.slice(i,i+w.length))+'</mark>'+esc(ex.slice(i+w.length));}
let timer=null,keyH=null;
function cleanup(){clearInterval(timer);timer=null;if(keyH){removeEventListener('keydown',keyH);keyH=null}}
function QUIZ(v,R){
 cleanup();
 if(!/^ch\d$/.test(v)||!window.QZD||!QZD[v])return;
 const D=QZD[v],pn=$('.pn',R);
 const sec=document.createElement('section');sec.className='qz';sec.setAttribute('aria-label','本章練習');
 sec.innerHTML=`<div class="qz-h"><h2>本章練習</h2><span>PRACTICE · ${v.toUpperCase()}</span></div>
 <div class="qz-tabs" role="tablist"><button role="tab" data-t="g" aria-selected="true">單字挑戰 · 60 秒</button><button role="tab" data-t="q" aria-selected="false">閱讀確認 · 8 題</button></div><div class="pane"></div>`;
 (pn||R.lastChild).before(sec);
 const pane=$('.pane',sec),tabs=[...sec.querySelectorAll('[data-t]')];
 tabs.forEach(b=>b.onclick=()=>{cleanup();tabs.forEach(x=>x.setAttribute('aria-selected',x===b));b.dataset.t==='g'?gStart():qShow()});
 // ---------- vocab game ----------
 let gm=ls.get('mig-gm','e2z');if(gm==='ear'&&!SS)gm='e2z';
 function gStart(){
  const best=+ls.get('mig-best-'+v,0);
  pane.innerHTML=`<div class="box"><p style="margin-top:0">本章 20 個單字，60 秒內答越多越好。答對加分、連擊加倍、加 1 秒；答錯扣 3 秒。可用鍵盤 1–4 作答。</p>
  <div class="row" style="margin-bottom:14px">${[['e2z','英 → 中'],['z2e','中 → 英'],...(SS?[['ear','聽音選字']]:[])].map(([k,l])=>`<button class="btn" data-g="${k}" aria-pressed="${k===gm}">${l}</button>`).join('')}</div>
  <div class="row"><button class="btn pri go">開始</button><span class="muted">最佳紀錄 ${best} 分</span></div>
  <ul class="miss">${D.vocab.map(x=>`<li><b>${esc(x.w)}</b> <span class="muted">${esc(x.pos||'')}</span> ${esc(x.zh)} ${SS?`<button class="lk" data-say="${esc(x.w)}">🔊</button>`:''}<br><span class="muted">${hl(x.ex,x.w)}</span> <button class="lk" data-i="${x.i}">看原段落</button></li>`).join('')}</ul></div>`;
  pane.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gm=b.dataset.g;ls.set('mig-gm',gm);pane.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  bindLinks();$('.go',pane).onclick=gPlay;
 }
 function bindLinks(){pane.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>goto(+b.dataset.i));pane.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));}
 function gPlay(){
  const T=60;let left=T,score=0,combo=0,maxc=0,n=0,ok=0,bag=[],cur=null,shown=0,lock=false;const miss=new Map();
  pane.innerHTML=`<div class="box"><div class="hud"><span>分數 <b class="sc">0</b></span><span class="combo">連擊 ×<b class="cb">0</b></span><span><b class="tl">60</b> 秒</span></div><div class="tbar"><i style="width:100%"></i></div>
  <div class="prompt"></div><div class="sub"></div><div class="opts"></div></div>`;
  const P=$('.prompt',pane),S=$('.sub',pane),O=$('.opts',pane),bar=$('.tbar i',pane);
  function next(){
   if(!bag.length)bag=shuf(D.vocab);
   cur=bag.pop();lock=false;shown=performance.now();
   const ds=shuf(D.vocab.filter(x=>x!==cur)).slice(0,3),opts=shuf([cur,...ds]);
   const toZh=gm!=='z2e';
   P.className='prompt'+(gm==='z2e'?' zhp':'');
   if(gm==='ear'){P.innerHTML=`<button class="btn" style="font-size:.5em">🔊 再聽一次</button>`;$('button',P).onclick=()=>say(cur.w);say(cur.w);S.textContent='聽發音，選出意思';}
   else if(gm==='e2z'){P.textContent=cur.w;S.textContent=cur.pos||'';}
   else{P.textContent=cur.zh;S.textContent=cur.pos||'';}
   O.innerHTML=opts.map((x,k)=>`<button data-k="${k}"><kbd>${k+1}</kbd>${esc(toZh?x.zh:x.w)}</button>`).join('');
   O.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(opts[+b.dataset.k],b));
   O._opts=opts;
  }
  function pick(x,b){
   if(lock||left<=0)return;lock=true;n++;
   const good=x===cur,btns=[...O.querySelectorAll('button')];
   btns[O._opts.indexOf(cur)].classList.add('ok');
   if(good){ok++;combo++;maxc=Math.max(maxc,combo);const fast=performance.now()-shown<2500;score+=10*(1+Math.floor(combo/3))+(fast?5:0);left=Math.min(T,left+1);if(gm!=='ear')say(cur.w);}
   else{b.classList.add('no');combo=0;left=Math.max(0,left-3);miss.set(cur.w,cur);}
   $('.sc',pane).textContent=score;$('.cb',pane).textContent=combo;const c=$('.combo',pane);c.classList.add('pop');setTimeout(()=>c.classList.remove('pop'),150);
   setTimeout(()=>{if(left>0)next()},good?380:900);
  }
  keyH=e=>{if(/^[1-4]$/.test(e.key)&&O._opts){const b=O.querySelector(`[data-k="${+e.key-1}"]`);if(b)b.click()}};addEventListener('keydown',keyH);
  const t0=performance.now();let last=t0;
  timer=setInterval(()=>{const now=performance.now();left-=(now-last)/1000;last=now;if(left<=0){left=0;end()}$('.tl',pane).textContent=Math.ceil(left);bar.style.width=(left/T*100)+'%';},100);
  next();
  function end(){cleanup();const best=+ls.get('mig-best-'+v,0),nb=score>best;if(nb)ls.set('mig-best-'+v,score);
   const m=[...miss.values()];
   pane.innerHTML=`<div class="box"><div class="big">${score}</div><p style="text-align:center" class="muted">${nb?'新紀錄！':'最佳紀錄 '+best+' 分'} · 答對 ${ok}/${n} · 最高連擊 ${maxc}</p>
   <div class="row" style="justify-content:center"><button class="btn pri again">再玩一次</button><button class="btn list">單字表</button></div>
   ${m.length?`<p style="margin:18px 0 0"><b>這幾個再看一次</b></p><ul class="miss">${m.map(x=>`<li><b>${esc(x.w)}</b> ${esc(x.zh)} ${SS?`<button class="lk" data-say="${esc(x.w)}">🔊</button>`:''}<br><span class="muted">${hl(x.ex,x.w)}</span> <button class="lk" data-i="${x.i}">看原段落</button></li>`).join('')}</ul>`:''}</div>`;
   bindLinks();$('.again',pane).onclick=gPlay;$('.list',pane).onclick=gStart;}
 }
 // ---------- reading quiz ----------
 function qShow(){
  const E=enMain(),bi=!/1$/.test(document.documentElement.dataset.bi||'');
  const prev=ls.get('mig-quiz-'+v,'');
  pane.innerHTML=`<div class="box"><p class="muted" style="margin-top:0">讀完本章再作答；交卷後會顯示解析，並可跳回相關段落。${prev?'上次成績 '+prev+'/8。':''}</p>
  <form>${D.quiz.map((q,k)=>`<div class="q" data-k="${k}"><p><b>${k+1}.</b> ${esc(E?q.qe:q.q)}</p>${bi?`<p class="qe">${esc(E?q.q:q.qe)}</p>`:''}
  ${q.o.map((o,j)=>`<label><input type="radio" name="q${k}" value="${j}"><span>${esc(E?q.oe[j]:o)}${bi?`<small>${esc(E?o:q.oe[j])}</small>`:''}</span></label>`).join('')}<div class="ans"></div></div>`).join('')}
  <div class="row" style="margin-top:16px"><button type="submit" class="btn pri">交卷</button><span class="res muted"></span></div></form></div>`;
  const f=$('form',pane);
  f.onsubmit=e=>{e.preventDefault();let s=0,blank=0;
   D.quiz.forEach((q,k)=>{const box=f.querySelector(`.q[data-k="${k}"]`),sel=f.querySelector(`input[name=q${k}]:checked`),labs=[...box.querySelectorAll('label')];
    labs.forEach(l=>l.classList.remove('ok','no'));labs[q.a].classList.add('ok');
    if(!sel)blank++;else if(+sel.value===q.a)s++;else sel.closest('label').classList.add('no');
    box.querySelector('.ans').innerHTML=`<div class="why">${esc(E?q.whye:q.why)}${bi?`<small>${esc(E?q.why:q.whye)}</small>`:''} <button type="button" class="lk" data-i="${q.i}">看原段落</button></div>`;});
   bindLinks();ls.set('mig-quiz-'+v,s);
   $('.res',pane).innerHTML=`得分 <b>${s}/8</b>${blank?`（${blank} 題未作答）`:''} · <button type="button" class="lk redo">重新作答</button>`;
   $('.redo',pane).onclick=qShow;f.querySelector('[type=submit]').textContent='再對一次';};
 }
 gStart();
}
addEventListener('hashchange',cleanup);
window.QUIZ=QUIZ;
})();
