"use strict";
/* ═════════ 4장 키우고 지키기 ═════════ */

/* ───────── 4장 전용 그림 부품 (ads4) ───────── */
{
  // 동전 더미: cnt(1~8)만큼 쌓여요
  ART.ads4Coins=(w,d,h,o)=>{
    const m=mat(o,"sun"), n=Math.max(1,Math.min(8,Math.round(o.cnt||4))), r=Math.min(w,d)*.34, t=Math.min(10,(h-12)/n);
    let s=cube(w*.08,d*.08,0,w*.84,d*.84,6,MAT.steel);
    for(let i=0;i<n;i++) s+=cyl(w*.5,d*.5,6+i*t,r,Math.max(4,t-1),m);
    s+=disc(w*.5,d*.5,6+n*t,r*.68,"rgba(255,255,255,.28)",NOL);
    if(o.text) s+=word(o.text,"T",w*.5,d*.5,6+n*t,o.fs||14,"#23211d");
    return s;
  };
  SIZE.ads4Coins=[74,74,94];

  // 광고판: 두 기둥 위 전광판. text, sub, icon, st, m
  ART.ads4Board=(w,d,h,o)=>{
    const m=mat(o,"acc"), st=o.st||"ok", Y=d*.66, bz=h*.28, bh=h*.72;
    let s=cube(w*.18,d*.36,0,10,10,bz+2,MAT.steel)+cube(w*.72,d*.36,0,10,10,bz+2,MAT.steel);
    s+=cube(0,d*.3,bz,w,d*.36,bh,m);
    const bg=st==="off"?"#cfd6df":st==="bad"?"#fde4de":"#fbfdff";
    s+=onF(w*.06,bz+bh*.1,w*.88,bh*.8,Y,bg);
    s+=onF(w*.06,bz+bh*.78,w*.88,bh*.12,Y,st==="off"?"#9aa3af":st==="bad"?"var(--bad)":m[1]);
    if(o.icon) s+=ico(o.icon,"F",w*.5,Y,bz+bh*(o.text?.58:.45),Math.min(w,bh)*.36,st==="bad"?"var(--bad)":st==="off"?"#6b7280":m[2],2.3);
    if(o.text) s+=word(o.text,"F",w*.5,Y,bz+bh*(o.icon?.28:o.sub?.52:.44),o.fs||18,st==="bad"?"var(--bad)":"#1c2940");
    if(o.sub) s+=word(o.sub,"F",w*.5,Y,bz+bh*.26,13,"#524d44");
    return s;
  };
  SIZE.ads4Board=[108,42,116];

  // 자동 클릭 봇: st="off"면 꺼짐, 기본은 빨간 눈
  ART.ads4Bot=(w,d,h,o)=>{
    const off=o.st==="off", m=off?MAT.off:mat(o,"bad"), Y=d*.82;
    let s=cube(w*.22,d*.32,0,w*.18,d*.36,h*.22,MAT.steel)+cube(w*.6,d*.32,0,w*.18,d*.36,h*.22,MAT.steel);
    s+=cube(w*.16,d*.22,h*.22,w*.68,d*.56,h*.34,m);
    s+=onF(w*.28,h*.3,w*.44,h*.16,d*.78,off?"#8f97a3":"#16203a",'class="k"');
    s+=cube(w*.12,d*.18,h*.56,w*.76,d*.64,h*.32,m);
    s+=onF(w*.2,h*.63,w*.6,h*.18,Y,"#16203a",'class="k"');
    s+=onF(w*.28,h*.68,w*.12,h*.08,Y,off?"#5b6472":"#ff6b57",off?NOL:'class="n led"');
    s+=onF(w*.6,h*.68,w*.12,h*.08,Y,off?"#5b6472":"#ff6b57",off?NOL:'class="n led l1"');
    s+=line([[w*.5,d*.5,h*.88],[w*.5,d*.5,h]],"var(--outline)",3);
    const [ax,ay]=P(w*.5,d*.5,h);
    s+=`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" style="fill:${off?"#8f97a3":"#ff6b57"}"/>`;
    if(off) s+=ico("x","S",w*.5,d*.5,h*.56,36,"#fff",4);
    return s;
  };
  SIZE.ads4Bot=[64,56,88];
}

/* ───────── 1. 예산 나누기 ───────── */
const BUDGET=(()=>{
  // 달빛 양말 가게 한 달 예산 100만 원, 세 광고 채널 (x: 만 원)
  const CH=[
    {name:"검색",cap:65,k:18,m:"acc",icon:"search"},
    {name:"사진",cap:135,k:55,m:"sun",icon:"photo"},
    {name:"영상",cap:72,k:46,m:"violet",icon:"play"}
  ];
  const ord=(i,x)=>x<=0?0:CH[i].cap*(1-Math.exp(-x/CH[i].k));
  const marg=(i,x)=>ord(i,x+10)-ord(i,x);
  // 10만 원 단위로 100만 원을 나눌 때 가장 주문이 많은 조합 계산
  const BEST=(()=>{ let best={tot:0,a:0,b:0,c:0}; for(let a=0;a<=100;a+=10) for(let b=0;b<=100-a;b+=10){ const c=100-a-b, tot=ord(0,a)+ord(1,b)+ord(2,c); if(tot>best.tot) best={tot,a,b,c}; } return best; })();
  // 탐색 비율(0~40%)에 따른 6개월 누적 주문 (기존 광고는 달마다 피로도로 감소, 탐색은 새 광고 발굴)
  const explore6=pctExp=>{
    const keep=100-pctExp; let tot=0;
    for(let m=0;m<6;m++){
      const fatigue=Math.pow(.89,m), lift=1+(1-Math.exp(-pctExp/14))*m*.095;
      tot+=ord(1,keep)*fatigue*lift+ord(2,pctExp)*.75;
    }
    return tot;
  };
  // 계절별 수요 배수 (여름 비수기 0.55, 봄가을 1.0, 겨울 성수기 1.65)
  const SEAS=[["비수기 (여름)",.55],["보통 (봄·가을)",1],["성수기 (겨울)",1.65]];
  const seasonTot=w=>ord(1,200-w)*.55+ord(1,w)*1.65; // 두 계절 합 200만 원 배분

  return {
    id:"budget",title:"예산 나누기",sub:"돈을 더 넣어도 늘 같은 만큼 팔리지는 않아요. 어디에 얼마를 쓸지 정해요.",legend:SIM,
    key:"예산 배분 수확 체감 한계 효과 ROAS 탐색 실험 성수기 비수기",
    init:()=>({step:0,x1:30,sp:50,put:[0,0,0],gA:40,gB:40,exp:15,sea:2,wB:100}),
    enter:S=>{ if(S.step===3) S.put=[0,0,0]; },
    changed:(S,k)=>{
      if(k==="gA"&&S.gA+S.gB>100) S.gB=100-S.gA;
      if(k==="gB"&&S.gA+S.gB>100) S.gA=100-S.gB;
    },
    acts:{
      add0:S=>{ if(S.put[0]+S.put[1]+S.put[2]<100) S.put[0]+=10; },
      add1:S=>{ if(S.put[0]+S.put[1]+S.put[2]<100) S.put[1]+=10; },
      add2:S=>{ if(S.put[0]+S.put[1]+S.put[2]<100) S.put[2]+=10; },
      rst:S=>{ S.put=[0,0,0]; }
    },
    goals:[
      ["세 광고에 예산 나누기",0],
      ["돈을 늘릴수록 줄어드는 효과",1],
      ["마지막 10만 원의 힘 비교",2],
      ["한계 효과가 큰 곳에 채우기",3],
      ["세 광고 최적 나눔 맞추기",4],
      ["새 광고 실험 몫 남기기",5],
      ["성수기와 비수기 배분",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["한 달 예산","100만 원",0],["광고 채널","3곳",0]];
      if(s===1) return [["검색 예산",S.x1+"만 원",0],["예상 주문",num(ord(0,S.x1))+"건",1],["마지막 10만 원","+"+num(ord(0,S.x1)-ord(0,S.x1-10))+"건",1]];
      if(s===2){ const b=100-S.sp, tot=ord(0,S.sp)+ord(1,b); return [["검색 / 사진",`${S.sp} / ${b}만`,0],["합계 주문",num(tot)+"건",1]]; }
      if(s===3){ const used=S.put[0]+S.put[1]+S.put[2], tot=ord(0,S.put[0])+ord(1,S.put[1])+ord(2,S.put[2]); return [["쓴 예산",`${used} / 100만`,0],["누적 주문",num(tot)+"건",1]]; }
      if(s===4){ const c=100-S.gA-S.gB, tot=ord(0,S.gA)+ord(1,S.gB)+ord(2,c); return [["내 합계",num(tot)+"건",1],["최고 기록",num(BEST.tot)+"건",0]]; }
      if(s===5) return [["실험 몫",S.exp+"%",0],["6개월 주문",num(explore6(S.exp))+"건",1]];
      return [["겨울 예산",S.wB+"만 원",0],["두 계절 합계",num(seasonTot(S.wB))+"건",1]];
    },
    steps:[
      {n:"세 광고",k:"개념",h:"한 달 예산 100만 원을 나눠요",legend:EX,
       b:`<p>달빛 양말 가게에 한 달 광고 예산 <b>100만 원</b>이 있어요. 검색, 사진, 영상 세 곳에 나눠 쓸 수 있어요.</p><p>어느 한 곳에 다 몰아주면 편할 것 같지만, 광고마다 손님이 반응하는 모양이 달라요. 먼저 각 광고에 돈을 늘리면 무슨 일이 생기는지 살펴봐요.</p>`,
       scene:()=>{
         const bag=part("ads4Coins","bag",-240,0,{cnt:7,text:"100만"});
         const bs=CH.map((c,i)=>part("ads4Board","ch"+i,140,(i-1)*145,{m:c.m,icon:c.icon,text:c.name}));
         return {B:[bag,...bs],L:[under(bag,"한 달 예산"),...bs.map((b,i)=>above(b,CH[i].name+" 광고",{tone:i===0?"":"mute"}))],W:bs.map(b=>({...link(bag,b,{at:-70}),flow:go2(1.8,"sun",1)}))};
       }},
      {n:"체감 곡선",k:"직접 해보기",h:"돈을 늘릴수록 추가 주문이 줄어요",
       b:`<p>돈을 더 넣으면 덜 급한 사람에게까지 보여 늘어난 주문이 작아져요. 이걸 <b>수확 체감</b>이라고 해요.</p>`,
       c:S=>{ const cur=ord(0,S.x1), inc=cur-ord(0,S.x1-10); return ctl(range("검색 광고 예산","x1",S.x1,10,100,10,S.x1+"만 원","10만","100만"))+`<p>방금 더한 10만 원이 만든 주문은 <b>${num(inc)}건</b>이에요. ${S.x1<=20?"처음엔 돈이 아주 잘 일해요.":S.x1>=70?"이미 살 사람은 다 봐서 추가 효과가 작아요.":"갈수록 막대가 완만하게 누워요."}</p>`; },
       r:`검색량이 한정돼 있어 예산을 2배 올려도 주문이 2배가 되지는 않아요.`,
       scene:S=>{
         const v=seq(10,i=>ord(0,(i+1)*10)), B=chart(v,{sp:54,w:42,d:62,unit:2.6,id:"cv",lag:25,tone:i=>(i+1)*10===S.x1?"sun":"acc"});
         const k=Math.max(0,Math.min(9,Math.round(S.x1/10)-1));
         return {B,L:[above(B[k],`${S.x1}만 → ${num(v[k])}건`,{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"한계 효과",k:"직접 해보기",h:"마지막 10만 원의 힘을 견줘요",
       b:`<p>검색과 사진에 100만 원을 나눠 보세요. 전체 평균 말고 마지막 10만 원의 힘(<b>한계 효과</b>)을 봐야 해요.</p>`,
       c:S=>{
         const a=S.sp, b=100-a, tot=ord(0,a)+ord(1,b);
         const mA=a?ord(0,a)-ord(0,a-10):marg(0,0), mB=b?ord(1,b)-ord(1,b-10):marg(1,0);
         return ctl(range("검색 예산 (나머지는 사진)","sp",a,0,100,10,`검색 ${a} / 사진 ${b}만`,"사진 몰기","검색 몰기"))+`<p>합계 <b>${num(tot)}건</b>. 마지막 10만 원은 검색 ${a?num(mA)+"건":"0건"}, 사진 ${b?num(mB)+"건":"0건"}이에요. ${Math.abs(a-30)<=10?"두 쪽의 마지막 힘이 비슷해 주문이 가장 많아요!":"한계 효과가 큰 쪽으로 옮겨 보세요."}</p>`;
       },
       scene:S=>{
         const a=S.sp, b=100-a, oA=ord(0,a), oB=ord(1,b);
         const cA=part("ads4Coins","cA",-240,-105,{cnt:Math.max(1,Math.round(a/14)),m:"acc",text:a+"만"});
         const cB=part("ads4Coins","cB",-240,105,{cnt:Math.max(1,Math.round(b/14)),m:"sun",text:b+"만"});
         const bA=part("bar","bA",120,-105,{w:76,d:64,h:8+oA*1.5,m:"acc",grow:1});
         const bB=part("bar","bB",120,105,{w:76,d:64,h:8+oB*1.5,m:"sun",grow:1});
         return {B:[cA,cB,bA,bB],L:[above(cA,"검색 예산",{tone:"mute"}),under(cB,"사진 예산"),above(bA,`검색 ${num(oA)}건`),under(bB,`사진 ${num(oB)}건`,{tone:"sun"})],W:[{...link(cA,bA),flow:a?go2(1.8,"acc",1):null},{...link(cB,bB),flow:b?go2(1.8,"sun",1):null}],V:[[120,-105,210]]};
       }},
      {n:"마지막 한 푼",k:"직접 해보기",h:"다음 10만 원은 어디로 갈까요?",
       b:`<p>10만 원씩 열 번 넣어 보세요. 매번 <b>다음 10만 원의 추가 주문이 가장 큰 곳</b>을 고르면 돼요.</p>`,
       c:S=>{
         const used=S.put[0]+S.put[1]+S.put[2], ms=[0,1,2].map(i=>marg(i,S.put[i])), bestI=argmax(ms);
         const tot=ord(0,S.put[0])+ord(1,S.put[1])+ord(2,S.put[2]);
         const btn=(i)=>`<button type="button" data-act="add${i}" aria-pressed="${bestI===i&&used<100}">${CH[i].name} (+${num(ms[i])}건)</button>`;
         return ctl(`<div class="lb">10만 원 넣을 광고 고르기</div><div class="picks">${btn(0)}${btn(1)}${btn(2)}<button type="button" data-act="rst">초기화</button></div>`)+`<p>${used<100?`지금은 <b>${CH[bestI].name}</b>의 추가 주문이 가장 커요.`:`100만 원 끝! 총 <b>${num(tot)}건</b>(최고 ${num(BEST.tot)}건). 노란 버튼만 골랐다면 최고예요.`}</p>`;
       },
       scene:S=>{
         const ms=[0,1,2].map(i=>marg(i,S.put[i])), bestI=argmax(ms), used=S.put[0]+S.put[1]+S.put[2];
         const bs=CH.map((c,i)=>part("bar","p"+i,(i-1)*210,0,{w:74,d:64,h:10+ord(i,S.put[i])*2.1,m:i===bestI&&used<100?"sun":c.m,grow:1}));
         return {B:bs,L:bs.map((b,i)=>above(b,`${CH[i].name} ${S.put[i]}만 (+${num(ms[i])})`,{tone:bestI===i&&used<100?"sun":""})),V:[[0,0,220]]};
       }},
      {n:"최적 나눔",k:"직접 해보기",h:"세 광고의 최고 조합을 맞혀 봐요",
       b:`<p>검색과 사진 예산을 정하면 나머지는 영상으로 가요. 합계 <b>${num(BEST.tot)}건</b>에 가까워지게 맞춰 보세요.</p>`,
       c:S=>{
         const c=100-S.gA-S.gB, tot=ord(0,S.gA)+ord(1,S.gB)+ord(2,c), gap=BEST.tot-tot;
         return ctl(range("검색 광고","gA",S.gA,0,100,10,S.gA+"만 원","0","100")+range("사진 광고","gB",S.gB,0,100,10,S.gB+"만 원","0","100"))+`<p>영상은 <b>${c}만 원</b>, 합계 <b>${num(tot)}건</b>이에요. ${gap<1.5?"<b>최고 조합을 찾았어요!</b> 세 광고의 한계 효과가 고르게 맞았어요.":gap<5?"아주 가까워요! 한 칸씩 옮겨 최고점을 찾아보세요.":"사진 쪽을 넉넉히 두고 세 곳에 나눠 보세요."}</p>`;
       },
       scene:S=>{
         const vals=[S.gA,S.gB,100-S.gA-S.gB], os=vals.map((v,i)=>ord(i,v)), tot=os[0]+os[1]+os[2];
         const bs=CH.map((c,i)=>part("bar","g"+i,-235+i*165,20,{w:72,d:60,h:8+os[i]*2,m:c.m,grow:1}));
         const sum=part("ads4Board","sum",265,-20,{m:BEST.tot-tot<1.5?"green":"navy",text:num(tot)+"건",sub:"목표 "+num(BEST.tot)});
         return {B:[...bs,sum],L:[...bs.map((b,i)=>above(b,`${CH[i].name} ${vals[i]}만`,{tone:"mute"})),above(sum,BEST.tot-tot<1.5?"최적 달성!":"합계 주문",{tone:BEST.tot-tot<1.5?"ok":"sun"})],V:[[-235,20,210]]};
       }},
      {n:"실험 몫",k:"직접 해보기",h:"일부는 새 광고를 찾는 데 써요",
       b:`<p>잘 팔리던 광고도 몇 달 지나면 효과가 줄어요. 일부를 <b>실험 몫</b>으로 남겨 새 광고를 찾아요.</p>`,
       c:S=>ctl(range("새 광고 실험 몫","exp",S.exp,0,40,5,S.exp+"%","전부 기존","40% 실험"))+`<p>6개월 합계 <b>${num(explore6(S.exp))}건</b>이에요. ${S.exp===0?"몇 달 뒤 기존 광고가 지치면 대안이 없어요.":S.exp>=35?"실험 몫이 너무 커서 지금 팔리는 몫이 부족해요.":"10~20%쯤 남기면 지친 광고를 제때 바꿔 전체가 늘어요."}</p>`,
       r:`실무에서도 예산의 10~20%를 새 문구와 새 지면 시험에 떼어 둬요.`,
       scene:S=>{
         const keep=part("ads4Coins","kp",-160,0,{cnt:Math.max(1,Math.round((100-S.exp)/14)),m:"acc",text:(100-S.exp)+"%"});
         const test=part("ads4Coins","ts",40,0,{cnt:Math.max(1,Math.round(S.exp/6)),m:S.exp?"sun":"off",text:S.exp+"%"});
         const res=part("bar","rs",240,0,{w:78,d:66,h:20+(explore6(S.exp)-350)*.75,m:S.exp>=10&&S.exp<=25?"green":"navy",grow:1});
         return {B:[keep,test,res],L:[under(keep,"기존 광고"),above(test,"새 광고 실험",{tone:"sun"}),above(res,num(explore6(S.exp))+"건"),under(res,"6개월 합계")],W:[link(keep,res,{at:135}),link(test,res)],V:[[240,0,190]]};
       }},
      {n:"성수기",k:"직접 해보기",h:"잘 팔리는 달에 예산을 더 실어요",
       b:`<p>두꺼운 양말은 여름보다 겨울에 잘 팔려요. 두 계절 예산 200만 원을 겨울에 얼마나 실을지 정해 봐요.</p>`,
       c:S=>{
         const sm=200-S.wB, tot=seasonTot(S.wB), eq=seasonTot(100);
         return ctl(range("겨울 예산 (나머지는 여름)","wB",S.wB,40,180,10,`겨울 ${S.wB} / 여름 ${sm}만`,"여름 더","겨울 더"))+`<p>합계 <b>${num(tot)}건</b>(반반이면 ${num(eq)}건). ${S.wB>=130&&S.wB<=160?"겨울에 넉넉히 쓰고 여름도 조금 남겨 가장 많아요!":S.wB>160?"겨울에 전부 몰면 여름의 알짜 주문을 놓쳐요.":"겨울 쪽으로 예산을 옮겨 보세요."}</p>`;
       },
       r:`가게마다 성수기가 달라요. 계절과 행사에 맞춰 한 해 예산을 미리 나눠요.`,
       scene:S=>{
         const sm=200-S.wB, oS=ord(1,sm)*.55, oW=ord(1,S.wB)*1.65;
         const bS=part("bar","bS",-140,0,{w:84,d:70,h:10+oS*1.1,m:"teal",grow:1});
         const bW=part("bar","bW",140,0,{w:84,d:70,h:10+oW*1.1,m:"acc",grow:1});
         return {B:[bS,bW],L:[above(bS,`여름 ${num(oS)}건`),under(bS,`예산 ${sm}만`),above(bW,`겨울 ${num(oW)}건`,{tone:"sun"}),under(bW,`예산 ${S.wB}만`)],V:[[140,0,220]]};
       }}
    ]
  };
})();

/* ───────── 2. 광고 자리 경매 ───────── */
const AUCTION=(()=>{
  const RIVALS=[{name:"포근 양말",bid:600,q:7,m:"navy"},{name:"별빛 양말",bid:800,q:4,m:"violet"}];
  const rankList=(bid,q)=>[{name:"달빛(우리)",bid,q,me:1,m:"acc"},...RIVALS].map(x=>({...x,sc:x.bid*x.q})).sort((a,b)=>b.sc-a.sc);
  // 입찰가(200~900)에 따른 하루 클릭·실제 클릭가·순이익 모의 계산 (주문당 마진 8,000원, 전환율 4% -> 클릭당 가치 320원)
  const simBid=bid=>{
    const clicks=Math.round(320*(1-Math.exp(-(bid-120)/290)));
    const cpc=Math.round(140+(bid-140)*.72);
    const rev=clicks*320, cost=clicks*cpc, profit=rev-cost;
    return {clicks,cpc,cost,profit};
  };
  const SLOTS=[
    [{t:"새벽 (0~6시)",cpc:240,cvr:.022},{t:"점심 (12~14시)",cpc:420,cvr:.038},{t:"저녁 (20~23시)",cpc:620,cvr:.052}],
    [{t:"휴대폰",mul:1.15,cm:.92},{t:"컴퓨터",mul:.85,cm:1.12}]
  ];
  const KWS=[
    {t:"양말",vol:9000,comp:"아주 치열",cpc:720,cvr:.015,note:"검색은 많지만 무엇을 원하는지 넓어서 비싸고 덜 사요."},
    {t:"겨울 수면 양말",vol:2400,comp:"보통",cpc:420,cvr:.042,note:"찾는 물건이 뚜렷해 클릭당 비용과 전환의 균형이 좋아요."},
    {t:"발목 안 조이는 수면 양말",vol:380,comp:"낮음",cpc:230,cvr:.075,note:"검색 수는 적지만 꼭 필요한 손님이라 싸고 잘 사요."}
  ];

  return {
    id:"auction",title:"광고 자리 경매",sub:"광고 자리는 한정돼 있어요. 비싸게 부른다고 무조건 1등은 아니에요.",legend:SIM,
    key:"경매 입찰가 품질 점수 광고 순위 차가 경매 CPC 키워드 가격 경쟁",
    init:()=>({step:0,bid:600,q:8,bid2:700,sim:450,tm:2,dev:0,kw:1,war:0,fix:0}),
    enter:S=>{ if(S.step===6){ S.war=0; S.fix=0; } },
    acts:{
      up:S=>{ if(S.war<4){ S.war++; S.fix=0; } },
      qual:S=>{ S.fix=1; },
      rst:S=>{ S.war=0; S.fix=0; }
    },
    goals:[
      ["광고 자리가 정해지는 경매",0],
      ["입찰가와 품질 점수로 순위 계산",1],
      ["2등 가격을 내는 규칙",2],
      ["입찰가를 올릴 때 이익의 변화",3],
      ["시간대와 기기에 따른 가격",4],
      ["구체적인 키워드 고르기",5],
      ["가격 경쟁에서 벗어나는 법",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["검색어","겨울 양말",0],["경쟁 가게","3곳",0]];
      if(s===1){ const L=rankList(S.bid,S.q), r=L.findIndex(x=>x.me)+1; return [["우리 점수",num(S.bid*S.q),1],["순위",r+"등",1]]; }
      if(s===2){ const pay=Math.ceil(4200/8)+10; return [["부른 값",S.bid2+"원",0],["실제 낼 값",S.bid2*8>4200?pay+"원":"2등(밀림)",1]]; }
      if(s===3){ const m=simBid(S.sim); return [["예상 클릭",m.clicks+"회",0],["순이익",(m.profit>=0?"+":"")+num(m.profit)+"원",1]]; }
      if(s===4){ const a=SLOTS[0][S.tm], b=SLOTS[1][S.dev], cpc=Math.round(a.cpc*b.mul), cvr=a.cvr*b.cm; return [["클릭당 값",cpc+"원",0],["주문 1건 비용",num(cpc/cvr)+"원",1]]; }
      if(s===5){ const k=KWS[S.kw]; return [["예상 클릭가",k.cpc+"원",0],["주문 1건 비용",num(k.cpc/k.cvr)+"원",1]]; }
      const myCpc=S.fix?390:360+S.war*120, prof=S.fix?96000:48000-S.war*26000;
      return [["클릭당 값",myCpc+"원",1],["하루 순이익",(prof>=0?"+":"")+num(prof)+"원",1]];
    },
    steps:[
      {n:"하나의 자리",k:"개념",h:"맨 위 자리를 두고 순간 경매를 해요",legend:EX,
       b:`<p>손님이 ‘겨울 양말’을 검색하는 짧은 순간, 맨 위 광고 자리를 두고 여러 가게가 <b>경매</b>를 치러요.</p><p>물건 경매와 다른 점이 하나 있어요. 무조건 돈을 가장 많이 부른 가게가 1등이 되지는 않아요. 손님에게 얼마나 잘 맞는 광고인지도 함께 따져요.</p>`,
       scene:()=>{
         const u=part("person","usr",-290,0,{h:60}), h=part("hub","auc",-90,0,{m:"sun",icon:"crown"});
         const bs=[{n:"달빛 양말",m:"acc"},{n:"포근 양말",m:"navy"},{n:"별빛 양말",m:"violet"}].map((x,i)=>part("ads4Board","sh"+i,170,(i-1)*145,{m:x.m,text:x.n}));
         return {B:[u,h,...bs],L:[under(u,"검색 손님"),above(h,"순간 경매",{tone:"sun"}),...bs.map((b,i)=>under(b,["가게 A","가게 B","가게 C"][i]))],W:[{...link(u,h),flow:go2(1.4,"sun",2)},...bs.map(b=>({...link(b,h,{at:30}),flow:go2(1.8,"acc",1)}))]};
       }},
      {n:"순위 계산",k:"직접 해보기",h:"입찰가 × 품질 점수로 순위를 정해요",
       b:`<p>광고 순위는 <b>입찰가 × 품질 점수</b>로 정해요. 포근 양말은 600원×7점=4,200, 별빛 양말은 800원×4점=3,200이에요.</p>`,
       c:S=>{
         const L=rankList(S.bid,S.q), r=L.findIndex(x=>x.me)+1;
         return ctl(range("우리 입찰가","bid",S.bid,300,1000,50,S.bid+"원","300원","1,000원")+range("우리 품질 점수","q",S.q,2,10,1,S.q+"점","낮음","높음"))+`<p>우리 점수는 <b>${num(S.bid*S.q)}</b>로 <b>${r}등</b>이에요. ${r===1&&S.bid<800?"별빛 양말보다 싸게 부르고도 품질 덕분에 1등이에요!":r===1?"1등이에요! 품질을 높이면 입찰가를 줄여도 1등을 지켜요.":"입찰가를 올리거나 품질 점수를 높여 4,200을 넘어 보세요."}</p>`;
       },
       scene:S=>{
         const L=rankList(S.bid,S.q);
         const B=L.map((x,i)=>part("bar","rk_"+x.name,(i-1)*175,0,{w:78,d:64,h:14+x.sc/55,m:x.me?(i===0?"sun":"acc"):x.m,grow:1}));
         return {B,L:[...B.map((b,i)=>above(b,`${i+1}등 ${L[i].name}`,{tone:L[i].me?"sun":"mute"})),...B.map((b,i)=>under(b,`${num(L[i].sc)}점`))],V:[[0,0,200]]};
       }},
      {n:"두 번째 값",k:"직접 해보기",h:"이긴 값이 내는 값은 아니에요",
       b:`<p>1등이 돼도 <b>2등을 겨우 이길 만큼만</b> 내요. 품질 8점, 2등 4,200점일 때 입찰가를 바꿔 보세요.</p>`,
       c:S=>{
         const win=S.bid2*8>4200, pay=Math.ceil(4200/8)+10;
         return ctl(range("부른 최대 입찰가","bid2",S.bid2,400,1000,50,S.bid2+"원","400원","1,000원"))+`<p>${win?`1등! 낼 돈은 4,200÷8+10 = <b>${pay}원</b>이에요. ${S.bid2}원을 불러도 같아요.`:"4,200점을 못 넘어 밀렸어요. 550원 이상 불러 보세요."}</p>`;
       },
       r:`이런 규칙을 차가(2등 가격) 경매라고 해요. 내 한도만큼 솔직히 부르게 만들어요.`,
       scene:S=>{
         const win=S.bid2*8>4200, pay=win?Math.ceil(4200/8)+10:0;
         const c1=part("ads4Coins","bidc",-170,0,{cnt:Math.round(S.bid2/130),m:"acc",text:S.bid2+"원"});
         const c2=part("ads4Coins","payc",20,0,{cnt:win?4:1,m:win?"sun":"off",text:win?pay+"원":"밀림"});
         const r2=part("ads4Board","rv2",220,0,{m:"navy",text:"2등 4,200",sub:"기준 점수"});
         return {B:[c1,c2,r2],L:[under(c1,"부른 값"),above(c2,win?"실제 낼 값":"1등 실패",{tone:win?"sun":"bad"}),under(r2,"2등 가게")],W:[link(c1,c2),link(r2,c2,{back:1})]};
       }},
      {n:"값을 올리면",k:"직접 해보기",h:"입찰가를 올리면 이익이 꺾여요",
       b:`<p>양말 한 주문에 8,000원이 남고 전환율이 4%면, 클릭 한 번의 가치는 <b>320원</b>이에요. 입찰가를 올려 순이익을 보세요.</p>`,
       c:S=>{
         const m=simBid(S.sim);
         return ctl(range("입찰가","sim",S.sim,200,900,50,S.sim+"원","싸게","비싸게"))+`<p>하루 <b>${m.clicks}클릭</b>, 클릭가 ${m.cpc}원, 순이익 <b>${(m.profit>=0?"+":"")+num(m.profit)}원</b>. ${m.profit<0?"클릭가가 클릭 가치(320원)를 넘어 손해예요!":S.sim>=300&&S.sim<=400?"클릭과 비용이 균형을 이뤄 순이익이 가장 높아요!":"순이익이 가장 큰 곳을 찾아보세요."}</p>`;
       },
       scene:S=>{
         const vals=seq(8,i=>simBid(200+i*100)), curI=Math.min(7,Math.round((S.sim-200)/100));
         const B=vals.map((v,i)=>part("bar","sb"+i,-245+i*70,0,{w:48,d:58,h:Math.max(8,Math.abs(v.profit)/220+10),m:v.profit<0?"bad":(200+i*100===S.sim?"sun":"acc"),grow:1}));
         const m=simBid(S.sim);
         return {B,L:[above(B[curI],`${S.sim}원 → ${(m.profit>=0?"+":"")+num(m.profit)}원`,{tone:m.profit<0?"bad":"sun"})],V:[[0,0,200]]};
       }},
      {n:"시간과 기기",k:"직접 해보기",h:"시간대와 기기마다 값이 달라요",
       b:`<p>저녁엔 경쟁이 몰려 클릭가가 올라가요. 대신 전환율도 달라서 <b>주문 1건 비용</b>까지 봐야 해요.</p>`,
       c:S=>{
         const a=SLOTS[0][S.tm], b=SLOTS[1][S.dev], cpc=Math.round(a.cpc*b.mul), cvr=a.cvr*b.cm, cpa=cpc/cvr;
         return ctl(picks("시간대","tm",["새벽","점심","저녁"],S.tm)+picks("기기","dev",["휴대폰","컴퓨터"],S.dev))+`<p>클릭 <b>${cpc}원</b> · 전환 <b>${(cvr*100).toFixed(1)}%</b> → 주문당 <b>${num(cpa)}원</b>. ${cpa<10000?"효율이 아주 좋아요!":"주문 1건 비용으로 견줘야 정확해요."}</p>`;
       },
       scene:S=>{
         const a=SLOTS[0][S.tm], b=SLOTS[1][S.dev], cpc=Math.round(a.cpc*b.mul), cpa=cpc/(a.cvr*b.cm);
         const ck=part("clock","ck",-210,0,{t:[.12,.52,.88][S.tm]});
         const dv=S.dev?part("laptop","dv",-30,0):part("phone","dv",-30,0,{w:56,d:32,h:96,icon:"search"});
         const br=part("bar","cpa",180,0,{w:80,d:66,h:12+cpa/110,m:cpa>12500?"bad":cpa<10000?"green":"sun",grow:1});
         return {B:[ck,dv,br],L:[under(ck,a.t),above(dv,b.t),above(br,`주문당 ${num(cpa)}원`,{tone:cpa>12500?"bad":"sun"}),under(br,`클릭 ${cpc}원`)],W:[link(ck,dv),link(dv,br)],V:[[180,0,180]]};
       }},
      {n:"키워드",k:"직접 해보기",h:"넓은 말보다 구체적인 말을 노려요",
       b:`<p>‘양말’처럼 넓은 말은 경쟁이 치열해요. 뜻이 뚜렷한 <b>구체적인 키워드</b>를 비교해 보세요.</p>`,
       c:S=>{
         const k=KWS[S.kw];
         return ctl(picks("검색어","kw",["양말","겨울 수면 양말","발목 안 조이는 양말"],S.kw))+`<p>검색 ${num(k.vol)}회 · 주문 1건 <b>${num(k.cpc/k.cvr)}원</b>. ${k.note}</p>`;
       },
       r:`길고 구체적인 검색어를 롱테일 키워드라고 해요. 여러 개를 모으면 알찬 매출이 돼요.`,
       scene:S=>{
         const k=KWS[S.kw];
         const vol=part("bar","kv",-150,0,{w:76,d:64,h:16+Math.sqrt(k.vol)*1.6,m:"acc",grow:1});
         const cpa=part("bar","kc",130,0,{w:76,d:64,h:16+(k.cpc/k.cvr)/320,m:S.kw===0?"bad":S.kw===2?"green":"sun",grow:1});
         return {B:[vol,cpa],L:[above(vol,`검색 ${num(k.vol)}회`),under(vol,"검색량"),above(cpa,`주문당 ${num(k.cpc/k.cvr)}원`,{tone:S.kw===0?"bad":"ok"}),under(cpa,"주문 1건 비용")],V:[[-150,0,190],[130,0,190]]};
       }},
      {n:"가격 경쟁",k:"직접 해보기",h:"입찰가만 올리면 둘 다 손해예요",
       b:`<p>이웃 가게와 1등을 두고 입찰가만 계속 올리면 어떻게 될까요? 버튼을 눌러 경쟁해 보거나, <b>품질 키우기</b>를 눌러 보세요.</p>`,
       c:S=>{
         const cpc=S.fix?390:360+S.war*120, prof=S.fix?96000:48000-S.war*26000;
         return ctl(`<div class="lb">어떻게 대응할까요?</div><div class="picks"><button type="button" data-act="up" aria-pressed="${!S.fix&&S.war>0}">${S.war<4?"입찰가 +100원":"더 못 올려요"}</button><button type="button" data-act="qual" aria-pressed="${!!S.fix}">품질(페이지) 키우기</button><button type="button" data-act="rst">처음으로</button></div>`)+`<p>${S.fix?"입찰가를 안 올리고 상세 페이지와 문구를 다듬어 품질을 키웠어요. 덜 쓰고도 <b>+96,000원</b> 흑자예요!":S.war===0?"지금은 클릭당 360원으로 서로 이익이 남아요. 입찰가를 올려 보세요.":prof<0?`이웃 가게도 따라 올려 클릭가가 <b>${cpc}원</b>까지 치솟았어요. 둘 다 적자예요!`:`이웃 가게도 바로 따라 올려 클릭가가 ${cpc}원이 됐고 이익이 줄었어요.`}</p>`;
       },
       scene:S=>{
         const cpc=S.fix?390:360+S.war*120, bad=!S.fix&&S.war>=2;
         const a=part("ads4Board","me",-160,0,{m:S.fix?"green":bad?"bad":"acc",st:bad?"bad":"ok",text:"달빛 "+cpc+"원",sub:S.fix?"품질 9점":"품질 6점"});
         const b=part("ads4Board","rv",160,0,{m:bad?"bad":"navy",st:bad?"bad":"ok",text:"이웃 "+(S.fix?420:cpc+20)+"원",sub:"맞대응"});
         return {B:[a,b],L:[above(a,S.fix?"품질로 승리!":bad?"적자 경쟁":"우리 가게",{tone:S.fix?"ok":bad?"bad":"sun"}),under(b,"이웃 가게")],W:[{...link(a,b),tone:bad?"bad":"road",flow:S.fix?null:go2(1.4,bad?"bad":"sun",2)}]};
       }}
    ]
  };
})();

/* ───────── 3. 누구에게 보일까 ───────── */
const TARGET_=(()=>{
  const BASE=1000000;
  const FILT=[{n:"지역: 수도권",r:.45},{n:"나이: 20~30대",r:.32},{n:"관심: 겨울 패션",r:.18}];
  const reach=S=>Math.round(BASE*(S.f0?FILT[0].r:1)*(S.f1?FILT[1].r:1)*(S.f2?FILT[2].r:1));
  // 리타깃팅 빈도(1~8회)에 따른 전환율(%)과 피로 반응
  const freqCvr=f=>f<=3?1.8+f*.85:Math.max(.7,4.35-(f-3)*.78);
  // 유사 타깃 상위 비율(1~10%)
  const lookReach=p=>p*50000, lookCvr=p=>Math.max(1.2,4.2-(p-1)*.31);
  // 대상 규모(천 명 단위: 5, 20, 80, 250, 500)
  const POOLS=[{k:5,cpm:18000,cvr:4.4,note:"사람이 너무 적어 같은 사람에게만 돌고 경쟁이 쏠려 1,000회 노출값이 치솟아요."},
               {k:20,cpm:11500,cvr:4.1,note:"조금 넓어졌지만 아직 광고가 여러 손님을 충분히 배우기엔 좁아요."},
               {k:80,cpm:7200,cvr:3.6,note:"노출값과 관련도가 균형을 이뤄 주문당 비용이 가장 알맞아요."},
               {k:250,cpm:5400,cvr:2.6,note:"노출은 싸지만 덜 관련 있는 사람에게도 꽤 보여요."},
               {k:500,cpm:4800,cvr:1.7,note:"아주 싸게 보이지만 양말에 관심 없는 사람이 많아 전환율이 낮아져요."}];
  const RULES=[
    {t:"양말 할인 · 겨울 관심",ok:1,why:"상품과 직접 관련된 관심사로 고르는 건 자연스럽고 공정해요."},
    {t:"채용 공고 · 특정 성별 제외",ok:0,why:"채용 광고에서 성별이나 나이를 막는 건 공정한 기회를 해치는 차별이에요."},
    {t:"전셋집 · 특정 출신 제외",ok:0,why:"주거 광고에서 출신이나 지역으로 사람을 가려내는 건 금지돼 있어요."},
    {t:"대출 안내 · 나이로 배제",ok:0,why:"금융·신용 광고에서 보호 대상 특성을 기준으로 제외하면 안 돼요."}
  ];

  return {
    id:"target",title:"누구에게 보일까",sub:"모든 사람에게 보이면 돈이 흩어져요. 알맞은 대상을 고르는 법을 배워요.",legend:SIM,
    key:"타깃팅 세그먼트 도달 범위 리타깃팅 유사 타깃 빈도 소프트 타깃 차별 금지",
    init:()=>({step:0,f0:1,f1:0,f2:0,fr:2,lk:2,pl:2,soft:0,rl:0}),
    acts:{
      t0:S=>{ S.f0=S.f0?0:1; },
      t1:S=>{ S.f1=S.f1?0:1; },
      t2:S=>{ S.f2=S.f2?0:1; }
    },
    goals:[
      ["기준으로 대상 나누기",0],
      ["조건을 겹치면 곱셈으로 줄어듦",1],
      ["방문자 다시 부르기와 빈도",2],
      ["단골과 닮은 사람 찾기",3],
      ["대상이 너무 좁을 때 생기는 일",4],
      ["느슨한 기준이 돕는 까닭",5],
      ["차별 금지 기준 지키기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["전체 사람","100만 명",0],["나누는 기준","3가지",0]];
      if(s===1) return [["남은 대상",big(reach(S))+"명",1],["전체의",(reach(S)/BASE*100).toFixed(1)+"%",0]];
      if(s===2) return [["일주일 노출",S.fr+"번",0],["전환율",freqCvr(S.fr).toFixed(1)+"%",1]];
      if(s===3) return [["유사 범위","상위 "+S.lk+"%",0],["예상 대상",big(lookReach(S.lk))+"명",1],["전환율",lookCvr(S.lk).toFixed(1)+"%",1]];
      if(s===4){ const p=POOLS[S.pl], cpa=Math.round(p.cpm/(1000*.02*(p.cvr/100))); return [["대상 규모",p.k>=10?num(p.k/10)+"만 명":num(p.k*1000)+"명",0],["주문 1건 비용",num(cpa)+"원",1]]; }
      if(s===5) return [["기준 방식",S.soft?"느슨한 기준":"딱 정한 조건만",0],["한 달 주문",S.soft?"64건":"46건",1]];
      return [["이 기준은",RULES[S.rl].ok?"사용 가능":"금지(차별)",1]];
    },
    steps:[
      {n:"기준 나누기",k:"개념",h:"지역·나이·관심으로 대상을 나눠요",legend:EX,
       b:`<p>길거리에서 아무에게나 전단지를 주면 대부분 버려요. 광고도 알맞은 무리를 고르는 <b>타깃팅</b>을 해요.</p><p>주로 사는 <b>지역</b>, <b>나이</b>, <b>관심사</b>처럼 상품과 어울리는 큰 기준으로 대상을 나눠요.</p>`,
       scene:()=>{
         const all=part("crowd","all",-230,0,{n:12});
         const gs=[["지역","acc"],["나이","sun"],["관심사","green"]].map(([t,m],i)=>part("crowd","g"+i,160,(i-1)*145,{w:115,d:86,n:5,m}));
         return {B:[all,...gs],L:[under(all,"전체 100만 명"),...gs.map((g,i)=>above(g,["지역별","나이별","관심사별"][i],{tone:i===0?"":"mute"}))],W:gs.map(g=>({...link(all,g,{at:-40}),flow:go2(1.8,"sun",1)}))};
       }},
      {n:"좁히는 계산",k:"직접 해보기",h:"조건을 겹칠수록 곱셈으로 줄어요",
       b:`<p>전체 100만 명에서 조건을 하나씩 켜 보세요. 조건을 겹치면 남은 인원은 <b>비율을 곱한 만큼</b> 훅 줄어들어요.</p>`,
       c:S=>{
         const n=reach(S), cnt=S.f0+S.f1+S.f2;
         return ctl(`<div class="lb">조건 켜기·끄기</div><div class="picks"><button type="button" data-act="t0" aria-pressed="${!!S.f0}">수도권 45%</button><button type="button" data-act="t1" aria-pressed="${!!S.f1}">20~30대 32%</button><button type="button" data-act="t2" aria-pressed="${!!S.f2}">겨울 패션 18%</button></div>`)+`<p>남은 사람은 <b>${num(n)}명</b>이에요. ${cnt===3?"세 조건을 다 겹치니 100만 명이 <b>2.6%</b>로 줄었어요!":cnt===0?"조건을 하나 이상 켜서 인원 변화를 보세요.":"조건 하나를 더 켜면 남은 수에 비율이 또 곱해져요."}</p>`;
       },
       scene:S=>{
         const n=reach(S), showN=Math.max(2,Math.round(Math.pow(n/BASE,.38)*12));
         const c=part("crowd","cr",-140,0,{n:12,gray:showN});
         const b=part("bar","rb",160,0,{w:84,d:68,h:10+Math.pow(n/BASE,.45)*170,m:n<50000?"sun":"acc",grow:1});
         return {B:[c,b],L:[under(c,"전체 100만 명"),above(b,big(n)+"명",{tone:"sun"}),under(b,"남은 대상")],W:[link(c,b)],V:[[160,0,200]]};
       }},
      {n:"다시 부르기",k:"직접 해보기",h:"이미 들른 손님에게 한 번 더 알려요",
       b:`<p>가게를 보고 장바구니에 담았다가 나간 손님에게 동의 범위 안에서 다시 알리는 걸 <b>리타깃팅</b>이라고 해요. 몇 번 보여 줄지 정해 보세요.</p>`,
       c:S=>ctl(range("일주일 동안 보여 주는 횟수","fr",S.fr,1,8,1,S.fr+"번","1번","8번"))+`<p>전환율 <b>${freqCvr(S.fr).toFixed(1)}%</b>. ${S.fr<=3?"적당히 2~3번 알리면 잊었던 손님이 떠올리고 돌아와요.":"너무 자주 따라다니듯 보이면 반감이 생겨 오히려 안 사요. 횟수 제한이 꼭 필요해요."}</p>`,
       r:`동의를 존중하고, 이미 산 손님은 바로 제외하며, 일주일 노출 횟수 상한을 걸어 두는 게 기본 예의예요.`,
       scene:S=>{
         const hot=S.fr>4, lap=part("laptop","lp",-230,0), bd=part("ads4Board","bd",0,0,{m:hot?"bad":"sun",st:hot?"bad":"ok",text:S.fr+"번 노출",sub:hot?"피로":"알림"});
         const ps=part("person","ps",230,0,{h:62,m:hot?"bad":"green"});
         return {B:[lap,bd,ps],L:[under(lap,"장바구니 방문"),above(bd,hot?"너무 자주!":"다시 안내",{tone:hot?"bad":"sun"}),above(ps,`전환 ${freqCvr(S.fr).toFixed(1)}%`,{tone:hot?"bad":"ok"})],W:[link(lap,bd),{...link(bd,ps),flow:go2(hot?.7:1.8,hot?"bad":"sun",hot?4:1)}]};
       }},
      {n:"닮은 사람",k:"직접 해보기",h:"단골과 닮은 새 손님을 찾아요",
       b:`<p>이미 사 준 단골의 공통점을 묶음으로 분석해 비슷한 새 사람을 찾는 걸 <b>유사 타깃</b>이라고 해요. 범위를 넓혀 보세요.</p>`,
       c:S=>ctl(range("유사 범위 (상위 몇 %)","lk",S.lk,1,10,1,"상위 "+S.lk+"%","아주 닮음","넓게"))+`<p>대상 <b>${big(lookReach(S.lk))}명</b>, 예상 전환율 <b>${lookCvr(S.lk).toFixed(1)}%</b>. ${S.lk<=2?"단골과 꼭 닮아 잘 사지만 사람 수가 적어 빨리 소진돼요.":S.lk>=7?"사람은 많지만 단골과 거리가 멀어져 효율이 떨어져요.":"예산 크기에 맞춰 2~5% 사이에서 균형을 잡아요."}</p>`,
       scene:S=>{
         const seed=part("crowd","sd",-230,0,{w:110,d:90,n:4,m:"sun"}), hub=part("hub","lk",-10,0,{icon:"search",m:"acc"});
         const nw=part("crowd","nw",210,0,{w:110+S.lk*5,d:90+S.lk*3,n:Math.min(12,3+S.lk),m:"teal"});
         return {B:[seed,hub,nw],L:[under(seed,"단골 묶음"),above(hub,"상위 "+S.lk+"%",{tone:"sun"}),above(nw,big(lookReach(S.lk))+"명"),under(nw,"새 대상")],W:[link(seed,hub),{...link(hub,nw),flow:go2(1.6,"sun",2)}]};
       }},
      {n:"너무 좁으면",k:"직접 해보기",h:"대상이 너무 좁으면 오히려 비싸져요",
       b:`<p>조건을 끝없이 겹쳐 5천 명만 남기면 딱 맞을 것 같지만, 좁은 풀에 광고가 몰려 <b>노출값(CPM)</b>이 크게 올라가요.</p>`,
       c:S=>{
         const p=POOLS[S.pl], cpa=Math.round(p.cpm/(1000*.02*(p.cvr/100)));
         return ctl(picks("대상 규모","pl",POOLS.map(x=>x.k>=10?num(x.k/10)+"만":num(x.k*1000)),S.pl))+`<p>1,000회 노출 ${num(p.cpm)}원 · 주문 1건 <b>${num(cpa)}원</b>. ${p.note}</p>`;
       },
       scene:S=>{
         const p=POOLS[S.pl], cpa=Math.round(p.cpm/(1000*.02*(p.cvr/100)));
         const pad=part("pad","pd",-160,0,{w:90+S.pl*28,d:80+S.pl*22,h:10});
         const cr=part("crowd","cr",-160,0,{z:10,w:76+S.pl*22,d:66+S.pl*18,n:2+S.pl*2});
         const br=part("bar","cp",180,0,{w:80,d:66,h:12+cpa/140,m:S.pl===2?"green":S.pl===0?"bad":"sun",grow:1});
         return {B:[pad,cr,br],L:[under(pad,`대상 ${p.k>=10?num(p.k/10)+"만":num(p.k*1000)}명`),above(br,`주문당 ${num(cpa)}원`,{tone:S.pl===2?"ok":S.pl===0?"bad":"sun"})],W:[link(pad,br)],V:[[180,0,210]]};
       }},
      {n:"느슨한 기준",k:"직접 해보기",h:"기준을 열어 두면 새 손님이 와요",
       b:`<p>조건을 꽉 잠그면 가족 선물로 양말을 사는 40대 손님을 못 만나요. <b>느슨한 기준</b>과 비교해 보세요.</p>`,
       c:S=>ctl(picks("기준 적용 방식","soft",["딱 정한 조건만","느슨한 기준"],S.soft))+`<p>${S.soft?"뜻밖의 손님까지 넓혀 <b>64건</b>을 팔았어요.":"정한 조건 안의 46건만 잡았어요. 밖의 18건은 놓쳤어요."}</p>`,
       r:`실제 구매 반응을 보고 넓혀 주는 편이 빡빡하게 가두는 것보다 나을 때가 많아요.`,
       scene:S=>{
         const a=part("crowd","in",-170,-75,{w:120,d:90,n:6,m:"acc"}), b=part("crowd","out",-170,95,{w:120,d:90,n:5,m:S.soft?"sun":"off"});
         const pk=part("pack","ord",170,10,{w:76,d:66,h:56,m:S.soft?"green":"card",text:S.soft?"64건":"46건",fs:20});
         return {B:[a,b,pk],L:[above(a,"정한 조건 안"),under(b,S.soft?"뜻밖의 손님도!":"울타리 밖 제외",{tone:S.soft?"sun":"mute"}),above(pk,S.soft?"총 64건":"총 46건",{tone:S.soft?"ok":""})],W:[{...link(a,pk,{at:10}),flow:go2(1.6,"acc",2)},{...link(b,pk,{at:10}),tone:S.soft?"road":"cut",flow:S.soft?go2(1.8,"sun",1):null}]};
       }},
      {n:"금지 기준",k:"직접 해보기",h:"쓰면 안 되는 기준이 있어요",
       b:`<p>광고 효율보다 먼저 지켜야 할 선이 있어요. 성별·나이·출신·건강 같은 민감한 기준으로 기회를 막는 <b>차별 광고</b>는 법과 윤리에 어긋나요.</p>`,
       c:S=>{ const r=RULES[S.rl]; return ctl(picks("광고 설정 고르기","rl",RULES.map(x=>x.t),S.rl))+`<p><b>${r.ok?"사용할 수 있어요.":"쓰면 안 되는 기준이에요."}</b> ${r.why}</p>`; },
       scene:S=>{
         const r=RULES[S.rl];
         const sf=part("safe","sf",-150,0,{icon:"shield",m:r.ok?"green":"bad"});
         const bd=part("ads4Board","bd",150,0,{m:r.ok?"acc":"bad",st:r.ok?"ok":"bad",icon:r.ok?"check":"x",text:r.ok?"허용":"금지"});
         return {B:[sf,bd],L:[under(sf,"공정 기준"),above(bd,r.ok?"사용 가능":"차별 금지 위반",{tone:r.ok?"ok":"bad"})],W:[{...link(sf,bd),tone:r.ok?"road":"cut",arrow:r.ok}]};
       }}
    ]
  };
})();

/* ───────── 4. 쿠키 없이 재기 ───────── */
const MEASURE=(()=>{
  const REAL_ORD=100, AVG_PRICE=30000, SPEND=1000000;
  const FIRST=[
    {t:"할인 코드",good:"어느 광고에서 온 코드인지 100% 분명해요.",limit:"코드를 안 쓰고 산 손님은 빠질 수 있어요."},
    {t:"주문 뒤 한 줄 설문",good:"‘어디서 알고 오셨나요?’로 보던 경로까지 알아요.",limit:"답하는 사람만 모여 전체 비율은 어림해야 해요."},
    {t:"가게 멤버십 동의",good:"동의를 받아 재구매와 평생 가치를 안전하게 봐요.",limit:"회원 가입한 손님만 알 수 있어요."}
  ];
  const GEO=[{t:"광고 끄기",a:100,b:100},{t:"보통 예산",a:118,b:101},{t:"큰 예산",a:132,b:102}];
  const PRIN=[
    {t:"꼭 필요한 것만",msg:"구매 확인에 필요한 최소 정보만 묻고, 이름·취향까지 과하게 모으지 않아요."},
    {t:"쉬운 거절 버튼",msg:"동의와 거절 버튼을 같은 크기로 두고, 거절해도 가게 이용을 막지 않아요."},
    {t:"기한 지나면 삭제",msg:"목적이 끝난 기록은 정한 기한 뒤에 깔끔하게 지워요."},
    {t:"몰래 추적 금지",msg:"거절한 사람을 기기 지문 같은 꼼수로 몰래 따라다니지 않아요."}
  ];

  return {
    id:"measure",title:"쿠키 없이 재기",sub:"개인정보를 지키면서 광고 효과를 가늠하는 방법을 배워요.",legend:SIM,
    key:"쿠키 동의 비율 개인정보 집계 데이터 퍼스트파티 자사 데이터 보정 지역 실험",
    init:()=>({step:0,con:60,grp:10,fp:0,obs:48,rate:60,geo:1,pr:0}),
    goals:[
      ["쿠키가 하던 일 이해하기",0],
      ["동의와 거절이 바꾼 환경",1],
      ["동의 비율과 보고서 숫자 차이",2],
      ["개인 대신 묶음으로 합쳐 보기",3],
      ["동의로 모은 가게 안 정보",4],
      ["빠진 구매 어림 계산하기",5],
      ["개인 추적 없이 지역으로 재기",6],
      ["개인정보를 지키는 네 가지 원칙",7]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["역할","클릭과 구매 잇기",0]];
      if(s===1) return [["원칙","동의 없는 기록 금지",1]];
      if(s===2){ const seen=Math.round(REAL_ORD*S.con/100); return [["실제 구매","100건 (매출 300만)",0],["보고서 구매",seen+"건",1],["겉보기 ROAS",(seen*AVG_PRICE/SPEND).toFixed(1)+"배",1]]; }
      if(s===3) return [["묶음 최소 인원",S.grp+"명",0],["개인 보호",S.grp>=20?"높음":S.grp>=10?"보통":"위험",1]];
      if(s===4) return [["가게 안 정보",FIRST[S.fp].t,0]];
      if(s===5){ const est=Math.round(S.obs/(S.rate/100)); return [["기록된 구매",S.obs+"건",0],["보정 어림",est+"건",1]]; }
      if(s===6){ const g=GEO[S.geo]; return [["A 도시 매출",g.a+"만 원",1],["순수 늘어난 몫",`+${g.a-g.b}만 원`,1]]; }
      return [["지키는 원칙",PRIN[S.pr].t,1]];
    },
    steps:[
      {n:"쿠키의 역할",k:"개념",h:"예전에는 작은 쪽지로 방문을 이었어요",legend:EX,
       b:`<p>광고 클릭과 가게 구매가 같은 사람인지 잇기 위해 브라우저에 남기던 작은 쪽지가 <b>쿠키</b>예요. 쿠키의 작동 원리는 인터넷 앱에서 더 자세히 다뤄요.</p><p>예전에는 다른 사이트를 옮겨 다녀도 이 쪽지로 광고 효과를 쉽게 따라갈 수 있었어요.</p>`,
       scene:()=>{
         const ad=part("ads4Board","ad",-240,0,{text:"양말 광고"}), lp=part("laptop","lp",0,0), dc=part("doc","ck",0,-105,{w:44,d:20,h:54,m:"sun"}), sv=part("server","sv",240,0,{m:"acc"});
         return {B:[ad,lp,dc,sv],L:[under(ad,"광고 클릭"),above(dc,"쿠키 쪽지",{tone:"sun"}),under(lp,"브라우저"),under(sv,"가게 구매")],W:[{...link(ad,lp),flow:go2(1.6,"sun",1)},{...link(lp,sv),flow:go2(1.6,"acc",1)}]};
       }},
      {n:"동의와 거절",k:"개념",h:"기록하기 전에 먼저 동의를 물어요",legend:EX,
       b:`<p>누가 어떤 사이트를 돌아다니는지 몰래 적는 일은 개인정보를 해쳐요. 그래서 이제는 기록하기 전에 <b>먼저 동의</b>를 묻고, 거절하면 적지 않아요.</p><p>브라우저도 다른 사이트까지 따라다니는 쿠키를 줄이고 있어요. 동의한 기록만 정직하게 쓰는 게 출발점이에요.</p>`,
       scene:()=>{
         const ph=part("phone","ph",-240,0,{w:58,d:32,h:96,icon:"lock"}), sf=part("safe","sf",-20,0,{icon:"shield",m:"green"});
         const ok=part("db","ok",220,-90,{m:"acc",text:"기록"}), no=part("safe","no",220,90,{m:"steel",icon:"x"});
         return {B:[ph,sf,ok,no],L:[under(ph,"동의 물음"),above(sf,"선택 존중",{tone:"ok"}),above(ok,"동의 → 기록"),under(no,"거절 → 기록 안 함")],W:[link(ph,sf),{...link(sf,ok,{at:100}),flow:go2(1.6,"green",1)},{...link(sf,no,{at:100}),tone:"cut"}]};
       }},
      {n:"동의 비율",k:"직접 해보기",h:"동의 비율이 줄면 성과가 작아 보여요",
       b:`<p>달빛 양말 가게에서 실제로 100건(300만 원) 팔렸어요. 하지만 <b>동의한 사람</b>의 구매만 보고서에 찍혀요. 동의 비율을 바꿔 보세요.</p>`,
       c:S=>{
         const seen=Math.round(REAL_ORD*S.con/100), roas=(seen*AVG_PRICE/SPEND).toFixed(1);
         return ctl(range("측정 동의 비율","con",S.con,20,100,10,S.con+"%","20%","100%"))+`<p>실제는 100건(ROAS 3.0배)인데 보고서엔 <b>${seen}건(${roas}배)</b>만 떠요. ${S.con<=50?"광고가 망한 게 아니라 기록이 덜 찍힌 거예요. 숫자만 보고 좋은 광고를 끄면 안 돼요!":"동의 비율이 달라지면 매출이 같아도 보고서 ROAS가 달라져요."}</p>`;
       },
       scene:S=>{
         const seen=Math.round(REAL_ORD*S.con/100);
         const cr=part("crowd","cr",-220,0,{n:10,gray:Math.round(S.con/10)});
         const b1=part("bar","rl",30,0,{w:76,d:64,h:160,m:"acc"});
         const b2=part("bar","sn",200,0,{w:76,d:64,h:10+seen*1.5,m:S.con<60?"sun":"green",grow:1});
         return {B:[cr,b1,b2],L:[under(cr,`동의 ${S.con}%`),above(b1,"실제 100건"),above(b2,`보고서 ${seen}건`,{tone:"sun"})],W:[link(cr,b1)],V:[[30,0,190]]};
       }},
      {n:"모아서 보기",k:"직접 해보기",h:"개인은 가리고 묶음 합계만 봐요",
       b:`<p>‘김철수 님이 3시에 샀다’ 대신 ‘오늘 검색 광고 묶음에서 15건’처럼 합쳐서 보는 걸 <b>집계 데이터</b>라고 해요. 묶음 최소 인원을 정해 보세요.</p>`,
       c:S=>ctl(pickN("묶음 최소 인원","grp",[1,5,10,20,50],S.grp,"명"))+`<p>${S.grp===1?"1명씩 따로 보면 누구인지 쉽게 드러나 개인정보가 위험해요.":S.grp<10?"인원이 너무 적으면 몇 가지 단서로 특정인을 알아맞힐 수 있어요.":"최소 "+S.grp+"명 이상 모였을 때만 합계를 보여 주면 개인은 지키면서도 큰 흐름을 읽을 수 있어요."}</p>`,
       scene:S=>{
         const safe=S.grp>=10, ps=[-1,0,1].map(i=>part("person","p"+i,-240,i*80,{h:48,m:safe?"steel":"acc"}));
         const sh=part("safe","sh",-20,0,{icon:"shield",m:safe?"green":"bad"});
         const mn=part("monitor","mn",200,0,{data:[.3,.5,.65,.8],st:safe?"ok":"bad",text:safe?"합계만":"개인노출",fs:15});
         return {B:[...ps,sh,mn],L:[under(ps[2],"개별 손님"),above(sh,S.grp+"명 묶음",{tone:safe?"ok":"bad"}),above(mn,safe?"안전한 합계":"식별 위험",{tone:safe?"ok":"bad"})],W:[...ps.map(p=>link(p,sh,{at:-130})),{...link(sh,mn),flow:go2(1.6,safe?"green":"bad",1)}]};
       }},
      {n:"가게 안 정보",k:"직접 해보기",h:"손님이 직접 알려 준 가게 안 정보",
       b:`<p>우리 가게에서 손님이 동의해 직접 준 정보를 <b>자사(퍼스트파티) 데이터</b>라고 해요.</p>`,
       c:S=>{ const f=FIRST[S.fp]; return ctl(picks("모으는 방법","fp",FIRST.map(x=>x.t),S.fp))+`<p><b>장점:</b> ${f.good}<br><b>한계:</b> ${f.limit}</p>`; },
       r:`할인 코드, 짧은 설문, 가게 매출 장부를 함께 맞춰 보면 더 정확해요.`,
       scene:S=>{
         const p=part("person","ps",-230,0,{h:60,m:"acc"});
         const d=part("doc","dc",-10,0,{w:54,d:22,h:68,m:"sun"});
         const db=part("db","db",210,0,{m:"green",text:"가게장부",fs:14});
         return {B:[p,d,db],L:[under(p,"동의한 손님"),above(d,FIRST[S.fp].t,{tone:"sun"}),under(db,"우리 가게 안")],W:[{...link(p,d),flow:go2(1.5,"sun",1)},{...link(d,db),flow:go2(1.5,"green",1)}]};
       }},
      {n:"보정 계산",k:"직접 해보기",h:"기록된 숫자로 빠진 몫을 어림해요",
       b:`<p>동의한 60%에서 48건이 기록됐다면, 빠진 40%를 더해 전체를 <b>48 ÷ 0.6 = 80건</b>으로 어림할 수 있어요. 이걸 <b>보정 계산</b>이라고 해요.</p>`,
       c:S=>{
         const est=Math.round(S.obs/(S.rate/100)), miss=est-S.obs;
         return ctl(range("기록된 구매 수","obs",S.obs,20,80,4,S.obs+"건","20건","80건")+range("동의 비율","rate",S.rate,30,100,10,S.rate+"%","30%","100%"))+`<p>빠진 어림 <b>+${miss}건</b>을 더해 전체 <b>${est}건</b>. 단, 동의한 사람과 거절한 사람의 구매 비율이 다르면 어림이 어긋날 수 있어요.</p>`;
       },
       scene:S=>{
         const est=Math.round(S.obs/(S.rate/100)), miss=est-S.obs;
         const b1=part("bar","ob",-100,0,{w:84,d:70,h:Math.min(180,10+S.obs*1.3),m:"acc",grow:1});
         const b2=part("bar","ms",120,0,{w:84,d:70,h:Math.min(190,10+est*1.1),m:"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,`기록 ${S.obs}건`),under(b1,"보이는 몫"),above(b2,`전체 어림 ${est}건`,{tone:"sun"}),under(b2,`빠진 몫 +${miss}건`)],W:[{...link(b1,b2),arrow:1}],V:[[120,0,210]]};
       }},
      {n:"개인 없이 재기",k:"직접 해보기",h:"개인 추적 없이 지역으로 재요",
       b:`<p>비슷한 두 도시 중 <b>A 도시만 광고를 켜고</b> 전체 매출 차이를 비교해요. 개인을 전혀 따라다니지 않아요.</p>`,
       c:S=>{
         const g=GEO[S.geo], diff=g.a-g.b;
         return ctl(picks("A 도시 광고","geo",GEO.map(x=>x.t),S.geo))+`<p>A ${g.a}만, B ${g.b}만 → 늘어난 매출 <b>+${diff}만 원</b>. ${S.geo===0?"광고를 끄니 두 도시가 같아요.":"쿠키 없이도 진짜 매출 변화를 봐요!"}</p>`;
       },
       r:`이런 방식을 지역 실험(지오 테스트)이라고 해요. 3장의 증분 실험과 같은 원리예요.`,
       scene:S=>{
         const g=GEO[S.geo];
         const tA=part("tower","tA",-220,-50,{m:"acc",h:100}), bA=part("bar","bA",-80,-50,{w:64,d:54,h:g.a*1.15,m:"sun",grow:1});
         const tB=part("tower","tB",90,60,{m:"steel",h:100}), bB=part("bar","bB",230,60,{w:64,d:54,h:g.b*1.15,m:"navy",grow:1});
         return {B:[tA,bA,tB,bB],L:[under(tA,"A 도시 (광고)"),above(bA,g.a+"만 원",{tone:"sun"}),under(tB,"B 도시 (쉼)"),above(bB,g.b+"만 원")],V:[[-80,-50,180]]};
       }},
      {n:"지키며 쓰기",k:"직접 해보기",h:"개인정보를 지키는 네 가지 원칙",legend:EX,
       b:`<p>데이터를 많이 모으는 것보다 <b>믿고 맡길 수 있게 지키는 것</b>이 오래가요. 네 가지 원칙을 하나씩 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("지킬 원칙","pr",PRIN.map(x=>x.t),S.pr))+`<p>${PRIN[S.pr].msg}</p>`,
       r:`동의를 속이거나 몰래 따라다니면 신뢰도 잃고 법도 어기게 돼요. 정직한 측정이 결국 가게를 지켜요.`,
       scene:S=>{
         const sf=part("safe","sf",0,0,{w:92,d:76,h:92,icon:"shield",m:"green"});
         const cr=part("crowd","cr",-230,0,{n:6,m:"acc"}), sv=part("server","sv",230,0,{m:"navy"});
         return {B:[cr,sf,sv],L:[under(cr,"믿는 손님"),above(sf,PRIN[S.pr].t,{tone:"ok"}),under(sv,"투명한 가게")],W:[{...link(cr,sf),flow:go2(1.8,"green",1)},{...link(sf,sv),flow:go2(1.8,"acc",1)}]};
       }}
    ]
  };
})();

/* ───────── 5. 가짜 클릭 ───────── */
const FRAUD=(()=>{
  const CLICKS=500, CPC=400, SPEND=CLICKS*CPC; // 하루 20만 원
  const SIGS=[
    {t:"정상 손님",clk:120,stay:"1분 45초",ord:5,bad:0,data:[.3,.5,.6,.75,.8],note:"머문 시간이 길고 상품을 둘러본 뒤 일부가 실제로 샀어요."},
    {t:"새벽 한 주소 폭주",clk:380,stay:"0.3초",ord:0,bad:1,data:[.1,.1,.95,.98,.1],note:"새벽 3시에 같은 주소에서 클릭만 쏟아지고 구매는 0건이에요."},
    {t:"0.2초 만에 닫힘",clk:260,stay:"0.2초",ord:0,bad:1,data:[.8,.85,.82,.88,.84],note:"페이지가 열리기도 전에 바로 닫혀요. 자동 봇일 가능성이 커요."}
  ];
  const SHORT=[
    {t:"닫기 버튼 옆 오클릭",bot:0,cause:"게임 앱 닫기(X) 옆에 광고가 붙어 손가락이 스쳤어요.",fix:"오클릭이 잦은 앱 지면을 노출 목록에서 빼요."},
    {t:"초당 5회 반복 클릭",bot:1,cause:"사람 손으로는 불가능한 속도로 같은 기기가 계속 눌렀어요.",fix:"자동 봇 차단 규칙과 반복 클릭 제외를 켜요."},
    {t:"느린 페이지 이탈",bot:0,cause:"진짜 손님이 눌렀는데 화면이 6초째 안 열려 나갔어요.",fix:"가짜 클릭이 아니라 우리 가게 화면 속도를 고쳐야 해요."}
  ];
  const REPORTS=[
    {t:"클릭률 18% 돌파!",trap:"보통보다 지나치게 높아요. 닫기 옆 오클릭이나 낚시 문구일 수 있어요.",ask:"평균 머문 시간과 실제 주문 수를 함께 보여 주세요."},
    {t:"클릭당 50원 초특가!",trap:"아주 싼 지면에는 가짜 클릭이나 관심 없는 자동 노출이 섞이기 쉬워요.",ask:"어느 지면에서 클릭이 왔는지 목록과 구매 수를 확인해요."},
    {t:"노출 50만 회 달성!",trap:"화면 구석에 스쳐 지나가거나 봇이 본 노출까지 다 합친 숫자일 수 있어요.",ask:"실제로 화면에 보인 비율과 방문·주문으로 이어진 수를 물어요."},
    {t:"전환 3배 증가!",trap:"구매 대신 ‘페이지 열기’나 ‘장바구니’까지 전환에 끼워 넣었을 수 있어요.",ask:"결제 완료(실제 매출)만 따로 떼어 보여 달라고 해요."}
  ];

  return {
    id:"fraud",title:"가짜 클릭",sub:"클릭이 늘었는데 아무도 안 산다면, 사람이 누른 게 아닐 수 있어요.",legend:SIM,
    key:"가짜 클릭 부정 클릭 봇 이탈률 제외 목록 한도 예산 소진 보고서",
    init:()=>({step:0,sg:0,fk:30,sh:0,hr:12,d0:0,d1:0,d2:0,rp:0}),
    acts:{
      k0:S=>{ S.d0=S.d0?0:1; },
      k1:S=>{ S.d1=S.d1?0:1; },
      k2:S=>{ S.d2=S.d2?0:1; }
    },
    goals:[
      ["사람이 아닌 자동 클릭 알기",0],
      ["의심 신호 찾아내기",1],
      ["가짜 비율과 실질 클릭가 계산",2],
      ["짧은 방문의 세 가지 원인",3],
      ["가짜 클릭이 하루 예산을 빼앗는 일",4],
      ["제외 목록과 한도로 막기",5],
      ["수상한 보고서 질문하기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["하루 클릭","500회",0],["누르는 주체","사람 + 봇",1]];
      if(s===1){ const x=SIGS[S.sg]; return [["머문 시간",x.stay,1],["구매",x.ord+"건",1]]; }
      if(s===2){ const real=Math.round(CLICKS*(1-S.fk/100)), rCpc=Math.round(SPEND/real); return [["진짜 클릭",real+"회",0],["실질 클릭가",num(rCpc)+"원",1]]; }
      if(s===3) return [["판정",SHORT[S.sh].bot?"가짜 봇":"사람(다른 원인)",1]];
      if(s===4){ const left=Math.max(0,20-Math.round(S.hr*1.7)); return [["지금 시각",S.hr+"시",0],["남은 예산",left+"만 원",1]]; }
      if(s===5){ const fk=Math.max(4,40-S.d0*16-S.d1*12-S.d2*8), real=Math.round(CLICKS*(1-fk/100)); return [["남은 가짜 비율",fk+"%",1],["살아난 진짜 클릭",real+"회",1]]; }
      return [["확인할 것","진짜 주문과 지면",1]];
    },
    steps:[
      {n:"사람 아닌 클릭",k:"개념",h:"자동 프로그램이 광고를 누르기도 해요",legend:EX,
       b:`<p>광고를 누르는 게 모두 사람은 아니에요. 광고비를 빼먹거나 경쟁 가게 예산을 깎으려 만든 자동 프로그램(<b>봇</b>)이 누르는 걸 <b>가짜 클릭(부정 클릭)</b>이라고 해요.</p><p>클릭 수만 보면 장사가 잘되는 것 같지만, 봇은 절대 양말을 사지 않아요.</p>`,
       scene:()=>{
         const cr=part("crowd","cr",-230,-80,{w:125,d:95,n:5,m:"acc"}), bt=part("ads4Bot","bt",-230,95,{m:"bad"});
         const bd=part("ads4Board","bd",160,0,{text:"양말 광고",sub:"클릭 500회"});
         return {B:[cr,bt,bd],L:[above(cr,"진짜 손님"),under(bt,"자동 봇",{tone:"bad"}),above(bd,"같은 클릭으로 합산")],W:[{...link(cr,bd,{at:-30}),flow:go2(1.8,"green",1)},{...link(bt,bd,{at:-30}),flow:go2(1.1,"bad",3)}]};
       }},
      {n:"의심 신호",k:"직접 해보기",h:"클릭은 많은데 머문 시간이 0초",
       b:`<p>세 가지 방문 기록을 눌러 <b>머문 시간</b>과 <b>구매 수</b>를 살펴보세요.</p>`,
       c:S=>{ const x=SIGS[S.sg]; return ctl(picks("방문 묶음","sg",["정상 손님","새벽 폭주","0.2초 닫힘"],S.sg))+`<p>클릭 ${x.clk}회 · 머문 시간 <b>${x.stay}</b> · 구매 <b>${x.ord}건</b>. ${x.note}</p>`; },
       r:`특정 시간·지역에서 클릭이 튀고 머문 시간이 0에 가까우면 바로 점검해요.`,
       scene:S=>{
         const x=SIGS[S.sg];
         const src=x.bad?part("ads4Bot","sr",-220,0,{m:"bad"}):part("person","sr",-220,0,{h:62,m:"green"});
         const ck=part("clock","ck",-10,0,{t:x.bad?.02:.45,st:x.bad?"bad":"ok"});
         const mn=part("monitor","mn",200,0,{data:x.data,st:x.bad?"bad":"ok"});
         return {B:[src,ck,mn],L:[under(src,x.bad?"의심 트래픽":"정상 손님",{tone:x.bad?"bad":"ok"}),above(ck,x.stay,{tone:x.bad?"bad":"ok"}),above(mn,x.bad?"이상 신호!":"정상 흐름",{tone:x.bad?"bad":"ok"})],W:[link(src,ck),{...link(ck,mn),flow:go2(1.4,x.bad?"bad":"green",2)}]};
       }},
      {n:"섞인 비율",k:"직접 해보기",h:"가짜가 섞이면 진짜 클릭값이 뛰어요",
       b:`<p>하루 20만 원으로 500클릭(겉보기 400원)을 샀어요. 이 중 <b>가짜 비율</b>을 올려 보면 진짜 사람 1명 데려온 값이 어떻게 바뀌는지 계산해요.</p>`,
       c:S=>{
         const fake=Math.round(CLICKS*S.fk/100), real=CLICKS-fake, rCpc=Math.round(SPEND/real);
         return ctl(range("가짜 클릭 비율","fk",S.fk,0,60,5,S.fk+"%","0%","60%"))+`<p>진짜 클릭은 <b>${real}회</b>뿐이라 실질 클릭가는 <b>${num(rCpc)}원</b>(겉보기 400원)이에요. ${S.fk>=40?"돈의 거의 절반이 허공으로 사라지고 있어요!":S.fk===0?"가짜가 없으면 겉보기와 실질 비용이 같아요.":"가짜가 늘수록 겉보기 전환율도 함께 낮아져요."}</p>`;
       },
       scene:S=>{
         const fake=Math.round(CLICKS*S.fk/100), real=CLICKS-fake, rCpc=Math.round(SPEND/real);
         const b1=part("bar","rl",-180,0,{w:74,d:64,h:10+real*.32,m:"green",grow:1});
         const b2=part("bar","fk",0,0,{w:74,d:64,h:Math.max(8,fake*.32),m:"bad",grow:1});
         const cn=part("ads4Coins","cc",200,0,{cnt:Math.min(8,Math.max(2,Math.round(rCpc/130))),m:S.fk>=30?"bad":"sun",text:rCpc+"원"});
         return {B:[b1,b2,cn],L:[above(b1,`진짜 ${real}회`,{tone:"ok"}),above(b2,`가짜 ${fake}회`,{tone:"bad"}),under(cn,`실질 클릭가 ${num(rCpc)}원`,{tone:S.fk>=30?"bad":"sun"})],V:[[-180,0,190]]};
       }},
      {n:"짧은 방문",k:"직접 해보기",h:"짧은 방문이라고 모두 봇은 아니에요",
       b:`<p>방문 시간이 짧다고 무조건 봇으로 몰면 진짜 문제를 놓쳐요. 세 가지 경우를 보고 원인과 고칠 곳을 구분해 보세요.</p>`,
       c:S=>{ const x=SHORT[S.sh]; return ctl(picks("짧은 방문 장면","sh",SHORT.map(v=>v.t),S.sh))+`<p><b>원인:</b> ${x.cause}<br><b>대처:</b> ${x.fix}</p>`; },
       scene:S=>{
         const x=SHORT[S.sh];
         const it=S.sh===0?part("phone","it",-150,0,{w:58,d:32,h:96,st:"bad",icon:"x"}):S.sh===1?part("ads4Bot","it",-150,0,{m:"bad"}):part("laptop","it",-150,0,{ui:"wait"});
         const sv=part("server","sv",150,0,{m:S.sh===2?"sun":"navy",st:S.sh===1?"bad":"ok"});
         return {B:[it,sv],L:[above(it,x.t,{tone:x.bot?"bad":"sun"}),under(sv,S.sh===2?"속도 개선 필요":S.sh===1?"봇 차단 필요":"지면 제외 필요")],W:[{...link(it,sv),flow:go2(S.sh===1?.7:2,x.bot?"bad":"sun",S.sh===1?4:1)}]};
       }},
      {n:"새는 예산",k:"직접 해보기",h:"오전에 예산이 다 새면 저녁에 꺼져요",
       b:`<p>하루 예산 20만 원이 봇 클릭 때문에 오전에 먼저 바닥나면, 정작 양말을 사는 <b>저녁 시간</b>에는 광고가 꺼져 버려요.</p>`,
       c:S=>{
         const left=Math.max(0,20-Math.round(S.hr*1.7)), out=left===0;
         return ctl(range("하루 시간 흐름","hr",S.hr,0,22,2,S.hr+"시","0시","22시"))+`<p>${out?`오후 ${S.hr}시, 남은 예산 <b>0원!</b> 저녁 손님이 검색해도 우리 광고는 아예 안 보여요.`:`남은 예산 <b>${left}만 원</b>. 가짜 클릭이 통에 구멍을 내고 있어요. 저녁까지 밀어 보세요.`}</p>`;
       },
       scene:S=>{
         const left=Math.max(0,20-Math.round(S.hr*1.7)), out=left===0;
         const bk=part("bucket","bk",-180,0,{n:Math.round(left/2),max:10});
         const bt=part("ads4Bot","bt",10,95,{m:"bad",st:out?"off":"ok"});
         const bd=part("ads4Board","bd",190,-30,{m:out?"off":"acc",st:out?"off":"ok",text:out?"광고 꺼짐":S.hr+"시 노출",sub:out?"예산 0원":"노출 중"});
         return {B:[bk,bt,bd],L:[above(bk,`남은 ${left}만 원`,{tone:out?"bad":"sun"}),under(bt,"새는 구멍",{tone:"bad"}),above(bd,out?"저녁 손님 놓침!":"광고 켜짐",{tone:out?"bad":"ok"})],W:[{...link(bk,bt,{turn:"y"}),flow:out?null:go2(1.1,"bad",2)},{...link(bk,bd),tone:out?"cut":"road"}]};
       }},
      {n:"막는 방법",k:"직접 해보기",h:"제외 목록과 한도로 구멍을 막아요",
       b:`<p>처음 가짜 비율이 40%였어요. 세 가지 방어 장치를 하나씩 켜서 새는 클릭을 얼마나 줄일 수 있는지 확인해 보세요.</p>`,
       c:S=>{
         const fk=Math.max(4,40-S.d0*16-S.d1*12-S.d2*8), real=Math.round(CLICKS*(1-fk/100)), ord=Math.round(real*.04);
         return ctl(`<div class="lb">방어 장치 켜기</div><div class="picks"><button type="button" data-act="k0" aria-pressed="${!!S.d0}">의심 지면 제외</button><button type="button" data-act="k1" aria-pressed="${!!S.d1}">1인 클릭 한도</button><button type="button" data-act="k2" aria-pressed="${!!S.d2}">배송 밖 지역 제외</button></div>`)+`<p>가짜 비율이 40% → <b>${fk}%</b>로 줄어, 같은 돈으로 예상 주문이 <b>${ord}건</b>까지 늘었어요.</p>`;
       },
       scene:S=>{
         const cnt=S.d0+S.d1+S.d2, fk=Math.max(4,40-S.d0*16-S.d1*12-S.d2*8);
         const bt=part("ads4Bot","bt",-230,0,{m:"bad",st:cnt===3?"off":"ok"});
         const br=part("breaker","br",-10,0,{open:cnt===3?1:cnt>0?2:0});
         const cr=part("crowd","cr",210,0,{n:4+cnt*2,m:"green"});
         return {B:[bt,br,cr],L:[under(bt,`가짜 ${fk}%`,{tone:cnt===3?"ok":"bad"}),above(br,cnt?`방어 ${cnt}개 켬`:"방어 꺼짐",{tone:cnt?"sun":"bad"}),above(cr,"진짜 손님 증가",{tone:"ok"})],W:[{...link(bt,br),flow:cnt<3?go2(1.4,"bad",2):null},{...link(br,cr),tone:cnt===3?"cut":"road"}]};
       }},
      {n:"보고서 의심",k:"직접 해보기",h:"화려한 보고서에서 먼저 물을 것",legend:EX,
       b:`<p>유난히 좋은 숫자가 적힌 보고서는 <b>숨은 기준</b>을 먼저 물어봐야 해요.</p>`,
       c:S=>{ const r=REPORTS[S.rp]; return ctl(picks("보고서 문구","rp",["클릭률 18%!","클릭 50원!","노출 50만!","전환 3배!"],S.rp))+`<p><b>함정:</b> ${r.trap}<br><b>물을 말:</b> “${r.ask}”</p>`; },
       scene:S=>{
         const dc=part("doc","rp",-180,0,{w:62,d:24,h:80,m:"sun"});
         const sf=part("safe","chk",10,0,{icon:"search",m:"acc"});
         const mn=part("monitor","mn",210,0,{icon:"check",text:"실매출",fs:16});
         return {B:[dc,sf,mn],L:[above(dc,REPORTS[S.rp].t,{tone:"sun"}),under(sf,"기준 확인"),under(mn,"진짜 매출 대조")],W:[link(dc,sf),{...link(sf,mn),arrow:1}]};
       }}
    ]
  };
})();

/* ───────── 6. 숫자의 함정 ───────── */
const PROXY=(()=>{
  const ADS=[
    {t:"광고 A (웃긴 고양이)",like:1200,clk:800,ord:4,prof:-120000,note:"좋아요는 30배 많지만 양말을 살 손님이 아니라 적자예요."},
    {t:"광고 B (발목 탄력 설명)",like:40,clk:180,ord:18,prof:240000,note:"좋아요는 적지만 꼭 필요한 손님이 눌러 흑자를 냈어요."}
  ];
  const GOOD=[
    {t:"클릭 수만 최대화",ok:0,msg:"낚시 제목과 실수 클릭을 노려 클릭은 늘지만 주문과 신뢰가 무너져요."},
    {t:"ROAS만 극대화",ok:0,msg:"어차피 살 단골에게만 광고해 ROAS는 높아 보이지만 가게 전체 매출은 멈춰요."},
    {t:"순이익 + 신규 고객",ok:1,msg:"단기 이익과 새 손님 유입을 함께 보면 숫자를 억지로 꾸밀 수 없어요."}
  ];
  // 할인 빈도(0:가끔, 1:매달, 2:매주)에 따른 6개월 순이익 추이 (만 원)
  const DISC=[
    {t:"가끔 (연 2회)",m:[24,25,26,27,28,29],note:"폭발적이진 않지만 제값에 사는 단골이 쌓여 6개월 합계가 가장 커요."},
    {t:"매달 할인",m:[36,24,20,18,17,16],note:"첫 달은 튀지만 손님들이 다음 달 할인을 기다려 이익이 점점 줄어요."},
    {t:"매주 30% 할인",m:[48,18,11,8,7,6],note:"첫 달만 반짝! 제값에는 아무도 안 사서 6개월 이익이 크게 줄어요."}
  ];
  const CHKS=["표본 크기·기간","매출 말고 순이익","광고 없던 집단 비교","가짜 클릭 확인"];

  return {
    id:"proxy",title:"숫자의 함정",sub:"보이는 숫자만 쫓다가 진짜 목표를 놓칠 수 있어요.",legend:SIM,
    key:"대리 지표 허영 지표 평균 중앙값 심슨의 역설 굿하트의 법칙 단기 장기 점검표",
    init:()=>({step:0,ad:0,top:20,sim:0,gd:0,dc:2,c0:0,c1:0,c2:0,c3:0,p0:1,p1:1,p2:1}),
    acts:{
      ck0:S=>{ S.c0=S.c0?0:1; },
      ck1:S=>{ S.c1=S.c1?0:1; },
      ck2:S=>{ S.c2=S.c2?0:1; },
      ck3:S=>{ S.c3=S.c3?0:1; }
    },
    goals:[
      ["대리 지표와 진짜 목표 구분",0],
      ["좋아요와 매출은 다르다",1],
      ["큰 값 하나가 만드는 평균의 착시",2],
      ["합치면 순위가 뒤집히는 역설",3],
      ["숫자 자체가 목표가 될 때",4],
      ["단기 매출과 장기 이익",5],
      ["보고서 네 가지 점검표",6],
      ["달빛 양말 가게 한 달 계획 짜기",7]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["대리 지표","클릭·좋아요",0],["진짜 목표","남는 돈·단골",1]];
      if(s===1){ const a=ADS[S.ad]; return [["좋아요",num(a.like)+"개",0],["순이익",(a.prof>=0?"+":"")+num(a.prof)+"원",1]]; }
      if(s===2){ const v=S.top/10, avg=(1.2+1.4+1.5+1.8+v)/5; return [["평균 ROAS",avg.toFixed(2)+"배",1],["가운데 값","1.50배",0]]; }
      if(s===3) return [["보는 방식",S.sim?"기기별 나누기":"전체 합치기",0],["이긴 광고",S.sim?"둘 다 광고 A!":"광고 B (5.2%)",1]];
      if(s===4) return [["선택한 목표",GOOD[S.gd].t,0],["결과",GOOD[S.gd].ok?"건강한 성장":"숫자 왜곡",1]];
      if(s===5){ const d=DISC[S.dc], sum=d.m.reduce((a,b)=>a+b,0); return [["첫 달 이익",d.m[0]+"만 원",0],["6개월 합계",sum+"만 원",1]]; }
      if(s===6){ const n=S.c0+S.c1+S.c2+S.c3; return [["점검 완료",`${n} / 4개`,1]]; }
      const score=S.p0+S.p1+S.p2, prof=[ -8, 14, 38, 62 ][score];
      return [["예상 월 순이익",(prof>=0?"+":"")+prof+"만 원",1],["계획 완성도",`${score} / 3`,1]];
    },
    steps:[
      {n:"대리 지표",k:"개념",h:"재기 쉬운 숫자가 진짜 목표는 아니에요",legend:EX,
       b:`<p>가게의 진짜 목표는 <b>남는 돈과 오래 가는 단골</b>이에요. 하지만 당장 재기 어려워서 클릭, 좋아요 같은 <b>대리 지표</b>를 대신 봐요.</p><p>대리 지표는 길잡이일 뿐이에요. 길잡이가 엉뚱한 곳을 가리킬 때도 있다는 걸 늘 기억해야 해요.</p>`,
       scene:()=>{
         const bd=part("ads4Board","prx",-170,0,{m:"sun",icon:"heart",text:"좋아요 ↑",sub:"대리 지표"});
         const cn=part("ads4Coins","gol",170,0,{cnt:6,m:"green",text:"순이익"});
         return {B:[bd,cn],L:[under(bd,"재기 쉬운 숫자"),above(cn,"진짜 목표",{tone:"ok"})],W:[{...link(bd,cn),tone:"cut"}]};
       }},
      {n:"좋아요 함정",k:"직접 해보기",h:"좋아요가 많아도 적자일 수 있어요",
       b:`<p>두 광고에 똑같이 20만 원을 썼어요. 반응과 실제 순이익을 비교해 보세요.</p>`,
       c:S=>{ const a=ADS[S.ad]; return ctl(picks("광고 고르기","ad",["광고 A (고양이)","광고 B (양말 설명)"],S.ad))+`<p>좋아요 <b>${num(a.like)}</b> · 구매 <b>${a.ord}건</b> · 순이익 <b>${(a.prof>=0?"+":"")+num(a.prof)}원</b>. ${a.note}</p>`; },
       r:`겉보기만 화려하고 매출과 먼 숫자를 ‘허영 지표’라고 불러요.`,
       scene:S=>{
         const a=ADS[S.ad];
         const lk=part("bar","lk",-140,0,{w:80,d:66,h:12+a.like/7.5,m:"sun",grow:1});
         const pr=part("bar","pr",140,0,{w:80,d:66,h:12+Math.abs(a.prof)/1500,m:a.prof>0?"green":"bad",grow:1});
         return {B:[lk,pr],L:[above(lk,`좋아요 ${num(a.like)}`),under(lk,"겉보기 반응"),above(pr,(a.prof>=0?"+":"")+num(a.prof)+"원",{tone:a.prof>0?"ok":"bad"}),under(pr,"진짜 순이익")],V:[[-140,0,190],[140,0,190]]};
       }},
      {n:"평균의 착시",k:"직접 해보기",h:"큰 값 하나가 평균 전체를 끌어올려요",
       b:`<p>광고 5개 중 4개는 ROAS가 1.2~1.8배로 부진해요. 마지막 5번 광고(단체 주문) 하나만 슬라이더로 올려 보세요.</p>`,
       c:S=>{
         const v=S.top/10, avg=(1.2+1.4+1.5+1.8+v)/5;
         return ctl(range("5번 광고 ROAS","top",S.top,20,120,10,v.toFixed(1)+"배","2.0배","12.0배"))+`<p>전체 평균은 <b>${avg.toFixed(2)}배</b>로 뛰지만, <b>가운데 값(중앙값)</b>은 <b>1.50배</b> 그대로예요. ${v>=7?"평균만 보면 다 잘되는 줄 착각해 손해 나는 4개 광고를 그대로 두게 돼요!":"평균과 중앙값의 차이는 통계 앱에서도 다뤄요."}</p>`;
       },
       scene:S=>{
         const vals=[1.2,1.4,1.5,1.8,S.top/10], B=chart(vals,{sp:92,w:56,d:62,unit:15,id:"av",lag:20,tone:i=>i===4?"sun":"acc"});
         const avg=vals.reduce((a,b)=>a+b,0)/5;
         return {B,L:[above(B[2],"중앙값 1.5배"),above(B[4],`5번 ${vals[4].toFixed(1)}배`,{tone:"sun"}),under(B[4],`평균 ${avg.toFixed(2)}배`,{tone:"bad"})],V:[[184,0,200]]};
       }},
      {n:"합치면 반대",k:"직접 해보기",h:"나눠 보면 A, 합치면 B가 이겨요",
       b:`<p>광고 A와 B를 1,000클릭씩 돌렸어요. 합쳐 볼 때와 <b>기기별로 나눠 볼 때</b> 승자를 비교해요.</p>`,
       c:S=>ctl(picks("보는 방법","sim",["전체 합쳐 보기","기기별 나눠 보기"],S.sim))+`<p>${S.sim?"휴대폰(3% vs 2%)도 컴퓨터(7% vs 6%)도 <b>모두 A 승리!</b> B는 컴퓨터 비중이 컸을 뿐이에요.":"합계는 B가 5.2%로 A(3.8%)를 이겨 보여요. 기기별로 나눠 확인해 보세요!"}</p>`,
       r:`합치면 순위가 뒤집히는 현상을 심슨의 역설이라고 해요. 중요한 조건은 나눠 봐야 해요.`,
       scene:S=>{
         if(!S.sim){
           const a=part("bar","sa",-130,0,{w:84,d:68,h:38*3.2,m:"acc",grow:1}), b=part("bar","sb",130,0,{w:84,d:68,h:52*3.2,m:"sun",grow:1});
           return {B:[a,b],L:[above(a,"광고 A · 3.8%"),above(b,"광고 B · 5.2%",{tone:"sun"}),under(a,"전체 합계"),under(b,"B가 이긴 착시")],V:[[130,0,195]]};
         }
         const bs=[["휴대폰 A",30,"acc",-225],["휴대폰 B",20,"navy",-95],["컴퓨터 A",70,"sun",95],["컴퓨터 B",60,"navy",225]].map(([t,v,m,x],i)=>part("bar","sp"+i,x,0,{w:62,d:58,h:v*2.4,m,grow:1}));
         return {B:bs,L:[above(bs[0],"A 3.0%"),under(bs[1],"B 2.0%"),above(bs[2],"A 7.0%",{tone:"sun"}),under(bs[3],"B 6.0%")],V:[[95,0,195]]};
       }},
      {n:"숫자 맞추기",k:"직접 해보기",h:"숫자 자체가 목표가 되면 망가져요",legend:EX,
       b:`<p>하나의 숫자만 높이라고 시키면, 진짜 장사 대신 <b>그 숫자만 키우는 꼼수</b>가 생겨요. 목표를 골라 결과를 보세요.</p>`,
       c:S=>{ const g=GOOD[S.gd]; return ctl(picks("팀 목표 정하기","gd",GOOD.map(x=>x.t),S.gd))+`<p>${g.msg}</p>`; },
       r:`‘어떤 숫자가 목표가 되는 순간, 그 숫자는 더 이상 좋은 기준이 아니다’라는 말을 굿하트의 법칙이라고 해요.`,
       scene:S=>{
         const g=GOOD[S.gd];
         const mn=part("monitor","mn",-150,0,{data:g.ok?[.3,.45,.6,.75,.85]:[.3,.5,.85,.95,.98],st:g.ok?"ok":"busy",text:g.ok?"균형":"지표 ↑",fs:16});
         const cn=part("ads4Coins","cn",150,0,{cnt:g.ok?7:2,m:g.ok?"green":"bad",text:g.ok?"성장":"위축"});
         return {B:[mn,cn],L:[under(mn,"보고서 숫자"),above(cn,g.ok?"진짜 이익 증가":"진짜 장사는 악화",{tone:g.ok?"ok":"bad"})],W:[{...link(mn,cn),tone:g.ok?"road":"cut",flow:g.ok?go2(1.6,"green",2):null}]};
       }},
      {n:"단기와 장기",k:"직접 해보기",h:"잦은 할인은 내일의 손님을 줄여요",
       b:`<p>큰 할인을 걸면 당장 이번 달 매출은 쑥 올라요. 하지만 6개월 동안의 <b>순이익 흐름</b>을 비교해 보세요.</p>`,
       c:S=>{
         const d=DISC[S.dc], sum=d.m.reduce((a,b)=>a+b,0);
         return ctl(picks("할인 빈도","dc",DISC.map(x=>x.t),S.dc))+`<p>첫 달 ${d.m[0]}만 원 → 6개월 합계 <b>${sum}만 원</b>. ${d.note}</p>`;
       },
       scene:S=>{
         const d=DISC[S.dc], B=chart(d.m,{sp:82,w:52,d:60,unit:3.4,id:"dc",lag:25,tone:i=>S.dc===0?"green":i===0?"sun":"bad"});
         return {B,L:[above(B[0],`1달 ${d.m[0]}만`,{tone:"sun"}),above(B[5],`6달 ${d.m[5]}만`,{tone:S.dc===0?"ok":"bad"}),under(B[2],`합계 ${d.m.reduce((a,b)=>a+b,0)}만 원`)],V:[[0,0,190]]};
       }},
      {n:"점검표",k:"직접 해보기",h:"보고서를 받으면 네 가지를 짚어요",legend:EX,
       b:`<p>숫자에 속지 않으려면 보고서를 볼 때마다 같은 질문 네 가지를 습관처럼 짚어 봐요. 하나씩 눌러 확인해 보세요.</p>`,
       c:S=>{
         const n=S.c0+S.c1+S.c2+S.c3;
         return ctl(`<div class="lb">점검 항목 짚기</div><div class="picks"><button type="button" data-act="ck0" aria-pressed="${!!S.c0}">${CHKS[0]}</button><button type="button" data-act="ck1" aria-pressed="${!!S.c1}">${CHKS[1]}</button><button type="button" data-act="ck2" aria-pressed="${!!S.c2}">${CHKS[2]}</button><button type="button" data-act="ck3" aria-pressed="${!!S.c3}">${CHKS[3]}</button></div>`)+`<p>${n===4?"<b>네 가지 점검 끝!</b> 이제 보고서의 겉숫자와 진짜 효과를 가려낼 수 있어요.":`지금 ${n}개 확인했어요. 나머지 항목도 눌러 보고서를 선명하게 만들어 보세요.`}</p>`;
       },
       scene:S=>{
         const n=S.c0+S.c1+S.c2+S.c3, ok=n===4;
         const dc=part("doc","rp",-180,0,{w:64,d:24,h:84,m:ok?"green":"sun"});
         const mn=part("monitor","mn",160,0,{data:[.2+n*.1,.3+n*.1,.4+n*.12,.5+n*.12],st:ok?"ok":"busy",text:`${n}/4 확인`,fs:17});
         return {B:[dc,mn],L:[under(dc,"광고 보고서"),above(mn,ok?"믿을 만한 판단!":`점검 ${n} / 4`,{tone:ok?"ok":"sun"})],W:[{...link(dc,mn),flow:go2(1.6,ok?"green":"sun",Math.max(1,n))}]};
       }},
      {n:"마무리 계획",k:"직접 해보기",h:"달빛 양말 가게의 한 달 계획 짜기",
       b:`<p>달빛 양말 가게의 한 달 광고 계획을 골라 보세요.</p>`,
       c:S=>{
         const sc=S.p0+S.p1+S.p2, prof=[-8,14,38,62][sc];
         return ctl(picks("1. 목표","p0",["클릭만 늘리기","순이익·신규 고객"],S.p0)+picks("2. 예산","p1",["한 곳에 몰기","분산 + 15% 실험"],S.p1)+picks("3. 검증","p2",["겉 ROAS만","손익·증분·가짜 점검"],S.p2))+`<p>예상 월 순이익 <b>${(prof>=0?"+":"")+prof}만 원</b>. ${sc===3?"<b>완벽한 계획이에요!</b> 키우면서도 숫자의 함정을 피하는 운영이에요.":"아쉬운 항목을 바꿔 순이익 변화를 확인해 보세요."}</p>`;
       },
       scene:S=>{
         const sc=S.p0+S.p1+S.p2, prof=[-8,14,38,62][sc];
         const bd=part("ads4Board","pl",-220,0,{m:S.p0?"acc":"bad",text:S.p0?"순이익 목표":"클릭만"});
         const cn=part("ads4Coins","bg",0,0,{cnt:Math.max(2,sc*2+1),m:S.p1?"sun":"off",text:S.p1?"분산+실험":"몰빵"});
         const sf=part("safe","ch",220,0,{icon:S.p2?"shield":"x",m:S.p2?"green":"bad"});
         return {B:[bd,cn,sf],L:[under(bd,"목표"),above(cn,(prof>=0?"+":"")+prof+"만 원",{tone:sc===3?"ok":prof<0?"bad":"sun"}),under(sf,S.p2?"정직한 검증":"점검 빠짐")],W:[link(bd,cn),link(cn,sf)]};
       }}
    ]
  };
})();
