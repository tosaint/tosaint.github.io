// 課堂提問：選擇題（立刻對答案）、討論與動手（可寫下想法）、列印學習單
(()=>{
const css=`
.qz{max-width:44em;margin:8px auto 40px;padding:0 max(5vw,16px);font:400 calc(var(--fs) * .9)/1.75 var(--sans)}
.qz .sh{margin-bottom:14px}
.qz-tabs{display:flex;border:1px solid var(--line);margin-bottom:16px}
.qz-tabs button{flex:1;font:400 14px var(--sans);letter-spacing:.04em;color:var(--mute);background:none;border:0;min-height:44px;padding:0 10px;cursor:pointer}
.qz-tabs button+button{border-left:1px solid var(--line)}
.qz-tabs button[aria-selected=true]{background:var(--ink);color:var(--bg)}
.qz .q{border-top:1px solid var(--line);padding:16px 0}
.qz .q:first-child{border-top:0;padding-top:0}
.qz .q>p{margin:0 0 6px;font-weight:500}
.qz .q>p .k{font:500 12px var(--mono);color:var(--red);margin-right:8px}
.qz .q label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid transparent;cursor:pointer;line-height:1.5;min-height:40px}
.qz .q label:hover{border-color:var(--line)}
.qz .q label input{margin-top:.3em;accent-color:var(--ink);width:17px;height:17px;flex:none}
.qz .q label.ok{background:light-dark(#e3ecdc,#24301f)}
.qz .q label.no{background:light-dark(#f4dfda,#3a2420)}
.qz .why{background:var(--note);border-left:2px solid var(--mute);padding:10px 14px;font-size:.92em;color:var(--mute);margin-top:8px}
.qz .why a{color:var(--ink)}
.qz .score{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid var(--line);padding:10px 14px;margin-top:6px;font:500 14px var(--mono)}
.qz .score button,.qz .row button{background:none;border:1px solid var(--line);color:var(--ink);min-height:40px;padding:0 14px;font:400 14px var(--sans);cursor:pointer}
.qz .score button:hover,.qz .row button:hover{border-color:var(--ink)}
.qz .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.qz .row .pri{background:var(--red);color:#fff;border-color:var(--red)}
.qz .op .tag{display:inline-block;font:500 11px var(--mono);letter-spacing:.1em;color:var(--red);border:1px solid var(--red);padding:0 5px;margin-right:8px}
.qz textarea{width:100%;min-height:84px;margin-top:8px;padding:8px 10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:400 15px/1.6 var(--sans);resize:vertical}
.qz details{margin-top:16px;color:var(--mute);font-size:.92em}
.qz summary{cursor:pointer;min-height:36px;display:flex;align-items:center}
.qz .muted{color:var(--mute);font-size:.9em}
#ws{display:none}
@media print{
 body>*:not(#ws){display:none!important}
 #ws{display:block!important;color:#000;background:#fff;font:400 11.5pt/1.65 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}
 @page{size:A4;margin:14mm 15mm}
 #ws h1{font-size:15pt;margin:0 0 2mm;font-weight:700}
 #ws .meta{display:flex;justify-content:space-between;border-bottom:1px solid #000;padding-bottom:2mm;margin-bottom:4mm;font-size:10.5pt}
 #ws .meta span{min-width:28mm;border-bottom:1px solid #000;display:inline-block}
 #ws h2{font-size:12pt;margin:4mm 0 2mm}
 #ws ol{margin:0;padding-left:6mm}
 #ws li{margin:0 0 3mm;break-inside:avoid}
 #ws .ch{display:grid;grid-template-columns:1fr 1fr;gap:0 6mm;margin-top:1mm}
 #ws .ln{border-bottom:1px solid #999;height:8mm}
 #ws .foot{margin-top:5mm;font-size:8.5pt;color:#444}
}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const ABC='ABCD';
function QUIZ(R){
 const D=window.BOOK.quiz,pn=R.querySelector('.pn');
 const sec=document.createElement('section');sec.className='qz';sec.id='qz';sec.setAttribute('aria-label','課堂提問');
 sec.innerHTML=`<div class="sh"><h3>課堂提問</h3><span>QUESTIONS · CH. XIV</span></div>
 <div class="qz-tabs" role="tablist"><button role="tab" data-t="mc" aria-selected="true">選擇題 ${D.mc.length}</button><button role="tab" data-t="op" aria-selected="false">討論與動手 ${D.open.length}</button><button role="tab" data-t="pr" aria-selected="false">學習單</button></div>
 <div class="qz-b"></div>`;
 R.insertBefore(sec,pn);
 const box=sec.querySelector('.qz-b');let tab='mc';
 sec.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sec.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',x===b));render();});
 function mc(){let ans={};
  box.innerHTML=D.mc.map((q,i)=>`<div class="q" data-i="${i}"><p><span class="k">${i+1}</span>${q[0]}</p>${q[1].map((o,j)=>`<label><input type="radio" name="mc${i}" value="${j}"><span>${ABC[j]}. ${o}</span></label>`).join('')}<div class="why" hidden></div></div>`).join('')+`<div class="score"><span>答對 <b data-s>0</b> / ${D.mc.length}</span><button data-r>重新作答</button></div>`;
  box.querySelectorAll('.q').forEach(qe=>{const i=+qe.dataset.i,q=D.mc[i];qe.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{
   const j=+inp.value;ans[i]=j===q[2];
   qe.querySelectorAll('label').forEach((l,k)=>{l.classList.toggle('ok',k===q[2]);l.classList.toggle('no',k===j&&j!==q[2]);});
   const w=qe.querySelector('.why');w.hidden=false;w.innerHTML=(j===q[2]?'<b>答對了。</b>':`<b>正確答案是 ${ABC[q[2]]}。</b>`)+q[3]+` <a href="#" data-go="${q[4]}">${q[4]==='anim'?'到動畫試試 ↑':'回原文 ↑'}</a>`;
   box.querySelector('[data-s]').textContent=Object.values(ans).filter(Boolean).length;});});
  box.querySelector('[data-r]').onclick=mc;}
 function op(){box.innerHTML=D.open.map((q,i)=>`<div class="q op"><p><span class="tag">${q[0]}</span>${q[1]}</p><textarea data-k="si-op${i}" aria-label="第 ${i+1} 題的想法" placeholder="寫下你的想法（只存在這台裝置的瀏覽器裡）"></textarea></div>`).join('')+`<details><summary>教師參考</summary><p>${D.key}</p></details>`;
  box.querySelectorAll('textarea').forEach(t=>{t.value=ls.get(t.dataset.k,'');t.oninput=()=>ls.set(t.dataset.k,t.value);});}
 function pr(){box.innerHTML=`<p>學習單是 A4 一頁：上面有班級、座號、姓名欄，接著是 ${D.mc.length} 題選擇題（不附答案）和 ${D.open.length} 題討論題，每題留書寫格線。</p><p class="muted">按下面的按鈕會開啟瀏覽器的列印視窗，可以直接印，或選「另存為 PDF」。如果按了沒有反應，可能是這個檢視模式不允許列印，請改用電腦瀏覽器開啟。</p><div class="row"><button class="pri" data-p>列印學習單</button><label class="muted" style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-ans> 附答案（教師版）</label></div>`;
  box.querySelector('[data-p]').onclick=()=>{sheet(box.querySelector('[data-ans]').checked);try{window.print()}catch(e){}};}
 function render(){tab==='mc'?mc():tab==='op'?op():pr();}
 render();
}
function sheet(ans){const D=window.BOOK.quiz;let ws=document.getElementById('ws');if(!ws){ws=document.createElement('div');ws.id='ws';document.body.appendChild(ws);}
 ws.innerHTML=`<h1>實用發明的故事　第十四章　時鐘　學習單${ans?'（教師版）':''}</h1>
 <div class="meta"><div>國立中央大學附屬中壢高中　生活科技</div><div>班級 <span></span>　座號 <span style="min-width:14mm"></span>　姓名 <span></span></div></div>
 <h2>一、選擇題</h2><ol>${D.mc.map(q=>`<li>${q[0].replace(/<\/?b>/g,'')}${ans?`　<b>答案：${ABC[q[2]]}</b>`:'　（　　）'}<div class="ch">${q[1].map((o,j)=>`<div>${ABC[j]}. ${o}</div>`).join('')}</div></li>`).join('')}</ol>
 <h2>二、討論與動手</h2><ol>${D.open.map(q=>`<li>【${q[0]}】${q[1]}<div class="ln"></div><div class="ln"></div><div class="ln"></div></li>`).join('')}</ol>
 ${ans?`<p class="foot">${D.key}</p>`:''}<p class="foot">出處：S. E. Forman, Stories of Useful Inventions（1911），第十四章 The Clock。中文譯文與題目以 AI 輔助製作。</p>`;}
window.QUIZ=QUIZ;
})();
