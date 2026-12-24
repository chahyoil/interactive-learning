/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const notice="원리를 배우는 예시예요. 투자나 금융 조언이 아니에요.";
const won=v=>Math.round(v).toLocaleString("ko-KR")+"원";
const slide=(S,key,label,min,max,unit,inc=1)=>range(label,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
const fresh=defaults=>({
  init:()=>({step:0,...defaults(0)}),
  enter:S=>Object.assign(S,defaults(S.step))
});

// 한 줄에 놓인 동전 받침. 같은 장면의 금액은 모두 같은 높이 단위를 써요.
function trays(items,scale){
  const B=[],L=[];
  items.forEach(([id,face,value,tone,label],i)=>{
    const x=(i-(items.length-1)/2)*124;
    B.push({id,x:x-56,y:-x-46,z:0,w:112,d:92,h:38,face,fs:18,tone:"dark"});
    const h=value*scale, n=Math.ceil(h/17);
    for(let j=0;j<n;j++) B.push({...CYL,id:id+j,x:x-40,y:-x-40,z:38+j*h/n,w:80,d:80,h:h/n,tone:tone+" thin",grow:1,delay:j*35});
    if(label) L.push({id:"tag"+id,x,y:-x,z:38+h,dy:-62,text:label});
  });
  return {B,L,V:[[-190,190,0],[190,-190,0],[0,0,265]]};
}

/* 1. 같은 원금에서 출발하기 */
const L1=(()=>{
  const calc=({years:t,rate:r,inflation:p})=>{
    const simple=100000*(1+t*r/100), total=100000*(1+r/100)**t;
    return {simple,total,real:total/(1+p/100)**t,estimate:72/r,exact:Math.log(2)/Math.log1p(r/100)};
  };
  function scene(S){
    const {simple,total,real,estimate,exact}=calc(S);
    if(S.step===4) return trays([["rule","72 ÷ 이율",estimate,"sun",estimate.toFixed(1)+"년"],["log","복리 계산",exact,"acc",exact.toFixed(1)+"년"]],5);
    const items=[["seed","원금",100000,"",won(100000)]];
    if(S.step<5) items.push(["simple","단리",simple,"sun",won(simple)]);
    if(S.step>=2) items.push(["sum","복리",total,"acc",won(total)]);
    if(S.step===5) items.push(["buy","오늘 가치",real,"sun",won(real)]);
    return trays(items,174/Math.max(180000,total));
  }
  return {id:"interest",title:"이자가 이자를 낳으면",sub:"10만 원을 한 번 넣고 해마다 이자를 붙여 봐요.",legend:notice,
    ...fresh(i=>({years:[1,3,2,8,1,10][i],rate:[10,10,10,6,8,4][i],inflation:3})),acts:{},
    goals:[["단리와 복리의 차이",2],["기간과 이율의 효과",3],["두 배가 되는 시간",4],["물가와 구매력",5]],
    hud:S=>{
      const a=calc(S);
      if(S.step===4) return [["연 이율",S.rate+"%"],["두 배 이상",Math.ceil(a.exact)+"년째",1]];
      return [["기간",S.years+"년"],["연 이율",S.rate+"%"],S.step===5?["오늘 가치",won(a.real),1]:S.step>=2?["복리 − 단리",won(a.total-a.simple),1]:["누적 이자",won(a.simple-100000),1]];
    },
    steps:[
      {n:"첫해",k:"개념",h:"처음 넣은 돈이 원금이에요",b:"<p>10만 원에 연 10% 이자를 붙여요. 한 해 이자는 10만 원 × 0.1, 곧 <b>1만 원</b>이에요.</p><p>세금과 수수료는 빼지 않고 계산해요.</p>",scene},
      {n:"단리",k:"직접 해보기",h:"단리는 매년 같은 돈을 더해요",b:"<p>이자를 따로 모아 두면 처음 넣은 10만 원에만 이자가 붙어요. 한 해씩 늘려 보세요.</p>",
       c:S=>ctl(slide(S,"years","기간",0,12,"년"))+`<p>이자는 1만 원 × ${S.years}년이에요.</p>`,scene},
      {n:"복리",k:"원리",h:"둘째 해에는 차이가 나요",b:"<p>첫해 이자를 원금에 보태면 둘째 해엔 11만 원에 10%가 붙어요. 이번 이자는 <b>11,000원</b>이에요.</p><p>이자에도 이자가 붙는 걸 복리라고 해요.</p>",scene},
      {n:"기간과 이율",k:"직접 해보기",h:"두 더미의 차이를 재 봐요",b:"<p>복리는 해마다 그때까지 모은 돈에 이율을 곱해 이자를 구해요. 기간을 두 배로 늘려 볼까요?</p>",
       c:S=>ctl(slide(S,"years","기간",0,20,"년")+slide(S,"rate","연 이율",2,10,"%")),scene},
      {n:"72의 법칙",k:"직접 해보기",h:"두 배가 되려면 몇 년일까요?",b:"<p>72를 연 이율의 퍼센트 숫자로 나눠요. 연 8%라면 72 ÷ 8로 약 9년 만에 두 배가 돼요.</p><p>오른쪽은 복리 식으로 구한 시간이에요. 연말에만 이자가 붙으면 소수점 아래를 올려요.</p>",
       c:S=>ctl(slide(S,"rate","연 이율",2,14,"%")),scene},
      {n:"물가",k:"직접 해보기",h:"그 돈으로 얼마나 살 수 있을까요?",b:"<p>연 4% 복리로 10년을 모아요. 그동안 물건값이 오른 배수로 잔액을 나누면 오늘 돈으로 얼마인지 알 수 있어요.</p>",
       c:S=>ctl(slide(S,"inflation","매년 물가 상승률",0,8,"%"))+`<p>물건값은 약 ${((1+S.inflation/100)**10).toFixed(2)}배가 돼요.</p>`,scene}
    ]};
})();

/* 2. 매달 말 상환, 표시할 때만 원 단위 반올림 */
const L2=(()=>{
  function schedule(n,equal,extra=0){
    let balance=1200000,total=0;
    const payment=balance*.01/(1-1.01**(-n)), rows=[];
    for(let m=1;m<=n&&balance>0;m++){
      const interest=balance*.01;
      const principal=m===n?balance:Math.min(balance,equal?1200000/n:payment-interest);
      const advance=m===3?Math.min(balance-principal,extra):0;
      balance-=principal+advance;
      total+=interest;
      rows.push({principal,interest,balance,pay:principal+interest});
    }
    return {rows,total};
  }
  const plan=S=>schedule(S.term,S.equal,S.extra*10000);
  function scene(S){
    const {rows,total}=plan(S);
    if(S.step>=3) return trays([["base","기준 이자",schedule(12,0).total,"",won(schedule(12,0).total)],["cost","총이자",total,"sun",won(total)]],.00072);
    const B=[];
    rows.forEach(({principal,interest},i)=>{
      const x=(i-5.5)*24,h=principal/600,active=i===S.month-1;
      B.push({id:"p"+i,x:x-10,y:-x-10,z:0,w:20,d:20,h,tone:active?"acc":"",hit:S.step?["month",i+1]:null,grow:1},
        {id:"i"+i,x:x-10,y:-x-10,z:h,w:20,d:20,h:interest/600,tone:"sun",hit:S.step?["month",i+1]:null});
    });
    const x=(S.month-6.5)*24;
    return {B,L:[{id:"month",x,y:-x,z:190,dy:-40,text:S.month+"회차"}],V:[[-180,180,0],[180,-180,0]]};
  }
  const detail=S=>{
    const a=plan(S).rows[S.month-1];
    return ctl(slide(S,"month","납부 회차",1,12,"회"))+`<p>원금 ${won(a.principal)} + 이자 ${won(a.interest)}<br>남은 빚은 <b>${won(a.balance)}</b>이에요.</p>`;
  };
  return {id:"loan",title:"대출 갚기",sub:"120만 원을 월 이율 1%로 빌렸어요. 노란 부분이 이자예요.",legend:notice,
    ...fresh(i=>({month:i===2?6:1,term:i===3?24:12,equal:i===2,extra:i===4?30:0})),acts:{},
    changed(S,key){ if(key==='month') S.month=Math.round(S.month); },
    goals:[["잔액으로 이자 구하기",0],["두 가지 상환 방식",2],["기간과 총이자",3],["미리 갚은 효과",4]],
    hud:S=>{
      const {rows,total}=plan(S);
      return [[S.step<3?"이번 납부":"첫 납부",won(rows[S.step<3?S.month-1:0].pay),1],["총이자",won(total)],["완납",rows.length+"개월"]];
    },
    steps:[
      {n:"첫 납부",k:"개념",h:"낸 돈이 다 빚에서 빠질까요?",b:"<p>막대 하나가 한 달치 납부액이에요. 첫 달 이자는 120만 원 × 1%로 <b>12,000원</b>이에요.</p><p>납부액에서 이자를 뺀 만큼만 빌린 돈이 줄어요. 다음 달엔 남은 빚에 이자가 붙어요.</p>",scene},
      {n:"원리금 균등",k:"직접 해보기",h:"매달 내는 합계가 같아요",b:"<p>원금과 이자를 합쳐 원리금이라고 해요. 12번 똑같이 내면 이자가 줄어드는 자리를 원금이 채워요. 표시는 원 단위로 반올림해요.</p>",c:detail,scene},
      {n:"원금 균등",k:"직접 해보기",h:"원금만 똑같이 나누면요?",b:"<p>120만 원을 12로 나눠 매달 원금 10만 원씩 갚아요. 이자가 매달 1,000원씩 줄어 납부액도 작아져요.</p>",c:detail,scene},
      {n:"기간",k:"직접 해보기",h:"매달 덜 내면 총이자는요?",b:"<p>원리금 균등으로 돌아가요. 12개월과 비교해 보세요. 오래 빌리면 매달 덜 내도 이자를 더 오래 내요.</p>",
       c:S=>ctl(slide(S,"term","갚는 기간",12,36,"개월",6)),scene},
      {n:"미리 갚기",k:"직접 해보기",h:"세 번째 납부 뒤에 더 갚아요",b:"<p>12개월 원리금 균등에서 원금을 더 갚아 봐요. 월 납부액은 유지하고 마지막에 남은 만큼만 내요. 수수료는 없다고 해요.</p>",
       c:S=>ctl(slide(S,"extra","추가 원금",0,80,"만 원",10))+`<p>총이자가 <b>${won(schedule(12,0).total-plan(S).total)}</b> 줄어요.</p>`,scene}
    ]};
})();

/* 3. 주문은 대기 중인 상대 가격부터 맞춰요. */
const L3=(()=>{
  const book=()=>({qty:[4,2,2,4],last:100,fills:[],rest:0});
  const prices=[98,99,101,102];
  function trade(S,buy){
    let left=S.size;
    S.fills=[];
    for(const i of buy?[2,3]:[1,0]){
      const n=Math.min(left,S.qty[i]);
      if(!n) continue;
      S.qty[i]-=n;
      S.last=prices[i];
      S.fills.push(S.last+"원 × "+n+"주");
      left-=n;
    }
    S.rest=left;
  }
  const orders=()=>`<div style="display:flex;gap:6px;align-items:baseline;white-space:nowrap;font-size:13px">${act("buy","사기")}${act("sell","팔기",1)}${act("reset","초기화",1)}</div>`;
  function board(S){
    const B=[],L=[];
    prices.forEach((p,i)=>{
      const x=(i-1.5)*88;
      B.push({id:"desk"+i,x:x-44,y:-x-34,z:0,w:88,d:68,h:40,face:p+"원",fs:18,tone:S.last===p?"dark":""});
      for(let j=0;j<S.qty[i];j++) B.push({id:"slip"+i+j,x:x-38,y:-x-26,z:40+j*15,w:76,d:52,h:15,
        top:j===S.qty[i]-1?(i<2?"매수":"매도"):"",ts:19,tone:i<2?"acc":"sun"});
      L.push({id:"q"+i,x,y:-x,z:40+15*S.qty[i],dy:-60,text:S.qty[i]+"주"});
    });
    return {B,L,V:[[0,0,210]]};
  }
  const mix=S=>100+(-20*S.share+(S.down?-10:10)*(100-S.share))/100;
  const walk=()=>Array.from({length:40},()=>Math.random()<.5?-1:1);
  const path=(moves,n)=>moves.slice(0,n).reduce((a,v)=>{a.push(a.at(-1)+v);return a;},[100]);
  const paths=S=>S.moves.map(m=>path(m,S.days));
  function chart(S){
    const lines=paths(S),unit=110/Math.max(8,...lines.flat().map(v=>Math.abs(v-100)));
    const W=[{p:[[-144,144,104],[144,-144,104]],tone:"mute"},
      {p:[[-144,144,224],[-144,144,-16],[144,-144,-16]],tone:"solid",arrow:1}];
    const L=[{id:"origin",x:-184,y:184,z:104,dy:0,text:"100원"},
      {id:"start",x:-144,y:144,z:-16,dy:34,text:"시작"},
      {id:"days",x:144,y:-144,z:-16,dy:34,text:S.days+"일째"}];
    for(let i=1;i<S.days;i++) {
      const x=-144+288*i/S.days;
      W.push({p:[[x,-x,-16],[x,-x,-9]],tone:"mute"});
    }
    lines.forEach((line,j)=>{
      const point=i=>{const x=-144+288*i/S.days;return [x,-x,104+(line[i]-100)*unit];};
      const tone=["acc","sun","bad","solid"][j];
      W.push({p:line.map((_,i)=>point(i)),tone});
      const [x,y,z]=point(line.length-1);
      if(lines.length===1) L.push({id:"end",x:x+62,y:y-62,z,dy:0,text:won(line.at(-1))});
    });
    return {B:[],W,L};
  }
  const demo=[1,-1,-1,1,1,1,-1,1,-1,1];
  return {id:"market",title:"주식 시장",sub:"한 주의 가격이 바뀌는 순간부터 여러 날의 움직임까지 살펴봐요.",legend:notice,
    ...fresh(i=>({...book(),size:i===1?1:3,share:50,down:0,days:i===4?10:40,
      moves:Array.from({length:i===4?1:4},(_,j)=>Array.from({length:40},(_,k)=>demo[k%10]*(j%2?-1:1)*(j>=2&&k%3===0?-1:1)))})),
    acts:{buy:S=>trade(S,true),sell:S=>trade(S,false),reset:S=>Object.assign(S,book()),
      toss:S=>{S.moves=S.moves.map(walk);}},
    goals:[["호가와 거래 가격",1],["여러 가격에 걸친 주문",2],["나눠 담기의 한계",3],["기간과 가격의 흔들림",5]],
    hud:S=>{
      if(S.step<3) return [["최근 거래",S.last+"원",1],["살 가격",S.qty[1]?"99원":S.qty[0]?"98원":"없음"],["팔 가격",S.qty[2]?"101원":S.qty[3]?"102원":"없음"]];
      if(S.step===3) return [["처음","100원"],["합계",mix(S)+"원",1],["변화",mix(S)-100+"%"]];
      const ends=paths(S).map(a=>a.at(-1));
      return [["보유",S.days+"일"],["마지막 값",S.step===4?ends[0]+"원":Math.min(...ends)+"~"+Math.max(...ends)+"원",1]];
    },
    steps:[
      {n:"호가창",k:"개념",h:"사고 싶은 값과 팔고 싶은 값",b:"<p>주식을 사고팔겠다고 부른 값이 <b>호가</b>예요. 왼쪽은 살 주문, 오른쪽 노란 표는 팔 주문이에요. 표 한 장은 한 주예요.</p><p>99원에 사려는데 가장 싼 판매자가 101원을 불러요. 아직 거래가 안 돼요.</p>",scene:board},
      {n:"한 주",k:"직접 해보기",h:"마지막 거래가 주가를 바꿔요",b:"<p>바로 사면 가장 싸게 파는 사람과, 바로 팔면 가장 비싸게 사는 사람과 거래해요. 주문이 맞으면 표가 사라져요.</p>",
       c:S=>ctl(orders())+`<p>${S.rest?"상대 주문이 없어 거래가 없어요.":S.fills.join("")||"직전 거래는 100원이었어요."}</p>`,
       scene:board},
      {n:"여러 주",k:"직접 해보기",h:"가장 싼 두 주가 다 팔리면요?",b:"<p>세 주를 사 보세요. 싼 주문부터 쓰고 다음 가격으로 넘어가요. 상대가 없는 수량은 취소해요.</p>",
       c:S=>ctl(slide(S,"size","주문 수량",1,9,"주")+orders())+`<p>${S.fills.join(" + ")}${S.rest?" 취소 "+S.rest+"주":""}</p>`,scene:board},
      {n:"나눠 담기",k:"직접 해보기",h:"두 회사가 함께 내릴 수도 있어요",b:"<p>100원을 나눠 담아요. 가 회사는 20% 내려요. 나 회사가 오르면 손실을 일부 메우지만 함께 내리면 어떨까요?</p>",
       c:S=>ctl(slide(S,"share","가 회사 몫",0,100,"%",10)+picks("나 회사 변화","down",["+10%","−10%"],S.down)),
       scene:S=>trays([["a","가",.8*S.share,"acc",won(.8*S.share)],["b","나",mix(S)-.8*S.share,"sun",won(mix(S)-.8*S.share)],["all","합계",mix(S),"dark",won(mix(S))]],1.5)},
      {n:"무작위 걷기",k:"직접 해보기",h:"동전으로 주가를 그려 봐요",b:"<p>100원에서 시작해 매일 앞면이면 1원 오르고 뒷면이면 1원 내려요. 매번 반반인 <b>무작위 걷기</b>예요. 실제 주가를 예측하는 식은 아니에요.</p>",
       c:S=>ctl(act("toss","열 번 새로 던지기"))+`<p>시작부터 차례로 읽어 보세요.<br>${S.moves[0].slice(0,10).map(v=>v>0?"↑":"↓").join(" ")}</p>`,scene:chart},
      {n:"오래 보유",k:"직접 해보기",h:"기다리면 꼭 회복할까요?",b:"<p>100원에서 출발한 네 갈래예요. 기간을 늘리면 끝값이 더 벌어질 수도 있어요. 오래 들고 있어도 손실이 날 수 있어요.</p>",
       c:S=>ctl(slide(S,"days","보유 기간",4,40,"일")+act("toss","네 갈래 다시 뽑기"))+`<p>끝값은 ${paths(S).map(a=>a.at(-1)+"원").join(", ")}이에요.</p>`,scene:chart}
    ]};
})();

/* 4. 하루 동안 주스를 파는 가게 */
const L4=(()=>{
  function ledger(S){
    const demand=S.step===3?18-(S.price-2000)/125:S.customers;
    const sold=Math.min(demand,S.stock), sales=sold*S.price;
    const variable=sold*1000, cost=variable+12000, profit=sales-cost;
    return {sold,sales,variable,cost,profit,left:S.stock-sold,cash:50000+sales-12000-S.stock*1000};
  }
  function shop(S){
    const a=ledger(S), inventory=S.step>=4;
    const B=[],L=[];
    // 왼쪽 진열대에는 팔린 잔 또는 남은 잔을 한 줄에 다섯 개씩 놓아요.
    const count=inventory?a.left:a.sold;
    B.push({id:"counter",x:-220,y:68,z:0,w:170,d:134,h:42,face:inventory?"남은 재고":"판매",tone:"dark"});
    for(let i=0;i<count;i++){
      const x=-214+i%5*33,y=74+Math.floor(i/5)*32;
      if(inventory){
        // 한 잔 분량씩 밀봉한 재료 팩
        B.push({id:"pack"+i,x,y,z:42,w:25,d:22,h:24,tone:"sun thin"},
          prism("fold"+i,[[x,66],[x+25,66],[x+15,75],[x+10,75]],{y,t:22,tone:"thin"}),
          {id:"seal"+i,x:x+10,y,z:75,w:5,d:22,h:5,tone:"acc thin"});
        continue;
      }
      B.push({...CYL,id:"cup"+i,x,y,z:42,w:26,d:26,h:30,tone:"sun thin"},
        {...CYL,id:"lid"+i,x:x-1,y:y-1,z:72,w:28,d:28,h:5,tone:"thin"},
        {...CYL,id:"straw"+i,x:x+11,y:y+11,z:77,w:4,d:4,h:13,tone:"acc thin"});
    }
    L.push({id:"cups",x:-135,y:135,z:90,dy:-92,text:count+(inventory?"잔분":"잔")});
    const stacks=inventory?[["sales","현금",a.cash,"acc"],["cost","재고값",a.left*1000,"sun"]]:
      [["sales","매출",a.sales,"acc"],["cost","비용",a.cost,"sun"]];
    stacks.forEach(([id,face,v,tone],i)=>{
      const x=22+i*116;
      B.push({id,x:x-50,y:-x-42,z:0,w:100,d:84,h:42,face,tone:"dark"});
      if(!inventory&&i===1){
        B.push({...CYL,id:"fixed",x:x-35,y:-x-35,z:42,w:70,d:70,h:30,tone:"bad"});
        if(a.variable) B.push({...CYL,id:"variable",x:x-35,y:-x-35,z:72,w:70,d:70,h:a.variable/400,tone:"sun"});
      }else if(v) B.push({...CYL,id:id+"pile",x:x-35,y:-x-35,z:42,w:70,d:70,h:v/400,tone,grow:1});
      L.push({id:id+"tag",x,y:-x,z:42+v/400,dy:-60,text:won(v)});
    });
    return {B,L,V:[[0,0,285]]};
  }
  const guests=S=>ctl(slide(S,"customers","손님 수",0,16,"명"));
  return {id:"shop",title:"가게 하나 운영하기",sub:"한 사람에게 주스 한 잔씩 팔아요. 한 잔의 재료값은 1,000원이에요.",legend:notice,
    ...fresh(i=>({customers:[8,0,5,10,10,9][i],price:3000,stock:i>=4?16:20})),acts:{},
    goals:[["매출과 비용 구분하기",1],["손익분기점 찾기",2],["가격과 손님 수",3],["이익과 현금의 차이",5]],
    hud:S=>{
      const a=ledger(S);
      return [["판매",a.sold+"잔"],["이익",won(a.profit),1],S.step>=4?["현금 변화",won(a.cash-50000),1]:["잔당 가격",won(S.price)]];
    },
    steps:[
      {n:"매출",k:"개념",h:"오늘 얼마어치 팔았나요?",b:"<p>한 잔에 3,000원씩 여덟 잔을 팔았어요. 손님이 낸 돈을 모두 합친 <b>매출</b>은 24,000원이에요.</p><p>오른쪽 비용 더미를 빼고 남은 4,000원이 이익이에요.</p>",scene:shop},
      {n:"비용",k:"직접 해보기",h:"손님이 없어도 드는 돈이 있어요",b:"<p>빨간 자리세 12,000원은 매일 같은 <b>고정비</b>예요. 노란 재료값은 판매량에 따라 달라지는 <b>변동비</b>예요.</p>",
       c:S=>guests(S)+`<p>비용은 12,000원 + ${won(ledger(S).variable)}이에요.</p>`,scene:shop},
      {n:"손익분기점",k:"직접 해보기",h:"몇 잔 팔면 본전일까요?",b:"<p>한 잔 팔 때마다 재료값을 빼고 2,000원씩 남아요. 자리세 12,000원을 다 채워 이익이 0원이 되는 곳이 <b>손익분기점</b>이에요.</p>",
       c:S=>guests(S)+`<p>${S.customers===6?"여섯 잔으로 딱 본전이에요.":S.customers<6?"본전까지 "+(6-S.customers)+"잔 남았어요.":"본전보다 "+(S.customers-6)+"잔 더 팔았어요."}</p>`,scene:shop},
      {n:"가격",k:"직접 해보기",h:"값을 올리면 더 남을까요?",b:"<p>2,000원일 때 손님이 18명이고, 250원 올릴 때마다 두 명씩 줄어든다고 해 봐요. 한 잔에서 남는 돈과 판매량이 함께 바뀌어요.</p>",
       c:S=>ctl(slide(S,"price","한 잔 가격",2000,4000,"원",250))+`<p>잔당 ${won(S.price-1000)} × ${ledger(S).sold}잔에서 자리세를 빼요.</p>`,scene:shop},
      {n:"재고",k:"직접 해보기",h:"사 둔 재료가 남았어요",b:"<p>다시 3,000원에 팔아요. 손님은 열 명이에요. 아침에 현금 5만 원으로 재료를 사요. 남은 재료는 내일도 쓸 수 있는 <b>재고</b>예요.</p>",
       c:S=>ctl(slide(S,"stock","준비한 양",6,26,"잔"))+`<p>재료비로 ${won(S.stock*1000)}을 먼저 내요.</p>`,scene:shop},
      {n:"현금 흐름",k:"직접 해보기",h:"흑자여도 현금이 줄까요?",b:"<p>16잔을 준비했어요. 이익을 구할 땐 팔린 만큼의 재료값만 빼지만 현금은 이미 16잔 값이 나갔어요.</p>",
       c:S=>guests(S)+`<p>5만 원에서 자리세와 재료값 28,000원을 빼고 매출 ${won(ledger(S).sales)}을 더해요.</p>`,scene:shop}
    ]};
})();

/* 5. 각 사람에게 같은 확률로 한 번씩 사고 기회가 있어요. */
const L5=(()=>{
  const sizes=[10,100,1000,10000];
  const premium=S=>S.chance*1000+S.fee;
  const paid=S=>Math.max(0,S.loss-S.deduct)*10000;
  function pool(S){
    const B=[],L=[],unit=6;
    // 윗면이 얇고 수평인 막대라서 기준선과 사고율을 바로 비교할 수 있어요.
    rates(S).forEach((rate,i)=>{
      const x=(i-4.5)*28;
      const bar=(id,w,z,h,tone)=>prism(id+i,[[x-w,-x+w],[x+w,-x-w],[x+w+4,-x-w+4],[x-w+4,-x+w+4]],
        {axis:"z",z,t:h,tone,grow:1});
      B.push(bar("well",12,0,8,"dark"));
      if(rate) B.push(bar("fill",10,8,rate*unit,"acc"));
    });
    const z=8+10*unit-4;
    L.push({id:"target",x:185,y:-185,z,dy:0,text:"10%"});
    return {B,L,W:[{p:[[-148,148,z],[149,-149,z]],tone:"sun",over:1}],V:[[-170,170,0],[0,0,215]]};
  }
  function drawGroups(S){
    S.results=Array.from({length:10},()=>{
      let hits=0;
      for(let j=0;j<sizes[S.group];j++) if(Math.random()<.1) hits++;
      return hits;
    });
  }
  const rates=S=>S.results.map(n=>100*n/sizes[S.group]);
  const split=S=>trays([["loss","손해",S.loss*10000,"bad",won(S.loss*10000)],["own","내 몫",S.loss*10000-paid(S),"sun",won(S.loss*10000-paid(S))],["fund","보험금",paid(S),"acc",won(paid(S))]],.00165);
  return {id:"insurance",title:"보험의 원리",sub:"수리비가 한꺼번에 나갈 위험을 여러 사람이 나눠 봐요.",legend:notice,
    ...fresh(i=>({group:i===2?2:0,results:i===2?[96,108,92,107,105,89,111,94,98,100]:[0,2,1,1,3,0,1,0,2,1],chance:10,fee:i===4?2000:0,loss:10,deduct:3})),
    acts:{sample:drawGroups},
    changed(S,key){ if(key==="group") this.acts.sample(S); },
    goals:[["함께 부담하는 이유",0],["큰 수의 법칙 실험",2],["보험료의 구성",4],["자기부담금 계산",5]],
    hud:S=>{
      if(S.step===0) return [["참여","10명"],["한 사람당","10,000원",1]];
      if(S.step<3){
        const a=rates(S);
        return [["모임당",sizes[S.group]+"명"],["최저",+Math.min(...a).toFixed(2)+"%"],["최고",+Math.max(...a).toFixed(2)+"%",1]];
      }
      if(S.step===5) return [["내 부담",won(S.loss*10000-paid(S))],["보험금",won(paid(S)),1]];
      return [["평균 손해",won(S.chance*1000)],["보험료",won(premium(S)),1]];
    },
    steps:[
      {n:"나누기",k:"개념",h:"한 명의 수리비를 열 명이 모아요",b:"<p>열 명이 만 원씩 모으면 한 명의 수리비 10만 원을 낼 수 있어요. 두 명이 고장 나면 모은 돈이 부족해요.</p><p>사고가 몇 번 날지 모른다는 게 문제예요.</p>",
       scene:()=>trays([["own","한 사람",10000,"sun","1만 원"],["fund","모은 돈",100000,"acc","10만 원"],["loss","수리비",100000,"bad","10만 원"]],.00165)},
      {n:"작은 모임",k:"직접 해보기",h:"열 명 중 꼭 한 명일까요?",b:"<p>각자 사고 확률은 10%이고 서로 영향을 주지 않아요. 기둥 하나가 열 명짜리 모임 하나예요. 높이는 사고가 난 사람의 비율이에요.</p>",
       c:S=>ctl(act("sample","열 모임 새로 뽑기"))+`<p>노란 선은 10%예요. 두 명 이상 사고가 난 모임은 ${S.results.filter(n=>n>=2).length}곳이에요.</p>`,scene:pool},
      {n:"큰 수의 법칙",k:"직접 해보기",h:"사람 수를 백 배로 늘려 봐요",b:"<p>모임이 커질수록 사고율이 10% 근처에 모일 가능성이 커져요. <b>큰 수의 법칙</b>이에요. 매번 더 가까워지진 않아요.</p>",
       c:S=>ctl(picks("모임마다 몇 명일까요?","group",["10","100","1000","10000"],S.group)+act("sample","다시 뽑기")),scene:pool},
      {n:"평균 손해",k:"직접 해보기",h:"한 사람 몫을 어떻게 정할까요?",b:"<p>사고 한 번에 10만 원을 전부 지급해요. 수리비에 사고 확률을 곱하면 한 사람당 평균 지급액이에요. 우선 이만큼만 걷어 봐요.</p>",
       c:S=>ctl(slide(S,"chance","사고 확률",2,18,"%"))+`<p>10만 원 × ${S.chance}% = ${won(premium(S))}</p>`,
       scene:S=>trays([["loss","수리비",100000,"bad","10만 원"],["fund","평균 지급",premium(S),"acc",won(premium(S))]],.0017)},
      {n:"보험료",k:"직접 해보기",h:"운영비도 함께 걷는다면요?",b:"<p>사고 확률을 10%로 두고 평균 지급액에 운영비만 더해 보험료를 만들어 봐요. 실제 보험료에는 다른 비용도 들어갈 수 있어요.</p>",
       c:S=>ctl(slide(S,"fee","한 사람당 운영비",0,4000,"원",500)),
       scene:S=>trays([["fund","평균 지급",10000,"acc","1만 원"],["fee","운영비",S.fee,"sun",won(S.fee)],["price","보험료",premium(S),"dark",won(premium(S))]],.012)},
      {n:"자기부담금",k:"직접 해보기",h:"내가 먼저 부담하는 몫이 있어요",b:"<p>사고 한 번에 자기부담금까지는 내가 내요. 여기선 그 금액을 넘는 부분만 보험금으로 받아요.</p>",
       c:S=>ctl(slide(S,"loss","수리비",0,10,"만 원")+slide(S,"deduct","자기부담금",0,8,"만 원")),scene:split}
    ]};
})();

startApp("money",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
