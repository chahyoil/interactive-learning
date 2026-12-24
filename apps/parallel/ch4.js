"use strict";
/* ═════════ 4장 전용 부품 (parallel4) ═════════ */
ART.parallel4Lane=function(w,d,h,o){
  const cap=Math.max(1,o.cap||100), segs=o.segs||[{v:o.val||0,m:o.m||"acc"}], pad=4, uw=w-pad*2;
  let s=cube(0,0,0,w,d,5,MAT.steel)+onT(pad,5,uw,d-10,5,"rgba(20,30,50,.14)");
  let cur=0;
  for(const g of segs){
    if(g.v<=0) continue;
    const x0=pad+Math.min(1,cur/cap)*uw, x1=pad+Math.min(1,(cur+g.v)/cap)*uw, bw=x1-x0;
    if(bw>=1.5) s+=cube(x0,6,5,Math.max(1.5,bw-1.5),d-12,Math.max(4,h-5),MAT[g.m||"acc"]);
    cur+=g.v;
  }
  if(o.idle&&o.idle>cur){
    const x0=pad+Math.min(1,cur/cap)*uw, x1=pad+Math.min(1,o.idle/cap)*uw, bw=x1-x0;
    if(bw>=2){
      s+=cube(x0,8,5,bw,d-16,6,MAT.off);
      for(let tx=x0+8;tx<x1-4;tx+=14) s+=line([[tx,10,11],[tx+5,d-10,11]],"rgba(35,33,29,.28)",1.3);
    }
  }
  if(o.mark&&o.mark>0){
    const mx=pad+Math.min(1,o.mark/cap)*uw;
    s+=line([[mx,2,5],[mx,d-2,5],[mx,d-2,h+5]],"var(--bad)",2.2);
  }
  return s;
};
SIZE.parallel4Lane=[260,44,24];

ART.parallel4Deque=function(w,d,h,o){
  const cap=o.cap||6, items=o.items||[], pad=10, slot=(w-pad*2)/cap;
  let s=cube(0,0,0,w,d,6,MAT.navy)+cube(0,0,6,w,6,h*.48,MAT.steel)+cube(0,d-6,6,w,6,h*.28,MAT.steel);
  s+=onT(0,8,8,d-16,6,o.frontHit?"var(--acc)":"rgba(143,149,236,.45)")+onT(w-8,8,8,d-16,6,o.backHit?"var(--sun)":"rgba(238,176,74,.45)");
  items.slice(0,cap).forEach((it,i)=>{
    const obj=typeof it==="object"?it:{t:String(it),m:"card"}, bx=pad+i*slot+2, bw=Math.max(6,slot-4), bh=Math.max(10,h-10);
    s+=cube(bx,9,6,bw,d-18,bh,MAT[obj.m||"card"]);
    if(obj.t) s+=word(obj.t,"T",bx+bw/2,d/2,6+bh,Math.min(13,bw*.55),obj.m==="acc"||obj.m==="bad"||obj.m==="violet"?"#fff":"#23211d");
  });
  return s;
};
SIZE.parallel4Deque=[180,54,34];

ART.parallel4Station=function(w,d,h,o){
  const m=mat(o,"navy"), topM=mat(o,"acc"), st=o.st||"ok", tz=h*.42, th=h*.16;
  let s="";
  for(const [lx,ly] of [[4,4],[w-12,4],[4,d-12],[w-12,d-12]]) s+=cube(lx,ly,0,8,8,tz,MAT.steel);
  s+=cube(0,0,tz,w,d,th,m)+onT(7,7,w-14,d-14,tz+th,"rgba(255,255,255,.2)");
  s+=cube(6,4,tz+th,w-12,14,h*.38,topM);
  const [la,lb]=P(w-14,18,tz+th+h*.28);
  s+=`<circle class="n led" cx="${la.toFixed(1)}" cy="${lb.toFixed(1)}" r="3.6" style="fill:${LED[st]}"/>`;
  if(o.icon) s+=ico(o.icon,"F",w*.44,18,tz+th+h*.19,Math.min(w,h)*.28,"#fff",2.2);
  if(o.badge) s+=word(o.badge,"F",w*.5,d,tz+th*.5,13,"#fff");
  if(o.item){
    const bw=w*.42, bd=d*.42, bh=h*.3, bx=(w-bw)/2, by=d*.36;
    s+=cube(bx,by,tz+th,bw,bd,bh,MAT[o.itemM||"sun"])+word(o.item,"T",w*.5,by+bd/2,tz+th+bh,13,"#23211d");
  }
  return s;
};
SIZE.parallel4Station=[106,84,84];

/* ═════════ 4장 나누어 맡기고 합치기 ═════════ */

const MAPREDUCE=(()=>{
  const CHUNKS=[[12,8,15,5],[7,13,6,14],[9,11,10,4],[16,4,8,12]];
  const OPS=[
    {n:"합계",map:a=>a.reduce((x,y)=>x+y,0),red:a=>a.reduce((x,y)=>x+y,0),u:""},
    {n:"최댓값",map:a=>Math.max(...a),red:a=>Math.max(...a),u:""},
    {n:"10 이상 개수",map:a=>a.filter(x=>x>=10).length,red:a=>a.reduce((x,y)=>x+y,0),u:"개"}
  ];
  const DOCS=[["사과","배","사과"],["배","귤","사과"],["귤","사과","귤"]];
  const WORDS=["사과","배","귤"];
  const wcMap=DOCS.map(d=>WORDS.map(w=>d.filter(x=>x===w).length));
  const wcTot=WORDS.map((_,i)=>wcMap.reduce((a,b)=>a+b[i],0));
  // 순서 확인: 불균등 조각 [10, 4, 2]와 [6]
  const ORD=[
    {n:"덧셈 (+)",seq:10+4+2+6,split:(10+4+2)+6,ok:1,txt:"((10+4)+2)+6 = 22, (10+4+2)+6 = 22. 어느 순서로 묶어도 같아요."},
    {n:"최댓값",seq:Math.max(10,4,2,6),split:Math.max(Math.max(10,4,2),6),ok:1,txt:"부분 최댓값 10과 6의 최댓값은 10이에요. 나눠 합쳐도 똑같아요."},
    {n:"뺄셈 (−)",seq:((10-4)-2)-6,split:(10-4-2)-6,alt:(10-4)-(2-6),ok:0,txt:"((10−4)−2)−6은 −2인데, (10−4)−(2−6)은 10이에요. 묶음에 따라 달라요."},
    {n:"평균",seq:(10+4+2+6)/4,split:((10+4+2)/3+6)/2,ok:0,txt:"전체 평균은 5.5인데, 부분 평균 5.33과 6의 평균은 5.67이에요."}
  ];
  const BIG=1e16;
  const fSeq=n=>{ let s=BIG; for(let i=0;i<n;i++) s+=1; return s; };
  const fSplit=n=>{ let r=0; for(let i=0;i<n;i++) r+=1; return BIG+r; };
  // 1대(4코어, 초당 400MB) vs 서버 4대(코어 합 16개, 초당 1600MB + 네트워크 100MB/s + 시작 80ms)
  const netTime=(mb,dist)=>dist?{map:mb/1600*1000,net:mb*0.2/100*1000+80}:{map:mb/400*1000,net:0};
  const SIZES=[20,100,400,1000,4000];
  return {
    id:"map-reduce",title:"맵과 리듀스",sub:"큰 일을 똑같이 쪼개 각자 계산하고, 부분 결과를 하나로 합쳐요.",legend:SIM,
    key:"맵 리듀스 MapReduce 분할 셔플 결합법칙 부동소수 분산",
    init:()=>({step:0,w:4,op:0,ph:1,wc:0,ord:0,ones:10,dist:1,sz:2}),
    goals:[["나누어 맡기고 합치는 흐름",0],["맵으로 각자 계산하기",1],["리듀스로 부분 결과 모으기",2],["낱말 세기 따라가기",3],["순서가 바뀌어도 되는 연산",4],["부동소수 합과 서버 여러 대",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["일꾼","4명",0],["단계","맵 → 리듀스",1]];
      if(s===1) return [["일꾼",S.w+"명",0],["맵 시간",Math.round(800/S.w)+"ms",1]];
      if(s===2){ const o=OPS[S.op], p=CHUNKS.map(o.map), tot=o.red(p); return [["구하는 값",o.n,0],["최종 답",S.ph===2?tot+o.u:"계산 중",1]]; }
      if(s===3) return [["지금 단계",["1. 나누기","2. 맵","3. 묶기","4. 리듀스"][S.wc],0],["최종 합","사과 4 · 배 2 · 귤 3",S.wc===3?1:0]];
      if(s===4){ const o=ORD[S.ord]; return [["연산",o.n,0],["나눠 합치기",o.ok?"가능해요":"조심해야 해요",1]]; }
      if(s===5){ const a=fSeq(S.ones), b=fSplit(S.ones); return [["차례로 더함",a===BIG?"+1 모두 사라짐":num(a-BIG),0],["나눠서 더함","+"+num(b-BIG),1]]; }
      const mb=SIZES[S.sz], t0=netTime(mb,0), t1=netTime(mb,1), tot1=t1.map+t1.net;
      return [["자료 크기",mb>=1000?(mb/1000)+"GB":mb+"MB",0],["서버 1대",ms(t0.map),tot1>=t0.map?1:0],["서버 4대",ms(tot1),tot1<t0.map?1:0]];
    },
    steps:[
      {n:"맵·리듀스",k:"개념",h:"큰 일은 쪼개고 다시 모아요",legend:EX,
       b:`<p>책 1,000쪽에서 오타를 찾을 때 네 명이 250쪽씩 나눠 세는 단계가 <b>맵(Map)</b>이에요. 마지막에 네 숫자를 더하는 단계가 <b>리듀스(Reduce)</b>예요.</p><p>중간에 서로 묻지 않고 자기 몫만 계산하니 여러 일꾼이 한꺼번에 달릴 수 있어요.</p>`,
       r:`데이터 분석, 검색 색인 만들기, 로그 집계처럼 자료가 아주 클 때 가장 먼저 떠올리는 틀이에요.`,
       scene:()=>{
         const src=part("db","src",-300,0,{m:"violet"}), ws=seq(4,i=>part("chip","w"+i,-40,(i-1.5)*110,{w:72,d:72,h:28,m:"sun",text:"W"+(i+1),fs:16})), red=part("hub","red",230,0,{m:"acc",icon:"plus" in ICO?"plus":"check"});
         return {B:[src,...ws,red],L:[under(src,"큰 자료"),{id:"ml",x:-40,y:-175,z:28,dy:-28,text:"맵: 각자 계산",tone:"sun"},under(red,"리듀스: 합치기")],W:[...ws.map(b=>({...link(src,b,{at:-175}),flow:go2(1.6,"sun",1)})),...ws.map(b=>({...link(b,red,{at:100}),flow:go2(1.8,"acc",1)}))],V:[[-40,-210,0],[-40,210,0]]};
       }},
      {n:"맵 나누기",k:"직접 해보기",h:"일꾼이 늘면 자기 몫이 줄어요",legend:EX,
       b:`<p>문서 800개(개당 1ms)를 검사해요. 일꾼 수에 따라 각자의 몫과 <b>맵 시간</b>이 어떻게 바뀔까요?</p>`,
       c:S=>{ const per=800/S.w; return ctl(pickN("일꾼 수","w",[1,2,4,8],S.w,"명"))+`<p>한 명이 <b>${per}개</b>씩 맡아 <b>${per}ms</b> 만에 끝내요. ${S.w===1?"혼자 다 하니 800ms가 걸려요.":S.w===8?"8명이 나눠 8배 빨라졌어요.":"서로 기다리지 않고 동시에 계산해요."}</p>`; },
       r:`맵은 일꾼끼리 통신이 없어 일꾼 수만큼 곧바로 빨라져요.`,
       scene:S=>{
         const per=800/S.w, sp=S.w===8?46:S.w===4?95:130, d=S.w===8?28:40;
         const B=seq(S.w,i=>part("parallel4Lane","ln"+i,50,(i-(S.w-1)/2)*sp,{w:260,d,h:22,cap:800,val:per,m:"acc",mark:per}));
         const cs=seq(S.w,i=>part("chip","cw"+i,-175,(i-(S.w-1)/2)*sp,{w:S.w===8?42:58,d:S.w===8?42:58,h:22,m:"sun",text:String(i+1),fs:14}));
         const L=[{id:"mt",x:60,y:-((S.w-1)/2)*sp,z:24,dy:-44,text:`각자 ${per}개 · ${per}ms`,tone:"sun"},{id:"wl",x:-175,y:((S.w-1)/2)*sp,z:0,dy:52,text:`일꾼 ${S.w}명`,tone:"mute"}];
         return {B:[...cs,...B],L,V:[[180,-190,0],[180,190,0]]};
       }},
      {n:"리듀스 합치기",k:"직접 해보기",h:"부분 결과만 모으면 가벼워요",
       b:`<p>숫자 16개를 네 조각으로 나눴어요. 구할 값과 진행 단계를 골라 <b>맵과 리듀스</b>가 만드는 숫자를 확인해 보세요.</p>`,
       c:S=>{
         const o=OPS[S.op], p=CHUNKS.map(o.map), tot=o.red(p);
         return ctl(picks("구할 값","op",OPS.map(x=>x.n),S.op)+GAP+picks("단계","ph",["1. 원본","2. 맵","3. 리듀스"],S.ph))+`<p>${S.ph===0?"숫자 16개가 네 조각에 4개씩 나뉘어 있어요.":S.ph===1?`네 일꾼이 부분 답 <b>${p.join(", ")}</b>만 뽑았어요. 넘길 양이 4분의 1로 줄었어요.`:`부분 답 넷만 합쳐 최종 답 <b>${tot}${o.u}</b>를 얻었어요.`}</p>`;
       },
       r:`원본 전체를 한곳에 모으는 대신 부분 결과만 보내면 통신량이 크게 줄어요.`,
       scene:S=>{
         const o=OPS[S.op], p=CHUNKS.map(o.map), tot=o.red(p);
         const ws=seq(4,i=>part("chip","w"+i,-120,(i-1.5)*110,{w:74,d:74,h:28,m:S.ph>=1?"sun":"steel",text:S.ph===0?CHUNKS[i][0]+"…":String(p[i]),fs:16}));
         const red=part("server","rd",180,0,{h:96,m:S.ph===2?"green":"navy",st:S.ph===2?"ok":"off",icon:"check"});
         const L=[...ws.map((b,i)=>({id:"wl"+i,x:b.x-72,y:b.y+37,z:14,dy:0,text:S.ph===0?CHUNKS[i].join(","):`부분 ${p[i]}${o.u}`,tone:S.ph>=1?"sun":"mute"})),above(red,S.ph===2?`최종 ${tot}${o.u}`:"대기 중",{tone:S.ph===2?"ok":"mute"})];
         return {B:[...ws,red],L,W:ws.map(b=>({...link(b,red,{at:40}),flow:S.ph===2?go2(1.4,"green",1):null})),V:[[-220,-190,0],[220,190,0]]};
       }},
      {n:"낱말 세기",k:"직접 해보기",h:"같은 낱말끼리 묶어 합쳐요",
       b:`<p>문서 세 쪽에서 낱말 개수를 세요. 맵과 리듀스 사이에 같은 낱말을 한곳으로 모으는 <b>셔플(묶기)</b> 단계가 들어가요.</p>`,
       c:S=>ctl(picks("진행 단계","wc",["1. 나누기","2. 맵","3. 묶기","4. 리듀스"],S.wc))+`<p>${["세 문서가 일꾼 1~3에게 하나씩 배정됐어요.","각자 자기 문서에서 낱말을 세어 (사과 2, 배 1)처럼 적어요.","같은 낱말은 같은 담당자에게 보내요. 사과는 위, 배는 가운데, 귤은 아래예요.","담당자가 받은 숫자를 더해 사과 4, 배 2, 귤 3으로 끝내요."][S.wc]}</p>`,
       r:`실제 맵·리듀스에서는 셔플 단계의 통신 비용이 가장 커서, 맵 직후에 먼저 한 번 줄여(컴바이너) 보내요.`,
       scene:S=>{
         const ls=seq(3,i=>part("doc","dc"+i,-250,(i-1)*135,{w:50,d:22,h:58,m:S.wc===0?"sun":"white"}));
         const ms=seq(3,i=>part("chip","mp"+i,-40,(i-1)*135,{w:72,d:72,h:26,m:S.wc===1?"sun":"acc",text:"M"+(i+1),fs:16}));
         const rs=seq(3,i=>part("bar","rb"+i,200,(i-1)*135,{w:62,d:54,h:S.wc===3?20+wcTot[i]*22:28,m:S.wc===3?"green":S.wc===2?"sun":"steel",grow:1}));
         const W=[...seq(3,i=>({...link(ls[i],ms[i]),flow:S.wc===1?go2(1.4,"sun",1):null}))];
         if(S.wc>=2){
           for(let i=0;i<3;i++) for(let j=0;j<3;j++) if(wcMap[i][j]>0) W.push({...link(ms[i],rs[j],{at:80}),flow:S.wc===2?go2(1.5,["sun","acc","green"][j],1):null});
         }
         const L=[
           ...ls.map((b,i)=>under(b,DOCS[i].join(" "),{tone:S.wc===0?"sun":"mute"})),
           ...rs.map((b,i)=>above(b,S.wc===3?`${WORDS[i]} ${wcTot[i]}개`:WORDS[i],{tone:S.wc===3?"ok":S.wc===2?"sun":"mute"}))
         ];
         return {B:[...ls,...ms,...rs],L,W,V:[[200,-180,120],[200,180,0]]};
       }},
      {n:"순서와 묶음",k:"직접 해보기",h:"합칠 때 순서가 바뀌어도 될까요?",
       b:`<p>리듀스가 아무 묶음으로나 합쳐도 답이 같으려면, 괄호 묶는 순서가 바뀌어도 결과가 같은 <b>결합 법칙</b>이 맞아야 해요.</p>`,
       c:S=>{ const o=ORD[S.ord]; return ctl(picks("합치는 연산","ord",ORD.map(x=>x.n),S.ord))+`<p>${o.txt}</p>`; },
       r:`평균처럼 바로 못 합치는 값도 (합계, 개수) 두 숫자를 함께 넘겨 합치면 마지막에 나눗셈 한 번으로 정확히 구할 수 있어요.`,
       scene:S=>{
         const o=ORD[S.ord], v1=o.seq, v2=o.alt??o.split;
         const a=part("server","s1",-150,0,{h:88,m:"acc",icon:"check"}), b=part("server","s2",150,0,{h:88,m:o.ok?"green":"bad",st:o.ok?"ok":"bad",icon:o.ok?"check":"x"});
         const n1=part("pack","p1",-150,-130,{w:76,d:40,h:28,m:"sun",text:num1(v1),fs:16}), n2=part("pack","p2",150,-130,{w:76,d:40,h:28,m:o.ok?"green":"bad",text:num1(v2),fs:16});
         return {B:[a,b,n1,n2],L:[under(a,"차례로 계산"),under(b,"나눠서 합치기"),above(n1,"차례 답 "+num1(v1)),above(n2,o.ok?"똑같아요 "+num1(v2):"달라졌어요 "+num1(v2),{tone:o.ok?"ok":"bad"})],W:[link(a,b,{tone:o.ok?"road":"cut"})]};
       }},
      {n:"소수점 함정",k:"직접 해보기",h:"부동소수 합은 순서에 따라 달라요",
       b:`<p>큰 수 <b>10<sup>16</sup></b>에 <b>1</b>을 여러 번 더해요. 차례로 더할 때와 1끼리 먼저 묶을 때를 비교해요.</p>`,
       c:S=>{
         const dSeq=fSeq(S.ones)-BIG, dSp=fSplit(S.ones)-BIG;
         return ctl(range("더할 1의 개수","ones",S.ones,2,20,2,S.ones+"개","2개","20개"))+`<p>차례로 더하면 <b>+${dSeq}</b>(사라짐), 1끼리 먼저 합치면 <b>+${dSp}</b>예요. 큰 수에 1을 하나씩 더하면 끝자리가 잘려요.</p>`;
       },
       r:`부동소수점 덧셈은 순서에 따라 반올림이 달라 일꾼 수마다 끝자리가 미세하게 바뀔 수 있어요.`,
       scene:S=>{
         const dSeq=fSeq(S.ones)-BIG, dSp=fSplit(S.ones)-BIG;
         const b1=part("bar","b1",-160,0,{w:84,d:70,h:Math.max(8,dSeq*8),m:"bad",grow:1}), b2=part("bar","b2",160,0,{w:84,d:70,h:Math.max(8,dSp*8),m:"green",grow:1});
         const bigB=part("db","bg",0,-155,{w:86,d:86,h:66,m:"violet",text:"10^16",fs:15});
         return {B:[bigB,b1,b2],L:[above(bigB,"아주 큰 수"),under(b1,`차례로 +${dSeq}`,{tone:"bad"}),above(b2,`나눠 합침 +${dSp}`,{tone:"ok"})],W:[link(bigB,b1,{turn:"y"}),link(bigB,b2,{turn:"y"})],V:[[160,0,175]]};
       }},
      {n:"여러 서버로",k:"직접 해보기",h:"자료가 커야 여러 대가 유리해요",legend:"초당 400MB 처리, 네트워크 100MB/s와 준비 80ms를 가정한 예시예요.",
       b:`<p>서버 여러 대로 넓히면 빠르지만, 자료가 작으면 네트워크로 나르는 비용이 더 커요.</p>`,
       c:S=>{
         const mb=SIZES[S.sz], t0=netTime(mb,0), t1=netTime(mb,1), tot1=t1.map+t1.net;
         return ctl(range("자료 크기","sz",S.sz,0,4,1,mb>=1000?(mb/1000)+"GB":mb+"MB","20MB","4GB"))+`<p>1대 <b>${ms(t0.map)}</b> vs 4대 <b>${ms(tot1)}</b>(통신 ${ms(t1.net)}). ${tot1<t0.map?"자료가 커서 4대가 훨씬 빨라요.":"자료가 작아 통신 준비 때문에 1대가 빨라요."}</p>`;
       },
       r:`여러 서버가 고장을 견디며 함께 계산하는 이야기는 <b>분산 시스템(distsys)</b> 앱에서 다뤄요.`,
       scene:S=>{
         const mb=SIZES[S.sz], t0=netTime(mb,0), t1=netTime(mb,1), tot1=t1.map+t1.net, mx=Math.max(t0.map,tot1,100), win4=tot1<t0.map;
         const l0=part("parallel4Lane","n0",25,-75,{w:260,d:44,h:24,cap:mx,segs:[{v:t0.map,m:win4?"steel":"green"}]}), l1=part("parallel4Lane","n1",25,75,{w:260,d:44,h:24,cap:mx,segs:[{v:t1.map,m:win4?"green":"acc"},{v:t1.net,m:"sun"}]});
         const s0=part("server","sv0",-185,-75,{w:58,d:50,h:66,m:win4?"off":"green"}), s1=part("hub","sv1",-185,75,{w:68,d:62,h:28,m:win4?"sun":"steel"});
         return {B:[s0,s1,l0,l1],L:[above(s0,"서버 1대",{dy:-22}),under(s1,"서버 4대"),{id:"t0",x:l0.x+l0.w+68,y:-75,z:12,dy:0,text:ms(t0.map),tone:win4?"mute":"ok"},{id:"t1",x:l1.x+l1.w+68,y:75,z:12,dy:0,text:ms(tot1),tone:win4?"ok":"mute"}]};
       }}
    ]
  };
})();

const TREEREDUCE=(()=>{
  const VALS=[3,5,2,7,4,1,6,8];
  const ROUNDS=[VALS,[8,9,5,14],[17,19],[36]];
  const NS=[2,4,8,16,32,64];
  const TOPO=[
    {n:"한 줄로 합치기",steps:7,per:1,desc:"옆 사람에게 차례로 넘겨요. 8명이면 7단계나 걸려요."},
    {n:"이진 나무(2씩)",steps:3,per:1,desc:"둘씩 짝지어 3단계 만에 끝나요. 한 번에 1개만 받으니 가벼워요."},
    {n:"4갈래 나무(4씩)",steps:2,per:3,desc:"단계는 2번뿐이지만 한 번에 3개를 받아 합쳐야 해서 단계당 시간이 더 걸려요."}
  ];
  const totTime=(n,cost)=>640/n+Math.log2(n)*cost;
  const bestN=cost=>NS.reduce((b,n)=>totTime(n,cost)<totTime(b,cost)?n:b,NS[0]);
  return {
    id:"tree-reduce",title:"나무로 합치기",sub:"차례로 합치면 N번, 토너먼트처럼 둘씩 합치면 log₂ N단계 만에 끝나요.",legend:SIM,
    key:"트리 리듀스 tree reduce 이진 나무 로그 log N 병목 토너먼트 합산",
    init:()=>({step:0,rd:0,ni:2,wk:3,bn:1,bnN:8,tp:1,cost:5,optN:3}),
    acts:{nextRd:S=>{ S.rd=(S.rd+1)%4; }},
    goals:[["한 명이 다 합치는 병목",0],["둘씩 합치는 토너먼트",1],["N단계와 log₂ N단계 비교",2],["총 덧셈 횟수와 일꾼 활용",3],["합치는 모양과 최적 일꾼 수",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["일꾼","8명",0],["합치는 단계","7단계 (한 줄)",1]];
      if(s===1) return [["지금 라운드",S.rd+" / 3단계",0],["남은 숫자",ROUNDS[S.rd].length+"개",1]];
      if(s===2){ const n=NS[S.ni]; return [["차례로",(n-1)+"단계",0],["나무로",Math.log2(n)+"단계",1]]; }
      if(s===3){ const n=NS[S.wk]; return [["총 덧셈",(n-1)+"번 (같아요)",0],["나무 단계",Math.log2(n)+"단계",1]]; }
      if(s===4){ const t=S.bn?10+Math.log2(S.bnN)*3:10+(S.bnN-1)*3; return [["합치는 방식",S.bn?"나무로":"대장 혼자",0],["끝나는 시간",t+"ms",1]]; }
      if(s===5){ const o=TOPO[S.tp]; return [["단계 수",o.steps+"단계",0],["합치기 총비용",(o.steps*o.per)+"칸",1]]; }
      const n=NS[S.optN];
      return [["선택한 일꾼",n+"명",0],["총 시간",num1(totTime(n,S.cost))+"ms",1],["가장 빠른 수",bestN(S.cost)+"명",0]];
    },
    steps:[
      {n:"차례로 합치기",k:"개념",h:"한 명에게 몰아주면 줄이 길어져요",legend:EX,
       b:`<p>여덟 일꾼이 구한 부분 합계를 대장 한 명에게 차례로 건네면 <b>7번</b>을 기다려야 해요. 대장이 더하는 동안 나머지 일꾼은 손을 놓고 구경해요.</p><p>일꾼이 64명, 1,000명으로 늘어나면 합치는 시간이 맵 시간보다 훨씬 커져요.</p>`,
       r:`이런 현상을 합치기 병목이라고 해요. 맵을 아무리 잘 나눠도 리듀스가 한 줄이면 속도가 막혀요.`,
       scene:()=>{
         const ws=seq(4,i=>part("chip","w"+i,-210,(i-1.5)*95,{w:62,d:62,h:24,m:"steel",text:"W"+(i+1),fs:14}));
         const boss=part("server","boss",170,0,{h:104,m:"bad",st:"bad",icon:"clock"});
         const q=seq(4,i=>part("pack","q"+i,-20+i*36,0,{w:28,d:28,h:22,m:"sun"}));
         return {B:[...ws,...q,boss],L:[{id:"wl",x:-210,y:175,z:0,dy:30,text:"기다리는 일꾼들",tone:"mute"},above(boss,"대장 혼자 7번 합치기",{tone:"bad"})],W:[...ws.map(b=>link(b,q[0],{at:-115})),{...link(q[3],boss),flow:go2(1.4,"bad",2)}]};
       }},
      {n:"쌍으로 합치기",k:"직접 해보기",h:"토너먼트처럼 둘씩 합쳐요",
       b:`<p>숫자 8개를 <b>둘씩 짝지어</b> 동시에 더해요. 라운드마다 숫자가 절반으로 줄어들어요. 단추를 눌러 끝까지 합쳐 보세요.</p>`,
       c:S=>ctl(picks("라운드","rd",["시작(8개)","1라운드(4개)","2라운드(2개)","3라운드(완성)"],S.rd)+GAP+act("nextRd",S.rd<3?"다음 라운드 →":"처음부터"))+`<p>${["여덟 일꾼이 각자 부분 합계를 들고 있어요.","네 쌍이 동시에 더해 8, 9, 5, 14 네 개로 줄었어요.","두 쌍이 동시에 더해 17, 19 두 개가 됐어요.","마지막 한 쌍을 더해 <b>36</b>이 완성됐어요. 7번 대신 <b>3단계</b>예요."][S.rd]}</p>`,
       scene:S=>{
         const B=[], L=[], W=[];
         const xs=[-240,-80,80,240], cols=["steel","sun","acc","green"];
         for(let r=0;r<=S.rd;r++){
           const arr=ROUNDS[r], sp=340/arr.length;
           arr.forEach((v,i)=>{
             const y=(i-(arr.length-1)/2)*sp;
             const b=part("pack",`n_${r}_${i}`,xs[r],y,{w:50,d:42,h:28,m:r===S.rd?cols[r]:"off",text:String(v),fs:16});
             B.push(b);
             if(r>0){
               const p1=B.find(q=>q.id===`n_${r-1}_${i*2}`), p2=B.find(q=>q.id===`n_${r-1}_${i*2+1}`);
               if(p1) W.push({...link(p1,b,{at:(xs[r-1]+xs[r])/2}),flow:r===S.rd?go2(1.4,"sun",1):null});
               if(p2) W.push({...link(p2,b,{at:(xs[r-1]+xs[r])/2}),flow:r===S.rd?go2(1.4,"sun",1):null});
             }
           });
         }
         L.push({id:"rtag",x:xs[S.rd],y:-185,z:30,dy:-18,text:S.rd===3?"최종 답 36 (3단계)":`${S.rd}라운드 · ${ROUNDS[S.rd].length}개`,tone:S.rd===3?"ok":"sun"});
         return {B,L,W,V:[[-240,-195,0],[240,195,0]]};
       }},
      {n:"단계 수 비교",k:"직접 해보기",h:"N번과 log₂ N단계는 격차가 커져요",
       b:`<p>일꾼 수를 2명에서 64명까지 늘려 보세요. 차례로 합치는 <b>N−1단계</b>와 나무로 합치는 <b>log₂ N단계</b>의 차이를 비교해요.</p>`,
       c:S=>{ const n=NS[S.ni], lg=Math.log2(n); return ctl(range("일꾼 수 (N)","ni",S.ni,0,5,1,n+"명","2명","64명"))+`<p>차례로 합치면 <b>${n-1}단계</b>, 나무로 합치면 <b>${lg}단계</b>예요. ${n>=16?`나무 방식이 <b>${num1((n-1)/lg)}배</b> 더 적은 단계로 끝나요.`:n===2?"일꾼이 2명이면 둘 다 1단계로 같아요.":"일꾼이 늘수록 차이가 점점 벌어져요."}</p>`; },
       r:`1,024명이어도 나무로 합치면 단 10단계(2¹⁰ = 1,024) 만에 끝나요.`,
       scene:S=>{
         const n=NS[S.ni], lg=Math.log2(n);
         const b1=part("bar","seq",-130,0,{w:90,d:80,h:Math.max(10,(n-1)*3.1),m:"bad",grow:1});
         const b2=part("bar","log",130,0,{w:90,d:80,h:Math.max(10,lg*3.1),m:"acc",grow:1});
         return {B:[b1,b2],L:[above(b1,`차례로 ${n-1}단계`,{tone:"bad"}),above(b2,`나무로 ${lg}단계`,{tone:"ok"}),under(b1,"한 줄 합치기"),under(b2,"이진 나무")],V:[[0,0,210]]};
       }},
      {n:"일 총량",k:"직접 해보기",h:"빨라져도 덧셈 총횟수는 똑같아요",
       b:`<p>숫자 N개를 하나로 만들려면 어떤 모양이든 덧셈은 정확히 <b>N−1번</b> 필요해요.</p>`,
       c:S=>{
         const n=NS[S.wk], lg=Math.log2(n), rounds=seq(lg,r=>n/Math.pow(2,r+1));
         return ctl(range("일꾼 수","wk",S.wk,1,5,1,n+"명","4명","64명"))+`<p>라운드별 덧셈은 <b>${rounds.join("+")} = ${n-1}번</b>. 동시에 처리해 시간만 ${lg}단계로 줄었어요.</p>`;
       },
       r:`뒤 라운드로 갈수록 일꾼이 절반씩 쉬어 평균 활용률은 100%보다 낮아요.`,
       scene:S=>{
         const n=NS[S.wk], lg=Math.log2(n), rounds=seq(lg,r=>n/Math.pow(2,r+1)), mx=rounds[0];
         const B=chart(rounds,{sp:Math.min(100,420/lg),w:Math.min(62,270/lg),d:62,unit:160/mx,id:"wr",tone:i=>i===0?"sun":"acc"});
         const L=B.map((b,i)=>i%2?under(b,`${i+1}R: ${rounds[i]}번`,{tone:"mute"}):above(b,`${i+1}R: ${rounds[i]}번`,{tone:i===0?"sun":"mute"}));
         return {B,L,V:[[0,0,190]]};
       }},
      {n:"대장 병목",k:"직접 해보기",h:"일꾼 막대로 병목을 눈으로 봐요",legend:EX,
       b:`<p>각 일꾼이 10ms 동안 맵을 끝내고, 한 번 합치는 데 3ms가 걸린다고 해 봐요. 대장 혼자 합칠 때와 나무로 합칠 때의 일꾼 막대를 비교해요.</p>`,
       c:S=>{
         const tSeq=10+(S.bnN-1)*3, tTree=10+Math.log2(S.bnN)*3;
         return ctl(pickN("일꾼 수","bnN",[4,8,16],S.bnN,"명")+GAP+picks("합치는 방법","bn",["대장 혼자 합치기","나무로 합치기"],S.bn))+`<p>${S.bn?`나무로 합치면 합치기가 ${Math.log2(S.bnN)*3}ms라 전체 <b>${tTree}ms</b>에 끝나요.`:`대장 혼자 ${S.bnN-1}번 받느라 합치기만 ${(S.bnN-1)*3}ms, 전체 <b>${tSeq}ms</b>가 걸려요.`}</p>`;
       },
       scene:S=>{
         const tSeq=10+(S.bnN-1)*3, tTree=10+Math.log2(S.bnN)*3, curMax=S.bn?tTree:tSeq, cap=58;
         const redOf=i=>S.bn?(i===0?Math.log2(S.bnN)*3:i===1?3*(Math.log2(S.bnN)-1):i===2?3:0):(i===0?(S.bnN-1)*3:0);
         const B=seq(4,i=>{ const rv=redOf(i); return part("parallel4Lane","bl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap,segs:[{v:10,m:"acc"},{v:rv,m:S.bn?"green":"bad"}],idle:curMax,mark:curMax}); });
         const cs=seq(4,i=>part("chip","bc"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:i===0&&!S.bn?"bad":"sun",text:i===0?"대장":"W"+(i+1),fs:13}));
         return {B:[...cs,...B],L:[above(B[0],S.bn?`나무 합치기 ${tTree}ms`:`대장 병목 ${tSeq}ms`,{tone:S.bn?"ok":"bad"}),{id:"nd",x:-165,y:155,z:0,dy:34,text:`대표 4명 표시 (총 ${S.bnN}명)`,tone:"mute"}]};
       }},
      {n:"합치는 모양",k:"직접 해보기",h:"가지가 넓다고 늘 빠르지는 않아요",legend:EX,
       b:`<p>한 번에 더 많은 값을 받으면 단계는 줄지만, <b>단계당 기다리는 일</b>이 늘어나요.</p>`,
       c:S=>{ const o=TOPO[S.tp]; return ctl(picks("합치는 모양","tp",TOPO.map(x=>x.n),S.tp))+`<p>${o.desc} 총 <b>${o.steps*o.per}칸</b>이에요.</p>`; },
       r:`네트워크처럼 연결 준비 시간이 크면 4갈래 나무가 유리할 때도 있어요.`,
       scene:S=>{
         const B=TOPO.map((x,i)=>part("bar","tp"+i,-195+i*195,0,{w:76,d:68,h:20+x.steps*x.per*20,m:i===S.tp?(i===1?"green":"sun"):"steel",grow:1}));
         return {B,L:B.map((b,i)=>i===1?under(b,`이진 나무 ${TOPO[i].steps*TOPO[i].per}칸`,{tone:i===S.tp?"ok":"mute"}):above(b,`${TOPO[i].n.split("(")[0]} ${TOPO[i].steps*TOPO[i].per}칸`,{tone:i===S.tp?"sun":"mute"})),V:[[0,0,185]]};
       }},
      {n:"최적 일꾼 수",k:"직접 해보기",h:"일꾼이 너무 많으면 합치기가 더 커져요",
       b:`<p>맵 일 640ms는 <b>640÷N</b>으로 줄지만, 합치기는 <b>log₂ N × 비용</b>만큼 늘어요.</p>`,
       c:S=>{
         const n=NS[S.optN], mt=640/n, rt=Math.log2(n)*S.cost, bn=bestN(S.cost);
         return ctl(range("일꾼 수 (N)","optN",S.optN,0,5,1,n+"명","2명","64명")+range("합치기 단계 비용","cost",S.cost,1,15,1,S.cost+"ms","1ms","15ms"))+`<p>맵 ${num1(mt)}ms + 합치기 ${num1(rt)}ms = <b>${num1(mt+rt)}ms</b>. ${n===bn?"가장 빠른 일꾼 수예요!":`<b>${bn}명</b>(${num1(totTime(bn,S.cost))}ms)이 가장 빨라요.`}</p>`;
       },
       scene:S=>{
         const vals=NS.map(n=>totTime(n,S.cost)), mx=Math.max(...vals), bn=bestN(S.cost), bi=NS.indexOf(bn);
         const B=chart(vals,{sp:86,w:56,d:62,unit:165/mx,id:"ot",tone:i=>i===S.optN?"sun":i===bi?"green":"acc"});
         const L=[above(B[S.optN],`${NS[S.optN]}명 · ${num1(vals[S.optN])}ms`,{tone:"sun"})];
         if(bi!==S.optN) L.push(under(B[bi],`최적 ${bn}명`,{tone:"ok"}));
         return {B,L,V:[[0,0,195]]};
       }}
    ]
  };
})();

const SPLITPLAN=(()=>{
  const JOBS=seq(12,i=>i+1); // 1..12 점점 길어지는 일
  const blockAssign=seq(4,w=>JOBS.slice(w*3,w*3+3));
  const cyclicAssign=seq(4,w=>[JOBS[w],JOBS[w+4],JOBS[w+8]]);
  const sumA=a=>a.reduce((x,y)=>x+y,0);
  // 4x4 2D 타일 (오른쪽 아래에 무거운 영역)
  const GRID=[1,1,1,2, 1,1,2,3, 1,2,5,6, 2,3,6,7];
  const gridOwner=(mode,r,c)=>mode===0?r:mode===1?Math.floor(r/2)*2+Math.floor(c/2):(r+c)%4;
  const gridSums=mode=>{ const s=[0,0,0,0]; for(let r=0;r<4;r++) for(let c=0;c<4;c++) s[gridOwner(mode,r,c)]+=GRID[r*4+c]; return s; };
  const CASES_W=[
    {n:"사진 밝기 높이기",k:0,w:[10,10,10,10],why:"모든 칸이 똑같은 덧셈 한 번이라 길이를 미리 알아요. <b>정적 나누기</b>가 가장 깔끔해요."},
    {n:"압축 파일 여러 개 풀기",k:1,w:[4,18,7,22],why:"파일마다 압축률과 크기가 제각각이에요. 끝난 일꾼이 새로 꺼내는 <b>동적 나누기</b>가 맞아요."},
    {n:"행렬 두 개 더하기",k:0,w:[12,12,12,12],why:"칸마다 똑같이 더하기만 하니 <b>정적 나누기</b>로 락 없이 빠르게 끝내요."},
    {n:"웹 페이지 여러 개 읽기",k:1,w:[5,25,9,16],why:"사이트마다 응답 속도가 들쭉날쭉해요. <b>동적 나누기</b>로 노는 시간을 줄여요."}
  ];
  // 16개 무작위 일감 (시드 고정)
  const DYN_JOBS=(()=>{ const r=rng(7); return seq(16,()=>2+Math.floor(r()*9)); })();
  const dynStaticMax=Math.max(...seq(4,w=>sumA(DYN_JOBS.slice(w*4,w*4+4))));
  const initSim=()=>({q:[...DYN_JOBS],lanes:[[],[],[],[]],rem:[0,0,0,0],t:0,done:0});
  const stepSim=sim=>{
    if(sim.done) return false;
    // 빈 일꾼에게 배정
    for(let i=0;i<4;i++){
      if(sim.rem[i]<=0&&sim.q.length){
        const v=sim.q.shift(); sim.lanes[i].push(v); sim.rem[i]=v;
      }
    }
    if(sim.rem.every(x=>x<=0)&&!sim.q.length){ sim.done=1; return false; }
    sim.t++;
    for(let i=0;i<4;i++) if(sim.rem[i]>0) sim.rem[i]--;
    if(sim.rem.every(x=>x<=0)&&!sim.q.length){ sim.done=1; return false; }
    return true;
  };
  // 128개 일감, 8일꾼, 청크 크기별 총 시간 (락 비용 + 부하 불균형)
  const CHUNK_KS=[1,2,4,8,16,32];
  const chunkJobs=(()=>{ const r=rng(19); return seq(128,()=>1+Math.floor(r()*5)); })();
  const chunkSim=memo(k=>{
    const W=8, lock=0.7;
    const end=Array(W).fill(0); let idx=0, lockFree=0, grabs=0;
    while(idx<chunkJobs.length){
      let w=0; for(let i=1;i<W;i++) if(end[i]<end[w]) w=i;
      const startLock=Math.max(end[w],lockFree);
      lockFree=startLock+lock; grabs++;
      let work=0; for(let j=0;j<k&&idx<chunkJobs.length;j++) work+=chunkJobs[idx++];
      end[w]=lockFree+work;
    }
    const maxT=Math.max(...end), lockT=grabs*lock;
    return {maxT,lockT,grabs,end};
  });
  // 7단계: 4가지 일감 × 4가지 방법 시뮬레이션
  const PROFILES=[
    {n:"모두 같은 길이",jobs:seq(32,()=>5)},
    {n:"점점 길어지는 일",jobs:seq(32,i=>1+Math.floor(i/2))},
    {n:"길이 제각각",jobs:(()=>{ const r=rng(41); return seq(32,()=>1+Math.floor(r()*14)); })()},
    {n:"아주 작고 많은 일",jobs:seq(64,()=>1.2)}
  ];
  const METHODS=["덩어리 정적","번갈아 정적","1개씩 동적","4개 묶음 동적"];
  const evalMethod=memo((pi,mi)=>{
    const jobs=PROFILES[pi].jobs, W=4;
    if(mi===0){ const per=jobs.length/W; return Math.max(...seq(W,w=>sumA(jobs.slice(w*per,(w+1)*per)))); }
    if(mi===1){ const s=[0,0,0,0]; jobs.forEach((v,i)=>s[i%W]+=v); return Math.max(...s); }
    const k=mi===2?1:4, lock=0.6, end=Array(W).fill(0); let idx=0, lf=0;
    while(idx<jobs.length){
      let w=0; for(let i=1;i<W;i++) if(end[i]<end[w]) w=i;
      lf=Math.max(end[w],lf)+lock;
      let work=0; for(let j=0;j<k&&idx<jobs.length;j++) work+=jobs[idx++];
      end[w]=lf+work;
    }
    return Math.max(...end);
  });
  return {
    id:"split-work",title:"일을 나누는 방법",sub:"미리 똑같이 쪼갤지, 끝날 때마다 줄에서 꺼내 갈지 상황에 맞게 골라요.",legend:SIM,
    key:"정적 분할 블록 순환 동적 스케줄링 작업 큐 청크 락 비용",
    init:()=>({step:0,cyc:0,gmode:0,wc:0,sim:initSim(),ck:2,prof:1,meth:1}),
    enter:S=>{ if(S.step===4) S.sim=initSim(); },
    acts:{
      runQ:S=>stepSim(S.sim),
      stepQ:S=>{ stepSim(S.sim); },
      resetQ:S=>{ S.sim=initSim(); }
    },
    goals:[["정적 나누기와 동적 나누기",0],["덩어리 vs 번갈아 배정",1],["2차원 블록과 줄 나누기",2],["작업 줄에서 하나씩 꺼내기",4],["줄의 락 비용과 묶음 크기",5],["상황에 맞는 방법 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["일감","12개",0],["일꾼","4명",0]];
      if(s===1){ const as=S.cyc?cyclicAssign:blockAssign, mx=Math.max(...as.map(sumA)); return [["방식",S.cyc?"번갈아":"덩어리",0],["끝나는 시간",mx+"초",1]]; }
      if(s===2){ const gs=gridSums(S.gmode); return [["방식",["가로 줄","2×2 블록","바둑판"][S.gmode],0],["가장 바쁜 일꾼",Math.max(...gs)+"칸",1]]; }
      if(s===3) return [["작업",CASES_W[S.wc].n,0],["어울리는 방식",CASES_W[S.wc].k?"동적 나누기":"정적 나누기",1]];
      if(s===4) return [["남은 일감",S.sim.q.length+"개",0],["지난 시간",S.sim.t+"초",1],["정적 나누기",dynStaticMax+"초",0]];
      if(s===5){ const k=CHUNK_KS[S.ck], c=chunkSim(k); return [["한 번에 꺼냄",k+"개",0],["락 잠근 횟수",c.grabs+"번",0],["총 시간",num1(c.maxT)+"ms",1]]; }
      const ts=METHODS.map((_,i)=>evalMethod(S.prof,i)), best=ts.indexOf(Math.min(...ts));
      return [["고른 방식",num1(ts[S.meth])+"ms",1],["가장 빠른 방식",METHODS[best],0]];
    },
    steps:[
      {n:"나누는 틀",k:"개념",h:"미리 나눌 수도, 그때그때 꺼낼 수도 있어요",legend:EX,
       b:`<p>일을 나누는 길은 크게 둘이에요. 시작하기 전에 몫을 딱 정해 주는 <b>정적 나누기</b>와, 일을 끝낸 일꾼이 작업 줄에서 새로 꺼내 가는 <b>동적 나누기</b>예요.</p><p>정적 나누기는 맡기는 비용이 거의 없고, 동적 나누기는 일 길이가 달라도 균형이 잘 맞아요.</p>`,
       r:`병렬 도구(OpenMP 등)에서도 static, dynamic, guided처럼 나누는 규칙을 직접 고를 수 있어요.`,
       scene:()=>{
         const q=part("belt","blt",-200,0,{w:190,d:54,h:32}), packs=seq(4,i=>part("pack","pk"+i,-260+i*38,0,{z:32,w:26,d:26,h:20,m:["sun","acc","green","violet"][i]}));
         const ws=seq(4,i=>part("chip","w"+i,170,(i-1.5)*95,{w:64,d:64,h:26,m:"acc",text:"W"+(i+1),fs:15}));
         return {B:[q,...packs,...ws],L:[under(q,"일감 12개"),{id:"wl",x:170,y:-185,z:26,dy:-22,text:"일꾼 4명",tone:"sun"}],W:ws.map((b,i)=>({...link(q,b,{at:20}),flow:go2(1.6,["sun","acc","green","violet"][i],1)}))};
       }},
      {n:"덩어리 vs 번갈아",k:"직접 해보기",h:"점점 커지는 일은 번갈아 나눠요",
       b:`<p>길이가 1초부터 12초까지 <b>점점 길어지는 일</b> 12개예요. 네 일꾼에게 덩어리로 줄 때와 번갈아 줄 때를 비교해 보세요.</p>`,
       c:S=>{
         const as=S.cyc?cyclicAssign:blockAssign, sums=as.map(sumA), mx=Math.max(...sums);
         return ctl(picks("배정 방식","cyc",["같은 개수 덩어리(블록)","하나씩 번갈아(순환)"],S.cyc))+`<p>일꾼별 합계는 <b>${sums.join(", ")}초</b>예요. ${S.cyc?`번갈아 가져가니 가장 늦은 일꾼이 <b>${mx}초</b>로 확 줄었어요.`:`마지막 일꾼에 큰 일이 몰려 <b>${mx}초</b>나 걸려요.`}</p>`;
       },
       r:`삼각형 모양 계산처럼 뒤로 갈수록 일이 커지거나 줄어들 때는 번갈아 배정하는 편이 훨씬 고르게 나눠져요.`,
       scene:S=>{
         const as=S.cyc?cyclicAssign:blockAssign, sums=as.map(sumA), mx=Math.max(...sums), cols=["acc","sun","green","violet"];
         const B=as.map((arr,i)=>part("parallel4Lane","sl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:35,segs:arr.map((v,j)=>({v,m:cols[(i+j)%4]})),idle:mx,mark:mx}));
         const cs=seq(4,i=>part("chip","sc"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:sums[i]===mx?"bad":"steel",text:"W"+(i+1),fs:14}));
         return {B:[...cs,...B],L:B.map((b,i)=>({id:"lb"+i,x:b.x+b.w+48,y:b.y+20,z:12,dy:0,text:sums[i]+"초",tone:sums[i]===mx?"bad":"mute"}))};
       }},
      {n:"블록과 줄",k:"직접 해보기",h:"2차원 그림은 자르는 모양에 따라 달라요",
       b:`<p>4×4 그림의 오른쪽 아래에 무거운 영역이 몰려 있어요. 자르는 모양을 바꿔 보세요.</p>`,
       c:S=>{
         const gs=gridSums(S.gmode), mx=Math.max(...gs);
         return ctl(picks("나누는 모양","gmode",["가로 줄","2×2 블록","바둑판(번갈아)"],S.gmode))+`<p>일꾼별 양은 <b>${gs.join(", ")}칸</b>. ${S.gmode===1?`오른쪽 아래에 몰려 <b>${mx}칸</b>으로 가장 느려요.`:S.gmode===0?`아래 줄에 몰려 <b>${mx}칸</b>이에요.`:`고르게 퍼져 <b>${mx}칸</b>으로 가장 빨라요.`}</p>`;
       },
       r:`바둑판은 이웃 칸이 흩어져 캐시 효율이 줄 수 있어요. 작은 블록 여러 개로 절충해요.`,
       scene:S=>{
         const cols=["acc","sun","green","violet"], B=[];
         for(let r=0;r<4;r++) for(let c=0;c<4;c++){
           const own=gridOwner(S.gmode,r,c), wv=GRID[r*4+c];
           B.push(part("bar",`g_${r}_${c}`,-150+c*62,-95+r*62,{w:48,d:48,h:10+wv*11,m:cols[own]}));
         }
         const gs=gridSums(S.gmode), mx=Math.max(...gs);
         const SB=seq(4,i=>part("bar","gs"+i,170,(i-1.5)*76,{w:46,d:44,h:10+gs[i]*5.5,m:gs[i]===mx?"bad":cols[i],grow:1}));
         return {B:[...B,...SB],L:[{id:"gt",x:-55,y:-150,z:70,dy:-18,text:"높을수록 무거운 칸",tone:"mute"},above(SB[0],`최대 ${mx}칸`,{tone:mx>15?"bad":"ok"})],V:[[180,-150,150]]};
       }},
      {n:"미리 알 때",k:"직접 해보기",h:"일 길이를 미리 알 수 있는지 따져요",legend:EX,
       b:`<p>정적 나누기는 일의 길이를 <b>미리 알 때</b> 빛나요. 반대로 해 보기 전엔 길이를 모르면 동적 나누기가 필요해요.</p>`,
       c:S=>{ const o=CASES_W[S.wc]; return ctl(picks("어떤 일인가요?","wc",CASES_W.map(x=>x.n),S.wc))+`<p>${o.why}</p>`; },
       scene:S=>{
         const o=CASES_W[S.wc], mx=Math.max(...o.w);
         const B=o.w.map((v,i)=>part("parallel4Lane","cl"+i,30,(i-1.5)*92,{w:260,d:40,h:22,cap:28,val:v,m:o.k?(v===mx?"bad":"sun"):"acc",idle:mx,mark:mx}));
         const p=part("hub","ch",-180,0,{w:84,d:80,h:32,m:o.k?"sun":"acc",icon:o.k?"split":"check"});
         return {B:[p,...B],L:[under(p,o.k?"동적 나누기 추천":"정적 나누기 추천",{tone:o.k?"sun":"ok"}),above(B[0],o.k?"길이 예측 어려움":"길이 모두 일정",{tone:o.k?"bad":"ok"})],W:B.map(b=>link(p,b,{at:-115}))};
       }},
      {n:"작업 줄 꺼내기",k:"직접 해보기",h:"끝난 일꾼이 줄에서 바로 꺼내요",
       b:`<p>길이 제각각인 일감 16개예요. 정적 나누기는 <b>${dynStaticMax}초</b>예요. 동적 작업 줄을 돌려 보세요.</p>`,
       c:S=>ctl(playBtn("runQ","모의실험 돌리기",240)+act("resetQ","처음부터",1))+`<p>${S.sim.t===0?"눌러서 네 일꾼이 작업 줄에서 꺼내는 모습을 보세요.":S.sim.done?`<b>${S.sim.t}초</b> 만에 끝! 정적(${dynStaticMax}초)보다 <b>${dynStaticMax-S.sim.t}초</b> 빨라요.`:`${S.sim.t}초째, 줄에 ${S.sim.q.length}개 남았어요.`}</p>`,
       scene:S=>{
         const cols=["acc","sun","green","violet"], cap=Math.max(dynStaticMax,28);
         const q=part("parallel4Deque","dq",-185,0,{w:150,d:54,h:34,cap:6,items:S.sim.q.slice(0,6).map((v,i)=>({t:String(v),m:cols[i%4]})),frontHit:S.sim.q.length>0});
         const B=S.sim.lanes.map((arr,i)=>part("parallel4Lane","dl"+i,95,(i-1.5)*90,{w:250,d:38,h:22,cap,segs:arr.map((v,j)=>({v,m:cols[(i+j)%4]})),idle:S.sim.t,mark:S.sim.t||1}));
         return {B:[q,...B],L:[under(q,`남은 일 ${S.sim.q.length}개`),above(B[0],S.sim.done?`완료 ${S.sim.t}초 (정적 ${dynStaticMax}초)`:`진행 ${S.sim.t}초`,{tone:S.sim.done?"ok":"sun"})],W:B.map(b=>link(q,b,{at:-65}))};
       }},
      {n:"줄의 락 비용",k:"직접 해보기",h:"한 개씩 꺼내면 줄 앞에서 막혀요",
       b:`<p>일꾼 8명이 공용 줄에서 일감 128개를 꺼내요. 꺼낼 때마다 <b>락(0.7ms)</b>이 걸려요.</p>`,
       c:S=>{
         const k=CHUNK_KS[S.ck], c=chunkSim(k), bestK=CHUNK_KS.reduce((b,x)=>chunkSim(x).maxT<chunkSim(b).maxT?x:b,1);
         return ctl(range("한 번에 꺼내는 개수","ck",S.ck,0,5,1,k+"개","1개씩","32개씩"))+`<p>락 <b>${c.grabs}번</b>, 총 <b>${num1(c.maxT)}ms</b>. ${k===1?"1개씩 꺼내니 락 대기가 커요.":k>=16?"덩어리가 커서 끝에 노는 일꾼이 생겨요.":k===bestK?"락과 균형이 딱 맞아요!":"락이 줄고 균형도 좋아요."}</p>`;
       },
       r:`처음엔 큰 묶음, 남은 일이 줄면 작은 묶음으로 꺼내는 방식(guided)도 자주 써요.`,
       scene:S=>{
         const vals=CHUNK_KS.map(k=>chunkSim(k).maxT), mx=Math.max(...vals), best=vals.indexOf(Math.min(...vals));
         const sf=part("safe","lk",-250,0,{w:64,d:54,h:64,m:S.ck===0?"bad":"steel"});
         const B=chart(vals,{x:-80,sp:76,w:50,d:58,unit:160/mx,id:"ck",tone:i=>i===S.ck?"sun":i===best?"green":"acc"});
         const L=[under(sf,S.ck===0?"락 경합 심함":"줄 락"),above(B[S.ck],`${CHUNK_KS[S.ck]}개 → ${num1(vals[S.ck])}ms`,{tone:"sun"})];
         if(best!==S.ck) L.push(under(B[best],`최적 ${CHUNK_KS[best]}개`,{tone:"ok"}));
         return {B:[sf,...B],L,V:[[120,0,190]]};
       }},
      {n:"방법 고르기",k:"직접 해보기",h:"일감 모양에 맞는 방식을 골라 봐요",
       b:`<p>네 가지 일감에 네 방식을 모두 모의실험했어요. 어느 쪽이 가장 빠른지 골라 보세요.</p>`,
       c:S=>{
         const ts=METHODS.map((_,i)=>evalMethod(S.prof,i)), best=ts.indexOf(Math.min(...ts));
         return ctl(picks("일감 종류","prof",PROFILES.map(x=>x.n),S.prof)+GAP+picks("나누는 방식","meth",METHODS,S.meth))+`<p>고른 방식 <b>${num1(ts[S.meth])}ms</b>. ${S.meth===best?"<b>가장 빠른 선택</b>이에요!":`<b>${METHODS[best]}</b>(${num1(ts[best])}ms)가 가장 빨라요.`}</p>`;
       },
       scene:S=>{
         const ts=METHODS.map((_,i)=>evalMethod(S.prof,i)), mx=Math.max(...ts), best=ts.indexOf(Math.min(...ts));
         const B=chart(ts,{sp:155,w:80,d:68,unit:160/mx,id:"mt",tone:i=>i===S.meth?"sun":i===best?"green":"acc"});
         const L=B.map((b,i)=>i%2?under(b,`${METHODS[i].split(" ")[0]} ${num1(ts[i])}ms`,{tone:i===S.meth?"sun":i===best?"ok":"mute"}):above(b,`${METHODS[i].split(" ")[0]} ${num1(ts[i])}ms`,{tone:i===S.meth?"sun":i===best?"ok":"mute"}));
         return {B,L,V:[[0,0,195]]};
       }}
    ]
  };
})();

const IMBALANCE=(()=>{
  const SKEW_BASE=[10,16,34,100]; // 총합 160 기준 불균형 극단치
  const skewLoads=lv=>SKEW_BASE.map(v=>Math.round(40+(v-40)*lv/4));
  // 4단계 지도: 4지역 [70, 10, 10, 10]
  const MAP_PLANS=[
    {n:"구역당 1명씩",loads:[70,10,10,10],desc:"서울(70)을 혼자 맡고 나머지 셋은 금방 끝나요. 낭비가 64%나 돼요."},
    {n:"서울에 2명",loads:[35,35,15,15],desc:"서울을 둘이 나누고, 나머지 세 구역을 둘이 나눠요. 시간이 절반으로 줄어요."},
    {n:"서울에 3명",loads:[24,23,23,30],desc:"바쁜 서울에 셋을 넣고 한가한 세 구역을 한 명이 맡아요. 30초로 가장 빨라요."}
  ];
  // 5단계: 잘게 쪼개기 (총 160ms의 치우친 일감을 4, 8, 16, 32조각으로 나눠 LPT 배정)
  const PIECE_NS=[4,8,16,32];
  const piecePack=memo(m=>{
    const r=rng(53), raw=seq(m,()=>Math.pow(r(),2)+0.12), s=raw.reduce((a,b)=>a+b,0);
    const items=raw.map(v=>v/s*160).sort((a,b)=>b-a);
    const lanes=[[],[],[],[]], sum=[0,0,0,0];
    for(const v of items){ let k=0; for(let i=1;i<4;i++) if(sum[i]<sum[k]) k=i; lanes[k].push(v); sum[k]+=v; }
    const mx=Math.max(...sum), avg=160/4;
    return {lanes,sum,mx,waste:1-avg/mx};
  });
  // 6단계: 느린 코어 (기본 속도 1, 1, 1, sp)
  const SPEEDS=[1,0.8,0.6,0.5,0.4];
  const hetTimes=(sp,adj)=>{
    const s=[1,1,1,sp];
    if(!adj) return s.map(v=>20/v);
    const tot=s.reduce((a,b)=>a+b,0);
    return s.map(()=>80/tot);
  };
  // 7단계: 효율과 암달 (일꾼 N명, 한 명이 추가로 떠안는 쏠림 비율 p%)
  const N7=[2,4,8,16];
  const imbEff=(n,p)=>{
    // 총 일량 100. p%는 못 나누는 쏠림, (100-p)%는 N명이 균등 분배 -> 최대 일꾼 시간 = p + (100-p)/n
    const tMax=p+(100-p)/n, sp=100/tMax, avg=100/n, waste=1-avg/tMax;
    return {tMax,sp,eff:sp/n,waste};
  };
  return {
    id:"load-imbalance",title:"부하 불균형",sub:"일꾼이 아무리 빨라도, 가장 늦게 끝나는 한 명이 전체 시간을 정해요.",legend:SIM,
    key:"부하 불균형 load imbalance 꼬리 낭비 비율 평균 최대 효율 암달",
    init:()=>({step:0,w4:35,sk:2,slowB:60,mp:0,pc:0,spd:3,adj:0,n7:2,p7:15}),
    goals:[["가장 늦은 일꾼이 전체를 결정",0],["들쭉날쭉한 일의 낭비",1],["낭비 비율 공식 계산",2],["몰린 일과 잘게 쪼개기",3],["일꾼 속도 차이와 병렬 효율",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["일꾼 1~3","10초",0],["일꾼 4",S.w4+"초",0],["전체 시간",S.w4+"초",1]];
      if(s===1){ const ls=skewLoads(S.sk), mx=Math.max(...ls); return [["이상적 시간","40초",0],["실제 끝 시간",mx+"초",1],["낭비 비율",pct(1-40/mx),1]]; }
      if(s===2){ const avg=(60+S.slowB)/4, w=1-avg/S.slowB; return [["평균",num1(avg)+"초",0],["최대",S.slowB+"초",0],["낭비 비율",pct(w),1]]; }
      if(s===3){ const o=MAP_PLANS[S.mp], mx=Math.max(...o.loads); return [["전체 시간",mx+"초",1],["낭비 비율",pct(1-25/mx),0]]; }
      if(s===4){ const p=piecePack(PIECE_NS[S.pc]); return [["조각 수",PIECE_NS[S.pc]+"개",0],["전체 시간",num1(p.mx)+"초",1],["낭비 비율",pct(p.waste),1]]; }
      if(s===5){ const ts=hetTimes(SPEEDS[S.spd],S.adj), mx=Math.max(...ts); return [["느린 코어",Math.round(SPEEDS[S.spd]*100)+"%",0],["끝나는 시간",num1(mx)+"초",1]]; }
      const r=imbEff(N7[S.n7],S.p7);
      return [["속도 향상",num1(r.sp)+"배",1],["효율",pct(r.eff),1],["낭비 비율",pct(r.waste),0]];
    },
    steps:[
      {n:"늦은 한 명",k:"직접 해보기",h:"가장 늦은 일꾼이 전체 시간을 정해요",legend:EX,
       b:`<p>네 명이 조별 과제를 나눠 맡았어요. 세 명이 10초 만에 끝내도, 마지막 한 명이 끝날 때까지 발표를 시작할 수 없어요.</p>`,
       c:S=>ctl(range("일꾼 4의 작업 시간","w4",S.w4,10,50,5,S.w4+"초","10초","50초"))+`<p>전체 시간은 <b>${S.w4}초</b>예요. ${S.w4===10?"네 명이 동시에 끝나서 노는 시간이 0초예요!":`일꾼 1~3은 각각 <b>${S.w4-10}초</b>씩 멍하니 기다려요.`}</p>`,
       r:`모든 일꾼이 만나 다음 단계로 넘어가는 지점을 장벽(배리어)이라고 해요. 여기서 부하 불균형이 그대로 드러나요.`,
       scene:S=>{
         const loads=[10,10,10,S.w4], mx=S.w4;
         const B=loads.map((v,i)=>part("parallel4Lane","il"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:52,val:v,m:i===3&&mx>10?"bad":"acc",idle:mx,mark:mx}));
         const cs=seq(4,i=>part("chip","ic"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:i===3&&mx>10?"bad":"sun",text:"W"+(i+1),fs:14}));
         return {B:[...cs,...B],L:B.map((b,i)=>({id:"t"+i,x:b.x+b.w+52,y:b.y+20,z:12,dy:0,text:i<3&&mx>10?`10초 + 대기 ${mx-10}초`:`${loads[i]}초`,tone:i===3&&mx>10?"bad":"mute"}))};
       }},
      {n:"치우친 일",k:"직접 해보기",h:"총량은 같아도 치우치면 느려져요",
       b:`<p>네 일꾼이 할 일의 합은 늘 <b>160초</b>예요. 고르면 40초 만에 끝나지만, 길이가 제각각이면 어떻게 바뀔까요?</p>`,
       c:S=>{
         const ls=skewLoads(S.sk), mx=Math.max(...ls);
         return ctl(range("일의 치우침 정도","sk",S.sk,0,4,1,["완전 고름","약간","보통","심함","아주 심함"][S.sk],"고름","매우 치우침"))+`<p>가장 늦은 일꾼이 <b>${mx}초</b> 걸려서, 전체 능력의 <b>${pct(1-40/mx)}</b>가 놀며 사라졌어요.</p>`;
       },
       scene:S=>{
         const ls=skewLoads(S.sk), mx=Math.max(...ls);
         const B=ls.map((v,i)=>part("parallel4Lane","kl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:105,val:v,m:v===mx&&mx>40?"bad":"acc",idle:mx,mark:40}));
         const cs=seq(4,i=>part("chip","kc"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:vColor(ls[i],mx),text:"W"+(i+1),fs:14}));
         return {B:[...cs,...B],L:[above(B[0],`빨간 선: 이상적 40초 · 실제 ${mx}초`,{tone:mx>40?"bad":"ok"}),...B.map((b,i)=>({id:"kv"+i,x:b.x+b.w+46,y:b.y+20,z:12,dy:0,text:ls[i]+"초",tone:ls[i]===mx&&mx>40?"bad":"mute"}))]};
       }},
      {n:"낭비 비율",k:"직접 해보기",h:"낭비 비율 = 1 − 평균 ÷ 최대",
       b:`<p>세 일꾼은 20초, 느린 한 명은 슬라이더 값만큼 걸려요. 불균형을 숫자로 재 봐요.</p>`,
       c:S=>{
         const avg=(60+S.slowB)/4, w=1-avg/S.slowB;
         return ctl(range("가장 늦은 일꾼 시간","slowB",S.slowB,20,100,10,S.slowB+"초","20초","100초"))+`<p>평균 <b>${num1(avg)}초</b> ÷ 최대 <b>${S.slowB}초</b> = 일한 비율 ${pct(avg/S.slowB)}. <b>낭비 비율은 ${pct(w)}</b>예요.</p>`;
       },
       r:`최대가 평균과 같으면 낭비는 0%, 한 명만 느리면 절반 넘게 놀게 돼요.`,
       scene:S=>{
         const loads=[20,20,20,S.slowB], avg=(60+S.slowB)/4;
         const B=loads.map((v,i)=>part("parallel4Lane","wl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:104,val:v,m:i===3&&S.slowB>20?"bad":"green",idle:S.slowB,mark:avg}));
         const p=part("bar","wb",-180,0,{w:70,d:64,h:Math.max(8,(1-avg/S.slowB)*180),m:"bad",grow:1});
         return {B:[p,...B],L:[above(p,`낭비 ${pct(1-avg/S.slowB)}`,{tone:"bad"}),under(p,"노는 비율"),above(B[0],`평균 ${num1(avg)}초 · 최대 ${S.slowB}초`,{tone:"sun"})],V:[[-180,0,190]]};
       }},
      {n:"몰린 지도",k:"직접 해보기",h:"도시 지도처럼 한곳에 일이 몰려요",legend:EX,
       b:`<p>서울 구역에 건물 <b>70개</b>, 다른 세 구역에 <b>10개씩</b>이에요. 일꾼 4명을 어떻게 배치할까요?</p>`,
       c:S=>{ const o=MAP_PLANS[S.mp]; return ctl(picks("배치 방법","mp",MAP_PLANS.map(x=>x.n),S.mp))+`<p>${o.desc}</p>`; },
       r:`지도·그래프 계산에서는 데이터가 한곳에 몰리는 일이 흔해요.`,
       scene:S=>{
         const o=MAP_PLANS[S.mp], mx=Math.max(...o.loads);
         const ts=[70,10,10,10].map((v,i)=>part("tower","tw"+i,-200,(i-1.5)*95,{w:54,d:50,h:26+v*1.1,m:i===0?"sun":"steel"}));
         const B=o.loads.map((v,i)=>part("parallel4Lane","ml"+i,70,(i-1.5)*92,{w:250,d:38,h:22,cap:74,val:v,m:v===mx?"bad":"acc",idle:mx,mark:25}));
         return {B:[...ts,...B],L:[above(ts[0],"서울 70",{tone:"sun"}),...B.map((b,i)=>({id:"mv"+i,x:b.x+b.w+46,y:b.y+19,z:12,dy:0,text:o.loads[i]+"초",tone:o.loads[i]===mx?"bad":"mute"}))],V:[[-200,-180,120]]};
       }},
      {n:"잘게 쪼개기",k:"직접 해보기",h:"큰 일을 잘게 쪼개면 평평해져요",
       b:`<p>160초짜리 치우친 일을 더 많은 조각으로 쪼개 빈 일꾼부터 채워 봐요.</p>`,
       c:S=>{
         const m=PIECE_NS[S.pc], p=piecePack(m);
         return ctl(range("나눈 조각 수","pc",S.pc,0,3,1,m+"조각","4조각","32조각"))+`<p>전체 <b>${num1(p.mx)}초</b>, 낭비 <b>${pct(p.waste)}</b>예요. ${m===4?"큰 조각 하나가 그대로 병목이 돼요.":m===32?"40초에 아주 가까워졌어요.":"조각이 작을수록 빈틈이 잘 메워져요."}</p>`;
       },
       r:`일꾼 수의 4~16배로 쪼개면 비용은 작고 균형은 크게 좋아져요.`,
       scene:S=>{
         const p=piecePack(PIECE_NS[S.pc]), cols=["acc","sun","green","violet"];
         const B=p.lanes.map((arr,i)=>part("parallel4Lane","pl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:95,segs:arr.map((v,j)=>({v,m:cols[(i+j)%4]})),idle:p.mx,mark:40}));
         const cs=seq(4,i=>part("chip","pc"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:"sun",text:"W"+(i+1),fs:14}));
         return {B:[...cs,...B],L:[above(B[0],`${PIECE_NS[S.pc]}조각 · 최대 ${num1(p.mx)}초 (낭비 ${pct(p.waste)})`,{tone:p.waste<.1?"ok":"sun"})]};
       }},
      {n:"속도가 다른 일꾼",k:"직접 해보기",h:"일꾼 속도가 달라도 불균형이 생겨요",legend:EX,
       b:`<p>4번 코어가 열이 올라 느려졌어요. 똑같이 나눌 때와 속도에 맞출 때를 비교해요.</p>`,
       c:S=>{
         const sp=SPEEDS[S.spd], ts=hetTimes(sp,S.adj), mx=Math.max(...ts);
         return ctl(range("4번 코어 속도","spd",S.spd,0,4,1,Math.round(sp*100)+"%","100%","40%")+picks("배분","adj",["똑같이 나누기","속도에 맞추기"],S.adj))+`<p>${S.adj?`빠른 코어가 더 맡아 모두 <b>${num1(mx)}초</b>에 끝나요.`:sp===1?"네 코어 모두 20초에 끝나요.":`4번 코어만 <b>${num1(mx)}초</b> 걸려 나머지가 기다려요.`}</p>`;
       },
       r:`빅·리틀 코어처럼 속도가 다른 기계에선 동적 배분이 중요해요.`,
       scene:S=>{
         const sp=SPEEDS[S.spd], ts=hetTimes(sp,S.adj), mx=Math.max(...ts);
         const B=ts.map((v,i)=>part("parallel4Lane","hl"+i,40,(i-1.5)*92,{w:270,d:40,h:22,cap:54,val:v,m:i===3&&!S.adj&&sp<1?"bad":"acc",idle:mx,mark:mx}));
         const cs=seq(4,i=>part("chip","hc"+i,-165,(i-1.5)*92,{w:54,d:54,h:22,m:i===3&&sp<1?"bad":"green",text:i===3?Math.round(sp*100)+"%":"100%",fs:12}));
         return {B:[...cs,...B],L:[above(B[0],`끝나는 시간 ${num1(mx)}초`,{tone:S.adj||sp===1?"ok":"bad"}),under(cs[3],"4번 코어")]};
       }},
      {n:"효율과 암달",k:"직접 해보기",h:"불균형은 암달의 법칙처럼 한계를 만들어요",
       b:`<p>한 명에 <b>쏠린 덩어리</b>가 크면 일꾼을 늘려도 그보다 빨라지지 못해요.</p>`,
       c:S=>{
         const n=N7[S.n7], r=imbEff(n,S.p7);
         return ctl(range("일꾼 수","n7",S.n7,0,3,1,n+"명","2명","16명")+range("한 명에 쏠린 비율","p7",S.p7,0,30,5,S.p7+"%","0%","30%"))+`<p>속도 향상 <b>${num1(r.sp)}배</b>, 효율 <b>${pct(r.eff)}</b>(= 1 − 낭비 비율). ${S.p7===0?"쏠림이 없어 일꾼 수만큼 빨라져요.":"일꾼이 늘수록 쏠린 한 명이 더 큰 한계가 돼요."}</p>`;
       },
       scene:S=>{
         const vals=N7.map(n=>imbEff(n,S.p7).sp);
         const B=chart(vals,{sp:150,w:72,d:64,unit:11,id:"ef",tone:i=>i===S.n7?"sun":"acc"});
         const L=B.map((b,i)=>i===S.n7?above(b,`${N7[i]}명 · ${num1(vals[i])}배`,{tone:"sun",dy:-42}):under(b,N7[i]+"명",{tone:"mute",dy:64}));
         return {B,L,V:[[0,0,195]]};
       }}
    ]
  };
  function vColor(v,mx){ return v===mx&&mx>40?"bad":"sun"; }
})();

const STEALWORK=(()=>{
  // 2단계 모의실험: 초기 불균형 덱 (A:1개, B:2개, C:3개, D:6개, 총 12개)
  const INIT_D=[[3],[3,2],[2,3,2],[3,3,2,3,2,3]];
  const initWs=()=>({
    deq:INIT_D.map(a=>[...a]),
    done:[[],[],[],[]],
    cur:[0,0,0,0],
    t:0, steals:0, lastSteal:null, over:0
  });
  const noStealMax=Math.max(...INIT_D.map(a=>a.reduce((x,y)=>x+y,0)));
  const tickWs=st=>{
    if(st.over) return false;
    st.lastSteal=null;
    // 빈 일꾼: 자기 덱 앞 -> 없으면 가장 많이 남은 덱 뒤에서 훔치기
    for(let i=0;i<4;i++){
      if(st.cur[i]<=0){
        if(st.deq[i].length){
          const v=st.deq[i].shift(); st.cur[i]=v; st.done[i].push({v,m:"acc"});
        }else{
          let best=-1, mx=0;
          for(let j=0;j<4;j++) if(st.deq[j].length>mx){ mx=st.deq[j].length; best=j; }
          if(best>=0){
            const v=st.deq[best].pop(); st.cur[i]=v; st.done[i].push({v,m:"sun"});
            st.steals++; st.lastSteal=[best,i];
          }
        }
      }
    }
    if(st.cur.every(x=>x<=0)&&st.deq.every(a=>!a.length)){ st.over=1; return false; }
    st.t++;
    for(let i=0;i<4;i++) if(st.cur[i]>0) st.cur[i]--;
    if(st.cur.every(x=>x<=0)&&st.deq.every(a=>!a.length)){ st.over=1; return false; }
    return true;
  };
  // 3단계: 앞과 뒤 덱 조작
  const INIT_DQ=[{t:"소1",m:"acc"},{t:"소2",m:"acc"},{t:"중3",m:"green"},{t:"중4",m:"green"},{t:"대5",m:"sun"},{t:"대6",m:"sun"}];
  // 5단계: 조각 개수별 일 훔치기 시뮬레이션 (총 240ms)
  const PER_W=[1,2,4,8,16];
  const grainSim=memo(per=>{
    const W=4, totalN=W*per, r=rng(71);
    const raw=seq(totalN,i=>Math.pow(r(),2)+(i>=totalN*.6?1.4:0.2)), s=raw.reduce((a,b)=>a+b,0);
    const jobs=raw.map(v=>v/s*240);
    const deq=seq(W,w=>jobs.slice(w*per,(w+1)*per));
    const end=Array(W).fill(0), sched=0.5, stealCost=1.2;
    let steals=0;
    while(deq.some(a=>a.length)){
      let w=0; for(let i=1;i<W;i++) if(end[i]<end[w]) w=i;
      if(deq[w].length){
        end[w]+=deq[w].shift()+sched;
      }else{
        let best=-1, mx=0;
        for(let j=0;j<W;j++) if(deq[j].length>mx){ mx=deq[j].length; best=j; }
        if(best<0) break;
        end[w]+=deq[best].pop()+stealCost+sched; steals++;
      }
    }
    return {t:Math.max(...end),steals};
  });
  // 6단계: 정적 나누기 vs 일 훔치기 비교 (4일꾼, 24일감)
  const VS_CASES=[
    {n:"고른 일",sp:[1,1,1,1],jobs:seq(24,()=>6)},
    {n:"한쪽에 몰림",sp:[1,1,1,1],jobs:[...seq(6,()=>2),...seq(6,()=>2),...seq(6,()=>4),...seq(6,()=>16)]},
    {n:"들쭉날쭉 무작위",sp:[1,1,1,1],jobs:(()=>{ const r=rng(83); return seq(24,()=>1+Math.floor(r()*12)); })()},
    {n:"한 일꾼이 느림",sp:[1,1,1,0.45],jobs:seq(24,()=>6)}
  ];
  const cmpStaticSteal=memo(ci=>{
    const {sp,jobs}=VS_CASES[ci], W=4;
    const stEnd=seq(W,w=>jobs.slice(w*6,(w+1)*6).reduce((a,b)=>a+b,0)/sp[w]);
    const deq=seq(W,w=>jobs.slice(w*6,(w+1)*6));
    const wsEnd=Array(W).fill(0); let steals=0;
    while(deq.some(a=>a.length)){
      let w=0; for(let i=1;i<W;i++) if(wsEnd[i]<wsEnd[w]) w=i;
      if(deq[w].length) wsEnd[w]+=deq[w].shift()/sp[w]+0.2;
      else{
        let best=-1, mx=0;
        for(let j=0;j<W;j++) if(deq[j].length>mx){ mx=deq[j].length; best=j; }
        if(best<0) break;
        wsEnd[w]+=deq[best].pop()/sp[w]+1.0; steals++;
      }
    }
    return {stEnd,wsEnd,stMax:Math.max(...stEnd),wsMax:Math.max(...wsEnd),steals};
  });
  // 7단계: N명 무작위 피해자 선택 시뮬레이션 (일감 64개 모두 0번에게 몰려 시작)
  const N_RAND=[2,4,8,16];
  const randSteal=memo(n=>{
    const r=rng(97), jobs=seq(64,()=>3+Math.floor(r()*5)), tot=jobs.reduce((a,b)=>a+b,0);
    const deq=seq(n,i=>i===0?[...jobs]:[]);
    const end=Array(n).fill(0); let steals=0, fails=0;
    while(deq.some(a=>a.length)){
      let w=0; for(let i=1;i<n;i++) if(end[i]<end[w]) w=i;
      if(deq[w].length){
        end[w]+=deq[w].shift();
      }else{
        const v=Math.floor(r()*n);
        if(v!==w&&deq[v].length){
          const take=Math.max(1,Math.floor(deq[v].length/2));
          const stolen=deq[v].splice(deq[v].length-take,take);
          deq[w].push(...stolen); steals++; end[w]+=1.2;
        }else{
          fails++; end[w]+=0.4;
          if(fails>4000) break;
        }
      }
    }
    const mx=Math.max(...end);
    return {mx,ideal:tot/n,eff:(tot/n)/mx,steals};
  });
  return {
    id:"work-stealing",title:"일 훔치기",sub:"놀게 된 일꾼이 바쁜 일꾼의 일감 줄에서 일을 가져와 저절로 균형을 맞춰요.",legend:SIM,
    key:"일 훔치기 work stealing 덱 deque 앞 뒤 정적 나누기 동적 균형",
    init:()=>({step:0,ws:initWs(),dq:[...INIT_DQ],lastAct:"없음",cost:2,tlen:10,gr:2,vs:1,rn:1}),
    enter:S=>{ if(S.step===1) S.ws=initWs(); if(S.step===2){ S.dq=[...INIT_DQ]; S.lastAct="없음"; } },
    acts:{
      wsRun:S=>tickWs(S.ws),
      wsStep:S=>{ tickWs(S.ws); },
      wsReset:S=>{ S.ws=initWs(); },
      popFront:S=>{ if(S.dq.length){ const x=S.dq.shift(); S.lastAct=`주인이 앞에서 ‘${x.t}’ 꺼냄`; } },
      stealBack:S=>{ if(S.dq.length){ const x=S.dq.pop(); S.lastAct=`도둑이 뒤에서 ‘${x.t}’ 훔침`; } },
      dqReset:S=>{ S.dq=[...INIT_DQ]; S.lastAct="다시 6개 채웠어요"; }
    },
    goals:[["각자 작업 줄과 일 훔치기",0],["일 훔치기 모의실험",1],["앞에서는 주인, 뒤에서는 도둑",2],["훔치는 비용과 조각 크기",3],["정적 나누기와 시간 대결",5],["중앙 관리자 없이 균형 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["작업 줄","일꾼마다 1개",0],["중앙 락","필요 없어요",1]];
      if(s===1) return [["지난 시간",S.ws.t+"초",1],["훔친 횟수",S.ws.steals+"번",0],["안 훔치면",noStealMax+"초",0]];
      if(s===2) return [["남은 일감",S.dq.length+"개",0],["방금 일",S.lastAct,1]];
      if(s===3){ const noS=6*S.tlen, wiS=3*S.tlen+3*S.cost; return [["안 훔침",noS+"ms",0],["훔침",wiS+"ms",1],["아낀 시간",(noS-wiS)+"ms",wiS<noS?1:0]]; }
      if(s===4){ const g=grainSim(PER_W[S.gr]); return [["일꾼당 조각",PER_W[S.gr]+"개",0],["총 시간",num1(g.t)+"ms",1],["훔친 횟수",g.steals+"번",0]]; }
      if(s===5){ const c=cmpStaticSteal(S.vs); return [["정적 나누기",num1(c.stMax)+"ms",0],["일 훔치기",num1(c.wsMax)+"ms",1]]; }
      const r=randSteal(N_RAND[S.rn]);
      return [["일꾼 수",N_RAND[S.rn]+"명",0],["효율",pct(r.eff),1],["훔친 횟수",r.steals+"번",0]];
    },
    steps:[
      {n:"각자 줄",k:"개념",h:"일꾼마다 자기 작업 줄을 가져요",legend:EX,
       b:`<p>앞 레슨처럼 공용 줄 하나를 쓰면 락 앞에서 막혀요. 그래서 일꾼마다 <b>자기만의 작업 줄</b>을 둬요.</p><p>평소엔 각자 자기 줄에서 락 없이 꺼내다가, 자기 줄이 비면 바쁜 일꾼의 줄에서 일을 가져와요. 이걸 <b>일 훔치기(Work Stealing)</b>라고 해요.</p>`,
       r:`자바의 ForkJoinPool, 러스트의 Rayon, Go 런타임처럼 많은 병렬 실행기가 일 훔치기를 기본으로 써요.`,
       scene:()=>{
         const d0=part("parallel4Deque","qd0",40,-135,{w:170,d:46,h:30,cap:5,items:[]});
         const d1=part("parallel4Deque","qd1",40,-45,{w:170,d:46,h:30,cap:5,items:[{t:"1",m:"acc"}]});
         const d2=part("parallel4Deque","qd2",40,45,{w:170,d:46,h:30,cap:5,items:[{t:"2",m:"acc"},{t:"3",m:"acc"}]});
         const d3=part("parallel4Deque","qd3",40,135,{w:170,d:46,h:30,cap:5,items:[{t:"4",m:"sun"},{t:"5",m:"sun"},{t:"6",m:"sun"},{t:"7",m:"sun"},{t:"8",m:"sun"}],backHit:1});
         const cs=seq(4,i=>part("chip","cw"+i,-135,(i-1.5)*90,{w:52,d:52,h:22,m:i===0?"off":i===3?"sun":"acc",text:"W"+(i+1),fs:14}));
         return {B:[...cs,d0,d1,d2,d3],L:[above(d0,"비었어요 → 훔치러!",{tone:"sun"}),under(d3,"일이 잔뜩 쌓였어요")],W:[{p:[[135,135,16],[205,135,16],[205,-135,16],[135,-135,16]],tone:"road",arrow:1,flow:go2(1.6,"sun",2)}]};
       }},
      {n:"훔치기 실험",k:"직접 해보기",h:"놀고 있는 일꾼이 일을 훔쳐 와요",
       b:`<p>일감이 [1, 2, 3, 6]개로 치우쳐 있어요. 안 훔치면 <b>${noStealMax}초</b>예요. 모의실험을 돌려 보세요.</p>`,
       c:S=>ctl(playBtn("wsRun","모의실험 돌리기",300)+act("wsReset","처음부터",1))+`<p>${S.ws.t===0?"파란 막대는 자기 일, 노란 막대는 훔쳐 온 일이에요.":S.ws.over?`<b>${S.ws.t}초</b>에 완료! ${S.ws.steals}번 훔쳐 <b>${noStealMax-S.ws.t}초</b> 아꼈어요.`:S.ws.lastSteal?`W${S.ws.lastSteal[1]+1}이 W${S.ws.lastSteal[0]+1}의 뒤에서 일을 훔쳤어요!`:`${S.ws.t}초 진행 중, 일이 고르게 퍼지고 있어요.`}</p>`,
       scene:S=>{
         const B=[], L=[], W=[];
         for(let i=0;i<4;i++){
           const y=(i-1.5)*95;
           const d=part("parallel4Deque","wd"+i,-145,y,{w:135,d:42,h:28,cap:6,items:S.ws.deq[i].map(v=>({t:String(v),m:i===3?"sun":"card"})),backHit:S.ws.lastSteal?.[0]===i});
           const ln=part("parallel4Lane","wl"+i,120,y,{w:230,d:36,h:22,cap:noStealMax,segs:S.ws.done[i],idle:S.ws.t,mark:S.ws.t||1});
           B.push(d,ln);
           L.push({id:"ws"+i,x:ln.x+ln.w+42,y:y,z:12,dy:0,text:`W${i+1}`,tone:S.ws.lastSteal?.[1]===i?"sun":"mute"});
         }
         if(S.ws.lastSteal){
           const [f,t]=S.ws.lastSteal;
           W.push({p:[[-70,(f-1.5)*95,16],[-30,(f-1.5)*95,16],[-30,(t-1.5)*95,16],[0,(t-1.5)*95,16]],tone:"sun",arrow:1});
         }
         return {B,L,W,V:[[-220,-180,0],[270,180,0]]};
       }},
      {n:"앞과 뒤",k:"직접 해보기",h:"앞에서는 주인이, 뒤에서는 도둑이",legend:EX,
       b:`<p>양쪽 열린 줄(<b>덱</b>)에서 주인은 <b>앞쪽</b> 작은 일을, 도둑은 <b>뒤쪽</b> 큰 일을 꺼내요.</p>`,
       c:S=>ctl(S.dq.length?act("popFront","주인: 앞에서 꺼내기")+act("stealBack","도둑: 뒤에서 훔치기",1):act("dqReset","줄 다시 채우기"))+`<p>${S.dq.length?`방금: <b>${S.lastAct}</b>. 반대쪽 끝을 써서 충돌이 적어요.`:"줄이 모두 비었어요. 다시 채워 보세요."}</p>`,
       r:`주인은 캐시가 따뜻한 일을, 도둑은 큼직한 덩어리를 가져가 덜 자주 훔쳐요.`,
       scene:S=>{
         const dq=part("parallel4Deque","bigdq",0,0,{w:230,d:68,h:46,cap:6,items:S.dq,frontHit:S.lastAct.startsWith("주인"),backHit:S.lastAct.startsWith("도둑")});
         const own=part("chip","own",-235,0,{w:74,d:74,h:28,m:"acc",text:"주인",fs:16});
         const thf=part("chip","thf",235,0,{w:74,d:74,h:28,m:"sun",text:"도둑",fs:16});
         return {B:[own,dq,thf],L:[under(own,"앞: 작은 일",{dy:58}),under(thf,"뒤: 큰 일",{dy:58}),above(dq,`남은 일 ${S.dq.length}개`,{tone:"sun",dy:-40})],W:[{...link(dq,own),arrow:1,flow:S.lastAct.startsWith("주인")?go2(1,"acc",1):null},{...link(dq,thf),arrow:1,flow:S.lastAct.startsWith("도둑")?go2(1,"sun",1):null}]};
       }},
      {n:"비용과 이득",k:"직접 해보기",h:"훔치는 비용보다 이득이 커야 해요",legend:EX,
       b:`<p>일 6개가 몰렸을 때 3개를 훔쳐 와요. 일 길이와 <b>훔치는 비용</b>을 바꿔 보세요.</p>`,
       c:S=>{
         const noS=6*S.tlen, wiS=3*S.tlen+3*S.cost, diff=noS-wiS;
         return ctl(range("일 하나 길이","tlen",S.tlen,2,20,2,S.tlen+"ms","2ms","20ms")+range("훔치는 비용","cost",S.cost,0,12,1,S.cost+"ms","0ms","12ms"))+`<p>안 훔침 <b>${noS}ms</b> vs 훔침 <b>${wiS}ms</b>. ${diff>0?`<b>${diff}ms</b> 아꼈어요.`:diff===0?"비용과 이득이 같아요.":"<b>"+(-diff)+"ms 손해</b>예요. 너무 작은 일은 묶어 둬요."}</p>`;
       },
       scene:S=>{
         const noS=6*S.tlen, wiS=3*S.tlen+3*S.cost, mx=Math.max(noS,wiS,20);
         const l1=part("parallel4Lane","c1",40,-60,{w:270,d:44,h:24,cap:mx,val:noS,m:"bad"});
         const l2=part("parallel4Lane","c2",40,60,{w:270,d:44,h:24,cap:mx,segs:[{v:3*S.tlen,m:"green"},{v:3*S.cost,m:"sun"}]});
         return {B:[l1,l2],L:[above(l1,`안 훔치기 ${noS}ms`,{tone:"bad"}),under(l2,`일 훔치기 ${wiS}ms (비용 ${3*S.cost}ms)`,{tone:wiS<=noS?"ok":"bad"})]};
       }},
      {n:"조각 크기",k:"직접 해보기",h:"너무 크면 못 훔치고, 너무 작으면 번거로워요",
       b:`<p>총 240ms짜리 치우친 일을 일꾼당 몇 조각으로 쪼갤까요? 조각 수가 바뀔 때 일 훔치기의 총 시간을 재 봤어요.</p>`,
       c:S=>{
         const per=PER_W[S.gr], g=grainSim(per), best=PER_W.reduce((b,x)=>grainSim(x).t<grainSim(b).t?x:b,1);
         return ctl(range("일꾼당 조각 수","gr",S.gr,0,4,1,per+"개 (총 "+per*4+"개)","1개","16개"))+`<p>총 <b>${num1(g.t)}ms</b>(훔침 ${g.steals}번)예요. ${per===1?"조각이 하나뿐이라 이미 시작한 일은 훔칠 수 없어요.":per===best?"균형과 관리 비용이 가장 잘 맞는 크기예요!":per>best?"너무 잘게 쪼개니 꺼내고 훔치는 잔비용이 쌓여요.":"조금 더 쪼개면 끝부분 균형이 더 좋아져요."}</p>`;
       },
       scene:S=>{
         const vals=PER_W.map(p=>grainSim(p).t), mx=Math.max(...vals), best=vals.indexOf(Math.min(...vals));
         const B=chart(vals,{sp:105,w:66,d:62,unit:165/mx,id:"gr",tone:i=>i===S.gr?"sun":i===best?"green":"acc"});
         return {B,L:B.map((b,i)=>i===S.gr?above(b,`${PER_W[i]}조각 · ${num1(vals[i])}ms`,{tone:"sun"}):under(b,PER_W[i]+"조각",{tone:i===best?"ok":"mute"})),V:[[0,0,195]]};
       }},
      {n:"정적 vs 훔치기",k:"직접 해보기",h:"정적 나누기와 일 훔치기를 겨뤄 봐요",
       b:`<p>네 가지 상황에서 정적 나누기와 일 훔치기의 끝나는 시간을 직접 비교해요. 언제 누가 이길까요?</p>`,
       c:S=>{
         const c=cmpStaticSteal(S.vs);
         return ctl(picks("작업 상황","vs",VS_CASES.map(x=>x.n),S.vs))+`<p>정적 <b>${num1(c.stMax)}ms</b> vs 일 훔치기 <b>${num1(c.wsMax)}ms</b>(${c.steals}번 훔침). ${c.wsMax<c.stMax?`불균형이 있어서 일 훔치기가 <b>${num1(c.stMax-c.wsMax)}ms</b> 빨라요.`:`일이 완전히 고르면 훔칠 필요가 없어 정적 나누기가 살짝 빨라요.`}</p>`;
       },
       scene:S=>{
         const c=cmpStaticSteal(S.vs), cap=Math.max(c.stMax,c.wsMax)+4;
         const B=[
           ...c.stEnd.map((v,i)=>part("parallel4Lane","st"+i,-135,(i-1.5)*90,{w:200,d:36,h:20,cap,val:v,m:v===c.stMax?"bad":"steel",idle:c.stMax,mark:c.stMax})),
           ...c.wsEnd.map((v,i)=>part("parallel4Lane","wt"+i,145,(i-1.5)*90,{w:200,d:36,h:20,cap,val:v,m:"green",idle:c.wsMax,mark:c.wsMax}))
         ];
         return {B,L:[above(B[0],`정적 ${num1(c.stMax)}ms`,{tone:c.stMax>c.wsMax?"bad":"ok"}),above(B[4],`훔치기 ${num1(c.wsMax)}ms`,{tone:c.wsMax<=c.stMax?"ok":"sun"})]};
       }},
      {n:"거의 균형",k:"직접 해보기",h:"아무나 골라 훔쳐도 균형이 맞아요",
       b:`<p>일감 64개가 모두 <b>1번 일꾼</b>에 몰린 시작이에요. 빈 일꾼이 무작위로 절반씩 훔쳐 와요.</p>`,
       c:S=>{
         const n=N_RAND[S.rn], r=randSteal(n);
         return ctl(range("일꾼 수","rn",S.rn,0,3,1,n+"명","2명","16명"))+`<p>관리자 없이도 효율 <b>${pct(r.eff)}</b>(훔침 ${r.steals}번). 이상 ${num1(r.ideal)}ms에 가까운 <b>${num1(r.mx)}ms</b>예요.</p>`;
       },
       r:`훔치는 동안 다른 일꾼들은 쉬지 않고 일해 일꾼이 많아져도 잘 버텨요.`,
       scene:S=>{
         const vals=N_RAND.map(n=>randSteal(n).eff*100);
         const B=chart(vals,{sp:145,w:72,d:64,unit:1.65,id:"rn",tone:i=>i===S.rn?"sun":"green"});
         const L=B.map((b,i)=>i%2?under(b,`${N_RAND[i]}명 · ${Math.round(vals[i])}%`,{tone:i===S.rn?"sun":"mute"}):above(b,`${N_RAND[i]}명 · ${Math.round(vals[i])}%`,{tone:i===S.rn?"sun":"mute"}));
         return {B,L,V:[[0,0,195]]};
       }}
    ]
  };
})();

const PIPESTAGE=(()=>{
  // 2단계: 3단계 파이프라인, 물건 6개 (1박자당 1단계)
  const initPp=()=>({t:0,st:[0,0,0],next:1,done:0});
  const tickPp=pp=>{
    if(pp.done>=6) return false;
    pp.t++;
    if(pp.st[2]) pp.done++;
    pp.st[2]=pp.st[1];
    pp.st[1]=pp.st[0];
    pp.st[0]=pp.next<=6?pp.next++:0;
    return pp.done<6;
  };
  // 4단계: 두 단계(평균 5ms, 변동 있음) 사이 버퍼 크기별 모의실험 (200개)
  const BUFS=[0,1,2,4,8];
  const bufSim=memo(cap=>{
    const r=rng(31), N=200;
    const d1=seq(N,()=>2+Math.floor(r()*7)); // 평균 5
    const d2=seq(N,()=>2+Math.floor(r()*7)); // 평균 5
    const fin1=Array(N).fill(0), fin2=Array(N).fill(0);
    let blk=0, stv=0;
    for(let i=0;i<N;i++){
      const s1=i===0?0:fin1[i-1];
      let e1=s1+d1[i];
      // 버퍼가 꽉 차면 (i - cap - 1)번째가 2단계를 끝낼 때까지 1단계가 기다려요
      if(i>cap){
        const freeAt=fin2[i-cap-1];
        if(freeAt>e1){ blk+=freeAt-e1; e1=freeAt; }
      }
      fin1[i]=e1;
      const s2=Math.max(e1,i===0?0:fin2[i-1]);
      if(i>0&&e1>fin2[i-1]) stv+=e1-fin2[i-1];
      fin2[i]=s2+d2[i];
    }
    const tot=fin2[N-1];
    return {tot,rate:N/tot*1000,blkPct:blk/tot,stvPct:stv/tot};
  });
  // 5단계: 24초 일을 k단계로 나누기 (단계 넘어갈 때마다 0.5초)
  const KS=[1,2,4,8];
  const pipeMetric=k=>{ const st=24/k+(k>1?0.5:0); return {lat:24+(k-1)*0.5,thr:60/st,st}; };
  // 6단계: 기본 소요 [6, 18, 6]초, 일꾼 5명 배치
  const ALLOCS=[
    {n:"1 · 1 · 3명",w:[1,1,3],why:"가운데(18초)가 그대로 막혀서 18초마다 하나씩 나와요."},
    {n:"2 · 2 · 1명",w:[2,2,1],why:"가운데가 9초로 줄었어요. 아직 1단계(3초)가 많이 놀아요."},
    {n:"1 · 2 · 2명",w:[1,2,2],why:"가운데가 9초라 여전히 전체 속도를 잡아먹어요."},
    {n:"1 · 3 · 1명",w:[1,3,1],why:"세 단계가 <b>6 · 6 · 6초</b>로 딱 맞아요! 분당 10개로 가장 빨라요."}
  ];
  const allocTimes=w=>[6/w[0],18/w[1],6/w[2]];
  return {
    id:"pipeline-parallel",title:"공장 줄처럼 나누기",sub:"일을 단계별로 쪼개 이어 두면, 조립 줄처럼 동시에 여러 물건이 완성돼요.",legend:SIM,
    key:"파이프라인 pipeline 처리량 지연 시간 병목 버퍼 작업대 GPU",
    init:()=>({step:0,pp:initPp(),s1:4,s2:8,s3:5,bf:0,pk:2,al:0}),
    enter:S=>{ if(S.step===1) S.pp=initPp(); },
    acts:{
      ppRun:S=>tickPp(S.pp),
      ppStep:S=>{ tickPp(S.pp); },
      ppReset:S=>{ S.pp=initPp(); }
    },
    goals:[["조립 줄처럼 단계 나누기",0],["동시에 물건이 흐르는 모습",1],["가장 느린 단계가 속도 결정",2],["단계 사이 버퍼의 역할",3],["처리량과 지연의 차이",4],["느린 단계에 일꾼 더 붙이기",5],["다음 길: 수천 일꾼 GPU",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["작업 단계","3단계",0],["동시 처리","최대 3개",1]];
      if(s===1) return [["박자",S.pp.t+"박자",0],["완성품",S.pp.done+" / 6개",1],["줄 없이 하면","18박자",0]];
      if(s===2){ const mx=Math.max(S.s1,S.s2,S.s3); return [["가장 느린 단계",mx+"초",1],["1분 처리량",num1(60/mx)+"개",1],["1개 지연",(S.s1+S.s2+S.s3)+"초",0]]; }
      if(s===3){ const b=bufSim(BUFS[S.bf]); return [["버퍼 칸",BUFS[S.bf]+"칸",0],["기다림 비율",pct(b.stvPct),1],["초당 완성",num1(b.rate)+"개",1]]; }
      if(s===4){ const m=pipeMetric(KS[S.pk]); return [["1개 지연",num1(m.lat)+"초",0],["분당 처리량",num1(m.thr)+"개",1]]; }
      if(s===5){ const ts=allocTimes(ALLOCS[S.al].w), mx=Math.max(...ts); return [["단계 시간",ts.map(num1).join("·")+"초",0],["분당 완성",num1(60/mx)+"개",1]]; }
      return [["CPU","복잡한 일 소수",0],["GPU","같은 일 수천 개",1]];
    },
    steps:[
      {n:"조립 줄",k:"개념",h:"단계마다 일꾼을 세워 이어서 해요",legend:EX,
       b:`<p>샌드위치를 만들 때 한 사람이 자르기·굽기·포장을 다 하는 대신, 세 사람이 한 단계씩 맡으면 동시에 세 개가 움직여요. 이걸 <b>파이프라인</b>이라고 해요.</p><p>자료 쪼개기(맵)가 같은 일을 옆으로 나누는 거라면, 파이프라인은 <b>순서대로 이어진 일</b>을 단계로 나눠요.</p>`,
       r:`CPU 명령어 실행, 동영상 인코딩, 네트워크 패킷 처리가 모두 파이프라인으로 빨라져요.`,
       scene:()=>{
         const names=["1. 자르기","2. 굽기","3. 포장"], icons=["gear","bolt","check"], ms=["acc","sun","green"];
         const st=seq(3,i=>part("parallel4Station","ps"+i,-210+i*210,0,{m:ms[i],icon:icons[i],badge:(i+1)+"단계",item:"#"+(3-i)}));
         return {B:st,L:st.map((b,i)=>under(b,names[i])),W:[{...link(st[0],st[1]),arrow:1,flow:go2(1.4,"sun",1)},{...link(st[1],st[2]),arrow:1,flow:go2(1.4,"green",1)}]};
       }},
      {n:"흐름 보기",k:"직접 해보기",h:"물건 6개가 동시에 줄을 따라가요",
       b:`<p>세 단계가 각각 1박자씩이에요. 혼자 6개를 만들면 <b>18박자</b>예요. 파이프라인을 돌려 보세요.</p>`,
       c:S=>ctl(playBtn("ppRun","공장 줄 돌리기",420)+act("ppReset","처음부터",1))+`<p>${S.pp.t===0?"눌러서 #1부터 #6까지 세 작업대를 지나는 모습을 보세요.":S.pp.done>=6?`단 <b>${S.pp.t}박자</b> 만에 6개 완성! (3 + 6 − 1 = 8박자)`:`${S.pp.t}박자째! 작업대 3곳에서 물건이 동시에 한 칸씩 나가요.`}</p>`,
       scene:S=>{
         const pp=S.pp, st=seq(3,i=>part("parallel4Station","ps"+i,-210+i*185,0,{m:["acc","sun","green"][i],st:pp.st[i]?"ok":"off",icon:["gear","bolt","check"][i],badge:(i+1)+"단계",item:pp.st[i]?"#"+pp.st[i]:""}));
         const fin=seq(pp.done,i=>part("pack","fn"+i,280,-80+(i%3)*52,{z:Math.floor(i/3)*24,w:34,d:32,h:22,m:"green",text:"#"+(i+1),fs:12}));
         return {B:[...st,...fin],L:[...st.map((b,i)=>above(b,pp.st[i]?`#${pp.st[i]} 작업 중`:"비어 있음",{tone:pp.st[i]?"sun":"mute"})),{id:"dn",x:280,y:95,z:0,dy:20,text:`완성 ${pp.done}/6`,tone:pp.done===6?"ok":"mute"}],W:[{...link(st[0],st[1]),arrow:1},{...link(st[1],st[2]),arrow:1}],V:[[300,-110,60],[300,110,0]]};
       }},
      {n:"병목 단계",k:"직접 해보기",h:"가장 느린 단계가 속도를 정해요",legend:EX,
       b:`<p>3단계는 5초로 고정이에요. 1·2단계 시간을 바꿔 보며 <b>가장 느린 단계</b>가 처리량을 정하는 모습을 봐요.</p>`,
       c:S=>{
         const ts=[S.s1,S.s2,S.s3], mx=Math.max(...ts), bi=ts.indexOf(mx);
         return ctl(range("1단계 시간","s1",S.s1,2,10,1,S.s1+"초","2초","10초")+range("2단계 시간","s2",S.s2,2,10,1,S.s2+"초","2초","10초"))+`<p><b>${bi+1}단계(${mx}초)</b>가 병목이라 ${mx}초마다 1개(분당 <b>${num1(60/mx)}개</b>)예요. 다른 단계를 줄여도 처리량은 그대로예요.</p>`;
       },
       scene:S=>{
         const ts=[S.s1,S.s2,S.s3], mx=Math.max(...ts);
         const st=ts.map((v,i)=>part("parallel4Station","bs"+i,-200+i*200,45,{m:v===mx?"bad":"acc",st:v===mx?"bad":"ok",badge:(i+1)+"단계"}));
         const br=ts.map((v,i)=>part("bar","bb"+i,-200+i*200,-95,{w:64,d:54,h:v*14,m:v===mx?"bad":"sun",grow:1}));
         return {B:[...br,...st],L:br.map((b,i)=>above(b,`${i+1}단계 ${ts[i]}초`,{tone:ts[i]===mx?"bad":"mute"})),W:[link(st[0],st[1],{arrow:1}),link(st[1],st[2],{arrow:1})],V:[[0,-95,165]]};
       }},
      {n:"중간 버퍼",k:"직접 해보기",h:"단계 사이 줄이 흔들림을 흡수해요",
       b:`<p>두 단계 모두 평균 5ms지만 시간이 흔들려요. 사이에 <b>버퍼(중간 줄)</b>를 두면 어떨까요?</p>`,
       c:S=>{
         const cap=BUFS[S.bf], b=bufSim(cap);
         return ctl(range("중간 버퍼 칸 수","bf",S.bf,0,4,1,cap+"칸","0칸(없음)","8칸"))+`<p>버퍼 ${cap===0?"없이는 서로 멈춰 초당 <b>"+num1(b.rate)+"개</b>뿐이에요.":`<b>${cap}칸</b>이면 기다림이 ${pct(b.stvPct)}로 줄어 초당 <b>${num1(b.rate)}개</b>예요.`}</p>`;
       },
       r:`버퍼가 너무 크면 대기 물건이 쌓여 지연과 메모리가 늘어요.`,
       scene:S=>{
         const cap=BUFS[S.bf], b=bufSim(cap), fill=Math.min(cap,Math.max(0,Math.round(cap*0.5)));
         const s1=part("parallel4Station","b1",-230,0,{m:"acc",st:b.blkPct>.12?"busy":"ok",badge:"1단계",icon:"gear"});
         const dq=part("parallel4Deque","bq",0,0,{w:150,d:54,h:34,cap:Math.max(1,Math.min(6,cap||1)),items:seq(Math.min(6,fill),i=>({t:String(i+1),m:"sun"}))});
         const s2=part("parallel4Station","b2",230,0,{m:"green",st:b.stvPct>.12?"bad":"ok",badge:"2단계",icon:"check"});
         return {B:[s1,dq,s2],L:[under(s1,`막힘 ${pct(b.blkPct)}`),above(dq,cap?`버퍼 ${cap}칸`:"버퍼 없음",{tone:cap?"sun":"bad"}),under(s2,`비어 기다림 ${pct(b.stvPct)}`,{tone:b.stvPct>.12?"bad":"ok"})],W:[{...link(s1,dq),arrow:1,flow:go2(1.4,"sun",1)},{...link(dq,s2),arrow:1,flow:go2(1.4,"green",1)}]};
       }},
      {n:"처리량과 지연",k:"직접 해보기",h:"처리량은 늘지만 한 개 지연은 안 줄어요",legend:EX,
       b:`<p>24초 일을 k단계로 쪼개요(넘길 때마다 0.5초). <b>지연</b>과 <b>분당 처리량</b>을 따로 봐요.</p>`,
       c:S=>{
         const k=KS[S.pk], m=pipeMetric(k);
         return ctl(range("파이프라인 단계 수","pk",S.pk,0,3,1,k+"단계","1단계","8단계"))+`<p>분당 <b>${num1(m.thr)}개</b>로 늘지만, 1개 지연은 <b>${num1(m.lat)}초</b>로 살짝 늘어요.</p>`;
       },
       r:`파이프라인은 ‘한 개를 더 빨리’가 아니라 ‘같은 시간에 더 많이’ 만드는 기술이에요.`,
       scene:S=>{
         const k=KS[S.pk], m=pipeMetric(k);
         const b1=part("bar","lat",-140,0,{w:84,d:68,h:m.lat*5.5,m:"sun",grow:1});
         const b2=part("bar","thr",140,0,{w:84,d:68,h:m.thr*10,m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,`1개 지연 ${num1(m.lat)}초`,{tone:"sun"}),above(b2,`분당 처리량 ${num1(m.thr)}개`,{tone:"ok"}),under(b1,"지연 시간"),under(b2,`${k}단계 처리량`)],V:[[0,0,195]]};
       }},
      {n:"일꾼 배치",k:"직접 해보기",h:"느린 단계에 일꾼을 더 붙여요",legend:EX,
       b:`<p>세 단계가 원래 <b>6초 · 18초 · 6초</b> 걸려요. 일꾼 5명을 세 단계에 나눠 배치해서 전체 속도를 최대한 끌어올려 보세요.</p>`,
       c:S=>{
         const o=ALLOCS[S.al], ts=allocTimes(o.w), mx=Math.max(...ts);
         return ctl(picks("일꾼 배치 (1·2·3단계)","al",ALLOCS.map(x=>x.n),S.al))+`<p>${o.why}</p>`;
       },
       scene:S=>{
         const o=ALLOCS[S.al], ts=allocTimes(o.w), mx=Math.max(...ts), B=[], L=[];
         ts.forEach((v,i)=>{
           const x=-200+i*200;
           const b=part("bar","ab"+i,x,-80,{w:68,d:54,h:v*9.5,m:v===mx&&mx>6?"bad":"green",grow:1});
           const p=part("pad","ap"+i,x,55,{w:126,d:86,h:8});
           B.push(b,p);
           seq(o.w[i],j=>B.push(part("person",`pp_${i}_${j}`,x+(j-(o.w[i]-1)/2)*34,55,{z:8,w:26,d:26,h:44,m:["acc","sun","green"][i]})));
           L.push(above(b,`${i+1}단계 ${num1(v)}초`,{tone:v===mx&&mx>6?"bad":"ok"}),under(p,`일꾼 ${o.w[i]}명`));
         });
         return {B,L,V:[[0,-80,195]]};
       }},
      {n:"다음 길: GPU",k:"개념",h:"수천 일꾼이 같은 일을 나누는 곳",legend:EX,
       b:`<p>지금까지 코어 몇 개로 일을 나누고, 캐시·락·맵·리듀스·일 훔치기·파이프라인으로 속도를 끌어올리는 원리를 배웠어요.</p><p>화면의 픽셀 수백만 개나 AI 행렬처럼 <b>똑같은 계산을 수천 개 동시에</b> 할 때는 <b>GPU</b>가 나서요. 다음 앱 <b>GPU</b>에서 이 병렬 감각을 수천 일꾼 세계로 넓혀 보세요.</p>`,
       r:`CPU는 복잡한 일을 빠르게 처리하는 소수의 베테랑, GPU는 단순한 같은 일을 한꺼번에 처리하는 수천 명의 일꾼이에요.`,
       scene:()=>{
         const cpuPad=part("pad","cp",-215,0,{w:170,d:170,h:10,text:"CPU"});
         const cpus=seq(4,i=>part("chip","cc"+i,-255+(i%2)*80,-40+Math.floor(i/2)*80,{z:10,w:64,d:64,h:26,m:"acc",text:"C"+(i+1),fs:15}));
         const gpuPad=part("pad","gp",175,0,{w:220,d:200,h:10,text:"GPU"});
         const gpus=seq(16,i=>part("chip","gc"+i,100+(i%4)*50,-75+Math.floor(i/4)*50,{z:10,w:36,d:36,h:18,m:"sun",icon:"bolt"}));
         return {B:[cpuPad,...cpus,gpuPad,...gpus],L:[above(cpuPad,"복잡한 일 · 소수 코어",{dy:-52}),above(gpuPad,"같은 일 · 수천 일꾼 (GPU 앱)",{tone:"sun",dy:-44})],W:[{...link(cpuPad,gpuPad),arrow:1,flow:go2(1.6,"sun",2)}]};
       }}
    ]
  };
})();
