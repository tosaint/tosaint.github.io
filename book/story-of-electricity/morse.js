window.initMorse=()=>{
const $=id=>document.getElementById(id);if(!$('moIn')||$('moIn')._init)return;$('moIn')._init=1;
const INTL={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','0':'-----','.':'.-.-.-',',':'--..--','?':'..--..','/':'-..-.','&':'.-...'};
// 1915 書中的美式摩斯碼：「 」= 字母內較長的停頓，_ = 長劃（L），= = 特長劃（0）
const AM={A:'.-',B:'-...',C:'.. .',D:'-..',E:'.',F:'.-.',G:'--.',H:'....',I:'..',J:'-.-.',K:'-.-',L:'_',M:'--',N:'-.',O:'. .',P:'.....',Q:'..-.',R:'. ..',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'.-..',Y:'.. ..',Z:'... .','1':'.--.','2':'..-..','3':'...-.','4':'....-','5':'---','6':'......','7':'--..','8':'-....','9':'-..-','0':'=','.':'..--..',',':'.-.-','&':'. ...'};
const DIFF=new Set('CFJLOPQRXYZ'.split(''));
let T=INTL,am=false;
const show=c=>c.replace(/_/g,'━').replace(/=/g,'━━').replace(/\./g,'·').replace(/-/g,'−');
const inp=$('moIn'),out=$('moOut'),lamp=$('moLamp'),wpm=$('moWpm'),note=$('moNote'),tab=$('moTab');
const U=()=>1200/(+wpm.value);
wpm.oninput=()=>{$('moWpmV').textContent=wpm.value};
// audio
let ac=null,osc=null,gain=null;
function audio(){if(!$('moSnd').checked)return null;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state==='suspended')ac.resume();if(!osc){osc=ac.createOscillator();gain=ac.createGain();osc.frequency.value=650;osc.type='sine';gain.gain.value=0;osc.connect(gain).connect(ac.destination);osc.start()}return ac}
function beepAt(t0,dur){gain.gain.setValueAtTime(0,t0);gain.gain.linearRampToValueAtTime(.25,t0+.005);gain.gain.setValueAtTime(.25,t0+dur-.005);gain.gain.linearRampToValueAtTime(0,t0+dur)}
// render
function render(){const s=inp.value.toUpperCase();let h='',bad=0;[...s].forEach((ch,i)=>{if(ch===' '||ch==='\n'){h+='<span data-i="'+i+'" style="color:var(--mute)">/</span>';return}const c=T[ch];if(c)h+=`<span data-i="${i}">${show(c)}<small>${ch}</small></span>`;else{bad++;h+=`<span data-i="${i}" style="color:var(--mute)">?<small>${ch.replace(/</g,'&lt;')}</small></span>`}});out.innerHTML=h||'<span style="color:var(--mute)">（請輸入英文）</span>';
 const ns=am?'書中印的是當年美國陸上電報用的「美式摩斯碼」，有 11 個字母和國際碼不同（表中框線標出），有些字母中間還有較長的停頓。今天通用的是國際摩斯碼。':'國際摩斯碼：點是一單位，劃是三單位，點劃之間空一單位，字母之間空三單位，單字之間空七單位。';
 note.innerHTML='<b>說明</b>'+ns+(bad?' 中文字和部分符號沒辦法直接用摩斯碼發送；當年的中文電報先把每個字查成四位數字的「中文電碼」再發數字，例如「中」是 0022。':'');}
function table(){tab.innerHTML=Object.entries(T).map(([k,v])=>`<button type="button" data-k="${k}" class="${DIFF.has(k)?'diff':''}"><b>${k}</b>${show(v)}</button>`).join('');}
inp.oninput=render;
$('moIntl').onclick=()=>{am=false;T=INTL;$('moIntl').setAttribute('aria-pressed',true);$('moAm').setAttribute('aria-pressed',false);table();render()};
$('moAm').onclick=()=>{am=true;T=AM;$('moAm').setAttribute('aria-pressed',true);$('moIntl').setAttribute('aria-pressed',false);table();render()};
// schedule: [start,dur,charIndex] in units
function schedule(s){const ev=[];let t=0;[...s.toUpperCase()].forEach((ch,i)=>{if(ch===' '||ch==='\n'){t+=4;return}const c=T[ch];if(!c)return;for(const e of c){if(e===' '){t+=2;continue}const d=e==='.'?1:e==='-'?3:e==='_'?6:9;ev.push([t,d,i]);t+=d+1}t+=2});return{ev,len:t}}
let raf=0,playing=false,t0=0,sched=null;
function stop(){playing=false;cancelAnimationFrame(raf);lamp.classList.remove('on');out.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));if(gain&&ac){gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.setValueAtTime(0,ac.currentTime)}}
function play(s){stop();render();sched=schedule(s);if(!sched.ev.length)return;const u=U()/1000;const a=audio();if(a){const st=a.currentTime+.08;for(const[t,d]of sched.ev)beepAt(st+t*u,d*u)}t0=performance.now()+80;playing=true;
 const tick=()=>{if(!playing)return;const now=(performance.now()-t0)/1000/u;let on=false,ci=-1;for(const[t,d,i]of sched.ev){if(now>=t&&now<t+d){on=true}if(now>=t-.5)ci=i}lamp.classList.toggle('on',on);out.querySelectorAll('span').forEach(x=>x.classList.toggle('on',+x.dataset.i===ci&&now<sched.len));if(now>sched.len){stop();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
$('moPlay').onclick=()=>play(inp.value);$('moStop').onclick=stop;
tab.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;play(k===' '?'':k)};
// manual key
const key=$('moKey'),tapEl=$('moTap'),decEl=$('moDec');let down=0,cur='',dec='',gapT=0,wordT=0;
const REV=Object.fromEntries(Object.entries(INTL).map(([k,v])=>[v,k]));
function kd(){if(down)return;clearTimeout(gapT);clearTimeout(wordT);down=performance.now();key.classList.add('down');lamp.classList.add('on');const a=audio();if(a){gain.gain.cancelScheduledValues(a.currentTime);gain.gain.setValueAtTime(gain.gain.value,a.currentTime);gain.gain.linearRampToValueAtTime(.25,a.currentTime+.005)}}
function ku(){if(!down)return;const d=performance.now()-down;down=0;key.classList.remove('down');lamp.classList.remove('on');if(ac&&gain){gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.setValueAtTime(gain.gain.value,ac.currentTime);gain.gain.linearRampToValueAtTime(0,ac.currentTime+.005)}
 cur+=d<U()*2?'.':'-';tapEl.textContent=show(cur);
 gapT=setTimeout(()=>{dec+=REV[cur]||'?';cur='';tapEl.textContent='';decEl.textContent=dec;wordT=setTimeout(()=>{if(dec&&!dec.endsWith(' '))dec+=' ';decEl.textContent=dec},U()*4)},U()*3);}
key.addEventListener('pointerdown',e=>{e.preventDefault();key.setPointerCapture(e.pointerId);kd()});key.addEventListener('pointerup',ku);key.addEventListener('pointercancel',ku);
addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat)return;const a=document.activeElement;if(a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'||a.tagName==='SELECT'||(a.tagName==='BUTTON'&&a!==key)))return;const mm=$('morse');if(!mm||mm.offsetParent===null)return;const r=mm.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;e.preventDefault();kd()});
addEventListener('keyup',e=>{if(e.code==='Space')ku()});
$('moClr').onclick=()=>{cur='';dec='';tapEl.textContent='';decEl.textContent='—'};
table();render();
};
