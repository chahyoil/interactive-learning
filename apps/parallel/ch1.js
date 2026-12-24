"use strict";
/* ═════════ 1장 나누면 얼마나 빨라질까 ═════════ */

/* ───────── 1장 전용 부품 ───────── */
// 멀티코어 CPU 칩: cores개 코어 타일을 격자로, busy개까지 켜고 hot>0.6이면 열기를 표시해요
ART.parallel1Die=(w,d,h,o)=>{
  const cores=o.cores||4, busy=o.busy??cores, hot=o.hot||0;
  const z0=h*.26, subH=h*.38, dieZ=z0+subH, dieH=h*.36;
  let s="";
  for(let i=0;i<7;i++){
    s+=cube(w-7,d*.1+i*d*.8/7,0,7,d*.045,z0+3,MAT.steel);
    s+=cube(w*.1+i*w*.8/7,d-7,0,w*.045,7,z0+3,MAT.steel);
  }
  s+=cube(3,3,z0,w-9,d-9,subH,MAT.teal);
  const pad=14, dw=w-pad*2-4, dd=d-pad*2-4;
  s+=cube(pad,pad,dieZ,dw,dd,dieH,MAT.navy);
  const cols=cores<=1?1:cores<=2?2:cores<=4?2:cores<=8?4:cores<=16?4:8;
  const rows=Math.max(1,Math.ceil(cores/cols));
  const gx=dw*.08, gy=dd*.08, cw=(dw-gx*2)/cols, cd=(dd-gy*2)/rows;
  const gap=Math.min(3.5,Math.min(cw,cd)*.18);
  const col=hot>.6?"var(--bad)":o.col==="sun"?"var(--sun)":o.col==="green"?"#55a66d":"var(--acc-l)";
  for(let i=0;i<cores;i++){
    const c=i%cols, r=Math.floor(i/cols), on=i<busy;
    s+=onT(pad+gx+c*cw+gap/2,pad+gy+r*cd+gap/2,cw-gap,cd-gap,dieZ+dieH,on?col:"#46536c",'class="k"');
  }
  if(hot>.6){
    for(let k=-1;k<=1;k++){
      const [a,b]=P(w*.48+k*18,d*.48-k*12,dieZ+dieH+8);
      s+=`<path class="i" d="M${a.toFixed(1)} ${b.toFixed(1)}q-4-7 0-14q4-7 0-14" style="fill:none;stroke:var(--bad);stroke-width:2.3"/>`;
    }
  }
  if(o.lbl) s+=word(o.lbl,"F",w*.48,d-6,z0+subH*.5,11,"#fff");
  return s;
};
SIZE.parallel1Die=[136,136,34];

// 곡선 그래프 판: curve/curve2([nx,ny] 0~1), ref, ceil(천장선), dot/dot2([nx,ny])
ART.parallel1Plot=(w,d,h,o)=>{
  const Y=d*.55;
  let s=cube(w*.28,d*.18,0,w*.44,d*.72,6,MAT.steel)+cube(w*.44,d*.42,6,w*.12,7,h*.14,MAT.steel)+cube(0,d*.38,h*.18,w,d*.17,h*.82,MAT.navy);
  const sx=w*.05, sw=w*.9, sz=h*.23, sh=h*.71;
  s+=onF(sx,sz,sw,sh,Y,"#101a30");
  const px=sx+sw*.1, pw=sw*.82, pz=sz+sh*.14, ph=sh*.74;
  const pt=(nx,ny)=>[px+Math.max(0,Math.min(1,nx))*pw,Y,pz+Math.max(0,Math.min(1,ny))*ph];
  for(let i=1;i<4;i++){
    s+=line([pt(0,i/4),pt(1,i/4)],"rgba(255,255,255,.11)",1);
    s+=line([pt(i/4,0),pt(i/4,1)],"rgba(255,255,255,.11)",1);
  }
  s+=line([pt(0,1),pt(0,0),pt(1,0)],"rgba(255,255,255,.45)",1.5);
  if(o.ref) s+=line(o.ref.map(([a,b])=>pt(a,b)),"rgba(255,255,255,.32)",1.6,'stroke-dasharray="4 4"');
  if(o.ceil!==undefined&&o.ceil<=1) s+=line([pt(0,o.ceil),pt(1,o.ceil)],"#ff8e7a",1.8,'stroke-dasharray="5 4"');
  if(o.curve2) s+=line(o.curve2.map(([a,b])=>pt(a,b)),o.col2||"#7cc4ff",2.5);
  if(o.curve) s+=line(o.curve.map(([a,b])=>pt(a,b)),o.col||LED.ok,2.8);
  const mark=(dt,c)=>{
    if(!dt) return "";
    const [cx,cy]=P(...pt(dt[0],dt[1]));
    return line([pt(dt[0],0),pt(dt[0],dt[1])],"rgba(255,255,255,.35)",1.2,'stroke-dasharray="3 3"')+`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.8" style="fill:${c};stroke:#fff;stroke-width:1.6"/>`;
  };
  s+=mark(o.dot2,o.col2||"#7cc4ff")+mark(o.dot,o.dcol||"var(--sun)");
  if(o.xlab) s+=word(o.xlab,"F",px+pw*.85,Y,sz+sh*.06,10,"rgba(255,255,255,.72)");
  if(o.ylab) s+=word(o.ylab,"F",px+pw*.16,Y,sz+sh*.92,10,"rgba(255,255,255,.72)");
  return s;
};
SIZE.parallel1Plot=[210,56,154];

// 일꾼 작업 시간표 판: lanes=[[ [시작0~1, 길이0~1, 재질], … ], …], cut(세로 기준선 0~1)
ART.parallel1Work=(w,d,h,o)=>{
  const lanes=o.lanes||[], n=Math.max(1,lanes.length), bh=o.bh||14;
  let s=cube(0,0,0,w,d,8,MAT.pad)+onT(5,5,w-10,d-10,8,"rgba(15,23,42,.06)");
  const mx=10, my=10, uw=w-mx*2, ud=d-my*2, step=ud/n, ld=Math.min(20,Math.max(7,step*.66));
  for(let i=0;i<n;i++){
    const ly=my+i*step+(step-ld)/2;
    s+=onT(mx,ly,uw,ld,8.2,"rgba(100,116,139,.16)");
    const segs=[...lanes[i]].sort((a,b)=>a[0]-b[0]);
    for(const [st,ln,mk] of segs){
      const a=Math.max(0,Math.min(1,st)), b=Math.max(0,Math.min(1-a,ln));
      if(b>.005) s+=cube(mx+a*uw,ly,8.4,Math.max(2,b*uw-1.2),ld,bh,MAT[mk]||MAT.acc);
    }
  }
  if(o.cut!==undefined&&o.cut>0&&o.cut<=1){
    const cx=mx+o.cut*uw;
    s+=line([[cx,my-3,8.6+bh],[cx,d-my+3,8.6+bh]],"var(--bad)",2.2,'stroke-dasharray="5 4"');
  }
  if(o.cap) s+=word(o.cap,"F",w/2,d,4,10.5,"#35445f");
  return s;
};
SIZE.parallel1Work=[220,128,30];

/* ───────── 1. 왜 나눠서 계산할까 ───────── */
const WHYPAR=(()=>{
  const WS=[1,2,4,8,16,32,64];
  const TASKS=[
    ["사진 1,000장 밝기 조절",1,"사진마다 서로 관계가 없어 <b>마음껏 나눠서</b> 동시에 처리할 수 있어요."],
    ["1부터 100만까지 합계",1,"구간별로 부분 합을 따로 구한 뒤 마지막에 더하면 <b>잘 나뉘어요.</b>"],
    ["암호 해시 100번 이어 계산",0,"앞 번 결과가 나와야 다음 계산을 시작할 수 있어 <b>순서대로만</b> 해요."],
    ["계좌 잔액 순서대로 기록",0,"입출금 순서가 바뀌면 잔액이 틀어져 <b>한 줄로 세워</b> 처리해야 해요."]
  ];
  const ovTime=(w,ov)=>64/w+(ov?(w-1):0);
  const concLanes=(mode,clk)=>{
    if(mode===0){
      const seg=[];
      for(let i=0;i<Math.min(clk,8);i++) seg.push([i/8,.12,i%2?"sun":"acc"]);
      return [seg];
    }
    const done=Math.min(clk,4), a=[], b=[];
    for(let i=0;i<done;i++){ a.push([i/8,.12,"acc"]); b.push([i/8,.12,"sun"]); }
    return [a,b];
  };
  return {
    id:"why-parallel",title:"왜 나눠서 계산할까",sub:"코어 하나를 더 빠르게 만들기 어려워져, 이제는 일꾼을 늘려요.",
    legend:SIM,key:"병렬 계산 멀티코어 클럭 발열 속도 향상 동시성",
    init:()=>({step:0,w:4,work:256,mode:0,clk:8,task:0,ov:0,w5:4}),
    enter:S=>{ S.clk=S.mode?4:8; },
    changed:(S,k)=>{ if(k==="mode") S.clk=S.mode?4:8; },
    acts:{
      tick:S=>{ const lim=S.mode?4:8; if(S.clk>=lim){ S.clk=1; return true; } S.clk++; if(S.clk>=lim) return false; },
      resetClk:S=>{ S.clk=0; }
    },
    goals:[["클럭의 벽과 멀티코어",0],["여럿이 나누기와 속도 향상",1],["동시성과 병렬성의 차이",3],["나눌 수 있는 일 가리기",4],["맞추는 비용과 앱의 길",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["예전 방법","클럭 올리기",0],["요즘 방법","코어 늘리기",1]];
      if(s===1) return [["일꾼 수",S.w+"명",0],["걸리는 시간",num1(64/S.w)+"초",1]];
      if(s===2) return [["혼자 시간",S.work+"초",0],["여럿 시간",num1(S.work/S.w)+"초",0],["이상적 향상",S.w+"배",1]];
      if(s===3){ const lim=S.mode?4:8; return [["방식",S.mode?"병렬 (코어 2개)":"동시 (코어 1개)",0],["끝나는 시간",lim+"초",1]]; }
      if(s===4) return [["판정",TASKS[S.task][1]?"나눌 수 있어요":"순서대로 해야 해요",1]];
      if(s===5){ const t=ovTime(S.w5,S.ov); return [["계산 시간",num1(64/S.w5)+"초",0],["맞추는 시간",(S.ov?S.w5-1:0)+"초",0],["총 시간",num1(t)+"초",1]]; }
      return [["전체 코스","4장 · 24레슨",1]];
    },
    steps:[
      {n:"클럭의 벽",k:"개념",h:"혼자 더 빨리 뛰는 데는 한계가 있어요",legend:EX,
       b:`<p>달리기 선수 한 명이 초당 발을 구르는 속도(<b>클럭</b>)를 계속 올리면 금방 지쳐요. CPU도 클럭을 높일수록 열과 전력이 크게 늘어 한계에 부딪혔어요.</p><p>그래서 한 코어를 무작정 빠르게 만들기보다, 코어를 여러 개 넣는 <b>멀티코어</b>로 방향을 바꿨어요.</p>`,
       r:`실제 CPU는 2000년대 중반 이후 클럭이 크게 오르지 않고, 대신 코어 수를 늘려 성능을 키웠어요.`,
       scene:()=>{
         const a=part("parallel1Die","d1",-185,10,{cores:1,hot:1,lbl:"1코어"}), b=part("parallel1Die","d2",165,10,{cores:8,col:"green",lbl:"8코어"});
         const h1=part("bar","hb1",-185,-125,{w:44,d:44,h:125,m:"bad",grow:1}), h2=part("bar","hb2",165,-125,{w:44,d:44,h:48,m:"green",grow:1});
         return {B:[h1,h2,a,b],L:[above(h1,"발열 높음",{tone:"bad"}),under(a,"클럭만 올리기"),above(h2,"발열 안정",{tone:"ok"}),under(b,"코어 나누기",{tone:"sun"})],W:[{...link(a,b),arrow:1,tone:"sun"}],V:[[0,-130,140]]};
       }},
      {n:"여럿이 나누기",k:"직접 해보기",h:"일을 나눠 맡으면 시간이 줄어요",
       b:`<p>계산 상자 <b>64개</b>를 혼자 처리하면 64초가 걸려요. 일꾼 수를 바꿔 한 명 몫을 확인해 보세요.</p>`,
       c:S=>ctl(pickN("일꾼 수","w",WS,S.w,"명"))+`<p>한 명당 <b>${num1(64/S.w)}개</b>를 맡아 <b>${num1(64/S.w)}초</b> 만에 끝나요. ${S.w===1?"일꾼을 늘려 보세요.":S.w===64?"한 개씩 맡아 가장 빨라요.":"일꾼 수에 반비례해 줄어요."}</p>`,
       r:`실제로는 나누고 모으는 비용이 붙지만, 먼저 이상적인 기준부터 익혀요.`,
       scene:S=>{
         const d=part("parallel1Die","die",-175,15,{cores:S.w,col:"acc",lbl:`${S.w}명`});
         const b=part("bar","per",30,15,{w:64,d:58,h:Math.max(8,140*(1/S.w)),m:S.w===1?"sun":"acc",grow:1});
         const ck=part("clock","ck",215,15,{t:Math.max(.03,1/S.w),st:S.w===1?"bad":"ok"});
         return {B:[d,b,ck],L:[under(d,`일꾼 ${S.w}명`),above(b,`1명 몫 ${num1(64/S.w)}개`,{tone:"sun"}),under(ck,`총 ${num1(64/S.w)}초`)],V:[[30,15,165]]};
       }},
      {n:"이상적 향상",k:"직접 해보기",h:"이상적인 속도 향상은 일꾼 수예요",
       b:`<p>혼자 걸린 시간을 여럿이 걸린 시간으로 나눈 값이 <b>속도 향상</b>이에요. 일 크기와 일꾼 수를 바꿔 직접 계산해 보세요.</p>`,
       c:S=>ctl(range("전체 일 크기","work",S.work,64,512,64,S.work+"초","64초","512초")+pickN("일꾼 수","w",WS,S.w,"명"))+`<p>${S.work}초 ÷ ${num1(S.work/S.w)}초 = <b>${S.w}배</b>예요. 일 크기가 바뀌어도 방해 요소가 없다면 이상적 속도 향상은 늘 일꾼 수와 같아요.</p>`,
       scene:S=>{
         const ideal=seq(17,i=>[i/16,i/16]);
         const pl=part("parallel1Plot","pl",-145,10,{curve:ideal,dot:[S.w/64,S.w/64],xlab:"일꾼",ylab:"배수"});
         const b1=part("bar","t1",115,35,{w:54,d:50,h:18+S.work/512*135,m:"steel",grow:1});
         const b2=part("bar","tn",235,35,{w:54,d:50,h:Math.max(6,18+(S.work/S.w)/512*135),m:"acc",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`이상적 향상 ${S.w}배`,{tone:"sun"}),above(b1,`혼자 ${S.work}초`,{tone:"mute"}),under(b2,`${S.w}명 ${num1(S.work/S.w)}초`,{tone:"ok"})],V:[[115,35,170]]};
       }},
      {n:"동시와 병렬",k:"직접 해보기",h:"번갈아 하기와 진짜 함께 하기",legend:EX,
       b:`<p>한 명이 번갈아 하면 <b>동시성</b>, 둘이 같은 순간에 맡으면 <b>병렬성</b>이에요.</p>`,
       c:S=>ctl(picks("실행 방식","mode",["동시 (코어 1개)","병렬 (코어 2개)"],S.mode)+GAP+playBtn("tick","1초씩 진행",420))+`<p>${S.mode?`코어 2개가 함께 처리해 <b>4초</b> 만에 끝나요. (${Math.min(S.clk,4)}/4초)`:`코어 1개가 번갈아 처리해 <b>8초</b> 걸려요. (${Math.min(S.clk,8)}/8초)`}</p>`,
       r:`os 앱의 스레드 여럿이 코어 하나를 나누면 동시성, 코어 여럿이면 병렬성이에요.`,
       scene:S=>{
         const c1=part("chip","c1",-225,S.mode?-65:0,{w:76,d:76,m:"acc",text:"A"});
         const B=[c1], L=[];
         if(S.mode){
           const c2=part("chip","c2",-225,75,{w:76,d:76,m:"sun",text:"B"});
           B.push(c2); L.push(under(c2,"코어 2"));
         }
         L.push(above(c1,S.mode?"코어 1":"코어 1개 (번갈아)",{tone:"mute"}));
         const wk=part("parallel1Work","wk",100,10,{w:260,d:120,lanes:concLanes(S.mode,S.clk),cut:S.mode?.5:1,cap:S.mode?"4초에 완료":"8초에 완료"});
         B.push(wk); L.push(above(wk,S.mode?"같은 순간에 둘 다 진행":"A·B 번갈아 진행",{tone:S.mode?"ok":"sun"}));
         return {B,L,W:[{...link(c1,wk),flow:go2(1.4,"acc",1)}],V:[[-225,95,0],[240,0,70]]};
       }},
      {n:"나눌 수 있나",k:"직접 해보기",h:"모든 일을 나눌 수 있는 건 아니에요",legend:EX,
       b:`<p>앞 결과가 끝나야 다음을 할 수 있으면 나누기 어려워요. 네 가지 일을 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("어떤 일인가요?","task",TASKS.map(t=>t[0]),S.task))+`<p>${TASKS[S.task][2]}</p>`,
       r:`독립적인 일과 순서가 묶인 일을 가르는 게 병렬 계산의 첫걸음이에요.`,
       scene:S=>{
         const ok=TASKS[S.task][1];
         if(ok){
           const h=part("hub","hb",-230,0,{m:"acc"}), ps=seq(4,i=>part("pack","pk"+i,110,(i-1.5)*95,{w:64,d:48,h:34,m:["acc","sun","green","violet"][i],text:"몫 "+(i+1),fs:13}));
           return {B:[h,...ps],L:[under(h,"일 나누기"),above(ps[0],"서로 독립 · 동시 실행",{tone:"ok"})],W:ps.map(b=>({...link(h,b,{at:-70}),flow:go2(1.3,"green",1)})),V:[[110,-160,0],[110,160,0]]};
         }
         const ps=seq(4,i=>part("pack","pk"+i,-210+i*140,0,{w:68,d:54,h:38,m:i===0?"sun":"bad",text:(i+1)+"단계",fs:13}));
         return {B:ps,L:[above(ps[1],"앞 결과가 있어야 다음 시작",{tone:"bad"}),under(ps[2],"순서대로만 가능")],W:seq(3,i=>({...link(ps[i],ps[i+1]),arrow:1,tone:"bad"})),V:[[-210,0,0],[210,0,70]]};
       }},
      {n:"나누는 비용",k:"직접 해보기",h:"일꾼이 늘면 맞추는 비용도 생겨요",
       b:`<p>64초짜리 일을 나눠도, 일꾼이 늘면 일을 배분하고 결과를 합치는 <b>맞추는 비용</b>이 붙어요. 비용이 있을 때 가장 빠른 일꾼 수를 찾아보세요.</p>`,
       c:S=>{
         const t=ovTime(S.w5,S.ov), c=64/S.w5, o=S.ov?S.w5-1:0;
         return ctl(pickN("일꾼 수","w5",[1,2,4,8,16],S.w5,"명")+GAP+picks("맞추는 비용","ov",["없음","일꾼마다 1초"],S.ov))+`<p>계산 ${num1(c)}초 + 맞춤 ${o}초 = <b>${num1(t)}초</b>. ${!S.ov?"비용이 없으면 늘릴수록 빨라져요.":S.w5===8?"<b>8명(15초)</b>이 가장 빨라요!":S.w5===16?"맞추는 비용(15초)이 커져 8명보다 <b>오히려 느려졌어요.</b>":"8명과 16명도 비교해 보세요."}</p>`;
       },
       scene:S=>{
         const c=64/S.w5, o=S.ov?S.w5-1:0, d=part("parallel1Die","d5",-205,10,{cores:S.w5,col:S.ov&&S.w5===16?"sun":"acc"});
         const b1=part("bar","bc",30,10,{w:60,d:54,h:Math.max(6,c*2.4),m:"acc",grow:1});
         const b2=part("bar","bo",185,10,{w:60,d:54,h:Math.max(4,o*8),m:o>10?"bad":"sun",grow:1});
         return {B:[d,b1,b2],L:[under(d,`일꾼 ${S.w5}명`),above(b1,`계산 ${num1(c)}초`),under(b2,`맞춤 ${o}초`,{tone:o>10?"bad":"sun"})],V:[[30,10,175]]};
       }},
      {n:"이 앱의 길",k:"개념",h:"앞으로 네 장에서 따라갈 길이에요",legend:EX,
       b:`<p>이 앱은 <b>병렬 계산</b>이 왜 빨라지고 어디서 막히는지를 네 장으로 풀어가요. 1장에서는 속도 향상 공식과 한계를 먼저 계산해 봐요.</p><table class="calc"><tr><th>장</th><th>다루는 주제</th></tr><tr><td><b>1장</b></td><td>암달·구스타프슨, 효율, 임계 경로, 조각 크기</td></tr><tr><td><b>2장</b></td><td>SIMD 벡터화, 메모리 대역폭, 캐시 줄과 거짓 공유</td></tr><tr><td><b>3장</b></td><td>경쟁 상태, 원자 연산, 락 비용과 교착</td></tr><tr><td><b>4장</b></td><td>맵·리듀스, 부하 불균형, 일 훔치기와 파이프라인</td></tr></table>`,
       scene:()=>{
         const n1=part("parallel1Die","ch1",-270,0,{w:92,d:92,h:28,cores:4,col:"sun"}), n2=part("chip","ch2",-90,0,{w:84,d:84,m:"acc",icon:"bolt"});
         const n3=part("safe","ch3",90,0,{w:72,d:64,h:66,m:"steel"}), n4=part("hub","ch4",265,0,{w:92,d:84,h:34,m:"green"});
         return {B:[n1,n2,n3,n4],L:[above(n1,"1장 속도 법칙",{tone:"sun"}),under(n2,"2장 캐시·SIMD"),above(n3,"3장 자료 지키기"),under(n4,"4장 나누고 합치기")],W:[link(n1,n2,{arrow:1}),link(n2,n3,{arrow:1}),link(n3,n4,{arrow:1})]};
       }}
    ]
  };
})();

/* ───────── 2. 암달의 법칙 ───────── */
const AMDAHL=(()=>{
  const WS=[1,2,4,8,16,32,64];
  const amd=(sPct,w)=>1/(sPct/100+(1-sPct/100)/w);
  const curvePts=(sPct,maxY)=>seq(33,i=>{ const w=1+i*63/32; return [(w-1)/63,Math.min(1,amd(sPct,w)/maxY)]; });
  const workerLanes=(sPct,w)=>{
    const s=sPct/100, par=(1-s)/w, show=Math.min(w,6), lanes=[];
    for(let i=0;i<show;i++) lanes.push(i===0?[[0,s,"sun"],[s,par,"acc"]]:[[s,par,"acc"]]);
    return lanes;
  };
  const S2=[5,10,20,50];
  const FIX=[
    ["그대로 (8명 · 20%)",8,20],
    ["일꾼 4배 (32명 · 20%)",32,20],
    ["순차 절반 (8명 · 10%)",8,10]
  ];
  return {
    id:"amdahl",title:"암달의 법칙",sub:"순서대로만 해야 하는 부분이 전체 속도의 천장을 정해요.",
    legend:SIM,key:"암달의 법칙 순차 비율 병렬 비율 속도 향상 천장",
    init:()=>({step:0,s:20,wi:3,s2:0,w3:16,fix:0,s5:10,wi5:3}),
    goals:[["순차 비율과 병렬 비율",0],["암달의 공식 계산하기",1],["일꾼을 늘려도 생기는 천장",2],["순차 5%의 20배 한계",3],["순차 부분 줄이기가 먼저",4],["알맞은 일꾼 수 고르기",5]],
    hud:S=>{
      const st=S.step;
      if(st===0) return [["순차 몫",S.s+"초",1],["병렬 몫",(100-S.s)+"초",0]];
      if(st===1){ const w=WS[S.wi], sp=amd(S.s,w); return [["일꾼",w+"명",0],["걸린 시간",num1(100/sp)+"초",0],["속도 향상",num1(sp)+"배",1]]; }
      if(st===2){ const sp=amd(S2[S.s2],WS[S.wi]); return [["지금 향상",num1(sp)+"배",1],["이론 천장",num(100/S2[S.s2])+"배",1]]; }
      if(st===3){ const sp=amd(5,S.w3); return [["순차 비율","5%",0],["속도 향상",num1(sp)+"배",1],["이론 최대","20배",0]]; }
      if(st===4){ const [,w,spct]=FIX[S.fix], sp=amd(spct,w); return [["걸린 시간",num1(100/sp)+"초",1],["속도 향상",num1(sp)+"배",1]]; }
      if(st===5){ const w=WS[S.wi5], sp=amd(S.s5,w); return [["속도 향상",num1(sp)+"배",1],["일꾼 효율",Math.round(sp/w*100)+"%",1]]; }
      return [["핵심 전제","문제 크기 고정",1]];
    },
    steps:[
      {n:"못 나누는 몫",k:"직접 해보기",h:"일 안에는 순서대로만 하는 몫이 있어요",legend:EX,
       b:`<p>100초짜리 작업에도 문 열고 준비하는 것처럼 혼자 해야 하는 <b>순차 부분</b>과, 여럿이 나눌 수 있는 <b>병렬 부분</b>이 섞여 있어요.</p>`,
       c:S=>ctl(range("순차 비율","s",S.s,0,50,5,S.s+"%","0%","50%"))+`<p>100초 중 <b>${S.s}초</b>는 일꾼을 늘려도 줄지 않아요. 나머지 <b>${100-S.s}초</b>만 나눠서 줄일 수 있어요.</p>`,
       r:`파일 읽기, 초기화, 결과 합치기 같은 과정이 대표적인 순차 부분이에요.`,
       scene:S=>{
         const wk=part("parallel1Work","w0",-145,15,{w:220,d:90,lanes:[[[0,S.s/100,"sun"],[S.s/100,(100-S.s)/100,"acc"]]],cap:"전체 100초"});
         const b1=part("bar","bs",115,15,{w:58,d:54,h:Math.max(5,S.s*2.6),m:"sun",grow:1});
         const b2=part("bar","bp",235,15,{w:58,d:54,h:Math.max(5,(100-S.s)*1.6),m:"acc",grow:1});
         return {B:[wk,b1,b2],L:[under(wk,"한 사람의 100초"),above(b1,`순차 ${S.s}초`,{tone:"sun"}),under(b2,`병렬 ${100-S.s}초`)],V:[[235,15,175]]};
       }},
      {n:"암달의 공식",k:"직접 해보기",h:"속도 향상을 슬라이더로 계산해 봐요",
       b:`<p><b>암달의 법칙</b>은 <b>1 ÷ (순차 비율 + 병렬 비율 ÷ 일꾼 수)</b>예요. 두 슬라이더를 움직이며 곡선과 일꾼 막대를 같이 보세요.</p>`,
       c:S=>{
         const w=WS[S.wi], sp=amd(S.s,w), par=(100-S.s)/w, tot=S.s+par;
         return ctl(range("순차 비율","s",S.s,0,50,5,S.s+"%","0%","50%")+range("일꾼 수","wi",S.wi,0,6,1,w+"명","1명","64명"))+`<p>새 시간: ${S.s} + ${100-S.s}÷${w} = <b>${num1(tot)}초</b> → 속도 향상 <b>${num1(sp)}배</b>예요. ${S.s===0?"순차 부분이 0%라 일꾼 수만큼 곧장 빨라져요.":w>=16?"병렬 막대는 짧아졌는데 노란 순차 막대가 그대로 남았어요.":"일꾼을 늘리면 파란 병렬 막대만 짧아져요."}</p>`;
       },
       scene:S=>{
         const w=WS[S.wi], sp=amd(S.s,w), maxY=S.s===0?64:Math.min(64,Math.max(10,Math.ceil(100/S.s*1.15)));
         const pl=part("parallel1Plot","pl",-170,5,{curve:curvePts(S.s,maxY),ceil:S.s>0?(100/S.s)/maxY:undefined,dot:[(w-1)/63,sp/maxY],xlab:"일꾼 1~64",ylab:`최대 ${maxY}배`});
         const wk=part("parallel1Work","wk",175,15,{w:220,d:128,lanes:workerLanes(S.s,w),cut:Math.min(1,(S.s+(100-S.s)/w)/100),cap:w>6?`일꾼 ${w}명 중 6명 표시`:`일꾼 ${w}명`});
         return {B:[pl,wk],L:[above(pl,`속도 향상 ${num1(sp)}배`,{tone:"sun"}),under(pl,S.s?`천장 ${num1(100/S.s)}배`:"천장 없음",{tone:S.s?"bad":"ok"}),above(wk,`총 ${num1(100/sp)}초`),under(wk,"노랑=순차 · 색=병렬",{tone:"mute"})]};
       }},
      {n:"천장의 벽",k:"직접 해보기",h:"일꾼을 늘려도 천장이 있어요",
       b:`<p>일꾼이 무한히 늘어도 병렬 몫만 0에 가까워져요. 최대 향상은 <b>1 ÷ 순차 비율</b>이 천장이에요.</p>`,
       c:S=>{
         const sPct=S2[S.s2], w=WS[S.wi], sp=amd(sPct,w), lim=100/sPct;
         return ctl(picks("순차 비율","s2",S2.map(v=>v+"%"),S.s2)+GAP+range("일꾼 수","wi",S.wi,0,6,1,w+"명","1명","64명"))+`<p>천장은 <b>${num(lim)}배</b>, 지금 ${w}명은 <b>${num1(sp)}배</b>예요. ${sp/lim>.8?"이미 천장 근처라 더 늘려도 거의 안 올라가요.":"64명까지 올려 천장에 닿는 모습을 보세요."}</p>`;
       },
       scene:S=>{
         const sPct=S2[S.s2], w=WS[S.wi], sp=amd(sPct,w), lim=100/sPct, maxY=Math.max(lim*1.2,5);
         const pl=part("parallel1Plot","pl",-155,5,{curve:curvePts(sPct,maxY),ceil:lim/maxY,dot:[(w-1)/63,sp/maxY],xlab:"일꾼",ylab:"배수"});
         const hLim=Math.min(170,lim*8), hNow=hLim*(sp/lim);
         const bar=part("bar","now",120,25,{w:64,d:58,h:Math.max(8,hNow),m:sp/lim>.8?"sun":"acc",grow:1});
         const cap=part("pad","cap",120,25,{z:hLim+4,w:96,d:86,h:6,m:"bad"});
         const die=part("parallel1Die","d2",260,25,{w:104,d:104,h:28,cores:w,col:"acc"});
         return {B:[pl,bar,cap,die],L:[under(pl,`순차 ${sPct}% 곡선`),above(cap,`천장 ${num(lim)}배`,{tone:"bad"}),under(bar,`지금 ${num1(sp)}배`,{tone:"sun"}),under(die,`${w}명`)],V:[[120,25,190]]};
       }},
      {n:"5%의 함정",k:"직접 해보기",h:"순차 5%면 최대 20배예요",
       b:`<p>일의 <b>95%</b>나 나눴는데도 순차 5%가 발목을 잡아요. 일꾼 수를 바꿔 배수 변화를 보세요.</p>`,
       c:S=>{
         const sp=amd(5,S.w3), par=95/S.w3;
         return ctl(pickN("일꾼 수","w3",[1,4,8,16,32,64],S.w3,"명"))+`<p>순차 5초 + 병렬 ${num1(par)}초 = <b>${num1(5+par)}초</b> (<b>${num1(sp)}배</b>). ${S.w3===64?"32명(12.5배)→64명(15.4배)은 겨우 2.9배 차이예요.":S.w3>=16?"순차 5초의 비중이 크게 느껴져요.":"32명, 64명도 눌러 보세요."}</p>`;
       },
       r:`95% 병렬화도 32~64코어에서는 순차 5% 때문에 금세 벽을 만나요.`,
       scene:S=>{
         const arr=[1,4,8,16,32,64], idx=arr.indexOf(S.w3);
         const B=chart(arr.map(w=>amd(5,w)),{x:-200,y:15,sp:62,w:44,d:52,unit:9.5,id:"a5",tone:i=>i===idx?"sun":"acc"});
         const ck=part("clock","ck",235,15,{t:Math.max(.05,(5+95/S.w3)/100),st:S.w3>=32?"ok":"busy"});
         return {B:[...B,ck],L:[above(B[idx],`${S.w3}명 · ${num1(amd(5,S.w3))}배`,{tone:"sun"}),under(ck,`총 ${num1(5+95/S.w3)}초 (순차 5초)`)],V:[[0,15,175]]};
       }},
      {n:"순차 줄이기",k:"직접 해보기",h:"순차 부분을 줄이는 게 먼저예요",
       b:`<p>순차 20%·일꾼 8명(30초) 작업을 개선해요. 일꾼 늘리기와 순차 줄이기를 비교해 보세요.</p>`,
       c:S=>{
         const [,w,sPct]=FIX[S.fix], sp=amd(sPct,w), tot=100/sp;
         return ctl(picks("개선 방법","fix",FIX.map(f=>f[0]),S.fix))+`<p><b>${num1(tot)}초</b> (<b>${num1(sp)}배</b>). ${S.fix===2?"8명 그대로인데 <b>32명(22.5초)보다 빨라요!</b>":S.fix===1?"일꾼을 4배 늘려도 순차 20초가 남아 22.5초예요.":"두 개선 방법을 차례로 눌러 보세요."}</p>`;
       },
       r:`장비를 늘리기 전에 병목인 순차 코드를 줄이는 편이 효과가 커요.`,
       scene:S=>{
         const [,w,sPct]=FIX[S.fix], sp=amd(sPct,w);
         const wk=part("parallel1Work","wk4",-150,15,{w:220,d:120,lanes:workerLanes(sPct,w),cut:(sPct+(100-sPct)/w)/100,cap:`${w}명 · 순차 ${sPct}%`});
         const bar=part("bar","sp4",105,15,{w:64,d:56,h:sp*28,m:S.fix===2?"green":S.fix===1?"sun":"acc",grow:1});
         const die=part("parallel1Die","d4",245,15,{w:112,d:112,h:30,cores:w,col:S.fix===2?"green":"acc"});
         return {B:[wk,bar,die],L:[above(wk,`총 ${num1(100/sp)}초`),above(bar,`${num1(sp)}배`,{tone:S.fix===2?"ok":"sun"}),under(die,`코어 ${w}개`)],V:[[105,15,165]]};
       }},
      {n:"일꾼 정하기",k:"직접 해보기",h:"효율까지 보면 알맞은 일꾼 수가 달라요",
       b:`<p>속도만 보면 일꾼이 많을수록 조금이라도 빨라져요. 하지만 <b>효율(속도 향상 ÷ 일꾼 수)</b>을 보면 놀고 있는 일꾼이 드러나요.</p>`,
       c:S=>{
         const w=WS[S.wi5], sp=amd(S.s5,w), eff=Math.round(sp/w*100);
         return ctl(range("순차 비율","s5",S.s5,5,30,5,S.s5+"%","5%","30%")+range("일꾼 수","wi5",S.wi5,0,6,1,w+"명","1명","64명"))+`<p>속도 향상 <b>${num1(sp)}배</b>, 효율은 <b>${eff}%</b>예요. ${eff>=70?"일꾼 대부분이 제 몫을 알차게 해내고 있어요.":eff>=40?"절반 안팎만 일하고 나머지는 순차 구간에서 기다려요.":"일꾼 대부분이 놀아요. 비용 대비 이득이 아주 적어요."}</p>`;
       },
       scene:S=>{
         const w=WS[S.wi5], sp=amd(S.s5,w), eff=sp/w, maxY=Math.ceil(100/S.s5*1.15);
         const pl=part("parallel1Plot","pl5",-155,10,{curve:curvePts(S.s5,maxY),ceil:(100/S.s5)/maxY,dot:[(w-1)/63,sp/maxY],xlab:"일꾼",ylab:"배수"});
         const b1=part("bar","b5a",95,20,{w:58,d:54,h:Math.max(8,sp/maxY*155),m:"acc",grow:1});
         const b2=part("bar","b5b",235,20,{w:58,d:54,h:Math.max(6,eff*155),m:eff>=.6?"green":eff>=.35?"sun":"bad",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`순차 ${S.s5}%`),above(b1,`향상 ${num1(sp)}배`),under(b2,`효율 ${Math.round(eff*100)}%`,{tone:eff>=.6?"ok":eff>=.35?"sun":"bad"})],V:[[235,20,175]]};
       }},
      {n:"암달의 전제",k:"개념",h:"암달의 법칙은 문제 크기가 고정일 때예요",legend:EX,
       b:`<p>지금까지 계산은 모두 <b>똑같은 100초짜리 문제</b>를 더 빨리 끝내는 상황이었어요. 문제가 고정이면 병렬 부분이 작아지며 순차 부분이 두드러져요.</p><p>그렇다면 일꾼이 늘어났을 때 <b>더 큰 문제</b>를 맡기면 어떻게 될까요? 다음 레슨에서 바로 이어서 계산해 봐요.</p>`,
       r:`문제 크기를 고정하고 시간을 줄이는 관점을 강한 확장(strong scaling)이라고 불러요.`,
       scene:()=>{
         const p1=part("pack","pk1",-220,10,{w:68,d:62,h:52,m:"sun",text:"고정 일",fs:13});
         const d=part("parallel1Die","d6",0,10,{cores:16,col:"acc"});
         const p2=part("pack","pk2",225,10,{w:102,d:86,h:84,m:"green",text:"더 큰 일?",fs:15});
         return {B:[p1,d,p2],L:[under(p1,"암달: 일 고정"),above(d,"일꾼 16명",{tone:"mute"}),under(p2,"다음: 문제 키우기",{tone:"sun"})],W:[{...link(p1,d),arrow:1},{...link(d,p2),arrow:1,tone:"sun"}]};
       }}
    ]
  };
})();

/* ───────── 3. 구스타프슨: 문제를 키우면 ───────── */
const GUSTAF=(()=>{
  const WS=[1,2,4,8,16,32,64];
  const gus=(sPct,w)=>w-(sPct/100)*(w-1);
  const amd=(sPct,w)=>1/(sPct/100+(1-sPct/100)/w);
  const gCurve=(sPct,maxY)=>seq(33,i=>{ const w=1+i*63/32; return [(w-1)/63,Math.min(1,gus(sPct,w)/maxY)]; });
  const aCurve=(sPct,maxY)=>seq(33,i=>{ const w=1+i*63/32; return [(w-1)/63,Math.min(1,amd(sPct,w)/maxY)]; });
  const gLanes=(sPct,w)=>{
    const s=sPct/100, p=1-s, show=Math.min(w,6), lanes=[];
    for(let i=0;i<show;i++) lanes.push(i===0?[[0,s,"sun"],[s,p,"green"]]:[[s,p,"green"]]);
    return lanes;
  };
  const RES=[1,4,16,64];
  const CASES_G=[
    ["10분 영상 1개 변환",0,"영상 길이가 고정되어 있으니 <b>암달의 법칙</b>(강한 확장)이 맞아요."],
    ["1시간 내 날씨 예보",1,"시간은 1시간으로 두고 격자를 키우니 <b>구스타프슨</b>(약한 확장)이에요."],
    ["100만 건 명단 정렬",0,"데이터 크기가 고정이라 <b>암달의 법칙</b>으로 한계를 따져요."],
    ["4배 큰 자료 학습",1,"일꾼이 는 만큼 자료도 함께 키우니 <b>구스타프슨</b> 관점이에요."]
  ];
  return {
    id:"gustafson",title:"구스타프슨: 문제를 키우면",sub:"일꾼이 늘면 같은 시간 안에 더 크고 정밀한 문제를 풀어요.",
    legend:SIM,key:"구스타프슨의 법칙 강한 확장 약한 확장 확장 속도 향상",
    init:()=>({step:0,sc:0,w1:4,s:10,wi:3,s3:10,wi3:4,res:2,w5:16,comm:0,sit:0}),
    goals:[["문제를 함께 키우는 생각",0],["강한 확장과 약한 확장",1],["구스타프슨 식 직접 계산",2],["암달과 같은 표로 비교",3],["해상도 키우기와 통신 복병",4],["상황에 맞는 법칙 고르기",6]],
    hud:S=>{
      const st=S.step;
      if(st===0) return [["주어진 시간","1시간 고정",0],["처리하는 일","일꾼만큼 확대",1]];
      if(st===1) return [["전체 일",S.sc?`${S.w1*100}칸`:"100칸",1],["1명 몫",S.sc?"100칸":`${num1(100/S.w1)}칸`,0]];
      if(st===2){ const w=WS[S.wi]; return [["일꾼",w+"명",0],["확장 속도 향상",num1(gus(S.s,w))+"배",1]]; }
      if(st===3){ const w=WS[S.wi3]; return [["암달",num1(amd(S.s3,w))+"배",0],["구스타프슨",num1(gus(S.s3,w))+"배",1]]; }
      if(st===4){ const w=RES[S.res], solo=10+90*w; return [["화질",w+"배",0],["혼자 걸릴 시간",num1(solo/60)+"분",0],["확장 향상",num1(solo/100)+"배",1]]; }
      if(st===5){ const t=100+(S.comm?Math.log2(S.w5)*12:0), sp=(10+90*S.w5)/t; return [["걸린 시간",num1(t)+"초",0],["실제 확장 향상",num1(sp)+"배",1]]; }
      return [["어울리는 법칙",CASES_G[S.sit][1]?"구스타프슨":"암달",1]];
    },
    steps:[
      {n:"문제도 키워요",k:"개념",h:"일꾼이 늘면 더 큰 일을 맡겨요",legend:EX,
       b:`<p>내일 날씨 예보를 계산할 시간은 매일 <b>1시간</b>으로 정해져 있어요. 컴퓨터가 4배 커지면 15분 만에 끝내고 놀지 않고, 4배 더 촘촘하게 계산해요.</p><p>현실에서는 일꾼이 늘면 <b>시간을 고정하고 문제를 키우는</b> 경우가 아주 많아요.</p>`,
       r:`1988년 존 구스타프슨이 실제 대규모 과학 계산을 관찰하며 이 관점을 정리했어요.`,
       scene:()=>{
         const p1=part("person","m1",-220,30,{m:"acc",h:56}), b1=part("pack","k1",-140,30,{w:54,d:48,h:44,m:"sun",text:"1배",fs:14});
         const ms=seq(4,i=>part("person","p"+i,70+(i%2)*52,-30+Math.floor(i/2)*72,{m:"green",h:50}));
         const bs=seq(4,i=>part("pack","g"+i,220,30,{z:i*34,w:62,d:54,h:32,m:"green",text:i===3?"4배":"",fs:15}));
         return {B:[p1,b1,...ms,...bs],L:[under(p1,"1명 · 1시간"),above(b1,"작은 예보"),under(ms[2],"4명 · 같은 1시간"),above(bs[3],"4배 촘촘한 예보",{tone:"ok"})],W:[{p:[[-95,30,10],[30,30,10]],tone:"sun",arrow:1}],V:[[220,30,165]]};
       }},
      {n:"강한 vs 약한",k:"직접 해보기",h:"강한 확장과 약한 확장을 구분해요",
       b:`<p>전체 일을 고정하고 시간을 줄이면 <b>강한 확장</b>, 일꾼 한 명의 몫을 고정하고 전체 일을 키우면 <b>약한 확장</b>이에요.</p>`,
       c:S=>ctl(picks("확장 방식","sc",["강한 확장 (문제 고정)","약한 확장 (일꾼당 고정)"],S.sc)+GAP+pickN("일꾼 수","w1",[1,2,4,8],S.w1,"명"))+`<p>${S.sc?`일꾼 ${S.w1}명이 각자 100칸씩 맡아 총 <b>${S.w1*100}칸</b>을 같은 시간에 끝내요.`:`총 100칸을 ${S.w1}명이 나눠 각자 <b>${num1(100/S.w1)}칸</b>만 해요. 시간이 ${S.w1}분의 1로 줄어요.`}</p>`,
       scene:S=>{
         const h=S.sc?100:Math.max(12,100/S.w1);
         const B=seq(S.w1,i=>part("bar","wb"+i,-(S.w1-1)*32+i*64,10,{w:46,d:48,h,m:S.sc?"green":"acc",grow:1,delay:i*25}));
         return {B,L:[above(B[Math.floor(S.w1/2)],S.sc?`총 ${S.w1*100}칸 (일꾼당 100칸)`:`총 100칸 (일꾼당 ${num1(100/S.w1)}칸)`,{tone:"sun"})],V:[[-220,10,120],[220,10,120]]};
       }},
      {n:"구스타프슨 식",k:"직접 해보기",h:"확장 속도 향상을 직접 계산해요",
       b:`<p>일꾼 N명이 순차 s와 병렬 (1−s)를 합쳐 1시간 일했다면, 혼자 이 큰 일을 하면 s + N(1−s)시간 걸려요. 정리하면 <b>N − s×(N−1)</b>이에요.</p>`,
       c:S=>{
         const w=WS[S.wi], sp=gus(S.s,w);
         return ctl(range("순차 비율","s",S.s,0,50,5,S.s+"%","0%","50%")+range("일꾼 수","wi",S.wi,0,6,1,w+"명","1명","64명"))+`<p>${w} − ${(S.s/100).toFixed(2)}×${w-1} = <b>${num1(sp)}배</b>예요. ${S.s===0?"순차 비율이 0%라 일꾼 수와 똑같이 곧장 올라가요.":"천장에 막히지 않고 일꾼 수에 비례해 직선으로 커져요."}</p>`;
       },
       scene:S=>{
         const w=WS[S.wi], sp=gus(S.s,w);
         const pl=part("parallel1Plot","pl",-150,5,{ref:[[0,0],[1,1]],curve:gCurve(S.s,64),dot:[(w-1)/63,sp/64],xlab:"일꾼 1~64",ylab:"최대 64배"});
         const wk=part("parallel1Work","wk",155,15,{w:220,d:128,lanes:gLanes(S.s,w),cut:1,cap:w>6?`일꾼 ${w}명 중 6명 표시`:`일꾼 ${w}명 · 1시간`});
         return {B:[pl,wk],L:[above(pl,`확장 향상 ${num1(sp)}배`,{tone:"ok"}),under(pl,`기울기 ${(1-S.s/100).toFixed(2)}`,{tone:"mute"}),above(wk,`혼자라면 ${num1(sp)}시간 몫`,{tone:"sun"}),under(wk,"같은 시간에 문제 확대",{tone:"mute"})]};
       }},
      {n:"같은 표로 비교",k:"직접 해보기",h:"암달과 구스타프슨을 나란히 봐요",
       b:`<p>두 식은 서로 틀린 게 아니라 <b>고정하는 대상</b>이 달라요.</p>`,
       c:S=>{
         const w=WS[S.wi3], a=amd(S.s3,w), g=gus(S.s3,w);
         return ctl(range("순차 비율","s3",S.s3,5,50,5,S.s3+"%","5%","50%")+range("일꾼 수","wi3",S.wi3,0,6,1,w+"명","1명","64명"))+table(["법칙","고정","속도 향상"],[["<b>암달</b>","문제 크기",`<b>${num1(a)}배</b>`],["<b>구스타프슨</b>","실행 시간",`<b>${num1(g)}배</b>`]]);
       },
       scene:S=>{
         const w=WS[S.wi3], a=amd(S.s3,w), g=gus(S.s3,w), maxY=Math.max(10,Math.ceil(gus(S.s3,64)));
         const pl=part("parallel1Plot","pl3",-155,10,{curve:gCurve(S.s3,maxY),curve2:aCurve(S.s3,maxY),dot:[(w-1)/63,g/maxY],dot2:[(w-1)/63,a/maxY],xlab:"일꾼",ylab:"배수"});
         const b1=part("bar","ba",95,20,{w:58,d:54,h:Math.max(6,a/maxY*155),m:"acc",grow:1});
         const b2=part("bar","bg",235,20,{w:58,d:54,h:Math.max(6,g/maxY*155),m:"green",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`순차 ${S.s3}% · ${w}명`),above(b1,`암달 ${num1(a)}배`),under(b2,`구스타프슨 ${num1(g)}배`,{tone:"ok"})],V:[[235,20,175]]};
       }},
      {n:"해상도 키우기",k:"직접 해보기",h:"같은 100초에 더 선명하게 그려요",
       b:`<p>순차 준비 10초, 병렬 그리기 90초예요. 일꾼 수만큼 <b>화질</b>을 같이 키워 보세요.</p>`,
       c:S=>{
         const w=RES[S.res], solo=10+90*w;
         return ctl(picks("일꾼과 화질","res",RES.map(v=>`${v}명 · ${v}배`),S.res))+`<p>실행 시간은 <b>100초</b> 그대로인데, 혼자라면 <b>${num1(solo/60)}분</b> 걸릴 일을 끝냈어요 (<b>${num1(solo/100)}배</b>).</p>`;
       },
       r:`영화 렌더링, 기상 예측, 대규모 데이터 분석이 이 방식으로 화질과 규모를 키워요.`,
       scene:S=>{
         const w=RES[S.res], solo=10+90*w;
         const d=part("parallel1Die","dr",-220,15,{cores:w,col:"green"});
         const m=part("monitor","mv",0,15,{icon:"photo",st:"ok",w:126,h:112});
         const b=part("bar","bs",215,15,{w:64,d:56,h:14+Math.log2(w+1)*24,m:"sun",grow:1});
         return {B:[d,m,b],L:[under(d,`일꾼 ${w}명`),above(m,`화질 ${w}배 · 100초`,{tone:"ok"}),above(b,`혼자면 ${num1(solo/60)}분`,{tone:"sun"})],W:[{...link(d,m),flow:go2(1.2,"green",2)}],V:[[215,15,175]]};
       }},
      {n:"통신의 복병",k:"직접 해보기",h:"문제를 키울 때 통신이 같이 커지면요?",
       b:`<p>구스타프슨 식은 일꾼끼리 주고받는 통신이 거의 늘지 않는다고 봐요. 일꾼이 늘며 <b>통신 시간</b>이 함께 커지면 어떻게 될까요?</p>`,
       c:S=>{
         const commT=S.comm?Math.log2(S.w5)*12:0, tot=100+commT, sp=(10+90*S.w5)/tot;
         return ctl(pickN("일꾼 수","w5",[1,4,16,64],S.w5,"명")+GAP+picks("일꾼 간 통신","comm",["거의 없음","일꾼 따라 증가"],S.comm))+`<p>총 시간 <b>${num1(tot)}초</b>, 실제 확장 향상은 <b>${num1(sp)}배</b>예요. ${S.comm&&S.w5>1?`통신 ${num1(commT)}초가 붙어 이론(${num1(gus(10,S.w5))}배)보다 낮아졌어요.`:"통신이 거의 없으면 100초를 그대로 지켜요."}</p>`;
       },
       scene:S=>{
         const commT=S.comm?Math.log2(S.w5)*12:0, tot=100+commT, mx=180;
         const lanes=seq(Math.min(S.w5,4),i=>{
           const a=i===0?[[0,10/mx,"sun"],[10/mx,90/mx,"green"]]:[[10/mx,90/mx,"green"]];
           if(commT>0) a.push([100/mx,commT/mx,"bad"]);
           return a;
         });
         const wk=part("parallel1Work","wk5",-95,15,{w:240,d:120,lanes,cut:100/mx,cap:`총 ${num1(tot)}초`});
         const h=part("hub","hb5",205,15,{m:commT>20?"bad":"acc",st:commT>20?"busy":"ok"});
         return {B:[wk,h],L:[above(wk,commT?`통신 +${num1(commT)}초 추가`:"100초 유지",{tone:commT?"bad":"ok"}),under(h,"일꾼 간 통신")],W:[{...link(wk,h),flow:commT?go2(1.1,"bad",3):null}]};
       }},
      {n:"어느 법칙일까",k:"직접 해보기",h:"상황에 맞는 법칙을 골라요",legend:EX,
       b:`<p><b>문제 크기가 고정인지 커지는지</b>를 보면 알맞은 법칙이 바로 보여요.</p>`,
       c:S=>ctl(picks("상황 고르기","sit",CASES_G.map(c=>c[0]),S.sit))+`<p>${CASES_G[S.sit][2]}</p>`,
       r:`응답 속도가 중요한 웹 요청은 암달, 대규모 과학·영상 작업은 구스타프슨에 가까워요.`,
       scene:S=>{
         const isG=CASES_G[S.sit][1];
         const src=[part("monitor","src",-230,0,{icon:"play"}),part("globe","src",-230,0),part("drawers","src",-230,0),part("server","src",-230,0,{m:"acc"})][S.sit];
         const pA=part("pad","pA",150,-95,{w:160,d:95,h:14,m:isG?"off":"sun",text:"암달"});
         const pG=part("pad","pG",150,95,{w:160,d:95,h:14,m:isG?"green":"off",text:"구스타프슨"});
         return {B:[src,pA,pG],L:[under(src,"주어진 상황"),above(pA,"문제 고정 · 시간 단축",{tone:isG?"mute":"sun"}),under(pG,"시간 고정 · 문제 확대",{tone:isG?"ok":"mute"})],W:[{...link(src,pA,{at:-40}),flow:isG?null:go2(1.3,"sun",2),tone:isG?"road":"sun"},{...link(src,pG,{at:-40}),flow:isG?go2(1.3,"green",2):null,tone:isG?"acc":"road"}]};
       }}
    ]
  };
})();

/* ───────── 4. 속도 향상과 효율 재기 ───────── */
const SCALEMEAS=(()=>{
  const WS=[1,2,4,8,16,32,64], BM=[1,2,4,8,16,32];
  const amd=(sPct,w)=>1/(sPct/100+(1-sPct/100)/w);
  // 실제 측정 예시 모형: 순차 12초 + 병렬 108/w초 + 통신 0.4*(w-1)초 (총 T1 = 120초)
  const measT=w=>12+108/w+0.4*(w-1);
  const measS=w=>120/measT(w), measE=w=>measS(w)/w*100;
  const TRAPS=[
    ["첫 실행 한 번만 재기","캐시와 준비 시간이 섞여 흔들려요. <b>예열 뒤 여러 번 재서 중앙값</b>을 써요.",[.92,.45,.42,.44,.43,.42]],
    ["느린 1명 코드 기준","기준이 느리면 향상이 부풀려져요. <b>가장 빠른 순차 코드</b>로 T₁을 재야 공정해요.",[.85,.82,.84,.83,.85,.84]],
    ["다른 무거운 앱 켜기","일꾼 자리를 다른 앱과 나눠 써서 측정할 때마다 시간이 크게 흔들려요.",[.35,.78,.42,.88,.50,.76]],
    ["0.001초 짧은 일 재기","계산보다 시작·끝 준비 시간이 더 커져 진짜 속도를 알 수 없어요.",[.70,.68,.72,.69,.71,.70]]
  ];
  const GOALS=[
    ["가장 빨리 끝내기",16,"걸린 시간이 24.8초로 가장 짧은 <b>16명</b>이 목표에 맞아요. 32명은 오히려 27.8초로 느려져요."],
    ["효율 50% 이상 유지",8,"효율 50% 이상 중 가장 빠른 건 <b>8명</b>(효율 53%, 28.3초)이에요."],
    ["비용 아끼기 (효율 70%+)",4,"효율 70% 이상을 지키면서 가장 빠른 건 <b>4명</b>(효율 75%, 40.2초)이에요."]
  ];
  return {
    id:"scaling-measure",title:"속도 향상과 효율 재기",sub:"실제로 시간을 재어 보고 일꾼이 얼마나 알차게 일하는지 따져요.",
    legend:SIM,key:"속도 향상 효율 측정 벤치마크 오버헤드 워밍업",
    init:()=>({step:0,t1:120,tn:30,s:10,wi:2,w2:8,w3:8,trap:0,goal:0,pw:8}),
    goals:[["두 시간으로 속도 향상 구하기",0],["효율 계산하기",1],["효율이 꺾이는 지점 찾기",2],["시간을 세 조각으로 쪼개기",3],["초선형과 측정 함정 피하기",4],["숫자로 일꾼 수 정하기",6]],
    hud:S=>{
      const st=S.step;
      if(st===0) return [["T₁ (혼자)",S.t1+"초",0],["Tₙ (여럿)",S.tn+"초",0],["속도 향상",num1(S.t1/S.tn)+"배",1]];
      if(st===1){ const w=WS[S.wi], sp=amd(S.s,w); return [["속도 향상",num1(sp)+"배",0],["효율",Math.round(sp/w*100)+"%",1]]; }
      if(st===2) return [["걸린 시간",num1(measT(S.w2))+"초",0],["속도 향상",num1(measS(S.w2))+"배",1],["효율",Math.round(measE(S.w2))+"%",1]];
      if(st===3){ const c=108/S.w3, cm=0.4*(S.w3-1); return [["계산",num1(c)+"초",0],["기다림","12초",0],["통신",num1(cm)+"초",1]]; }
      if(st===4) return [["일꾼 4명","4.5배 (예시)",1],["효율","112% (예외)",0]];
      if(st===5) return [["측정 신뢰도","낮음 (주의)",1]];
      return [["고른 일꾼",S.pw+"명",0],["시간 · 효율",`${num1(measT(S.pw))}초 · ${Math.round(measE(S.pw))}%`,1]];
    },
    steps:[
      {n:"두 번 재기",k:"직접 해보기",h:"시간을 두 번 재서 속도 향상을 구해요",
       b:`<p>실제 프로그램은 공식대로만 움직이지 않아요. 혼자 잰 시간 <b>T₁</b>과 여럿이 잰 시간 <b>Tₙ</b>을 직접 나눠 <b>속도 향상</b>을 구해요.</p>`,
       c:S=>{
         const sp=S.t1/S.tn;
         return ctl(range("혼자 잰 시간 T₁","t1",S.t1,40,200,20,S.t1+"초","40초","200초")+range("여럿이 잰 시간 Tₙ","tn",S.tn,10,100,5,S.tn+"초","10초","100초"))+`<p>${S.t1}초 ÷ ${S.tn}초 = <b>${num1(sp)}배</b>예요. ${sp<1?"1배보다 작아요. 여럿이 했는데 <b>오히려 느려진</b> 경우예요!":sp===1?"혼자 할 때와 똑같아요.":"T₁이 클수록, Tₙ이 작을수록 속도 향상이 커져요."}</p>`;
       },
       scene:S=>{
         const sp=S.t1/S.tn;
         const c1=part("clock","c1",-225,25,{t:S.t1/220,st:"busy"}), b1=part("bar","b1",-95,25,{w:58,d:54,h:S.t1*.75,m:"steel",grow:1});
         const b2=part("bar","b2",95,25,{w:58,d:54,h:S.tn*.75,m:sp<1?"bad":"acc",grow:1}), c2=part("clock","c2",225,25,{t:S.tn/220,st:sp<1?"bad":"ok"});
         return {B:[c1,b1,b2,c2],L:[above(c1,"혼자 T₁",{tone:"mute"}),under(b1,`${S.t1}초`),under(b2,`${S.tn}초`,{tone:sp<1?"bad":"ok"}),above(c2,"여럿 Tₙ",{tone:"mute"}),{id:"sp",x:0,y:25,z:182,dy:-14,text:`속도 향상 ${num1(sp)}배`,tone:sp<1?"bad":"sun"}],V:[[0,25,195]]};
       }},
      {n:"효율 구하기",k:"직접 해보기",h:"효율은 일꾼 한 명의 성적표예요",
       b:`<p><b>효율</b> = <b>속도 향상 ÷ 일꾼 수</b>예요. 4명이 모여 3배 빨라졌다면 효율은 <b>75%</b>로, 각자 제 몫의 75%만큼 일한 셈이에요.</p>`,
       c:S=>{
         const w=WS[S.wi], sp=amd(S.s,w), e=Math.round(sp/w*100);
         return ctl(range("순차 비율","s",S.s,0,30,5,S.s+"%","0%","30%")+range("일꾼 수","wi",S.wi,0,6,1,w+"명","1명","64명"))+`<p>${num1(sp)}배 ÷ ${w}명 = 효율 <b>${e}%</b>. ${S.s===0?"순차 부분이 없어 몇 명이든 효율이 100%예요.":e>=70?"효율이 높아 자원을 잘 쓰고 있어요.":e>=40?"일꾼이 늘며 빈 시간이 조금씩 커지고 있어요.":"효율이 크게 떨어졌어요. 일꾼을 줄이는 편이 나아요."}</p>`;
       },
       scene:S=>{
         const w=WS[S.wi], sp=amd(S.s,w), e=sp/w;
         const eCurve=seq(33,i=>{ const n=1+i*63/32; return [(n-1)/63,amd(S.s,n)/n]; });
         const pl=part("parallel1Plot","pe",-145,10,{curve:eCurve,dot:[(w-1)/63,e],col:"var(--sun)",xlab:"일꾼",ylab:"효율 100%"});
         const b1=part("bar","be1",120,25,{w:62,d:56,h:Math.max(8,e*150),m:e>=.65?"green":e>=.35?"sun":"bad",grow:1});
         const b2=part("bar","be2",245,25,{w:62,d:56,h:Math.max(4,(1-e)*150),m:"off",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`일꾼 ${w}명`),above(b1,`일한 몫 ${Math.round(e*100)}%`,{tone:e>=.65?"ok":e>=.35?"sun":"bad"}),under(b2,`낭비 ${100-Math.round(e*100)}%`,{tone:"mute"})],V:[[120,25,175]]};
       }},
      {n:"꺾이는 지점",k:"직접 해보기",h:"효율이 뚝 떨어지는 지점을 찾아요",
       b:`<p>혼자 120초 걸리는 프로그램을 1명부터 32명까지 직접 재어 봤어요. 일꾼 수를 눌러 보며 <b>어디서 꺾이는지</b> 찾아보세요.</p>`,
       c:S=>{
         const t=measT(S.w2), sp=measS(S.w2), e=Math.round(measE(S.w2));
         return ctl(pickN("살펴볼 일꾼 수","w2",BM,S.w2,"명"))+`<p>시간 <b>${num1(t)}초</b>, 속도 향상 <b>${num1(sp)}배</b>, 효율 <b>${e}%</b>. ${S.w2===32?"32명은 통신 비용이 커져 16명(24.8초)보다 <b>오히려 느려졌어요!</b>":S.w2===16?"가장 빠르지만 효율이 30%로 뚝 떨어졌어요.":S.w2===8?"8명까지 효율이 50%를 넘어요. 16·32명도 눌러 보세요.":"아직 효율이 75% 이상으로 아주 알차요."}</p>`;
       },
       scene:S=>{
         const idx=BM.indexOf(S.w2);
         const B=chart(BM.map(measS),{sp:82,w:56,d:58,unit:32,id:"bm",tone:i=>i===idx?"sun":i===5?"bad":"acc"});
         return {B,L:[above(B[idx],`${S.w2}명 · ${num1(measS(S.w2))}배 (효율 ${Math.round(measE(S.w2))}%)`,{tone:"sun"}),under(B[5],"32명 역전",{tone:"bad"})],V:[[0,0,180]]};
       }},
      {n:"시간 쪼개기",k:"직접 해보기",h:"걸린 시간을 계산·기다림·통신으로 쪼개요",
       b:`<p>앞 단계의 측정 시간을 <b>계산</b>, <b>기다림(순차)</b>, <b>통신</b> 세 조각으로 나눴어요. 일꾼이 늘 때 어느 조각이 커지는지 보세요.</p>`,
       c:S=>{
         const c=108/S.w3, wt=12, cm=0.4*(S.w3-1), tot=c+wt+cm;
         return ctl(pickN("일꾼 수","w3",BM,S.w3,"명"))+`<p>총 <b>${num1(tot)}초</b> 중 계산 ${Math.round(c/tot*100)}%, 기다림 ${Math.round(wt/tot*100)}%, 통신 <b>${Math.round(cm/tot*100)}%</b>예요. ${S.w3>=16?"계산보다 기다림과 통신이 더 큰 비중을 차지해요.":"일꾼을 16명, 32명으로 올려 비중 변화를 보세요."}</p>`;
       },
       scene:S=>{
         const c=108/S.w3, wt=12, cm=0.4*(S.w3-1), tot=c+wt+cm, mx=120;
         const wk=part("parallel1Work","wk3",-165,15,{w:205,d:95,lanes:[[[0,c/mx,"acc"],[c/mx,wt/mx,"sun"],[(c+wt)/mx,cm/mx,"bad"]]],cap:`총 ${num1(tot)}초`});
         const b1=part("bar","sc1",70,20,{w:46,d:46,h:Math.max(5,c*1.4),m:"acc",grow:1});
         const b2=part("bar","sc2",180,20,{w:46,d:46,h:wt*4,m:"sun",grow:1});
         const b3=part("bar","sc3",290,20,{w:46,d:46,h:Math.max(4,cm*10),m:"bad",grow:1});
         return {B:[wk,b1,b2,b3],L:[above(wk,"시간 구성 막대"),under(b1,`계산 ${num1(c)}초`),above(b2,`기다림 ${wt}초`,{tone:"sun"}),under(b3,`통신 ${num1(cm)}초`,{tone:cm>5?"bad":"mute"})],V:[[70,20,170]]};
       }},
      {n:"초선형 예외",k:"개념",h:"가끔 일꾼 수보다 더 빨라질 때도 있어요",legend:EX,
       b:`<p>보통 효율은 100%를 넘기 어려워요. 그런데 드물게 4명이 4.5배 빨라지는 <b>초선형 속도 향상</b>이 나타나기도 해요.</p><p>큰 자료를 혼자 처리할 때는 느린 메모리를 들락거리지만, 4명이 나눠 맡자 각자 몫이 코어 옆 <b>빠른 캐시</b>에 쏙 들어간 덕분이에요.</p>`,
       r:`캐시와 메모리 대역폭이 성능에 미치는 영향은 다음 2장에서 직접 계산하며 자세히 배워요.`,
       scene:()=>{
         const c1=part("chip","bigc",-210,15,{w:84,d:84,m:"bad",text:"1명"}), db=part("db","mem",-210,-125,{w:76,d:76,h:68,m:"violet",text:"메모리",fs:12});
         const cs=seq(4,i=>part("chip","sm"+i,110+(i%2)*110,-45+Math.floor(i/2)*115,{w:72,d:72,m:"green",text:"쏙",fs:16}));
         return {B:[db,c1,...cs],L:[above(db,"캐시 넘침 · 느림",{tone:"bad"}),under(c1,"1명 · 큰 자료"),above(cs[1],"4명 · 캐시에 쏙!",{tone:"ok"})],W:[{...link(c1,db),flow:go2(1.4,"bad",2)}]};
       }},
      {n:"잘못 재는 법",k:"직접 해보기",h:"이렇게 재면 숫자가 속여요",legend:EX,
       b:`<p>작은 실수 하나로 측정이 크게 어긋나요. 흔한 <b>측정 함정</b> 네 가지를 눌러 보세요.</p>`,
       c:S=>ctl(picks("잘못된 습관","trap",TRAPS.map(t=>t[0]),S.trap))+`<p>${TRAPS[S.trap][1]}</p>`,
       r:`예열 뒤 여러 번 재고, 기계마다 다르므로 실행 환경도 함께 적어요.`,
       scene:S=>{
         const ck=part("clock","ck5",-185,15,{t:.35+S.trap*.15,st:"bad"});
         const mn=part("monitor","mn5",85,15,{w:170,d:64,h:136,data:TRAPS[S.trap][2],st:"bad"});
         return {B:[ck,mn],L:[under(ck,"흔들리는 측정"),above(mn,"신뢰하기 어려운 기록",{tone:"bad"})],W:[{...link(ck,mn),tone:"bad",arrow:1}]};
       }},
      {n:"숫자로 정하기",k:"직접 해보기",h:"목표에 맞춰 일꾼 수를 골라요",
       b:`<p>120초 프로그램의 목표를 고른 뒤, 가장 알맞은 <b>일꾼 수</b>를 맞춰 보세요.</p>`,
       c:S=>{
         const [,best,msg]=GOALS[S.goal], ok=S.pw===best;
         return ctl(picks("우선 목표","goal",GOALS.map(g=>g[0]),S.goal)+GAP+pickN("일꾼 수","pw",BM,S.pw,"명"))+`<p>${ok?`<b>딱 맞아요!</b> ${msg}`:`${S.pw}명은 ${num1(measT(S.pw))}초, 효율 ${Math.round(measE(S.pw))}%예요. 더 맞는 수가 있어요.`}</p>`;
       },
       scene:S=>{
         const [,best]=GOALS[S.goal], ok=S.pw===best, t=measT(S.pw), e=measE(S.pw);
         const d=part("parallel1Die","d6",-200,15,{cores:S.pw,col:ok?"green":"acc"});
         const b1=part("bar","bt",45,15,{w:60,d:54,h:t*1.2,m:"acc",grow:1});
         const b2=part("bar","be",190,15,{w:60,d:54,h:e*1.4,m:ok?"green":"sun",grow:1});
         return {B:[d,b1,b2],L:[above(d,ok?`${S.pw}명 · 목표 달성!`:`${S.pw}명 선택`,{tone:ok?"ok":"mute"}),above(b1,`시간 ${num1(t)}초`),under(b2,`효율 ${Math.round(e)}%`,{tone:ok?"ok":"sun"})],V:[[45,15,170]]};
       }}
    ]
  };
})();

/* ───────── 5. 먼저 해야 하는 일 ───────── */
const DEPCHAIN=(()=>{
  // 5노드 DAG: A(3)->B(6)->E(2)=11, A(3)->C(4)->E(2)=9, D(5)->E(2)=7
  const PATHS=[
    ["위쪽 (A→B→E)",["A","B","E"],11,"<b>가장 긴 길(11초)</b>이에요. 이게 바로 이 작업의 임계 경로예요!"],
    ["가운데 (A→C→E)",["A","C","E"],9,"9초면 끝나지만, 위쪽 길(11초)이 끝날 때까지 E를 시작할 수 없어요."],
    ["아래쪽 (D→E)",["D","E"],7,"7초로 가장 짧아 4초 여유가 있어요. D를 더 줄여도 전체 시간은 그대로예요."]
  ];
  // 8작업 실제 리스트 스케줄링 모의실험 (총 일량 T1=24초, 임계 경로 T_inf=13초)
  const JOBS=[
    {id:0,d:2,dep:[]},{id:1,d:5,dep:[0]},{id:2,d:3,dep:[0]},{id:3,d:3,dep:[0]},
    {id:4,d:3,dep:[0]},{id:5,d:4,dep:[1]},{id:6,d:2,dep:[2,3]},{id:7,d:2,dep:[4,5,6]}
  ];
  const CRIT=new Set([0,1,5,7]);
  const sched=memo(w=>{
    const free=seq(w,()=>0), done=new Array(JOBS.length).fill(-1), rec=[];
    const rem=new Set(JOBS.map(j=>j.id));
    while(rem.size){
      const ready=[...rem].filter(id=>JOBS[id].dep.every(p=>done[p]>=0));
      let best=null;
      for(const id of ready){
        const rdy=JOBS[id].dep.reduce((m,p)=>Math.max(m,done[p]),0);
        const wi=free.indexOf(Math.min(...free)), st=Math.max(rdy,free[wi]);
        if(!best||st<best.st||(st===best.st&&CRIT.has(id)&&!CRIT.has(best.id))) best={id,wi,st};
      }
      const fin=best.st+JOBS[best.id].d;
      free[best.wi]=fin; done[best.id]=fin; rem.delete(best.id);
      rec.push({...best,fin,d:JOBS[best.id].d});
    }
    return {tot:Math.max(...done),rec};
  });
  const CUTS=[
    ["그대로",6,4,5,11,"위쪽 길 11초가 전체 시간을 정해요."],
    ["B 줄임 (6→4초)",4,4,5,9,"<b>성공!</b> 임계 경로 위 B를 줄이자 전체가 <b>9초</b>로 줄었어요."],
    ["C 줄임 (4→2초)",6,2,5,11,"C는 여유가 있던 길이라 전체는 <b>11초 그대로</b>예요."],
    ["D 줄임 (5→3초)",6,4,3,11,"D는 여유가 4초 있어 줄여도 <b>11초 그대로</b>예요."]
  ];
  const LOOPS=[
    ["B[i] = A[i] × 2",1,"각 칸이 자기 자리만 읽고 쓰니 <b>모든 칸을 동시에</b> 계산할 수 있어요."],
    ["A[i] = A[i−1] + 1",0,"앞 칸 A[i−1]이 끝나야 다음 칸을 계산해 <b>순서대로만</b> 실행돼요."],
    ["B[i] = A[i] + A[i+1]",1,"읽기만 겹치고 쓰는 배열 B가 달라 <b>동시에 계산</b>해도 안전해요."]
  ];
  return {
    id:"dependency",title:"먼저 해야 하는 일",sub:"앞 결과가 나와야 다음을 시작할 수 있으면, 그 사슬이 한계를 정해요.",
    legend:SIM,key:"의존성 일 그래프 임계 경로 반복문 의존 끊기",
    init:()=>({step:0,path:0,w:2,cut:0,lp:0,ex:0,fix:0}),
    goals:[["의존성과 일 그래프",0],["임계 경로 직접 찾기",1],["임계 경로가 만드는 벽",2],["임계 경로 위 일 줄이기",3],["반복문 의존과 끊기",4],["최대 병렬성 정리",6]],
    hud:S=>{
      const st=S.step;
      if(st===0) return [["순서 묶임","쌀→밥→볶기",0],["동시 가능","채소 썰기",1]];
      if(st===1) return [["고른 길 길이",PATHS[S.path][2]+"초",1],["임계 경로","11초",0]];
      if(st===2){ const r=sched(S.w); return [["일꾼",S.w+"명",0],["걸린 시간",r.tot+"초",1],["임계 경로","13초",0]]; }
      if(st===3) return [["전체 끝나는 시간",CUTS[S.cut][4]+"초",1]];
      if(st===4) return [["동시 실행",LOOPS[S.lp][1]?"가능해요":"어려워요",1]];
      if(st===5) return [["단계 수",S.fix?(S.ex?"2단계":"2단계 (동시)"):(S.ex?"3단계":"4단계 (사슬)"),1]];
      return [["총 일량 T₁","24초",0],["임계 경로 T∞","13초",0],["최대 향상","약 1.8배",1]];
    },
    steps:[
      {n:"앞의 결과",k:"개념",h:"앞 결과가 있어야 시작하는 일이 있어요",legend:EX,
       b:`<p>볶음밥을 만들 때 <b>쌀 씻기 → 밥 짓기 → 볶기</b>는 앞 단계가 끝나야 다음을 할 수 있어요. 이런 앞뒤 관계를 <b>의존성</b>이라고 해요.</p><p>반면 <b>채소 썰기</b>는 밥 짓는 동안 옆에서 동시에 할 수 있어요. 화살표로 이은 그림을 <b>일 그래프</b>라고 해요.</p>`,
       scene:()=>{
         const a=part("pack","r1",-250,-65,{w:84,d:54,h:38,m:"sun",text:"쌀 씻기",fs:13});
         const b=part("pack","r2",-35,-65,{w:84,d:54,h:38,m:"sun",text:"밥 짓기",fs:13});
         const v=part("pack","vg",-120,95,{w:88,d:54,h:38,m:"green",text:"채소 썰기",fs:13});
         const f=part("pack","fr",205,15,{w:84,d:54,h:44,m:"acc",text:"볶기",fs:14});
         return {B:[a,b,v,f],L:[above(b,"순서대로 진행",{tone:"sun"}),under(v,"동시에 가능",{tone:"ok"}),above(f,"둘 다 끝나야 시작")],W:[{...link(a,b),arrow:1,tone:"sun"},{...link(b,f,{at:90}),arrow:1,tone:"sun"},{...link(v,f,{at:90}),arrow:1,tone:"acc"}]};
       }},
      {n:"임계 경로",k:"직접 해보기",h:"일 그래프에서 가장 긴 길을 찾아요",legend:EX,
       b:`<p>시작에서 끝까지 이어지는 길 가운데 시간 합이 가장 긴 길을 <b>임계 경로</b>라고 해요. 세 갈래를 눌러 길이를 비교해 보세요.</p>`,
       c:S=>ctl(picks("따라갈 길","path",PATHS.map(p=>p[0]),S.path))+`<p>고른 길의 합은 <b>${PATHS[S.path][2]}초</b>예요. ${PATHS[S.path][3]}</p>`,
       scene:S=>{
         const on=new Set(PATHS[S.path][1]), best=S.path===0;
         const tone=k=>on.has(k)?(best?"bad":"sun"):"steel";
         const A=part("pack","nA",-240,-50,{w:68,d:50,h:38,m:tone("A"),text:"A 3초",fs:13});
         const Bb=part("pack","nB",0,-125,{w:68,d:50,h:44,m:tone("B"),text:"B 6초",fs:13});
         const Cc=part("pack","nC",0,0,{w:68,d:50,h:38,m:tone("C"),text:"C 4초",fs:13});
         const D=part("pack","nD",-120,120,{w:68,d:50,h:40,m:tone("D"),text:"D 5초",fs:13});
         const E=part("pack","nE",235,0,{w:68,d:50,h:38,m:tone("E"),text:"E 2초",fs:13});
         const w=(u,v,hi)=>({...link(u,v,{at:(u.x+u.w+v.x)/2}),arrow:1,tone:hi?(best?"bad":"sun"):"road"});
         return {B:[A,Bb,Cc,D,E],L:[above(Bb,"위쪽 11초",{tone:S.path===0?"bad":"mute"}),under(D,"아래쪽 7초",{tone:S.path===2?"sun":"mute"}),above(E,`선택 ${PATHS[S.path][2]}초`,{tone:best?"bad":"sun"})],W:[w(A,Bb,S.path===0),w(Bb,E,S.path===0),w(A,Cc,S.path===1),w(Cc,E,S.path===1),w(D,E,S.path===2)]};
       }},
      {n:"경로의 벽",k:"직접 해보기",h:"일꾼이 몇 명이어도 임계 경로보다 못 빨라요",
       b:`<p>총 일량이 <b>24초</b>, 임계 경로가 <b>13초</b>인 작업 8개를 실제 스케줄로 돌려봤어요. 일꾼 수를 늘려 최소 시간을 확인해 보세요.</p>`,
       c:S=>{
         const r=sched(S.w);
         return ctl(pickN("일꾼 수","w",[1,2,4,8,16],S.w,"명"))+`<p>걸린 시간은 <b>${r.tot}초</b>예요. ${S.w===1?"혼자 모든 일을 차례로 해 24초가 걸려요.":S.w===2?"일꾼 2명이 나눠 15초까지 줄었어요.":S.w===4?"4명이 되자 임계 경로 길이인 <b>13초</b>에 닿았어요.":"일꾼을 8명, 16명으로 늘려도 <b>13초 아래로 내려갈 수 없어요.</b>"}</p>`;
       },
       scene:S=>{
         const r=sched(S.w), show=Math.min(S.w,6), lanes=seq(show,()=>[]);
         for(const j of r.rec) if(j.wi<show) lanes[j.wi].push([j.st/24,j.d/24,CRIT.has(j.id)?"bad":"acc"]);
         const wk=part("parallel1Work","wks",-110,15,{w:250,d:132,lanes,cut:13/24,cap:`끝 ${r.tot}초 / 한계 13초`});
         const b=part("bar","bt",215,15,{w:64,d:56,h:r.tot*6.5,m:r.tot===13?"sun":"acc",grow:1});
         return {B:[wk,b],L:[above(wk,"빨간 블록 = 임계 경로 13초",{tone:"bad"}),under(wk,S.w>6?`${S.w}명 중 6명 표시`:`일꾼 ${S.w}명`),above(b,`총 ${r.tot}초`,{tone:r.tot===13?"sun":""})],V:[[215,15,175]]};
       }},
      {n:"경로 줄이기",k:"직접 해보기",h:"어느 일을 줄여야 전체가 빨라질까요?",legend:EX,
       b:`<p>딱 한 일만 2초 단축할 수 있어요. 어디를 고쳐야 전체 끝나는 시간이 줄어들까요?</p>`,
       c:S=>ctl(picks("2초 줄일 일","cut",CUTS.map(c=>c[0]),S.cut))+`<p>${CUTS[S.cut][5]}</p>`,
       r:`여유 경로를 줄여도 전체 시간은 안 줄어요. 먼저 가장 긴 길부터 찾아야 해요.`,
       scene:S=>{
         const [,db,dc,dd,tot]=CUTS[S.cut], hi=S.cut;
         const A=part("pack","cA",-255,-45,{w:64,d:46,h:34,m:"steel",text:"A 3",fs:13});
         const Bb=part("pack","cB",-65,-115,{w:64,d:46,h:40,m:hi===1?"green":"bad",text:`B ${db}`,fs:13});
         const Cc=part("pack","cC",-65,5,{w:64,d:46,h:34,m:hi===2?"sun":"steel",text:`C ${dc}`,fs:13});
         const D=part("pack","cD",-155,115,{w:64,d:46,h:34,m:hi===3?"sun":"steel",text:`D ${dd}`,fs:13});
         const E=part("pack","cE",115,5,{w:64,d:46,h:34,m:"acc",text:"E 2",fs:13});
         const bar=part("bar","tot",255,5,{w:58,d:54,h:tot*13,m:tot<11?"green":"bad",grow:1});
         const w=(u,v)=>({...link(u,v,{at:(u.x+u.w+v.x)/2}),arrow:1});
         return {B:[A,Bb,Cc,D,E,bar],L:[above(Bb,hi===1?"임계 경로 단축!":"임계 경로",{tone:hi===1?"ok":"bad"}),above(bar,`전체 ${tot}초`,{tone:tot<11?"ok":"bad"})],W:[w(A,Bb),w(Bb,E),w(A,Cc),w(Cc,E),w(D,E)],V:[[255,5,175]]};
       }},
      {n:"반복문 의존",k:"직접 해보기",h:"반복문도 앞 바퀴를 기다리면 못 나눠요",legend:EX,
       b:`<p>이번 바퀴가 <b>앞 바퀴가 쓴 값</b>을 읽으면 나누기 어려워요. 세 반복문을 판정해 보세요.</p>`,
       c:S=>ctl(picks("반복문 고르기","lp",LOOPS.map(l=>l[0]),S.lp))+`<p>${LOOPS[S.lp][2]}</p>`,
       r:`앞 바퀴 결과를 읽는 관계를 반복문 간 의존이라고 해요.`,
       scene:S=>{
         const ok=LOOPS[S.lp][1];
         const ps=seq(5,i=>part("pack","lp"+i,-220+i*110,ok?35:0,{w:66,d:50,h:38,m:ok?"green":"bad",text:`칸 ${i}`,fs:14}));
         if(ok){
           const h=part("hub","lh",0,-115,{m:"acc"});
           return {B:[h,...ps],L:[above(h,"모두 동시에 실행!",{tone:"ok"}),under(ps[2],"서로 기다리지 않아요")],W:ps.map(b=>({...link(h,b,{turn:"x"}),flow:go2(1.2,"green",1)}))};
         }
         return {B:ps,L:[above(ps[2],"앞 칸이 끝나야 다음 칸 시작",{tone:"bad"}),under(ps[3],"한 줄로 차례대로")],W:seq(4,i=>({...link(ps[i],ps[i+1]),arrow:1,tone:"bad"}))};
       }},
      {n:"의존 끊기",k:"직접 해보기",h:"순서를 바꾸거나 여분 변수로 의존을 끊어요",legend:EX,
       b:`<p>겉보기에 묶인 일도 코드를 살짝 바꾸면 나눌 수 있어요. <b>여분 변수</b>를 두거나 <b>덧셈 괄호 순서</b>를 바꿔 의존을 끊어 보세요.</p>`,
       c:S=>ctl(picks("예시","ex",["같은 변수 재사용","덧셈 사슬 괄호"],S.ex)+GAP+picks("상태","fix",["고치기 전","의존 끊기 후"],S.fix))+`<p>${S.ex?(S.fix?"(1+2) + (3+4)로 바꾸면 앞 두 덧셈이 동시에 끝나 <b>2단계</b>로 줄어요.":"(((1+2)+3)+4)는 앞 합을 기다려 <b>3단계</b>가 걸려요."):(S.fix?"변수 x 대신 <b>x1, x2</b>를 따로 쓰면 두 계산이 <b>동시에</b> 끝나요.":"둘 다 같은 변수 x를 덮어써서 억지로 순서가 묶였어요.")}</p>`,
       scene:S=>{
         if(S.ex===0){
           if(!S.fix){
             const a=part("pack","x1",-195,0,{w:74,d:52,h:38,m:"bad",text:"x=a+b",fs:12}), b=part("pack","x2",-65,0,{w:74,d:52,h:38,m:"bad",text:"y=x*2",fs:12});
             const c=part("pack","x3",65,0,{w:74,d:52,h:38,m:"sun",text:"x=c+d",fs:12}), d=part("pack","x4",195,0,{w:74,d:52,h:38,m:"sun",text:"z=x*2",fs:12});
             return {B:[a,b,c,d],L:[above(b,"같은 x 때문에 4단계 직렬",{tone:"bad"})],W:[{...link(a,b),arrow:1},{...link(b,c),arrow:1,tone:"bad"},{...link(c,d),arrow:1}]};
           }
           const a=part("pack","x1",-115,-75,{w:84,d:52,h:38,m:"green",text:"x1=a+b",fs:12}), b=part("pack","x2",115,-75,{w:84,d:52,h:38,m:"green",text:"y=x1*2",fs:12});
           const c=part("pack","x3",-115,75,{w:84,d:52,h:38,m:"acc",text:"x2=c+d",fs:12}), d=part("pack","x4",115,75,{w:84,d:52,h:38,m:"acc",text:"z=x2*2",fs:12});
           return {B:[a,b,c,d],L:[above(a,"여분 변수 x1, x2 → 2단계 동시!",{tone:"ok"})],W:[{...link(a,b),arrow:1,tone:"acc"},{...link(c,d),arrow:1,tone:"acc"}]};
         }
         if(!S.fix){
           const p1=part("pack","s1",-210,0,{w:74,d:50,h:38,m:"bad",text:"1+2",fs:14}), p2=part("pack","s2",0,0,{w:74,d:50,h:38,m:"bad",text:"+3",fs:14}), p3=part("pack","s3",210,0,{w:74,d:50,h:38,m:"bad",text:"+4",fs:14});
           return {B:[p1,p2,p3],L:[above(p2,"차례대로 3단계",{tone:"bad"})],W:[{...link(p1,p2),arrow:1,tone:"bad"},{...link(p2,p3),arrow:1,tone:"bad"}]};
         }
         const p1=part("pack","s1",-140,-75,{w:76,d:50,h:38,m:"green",text:"1+2",fs:14}), p2=part("pack","s2",-140,75,{w:76,d:50,h:38,m:"green",text:"3+4",fs:14}), p3=part("pack","s3",145,0,{w:86,d:50,h:44,m:"sun",text:"합치기",fs:14});
         return {B:[p1,p2,p3],L:[above(p3,"쌍으로 묶어 2단계!",{tone:"ok"})],W:[{...link(p1,p3,{at:0}),arrow:1,tone:"acc"},{...link(p2,p3,{at:0}),arrow:1,tone:"acc"}]};
       }},
      {n:"최대 병렬성",k:"개념",h:"총 일량을 임계 경로로 나누면 한계가 보여요",
       b:`<p>총 일량 <b>T₁</b>을 임계 경로 <b>T∞</b>로 나눈 값(<b>T₁ ÷ T∞</b>)이 이 작업의 <b>평균 병렬성</b>이에요. 아무리 일꾼을 늘려도 이 값보다 빨라질 수 없어요.</p><p>앞의 8작업 예시는 24초 ÷ 13초 = <b>약 1.85배</b>가 이론상 최대 속도 향상이에요.</p>`,
       r:`os 앱에서 본 스레드들이 서로 신호를 기다리며 줄 서는 것도, 결국 코드 속에 숨은 이런 의존성 때문이에요.`,
       scene:()=>{
         const b1=part("bar","t1",-190,15,{w:66,d:58,h:150,m:"acc",grow:1});
         const b2=part("bar","ti",0,15,{w:66,d:58,h:81,m:"bad",grow:1});
         const b3=part("bar","sp",195,15,{w:66,d:58,h:55,m:"sun",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,"총 일량 T₁ 24초"),above(b2,"임계 경로 T∞ 13초",{tone:"bad"}),under(b3,"최대 약 1.85배",{tone:"sun"})],W:[{...link(b1,b2),tone:"mute"},{...link(b2,b3),arrow:1,tone:"sun"}],V:[[0,15,175]]};
       }}
    ]
  };
})();

/* ───────── 6. 얼마나 잘게 나눌까 ───────── */
const GRAINCOST=(()=>{
  const FINE_K=[4,16,80,400,800];
  const GS=[1,2,5,10,20,40,80,160], OVS=[1,3,8];
  // 640단위 일에 앞쪽·뒤쪽 편차를 둔 고정 시드 프로파일 (현실적인 부하 차이)
  const UNIT=(()=>{ const r=rng(42); return seq(640,i=>0.55+0.9*(i/640)+(r()-0.5)*0.25); })();
  const simGrain=memo((g,ov,w)=>{
    const chunks=[];
    for(let i=0;i<640;i+=g){
      let s=0; for(let j=i;j<Math.min(640,i+g);j++) s+=UNIT[j];
      chunks.push(s);
    }
    const free=seq(w,()=>0), segs=seq(w,()=>[]);
    let calcSum=0, ovSum=0;
    for(const c of chunks){
      const k=free.indexOf(Math.min(...free)), st=free[k];
      segs[k].push([st,ov,"sun"],[st+ov,c,"acc"]);
      free[k]=st+ov+c; calcSum+=c; ovSum+=ov;
    }
    const tot=Math.max(...free), idle=tot*w-(calcSum+ovSum);
    return {tot,calc:calcSum/w,ov:ovSum/w,idle:idle/w,segs,cnt:chunks.length};
  });
  const bestG=memo((ov,w)=>{
    let bi=0, bt=1e9;
    GS.forEach((g,i)=>{ const t=simGrain(g,ov,w).tot; if(t<bt){ bt=t; bi=i; } });
    return bi;
  });
  const MULS=[1,2,4,8,32];
  const simMul=memo((w,mul)=>{
    const cnt=w*mul, g=Math.max(1,Math.round(640/cnt));
    return simGrain(g,1.5,w);
  });
  const DIAG=[
    ["일꾼 3명이 먼저 끝나고 1명만 남음","조각이 <b>너무 커서</b> 마지막 조각이 꼬리를 끌어요. 조각을 더 잘게 쪼개 나눠야 해요.",[[[0,.32,"acc"]],[ [0,.35,"acc"] ],[ [0,.30,"acc"] ],[ [0,.96,"bad"] ]]],
    ["모두 바쁜데 일 배분에 시간 절반 씀","조각이 <b>너무 잘아서</b> 맡기는 비용이 계산보다 커졌어요. 조각을 크게 묶어야 해요.",seq(4,()=>seq(8,i=>[i*.12,.06,i%2?"sun":"acc"]))],
    ["일꾼 8명인데 80%가 순차 구간","조각 크기 문제가 아니에요. <b>암달의 법칙</b>대로 먼저 순차 구간부터 줄여야 해요.",seq(4,i=>i===0?[[0,.78,"sun"],[.78,.15,"acc"]]:[[.78,.15,"acc"]])]
  ];
  return {
    id:"grain-size",title:"얼마나 잘게 나눌까",sub:"너무 잘게 나누면 맡기는 비용이 커지고, 너무 크게 나누면 일꾼이 놀아요.",
    legend:SIM,key:"조각 크기 알갱이 크기 오버헤드 부하 균형 동적 배정",
    init:()=>({step:0,ki:1,kc:4,gi:4,ovi:1,gi3:4,w4:4,mi:2,dg:0}),
    goals:[["너무 잘게 쪼개는 비용",0],["너무 크게 나누면 생기는 빈 시간",1],["조각 크기별 총 시간 계산",2],["조건마다 달라지는 최적 크기",3],["일꾼 수의 몇 배로 쪼갤까",4],["진단과 1장 되짚기",5]],
    hud:S=>{
      const st=S.step;
      if(st===0){ const k=FINE_K[S.ki], ov=(k/4)*2; return [["조각 수",k+"개",0],["계산","200ms",0],["맡기기 비용",ov+"ms",1]]; }
      if(st===1){ const sz=120/S.kc, tot=Math.ceil(S.kc/4)*sz; return [["조각 크기",num1(sz)+"초",0],["총 시간",num1(tot)+"초",1]]; }
      if(st===2){ const r=simGrain(GS[S.gi],3,4); return [["조각 수",r.cnt+"개",0],["총 시간",num1(r.tot)+"ms",1]]; }
      if(st===3){ const ov=OVS[S.ovi], r=simGrain(GS[S.gi3],ov,4), bg=GS[bestG(ov,4)]; return [["지금 시간",num1(r.tot)+"ms",1],["가장 좋은 크기",bg+"단위",0]]; }
      if(st===4){ const m=MULS[S.mi], r=simMul(S.w4,m); return [["조각 수",S.w4*m+"개",0],["총 시간",num1(r.tot)+"ms",1]]; }
      if(st===5) return [["처방",["더 잘게 쪼개기","조각 크게 묶기","순차 구간 줄이기"][S.dg],1]];
      return [["1장 완료","6개 레슨 정리",1]];
    },
    steps:[
      {n:"너무 잘게",k:"직접 해보기",h:"일을 너무 잘게 쪼개면 맡기는 비용이 커져요",
       b:`<p>벽돌 800장을 한 장씩 건네면 주고받는 시간이 더 커져요. 일꾼 4명이 총 800ms 일을 나누는데, 조각 하나마다 <b>맡기는 비용 2ms</b>가 들어요.</p>`,
       c:S=>{
         const k=FINE_K[S.ki], ov=(k/4)*2, tot=200+ov;
         return ctl(picks("조각 개수","ki",FINE_K.map(v=>`${v}개 (${800/v}ms)`),S.ki))+`<p>계산 200ms + 맡기기 <b>${ov}ms</b> = 총 <b>${tot}ms</b>. ${S.ki>=3?"맡기는 비용이 계산 시간보다 훨씬 커졌어요!":S.ki<=1?"조각이 넉넉해 맡기는 비용이 아주 작아요.":"조각을 400개, 800개로 늘려 비용을 보세요."}</p>`;
       },
       scene:S=>{
         const k=FINE_K[S.ki], ov=(k/4)*2;
         const bl=part("belt","bl",-165,25,{w:220,d:58,h:32});
         const n=Math.min(6,Math.max(2,S.ki+2)), ps=seq(n,i=>part("pack","pk"+i,-245+i*(170/n),25,{z:32,w:Math.max(16,42-S.ki*6),d:30,h:20,m:"sun"}));
         const b1=part("bar","gc1",105,20,{w:58,d:52,h:80,m:"acc",grow:1});
         const b2=part("bar","gc2",235,20,{w:58,d:52,h:Math.max(5,Math.min(165,ov*.4)),m:ov>100?"bad":"sun",grow:1});
         return {B:[bl,...ps,b1,b2],L:[under(bl,`${k}조각 배분`),above(b1,"계산 200ms"),under(b2,`맡기기 ${ov}ms`,{tone:ov>100?"bad":"sun"})],V:[[235,20,175]]};
       }},
      {n:"너무 크게",k:"직접 해보기",h:"조각이 너무 크면 남는 일꾼이 놀아요",
       b:`<p>120초짜리 일을 일꾼 <b>4명</b>이 나눠요. 조각 수를 바꿀 때 몇 명이 일하고 몇 명이 노는지 시간표에서 바로 확인해 보세요.</p>`,
       c:S=>{
         const sz=120/S.kc, rounds=Math.ceil(S.kc/4), tot=rounds*sz;
         return ctl(pickN("조각 개수 (일꾼 4명)","kc",[1,2,3,4,5,6,8],S.kc,"개"))+`<p>조각 하나 ${num1(sz)}초, 총 <b>${num1(tot)}초</b> 걸려요. ${S.kc<4?`${4-S.kc}명이 처음부터 끝까지 놀아요.`:S.kc===4||S.kc===8?"네 명이 빈틈없이 똑같이 끝나 가장 빨라요!":`앞 라운드 뒤 남은 ${S.kc-4}조각 동안 <b>${8-S.kc}명이 놀아</b> 4조각(30초)보다 느려졌어요.`}</p>`;
       },
       scene:S=>{
         const sz=120/S.kc, lanes=seq(4,()=>[]);
         for(let i=0;i<S.kc;i++){ const k=i%4, r=Math.floor(i/4); lanes[k].push([r*sz/120,sz/120,r?"bad":"acc"]); }
         const tot=Math.ceil(S.kc/4)*sz;
         const wk=part("parallel1Work","wkc",-85,15,{w:250,d:132,lanes,cut:tot/120,cap:`총 ${num1(tot)}초`});
         const b=part("bar","bt",220,15,{w:62,d:56,h:tot*1.3,m:tot===30?"green":"bad",grow:1});
         return {B:[wk,b],L:[above(wk,tot===30?"네 명 모두 꽉 채워 일해요":"빈 칸 = 노는 일꾼",{tone:tot===30?"ok":"bad"}),above(b,`총 ${num1(tot)}초`,{tone:tot===30?"ok":"bad"})],V:[[220,15,175]]};
       }},
      {n:"총 시간 계산",k:"직접 해보기",h:"조각 크기별 총 시간을 직접 계산해요",
       b:`<p>640단위 일은 구간마다 무게가 조금씩 달라요. 조각마다 맡기는 비용 <b>3ms</b>가 들 때, 조각 크기를 바꾸며 U자 곡선을 따라가 보세요.</p>`,
       c:S=>{
         const g=GS[S.gi], r=simGrain(g,3,4);
         return ctl(range("조각 크기","gi",S.gi,0,7,1,`${g}단위 (${r.cnt}조각)`,"아주 잘게","아주 크게"))+`<p>계산 ${num1(r.calc)}ms + 맡기기 ${num1(r.ov)}ms + 기다림 ${num1(r.idle)}ms = <b>${num1(r.tot)}ms</b>. ${S.gi<=1?"맡기는 비용이 폭증해 왼쪽 끝이 높아요.":S.gi>=6?"조각이 커서 일꾼마다 끝나는 때가 어긋나요.":"비용과 기다림이 균형을 이루는 <b>U자 바닥</b> 근처예요!"}</p>`;
       },
       scene:S=>{
         const g=GS[S.gi], r=simGrain(g,3,4), ts=GS.map(v=>simGrain(v,3,4).tot), mx=Math.max(...ts);
         const pl=part("parallel1Plot","pg",-150,5,{curve:ts.map((t,i)=>[i/7,t/mx]),dot:[S.gi/7,r.tot/mx],col:"var(--sun)",xlab:"조각 크기",ylab:"총 시간"});
         const lanes=r.segs.map(seg=>{
           if(seg.length<=24) return seg.map(([a,l,m])=>[a/r.tot,l/r.tot,m]);
           let sOv=0, sCa=0;
           for(const [,l,m] of seg) m==="sun"?sOv+=l:sCa+=l;
           return [[0,sOv/r.tot,"sun"],[sOv/r.tot,sCa/r.tot,"acc"]];
         });
         const wk=part("parallel1Work","wg",155,15,{w:220,d:128,lanes,cut:1,cap:`총 ${num1(r.tot)}ms`});
         return {B:[pl,wk],L:[above(pl,`${g}단위 · ${num1(r.tot)}ms`,{tone:"sun"}),under(pl,"U자 곡선",{tone:"mute"}),above(wk,"노랑=맡기기 · 색=계산"),under(wk,"빈 칸=일꾼 기다림",{tone:"mute"})]};
       }},
      {n:"최적 크기",k:"직접 해보기",h:"조건이 바뀌면 가장 좋은 크기도 바뀌어요",
       b:`<p>기계마다 일을 맡기는 비용이 달라요. 맡기는 비용을 바꾼 뒤, U자 곡선의 바닥인 <b>가장 좋은 조각 크기</b>를 찾아보세요.</p>`,
       c:S=>{
         const ov=OVS[S.ovi], bi=bestG(ov,4), g=GS[S.gi3], r=simGrain(g,ov,4), br=simGrain(GS[bi],ov,4);
         return ctl(picks("맡기는 비용","ovi",["작음 1ms","보통 3ms","큼 8ms"],S.ovi)+GAP+range("조각 크기","gi3",S.gi3,0,7,1,g+"단위","잘게","크게"))+`<p>지금 <b>${num1(r.tot)}ms</b> (최적 ${GS[bi]}단위: ${num1(br.tot)}ms). ${S.gi3===bi?"<b>가장 빠른 바닥을 찾았어요!</b>":ov===8?"비용이 크면 조각을 더 크게 묶어야 빨라요.":"슬라이더로 곡선 바닥에 점을 맞춰 보세요."}</p>`;
       },
       scene:S=>{
         const ov=OVS[S.ovi], bi=bestG(ov,4), g=GS[S.gi3], r=simGrain(g,ov,4), br=simGrain(GS[bi],ov,4);
         const ts=GS.map(v=>simGrain(v,ov,4).tot), mx=Math.max(...ts);
         const pl=part("parallel1Plot","po",-150,10,{curve:ts.map((t,i)=>[i/7,t/mx]),dot:[S.gi3/7,r.tot/mx],dot2:[bi/7,br.tot/mx],col2:LED.ok,xlab:"크기",ylab:"시간"});
         const b1=part("bar","bo1",115,20,{w:58,d:54,h:Math.max(10,r.tot/mx*155),m:S.gi3===bi?"green":"sun",grow:1});
         const b2=part("bar","bo2",235,20,{w:58,d:54,h:Math.max(10,br.tot/mx*155),m:"green",grow:1});
         return {B:[pl,b1,b2],L:[under(pl,`비용 ${ov}ms 곡선`),above(b1,`선택 ${num1(r.tot)}ms`,{tone:S.gi3===bi?"ok":"sun"}),under(b2,`최적 ${num1(br.tot)}ms`,{tone:"ok"})],V:[[115,20,175]]};
       }},
      {n:"몇 배로 쪼갤까",k:"직접 해보기",h:"보통 일꾼 수의 4~8배로 쪼개요",
       b:`<p>일꾼 수의 <b>몇 배</b>로 쪼개면 빠른지 비교해 보세요.</p>`,
       c:S=>{
         const m=MULS[S.mi], r=simMul(S.w4,m);
         return ctl(pickN("일꾼 수","w4",[2,4,8,16],S.w4,"명")+GAP+picks("조각 배수","mi",MULS.map(v=>v+"배"),S.mi))+`<p>조각 ${S.w4*m}개, <b>${num1(r.tot)}ms</b>. ${m===1?"1배는 기다림이 길어요.":m===32?"32배는 맡기는 비용이 커요.":"<b>4~8배</b>쯤이 균형이 맞아요."}</p>`;
       },
       r:`실제 병렬 도구도 보통 일꾼 수의 4~8배로 나눠 균형을 맞춰요.`,
       scene:S=>{
         const ts=MULS.map(m=>simMul(S.w4,m).tot), mx=Math.max(...ts);
         const d=part("parallel1Die","dm",-225,15,{cores:S.w4,col:"acc"});
         const B=chart(ts,{x:0,y:15,sp:66,w:46,d:52,unit:145/mx,id:"gm",tone:i=>i===S.mi?"sun":i===2||i===3?"green":"acc"});
         return {B:[d,...B],L:[under(d,`일꾼 ${S.w4}명`),above(B[S.mi],`${MULS[S.mi]}배 · ${num1(ts[S.mi])}ms`,{tone:"sun"})],V:[[100,15,175]]};
       }},
      {n:"원인 진단",k:"직접 해보기",h:"증상을 보고 조각 크기를 처방해요",legend:EX,
       b:`<p>프로그램이 기대만큼 안 빨라질 때는 시간표 모양을 보고 원인을 가려요. 세 가지 증상을 눌러 처방을 확인해 보세요.</p>`,
       c:S=>ctl(picks("관찰된 증상","dg",DIAG.map(d=>d[0]),S.dg))+`<p>${DIAG[S.dg][1]}</p>`,
       scene:S=>{
         const wk=part("parallel1Work","wd",-115,15,{w:230,d:128,lanes:DIAG[S.dg][2],cap:"관찰된 시간표"});
         const mn=part("monitor","md",195,15,{w:136,h:118,st:S.dg===2?"busy":"ok",text:["잘게","크게","순차↓"][S.dg],fs:20});
         return {B:[wk,mn],L:[above(wk,"증상 패턴",{tone:"bad"}),above(mn,["더 잘게 쪼개기","조각 크게 묶기","순차 구간 줄이기"][S.dg],{tone:"ok"})],W:[{...link(wk,mn),arrow:1,tone:"sun"}]};
       }},
      {n:"1장 되짚기",k:"개념",h:"나누면 얼마나 빨라질까, 한눈에 보기",legend:EX,
       b:`<p>1장에서 배운 다섯 가지 눈금으로 병렬 성능을 따질 수 있어요.</p><table class="calc"><tr><th>개념</th><th>핵심 한 줄</th></tr><tr><td><b>암달</b></td><td>문제 고정 → 순차 비율이 천장</td></tr><tr><td><b>구스타프슨</b></td><td>시간 고정 → 문제 키우면 직선 확장</td></tr><tr><td><b>효율</b></td><td>속도 향상 ÷ 일꾼 수 (측정은 여러 번)</td></tr><tr><td><b>임계 경로</b></td><td>앞뒤 의존 사슬이 최소 시간 결정</td></tr><tr><td><b>조각 크기</b></td><td>맡기는 비용과 빈 시간의 U자 균형</td></tr></table><p>다음 2장에서는 한 코어 안의 병렬(SIMD)과 캐시 속도를 살펴봐요.</p>`,
       scene:()=>{
         const p1=part("parallel1Plot","r1",-275,0,{w:124,d:42,h:96,curve:seq(9,i=>[i/8,Math.min(1,amdSimple(i))]),ceil:.8});
         const p2=part("clock","r2",-100,0,{t:.35,w:68,d:68,h:80});
         const p3=part("pack","r3",90,0,{w:68,d:56,h:70,m:"sun",text:"임계",fs:15});
         const p4=part("parallel1Die","r4",270,0,{w:104,d:104,h:30,cores:8,col:"green"});
         return {B:[p1,p2,p3,p4],L:[above(p1,"암달·구스타프슨",{tone:"sun"}),under(p2,"속도·효율"),above(p3,"의존·조각 크기"),under(p4,"다음: 2장 캐시·SIMD",{tone:"ok"})],W:[link(p1,p2),link(p2,p3),link(p3,p4,{arrow:1})]};
       }}
    ]
  };
  function amdSimple(i){ const w=1+i*7; return 1/(0.1+0.9/w)/10; }
})();
