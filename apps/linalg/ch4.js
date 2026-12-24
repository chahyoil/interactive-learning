"use strict";
/* ═════════ 4장 데이터에 쓰기 ═════════
   KEEP["data"]에 두 단계를 더 잇고, FIT, PCA_, SVD, EMBED 레슨을 써요. 점은 모두 만든 예시이고 계산은 코드로 해요. */

// 새 부품: 점 하나를 공으로 그려요 (점 구름, 낱말 점에 써요)
ART.linalg4Ball=(w,d,h,o)=>{ const m=mat(o,"acc"), r=Math.min(w,d,h)/2*1.2, [a,b]=P(w/2,d/2,h/2), q=v=>v.toFixed(1);
  return (o.sh===0?"":disc(w/2,d/2,0,r*.95,"rgba(20,30,50,.22)",NOL))+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[2]}"/><circle cx="${q(a-r*.12)}" cy="${q(b-r*.12)}" r="${q(r*.86)}" style="fill:${m[1]}"/><circle cx="${q(a-r*.3)}" cy="${q(b-r*.34)}" r="${q(r*.34)}" style="fill:${m[0]}"/>`; };
SIZE.linalg4Ball=[18,18,18];

const [FIT,PCA_,SVD,EMBED]=(()=>{
/* ───────── 계산 도우미 ───────── */
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const fx=(v,n=2)=>{ const r=Number(v.toFixed(n)); return (r===0?0:r).toString().replace("-","−"); };
const pr=(v,n=2)=>`(${fx(v[0],n)}, ${fx(v[1],n)})`;
const pn=v=>v<0?`(${fx(v)})`:fx(v);
const len=v=>Math.hypot(...v), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(k,v)=>v.map(x=>k*x);
const sum=a=>a.reduce((s,x)=>s+x,0), avg=a=>sum(a)/a.length, unit=t=>[Math.cos(t),Math.sin(t)];
const cosv=(a,b)=>{ const n=len(a)*len(b); return n?dot(a,b)/n:0; };
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// 대칭 행렬의 고윳값과 고유벡터 (야코비 방법). 큰 값부터 줄 세워요.
function eigSym(M){
  const n=M.length, A=M.map(r=>[...r]), V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  for(let sw=0;sw<60;sw++){
    let off=0; for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) off+=A[i][j]**2; if(off<1e-22) break;
    for(let p=0;p<n-1;p++) for(let q=p+1;q<n;q++){
      if(Math.abs(A[p][q])<1e-300) continue;
      const th=(A[q][q]-A[p][p])/(2*A[p][q]), t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)), c=1/Math.sqrt(t*t+1), s=t*c;
      for(let k=0;k<n;k++){ const a=A[k][p], b=A[k][q]; A[k][p]=c*a-s*b; A[k][q]=s*a+c*b; }
      for(let k=0;k<n;k++){ const a=A[p][k], b=A[q][k]; A[p][k]=c*a-s*b; A[q][k]=s*a+c*b; }
      for(let k=0;k<n;k++){ const a=V[k][p], b=V[k][q]; V[k][p]=c*a-s*b; V[k][q]=s*a+c*b; }
    }
  }
  const o=[...Array(n).keys()].sort((i,j)=>A[j][j]-A[i][i]);
  return {val:o.map(i=>A[i][i]),vec:o.map(i=>V.map(r=>r[i]))};
}
// 점 구름의 퍼짐 (공분산 행렬의 고윳값과 방향). 점은 [x,y,…] 목록이에요.
function pca(P0){
  const n=P0.length, d=P0[0].length, m=Array.from({length:d},(_,i)=>avg(P0.map(p=>p[i]))), X=P0.map(p=>sub(p,m));
  const C=Array.from({length:d},(_,i)=>Array.from({length:d},(_,j)=>sum(X.map(x=>x[i]*x[j]))/n)), e=eigSym(C);
  return {m,X,C,val:e.val,vec:e.vec,total:sum(e.val)};
}
// 표(행렬)를 특이값으로 나눠요: A = Σ s[i] · U[i] · V[i]ᵀ
function svdOf(A){
  const m=A.length, n=A[0].length, AtA=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>sum(A.map(r=>r[i]*r[j])))), e=eigSym(AtA);
  const s=e.val.map(v=>Math.sqrt(Math.max(0,v))), V=e.vec, U=V.map((v,i)=>s[i]>1e-9?A.map(r=>dot(r,v)/s[i]):Array(m).fill(0));
  return {s,U,V,m,n};
}
const rankK=(f,k)=>Array.from({length:f.m},(_,i)=>Array.from({length:f.n},(_,j)=>{ let t=0; for(let q=0;q<k;q++) t+=f.s[q]*f.U[q][i]*f.V[q][j]; return t; }));
const frob=(A,B)=>Math.sqrt(sum(A.flatMap((r,i)=>r.map((v,j)=>(v-B[i][j])**2))));
// 다항식 맞추기 (정규 방정식)
function polyFit(P0,deg){
  const n=deg+1, A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>sum(P0.map(p=>p[0]**(i+j))))), y=Array.from({length:n},(_,i)=>sum(P0.map(p=>p[1]*p[0]**i)));
  for(let i=0;i<n;i++){ let b=i; for(let r=i+1;r<n;r++) if(Math.abs(A[r][i])>Math.abs(A[b][i])) b=r; [A[i],A[b]]=[A[b],A[i]]; [y[i],y[b]]=[y[b],y[i]];
    for(let r=i+1;r<n;r++){ const f=A[r][i]/A[i][i]; for(let c=i;c<n;c++) A[r][c]-=f*A[i][c]; y[r]-=f*y[i]; } }
  const c=Array(n).fill(0); for(let i=n-1;i>=0;i--) c[i]=(y[i]-sum(A[i].slice(i+1).map((v,k)=>v*c[i+1+k])))/A[i][i];
  return c;
}
const polyAt=(c,x)=>c.reduce((s,v,i)=>s+v*x**i,0);

/* ───────── 바닥에 놓는 좌표판 ─────────
   화면에서 x는 오른쪽, y는 위쪽이에요. 엔진의 바닥 좌표로 되돌려 놓아서 직각과 길이가 그대로 보여요. U는 한 칸의 픽셀 수예요. */
function kit({U=42,x0=-5,x1=5,y0=-5,y1=5,sx=0,sy=0}={}){
  const cx=(x0+x1)/2, cy=(y0+y1)/2;
  const at=(p,z=0,k=0)=>{ const u=((p[0]-cx)*U+sx)/(2*C), v=(p[1]-cy)*U-sy; return [u-v+k,-u-v+k,z]; };
  const line=(ps,tone="solid",o={})=>({p:ps.map(p=>at(p)),tone,...o});
  const pill=(id,p,text,o={})=>{ const [x,y]=at(p); return {id,x,y,z:0,dy:0,text,...o}; };
  const shape=(id,ps,tone="",z=0,t=4,up=0)=>prism(id,ps.map(p=>at(p,0,z).slice(0,2)),{axis:"z",z:z+up,t,tone});
  const coin=(id,p,r=9,tone="",z=0,h=8)=>shape(id,circleP(24).map(q=>add(p,mul(2*r/U,q))),tone+" thin",z,h);
  const ball=(id,p,m="acc",o={})=>{ const k=o.k??6, [fx0,fy0]=at(p,0,k); return part("linalg4Ball",id,fx0,fy0,{z:k,m,...o}); };
  function arrow(id,a,b,tone="acc",z=6,w=10){
    const d=sub(b,a), l=len(d); if(l*U<3) return coin(id,a,7,tone,z,5);
    const u=mul(1/l,d), hd=Math.min(24/U,l*.6), k=l-hd, s=w/2/U, e=w*1.35/U, pt=(f,g)=>[a[0]+u[0]*f-u[1]*g,a[1]+u[1]*f+u[0]*g];
    return shape(id,[pt(0,-s),pt(k,-s),pt(k,-e),pt(l,0),pt(k,e),pt(k,s),pt(0,s)],tone,z,5);
  }
  const name=(id,v,text,o={})=>{ const l=len(v)||1; return pill(id,add(v,mul((o.out??.5)/l,v)),text,o); };
  const corner=(p,a,b,s=.3)=>{ const u=mul(s/len(a),a), v=mul(s/len(b),b); return line([add(p,u),add(add(p,u),v),add(p,v)],"solid"); };
  const axes=(names=["x","y"],o={})=>({W:[line([[o.ax0??x0,0],[x1,0]],"solid",{arrow:1}),line([[0,o.ay0??y0],[0,y1]],"solid",{arrow:1})],
    L:[pill("ax",[x1-.1,-.6],names[0],{tone:"mute"}),pill("ay",[.1,y1+.1],names[1],{tone:"mute"})]});
  const grid=(tone="mute")=>[...Array.from({length:Math.floor(x1)-Math.ceil(x0)+1},(_,i)=>Math.ceil(x0)+i).map(x=>line([[x,y0],[x,y1]],tone)),...Array.from({length:Math.floor(y1)-Math.ceil(y0)+1},(_,i)=>Math.ceil(y0)+i).map(y=>line([[x0,y],[x1,y]],tone))];
  // 함수의 그래프. 판 밖으로 나가는 곳은 끊어요.
  const graph=(f,a,b,tone="sun",n=60)=>{ const out=[]; let cur=[]; for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n, y=f(x); if(y>=y0&&y<=y1&&x>=x0&&x<=x1) cur.push([x,y]); else if(cur.length){ out.push(cur); cur=[]; } } if(cur.length) out.push(cur); return out.filter(c=>c.length>1).map(c=>line(c,tone)); };
  const inb=p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1;
  const clipLine=(ps,tone="mute",o={})=>{ const out=[]; let cur=[]; for(const p of ps){ if(inb(p)) cur.push(p); else{ if(cur.length>1) out.push(cur); cur=[]; } } if(cur.length>1) out.push(cur); return out.map(c=>line(c,tone,o)); };
  const V=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>at(p));
  return {at,line,pill,shape,coin,ball,arrow,name,corner,axes,grid,graph,clipLine,V,U};
}
// 이름표가 겹치면 위아래로 비켜 줘요. 축 이름은 자리가 없으면 빼요.
function tidy(sc){
  const done=[], size=l=>{ const [x,y]=P(l.x,l.y,l.z); return {x,y:y+l.dy,w:(textW(l.text,15,700)+26)*.7,h:21}; }, hit=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h;
  const axis=l=>/^a[xy]$/.test(l.id), out=[];
  for(const l of [...(sc.L||[]).filter(l=>!axis(l)),...(sc.L||[]).filter(axis)]){
    const dy=[0,-30,30,-46,46,-64,64,-82,82].find(d=>!done.some(b=>hit(size({...l,dy:l.dy+d}),b)));
    if(dy===undefined){ if(axis(l)) continue; }
    let m={...l,dy:l.dy+(dy||0)};
    if(dy===undefined){ // 위아래로 비킬 자리가 없으면 옆으로도 비켜요 (실제 크기보다 넉넉한 상자로 따져요)
      const bx=q=>{ const [x,y]=P(q.x,q.y,q.z); return {x,y:y+q.dy,w:(textW(q.text,15,700)+30)*1.4,h:40}; }, hit2=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.y-b.y)*2<a.h+b.h;
      const cand=[]; for(const px of [0,-60,60,-120,120,-180,180]) for(const d of [0,-36,36,-60,60,-84,84]) cand.push([px,d]);
      cand.sort((p,q)=>Math.abs(p[0])*.6+Math.abs(p[1])-Math.abs(q[0])*.6-Math.abs(q[1]));
      const f=cand.find(([px,d])=>{ const t={...l,x:l.x+px/(2*C),y:l.y-px/(2*C),dy:l.dy+d}; return !out.some(o=>hit2(bx(t),bx(o))); });
      if(f) m={...l,x:l.x+f[0]/(2*C),y:l.y-f[0]/(2*C),dy:l.dy+f[1]};
    }
    done.push(size(m)); out.push(m);
  }
  return {...sc,L:out};
}
const frame=(b,B,W=[],L=[],ax)=>{ const a=ax||b.axes(); return tidy({B,W:[...b.grid(),...a.W,...W],L:[...a.L,...L],V:b.V}); };
const LG="점은 만든 예시이고, 계산은 코드로 실제로 했어요.";

/* ═════════ 기존 data 레슨에 이어 붙이기 ═════════ */
{
  const tb=kit({U:58,x0:-.5,x1:6.2,y0:-.5,y1:6.2}), R=[4,2], Y=[4,4], X=k=>[2*k,k], LK=[.5,1,1.5,2,2.5,3];
  const nm=(v,on)=>on?mul(4.5/len(v),v):v;
  const dist=(a,b,on)=>len(sub(on?mul(1/len(a),a):a,on?mul(1/len(b),b):b));
  // 빈칸: 영화 네 편, 점수가 비어 있으면 null
  const MV=["모험","우주","사랑","가족"], ROWS=[["나",[5,4,null,1]],["하늘",[5,5,1,null]],["달",[4,null,null,null]]], METHOD=["0으로 채우기","둘 다 본 것만","평균으로 채우기"];
  const colMean=j=>{ const v=ROWS.map(r=>r[1][j]).filter(x=>x!==null); return avg(v); };
  const fill=(m,r,j)=>{ const v=ROWS[r][1][j]; return v!==null?v:m===0?0:m===2?colMean(j):null; };
  const rowv=(m,r)=>{ const me=ROWS[0][1], idx=[0,1,2,3].filter(j=>m===1?(me[j]!==null&&ROWS[r][1][j]!==null):true); return idx.map(j=>[fill(m===1?3:m,0,j),fill(m===1?3:m,r,j)]); };
  const sim=(m,r)=>{ const p=rowv(m,r); return p.length?cosv(p.map(x=>x[0]),p.map(x=>x[1])):0; };
  const best=m=>sim(m,1)>=sim(m,2)?1:2;
  more(KEEP["data"],{init:{lk:1,ln:0,bm:0},goals:[["길이를 1로 맞춰 견주기",0],["빈칸이 있는 표 다루기",1]],steps:[
    {n:"길이 맞추기",k:"직접 해보기",h:"점수가 짠 사람도 같은 취향이에요",legend:EX,
     b:`<p>취향이 같아도 점수를 짜게 주면 화살표가 짧아져요. 거리로 재면 멀어 보여요. <b>길이를 1로 맞추면</b> 방향만 남아요.</p>`,
     c:S=>{ const on=S.ln, x=X(LK[S.lk]), dx=dist(R,x,on), dy=dist(R,Y,on); return ctl(range("가온의 점수 크기","lk",S.lk,0,5,1,"×"+fx(LK[S.lk],1),"짜게","후하게")+GAP+picks("길이는?","ln",["그대로","1로 맞추기"],S.ln))+`<p>나와의 거리 가온 <b>${fx(dx)}</b>, 다온 <b>${fx(dy)}</b>.<br>${dx<dy-.005?"거리로도 가온이 더 가까워요.":dx>dy+.005?"가온은 같은 취향인데 거리는 다온이 더 가까워요.":"둘이 똑같이 가까워요."}</p>`; },
     r:`맞춘 화살표는 보기 좋게 4.5칸으로 그렸어요. 코사인은 길이를 1로 맞춘 내적과 같아요.`,
     hud:S=>[["가온과 거리",fx(dist(R,X(LK[S.lk]),S.ln)),1],["다온과 거리",fx(dist(R,Y,S.ln))],["가온 코사인",fx(cosv(R,X(LK[S.lk])),3)]],
     scene:S=>{ const on=S.ln, a=nm(R,on), x=nm(X(LK[S.lk]),on), y=nm(Y,on), ax=tb.axes(["모험","사랑"]);
       return frame(tb,[tb.arrow("r",[0,0],a,"acc",2,10),tb.arrow("x",[0,0],x,"sun",10,10),tb.arrow("y",[0,0],y,"dark",18,10)],[...(on?[tb.line(Array.from({length:21},(_,i)=>mul(4.5,unit(i*Math.PI/40))),"mute")]:[]),tb.line([a,x],"sun"),tb.line([a,y],"mute")],[tb.name("lr",a,"나",{out:.45}),tb.name("lx",x,"가온",{out:.55,tone:"sun"}),tb.name("ly",y,"다온",{out:.55})],ax); }},
    {n:"빈칸",k:"직접 해보기",h:"모르는 칸은 어떻게 할까요?",legend:EX,
     b:`<p>영화를 안 본 사람은 점수가 비어요. 빈칸으로는 코사인을 못 구해요. 빈칸을 <b>0점</b>으로 보거나, <b>둘 다 본 것</b>만 보거나, 평균을 채워요.</p>`,
     c:S=>{ const m=S.bm, bb=best(m); return ctl(picks("빈칸 처리","bm",METHOD,m))+table(["코사인","하늘","달"],[["나와",...[1,2].map(r=>r===bb?`<b>${fx(sim(m,r),3)}</b>`:fx(sim(m,r),3))]])+`<p>${m===0?"안 본 영화가 낮은 점수처럼 취급돼요.":m===1?"달은 겹치는 영화가 하나뿐이라 코사인이 늘 1이에요. 믿기 어려워요.":"빈칸은 그 영화의 평균 점수로 채웠어요."}</p>`; },
     r:`실제로는 빈칸이 대부분이라, 비어 있는 채로 계산하는 방법을 따로 써요.`,
     hud:S=>[["가장 닮은 사람",ROWS[best(S.bm)][0],1],["코사인",fx(sim(S.bm,best(S.bm)),3)]],
     scene:S=>{ const m=S.bm, bb=best(m), g=74, x0=-110, y0=-96, B=[], L=[], me=ROWS[0][1];
       ROWS.forEach(([n,v],r)=>{ const y=y0+r*g, t=r===0?"acc":r===bb?"sun":"";
         v.forEach((s,j)=>{ let h=s===null?30:4+s*11, tn=s===null?"ghost":t;
           if(s===null){ if(m===0){ h=4; tn="bad"; } else if(m===2){ h=4+colMean(j)*11; tn="ghost sun"; } }
           else if(m===1&&r&&(me[j]===null)){ tn="ghost"; }
           B.push({id:`b${r}_${j}`,x:x0+j*g,y,z:0,w:44,d:44,h,tone:tn,grow:1}); });
         B.push({id:"bn"+r,x:x0+4*g+8,y:y-6,z:0,w:72,d:56,h:8,top:n,tone:t}); });
       MV.forEach((t,j)=>B.push({id:"bt"+j,x:x0+j*g-12,y:y0+3*g,z:0,w:68,d:50,h:6,top:t}));
       return {B,L:[{id:"q",x:x0+2*g+22,y:y0+22,z:30,dy:-26,text:m===1?"겹치는 칸만 써요":m===0?"빈칸은 0점":"빈칸은 평균",tone:"mute"}],V:[[-130,-110,0],[210,170,0]]}; }}
  ]});
}

/* ═════════ FIT: 점들에 가장 가까운 직선 ═════════ */
const L_FIT=(()=>{
  const D=[[1,2],[2,3],[3,5],[4,4],[5,6]], b=kit({U:46,x0:-.5,x1:7,y0:-.5,y1:8});
  const lsq=Q=>{ const mx=avg(Q.map(p=>p[0])), my=avg(Q.map(p=>p[1])), sxy=sum(Q.map(p=>(p[0]-mx)*(p[1]-my))), sxx=sum(Q.map(p=>(p[0]-mx)**2)), a=sxy/sxx; return {a,b:my-a*mx,mx,my,sxy,sxx}; };
  const sse=(Q,a,c)=>sum(Q.map(p=>(p[1]-(a*p[0]+c))**2));
  const BEST=lsq(D), MIN=sse(D,BEST.a,BEST.b);
  const CAND=[[.5,2],[1,1],[BEST.a,BEST.b]], CN=["선 가","선 나","선 다"];
  const SETS=[["많이 오르는 반",D],["내려가는 반",[[1,6],[2,5],[3,4],[4,4],[5,1]]],["조금 오르는 반",[[1,3],[2,4],[3,4],[4,4],[5,5]]]];
  const CD=[[1,3],[2,5.5],[3,5.5],[4,4.5],[5,4]], NEW=[6,1], DEG=[1,2,4], DN=["직선","2차 곡선","4차 곡선"];
  const fits=memo(dg=>polyFit(CD,DEG[dg]));
  const dots=(Q=D,m="acc")=>Q.map((p,i)=>b.ball("p"+i,p,m));
  const cl=v=>Math.max(-.5,Math.min(8,v));
  const resid=(Q,a,c)=>Q.map(p=>b.line([p,[p[0],cl(a*p[0]+c)]],"sun"));
  const squares=(Q,a,c,lab)=>{ const B=[], L=[]; Q.forEach((p,i)=>{ const yl=a*p[0]+c, r=p[1]-yl, s=Math.abs(r); if(s>.03){ B.push(b.shape("sq"+i,[[p[0],p[1]],[p[0]+s,p[1]],[p[0]+s,yl],[p[0],yl]],"sun",2,3)); if(lab&&s>=.5) L.push(b.pill("sl"+i,[p[0]+s/2,(p[1]+yl)/2],fx(r*r),{tone:"sun"})); } }); return {B,L}; };
  const AX=()=>b.axes(["공부 시간","점수"]);
  const lg="만든 예시예요. 공부 시간은 시간, 점수는 10점 만점이에요.";
  const eq=(a,c)=>`y = ${fx(a)}x ${c<0?"−":"+"} ${fx(Math.abs(c))}`;
  const start=()=>({a:.3,b:3,cl:0,pa:.4,sa:.4,ds:0,dg:0,low:99});
  return {id:"fit",title:"점들에 가장 가까운 직선",sub:"흩어진 점 사이에 선을 긋고, 가장 잘 맞는 선을 계산으로 찾아요.",legend:lg,key:"최소제곱 회귀 직선 맞추기 오차 제곱",
    init:()=>({step:0,...start()}),enter:S=>{ if(S.step===2){ S.a=1.6; S.b=.2; S.low=sse(D,S.a,S.b); } else if(S.step===0){ S.a=.3; S.b=3; } },
    changed:(S,k)=>{ if(S.step===2&&(k==="a"||k==="b")) S.low=Math.min(S.low,sse(D,S.a,S.b)); },
    acts:{},
    goals:[["점에 선 긋기",0],["오차를 제곱해 더하기",1],["오차의 합을 줄이기",2],["가장 작은 곳 찾기",3],["그림자로 보기",4],["식 한 줄로 풀기",5],["곡선이 필요할 때",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["선",eq(S.a,S.b)],["가장 먼 점 차이",fx(Math.max(...D.map(p=>Math.abs(p[1]-S.a*p[0]-S.b)))),1]];
      if(s===1){ const [a,c]=CAND[S.cl]; return [["고른 선",CN[S.cl]],["오차 제곱의 합",fx(sse(D,a,c)),1]]; }
      if(s===2) return [["오차 제곱의 합",fx(sse(D,S.a,S.b)),1],["지금까지 가장 작은 값",fx(S.low)]];
      if(s===3) return [["기울기 a",fx(S.pa)],["오차 제곱의 합",fx(sse(D,S.pa,BEST.my-S.pa*BEST.mx)),1]];
      if(s===4){ const yv=D.map(p=>p[1]-BEST.my), xv=D.map(p=>p[0]-BEST.mx); return [["그림자 배율 a",fx(S.sa)],["남은 길이의 제곱",fx(sum(yv.map((v,i)=>(v-S.sa*xv[i])**2))),1]]; }
      if(s===5){ const f=lsq(SETS[S.ds][1]); return [["기울기 a",fx(f.a),1],["시작점 b",fx(f.b),1]]; }
      const c=fits(S.dg), pe=polyAt(c,NEW[0]); return [["오차 제곱의 합",fx(sum(CD.map(p=>(p[1]-polyAt(c,p[0]))**2))),1],["새 점의 예측",fx(pe)]]; },
    steps:[
      {n:"점과 선",k:"직접 해보기",h:"점들 사이로 선을 그어요",
       b:`<p>공부 시간과 시험 점수를 점으로 찍었어요. 점들 사이에 <b>직선</b> y = ax + b를 그어 볼게요. a는 기울기, b는 x가 0일 때의 높이예요.</p>`,
       c:S=>{ const far=D.map(p=>Math.abs(p[1]-S.a*p[0]-S.b)), i=argmax(far); return ctl(range("기울기 a","a",S.a,0,2,.1,fx(S.a,1),"평평","가파름")+range("시작 높이 b","b",S.b,0,4,.1,fx(S.b,1),"0","4"))+`<p>노란 세로줄은 선과 점의 <b>차이</b>예요. 줄이 짧을수록 잘 맞아요. 가장 먼 점은 ${i+1}번이고 ${fx(far[i])}점 떨어졌어요.</p>`; },
       legend:lg,
       scene:S=>frame(b,dots(),[...b.graph(x=>S.a*x+S.b,0,7,"acc"),...resid(D,S.a,S.b)],[],AX())},
      {n:"오차 제곱",k:"계산",h:"차이를 제곱해서 모두 더해요",
       b:`<p>점과 선의 세로 차이를 <b>오차</b>라고 해요. 음수가 양수를 지우지 않게 제곱해서 더하면, 선이 얼마나 나쁜지 숫자 하나로 나와요.</p>`,
       c:S=>{ const [a,c]=CAND[S.cl], r=D.map(p=>p[1]-(a*p[0]+c)); return ctl(picks("선 고르기","cl",CN,S.cl))+table(["점","1","2","3","4","5","합"],[["차이",...r.map(v=>fx(v)),""],["제곱",...r.map(v=>fx(v*v)),`<b>${fx(sse(D,a,c))}</b>`]])+`<p>노란 네모의 넓이가 오차의 제곱이에요. ${S.cl===2?"세 선 가운데 합이 가장 작아요.":"합이 더 작은 선이 있을까요?"}</p>`; },
       r:`제곱하면 큰 오차가 더 크게 벌을 받아요.`,
       legend:lg,
       scene:S=>{ const [a,c]=CAND[S.cl], q=squares(D,a,c,1); return frame(b,[...dots(),...q.B],[...b.graph(x=>a*x+c,0,7,"acc")],q.L,AX()); }},
      {n:"움직이기",k:"직접 해보기",h:"합이 가장 작아지게 움직여요",
       b:`<p>기울기와 높이를 모두 움직여서 오차의 합을 줄여 보세요. 막대가 낮아질수록 선이 점들에 가까워져요.</p>`,
       c:S=>{ const v=sse(D,S.a,S.b); return ctl(range("기울기 a","a",S.a,0,2,.1,fx(S.a,1),"평평","가파름")+range("시작 높이 b","b",S.b,0,4,.1,fx(S.b,1),"0","4"))+`<p>${eq(S.a,S.b)}, 합 <b>${fx(v)}</b><br>${v<=MIN+.001?"찾았어요! 이보다 작은 합은 없어요.":v<2.5?"거의 다 왔어요. 조금만 더 움직여 보세요.":"아직 더 줄일 수 있어요."}</p>`; },
       r:`이렇게 오차 제곱의 합이 가장 작은 선을 고르는 방법을 최소제곱법이라고 해요.`,
       legend:lg,
       scene:S=>{ const v=sse(D,S.a,S.b), q=squares(D,S.a,S.b,0), h=4+Math.min(v,30)*7, ok=v<=MIN+.001; return frame(b,[...dots(),...q.B,b.coin("post",[6.4,.3],14,ok?"acc":"sun",0,h)],[...b.graph(x=>S.a*x+S.b,0,7,"acc")],[b.pill("lp",[6.4,.3],"합 "+fx(v),{z:h,dy:-34,tone:ok?"":"mute"})],AX()); }},
      {n:"최소 지점",k:"직접 해보기",h:"오차의 합은 밥그릇 모양이에요",
       b:`<p>선이 평균점 (3, 4)를 지나게 두고 기울기만 바꿔요. 기울기마다 오차의 합을 오른쪽에 찍으면 <b>밥그릇 모양 곡선</b>이 돼요.</p>`,
       c:S=>{ const a=S.pa, v=sse(D,a,BEST.my-a*BEST.mx), ok=Math.abs(a-BEST.a)<.03; return ctl(range("기울기 a","pa",a,0,1.8,.05,fx(a),"0","1.8"))+`<p>합 = 10 − 18×${fx(a)} + 10×${fx(a)}² = <b>${fx(v)}</b><br>${ok?"바닥이에요! 기울기 0.9일 때 합이 가장 작아요.":a<BEST.a?"바닥은 더 오른쪽이에요.":"바닥은 더 왼쪽이에요."}</p>`; },
       r:`바닥에서는 곡선이 평평해요. 그래서 오차의 합이 변하지 않는 곳을 식으로 풀면 답이 바로 나와요.`,
       legend:lg,
       scene:S=>{ const a=S.pa, lb=kit({U:40,x0:-.5,x1:7,y0:-.5,y1:8,sx:-200}), gb=kit({U:40,x0:0,x1:5.4,y0:0,y1:6,sx:230}), f=v=>.55*sse(D,v/2.8,BEST.my-v/2.8*BEST.mx), la=lb.axes(["공부 시간","점수"]), ga=gb.axes(["기울기 a","합"]), ok=Math.abs(a-BEST.a)<.03;
         return tidy({B:[...D.map((p,i)=>lb.ball("p"+i,p,"acc")),lb.ball("mean",[BEST.mx,BEST.my],"sun",{k:12}),gb.ball("cur",[a*2.8,f(a*2.8)],ok?"green":"violet")],
           W:[...lb.grid(),...la.W,...gb.grid(),...ga.W,...lb.graph(x=>a*(x-BEST.mx)+BEST.my,0,7,"acc"),...D.map(p=>lb.line([p,[p[0],cl(a*(p[0]-BEST.mx)+BEST.my)]],"sun")),...gb.graph(f,0,5.04,"sun"),gb.line([[a*2.8,0],[a*2.8,f(a*2.8)]],"mute")],
           L:[...la.L.map(l=>({...l,id:"l"+l.id})),...ga.L.map(l=>({...l,id:"g"+l.id})),lb.pill("lm",[BEST.mx,BEST.my],"평균점",{tone:"sun",dy:-26}),...(ok?[gb.pill("lb",[a*2.8,f(a*2.8)],"가장 작아요",{dy:-30})]:[])],V:[...lb.V,...gb.V]}); }},
      {n:"그림자",k:"직접 해보기",h:"가장 가까운 선은 그림자예요",
       b:`<p>시간의 평균 뺀 값 다섯 개와 점수의 평균 뺀 값 다섯 개를 각각 화살표로 보면, 가장 잘 맞는 a는 y 화살표를 x 위에 비춘 <b>그림자</b>예요.</p>`,
       c:S=>{ const yv=D.map(p=>p[1]-BEST.my), xv=D.map(p=>p[0]-BEST.mx), v=sum(yv.map((t,i)=>(t-S.sa*xv[i])**2)), ok=Math.abs(S.sa-BEST.a)<.03; return ctl(range("그림자 배율 a","sa",S.sa,0,1.6,.05,fx(S.sa),"0","1.6"))+`<p>빨간 화살표는 y에서 a·x를 뺀 남은 부분이에요. 길이의 제곱은 <b>${fx(v)}</b>이에요.<br>${ok?"직각이에요! 남은 부분이 가장 짧아요.":"직각이 되는 곳에서 가장 짧아져요."}</p>`; },
       r:`그림자와 직각으로 남는 부분이라는 말은 1장 ‘그림자로 떨어뜨리기’와 똑같은 이야기예요.`,
       legend:"다섯 칸짜리 화살표를 평면에 옮겨 그렸어요. 길이와 각도는 실제 값이에요.",
       scene:S=>{ const yv=D.map(p=>p[1]-BEST.my), xv=D.map(p=>p[0]-BEST.mx), lx=len(xv), ly=len(yv), th=Math.acos(dot(xv,yv)/(lx*ly)), yt=[ly*Math.cos(th),ly*Math.sin(th)], f=[S.sa*lx,0], ok=Math.abs(S.sa-BEST.a)<.03, pb=kit({U:66,x0:-.8,x1:5,y0:-1.4,y1:3.2});
         const ax={W:[pb.line([[-.8,0],[5,0]],"solid",{arrow:1}),pb.line([[0,-1.4],[0,3.2]],"solid",{arrow:1})],L:[]};
         return frame(pb,[pb.arrow("x",[0,0],[lx,0],"acc",2,10),pb.arrow("y",[0,0],yt,"sun",10,10),pb.arrow("sh",[0,0],f,"dark",18,12),...(ok?[]:[pb.coin("foot",[yt[0],0],8,"ghost",2,3)])],[pb.line([yt,[yt[0],0]],"mute"),pb.line([f,yt],"bad",{arrow:1,over:1}),...(ok?[pb.corner(f,[-1,0],[0,1],.28)]:[])],[pb.pill("lx",[lx*.5,-.55],"x 화살표",{tone:"mute"}),pb.name("ly",yt,"y 화살표",{out:.5,tone:"sun"}),pb.pill("lsh",[Math.max(.4,f[0]*.5),.4],"그림자"),pb.pill("lr",[(f[0]+yt[0])/2,yt[1]/2+.1],"남은 부분",{tone:"bad",dy:-6})],ax); }},
      {n:"식 한 줄",k:"계산",h:"밥그릇의 바닥을 식으로 구해요",
       b:`<p>바닥을 식으로 풀면 <b>a = (곱의 합) ÷ (제곱의 합)</b>이에요. 곱은 (x−평균)×(y−평균), 제곱은 (x−평균)²이에요.</p>`,
       c:S=>{ const Q=SETS[S.ds][1], f=lsq(Q), xs=Q.map(p=>p[0]-f.mx), ys=Q.map(p=>p[1]-f.my); return ctl(picks("어느 반일까요?","ds",SETS.map(s=>s[0]),S.ds))+table(["점","1","2","3","4","5","합"],[["곱",...xs.map((v,i)=>fx(v*ys[i])),`<b>${fx(f.sxy)}</b>`],["제곱",...xs.map(v=>fx(v*v)),`<b>${fx(f.sxx)}</b>`]])+`<p>a = ${fx(f.sxy)} ÷ ${fx(f.sxx)} = <b>${fx(f.a)}</b>, b = <b>${fx(f.b)}</b></p>`; },
       legend:lg,
       scene:S=>{ const Q=SETS[S.ds][1], f=lsq(Q); return frame(b,[...dots(Q),b.ball("mean",[f.mx,f.my],"sun",{k:12})],[...b.graph(x=>f.a*x+f.b,0,7,"acc"),...resid(Q,f.a,f.b)],[b.pill("le",[5.9,Math.min(7.3,Math.max(.3,f.a*5.9+f.b+.9))],eq(f.a,f.b))],AX()); }},
      {n:"곡선으로",k:"직접 해보기",h:"선이 안 맞으면 굽은 선을 써요",
       b:`<p>화분에 물을 자주 줄수록 처음엔 잘 크다가 너무 자주 주면 안 커요. 직선은 안 맞아요. 굽은 선을 써 봐요. 하지만 너무 꼬불꼬불하면 새 점에서 틀려요.</p>`,
       c:S=>{ const c=fits(S.dg), pe=polyAt(c,NEW[0]), er=sum(CD.map(p=>(p[1]-polyAt(c,p[0]))**2)); return ctl(picks("어떤 선으로 맞출까요?","dg",DN,S.dg))+`<p>점 다섯 개와의 오차 합 <b>${fx(er)}</b>. 6번째 점(실제 ${NEW[1]}cm)을 ${fx(pe)}cm로 예측해서 <b>${fx(Math.abs(pe-NEW[1]))}</b>만큼 틀려요.</p><p>${S.dg===0?"점 사이는 가깝지만 굽은 모양을 못 따라가요.":S.dg===1?"굽은 선이 점들과 새 점을 모두 비슷하게 맞혀요.":"점 다섯 개를 모두 지나지만, 새 점은 오히려 더 틀려요."}</p>`; },
       r:`모양이 복잡한 선일수록 지금 가진 점에는 잘 맞지만 새 점에는 약해져요. 이것을 과적합이라고 해요.`,
       legend:"화분에 물 준 횟수(주 1~5번)와 자란 키(cm)를 만든 예시예요. 6번은 새로 본 점이에요.",
       scene:S=>{ const c=fits(S.dg), pe=polyAt(c,NEW[0]), bb=kit({U:46,x0:-.5,x1:7,y0:-1.5,y1:8}), ax=bb.axes(["물 준 횟수","키(cm)"]);
         return frame(bb,[...CD.map((p,i)=>bb.ball("p"+i,p,"acc")),bb.ball("new",NEW,"off",{k:12})],[...bb.graph(x=>polyAt(c,x),0,7,"sun",80),bb.line([NEW,[NEW[0],Math.max(-1.5,Math.min(8,pe))]],"bad")],[bb.pill("ln",NEW,"새 점",{tone:"mute",dy:-26}),...(pe>=-1.5&&pe<=8?[bb.pill("lpe",[NEW[0],pe],"예측 "+fx(pe,1),{tone:"sun",dy:26})]:[])],ax); }}
    ]};
})();

/* ═════════ PCA_: 흩어진 방향 찾기 ═════════ */
const L_PCA=(()=>{
  // 키(cm)와 몸무게(kg) 16명 (만든 예시). 판에는 (키−150)÷5, (몸무게−40)÷5 칸으로 놓아요.
  const rr=rng(11), PEOPLE=Array.from({length:16},()=>{ const t=gauss(rr), e1=gauss(rr), e2=gauss(rr); return [Math.round(166+6.5*t+2.2*e1),Math.round(58+8*t+3.2*e2)]; });
  const RAW=PEOPLE.map(p=>[(p[0]-150)/5,(p[1]-40)/5]), A=pca(RAW), X=A.X, M=A.m;
  const best=((deg(Math.atan2(A.vec[0][1],A.vec[0][0]))%180)+180)%180, E1=unit(rad(best)), E2=[-E1[1],E1[0]];
  const NS=[6,10,16];
  const spread=t=>avg(X.map(x=>dot(x,unit(t))**2));
  const raw=kit({U:34,x0:-1.5,x1:7.5,y0:-1.5,y1:8.5}), ctr=kit({U:36,x0:-5.5,x1:5.5,y0:-5.5,y1:5.5});
  const ends=(t,s=5.3)=>[mul(-s,unit(t)),mul(s,unit(t))];
  const cm=i=>150+5*i;
  // 세 가지 구름 (판 한 칸 단위로 맞춰 그렸어요)
  const mk=(seed,f)=>{ const r=rng(seed); return pca(Array.from({length:16},()=>f(r))).X; };
  const CL=[["키와 몸무게",X],["키와 수학 점수",mk(5,r=>[1.5*gauss(r),1.5*gauss(r)])],["오른발과 왼발",mk(8,r=>{ const t=2*gauss(r); return [t+.15*gauss(r),.95*t+.15*gauss(r)]; })]].map(([n,c])=>{ const q=pca(c); return {n,X:c,val:q.val,vec:q.vec,total:q.total}; });
  // 3차원: 키, 몸무게, 허리둘레 (만든 예시, 한 칸은 5)
  const r3=rng(23), P3=Array.from({length:14},()=>{ const t1=gauss(r3), t2=gauss(r3); return [1.3*t1+.25*gauss(r3),1.5*t1+.7*t2+.25*gauss(r3),1.4*t1-.8*t2+.25*gauss(r3)]; }), A3=pca(P3), SC=34;
  const w3=p=>[p[0]*SC,p[1]*SC,150+p[2]*SC], proj=(x,k)=>x.map((_,j)=>sum(A3.vec.slice(0,k).map(v=>dot(x,v)*v[j])));
  const share=k=>sum(A3.val.slice(0,k))/A3.total, KP=["방향 1개","방향 2개","방향 3개"];
  const balls=(Q,m="acc",R=raw)=>Q.map((p,i)=>R.ball("p"+i,p,m));
  const lg="사람은 만든 예시예요. 한 칸은 5cm 또는 5kg이에요. 값은 코드로 실제 계산했어요.";
  const start=()=>({pn:2,t2:0,th:20,t4:20,cl:0,r:0,k3:2});
  return {id:"pca",title:"흩어진 방향 찾기",sub:"점 구름이 가장 길게 퍼진 방향을 찾아 숫자를 줄여요.",legend:lg,key:"주성분 분석 PCA 분산 공분산 차원 축소",
    init:()=>({step:0,...start()}),enter:S=>{ if(S.step===2) S.th=20; },
    acts:{spin:(S,dt)=>{ S.th=(S.th+dt*40)%180; }},
    goals:[["점 구름 읽기",0],["평균을 원점으로",1],["가장 퍼진 방향 찾기",2],["퍼짐과 거리의 관계",3],["남는 정보의 비율",4],["둘째 방향",5],["차원을 줄이는 쓸모",6]],
    hud:S=>{ const s=S.step, n=NS[S.pn];
      if(s===0) return [["사람",n+"명"],["평균 키",fx(avg(PEOPLE.slice(0,n).map(p=>p[0])),1)+"cm",1],["평균 몸무게",fx(avg(PEOPLE.slice(0,n).map(p=>p[1])),1)+"kg",1]];
      if(s===1) return [["평균 키",fx(cm(M[0]),1)+"cm"],["평균 몸무게",fx(40+5*M[1],1)+"kg"],["평균점",S.t2===1?"원점에 왔어요":"옮기는 중",1]];
      if(s===2) return [["줄의 방향",Math.round(S.th)+"°"],["그림자 퍼짐",fx(spread(rad(S.th))),1]];
      if(s===3){ const v=spread(rad(S.t4)); return [["그림자 퍼짐",fx(v),1],["거리² 평균",fx(A.total-v),1],["둘을 더하면",fx(A.total)]]; }
      if(s===4){ const c=CL[S.cl]; return [["첫째 방향 몫",fx(c.val[0]/c.total*100,1)+"%",1],["둘째 방향 몫",fx(c.val[1]/c.total*100,1)+"%"]]; }
      if(s===5) return [["돌린 정도",fx(S.r*100,0)+"%"],["첫째 방향 퍼짐",fx(A.val[0]),1],["둘째 방향 퍼짐",fx(A.val[1]),1]];
      return [["남긴 방향",S.k3+1+"개"],["남은 퍼짐",fx(share(S.k3+1)*100,1)+"%",1]]; },
    steps:[
      {n:"점 구름",k:"직접 해보기",h:"사람 한 명이 점 하나예요",
       b:`<p>키를 가로, 몸무게를 세로로 놓으면 사람 한 명이 점 하나예요. 키가 클수록 몸무게도 늘어서 점 구름이 비스듬히 누웠어요.</p>`,
       c:S=>{ const n=NS[S.pn]; return ctl(picks("몇 명을 볼까요?","pn",NS.map(v=>v+"명"),S.pn))+`<p>${n}명의 평균은 키 ${fx(avg(PEOPLE.slice(0,n).map(p=>p[0])),1)}cm, 몸무게 ${fx(avg(PEOPLE.slice(0,n).map(p=>p[1])),1)}kg이에요. 사람이 늘수록 구름의 모양이 또렷해져요.</p>`; },
       scene:S=>frame(raw,balls(RAW.slice(0,NS[S.pn])),[],[],raw.axes(["키(cm)","몸무게(kg)"]))},
      {n:"평균 빼기",k:"계산",h:"평균점을 원점으로 옮겨요",
       b:`<p>방향을 찾기 전에 <b>평균점</b>을 원점으로 옮겨요. 각 점에서 평균을 빼면 평균보다 얼마나 크고 무거운지만 남아요.</p>`,
       c:S=>ctl(range("평균 빼기","t2",S.t2,0,1,.05,fx(S.t2*100,0)+"%","그대로","원점으로"))+table(["사람","키","몸무게","키 차","몸무게 차"],[0,1].map(i=>[i+1,PEOPLE[i][0],PEOPLE[i][1],fx(PEOPLE[i][0]-cm(M[0]),1),fx(PEOPLE[i][1]-(40+5*M[1]),1)]))+`<p>평균은 키 ${fx(cm(M[0]),1)}cm, 몸무게 ${fx(40+5*M[1],1)}kg이에요. ${S.t2===1?"점들이 원점 둘레에 모였어요.":"슬라이더를 끝까지 밀어 보세요."}</p>`,
       r:`평균을 빼면 퍼진 정도만 남아요.`,
       scene:S=>frame(raw,[...RAW.map((p,i)=>raw.ball("p"+i,sub(p,mul(S.t2,M)))),raw.ball("mean",mul(1-S.t2,M),"sun",{k:12})],[],[raw.pill("lm",mul(1-S.t2,M),"평균점",{tone:"sun",dy:-26})],raw.axes(["키(cm)","몸무게(kg)"]))},
      {n:"방향 돌리기",k:"직접 해보기",h:"그림자가 가장 넓은 방향은?",
       b:`<p>원점을 지나는 줄을 돌려 점마다 그림자를 내려요. 그림자가 넓게 흩어진 방향일수록 사람들의 차이를 잘 담아요. <b>가장 크게 퍼진 방향</b>을 찾아보세요.</p>`,
       c:S=>{ const v=spread(rad(S.th)), ok=Math.abs(S.th-best)<2; return ctl(range("줄의 방향","th",S.th,0,180,1,Math.round(S.th)+"°","0°","180°")+GAP+playBtn("spin","저절로 돌리기",16))+`<p>그림자의 퍼짐(분산) <b>${fx(v)}</b><br>${ok?"여기가 가장 길게 퍼진 방향이에요!":v>A.val[0]*.9?"거의 다 왔어요.":"더 크게 퍼진 방향이 있어요."}</p>`; },
       r:`퍼짐은 점마다 (그림자 길이)²를 평균 낸 값이에요. 그림자가 원점에서 멀수록 크게 쳐줘요.`,
       scene:S=>{ const t=rad(S.th), u=unit(t), v=spread(t), ok=Math.abs(S.th-best)<2, h=4+v*13, pq=[4.4,-4.8];
         return frame(ctr,[...balls(X,"acc",ctr),...X.map((x,i)=>ctr.coin("s"+i,mul(dot(x,u),u),6,ok?"acc":"sun",0,5)),ctr.coin("post",pq,16,ok?"acc":"sun",0,h)],[ctr.line(ends(t),ok?"acc":"sun"),...X.map(x=>ctr.line([x,mul(dot(x,u),u)],"mute"))],[ctr.pill("lv",pq,"퍼짐 "+fx(v),{z:h,dy:-34,tone:ok?"":"mute"})],ctr.axes(["키 − 평균","몸무게 − 평균"])); }},
      {n:"잃는 거리",k:"직접 해보기",h:"퍼짐이 크면 거리가 짧아요",
       b:`<p>그림자를 내리면 점과 줄 사이에 <b>거리</b>가 남아요. 그림자의 퍼짐과 거리² 평균을 더하면 줄을 어떻게 돌려도 같은 값이에요. 피타고라스 덕분이에요.</p>`,
       c:S=>{ const v=spread(rad(S.t4)); return ctl(range("줄의 방향","t4",S.t4,0,180,1,Math.round(S.t4)+"°","0°","180°"))+`<p>${fx(v)} + ${fx(A.total-v)} = <b>${fx(A.total)}</b><br>${Math.abs(S.t4-best)<2?"퍼짐이 가장 크고 거리는 가장 짧아요.":"퍼짐이 커질수록 거리는 짧아져요."}</p>`; },
       r:`앞의 직선 맞추기와 닮았어요. 가장 크게 퍼진 줄은 점들에 가장 가까운 줄이기도 해요.`,
       scene:S=>{ const t=rad(S.t4), u=unit(t); return frame(ctr,[...balls(X,"acc",ctr),...X.map((x,i)=>ctr.coin("s"+i,mul(dot(x,u),u),6,"sun",0,5))],[ctr.line(ends(t),"sun"),...X.map(x=>ctr.line([x,mul(dot(x,u),u)],"bad"))],[],ctr.axes(["키 − 평균","몸무게 − 평균"])); }},
      {n:"남는 비율",k:"계산",h:"정보가 얼마나 남을까요?",
       b:`<p>점들을 첫째 방향에 내려도 <b>퍼짐의 몇 %</b>가 남는지 셀 수 있어요. 구름 모양마다 달라요. 세 구름을 골라 비교해 봐요.</p>`,
       c:S=>{ const c=CL[S.cl], q=c.val[0]/c.total; return ctl(picks("어느 구름일까요?","cl",CL.map(v=>v.n),S.cl))+table(["방향","퍼짐","몫"],[["첫째",fx(c.val[0]),`<b>${fx(q*100,1)}%</b>`],["둘째",fx(c.val[1]),fx((1-q)*100,1)+"%"]])+`<p>${q>=.9?"첫째 방향 하나로도 거의 다 설명돼요.":q>=.7?"하나로 줄이면 조금 잃어요.":"두 방향이 비슷해서, 하나로 줄이면 많이 잃어요."}</p>`; },
       r:`퍼짐은 공분산 행렬의 고윳값이에요. 고윳값을 전부 더한 값 가운데 첫째가 차지하는 몫을 재요.`,
       legend:"세 구름은 모두 만든 예시예요. 한 칸의 크기를 같게 그렸어요.",
       scene:S=>{ const c=CL[S.cl], e1=c.vec[0], e2=c.vec[1], l1=1.6*Math.sqrt(c.val[0]), l2=1.6*Math.sqrt(c.val[1]);
         return frame(ctr,[...balls(c.X,"acc",ctr),ctr.arrow("e1",[0,0],mul(l1,e1),"sun",14,12),ctr.arrow("e2",[0,0],mul(l2,e2),"dark",22,10)],[ctr.line(ends(Math.atan2(e1[1],e1[0])),"mute")],[ctr.name("l1",mul(l1,e1),"첫째 방향",{out:.7,tone:"sun"}),ctr.name("l2",mul(l2,e2),"둘째 방향",{out:.7})],ctr.axes(["가로","세로"])); }},
      {n:"둘째 방향",k:"직접 해보기",h:"첫째와 직각인 방향이 또 있어요",
       b:`<p>첫째 방향과 <b>직각</b>인 방향이 둘째 방향이에요. 이 둘을 새 가로세로 눈금으로 삼아 구름을 돌려 봐요. 사람마다 새 숫자 두 개가 생겨요.</p>`,
       c:S=>ctl(range("눈금 바꾸기","r",S.r,0,1,.05,fx(S.r*100,0)+"%","처음","새 눈금"))+table(["사람","첫째 값","둘째 값"],[0,1].map(i=>[i+1,fx(dot(X[i],E1)),fx(dot(X[i],E2))]))+`<p>${S.r===1?"가로가 첫째 방향이에요. 세로 퍼짐은 훨씬 작아요.":"끝까지 밀면 첫째 방향이 가로가 돼요."}</p>`,
       r:`공분산 행렬은 대칭이라 고유 방향끼리 직각이에요.`,
       scene:S=>{ const th=-rad(best)*S.r, done=S.r===1, rot=x=>[x[0]*Math.cos(th)-x[1]*Math.sin(th),x[0]*Math.sin(th)+x[1]*Math.cos(th)]; return frame(ctr,balls(X.map(rot),"acc",ctr),[],[],ctr.axes(done?["첫째 방향","둘째 방향"]:["키 방향","몸무게 방향"])); }},
      {n:"줄이기",k:"직접 해보기",h:"숫자 세 개를 두 개로 줄여요",
       b:`<p>키, 몸무게, 허리둘레 숫자 3개도 방향 2개만 남기면 거의 설명돼요. 남길 방향의 수를 골라 점들이 눌리는 모습을 봐요.</p>`,
       c:S=>ctl(picks("몇 개 남길까요?","k3",KP,S.k3))+table(["남긴 방향","남는 퍼짐"],[1,2,3].map(k=>[k+"개",k===S.k3+1?`<b>${fx(share(k)*100,1)}%</b>`:fx(share(k)*100,1)+"%"]))+`<p>${S.k3===2?"3개를 다 남기면 하나도 안 잃어요.":S.k3===1?"점들이 한 장의 판 위로 눌렸어요.":"점들이 한 줄 위로 눌렸어요."}</p>`,
       r:`단위가 다르면 결과가 달라져서 보통 크기를 맞춘 뒤에 해요.`,
       legend:"사람 14명은 만든 예시예요. 세 값 모두 평균을 빼고, 한 칸을 5로 놓았어요.",
       scene:S=>{ const k=S.k3+1, red=A3.X.map(x=>proj(x,k)), B=red.map((p,i)=>part("linalg4Ball","p"+i,...w3(p).slice(0,2),{z:w3(p)[2]-9,m:"acc",sh:0})), ghost=k<3?A3.X.map((x,i)=>part("linalg4Ball","o"+i,...w3(x).slice(0,2),{z:w3(x)[2]-9,m:"off",sh:0})):[], L0=140, e=A3.vec;
         const W=[{p:[[-L0,0,150],[L0,0,150]],tone:"mute",arrow:1},{p:[[0,-L0,150],[0,L0,150]],tone:"mute",arrow:1},{p:[[0,0,150-L0],[0,0,150+L0]],tone:"mute",arrow:1},...(k<3?A3.X.map((x,i)=>({p:[w3(x),w3(red[i])],tone:"mute"})):[]),
           ...(k===1?[{p:[w3(mul(-4.2,e[0])),w3(mul(4.2,e[0]))],tone:"sun"}]:[]),...(k===2?[{p:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,c])=>w3(add(mul(4*a,e[0]),mul(3*c,e[1])))),tone:"sun"}]:[])];
         return {B:[...B,...ghost],W,L:[{id:"lx",x:L0+20,y:0,z:150,dy:0,text:"키",tone:"mute"},{id:"ly",x:0,y:L0+20,z:150,dy:0,text:"몸무게",tone:"mute"},{id:"lz",x:0,y:0,z:150+L0+14,dy:-16,text:"허리",tone:"mute"}],V:[[-L0,-L0,0],[L0,L0,0]]}; }}
    ]};
})();

/* ═════════ SVD: 그림을 조금만 기억하기 ═════════ */
const L_SVD=(()=>{
  // 8×8 그림 (밝기 0~9). 하트는 가장자리를 6, 안쪽을 9로 했어요.
  const HB=[[0,1,1,0,0,1,1,0],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0]];
  const HEART=HB.map((r,i)=>r.map((v,j)=>!v?0:[[-1,0],[1,0],[0,-1],[0,1]].every(([a,c])=>HB[i+a]?.[j+c]===1)?9:6));
  const STRIPE=Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>[9,2,9,2,9,2,9,2][j]*[1,.9,.8,.7,.6,.7,.8,.9][i]));
  const rn=rng(4), RND=Array.from({length:8},()=>Array.from({length:8},()=>Math.floor(rn()*10)));
  const IMGS=[["줄무늬",STRIPE],["하트",HEART],["무작위",RND]], FS=IMGS.map(([,m])=>svdOf(m)), F=FS[1], A=HEART;
  const en=f=>{ const t=sum(f.s.map(s=>s*s)); return f.s.map(s=>s*s/t); };
  const cumE=(f,k)=>sum(en(f).slice(0,k));
  const need=(f,g)=>{ let k=1; while(k<8&&cumE(f,k)<g-1e-9) k++; return k; };
  const RK=sum(F.s.map(s=>+(s>1e-6)));
  const nz=(()=>{ const r=rng(31); return Array.from({length:8},()=>Array.from({length:8},()=>r()*2-1)); })();
  const noisy=amt=>A.map((r,i)=>r.map((v,j)=>v+amt*nz[i][j])), nf=memo(amt=>svdOf(noisy(amt)));
  // 취향표: 사람 6명 × 영화 5편 (점수에서 3을 뺀 표로 계산)
  const PN=["하늘","바다","나무","별","구름","해"], MN=["전쟁","보물","첫사랑","편지","여행"];
  const RT=[[5,5,1,1,3],[4,5,2,1,3],[1,2,5,5,4],[2,1,4,5,4],[5,4,4,4,5],[3,3,3,3,3]], TC=RT.map(r=>r.map(v=>v-3)), TF=svdOf(TC);
  const T2=rankK(TF,2), PT=TC.map((_,i)=>[TF.s[0]*TF.U[0][i],TF.s[1]*TF.U[1][i]]), MT=MN.map((_,j)=>[TF.V[0][j],TF.V[1][j]]);
  const KZ=4/Math.max(...PT.flat().map(Math.abs));
  const cells=(M,{cell=36,ox=0,oy=0,id="c",faces=0}={})=>M.flatMap((r,i)=>r.map((v,j)=>({id:`${id}${i}_${j}`,x:ox-cell*4+j*cell,y:oy-cell*4+i*cell,z:0,w:cell-4,d:cell-4,h:faces?8:Math.max(2,2+v*7),tone:v<-.5?"bad":v>=4.5?"acc":"",...(faces?{top:String(Math.round(v)),ts:cell*.5}:{}),grow:1})));
  const VV=[[-170,-170,0],[170,170,0],[-170,170,0],[170,-170,0]];
  const tb=kit({U:50,x0:-5,x1:5,y0:-4.6,y1:4.6});
  const lg="그림은 만든 예시예요. 층 나누기는 코드로 실제 계산했어요.";
  const start=()=>({vw:0,k:2,k3:2,gl:1,am:2,kn:2,pp:0,im:1});
  return {id:"svd",title:"그림을 조금만 기억하기",sub:"숫자 표를 층으로 나눠서, 큰 층만 기억해도 그림이 남는지 봐요.",legend:lg,key:"특이값 분해 SVD 압축 저차원 근사 노이즈",
    init:()=>({step:0,...start()}),enter:()=>{},acts:{},
    goals:[["그림은 숫자 표",0],["층으로 쌓아 그리기",1],["저장할 숫자 세기",2],["몇 층이면 충분한가",3],["잡음 걷어내기",4],["취향 찾기",5],["한계 알기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["칸 수","64개"],["가장 밝은 칸","9"],["보는 방법",S.vw?"높이":"숫자",1]];
      if(s===1) return [["쌓은 층",S.k+"개",1],["담은 몫",fx(cumE(F,S.k)*100,1)+"%"],["원본과 차이",fx(frob(A,rankK(F,S.k)))]];
      if(s===2) return [["저장할 숫자",17*S.k3+"개",1],["원래","64개"]];
      if(s===3) return [["목표",[80,90,95,99][S.gl]+"%"],["필요한 층",need(F,[.8,.9,.95,.99][S.gl])+"개",1]];
      if(s===4){ const f=nf(S.am), n=noisy(S.am); return [["잡음 그림 차이",fx(frob(n,A))],["다시 그린 그림 차이",fx(frob(rankK(f,S.kn),A)),1]]; }
      if(s===5) return [["고른 사람",PN[S.pp],1],["두 층이 담은 몫",fx((TF.s[0]**2+TF.s[1]**2)/sum(TF.s.map(v=>v*v))*100,1)+"%"]];
      const f=FS[S.im], k=need(f,.9); return [["그림",IMGS[S.im][0]],["90%에 필요한 층",k+"개",1],["저장할 숫자",17*k+"개"]]; },
    steps:[
      {n:"표 한 장",k:"직접 해보기",h:"그림은 숫자 표예요",
       b:`<p>그림 한 장은 숫자 표 한 장이에요. 8×8 칸마다 밝기를 0~9로 적었어요. 이런 표를 <b>행렬</b>이라고 해요. 숫자를 높이로 바꿔 보면 그림이 보여요.</p>`,
       c:S=>ctl(picks("표를 어떻게 볼까요?","vw",["숫자로","높이로"],S.vw))+`<p>${S.vw?"밝은 칸일수록 높아요. 하트 모양이 보여요.":"하트 그림의 칸 64개에 쓴 숫자예요. 가장자리는 6, 안쪽은 9, 바깥은 0이에요."}</p>`,
       scene:S=>({B:cells(A,{faces:S.vw?0:1}),L:[],V:VV})},
      {n:"층 쌓기",k:"직접 해보기",h:"큰 층부터 하나씩 쌓아요",
       b:`<p>표를 납작한 <b>층</b>들의 합으로 나눌 수 있어요. 큰 층부터 쌓으면 그림이 점점 또렷해져요. 층을 몇 개나 쌓아야 하트가 보일까요?</p>`,
       c:S=>{ const e=frob(A,rankK(F,S.k)); return ctl(range("쌓은 층","k",S.k,0,8,1,S.k+"개","0개","8개"))+`<p>원래 그림과의 차이 <b>${fx(e)}</b><br>${S.k===0?"층이 없어서 판이 비었어요.":e<1e-6?`똑같아졌어요. 이 하트는 층 ${RK}개면 충분해요.`:S.k<=2?"큰 덩어리만 보여요.":"하트가 점점 또렷해져요."}</p>`; },
       r:`이 층 나누기를 특이값 분해(SVD)라고 해요. 층마다 크기(특이값)가 정해져서 큰 것부터 줄 세울 수 있어요.`,
       scene:S=>({B:cells(S.k?rankK(F,S.k):A.map(r=>r.map(()=>0))),L:[{id:"lk",x:0,y:0,z:0,dy:-132,text:S.k+"층으로 그린 그림",tone:"mute"}],V:VV})},
      {n:"저장량",k:"계산",h:"숫자를 몇 개 저장할까요?",
       b:`<p>층 하나는 <b>세로 8개 + 가로 8개 + 크기 1개</b>, 모두 17개의 숫자로 적어요. 층이 k개면 17×k개예요. 원래 표는 64개예요.</p>`,
       c:S=>{ const n=17*S.k3; return ctl(range("층의 수","k3",S.k3,1,8,1,S.k3+"개","1개","8개"))+`<p>17 × ${S.k3} = <b>${n}개</b>, 원래의 ${fx(n/64*100,0)}%예요.<br>${n<64?"숫자가 줄었어요.":"이 작은 표에서는 오히려 더 많아요."}</p>`; },
       r:`1000×1000 그림은 숫자 100만 개인데, 층이 50개면 ${num(50*2001)}개예요. 큰 그림일수록 이득이 커요.`,
       legend:"막대는 저장할 숫자의 개수예요. 8×8은 작아서 층이 4개부터는 손해예요.",
       scene:S=>{ const n=17*S.k3, B=chart([64,n],{sp:150,w:90,d:70,unit:2.6,id:"sv",tone:i=>i?(n<64?"acc":"bad"):"sun"}); return {B,L:[above(B[0],"원래 64개",{tone:"mute"}),above(B[1],`저장 ${n}개`,{tone:n<64?"":"bad"})]}; }},
      {n:"몇 층",k:"직접 해보기",h:"몇 층이면 충분할까요?",
       b:`<p>층마다 담는 몫이 달라요. 큰 층이 대부분을 담아요. 그림의 몇 %를 담고 싶은지 정하면, 필요한 <b>층의 수</b>가 정해져요.</p>`,
       c:S=>{ const g=[.8,.9,.95,.99][S.gl], k=need(F,g); return ctl(picks("목표","gl",["80%","90%","95%","99%"],S.gl))+`<p>${k}층을 쌓으면 <b>${fx(cumE(F,k)*100,1)}%</b>를 담아요. ${k===1?"한 층만으로 충분해요.":`${k-1}층이면 ${fx(cumE(F,k-1)*100,1)}%라서 모자라요.`}</p>`; },
       r:`담은 몫은 특이값의 제곱을 더해 전체로 나눈 값이에요. 실제로는 눈으로 보고 허용할 오차를 정해요.`,
       legend:"막대는 층을 쌓을수록 늘어나는 누적 몫(%)이에요.",
       scene:S=>{ const g=[.8,.9,.95,.99][S.gl], k=need(F,g), v=seq(8,i=>cumE(F,i+1)*100), B=chart(v,{sp:50,w:36,d:56,unit:1.6,id:"cu",tone:i=>i<k?"acc":""}); return {B,L:[above(B[k-1],`${k}층 ${fx(v[k-1],0)}%`,{tone:""})]}; }},
      {n:"잡음 걷기",k:"직접 해보기",h:"지직거리는 그림을 깨끗하게",
       b:`<p>그림에 지직거리는 <b>잡음</b>이 섞였어요. 잡음은 모든 층에 조금씩 퍼져 있어서, 큰 층만 남기면 잡음 대부분이 빠져요.</p>`,
       c:S=>{ const n=noisy(S.am), f=nf(S.am), a=frob(n,A), d=frob(rankK(f,S.kn),A); return ctl(range("잡음의 세기","am",S.am,0,4,1,S.am,"없음","센 잡음")+range("남길 층","kn",S.kn,1,6,1,S.kn+"개","1개","6개"))+`<p>${S.am===0?"잡음이 없어요. 층을 줄이면 하트가 깎여요.":d<a?`원본과의 차이가 <b>${fx(a)}</b>에서 <b>${fx(d)}</b>로 줄었어요.`:"층이 너무 적거나 많아서 오히려 안 좋아졌어요."}</p>`; },
       r:`잡음이 세지면 큰 층도 흐려져요. 어느 층까지가 그림이고 어디부터 잡음인지는 특이값의 크기를 보고 정해요.`,
       legend:"잡음은 정해진 난수로 만든 예시예요. 차이는 칸마다 값의 차이를 모아 잰 거리예요.",
       scene:S=>{ const n=noisy(S.am), dn=rankK(nf(S.am),S.kn); return {B:[...cells(n,{cell:18,ox:-100,oy:100,id:"n"}),...cells(dn,{cell:18,ox:100,oy:-100,id:"d"})],L:[{id:"ln",x:-100,y:100,z:0,dy:-100,text:"잡음이 낀 그림",tone:"mute"},{id:"ld",x:100,y:-100,z:0,dy:-100,text:`${S.kn}층으로 다시 그림`,tone:"sun"}],V:[[-200,0,0],[200,0,0],[0,-200,0],[0,200,0]]}; }},
      {n:"취향 찾기",k:"직접 해보기",h:"점수표에서 숨은 취향이 나와요",
       b:`<p>사람 6명이 영화 5편에 준 점수표를 두 층으로 나눠요. 사람마다 숫자 2개로 취향이 나와요.</p>`,
       c:S=>{ const i=S.pp, r=RT[i], p=T2[i].map(v=>v+3), e=Math.sqrt(sum(r.map((v,j)=>(v-p[j])**2))); return ctl(picks("누구?","pp",PN,S.pp))+table(["",...MN],[["준 점수",...r],["예상",...p.map(v=>fx(v,1))]])+`<p>점수 5개를 2개로 줄여도 차이는 ${fx(e)}예요.</p>`; },
       r:`축의 이름은 사람이 붙여요. 실제로는 빈칸이 많은 큰 표로 해요.`,
       legend:"점수는 만든 예시예요. 평점에서 3을 뺀 표로 계산했고, 영화 화살표는 방향만 보세요.",
       scene:S=>{ const L=[], B=[], W=[]; PT.forEach((p,i)=>{ const q=mul(KZ,p); B.push(tb.ball("pp"+i,q,i===S.pp?"sun":"acc",{k:i===S.pp?12:6})); L.push(tb.pill("pl"+i,q,PN[i],{tone:i===S.pp?"sun":"mute",dy:i===S.pp?-30:-24})); });
         MT.forEach((m,j)=>{ const q=mul(3.6,m); W.push(tb.line([[0,0],q],"mute",{arrow:1})); L.push(tb.pill("ml"+j,mul(1.18,q),MN[j])); });
         return tidy({B,W:[...tb.grid(),tb.line([[-5,0],[5,0]],"solid"),tb.line([[0,-4.6],[0,4.6]],"solid"),...W],L,V:tb.V}); }},
      {n:"한계",k:"직접 해보기",h:"규칙이 없으면 줄일 수 없어요",
       b:`<p>층으로 나누기는 <b>규칙이 있는 표</b>에서 힘을 내요. 줄무늬는 한 층, 하트는 몇 층, 무작위 표는 거의 다 필요해요. 그림을 골라 층의 수를 비교해 봐요.</p>`,
       c:S=>{ const f=FS[S.im], k=need(f,.9); return ctl(picks("어떤 그림일까요?","im",IMGS.map(v=>v[0]),S.im))+`<p>90%를 담으려면 <b>${k}층</b>, 숫자 ${17*k}개예요. ${17*k>=64?"원래 64개보다 많아서 줄일 이유가 없어요.":k===1?"한 층이면 끝나요.":"원래 64개보다 적어요."}</p>`; },
       r:`층 나누기는 곱셈으로 이어진 규칙만 찾아요. 선명한 윤곽이 많은 사진은 층이 많이 필요하고, 그래서 사진 압축에는 다른 방법도 함께 써요.`,
       legend:"막대는 층마다의 몫(%)이에요. 노란색은 90%까지 쌓는 층이에요.",
       scene:S=>{ const f=FS[S.im], k=need(f,.9), v=en(f).map(x=>x*100), B=chart(v,{sp:50,w:36,d:56,unit:2.2,id:"en",tone:i=>i<k?"sun":""}); return {B,L:[above(B[0],`첫째 층 ${fx(v[0],0)}%`,{tone:"mute"}),...(k>1?[above(B[k-1],`${k}층까지`)]:[])]}; }}
    ]};
})();

/* ═════════ EMBED: 낱말과 그림을 점으로 ═════════ */
const L_EMBED=(()=>{
  // 낱말을 평면의 점으로 놓은 만든 예시예요. (진짜 모델은 숫자가 수백 개)
  const WORDS=[["고양이",[-3.6,2.2],0],["강아지",[-3.2,3],0],["토끼",[-4.2,1.4],0],["사자",[-2.4,1.8],0],["사과",[3.4,2.6],1],["바나나",[4.2,1.6],1],["포도",[2.8,3.4],1],["귤",[4,3],1],["자동차",[-.8,-3.6],2],["버스",[.6,-4.2],2],["자전거",[-2,-3],2],["기차",[1.8,-3.4],2]];
  const GN=["동물","과일","탈것"], GM=["sun","green","acc"], QS=[0,3,4,6,8,10];
  const eb=kit({U:36,x0:-6,x1:6,y0:-5.4,y1:5.4});
  const D2=(a,b)=>len(sub(a,b)), nm=i=>WORDS[i][0], pt=i=>WORDS[i][1];
  const near=(p,skip=-1)=>WORDS.map((w,i)=>[i,D2(p,w[1])]).filter(([i])=>i!==skip).sort((a,b)=>a[1]-b[1]);
  const wballs=(o={})=>WORDS.map((w,i)=>eb.ball("w"+i,w[1],o.m?.(i)||GM[w[2]],{k:o.k?.(i)??6}));
  const axx=()=>eb.axes(["가로","세로"]);
  // 뜻의 방향 예시: 평행사변형을 이루는 낱말들
  const SP=[[["남자",[2,1]],["여자",[-2,1]],["왕",[2,3]],["여왕",[-2,3]],["소년",[2,-1]],["소녀",[-2,-1]]],[["한국",[-2,-1.5]],["일본",[2,-1.5]],["도쿄",[2,1.5]],["서울",[-2,1.5]],["프랑스",[0,-1.5]],["파리",[0,1.5]]]];
  const EXS=[{q:"왕 − 남자 + 여자",s:0,a:"왕",b:"남자",c:"여자"},{q:"소년 − 남자 + 여자",s:0,a:"소년",b:"남자",c:"여자"},{q:"도쿄 − 일본 + 한국",s:1,a:"도쿄",b:"일본",c:"한국"}];
  const exv=e=>{ const L=SP[e.s], g=n=>L.find(w=>w[0]===n)[1], A=g(e.a), B=g(e.b), C=g(e.c), R=add(sub(A,B),C), nr=L.map(w=>[w[0],D2(R,w[1])]).sort((x,y)=>x[1]-y[1]); return {L,A,B,C,R,ans:nr[0][0],d:nr[0][1]}; };
  const sb=kit({U:46,x0:-4.5,x1:4.5,y0:-3.5,y1:4.5});
  // 차원이 커지면: 무작위 화살표 300쌍의 사이 각 코사인
  const DIMS=[2,5,10,50,200,1000];
  const hist=memo(i=>{ const d=DIMS[i], r=rng(100+d), c=[]; for(let n=0;n<300;n++){ let ab=0, aa=0, bb=0; for(let k=0;k<d;k++){ const a=gauss(r), b=gauss(r); ab+=a*b; aa+=a*a; bb+=b*b; } c.push(ab/Math.sqrt(aa*bb)); } const bins=Array(11).fill(0); c.forEach(v=>bins[Math.min(10,Math.floor((v+1)/2*11))]++); return {bins,sd:Math.sqrt(avg(c.map(v=>v*v)))}; });
  // 배: 과일 뜻과 탈것 뜻 (만든 예시)
  const FRU=[3.6,2.2], SHP=[.2,-3.8], pae=S=>{ const w=S.cw/4; return add(mul(.5+.4*w,FRU),mul(.5-.4*w,SHP)); };
  const knn=S=>{ const q=[S.qx,S.qy], k=[1,3,5][S.kk], nb=near(q).slice(0,k), cnt=[0,0,0]; nb.forEach(([i])=>cnt[WORDS[i][2]]++); const mx=Math.max(...cnt), tie=cnt.filter(v=>v===mx).length>1; return {q,nb,cnt,g:tie?-1:cnt.indexOf(mx)}; };
  const start=()=>({q1:0,a:0,b:1,q3:0,mt:0,ex:0,st:0,sd:0,qx:2,qy:0,kk:1,cw:0});
  const lg="낱말의 점은 만든 예시예요. 값은 코드로 실제 계산했어요.";
  const CL=[["동물 쪽",[-3.4,.2]],["과일 쪽",[3.5,.4]],["탈것 쪽",[.2,-5]]];
  function rank(S){ const q=pt(QS[S.q3]), id=QS[S.q3], o=WORDS.map((w,i)=>[i,S.mt?Math.max(0,1-D2(q,w[1])/10):(cosv(q,w[1])+1)/2]).filter(([i])=>i!==id); return o.sort((a,b)=>b[1]-a[1]); }
  return {id:"embed",title:"낱말과 그림을 점으로",sub:"비슷한 것은 가까이 놓으면, 닮음을 거리와 각도로 잴 수 있어요.",legend:lg,key:"임베딩 벡터 코사인 유사도 가까운 이웃 단어 벡터",
    init:()=>({step:0,...start()}),enter:()=>{},acts:{},
    goals:[["닮은 것은 가까이",0],["거리와 각도 재기",1],["닮은 순서로 줄 세우기",2],["방향이 뜻이 되는 모습",3],["차원이 커지면",4],["가까운 이웃 찾기",5],["틀릴 수 있는 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const n=near(pt(S.q1),S.q1); return [["고른 낱말",nm(S.q1)],["가장 가까운 낱말",nm(n[0][0]),1],["거리",fx(n[0][1])]]; }
      if(s===1){ const a=pt(QS[S.a]), b=pt(QS[S.b]); return [["코사인",fx(cosv(a,b),3),1],["거리",fx(D2(a,b))]]; }
      if(s===2){ const o=rank(S); return [["1등",nm(o[0][0]),1],["기준",S.mt?"거리":"각도"]]; }
      if(s===3){ const v=exv(EXS[S.ex]); return [["식",EXS[S.ex].q],["가장 가까운 낱말",S.st===3?v.ans:"–",S.st===3?1:0]]; }
      if(s===4){ const h=hist(S.sd); return [["숫자의 개수",DIMS[S.sd]+"개"],["코사인의 퍼짐",fx(h.sd,2),1],["1 ÷ √개수",fx(1/Math.sqrt(DIMS[S.sd]),2)]]; }
      if(s===5){ const r=knn(S); return [["이웃",[1,3,5][S.kk]+"개"],["판정",r.g<0?"동점":GN[r.g],1]]; }
      const p=pae(S), n=near(p)[0]; return [["‘배’의 자리",pr(p,1)],["가장 가까운 낱말",nm(n[0]),1]]; },
    steps:[
      {n:"가까이",k:"직접 해보기",h:"비슷한 것은 가까이 놓아요",
       b:`<p>낱말마다 점 하나를 정해 줘요. 뜻이 비슷하면 가까이, 다르면 멀리 놓으면 점 사이 거리가 <b>닮은 정도</b>가 돼요. 이런 점을 <b>임베딩</b>이라고 해요.</p>`,
       c:S=>{ const n=near(pt(S.q1),S.q1).slice(0,3); return ctl(picks("낱말 고르기","q1",WORDS.map(w=>w[0]),S.q1))+`<p>${nm(S.q1)}와 가장 가까운 낱말은 ${n.map(([i,d])=>`<b>${nm(i)}</b>(${fx(d)})`).join(", ")}이에요.</p>`; },
       r:`실제 모델은 낱말을 숫자 수백 개짜리 점에 놓아요. 그림도 같은 방식으로 점이 될 수 있어요.`,
       scene:S=>{ const n=near(pt(S.q1),S.q1).slice(0,3), hl=new Set([S.q1,...n.map(x=>x[0])]);
         return frame(eb,wballs({m:i=>hl.has(i)?GM[WORDS[i][2]]:"off",k:i=>i===S.q1?12:6}),n.map(([i])=>eb.line([pt(S.q1),pt(i)],"sun")),[...[...hl].map(i=>eb.pill("n"+i,pt(i),nm(i),{tone:i===S.q1?"sun":"",dy:-26})),...CL.map(([t,p],i)=>eb.pill("g"+i,p,t,{tone:"mute",dy:0}))],axx()); }},
      {n:"거리와 각도",k:"계산",h:"닮은 정도를 숫자로 재요",
       b:`<p>두 점을 화살표로 보면 <b>거리</b>는 두 끝 사이 길이, <b>코사인</b>은 두 화살표 사이 각이 얼마나 좁은지예요.</p>`,
       c:S=>{ const a=pt(QS[S.a]), b=pt(QS[S.b]), c=cosv(a,b); return ctl(picks("첫째 낱말","a",QS.map(i=>nm(i)),S.a)+picks("둘째 낱말","b",QS.map(i=>nm(i)),S.b))+table(["재는 것","값"],[["코사인",`<b>${fx(c,3)}</b>`],["거리",`<b>${fx(D2(a,b))}</b>`]])+`<p>${S.a===S.b?"같은 낱말이라 코사인 1, 거리 0이에요.":c>.9?"각이 아주 좁은, 닮은 낱말이에요.":c>0?"조금 벌어졌어요.":"90°보다 커서 코사인이 음수예요."}</p>`; },
       scene:S=>{ const a=pt(QS[S.a]), b=pt(QS[S.b]), c=cosv(a,b), ta=Math.atan2(a[1],a[0]), tb2=Math.atan2(b[1],b[0]), d=((tb2-ta+Math.PI*3)%(Math.PI*2))-Math.PI, arc=Array.from({length:13},(_,i)=>mul(1.3,unit(ta+d*i/12)));
         return frame(eb,[...wballs({m:()=>"off"}),eb.ball("A",a,"sun",{k:12}),eb.ball("B",b,"acc",{k:12}),eb.arrow("va",[0,0],a,"sun",2,6),eb.arrow("vb",[0,0],b,"acc",2,6)],[eb.line([a,b],"mute"),...(S.a===S.b?[]:[eb.line(arc,"bad")])],[eb.pill("la",a,nm(QS[S.a]),{tone:"sun",dy:-28}),...(S.a===S.b?[]:[eb.pill("lb",b,nm(QS[S.b]),{dy:28}),eb.pill("lt",mul(1.9,unit(ta+d/2)),fx(deg(Math.acos(Math.max(-1,Math.min(1,c)))),0)+"°",{tone:"bad"})])],axx()); }},
      {n:"줄 세우기",k:"직접 해보기",h:"닮은 순서로 줄을 세워요",
       b:`<p>기준 낱말과 닮은 순서로 줄을 세워 볼게요. 각도(코사인)로 재는 방법과 거리로 재는 방법이 있어요. 순서가 같을까요?</p>`,
       c:S=>{ const o=rank(S), p=rank({...S,mt:1-S.mt}), same=o.slice(0,5).every((x,i)=>x[0]===p[i][0]); return ctl(picks("기준 낱말","q3",QS.map(i=>nm(i)),S.q3)+picks("재는 방법","mt",["각도(코사인)","거리"],S.mt))+`<p>${o.slice(0,3).map(([i],k)=>`${k+1}등 <b>${nm(i)}</b>`).join(", ")}<br>${same?"다른 방법으로 재도 다섯 등까지 순서가 같아요.":"다른 방법으로 재면 순서가 조금 달라져요."}</p>`; },
       r:`글을 찾을 때는 코사인을 많이 써요. 데이터에 따라 달라요.`,
       legend:"막대는 가까움의 정도예요. 각도는 코사인, 거리는 짧을수록 높아요.",
       scene:S=>{ const o=rank(S).slice(0,5), B=o.map(([i,v],k)=>part("bar","r"+k,-168+k*84,0,{w:56,d:56,h:Math.max(6,v*150),m:GM[WORDS[i][2]],grow:1,delay:k*50})); return {B,L:[...B.map((b,k)=>above(b,nm(o[k][0]),{tone:k?"mute":""})),{id:"lq",x:-250,y:0,z:0,dy:34,text:"기준 "+nm(QS[S.q3]),tone:"sun"}],V:[[0,0,190]]}; }},
      {n:"뜻의 방향",k:"직접 해보기",h:"빼고 더하면 뜻이 옮겨 가요",
       b:`<p>‘왕’에서 ‘남자’를 빼고 ‘여자’를 더하면 어디에 닿을까요? 낱말 사이 <b>방향</b>에 뜻이 담기면 그 방향으로 옮기면 돼요.</p>`,
       c:S=>{ const e=EXS[S.ex], v=exv(e), t=["세 낱말을 점으로 놓아요.","빼면 화살표 하나가 생겨요.","그 화살표를 셋째 낱말에 붙여요.",`가장 가까운 낱말은 <b>${v.ans}</b>(거리 ${fx(v.d)})`][S.st]; return ctl(picks("계산","ex",EXS.map(x=>x.q),S.ex)+GAP+range("진행","st",S.st,0,3,1,["처음","빼기","더하기","도착"][S.st],"처음","도착"))+`<p>${t}</p>`; },
       r:`실제로는 딱 맞지 않지만 비슷한 방향 관계가 보여요.`,
       legend:"낱말 점은 설명을 위해 만든 예시예요. 한 쌍의 관계를 같은 화살표로 옮겼어요.",
       scene:S=>{ const e=EXS[S.ex], v=exv(e), B=v.L.map(([n,p])=>sb.ball("w"+n,p,n===e.a?"sun":n===e.b?"bad":n===e.c?"green":"off",{k:n===e.a||n===e.b||n===e.c?10:6}));
         const W=[...sb.grid(),sb.line([[-4.5,0],[4.5,0]],"solid"),sb.line([[0,-3.5],[0,4.5]],"solid"),...(S.st>=1?[sb.line([v.B,v.A],"sun",{arrow:1,over:1})]:[]),...(S.st>=2?[sb.line([v.C,v.R],"sun",{arrow:1,over:1})]:[])];
         const L=v.L.map(([n,p])=>sb.pill("w"+n,p,n,{tone:n===e.a?"sun":n===e.b?"bad":n===e.c?"":"mute",dy:-26})); return tidy({B:[...B,...(S.st===3?[sb.ball("res",v.R,"violet",{k:14})]:[])],W,L:[...L,...(S.st===3?[sb.pill("lres",v.R,"도착",{tone:"sun",dy:30})]:[])],V:sb.V}); }},
      {n:"높은 차원",k:"직접 해보기",h:"숫자가 많으면 거의 직각이에요",
       b:`<p>점이 숫자 수백 개짜리가 되면 어떻게 될까요? 무작위 화살표 두 개의 코사인을 300쌍 재어 봤어요. 숫자가 많을수록 <b>거의 직각</b>(코사인 0)이에요.</p>`,
       c:S=>{ const h=hist(S.sd), d=DIMS[S.sd]; return ctl(range("숫자의 개수","sd",S.sd,0,5,1,d+"개","2개","1000개"))+`<p>코사인이 0에서 퍼진 정도는 <b>${fx(h.sd,2)}</b>이에요. 1 ÷ √${d} = ${fx(1/Math.sqrt(d),2)}와 거의 같아요.</p>`; },
       r:`진짜 낱말 점은 무작위가 아니에요. 그래도 관계없는 두 낱말은 거의 직각이 되기 쉬워서, 닮은 낱말이 눈에 띄어요.`,
       legend:"무작위 화살표를 정해진 난수로 만들어 실제로 쟀어요. 막대는 쌍의 수예요.",
       scene:S=>{ const h=hist(S.sd), B=chart(h.bins,{sp:42,w:32,d:54,unit:.55,id:"hs",tone:i=>i===5?"sun":"acc",min:2}); return {B,L:[under(B[0],"−1",{tone:"mute"}),under(B[5],"0",{tone:"sun"}),under(B[10],"1",{tone:"mute"})],V:[[0,0,170]]}; }},
      {n:"이웃 찾기",k:"직접 해보기",h:"가까운 이웃에게 물어봐요",
       b:`<p>새 낱말은 <b>가까운 이웃</b> k개에게 물어요. 다수의 무리를 따라가요.</p>`,
       c:S=>{ const r=knn(S); return ctl(range("가로","qx",S.qx,-5,5,.5,fx(S.qx,1),"왼쪽","오른쪽")+range("세로","qy",S.qy,-4.5,4.5,.5,fx(S.qy,1),"아래","위")+picks("이웃","kk",["1개","3개","5개"],S.kk))+`<p>${r.nb.map(([i])=>nm(i)).join(", ")} → <b>${r.g<0?"동점":GN[r.g]}</b></p>`; },
       r:`경계 근처에서는 이웃 수에 따라 답이 바뀌어요.`,
       scene:S=>{ const r=knn(S), far=r.nb.at(-1)[1], hl=new Set(r.nb.map(x=>x[0]));
         return frame(eb,[...wballs({m:i=>hl.has(i)?GM[WORDS[i][2]]:"off"}),eb.ball("q",r.q,"violet",{k:14})],[...r.nb.map(([i])=>eb.line([r.q,pt(i)],"sun")),...eb.clipLine(Array.from({length:49},(_,i)=>add(r.q,mul(far,unit(i*Math.PI/24)))),"mute")],[eb.pill("lq",r.q,"새 낱말",{tone:"sun",dy:-28})],axx()); }},
      {n:"틀릴 때",k:"직접 해보기",h:"뜻이 둘이면 어중간해요",
       b:`<p>‘배’는 먹는 배도, 타는 배도 돼요. 낱말마다 점이 하나뿐이면 두 뜻의 <b>가운데</b>에 놓여서 어느 쪽도 아니게 돼요.</p>`,
       c:S=>{ const p=pae(S), n=near(p)[0]; return ctl(range("문장의 단서","cw",S.cw,-4,4,1,S.cw<0?"타요 쪽":S.cw>0?"먹어요 쪽":"단서 없음","배를 타요","배를 먹어요"))+`<p>‘배’가 놓인 곳에서 가장 가까운 낱말은 <b>${nm(n[0])}</b>(거리 ${fx(n[1])})예요.<br>${S.cw===0?"두 무리 사이 빈 곳이라 어느 쪽 뜻도 아니에요.":Math.abs(S.cw)<4?"단서를 받아 한쪽으로 기울었어요.":"단서가 강해서 한 뜻이 됐어요."}</p>`; },
       r:`실제 모델은 문장을 읽고 점을 그때그때 바꿔요. 다만 배운 글에 치우침이 있으면 점에도 남아요. llm 앱에서 이어져요.`,
       legend:"낱말 점과 두 뜻의 자리는 만든 예시예요. 문장의 단서는 두 뜻을 섞는 비율이에요.",
       scene:S=>{ const p=pae(S), n=near(p)[0]; return frame(eb,[...wballs({m:i=>i===n[0]?GM[WORDS[i][2]]:"off"}),eb.ball("s1",FRU,"off",{k:8}),eb.ball("s2",SHP,"off",{k:8}),eb.ball("pae",p,"violet",{k:14})],[eb.line([FRU,SHP],"mute"),eb.line([p,pt(n[0])],"sun")],[eb.pill("l1",FRU,"과일 뜻",{tone:"mute",dy:-26}),eb.pill("l2",SHP,"탈것 뜻",{tone:"mute",dy:26}),eb.pill("lp",p,"배",{tone:"sun",dy:-28}),eb.pill("ln",pt(n[0]),nm(n[0]),{dy:26})],axx()); }}
    ]};
})();

return [L_FIT,L_PCA,L_SVD,L_EMBED];
})();
