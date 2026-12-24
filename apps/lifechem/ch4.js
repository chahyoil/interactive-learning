"use strict";
const {GLUE,PAINT,WATERPROOF,DEODOR}=(()=>{
  // 물방울을 옆에서 자른 원호. 바닥의 반지름과 높이로 접촉각을 구해요.
  SIZE.lifechem4Drop=[220,140,138];
  ART.lifechem4Drop=(w,d,h,o)=>{
    const a=o.radius,t=o.rise,R=(a*a+t*t)/(2*t),theta=2*Math.atan(t/a);
    const [u,v]=P(w/2,d/2,18), ink=o.oil?"#edac38":"#49bde9";
    let s=cube(0,0,0,w,d,14,mat(o,"teal"));
    if(o.bumps) for(let i=0;i<10;i++) for(let j=0;j<5;j++)
      s+=cyl(11+i*22,14+j*28,14,6,4,MAT.green);
    const arc=seq(65,i=>{const q=theta*(i/32-1);return [u+R*Math.sin(q),v-t+R*(1-Math.cos(q))]});
    s+=`<polygon points="${pts(arc)}" style="fill:${ink};fill-opacity:.88"/>
      <path d="M${u-a} ${v}h${2*a}" style="stroke:#24304a;stroke-width:3"/>
      <ellipse class="n" cx="${u-a*.23}" cy="${v-t*.76}" rx="${a*.17}" ry="${Math.min(6,t*.09)}" style="fill:white;opacity:.85"/>`;
    if(o.guide){
      const pt=(r,q)=>[u-a+r*Math.cos(q),v-r*Math.sin(q)];
      s+=`<polyline points="${pts([pt(66,theta),pt(0,0),pt(65,0)])}" style="fill:none;stroke:#a43925;stroke-width:3"/>
        <polyline points="${pts(seq(31,i=>pt(25,i*theta/30)))}" style="fill:none;stroke:#a43925;stroke-width:3"/>`;
    }
    return s;
  };
  SIZE.lifechem4Tin=[94,94,106];
  ART.lifechem4Tin=(w,d,h,o)=>{
    const r=w*.45,x=w/2,y=d/2;
    return cyl(x,y,0,r,h,MAT.steel)+cyl(x,y,7,r+1,h-14,mat(o,"acc"))+
      disc(x,y,h,r-5,"#35445f")+disc(x,y,h,r-9,mat(o,"acc")[0])+
      line([[5,y,h-10],[5,d+6,h*.5],[x,d+10,h*.33],[w-5,d+6,h*.5],[w-5,y,h-10]],"#35445f",4);
  };
  SIZE.lifechem4Carbon=[150,120,88];
  ART.lifechem4Carbon=(w,d,h,o)=>{
    let s=cube(0,0,0,w,d,h,MAT.navy);
    for(let i=0;i<o.holes;i++){
      const x=(i%5+.5)*w/5,y=(Math.floor(i/5)+.5)*d/4;
      s+=disc(x,y,h,10,"#172133")+disc(x+2,y+2,h,5,i<o.trapped?"#ffc859":"#384960",NOL);
    }
    for(let i=0;i<7;i++) s+=line([[10+20*i,d,h],[15+20*i,d,h*.6],[9+20*i,d,6]],"#202c45",3);
    return s;
  };

  const safe="제품 사용법을 지키고 환기해요.";
  const slab=(id,x,w,d,h,m,z=0,y=0)=>part("bar",id,x,y,{w,d,h,m,z});
  const dot=(id,x,y,z,m,r=9)=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h:r,...CYL,tone:m});
  const pair=(a,b,left,right,flow)=>({B:[a,b],L:[under(a,left),above(b,right)],W:flow?[link(a,b,{flow:go2(flow)})]:[]});
  const tin=(m,x=-155)=>part("lifechem4Tin","tin",x,0,{m});
  const board=(w=240)=>slab("board",0,w,110,22,"card");
  const carbon=(holes,trapped=0,x=0)=>part("lifechem4Carbon","coal",x,0,{holes,trapped});
  const angle=(a,t)=>Math.round(360*Math.atan(t/a)/Math.PI);
  const drop=(radius,rise,o={},x=0,id="drop")=>part("lifechem4Drop",id,x,0,{radius,rise,h:rise+20,...o});
  const solo=(b,label)=>({B:[b],L:[under(b,label)]});
  const select=(n,h,b,label,opts,notes,draw,r="",initial=0)=>({
    n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r:r+" "+safe,initial,
    c:S=>ctl(picks(label,"choice",opts,S.choice))+"<p>"+(notes[S.choice]??"그림을 보고 각도를 골라 봐요.")+"</p>",
    hud:S=>[[label,opts[S.choice]??"골라 봐요",1]],scene:S=>draw(S.choice)
  });
  const slide=(n,h,b,label,min,max,unit,initial,calc,draw,r="",stride=1)=>({
    n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r:r+" "+safe,initial,legend:SIM,
    c:S=>ctl(range(label,"choice",S.choice,min,max,stride,S.choice+unit,min+unit,max+unit))+"<p>"+calc(S.choice)[1]+"</p>",
    hud:S=>[calc(S.choice)[0]],scene:S=>draw(S.choice)
  });
  const lesson=(id,title,sub,key,steps)=>({id,title,sub,key,steps,legend:EX,
    init:()=>({step:0,choice:steps[0].initial}),enter:S=>{S.choice=steps[S.step].initial},acts:{},
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)
  });

  const surface=KEEP["surface"];
  for(const s of surface.steps) s.r=safe;
  more(surface,{init:{choice:0},goals:[["굴곡과 접촉 면적",0],["빛이 흩어지는 방향",1]],steps:[
    select("굴곡","다리처럼 틈을 건너뛰어요","뻣뻣한 테이프는 깊은 골까지 따라가지 못해요. 한 줄이 2 cm²인 판에서 <b>실제로 닿는 넓이</b>를 세어 봐요.","판의 표면",["매끈해요","거칠어요"],
      ["여덟 줄이 닿아 8 × 2 = 16 cm²예요.","높은 네 줄만 닿아 4 × 2 = 8 cm²예요."],
      i=>{const n=8/(1+i),B=seq(8,j=>slab("rib"+j,j*36-126,36,114,i&&j%2?16:40,"steel"));
        const tape=slab("strip",0,288,114,9,"sun",40);
        return {B:[...B,tape],L:[above(tape,n+"줄 · "+2*n+" cm²")]};
      },"액체 풀은 골을 채울 수도 있어요."),
    select("광택","같은 칠도 윤기가 달라요","거울처럼 매끈한 칠은 빛을 한쪽으로 모아 돌려보내요. 작은 굴곡마다 반사 방향이 달라지면 <b>난반사</b>가 일어나요.","칠의 마감",["유광","무광"],
      ["특정 방향에서 눈부시게 빛나요.","여러 방향에서 비슷하게 보여요."],
      i=>{const B=seq(5,j=>slab("facet"+j,(j-2)*44,44,120,20+i*(j%2)*9,"teal"));
        return {B,W:B.flatMap((b,j)=>{const x=b.x+22,q=[x,0,b.h];return [
          {p:[[x-70,0,166],q],tone:"solid sun thick",over:1,arrow:1},
          {p:[q,[x+70+i*(j-2)*51,0,166]],tone:"solid acc thick",over:1,arrow:1}]})};
      })
  ]});

  const oldEnter=surface.enter;
  surface.enter=S=>{oldEnter(S);S.choice=0;};

  const film=(thick,free,joins=0)=>{
    const B=[board(),slab("film",0,228,96,thick,"teal",22)],W=[];
    for(let i=0;i<8;i++){
      const x=i*28-98,z=22+thick;
      B.push(dot("bead"+i,x,0,z,"sun"));
      if(i<free) B.push(dot("mist"+i,x,0,z+48+30*(i%3),"acc",7));
      if(i<joins) W.push({p:[[x,0,z+4],[x+28,0,z+4]],tone:"solid thick sun",over:1});
    }
    return {B,W,L:[under(B[0],"바탕판")],V:[[0,0,190]]};
  };
  const GLUE=lesson("glue","접착제의 종류","종이 풀과 떼어 쓰는 메모지는 어떻게 다를까요?","증발 경화 순간접착제 접촉 면적 점착",[
    select("마르는 풀","젖은 빨래처럼 물이 빠져요","종이 풀 속 물이 종이에 스며들거나 공기 중으로 날아가요. 남은 긴 분자들이 막을 이루며 두 장을 잡아 줘요.","풀의 상태",["바른 직후","마른 뒤"],
      ["물 덕분에 풀이 잘 퍼져요.","물이 빠진 자리에 얇은 막이 남아요."],i=>film(i?7:30,i?0:6)),
    slide("굳는 풀","그물코처럼 서로 이어요","일부 접착제는 분자끼리 다리를 놓는 반응으로 굳어요. 이렇게 단단해지는 과정을 <b>경화</b>라고 해요.","이어진 틈",0,7,"곳",3,
      n=>[["남은 틈",7-n+"곳",1],n===7?"모형의 여덟 알이 한 줄로 이어졌어요.":"일곱 틈 가운데 "+(7-n)+"곳이 남았어요."],n=>film(22,0,n),"실제 그물은 여러 방향으로 이어져요."),
    select("얇은 물기","뚜껑을 닫는 까닭이 있어요","순간접착제는 표면의 미량 수분으로 사슬이 자라요. 입구에 남은 액도 습한 공기를 만나면 굳을 수 있어요.","살펴볼 곳",["밀봉한 안쪽","열린 입구"],
      ["외부의 물기가 들어오기 어려워요.","입구에 딱딱한 덩어리가 생길 수 있어요."],
      i=>{const a=tin("teal",0),b=slab("lid",i?150:0,98,98,10,"navy",i?0:106);
        return {B:[a,b,...(i?seq(6,j=>dot("rim"+j,30*Math.cos(j),30*Math.sin(j),108,"sun")):[])],L:[under(a,i?"굳은 테두리":"밀봉")]};
      },"피부와 눈에 닿지 않게 해요."),
    select("재료 맞춤","종이 풀로 무엇을 붙일까요?","풀 속 물이 빠져나갈 길을 찾아봐요. 포장에 <b>종이용</b>이라고 적힌 풀로 두 장을 붙이려 해요.","재료",["유리판","도화지","비닐"],
      ["유리 사이에 물이 갇히기 쉬워요.","종이 섬유 사이로 물이 스며들어요.","비닐은 물을 잘 빨아들이지 않아요."],
      i=>pair(tin("green"),slab("sample",110,170,135,i===0?20:6,["teal","white","steel"][i]),"종이용 풀",["유리","종이","비닐"][i])),
    slide("버티는 힘","붙인 폭을 두 배로 늘리면요?","판을 옆으로 당겨요. 1 cm²마다 3 N씩 고르게 버틴다고 해요. <b>힘</b>의 단위 N은 뉴턴이라고 읽어요.","겹친 넓이",1,10," cm²",4,
      n=>[["버티는 힘",3*n+" N",1],`3 × ${n} = <b>${3*n} N</b>이에요. 끝부터 들추면 힘이 한쪽에 몰려요.`],
      n=>{const B=[board(),slab("bond",110-11*n,n*22,100,8,"sun",22),slab("upper",220-22*n,220,100,20,"steel",30)];
        return {B,L:[above(B[2],3*n+" N")],W:[{p:[[B[2].x+120,0,58],[B[2].x+220,0,58]],tone:"solid acc thick",arrow:1,over:1}]};
      },"계산값은 실제 하중 기준으로 쓸 수 없어요."),
    select("안 붙는 면","먼지도 한 겹의 벽이에요","가루가 덮인 판에서는 풀이 먼지만 잡을 수 있어요. 또 일부 플라스틱은 깨끗해도 풀이 잘 퍼지지 않아요.","먼지",["있어요","없어요"],
      ["먼지가 떨어지면 풀도 함께 떨어져요.","바탕에 직접 닿아요. 재료 표시도 살펴봐요."],
      i=>({B:[board(),...(i?[]:seq(10,j=>dot("dust"+j,j*21-95,0,22,"dark"))),slab("strip",0,220,80,8,"sun",i?22:31)]})),
    select("떼는 메모","작은 점들로 살짝 잡아요","붙였다 떼는 메모지 중에는 말랑한 <b>점착제</b> 알갱이가 있는 것도 있어요. 닿는 곳이 드문드문해요.","메모 끝",["붙이기","들기"],
      ["작은 점들이 종이를 잡아요.","끝에서부터 점들이 차례로 떨어져요."],
      i=>{const edge=i?25:105;return {B:[board(),...seq(8,j=>dot("gum"+j,j*26-91,0,23+Math.max(0,j*26-91-edge),"sun",6)),
        slab("note",(edge-105)/2,edge+105,86,4,"sun",29),...(i?[rod("tip",[25,31],[105,111],{width:4,y:-43,t:86,tone:"sun"})]:[])]};})
  ]);

  const cloud=(n,m="sun",spread=1)=>seq(n,j=>dot("air"+j,((j*73)%251-125)*spread,(j*37)%100-50,45+j*29%120,m,7));
  const air=(n,open)=>{
    const frame=[-1,1].map((k,i)=>slab("post"+i,185,10,10,190,"navy",0,68*k));
    return {B:[slab("floor",0,390,164,8,"steel"),...frame,slab("rail",185,10,146,10,"navy",190),
      slab("glass",185,6,126,183,"teal",6,open?-128:0),...cloud(n)],
      W:open?[{p:[[-160,0,95],[295,0,95]],tone:"solid acc",arrow:1,flow:go2(2),over:1}]:[]};
  };
  const PAINT=lesson("paint","페인트가 마르는 길","통 안의 액체가 벽에 남는 막이 되기까지 살펴봐요.","안료 수지 용매 수성 유성 건조 환기 덧칠 면적",[
    select("세 재료","색 알갱이를 잡는 풀이 있어요","고운 가루인 <b>안료</b>가 색을 내요. 풀 같은 수지는 막을 만들고, 물이나 용매는 칠을 펴 바르기 쉽게 해요.","재료",["안료","수지","용매"],
      ["마른 막에 색 알갱이가 남아요.","안료가 벽에서 떨어지지 않게 잡아요.","마르는 동안 공기 중으로 날아가요."],
      i=>{const a=tin("teal"),b=slab("film",115,158,94,i===1?30:8,"teal");
        return {B:[a,b,...(i===1?[]:seq(8,j=>dot("grain"+j,58+j*16,0,9+(i===2?48+j%3*28:0),i?"acc":"sun",7)))],L:[under(a,"페인트"),under(b,["색 가루","막","날아가는 입자"][i])]};}),
    select("수성과 유성","어떤 액체에 섞여 있나요?","<b>수성</b>은 주로 물에 수지를 녹이거나 작은 입자로 흩어 놓아요. 유성 제품에는 유기 용매를 쓰는 경우가 많아요.","종류",["수성","유성"],
      ["물에 섞여 있어도 다른 성분이 날아갈 수 있어요.","붓을 씻는 방법도 제품 표시를 확인해요."],
      i=>pair(tin(i?"card":"acc"),drop(62,48,{oil:i},110),"칠하기 전",i?"유기 용매 예":"물")),
    slide("시간표","겉이 말라도 속은 달라요","한 시간마다 물 한 몫이 빠지는 가상 시간표예요. 네 시간이 지나면 겉이 마르고 여덟 시간에 속까지 마른다고 해요.","지난 시간",0,8,"시간",3,
      n=>[["남은 물",8-n+"몫",1],n<4?"겉과 속에 물이 남아 있어요.":n<8?"겉은 말랐지만 속에 물이 남았어요.":"모형에서 물이 다 빠졌어요."],
      n=>film(40-4*n,8-n),"실제 시간은 제품과 날씨에 따라 달라요."),
    select("두께","두꺼운 칠 속에 물이 갇혀요","젖은 수건을 접어 두면 속이 늦게 말라요. 칠도 두꺼우면 안쪽 물이나 용매가 표면까지 나올 길이 길어져요.","한 번에 바른 두께",["얇게","두껍게"],
      ["속에서 표면까지 길이 짧아요.","겉만 먼저 말라 주름이 생길 수 있어요."],
      i=>{const h=i?79:16;return {B:[board(),slab("film",0,230,100,h,"teal",22)],W:[{p:[[0,51,23],[0,51,22+h]],arrow:1,over:1,tone:"solid thick sun"}]};}),
    select("공기 바꾸기","날아간 용매는 어디로 갈까요?","막에서 빠져나온 성분은 방 안에 쌓일 수 있어요. <b>환기</b>로 실내 공기를 바깥 공기와 바꿔요.","공기 흐름",["막힘","통함"],
      ["새로 나온 입자가 방 안에 더해져요.","화살표를 따라 일부가 밖으로 나가요."],i=>air(i?6:20,i),"냄새만으로 안전을 판단할 수 없어요."),
    select("덧칠 순서","두 번째 칠은 언제 할까요?","바탕을 손질하고 첫 칠을 해요. 포장에 적힌 <b>덧칠 시간</b>은 다음 막을 올릴 수 있는 때예요.","작업 순서",["바탕 정리","첫 칠","덧칠"],
      ["먼지를 없애고 바탕을 말려요.","정해진 두께로 고르게 칠하고 기다려요.","표시된 시간과 조건을 확인한 뒤 한 겹 더 칠해요."],
      i=>({B:[board(),...seq(i,j=>slab("coat"+j,0,240,110,10,j?"acc":"teal",22+10*j))]})),
    slide("한 통의 넓이","덧칠하면 몇 제곱미터일까요?","한 통에 3 L, 1 L로 한 번에 8 m²를 칠한다고 해요. <b>전체 넓이</b>를 같은 벽에 칠할 횟수로 나눠요.","칠할 횟수",1,4,"번",2,
      n=>[["벽 넓이",24/n+" m²",1],`3 × 8 ÷ ${n} = <b>${24/n} m²</b>예요. 한 칸은 1 m²예요.`],
      n=>({B:[tin("teal",-205),...seq(24/n,j=>slab("tile"+j,6+37*Math.floor(j/6),35,30,6*n,"teal",0,(j%6-2.5)*32))],V:[[160,100,0]]}),"거친 벽이나 붓에 남는 양은 뺐어요.")
  ]);

  const WATERPROOF=lesson("waterproof","물을 튕겨 내는 표면","빗방울의 옆모습에서 옷감의 성질을 읽어요.","접촉각 연잎 발수 방수 투습 발유",[
    slide("접촉각","물방울 안쪽의 각을 재요","납작한 렌즈처럼 퍼질수록 <b>접촉각</b>이 작아요. 바닥과 가장자리의 접선 사이를 물 쪽에서 재요. 밑면 반지름은 6칸이에요.","높이",2,12,"칸",6,
      n=>[["접촉각",angle(6,n)+"°",1],`원호로 그리면 약 ${angle(6,n)}°예요. 높이가 반지름과 같으면 90°예요.`],
      n=>solo(drop(54,n*9,{guide:1}),"반지름 6칸"),"높이 ÷ 반지름의 역탄젠트에 2를 곱해요."),
    select("연잎","작은 돌기 사이에 공기가 숨어요","연잎의 왁스는 물에 잘 젖지 않아요. 미세한 돌기 사이에 공기까지 갇히면 물과 잎이 직접 닿는 곳이 줄어요.","확대할 표면",["평평한 왁스","연잎 돌기"],
      ["물방울 바닥이 왁스에 이어져 닿아요.","물방울이 돌기 끝에 걸쳐 쉽게 굴러갈 수 있어요."],
      i=>solo(drop(i?29:56,i?112:76,{m:"green",bumps:i}),i?"공기층":"왁스")),
    select("겉과 속","빗방울이 맺혀도 샐 수 있어요","<b>발수</b>는 겉이 물에 잘 젖지 않는 성질이에요. 방수는 물이 안으로 통과하는 걸 막는 기능이에요.","옷감 단면",["발수만","방수막 추가"],
      ["실 사이가 벌어지면 물이 들어갈 수 있어요.","이어진 막이 틈 아래를 받쳐 줘요."],
      i=>({B:[...seq(6,j=>slab("yarn"+j,j*40-100,30,116,16,"green",65)),...(i?[slab("seal",0,240,116,8,"navy",55)]:[]),dot("rain",0,0,i?83:8,"acc",18)]})),
    select("숨 쉬는 옷","땀이 수증기로 빠져나가요","작은 구멍이 있는 방수막을 봐요. 물에 잘 젖지 않는 좁은 통로는 빗물이 밀고 들어오기 어렵지만 수증기는 지날 수 있어요.","살펴볼 것",["빗물","수증기"],
      ["압력이 충분히 크면 물도 들어갈 수 있어요.","안쪽 수증기가 더 많을 때 밖으로 이동할 수 있어요."],
      i=>({B:[...seq(7,j=>slab("pore"+j,j*36-108,25,110,22,"teal",65)),...(i?seq(6,j=>dot("v"+j,18,0,12+j*26,"acc",4)):[dot("rain",18,0,88,"acc",34)])],
        W:i?[{p:[[18,60,0],[18,60,165]],arrow:1,tone:"solid acc",over:1}]:[]})),
    select("기름방울","물과 기름을 따로 살펴요","물을 튕기는 앞치마에도 기름 자국이 남을 수 있어요. 기름까지 잘 퍼지지 않게 하려면 <b>발유</b> 성능도 필요해요.","겉면 처리",["발수","발수와 발유"],
      ["이 천에서는 기름만 넓게 퍼져요.","두 액체가 다 둥글게 맺혀요."],
      i=>pair(drop(46,91,{},-145),drop(i?51:82,i?79:21,{oil:1},145,"oil"),"물","기름")),
    select("각 읽기","빨간 선 사이의 각은 얼마일까요?","밑면을 따라 오른쪽으로 가는 선에서 출발해요. 물방울 안쪽으로 돌아 비스듬한 선까지 가면 직각을 지날까요?","접촉각",["60°","90°","120°"],
      ["작은 바깥쪽 각을 읽었어요. 물 안쪽을 봐요.","접선이 수직을 지나 왼쪽까지 기울었어요.","맞아요. 직각보다 30° 더 벌어졌어요."],
      i=>solo(drop(54,54*Math.sqrt(3),{guide:1}),i<0?"물 안쪽":i===2?"120° · 맞아요":"다시 살펴봐요"),"",-1),
    slide("오래 쓴 옷","소매부터 젖는 까닭이 있어요","자주 스치는 소매는 표면 처리가 닳기 쉬워요. 물방울이 더 퍼진 모습으로 변화를 살펴봐요.","마모 단계",0,4,"",2,
      n=>[["모형의 접촉각",angle(44+n*10,100-17*n)+"°",1],n?"각이 처음보다 작아졌어요. 안쪽 방수막 상태는 따로 봐요.":"겉면에서 물방울이 둥글게 맺혀요."],
      n=>solo(drop(44+n*10,100-17*n,{guide:1}),"소매 겉면"),"옷의 세탁 표시도 확인해요.")
  ]);

  const nose=(n,level)=>{
    const person=part("person","nose",185,0,{h:120,w:70,d:70,m:"teal"});
    return {B:[tin("violet",-190),person,...cloud(n,"sun",level)],L:[under(person,"코"),under(tin("violet",-190),"냄새의 근원")]};
  };
  const DEODOR=lesson("deodor","냄새가 사라지는 까닭","향을 더할 때와 공기를 바꿀 때 무엇이 달라질까요?","흡착 활성탄 표면적 방향제 제습 환기 후각 적응",[
    select("코까지","보이지 않는 입자가 찾아와요","꽃향기처럼 공기 중으로 나온 분자가 코 안에 들어와요. 맞는 분자를 알아보는 <b>후각 수용체</b>가 뇌로 가는 신호를 만들게 해요.","분자의 위치",["통 근처","공기 중","코 근처"],
      ["표면을 떠난 분자가 있어요.","이리저리 움직이고 공기에 실려 가요.","숨을 들이쉴 때 일부가 코에 닿아요."],
      i=>{const a=nose(8,i===1?1:.2);a.B.slice(2).forEach(b=>b.x+=(i-1)*132);return a;}),
    slide("숯의 구멍","구멍 속 벽도 넓이에 넣어요","스펀지 같은 숯의 안쪽 벽에 분자가 달라붙는 일을 <b>흡착</b>이라고 해요. 겉넓이 6 m²에 구멍 하나당 안쪽 벽 2 m²를 더해요.","구멍 수",1,20,"개",10,
      n=>[["전체 표면적",6+2*n+" m²",1],`6 + 2 × ${n} = <b>${6+2*n} m²</b>예요. 분자가 붙을 자리가 늘어요.`],
      n=>solo(carbon(n),"구멍 "+n+"개"),"입구를 뺀 겉넓이를 고정한 가상 모형이에요."),
    select("향과 흡착","향이 나면 냄새가 사라졌을까요?","방향제는 다른 향으로 냄새를 가릴 수 있어요. 숯은 일부 냄새 분자를 붙잡아 공기 중에 떠 있는 양을 줄여요.","방법",["향 더하기","숯에 붙이기"],
      ["파란 점은 향이에요. 노란 냄새 분자는 여덟 개 그대로예요.","여덟 개 중 다섯 개가 숯에 붙고 세 개가 떠 있어요."],
      i=>({B:[i?carbon(15,5,-170):tin("violet"),...cloud(i?3:8).map(b=>({...b,x:b.x+95})),...(i?[]:cloud(8,"acc").map(b=>({...b,id:"scent"+b.id,x:b.x+66,z:b.z+32,tone:"acc"}))) ]}),"숯도 붙을 자리가 차면 효과가 줄어요."),
    slide("향의 이동","바람을 타면 얼마나 갈까요?","커튼을 흔드는 바람이 향도 옮겨요. 초속 0.2 m인 일정한 바람을 따라가는 향의 중심을 살펴봐요.","지난 시간",0,10,"초",5,
      n=>[["이동 거리",num1(.2*n)+" m",1],`0.2 × ${n} = ${num1(.2*n)} m예요. 바람이 없어도 분자는 조금씩 흩어져요.`],
      n=>({B:[tin("violet",-190),...cloud(12,"acc",n*.05).map(b=>({...b,x:b.x-190+35*n,z:b.z+70}))],V:[[250,0,0],[-240,0,240]]}),"방 안의 바람은 방향과 속도가 바뀌어요."),
    select("제습제","통 아래에 물이 왜 고일까요?","염화 칼슘 알갱이는 공기 중 수분을 끌어들여요. 물을 충분히 흡수하면 그 물에 스스로 녹아 진한 용액이 돼요.","통 안",["처음","수분 흡수 뒤"],
      ["위 칸에 알갱이가 쌓여 있어요.","아래 칸에 모인 액체에는 염화 칼슘도 녹아 있어요."],
      i=>({B:[slab("tray",0,180,106,8,"steel",70),...seq(i?3:14,j=>dot("salt"+j,j%7*23-69,Math.floor(j/7)*30-15,78,"",10)),slab("pool",0,180,106,i?50:5,i?"acc":"steel")]}),"통을 뜯거나 액체를 만지지 않아요."),
    slide("환기","공기를 반씩 바꾸면요?","냄새의 원인을 치운 뒤 깨끗한 공기로 매번 절반씩 바꿔요. 잘 섞인 방에서는 <b>농도</b>도 그때마다 반이 돼요.","교환 횟수",0,5,"번",2,
      n=>[["남은 분자",32/2**n+"개",1],`32개 중 ${32/2**n}개가 남아요. 처음 농도의 <b>${100/2**n}%</b>예요.`],
      n=>air(32/2**n,n>0),"향으로 가리기보다 원인을 치우고 환기해요."),
    select("익숙한 코","같은 방인데 덜 느껴져요","시계 소리에 익숙해지듯 같은 냄새를 계속 맡으면 덜 느낄 수 있어요. 이런 변화를 <b>후각 적응</b>이라고 해요.","시간",["들어올 때","한참 뒤"],
      ["처음엔 냄새가 뚜렷해요.","분자 수가 같아도 느끼는 세기는 줄 수 있어요."],
      i=>{const a=nose(12,1);a.B.push(slab("signal",273,46,46,i?32:146,"sun"));a.L.push(above(a.B.at(-1),"느낀 세기"));return a;},"냄새가 약해져도 안전하다는 뜻은 아니에요.")
  ]);
  return {GLUE,PAINT,WATERPROOF,DEODOR};
})();
