"use strict";
/* ═════════ 3장 함께 쓰는 자료 지키기 ═════════ */

/* 새 부품 세 가지: 값을 적는 판, 자물쇠, 깃발 */
ART.parallel3Board=(w,d,h,o)=>{ const m=MAT[o.m||"white"], dark=["acc","bad","violet","navy","green"].includes(o.m);
  return cube(w*.14,d*.25,0,w*.1,d*.5,h*.22,MAT.steel)+cube(w*.76,d*.25,0,w*.1,d*.5,h*.22,MAT.steel)+cube(0,0,h*.2,w,d,h*.8,MAT.navy)+onF(w*.06,h*.26,w*.88,h*.68,d,m[0])+(o.text!==undefined?word(o.text,"F",w/2,d,h*.6,o.fs||30,dark?"#fff":"#1c2940"):""); };
SIZE.parallel3Board=[100,30,96];
ART.parallel3Lock=(w,d,h,o)=>{ const m=MAT[o.m||"sun"], t=h*.55, up=o.open?h*.2:0, y=d/2;
  const a=[[w*.24,y,t+up],[w*.24,y,h*.84+up],[w*.36,y,h+up*.9],[w*.64,y,h+up*.9],[w*.76,y,h*.84+up],[w*.76,y,t]];
  return line(a,"var(--outline)",10)+line(a,"#c3cfdd",6)+cube(0,0,0,w,d,t,m)+onF(w*.43,t*.22,w*.14,t*.42,d,"#24304a")+onF(w*.35,t*.48,w*.3,t*.24,d,"#24304a"); };
SIZE.parallel3Lock=[58,28,72];
ART.parallel3Flag=(w,d,h,o)=>{ const z=o.up?h*.62:h*.14, m=o.up?MAT[o.m||"green"]:MAT.off;
  return cube(w*.06,d*.2,0,w*.3,d*.6,7,MAT.steel)+line([[w*.2,d/2,6],[w*.2,d/2,h]],"var(--outline)",6)+line([[w*.2,d/2,6],[w*.2,d/2,h]],"#c3cfdd",3)+pg([[w*.23,d/2,z+h*.34],[w,d/2,z+h*.34],[w*.84,d/2,z+h*.17],[w,d/2,z],[w*.23,d/2,z]],m[1])+(o.text!==undefined?word(o.text,"F",w*.56,d/2,z+h*.17,o.fs||17,"#fff"):""); };
SIZE.parallel3Flag=[70,24,104];

/* ═════════ 경쟁 상태 ═════════ */
const RACEBUG=(()=>{
  // seq: "A","B"를 늘어놓은 순서. 일꾼마다 조각 셋(읽기, 더하기, 쓰기)
  const run=seq=>{ const s={mem:5,A:{pc:0,v:null},B:{pc:0,v:null}}; for(const k of seq){ const w=s[k]; if(w.pc===0) w.v=s.mem; else if(w.pc===1) w.v++; else if(w.pc===2) s.mem=w.v; w.pc++; } return s; };
  const ALL=[]; (function f(s,a,b){ if(!a&&!b) return ALL.push(s); if(a) f(s+"A",a-1,b); if(b) f(s+"B",a,b-1); })("",3,3);
  const TWO=ALL.filter(s=>run(s).mem===7).length, OP=["읽기","더하기","쓰기"];
  const spell=seq=>{ const n={A:0,B:0}; return [...seq].map(k=>k+" "+OP[n[k]++]); };
  const GAPS=[0,10,100,1000,10000];
  // 두 일꾼이 1,000번씩 올려요. 읽고 쓰기까지 1칸쯤, 그 사이 다른 일은 평균 gap칸
  const sim=memo((gap,seed)=>{ const r=rng(seed+11), w=[0,1].map(()=>({t:r()*(gap+1),v:-1,n:0})); let mem=0; for(;;){ const live=w.filter(x=>x.n<1000); if(!live.length) return mem; const x=live.length>1&&live[1].t<live[0].t?live[1]:live[0]; if(x.v<0){ x.v=mem; x.t+=.5+r(); } else { mem=x.v+1; x.v=-1; x.n++; x.t+=gap?expo(r,gap):.01; } } });
  const who=(k,x,o={})=>part("person",k,x,0,{w:46,d:46,h:80,m:k==="A"?"acc":"violet",...o}), board=(t,o={})=>part("parallel3Board","mem",0,0,{text:String(t),...o});
  const scene2=(s,extra={})=>{ const a=who("A",-240), b=who("B",240), m=board(s.mem,extra.board), B=[a,m,b], L=[above(a,"일꾼 A"),above(b,"일꾼 B"),above(m,"함께 쓰는 값",{tone:"mute"})];
    for(const [k,x] of [["A",-135],["B",135]]){ const w=s[k]; if(w.v!==null&&w.pc<3){ const h=part("pack","h"+k,x,0,{z:26,w:46,d:40,h:36,text:String(w.v),fs:19,m:"sun"}); B.push(h); L.push({id:"hl"+k,x,y:0,z:0,dy:30,text:k+"의 손",tone:"mute"}); } }
    const next=extra.last; const W=[{...link(a,m),flow:next==="A"?go2(1,"sun",1):null},{...link(b,m),flow:next==="B"?go2(1,"sun",1):null}]; return {B,L,W,V:[[-240,0,130],[240,0,130]]}; };
  const CODE=[["내 변수에 더하기","mine += price[i]",0,"mine은 일꾼마다 따로 가진 변수예요. 함께 쓰는 price는 읽기만 해요."],["합계에 더하기","total += price[i]",1,"total은 함께 써요. 읽고 더하고 쓰는 사이에 남이 끼어들 수 있어요."],["설정표 읽기","limit = config.max",0,"일하는 동안 config를 아무도 고치지 않으면 안전해요."],["없으면 만들기","if (!has(k)) create(k)",1,"둘 다 ‘없네’ 하고 확인한 뒤 둘 다 만들 수 있어요. 확인과 실행도 쪼개져요."]];
  const PAIR=[["둘 다 읽기","안전해요. 값이 바뀌지 않으니 순서가 어떻든 같은 값을 봐요.",0],["하나 읽고 하나 쓰기","위험해요. 읽는 쪽이 옛 값을 볼지 새 값을 볼지 그때그때 달라요.",1],["둘 다 쓰기","위험해요. 나중에 쓴 값만 남고, 누가 나중일지는 정해져 있지 않아요.",1]];
  return {id:"race-condition",title:"경쟁 상태 잡기",sub:"둘이 같은 값을 고치면, 한 사람의 일이 사라질 수 있어요.",legend:SIM,key:"race condition 인터리빙 count++ 데이터 경쟁",
    init:()=>({step:0,one:0,seq:"",k:0,gap:2,run:0,pair:0,code:0,ans:-1}), enter:S=>{ S.one=0; S.seq=""; S.ans=-1; }, changed:(S,k)=>{ if(k==="code") S.ans=-1; },
    acts:{one:S=>{ S.one=(S.one+1)%4; }, a:S=>{ if(run(S.seq).A.pc<3) S.seq+="A"; }, b:S=>{ if(run(S.seq).B.pc<3) S.seq+="B"; }, reset:S=>{ S.seq=""; }, again:S=>{ S.run++; }},
    goals:[["한 줄이 세 조각인 것",1],["순서를 골라 하나 잃기",2],["가능한 순서 모두 세기",3],["안 보인다고 안전하지 않음",4],["위험한 코드 고르기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["처음 값","5",0],["바라는 값","7",1]]; if(s===1) return [["함께 쓰는 값",String(run("A".repeat(S.one)).mem),1]]; if(s===2){ const r=run(S.seq); return [["함께 쓰는 값",String(r.mem),1],["끝낸 조각",S.seq.length+" / 6",0]]; } if(s===3) return [["가능한 순서",ALL.length+"가지",0],["7이 되는 순서",TWO+"가지",1]]; if(s===4) return [["바라는 값","2,000",0],["나온 값",num(sim(GAPS[S.gap],S.run)),1]]; if(s===5) return [["판정",PAIR[S.pair][2]?"위험":"안전",1]]; if(s===6) return [["내 판정",S.ans<0?"아직":S.ans===CODE[S.code][2]?"맞아요":"다시",1]]; return [["고치는 길","3가지",0]]; },
    steps:[
      {n:"두 일꾼",k:"개념",h:"둘이 한 번씩 올리면 7이죠?",
       b:`<p>칠판에 5가 적혀 있어요. 일꾼 A와 B가 <b>각자 1씩</b> 올려요. 코드는 둘 다 <b>count++</b> 한 줄이에요.</p><p>당연히 7이 될 것 같지만, 6이 될 때가 있어요.</p>`,
       r:`일꾼은 스레드예요. 여러 코어에서 정말 동시에 돌 수 있어요.`,
       scene:()=>scene2(run(""))},
      {n:"세 조각",k:"직접 해보기",h:"한 줄은 사실 세 번이에요",
       b:`<p>칠판의 수를 <b>읽어</b> 손에 쥐고, 손에서 <b>1을 더하고</b>, 칠판에 다시 <b>써요</b>. 한 조각씩 눌러 보세요.</p>`,
       c:S=>ctl(act("one",S.one===3?"처음부터":`다음 조각: ${OP[S.one]}`))+`<p>${["아직 칠판에는 5가 있어요.","A가 5를 읽어 손에 쥐었어요.","손의 값은 6이 됐지만 <b>칠판은 아직 5</b>예요.","6을 칠판에 썼어요. 이제야 다른 일꾼이 볼 수 있어요."][S.one]}</p>`,
       r:`CPU도 메모리에서 읽고, 레지스터에서 더하고, 다시 저장해요. 한 명령이어도 코어가 여럿이면 안에서 나뉠 수 있어요.`,
       scene:S=>{ const sc=scene2(run("A".repeat(S.one)),{last:S.one===1||S.one===3?"A":null}); return sc; }},
      {n:"순서 고르기",k:"직접 해보기",h:"누가 먼저 움직일지 골라요",
       b:`<p>실제로는 운영체제와 하드웨어가 정해요. 여기서는 여러분이 골라요. <b>6이 나오게</b> 만들어 보세요.</p>`,
       c:S=>{ const r=run(S.seq); return ctl(act("a",r.A.pc<3?`A: ${OP[r.A.pc]}`:"A는 끝")+act("b",r.B.pc<3?`B: ${OP[r.B.pc]}`:"B는 끝")+act("reset","처음부터",1))+`<p>${S.seq.length<6?(S.seq?spell(S.seq).join(" → "):"A나 B를 눌러 한 조각씩 움직여요."):r.mem===6?"<b>6이에요!</b> 둘 다 5를 읽어서 한 번 올린 일이 사라졌어요.":"7이에요. 이번에는 한쪽이 쓴 뒤에 다른 쪽이 읽었어요."}</p>`; },
       r:`이렇게 순서에 따라 결과가 달라지는 것을 <b>경쟁 상태</b>라고 해요.`,
       scene:S=>scene2(run(S.seq),{last:S.seq.at(-1),board:S.seq.length===6?{m:run(S.seq).mem===6?"bad":"green"}:{}})},
      {n:"모두 세기",k:"직접 해보기",h:"순서는 모두 몇 가지일까요?",
       b:`<p>A의 세 조각과 B의 세 조각을 섞는 방법을 컴퓨터가 모두 해 봤어요. 하나씩 넘겨 보세요.</p>`,
       c:S=>{ const q=ALL[S.k], r=run(q); return ctl(range("몇 번째 순서","k",S.k,0,ALL.length-1,1,(S.k+1)+"번째","A 먼저","B 먼저"))+`<p>${spell(q).join(" → ")}</p><p>결과는 <b>${r.mem}</b>. ${ALL.length}가지 중 7은 ${TWO}가지뿐이고, ${ALL.length-TWO}가지는 6이에요.</p>`; },
       r:`순서마다 일어날 가능성은 같지 않아요. 조각이 아주 짧아서 실제로는 겹치지 않을 때가 더 많아요.`,
       scene:S=>{ const q=ALL[S.k], n={A:0,B:0}, B=[], L=[]; [...q].forEach((k,i)=>{ const j=n[k]++; B.push(part("pack",k+j,-200+i*80,k==="A"?-60:60,{w:66,d:66,h:30,text:OP[j],fs:14,m:k==="A"?"acc":"violet"})); }); const m=part("parallel3Board","mem",330,0,{text:String(run(q).mem),m:run(q).mem===6?"bad":"green"});
         L.push({id:"la",x:-290,y:-60,z:0,dy:0,text:"A"},{id:"lb",x:-290,y:60,z:0,dy:0,text:"B"},above(m,"결과",{tone:"mute"})); return {B:[...B,m],L,W:[{p:[[-240,140,1],[240,140,1]],arrow:1}],V:[[0,175,0]]}; }},
      {n:"운 좋은 날",k:"직접 해보기",h:"왜 평소에는 안 보일까요?",
       b:`<p>둘이 1,000번씩 올려요. 덧셈 사이에 <b>다른 일</b>을 오래 하면 서로 겹칠 일이 드물어요.</p>`,
       c:S=>{ const v=sim(GAPS[S.gap],S.run), lost=2000-v; return ctl(range("덧셈 사이 다른 일","gap",S.gap,0,4,1,GAPS[S.gap]?`덧셈의 ${num(GAPS[S.gap])}배`:"없음","없음","아주 김")+act("again","다시 돌리기",1))+`<p>${lost?`${num(lost)}번이 사라졌어요. 다시 돌리면 값이 또 달라질 수 있어요.`:"이번에는 하나도 안 잃었어요. <b>운이 좋았을 뿐</b>이고 버그는 그대로예요."}</p>`; },
       r:`시험에서 100번 통과해도 안전하다는 증거는 아니에요. ThreadSanitizer 같은 검사 도구가 도움이 돼요.`,
       scene:S=>{ const v=sim(GAPS[S.gap],S.run), a=part("bar","want",-120,0,{h:200,m:"steel",grow:1}), b=part("bar","got",80,0,{h:Math.max(4,v/10),m:v<2000?"bad":"green",grow:1}); return {B:[a,b],L:[above(a,"바라는 2,000",{tone:"mute"}),under(b,`나온 ${num(v)}`,{tone:v<2000?"bad":"ok"})],V:[[0,0,240]]}; }},
      {n:"읽기만",k:"직접 해보기",h:"읽기만 해도 위험할까요?",
       b:`<p>같은 값을 둘이 만지는 방법은 세 가지예요. 하나씩 골라 보세요.</p>`,
       c:S=>ctl(picks("두 일꾼이 하는 일","pair",PAIR.map(p=>p[0]),S.pair))+`<p>${PAIR[S.pair][1]}</p>`,
       r:`같은 자리, 적어도 하나는 쓰기, 순서 약속 없음. 이 셋이 겹치면 <b>데이터 경쟁</b>이라고 해요.`,
       scene:S=>{ const a=who("A",-200), b=who("B",200), m=part("parallel3Board","mem",0,0,{text:"5",m:S.pair?"bad":"green"}), wa=S.pair===2, wb=S.pair>0; return {B:[a,m,b],L:[above(a,wa?"A: 쓰기":"A: 읽기"),above(b,wb?"B: 쓰기":"B: 읽기"),above(m,S.pair?"위험":"안전",{tone:S.pair?"bad":"ok"})],W:[{...link(a,m,{back:!wa}),arrow:1,flow:go2(1.4,wa?"bad":"green",1)},{...link(b,m,{back:!wb}),arrow:1,flow:go2(1.4,wb?"bad":"green",1)}]}; }},
      {n:"위험 찾기",k:"직접 해보기",h:"어느 코드가 위험할까요?",
       b:`<p>일꾼 여럿이 같은 코드를 동시에 돌려요. 코드를 고르고 직접 판정해 보세요.</p>`,
       c:S=>{ const c=CODE[S.code]; return ctl(picks("코드","code",CODE.map(x=>x[0]),S.code)+GAP+picks("내 판정","ans",["안전해요","위험해요"],S.ans))+`<p><b>${c[1]}</b></p><p>${S.ans<0?"함께 쓰는 값을 고치는지 살펴보세요.":(S.ans===c[2]?"맞아요. ":"아니에요. ")+c[3]}</p>`; },
       scene:S=>{ const c=CODE[S.code], shown=S.ans>=0, d=part("doc","code",0,-40,{w:120,d:30,h:130,m:shown?(c[2]?"bad":"white"):"white"}), v=[-1,0,1].map(i=>part("person","p"+i,i*120,120,{m:["acc","sun","violet"][i+1],h:70})); return {B:[d,...v],L:[above(d,c[0],{tone:shown?(c[2]?"bad":"ok"):"sun"}),under(v[1],"일꾼 여럿")],W:v.map(p=>link(d,p,{turn:"x"}))}; }},
      {n:"막는 길",k:"개념",h:"끼어들지 못하게 하거나, 나눠요",
       b:`<p>os 앱에서 본 <b>자물쇠</b>로 세 조각을 한 사람씩 하게 묶을 수 있어요. 이 장에서는 그 <b>시간 값</b>을 따져 봐요.</p>`+table(["방법","뜻"],[["원자 연산","쪼개지지 않게 한 번에"],["락","한 사람씩 들어가기"],["따로 모으기","각자 세고 끝에 합치기"]]),
       scene:()=>{ const a=part("chip","at",-190,0,{icon:"bolt"}), l=part("parallel3Lock","lk",0,0,{w:78,d:36,h:96}), s=[0,1].map(i=>part("parallel3Board","sp"+i,180+i*30,-55+i*110,{w:72,h:66,text:"+1",fs:24})); return {B:[a,l,...s],L:[under(a,"원자 연산"),under(l,"락"),under(s[1],"따로 모으기")]}; }}
    ]};
})();

/* ═════════ 원자 연산과 CAS ═════════ */
const ATOMICOP=(()=>{
  const CASLOG=[["아직 아무도 안 움직였어요. 칠판은 5예요.",5,null,null],["A가 5를 읽었어요. 새 값 6을 준비해요.",5,5,null],["B도 5를 읽었어요.",5,5,5],["B: “아직 5면 6으로 바꿔.” <b>성공!</b>",6,5,null],["A: “아직 5면 6으로 바꿔.” 지금은 6이라 <b>실패</b>해요.",6,5,null],["A가 다시 읽어요. 이번에는 6이에요.",6,6,null],["A: “아직 6이면 7로 바꿔.” <b>성공!</b> 잃은 게 없어요.",7,null,null]];
  // n명이 CAS를 되풀이해요. 읽고 CAS까지 c칸쯤, 성공한 뒤 다른 일 평균 20칸
  const sim=memo((n,c)=>{ const r=rng(21), w=seq(n,()=>({t:expo(r,20),seen:-1})); let ver=0, tries=0; while(ver<4000){ let x=w[0]; for(const y of w) if(y.t<x.t) x=y; if(x.seen<0){ x.seen=ver; x.t+=c*(.5+r()); } else { tries++; if(x.seen===ver){ ver++; x.seen=-1; x.t+=expo(r,20); } else { x.seen=ver; x.t+=c*(.5+r()); } } } return tries/ver; });
  const NS=[1,2,4,8,16,32], CS=[.5,1,2,5,10,20], CORES=[1,2,4,8,16,32,64];
  const cost=p=>5+p/100*45, rate=(n,sh)=>sh?(n===1?200:20):200*n; // 백만 번/초
  const JOB=[["방문 수 +1",1,"한 칸만 고쳐요. 원자 덧셈 한 번이면 돼요."],["최댓값 바꾸기",1,"한 칸이에요. CAS로 ‘아직 그 값이면 바꿔’를 되풀이해요."],["계좌 이체",0,"두 계좌를 함께 바꿔야 해요. 하나만 원자적이면 중간 상태가 보여요."],["목록과 개수",0,"두 곳이 늘 맞아야 해요. 따로 원자 연산을 하면 잠깐 어긋나요."]];
  const who=(k,x,o={})=>part("person",k,x,0,{w:46,d:46,h:80,m:k==="A"?"acc":"violet",...o}), board=(t,o={})=>part("parallel3Board","mem",0,0,{text:String(t),...o});
  return {id:"atomic-ops",title:"원자 연산과 CAS",sub:"쪼갤 수 없는 연산은 편하지만, 공짜는 아니에요.",legend:SIM,key:"atomic compare and swap CAS 재시도 fetch add",
    init:()=>({step:0,kind:0,c:0,n:3,len:2,p:50,core:3,job:0,ans:-1}), enter:S=>{ S.c=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="job") S.ans=-1; },
    acts:{cas:S=>{ S.c=(S.c+1)%CASLOG.length; }},
    goals:[["쪼개지지 않는 덧셈",0],["CAS 따라가기",1],["재시도가 느는 까닭",2],["원자 연산의 값",4],["되는 일과 안 되는 일",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["결과",S.kind?"7":"6",1]]; if(s===1) return [["칠판",String(CASLOG[S.c][1]),1]]; if(s===2) return [["일꾼",NS[S.n]+"명",0],["성공 1번에 시도",sim(NS[S.n],2).toFixed(2)+"번",1]]; if(s===3) return [["일꾼","8명",0],["성공 1번에 시도",sim(8,CS[S.len]).toFixed(2)+"번",1]]; if(s===4) return [["한 번 평균",num1(cost(S.p))+"ns",1],["100만 번",num1(cost(S.p))+"ms",0]]; if(s===5){ const n=CORES[S.core]; return [["한 변수에 모두",`초당 ${big(rate(n,1)*1e6)}번`,1],["각자 변수",`초당 ${big(rate(n,0)*1e6)}번`,0]]; } return [["원자 연산 하나로",S.ans<0?"?":JOB[S.job][1]?"돼요":"모자라요",1]]; },
    steps:[
      {n:"한 덩어리",k:"직접 해보기",h:"읽기부터 쓰기까지 통째로",
       b:`<p>하드웨어에는 읽고 더하고 쓰기를 <b>중간에 끼어들 수 없게</b> 하는 명령이 있어요. 이게 <b>원자 연산</b>이에요.</p>`,
       c:S=>ctl(picks("A와 B가 동시에 +1","kind",["보통 덧셈","원자 덧셈"],S.kind))+`<p>${S.kind?"한 명이 끝낸 뒤에 다음 명이 해요. 누가 먼저든 <b>7</b>이에요.":"둘 다 5를 읽으면 6이 돼요. 한 번이 사라졌어요."}</p>`,
       r:`C++의 std::atomic, 자바의 AtomicInteger가 이런 명령을 써요.`,
       scene:S=>{ const a=who("A",-200), b=who("B",200), m=board(S.kind?7:6,{m:S.kind?"green":"bad"}), l=part("parallel3Lock","g",0,90,{w:40,d:20,h:50}); return {B:S.kind?[a,m,b,l]:[a,m,b],L:[above(a,"일꾼 A"),above(b,"일꾼 B"),above(m,S.kind?"한 명씩 통째로":"겹쳐서 하나 잃음",{tone:S.kind?"ok":"bad"})],W:[{...link(a,m),flow:go2(S.kind?2:1.2,"sun",1)},{...link(b,m),flow:go2(S.kind?2:1.2,"sun",1)}],V:[[0,130,0]]}; }},
      {n:"CAS",k:"직접 해보기",h:"아직 그대로일 때만 바꿔요",
       b:`<p><b>CAS</b>(비교하고 바꾸기)는 “값이 아직 <b>내가 본 값</b>이면 새 값으로 바꿔”라는 원자 연산이에요.</p>`,
       c:S=>ctl(act("cas",S.c===CASLOG.length-1?"처음부터":"다음 동작"))+`<p>${CASLOG[S.c][0]}</p>`,
       r:`확인과 바꾸기가 한 번에 일어나서, 그 사이에는 아무도 끼어들지 못해요.`,
       scene:S=>{ const [,v,av,bv]=CASLOG[S.c], a=who("A",-240), b=who("B",240), m=board(v,{m:S.c===4?"bad":S.c===3||S.c===6?"green":"white"}), B=[a,m,b], L=[above(a,"일꾼 A"),above(b,"일꾼 B")]; for(const [k,x,t] of [["A",-135,av],["B",135,bv]]) if(t!==null){ B.push(part("pack","h"+k,x,0,{z:26,w:46,d:40,h:36,text:String(t),fs:19,m:"sun"})); L.push({id:"hl"+k,x,y:0,z:0,dy:30,text:"본 값",tone:"mute"}); }
         const act_=S.c===0?"":[1,4,5,6].includes(S.c)?"A":"B"; return {B,L,W:[{...link(a,m),flow:act_==="A"?go2(1,S.c===4?"bad":"sun",1):null},{...link(b,m),flow:act_==="B"?go2(1,"sun",1):null}],V:[[-240,0,130],[240,0,130]]}; }},
      {n:"다시 시도",k:"직접 해보기",h:"실패하면 다시 읽고 해요",
       b:`<p>CAS가 실패하면 성공할 때까지 <b>되풀이</b>해요. 일꾼을 늘리면 몇 번이나 헛손질할까요?</p>`,
       c:S=>{ const n=NS[S.n], t=sim(n,2); return ctl(range("일꾼 수","n",S.n,0,5,1,n+"명","1명","32명"))+`<p>${n===1?"혼자면 끼어들 사람이 없어 늘 <b>한 번에</b> 성공해요.":`성공 한 번에 평균 <b>${t.toFixed(2)}번</b> 시도해요. 남이 먼저 바꾸면 내 계산은 버려져요.`}</p>`; },
       r:`락처럼 멈춰 기다리지는 않아요. 대신 누군가는 계속 실패할 수 있어요.`,
       scene:S=>{ const B=chart(NS.map(n=>sim(n,2)),{sp:80,w:56,d:64,unit:170/sim(32,2),id:"t",tone:i=>i===S.n?"sun":"acc"}); return {B,L:[above(B[S.n],`${NS[S.n]}명 → ${sim(NS[S.n],2).toFixed(2)}번`,{tone:"sun"})],V:[[0,0,220]]}; }},
      {n:"짧게 계산",k:"직접 해보기",h:"읽고 바꾸기까지를 짧게",
       b:`<p>일꾼은 8명이에요. 값을 읽은 뒤 CAS까지 <b>계산이 길면</b> 그 틈에 남이 바꿀 가능성이 커져요.</p>`,
       c:S=>ctl(range("읽고 CAS까지","len",S.len,0,5,1,CS[S.len]+"칸","짧게","길게"))+`<p>성공 한 번에 <b>${sim(8,CS[S.len]).toFixed(2)}번</b> 시도해요. ${sim(8,CS[S.len])<1.3?"틈이 좁아서 대부분 한 번에 성공해요.":sim(8,CS[S.len])<2?"헛손질이 눈에 띄게 섞여요.":"버리는 계산이 많아요. 이 정도면 다른 방법을 살펴봐요."}</p>`,
       r:`무거운 계산은 CAS 반복문 밖에서 미리 해 두는 편이 좋아요. 성공한 뒤 다른 일은 평균 20칸으로 뒀어요.`,
       scene:S=>{ const t=sim(8,CS[S.len]), m=board("CAS",{fs:24,m:t>2?"bad":"white"}), v=seq(8,i=>{ const g=i/8*2*Math.PI; return part("person","w"+i,Math.cos(g)*170,Math.sin(g)*170,{m:i<Math.min(7,Math.round((t-1)*3))?"bad":"acc",h:60}); }); return {B:[m,...v],L:[above(m,`시도 ${t.toFixed(2)}번`,{tone:t>2?"bad":"sun"})],W:v.map(p=>({...link(m,p,{turn:"x"}),tone:"road"}))}; }},
      {n:"줄 독점",k:"직접 해보기",h:"원자 연산도 값이 있어요",legend:"내 캐시에 있으면 5ns, 가져와야 하면 50ns로 둔 예시예요.",
       b:`<p>바꾸려면 그 변수가 든 <b>캐시 줄</b>을 내 코어가 혼자 가져야 해요. 남이 방금 썼다면 먼저 가져와야 해요.</p>`,
       c:S=>ctl(range("남이 방금 쓴 비율","p",S.p,0,100,10,S.p+"%","나 혼자 씀","번갈아 씀"))+`<p>5 + ${S.p}% × 45 = 평균 <b>${num1(cost(S.p))}ns</b>. ${S.p?"줄을 옮겨 오는 시간이 붙어요.":"줄이 늘 내 곁에 있어요."}</p>`,
       r:`시간은 기계마다 크게 달라요. 연산이 ‘원자적’이라는 것과 ‘빠르다’는 것은 다른 이야기예요.`,
       scene:S=>{ const a=part("chip","c0",-190,0,{m:"acc",text:"A",fs:30}), b=part("chip","c1",190,0,{m:"violet",text:"B",fs:30}), l=part("pack","line",S.p>50?70:-70,0,{w:110,d:44,h:30,z:8,text:"캐시 줄",fs:15,m:"sun"}); return {B:[a,l,b],L:[under(a,"코어 A (나)"),under(b,"코어 B"),above(l,`평균 ${num1(cost(S.p))}ns`,{tone:"sun"})],W:[{...link(a,b),flow:S.p?go2(3.2-S.p*.022,"sun",1):null}]}; }},
      {n:"코어 늘리기",k:"직접 해보기",h:"한 변수는 코어를 늘려도 안 빨라요",legend:"5ns와 50ns로 둔 예시예요. 막대 차이는 줄여 그렸어요.",
       b:`<p>코어마다 <b>+1만 계속</b>해요. 모두 한 변수를 쓰면 줄을 가진 한 코어씩만 일할 수 있어요.</p>`,
       c:S=>{ const n=CORES[S.core]; return ctl(range("코어 수","core",S.core,0,6,1,n+"개","1개","64개"))+`<p>${n===1?"혼자면 줄이 오갈 일이 없어 초당 2억 번이에요.":`한 변수는 초당 2,000만 번에서 멈춰요. 혼자 할 때의 <b>10분의 1</b>이에요. 각자 변수를 쓰면 ${n}배가 돼요.`}</p>`; },
       r:`실제로는 코어가 많을수록 더 느려지기도 해요. 그래서 자주 올리는 카운터는 나눠 두고 합쳐요.`,
       scene:S=>{ const n=CORES[S.core], u=220/Math.sqrt(200*64), a=part("bar","sh",-100,0,{w:100,d:90,h:Math.max(6,Math.sqrt(rate(n,1))*u),m:"bad",grow:1}), b=part("bar","own",110,0,{w:100,d:90,h:Math.max(6,Math.sqrt(rate(n,0))*u),m:"green",grow:1}); return {B:[a,b],L:[above(a,`한 변수 ${big(rate(n,1)*1e6)}번`,{tone:"bad"}),under(b,`각자 ${big(rate(n,0)*1e6)}번`,{tone:"ok"})],V:[[0,0,270]]}; }},
      {n:"되는 일",k:"직접 해보기",h:"원자 연산 하나로 될까요?",
       b:`<p>원자 연산은 보통 <b>작은 값 한 칸</b>을 지켜 줘요. 일을 고르고 판정해 보세요.</p>`,
       c:S=>{ const j=JOB[S.job]; return ctl(picks("할 일","job",JOB.map(x=>x[0]),S.job)+GAP+picks("내 판정","ans",["모자라요","돼요"],S.ans))+`<p>${S.ans<0?"함께 바뀌어야 하는 곳이 몇 군데인지 세어 보세요.":(S.ans===j[1]?"맞아요. ":"아니에요. ")+j[2]}</p>`; },
       r:`여러 곳을 함께 지켜야 하면 보통 락을 써요. 락도 안쪽에서는 원자 연산으로 만들어요.`,
       scene:S=>{ const two=!JOB[S.job][1], a=who("A",-200), B=[a], L=[under(a,"일꾼")], W=[]; (two?[-70,70]:[0]).forEach((y,i)=>{ const m=part("parallel3Board","v"+i,90,y,{w:92,h:80,text:[["수"],["최댓값"],["내 돈","남 돈"],["목록","개수"]][S.job][i],fs:19}); B.push(m); W.push({...link(a,m,{at:-90}),flow:go2(1.4,"sun",1)}); L.push(above(m,two?`${i+1}번째 곳`:"한 곳",{tone:two?"sun":"ok"})); }); return {B,L,W,V:[[0,-100,120],[0,100,0]]}; }}
    ]};
})();

/* ═════════ 락이 기다리게 하는 시간 ═════════ */
const LOCKCOST=(()=>{
  const NS=[1,2,4,8,16,32], OUT=[200,50,20,10,5], HOLD=[["값 하나 더하기",.1],["긴 목록 훑기",50],["파일에 적기",5000]];
  const KEEP_=[["모두 안에",10],["준비는 밖에",4],["고치기만 안에",1]], CS=[.5,1,2,5,10];
  // 8명. 락 밖에서 평균 out칸 일하고, 락을 1칸 쥐어요
  const sim=memo(out=>{ const r=rng(7), t=seq(8,()=>expo(r,out)); let free=0, wait=0; for(let i=0;i<20000;i++){ let k=0; for(let j=1;j<8;j++) if(t[j]<t[k]) k=j; const s=Math.max(t[k],free); wait+=s-t[k]; free=s+1; t[k]=free+expo(r,out); } return {wait:wait/20000,busy:20000/free}; });
  const amd=(s,n)=>1/(s+(1-s)/n), thr=(n,c)=>Math.min(n/10,1/c)*1e6; // 일 하나 10µs, 그중 c µs가 락 안
  const perSec=v=>`초당 ${big(v)}번`;
  return {id:"lock-cost",title:"락이 기다리게 만드는 시간",sub:"락 안은 한 줄 서기예요. 그 시간이 전체 속도의 천장을 정해요.",legend:SIM,key:"lock contention 경합 처리량 대기 시간 임계 구역",
    init:()=>({step:0,len:2,c:1,n:3,out:2,hold:0,keep:0,c2:1,goal:5,c3:2}),
    goals:[["락 안은 한 명씩",0],["순차 비율과 한계",1],["경합이 만드는 줄",2],["락 안 줄이기",4],["한계 속도 계산하기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["일꾼 4명 모두 끝",(6+4*S.len)+"칸",1]]; if(s===1) return [["순차 비율",S.c*10+"%",0],["암달 속도 향상",num1(amd(S.c/10,NS[S.n]))+"배",1]]; if(s===2){ const a=sim(OUT[S.out]); return [["평균 기다림",a.wait.toFixed(2)+"칸",1],["락이 쓰인 비율",pct(a.busy),0]]; } if(s===3) return [["락 쥐는 시간",HOLD[S.hold][1]>=1000?HOLD[S.hold][1]/1000+"ms":HOLD[S.hold][1]+"µs",0],["최고 속도",perSec(1e6/HOLD[S.hold][1]),1]]; if(s===4) return [["락 안",KEEP_[S.keep][1]+"µs",0],["최고 속도",perSec(1e6/KEEP_[S.keep][1]),1]]; if(s===5) return [["처리 속도",perSec(thr(NS[S.n],CS[S.c2])),1]]; if(s===6) return [["최고 속도",perSec(1e6/CS[S.c3]),1],["목표",perSec(S.goal*1e5),0]]; return [["먼저 할 일","재기",1]]; },
    steps:[
      {n:"한 명씩",k:"직접 해보기",h:"락 앞에서는 줄을 서요",legend:"네 명이 동시에 출발한다고 본 그림이에요.",
       b:`<p>일꾼 4명이 각자 <b>6칸</b> 일한 뒤, 락을 잡고 함께 쓰는 값을 고쳐요. 노랑이 락 안, 빨강이 기다림이에요.</p>`,
       c:S=>ctl(range("락 안의 일","len",S.len,1,5,1,S.len+"칸","짧게","길게"))+`<p>마지막 일꾼은 <b>${3*S.len}칸</b>을 기다려요. 모두 끝나는 데 6 + 4 × ${S.len} = <b>${6+4*S.len}칸</b>이에요.</p>`,
       r:`락을 잡고 있는 구간을 <b>임계 구역</b>이라고 해요. 여기는 일꾼이 많아도 한 명씩이에요.`,
       scene:S=>{ const u=19, x0=-250, B=[], L=[]; seq(4,i=>{ const y=(i-1.5)*70, bar=(id,from,len,m,h)=>{ if(len>0) B.push(part("bar",id+i,x0+(from+len/2)*u,y,{w:len*u-3,d:44,h,m})); }; bar("o",0,6,"steel",22); bar("q",6,i*S.len,"bad",12); bar("l",6+i*S.len,S.len,"sun",34); L.push({id:"w"+i,x:x0-45,y,z:10,dy:0,text:"ABCD"[i]}); }); return {B,L,W:[{p:[[x0,170,1],[x0+26*u,170,1]],arrow:1}],V:[[x0-70,0,0],[x0+26*u,170,0]]}; }},
      {n:"순차 비율",k:"직접 해보기",h:"락 안은 암달의 순차 부분이에요",legend:"일 하나가 10칸이라고 둔 계산이에요.",
       b:`<p>일 하나 10칸 중 락 안이 몇 칸인지가 <b>순차 비율</b>이에요. 일꾼을 아무리 늘려도 1 ÷ 비율을 못 넘어요.</p>`,
       c:S=>{ const s=S.c/10, n=NS[S.n]; return ctl(range("락 안","c",S.c,1,5,1,S.c+"칸","1칸","5칸")+range("일꾼 수","n",S.n,0,5,1,n+"명","1명","32명"))+`<p>암달 식: <b>${num1(amd(s,n))}배</b>. 천장은 10 ÷ ${S.c} = <b>${num1(1/s)}배</b>예요.</p>`; },
       r:`암달 식은 조심스럽게 잡은 어림이에요. 일이 잘 맞물리면 더 빠를 수 있지만 천장은 같아요.`,
       scene:S=>{ const s=S.c/10, B=chart(NS.map(n=>amd(s,n)),{sp:76,w:52,d:60,unit:21,id:"am",tone:i=>i===S.n?"sun":"acc"}), lim=part("pad","lim",250,0,{w:60,d:60,h:21/s,m:"bad"}); return {B:[...B,lim],L:[above(B[S.n],`${num1(amd(s,NS[S.n]))}배`,{tone:"sun"}),under(lim,`천장 ${num1(1/s)}배`,{tone:"bad"})],V:[[0,0,230]]}; }},
      {n:"대기 줄",k:"직접 해보기",h:"자주 올수록 줄이 길어져요",legend:SIM,
       b:`<p>8명이 락을 1칸씩 써요. 락 밖에서 일하는 시간이 짧을수록 락에 <b>자주</b> 와요. 이렇게 몰리는 것을 <b>경합</b>이라고 해요.</p>`,
       c:S=>{ const a=sim(OUT[S.out]); return ctl(range("락 밖에서 하는 일","out",S.out,0,4,1,"평균 "+OUT[S.out]+"칸","뜸하게 옴","자주 옴"))+`<p>${a.busy<.2?"락이 대부분 비어 있어서 기다릴 일이 별로 없어요.":a.busy<.5?`가끔 겹쳐요. 평균 ${a.wait.toFixed(2)}칸 기다려요.`:a.busy<.85?`락이 자주 바빠요. 평균 ${a.wait.toFixed(2)}칸 기다려요.`:`락이 거의 쉬지 않아요. 평균 <b>${a.wait.toFixed(2)}칸</b>을 서서 보내요.`}</p>`; },
       r:`락이 바빠질수록 기다림은 가파르게 늘어요. 그래서 락 대기 시간을 따로 재 봐요.`,
       scene:S=>{ const a=sim(OUT[S.out]), q=Math.min(7,Math.round(a.wait*a.busy)), l=part("parallel3Lock","lk",150,0,{w:80,d:36,h:100,m:a.busy>.9?"bad":"sun"}), B=[l,...seq(q,i=>part("person","q"+i,50-i*52,0,{m:"bad",h:66,delay:i*40})),...seq(8-q,i=>part("person","f"+i,-260+i*62,150,{m:"acc",h:66}))]; return {B,L:[above(l,`바쁜 비율 ${pct(a.busy)}`,{tone:a.busy>.9?"bad":"sun"}),{id:"qq",x:-120,y:0,z:70,dy:-30,text:q?`줄에 ${q}명쯤`:"줄이 거의 없어요",tone:q?"bad":"ok"},{id:"ff",x:-40,y:150,z:0,dy:40,text:"락 밖에서 일하는 중",tone:"mute"}],V:[[-300,0,0]]}; }},
      {n:"오래 쥐기",k:"직접 해보기",h:"락을 쥔 채 느린 일을 하면",legend:"시간은 설명을 위한 어림값이에요.",
       b:`<p>락 하나를 지나는 일은 1초에 <b>1초 ÷ 쥐는 시간</b>번을 못 넘어요. 락 안에 무엇을 두는지가 중요해요.</p>`,
       c:S=>{ const c=HOLD[S.hold][1]; return ctl(picks("락 안에서 하는 일","hold",HOLD.map(h=>h[0]),S.hold))+`<p>코어가 몇 개든 ${perSec(1e6/c)}이 끝이에요. ${["짧으면 천장이 아주 높아요.","목록이 길어지면 천장도 더 낮아져요.","<b>모두가 파일 쓰기를 기다려요.</b> 락 밖으로 빼야 해요."][S.hold]}</p>`; },
       r:`락을 쥔 채 파일, 네트워크, 사용자 입력을 기다리는 코드는 먼저 의심해요.`,
       scene:S=>{ const l=part("parallel3Lock","lk",0,0,{w:76,d:34,h:96,m:S.hold===2?"bad":"sun"}), it=S.hold===0?part("parallel3Board","it",170,0,{text:"+1"}):S.hold===1?part("drawers","it",170,0):part("db","it",170,0), v=seq(1+S.hold*2,i=>part("person","q"+i,-130-i*48,0,{m:"acc",h:66})); return {B:[l,it,...v],L:[above(l,"락",{tone:S.hold===2?"bad":"sun"}),above(it,HOLD[S.hold][0],{tone:"mute"}),under(v[0],"기다리는 줄")],W:[{...link(l,it),flow:go2([.8,2,5][S.hold],"sun",1)}],V:[[-380,0,0],[220,0,130]]}; }},
      {n:"안 줄이기",k:"직접 해보기",h:"꼭 필요한 것만 안에 둬요",legend:"준비 6µs, 고치기 1µs, 기록 3µs로 둔 예시예요.",
       b:`<p>한 일은 <b>준비 6, 고치기 1, 기록 3</b>(µs)이에요. 함께 쓰는 값을 만지는 건 고치기뿐이에요.</p>`,
       c:S=>{ const c=KEEP_[S.keep][1]; return ctl(picks("어디까지 락 안에 둘까요?","keep",KEEP_.map(k=>k[0]),S.keep))+`<p>${["전부 안에 두면 한 명이 일할 때 모두 서 있어요.","고치기와 기록만 안에 뒀어요. 천장이 2.5배가 됐어요.","고치기만 남겼어요. 천장이 처음의 <b>10배</b>예요."][S.keep]} 10 ÷ ${c} = ${num1(10/c)}명까지 나눠 일할 수 있어요.</p>`; },
       r:`락 밖으로 뺀 일이 함께 쓰는 값을 다시 읽지 않는지 확인해요. 그러면 경쟁이 되살아나요.`,
       scene:S=>{ const inN=[[1,1,1],[0,1,1],[0,1,0]][S.keep], l=part("pad","zone",60,0,{w:250,d:130,h:6,m:"sun"}), B=[l], L=[]; let ix=0, ox=0; [["준비",6],["고치기",1],["기록",3]].forEach(([t,c],i)=>{ const inside=inN[i], x=inside?60+(S.keep===0?(i-1)*84:S.keep===1?(ix++-.5)*110:0):-270+(ox++)*120, y=inside?0:0; B.push(part("pack","p"+i,x,y,{w:70,d:56,h:14+c*11,z:inside?6:0,text:t,fs:15,m:inside?"sun":"card"})); });
         L.push({id:"z",x:60,y:65,z:0,dy:40,text:"락 안",tone:"sun"}); if(S.keep) L.push({id:"o",x:-240,y:40,z:0,dy:48,text:"락 밖",tone:"mute"}); return {B,L,V:[[-310,0,0],[200,0,90]]}; }},
      {n:"일꾼 늘리기",k:"직접 해보기",h:"어느 순간부터 안 빨라져요",legend:"일 하나 10µs로 두고 줄이 딱 맞물린다고 본 계산이에요.",
       b:`<p>일 하나는 10µs이고 일부가 락 안이에요. 속도는 <b>일꾼 수 ÷ 10µs</b>와 <b>1 ÷ 락 시간</b> 중 작은 쪽이에요.</p>`,
       c:S=>{ const c=CS[S.c2], n=NS[S.n], k=10/c; return ctl(range("락 안 시간","c2",S.c2,0,4,1,c+"µs","0.5µs","10µs")+range("일꾼 수","n",S.n,0,5,1,n+"명","1명","32명"))+`<p>${n>=k?`천장에 닿았어요. <b>${num1(k)}명</b>을 넘는 일꾼은 줄만 서요.`:`아직 일꾼을 늘리면 빨라져요. 천장은 일꾼 ${num1(k)}명 몫이에요.`}</p>`; },
       r:`실제로는 천장 근처부터 줄이 생기고, 락을 넘겨주는 비용 때문에 오히려 느려지기도 해요.`,
       scene:S=>{ const c=CS[S.c2], top=thr(32,.5), B=chart(NS.map(n=>thr(n,c)),{sp:76,w:52,d:60,unit:220/top*1.4,id:"th",tone:i=>i===S.n?"sun":NS[i]>10/c?"bad":"acc"}); return {B,L:[above(B[S.n],`${NS[S.n]}명 ${perSec(thr(NS[S.n],c))}`,{tone:"sun"})],V:[[0,0,280]]}; }},
      {n:"한계 속도",k:"직접 해보기",h:"목표를 낼 수 있을지 먼저 계산해요",legend:"락을 넘겨주는 시간은 뺀 계산이에요.",
       b:`<p>목표 속도가 있으면 <b>락 시간</b>만으로도 안 되는 설계를 골라낼 수 있어요. 1초는 100만 µs예요.</p>`,
       c:S=>{ const c=CS[S.c3], max=1e6/c, g=S.goal*1e5; return ctl(range("락 안 시간","c3",S.c3,0,4,1,c+"µs","0.5µs","10µs")+range("목표 (초당)","goal",S.goal,1,20,1,big(g)+"번","10만","200만"))+`<p>100만 ÷ ${c} = ${perSec(max)}. ${max>g?"천장이 목표보다 높아요. 가능성은 있어요.":max===g?"딱 천장이에요. 줄이 끝없이 길어지기 쉬워요.":`<b>불가능해요.</b> 락 시간을 ${num1(1e6/g)}µs 아래로 줄이거나 락을 나눠야 해요.`}</p>`; },
       r:`천장 아래라고 다 괜찮지는 않아요. 천장에 가까울수록 기다림이 크게 늘어요.`,
       scene:S=>{ const max=1e6/CS[S.c3], g=S.goal*1e5, u=1e-4, a=part("bar","max",-100,0,{w:100,d:90,h:max*u,m:max>g?"green":"bad",grow:1}), b=part("bar","goal",110,0,{w:100,d:90,h:g*u,m:"sun",grow:1}); return {B:[a,b],L:[above(a,`천장 ${big(max)}번`,{tone:max>g?"ok":"bad"}),under(b,`목표 ${big(g)}번`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"차례",k:"개념",h:"재고, 줄이고, 그다음 나눠요",
       b:`<p>느리다고 바로 락을 잘게 쪼개지는 않아요. 먼저 <b>락에서 기다린 시간</b>을 재요. 크면 안을 줄이고, 그래도 크면 나눠요.</p><p>나누는 법은 다음 레슨에서 해 봐요.</p>`,
       r:`프로파일러로 어느 락에서 오래 기다리는지 볼 수 있어요.`,
       scene:()=>{ const a=part("clock","ck",-200,0,{t:.35}), b=part("parallel3Lock","lk",0,0,{w:52,d:26,h:64}), c=[-60,60].map((y,i)=>part("parallel3Lock","s"+i,200,y,{w:52,d:26,h:64,m:"acc"})); return {B:[a,b,...c],L:[under(a,"1. 재기"),under(b,"2. 줄이기"),under(c[1],"3. 나누기")],W:[{...link(a,b),arrow:1},{...link(b,c[0]),arrow:1},{...link(b,c[1]),arrow:1}]}; }}
    ]};
})();

/* ═════════ 큰 락과 작은 락 ═════════ */
const LOCKGRAIN=(()=>{
  const picksOf=seed=>{ const r=rng(seed*13+5); return seq(4,()=>Math.floor(r()*8)); };
  const waiting=(seed,fine)=>fine?4-new Set(picksOf(seed)).size:3;
  const KS=[1,2,4,8,16,64,256], HOT=[0,25,50,75,100];
  const clash=(k,n=4)=>{ let p=1; for(let i=0;i<n;i++) p*=Math.max(0,1-i/k); return 1-p; };
  const share=(h,k)=>h+(1-h)/k, same=(h,k)=>share(h,k)**2+(k-1)*((1-h)/k)**2;
  const rw=r=>1/((1-r)+r/8);
  const CASEQ=[["동시에 거의 안 쓰는 작은 표",0,"겹칠 일이 드물면 락 하나가 가장 단순하고 틀릴 곳이 적어요."],["모두가 올리는 방문 수",2,"각자 세고 읽을 때 합치면 함께 쓰는 곳이 거의 없어요."],["99%가 읽기, 읽기가 긴 표",1,"읽는 사람끼리 함께 들어갈 수 있어요."]];
  const TOOL=["락 하나","읽기·쓰기 락","조각 합계"];
  const cell=(i,o={})=>part("parallel3Board","c"+i,-315+i*90,-60,{w:68,d:28,h:62,text:String(i+1),fs:22,...o});
  return {id:"lock-granularity",title:"큰 락과 잘게 나눈 락",sub:"락을 나누면 함께 일할 수 있어요. 대신 따질 것이 늘어요.",legend:SIM,key:"lock granularity 읽기 쓰기 락 striping 샤딩 뜨거운 키",
    init:()=>({step:0,seed:1,fine:0,k:2,k2:2,hot:0,read:90,i:0,where:0,q:0,ans:-1}), enter:S=>{ S.i=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="q") S.ans=-1; },
    acts:{roll:S=>{ S.seed++; }, add:S=>{ S.i=(S.i+1)%6; }},
    goals:[["락 하나와 칸마다 락",0],["락 개수와 충돌 확률",1],["몰리는 칸의 한계",3],["읽기·쓰기 락",4],["나눠 갖기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["기다리는 일꾼",waiting(S.seed,S.fine)+"명 / 4명",1]]; if(s===1) return [["락",KS[S.k]+"개",0],["누군가 겹칠 확률",pct(clash(KS[S.k])),1]]; if(s===2) return [["전체 합에 잡는 락",KS[S.k2]+"개",1]]; if(s===3) return [["한 칸만 노림",HOT[S.hot]+"%",0],["둘이 겹칠 확률",pct(same(HOT[S.hot]/100,64)),1]]; if(s===4) return [["읽기 비율",S.read+"%",0],["읽기·쓰기 락",num1(rw(S.read/100))+"배",1]]; if(s===5) return [["매번 잠갔다면",Math.min(S.i,4)*4+"번",0],["조각 합계라면",S.i<5?"0번":"4번",1]]; if(s===6) return [["필요한 락",S.where?"전달 줄에만":"0개",1]]; return [["내 선택",S.ans<0?"아직":S.ans===CASEQ[S.q][1]?"맞아요":"다시",1]]; },
    steps:[
      {n:"하나와 여럿",k:"직접 해보기",h:"표 전체를 잠글까요, 칸만 잠글까요?",legend:"네 명이 아무 칸이나 고른 순간을 모형으로 뽑았어요.",
       b:`<p>칸이 8개인 표를 4명이 동시에 고치려 해요. <b>락 하나</b>와 <b>칸마다 락</b>에서 몇 명이 기다리는지 세어 보세요.</p>`,
       c:S=>{ const w=waiting(S.seed,S.fine); return ctl(picks("잠그는 방법","fine",["표에 락 하나","칸마다 락"],S.fine)+GAP+act("roll","다른 칸 고르기",1))+`<p>${!S.fine?"어느 칸을 고르든 한 명만 일하고 <b>3명</b>이 기다려요.":w?`같은 칸을 고른 사람이 있어 <b>${w}명</b>이 기다려요.`:"모두 다른 칸이라 <b>아무도</b> 안 기다려요."}</p>`; },
       r:`잠그는 범위의 크기를 <b>락 입도</b>라고 해요.`,
       scene:S=>{ const sel=picksOf(S.seed), used={}, B=[], L=[]; seq(8,i=>B.push(cell(i,{m:sel.includes(i)?"sun":"white"}))); sel.forEach((c,i)=>{ const n=used[c]=(used[c]||0)+1, ok=S.fine?n===1:i===0; B.push(part("person","p"+i,-315+c*90,30+(n-1)*55,{w:36,d:36,h:54,m:ok?"green":"bad"})); });
         if(S.fine) seq(8,i=>B.push(part("parallel3Lock","k"+i,-315+i*90,-60,{z:62,w:30,d:16,h:38}))); else B.push(part("parallel3Lock","big",0,-60,{z:62,w:80,d:30,h:90})); L.push({id:"g",x:-370,y:60,z:0,dy:30,text:"초록은 일하고 빨강은 대기",tone:"mute"}); return {B,L,V:[[0,210,0],[0,-60,170]]}; }},
      {n:"락 개수",k:"직접 해보기",h:"락을 늘리면 덜 부딪혀요",legend:"네 명이 락을 고르게 아무거나 고른다고 본 확률이에요.",
       b:`<p>4명이 동시에 락 하나씩 잡으려 해요. 락이 K개일 때 <b>적어도 두 명</b>이 같은 락을 고를 확률이에요.</p>`,
       c:S=>{ const k=KS[S.k]; return ctl(range("락 개수","k",S.k,0,6,1,k+"개","1개","256개"))+`<p>${k<4?"락이 4개보다 적으니 <b>반드시</b> 누군가 겹쳐요.":`1 − ${seq(3,i=>`${k-i-1}/${k}`).join(" × ")} = <b>${pct(clash(k))}</b>`}${k>=64?" 더 늘려도 얻는 게 작아져요.":""}</p>`; },
       r:`해시표를 몇 구역으로 나눠 구역마다 락을 두는 방법을 많이 써요.`,
       scene:S=>{ const B=chart(KS.map(k=>clash(k)),{sp:66,w:46,d:60,unit:190,id:"cl",tone:i=>i===S.k?"sun":"acc"}); return {B,L:[above(B[S.k],`${KS[S.k]}개 → ${pct(clash(KS[S.k]))}`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"늘어난 일",k:"직접 해보기",h:"전체를 봐야 할 때가 문제예요",
       b:`<p>표 전체의 합이 필요하면 고치는 중인 칸이 없어야 해요. 락을 <b>모두</b> 잡아야 하죠. 락이 많을수록 일이 늘어요.</p>`,
       c:S=>{ const k=KS[S.k2]; return ctl(range("락 개수","k2",S.k2,0,6,1,k+"개","1개","256개"))+`<p>${k===1?"락 하나면 한 번 잡고 끝이에요. 코드가 가장 쉬워요.":`합 한 번에 락 <b>${k}번</b> 잡고 ${k}번 풀어요. 순서도 늘 같게 지켜야 교착이 안 생겨요.`}</p>`; },
       r:`두 칸 사이에서 옮기기도 락 두 개가 필요해요. 잘게 나눌수록 실수할 곳이 늘어요.`,
       scene:S=>{ const k=KS[S.k2], n=Math.min(16,k), cols=Math.min(8,n), a=part("person","me",-280,0,{h:80,m:"acc"}), B=seq(n,i=>part("parallel3Lock","k"+i,-110+(i%cols)*66,(Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2)*90,{w:40,d:20,h:52,delay:i*20})); return {B:[a,...B],L:[under(a,"합을 구하는 일꾼"),{id:"n",x:100,y:-100,z:60,dy:-30,text:k>16?`${k}개 (16개만 그렸어요)`:`락 ${k}개`,tone:"sun"}],V:[[-110,-100,0],[360,100,70]]}; }},
      {n:"몰리는 칸",k:"직접 해보기",h:"모두 한 칸을 원하면 소용없어요",legend:"락 64개, 한 칸에 몰리고 나머지는 고르게 간다고 본 확률이에요.",
       b:`<p>락이 64개여도 요청이 <b>한 칸에 몰리면</b> 그 칸 앞에 줄이 서요. 이런 칸을 뜨거운 칸이라고 해요.</p>`,
       c:S=>{ const h=HOT[S.hot]; return ctl(range("한 칸만 노리는 요청","hot",S.hot,0,4,1,h+"%","몰리지 않음","전부"))+`<p>두 요청이 같은 락을 원할 확률은 <b>${pct(same(h/100,64))}</b>예요. ${h===0?"잘 흩어져 있어요.":h===100?"락 하나를 쓰는 것과 같아요.":`뜨거운 칸이 ${pct(share(h/100,64))}를 받으니 전체는 많아야 ${num1(1/share(h/100,64))}배예요.`}</p>`; },
       r:`인기 상품 하나, 전체 방문 수 하나처럼 현실에서는 몰림이 흔해요.`,
       scene:S=>{ const h=HOT[S.hot]/100, v=seq(8,i=>i===3?share(h,64):(1-h)/64), B=v.map((p,i)=>part("bar","hb"+i,-245+i*70,0,{w:48,d:56,h:6+p*200,m:i===3&&h?"bad":"acc",grow:1})); return {B,L:[above(B[3],h?`뜨거운 칸 ${pct(v[3])}`:"고르게 가요",{tone:h?"bad":"ok"})],V:[[0,0,250]]}; }},
      {n:"읽기·쓰기",k:"직접 해보기",h:"읽는 사람끼리는 함께 들어가요",legend:"8명, 일이 모두 락 안이고 락 비용은 뺀 어림이에요.",
       b:`<p><b>읽기·쓰기 락</b>은 읽는 사람은 여럿, 쓰는 사람은 혼자 들여보내요. 보통 락보다 몇 배 빨라질까요?</p>`,
       c:S=>ctl(range("읽기 비율","read",S.read,0,100,5,S.read+"%","모두 쓰기","모두 읽기"))+`<p>쓰기 ${100-S.read}%가 순차 부분이에요. 보통 락의 <b>${num1(rw(S.read/100))}배</b>예요. ${S.read<50?"쓰기가 많으면 이득이 작아요.":S.read<95?"남은 쓰기가 발목을 잡아요.":"읽기가 대부분일 때 빛나요."}</p>`,
       r:`이 락은 관리 비용이 더 커요. 읽는 일이 아주 짧으면 보통 락보다 느릴 수도 있어요.`,
       scene:S=>{ const n=Math.round(S.read/100*8), m=part("parallel3Board","mem",110,0,{text:"표"}), v=seq(8,i=>part("person","p"+i,-230+(i%2)*60,-150+Math.floor(i/2)*100,{w:36,d:36,h:56,m:i<n?"green":"bad"})); return {B:[m,...v],L:[above(m,n===8?"모두 함께 읽어요":n?"읽기는 함께, 쓰기는 혼자":"한 명씩만",{tone:n?"ok":"bad"}),{id:"c",x:-200,y:200,z:0,dy:20,text:`읽기 ${n}명, 쓰기 ${8-n}명`,tone:"mute"}],V:[[-200,-190,70],[150,200,0]]}; }},
      {n:"조각 합계",k:"직접 해보기",h:"각자 더하고 끝에 한 번 합쳐요",legend:EX,
       b:`<p>4명이 수를 <b>4개씩</b> 더해요. 매번 함께 쓰는 합계를 잠그는 대신, <b>내 합계</b>에 모았다가 마지막에 합쳐요.</p>`,
       c:S=>ctl(act("add",S.i===5?"처음부터":S.i===4?"합치기":"하나씩 더하기"))+`<p>${S.i===0?"아직 아무것도 더하지 않았어요.":S.i<4?`각자 ${S.i}개씩 더했어요. 서로 기다리지 않아요.`:S.i===4?"각자 끝났어요. 이제 네 결과만 합치면 돼요.":"합계는 <b>136</b>. 함께 쓰는 곳은 마지막 4번만 만졌어요."}</p>`,
       r:`수가 100만 개여도 마지막 합치기는 4번이에요. 4장의 맵과 리듀스로 이어지는 생각이에요.`,
       scene:S=>{ const done=Math.min(4,S.i), sum=w=>seq(done,j=>j*4+w+1).reduce((a,b)=>a+b,0), B=[], L=[]; seq(4,w=>{ const y=(w-1.5)*85; B.push(part("person","p"+w,-240,y,{w:36,d:36,h:54,m:["acc","sun","violet","green"][w]}),part("parallel3Board","s"+w,-110,y,{w:80,h:56,text:String(sum(w)),fs:22})); }); const t=part("parallel3Board","tot",150,0,{text:String(S.i===5?136:0),m:S.i===5?"green":"white"}); B.push(t); L.push(above(t,"전체 합계",{tone:S.i===5?"ok":"mute"}),{id:"my",x:-110,y:-128,z:56,dy:-28,text:"각자 내 합계",tone:"sun"});
         return {B,L,W:seq(4,w=>({...link({x:-150,y:(w-1.5)*85-15,w:80,d:30},t,{at:0}),flow:S.i===5?go2(1.2,"sun",1):null}))}; }},
      {n:"나눠 갖기",k:"직접 해보기",h:"아예 함께 쓰지 않는 길",legend:EX,
       b:`<p>표를 4구역으로 나눠 <b>주인 일꾼</b>을 정해요. 자기 구역은 혼자만 만지니 락이 필요 없어요.</p>`,
       c:S=>ctl(picks("일꾼 1이 고칠 것","where",["자기 구역","남의 구역"],S.where))+`<p>${S.where?"직접 만지지 않고 <b>주인에게 부탁</b>해요. 부탁을 쌓는 줄만 안전하게 만들면 돼요.":"혼자 쓰는 자료라 바로 고쳐요. 기다릴 일이 없어요."}</p>`,
       r:`구역을 넘는 일이 잦으면 부탁 비용이 커져요. 거의 자기 구역에서 끝나게 나눠야 해요.`,
       scene:S=>{ const B=[], L=[], W=[]; seq(4,i=>{ const x=-240+i*160, p=part("person","p"+i,x,90,{w:40,d:40,h:60,m:["acc","sun","violet","green"][i]}), m=part("parallel3Board","r"+i,x,-70,{w:90,h:66,text:(i+1)+"구역",fs:19,m:i===(S.where?2:0)?"sun":"white"}); B.push(p,m); L.push(under(p,"일꾼 "+(i+1))); W.push({...link(p,m),flow:i===(S.where?2:0)?go2(1.2,"sun",1):null}); });
         if(S.where) W.push({p:[[-215,90,2],[55,90,2]],arrow:1,tone:"sun",flow:go2(1.6,"acc",1)}); return {B,L,W}; }},
      {n:"고르기",k:"직접 해보기",h:"상황에 맞게 골라 보세요",
       b:`<p>가장 잘게 나눈 것이 늘 정답은 아니에요. 상황을 고르고 먼저 써 볼 방법을 골라 보세요.</p>`,
       c:S=>{ const q=CASEQ[S.q]; return ctl(picks("상황","q",["작은 표","방문 수","긴 읽기"],S.q)+GAP+picks("먼저 써 볼 방법","ans",TOOL,S.ans))+`<p><b>${q[0]}</b></p><p>${S.ans<0?"겹치는 정도와 읽기 비율을 떠올려 보세요.":(S.ans===q[1]?"맞아요. ":`‘${TOOL[q[1]]}’부터가 좋아요. `)+q[2]}</p>`; },
       r:`어느 쪽이든 바꾼 뒤에는 다시 재 봐요.`,
       scene:S=>{ const big_=part("parallel3Lock","one",-200,0,{w:70,d:32,h:90,m:S.ans===0?"sun":"steel"}), r=part("parallel3Board","rwb",0,0,{text:"읽|쓰",fs:24,m:S.ans===1?"sun":"white"}), s=seq(3,i=>part("parallel3Board","sp"+i,200,(i-1)*60,{w:64,d:24,h:52,text:"+",fs:24,m:S.ans===2?"sun":"white"})); return {B:[big_,r,...s],L:[under(big_,TOOL[0]),under(r,TOOL[1]),under(s[2],TOOL[2])]}; }}
    ]};
})();

/* ═════════ 교착 ═════════ */
const DEADCASE=(()=>{
  const ORD=[["X","Y"],["Y","X"]], held=(p,o)=>p===1?[o[0]]:p===2?o:[];
  const can=(p,q,o,oo)=>p<3&&(p===2||!held(q,oo).includes(o[p]));
  // 두 일꾼의 모든 움직임을 따라가며 막다른 상태를 세요
  const explore=memo((a,b)=>{ const seen=new Set(), stack=[[0,0]]; let dead=0; while(stack.length){ const [p,q]=stack.pop(), k=p*4+q; if(seen.has(k)) continue; seen.add(k); const ma=can(p,q,ORD[a],ORD[b]), mb=can(q,p,ORD[b],ORD[a]); if(ma) stack.push([p+1,q]); if(mb) stack.push([p,q+1]); if(!ma&&!mb&&(p<3||q<3)) dead++; } return {n:seen.size,dead}; });
  const COND=[["그대로 두기","네 조건이 모두 맞으면 교착이 생길 수 있어요."],["함께 쓰기","혼자만 쓰는 조건을 없애요. 읽기만 하면 되지만, 고치는 자료에는 어려워요."],["한 번에 잡기","쥔 채 기다리지 않아요. 둘 다 비었을 때만 함께 가져가요. 덜 겹쳐 일해요."],["내려놓기","못 잡으면 쥔 것을 놓아요. 하던 일을 되돌릴 수 있어야 해요."],["순서 정하기","모두 X를 먼저 잡아요. 빙 도는 기다림이 생길 수 없어요."]];
  const GRAPH=[["사슬",[[0,1],[1,2]]],["고리",[[0,1],[1,2],[2,0]]],["모여듦",[[0,2],[1,2]]]];
  const cyclic=e=>{ const go=(v,seen)=>e.some(([a,b])=>a===v&&(seen.has(b)||go(b,new Set([...seen,b])))); return e.some(([a])=>go(a,new Set([a]))); };
  // 둘 다 실패하면 놓고 기다렸다가 다시 해요. same이면 기다리는 시간이 똑같아요
  const retry=memo((rand,seed)=>{ const r=rng(seed*7+3); for(let i=1;i<=20;i++){ const a=rand?Math.floor(r()*4):1, b=rand?Math.floor(r()*4):1; if(a!==b) return i; } return 0; });
  const KIND=[["A와 B가 서로의 락을 쥐고 영원히 서 있어요.",0],["급한 일이 계속 끼어들어 C만 차례가 안 와요.",1],["둘이 놓고 다시 잡기를 똑같이 되풀이해요.",2]], KN=["교착","굶주림","라이브락"];
  const KWHY=["서로를 기다려 아무도 못 나아가요.","남들은 잘 가는데 한 일꾼만 계속 밀려요.","바쁘게 움직이지만 일은 진전이 없어요."];
  const who=(k,x,y,o={})=>part("person",k,x,y,{w:44,d:44,h:76,m:k==="A"?"acc":"violet",...o}), lock=(k,x,y,o={})=>part("parallel3Lock",k,x,y,{w:60,d:30,h:76,...o});
  // 두 일꾼과 두 락. A는 위(y<0), B는 아래
  const two=(pa,pb,oa,ob,bad)=>{ const X=lock("X",-130,0,{m:held(pa,oa).includes("X")?"acc":held(pb,ob).includes("X")?"violet":"sun"}), Y=lock("Y",130,0,{m:held(pa,oa).includes("Y")?"acc":held(pb,ob).includes("Y")?"violet":"sun"}), a=who("A",0,-130,{m:bad?"bad":"acc"}), b=who("B",0,130,{m:bad?"bad":"violet"});
    const W=[]; for(const [k,p,o,h,c] of [["A",pa,oa,a,"acc"],["B",pb,ob,b,"solid"]]) for(const n of held(p,o)) W.push({from:h.id,to:n,tone:c,z:20});
    return {B:[a,X,Y,b],L:[above(a,"일꾼 A"),under(b,"일꾼 B"),under(X,"락 X"),under(Y,"락 Y")],W}; };
  return {id:"deadlock-case",title:"교착과 막는 법",sub:"서로 상대의 락을 기다리면 아무도 못 움직여요. 순서가 답이에요.",legend:SIM,key:"deadlock 락 순서 try lock 타임아웃 굶주림 라이브락",
    init:()=>({step:0,a:0,b:0,msg:"",cond:0,oa:0,ob:1,rule:0,g:0,rand:0,seed:1,q:0,ans:-1}), enter:S=>{ S.a=S.b=0; S.msg=""; S.ans=-1; }, changed:(S,k)=>{ if(k==="q") S.ans=-1; },
    acts:(()=>{ const move=(S,me)=>{ const k=me?"b":"a", o=me?"a":"b", ord=ORD[me], n=me?"B":"A"; if(S[k]>=3) return; if(!can(S[k],S[o],ord,ORD[1-me])){ S.msg=`${n}는 락 ${ord[S[k]]}를 기다려요. 상대가 쥐고 있어요.`; return; } S.msg=S[k]<2?`${n}가 락 ${ord[S[k]]}를 잡았어요.`:`${n}가 일을 마치고 둘 다 놓았어요.`; S[k]++; };
      return {a:S=>move(S,0), b:S=>move(S,1), reset:S=>{ S.a=S.b=0; S.msg=""; }, again:S=>{ S.seed++; }}; })(),
    goals:[["교착 직접 만들기",0],["네 가지 조건 깨기",1],["락 순서 맞추기",2],["번호로 순서 매기기",3],["교착과 굶주림 구별",6]],
    hud:S=>{ const s=S.step; if(s===0){ const dead=S.a===1&&S.b===1; return [["상태",dead?"교착":S.a===3&&S.b===3?"모두 끝":"진행 중",1]]; } if(s===1) return [["교착",S.cond?"안 생겨요":"생길 수 있어요",1]]; if(s===2){ const e=explore(S.oa,S.ob); return [["살펴본 상태",e.n+"개",0],["막다른 상태",e.dead+"개",1]]; } if(s===3) return [["교착",S.rule?"안 생겨요":"생겼어요",1]]; if(s===4) return [["고리",cyclic(GRAPH[S.g][1])?"있어요":"없어요",1]]; if(s===5){ const n=retry(S.rand,S.seed); return [["성공한 시도",n?n+"번째":"20번 모두 실패",1]]; } if(s===6) return [["내 판정",S.ans<0?"아직":S.ans===KIND[S.q][1]?"맞아요":"다시",1]]; return [["기본 규칙","3가지",0]]; },
    steps:[
      {n:"서로 기다림",k:"직접 해보기",h:"A는 X 먼저, B는 Y 먼저",
       b:`<p>A는 락 <b>X 다음 Y</b>, B는 <b>Y 다음 X</b>를 잡아요. 한 걸음씩 눌러서 둘 다 멈추게 만들어 보세요.</p>`,
       c:S=>{ const dead=S.a===1&&S.b===1; return ctl(act("a","A 한 걸음")+act("b","B 한 걸음")+act("reset","처음부터",1))+`<p>${dead?"<b>교착이에요.</b> A는 Y를, B는 X를 기다려요. 아무도 놓지 않아요.":S.a===3&&S.b===3?"둘 다 끝났어요. 처음부터 다시, 번갈아 눌러 보세요.":S.msg||"A나 B를 눌러 보세요."}</p>`; },
       r:`교착의 뜻은 os 앱에서도 봤어요. 여기서는 성능을 지키면서 피하는 법을 봐요.`,
       scene:S=>two(S.a,S.b,ORD[0],ORD[1],S.a===1&&S.b===1)},
      {n:"네 조건",k:"직접 해보기",h:"하나만 깨면 교착은 없어요",
       b:`<p>교착은 <b>혼자만 쓰기, 쥔 채 기다리기, 못 빼앗기, 빙 도는 기다림</b>이 모두 맞을 때 생겨요.</p>`,
       c:S=>ctl(picks("어느 것을 깰까요?","cond",COND.map(c=>c[0]),S.cond))+`<p>${COND[S.cond][1]}</p>`,
       r:`실무에서는 네 번째, 순서 정하기를 가장 먼저 살펴봐요.`,
       scene:S=>{ const c=S.cond, pa=c===2?2:1, pb=c<2?1:0, sc=two(pa,pb,ORD[0],c===4?ORD[0]:ORD[1],c===0); if(c===1) sc.W=[{from:"A",to:"X",tone:"acc"},{from:"A",to:"Y",tone:"acc"},{from:"B",to:"X",tone:"solid"},{from:"B",to:"Y",tone:"solid"}]; sc.L.push({id:"v",x:0,y:0,z:90,dy:-30,text:["교착!","함께 읽어요","A가 둘 다, B는 빈손","B가 Y를 놓았어요","둘 다 X부터"][c],tone:c?"ok":"bad"}); return sc; }},
      {n:"순서 맞추기",k:"직접 해보기",h:"잡는 순서를 바꿔 보세요",
       b:`<p>A와 B의 순서를 고르면, 컴퓨터가 <b>모든 움직임</b>을 따라가 막다른 상태가 있는지 찾아요.</p>`,
       c:S=>{ const e=explore(S.oa,S.ob); return ctl(picks("A의 순서","oa",["X → Y","Y → X"],S.oa)+GAP+picks("B의 순서","ob",["X → Y","Y → X"],S.ob))+`<p>${e.dead?`막다른 상태가 <b>${e.dead}개</b> 있어요. 운이 나쁘면 거기에 빠져요.`:"<b>어떻게 섞여도</b> 막히지 않아요. 둘이 같은 락부터 잡기 때문이에요."}</p>`; },
       r:`순서가 같으면 첫 락에서 한 명이 기다려요. 둘째 락까지 가는 건 한 명뿐이에요.`,
       scene:S=>{ const e=explore(S.oa,S.ob), a=ORD[S.oa], b=ORD[S.ob], X=lock("X",-130,0), Y=lock("Y",130,0), A=who("A",-130*(a[0]==="X"?1:-1),-130), B=who("B",-130*(b[0]==="X"?1:-1),130); return {B:[A,X,Y,B],L:[above(A,`A: ${a.join(" → ")}`),under(B,`B: ${b.join(" → ")}`),under(X,"락 X"),under(Y,"락 Y"),{id:"v",x:0,y:0,z:80,dy:-36,text:e.dead?"교착 가능":"안전",tone:e.dead?"bad":"ok"}],W:[{p:[[A.x+22,-100,2],[a[0]==="X"?-130:130,-30,2]],arrow:1,tone:"acc"},{p:[[B.x+22,100,2],[b[0]==="X"?-130:130,30,2]],arrow:1,tone:"solid"}]}; }},
      {n:"번호 매기기",k:"직접 해보기",h:"락이 여럿이면 번호를 붙여요",legend:"넷이 모두 첫 락을 잡은 순간을 그렸어요.",
       b:`<p>네 일꾼이 둘러앉아 양옆 락 두 개가 필요해요. 모두 <b>왼쪽</b>부터 잡으면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("첫 락을 고르는 규칙","rule",["왼쪽 먼저","작은 번호 먼저"],S.rule))+`<p>${S.rule?"4번 일꾼도 1번 락부터 원해서 기다려요. 4번 락이 남아 <b>3번 일꾼이 끝낼 수 있어요.</b>":"넷이 하나씩 쥐고 오른쪽을 기다려요. <b>빙 도는 기다림</b>이에요."}</p>`,
       r:`계좌 이체라면 ‘계좌 번호가 작은 쪽부터’처럼 정해요. 코드 어디서나 같은 규칙을 써야 해요.`,
       scene:S=>{ const R=150, at=(g,r=R)=>[Math.cos(g)*r,Math.sin(g)*r], B=[], L=[], W=[]; seq(4,i=>{ const g=i*Math.PI/2, [x,y]=at(g), [px,py]=at(g+Math.PI/4,170); B.push(lock("k"+i,x,y,{w:46,d:24,h:58})); L.push(above(B.at(-1),`락 ${i+1}`,{tone:"mute"})); const stuck=!S.rule||i===3; B.push(who("w"+i,px,py,{w:36,d:36,h:56,m:S.rule?(i===2?"green":i===3?"bad":"acc"):"bad"}));
           if(!(S.rule&&i===3)){ W.push({p:[[px,py,2],[x,y,2]],tone:"acc"}); } const [nx,ny]=at(g+Math.PI/2); if(!(S.rule&&i===3)) W.push({p:[[px,py,2],[nx,ny,2]],tone:S.rule&&i===2?"acc":"bad",arrow:S.rule&&i===2?0:1}); else W.push({p:[[px,py,2],[at(0)[0],at(0)[1],2]],tone:"bad",arrow:1}); L.push(under(B.at(-1),`일꾼 ${i+1}`,{tone:S.rule&&i===2?"ok":"mute"})); }); return {B,L,W}; }},
      {n:"고리 찾기",k:"직접 해보기",h:"누가 누구를 기다리는지 그려요",
       b:`<p>일꾼에서 <b>기다리는 상대</b>로 화살표를 그어요. 화살표가 <b>고리</b>를 만들면 교착이에요.</p>`,
       c:S=>ctl(picks("기다림 모양","g",GRAPH.map(g=>g[0]),S.g))+`<p>${["1은 2를, 2는 3을 기다려요. 3이 끝나면 차례로 풀려요.","1→2→3→1로 돌아와요. 아무도 먼저 끝날 수 없어요.","둘이 3을 기다려요. 3이 끝나면 풀려요. 줄이 길 뿐이에요."][S.g]}</p>`,
       r:`데이터베이스는 이런 고리를 찾아 한 작업을 취소해 풀어 주는 경우가 많아요.`,
       scene:S=>{ const pos=[[-160,70],[0,-110],[160,70]], c=cyclic(GRAPH[S.g][1]), B=pos.map(([x,y],i)=>who("g"+i,x,y,{m:c?"bad":"acc"})); return {B,L:B.map((b,i)=>above(b,`일꾼 ${i+1}`)),W:GRAPH[S.g][1].map(([a,b])=>{ const [ax,ay]=pos[a], [bx,by]=pos[b]; return {p:[[ax+(bx-ax)*.2,ay+(by-ay)*.2,4],[ax+(bx-ax)*.8,ay+(by-ay)*.8,4]],arrow:1,tone:c?"bad":"solid"}; })}; }},
      {n:"시간 제한",k:"직접 해보기",h:"못 잡으면 놓고 다시 해요",
       b:`<p>둘째 락을 잠깐만 기다리고, 안 되면 <b>쥔 것도 놓고</b> 다시 해요. 얼마나 쉬고 올지가 중요해요.</p>`,
       c:S=>{ const n=retry(S.rand,S.seed); return ctl(picks("쉬는 시간","rand",["둘 다 똑같이","제각각"],S.rand)+(S.rand?GAP+act("again","다시 해 보기",1):""))+`<p>${!S.rand?"같이 놓고, 같이 쉬고, 같이 다시 부딪혀요. 움직이는데 일이 안 되는 <b>라이브락</b>이에요.":n===1?"첫 번에 어긋나서 바로 성공했어요.":n?`${n-1}번 부딪힌 뒤 <b>${n}번째</b>에 어긋나 성공했어요.`:"이번엔 20번 모두 겹쳤어요. 아주 드문 일이에요."}</p>`; },
       r:`쉬는 시간을 무작위로 주고, 실패할수록 늘리는 방법을 많이 써요.`,
       scene:S=>{ const n=retry(S.rand,S.seed), k=n||20, show=Math.min(8,k), B=[], L=[]; seq(show,i=>{ const okk=n&&i===show-1; B.push(part("pack","ta"+i,-220+i*62,-45,{w:44,d:44,h:okk?54:24,m:okk?"green":"bad",delay:i*60})); B.push(part("pack","tb"+i,-220+i*62,45,{w:44,d:44,h:24,m:okk?"steel":"bad",delay:i*60})); }); L.push({id:"a",x:-280,y:-45,z:0,dy:0,text:"A"},{id:"b",x:-280,y:45,z:0,dy:0,text:"B"},{id:"s",x:-220+(show-1)*62,y:-45,z:54,dy:-30,text:n?`${n}번째 성공`:"계속 부딪힘",tone:n?"ok":"bad"}); return {B,L,V:[[-310,0,0],[240,90,90]]}; }},
      {n:"멈춤 종류",k:"직접 해보기",h:"교착일까요, 굶주림일까요?",
       b:`<p>일이 안 나아가는 모습은 하나가 아니에요. <b>굶주림</b>은 한 일꾼만 차례를 못 받는 거예요.</p>`,
       c:S=>{ const q=KIND[S.q]; return ctl(picks("장면","q",["장면 1","장면 2","장면 3"],S.q)+GAP+picks("내 판정","ans",KN,S.ans))+`<p><b>${q[0]}</b></p><p>${S.ans<0?"모두 멈췄는지, 한 명만 밀리는지 보세요.":(S.ans===q[1]?"맞아요. ":`${KN[q[1]]}에 가까워요. `)+KWHY[q[1]]}</p>`; },
       r:`굶주림은 먼저 온 순서대로 락을 주는 ‘공정한 락’으로 줄일 수 있어요. 대신 조금 느려질 수 있어요.`,
       scene:S=>{ const l=lock("L",0,0), a=who("A",-170,0,{m:S.q===0?"bad":"acc"}), b=who("B",170,0,{m:S.q===0?"bad":"acc"}), c=who("C",0,150,{m:S.q===1?"bad":"steel"}), B=S.q===1?[l,a,b,c]:[l,a,b]; return {B,L:[above(a,"A"),above(b,"B"),...(S.q===1?[under(c,"C는 계속 대기",{tone:"bad"})]:[])],W:[{...link(a,l),flow:S.q?go2(1,"sun",1):null},{...link(b,l),flow:S.q?go2(1,"sun",1):null}],V:[[0,180,0]]}; }},
      {n:"습관",k:"개념",h:"애초에 덜 겹치게 짜요",
       b:`<p>가장 쉬운 방법은 락을 <b>한 번에 하나만</b> 드는 거예요. 둘이 필요하면 순서를 정해 적어 둬요.</p>`+table(["습관","막는 것"],[["하나만 들기","빙 도는 기다림"],["순서 적어 두기","서로 엇갈리기"],["든 채 남의 코드 안 부르기","몰래 잡는 둘째 락"]]),
       scene:()=>{ const d=part("doc","rule",-150,0,{w:100,d:28,h:120}), a=lock("o1",50,0,{m:"acc"}), b=lock("o2",200,0); return {B:[d,a,b],L:[under(d,"순서 규칙"),under(a,"먼저"),under(b,"나중")],W:[{...link(a,b),arrow:1}]}; }}
    ]};
})();

/* ═════════ 메모리 순서 ═════════ */
const MEMORDER=(()=>{
  // 쓰는 쪽(자료, 깃발)과 읽는 쪽(깃발, 자료)의 가능한 순서를 모두 섞어 봐요
  const outcomes=memo((rel,acq)=>{ const out={}, WO=rel?[["D","F"]]:[["D","F"],["F","D"]], RO=acq?[["f","d"]]:[["f","d"],["d","f"]];
    for(const w of WO) for(const r of RO) (function mix(i,j,m,got){ if(i===2&&j===2){ const k=got.f+","+got.d; out[k]=(out[k]||0)+1; return; } if(i<2){ const n={...m}; n[w[i]]=1; mix(i+1,j,n,got); } if(j<2) mix(i,j+1,m,{...got,[r[j]]:m[r[j].toUpperCase()]||0}); })(0,0,{},{});
    return out; });
  const bad=(rel,acq)=>outcomes(rel,acq)["1,0"]||0, total=(rel,acq)=>Object.values(outcomes(rel,acq)).reduce((a,b)=>a+b);
  const EVERY=[1,10,100,1000], time=k=>1e6*1+1e6/k*20; // ns
  const RECAP=[["여럿이 방문 수를 올려요.",0,"값 한 칸이라 원자 덧셈이면 돼요."],["두 계좌의 돈을 함께 바꿔요.",1,"두 곳을 함께 지켜야 해서 락이 어울려요."],["만든 자료를 다 됐다고 알려요.",2,"깃발에 순서 약속(내보내기와 받기)을 붙여요."]], RT=["원자 덧셈","락","순서 약속"];
  const core=(k,x,y,o={})=>part("chip",k,x,y,{m:"acc",...o}), val=(k,x,y,v,o={})=>part("parallel3Board",k,x,y,{w:84,h:66,text:String(v),fs:24,m:v?"sun":"white",...o});
  return {id:"memory-order",title:"순서가 뒤바뀌어 보이는 일",sub:"내가 쓴 순서대로 남에게 보인다는 약속은, 따로 해야 해요.",legend:"이해를 돕는 단순한 모형이에요.",key:"memory order 메모리 모델 배리어 release acquire 재배치",
    init:()=>({step:0,t:0,ord:0,look:1,fence:0,rel:0,acq:0,kind:0,e:0,q:0,ans:-1}), enter:S=>{ S.t=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="q") S.ans=-1; },
    goals:[["보는 순서가 다를 수 있음",0],["준비 깃발이 깨지는 모습",1],["양쪽에 약속 걸기",4],["컴파일러의 재배치",5],["약속의 비용 계산",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["B가 본 것",`자료 ${S.t>=1?1:0}, 깃발 ${S.t>=2?1:0}`,0],["C가 본 것",`자료 ${S.t>=2?1:0}, 깃발 ${S.t>=1?1:0}`,1]]; if(s===1){ const f=S.look>=1, d=S.ord?S.look>=2:f; return [["B가 읽은 자료",!f?"안 읽어요":d?"42":"옛 값 0",1]]; } if(s===2) return [["섞는 방법",total(S.fence,S.fence)+"가지",0],["사고 나는 방법",bad(S.fence,S.fence)+"가지",1]]; if(s===3) return [["약속","내보내기 → 받기",0]]; if(s===4) return [["사고 나는 방법",bad(S.rel,S.acq)+" / "+total(S.rel,S.acq),1]]; if(s===5) return [["기다리는 반복문",S.kind?"깃발을 다시 읽어요":"안 끝날 수 있어요",1]]; if(s===6) return [["쓰기 100만 번",num1(time(EVERY[S.e])/1e6)+"ms",1]]; return [["내 선택",S.ans<0?"아직":S.ans===RECAP[S.q][1]?"맞아요":"다시",1]]; },
    steps:[
      {n:"두 관찰자",k:"직접 해보기",h:"같은 쓰기를 다르게 볼 수 있어요",
       b:`<p>A가 <b>자료=1</b>을 쓰고 이어서 <b>깃발=1</b>을 써요. 순서 약속이 없으면 B와 C가 보는 순서가 다를 수 있어요.</p>`,
       c:S=>ctl(range("시간","t",S.t,0,2,1,["쓰기 전","잠시 뒤","더 뒤"][S.t],"처음","나중"))+`<p>${["둘 다 아직 0, 0을 봐요.","B는 자료만, C는 <b>깃발만</b> 바뀐 걸로 봐요. C는 자료 없이 깃발을 본 거예요.","결국 둘 다 1, 1을 봐요. 문제는 <b>그 사이</b>예요."][S.t]}</p>`,
       r:`CPU와 컴파일러는 빠르게 하려고 순서를 바꿀 수 있어요. 허용 범위는 CPU와 언어마다 달라요.`,
       scene:S=>{ const a=core("A",-230,0,{text:"A",fs:30}), seeB=[S.t>=1,S.t>=2], seeC=[S.t>=2,S.t>=1], B=[a], L=[under(a,"쓰는 코어")]; [["B",-110,seeB],["C",110,seeC]].forEach(([k,y,v])=>{ const c=core(k,30,y,{text:k,fs:30,m:k==="C"&&S.t===1?"bad":"violet"}), d=val("d"+k,160,y,+v[0]), f=part("parallel3Flag","f"+k,270,y,{up:v[1]?1:0}); B.push(c,d,f); L.push(above(d,"자료",{tone:"mute"}),above(f,"깃발",{tone:"mute"})); });
         return {B,L,W:B.filter(b=>b.id==="B"||b.id==="C").map(c=>({...link(a,c,{at:-110}),flow:S.t===1?go2(1.4,"sun",1):null}))}; }},
      {n:"준비 깃발",k:"직접 해보기",h:"깃발을 보고 자료를 읽었는데",
       b:`<p>A는 자료 <b>42</b>를 쓰고 ‘준비됐어’ 깃발을 올려요. B는 깃발이 보이면 자료를 읽어요.</p>`,
       c:S=>{ const f=S.look>=1, d=S.ord?S.look>=2:f; return ctl(picks("B에게 보이는 순서","ord",["자료 먼저","깃발 먼저"],S.ord)+GAP+range("B가 보는 때","look",S.look,0,2,1,["아직 일러요","중간","늦게"][S.look],"일찍","늦게"))+`<p>${!f?"깃발이 아직 안 보여요. 더 기다려요.":d?"깃발도 자료도 보여요. <b>42</b>를 제대로 읽어요.":"깃발은 올라갔는데 자료는 <b>옛 값 0</b>이에요. 그대로 쓰면 버그예요."}</p>`; },
       r:`드물게 일어나서 찾기 어려워요. 어떤 CPU에서는 잘 돌다가 다른 CPU에서 터지기도 해요.`,
       scene:S=>{ const f=S.look>=1, d=S.ord?S.look>=2:f, a=core("A",-220,0,{text:"A",fs:30}), v=val("d",-60,0,d?42:0,{m:f&&!d?"bad":d?"sun":"white"}), g=part("parallel3Flag","g",80,0,{up:f?1:0}), b=core("B",230,0,{text:"B",fs:30,m:f&&!d?"bad":"violet"}); return {B:[a,v,g,b],L:[under(a,"준비하는 A"),above(v,"자료",{tone:"mute"}),above(g,f?"준비됨":"아직",{tone:f?"ok":"mute"}),under(b,"읽는 B")],W:[{...link(a,v),flow:go2(1.4,"sun",1)},{...link(g,b),flow:f?go2(1.2,d?"green":"bad",1):null}]}; }},
      {n:"모든 경우",k:"직접 해보기",h:"얼마나 많은 순서가 사고일까요?",legend:SIM,
       b:`<p>A의 쓰기 둘, B의 읽기 둘을 섞는 방법을 모두 해 봤어요. 사고는 <b>깃발 1, 자료 0</b>이에요.</p>`,
       c:S=>{ const o=outcomes(S.fence,S.fence); return ctl(picks("순서 약속","fence",["없음","있음"],S.fence))+table(["깃발, 자료","가짓수"],["0,0","0,1","1,1","1,0"].map(k=>[k==="1,0"?`<b>${k} 사고</b>`:k,(o[k]||0)+"가지"])); },
       r:`가짓수는 확률이 아니에요. 한 가지라도 있으면 언젠가 일어날 수 있다는 뜻이에요.`,
       scene:S=>{ const o=outcomes(S.fence,S.fence), K=["0,0","0,1","1,1","1,0"], B=chart(K.map(k=>o[k]||0),{sp:125,w:70,d:70,unit:170/total(S.fence,S.fence)*2,id:"oc",tone:i=>i===3?"bad":"acc"}); return {B,L:B.map((b,i)=>above(b,`${K[i]} · ${o[K[i]]||0}`,{tone:i===3?(o["1,0"]?"bad":"ok"):"mute"})),V:[[0,0,210]]}; }},
      {n:"울타리",k:"개념",h:"‘여기는 넘지 마’ 하고 약속해요",
       b:`<p>깃발을 올릴 때 <b>내보내기</b>(release): 앞에서 쓴 것이 먼저 보이게 해요.</p><p>깃발을 읽을 때 <b>받기</b>(acquire): 뒤의 읽기가 앞으로 넘어오지 않게 해요.</p>`,
       r:`락을 풀고 잡을 때도 이런 약속이 들어 있어요. 그래서 락 안의 자료는 따로 챙기지 않아도 돼요.`,
       scene:()=>{ const v=val("d",-180,-70,42), g=part("parallel3Flag","g",-40,-70,{up:1}), w=part("pad","wall",-112,-70,{w:14,d:90,h:56,m:"bad"}), g2=part("parallel3Flag","g2",80,90,{up:1}), w2=part("pad","wall2",150,90,{w:14,d:90,h:56,m:"bad"}), v2=val("d2",230,90,42); return {B:[v,w,g,g2,w2,v2],L:[under(v,"① 자료 쓰기",{tone:"mute"}),above(g,"② 깃발 올리기"),under(g2,"③ 깃발 읽기"),under(v2,"④ 자료 읽기",{tone:"mute"}),{id:"r",x:-112,y:-25,z:0,dy:34,text:"내보내기",tone:"bad"},{id:"a",x:150,y:45,z:56,dy:-30,text:"받기",tone:"bad"}],W:[{from:"g",to:"g2",tone:"sun",arrow:1}]}; }},
      {n:"짝 맞추기",k:"직접 해보기",h:"한쪽만 약속하면 모자라요",legend:SIM,
       b:`<p>쓰는 쪽과 읽는 쪽에 약속을 따로 걸어 볼 수 있어요. <b>사고가 0</b>이 되게 만들어 보세요.</p>`,
       c:S=>{ const n=bad(S.rel,S.acq); return ctl(picks("A: 깃발 내보내기","rel",["안 함","함"],S.rel)+GAP+picks("B: 깃발 받기","acq",["안 함","함"],S.acq))+`<p>${n?`아직 <b>${n}가지</b> 사고가 남아요. ${S.rel?"B가 자료를 먼저 읽어 버릴 수 있어요.":S.acq?"A의 깃발이 자료보다 먼저 보일 수 있어요.":"양쪽 다 순서가 자유로워요."}`:"<b>사고 0가지.</b> 양쪽이 짝을 이뤄야 해요."}</p>`; },
       r:`C++에서는 memory_order_release와 acquire로 적어요. 따로 적지 않은 std::atomic은 더 강한 약속을 써요.`,
       scene:S=>{ const n=bad(S.rel,S.acq), a=core("A",-230,0,{text:"A",fs:30}), b=core("B",230,0,{text:"B",fs:30,m:"violet"}), g=part("parallel3Flag","g",0,0,{up:1,m:n?"bad":"green"}), B=[a,g,b]; if(S.rel) B.push(part("pad","w1",-105,0,{w:14,d:100,h:60,m:"green"})); if(S.acq) B.push(part("pad","w2",105,0,{w:14,d:100,h:60,m:"green"})); return {B,L:[under(a,S.rel?"내보내기 함":"약속 없음",{tone:S.rel?"ok":"mute"}),under(b,S.acq?"받기 함":"약속 없음",{tone:S.acq?"ok":"mute"}),above(g,n?`사고 ${n}가지`:"안전",{tone:n?"bad":"ok"})],W:[{p:[[-175,0,2],[-40,0,2]],arrow:1},{p:[[45,0,2],[175,0,2]],arrow:1}]}; }},
      {n:"컴파일러",k:"직접 해보기",h:"컴파일러도 순서를 바꿔요",
       b:`<p>compiler 앱의 최적화는 안 바뀌어 보이는 값을 <b>한 번만 읽기도</b> 해요. B는 <b>while (!ready) {}</b>로 기다려요.</p>`,
       c:S=>ctl(picks("ready의 종류","kind",["보통 변수","원자 변수"],S.kind))+`<p>${S.kind?"남이 바꿀 수 있다고 알려 줬으니 <b>매번 확인</b>해요. 기본 설정이면 순서 약속도 함께예요.":"처음에 false를 읽고 다시 안 읽게 바꿀 수 있어요. A가 올려도 <b>영원히 기다릴</b> 수 있어요."}</p>`,
       r:`C와 C++에서 이런 데이터 경쟁은 결과가 정해지지 않은 동작이에요. C의 volatile은 대신해 주지 않아요.`,
       scene:S=>{ const d=part("doc","src",-200,0,{w:90,d:28,h:110}), g=part("chip","cc",-40,0,{m:"sun",icon:"gear"}), b=core("B",120,0,{text:"B",fs:30,m:S.kind?"violet":"bad"}), f=part("parallel3Flag","g",260,0,{up:1}); return {B:[d,g,b,f],L:[under(d,"내 코드"),above(g,"컴파일러",{tone:"mute"}),under(b,S.kind?"깃발을 보고 출발":"혼자 빙빙",{tone:S.kind?"ok":"bad"}),above(f,"A가 올림",{tone:"ok"})],W:[{...link(d,g),arrow:1},{...link(g,b),arrow:1},{...link(f,b),tone:S.kind?"road":"cut",flow:S.kind?go2(1.2,"green",1):null}]}; }},
      {n:"약속의 값",k:"직접 해보기",h:"약속은 공짜가 아니에요",legend:"쓰기 1ns, 약속 한 번 추가 20ns로 둔 예시예요. 기계마다 달라요.",
       b:`<p>순서 약속은 CPU와 컴파일러의 <b>빨라지는 요령</b>을 막아요. 100만 번 쓰면서 몇 번마다 약속을 걸까요?</p>`,
       c:S=>{ const k=EVERY[S.e], t=time(k)/1e6; return ctl(range("몇 번 쓸 때마다","e",S.e,0,3,1,num(k)+"번마다","매번","1,000번마다"))+`<p>1ms + ${num(1e6/k)}번 × 20ns = <b>${num1(t)}ms</b>예요. ${k===1?"약속 없이 쓸 때의 21배예요.":k===10?"약속 없이 쓸 때의 3배예요.":"모아서 한 번 약속하면 부담이 작아요."}</p>`; },
       r:`그래서 보통은 값을 모아 놓고 마지막에 깃발 한 번으로 알려요. 약속을 빼서 아끼면 안 돼요.`,
       scene:S=>{ const B=chart(EVERY.map(k=>time(k)/1e6),{sp:125,w:76,d:76,unit:9,id:"tm",tone:i=>i===S.e?"sun":"acc"}); return {B,L:[above(B[S.e],`${num(EVERY[S.e])}번마다 ${num1(time(EVERY[S.e])/1e6)}ms`,{tone:"sun"})],V:[[0,0,240]]}; }},
      {n:"3장 되짚기",k:"직접 해보기",h:"무엇으로 지킬까요?",
       b:`<p>함께 쓰는 자료는 <b>원자 연산, 락, 순서 약속</b>으로 지켜요. 더 좋은 건 덜 함께 쓰는 거예요.</p>`,
       c:S=>{ const q=RECAP[S.q]; return ctl(picks("상황","q",["방문 수","계좌","준비 알림"],S.q)+GAP+picks("가장 어울리는 것","ans",RT,S.ans))+`<p><b>${q[0]}</b></p><p>${S.ans<0?"지켜야 할 것이 몇 곳인지, 순서가 중요한지 보세요.":(S.ans===q[1]?"맞아요. ":`‘${RT[q[1]]}’부터 떠올려요. `)+q[2]}</p>`; },
       r:`직접 순서 약속을 다루는 코드는 어려워요. 먼저 언어가 주는 락과 동시성 도구를 써요.`,
       scene:S=>{ const a=core("at",-200,0,{m:S.ans===0?"sun":"steel",icon:"bolt"}), l=part("parallel3Lock","lk",0,0,{w:76,d:34,h:96,m:S.ans===1?"sun":"steel"}), f=part("parallel3Flag","fg",200,0,{up:1,m:S.ans===2?"sun":"acc"}); return {B:[a,l,f],L:[under(a,RT[0]),under(l,RT[1]),under(f,RT[2]),...(S.ans>=0?[above([a,l,f][RECAP[S.q][1]],"정답",{tone:"ok"})]:[])],V:[[0,0,150]]}; }}
    ]};
})();
