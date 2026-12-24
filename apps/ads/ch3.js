"use strict";
/* ═════════ 3장 실험으로 확인하기 ═════════ */
{ // 전용 부품 (ads3로 시작, 엔진 예약 이름 p/axis/over/id/x/y/z/tone 미사용)
  ART.ads3Board=(w,d,h,o)=>{
    const m=mat(o,"acc"), off=o.st==="off", Y=d*.78, bw=w*.88, bx=w*.06;
    let s=cube(w*.14,d*.28,0,w*.12,d*.44,16,MAT.steel)+cube(w*.74,d*.28,0,w*.12,d*.44,16,MAT.steel);
    s+=cube(0,d*.22,14,w,d*.56,h-14,MAT.navy);
    s+=onF(bx,20,bw,h-26,Y,off?"#d8dde4":"#fbfdff");
    s+=onF(bx,h-24,bw,18,Y,off?"#9aa3af":m[1]);
    s+=onF(bx+bw*.08,h-58,bw*.84,28,Y,off?"#c7cdd6":m[0]);
    if(o.icon) s+=ico(o.icon,"F",w/2,Y,h-44,22,off?"#6b7280":"#1c2940",2.3);
    else if(o.tag) s+=word(o.tag,"F",w/2,Y,h-44,o.fs||21,off?"#6b7280":"#1c2940");
    s+=onF(bx+bw*.12,38,bw*.76,5,Y,off?"#aeb6c2":"#8b9bb0")+onF(bx+bw*.2,28,bw*.6,6,Y,off?"#9aa3af":(o.cta||"var(--sun)"));
    if(o.tag&&o.icon) s+=word(o.tag,"F",w/2,Y,h-15,13,"#fff");
    if(o.win) s+=ico("crown","F",w*.84,Y,h-15,16,"#ffe27a",2,"#ffc94d");
    if(off) s+=ico("x","S",w/2,d/2,h*.55,34,"#8c949f",3.8);
    return s;
  };
  SIZE.ads3Board=[88,28,108];

  ART.ads3Shop=(w,d,h,o)=>{
    const m=mat(o,"acc"), off=o.st==="off", bh=h*.74, Y=d;
    let s=cube(0,0,0,w,d,6,MAT.steel)+cube(4,4,6,w-8,d-8,bh-6,MAT.white);
    s+=onF(12,10,w*.26,bh*.58,Y-4,off?"#8c949f":"#7a5c43")+onF(w*.44,24,w*.44,bh*.42,Y-4,off?"#9ba3ae":"#ffe8a6",'class="k"');
    s+=onR(d*.22,24,d*.56,bh*.42,w-4,off?"#8f97a3":"#f3d98c",'class="k"');
    const n=5, sw=(w-4)/n;
    for(let i=0;i<n;i++) s+=cube(2+i*sw,d-4,bh-8,sw,14,12,i%2?MAT.white:m);
    s+=cube(w*.14,d*.18,bh,w*.72,d*.32,h-bh,m);
    if(o.tag) s+=word(o.tag,"F",w/2,d*.5,bh+(h-bh)/2,15,"#fff");
    return s;
  };
  SIZE.ads3Shop=[110,90,96];

  ART.ads3Range=(w,d,h,o)=>{
    const m=mat(o,"acc"), Y=d*.76, lo=Math.max(.04,Math.min(.96,o.lo??.25)), hi=Math.max(lo+.02,Math.min(.96,o.hi??.75)), mid=Math.max(.04,Math.min(.96,o.mid??(lo+hi)/2));
    const bx=w*.08, bw=w*.84, zc=16+(h-24)*.44;
    let s=cube(w*.38,d*.25,0,w*.24,d*.5,12,MAT.steel)+cube(0,d*.24,10,w,d*.52,h-10,MAT.navy);
    s+=onF(w*.04,15,w*.92,h-20,Y,"#fbfdff");
    s+=line([[bx,Y,zc],[bx+bw,Y,zc]],"#cbd5e1",2);
    if(o.zero!==undefined){ const zx=bx+bw*o.zero; s+=line([[zx,Y,20],[zx,Y,h-12]],"#b4412f",2.2); }
    const x1=bx+bw*lo, x2=bx+bw*hi, xm=bx+bw*mid;
    s+=onF(x1,zc-5,Math.max(4,x2-x1),10,Y,m[1])+onF(x1,zc-10,3,20,Y,m[2])+onF(x2-3,zc-10,3,20,Y,m[2]);
    const [cx,cy]=P(xm,Y,zc);
    s+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" style="fill:${m[2]}"/>`;
    if(o.tag) s+=word(o.tag,"F",w/2,Y,h-16,13,"#35445f");
    return s;
  };
  SIZE.ads3Range=[190,26,76];
}

const ABTEST=(()=>{
  // 정규분포 근사(오차함수)와 이항 표본 추출
  const erf=x=>{ const s=x<0?-1:1, a=Math.abs(x), t=1/(1+.3275911*a), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-a*a); return s*y; };
  const binom=(r,n,p)=>{ let c=0; for(let i=0;i<n;i++) if(r()<p) c++; return c; };
  const zTest=(ka,na,kb,nb)=>{ const pa=ka/na, pb=kb/nb, p=(ka+kb)/(na+nb), se=Math.sqrt(Math.max(1e-9,p*(1-p)*(1/na+1/nb))); return {pa,pb,diff:pb-pa,z:(pb-pa)/se,pv:1-erf(Math.abs((pb-pa)/se)/Math.SQRT2)}; };
  const CHG=["제목만","사진만","단추 색만","셋 다 바꾸기"];
  const KPI=[
    {n:"클릭률",a:"5.0%",b:"3.0%",av:5,bv:3,win:0,txt:"클릭만 보면 <b>광고 A</b>가 높아요. 하지만 눌러 보고 그냥 나간 사람이 많아요."},
    {n:"구매 전환율",a:"16%",b:"40%",av:16,bv:40,win:1,txt:"클릭한 사람 중 산 비율은 <b>광고 B</b>가 훨씬 높아요. 살 마음이 있는 사람이 눌렀어요."},
    {n:"노출 1,000번당 매출",a:"16만 원",b:"24만 원",av:16,bv:24,win:1,txt:"가게에 들어온 돈은 <b>광고 B</b>가 8만 원 더 많아요. 목표가 매출이면 B가 승자예요."}
  ];
  const simSplit=memo((mode,run)=>{
    const r=rng(3101+mode*31+run*97);
    let ca=0,cb=0,la=0,lb=0,ba=0,bb=0;
    for(let i=0;i<200;i++){
      const loyal=i<100?1:0, aft=i%2;
      const toB=mode===0?(r()<.5?1:0):mode===1?(loyal?0:1):aft;
      const p=mode===2?(aft?.055:.02):(loyal?.06:.02);
      const buy=r()<p?1:0;
      if(toB){ cb++; lb+=loyal; bb+=buy; } else { ca++; la+=loyal; ba+=buy; }
    }
    return {ca,cb,la:Math.round(la/ca*100),lb:Math.round(lb/cb*100),pa:ba/ca*100,pb:bb/cb*100};
  });
  const simDays=memo(run=>{
    const r=rng(3150+run*83); let ka=0,kb=0,stopDay=14,stopGap=0; const trace=[];
    for(let d=1;d<=14;d++){
      ka+=binom(r,80,.035); kb+=binom(r,80,.035);
      const n=d*80, t=zTest(ka,n,kb,n);
      trace.push({d,pa:t.pa*100,pb:t.pb*100,gap:(t.pb-t.pa)*100,z:t.z});
      if(stopDay===14&&d>=2&&Math.abs(t.z)>=1.65){ stopDay=d; stopGap=(t.pb-t.pa)*100; }
    }
    const end=trace[13];
    return {trace,stopDay,stopGap,endGap:end.gap,endZ:end.z};
  });
  const simRes=memo((n,run)=>{
    const r=rng(3190+n*13+run*71), ka=binom(r,n,.03), kb=binom(r,n,.045);
    const t=zTest(ka,n,kb,n), me=1.96*Math.sqrt((t.pa*(1-t.pa)+t.pb*(1-t.pb))/n)*100;
    return {ka,kb,pa:t.pa*100,pb:t.pb*100,diff:(t.pb-t.pa)*100,me,clear:Math.abs(t.pb-t.pa)*100>me};
  });
  return {id:"abtest",title:"두 광고 겨루기",sub:"감이 아니라, 두 광고를 나란히 띄워 숫자로 가려요.",legend:SIM,key:"A/B 테스트 대조군 실험군 변수 통제 무작위 배정 지표 결과표",
    init:()=>({step:0,chg:0,split:0,srun:1,kpi:0,peek:0,drun:1,n6:500,r6:1,out:0}),
    acts:{mix:S=>{ S.srun++; }, runDays:S=>{ S.drun++; }, roll6:S=>{ S.r6++; }},
    goals:[["같은 시간에 나란히 겨루기",0],["한 번에 하나만 바꾸기",1],["무작위로 반반 나누기",2],["기준 지표와 끝낼 날 정하기",3],["결과표 읽고 다음 정하기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["비교 방식","같은 시간",0],["겨루는 광고","A · B 둘",1]];
      if(s===1) return [["바꾼 요소",S.chg===3?"3개":"1개",1],["원인 파악",S.chg===3?"알 수 없음":"뚜렷해요",1]];
      if(s===2){ const d=simSplit(S.split,S.srun); return [["A 단골",d.la+"%",0],["B 단골",d.lb+"%",0],["공정함",S.split?"기울어짐":"공정해요",1]]; }
      if(s===3){ const k=KPI[S.kpi]; return [["고른 지표",k.n,0],["광고 A",k.a,k.win?0:1],["광고 B",k.b,k.win?1:0]]; }
      if(s===4){ const d=simDays(S.drun), cut=S.peek&&d.stopDay<14; return [["관찰 기간",cut?d.stopDay+"일째 중단":"14일 완주",1],["차이 (B−A)",`${(cut?d.stopGap:d.endGap)>=0?"+":""}${(cut?d.stopGap:d.endGap).toFixed(1)}%p`,1]]; }
      if(s===5){ const d=simRes(S.n6,S.r6); return [["A 전환율",d.pa.toFixed(1)+"%",0],["B 전환율",d.pb.toFixed(1)+"%",0],["차이",`${d.diff>=0?"+":""}${d.diff.toFixed(1)}%p`,1]]; }
      return [["다음 기준",S.out===0?"광고 B":"광고 A",1],["남길 것","가설과 기록",0]];
    },
    steps:[
      {n:"나란히",k:"개념",h:"둘을 같은 시간에 띄워요",legend:EX,
       b:`<p>달빛 양말 가게에서 어제는 광고 A, 오늘은 광고 B를 띄웠어요. 오늘 더 팔렸다고 B가 나을까요? 어제는 비가 왔고 오늘은 월급날일 수도 있어요.</p><p>그래서 두 광고를 <b>같은 시간</b>에 나란히 띄워 겨루는 <b>A/B 테스트</b>를 해요.</p>`,
       r:`날씨나 요일처럼 우리가 못 막는 바깥 조건을 똑같이 맞춘 뒤 비교하는 방법이에요.`,
       scene:()=>{ const c=part("crowd","cr",-290,0,{w:120,d:105,n:8}), h=part("hub","sp",-120,0,{w:84,d:76,h:30}), a=part("ads3Board","adA",70,-125,{m:"acc",icon:"photo",tag:"A"}), b=part("ads3Board","adB",70,125,{m:"sun",icon:"star",tag:"B"}), sh=part("ads3Shop","sh",270,0,{tag:"양말"}); return {B:[c,h,a,b,sh],L:[under(c,"손님들"),above(h,"같은 시간",{tone:"sun"}),above(a,"광고 A"),under(b,"광고 B",{tone:"sun"}),under(sh,"달빛 양말 가게")],W:[{...link(c,h),flow:go2(1.4)},{...link(h,a,{at:-30}),flow:go2(1.6,"acc",1)},{...link(h,b,{at:-30}),flow:go2(1.6,"sun",1)},{...link(a,sh,{at:175}),flow:go2(1.8,"acc",1)},{...link(b,sh,{at:175}),flow:go2(1.8,"sun",1)}]}; }},
      {n:"하나만",k:"직접 해보기",h:"한 번에 하나만 바꿔요",legend:EX,
       b:`<p>광고 A와 겨룰 광고 B를 만들어요. 무엇을 바꿀지 골라 보세요. 여러 개를 한꺼번에 바꾸면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("광고 B에서 바꿀 것","chg",CHG,S.chg))+`<p>${S.chg<3?`<b>${CHG[S.chg]}</b> 바꿔서 결과가 달라지면 그 덕분인지 바로 알 수 있어요.`:`셋을 한꺼번에 바꾸면 B가 이겨도 <b>무엇 덕분인지</b> 알 수 없어요. 다음 광고에 배울 점이 안 남아요.`}</p>`,
       r:`원인을 가려내려면 바꿀 요소 하나만 다르게 두고 나머지는 똑같이 맞춰요.`,
       scene:S=>{ const a=part("ads3Board","adA",-200,0,{m:"acc",icon:"photo",tag:"A",cta:"var(--sun)"}), b=part("ads3Board","adB",10,0,{m:S.chg===3?"bad":"sun",icon:S.chg===1||S.chg===3?"star":"photo",tag:S.chg===0||S.chg===3?"B!":"A",cta:S.chg===2||S.chg===3?"#55a66d":"var(--sun)"}), d=part("doc","nt",220,0,{w:62,d:22,h:76,m:S.chg===3?"bad":"white"}); return {B:[a,b,d],L:[under(a,"기준 광고 A"),above(b,CHG[S.chg],{tone:S.chg===3?"bad":"sun"}),under(b,"새 광고 B"),above(d,S.chg===3?"원인 모름":"원인 뚜렷",{tone:S.chg===3?"bad":"ok"})],W:[link(a,b),{...link(b,d),arrow:1}]}; }},
      {n:"반반 나누기",k:"직접 해보기",h:"사람을 무작위로 반반 나눠요",legend:"두 광고 실력은 똑같아요. 주사위처럼 매번 새로 나눠 계산해요.",
       b:`<p>단골에게 A, 새 손님에게 B를 보여 주면 기울어진 시합이에요. 동전 던지듯 <b>무작위 배정</b>으로 나눠야 해요.</p>`,
       c:S=>{ const d=simSplit(S.split,S.srun); return ctl(picks("나누는 방법","split",["무작위 반반","단골 몰아주기","오전·오후 나누기"],S.split)+GAP+act("mix","200명 다시 나누기",1))+`<p>A <b>${d.pa.toFixed(1)}%</b>, B <b>${d.pb.toFixed(1)}%</b>. ${S.split===0?"단골이 비슷하게 섞여 공정해요.":S.split===1?"실력이 같은데 단골이 몰린 A가 높아 보여요.":"오후 손님이 B로 몰려 B가 앞서 보여요."}</p>`; },
       r:`실험이 끝날 때까지 같은 사람에게는 같은 광고만 띄워야 섞이지 않아요.`,
       scene:S=>{ const d=simSplit(S.split,S.srun), h=part("hub","sp",-240,0,{w:88,d:80,h:32,st:S.split?"bad":"ok"}), ca=part("crowd","ca",0,-125,{w:130,d:95,n:8,gray:Math.round(d.la/12.5)}), cb=part("crowd","cb",0,125,{w:130,d:95,n:8,gray:Math.round(d.lb/12.5)}), a=part("ads3Board","adA",210,-125,{m:"acc",icon:"photo",tag:"A"}), b=part("ads3Board","adB",210,125,{m:"sun",icon:"star",tag:"B"}); return {B:[h,ca,cb,a,b],L:[under(h,S.split?"기울어진 나눔":"무작위 반반",{tone:S.split?"bad":"ok"}),above(ca,`A 집단 · 단골 ${d.la}%`,{tone:S.split===1?"bad":"mute"}),under(cb,`B 집단 · 단골 ${d.lb}%`,{tone:S.split===1?"bad":"mute"}),above(a,d.pa.toFixed(1)+"%"),under(b,d.pb.toFixed(1)+"%",{tone:"sun"})],W:[{...link(h,ca,{at:-135}),flow:go2(1.5,"acc",1)},{...link(h,cb,{at:-135}),flow:go2(1.5,"sun",1)},link(ca,a),link(cb,b)]}; }},
      {n:"지표 하나",k:"직접 해보기",h:"무엇으로 이길지 미리 정해요",legend:EX,
       b:`<p>노출 1,000번씩 띄웠어요. 광고 A는 클릭 50회·구매 8건, 광고 B는 클릭 30회·구매 12건이에요. 어떤 <b>지표</b>로 승자를 가릴까요?</p>`,
       c:S=>{ const k=KPI[S.kpi]; return ctl(picks("기준 지표 고르기","kpi",KPI.map(x=>x.n),S.kpi))+`<p>${k.txt}</p>`; },
       r:`지표를 미리 하나 못 박아 두지 않으면, 끝난 뒤 마음에 드는 숫자만 골라 “이겼다”고 착각하게 돼요.`,
       scene:S=>{ const k=KPI[S.kpi], mx=Math.max(k.av,k.bv), a=part("ads3Board","adA",-210,-95,{m:"acc",icon:"photo",tag:"A",win:k.win===0?1:0}), b=part("ads3Board","adB",-210,115,{m:"sun",icon:"star",tag:"B",win:k.win===1?1:0}), ba=part("bar","ba",90,-95,{w:72,d:62,h:12+k.av/mx*150,m:k.win===0?"acc":"steel",grow:1}), bb=part("bar","bb",90,115,{w:72,d:62,h:12+k.bv/mx*150,m:k.win===1?"sun":"steel",grow:1}); return {B:[a,b,ba,bb],L:[above(a,"광고 A"),under(b,"광고 B"),above(ba,`A ${k.a}`,{tone:k.win===0?"ok":"mute"}),above(bb,`B ${k.b}`,{tone:k.win===1?"sun":"mute"})],V:[[90,0,180]]}; }},
      {n:"끝낼 날",k:"직접 해보기",h:"언제 끝낼지 먼저 못 박아요",legend:"실력이 똑같은 두 광고(둘 다 3.5%)를 14일 굴린 모의실험이에요.",
       b:`<p>둘 다 실력이 <b>완전히 같은 광고</b>예요. 매일 보다가 앞서는 날 멈추면 어떻게 될까요?</p>`,
       c:S=>{ const d=simDays(S.drun), cut=S.peek&&d.stopDay<14; return ctl(picks("멈추는 규칙","peek",["14일 끝까지","앞설 때 중단"],S.peek)+GAP+act("runDays","14일 새로 돌려 보기",1))+`<p>${cut?`<b>${d.stopDay}일째</b> 차이(${d.stopGap>=0?"+":""}${d.stopGap.toFixed(1)}%p)만 보고 멈췄어요. 똑같은 광고인데 가짜 승자를 뽑았어요!`:S.peek?"이번엔 큰 출렁임이 없었어요. 다시 돌려 보면 중간에 속는 날이 나와요.":`14일을 채우니 차이가 <b>${d.endGap>=0?"+":""}${d.endGap.toFixed(1)}%p</b>로 줄어 속지 않았어요.`}</p>`; },
       r:`중간 결과를 보고 유리할 때 멈추는 걸 엿보기 문제라고 해요.`,
       scene:S=>{ const d=simDays(S.drun), cut=S.peek&&d.stopDay<14, end=cut?d.stopDay:14, vals=d.trace.slice(0,end).map(x=>Math.max(.05,Math.min(.95,.5+x.gap/6))); const ck=part("clock","ck",-230,0,{t:end/14,st:cut?"bad":"ok"}), mn=part("monitor","mn",20,0,{w:200,d:64,h:144,data:vals.length>1?vals:[.5,.5],st:cut?"bad":"ok"}), br=part("breaker","br",250,0,{open:cut?1:0}); return {B:[ck,mn,br],L:[under(ck,`${end}일 / 14일`,{tone:cut?"bad":"mute"}),above(mn,cut?`${d.stopDay}일째 성급히 중단!`:"14일 누적 차이",{tone:cut?"bad":"ok"}),under(br,cut?"실험 강제 종료":"끝까지 진행",{tone:cut?"bad":"mute"})],W:[link(ck,mn),link(mn,br)]}; }},
      {n:"결과표",k:"직접 해보기",h:"결과표를 숫자로 읽어요",legend:"A는 진짜 3.0%, B는 4.5%로 설정해 매번 새로 굴려 계산했어요.",
       b:`<p>실험이 끝났어요. 클릭 수와 구매 수로 전환율과 차이를 읽어요. 사람 수를 바꾸거나 다시 굴려 보세요.</p>`,
       c:S=>{ const d=simRes(S.n6,S.r6); return ctl(range("집단당 클릭 수","n6",S.n6,100,1000,100,num(S.n6)+"명","100명","1,000명")+act("roll6","실험 다시 굴리기",1))+table(["광고","클릭","구매","전환율"],[["<b>A</b>",num(S.n6),d.ka+"명",d.pa.toFixed(1)+"%"],["<b>B</b>",num(S.n6),d.kb+"명",d.pb.toFixed(1)+"%"]])+`<p>차이는 <b>${d.diff>=0?"+":""}${d.diff.toFixed(1)}%p</b>, 예상 흔들림은 ±${d.me.toFixed(1)}%p예요. ${d.clear?"흔들림보다 커서 뚜렷한 차이예요.":"흔들림 안에 있어 아직 단정하기 일러요."}</p>`; },
       scene:S=>{ const d=simRes(S.n6,S.r6), a=part("ads3Board","adA",-230,-90,{m:"acc",icon:"photo",tag:"A"}), b=part("ads3Board","adB",-230,100,{m:"sun",icon:"star",tag:"B",win:d.clear&&d.diff>0?1:0}), ba=part("bar","ba",20,-90,{w:74,d:62,h:8+d.pa*26,m:"acc",grow:1}), bb=part("bar","bb",20,100,{w:74,d:62,h:8+d.pb*26,m:"sun",grow:1}), rg=part("ads3Range","rg",235,5,{w:150,h:72,zero:.5,mid:.5+d.diff/10,lo:.5+(d.diff-d.me)/10,hi:.5+(d.diff+d.me)/10,m:d.clear?"green":"bad",tag:d.clear?"차이 뚜렷":"흔들림 안"}); return {B:[a,b,ba,bb,rg],L:[above(a,"광고 A"),under(b,"광고 B"),above(ba,d.pa.toFixed(1)+"%"),above(bb,d.pb.toFixed(1)+"%",{tone:"sun"}),under(rg,`±${d.me.toFixed(1)}%p 흔들림`,{tone:d.clear?"ok":"bad"})],V:[[20,0,180]]}; }},
      {n:"다음 할 일",k:"직접 해보기",h:"이기거나 진 뒤가 진짜 시작이에요",legend:EX,
       b:`<p>실험이 끝났어요. 어떤 결과가 나왔느냐에 따라 다음 행동이 달라져요. 하나씩 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("실험 결과","out",["B가 뚜렷하게 이김","차이가 거의 없음","B가 오히려 짐"],S.out))+`<p>${["B를 <b>새 기준 광고</b>로 올리고, 왜 통했는지 적어 둔 뒤 다음 가설을 세워요.","기존 A를 유지해요. 바꾼 변화가 손님 눈에 크지 않았을 수 있으니, 더 뚜렷한 변화를 시험해요.","기존 A를 지켜서 <b>손해를 막았어요.</b> 진 실험도 “이 방향은 아니다”라는 값진 기록이에요."][S.out]}</p>`,
       r:`실무에서도 실험 열 번 중 여러 번은 차이가 없거나 져요. 기록을 쌓아야 같은 실수를 반복하지 않아요.`,
       scene:S=>{ const winB=S.out===0, a=part("ads3Board","adA",-210,-105,{m:winB?"off":"acc",st:winB?"off":"ok",icon:"photo",tag:"A",win:winB?0:1}), b=part("ads3Board","adB",-210,115,{m:winB?"sun":"off",st:winB?"ok":"off",icon:"star",tag:"B",win:winB?1:0}), sh=part("ads3Shop","sh",60,0,{tag:"양말"}), nt=part("doc","nt",260,0,{w:64,d:22,h:78,m:"sun"}); return {B:[a,b,sh,nt],L:[above(a,winB?"교체됨":"기준 유지",{tone:winB?"mute":"ok"}),under(b,winB?"새 기준 채택":"채택 안 함",{tone:winB?"sun":"mute"}),under(sh,"달빛 양말 가게"),above(nt,"실험 기록장",{tone:"sun"})],W:[{...link(a,sh,{at:-75}),tone:winB?"cut":"road",flow:winB?null:go2(1.4,"acc")},{...link(b,sh,{at:-75}),tone:winB?"road":"cut",flow:winB?go2(1.4,"sun"):null},{...link(sh,nt),arrow:1}]}; }}
    ]};
})();

const SAMPLE_=(()=>{
  const binom=(r,n,p)=>{ let c=0; for(let i=0;i<n;i++) if(r()<p) c++; return c; };
  const FLIPS=[2,10,50,200], SNS=[50,200,500,2000,5000], MDS=[2,1,.5];
  const needN=(p1,p2)=>{ const pm=(p1+p2)/2, num1=1.96*Math.sqrt(2*pm*(1-pm))+0.84*Math.sqrt(p1*(1-p1)+p2*(1-p2)); return Math.ceil((num1/(p2-p1))**2/10)*10; };
  const tossSim=memo((fi,run)=>{ const n=FLIPS[fi], r=rng(3201+fi*43+run*89), h=binom(r,n,.5); return {n,h,pct:h/n*100}; });
  const spreadSim=memo((si,run)=>{ const n=SNS[si], r=rng(3230+si*53+run*73), vals=seq(8,()=>binom(r,n,.04)/n*100); const me=1.96*Math.sqrt(.04*.96/n)*100; return {n,vals,lo:Math.min(...vals),hi:Math.max(...vals),me}; });
  const peekSim=memo((sk,run)=>{
    const checks=[[1000],[200,400,600,800,1000],[100,200,300,400,500,600,700,800,900,1000]][sk];
    const r=rng(3270+sk*67+run*97), res=[];
    for(let t=0;t<20;t++){
      let ka=0,kb=0,prev=0,fake=0;
      for(const c of checks){
        const add=c-prev; prev=c;
        ka+=binom(r,add,.04); kb+=binom(r,add,.04);
        const pa=ka/c, pb=kb/c, pm=(ka+kb)/(2*c), se=Math.sqrt(Math.max(1e-9,2*pm*(1-pm)/c));
        if(Math.abs(pb-pa)/se>=1.96){ fake=1; break; }
      }
      res.push(fake);
    }
    return {res,fake:res.reduce((a,b)=>a+b,0),k:checks.length};
  });
  return {id:"sample",title:"몇 명이면 믿을까",sub:"사람이 적으면 우연이 크고, 많아질수록 진짜 실력이 드러나요.",legend:SIM,key:"표본 크기 흔들림 오차 폭 최소 감지 효과 실험 기간 엿보기",
    init:()=>({step:0,fi:0,trun:1,sn:1,srun:1,base:4,diff:2,md:0,dayV:400,dayD:0,stopK:0,prun:1}),
    acts:{toss:S=>{ S.trun++; }, resim:S=>{ S.srun++; }, runPeek:S=>{ S.prun++; }},
    goals:[["적은 횟수의 함정",0],["표본이 커지면 줄어드는 흔들림",1],["필요한 표본 크기 어림하기",2],["작은 차이와 걸리는 기간",3],["일찍 멈추면 생기는 착시",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const d=tossSim(S.fi,S.trun); return [["던진 횟수",d.n+"번",0],["앞면 비율",d.pct.toFixed(0)+"%",1],["50%와 차이",Math.abs(d.pct-50).toFixed(0)+"%p",1]]; }
      if(s===1){ const d=spreadSim(S.sn,S.srun); return [["표본 크기",num(d.n)+"명",0],["8번 결과 범위",`${d.lo.toFixed(1)}~${d.hi.toFixed(1)}%`,1],["보통 흔들림",`±${d.me.toFixed(1)}%p`,1]]; }
      if(s===2){ const n=needN(S.base/100,(S.base+S.diff)/100); return [["집단당 인원",num(n)+"명",1],["합계 (A+B)",num(2*n)+"명",0]]; }
      if(s===3){ const n0=needN(.04,.06), n=needN(.04,.04+MDS[S.md]/100); return [["찾는 차이",`+${MDS[S.md]}%p`,0],["합계 인원",num(2*n)+"명",1],["+2%p 대비",num1(n/n0)+"배",1]]; }
      if(s===4){ const tot=2*needN(.04,S.dayD?.05:.06), days=Math.ceil(tot/S.dayV); return [["필요 인원",num(tot)+"명",0],["예상 기간",days+"일",1]]; }
      if(s===5){ const d=peekSim(S.stopK,S.prun); return [["확인 횟수",d.k+"번",0],["20번 중 속음",d.fake+"번",d.fake>1?1:0]]; }
      return [["작은 가게 전략","큰 변화·앞단계·대화",1]];
    },
    steps:[
      {n:"동전 두 번",k:"직접 해보기",h:"두 번 던져선 알 수 없어요",legend:"공평한 동전(앞면 50%)을 주사위처럼 매번 새로 던졌어요.",
       b:`<p>공평한 동전을 두 번 던져 둘 다 앞면이 나왔어요. 앞면이 <b>100%</b>인 동전일까요? 횟수를 늘려 던져 보세요.</p>`,
       c:S=>{ const d=tossSim(S.fi,S.trun); return ctl(picks("던질 횟수","fi",FLIPS.map(v=>v+"번"),S.fi)+GAP+act("toss","다시 던지기",1))+`<p>앞면 ${d.h}번(<b>${d.pct.toFixed(0)}%</b>). ${S.fi===0?"2번이면 0%, 50%, 100%뿐이라 진짜 50%에서 크게 벗어나요.":S.fi===3?"200번이면 대부분 50% 가까이에 모여요.":"횟수를 늘릴수록 숫자가 안정돼요."}</p>`; },
       r:`클릭 5번 중 1번 샀다고 “전환율 20% 대박 광고!”라고 믿으면 안 돼요.`,
       scene:S=>{ const d=tossSim(S.fi,S.trun), bh=part("bar","bh",-210,45,{w:76,d:64,h:8+d.pct*1.6,m:"sun",grow:1}), bt=part("bar","bt",-45,-45,{w:76,d:64,h:8+(100-d.pct)*1.6,m:"acc",grow:1}), rg=part("ads3Range","rg",200,0,{w:180,h:76,zero:.5,mid:d.pct/100,lo:Math.max(.05,.5-1.96*Math.sqrt(.25/d.n)),hi:Math.min(.95,.5+1.96*Math.sqrt(.25/d.n)),m:Math.abs(d.pct-50)>15?"bad":"green",tag:"진짜 50% 기준"}); return {B:[bh,bt,rg],L:[above(bh,`앞면 ${d.pct.toFixed(0)}%`,{tone:"sun"}),under(bh,d.h+"번"),above(bt,`뒷면 ${(100-d.pct).toFixed(0)}%`),under(bt,(d.n-d.h)+"번"),under(rg,`${d.n}번 던졌을 때 흔들림`)],V:[[-210,45,180],[-45,-45,180]]}; }},
      {n:"흔들림 줄기",k:"직접 해보기",h:"표본이 커지면 흔들림이 줄어요",legend:"진짜 전환율이 4.0%인 광고를 8번씩 새로 시험한 결과예요.",
       b:`<p>진짜 전환율이 <b>4.0%</b>로 똑같은 광고를 8번 시험해요. 사람 수(<b>표본 크기</b>)를 키우면 8번의 결과가 어떻게 모일까요?</p>`,
       c:S=>{ const d=spreadSim(S.sn,S.srun); return ctl(range("한 번에 보는 사람 수","sn",S.sn,0,4,1,num(d.n)+"명","50명","5,000명")+act("resim","8번 새로 굴리기",1))+`<p>8번 결과가 <b>${d.lo.toFixed(1)}% ~ ${d.hi.toFixed(1)}%</b> 사이에 흩어져요. 보통 ±${d.me.toFixed(1)}%p쯤 흔들려요.</p>`; },
       r:`표본이 클수록 흔들림이 줄어드는 원리는 ‘통계와 데이터’ 앱의 ‘일부로 전체 알아내기’에서도 이어 볼 수 있어요.`,
       scene:S=>{ const d=spreadSim(S.sn,S.srun), B=chart(d.vals,{sp:58,w:44,d:58,unit:16,id:"sp",lag:20,tone:i=>Math.abs(d.vals[i]-4)>1.5?"bad":"acc"}), y0=4*16; return {B,L:[above(B[0],`최저 ${d.lo.toFixed(1)}%`,{tone:"mute"}),above(B[7],`최고 ${d.hi.toFixed(1)}%`,{tone:d.hi-d.lo>3?"bad":"ok"}),{id:"rf",x:0,y:76,z:0,dy:26,text:`표본 ${num(d.n)}명 · 보통 ±${d.me.toFixed(1)}%p 흔들림`,tone:"sun"}],W:[{p:[[-240,-35,y0],[240,-35,y0]],tone:"sun",over:1}],V:[[0,0,170]]}; }},
      {n:"필요한 수",k:"직접 해보기",h:"차이가 흔들림보다 커야 보여요",legend:"진짜 차이를 10번 중 8번 찾고, 우연에 속는 일을 5% 아래로 잡은 계산이에요.",
       b:`<p><b>차이가 흔들림보다 크려면</b> 몇 명이 필요할까요? 기준과 목표 차이를 바꿔 보세요.</p>`,
       c:S=>{ const p1=S.base/100, p2=(S.base+S.diff)/100, n=needN(p1,p2), me=1.96*Math.sqrt((p1*(1-p1)+p2*(1-p2))/n)*100; return ctl(range("원래 전환율","base",S.base,2,10,1,S.base+"%","2%","10%")+range("찾고 싶은 차이","diff",S.diff,1,4,.5,"+"+S.diff+"%p","+1%p","+4%p"))+`<p>집단당 <b>${num(n)}명</b>(합계 ${num(2*n)}명)이면 흔들림이 ±${me.toFixed(1)}%p로 줄어요.</p>`; },
       scene:S=>{ const p1=S.base/100, p2=(S.base+S.diff)/100, n=needN(p1,p2), me=1.96*Math.sqrt((p1*(1-p1)+p2*(1-p2))/n)*100, k=Math.min(1,Math.log10(n/100)/2.6), c=part("crowd","cr",-180,0,{w:110+k*60,d:95+k*45,n:Math.max(4,Math.min(16,Math.round(4+k*12)))}), rg=part("ads3Range","rg",140,0,{w:200,h:84,zero:.2,mid:.2+S.diff/6*.7,lo:.2+(S.diff-me)/6*.7,hi:Math.min(.95,.2+(S.diff+me)/6*.7),m:"green",tag:`차이 +${S.diff}%p`}); return {B:[c,rg],L:[under(c,`집단당 ${num(n)}명`,{tone:"sun"}),under(rg,`흔들림 ±${me.toFixed(1)}%p`,{tone:"ok"})],W:[{...link(c,rg),flow:go2(1.5)}]}; }},
      {n:"작은 차이",k:"직접 해보기",h:"차이가 반이면 사람은 네 배예요",legend:"원래 전환율 4.0% 기준으로 계산한 합계 인원이에요.",
       b:`<p>4%에서 6%로 뛰는 큰 차이는 금방 보여요. 하지만 4%에서 4.5% 같은 <b>작은 차이</b>를 찾으려면 사람이 얼마나 더 필요할까요?</p>`,
       c:S=>{ const ns=MDS.map(d=>2*needN(.04,.04+d/100)); return ctl(picks("찾고 싶은 차이 (기준 4%)","md",["+2.0%p","+1.0%p","+0.5%p"],S.md))+`<p>합계 <b>${num(ns[S.md])}명</b>이 필요해요. ${S.md===0?"+2%p는 넉넉한 차이라 수천 명이면 확인해요.":S.md===1?"차이가 반이 되자 사람은 <b>약 4배</b> 가까이 뛰었어요.":"차이를 또 반으로 줄이니 <b>5만 명</b> 넘게 필요해요."}</p>`; },
       r:`방문자가 적은 가게는 작은 색 변경보다 차이가 크게 날 변화를 먼저 시험해요.`,
       scene:S=>{ const ns=MDS.map(d=>2*needN(.04,.04+d/100)), mx=ns[2], B=chart(ns,{sp:155,w:88,d:74,unit:175/mx,id:"md",lag:50,tone:i=>i===S.md?(i===2?"bad":"sun"):"acc"}); return {B,L:B.map((b,i)=>(i===1?under:above)(b,`+${MDS[i]}%p · ${big(ns[i])}명`,{tone:i===S.md?(i===2?"bad":"sun"):"mute"})),V:[[0,0,195]]}; }},
      {n:"걸리는 날",k:"직접 해보기",h:"하루 방문자로 기간을 계산해요",legend:"소소 문구점의 하루 방문자 기준으로 계산한 기간이에요.",
       b:`<p>필요한 합계 인원을 <b>하루 방문자 수</b>로 나누면 걸리는 날이 나와요. 소소 문구점의 실험은 며칠이 걸릴까요?</p>`,
       c:S=>{ const tot=2*needN(.04,S.dayD?.05:.06), days=Math.ceil(tot/S.dayV); return ctl(range("하루 방문자 (A+B 합계)","dayV",S.dayV,100,2000,100,num(S.dayV)+"명","100명","2,000명")+picks("찾고 싶은 차이","dayD",["+2%p (약 3,700명)","+1%p (약 13,500명)"],S.dayD))+`<p><b>${days}일</b> 걸려요. ${days<=14?"2주 안에 끝낼 수 있어요. 요일 차이를 고르게 보려고 최소 7일은 채워요.":days<=45?"한 달 안팎이라 해 볼 만해요. 중간에 큰 행사가 겹치지 않게 잡아요.":"너무 길어요! 몇 달 동안 계절과 유행이 바뀌어 실험이 흔들려요."}</p>`; },
       scene:S=>{ const tot=2*needN(.04,S.dayD?.05:.06), days=Math.ceil(tot/S.dayV), c=part("crowd","cr",-250,0,{w:120,d:105,n:Math.max(4,Math.min(12,Math.round(S.dayV/180)))}), ck=part("clock","ck",-40,0,{t:Math.min(.98,days/60),st:days>45?"bad":"ok"}), b=part("bar","dy",150,0,{w:76,d:64,h:Math.min(175,12+days*2.2),m:days<=14?"green":days<=45?"sun":"bad",grow:1}), sh=part("ads3Shop","sh",300,0,{m:"sun",tag:"문구"}); return {B:[c,ck,b,sh],L:[under(c,`하루 ${num(S.dayV)}명`),under(ck,"걸리는 기간"),above(b,days+"일",{tone:days>45?"bad":days<=14?"ok":"sun"}),under(sh,"소소 문구점")],W:[{...link(c,ck),flow:go2(1.4)},link(ck,b)],V:[[150,0,190]]}; }},
      {n:"일찍 끝내면",k:"직접 해보기",h:"앞섰다고 일찍 끝내면 속아요",legend:"실력이 똑같은 두 광고(둘 다 4%)를 20번 시험한 모의실험이에요.",
       b:`<p>두 광고는 사실 <b>완전히 똑같아요.</b> 1,000명씩 모으기로 해 놓고, 중간에 엿보다가 앞설 때 멈추면 몇 번이나 속을까요?</p>`,
       c:S=>{ const d=peekSim(S.stopK,S.prun); return ctl(picks("확인 방식","stopK",["끝에서만 1번","5번 엿보기","10번 엿보기"],S.stopK)+GAP+act("runPeek","20번 새로 돌려 보기",1))+`<p>20번 중 <b>${d.fake}번</b>이나 가짜 승자가 나왔어요. ${S.stopK===0?"끝에서만 한 번 보면 20번 중 1번꼴로만 속아요.":"자주 엿볼수록 우연한 출렁임에 걸려 속기 쉬워요."}</p>`; },
       r:`이걸 엿보기 문제라고 해요. 정한 인원이 찰 때까지는 멈추지 않아요.`,
       scene:S=>{ const d=peekSim(S.stopK,S.prun), ck=part("clock","ck",-250,0,{t:S.stopK===0?1:.35,st:d.fake>2?"bad":"ok"}), pd=part("pad","pd",90,0,{w:310,d:215,h:10}), tiles=d.res.map((f,i)=>part("pack","t"+i,-20+(i%5)*56,-68+Math.floor(i/5)*46,{z:10,w:42,d:34,h:f?36:20,m:f?"bad":"green",text:f?"속음":"정상",fs:11})); return {B:[ck,pd,...tiles],L:[under(ck,`${d.k}번 확인`),above(pd,`20번 중 가짜 승자 ${d.fake}번`,{tone:d.fake>2?"bad":"ok",dy:-125})],W:[link(ck,pd)]}; }},
      {n:"작은 가게",k:"개념",h:"클릭이 적은 가게는 어떻게 할까요?",legend:EX,
       b:`<p>하루 클릭이 30번뿐인 가게는 몇천 명을 모으기 어려워요. 작은 문구 대신 <b>큰 변화</b>를 시험하거나, <b>장바구니·클릭</b>처럼 자주 나오는 행동을 먼저 봐요.</p><p>표본이 아주 적다면 손님에게 직접 물어보는 편이 나아요.</p>`,
       r:`A/B 테스트는 방문자가 넉넉할 때 빛나요. 작은 가게는 큰 가설과 손님 대화로 먼저 방향을 잡아요.`,
       scene:()=>{ const sh=part("ads3Shop","sh",-260,0,{m:"sun",tag:"작은가게"}), b1=part("ads3Board","b1",10,-135,{m:"acc",icon:"star",tag:"큰 변화"}), b2=part("pack","b2",20,0,{w:64,d:54,h:48,m:"sun",text:"담기"}), b3=part("person","b3",20,135,{w:44,d:44,h:66,m:"green"}), d=part("doc","nt",230,0,{w:62,d:22,h:76,m:"white"}); return {B:[sh,b1,b2,b3,d],L:[under(sh,"하루 30클릭"),above(b1,"① 큰 변화 시험"),under(b2,"② 앞단계 먼저",{tone:"sun"}),under(b3,"③ 손님에게 묻기",{tone:"ok"}),above(d,"방향 잡기")],W:[link(sh,b1,{at:-125}),link(sh,b2),link(sh,b3,{at:-125}),link(b1,d,{at:135}),link(b2,d),link(b3,d,{at:135})]}; }}
    ]};
})();

const NOISE=(()=>{
  const erf=x=>{ const s=x<0?-1:1, a=Math.abs(x), t=1/(1+.3275911*a), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-a*a); return s*y; };
  const normCDF=z=>.5*(1+erf(z/Math.SQRT2));
  const binom=(r,n,p)=>{ let c=0; for(let i=0;i<n;i++) if(r()<p) c++; return c; };
  const zPval=(p1,p2,n)=>{ const pm=(p1+p2)/2, se=Math.sqrt(Math.max(1e-9,2*pm*(1-pm)/n)); return 2*(1-normCDF(Math.abs(p2-p1)/se)); };
  const PNS=[100,250,500,1000,2000], CNS=[100,300,800,2000,4000], ALPHAS=[.10,.05,.01];
  const daySim=memo((dn,run)=>{ const r=rng(3301+dn*17+run*89), v=seq(14,()=>binom(r,dn,.04)/dn*100); return {v,lo:Math.min(...v),hi:Math.max(...v)}; });
  const fpSim=memo((ai,run)=>{
    const r=rng(3340+ai*59+run*83), cut=ALPHAS[ai], res=[];
    for(let i=0;i<20;i++){ const ka=binom(r,500,.04), kb=binom(r,500,.04); res.push(zPval(ka/500,kb/500,500)<cut?1:0); }
    return {res,fp:res.reduce((a,b)=>a+b,0)};
  });
  const armsSim=memo((k,run)=>{ const r=rng(3380+k*41+run*71), v=seq(k,()=>binom(r,300,.04)/300*100), hi=Math.max(...v), idx=v.indexOf(hi); return {v,hi,idx}; });
  const bayesProb=(ka,kb)=>{ const ma=(ka+1)/502, mb=(kb+1)/502, va=ma*(1-ma)/503, vb=mb*(1-mb)/503; return normCDF((mb-ma)/Math.sqrt(va+vb)); };
  const ENV=[
    {n:"평일 vs 주말",a:"평일(수)",b:"주말(토)",base:3.5,boost:2.0,why:"주말에는 여유가 있어 원래 잘 사요."},
    {n:"맑은 날 vs 비 오는 날",a:"맑은 날",b:"비 오는 날",base:3.5,boost:1.8,why:"비 오는 날은 집에서 쇼핑을 더 해요."},
    {n:"월말 vs 월급날",a:"월말",b:"월급날",base:3.5,boost:2.2,why:"월급날 직후에는 지갑이 쉽게 열려요."}
  ];
  return {id:"noise",title:"우연일 수도 있어요",sub:"숫자가 조금 높다고 진짜 더 좋은 광고는 아니에요.",legend:SIM,key:"우연 p값 믿음 범위 신뢰 구간 거짓 양성 다중 비교 요일 효과 이길 확률",
    init:()=>({step:0,dn:100,drun:1,pn:2,pgap:1.5,cn:1,alpha:1,frun:1,arms:6,arun:1,env:0,envFix:0,ba:18,bb:24}),
    acts:{rerollDay:S=>{ S.drun++; }, runFP:S=>{ S.frun++; }, rollArms:S=>{ S.arun++; }},
    goals:[["같은 광고의 날마다 출렁임",0],["우연일 가능성과 믿음 범위",1],["거짓 승자와 여러 번 비교",3],["요일·날씨 착시 피하기",5],["이길 확률로 읽기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const d=daySim(S.dn,S.drun); return [["진짜 전환율","4.0% (고정)",0],["최저 날",d.lo.toFixed(1)+"%",1],["최고 날",d.hi.toFixed(1)+"%",1]]; }
      if(s===1){ const pv=zPval(.04,.04+S.pgap/100,PNS[S.pn]); return [["관찰 차이","+"+S.pgap.toFixed(1)+"%p",0],["우연 가능성(p값)",pv<.001?"0.1% 미만":(pv*100).toFixed(1)+"%",1]]; }
      if(s===2){ const n=CNS[S.cn], me=1.96*Math.sqrt((.04*.96+.052*.948)/n)*100, lo=1.2-me, hi=1.2+me; return [["관찰 차이","+1.2%p",0],["95% 믿음 범위",`${lo>0?"+":""}${lo.toFixed(1)}~+${hi.toFixed(1)}%p`,1]]; }
      if(s===3){ const d=fpSim(S.alpha,S.frun); return [["판정 기준",["10%","5%","1%"][S.alpha],0],["20번 중 속음",d.fp+"번",d.fp?1:0]]; }
      if(s===4){ const d=armsSim(S.arms,S.arun); return [["동일 실력 후보",S.arms+"개",0],["1등 착시값",d.hi.toFixed(1)+"%",1],["속을 확률",pct(1-Math.pow(.95,S.arms-1)),1]]; }
      if(s===5){ const e=ENV[S.env]; return [["바깥 요인",e.n,0],["착시 크기",S.envFix?"0%p (없음)":`+${e.boost.toFixed(1)}%p`,1]]; }
      const pr=bayesProb(S.ba,S.bb); return [["A 전환율",(S.ba/5).toFixed(1)+"%",0],["B 전환율",(S.bb/5).toFixed(1)+"%",0],["B가 나을 확률",pct(pr),1]];
    },
    steps:[
      {n:"날마다 다름",k:"직접 해보기",h:"같은 광고도 날마다 출렁여요",legend:"진짜 전환율이 4.0%로 고정된 광고의 14일 모의실험이에요.",
       b:`<p>달빛 양말 가게의 <b>똑같은 광고</b>를 14일 동안 그대로 뒀어요. 아무것도 안 바꿨는데 하루 숫자는 왜 들쭉날쭉할까요?</p>`,
       c:S=>{ const d=daySim(S.dn,S.drun); return ctl(range("하루 클릭 수","dn",S.dn,50,500,50,S.dn+"명","50명","500명")+act("rerollDay","14일 다시 굴리기",1))+`<p>같은 광고인데 <b>${d.lo.toFixed(1)}% ~ ${d.hi.toFixed(1)}%</b> 사이를 오가요. ${S.dn<=150?"하루 클릭이 적으면 우연한 출렁임이 아주 커요.":"하루 클릭이 많아질수록 4% 근처로 잠잠해져요."}</p>`; },
       r:`어제보다 떨어졌다고 바로 광고를 끄면, 실력이 아니라 우연한 출렁임에 휘둘리는 거예요.`,
       scene:S=>{ const d=daySim(S.dn,S.drun), loI=d.v.indexOf(d.lo), hiI=d.v.indexOf(d.hi), B=chart(d.v,{sp:36,w:26,d:54,unit:16,id:"dy",lag:12,tone:i=>i===hiI?"sun":i===loI?"bad":"acc"}); return {B,L:[above(B[hiI],`최고 ${d.hi.toFixed(1)}%`,{tone:"sun"}),under(B[loI],`최저 ${d.lo.toFixed(1)}%`,{tone:"bad"})],W:[{p:[[-260,-30,64],[260,-30,64]],tone:"sun",over:1}],V:[[0,0,170]]}; }},
      {n:"우연일 가능성",k:"직접 해보기",h:"차이가 우연으로 나올 가능성",legend:"A는 4.0% 기준, 두 집단 크기가 같을 때 계산한 p값이에요.",
       b:`<p>B가 A보다 높게 나왔어요. 둘이 사실 똑같을 때, 이만큼의 차이가 <b>우연만으로 나올 가능성</b>을 <b>p값</b>이라고 해요.</p>`,
       c:S=>{ const n=PNS[S.pn], pv=zPval(.04,.04+S.pgap/100,n); return ctl(range("집단당 사람 수","pn",S.pn,0,4,1,num(n)+"명","100명","2,000명")+range("관찰된 차이","pgap",S.pgap,.5,3,.5,"+"+S.pgap.toFixed(1)+"%p","+0.5%p","+3.0%p"))+`<p>우연으로 나올 가능성은 <b>${pv<.001?"0.1% 미만":(pv*100).toFixed(1)+"%"}</b>예요. ${pv<.05?"5% 아래라 우연이라고 보기 어려워요.":"꽤 흔히 나오는 우연이라 아직 B가 낫다고 단정하기 일러요."}</p>`; },
       r:`p값의 자세한 원리는 ‘통계와 데이터’ 앱의 ‘우연일까 아닐까’에서 이어 볼 수 있어요.`,
       scene:S=>{ const n=PNS[S.pn], pv=zPval(.04,.04+S.pgap/100,n), ok=pv<.05, a=part("ads3Board","adA",-230,-90,{m:"acc",icon:"photo",tag:"A"}), b=part("ads3Board","adB",-230,105,{m:"sun",icon:"star",tag:"B",win:ok?1:0}), bar=part("bar","pv",40,0,{w:88,d:74,h:8+Math.min(1,pv)*170,m:ok?"green":"bad",grow:1}), sf=part("safe","sf",230,0,{w:74,d:62,h:74,icon:ok?"check":"x",m:ok?"green":"steel"}); return {B:[a,b,bar,sf],L:[under(a,"A 4.0%"),under(b,`B ${(4+S.pgap).toFixed(1)}%`),above(bar,`우연 ${pv<.001?"0.1% 미만":(pv*100).toFixed(1)+"%"}`,{tone:ok?"ok":"bad"}),under(sf,ok?"우연 보기 어려움":"우연 가능",{tone:ok?"ok":"bad"})],W:[link(a,bar,{at:-95}),link(b,bar,{at:-95}),link(bar,sf)],V:[[40,0,195]]}; }},
      {n:"믿음 범위",k:"직접 해보기",h:"하나의 점 대신 범위로 봐요",legend:"A 4.0%, B 5.2%(+1.2%p 차이)일 때의 95% 믿음 범위예요.",
       b:`<p>“B가 +1.2%p 높다”는 숫자 하나만 보면 좋아 보여요. 하지만 흔들림을 담은 <b>믿음 범위(신뢰 구간)</b>가 0%에 걸치면, B가 오히려 낮을 수도 있어요.</p>`,
       c:S=>{ const n=CNS[S.cn], me=1.96*Math.sqrt((.04*.96+.052*.948)/n)*100, lo=1.2-me, hi=1.2+me; return ctl(range("집단당 사람 수","cn",S.cn,0,4,1,num(n)+"명","100명","4,000명"))+`<p>믿음 범위는 <b>${lo>0?"+":""}${lo.toFixed(1)}%p ~ +${hi.toFixed(1)}%p</b>예요. ${lo<=0?"0%를 걸쳐서 아직 B가 진짜 앞선다고 말하기 어려워요.":"범위 전체가 0% 위예요. B가 앞선다고 볼 근거가 생겼어요."}</p>`; },
       r:`점 하나 대신 범위를 함께 적으면 “차이가 얼마나 흔들리는지” 한눈에 보여요.`,
       scene:S=>{ const n=CNS[S.cn], me=1.96*Math.sqrt((.04*.96+.052*.948)/n)*100, lo=1.2-me, hi=1.2+me, map=v=>Math.max(.05,Math.min(.95,.42+v/12)), ok=lo>0; const cr=part("crowd","cr",-210,0,{w:125,d:105,n:Math.max(4,Math.min(16,Math.round(4+S.cn*3)))}), rg=part("ads3Range","rg",115,0,{w:240,h:96,zero:map(0),mid:map(1.2),lo:map(lo),hi:map(hi),m:ok?"green":"bad",tag:`${lo>0?"+":""}${lo.toFixed(1)} ~ +${hi.toFixed(1)}%p`}); return {B:[cr,rg],L:[under(cr,`집단당 ${num(n)}명`),above(rg,ok?"0% 위로 벗어남":"0%를 걸침 (아직 불확실)",{tone:ok?"ok":"bad"}),under(rg,"빨간 선이 차이 0%")],W:[link(cr,rg)]}; }},
      {n:"거짓 양성",k:"직접 해보기",h:"차이가 없어도 가끔 속아요",legend:"실력이 똑같은 두 광고(둘 다 4%, 각 500명)를 20번 시험했어요.",
       b:`<p>기준을 5%로 잡아도, <b>똑같은 두 광고</b>를 20번 시험하면 1번쯤은 “차이가 있다”고 잘못 떠요. 이걸 <b>거짓 양성</b>이라고 해요.</p>`,
       c:S=>{ const d=fpSim(S.alpha,S.frun); return ctl(picks("판정 기준","alpha",["느슨 10%","보통 5%","엄격 1%"],S.alpha)+GAP+act("runFP","20번 새로 시험하기",1))+`<p>20번 중 <b>${d.fp}번</b> 속았어요. ${S.alpha===0?"느슨하면 열 번 중 한 번꼴로 가짜 승자가 나와요.":S.alpha===1?"5% 기준은 스무 번 중 한 번꼴로 속는 셈이에요.":"엄격하면 덜 속지만, 진짜 차이를 찾으려면 사람이 더 필요해요."}</p>`; },
       r:`우연이 0%는 될 수 없어요. 큰 결정은 매출까지 함께 보고 확인해요.`,
       scene:S=>{ const d=fpSim(S.alpha,S.frun), sf=part("safe","sf",-250,0,{w:76,d:64,h:76,icon:"shield",m:["bad","sun","green"][S.alpha]}), pd=part("pad","pd",90,0,{w:310,d:215,h:10}), tiles=d.res.map((f,i)=>part("pack","f"+i,-20+(i%5)*56,-68+Math.floor(i/5)*46,{z:10,w:42,d:34,h:f?36:20,m:f?"bad":"steel",text:f?"속음":"같음",fs:11})); return {B:[sf,pd,...tiles],L:[under(sf,`기준 ${["10%","5%","1%"][S.alpha]}`),above(pd,`20번 중 속은 횟수 ${d.fp}번`,{tone:d.fp?"bad":"ok",dy:-125})],W:[link(sf,pd)]}; }},
      {n:"여러 번 비교",k:"직접 해보기",h:"후보를 많이 깔면 가짜 승자가 나와요",legend:"모든 후보의 진짜 전환율은 4.0%로 똑같아요 (후보당 300명).",
       b:`<p>광고 시안을 여러 개 띄우고 “제일 높은 1등만 쓰자!” 하면 어떨까요? 실력이 <b>모두 똑같아도</b> 운 좋은 1등이 튀어 올라요.</p>`,
       c:S=>{ const d=armsSim(S.arms,S.arun), fp=1-Math.pow(.95,S.arms-1); return ctl(range("동시에 겨루는 광고 수","arms",S.arms,2,12,2,S.arms+"개","2개","12개")+act("rollArms","새로 겨루기",1))+`<p>모두 똑같은 4.0%인데 1등은 <b>${d.hi.toFixed(1)}%</b>로 떴어요. 후보가 ${S.arms}개면 하나라도 우연히 튈 확률이 <b>${pct(fp)}</b>예요.</p>`; },
       r:`여러 개를 한꺼번에 비교할 때 가짜 승자가 생기는 걸 <b>다중 비교 문제</b>라고 해요. 후보를 줄이거나 1등을 다시 확인해요.`,
       scene:S=>{ const d=armsSim(S.arms,S.arun), sp=Math.min(72,Math.floor(460/S.arms)), B=chart(d.v,{sp,w:Math.min(44,sp-10),d:54,unit:18,id:"ar",lag:15,tone:i=>i===d.idx?"bad":"acc"}); return {B,L:[above(B[d.idx],`운 좋은 1등 ${d.hi.toFixed(1)}%`,{tone:"bad"}),{id:"rf",x:0,y:74,z:0,dy:26,text:`진짜 실력은 모두 4.0%`,tone:"mute"}],W:[{p:[[-250,-30,72],[250,-30,72]],tone:"sun",over:1}],V:[[0,0,175]]}; }},
      {n:"요일과 날씨",k:"직접 해보기",h:"요일과 행사가 숫자를 흔들어요",legend:EX,
       b:`<p>두 광고 실력은 똑같이 3.5%예요. 다른 날에 띄우면 <b>요일과 날씨 효과</b>가 실력처럼 섞여요.</p>`,
       c:S=>{ const e=ENV[S.env], pa=e.base, pb=S.envFix?e.base:e.base+e.boost; return ctl(picks("바깥 상황","env",["평일·주말","맑음·비","월말·월급날"],S.env)+GAP+picks("실험 방법","envFix",["다른 날 띄움","같은 날 반반"],S.envFix))+`<p>${S.envFix?`같은 날에 나눠 띄우니 둘 다 <b>${pa.toFixed(1)}%</b>로 착시가 사라졌어요.`:`${e.why} ${e.b}에 띄운 B가 <b>+${e.boost.toFixed(1)}%p</b> 높아 보여요.`}</p>`; },
       r:`그래서 실험은 보통 <b>최소 7일</b> 단위로 채워 평일과 주말을 모두 담아요.`,
       scene:S=>{ const e=ENV[S.env], pa=e.base, pb=S.envFix?e.base:e.base+e.boost, a=part("ads3Board","adA",-210,-95,{m:"acc",icon:"photo",tag:"A"}), b=part("ads3Board","adB",-210,105,{m:"sun",icon:"star",tag:"B"}), ck=part("clock","ck",-20,5,{t:S.envFix?.5:.85,st:S.envFix?"ok":"bad"}), ba=part("bar","ba",180,-95,{w:70,d:60,h:10+pa*22,m:"acc",grow:1}), bb=part("bar","bb",180,105,{w:70,d:60,h:10+pb*22,m:S.envFix?"sun":"bad",grow:1}); return {B:[a,b,ck,ba,bb],L:[above(a,S.envFix?"같은 날 A":e.a+" A"),under(b,S.envFix?"같은 날 B":e.b+" B",{tone:S.envFix?"mute":"bad"}),above(ck,S.envFix?"조건 같음":"날짜 다름",{tone:S.envFix?"ok":"bad"}),above(ba,pa.toFixed(1)+"%"),above(bb,pb.toFixed(1)+"%",{tone:S.envFix?"sun":"bad"})],W:[link(a,ck,{at:-110}),link(b,ck,{at:-110}),link(ck,ba,{at:85}),link(ck,bb,{at:85})],V:[[180,0,175]]}; }},
      {n:"이길 확률",k:"직접 해보기",h:"“B가 이길 확률 87%”처럼 말해요",legend:"두 집단 각 500명일 때 B가 더 나을 확률을 베이지안 방식으로 근사했어요.",
       b:`<p>p값보다 직관적으로 <b>“B가 A보다 나을 확률이 몇 %”</b>라고 말하는 방법도 있어요. 구매 수를 바꿔 보세요.</p>`,
       c:S=>{ const pr=bayesProb(S.ba,S.bb); return ctl(range("A 구매 (500명 중)","ba",S.ba,10,30,2,S.ba+"명","10명","30명")+range("B 구매 (500명 중)","bb",S.bb,10,30,2,S.bb+"명","10명","30명"))+`<p>B가 A보다 나을 확률은 <b>${pct(pr)}</b>예요. ${pr>=.95?"95% 이상이라 B로 바꿔 볼 만해요.":pr<=.05?"A가 훨씬 유리해요.":"아직 확실하지 않아서 조금 더 지켜보는 편이 안전해요."}</p>`; },
       r:`이걸 베이지안 접근이라고 해요. 말은 쉽지만 표본이 적을 때 성급히 멈추지 않도록 기준(예: 95%)을 지켜요.`,
       scene:S=>{ const pr=bayesProb(S.ba,S.bb), a=part("ads3Board","adA",-210,-110,{m:"acc",icon:"photo",tag:"A",win:pr<=.05?1:0}), b=part("ads3Board","adB",-210,115,{m:"sun",icon:"star",tag:"B",win:pr>=.95?1:0}), ba=part("bar","ba",100,-110,{w:76,d:64,h:8+(1-pr)*165,m:"acc",grow:1}), bb=part("bar","bb",100,115,{w:76,d:64,h:8+pr*165,m:pr>=.95?"green":"sun",grow:1}); return {B:[a,b,ba,bb],L:[above(a,`A ${S.ba}명`),under(b,`B ${S.bb}명`),above(ba,`A 우세 ${pct(1-pr)}`),above(bb,`B 우세 ${pct(pr)}`,{tone:pr>=.95?"ok":"sun"})],V:[[100,-110,185],[100,115,185]]}; }}
    ]};
})();

const ATTRIB=(()=>{
  // 5명의 구매 길: 규칙마다 1위 광고가 바뀜! (0:영상, 1:소셜, 2:검색)
  const NAMES=["영상","소셜","검색"], PATHS=[[0,1,2],[0,1],[1,2],[1,2],[0,1,2]];
  const score=m=>{ const s=[0,0,0]; PATHS.forEach(p=>{ if(m===0) s[p.at(-1)]+=1; else if(m===1) s[p[0]]+=1; else p.forEach(k=>s[k]+=1/p.length); }); return s; };
  const SHARE=[
    {n:"고르게 나누기",w:[1/3,1/3,1/3],txt:"거친 세 광고에 <b>똑같이 3분의 1</b>씩 나눠 줘요. 공평하지만 영향이 적은 클릭도 똑같이 받아요."},
    {n:"최근에 더 주기",w:[1/7,2/7,4/7],txt:"구매에 <b>가까울수록 점수를 크게</b> 줘요. 마지막 클릭과 균등의 중간쯤이에요."},
    {n:"처음·마지막 중시",w:[.4,.2,.4],txt:"가게를 <b>처음 알린 광고</b>와 <b>구매를 끝낸 광고</b>에 40%씩, 중간에 20%를 줘요."}
  ];
  const VW=[
    {n:"클릭만 인정",cnt:0,txt:"눌러서 들어온 건만 세면 영상 광고는 <b>0건</b>으로 나와요. 알리는 힘이 숨어 버려요."},
    {n:"본 뒤 1일 안 인정",cnt:6,txt:"영상을 보고 하루 안에 찾아온 <b>6건</b>을 공으로 쳐 줘요. 기억이 생생한 구간이에요."},
    {n:"본 뒤 7일 안 인정",cnt:18,txt:"일주일 전 스쳐 본 사람까지 <b>18건</b>으로 잡혀요. 원래 살 사람까지 공을 챙길 위험이 커요."}
  ];
  return {id:"attrib",title:"어느 광고 덕에 샀을까",sub:"손님은 광고 여러 개를 거쳐 사요. 공을 어떻게 나눌까요?",legend:EX,key:"기여 분석 어트리뷰션 마지막 클릭 처음 클릭 균등 배분 조회 전환 짝꿍 효과",
    init:()=>({step:0,lastK:0,ft:0,shareM:0,mod:0,vw:0,pair:0}),
    goals:[["손님이 거치는 광고 길",0],["마지막 클릭과 처음 클릭",1],["점수를 고르게 나누기",3],["규칙에 따라 바뀌는 순위",4],["조회 전환과 짝꿍 효과",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["거친 광고","3개",0],["최종 구매","1건 (2만 원)",1]];
      if(s===1) return [["기여 규칙","마지막 클릭",0],["100% 받는 광고",["검색","소셜","알림 쪽지"][S.lastK],1]];
      if(s===2) return [["영상 광고",S.ft?"0원":"20,000원",S.ft?0:1],["검색 광고",S.ft?"20,000원":"0원",S.ft?1:0]];
      if(s===3){ const w=SHARE[S.shareM].w; return [["영상",num(w[0]*30000)+"원",0],["소셜",num(w[1]*30000)+"원",0],["검색",num(w[2]*30000)+"원",1]]; }
      if(s===4){ const sc=score(S.mod), top=sc.indexOf(Math.max(...sc)); return [["기여 규칙",["마지막 클릭","처음 클릭","고르게 나누기"][S.mod],0],["1위 광고",`${NAMES[top]} (${sc[top].toFixed(1)}건)`,1]]; }
      if(s===5){ const v=VW[S.vw]; return [["인정 기준",v.n,0],["영상 광고 실적",v.cnt+"건",1]]; }
      return [["영상 광고",S.pair?"꺼짐":"켜짐",0],["검색 구매",S.pair?"22건":"40건",1],["전체 구매",S.pair?"22건":"45건",1]];
    },
    steps:[
      {n:"손님의 길",k:"개념",h:"사기 전에 광고 여러 개를 봐요",
       b:`<p>손님은 광고 하나만 보고 바로 사지 않아요. 첫날 <b>영상 광고</b>로 달빛 양말 가게를 알고, 며칠 뒤 <b>소셜 광고</b>를 누르고, 마지막에 <b>검색 광고</b>를 눌러 샀어요.</p><p>이 구매 1건의 공을 어느 광고에 돌릴지 정하는 규칙이 <b>기여 분석</b>이에요.</p>`,
       r:`광고가 여러 곳에 퍼져 있을수록 “누구 덕에 샀나”를 따지는 규칙이 예산을 좌우해요.`,
       scene:()=>{ const u=part("person","u",-310,0,{w:40,d:40,h:60}), a1=part("ads3Board","a1",-155,0,{m:"violet",icon:"play",tag:"영상"}), a2=part("ads3Board","a2",0,0,{m:"sun",icon:"heart",tag:"소셜"}), a3=part("ads3Board","a3",155,0,{m:"acc",icon:"search",tag:"검색"}), sh=part("ads3Shop","sh",315,0,{tag:"구매"}); return {B:[u,a1,a2,a3,sh],L:[under(u,"손님"),above(a1,"1일차 · 알게 됨"),under(a2,"4일차 · 관심"),above(a3,"7일차 · 클릭"),under(sh,"구매 1건!",{tone:"sun"})],W:[{...link(u,a1),flow:go2(1.4)},{...link(a1,a2),flow:go2(1.4)},{...link(a2,a3),flow:go2(1.4)},{...link(a3,sh),flow:go2(1.4,"green")}]}; }},
      {n:"마지막 클릭",k:"직접 해보기",h:"마지막에 누른 광고에 다 줘요",
       b:`<p>가장 많이 쓰는 규칙은 <b>마지막 클릭 기여</b>예요. 구매 바로 직전에 누른 광고 하나에 점수 100%를 몰아줘요.</p>`,
       c:S=>ctl(picks("마지막에 누른 광고","lastK",["검색 광고","소셜 광고","알림 쪽지"],S.lastK))+`<p><b>${["검색 광고","소셜 광고","알림 쪽지"][S.lastK]}</b>만 100%를 가져가요. 가게를 처음 알린 영상 광고는 점수가 <b>0%</b>가 돼요.</p>`,
       r:`계산이 간단해 기본값으로 많이 쓰지만, 앞단계에서 관심을 만든 광고를 과소평가하기 쉬워요.`,
       scene:S=>{ const ic=["search","heart","mail"][S.lastK], nm=["검색","소셜","쪽지"][S.lastK], a1=part("ads3Board","a1",-230,0,{m:"violet",icon:"play",tag:"영상",st:"off"}), a2=part("ads3Board","a2",-75,0,{m:"sun",icon:"heart",tag:"소셜",st:"off"}), a3=part("ads3Board","a3",85,0,{m:"acc",icon:ic,tag:nm,win:1}), sh=part("ads3Shop","sh",270,0,{tag:"구매"}); return {B:[a1,a2,a3,sh],L:[above(a1,"0%",{tone:"mute"}),under(a2,"0%",{tone:"mute"}),above(a3,`${nm} 100%`,{tone:"sun"}),under(sh,"구매 1건")],W:[link(a1,a2),link(a2,a3),{...link(a3,sh),flow:go2(1.2,"sun")}]}; }},
      {n:"처음 클릭",k:"직접 해보기",h:"처음 알려 준 광고에 다 줘요",
       b:`<p>반대로 <b>처음 클릭 기여</b>는 가게를 맨 처음 알려 준 광고에 100%를 줘요. 똑같은 손님의 길인데 점수가 어떻게 바뀔까요?</p>`,
       c:S=>ctl(picks("기여 규칙 비교","ft",["처음 클릭에 100%","마지막 클릭에 100%"],S.ft))+`<p>같은 구매 2만 원인데 ${S.ft?"<b>검색 광고가 2만 원</b>, 영상은 0원이 돼요.":"<b>영상 광고가 2만 원</b>, 검색은 0원이 돼요."} 중간의 소셜 광고는 둘 다 0원이에요.</p>`,
       r:`가게를 막 열어 이름을 알릴 때는 처음 클릭을, 바로 살 사람을 잡을 때는 마지막 클릭을 참고해요.`,
       scene:S=>{ const a1=part("ads3Board","a1",-225,0,{m:"violet",icon:"play",tag:"영상",st:S.ft?"off":"ok",win:S.ft?0:1}), a2=part("ads3Board","a2",-65,0,{m:"sun",icon:"heart",tag:"소셜",st:"off"}), a3=part("ads3Board","a3",95,0,{m:"acc",icon:"search",tag:"검색",st:S.ft?"ok":"off",win:S.ft?1:0}), sh=part("ads3Shop","sh",275,0,{tag:"2만원"}); return {B:[a1,a2,a3,sh],L:[above(a1,S.ft?"영상 0원":"영상 2만 원",{tone:S.ft?"mute":"sun"}),under(a2,"소셜 0원",{tone:"mute"}),above(a3,S.ft?"검색 2만 원":"검색 0원",{tone:S.ft?"sun":"mute"}),under(sh,"달빛 양말 가게")],W:[{...link(a1,a2),flow:S.ft?null:go2(1.4,"sun")},{...link(a2,a3)},{...link(a3,sh),flow:S.ft?go2(1.4,"sun"):null}]}; }},
      {n:"고르게 나누기",k:"직접 해보기",h:"거친 광고끼리 나눠 가져요",legend:SIM,
       b:`<p>하나에만 몰아주면 억울한 광고가 생겨요. 3만 원짜리 구매를 길 위의 세 광고가 <b>나눠 갖는</b> 방식들을 비교해 보세요.</p>`,
       c:S=>{ const m=SHARE[S.shareM]; return ctl(picks("나누는 규칙","shareM",SHARE.map(x=>x.n),S.shareM))+`<p>${m.txt}</p>`; },
       r:`나눠 주면 공정해 보이지만, 사실 구매에 영향이 없던 클릭에도 점수가 돌아가는 약점이 있어요.`,
       scene:S=>{ const w=SHARE[S.shareM].w, xs=[-240,0,240], ms=["violet","sun","acc"], ic=["play","heart","search"], boards=xs.map((x,i)=>part("ads3Board","a"+i,x,85,{m:ms[i],icon:ic[i],tag:NAMES[i]})), bars3=xs.map((x,i)=>part("bar","b"+i,x,-85,{w:72,d:60,h:10+w[i]*230,m:ms[i],grow:1})); return {B:[...bars3,...boards],L:[...bars3.map((b,i)=>above(b,`${NAMES[i]} ${num(w[i]*30000)}원`,{tone:i===2&&S.shareM===1?"sun":"mute"})),...boards.map((b,i)=>under(b,`${Math.round(w[i]*100)}%`))],W:[link(boards[0],boards[1]),link(boards[1],boards[2])],V:[[0,-85,180]]}; }},
      {n:"순위 바뀜",k:"직접 해보기",h:"규칙을 고르면 1등 광고가 바뀌어요",legend:"손님 5명의 구매 길(영상→소셜→검색 등)로 계산한 결과예요.",
       b:`<p>손님 5명의 똑같은 구매 기록이에요. <b>기여 방식</b>을 직접 골라 보세요. 어느 광고가 1등일까요?</p>`,
       c:S=>{ const sc=score(S.mod), ord=[0,1,2].sort((a,b)=>sc[b]-sc[a]); return ctl(picks("기여 방식","mod",["마지막 클릭","처음 클릭","고르게 나누기"],S.mod))+table(["순위","광고","인정 구매"],ord.map((k,i)=>[`<b>${i+1}위</b>`,NAMES[k],sc[k].toFixed(1)+"건"]))+`<p>기록은 같은데 규칙만 바꾸니 <b>${NAMES[ord[0]]} 광고</b>가 1등이에요! 규칙을 모르고 광고를 끄면 돕던 광고를 자르게 돼요.</p>`; },
       scene:S=>{ const sc=score(S.mod), top=sc.indexOf(Math.max(...sc)), p1=part("ads3Board","p0",-290,-115,{w:72,d:24,h:88,m:"violet",icon:"play",tag:"영상",st:S.mod===0?"off":"ok"}), p2=part("ads3Board","p1",-290,0,{w:72,d:24,h:88,m:"sun",icon:"heart",tag:"소셜",st:S.mod<2?"off":"ok"}), p3=part("ads3Board","p2",-290,115,{w:72,d:24,h:88,m:"acc",icon:"search",tag:"검색",st:S.mod===1?"off":"ok"}), bs=sc.map((v,i)=>part("bar","rk"+i,-55+i*160,0,{w:74,d:62,h:10+v*40,m:i===top?"sun":["violet","steel","acc"][i],grow:1})); return {B:[p1,p2,p3,...bs],L:[under(p3,"손님의 길",{tone:"mute"}),...bs.map((b,i)=>above(b,`${NAMES[i]} ${sc[i].toFixed(1)}건`,{tone:i===top?"sun":"mute"})),...bs.map((b,i)=>under(b,i===top?"1위!":""))],W:[link(p1,p2),link(p2,p3)],V:[[110,0,195]]}; }},
      {n:"보기만 해도",k:"직접 해보기",h:"안 누르고 보기만 한 사람도 있어요",
       b:`<p>영상 광고를 보고 누르지는 않았지만, 다음 날 가게 이름이 떠올라 직접 검색해 샀어요. 이걸 세는 게 <b>조회 전환</b>이에요.</p>`,
       c:S=>{ const v=VW[S.vw]; return ctl(picks("어디까지 인정할까요?","vw",VW.map(x=>x.n),S.vw))+`<p>${v.txt}</p>`; },
       r:`조회 인정 기간을 너무 길게 잡으면, 화면에 잠깐 스친 광고까지 공을 가져가 숫자가 부풀어 올라요.`,
       scene:S=>{ const v=VW[S.vw], ph=part("phone","ph",-275,0,{icon:"eye",c:"var(--acc)"}), ck=part("clock","ck",-95,0,{t:[.02,.25,.9][S.vw],st:S.vw===2?"bad":"ok"}), sh=part("ads3Shop","sh",85,0,{tag:"직접구매"}), br=part("bar","br",285,0,{w:72,d:62,h:8+v.cnt*8.5,m:S.vw===2?"bad":S.vw===1?"green":"steel",grow:1}); return {B:[ph,ck,sh,br],L:[under(ph,"보기만 함"),under(ck,v.n),under(sh,"나중에 구매"),above(br,`인정 ${v.cnt}건`,{tone:S.vw===2?"bad":S.vw===1?"ok":"mute"})],W:[{...link(ph,ck),flow:go2(1.6)},{...link(ck,sh),flow:S.vw?go2(1.5,"sun"):null},link(sh,br)],V:[[285,0,180]]}; }},
      {n:"짝꿍 효과",k:"직접 해보기",h:"광고끼리 서로 밀어 줘요",
       b:`<p>마지막 클릭 점수가 낮다고 <b>영상 광고</b>를 꺼 버렸어요. 그랬더니 1등이던 <b>검색 광고</b>의 구매까지 함께 줄었어요!</p>`,
       c:S=>ctl(picks("영상 광고 상태","pair",["영상 + 검색 함께 켜기","영상 끄고 검색만 켜기"],S.pair))+`<p>${S.pair?"영상을 끄니 가게 이름을 떠올리는 사람이 줄어, 건드리지도 않은 <b>검색 구매가 40건→22건</b>으로 뚝 떨어졌어요.":"영상이 가게를 알려 주고 검색이 구매를 마무리해, 둘이 합쳐 <b>45건</b>을 만들어요."}</p>`,
       r:`어떤 광고는 직접 팔기보다 다른 광고의 길을 열어 줘요. 다음 레슨에서 진짜 효과를 재는 법을 배워요.`,
       scene:S=>{ const off=S.pair===1, a1=part("ads3Board","a1",-240,-95,{m:"violet",icon:"play",tag:"영상",st:off?"off":"ok"}), a2=part("ads3Board","a2",-240,105,{m:"acc",icon:"search",tag:"검색"}), sh=part("ads3Shop","sh",40,5,{tag:"양말"}), br=part("bar","tot",245,5,{w:84,d:70,h:10+(off?22:45)*3.4,m:off?"bad":"green",grow:1}); return {B:[a1,a2,sh,br],L:[above(a1,off?"영상 꺼짐":"영상 켜짐 (5건)",{tone:off?"bad":"mute"}),under(a2,off?"검색 22건으로 감소":"검색 40건",{tone:off?"bad":"ok"}),under(sh,"달빛 양말 가게"),above(br,`전체 ${off?22:45}건`,{tone:off?"bad":"ok"})],W:[{...link(a1,a2),tone:off?"cut":"sun",arrow:1},{...link(a1,sh,{at:-100}),tone:off?"cut":"road",flow:off?null:go2(1.8,"sun",1)},{...link(a2,sh,{at:-100}),flow:go2(off?2.4:1.1,"acc",off?1:3)},link(sh,br)],V:[[245,5,180]]}; }}
    ]};
})();

const INCREMENT=(()=>{
  const binom=(r,n,p)=>{ let c=0; for(let i=0;i<n;i++) if(r()<p) c++; return c; };
  const geoSim=memo((tl,run)=>{
    const r=rng(3501+tl*47+run*97), lift=[0,.15,.35][tl];
    const bBuy=binom(r,1000,.10), aBuy=binom(r,1000,.10*(1+lift));
    return {aBuy,bBuy,diff:aBuy-bBuy};
  });
  const CHK=[
    {t:"표본 크기",q:"표본이 충분한가?",txt:"클릭 몇십 번으로 나온 숫자는 우연이 커요. <b>필요한 표본</b>과 <b>미리 정한 기간</b>을 채웠는지 먼저 확인해요."},
    {t:"우연·요일",q:"우연·요일은 뺐는가?",txt:"주말·행사 효과나 여러 후보 중 운 좋은 1등은 아닌지, <b>믿음 범위</b>가 0% 위인지 확인해요."},
    {t:"순수 증가",q:"없어도 살 사람은 뺐는가?",txt:"마지막 클릭에만 몰리지 않았는지, <b>안 본 집단</b>과 견줘 진짜 늘어난 구매인지 확인해요."}
  ];
  return {id:"incremental",title:"광고가 없어도 샀을까",sub:"광고 보고 산 사람 가운데, 원래도 살 사람은 빼야 진짜 효과예요.",legend:SIM,key:"증분 효과 순증분 대조군 홀드아웃 브랜드 검색 지역 실험 진짜 단가",
    init:()=>({step:0,grp:0,c0:4,c1:7,kw:0,trueL:1,grun:1,org:50,chk:0}),
    acts:{geoRun:S=>{ S.grun++; }},
    goals:[["원래 살 사람 구분하기",0],["안 본 집단과 순수 증가 계산",1],["가게 이름 검색의 착시",3],["지역 쉬어 보기와 진짜 단가",4],["보고서 믿기 전 세 질문",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["광고 후 구매","100명",0],["원래 살 사람","70명",0],["진짜 증가","+30명",1]];
      if(s===1) return [["광고 본 집단","100명 구매",0],["안 본 집단",S.grp?"70명 구매":"안 잼",0],["진짜 효과",S.grp?"+30명":"모름",1]];
      if(s===2){ const b0=S.c0*10, b1=S.c1*10, inc=b1-b0; return [["보고서 구매",b1+"명",0],["진짜 증가",(inc>0?"+":"")+inc+"명",1]]; }
      if(s===3) return [["보고서 구매",S.kw?"30명":"80명",0],["진짜 증가",S.kw?"+24명":"+8명",1],["진짜 비중",S.kw?"80%":"10%",1]];
      if(s===4){ const d=geoSim(S.trueL,S.grun); return [["가 지역 (유지)",d.aBuy+"건",0],["나 지역 (쉼)",d.bBuy+"건",0],["추정 순효과",(d.diff>0?"+":"")+d.diff+"건",1]]; }
      if(s===5){ const rb=Math.round(50*(100-S.org)/100), ic=Math.round(1e6/rb); return [["진짜 증가",rb+"명",0],["겉보기 1명 값","20,000원",0],["진짜 1명 값",num(ic)+"원",1]]; }
      return [["점검 순서",(S.chk+1)+" / 3",0],["핵심 확인",CHK[S.chk].t,1]];
    },
    steps:[
      {n:"원래 살 사람",k:"개념",h:"광고가 없어도 살 사람이 있어요",legend:EX,
       b:`<p>광고를 보고 달빛 양말 가게에서 산 사람이 100명이에요. 이 중 70명은 이미 단골이라 <b>광고가 없어도 살 사람</b>이에요.</p><p>광고 덕분에 <b>순수하게 더 늘어난 30명</b>을 <b>증분 효과</b>라고 해요. 이게 광고의 진짜 힘이에요.</p>`,
       r:`광고를 본 것과 구매가 같이 일어났다고 꼭 광고가 원인은 아니에요. 상관과 원인의 차이는 ‘통계와 데이터’ 앱에서도 배워요.`,
       scene:()=>{ const c=part("crowd","cr",-280,0,{w:130,d:110,n:10}), b0=part("bar","b0",10,-95,{w:76,d:64,h:112,m:"steel",grow:1}), b1=part("bar","b1",10,105,{w:76,d:64,h:48,m:"sun",grow:1}), sh=part("ads3Shop","sh",255,5,{tag:"양말"}); return {B:[c,b0,b1,sh],L:[above(c,"광고 보고 산 100명"),above(b0,"원래 살 사람 70명",{tone:"mute"}),under(b1,"광고 덕분 +30명",{tone:"sun"}),under(sh,"달빛 양말 가게")],W:[link(c,b0,{at:-130}),{...link(c,b1,{at:-130}),flow:go2(1.4,"sun")},link(b0,sh,{at:130}),{...link(b1,sh,{at:130}),flow:go2(1.4,"sun")}],V:[[10,0,150]]}; }},
      {n:"안 본 집단",k:"직접 해보기",h:"광고를 안 보여 주는 집단을 둬요",legend:EX,
       b:`<p>한 사람에게 광고를 보여 주면서 동시에 안 보여 줄 수는 없어요. 그래서 일부러 광고를 안 보여 주는 <b>대조군</b>을 둬요.</p>`,
       c:S=>ctl(picks("비교 방법","grp",["광고 본 사람만 세기","안 본 집단(대조군)과 비교"],S.grp))+`<p>${S.grp?"안 본 집단에서도 70명이 샀어요. 두 집단의 차이인 <b>+30명</b>이 광고가 진짜로 만든 구매예요.":"본 집단에서 100명이 샀다는 것만 알아요. 그중 몇 명이 원래 살 사람이었는지 알 길이 없어요."}</p>`,
       r:`일부 집단에 광고를 빼 두는 이 실험을 <b>홀드아웃 테스트</b>라고 해요.`,
       scene:S=>{ const h=part("hub","sp",-250,0,{w:84,d:76,h:32}), a1=part("ads3Board","a1",-40,-115,{m:"acc",icon:"star",tag:"노출"}), a2=part("ads3Board","a2",-40,115,{m:"off",st:"off",tag:"안봄"}), b1=part("bar","b1",195,-115,{w:74,d:62,h:130,m:"acc",grow:1}), b2=part("bar","b2",195,115,{w:74,d:62,h:S.grp?91:16,m:S.grp?"steel":"off",grow:1}); return {B:[h,a1,...(S.grp?[a2]:[]),b1,b2],L:[under(h,"무작위 나눔"),above(a1,"광고 본 집단"),...(S.grp?[under(a2,"안 본 집단 (대조군)")]:[]),above(b1,"100명 구매"),above(b2,S.grp?"70명 구매 (차이 +30)":"비교 없음",{tone:S.grp?"ok":"bad"})],W:[{...link(h,a1,{at:-150}),flow:go2(1.4,"acc")},{...link(a1,b1),flow:go2(1.4,"acc")},...(S.grp?[link(h,a2,{at:-150}),link(a2,b2)]:[])],V:[[195,0,165]]}; }},
      {n:"순수한 증가",k:"직접 해보기",h:"늘어난 구매만 골라 계산해요",
       b:`<p>두 집단 각 1,000명의 결과예요. 안 본 집단과 본 집단의 구매율을 움직여 <b>순수하게 늘어난 구매</b>를 구해 보세요.</p>`,
       c:S=>{ const b0=S.c0*10, b1=S.c1*10, inc=b1-b0; return ctl(range("안 본 집단 구매율 (원래)","c0",S.c0,1,8,1,S.c0+"%","1%","8%")+range("본 집단 구매율","c1",S.c1,2,12,1,S.c1+"%","2%","12%"))+`<p>${inc<=0?`차이가 <b>${inc}명</b>이에요. 광고를 띄웠는데도 구매가 늘지 않았어요.`:`보고서에는 ${b1}명으로 찍히지만, 진짜 늘어난 건 <b>${inc}명</b>뿐이에요. 나머지 ${b0}명은 원래 살 사람이었어요.`}</p>`; },
       r:`순수 증가분을 빼고 보고서 숫자만 믿으면, 광고 효과를 실제보다 몇 배나 부풀려 보게 돼요.`,
       scene:S=>{ const b0=S.c0*10, b1=S.c1*10, inc=b1-b0, r0=part("bar","r0",-170,0,{w:78,d:64,h:10+b0*1.3,m:"steel",grow:1}), r1=part("bar","r1",0,0,{w:78,d:64,h:10+b1*1.3,m:"acc",grow:1}), r2=part("bar","r2",175,0,{w:78,d:64,h:10+Math.max(0,inc)*1.3,m:inc>0?"sun":"bad",grow:1}); return {B:[r0,r1,r2],L:[under(r0,"안 본 집단"),above(r0,b0+"명",{tone:"mute"}),under(r1,"본 집단"),above(r1,b1+"명"),under(r2,"진짜 증가"),above(r2,(inc>0?"+":"")+inc+"명",{tone:inc>0?"sun":"bad"})],V:[[0,0,185]]}; }},
      {n:"이름 검색 착시",k:"직접 해보기",h:"가게 이름을 검색한 사람의 착시",legend:EX,
       b:`<p>“달빛 양말 가게”를 직접 검색한 사람은 광고가 없어도 바로 아래 링크로 샀을 거예요. 두 검색어를 비교해 보세요.</p>`,
       c:S=>ctl(picks("검색어 종류","kw",["가게 이름 검색","일반 상품 검색"],S.kw))+`<p>${S.kw?"“겨울 두꺼운 양말”은 구매 30명 중 <b>24명(80%)</b>이 몰랐던 새 손님이에요. 진짜 효과가 3배 커요.":"“달빛 양말 가게”는 구매 80명 중 72명이 원래 살 사람이라 진짜 증가는 <b>8명(10%)</b>뿐이에요."}</p>`,
       r:`가게 이름 검색 광고는 겉보기 효율이 늘 최고처럼 보여 순효과부터 따져요.`,
       scene:S=>{ const org=S.kw?6:72, inc=S.kw?24:8, lp=part("laptop","lp",-245,0,{text:S.kw?"겨울 양말":"달빛 양말",fs:14}), ad=part("ads3Board","ad",-45,0,{m:"acc",icon:"search",tag:"검색"}), b0=part("bar","b0",190,-100,{w:68,d:58,h:10+org*1.9,m:"steel",grow:1}), b1=part("bar","b1",190,100,{w:68,d:58,h:10+inc*1.9,m:S.kw?"green":"bad",grow:1}); return {B:[lp,ad,b0,b1],L:[under(lp,S.kw?"일반 상품 검색":"가게 이름 검색"),above(ad,"검색 광고"),above(b0,`원래 ${org}명`,{tone:"mute"}),above(b1,`진짜 +${inc}명`,{tone:S.kw?"ok":"bad"})],W:[{...link(lp,ad),flow:go2(1.4)},link(ad,b0,{at:75}),{...link(ad,b1,{at:75}),flow:go2(1.4,S.kw?"green":"bad")}],V:[[190,-100,175],[190,100,175]]}; }},
      {n:"쉬어 보기",k:"직접 해보기",h:"한 지역만 광고를 쉬어 봐요",legend:"두 지역 각 1,000명 규모, 기본 구매율 10%로 2주씩 새로 굴려 계산했어요.",
       b:`<p>비슷한 <b>두 지역</b> 중 한 곳만 2주간 광고를 쉬어 봐요. 매출 차이에 진짜 효과가 드러나요.</p>`,
       c:S=>{ const d=geoSim(S.trueL,S.grun); return ctl(picks("숨겨진 진짜 효과","trueL",["없음 0%","보통 +15%","큼 +35%"],S.trueL)+GAP+act("geoRun","2주 쉬어 보기 실행",1))+`<p>가 <b>${d.aBuy}건</b>, 나 <b>${d.bBuy}건</b>(차이 <b>${d.diff>0?"+":""}${d.diff}건</b>). ${S.trueL===0?"효과가 없어도 우연히 조금 어긋나요.":"쉰 지역이 빠져 효과가 드러나요."}</p>`; },
       r:`이런 실험을 <b>지역 홀드아웃</b>이라고 해요. 쿠키 없이도 순효과를 잴 수 있어요.`,
       scene:S=>{ const d=geoSim(S.trueL,S.grun), pa=part("pad","pa",-175,0,{w:200,d:180,h:10}), pb=part("pad","pb",175,0,{w:200,d:180,h:10}), aa=part("ads3Board","aa",-215,0,{z:10,w:72,d:24,h:88,m:"acc",icon:"star",tag:"켬"}), ba=part("bar","ba",-120,0,{z:10,w:58,d:50,h:10+d.aBuy*1.0,m:"acc",grow:1}), ab=part("breaker","ab",135,0,{z:10,w:60,d:36,h:82,open:1}), bb=part("bar","bb",225,0,{z:10,w:58,d:50,h:10+d.bBuy*1.0,m:"steel",grow:1}); return {B:[pa,pb,aa,ba,ab,bb],L:[under(pa,"가 지역 · 광고 유지"),above(ba,d.aBuy+"건",{tone:"ok"}),under(pb,"나 지역 · 2주 쉼"),above(bb,d.bBuy+"건",{tone:"mute"})],V:[[-120,0,175],[225,0,175]]}; }},
      {n:"진짜 단가",k:"직접 해보기",h:"광고비로 진짜 얻은 한 명의 값",
       b:`<p>광고비 <b>100만 원</b>을 써서 보고서에 50명이 찍혔어요. 겉보기엔 1명당 2만 원이에요. 원래 살 사람 비율에 따라 <b>진짜 1명 값</b>은 얼마나 뛸까요?</p>`,
       c:S=>{ const rb=Math.round(50*(100-S.org)/100), ic=Math.round(1e6/rb); return ctl(range("원래도 살 사람 비율","org",S.org,0,80,10,S.org+"%","0% (모두 새 구매)","80% (대부분 원래 구매)"))+`<p>진짜 늘어난 구매는 <b>${rb}명</b>, 1명당 비용은 <b>${num(ic)}원</b>이에요. ${S.org===0?"모두 광고 덕분이라 보고서와 같아요.":S.org>=60?"겉보기 2만 원의 <b>"+num1(ic/20000)+"배</b>예요! 이 비용을 감당할 수 있는지 꼭 따져 봐요.":"원래 살 사람이 섞일수록 진짜 고객 비용은 가파르게 올라가요."}</p>`; },
       r:`2장에서 배운 고객 한 명 비용(CAC)을 순수 증가분으로 다시 계산한 값이에요.`,
       scene:S=>{ const rb=Math.round(50*(100-S.org)/100), ic=Math.round(1e6/rb), pk=part("pack","pk",-230,0,{w:72,d:62,h:52,m:"sun",text:"100만"}), b0=part("bar","b0",-20,0,{w:78,d:64,h:34,m:"steel",grow:1}), b1=part("bar","b1",175,0,{w:78,d:64,h:Math.min(180,ic/600),m:ic>60000?"bad":ic>35000?"sun":"green",grow:1}); return {B:[pk,b0,b1],L:[under(pk,"쓴 광고비"),under(b0,"겉보기 1명 값"),above(b0,"2만 원",{tone:"mute"}),under(b1,`진짜 증가 ${rb}명 기준`),above(b1,num(ic)+"원",{tone:ic>60000?"bad":ic>35000?"sun":"ok"})],W:[link(pk,b0),link(b0,b1)],V:[[175,0,190]]}; }},
      {n:"믿기 전에",k:"직접 해보기",h:"숫자를 믿기 전에 세 가지를 물어요",legend:EX,
       b:`<p>광고 보고서에 “매출 3배!”라고 떴어요. 박수 치기 전에 3장에서 배운 <b>세 가지 점검 질문</b>을 꺼내 보세요.</p>`,
       c:S=>ctl(picks("점검 질문","chk",["① 표본 크기","② 우연·요일","③ 원래 살 사람"],S.chk))+`<p><b>${CHK[S.chk].q}</b> ${CHK[S.chk].txt}</p>`,
       r:`이 세 질문만 챙겨도 겉보기 좋은 가짜 성과에 속지 않고 예산의 효율을 지킬 수 있어요.`,
       scene:S=>{ const doc=part("doc","rp",-275,0,{w:64,d:24,h:80,m:"white"}), xs=[-80,95,270], ic=["hash","clock","shield"], ms=["acc","sun","green"], gates=xs.map((x,i)=>part("safe","g"+i,x,0,{w:76,d:64,h:76,icon:ic[i],m:i===S.chk?ms[i]:"steel"})); return {B:[doc,...gates],L:[under(doc,"광고 보고서"),...gates.map((g,i)=>(i%2?under:above)(g,`${i+1}. ${CHK[i].t}`,{tone:i===S.chk?"sun":"mute"}))],W:[{...link(doc,gates[0]),flow:go2(1.4)},{...link(gates[0],gates[1]),flow:S.chk>=1?go2(1.4):null},{...link(gates[1],gates[2]),flow:S.chk>=2?go2(1.4):null}]}; }}
    ]};
})();
