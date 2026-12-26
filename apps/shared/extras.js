"use strict";
/* 공부를 돕는 기능: 읽어 주기(TTS), 하루 기록과 연속 학습일, 복습 카드, 집중 타이머.
   레슨 화면(../shared/extras.js)과 앱 모음(shared/extras.js) 둘 다에서 불러요. 기록은 이 브라우저(localStorage)에만 남아요.
   lesson.js는 고치지 않고, 화면(#count, #body, #next)을 보고 따라 움직여요. */
(()=>{
const q=s=>document.querySelector(s);
const get=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } };
const put=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const addDays=(n,d=new Date())=>{ const x=new Date(d); x.setDate(x.getDate()+n); return day(x); };
const LESSON=!!q("#body")&&!!q("#count"), HOME=!!q("#mine");
if(!LESSON&&!HOME) return;

/* ───── 모양 ───── */
const css=document.createElement("style");
css.textContent=`
.xbar{display:flex;align-items:center;gap:6px}
.xbtn{border:1px solid var(--line2);background:var(--panel);border-radius:9px;padding:5px 10px;font:inherit;font-size:13px;color:var(--ink2);cursor:pointer;white-space:nowrap}
.xbtn:hover{border-color:var(--ink3);color:var(--ink)} .xbtn[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--on-acc)}
.xbtn.run{font-variant-numeric:tabular-nums;border-color:var(--acc);color:var(--acc);font-weight:700} .xbtn.rest{border-color:var(--sun-d);color:var(--sun-d);font-weight:700}
.xpop{position:fixed;z-index:50;min-width:250px;background:var(--panel);border:1px solid var(--line2);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:12px 14px;font-size:13.5px;color:var(--ink)}
.xpop h4{margin:0 0 8px;font-size:14px} .xpop label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:7px 0}
.xpop .seg{display:flex;gap:4px;flex-wrap:wrap} .xpop .seg button{border:1px solid var(--line2);background:none;border-radius:8px;padding:4px 9px;font:inherit;font-size:12.5px;color:var(--ink2);cursor:pointer}
.xpop .seg button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--on-acc)} .xpop small{display:block;color:var(--ink3);margin-top:6px;line-height:1.45}
.xtoast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:11px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw}
.xreading{outline:2px solid var(--acc);outline-offset:3px;border-radius:6px}
.xday{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:16px 0 0;padding:11px 14px;background:var(--panel);border:1px solid var(--line);border-radius:13px;font-size:14px}
.xday b{font-size:15px} .xday .meter{flex:1 1 120px;min-width:100px;height:7px;border-radius:9px;background:var(--line);overflow:hidden} .xday .meter i{display:block;height:100%;background:var(--acc)}
.xday .dots{display:flex;gap:3px} .xday .dots i{width:11px;height:11px;border-radius:3px;background:var(--line)} .xday .dots i.on{background:var(--acc)} .xday .sp{flex:1}
.xmodal{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.xcard{width:min(520px,100%);background:var(--panel);border-radius:16px;padding:20px 22px;color:var(--ink);box-shadow:0 20px 50px rgba(0,0,0,.3)}
.xcard .from{font-size:12.5px;color:var(--ink3)} .xcard p.qq{font-size:17px;font-weight:700;margin:8px 0 14px;line-height:1.5}
.xcard .ops{display:grid;gap:8px} .xcard .ops button{text-align:left;border:1.5px solid var(--line2);background:none;border-radius:11px;padding:10px 13px;font:inherit;font-size:15px;color:var(--ink);cursor:pointer}
.xcard .ops button.yes{border-color:var(--acc);background:var(--acc-w)} .xcard .ops button.no{border-color:var(--bad);background:var(--bad-l)}
.xcard .row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;font-size:13.5px} .xcard a{color:var(--acc)}
@media (max-width:700px){ .xbtn .wide{display:none} .xbtn{padding:5px 8px} .top{flex-wrap:wrap;row-gap:6px} }`;
document.head.appendChild(css);
let toastT=0;
const toast=t=>{ let e=q(".xtoast"); if(!e){ e=document.createElement("div"); e.className="xtoast"; e.setAttribute("role","status"); document.body.appendChild(e); } e.textContent=t; e.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>e.hidden=true,4200); };
const beep=(n=2)=>{ try{ const A=new (window.AudioContext||window.webkitAudioContext)(); for(let i=0;i<n;i++){ const o=A.createOscillator(), g=A.createGain(); o.frequency.value=i%2?660:880; o.connect(g); g.connect(A.destination); const t=A.currentTime+i*.35; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.25,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.3); o.start(t); o.stop(t+.32); } }catch(e){} };
let pop=null;
const closePop=()=>{ pop?.remove(); pop=null; };
const openPop=(btn,html,wire)=>{ if(pop){ const same=pop._for===btn; closePop(); if(same) return; } pop=document.createElement("div"); pop.className="xpop"; pop._for=btn; pop.innerHTML=html; document.body.appendChild(pop);
  const r=btn.getBoundingClientRect(); pop.style.top=(r.bottom+8)+"px"; pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.right-pop.offsetWidth))+"px"; wire(pop); };
addEventListener("pointerdown",e=>{ if(pop&&!pop.contains(e.target)&&!e.target.closest(".xbtn")) closePop(); });
addEventListener("keydown",e=>{ if(e.key==="Escape"){ closePop(); q(".xmodal")?.remove(); } });
addEventListener("resize",closePop);

/* 윗줄에 버튼 자리 */
const bar=document.createElement("div"); bar.className="xbar";
const top=q(".top"), anchor=top&&(top.querySelector("a.tbtn")||q("#theme"));
if(anchor) anchor.before(bar);

/* ───── 하루 기록 ───── */
const log=()=>get("il-x-day",{});
const bump=(k,n)=>{ const L=log(), d=day(); L[d]=L[d]||{l:0,m:0}; L[d][k]=Math.round((L[d][k]+n)*10)/10; const keys=Object.keys(L).sort(); while(keys.length>400) delete L[keys.shift()]; put("il-x-day",L); };
const streak=()=>{ const L=log(), on=d=>L[d]&&(L[d].l>0||L[d].m>=5); let n=0, i=on(day())?0:1; while(on(addDays(-i))){ n++; i++; } return n; };
let lastAct=Date.now();
["pointerdown","keydown","wheel","touchstart"].forEach(t=>addEventListener(t,()=>lastAct=Date.now(),{passive:true}));
setInterval(()=>{ if(document.visibilityState==="visible"&&(Date.now()-lastAct<120000||speaking())) bump("m",.5); },30000);

/* ───── 집중 타이머 (페이지를 옮겨도 이어져요) ───── */
const FOCUS=25*60e3, REST=5*60e3;
const tm=()=>get("il-x-timer",{mode:"idle"});
const tbtn=document.createElement("button"); tbtn.type="button"; tbtn.className="xbtn"; tbtn.title="25분 집중하고 5분 쉬어요";
bar.appendChild(tbtn);
const mmss=ms=>{ const s=Math.max(0,Math.ceil(ms/1000)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; };
function tick(){
  const t=tm(), now=Date.now();
  if((t.mode==="focus"||t.mode==="rest")&&t.end&&now>=t.end){
    if(t.mode==="focus"){ put("il-x-timer",{mode:"rest",end:now+REST}); beep(3); toast("25분 집중 끝! 5분 쉬어요. 일어나서 물 한 잔 어때요?"); }
    else { put("il-x-timer",{mode:"idle"}); beep(2); toast("쉬는 시간 끝이에요. 준비되면 타이머를 다시 눌러요."); }
    return tick();
  }
  tbtn.className="xbtn"+(t.mode==="focus"?" run":t.mode==="rest"?" rest":"");
  tbtn.innerHTML=t.mode==="focus"?`<span class="wide">집중 </span>${mmss(t.end-now)}`:t.mode==="rest"?`쉬기 ${mmss(t.end-now)}`:t.mode==="pause"?`멈춤 ${mmss(t.left)}`:`<span class="wide">집중 </span>25분`;
}
tbtn.onclick=()=>openPop(tbtn,(()=>{ const t=tm(); return `<h4>집중 타이머</h4><div class="seg">${t.mode==="idle"?`<button data-t="go">25분 집중 시작</button><button data-t="rest">5분 쉬기</button>`:t.mode==="pause"?`<button data-t="resume">이어서 하기</button><button data-t="stop">끝내기</button>`:`<button data-t="pause">잠깐 멈추기</button><button data-t="stop">끝내기</button>`}</div><small>25분 동안 한 앱에만 집중하고, 5분은 화면에서 눈을 떼요. 레슨 1~2개쯤이 딱 맞아요.</small>`; })(),p=>{
  p.onclick=e=>{ const k=e.target.dataset.t; if(!k) return; const t=tm(), now=Date.now();
    if(k==="go") put("il-x-timer",{mode:"focus",end:now+FOCUS}); if(k==="rest") put("il-x-timer",{mode:"rest",end:now+REST});
    if(k==="pause") put("il-x-timer",{mode:"pause",left:t.end-now,was:t.mode}); if(k==="resume") put("il-x-timer",{mode:t.was||"focus",end:now+t.left});
    if(k==="stop") put("il-x-timer",{mode:"idle"}); closePop(); tick(); };
});
tick(); setInterval(tick,1000);

/* ───── 복습 카드 ───── */
const cards=()=>get("il-x-cards",[]);
const GAPS=[1,3,7,14,30];
const dueCards=()=>cards().filter(c=>c.due<=day());
function review(onDone){
  const list=dueCards().sort(()=>Math.random()-.5); if(!list.length){ toast("오늘 복습할 카드가 없어요."); return; }
  let i=0, right=0; const m=document.createElement("div"); m.className="xmodal"; document.body.appendChild(m);
  m.onclick=e=>{ if(e.target===m){ m.remove(); onDone?.(); } };
  const show=()=>{
    if(i>=list.length){ m.innerHTML=`<div class="xcard"><p class="qq">복습 끝! ${list.length}장 중 ${right}장 맞혔어요.</p><div class="row"><span>맞힌 카드는 더 나중에, 틀린 카드는 내일 다시 나와요.</span><button class="xbtn" data-x="close">닫기</button></div></div>`; return; }
    const c=list[i], order=[0,1,2].slice(0,c.a.length).sort(()=>Math.random()-.5), a=APPS_?.find?.(x=>x.id===c.app);
    m.innerHTML=`<div class="xcard" role="dialog" aria-label="복습 카드"><div class="from">${i+1} / ${list.length} · ${esc(a?a.name:c.app)} · ${esc(c.t||"")}</div><p class="qq">${esc(c.q)}</p><div class="ops">${order.map(k=>`<button data-k="${k}">${esc(c.a[k])}</button>`).join("")}</div><div class="row"><a href="${LESSON?"../":""}${c.app}/index.html#${c.li+1}-1">레슨 다시 보기</a><button class="xbtn" data-x="close">그만하기</button></div></div>`;
  };
  m.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.x==="close"){ m.remove(); onDone?.(); return; }
    if(b.dataset.x==="next"){ i++; show(); return; }
    if(b.dataset.k!==undefined&&!m.querySelector(".ops button.yes")){ const c=list[i], ok=b.dataset.k==="0", all=cards(), it=all.find(x=>x.q===c.q);
      if(ok) right++;
      if(it){ it.box=ok?it.box+1:0; it.due=addDays(ok?GAPS[Math.min(it.box,GAPS.length-1)]:1); }
      put("il-x-cards",all.filter(x=>x.box<GAPS.length));
      m.querySelectorAll(".ops button").forEach(x=>{ if(x.dataset.k==="0") x.className="yes"; else if(x===b) x.className="no"; x.disabled=true; });
      m.querySelector(".row").insertAdjacentHTML("beforeend",`<button class="xbtn" data-x="next" aria-pressed="true">${ok?"맞아요! 다음":"다음"} →</button>`);
      m.querySelector("[data-x=next]").focus(); } });
  show();
}
const APPS_=typeof APPS!=="undefined"?APPS:null;

/* ───── 앱 모음: 오늘 기록, 오늘의 한 레슨, 복습 ───── */
if(HOME){
  const box=document.createElement("div"); box.className="xday"; box.setAttribute("aria-label","오늘 공부 기록");
  q(".find")?.after(box);
  const doneOf=id=>{ try{ return JSON.parse(localStorage.getItem(`il-${id}-done`)||"[]").length; }catch(e){ return 0; } };
  const pick=()=>{ const open=(APPS_||[]).filter(a=>!a.soon&&a.lessons.length);
    const started=open.filter(a=>{ const n=doneOf(a.id); return n>0&&n<a.lessons.length; });
    const pool=started.length?started:open.filter(a=>doneOf(a.id)<a.lessons.length); const a=pool[Math.floor(Math.random()*pool.length)]; if(!a) return null;
    const n=Math.min(doneOf(a.id),a.lessons.length-1); return {a,n}; };
  const draw=()=>{ const L=log()[day()]||{l:0,m:0}, goal=get("il-x-goal",3), s=streak(), due=dueCards().length;
    const dots=[...Array(7)].map((_,k)=>{ const d=addDays(k-6), x=log()[d]; return `<i class="${x&&(x.l>0||x.m>=5)?"on":""}" title="${d}"></i>`; }).join("");
    box.innerHTML=`<b>${s?`${s}일째 공부 중`:"오늘 시작해 볼까요?"}</b><span class="dots" aria-label="최근 7일">${dots}</span><span>오늘 레슨 ${L.l} / ${goal}개 · ${Math.round(L.m)}분</span><span class="meter" aria-hidden="true"><i style="width:${Math.min(100,L.l/goal*100)}%"></i></span>
      <span class="sp"></span><button class="xbtn" type="button" data-h="pick">오늘의 한 레슨</button><button class="xbtn" type="button" data-h="rev" ${due?'aria-pressed="true"':""}>복습 카드 ${due}장</button><button class="xbtn" type="button" data-h="goal" title="하루 목표 레슨 수">목표 ${goal}개</button>`; };
  box.onclick=e=>{ const k=e.target.closest("button")?.dataset.h; if(!k) return;
    if(k==="pick"){ const p=pick(); if(!p) return toast("모든 레슨을 다 끝냈어요!"); location.href=`${p.a.id}/index.html#${p.n+1}-1`; }
    if(k==="rev") review(draw);
    if(k==="goal") openPop(e.target.closest("button"),`<h4>하루 목표</h4><div class="seg">${[1,2,3,4,5,6,8,10].map(n=>`<button data-g="${n}" aria-pressed="${get("il-x-goal",3)===n}">${n}개</button>`).join("")}</div><small>작게 잡을수록 오래가요. 처음엔 하루 2~3개를 추천해요.</small>`,p=>p.onclick=ev=>{ const g=+ev.target.dataset.g; if(g){ put("il-x-goal",g); closePop(); draw(); } }); };
  draw(); setInterval(draw,30000); addEventListener("focus",draw);
  return;
}

/* ───── 레슨 화면 ───── */
// 레슨을 끝낼 때마다 오늘 기록에 더해요
const doneSize=()=>{ try{ return JSON.parse(localStorage.getItem(APP.key)||"[]").length; }catch(e){ return 0; } };
let lastDone=doneSize();
const checkDone=()=>{ const n=doneSize(); if(n>lastDone){ bump("l",n-lastDone); const L=log()[day()], goal=get("il-x-goal",3); if(L&&L.l===goal) toast(`오늘 목표 ${goal}개를 채웠어요! 잘했어요.`); } lastDone=n; };

// 틀린 확인 문제를 복습 카드로 모아요 (정답은 data-val="0")
q("#body").addEventListener("click",e=>{ const b=e.target.closest('.opts button[data-set="_pick"]'); if(!b) return;
  const qq=q("#body .sentence")?.textContent.trim(); if(!qq) return;
  const ops=[...q("#body .opts").querySelectorAll("button")], right=ops.find(x=>x.dataset.val==="0"); if(!right) return;
  const a=[right,...ops.filter(x=>x!==right)].map(x=>x.textContent.trim()), all=cards(), it=all.find(x=>x.q===qq);
  if(b.dataset.val!=="0"){ if(it){ it.box=0; it.due=addDays(1); } else { const h=(location.hash.match(/^#(\d+)-/)||[])[1]; all.push({app:APP.id,li:h?+h-1:0,t:q("#title")?.textContent||"",q:qq,a,box:0,due:addDays(1)}); } put("il-x-cards",all.slice(-300)); toast("틀린 문제는 복습 카드에 넣었어요. 내일 앱 모음에서 다시 나와요."); }
},true);

// 복습 버튼 (오늘 볼 카드가 있을 때만 보여요)
const rbtn=document.createElement("button"); rbtn.type="button"; rbtn.className="xbtn"; rbtn.onclick=()=>review(drawR); bar.appendChild(rbtn);
const drawR=()=>{ const n=dueCards().length; rbtn.hidden=!n; rbtn.textContent=`복습 ${n}`; rbtn.title=`오늘 복습할 카드 ${n}장`; }; drawR();

/* ───── 읽어 주기 ───── */
const SS=window.speechSynthesis;
const cfg=()=>Object.assign({on:false,rate:1.1,mode:"talk"},get("il-x-tts",{}));
let voice=null; const pickVoice=()=>{ const v=SS?.getVoices()||[]; voice=v.find(x=>/^ko/i.test(x.lang)&&/Google|Natural|Online/i.test(x.name))||v.find(x=>/^ko/i.test(x.lang))||null; };
if(SS){ pickVoice(); SS.onvoiceschanged=pickVoice; }
let token=0, advT=0;
function speaking(){ return !!SS&&(SS.speaking||SS.pending); }
const stop=()=>{ token++; clearTimeout(advT); if(SS) SS.cancel(); document.querySelectorAll(".xreading").forEach(x=>x.classList.remove("xreading")); };
const kind=()=>q("#kind")?.textContent.trim()||"";
// 읽을 글: 제목, 설명 문단, '실제로는' 상자. 슬라이더·버튼 같은 조작은 빼요. 확인 문제는 물음과 보기를 읽어요.
function pieces(){
  const out=[], body=q("#body"); if(!body) return out;
  const add=(el,text)=>{ text=(text||"").replace(/\s+/g," ").replace(/×/g," 곱하기 ").replace(/÷/g," 나누기 ").replace(/≈/g," 약 ").replace(/→/g," 그래서 ").trim(); if(text) out.push({el,text}); };
  for(const el of body.children){
    if(el.id==="live"){ const s=el.querySelector(".sentence"); if(s){ add(s,s.textContent); const ops=[...el.querySelectorAll(".opts button")]; if(ops.length) add(el.querySelector(".opts"),"보기는 "+ops.map((b,i)=>`${i+1}번, ${b.textContent}`).join(". ")); } continue; }
    if(el.matches("button,select,input,textarea,form,.ctl,.opts,svg,canvas")) continue;
    const c=el.cloneNode(true); c.querySelectorAll("button,select,input,textarea,.ctl,.opts,svg,canvas,output").forEach(x=>x.remove());
    add(el,c.textContent);
  }
  return out;
}
const split=t=>t.match(/[^.!?。]+[.!?。]*\s*/g)?.map(s=>s.trim()).filter(Boolean)||[t];
function read(){
  stop(); const c=cfg(); if(!c.on||!SS) return; if(q("#page")&&!q("#page").hidden) return;
  const my=token, list=pieces(); let k=0;
  const next=()=>{ if(my!==token) return;
    document.querySelectorAll(".xreading").forEach(x=>x.classList.remove("xreading"));
    if(k>=list.length) return after(my);
    const p=list[k++]; p.el?.classList.add("xreading");
    const parts=split(p.text); let j=0;
    const say=()=>{ if(my!==token) return; if(j>=parts.length) return next();
      const u=new SpeechSynthesisUtterance(parts[j++]); u.lang="ko-KR"; if(voice) u.voice=voice; u.rate=c.rate; u.onend=say; u.onerror=say; window.__xu=u; SS.speak(u); };
    say(); };
  next();
}
function after(my){
  const c=cfg(), k=kind(), last=q("#next")?.textContent.includes("처음부터");
  if(c.mode==="off"||last) return;
  if(k==="직접 해보기"&&c.mode!=="all"){ toast("직접 해 볼 차례예요. 숫자를 바꿔 보고 '다음'을 눌러요."); return; }
  if(k==="확인 문제"&&c.mode!=="all"){ toast("문제를 풀고 '다음'을 눌러요."); return; }
  advT=setTimeout(()=>{ if(my===token&&cfg().on) q("#next")?.click(); },900);
}
const sbtn=document.createElement("button"); sbtn.type="button"; sbtn.className="xbtn"; bar.prepend(sbtn);
const drawS=()=>{ const c=cfg(); sbtn.setAttribute("aria-pressed",c.on); sbtn.innerHTML=`${c.on?"■":"▶"}<span class="wide"> 읽어 주기</span>`; sbtn.title=SS?"설명을 소리 내어 읽어 줘요":"이 브라우저는 읽어 주기를 지원하지 않아요"; };
drawS();
sbtn.onclick=()=>{ if(!SS) return toast("이 브라우저는 읽어 주기를 지원하지 않아요.");
  const c=cfg(); openPop(sbtn,`<h4>읽어 주기</h4>
  <label>읽기 <span class="seg"><button data-on="1" aria-pressed="${c.on}">켜기</button><button data-on="0" aria-pressed="${!c.on}">끄기</button></span></label>
  <label>속도 <span class="seg">${[.9,1,1.1,1.25,1.4,1.6].map(r=>`<button data-r="${r}" aria-pressed="${c.rate===r}">${r}배</button>`).join("")}</span></label>
  <label>다 읽으면 <span class="seg"><button data-m="off" aria-pressed="${c.mode==="off"}">멈춤</button><button data-m="talk" aria-pressed="${c.mode==="talk"}">설명만 넘김</button><button data-m="all" aria-pressed="${c.mode==="all"}">듣기 모드</button></span></label>
  <small>‘설명만 넘김’은 설명을 읽고 다음 단계로 넘어가다가, 직접 해보기와 확인 문제에서 멈춰 기다려요. ‘듣기 모드’는 손을 못 쓸 때 끝까지 들어요. ${voice?"":"<br>한국어 음성을 찾지 못했어요. 윈도 설정의 ‘음성’에서 한국어를 추가하면 더 자연스러워요."}</small>`,p=>{
    p.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const c=cfg();
      if(b.dataset.on) c.on=b.dataset.on==="1"; if(b.dataset.r) c.rate=+b.dataset.r; if(b.dataset.m) c.mode=b.dataset.m;
      put("il-x-tts",c); p.querySelectorAll(".seg").forEach(s=>s.querySelectorAll("button").forEach(x=>{ const k=Object.keys(x.dataset)[0], v=x.dataset[k]; x.setAttribute("aria-pressed",String(k==="on"?(v==="1")===c.on:k==="r"?+v===c.rate:v===c.mode)); }));
      drawS(); if(b.dataset.on||b.dataset.r) c.on?read():stop(); }; }); };

// 단계가 바뀌면 (내가 넘겨도, 저절로 넘어가도) 그 단계를 새로 읽어요
let deb=0, seen="";
new MutationObserver(()=>{ clearTimeout(deb); deb=setTimeout(()=>{ const now=(q("#title")?.textContent||"")+"|"+(q("#count")?.textContent||""); checkDone(); drawR(); if(now===seen) return; seen=now; if(cfg().on) read(); else stop(); },200); })
  .observe(q("#count"),{childList:true,characterData:true,subtree:true});
addEventListener("pagehide",stop);
setInterval(()=>{ if(SS&&SS.speaking&&!SS.paused&&/Chrome/.test(navigator.userAgent)&&!/Edg\//.test(navigator.userAgent)){ SS.pause(); SS.resume(); } },10000);
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden"&&!cfg().on) stop(); });
})();
