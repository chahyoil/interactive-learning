"use strict";
/* ═════════ 5장 전용 부품 (이름은 kernel5로 시작) ═════════ */
ART.kernel5Lock=(w,d,h,o)=>{
  const m=mat(o,"sun"), locked=o.locked!==0, bh=h*.62;
  const arch=locked
    ?[[w*.28,d*.5,bh-2],[w*.28,d*.5,h*.91],[w*.4,d*.5,h],[w*.6,d*.5,h],[w*.72,d*.5,h*.91],[w*.72,d*.5,bh-2]]
    :[[w*.28,d*.5,bh-2],[w*.28,d*.5,h*.95],[w*.4,d*.5,h*1.04],[w*.6,d*.5,h*1.04],[w*.72,d*.5,h*.95],[w*.72,d*.5,bh+14]];
  let s=cube(4,8,0,w-8,d-16,bh,m)+onF(w*.16,bh*.18,w*.68,bh*.64,d-8,"rgba(255,255,255,.32)",'class="k"');
  s+=line(arch,"var(--outline)",7.5)+line(arch,o.st==="off"?"#9ba3ae":"#cfd8e3",3.6);
  const [lx,ly]=P(w*.82,d*.22,bh);
  s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" style="fill:${LED[o.st||(locked?"busy":"ok")]}"/>`;
  if(o.tag) s+=word(o.tag,"F",w*.5,d-8,bh*.5,o.fs||15,m===MAT.bad||m===MAT.acc||m===MAT.navy||m===MAT.violet?"#fff":"#1c2940");
  else s+=ico("key","F",w*.5,d-8,bh*.5,Math.min(w,bh)*.56,"#24304a",2.4);
  return s;
};
SIZE.kernel5Lock=[80,68,94];

ART.kernel5Bits=(w,d,h,o)=>{
  const bits=o.bits||[0,0,0,0,0,0,0,0], n=bits.length, bh=h*.58, span=(w-16)/n;
  let s=cube(0,0,0,w,d,bh,MAT.navy);
  for(let i=0;i<n;i++){
    const on=!!bits[i], hi=o.hi===i, sx=8+i*span+2, sw=Math.max(8,span-4), ch=on?h*.42:h*.15;
    const sm=hi?MAT[o.mark||"sun"]:on?MAT.acc:MAT.off;
    s+=cube(sx,d*.18,bh,sw,d*.64,ch,sm);
    s+=word(on?"1":"0","T",sx+sw/2,d*.5,bh+ch,13,on&&!hi?"#fff":"#1c2940",1);
    s+=word(String(i),"F",sx+sw/2,d,bh*.5,11,"#dbe5ef",1);
  }
  return s;
};
SIZE.kernel5Bits=[280,58,34];

ART.kernel5Node=(w,d,h,o)=>{
  const m=mat(o,"white"), dark=m===MAT.navy||m===MAT.acc||m===MAT.bad||m===MAT.violet||m===MAT.green;
  let s=cube(0,0,0,w,d,h,m)+onT(0,0,w,d*.3,h,o.st==="off"?"#959da7":(o.head||"var(--acc)"));
  s+=onT(w*.1,d*.42,w*.8,d*.12,h,dark?"rgba(255,255,255,.2)":"rgba(28,41,64,.12)");
  s+=onT(w*.1,d*.64,w*.58,d*.12,h,dark?"rgba(255,255,255,.16)":"rgba(28,41,64,.09)");
  if(o.pins){
    s+=onF(w*.08,h*.3,w*.14,h*.36,d,"#eeb04a",'class="k"')+onF(w*.78,h*.3,w*.14,h*.36,d,"#eeb04a",'class="k"');
  }
  if(o.tag) s+=word(o.tag,"T",w*.5,d*.62,h,o.fs||15,dark?"#fff":"#1c2940");
  if(o.sub) s+=word(o.sub,"F",w*.5,d,h*.5,o.sfs||14,dark?"#fff":"#23211d");
  return s;
};
SIZE.kernel5Node=[98,76,52];

/* ═════════ 5장 1: 스핀락 ═════════ */
const SPIN=(()=>{
  const CORES=[1,2,4,6,8,12,16];
  // 코어 n개가 스핀락 1개를 두고 다툴 때 평균 대기 시간(단위: 락 보유 시간 1)과 낭비 비율 모의실험
  const simWait=memo(n=>{
    const r=rng(17+n), hold=1, work=4.5, doneAt=seq(n,()=>0);
    let lockFree=0, waits=[], spinSum=0, workSum=0;
    for(let i=0;i<600;i++){
      let k=0; for(let j=1;j<n;j++) if(doneAt[j]<doneAt[k]) k=j;
      const arr=doneAt[k]+expo(r,work);
      const q=doneAt.filter(t=>t>arr-hold&&t<=lockFree).length;
      const bounce=n>1?0.09*Math.min(n-1,q+Math.max(0,n-2)*0.45):0;
      const start=Math.max(arr,lockFree), w=start-arr, dur=hold+bounce;
      lockFree=start+dur; doneAt[k]=lockFree;
      if(i>=80){ waits.push(w); spinSum+=w; workSum+=hold+work; }
    }
    const avg=mean(waits); return {avg,waste:spinSum/(spinSum+workSum)};
  });
  // 줄 없는 경쟁에서 락 해제 한 번에 생기는 캐시 무효화 신호와 당첨자 뽑기
  const UNQ=[2,4,8], winOf=(n,t)=>{ const r=rng(53+n*11+t*7); return Math.floor(r()*n); };
  return {
    id:"spin",title:"스핀락: 돌면서 기다리기",sub:"잠깐 쓰고 놓을 자물쇠는 제자리에서 빙글빙글 돌며 기다려요.",legend:SIM,
    key:"스핀락 spinlock 경쟁 큐 스핀락 qspinlock 인터럽트 irqsave 잠들기",
    init:()=>({step:0,useLock:0,val:10,runs:0,ci:2,uIdx:1,uTurn:0,qMode:1,qTurn:0,irqSafe:0,irqHit:0}),
    enter:S=>{ S.val=10; S.runs=0; S.uTurn=0; S.qTurn=0; S.irqHit=0; },
    acts:{
      incBoth:S=>{ S.runs++; S.val+=S.useLock?2:1; },
      resetVal:S=>{ S.val=10; S.runs=0; },
      unlockRace:S=>{ S.uTurn++; },
      stepQ:S=>{ S.qTurn=(S.qTurn+1)%4; },
      fireIrq:S=>{ S.irqHit=S.irqHit?0:1; }
    },
    goals:[["동시 수정과 값 유실",0],["짧게 돌며 기다리기",1],["코어 수와 대기 시간",2],["줄 없는 경쟁과 큐 스핀락",4],["인터럽트·잠들기 주의",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공유 값",String(S.val),1],["기대한 값",String(10+S.runs*2),0]];
      if(s===1) return [["락 주인","코어 0",0],["코어 1 상태","돌며 확인 중",1]];
      if(s===2){ const a=simWait(CORES[S.ci]); return [["코어 수",CORES[S.ci]+"개",0],["평균 대기",a.avg.toFixed(1)+"배",1],["헛도는 비율",pct(a.waste),a.waste>.4?1:0]]; }
      if(s===3){ const n=UNQ[S.uIdx]; return [["대기 코어",n+"개",0],["동시 캐시 신호",S.uTurn?n+"번 충돌":"대기 중",1]]; }
      if(s===4) return [["방식",S.qMode?"큐 스핀락":"줄 없는 경쟁",0],["해제 시 신호",S.qMode?"1번 (다음 코어만)":"4번 (모두 충돌)",1]];
      if(s===5) return [["로컬 인터럽트",S.irqSafe?"잠시 끔":"켜짐",0],["코어 0 상태",!S.irqHit?"락 보유 중":S.irqSafe?"무사히 완료":"영원히 멈춤!",1]];
      return [["락 보유 중 잠들기","금지",1],["다른 코어","헛돌며 정체",0]];
    },
    steps:[
      {n:"동시 수정",k:"직접 해보기",h:"두 코어가 한 칸을 같이 고치면요?",legend:EX,
       b:`<p>숫자 10을 두 코어가 동시에 읽고 1씩 더해요. 자물쇠가 없으면 한쪽 결과가 덮어씌워져요.</p>`,
       c:S=>ctl(picks("보호 방식","useLock",["자물쇠 없음","스핀락 사용"],S.useLock)+act("incBoth","두 코어 모두 +1 하기")+act("resetVal","10으로 되돌리기",1))+`<p>${!S.runs?"버튼을 눌러 두 코어가 동시에 +1을 해 보세요.":S.useLock?`순서대로 고쳐 <b>${S.val}</b>예요(기대 ${10+S.runs*2}).`:`둘 다 같은 숫자를 읽어 기대는 ${10+S.runs*2}인데 <b>${S.val}</b>만 남았어요.`}</p>`,
       r:`동시 수정과 자물쇠 기본은 운영체제 앱에서 다루고, 여기서는 커널 스핀락을 봐요.`,
       scene:S=>{
         const c0=part("chip","c0",-240,-105,{w:84,d:84,m:"acc",text:"코어 0",fs:15});
         const c1=part("chip","c1",-240,105,{w:84,d:84,m:S.useLock?"green":"sun",text:"코어 1",fs:15});
         const lk=part("kernel5Lock","lk",-30,0,{locked:S.useLock?1:0,m:S.useLock?"sun":"off",st:S.useLock?"ok":"off",tag:S.useLock?"잠금":"없음",fs:14});
         const mem=part("kernel5Node","mem",210,0,{w:116,d:86,h:60,m:S.runs&&!S.useLock?"bad":"white",head:S.runs&&!S.useLock?"var(--bad)":"var(--acc)",tag:"공유 칸",sub:String(S.val),sfs:22});
         return {B:[c0,c1,lk,mem],
           L:[above(c0,"코어 0"),under(c1,"코어 1"),under(lk,S.useLock?"한 번에 하나씩":"문 열림",{tone:S.useLock?"ok":"bad"}),above(mem,S.runs&&!S.useLock?"값 유실!":"값 "+S.val,{tone:S.runs&&!S.useLock?"bad":"sun"})],
           W:[{...link(c0,lk,{at:-135}),flow:go2(1.4,"acc",1)},{...link(c1,lk,{at:-135}),flow:go2(S.useLock?2.6:1.4,S.useLock?"green":"bad",1)},{...link(lk,mem),flow:go2(1.4,S.useLock?"green":"bad",1)}]};
       }},
      {n:"돌며 대기",k:"개념",h:"짧게 기다릴 땐 잠들지 않고 돌아요",legend:EX,
       b:`<p>잠깐 문이 잠겼을 때 집에 다녀오면 왕복 시간이 더 커요. 커널의 <b>스핀락(spinlock)</b>은 잠들지 않고 제자리에서 반복 확인하며 기다려요.</p><p>문맥을 바꾸는 비용보다 락을 쥐는 시간이 훨씬 짧을 때 알맞아요.</p>`,
       r:`스핀락은 보통 몇십~몇백 나노초처럼 아주 짧은 임계 구역에 써요.`,
       scene:()=>{
         const c0=part("chip","c0",-220,-90,{w:86,d:86,m:"acc",text:"코어 0",fs:15});
         const c1=part("chip","c1",-220,115,{w:86,d:86,m:"sun",icon:"loop",st:"busy"});
         const lk=part("kernel5Lock","lk",10,-20,{locked:1,m:"sun",st:"busy",tag:"보유:0",fs:13});
         const mem=part("kernel5Node","mem",225,-20,{w:106,d:82,h:56,tag:"자료",sub:"수정 중"});
         const ck=part("clock","ck",10,145,{w:64,d:64,h:76,t:.12});
         return {B:[c0,c1,lk,mem,ck],
           L:[above(c0,"락 쥐고 작업"),under(c1,"코어 1: 돌며 대기",{tone:"sun"}),above(lk,"스핀락",{tone:"sun"}),under(mem,"공유 자료"),under(ck,"아주 짧은 시간")],
           W:[{...link(c0,lk,{at:-100}),flow:go2(1.4,"acc",1)},{...link(lk,mem),flow:go2(1.5,"acc",1)},{...link(c1,lk,{at:-85}),tone:"sun",flow:go2(.9,"sun",2)}]};
       }},
      {n:"코어 늘리기",k:"직접 해보기",h:"코어가 많을수록 기다림이 불어나요",legend:SIM,
       b:`<p>코어 수를 늘려 보세요. 한 번에 코어 하나만 들어가니, 기다리는 코어가 늘수록 대기 시간과 헛도는 비율이 함께 커져요.</p>`,
       c:S=>{ const n=CORES[S.ci], a=simWait(n); return ctl(range("경쟁하는 코어 수","ci",S.ci,0,CORES.length-1,1,n+"개","1개","16개"))+`<p>코어 ${n}개일 때 평균 대기는 보유 시간의 <b>${a.avg.toFixed(1)}배</b>, 헛도는 비율은 <b>${pct(a.waste)}</b>예요. ${n<=2?"아직은 부딪힘이 적어 금방 들어가요.":n<=6?"줄이 서기 시작해 기다리는 시간이 눈에 띄어요.":"코어 대부분이 일 대신 락을 보며 헛돌고 있어요."}</p>`; },
       r:`작은 모형으로 계산한 예시예요. 실제 서버에서도 한 스핀락에 많은 코어가 몰리면 성능이 급격히 떨어져요.`,
       scene:S=>{
         const vals=CORES.map(n=>simWait(n).avg), mx=Math.max(...vals);
         const B=chart(vals,{x:-120,y:25,sp:62,w:42,d:62,unit:170/mx,id:"spw",lag:20,tone:i=>i===S.ci?"sun":vals[i]>4?"bad":"acc"});
         const lk=part("kernel5Lock","lk",-275,25,{locked:S.ci>0?1:0,m:S.ci>4?"bad":"sun",st:S.ci>4?"bad":"busy",tag:`${CORES[S.ci]}코어`,fs:13});
         return {B:[lk,...B],
           L:[above(lk,"단일 스핀락"),above(B[S.ci],`${CORES[S.ci]}코어 · ${vals[S.ci].toFixed(1)}배`,{tone:"sun",dy:-48}),under(B[0],"1개",{dy:84}),under(B[6],"16개")],
           W:[{...link(lk,B[0]),tone:S.ci>4?"bad":"road"}],V:[[250,25,185]]};
       }},
      {n:"줄 없는 경쟁",k:"직접 해보기",h:"줄이 없으면 한 번에 우르르 몰려요",legend:EX,
       b:`<p>단순한 스핀락은 문이 열리자마자 기다리던 코어가 모두 달려들어요. 한 코어만 이기고 나머지는 캐시 신호만 쏟아 낸 뒤 다시 기다려요.</p>`,
       c:S=>{ const n=UNQ[S.uIdx], w=winOf(n,S.uTurn); return ctl(picks("기다리는 코어 수","uIdx",UNQ.map(v=>v+"개"),S.uIdx)+GAP+act("unlockRace","락 놓아 보기"))+`<p>${!S.uTurn?"버튼을 눌러 락이 풀리는 순간을 보세요.":`코어 ${n}개가 한꺼번에 달려들어 <b>코어 ${w}</b>만 차지했어요. 나머지 ${n-1}개는 헛수고와 캐시 이동만 일으켰어요.`}</p>`; },
       r:`여러 코어가 같은 메모리 주소를 반복해 고치려 들면 캐시 일관성 통신이 폭증해요. 운 나쁜 코어는 계속 밀릴 수도 있어요.`,
       scene:S=>{
         const n=UNQ[S.uIdx], w=S.uTurn?winOf(n,S.uTurn):-1;
         const lk=part("kernel5Lock","lk",120,0,{locked:S.uTurn?1:0,m:n>=8?"bad":"sun",st:n>=8?"bad":"busy",tag:w>=0?"승자:"+w:"열림",fs:13});
         const cs=seq(n,i=>{ const col=Math.floor(i/4), rowI=i%4, cnt=Math.min(4,n-col*4); return part("chip","uc"+i,-240+col*120,(rowI-(cnt-1)/2)*96,{w:64,d:64,m:i===w?"green":"bad",st:i===w?"ok":"busy",text:"C"+i,fs:14}); });
         const br=part("bar","traf",290,0,{w:54,d:54,h:12+n*20,m:n>=8?"bad":"sun",grow:1});
         return {B:[...cs,lk,br],
           L:[under(lk,"공유 락 1개"),above(br,`버스 신호 ${n}배`,{tone:n>=8?"bad":"sun"}),{id:"u0",x:-200,y:-150,z:30,dy:-30,text:`${n}개 동시 돌진`,tone:"bad"}],
           W:[...cs.map((c,i)=>({...link(c,lk,{at:15}),tone:i===w?"acc":"bad",flow:go2(i===w?1.1:.85,i===w?"green":"bad",1)}))],V:[[290,0,185]]};
       }},
      {n:"번호표 줄",k:"직접 해보기",h:"번호표를 뽑으면 차례대로 받아요",legend:EX,
       b:`<p>리눅스의 <b>큐 스핀락(qspinlock)</b>은 번호표처럼 줄을 세워요. 각 코어는 자기 칸만 보다 앞사람이 톡 치면 들어가요.</p>`,
       c:S=>ctl(picks("대기 방식","qMode",["줄 없이 경쟁","큐 스핀락"],S.qMode)+GAP+act("stepQ","다음 코어로 넘기기"))+`<p>${S.qMode?`지금은 <b>코어 ${S.qTurn}</b>가 쥐고, 바로 뒤 <b>코어 ${(S.qTurn+1)%4}</b>만 깨울 준비를 해요. 앞뒤만 소통해 버스가 조용해요.`:`줄이 없으면 4개 코어 모두가 같은 자물쇠에 몰려들어 캐시 신호가 겹쳐요.`}</p>`,
       r:`순서가 공정해 굶는 코어가 줄고, 자기 칸만 보므로 버스 혼잡도 크게 낮아져요.`,
       scene:S=>{
         const lk=part("kernel5Lock","lk",-255,0,{locked:1,m:S.qMode?"acc":"bad",st:S.qMode?"ok":"busy",tag:"C"+S.qTurn,fs:15});
         if(S.qMode){
           const ns=seq(4,i=>{ const cid=(S.qTurn+i)%4; return part("kernel5Node","qn"+cid,-85+i*125,0,{w:88,d:70,h:46,m:i===0?"green":i===1?"sun":"white",head:i===0?"#3b8152":i===1?"var(--sun)":"var(--acc)",pins:1,tag:"코어 "+cid,sub:i===0?"보유 중":i+"번 대기",fs:14,sfs:12}); });
           return {B:[lk,...ns],
             L:[under(lk,"큐 스핀락"),above(ns[0],"지금 사용 중",{tone:"ok"}),under(ns[1],"다음 차례",{tone:"sun"}),above(ns[3],"줄 끝",{tone:"mute"})],
             W:[{...link(lk,ns[0]),flow:go2(1.4,"green",1)},...seq(3,i=>({...link(ns[i],ns[i+1]),tone:i===0?"sun":"road",flow:i===0?go2(1.5,"sun",1):null}))]};
         }
         const cs=seq(4,i=>part("chip","qn"+i,80,(i-1.5)*105,{w:72,d:72,m:i===S.qTurn?"green":"bad",text:"C"+i,fs:15}));
         return {B:[lk,...cs],
           L:[under(lk,"공유 락 1개"),above(cs[S.qTurn],"코어 "+S.qTurn+" 보유",{tone:"ok"}),under(cs[(S.qTurn+1)%4],"모두 같은 곳 확인",{tone:"bad"})],
           W:cs.map((c,i)=>({...link(c,lk,{at:-95}),tone:i===S.qTurn?"acc":"bad",flow:go2(.9,i===S.qTurn?"green":"bad",1)}))};
       }},
      {n:"인터럽트 함정",k:"직접 해보기",h:"인터럽트가 끼어들면요?",legend:EX,
       b:`<p>스핀락을 쥔 코어 0에 같은 락을 쓰는 <b>인터럽트 처리기</b>가 끼어들면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("락 잡는 방법","irqSafe",["그냥 spin_lock","IRQ 끄기 (irqsave)"],S.irqSafe)+GAP+act("fireIrq",S.irqHit?"원래대로":"인터럽트 울리기"))+`<p>${!S.irqHit?"인터럽트를 울려 코어 0의 변화를 확인해 보세요.":S.irqSafe?"로컬 IRQ를 꺼 두어 <b>락을 놓은 뒤</b> 안전하게 실행됐어요.":"같은 락을 기다리지만 원래 코드로 못 돌아가 <b>영원히 멈춰요.</b>"}</p>`,
       r:`인터럽트와 공유하는 스핀락은 spin_lock_irqsave로 현재 코어 IRQ를 끄고 잡아요.`,
       scene:S=>{
         const dead=S.irqHit&&!S.irqSafe;
         const c0=part("chip","c0",-210,15,{w:92,d:92,m:dead?"bad":"acc",st:dead?"bad":"ok",text:"코어 0",fs:15});
         const br=part("breaker","sw",-20,-105,{open:S.irqSafe?1:0});
         const lk=part("kernel5Lock","lk",185,15,{locked:S.irqHit&&S.irqSafe?0:1,m:dead?"bad":S.irqSafe?"green":"sun",st:dead?"bad":"ok",tag:dead?"교착!":S.irqSafe?"안전":"잠김",fs:14});
         const iq=part("edge","irq",-20,145,{w:84,d:68,h:86,m:S.irqHit?"bad":"steel",st:S.irqHit?"busy":"ok"});
         return {B:[c0,br,lk,iq],
           L:[under(c0,dead?"멈춤 (자기 교착)":"코어 0",{tone:dead?"bad":"mute"}),above(br,S.irqSafe?"IRQ 잠시 차단":"IRQ 열림",{tone:S.irqSafe?"ok":"sun"}),above(lk,dead?"절대 안 풀림":"공유 스핀락",{tone:dead?"bad":"sun"}),under(iq,S.irqHit?"인터럽트 도착!":"장치 인터럽트",{tone:S.irqHit?"bad":"mute"})],
           W:[{...link(c0,lk),tone:dead?"bad":"road",flow:dead?go2(.7,"bad",2):go2(1.6,"acc",1)},{...link(iq,c0,{turn:"x"}),tone:S.irqHit&&S.irqSafe?"cut":dead?"bad":"road",flow:S.irqHit&&!S.irqSafe?go2(.9,"bad",2):null}]};
       }},
      {n:"잠들기 금지",k:"개념",h:"스핀락을 쥔 채 잠들면 안 돼요",legend:EX,
       b:`<p>스핀락을 쥔 코드가 디스크를 기다리며 <b>잠들어 버리면</b>, 그 락을 기다리는 다른 코어들이 몇 밀리초 이상 CPU를 100% 태우며 헛돌아요.</p><p>심하면 잠든 작업을 깨워 줄 코어마저 같은 락에 막혀 멈춰요. 오래 걸리거나 잠들 수 있는 일은 다음 레슨의 자물쇠를 써요.</p>`,
       r:`리눅스 커널은 스핀락을 잡는 순간 선점을 꺼 두어, 다른 작업으로 실수 전환되는 일을 막아요.`,
       scene:()=>{
         const c0=part("chip","c0",-250,-85,{w:84,d:84,m:"off",st:"off",icon:"clock"});
         const db=part("db","disk",-250,115,{w:88,d:88,h:76,m:"violet",st:"busy"});
         const lk=part("kernel5Lock","lk",0,0,{locked:1,m:"bad",st:"bad",tag:"잠긴 채!",fs:13});
         const c1=part("chip","c1",220,-90,{w:80,d:80,m:"bad",st:"bad",icon:"loop"});
         const c2=part("chip","c2",220,95,{w:80,d:80,m:"bad",st:"bad",icon:"loop"});
         return {B:[c0,db,lk,c1,c2],
           L:[above(c0,"코어 0: 잠듦",{tone:"mute"}),under(db,"느린 디스크 대기"),under(lk,"풀리지 않는 락",{tone:"bad"}),above(c1,"코어 1: 100% 헛돎",{tone:"bad"}),under(c2,"코어 2: 100% 헛돎",{tone:"bad"})],
           W:[{...link(c0,db),flow:go2(3.2,"sun",1)},{...link(c0,lk,{at:-110}),tone:"cut"},{...link(c1,lk,{at:110}),tone:"bad",flow:go2(.8,"bad",2)},{...link(c2,lk,{at:110}),tone:"bad",flow:go2(.8,"bad",2)}]};
       }}
    ]
  };
})();

/* ═════════ 5장 2: 잠들며 기다리는 자물쇠 ═════════ */
const SLEEPLOCK=(()=>{
  const RW=[
    ["읽기 3명",3,0,"읽기끼리는 자료를 바꾸지 않아 <b>3명 모두 동시에</b> 들어가요."],
    ["읽기 2명 + 쓰기 1명",2,1,"읽기 2명이 먼저 들어가고, <b>쓰기 1명은 잠들며 기다려요.</b>"],
    ["쓰기 1명 + 읽기 2명",1,2,"쓰기 1명이 혼자 문을 잠그고, <b>읽기 2명은 끝날 때까지 잠들어요.</b>"],
    ["쓰기 2명",1,1,"쓰기는 한 번에 한 명뿐이에요. 나머지 쓰기 1명은 줄에서 잠들어요."]
  ];
  const CASES_PICK=[
    ["인터럽트 처리기가 숫자 1개 고치기",0,"잠들 수 없고 아주 짧은 구간이라 <b>스핀락</b>이 맞아요."],
    ["디스크에서 파일 정보를 읽어 고치기",1,"오래 걸리고 잠들 수 있는 작업이라 <b>뮤텍스</b>가 맞아요."],
    ["한정된 장치 통로 4개를 나눠 쓰기",2,"동시에 N개까지 허용하는 <b>세마포어</b>가 알맞아요."],
    ["설정을 수백 번 읽고 가끔 고치기",3,"읽기를 여럿 허용하는 <b>읽기/쓰기 락</b>이 효율적이에요."]
  ];
  const LOCKS=["스핀락","뮤텍스","세마포어","읽기/쓰기 락"];
  // 락 보유 시간(ms)에 따른 평균 대기 시간과 최대 대기 줄 모의실험 (초당 100회 요청)
  const simHold=memo(hold=>{
    const r=rng(23+hold), rate=0.1; // 0.1 req/ms = 100 req/s
    let t=0, free=0, waits=[], maxQ=0, qEnds=[];
    for(let i=0;i<1500;i++){
      t+=expo(r,1/rate);
      while(qEnds.length&&qEnds[0]<=t) qEnds.shift();
      const s=Math.max(t,free), e=s+hold; free=e; qEnds.push(e);
      if(i>=150){ waits.push(s-t); maxQ=Math.max(maxQ,qEnds.length-1); }
    }
    return {avg:mean(waits),maxQ,u:hold*rate};
  });
  return {
    id:"sleeplock",title:"잠들며 기다리는 자물쇠",sub:"오래 걸리는 일을 기다릴 때는 코어를 비워 두고 잠들어요.",legend:EX,
    key:"뮤텍스 mutex 세마포어 semaphore rwsem 읽기 쓰기 데드락 교착 잠들기",
    init:()=>({step:0,semN:3,semIn:1,rw:0,scIdx:0,myLock:0,dRule:0,dStep:0,hold:5}),
    enter:S=>{ S.semIn=1; S.dStep=0; },
    changed:(S,k)=>{ if(k==="dRule") S.dStep=0; if(k==="scIdx") S.myLock=0; },
    acts:{
      semAdd:S=>{ if(S.semIn<7) S.semIn++; },
      semSub:S=>{ if(S.semIn>0) S.semIn--; },
      stepD:S=>{ S.dStep=(S.dStep+1)%4; },
      resetD:S=>{ S.dStep=0; }
    },
    goals:[["잠들며 코어 양보하기",0],["세마포어 자리 계산",1],["뮤텍스의 소유권",2],["읽기·쓰기 나누기와 락 고르기",3],["교착 순서 규칙과 긴 락",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["대기 방식","잠들고 코어 양보",1],["코어 상태","다른 일 처리 중",0]];
      if(s===1){ const actv=Math.min(S.semN,S.semIn), wt=Math.max(0,S.semIn-S.semN); return [["남은 열쇠",Math.max(0,S.semN-S.semIn)+" / "+S.semN,1],["잠들어 대기",wt+"명",wt?1:0]]; }
      if(s===2) return [["자리 수","1개 고정",0],["풀 수 있는 쪽","잠근 주인만",1]];
      if(s===3) return [["동시 진입",RW[S.rw][1]+"명",1],["잠들어 대기",RW[S.rw][2]+"명",0]];
      if(s===4){ const ok=S.myLock===CASES_PICK[S.scIdx][1]; return [["고른 락",LOCKS[S.myLock],0],["판정",ok?"알맞아요!":"다시 골라 봐요",1]]; }
      if(s===5) return [["규칙",S.dRule?"순서 고정":"엇갈린 순서",0],["결과",S.dStep<3?S.dStep+"/3단계":S.dRule?"모두 완료":"교착 발생!",1]];
      const a=simHold(S.hold); return [["락 점유율",Math.min(999,Math.round(a.u*100))+"%",a.u>=.9?1:0],["평균 대기",ms(a.avg),1],["최대 대기 줄",a.maxQ+"개",0]];
    },
    steps:[
      {n:"잠들며 대기",k:"개념",h:"오래 걸리면 줄에 적고 잠들어요",
       b:`<p>맛집 앞에 서 있지 않고 대기 명단에 이름만 적고 쉬다 알림이 오면 들어가는 것과 같아요. <b>잠드는 락</b>을 기다리는 작업은 대기열에서 잠들어요.</p><p>그동안 CPU 코어는 놀지 않고 다른 작업 C를 실행해요.</p>`,
       r:`잠들고 깨어나는 전환 비용이 들기 때문에, 디스크 입출력처럼 락을 오래 쥐는 구간에서 빛을 발해요.`,
       scene:()=>{
         const core=part("chip","core",-240,-95,{w:90,d:90,m:"acc",text:"코어 0",fs:15});
         const tc=part("pack","tc",-240,115,{w:58,d:48,h:40,m:"green",text:"C",fs:18});
         const lk=part("kernel5Lock","lk",0,-25,{locked:1,m:"sun",tag:"A 보유",fs:13});
         const belt=part("belt","wq",10,145,{w:220,d:52,h:30});
         const tb=part("person","tb",10,145,{z:30,m:"off",h:46});
         const db=part("db","disk",240,-25,{w:92,d:92,h:82,m:"violet"});
         return {B:[core,tc,lk,belt,tb,db],
           L:[above(core,"코어는 작업 C 실행",{tone:"ok"}),under(tc,"일하는 작업 C"),above(lk,"잠드는 락",{tone:"sun"}),under(belt,"대기열 (작업 B 잠듦)"),under(db,"작업 A 디스크 대기")],
           W:[{...link(core,tc),flow:go2(1.2,"green",1)},{...link(lk,db),flow:go2(2.2,"sun",1)},{...link(belt,lk),tone:"mute"}]};
       }},
      {n:"세마포어",k:"직접 해보기",h:"세마포어는 자리 N개짜리 열쇠예요",
       b:`<p><b>세마포어(semaphore)</b>는 열쇠 N개를 나눠 주고, 열쇠가 다 떨어지면 다음 작업은 잠들어요.</p>`,
       c:S=>{ const actv=Math.min(S.semN,S.semIn), free=Math.max(0,S.semN-S.semIn), wt=Math.max(0,S.semIn-S.semN); return ctl(range("전체 열쇠 수 N","semN",S.semN,1,5,1,S.semN+"개","1개","5개")+range("들어온 작업 수","semIn",S.semIn,0,7,1,S.semIn+"명","0명","7명"))+`<p>남은 열쇠 <b>${free}개</b>, 진입 <b>${actv}명</b>. ${wt?`자리가 없어 <b>${wt}명</b>이 잠들어 기다려요.`:"아직 기다리는 작업이 없어요."}</p>`; },
       r:`단순 상호 배제엔 뮤텍스를, 자원 개수를 셀 땐 세마포어를 주로 써요.`,
       scene:S=>{
         const actv=Math.min(S.semN,S.semIn), free=Math.max(0,S.semN-S.semIn), wt=Math.max(0,S.semIn-S.semN);
         const bk=part("bucket","bk",-250,0,{n:free,max:5});
         const rm=part("pad","rm",30,-10,{w:220,d:150,h:10,text:"작업 공간"});
         const ins=seq(actv,i=>part("person","in"+i,-45+(i%3)*72,-45+Math.floor(i/3)*70,{z:10,m:"acc",h:46}));
         const wts=seq(wt,i=>part("person","wt"+i,245,-75+i*56,{m:"off",h:46}));
         return {B:[bk,rm,...ins,...wts],
           L:[under(bk,`남은 열쇠 ${free}개`,{tone:free?"sun":"bad"}),above(rm,`진입 ${actv} / ${S.semN}명`,{tone:"ok"}),...(wt?[{id:"wl",x:245,y:105,z:0,dy:26,text:`잠들어 대기 ${wt}명`,tone:"bad"}]:[])],
           W:[{...link(bk,rm),flow:actv?go2(1.6,"sun",1):null}]};
       }},
      {n:"뮤텍스",k:"개념",h:"뮤텍스는 주인이 정해진 한 명짜리 열쇠",
       b:`<p><b>뮤텍스(mutex)</b>는 자리가 딱 1개이고, <b>잠근 주인만</b> 열쇠를 풀 수 있어요. 세마포어와 달리 남이 실수로 열어 줄 수 없어요.</p><p>소유자가 분명해서 커널이 교착 검사나 우선순위 물려주기를 돕기 쉬워요.</p>`,
       r:`리눅스의 뮤텍스는 주인이 금방 풀 것 같으면 아주 잠깐 돌다(낙관적 스핀) 안 풀리면 잠드는 최적화도 써요.`,
       scene:()=>{
         const own=part("person","own",-235,-20,{m:"acc",h:60});
         const lk=part("kernel5Lock","lk",-30,-20,{locked:1,m:"acc",st:"ok",tag:"소유:A",fs:14});
         const sh=part("safe","rule",195,-95,{icon:"shield",m:"green"});
         const w1=part("person","w1",175,95,{m:"off",h:48});
         const w2=part("person","w2",255,95,{m:"off",h:48});
         return {B:[own,lk,sh,w1,w2],
           L:[under(own,"주인 A (잠금·해제)"),above(lk,"뮤텍스 (1명)",{tone:"sun"}),above(sh,"주인만 해제 가능",{tone:"ok"}),under(w1,"잠든 대기자 B·C")],
           W:[{...link(own,lk),flow:go2(1.4,"acc",1)},{...link(lk,sh,{at:80}),tone:"acc"},{...link(w1,lk,{turn:"y"}),tone:"cut"}]};
       }},
      {n:"읽기·쓰기",k:"직접 해보기",h:"읽기는 여럿이, 쓰기는 혼자만 써요",
       b:`<p>책을 읽는 사람은 여럿이 함께 봐도 괜찮지만, 내용을 고치는 동안엔 혼자 써야 해요. 이것이 <b>읽기/쓰기 세마포어(rwsem)</b>예요.</p>`,
       c:S=>ctl(picks("들어온 요청 조합","rw",RW.map(x=>x[0]),S.rw))+`<p>${RW[S.rw][3]}</p>`,
       r:`읽기가 끝없이 이어지면 쓰기가 굶을 수 있어, 커널 구현은 쓰기가 기다릴 때 새 읽기를 줄 뒤에 세워 공정성을 챙겨요.`,
       scene:S=>{
         const isW=S.rw>=2;
         const doc=part("kernel5Node","book",215,0,{w:106,d:86,h:58,m:isW?"sun":"white",head:isW?"var(--sun)":"var(--acc)",tag:"공유 자료",sub:isW?"쓰기 전용":"읽기 공유"});
         const lk=part("kernel5Lock","lk",0,0,{locked:1,m:isW?"sun":"green",st:"ok",tag:isW?"W 혼자":"R 공유",fs:13});
         const actN=RW[S.rw][1], wtN=RW[S.rw][2];
         const ps=[];
         for(let i=0;i<actN;i++) ps.push(part("person","a"+i,-235,-95+i*76,{m:isW?"sun":"green",h:48}));
         for(let i=0;i<wtN;i++) ps.push(part("person","b"+i,-235,95+i*62,{m:"off",h:48}));
         return {B:[...ps,lk,doc],
           L:[above(lk,isW?"쓰기 단독 잠금":"읽기 동시 허용",{tone:isW?"sun":"ok"}),under(doc,"보호 대상"),{id:"pa",x:-235,y:-120,z:48,dy:-26,text:`진입 ${actN}명`,tone:"ok"},...(wtN?[{id:"pb",x:-235,y:145,z:0,dy:36,text:`대기 ${wtN}명`,tone:"bad"}]:[])],
           W:[...seq(actN,i=>({...link(ps[i],lk,{at:-115}),flow:go2(1.4,isW?"sun":"green",1)})),...seq(wtN,i=>({...link(ps[actN+i],lk,{at:-115}),tone:"cut"})),{...link(lk,doc),flow:go2(1.4,isW?"sun":"green",1)}]};
       }},
      {n:"락 고르기",k:"직접 해보기",h:"상황에 딱 맞는 자물쇠를 골라요",
       b:`<p>잠들 수 있는지와 보유 시간에 따라 어울리는 자물쇠가 달라요. 상황에 맞는 락을 골라 보세요.</p>`,
       c:S=>{ const [,ans,why]=CASES_PICK[S.scIdx], ok=S.myLock===ans; return ctl(picks("커널 상황","scIdx",["인터럽트","디스크 파일","통로 4개","읽기 많은 설정"],S.scIdx)+picks("어느 락을 쓸까요?","myLock",LOCKS,S.myLock))+`<p class="${ok?"ok-msg":""}">${ok?"<b>맞아요!</b> ":"<b>아쉬워요.</b> "}${why}</p>`; },
       scene:S=>{
         const [,ans]=CASES_PICK[S.scIdx], ok=S.myLock===ans;
         const src=[part("edge","sc",-235,0,{m:"acc"}),part("db","sc",-235,0,{m:"violet"}),part("hub","sc",-235,0,{m:"sun"}),part("drawers","sc",-235,0,{w:110,d:62,h:104})][S.scIdx];
         const mid=S.myLock===2?part("bucket","ml",0,0,{n:4,max:4}):part("kernel5Lock","ml",0,0,{locked:1,m:ok?"green":"bad",st:ok?"ok":"bad",tag:LOCKS[S.myLock].slice(0,4),fs:13});
         const res=part("safe","rs",235,0,{m:ok?"green":"bad",icon:ok?"check":"x"});
         return {B:[src,mid,res],
           L:[under(src,["인터럽트","디스크 작업","장치 통로 4개","읽기 많은 설정"][S.scIdx]),above(mid,LOCKS[S.myLock],{tone:ok?"ok":"bad"}),under(res,ok?"잘 맞아요!":"어울리지 않아요",{tone:ok?"ok":"bad"})],
           W:[{...link(src,mid),flow:go2(1.4,"sun",1)},{...link(mid,res),tone:ok?"acc":"cut",flow:ok?go2(1.4,"green",1):null}]};
       }},
      {n:"교착과 순서",k:"직접 해보기",h:"서로 남의 열쇠를 기다리면 멈춰요",
       b:`<p>작업 둘이 자물쇠 A·B를 엇갈려 잡으면 서로 기다리다 멈추는 <b>교착(데드락)</b>이 생겨요.</p>`,
       c:S=>{ const msg=S.dRule?["둘 다 A → B 순서로 잠그기로 약속했어요.","작업 1이 A를 잡고, 작업 2는 A 앞에서 기다려요.","작업 1이 B까지 끝내고 둘 다 놓아요.","작업 2가 A·B를 차례로 잡아 <b>무사히 끝냈어요.</b>"]:["작업 1은 A→B, 작업 2는 B→A로 엇갈려 잡아요.","작업 1은 A, 작업 2는 B를 각자 손에 쥐었어요.","작업 1은 B를, 작업 2는 A를 기다리며 잠들어요.","서로 상대 열쇠를 기다리며 <b>교착 상태</b>예요."]; return ctl(picks("잠금 순서 규칙","dRule",["엇갈린 순서","순서 고정 (A→B)"],S.dRule)+GAP+act("stepD",S.dStep===3?"처음으로":"한 단계 진행 ("+(S.dStep+1)+"/3)"))+`<p>${msg[S.dStep]}</p>`; },
       r:`교착 기본은 운영체제 앱에서 다루고, 커널에선 잠금 순서 규칙과 lockdep으로 막아요.`,
       scene:S=>{
         const dead=!S.dRule&&S.dStep>=2;
         const t1=part("person","t1",-210,-105,{m:dead?"bad":"acc",h:52});
         const t2=part("person","t2",-210,115,{m:dead?"bad":"green",h:52});
         const la=part("kernel5Lock","la",145,-105,{locked:S.dStep>0&&!(S.dRule&&S.dStep===3)?1:0,m:dead?"bad":"sun",tag:"락 A",fs:14});
         const lb=part("kernel5Lock","lb",145,115,{locked:(S.dStep>=1&&!S.dRule)||(S.dRule&&S.dStep===2)?1:0,m:dead?"bad":"violet",tag:"락 B",fs:14});
         const W=[];
         if(S.dStep>=1&&!S.dRule){ W.push({...link(t1,la),tone:"acc",flow:go2(1.4,"acc",1)},{...link(t2,lb),tone:"acc",flow:go2(1.4,"green",1)}); }
         if(dead){ W.push({...link(t1,lb,{at:-20}),tone:"bad",arrow:1},{...link(t2,la,{at:-50}),tone:"bad",arrow:1}); }
         if(S.dRule&&S.dStep===1){ W.push({...link(t1,la),tone:"acc",flow:go2(1.3,"acc",1)},{...link(t2,la,{at:-40}),tone:"cut"}); }
         if(S.dRule&&S.dStep===2){ W.push({...link(t1,la),tone:"acc"},{...link(t1,lb,{at:-20}),tone:"acc",flow:go2(1.3,"acc",1)}); }
         if(S.dRule&&S.dStep===3){ W.push({...link(t2,la,{at:-40}),tone:"acc"},{...link(t2,lb),tone:"acc",flow:go2(1.2,"green",1)}); }
         return {B:[t1,t2,la,lb],
           L:[above(t1,"작업 1",{tone:dead?"bad":"mute"}),under(t2,"작업 2",{tone:dead?"bad":"mute"}),above(la,"자물쇠 A",{tone:dead?"bad":"sun"}),under(lb,"자물쇠 B",{tone:dead?"bad":"mute"})],W};
       }},
      {n:"긴 락의 대가",k:"직접 해보기",h:"자물쇠를 오래 쥐면 줄이 길어져요",legend:SIM,
       b:`<p>초당 100번 요청이 오는 뮤텍스예요. 락을 쥔 채 시간을 오래 끌면 대기 줄이 어떻게 변하는지 슬라이더로 확인해 보세요.</p>`,
       c:S=>{ const a=simHold(S.hold); return ctl(range("락을 쥐는 시간","hold",S.hold,1,12,1,S.hold+"ms","1ms","12ms"))+`<p>평균 대기는 <b>${ms(a.avg)}</b>, 가장 길 때 <b>${a.maxQ}개</b>가 줄 섰어요. ${S.hold<=6?"아직 여유가 있어 줄이 금방 빠져요.":S.hold<=9?"점유율이 높아져 대기 시간이 가파르게 뛰어요.":"들어오는 속도를 못 따라가 대기 줄이 끝없이 불어나요."}</p>`; },
       r:`그래서 커널 코드는 락 안에서 꼭 필요한 최소 작업만 하고, 준비와 정리는 락 밖으로 빼요.`,
       scene:S=>{
         const a=simHold(S.hold), qn=Math.min(10,Math.max(1,Math.round(a.maxQ/4)));
         const lk=part("kernel5Lock","lk",-230,0,{locked:1,m:S.hold>=10?"bad":S.hold>=7?"sun":"acc",st:S.hold>=10?"bad":S.hold>=7?"busy":"ok",tag:S.hold+"ms",fs:14});
         const belt=part("belt","bq",20,30,{w:280,d:58,h:32});
         const ps=seq(qn,i=>part("pack","qp"+i,-100+i*27,30,{z:32,w:24,d:34,h:24,m:S.hold>=10?"bad":S.hold>=7?"sun":"card"}));
         const br=part("bar","wb",260,0,{w:58,d:58,h:Math.min(185,Math.max(8,a.avg*1.4)),m:S.hold>=10?"bad":S.hold>=7?"sun":"acc",grow:1});
         return {B:[lk,belt,...ps,br],
           L:[under(lk,"뮤텍스"),above(belt,`최대 줄 ${a.maxQ}개`,{tone:S.hold>=10?"bad":"mute"}),above(br,`평균 ${ms(a.avg)}`,{tone:S.hold>=10?"bad":"sun"})],
           W:[{...link(lk,belt),flow:go2(S.hold>=10?3:1.4,S.hold>=10?"bad":"sun",1)}],V:[[260,0,195]]};
       }}
    ]
  };
})();

/* ═════════ 5장 3: 읽기 위주 자료를 위한 길 (seqlock & RCU) ═════════ */
const SEQRCU=(()=>{
  // 쓰기 빈도(100ms당 쓰기 횟수)에 따른 seqlock 평균 재시도 횟수 모의실험 (읽기 1ms, 쓰기 0.3ms)
  const WRATES=[0,5,15,30,50,75,100];
  const simSeq=memo(wr=>{
    if(wr===0) return {avg:0,mx:0};
    const r=rng(31+wr), lam=wr/100; // writes per ms
    let tot=0, mx=0;
    for(let i=0;i<1500;i++){
      let tries=0;
      while(tries<25){
        const inWrite=r()<Math.min(0.85,lam*0.3);
        const hitDuring=poisson(r,lam*1.0)>0;
        if(!inWrite&&!hitDuring) break;
        tries++;
      }
      tot+=tries; if(tries>mx) mx=tries;
    }
    return {avg:tot/1500,mx};
  });
  const RCU_PH=[
    ["1. 새 판 복사","쓰기 쪽이 옛 판 v1은 건드리지 않고 옆에 <b>새 판 v2</b>를 만들어 고쳐요. 기존 독자들은 v1을 방해 없이 읽어요."],
    ["2. 포인터 교체","이정표(포인터)를 <b>단 한 번의 동작</b>으로 v2로 돌려요. 이제 새로 오는 독자는 v2로, 기존 독자는 v1을 마저 읽어요."],
    ["3. 유예 대기","옛 판 v1을 보고 있던 기존 독자들이 모두 빠져나올 때까지 기다려요. 이 시간이 <b>유예 기간</b>이에요."],
    ["4. 옛 판 비우기","v1을 보는 코어가 0개가 됐어요. 이제 옛 판 v1 메모리를 안전하게 비워도 아무도 다치지 않아요."]
  ];
  const FIT=[
    ["라우팅 표 조회 (읽기 99.9%)",98,2,"RCU","읽기가 압도적으로 많아 잠금 없는 <b>RCU</b>가 딱 맞아요."],
    ["시스템 시각 읽기 (숫자 몇 개)",95,5,"seqlock","데이터가 작고 자주 갱신되어 복사 없는 <b>seqlock</b>이 좋아요."],
    ["잔액 장부처럼 쓰기가 절반",50,50,"일반 락","쓰기가 잦으면 복사·재시도가 낭비라 <b>뮤텍스·스핀락</b>을 써요."],
    ["읽기 도중 잠들어야 하는 작업",90,10,"rwsem","기본 RCU 읽기 구간에서는 잠들 수 없어 <b>읽기/쓰기 세마포어</b>를 써요."]
  ];
  return {
    id:"seqrcu",title:"읽기 위주 자료를 위한 길",sub:"읽는 쪽이 훨씬 많을 때는 잠그지 않고 읽는 영리한 길을 써요.",legend:SIM,
    key:"seqlock 시퀀스락 RCU 유예 기간 grace period 포인터 교체 읽기 위주",
    init:()=>({step:0,seqClash:0,seqNum:4,seqReads:0,seqRetry:0,wIdx:2,rcuPh:0,gpTick:0,gpSlow:0,fit:0}),
    enter:S=>{ S.seqNum=4; S.seqReads=0; S.seqRetry=0; S.rcuPh=0; S.gpTick=0; },
    changed:(S,k)=>{ if(k==="gpSlow") S.gpTick=0; },
    acts:{
      trySeq:S=>{ S.seqReads++; if(S.seqClash){ S.seqNum+=2; S.seqRetry++; } },
      resetSeq:S=>{ S.seqNum=4; S.seqReads=0; S.seqRetry=0; },
      nextRcu:S=>{ S.rcuPh=(S.rcuPh+1)%4; },
      tickGp:S=>{ const lim=S.gpSlow?5:3; if(S.gpTick<lim) S.gpTick++; else S.gpTick=0; },
      resetGp:S=>{ S.gpTick=0; }
    },
    goals:[["읽기 위주 잠금의 비용",0],["seqlock 번호 확인과 재시도",1],["쓰기 빈도와 재시도 폭증",2],["RCU 옛 판·새 판 교체",3],["유예 기간과 알맞은 쓰임",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["읽기 비율","99%",0],["문제","읽기끼리도 캐시 충돌",1]];
      if(s===1) return [["현재 번호",String(S.seqNum)+(S.seqClash?" (갱신됨)":" (짝수)"),0],["읽기 시도",S.seqReads+"번",0],["재시도",S.seqRetry+"번",S.seqRetry?1:0]];
      if(s===2){ const a=simSeq(WRATES[S.wIdx]); return [["쓰기 빈도",WRATES[S.wIdx]+"회/100ms",0],["평균 재시도",a.avg.toFixed(2)+"회",1]]; }
      if(s===3) return [["읽는 쪽 락","0개 (잠금 없음)",1],["쓰기 방식","복사 후 교체",0]];
      if(s===4) return [["단계",(S.rcuPh+1)+" / 4",0],["이정표 방향",S.rcuPh===0?"옛 판 v1":"새 판 v2",1]];
      if(s===5){ const lim=S.gpSlow?5:3, doneC=S.gpTick>=lim; return [["진행 박자",S.gpTick+" / "+lim,0],["옛 판 해제",doneC?"지금 안전!":"기다리는 중",1]]; }
      return [["추천 도구",FIT[S.fit][3],1],["읽기 / 쓰기",`${FIT[S.fit][1]}% / ${FIT[S.fit][2]}%`,0]];
    },
    steps:[
      {n:"읽기 위주",k:"개념",h:"읽는 쪽이 99%라면 잠그기가 아까워요",legend:EX,
       b:`<p>도서관 시간표는 하루 한 번 바뀌지만 천 명이 들여다봐요. 일반 읽기/쓰기 락도 읽을 때마다 ‘읽는 사람 수’ 칸을 고쳐 써서 코어끼리 캐시가 부딪혀요.</p><p>그래서 커널은 <b>읽는 쪽이 자물쇠를 안 잡는</b> 두 가지 길을 써요.</p>`,
       r:`읽기가 압도적인 자료에서 읽기 잠금 비용만 없애도 멀티코어 성능이 크게 올라가요.`,
       scene:()=>{
         const rs=seq(4,i=>part("chip","r"+i,-245,-140+i*92,{w:68,d:68,m:"green",text:"읽기",fs:13}));
         const lk=part("kernel5Lock","lk",-10,0,{locked:1,m:"bad",st:"busy",tag:"카운터",fs:12});
         const nd=part("kernel5Node","nd",220,-40,{w:106,d:82,h:56,tag:"시간표",sub:"읽기 99%"});
         const wr=part("chip","wr",220,125,{w:76,d:76,m:"sun",text:"쓰기",fs:14});
         return {B:[...rs,lk,nd,wr],
           L:[above(lk,"읽기 수 +1/-1 충돌",{tone:"bad"}),above(nd,"공유 자료"),under(wr,"가끔 쓰기 1%")],
           W:[...rs.map(r=>({...link(r,lk,{at:-125}),flow:go2(1.1,"bad",1)})),{...link(lk,nd),flow:go2(1.4,"green",1)},{...link(wr,nd),tone:"sun"}]};
       }},
      {n:"seqlock 원리",k:"직접 해보기",h:"번호표를 앞뒤로 확인해요",legend:EX,
       b:`<p><b>seqlock</b>은 쓰기 중 홀수, 끝나면 짝수로 올려요. 앞뒤가 같은 짝수일 때만 믿어요.</p>`,
       c:S=>ctl(picks("쓰기 상황","seqClash",["조용함 (짝수)","쓰기 끼어듦"],S.seqClash)+GAP+act("trySeq","자료 읽어 보기")+act("resetSeq","초기화",1))+`<p>${!S.seqReads?"버튼을 눌러 앞뒤 번호를 확인해 보세요.":S.seqClash?`${S.seqNum-2}→<b>${S.seqNum}</b>로 바뀌었어요. <b>다시 읽어요.</b>`:`앞뒤 모두 짝수 <b>${S.seqNum}</b>예요. 잠금 없이 읽었어요.`}</p>`,
       r:`쓰기가 기다리지 않아 시간 값처럼 작고 빠르게 갱신하는 곳에 써요.`,
       scene:S=>{
         const bad=S.seqClash&&S.seqReads>0;
         const rd=part("chip","rd",-235,-30,{w:86,d:86,m:bad?"sun":"green",icon:bad?"loop":undefined,text:bad?undefined:"읽기",fs:15});
         const nd=part("kernel5Node","nd",0,-30,{w:116,d:86,h:60,m:bad?"bad":"white",head:bad?"var(--bad)":"#3b8152",tag:"seq = "+S.seqNum,sub:S.seqClash?"쓰기 겹침":"짝수 안정",fs:15,sfs:13});
         const wr=part("chip","wr",235,-30,{w:84,d:84,m:S.seqClash?"sun":"steel",st:S.seqClash?"busy":"off",text:"쓰기",fs:15});
         const br=part("bar","rt",0,130,{w:70,d:50,h:10+Math.min(120,S.seqRetry*22),m:S.seqRetry?"bad":"acc",grow:1});
         return {B:[rd,nd,wr,br],
           L:[above(rd,bad?"불일치 → 재시도!":"앞뒤 번호 확인",{tone:bad?"bad":"ok"}),above(nd,`번호 ${S.seqNum}`,{tone:bad?"bad":"sun"}),above(wr,S.seqClash?"번호 +1 수정 중":"쉬는 중",{tone:S.seqClash?"sun":"mute"}),under(br,`누적 재시도 ${S.seqRetry}회`,{tone:S.seqRetry?"bad":"mute"})],
           W:[{...link(rd,nd),tone:bad?"bad":"acc",flow:go2(bad?.8:1.5,bad?"bad":"green",bad?2:1)},{...link(wr,nd),tone:S.seqClash?"sun":"mute",flow:S.seqClash?go2(1.2,"sun",1):null}]};
       }},
      {n:"쓰기 빈도",k:"직접 해보기",h:"쓰기가 잦아지면 재시도가 치솟아요",legend:SIM,
       b:`<p>쓰기 빈도 슬라이더를 올려 보세요. 읽는 도중에 쓰기가 자주 끼어들면 읽는 쪽은 끝없이 처음부터 다시 읽어야 해요.</p>`,
       c:S=>{ const wr=WRATES[S.wIdx], a=simSeq(wr); return ctl(range("쓰기 빈도","wIdx",S.wIdx,0,WRATES.length-1,1,wr+"회/100ms","거의 없음","매우 잦음"))+`<p>읽기 한 번당 평균 <b>${a.avg.toFixed(2)}회</b> 다시 읽어요(최대 ${a.mx}회). ${wr<=15?"쓰기가 드물어 거의 한 번에 성공해요.":wr<=50?"재시도가 슬슬 쌓여 읽기 지연이 커져요.":"쓰기가 너무 잦아 seqlock 대신 다른 락을 써야 해요."}</p>`; },
       r:`읽기 1ms, 쓰기 0.3ms로 가정한 작은 모형이에요. 쓰기가 많은 자료에 seqlock을 쓰면 읽기가 굶을 수 있어요.`,
       scene:S=>{
         const vals=WRATES.map(w=>simSeq(w).avg), mx=Math.max(1,...vals);
         const B=chart(vals,{x:-125,y:20,sp:64,w:44,d:62,unit:165/mx,id:"sqb",lag:20,tone:i=>i===S.wIdx?"sun":vals[i]>1.5?"bad":"acc"});
         const rd=part("chip","rd",-275,20,{w:76,d:76,m:vals[S.wIdx]>1.5?"bad":"green",st:vals[S.wIdx]>1.5?"bad":"ok",icon:"loop"});
         return {B:[rd,...B],
           L:[above(rd,"읽기 코어"),above(B[S.wIdx],`${WRATES[S.wIdx]}회 → ${vals[S.wIdx].toFixed(2)}회`,{tone:"sun",dy:-50}),under(B[0],"0회",{dy:84}),under(B[6],"100회")],
           W:[{...link(rd,B[0]),tone:vals[S.wIdx]>1.5?"bad":"road"}],V:[[255,20,185]]};
       }},
      {n:"RCU 생각",k:"개념",h:"옛 판을 찢지 말고 옆에 새 판을 만들어요",legend:EX,
       b:`<p>메뉴판 가격을 고칠 때 손님 손에서 뺏지 않고, <b>새 메뉴판</b>을 따로 만든 뒤 입구 안내만 바꿔 걸어요. 이것이 <b>RCU(Read-Copy-Update)</b>예요.</p><p>읽는 쪽은 잠금도 재시도도 없이 한 번에 쭉 읽고 나가요.</p>`,
       r:`RCU는 메모리를 잠시 두 배 쓰고 쓰기 쪽이 조금 복잡해지는 대신, 읽기를 거의 공짜로 만들어요.`,
       scene:()=>{
         const ptr=part("hub","ptr",-185,0,{w:92,d:82,h:34,icon:"link",m:"acc"});
         const v1=part("kernel5Node","v1",50,-115,{w:112,d:84,h:56,m:"white",head:"#5b6c8a",tag:"옛 판 v1",sub:"읽기 진행 중"});
         const v2=part("kernel5Node","v2",50,115,{w:112,d:84,h:56,m:"sun",head:"var(--sun-d)",tag:"새 판 v2",sub:"복사·수정"});
         const r1=part("person","r1",245,-115,{m:"green",h:52});
         const wr=part("chip","wr",245,115,{w:80,d:80,m:"sun",text:"쓰기",fs:15});
         return {B:[ptr,v1,v2,r1,wr],
           L:[under(ptr,"현재 포인터"),above(v1,"옛 판 v1 (유지)"),under(v2,"새 판 v2 준비",{tone:"sun"}),above(r1,"잠금 없이 읽기",{tone:"ok"}),under(wr,"쓰기 코어")],
           W:[{...link(ptr,v1,{at:-70}),tone:"acc",flow:go2(1.4,"green",1)},{...link(r1,v1),flow:go2(1.4,"green",1)},{...link(wr,v2),flow:go2(1.4,"sun",1)}]};
       }},
      {n:"판 바꿔 끼우기",k:"직접 해보기",h:"옛 판에서 새 판으로 한 걸음씩 바꿔요",legend:EX,
       b:`<p>포인터를 바꾸는 순간 새 독자는 새 판으로 가고, 옛 판을 보던 독자는 끝까지 안전하게 읽어요. 4단계를 차례로 눌러 보세요.</p>`,
       c:S=>ctl(picks("교체 단계","rcuPh",["1. 복사","2. 교체","3. 대기","4. 비우기"],S.rcuPh)+GAP+act("nextRcu",S.rcuPh===3?"1단계로 돌아가기":"다음 단계로 →"))+`<p>${RCU_PH[S.rcuPh][1]}</p>`,
       scene:S=>{
         const ph=S.rcuPh;
         const ptr=part("hub","ptr",-235,0,{w:92,d:82,h:34,icon:"link",m:"acc"});
         const v1=part("kernel5Node","v1",35,-115,{w:114,d:82,h:54,m:ph===3?"off":"white",st:ph===3?"off":"ok",head:ph===3?"#8c949f":"#5b6c8a",tag:"옛 판 v1",sub:ph===3?"해제됨":ph===2?"독자 0명":"독자 읽는 중"});
         const v2=part("kernel5Node","v2",35,115,{w:114,d:82,h:54,m:ph===0?"sun":"acc",head:ph===0?"var(--sun-d)":"var(--acc-d)",tag:"새 판 v2",sub:ph===0?"작성 중":"현재 판"});
         const rOld=part("person","ro",235,-115,{m:ph<2?"green":"off",h:50});
         const rNew=part("person","rn",235,115,{m:ph>=1?"acc":"off",h:50});
         const W=[ph===0?{...link(ptr,v1,{at:-100}),tone:"acc",flow:go2(1.3,"green",1)}:{...link(ptr,v2,{at:-100}),tone:"sun",flow:go2(1.2,"sun",1)}];
         if(ph<2) W.push({...link(rOld,v1),flow:go2(1.5,"green",1)});
         if(ph>=1) W.push({...link(rNew,v2),flow:go2(1.3,"acc",1)});
         return {B:[ptr,v1,v2,rOld,rNew],
           L:[under(ptr,ph===0?"포인터 → v1":"포인터 → v2",{tone:ph===0?"mute":"sun"}),above(v1,["옛 판 사용 중","옛 독자 마무리","비울 준비 끝","메모리 해제!"][ph],{tone:ph===3?"ok":"mute"}),under(v2,ph===0?"새 판 만드는 중":"새 독자 진입",{tone:ph===0?"sun":"ok"}),above(rOld,ph<2?"옛 독자":"읽기 끝",{tone:ph<2?"ok":"mute"}),under(rNew,ph>=1?"새 독자":"대기")],W};
       }},
      {n:"유예 기간",k:"직접 해보기",h:"옛 판을 보던 코어가 다 나올 때까지 기다려요",legend:EX,
       b:`<p>옛 판을 보던 코어가 다 빠져나올 때까지 기다리는 시간을 <b>유예 기간(grace period)</b>이라고 해요.</p>`,
       c:S=>{ const lim=S.gpSlow?5:3, rem=[Math.max(0,1-S.gpTick),Math.max(0,2-S.gpTick),Math.max(0,lim-S.gpTick)], doneC=rem.every(x=>x===0); return ctl(picks("코어 2 읽기 길이","gpSlow",["보통 (3박자)","오래 붙잡음 (5박자)"],S.gpSlow)+GAP+act("tickGp",doneC?"처음으로":"한 박자 진행"))+`<p>${doneC?"세 코어 모두 끝났어요. <b>유예 기간이 끝나</b> 옛 판을 비워도 안전해요.":`코어 ${rem.map((v,i)=>v>0?i:null).filter(v=>v!==null).join(", ")}이 아직 읽는 중이라 비울 수 없어요.`}</p>`; },
       r:`기본 RCU 읽기 구간에서 잠들지 않아야 유예 기간이 빨리 끝나요.`,
       scene:S=>{
         const lim=S.gpSlow?5:3, rem=[Math.max(0,1-S.gpTick),Math.max(0,2-S.gpTick),Math.max(0,lim-S.gpTick)], doneC=rem.every(x=>x===0);
         const cs=seq(3,i=>part("chip","gc"+i,-225,(i-1)*125,{w:76,d:76,m:rem[i]>0?(i===2&&S.gpSlow?"bad":"sun"):"green",st:rem[i]>0?"busy":"ok",text:"C"+i,fs:15}));
         const v1=part("kernel5Node","v1",40,0,{w:116,d:86,h:58,m:doneC?"off":"white",st:doneC?"off":"ok",head:doneC?"#3b8152":"var(--sun)",tag:"옛 판 v1",sub:doneC?"해제 안전!":"유예 대기"});
         const ck=part("clock","ck",235,0,{t:Math.min(1,S.gpTick/lim),st:doneC?"ok":S.gpSlow?"bad":"busy"});
         return {B:[...cs,v1,ck],
           L:[...cs.map((c,i)=>above(c,rem[i]?`남은 ${rem[i]}박자`:"통과!",{tone:rem[i]?"sun":"ok"})),under(v1,doneC?"지금 비워도 안전":"아직 못 비워요",{tone:doneC?"ok":"bad"}),above(ck,`${S.gpTick}/${lim}박자`)],
           W:cs.map((c,i)=>({...link(c,v1,{at:-95}),tone:rem[i]?"sun":"mute",flow:rem[i]?go2(1.3,i===2&&S.gpSlow?"bad":"sun",1):null}))};
       }},
      {n:"어디에 쓸까",k:"직접 해보기",h:"읽기와 쓰기 비율에 따라 골라요",legend:EX,
       b:`<p>RCU와 seqlock은 만능이 아니에요. 읽기 비율, 자료 크기, 읽기 중 잠들기 필요 여부에 따라 어울리는 자리가 달라요.</p>`,
       c:S=>ctl(picks("커널 작업 고르기","fit",["라우팅 표","시스템 시각","잔액 장부","잠드는 읽기"],S.fit))+`<p>추천: <b>${FIT[S.fit][3]}</b>. ${FIT[S.fit][4]}</p>`,
       r:`리눅스 네트워크 경로 표, 파일 경로 캐시(dcache)처럼 읽기가 압도적인 곳에 RCU가 널리 쓰여요.`,
       scene:S=>{
         const [,rp,wp,tool]=FIT[S.fit];
         const src=[part("hub","fw",-235,0,{icon:"split",m:"acc"}),part("clock","fw",-235,0,{t:.35}),part("db","fw",-235,0,{m:"violet"}),part("drawers","fw",-235,0,{w:110,d:62,h:104})][S.fit];
         const rb=part("bar","rb",-30,-55,{w:54,d:54,h:Math.max(10,rp*1.7),m:"green",grow:1});
         const wb=part("bar","wb",-30,75,{w:54,d:54,h:Math.max(10,wp*1.7),m:"sun",grow:1});
         const rec=S.fit>=2?part("kernel5Lock","rec",210,0,{locked:1,m:"acc",tag:tool,fs:13}):part("kernel5Node","rec",210,0,{w:116,d:86,h:60,m:"acc",tag:tool,sub:"읽기 무잠금"});
         return {B:[src,rb,wb,rec],
           L:[under(src,["라우팅 표","시스템 시각","잔액 장부","잠드는 읽기"][S.fit]),above(rb,`읽기 ${rp}%`,{tone:"ok"}),under(wb,`쓰기 ${wp}%`,{tone:"sun"}),above(rec,"추천: "+tool,{tone:"sun"})],
           W:[link(src,rb),{...link(rb,rec,{at:90}),flow:go2(1.4,"green",1)}],V:[[-30,-55,180]]};
       }}
    ]
  };
})();

/* ═════════ 5장 4: 코어마다 따로 가진 값 (per-CPU) ═════════ */
const PERCPU=(()=>{
  const NC=[1,2,4,8,16];
  // 공유 카운터 vs per-CPU 카운터 처리량 모형 (단위: 초당 백만 회 예시)
  const simPerf=memo(n=>{
    const shared=10/(1+0.48*(n-1)+0.06*(n-1)*(n-1));
    const percpu=10*n*0.96;
    return {shared,percpu,ratio:percpu/shared};
  });
  return {
    id:"percpu",title:"코어마다 따로 가진 값",sub:"함께 쓰는 칸을 없애고 코어마다 자기 칸을 주면 부딪힘이 사라져요.",legend:EX,
    key:"per-CPU 변수 캐시 바운싱 cpumask 비트마스크 선점 금지 카운터 합치기",
    init:()=>({step:0,cnt:[2,3,1,4],pickC:0,vals:[15,20,10,25],scan:0,mask:[1,0,1,1,0,1,0,0],migSafe:0,migRun:0,pIdx:3}),
    enter:S=>{ S.scan=0; S.migRun=0; },
    changed:(S,k)=>{ if(k==="migSafe") S.migRun=0; if(k==="valCur") S.vals[S.pickC]=S.valCur; },
    acts:{
      bump:(S,txt)=>{ const i=Number(txt.replace(/\D/g,"")); if(i>=0&&i<4) S.cnt[i]++; },
      resetPc:S=>{ S.cnt=[0,0,0,0]; },
      scanNext:S=>{ S.scan=(S.scan+1)%5; },
      resetScan:S=>{ S.scan=0; },
      toggleCpu:(S,txt)=>{ const i=Number(txt.replace(/\D/g,"")); if(i>=0&&i<8) S.mask[i]=S.mask[i]?0:1; },
      evenCpu:S=>{ S.mask=[1,0,1,0,1,0,1,0]; },
      runMig:S=>{ S.migRun=S.migRun?0:1; }
    },
    goals:[["공유 카운터의 캐시 충돌",0],["코어별 칸과 합계 계산",1],["읽는 순간의 어림 오차",3],["cpumask 비트마스크 조작",4],["선점 금지와 성능 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공유 칸","1개",0],["캐시 이동","코어마다 왕복",1]];
      if(s===1) return [["코어별 합",String(S.cnt.reduce((a,b)=>a+b,0)),1],["부딪힘","0회",0]];
      if(s===2){ const sum=S.vals.reduce((a,b)=>a+b,0); return [["선택 코어","코어 "+S.pickC,0],["전체 합계",sum+"회",1]]; }
      if(s===3){ const base=[10,12,8,15], seen=base.slice(0,S.scan).reduce((a,b)=>a+b,0), real=S.scan>=2?48:45; return [["읽은 합계",seen+"회",1],["실제 전체",real+"회",0]]; }
      if(s===4){ const on=S.mask.reduce((a,b)=>a+b,0), hex=S.mask.reduce((a,b,i)=>a+(b<<i),0).toString(16).toUpperCase().padStart(2,"0"); return [["켜진 코어",on+"개",1],["16진수","0x"+hex,0]]; }
      if(s===5) return [["선점 보호",S.migSafe?"켜짐 (고정)":"없음",0],["결과",!S.migRun?"대기 중":S.migSafe?"자기 칸에 안전 기록":"다른 코어 칸 충돌!",1]];
      const n=NC[S.pIdx], a=simPerf(n); return [["코어 수",n+"개",0],["per-CPU 우세",num1(a.ratio)+"배",1]];
    },
    steps:[
      {n:"공유 충돌",k:"개념",h:"하나를 같이 고치면 캐시가 왔다 갔다 해요",
       b:`<p>네 사람이 공책 한 권을 서로 뺏어 가며 숫자를 더하는 모습과 같아요. 원자적 명령을 써도 메모리 한 줄이 코어 캐시 사이를 계속 옮겨 다녀요.</p><p>이런 <b>캐시 라인 바운싱</b> 때문에 코어가 늘수록 오히려 느려지기도 해요.</p>`,
       r:`패킷 수나 통계 카운터처럼 아주 자주 올리는 값에 공유 변수 하나를 쓰면 병목이 생겨요.`,
       scene:()=>{
         const cs=seq(4,i=>part("chip","sc"+i,-235,-145+i*96,{w:68,d:68,m:"sun",st:"busy",text:"C"+i,fs:14}));
         const mem=part("kernel5Node","sm",165,0,{w:126,d:92,h:62,m:"bad",head:"var(--bad-d)",tag:"공유 카운터",sub:"캐시 왕복!"});
         return {B:[...cs,mem],
           L:[{id:"c0l",x:-235,y:-160,z:30,dy:-30,text:"4코어 동시 +1",tone:"bad"},above(mem,"한 칸에 몰림",{tone:"bad"})],
           W:cs.map(c=>({...link(c,mem,{at:-20}),tone:"bad",flow:go2(.9,"bad",1)}))};
       }},
      {n:"코어별 칸",k:"직접 해보기",h:"코어마다 자기 공책을 하나씩 나눠 줘요",
       b:`<p><b>per-CPU 변수</b>는 코어마다 자기 전용 칸을 줘요. 각자 자기 칸만 고치니 서로 부딪힐 일이 없어요.</p>`,
       c:S=>ctl(chips("어느 코어에서 +1 할까요?","bump",["C0","C1","C2","C3"])+GAP+act("resetPc","0으로 비우기",1))+`<p>지금 각 칸은 <b>[${S.cnt.join(", ")}]</b>예요. 자물쇠 없이도 코어끼리 길이 전혀 겹치지 않아요.</p>`,
       r:`커널은 각 코어의 칸이 같은 캐시 라인에 섞이지 않게 간격을 맞춰 배치해요.`,
       scene:S=>{
         const cs=seq(4,i=>part("chip","pc"+i,-195,-145+i*96,{w:68,d:68,m:"acc",text:"C"+i,fs:14}));
         const ns=seq(4,i=>part("kernel5Node","pn"+i,145,-145+i*96,{w:104,d:64,h:42,m:"white",head:"#3b8152",tag:"칸 "+i,sub:String(S.cnt[i]),fs:13,sfs:16}));
         return {B:[...cs,...ns],
           L:[above(cs[0],"각자 자기 칸만 쓰기",{tone:"ok"}),above(ns[0],"부딪힘 없음",{tone:"ok"})],
           W:seq(4,i=>({...link(cs[i],ns[i]),tone:"acc",flow:go2(1.5,"green",1)}))};
       }},
      {n:"합계 계산",k:"직접 해보기",h:"전체 합이 필요할 때만 칸을 다 더해요",
       b:`<p>평소에는 각 코어가 자기 칸만 빠르게 올리고, 관리자가 통계를 볼 때만 모든 코어의 칸을 <b>한꺼번에 더해</b> 합계를 구해요.</p>`,
       c:S=>{ const sum=S.vals.reduce((a,b)=>a+b,0); return ctl(picks("바꿀 코어","pickC",["코어 0","코어 1","코어 2","코어 3"],S.pickC)+range(`코어 ${S.pickC}의 값`,"valCur",S.vals[S.pickC],0,50,5,S.vals[S.pickC]+"회","0","50"))+`<p>전체 합계 = ${S.vals.join(" + ")} = <b>${sum}회</b>예요. 쓰기는 아주 자주, 합계 읽기는 가끔 일어날 때 가장 빛나요.</p>`; },
       scene:S=>{
         const sum=S.vals.reduce((a,b)=>a+b,0);
         const bs=seq(4,i=>part("bar","pb"+i,-235+i*92,15,{w:58,d:58,h:Math.max(8,S.vals[i]*2.8),m:i===S.pickC?"sun":"acc",grow:1}));
         const tot=part("bar","ptot",225,15,{w:76,d:76,h:Math.max(10,sum*.95),m:"green",grow:1});
         return {B:[...bs,tot],
           L:[...bs.map((b,i)=>i===S.pickC?above(b,`C${i}: ${S.vals[i]}`,{tone:"sun"}):under(b,`C${i}: ${S.vals[i]}`)),above(tot,`합계 ${sum}`,{tone:"ok"})],
           W:[{...link(bs[3],tot),flow:go2(1.4,"green",1)}],V:[[225,15,205]]};
       }},
      {n:"읽는 순간 오차",k:"직접 해보기",h:"차례로 더하는 사이에 값이 바뀔 수 있어요",
       b:`<p>0번부터 3번 칸까지 순서대로 더하는 사이에, 방금 지나온 0번 칸에 +3이 추가되면 읽은 합계가 실제와 조금 어긋나요.</p>`,
       c:S=>{ const base=[10,12,8,15], seen=base.slice(0,S.scan).reduce((a,b)=>a+b,0), shifted=S.scan>=2; return ctl(act("scanNext",S.scan===4?"처음부터 다시 읽기":`코어 ${S.scan} 칸 읽기 (${S.scan+1}/4)`)+act("resetScan","초기화",1))+`<p>${!S.scan?"버튼을 눌러 0번 칸부터 차례로 더해 보세요.":S.scan<4?`지금까지 합은 <b>${seen}</b>예요.${shifted?" 그사이 코어 0이 10→13으로 올랐어요!":""}`:`읽은 합은 <b>${seen}</b>, 지금 실제 합은 <b>48</b>이에요. 3만큼 어림 오차가 생겼지만 통계로는 충분해요.`}</p>`; },
       r:`정확한 한순간 스냅샷보다 빠른 기록이 중요할 때 per-CPU 카운터를 써요.`,
       scene:S=>{
         const vals=[S.scan>=2?13:10,12,8,15];
         const ns=seq(4,i=>part("kernel5Node","sn"+i,-225+i*145,25,{w:98,d:74,h:48,m:i===0&&S.scan>=2?"sun":i<S.scan?"green":"white",head:i===0&&S.scan>=2?"var(--sun-d)":i<S.scan?"#3b8152":"var(--acc)",tag:"코어 "+i,sub:String(vals[i]),fs:14,sfs:17}));
         const eye=part("safe","eye",-225+Math.min(3,S.scan)*145,-115,{w:64,d:54,h:64,m:"acc",icon:"eye"});
         return {B:[...ns,eye],
           L:[above(eye,S.scan<4?`코어 ${S.scan} 읽을 차례`:"모두 읽음",{tone:"sun"}),...(S.scan>=2?[under(ns[0],"지나간 뒤 +3!",{tone:"bad"})]:[under(ns[0],"10")]),under(ns[3],"15")],
           W:S.scan<4?[{...link(eye,ns[S.scan]),flow:go2(1.2,"sun",1)}]:[]};
       }},
      {n:"cpumask 비트",k:"직접 해보기",h:"어느 코어들을 쓸지 비트로 표시해요",
       b:`<p><b>cpumask</b>는 코어 집합을 비트 1줄로 표현해요. i번 비트가 1이면 i번 코어가 포함돼요.</p>`,
       c:S=>{ const bin=[...S.mask].reverse().join(""), list=S.mask.map((v,i)=>v?i:null).filter(v=>v!==null); return ctl(chips("코어 비트 켜기/끄기","toggleCpu",seq(8,i=>"C"+i))+act("evenCpu","짝수 코어만 켜기",1))+`<p>이진수: <b>0b${bin}</b> · 켜진 코어: <b>${list.length?list.join(", ")+"번":"없음"}</b></p>`; },
       r:`프로세스를 특정 코어에 묶거나 온라인 코어 목록을 관리할 때 써요.`,
       scene:S=>{
         const bs=part("kernel5Bits","bm",0,-105,{bits:S.mask,hi:-1});
         const cs=seq(8,i=>part("chip","mc"+i,-210+(i%4)*140,35+Math.floor(i/4)*115,{w:72,d:72,m:S.mask[i]?"acc":"off",st:S.mask[i]?"ok":"off",text:"C"+i,fs:14}));
         return {B:[bs,...cs],
           L:[above(bs,`cpumask (${S.mask.reduce((a,b)=>a+b,0)}개 켜짐)`,{tone:"sun"}),under(cs[4],"켜진 코어만 참여",{tone:"mute"})]};
       }},
      {n:"자리 지키기",k:"직접 해보기",h:"자기 칸을 만질 땐 옮겨 다니면 안 돼요",
       b:`<p>코어 0 칸을 고치는 도중 코어 1로 옮겨지면 충돌이 나요. 그래서 <b>선점</b>을 잠시 꺼 둬요.</p>`,
       c:S=>ctl(picks("선점 보호","migSafe",["보호 없음","선점 끄기"],S.migSafe)+GAP+act("runMig",S.migRun?"원래대로":"작업 실행해 보기"))+`<p>${!S.migRun?"버튼을 눌러 작업이 실행되는 모습을 보세요.":S.migSafe?"선점을 꺼 <b>코어 0에 고정된 채</b> 0번 칸을 안전하게 고쳤어요.":"코어 1로 옮겨진 채 0번 칸을 고쳐 코어 0의 작업과 <b>충돌했어요.</b>"}</p>`,
       r:`get_cpu_var()가 선점을 끄고 칸을 꺼내 주며, put_cpu_var()에서 다시 켜요.`,
       scene:S=>{
         const clash=S.migRun&&!S.migSafe;
         const c0=part("chip","c0",-210,-95,{w:84,d:84,m:clash?"bad":"acc",text:"코어 0",fs:14});
         const c1=part("chip","c1",-210,105,{w:84,d:84,m:clash?"bad":"steel",st:clash?"bad":"ok",text:"코어 1",fs:14});
         const br=part("breaker","sw",0,-125,{open:S.migSafe?1:0});
         const s0=part("kernel5Node","s0",210,-95,{w:104,d:74,h:48,m:clash?"bad":"white",head:clash?"var(--bad)":"#3b8152",tag:"0번 칸",sub:clash?"동시 충돌!":"안전"});
         const s1=part("kernel5Node","s1",210,105,{w:104,d:74,h:48,m:"white",head:"var(--acc)",tag:"1번 칸",sub:"독립"});
         return {B:[c0,c1,br,s0,s1],
           L:[above(c0,"작업 T 시작"),under(c1,clash?"여기로 옮겨짐!":"코어 1",{tone:clash?"bad":"mute"}),above(br,S.migSafe?"선점 꺼짐":"선점 켜짐",{tone:S.migSafe?"ok":"sun"}),above(s0,clash?"충돌 발생!":"0번 전용 칸",{tone:clash?"bad":"ok"})],
           W:[{...link(c0,s0),tone:clash?"bad":"acc",flow:go2(1.4,clash?"bad":"green",1)},...(clash?[{...link(c0,c1),tone:"sun",arrow:1},{...link(c1,s0,{at:10}),tone:"bad",flow:go2(1,"bad",1)}]:[{...link(c1,s1),tone:"mute"}])]};
       }},
      {n:"얼마나 빨라지나",k:"직접 해보기",h:"부딪힘이 사라지면 코어 수만큼 빨라져요",legend:SIM,
       b:`<p>코어 수를 늘리며 공유 카운터와 per-CPU 카운터의 처리량을 견줘 보세요.</p>`,
       c:S=>{ const n=NC[S.pIdx], a=simPerf(n); return ctl(range("코어 수","pIdx",S.pIdx,0,NC.length-1,1,n+"개","1개","16개"))+`<p>공유는 초당 ${a.shared.toFixed(1)}M회, per-CPU는 <b>${a.percpu.toFixed(1)}M회</b>(${num1(a.ratio)}배)예요. ${n<=2?"코어가 적을 땐 차이가 작아요.":"코어가 늘수록 공유는 떨어지고 per-CPU는 올라요."}</p>`; },
       r:`캐시 이동 지연이 코어 수에 따라 커진다고 본 단순 모형이에요. 실제 배율은 CPU마다 달라요.`,
       scene:S=>{
         const n=NC[S.pIdx], a=simPerf(n);
         const b1=part("bar","sh",-140,20,{w:84,d:84,h:Math.max(8,a.shared*1.3),m:"bad",grow:1});
         const b2=part("bar","pc",130,20,{w:84,d:84,h:Math.min(200,Math.max(10,a.percpu*1.25)),m:"green",grow:1});
         return {B:[b1,b2],
           L:[above(b1,`공유 ${a.shared.toFixed(1)}M`,{tone:"bad"}),under(b1,"공유 카운터"),above(b2,`per-CPU ${a.percpu.toFixed(1)}M`,{tone:"ok"}),under(b2,`${n}코어 독립 칸`)],
           V:[[130,20,215]]};
       }}
    ]
  };
})();

/* ═════════ 5장 5: 커널이 쓰는 자료 구조 (KDS) ═════════ */
const KDS=(()=>{
  const rParts=k=>[(k>>4)&3,(k>>2)&3,k&3], bin2=v=>v.toString(2).padStart(2,"0");
  const NOTIFY=[
    [["전원 관리",100],["저장장치",50],["화면",10]],
    [["저장장치",100],["전원 관리",50],["화면",10]]
  ];
  const JOURNEY=[
    ["전원이 켜지고 64비트 커널이 깨어나요",["부팅·모드 전환 (1장)","스핀락 (5장)","파일 닫기 (4장)"],0],
    ["프로그램의 가상 주소를 물리 주소로 바꿔요",["알림 체인 (5장)","4단계 주소 변환 (2장)","부트로더 (1장)"],1],
    ["키보드 키를 눌러 CPU에 사건이 도착해요",["세마포어 (5장)","cgroup 한도 (4장)","IDT와 인터럽트 (3장)"],2],
    ["프로그램이 파일 열기를 커널에 부탁해요",["open 시스템 콜 (4장)","압축 풀기 (1장)","cpumask (5장)"],0],
    ["여러 코어가 공유 자료를 안전하게 나눠 써요",["GDT 표 (2장)","스핀락·RCU·per-CPU (5장)","첫 프로세스 PID 1 (1장)"],1]
  ];
  return {
    id:"kds",title:"커널이 쓰는 자료 구조",sub:"커널은 빠르고 메모리 낭비가 적은 전용 도구를 따로 만들어 써요.",legend:EX,
    key:"list_head 연결 리스트 비트맵 bitmap radix tree 기수 트리 XArray 알림 체인 notifier",
    init:()=>({step:0,lhPick:1,lhIn:[1,1,1],bits:[1,1,0,1,0,0,1,0],lastBit:-1,rkey:45,rdep:2,leaves:[1,1,1],nOrd:0,nPos:0,jStage:0,jAns:[-1,-1,-1,-1,-1]}),
    enter:S=>{ S.lastBit=-1; S.nPos=0; },
    changed:(S,k)=>{ if(k==="nOrd") S.nPos=0; if(k==="jPick") S.jAns[S.jStage]=S.jPick; },
    acts:{
      toggleLh:S=>{ S.lhIn[S.lhPick]=S.lhIn[S.lhPick]?0:1; },
      allocBit:S=>{ const i=S.bits.indexOf(0); if(i>=0){ S.bits[i]=1; S.lastBit=i; } else S.lastBit=-2; },
      flipBit:(S,txt)=>{ const i=Number(txt); if(i>=0&&i<8){ S.bits[i]=S.bits[i]?0:1; S.lastBit=i; } },
      toggleLeaf:(S,txt)=>{ const i=Number(txt.replace(/\D/g,""))-36; if(i>=0&&i<3) S.leaves[i]=S.leaves[i]?0:1; },
      clearLeaves:S=>{ S.leaves=[0,0,0]; },
      ringChain:S=>{ S.nPos=(S.nPos+1)%4; },
      resetChain:S=>{ S.nPos=0; }
    },
    goals:[["list_head 끼워 넣기",0],["비트맵 첫 빈 칸 찾기",1],["radix tree 비트 길 찾기",2],["빈 가지 비우기와 알림 체인",3],["커널 전체 한 길로 잇기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["연결된 작업",S.lhIn.reduce((a,b)=>a+b,0)+" / 3개",1],["추가 메모리","0바이트",0]];
      if(s===1){ const nxt=S.bits.indexOf(0); return [["사용 중",S.bits.reduce((a,b)=>a+b,0)+" / 8",0],["첫 빈 번호",nxt>=0?nxt+"번":"없음 (가득 참)",1]]; }
      if(s===2){ const [b0,b1,b2]=rParts(S.rkey); return [["키 (6비트)",S.rkey+" ("+bin2(b0)+"|"+bin2(b1)+"|"+bin2(b2)+")",1],["경로",`${b0} → ${b1} → ${b2}`,0]]; }
      if(s===3){ const cnt=S.leaves.reduce((a,b)=>a+b,0); return [["남은 리프",cnt+"개",0],["중간 가지 2",cnt?"유지":"자동 비움!",1]]; }
      if(s===4) return [["호출 순서",NOTIFY[S.nOrd].map(x=>x[0]).join("→"),0],["진행",S.nPos+" / 3",1]];
      if(s===5){ const ok=JOURNEY.filter((j,i)=>S.jAns[i]===j[2]).length; return [["맞힌 구간",ok+" / 5",1],["현재 구간",(S.jStage+1)+"단계",0]]; }
      return [["완주한 장","5 / 5장",1],["요약표","위 탭에서 확인",0]];
    },
    steps:[
      {n:"list_head",k:"직접 해보기",h:"연결 고리를 데이터 안에 끼워 넣어요",
       b:`<p>커널은 상자를 새 봉투에 담지 않고, 구조체 <b>안쪽에 연결 고리(list_head)</b>를 직접 심어요. 그래서 빼거나 끼울 때 추가 메모리가 들지 않아요.</p>`,
       c:S=>{ const nm=["작업 A","작업 B","작업 C"]; return ctl(picks("작업 고르기","lhPick",nm,S.lhPick)+GAP+act("toggleLh",S.lhIn[S.lhPick]?`${nm[S.lhPick]} 목록에서 빼기`:`${nm[S.lhPick]} 다시 끼우기`))+`<p>${S.lhIn[S.lhPick]?`<b>${nm[S.lhPick]}</b>가 양옆 고리(prev·next)로 이어져 있어요.`:`<b>${nm[S.lhPick]}</b>의 양옆이 바로 이어졌어요. 자료를 복사하지 않고 고리만 풀었어요.`}</p>`; },
       r:`연결 리스트의 기본은 알고리즘 앱에서 배우고, 커널에서는 자료 안에 고리를 넣는 list_head를 널리 써요.`,
       scene:S=>{
         const nm=["작업 A","작업 B","작업 C"];
         const ns=seq(3,i=>part("kernel5Node","ln"+i,-200+i*200,S.lhIn[i]?-20:120,{w:108,d:78,h:52,m:S.lhIn[i]?(i===S.lhPick?"sun":"white"):"off",st:S.lhIn[i]?"ok":"off",head:S.lhIn[i]?"var(--acc)":"#8c949f",pins:1,tag:nm[i],sub:S.lhIn[i]?"연결됨":"분리됨",fs:14,sfs:12}));
         const on=ns.filter((_,i)=>S.lhIn[i]), W=[];
         for(let i=0;i<on.length-1;i++) W.push({...link(on[i],on[i+1]),tone:"acc",flow:go2(1.5,"sun",1)});
         if(on.length>=2) W.push({p:[[on.at(-1).x+on.at(-1).w/2,-72,2],[on[0].x+on[0].w/2,-72,2]],tone:"mute"});
         return {B:ns,L:ns.map((b,i)=>{ const txt=i===1?(S.lhIn[i]?"고리 연결":"목록 밖"):nm[i], tone=i===1?(S.lhIn[i]?"ok":"mute"):(i===S.lhPick?"sun":"mute"); return S.lhIn[i]?above(b,txt,{tone}):under(b,txt,{tone}); }),W,V:[[0,150,0]]};
       }},
      {n:"비트맵",k:"직접 해보기",h:"비트 한 칸으로 번호 쓰임을 표시해요",
       b:`<p><b>비트맵(bitmap)</b>은 번호 하나를 비트 1칸(0=빔, 1=사용)으로 관리해요. 첫 0이 가장 작은 빈 번호예요.</p>`,
       c:S=>{ const nxt=S.bits.indexOf(0); return ctl(act("allocBit","새 번호 배정 (첫 0 찾기)")+chips("번호 반납/토글","flipBit",seq(8,String)))+`<p>${S.lastBit===-2?"<b>빈 번호가 없어요!</b> 하나를 눌러 반납해 보세요.":nxt>=0?`다음 빈 번호는 <b>${nxt}번</b>이에요.`:"8칸이 모두 1이라 가득 찼어요."}</p>`; },
       r:`파일 번호, 디스크 블록, 인터럽트 번호처럼 정수를 촘촘히 관리할 때 메모리를 아껴요.`,
       scene:S=>{
         const nxt=S.bits.indexOf(0);
         const bm=part("kernel5Bits","kb",-55,15,{bits:S.bits,hi:nxt,mark:"green"});
         const bx=part("safe","nb",235,15,{m:nxt>=0?"green":"bad",icon:"hash"});
         return {B:[bm,bx],
           L:[above(bm,nxt>=0?`첫 빈 칸: ${nxt}번 비트`:"빈 칸 없음",{tone:nxt>=0?"ok":"bad"}),under(bm,"0=비어 있음 · 1=사용 중"),above(bx,nxt>=0?`다음 번호 ${nxt}`:"가득 참",{tone:nxt>=0?"ok":"bad"})],
           W:[{...link(bm,bx),tone:nxt>=0?"acc":"cut",flow:nxt>=0?go2(1.4,"green",1):null}]};
       }},
      {n:"radix 길 찾기",k:"직접 해보기",h:"키를 비트로 쪼개 한 층씩 내려가요",
       b:`<p><b>기수 트리(radix tree)</b>는 6비트 키(0~63)를 2비트씩 쪼개 3층으로 곧장 찾아요.</p>`,
       c:S=>{ const [b0,b1,b2]=rParts(S.rkey); return ctl(range("찾을 키 번호","rkey",S.rkey,0,63,1,`${S.rkey} (${bin2(b0)}|${bin2(b1)}|${bin2(b2)})`,"0","63")+picks("어느 층까지 보기","rdep",["1층","2층","3층 (도착)"],S.rdep))+`<p><b>${bin2(b0)}</b>(가지 ${b0}) → <b>${bin2(b1)}</b>(가지 ${b1}) → <b>${bin2(b2)}</b>(칸 ${b2})로 찾아가요.</p>`; },
       r:`트리 기본은 알고리즘 앱에서 다루고, 커널에선 기수 트리(XArray)로 색인해요.`,
       scene:S=>{
         const [b0,b1,b2]=rParts(S.rkey);
         const rt=part("kernel5Node","rt",-265,0,{w:84,d:68,h:46,m:"acc",tag:"루트",sub:bin2(b0)+bin2(b1)+bin2(b2),fs:14,sfs:12});
         const l1=seq(4,i=>part("pack","r1_"+i,-85,-144+i*96,{w:54,d:46,h:34,m:i===b0?"sun":"card",text:String(i),fs:16}));
         const l2=S.rdep>=1?seq(4,i=>part("pack","r2_"+i,90,-144+i*96,{w:54,d:46,h:34,m:i===b1?"acc":"card",text:String(i),fs:16})):[];
         const lf=S.rdep>=2?[part("kernel5Node","rlf",255,0,{w:92,d:74,h:50,m:"green",head:"#3b8152",tag:"칸 "+b2,sub:"키 "+S.rkey,fs:14,sfs:14})]:[];
         const W=[...l1.map((b,i)=>({...link(rt,b,{at:-175}),tone:i===b0?"sun":"mute",flow:i===b0?go2(1.2,"sun",1):null}))];
         if(S.rdep>=1) l2.forEach((b,i)=>W.push({...link(l1[b0],b,{at:5}),tone:i===b1?"acc":"mute",flow:i===b1?go2(1.2,"acc",1):null}));
         if(S.rdep>=2) W.push({...link(l2[b1],lf[0],{at:175}),tone:"acc",flow:go2(1.1,"green",1)});
         const L=[above(rt,"루트"),above(l1[b0],`1층: ${bin2(b0)} → ${b0}`,{tone:"sun"})];
         if(S.rdep>=1) L.push(under(l2[b1],`2층: ${bin2(b1)} → ${b1}`,{tone:"ok"}));
         if(S.rdep>=2) L.push(under(lf[0],`도착! 키 ${S.rkey}`,{tone:"ok"}));
         return {B:[rt,...l1,...l2,...lf],L,W,V:[[280,-150,0],[280,150,0]]};
       }},
      {n:"빈 자리 비우기",k:"직접 해보기",h:"다 쓴 리프와 빈 가지는 바로 접어요",
       b:`<p>기수 트리에서 자료를 지웠을 때 리프가 하나도 남지 않은 중간 가지는 그대로 두면 메모리가 새요. 마지막 리프를 빼는 순간 가지도 함께 비워요.</p>`,
       c:S=>{ const cnt=S.leaves.reduce((a,b)=>a+b,0); return ctl(chips("가지 2 아래 키 넣기/빼기","toggleLeaf",["키 36","키 37","키 38"])+GAP+act("clearLeaves","모두 비우기",1))+`<p>${cnt?`가지 2 아래에 <b>${cnt}개</b>가 남아 있어 중간 가지를 유지해요.`:`마지막 리프까지 비워져 <b>중간 가지 2도 자동으로 접혔어요!</b>`}</p>`; },
       r:`이렇게 빈 가지를 곧바로 정리해야 큰 번호 범위를 띄엄띄엄 써도 메모리를 아낄 수 있어요.`,
       scene:S=>{
         const cnt=S.leaves.reduce((a,b)=>a+b,0);
         const rt=part("kernel5Node","rt",-245,0,{w:92,d:72,h:48,m:"acc",tag:"루트",sub:"상위"});
         const br=part("kernel5Node","br",0,0,{w:102,d:76,h:50,m:cnt?"sun":"off",st:cnt?"ok":"off",head:cnt?"var(--sun-d)":"#8c949f",tag:"가지 2",sub:cnt?`자식 ${cnt}개`:"비워짐!"});
         const ls=seq(3,i=>part("doc","lf"+i,235,(i-1)*115,{w:52,d:22,h:58,m:S.leaves[i]?"white":"off",st:S.leaves[i]?"ok":"off"}));
         return {B:[rt,br,...ls],
           L:[under(rt,"루트"),above(br,cnt?"가지 유지":"빈 가지 자동 해제!",{tone:cnt?"sun":"ok"}),...ls.map((b,i)=>under(b,`키 ${36+i}`,{tone:S.leaves[i]?"mute":"bad"}))],
           W:[{...link(rt,br),tone:cnt?"sun":"cut"},...ls.map((b,i)=>({...link(br,b,{at:115}),tone:S.leaves[i]?"acc":"cut"}))]};
       }},
      {n:"알림 체인",k:"직접 해보기",h:"등록된 우선순위 순서대로 불러 줘요",
       b:`<p>전원·장치 사건이 생기면 커널은 <b>알림 체인(notifier chain)</b>의 우선순위대로 부품을 불러요.</p>`,
       c:S=>{ const list=NOTIFY[S.nOrd]; return ctl(picks("우선순위 배치","nOrd",["전원 먼저","저장장치 먼저"],S.nOrd)+GAP+act("ringChain",S.nPos===3?"처음으로":"알림 한 칸 보내기"))+`<p>${!S.nPos?"버튼을 눌러 높은 순위부터 알림이 흐르는 모습을 보세요.":`<b>${list[S.nPos-1][0]}</b>(순위 ${list[S.nPos-1][1]})가 알림을 받아 처리했어요.`}</p>`; },
       r:`알림을 받은 부품이 멈춤 신호를 주면 뒤쪽 호출을 중단할 수도 있어요.`,
       scene:S=>{
         const list=NOTIFY[S.nOrd];
         const ev=part("hub","ev",-265,0,{w:84,d:76,h:34,icon:"bell",m:"sun"});
         const ns=list.map(([nm,pr],i)=>part("kernel5Node","nf"+i,-80+i*165,0,{w:102,d:76,h:48,m:i<S.nPos?"green":i===S.nPos?"sun":"white",head:i<S.nPos?"#3b8152":"var(--acc)",pins:1,tag:nm,sub:"순위 "+pr,fs:13,sfs:12}));
         return {B:[ev,...ns],
           L:[under(ev,"사건 발생"),...ns.map((b,i)=>i%2?under(b,i<S.nPos?"처리 완료":"대기",{tone:i<S.nPos?"ok":"mute"}):above(b,i<S.nPos?"처리 완료":"대기",{tone:i<S.nPos?"ok":"mute"}))],
           W:[{...link(ev,ns[0]),flow:S.nPos>=1?go2(1.2,"green",1):null},...seq(2,i=>({...link(ns[i],ns[i+1]),tone:S.nPos>i+1?"acc":"road",flow:S.nPos>i+1?go2(1.2,"green",1):null}))]};
       }},
      {n:"전체 이어 보기",k:"직접 해보기",h:"부팅부터 동기화까지 한 길로 이어 봐요",
       b:`<p>지금까지 배운 5장의 지식을 한 장면으로 이어 보세요. 구간을 고르고 그 순간의 주인공을 맞히면 길에 불이 켜져요.</p>`,
       c:S=>{ const [q,opts,ans]=JOURNEY[S.jStage], curA=S.jAns[S.jStage], ok=curA===ans; return ctl(picks("어느 구간인가요?","jStage",["1장","2장","3장","4장","5장"],S.jStage)+GAP+picks("주인공 고르기","jPick",opts,curA))+`<p class="${ok?"ok-msg":""}">${curA<0?q:ok?`<b>정답이에요!</b> ${q}`:`다시 골라 보세요. 힌트: ${q}`}</p>`; },
       scene:S=>{
         const ps=[
           part("tower","j0",-260,-85,{w:72,d:64,h:96,m:S.jAns[0]===0?"green":S.jStage===0?"sun":"steel"}),
           part("drawers","j1",-120,85,{w:84,d:52,h:84,m:S.jAns[1]===1?"green":S.jStage===1?"sun":"card"}),
           part("hub","j2",0,-85,{w:82,d:72,h:34,icon:"bolt",m:S.jAns[2]===2?"green":S.jStage===2?"sun":"navy"}),
           part("safe","j3",135,85,{w:68,d:58,h:68,icon:"key",m:S.jAns[3]===0?"green":S.jStage===3?"sun":"steel"}),
           part("kernel5Lock","j4",260,-85,{w:74,d:62,h:86,locked:1,m:S.jAns[4]===1?"green":S.jStage===4?"sun":"off",tag:"동기화",fs:12})
         ];
         const nm=["1장 부팅","2장 주소","3장 인터럽트","4장 시스템 콜","5장 동기화"];
         return {B:ps,
           L:ps.map((b,i)=>i%2?under(b,nm[i],{tone:S.jAns[i]===JOURNEY[i][2]?"ok":i===S.jStage?"sun":"mute"}):above(b,nm[i],{tone:S.jAns[i]===JOURNEY[i][2]?"ok":i===S.jStage?"sun":"mute"})),
           W:seq(4,i=>({...link(ps[i],ps[i+1]),tone:S.jAns[i]===JOURNEY[i][2]?"acc":"road",flow:S.jAns[i]===JOURNEY[i][2]?go2(1.4,"green",1):null}))};
       }},
      {n:"마무리 지도",k:"개념",h:"커널 다섯 장의 큰 그림이 완성됐어요",
       b:`<table class="calc"><tr><th>장</th><th>핵심 흐름</th></tr><tr><td><b>1장</b></td><td>전원 → 모드 전환 → 커널 깨어나기</td></tr><tr><td><b>2장</b></td><td>권한(링 0/3) → 4단계 주소 변환 · 메모리</td></tr><tr><td><b>3장</b></td><td>IDT · 예외 · 인터럽트 · 시간</td></tr><tr><td><b>4장</b></td><td>시스템 콜 · 프로그램 실행 · cgroup</td></tr><tr><td><b>5장</b></td><td>스핀락 · 뮤텍스 · RCU · per-CPU · 자료 구조</td></tr></table><p>위쪽 <b>요약표</b> 탭에 다섯 장의 핵심을 한눈에 모아 두었어요.</p>`,
       scene:()=>{
         const base=part("pad","all",0,10,{w:560,d:210,h:10,text:"리눅스 커널"});
         const items=[
           part("tower","m0",-210,-15,{z:10,w:68,d:60,h:86,m:"acc"}),
           part("drawers","m1",-105,35,{z:10,w:74,d:48,h:76,m:"violet"}),
           part("hub","m2",0,-20,{z:10,w:78,d:68,h:34,icon:"bolt",m:"sun"}),
           part("safe","m3",105,35,{z:10,w:64,d:54,h:64,icon:"key",m:"teal"}),
           part("kernel5Lock","m4",210,-15,{z:10,w:70,d:58,h:82,locked:1,m:"green",tag:"5장",fs:14})
         ];
         const lb=["1장 부팅","2장 메모리","3장 인터럽트","4장 시스템 콜","5장 동기화"];
         return {B:[base,...items],
           L:items.map((b,i)=>i%2?under(b,lb[i],{tone:"mute"}):above(b,lb[i],{tone:"sun"})),
           W:seq(4,i=>({...link(items[i],items[i+1],{z:12}),flow:go2(1.6,"sun",1)}))};
       }}
    ]
  };
})();
