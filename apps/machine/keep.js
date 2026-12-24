/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
// 단계에 들어올 때 저절로 도는 건 4.5초 뒤 멈추고, 단추로 돌리면 계속 돌아요
const autoOn=S=>{ S.until=cur.steps[S.step].auto?performance.now()+4500:0; };
const autoOver=S=>{ const d=S.until?performance.now()-S.until:-1; if(d>0) S.until=0; return d>0&&d<1000; };
const DEG=Math.PI/180, TAU=2*Math.PI, mod=(a,n)=>((a%n)+n)%n, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d=0)=>v.toLocaleString("ko-KR",{minimumFractionDigits:d,maximumFractionDigits:d});
const SP=`<div style="height:8px"></div>`;
// 크랭크가 d도 돌았을 때 피스톤 핀까지의 거리 (r: 크랭크 반지름, L: 커넥팅 로드 길이)
const slide=(d,r,L)=>r*Math.cos(d*DEG)+Math.sqrt(L*L-(r*Math.sin(d*DEG))**2);
// 앞을 보는 원판(중심 x,z), 옆을 보는 원판(중심 y,z)
const disc=(id,x,z,R,y,d,o={})=>({id,x:x-R,y,z:z-R,w:2*R,d,h:2*R,...WHEEL,...o});
const wheelX=(id,y,z,R,x,w,o={})=>({id,x,y:y-R,z:z-R,w,d:2*R,h:2*R,axis:"x",p:circleP(),...o});

/* 엔진 한 기통의 모형: 압축비 10. 각도 0~720은 흡입, 압축, 폭발, 배기 순서 */
const CR=45, CL=130, GAP=10, STROKES=["흡입","압축","폭발","배기"];
const volume=c=>(CR+CL+GAP-slide(c,CR,CL))/GAP;                     // 가장 좁을 때 1, 가장 넓을 때 10
const pressure=c=>{ const v=volume(c); return c<180||c>=540?1:c<360?(10/v)**1.3:3.5*10**1.3*v**-1.3; };   // 기압
const torque=c=>{ c=mod(c,720); return (pressure(c)-1)*(slide(c-.5,CR,CL)-slide(c+.5,CR,CL)); };
const lift=(c,from)=>{ const t=mod(c,720)-from; return t>0&&t<180?22*Math.sin(t*DEG)**2:0; };

/* 세워 둔 칠판과 그 위의 곡선 */
const board=(x,y,z,w,h,id="board")=>({id,x,y,z,w,d:8,h});
const plot=(b,f,n,tone,lo,hi)=>({over:1,tone,p:Array.from({length:n+1},(_,i)=>[b.x+12+(b.w-24)*i/n,b.y+b.d+1,b.z+12+(b.h-24)*(clamp(f(i/n),lo,hi)-lo)/(hi-lo)])});

/* ═════════ 1. 엔진의 네 박자 ═════════ */
const L1=(()=>{
  const zc=62, zH=zc+CR+CL+30+GAP;
  function engine(a){
    const c=mod(a,720), k=Math.floor(c/180), px=CR*Math.sin(c*DEG), pz=zc+CR*Math.cos(c*DEG), zp=zc+slide(c,CR,CL), top=zp+30, li=lift(c,0), le=lift(c,540);
    const arc=Array.from({length:21},(_,i)=>{ const t=(37+i*(286/20))*DEG; return [72*Math.sin(t),zc+72*Math.cos(t)]; });
    const valve=(id,x,l)=>prism(id,[[x-16,zH-l],[x+16,zH-l],[x+16,zH-l+6],[x+4,zH-l+10],[x+4,zH-l+52],[x-4,zH-l+52],[x-4,zH-l+10],[x-16,zH-l+6]],{y:2,t:6,tone:l>.5?"sun":""});
    const B=[prism("case",[[-58,zH+26],[58,zH+26],...arc],{y:-48,t:8,tone:"dark"}),
      {id:"wl",x:-58,y:-40,z:zc+62,w:12,d:40,h:zH-zc-62},{id:"wr",x:46,y:-40,z:zc+62,w:12,d:40,h:zH-zc-62},{id:"head",x:-58,y:-40,z:zH,w:116,d:40,h:26},
      {id:"gas",x:-45,y:-40,z:top,w:90,d:38,h:zH-top,tone:["thin","sun thin","bad thin","thin"][k]},
      {id:"piston",x:-45,y:-40,z:zp-22,w:90,d:40,h:52,tone:"acc"},
      disc("crank",0,zc,54,-40,24),prism("cw",Array.from({length:15},(_,i)=>{ const t=c*DEG+Math.PI+(i/14-.5)*2.5; return [48*Math.sin(t),zc+48*Math.cos(t)]; }),{y:-16,t:6,tone:"dark"}),
      disc("shaft",0,zc,10,-16,12,{tone:"acc"}),rod("rod",[px,pz],[0,zp],{width:20,y:2,t:10,tone:"sun"}),disc("pin1",px,pz,8,12,6,{tone:"dark"}),disc("pin2",0,zp,8,12,6,{tone:"dark"}),
      valve("vi",-25,li),valve("ve",25,le),{id:"plug",x:-5,y:2,z:zH-4,w:10,d:6,h:40,tone:"dark"}];
    if(c>350&&c<392) B.push(disc("spark",0,zH-6,17,9,4,{p:gearP(8,.22),tone:"sun"}));
    const n=k===0||k===3?Math.round(12*(volume(c)-1)/9):12, H=zH-top-8;
    for(let i=0;i<n;i++) B.push({...disc("dot"+i,-34+(i%4)*22+(i%8>3?5:0),top+4+H*((Math.floor(i/4)+.5)/3),4,-1,2,{p:circleP(12),tone:(k===3?"dark":k===2?"sun":"acc")+" thin"})});
    const W=[]; if(li>1) W.push({over:1,arrow:1,tone:"acc",p:[[-125,5,zH+66],[-62,5,zH+66],[-40,5,zH+14]]}); if(le>1) W.push({over:1,arrow:1,tone:"solid",p:[[40,5,zH+14],[62,5,zH+66],[125,5,zH+66]]});
    return {B,W,L:[],V:[[-135,0,zH+60],[135,0,zH+60],[-74,0,0],[74,0,0],[0,0,zH+80]],c,k,zp,top,px,pz};
  }
  const stroke=k=>(S,dt)=>{ const a=k*180, b=a+180; if(S.a>=b-.02||S.a<a) S.a=a; S.a=Math.min(b-.01,S.a+dt*75); return S.a<b-.02; };
  const strokeStep=(k,h,b,r)=>({n:STROKES[k],k:"원리",h:`${k+1}박자: ${h}`,b,c:()=>ctl(playBtn("s"+k,"이 박자 다시 보기",16)),r,auto:["s"+k,16],scene:S=>{ const e=engine(S.a); e.L.push({id:"nm",x:0,y:60,z:0,dy:40,text:`${k+1}. ${STROKES[k]}`,tone:"sun"}); return e; }});
  const eff=r=>1-r**-.4;
  return {id:"four-stroke",title:"엔진의 네 박자",sub:"피스톤이 네 번 오르내리며 연료를 힘으로 바꾸는 과정이에요.",legend:"부품 자리는 실제로 계산했고, 압력은 간단한 모델로 계산했어요.",
    init:()=>({step:0,a:60,sp:200,cr:10}), enter:S=>{ if(S.step===0) S.a=60; else if(S.step<5) S.a=(S.step-1)*180; },
    acts:{s0:stroke(0),s1:stroke(1),s2:stroke(2),s3:stroke(3),spin:(S,dt)=>{ S.a=mod(S.a+dt*S.sp,720); }},
    goals:[["엔진 속 부품의 역할",0],["흡입, 압축, 폭발, 배기",4],["두 바퀴에 힘은 한 번",5],["압축할수록 알뜰해지는 이유",6]],
    hud:S=>{ if(S.step===6) return [["압축비",S.cr+" : 1",1],["일로 바뀐 열",pct(eff(S.cr)),1]]; const c=mod(S.a,720), k=Math.floor(c/180); return [["박자",S.step?STROKES[k]:"멈춤",S.step>0],["크랭크",Math.round(c)+"°",0],["기체 부피",Math.round(volume(c)*10)+"%",k<2&&S.step>0],["압력",`약 ${num(pressure(c))}기압`,k===2&&S.step>0]]; },
    steps:[
      {n:"생김새",k:"개념",h:"엔진을 반으로 잘라 봤어요",
       b:`<p>실린더 안에서 <b>피스톤</b>이 오르내리면, <b>커넥팅 로드</b>가 그 힘을 <b>크랭크축</b>에 전해 빙글 도는 힘으로 바꿔요.</p><p>자전거 페달을 밟는 다리와 같아요. 무릎은 위아래로 움직이는데 페달은 돌죠.</p>`,
       scene:S=>{ const e=engine(S.a), t=(id,x,z,text,to)=>{ e.L.push({id,x,y:5,z,dy:0,text,tone:"mute"}); e.W.push({over:1,tone:"mute",p:[[x,5,z],to]}); }; e.W=[];
         t("l1",-150,zH+44,"공기가 들어오는 밸브",[-29,8,zH+30]); t("l2",150,zH+44,"가스가 나가는 밸브",[29,8,zH+30]); t("l3",-150,e.zp,"피스톤",[-40,0,e.zp]); t("l4",150,e.zp-50,"커넥팅 로드",[e.px/2+6,12,(e.zp+e.pz)/2]); t("l5",-150,zc-10,"크랭크축",[-40,0,zc-6]); e.L.push({id:"l6",x:0,y:5,z:zH+36,dy:-24,text:"점화 플러그",tone:"mute"}); return e; }},
      strokeStep(0,"공기와 연료를 들이마셔요",`<p>왼쪽 <b>흡기 밸브</b>가 열리고 피스톤이 내려가요. 주사기를 당기듯 빈자리가 생기면서 공기와 연료가 빨려 들어와요.</p>`,`요즘 엔진은 공기만 들이마시고 연료는 실린더 안에 바로 뿜는 방식도 많아요.`),
      strokeStep(1,"꽉 눌러요",`<p>밸브가 모두 닫히고 피스톤이 올라가요. 기체가 원래 부피의 <b>10분의 1</b>로 눌리면서 뜨거워져요.</p><p>세게 누를수록 다음 박자에서 더 큰 힘을 얻어요.</p>`),
      strokeStep(2,"불을 붙여 밀어내요",`<p>점화 플러그가 불꽃을 튀기면 연료가 빠르게 타면서 압력이 치솟아요. 뜨거운 기체가 피스톤을 <b>힘껏 밀어내요.</b></p><p>네 박자 중 힘을 만드는 건 이 박자뿐이에요.</p>`,`불꽃은 보통 피스톤이 꼭대기에 닿기 조금 전에 튀어요. 타는 데 시간이 걸리기 때문이에요.`),
      strokeStep(3,"탄 가스를 내보내요",`<p>오른쪽 <b>배기 밸브</b>가 열리고, 올라오는 피스톤이 탄 가스를 밀어내요.</p><p>이제 다시 첫 박자로 돌아가요.</p>`),
      {n:"이어 돌리기",k:"직접 해보기",h:"네 박자에 크랭크는 두 바퀴 돌아요",
       b:`<p>그래프의 <b>노란 점</b>이 지금 위치예요. 압력이 치솟는 때는 두 바퀴에 한 번뿐이에요.</p>`,
       c:S=>ctl(range("크랭크 각도","a",Math.round(S.a),0,719,1,Math.round(S.a)+"°","흡입","배기")+SP+range("빠르기","sp",S.sp,60,500,20,Math.round(S.sp/6)+"회전/분","천천히","빨리")+SP+playBtn("spin","계속 돌리기",16)),
       r:`자동차 엔진은 천천히 있을 때도 1분에 700번쯤 돌아요.`,
       scene:S=>{ const e=engine(S.a), b=board(120,-40,70,300,170), f=t=>pressure(Math.min(719.9,t*720)); e.B.push(b); const x=b.x+12+(b.w-24)*e.c/720, z=b.z+12+(b.h-24)*f(e.c/720)/75; e.B.push(disc("now",x,z,8,-31,5,{p:circleP(16),tone:"sun"}));
         e.W=[plot(b,f,720,"bad",0,75)]; e.L.push({id:"g",x:b.x+12+(b.w-24)*(e.k+.5)/4,y:-32,z:b.z,dy:20,text:STROKES[e.k],tone:"sun"}); e.L.push({id:"gt",x:b.x+50,y:-32,z:b.z+b.h,dy:-20,text:"실린더 압력"}); return e; }},
      {n:"압축비",k:"직접 해보기",h:"세게 누를수록 알뜰해져요",legend:"손실이 없다고 본 이상적인 계산이에요. 실제 값은 이보다 낮아요.",
       b:`<p>가장 넓을 때와 가장 좁을 때의 부피 비율이 <b>압축비</b>예요. 압축비가 크면 같은 연료의 열을 바퀴 돌리는 <b>일</b>로 더 많이 바꿀 수 있어요.</p>`,
       c:S=>ctl(range("압축비","cr",S.cr,4,16,1,S.cr+" : 1","조금 누름","꽉 누름"))+`<p>${S.cr>12?"더 누르면 좋겠지만, 휘발유는 너무 세게 누르면 불꽃이 다 퍼지기 전에 남은 기체가 저절로 확 타요. 이걸 노킹이라고 해요.":S.cr<7?"덜 누르면 열의 많은 부분이 일이 되지 못하고 버려져요.":"휘발유 자동차는 대개 이쯤의 압축비를 써요."}</p>`,
       scene:S=>{ const H=160, g=H/S.cr, B=[{id:"cA",x:-210,y:-40,z:0,w:80,d:80,h:H,...CYL,tone:"sun"},{id:"cB",x:-90,y:-40,z:0,w:80,d:80,h:H-g,...CYL,tone:"dark"},{id:"cG",x:-90,y:-40,z:H-g,w:80,d:80,h:g,...CYL,tone:"sun"},{id:"bar_e",x:60,y:-40,z:0,w:70,d:70,h:eff(S.cr)*220,tone:"acc",grow:1},{id:"bar_w",x:220,y:-40,z:0,w:70,d:70,h:(1-eff(S.cr))*220,tone:"",grow:1}];
         return {B,L:[above(B[0],"누르기 전",{tone:"mute"}),above(B[2],"누른 뒤"),above(B[3],`일이 된 열 ${pct(eff(S.cr))}`,{tone:"sun"}),above(B[4],`버려진 열 ${pct(1-eff(S.cr))}`,{tone:"mute"})],V:[[0,0,220]]}; }}
    ]};
})();

/* ═════════ 2. 실린더를 여러 개로 ═════════ */
const L2=(()=>{
  const r=26, L=72, zc=62, H=r+L+20+5;
  // 실린더 하나: bank 기울기(도), y 자리, fire 폭발이 시작되는 크랭크 각도
  function cyl(id,{bank,y,fire,web=1,pin=22},a){
    const b=bank*DEG, d=a-fire, s=slide(d,r,L), u=[Math.sin(b),Math.cos(b)], v=[Math.cos(b),-Math.sin(b)], at=(k,t)=>[k*u[0]+t*v[0],zc+k*u[1]+t*v[1]], box=(k0,k1,w)=>[at(k0,-w),at(k0,w),at(k1,w),at(k1,-w)];
    const q=b+d*DEG, pin1=[r*Math.sin(q),zc+r*Math.cos(q)], cyc=mod(d+360,720), k=Math.floor(cyc/180);
    const B=[prism(id+"p",box(s-14,s+20,23),{y,t:32,tone:"acc"}),prism(id+"g",box(s+20,H,21),{y:y+2,t:28,tone:["thin","sun thin","bad thin","dark thin"][k]}),prism(id+"h",box(H,H+14,26),{y,t:32}),
      rod(id+"r",pin1,at(s,0),{width:13,y:y+33,t:8,tone:"sun"})];
    if(web) B.push(disc(id+"w",0,zc,36,y+6,17),disc(id+"c",...pin1,7,y+23,pin,{tone:"dark",p:circleP(16)}));
    const e=at(H+14,0); return {B,k,cyc,tip:{id:id+"n",x:e[0],y:y+16,z:e[1]}};
  }
  const SETS=[
    {n:"직렬",note:"실린더를 한 줄로 세워요. 구조가 단순하지만 길이가 길어요.",c:[[0,-150,0],[0,-72,540],[0,6,180],[0,84,360]].map(([bank,y,fire])=>({bank,y,fire}))},
    {n:"V형",note:"두 줄로 벌려 세워 길이를 줄여요. 두 피스톤이 크랭크 핀 하나를 나눠 써요.",c:[{bank:-45,y:-90,fire:315,pin:36},{bank:45,y:-76,fire:45,web:0},{bank:-45,y:10,fire:495,pin:36},{bank:45,y:24,fire:225,web:0}]},
    {n:"수평대향",note:"양옆으로 눕혀서 높이가 낮아요. 마주 보는 피스톤끼리 떨림을 지워요.",c:[{bank:90,y:-112,fire:0},{bank:-90,y:-56,fire:360},{bank:90,y:0,fire:180},{bank:-90,y:56,fire:540}]}];
  const size=set=>{ const X=[-36,36], Z=[-36,36]; for(const c of set.c){ const b=c.bank*DEG; for(const t of [-26,26]){ X.push((H+14)*Math.sin(b)+t*Math.cos(b)); Z.push((H+14)*Math.cos(b)-t*Math.sin(b)); } } const y=set.c.map(c=>c.y); return {len:Math.max(...y)-Math.min(...y)+71,w:Math.max(...X)-Math.min(...X),h:Math.max(...Z)-Math.min(...Z)}; };
  const base=size(SETS[0]), dyOf=b=>Math.abs(b)<60?-24:-46;
  function build(set,a,label=(i,q)=>`${i+1}번 ${STROKES[q.k]}`){
    const B=[], Ls=[]; set.c.forEach((c,i)=>{ const q=cyl("y"+i,c,a); B.push(...q.B); Ls.push({...q.tip,dy:dyOf(c.bank),text:label(i,q),tone:q.k===2?"sun":"mute"}); });
    const w=set.c.filter(c=>c.web!==0); w.forEach((c,i)=>{ const y0=c.y+23+(c.pin||22), y1=w[i+1]?w[i+1].y+6:y0+26; if(y1>y0) B.push(disc("sh"+i,0,zc,9,y0,y1-y0,{tone:"dark",p:circleP(16)})); });
    return {B,L:Ls,V:set.c.map(c=>{ const b=c.bank*DEG; return [(H+14)*Math.sin(b),c.y,zc+(H+14)*Math.cos(b)+(Math.abs(c.bank)<60?30:0)]; })};
  }
  // 고르게 폭발하는 n기통의 회전력. 전체 크기가 같다고 보고 n으로 나눠요.
  const total=(n,d)=>{ let s=0; for(let i=0;i<n;i++) s+=torque(d+i*720/n); return s/n; };
  const CURVE={}, curve=n=>CURVE[n]||(CURVE[n]=(()=>{ const v=Array.from({length:361},(_,i)=>total(n,i*2+360)), mean=v.slice(1).reduce((a,b)=>a+b)/360; let e=0; const E=v.map(t=>e+=(t-mean)*2*DEG), em=E.reduce((a,b)=>a+b)/E.length; return {v,mean,max:Math.max(...v),min:Math.min(...v),E:E.map(x=>x-em)}; })());
  const UNIT=curve(1).mean, NS=[1,2,3,4,6,8];
  const speed=(n,I)=>curve(n).E.map(e=>Math.sqrt(Math.max(.01,1+2*e/UNIT/(I*28))));
  const look=arr=>t=>arr[Math.round(clamp(t,0,1)*360)];
  const SET=S=>S.step===2&&S.ord?{...SETS[0],c:SETS[0].c.map((c,i)=>({...c,fire:[0,180,540,360][i]}))}:SETS[0];
  return {id:"cylinders",title:"실린더를 여러 개로",sub:"힘이 끊기지 않게, 여러 실린더가 차례로 폭발해요.",legend:"가스 압력만 넣은 간단한 모델로 계산했어요.",
    init:()=>({step:0,a:30,ord:0,set:1,n:2,ni:0,I:2,goal:0}), enter:S=>{ S.a=30; S.goal=0; autoOn(S); },
    acts:{spin:(S,dt)=>{ S.a=mod(S.a+dt*150,720); return !autoOver(S); },next:(S,dt)=>{ if(!S.goal) S.goal=(Math.floor((S.a+1)/180)+1)*180+30; S.a=Math.min(S.goal,S.a+dt*170); if(S.a<S.goal) return; S.a=mod(S.a,720); S.goal=0; return false; }},
    changed:(S,k)=>{ if(k==="ord") S.goal=0; },
    goals:[["한 기통이 덜컹거리는 이유",0],["점화 순서",2],["직렬, V형, 수평대향",3],["실린더가 많으면 부드러운 이유",4],["플라이휠의 역할",5]],
    hud:S=>{ const s=S.step; if(s===0){ const t=total(1,S.a+360)/UNIT; return [["지금 박자",STROKES[Math.floor(mod(S.a+360,720)/180)],1],["돌리는 힘","평균의 "+(t<0?"−":"")+num(Math.abs(t),1)+"배",t>1]]; }
      if(s===3){ const q=size(SETS[S.set]), f=(a,b)=>Math.round(a/b*100)+"%"; return [["길이",f(q.len,base.len),1],["폭",f(q.w,base.w),1],["높이",f(q.h,base.h),1]]; }
      if(s===4){ const c=curve(NS[S.n]); return [["실린더",NS[S.n]+"개",1],["가장 셀 때","평균의 "+num(c.max/c.mean,1)+"배",1],["가장 약할 때",c.min<0?"뒤로 당김":"평균의 "+num(c.min/c.mean,1)+"배",c.min<0]]; }
      if(s===5){ const v=speed(NS[S.ni?3:0],S.I), hi=Math.max(...v), lo=Math.min(...v); return [["실린더",NS[S.ni?3:0]+"개",0],["기준과 견준 빠르기",num(lo*100,1)+"~"+num(hi*100,1)+"%",1]]; }
      const i=SET(S).c.findIndex(c=>mod(S.a-c.fire,720)<180); return [["폭발 중",i+1+"번",1],["크랭크",Math.round(S.a)+"°",0]]; },
    steps:[
      {n:"한 기통",k:"원리",h:"하나만으로는 덜컹거려요",
       b:`<p>힘은 네 박자 중 폭발 때만 나와요. 압축할 때는 오히려 기체를 누르느라 힘을 써요.</p><p>그래프가 옅은 선 아래로 내려가면 <b>크랭크를 뒤로 당기는</b> 때예요.</p>`,
       c:()=>ctl(playBtn("spin","돌리기",16)),auto:["spin",16],
       scene:S=>{ const q=cyl("y0",{bank:0,y:-30,fire:0},S.a), b=board(90,-30,30,310,190), c=curve(1), lo=-4*UNIT, hi=c.max*1.05, f=look(c.v), t=S.a/720, z=b.z+12+(b.h-24)*(f(t)-lo)/(hi-lo);
         return {B:[...q.B,b,disc("now",b.x+12+(b.w-24)*t,z,8,-21,5,{tone:"sun",p:circleP(16)})],W:[plot(b,()=>0,1,"mute",lo,hi),plot(b,f,180,"bad",lo,hi)],L:[{...q.tip,dy:-24,text:STROKES[q.k],tone:q.k===2?"sun":"mute"},{id:"gt",x:b.x+90,y:-22,z:b.z+b.h,dy:-20,text:"크랭크를 돌리는 힘"}],V:[[0,0,230]]}; }},
      {n:"네 개 나란히",k:"개념",h:"네 개가 돌아가며 폭발해요",
       b:`<p>실린더 네 개를 한 줄로 놓고 박자를 하나씩 어긋나게 해요. 그러면 <b>언제나 하나는 폭발 중</b>이라 힘이 훨씬 고르게 이어져요.</p><p>빨간 칸이 폭발, 노란 칸이 압축이에요.</p>`,
       c:()=>ctl(playBtn("spin","돌리기",16)),auto:["spin",16],scene:S=>build(SETS[0],S.a)},
      {n:"점화 순서",k:"직접 해보기",h:"1, 2, 3, 4 순서가 아니에요",
       b:`<p>1번과 4번, 2번과 3번은 크랭크에서 같은 쪽에 달려 함께 오르내려요. 그래서 폭발은 <b>짝이 아닌 실린더로</b> 넘어가야 해요.</p>`,
       c:S=>ctl(picks("점화 순서","ord",["1-3-4-2","1-2-4-3"],S.ord)+SP+playBtn("next","다음 폭발까지",16))+`<p>${S.ord?"이 순서도 실제로 쓰여요. 2번과 3번의 차례만 바뀌었어요.":"4기통 자동차에서 가장 흔한 순서예요."} 180°마다 하나씩, 두 바퀴에 네 번 폭발해요.</p>`,
       scene:S=>build(SET(S),S.a)},
      {n:"배열",k:"직접 해보기",h:"어떻게 놓느냐에 따라 모양이 달라져요",
       b:`<p>실린더 수가 같아도 놓는 방법에 따라 길이와 높이가 달라져요. 차의 앞부분에 들어갈 자리에 맞춰 골라요.</p>`,
       c:S=>ctl(picks("배열을 골라 보세요","set",SETS.map(s=>s.n),S.set)+SP+playBtn("spin","돌리기",16))+`<p>${SETS[S.set].note}</p>`,
       r:`위쪽 숫자는 이 그림에서 직렬을 100%로 놓고 잰 값이에요. 실린더가 많을수록 V형이 더 유리해요.`,
       scene:S=>build(SETS[S.set],S.a,i=>`${i+1}번`)},
      {n:"고른 힘",k:"직접 해보기",h:"많을수록 힘이 고르게 이어져요",
       b:`<p>점선은 실린더 하나하나의 힘, 굵은 선은 <b>모두 더한 힘</b>이에요. 엔진 전체 크기는 같다고 봤어요.</p>`,
       c:S=>ctl(picks("실린더 수","n",NS.map(n=>n+"개"),S.n))+`<p>${["힘이 한 번 솟고 나면 긴 빈틈이 있어요.","빈틈이 줄었지만 여전히 끊겨요.","240°마다 폭발해요. 빈틈이 많이 줄어요.","180°마다 폭발해요. 한 박자가 끝나면 다음 박자가 바로 이어져요.","120°마다 폭발해서 힘이 서로 겹치기 시작해요.","90°마다 폭발해요. 폭발 박자 두 개가 늘 겹쳐서 가장 고르게 나와요."][S.n]}</p>`,
       scene:S=>{ const n=NS[S.n], c=curve(n), b=board(-250,-30,0,480,240), lo=-5*UNIT, hi=curve(1).max*1.03, W=[plot(b,()=>0,1,"mute",lo,hi)]; if(n>1) for(let i=0;i<n;i++) W.push(plot(b,t=>torque(t*720+360+i*720/n)/n,120,"",lo,hi)); W.push(plot(b,()=>c.mean,1,"sun",lo,hi),plot(b,look(c.v),180,"bad",lo,hi));
         const mz=b.z+12+(b.h-24)*(c.mean-lo)/(hi-lo); return {B:[b],W,L:[{id:"t0",x:b.x+90,y:-21,z:b.z+b.h,dy:-20,text:"두 바퀴 도는 동안의 힘"},{id:"mean",x:b.x+b.w,y:-21,z:mz,dy:0,text:"평균",tone:"sun"}]}; }},
      {n:"플라이휠",k:"직접 해보기",h:"무거운 바퀴가 빈틈을 메워요",
       b:`<p>크랭크 끝에는 무거운 원판, <b>플라이휠</b>이 달려 있어요. 힘이 셀 때 에너지를 모았다가 약할 때 내놓아서 빠르기가 덜 출렁여요.</p>`,
       c:S=>ctl(picks("실린더 수","ni",["1개","4개"],S.ni)+SP+range("플라이휠 무게","I",S.I,1,10,.5,S.I+"배","가볍게","무겁게"))+`<p>${S.ni?"4기통은 힘이 이미 고른 편이라 가벼운 플라이휠로도 충분해요.":S.I<3?"가벼우면 폭발할 때마다 빨라졌다 느려졌다 해요.":"무거우면 고르게 돌지만, 그만큼 속도를 빨리 올리기도 어려워요."}</p>`,
       scene:S=>{ const v=speed(NS[S.ni?3:0],S.I), b=board(0,-40,0,330,200), R=34+S.I*6; return {B:[disc("fly",-150,R+4,R,-40,20+S.I*3,{tone:"dark"}),disc("hub",-150,R+4,12,-20+S.I*3,14,{tone:"acc"}),b],W:[plot(b,()=>1,1,"mute",.5,1.5),plot(b,look(v),180,"bad",.5,1.5)],L:[{id:"f",x:-150,y:-30,z:2*R+4,dy:-22,text:"플라이휠"},{id:"gv",x:b.x+80,y:-31,z:200,dy:-20,text:"도는 빠르기"}],V:[[-150,0,200]]}; }}
    ]};
})();

/* ═════════ 3. 톱니바퀴와 변속 ═════════ */
const toothP=T=>{ const o=T/2+.9, i=T/2-1.1; return Array.from({length:T*4},(_,k)=>{ const a=(Math.floor(k/4)+[-.27,-.15,.15,.27][k%4])/T*TAU, r=(k%4===1||k%4===2?o:i)/(2*o); return [Math.cos(a)*r,Math.sin(a)*r]; }); };
const TP={}, teeth=T=>TP[T]||(TP[T]=toothP(T));
// 톱니 A가 ra만큼 돌았을 때, 방향 dir에 놓인 톱니 B의 이가 A의 홈에 들어가는 각도
const meshRot=(ra,Ta,Tb,dir)=>dir+Math.PI-Math.PI/Tb+(dir-ra)*Ta/Tb;
const L3=(()=>{
  const gear=(id,x,y,T,rot,{m=7,z=0,h=22,tone=""}={})=>{ const R=m*(T/2+.9); return {id,x:x-R,y:y-R,z,w:2*R,d:2*R,h,axis:"z",p:teeth(T),rot:mod(rot,TAU),tone}; };
  const peg=(g,T,{m=7}={})=>{ const r=m*T/2*.62, x=g.x+g.w/2+Math.cos(g.rot)*r, y=g.y+g.d/2+Math.sin(g.rot)*r; return {id:g.id+"_peg",x:x-6,y:y-6,z:g.z+g.h,w:12,d:12,h:7,axis:"z",p:circleP(16),tone:"dark thin"}; };
  const hub=(g,h=16)=>({id:g.id+"_hub",x:g.x+g.w/2-10,y:g.y+g.d/2-10,z:g.z+g.h,w:20,d:20,h,...CYL,tone:"dark"});
  const pill=(g,text,o={})=>({id:g.id+"_l",x:g.x+g.w/2,y:g.y+g.d/2,z:g.z+g.h+16,dy:-28,text,...o});
  const RPM=600, TQ=10;
  const GEARS=[[11,37],[16,32],[21,27],[24,24],[27,21]], ratio=i=>GEARS[i][1]/GEARS[i][0], kmh=(i,rpm)=>rpm/ratio(i)/4.1*1.9*60/1000;
  const side=s=>[1+.75*s/60,1-.75*s/60];
  return {id:"gears",title:"톱니바퀴와 변속",sub:"힘을 키울지 빠르기를 키울지, 톱니 수로 정해요.",legend:"마찰이 없다고 보고 계산한 예시예요.",
    init:()=>({step:0,a:0,t2:24,mid:1,g:0,rpm:2000,st:6,dist:0}), enter:S=>{ S.a=0; S.dist=0; autoOn(S); },
    acts:{spin:(S,dt)=>{ S.a+=dt*1.5*(S.step===4?S.rpm/2000:1); S.dist+=dt*60; return !autoOver(S); }},
    goals:[["맞물리면 반대로 돌아요",0],["기어비와 힘",1],["겹쳐서 크게 키우기",3],["변속기가 하는 일",4],["차동장치가 필요한 이유",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["작은 톱니바퀴","12개",0],["큰 톱니바퀴","24개",0],["기어비","2 : 1",1]]; if(s===1) return [["기어비",num(S.t2/12,2)+" : 1",1],["나오는 빠르기",num(RPM*12/S.t2)+"회전/분",S.t2<12],["나오는 힘",num(TQ*S.t2/12,1)+" N·m",S.t2>12]];
      if(s===2) return [["처음 → 끝","12개 → 24개",0],["기어비","2 : 1",1],["가운데",[8,12,20][S.mid]+"개",1]]; if(s===3) return [["첫째 짝","3 : 1",0],["둘째 짝","3 : 1",0],["모두","9 : 1",1]];
      if(s===4) return [["단",S.g+1+"단",1],["기어비",num(ratio(S.g),2)+" : 1",1],["차 빠르기","시속 "+num(kmh(S.g,S.rpm))+"km",1]]; const [l,r]=side(S.st); return [["왼쪽 바퀴",num(l*100,1),l>1],["오른쪽 바퀴",num(r*100,1),r>1],["평균",num((l+r)*50),0]]; },
    steps:[
      {n:"맞물리기",k:"개념",h:"이가 하나씩 밀어 줘요",
       b:`<p>톱니바퀴는 이가 맞물려서 헛돌지 않아요. 이 하나가 지나가면 상대도 이 하나만큼 지나가요. 그래서 <b>이가 두 배면 절반 빠르기</b>로 돌고, 방향은 서로 반대예요.</p><p>위에 박힌 점이 한 바퀴 도는 시간을 비교해 보세요.</p>`,
       c:()=>ctl(playBtn("spin","돌리기",16)),auto:["spin",16],
       scene:S=>{ const D=7*18, A=gear("gA",-70,0,12,S.a,{tone:"sun"}), B=gear("gB",-70+D,0,24,meshRot(S.a,12,24,0),{tone:"acc"}); return {B:[A,B,hub(A),hub(B),peg(A,12),peg(B,24)],L:[pill(A,"12개"),pill(B,"24개")]}; }},
      {n:"기어비",k:"직접 해보기",h:"빠르기와 힘을 맞바꿔요",
       b:`<p>노란 톱니바퀴(12개)를 1분에 ${RPM}번, ${TQ} N·m의 힘으로 돌려요. 파란 톱니바퀴의 이를 몇 개로 할지 바꿔 보세요.</p>`,
       c:S=>ctl(range("나오는 쪽 톱니 수","t2",S.t2,8,40,1,S.t2+"개","적게","많이")+SP+playBtn("spin","돌리기",16))+`<p>${S.t2>12?`빠르기는 ${num(S.t2/12,2)}분의 1이 되고, 돌리는 힘은 <b>${num(S.t2/12,2)}배</b>가 돼요. 언덕을 오를 때 좋아요.`:S.t2<12?"더 빨리 돌지만 힘은 약해져요. 평평한 길을 빨리 달릴 때 좋아요.":"톱니 수가 같으면 빠르기도 힘도 그대로예요. 방향만 바뀌어요."}</p>`,
       r:`빠르기와 힘을 곱한 값은 그대로예요. 공짜로 힘이 늘지는 않아요. 실제로는 마찰 때문에 조금 잃어요.`,
       scene:S=>{ const D=7*(12+S.t2)/2, x=-D/2, A=gear("gA",x,0,12,S.a,{tone:"sun"}), B=gear("gB",x+D,0,S.t2,meshRot(S.a,12,S.t2,0),{tone:"acc"}); return {B:[A,B,hub(A),hub(B),peg(A,12),peg(B,S.t2)],L:[pill(A,`${RPM}회전/분`),pill(B,`${num(RPM*12/S.t2)}회전/분`,{tone:"sun"})]}; }},
      {n:"가운데 톱니",k:"직접 해보기",h:"가운데 톱니바퀴는 방향만 바꿔요",
       b:`<p>두 톱니바퀴 사이에 하나를 더 끼우면 처음과 끝이 <b>같은 방향</b>으로 돌아요.</p>`,
       c:S=>ctl(picks("가운데 톱니 수","mid",["8개","12개","20개"],S.mid)+SP+playBtn("spin","돌리기",16))+`<p>가운데 크기를 바꿔도 끝의 빠르기는 그대로예요. 받은 이의 수만큼 그대로 넘겨주기 때문이에요.</p>`,
       r:`수동 변속 자동차의 후진은 이렇게 톱니바퀴를 하나 더 끼워 방향을 뒤집는 방식을 많이 써요.`,
       scene:S=>{ const M=[8,12,20][S.mid], d1=7*(12+M)/2, d2=7*(M+24)/2, x=-(d1+d2)/2, rm=meshRot(S.a,12,M,0), A=gear("gA",x,0,12,S.a,{tone:"sun"}), C=gear("gC",x+d1,0,M,rm), B=gear("gB",x+d1+d2,0,24,meshRot(rm,M,24,0),{tone:"acc"}); return {B:[A,C,B,hub(A),hub(C),hub(B),peg(A,12),peg(C,M),peg(B,24)],L:[pill(A,"처음"),pill(C,"가운데",{tone:"mute"}),pill(B,"끝",{tone:"sun"})]}; }},
      {n:"겹치기",k:"원리",h:"한 축에 겹치면 곱해져요",
       b:`<p>큰 톱니바퀴와 작은 톱니바퀴를 <b>한 축에 붙이면</b> 같이 돌아요. 3배 짝을 두 번 거치면 3 × 3 = <b>9배</b>의 힘이 나와요.</p><p>12개짜리와 한 번에 9배를 만들려면 이가 108개나 필요해요.</p>`,
       c:()=>ctl(playBtn("spin","돌리기",16)),auto:["spin",16],
       scene:S=>{ const m=5, D=m*24, r1=meshRot(S.a*2,12,36,0), A=gear("cA",-D,0,12,S.a*2,{m,tone:"sun"}), B=gear("cB",0,0,36,r1,{m}), E0=gear("cC",0,0,12,r1,{m,z:22,tone:"sun"}), E=gear("cD",D,0,36,meshRot(r1,12,36,0),{m,z:22,tone:"acc"}), post={id:"post",x:D-12,y:-12,z:0,w:24,d:24,h:22,...CYL,tone:"dark"};
         return {B:[A,B,E0,post,E,hub(A,30),hub(E0),hub(E),peg(A,12,{m}),peg(E,36,{m})],L:[pill(A,"9바퀴",{z:60}),pill(E0,"3바퀴",{tone:"mute"}),pill(E,"1바퀴",{tone:"sun"})]}; }},
      {n:"변속",k:"직접 해보기",h:"변속은 톱니 짝을 바꾸는 일이에요",
       b:`<p>톱니 짝은 늘 모두 맞물려 돌아요. 단을 바꾸면 <b>그중 한 짝만</b> 바퀴로 나가는 축에 걸려요.</p>`,
       c:S=>ctl(picks("단을 골라 보세요","g",["1","2","3","4","5"],S.g)+SP+range("엔진 회전수","rpm",S.rpm,1000,6000,250,num(S.rpm),"천천히","빨리")+SP+playBtn("spin","돌리기",16))+`<p>${["힘이 가장 세서 출발할 때 써요. 대신 빨리 달리지는 못해요.","조금 달리기 시작했을 때 써요.","시내를 달릴 때 좋아요.","엔진과 나가는 축이 똑같은 빠르기로 돌아요.","나가는 축이 엔진보다 빨리 돌아요. 엔진이 천천히 돌아도 돼서 연료를 아껴요."][S.g]}</p>`,
       scene:S=>{ const m=3.2, D=m*24, B=[], zc=66, x0=-D/2, sp=48, y0=-150;
         const g=(id,x,T,rot,y,tone)=>{ const R=m*(T/2+.9); return {id,x:x-R,y,z:zc-R,w:2*R,d:18,h:2*R,axis:"y",p:teeth(T),rot:mod(rot,TAU),tone}; };
         const out=meshRot(S.a,...GEARS[S.g],0);
         GEARS.forEach(([a,b],i)=>{ const y=y0+i*sp, on=i===S.g; B.push(g("i"+i,x0,a,S.a,y,on?"sun":""),g("o"+i,x0+D,b,meshRot(S.a,a,b,0),y,on?"acc":""),disc("si"+i,x0,zc,7,y+18,sp-18,{tone:"dark",p:circleP(16)}),disc("so"+i,x0+D,zc,7,y+18,sp-18,{tone:"dark",p:circleP(16)})); });
         const yE=y0+5*sp; B.push(disc("wh",x0+D,zc,30,yE,20,{p:gearP(16,.05),rot:mod(out,TAU),tone:"dark"}),disc("whp",x0+D+18*Math.cos(out),zc+18*Math.sin(out),5,yE+20,5,{p:circleP(14),tone:"sun"}),disc("eng",x0,zc,16,yE,16,{tone:"sun"}));
         return {B,L:[{id:"le",x:x0,y:yE+16,z:zc-16,dy:26,text:"엔진에서"},{id:"lo",x:x0+D,y:yE+20,z:zc-30,dy:26,text:"바퀴로",tone:"sun"},{id:"lg",x:x0+D,y:y0+S.g*sp,z:zc+m*(GEARS[S.g][1]/2+1),dy:-24,text:`${S.g+1}단 ${GEARS[S.g][0]} : ${GEARS[S.g][1]}`}],V:[[x0+D,y0,zc+90]]}; }},
      {n:"차동장치",k:"직접 해보기",h:"돌 때는 바깥 바퀴가 더 달려요",
       b:`<p>굽은 길에서는 바깥 바퀴가 더 먼 길을 가요. <b>차동장치</b>는 두 바퀴가 다르게 돌게 해 줘요. 그래도 <b>평균은 늘 100</b>이에요.</p>`,
       c:S=>ctl(range("핸들","st",S.st,-10,10,1,S.st===0?"똑바로":(S.st<0?"왼쪽":"오른쪽"),"왼쪽","오른쪽")+SP+playBtn("spin","달리기",16))+`<p>${S.st===0?"똑바로 가면 두 바퀴가 똑같이 돌아요.":`${num(60/Math.abs(S.st),1)}m 반지름으로 돌고 있어요. ${S.st<0?"오른쪽":"왼쪽"} 바퀴가 바깥이라 더 빨리 돌아요.`}</p>`,
       r:`한쪽 바퀴가 얼음을 밟으면 그 바퀴만 헛돌기도 해요.`,
       legend:"바퀴 사이 거리를 1.5m로 보고 계산했어요. 두 선은 바퀴가 지나갈 길이에요.",
       scene:S=>{ const [l,r]=side(S.st), R=44, p=gearP(18,.05), q=S.dist/R, w=(id,x,k)=>wheelX(id,0,R,R,x,26,{p,rot:mod(-q*k,TAU),tone:k>1?"sun":""});
         const bolt=(id,x,k)=>{ const a=-q*k; return wheelX(id,26*Math.cos(a),R+26*Math.sin(a),6,x+26,4,{p:circleP(14),tone:"dark"}); };
         // 두 길은 중심이 같은 원의 한 토막이에요. 바퀴 사이 226이 1.5m라서 도는 반지름은 9040/핸들
         const path=(x,tone)=>({tone,p:Array.from({length:21},(_,i)=>{ if(!S.st) return [x,-i*14,1]; const C=9040/S.st, q=i*14/Math.abs(C); return [C-(C-x)*Math.cos(q),-Math.abs(C-x)*Math.sin(q),1]; })});
         return {B:[w("wL",-126,l),bolt("hL",-126,l),{id:"axL",x:-96,y:-7,z:R-7,w:62,d:14,h:14,axis:"x",p:circleP(16),tone:"dark"},wheelX("ring",0,R,30,-32,30,{tone:"acc",p:gearP(22,.07),rot:mod(-q,TAU)}),wheelX("dcase",0,R,20,-2,22,{tone:"dark"}),{id:"axR",x:20,y:-7,z:R-7,w:80,d:14,h:14,axis:"x",p:circleP(16),tone:"dark"},w("wR",100,r),bolt("hR",100,r),disc("prop",-17,R,8,32,70,{tone:"sun"})],
           W:[path(-113,l>1?"sun":"solid"),path(113,r>1?"sun":"solid")],L:[{id:"pL",x:-113,y:0,z:88,dy:-22,text:`왼쪽 ${num(l*100,1)}`,tone:l>1?"sun":""},{id:"pR",x:113,y:0,z:88,dy:-22,text:`오른쪽 ${num(r*100,1)}`,tone:r>1?"sun":""},{id:"pC",x:-17,y:102,z:R,dy:24,text:"엔진에서 100",tone:"mute"}],V:[[-190,-312,0],[190,-312,0]]}; }}
    ]};
})();

/* ═════════ 4. 날개가 뜨는 이유 ═════════ */
const L4=(()=>{
  // 복소수 [실수, 허수]
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], div=(a,b)=>{ const d=b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]; }, add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], ex=t=>[Math.cos(t),Math.sin(t)], abs=a=>Math.hypot(...a);
  const csqrt=a=>{ const r=Math.sqrt(abs(a)), t=Math.atan2(a[1],a[0])/2; return [r*Math.cos(t),r*Math.sin(t)]; };
  // 주코프스키 날개: 원 둘레의 흐름을 날개 둘레의 흐름으로 옮겨서 계산해요.
  const MU=[-.13,.09], R=abs(sub([1,0],MU)), BETA=Math.asin(MU[1]/R), K=52, Z0=150, STALL=15;
  const dF=(q,a)=>{ const s=sub(q,MU); return add(sub(ex(-a),div(mul([R*R,0],ex(a)),mul(s,s))),div([0,2*R*Math.sin(a+BETA)],s)); };
  const dz=q=>sub([1,0],div([1,0],mul(q,q))), toZ=q=>add(q,div([1,0],q));
  const inv=z=>{ const h=[z[0]/2,z[1]/2], s=csqrt(sub(mul(h,h),[1,0])), a=add(h,s), b=sub(h,s); return abs(sub(a,MU))>abs(sub(b,MU))?a:b; };
  const vel=(q,a)=>{ const w=dF(q,a), d=dz(q), m=d[0]*d[0]+d[1]*d[1], u=div([w[0],-w[1]],[d[0],-d[1]]), v=div(u,d); return m<1e-9?[0,0]:v; };
  const px=w=>[w[0]*K,w[1]*K+Z0], DT=.05;
  const stall=deg=>{ const t=clamp((deg-STALL)/4,0,1); return t*t*(3-2*t); };
  const FLOW={};
  function flow(deg){
    const key=deg.toFixed(1); if(FLOW[key]) return FLOW[key];
    const a=deg*DEG, turn=ex(-a), world=q=>mul(toZ(q),turn), f=stall(deg);
    const lines=Array.from({length:13},(_,i)=>{ let q=inv(mul([-4.3,-1.65+i*.275],ex(a))); const P=[]; for(let n=0;n<420;n++){ const w=world(q); P.push(w); if(w[0]>4.4) break;
      const k1=vel(q,a), k2=vel([q[0]+k1[0]*DT/2,q[1]+k1[1]*DT/2],a), k3=vel([q[0]+k2[0]*DT/2,q[1]+k2[1]*DT/2],a), k4=vel([q[0]+k3[0]*DT,q[1]+k3[1]*DT],a); q=[0,1].map(j=>q[j]+DT/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j])); } return P; });
    const body=Array.from({length:60},(_,i)=>world(add(MU,mul([R,0],ex(i/60*TAU-BETA))))), te=world([1,0]);
    // 위로 지나간 선인지: 날개 한가운데에서 날개보다 위에 있으면 위쪽
    const mid=P=>P.reduce((b,w)=>Math.abs(w[0])<Math.abs(b[0])?w:b,P[0]), up=lines.map(P=>mid(P)[1]>0);
    if(f>0) lines.forEach((P,i)=>up[i]&&P.forEach(w=>{ const t=w[0]+1.5; if(t>0) w[1]+=f*Math.min(t*.34,1.15)*Math.exp(-Math.max(0,w[1]-.6)/1.6); }));
    return FLOW[key]={lines,body,te,up,a};
  }
  const clift=deg=>.85*8*Math.PI*R/4*Math.sin(deg*DEG+BETA)*(1-.5*stall(deg)-.03*Math.max(0,deg-19));
  const wing=deg=>prism("wing",flow(deg).body.map(px),{y:-26,t:26,tone:"acc"});
  const VIEW=[[-225,0,Z0-88],[-225,0,Z0+92],[230,0,Z0-112],[230,0,Z0+80]];
  const streams=deg=>flow(deg).lines.map(P=>({over:1,p:P.filter((_,i)=>i%3===0||i===P.length-1).map(w=>{ const q=px(w); return [q[0],2,q[1]]; })}));
  const arrow=(x,z,dx,dz,tone)=>({over:1,arrow:1,tone:tone+" thick",p:[[x,4,z],[x+dx,4,z+dz]]});
  const eddies=deg=>{ const f=stall(deg); if(f<.3) return []; return [[-.1,.95,.26],[.85,.75,.34],[1.75,.5,.38]].map(([x,z,r])=>({over:1,tone:"bad",arrow:1,p:Array.from({length:17},(_,i)=>{ const t=-i/16*5.6, q=px([x+r*f*Math.cos(t),z+r*f*.8*Math.sin(t)]); return [q[0],3,q[1]]; })})); };
  function scene(deg){ const c=clift(deg); return {B:[wing(deg)],W:[...streams(deg),...eddies(deg),arrow(-20,Z0+14,0,c*46,"sun")],L:[{id:"lf",x:-20,y:4,z:Z0+14+c*46,dy:c<0?20:-20,text:`뜨는 힘 ${num(c,2)}`,tone:"sun"}],V:VIEW}; }
  // 비행기. 왼쪽(−x)으로 날아가요.
  const plane=z=>[prism("wingP",[[-34,-150],[-8,-160],[8,-160],[34,0],[8,160],[-8,160],[-34,150],[-40,0]],{axis:"z",z:z-8,t:7,tone:"acc"}),
    prism("body",[[-140,z+10],[-118,z+24],[-70,z+30],[-48,z+48],[-6,z+48],[20,z+32],[150,z+24],[150,z+12],[60,z],[-110,z]],{y:-16,t:32}),prism("win",[[-64,z+32],[-46,z+45],[-10,z+45],[-10,z+32]],{y:17,t:2,tone:"dark thin"}),
    prism("fin",[[112,z+25],[140,z+66],[156,z+66],[150,z+25]],{y:-4,t:8,tone:"acc"}),prism("tail",[[118,17],[128,62],[146,62],[148,17]],{axis:"z",z:z+14,t:6,tone:"acc"})];
  const BEND=10, RACE=5, race=(()=>{ const f=flow(RACE), last=k=>Math.max(...f.lines.filter((_,i)=>f.up[i]===k).map(P=>P.findIndex(w=>w[0]>=f.te[0])*DT)); return {tTop:last(true),tBot:last(false)}; })();
  const RHO=1.225, MASS=1100;
  const force=S=>.5*RHO*(S.v/3.6)**2*S.ar*clift(S.al);
  return {id:"wing",title:"날개가 뜨는 이유",sub:"공기를 아래로 휘게 하면, 공기는 날개를 위로 밀어요.",legend:"공기의 끈끈함을 뺀 간단한 흐름 계산이에요. 실제와는 조금 달라요.",
    init:()=>({step:0,th:100,up:100,deg:5,deg2:17,t:0,v:120,ar:16,al:6}), enter:S=>{ S.t=0; },
    acts:{race:(S,dt)=>{ const end=race.tBot+.1; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt*1.4); return S.t<end; }},
    goals:[["비행기에 걸리는 네 가지 힘",0],["공기를 아래로 휘게 하기",1],["위아래 압력 차",2],["흔한 오해 바로잡기",3],["받음각과 실속",5],["속도와 날개 넓이",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["앞뒤",S.th>100?"빨라져요":S.th<100?"느려져요":"그대로",S.th!==100],["위아래",S.up>100?"올라가요":S.up<100?"내려가요":"그대로",S.up!==100]];
      if(s===3){ const c=t=>S.t>=t?"지나감":"오는 중"; return [["위쪽 공기",c(race.tTop),S.t>=race.tTop],["아래쪽 공기",c(race.tBot),S.t>=race.tBot]]; }
      if(s===6){ const f=force(S); return [["뜨는 힘",num(Math.floor(f/9.8))+"kg",f>=MASS*9.8],["무게",num(MASS)+"kg",0]]; }
      const d=s===4?S.deg:s===5?S.deg2:s===1?BEND:RACE; return [["받음각",num(d)+"°",s>3],["뜨는 힘(계수)",num(clift(d),2),s>3],["흐름",d>STALL?"떨어져 나감":"날개를 따라감",d>STALL]]; },
    steps:[
      {n:"네 가지 힘",k:"직접 해보기",h:"하늘에서는 네 힘이 줄다리기해요",legend:"화살표 길이는 예시예요.",
       b:`<p><b>양력</b>은 위로, <b>무게</b>는 아래로, <b>추력</b>은 앞으로, <b>항력</b>은 뒤로 당겨요. 짝끼리 같으면 비행기는 같은 빠르기로 똑바로 날아요.</p>`,
       c:S=>ctl(range("추력 (엔진이 미는 힘)","th",S.th,40,160,10,S.th+"%","약하게","세게")+SP+range("양력 (날개가 띄우는 힘)","up",S.up,40,160,10,S.up+"%","약하게","세게"))+`<p>${S.th===100&&S.up===100?"네 힘이 딱 맞아도 멈추는 게 아니에요. <b>같은 속도로 계속</b> 날아가요.":"힘의 짝이 맞지 않으면 속도나 높이가 바뀌어요."}</p>`,
       scene:S=>{ const z=130, u=S.up*.75, t=S.th*.75; return {B:plane(z),W:[arrow(-20,z+52,0,u,"sun"),arrow(-20,z-12,0,-75,"bad"),arrow(-146,z+16,-t,0,"sun"),arrow(158,z+18,75,0,"bad")],L:[{id:"f1",x:-20,y:4,z:z+52+u,dy:-20,text:"양력",tone:"sun"},{id:"f2",x:-20,y:4,z:z-87,dy:22,text:"무게",tone:"bad"},{id:"f3",x:-146-t,y:4,z:z+16,dy:-24,text:"추력",tone:"sun"},{id:"f4",x:233,y:4,z:z+18,dy:26,text:"항력",tone:"bad"}]}; }},
      {n:"휘는 공기",k:"원리",h:"날개는 공기를 아래로 보내요",
       b:`<p>공기가 왼쪽에서 곧게 불어와요. 날개를 지난 공기는 빨간 선처럼 곧게 가지 않고 <b>아래로 꺾여</b> 나가요.</p><p>날개가 공기를 아래로 밀었으니, 공기도 날개를 <b>위로 밀어요.</b> 차창 밖에 손바닥을 비스듬히 내밀면 손이 떠오르는 것과 같아요.</p>`,
       scene:()=>{ const e=scene(BEND), f=flow(BEND), P=f.lines[f.up.indexOf(true)], te=px(f.te), b=px(P.at(-1));
         e.W.push({over:1,tone:"bad",p:[[te[0],3,te[1]],[b[0],3,te[1]]]},{over:1,tone:"acc",p:[[te[0],3,te[1]],...P.filter(w=>w[0]>f.te[0]+.25).map(w=>{ const q=px(w); return [q[0],3,q[1]]; })]});
         e.L.push({id:"in",x:-225,y:2,z:Z0+20,dy:0,text:"불어오는 공기",tone:"mute"},{id:"st",x:b[0],y:2,z:te[1],dy:-42,text:"곧게 갔다면",tone:"bad"},{id:"dn",x:b[0],y:2,z:b[1],dy:26,text:"실제로 꺾인 길"}); return e; }},
      {n:"압력 차",k:"원리",h:"위는 덜 누르고, 아래는 더 눌러요",legend:"간단한 흐름 계산으로 구한 압력이에요. 화살표가 길수록 주변 공기와 차이가 커요.",
       b:`<p>공기가 굽은 윗면을 따라 휘면 윗면 근처의 <b>압력이 낮아져요.</b> 아랫면은 압력이 조금 높아져요.</p><p>파란 화살표는 덜 누르는 곳, 빨간 화살표는 더 누르는 곳이에요. 이 차이를 모두 더한 것이 양력이에요.</p>`,
       r:`아래로 꺾인 공기로 설명하는 것과 압력 차로 설명하는 것은 같은 일을 두 가지로 본 거예요.`,
       scene:()=>{ const f=flow(RACE), W=[]; for(let i=3;i<48;i+=2){ const t=i/48*TAU-BETA, q=add(MU,mul([R,0],ex(t))), v=abs(div(dF(q,f.a),dz(q))), cp=clamp(1-v*v,-2.4,1), n=div(mul(ex(t),dz(q)),[abs(dz(q)),0]), m=mul(n,ex(-f.a)), b=px(mul(toZ(q),ex(-f.a))), len=Math.abs(cp)*38; if(len<7) continue;
           const a=[b[0]+m[0]*5,3,b[1]+m[1]*5], e=[b[0]+m[0]*(5+len),3,b[1]+m[1]*(5+len)]; W.push({over:1,arrow:1,tone:cp<0?"acc":"bad",p:cp<0?[a,e]:[e,a]}); }
         return {B:[wing(RACE)],W,L:[{id:"lo",x:40,y:3,z:Z0+100,dy:-10,text:"압력이 낮아요"},{id:"hi",x:-10,y:3,z:Z0-62,dy:18,text:"압력이 높아요",tone:"bad"}],V:VIEW}; }},
      {n:"흔한 오해",k:"직접 해보기",h:"위아래 공기는 다시 만나지 않아요",
       b:`<p>‘윗길이 더 기니까 <b>동시에 도착하려고</b> 빨라진다’는 설명이 널리 퍼져 있지만 틀렸어요. 함께 출발시켜 확인해 봐요.</p>`,
       c:S=>ctl(playBtn("race","함께 출발시키기",16))+`<p>${S.t>=race.tBot?`위쪽 공기가 <b>먼저</b> 빠져나갔어요. 갈라진 공기는 다시 나란해지지 않아요. 압력이 낮은 쪽으로 끌려 들어가며 빨라진 거예요.`:"노란 점은 위로, 파란 점은 아래로 지나가요."}</p>`,
       scene:S=>{ const f=flow(RACE), i=Math.round(S.t/DT), B=[wing(RACE)], pos=[]; f.lines.forEach((P,n)=>{ const w=px(P[Math.min(i,P.length-1)]); pos.push(w); B.push(disc("pt"+n,w[0],w[1],5.5,1,4,{p:circleP(12),tone:(f.up[n]?"sun":"acc")+" thin"})); });
         const front=k=>pos.filter((_,n)=>f.up[n]===k).map(w=>[w[0],3,w[1]]), te=px(f.te);
         return {B,W:[{over:1,tone:"mute",p:[[te[0],2,Z0-92],[te[0],2,Z0+84]]},{over:1,tone:"sun",p:front(true)},{over:1,tone:"acc",p:front(false)}],L:[{id:"fin",x:te[0],y:2,z:Z0+84,dy:-18,text:"날개 끝",tone:"mute"}],V:VIEW}; }},
      {n:"받음각",k:"직접 해보기",h:"고개를 들수록 더 많이 휘어요",
       b:`<p>날개가 바람과 이루는 각도를 <b>받음각</b>이라고 해요. 각도를 키우면 공기가 더 많이 꺾이고 양력도 커져요.</p>`,
       c:S=>ctl(range("받음각","deg",S.deg,-5,14,1,S.deg+"°","숙이기","들기"))+`<p>${S.deg<=-5?"고개를 너무 숙이면 힘이 살짝 아래로 향해요.":S.deg===-4?"고개를 숙이면 공기가 거의 꺾이지 않아 양력이 거의 사라져요.":S.deg<2?"이 날개는 윗면이 볼록해서, 각도가 0°여도 공기가 조금은 꺾여요.":S.deg>10?"공기가 크게 꺾여서 양력이 아주 커요. 느리게 내려앉을 때 받음각을 키워요.":"나는 동안 조종사는 이 각도를 조절해 양력을 맞춰요."}</p>`,
       r:`비행기가 뒤집혀서도 날 수 있는 건 받음각 덕분이에요. 고개를 충분히 들면 뒤집힌 날개도 공기를 아래로 보내요.`,
       scene:S=>scene(S.deg)},
      {n:"실속",k:"직접 해보기",h:"너무 들면 공기가 떨어져 나가요",legend:"실속 뒤의 흐름과 값은 이해를 돕기 위한 간단한 그림이에요.",
       b:`<p>받음각이 너무 커지면 공기가 윗면을 따라 휘지 못하고 <b>떨어져 나가요.</b> 양력이 갑자기 줄어드는데, 이걸 <b>실속</b>이라고 해요.</p>`,
       c:S=>ctl(range("받음각","deg2",S.deg2,8,22,1,S.deg2+"°","조금","많이"))+`<p>${S.deg2>STALL?"공기가 떨어져 나가며 양력이 줄기 시작했어요. 조종사는 <b>고개를 숙여</b> 공기가 다시 붙게 해요.":"아직은 공기가 날개를 잘 따라가요. 더 들어 보세요."}</p>`,
       r:`실속이 시작되는 각도는 날개 모양마다 달라요. 작은 비행기는 대개 15° 안팎이에요.`,
       scene:S=>scene(S.deg2)},
      {n:"뜨려면",k:"직접 해보기",h:"빠를수록, 넓을수록 잘 떠요",legend:"1,100kg인 작은 비행기의 예시예요. 뜨는 힘은 들 수 있는 무게로 적었어요.",
       b:`<p>양력은 <b>빠르기의 제곱</b>에 비례해요. 두 배 빨라지면 양력은 네 배예요.</p>`,
       c:S=>ctl(range("빠르기","v",S.v,40,200,10,"시속 "+S.v+"km","느리게","빠르게")+range("날개 넓이","ar",S.ar,8,24,1,S.ar+"㎡","좁게","넓게")+range("받음각","al",S.al,0,14,1,S.al+"°","숙이기","들기"))+`<p>${force(S)>=MASS*9.8?"양력이 무게를 넘어서 떠올라요!":"아직 무게를 이기지 못해 땅에 있어요."}</p>`,
       scene:S=>{ const f=force(S)/9.8, on=f>=MASS, z=on?150:30, h=v=>v*140/Math.max(f,MASS), b=[{id:"bar_l",x:105,y:150,z:0,w:70,d:70,h:h(f),tone:on?"sun":"acc",grow:1},{id:"bar_w",x:310,y:150,z:0,w:70,d:70,h:h(MASS),tone:"dark",grow:1}]; return {B:[...plane(z),...b],L:[above(b[0],`뜨는 힘 ${num(Math.floor(f))}kg`,{tone:on?"sun":""}),above(b[1],`무게 ${num(MASS)}kg`,{tone:"mute"}),{id:"st",x:-20,y:0,z:z+48,dy:-40,text:on?"떠올라요":"땅 위",tone:on?"sun":"mute"}],V:[[-20,0,230],[240,185,235]]}; }}
    ]};
})();

/* ═════════ 5. 제트엔진 ═════════ */
const L5=(()=>{
  // 간단한 계산: 지상, 바깥 공기 15℃. 온도 K, 압력 기압, 빠르기 m/s
  const T0=288, T4=1600, CC=1.005, CH=1.15;
  function cycle(pr){
    const tr=p=>T0*(1+(p**(.4/1.4)-1)/.87), T3=tr(pr), P4=pr*.95, T5=T4-CC*(T3-T0)/CH, P5=P4*(1-(1-T5/T4)/.9)**(1.33/.33), T9=T5*(1-.95*(1-P5**(-.33/1.33))), V=Math.sqrt(2*CH*1000*(T5-T9));
    return {T:[T0,tr(1.6),T3,T4,T5,T9],P:[1,1.6,pr,P4,P5,1],V,comp:CC*(T3-T0),turb:CH*(T4-T5),eff:V*V/2000/(CH*(T4-T3))};
  }
  const NAMES=["입구","팬","압축기","연소실","터빈","노즐"], cel=k=>Math.round(k-273);
  const REGION={fan:1,comp:2,burn:3,turb:4,noz:5};
  function engine(S,{fan=84,k=1,hot=0}={}){
    const zc=Math.max(fan,62)+12, B=[], rot=S.a, on=r=>!hot||REGION[r]===hot||(hot===4&&r==="comp"&&S.step===3);
    const D=(id,x,w,R,n,depth,sp,tone,reg)=>B.push(wheelX(id,0,zc,R*k,x,w,{p:n?gearP(n,depth):circleP(),rot:n?mod(rot*sp,TAU):0,tone:on(reg)?tone:""}));
    const SH=(i,a,b)=>B.push(wheelX("sh"+i,0,zc,8*k,a,b-a,{tone:"dark",p:circleP(16)}));
    D("fan",-250,14,fan/k,18,.32,.5,"acc","fan");
    const cs=[60,56,52,48,44].map((R,i)=>[-190+i*32,R]); SH(0,-236,-190);
    cs.forEach(([x,R],i)=>{ D("cp"+i,x,13,R,22,.16,1,"acc","comp"); SH(i+1,x+13,i<4?x+32:-32); });
    D("burn",-32,82,44,0,0,0,"bad","burn"); SH(6,50,66);
    [48,54,60].forEach((R,i)=>{ const x=66+i*32; D("tb"+i,x,13,R,26,.16,1,"sun","turb"); SH(7+i,x+13,i<2?x+32:150); });
    [40,29,17].forEach((R,i)=>D("nz"+i,150+i*20,20,R,0,0,0,"dark","noz"));
    return {B,W:[],L:[],zc,V:[[-250,-fan,zc],[-250,fan,zc],[-250,0,zc+fan],[210,60*k,zc]]};
  }
  const AT={1:[-243,84,"팬"],2:[-126,60,"압축기"],3:[9,44,"연소실"],4:[104,60,"터빈"],5:[180,40,"노즐"]};
  const tags=e=>{ for(const i in AT) e.L.push(i==="3"?{id:"tg3",x:9,y:44,z:e.zc-44,dy:26,text:"연소실"}:{id:"tg"+i,x:AT[i][0],y:0,z:e.zc+AT[i][1],dy:-24,text:AT[i][2]}); return e; };
  const air=(e,x0,x1,tone,ys)=>ys.forEach(y=>e.W.push({tone,arrow:1,over:1,p:[[x0,y,e.zc],[x1,y,e.zc]]}));
  const spinC=()=>ctl(playBtn("spin","돌리기",16));
  const MODE=[["온도","T",v=>num(cel(v))+"℃",v=>v/T4*170],["압력","P",v=>num(v,v<10?1:0)+"기압",v=>v/30*170]];
  const vOut=b=>cycle(30).V/Math.sqrt(1+b);
  return {id:"jet",title:"제트엔진",sub:"공기를 들이마셔 누르고, 태우고, 뒤로 뿜어요.",legend:"지상에서 멈춰 있을 때를 간단한 모델로 계산한 예시예요.",
    init:()=>({step:0,a:0,pr:30,mode:0,sec:3,bp:5}), enter:autoOn,acts:{spin:(S,dt)=>{ S.a+=dt*2.4; return !autoOver(S); }},
    goals:[["뒤로 뿜어 앞으로 가기",0],["압축기와 연소실",2],["터빈이 압축기를 돌려요",3],["구간마다 달라지는 온도와 압력",4],["큰 팬이 좋은 이유",5]],
    hud:S=>{ const c=cycle(S.step===1?S.pr:30), s=S.step; if(s===1) return [["압축비",S.pr+"배",1],["압축 뒤 온도",num(cel(c.T[2]))+"℃",1],["빠르기가 된 열",pct(c.eff),1]]; if(s===2) return [["타기 전",num(cel(c.T[2]))+"℃",0],["탄 뒤",num(cel(c.T[3]))+"℃",1],["압력",num(c.P[2])+" → "+num(c.P[3],1)+"기압",0]];
      if(s===3) return [["터빈이 얻은 일",num(c.turb)+"kJ",1],["압축에 쓴 일",num(c.comp)+"kJ",1]]; if(s===4) return [[NAMES[S.sec]+" 온도",num(cel(c.T[S.sec]))+"℃",S.mode===0],[NAMES[S.sec]+" 압력",num(c.P[S.sec],1)+"기압",S.mode===1]];
      if(s===5) return [["뿜는 공기",num(1+S.bp)+"배",1],["뿜는 빠르기",num(vOut(S.bp))+"m/s",0],["미는 힘",num(Math.sqrt(1+S.bp),1)+"배",1]]; return [["하는 일","공기를 뒤로 뿜기",0],["차례","누르기 → 태우기 → 뿜기",0]]; },
    steps:[
      {n:"한눈에",k:"개념",h:"공기를 뒤로 뿜어 앞으로 가요",legend:"껍데기를 벗기고 부품을 벌려 그린 그림이에요.",
       b:`<p>풍선을 불었다 놓으면 바람이 빠지는 반대쪽으로 날아가요. 제트엔진도 공기를 <b>뒤로 세게 뿜고</b> 그 반작용으로 앞으로 가요.</p><p>왼쪽이 앞이에요. 공기는 왼쪽에서 들어와 오른쪽으로 나가요.</p>`,
       c:spinC,auto:["spin",16],scene:S=>{ const e=tags(engine(S)); air(e,-390,-300,"acc",[-40,0,40]); air(e,225,330,"bad",[-14,14]); return e; }},
      {n:"누르기",k:"직접 해보기",h:"압축기가 공기를 꽉 눌러요",
       b:`<p>날개 달린 원판이 돌며 공기를 밀고, 사이에 고정된 날개가 흐름을 다듬어 <b>압력을 높여요.</b> 뒤로 갈수록 공기가 촘촘해서 통로도 좁아요.</p>`,
       c:S=>ctl(range("몇 배로 누를까요?","pr",S.pr,5,45,1,S.pr+"배","조금","세게")+SP+playBtn("spin","돌리기",16))+`<p>${S.pr<12?"덜 누르면 연료의 열이 뿜는 빠르기로 덜 바뀌어요.":S.pr>38?"세게 누를수록 알뜰하지만 공기가 너무 뜨거워져서 재료가 버티기 어려워요.":"공기를 누르기만 해도 온도가 크게 올라가요. 자전거 펌프가 뜨거워지는 것과 같아요."}</p>`,
       r:`요즘 큰 여객기 엔진은 공기를 40배 넘게 누르기도 해요.`,
       scene:S=>{ const e=engine(S,{hot:2}), b={id:"bar_p",x:60,y:150,z:0,w:64,d:64,h:S.pr*3.4+6,tone:"acc",grow:1}; e.B.push(b); e.L.push(above(b,`${S.pr}기압`,{tone:"sun"}),{id:"cpn",x:-126,y:0,z:e.zc+60,dy:-24,text:"압축기"}); e.V.push([92,180,170]); return e; }},
      {n:"태우기",k:"원리",h:"연소실에서 계속 불타요",
       b:`<p>꽉 눌린 공기에 연료를 뿜어 태워요. 자동차 엔진처럼 펑펑 터지는 게 아니라 <b>불이 꺼지지 않고 계속</b> 타요.</p><p>갇힌 곳이 아니라서 압력은 거의 그대로예요. 대신 뜨거워진 기체가 크게 부풀어 뒤로 빠르게 빠져나가요.</p>`,
       c:spinC,auto:["spin",16],r:`탄 기체의 온도는 터빈 날개를 만든 금속이 녹는 온도보다 높을 때도 많아요. 그래서 날개 속에 찬 공기를 흘려 식혀요.`,
       scene:S=>{ const e=engine(S,{hot:3}); e.W.push({tone:"sun",arrow:1,over:1,p:[[9,0,e.zc+130],[9,0,e.zc+48]]}); e.L.push({id:"fu",x:9,y:0,z:e.zc+130,dy:-18,text:"연료",tone:"sun"},{id:"bn",x:9,y:44,z:e.zc-44,dy:26,text:"연소실"}); return e; }},
      {n:"터빈",k:"원리",h:"터빈이 앞쪽을 돌려 줘요",
       b:`<p>뜨거운 기체가 나가면서 <b>터빈</b>을 바람개비처럼 돌려요. 터빈은 가운데 <b>축</b>으로 앞의 압축기와 이어져 있어요.</p><p>그래서 한번 돌기 시작하면 연료만 넣어 줘도 스스로 계속 돌아요.</p>`,
       c:()=>spinC()+`<p>공기 1kg마다 터빈이 얻은 일과 압축기가 쓴 일이 똑같아요. 남은 에너지는 뒤로 뿜는 데 써요.</p>`,auto:["spin",16],
       scene:S=>{ const e=engine(S,{hot:4}), z=e.zc+96; e.W.push({tone:"sun",arrow:1,over:1,p:[[104,0,e.zc+64],[104,0,z],[-126,0,z],[-126,0,e.zc+66]]}); e.L.push({id:"sh",x:-14,y:0,z,dy:-20,text:"축으로 힘을 전해요",tone:"sun"},{id:"t1",x:104,y:60,z:e.zc-50,dy:26,text:"터빈"},{id:"t2",x:-126,y:60,z:e.zc-50,dy:26,text:"압축기"}); e.V.push([-14,0,z+40]); return e; }},
      {n:"구간별 변화",k:"직접 해보기",h:"어디가 가장 뜨겁고 어디가 가장 눌렸을까요?",
       b:`<p>앞에서 뒤로 가며 온도와 압력이 어떻게 바뀌는지 봐요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","mode",MODE.map(m=>m[0]),S.mode)+SP+picks("구간","sec",NAMES,S.sec))+`<p>${["바깥 공기 그대로예요.","팬이 공기를 살짝 눌러요. 많은 공기를 뒤로 보내는 게 주된 일이에요.","압력이 가장 높은 곳이에요. 눌려서 온도도 꽤 올라갔어요.","온도가 가장 높은 곳이에요. 압력은 아주 조금 줄어요.","기체가 일을 해서 온도와 압력이 함께 떨어져요.",`남은 압력이 모두 빠르기로 바뀌어요. 1초에 ${num(cycle(30).V)}m로 뿜어요.`][S.sec]}</p>`,
       scene:S=>{ const c=cycle(30), m=MODE[S.mode], e=engine(S,{hot:S.sec||-1}), B=c[m[1]].map((v,i)=>({id:"sec"+i,x:-250+i*94,y:160,z:0,w:62,d:56,h:6+m[3](v),tone:i===S.sec?"sun":"",grow:1,hit:["sec",i],delay:i*50})); e.B.push(...B,...B.map((b,i)=>({id:"sn"+i,x:b.x-8,y:224,z:0,w:78,d:42,h:5,top:NAMES[i],ts:18,tone:i===S.sec?"sun":"",hit:["sec",i]}))); e.L.push(above(B[S.sec],m[2](c[m[1]][S.sec]),{tone:"sun"})); return e; }},
      {n:"바이패스",k:"직접 해보기",h:"많은 공기를 천천히 미는 게 이득이에요",legend:"안쪽 엔진이 만든 에너지를 손실 없이 나눠 준다고 보고, 제자리에서 계산했어요.",
       b:`<p>큰 팬이 보낸 공기 대부분은 안쪽을 거치지 않고 <b>바깥으로 돌아</b> 나가요. 안쪽으로 1이 갈 때 바깥으로 가는 양이 <b>바이패스비</b>예요.</p>`,
       c:S=>ctl(range("바이패스비","bp",S.bp,0,12,1,S.bp+" : 1","팬 없음","아주 큰 팬")+SP+playBtn("spin","돌리기",16))+`<p>${S.bp===0?"모든 공기가 안쪽을 지나 아주 빠르게 뿜어져요. 초기 제트엔진이 이랬고, 매우 시끄러웠어요.":S.bp<5?"같은 에너지로 더 많은 공기를 밀어서 힘이 세졌어요.":"연료는 그대로인데 제자리에서 미는 힘이 훨씬 커졌어요. 여객기 엔진의 팬이 큰 이유예요."}</p>`,
       r:`요즘 여객기 엔진의 바이패스비는 대략 5에서 12 사이예요. 아주 빨리 나는 전투기는 훨씬 작은 값을 써요.`,
       scene:S=>{ const k=.72, core=44*k, fan=core*Math.sqrt(1+S.bp)+6, e=engine(S,{fan,k}), v=vOut(S.bp), x1=225+v*.14, y=fan*.8; air(e,225,x1,"bad",[-9,9]); if(S.bp) e.W.push({over:1,arrow:1,tone:"acc thick",p:[[-225,y,e.zc],[x1,y,e.zc]]},{arrow:1,tone:"acc thick",p:[[-225,-y,e.zc],[x1,-y,e.zc]]});
         e.L.push({id:"b1",x:x1,y:0,z:e.zc,dy:-40,text:`${num(v)}m/s`,tone:"mute"},{id:"b2",x:-243,y:0,z:e.zc+fan,dy:-22,text:S.bp?"팬":"작은 앞 원판",tone:"sun"}); if(S.bp) e.L.push({id:"b3",x:40,y,z:e.zc,dy:28,text:`바깥으로 ${S.bp}`}); return e; }}
    ]};
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
