/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

/* ───── 수학 교과서처럼 보이는 판 ─────
   화면에서 x는 오른쪽, y는 위쪽이에요. 엔진의 바닥 좌표로 되돌려 놓아서 직각과 길이가 화면에서도 그대로 보여요.
   시계 반대 방향이 양의 각이에요. */
const EX="설명을 위해 만든 예시예요. 값은 실제로 계산했어요.";
const FLOOR="격자 한 칸이 1이에요. 값은 실제로 계산했어요.";
const MOVED="옮기기 전 격자 한 칸이 1이에요. 값은 실제로 계산했어요.";
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const fix=(v,n=2)=>{ const r=Number(v.toFixed(n)); return (r===0?0:r).toString().replace("-","−"); };
const pair=(v,n=2)=>`(${fix(v[0],n)}, ${fix(v[1],n)})`;
const paren=v=>v<0?`(${fix(v)})`:fix(v);
const len=v=>Math.hypot(v[0],v[1]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1], plus=(a,b)=>[a[0]+b[0],a[1]+b[1]], times=(k,v)=>[k*v[0],k*v[1]];
// 행렬은 [[a,b],[c,d]]. 세로줄은 (a,c)와 (b,d)예요.
const mul=(m,v)=>[m[0][0]*v[0]+m[0][1]*v[1],m[1][0]*v[0]+m[1][1]*v[1]];
const col=(m,j)=>[m[0][j],m[1][j]];
const mm=(a,b)=>{ const p=mul(a,col(b,0)), q=mul(a,col(b,1)); return [[p[0],q[0]],[p[1],q[1]]]; };
const det=m=>m[0][0]*m[1][1]-m[0][1]*m[1][0];
const turn=t=>[[Math.cos(t),-Math.sin(t)],[Math.sin(t),Math.cos(t)]];
const ID=[[1,0],[0,1]];
// 글 속에 넣는 행렬: 첫 세로줄과 둘째 세로줄의 색을 달리해요.
const mat=(m,n=2)=>`<span style="display:inline-grid;grid-template-columns:auto auto;gap:0 14px;border:solid var(--ink2);border-width:0 2px;border-radius:8px;padding:1px 10px;text-align:right;vertical-align:middle;font-weight:800;line-height:1.5">${m.map(r=>`<span style="color:var(--acc)">${fix(r[0],n)}</span><span style="color:var(--sun-d)">${fix(r[1],n)}</span>`).join("")}</span>`;
const says=t=>`<p>${t}</p>`, GAP=`<div style="height:9px"></div>`;

function board({U=50,x0=-4,x1=4,y0=-4,y1=4}={}){
  const cx=(x0+x1)/2, cy=(y0+y1)/2;
  // k는 보는 쪽으로 당긴 만큼이에요. 같은 만큼 z를 올리면 화면 자리는 그대로이고 앞뒤만 정해져요.
  const at=(p,z=0,k=0)=>{ const u=(p[0]-cx)*U/(2*C), v=(p[1]-cy)*U; return [u-v+k,-u-v+k,z]; };
  const line=(ps,tone="solid",o={})=>({p:ps.map(p=>at(p)),tone,...o});
  const pill=(id,p,text,o={})=>{ const [x,y]=at(p); return {id,x,y,z:0,dy:0,text,...o}; };
  const axes=(names=["x","y"])=>({W:[line([[x0,0],[x1,0]],"solid",{arrow:1}),line([[0,y0],[0,y1]],"solid",{arrow:1})],
    L:[pill("ax",[x1+.35,0],names[0],{tone:"mute"}),pill("ay",[0,y1+.35],names[1],{tone:"mute"})]});
  // 선을 판 크기에 맞춰 잘라요.
  function clip(p,d){
    let a=-99, b=99;
    for(const [s,v,lo,hi] of [[p[0],d[0],x0,x1],[p[1],d[1],y0,y1]]){
      if(Math.abs(v)<1e-9){ if(s<lo-1e-9||s>hi+1e-9) return null; continue; }
      const m=(lo-s)/v, n=(hi-s)/v; a=Math.max(a,Math.min(m,n)); b=Math.min(b,Math.max(m,n));
    }
    return b-a>.02?[plus(p,times(a,d)),plus(p,times(b,d))]:null;
  }
  const grid=(m=ID,n=9,tone="mute")=>[[0,1],[1,0]].flatMap(([i,j])=>Array.from({length:2*n+1},(_,k)=>clip(times(k-n,col(m,i)),col(m,j)))).filter(Boolean).map(s=>line(s,tone));
  // z는 겹치는 순서, up은 정말로 떠 있는 높이예요.
  const shape=(id,ps,tone="",z=0,t=4,up=0)=>prism(id,ps.map(p=>at(p,0,z).slice(0,2)),{axis:"z",z:z+up,t,tone});
  const coin=(id,p,r=9,tone="",z=0,h=8,up=0)=>shape(id,circleP(24).map(q=>plus(p,times(2*r/U,q))),tone+" thin",z,h,up);
  // 판에 누운 화살표
  function arrow(id,a,b,tone="acc",z=6,w=10){
    const d=plus(b,times(-1,a)), l=len(d); if(l*U<3) return coin(id,a,7,tone,z,5);
    const u=times(1/l,d), hd=Math.min(24/U,l*.6), k=l-hd, s=w/2/U, e=w*1.35/U, pt=(f,g)=>[a[0]+u[0]*f-u[1]*g,a[1]+u[1]*f+u[0]*g];
    return shape(id,[pt(0,-s),pt(k,-s),pt(k,-e),pt(l,0),pt(k,e),pt(k,s),pt(0,s)],tone,z,5);
  }
  // 화살표 끝보다 조금 바깥에 이름표를 붙여요.
  const name=(id,v,text,o={})=>{ const l=len(v)||1; return pill(id,plus(v,times((o.out??.5)/l,v)),text,o); };
  const corner=(p,a,b,s=.28)=>{ const u=times(s/len(a),a), v=times(s/len(b),b); return line([plus(p,u),plus(plus(p,u),v),plus(p,v)],"solid"); };
  const V=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>at(p));
  return {at,line,axes,pill,grid,shape,coin,arrow,name,corner,V};
}
// 이름표가 겹치면 위아래로 비켜 주고, 축 이름은 자리가 없으면 빼요.
function tidy(sc){
  const done=[], size=l=>{ const [x,y]=P(l.x,l.y,l.z); return {x,y:y+l.dy,w:(textW(l.text,15,700)+26)*.7,h:21}; }, hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h;
  const axis=l=>/^a[xy]$/.test(l.id), out=[];
  for(const l of [...sc.L.filter(l=>!axis(l)),...sc.L.filter(axis)]){ const dy=[0,-30,30,-46,46,-64,64].find(d=>!done.some(b=>hit(size({...l,dy:l.dy+d}),b))); if(dy===undefined||axis(l)&&dy) { if(axis(l)) continue; } const m={...l,dy:l.dy+(dy||0)}; done.push(size(m)); out.push(m); }
  return {...sc,L:out};
}
// 뒤집힘을 알아보기 쉬운 F 모양
const FP=[[.15,.1],[.4,.1],[.4,.6],[.8,.6],[.8,.8],[.4,.8],[.4,1.15],[.95,1.15],[.95,1.4],[.15,1.4]];
const base=board();

/* ═════════ 1. 방향과 크기 ═════════ */
const L1=(()=>{
  const A=[3,1], ADD=[[1,2],[-2,2],[-1,-3]];
  const shadow=S=>dot(A,[S.bx,S.by])/dot(A,A);
  const start=s=>({x:3,y:2,add:0,k:2,bx:s===5?1:2,by:s===5?3:1,th:60});
  const view=(B,W=[],L=[])=>{ const a=base.axes(); return tidy({B,W:[...base.grid(),...a.W,...W],L:[...a.L,...L],V:base.V}); };
  // 내적의 크기를 보여 주는 기둥
  const post=v=>base.coin("post",[-3.5,-3.6],18,v>0?"sun":v<0?"bad":"",0,4+Math.abs(v)*9);
  const twoSliders=S=>range("b의 x","bx",S.bx,-3,3,1,fix(S.bx),"−3","3")+range("b의 y","by",S.by,-3,3,1,fix(S.by),"−3","3");
  return {id:"vector",title:"방향과 크기",sub:"화살표 하나에 방향과 크기를 함께 담고, 더하고 견줘요.",legend:FLOOR,
    init:()=>({step:0,...start(0)}),enter:S=>Object.assign(S,start(S.step)),acts:{},
    goals:[["화살표의 길이 구하기",0],["더하기와 늘리기",2],["내적으로 방향 견주기",4],["그림자(정사영)",5]],
    hud:S=>{ const s=S.step, b=[S.bx,S.by];
      if(s===0) return [["벡터",pair([S.x,S.y]),0],["길이",fix(len([S.x,S.y])),1]];
      if(s===1) return [["a",pair(A)],["b",pair(ADD[S.add])],["a + b",pair(plus(A,ADD[S.add])),1]];
      if(s===2) return [["a",pair([1.5,1])],["곱한 수",fix(S.k)],["결과",pair(times(S.k,[1.5,1])),1]];
      if(s===3) return [["a",pair(A)],["b",pair(b)],["내적",fix(dot(A,b)),1]];
      if(s===4) return [["두 길이","3과 2.5"],["내적",fix(7.5*Math.cos(rad(S.th))),1],["사이 각",S.th+"°",1]];
      return [["a",pair(A)],["b",pair(b)],["그림자 길이",fix(Math.abs(shadow(S))*len(A)),1]]; },
    steps:[
      {n:"화살표",k:"직접 해보기",h:"화살표는 숫자 두 개예요",
       b:`<p>오른쪽으로 몇 칸, 위로 몇 칸인지 적으면 화살표 하나가 정해져요. 방향과 크기를 함께 가진 이런 값을 <b>벡터</b>라고 해요.</p>`,
       c:S=>ctl(range("오른쪽으로 (x)","x",S.x,-4,4,1,fix(S.x),"왼쪽 4","오른쪽 4")+range("위로 (y)","y",S.y,-4,4,1,fix(S.y),"아래 4","위 4"))+says(S.x||S.y?`길이 = √(${fix(Math.abs(S.x))}² + ${fix(Math.abs(S.y))}²) = <b>${fix(len([S.x,S.y]))}</b>`:"둘 다 0이면 길이도 0이고, 방향도 없어요."),
       scene:S=>view([base.arrow("a",[0,0],[S.x,S.y])],[base.line([[0,0],[S.x,0]],"sun"),base.line([[S.x,0],[S.x,S.y]],"sun")],S.x&&S.y?[base.name("la",[S.x,S.y],pair([S.x,S.y]),{out:.7})]:[])},
      {n:"더하기",k:"직접 해보기",h:"화살표를 이어 붙여요",
       b:`<p>a의 끝에 b를 이어 붙이면, 처음에서 마지막까지 가는 화살표가 <b>a + b</b>예요. 계산은 같은 칸끼리 더하면 끝이에요.</p>`,
       c:S=>{ const b=ADD[S.add]; return ctl(picks("더할 화살표 b","add",ADD.map(v=>pair(v)),S.add))+says(`오른쪽: 3 + ${paren(b[0])} = <b>${fix(3+b[0])}</b><br>위: 1 + ${paren(b[1])} = <b>${fix(1+b[1])}</b>`); },
       r:`강을 건너는 배가 물살에 밀려 비스듬히 가는 것처럼, 두 움직임은 이렇게 합쳐져요.`,
       scene:S=>{ const b=ADD[S.add], s=plus(A,b); return view([base.arrow("sum",[0,0],s,"dark",2),base.arrow("a",[0,0],A,"acc",10),base.arrow("b",A,s,"sun",18)],[],[base.pill("la",[1.5,.5],"a",{z:30}),base.pill("lb",plus(A,times(.5,b)),"b",{z:38}),base.name("ls",s,"a + b",{out:.7})]); }},
      {n:"늘리기",k:"직접 해보기",h:"숫자를 곱하면 길이가 바뀌어요",
       b:`<p>벡터에 2를 곱하면 두 칸의 숫자가 모두 2배가 돼요. 방향은 그대로이고 길이만 2배예요. 이렇게 곱하는 숫자를 <b>스칼라</b>라고 해요.</p>`,
       c:S=>ctl(range("곱할 수","k",S.k,-2,2,.5,fix(S.k),"−2배","2배"))+says(S.k===0?"0을 곱하면 점 하나로 줄어들어요.":S.k<0?`음수를 곱하면 <b>반대 방향</b>이 돼요. 길이는 ${fix(Math.abs(S.k))}배예요.`:S.k===1?"1을 곱하면 그대로예요.":`방향은 같고 길이만 ${fix(S.k)}배예요. 음수도 곱해 보세요.`),
       scene:S=>{ const v=[1.5,1], w=times(S.k,v); return view([base.arrow("w",[0,0],w,"acc",2,14),base.arrow("a",[0,0],v,"sun",12,8)],[base.line([times(-2.5,v),times(2.5,v)],"mute")],[base.name("lw",S.k?w:[-1,.6],S.k?fix(S.k)+" × a":"0",{out:S.k>0&&S.k<=1?1.1:.75})]); }},
      {n:"내적",k:"직접 해보기",h:"같은 쪽을 보는지 재요",
       b:`<p>같은 칸끼리 곱해서 더한 값이 <b>내적</b>이에요. 길이가 그대로라면 같은 쪽을 볼수록 커요. 직각이면 0, 더 벌어지면 음수예요.</p>`,
       c:S=>{ const b=[S.bx,S.by], d=dot(A,b); return ctl(twoSliders(S))+says(`3×${paren(S.bx)} + 1×${paren(S.by)} = <b>${fix(d)}</b><br>${!len(b)?"b의 길이가 0이라 방향이 없어요.":d>0?"양수예요. 둘은 비슷한 쪽을 봐요.":d<0?"음수예요. 둘은 서로 등진 쪽을 봐요.":"딱 0이에요. 둘은 직각이에요."}`); },
       scene:S=>{ const b=[S.bx,S.by], d=dot(A,b), p=post(d); return view([base.arrow("a",[0,0],A,"acc",2),base.arrow("b",[0,0],b,"sun",10),p],d===0&&len(b)?[base.corner([0,0],A,b)]:[],[base.name("la",A,"a"),...(len(b)?[base.name("lb",b,"b",{out:S.by===1&&S.bx===3?1.1:.5})]:[]),base.pill("ld",[-3.4,-3.6],"내적 "+fix(d),{z:p.h,dy:-34,tone:"mute"})]); }},
      {n:"각도",k:"직접 해보기",h:"내적에서 각도를 꺼내요",
       b:`<p>내적을 두 길이의 곱으로 나누면 길이의 영향이 사라지고 <b>방향 차이</b>만 남아요. 이 값이 사이 각의 코사인이에요.</p>`,
       c:S=>{ const c=Math.cos(rad(S.th)); return ctl(range("b를 돌리기","th",S.th,0,180,5,S.th+"°","같은 쪽","반대쪽"))+table(["계산","값"],[["내적",fix(7.5*c)],["길이의 곱","3 × 2.5 = 7.5"],["나누면",`<b>${fix(c,3)}</b>`]])+says(`코사인이 ${fix(c,3)}인 각은 <b>${fix(deg(Math.acos(c)),0)}°</b>예요.`); },
       scene:S=>{ const t=rad(S.th), a=[3,0], b=[2.5*Math.cos(t),2.5*Math.sin(t)], low=S.th<30;
         return view([base.arrow("a",[0,0],a,"acc",2),base.arrow("b",[0,0],b,"sun",10)],S.th===90?[base.corner([0,0],a,b,.5)]:S.th?[base.line(Array.from({length:25},(_,i)=>[Math.cos(t*i/24),Math.sin(t*i/24)]),"bad")]:[],
           [base.pill("la",[2.2,-.8],"a"),base.name("lb",b,"b",{out:low||S.th>160?.9:.5,z:low?44:8}),...(low?[]:[base.pill("lt",[1.6*Math.cos(t/2),1.6*Math.sin(t/2)],S.th+"°",{tone:"sun",z:20})])]); }},
      {n:"그림자",k:"직접 해보기",h:"a 위에 드리운 b의 그림자",
       b:`<p>a와 직각으로 빛을 비추면 b의 그림자가 a가 놓인 줄 위에 생겨요. 이 그림자를 <b>정사영</b>이라고 해요.</p>`,
       c:S=>{ const d=dot(A,[S.bx,S.by]); return ctl(twoSliders(S))+says(`내적 ${fix(d)} ÷ (a의 길이)²인 10 = ${fix(d/10)}<br>그림자 = ${fix(d/10)} × a = <b>${pair(times(d/10,A))}</b>${d===0?"<br>내적이 0이면 그림자가 점 하나로 줄어요.":d<0?"<br>a의 반대쪽에 생겼어요.":""}`); },
       scene:S=>{ const b=[S.bx,S.by], p=times(shadow(S),A), h=plus(b,times(-1,p)), off=len(h)>.05; return view([base.arrow("sh",[0,0],p,"dark",10,14),base.arrow("a",[0,0],A,"acc",2,8),base.arrow("b",[0,0],b,"sun",18)],[base.line([times(-1.3,A),times(1.3,A)],"mute"),...(off?[{p:[base.at(b),base.at(p)]}]:[]),...(off&&len(p)>.4?[base.corner(p,times(-1,p),h,.22)]:[])],
         [...(len(b)?[base.name("lb",b,"b",{out:.6})]:[]),base.name("la",A,"a"),...(shadow(S)?[base.pill("ls",times(.5,p),"그림자",{tone:"mute",dy:A[0]*b[1]-A[1]*b[0]<0?-34:34})]:[])]); }}
    ]};
})();

/* ═════════ 2. 공간을 움직이는 행렬 ═════════ */
const L2=(()=>{
  const C1=[[1,0],[1,1],[-1,1]], C2=[[0,1],[-1,1],[1,2]], A=[[2,-1],[1,1]], wide=board({U:42,x0:-5,x1:5,y0:-5,y1:5});
  const start=()=>({sx:2,sy:1,dg:30,k:1,c1:1,c2:0,x:2,y:1});
  const now=S=>[ID,[[S.sx,0],[0,S.sy]],turn(rad(S.dg)),[[1,S.k],[0,1]],[[C1[S.c1][0],C2[S.c2][0]],[C1[S.c1][1],C2[S.c2][1]]],A][S.step];
  function space(m,b=base){
    const p=col(m,0), q=col(m,1), a=b.axes(), flat=Math.abs(det(m))<1e-9, near=dot(p,q)/(len(p)*len(q))>.9;
    return tidy({B:[b.shape("F",FP.map(v=>mul(m,times(1.35,v))),"",0,5),b.arrow("e1",[0,0],p,"acc",8),b.arrow("e2",[0,0],q,"sun",16)],W:[...b.grid(m),...a.W],L:[...a.L,b.name("l1",p,"①",{out:.45}),b.name("l2",q,"②",{out:flat||near?1:.45})],V:b.V});
  }
  return {id:"matrix",title:"공간을 움직이는 행렬",sub:"숫자 네 개로 격자 전체를 늘리고, 돌리고, 밀어요.",legend:MOVED,
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{spin:(S,dt)=>{ S.dg=(S.dg+dt*50)%360; }},
    goals:[["두 기준 화살표",0],["늘리기, 돌리기, 밀기",3],["세로줄의 뜻",4],["행렬 곱하기 벡터",5]],
    hud:S=>{ const m=now(S), s=S.step; if(s===0) return [["가고 싶은 곳","(3, 2)"],["①","3번"],["②","2번"]]; if(s===5) return [["넣은 벡터",pair([S.x,S.y])],["나온 벡터",pair(mul(A,[S.x,S.y])),1]]; return [["① (1, 0)이 간 곳",pair(col(m,0)),1],["② (0, 1)이 간 곳",pair(col(m,1)),1]]; },
    steps:[
      {n:"기준",k:"개념",h:"모든 곳은 두 화살표로 가요",
       b:`<p>오른쪽 한 칸 <b>①</b>과 위로 한 칸 <b>②</b>만 있으면 어디든 갈 수 있어요. (3, 2)는 ①을 3번, ②를 2번 이어 붙인 곳이에요.</p><p>여기서 배울 변환은 이 관계를 지켜요. 그래서 ①과 ②가 가는 곳만 알면 나머지 점이 갈 곳도 정해져요.</p>`,
       scene:()=>{ const a=base.axes(); return tidy({B:[base.arrow("to",[0,0],[3,2],"dark",2),...[0,1,2].map(i=>base.arrow(i?"h"+i:"e1",[i,0],[i+1,0],"acc",10)),...[0,1].map(i=>base.arrow(i?"v"+i:"e2",[3,i],[3,i+1],"sun",18))],W:[...base.grid(),...a.W],L:[...a.L,base.pill("l1",[1.4,-.7],"① 3번"),base.pill("l2",[3.9,1],"② 2번"),base.name("lt",[3,2],"(3, 2)",{out:.8})],V:base.V}); }},
      {n:"늘리기",k:"직접 해보기",h:"격자를 통째로 늘려요",
       b:`<p>숫자 네 개를 네모나게 적은 것이 <b>행렬</b>이에요. 이 행렬은 가로와 세로를 따로 늘려요. 격자와 F 모양이 함께 움직여요.</p>`,
       c:S=>ctl(range("가로 배율","sx",S.sx,.5,2,.25,fix(S.sx)+"배","0.5","2")+range("세로 배율","sy",S.sy,.5,2,.25,fix(S.sy)+"배","0.5","2"))+says(`지금 행렬 ${mat(now(S))}`),
       scene:S=>space(now(S))},
      {n:"돌리기",k:"직접 해보기",h:"격자를 통째로 돌려요",
       b:`<p>θ만큼 <b>시계 반대 방향</b>으로 돌리면 ①은 (cos θ, sin θ)로, ②는 (−sin θ, cos θ)로 가요. 길이와 모양은 그대로예요.</p>`,
       c:S=>ctl(range("돌린 각도","dg",S.dg,0,360,5,fix(S.dg,0)+"°","0°","360°")+GAP+playBtn("spin","천천히 돌리기",16))+says(`지금 행렬 ${mat(now(S))}`),
       scene:S=>space(now(S))},
      {n:"밀기",k:"직접 해보기",h:"가운데 줄은 두고 위아래를 밀어요",
       b:`<p>①은 그대로 두고 ②만 옆으로 기울이면, 쌓인 카드를 옆으로 민 모양이 돼요. 이 변환을 <b>밀기(전단)</b>라고 해요.</p>`,
       c:S=>ctl(range("미는 정도","k",S.k,-1.5,1.5,.25,fix(S.k),"왼쪽","오른쪽"))+says(`지금 행렬 ${mat(now(S))}`)+says(S.k?`높이 1인 점은 ${fix(Math.abs(S.k))}칸, 높이 2인 점은 ${fix(Math.abs(2*S.k))}칸 ${S.k>0?"오른쪽":"왼쪽"}으로 밀려요. 아래쪽은 반대로 밀려요.`:"0이면 아무것도 움직이지 않아요."),
       scene:S=>space(now(S))},
      {n:"세로줄",k:"직접 해보기",h:"세로줄이 곧 도착지예요",
       b:`<p>행렬의 첫 세로줄은 ①이 가는 곳, 둘째 세로줄은 ②가 가는 곳이에요. 두 곳을 골라 나만의 행렬을 만들어 보세요.</p>`,
       c:S=>ctl(picks("①이 가는 곳","c1",C1.map(v=>pair(v)),S.c1)+GAP+picks("②가 가는 곳","c2",C2.map(v=>pair(v)),S.c2))+says(`지금 행렬 ${mat(now(S))}`)+(Math.abs(det(now(S)))<1e-9?says("두 화살표가 <b>한 줄에 겹쳐서</b> 격자가 선 하나로 눌렸어요."):""),
       scene:S=>space(now(S))},
      {n:"곱하기",k:"직접 해보기",h:"벡터에 행렬을 곱해요",
       b:`<p>(x, y)는 새 ①을 x번, 새 ②를 y번 간 곳으로 옮겨져요. 이것이 <b>행렬과 벡터의 곱</b>이에요.</p>`,
       c:S=>{ const v=[S.x,S.y], w=mul(A,v); return ctl(range("x","x",S.x,-1,2,1,fix(S.x),"−1","2")+range("y","y",S.y,-1,2,1,fix(S.y),"−1","2"))+says(`${mat(A)} × ${pair(v)}`)+says(`가로: 2×${paren(S.x)} + (−1)×${paren(S.y)} = <b>${fix(w[0])}</b><br>세로: 1×${paren(S.x)} + 1×${paren(S.y)} = <b>${fix(w[1])}</b>`); },
       scene:S=>{ const b=wide, p=times(S.x,col(A,0)), w=mul(A,[S.x,S.y]), a=b.axes(); return tidy({B:[b.arrow("to",[0,0],w,"dark",2),b.arrow("e1",[0,0],p,"acc",10),b.arrow("e2",p,w,"sun",18)],W:[...b.grid(A),...a.W],L:[...a.L,b.name("lt",len(w)?w:[1,1],pair(w),{out:1})],V:b.V}); }}
    ]};
})();

/* ═════════ 3. 이어서 바꾸기와 되돌리기 ═════════ */
const L3=(()=>{
  const R=[[0,-1],[1,0]], K=[[1,1],[0,1]], T=[[2,0],[0,1]], SR=mm(T,R), RS=mm(R,T), A=[[2,1],[1,1]], INV=[[1,-1],[-1,2]];
  const DOTS=[[2,0],[1,.5],[0,1],[-2,2]], eq=board({U:50,x0:-1,x1:7,y0:-1,y1:5});
  const start=()=>({a:1,o:0,t:2,v:1,f:0,x:0,y:0});
  const press=t=>[[1,2*t],[.5*t,1]];
  const F=m=>base.shape("F",FP.map(v=>mul(m,times(1.35,v))),"sun",0,6);
  const arrows=m=>[base.arrow("e1",[0,0],col(m,0),"acc",8,8),base.arrow("e2",[0,0],col(m,1),"dark",16,8)];
  const scene=(m,B,W=[])=>{ const a=base.axes(); return tidy({B,W:[...base.grid(m),...a.W,...W],L:[...a.L,base.name("l1",col(m,0),"①",{out:.45}),base.name("l2",col(m,1),"②",{out:.45})],V:base.V}); };
  const stage=S=>[ID,R,mm(K,R)][S.a], order=S=>S.o?RS:SR, back=S=>[ID,A,mm(INV,A)][S.v];
  const area=S=>2*S.t-1;
  return {id:"compose",title:"이어서 바꾸기와 되돌리기",sub:"변환을 잇고, 넓이를 재고, 처음으로 되돌려요.",legend:MOVED,
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["행렬 곱은 이어서 바꾸기",0],["순서가 중요한 까닭",1],["행렬식과 넓이",2],["역행렬과 되돌릴 수 없는 경우",4],["연립방정식 풀기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["지금까지",["그대로","돌리기","돌리고 밀기"][S.a],1]]; if(s===1) return [["먼저",S.o?"가로 2배":"90° 돌리기"],["그다음",S.o?"90° 돌리기":"가로 2배",1]];
      if(s===2) return [["행렬식",fix(area(S)),1],["넓이",fix(Math.abs(area(S)))+"배"]]; if(s===3) return [["지금까지",["그대로","A","A 다음 A⁻¹"][S.v],1]]; if(s===4) return [["행렬식",fix(det(press(S.f))),1],["서로 다른 점",S.f===1?"1개":"4개"]];
      return [["목표","(4, 3)"],["지금",pair([2*S.x+S.y,S.x+S.y]),1]]; },
    steps:[
      {n:"이어서",k:"직접 해보기",h:"두 번 움직여도 행렬 하나예요",
       b:`<p>90° 돌린 다음 옆으로 밀어요. 두 움직임을 합친 결과도 격자를 움직이는 일이라 <b>행렬 하나</b>로 적을 수 있어요. 이것이 행렬의 곱이에요.</p>`,
       c:S=>ctl(picks("차례로 눌러 보세요","a",["처음","돌리기","이어서 밀기"],S.a))+says(`지금까지를 합친 행렬 ${mat(stage(S))}`)+says(S.a===2?`밀기 × 돌리기 = ${mat(K)} ${mat(R)}`:S.a?"시계 반대 방향으로 90° 돌았어요.":"아무것도 안 바꾸는 행렬이에요. 단위행렬이라고 해요."),
       scene:S=>scene(stage(S),[F(stage(S)),...arrows(stage(S))])},
      {n:"순서",k:"직접 해보기",h:"순서를 바꾸면 결과도 달라요",
       b:`<p>같은 두 동작인데 순서만 바꿨어요. 양말과 신발처럼 행렬 곱에는 <b>순서</b>가 있어요. 식에서는 먼저 할 일을 오른쪽에 적어요.</p>`,
       c:S=>ctl(picks("어떤 순서로 할까요?","o",["돌리고 늘리기","늘리고 돌리기"],S.o))+says(S.o?`돌리기 × 늘리기<br>${mat(R)} ${mat(T)} = ${mat(RS)}`:`늘리기 × 돌리기<br>${mat(T)} ${mat(R)} = ${mat(SR)}`)+says(S.o?"누운 F가 세로로 길어졌어요.":"누운 F가 가로로 길어졌어요."),
       legend:"점선은 순서를 바꿨을 때의 결과예요.",
       scene:S=>{ const m=order(S), g=FP.map(v=>mul(S.o?SR:RS,times(1.35,v))); return scene(m,[F(m),...arrows(m)],[{p:[...g,g[0]].map(p=>base.at(p)),over:1}]); }},
      {n:"행렬식",k:"직접 해보기",h:"넓이가 몇 배가 됐을까요?",
       b:`<p>한 칸짜리 네모가 기울어진 네모로 바뀌었어요. <b>행렬식 ad − bc</b>에서 부호를 떼면 넓이의 배율이에요. 부호가 음수면 거울처럼 뒤집혔다는 뜻이에요.</p>`,
       c:S=>{ const d=area(S); return ctl(range("②의 위쪽 값","t",S.t,-2,3,.5,fix(S.t),"−2","3"))+says(`${mat([[2,1],[1,S.t]])}`)+says(`2×${paren(S.t)} − 1×1 = <b>${fix(d)}</b><br>${d>0?`넓이가 ${fix(d)}배예요.`:d<0?`넓이는 ${fix(-d)}배이고, 모양이 <b>뒤집혔어요</b>.`:"납작하게 눌려 넓이가 0이에요."}`); },
       legend:"점선은 원래 네모(넓이 1)예요.",
       scene:S=>{ const m=[[2,1],[1,S.t]], d=area(S), sq=[[0,0],[1,0],[1,1],[0,1]], f=FP.map(v=>mul(m,plus([.2,.12],times(.52,v)))), a=base.axes();
         return tidy({B:[base.shape("tile",sq.map(v=>mul(m,v)),d<0?"bad":"",0,5),...(d?[base.shape("F",f,"sun",6,4)]:[]),base.arrow("e1",[0,0],col(m,0),"acc",12,8),base.arrow("e2",[0,0],col(m,1),"dark",20,8)],W:[...base.grid(),...a.W,{p:[...sq,sq[0]].map(p=>base.at(p)),over:1}],L:[...a.L,base.name("l1",col(m,0),"①",{out:.5}),base.name("l2",col(m,1),"②",{out:S.t===.5?-1.7:.5})],V:base.V}); }},
      {n:"되돌리기",k:"직접 해보기",h:"거꾸로 움직이는 행렬",
       b:`<p>A로 바뀐 격자를 처음으로 돌려놓는 행렬이 <b>역행렬 A⁻¹</b>이에요. 이어서 곱하면 아무것도 안 한 것과 같아요.</p>`,
       c:S=>ctl(picks("차례로 눌러 보세요","v",["처음","A 곱하기","A⁻¹ 곱하기"],S.v))+says(`A = ${mat(A)} &nbsp; A⁻¹ = ${mat(INV)}`)+says(S.v===2?`A⁻¹ × A = ${mat(mm(INV,A))}<br>제자리로 돌아왔어요.`:"2×2의 역행렬은 두 대각 칸을 맞바꾸고, 나머지 두 칸의 부호를 바꾼 뒤, 행렬식으로 나눠요. 여기서는 행렬식이 1이에요."),
       scene:S=>scene(back(S),[F(back(S)),...arrows(back(S))])},
      {n:"못 되돌림",k:"직접 해보기",h:"납작해지면 되돌릴 수 없어요",
       b:`<p>행렬식이 0이면 바닥 전체가 선이나 점으로 눌려요. 여기서는 선 하나예요. 서로 다른 점 네 개가 <b>한 점에 겹쳐서</b> 원래 어디 있었는지 알 수 없어요. 그래서 역행렬이 없어요.</p>`,
       c:S=>ctl(range("누르는 정도","f",S.f,0,1,.05,fix(S.f*100,0)+"%","처음","끝까지"))+says(`지금 행렬 ${mat(press(S.f),3)}<br>행렬식 = <b>${fix(det(press(S.f)))}</b>`)+says(S.f===1?"동전 네 개가 (2, 1)에 쌓였어요.":"끝까지 눌러 보세요."),
       scene:S=>{ const m=press(S.f), a=base.axes(); return {B:DOTS.map((d,i)=>base.coin("d"+i,mul(m,d),13,["sun","acc","dark",""][i],i*10,9,S.f*i*11)),W:[...base.grid(m,12),...a.W],L:[...a.L,...(S.f===1?[base.pill("one",[2,1],"네 점이 한곳에",{z:0,dy:-76,tone:"sun"})]:[])],V:base.V}; }},
      {n:"연립방정식",k:"직접 해보기",h:"사과와 배의 값 찾기",
       b:`<p>사과 2개와 배 1개는 4천 원, 사과 1개와 배 1개는 3천 원이에요. 두 화살표를 알맞게 이어 <b>목표 (4, 3)</b>에 닿으면 답이에요.</p>`,
       c:S=>{ const p=2*S.x+S.y, q=S.x+S.y; return ctl(range("사과 값 x","x",S.x,0,2,.5,fix(S.x)+"천 원","0","2천")+range("배 값 y","y",S.y,0,2,.5,fix(S.y)+"천 원","0","2천"))+says(`2×${fix(S.x)} + 1×${fix(S.y)} = ${fix(p)} ${p===4?"(맞음)":"(4여야 해요)"}<br>1×${fix(S.x)} + 1×${fix(S.y)} = ${fix(q)} ${q===3?"(맞음)":"(3이어야 해요)"}`)+says(p===4&&q===3?`닿았어요! 사과 천 원, 배 2천 원이에요.`:"역행렬을 (4, 3)에 곱하면 바로 나와요."); },
       legend:"가로는 첫째 묶음, 세로는 둘째 묶음의 값(천 원)이에요.",
       scene:S=>{ const p=[2*S.x,S.x], w=[2*S.x+S.y,S.x+S.y], a=eq.axes(["묶음 1","묶음 2"]); return tidy({B:[eq.coin("goal",[4,3],18,w[0]===4&&w[1]===3?"sun":"ghost",0,6),eq.arrow("e1",[0,0],p,"acc",8),eq.arrow("e2",p,w,"sun",16)],W:[...eq.grid(ID,9),...a.W],L:[...a.L,eq.pill("lg",[4.3,3.8],"목표",{tone:"mute"}),...(S.x?[eq.pill("l1",[S.x+.2,S.x/2-.6],"사과")]:[]),...(S.y?[eq.pill("l2",plus(p,[S.y/2+.45,S.y/2-.45]),"배")]:[])],V:eq.V}); }}
    ]};
})();

/* ═════════ 4. 방향이 안 바뀌는 벡터 ═════════ */
const L4=(()=>{
  const A=[[2,1],[1,2]], b=board({U:60,x0:-3.4,x1:3.4,y0:-3.4,y1:3.4}), VS=[[2,0],[0,1.5],[1,-1]];
  const start=()=>({th:15,lam:2,v:0,on:0,n:0,r:60,w:2});
  const unit=t=>[Math.cos(t),Math.sin(t)], dir=v=>deg(Math.atan2(v[1],v[0])), face=v=>(dir(v)+360)%360; // face는 0°~360°
  const power=n=>{ let v=unit(rad(-40)); for(let i=0;i<n;i++){ v=mul(A,v); v=times(1/len(v),v); } return v; };
  const shift=l=>[[2-l,1],[1,2-l]];
  const parts=S=>{ const v=VS[S.v]; return [(v[0]+v[1])/2,(v[0]-v[1])/2]; };
  // 3차원: 세로축 둘레로 도는 회전
  const V3=[["축 방향",[0,0,1]],["바닥 위",[1,0,0]],["비스듬히",[1,0,1]]], spin=([x,y,z],t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t),z];
  const gap3=S=>{ const v=V3[S.w][1], w=spin(v,rad(S.r)), n=v.reduce((a,x)=>a+x*x,0); return deg(Math.acos(Math.max(-1,Math.min(1,v.reduce((a,x,i)=>a+x*w[i],0)/n)))); };
  const plain=(B,W=[],L=[])=>{ const a=b.axes(); return tidy({B,W:[...b.grid(),...a.W,...W],L:[...a.L,...L],V:b.V}); };
  const ring=m=>b.line(Array.from({length:49},(_,i)=>mul(m,unit(i*Math.PI/24))),"mute");
  return {id:"eigen",title:"방향이 안 바뀌는 벡터",sub:"행렬을 곱해도 제 방향을 지키는 특별한 화살표를 찾아요.",legend:FLOOR,
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{again:S=>{ S.n++; },reset:S=>{ S.n=0; }},
    goals:[["고유벡터와 고윳값",0],["고윳값을 식으로 구하기",1],["두 방향으로 나눠 보기",2],["거듭 곱하면 쏠리는 방향",3],["3차원 회전축",4]],
    hud:S=>{ const s=S.step; if(s===0){ const w=mul(A,unit(rad(S.th))); return [["v의 각도",S.th+"°"],["Av의 각도",fix(face(w),1)+"°",1],["길이",fix(len(w))+"배"]]; }
      if(s===1) return [["λ",fix(S.lam)],["행렬식",fix(det(shift(S.lam))),1]]; if(s===2){ const v=VS[S.v]; return [["v",pair(v)],["Av",S.on?pair(mul(A,v)):"–",S.on]]; }
      if(s===3){ const d=dir(power(S.n)); return [["곱한 횟수",S.n+"번"],["각도",fix(d,1)+"°",1],["45°까지",fix(45-d,1)+"°"]]; } return [["돌린 각도",S.r+"°"],["화살표가 벌어진 각",fix(gap3(S),0)+"°",1]]; },
    steps:[
      {n:"찾기",k:"직접 해보기",h:"꺾이지 않는 방향이 있어요",
       b:`<p>노란 v에 행렬 A를 곱하면 보라색 Av가 돼요. 대부분 방향이 꺾여요. 그런데 <b>꺾이지 않는 방향</b>이 둘 있어요. v를 돌려서 찾아보세요.</p>`,
       c:S=>ctl(range("v의 방향","th",S.th,0,180,5,S.th+"°","0°","180°"))+says(`A = ${mat(A)}`)+says(S.th===45?"찾았어요! 방향은 그대로이고 길이만 <b>3배</b>예요.":S.th===135?"찾았어요! 길이까지 그대로예요. <b>1배</b>예요.":`${fix(Math.abs(face(mul(A,unit(rad(S.th))))-S.th),1)}° 꺾였어요.`),
       r:`곱해도 같은 줄에 남는 v를 고유벡터, 그 배율을 고윳값이라고 해요. 배율은 음수나 0일 때도 있어요.`,
       scene:S=>{ const v=unit(rad(S.th)), w=mul(A,v), e=S.th===45||S.th===135; return plain([b.arrow("Av",[0,0],w,"acc",2,14),b.arrow("v",[0,0],v,"sun",12,9)],[ring(ID),ring(A)],[b.name("lw",w,"Av",{out:.55}),e?b.pill("lv",S.th===45?[.95,.1]:[-.95,.1],"v"):b.name("lv",v,"v",{out:.4,z:26})]); }},
      {n:"고윳값",k:"직접 해보기",h:"납작해지는 순간을 찾아요",
       b:`<p>Av = λv라면 (A − λI)v = 0이에요. I는 단위행렬이에요. 0이 아닌 v가 0이 되려면 A − λI가 바닥을 납작하게 눌러야 해요. 곧 <b>행렬식이 0</b>이에요.</p>`,
       c:S=>{ const d=det(shift(S.lam)); return ctl(range("λ (람다)","lam",S.lam,0,4,.5,fix(S.lam),"0","4"))+says(`A − λI = ${mat(shift(S.lam))}`)+says(`(2−${fix(S.lam)})² − 1 = <b>${fix(d)}</b><br>${d===0?`0이에요! 고윳값은 <b>${fix(S.lam)}</b>이고, 0으로 눌리는 방향이 고유벡터예요.`:"0이 되는 λ를 찾아보세요. 두 개예요."}`); },
       scene:S=>{ const m=shift(S.lam), d=det(m), e=S.lam===3?[1,1]:[1,-1]; return plain([b.shape("tile",[[0,0],[1,0],[1,1],[0,1]].map(v=>mul(m,v)),d<0?"bad":"",0,5),b.arrow("c1",[0,0],col(m,0),"acc",8,8),b.arrow("c2",[0,0],col(m,1),"dark",16,8)],d===0?[b.line([times(-3,e),times(3,e)],"sun")]:[],d===0?[b.pill("le",times(-2.4,e),"고유벡터 방향",{tone:"sun",dy:S.lam===3?26:-26})]:[]); }},
      {n:"나눠 보기",k:"직접 해보기",h:"두 방향으로 나누면 쉬워요",
       b:`<p>어떤 v든 두 고유벡터 (1, 1)과 (1, −1)로 나눌 수 있어요. A를 곱하면 한쪽은 <b>3배</b>, 다른 쪽은 <b>1배</b>가 될 뿐이에요.</p>`,
       c:S=>{ const [p,q]=parts(S), k=S.on?3:1, v=VS[S.v]; return ctl(picks("v 고르기","v",VS.map(u=>pair(u)),S.v)+GAP+picks("A를 곱할까요?","on",["곱하기 전","곱한 뒤"],S.on))+table(["방향","몇 개"],[["(1, 1)",S.on?`${fix(p)} × 3 = <b>${fix(3*p)}</b>`:fix(p)],["(1, −1)",S.on?`${fix(q)} × 1 = <b>${fix(q)}</b>`:fix(q)]])+says(`더하면 ${pair(plus(times(k*p,[1,1]),times(q,[1,-1])))}${S.on?`. A를 바로 곱한 값 ${pair(mul(A,v))}와 같아요.`:"이에요."}`); },
       scene:S=>{ const o=base, [p,q]=parts(S), k=S.on?3:1, a=times(k*p,[1,1]), c=times(q,[1,-1]), v=plus(a,c), ax=o.axes(); return tidy({B:[o.arrow("Av",[0,0],v,"dark",2),o.arrow("pa",[0,0],a,"acc",10),o.arrow("pc",a,v,"sun",18)],W:[...o.grid(),...ax.W,o.line([[-3.6,-3.6],[3.6,3.6]],"mute"),o.line([[-3.6,3.6],[3.6,-3.6]],"mute")],L:[...ax.L,o.name("lv",v,S.on?"Av":"v",{out:.6})],V:o.V}); }},
      {n:"거듭 곱하기",k:"직접 해보기",h:"자꾸 곱하면 한쪽으로 쏠려요",
       b:`<p>같은 행렬을 거듭 곱하면 3배씩 늘어나는 쪽이 금세 이겨요. 거의 어디서 출발해도 <b>가장 큰 고윳값의 방향</b>으로 모여요.</p>`,
       c:S=>ctl((S.n<7?act("again","A를 한 번 더 곱하기"):"")+act("reset","처음으로",1))+says(S.n?`${S.n}번 곱하니 ${fix(dir(power(S.n)),1)}°예요.${S.n>4?" 45°와 거의 같아요.":""}`:"−40°를 보는 화살표에서 시작해요."),
       r:`초기 구글이 웹 페이지 순위를 매긴 페이지랭크도 큰 행렬을 거듭 곱해 이런 방향을 찾았어요.`,
       legend:"방향만 보려고 길이는 매번 같게 맞췄어요.",
       scene:S=>{ const v=times(2.7,power(S.n)); return plain([b.arrow("v",[0,0],v,"acc",4,14)],[b.line([[-2.6,-2.6],[2.6,2.6]],"sun"),...Array.from({length:S.n},(_,i)=>b.line([[0,0],times(2.7,power(i))],"mute",{arrow:1}))],[b.pill("lg",[-2.2,-2.2],"45° 방향",{tone:"sun",dy:26}),b.name("lv",v,S.n+"번째",{out:.6})]); }},
      {n:"회전축",k:"직접 해보기",h:"돌아도 그대로인 화살표",
       b:`<p>회전목마를 돌려 봐요. 바닥의 화살표는 방향이 바뀌지만 가운데 기둥과 나란한 화살표는 그대로예요. <b>회전축</b>은 고윳값이 1인 고유벡터예요.</p>`,
       c:S=>ctl(range("돌린 각도","r",S.r,0,180,10,S.r+"°","0°","180°")+GAP+picks("살펴볼 화살표","w",V3.map(v=>v[0]),S.w))+says(S.w===0?"아무리 돌려도 0° 벌어져요.":`처음과 ${fix(gap3(S),0)}° 벌어졌어요.`),
       r:`한 점을 고정하고 여러 번 이어 돌려도, 결과는 늘 그 점을 지나는 축 둘레로 한 번 돈 것과 같아요.`,
       legend:"점선은 돌리기 전이에요. 위에서 보면 시계 반대 방향이에요.",
       scene:S=>{ const t=rad(S.r), Q=130, v=V3[S.w][1], w=spin(v,t), tip=u=>[u[0]*115,-u[1]*115,28+u[2]*115], o=[0,0,28];
         return {B:[{id:"plate",x:-Q,y:-Q,z:0,w:2*Q,d:2*Q,h:16,tone:"",...CYL},{id:"pole",x:-7,y:-7,z:16,w:14,d:14,h:190,tone:"dark",...CYL},{id:"knob",x:-13,y:-13,z:206,w:26,d:26,h:12,tone:"dark",...CYL},...[0,1,2,3].map(i=>{ const a=t+i*Math.PI/2+Math.PI/4, x=100*Math.cos(a), y=-100*Math.sin(a); return {id:"seat"+i,x:x-15,y:y-15,z:16,w:30,d:30,h:20+i*6,tone:i?"":"sun",...CYL}; })],
           W:[{p:[o,tip(v)],over:1,arrow:1},{p:[o,tip(w)],tone:"acc",arrow:1,over:1}],L:[{id:"axis",x:0,y:0,z:218,dy:-26,text:"회전축"}],V:[[-Q,-Q,0],[Q,Q,0],[Q,-Q,0],[-Q,Q,0]]}; }}
    ]};
})();

/* ═════════ 5. 데이터를 벡터로 ═════════ */
const L5=(()=>{
  const D=[[1,3],[2,4],[4,3],[5,5],[6,6],[7,5],[8,7],[9,7]], N=D.length, mean=[0,1].map(i=>D.reduce((a,d)=>a+d[i],0)/N), X=D.map(d=>[d[0]-mean[0],d[1]-mean[1]]);
  const avg=f=>X.reduce((a,x)=>a+f(x),0)/N, cxx=avg(x=>x[0]**2), cyy=avg(x=>x[1]**2), cxy=avg(x=>x[0]*x[1]);
  const mid=(cxx+cyy)/2, rt=Math.hypot((cxx-cyy)/2,cxy), l1=mid+rt, l2=mid-rt, best=Math.atan2(2*cxy,cxx-cyy)/2, E1=[Math.cos(best),Math.sin(best)], E2=[-E1[1],E1[0]];
  const b=board({U:42,x0:-5.25,x1:4.75,y0:-5,y1:5});
  const spread=t=>avg(x=>dot(x,[Math.cos(t),Math.sin(t)])**2);
  const taste=board({U:72,x0:0,x1:5.4,y0:0,y1:5.4}), PEOPLE=[["하늘",[5,1]],["바다",[1,4]],["나무",[2,2]]];
  const MOVIES=["모험","우주","사랑","가족","새 영화"], FR=[["하늘",[5,4,1,1,5]],["바다",[1,1,5,4,2]],["나무",[3,1,1,5,4]]], MINE=[["모험파",[4,5,0,1]],["사랑파",[0,1,4,5]],["가족파",[2,0,1,4]]];
  const cos=(p,q)=>{ const d=p.reduce((a,x,i)=>a+x*q[i],0), n=Math.hypot(...p)*Math.hypot(...q); return n?d/n:0; };
  const near=S=>PEOPLE.map(p=>cos([S.mx,S.my],p[1])), friends=S=>FR.map(f=>cos(MINE[S.m][1],f[1].slice(0,4)));
  const start=()=>({c:0,th:80,f:0,mx:4,my:2,m:0});
  const pegs=(f=x=>x,h=9)=>X.map((x,i)=>b.coin("s"+i,f(x),11,"acc",0,h));
  const cross=()=>[b.line([[-5.25,0],[4.75,0]],"solid",{arrow:1}),b.line([[0,-5],[0,5]],"solid",{arrow:1})];
  const ends=(t,s=4.9)=>[[-s*Math.cos(t),-s*Math.sin(t)],[s*Math.cos(t),s*Math.sin(t)]];
  return {id:"data",title:"데이터를 벡터로",sub:"점수와 취향을 화살표로 바꿔 숨은 방향과 닮은 사람을 찾아요.",legend:EX,
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["평균을 기준으로 놓기",0],["가장 길게 퍼진 방향",2],["숫자 두 개를 하나로",3],["코사인 유사도로 추천하기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["학생",N+"명"],["평균",pair(mean),S.c]]; if(s===1) return [["방향",S.th+"°"],["퍼진 정도",fix(spread(rad(S.th))),1]]; if(s===2) return [["가장 긴 방향",fix(deg(best),1)+"°",1],["퍼진 정도",fix(l1)]];
      if(s===3) return [["남은 퍼짐",fix((l1+(1-S.f)**2*l2)/(l1+l2)*100,1)+"%",1],["학생마다 숫자",S.f===1?"1개":"2개"]];
      if(s===4) return [["나",pair([S.mx,S.my])],["가장 닮은 사람",S.mx||S.my?PEOPLE[argmax(near(S))][0]:"–",1]]; const c=friends(S), i=argmax(c); return [["가장 닮은 사람",FR[i][0],1],["닮은 정도",fix(c[i])]]; },
    steps:[
      {n:"점 구름",k:"직접 해보기",h:"학생마다 점 하나예요",
       b:`<p>수학 점수를 가로, 과학 점수를 세로로 놓으면 학생 한 명이 점 하나예요. 점 하나가 곧 <b>숫자 두 개짜리 벡터</b>예요.</p>`,
       c:S=>ctl(picks("기준을 어디에 둘까요?","c",["0점","평균"],S.c))+says(S.c?`평균은 수학 ${fix(mean[0])}, 과학 ${fix(mean[1])}예요. 여기를 기준으로 재면 <b>평균과 얼마나 다른지</b>만 남아요.`:"0점을 기준으로 재고 있어요. 평균으로 옮겨 보세요."),
       scene:S=>{ const o=S.c?[0,0]:[-5.25,-5]; return {B:[...pegs(),...(S.c?[b.coin("mean",[0,0],8,"sun",0,8)]:[])],W:S.c?[...b.grid(),...cross()]:[b.line([o,[4.75,-5]],"solid",{arrow:1}),b.line([o,[-5.25,5]],"solid",{arrow:1})],L:[b.pill("ax",[4.4,S.c?-.8:-5.7],"수학",{tone:"mute"}),b.pill("ay",[S.c?-1:-5.8,4.6],"과학",{tone:"mute"})],V:b.V}; }},
      {n:"방향 돌리기",k:"직접 해보기",h:"어느 쪽으로 가장 퍼졌을까요?",
       b:`<p>가운데를 지나는 줄을 돌려 봐요. 점마다 줄 위에 그림자를 내리고, 그림자가 흩어진 정도(분산)를 재요. <b>가장 큰 방향</b>을 찾아보세요.</p>`,
       c:S=>{ const v=spread(rad(S.th)); return ctl(range("줄의 방향","th",S.th,0,180,2,S.th+"°","0°","180°"))+says(`그림자의 분산 = <b>${fix(v)}</b><br>${Math.abs(S.th-deg(best))<1?"여기가 가장 길게 퍼진 방향이에요!":Math.abs(S.th-deg(best)-90)<1?"여기가 가장 좁은 방향이에요.":v>l1*.8?"꽤 커요. 조금만 더 찾아보세요.":"아직 더 크게 퍼진 방향이 있어요."}`); },
       scene:S=>{ const t=rad(S.th), u=[Math.cos(t),Math.sin(t)], v=spread(t), pq=[4.3,-4.9]; return {B:[...pegs(),...X.map((x,i)=>b.coin("p"+i,times(dot(x,u),u),6,"sun",0,5)),b.coin("post",pq,17,"sun",0,4+v*13)],W:[b.line(ends(t),"solid"),...X.map(x=>({p:[b.at(x),b.at(times(dot(x,u),u))]}))],L:[b.pill("lv",pq,"분산 "+fix(v),{z:4+v*13,dy:-34})],V:b.V}; }},
      {n:"계산으로",k:"계산",h:"이 방향도 고유벡터예요",
       b:`<p>분산과 함께 움직인 정도를 행렬로 적으면 ${mat([[cxx,cxy],[cxy,cyy]])}이에요. <b>가장 큰 고윳값의 고유벡터</b>가 바로 그 방향이에요.</p>`,
       c:()=>table(["고윳값","방향","퍼짐의 몫"],[[`<b>${fix(l1)}</b>`,fix(deg(best),1)+"°",fix(l1/(l1+l2)*100,1)+"%"],[fix(l2),fix(deg(best)+90,1)+"°",fix(l2/(l1+l2)*100,1)+"%"]])+says("직각인 두 방향 가운데 첫째가 퍼짐을 거의 다 담아요."),
       r:`이렇게 중요한 방향부터 찾는 방법을 주성분 분석(PCA)이라고 해요.`,
       legend:"만든 예시예요. 화살표 길이는 표준편차의 1.4배예요.",
       scene:()=>({B:[...pegs(x=>x,8),b.arrow("e1",[0,0],times(1.4*Math.sqrt(l1),E1),"sun",16,12),b.arrow("e2",[0,0],times(1.4*Math.sqrt(l2),E2),"dark",24,10)],W:[b.line(ends(best),"mute"),b.line(ends(best+Math.PI/2,3),"mute")],L:[b.pill("l1",times(5.4,E1),"첫째 방향",{tone:"sun"}),b.pill("l2",times(2.8,E2),"둘째 방향")],V:b.V})},
      {n:"줄이기",k:"직접 해보기",h:"숫자 두 개를 하나로 줄여요",
       b:`<p>모든 점을 첫째 방향의 줄로 밀어 넣으면, 줄 위의 위치 <b>숫자 하나</b>로 학생을 나타낼 수 있어요. 그래도 차이는 대부분 남아요.</p>`,
       c:S=>ctl(range("줄로 밀어 넣기","f",S.f,0,1,.05,fix(S.f*100,0)+"%","처음","줄 위로"))+table(["학생","수학, 과학","줄 위 위치"],[0,4,7].map(i=>[i+1+"번",D[i].join(", "),`<b>${fix(dot(X[i],E1))}</b>`])),
       r:`숫자가 아주 많은 데이터도 이런 식으로 줄여서 살펴봐요.`,
       scene:S=>({B:pegs(x=>plus(times(dot(x,E1),E1),times((1-S.f)*dot(x,E2),E2))),W:[b.line(ends(best),"sun"),...X.map(x=>({p:[b.at(x),b.at(times(dot(x,E1),E1))]}))],L:[b.pill("l1",times(5.4,E1),"첫째 방향",{tone:"sun"})],V:b.V})},
      {n:"취향 화살표",k:"직접 해보기",h:"방향이 닮으면 취향도 닮아요",
       b:`<p>모험 영화와 사랑 영화를 좋아하는 정도를 화살표로 그렸어요. 길이는 무시하고 <b>사이 각의 코사인</b>만 봐요. 1에 가까울수록 닮았어요.</p>`,
       c:S=>{ const c=near(S), i=argmax(c); return ctl(range("모험","mx",S.mx,0,5,1,S.mx+"점","0","5")+range("사랑","my",S.my,0,5,1,S.my+"점","0","5"))+(S.mx||S.my?table(PEOPLE.map(p=>p[0]),[c.map((v,j)=>j===i?`<b>${fix(v,3)}</b>`:fix(v,3))]):says("둘 다 0이면 방향이 없어서 견줄 수 없어요.")); },
       legend:"설명을 위해 만든 예시예요. 보라색이 나예요.",
       scene:S=>{ const a=taste.axes(["모험","사랑"]), z=S.mx||S.my, me=[S.mx,S.my], i=argmax(near(S));
         return tidy({B:[...PEOPLE.map(([n,v],j)=>taste.arrow("p"+j,[0,0],v,z&&j===i?"sun":"",2+j*8,9)),...(z?[taste.arrow("me",[0,0],me,"acc",28,12)]:[])],W:[...taste.grid(),...a.W],L:[...a.L,...PEOPLE.map(([n,v],j)=>taste.name("l"+j,v,n,{out:.5,tone:z&&j===i?"sun":"mute"}))],V:taste.V}); }},
      {n:"추천",k:"직접 해보기",h:"닮은 사람이 좋아한 걸 권해요",
       b:`<p>영화 네 편의 점수를 숫자 네 개짜리 벡터로 놓고 코사인을 구해요. 가장 닮은 사람이 <b>새 영화</b>에 준 점수를 보고 권할지 정해요.</p>`,
       c:S=>{ const c=friends(S), i=argmax(c), r=FR[i][1][4]; return ctl(picks("내 취향","m",MINE.map(m=>m[0]),S.m))+table(["사람","코사인"],FR.map((f,j)=>[j===i?`<b>${f[0]}</b>`:f[0],j===i?`<b>${fix(c[j],3)}</b>`:fix(c[j],3)]))+says(`${FR[i][0]}님은 새 영화에 ${r}점을 줬어요. ${r>=4?"<b>나에게도 권해요.</b>":"<b>이번에는 권하지 않아요.</b>"}`); },
       r:`실제로는 훨씬 많은 기록과 여러 방법을 써요.`,
       scene:S=>{ const i=argmax(friends(S)), rows=[["나",[...MINE[S.m][1],null]],...FR], g=74, x0=-230, y0=-150, B=[];
         rows.forEach(([n,v],r)=>{ const y=y0+r*g, t=r===0?"acc":r-1===i?"sun":""; v.forEach((s,k)=>B.push({id:`m${r}_${k}`,x:x0+k*g,y,z:0,w:44,d:44,h:s===null?30:4+s*11,tone:s===null?"ghost":t,grow:1})); B.push({id:"n"+r,x:x0+5*g,y:y-6,z:0,w:72,d:56,h:8,top:n,tone:t}); });
         MOVIES.forEach((t,k)=>B.push({id:"t"+k,x:x0+k*g-12,y:y0+4*g,z:0,w:68,d:50,h:6,top:t,ts:k===4?15:20}));
         return {B,L:[{id:"q",x:x0+4*g+22,y:y0+22,z:30,dy:-26,text:"몇 점일까요?",tone:"mute"}]}; }}
    ]};
})();

startApp("linalg",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
