"use strict";
/* 폰 버전 도우미. 맨 뒤에서 불러와요. 앱과 앱 모음으로 가는 링크를 폰 버전(m.html)으로 바꾸고, 앱 모음에 분야 바로 가기를 붙여요. */
(()=>{
const q=s=>document.querySelector(s), HOME=!!q("#mine");
const known=id=>APPS.some(a=>a.id===id);
// 우리 앱으로 가는 링크만 바꿔요. 바깥 사이트(Dilum Sanjaya의 앱 등)와 전체 사이트 목록은 그대로예요.
const root=new URL(HOME?"./":"../",location.href).href;
function phone(href){
  const u=new URL(href,location.href), here=u.origin+u.pathname; if(u.protocol!==location.protocol||!u.href.startsWith(root)) return null;
  const rest=u.href.slice(root.length).split(/[?#]/)[0], m=rest.match(/^(?:([a-z0-9]+)\/)?(?:index\.html)?$/);
  if(!m||m[1]&&!known(m[1])) return null; return root+(m[1]?m[1]+"/":"")+"m.html"+u.hash;
}
const fix=e=>{ const a=e.target.closest?.("a[href]"); if(!a) return; const to=phone(a.getAttribute("href")); if(to) a.href=to; };
for(const t of ["pointerdown","focusin","click"]) addEventListener(t,fix,true);

/* ───── 읽어 주기가 폰에서 끊기지 않게 ─────
   안드로이드의 음성은 PC와 달라요. pause()가 '잠깐 멈춤'이 아니라 '끝'이고, cancel() 바로 뒤의 speak()를 삼키기도 하고, 끝났다는 신호 없이 멈추기도 해요.
   그래서 extras.js가 쓰는 speechSynthesis를 감싸서, 문장 하나씩 지켜보다가 끊기면 그 문장부터 다시 읽어요. */
const SS=window.speechSynthesis;
if(SS&&!HOME){
  const speak=SS.speak.bind(SS), cancel=SS.cancel.bind(SS), now=()=>performance.now();
  let cur=null, cut=-1e9, pace=180, starts=true; // pace: 한 글자를 읽는 데 걸리는 시간(ms). 읽으면서 맞춰 가요
  const off=c=>{ clearTimeout(c.t); clearTimeout(c.g); c.u=null; };
  const guard=(c,ms)=>{ clearTimeout(c.g); c.g=setTimeout(()=>{ if(cur===c) again(c); },ms); };
  const finish=(c,e)=>{ off(c); cur=null; c.of.onend?.(e); };
  const again=(c,e)=>{ if(++c.n>3) return finish(c,e); if(c.on) pace=Math.min(400,pace*1.3); off(c); cancel(); attempt(c,300); };
  const limit=c=>(pace*c.of.text.length/(c.of.rate||1)*1.6+2500)*(1+c.n*.5);
  function attempt(c,wait){ c.t=setTimeout(()=>{ if(cur!==c) return;
    const o=c.of, u=c.u=new SpeechSynthesisUtterance(o.text), mine=()=>cur===c&&c.u===u; u.lang=o.lang; u.rate=o.rate; if(o.voice) u.voice=o.voice; c.on=0;
    u.onstart=()=>{ if(mine()){ c.on=now(); guard(c,limit(c)); } };
    u.onend=e=>{ if(!mine()) return; if(!c.on) starts=false; else if(o.text.length>14) pace=Math.max(90,Math.min(400,pace*.6+(now()-c.on)*(o.rate||1)/o.text.length*.4)); finish(c,e); };
    u.onerror=e=>{ if(!mine()) return; again(c,e); };
    speak(u); guard(c,starts?4000:limit(c)+2000);
  },wait); }
  SS.pause=SS.resume=()=>{};
  SS.cancel=()=>{ const c=cur; cur=null; if(c){ off(c); if(c.on) cut=now(); } cancel(); };
  SS.speak=o=>{ if(cur) off(cur); cur={of:o,n:0}; attempt(cur,Math.max(0,300-(now()-cut))); };
}

if(!HOME){ const a=q('.top a.tbtn'); if(a){ a.classList.add("home"); a.textContent="←"; a.setAttribute("aria-label","앱 모음으로"); a.href=root+"m.html"; } return; }

/* ───── 앱 모음 ───── */
// 분야 바로 가기: 앱이 많아서 한참 내려가야 하니까, 위에 붙어 다니는 단추로 건너뛰어요
const jump=document.createElement("nav"); jump.className="jump"; jump.setAttribute("aria-label","분야 바로 가기");
jump.innerHTML=[...new Set(APPS.map(a=>a.group))].map(g=>`<button type="button">${g}</button>`).join("");
q("#roads").before(jump);
jump.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const h=[...document.querySelectorAll("#mine .sec h2")].find(h=>h.textContent===b.textContent); h?.parentNode.scrollIntoView(); };
q("#q").addEventListener("input",()=>jump.hidden=!!q("#q").value.trim());
// '오늘의 한 레슨'은 extras.js가 웹 버전으로 보내니, 여기서 먼저 받아 폰 버전으로 보내요 (고르는 방법은 같아요)
const doneOf=a=>{ try{ return JSON.parse(localStorage.getItem(`il-${a.id}-done`)||"[]").length; }catch(e){ return 0; } };
addEventListener("click",e=>{ if(!e.target.closest('.xday [data-h="pick"]')) return;
  const open=APPS.filter(a=>!a.soon&&doneOf(a)<a.lessons.length), started=open.filter(doneOf), pool=started.length?started:open; if(!pool.length) return;
  e.stopImmediatePropagation(); const a=pool[Math.floor(Math.random()*pool.length)]; location.href=`${a.id}/m.html#${doneOf(a)+1}-1`; },true);
})();
