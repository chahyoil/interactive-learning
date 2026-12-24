"use strict";
/* 입체 레슨 엔진. 레슨 파일은 단계마다 "무엇이 어디 있는지"만 적고, 움직임은 여기서 이어 줘요.
   장면(scene)이 돌려주는 값:
     B 상자  {id,x,y,z,w,d,h, face 앞면 글자, top 윗면 글자, tone, grow, delay, hit}
       tone: acc 강조 · sun 노랑 · dark · bad 고장 · ghost 점선 + thin 얇은 테두리 · mono 코드 글꼴
       모양을 바꾸려면 p(윤곽, -.5~.5로 맞춘 점들)와 axis(밀어낸 방향 z/y/x)를 줘요. 원기둥은 {...CYL}, 바퀴는 {...WHEEL}.
       rot(라디안)으로 돌려요. prism()과 rod()는 실제 좌표로 윤곽을 만들어 줘요.
     L 이름표 {id,x,y,z,dy,text,tone}
     A 곡선  {id,from,to,w}
     W 선    [[x,y,z],…] 점선, 또는 {p:[[x,y,z],…]} / {from,to 상자 id} + {tone:"solid|acc|sun|bad|mute|thick", arrow:1, over:1 상자 위에}
     V 카메라에 꼭 넣을 점 [[x,y,z],…] (계속 움직이는 장면에서 화면이 흔들리지 않게)
   같은 id는 같은 물건이라, 단계가 바뀌면 새 자리로 움직여요.
   단계에 auto:["동작",ms]를 주면 들어올 때 저절로 재생돼요. 동작(acts)이 false를 돌려주면 멈춰요. */

/* ───────── 레슨 파일에서 쓰는 도우미 ───────── */
const $=q=>document.querySelector(q), NS="http://www.w3.org/2000/svg", C=Math.cos(Math.PI/6);
const P=(x,y,z=0)=>[(x-y)*C,(x+y)/2-z], pts=a=>a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
const mctx=document.createElement("canvas").getContext("2d");
const FONT='"Pretendard Variable","Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
const textW=(t,size=21,weight=800)=>{ mctx.font=`${weight} ${size}px ${FONT}`; return mctx.measureText(t).width; };
const softmax=(v,T=1)=>{ const m=Math.max(...v), e=v.map(x=>Math.exp((x-m)/T)), s=e.reduce((a,b)=>a+b); return e.map(x=>x/s); };
const pct=p=>p===0?"0%":p===1?"100%":p<.01?"1% 미만":p>=.995?"99% 초과":Math.round(p*100)+"%";
const show=t=>/[가-힣A-Za-z0-9]/.test(t)?t:`‘${t}’`;
const pickBy=p=>{ let r=Math.random(), i=0; while(i<p.length-1&&(r-=p[i])>0) i++; return i; };
const argmax=a=>a.indexOf(Math.max(...a));

// 토큰을 한 줄로 놓기. items: ["글자"] 또는 [{t,w,tone}]
function row(items,{gap=12,x=0,y=-27,z=0,h=46,d=54,id="tok"}={}){
  const ts=items.map(t=>typeof t==="string"?{t}:t).map(t=>({...t,w:t.w||Math.max(48,Math.ceil(textW(t.t))+32)}));
  let at=x-ts.reduce((a,t)=>a+t.w+gap,-gap)/2;
  return ts.map((t,i)=>{ const b={id:id+i,x:at,y,z,w:t.w,d,h,face:t.t,tone:t.tone||""}; at+=t.w+gap; return b; });
}
const above=(b,text,o={})=>({id:"p_"+b.id,x:b.x+b.w/2,y:b.y+b.d/2,z:b.z+b.h,dy:-26,text,...o});
// 확률 막대: 오른쪽 끝 막대의 가운데가 right에 오도록
function podium(names,p,{right=240,y=50,id="c",best=argmax(p),label,sp=112}={}){
  const x0=right-39-(names.length-1)*sp, B=[], L=[];
  names.forEach((t,i)=>{ const b={id:`${id}_${i}`,x:x0+i*sp,y,z:0,w:78,d:64,h:10+p[i]*210,tone:i===best?"acc":"",delay:i*60,grow:1}; B.push(b); L.push(above(b,label?label(t,i):`${show(t)} ${pct(p[i])}`,{tone:i===best?"":"mute"})); });
  return {B,L};
}
// 상자 위에 작은 막대 여러 개
const bars=(b,vals,{unit=1,tones=["acc"],d=18,delay=0}={})=>vals.map((v,j)=>{ const m=8,bw=(b.w-m*2)/vals.length; return {id:`bar_${b.id}_${j}`,x:b.x+m+j*bw,y:b.y+(b.d-d)/2,z:b.z+b.h,w:bw-3,d,h:Math.max(1,v*unit),tone:tones[j%tones.length]+" thin",delay:delay+j*25,grow:1}; });

const between=(id,a,b,text,o={})=>({id,x:(a.x+a.w/2+b.x+b.w/2)/2,y:(a.y+a.d/2+b.y+b.d/2)/2,z:(a.z+b.z)/2,dy:0,text,...o});

// 모양: 윤곽을 밀어낸 기둥
const circleP=(n=40)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*2*Math.PI)/2,Math.sin(i/n*2*Math.PI)/2]);
const gearP=(teeth,depth=.16)=>Array.from({length:teeth*4},(_,i)=>{ const k=i%4, a=(Math.floor(i/4)+[0,.16,.5,.66][k])/teeth*2*Math.PI, r=(k===1||k===2)?.5:.5-depth; return [Math.cos(a)*r,Math.sin(a)*r]; });
const CYL={axis:"z",p:circleP()}, WHEEL={axis:"y",p:circleP()};
// 실제 좌표 윤곽 → 기둥. axis "y": 점은 [x,z], y부터 두께 t만큼. axis "z": 점은 [x,y], z부터 높이 t만큼.
function prism(id,pt,{axis="y",y=0,z=0,t=20,...o}={}){
  const a=pt.map(q=>q[0]), b=pt.map(q=>q[1]), x0=Math.min(...a), w=Math.max(.1,Math.max(...a)-x0), b0=Math.min(...b), s=Math.max(.1,Math.max(...b)-b0);
  const p=pt.map(q=>[(q[0]-x0)/w-.5,(q[1]-b0)/s-.5]);
  return axis==="y"?{id,x:x0,y,z:b0,w,d:t,h:s,axis,p,...o}:{id,x:x0,y:b0,z,w,d:s,h:t,axis,p,...o};
}
const rod=(id,[x1,z1],[x2,z2],{width=16,...o}={})=>{ const L=Math.hypot(x2-x1,z2-z1)||1, n=[-(z2-z1)/L*width/2,(x2-x1)/L*width/2]; return prism(id,[[x1+n[0],z1+n[1]],[x2+n[0],z2+n[1]],[x2-n[0],z2-n[1]],[x1-n[0],z1-n[1]]],o); };

// 조작 상자
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// 재생 단추: ms마다 acts[name](S,지난 초)를 불러요. ms가 16이면 부드럽게 계속 움직여요.
const playBtn=(name,text,ms=700,plain)=>`<button class="btn pick${plain?" plain":""}" type="button" data-play="${name}" data-ms="${ms}">${playing?.name===name?"❚❚ 멈추기":"▶ "+text}</button>`;
// 터미널: lines=[{c:"cmd|out|err|note",t}]. 엔터를 치면 acts[name](S,입력한 글)
const term=(lines,name,prompt="$")=>`<div class="term"><div class="log">${lines.map(l=>`<div class="${l.c}">${l.c==="cmd"?`<i>${esc(l.p||prompt)}</i> `:""}${esc(l.t)}</div>`).join("")}</div><form data-run="${name}"><i>${esc(prompt)}</i><input type="text" aria-label="명령어 입력" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div>`;
const chips=(label,name,list)=>`<div class="lb">${label}</div><div class="picks code">${list.map(t=>`<button type="button" data-run="${name}" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
const editor=(label,key,text,rows=5)=>`<label for="e_${key}">${label}</label><textarea id="e_${key}" data-key="${key}" rows="${rows}" spellcheck="false" autocapitalize="off">${esc(text)}</textarea>`;
const ctl=s=>`<div class="ctl">${s}</div>`;
const picks=(label,key,opts,cur)=>`<div class="lb">${label}</div><div class="picks">${opts.map((t,i)=>`<button type="button" data-set="${key}" data-val="${i}" aria-pressed="${i===cur}">${t}</button>`).join("")}</div>`;
const range=(label,key,val,min,max,step,out,l,r)=>`<label for="r_${key}">${label} <output>${out}</output></label><input id="r_${key}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><div class="ends"><span>${l}</span><span>${r}</span></div>`;
const act=(name,text,plain)=>`<button class="btn pick${plain?" plain":""}" type="button" data-act="${name}">${text}</button>`;
const table=(head,rows)=>`<table class="calc"><tr>${head.map(t=>`<th>${t}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(t=>`<td>${t}</td>`).join("")}</tr>`).join("")}</table>`;

/* ───────── 화면 틀 ───────── */
let LESSONS=[], APP={}, li=0, cur=null, S={}, done=new Set();
function shell(){
  document.body.innerHTML=`
<header class="top">
  <svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><g stroke="#23211d" stroke-width="2" stroke-linejoin="round"><path d="M16 3 28 9.5 16 16 4 9.5Z" fill="var(--sun-l)"/><path d="M4 9.5 16 16V29L4 22.5Z" fill="var(--acc-l)"/><path d="M28 9.5 16 16V29L28 22.5Z" fill="var(--acc)"/></g></svg>
  <div class="brand">${APP.brand}</div><div class="sp"></div>
  <a class="tbtn" href="../index.html">← 앱 모음</a><button class="tbtn" id="theme" type="button"></button>
</header>
<div class="main">
  <nav class="card side" aria-label="레슨 목록"><h2>레슨 <span id="ndone"></span></h2><div id="side"></div></nav>
  <main class="card center">
    <div class="head"><select id="pickLesson" aria-label="레슨 고르기"></select><h1 id="title"></h1><p id="sub"></p></div>
    <div class="stage" id="stage">
      <svg class="scene" id="svg" role="img" aria-label="레슨 그림">
        <defs><radialGradient id="fade"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
          <mask id="gm" maskUnits="userSpaceOnUse" x="-900" y="-560" width="1800" height="1120"><ellipse rx="760" ry="430" fill="url(#fade)"/></mask>
          <filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>
        <g class="grid" id="grid" mask="url(#gm)"></g><g class="shade" id="shade" filter="url(#blur)"></g>
        <g id="wires"></g><g id="boxes"></g><g id="arcs"></g><g id="pills"></g>
      </svg>
      <dl class="hud" id="hud"></dl><p class="legend" id="legend"></p>
      <button class="tbtn replay" id="replay" type="button">↻ 다시 보기</button>
      <button class="tbtn zoom" id="zoom" type="button" aria-pressed="false">크게</button>
    </div>
    <ol class="steps" id="steps"></ol>
  </main>
  <aside class="right">
    <section class="card talk">
      <div class="meta"><span id="count"></span><span class="kind" id="kind"></span></div>
      <div class="body" id="body" aria-live="polite"></div>
      <div class="nav"><button class="btn" id="prev" type="button" aria-label="이전 단계">←</button><button class="btn go" id="next" type="button"></button></div>
      <p class="keys">← → 단계 이동 · R 다시 보기</p>
    </section>
    <section class="card goals"><h3>배울 내용</h3><ul id="goals"></ul></section>
  </aside>
</div>`;
  for(let i=-700;i<=700;i+=50) for(const [a,b] of [[P(i,-700),P(i,700)],[P(-700,i),P(700,i)]]){ const l=el("line","",$("#grid")); l.setAttribute("x1",a[0]);l.setAttribute("y1",a[1]);l.setAttribute("x2",b[0]);l.setAttribute("y2",b[1]); }
}

/* ───────── 그리기 엔진 ───────── */
const el=(n,c,par)=>{const e=document.createElementNS(NS,n); if(c)e.setAttribute("class",c); if(par)par.append(e); return e;};
const calm=matchMedia("(prefers-reduced-motion:reduce)"), ease=t=>1-Math.pow(1-t,3);
const objs=new Map(); let wires=[], arcs=[], cam=null, raf=0, pillK=1, quick=null;
const NUM={box:["x","y","z","w","d","h","o","rot"], pill:["x","y","z","dy","o"]};

function make(type,id){
  const o={type,id,g:el("g",type,$(type==="box"?"#boxes":"#pills"))};
  if(type==="box"){ o.sh=el("polygon","",$("#shade")); for(const k of ["sil","l","r","t"]) o[k]=el("path",k,o.g); o.ft=el("text","f",o.g); o.tt=el("text","u",o.g); }
  else { o.rc=el("rect","",o.g); o.tx=el("text","",o.g); }
  objs.set(type+id,o); return o;
}
function aim(o,to,now,delay=0,dur=720){ o.from={...o.cur}; o.to=to; o.t0=now+delay; o.dur=calm.matches||quick<20&&quick!==null?0:Math.min(dur,quick??dur); }
function apply(sc,now){
  const keep=new Set();
  for(const [type,list] of [["box",sc.B||[]],["pill",sc.L||[]]]) for(const d of list){
    const key=type+d.id, to={rot:0,...d,o:1}; keep.add(key);
    let o=objs.get(key);
    if(!o){ o=make(type,d.id); o.cur={...to,o:0,z:d.z+(type==="pill"?14:d.grow?0:46)}; if(d.grow) o.cur.h=1; }
    aim(o,to,now,calm.matches||quick!==null?0:(o.cur.o===0?(d.delay||0)+(type==="pill"?260:60):0)); o.dead=false;
    const g=o.g;
    if(type==="box"){ g.setAttribute("class","box "+(d.tone||"")+(d.hit?" hit":"")); g.onclick=d.hit?()=>{ S[d.hit[0]]=d.hit[1]; cur.changed?.(S,d.hit[0]); draw(); }:null; o.d=d; o.ft.textContent=d.face||""; o.tt.textContent=d.top||""; }
    else{ g.setAttribute("class","pill "+(d.tone||"")); o.tx.textContent=d.text; o.tx.setAttribute("font-size",15); const w=textW(d.text,15,700)+24; o.w=w; for(const [k,v] of Object.entries({x:-w/2,y:-14,width:w,height:28,rx:14})) o.rc.setAttribute(k,v); }
  }
  for(const [k,o] of objs) if(!keep.has(k)&&!o.dead){ o.dead=true; aim(o,{...o.cur,o:0},now,0,260); }
  $("#wires").replaceChildren(); $("#arcs").replaceChildren();
  wires=(sc.W||[]).map(w=>{ if(Array.isArray(w)) w={p:w}; const par=$(w.over?"#arcs":"#wires"), c="wire "+(w.tone||""); return {...w,e:el("polyline",c,par),a:w.arrow?el("polyline",c+" head",par):null,s:w.p&&w.p.map(q=>P(...q))}; }); arcs=(sc.A||[]).map(a=>({...a,p:el("path","arc",$("#arcs")),f:el("path","flow",$("#arcs"))}));
  // 카메라: 이번 장면이 모두 들어오도록
  const q=[], at=Object.fromEntries(sc.B.map(b=>[b.id,b]));
  for(const b of sc.B) for(const x of [b.x,b.x+b.w]) for(const y of [b.y,b.y+b.d]) for(const z of [b.z,b.z+b.h]) q.push(P(x,y,z));
  for(const p of [...(sc.V||[]),...wires.flatMap(w=>w.p||[])]) q.push(P(...p));
  for(const a of sc.A||[]){ const n=curve(at[a.from],at[a.to]); for(let t=0;t<=1;t+=.1) q.push([0,1].map(k=>(1-t)**3*n[0][k]+3*(1-t)**2*t*n[1][k]+3*(1-t)*t*t*n[2][k]+t**3*n[3][k])); }
  if(cam&&quick!==null&&quick<20){ fonts(); if(!raf) raf=requestAnimationFrame(tick); return; }
  const fit=k=>{
    const all=q.slice(); for(const l of sc.L||[]){ const [x,y]=P(l.x,l.y,l.z), w=(textW(l.text,15,700)/2+14)*k; all.push([x-w,y+l.dy-16*k],[x+w,y+l.dy+16*k]); }
    const xs=all.map(p=>p[0]), ys=all.map(p=>p[1]), r=$("#stage").getBoundingClientRect(), hudH=$("#hud").offsetHeight+16, ar=r.width/Math.max(1,r.height-hudH-34);
    let w=Math.max(...xs)-Math.min(...xs)+40, h=Math.max(...ys)-Math.min(...ys)+36; w=Math.max(w,h*ar,Math.min(660,r.width)); h=w/ar;
    const u=w/r.width; return {u,x:(Math.max(...xs)+Math.min(...xs))/2-w/2,y:(Math.max(...ys)+Math.min(...ys))/2-h/2-hudH*u,w,h:r.height*u};
  };
  pillK=Math.min(1.5,Math.max(1,fit(1).u/1.1)); const to=fit(pillK);
  cam={from:cam?{...cam.cur}:to,to,cur:cam?cam.cur:{...to},t0:now,dur:cam&&!calm.matches?800:0}; fonts();
  if(!raf) raf=requestAnimationFrame(tick);
}
// 글자 크기. 휴대폰에서는 상자에 들어가는 만큼 키우고, 그래도 작으면 "크게" 단추를 보여 줘요.
function fonts(){
  const u=cam.to.u, small=narrow.matches; let least=99;
  for(const o of objs.values()) if(o.type==="box"&&!o.dead) for(const [e,base,w,h] of [[o.ft,o.d.fs||21,o.d.axis==="x"?o.d.d:o.d.w,o.d.h],[o.tt,o.d.ts||20,o.d.w,o.d.d]]){
    e.setAttribute("font-size",base); if(!small||!e.textContent) continue;
    let z=base; if(base<10*u){ z=Math.max(base,Math.min(10*u,h*.9,base*(w-10)/Math.max(1,e.getComputedTextLength()))); e.setAttribute("font-size",z.toFixed(1)); }
    least=Math.min(least,z/u);
  }
  const b=$("#zoom"); b.hidden=least>=8; if(b.hidden&&zoomed) setZoom(false);
}
// 두 배 남짓 키운 그림을 손가락으로 끌어서 봐요
let zoomed=false, pan=[0,0];
// 숫자 뒤의 말끝을 읽는 소리에 맞춰요 (30이에요, 75예요). 분수, 거듭제곱, GPT-3 같은 이름은 그대로 둬요.
const numEnding=h=>h.replace(/([\d.,]*\d)((?:<\/b>)?)(이에요|예요|(?:으로|은|는|이|가|을|를|과|와|로)(?=\s))/g,(m,n,b,j,at)=>{
  if(/[-^\/A-Za-z]/.test(h[at-1]||"")) return m;
  const d=n.at(-1), pair=[["이에요","예요"],["은","는"],["이","가"],["을","를"],["과","와"]].find(p=>p.includes(j));
  return n+b+(pair?pair["013678".includes(d)?0:1]:"036".includes(d)?"으로":"로");
});
function setZoom(on){ zoomed=on; pan=[0,0]; const b=$("#zoom"); b.setAttribute("aria-pressed",on); b.textContent=on?"작게":"크게"; $("#stage").classList.toggle("big",on); view(); }
function view(){
  if(!cam) return; let {x,y,w,h}=cam.cur;
  if(zoomed){ const k=1/2.2, lim=(1-k)/2; pan=[Math.max(-lim*w,Math.min(lim*w,pan[0])),Math.max(-lim*h,Math.min(lim*h,pan[1]))]; x+=w*lim+pan[0]; y+=h*lim+pan[1]; w*=k; h*=k; }
  $("#svg").setAttribute("viewBox",`${x} ${y} ${w} ${h}`);
}
const curve=(f,t)=>{ const s=P(f.x+f.w/2,f.y+f.d/2,f.z+f.h+58), e=P(t.x+t.w/2,t.y+t.d/2,t.z+t.h+70), lift=60+Math.abs(s[0]-e[0])*.32; return [s,[s[0],s[1]-lift],[e[0],e[1]-lift],e]; };
// 윤곽을 axis 방향으로 밀어낸 기둥의 보이는 면. 보는 방향은 (1,1,1)이에요.
function extrude(c,h){
  const ax=c.axis||"z", cs=Math.cos(c.rot), sn=Math.sin(c.rot), [su,sv,lo,hi]=ax==="z"?[c.w,c.d,c.z,c.z+h]:ax==="y"?[c.w,h,c.y,c.y+c.d]:[c.d,h,c.x,c.x+c.w];
  const cx=c.x+c.w/2, cy=c.y+c.d/2, cz=c.z+h/2, at=([u,v],e)=>ax==="z"?P(cx+u,cy+v,e):ax==="y"?P(cx+u,e,cz+v):P(e,cy+u,cz+v);
  let a=c.p.map(([u,v])=>[u*su*cs-v*sv*sn,u*su*sn+v*sv*cs]), area=0; a.forEach((p,i)=>{ const q=a[(i+1)%a.length]; area+=p[0]*q[1]-q[0]*p[1]; }); if(area<0) a=a.reverse();
  const front=a.map(p=>at(p,hi)), m={t:[],l:[],r:[]}, [cap,far,near]=ax==="z"?["t","r","l"]:ax==="y"?["l","r","t"]:["r","l","t"];
  a.forEach((p,i)=>{ const q=a[(i+1)%a.length], nu=q[1]-p[1], nv=p[0]-q[0]; if(nu+nv>1e-6) m[nv>=nu?near:far].push([at(p,hi),at(q,hi),at(q,lo),at(p,lo)]); });
  m.sil=[front,...m[near],...m[far]]; m[cap]=[front]; return m;
}
const before=(a,b)=>{ let m=0,n=0; for(const [p,s] of [["x","w"],["y","d"],["z","h"]]){ if(a[p]+a[s]<=b[p]+1) m=1; else if(b[p]+b[s]<=a[p]+1) n=1; } return m&&!n; };
function tick(){
  const now=performance.now(); let busy=false; raf=0;
  for(const [k,o] of objs){
    const t=o.dur?Math.min(1,Math.max(0,(now-o.t0)/o.dur)):1, e=ease(t);
    o.cur={...o.to}; for(const n of NUM[o.type]) o.cur[n]=o.from[n]+(o.to[n]-o.from[n])*e;
    if(t<1) busy=true; else if(o.dead){ o.g.remove(); o.sh?.remove(); objs.delete(k); }
  }
  const bx=[...objs.values()].filter(o=>o.type==="box");
  for(const {cur:c,sil,l,r,t,g,sh,ft,tt} of bx){
    const {x,y,z,w,d}=c, h=Math.max(.5,c.h), X=x+w, Y=y+d, T=z+h, m=c.p?extrude(c,h):{
      sil:[[P(x,y,T),P(X,y,T),P(X,y,z),P(X,Y,z),P(x,Y,z),P(x,Y,T)]], t:[[P(x,y,T),P(X,y,T),P(X,Y,T),P(x,Y,T)]], l:[[P(x,Y,T),P(X,Y,T),P(X,Y,z),P(x,Y,z)]], r:[[P(X,Y,T),P(X,y,T),P(X,y,z),P(X,Y,z)]]};
    for(const [e,k] of [[sil,"sil"],[t,"t"],[l,"l"],[r,"r"]]) e.setAttribute("d",m[k].map(a=>"M"+pts(a)+"Z").join(""));
    g.setAttribute("opacity",c.o);
    const ground=z<50&&!String(c.tone).includes("ghost"); sh.setAttribute("points",pts(c.p&&(c.axis||"z")==="z"?c.p.map(([u,v])=>{ const a=u*(c.w+10), b=v*(c.d+10), q=Math.cos(c.rot), s=Math.sin(c.rot); return P(x+c.w/2+11+a*q-b*s,y+c.d/2+11+a*s+b*q); }):[P(x+6,y+6),P(X+16,y+6),P(X+16,Y+16),P(x+6,Y+16)])); sh.setAttribute("opacity",ground?.2*c.o*(1-z/50):0);
    const q=P(x+w/2,y+d/2,T), f=c.axis==="x"?P(X,y+d/2,z+h/2):c.axis==="z"?P(x+w/2+w*.354,y+d/2+d*.354,z+h/2):P(x+w/2,Y,z+h/2), n=a=>a.map(v=>v.toFixed(3)).join(" ");
    ft.setAttribute("transform",`matrix(${n([...(c.axis==="x"?[C,-.5,0,1]:c.axis==="z"?[1,0,0,1]:[C,.5,0,1]),...f])})`); tt.setAttribute("transform",`matrix(${n([C,.5,-C,.5,...q])})`);
  }
  // 뒤에 있는 상자부터 그리기
  const out=[], seen=new Set(), base=bx.slice().sort((a,b)=>(a.cur.x+a.cur.y+a.cur.z)-(b.cur.x+b.cur.y+b.cur.z));
  const visit=o=>{ if(seen.has(o))return; seen.add(o); for(const p of base) if(p!==o&&!seen.has(p)&&before(p.cur,o.cur)) visit(p); out.push(o); }; base.forEach(visit);
  const par=$("#boxes"); out.forEach((o,i)=>{ if(par.children[i]!==o.g) par.insertBefore(o.g,par.children[i]||null); });
  for(const o of objs.values()) if(o.type==="pill"){ const [x,y]=P(o.cur.x,o.cur.y,o.cur.z); o.g.setAttribute("transform",`translate(${x} ${y+o.cur.dy}) scale(${pillK})`); o.g.setAttribute("opacity",o.cur.o); }
  for(const w of wires){
    let s=w.s; if(!s){ const f=objs.get("box"+w.from)?.cur, t=objs.get("box"+w.to)?.cur; if(!f||!t) continue; s=[f,t].map(b=>P(b.x+b.w/2,b.y+b.d/2,b.z+(w.z??2))); }
    w.e.setAttribute("points",pts(s));
    if(w.a){ const a=s.at(-2), b=s.at(-1), k=w.s?1:.56, e=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], g=Math.atan2(b[1]-a[1],b[0]-a[0]); w.a.setAttribute("points",pts([2.6,0,-2.6].map(v=>v?[e[0]+Math.cos(g+v)*13,e[1]+Math.sin(g+v)*13]:e))); }
  }
  for(const a of arcs){ const f=objs.get("box"+a.from)?.cur, t=objs.get("box"+a.to)?.cur; if(!f||!t) continue;
    const n=curve(f,t), d=`M${n[0]} C${n[1]} ${n[2]} ${n[3]}`; a.p.setAttribute("d",d); a.f.setAttribute("d",d); a.p.setAttribute("stroke-width",3+a.w*22); }
  const ct=cam.dur?Math.min(1,(now-cam.t0)/cam.dur):1, ce=ease(ct); for(const k of "xywh") cam.cur[k]=cam.from[k]+(cam.to[k]-cam.from[k])*ce; if(ct<1) busy=true;
  view();
  if(busy) raf=requestAnimationFrame(tick);
}

/* ───────── 확인 문제 ─────────
   앱 폴더에 quiz.js가 있으면 레슨 끝에 "확인" 단계를 하나 더 붙여요.
   const QUIZ={레슨 id:[{q:"물음",a:["정답","오답","오답"],s:관련 단계(1부터),why:"까닭"},…]}  정답을 맨 앞에 쓰면 화면에서는 섞여 나와요. */
const mixed=(q,a)=>{ let h=7; for(const ch of q) h=(h*31+ch.charCodeAt(0))%9973; return a.map((_,i)=>i).sort((x,y)=>(h*(x+3)*37)%101-(h*(y+3)*37)%101); };
function withQuiz(l,qs){
  if(!qs?.length) return l;
  const n=l.steps.length, ok=(S,i)=>S._a[i]===0, right=S=>qs.filter((_,i)=>ok(S,i)).length, reset=S=>Object.assign(S,{_i:0,_a:qs.map(()=>-1),_pick:-1});
  const live=S=>{ const q=qs[S._i], a=S._a[S._i]; return `<div class="ctl">${qs.length>1?picks("몇 번 문제","_i",qs.map((_,i)=>`${i+1}번${S._a[i]<0?"":ok(S,i)?" ✓":" ✗"}`),S._i):""}</div><p class="sentence">${q.q}</p><div class="opts">${mixed(q.q,q.a).map(i=>`<button type="button" data-set="_pick" data-val="${i}" aria-pressed="${a===i}" class="${a===i?(i?"no":"yes"):""}">${q.a[i]}</button>`).join("")}</div>${a<0?"":`<div class="real"><b>${a?"다시 생각해 봐요":"맞아요"}</b>${a?`${q.s}단계 ‘${l.steps[q.s-1].n}’에 답이 있어요.`:q.why}</div>${a?`<button type="button" class="btn back" data-step="${q.s-1}">← ${q.s}단계로 가서 보기</button>`:""}`}`; };
  const scene=S=>({B:qs.map((_,i)=>({id:"quiz"+i,x:-55*qs.length+i*110,y:-42,z:0,w:84,d:84,h:ok(S,i)?96:44,face:String(i+1),fs:30,tone:S._a[i]<0?(i===S._i?"sun":""):ok(S,i)?"acc":"bad",hit:["_i",i]})),L:[{id:"quizNow",x:-55*qs.length+S._i*110+42,y:0,z:ok(S,S._i)?96:44,dy:-44,text:S._a[S._i]<0?"?":ok(S,S._i)?"맞아요":"다시"}],V:[[0,0,170]]});
  return {...l,quiz:1,init:()=>reset(l.init()),enter:S=>{ if(S.step===n) reset(S); else l.enter?.(S); },changed:(S,k)=>{ if(k==="_pick") S._a[S._i]=S._pick; else if(k!=="_i") l.changed?.(S,k); },
    hud:S=>S.step===n?[["맞힌 문제",`${right(S)} / ${qs.length}`,1]]:l.hud(S),
    steps:[...l.steps,{n:"확인",k:"확인 문제",h:"잘 배웠는지 확인해 봐요",b:"",c:live,scene,legend:"맞힌 문제는 기둥이 높아져요."}]};
}

/* ───────── 설명과 조작 ───────── */
const step=()=>cur.steps[S.step];
function panel(){
  const s=step(), all=cur.steps, last=S.step===all.length-1, nl=LESSONS[li+1];
  $("#body").innerHTML=numEnding(`<h2>${s.h}</h2>${s.b}${s.c?`<div id="live">${s.c(S)}</div>`:""}${s.r?`<div class="real"><b>${cur.real||(/^(llm|dl)$/.test(APP.id)?"실제 모델에서는":"실제로는")}</b>${s.r.replace(/GPT-\d/g,'<span class="nb">$&</span>')}</div>`:""}`); $("#body").scrollTop=0;
  $("#count").textContent=`${S.step+1} / ${all.length}단계`; $("#kind").textContent=s.k; $("#kind").className="kind"+(s.k==="직접 해보기"?" try":"");
  $("#prev").disabled=S.step===0&&li===0;
  $("#next").innerHTML=!last?`<span>다음: ${all[S.step+1].n}</span><span>→</span>`:nl?`<span>다음 레슨: ${nl.title}</span><span>→</span>`:`<span>첫 레슨부터 다시 보기</span><span>↻</span>`;
  $("#steps").innerHTML=all.map((x,i)=>`<li class="${i===S.step?"on":i<S.step?"done":""}"><button type="button" data-step="${i}" ${i===S.step?'aria-current="step"':""}><i>${i+1}</i>${x.n}</button></li>`).join("");
  const on=$("#steps .on"), ol=$("#steps"); ol.scrollLeft=on.offsetLeft-ol.clientWidth/2+on.offsetWidth/2;
  $("#goals").innerHTML=cur.goals.map(([t,at])=>`<li class="${S.step>=at?"ok":""}">${t}</li>`).join("");
  $("#legend").textContent=s.legend||cur.legend;
}
function side(){
  $("#ndone").textContent=`${done.size} / ${LESSONS.length} 완료`;
  $("#side").innerHTML=LESSONS.map((l,i)=>`<button type="button" class="les${i===li?" on":""}" data-lesson="${i}" ${i===li?'aria-current="page"':""}><b>${String(i+1).padStart(2,"0")}</b><span>${l.title}</span>${done.has(l.id)?'<small aria-label="완료">✓</small>':""}</button>`).join("");
  $("#pickLesson").innerHTML=LESSONS.map((l,i)=>`<option value="${i}" ${i===li?"selected":""}>${i+1}. ${l.title}${done.has(l.id)?" ✓":""}</option>`).join("");
}
// 바뀐 부분만 고쳐서, 끌고 있는 슬라이더와 누른 버튼의 초점을 지켜요.
function morph(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){ a.replaceWith(b); return; }
  if(a.nodeType===3){ if(a.data!==b.data) a.data=b.data; return; }
  for(const {name,value} of [...b.attributes]) if(a.getAttribute(name)!==value){ a.setAttribute(name,value); if(name==="value"&&a.value!==value) a.value=value; }
  for(const {name} of [...a.attributes]) if(!b.hasAttribute(name)) a.removeAttribute(name);
  if(a.nodeName==="TEXTAREA"){ if(a.value!==b.value) a.value=b.value; return; }
  const x=[...a.childNodes], y=[...b.childNodes]; y.forEach((n,i)=>x[i]?morph(x[i],n):a.append(n)); x.slice(y.length).forEach(n=>n.remove());
}
function draw(){
  const live=$("#live"); if(live&&step().c){ const t=live.cloneNode(false); t.innerHTML=numEnding(step().c(S)); morph(live,t); for(const g of live.querySelectorAll(".log")) g.scrollTop=g.scrollHeight; }
  $("#hud").innerHTML=cur.hud(S).map(([k,v,n])=>`<div class="${n?"new":""}"><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  apply(step().scene(S),performance.now());
}
// 자동 재생
let playing=null;
function stop(){ playing=null; }
function play(name,ms=700){
  const me=playing={name}; let last=performance.now();
  const run=()=>{ if(playing!==me) return; const now=performance.now(), more=cur.acts[name](S,Math.min(.05,(now-last)/1000)); last=now; if(more===false) stop(); quick=ms; draw(); quick=null; if(playing===me) ms<20?requestAnimationFrame(run):setTimeout(run,ms); };
  run();
}
function wipe(){ for(const o of objs.values()){o.g.remove();o.sh?.remove();} objs.clear(); }
// 첫 화면만 열고 나간 앱은 "이어서 하기"에 남기지 않아요
let first=true;
function go(i){
  stop(); if(zoomed) setZoom(false);
  S.step=Math.max(0,Math.min(cur.steps.length-1,i)); cur.enter?.(S);
  if(S.step>=cur.steps.length-(cur.quiz?2:1)&&!done.has(cur.id)){ done.add(cur.id); try{localStorage.setItem(APP.key,JSON.stringify([...done]));}catch(e){} side(); }
  panel(); draw(); const au=step().auto; if(au&&!calm.matches) play(...au); try{history.replaceState(null,"",`#${li+1}-${S.step+1}`);}catch(e){} if(!first) try{localStorage.setItem("il-last",JSON.stringify({id:APP.id,l:li,s:S.step}));}catch(e){} first=false;
}
function load(i,at=0){ stop(); li=i; cur=LESSONS[i]; S=cur.init(); wipe(); cam=null; $("#title").textContent=cur.title; $("#sub").textContent=cur.sub; document.title=`${cur.title} · ${APP.name}`; side(); go(at); if(narrow.matches) scrollTo(0,0); }
// 휴대폰: 단계를 옮기면 그림이 맨 위에 오도록
const narrow=matchMedia("(max-width:780px)"), move=i=>{ go(i); if(narrow.matches) scrollTo(0,$(".head").getBoundingClientRect().bottom+scrollY+4); };
const next=()=>S.step<cur.steps.length-1?move(S.step+1):load((li+1)%LESSONS.length);
const prev=()=>S.step>0?move(S.step-1):li>0&&load(li-1,LESSONS[li-1].steps.length-1);
function replay(){ const i=S.step; S=cur.init(); wipe(); go(i); }
const fromHash=()=>{ const m=location.hash.match(/^#(\d+)-(\d+)$/); return m&&LESSONS[m[1]-1]?[m[1]-1,m[2]-1]:null; };

function startApp(id,lessons){
  APP={...APPS.find(a=>a.id===id),key:`il-${id}-done`}; lessons=lessons.map(l=>withQuiz(l,typeof QUIZ==="undefined"?null:QUIZ[l.id])); LESSONS=lessons; document.documentElement.dataset.accent=APP.accent; shell();
  try{ done=new Set(JSON.parse(localStorage.getItem(APP.key)||"[]").filter(id=>lessons.some(l=>l.id===id))); }catch(e){}
  const theme=t=>{ document.documentElement.dataset.theme=t; $("#theme").textContent=t==="dark"?"밝게":"어둡게"; };
  let saved=null; try{saved=localStorage.getItem("il-app-theme");}catch(e){}
  theme(saved||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"));
  $("#theme").onclick=()=>{ const t=document.documentElement.dataset.theme==="dark"?"light":"dark"; theme(t); try{localStorage.setItem("il-app-theme",t);}catch(e){} };
  $("#next").onclick=next; $("#prev").onclick=prev; $("#replay").onclick=replay;
  $("#zoom").onclick=()=>setZoom(!zoomed);
  { let at=null; const st=$("#stage"); st.addEventListener("pointerdown",e=>{ at=zoomed&&!e.target.closest("button")?[e.clientX,e.clientY]:null; }); addEventListener("pointerup",()=>at=null); addEventListener("pointercancel",()=>at=null);
    addEventListener("pointermove",e=>{ if(!at) return; const k=cam.cur.w/2.2/st.clientWidth; pan=[pan[0]-(e.clientX-at[0])*k,pan[1]-(e.clientY-at[1])*k]; at=[e.clientX,e.clientY]; view(); }); }
  $("#steps").onclick=e=>{ const b=e.target.closest("[data-step]"); if(b) move(+b.dataset.step); };
  $("#side").onclick=e=>{ const b=e.target.closest("[data-lesson]"); if(b) load(+b.dataset.lesson); };
  $("#pickLesson").onchange=e=>load(+e.target.value);
  $("#body").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.step) move(+b.dataset.step); else if(b.dataset.set){ S[b.dataset.set]=+b.dataset.val; cur.changed?.(S,b.dataset.set); draw(); } else if(b.dataset.act){ cur.acts[b.dataset.act](S); draw(); } else if(b.dataset.play){ if(playing?.name===b.dataset.play){ stop(); draw(); } else play(b.dataset.play,+b.dataset.ms); } else if(b.dataset.run){ cur.acts[b.dataset.run](S,b.dataset.text); draw(); } });
  $("#body").addEventListener("submit",e=>{ e.preventDefault(); const i=e.target.elements[0], v=i.value; i.value=""; cur.acts[e.target.dataset.run](S,v); draw(); i.focus({preventScroll:true}); });
  $("#body").addEventListener("input",e=>{ const k=e.target.dataset.key; if(k){ S[k]=e.target.type==="range"?+e.target.value:e.target.value; cur.changed?.(S,k); draw(); } });
  addEventListener("keydown",e=>{ if(e.ctrlKey||e.metaKey||e.altKey||/^(range|select-one|text|textarea)$/.test(e.target.type||"")) return; if(e.key==="ArrowRight"&&!(S.step===cur.steps.length-1&&li===LESSONS.length-1)) next(); if(e.key==="ArrowLeft") prev(); if(/^[rRㄱ]$/.test(e.key)) replay(); });
  addEventListener("hashchange",()=>{ const h=fromHash(); if(h&&(h[0]!==li||h[1]!==S.step)) h[0]===li?go(h[1]):load(...h); });
  load(...(fromHash()||[0,0]));
  new ResizeObserver(()=>{ if(cam) apply(step().scene(S),performance.now()); }).observe($("#stage"));
}
