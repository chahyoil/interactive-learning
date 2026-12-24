"use strict";
const [MILK,SUGAR,NOODLE,CANNING]=(()=>{
  const cocoa=["#99664b","#71422e","#482b26"], cream=["#fff9db","#f9df91","#d6a752"];
  const repeat=(n,f)=>seq(n,f).join("");
  SIZE.factory1Food=[100,84,68];
  ART.factory1Food=(w,d,h,o)=>{
    const {kind,n=8,m="white",wave=0}=o, col=MAT[m]||cocoa;
    let s=cube(0,0,0,w,d,6,MAT.steel);
    if(kind==="수집관") return s+repeat(4,i=>cyl(25+i%2*48,20+Math.floor(i/2)*44,6,12,37,MAT.card));
    if(kind==="물") return s+cyl(50,42,6,32,36,MAT.steel)+disc(50,42,43,29,"#8ed5ef");
    if(kind==="판") return s+repeat(12,i=>cube(5+i%4*23,6+Math.floor(i/4)*24,6,21,22,13,cocoa))+
      repeat(n,i=>disc(13+i*31%76,14+i*17%55,20,5,"#e4dad7",NOL));
    if(kind==="줄기") return s+repeat(5,i=>repeat(4,j=>cube(4+j*23,6+i*14,6,22,12,14,MAT.green)));
    if(kind==="팩") return s+repeat(n,i=>{
      const x=5+i%3*30,y=9+Math.floor(i/3)*34;
      return cube(x,y,6,26,29,43,MAT.white)+cube(x,y,49,26,29,7,col)+cube(x,y+12,56,26,4,7,col)+ico("heart","F",x+13,y+29,30,16,col[1]);
    });
    if(kind==="반죽") return s+cube(4,6,6,92,72,n,cream);
    if(kind==="면") return s+repeat(n,i=>line(seq(61,j=>[5+j*1.5,10+i*64/Math.max(1,n-1),14+wave*(1+Math.sin(j*Math.PI/5+i*.24))]),col[1],Math.min(9,57/n)));
    if(kind==="잔") return s+line([[73,40,39],[92,40,40],[92,40,17],[74,40,17]],"#98afbe",6)+cyl(46,42,6,30,42,MAT.white)+disc(46,42,49,26,cocoa[2]);
    if(kind==="즙"||kind==="우유") return s+cyl(50,42,6,37,36,MAT.white)+disc(50,42,43,34,kind==="즙"?"#d79632":"#fffcec")+
      repeat(n,i=>disc(50+Math.cos(i*2.4)*Math.sqrt(i)*5,42+Math.sin(i*2.4)*Math.sqrt(i)*5,44,o.radius||3,col[1],NOL));
    return s+repeat(n,i=>{
      const x=12+i%5*19,y=12+Math.floor(i%20/5)*19,z=6+Math.floor(i/20)*12;
      if(kind==="콩") return cyl(x,y,z,8,7,cocoa)+line([[x-4,y, z+8],[x,y+2,z+8],[x+4,y,z+8]],"#432719",2);
      const a=o.size||12;
      return cube(x-a/2,y-a/2,z,a,a,a,col);
    });
  };
  SIZE.factory1Machine=[112,94,132];
  ART.factory1Machine=(w,d,h,o)=>{
    const col=MAT[o.m], light=LED[o.st||"ok"];
    let s=cube(0,0,0,w,d,24,MAT.navy)+onF(9,6,66,12,d,"#132638")+onF(12,9,60*o.load,6,d,light)+onF(91,8,10,10,d,light);
    if(o.mode==="roll"){
      s+=cube(8,6,24,96,16,98,MAT.teal);
      for(const z of [47,88+o.load*14]){
        s+=pg([[35,18,z+19],[35,80,z+19],[35,80,z-19],[35,18,z-19]],"#b7c3d1");
        for(const r of [19,8]) s+=pg(seq(32,i=>[35+r*Math.cos(i*Math.PI/16),80,z+r*Math.sin(i*Math.PI/16)]),r===19?"#edf3fa":col[1]);
      }
      return s+cube(77,28,24,23,54,78,col)+ico(o.icon,"F",88,82,69,20);
    }
    if(o.mode==="milk") return s+repeat(4,i=>{
      const x=24+i%2*56,y=23+Math.floor(i/2)*48;
      return line([[56,47,24],[x,y,44],[x,y,60]],"#324966",6)+cyl(x,y,58,13,47,MAT.steel)+cyl(x,y,105,14,9,col)+disc(x,y,115,9,"#253955");
    });
    return s+cyl(56,47,24,44,74,MAT.steel)+cyl(56,47,41,45,42,col)+ico(o.icon,"S",78,78,62,27)+
      cyl(56,47,98,45,6,MAT.navy)+cyl(56,47,104,30,8,MAT.white)+
      (o.mode==="spin"?repeat(6,i=>line([[56,47,113],[56+26*Math.cos(i*1.047+o.load),47+26*Math.sin(i*1.047+o.load),113]],col[1],5)):
      cyl(56,47,112,11,14,col));
  };
  SIZE.factory1Can=[84,84,116];
  ART.factory1Can=(w,d,h,o)=>{
    const r=o.jar?27:36;
    let s=cyl(42,42,0,37,6,MAT.navy)+cyl(42,42,6,36,79,o.jar?MAT.teal:MAT.steel)+
      cyl(42,42,17,37,54,MAT[o.m])+ico(o.bulge?"x":"star","S",61,61,44,30)+cyl(42,42,85,r,6,MAT.steel);
    if(!o.seal) return s+disc(42,42,92,32,"#48352a")+disc(42,42,93,32-o.air,"#e29146")+
      repeat(o.bubbles||0,i=>disc(42+19*Math.cos(i*2.4),42+19*Math.sin(i*2.4),98+3*i,3,"#caefff"));
    return s+cyl(42,42,91,r+2,o.seal===1?10:5,o.jar?MAT.card:MAT.navy)+
      cyl(42,42,o.seal===1?101:96,r-2,2,MAT.steel)+
      (o.bulge?repeat(7,i=>cyl(42,42,98+i*2,32-i*3,2,MAT.steel,NOL)):disc(42,42,o.seal===1?104:99,r-8,"#b3c2d6"));
  };
  const food=(kind,n,m,extra)=>({kind,n,m,...extra});
  const can=(seal=2,extra)=>({can:true,seal,m:"teal",air:6,...extra});
  // 양쪽 벨트 위로 재료가 기계 쪽에서 출구까지 흘러요.
  function lineView(input,name,output,result,src,dst,load=1,m="teal",icon="gear",mode="",speed=1){
    const item=(id,x,o)=>part(o.can?"factory1Can":"factory1Food",id,x,0,{...o,z:30});
    const a=item("in",-226,src), b=part("factory1Machine","mill",0,0,{load,m,icon,mode,st:m==="bad"?"bad":load?"busy":"off"}), c=item("out",226,dst);
    if(name==="외관 검사"){
      const lens=part("factory1Machine","mill",0,-110,{load,m,icon});
      return {B:[a,lens,c],L:[under(a,input),above(lens,name,{dy:-50}),under(c,output)],
        W:[a,c].map((v,i)=>link(lens,v,{turn:"x",tone:(m==="green")===!!i?"acc":"mute",arrow:1}))};
    }
    const belts=[-145,145].map((x,i)=>part("belt","belt"+i,x,0,{w:176,h:30}));
    const B=[...belts,a,b,c],L=[above(a,input,{dy:-42}),under(b,name),above(c,output,{dy:-42})];
    const W=speed?[[a,b],[b,c]].map(([u,v])=>link(u,v,{over:1,z:34,flow:go2(1.5/speed,m==="sun"?"acc":"sun")})):[];
    const side={"회전통":output==="크림"?["탈지유",milk(1)]:["크림",milk(22)],"침전조":output==="앙금"?["맑은 즙",juice()]:["앙금",juice(26)],"원심 분리기":["당밀",juice(8)],"반죽기":["물",food("물")],"혼합통":["당밀",juice(5)]}[name];
    if(side && load){
      const feed=name==="반죽기"||name==="혼합통",v=part("factory1Food","side",0,194,side[1]);
      B.push(v); L.push(under(v,side[0])); W.push(link(b,v,{back:feed,z:22,flow:go2()}));
    }else if(dst.fraction!==undefined){
      const gauge=part("bar","gauge",0,-178,{m,h:Math.max(2,dst.fraction*130),grow:1});
      B.push(gauge); L.push(above(gauge,result,{dy:-36}));
    }
    return {B,L,W,
      V:[[-270,0,160],[275,0,0]]};
  }
  const slide=(S,key,label,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(S,key,label,...opts)=>picks(label,key,opts,S[key]);
  function lessonStep(n,h,b,r,view,legend=SIM){
    return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,legend,
      c:S=>{const [control,note]=view(S);return ctl(control)+"<p>"+note+"</p>";},
      hud:S=>{const v=view(S);return [[v[3],v[5],1]];},
      scene:S=>lineView(...view(S).slice(2))};
  }
  const course=(id,title,sub,key,initial,steps)=>({id,title,sub,key,legend:SIM,real:"실제로는",
    init:()=>({step:0,...initial}),enter:()=>{},acts:{},steps,goals:steps.map((v,i)=>[v.n,i]),hud:S=>steps[S.step].hud(S)});
  more(KEEP["chocolate"],{init:{paste:55,storeT:18},goals:[["함량과 보관 온도",0]],steps:[
    lessonStep("배합과 보관","갈색 판에 흰 꽃이 피어요","저울에 카카오 반죽과 카카오버터 10g을 올리고 설탕으로 100g을 맞춰요. 두 카카오 재료를 합친 비율이 <b>카카오 함량</b>이에요.",
      "녹은 지방이 표면에서 다시 굳으면 하얗게 보여요. 습기로 설탕이 녹았다 굳어도 흰 자국이 나요.",S=>{
        const v=S.paste+10,hot=S.storeT>=30;
        return [slide(S,"paste","반죽",30,80,5,"g")+slide(S,"storeT","보관 뒤 다시 식혀요",16,36,2,"℃"),
          "설탕 "+(100-v)+"g을 넣어요. "+(hot?"지방이 녹았다 굳어 흰 자국이 생길 수 있어요.":"서늘하고 온도가 일정할수록 좋아요."),
          "카카오 "+v+"%","보관함",hot?"흰 자국 가능":"갈색 판",v+"%",food("콩",v/5,"brown"),food("판",hot?S.storeT-24:0,null,{fraction:v/100}),S.storeT/36,hot?"sun":"teal","clock"];
      })
  ]});
  more(KEEP["coffee"],{init:{remove:90,cups:3,dry:1},goals:[["카페인과 원두 양",0],["얼려서 말리기",1]],steps:[
    lessonStep("한 잔의 양","카페인만 골라서 빼요","체로 거르듯 생두에서 카페인을 물로 뽑아 필터에 잡아요. <b>디카페인</b>에도 조금 남을 수 있어요. 한 잔에 볶은 원두 15g을 써 봐요.",
      "여기선 처리 전 한 잔 분량에 카페인이 100mg 있다고 봐요. 실제로 잔에 녹아 나오는 양은 내리는 법에 따라 달라요.",S=>{
        const g=S.cups*15,left=(100-S.remove)*S.cups;
        return [slide(S,"cups","잔 수",1,6,1,"잔")+slide(S,"remove","볶기 전 제거율",0,100,10,"%"),
          "원두 "+g+"g에 남는 카페인은 "+S.cups+" × "+(100-S.remove)+" = "+left+"mg이에요.",
          "생두","거르기","원두 "+g+"g",left+"mg 남음",food("콩",S.cups*3),food("콩",S.cups*3,null,{fraction:left/600}),S.remove/100,"green","split"];
      }),
    lessonStep("동결 건조","얼음이 물을 건너뛰어요","진한 커피를 얼린 뒤 압력을 크게 낮춰요. 열을 조금 주면 얼음이 바로 수증기로 바뀌어요. 이 <b>승화</b>를 이용해 가루를 만들어요.",
      "얼음 자리가 빈 구멍으로 남아요. 물이 그 틈으로 스며들어 커피 알갱이가 쉽게 녹아요.",S=>{
        const water=80*(1-S.dry/4);
        return [slide(S,"dry","얼음이 빠진 정도",0,4,1,"단계"),"처음 얼음 80g 중 "+water+"g이 남아요. 커피 성분 20g을 더하면 "+(water+20)+"g이에요.",
          "얼린 커피","진공 건조",water?"얼음 "+water+"g":"커피 가루",water+20+"g",food("결정",20,"steel"),food("결정",20,water?"card":"brown",{size:16-S.dry*2}),S.dry/4,"violet","split"];
      })
  ]});

  const milk=(n=0,m="sun",radius=3)=>food("우유",n,m,{radius});
  const milkCourse=course("milk","목장에서 우유팩까지","갓 짠 우유를 식히고 데운 뒤 다시 식히는 까닭을 찾아요.","착유 냉각 크림 원심 분리 균질 살균 냉장",
    {pulse:1,rate:3,spin:1,fine:0,pair:1,heat:68,seconds:15,cold:1},[
    lessonStep("젖 짜기","컵 안쪽이 오므라들어요","손가락을 폈다 오므리듯 <b>착유기</b>의 고무관이 움직여요. 젖꼭지에 네 컵을 붙이고 관 안팎의 압력 차를 바꿔요.",
      "컵을 붙이기 전에 젖꼭지를 깨끗이 닦고 말려요. 젖이 거의 나오지 않으면 컵을 떼요.",S=>
      [choose(S,"pulse","고무관","오므리기","열기"),S.pulse?"관이 열리면 압력 차로 우유가 흘러요.":"관이 젖꼭지를 감싸면 젖이 잠시 멎고 조직이 쉬어요.",
       "젖꼭지 네 곳","착유기",S.pulse?"우유가 흘러요":"잠깐 쉬어요",S.pulse?"열림":"닫힘",food("수집관"),milk(),S.pulse,"teal","gear","milk",S.pulse],EX),
    lessonStep("바로 식히기","차가운 물로 열을 빼요","운동 뒤 찬 수건을 대듯 우유가 흐르는 판 너머로 찬물을 보내요. 34℃에서 4℃까지 일정한 빠르기로 식힌다고 해 봐요.",
      "식히면 균이 느리게 자라요. 실제로는 우유와 냉각수의 온도가 가까워질수록 열이 천천히 빠져요.",S=>
      [slide(S,"rate","1분에 낮추는 온도",1,6,1,"℃"),"낮출 온도 30℃를 "+S.rate+"로 나누면 "+num1(30/S.rate)+"분이 걸려요.",
       "34℃","냉각판","4℃",num1(30/S.rate)+"분",milk(),{...milk(),fraction:1/S.rate},S.rate/6,"acc","clock","",S.rate/3]),
    lessonStep("크림 나누기","가벼운 크림은 안쪽으로","빙빙 도는 통에서는 같은 부피일 때 더 무거운 쪽이 바깥으로 밀려요. 이렇게 나누는 일을 <b>원심 분리</b>라고 해요.",
      "따로 모은 크림을 알맞게 섞어 우유의 지방 비율을 맞추거나 버터를 만들어요.",S=>
      [choose(S,"spin","통에서 꺼낼 곳","바깥쪽","회전축 쪽"),S.spin?"지방이 많은 크림이 모여요.":"지방이 적은 우유를 받아요.",
       "섞인 우유","회전통",S.spin?"크림":"탈지유",S.spin?"안쪽":"바깥쪽",milk(10),milk(S.spin?22:1),1,"violet","loop","spin"],EX),
    lessonStep("잘게 쪼개기","크림이 위에 덜 떠요","좁은 틈으로 우유를 세게 밀어 지방 방울을 쪼개요. 작은 방울이 고루 섞인 채 오래 머물도록 하는 <b>균질</b> 과정이에요.",
      "작게 쪼개도 지방의 양은 같아요. 크림을 덜어 내는 과정과 어떻게 다른지 비교해 보세요.",S=>
      [choose(S,"fine","방울 지름","그대로","절반"),S.fine?"구의 부피가 ⅛로 줄어 한 방울이 여덟 방울이 돼요.":"큰 방울은 위로 더 빨리 떠올라요.",
       "큰 방울 3개","균질기",S.fine?"작은 방울 24개":"큰 방울 3개",S.fine?"24개":"3개",milk(3,"sun",7),milk(S.fine?24:3,"sun",S.fine?3.5:7),S.fine,"teal","split"]),
    lessonStep("온도와 시간","온도계와 시계를 함께 봐요","공장에서는 우유가 정해진 온도에 이른 뒤 시간을 재요. 병을 일으키는 균을 줄이는 <b>살균</b> 방법 두 가지를 견줘요.",
      "온도가 모자라는 우유는 바로 포장하지 않고 다시 처리하도록 돌려보내요. 살균 뒤에는 곧바로 식혀요.",S=>
      [choose(S,"pair","살균 방법","63℃ · 30분","72℃ · 15초"),S.pair?"높은 온도에서 짧게 처리해요. 관을 지나는 시간을 맞춰요.":"30분은 1,800초예요. 통 안에서 고르게 데워요.",
       "찬 우유","가열기",S.pair?"72℃":"63℃",S.pair?"15초":"1,800초",milk(),milk(),S.pair?1:.55,S.pair?"sun":"card","clock","",S.pair?2:.6]),
    lessonStep("남는 균","열을 더 주면 얼마나 줄까요?","10℃ 오르면 같은 효과에 드는 시간이 약 10분의 1이 되는 단순 모형이에요. 가상 균은 72℃에서 15초마다 10분의 1로 줄어요.",
      "특정 균을 재현한 값이 아니에요. 앞의 두 살균 기준을 서로 바꾸거나 식품 안전을 판단하는 데 쓸 수 없어요.",S=>{
        const t=15*10**((72-S.heat)/10),left=10000*10**(-S.seconds/t);
        return [slide(S,"heat","온도",62,72,1,"℃")+slide(S,"seconds","시간",0,45,5,"초"),
          num1(t)+"초마다 90%씩 줄어 약 "+num(left)+"개가 남아요. 점은 균이 많은지 적은지 보여 줘요.",
          "처음 1만 개","가상 실험","약 "+num(left)+"개",num(left)+"개",milk(25,"bad"),{...milk(Math.ceil(left/400),"bad"),fraction:left/10000},S.seconds/45,S.heat>67?"sun":"card","clock"];
      }),
    lessonStep("냉장 운송","팩을 닫고도 차갑게","깨끗한 팩에 담고 입구를 붙여 새 균이 들어올 길을 막아요. 공장부터 가게까지 낮은 온도를 잇는 일을 <b>콜드 체인</b>이라고 해요.",
      "냉장 우유는 포장에 적힌 보관 온도를 따라요. 개봉하면 밖에서 균이 들어올 수 있어요.",S=>
      [choose(S,"cold","운송 중 냉장 장치","꺼짐","켜짐"),S.cold?"찬 상태를 이어 가면 남은 균이 자라는 속도가 느려져요.":"우유가 따뜻해질 수 있어요. 온도 기록을 확인해요.",
       "살균한 우유","냉장 설비","포장한 우유",S.cold?"냉장 중":"온도 확인",milk(),food("팩",6,S.cold?"acc":"bad"),S.cold,S.cold?"acc":"bad","shield"],EX)
  ]);
  const juice=(n=0)=>food("즙",n,"brown");
  const crystals=(n,m="white",size=12)=>food("결정",n,m,{size});
  const sugarCourse=course("sugar","사탕수수에서 설탕까지","줄기 속에 녹아 있던 설탕을 반짝이는 알갱이로 꺼내요.","당밀 원심 분리 감압 농축 씨앗 결정 사탕무",
    {percent:12,wait:1,pressure:50,seeds:10,drain:3,brown:1,country:0},[
    lessonStep("줄기 짜기","즙 한 통에 설탕이 얼마나?","빨래를 짜듯 사탕수수 줄기를 롤러로 눌러 즙을 받아요. 즙 20kg에 녹아 있는 설탕의 무게 비율을 바꿔 봐요.",
      "줄기와 당밀에도 설탕이 남아요. 즙 속 설탕이 전부 포장할 설탕으로 나오지는 않아요.",S=>
      [slide(S,"percent","설탕 비율",5,20,1,"%"),"20kg × "+S.percent+" ÷ 100 = "+num1(S.percent/5)+"kg이에요. 점은 녹은 설탕을 나타내요.",
       "사탕수수","압착 롤러","즙 20kg","설탕 "+num1(S.percent/5)+"kg",food("줄기"),juice(S.percent),S.percent/20,"green","gear","roll"]),
    lessonStep("맑히기","흙탕물이 맑아지듯","작은 찌꺼기를 큰 덩어리로 뭉치게 하면 아래로 더 잘 가라앉아요. 이 과정을 <b>침전</b>이라고 해요.",
      "윗물에 녹은 설탕은 그대로 따라 나와요. 바닥의 진흙도 걸러서 거기에 남은 즙을 더 받아요.",S=>
      [choose(S,"wait","받을 부분","바닥","윗물"),S.wait?"맑은 즙을 다음 통으로 보내요.":"찌꺼기가 모인 진한 앙금이에요.",
       "탁한 즙","침전조",S.wait?"맑은 즙":"앙금",S.wait?"윗물":"바닥",juice(16),juice(S.wait?0:26),1,"green","split"],EX),
    lessonStep("압력 낮추기","덜 뜨거워도 보글보글","높은 산에서 물이 일찍 끓듯 통 안의 압력을 낮춰요. 낮은 온도에서 물을 날려 즙을 진하게 만드는 <b>감압 농축</b>이에요.",
      "표시한 온도는 맹물의 어림값이에요. 설탕이 녹은 즙은 같은 압력에서 맹물보다 더 높은 온도에 끓어요.",S=>{
        const t=Math.round(1730.63/(8.07131-Math.log10(S.pressure*7.50062))-233.426);
        return [slide(S,"pressure","통 안 압력",20,100,5,"kPa"),"이 압력에서 물은 약 "+t+"℃에 끓어요. 열에 오래 노출되면 즙의 색이 짙어질 수 있어요.",
          "맑은 즙","농축기","진한 즙","물 약 "+t+"℃",juice(),{...juice(20),fraction:t/100},S.pressure/100,t>85?"sun":"teal","split"];
      }),
    lessonStep("결정 키우기","작은 씨에 설탕이 붙어요","진한 즙에 작은 설탕 알갱이인 <b>씨앗 결정</b>을 넣어요. 설탕 100g이 씨에 똑같이 나뉘어 붙는다고 해 봐요.",
      "그림은 알갱이를 크게 확대한 거예요. 실제로는 즙의 진하기를 조절해 새 결정이 마구 생기지 않게 해요.",S=>
      [slide(S,"seeds","씨앗 수",5,20,5,"개"),"씨 하나에 "+num1(100/S.seeds)+"g씩 붙어요. 씨가 많을수록 알갱이가 작아져요.",
       "진한 즙","결정통","결정 "+S.seeds+"개",num1(100/S.seeds)+"g씩",juice(20),crystals(S.seeds,"white",18*Math.cbrt(5/S.seeds)),S.seeds/20,"violet","star"]),
    lessonStep("당밀 떼기","구멍 밖으로 시럽이 나가요","세탁기 탈수통처럼 바구니를 돌려요. 결정은 망에 걸리고 끈끈한 시럽인 <b>당밀</b>은 밖으로 빠져요.",
      "당밀에도 녹은 설탕이 있어요. 당밀을 다시 졸여 결정을 더 얻기도 해요.",S=>
      [slide(S,"drain","회전 세기",0,4,1,"단계"),["돌기 전이라 시럽이 묻어 있어요.","시럽이 조금 빠져요.","갈색이 옅어져요.","결정이 드러나요.","시럽이 많이 빠졌어요."][S.drain],
       "당밀과 결정","원심 분리기","망 안의 결정",S.drain+"단계",crystals(20,"brown"),crystals(20,["brown","brown","card","card","white"][S.drain]),S.drain/4,"violet","loop","spin",.5+S.drain/2],EX),
    lessonStep("설탕의 색","갈색은 어디서 올까요?","흰 결정에 갈색 시럽을 묻혀 봐요. 당밀을 남기거나 흰 설탕에 당밀을 다시 섞어 갈색 설탕을 만들 수 있어요.",
      "열을 가해 색을 내는 제품도 있어요. 색만 보고 어떤 공정을 거쳤는지 단정하기 어려워요.",S=>
      [choose(S,"brown","당밀을 섞을까요?","그대로","섞기"),S.brown?"당밀의 색과 향이 더해져요.":"흰 결정 그대로예요.",
       "흰 결정","혼합통",S.brown?"갈색 설탕":"흰 설탕",S.brown?"당밀 추가":"그대로",crystals(20),crystals(20,S.brown?"card":"white"),S.brown,"sun","loop"],EX),
    lessonStep("다른 원료","줄기 대신 뿌리에서도","무처럼 생긴 <b>사탕무</b>는 뿌리에 설탕을 저장해요. 두 나라에서 널리 쓰는 원료와 즙을 얻는 방법을 견줘요.",
      "따뜻한 곳은 사탕수수, 서늘한 곳은 사탕무를 기르기 좋아요. 두 식물에서 얻은 설탕의 주성분은 같은 자당이에요.",S=>
      [choose(S,"country","생산지","브라질","독일"),S.country?"사탕무 뿌리를 얇게 썰어 따뜻한 물로 설탕을 우려내요.":"사탕수수 줄기를 잘게 부수고 눌러 즙을 받아요.",
       S.country?"사탕무 조각":"사탕수수",S.country?"우림통":"압착기","설탕이 든 즙",S.country?"뿌리":"줄기",S.country?crystals(15):food("줄기"),juice(),1,"green","gear",S.country?"":"roll"],EX)
  ]);

  const noodles=(wave=6,m="sun",n=8)=>food("면",n,m,{wave});
  const dough=n=>food("반죽",n);
  const noodleCourse=course("ramen-line","라면 공장","한 장의 반죽이 꼬불꼬불한 면 한 덩이가 되는 과정을 따라가요.","반죽 롤러 속도 증숙 유탕면 건면 수분",
    {water:35,gap:2,width:3,outRate:6,beltRate:4,steam:1,lost:35,fry:1},[
    lessonStep("반죽 비율","밀가루를 기준으로 물을 재요","스펀지처럼 밀가루가 물을 머금어요. 밀가루 200g에 넣을 물의 무게를 밀가루 무게의 몇 %로 할지 정해 봐요.",
      "밀가루 자체에도 수분이 있어요. 공장에서는 밀가루의 상태를 보고 넣을 물을 조절해요.",S=>
      [slide(S,"water","밀가루 대비 물",25,45,5,"%"),"물은 200 × "+S.water+" ÷ 100 = "+S.water*2+"g이에요. 물을 늘리면 대체로 반죽이 더 부드러워져요.",
       "밀가루 200g","반죽기","반죽 "+(200+2*S.water)+"g","물 "+S.water*2+"g",crystals(20),dough(S.water),S.water/45,"teal","loop","spin"]),
    lessonStep("얇게 펴기","틈이 좁으면 더 길어져요","밀대로 밀듯 두 롤러 사이에 반죽을 넣어요. 두께 6mm, 길이 30cm인 반죽이 폭과 부피를 유지한다고 해 봐요.",
      "한 번에 너무 얇게 누르면 찢어질 수 있어요. 여러 쌍의 롤러를 지나며 조금씩 얇아져요.",S=>
      [slide(S,"gap","롤러 틈",1,6,1,"mm"),"두께가 "+S.gap+"mm라면 길이는 30 × 6 ÷ "+S.gap+" = "+180/S.gap+"cm예요.",
       "두께 6mm","누름 롤러",S.gap+"mm",180/S.gap+"cm",dough(36),dough(6*S.gap),S.gap/6,"teal","gear","roll"]),
    lessonStep("가늘게 자르기","빗살처럼 칼날이 나란히","길게 편 반죽을 나란한 칼날로 잘라 면발을 만들어요. 폭 24mm인 띠를 남김없이 나눠 봐요.",
      "칼날 사이가 좁을수록 같은 폭에서 더 많은 가닥이 나와요. 여기선 칼날 두께를 무시해요.",S=>
      [pickN("면발 폭","width",[2,3,4,6],S.width,"mm"),"24 ÷ "+S.width+" = "+24/S.width+"가닥이에요.",
       "폭 24mm","절단기",24/S.width+"가닥",S.width+"mm씩",dough(8),noodles(0,"sun",24/S.width),S.width/6,"navy","split","roll"]),
    lessonStep("꼬불꼬불","판보다 면이 빨리 나와요","리본을 천천히 움직이는 판에 계속 내려놓으면 남는 길이가 구불구불 접혀요. 면이 나오는 속도와 받는 판의 속도를 바꿔 보세요.",
      "실제로는 가이드로 면이 놓이는 방향도 잡아 줘요. 굽은 면 사이 틈으로 뜨거운 물이 들어가요.",S=>{
        const diff=S.outRate-S.beltRate;
        return [slide(S,"outRate","면 속도",4,8,1,"cm/초")+slide(S,"beltRate","판 속도",2,6,1,"cm/초"),
          diff>0?"1초마다 "+diff+"cm가 남아 굽어요.":diff===0?"같은 속도라 곧게 놓여요.":"판이 더 빨라 면이 당겨져요.",
          "곧은 면","받는 판",diff>0?"굽은 면":"곧은 면",diff>0?diff+"cm/초 남음":diff?"당김":"일치",noodles(0),noodles(Math.max(0,diff)*2),S.outRate/8,"green","loop","roll",S.beltRate/4];
      }),
    lessonStep("김으로 찌기","면 속 전분이 물을 먹어요","김이 면에 닿아 물이 되면서 열을 내줘요. 전분이 물을 머금고 부풀어 익는 변화를 <b>호화</b>라고 해요.",
      "집 부엌에서 전분이 익는 원리는 cook에서도 살펴볼 수 있어요.",S=>
      [choose(S,"steam","증기 공급","끄기","켜기"),S.steam?"촉촉한 열로 면을 익혀 두면 나중에 물을 부었을 때 빨리 풀려요.":"증기가 없으면 이 단계에서 면이 제대로 익지 않아요.",
       "생면","증기 터널",S.steam?"찐 면":"생면",S.steam?"가열 중":"정지",noodles(6,"card"),noodles(6,S.steam?"sun":"card"),S.steam,"sun","bolt"],EX),
    lessonStep("튀긴 뒤 무게","물이 나가고 기름이 들어와요","찐 면 120g 중 물이 40g이에요. 뜨거운 기름에서 물이 수증기로 빠지고 그 자리에 기름 12g이 들어온다고 해 봐요.",
      "빠져나간 물은 작은 구멍을 남겨요. 흡수되는 기름의 양도 면과 튀기는 조건에 따라 달라져요.",S=>{
        const mass=132-S.lost;
        return [slide(S,"lost","빠진 물",15,40,1,"g"),"120 − "+S.lost+" + 12 = "+mass+"g이에요. 처음보다 "+(120-mass)+"g 가벼워요.",
          "찐 면 120g","튀김기","남은 물 "+(40-S.lost)+"g",mass+"g",noodles(),{...noodles(6,S.lost>30?"card":"sun"),fraction:mass/120},S.lost/40,"sun","bolt"];
      }),
    lessonStep("바람과 기름","같은 물기라면 어느 쪽이 가벼울까요?","물 40g을 포함한 면 120g에서 물 36g을 빼요. <b>건면</b>은 여기서 바람으로 말리고 유탕면은 기름을 12g 흡수해요.",
      "바람으로 말리면 보통 시간이 더 걸려요. 건면도 반죽이나 양념에 지방이 들어갈 수 있어요.",S=>
      [choose(S,"fry","말리는 방법","바람","기름"),"물은 둘 다 4g 남아요. 84g에 기름 "+S.fry*12+"g을 더하면 "+(84+12*S.fry)+"g이에요.",
       "찐 면",S.fry?"튀김기":"열풍기",S.fry?"유탕면":"건면",84+12*S.fry+"g",noodles(),noodles(6,S.fry?"sun":"card"),1,S.fry?"sun":"acc",S.fry?"bolt":"loop",S.fry?"":"spin"])
  ]);
  const canCourse=course("canning","통조림","캔 가장자리와 통 안쪽에서 음식을 지키는 두 가지 원리를 찾아요.","미생물 탈기 이중 밀봉 가압 가열 살균 병조림",
    {guard:0,air:2,seam:1,press:1,delta:10,choice:0,era:0},[
    lessonStep("상하는 까닭","안에 있는 균과 밖에서 오는 균","문을 잠가도 방 안에 있던 사람은 남아요. 음식에서 자라며 맛과 냄새를 바꾸는 <b>미생물</b>도 그래요. 무엇을 막을 수 있을까요?",
      "공기가 적어도 자라는 균이 있어요. 겉모습이나 냄새로 안전을 판단할 수 없어요.",S=>
      [choose(S,"guard","공정","밀봉만","밀봉과 가열"),S.guard?"닫은 뒤 정해진 열처리로 안의 균도 줄여요.":"밖에서 새로 들어오는 길만 막았어요. 안에 있던 균은 남을 수 있어요.",
       "열린 캔",S.guard?"가열기":"밀봉기","닫힌 캔",S.guard?"안과 밖":"바깥만",can(0),can(2,{m:S.guard?"green":"card"}),1,S.guard?"sun":"navy","shield"],EX),
    lessonStep("공기 빼기","꼭대기에 빈틈을 남겨요","내용물이 데워지면 부피가 커질 수 있어요. 캔을 가득 채우지 않고 위에 공간을 둬요. 공기를 줄이는 일은 <b>탈기</b>라고 해요.",
      "수증기로 공기를 밀어낸 뒤 닫기도 해요. 식으면서 수증기가 물이 되면 캔 안의 압력이 내려가요.",S=>
      [slide(S,"air","처음 공기 10mL 중 뺀 양",0,10,1,"mL"),"같은 조건에서 공기가 "+(10-S.air)+"mL만큼 남아요. 산소를 줄이면 색과 맛의 변화도 늦출 수 있어요.",
       "공기 10mL","탈기 장치","공기 "+(10-S.air)+"mL","남은 양 "+(10-S.air)+"mL",can(0,{bubbles:10}),can(0,{bubbles:10-S.air}),S.air/10,"acc","split"]),
    lessonStep("두 번 말기","두 가장자리를 걸고 눌러요","손가락을 걸듯 캔 몸통과 뚜껑의 가장자리를 물려요. 두 차례 롤러로 말고 눌러 닫는 방법이 <b>이중 권체</b>예요.",
      "틈에 든 밀봉재도 새는 길을 막아요. 공장에서는 이음매를 잘라 단면과 겹친 길이를 검사해요.",S=>
      [choose(S,"seam","롤러 조작","열림","한 번 말기","두 번 말기"),["몸통 위에 뚜껑을 얹기 전이에요.","두 테두리가 걸렸지만 아직 느슨해요.","두 번째 롤러가 이음매를 납작하게 눌러요."][S.seam],
       "몸통","밀봉 롤러",["열림","걸린 테","눌린 테"][S.seam],S.seam+"회",can(0),can(S.seam),S.seam/2,"teal","lock","roll"],EX),
    lessonStep("압력과 열","압력솥처럼 더 뜨겁게","공장에서는 압력을 올려 수증기 온도를 높여요. 산이 적은 식품의 통조림에는 약 121℃에서 가열하는 방법이 있어요.",
      "열이 가장 늦게 닿는 곳까지 확인해요. 식품과 캔 크기에 맞춰 검증한 공정을 써야 해요.",S=>
      [choose(S,"press","수증기","보통 압력","압력 높이기"),S.press?"가압한 포화 수증기로 더 높은 온도에서 열을 전달해요.":"바닷가의 보통 기압에서 물은 약 100℃에 끓어요.",
       "밀봉 캔","가압 가열기","가열한 캔",S.press?"약 121℃":"약 100℃",can(),can(2,{m:S.press?"sun":"card"}),S.press?1:.5,S.press?"sun":"card","bolt"]),
    lessonStep("열과 시간","10℃ 올리면 시간이 얼마나 줄까요?","가상 균에 같은 효과를 내는 시간이 10℃ 오를 때마다 약 10분의 1이 된다고 봐요. 출발 온도에서 100초가 걸리는 모형이에요.",
      "캔 속 온도가 일정하다고 놓은 계산이에요. 실제 통조림의 가열 시간이나 가정용 조리법으로 쓰면 안 돼요.",S=>{
        const seconds=100*10**(-S.delta/10);
        return [slide(S,"delta","처음보다 올린 온도",0,20,5,"℃"),"같은 만큼 균을 줄이는 데 "+num1(seconds)+"초가 걸려요.",
          "처음 100초","가상 실험","같은 효과",num1(seconds)+"초",can(),can(2,{m:S.delta>=10?"sun":"card",fraction:seconds/100}),seconds/100,S.delta>=10?"sun":"card","clock","",1+S.delta/10];
      }),
    lessonStep("부푼 캔","어느 캔을 따로 둘까요?","가게에서 한 캔의 뚜껑이 볼록하게 솟았어요. 미생물이 만든 기체가 캔을 밀어냈을 수도 있어요. 부푼 캔을 골라 보세요.",
      "부푼 캔이나 새는 캔은 열거나 맛보지 말고 먹지 않아요. 가게라면 직원에게 알려요.",S=>
      [choose(S,"choice","따로 둘 캔","왼쪽","오른쪽"),S.choice?"맞아요. 부푼 캔은 뜯지 않아요.":"오른쪽 뚜껑을 살펴보세요. 왼쪽도 모양만으로 안전을 확신할 수 없어요.",
       "왼쪽","외관 검사","오른쪽",S.choice?"부푼 캔 분리":"다시 살펴봐요",can(),can(2,{bulge:true,m:"bad"}),1,S.choice?"green":"bad","search"],EX),
    lessonStep("병에서 캔으로","첫 그릇은 유리병이었어요","19세기 초 프랑스의 아페르는 유리병에 음식을 넣고 입구를 막아 가열하는 보존법을 알렸어요. 뒤이어 금속 통이 등장했어요.",
      "미생물이 음식을 상하게 한다는 원리가 널리 밝혀지기 전부터 경험으로 얻은 방법을 썼어요.",S=>
      [choose(S,"era","그릇 고르기","유리병","금속 캔"),S.era?"금속은 빛을 막고 유리보다 깨지기 어려워 운반에 유리해요.":"유리는 속을 볼 수 있지만 충격에 깨지기 쉬워요.",
       "과일 조각","포장",S.era?"금속 캔":"유리병",S.era?"빛 차단":"안이 보여요",crystals(12,"sun"),can(2,{jar:!S.era,m:S.era?"navy":"green"}),1,"green","lock"],EX)
  ]);
  return [milkCourse,sugarCourse,noodleCourse,canCourse];
})();
