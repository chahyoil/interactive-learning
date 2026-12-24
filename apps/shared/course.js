"use strict";
/* 긴 코스: 레슨을 장으로 묶고 학습·연습·설계도·요약표 탭과 검색을 붙여요. lesson.js 다음에 불러와요.
   startCourse("앱 id",{chapters:[["장 이름",[레슨,…]],…], plans:[설계도 레슨,…], cases:[상황 문제,…], sheet:()=>html})
   설계도는 레슨과 같은 모양이에요. 주소는 학습 #3-2, 설계도 #p1-3, 연습 #practice, 요약표 #sheet. */
let MODE="learn", COURSE=null, LEARN=[], PLANS=[], openCh=new Set(), here={learn:[0,0],plan:[0,0]};
const chOf=i=>{ let n=0; return COURSE.chapters.findIndex(([,l])=>(n+=l.length)>i); };
const isPage=()=>MODE==="practice"||MODE==="sheet";

side=function(){
  const plan=MODE==="plan", tick=l=>done.has(l.id)?'<small aria-label="완료">✓</small>':"", les=(l,i)=>`<button type="button" class="les${i===li?" on":""}" data-lesson="${i}" ${i===li?'aria-current="page"':""}><b>${String(i+1).padStart(2,"0")}</b><span>${l.title}</span>${plan?"":tick(l)}</button>`;
  $("#ndone").textContent=plan?`${PLANS.length}가지`:`${LEARN.filter(l=>done.has(l.id)).length} / ${LEARN.length} 완료`;
  $(".side h2").firstChild.data=plan?"설계도 ":"레슨 ";
  if(plan){ $("#side").innerHTML=PLANS.map(les).join(""); $("#pickLesson").innerHTML=PLANS.map((l,i)=>`<option value="${i}" ${i===li?"selected":""}>${l.title}</option>`).join(""); return; }
  let at=0, side="", opts="";
  COURSE.chapters.forEach(([name,ls],c)=>{ const from=at; at+=ls.length; const all=LEARN.slice(from,at), ok=all.filter(l=>done.has(l.id)).length;
    side+=`<div class="chap${openCh.has(c)?" open":""}"><button type="button" data-chap="${c}" aria-expanded="${openCh.has(c)}">${name}<small class="${ok===all.length?"full":""}">${ok}/${all.length}</small></button><div class="in">${all.map((l,i)=>les(l,from+i)).join("")}</div></div>`;
    opts+=`<optgroup label="${name}">${all.map((l,i)=>`<option value="${from+i}" ${from+i===li?"selected":""}>${from+i+1}. ${l.title}${done.has(l.id)?" ✓":""}</option>`).join("")}</optgroup>`; });
  $("#side").innerHTML=side; $("#pickLesson").innerHTML=opts;
};
{ const base=load; load=function(i,at=0){ if(MODE==="learn") openCh=new Set([chOf(i)]); base(i,at); if(MODE==="plan") document.title=`${cur.title} 설계도 · ${APP.name}`; }; }
{ const base=go; go=function(i){
    if(MODE!=="plan"){ base(i); here.learn=[li,S.step]; return; }
    let last=null; try{ last=localStorage.getItem("il-last"); }catch(e){}
    base(i); here.plan=[li,S.step]; done.delete(cur.id);
    try{ last===null?localStorage.removeItem("il-last"):localStorage.setItem("il-last",last); localStorage.setItem(APP.key,JSON.stringify([...done])); history.replaceState(null,"",`#p${li+1}-${S.step+1}`); }catch(e){}
  }; }

const follow=()=>{ const u=$("#goals"), k=[...u.querySelectorAll(".ok")].at(-1); if(k) u.scrollTop=k.offsetTop-u.clientHeight+k.offsetHeight*2; };
{ const base=draw; draw=function(){ base(); follow(); }; }

/* ───────── 탭 ───────── */
const TABS=[["learn","학습"],["practice","연습"],["plan","설계도"],["sheet","요약표"]];
function setMode(m,at){
  stop(); MODE=m; for(const b of document.querySelectorAll(".tabs button")) b.dataset.tab===m?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current");
  const page=isPage(); $(".main").hidden=page; $("#page").hidden=!page;
  if(page){ if(raf){ cancelAnimationFrame(raf); raf=0; } wipe(); cam=null; m==="sheet"?sheetPage():examPage(); $("#page").scrollTop=0; try{ history.replaceState(null,"","#"+m); }catch(e){} document.title=`${m==="sheet"?"요약표":"연습"} · ${APP.name}`; return; }
  LESSONS=m==="plan"?PLANS:LEARN; load(...(at||here[m]));
}
const openLesson=(id,s=1)=>{ const i=LEARN.findIndex(l=>l.id===id); setMode("learn",[i,s-1]); };
function route(h){
  let m=h.match(/^#p(\d+)-(\d+)$/); if(m&&PLANS[m[1]-1]) return setMode("plan",[m[1]-1,m[2]-1]);
  if(h==="#practice"||h==="#sheet") return setMode(h.slice(1));
}

/* ───────── 연습 ───────── */
const EX_N=10; let ex=null;
const pool=ch=>LEARN.flatMap((l,i)=>ch<0||chOf(i)===ch?[...(QUIZ[l.id]||[]).map(q=>({...q,l:l.id})),...COURSE.cases.filter(c=>c.l===l.id)]:[]);
const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const newExam=ch=>{ const p=pool(ch), c=shuffle(p.filter(q=>COURSE.cases.includes(q))).slice(0,4), r=shuffle(p.filter(q=>!c.includes(q))).slice(0,EX_N-c.length); ex={ch,at:0,qs:shuffle([...c,...r]),got:[]}; };
function examPage(){
  if(!ex) newExam(-1); const {qs,at,got}=ex, end=at>=qs.length, right=got.filter((g,i)=>g===0).length, name=q=>LEARN.find(l=>l.id===q.l).title;
  const card=()=>{ const q=qs[at], a=got[at]; return `<div class="tag">${at+1} / ${qs.length} · ${name(q)}</div><p class="sentence">${q.q}</p><div class="opts">${mixed(q.q,q.a).map(i=>`<button type="button" data-ans="${i}" ${a===undefined?"":"disabled"} class="${a===undefined?"":i===0?"yes":a===i?"no":""}">${q.a[i]}</button>`).join("")}</div>${a===undefined?"":`<div class="real"><b>${a?"아쉬워요":"맞아요"}</b>${q.why}</div><div class="row"><button class="btn pick" style="width:auto" type="button" data-nextq>${at+1<qs.length?"다음 문제 →":"결과 보기"}</button><button class="btn" type="button" data-go="${q.l}:${q.s}">레슨에서 보기</button></div>`}`; };
  const result=()=>`<div class="tag">결과</div><p class="score">${right} / ${qs.length}</p><p>${right===qs.length?"모두 맞혔어요!":right>=qs.length*.7?"좋아요. 틀린 것만 다시 보면 돼요.":"괜찮아요. 아래 레슨을 다시 보고 도전해 봐요."}</p><ul class="miss">${qs.map((q,i)=>got[i]?`<li>${q.q}<small>정답: ${q.a[0]} · <a data-go="${q.l}:${q.s}" role="link" tabindex="0">${name(q)} ${q.s}단계</a></small></li>`:"").join("")}</ul><div class="row"><button class="btn pick" style="width:auto" type="button" data-newx>새 문제 10개</button></div>`;
  $("#page").innerHTML=numEnding(`<div><h1>연습</h1><p class="lead">레슨에서 배운 것과, 실제로 만날 만한 상황을 섞어서 ${qs.length}문제씩 풀어요.</p><div class="exam"><section class="card q">${end?result():card()}</section><aside class="card setup"><div class="dots">${qs.map((_,i)=>`<i class="${got[i]===undefined?(i===at?"now":""):got[i]?"no":"yes"}">${i+1}</i>`).join("")}</div><div class="lb" style="font-weight:700;font-size:13.5px;margin-bottom:6px">어디에서 낼까요?</div><div class="picks">${["전체",...COURSE.chapters.map(c=>c[0])].map((t,i)=>`<button type="button" data-ch="${i-1}" aria-pressed="${ex.ch===i-1}">${t}</button>`).join("")}</div></aside></div></div>`);
}
/* ───────── 요약표 ───────── */
const sheetPage=()=>{ $("#page").innerHTML=numEnding(`<div>${COURSE.sheet()}</div>`); };

/* ───────── 검색 ───────── */
let INDEX=[];
const makeIndex=()=>{ INDEX=[]; const add=(L,m)=>L.forEach((l,i)=>{ INDEX.push({t:l.title,s:l.sub,m,at:[i,0],k:3}); l.steps.forEach((s,j)=>{ if(s.k!=="확인 문제") INDEX.push({t:s.h,s:`${m==="plan"?"설계도 · ":""}${l.title} ${j+1}단계`,m,at:[i,j],k:1,x:s.n+" "+(l.key||"")+" "+String(s.b).replace(/<[^>]+>/g," ")+" "+(s.r||"")}); }); }); add(LEARN,"learn"); add(PLANS,"plan"); };
function hits(q){ const w=q.toLowerCase().split(/\s+/).filter(Boolean); return INDEX.map(e=>{ let n=0; for(const x of w){ const a=e.t.toLowerCase().includes(x), b=(e.s+" "+(e.x||"")).toLowerCase().includes(x); if(!a&&!b) return null; n+=a?4:1; } return {...e,n:n*2+e.k}; }).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,12); }

/* ───────── 시작 ───────── */
function startCourse(id,c){
  COURSE={cases:[],plans:[],...c}; const h0=location.hash, lessons=COURSE.chapters.flatMap(x=>x[1]);
  // 연습·요약표를 볼 때는 레슨의 화살표 키가 움직이지 않게
  addEventListener("keydown",e=>{ if(isPage()&&!e.ctrlKey&&!e.metaKey&&/^(ArrowLeft|ArrowRight|r|R|ㄱ)$/.test(e.key)) e.stopImmediatePropagation(); });
  addEventListener("hashchange",e=>{ const h=location.hash; if(/^#\d+-\d+$/.test(h)&&MODE!=="learn"){ const [a,b]=h.slice(1).split("-").map(Number); e.stopImmediatePropagation(); if(LEARN[a-1]) setMode("learn",[a-1,b-1]); } else route(h); });
  LEARN=lessons; startApp(id,lessons); LEARN=LESSONS; PLANS=COURSE.plans; document.body.classList.add("course"); follow();
  $(".brand").insertAdjacentHTML("afterend",`<nav class="tabs" aria-label="화면">${TABS.filter(([k])=>!(k==="plan"&&!PLANS.length||k==="sheet"&&!COURSE.sheet)).map(([k,t])=>`<button type="button" data-tab="${k}">${t}</button>`).join("")}</nav>`);
  $(".top .sp").insertAdjacentHTML("afterend",`<div class="find"><input type="text" id="find" placeholder="레슨 검색" aria-label="레슨 검색" autocomplete="off" spellcheck="false"><ul id="found" hidden></ul></div>`);
  $(".main").insertAdjacentHTML("afterend",`<div class="page" id="page" hidden></div>`); $(".tabs [data-tab=learn]").setAttribute("aria-current","page");
  $(".tabs").onclick=e=>{ const b=e.target.closest("[data-tab]"); if(b) setMode(b.dataset.tab); };
  $("#side").addEventListener("click",e=>{ const b=e.target.closest("[data-chap]"); if(!b) return; const c=+b.dataset.chap; openCh.has(c)?openCh.delete(c):openCh.add(c); side(); $(`[data-chap="${c}"]`).focus(); });
  const jump=e=>{ const b=e.target.closest("[data-go]"); if(!b) return false; const [l,s]=b.dataset.go.split(":"); openLesson(l,+s||1); return true; };
  $("#page").addEventListener("click",e=>{ if(jump(e)) return; const b=e.target.closest("button"); if(!b) return; if(b.dataset.ans!==undefined){ ex.got[ex.at]=+b.dataset.ans; examPage(); $("[data-nextq]")?.focus({preventScroll:true}); } else if("nextq" in b.dataset){ ex.at++; examPage(); } else if("newx" in b.dataset){ newExam(ex.ch); examPage(); } else if(b.dataset.ch!==undefined){ newExam(+b.dataset.ch); examPage(); } });
  $("#page").addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.matches("a[data-go]")) jump(e); });
  makeIndex(); const f=$("#find"), ul=$("#found"); let got=[];
  const list=()=>{ const q=f.value.trim(); got=q?hits(q):[]; ul.hidden=!q; ul.innerHTML=got.length?got.map((g,i)=>`<li><button type="button" data-hit="${i}">${g.t}<small>${g.s}</small></button></li>`).join(""):`<li><p>찾는 내용이 없어요. 다른 낱말로 찾아보세요.</p></li>`; };
  const pick=i=>{ const g=got[i]; if(!g) return; f.value=""; ul.hidden=true; f.blur(); setMode(g.m,g.at); };
  f.oninput=list; f.onfocus=list; f.onkeydown=e=>{ if(e.key==="Enter") pick(0); if(e.key==="Escape"){ ul.hidden=true; f.blur(); } if(e.key==="ArrowDown"){ e.preventDefault(); ul.querySelector("button")?.focus(); } };
  ul.onclick=e=>{ const b=e.target.closest("[data-hit]"); if(b) pick(+b.dataset.hit); }; ul.onkeydown=e=>{ const b=e.target.closest("li"); if(e.key==="ArrowDown") b.nextElementSibling?.firstChild.focus?.(); if(e.key==="ArrowUp") (b.previousElementSibling?.firstChild||f).focus(); if(/^Arrow/.test(e.key)){ e.preventDefault(); e.stopPropagation(); } if(e.key==="Escape"){ ul.hidden=true; f.focus(); ul.hidden=true; } };
  addEventListener("pointerdown",e=>{ if(!e.target.closest(".find")) ul.hidden=true; });
  route(h0);
}
