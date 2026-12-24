"use strict";
/* ═════════ 2장 오일러 공식과 회전 ═════════ */

/* 새 부품 셋. 모두 화면을 바로 마주 보게 그려서 각도가 일그러지지 않아요. */
// 그래프 판: svg는 판 가운데를 0,0으로 하는 그림
ART.complex2Board=(w,d,h,o)=>{ const W=2*C*w, H=h+w, r=(dx,dy,fill,st)=>`<rect x="${(-W/2+dx).toFixed(1)}" y="${(-h+dy).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" rx="14" style="fill:${fill};stroke:var(--line-art,#23211d);stroke-width:${st}"/>`;
  return r(7,7,"#93a3b6",2)+r(0,0,"var(--panel)",2.5)+[-W/2+14,W/2-14].map(v=>`<circle cx="${v.toFixed(1)}" cy="${(-h+14).toFixed(1)}" r="4" style="fill:#b7c3d1;stroke-width:1.2"/>`).join("")+`<g transform="translate(0 ${((w-h)/2).toFixed(1)})">${o.svg||""}</g>`; };
// 각도 손잡이: ang(라디안)만큼 시계 반대 방향으로 돌아가요
ART.complex2Knob=(w,d,h,o)=>{ const r=h*.47, cx=0, cy=(w+d)/4-h/2, a=o.ang||0, q=v=>v.toFixed(1), at=(t,k)=>`${q(cx+Math.cos(t)*r*k)} ${q(cy-Math.sin(t)*r*k)}`;
  let s=`<ellipse cx="0" cy="${q(cy+h/2)}" rx="${q(r*.7)}" ry="${q(r*.22)}" style="fill:#93a3b6"/><rect x="-6" y="${q(cy)}" width="12" height="${q(h/2)}" style="fill:#b7c3d1;stroke:var(--line-art,#23211d);stroke-width:1.5"/><circle cx="${q(cx+5)}" cy="${q(cy+5)}" r="${q(r)}" style="fill:#35445f"/><circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:#b7c3d1"/><circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r*.82)}" style="fill:#fff"/>`;
  for(let i=0;i<12;i++) s+=`<path class="i" d="M${at(i*Math.PI/6,.68)}L${at(i*Math.PI/6,.78)}" style="stroke:#35445f;stroke-width:2"/>`;
  return s+`<path class="i" d="M${q(cx)} ${q(cy)}L${at(a,.72)}" style="stroke:var(--acc);stroke-width:5"/><circle cx="${at(a,.72).split(" ")[0]}" cy="${at(a,.72).split(" ")[1]}" r="6" style="fill:var(--sun)"/><circle cx="${q(cx)}" cy="${q(cy)}" r="5" style="fill:#24304a"/>`; };
// 용수철에 달린 추: pos(-1~1)만큼 오른쪽으로 밀려요
ART.complex2Spring=(w,d,h,o)=>{ const W=2*C*w, cy=(w+d)/4-h/2, L=-W/2, mx=(o.pos||0)*W*.26+W*.08, end=mx-28, q=v=>v.toFixed(1); let pts=`${q(L+16)},${q(cy)}`; const n=14;
  for(let i=1;i<n;i++) pts+=` ${q(L+16+(end-L-16)*i/n)},${q(cy+(i%2?-17:17))}`; pts+=` ${q(end)},${q(cy)}`;
  return `<rect x="${q(L)}" y="${q(cy-58)}" width="16" height="96" style="fill:#93a3b6;stroke:var(--line-art,#23211d);stroke-width:2"/><rect x="${q(L)}" y="${q(cy+30)}" width="${q(W)}" height="10" rx="3" style="fill:#d6b27b;stroke:var(--line-art,#23211d);stroke-width:2"/><line x1="${q(W*.08)}" y1="${q(cy-50)}" x2="${q(W*.08)}" y2="${q(cy+30)}" style="stroke:var(--ink3);stroke-width:1.5;stroke-dasharray:5 5"/><polyline points="${pts}" style="fill:none;stroke:var(--ink);stroke-width:3;stroke-linejoin:round"/><rect x="${q(end)}" y="${q(cy-28)}" width="56" height="58" rx="8" style="fill:var(--sun);stroke:var(--line-art,#23211d);stroke-width:2.5"/>`; };
SIZE.complex2Board=[230,230,170]; SIZE.complex2Knob=[60,60,100]; SIZE.complex2Spring=[200,200,110];

const [EXPIMAG,EULERID,TRIGID,PHASOR,SPIRAL]=(()=>{
  const PI=Math.PI, TAU=2*PI, rad=a=>a*PI/180;
  const ACC="var(--acc)", SUN="var(--sun-d)", BAD="var(--bad)", GRN="#3b8152", INK="var(--ink)", MUTE="var(--ink3)", GR="var(--line2)";
  const NOTE="식으로 직접 계산해 반올림한 값이에요.";
  const F=(v,k=2)=>{ const r=Math.round(v*10**k)/10**k; return (r<0?"−":"")+Math.abs(r).toFixed(k); };
  const sg=(v,k=2)=>{ const r=Math.round(v*10**k)/10**k; return (r<0?"− ":"+ ")+Math.abs(r).toFixed(k); };
  const cz=(a,b,k=2)=>`${F(a,k)} ${sg(b,k)}i`;
  const E=t=>`e<sup>${t}</sup>`;
  const P_=(...s)=>s.map(t=>`<p>${t}</p>`).join("");
  const sum=a=>a.reduce((x,y)=>x+y,0);

  /* ── 화면 좌표로 놓기 ── */
  const pos=(sx,sy)=>[sx/(2*C)+sy,-sx/(2*C)+sy];
  const stand=(art,id,sx,sy,o={})=>{ const h=o.h??SIZE[art][2], [cx,cy]=pos(sx,sy+h/2); return part(art,id,cx,cy,o); };
  // 판의 높이는 폭의 0.58배보다 작을 수 없어요 (바닥 마름모의 높이 때문이에요)
  const board=(id,sx,sy,W,H,svg)=>{ const w=W/(2*C); return stand("complex2Board",id,sx,sy,{w,d:w,h:Math.max(H,w+2)-w,svg}); };
  const lab=(id,sx,sy,text,tone="")=>{ const [x,y]=pos(sx,sy); return {id,x,y,z:0,dy:0,text,tone}; };
  const flr=(art,id,sx,sy,o={})=>part(art,id,...pos(sx,sy),o);

  /* ── 판 위에 그리기 ── */
  const q=v=>v.toFixed(1);
  const ln=(a,b,c,d,col=INK,wd=2,dash="")=>`<line x1="${q(a)}" y1="${q(b)}" x2="${q(c)}" y2="${q(d)}" style="stroke:${col};stroke-width:${wd};stroke-linecap:round${dash?";stroke-dasharray:"+dash:""}"/>`;
  const tx=(x,y,t,col=INK,s=15,a="middle")=>`<text x="${q(x)}" y="${q(y)}" font-size="${s}" style="fill:${col};text-anchor:${a}">${t}</text>`;
  const poly=(pts,col=ACC,wd=3,dash="")=>`<polyline points="${pts.map(p=>q(p[0])+","+q(p[1])).join(" ")}" style="fill:none;stroke:${col};stroke-width:${wd};stroke-linejoin:round;stroke-linecap:round${dash?";stroke-dasharray:"+dash:""}"/>`;
  const dot=(x,y,col=SUN,r=7)=>`<circle cx="${q(x)}" cy="${q(y)}" r="${r}" style="fill:${col};stroke:var(--panel);stroke-width:2"/>`;
  const arrow=(a,b,c,d,col=ACC,wd=4)=>{ const L=Math.hypot(c-a,d-b); if(L<3) return dot(c,d,col,4); const g=Math.atan2(d-b,c-a), k=Math.min(13,L*.6), e=[c-Math.cos(g)*k*.7,d-Math.sin(g)*k*.7];
    return ln(a,b,e[0],e[1],col,wd)+`<polygon points="${[[c,d],[c-Math.cos(g-.45)*k,d-Math.sin(g-.45)*k],[c-Math.cos(g+.45)*k,d-Math.sin(g+.45)*k]].map(p=>q(p[0])+","+q(p[1])).join(" ")}" style="fill:${col};stroke:none"/>`; };
  // 복소평면. u는 1의 길이(px)
  const plane=({ox=0,oy=0,u=130,re=1.35,im=1.35,circle=1,ticks=1}={})=>{ const X=v=>ox+v*u, Y=v=>oy-v*u;
    let s=ln(X(-re),oy,X(re),oy,GR,2)+ln(ox,Y(im),ox,Y(-im),GR,2)+tx(X(re)-2,oy-12,"실수",MUTE,13,"end")+tx(ox+8,Y(im)+8,"허수",MUTE,13,"start");
    if(circle) s+=`<circle cx="${q(ox)}" cy="${q(oy)}" r="${q(u)}" style="fill:none;stroke:${MUTE};stroke-width:2"/>`;
    if(ticks) s+=tx(X(1)+10,oy+14,"1",MUTE,13)+tx(X(-1)-13,oy+14,"−1",MUTE,13)+tx(ox-12,Y(1)-9,"i",MUTE,14)+tx(ox-14,Y(-1)+11,"−i",MUTE,14);
    const at=(a,b)=>[X(a),Y(b)], vec=(a,b,col,wd,from=[0,0])=>arrow(X(from[0]),Y(from[1]),X(a),Y(b),col,wd);
    const arc=(a0,a1,r,col=SUN,wd=3)=>poly(seq(61,i=>{ const t=a0+(a1-a0)*i/60; return at(r*Math.cos(t),r*Math.sin(t)); }),col,wd);
    const legs=(a,b)=>ln(X(a),Y(b),X(a),oy,SUN,3,"6 5")+ln(X(a),Y(b),ox,Y(b),GRN,3,"6 5")+ln(ox,oy,X(a),oy,SUN,5)+ln(ox,oy,ox,Y(b),GRN,5);
    return {s,X,Y,at,vec,arc,legs}; };
  // 그래프. 값이 범위를 넘으면 가장자리에 붙여요
  const graph=(x0,y0,W,H,a,b,lo,hi)=>{ const X=v=>x0+(v-a)/(b-a)*W, Y=v=>y0+H-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*H;
    return {X,Y,s:ln(x0,Y(0),x0+W,Y(0),GR,2)+ln(x0,y0,x0,y0+H,GR,2), f:(f,col,wd=3,dash="",n=240)=>poly(seq(n+1,i=>{ const t=a+(b-a)*i/n; return [X(t),Y(f(t))]; }),col,wd,dash)}; };

  const make=(meta,steps)=>({...meta,hud:S=>steps[S.step].hu(S),steps});

  /* ═════════ 1. e의 허수 거듭제곱 ═════════ */
  const L1=(()=>{
    const KQ=[[60,[30,60,120]],[135,[45,135,225]],[270,[90,180,270]],[330,[210,300,330]]];
    const AX=["0","π/2","π","3π/2"], AV=["1","i","−1","−i"], NS=[2,4,8,16,64,256];
    const walk=N=>{ let a=1,b=0; const o=[[1,0]], k=PI/N; for(let i=0;i<N;i++){ [a,b]=[a-b*k,b+a*k]; o.push([a,b]); } return o; };
    const circ=(deg,{id="pl",sx=0,extra="",legs=1,W=400}={})=>{ const t=rad(deg), g=plane({u:135}), a=Math.cos(t), b=Math.sin(t);
      return board(id,sx,0,W,400,g.s+g.arc(0,t,.28)+(legs?g.legs(a,b):"")+g.vec(a,b,ACC,4)+dot(g.X(a),g.Y(b))+extra); };
    const where=d=>d%90===0?["오른쪽 끝, 곧 1","맨 위, 곧 i","왼쪽 끝, 곧 −1","맨 아래, 곧 −i"][(d/90)%4]:["오른쪽 위","왼쪽 위","왼쪽 아래","오른쪽 아래"][Math.floor(d/90)];
    const knobAt=(deg,sx)=>stand("complex2Knob","kn",sx,0,{ang:rad(deg)});
    return make({id:"exp-i-theta",title:"e의 허수 거듭제곱: 원 위를 도는 점",sub:"e^(iθ)는 반지름 1인 원에서 θ만큼 돈 자리예요.",legend:NOTE,key:"오일러 공식 단위원 라디안 cos sin e^(iθ)",
      init:()=>({step:0,th:40,th3:120,qi:0,pk:-1,quarter:0,turn:4,th7:35,n:1}),
      enter:S=>{ S.pk=-1; },
      acts:{spin:(S,dt)=>{ S.th=Math.round(S.th+Math.max(1,dt*60))%360; }, nextq:S=>{ S.qi=(S.qi+1)%KQ.length; S.pk=-1; }},
      goals:[["e^(iθ)가 가리키는 점",0],["각도를 돌리며 읽기",1],["반바퀴와 한 바퀴",4],["크기가 늘 1인 까닭",6],["e와 원이 이어지는 이유",7]]},
    [
      {n:"약속",k:"개념",h:"먼저 약속처럼 받아 둘게요",
       b:P_("e를 ‘i번 곱한다’는 말은 이상하죠. 그래서 먼저 <b>약속</b>으로 읽어요.",`<b>${E("iθ")} = cos θ + i sin θ</b>. 원 위에서 θ만큼 돈 점이에요.`),
       r:"이 식이 <b>오일러 공식</b>이에요. 왜 맞는지는 다음 레슨에서 숫자로 확인해요.",
       hu:()=>[["θ","40°",0],["점",cz(Math.cos(rad(40)),Math.sin(rad(40))),1]],
       scene:()=>{ const g=plane({u:135}), a=Math.cos(rad(40)), b=Math.sin(rad(40)); return {B:[circ(40,{extra:tx(g.X(a/2),g.Y(0)+18,"cos θ",SUN)+tx(g.X(0)-34,g.Y(b),"sin θ",GRN)+tx(g.X(a)+28,g.Y(b)-18,`e<tspan dy="-7" font-size="11">iθ</tspan>`,INK,18)+tx(g.X(.34),g.Y(.12),"θ",SUN,16)})],L:[]}; }},
      {n:"돌리기",k:"직접 해보기",h:"θ를 늘리면 점이 원을 돌아요",
       b:P_("슬라이더를 밀거나 재생을 눌러요. 점은 원을 벗어나지 않고 <b>시계 반대 방향</b>으로 돌아요. 이 원이 <b>단위원</b>이에요."),
       c:S=>ctl(range("각도 θ","th",S.th,0,360,1,S.th+"°","0°","360°")+playBtn("spin","저절로 돌리기",30))+P_(`지금 점은 <b>${where(S.th%360)}</b>${S.th%90?"에 있어요":"이에요"}.`),
       hu:S=>[["θ",S.th+"°",0],["e^(iθ)",cz(Math.cos(rad(S.th)),Math.sin(rad(S.th))),1]],
       scene:S=>({B:[knobAt(S.th,-290),circ(S.th,{sx:40,legs:0})],L:[lab("kl",-290,82,`손잡이 ${S.th}°`,"sun")]})},
      {n:"그림자",k:"직접 해보기",h:"가로는 cos, 세로는 sin이에요",
       b:P_("점을 가로축에 내린 그림자가 <b>실수 부분</b>, 세로축 그림자가 <b>허수 부분</b>이에요. 기둥은 두 값의 크기예요."),
       c:S=>{ const a=Math.cos(rad(S.th3)), b=Math.sin(rad(S.th3)); return ctl(range("각도 θ","th3",S.th3,0,360,15,S.th3+"°","0°","360°"))+P_(`실수 부분은 ${a<-1e-9?"음수라 왼쪽":a>1e-9?"양수라 오른쪽":"0"}, 허수 부분은 ${b<-1e-9?"음수라 아래쪽":b>1e-9?"양수라 위쪽":"0"}이에요. 음수 기둥은 빨갛게 보여요.`); },
       hu:S=>[["cos θ",F(Math.cos(rad(S.th3))),1],["sin θ",F(Math.sin(rad(S.th3))),1]],
       scene:S=>{ const v=[Math.cos(rad(S.th3)),Math.sin(rad(S.th3))], B=v.map((k,i)=>flr("bar","sh"+i,170+i*120,100,{h:Math.max(4,Math.abs(k)*190),w:52,d:46,m:k<-1e-9?"bad":i?"green":"sun"}));
         return {B:[circ(S.th3,{sx:-140,W:360}),...B],L:B.map((b,i)=>lab("sl"+i,170+i*120,i?165:-145,`${i?"sin":"cos"} ${F(v[i])}`,v[i]<-1e-9?"bad":"sun")),V:[[...pos(170,-160),0]]}; }},
      {n:"각도 읽기",k:"직접 해보기",h:"이 점은 몇 도일까요?",
       b:P_("점의 가로, 세로 값을 보고 각도를 골라요. <b>부호</b>가 어느 쪽인지 먼저 알려 줘요."),
       c:S=>{ const [d,o]=KQ[S.qi], pick=S.pk<0?null:o[S.pk]; return ctl(picks("몇 도일까요?","pk",o.map(v=>v+"°"),S.pk)+GAP+act("nextq","다른 점 보기",1))+P_(pick===null?"오른쪽이면 cos가 양수, 위쪽이면 sin이 양수예요.":pick===d?`<b>맞아요.</b> ${d}°에서 cos와 sin이 바로 이 값이에요.`:`<b>아니에요.</b> ${pick}°라면 점이 (${F(Math.cos(rad(pick)))}, ${F(Math.sin(rad(pick)))})에 있어야 해요.`); },
       hu:S=>{ const t=rad(KQ[S.qi][0]); return [["가로(cos)",F(Math.cos(t)),1],["세로(sin)",F(Math.sin(t)),1]]; },
       scene:S=>{ const d=KQ[S.qi][0], t=rad(d), g=plane({u:135}), a=Math.cos(t), b=Math.sin(t), ok=S.pk>=0&&KQ[S.qi][1][S.pk]===d;
         return {B:[board("pl",40,0,400,400,g.s+g.legs(a,b)+g.vec(a,b,ACC,4)+dot(g.X(a),g.Y(b))+(ok?g.arc(0,t,.28)+tx(0,185,`${d}°`,SUN,20):"")),flr("person","me",-250,80,{h:66,m:"violet"})],L:[lab("ask",-250,-20,ok?`${d}°!`:"몇 도?",ok?"ok":"sun")]}; }},
      {n:"네 방향",k:"직접 해보기",h:"e의 iπ/2 거듭제곱은 i예요",
       b:P_("수학에서는 각도를 원둘레 길이인 <b>라디안</b>으로 재요. 반 바퀴 180°가 π, 직각 90°가 π/2예요."),
       c:S=>ctl(picks("θ 고르기","quarter",AX,S.quarter))+P_(`${E("i·"+AX[S.quarter])} = cos ${AX[S.quarter]} + i sin ${AX[S.quarter]} = <b>${AV[S.quarter]}</b>`,["출발점이에요. 아직 돌지 않았어요.","1에서 직각만큼 돌면 i예요. 1에 i를 곱한 것과 같은 자리죠.","반 바퀴를 돌아 −1에 왔어요.","네 번 중 세 번째 직각이에요. 여기서 더 돌면 다시 1이에요."][S.quarter]),
       r:"반지름이 1이라 노란 호의 길이가 θ와 똑같아요. π는 약 3.14예요.",
       hu:S=>[["θ",AX[S.quarter],0],["값",AV[S.quarter],1],["호의 길이",F(S.quarter*PI/2),0]],
       scene:S=>{ const k=S.quarter, g=plane({u:135}), t=k*PI/2, a=Math.cos(t), b=Math.sin(t);
         return {B:[board("pl",40,0,400,400,g.s+g.arc(0,t,1,SUN,7)+g.vec(a,b,ACC,4)+dot(g.X(a),g.Y(b),SUN,9)),knobAt(k*90,-290)],L:[lab("kl",-290,82,`${k*90}° = ${AX[k]}`,"sun")]}; }},
      {n:"한 바퀴",k:"직접 해보기",h:"2π를 돌면 다시 1이에요",
       b:P_(`θ가 2π만큼 늘면 점은 <b>제자리</b>로 와요. 그래서 ${E("i·2π")} = 1이에요. 여러 바퀴도 마찬가지예요.`),
       c:S=>ctl(range("돈 바퀴 수","turn",S.turn,-4,12,1,F(S.turn/4)+"바퀴","거꾸로 1바퀴","3바퀴"))+P_(S.turn%4===0?(S.turn===0?"돌지 않았으니 1이에요.":`딱 ${Math.abs(S.turn/4)}바퀴${S.turn<0?"를 거꾸로":""} 돌았어요. 값은 <b>다시 1</b>이에요.`):`${F(S.turn/4)}바퀴예요. 정수 바퀴가 아니라서 값은 1이 아니에요.`),
       r:"각도만 다르고 같은 점이 되는 것을 <b>주기</b>가 2π라고 해요.",
       hu:S=>[["θ",`${F(S.turn/2,1)}π`,0],["값",cz(Math.cos(S.turn*PI/2),Math.sin(S.turn*PI/2)),1]],
       scene:S=>{ const t=S.turn*PI/2, g=plane({u:125}), a=Math.cos(t), b=Math.sin(t), trail=poly(seq(121,i=>{ const s=t*i/120, r=1+.2*Math.abs(s)/(6*PI); return g.at(r*Math.cos(s),r*Math.sin(s)); }),SUN,3);
         const n=Math.floor(Math.abs(S.turn)/4), B=seq(n,i=>flr("pack","tn"+i,210+i*58,110,{m:S.turn<0?"card":"sun",text:String(i+1)}));
         return {B:[board("pl",-60,0,400,400,g.s+trail+g.vec(a,b,ACC,4)+dot(g.X(a),g.Y(b))),...B],L:[lab("cnt",268,168,n?`꽉 찬 바퀴 ${n}개`:"아직 한 바퀴 전",n?"sun":"mute")],V:[[...pos(360,110),0]]}; }},
      {n:"크기 1",k:"직접 해보기",h:"어느 각도든 크기는 1이에요",
       b:P_("크기는 √(cos²θ + sin²θ)예요. 직각삼각형의 빗변, 곧 <b>반지름</b>이라서 늘 1이에요."),
       c:S=>{ const a=Math.cos(rad(S.th7)), b=Math.sin(rad(S.th7)); return ctl(range("각도 θ","th7",S.th7,0,360,5,S.th7+"°","0°","360°"))+P_(`${F(a*a,3)} + ${F(b*b,3)} = <b>${F(a*a+b*b,3)}</b>. 한쪽이 줄면 다른 쪽이 그만큼 늘어요.`); },
       r:`그래서 어떤 수에 ${E("iθ")}를 곱하면 크기는 그대로이고 <b>돌기만</b> 해요.`,
       hu:S=>[["cos²θ",F(Math.cos(rad(S.th7))**2,3),0],["sin²θ",F(Math.sin(rad(S.th7))**2,3),0],["크기","1",1]],
       scene:S=>{ const t=rad(S.th7), a=Math.cos(t)**2, H=270, y=135, bar=(y0,h,col)=>`<rect x="-34" y="${q(y0)}" width="68" height="${q(Math.max(.1,h))}" style="fill:${col};stroke:var(--line-art,#23211d);stroke-width:2"/>`;
         return {B:[circ(S.th7,{sx:-130,W:380}),board("st",220,0,170,400,bar(y-H*a,H*a,SUN)+bar(y-H,H*(1-a),"#55a66d")+ln(-52,y-H,52,y-H,BAD,3,"7 5")+tx(0,y-H-20,"합 = 1",BAD)+tx(0,y+26,"cos² + sin²",MUTE,14))],L:[]}; }},
      {n:"왜 원일까",k:"직접 해보기",h:"e를 잘게 나눠 곱해 봐요",
       b:P_("calc 앱의 e는 (1 + 1/N)을 N번 곱해 다가가던 수였어요.","1 대신 <b>iπ</b>를 넣고 (1 + iπ/N)을 N번 곱해 봐요."),
       c:S=>{ const w=walk(NS[S.n]).at(-1); return ctl(range("나눈 수 N","n",S.n,0,5,1,NS[S.n],"2","256"))+P_(`끝점은 ${cz(w[0],w[1])}예요. ${S.n<2?"아직 원에서 멀어요.":S.n<4?"원 위쪽 길에 가까워지고 있어요.":"반원을 따라가 <b>−1</b> 근처에 닿아요."}`); },
       r:"한 번 곱할 때마다 <b>지금 위치에 직각</b>으로 조금 움직여요. 그래서 원을 돌아요.",
       hu:S=>{ const w=walk(NS[S.n]).at(-1); return [["N",NS[S.n]+"번",0],["끝점의 크기",F(Math.hypot(...w),3),1]]; },
       scene:S=>{ const N=NS[S.n], g=plane({oy:110,u:85,re:2.4,im:3.4}), w=walk(N); return {B:[board("wk",0,0,460,420,g.s+poly(w.map(v=>g.at(...v)),ACC,3)+(N<=16?w.map(v=>dot(g.X(v[0]),g.Y(v[1]),ACC,5)).join(""):"")+dot(g.X(w.at(-1)[0]),g.Y(w.at(-1)[1]),SUN,8)+dot(g.X(-1),g.Y(0),BAD,5)+tx(g.X(-1),g.Y(0)+32,"목표 −1",BAD,13))],L:[]}; }}
    ]);
  })();

  /* ═════════ 2. 급수로 보기 ═════════ */
  const L2=(()=>{
    const fact=n=>{ let f=1; for(let i=2;i<=n;i++) f*=i; return f; };
    const term=(x,n)=>x**n/fact(n), IP=[[1,0],[0,1],[-1,0],[0,-1]], IN=["1","i","−1","−i"];
    const partial=(x,K)=>{ let a=0,b=0; const pts=[[0,0]]; for(let n=0;n<K;n++){ const t=term(x,n); a+=IP[n%4][0]*t; b+=IP[n%4][1]*t; pts.push([a,b]); } return {a,b,pts}; };
    const ex=(x,K)=>sum(seq(K,n=>term(x,n)));
    const cs=(x,K,odd)=>sum(seq(K,k=>(-1)**k*term(x,2*k+odd)));
    const err=(x,K)=>{ const s=partial(x,K); return Math.hypot(s.a-Math.cos(x),s.b-Math.sin(x)); };
    const small=v=>v>=.0005?F(v,3):v>1e-10?v.toFixed(1-Math.floor(Math.log10(v))):"거의 0";
    const XS=[1,2,3], XN=[1,2,3,PI], XL=["1","2","3","π"];
    const spiralPlot=(x,K,id="sum",W=480)=>{ const g=plane({ox:60,oy:35,u:60,re:2.6,im:2.8,ticks:0}), s=partial(x,K), tx_=Math.cos(x), ty=Math.sin(x); let o=g.s;
      for(let i=0;i<K;i++) o+=g.vec(...s.pts[i+1],i%2?"#3b8152":SUN,3,s.pts[i]);
      return board(id,0,0,W,420,o+`<circle cx="${q(g.X(tx_))}" cy="${q(g.Y(ty))}" r="11" style="fill:none;stroke:${BAD};stroke-width:3"/>`+dot(g.X(s.a),g.Y(s.b),ACC,6)+tx(0,-192,"빨간 고리: cos x + i sin x",BAD,14)); };
    // 실수/허수 항을 한 칸씩 쌓아 보여 줘요
    const ladder=(x,odd)=>{ const t=seq(4,k=>(-1)**k*term(x,2*k+odd)), goal=odd?Math.sin(x):Math.cos(x), g=graph(-190,-160,380,320,0,4.6,-4.5,3.5); let o=g.s, at=0;
      t.forEach((v,k)=>{ const X=g.X(.55+k*.85); o+=arrow(X,g.Y(at),X,g.Y(at+v),v<0?BAD:GRN,9)+tx(X,178,`${k+1}째`,MUTE,13); at+=v; if(k<3) o+=ln(X,g.Y(at),X+g.X(.85)-g.X(0),g.Y(at),MUTE,1.5,"4 4"); });
      const X=g.X(4.05); o+=ln(g.X(0),g.Y(goal),g.X(4.6),g.Y(goal),ACC,2.5,"8 6")+dot(X,g.Y(at),ACC,8)+tx(X,178,"합",ACC,14)+tx(g.X(4.6),g.Y(goal)-13,odd?"sin x":"cos x",ACC,14,"end");
      return {o,at,t,goal}; };
    const rows=(x,odd)=>{ const l=ladder(x,odd), nm=odd?["x","−x³/3!","x⁵/5!","−x⁷/7!"]:["1","−x²/2!","x⁴/4!","−x⁶/6!"]; return table(["항","값"],[...l.t.map((v,k)=>[nm[k],F(v,3)]),["<b>합</b>",`<b>${F(l.at,3)}</b>`]]); };
    const ladderStep=(odd,key,n,h,intro)=>({n,k:"직접 해보기",h,b:P_(intro),
      c:S=>{ const x=XS[S[key]], l=ladder(x,odd); return ctl(picks("x 값","" +key,XS.map(String),S[key]))+rows(x,odd)+P_(`진짜 ${odd?"sin":"cos"} ${x} = ${F(l.goal,3)}. ${Math.abs(l.at-l.goal)<.005?"네 항만으로 거의 같아요.":"x가 커서 네 항으로는 조금 모자라요."}`); },
      hu:S=>{ const l=ladder(XS[S[key]],odd); return [["네 항의 합",F(l.at,3),1],[`진짜 ${odd?"sin":"cos"}`,F(l.goal,3),0]]; },
      scene:S=>({B:[board("ld",0,0,440,420,ladder(XS[S[key]],odd).o)],L:[]})});
    return make({id:"euler-formula",title:"왜 이 공식이 맞을까: 급수로 보기",sub:"e^x, cos, sin을 긴 덧셈으로 쓰면 세 식이 맞물려요.",legend:NOTE,key:"테일러 급수 팩토리얼 오일러 항등식 근사 오차",
      init:()=>({step:0,k1:3,fn:0,k2:2,pw:1,x4:2,k4:4,xr:0,xi:0,xe:3,ke:6,k8:5}),
      enter:S=>{ if(S.step===3) S.k4=Math.min(S.k4,12); },
      acts:{add:S=>{ if(S.k4>=12) return false; S.k4++; if(S.k4>=12) return false; }, redo:S=>{ S.k4=1; }},
      goals:[["덧셈으로 함수 흉내 내기",0],["i의 거듭제곱이 방향을 정해요",2],["항을 더해 원 위에 닿기",3],["cos와 sin의 급수 확인",5],["오일러 항등식",7]]},
    [
      {n:"e의 급수",k:"직접 해보기",h:"덧셈만으로 e의 x 거듭제곱 흉내",
       b:P_(`${E("x")} = 1 + x + x²/2! + x³/3! + …`,"3!은 3×2×1이에요. calc 앱의 다항식 근사와 같은 생각이에요."),
       c:S=>ctl(range("항의 개수","k1",S.k1,1,8,1,S.k1+"개","1개","8개"))+P_(`x = 1에서 합은 <b>${F(ex(1,S.k1),5)}</b>, 진짜 e는 2.71828이에요. ${S.k1<4?"점선과 아직 벌어져 있어요.":"그림 범위에서는 두 선이 거의 겹쳐요."}`),
       r:"이렇게 끝없이 더해 가는 식을 <b>급수</b>라고 해요.",
       hu:S=>[["항",S.k1+"개",0],["x=1에서 합",F(ex(1,S.k1),4),1]],
       scene:S=>{ const g=graph(-200,-170,400,340,-2,2,-1.5,7.5); return {B:[board("g1",0,0,450,400,g.s+g.f(Math.exp,MUTE,6,"9 7")+g.f(x=>ex(x,S.k1),ACC,3)+dot(g.X(1),g.Y(ex(1,S.k1)))+tx(g.X(1),g.Y(0)+16,"x = 1",MUTE,13)+tx(-180,-182,"점선: 진짜  파란 선: 덧셈",MUTE,13,"start"))],L:[]}; }},
      {n:"cos, sin",k:"직접 해보기",h:"cos와 sin도 긴 덧셈이에요",
       b:P_("cos x = 1 − x²/2! + x⁴/4! − …","sin x = x − x³/3! + x⁵/5! − …","cos는 짝수 번째, sin은 홀수 번째만 써요."),
       c:S=>ctl(picks("어느 것?","fn",["cos","sin"],S.fn)+GAP+range("항의 개수","k2",S.k2,1,7,1,S.k2+"개","1개","7개"))+P_(S.k2<3?"가운데 근처만 맞고 멀리서는 크게 벗어나요.":S.k2<6?"맞는 구간이 점점 넓어져요.":"−π에서 π 사이는 거의 완전히 겹쳐요."),
       hu:S=>[["x=2에서 합",F(cs(2,S.k2,S.fn),3),1],["진짜 값",F((S.fn?Math.sin:Math.cos)(2),3),0]],
       scene:S=>{ const g=graph(-210,-140,420,280,-TAU,TAU,-2,2); return {B:[board("g2",0,0,470,340,ln(g.X(0),-140,g.X(0),140,GR,2)+g.s+g.f(S.fn?Math.sin:Math.cos,MUTE,6,"9 7")+g.f(x=>cs(x,S.k2,S.fn),S.fn?GRN:SUN,3)+[[-PI,"−π"],[PI,"π"]].map(([v,t])=>tx(g.X(v),g.Y(0)+15,t,MUTE,13)).join(""))],L:[]}; }},
      {n:"i를 넣기",k:"직접 해보기",h:"x 자리에 ix를 넣으면요?",
       b:P_("(ix)<sup>n</sup> = i<sup>n</sup>x<sup>n</sup>이에요. i<sup>n</sup>은 1, i, −1, −i를 <b>돌아가며</b> 나와요. 항의 방향을 정해요."),
       c:S=>ctl(range("몇 번째 거듭제곱 n","pw",S.pw,0,7,1,S.pw,"0","7"))+P_(`i<sup>${S.pw}</sup> = <b>${IN[S.pw%4]}</b>. ${S.pw%2?"홀수라서 <b>허수</b> 방향 항이에요.":"짝수라서 <b>실수</b> 방향 항이에요."}`),
       hu:S=>[["n",S.pw,0],["i의 n제곱",IN[S.pw%4],1],["방향",["오른쪽","위","왼쪽","아래"][S.pw%4],0]],
       scene:S=>{ const g=plane({u:120}), k=S.pw%4; let o=g.s; IP.forEach(([a,b],i)=>{ o+=g.vec(a,b,i===k?(i%2?GRN:SUN):GR,i===k?7:3); }); o+=g.arc(0,S.pw*PI/2,.3);
         const B=seq(8,n=>flr("bar","pw"+n,170+(n%4)*52,-20+Math.floor(n/4)*120+(n%4)*4,{w:30,d:30,h:n===S.pw?66:24,m:n===S.pw?"acc":n%2?"green":"sun"}));
         return {B:[board("pl",-110,0,360,360,o),...B],L:[lab("s0",250,-106,`n = ${S.pw}, ${IN[k]}`,"sun"),lab("s1",250,160,"아래 줄은 n = 4~7","mute")]}; }},
      {n:"하나씩",k:"직접 해보기",h:"화살표를 이어 붙이면 원에 닿아요",
       b:P_("항 하나가 화살표 하나예요. 노란색은 실수 항, 초록색은 허수 항이에요. <b>끝점</b>이 지금까지의 합이에요."),
       c:S=>ctl(range("x (라디안)","x4",S.x4,1,3,1,S.x4,"1","3")+range("항의 개수","k4",S.k4,1,12,1,S.k4+"개","1개","12개")+playBtn("add","하나씩 더하기",500)+act("redo","1개부터",1))+P_(err(S.x4,S.k4)<.01?"끝점이 빨간 고리 안에 들어왔어요.":"아직 고리에서 떨어져 있어요. 항을 더해 보세요."),
       hu:S=>{ const s=partial(S.x4,S.k4); return [["지금 합",cz(s.a,s.b,3),1],["cos x + i sin x",cz(Math.cos(S.x4),Math.sin(S.x4),3),0]]; },
       scene:S=>({B:[spiralPlot(S.x4,S.k4)],L:[]})},
      ladderStep(0,"xr","실수 부분","실수 항만 모으면 cos예요","짝수 번째 항만 실수예요. 부호가 +, −로 바뀌며 <b>cos의 급수</b>가 그대로 나와요. 하나씩 대조해요."),
      ladderStep(1,"xi","허수 부분","허수 항만 모으면 sin이에요",`홀수 번째 항에서 i를 빼면 <b>sin의 급수</b>예요. 그래서 ${E("ix")} = cos x + i sin x예요.`),
      {n:"오차",k:"직접 해보기",h:"항을 늘리면 오차는 얼마나 줄까?",
       b:P_("오차는 합의 끝점과 진짜 점 사이의 <b>거리</b>예요. 기둥은 항의 개수마다 잰 값이에요. 높이 한 칸은 10배 차이예요."),
       c:S=>{ const x=XS[S.xe-1]; return ctl(range("x","xe",S.xe,1,3,1,x,"1","3")+range("항의 개수","ke",S.ke,2,12,1,S.ke+"개","2개","12개"))+P_(`오차는 <b>${small(err(x,S.ke))}</b>이에요. ${x>1?"x가 클수록 같은 정확도에 항이 더 필요해요.":"x가 작으면 몇 항만으로도 아주 정확해요."}`); },
       r:"팩토리얼이 거듭제곱보다 훨씬 빨리 커져서 뒤쪽 항은 아주 작아져요.",
       hu:S=>[["항",S.ke+"개",0],["오차",small(err(S.xe,S.ke)),1]],
       scene:S=>{ const B=chart(seq(11,i=>Math.log10(err(S.xe,i+2))+10),{sp:44,w:32,d:50,unit:20,id:"er",lag:15,tone:i=>i+2===S.ke?"sun":"acc"}); return {B,L:[above(B[S.ke-2],`${S.ke}개: ${small(err(S.xe,S.ke))}`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"항등식",k:"직접 해보기",h:"e의 iπ 거듭제곱에 1을 더하면 0",
       b:P_("x에 π를 넣어 직접 더해 봐요. 합이 <b>−1</b>에 다가가요. 그래서 합 + 1은 0에 다가가요."),
       c:S=>{ const s=partial(PI,S.k8); return ctl(range("항의 개수","k8",S.k8,1,18,1,S.k8+"개","1개","18개"))+P_(`합 + 1 = <b>${cz(s.a+1,s.b,3)}</b>`,Math.hypot(s.a+1,s.b)<.001?`소수 셋째 자리까지 0이에요. ${E("iπ")} + 1 = 0`:"아직 0이 아니에요. 항을 더 늘려 보세요."); },
       r:"<b>오일러 항등식</b>이에요. e, i, π, 1, 0이 한 줄에 모여요.",
       hu:S=>{ const s=partial(PI,S.k8); return [["항",S.k8+"개",0],["0까지 거리",small(Math.hypot(s.a+1,s.b)),1]]; },
       scene:S=>({B:[spiralPlot(PI,S.k8,"sum",470)],L:[]})}
    ]);
  })();

  /* ═════════ 3. 삼각함수 공식 ═════════ */
  const L3=(()=>{
    const cis=d=>[Math.cos(rad(d)),Math.sin(rad(d))], mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
    const AS=[30,45,60], two=(a,b,{sx=0,u=135,extra="",id="pl",W=400}={})=>{ const g=plane({u}), A=cis(a), B=cis(b), Z=mul(A,B);
      return board(id,sx,0,W,400,g.s+g.arc(0,rad(a),.3,SUN,4)+g.arc(rad(a),rad(a+b),.42,GRN,4)+g.vec(...A,SUN,3)+g.vec(...B,GRN,3)+g.vec(...Z,ACC,5)+tx(g.X(A[0]*1.17),g.Y(A[1]*1.17),"a",SUN,17)+tx(g.X(B[0]*.72)-4,g.Y(B[1]*.72)-10,"b",GRN,17)+tx(g.X(Z[0]*1.19),g.Y(Z[1]*1.19),"a+b",ACC,15)+extra); };
    // 부호 있는 기둥
    const cols=(vals,names,colors,hi=1.1)=>{ const g=graph(-190,-135,380,270,0,vals.length,-hi,hi); return g.s+vals.map((v,i)=>{ const x=g.X(i+.5)-24, y=Math.min(g.Y(v),g.Y(0)); return `<rect x="${q(x)}" y="${q(y)}" width="48" height="${q(Math.max(2,Math.abs(g.Y(v)-g.Y(0))))}" style="fill:${colors[i]};stroke:var(--line-art,#23211d);stroke-width:2"/>`+tx(x+24,v<0?y+Math.abs(g.Y(v)-g.Y(0))+16:y-13,F(v),INK,14)+tx(x+24,167,names[i],MUTE,13); }).join(""); };
    const LINES=["(cos a + i sin a)(cos b + i sin b)","= cos a cos b + i cos a sin b","　+ i sin a cos b + i² sin a sin b","= (cos a cos b − sin a sin b)","　+ i (sin a cos b + cos a sin b)"];
    const POW=[[[.5,0],[.5,2]],[[.75,1],[.25,3]],[[.375,0],[.5,2],[.125,4]]], POWT=["(1 + cos 2θ) / 2","(3 cos θ + cos 3θ) / 4","(3 + 4 cos 2θ + cos 4θ) / 8"];
    return make({id:"trig-from-exp",title:"삼각함수 공식을 한 줄로",sub:"지수끼리 곱하면 각도가 더해져요. 공식은 거기서 나와요.",legend:NOTE,key:"덧셈정리 두 배 각 배각 공식 거듭제곱",
      init:()=>({step:0,a:40,b:30,a2:50,b2:70,a3:30,b3:60,ln:1,as:1,bs:0,th6:35,th7:50,pn:0,th8:40}),
      acts:{line:S=>{ S.ln=S.ln>=LINES.length?1:S.ln+1; }},
      goals:[["각도는 그냥 더할 수 없어요",0],["곱하면 각도가 더해지는 까닭",2],["덧셈 공식 유도하기",3],["두 배 각 공식",5],["거듭제곱을 여러 각의 합으로",7]]},
    [
      {n:"함정",k:"직접 해보기",h:"cos(a+b)는 cos a + cos b일까?",
       b:P_("두 각을 더한 cos 값은 어떻게 구할까요? geom 앱의 삼각함수를 떠올리며 먼저 <b>그냥 더하기</b>를 시험해요."),
       c:S=>ctl(range("각 a","a",S.a,0,90,5,S.a+"°","0°","90°")+range("각 b","b",S.b,0,90,5,S.b+"°","0°","90°"))+P_(`cos a + cos b = <b>${F(cis(S.a)[0]+cis(S.b)[0])}</b><br>cos(a+b) = <b>${F(cis(S.a+S.b)[0])}</b>`,"두 값이 달라요. 각도 더하기에는 다른 규칙이 필요해요."),
       hu:S=>[["그냥 더한 값",F(cis(S.a)[0]+cis(S.b)[0]),0],["cos(a+b)",F(cis(S.a+S.b)[0]),1]],
       scene:S=>{ const v=[cis(S.a)[0],cis(S.b)[0],cis(S.a)[0]+cis(S.b)[0],cis(S.a+S.b)[0]]; return {B:[board("co",0,0,430,400,cols(v,["cos a","cos b","더한 값","cos(a+b)"],[SUN,"#55a66d",BAD,ACC],2.3))],L:[]}; }},
      {n:"곱하기",k:"직접 해보기",h:"곱셈 한 번이면 각도가 더해져요",
       b:P_("지수끼리 곱하면 지수를 더하죠.",`<b>${E("ia")} · ${E("ib")} = ${E("i(a+b)")}</b>`,"직접 복소수로 곱해 확인해요."),
       c:S=>{ const Z=mul(cis(S.a2),cis(S.b2)); return ctl(range("각 a","a2",S.a2,0,180,5,S.a2+"°","0°","180°")+range("각 b","b2",S.b2,0,180,5,S.b2+"°","0°","180°"))+P_(`곱: <b>${cz(...Z)}</b><br>각 ${S.a2+S.b2}°의 점: <b>${cz(...cis(S.a2+S.b2))}</b>`); },
       hu:S=>[["a + b",S.a2+S.b2+"°",1],["곱의 크기","1.00",0]],
       scene:S=>({B:[two(S.a2,S.b2,{sx:40}),stand("complex2Knob","k1",-290,-80,{ang:rad(S.a2)}),stand("complex2Knob","k2",-290,80,{ang:rad(S.b2)})],L:[lab("l1",-290,-8,`a = ${S.a2}°`,"sun"),lab("l2",-290,154,`b = ${S.b2}°`,"mute")]})},
      {n:"왜 돌까",k:"직접 해보기",h:"곱하기가 돌리기인 까닭",
       b:P_(`z에 cos b + i sin b를 곱하면 <b>분배법칙</b>으로 둘로 나뉘어요.`,"z를 cos b배 한 것과, z를 직각 돌린 <b>iz</b>를 sin b배 한 것의 합이에요."),
       c:S=>ctl(range("돌릴 각 b","b3",S.b3,0,180,5,S.b3+"°","0°","180°"))+P_(`cos b = ${F(cis(S.b3)[0])}, sin b = ${F(cis(S.b3)[1])}. 두 화살표는 <b>직각</b>이라 끝점은 z에서 b만큼 돈 원 위의 점이에요.`),
       r:"이 그림은 a가 몇 도든 같아요. 그래서 곱하기는 각도 더하기예요.",
       hu:S=>[["z의 각",S.a3+"°",0],["곱한 뒤의 각",S.a3+S.b3+"°",1]],
       scene:S=>{ const g=plane({u:135}), z=cis(S.a3), iz=cis(S.a3+90), [c,s]=cis(S.b3), m=[z[0]*c,z[1]*c], e=[m[0]+iz[0]*s,m[1]+iz[1]*s];
         return {B:[board("pl",0,0,420,420,g.s+g.vec(...z,GR,4)+g.vec(...iz,GR,4)+tx(g.X(z[0]*1.15),g.Y(z[1]*1.15),"z",INK,17)+tx(g.X(iz[0]*1.15),g.Y(iz[1]*1.15),"iz",INK,17)+g.arc(rad(S.a3),rad(S.a3+S.b3),.35)+g.vec(...m,SUN,5)+g.vec(...e,GRN,5,m)+g.vec(...e,ACC,3)+dot(g.X(e[0]),g.Y(e[1]),ACC,7)+tx(-150,170,"노랑: (cos b)z",SUN,14)+tx(-150,190,"초록: (sin b)iz",GRN,14))],L:[]}; }},
      {n:"전개",k:"직접 해보기",h:"한 줄씩 펼치면 공식이 나와요",
       b:P_("공식을 외우지 않아도 돼요. 괄호를 풀고 <b>i² = −1</b>만 쓰면 돼요. 단추를 눌러 한 줄씩 가요."),
       c:S=>ctl(act("line",S.ln>=LINES.length?"처음부터":"다음 줄"))+`<p class="sentence">${LINES.slice(0,S.ln).join("<br>")}</p>`+(S.ln>=LINES.length?P_("실수 부분이 <b>cos(a+b)</b>, 허수 부분이 <b>sin(a+b)</b>예요."):""),
       hu:S=>[["읽은 줄",`${S.ln} / ${LINES.length}`,1],["a, b","45°, 30°",0]],
       scene:S=>{ const A=cis(45), B=cis(30), full=S.ln>=4, v=[A[0]*B[0],-A[1]*B[1],A[1]*B[0],A[0]*B[1]];
         const shown=S.ln<2?[0,0,0,0]:S.ln<3?[v[0],0,0,v[3]]:[v[0],v[1],v[2],v[3]];
         return {B:[board("co",0,0,430,400,cols(shown,["cos·cos",full?"−sin·sin":"i²·sin·sin","sin·cos","cos·sin"],[SUN,SUN,"#55a66d","#55a66d"])+tx(-95,-180,"실수",SUN,16)+tx(95,-180,"허수","#3b8152",16)+ln(0,-190,0,150,MUTE,1.5,"5 5"))],L:[]}; }},
      {n:"빼기 공식",k:"직접 해보기",h:"b를 −b로 바꾸면 빼기 공식",
       b:P_("sin(−b) = −sin b라서 부호 하나만 바뀌어요.","cos(a−b) = cos a cos b <b>+</b> sin a sin b","익숙한 각으로 새 값을 만들어요."),
       c:S=>{ const a=AS[S.as], b=AS[S.bs], v=cis(a)[0]*cis(b)[0]+cis(a)[1]*cis(b)[1]; return ctl(picks("a","as",AS.map(v=>v+"°"),S.as)+GAP+picks("b","bs",AS.map(v=>v+"°"),S.bs))+P_(`${F(cis(a)[0],3)}×${F(cis(b)[0],3)} + ${F(cis(a)[1],3)}×${F(cis(b)[1],3)} = <b>${F(v,3)}</b>`,`cos ${a-b}°를 바로 계산해도 ${F(cis(a-b)[0],3)}이에요.`); },
       hu:S=>[["a − b",AS[S.as]-AS[S.bs]+"°",0],["cos(a−b)",F(cis(AS[S.as]-AS[S.bs])[0],3),1]],
       scene:S=>{ const a=AS[S.as], b=AS[S.bs], g=plane({u:135}), A=cis(a), Bm=cis(-b), Z=cis(a-b);
         return {B:[board("pl",0,0,420,420,g.s+g.arc(0,rad(a),.3,SUN,4)+g.arc(0,rad(-b),.45,GRN,4)+g.vec(...A,SUN,3)+g.vec(...Bm,GRN,3)+g.vec(...Z,ACC,5)+ln(g.X(Z[0]),g.Y(Z[1]),g.X(Z[0]),g.Y(0),ACC,2,"5 5")+tx(-150,-190,`노랑 a = ${a}°`,SUN,14)+tx(-150,170,`초록 −b = −${b}°`,GRN,14)+tx(150,170,`파랑 ${a-b}°`,ACC,14))],L:[]}; }},
      {n:"두 배 각",k:"직접 해보기",h:"제곱하면 2θ 공식이 나와요",
       b:P_("(cos θ + i sin θ)² = cos 2θ + i sin 2θ","왼쪽을 펼치면 <b>cos 2θ = cos²θ − sin²θ</b>, <b>sin 2θ = 2 sin θ cos θ</b>예요."),
       c:S=>{ const [c,s]=cis(S.th6); return ctl(range("각 θ","th6",S.th6,0,180,5,S.th6+"°","0°","180°"))+table(["","펼친 값","바로 계산"],[["cos 2θ",F(c*c-s*s),F(cis(2*S.th6)[0])],["sin 2θ",F(2*s*c),F(cis(2*S.th6)[1])]]); },
       hu:S=>[["θ",S.th6+"°",0],["2θ",2*S.th6+"°",1]],
       scene:S=>{ const [c,s]=cis(S.th6); return {B:[two(S.th6,S.th6,{sx:-120,W:370}),board("co",220,0,200,400,(()=>{ const g=graph(-75,-135,150,270,0,2,-1.1,1.1); return g.s+[c*c-s*s,2*s*c].map((v,i)=>{ const x=g.X(i+.5)-20; return `<rect x="${q(x)}" y="${q(Math.min(g.Y(v),g.Y(0)))}" width="40" height="${q(Math.max(2,Math.abs(g.Y(v)-g.Y(0))))}" style="fill:${i?"#55a66d":SUN};stroke:var(--line-art,#23211d);stroke-width:2"/>`+tx(x+20,165,i?"sin 2θ":"cos 2θ",MUTE,13); }).join(""); })())],L:[]}; }},
      {n:"cos 꺼내기",k:"직접 해보기",h:"위아래 짝을 더하면 cos만 남아요",
       b:P_(`${E("iθ")}와 ${E("−iθ")}는 위아래 <b>켤레</b>예요. 더하면 허수가 지워져요.`,`cos θ = (${E("iθ")} + ${E("−iθ")}) / 2`),
       c:S=>ctl(range("각 θ","th7",S.th7,0,180,5,S.th7+"°","0°","180°"))+P_(`두 점을 더하면 <b>${F(2*cis(S.th7)[0])}</b>, 반으로 나누면 <b>${F(cis(S.th7)[0])}</b> = cos θ예요.`),
       r:"빼서 2i로 나누면 sin θ가 나와요. 복소수 안에서 두 함수를 꺼내는 방법이에요.",
       hu:S=>[["두 점의 합",F(2*cis(S.th7)[0]),0],["cos θ",F(cis(S.th7)[0]),1]],
       scene:S=>{ const g=plane({u:115,re:2.1}), A=cis(S.th7), B=cis(-S.th7);
         return {B:[board("pl",0,0,540,340,g.s+g.vec(...A,SUN,4)+g.vec(...B,GRN,4)+g.vec(2*A[0],0,GRN,3,A)+dot(g.X(2*A[0]),g.Y(0),ACC,8)+dot(g.X(A[0]),g.Y(0),BAD,6)+tx(g.X(A[0]*1.2),g.Y(A[1]*1.2)-6,"θ",SUN,16)+tx(g.X(B[0]*1.2),g.Y(B[1]*1.2)+6,"−θ",GRN,16)+tx(-190,135,"파란 점: 합",ACC,14)+tx(-190,155,"빨간 점: 합의 절반",BAD,14))],L:[]}; }},
      {n:"거듭제곱",k:"직접 해보기",h:"cos의 거듭제곱을 펴 봐요",
       b:P_(`((${E("iθ")} + ${E("−iθ")}) / 2)<sup>n</sup>을 펼치고 짝끼리 묶으면, 거듭제곱이 <b>여러 각의 cos 합</b>이 돼요.`),
       c:S=>{ const n=S.pn+2, t=rad(S.th8); return ctl(picks("몇 제곱?","pn",["cos²θ","cos³θ","cos⁴θ"],S.pn)+GAP+range("각 θ","th8",S.th8,0,180,5,S.th8+"°","0°","180°"))+P_(`= <b>${POWT[S.pn]}</b>`,`왼쪽 ${F(Math.cos(t)**n,3)}, 오른쪽 ${F(sum(POW[S.pn].map(([c,k])=>c*Math.cos(k*t))),3)}. 같아요.`); },
       hu:S=>[["제곱 수",S.pn+2,0],["값",F(Math.cos(rad(S.th8))**(S.pn+2),3),1]],
       scene:S=>{ const g=graph(-210,-150,420,300,0,PI,-1.15,1.15), n=S.pn+2, t=rad(S.th8), col=[SUN,GRN,BAD]; let o=g.s+POW[S.pn].map(([c,k],i)=>g.f(x=>c*Math.cos(k*x),col[i],2,"6 5")).join("")+g.f(x=>Math.cos(x)**n,ACC,4)+ln(g.X(t),-150,g.X(t),150,MUTE,1.5)+dot(g.X(t),g.Y(Math.cos(t)**n),ACC,7)+tx(g.X(0),170,"0°",MUTE,13)+tx(g.X(PI),170,"180°",MUTE,13,"end");
         return {B:[board("g",0,0,470,390,o+tx(10,-175,"점선: 여러 각의 조각, 파란 선: 합",MUTE,13))],L:[]}; }}
    ]);
  })();

  /* ═════════ 4. 위상자 ═════════ */
  const L4=(()=>{
    const wave=(A,ph)=>t=>A*Math.sin(t+ph);
    // 왼쪽 화살표 + 오른쪽 파. list=[[크기, 위상(라디안), 색, 점선]]
    const both=list=>{ const u=62, ox=-205, g=graph(-55,-136,330,272,0,2*TAU,-2.2,2.2); let o=ln(ox-135,0,ox+135,0,GR,2)+ln(ox,-135,ox,135,GR,2)+g.s;
      for(const [A,ph,col,dash] of list){ const x=ox+A*u*Math.cos(ph), y=-A*u*Math.sin(ph);
        o+=(dash?ln(ox,0,x,y,col,3,"6 6")+dot(x,y,col,5):arrow(ox,0,x,y,col,4))+g.f(wave(A,ph),col,dash?4:3,dash?"8 6":""); }
      return board("wv",0,0,640,340,o+tx(ox,154,"화살표",MUTE,13)+tx(110,154,"시간 →",MUTE,13)); };
    const add=(A,a,B,b)=>{ const x=A*Math.cos(a)+B*Math.cos(b), y=A*Math.sin(a)+B*Math.sin(b); return {x,y,r:Math.hypot(x,y),ph:Math.hypot(x,y)<1e-9?0:Math.atan2(y,x)}; };
    const deg=r=>Math.round(r*180/PI);
    const QZ=[[2,90,[[2,90],[1,90],[2,0]]],[1,180,[[1,0],[1,180],[2,180]]],[1.5,30,[[1.5,-30],[1,30],[1.5,30]]]], ORD=[0,2,1];
    return make({id:"phasor",title:"위상자: 도는 화살표로 파도를 읽기",sub:"사인 파는 도는 화살표의 그림자예요. 파를 더할 땐 화살표를 더해요.",legend:NOTE,key:"phasor 위상 진폭 교류 전압 상쇄 맥놀이 사인",
      init:()=>({step:0,f:1,tm:12,A:1,ph:0,d3:3,A4:3,B4:2,d5:3,B6:10,d6:2,df:2,t7:10,qz:0,an:-1}),
      enter:S=>{ S.an=-1; },
      acts:{run:(S,dt)=>{ S.tm=(Math.round(S.tm+Math.max(1,dt*25)))%101; }, nextz:S=>{ S.qz=(S.qz+1)%QZ.length; S.an=-1; }},
      goals:[["파는 화살표의 그림자",0],["크기와 위상 맞추기",1],["파 더하기 = 화살표 더하기",2],["지워지는 조건",5],["파에서 크기와 위상 읽기",7]]},
    [
      {n:"그림자",k:"직접 해보기",h:"도는 화살표의 높이가 파예요",
       b:P_("화살표를 돌리며 <b>높이</b>만 시간에 따라 적으면 사인 파가 돼요. 빨리 돌릴수록 파가 촘촘해져요."),
       c:S=>ctl(range("회전 속도","f",S.f,1,3,1,S.f+"배","느리게","빠르게")+range("시간","tm",S.tm,0,100,1,S.tm+"%","처음","끝")+playBtn("run","시간 흘리기",40))+P_(`화살표는 <b>${2*S.f}바퀴</b> 돌아요. 점과 끝의 높이가 같아요.`),
       r:"이 빠르기인 <b>진동수</b>가 소리 높낮이를 정해요.",
       hu:S=>[["돈 각도",Math.round(S.tm/100*720*S.f)+"°",0],["높이",F(1.6*Math.sin(S.tm/100*2*TAU*S.f)),1]],
       scene:S=>{ const t=S.tm/100*2*TAU, k=S.f, u=62, ox=-205, g=graph(-55,-135,330,270,0,2*TAU,-2.2,2.2), a=t*k, tip=[1.6*Math.cos(a),1.6*Math.sin(a)];
         return {B:[board("wv",0,0,640,340,ln(ox-135,0,ox+135,0,GR,2)+ln(ox,-135,ox,135,GR,2)+`<circle cx="${ox}" cy="0" r="${q(1.6*u)}" style="fill:none;stroke:${MUTE};stroke-width:2"/>`+g.s+g.f(x=>1.6*Math.sin(k*x),ACC,3,"",320)+arrow(ox,0,ox+tip[0]*u,-tip[1]*u,ACC,4)+ln(ox+tip[0]*u,-tip[1]*u,g.X(t),g.Y(tip[1]),SUN,2,"5 5")+dot(g.X(t),g.Y(tip[1]))+tx(ox,154,"화살표",MUTE,13)+tx(110,154,"시간 →",MUTE,13))],L:[]}; }},
      {n:"맞추기",k:"직접 해보기",h:"크기와 위상으로 파를 맞춰요",
       b:P_("화살표 길이가 파의 <b>크기</b>, 시작할 때의 각도가 <b>위상</b>이에요. 빨간 점선 파에 내 파를 겹쳐 보세요."),
       c:S=>{ const ok=S.A===3&&S.ph===2; return ctl(range("크기","A",S.A,1,4,1,F(S.A/2,1),"0.5","2")+range("위상","ph",S.ph,-5,6,1,S.ph*30+"°","−150°","180°"))+P_(ok?"<b>딱 겹쳤어요.</b> 크기 1.5, 위상 60°였어요.":S.A!==3?`높이가 달라요. 크기를 ${S.A<3?"키워":"줄여"} 보세요.`:"높이는 맞아요. 이제 좌우 위치를 맞춰 보세요."); },
       hu:S=>[["내 크기",F(S.A/2,1),0],["내 위상",S.ph*30+"°",1]],
       scene:S=>({B:[both([[S.A/2,rad(S.ph*30),ACC],[1.5,rad(60),BAD,1]])],L:[]})},
      {n:"더하기",k:"직접 해보기",h:"파를 더할 땐 화살표를 이어요",
       b:P_("진동수가 같은 두 파는 함께 돌아서 <b>사이 각</b>이 그대로예요. 그래서 화살표를 이어 붙인 것이 합의 화살표예요."),
       c:S=>{ const d=S.d3*30, z=add(1,0,1,rad(d)); return ctl(range("둘째 파의 위상","d3",S.d3,0,6,1,d+"°","0°","180°"))+P_(`크기 1인 파 둘의 합은 크기 <b>${F(z.r)}</b>${z.r<.005?"예요. 완전히 지워졌어요.":`, 위상 <b>${deg(z.ph)}°</b>예요.`}`); },
       r:"이 화살표를 <b>위상자</b>라고 해요. 시작 순간의 화살표만 더하면 돼요.",
       hu:S=>{ const z=add(1,0,1,rad(S.d3*30)); return [["합의 크기",F(z.r),1],["합의 위상",z.r<.005?"–":deg(z.ph)+"°",0]]; },
       scene:S=>{ const a=rad(S.d3*30), z=add(1,0,1,a), u=62, ox=-205, g=graph(-55,-136,330,272,0,2*TAU,-2.2,2.2), tip=[z.x*u,-z.y*u];
         return {B:[board("wv",0,0,640,340,ln(ox-135,0,ox+135,0,GR,2)+ln(ox,-135,ox,135,GR,2)+g.s+arrow(ox,0,ox+u,0,SUN,4)+arrow(ox+u,0,ox+tip[0],tip[1],GRN,4)+arrow(ox,0,ox+tip[0],tip[1],ACC,4)+g.f(wave(1,0),SUN,2,"7 5")+g.f(wave(1,a),GRN,2,"7 5")+g.f(t=>Math.sin(t)+Math.sin(t+a),ACC,4)+tx(ox,154,"화살표",MUTE,13)+tx(110,154,"점선: 두 파, 파랑: 합",MUTE,13))],L:[]}; }},
      {n:"성분 계산",k:"직접 해보기",h:"직각인 두 파는 피타고라스로",
       b:P_("하나는 위상 0°(가로), 하나는 90°(세로)예요. 합의 크기는 <b>√(A² + B²)</b>, 위상은 가로에서 잰 각이에요."),
       c:S=>{ const z=add(S.A4,0,S.B4,PI/2); return ctl(range("A (위상 0°)","A4",S.A4,1,4,1,S.A4,"1","4")+range("B (위상 90°)","B4",S.B4,1,4,1,S.B4,"1","4"))+P_(`크기 √(${S.A4}² + ${S.B4}²) = <b>${F(z.r)}</b>`,`위상 tan⁻¹(${S.B4}/${S.A4}) = <b>${F(z.ph*180/PI,1)}°</b>`); },
       hu:S=>{ const z=add(S.A4,0,S.B4,PI/2); return [["합의 크기",F(z.r),1],["합의 위상",F(z.ph*180/PI,1)+"°",1]]; },
       scene:S=>{ const u=68, z=add(S.A4,0,S.B4,PI/2), ox=-150, oy=140, X=ox+S.A4*u, Y=oy-S.B4*u;
         return {B:[board("tri",0,0,460,420,ln(ox-20,oy,ox+4.4*u,oy,GR,2)+ln(ox,oy+20,ox,oy-4.7*u,GR,2)+arrow(ox,oy,X,oy,SUN,5)+arrow(X,oy,X,Y,GRN,5)+arrow(ox,oy,X,Y,ACC,5)+poly([[X-14,oy],[X-14,oy-14],[X,oy-14]],MUTE,2)+tx((ox+X)/2,oy+20,`A = ${S.A4}`,SUN)+tx(X+10,(oy+Y)/2,`B = ${S.B4}`,GRN,15,"start")+tx((ox+X)/2-30,(oy+Y)/2-16,F(z.r),ACC,18))],L:[]}; }},
      {n:"교류 전압",k:"직접 해보기",h:"30V와 40V를 합치면 70V일까?",
       b:P_("같은 진동수의 교류 전압 둘을 한 줄로 이어요. 최댓값은 30V와 40V예요. <b>위상 차</b>에 따라 합이 달라져요."),
       c:S=>{ const d=S.d5*30, z=add(30,0,40,rad(d)); return ctl(range("위상 차","d5",S.d5,0,6,1,d+"°","0°","180°"))+P_(`합의 최댓값은 <b>${F(z.r,1)}V</b>예요. ${S.d5===0?"위상이 같을 때만 그냥 더한 70V예요.":S.d5===6?"반대라서 40 − 30 = 10V만 남아요.":S.d5===3?"직각이면 √(30² + 40²) = 50V예요.":"70V와 10V 사이의 값이에요."}`); },
       r:"전력 회로에서는 전압과 전류를 이런 위상자로 그려 계산해요.",
       hu:S=>[["그냥 더하면","70V",0],["실제 최댓값",F(add(30,0,40,rad(S.d5*30)).r,1)+"V",1]],
       scene:S=>{ const a=rad(S.d5*30), z=add(30,0,40,a), a1=flr("chip","v1",-260,-20,{m:"sun",text:"30V",fs:22}), a2=flr("chip","v2",-150,90,{m:"green",text:"40V",fs:22}), m=flr("monitor","sc",120,40,{w:280,d:90,h:210,data:seq(81,i=>{ const t=i/80*2*TAU; return .5+(30*Math.sin(t)+40*Math.sin(t+a))/150; })});
         return {B:[a1,a2,m],L:[lab("a1",-260,-90,"위상 0°","sun"),lab("a2",-150,150,`위상 ${S.d5*30}°`,"mute"),lab("sum",120,-200,`합 ${F(z.r,1)}V`,"sun")],W:[{...link(a1,m,{turn:"x"}),flow:go2(2)},{...link(a2,m,{turn:"x"}),flow:go2(2,"green")}]}; }},
      {n:"지우기",k:"직접 해보기",h:"반대 위상이면 파가 지워져요",
       b:P_("소음에 <b>거꾸로 된 파</b>를 더하면 조용해질 수 있어요. 크기 1인 소음을 지워 보세요."),
       c:S=>{ const z=add(1,0,S.B6/10,rad(S.d6*30)); return ctl(range("지우는 파의 크기","B6",S.B6,0,20,1,F(S.B6/10,1),"0","2")+range("위상","d6",S.d6,0,12,1,S.d6*30+"°","0°","360°"))+P_(z.r<.005?"<b>완전히 지워졌어요.</b> 크기가 같고 위상이 180° 반대예요.":z.r<1?`남은 크기 ${F(z.r)}. 줄었지만 아직 들려요.`:z.r>1.005?`남은 크기 ${F(z.r)}. 오히려 더 커졌어요!`:`남은 크기 ${F(z.r)}. 소음이 그대로예요.`); },
       r:"소음 제거 이어폰도 이 원리를 써요. 빠르게 변하는 높은 소리는 맞추기 더 어려워요.",
       hu:S=>[["소음","1.00",0],["남은 크기",F(add(1,0,S.B6/10,rad(S.d6*30)).r),1]],
       scene:S=>{ const a=rad(S.d6*30), B=S.B6/10, z=add(1,0,B,a), k=part("person","ear",...pos(250,120),{h:74,m:"acc"}), sp=flr("phone","sp",-270,120,{w:56,d:34,h:96,icon:"bell"});
         const g=graph(-200,-110,400,220,0,2*TAU,-3.1,3.1);
         return {B:[sp,board("cx",0,-60,450,260,g.s+g.f(wave(1,0),BAD,2,"7 5")+g.f(wave(B,a),GRN,2,"7 5")+g.f(t=>Math.sin(t)+B*Math.sin(t+a),ACC,4)),k],L:[lab("sp",-270,190,"소음","bad"),lab("ear",250,166,z.r<.005?"조용해요":z.r<1?"조금 들려요":"시끄러워요",z.r<.005?"ok":z.r<1?"sun":"bad")]}; }},
      {n:"다른 진동수",k:"직접 해보기",h:"진동수가 다르면 커졌다 작아져요",
       b:P_("10Hz와 조금 다른 파를 더해요. 두 화살표의 <b>사이 각이 계속 변해서</b> 합의 크기도 출렁여요."),
       c:S=>{ const d=Math.round(360*S.df*S.t7/100)%360; return ctl(range("진동수 차","df",S.df,0,3,1,S.df+"Hz","0Hz","3Hz")+range("시각","t7",S.t7,0,100,1,F(S.t7/100)+"초","0초","1초"))+P_(S.df?`지금 사이 각은 <b>${d}°</b>예요. 1초에 ${S.df}번 커졌다 작아져요.`:"사이 각이 늘 0°라서 크기가 2로 일정해요."); },
       r:"이 출렁임을 <b>맥놀이</b>라고 해요. 악기를 조율할 때 귀로 들어요. 위상자 하나로 합치기는 같은 진동수일 때만 돼요.",
       hu:S=>{ const d=TAU*S.df*S.t7/100; return [["사이 각",Math.round(d*180/PI)%360+"°",0],["지금 합의 크기",F(2*Math.abs(Math.cos(d/2))),1]]; },
       scene:S=>{ const d=TAU*S.df*S.t7/100, g=graph(-90,-110,390,220,0,1,-2.3,2.3), ox=-200, u=50, tip=[ox+u*(1+Math.cos(d)),-u*Math.sin(d)];
         return {B:[board("bt",0,0,660,300,arrow(ox,0,ox+u,0,SUN,4)+arrow(ox+u,0,tip[0],tip[1],GRN,4)+arrow(ox,0,tip[0],tip[1],ACC,4)+g.s+g.f(t=>Math.sin(TAU*10*t)+Math.sin(TAU*(10+S.df)*t),ACC,2,"",600)+g.f(t=>2*Math.abs(Math.cos(PI*S.df*t)),BAD,2,"6 5")+ln(g.X(S.t7/100),-110,g.X(S.t7/100),110,SUN,3)+tx(ox+20,125,"첫 파를 따라 돌며 본 모습",MUTE,12)+tx(110,130,"빨간 점선: 합의 크기",BAD,13))],L:[]}; }},
      {n:"파 읽기",k:"직접 해보기",h:"소리 파의 크기와 위상은?",
       b:P_("마이크가 받은 순음 하나예요. <b>가장 높은 곳</b>으로 크기를, <b>0초의 높이와 방향</b>으로 위상을 읽어요."),
       c:S=>{ const [A,d,o]=QZ[S.qz], v=S.an<0?null:o[ORD[S.an]]; return ctl(picks("어떤 화살표일까요?","an",ORD.map(i=>`${o[i][0]}, ${o[i][1]}°`),S.an)+GAP+act("nextz","다른 파 보기",1))+P_(v===null?"보기는 (크기, 위상) 순서예요.":v[0]===A&&v[1]===d?"<b>맞아요.</b> 화살표 하나가 이 파의 전부예요.":v[0]!==A?"<b>아니에요.</b> 가장 높은 곳의 값을 다시 보세요.":"<b>아니에요.</b> 0초에 파가 어디서 출발하는지 보세요."); },
       r:"geom 앱의 사인 그래프에서 보던 옆으로 밀기가 여기서는 위상이에요.",
       hu:S=>[["0초의 높이",F(QZ[S.qz][0]*Math.sin(rad(QZ[S.qz][1]))),1],["문제",`${S.qz+1} / ${QZ.length}`,0]],
       scene:S=>{ const [A,d,o]=QZ[S.qz], g=graph(-170,-125,380,250,0,2*TAU,-2.4,2.4); let s=g.s+[-2,-1,1,2].map(v=>ln(-170,g.Y(v),210,g.Y(v),GR,1,"3 5")+tx(-182,g.Y(v),F(v,0),MUTE,13,"end")).join("")+g.f(wave(A,rad(d)),ACC,4)+dot(g.X(0),g.Y(A*Math.sin(rad(d))),SUN,8)+tx(30,145,"시간 →",MUTE,13);
         const right=S.an>=0&&o[ORD[S.an]][0]===A&&o[ORD[S.an]][1]===d;
         return {B:[flr("phone","mic",-300,80,{w:56,d:34,h:96,icon:"bell"}),board("rd",40,0,480,330,s)],L:[lab("mic",-300,150,right?`크기 ${A}, ${d}°`:"마이크",right?"ok":"mute")]}; }}
    ]);
  })();

  /* ═════════ 5. 나선 ═════════ */
  const L5=(()=>{
    const z=(a,b,t)=>{ const r=Math.exp(-a*t); return [r*Math.cos(b*t),r*Math.sin(b*t)]; };
    const path=(g,a,b,T,col=ACC,wd=3)=>poly(seq(241,i=>g.at(...z(a,b,T*i/240))),col,wd);
    const rng_=(label,key,v,min,max,out,l,r)=>range(label,key,v,min,max,1,out,l,r);
    const WQ=[[2,2],[5,2],[2,6]], SH=[[[.5,2],[.2,6],[.2,2]],[[.5,2],[.2,2],[.2,6]],[[.2,2],[.2,6],[.5,2]]];
    const powers=(r,d,n)=>seq(n+1,k=>[r**k*Math.cos(rad(d)*k),r**k*Math.sin(rad(d)*k)]);
    return make({id:"spiral",title:"나선: 도는 동시에 줄어들기",sub:"지수에 실수와 허수를 함께 넣으면 돌면서 줄거나 늘어요.",legend:NOTE,key:"나선 감쇠 진동 용수철 발산 반감 시간 주기",
      init:()=>({step:0,t1:15,a2:2,b2:4,a3:2,b3:3,t4:0,a4:2,gr:0,dir:0,r6:92,d6:30,n6:4,dt:2,wq:0,an:-1}),
      enter:S=>{ S.an=-1; },
      acts:{sw:(S,dt)=>{ if(S.t4>=200) S.t4=0; S.t4=Math.min(200,Math.round(S.t4+Math.max(1,dt*20))); if(S.t4>=200) return false; }, one:S=>{ S.n6=S.n6>=24?0:S.n6+1; }, nextw:S=>{ S.wq=(S.wq+1)%WQ.length; S.an=-1; }},
      goals:[["크기와 각도로 나눠 읽기",0],["a와 b가 하는 일",1],["용수철 감쇠 진동",3],["곱셈을 반복한 나선",5],["계수를 보고 모양 고르기",7]]},
    [
      {n:"둘로 나눔",k:"직접 해보기",h:"크기는 줄고 각도는 늘어요",
       b:P_(`${E("(−a+ib)t")} = ${E("−at")} · ${E("ibt")}`,"앞은 <b>크기</b>, 뒤는 <b>각도</b>예요. a = 0.2, b = 2로 두고 시간을 흘려요."),
       c:S=>{ const t=S.t1/10; return ctl(rng_("시간 t","t1",S.t1,0,100,F(t,1),"0","10"))+P_(`크기 ${E("−0.2t")} = <b>${F(Math.exp(-.2*t),3)}</b><br>각도 2t = <b>${F(2*t,1)}</b> 라디안`); },
       hu:S=>{ const v=z(.2,2,S.t1/10); return [["점",cz(...v),1],["크기",F(Math.hypot(...v),3),0]]; },
       scene:S=>{ const t=S.t1/10, g=plane({u:140}), v=z(.2,2,t); return {B:[board("sp",40,0,400,400,g.s+path(g,.2,2,t)+g.vec(...v,SUN,3)+dot(g.X(v[0]),g.Y(v[1]),SUN,8)),stand("complex2Knob","kn",-290,0,{ang:2*t})],L:[lab("kl",-290,82,`크기 ${F(Math.exp(-.2*t))}`,"sun")]}; }},
      {n:"두 손잡이",k:"직접 해보기",h:"a는 감기는 세기, b는 도는 속도",
       b:P_("a를 키우면 안쪽으로 <b>빨리</b> 감겨요. b를 키우면 같은 시간에 <b>여러 번</b> 돌아요."),
       c:S=>ctl(rng_("줄어드는 a","a2",S.a2,0,10,F(S.a2/10,1),"0","1")+rng_("도는 b","b2",S.b2,0,6,S.b2,"0","6"))+P_(S.b2===0?(S.a2?"돌지 않고 곧장 0으로 다가가요.":"돌지도 줄지도 않아 1에 머물러요."):S.a2===0?"줄지 않으니 <b>원</b>을 그대로 돌아요.":"돌면서 줄어드는 <b>나선</b>이에요."),
       hu:S=>[["10초 뒤 크기",F(Math.exp(-S.a2),4),1],["10초 동안",F(S.b2*10/TAU,1)+"바퀴",0]],
       scene:S=>{ const g=plane({u:150}), a=S.a2/10; return {B:[board("sp",0,0,420,420,g.s+path(g,a,S.b2,10)+dot(g.X(1),g.Y(0),GRN,6)+dot(g.X(z(a,S.b2,10)[0]),g.Y(z(a,S.b2,10)[1]),SUN,8)+tx(-120,-185,"0초부터 10초까지",MUTE,13))],L:[]}; }},
      {n:"속도 읽기",k:"직접 해보기",h:"반으로 줄 때와 한 바퀴 도는 때",
       b:P_("크기가 반이 되는 시간은 <b>ln 2 / a</b>예요(약 0.69/a).","한 바퀴 도는 시간, 곧 <b>주기</b>는 2π / b예요."),
       c:S=>{ const a=S.a3/10; return ctl(rng_("a","a3",S.a3,1,5,F(a,1),"0.1","0.5")+rng_("b","b3",S.b3,1,6,S.b3,"1","6"))+P_(`반감 시간 <b>${F(Math.LN2/a)}초</b>, 주기 <b>${F(TAU/S.b3)}초</b>`,`크기가 반이 될 때까지 ${F(Math.LN2/a/(TAU/S.b3),1)}바퀴쯤 돌아요.`); },
       hu:S=>[["반감 시간",F(Math.LN2/(S.a3/10))+"초",1],["주기",F(TAU/S.b3)+"초",1]],
       scene:S=>{ const a=S.a3/10, g=graph(-200,-130,400,260,0,10,-1.15,1.15), h=Math.LN2/a, T=TAU/S.b3;
         return {B:[board("g",0,0,460,360,g.s+g.f(t=>Math.exp(-a*t),BAD,2,"6 5")+g.f(t=>-Math.exp(-a*t),BAD,2,"6 5")+g.f(t=>Math.exp(-a*t)*Math.cos(S.b3*t),ACC,3,"",400)+ln(g.X(h),g.Y(.5),g.X(h),g.Y(0),SUN,4)+dot(g.X(h),g.Y(.5))+tx(g.X(h),g.Y(.5)-18,"절반",SUN,14)+ln(g.X(0),148,g.X(T),148,GRN,5)+tx(g.X(T)+8,148,"주기",GRN,14,"start")+tx(30,-155,"가로 0~10초, 파란 선: 실수 부분",MUTE,13))],L:[]}; }},
      {n:"용수철",k:"직접 해보기",h:"나선의 그림자는 잦아드는 흔들림",
       b:P_(`나선의 <b>실수 부분</b> ${E("−at")} cos bt를 추의 위치로 읽어요. diffeq 앱의 감쇠 진동이 이 모양이에요.`),
       c:S=>ctl(rng_("시간 t","t4",S.t4,0,200,F(S.t4/10,1)+"초","0초","20초")+playBtn("sw","흔들기",50)+rng_("마찰 a","a4",S.a4,0,5,F(S.a4/10,1),"없음","큼"))+P_(S.a4?`마찰이 있어 흔들림의 폭이 <b>${F(Math.exp(-S.a4/10*S.t4/10))}</b>까지 줄었어요.`:"마찰이 없으면 폭 1로 계속 흔들려요."),
       hu:S=>[["시간",F(S.t4/10,1)+"초",0],["추의 위치",F(z(S.a4/10,2,S.t4/10)[0]),1]],
       scene:S=>{ const a=S.a4/10, t=S.t4/10, v=z(a,2,t), g=plane({u:88,ticks:0}), sp=stand("complex2Spring","sg",-120,50,{pos:v[0]});
         // 바닥에서 띄우면(z 50) 넓은 그림자가 생기지 않아요. 화면 위치는 sy를 50 내려 맞춰요
         sp.z=50;
         return {B:[sp,board("sp",230,0,270,270,g.s+path(g,a,2,t)+ln(g.X(v[0]),g.Y(v[1]),g.X(v[0]),g.Y(0),SUN,2,"5 5")+dot(g.X(v[0]),g.Y(v[1]),ACC,6)+dot(g.X(v[0]),g.Y(0),SUN,8))],L:[lab("sg",-120,80,`위치 ${F(v[0])}`,"sun"),lab("sp",230,-170,"b = 2","mute")]}; }},
      {n:"부호 바꾸기",k:"직접 해보기",h:"부호를 바꾸면 밖으로, 거꾸로",
       b:P_("지수의 실수 부분이 <b>+</b>면 커지고 <b>−</b>면 줄어요. 허수 부분의 부호는 <b>도는 방향</b>을 정해요."),
       c:S=>ctl(picks("실수 부분","gr",["−0.2 (줄기)","+0.2 (늘기)"],S.gr)+GAP+picks("허수 부분","dir",["+2i","−2i"],S.dir))+P_(`${S.gr?"바깥으로 풀려 나가고":"안쪽으로 감기고"}, ${S.dir?"<b>시계 방향</b>":"<b>시계 반대 방향</b>"}으로 돌아요.`),
       r:"마이크 소리 울림처럼 되먹임이 있으면 진동이 커지기도 해요. 실제 기기는 한계에서 멈춰요.",
       hu:S=>[["5초 뒤 크기",F(Math.exp(S.gr?1:-1)),1],["방향",S.dir?"시계":"반시계",0]],
       scene:S=>{ const a=S.gr?-.2:.2, b=S.dir?-2:2, g=plane({u:65,re:3.2,im:3.2}), v=z(a,b,5), m=z(a,b,4.8); return {B:[board("sp",0,0,440,440,g.s+path(g,a,b,5,S.gr?BAD:ACC,3)+dot(g.X(1),g.Y(0),GRN,6)+arrow(g.X(m[0]),g.Y(m[1]),g.X(v[0]),g.Y(v[1]),SUN,5)+tx(-130,-195,"초록 점에서 출발",GRN,13))],L:[]}; }},
      {n:"반복 곱셈",k:"직접 해보기",h:"같은 수를 계속 곱해도 나선",
       b:P_("w의 크기가 r, 각이 θ면 <b>w<sup>n</sup></b>은 크기 r<sup>n</sup>, 각 nθ예요. 1에서 시작해 w를 계속 곱해요."),
       c:S=>ctl(rng_("w의 크기 r","r6",S.r6,80,105,F(S.r6/100),"0.80","1.05")+rng_("w의 각 θ","d6",S.d6,10,90,S.d6+"°","10°","90°")+act("one",S.n6>=24?"처음부터":"w 한 번 더 곱하기"))+P_(`w<sup>${S.n6}</sup>: 크기 <b>${F((S.r6/100)**S.n6,3)}</b>, 각 <b>${S.n6*S.d6}°</b>. ${S.r6<100?"안으로 감겨요.":S.r6>100?"밖으로 풀려요.":"원 위를 돌아요."}`),
       hu:S=>[["곱한 횟수",S.n6+"번",0],["점",cz((S.r6/100)**S.n6*Math.cos(rad(S.d6*S.n6)),(S.r6/100)**S.n6*Math.sin(rad(S.d6*S.n6))),1]],
       scene:S=>{ const P=powers(S.r6/100,S.d6,S.n6), g=plane({u:59,re:3.4,im:3.4,ticks:0}); return {B:[board("sp",0,0,440,440,g.s+poly(P.map(v=>g.at(...v)),MUTE,2,"5 5")+P.map((v,i)=>dot(g.X(v[0]),g.Y(v[1]),i===S.n6?SUN:ACC,i===S.n6?9:5)).join("")+tx(g.X(1)+8,g.Y(0)+16,"1",MUTE,13))],L:[]}; }},
      {n:"점과 선",k:"직접 해보기",h:"반복 곱셈은 나선 위의 점이에요",
       b:P_(`w = ${E("(−a+ib)Δ")}로 잡으면 w<sup>n</sup>은 t = nΔ초의 점이에요. <b>Δ</b>는 점 사이 시간이에요.`),
       c:S=>{ const D=S.dt/10, m=Math.exp(-.2*D); return ctl(rng_("시간 간격 Δ","dt",S.dt,1,10,F(D,1)+"초","0.1초","1초"))+P_(`w의 크기 ${F(m,3)}, 각 ${F(2*D,1)} 라디안이에요. 점은 <b>${Math.floor(100/S.dt)+1}개</b>고 모두 같은 나선 위에 있어요.`); },
       r:"a = 0.2, b = 2로 계산했어요. 컴퓨터는 연속 신호를 이렇게 띄엄띄엄한 점으로 다뤄요.",
       hu:S=>[["w의 크기",F(Math.exp(-.02*S.dt),3),1],["w의 각",Math.round(2*S.dt/10*180/PI)+"°",0]],
       scene:S=>{ const D=S.dt/10, g=plane({u:150,ticks:0}), n=Math.floor(100/S.dt); return {B:[board("sp",40,0,400,400,g.s+path(g,.2,2,10,GR,4)+seq(n+1,i=>{ const v=z(.2,2,i*D); return dot(g.X(v[0]),g.Y(v[1]),i===1?SUN:ACC,i===1?8:5); }).join("")),flr("clock","ck",-270,30,{w:90,d:90,h:110,t:D})],L:[lab("ck",-270,110,`Δ = ${F(D,1)}초`,"sun")]}; }},
      {n:"모양 고르기",k:"직접 해보기",h:"계수만 보고 모양을 골라요",
       b:P_("세 그림 모두 0초부터 6초까지예요. <b>a</b>는 안으로 얼마나 빨리, <b>b</b>는 몇 바퀴인지로 구별해요."),
       c:S=>{ const [a,b]=WQ[S.wq], o=SH[S.wq], v=S.an<0?null:o[S.an]; return `<p class="sentence">${E(`(−${F(a/10,1)} + ${b}i)t`)}</p>`+ctl(picks("몇 번 그림?","an",["1번","2번","3번"],S.an)+GAP+act("nextw","다른 문제",1))+P_(v===null?`6초 동안 ${F(b*6/TAU,1)}바퀴쯤 돌고, 크기는 ${F(Math.exp(-a*.6))}까지 줄어요.`:v[0]===a/10&&v[1]===b?"<b>맞아요.</b> 도는 횟수와 줄어든 정도가 모두 맞아요.":v[1]!==b?"<b>아니에요.</b> 도는 횟수를 다시 세어 보세요.":"<b>아니에요.</b> 끝점이 얼마나 안쪽인지 보세요."); },
       hu:S=>[["a",F(WQ[S.wq][0]/10,1),0],["b",WQ[S.wq][1],0],["문제",`${S.wq+1} / ${WQ.length}`,1]],
       scene:S=>{ const [a,b]=WQ[S.wq], o=SH[S.wq]; const B=o.map(([p,r],i)=>{ const g=plane({u:76,re:1.2,im:1.2,ticks:0}), right=S.an===i&&p===a/10&&r===b, v=z(p,r,6); return board("m"+i,(i-1)*225,0,205,230,g.s+path(g,p,r,6,right?GRN:S.an===i?BAD:ACC,3)+dot(g.X(v[0]),g.Y(v[1]),SUN,6)); });
         return {B,L:B.map((_,i)=>lab("n"+i,(i-1)*225,150,`${i+1}번`,S.an===i?"sun":"mute"))}; }}
    ]);
  })();

  return [L1,L2,L3,L4,L5];
})();
