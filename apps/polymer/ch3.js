"use strict";
/* ═════════ 3장 가열하면 녹는 것, 굳으면 안 녹는 것 ═════════ */

/* 새 부품 세 가지: 사슬이 보이는 판, 성형 기계, 물건 모양 */
{
  const INK="var(--outline)";
  // 사슬 판. run 사슬 수, ali 줄 선 정도(0~1), links 다리 수, gaps 사슬마다 끊긴 곳, slide 미끄러짐(0~1), hot 뜨거움, loose 짝 없는 자리, fold 접힌 결정, burnt 탐, snap 끊어짐
  ART.polymer3Chain=(w,d,h,o)=>{
    const run=o.run||4, ali=o.ali||0, gap=d/run, M=16, r=rng(o.seed||11), col=o.burnt?"#4a3b33":o.hot?"var(--bad)":"var(--acc)";
    let s=cube(0,0,0,w,d,h,o.burnt?MAT.off:MAT.white);
    const ch=seq(run,i=>{ let v=0; const shift=(o.slide||0)*(i%2?14:-14); return seq(M+1,j=>{ v=v*.35+(r()-.5)*1.5; const fold=o.fold&&j>=4&&j<=11;
      const y=gap*(i+.5)+(fold?(j%2?.3:-.3)*gap:Math.max(-.62,Math.min(.62,v))*gap*(1-ali)); return [Math.max(4,Math.min(w-4,12+j*(w-24)/M+shift)),Math.max(5,Math.min(d-5,y)),h+1]; }); });
    ch.forEach(c=>{ let from=0; const cuts=seq(o.gaps||0,k=>Math.round((k+1)*M/((o.gaps||0)+1))); if(o.snap) cuts.push(8);
      cuts.sort((a,b)=>a-b).concat(M+1).forEach(k=>{ const seg=c.slice(from,k); if(seg.length>1) s+=line(seg,col,4.2); from=k+1; }); });
    const spot=[[0,3],[1,9],[2,5],[0,11],[2,13],[1,2],[0,7],[2,10],[1,14],[0,14],[2,1],[1,6]];
    seq(Math.min(o.links||0,spot.length*Math.ceil(run/4)),n=>{ const [a,j0]=spot[n%12], i=(a+Math.floor(n/12)*3)%(run-1), j=Math.min(M,j0), p=ch[i][j], q=ch[i+1][j]; s+=line([p,q],"var(--sun-d)",4)+disc((p[0]+q[0])/2,(p[1]+q[1])/2,h+2,4.5,"var(--sun)"); });
    seq(o.loose||0,n=>{ const p=ch[n%run][(n*5+2)%M]; s+=disc(p[0],p[1]+7,h+2,4.5,"var(--bad)"); });
    return s;
  };
  SIZE.polymer3Chain=[240,150,10];

  // 눕힌 기둥(관, 막대). 길이 L, 반지름 R, 구멍 hole
  const tube=(x0,L,cy,cz,R,m,hole)=>{ const at=(x,a,k=R)=>[x,cy+Math.cos(a)*k,cz+Math.sin(a)*k], A=seq(20,i=>i/20*2*Math.PI); let s="";
    A.filter(a=>Math.cos(a+.157)+Math.sin(a+.157)>0).forEach(a=>{ const b=a+Math.PI/10; s+=pg([at(x0,a),at(x0+L,a),at(x0+L,b),at(x0,b)],m[Math.sin(a)>.5?0:1],NOL); });
    s+=pg(A.map(a=>at(x0+L,a)),m[2]); if(hole) s+=pg(A.map(a=>at(x0+L,a,hole)),"#24304a",NOL); return s; };

  // 성형 기계: 깔때기, 데우는 통, 앞 구멍. hot 데우는 중, feed 알갱이
  ART.polymer3Machine=(w,d,h,o)=>{
    const zc=h*.4, R=d*.34; let s=cube(8,d*.2,0,18,d*.6,zc-R*.6,MAT.steel)+cube(w*.7,d*.2,0,18,d*.6,zc-R*.6,MAT.steel);
    s+=tube(0,w*.86,d/2,zc,R,MAT.steel);
    for(let i=0;i<3;i++) s+=tube(w*.34+i*w*.16,w*.09,d/2,zc,R*1.12,o.hot?MAT.bad:MAT.navy);
    s+=tube(w*.86,w*.14,d/2,zc,R*.5,MAT.navy,R*.2);
    s+=cube(w*.1,d*.34,zc+R*.8,w*.1,d*.32,h*.16,MAT.steel)+cube(w*.05,d*.2,zc+R*.8+h*.16,w*.2,d*.6,h*.18,MAT.acc);
    if(o.feed) for(let i=0;i<7;i++) s+=disc(w*.09+(i%4)*w*.042,d*(.34+(i%3)*.15),zc+R*.8+h*.34,5,"var(--sun)");
    return s;
  };
  SIZE.polymer3Machine=[210,70,120];

  // 물건 모양. kind: bottle, tube(예비 모양), cup, box, pipe, rod, bar, tire, ball, eraser, spool, spinner, mold, pot, board, glove, block, band, bag
  ART.polymer3Item=(w,d,h,o)=>{
    const m=MAT[o.m||"acc"], x=w/2, y=d/2, R=Math.min(w,d)/2-3, k=o.kind; let s="";
    if(k==="bottle"){ const f=o.puff??1, r=R*(.42+.58*f); s=cyl(x,y,0,r,h*.62,m)+cyl(x,y,h*.62,r*.66,h*.12,m)+cyl(x,y,h*.74,R*.3,h*.18,m)+cyl(x,y,h*.92,R*.36,h*.08,MAT.white); }
    else if(k==="tube") s=cyl(x,y,0,R*.34,h*.86,m)+disc(x,y,h*.86,R*.2,"#24304a",NOL);
    else if(k==="cup") s=cyl(x,y,0,R*.78,h*.8,m)+cyl(x,y,h*.8,R*.92,h*.1,m)+disc(x,y,h*.9,R*.7,"rgba(20,30,50,.35)",NOL);
    else if(k==="box") s=cube(0,0,0,w,d,h*.72,m)+cube(-3,-3,h*.72,w+6,d+6,h*.14,MAT.white);
    else if(k==="pipe"||k==="rod") s=tube(0,w,d/2,R,R,m,k==="pipe"?R*.62:0);
    else if(k==="bar") s=cube(0,d*.2,0,w,d*.6,h*.6,m);
    else if(k==="tire"){ s=cyl(x,y,0,R,h,["#5a5f6b","#3a3f4a","#2a2e37"])+disc(x,y,h,R*.56,"#c5d1de")+disc(x,y,h,R*.2,"#5b6c8a"); for(let i=0;i<5;i++){ const a=i*Math.PI*.4; s+=disc(x+Math.cos(a)*R*.38,y+Math.sin(a)*R*.38,h,R*.09,"#35445f",NOL); } }
    else if(k==="ball") s=cyl(x,y,0,R*.5,6,MAT.steel)+(()=>{ const [a,b]=P(x,y,h*.55); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(h*.45).toFixed(1)}" style="fill:${m[1]}"/><circle class="n" cx="${(a-h*.14).toFixed(1)}" cy="${(b-h*.18).toFixed(1)}" r="${(h*.09).toFixed(1)}" style="fill:${m[0]}"/>`; })();
    else if(k==="eraser") s=cube(0,0,0,w*.42,d,h,MAT.white)+cube(w*.42,-2,0,w*.58,d+4,h+2,m);
    else if(k==="spool"){ s=cyl(x,y,0,R,8,MAT.steel)+cyl(x,y,8,R*(o.fat||.66),h-18,m); for(let i=1;i<6;i++){ const [a,b]=P(x,y,8+i*(h-18)/6), r=R*(o.fat||.66); s+=`<path class="i" d="M${(a-r*RX).toFixed(1)} ${b.toFixed(1)}A${(r*RX).toFixed(1)} ${(r*RY).toFixed(1)} 0 0 0 ${(a+r*RX).toFixed(1)} ${b.toFixed(1)}" style="fill:none;stroke:rgba(255,255,255,.6);stroke-width:1.6"/>`; } s+=cyl(x,y,h-10,R,10,MAT.steel); }
    else if(k==="spinner"){ s=cyl(x,y,h*.45,R*.55,h*.55,MAT.navy); const n=o.holes||6; for(let i=0;i<n;i++){ const a=i*2.39996, q=R*.8*Math.sqrt((i+.5)/n), px=x+Math.cos(a)*q, py=y+Math.sin(a)*q; s=line([[px,py,0],[px,py,h*.35]],"var(--acc)",2.4)+s; } s+=disc(x,y,h*.4,R,"#93a3b6")+cyl(x,y,h*.4,R,h*.12,MAT.steel)+cyl(x,y,h*.52,R*.55,h*.48,MAT.navy); }
    else if(k==="mold"){ const g=o.open?26:0; s=cube(0,0,0,w*.42,d,h,MAT.steel)+onR(d*.24,h*.18,d*.52,h*.64,w*.42,"#4a5b79"); s+=cube(w*.58+g,0,0,w*.42,d,h,MAT.steel)+onT(w*.66+g,d*.3,w*.26,d*.4,h,"#4a5b79"); if(o.full) s+=cube(w*.42,d*.3,h*.28,w*.16+g,d*.4,h*.44,o.full===2?MAT.acc:MAT.bad); }
    else if(k==="pot") s=cyl(x-w*.16,y,0,R*.78,h*.6,MAT.steel)+disc(x-w*.16,y,h*.6,R*.62,"#5b6c8a")+cube(x-w*.16+R*.9,y-9,h*.42,w*.34,18,14,MAT.navy);
    else if(k==="board"){ s=cube(0,0,0,w,d,9,MAT.green); for(let i=0;i<4;i++) s+=line([[10,d*(.2+i*.2),10],[w*.45,d*(.2+i*.2),10],[w*.6,d*(.35+i*.15),10],[w-10,d*(.35+i*.15),10]],"var(--sun-l)",2); s+=cube(w*.2,d*.25,9,w*.22,d*.3,12,MAT.navy)+cube(w*.62,d*.5,9,w*.2,d*.28,12,MAT.navy); }
    else if(k==="glove"){ const Y=d*.6; s=cube(w*.2,Y-10,0,w*.5,10,h*.24,MAT.white)+cube(w*.16,Y-10,h*.24,w*.6,10,h*.38,m); for(let i=0;i<4;i++) s+=cube(w*(.16+i*.155),Y-10,h*.62,w*.13,10,h*(i===0||i===3?.28:.36),m); s+=cube(w*.77,Y-10,h*.34,w*.18,10,h*.26,m); }
    else if(k==="block"){ s=cube(0,0,0,w,d,h*.7,m); for(const a of [.27,.73]) for(const b of [.27,.73]) s+=cyl(w*a,d*b,h*.7,R*.22,h*.18,m); }
    else if(k==="band"){ const q=seq(25,i=>{ const a=i/24*2*Math.PI; return [x+Math.cos(a)*(w/2-4),y+Math.sin(a)*(d/2-4),5]; }); s=line(q,INK,11)+line(q,m[1],7.5); }
    else if(k==="bag"){ s=cube(0,d*.35,0,w,d*.3,h*.74,MAT.white)+line([[w*.2,d*.65,h*.74],[w*.25,d*.65,h],[w*.4,d*.65,h*.74]],INK,4)+line([[w*.6,d*.65,h*.74],[w*.75,d*.65,h],[w*.8,d*.65,h*.74]],INK,4); }
    return s;
  };
  SIZE.polymer3Item=[90,90,100];
}

const THERMOP=(()=>{
  const PE=130, state=t=>t<100?0:t<PE?1:2;
  // 다시 녹일 때마다 사슬마다 평균 0.1번 끊긴다고 본 예시
  const len=n=>1000/(1+.1*n);
  const MAT2={pe:["폴리에틸렌",130,350],pvc:["안정제 없는 PVC",170,150]}, KEYS=["pe","pvc"];
  const USE=[["비닐봉지",0,"bag"],["데우는 반찬통",1,"box"],["음료수 병",2,"bottle"]], NAMES=["폴리에틸렌","폴리프로필렌","PET"];
  const WHY=["얇고 잘 휘고 잘 안 찢어져야 해요. <b>폴리에틸렌</b>이 흔히 쓰여요.","뜨거워져도 모양을 지켜야 해요. 녹는점이 더 높은 <b>폴리프로필렌</b>이 많이 쓰여요.","투명하고 질기고 탄산 기체를 잘 잡아야 해요. <b>PET</b>가 많이 쓰여요."];
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  const steps=[
    {n:"데우기",k:"직접 해보기",h:"데우면 사슬이 미끄러져요",
     b:`<p>긴 사슬은 삶은 국수처럼 서로 걸쳐 있어요. 데우면 마구 움직이다가 <b>서로 미끄러져</b> 흘러요. 이런 플라스틱이 <b>열가소성</b>이에요.</p>`,
     c:S=>ctl(range("온도","t",S.t,20,200,5,S.t+"℃","20℃","200℃"))+`<p>${["사슬이 제자리에 있어서 <b>단단해요</b>.","조금씩 <b>말랑해져요</b>. 아직 흐르지는 않아요.","사슬이 미끄러져 <b>녹아 흘러요</b>."][state(S.t)]}</p>`,
     r:`폴리에틸렌은 보통 110~135℃쯤에서 녹아요. 종류마다 달라요.`,
     hud:S=>[["온도",S.t+"℃",0],["상태",["고체","말랑함","녹음"][state(S.t)],1]],
     scene:S=>{ const k=state(S.t), a=plate("pl",-40,0,{slide:Math.max(0,(S.t-PE)/70),hot:k===2?1:0,w:250,d:160}), th=part("bar","th",200,0,{w:34,d:34,h:14+(S.t-20)*.8,m:k===2?"bad":k?"sun":"acc"}); return {B:[a,th],L:[under(a,k===2?"흘러요":"걸쳐 있는 사슬"),above(th,S.t+"℃",{tone:"sun"})],V:[[200,0,190]]}; }},
    {n:"식히기",k:"직접 해보기",h:"식히면 다시 굳어요",
     b:`<p>녹인 것을 틀에 붓고 식히면 그 모양으로 굳어요. 사슬끼리 <b>새로 묶인 게 아니라</b> 움직임만 멈춘 거예요.</p>`,
     c:S=>ctl(picks("지금 하는 일","mo",["녹이기","틀에 넣기","식혀 꺼내기"],S.mo))+`<p>${["알갱이를 데워 녹여요. 사슬이 흐를 수 있어요.","흐르는 플라스틱이 틀의 구석까지 채워요.","식으면 컵 모양이 남아요. 다시 데우면 <b>또 녹아요</b>."][S.mo]}</p>`,
     r:`초콜릿을 녹여 틀에 굳히는 것과 비슷해요.`,
     hud:S=>[["상태",["녹음","흐름","굳음"][S.mo],1]],
     scene:S=>{ const a=plate("pl",-190,0,{hot:S.mo<2?1:0,slide:S.mo<2?.7:0,w:180,d:130}), md=part("polymer3Item","md",70,0,{kind:"mold",w:140,d:90,h:80,full:S.mo===1?1:S.mo===2?2:0,open:S.mo===2?1:0}), c=part("polymer3Item","cup",260,60,{kind:"cup",m:S.mo===2?"acc":"off",w:70,d:70,h:76}); return {B:[a,md,...(S.mo===2?[c]:[])],L:[under(a,S.mo<2?"녹은 사슬":"멈춘 사슬"),above(md,"틀",{tone:"mute"}),...(S.mo===2?[under(c,"컵")]:[])],V:[[290,60,0]]}; }},
    {n:"또 녹이기",k:"직접 해보기",h:"녹일 때마다 조금씩 끊겨요",legend:"녹일 때마다 사슬마다 평균 0.1번 끊긴다고 본 예시 계산이에요.",
     b:`<p>몇 번이고 다시 녹일 수 있어요. 하지만 열과 힘을 받을 때 사슬이 <b>가끔 끊겨서</b> 점점 짧아져요.</p>`,
     c:S=>ctl(range("다시 녹인 횟수","re",S.re,0,10,1,S.re+"번","0번","10번"))+`<p>처음 1,000칸이던 사슬이 평균 <b>${num(len(S.re))}칸</b>이 돼요. ${S.re===0?"아직 새것이에요.":S.re<5?"조금 짧아졌어요.":"짧은 사슬은 덜 엉켜서 잘 깨질 수 있어요."}</p>`,
     r:`그래서 재활용 재료에는 새 재료나 안정제를 섞기도 해요.`,
     hud:S=>[["평균 사슬 길이",num(len(S.re))+"칸",1],["다시 녹임",S.re+"번",0]],
     scene:S=>{ const a=plate("pl",-170,0,{gaps:Math.ceil(S.re/4),w:200,d:140}), B=chart(seq(11,i=>len(i)),{x:10,y:0,sp:30,w:22,d:44,unit:.15,id:"ln",tone:i=>i===S.re?"sun":i<S.re?"acc":"steel"}); return {B:[a,...B],L:[under(a,"사슬"),above(B[S.re],`${num(len(S.re))}칸`,{tone:"sun"})],V:[[310,0,0],[10,0,180]]}; }},
    {n:"사슬과 결정",k:"직접 해보기",h:"같은 열가소성도 달라요",
     b:`<p>사슬이 <b>긴지</b>, 줄 맞춰 접힌 <b>결정</b>이 있는지에 따라 녹는 모습이 달라요.</p>`,
     c:S=>ctl(picks("사슬 길이","lg",["짧은 사슬","긴 사슬"],S.lg)+picks("결정","cr",["거의 없음","많음"],S.cr))+`<p>${S.cr?"결정이 풀리는 <b>녹는점</b>이 비교적 뚜렷해요.":"뚜렷한 녹는점 없이 <b>서서히</b> 말랑해져요."} ${S.lg?"긴 사슬은 많이 엉켜 녹아도 끈적해요.":"짧은 사슬은 녹으면 잘 흘러요."}</p>`,
     r:`폴리에틸렌은 결정이 많은 편이에요.`,
     hud:S=>[["녹는 모습",S.cr?"뚜렷함":"서서히",1],["녹은 것",S.lg?"끈적함":"잘 흐름",0]],
     scene:S=>{ const a=plate("pl",-40,0,{gaps:S.lg?0:2,fold:S.cr,w:250,d:170,run:5}), b=part("polymer3Item","dr",190,0,{kind:"rod",w:S.lg?50:120,d:26,h:26,m:"sun"}); return {B:[a,b],L:[under(a,S.cr?"접혀 줄 선 곳이 있어요":"제멋대로 엉켜 있어요"),above(b,S.lg?"천천히 흘러요":"빨리 흘러요",{tone:"sun"})],V:[[260,0,0]]}; }},
    {n:"알맞은 온도",k:"직접 해보기",h:"녹되 상하지 않아야 해요",legend:EX,
     b:`<p>너무 낮으면 안 흐르고, 너무 높으면 사슬이 끊겨 <b>분해</b>돼요. 그 <b>사이 틈</b>에서 모양을 만들어요.</p>`,
     c:S=>{ const [,lo,hi]=MAT2[KEYS[S.pm]], t=S.pt; return ctl(picks("재료","pm",KEYS.map(k=>MAT2[k][0]),S.pm)+range("가공 온도","pt",t,100,400,10,t+"℃","100℃","400℃"))+`<p>${t>=hi?"<b>분해가 시작돼요.</b> 색이 변하고 약해져요.":t<lo?"아직 잘 흐르지 않아요.":"<b>알맞은 온도</b>예요."}${S.pm?" 그래서 <b>안정제</b>를 넣어요.":""}</p>`; },
     r:`오래 데울수록 더 상해요.`,
     hud:S=>{ const [,lo,hi]=MAT2[KEYS[S.pm]]; return [["흐르는 온도",lo+"℃쯤",0],["상하는 온도",hi+"℃쯤",0],["지금",S.pt>=hi?"분해":S.pt<lo?"안 흐름":"알맞음",1]]; },
     scene:S=>{ const [,lo,hi]=MAT2[KEYS[S.pm]], t=S.pt, bad=t>=hi, mc=part("polymer3Machine","mc",-110,0,{hot:t>=lo?1:0,feed:1}), a=plate("pl",170,0,{w:170,d:130,hot:t>=lo&&!bad?1:0,burnt:bad?1:0,gaps:bad?3:0,slide:t>=lo?.7:0}); return {B:[mc,a],L:[under(mc,t+"℃"),under(a,bad?"끊기고 색이 변해요":t>=lo?"흘러요":"굳어 있어요",{tone:bad?"bad":"mute"})],W:[{...link(mc,a),flow:t>=lo?go2(1.6,bad?"bad":"sun"):null}]}; }},
    {n:"녹여 붙이기",k:"직접 해보기",h:"데워서 이어 붙여요",
     b:`<p>두 조각의 맞닿는 곳을 녹이면 사슬이 <b>경계를 넘어 엉켜요</b>. 식으면 한 덩어리가 돼요.</p>`,
     c:S=>ctl(picks("무엇을 붙일까요?","we",["같은 재료끼리","PE와 PP","열경화성 조각"],S.we))+`<p>${["사슬이 잘 섞여 <b>튼튼하게</b> 붙어요.","겉은 붙어 보여도 잘 섞이지 않아 <b>약해요</b>.","그물로 묶여 있어 녹지 않아요. 데워도 <b>붙지 않아요</b>."][S.we]}</p>`,
     r:`비닐봉지 입구를 열로 눌러 봉하는 것이 이 방법이에요.`,
     hud:S=>[["붙은 정도",["튼튼함","약함","안 붙음"][S.we],1]],
     scene:S=>{ const gap=[0,10,70][S.we], a=plate("pl",-105-gap/2,0,{w:200,d:130,links:S.we===2?8:0}), b=plate("pl2",105+gap/2,0,{w:200,d:130,seed:S.we===1?40:11,links:S.we===2?8:0}), seam=part("bar","seam",0,0,{w:12,d:130,h:16,m:["green","sun","bad"][S.we]}); return {B:[a,...(S.we<2?[seam]:[]),b],L:[above(seam,["섞여서 붙었어요","약한 경계","안 붙어요"][S.we],{tone:["ok","sun","bad"][S.we],x:0,y:-40,z:20}),under(a,S.we===2?"그물 조각":"조각 1"),under(b,S.we===1?"다른 재료":"조각 2")]}; }},
    {n:"쓰임 짝짓기",k:"직접 해보기",h:"어떤 재료가 어울릴까요?",
     b:`<p>열가소성 플라스틱은 종류가 많아요. 물건에 필요한 성질을 생각하고 <b>흔히 쓰는 재료</b>를 골라 보세요.</p>`,
     c:S=>ctl(picks("물건","u",USE.map(u=>u[0]),S.u)+picks("재료","ua",NAMES,S.ua))+`<p>${S.ua<0?"재료를 골라 보세요.":S.ua===USE[S.u][1]?"딱 맞아요. "+WHY[S.u]:"흔한 선택은 아니에요. "+["얇고 잘 휘는 성질","뜨거움을 견디는 성질","투명하고 기체를 잡는 성질"][S.u]+"을 먼저 따져 보세요."}</p>`,
     r:`값과 두께도 함께 따져요.`,
     hud:S=>[["물건",USE[S.u][0],0],["판정",S.ua<0?"–":S.ua===USE[S.u][1]?"맞아요":"다시",1]],
     scene:S=>{ const B=USE.map((u,i)=>part("polymer3Item","u"+i,(i-1)*170,0,{kind:u[2],m:i===S.u?"sun":"steel",w:i===2?70:100,d:i===2?70:80,h:i===2?130:80})), pad=part("pad","sel",(S.u-1)*170,0,{w:130,d:120,h:4}); return {B:[{...pad,z:-4},...B],L:B.map((b,i)=>under(b,USE[i][0],{tone:i===S.u?"sun":"mute",y:60,dy:30}))}; }}
  ];
  return {id:"thermoplastic",title:"열가소성: 다시 녹여요",sub:"데우면 흐르고 식히면 굳는 일을 되풀이할 수 있어요.",legend:EX,key:"열가소성 녹는점 분해 폴리에틸렌 폴리프로필렌 PET 열용접",
    init:()=>({step:0,t:25,mo:0,re:0,lg:0,cr:0,pm:0,pt:120,we:0,u:0,ua:-1}), changed:(S,k)=>{ if(k==="u") S.ua=-1; },
    goals:[["데우면 흐르는 까닭",0],["다시 녹이면 짧아져요",2],["사슬 길이와 결정",3],["가공 온도 고르기",4],["녹여 붙이기",5],["쓰임에 맞는 재료",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const THERMOSET=(()=>{
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  // 굳는 동안: 반응이 진행되며 열이 나고, 열은 밖으로 빠져요 (1분 간격 계산)
  const cure=memo(t=>{ let x=0, T=25; for(let i=0;i<t;i++){ const d=(1-x)/15; x+=d; T+=d*200-(T-25)*.08; } return {x,T}; });
  const gel=T=>120/Math.pow(2,(T-20)/10), mins=m=>m>=60?`${Math.floor(m/60)}시간${Math.round(m%60)?" "+Math.round(m%60)+"분":""}`:Math.round(m)+"분";
  const paired=r=>2*Math.min(1,r)/(1+r);
  const EXS=[["에폭시 수지","board","접착제와 전자 기판에 많이 써요. 잘 붙고 전기가 잘 안 통해요."],["페놀 수지","pot","냄비 손잡이나 전기 부품에 써 왔어요. 열에 잘 견뎌요."],["멜라민 수지","cup","그릇에 써요. 단단하고 흠이 덜 나요. 전자레인지에는 보통 쓰지 않아요."]];
  const PICK=[["냄비 손잡이",1,"pot","열을 받아도 녹지 않아야 해요. <b>열경화성</b>이 어울려요."],["블록 장난감",0,"block","같은 모양을 빨리 찍고 다시 녹여 쓰기 좋은 <b>열가소성</b>이 어울려요."],["전자 기판",1,"board","납땜할 때 뜨거워져도 판이 버텨야 해요. <b>열경화성</b>이 흔해요."],["샴푸 통",0,"bottle","녹여서 불어 만들어야 해요. <b>열가소성</b>이 어울려요."]];
  const SAFE=[["장갑과 보안경",1,"피부와 눈에 닿지 않게 막아요. 먼저 챙겨요."],["창문 열기",1,"냄새와 김이 쌓이지 않게 바람이 통해야 해요."],["설명서 읽기",1,"제품마다 주의할 점과 양이 달라요. 적힌 대로만 해요."],["맨손으로 만지기",0,"굳기 전 재료는 피부에 알레르기를 일으킬 수 있어요. 하면 안 돼요."]];
  const steps=[
    {n:"그물 되기",k:"직접 해보기",h:"작은 분자가 그물로 이어져요",
     b:`<p>굳기 전에는 흐르는 액체예요. 반응이 시작되면 분자 사이에 <b>다리</b>가 놓여 커다란 <b>그물</b> 하나가 돼요. 이게 <b>열경화성</b>이에요.</p>`,
     c:S=>ctl(playBtn("grow","굳히기",420)+act("again","처음부터",1))+`<p>${S.lk===0?"아직 다리가 없어요. 흐를 수 있어요.":S.lk<10?`다리 <b>${S.lk}개</b>. 움직이기 점점 어려워져요.`:"온통 이어졌어요. 이제 사슬이 <b>미끄러질 수 없어요</b>."}</p>`,
     r:`뜨개실 여러 가닥을 군데군데 묶으면 한 가닥만 빼낼 수 없는 것과 같아요.`,
     hud:S=>[["다리",S.lk+"개",1],["상태",S.lk<4?"액체":S.lk<10?"끈적함":"고체",0]],
     scene:S=>{ const a=plate("pl",0,0,{w:300,d:190,run:4,links:S.lk,slide:Math.max(0,.8-S.lk/10)}); return {B:[a],L:[under(a,S.lk<10?"이어지는 중":"하나의 큰 그물",{tone:S.lk<10?"mute":"sun"})],V:[[-190,0,0],[190,0,0]]}; }},
    {n:"열과 부피",k:"직접 해보기",h:"굳으면서 열이 나요",legend:"반응 속도와 열이 빠지는 속도를 정해 둔 예시 모형이에요.",
     b:`<p>다리가 놓일 때 <b>열</b>이 나오고, 분자 사이가 가까워져 <b>부피가 조금 줄어요</b>.</p>`,
     c:S=>{ const a=cure(S.tm); return ctl(range("섞은 뒤 지난 시간","tm",S.tm,0,60,1,S.tm+"분","0분","60분"))+`<p>${S.tm===0?"막 섞었어요. 아직 그대로예요.":S.tm<14?`온도가 올라가며 빠르게 굳는 중이에요. <b>${Math.round(a.x*100)}%</b> 이어졌어요.`:`반응이 느려지며 식어 가요. <b>${Math.round(a.x*100)}%</b> 이어졌어요.`}</p>`; },
     r:`한 번에 두껍게 부으면 열이 못 빠져 갈라질 수 있어서 나눠 붓기도 해요.`,
     hud:S=>{ const a=cure(S.tm); return [["온도",Math.round(a.T)+"℃",1],["부피",(100-4*a.x).toFixed(1)+"%",0]]; },
     scene:S=>{ const a=cure(S.tm), p=plate("pl",-60,0,{w:250*(1-.1*a.x),d:160*(1-.1*a.x),links:Math.round(a.x*12),hot:a.T>55?1:0}), th=part("bar","th",160,0,{w:34,d:34,h:14+(a.T-25)*1.6,m:a.T>55?"bad":"sun"}), ck=part("clock","ck",250,-60,{t:S.tm/75}); return {B:[p,th,ck],L:[under(p,"줄어드는 정도는 크게 그렸어요"),above(th,Math.round(a.T)+"℃",{tone:"sun"}),under(ck,S.tm+"분")],V:[[160,0,170]]}; }},
    {n:"데워 보기",k:"직접 해보기",h:"녹지 않고 타요",
     b:`<p>두 가지를 함께 데워 보세요. 왼쪽은 열가소성, 오른쪽 <b>그물</b>은 열경화성이에요.</p>`,
     c:S=>{ const t=S.ht; return ctl(range("온도","ht",t,20,400,10,t+"℃","20℃","400℃"))+`<p>${t<130?"둘 다 모양을 지키고 있어요.":t<300?"열가소성은 <b>녹아 흐르는데</b> 열경화성은 모양을 지켜요.":t<350?"열경화성은 녹지 않은 채 <b>검게 타기</b> 시작해요.":"둘 다 <b>분해</b>돼요. 열경화성은 끝까지 흐르지 않고 타요."}</p>`; },
     r:`다리가 사슬을 붙잡고 있어서, 다리나 사슬이 끊길 만큼 뜨거워야 바뀌어요.`,
     hud:S=>[["열가소성",S.ht<130?"고체":S.ht<350?"녹음":"분해",0],["열경화성",S.ht<300?"고체":"탐",1]],
     scene:S=>{ const t=S.ht, a=plate("pl",-150,0,{w:220,d:140,hot:t>=130&&t<350?1:0,slide:t>=130?1:0,burnt:t>=350?1:0,gaps:t>=350?3:0}), b=plate("pl2",150,0,{w:220,d:140,links:12,burnt:t>=300?1:0,gaps:t>=300?2:0}); return {B:[a,b],L:[under(a,t<130?"열가소성":t<350?"흘러요":"분해돼요"),under(b,t<300?"열경화성: 그대로":"타요",{tone:t>=300?"bad":"mute"})]}; }},
    {n:"흔한 예",k:"직접 해보기",h:"주변의 열경화성 수지",
     b:`<p>굳힐 때 모양이 정해지는 재료를 <b>수지</b>라고 불러요. 대표 셋을 눌러 보세요.</p>`,
     c:S=>ctl(picks("수지 이름","ex",EXS.map(e=>e[0]),S.ex))+`<p>${EXS[S.ex][2]}</p>`,
     r:`실제 물건에는 유리 섬유나 가루를 섞어 더 튼튼하게 만든 것이 많아요.`,
     hud:S=>[["고른 수지",EXS[S.ex][0],1]],
     scene:S=>{ const B=EXS.map((e,i)=>part("polymer3Item","ex"+i,(i-1)*190,0,{kind:e[1],m:i===S.ex?"sun":"steel",w:i===2?80:130,d:i===2?80:100,h:i===2?84:70})); return {B,L:B.map((b,i)=>under(b,EXS[i][0],{tone:i===S.ex?"sun":"mute",y:70,dy:32}))}; }},
    {n:"굳는 시간",k:"직접 해보기",h:"따뜻하면 빨리 굳어요",legend:"20℃에서 2시간, 10℃ 오를 때마다 절반이라고 본 예시 계산이에요.",
     b:`<p>반응은 따뜻할수록 빨라요. 대략 <b>10℃ 오르면 두 배</b> 빨라진다고 어림해요.</p>`,
     c:S=>ctl(range("작업하는 곳의 온도","ct",S.ct,0,50,5,S.ct+"℃","0℃","50℃"))+`<p>120분 ÷ 2<sup>${(S.ct-20)/10}</sup> = <b>${mins(gel(S.ct))}</b>${S.ct<=5?". 너무 차면 덜 굳을 수도 있어요.":S.ct>=40?". 바를 틈이 짧아져요.":"."}</p>`,
     r:`실제 시간은 제품과 양, 섞는 비에 따라 달라요. 설명서를 따라요.`,
     hud:S=>[["온도",S.ct+"℃",0],["굳는 시간",mins(gel(S.ct)),1]],
     scene:S=>{ const B=chart([0,10,20,30,40,50].map(gel),{x:-200,sp:62,w:46,d:56,unit:.35,id:"g",tone:i=>i*10===S.ct?"sun":"acc"}), ck=part("clock","ck",210,0,{t:Math.min(1,gel(S.ct)/480),w:110,d:110,h:130}); return {B:[...B,ck],L:[...[0,2,5].map(i=>under(B[i],i*10+"℃")),above(ck,mins(gel(S.ct)),{tone:"sun"})],V:[[-200,0,170]]}; }},
    {n:"섞는 비",k:"직접 해보기",h:"비가 틀리면 덜 굳어요",legend:"두 재료의 손을 하나씩 짝짓는 모형으로 계산했어요.",
     b:`<p>주제와 경화제는 손을 하나씩 맞잡아요. 한쪽이 남으면 <b>짝 없는 손</b>이 생겨 그물이 성겨요.</p>`,
     c:S=>{ const r=S.mx/100; return ctl(range("경화제 (알맞은 양 기준)","mx",S.mx,50,150,10,S.mx+"%","모자람","넘침"))+`<p>짝을 찾은 손은 <b>${Math.round(paired(r)*100)}%</b>예요. ${S.mx===100?"남는 손이 없어요.":S.mx<100?"경화제가 모자라 끈적하게 남을 수 있어요.":"많이 넣어도 더 단단해지지 않아요. 남아서 약해져요."}</p>`; },
     r:`그래서 정해진 비를 저울이나 눈금으로 맞추고 골고루 저어요.`,
     hud:S=>[["경화제",S.mx+"%",0],["짝을 찾은 손",Math.round(paired(S.mx/100)*100)+"%",1]],
     scene:S=>{ const q=paired(S.mx/100), a=plate("pl",-40,0,{w:280,d:180,links:Math.round(q*q*12),loose:Math.round((1-q)*24)}), j=part("bucket","j",200,0,{n:Math.round(S.mx/10),max:15,h:120}); return {B:[a,j],L:[under(a,S.mx===100?"촘촘한 그물":"빨간 점: 짝 없는 손",{tone:S.mx===100?"sun":"bad"}),under(j,"경화제")],V:[[200,0,140]]}; }},
    {n:"골라 보기",k:"직접 해보기",h:"어느 쪽이 어울릴까요?",
     b:`<p>녹여서 다시 쓸 수 있으면 편하고, 녹지 않으면 열에 든든해요. 물건에 맞게 <b>판정</b>해 보세요.</p>`,
     c:S=>ctl(picks("물건","pi",PICK.map(p=>p[0]),S.pi)+picks("어울리는 쪽","pa",["열가소성","열경화성"],S.pa))+`<p>${S.pa<0?"한쪽을 골라 보세요.":S.pa===PICK[S.pi][1]?"맞아요. "+PICK[S.pi][3]:"다시 생각해요. "+(S.pi%2?"녹여서 모양을 빨리 만드는 게 중요해요.":"뜨거워질 때 어떻게 될지 떠올려요.")}</p>`,     hud:S=>[["물건",PICK[S.pi][0],0],["판정",S.pa<0?"–":S.pa===PICK[S.pi][1]?"맞아요":"다시",1]],
     scene:S=>{ const p=PICK[S.pi], it=part("polymer3Item","it",0,-60,{kind:p[2],m:"sun",w:p[2]==="bottle"?80:140,d:p[2]==="bottle"?80:100,h:p[2]==="bottle"?130:80}), a=part("pad","a",-170,100,{w:150,d:100,h:S.pa===0?22:8,m:S.pa===0?"acc":"pad",text:"다시 녹임"}), b=part("pad","b",170,100,{w:150,d:100,h:S.pa===1?22:8,m:S.pa===1?"acc":"pad",text:"안 녹음"}); return {B:[it,a,b],L:[above(it,p[0],{tone:"sun"})]}; }},
    {n:"안전 챙기기",k:"직접 해보기",h:"섞기 전에 몸부터 지켜요",legend:"안전수칙만 담았어요. 섞는 방법은 제품 설명서를 따라요.",
     b:`<p>굳기 전의 두 액체는 피부와 눈, 숨길에 자극이 될 수 있어요. <b>어른과 함께</b> 해요. 할 일을 판정해 보세요.</p>`,
     c:S=>ctl(picks("이 행동은?","sf",SAFE.map(s=>s[0]),S.sf))+`<p><b>${SAFE[S.sf][1]?"해야 해요.":"안 돼요."}</b> ${SAFE[S.sf][2]}</p>`,
     r:`피부에 묻거나 눈에 들어가면 설명서의 응급 방법을 따르고 진료를 받아요.`,
     hud:S=>[["판정",SAFE[S.sf][1]?"해야 해요":"안 돼요",1]],
     scene:S=>{ const u=part("person","me",-200,0,{w:60,d:60,h:110}), g=part("polymer3Item","gl",0,0,{kind:"glove",m:SAFE[S.sf][1]?"green":"bad",w:110,d:60,h:120}), j=part("bucket","j",190,0,{n:5,max:10}); return {B:[u,g,j],L:[under(u,"어른과 함께"),above(g,SAFE[S.sf][0],{tone:SAFE[S.sf][1]?"ok":"bad"}),under(j,"굳기 전 재료")]}; }}
  ];
  return {id:"thermoset",title:"열경화성: 한 번 굳으면 끝이에요",sub:"그물로 이어지면 다시 데워도 녹지 않아요.",legend:EX,key:"열경화성 에폭시 페놀 멜라민 경화제 가교 안전",
    init:()=>({step:0,lk:0,tm:0,ht:20,ex:0,ct:20,mx:100,pi:0,pa:-1,sf:0}), enter:S=>{ S.lk=0; }, changed:(S,k)=>{ if(k==="pi") S.pa=-1; },
    acts:{grow:S=>{ if(S.lk>=12) return false; S.lk++; return S.lk<12; }, again:S=>{ stop(); S.lk=0; }},
    goals:[["그물이 되는 모습",0],["굳을 때 일어나는 일",1],["녹지 않고 타는 까닭",2],["굳는 시간과 섞는 비",4],["쓰임 판정",6],["안전수칙",7]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const MOLDING=(()=>{
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  const cool=mm=>2*mm*mm, cyc=mm=>2+cool(mm)+4;
  const BLOW=["공기 불어 넣기","관 모양 내려 보내기","식혀서 꺼내기","틀 닫기"], ORDER=[1,3,0,2];
  const CAV=[1,2,4,8], made=S=>Math.floor(S.hr*3600/cyc(2))*CAV[S.cv];
  const HOW=["사출 성형","압출 성형","블로 성형"], PROD=[["블록 장난감",0,"block","울퉁불퉁한 덩어리 모양을 똑같이 많이 찍어야 해요."],["수도관",1,"pipe","단면이 같은 긴 물건은 구멍으로 밀어내요."],["음료수 병",2,"bottle","속이 빈 병은 공기로 불어 만들어요."],["긴 창틀",1,"bar","같은 단면이 길게 이어지니 밀어내요."]];
  const steps=[
    {n:"사출",k:"직접 해보기",h:"녹여서 틀에 밀어 넣어요",
     b:`<p>주사기처럼 녹인 플라스틱을 <b>틀 속에 밀어 넣는</b> 방법이 <b>사출 성형</b>이에요. 차례대로 넘겨 보세요.</p>`,
     c:S=>ctl(range("순서","ij",S.ij,0,3,1,["알갱이 넣기","녹이기","밀어 넣기","식혀 꺼내기"][S.ij],"처음","끝"))+`<p>${["작은 알갱이를 깔때기에 넣어요.","뜨거운 통 속에서 녹이며 앞으로 보내요.","센 힘으로 닫힌 틀을 빈틈없이 채워요.","틀 속에서 식힌 뒤 열어 꺼내요."][S.ij]}</p>`,
     r:`병뚜껑, 컴퓨터 자판의 키 같은 물건을 이렇게 많이 만들어요.`,
     hud:S=>[["순서",(S.ij+1)+" / 4",1]],
     scene:S=>{ const mc=part("polymer3Machine","mc",-120,0,{hot:S.ij>0?1:0,feed:S.ij<2?1:0}), md=part("polymer3Item","md",110,0,{kind:"mold",w:140,d:90,h:90,full:S.ij===2?1:S.ij===3?2:0,open:S.ij===3?1:0}), it=part("polymer3Item","it",270,60,{kind:"block",m:"acc",w:56,d:56,h:46}); return {B:[mc,md,...(S.ij===3?[it]:[])],L:[under(mc,"데우는 통"),above(md,S.ij===3?"열림":"닫힌 틀",{tone:"mute"}),...(S.ij===3?[under(it,"완성")]:[])],W:S.ij===2?[{...link(mc,md),flow:go2(1,"bad",3)}]:[link(mc,md)],V:[[300,60,0]]}; }},
    {n:"압출",k:"직접 해보기",h:"구멍 모양대로 밀어내요",
     b:`<p>치약을 짜듯 녹인 것을 <b>구멍으로 계속 밀어내면</b> 그 단면 모양의 긴 물건이 나와요. <b>압출</b>이에요.</p>`,
     c:S=>ctl(picks("구멍 모양","die",["고리","동그라미","네모"],S.die))+`<p>${["속이 빈 <b>관</b>이 나와요. 수도관이나 호스를 만들어요.","속이 찬 <b>둥근 막대</b>가 나와요.","<b>네모난 막대</b>가 나와요. 더 복잡한 창틀 모양도 만들어요."][S.die]}</p>`,
     r:`나온 것은 물이나 바람으로 식히며 당겨서 길이에 맞춰 잘라요.`,
     hud:S=>[["나오는 모양",["관","둥근 막대","네모 막대"][S.die],1]],
     scene:S=>{ const mc=part("polymer3Machine","mc",-140,0,{hot:1,feed:1}), it=part("polymer3Item","ex",110,0,{kind:["pipe","rod","bar"][S.die],m:"acc",w:220,d:54,h:54,z:24}); return {B:[mc,it],L:[under(mc,"압출기"),above(it,["관","둥근 막대","네모 막대"][S.die],{tone:"sun"})]}; }},
    {n:"병 불기",k:"직접 해보기",h:"순서를 맞춰 병을 만들어요",
     b:`<p>속이 빈 병은 풍선처럼 <b>불어서</b> 만들어요. <b>블로 성형</b>이에요. 네 가지 일을 순서대로 눌러 보세요.</p>`,
     c:S=>ctl([0,1,2,3].map(i=>act("b"+i,(S.bn>ORDER.indexOf(i)?"✓ "+(ORDER.indexOf(i)+1)+". ":"")+BLOW[i],1)).join(""))+`<p>${S.bn===4?"<b>병이 완성됐어요.</b>":S.miss?"아직 그 차례가 아니에요. 앞에 할 일을 떠올려요.":S.bn?`좋아요. ${S.bn}가지를 맞췄어요.`:"맨 먼저 할 일은 무엇일까요?"}</p>`,
     hud:S=>[["맞춘 순서",S.bn+" / 4",1]],
     scene:S=>{ const n=S.bn, mc=part("polymer3Machine","mc",-200,0,{hot:1,feed:1,w:160}), md=part("polymer3Item","md",40,-20,{kind:"mold",w:170,d:40,h:110,open:n<2||n===4?1:0}), bt=part("polymer3Item","bt",40,70,{kind:n<3?"tube":"bottle",m:n<3?"sun":"acc",puff:1,w:74,d:74,h:120}); return {B:[mc,md,...(n?[bt]:[])],L:[under(mc,"관을 뽑는 곳"),above(md,n<2||n===4?"열린 틀":"닫힌 틀",{tone:"mute"}),...(n?[under(bt,["","말랑한 관","틀 속 관 크게 보기","부푼 병","완성한 병"][n])]:[])]}; }},
    {n:"식히는 시간",k:"직접 해보기",h:"두꺼우면 훨씬 오래 걸려요",legend:"식는 시간이 두께의 제곱에 비례한다고 본 어림이에요.",
     b:`<p>속까지 굳어야 꺼낼 수 있어요. 시간은 대략 <b>두께 × 두께</b>에 비례해요.</p>`,
     c:S=>ctl(range("벽 두께","th",S.th,1,5,1,S.th+"mm","1mm","5mm"))+`<p>2 × ${S.th} × ${S.th} = <b>${cool(S.th)}초</b>. ${S.th===1?"얇으면 금방 식어요.":`1mm보다 두께는 ${S.th}배인데 시간은 <b>${S.th*S.th}배</b>예요.`}</p>`,
     r:`앞의 2는 설명용 값이에요. 실제 값은 재료와 틀 온도로 달라져요.`,
     hud:S=>[["두께",S.th+"mm",0],["식히는 시간",cool(S.th)+"초",1]],
     scene:S=>{ const s=part("bar","slab",-170,0,{w:130,d:110,h:S.th*16,m:"acc"}), B=chart([1,2,3,4,5].map(cool),{x:30,sp:58,w:42,d:52,unit:3.4,id:"c",tone:i=>i+1===S.th?"sun":"acc"}); return {B:[s,...B],L:[under(s,`두께 ${S.th}mm`),above(B[S.th-1],`${cool(S.th)}초`,{tone:"sun"})],V:[[260,0,200]]}; }},
    {n:"일그러짐",k:"직접 해보기",h:"두께가 다르면 휘어요",
     b:`<p>얇은 곳은 먼저 굳고 두꺼운 곳은 <b>나중에 줄어요</b>. 당기는 힘이 엇갈려 휘거나 옴폭 패여요.</p>`,
     c:S=>ctl(picks("어떤 설계일까요?","wp",["고른 두께","한쪽만 두껍게","얇은 벽 + 살"],S.wp))+`<p>${["고르게 식어서 <b>잘 안 휘어요</b>.","두꺼운 쪽이 늦게 줄며 <b>휘거나 패일</b> 수 있어요.","두껍게 하는 대신 <b>얇은 살</b>을 세워 튼튼하게 해요. 살이 너무 두꺼우면 안 돼요."][S.wp]}</p>`,
     r:`그래서 설계할 때 벽 두께를 되도록 고르게 맞춰요.`,
     hud:S=>[["일그러짐",["적음","큼","적음"][S.wp],1]],
     scene:S=>{ const n=7, B=seq(n,i=>{ const thick=S.wp===1&&i>3, z=S.wp===1?Math.max(0,i-3)*9:0; return part("bar","w"+i,-180+i*60,0,{w:60,d:110,h:thick?52:18,z,m:thick?"sun":"acc"}); }), R=S.wp===2?[1,3,5].map(i=>part("bar","rib"+i,-180+i*60,0,{w:14,d:110,h:34,z:18,m:"sun"})):[]; return {B:[...B,...R],L:[under(B[3],["고른 판","두꺼운 쪽이 들려요","세운 살"][S.wp],{z:0,dy:92,tone:S.wp===1?"bad":"mute"})],V:[[0,0,110]]}; }},
    {n:"한 개 시간",k:"직접 해보기",h:"한 번 찍는 데 얼마나 걸릴까",legend:"채우기 2초, 열고 꺼내기 4초라고 둔 예시 계산이에요.",
     b:`<p>한 번 찍는 시간을 <b>주기</b>라고 해요. 채우기, 식히기, 꺼내기를 모두 더해요.</p>`,
     c:S=>ctl(range("벽 두께","th",S.th,1,5,1,S.th+"mm","1mm","5mm"))+table(["일","시간"],[["채우기","2초"],["식히기",cool(S.th)+"초"],["꺼내기","4초"],["<b>합</b>",`<b>${cyc(S.th)}초</b>`]])+`<p>${cool(S.th)>6?"식히기가 가장 길어요.":"얇아서 식히는 시간이 짧아요."}</p>`,
     hud:S=>[["주기",cyc(S.th)+"초",1],["식히기 비중",Math.round(cool(S.th)/cyc(S.th)*100)+"%",0]],
     scene:S=>{ const v=[["채우기",2,"sun"],["식히기",cool(S.th),"acc"],["꺼내기",4,"green"]], B=v.map(([t,s,m],i)=>part("bar","cy"+i,(i-1)*150,0,{h:8+s*3.2,m,grow:1})); return {B,L:B.map((b,i)=>above(b,`${v[i][0]} ${v[i][1]}초`,{tone:i===1?"sun":"mute"})),V:[[0,0,200]]}; }},
    {n:"하루 생산",k:"직접 해보기",h:"하루에 몇 개를 만들까",legend:"2mm 물건(주기 14초)이 쉬지 않고 돌 때의 계산이에요.",
     b:`<p>틀 하나에 칸을 여러 개 파면 <b>한 번에 여러 개</b>가 나와요.</p>`,
     c:S=>ctl(picks("틀의 칸 수","cv",CAV.map(c=>c+"칸"),S.cv)+range("하루 가동","hr",S.hr,1,24,1,S.hr+"시간","1시간","24시간"))+`<p>${S.hr} × 3,600 ÷ 14 × ${CAV[S.cv]} ≈ <b>${num(made(S))}개</b></p>`,
     r:`실제로는 고장, 재료 갈기, 불량 때문에 이보다 적어요.`,
     hud:S=>[["한 번에",CAV[S.cv]+"개",0],["하루 생산",num(made(S))+"개",1]],
     scene:S=>{ const n=CAV[S.cv], md=part("polymer3Item","md",-180,0,{kind:"mold",w:150,d:100,h:90,open:1,full:2}), B=seq(n,i=>part("polymer3Item","pc"+i,40+(i%4)*70,(Math.floor(i/4)-(n>4?.5:0))*80,{kind:"block",m:"acc",w:48,d:48,h:40,delay:i*40})); return {B:[md,...B],L:[under(md,`${n}칸 틀`),{id:"sum",x:140,y:-60,z:60,dy:-30,text:`하루 ${num(made(S))}개`,tone:"sun"}],V:[[280,40,0]]}; }},
    {n:"방식 고르기",k:"직접 해보기",h:"어떤 방법으로 만들까요?",
     b:`<p>덩어리 모양, 긴 모양, 속 빈 모양에 따라 <b>알맞은 방법</b>이 달라요.</p>`,
     c:S=>ctl(picks("만들 물건","pd",PROD.map(p=>p[0]),S.pd)+picks("방법","pw",HOW,S.pw))+`<p>${S.pw<0?"방법을 골라 보세요.":S.pw===PROD[S.pd][1]?"맞아요. "+PROD[S.pd][3]:"다른 방법이 더 어울려요. 물건의 모양을 다시 봐요."}</p>`,
     hud:S=>[["물건",PROD[S.pd][0],0],["판정",S.pw<0?"–":S.pw===PROD[S.pd][1]?"맞아요":"다시",1]],
     scene:S=>{ const p=PROD[S.pd], long=S.pd===1||S.pd===3, it=part("polymer3Item","pd",100,0,{kind:p[2],m:"sun",w:long?210:S.pd===2?80:100,d:long?54:S.pd===2?80:100,h:long?54:S.pd===2?140:80}), mc=S.pw===0||S.pw===2?part("polymer3Item","md",-170,0,{kind:"mold",w:140,d:S.pw===2?50:90,h:90,open:1}):part("polymer3Machine","mc",-170,0,{hot:S.pw===1?1:0}); return {B:[mc,it],L:[under(mc,S.pw<0?"어떤 방법?":HOW[S.pw]),above(it,p[0],{tone:"sun"})]}; }}
  ];
  const tap=i=>S=>{ if(S.bn<4&&ORDER[S.bn]===i){ S.bn++; S.miss=0; } else if(S.bn<4&&ORDER.indexOf(i)>S.bn) S.miss=1; };
  return {id:"plastic-forming",title:"모양 만들기",sub:"녹인 플라스틱을 밀어 넣고, 밀어내고, 불어서 물건을 만들어요.",legend:EX,key:"사출 압출 블로 성형 냉각 시간 금형",
    init:()=>({step:0,ij:0,die:0,bn:0,miss:0,th:2,wp:0,cv:0,hr:8,pd:0,pw:-1}), enter:S=>{ S.bn=S.miss=0; }, changed:(S,k)=>{ if(k==="pd") S.pw=-1; },
    acts:{b0:tap(0),b1:tap(1),b2:tap(2),b3:tap(3)},
    goals:[["사출과 압출",1],["블로 성형 순서",2],["식히는 시간 어림",3],["고른 두께의 중요함",4],["생산량 계산",6],["방식 고르기",7]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const RUBBER=(()=>{
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  // 10마디 사슬에서 두 끝 거리가 r인 모양의 수 (마디마다 왼쪽이나 오른쪽)
  const choose=(n,k)=>{ let v=1; for(let i=0;i<k;i++) v=v*(n-i)/(i+1); return Math.round(v); }, ways=r=>choose(10,(10+r)/2);
  const force=l=>l-1/(l*l), stretch=f=>{ let a=1, b=10; for(let i=0;i<40;i++){ const m=(a+b)/2; force(m)<f?a=m:b=m; } return a; };
  const length=w=>10*stretch(.25*w);
  const band=(l,o={})=>plate("pl",0,0,{w:150+(l-1)*90,d:170/Math.sqrt(l),ali:Math.min(.92,(l-1)/3),links:5,...o});
  const hands=(a)=>[part("bar","hl",-a.w/2-24,0,{w:28,d:60,h:30,m:"sun"}),part("bar","hr",a.w/2+24,0,{w:28,d:60,h:30,m:"sun"})];
  const steps=[
    {n:"당기기",k:"직접 해보기",h:"당기면 사슬이 줄을 서요",
     b:`<p>고무 속 사슬은 구불구불 엉켜 있고 <b>군데군데 묶여</b> 있어요. 당기면 사슬이 펴지며 당기는 쪽으로 줄을 서요.</p>`,
     c:S=>ctl(range("늘어난 길이","l",S.l,1,4,.5,S.l+"배","그대로","4배"))+`<p>${S.l===1?"엉킨 채 편히 있어요.":S.l<3?"구불구불하던 사슬이 <b>조금씩 펴져요</b>.":"사슬이 거의 <b>나란히</b> 섰어요. 노란 묶음이 빠지지 않게 잡아요."}</p>`,
     r:`고무의 탄력을 더 쉽게 보는 이야기는 lifechem 앱의 고무 레슨에 있어요.`,
     hud:S=>[["길이",S.l+"배",1]],
     scene:S=>{ const a=band(S.l); return {B:[a,...hands(a)],L:[under(a,S.l<3?"엉킨 사슬":"줄 선 사슬")],V:[[-260,0,0],[260,0,0]]}; }},
    {n:"돌아오기",k:"직접 해보기",h:"엉킨 모양이 훨씬 많아요",legend:"10마디가 왼쪽이나 오른쪽을 고르는 모형으로 세었어요.",
     b:`<p>10마디 사슬의 두 끝 거리마다 <b>만들 수 있는 모양 수</b>를 셌어요. 쭉 편 모양은 딱 1가지예요.</p>`,
     c:S=>ctl(range("두 끝의 거리","er",S.er,0,10,2,S.er+"칸","뭉침","쭉 폄"))+`<p>이 거리의 모양은 <b>${ways(S.er)}가지</b>예요. 마구 움직이다 보면 가짓수가 많은 <b>구불한 쪽</b>으로 돌아가요.</p>`,
     r:`가짓수가 많은 쪽으로 가려는 성질을 <b style="display:inline">엔트로피</b>라고 불러요.`,
     hud:S=>[["두 끝 거리",S.er+"칸",0],["모양 가짓수",ways(S.er)+"가지",1]],
     scene:S=>{ const B=chart([0,2,4,6,8,10].map(ways),{x:-110,sp:66,w:48,d:56,unit:.7,id:"wy",tone:i=>i*2===S.er?"sun":"acc"}), a=plate("pl",-240,110,{w:110+S.er*9,d:60,run:2,ali:S.er/10,h:8}); return {B:[...B,a],L:[above(B[S.er/2],`${ways(S.er)}가지`,{tone:"sun"}),under(a,"끝 거리 "+S.er+"칸")],V:[[220,0,0],[-110,0,210]]}; }},
    {n:"데우기",k:"직접 해보기",h:"데우면 더 세게 당겨요",legend:"늘인 길이를 그대로 둔 이상적인 고무의 계산이에요.",
     b:`<p>늘인 고무를 붙들고 데우면, 사슬이 더 바쁘게 움직여 <b>돌아가려는 힘이 커져요</b>. 쇠 용수철과 다른 점이에요.</p>`,
     c:S=>ctl(range("온도","rt",S.rt,0,80,10,S.rt+"℃","0℃","80℃"))+`<p>(273 + ${S.rt}) ÷ 293 = 20℃일 때의 <b>${Math.round((273+S.rt)/293*100)}%</b> 힘이에요.</p>`,
     r:`그래서 추를 매단 고무줄을 따뜻하게 하면 오히려 살짝 줄어드는 실험이 있어요.`,
     hud:S=>[["온도",S.rt+"℃",0],["당기는 힘",Math.round((273+S.rt)/293*100)+"%",1]],
     scene:S=>{ const a=band(2.5,{hot:S.rt>=50?1:0}), f=part("bar","f",260,0,{w:44,d:44,h:(273+S.rt)/293*120,m:S.rt>=50?"bad":"sun"}); return {B:[a,...hands(a),f],L:[under(a,"길이는 2.5배로 고정"),above(f,"힘 "+Math.round((273+S.rt)/293*100)+"%",{tone:"sun"})],V:[[260,0,180]]}; }},
    {n:"묶음의 수",k:"직접 해보기",h:"묶은 곳이 있어야 돌아와요",
     b:`<p>사슬을 묶는 다리를 <b>가교</b>라고 해요. 당겼다 놓으면서 가교 수를 바꿔 보세요.</p>`,
     c:S=>ctl(picks("가교","gk",["없음","적당히","아주 많이"],S.gk)+picks("손","pu",["당기기","놓기"],S.pu))+`<p>${S.pu?["사슬이 미끄러져 버려 <b>늘어난 채</b> 남아요.","묶인 곳이 자리를 기억해 <b>제 길이로</b> 돌아와요.","처음부터 거의 안 늘어나서 그대로예요."][S.gk]:["쭉 늘어나며 사슬끼리 미끄러져요.","잘 늘어나고 묶은 곳이 버텨요.","촘촘히 묶여 <b>잘 안 늘어나요</b>."][S.gk]}</p>`,
     hud:S=>[["지금 길이",[[3,2.6],[3,1],[1.3,1]][S.gk][S.pu]+"배",1]],
     scene:S=>{ const l=[[3,2.6],[3,1],[1.3,1]][S.gk][S.pu], a=band(l,{links:[0,5,12][S.gk],slide:S.gk===0?1:0}), o=plate("base",0,-190,{w:150,d:70,run:2,h:6}); return {B:[o,a,...(S.pu?[]:hands(a))],L:[under(a,S.pu?(l>1?"늘어진 채":"돌아왔어요"):"당기는 중",{tone:S.pu&&l>1?"bad":"mute"}),{id:"o",x:0,y:-225,z:6,dy:-22,text:"처음 길이",tone:"mute"}],V:[[-260,0,0],[260,0,0]]}; }},
    {n:"힘 그래프",k:"직접 해보기",h:"많이 늘일수록 힘이 들어요",legend:"이상적인 고무 공식(늘임 − 1/늘임²)으로 계산했어요.",
     b:`<p>막대는 늘어난 길이마다 <b>당기는 힘</b>이에요. 2배일 때 값을 100으로 놓았어요.</p>`,
     c:S=>ctl(range("늘어난 길이","g",S.g,1,4,.5,S.g+"배","1배","4배"))+`<p>힘은 <b>${Math.round(force(S.g)/force(2)*100)}</b>이에요. ${S.g===1?"늘이지 않으면 힘도 0이에요.":S.g<=2?"처음에는 가파르게 올라가요.":"그 뒤로는 완만하게 올라가요."}</p>`,
     r:`진짜 고무는 끝에 가면 사슬이 다 펴져서 힘이 갑자기 더 커져요.`,
     hud:S=>[["길이",S.g+"배",0],["힘",Math.round(force(S.g)/force(2)*100)+"",1]],
     scene:S=>{ const v=seq(7,i=>1+i*.5), B=chart(v.map(force),{sp:62,w:46,d:60,unit:48,id:"gr",tone:i=>v[i]===S.g?"sun":"acc"}), k=(S.g-1)*2; return {B,L:[above(B[k],`${S.g}배 → ${Math.round(force(S.g)/force(2)*100)}`,{tone:"sun"}),under(B[0],"1배"),under(B[6],"4배")],V:[[0,0,220]]}; }},
    {n:"차갑게",k:"직접 해보기",h:"아주 차면 고무가 딱딱해요",
     b:`<p>사슬이 움직이지 못할 만큼 차면 유리처럼 굳어요. 그 경계가 <b>유리 전이 온도</b>예요.</p>`,
     c:S=>ctl(range("온도","cd",S.cd,-120,40,10,S.cd+"℃","-120℃","40℃"))+`<p>${S.cd<-70?"사슬이 얼어붙었어요. 당기면 늘어나지 않고 <b>깨질 수 있어요</b>.":S.cd<-40?"경계 근처예요. 뻣뻣하고 천천히 돌아와요.":"사슬이 자유롭게 움직여 <b>잘 늘어나요</b>."}</p>`,
     r:`천연 고무의 경계는 약 -70℃예요. 겨울 타이어는 낮은 온도에도 말랑하게 만들어요.`,
     hud:S=>[["온도",S.cd+"℃",0],["상태",S.cd<-70?"유리처럼":S.cd<-40?"뻣뻣함":"고무",1]],
     scene:S=>{ const k=S.cd<-70?0:S.cd<-40?1:2, a=band([1,1.5,2.5][k],{snap:k===0?1:0}); return {B:[a,...hands(a)],L:[under(a,["당기니 깨져요","뻣뻣해요","잘 늘어나요"][k],{tone:k===0?"bad":"mute"})],V:[[-260,0,0],[260,0,0]]}; }},
    {n:"재어 보기",k:"직접 해보기",h:"추를 달고 길이를 재요",legend:"10cm 고무줄을 이상적인 고무로 본 모의실험이에요.",
     b:`<p>추를 하나씩 늘리고 길이를 읽어요. <b>추 하나에 늘어나는 양</b>이 늘 같은지 살펴보세요.</p>`,
     c:S=>ctl(range("추의 수","wt",S.wt,0,8,1,S.wt+"개","0개","8개"))+`<p>길이 <b>${length(S.wt).toFixed(1)}cm</b>${S.wt?`. 마지막 추로 ${(length(S.wt)-length(S.wt-1)).toFixed(1)}cm 늘었어요.`:". 처음 길이예요."}</p>`,
     r:`직접 해 볼 때는 고무줄이 튈 수 있으니 눈을 가까이 대지 않아요.`,
     hud:S=>[["추",S.wt+"개",0],["길이",length(S.wt).toFixed(1)+"cm",1]],
     scene:S=>{ const L=length(S.wt), top=300, post=part("bar","post",-110,0,{w:20,d:20,h:top}), arm=part("bar","arm",-50,0,{w:100,d:20,h:14,z:top}), rub=part("bar","rub",-20,0,{w:12,d:12,h:L*8,z:top-L*8,m:"sun"}), W=seq(S.wt,i=>part("bar","wt"+i,-20,0,{w:46,d:46,h:12,z:top-L*8-13*(i+1),m:"navy"})), B=chart(seq(9,i=>length(i)),{x:80,sp:30,w:22,d:36,unit:6,id:"m",tone:i=>i===S.wt?"sun":"steel"}); return {B:[post,arm,rub,...W,...B],L:[above(B[S.wt],L.toFixed(1)+"cm",{tone:"sun"}),under(post,"고무줄과 추")],V:[[320,0,0],[0,0,330],[-20,0,-20]]}; }}
  ];
  return {id:"rubber-elastic",title:"고무가 늘어났다 돌아오는 힘",sub:"엉키려는 사슬과 군데군데 묶은 다리가 탄력을 만들어요.",legend:EX,key:"고무 탄성 엔트로피 가교 유리 전이",
    init:()=>({step:0,l:1,er:2,rt:20,gk:1,pu:0,g:2,cd:20,wt:0}),
    goals:[["당길 때의 사슬",0],["돌아오는 까닭",1],["온도와 힘",2],["가교의 역할",3],["그래프 읽기",4],["직접 재기",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const VULCAN=(()=>{
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  const kind=s=>s===0?0:s<=5?1:s<25?2:3;
  // 다리 사이 마디가 N개인 사슬은 대략 √N배까지 늘어요. 마디 수는 100 ÷ 황 비율로 둔 예시
  const lim=s=>10/Math.sqrt(s), force=l=>l-1/(l*l);
  const SUL=[1,4,16,36];
  const USE=[["고무줄",0,"band","잘 늘어났다 돌아와야 해서 다리를 <b>적게</b> 놓아요."],["자동차 타이어",1,"tire","버티면서 말랑해야 해서 <b>중간</b>으로 놓아요. 검은 탄소 가루도 섞어 질기게 해요."],["단단한 고무판",2,"bar","<b>아주 많이</b> 놓으면 에보나이트라는 단단한 재료가 돼요."]];
  const REC=[["녹여 새로 찍기",0,"다리로 묶여 녹지 않아요. 열가소성처럼 할 수 없어요."],["잘게 갈아 바닥재로",1,"갈아서 채움재로 써요. 놀이터 바닥 같은 곳에 쓰여요."],["겉면만 새로 붙이기",1,"닳은 타이어의 몸통을 살려 쓰는 재생 타이어예요."],["태워서 열 얻기",1,"연료로 써요. 오염 물질을 거르는 시설이 있어야 해요."]];
  const steps=[
    {n:"다리 놓기",k:"직접 해보기",h:"황이 사슬 사이를 이어요",
     b:`<p>생고무는 여름에 끈적하고 겨울에 딱딱해요. 황과 함께 데우면 <b>황 다리</b>가 생겨요. 이 일이 <b>가황</b>이에요.</p>`,
     c:S=>ctl(act("add","다리 하나 놓기")+act("zero","처음부터",1))+`<p>${!S.br?"아직 다리가 없어 사슬이 서로 미끄러져요.":S.br<6?`다리 <b>${S.br}개</b>. 점점 덜 미끄러져요.`:`다리 <b>${S.br}개</b>. 사슬이 서로를 놓치지 않아요.`}</p>`,
     r:`실제 공장에서는 반응을 빠르게 하는 약을 함께 써요. 다리에는 황 원자가 하나 또는 여러 개 있어요.`,
     hud:S=>[["황 다리",S.br+"개",1]],
     scene:S=>{ const a=plate("pl",0,0,{w:310,d:200,links:S.br,slide:Math.max(0,1-S.br/5)}); return {B:[a],L:[under(a,"노란 점이 황"),],V:[[-200,0,0],[200,0,0]]}; }},
    {n:"황의 양",k:"직접 해보기",h:"황이 많으면 단단해져요",
     b:`<p>고무 100에 넣는 황의 양을 바꿔 보세요. 다리가 많을수록 <b>덜 늘어나고 단단해져요</b>.</p>`,
     c:S=>ctl(range("고무 100에 황","su",S.su,0,40,1,S.su,"0","40"))+`<p>${["다리가 없어 <b>늘어진 채</b> 남는 생고무예요.","말랑하고 <b>잘 돌아오는</b> 고무예요.","점점 뻣뻣해지고 덜 늘어나요.","뿔처럼 <b>단단한</b> 에보나이트가 돼요."][kind(S.su)]}</p>`,
     r:`보통 고무 제품은 황을 몇 부만 넣어요. 25~30부를 넘기면 단단해져요.`,
     hud:S=>[["황",S.su+"부",0],["느낌",["끈적함","말랑함","뻣뻣함","단단함"][kind(S.su)],1]],
     scene:S=>{ const k=kind(S.su), a=plate("pl",-60,0,{w:250,d:170,links:Math.ceil(S.su/3.4),slide:k?0:1}), h=part("bar","hd",190,0,{h:10+S.su*3.6,m:["off","green","sun","navy"][k]}); return {B:[a,h],L:[under(a,"사슬과 다리"),above(h,["생고무","말랑한 고무","뻣뻣한 고무","에보나이트"][k],{tone:"sun"})],V:[[190,0,190]]}; }},
    {n:"쓰임 맞추기",k:"직접 해보기",h:"물건마다 다리 수가 달라요",
     b:`<p>말랑해야 하는 물건과 버텨야 하는 물건은 <b>다리 수</b>를 다르게 정해요.</p>`,
     c:S=>ctl(picks("물건","uv",USE.map(u=>u[0]),S.uv)+picks("다리를","ub",["적게","중간","아주 많이"],S.ub))+`<p>${S.ub<0?"알맞은 양을 골라 보세요.":S.ub===USE[S.uv][1]?"맞아요. "+USE[S.uv][3]:S.ub>USE[S.uv][1]?"그러면 너무 뻣뻣해요. 더 줄여 봐요.":"그러면 너무 물러요. 더 늘려 봐요."}</p>`,
     r:`채움 가루도 단단함을 바꿔요.`,
     hud:S=>[["판정",S.ub<0?"–":S.ub===USE[S.uv][1]?"맞아요":"다시",1]],
     scene:S=>{ const u=USE[S.uv], it=part("polymer3Item","uv",150,0,{kind:u[2],m:"sun",w:S.uv===2?150:140,d:S.uv===2?110:140,h:S.uv===1?54:S.uv===2?60:20}), a=plate("pl",-130,0,{w:220,d:150,links:S.ub<0?0:[3,7,12][S.ub]}); return {B:[a,it],L:[under(a,S.ub<0?"다리를 골라요":"고른 다리 수"),above(it,u[0],{tone:"sun"})]}; }},
    {n:"너무 이으면",k:"직접 해보기",h:"늘릴 틈이 없으면 끊겨요",legend:"다리 사이 마디 수를 100 ÷ 황 비율로 둔 예시 계산이에요.",
     b:`<p>다리 사이가 짧으면 금방 다 펴져요. 그 뒤로 더 당기면 <b>갈라지거나 끊겨요</b>.</p>`,
     c:S=>{ const s=SUL[S.sv], m=lim(s); return ctl(picks("황 비율","sv",SUL.map(v=>v+"부"),S.sv)+range("당기는 길이","pl",S.pl,1,6,.5,S.pl+"배","1배","6배"))+`<p>한계는 √(100÷${s}) = 약 <b>${m.toFixed(1)}배</b>. ${S.pl>m?"한계를 넘어 <b>끊어졌어요</b>.":"아직 버텨요."}</p>`; },
     r:`흠집이 있으면 더 일찍 끊겨요.`,
     hud:S=>[["늘임 한계",lim(SUL[S.sv]).toFixed(1)+"배",0],["결과",S.pl>lim(SUL[S.sv])?"끊어짐":"버팀",1]],
     scene:S=>{ const s=SUL[S.sv], broke=S.pl>lim(s), l=Math.min(S.pl,lim(s)), a=plate("pl",0,0,{w:140+(l-1)*60,d:160/Math.sqrt(l),ali:Math.min(.95,(l-1)/(lim(s)-1+.01)),links:[2,5,9,12][S.sv],snap:broke?1:0}); return {B:[a,part("bar","hl",-a.w/2-24,0,{w:28,d:60,h:30,m:"sun"}),part("bar","hr",a.w/2+24,0,{w:28,d:60,h:30,m:"sun"})],L:[under(a,broke?"갈라졌어요":"버티는 중",{tone:broke?"bad":"mute"})],V:[[-270,0,0],[270,0,0]]}; }},
    {n:"힘 어림",k:"직접 해보기",h:"다리가 두 배면 힘도 두 배쯤",legend:"당기는 힘이 다리 수에 비례하는 이상적인 고무 모형이에요.",
     b:`<p>같은 길이로 늘일 때, 버티는 다리가 많을수록 <b>더 큰 힘</b>이 들어요.</p>`,
     c:S=>ctl(range("다리 수 (기준의 배)","nb",S.nb,1,6,1,S.nb+"배","1배","6배")+range("늘어난 길이","fl",S.fl,1.5,3,.5,S.fl+"배","1.5배","3배"))+`<p>${S.nb} × (${S.fl} − 1÷${S.fl}²) = 힘 <b>${(S.nb*force(S.fl)).toFixed(1)}</b></p>`,
     hud:S=>[["다리",S.nb+"배",0],["힘",(S.nb*force(S.fl)).toFixed(1),1]],
     scene:S=>{ const B=chart(seq(6,i=>(i+1)*force(S.fl)),{x:-80,sp:62,w:46,d:56,unit:12,id:"fb",tone:i=>i+1===S.nb?"sun":"acc"}), a=plate("pl",-240,100,{w:120,d:100,links:S.nb*2,h:8}); return {B:[...B,a],L:[above(B[S.nb-1],"힘 "+(S.nb*force(S.fl)).toFixed(1),{tone:"sun"}),under(a,`다리 ${S.nb}배`),under(B[5],"다리 6배")],V:[[230,0,0],[-80,0,220]]}; }},
    {n:"되살리기",k:"직접 해보기",h:"녹여 다시 만들기는 어려워요",
     b:`<p>황 다리가 놓인 고무는 열경화성처럼 <b>녹지 않아요</b>. 다 쓴 타이어를 어떻게 할지 판정해 보세요.</p>`,
     c:S=>ctl(picks("이 방법은?","rc",REC.map(r=>r[0]),S.rc))+`<p><b>${REC[S.rc][1]?"할 수 있어요.":"안 돼요."}</b> ${REC[S.rc][2]}</p>`,
     r:`다리만 골라 끊어 다시 쓰는 연구도 있지만, 새 고무와 똑같이 되돌리기는 어려워요.`,
     hud:S=>[["판정",REC[S.rc][1]?"가능":"어려움",1]],
     scene:S=>{ const t=part("polymer3Item","tr",-180,0,{kind:"tire",w:150,d:150,h:56}), out=S.rc===0?part("polymer3Machine","mc",150,0,{hot:1}):S.rc===1?part("pad","fl",150,0,{w:180,d:160,h:14,m:"green",text:"고무 바닥"}):S.rc===2?part("polymer3Item","tr2",150,0,{kind:"tire",w:150,d:150,h:56}):part("polymer3Item","pot",150,0,{kind:"pot",w:150,d:110,h:80}); return {B:[t,out],L:[under(t,"다 쓴 타이어"),under(out,["녹지 않아요","갈아서 깔기","다시 달리기","열로 쓰기"][S.rc],{tone:S.rc?"mute":"bad"})],W:[{...link(t,out),tone:S.rc?"road":"cut",flow:S.rc?go2(1.6):null}]}; }},
    {n:"고무 질량",k:"직접 해보기",h:"타이어 속 고무는 몇 kg일까",legend:"고무 45%, 고무 100에 황 2로 둔 예시 계산이에요.",
     b:`<p>타이어는 고무만이 아니에요. 탄소 가루, 철선, 섬유가 함께 들어가요.</p>`,
     c:S=>ctl(range("타이어 무게","tw",S.tw,6,60,1,S.tw+"kg","6kg","60kg"))+`<p>고무: ${S.tw} × 0.45 = <b>${(S.tw*.45).toFixed(1)}kg</b><br>황: 고무의 2% = <b>${Math.round(S.tw*.45*20)}g</b></p>`,
     r:`고무 비율은 타이어 종류와 만든 곳마다 달라요. 고무에는 천연과 합성이 섞여요.`,
     hud:S=>[["타이어",S.tw+"kg",0],["고무",(S.tw*.45).toFixed(1)+"kg",1]],
     scene:S=>{ const k=.7+S.tw/100, t=part("polymer3Item","tr",-180,0,{kind:"tire",w:130*k,d:130*k,h:40*k}), a=part("bar","rb",40,0,{h:6+S.tw*.45*5,m:"navy"}), b=part("bar","ot",190,0,{h:6+S.tw*.55*5,m:"steel"}); return {B:[t,a,b],L:[under(t,S.tw+"kg 타이어"),above(a,"고무 "+(S.tw*.45).toFixed(1)+"kg",{tone:"sun"}),above(b,"나머지 "+(S.tw*.55).toFixed(1)+"kg",{tone:"mute"})],V:[[190,0,200]]}; }}
  ];
  return {id:"vulcanization",title:"황으로 이어서 단단하게",sub:"사슬 사이에 다리를 놓는 수를 바꾸면 고무의 성질이 달라져요.",legend:EX,key:"가황 황 가교 타이어 에보나이트 재활용",
    init:()=>({step:0,br:0,su:2,uv:0,ub:-1,sv:1,pl:2,nb:1,fl:2,rc:0,tw:9}), enter:S=>{ S.br=0; }, changed:(S,k)=>{ if(k==="uv") S.ub=-1; },
    acts:{add:S=>{ if(S.br<12) S.br++; }, zero:S=>{ S.br=0; }},
    goals:[["황 다리",0],["황의 양과 단단함",1],["쓰임에 맞추기",2],["너무 이으면 생기는 일",3],["재활용이 어려운 까닭",5],["타이어 속 고무",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const FIBERSPIN=(()=>{
  const plate=(id,cx,cy,o)=>part("polymer3Chain",id,cx,cy,o);
  // 세로와 가로로 버티는 힘 (늘리기 전 100, 예시)
  const along=r=>100+100*(r-1), across=r=>100-8*(r-1);
  const HOLES=[1,12,36], den=g=>g*90;
  const FIB=[["나일론","질기고 잘 닳지 않아요. 스타킹, 낚싯줄에 써요."],["폴리에스터","구김이 덜하고 빨리 말라요. 운동복에 흔해요."],["아크릴","양털처럼 폭신하고 따뜻해요. 니트에 써요. 녹기 전에 상해서, 녹이지 않고 용액으로 만들어 뽑아요."]], FEEL=["질기고 안 닳음","빨리 마름","양털처럼 폭신"];
  const WET=[["면",8],["나일론",4],["아크릴",1.5],["폴리에스터",.4]];
  const USE=[["낚싯줄",0,"굵은 <b>한 가닥</b>을 크게 늘려 질기게 해요. 나일론이 흔해요."],["운동복",1,"<b>가는 여러 가닥</b>을 꼬아 부드럽고 땀이 잘 퍼지게 해요."],["겨울 니트",2,"<b>곱슬한 가닥</b>에 공기를 담아 따뜻하게 해요."]], SHAPE=["굵은 한 가닥","가는 여러 가닥","곱슬한 폭신 실"];
  const strands=(n,fat,x1,x2,flow)=>seq(n,i=>{ const y=(i-(n-1)/2)*(n>1?Math.min(14,110/n):0); return {p:[[x1,y,40],[x2,y,40]],tone:fat>1?"thick":"solid",...(flow&&i%3===0?{flow:go2(flow,"acc")}:{})}; });
  const steps=[
    {n:"뽑기",k:"직접 해보기",h:"작은 구멍으로 실을 뽑아요",
     b:`<p>국수 틀처럼 녹인 플라스틱을 <b>작은 구멍</b>으로 밀어내면 가는 실이 나와요. 식히며 감아요. <b>방사</b>라고 해요.</p>`,
     c:S=>ctl(picks("구멍 수","ho",HOLES.map(h=>h+"개"),S.ho))+`<p>${["굵은 <b>한 가닥</b>만 뽑는 모습이에요.","가는 가닥 <b>12개</b>가 한 번에 나와요. 모아서 실 하나로 써요.","<b>36가닥</b>을 모으면 같은 굵기라도 더 부드럽게 휘어요."][S.ho]}</p>`,
     r:`실 한 가닥을 필라멘트라고 해요. 짧게 잘라 솜처럼 만들어 다시 꼬기도 해요.`,
     hud:S=>[["한 번에",HOLES[S.ho]+"가닥",1]],
     scene:S=>{ const mc=part("polymer3Machine","mc",-240,0,{hot:1,feed:1,w:160}), sp=part("polymer3Item","sn",-60,0,{kind:"spinner",holes:HOLES[S.ho],w:100,d:100,h:90}), bb=part("polymer3Item","bb",190,0,{kind:"spool",m:"acc",w:100,d:100,h:100}); return {B:[mc,sp,bb],L:[under(mc,"녹이기"),above(sp,"구멍 판",{tone:"sun"}),under(bb,"감기")],W:[link(mc,sp),...seq(Math.min(9,HOLES[S.ho]),i=>{ const k=(i-(Math.min(9,HOLES[S.ho])-1)/2)*10; return {p:[[-8,k,14],[138,k,40]],tone:"solid",...(i%3===0?{flow:go2(1.2,"acc")}:{})}; })]}; }},
    {n:"늘리기",k:"직접 해보기",h:"늘리면 사슬이 한 줄로 서요",legend:"부피가 그대로라고 보면 굵기(지름)는 1/√늘림비예요.",
     b:`<p>뽑은 실을 <b>더 잡아 늘여요</b>. 엉켜 있던 사슬이 당기는 쪽으로 나란히 누워요.</p>`,
     c:S=>ctl(range("늘림 비율","dr",S.dr,1,5,.5,S.dr+"배","그대로","5배"))+`<p>길이는 ${S.dr}배, 지름은 <b>${Math.round(100/Math.sqrt(S.dr))}%</b>예요. ${S.dr===1?"사슬은 제멋대로예요.":S.dr<3?"사슬이 눕기 시작해요.":"사슬이 거의 <b>나란히</b> 섰어요."}</p>`,
     r:`느린 감개와 빠른 감개 사이에서 당겨요. 재료에 따라 데워 가며 늘려요.`,
     hud:S=>[["늘림",S.dr+"배",0],["지름",Math.round(100/Math.sqrt(S.dr))+"%",1]],
     scene:S=>{ const a=plate("pl",0,0,{w:200+S.dr*45,d:180/Math.sqrt(S.dr),ali:(S.dr-1)/4.2,run:4}), l=part("polymer3Item","rl",-a.w/2-60,0,{kind:"spool",w:64,d:64,h:70,m:"sun",fat:.8}), r=part("polymer3Item","rr",a.w/2+60,0,{kind:"spool",w:64,d:64,h:70,m:"acc",fat:.6}); return {B:[l,a,r],L:[under(a,S.dr<3?"엉킨 사슬":"나란한 사슬"),above(l,"느리게",{tone:"mute"}),above(r,"빠르게",{tone:"mute"})],V:[[-310,0,0],[310,0,0]]}; }},
    {n:"방향과 힘",k:"직접 해보기",h:"늘린 방향이 질겨져요",
     b:`<p>나란한 사슬을 <b>세로</b>(사슬 방향)로 당기면 긴 사슬이 힘을 받아요. <b>가로</b>로는 사슬 사이가 벌어질 뿐이에요.</p>`,
     c:S=>ctl(range("늘림 비율","dr",S.dr,1,5,.5,S.dr+"배","1배","5배")+picks("당기는 방향","dv",["세로","가로"],S.dv))+`<p>늘리기 전을 100으로 하면 <b>${Math.round(S.dv?across(S.dr):along(S.dr))}</b>이에요. ${S.dr===1?"방향 차이가 없어요.":S.dv?"갈라지기 쉬워요.":"훨씬 질겨졌어요."}</p>`,
     r:`포장끈이 한쪽 방향으로는 잘 안 끊기는데 결을 따라 잘 갈라지는 까닭이에요.`,
     hud:S=>[["방향",S.dv?"가로":"세로",0],["버티는 힘",Math.round(S.dv?across(S.dr):along(S.dr))+"",1]],
     scene:S=>{ const a=plate("pl",-90,0,{w:230,d:150,ali:(S.dr-1)/4.2}), v=S.dv, h=v?[[-90,-105],[-90,105]]:[[-240,0],[60,0]], H=h.map(([x,y],i)=>part("bar","h"+i,x,y,{w:v?60:28,d:v?28:60,h:30,m:"sun"})), A=part("bar","al",160,0,{w:44,d:44,h:along(S.dr)*.4,m:v?"steel":"acc"}), B=part("bar","ac",240,0,{w:44,d:44,h:across(S.dr)*.4,m:v?"acc":"steel"}); return {B:[a,...H,A,B],L:[above(A,"세로 "+Math.round(along(S.dr)),{tone:v?"mute":"sun"}),under(B,"가로 "+Math.round(across(S.dr)),{tone:v?"sun":"mute"})],V:[[160,0,230]]}; }},
    {n:"데니어",k:"직접 해보기",h:"실의 굵기는 무게로 말해요",legend:"데니어는 실 9,000m의 무게를 g으로 나타낸 값이에요.",
     b:`<p>실은 너무 가늘어 자로 재기 어려워요. 그래서 <b>9,000m의 무게(g)</b>를 <b>데니어</b>라고 불러요.</p>`,
     c:S=>ctl(range("이 실 100m의 무게","gw",S.gw,.2,5,.2,S.gw.toFixed(1)+"g","0.2g","5g"))+`<p>${S.gw.toFixed(1)}g × 90 = <b>${Math.round(den(S.gw))}데니어</b>. ${den(S.gw)<100?"스타킹처럼 가는 옷감에 쓸 만한 굵기예요.":den(S.gw)<300?"옷이나 가벼운 가방에 쓸 만한 굵기예요.":"튼튼한 가방 천처럼 굵은 실이에요."}</p>`,
     r:`같은 데니어라도 재료의 밀도가 다르면 실제 지름은 조금 달라요.`,
     hud:S=>[["100m 무게",S.gw.toFixed(1)+"g",0],["굵기",Math.round(den(S.gw))+"데니어",1]],
     scene:S=>{ const bb=part("polymer3Item","bb",-170,0,{kind:"spool",m:"acc",w:130,d:130,h:110,fat:.3+S.gw*.13}), sc=part("pad","sc",70,0,{w:150,d:120,h:22,m:"steel",text:S.gw.toFixed(1)+"g"}), th=part("bar","th",250,0,{w:10+S.gw*9,d:10+S.gw*9,h:120,m:"sun"}); return {B:[bb,sc,th],L:[under(bb,"실 100m"),under(sc,"저울"),above(th,Math.round(den(S.gw))+"데니어",{tone:"sun"})]}; }},
    {n:"세 섬유",k:"직접 해보기",h:"나일론, 폴리에스터, 아크릴",
     b:`<p>흔한 합성 섬유 셋이에요. 섬유를 고르고, <b>어울리는 특징</b>을 짝지어 보세요.</p>`,
     c:S=>ctl(picks("섬유","fb",FIB.map(f=>f[0]),S.fb)+picks("특징","ff",FEEL,S.ff))+`<p>${S.ff<0?"특징을 골라 보세요.":S.ff===S.fb?"맞아요. "+FIB[S.fb][1]:"그 특징은 다른 섬유에 더 어울려요."}</p>`,     hud:S=>[["섬유",FIB[S.fb][0],0],["짝",S.ff<0?"–":S.ff===S.fb?"맞아요":"다시",1]],
     scene:S=>{ const B=FIB.map((f,i)=>part("polymer3Item","f"+i,(i-1)*180,0,{kind:"spool",m:["acc","sun","violet"][i],w:i===S.fb?120:84,d:i===S.fb?120:84,h:i===S.fb?130:84,fat:i===2?.85:.6})); return {B,L:B.map((b,i)=>under(b,FIB[i][0],{tone:i===S.fb?"sun":"mute",y:66,dy:34}))}; }},
    {n:"땀과 물",k:"직접 해보기",h:"물을 머금는 정도가 달라요",legend:"보통의 공기 속에서 머금는 물의 대략적인 값이에요. 종류마다 달라요.",
     b:`<p>섬유 <b>속으로</b> 물을 잘 끌어들이는 정도가 달라요. 마른 옷 무게를 정해 비교해요.</p>`,
     c:S=>ctl(range("마른 옷의 무게","cw",S.cw,100,500,50,S.cw+"g","100g","500g"))+table(["섬유","머금는 물"],WET.map(([n,p])=>[n,`<b>${num1(S.cw*p/100)}g</b> (${p}%)`])),
     r:`덜 머금으면 빨리 말라요.`,
     hud:S=>[["면",num1(S.cw*.08)+"g",0],["폴리에스터",num1(S.cw*.004)+"g",1]],
     scene:S=>{ const B=WET.map(([n,p],i)=>part("bar","wt"+i,(i-1.5)*130,0,{h:6+S.cw*p/100*4.5,m:["green","acc","violet","sun"][i],grow:1})); return {B,L:B.map((b,i)=>above(b,`${WET[i][0]} ${num1(S.cw*WET[i][1]/100)}g`,{tone:i===0?"sun":"mute"})),V:[[0,0,210]]}; }},
    {n:"쓰임 고르기",k:"직접 해보기",h:"쓰임에 맞는 실 모양은?",
     b:`<p>같은 재료도 <b>굵기와 가닥 수</b>를 바꾸면 쓰임이 달라져요. 물건에 맞는 실을 골라 보세요.</p>`,
     c:S=>ctl(picks("물건","us",USE.map(u=>u[0]),S.us)+picks("실 모양","ua",SHAPE,S.ua))+`<p>${S.ua<0?"실 모양을 골라 보세요.":S.ua===USE[S.us][1]?"맞아요. "+USE[S.us][2]:"다른 모양이 더 어울려요. 질김, 부드러움, 따뜻함 중 무엇이 먼저일까요?"}</p>`,
     r:`옷감 고르는 이야기는 lifechem 앱의 옷감 레슨에서 이어져요.`,
     hud:S=>[["물건",USE[S.us][0],0],["판정",S.ua<0?"–":S.ua===USE[S.us][1]?"맞아요":"다시",1]],
     scene:S=>{ const u=S.ua, a=part("polymer3Item","l",-220,0,{kind:"spool",m:"sun",w:110,d:110,h:110}), b=part("polymer3Item","r",220,0,{kind:"spool",m:"acc",w:110,d:110,h:110,fat:u===2?.9:.6}); const W=u===0?strands(1,2,-150,150):u===1?strands(9,1,-150,150):u===2?seq(5,i=>({p:seq(21,j=>[-150+j*15,(i-2)*16+(j%2?9:-9),40]),tone:"solid"})):[{p:[[-150,0,40],[150,0,40]],tone:"mute"}]; return {B:[a,b],W,L:[{id:"sh",x:0,y:0,z:40,dy:-70,text:u<0?"어떤 실?":SHAPE[u],tone:"sun"},under(b,USE[S.us][0])]}; }}
  ];
  return {id:"fiber-spinning",title:"실로 뽑고 늘리기",sub:"가늘게 뽑아 늘리면 사슬이 한 방향으로 서서 질겨져요.",legend:EX,key:"방사 연신 데니어 나일론 폴리에스터 아크릴 섬유",
    init:()=>({step:0,ho:1,dr:1,dv:0,gw:1,fb:0,ff:-1,cw:200,us:0,ua:-1}), changed:(S,k)=>{ if(k==="fb") S.ff=-1; if(k==="us") S.ua=-1; },
    goals:[["실 뽑기",0],["늘리면 생기는 일",1],["방향에 따른 힘",2],["데니어 계산",3],["섬유 비교",4],["쓰임에 맞는 실",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();
