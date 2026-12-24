"use strict";
/* ═════════ 2장 행렬로 공간 움직이기 ═════════
   기존 matrix, compose에 단계를 이어 붙이고, SOLVE, DETER, INVERSE, SPACE3를 새로 써요.
   모든 도우미는 SOLVE 안에 숨기고(SOLVE.kit), 다른 레슨이 꺼내 써요. */

const SOLVE=(()=>{
  const K=(()=>{
    const rad=d=>d*Math.PI/180;
    const fx=(v,n=2)=>{ const r=Number(v.toFixed(n)); return (r===0?0:r).toString().replace("-","−"); };
    const par=v=>v<0?`(${fx(v)})`:fx(v);
    const pair=(v,n=2)=>`(${v.map(x=>fx(x,n)).join(", ")})`;
    const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
    const fr=(n,d=1)=>{ if(d<0){ n=-n; d=-d; } const g=gcd(n,d)||1; n/=g; d/=g; return (n<0?"−":"")+(d===1?Math.abs(n):`${Math.abs(n)}/${d}`); };
    // 소수를 작은 분수로 (1/2, 3/2 …)
    const fq=v=>{ for(let d=1;d<=12;d++){ const n=v*d; if(Math.abs(n-Math.round(n))<1e-9) return fr(Math.round(n),d); } return fx(v); };
    const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), len=v=>Math.hypot(...v);
    const plus=(a,b)=>a.map((x,i)=>x+b[i]), times=(k,v)=>v.map(x=>k*x);
    const mul=(m,v)=>m.map(r=>dot(r,v)), col=(m,j)=>m.map(r=>r[j]);
    const mm=(a,b)=>a.map(r=>b[0].map((_,j)=>dot(r,col(b,j))));
    const det=m=>m[0][0]*m[1][1]-m[0][1]*m[1][0];
    const det3=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
    const inv2=m=>{ const D=det(m); return [[m[1][1]/D,-m[0][1]/D],[-m[1][0]/D,m[0][0]/D]]; };
    const same=(a,b)=>a.flat().every((v,i)=>Math.abs(v-b.flat()[i])<1e-9);
    const ID=[[1,0],[0,1]];
    const says=t=>`<p>${t}</p>`;
    // 글 속에 넣는 행렬: 세로줄마다 색이 달라요
    const mxs=rows=>{ const n=rows[0].length, cs=["var(--acc)","var(--sun-d)","#8e72c9"]; return `<span style="display:inline-grid;grid-template-columns:repeat(${n},auto);gap:0 12px;border:solid var(--ink2);border-width:0 2px;border-radius:8px;padding:1px 9px;text-align:right;vertical-align:middle;font-weight:800;line-height:1.5">${rows.map(r=>r.map((t,j)=>`<span style="color:${cs[j]}">${t}</span>`).join("")).join("")}</span>`; };
    const mx=(m,n=2)=>mxs(m.map(r=>r.map(v=>fx(v,n))));
    const mxf=m=>mxs(m.map(r=>r.map(fq)));
    // 화면에서 x는 오른쪽, y는 위쪽인 판. 엔진의 바닥 좌표로 되돌려 놓아요.
    function board({U=50,x0=-4,x1=4,y0=-4,y1=4}={}){
      const cx=(x0+x1)/2, cy=(y0+y1)/2;
      const at=(p,z=0,k=0)=>{ const u=(p[0]-cx)*U/(2*C), v=(p[1]-cy)*U; return [u-v+k,-u-v+k,z]; };
      const ln=(ps,tone="solid",o={})=>({p:ps.map(p=>at(p)),tone,...o});
      const pill=(id,p,text,o={})=>{ const [x,y]=at(p); return {id,x,y,z:0,dy:0,text,...o}; };
      const axes=(names=["x","y"])=>({W:[ln([[x0,0],[x1,0]],"solid",{arrow:1}),ln([[0,y0],[0,y1]],"solid",{arrow:1})],L:[pill("ax",[x1+.35,0],names[0],{tone:"mute"}),pill("ay",[0,y1+.35],names[1],{tone:"mute"})]});
      function clip(p,d){ let a=-99,b=99;
        for(const [s,v,lo,hi] of [[p[0],d[0],x0,x1],[p[1],d[1],y0,y1]]){
          if(Math.abs(v)<1e-9){ if(s<lo-1e-9||s>hi+1e-9) return null; continue; }
          const m=(lo-s)/v, n=(hi-s)/v; a=Math.max(a,Math.min(m,n)); b=Math.min(b,Math.max(m,n)); }
        return b-a>.02?[plus(p,times(a,d)),plus(p,times(b,d))]:null; }
      const grid=(m=ID,n=9,tone="mute")=>[[0,1],[1,0]].flatMap(([i,j])=>Array.from({length:2*n+1},(_,k)=>clip(times(k-n,col(m,i)),col(m,j)))).filter(Boolean).map(s=>ln(s,tone));
      // a·x + b·y = c 의 직선
      const eq=(a,b,c,tone="solid",o={})=>{ const n=a*a+b*b, s=clip([c*a/n,c*b/n],[-b,a]); return s?ln(s,tone,o):ln([[0,0],[0,0]],"mute"); };
      const shape=(id,ps,tone="",z=0,t=4,up=0)=>prism(id,ps.map(p=>at(p,0,z).slice(0,2)),{axis:"z",z:z+up,t,tone});
      const coin=(id,p,r=9,tone="",z=0,h=8,up=0)=>shape(id,circleP(24).map(q=>plus(p,times(2*r/U,q))),tone+" thin",z,h,up);
      function arrow(id,a,b,tone="acc",z=6,w=10){
        const d=plus(b,times(-1,a)), l=len(d); if(l*U<3) return coin(id,a,7,tone,z,5);
        const u=times(1/l,d), hd=Math.min(24/U,l*.6), k=l-hd, s=w/2/U, e=w*1.35/U, pt=(f,g)=>[a[0]+u[0]*f-u[1]*g,a[1]+u[1]*f+u[0]*g];
        return shape(id,[pt(0,-s),pt(k,-s),pt(k,-e),pt(l,0),pt(k,e),pt(k,s),pt(0,s)],tone,z,5);
      }
      const nm=(id,v,text,o={})=>{ const l=len(v)||1; return pill(id,plus(v,times((o.out??.5)/l,v)),text,o); };
      const corner=(p,a,b,s=.28)=>{ const u=times(s/len(a),a), v=times(s/len(b),b); return ln([plus(p,u),plus(plus(p,u),v),plus(p,v)],"solid"); };
      const V=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>at(p));
      return {at,ln,pill,axes,grid,eq,shape,coin,arrow,nm,corner,V};
    }
    // 이름표가 겹치면 위아래로 비켜 줘요.
    function tidy(sc){
      const done=[], size=l=>{ const [x,y]=P(l.x,l.y,l.z); return {x,y:y+l.dy,w:(textW(l.text,15,700)+26)*.7,h:21}; }, hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h;
      const axis=l=>/^a[xy]$/.test(l.id), out=[];
      for(const l of [...sc.L.filter(l=>!axis(l)),...sc.L.filter(axis)]){ const dy=[0,-30,30,-46,46,-64,64].find(d=>!done.some(b=>hit(size({...l,dy:l.dy+d}),b))); if(dy===undefined||axis(l)&&dy){ if(axis(l)) continue; } const m={...l,dy:l.dy+(dy||0)}; done.push(size(m)); out.push(m); }
      return {...sc,L:out};
    }
    // 뒤집힘을 알아보기 쉬운 F 모양
    const FP=[[.15,.1],[.4,.1],[.4,.6],[.8,.6],[.8,.8],[.4,.8],[.4,1.15],[.95,1.15],[.95,1.4],[.15,1.4]];
    const F1=(b,m,id,tone="sun",z=0)=>b.shape(id,FP.map(v=>mul(m,times(1.35,v))),tone,z,6);
    const F2=(b,m,id,tone="sun",z=0)=>b.shape(id,FP.map(v=>mul(m,plus([.08,.05],times(.55,v)))),tone,z,4);
    // 원래 모양을 점선으로 (small이면 한 칸 안에 들어가는 작은 F)
    const Fo=(b,m,small=0)=>{ const p=FP.map(v=>small?mul(m,plus([.08,.05],times(.55,v))):mul(m,times(1.35,v))); return b.ln([...p,p[0]],"",{over:1}); };
    const SQ=[[0,0],[1,0],[1,1],[0,1]];
    // 판 위의 장면: 축과 격자를 깔아 줘요.
    const view=(b,B,W=[],L=[],m=ID,n=9,names)=>{ const a=b.axes(names); return tidy({B,W:[...b.grid(m,n),...a.W,...W],L:[...a.L,...L],V:b.V}); };
    // 3차원 방: 수학의 (x, y, z)를 엔진 바닥 좌표로 옮겨요. 오른손 좌표계예요 (x는 왼쪽 아래, y는 오른쪽 아래, z는 위).
    const room=(s=48,L=4)=>{
      const at=p=>[p[1]*s,p[0]*s,p[2]*s];
      const wire=(ps,tone="solid",o={})=>({p:ps.map(at),tone,...o});
      const pill=(id,p,text,o={})=>{ const [x,y,z]=at(p); return {id,x,y,z,dy:-14,text,...o}; };
      const ball=(id,p,tone="sun",r=9)=>{ const [x,y,z]=at(p); return {id,x:x-r,y:y-r,z:z-r,w:2*r,d:2*r,h:2*r,tone}; };
      const axes=(l=L)=>({W:[wire([[0,0,0],[l,0,0]],"solid",{arrow:1}),wire([[0,0,0],[0,l,0]],"solid",{arrow:1}),wire([[0,0,0],[0,0,l]],"solid",{arrow:1})],
        L:[pill("ax",[l+.4,0,0],"x",{tone:"mute"}),pill("ay",[0,l+.4,0],"y",{tone:"mute"}),pill("az",[0,0,l+.4],"z",{tone:"mute"})]});
      // 한 칸 상자(정육면체)가 행렬 m을 만난 모양의 모서리 열두 개
      const cube=(m,tone="acc",o={})=>{ const pos=i=>[(i>>2)&1,(i>>1)&1,i&1], out=[]; for(let a=0;a<8;a++) for(const bit of [1,2,4]) if(!(a&bit)) out.push(wire([mul(m,pos(a)),mul(m,pos(a|bit))],tone,o)); return out; };
      const V=(a=L)=>[[a,a,0],[-a,-a,0],[a,-a,0],[-a,a,0],[0,0,a]].map(at);
      return {at,wire,pill,ball,axes,cube,V,s};
    };
    return {rad,fx,par,pair,fr,fq,dot,len,plus,times,mul,col,mm,det,det3,inv2,same,ID,says,mx,mxs,mxf,board,tidy,FP,F1,F2,Fo,SQ,view,room};
  })();
  const {fx,par,pair,mul,col,mm,ID,says,mx,board,view,F2}=K;

  const bd=board({U:44,x0:-1,x1:7,y0:-1,y1:7});
  const A5=[[1,1],[1,-1]], b5=board({U:34,x0:-1,x1:9,y0:-5,y1:5}), b7=board({U:40,x0:-1,x1:8,y0:-3,y1:5});
  const TXT=[["① + ② : 2x = 6 &nbsp;(y가 사라졌어요)","2로 나누면 x = 3","①에 넣으면 3 + y = 5, 그래서 y = 2"],["① − ② : 2y = 4 &nbsp;(x가 사라졌어요)","2로 나누면 y = 2","①에 넣으면 x + 2 = 5, 그래서 x = 3"]];
  const SYS=["x − y = 1","x + y = 2","2x + 2y = 10"], SEQ=[[1,-1,1],[1,1,2],[2,2,10]];
  const T3=["① − ② 해 보기","① + ③ 해 보기","①에 넣어 z 구하기","②와 ③으로 검산하기"];
  const CAND=[[3,2],[1,3],[5,1]];
  return {id:"solve",title:"연립방정식 풀기",sub:"조건이 여러 개일 때, 모두 맞는 숫자를 한 줄씩 지우며 찾아요.",legend:"격자 한 칸이 1이에요. 값은 실제로 계산했어요.",key:"연립방정식 소거법 가우스 해 없음 무수히 많음 행렬 식 세 개 검산",kit:K,
    init:()=>({step:0,x:1,y:1,op:-1,ph:0,kk:0,sy:0,cx:1,cy:1,t3:0,cd:1}), enter:S=>{ S.op=-1; S.ph=0; S.t3=0; },
    acts:{add:S=>{ S.op=0; S.ph=0; }, sub:S=>{ S.op=1; S.ph=0; }, next:S=>{ if(S.op>=0) S.ph=Math.min(2,S.ph+1); }, redo:S=>{ S.op=-1; S.ph=0; },
      n3:S=>{ S.t3=Math.min(4,S.t3+1); }, b3:S=>{ S.t3=Math.max(0,S.t3-1); }},
    goals:[["두 직선이 만나는 점",0],["한 글자씩 지우기",1],["곱해서 맞추기",2],["해가 없을 때와 많을 때",3],["행렬 모양으로 적기",4],["식이 셋일 때",5],["답 확인하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const ok=S.x+S.y===5&&S.x-S.y===1; return [["x + y",String(S.x+S.y)],["x − y",fx(S.x-S.y)],["두 조건",ok?"모두 맞아요":"아직이에요",ok?1:0]]; }
      if(s===1) return [["지운 글자",S.op<0?"–":S.op?"x":"y",S.op>=0?1:0],["찾은 값",S.op<0||!S.ph?"–":S.ph===1?(S.op?"y = 2":"x = 3"):"x = 3, y = 2",S.ph?1:0]];
      if(s===2){ const k=S.kk+1; return [["②에 곱한 수",k+"배"],["새 식",["x + 2y = 7","y = 2","−x = −3"][S.kk],k>1?1:0]]; }
      if(s===3) return [["둘째 식",SYS[S.sy]],["해의 수",["1개","0개","무수히 많음"][S.sy],1]];
      if(s===4){ const w=mul(A5,[S.cx,S.cy]); return [["지금 닿은 곳",pair(w)],["목표","(5, 1)",w[0]===5&&w[1]===1?1:0]]; }
      if(s===5) return [["알아낸 글자",(S.t3>=3?3:S.t3>=2?2:S.t3>=1?1:0)+" / 3",S.t3>=3?1:0],["식을 쓴 횟수",Math.min(S.t3,3)+"번"]];
      const [x,y]=CAND[S.cd]; return [["① x + 2y",String(x+2*y),x+2*y===7?1:0],["② 3x − y",String(3*x-y),3*x-y===7?1:0]]; },
    steps:[
      {n:"만나는 점",k:"직접 해보기",h:"두 조건이 만나는 곳을 찾아요",
       b:`<p>어른 <b>x</b>명과 아이 <b>y</b>명이 모두 5명이고, 어른이 아이보다 1명 많아요. 두 조건을 함께 만족하는 수가 <b>연립방정식</b>의 해예요.</p>`,
       c:S=>{ const a=S.x+S.y, d=S.x-S.y, ok=a===5&&d===1; return ctl(range("어른 x","x",S.x,0,6,1,S.x+"명","0명","6명")+range("아이 y","y",S.y,0,6,1,S.y+"명","0명","6명"))+says(`x + y = ${a} ${a===5?"맞아요":"(5여야 해요)"}<br>x − y = ${fx(d)} ${d===1?"맞아요":"(1이어야 해요)"}`)+says(ok?"두 직선이 <b>만나는 점</b>이에요. 해는 (3, 2) 하나예요.":a===5||d===1?"직선 하나 위에만 있어요. 아직 해가 아니에요.":"두 직선 어디에도 없어요."); },
       scene:S=>{ const ok=S.x+S.y===5&&S.x-S.y===1; return view(bd,[bd.coin("pt",[S.x,S.y],14,ok?"sun":"dark",0,10)],[bd.eq(1,1,5,"acc"),bd.eq(1,-1,1,"sun")],[bd.pill("l1",[.5,5.7],"x + y = 5",{tone:"mute"}),bd.pill("l2",[6.2,4.5],"x − y = 1",{tone:"mute"}),bd.pill("lp",[S.x,S.y],`(${S.x}, ${S.y})`,{z:22,dy:-18,tone:ok?"sun":""})]); }},
      {n:"지우기",k:"직접 해보기",h:"두 식을 더하거나 빼서 지워요",
       b:`<p>두 식을 더하거나 빼서 글자 하나를 지우는 일을 <b>소거</b>라고 해요. 어느 쪽을 눌러도 답은 같아요.</p>`,
       c:S=>{ const o=S.op, lines=o<0?"":TXT[o].slice(0,S.ph+1).join("<br>"); return ctl((o<0?act("add","① + ② 더하기")+act("sub","① − ② 빼기",1):(S.ph<2?act("next",S.ph?"찾은 값을 ①에 넣기":"2로 나누기"):"")+act("redo","처음부터",1)))+says(`① x + y = 5<br>② x − y = 1`)+(o<0?says("한 글자가 없어지는 쪽을 골라 보세요."):says(lines)); },
       r:`컴퓨터도 큰 연립방정식을 이 방법(가우스 소거법)으로 풀어요. 식이 많아도 한 글자씩 지워 가요.`,
       scene:S=>{ const o=S.op, W=[bd.eq(1,1,5,"acc"),bd.eq(1,-1,1,"sun")], L=[bd.pill("l1",[.5,5.7],"①",{tone:"mute"}),bd.pill("l2",[6.2,5.1],"②",{tone:"mute"})], B=[];
         if(o>=0){ W.push(o===0?bd.eq(1,0,3,"solid thick"):bd.eq(0,1,2,"solid thick")); L.push(bd.pill("ln",o===0?[3,6.4]:[6.2,2],S.ph?(o===0?"x = 3":"y = 2"):(o===0?"2x = 6":"2y = 4"),{tone:"sun"})); }
         if(o>=0&&S.ph===2){ B.push(bd.coin("pt",[3,2],14,"sun",0,10)); L.push(bd.pill("lp",[3,2],"(3, 2)",{z:22,dy:-18,tone:"sun"})); }
         return view(bd,B,W,L); }},
      {n:"곱하기",k:"직접 해보기",h:"곱해서 개수를 맞춰요",
       b:`<p>이번에는 그냥 빼도 글자가 안 지워져요. 한 식에 <b>같은 수를 곱해</b> x나 y의 개수를 맞춘 뒤에 빼요.</p>`,
       c:S=>{ const k=S.kk+1, A=2-k, B=3-k, Cc=12-5*k; return ctl(picks("②에 곱할 수","kk",["1배","2배","3배"],S.kk))+says(`① − ${k}×② :<br><b>${fx(A)}x + ${fx(B)}y = ${fx(Cc)}</b>`)+says(["x와 y가 둘 다 남았어요. 다른 수를 곱해 봐요.","x가 사라졌어요. y = 2예요.","y가 사라졌어요. x = 3이에요."][S.kk]+" 새 식의 직선도 (3, 2)를 지나요."); },
       r:`수를 곱해 식을 바꿔도 해는 변하지 않아요.`,
       scene:S=>{ const k=S.kk+1, A=2-k, B=3-k, Cc=12-5*k; return view(bd,[bd.coin("pt",[3,2],13,"sun",0,10)],[bd.eq(2,3,12,"acc"),bd.eq(1,1,5,"sun"),bd.eq(A,B,Cc,"solid thick")],[bd.pill("l1",[5.9,1.3],"① 2x+3y=12",{tone:"mute"}),bd.pill("l2",[1.1,5],"② x+y=5",{tone:"mute"}),bd.pill("ln",k===3?[3.1,-.5]:k===2?[6.3,2.35]:[7,.3],"새 식",{tone:"sun"})]); }},
      {n:"해 없음",k:"직접 해보기",h:"만나지 않거나 포개지는 직선",
       b:`<p>두 직선은 한 점에서 만나기도 하지만, <b>나란히 달리거나</b> 아예 겹치기도 해요. 소거해 보면 알 수 있어요.</p>`,
       c:S=>ctl(picks("① x + y = 5 와 짝지을 식","sy",SYS,S.sy))+says(["소거하면 2x = 6이 돼서 값이 하나로 정해져요. 해는 (3, 2) 하나예요.","① − ② 를 하면 <b>0 = 3</b>이 돼요. 거짓이라서 <b>해가 없어요</b>. 직선이 만나지 않아요.","② − 2×① 를 하면 <b>0 = 0</b>이 돼요. 언제나 참이라서 <b>해가 무수히 많아요</b>. 두 직선이 포개져요."][S.sy]),
       r:`왼쪽 숫자가 몇 배 관계인지 보면 미리 알 수 있어요.`,
       scene:S=>{ const [a,b,c]=SEQ[S.sy], B=S.sy?[]:[bd.coin("pt",[3,2],14,"sun",0,10)], L=[bd.pill("l1",[.5,5.7],"x + y = 5",{tone:"mute"})]; if(S.sy===0) L.push(bd.pill("l2",[6.2,4.5],"x − y = 1",{tone:"mute"}),bd.pill("lp",[3,2],"해 (3, 2)",{z:22,dy:-18,tone:"sun"})); if(S.sy===1) L.push(bd.pill("l2",[5.5,-.2],"x + y = 2",{tone:"mute"}),bd.pill("lx",[4,3.4],"만나지 않아요",{tone:"bad"})); if(S.sy===2) L.push(bd.pill("lx",[5.3,2.7],"두 직선이 포개져요",{tone:"sun"}));
         return view(bd,B,[bd.eq(a,b,c,S.sy===2?"sun thick":"sun"),bd.eq(1,1,5,"acc")],L); }},
      {n:"행렬로",k:"직접 해보기",h:"세로줄 두 개를 섞어요",
       b:`<p>같은 식을 숫자 상자로 적어요. 첫 세로줄 x번과 둘째 세로줄 y번을 이어 붙여 <b>목표 (5, 1)</b>에 닿으면 해예요.</p>`,
       c:S=>{ const w=mul(A5,[S.cx,S.cy]), ok=w[0]===5&&w[1]===1; return ctl(range("① 의 횟수 x","cx",S.cx,0,4,1,S.cx+"번","0","4")+range("② 의 횟수 y","cy",S.cy,0,4,1,S.cy+"번","0","4"))+says(`${mx(A5)} ${pair([S.cx,S.cy])} = ${pair(w)}`)+says(ok?"닿았어요! <b>x = 3, y = 2</b>예요. 위의 직선 그림과 같은 답이에요.":"목표 (5, 1)에 닿게 횟수를 바꿔 보세요."); },
       scene:S=>{ const t1=[S.cx,S.cx], t2=[S.cx+S.cy,S.cx-S.cy], hit=t2[0]===5&&t2[1]===1, B=[b5.coin("goal",[5,1],14,hit?"sun":"ghost",0,8)], L=[b5.pill("lg",[5,1],"목표 (5, 1)",{dy:-34,tone:"mute"})];
         if(S.cx) B.push(b5.arrow("a1",[0,0],t1,"acc",10,9)); if(S.cy) B.push(b5.arrow("a2",t1,t2,"sun",18,9));
         if(S.cx) L.push(b5.pill("n1",[t1[0]/2-.4,t1[1]/2+.7],`${S.cx}×①`)); if(S.cy) L.push(b5.pill("n2",[(t1[0]+t2[0])/2+.6,(t1[1]+t2[1])/2-.2],`${S.cy}×②`));
         return view(b5,B,[],L,A5,7); }},
      {n:"식이 셋",k:"직접 해보기",h:"세 개의 식도 한 줄씩 지워요",legend:"기둥 높이가 찾은 값이에요. 값은 실제로 계산했어요.",
       b:`<p>글자가 셋이면 식도 셋이 필요해요. 한 번에 한 글자씩 줄여 가면 같은 방법으로 풀려요.</p>`,
       c:S=>{ const L=["① x + y + z = 6<br>② x − y + z = 2<br>③ x + y − z = 0","① − ② : 2y = 4, 그래서 <b>y = 2</b>","① + ③ : 2x + 2y = 6, y = 2를 넣으면 <b>x = 1</b>","① 에 넣으면 1 + 2 + z = 6, 그래서 <b>z = 3</b>","② 1 − 2 + 3 = 2 맞아요<br>③ 1 + 2 − 3 = 0 맞아요"]; return ctl((S.t3<4?act("n3",T3[S.t3]):"")+(S.t3?act("b3","한 걸음 뒤로",1):""))+says(L[0])+(S.t3?says(L.slice(1,S.t3+1).join("<br>")):""); },
       scene:S=>{ const V=[["x",1,-170,"acc",S.t3>=2],["y",2,0,"sun",S.t3>=1],["z",3,170,"green",S.t3>=3]], B=[], L=[]; for(const [t,v,x,m,ok] of V){ if(ok){ const b=part("bar","b"+t,x,0,{w:70,d:70,h:v*40,m,grow:1}); B.push(b); L.push(under(b,`${t} = ${v}`,{tone:"sun"})); } else { const g={id:"g"+t,x:x-35,y:-35,z:0,w:70,d:70,h:40,face:"?",fs:30,tone:"ghost"}; B.push(g); L.push(under(g,`${t} = ?`)); } }
         return {B,L,V:[[-170,0,160],[170,0,0]]}; }},
      {n:"답 확인",k:"직접 해보기",h:"모든 식에 넣어 확인해요",
       b:`<p>답을 찾았으면 <b>모든 식에 넣어</b> 맞는지 봐요. 한 식만 맞으면 그 직선 위의 점일 뿐, 해는 아니에요.</p>`,
       c:S=>{ const [x,y]=CAND[S.cd], v1=x+2*y, v2=3*x-y, ok=v1===7&&v2===7; return ctl(picks("후보 답 (x, y)","cd",CAND.map(c=>pair(c)),S.cd))+says(`① x + 2y = ${x} + ${2*y} = ${v1} ${v1===7?"맞아요":"달라요"}<br>② 3x − y = ${3*x} − ${y} = ${v2} ${v2===7?"맞아요":"달라요"}`)+says(ok?"두 식이 <b>모두</b> 맞아요. 이 점이 해예요.":"한 식만 맞아요. 한 직선 위의 점일 뿐 해가 아니에요."); },
       r:`계산 프로그램도 구한 답을 식에 다시 넣어 확인해요.`,
       scene:S=>{ const [x,y]=CAND[S.cd], ok=x+2*y===7&&3*x-y===7; return view(b7,[b7.coin("pt",[x,y],13,ok?"sun":"dark",0,10)],[b7.eq(1,2,7,"acc"),b7.eq(3,-1,7,"sun")],[b7.pill("l1",[-.2,3.9],"x + 2y = 7",{tone:"mute"}),b7.pill("l2",[2.2,-1.9],"3x − y = 7",{tone:"mute"}),b7.pill("lp",[x,y],pair([x,y]),{z:22,dy:-18,tone:ok?"sun":""})]); }}
    ]};
})();

{ // ───── 기존 matrix 뒤에 이어 붙이는 단계: 거울과 눕히기, 목표 맞추기
  const {pair,mul,col,same,says,mx,board,view,F1,Fo}=SOLVE.kit, bd=board();
  const MR=[["가로 거울",[[1,0],[0,-1]]],["세로 거울",[[-1,0],[0,1]]],["대각 거울",[[0,1],[1,0]]],["가로로 눕히기",[[1,0],[0,0]]],["세로로 눕히기",[[0,0],[0,1]]]];
  const ML=[[[-4,0],[4,0]],[[0,-4],[0,4]],[[-3.8,-3.8],[3.8,3.8]],[[-4,0],[4,0]],[[0,-4],[0,4]]], MP=[[-3.1,.7],[.8,-3.1],[-2.6,-3.2],[-3.1,.7],[.8,-3.1]];
  const V4=[[1,0],[0,1],[1,1],[-1,1]], SYM=["→","↑","↗","↖"], TG=[["돌리며 키우기",[[1,-1],[1,1]]],["대각선 거울",[[0,1],[1,0]]],["옆으로 밀기",[[1,1],[0,1]]]];
  const mine=S=>{ const p=V4[S.mp], q=V4[S.mq]; return [[p[0],q[0]],[p[1],q[1]]]; };
  more(KEEP["matrix"],{init:{mr:0,mt:0,mp:2,mq:0},
    acts:{mnext:S=>{ S.mt=(S.mt+1)%3; }},
    goals:[["거울과 눕히기",0],["목표 모양 만들기",1]],
    steps:[
      {n:"거울",k:"직접 해보기",h:"뒤집고 눕히는 행렬",
       b:`<p><b>거울</b>은 한 줄을 접는 선으로 삼아 격자를 뒤집어요. 한 줄 위로 납작하게 누르는 <b>눕히기</b>도 있어요.</p>`,
       c:S=>{ const m=MR[S.mr][1]; return ctl(picks("무엇을 할까요?","mr",MR.map(x=>x[0]),S.mr))+says(`지금 행렬 ${mx(m)}`)+says(S.mr<3?`F가 거울에 비친 모양으로 <b>뒤집혔어요</b>. ①은 ${pair(col(m,0))}, ②는 ${pair(col(m,1))}로 가요.`:`${S.mr===3?"②":"①"}가 (0, 0)으로 가서 격자가 <b>선 하나</b>로 눌렸어요. 되돌릴 수 없어요.`); },
       hud:S=>{ const m=MR[S.mr][1]; return [["① (1, 0)이 간 곳",pair(col(m,0)),1],["② (0, 1)이 간 곳",pair(col(m,1)),1]]; },
       scene:S=>{ const m=MR[S.mr][1], flat=S.mr>2; return view(bd,[F1(bd,m,"F",""),bd.arrow("e1",[0,0],col(m,0),"acc",8),bd.arrow("e2",[0,0],col(m,1),"sun",16)],[bd.ln(ML[S.mr],"sun")],[bd.nm("l1",col(m,0),"①",{out:flat?1:.45}),bd.nm("l2",col(m,1),"②",{out:flat?1.2:.45}),bd.pill("lm",MP[S.mr],S.mr<3?"거울 선":"여기로 눌려요",{tone:"sun"})],m); }},
      {n:"맞추기",k:"직접 해보기",h:"목표 모양을 만들어 봐요",
       b:`<p>점선이 가야 할 목표예요. ①과 ②가 갈 곳을 골라 보세요. 세로줄 두 개만 맞으면 격자 전체가 맞아요.</p>`,
       c:S=>{ const T=TG[S.mt][1], M=mine(S), ok=same(M,T), a=same([col(M,0)],[col(T,0)]), b=same([col(M,1)],[col(T,1)]); return ctl(picks("① 이 가는 곳","mp",SYM,S.mp)+picks("② 가 가는 곳","mq",SYM,S.mq)+act("mnext","다른 목표 보기",1))+says(`목표 「${TG[S.mt][0]}」: ①은 ${pair(col(T,0))}, ②는 ${pair(col(T,1))}로 가요.`)+says(ok?"<b>딱 맞아요!</b> 지금 행렬 "+mx(M):`①은 ${pair(col(M,0))} ${a?"맞아요":"달라요"}, ②는 ${pair(col(M,1))} ${b?"맞아요":"달라요"}.`); },
       hud:S=>{ const T=TG[S.mt][1], M=mine(S); return [["목표 ①",pair(col(T,0))],["내 ①",pair(col(M,0)),same([col(M,0)],[col(T,0)])?1:0],["목표 ②",pair(col(T,1))],["내 ②",pair(col(M,1)),same([col(M,1)],[col(T,1)])?1:0]]; },
       scene:S=>{ const T=TG[S.mt][1], M=mine(S), ok=same(M,T); return view(bd,[F1(bd,M,"F",ok?"acc":""),bd.arrow("e1",[0,0],col(M,0),"acc",8),bd.arrow("e2",[0,0],col(M,1),"sun",16)],[Fo(bd,T)],[bd.nm("l1",col(M,0),"①",{out:.45}),bd.nm("l2",col(M,1),"②",{out:.45}),bd.pill("lo",[0,-3.3],ok?"딱 맞아요!":"점선이 목표예요",{tone:ok?"sun":"mute"})],M); }}
    ]});
}

{ // ───── 기존 compose 뒤에 이어 붙이는 단계: 곱셈 계산, 규칙 점검
  const {fx,par,mul,col,mm,ID,same,says,mx,board,view,F1,Fo}=SOLVE.kit, bd=board();
  const A=[[1,1],[0,1]], BS=[["돌리기",[[0,-1],[1,0]]],["가로 2배",[[2,0],[0,1]]],["거울",[[1,0],[0,-1]]]], EN=["왼쪽 위","오른쪽 위","왼쪽 아래","오른쪽 아래"];
  const C3=[[1,0],[1,1]], B8=BS[0][1], CL=["A × I = A","A × B = B × A","(A × B) × C = A × (B × C)"];
  const sides=c=>[[mm(A,ID),A],[mm(A,B8),mm(B8,A)],[mm(mm(A,B8),C3),mm(A,mm(B8,C3))]][c];
  more(KEEP["compose"],{init:{cr:1,cb:0,cl:1},
    goals:[["곱셈 한 칸씩 계산하기",0],["곱셈의 규칙 점검",1]],
    steps:[
      {n:"곱 계산",k:"직접 해보기",h:"행렬끼리 곱하는 계산",
       b:`<p>AB의 한 칸은 A의 <b>가로줄</b>과 B의 <b>세로줄</b>을 곱해 더한 값이에요.</p>`,
       c:S=>{ const B=BS[S.cb][1], AB=mm(A,B), i=S.cr>>1, j=S.cr&1; return ctl(picks("B","cb",BS.map(b=>b[0]),S.cb)+picks("AB에서 구할 칸","cr",EN,S.cr))+says(`A의 ${i+1}째 가로줄 · B의 ${j+1}째 세로줄<br>${A[i][0]}×${par(B[0][j])} + ${A[i][1]}×${par(B[1][j])} = <b>${fx(AB[i][j])}</b>`)+says(`AB = ${mx(AB)}`); },
       hud:S=>{ const AB=mm(A,BS[S.cb][1]); return [["고른 칸",EN[S.cr]],["값",fx(AB[S.cr>>1][S.cr&1]),1]]; },
       scene:S=>{ const B=BS[S.cb][1], AB=mm(A,B), j=S.cr&1; return view(bd,[F1(bd,AB,"F",""),bd.arrow("cb",[0,0],col(B,j),"sun",8,8),bd.arrow("cab",[0,0],col(AB,j),"acc",16,12)],[],[bd.nm("l1",col(B,j),`B의 ${j+1}째 세로줄`,{out:.9}),bd.nm("l2",col(AB,j),`AB의 ${j+1}째 세로줄`,{out:.9})],AB); }},
      {n:"규칙",k:"직접 해보기",h:"곱셈 규칙을 숫자로 점검해요",
       b:`<p>믿기 전에 숫자로 확인해 봐요. A는 밀기, B는 돌리기, C는 위로 미는 변환이에요.</p>`,
       c:S=>{ const [l,r]=sides(S.cl), eq=same(l,r); return ctl(picks("확인할 규칙","cl",CL,S.cl))+says(`왼쪽 ${mx(l)}`)+says(`오른쪽 ${mx(r)}`)+says(eq?(S.cl===0?"같아요. 단위행렬 I를 곱하면 그대로예요.":"같아요. 순서만 지키면 묶는 방법은 달라도 돼요."):"<b>달라요!</b> 곱하는 순서를 바꾸면 결과가 달라질 수 있어요."); },
       hud:S=>{ const [l,r]=sides(S.cl); return [["두 쪽",same(l,r)?"같아요":"달라요",1]]; },
       scene:S=>{ const [l,r]=sides(S.cl), eq=same(l,r); return view(bd,[F1(bd,l,"F",eq?"sun":"bad")],[Fo(bd,r)],[bd.pill("lo",[0,-3.4],eq?"왼쪽과 오른쪽이 같아요":"점선이 오른쪽 결과예요",{tone:eq?"sun":"bad"})],l); }}
    ]});
}

const DETER=(()=>{
  const {fx,par,pair,mul,col,mm,det,det3,says,mx,board,view,F2,SQ,room,times,tidy}=SOLVE.kit;
  const base=board(), b2=board({U:34,x0:-4,x1:6,y0:-4,y1:7}), b3=board({U:36,x0:-2,x1:10,y0:-3,y1:5}), b5=board({U:34,x0:-4,x1:9,y0:-5,y1:5}), b7=board({U:30,x0:-2,x1:10,y0:-4,y1:7});
  const tile=(b,m,tone="",z=0)=>b.shape("tile",SQ.map(v=>mul(m,v)),tone,z,4);
  const arrows=(b,m)=>[b.arrow("e1",[0,0],col(m,0),"acc",12,8),b.arrow("e2",[0,0],col(m,1),"sun",20,8)];
  const M1=[["가로 2배",[[2,0],[0,1]],"가로만 2배라서 넓이도 2배예요."],["2배와 3배",[[2,0],[0,3]],"가로 2배, 세로 3배라서 2×3 = 6배예요."],["옆으로 밀기",[[1,1],[0,1]],"기울었지만 밑변과 높이가 그대로라서 넓이도 그대로예요."],["90° 돌리기",[[0,-1],[1,0]],"돌려도 크기는 그대로예요. 넓이가 변하지 않아요."]];
  const BS=[["가로 3배",[[3,0],[0,1]]],["거울",[[1,0],[0,-1]]],["90° 돌리기",[[0,-1],[1,0]]],["옆으로 밀기",[[1,2],[0,1]]]], A5=[[2,0],[1,1]];
  const M3=[["2배로 키우기",[[2,0,0],[0,2,0],[0,0,2]]],["가로만 2배",[[2,0,0],[0,1,0],[0,0,1]]],["옆으로 밀기",[[1,1,0],[0,1,0],[0,0,1]]],["위를 눌러 납작",[[1,0,0],[0,1,0],[0,0,0]]]], r6=room(42,3);
  const diag=m=>m.every((r,i)=>r.every((v,j)=>i===j||v===0));
  const sol=k=>{ const y=2/(k-1); return [6-y,y]; };
  return {id:"det",title:"넓이가 변하는 배율",sub:"격자가 늘어난 만큼이 행렬식이에요. 숫자 네 개로 바로 구해요.",legend:"옮기기 전 격자 한 칸이 1이에요. 값은 실제로 계산했어요.",key:"행렬식 넓이 배율 부피 뒤집힘 납작 곱셈 3×3 해가 있는지",
    init:()=>({step:0,m1:1,rb:1,rc:1,m3:2,bp:2,bq:1,mb:0,m6:0,k7:2}),
    goals:[["한 칸의 넓이 배율",0],["ad − bc 계산하기",1],["음수와 뒤집힘",2],["0이면 납작해져요",3],["곱하면 배율도 곱해져요",4],["3×3은 부피 배율",5],["풀리는지 미리 알기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const m=M1[S.m1][1]; return [["① 이 간 곳",pair(col(m,0))],["② 가 간 곳",pair(col(m,1))],["넓이 배율",fx(Math.abs(det(m)))+"배",1]]; }
      if(s===1){ const d=6-S.rb*S.rc; return [["ad","6"],["bc",fx(S.rb*S.rc)],["행렬식",fx(d),1]]; }
      if(s===2){ const d=4-S.m3; return [["행렬식",fx(d),1],["F의 모양",d>0?"그대로":d<0?"뒤집힘":"납작해요"]]; }
      if(s===3){ const d=2*S.bq-S.bp; return [["행렬식",fx(d),1],["격자",d?"넓이가 있어요":"한 줄로 눌렸어요"]]; }
      if(s===4){ const B=BS[S.mb][1], AB=mm(A5,B); return [["A의 배율","2"],["B의 배율",fx(det(B))],["AB의 배율",fx(det(AB)),1]]; }
      if(s===5){ const v=det3(M3[S.m6][1]); return [["부피 배율",fx(v)+"배",1],["한 칸 상자","→ "+fx(v)+"칸"]]; }
      const d=S.k7-1; return [["행렬식",fx(d),1],["해",d?pair(sol(S.k7),0):"하나로 안 정해져요"]]; },
    steps:[
      {n:"한 칸",k:"직접 해보기",h:"한 칸이 몇 칸이 될까요?",
       b:`<p>한 칸짜리 정사각형이 행렬을 만나면 평행사변형이 돼요. 그 넓이가 원래의 몇 배인지가 <b>행렬식</b>이에요.</p>`,
       c:S=>{ const [,m,note]=M1[S.m1]; return ctl(picks("어떤 변환?","m1",M1.map(x=>x[0]),S.m1))+says(`지금 행렬 ${mx(m)}`)+says(`한 칸이 <b>${fx(Math.abs(det(m)))}칸</b>이 됐어요. ${note}`); },
       scene:S=>{ const m=M1[S.m1][1], d=Math.abs(det(m)); return view(base,[tile(base,m,"acc"),F2(base,m,"F","sun",6),...arrows(base,m)],[base.ln([...SQ,SQ[0]],"",{over:1})],[base.pill("la",mul(m,[.5,.5]),`넓이 ${fx(d)}`,{z:24,dy:-12,tone:"sun"})],m); }},
      {n:"ad − bc",k:"직접 해보기",h:"숫자 네 개로 넓이를 구해요",
       b:`<p>행렬식은 <b>ad − bc</b>예요. 점선 직사각형(넓이 ad)에서 bc만큼을 빼는 셈이에요.</p>`,
       c:S=>{ const d=6-S.rb*S.rc; return ctl(range("b (② 의 가로)","rb",S.rb,-3,3,1,fx(S.rb),"−3","3")+range("c (① 의 세로)","rc",S.rc,-3,3,1,fx(S.rc),"−3","3"))+says(`a = 2, d = 3이라서 ad = 6<br>bc = ${par(S.rb)} × ${par(S.rc)} = ${fx(S.rb*S.rc)}<br>6 − ${par(S.rb*S.rc)} = <b>${fx(d)}</b>`)+says(d>0?`넓이가 ${fx(d)}배예요.`:d===0?"넓이가 0이에요. 납작해졌어요.":`넓이는 ${fx(-d)}배이고 뒤집혔어요.`); },
       scene:S=>{ const m=[[2,S.rb],[S.rc,3]], d=6-S.rb*S.rc; return view(b2,[tile(b2,m,d<0?"bad":"acc"),F2(b2,m,"F","sun",6),...arrows(b2,m)],[b2.ln([[0,0],[2,0],[2,3],[0,3],[0,0]],"",{over:1})],[b2.pill("lr",[1,3],"ad = 6",{z:6,tone:"mute"}),b2.pill("la",mul(m,[.5,.5]),`넓이 ${fx(Math.abs(d))}`,{z:24,dy:-12,tone:d<0?"bad":"sun"})],m,9); }},
      {n:"뒤집힘",k:"직접 해보기",h:"음수면 거울처럼 뒤집혀요",
       b:`<p>②가 ①을 넘어 반대편으로 가면 격자가 <b>뒤집혀요</b>. 행렬식이 음수가 되고, F는 거울에 비친 모양이 돼요.</p>`,
       c:S=>{ const d=4-S.m3; return ctl(range("② 의 가로 (② = (m, 2))","m3",S.m3,-1,6,1,fx(S.m3),"−1","6"))+says(`① = (2, 1)<br>2×2 − ${par(S.m3)}×1 = <b>${fx(d)}</b>`)+says(d>0?`F가 그대로 보여요. 넓이는 ${fx(d)}배예요.`:d===0?"② 가 ①과 같은 줄에 겹쳐서 납작해졌어요.":`F가 <b>뒤집혔어요</b>. 넓이는 ${fx(-d)}배예요.`); },
       scene:S=>{ const m=[[2,S.m3],[1,2]], d=4-S.m3; return view(b3,[tile(b3,m,d<0?"bad":"acc"),F2(b3,m,"F","sun",6),...arrows(b3,m)],[b3.eq(1,-2,0,"mute")],[b3.pill("lf",mul(m,[.5,.5]),d>0?"그대로":d<0?"뒤집힘":"납작",{z:24,dy:-12,tone:d<0?"bad":"sun"})],m,9); }},
      {n:"납작해짐",k:"직접 해보기",h:"행렬식을 0으로 만들어 봐요",
       b:`<p>② 를 ①과 <b>같은 줄</b>에 놓으면 행렬식이 0이에요. 넓이가 사라지고 격자는 한 줄로 납작하게 눌려요.</p>`,
       c:S=>{ const d=2*S.bq-S.bp; return ctl(range("② 의 가로","bp",S.bp,-2,6,1,fx(S.bp),"−2","6")+range("② 의 세로","bq",S.bq,-1,3,1,fx(S.bq),"−1","3"))+says(`① = (2, 1)이라서<br>2×${par(S.bq)} − ${par(S.bp)}×1 = <b>${fx(d)}</b>`)+says(d?"아직 넓이가 있어요. 0을 만들어 보세요.":`0이에요! 짙은 화살표 방향의 점들이 모두 (0, 0)으로 눌려요.`); },
       scene:S=>{ const m=[[2,S.bp],[1,S.bq]], d=2*S.bq-S.bp, n=[S.bp,-2], l=Math.hypot(...n), B=[tile(b3,m,d?"acc":"bad"),F2(b3,m,"F","sun",6),...arrows(b3,m)], W=[], L=[b3.pill("la",mul(m,[.5,.5]),d?`넓이 ${fx(Math.abs(d))}`:"넓이 0",{z:24,dy:-12,tone:d?"sun":"bad"})]; if(!d){ B.push(b3.arrow("nv",[0,0],times(2.2/l,n),"dark",28,9)); L.push(b3.nm("ln",times(2.2/l,n),"0으로 눌려요",{out:.9})); } return view(b3,B,W,L,m,9); }},
      {n:"곱하면",k:"직접 해보기",h:"두 번 바꾸면 배율도 곱해져요",
       b:`<p>변환을 이어서 하면 넓이 배율도 <b>이어서 곱해져요</b>. A는 2배예요. B를 고르고, 곱한 AB를 직접 계산해 확인해요.</p>`,
       c:S=>{ const B=BS[S.mb][1], AB=mm(A5,B); return ctl(picks("B 고르기","mb",BS.map(x=>x[0]),S.mb))+says(`A의 행렬식 2, B의 행렬식 ${fx(det(B))}<br>2 × ${par(det(B))} = <b>${fx(2*det(B))}</b>`)+says(`AB = ${mx(AB)}를 직접 계산한 행렬식도 <b>${fx(det(AB))}</b>예요. 같아요!`); },
       scene:S=>{ const B=BS[S.mb][1], AB=mm(A5,B); return view(b5,[tile(b5,AB,det(AB)<0?"bad":"acc"),F2(b5,AB,"F","sun",6),...arrows(b5,AB)],[b5.ln([...SQ.map(v=>mul(B,v)),mul(B,SQ[0])],"",{over:1})],[b5.pill("lb",mul(B,[.5,.5]),`B만 ${fx(Math.abs(det(B)))}배`,{z:6,tone:"mute"}),b5.pill("la",mul(AB,[.5,.5]),`AB ${fx(Math.abs(det(AB)))}배`,{z:24,dy:-12,tone:det(AB)<0?"bad":"sun"})],AB,7); }},
      {n:"부피",k:"직접 해보기",h:"3×3은 상자의 부피 배율이에요",legend:"한 칸짜리 상자가 변한 모양이에요. 값은 실제로 계산했어요.",
       b:`<p>3×3 행렬은 한 칸짜리 상자(정육면체)를 바꿔요. 새 상자의 <b>부피</b>가 3×3 행렬식이에요. 납작해지면 0이에요.</p>`,
       c:S=>{ const [,m]=M3[S.m6], v=det3(m); return ctl(picks("어떤 변환?","m6",M3.map(x=>x[0]),S.m6))+says(`${mx(m)}의 행렬식은 <b>${fx(v)}</b>`)+says(v===0?"상자가 판 하나로 눌려서 부피가 0이에요.":diag(m)?`늘어난 비율을 곱하면 ${m.map((r,i)=>r[i]).join(" × ")} = ${fx(v)}예요.`:`기울였지만 부피는 ${fx(v)}배 그대로예요.`); },
       scene:S=>{ const m=M3[S.m6][1], v=det3(m), ax=r6.axes(3), B=diag(m)?[{id:"cb",x:0,y:0,z:0,w:m[1][1]*42,d:m[0][0]*42,h:m[2][2]*42,tone:"acc thin"}]:[]; return tidy({B,W:[...ax.W,...r6.cube([[1,0,0],[0,1,0],[0,0,1]],"mute",{}),...r6.cube(m,"acc",{})],L:[...ax.L,r6.pill("lv",[0,0,2.5],`부피 ${fx(v)}`,{tone:"sun",dy:-8})],V:r6.V(3)}); }},
      {n:"풀리나",k:"직접 해보기",h:"행렬식이 풀리는지 알려 줘요",
       b:`<p>연립방정식 x + y = 6, x + k·y = 8이에요. 행렬식 <b>k − 1</b>이 0이 아니면 해가 하나 있고, 0이면 직선이 나란해요.</p>`,
       c:S=>{ const d=S.k7-1, [x,y]=sol(S.k7); return ctl(range("k","k7",S.k7,-1,3,1,fx(S.k7),"−1","3"))+says(`행렬식 = 1×${par(S.k7)} − 1×1 = <b>${fx(d)}</b>`)+says(d?`해가 하나예요. x = ${fx(x)}, y = ${fx(y)}`:"행렬식이 0이에요. 직선이 나란해서 <b>해가 없어요</b>."); },
       scene:S=>{ const d=S.k7-1, [x,y]=sol(S.k7), B=d?[b7.coin("pt",[x,y],13,"sun",0,10)]:[], L=[b7.pill("l1",[.3,6.7],"x + y = 6",{tone:"mute"}),b7.pill("l2",S.k7===0?[8.7,-3]:[9,.6],S.k7===0?"x = 8":S.k7===1?"x + y = 8":S.k7<0?`x − ${-S.k7===1?"":-S.k7}y = 8`:`x + ${S.k7}y = 8`,{tone:"mute"})]; L.push(d?b7.pill("lp",[x,y],pair([x,y],0),{z:22,dy:-18,tone:"sun"}):b7.pill("lx",[3,-2.5],"만나지 않아요",{tone:"bad"})); return view(b7,B,[b7.eq(1,1,6,"acc"),b7.eq(1,S.k7,8,"sun")],L); }}
    ]};
})();

const INVERSE=(()=>{
  const {fx,par,pair,mul,col,mm,det,inv2,same,ID,says,mx,mxf,board,view,F1,F2,Fo,SQ}=SOLVE.kit;
  const base=board(), b3=board({U:38,x0:-3,x1:6,y0:-3,y1:6}), b4=board({U:42,x0:-3,x1:4,y0:-3,y1:7}), b5=board({U:34,x0:-1,x1:10,y0:-1,y1:7}), b6=board({U:40,x0:-3,x1:6,y0:-3,y1:4}), b7=board({U:60,x0:-1,x1:4,y0:-1,y1:3});
  const ACT=[["가로 2배",[[2,0],[0,1]]],["90° 돌리기",[[0,-1],[1,0]]],["옆으로 밀기",[[1,1],[0,1]]]];
  const A3=[[1,1],[1,2]], CAND=[[[2,1],[1,1]],[[2,-1],[-1,1]],[[1,-1],[-1,2]]], WHY=["대각 두 칸을 맞바꾸기만 하고 부호를 안 바꿨어요.","대각 두 칸을 맞바꾸고 나머지에 마이너스를 붙였어요.","부호만 바꾸고 대각 두 칸을 맞바꾸지 않았어요."];
  const A5=[[2,1],[1,1]], I5=[[1,-1],[-1,2]], BV=[[7,4],[5,3],[8,5]];
  const SA=[[1,1],[0,1]], SB=[[2,0],[0,1]], AB=mm(SA,SB), IA=inv2(SA), IB=inv2(SB), ORD=[["A를 먼저 풀기",mm(IB,IA)],["B를 먼저 풀기",mm(IA,IB)]];
  const EPS=[1,.5,.25,.1,.05], NOISE=.05;
  const vp=e=>[2-NOISE/e,NOISE/e];
  const stage6=S=>{ const r=[ID,SB,AB,mm(ORD[S.io][1],AB)]; return r[S.ist]; };
  return {id:"inverse",title:"되돌리는 행렬",sub:"행렬로 바뀐 격자를 처음으로 돌려놓는 행렬을 만들고, 어디까지 믿을 수 있는지 봐요.",legend:"옮기기 전 격자 한 칸이 1이에요. 값은 실제로 계산했어요.",key:"역행렬 되돌림 단위행렬 항등 공식 연립방정식 순서 오차 거의 납작",
    init:()=>({step:0,ia:0,is:1,ra:2,rd:1,ic:0,t4:3,ib:0,io:0,ist:2,e7:0}),
    goals:[["되돌린다는 뜻",0],["2×2 되돌림 공식",1],["곱해서 확인하기",2],["되돌릴 수 없는 경우",3],["연립방정식 푸는 다른 길",4],["순서를 뒤집어 되돌리기",5],["거의 납작할 때의 오차",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const [,m]=ACT[S.ia]; return [["A의 ① 이 간 곳",pair(col(m,0))],["A⁻¹ 의 ① 이 간 곳",pair(col(inv2(m),0)),1]]; }
      if(s===1){ const d=S.ra*S.rd-1; return [["행렬식",fx(d),1],["역행렬",d?"있어요":"없어요"]]; }
      if(s===2){ const p=mm(CAND[S.ic],A3); return [["후보 × A",same(p,ID)?"단위행렬":"아니에요",same(p,ID)?1:0]]; }
      if(s===3){ const d=S.t4-1; return [["행렬식",fx(d),1],["1 ÷ 행렬식",d?fx(1/d):"계산 못 해요"]]; }
      if(s===4){ const v=mul(I5,BV[S.ib]); return [["b",pair(BV[S.ib])],["x, y",pair(v),1]]; }
      if(s===5) return [["되돌리는 순서",ORD[S.io][0]],["F",S.ist<3?["처음","B로 늘림","AB로 바뀜"][S.ist]:same(stage6(S),ID)?"제자리로":"비뚤게 남음",S.ist===3?1:0]];
      const e=EPS[S.e7], v=vp(e), err=Math.hypot(v[0]-2,v[1]); return [["행렬식",fx(e),0],["답이 어긋난 크기",fx(err),1],["부풀림",fx(err/NOISE,1)+"배",1]]; },
    steps:[
      {n:"되돌림",k:"직접 해보기",h:"거꾸로 감으면 처음이에요",
       b:`<p>변환을 거꾸로 감는 변환이 <b>역행렬</b>이에요. 늘렸으면 줄이고, 왼쪽으로 돌렸으면 오른쪽으로 돌려요.</p>`,
       c:S=>{ const [,m]=ACT[S.ia], iv=inv2(m); return ctl(picks("어떤 변환?","ia",ACT.map(x=>x[0]),S.ia)+picks("지금 모습","is",["처음","A로 바꾸기","A⁻¹ 로 되돌리기"],S.is))+says(`A = ${mx(m)} &nbsp; A⁻¹ = ${mxf(iv)}`)+says(["아직 아무것도 안 했어요.","A가 격자를 움직였어요.","A⁻¹ 를 곱하니 F가 <b>제자리</b>로 돌아왔어요."][S.is]); },
       scene:S=>{ const [,m]=ACT[S.ia], cur=[ID,m,mm(inv2(m),m)][S.is]; return view(base,[F1(base,cur,"F",""),base.arrow("e1",[0,0],col(cur,0),"acc",8),base.arrow("e2",[0,0],col(cur,1),"sun",16)],S.is===2?[Fo(base,m)]:S.is===1?[Fo(base,ID)]:[],[base.nm("l1",col(cur,0),"①",{out:.45}),base.nm("l2",col(cur,1),"②",{out:.45})],cur); }},
      {n:"공식",k:"직접 해보기",h:"2×2는 공식으로 바로 구해요",
       b:`<p>역행렬은 <b>대각 두 칸을 맞바꾸고</b>, 나머지 두 칸에 마이너스를 붙인 뒤 행렬식으로 나눠요.</p>`,
       c:S=>{ const A=[[S.ra,1],[1,S.rd]], d=S.ra*S.rd-1; return ctl(range("a","ra",S.ra,1,3,1,String(S.ra),"1","3")+range("d","rd",S.rd,1,3,1,String(S.rd),"1","3"))+says(`행렬식 = ${S.ra}×${S.rd} − 1×1 = <b>${d}</b>`)+says(d?`A⁻¹ = 1/${d} × ${mx([[S.rd,-1],[-1,S.ra]])}<br>= ${mxf(inv2(A))}`:"행렬식이 0이면 나눌 수 없어요. <b>역행렬이 없어요.</b>"); },
       scene:S=>{ const A=[[S.ra,1],[1,S.rd]]; return view(base,[base.shape("tile",SQ.map(v=>mul(A,v)),"acc",0,4),F2(base,A,"F","sun",6),base.arrow("e1",[0,0],col(A,0),"acc",12,8),base.arrow("e2",[0,0],col(A,1),"sun",20,8)],[Fo(base,ID,1)],[base.pill("lt",mul(A,[.5,.5]),S.ra*S.rd-1?"A 로 바뀐 칸":"납작해졌어요",{z:24,dy:-12,tone:S.ra*S.rd-1?"mute":"bad"})],A); }},
      {n:"곱해 확인",k:"직접 해보기",h:"곱해서 단위행렬이 되는지 봐요",
       b:`<p>A = [1 1; 1 2]의 역행렬 후보가 셋이에요. 후보를 A에 <b>곱해서</b> 아무것도 안 바꾸는 <b>단위행렬</b>이 나오는 것이 진짜예요.</p>`,
       c:S=>{ const p=mm(CAND[S.ic],A3), ok=same(p,ID); return ctl(picks("후보","ic",["후보 가","후보 나","후보 다"],S.ic))+says(`후보 ${mx(CAND[S.ic])} × A = ${mx(p)}`)+says(ok?"<b>단위행렬</b>이에요. F가 제자리로 돌아왔어요. 진짜 역행렬이에요.":`단위행렬이 아니에요. ${WHY[S.ic]}`); },
       scene:S=>{ const p=mm(CAND[S.ic],A3), ok=same(p,ID); return view(b3,[b3.shape("tile",SQ.map(v=>mul(p,v)),ok?"acc":"bad",0,4),F2(b3,p,"F","sun",6)],[Fo(b3,ID,1),b3.ln([...SQ,SQ[0]],"mute")],[b3.pill("lo",[1.5,-2.4],ok?"처음 모양 그대로":"제자리가 아니에요",{tone:ok?"sun":"bad"})],p,9); }},
      {n:"못 되돌림",k:"직접 해보기",h:"겹친 점은 되돌릴 수 없어요",
       b:`<p>행렬식이 0이 되면 서로 다른 점이 <b>한 점에 겹쳐요</b>. 겹친 점은 어디서 왔는지 알 수 없어서 되돌릴 수 없어요.</p>`,
       c:S=>{ const d=S.t4-1; return ctl(range("② 의 세로 t (② = (1, t))","t4",S.t4,1,3,.5,fx(S.t4),"1","3"))+says(`행렬식 = 1×${fx(S.t4)} − 1×1 = <b>${fx(d)}</b><br>${d?`역행렬 공식의 1 ÷ ${fx(d)} = ${fx(1/d)}`:"1 ÷ 0은 계산할 수 없어요."}`)+says(d?"세 점이 서로 다른 곳에 있어요. 되돌릴 수 있어요.":"세 점이 모두 (1, 1)에 쌓였어요. 어디서 왔는지 알 수 없어요."); },
       scene:S=>{ const m=[[1,1],[1,S.t4]], d=S.t4-1, k=(3-S.t4)/2, pts=[[1,0],[0,1],[-1,2]], B=[b4.shape("tile",SQ.map(v=>mul(m,v)),d?"":"bad",0,4),...pts.map((p,i)=>b4.coin("c"+i,mul(m,p),13,["sun","acc","dark"][i],i*10+2,9,k*i*11))]; return view(b4,B,[],[b4.pill("lm",d?[1,.2]:[1,1],d?"세 점이 흩어져 있어요":"세 점이 한곳에!",{z:d?0:50,dy:d?20:-10,tone:d?"mute":"bad"})],m,7); }},
      {n:"방정식",k:"직접 해보기",h:"역행렬로 연립방정식을 풀어요",
       b:`<p>A v = b에서 양쪽에 A⁻¹을 곱하면 <b>v = A⁻¹b</b>예요. 식을 지우지 않고 곱셈 한 번으로 답이 나와요.</p>`,
       c:S=>{ const b=BV[S.ib], v=mul(I5,b); return ctl(picks("목표 b","ib",BV.map(x=>pair(x)),S.ib))+says(`A = ${mx(A5)}, A⁻¹ = ${mx(I5)}<br>x = 1×${b[0]} + (−1)×${b[1]} = <b>${v[0]}</b><br>y = (−1)×${b[0]} + 2×${b[1]} = <b>${v[1]}</b>`); },
       r:`같은 A로 목표 b만 바꿔 여러 번 풀 때, A⁻¹을 한 번 구해 두면 빠르게 풀 수 있어요.`,
       scene:S=>{ const b=BV[S.ib], v=mul(I5,b), t1=[v[0]*2,v[0]], B=[b5.coin("goal",b,14,"sun",0,8),b5.arrow("a1",[0,0],t1,"acc",10,9),b5.arrow("a2",t1,b,"sun",18,9)]; return view(b5,B,[],[b5.pill("lg",b,`b = ${pair(b)}`,{dy:-34,tone:"mute"}),b5.pill("n1",[t1[0]/2-.5,t1[1]/2+.8],`${v[0]}×①`),b5.pill("n2",[(t1[0]+b[0])/2+.7,(t1[1]+b[1])/2-.4],`${v[1]}×②`)],A5,7); }},
      {n:"순서",k:"직접 해보기",h:"되돌릴 때는 순서가 거꾸로예요",
       b:`<p>양말을 신고 신발을 신었다면 벗을 때는 <b>신발 먼저</b>예요. B로 늘리고 A로 민 AB는 A부터 풀어야 해요.</p>`,
       c:S=>{ const R=stage6(S), ok=same(R,ID); return ctl(picks("되돌리는 순서","io",ORD.map(x=>x[0]),S.io)+picks("지금 모습","ist",["처음","B 늘림","A 밂","되돌림"],S.ist))+says(S.ist===3?`${S.io?"A⁻¹ B⁻¹":"B⁻¹ A⁻¹"} × AB = ${mxf(R)}`:`지금 행렬 ${mxf(R)}`)+says(S.ist<3?"되돌림을 눌러 순서를 확인해 보세요.":ok?"<b>단위행렬</b>이에요. 제자리로 돌아왔어요.":"단위행렬이 아니에요. F가 비뚤게 남았어요."); },
       scene:S=>{ const R=stage6(S); return view(b6,[F1(b6,R,"F",S.ist===3?(same(R,ID)?"acc":"bad"):""),b6.arrow("e1",[0,0],col(R,0),"acc",8,8),b6.arrow("e2",[0,0],col(R,1),"sun",16,8)],[Fo(b6,ID)],[b6.nm("l1",col(R,0),"①",{out:.5}),b6.nm("l2",col(R,1),"②",{out:.5})],R); }},
      {n:"큰 오차",k:"직접 해보기",h:"거의 납작하면 오차가 부풀어요",
       b:`<p>행렬식이 0에 가까우면 거의 납작한 격자예요. 되돌리면 작은 측정 오차가 <b>크게 부풀어요</b>.</p>`,
       c:S=>{ const e=EPS[S.e7], v=vp(e), err=Math.hypot(v[0]-2,v[1]); return ctl(range("행렬식 (납작한 정도)","e7",S.e7,0,4,1,fx(e),"1","0.05"))+says(`b가 0.05만 어긋나도 답이 <b>${fx(err)}</b>만큼 어긋나요.`)+says(`오차가 ${fx(err/NOISE,1)}배로 커졌어요. ${S.e7>=3?"거의 납작해서 되돌리기가 불안해요.":"아직은 괜찮아요."}`); },
       r:`센서나 사진처럼 숫자에 작은 오차가 있는 일에서는, 납작에 가까운 행렬로 답을 구하면 믿기 어려워요.`,
       scene:S=>{ const e=EPS[S.e7], v=vp(e), M=[[1,1],[1,1+e]]; return view(b7,[b7.arrow("e1",[0,0],col(M,0),"acc",6,8),b7.arrow("e2",[0,0],col(M,1),"sun",14,8),b7.coin("t",[2,0],11,"sun",0,8),b7.coin("w",v,11,S.e7>=3?"bad":"dark",0,8)],[b7.ln([[2,0],v],"bad")],[b7.pill("lt",[2,0],"참값 (2, 0)",{dy:-26,tone:"mute"}),b7.pill("lw",v,"계산한 답",{dy:24,tone:S.e7>=3?"bad":"mute"})],ID,5); }}
    ]};
})();

const SPACE3=(()=>{
  const {fx,par,pair,dot,len,plus,times,mul,col,mm,says,mx,room,rad,tidy}=SOLVE.kit;
  const R1=room(44,4), R2=room(36,4), R3=room(52,2), R5=room(28,5), R6=room(40,3.4), R7=room(46,3);
  const Rx=t=>[[1,0,0],[0,Math.cos(t),-Math.sin(t)],[0,Math.sin(t),Math.cos(t)]], Ry=t=>[[Math.cos(t),0,Math.sin(t)],[0,1,0],[-Math.sin(t),0,Math.cos(t)]], Rz=t=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
  const rd=m=>m.map(r=>r.map(v=>Math.round(v*1e6)/1e6)), I3=[[1,0,0],[0,1,0],[0,0,1]];
  const M2=[["늘리기",[[2,0,0],[0,1,0],[0,0,1]]],["옆으로 밀기",[[1,1,0],[0,1,0],[0,0,1]]],["위로 올리며 밀기",[[1,0,0],[0,1,0],[1,0,1]]],["z축 90° 돌리기",rd(Rz(Math.PI/2))]], V2=[1,2,1];
  const AX=["x축","y축","z축"], ROT=[Rx,Ry,Rz], AXD=[[1,0,0],[0,1,0],[0,0,1]];
  const ORD=[["x축 → z축",rd(Rx(Math.PI/2)),rd(Rz(Math.PI/2))],["z축 → x축",rd(Rz(Math.PI/2)),rd(Rx(Math.PI/2))]];
  const stage4=S=>{ const [,a,b]=ORD[S.od]; return [I3,a,rd(mm(b,a))][S.os]; };
  const dir=v=>{ const n=[["x 쪽",[1,0,0]],["−x 쪽",[-1,0,0]],["y 쪽",[0,1,0]],["−y 쪽",[0,-1,0]],["위",[0,0,1]],["아래",[0,0,-1]]].find(([,u])=>dot(u,v)>.999); return n?n[0]:pair(v,1); };
  const A5=[2,1,0], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const PL=[["z = 2",[0,0,1],2],["x + y = 3",[1,1,0],3],["x + y + z = 3",[1,1,1],3]], PT=[[1,1,1],[2,1,0],[3,3,3],[0,0,3]];
  // 평면이 0~3 상자를 자르는 다각형
  const cut=(n,d,L=3)=>{ const vs=[0,1].flatMap(i=>[0,1].flatMap(j=>[0,1].map(k=>[i*L,j*L,k*L]))), pts=[];
    for(let a=0;a<8;a++) for(const bit of [1,2,4]) if(!(a&bit)){ const p=vs[a], q=vs[a|bit], fp=dot(n,p)-d, fq=dot(n,q)-d; if(fp*fq<=0&&fp!==fq){ const t=fp/(fp-fq), r=plus(p,times(t,plus(q,times(-1,p)))); if(!pts.some(u=>len(plus(u,times(-1,r)))<1e-6)) pts.push(r); } }
    const c=times(1/pts.length,pts.reduce((s,u)=>plus(s,u),[0,0,0])), rel=pts.map(p=>plus(p,times(-1,c))), u0=times(1/(len(rel[0])||1),rel[0]), w0=cross(n,u0), ang=p=>{ const r=plus(p,times(-1,c)); return Math.atan2(dot(r,w0),dot(r,u0)); };
    return {c,poly:pts.sort((p,q)=>ang(p)-ang(q))}; };
  return {id:"space3",title:"3차원으로",sub:"숫자 세 개짜리 점과 3×3 행렬로 공간을 돌리고, 누르고, 그림자를 만들어 봐요.",legend:"x는 왼쪽 아래, y는 오른쪽 아래, z는 위예요. 값은 실제로 계산했어요.",key:"3차원 좌표 3×3 행렬 회전 외적 평면 그림자 투영 gfx",
    init:()=>({step:0,px:2,py:3,pz:1,s2:1,ax:2,th:60,od:0,os:2,by:2,bz:1,pl:2,pt:0,sl:2}),
    goals:[["점 하나는 숫자 세 개",0],["3×3 행렬의 세로줄 세 개",1],["축을 정해 돌리기",2],["회전은 순서가 중요해요",3],["직각인 방향 구하기",4],["평면의 식",5],["그림자와 눌림",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["x",String(S.px)],["y",String(S.py)],["z",String(S.pz)]];
      if(s===1){ const m=M2[S.s2][1]; return [["처음 점",pair(V2,0)],["도착한 곳",pair(mul(m,V2),0),1]]; }
      if(s===2){ const R=rd(ROT[S.ax](rad(S.th))); return [["돌리는 축",AX[S.ax]],["각도",S.th+"°"],["① 이 간 곳",pair(col(R,0)),1]]; }
      if(s===3){ const R=stage4(S); return [["① 이 보는 곳",dir(col(R,0)),1],["② 가 보는 곳",dir(col(R,1))],["③ 이 보는 곳",dir(col(R,2))]]; }
      if(s===4){ const n=cross(A5,[0,S.by,S.bz]); return [["a × b",pair(n,0),1],["평행사변형 넓이",fx(len(n))]]; }
      if(s===5){ const [,n,d]=PL[S.pl], v=dot(n,PT[S.pt])-d; return [["n · p − d",fx(v),1],["점의 자리",v===0?"평면 위":v>0?"평면 위쪽":"평면 아래쪽"]]; }
      return [["빛의 기울기",fx(S.sl/2,1)],["부피 배율","0",1]]; },
    steps:[
      {n:"세 숫자",k:"직접 해보기",h:"점 하나를 숫자 세 개로 적어요",
       b:`<p>3차원의 점은 숫자 <b>세 개</b>(x, y, z)로 정해져요. x칸 가고, y칸 가고, z칸 올라가면 닿아요.</p>`,
       c:S=>ctl(range("x (왼쪽 아래로)","px",S.px,0,3,1,String(S.px),"0","3")+range("y (오른쪽 아래로)","py",S.py,0,3,1,String(S.py),"0","3")+range("z (위로)","pz",S.pz,0,3,1,String(S.pz),"0","3"))+says(`(${S.px}, ${S.py}, ${S.pz})까지 ${S.px}칸, ${S.py}칸, ${S.pz}칸 걸어요.`),
       scene:S=>{ const p=[S.px,S.py,S.pz], ax=R1.axes(4); return {B:[R1.ball("pt",p,"sun",11)],W:[...ax.W,R1.wire([[0,0,0],[S.px,0,0],[S.px,S.py,0]],"sun"),R1.wire([[S.px,S.py,0],p],"sun",{arrow:1}),R1.wire([p,[S.px,S.py,0]],"mute")],L:[...ax.L,R1.pill("lp",p,pair(p,0),{tone:"sun",dy:-26})],V:R1.V(4)}; }},
      {n:"세로줄 셋",k:"직접 해보기",h:"3×3 행렬도 세로줄이 도착지예요",
       b:`<p>3×3 행렬은 세로줄이 셋이에요. 점 (1, 2, 1)은 첫째 줄 1번, 둘째 줄 2번, 셋째 줄 1번을 이어 붙인 곳으로 가요.</p>`,
       c:S=>{ const [,m]=M2[S.s2], w=mul(m,V2); return ctl(picks("어떤 변환?","s2",M2.map(x=>x[0]),S.s2))+says(`${mx(m)} × ${pair(V2,0)}<br>= 1×① + 2×② + 1×③ = <b>${pair(w,0)}</b>`); },
       r:`3D 그래픽은 물체의 꼭짓점마다 이런 곱셈을 해요.`,
       scene:S=>{ const [,m]=M2[S.s2], c1=col(m,0), c2=col(m,1), c3=col(m,2), t1=c1, t2=plus(t1,times(2,c2)), t3=plus(t2,c3), ax=R2.axes(4); return {B:[R2.ball("end",t3,"dark",10)],W:[...ax.W,R2.wire([[0,0,0],c1],"mute",{arrow:1}),R2.wire([[0,0,0],c2],"mute",{arrow:1}),R2.wire([[0,0,0],c3],"mute",{arrow:1}),R2.wire([[0,0,0],t1],"acc",{arrow:1}),R2.wire([t1,t2],"sun",{arrow:1}),R2.wire([t2,t3],"bad",{arrow:1})],L:[...ax.L,R2.pill("l1",times(.5,t1),"①",{dy:12}),R2.pill("l2",times(.5,plus(t1,t2)),"②",{dy:12}),R2.pill("l3",plus(times(.5,plus(t2,t3)),[.9,.9,.3]),"③",{dy:-30}),R2.pill("le",t3,pair(t3,0),{tone:"sun",dy:-44})],V:R2.V(4)}; }},
      {n:"축 돌리기",k:"직접 해보기",h:"축을 정하고 돌려요",
       b:`<p>3차원 회전은 <b>축</b>을 정해야 해요. 축 위의 점은 그대로 있고, 나머지는 축을 빙 돌아요. 상자가 돌아가는 모습을 보세요.</p>`,
       c:S=>{ const R=rd(ROT[S.ax](rad(S.th))); return ctl(picks("돌리는 축","ax",AX,S.ax)+range("돌린 각도","th",S.th,0,180,15,S.th+"°","0°","180°"))+says(`${mx(R,2)}<br>${AX[S.ax]} 방향 화살표는 제자리에 그대로예요.`); },
       scene:S=>{ const R=rd(ROT[S.ax](rad(S.th))), ax=R3.axes(2.2), a=AXD[S.ax]; return {B:[],W:[...ax.W,...R3.cube(I3,"mute",{}),...R3.cube(R,"acc",{}),R3.wire([times(-1.6,a),times(1.8,a)],"sun")],L:[...ax.L,R3.pill("lr",times(1.9,a),"돌리는 축",{tone:"sun",dy:-26})],V:R3.V(2.2)}; }},
      {n:"순서",k:"직접 해보기",h:"돌리는 순서가 달라지면 달라져요",
       b:`<p>두 축으로 90°씩 차례로 돌려요. 순서만 바꿔도 끝에 보는 방향이 달라져요.</p>`,
       c:S=>{ const R=stage4(S); return ctl(picks("순서","od",ORD.map(x=>x[0]),S.od)+picks("지금 모습","os",["처음","첫 돌림","둘째 돌림"],S.os))+says(`① 은 <b>${dir(col(R,0))}</b>, ② 는 <b>${dir(col(R,1))}</b>, ③ 은 <b>${dir(col(R,2))}</b>을 봐요.`)+says(S.os<2?"두 번째 돌림까지 눌러 보세요.":"다른 순서로도 해 보세요. 끝 모습이 달라요."); },
       scene:S=>{ const R=stage4(S), ax=R3.axes(2.4), cs=["acc","sun","bad"], W=[...ax.W], L=[...ax.L]; for(let i=0;i<3;i++){ W.push(R3.wire([[0,0,0],times(1.9,AXD[i])],"mute",{arrow:1}),R3.wire([[0,0,0],times(1.9,col(R,i))],cs[i],{arrow:1})); L.push(R3.pill("n"+i,times(2.15,col(R,i)),["①","②","③"][i],{tone:i===1?"sun":i===2?"bad":"",dy:-12})); } return {B:[],W,L,V:R3.V(2.4)}; }},
      {n:"직각 방향",k:"직접 해보기",h:"두 화살표에 직각인 방향",
       b:`<p>a와 b에 <b>모두 직각</b>인 방향을 <b>외적</b> a × b로 구해요. a = (2, 1, 0)이고 b = (0, y, z)를 바꿔 보세요.</p>`,
       c:S=>{ const b=[0,S.by,S.bz], n=cross(A5,b); return ctl(range("b의 y","by",S.by,-2,2,1,fx(S.by),"−2","2")+range("b의 z","bz",S.bz,-2,2,1,fx(S.bz),"−2","2"))+says(`a × b = <b>${pair(n,0)}</b>`)+says(`a와 내적 ${fx(dot(n,A5))}, b와 내적 ${fx(dot(n,b))}이라서 직각이에요. 길이 ${fx(len(n),1)}는 평행사변형의 넓이예요.`); },
       scene:S=>{ const b=[0,S.by,S.bz], n=cross(A5,b), ax=R5.axes(5), ab=plus(A5,b); return {B:[],W:[...ax.W,R5.wire([[0,0,0],A5,ab,b,[0,0,0]],"",{}),R5.wire([[0,0,0],A5],"acc",{arrow:1}),R5.wire([[0,0,0],b],"sun",{arrow:1}),R5.wire([[0,0,0],n],"solid thick",{arrow:1})],L:[...ax.L,R5.pill("la",A5,"a",{dy:-12}),R5.pill("lb",b,"b",{dy:-12,tone:"sun"}),R5.pill("ln",n,"a × b",{dy:-26,tone:"sun"})],V:R5.V(5)}; }},
      {n:"평면",k:"직접 해보기",h:"평면은 직각 방향 하나로 정해요",
       b:`<p>평면은 직각 방향 <b>n</b>과 숫자 d로 정해져요. 평면 위의 점 p는 n·p = d예요.</p>`,
       c:S=>{ const [,n,d]=PL[S.pl], p=PT[S.pt], v=dot(n,p)-d; return ctl(picks("평면","pl",PL.map(x=>x[0]),S.pl)+picks("점 p","pt",PT.map(x=>pair(x,0)),S.pt))+says(`n = ${pair(n,0)}, d = ${d}<br>n·p − d = ${fx(dot(n,p))} − ${d} = <b>${fx(v)}</b>`)+says(v===0?"0이에요. 평면 <b>위</b>에 있어요.":v>0?"양수예요. n이 가리키는 <b>위쪽</b>에 있어요.":"음수예요. 평면 <b>아래쪽</b>에 있어요."); },
       scene:S=>{ const [,n,d]=PL[S.pl], p=PT[S.pt], v=dot(n,p)-d, {c,poly}=cut(n,d), ax=R6.axes(3.4), u=times(1/len(n),n); return {B:[R6.ball("pt",p,v===0?"sun":v>0?"acc":"dark",10)],W:[...ax.W,R6.wire([...poly,poly[0]],"sun"),R6.wire([c,plus(c,times(1.4,u))],"solid thick",{arrow:1})],L:[...ax.L,R6.pill("ln",plus(c,times(1.6,u)),"n",{tone:"sun"}),R6.pill("lp",p,pair(p,0),{dy:-26,tone:v===0?"sun":""})],V:R6.V(3.4)}; }},
      {n:"그림자",k:"직접 해보기",h:"3차원이 평평한 그림자가 돼요",
       b:`<p>해가 머리 위면 탑의 그림자는 바로 아래에 생기고, 기울면 옆으로 길어져요. 이것도 3×3 행렬이에요.</p>`,
       c:S=>{ const s=S.sl/2, m=[[1,0,s],[0,1,0],[0,0,0]]; return ctl(range("해의 기울기","sl",S.sl,0,4,1,fx(s,1),"머리 위","많이 기울어요"))+says(`${mx(m,1)}<br>높이 z는 사라지고 (x + ${fx(s,1)}z, y)만 남아요.`)+says("행렬식이 0이라서 그림자만 보고는 <b>원래 높이를 알 수 없어요</b>."); },
       r:`3D 그래픽도 행렬을 이어 곱해 물체를 옮겨요. gfx 앱의 3D 변환으로 이어져요.`,
       scene:S=>{ const s=S.sl/2, U=46, ax=R7.axes(3), top=[[0,0,2],[1,0,2],[1,1,2],[0,1,2]]; return {B:[{id:"tower",x:0,y:0,z:0,w:U,d:U,h:2*U,tone:"acc"},{id:"shadow",x:0,y:0,z:0,w:U,d:(1+2*s)*U,h:2,tone:"dark"}],W:[...ax.W,...top.map(t=>R7.wire([t,[t[0]+s*t[2],t[1],0]],"mute"))],L:[...ax.L,R7.pill("lt",[.5,.5,2.2],"탑",{tone:"mute",dy:-18}),R7.pill("ls",[.5+s,.5,0],"그림자",{tone:"sun",dy:24})],V:R7.V(3)}; }}
    ].map(st=>({...st,scene:S=>tidy(st.scene(S))}))};
})();
