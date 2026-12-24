"use strict";
/* ═════════ 4장 좌표 위의 도형 ═════════ */
// 새 부품 세 개. 화면을 마주 보는 평면 위에 놓는 그림이라, 상자의 모서리가 곧 그림의 기준점이에요.
ART.geom4Dish=(w,d,h,o)=>{ const k=o.kp||50, hh=o.hh||110, q=v=>v.toFixed(1), X=y=>y*y/(4*k), top=[], bot=[];
  for(let i=0;i<=24;i++){ const y=-hh+2*hh*i/24; top.push([X(y),y]); bot.push([X(y)-13,y]); }
  const path=a=>a.map((p,i)=>(i?"L":"M")+q(p[0])+" "+q(p[1])).join("");
  return `<path d="M${q(X(0)-8)} ${q(hh+6)}h16l5 ${q(hh*.2)}h-26z" style="fill:#93a3b6"/><path d="M${q(X(0)-6)} 0h12v${q(hh+8)}h-12z" style="fill:#b7c3d1"/>`+
    `<path d="${path(bot)}L${q(X(hh))} ${q(hh)}${path(top.slice().reverse()).replace("M","L")}Z" style="fill:var(--acc)"/><path class="n" d="${path(top)}" style="fill:none;stroke:var(--acc-l);stroke-width:5;stroke-linecap:round"/>`+
    `<path d="M${q(X(0)-2)} 0H${q(k-6)}" style="fill:none;stroke:#93a3b6;stroke-width:4"/><rect x="${q(k-6)}" y="-9" width="14" height="18" rx="3" style="fill:var(--sun)"/>`; };
SIZE.geom4Dish=[40,10,40];
ART.geom4Radar=(w,d,h,o)=>{ const R=o.rr||120, q=v=>v.toFixed(1), at=(r,a)=>[r*Math.cos(a*Math.PI/180),-r*Math.sin(a*Math.PI/180)], sw=o.sw??0; let s=`<circle r="${q(R+12)}" style="fill:#24304a"/><circle r="${q(R)}" style="fill:#0f2a24"/>`;
  for(let i=1;i<=(o.rings||4);i++) s+=`<circle r="${q(R*i/(o.rings||4))}" style="fill:none;stroke:#3f8f6f;stroke-width:1.4"/>`;
  s+=`<path class="n" d="M${-R} 0H${R}M0 ${-R}V${R}" style="stroke:#3f8f6f;stroke-width:1.2"/>`;
  const a=at(R,sw), b=at(R,sw-35); s+=`<path class="n" d="M0 0L${q(a[0])} ${q(a[1])}A${R} ${R} 0 0 1 ${q(b[0])} ${q(b[1])}Z" style="fill:rgba(95,224,138,.28)"/><path class="i" d="M0 0L${q(a[0])} ${q(a[1])}" style="stroke:#7dffa8;stroke-width:2.4"/>`;
  for(const [r,ang,c] of o.bl||[]){ const p=at(R*r,ang); s+=`<circle cx="${q(p[0])}" cy="${q(p[1])}" r="6" style="fill:${c||"#ffd24d"}"/>`; }
  return s+`<circle r="3.5" style="fill:#7dffa8"/>`; };
SIZE.geom4Radar=[40,10,40];
ART.geom4Bot=(w,d,h,o)=>{ const a=-(o.dirA||0)*Math.PI/180, c=Math.cos(a), s=Math.sin(a), q=v=>v.toFixed(1), R=(x,y)=>[x*c-y*s,x*s+y*c], P4=pp=>pp.map(([x,y])=>R(x,y)).map(p=>q(p[0])+" "+q(p[1])).join(" ");
  return `<polygon points="${P4([[-16,-22],[16,-22],[16,-12],[-16,-12]])}" style="fill:#35445f"/><polygon points="${P4([[-16,12],[16,12],[16,22],[-16,22]])}" style="fill:#35445f"/><polygon points="${P4([[-17,-14],[17,-14],[17,14],[-17,14]])}" style="fill:var(--acc)"/><polygon points="${P4([[8,-9],[22,0],[8,9]])}" style="fill:var(--sun)"/><circle cx="${q(R(-5,0)[0])}" cy="${q(R(-5,0)[1])}" r="5" style="fill:#fff"/>`; };
SIZE.geom4Bot=[40,10,40];

const [COORD,LINES,CONICS,POLAR,COMPLEX]=(()=>{
  const PI=Math.PI, rad=d=>d*PI/180, deg=r=>r*180/PI, {sin,cos,tan,sqrt,abs,atan2,hypot}=Math;
  const f=(v,n=2)=>String(+v.toFixed(n)).replace("-","−"), gs=(v,n=2)=>(v<0?"− ":"+ ")+f(abs(v),n);
  const hands="직접 해보기", idea="개념";
  const rg=(label,key,S,min,max,step=1,unit="")=>range(label,key,S[key],min,max,step,f(S[key])+unit,f(min)+unit,f(max)+unit);
  // 화면을 마주 보는 평면: (u,v) 화면 좌표가 그대로 가로·세로예요.
  const xy=(u,v)=>[u/(2*C),-u/(2*C),200+v];
  const ln=(a,tone="solid",over=0)=>({p:a.map(([u,v])=>xy(u,v)),tone,over});
  const dot=(id,u,v,tone="sun",r=9)=>{ const [x,y,z]=xy(u,v), s=60; return {id,...WHEEL,x:x-r+s,y:y-3+s,z:z-r+s,w:2*r,h:2*r,d:6,tone:tone+" thin"}; };
  const tag=(id,u,v,text,tone="mute",dy=0)=>{ const [x,y,z]=xy(u,v); return {id,x,y,z,dy,text,tone}; };
  const art=(name,id,u,v,o={})=>{ const [x,y,z]=xy(u,v); return {id,art:name,x,y,z,w:40,d:10,h:40,...o,tone:"art"}; };
  const arc=(cx,cy,r,a=0,b=2*PI,n=72)=>seq(n+1,i=>[cx+r*cos(a+(b-a)*i/n),cy+r*sin(a+(b-a)*i/n)]);
  const VIEW=[xy(-330,-185),xy(330,185)];
  // 눈금판. 격자 간격 k, 범위 x0~x1, y0~y1, 원점이 화면 (ox,oy)
  const plane=(k,x0,x1,y0,y1,ox=0,oy=0)=>{ const X=a=>ox+a*k, Y=b=>oy+b*k, W=[];
    for(let a=x0;a<=x1;a++) if(a) W.push(ln([[X(a),Y(y0)],[X(a),Y(y1)]],"mute"));
    for(let b=y0;b<=y1;b++) if(b) W.push(ln([[X(x0),Y(b)],[X(x1),Y(b)]],"mute"));
    W.push(ln([[X(x0),Y(0)],[X(x1)+12,Y(0)]],"solid"),ln([[X(0),Y(y0)],[X(0),Y(y1)+12]],"solid"));
    return {W,X,Y,L:[tag("ax",X(x1)+34,Y(0),"x"),tag("ay",X(0),Y(y1)+30,"y")]}; };
  // 창 안에 들어오는 부분만 이어서 그려요
  const keep=(pts,x0,x1,y0,y1)=>{ const out=[]; let cur=[]; for(const p of pts){ if(p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1) cur.push(p); else { if(cur.length>1) out.push(cur); cur=[]; } } if(cur.length>1) out.push(cur); return out; };
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const eq=(m,b)=>"y = "+(m===0?f(b):(m===1?"x":m===-1?"−x":f(m)+"x")+(b?" "+gs(b):""));
  // 직각 표시 (꼭짓점 p, 두 방향 단위벡터 a, b, 크기 s)
  const rightAt=(p,a,b,s=12)=>ln([[p[0]+a[0]*s,p[1]+a[1]*s],[p[0]+(a[0]+b[0])*s,p[1]+(a[1]+b[1])*s],[p[0]+b[0]*s,p[1]+b[1]*s]],"solid",1);

  /* ───────── COORD ───────── */
  const COORD_=(()=>{
    const A2={x:-4,y:-2}, A3={x:-3,y:2}, A4={x:-6,y:-2}, B4={x:6,y:2}, RATIO=[[1,3],[1,2],[1,1],[2,1],[3,1]];
    const TRI={A:[-4,-1],B:[3,-3]};
    const QUAD=[[[-4,-2],[2,-2],[4,2],[-2,2]],[[-4,-2],[4,-2],[4,2],[-4,2]],[[0,-3],[4,0],[0,3],[-4,0]],[[-2,-2],[2,-2],[2,2],[-2,2]],[[-4,-2],[3,-2],[2,3],[-3,1]]];
    const QN=["①","②","③","④","⑤"];
    const NX=8, NY=6, SS=48, GX=i=>-NX*SS/2+i*SS, GY=j=>-NY*SS/2+j*SS;
    const GOALS=[["도서관",6,1,"tower"],["우체통",1,4,"mail"],["시계탑",3,2,"clock"]];
    const cellOf=S=>[S.cell%NX,Math.floor(S.cell/NX)];
    const NB=7, MB=5, BS=56, BX=i=>-NB*BS/2+i*BS, BY=j=>-MB*BS/2+j*BS;
    const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
    const choose=(n,k)=>{ let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return Math.round(r); };
    const kind=q=>{ const d=(i,j)=>dist(q[i],q[j]), side=[d(0,1),d(1,2),d(2,3),d(3,0)], dia=[d(0,2),d(1,3)], m1=mid(q[0],q[2]), m2=mid(q[1],q[3]), same=(a,b)=>abs(a-b)<1e-9;
      const par=same(m1[0],m2[0])&&same(m1[1],m2[1]), rh=side.every(s=>same(s,side[0])), re=same(dia[0],dia[1]);
      return {side,dia,m1,m2,name:par&&rh&&re?"정사각형":par&&rh?"마름모":par&&re?"직사각형":par?"평행사변형":"그냥 사각형",par,rh,re}; };
    const hudS={0:S=>[["가로 x",f(S.x),0],["세로 y",f(S.y),1]],
      1:S=>{ const dx=S.bx-A2.x, dy=S.by-A2.y; return [["가로 차",f(abs(dx)),0],["세로 차",f(abs(dy)),0],["거리",f(hypot(dx,dy)),1]]; },
      2:S=>{ const m=mid([A3.x,A3.y],[S.cx,S.cy]); return [["가운데 점",`(${f(m[0])}, ${f(m[1])})`,1]]; },
      3:S=>{ const [m,n]=RATIO[S.r], t=m/(m+n); return [["나누는 비율",`${m} : ${n}`,0],["점 P",`(${f(A4.x+(B4.x-A4.x)*t)}, ${f(A4.y+(B4.y-A4.y)*t)})`,1]]; },
      4:S=>{ const [,gx,gy]=GOALS[S.goal], [cx,cy]=cellOf(S); return [["내 자리",`(${cx}, ${cy})`,0],["걸어야 할 칸",abs(gx-cx)+abs(gy-cy)+"칸",1]]; },
      5:S=>{ const [x1,y1]=TRI.A,[x2,y2]=TRI.B; return [["넓이",f(abs(x1*(y2-S.ty)+x2*(S.ty-y1)+S.tx*(y1-y2))/2),1]]; },
      6:S=>{ const k=kind(QUAD[S.q]); return [["이 도형은",k.name,1]]; },
      7:S=>{ const dx=S.gx, dy=S.gy; return [["직선 거리",f(hypot(dx,dy))+"칸",0],["길 따라",dx+dy+"칸",1],["가장 짧은 길",choose(dx+dy,dx)+"가지",1]]; }};
    const sceneP=S=>{ const g=plane(44,-6,6,-4,4), P=[S.x,S.y], X=g.X, Y=g.Y;
      return {B:[dot("p",X(S.x),Y(S.y),"sun",10)],W:[...g.W,ln([[X(0),Y(0)],[X(S.x),Y(0)]],"sun thick"),ln([[X(S.x),Y(0)],[X(S.x),Y(S.y)]],"acc thick")],
        L:[...g.L,tag("tp",X(S.x),Y(S.y),`(${f(S.x)}, ${f(S.y)})`,"sun",S.y>=0?-30:30)],V:VIEW}; };
    return {id:"coord",title:"좌표와 거리",sub:"점에 번호를 붙이면 거리와 넓이도 계산으로 구해요.",legend:SIM,key:"좌표 거리 공식 중점 내분점 삼각형 넓이 평행사변형 택시 거리",
      init:()=>({step:0,x:3,y:2,bx:3,by:2,cx:3,cy:-1,r:1,goal:0,cell:9,tx:1,ty:4,q:0,gx:5,gy:3}),
      enter:S=>{},
      goals:[["점을 숫자 두 개로 말하기",0],["거리 공식은 피타고라스",1],["가운데 점과 비율로 나누기",3],["지도 위 위치 찍기",4],["좌표로 삼각형 넓이",5],["도형 알아보기",6],["격자 위 최단 길",7]],
      hud:S=>hudS[S.step](S),
      steps:[
        {n:"점의 주소",k:hands,h:"점은 숫자 두 개로 말해요",
         b:`<p>보물 지도에 ‘오른쪽 3칸, 위로 2칸’이라 적듯이 평면의 점도 숫자 두 개로 불러요. 이 짝이 <b>좌표</b>예요.</p>`,
         c:S=>ctl(rg("가로 x","x",S,-5,5)+rg("세로 y","y",S,-3,3))+`<p>P는 <b>(${f(S.x)}, ${f(S.y)})</b>, ${S.x>0&&S.y>0?"오른쪽 위":S.x<0&&S.y>0?"왼쪽 위":S.x<0&&S.y<0?"왼쪽 아래":S.x>0&&S.y<0?"오른쪽 아래":"축 위"}에 있어요. x가 먼저예요.</p>`,
         r:`지도 앱의 위도와 경도도 숫자 두 개로 한 점을 가리켜요.`,scene:sceneP},
        {n:"거리 공식",k:hands,h:"비스듬한 거리 재기",
         b:`<p>가로 차와 세로 차로 <b>직각삼각형</b>을 만들면 피타고라스가 거리를 알려 줘요.</p>`,
         c:S=>{ const dx=S.bx-A2.x, dy=S.by-A2.y; return ctl(rg("B의 x","bx",S,-5,5)+rg("B의 y","by",S,-3,3))+`<p>d = √(${f(abs(dx))}² + ${f(abs(dy))}²) = √${f(dx*dx+dy*dy)} = <b>${f(hypot(dx,dy))}</b></p>`; },
         r:`3-4-5처럼 딱 떨어지면 거리도 정수예요.`,
         scene:S=>{ const g=plane(44,-6,6,-4,4), a=[g.X(A2.x),g.Y(A2.y)], b=[g.X(S.bx),g.Y(S.by)], c=[b[0],a[1]], dx=S.bx-A2.x, dy=S.by-A2.y, d=hypot(dx,dy), L=[...g.L,tag("tA",a[0],a[1],"A","acc",26),...(dx||dy?[tag("tB",b[0],b[1],"B","sun",26)]:[])], W=[...g.W];
           if(dx&&dy){ W.push(ln([a,c],"acc thick"),ln([c,b],"acc thick"),rightAt(c,[dx>0?-1:1,0],[0,dy>0?1:-1])); }
           else W.push(ln([a,c],"acc thick"),ln([c,b],"acc thick"));
           W.push(ln([a,b],"sun thick",1));
           if(dx&&dy){ let nx=-(b[1]-a[1]), ny=b[0]-a[0]; const nl=hypot(nx,ny); nx/=nl; ny/=nl; if(ny<0||(ny===0&&nx<0)){ nx=-nx; ny=-ny; } L.push(tag("td",(a[0]+b[0])/2+nx*50,(a[1]+b[1])/2+ny*30,`d = ${f(d)}`,"sun",0)); }
           return {B:[dot("A",...a,"acc",9),dot("B",...b,"sun",9)],W,L,V:VIEW}; }},
        {n:"가운데 점",k:hands,h:"가운데는 좌표끼리 평균이에요",
         b:`<p>한가운데 <b>중점</b>은 가로끼리, 세로끼리 평균이에요. 두 친구의 딱 중간 만남 자리예요.</p>`,
         c:S=>{ const m=mid([A3.x,A3.y],[S.cx,S.cy]); return ctl(rg("B의 x","cx",S,-5,5)+rg("B의 y","cy",S,-3,3))+`<p>M = ((${f(A3.x)} ${gs(S.cx)}) ÷ 2, (${f(A3.y)} ${gs(S.cy)}) ÷ 2) = <b>(${f(m[0])}, ${f(m[1])})</b></p>`; },
         r:`두 가게 사이에 창고를 지을 때 한가운데를 먼저 봐요.`,
         scene:S=>{ const g=plane(44,-6,6,-4,4), a=[g.X(A3.x),g.Y(A3.y)], b=[g.X(S.cx),g.Y(S.cy)], m=mid(a,b), same=S.cx===A3.x&&S.cy===A3.y;
           return {B:[dot("A",...a,"acc",9),dot("B",...b,"sun",9),dot("M",...m,"bad",8)],W:[...g.W,ln([a,m],"acc thick"),ln([m,b],"sun thick")],L:[...g.L,tag("tA",a[0],a[1],"A","acc",-26),tag("tB",b[0],b[1],"B","sun",S.cy>A3.y?-26:26),...(same?[]:[tag("tM",m[0],m[1],`M (${f((A3.x+S.cx)/2)}, ${f((A3.y+S.cy)/2)})`,"bad",-34)])],V:VIEW}; }},
        {n:"비율 나누기",k:hands,h:"선분을 m : n으로 나누는 점",
         b:`<p>A에서 B까지 가는 길의 m/(m+n)만큼 가면 AP : PB = m : n이에요. 1 : 1이면 한가운데예요.</p>`,
         c:S=>{ const [m,n]=RATIO[S.r], t=m/(m+n), px=A4.x+(B4.x-A4.x)*t, py=A4.y+(B4.y-A4.y)*t; return ctl(picks("A에서 B쪽으로 m : n","r",RATIO.map(r=>r.join(" : ")),S.r))+`<p>P = A + (B − A) × ${m}/${m+n} = <b>(${f(px)}, ${f(py)})</b></p>`; },
         r:`‘두 역 사이 4분의 1 지점’도 이렇게 구해요.`,
         scene:S=>{ const [m,n]=RATIO[S.r], t=m/(m+n), g=plane(36,-7,7,-4,4), a=[g.X(A4.x),g.Y(A4.y)], b=[g.X(B4.x),g.Y(B4.y)], p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
           return {B:[dot("A",...a,"acc",9),dot("B",...b,"sun",9),dot("P",...p,"bad",9)],W:[...g.W,ln([a,p],"acc thick"),ln([p,b],"sun thick")],L:[...g.L,tag("tA",a[0],a[1],"A","acc",-26),tag("tB",b[0],b[1],"B","sun",26),tag("tP",p[0],p[1],"P","bad",-28),tag("tm",...mid(a,p),String(m),"acc",26),tag("tn",...mid(p,b),String(n),"sun",-26)],V:VIEW}; }},
        {n:"지도 찍기",k:hands,h:"칸을 눌러 내 자리를 정해요",legend:EX,
         b:`<p>바닥의 칸을 눌러 내 자리를 바꿔요. 가려는 곳과 좌표 차를 견줘 봐요.</p>`,
         c:S=>{ const [nm,gx,gy]=GOALS[S.goal], [cx,cy]=cellOf(S), dx=gx-cx, dy=gy-cy; return ctl(picks("가려는 곳","goal",GOALS.map(g=>g[0]),S.goal))+`<p>나 (${cx}, ${cy}) → ${nm} (${gx}, ${gy})<br>x 차 ${f(abs(dx),0)}, y 차 ${f(abs(dy),0)}: ${dx||dy?`<b>${abs(dx)+abs(dy)}칸</b> 걸어요.`:"<b>도착했어요!</b>"}</p>`; },
         r:`택배 주소의 동·호수도 번호 두 개로 칸을 가리켜요.`,
         scene:S=>{ const [nm,gx,gy,art]=GOALS[S.goal], [cx,cy]=cellOf(S), B=[], L=[], mid_=(i,j)=>[GX(i)+SS/2,GY(j)+SS/2];
           for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const id=j*NX+i; B.push({id:"c"+id,x:GX(i)+3,y:GY(j)+3,z:0,w:SS-6,d:SS-6,h:4,tone:id===S.cell?"sun":id===gy*NX+gx?"acc":"",hit:["cell",id]}); }
           for(const [n2,x,y,a2] of GOALS){ const [px,py]=mid_(x,y), o=a2==="tower"?{w:34,d:34,h:84}:a2==="mail"?{w:34,d:24,h:44}:{w:34,d:34,h:62}, b=part(a2,"g_"+a2,px,py,{...o,z:4}); B.push(b); if(n2===nm) L.push(under(b,`${n2} (${x}, ${y})`,{tone:"sun"})); }
           const [mx,my]=mid_(cx,cy), me=part("person","me",mx,my,{z:4,m:"acc",h:52}); B.push(me);
           const [tx,ty]=mid_(gx,gy); L.push({id:"ax",x:GX(NX)+10,y:GY(0)+SS/2,z:0,dy:0,text:"x",tone:"mute"},{id:"ay",x:GX(0)+SS/2,y:GY(NY)+10,z:0,dy:0,text:"y",tone:"mute"});
           for(let i=0;i<NX;i+=2) L.push({id:"nx"+i,x:GX(i)+SS/2,y:GY(0)-12,z:0,dy:0,text:String(i),tone:"mute"}); for(let j=2;j<NY;j+=2) L.push({id:"ny"+j,x:GX(0)-12,y:GY(j)+SS/2,z:0,dy:0,text:String(j),tone:"mute"});
           return {B,L,W:[{p:[[mx,my,6],[tx,my,6],[tx,ty,6]],tone:"sun thick"}]}; }},
        {n:"넓이 구하기",k:hands,h:"좌표로 구하는 넓이",
         b:`<p>세 꼭짓점의 좌표를 식에 넣고 절댓값을 취한 뒤 반으로 나누면 넓이예요.</p>`,
         c:S=>{ const [x1,y1]=TRI.A,[x2,y2]=TRI.B, t=x1*(y2-S.ty)+x2*(S.ty-y1)+S.tx*(y1-y2); return ctl(rg("C의 x","tx",S,-5,5)+rg("C의 y","ty",S,-2,4))+`<p>½ × |${f(x1)}(${f(y2)} ${gs(-S.ty,0)}) + ${f(x2)}(${f(S.ty)} ${gs(-y1,0)}) + ${f(S.tx)}(${f(y1)} ${gs(-y2,0)})| = <b>${t?f(abs(t)/2):"0"}</b></p>${t?"":"<p>세 점이 한 줄 위에 있어서 삼각형이 안 돼요.</p>"}`; },
         r:`땅은 삼각형으로 쪼개 이렇게 넓이를 구해요.`,
         scene:S=>{ const g=plane(40,-6,6,-4,4), a=[g.X(TRI.A[0]),g.Y(TRI.A[1])], b=[g.X(TRI.B[0]),g.Y(TRI.B[1])], c=[g.X(S.tx),g.Y(S.ty)], xs=[a[0],b[0],c[0]], ys=[a[1],b[1],c[1]], t=TRI.A[0]*(TRI.B[1]-S.ty)+TRI.B[0]*(S.ty-TRI.A[1])+S.tx*(TRI.A[1]-TRI.B[1]);
           return {B:[dot("A",...a,"acc",9),dot("B",...b,"acc",9),dot("C",...c,"sun",9)],W:[...g.W,ln([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)],[Math.min(...xs),Math.max(...ys)],[Math.min(...xs),Math.min(...ys)]],""),ln([a,b,c,a],"acc thick",1)],
             L:[...g.L,tag("tA",a[0],a[1],"A","acc",26),tag("tB",b[0],b[1],"B","acc",26),tag("tC",c[0],c[1],"C","sun",S.ty>=2?30:-30),tag("ta",(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,t?`넓이 ${f(abs(t)/2)}`:"넓이 0","sun",0)],V:VIEW}; }},
        {n:"도형 알아보기",k:hands,h:"변과 대각선을 재면 이름이 나와요",
         b:`<p>변, 대각선의 길이와 대각선의 가운데를 재면 사각형의 이름이 나와요.</p>`,
         c:S=>{ const k=kind(QUAD[S.q]); return ctl(picks("사각형 고르기","q",QN,S.q))+`<p>변 ${k.side.map(v=>f(v)).join(", ")}<br>대각선 ${k.dia.map(v=>f(v)).join(", ")}<br>가운데 점 ${k.par?"서로 같아요":"서로 달라요"} → <b>${k.name}</b></p>`; },
         r:`가운데가 같으면 평행사변형, 거기에 변이 같으면 마름모예요.`,
         scene:S=>{ const g=plane(40,-6,6,-4,4), q=QUAD[S.q].map(([a,b])=>[g.X(a),g.Y(b)]), k=kind(QUAD[S.q]), m1=[g.X(k.m1[0]),g.Y(k.m1[1])], m2=[g.X(k.m2[0]),g.Y(k.m2[1])];
           return {B:[...q.map((p,i)=>dot("q"+i,...p,"acc",8)),dot("m1",...m1,"sun",6),...(k.par?[]:[dot("m2",...m2,"bad",6)])],W:[...g.W,ln([...q,q[0]],"acc thick",1),ln([q[0],q[2]],""),ln([q[1],q[3]],"")],
             L:[...g.L,...q.map((p,i)=>tag("t"+i,p[0],p[1],"ABCD"[i],"mute",p[1]>=0?-24:24))],V:VIEW}; }},
        {n:"최단 길",k:hands,h:"격자 도시에서는 돌아서 가요",legend:EX,
         b:`<p>건물을 뚫고 갈 수 없어요. 길을 따라가면 가로 칸과 세로 칸을 더한 만큼 걸어요. <b>택시 거리</b>예요.</p>`,
         c:S=>ctl(rg("가로로 몇 칸","gx",S,1,6)+rg("세로로 몇 칸","gy",S,1,4))+`<p>직선은 √(${S.gx}² + ${S.gy}²) = ${f(hypot(S.gx,S.gy))}칸, 길 따라 <b>${S.gx+S.gy}칸</b>이에요. 가장 짧은 길은 ${choose(S.gx+S.gy,S.gx)}가지예요.</p>`,
         r:`되돌아가지 않으면 칸 수는 같고 길의 가짓수만 달라요.`,
         scene:S=>{ const B=[], r=rng(5), W=[]; for(let j=0;j<MB;j++) for(let i=0;i<NB;i++){ if(i===NB-1||j===MB-1) continue; B.push({id:"b"+i+"_"+j,x:BX(i)+10,y:BY(j)+10,z:0,w:BS-20,d:BS-20,h:14+Math.floor(r()*4)*12,tone:(i+j)%3===0?"":"dark"}); }
           const me=part("person","me",BX(0),BY(0),{m:"acc",h:56}), goal=part("pack","goal",BX(S.gx),BY(S.gy),{w:38,d:38,h:34,m:"sun"});
           W.push({p:[[BX(0),BY(0),2],[BX(S.gx),BY(0),2],[BX(S.gx),BY(S.gy),2]],tone:"sun thick"},{p:[[BX(0),BY(0),2],[BX(S.gx),BY(S.gy),2]],tone:""});
           return {B:[...B,me,goal],W,L:[under(me,"출발",{tone:"acc"}),above(goal,"배달 장소",{tone:"sun"})],V:[[BX(0)-30,BY(0)-30,0],[BX(NB-1)+30,BY(MB-1)+30,0]]}; }}
      ]};
  })();
  /* ───────── LINES ───────── */
  // A·x + B·y = C 직선을 창 안에서 두 점으로
  const segG=(A,B,Cc,x0,x1,y0,y1)=>{ if(!B) return [[Cc/A,y0],[Cc/A,y1]]; const m=-A/B, b=Cc/B; let a=x0, c=x1; if(m>0){ a=Math.max(a,(y0-b)/m); c=Math.min(c,(y1-b)/m); } else if(m<0){ a=Math.max(a,(y1-b)/m); c=Math.min(c,(y0-b)/m); } return [[a,m*a+b],[c,m*c+b]]; };
  const frac=(a,b)=>{ if(b<0){ a=-a; b=-b; } return b===1?f(a,0):`${f(a,0)}/${f(b,0)}`; };
  const LINES_=(()=>{
    const A2=[-3,-1], M1=2, B1=-1, B2=2, P5=[[0,0],[2,1],[-2,-1]], Q5=[3,1], TP=[[5,0],[4,3],[3,4],[0,5],[-3,4],[-4,-3]];
    const g1=()=>plane(36,-7,7,-4,4), pxl=(g,a)=>[g.X(a[0]),g.Y(a[1])];
    const hudS={0:S=>[["기울기 m",f(S.m),0],["절편 b",f(S.b),1]],
      1:S=>{ const dx=S.bx-A2[0]; return dx?[["기울기",f((S.by-A2[1])/dx),1],["식",eq((S.by-A2[1])/dx,A2[1]-(S.by-A2[1])/dx*A2[0]),1]]:[["기울기","없어요",1],["식",`x = ${f(A2[0])}`,1]]; },
      2:S=>[["기울기의 곱",f(M1*S.m2),0],["두 직선",S.m2===M1?"평행":abs(M1*S.m2+1)<1e-9?"수직":"비스듬히",1]],
      3:S=>[["거리",f(abs(3*S.px+4*S.py-12)/5),1]],
      4:S=>[["중심",`(${P5[S.c][0]}, ${P5[S.c][1]})`,0],["반지름",String(S.rad),1]],
      5:S=>{ const d=abs(S.cc)/5; return [["중심에서 직선까지",f(d),0],["만나는 점",d<3-1e-9?"2개":abs(d-3)<1e-9?"1개":"0개",1]]; },
      6:S=>[["접점",`(${TP[S.t][0]}, ${TP[S.t][1]})`,0],["접선",`${TP[S.t][0]?f(TP[S.t][0])+"x":""}${TP[S.t][0]&&TP[S.t][1]?" + ":""}${TP[S.t][1]?f(TP[S.t][1])+"y":""} = 25`,1]]};
    return {id:"lines",title:"직선과 원의 식",sub:"점을 지나는 길을 식으로 쓰고, 만나는 횟수까지 따져 봐요.",legend:SIM,key:"직선의 방정식 기울기 절편 수직 평행 점과 직선 사이 거리 원의 방정식 접선",
      init:()=>({step:0,m:1,b:-1,bx:2,by:3,m2:-.5,px:3,py:3,c:1,rad:3,cc:5,t:1}),
      goals:[["기울기와 절편으로 직선 쓰기",0],["두 점을 지나는 직선",1],["수직과 평행",2],["점과 직선 사이 거리",3],["원의 식",4],["직선과 원이 만나는 횟수",5],["접선",6]],
      hud:S=>hudS[S.step](S),
      steps:[
        {n:"기울기·절편",k:hands,h:"직선은 기울기와 절편으로",
         b:`<p>계단의 가파름이 <b>기울기</b>, 세로축과 만나는 높이가 <b>절편</b>이에요. 둘이면 직선이 정해져요.</p>`,
         c:S=>ctl(rg("기울기 m","m",S,-2,2,.5)+rg("절편 b","b",S,-2,2))+`<p><b>${eq(S.m,S.b)}</b><br>x가 1 늘면 y는 ${S.m?f(abs(S.m))+" "+(S.m>0?"올라가요":"내려가요"):"변하지 않아요"}.</p>`,
         r:`비탈 표지판의 ‘경사 10%’는 기울기 0.1이에요.`,
         scene:S=>{ const g=g1(), [p,q]=segG(S.m,-1,-S.b,-7,7,-4,4).map(a=>pxl(g,a)), o=[g.X(0),g.Y(S.b)], r=[g.X(1),g.Y(S.b)], t=[g.X(1),g.Y(S.b+S.m)];
           return {B:[dot("ic",...o,"sun",9)],W:[...g.W,ln([p,q],"acc thick"),ln([o,r],"sun"),ln([r,t],"sun thick",1)],L:[...g.L,tag("tb",o[0],o[1],`b = ${f(S.b)}`,"sun",S.b>=0?-30:30),...(S.m?[tag("tm",r[0]+66,(r[1]+t[1])/2,`m = ${f(S.m)}`,"sun",0)]:[])],V:VIEW}; }},
        {n:"두 점 직선",k:hands,h:"두 점이면 직선이 하나",
         b:`<p>기울기는 <b>(세로 차) ÷ (가로 차)</b>예요. 기울기를 알면 A를 넣어 절편도 구해요.</p>`,
         c:S=>{ const dx=S.bx-A2[0], dy=S.by-A2[1]; if(!dx) return ctl(rg("B의 x","bx",S,-5,5)+rg("B의 y","by",S,-3,3))+`<p>가로 차가 0이라 기울기가 없어요. 세로로 선 직선 <b>x = ${f(A2[0])}</b>이에요.</p>`; const m=dy/dx, b=A2[1]-m*A2[0]; return ctl(rg("B의 x","bx",S,-5,5)+rg("B의 y","by",S,-3,3))+`<p>m = (${f(S.by)} ${gs(-A2[1])}) ÷ (${f(S.bx)} ${gs(-A2[0])}) = ${f(m)}<br>b = ${f(A2[1])} − ${f(m)}×(${f(A2[0])}) = ${f(b)}, <b>${eq(m,b)}</b></p>`; },
         scene:S=>{ const g=g1(), a=pxl(g,A2), b=[g.X(S.bx),g.Y(S.by)], dx=S.bx-A2[0], dy=S.by-A2[1], c=[b[0],a[1]], [p,q]=(dx?segG(dy,-dx,dy*A2[0]-dx*A2[1],-7,7,-4,4):segG(1,0,A2[0],-7,7,-4,4)).map(v=>pxl(g,v));
           const L=[...g.L,tag("tA",a[0],a[1],"A","acc",-26),tag("tB",b[0],b[1],"B","sun",dy>=0?-26:26)], W=[...g.W,ln([p,q],"acc thick")];
           if(dx&&dy){ W.push(ln([a,c],"sun"),ln([c,b],"sun thick",1)); L.push(tag("tx",(a[0]+c[0])/2,a[1],`가로 ${f(dx)}`,"mute",dy>0?26:-26),tag("ty",c[0],(c[1]+b[1])/2,`세로 ${f(dy)}`,"mute",0)); }
           return {B:[dot("A",...a,"acc",9),dot("B",...b,"sun",9)],W,L,V:VIEW}; }},
        {n:"수직과 평행",k:hands,h:"기울기끼리 곱해 보기",
         b:`<p>파란 선은 y = 2x − 1이에요. 노란 선의 기울기를 돌려 봐요. 같으면 <b>평행</b>, 곱이 −1이면 <b>수직</b>이에요.</p>`,
         c:S=>{ const p=M1*S.m2, v=S.m2===M1?"기울기가 같아서 <b>평행</b>이에요. 영영 만나지 않아요.":abs(p+1)<1e-9?"곱이 −1이라 <b>수직</b>이에요. 직각으로 만나요.":"비스듬히 만나요."; return ctl(rg("노란 선의 기울기","m2",S,-3,3,.5))+`<p>2 × (${f(S.m2)}) = ${f(p)}<br>${v}</p>`; },
         r:`직각으로 만나는 두 선은 기울기의 곱이 −1이에요.`,
         scene:S=>{ const g=g1(), [a,b]=segG(M1,-1,-B1,-7,7,-4,4).map(v=>pxl(g,v)), [c,d]=segG(S.m2,-1,-B2,-7,7,-4,4).map(v=>pxl(g,v)), par=S.m2===M1, ix=par?0:(B2-B1)/(M1-S.m2), I=[g.X(ix),g.Y(M1*ix+B1)], perp=abs(M1*S.m2+1)<1e-9, n1=hypot(1,M1), n2=hypot(1,S.m2);
           const W=[...g.W,ln([a,b],"acc thick"),ln([c,d],"sun thick")]; if(perp) W.push(rightAt(I,[1/n1,M1/n1],[1/n2,S.m2/n2],14));
           return {B:par?[]:[dot("I",...I,"bad",8)],W,L:[...g.L,tag("t1",a[0]+20,a[1]+20,"y = 2x − 1","acc",0),tag("t2",c[0]+10,c[1]-30,eq(S.m2,B2),"sun",0)].map((l,i)=>l),V:VIEW}; }},
        {n:"점과 직선",k:hands,h:"점에서 직선까지 거리",
         b:`<p>직선 3x + 4y = 12와 점 P 사이 거리는 P에서 <b>수직으로 내린 선</b>의 길이예요.</p>`,
         c:S=>{ const t=3*S.px+4*S.py-12; return ctl(rg("P의 x","px",S,-4,4)+rg("P의 y","py",S,-3,3))+`<p>|3×${f(S.px)} + 4×${f(S.py)} − 12| ÷ √(3² + 4²)<br>= ${f(abs(t))} ÷ 5 = <b>${f(abs(t)/5)}</b></p>`; },
         scene:S=>{ const g=g1(), [p,q]=segG(3,4,12,-7,7,-4,4).map(v=>pxl(g,v)), t=3*S.px+4*S.py-12, F=[S.px-t/25*3,S.py-t/25*4], P=[g.X(S.px),g.Y(S.py)], Fp=pxl(g,F), on=abs(t)<1e-9;
           const W=[...g.W,ln([p,q],"acc thick")]; if(!on){ W.push(ln([P,Fp],"sun thick",1),rightAt(Fp,[0.8,-0.6],[t>0?.6:-.6,t>0?.8:-.8],12)); }
           return {B:[dot("P",...P,"sun",9),...(on?[]:[dot("F",...Fp,"acc",7)])],W,L:[...g.L,...(on?[]:[tag("tP",P[0],P[1],"P","sun",t>0?-26:26)]),...(on?[tag("tn",P[0],P[1],"P · 직선 위예요","ok",t>0?-26:26)]:abs(t)/5*36>90?[tag("td",...mid(P,Fp),`거리 ${f(abs(t)/5)}`,"sun",0)]:[])],V:VIEW}; }},
        {n:"원의 식",k:hands,h:"원은 거리가 같은 점들",
         b:`<p>중심 (a, b)에서 거리가 r인 점들이 원이에요. 거리 공식을 제곱하면 <b>(x−a)² + (y−b)² = r²</b>이에요.</p>`,
         c:S=>{ const [a,b]=P5[S.c], r2=S.rad*S.rad, q=(Q5[0]-a)**2+(Q5[1]-b)**2; return ctl(picks("중심","c",["원점","(2, 1)","(−2, −1)"],S.c)+rg("반지름 r","rad",S,1,4))+`<p><b>${a?`(x ${gs(-a,0)})²`:"x²"} + ${b?`(y ${gs(-b,0)})²`:"y²"} = ${r2}</b><br>Q(3, 1)는 ${q}와 ${r2}를 견주면 원 ${q<r2?"안":q>r2?"밖":"위"}에 있어요.</p>`; },
         scene:S=>{ const g=plane(36,-7,7,-4,4), [a,b]=P5[S.c], o=[g.X(a),g.Y(b)], r=S.rad*36, e=[o[0]+r*cos(rad(40)),o[1]+r*sin(rad(40))], q=[g.X(Q5[0]),g.Y(Q5[1])], d2=(Q5[0]-a)**2+(Q5[1]-b)**2, r2=S.rad**2;
           return {B:[dot("o",...o,"acc",8),dot("Q",...q,d2===r2?"bad":"sun",8)],W:[...g.W,ln(arc(o[0],o[1],r),"acc thick"),ln([o,e],"sun thick")],L:[...g.L,tag("tr",...mid(o,e),`r = ${S.rad}`,"sun",-30),tag("tq",q[0],q[1],"Q",d2<=r2?"ok":"mute",26)],V:VIEW}; }},
        {n:"만나는 횟수",k:hands,h:"직선이 원을 스치면 한 점",
         b:`<p>원 x² + y² = 9와 직선 3x + 4y = c예요. 중심에서 직선까지 거리 d를 반지름 3과 견줘요.</p>`,
         c:S=>{ const d=abs(S.cc)/5, n=d<3-1e-9?2:abs(d-3)<1e-9?1:0; return ctl(rg("직선을 밀기 (c)","cc",S,-20,20))+`<p>d = |${f(S.cc)}| ÷ 5 = ${f(d)}<br>${n===2?"d가 3보다 작아서 <b>두 점</b>에서 만나요.":n===1?"d가 3과 같아서 <b>한 점</b>에서 닿아요. 이걸 접한다고 해요.":"d가 3보다 커서 <b>만나지 않아요</b>."}</p>`; },
         r:`d < r이면 두 점, d = r이면 한 점, d > r이면 없어요.`,
         scene:S=>{ const g=plane(36,-7,7,-4,4), [p,q]=segG(3,4,S.cc,-7,7,-4,4).map(v=>pxl(g,v)), d=abs(S.cc)/5, F=[3*S.cc/25,4*S.cc/25], h=sqrt(Math.max(0,9-d*d)), dir=[-.8,.6], pts=d<3-1e-9?[[F[0]+dir[0]*h,F[1]+dir[1]*h],[F[0]-dir[0]*h,F[1]-dir[1]*h]]:abs(d-3)<1e-9?[F]:[];
           return {B:pts.map((v,i)=>dot("h"+i,...pxl(g,v),"bad",9)),W:[...g.W,ln(arc(g.X(0),g.Y(0),108),"acc thick"),ln([p,q],"sun thick")],L:[...g.L,tag("tn",g.X(0)-20,g.Y(0),`만나는 점 ${pts.length}개`,pts.length?"sun":"mute",0)],V:VIEW}; }},
        {n:"접선",k:hands,h:"접선은 반지름과 수직",
         b:`<p>원에 한 점에서만 닿는 직선이 <b>접선</b>이에요. 접점이 (p, q)면 접선은 <b>px + qy = r²</b>이에요.</p>`,
         c:S=>{ const [x,y]=TP[S.t], r=x&&y?`기울기 ${frac(y,x)}와 ${frac(-x,y)}, 곱은 −1이에요.`:"가로와 세로라서 수직이에요."; return ctl(picks("접점 T","t",TP.map(p=>`(${f(p[0],0)}, ${f(p[1],0)})`),S.t))+`<p>원 x² + y² = 25의 접선은<br><b>${x?f(x)+"x":""}${x&&y?" + ":""}${y?f(y)+"y":""} = 25</b><br>${r}</p>`; },
         r:`자전거 바퀴에서 튄 흙은 접선 방향으로 날아가요.`,
         scene:S=>{ const g=plane(30,-7,7,-6,6), [x,y]=TP[S.t], T=pxl(g,[x,y]), O=[g.X(0),g.Y(0)], [p,q]=segG(x,y,25,-7,7,-6,6).map(v=>pxl(g,v));
           return {B:[dot("o",...O,"acc",7),dot("T",...T,"bad",9)],W:[...g.W,ln(arc(O[0],O[1],150),"acc thick"),ln([O,T],"acc"),ln([p,q],"sun thick",1),rightAt(T,[-x/5,-y/5],[-y/5,x/5],13)],L:[...g.L,tag("tT",T[0]+(x>=0?30:-30),T[1]+(y>=0?14:-14),"T","bad",0)],V:VIEW}; }}
      ]};
  })();
  /* ───────── CONICS ───────── */
  const CONICS_=(()=>{
    const TILT=[0,20,35,45,60,80], NAMES=["원","타원","타원","포물선","쌍곡선","쌍곡선"], ECC=t=>sqrt(2)*sin(rad(t));
    const PP=[1,2], EC=[0,3,4], EQ=[["y = x²/4","포물선"],["x²/25 + y²/9 = 1","타원"],["x²/9 − y²/16 = 1","쌍곡선"],["x² + y² = 16","원"],["y² = 8x","포물선"]];
    const A5=5, FOCI=[1.0,0];
    // 도형 점들
    const ell=(a,b,n=96)=>seq(n+1,i=>[a*cos(i/n*2*PI),b*sin(i/n*2*PI)]);
    const hyp=(a,b,n=60,t=2.2)=>[seq(n+1,i=>{ const s=-t+2*t*i/n; return [a*Math.cosh(s),b*Math.sinh(s)]; }),seq(n+1,i=>{ const s=-t+2*t*i/n; return [-a*Math.cosh(s),b*Math.sinh(s)]; })];
    const paraX=(p,ymax,n=60)=>seq(n+1,i=>{ const y=-ymax+2*ymax*i/n; return [y*y/(4*p),y]; });
    const paraY=(p,xmax,n=60)=>seq(n+1,i=>{ const x=-xmax+2*xmax*i/n; return [x,x*x/(4*p)]; });
    const px=(g,a)=>[g.X(a[0]),g.Y(a[1])], pl=(g,pts,tone="acc thick")=>pts.map(a=>px(g,a));
    const hudS={0:S=>[["자르는 기울기",TILT[S.cut]+"°",0],["나온 모양",NAMES[S.cut],1],["퍼진 정도 e",f(ECC(TILT[S.cut])),1]],
      1:S=>{ const p=PP[S.pp], q=S.q, dF=hypot(q,q*q/(4*p)-p), dL=q*q/(4*p)+p; return [["초점까지",f(dF),0],["준선까지",f(dL),1]]; },
      2:S=>{ const c=EC[S.ec], b=sqrt(25-c*c), a=A5, p=[a*cos(rad(S.phi)),b*sin(rad(S.phi))], d1=hypot(p[0]+c,p[1]), d2=hypot(p[0]-c,p[1]); return [["F₁까지",f(d1),0],["F₂까지",f(d2),0],["합",f(d1+d2),1]]; },
      3:S=>{ const a=3,b=4,c=5, t=S.hy/10, sg=S.br?-1:1, p=[sg*a*Math.cosh(t),b*Math.sinh(t)], d1=hypot(p[0]+c,p[1]), d2=hypot(p[0]-c,p[1]); return [["F₁까지",f(d1),0],["F₂까지",f(d2),0],["차",f(abs(d1-d2)),1]]; },
      4:S=>{ const a=S.ha, b=S.hb, c=S.hk?sqrt(a*a+b*b):sqrt(abs(a*a-b*b)); return [["초점까지 c",f(c),1],["퍼진 정도 e",f(c/(S.hk?a:Math.max(a,b))),1]]; },
      5:S=>[["초점에서",S.mode?"빛이 나가요":"빛이 모여요",0],["전구 위치",S.sh?(S.sh>0?"+":"")+f(S.sh/2)+" 칸":"초점",1]],
      6:S=>[["식",EQ[S.eq][0],0],["모양",EQ[S.eq][1],1]]};
    return {id:"conics",title:"포물선·타원·쌍곡선",sub:"원뿔을 자르고, 실로 그리고, 빛을 튕겨 보며 곡선의 성질을 알아봐요.",legend:SIM,key:"원뿔곡선 포물선 타원 쌍곡선 초점 준선 이심률 반사 위성 안테나",
      init:()=>({step:0,cut:0,pp:0,q:2,ec:1,phi:40,hy:6,br:0,ha:4,hb:3,hk:0,mode:0,sh:0,eq:0}),
      acts:{spin:(S,dt)=>{ S.phi=(S.phi+dt*60)%360; }},
      goals:[["원뿔을 자르면 나오는 곡선",0],["포물선: 한 점과 한 직선",1],["타원: 거리의 합",2],["쌍곡선: 거리의 차",3],["초점 계산하기",4],["반사로 쓰이는 포물선",5],["식을 보고 곡선 알아보기",6]],
      hud:S=>hudS[S.step](S),
      steps:[
        {n:"원뿔 자르기",k:hands,h:"원뿔을 자르면 곡선이에요",
         b:`<p>원뿔을 평평한 칼로 자르면 단면이 곡선이에요. 눕히는 정도에 따라 <b>원, 타원, 포물선, 쌍곡선</b>이 나와요.</p>`,
         c:S=>ctl(picks("자르는 기울기","cut",TILT.map(t=>t+"°"),S.cut))+`<p>${["수평으로 자르면 <b>원</b>이에요.","조금 눕히면 <b>타원</b>이에요.","더 눕히면 길쭉한 <b>타원</b>이에요.","옆면과 나란히 자르면 <b>포물선</b>이에요. 한쪽이 끝없이 열려요.","더 세우면 <b>쌍곡선</b>이에요. 위아래 뿔을 둘 다 잘라요.","거의 세로로 자르면 <b>쌍곡선</b>이에요. 가지가 가팔라요."][S.cut]}</p>`,
         r:`행성의 길이 타원이라는 이야기는 sat 앱에 이어져요.`,
         scene:S=>{ const t=TILT[S.cut], T=tan(rad(t)), ax=-175, W=[ln([[ax-130,130],[ax,0],[ax+130,130]],"solid"),ln([[ax-130,-130],[ax,0],[ax+130,-130]],"solid"),ln([[ax,-135],[ax,135]],"")], cutPts=seq(61,i=>{ const dx=-130+260*i/60; return [ax+dx,50+T*dx]; }).filter(p=>abs(p[1])<=140);
           const e=ECC(t), g=plane(30,-1,1,-1,1,175,0), c=[175,0]; let sh=[]; const sc=26;
           if(t===0) sh=[arc(c[0],c[1],sc*1.6)]; else if(e<1){ const a=1.2/(1-e*e), b=1.2/sqrt(1-e*e); sh=[ell(a,b).map(p=>[c[0]+p[0]*sc*.9,c[1]+p[1]*sc*.9])]; } else if(abs(e-1)<1e-9){ sh=[paraX(1.2,4.2).map(p=>[c[0]-70+p[0]*sc,c[1]+p[1]*sc])]; } else { const a=1.2/(e*e-1), b=1.2/sqrt(e*e-1); sh=hyp(a,b,60,1.6).map(l=>l.map(p=>[c[0]+p[0]*sc,c[1]+p[1]*sc])); }
           sh=sh.flatMap(l=>keep(l,c[0]-150,c[0]+150,-150,150));
           return {B:[],W:[...W,ln(cutPts,"sun thick",1),...sh.map(l=>ln(l,"acc thick"))],L:[tag("tc",ax,-160,"옆에서 본 원뿔","mute",0),tag("ts",175,-160,"잘린 모양","mute",0),tag("tn",ax+80,Math.min(120,Math.max(-120,50+T*95)),`${t}°`,"sun",0)],V:VIEW}; }},
        {n:"포물선",k:hands,h:"초점과 준선에서 같은 거리",
         b:`<p>점 F(<b>초점</b>)와 직선(<b>준선</b>)에서 같은 거리인 점들이 <b>포물선</b>이에요. Q를 옮겨 견줘 봐요.</p>`,
         c:S=>{ const p=PP[S.pp], q=S.q, dF=hypot(q,q*q/(4*p)-p), dL=q*q/(4*p)+p; return ctl(picks("초점의 높이 p","pp",["1","2"],S.pp)+rg("Q의 x","q",S,-4,4,.5))+`<p>F까지 ${f(dF)}, 준선까지 ${f(dL)}<br><b>${abs(dF-dL)<1e-9?"두 거리가 같아요.":"다르네요?"}</b></p>`; },
         r:`식으로는 y = x²/(4p)예요. p가 클수록 넓어요.`,
         scene:S=>{ const p=PP[S.pp], q=S.q, g=plane(36,-7,7,-3,5,0,-40), curve=keep(paraY(p,6.5).map(a=>[a[0],a[1]]),-7,7,-3,5), Qp=px(g,[q,q*q/(4*p)]), F=px(g,[0,p]), D=px(g,[q,-p]);
           return {B:[dot("F",...F,"acc",9),dot("Q",...Qp,"sun",10)],W:[...g.W,ln([[g.X(-7),g.Y(-p)],[g.X(7),g.Y(-p)]],"bad thick"),...curve.map(l=>ln(l.map(a=>px(g,a)),"acc thick")),ln([Qp,F],"sun thick",1),ln([Qp,D],"sun thick",1)],L:[...g.L.filter(l=>l.id!=="ay"),tag("tF",F[0]-34,F[1]+6,"F","acc",0),tag("tL",g.X(-5),g.Y(-p),"준선","bad",26),tag("tQ",Qp[0]+(q>=0?34:-34),Qp[1]+8,"Q","sun",0)],V:VIEW}; }},
        {n:"타원",k:hands,h:"실을 당기면 타원",
         b:`<p>핀 두 개(<b>초점</b>)에 실을 묶고 팽팽히 당기며 펜을 돌려요. 두 거리의 <b>합이 일정한 타원</b>이 그려져요.</p>`,
         c:S=>{ const c=EC[S.ec], b=sqrt(25-c*c), p=[A5*cos(rad(S.phi)),b*sin(rad(S.phi))], d1=hypot(p[0]+c,p[1]), d2=hypot(p[0]-c,p[1]); return ctl(picks("핀 사이 거리","ec",["0 (한 점)","6","8"],S.ec)+range("펜의 자리","phi",S.phi,0,360,5,Math.round(S.phi)+"°","0°","360°")+playBtn("spin","펜 돌리기",16))+`<p>${f(d1)} + ${f(d2)} = <b>${f(d1+d2)}</b><br>${c?"실의 길이는 늘 10이에요.":"핀이 한 점이면 원이에요."}</p>`; },
         scene:S=>{ const c=EC[S.ec], b=sqrt(25-c*c), g=plane(30,-6,6,-4,4), p=[A5*cos(rad(S.phi)),b*sin(rad(S.phi))], P=px(g,p), F1=px(g,[-c,0]), F2=px(g,[c,0]);
           return {B:[dot("F1",...F1,"acc",8),dot("F2",...F2,"acc",8),dot("P",...P,"sun",9)],W:[...g.W,ln(ell(A5,b).map(a=>px(g,a)),"acc thick"),ln([F1,P],"sun thick",1),ln([F2,P],"sun thick",1)],L:[...g.L,...(c?[tag("t1",F1[0],F1[1],"F₁","acc",26),tag("t2",F2[0],F2[1],"F₂","acc",26)]:[tag("t1",F1[0],F1[1],"F₁ = F₂","acc",26)])],V:VIEW}; }},
        {n:"쌍곡선",k:hands,h:"거리의 차가 일정해요",
         b:`<p>두 초점까지 거리의 <b>차</b>가 일정한 점들이 <b>쌍곡선</b>이에요. 두 갈래가 서로 등을 돌린 모양이에요.</p>`,
         c:S=>{ const a=3,b=4,c=5, t=S.hy/10, sg=S.br?-1:1, p=[sg*a*Math.cosh(t),b*Math.sinh(t)], d1=hypot(p[0]+c,p[1]), d2=hypot(p[0]-c,p[1]); return ctl(picks("갈래","br",["오른쪽","왼쪽"],S.br)+rg("점의 위치","hy",S,-12,12))+`<p>|${f(d1)} − ${f(d2)}| = <b>${f(abs(d1-d2))}</b><br>두 갈래 어디서든 6이에요.</p>`; },
         r:`두 신호가 닿는 시간 차로 쌍곡선 위의 위치를 알아내요.`,
         scene:S=>{ const g=plane(28,-8,8,-5,5), t=S.hy/10, sg=S.br?-1:1, p=[sg*3*Math.cosh(t),4*Math.sinh(t)], P=px(g,p), F1=px(g,[-5,0]), F2=px(g,[5,0]), brs=hyp(3,4,60,1.6).map(l=>keep(l.map(a=>px(g,a)),-300,300,-150,150));
           return {B:[dot("F1",...F1,"acc",8),dot("F2",...F2,"acc",8),dot("P",...P,"sun",9)],W:[...g.W,...brs.flat().map(l=>ln(l,"acc thick")),ln(segG(4,-3,0,-8,8,-5,5).map(a=>px(g,a)),""),ln(segG(4,3,0,-8,8,-5,5).map(a=>px(g,a)),""),ln([F1,P],"sun thick",1),ln([F2,P],"sun thick",1)],L:[...g.L,tag("t1",F1[0],F1[1],"F₁","acc",26),tag("t2",F2[0],F2[1],"F₂","acc",26)],V:VIEW}; }},
        {n:"초점 계산",k:hands,h:"c를 구하면 초점이 나와요",
         b:`<p>타원은 <b>c² = |a² − b²|</b>, 쌍곡선은 <b>c² = a² + b²</b>예요. c가 중심에서 초점까지 거리예요.</p>`,
         c:S=>{ const a=S.ha, b=S.hb, c=S.hk?sqrt(a*a+b*b):sqrt(abs(a*a-b*b)); return ctl(picks("곡선","hk",["타원","쌍곡선"],S.hk)+rg("a","ha",S,1,6)+rg("b","hb",S,1,5))+`<p>c = √(${S.hk?`${a}² + ${b}²`:`|${a}² − ${b}²|`}) = √${f(S.hk?a*a+b*b:abs(a*a-b*b))} = <b>${f(c)}</b>${!S.hk&&a===b?"<br>a와 b가 같으면 원이라 초점이 한 점이에요.":""}</p>`; },
         scene:S=>{ const a=S.ha, b=S.hb, g0=plane(28,-8,8,-5,5), c=S.hk?sqrt(a*a+b*b):sqrt(abs(a*a-b*b)), horiz=S.hk||a>=b, g={...g0,L:g0.L.filter(l=>l.id!=="ax"||!horiz||c<5.5)}, F=horiz?[[-c,0],[c,0]]:[[0,-c],[0,c]]; let W;
           if(S.hk) W=hyp(a,b,60,2.4).map(l=>keep(l.map(p=>px(g,p)),-320,320,-150,150)).flat(); else W=[ell(a,b).map(p=>px(g,p))];
           return {B:F.map((v,i)=>dot("f"+i,...px(g,v),"bad",8)),W:[...g.W,...W.map(l=>ln(l,"acc thick"))],L:[...g.L,...(c*28>=45?F.map((v,i)=>horiz?tag("tf"+i,...px(g,v),"초점","bad",26):tag("tf"+i,px(g,v)[0]+40,px(g,v)[1],"초점","bad",0)):[tag("tf0",g.X(0),g.Y(0),"초점","bad",horiz?26:-26)])],V:VIEW}; }},
        {n:"반사",k:hands,h:"접시와 전조등",
         b:`<p>포물선 거울은 나란히 온 빛을 <b>초점</b> 한 점에 모아요. 거꾸로 초점의 빛은 나란히 나가요.</p>`,
         c:S=>{ const off=S.sh/2; return ctl(picks("쓰임새","mode",["접시 안테나","손전등"],S.mode)+rg("받는 곳(전구)을 옮기기","sh",S,-2,2))+`<p>${off?`초점에서 ${f(abs(off))}칸 벗어나서 ${S.mode?"빛이 퍼져 나가요.":"빛이 한 점에 모이지 못해요."}`:`${S.mode?"초점에서 나온 빛이 <b>나란히</b> 나가요.":"나란한 전파가 <b>한 점</b>으로 모여요."}`}</p>`; },
         r:`위성 접시와 자동차 전조등이 이 원리를 써요.`,
         scene:S=>{ const k=30, pf=1.5, vx=-150, X=a=>vx+a*k, Y=a=>a*k, src=pf+S.sh/2, ys=[-3,-1.5,0,1.5,3], W=[], R=[];
           const curve=paraX(pf,3.4).map(a=>[X(a[0]),Y(a[1])]);
           for(const y of ys){ const hx=y*y/(4*pf), H=[X(hx),Y(y)], n=[-4*pf,2*y], nl=hypot(...n), nn=[n[0]/nl,n[1]/nl]; let din, from, to;
             if(S.mode===0){ din=[-1,0]; from=[X(6.2),Y(y)]; } else { const sx=src-hx, sy=-y, sl=hypot(sx,sy)||1; din=[-sx/sl*-1,-sy/sl*-1]; din=[hx-src,y]; const dl=hypot(...din)||1; din=[din[0]/dl,din[1]/dl]; from=[X(src),0]; }
             const dot2=din[0]*nn[0]+din[1]*nn[1], rf=[din[0]-2*dot2*nn[0],din[1]-2*dot2*nn[1]];
             if(S.mode===0){ const len=hypot(pf-hx,y)*k*1.0; W.push({p:[[...from,0].slice(0,2).concat(2),[...H,2]].map(([u,v])=>xy(u,v)),tone:"sun",flow:{n:2,dur:1.8,tone:"sun"}},{p:[[...H,2],[H[0]+rf[0]*len,H[1]+rf[1]*len,2]].map(([u,v])=>xy(u,v)),tone:"sun",flow:{n:2,dur:1.6,tone:"sun"}}); }
             else { W.push({p:[[...from,2],[...H,2]].map(([u,v])=>xy(u,v)),tone:"sun",flow:{n:2,dur:1.8,tone:"sun",rev:0}},{p:[[...H,2],[H[0]+rf[0]*190,H[1]+rf[1]*190,2]].map(([u,v])=>xy(u,v)),tone:"sun",flow:{n:2,dur:1.6,tone:"sun"}}); } }
           return {B:[art("geom4Dish","dish",X(0),0,{kp:pf*k,hh:3.4*k}),dot("src",X(src),0,"bad",8)],W:[ln([[X(0)-40,0],[X(7)+10,0]],"mute"),...W],L:[tag("tF",X(src),0,S.sh?"전구":"초점","bad",-30),tag("tD",X(0)+30,128,"포물선 거울","mute",0)],V:[xy(-250,-140),xy(320,150)]}; }},
        {n:"식 읽기",k:hands,h:"식을 보고 곡선 알아보기",
         b:`<p>x²와 y²가 둘 다 있고 더하면 <b>타원·원</b>, 빼면 <b>쌍곡선</b>이에요. 하나만 제곱이면 <b>포물선</b>이에요.</p>`,
         c:S=>ctl(picks("식 고르기","eq",EQ.map(e=>e[0]),S.eq))+`<p>${["y만 있고 x는 제곱이에요. <b>포물선</b>이에요.","더하기이고 분모가 달라요. <b>타원</b>이에요.","빼기라서 <b>쌍곡선</b>이에요.","x²과 y²의 크기가 같고 더해요. 반지름 4인 <b>원</b>이에요.","x는 그대로, y만 제곱이에요. 오른쪽으로 열린 <b>포물선</b>이에요."][S.eq]}</p>`,
         scene:S=>{ const g=plane(28,-8,8,-5,5), e=S.eq; let ls;
           if(e===0) ls=keep(paraY(1,6),-8,8,-5,5); else if(e===1) ls=[ell(5,3)]; else if(e===2) ls=hyp(3,4,60,2.4); else if(e===3) ls=[arc(0,0,4)]; else ls=keep(paraX(2,6),-8,8,-5,5);
           ls=ls.flatMap(l=>keep(l,-8,8,-5,5)).map(l=>l.map(a=>px(g,a)));
           return {B:[],W:[...g.W,...ls.map(l=>ln(l,"acc thick"))],L:[...g.L,tag("tn",g.X(-5.5),g.Y(4.2),EQ[e][1],"sun",0)],V:VIEW}; }}
      ]};
  })();
  /* ───────── POLAR ───────── */
  const POLAR_=(()=>{
    const PLANES=[["가","3",50],["나","5",140],["다","2",215]].map(([n,r,a])=>({n,r:+r,a}));
    const CURVES=[["r = 4","원",t=>4],["r = 4cos3θ","세 잎 꽃",t=>4*cos(3*t)],["r = 4cos2θ","네 잎 꽃",t=>4*cos(2*t)],["r = 0.4θ","나선",t=>.4*t],["r = 2 + 2cosθ","하트 모양",t=>2+2*cos(t)]];
    const pol=(g,r,t)=>[g.X(r*cos(t)),g.Y(r*sin(t))];
    const polarGrid=(k,R,ox=0,oy=0)=>{ const g=plane(k,-R,R,-R,R,ox,oy), W=[]; for(let r=1;r<=R;r++) W.push(ln(arc(ox,oy,r*k,0,2*PI,72),"mute")); for(let a=0;a<360;a+=45) W.push(ln([[ox,oy],[ox+R*k*cos(rad(a)),oy+R*k*sin(rad(a))]],"mute")); return {...g,W:[...W,...g.W.slice(-2)]}; };
    const gridP=(k,R,ox=0,oy=0)=>{ const X=a=>ox+a*k, Y=b=>oy+b*k, W=[]; for(let r=1;r<=R;r++) W.push(ln(arc(ox,oy,r*k,0,2*PI,72),"mute")); for(let a=0;a<360;a+=45) W.push(ln([[ox,oy],[ox+R*k*cos(rad(a)),oy+R*k*sin(rad(a))]],a%90?"mute":"solid")); return {W,X,Y}; };
    const NAV=[[3,0],[4,0]];
    const trail=S=>S.path.map(p=>p.slice());
    const pos=S=>S.path.at(-1);
    const hudS={0:S=>{ const p=PLANES[S.pl]; return [["거리 r",p.r+"칸",0],["방향 θ",p.a+"°",1]]; },
      1:S=>[["거리 r",f(S.r),0],["방향 θ",S.th+"°",1]],
      2:S=>S.to?[["r",f(hypot(S.x,S.y)),1],["θ",f(deg(atan2(S.y,S.x)<0?atan2(S.y,S.x)+2*PI:atan2(S.y,S.x)))+"°",1]]:[["x",f(S.r*cos(rad(S.th))),1],["y",f(S.r*sin(rad(S.th))),1]],
      3:S=>[["식",CURVES[S.cv][0],0],["모양",CURVES[S.cv][1],1]],
      4:S=>{ const e=3*sin(rad(S.b1))+4*sin(rad(S.b2)), n=3*cos(rad(S.b1))+4*cos(rad(S.b2)); return [["동쪽으로",f(e),0],["북쪽으로",f(n),0],["집까지",f(hypot(e,n))+"칸",1]]; },
      5:S=>[["부채꼴 넓이",f(.5*S.rr*S.rr*rad(S.ang)),1],["원 전체",f(PI*S.rr*S.rr),0]],
      6:S=>{ const [x,y]=pos(S); return [["위치",`(${f(x)}, ${f(y)})`,0],["출발점에서",f(hypot(x,y))+"칸",1],["방향",f(((deg(atan2(y,x))%360)+360)%360,0)+"°",1]]; }};
    return {id:"polar",title:"각도와 거리로 위치 말하기",sub:"가로세로 대신 ‘얼마나 멀리, 어느 쪽’으로 위치를 말해 봐요.",legend:SIM,key:"극좌표 레이더 반지름 각도 직교좌표 장미 곡선 나선 방위각 부채꼴 넓이 로봇",
      init:()=>({step:0,pl:0,r:3,th:40,to:0,x:3,y:2,cv:1,sw:360,b1:60,b2:150,rr:3,ang:90,path:[[0,0]],head:0,msg:""}),
      enter:S=>{ S.path=[[0,0]]; S.head=0; S.msg=""; },
      acts:{fwd:S=>{ const [x,y]=pos(S), n=[x+cos(rad(S.head)),y+sin(rad(S.head))]; if(abs(n[0])>6.5||abs(n[1])>4.2){ S.msg="벽이에요. 방향을 돌려 봐요."; return; } S.msg=""; S.path.push(n); }, left:S=>{ S.head=(S.head+30)%360; S.msg=""; }, right:S=>{ S.head=(S.head+330)%360; S.msg=""; }, clr:S=>{ S.path=[[0,0]]; S.head=0; S.msg=""; }},
      goals:[["레이더가 위치를 말하는 법",0],["반지름과 각으로 점 놓기",1],["두 좌표를 오가기",2],["꽃과 나선 그리기",3],["방위와 거리로 길 안내",4],["부채꼴로 비추는 넓이",5],["로봇의 위치 따라가기",6]],
      hud:S=>hudS[S.step](S),
      steps:[
        {n:"레이더",k:hands,h:"거리와 방향으로 말해요",legend:EX,
         b:`<p>레이더 화면은 가운데에서 얼마나 멀리(<b>r</b>), 어느 방향(<b>θ</b>)인지로 말해요. 이 짝이 <b>극좌표</b>예요.</p>`,
         c:S=>{ const p=PLANES[S.pl]; return ctl(picks("점 하나 고르기","pl",PLANES.map(p=>p.n),S.pl))+`<p>점 ${p.n}는 ${p.r}칸, 오른쪽에서 반시계로 ${p.a}°예요.<br><b>(${p.r}, ${p.a}°)</b>라고 써요.</p>`; },
         r:`관제 레이더도 거리와 방향으로 비행기를 찾아요.`,
         scene:S=>{ const R=140, p=PLANES[S.pl], bl=PLANES.map((q,i)=>[q.r/5,q.a,i===S.pl?"#ff6b57":"#ffd24d"]), t=rad(p.a), P=[R*p.r/5*cos(t),R*p.r/5*sin(t)];
           return {B:[art("geom4Radar","rad",0,0,{rr:R,sw:p.a,bl,rings:5})],W:[ln([[0,0],P],"sun thick",1),ln(arc(0,0,38,0,t,30),"acc thick",1)],L:[tag("t0",R+44,0,"0°"),tag("t90",0,R+34,"90°"),tag("t180",-R-48,0,"180°"),tag("t270",0,-R-34,"270°"),tag("tp",P[0],P[1],`${p.n} (${p.r}, ${p.a}°)`,"sun",P[1]>=0?-30:30)],V:VIEW}; }},
        {n:"점 놓기",k:hands,h:"반지름과 각으로 점 놓기",
         b:`<p>각은 <b>오른쪽에서 반시계</b> 방향으로 재요. 거리는 0 이상이에요. 슬라이더로 점을 놓아 봐요.</p>`,
         c:S=>ctl(rg("거리 r","r",S,0,5,.5)+rg("각 θ (도)","th",S,0,350,10))+`<p>(r, θ) = (${f(S.r)}, ${S.th}°)<br>θ에 360°를 더한 ${S.th+360}°도 같은 점이에요.</p>`,
         scene:S=>{ const k=36, g=gridP(k,5), t=rad(S.th), P=[S.r*k*cos(t),S.r*k*sin(t)];
           return {B:[dot("p",...P,"sun",10)],W:[...g.W,ln([[0,0],P],"sun thick",1),ln(arc(0,0,30,0,t,36),"acc thick",1)],L:[tag("tp",P[0],P[1],`(${f(S.r)}, ${S.th}°)`,"sun",P[1]>=0?-30:30),...(S.th<50||S.th>310?[]:[tag("t0",5*k+46,0,"0°")]),...(abs(S.th-90)<50?[]:[tag("t90",0,5*k+34,"90°")])],V:VIEW}; }},
        {n:"좌표 바꾸기",k:hands,h:"극좌표와 직교 좌표",
         b:`<p>극 → 직교: <b>x = r cos θ, y = r sin θ</b><br>직교 → 극: <b>r = √(x² + y²)</b>, tan θ = y/x</p>`,
         c:S=>{ const ctls=picks("바꾸는 방향","to",["극 → 직교","직교 → 극"],S.to); if(!S.to){ const x=S.r*cos(rad(S.th)), y=S.r*sin(rad(S.th)); return ctl(ctls+rg("거리 r","r",S,0,5,.5)+rg("각 θ (도)","th",S,0,350,10))+`<p>x = ${f(S.r)}×cos ${S.th}° = <b>${f(x)}</b><br>y = ${f(S.r)}×sin ${S.th}° = <b>${f(y)}</b></p>`; } const r=hypot(S.x,S.y), th=((deg(atan2(S.y,S.x))%360)+360)%360; return ctl(ctls+rg("x","x",S,-5,5)+rg("y","y",S,-4,4))+`<p>r = √(${f(S.x)}² + ${f(S.y)}²) = <b>${f(r)}</b><br>θ ${r?`= <b>${f(th,1)}°</b>`:"는 정해지지 않아요"}</p>`; },
         scene:S=>{ const k=36, g=gridP(k,5), x=S.to?S.x:S.r*cos(rad(S.th)), y=S.to?S.y:S.r*sin(rad(S.th)), P=[x*k,y*k], r=hypot(x,y), th=atan2(y,x);
           return {B:[dot("p",...P,"sun",10)],W:[...g.W,ln([[0,0],[P[0],0]],"acc thick"),ln([[P[0],0],P],"acc thick"),ln([[0,0],P],"sun thick",1)],L:[tag("tp",P[0],P[1],`(${f(x)}, ${f(y)})`,"sun",P[1]>=0?-30:30),tag("tr",...mid([0,0],P),`r ${f(r)}`,"sun",P[1]>=0?30:-30)].filter(l=>l.id!=="tr"||r>1.2),V:VIEW}; }},
        {n:"꽃과 나선",k:hands,h:"식을 고르면 무늬가 그려져요",
         b:`<p>r이 각 θ에 따라 변하게 하면 무늬가 그려져요. 식을 고르고 펜이 도는 모습을 따라가 봐요.</p>`,
         c:S=>ctl(picks("식 고르기","cv",CURVES.map(c=>c[0]),S.cv)+rg("그린 각도 (도)","sw",S,0,720,10))+`<p>${["r이 늘 4라서 <b>원</b>이에요.","cos 3θ는 홀수라 <b>세 잎</b>이에요.","cos 2θ는 짝수라 잎이 두 배, <b>네 잎</b>이에요.","각이 커질수록 r도 커져서 <b>나선</b>이에요.","2 + 2cos θ는 <b>하트 모양</b>이에요."][S.cv]}</p>`,
         scene:S=>{ const k=28, g=gridP(k,5), fn=CURVES[S.cv][2], n=Math.max(2,Math.round(S.sw/4)), P=seq(n+1,i=>{ const t=rad(S.sw*i/n), r=fn(t); return [r*k*cos(t),r*k*sin(t)]; }), c=P.at(-1), pts=keep(P,-5.2*k,5.2*k,-5.2*k,5.2*k);
           return {B:[dot("p",...c,"sun",8)],W:[...g.W,...pts.map(l=>ln(l,"acc thick"))],L:[tag("tn",5*k+60,150,CURVES[S.cv][1],"sun",0)],V:VIEW}; }},
        {n:"길 안내",k:hands,h:"방향과 거리를 이어 붙여요",
         b:`<p>표지판은 ‘북쪽에서 시계 방향 60°로 3칸’처럼 말해요. 두 구간을 이어 걸어 집까지의 거리를 구해요.</p>`,
         c:S=>{ const e=3*sin(rad(S.b1))+4*sin(rad(S.b2)), n=3*cos(rad(S.b1))+4*cos(rad(S.b2)); return ctl(rg("첫 구간 방향 (3칸)","b1",S,0,350,10,"°")+rg("둘째 구간 방향 (4칸)","b2",S,0,350,10,"°"))+`<p>동쪽 ${f(e)}, 북쪽 ${f(n)}<br>집까지 <b>${f(hypot(e,n))}칸</b> (−는 서쪽·남쪽)</p>`; },
         scene:S=>{ const k=27, g=gridP(k,5), a=[k*3*sin(rad(S.b1)),k*3*cos(rad(S.b1))], b=[a[0]+k*4*sin(rad(S.b2)),a[1]+k*4*cos(rad(S.b2))];
           return {B:[dot("h",0,0,"acc",9),dot("p",...b,"sun",9)],W:[...g.W,ln([[0,0],a],"acc thick",1),ln([a,b],"sun thick",1),ln([[0,0],b],"")],L:[tag("tN",0,5*k+34,"북"),tag("tE",5*k+36,0,"동"),tag("th",0,0,"집","acc",-28),...(hypot(b[0],b[1])>75?[tag("tp",b[0],b[1],"지금 여기","sun",b[1]>=0?-30:30)]:[])],V:VIEW}; }},
        {n:"비추는 면",k:hands,h:"부채꼴로 비추는 넓이",
         b:`<p>등대 불빛이 반지름 r, 각 θ로 퍼지면 넓이는 <b>½ r² θ</b>예요. θ는 라디안으로 넣어요.</p>`,
         c:S=>ctl(rg("빛이 닿는 거리 r","rr",S,1,4)+rg("퍼지는 각 (도)","ang",S,15,360,15))+`<p>θ = ${S.ang}° = ${f(rad(S.ang),2)} 라디안<br>½ × ${S.rr}² × ${f(rad(S.ang))} = <b>${f(.5*S.rr*S.rr*rad(S.ang))}</b> (원 전체의 ${f(S.ang/360*100,0)}%)</p>`,
         scene:S=>{ const k=36, g=gridP(k,4), r=S.rr*k, t=rad(S.ang), rays=seq(Math.max(2,Math.round(S.ang/10))+1,i=>{ const a=t*i/Math.max(2,Math.round(S.ang/10)); return ln([[0,0],[r*cos(a),r*sin(a)]],"sun"); });
           return {B:[],W:[...g.W,...rays,ln([[0,0],[r,0],...arc(0,0,r,0,t,48).slice(1),[0,0]],"acc thick",1)],L:[tag("tn",-3.4*k,3.4*k,`넓이 ${f(.5*S.rr*S.rr*t)}`,"sun",0),tag("tr",r/2+20,0,`r ${S.rr}`,"mute",24),tag("ta",0,4*k+34,`${S.ang}°`,"acc",0)],V:VIEW}; }},
        {n:"로봇 길찾기",k:hands,h:"한 칸씩 위치 따라가기",legend:EX,
         b:`<p>로봇이 ‘앞으로 1칸’, ‘왼쪽 30° 돌기’ 명령을 받아요. (x, y)와 출발점에서 본 (r, θ)를 지켜봐요.</p>`,
         c:S=>{ const [x,y]=pos(S); return ctl(act("fwd","앞으로 1칸")+act("left","왼쪽 30° 돌기",1)+act("right","오른쪽 30° 돌기",1)+act("clr","처음으로",1))+`<p>${S.msg||`바라보는 방향 ${S.head}°<br>(${f(x)}, ${f(y)}) = <b>(${f(hypot(x,y))}, ${f(((deg(atan2(y,x))%360)+360)%360,0)}°)</b>`}</p>`; },
         scene:S=>{ const k=36, g=plane(k,-6,6,-4,4), tr=trail(S).map(([x,y])=>[x*k,y*k]), c=tr.at(-1), [x,y]=pos(S);
           return {B:[art("geom4Bot","bot",c[0],c[1],{dirA:S.head}),dot("o",0,0,"acc",6)],W:[...g.W,...(tr.length>1?[ln(tr,"sun thick")]:[])],L:[...g.L,tag("t0",0,0,"출발","acc",-30)],V:VIEW}; }}
      ]};
  })();

  /* ───────── COMPLEX ───────── */
  const COMPLEX_=(()=>{
    const Z1=[2,1], ROOT_N=[2,3,4,5,6,8];
    const cm=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], argd=z=>((deg(atan2(z[1],z[0]))%360)+360)%360, show=(z)=>`${f(z[0])} ${z[1]<0?"−":"+"} ${f(abs(z[1]))}i`;
    const place=(base,cands,avoid)=>{ let best=null,bd=-1; for(const [a,b] of cands){ const q=[base[0]+a,base[1]+b]; if(abs(q[0])>270||abs(q[1])>150) continue; const d=Math.min(...avoid.map(p=>hypot(q[0]-p[0],q[1]-p[1]))); if(d>bd){ bd=d; best=q; } } return best||[base[0]+cands[0][0],base[1]+cands[0][1]]; };
    const SIDE=[[64,0],[-64,0],[0,36],[0,-36],[60,36],[-60,36],[60,-36],[-60,-36]];
    const cplane=(k,x0,x1,y0,y1,ox=0,oy=0)=>{ const g=plane(k,x0,x1,y0,y1,ox,oy); return {...g,L:[tag("ax",g.X(x1)+64,g.Y(0)+0,"실수","mute"),tag("ay",g.X(0),g.Y(y1)+30,"허수","mute")]}; };
    const TRI=[[1,.5],[3,.5],[2,2]], SC=[.5,1,1.5];
    const hudS={0:S=>[["x",f(S.x),0],["x²",f(S.x*S.x),1],["−1에 닿을까요?","못 닿아요",1]],
      1:S=>[["z",`${f(S.a)} ${S.b<0?"−":"+"} ${f(abs(S.b))}i`,0],["크기 |z|",f(hypot(S.a,S.b)),1],["방향",f(argd([S.a,S.b]),0)+"°",1]],
      2:S=>{ const w=[S.c,S.d], p=cm(Z1,w); return [["곱 z·w",show(p),1],["크기",f(hypot(...p)),0],["방향",f(argd(p),0)+"°",0]]; },
      3:S=>[["z",`${f(cos(rad(S.u)))} ${S.u>180?"−":"+"} ${f(abs(sin(rad(S.u))))}i`,0],["크기","1",1]],
      4:S=>[["돌린 각",S.v+"°",0],["늘린 배율","×"+SC[S.sc],1]],
      5:S=>S.rt?[["제곱근 개수",ROOT_N[S.n]+"개",1],["간격",f(360/ROOT_N[S.n],0)+"°",1]]:[["z의 거듭제곱",`z^${S.p}`,0],["크기",f(1.2**S.p),1],["방향",f(30*S.p%360,0)+"°",1]],
      6:S=>[["돌린 각",S.w+"°",0],["새 점",`(${f(3*cos(rad(S.w))-1*sin(rad(S.w)))}, ${f(3*sin(rad(S.w))+1*cos(rad(S.w)))})`,1]]};
    return {id:"complex",title:"복소수 평면",sub:"제곱해서 −1이 되는 수를 평면 위의 점으로 놓고 돌려 봐요.",legend:SIM,key:"복소수 허수 i 복소평면 크기 편각 곱셈 회전 단위원 거듭제곱 제곱근 회전 행렬",
      init:()=>({step:0,x:1,a:3,b:2,c:1,d:1,u:60,v:45,sc:1,n:1,p:3,rt:0,w:60}),
      goals:[["제곱해서 −1이 되는 수",0],["복소수를 점으로 놓기",1],["곱하면 돌리고 늘리기",2],["단위 원 위의 수",3],["돌려서 닮은 모양",4],["거듭제곱과 제곱근",5],["회전 행렬과 같은 일",6]],
      hud:S=>hudS[S.step](S),
      steps:[
        {n:"새로운 수",k:hands,h:"제곱해서 −1인 수",
         b:`<p>실수는 제곱하면 0 이상이라 x² = −1에는 답이 없어요. 그래서 <b>i² = −1</b>인 새 수 <b>i</b>를 약속해요.</p>`,
         c:S=>ctl(rg("실수 x","x",S,-3,3,.5))+`<p>x² = ${f(S.x*S.x)} ${S.x*S.x>0?"(양수)":"(0)"}<br>어떤 실수든 −1에는 닿지 못해요.</p>`,
         r:`전기 회로와 신호 계산에서 복소수를 자주 써요.`,
         scene:S=>{ const kx=40, ky=16, X=a=>a*kx, Y=a=>a*ky-30, g=seq(7,i=>ln([[X(i-3),Y(0)-10],[X(i-3),Y(9)]],"mute")), c=seq(61,i=>{ const x=-3+6*i/60; return [X(x),Y(x*x)]; }), P=[X(S.x),Y(S.x*S.x)];
           return {B:[dot("p",...P,"sun",9)],W:[...g,ln([[X(-3.4),Y(0)],[X(3.4),Y(0)]],"solid"),ln([[X(0),Y(-1.5)],[X(0),Y(9.5)]],"solid"),ln(c,"acc thick"),ln([[X(-3.4),Y(-1)],[X(3.4),Y(-1)]],"bad thick"),ln([[P[0],Y(0)],P],"")],L:[tag("tn",X(2.1),Y(-1),"y = −1은 닿지 못해요","bad",30),tag("tp",P[0],P[1],`x² = ${f(S.x*S.x)}`,"sun",-30)],V:VIEW}; }},
        {n:"점으로 놓기",k:hands,h:"a + bi는 평면 위의 점",
         b:`<p>a + bi를 점 (a, b)로 놓아요. 가로는 <b>실수축</b>, 세로는 <b>허수축</b>이고, 원점까지 거리가 <b>크기</b>예요.</p>`,
         c:S=>ctl(rg("실수부 a","a",S,-5,5)+rg("허수부 b","b",S,-4,4))+`<p>z = ${f(S.a)} ${S.b<0?"−":"+"} ${f(abs(S.b))}i, 크기 √(${f(S.a)}² + ${f(S.b)}²) = <b>${f(hypot(S.a,S.b))}</b><br>켤레 ${f(S.a)} ${S.b<0?"+":"−"} ${f(abs(S.b))}i는 가로축 거울이에요.</p>`,
         scene:S=>{ const g=cplane(40,-6,6,-4,4), P=[g.X(S.a),g.Y(S.b)], Q=[g.X(S.a),g.Y(-S.b)];
           return {B:[dot("z",...P,"sun",10),...(S.b?[dot("zc",...Q,"mute",8)]:[])],W:[...g.W,ln([[g.X(0),g.Y(0)],P],"sun thick",1),ln([P,Q],""),ln([[g.X(0),g.Y(0)],[g.X(S.a),g.Y(0)]],"acc thick")],L:[...g.L,tag("tz",P[0],P[1],"z","sun",S.b>=0?-28:28),...(S.b?[tag("tc",Q[0],Q[1],"켤레","mute",S.b>0?28:-28)]:[])],V:VIEW}; }},
        {n:"곱하기",k:hands,h:"곱하면 돌리고 늘려요",
         b:`<p>곱하면 <b>크기는 곱하고 각은 더해요</b>. 파란 점 z = 2 + i에 노란 점 w를 곱해 봐요.</p>`,
         c:S=>{ const w=[S.c,S.d], p=cm(Z1,w); return ctl(rg("w의 실수부","c",S,-2,2)+rg("w의 허수부","d",S,-2,2))+`<p>(2 + i)(${show(w)}) = <b>${show(p)}</b><br>크기 ${f(hypot(...Z1))} × ${f(hypot(...w))} = ${f(hypot(...p))}, 각 ${f(argd(Z1),0)}° + ${f(argd(w),0)}° → ${f(argd(p),0)}°</p>`; },
         r:`i는 크기 1, 각 90°라서 곱하면 90° 돌아요.`,
         scene:S=>{ const k=26, g=cplane(k,-7,7,-6,6), w=[S.c,S.d], p=cm(Z1,w), A=[g.X(Z1[0]),g.Y(Z1[1])], Bw=[g.X(w[0]),g.Y(w[1])], Cp=[g.X(p[0]),g.Y(p[1])], zero=!w[0]&&!w[1];
           return {B:[dot("z",...A,"acc",8),...(zero?[]:[dot("w",...Bw,"sun",8)]),dot("p",...Cp,"bad",9)],W:[...g.W,ln([[g.X(0),g.Y(0)],A],"acc thick",1),ln([[g.X(0),g.Y(0)],Bw],"sun thick",1),ln([[g.X(0),g.Y(0)],Cp],"bad thick",1)],L:[...g.L,...(()=>{ const out=[]; for(const [id,P,t,tone] of [["tz",A,"z","acc"],...(zero?[]:[["tw",Bw,"w","sun"]]),["tp",Cp,"z·w","bad"]]){ const u=P[0]+(P[0]>=0?32:-32), v=P[1]+12, o=out.find(e=>abs(e.u-u)<90&&abs(e.v-v)<36); if(o) o.t+=" · "+t; else out.push({id,u,v,t,tone}); } return out.map(e=>tag(e.id,e.u,e.v,e.t,e.tone,0)); })()],V:VIEW}; }},
        {n:"단위 원",k:hands,h:"크기가 1인 수는 원 위",
         b:`<p>크기가 1인 복소수는 반지름 1인 <b>단위 원</b> 위에 있어요. 각이 θ인 점은 <b>cos θ + i sin θ</b>예요.</p>`,
         c:S=>ctl(rg("각 θ (도)","u",S,0,360,15))+`<p>z = cos ${S.u}° + i sin ${S.u}° = <b>${f(cos(rad(S.u)))} ${S.u>180?"−":"+"} ${f(abs(sin(rad(S.u))))}i</b><br>cos²θ + sin²θ = ${f(cos(rad(S.u))**2+sin(rad(S.u))**2)}</p>`,
         r:`i를 두 번 곱하면 180° 돌아서 −1이 돼요.`,
         scene:S=>{ const k=110, g=cplane(k,-1,1,-1,1), t=rad(S.u), P=[k*cos(t),k*sin(t)];
           return {B:[dot("z",...P,"sun",10)],W:[...g.W,ln(arc(0,0,k),"acc thick"),ln([[0,0],P],"sun thick",1),ln([[0,0],[P[0],0]],"acc"),ln([[P[0],0],P],"acc")],L:[tag("t1",k+32,0,"1"),tag("ti",0,k+32,"i"),tag("tm",-k-38,0,"−1"),tag("tj",0,-k-32,"−i")],V:VIEW}; }},
        {n:"닮은 모양",k:hands,h:"같은 수를 곱하면 닮은 꼴",
         b:`<p>세 꼭짓점에 같은 수를 곱하면 돌아가고 크기만 바뀌어요. 모양은 그대로인 <b>닮음</b>이에요.</p>`,
         c:S=>ctl(rg("돌리는 각 (도)","v",S,0,360,15)+picks("늘리는 배율","sc",SC.map(s=>"×"+s),S.sc))+`<p>곱하는 수는 크기 ${SC[S.sc]}, 각 ${S.v}°예요. 변의 길이는 ${SC[S.sc]}배, 각은 그대로예요.</p>`,
         scene:S=>{ const k=28, g=cplane(k,-6,6,-4,4), w=[SC[S.sc]*cos(rad(S.v)),SC[S.sc]*sin(rad(S.v))], T0=TRI.map(z=>[g.X(z[0]),g.Y(z[1])]), T1=TRI.map(z=>cm(z,w)).map(z=>[g.X(z[0]),g.Y(z[1])]);
           return {B:[...T1.map((p,i)=>dot("n"+i,...p,"bad",6))],W:[...g.W,ln([...T0,T0[0]],"acc thick"),ln([...T1,T1[0]],"bad thick",1)],L:[...g.L,tag("to",...T0[0],"처음","acc",28),...(()=>{ const c=place(T1[2],SIDE,[[g.X(0),g.Y(4)+30],[g.X(6)+64,g.Y(0)],T0[0],T0[1],T0[2]]); return [tag("tn",c[0],c[1],"곱한 뒤","bad",0)]; })()],V:VIEW}; }},
        {n:"거듭제곱",k:hands,h:"거듭제곱과 제곱근",
         b:`<p>z를 거듭 곱하면 같은 각씩 돌아요. 거꾸로 <b>n제곱해서 1이 되는 수</b>는 원 위에 n개가 고르게 놓여요.</p>`,
         c:S=>{ const ctls=picks("보는 것","rt",["거듭제곱 z, z², …","1의 n제곱근"],S.rt); if(S.rt) return ctl(ctls+picks("몇 제곱근일까요","n",ROOT_N.map(String),S.n))+`<p>${ROOT_N[S.n]}제곱해서 1이 되는 수는 <b>${ROOT_N[S.n]}개</b>예요. 각이 ${f(360/ROOT_N[S.n],0)}°씩 벌어져 정다각형을 이뤄요.</p>`; return ctl(ctls+rg("거듭제곱 횟수 n","p",S,1,6))+`<p>z = 1.2(cos 30° + i sin 30°)<br>z^${S.p}은 크기 ${f(1.2**S.p)}, 각 ${f(30*S.p%360,0)}°예요.</p>`; },
         scene:S=>{ if(S.rt){ const k=100, g=cplane(k,-1,1,-1,1), n=ROOT_N[S.n], P=seq(n,i=>[k*cos(2*PI*i/n),k*sin(2*PI*i/n)]);
             return {B:P.map((p,i)=>dot("r"+i,...p,i?"sun":"bad",8)),W:[...g.W,ln(arc(0,0,k),"mute"),ln([...P,P[0]],"acc thick",1)],L:[...g.L,tag("tn",0,0,`${n}개`,"sun",0)],V:VIEW}; }
           const k=28, g=cplane(k,-6,6,-4,4), N=S.p, P=seq(N,i=>{ const m=1.2**(i+1), t=rad(30*(i+1)); return [g.X(m*cos(t)),g.Y(m*sin(t))]; });
           return {B:P.map((p,i)=>dot("q"+i,...p,i===N-1?"bad":"sun",i===N-1?9:6)),W:[...g.W,ln([[g.X(0),g.Y(0)],...P],"acc thick",1)],L:[...g.L,tag("tn",...P.at(-1),`z^${N}`,"bad",P.at(-1)[1]>=0?-28:28)],V:VIEW}; }},
        {n:"회전 행렬",k:hands,h:"곱셈은 돌리기와 같아요",
         b:`<p>점을 θ만큼 돌리면 x′ = x cos θ − y sin θ, y′ = x sin θ + y cos θ예요. cos θ + i sin θ를 곱한 것과 같아요.</p>`,
         c:S=>{ const c=cos(rad(S.w)), s=sin(rad(S.w)); return ctl(rg("돌리는 각 (도)","w",S,0,360,15))+`<p>점 (3, 1) → (<b>${f(3*c-s)}</b>, <b>${f(3*s+c)}</b>)<br>복소수로는 (3 + i)(${f(c)} ${s<0?"−":"+"} ${f(abs(s))}i)</p>`; },
         r:`이 식을 표로 적은 것이 회전 행렬이에요. 행렬은 linalg 앱에 이어요.`,
         scene:S=>{ const k=36, g=cplane(k,-5,5,-4,4), c=cos(rad(S.w)), s=sin(rad(S.w)), P0=[g.X(3),g.Y(1)], P1=[g.X(3*c-s),g.Y(3*s+c)], r=hypot(3,1)*k;
           return {B:[dot("a",...P0,"acc",9),dot("b",...P1,"bad",10)],W:[...g.W,ln(arc(0,0,r,0,2*PI,72),"mute"),ln([[0,0],P0],"acc thick",1),ln([[0,0],P1],"bad thick",1)],L:[...g.L,tag("ta",...P0,S.w%360===0?"(3, 1) 그대로":"(3, 1)","acc",-26),...(S.w%360===0?[]:[tag("tb",...place(P1,SIDE,[[g.X(5)+64,g.Y(0)],[g.X(0),g.Y(4)+30],P0,[P0[0],P0[1]-26]]),"돌린 뒤","bad",0)])],V:VIEW}; }}
      ]};
  })();

  return [COORD_,LINES_,CONICS_,POLAR_,COMPLEX_];
})();
