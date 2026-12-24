"use strict";
/* ═════════ 1장 빛의 속도와 상대적인 움직임 ═════════ */

/* ───────── 새 부품 (rel1로 시작) ───────── */
// 기차 한 칸: 앞면(+y)에 창과 바퀴, 오른쪽 끝(+x)에 전조등. glow가 1이면 전조등이 환해요.
ART.rel1Train=(w,d,h,o)=>{ const m=mat(o,"acc"), z=10, bh=h-16; let s="";
  s+=cube(0,0,z,w,d,bh,m)+cube(3,3,z+bh,w-6,d-6,6,MAT.navy)+onF(0,z+bh*.14,w,4,d,"var(--sun)");
  const n=Math.max(3,Math.round(w/38)); for(let i=0;i<n;i++) s+=onF(w*(.05+i*.9/n),z+bh*.42,w*.9/n*.62,bh*.42,d,"#d9f0ff");
  s+=onR(d*.16,z+bh*.45,d*.68,bh*.4,w,"#d9f0ff")+onR(d*.3,z+bh*.08,d*.4,bh*.2,w,o.glow?"#fff6b0":"#dcdccb");
  for(const a of [.15,.3,.7,.85]) s+=pg(seq(14,i=>[w*a+8*Math.cos(i/14*2*Math.PI),d,9+8*Math.sin(i/14*2*Math.PI)]),"#24304a");
  return s; };
SIZE.rel1Train=[190,70,64];

// 손전등(오른쪽을 비춰요). bulb가 1이면 가운데에서 사방으로 비추는 전구예요. on이 0이면 꺼져 있어요.
ART.rel1Torch=(w,d,h,o)=>{ const on=o.on!==0;
  if(o.bulb) return cube(w*.2,d*.2,0,w*.6,d*.6,h*.3,MAT.navy)+cyl(w/2,d/2,h*.3,w*.1,h*.28,MAT.steel)+disc(w/2,d/2,h*.62,w*.32,on?"#fff3a0":"#d5d9de")+disc(w/2,d/2,h*.62,w*.2,on?"#fffbe0":"#eceff3");
  return cube(0,d*.3,h*.2,w*.55,d*.4,h*.55,MAT.navy)+cube(w*.5,d*.08,0,w*.5,d*.84,h,MAT.steel)+onR(d*.2,h*.12,d*.6,h*.76,w,on?"#fff3a0":"#9fb1c6")+onT(w*.18,d*.42,w*.14,d*.16,h*.75,"var(--sun)"); };
SIZE.rel1Torch=[84,36,36];

// 빛시계의 거울: 얇은 판. 윗면이 반짝여요.
ART.rel1Mirror=(w,d,h)=>cube(0,0,0,w,d,h,MAT.steel)+onT(w*.08,d*.1,w*.84,d*.8,h,"#cfe8ff")+line([[w*.2,d*.8,h],[w*.4,d*.4,h]],"#fff",2.6)+line([[w*.46,d*.85,h],[w*.64,d*.5,h]],"#fff",2.6);
SIZE.rel1Mirror=[70,60,8];

/* ═════════ GALILEO ═════════ */
const GALILEO=(()=>{
  const LIGHT=299792458, K=14, fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
  const sea=()=>part("pad","sea",0,0,{w:620,d:240,h:3,m:"teal"});
  const hullAt=(cx,cy=0,o={})=>({id:"hull",x:cx-75,y:cy-38,z:3,w:150,d:76,h:26,tone:"acc",...o});
  const deckAt=(cx,cy=0)=>({id:"deck",x:cx-71,y:cy-34,z:29,w:142,d:68,h:3,tone:"dark"});
  const crew=(cx,cy=0)=>[part("person","pa",cx-35,cy,{z:32,m:"sun"}),part("person","pb",cx+35,cy,{z:32,m:"violet"})];
  const ball=(x,y,z)=>({id:"ball",x:x-8,y:y-8,z,w:16,d:16,h:16,...CYL,tone:"sun"});
  const sg=v=>v<0?"−":"+";
  const WALK=[2,0,-2], THROW=[5,-5];
  const rotV=lat=>465.1*Math.cos(lat*Math.PI/180);
  return {id:"galileo",title:"움직이는 방 안에서",sub:"달리는 배 안에서 던진 공은 어떻게 보일까요?",legend:EX,key:"갈릴레이 상대성 원리 관성계 속도 더하기 등속 운동 가속 자전 공전",
    init:()=>({step:0,t:.6,vb:5,mv:0,ex:0,w:0,th:0,win:0,a:1,ac:2,lat:35,bv:20}),
    enter:S=>{ S.t=S.step===1?1:.6; },
    acts:{run:(S,dt)=>{ S.t=(S.t+dt/3)%1; }},
    goals:[["배 위에서 던진 공",1],["어디서나 같은 규칙",2],["속도 더하기",3],["일정한 속도와 가속의 차이",5],["지구도 움직여요",6],["빛에도 더해질까요?",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["배","서 있어요",0],["배 안의 공","초속 5 m",1]];
      if(s===1) return [["배 안에서 본 공","5 m/s",0],["바닷가에서 본 공",`${5+S.vb} m/s`,1]];
      if(s===2) return [["배",S.mv?"달려요":"서 있어요",0],["실험 결과","똑같아요",1]];
      if(s===3){ const g=12+WALK[S.w]+THROW[S.th]; return [["기차","12 m/s",0],["땅에서 본 공",`${g} m/s`,1]]; }
      if(s===4) return [["창문",S.win?"열림":"닫힘",0],["방 안 실험으로",S.win?"풍경을 봐야 알아요":"알 수 없어요",1]];
      if(s===5) return [["배의 속도 변화",["없음","빨라져요","느려져요"][S.a],0],["추의 기울기",S.a?fx(Math.atan(S.ac/9.8)*180/Math.PI,1)+"°":"0°",1]];
      if(s===6) return [["지구 자전",fx(rotV(S.lat),0)+" m/s",0],["지구 공전","29,780 m/s",1]];
      return [["앞쪽 빛(예측)","c + v",1],["뒤쪽 빛(예측)","c − v",1]]; },
    steps:[
      {n:"던지기",k:"개념",h:"배 위에서 공을 던져요",auto:["run",16],
       b:`<p>부두에 서 있는 배 위에서 선원이 동료에게 공을 던져요. 공은 초속 5 m로 날아가요.</p><p>배가 달릴 때는 어떨까요?</p>`,
       scene:S=>{ const p=crew(0), t=S.t, bx=-35+70*t, z=62+120*t*(1-t), h=hullAt(0);
         return {B:[sea(),h,deckAt(0),...p,ball(bx,0,z)],L:[above(p[0],"던지는 사람",{tone:"mute",dy:-56}),above(p[1],"받는 사람",{tone:"mute"}),under(h,"서 있는 배",{tone:"mute"})],V:[[0,-150,150],[0,150,0]]}; }},
      {n:"달리는 배",k:"직접 해보기",h:"달리는 배에서 던지면요?",
       b:`<p>배가 바다를 달려요. 배 안의 사람에게 공은 늘 초속 5 m예요. 바닷가에서 지켜보면 어떻게 보일까요?</p>`,
       c:S=>ctl(range("배의 속도","vb",S.vb,0,10,1,S.vb+" m/s","서 있음","10 m/s")+playBtn("run","던져 보기",16))+`<p>바닷가에서 본 공은 초속 5 + ${S.vb} = <b>${5+S.vb} m</b>로 가요.</p>`,
       r:`속도는 “무엇을 기준으로 재느냐”를 정해야 뜻이 생겨요. 배 안과 바닷가의 답이 달라도 둘 다 맞아요.`,
       scene:S=>{ const t=S.t, cx=-215+S.vb*K*t, p=crew(cx), bx=cx-35+70*t, z=62+120*t*(1-t), h=hullAt(cx), B=[sea(),{...hullAt(-215),id:"h0",tone:"ghost"},h,deckAt(cx),...p,ball(bx,0,z)];
         seq(9,i=>B.push({id:"k"+i,x:-290+i*70,y:100,z:3,w:4,d:18,h:8,tone:"dark thin"}));
         return {B,L:[above({id:"ball",x:bx-8,y:-8,z,w:16,d:16,h:16},`바닷가에서 ${5+S.vb} m/s`,{tone:"sun",dy:-70}),under(h,"배 안에서는 5 m/s",{tone:"mute"})],V:[[-300,0,150],[300,120,0]]}; }},
      {n:"어디서나",k:"직접 해보기",h:"방 안 실험은 어디서나 같아요",
       b:`<p>배 안 선실에서 공으로 실험해요. 배가 서 있을 때와 일정한 속도로 달릴 때 결과가 다를까요?</p>`,
       c:S=>ctl(picks("배","mv",["서 있어요","일정하게 달려요"],S.mv)+GAP+picks("실험","ex",["공 떨어뜨리기","공 위로 던지기"],S.ex))+`<p>공은 ${S.ex?"손 <b>바로 위</b>로 올라갔다 내려와요":"손 <b>바로 아래</b>에 떨어져요"}. 배가 달려도 똑같아요.</p>`,
       r:`갈릴레이가 1632년에 쓴 책에 나오는 이야기예요. 오늘날 상대성 원리라고 불러요.`,
       scene:S=>{ const fl=part("pad","floor",0,0,{w:260,d:150,h:6,m:"steel"}), me=part("person","me",-80,0,{z:6,m:"sun"}), z=S.ex?150:6, b=ball(-45,0,z), g={...ball(-45,0,62),id:"g0",tone:"ghost"};
         const W=[{p:[[-45,0,70],[-45,0,S.ex?150:14]],tone:"mute",arrow:1}], L=[{id:"res",x:-45,y:0,z:S.ex?170:6,dy:S.ex?-30:36,text:S.ex?"손 바로 위":"손 바로 아래",tone:"sun"}];
         if(S.mv){ W.push({p:[[-120,-90,180],[100,-90,180]],tone:"acc",arrow:1}); L.push({id:"run",x:100,y:-90,z:180,dy:-30,text:"배가 달려요",tone:""}); }
         return {B:[fl,me,g,b],W,L,V:[[-140,-90,200],[140,90,0]]}; }},
      {n:"속도 더하기",k:"직접 해보기",h:"여러 속도는 더해서 구해요",
       b:`<p>기차가 초속 12 m로 달려요. 안에서 사람이 걷고 공을 던져요. 땅에서 본 공의 속도는 모두 더해서 구해요.</p>`,
       c:S=>{ const w=WALK[S.w], t=THROW[S.th], g=12+w+t; return ctl(picks("사람이 걸어요","w",["앞으로 2 m/s","가만히","뒤로 2 m/s"],S.w)+GAP+picks("공을 던져요","th",["앞으로 5 m/s","뒤로 5 m/s"],S.th))+`<p>12 ${sg(w)} ${Math.abs(w)} ${sg(t)} 5 = <b>${g} m/s</b>예요.</p>`; },
       r:`방향이 반대면 빼요. 속도는 방향이 있는 양이라서 앞은 +, 뒤는 −로 적고 더하면 돼요.`,
       scene:S=>{ const w=WALK[S.w], t=THROW[S.th], segs=[["기차",12,"acc"],["걷기",w,"sun"],["공",t,"dark"]], B=[], L=[], tr=part("rel1Train","tr",-60,-95,{m:"acc"}), me=part("person","pt",-60,-95,{z:64,m:"sun"}); let cum=0;
         segs.forEach(([nm,v,tone],i)=>{ const x=-250+(v>=0?cum:cum+v)*10, ww=Math.max(3,Math.abs(v)*10), b={id:"s"+i,x,y:55,z:0,w:ww,d:24,h:14,tone}; B.push(b); L.push(i===1?under(b,`${nm} ${sg(v)}${Math.abs(v)}`,{tone:"mute"}):above(b,i?`${nm} ${sg(v)}${Math.abs(v)}`:`${nm} ${v}`,{tone:"mute",dy:i===2?-140:-26})); cum+=v; });
         L.push({id:"tot",x:-250+cum*10,y:67,z:0,dy:110,text:`땅 기준 ${cum} m/s`,tone:"sun"});
         return {B:[tr,me,...B],L,V:[[-260,-130,0],[60,100,0]]}; }},
      {n:"구별 불가",k:"직접 해보기",h:"눈을 가리면 알 수 없어요",
       b:`<p>창문 없는 선실에서 공과 물컵으로 실험해요. 배가 서 있는지 달리는지 알 수 있을까요?</p>`,
       c:S=>ctl(picks("창문","win",["닫음","열음"],S.win)+GAP+picks("배","mv",["서 있어요","일정하게 달려요"],S.mv))+`<p>${!S.win?"공도 물컵도 똑같이 움직여요. <b>알 수 없어요</b>.":S.mv?"탑이 뒤로 지나가요. 풍경과 견준 것이지 방 안 실험은 아니에요.":"탑이 가만히 서 있어요. 배도 서 있는 것 같아요."}</p>`,
       r:`일정한 속도로 곧게 움직이는 기준틀을 관성계라고 해요. 관성계끼리는 방 안 실험으로 구별할 수 없어요.`,
       scene:S=>{ const fl=part("pad","floor",0,0,{w:260,d:130,h:6,m:"steel"}), wall={id:"wall",x:-130,y:-85,z:6,w:260,d:10,h:110,tone:S.win?"ghost":"dark"}, me=part("person","me",-80,10,{z:6,m:"sun"}), cup=part("bucket","cup",70,25,{z:6,w:34,d:34,h:46,n:6,max:10}), bl={...ball(-10,30,6),tone:"sun"}, B=[fl,wall,me,cup,bl], W=[], L=[under(cup,"물컵",{tone:"mute"})];
         if(S.win){ const tw=part("tower","tw",40-(S.mv?60:0),-160,{w:70,d:60,h:120}); B.push(tw); L.push(above(tw,S.mv?"탑이 뒤로 가요":"탑",{tone:S.mv?"sun":"mute"})); if(S.mv) W.push({p:[[100,-215,40],[-80,-215,40]],tone:"sun",arrow:1}); }
         return {B,W,L,V:[[-140,-200,150],[140,100,0]]}; }},
      {n:"가속",k:"직접 해보기",h:"속도가 바뀌면 달라져요",
       b:`<p>배가 출발하거나 급히 멈추면 방 안 실험 결과가 달라져요. 천장의 추는 어느 쪽으로 기울까요?</p>`,
       c:S=>{ const th=Math.atan(S.ac/9.8)*180/Math.PI; return ctl(picks("배의 움직임","a",["일정한 속도","출발","급정지"],S.a)+GAP+range("가속의 크기","ac",S.ac,1,5,1,S.ac+" m/s²","약하게","세게"))+`<p>${S.a?`추가 ${S.a===1?"뒤":"앞"}로 <b>${fx(th,1)}°</b> 기울어요. 방 안 실험으로 <b>알 수 있어요</b>.`:"추가 똑바로 매달려요. 서 있을 때와 똑같아요."}</p>`; },
       r:`속도가 바뀌는 방은 관성계가 아니에요. 가속과 중력은 4장에서 다시 만나요.`,
       scene:S=>{ const th=S.a?Math.atan(S.ac/9.8)*(S.a===1?-1:1):0, L0=110, bx=L0*Math.sin(th), bz=190-L0*Math.cos(th), fl=part("pad","floor",0,0,{w:260,d:130,h:6,m:"steel"}),
           beam={id:"beam",x:-60,y:-6,z:190,w:120,d:12,h:8,tone:"dark"}, str=rod("str",[0,190],[bx,bz],{y:-2,t:4,width:5,tone:"dark"}), bob={id:"bob",x:bx-13,y:-13,z:bz-26,w:26,d:26,h:26,...CYL,tone:"sun"},
           post=[-60,56].map(x=>({id:"pt"+x,x,y:-6,z:6,w:4,d:12,h:184,tone:"dark thin"})), W=[], L=[above(beam,"천장에 매단 추",{tone:"mute"})];
         if(S.a){ const dir=S.a===1?1:-1; W.push({p:[[-90*dir,75,10],[90*dir,75,10]],tone:"acc",arrow:1}); L.push({id:"ad",x:0,y:75,z:10,dy:34,text:S.a===1?"빨라지는 방향 →":"← 느려지는 방향",tone:"mute"}); }
         return {B:[fl,...post,beam,str,bob],W,L,V:[[-120,-60,200],[120,90,0]]}; }},
      {n:"지구도",k:"직접 해보기",h:"우리가 선 지구도 달려요",legend:"막대는 한 칸에 10배씩 커지는 눈금이에요.",
       b:`<p>지구는 하루에 한 바퀴 돌고, 1년에 태양을 한 바퀴 돌아요. 그래도 우리는 달리는 걸 느끼지 못해요.</p>`,
       c:S=>ctl(range("내가 사는 위도","lat",S.lat,0,80,5,S.lat+"°","적도","80°"))+`<p>465 × cos ${S.lat}° ≈ <b>${fx(rotV(S.lat),0)} m/s</b>로 돌고, 공전은 약 <b>29,780 m/s</b>예요.</p>`,
       r:`자전과 공전은 방향이 계속 바뀌어서 엄밀한 관성계는 아니에요. 짧은 실험에서는 거의 관성계로 봐도 돼요.`,
       scene:S=>{ const v=[1.4,rotV(S.lat),250,29780], nm=["걷기","자전","제트기","공전"], B=v.map((x,i)=>part("bar","sp"+i,-195+i*130,0,{w:60,d:60,h:Math.max(6,(Math.log10(x)+.5)*38),m:i===1?"sun":"acc",grow:1,delay:i*60}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${fx(v[i],v[i]<10?1:0)} m/s`,{tone:i===1?"sun":"mute",dy:[-26,-100,-26,-62][i]})),V:[[-195,0,215]]}; }},
      {n:"빛은요?",k:"직접 해보기",h:"빛 속도에도 배 속도가 붙을까요?",legend:"갈릴레이 식으로 예측한 값이에요. 실제 결과는 다음 레슨에서 봐요.",
       b:`<p>공 속도에는 배 속도가 더해졌어요. 앞으로 쏜 빛도 c + v가 될까요? 같은 식을 빛에도 써 봐요.</p>`,
       c:S=>{ const v=S.bv/100*LIGHT; return ctl(range("배의 속도","bv",S.bv,0,50,5,S.bv+"% c","0","50%"))+`<p>예측대로면 앞쪽 빛은 <b>${num(LIGHT+v)} m/s</b>, 뒤쪽 빛은 ${num(LIGHT-v)} m/s예요.</p>`; },
       r:`실제로 재 보면 이 예측은 맞지 않아요. 다음 레슨에서 빛의 속도를 정말로 재려던 이야기를 해요.`,
       scene:S=>{ const k=S.bv/100, tr=part("rel1Train","tr",0,0,{m:"acc",glow:1}), lamp=part("rel1Torch","lamp",0,0,{z:64,bulb:1,w:30,d:30,h:44}), xr=15+(1+k)*130, xl=-15-(1-k)*130;
         return {B:[tr,lamp],W:[{p:[[15,0,92],[xr,0,92]],tone:"sun",arrow:1},{p:[[-15,0,92],[xl,0,92]],tone:"sun",arrow:1}],
           L:[{id:"f",x:xr,y:0,z:92,dy:-30,text:"앞 c + v",tone:"sun"},{id:"r",x:xl,y:0,z:92,dy:-30,text:"뒤 c − v",tone:"sun"},under(tr,`${S.bv}% c로 달리는 배`,{tone:"mute"})],V:[[-180,0,140],[260,0,0]]}; }}
    ]};
})();

/* ═════════ ETHER ═════════ */
const ETHER=(()=>{
  const LIGHT=299792458, VE=29780, BETA=VE/LIGHT, fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
  const RECT=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]], plate=(id,cx,cy,w,d,h,rot,tone)=>({id,x:cx-w/2,y:cy-d/2,z:0,w,d,h,axis:"z",p:RECT,rot,tone});
  // 강: 수영 선수 3 m/s, 거리 100 m
  const along=vr=>100/(3+vr)+100/(3-vr), across=vr=>200/Math.sqrt(9-vr*vr);
  // 마이컬슨 장치: 팔 길이 11 m, 파장 550 nm
  const N0=11*BETA*BETA/550e-9, fringe=a=>N0*Math.cos(2*a*Math.PI/180), shiftAt=v=>2*N0*(v/VE)**2, OBS=.01;
  const dots=()=>seq(24,i=>({id:"e"+i,x:-250+(i%6)*95,y:-150+Math.floor(i/6)*100,z:0,w:7,d:7,h:7,tone:"thin"})).filter(d=>!(Math.abs(d.x-120)<70&&Math.abs(d.y)<70)&&!(d.x<-230&&Math.abs(d.y)<70));
  const HYP=[["에테르를 끌고 가요","지구 곁의 에테르가 같이 움직이면 바람이 없어요. 하지만 별빛의 <b>광행차</b>와 어긋나요."],["팔이 줄어들어요","그 팔이 딱 맞게 줄면 결과가 나와요. 끼워 맞춘 듯하지만, 비슷한 생각이 나중에 다른 까닭으로 다시 나와요."],["에테르는 없어요","빛이 매질 없이 어디서나 같은 속도로 간다면 결과가 저절로 맞아요. 대신 속도 더하기를 다시 생각해요."]];
  const BEL=[["빛 속도는 누가 재도 c","마이컬슨과 몰리의 실험 결과와 어긋나요. 버릴 수 없어요."],["법칙이 관성계마다 같다","방 안 실험으로 움직임을 알 수 있게 돼요. 모든 경험과 어긋나요."],["속도는 그냥 더한다","느린 속도에서만 맞아도 돼요. <b>아인슈타인이 고친 곳</b>이에요."]];
  return {id:"ether",title:"빛이 지나가는 바다는 없다",sub:"빛이 지나가는 매질을 찾으려던 실험이 뜻밖의 결과를 냈어요.",legend:SIM,key:"에테르 마이컬슨 몰리 간섭계 광행차 상대성 원리 광속 불변",
    init:()=>({step:0,air:100,dir:0,vr:1,ang:0,vw:15,h:0,d:2}),
    goals:[["소리와 매질",0],["에테르 바람 예상",2],["간섭계 아이디어",4],["아무 차이도 안 났어요",5],["새 가정이 필요해요",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["종 속 공기",S.air+"%",0],["소리",S.air?"들려요":"안 들려요",1]];
      if(s===1) return [["빛이 지나는 매질","에테르(가정)",1]];
      if(s===2){ const r=[LIGHT-VE,LIGHT+VE,LIGHT*Math.sqrt(1-BETA*BETA)][S.dir], dv=r-LIGHT; return [["예상 속도",num(r)+" m/s",1],["c와의 차이",fx(dv,Math.abs(dv)<10?1:0)+" m/s",0]]; }
      if(s===3) return [["강을 따라",fx(along(S.vr),1)+"초",0],["가로질러",fx(across(S.vr),1)+"초",1]];
      if(s===4) return [["예상 줄무늬",fx(fringe(S.ang),2)+"칸",1],["장치 각도",S.ang+"°",0]];
      if(s===5) return [["예상 이동",fx(shiftAt(S.vw*1000),3)+"칸",0],["관측","0.01칸 이하",1]];
      if(s===6) return [["고른 설명",["끌고 가요","팔이 줄어요","에테르 없음"][S.h],1]];
      return [["버린 믿음",["빛의 속도","관성계 법칙","속도 더하기"][S.d],1]]; },
    steps:[
      {n:"소리",k:"직접 해보기",h:"소리는 공기가 있어야 퍼져요",legend:"공기가 적을수록 소리가 약해진다는 것만 보여 주는 그림이에요.",
       b:`<p>소리는 물체의 떨림이 공기를 타고 퍼지는 거예요. 유리종 속 공기를 빼면 소리는 어떻게 될까요?</p>`,
       c:S=>ctl(range("종 속 공기","air",S.air,0,100,5,S.air+"%","진공","보통"))+`<p>${S.air?`공기가 ${S.air}%일 때 소리는 ${S.air>60?"잘":S.air>20?"약하게":"아주 약하게"} 들려요.`:"공기가 없어서 소리가 <b>전혀 안 들려요</b>."}</p>`,
       r:`17세기에 이미 한 실험이에요. 소리는 떨림을 전해 줄 <b>매질</b>이 꼭 필요해요.`,
       scene:S=>{ const jar={id:"jar",x:-130,y:-70,z:6,w:140,d:140,h:120,tone:"ghost"}, pad=part("pad","base",-60,0,{w:180,d:160,h:6,m:"steel"}), sp=part("pack","spk",-60,0,{z:6,w:46,d:36,h:30,m:"sun",text:"♪"}), n=S.air?1+Math.floor(S.air/40):0, B=[pad,jar,sp], me=part("person","me",190,0,{m:"acc"}), pump=part("pack","pump",-60,150,{w:56,d:44,h:44,m:"acc"});
         seq(n,i=>{ const r=24+i*20; B.push({id:"w"+i,x:-60-r,y:-r,z:8,w:2*r,d:2*r,h:3,...CYL,tone:"ghost"}); });
         return {B:[...B,me,pump],W:[{p:[[-60,76,20],[-60,128,20]],tone:"solid"},...(S.air?[{p:[[12,0,40],[150,0,40]],tone:"sun",arrow:1,flow:go2(1.6,"sun",2)}]:[])],
           L:[above(jar,"유리종",{tone:"mute"}),under(pump,"공기 빼는 펌프",{tone:"mute"}),under(me,S.air?"들려요":"안 들려요",{tone:S.air?"sun":"mute"})],V:[[-60,200,0],[190,-90,130]]}; }},
      {n:"에테르",k:"개념",h:"빛에도 매질이 있을까요?",
       b:`<p>19세기에는 빛이 물결처럼 퍼진다고 알려졌어요. 물결에는 전해 줄 무언가가 있으니, 우주를 채운 가상의 물질을 <b>에테르</b>라고 불렀어요.</p>`,
       scene:()=>{ const sun={id:"sun",x:-300,y:-30,z:40,w:60,d:60,h:60,...CYL,tone:"sun"}, earth=part("globe","earth",120,0,{}), W=[{p:[[-240,0,60],[60,0,60]],tone:"sun",arrow:1,flow:go2(2.2,"sun",3)},{p:[[120,-90,130],[220,-90,130]],tone:"acc",arrow:1}];
         return {B:[...dots(),sun,earth],W,L:[above(sun,"빛",{tone:"sun"}),{id:"et",x:-100,y:100,z:0,dy:30,text:"에테르(가정한 물질)",tone:"mute"},{id:"mv",x:170,y:-90,z:130,dy:-30,text:"지구는 에테르 속을 가요",tone:""}],V:[[-300,-170,0],[300,170,0]]}; }},
      {n:"에테르 바람",k:"직접 해보기",h:"지구에서 재면 방향마다 달라야 해요",
       b:`<p>지구는 초속 약 29.8 km로 태양을 돌아요. 에테르가 가만히 있다면 지구에서 잰 빛의 속도는 방향마다 달라야 해요.</p>`,
       c:S=>{ const r=[LIGHT-VE,LIGHT+VE,LIGHT*Math.sqrt(1-BETA*BETA)][S.dir], dv=r-LIGHT; return ctl(picks("빛이 가는 방향","dir",["지구와 같은 방향","지구와 반대 방향","지구와 직각"],S.dir))+`<p>예상 속도는 <b>${num(r)} m/s</b>예요. c보다 ${fx(Math.abs(dv),Math.abs(dv)<10?1:0)} m/s ${dv<0?"느려요":"빨라요"}.</p>`; },
       r:`차이는 c의 0.01%도 안 돼요. 빛의 속도를 그냥 재서는 알아채기 어려워서 다른 길을 찾았어요.`,
       scene:S=>{ const ea=part("globe","earth",-60,0,{}), d=S.dir, tip=d===0?[200,0]:d===1?[-250,0]:[-60,190], beg=d===0?[-5,0]:d===1?[-115,0]:[-60,50];
         return {B:[ea],W:[{p:[[...beg,70],[...tip,70]],tone:"sun",arrow:1,flow:go2(1.4,"sun",2)},{p:[[-120,0,150],[0,0,150]],tone:"acc",arrow:1},...[-60,0,60].map(y=>({p:[[280,y,60],[230,y,60]],tone:"mute",arrow:1}))],
           L:[{id:"em",x:-60,y:0,z:150,dy:-30,text:"지구가 가는 방향",tone:""},{id:"wd",x:255,y:0,z:60,dy:-34,text:"에테르 바람",tone:"mute"},{id:"lg",x:tip[0],y:tip[1],z:70,dy:-40,text:"빛",tone:"sun"}],V:[[-130,0,170],[290,0,0],[-60,200,0]]}; }},
      {n:"강과 헤엄",k:"직접 해보기",h:"강물을 따라 갈까, 가로질러 갈까",
       b:`<p>초속 3 m로 헤엄치는 선수가 강에서 100 m를 왕복해요. 강물을 따라 갔다 올 때와 가로질러 갔다 올 때, 어느 쪽이 빠를까요?</p>`,
       c:S=>{ const a=along(S.vr), c=across(S.vr); return ctl(range("강물 속도","vr",S.vr,0,2.5,.5,fx(S.vr,1)+" m/s","멈춘 강","빠른 강"))+`<p>따라서 <b>${fx(a,1)}초</b>, 가로질러 <b>${fx(c,1)}초</b>예요. ${S.vr?"물이 흐르면 두 시간이 <b>달라져요</b>.":"물이 멈추면 둘이 똑같아요."}</p>`; },
       r:`선수를 빛으로, 강물을 에테르 바람으로 바꾸면 이 계산이 곧 실험 아이디어예요. 두 길의 시간 차이를 재면 돼요.`,
       scene:S=>{ const a=along(S.vr), c=across(S.vr), river=part("pad","river",-60,-10,{w:360,d:290,h:3,m:"acc"}), me=part("person","sw",-170,50,{z:3,m:"sun"}), t1={id:"t1",x:56,y:44,z:3,w:12,d:12,h:36,tone:"dark"}, t2={id:"t2",x:-176,y:-146,z:3,w:12,d:12,h:36,tone:"dark"}, ta=part("bar","ta",250,60,{w:50,d:50,h:Math.max(4,a*.9),m:"sun",grow:1}), tc=part("bar","tc",250,-60,{w:50,d:50,h:Math.max(4,c*.9),m:"violet",grow:1}),
           W=[{p:[[-150,46,5],[50,46,5]],tone:"sun",arrow:1},{p:[[50,56,5],[-150,56,5]],tone:"sun",arrow:1},{p:[[-176,30,5],[-176,-140,5]],tone:"acc",arrow:1},{p:[[-166,-140,5],[-166,30,5]],tone:"acc",arrow:1}];
         if(S.vr) for(const y of [-100,-30,100]) W.push({p:[[-215,y,6],[95,y,6]],tone:"road",flow:go2(3.2/S.vr,"acc",2)});
         return {B:[river,me,t1,t2,ta,tc],W,L:[above(ta,`따라서 ${fx(a,1)}초`,{tone:"sun"}),under(tc,`가로질러 ${fx(c,1)}초`,{tone:"mute"}),{id:"fw",x:-60,y:110,z:0,dy:30,text:S.vr?"강물 →":"멈춘 강",tone:"mute"}],V:[[-250,-190,0],[300,130,0]]}; }},
      {n:"간섭계",k:"직접 해보기",h:"빛 두 줄기로 바람을 찾아요",legend:"팔 길이 11 m, 파장 550 nm로 계산했어요. 줄무늬 움직임은 4배로 크게 그렸어요.",
       b:`<p>1887년 마이컬슨과 몰리는 빛을 둘로 갈라 직각으로 보냈다 합쳤어요. 에테르 바람이 있다면 장치를 돌릴 때 줄무늬가 움직여야 해요.</p>`,
       c:S=>{ const f=fringe(S.ang); return ctl(range("장치 돌리기","ang",S.ang,0,90,5,S.ang+"°","0°","90°"))+`<p>예상 줄무늬 위치는 <b>${f<0?"−":"+"}${fx(Math.abs(f),2)}칸</b>이에요. 0°와 90°를 견주면 약 <b>${fx(2*N0,1)}칸</b> 달라져요.</p>`; },
       r:`거울로 빛을 여러 번 되튕겨 팔 길이를 11 m로 늘렸어요. 0.4칸이면 눈으로 알아볼 수 있는 크기예요.`,
       scene:S=>{ const a=S.ang*Math.PI/180, R=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)], s=R(-160,0), A=R(110,0), Bm=R(0,-110), sc=R(0,150), sh=fringe(S.ang)*176,
           B=[plate("split",0,0,64,8,44,a-Math.PI/4,"acc"),plate("mA",A[0],A[1],8,48,44,a,"dark"),plate("mB",Bm[0],Bm[1],48,8,44,a,"dark"),plate("src",s[0],s[1],36,36,30,a,"sun"),plate("scr",sc[0],sc[1],56,8,34,a,"dark")];
         seq(3,i=>B.push({id:"f"+i,x:190+i*44+sh,y:-40,z:0,w:18,d:80,h:4,tone:"sun"})); B.push({id:"ref",x:190,y:50,z:0,w:18,d:10,h:6,tone:"dark"});
         const P3=p=>[p[0],p[1],22], O=[0,0], W=[{p:[P3(s),P3(O)],tone:"sun"},{p:[P3(O),P3(A),P3(O)],tone:"sun"},{p:[P3(O),P3(Bm),P3(O)],tone:"acc"},{p:[P3(O),P3(sc)],tone:"solid"},{p:[[-150,-170,40],[-60,-170,40]],tone:"acc",arrow:1}];
         return {B,W,L:[{id:"sp",x:0,y:0,z:44,dy:-30,text:"빛이 갈라지는 곳",tone:"mute"},{id:"fr",x:250,y:0,z:4,dy:36,text:"줄무늬",tone:"sun"},{id:"ea",x:-105,y:-170,z:40,dy:-30,text:"지구가 가는 방향",tone:""}],V:[[-200,-190,0],[340,170,0],[0,200,0]]}; }},
      {n:"아무 차이 없음",k:"직접 해보기",h:"예상한 줄무늬가 안 움직였어요",legend:"예상 이동량은 계산한 값, 관측 한계는 1887년 보고에서 어림한 값이에요.",
       b:`<p>결과는 놀라웠어요. 장치를 돌려도 줄무늬는 0.01칸도 움직이지 않았어요. 에테르 바람이 얼마나 약하면 이 결과와 맞을까요?</p>`,
       c:S=>{ const x=shiftAt(S.vw*1000), ok=x<=OBS; return ctl(range("에테르 바람 속도","vw",S.vw,0,30,1,S.vw+" km/s","없음","30 km/s"))+`<p>예상 줄무늬 이동은 <b>${fx(x,3)}칸</b>이에요. ${ok?"관측과 <b>맞아요</b>. 바람이 거의 없다는 뜻이에요.":"관측(0.01칸 이하)과 <b>안 맞아요</b>."}</p>`; },
       r:`바람 속도가 지구 공전 속도의 약 6분의 1(5 km/s) 이하여야 해요. 그 뒤 더 정밀한 실험도 같은 결론이었어요.`,
       scene:S=>{ const x=shiftAt(S.vw*1000), B=[part("bar","pr",-70,0,{w:80,d:80,h:Math.max(4,x*400),m:x<=OBS?"green":"bad",grow:1}),part("bar","ob",90,0,{w:80,d:80,h:4,m:"acc",grow:1})];
         return {B,L:[above(B[0],`예상 ${fx(x,3)}칸`,{tone:x<=OBS?"":"bad"}),above(B[1],"관측 0.01칸 이하",{tone:"sun",dy:-30}),under(B[0],"에테르 이론",{tone:"mute",dy:120}),under(B[1],"실제",{tone:"mute",dy:120})],V:[[-70,0,175]]}; }},
      {n:"설명 시도",k:"직접 해보기",h:"결과를 설명하려는 생각들",
       b:`<p>사람들은 이 결과를 설명하려고 여러 생각을 냈어요. 하나씩 골라 어떤 점이 걸리는지 살펴봐요.</p>`,
       c:S=>ctl(picks("설명","h",HYP.map(h=>h[0]),S.h))+`<p>${HYP[S.h][1]}</p>`,
       r:`1900년대 초까지 여러 설명이 겨뤘어요. 결국 가장 단순한 생각이 남았어요.`,
       scene:S=>{ const h=S.h, B=[...(h===2?[]:dots().filter((_,i)=>i%2===0)),{id:"c",x:-30,y:-30,z:0,w:60,d:60,h:40,tone:"acc"},{id:"a1",x:30,y:-8,z:0,w:h===1?70:130,d:16,h:20,tone:h===1?"sun":"dark"},{id:"a2",x:-8,y:-160,z:0,w:16,d:130,h:20,tone:"dark"}], L=[];
         if(h===0){ B.push(part("globe","gl",-50,60,{}),{id:"halo",x:-110,y:0,z:0,w:120,d:120,h:130,tone:"ghost"}); L.push({id:"hl",x:-50,y:60,z:130,dy:-30,text:"에테르가 같이 움직여요",tone:"sun"}); }
         if(h===1) L.push({id:"sh",x:70,y:0,z:20,dy:-30,text:"팔이 줄어들어요(크게 그렸어요)",tone:"sun"});
         if(h===2) L.push({id:"no",x:0,y:-60,z:40,dy:-40,text:"에테르가 없어요",tone:"sun"});
         return {B,L,V:[[-200,-190,0],[220,150,0]]}; }},
      {n:"새 가정",k:"직접 해보기",h:"어느 믿음을 의심해야 할까요?",
       b:`<p>빛의 속도가 어디서나 같다는 결과를 받아들이면, 세 가지 믿음 중 하나는 고쳐야 해요. 하나씩 버려 봐요.</p>`,
       c:S=>ctl(picks("버려 볼 믿음","d",BEL.map(b=>b[0]),S.d))+`<p>${BEL[S.d][1]}</p>`,
       r:`아인슈타인은 1905년에 ① 모든 관성계에서 물리 법칙이 같다 ② 진공에서 빛의 속도는 누가 재도 c다, 두 가정을 세웠어요.`,
       scene:S=>{ const keep=S.d===2, B=BEL.map((b,i)=>({id:"p"+i,x:-190+i*130,y:-35,z:0,w:70,d:70,h:100,face:"ABC"[i],fs:30,tone:i===S.d?"ghost":i===2?"sun":"acc"}));
         if(keep) B.push({id:"top",x:-200,y:-45,z:100,w:350,d:90,h:14,tone:"acc"});
         return {B,L:[...B.slice(0,3).map((b,i)=>under(b,["빛의 속도 c","법칙 같음","속도 더하기"][i],{tone:i===S.d?"bad":"mute"})),{id:"vd",x:-25,y:0,z:keep?114:100,dy:-34,text:keep?"새 이론이 서요":"실험·경험과 어긋나요",tone:keep?"sun":"bad"}],V:[[-200,-50,170],[200,50,0]]}; }}
    ]};
})();

/* ═════════ KEEP speed: 5 → 8단계 ═════════ */
{ const LIGHT=299792458, fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
  const LEN=40075e3, TM=[["1마이크로초",1e-6],["1밀리초",1e-3],["0.1초",.1],["1초",1]], LY=LIGHT*31557600;
  const TGT=[["운동장 길이",105],["서울에서 부산까지",325e3],["달까지",384400e3]];
  const dist=m=>m<1e3?fx(m,6)+" m":m<1e6?fx(m/1e3,6)+" km":m<1e8?fx(m/1e3,1)+" km":fx(m/1e3,0)+" km";
  const lap=m=>{ const r=m/LEN; return r>=1?`지구를 약 ${fx(r,1)}바퀴 돌 수 있는 거리예요.`:`지구 한 바퀴의 ${fx(r*100,r<.01?4:1)}%예요.`; };
  const ST=[["태양",499.0047,"s","8.3분 전"],["프록시마 센타우리",4.24,"ly","약 4.2년 전"],["시리우스",8.6,"ly","약 8.6년 전"],["안드로메다 은하",2.5e6,"ly","약 250만 년 전"]];
  const sec=t=>t<1e-6?fx(t*1e9,1)+" ns":t<1e-3?fx(t*1e6,2)+" µs":t<1?fx(t*1e3,2)+" ms":fx(t,2)+" 초";
  const how=s=>s[2]==="s"?"빛으로 "+fx(s[1]/60,1)+"분":(s[1]<100?fx(s[1],s[1]%1?2:0):num(s[1]))+"광년";
  more(KEEP["speed"],{init:{cs:3,tg:0,st:1},goals:[["광속의 정확한 값",0],["빛으로 거리 재기",1],["광년",2]],steps:[
    {n:"광속 c",k:"직접 해보기",h:"빛은 1초에 얼마나 갈까요?",legend:"지구 둘레는 약 40,075 km로 잡았어요.",
     b:`<p>진공에서 빛의 속도 <b>c</b>는 정확히 <b>299,792,458 m/s</b>예요. 1983년부터 1 m의 길이를 이 값으로 정했어요.</p>`,
     c:S=>{ const m=LIGHT*TM[S.cs][1]; return ctl(picks("빛이 달린 시간","cs",TM.map(t=>t[0]),S.cs))+`<p>c × ${TM[S.cs][0]} = <b>${dist(m)}</b>예요.</p><p>${lap(m)}</p>`; },
     r:`1 m는 빛이 1/299,792,458초 동안 가는 거리예요. 그래서 c는 어림값이 아니라 정확한 값이에요.`,
     hud:S=>[["c","299,792,458 m/s",1],["간 거리",dist(LIGHT*TM[S.cs][1]),0]],
     scene:S=>{ const m=LIGHT*TM[S.cs][1], r=m/LEN, g=part("globe","gl",-270,0,{}), bar={id:"bm",x:-200,y:-15,z:0,w:Math.max(3,r*38),d:30,h:24,tone:"sun"}, B=[g,bar];
       seq(9,i=>B.push({id:"tk"+i,x:-200+i*38,y:-22,z:0,w:3,d:44,h:36,tone:"dark thin"}));
       return {B,L:[under(g,"지구 한 바퀴",{tone:"mute"}),above(bar,`빛이 간 거리 ${dist(m)}`,{tone:"sun",dy:-60})],V:[[-300,0,100],[170,0,0]]}; }},
    {n:"거리 재기",k:"직접 해보기",h:"빛이 갔다 오는 시간으로 거리를 재요",legend:"그림 크기는 비례하지 않아요.",
     b:`<p>레이저를 쏘아 되돌아오는 시간을 재면 거리를 알 수 있어요. <b>거리 = c × 왕복 시간 ÷ 2</b>예요.</p>`,
     c:S=>{ const d=TGT[S.tg][1], t=2*d/LIGHT; return ctl(picks("재는 대상","tg",TGT.map(t=>t[0]),S.tg))+`<p>왕복 시간은 2 × ${d<1e3?d+" m":num(d/1e3)+" km"} ÷ c = <b>${sec(t)}</b>예요.</p><p>시계가 1 ns(10억분의 1초)만 틀려도 거리는 약 15 cm 틀려요.</p>`; },
     r:`달까지는 아폴로 때 놓은 반사경으로 지금도 재요. 달은 해마다 3.8 cm쯤 멀어져요.`,
     hud:S=>[["거리",TGT[S.tg][1]<1e3?TGT[S.tg][1]+" m":num(TGT[S.tg][1]/1e3)+" km",0],["왕복 시간",sec(2*TGT[S.tg][1]/LIGHT),1]],
     scene:S=>{ const t=part("rel1Torch","ls",-250,0,{}), k=S.tg, tg=k===0?{id:"tg",x:150,y:-70,z:0,w:12,d:140,h:60,tone:"dark"}:k===1?part("tower","tg",150,0,{}):{id:"tg",x:130,y:-30,z:20,w:60,d:60,h:60,...CYL,tone:"sun"}, en=tg.x-8;
       return {B:[t,tg],W:[{p:[[-200,-8,26],[en,-8,26]],tone:"sun",arrow:1,flow:go2(1.4,"sun",2)},{p:[[en,8,26],[-200,8,26]],tone:"acc",arrow:1,flow:go2(1.4,"acc",2)}],
         L:[under(t,"레이저",{tone:"mute"}),above(tg,TGT[k][0],{tone:"mute"}),{id:"tm",x:-40,y:0,z:26,dy:-34,text:`왕복 ${sec(2*TGT[k][1]/LIGHT)}`,tone:"sun"}],V:[[-300,0,100],[200,0,0]]}; }},
    {n:"광년",k:"직접 해보기",h:"빛이 1년 동안 간 거리",legend:"별 사이의 거리는 비례하지 않게 그렸어요.",
     b:`<p>별까지 거리를 km로 쓰면 숫자가 너무 길어요. 빛이 1년 동안 가는 거리를 한 칸으로 쓰는 단위가 <b>광년</b>이에요.</p>`,
     c:S=>{ const s=ST[S.st], km=s[2]==="s"?s[1]*LIGHT/1e3:s[1]*LY/1e3; return ctl(picks("어디까지?","st",ST.map(x=>x[0]),S.st))+`<p>1광년 = c × 1년 ≈ <b>9.46조 km</b>예요.</p><p>${s[2]==="s"?`${s[0]}까지는 약 1억 5천만 km, 빛으로 <b>8.3분</b>이에요.`:`${s[0]}까지 <b>${how(s)}</b>, 약 ${km<1e16?fx(km/1e12,1)+"조 km":fx(km/1e19,1)+"×10¹⁹ km"}예요.`} 지금 보이는 빛은 <b>${s[3]}</b>에 떠났어요.</p>`; },
     r:`하늘의 별빛은 과거에서 온 소식이에요. 시리우스를 보면 약 8.6년 전의 모습을 보는 거예요.`,
     hud:S=>[["1광년","약 9.46조 km",1],[ST[S.st][0],how(ST[S.st]),0]],
     scene:S=>{ const g=part("globe","gl",-290,0,{}), X=[-150,-15,120,255], B=[g,...ST.map((s,i)=>({id:"st"+i,x:X[i]-18,y:-18,z:30,w:36,d:36,h:36,...CYL,tone:i===S.st?"sun":"dark"}))];
       return {B,W:[{p:[[X[S.st],0,78],[-250,0,78]],tone:"sun",arrow:1,flow:go2(1.8,"sun",3)}],L:[under(g,"지구",{tone:"mute"}),...ST.map((s,i)=>(i%2?above:under)(B[i+1],s[0],{tone:i===S.st?"sun":"mute",...(i%2?{dy:-62}:{})}))],V:[[-300,0,130],[290,0,0]]}; }}
  ]});
}

/* ═════════ EVENTS ═════════ */
const EVENTS=(()=>{
  const LIGHT=299792458, fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n}), us=m=>m/LIGHT*1e6;
  const bolt=(id,x,y,z)=>prism(id,[[x,z],[x+14,z+45],[x+4,z+43],[x+12,z+86],[x-14,z+35],[x-3,z+37]],{y,t:12,tone:"sun"});
  const DIS=[["3 km",3e3],["300 km",300e3],["달 384,400 km",384400e3],["태양 1억 5천만 km",149597870700]];
  const dly=t=>t<1e-3?fx(t*1e6,1)+" µs":t<1?fx(t*1e3,1)+" ms":t<60?fx(t,2)+" 초":`${Math.floor(t/60)}분 ${Math.round(t%60)}초`;
  const EV=[["폭죽",100,5],["번개",-40,2],["종소리",240,8]], FR=[["땅",0],["기차 A",20],["기차 B",-10]];
  const OB=[["철수",60],["영희",150],["민수",300]];
  return {id:"events",title:"사건과 기준틀",sub:"일어난 일을 때와 곳으로 적으면, 적는 사람마다 값이 달라져요.",legend:EX,key:"사건 기준틀 좌표 관찰자 동기화 시계 맞추기 갈릴레이 변환 신호 시간",
    init:()=>({step:0,d:150,v:20,dis:2,px:0,fr:0,v2:20,ev:0,ob:1}),
    goals:[["사건은 곳과 때",0],["멀리 있는 시계 맞추기",1],["기준틀마다 다른 좌표",2],["신호 시간 빼기",3],["같은 사건 다른 기록",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["곳 x","120 m",0],["때 t","5초",1]];
      if(s===1) return [["빛이 가는 시간",fx(us(S.d),3)+" µs",0],["시계를 맞출 값",fx(us(S.d),3)+" µs",1]];
      if(s===2) return [["땅 기준","x=100 m, t=5 s",0],["기차 기준",`x′=${100-S.v*5} m, t′=5 s`,1]];
      if(s===3) return [["빛이 오는 시간",dly(DIS[S.dis][1]/LIGHT),1]];
      if(s===4) return [["A 빛이 닿기까지",fx(us(Math.abs(S.px+300)),3)+" µs",0],["B 빛이 닿기까지",fx(us(Math.abs(S.px-300)),3)+" µs",1]];
      if(s===5) return [["기차 안 간격","곳 0 m · 때 2초",0],["땅 기준 간격",`곳 ${2*S.v2} m · 때 2초`,1]];
      if(s===6){ const e=EV[S.ev]; return [["땅 기준",`x=${e[1]} m, t=${e[2]} s`,0],["기록한 기준틀","3곳",1]]; }
      return [["본 때",fx(us(OB[S.ob][1]),3)+" µs",0],["보정한 사건의 때","0 µs",1]]; },
    steps:[
      {n:"사건",k:"개념",h:"사건은 때와 곳이에요",
       b:`<p>“아까 거기서 펑 터졌어!”라고 하면 어디인지 몰라요. <b>사건</b>을 말하려면 곳과 때가 둘 다 필요해요.</p><p>그래서 사건을 (곳 x, 때 t) 한 쌍으로 적어요.</p>`,
       scene:()=>{ const road=part("pad","road",0,0,{w:520,d:60,h:4,m:"steel"}), f=bolt("bt",60,-6,4), ck=part("clock","ck",60,-120,{t:5/12,w:80,d:80,h:96});
         return {B:[road,f,ck,...seq(7,i=>({id:"rk"+i,x:-262+i*80,y:34,z:0,w:4,d:12,h:6,tone:"dark thin"}))],L:[{id:"px",x:60,y:30,z:0,dy:46,text:"곳 x = 120 m",tone:"sun"},above(ck,"때 t = 5초",{tone:"sun"}),{id:"ev",x:60,y:0,z:94,dy:-26,text:"사건: 펑!",tone:""}],V:[[-260,0,0],[270,130,0]]}; }},
      {n:"시계 맞추기",k:"직접 해보기",h:"멀리 있는 시계는 어떻게 맞출까요",
       b:`<p>길 곳곳에 시계를 둬요. 한쪽 끝에서 번쩍 빛을 내고, 빛이 닿는 순간 시계를 <b>거리 ÷ c</b>에 맞춰요.</p>`,
       c:S=>ctl(range("시계까지 거리","d",S.d,50,300,50,S.d+" m","50 m","300 m"))+`<p>빛이 ${S.d} m를 가는 데 ${fx(us(S.d),3)} µs 걸려요. 그 시계는 <b>${fx(us(S.d),3)} µs</b>로 맞춰 놔요.</p>`,
       r:`이 약속이 한 기준틀 안에서 “같은 때”를 정해요. 달리는 사람에게도 같은 약속이 통할지는 2장에서 따져요.`,
       scene:S=>{ const lamp=part("rel1Torch","lamp",-290,0,{bulb:1,w:30,d:30,h:44}), cx=-250+1.4*S.d, ck=part("clock","ck",cx,0,{t:(S.d/300)*.25+.02,w:70,d:70,h:84}), B=[lamp,ck];
         seq(7,i=>B.push({id:"mk"+i,x:-252+i*70,y:46,z:0,w:4,d:12,h:6,tone:"dark thin"}));
         return {B,W:[{p:[[-270,0,24],[cx-40,0,24]],tone:"sun",arrow:1,flow:go2(1.6,"sun",3)}],L:[under(lamp,"번쩍(0 µs)",{tone:"mute"}),above(ck,`맞출 값 ${fx(us(S.d),3)} µs`,{tone:"sun"})],V:[[-320,0,100],[200,60,0]]}; }},
      {n:"좌표",k:"직접 해보기",h:"관찰자마다 좌표가 달라요",legend:"기차 안 사람은 자기 자리를 0으로 삼아요. 속도가 느려서 갈릴레이 식을 썼어요.",
       b:`<p>땅 위 관찰자와 달리는 기차 안 관찰자가 같은 폭죽 사건을 적어요. 각자 자기 위치를 0으로 삼아서 곳의 값이 달라져요.</p>`,
       c:S=>ctl(range("기차 속도","v",S.v,0,30,5,S.v+" m/s","멈춤","30 m/s"))+`<p>폭죽은 땅 기준 x = 100 m, t = 5 s예요. 기차 기준 x′ = 100 − ${S.v}×5 = <b>${100-S.v*5} m</b>, t′는 <b>5 s</b>예요.</p>`,
       r:`곳은 기준에 따라 달라도, 때는 누구에게나 같다고 믿어 왔어요. 이 믿음이 맞는지는 뒤에서 따져 봐요.`,
       scene:S=>{ const road=part("pad","road",-90,35,{w:520,d:50,h:4,m:"steel"}), f=bolt("bt",-50,28,4), tx=-250+10*S.v, tr=part("rel1Train","tr",tx+75,-70,{m:"acc"}), me=part("person","me",tx,-70,{z:64,m:"sun"});
         return {B:[road,f,tr,me,...seq(9,i=>({id:"rk"+i,x:-250+i*40,y:64,z:0,w:4,d:12,h:6,tone:"dark thin"}))],W:[{p:[[tx,-70,90],[-50,28,90]],tone:"mute"}],L:[{id:"gx",x:-50,y:34,z:0,dy:30,text:"땅 x = 100 m",tone:"sun"},above(me,`기차 x′ = ${100-S.v*5} m`,{tone:""})],V:[[-270,-130,0],[300,80,0]]}; }},
      {n:"늦게 온 빛",k:"직접 해보기",h:"본 때와 일어난 때는 달라요",legend:"평균 거리로 계산한 값이에요.",
       b:`<p>폭발은 터진 순간이 아니라 빛이 눈에 닿은 순간에 보여요. 그래서 <b>일어난 때 = 본 때 − 거리 ÷ c</b>로 되돌려요.</p>`,
       c:S=>{ const t=DIS[S.dis][1]/LIGHT; return ctl(picks("폭발한 곳","dis",DIS.map(d=>d[0]),S.dis))+`<p>12시 정각에 터진 폭발은 <b>${dly(t)}</b> 뒤에 보여요. 보인 때에서 이만큼 빼면 터진 때가 나와요.</p>`; },
       r:`천문학자도 같은 식으로 계산해요. 지금 보는 태양 폭발 영상은 이미 8분 19초 전의 일이에요.`,
       scene:S=>{ const me=part("person","me",-250,0,{m:"acc"}), x=[-120,-30,60,150][S.dis], f=bolt("bt",x,-6,0), ck=part("clock","ck",-250,-100,{w:60,d:60,h:80}), t=DIS[S.dis][1]/LIGHT;
         return {B:[me,f,ck],W:[{p:[[x-16,0,40],[-225,0,40]],tone:"sun",arrow:1,flow:go2(1.6,"sun",3)}],L:[under(me,"관찰자",{tone:"mute"}),{id:"fx",x,y:0,z:0,dy:34,text:`폭발 12시 정각 · ${DIS[S.dis][0]}`,tone:"sun"},{id:"dl",x:-60,y:0,z:40,dy:-90,text:`빛이 오는 시간 ${dly(t)}`,tone:""}],V:[[-300,-130,0],[230,60,0]]}; }},
      {n:"번개 두 번",k:"직접 해보기",h:"먼저 본 번개가 먼저 친 걸까요?",legend:"600 m 떨어진 두 곳에 동시에 친 번개를 가정했어요.",
       b:`<p>땅 위 600 m 떨어진 A, B에 번개가 쳤어요. 서 있는 곳에 따라 두 빛이 닿는 때가 달라요.</p>`,
       c:S=>{ const a=Math.abs(S.px+300), b=Math.abs(S.px-300); return ctl(range("관찰자 위치","px",S.px,-300,300,50,S.px+" m","A쪽 끝","B쪽 끝"))+`<p>A 빛 ${fx(us(a),3)} µs, B 빛 ${fx(us(b),3)} µs. ${S.px?"한쪽이 먼저 보이지만 거리 ÷ c를 빼면 둘 다 <b>0</b>이에요.":"두 빛이 <b>함께</b> 닿아요."} 동시에 친 거예요.</p>`; },
       r:`이렇게 신호 시간을 뺀 값이 그 기준틀에서 사건의 때예요. 이 약속이 2장 동시의 상대성의 출발점이에요.`,
       scene:S=>{ const ox=S.px*.8, me=part("person","me",ox,0,{z:4,m:"sun"}), fa=bolt("fa",-240,-6,4), fb=bolt("fb",240,-6,4), road=part("pad","road",0,0,{w:600,d:50,h:4,m:"steel"});
         return {B:[road,fa,fb,me],W:[{p:[[-240,-10,50],[ox,-10,50]],tone:"sun",arrow:S.px>-300?1:0,flow:S.px>-300?go2(1.4,"sun",2):null},{p:[[240,10,50],[ox,10,50]],tone:"acc",arrow:S.px<300?1:0,flow:S.px<300?go2(1.4,"acc",2):null}],L:[{id:"la",x:-240,y:0,z:90,dy:-30,text:"A",tone:"sun"},{id:"lb",x:240,y:0,z:90,dy:-30,text:"B",tone:"sun"},under(me,"관찰자",{tone:"mute",dy:50})],V:[[-290,0,0],[290,0,120]]}; }},
      {n:"같은 곳",k:"직접 해보기",h:"같은 곳이 틀마다 달라요",legend:"기차 속도가 느려서 갈릴레이 식을 썼어요.",
       b:`<p>달리는 기차 안에서 공이 1초와 3초에 같은 자리에 두 번 튀어요. 기차 안과 땅 위에서 두 사건을 적어 봐요.</p>`,
       c:S=>{ const v=S.v2; return ctl(picks("어느 기준틀?","fr",["기차 안","땅 위"],S.fr)+GAP+range("기차 속도","v2",v,10,30,10,v+" m/s","10","30"))+`<p>${S.fr?`땅에서는 곳이 ${10+v} m와 ${10+3*v} m예요. 간격은 곳 <b>${2*v} m</b>, 때 2초예요.`:"기차 안에서는 곳이 둘 다 10 m예요. 간격은 곳 <b>0 m</b>, 때 2초예요."}</p>`; },
       r:`“같은 곳”이라는 말도 기준틀을 정해야 뜻이 있어요. 때의 간격(2초)은 두 틀에서 같게 나와요.`,
       scene:S=>{ const v=S.v2, K=3.5, g=S.fr, t1=-250+K*(10+v), t2=-250+K*(10+3*v), B=[part("pad","road",-60,60,{w:560,d:44,h:4,m:"steel"}),...seq(8,i=>({id:"rk"+i,x:-252+i*70,y:84,z:0,w:4,d:12,h:6,tone:"dark thin"}))];
         if(g) B.push(part("rel1Train","tr",-250+K*3*v+75,-30,{m:"acc"}),{id:"gh",x:-270+K*v,y:-65,z:0,w:190,d:70,h:64,tone:"ghost"}); else B.push(part("rel1Train","tr",-60,-30,{m:"acc"}));
         const my=g?60:-30, z=g?4:64, x1=g?t1:-60, x2=g?t2:-60;
         B.push({id:"m1",x:x1-9,y:my-9,z,w:18,d:18,h:12,...CYL,tone:"sun"},{id:"m2",x:x2-9,y:my-9,z:z+(g?0:16),w:18,d:18,h:12,...CYL,tone:"acc"});
         return {B,L:g?[{id:"l1",x:x1,y:my,z:z+12,dy:-30,text:"1초",tone:"sun"},{id:"l2",x:x2,y:my,z:z+12,dy:34,text:"3초",tone:""}]:[{id:"l1",x:x1,y:my,z:z+28,dy:-30,text:"1초와 3초에 같은 곳",tone:"sun"}],V:[[-300,-110,0],[240,100,0]]}; }},
      {n:"기록 비교",k:"직접 해보기",h:"같은 사건, 다른 기록",legend:"기차 A는 초속 20 m, 기차 B는 반대로 초속 10 m로 달려요. 갈릴레이 식을 썼어요.",
       b:`<p>사건 하나를 땅, 기차 A, 반대로 달리는 기차 B가 각자 적어요. 곳은 어떻게 다를까요?</p>`,
       c:S=>{ const [nm,x,t]=EV[S.ev]; return ctl(picks("사건","ev",EV.map(e=>e[0]),S.ev))+table(["기준틀","곳 x′","때 t′"],FR.map(([f,v])=>[f,(x-v*t)+" m",t+" s"]))+`<p>땅 기준 x=${x} m, t=${t} s. 곳은 제각각, 때는 같아요.</p>`; },
       r:`이 표가 기준틀 사이의 번역표예요. 갈릴레이 변환이라 하고, 2장에서 빛을 넣어 고쳐요.`,
       scene:S=>{ const [nm,x,t]=EV[S.ev], B=FR.map(([f,v],i)=>{ const xx=x-v*t, k=.7; return {id:"bx"+i,x:xx>=0?-80:-80+xx*k,y:(i-1)*100-12,z:0,w:Math.max(4,Math.abs(xx)*k),d:24,h:16,tone:i===0?"sun":i===1?"acc":"dark"}; });
         return {B:[...B,{id:"or",x:-83,y:-150,z:0,w:6,d:300,h:6,tone:"dark thin"}],L:B.map((b,i)=>({id:"b"+i,x:b.x+b.w/2,y:b.y+12,z:16,dy:i===0?-58:-28,text:`${FR[i][0]} ${x-FR[i][1]*t} m`,tone:i===0?"sun":"mute"})),V:[[-340,0,0],[260,0,0]]}; }},
      {n:"틀과 관찰자",k:"직접 해보기",h:"누가 보느냐가 아니라 어느 틀이냐예요",
       b:`<p>한 기준틀 안에 관찰자가 여럿 있어도, 신호 시간을 빼면 모두 같은 값을 적어요. 달라지는 건 “본 때”뿐이에요.</p>`,
       c:S=>{ const [nm,d]=OB[S.ob]; return ctl(picks("관찰자","ob",OB.map(o=>`${o[0]} (${o[1]} m)`),S.ob))+`<p>${nm}는 빛을 <b>${fx(us(d),3)} µs</b>에 봐요. 거리 ÷ c = ${fx(us(d),3)} µs를 빼면 사건은 <b>t = 0</b>이에요.</p>`; },
       r:`기준틀은 눈 하나가 아니라 자와 시계가 깔린 그물 전체예요. 관찰자는 그 그물의 어느 한 점일 뿐이에요.`,
       scene:S=>{ const f=bolt("bt",-250,-6,4), X=OB.map(o=>-250+o[1]), P3=OB.map((o,i)=>part("person","ob"+i,X[i],0,{z:4,m:i===S.ob?"sun":"acc"})), road=part("pad","road",-10,0,{w:600,d:50,h:4,m:"steel"});
         return {B:[road,f,...P3],W:[{p:[[-234,0,40],[X[S.ob]-24,0,40]],tone:"sun",arrow:1,flow:go2(1.4,"sun",2)}],L:[{id:"fv",x:-250,y:0,z:94,dy:-30,text:"사건 (x=0, t=0)",tone:"sun"},...P3.map((p,i)=>(i%2?under:above)(p,OB[i][0],{tone:i===S.ob?"sun":"mute"}))],V:[[-290,0,100],[160,50,0]]}; }}
    ]};
})();

/* ═════════ KEEP time: 6 → 8단계 ═════════ */
{ const LIGHT=299792458, fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n}), GV=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,.95,.99], gm=v=>1/Math.sqrt(1-v*v);
  // γ − 1을 작은 속도에서도 정확하게 계산해요.
  const gm1=b=>{ const q=Math.sqrt(1-b*b); return b*b/(q*(1+q)); };
  const VH=[["자동차 100 km/h",100/3.6],["제트기 900 km/h",250],["우주정거장 7.66 km/s",7660],["지구 공전 29.8 km/s",29780]];
  const lost=i=>86400*gm1(VH[i][1]/LIGHT), tm=s=>s<1e-6?fx(s*1e9,2)+" ns":s<1e-3?fx(s*1e6,1)+" µs":fx(s*1e3,2)+" ms";
  const SUP={"-":"⁻",0:"⁰",1:"¹",2:"²",3:"³",4:"⁴",5:"⁵",6:"⁶",7:"⁷",8:"⁸",9:"⁹"}, sci=v=>{ const e=Math.floor(Math.log10(v)), m=v/10**e; return fx(m,1)+"×10"+String(e).split("").map(c=>SUP[c]).join(""); };
  more(KEEP["time"],{init:{gi:6,vh:1},goals:[["속도별 γ 값",0],["일상에서 안 보이는 까닭",1]],steps:[
    {n:"γ 표",k:"직접 해보기",h:"속도마다 γ는 얼마일까요?",legend:"왼쪽은 지상에서 본 빛시계, 오른쪽은 γ 막대예요. 빛시계는 속도가 빠를수록 작게 줄여 그렸어요.",
     b:`<p>같은 식에 속도를 바꿔 넣으면 γ가 달라져요. 속도를 올리며 선내 1초가 지상에서 몇 초인지 봐요.</p>`,
     c:S=>{ const v=GV[S.gi], g=gm(v); return ctl(range("우주선 속도","gi",S.gi,0,GV.length-1,1,v+"c","0","0.99c"))+`<p>γ = 1 ÷ √(1 − ${v}²) = <b>${fx(g,3)}</b>. 선내 1초는 지상의 <b>${fx(g,3)}초</b>예요.</p>`; },
     r:`γ는 0.6c에서 1.25, 0.8c에서 약 1.667이에요. 0.99c에서는 7이 넘고, c에 다가갈수록 끝없이 커져요.`,
     hud:S=>[["속도",GV[S.gi]+"c",0],["γ",fx(gm(GV[S.gi]),3),1]],
     scene:S=>{ const v=GV[S.gi], g=gm(v), gb=g*v, s=Math.min(1,190/(110*gb||1)), Hh=110*s, dx=Hh*gb, mb=part("rel1Mirror","mb",-290,0,{}), mt=part("rel1Mirror","mt",-290+dx,0,{z:Hh+8}),
         B=chart(GV.map(gm),{x:-10,sp:26,w:18,d:40,unit:24,id:"g",lag:15,tone:i=>i===S.gi?"sun":"acc"});
       return {B:[mb,mt,...B],W:[{p:[[-290,0,10],[-290+dx,0,Hh+8]],tone:"sun",arrow:1},{p:[[-290,0,10],[-290,0,Hh+8]],tone:"mute"}],
         L:[above(mt,"빛이 가는 길",{tone:"sun"}),above(B[S.gi],`${v}c · γ ${fx(g,3)}`,{tone:"sun"}),under(B[0],"0",{tone:"mute"}),under(B[GV.length-1],"0.99c",{tone:"mute"})],V:[[-330,0,0],[290,0,215]]}; }},
    {n:"일상",k:"직접 해보기",h:"왜 일상에서는 안 보일까요?",legend:"속도 효과만 계산했어요. 중력 효과는 넣지 않았어요.",
     b:`<p>제트기 안의 시계는 땅의 시계와 거의 똑같이 가요. 속도가 c보다 너무 작아서 γ가 1에 아주 가깝기 때문이에요.</p>`,
     c:S=>{ const b=VH[S.vh][1]/LIGHT; return ctl(picks("탈것","vh",VH.map(v=>v[0]),S.vh))+`<p>γ − 1 ≈ <b>${sci(gm1(b))}</b>. 하루가 지나면 시계가 <b>${tm(lost(S.vh))}</b> 느려져요.</p>`; },
     r:`1971년에는 원자시계를 비행기에 싣고 지구를 돌아 차이를 쟀어요. 그 차이에는 중력의 효과도 섞여 있어요.`,
     hud:S=>[["하루에 느려지는 양",tm(lost(S.vh)),1],["γ − 1",sci(gm1(VH[S.vh][1]/LIGHT)),0]],
     scene:S=>{ const B=VH.map((v,i)=>part("bar","vh"+i,-195+i*130,0,{w:60,d:60,h:Math.max(6,(Math.log10(lost(i))+10.5)*28),m:i===S.vh?"sun":"acc",grow:1,delay:i*50})); return {B,L:[above(B[S.vh],tm(lost(S.vh)),{tone:"sun"}),...B.map((b,i)=>under(b,["자동차","제트기","우주정거장","지구 공전"][i],{tone:i===S.vh?"sun":"mute"}))],V:[[-195,0,215]]}; }}
  ]});
}

/* ═════════ MUON ═════════ */
const MUON=(()=>{
  const LIGHT=299792458, TAU=2.2, CM=LIGHT/1e9, H=10, VS=[.6,.9,.99,.999], fx=(v,n=1)=>Number(v.toFixed(n)).toLocaleString("ko-KR",{maximumFractionDigits:n});
  // CM은 km/µs예요.
  const gm=b=>1/Math.sqrt(1-b*b), reach=(b,dil)=>b*CM*TAU*(dil?gm(b):1), surv=(b,dil)=>Math.exp(-H/reach(b,dil));
  const per=p=>{ const n=1e6*p; return n<.1?"거의 0개":n<10?fx(n,1)+"개":num(n)+"개"; }, pc=p=>p<.001?"0.1% 미만":fx(p*100,1)+"%";
  const life=memo(()=>{ const r=rng(7); return seq(100,()=>expo(r,TAU)); });
  const sim=memo((bi,seed)=>{ const r=rng(seed*131+bi*7+3), b=VS[bi], g=gm(b), bins=Array(11).fill(0); for(let i=0;i<10000;i++){ const d=g*b*CM*expo(r,TAU); bins[d>=H?10:Math.floor(d)]++; } return bins; });
  const RING=45, AIR=14;  // 링 둘레 45 m, 그림에서 1 km = 14 px
  return {id:"muon",title:"하늘에서 내려오는 입자",sub:"수명이 2.2 µs뿐인 뮤온이 어떻게 땅까지 올까요?",legend:SIM,key:"뮤온 우주선 수명 시간 지연 길이 수축 입자 가속기 감쇠",
    init:()=>({step:0,t:.3,tt:2,bv:2,td:0,fr:0,vm:3,seed:1,gm:29}),
    enter:S=>{ S.t=.3; },
    acts:{run:(S,dt)=>{ S.t=(S.t+dt/3)%1; }, again:S=>{ S.seed++; }},
    goals:[["우주선과 뮤온",0],["2.2 µs 수명",1],["시간 지연으로 땅에 닿는 까닭",3],["뮤온과 땅의 두 설명",4],["가속기에서의 확인",7]],
    hud:S=>{ const s=S.step, b=VS[S.bv];
      if(s===0) return [["생기는 높이","약 10 km 위",0],["땅의 뮤온","손바닥에 1초에 1개쯤",1]];
      if(s===1) return [["남은 뮤온",life().filter(x=>x>S.tt).length+" / 100",1],["이론값",Math.round(100*Math.exp(-S.tt/TAU))+"%",0]];
      if(s===2) return [["가는 거리",num(reach(b,0)*1000)+" m",0],["100만 개 중 도착",per(surv(b,0)),1]];
      if(s===3) return [["평균 거리",fx(reach(b,S.td),1)+" km",0],["100만 개 중 도착",per(surv(b,S.td)),1]];
      if(s===4) return [["γ",fx(gm(b),2),0],[S.fr?"대기 두께":"뮤온 수명",S.fr?fx(H/gm(b),2)+" km":fx(TAU*gm(b),1)+" µs",1]];
      if(s===5){ const v=VS[S.vm]; return [["땅 쪽 계산",pc(surv(v,1)),0],["뮤온 쪽 계산",pc(Math.exp(-(H/gm(v)/(v*CM))/TAU)),1]]; }
      if(s===6) return [["날려 보낸 뮤온","10,000개",0],["땅에 닿음",num(sim(S.bv,S.seed)[10])+"개",1]];
      const g=S.gm, v=Math.sqrt(1-1/(g*g)); return [["수명",fx(TAU*g,1)+" µs",1],["돈 바퀴 수",num(v*CM*1000*TAU*g/RING)+"바퀴",0]]; },
    steps:[
      {n:"우주선",k:"개념",h:"하늘에서 입자가 쏟아져요",auto:["run",16],
       b:`<p>우주에서 온 빠른 입자(<b>우주선</b>)가 대기에 부딪히면 새 입자가 쏟아져요. 그중 하나가 <b>뮤온</b>이에요.</p><p>뮤온은 지금도 손바닥 위로 1초에 한 개쯤 내려와요.</p>`,
       scene:S=>{ const air={id:"air",x:-70,y:-70,z:5,w:140,d:140,h:145,tone:"ghost"}, gnd=part("pad","gnd",0,0,{w:230,d:200,h:5,m:"steel"}), me=part("person","me",70,40,{z:5,m:"sun"}), B=[gnd,air,me], W=[{p:[[-60,-60,215],[-4,-4,150]],tone:"sun",arrow:1}];
         seq(4,i=>{ const k=(S.t+i/4)%1; B.push({id:"mu"+i,x:-50+i*22-8,y:-20+(i%2)*30-8,z:5+140*(1-k),w:16,d:16,h:16,...CYL,tone:"sun"}); });
         return {B,W,L:[{id:"cr",x:-60,y:-60,z:215,dy:-30,text:"우주선",tone:"sun"},{id:"hi",x:70,y:-70,z:150,dy:-30,text:"약 10 km 위에서 충돌",tone:""},under(me,"땅",{tone:"mute"})],V:[[-60,-60,240],[100,100,0]]}; }},
      {n:"수명",k:"직접 해보기",h:"뮤온은 금방 사라져요",legend:"난수로 뮤온 100개의 수명을 정해 실제로 모의실험했어요.",
       b:`<p>뮤온은 평균 <b>2.2 µs</b>(마이크로초, 100만분의 1초) 안에 다른 입자로 바뀌어요. 뮤온 100개를 지켜봐요.</p>`,
       c:S=>{ const n=life().filter(x=>x>S.tt).length; return ctl(range("지난 시간","tt",S.tt,0,10,.5,fx(S.tt,1)+" µs","0","10 µs"))+`<p><b>${n}개</b>가 남았어요. 이론으로는 ${Math.round(100*Math.exp(-S.tt/TAU))}개쯤이에요. 2.2 µs가 지나면 약 37%가 남아요.</p>`; },
       r:`한 개 한 개의 수명은 제각각이에요. 개수가 많을 때만 이런 매끈한 규칙이 보여요.`,
       scene:S=>{ const L=life(), B=L.map((x,i)=>({id:"m"+i,x:-140+(i%10)*30-8,y:-140+Math.floor(i/10)*30-8,z:0,w:18,d:18,h:12,...CYL,tone:x>S.tt?"sun":"ghost"})), n=L.filter(x=>x>S.tt).length;
         return {B,L:[{id:"cn",x:0,y:-155,z:0,dy:-34,text:`남은 뮤온 ${n} / 100`,tone:"sun"}],V:[[-170,-170,0],[170,170,0]]}; }},
      {n:"그냥 가면",k:"직접 해보기",h:"2.2 µs 동안 몇 m 갈까요?",
       b:`<p>뮤온이 광속에 가깝게 날아도 수명이 2.2 µs뿐이면 멀리 못 가요. 거리 = 속도 × 수명이에요.</p>`,
       c:S=>{ const b=VS[S.bv]; return ctl(picks("뮤온 속도","bv",VS.map(v=>v+"c"),S.bv))+`<p>${b} × 299.8 m/µs × 2.2 µs ≈ <b>${num(reach(b,0)*1000)} m</b>예요. 100만 개 중 땅에 닿는 건 <b>${per(surv(b,0))}</b>예요.</p>`; },
       r:`이렇게 셈하면 땅에서는 뮤온이 거의 안 잡혀야 해요. 그런데 실제로는 아주 많이 잡혀요.`,
       scene:S=>{ const b=VS[S.bv], d=reach(b,0)*AIR, dd=Math.max(3,d), air={id:"air",x:-35,y:-35,z:5,w:70,d:70,h:H*AIR,tone:"ghost"}, seg={id:"reach",x:-15,y:-15,z:5+H*AIR-dd,w:30,d:30,h:dd,tone:"sun"}, gnd=part("pad","gnd",0,0,{w:150,d:150,h:5,m:"steel"});
         return {B:[gnd,air,seg],L:[{id:"top",x:0,y:0,z:5+H*AIR,dy:-30,text:"대기 위쪽 10 km",tone:"mute"},{id:"end",x:0,y:0,z:5+H*AIR-dd,dy:-4,text:`여기서 사라져요 (${num(reach(b,0)*1000)} m)`,tone:"sun"},under(gnd,"땅",{tone:"mute"})],V:[[0,0,H*AIR+30],[0,90,0]]}; }},
      {n:"실제로는",k:"직접 해보기",h:"그런데 땅에 잔뜩 닿아요",
       b:`<p>실제로는 땅에서 뮤온이 아주 많이 잡혀요. 날아가는 뮤온의 수명은 지상에서 보면 γ배로 늘어나요. 다시 계산해 봐요.</p>`,
       c:S=>{ const b=VS[S.bv]; return ctl(picks("뮤온 속도","bv",VS.map(v=>v+"c"),S.bv)+GAP+picks("계산","td",["시간 지연 없이","시간 지연 넣어서"],S.td))+`<p>평균 ${S.td?`수명 ${fx(TAU*gm(b),1)} µs, 거리 `:"거리 "}<b>${fx(reach(b,S.td),S.td?1:2)} km</b>. 100만 개 중 <b>${per(surv(b,S.td))}</b>가 닿아요.</p>`; },
       r:`산 위와 바닷가에서 뮤온 수를 센 1960년대 실험이 이 계산과 맞았어요.`,
       scene:S=>{ const b=VS[S.bv], d=reach(b,S.td)*AIR, air={id:"air",x:-135,y:-35,z:5,w:70,d:70,h:H*AIR,tone:"ghost"}, bar={id:"reachbar",x:60,y:-35,z:5,w:70,d:70,h:Math.max(3,d),tone:"sun"}, gnd=part("pad","gnd",-10,0,{w:300,d:150,h:5,m:"steel"});
         return {B:[gnd,air,bar],L:[above(air,"대기 10 km",{tone:"mute"}),above(bar,`평균 ${fx(reach(b,S.td),S.td?1:2)} km`,{tone:"sun"}),under(gnd,S.td?"지상에서 본 수명이 늘어났어요":"수명 그대로예요",{tone:"mute"})],V:[[0,0,Math.max(H*AIR,d)+20],[0,90,0]]}; }},
      {n:"두 입장",k:"직접 해보기",h:"뮤온에게는 어떻게 보일까요?",
       b:`<p>뮤온 입장에서는 자기 시계가 정상이에요. 대신 땅이 빠르게 다가오고, 대기의 두께가 얇아져 보여요(<b>길이 수축</b>).</p>`,
       c:S=>{ const b=VS[S.bv], g=gm(b), t=(H/g)/(b*CM); return ctl(picks("기준","fr",["땅 기준","뮤온 기준"],S.fr)+GAP+picks("뮤온 속도","bv",VS.map(v=>v+"c"),S.bv))+`<p>${S.fr?`대기 10 ÷ ${fx(g,2)} = <b>${fx(H/g,2)} km</b>. 땅이 ${fx(t,1)} µs 만에 와요.`:`대기는 10 km 그대로, 뮤온 수명은 <b>${fx(TAU*g,1)} µs</b>로 늘어나요.`}</p>`; },
       r:`길이 수축은 2장에서 자세히 배워요. 여기서는 두 입장이 같은 결과를 낸다는 것만 기억해요.`,
       scene:S=>{ const b=VS[S.bv], g=gm(b), f=S.fr, hh=f?H*AIR/g:H*AIR, top=H*AIR+5, gz=f?top-hh-5:0, gnd={id:"gnd",x:-100,y:-70,z:gz,w:200,d:140,h:5,tone:"dark"}, air={id:"air",x:-40,y:-30,z:gz+5,w:80,d:60,h:Math.max(2,hh),tone:"ghost"}, mu={id:"mu",x:-8,y:-8,z:top+4,w:16,d:16,h:16,...CYL,tone:"sun"};
         return {B:[gnd,air,mu],W:[{p:f?[[110,0,gz+5],[110,0,gz+65]]:[[110,0,top],[110,0,top-60]],tone:"sun",arrow:1}],L:[{id:"a",x:0,y:0,z:top+20,dy:-30,text:f?"뮤온(가만히 있어요)":"뮤온(내려가요)",tone:"sun"},under(gnd,`대기 두께 ${fx(hh/AIR,2)} km`,{tone:"mute"})],V:[[0,0,top+40],[0,80,-10]]}; }},
      {n:"둘 다 맞아요",k:"직접 해보기",h:"두 설명은 같은 답을 내요",
       b:`<p>땅 쪽은 “시계가 느려져요”, 뮤온 쪽은 “길이가 줄어요”라고 말해요. 설명은 달라도 결과가 같아야 해요. 확인해 봐요.</p>`,
       c:S=>{ const v=VS[S.vm], p1=surv(v,1), p2=Math.exp(-(H/gm(v)/(v*CM))/TAU); return ctl(picks("뮤온 속도","vm",VS.map(x=>x+"c"),S.vm))+`<p>땅의 계산은 <b>${pc(p1)}</b>, 뮤온의 계산은 <b>${pc(p2)}</b>예요. ${Math.abs(p1-p2)<1e-9?"두 값은 같아요.":"차이가 있어요."}</p>`; },
       r:`어느 기준에서 계산하든 “뮤온이 땅에 닿는다”는 사건은 같아요. 2장에서 이 관계를 식으로 정리해요.`,
       scene:S=>{ const v=VS[S.vm], p1=surv(v,1), p2=Math.exp(-(H/gm(v)/(v*CM))/TAU), a=part("bar","pa",-130,0,{w:70,d:70,h:Math.max(4,p1*190),m:"acc",grow:1}), b=part("bar","pb",130,0,{w:70,d:70,h:Math.max(4,p2*190),m:"sun",grow:1}), eq={id:"eq",x:-24,y:-24,z:0,w:48,d:48,h:44,face:"=",fs:24,tone:"dark"};
         return {B:[a,b,eq],L:[above(a,`땅의 계산 ${pc(p1)}`,{tone:""}),above(b,`뮤온의 계산 ${pc(p2)}`,{tone:"sun"}),under(a,"시간이 느려져요",{tone:"mute"}),under(b,"길이가 줄어요",{tone:"mute"})],V:[[0,0,215]]}; }},
      {n:"모의실험",k:"직접 해보기",h:"뮤온 1만 개를 날려 봐요",legend:"난수로 뮤온 1만 개의 수명을 정해 실제로 모의실험했어요.",
       b:`<p>뮤온 수명은 하나하나 제각각이에요. 속도를 정하고 1만 개를 날려, 몇 km 아래에서 사라지는지 세어 봐요.</p>`,
       c:S=>{ const a=sim(S.bv,S.seed), e=1e4*surv(VS[S.bv],1); return ctl(picks("뮤온 속도","bv",VS.map(v=>v+"c"),S.bv)+GAP+act("again","다시 날리기"))+`<p>땅에 닿은 뮤온은 <b>${num(a[10])}개</b>예요. 식으로 구한 값은 약 ${num(e)}개예요.</p>`; },
       r:`횟수를 늘릴수록 모의실험 결과가 식의 값에 가까워져요. 다시 날리면 조금씩 달라져요.`,
       scene:S=>{ const a=sim(S.bv,S.seed), mx=Math.max(...a), B=chart(a,{sp:40,w:30,d:56,unit:170/mx,id:"h",lag:20,tone:i=>i===10?"sun":"acc"});
         return {B,L:[under(B[0],"10 km 위",{tone:"mute"}),under(B[10],"땅",{tone:"mute"}),above(B[10],`땅에 ${num(a[10])}개`,{tone:"sun"}),{id:"mid",x:-120,y:0,z:0,dy:110,text:"막대는 사라진 높이별 개수",tone:"mute"}],V:[[0,0,190]]}; }},
      {n:"가속기",k:"직접 해보기",h:"가속기 안에서도 확인돼요",auto:["run",16],legend:"링 둘레는 약 45 m로 어림했어요.",
       b:`<p>뮤온을 둥근 가속기 고리에 넣고 광속에 가깝게 돌리면 수명이 늘어난 걸 직접 잴 수 있어요. 1970년대 CERN 실험이 대표적이에요.</p>`,
       c:S=>{ const g=S.gm, v=Math.sqrt(1-1/(g*g)); return ctl(range("γ","gm",g,1,30,1,"γ = "+g,"1","30"))+`<p>수명 2.2 µs × ${g} = <b>${fx(TAU*g,1)} µs</b>. 고리를 <b>${num(v*CM*1000*TAU*g/RING)}바퀴</b> 돌 수 있어요.</p>`; },
       r:`가속기 이야기는 particle 앱에서 더 깊게 다뤄요. 여기서는 같은 시간 지연이 실험실에서도 확인된다는 것만 기억해요.`,
       scene:S=>{ const g=S.gm, R=120, ring=seq(61,i=>[R*Math.cos(i*Math.PI/30),R*Math.sin(i*Math.PI/30),4]), a=S.t*Math.PI*2*3, mu={id:"mu",x:R*Math.cos(a)-9,y:R*Math.sin(a)-9,z:4,w:18,d:18,h:18,...CYL,tone:"sun"}, mg=seq(8,i=>({id:"mg"+i,x:R*Math.cos(i*Math.PI/4)-14,y:R*Math.sin(i*Math.PI/4)-14,z:0,w:28,d:28,h:24,tone:"dark"})),
           b1=part("bar","b1",-30,-210,{w:44,d:44,h:6,m:"acc",grow:1}), b2=part("bar","b2",60,-210,{w:44,d:44,h:Math.max(6,TAU*g*3),m:"sun",grow:1});
         return {B:[...mg,mu,b1,b2],W:[{p:ring,tone:"mute"}],L:[above(b1,"멈춘 뮤온 2.2 µs",{tone:"mute"}),under(b2,`도는 뮤온 ${fx(TAU*g,1)} µs`,{tone:"sun"}),{id:"rg",x:0,y:0,z:0,dy:56,text:"가속기 고리",tone:"mute"}],V:[[-130,-130,0],[130,130,0],[60,-210,100]]}; }}
    ]};
})();
