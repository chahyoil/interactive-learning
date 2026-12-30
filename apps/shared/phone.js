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
