"use strict";

SIZE.lifechem2Bottle=[96,96,182];
ART.lifechem2Bottle=(w,d,h,o)=>{
  const a=w/2,b=d/2,m=mat(o,"teal");
  let s=cyl(a,b,0,a,h*.68,m)+cyl(a,b,h*.68,a*.8,h*.09,m)
    +cyl(a,b,h*.77,a*.34,h*.1,m)+cyl(a,b,h*.87,a*.43,h*.13,MAT.sun);
  for(let i=1;i<5;i++) s+=disc(a,b,i*h*.12,a,"none",'class="k"');
  if(o.full) s+=cyl(a,b,2,a,h*.22,MAT.violet);
  if(o.text) s+=cyl(a,b,h*.27,a+1,h*.29,MAT.white)+word(o.text,"S",a*1.68,b*1.68,h*.42,18,MAT.navy[2]);
  return s;
};

SIZE.lifechem2Fabric=[196,152,12];
ART.lifechem2Fabric=(w,d,h,o)=>{
  const m=mat(o,"teal"),u=w/10,v=d/8;
  let s="";
  for(let i=0;i<10;i++){
    const a=(i+.5)*u;
    if(o.knit){
      for(let j=0;j<8;j++){
        const b=j*v;
        s+=line([[a-u*.33,b+v,h],[a,b,h],[a+u*.33,b+v,h]],m[j%2+1],6);
      }
    }else s+=line([[a,0,h],[a,d,h]],m[2],8);
  }
  if(!o.knit) for(let j=0;j<8;j++){
    const b=(j+.5)*v;
    s+=line([[0,b,h],[w,b,h]],m[0],9);
    for(let i=j%2;i<10;i+=2) s+=line([[(i+.5)*u,b-5,h],[(i+.5)*u,b+5,h]],m[2],8);
  }
  for(let i=0;i<(o.wet||0);i++) s+=disc(w/2+(i%3-1)*26,d/2+(Math.floor(i/3)-1)*25,h,11,"#4298ec",NOL);
  if(o.spark) s+=ico("bolt","S",w/2,d/2,h+30,64,"#a45b12",1.5,"#ffda55");
  return s;
};

SIZE.lifechem2Foam=[210,108,112];
ART.lifechem2Foam=(w,d,h,o)=>{
  const n=o.cols||6,u=w/n,v=h/3,r=Math.min(u,v)*.36;
  let s=cube(0,0,0,w,d,h,mat(o,"sun"));
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++){
      const a=(i+.5)*u,b=(j+.5)*v;
      if(i*3+j>=(o.cells??n*3)) continue;
      const color=j<(o.water||0)?"#4498dd":"#fff9e8";
      if(o.open){
        if(i) s+=line([[a-u,d,b],[a,d,b]],color,r*.8);
        s+=line([[a,d,b],[a,d,j===2?h:b+v]],color,r*.8);
      }
      const ring=scale=>seq(24,k=>[a+r*scale*Math.cos(k*Math.PI/12),d,b+r*scale*Math.sin(k*Math.PI/12)]);
      s+=pg(ring(1),"#b37b3c",NOL)+pg(ring(.83),color,NOL);
      if(o.open&&j===2) s+=disc(a,d*.8,h,r*.76,color);
    }
  }
  return s;
};

const [PLASTICS,FIBER,RUBBER,FOAM,RECYCLE_]=(()=>{
  // 각 단계는 자기 조작값을 따로 기억해요.
  function explore(n,h,body,label,options,explain,draw,r="",legend){
    const field="lc"+n, slide=!Array.isArray(options);
    const value=S=>S[field]??(slide?options.start??options.min:0);
    const showValue=v=>slide?v+options.unit:options[v];
    return {n,h,k:"직접 해보기",b:"<p>"+body+"</p>",r,legend,
      hud:S=>[[label,showValue(value(S)),1]],
      c:S=>{
        const v=value(S),{min,max,unit}=options;
        const input=slide?range(label,field,v,min,max,1,showValue(v),min+unit,max+unit):picks(label,field,options,v);
        return ctl(input)+"<p>"+(typeof explain==="function"?explain(v):explain[v])+"</p>";
      },scene:S=>draw(value(S))};
  }
  function lesson(id,title,sub,key,steps,legend="그림은 구조와 변화를 단순하게 나타낸 모형이에요."){
    return {id,title,sub,key,steps,legend,init:()=>({step:0}),enter(){},acts:{},
      goals:[0,2,4,6].map(i=>[steps[i].n,i]),hud:S=>steps[S.step].hud(S)};
  }
  const one=(b,t)=>({B:[b],L:[under(b,t)]});
  const bottle=(text,x=0,o={})=>part("lifechem2Bottle","bottle",x,0,{text,...o});
  const cloth=(o={},x=0,id="cloth")=>part("lifechem2Fabric",id,x,0,o);
  const foam=o=>part("lifechem2Foam","foam",0,0,o);
  const block=(id,x,w,d,h,m)=>part("bar",id,x,0,{w,d,h,m});
  const bead=(id,x,y,z,tone,size=22)=>({id,x:x-size/2,y:y-size/2,z,w:size,d:size,h:13,tone,...CYL});
  // 사슬 구간을 잇고, 끊긴 자리에서는 간격을 벌려요.
  function strands(count,rows,dx,bend,ties=0,breaks=0,gap=88,shift=0){
    const B=[],W=[],id=(j,i)=>"s"+j+"_"+i;
    for(let j=0;j<rows;j++){
      for(let i=0;i<count;i++){
        const group=Math.floor(i*(breaks+1)/count);
        const x=(i-(count-1)/2)*dx+(group-breaks/2)*32+(j-.5)*shift;
        const y=(j-(rows-1)/2)*gap+(i%2-.5)*bend;
        B.push(bead(id(j,i),x,y,12,j?"acc":"sun"));
        if(i&&group===Math.floor((i-1)*(breaks+1)/count)) W.push({from:id(j,i-1),to:id(j,i),tone:"solid thick"});
      }
    }
    for(let i=0;i<ties;i++){
      const k=[4,2,6,0,8][i];
      W.push({from:id(0,k),to:id(1,k),tone:"bad thick"});
    }
    return {B,W,V:[[-260,0,0],[260,0,60]]};
  }
  more(KEEP["polymer"],{goals:[["길이와 엉킴",0],["곁가지와 밀도",1]],steps:[
    explore("길이와 힘","긴 실은 왜 잘 안 빠질까요?",
      "짧은 국수보다 긴 국수가 서로 잘 얽혀요. 작은 분자가 이어지는 <b>중합</b>은 유기 화학 앱에서 더 다뤄요.",
      "한 줄의 구슬",{min:3,max:13,unit:"개",start:7},
      v=>"두 줄에 구슬이 "+2*v+"개예요. 같은 재질이라면 긴 사슬끼리 더 얽혀 잡아당겨도 잘 빠지지 않아요.",
      v=>{
        const s=strands(v,2,35,0);
        s.B.forEach((b,k)=>{
          const i=k%v,side=k<v?1:-1,t=(i-(v-1)/2)*18;
          const bend=side*48*Math.cos((i+.5)*Math.PI/4);
          b.x=t+bend-11;
          b.y=-t+bend-11;
          b.z=36+side*18*Math.sin((i+.5)*Math.PI/4);
        });
        return s;
      },
      "잡아당겨 끊는 힘과 눌렀을 때의 단단함은 달라요. 단단함에는 사슬이 얼마나 촘촘히 모였는지도 중요해요.",SIM),
    explore("곁가지","나란히 얼마나 붙을까요?",
      "빗살이 옆으로 튀어나온 빗 두 개를 생각해 봐요. 폴리에틸렌 사슬에도 <b>곁가지</b>가 달릴 수 있어요.",
      "곁가지",["없음","짧음","길음"],
      ["곧은 부분끼리 가깝게 모여 단단해지기 쉬워요.","가지가 사이에 끼어 간격이 벌어져요.","이 그림에서는 긴 가지가 두 줄을 더 멀리 떼어 놔요."],
      v=>{
        const g=42+v*56,s=strands(9,2,48,0,0,0,g);
        if(v) for(let i=1;i<8;i++){
          const j=i%2;
          for(let k=1;k<=v;k++){
            const name="b"+i+k;
            s.B.push(bead(name,(i-4)*48,(j?1:-1)*(g/2-29*k),12,j?"acc":"sun",18));
            s.W.push({from:k===1?"s"+j+"_"+i:"b"+i+(k-1),to:name,tone:"solid thick"});
          }
        }
        return s;
      },"짧은 가지가 많은 폴리에틸렌은 보통 촘촘히 쌓인 부분이 적어 밀도가 낮고 잘 휘어요.")
  ]});

  const codes=["1 PET","2 HDPE","5 PP"];
  function lunch(text,m="teal"){
    const b=block("tub",0,154,104,68,m),lid=block("cover",0,164,114,13,"navy");
    return {B:[b,{...lid,z:68}],L:[under(b,text)]};
  }
  const film=v=>block("film",0,65*v,116,48/v,"teal");
  const plastics=lesson("plastics","플라스틱 종류 읽기","병 바닥부터 도시락 뚜껑까지 표시를 읽어 봐요.","PET HDPE PP 필름 식품용 열가소성",[
    explore("바닥 숫자","숫자는 재료의 이름표예요",
      "도서관 책등에 분류 번호가 있듯이 플라스틱에도 <b>재질 코드</b>가 있어요. 숫자가 클수록 좋은 걸까요?",
      "재질 코드",codes,["PET는 폴리에틸렌 테레프탈레이트예요.","HDPE는 밀도가 높은 폴리에틸렌이에요.","PP는 폴리프로필렌이에요."],
      v=>v===2?lunch(codes[v]):one(bottle(codes[v],0,{m:v?"white":"teal"}),v?"세제통 예":"음료병 예"),
      "번호는 품질 순위도, 우리 동네에서 수거한다는 보증도 아니에요.","숫자는 재질을 구별하는 코드예요."),
    explore("쓰임새","같은 플라스틱도 모양이 달라요",
      "병은 세워 두고 봉지는 접어서 보관해요. 재료와 두께를 함께 바꾸면 쓰임새가 달라져요.",
      "물건",["생수병","비닐봉지","도시락 통"],
      ["속이 잘 보이는 PET 병을 많이 써요.","얇게 편 폴리에틸렌은 가볍게 접혀요.","PP로 만든 통은 가볍고 잘 깨지지 않아요."],
      v=>v===0?one(bottle("PET"),"단단한 몸통"):v===2?lunch("PP","green"):one(prism("bag",[[-90,0],[90,0],[90,190],[54,190],[54,136],[-54,136],[-54,190],[-90,190]],{t:6,tone:"acc"}),"얇은 봉지"),
      "비닐봉지라는 이름만으로 재질을 정할 수는 없어요. 실제 표시를 읽어 보세요."),
    explore("틀에 넣기","다시 데우면 흐를까요?",
      "초콜릿은 녹여 다시 틀에 부을 수 있지만 달걀은 익으면 굳어요. 플라스틱도 열에 반응하는 방식이 달라요.",
      "공장 공정",["데우기 전","열가소성 가열","열경화성 경화"],
      ["아직 사슬 사이에 다리가 없어요.","사슬이 미끄러져 새 틀에 맞게 흐를 수 있어요.","열로 굳히는 수지에 다리가 생겨 다시 녹이기 어려워요."],
      v=>strands(9,2,43,12,v===2?5:0,0,92,v===1?104:0),
      "집에서 플라스틱을 직접 가열하지 마세요. 지나치게 뜨거워지면 분해될 수 있어요."),
    explore("빛의 길","왜 뿌옇게 보일까요?",
      "안개 속에서 불빛이 퍼지듯 재료 안에서도 빛이 여러 방향으로 흩어져요. 이를 <b>산란</b>이라고 해요.",
      "판의 모습",["투명","뿌연 반투명"],
      ["빛이 거의 나란히 나와 뒤의 모습이 또렷해요.","작은 영역들의 경계에서 빛이 흩어져 윤곽이 흐려져요."],
      v=>({B:[block("sheet",0,24,130,140,v?"steel":"teal")],
        W:seq(3,i=>({p:[[-218,0,45+i*24],[0,0,45+i*24],[218,0,45+i*24+v*(i-1)*45]],tone:"sun thick",arrow:1,over:1,flow:go2(2)}))})),
    explore("재료 고르기","둘둘 말아 둘 포장이 필요해요",
      "긴 꽃다발을 감싸고 남은 포장재는 다시 말아 두려고 해요. 어떤 모양이 가장 알맞을까요?",
      "포장재",["두꺼운 통","얇은 필름","딱딱한 병"],
      ["두꺼운 벽이 잘 휘지 않아요.","맞아요. 얇게 펴면 작은 힘으로도 휘어요.","병은 모양을 유지해서 감싸기 어려워요."],
      v=>v===0?lunch("통"):v===1?one(film(5),"필름"):one(bottle("PET"),"병")),
    explore("필름 두께","같은 양을 넓게 펴면?",
      "반죽을 밀면 얇아지죠. 두께 120 μm인 필름을 폭은 그대로 두고 길이만 늘려 봐요. 부피는 같아요.",
      "길이 배율",{min:1,max:6,unit:"배",start:2},
      v=>"두께는 120 ÷ "+v+" = <b>"+120/v+" μm</b>예요.",
      v=>({...one(film(v),120/v+" μm"),V:[[-210,0,0],[210,0,50]]}),
      "1,000 μm는 1 mm예요. 두께 차이를 보기 쉽게 옆면을 높여 그렸어요.",SIM),
    explore("식품 표시","음식을 데워도 될까요?",
      "같은 PP 통이라도 사용 조건은 달라요. 음식을 담는 용도와 전자레인지에 넣는 용도를 따로 확인해요.",
      "확인한 표시",["PP만","식품용만","식품용 + 전자레인지용"],
      ["재료만 알아요. 식품용인지 먼저 확인해요.","음식을 담을 수 있지만 전자레인지 사용 여부는 더 확인해요.","표시된 시간과 온도, 뚜껑 사용법을 지켜요."],
      v=>lunch(["PP","식품용","전자레인지용"][v],["steel","teal","green"][v]),
      "몸통과 뚜껑의 사용 조건이 다를 수 있어요. 표시가 불분명하면 가열하지 않아요.")
  ]);

  const fiber=lesson("fiber","옷감은 무엇으로 만들까","옷의 꼬리표에서 실의 출발점과 세탁법을 찾아봐요.","섬유 면 양모 견 나일론 폴리에스터 흡습 정전기 수축",[
    explore("자연의 실","솜털과 고치가 옷이 돼요",
      "밧줄을 풀면 가는 줄이 나오듯 실을 풀면 가느다란 가닥이 보여요. 이 가닥을 <b>섬유</b>라고 해요.",
      "천연 섬유",["면","양모","비단"],
      ["목화씨를 감싼 솜털을 모아 꼬아요. 주성분은 셀룰로스예요.","양의 털을 모아 실을 만들어요. 털은 단백질로 돼 있어요.","누에고치에서 긴 단백질 실을 뽑아 비단을 짜요."],
      v=>one(cloth({m:["white","card","violet"][v],knit:v===1}),["목화에서","양털에서","고치에서"][v])),
    explore("뽑아낸 실","국수처럼 가늘게 뽑아요",
      "작은 구멍으로 고분자를 밀어내 굳히면 긴 <b>합성 섬유</b>가 돼요. 가닥을 모아 실로 감아요.",
      "실 종류",["나일론","폴리에스터"],
      ["마찰에 잘 견디는 나일론은 가방 천에도 써요.","섬유 속에 물을 적게 머금는 폴리에스터는 운동복에도 써요."],
      v=>{
        const a=block("die",-152,48,104,88,"navy"),b=cloth({m:v?"teal":"violet"},100);
        return {B:[a,b],W:seq(5,i=>({p:[[-128,i*18-36,48],[0,i*18-36,12]],tone:"sun",flow:go2(2)})),L:[above(a,"실 뽑기"),under(b,"천으로 짜기")]};
      }),
    explore("짜기와 뜨기","실이 만나는 자리를 봐요",
      "바구니처럼 교차시킬 수도 있고 고리를 잇듯 만들 수도 있어요. 같은 실로도 늘어나는 정도가 달라져요.",
      "만드는 법",["짜기","뜨기"],
      ["직물은 세로실과 가로실이 위아래로 번갈아 지나가요.","편물은 고리가 이어져 있어 고리 모양이 바뀌며 잘 늘어나요."],
      v=>one(cloth({knit:v,w:196+v*48}),v?"이어진 코":"가로실과 세로실")),
    explore("땀과 물","어느 쪽에 물이 더 남을까요?",
      "같은 무게의 섬유를 같은 습도에 두었어요. 파란 점은 섬유 안에 머금은 수분을 나타내요.",
      "주변 공기",["건조","습함"],
      ["건조할 때는 양쪽 다 머금은 수분이 적어요.","면은 물과 잘 끌어당겨 폴리에스터보다 수분을 많이 머금어요."],
      v=>{
        const a=cloth({wet:v?9:2,m:"card"},-148),b=cloth({wet:v?2:0},144,"poly");
        return {B:[a,b],L:[under(a,"면"),under(b,"폴리에스터")]};
      },"점은 양의 차이를 보여 주는 예예요. 섬유 사이의 틈으로 땀이 퍼지는 속도는 짜임에도 달려요.",EX),
    explore("정전기","스웨터를 벗을 때 찌릿해요",
      "서로 다른 옷감이 닿았다 떨어지며 전하가 옮겨 가요. 남은 전하가 쌓이면 <b>정전기</b>를 느껴요.",
      "옷감 상태",["맞닿음","건조한 채 분리","습한 채 분리"],
      ["두 옷감의 표면이 닿아 있어요.","수분이 적은 합성 섬유에 전하가 오래 남기 쉬워요.","표면의 수분을 따라 전하가 더 쉽게 빠져나가요."],
      v=>({B:[cloth({knit:1,m:"violet",spark:v===1,wet:v===2?4:0},v?-130:0),{...cloth({m:"card"},v?130:0,"other"),z:v?80:13}]})),
    explore("세탁 후 길이","소매가 얼마나 짧아졌나요?",
      "팽팽하게 짠 면이 물에 젖으면 실이 부풀고 짜임이 느슨해지며 길이가 줄 수 있어요. 처음 길이는 60 cm예요.",
      "줄어든 비율",{min:0,max:10,unit:"%",start:5},
      v=>"60 × "+v+" ÷ 100 = "+num1(.6*v)+" cm 줄어 <b>"+num1(60-.6*v)+" cm</b>가 돼요.",
      v=>{const w=300-3*v;return {B:[part("pad","base",0,0,{w:310,d:166}),{...cloth({w},(w-300)/2),z:11}],L:[{id:"len",x:0,y:0,z:155,dy:0,text:num1(w/5)+" cm"}]};},
      "수축률은 예시예요. 양모는 젖은 채 마찰을 받으면 표면 비늘이 서로 걸려 줄기도 해요.",SIM),
    explore("기능성 옷","땀이 옆으로 퍼지면?",
      "휴지 끝에 물이 번지듯 실 사이의 좁은 틈으로 땀이 움직여요. 이런 움직임을 <b>모세관 현상</b>이라고 해요.",
      "같은 양의 땀",["한곳에 모임","넓게 퍼짐"],
      ["물방울이 뭉치면 공기에 닿는 면이 좁아요.","가느다란 통로를 따라 넓게 퍼지면 증발하기 쉬워요."],
      v=>({B:[cloth({knit:1}),...seq(9,i=>bead("drop"+i,(i%3-1)*(v?54:17),(Math.floor(i/3)-1)*(v?40:17),14,"acc",16))]}),
      "운동복은 섬유 속으로 물을 적게 흡수하면서도 실 사이로는 땀을 잘 옮기도록 만들 수 있어요.")
  ]);

  // 지그재그 한 구간은 길이 52를 유지해요.
  const stretch=dx=>strands(9,1,dx,Math.sqrt(52**2-dx**2));
  function tire(cracks){
    const B=[{id:"wheel",x:-100,y:-32,z:0,w:200,d:64,h:200,...WHEEL,tone:"dark"},
      {id:"rim",x:-54,y:32,z:46,w:108,d:6,h:108,...WHEEL,tone:"thin"},
      {id:"hub",x:-24,y:38,z:76,w:48,d:7,h:48,...WHEEL,tone:"acc"}];
    const W=seq(cracks,i=>({p:[60,74,78,96].map((r,j)=>{
      const a=i*1.1+(j%2)*.1;return [r*Math.cos(a),34,100+r*Math.sin(a)];
    }),tone:"bad thick",over:1}));
    return {B,W};
  }
  const rubber=lesson("rubber","늘어났다 돌아오는 힘","고무 속 그물을 당겼다 놓으며 힘을 비교해요.","탄성 가교 고무 타이어 복원력 노화",[
    explore("구불구불","사슬이 접힌 채로 있는 까닭은?",
      "주머니에 넣은 줄처럼 고무 사슬도 이리저리 휘어요. 곧게 뻗는 모양보다 굽은 모양의 가짓수가 훨씬 많아요.",
      "사슬 모습",["접힌 모습","조금 펴진 모습"],
      ["양 끝이 가까워도 사슬 자체는 길어요.","굽은 곳의 각도가 달라져 양 끝이 멀어졌어요."],v=>stretch(21+v*10)),
    explore("당겼다 놓기","구슬 수가 변하나요?",
      "양 끝을 잡아당겼다가 다시 놓아 봐요. 사슬이 펴지면서 취할 수 있는 모양이 줄어요.",
      "당긴 정도",{min:0,max:10,unit:"칸",start:6},
      v=>v?"구슬은 여전히 9개예요. 손잡이를 0칸으로 돌려 놓아 보세요.":"힘을 빼니 다시 구불구불해졌어요.",
      v=>stretch(20+3*v)),
    explore("사슬 엮기","두 줄을 다리로 이어요",
      "그물의 매듭처럼 사슬을 서로 묶는 결합을 <b>가교</b>라고 해요. 빨간 다리를 늘려 보세요.",
      "연결 고리",{min:0,max:5,unit:"개",start:2},
      v=>!v?"두 줄이 따로 미끄러질 수 있어요.":v<4?"서로 붙잡아 당긴 뒤 원래 모양을 찾기 쉬워요.":"촘촘히 묶으면 더 뻣뻣해져 많이 늘리기 어려워요.",
      v=>strands(9,2,44,32,v,0,116,v?0:80),
      "다리를 많이 놓는다고 더 질겨지기만 하는 건 아니에요. 쓰임에 따라 알맞은 수가 달라요."),
    explore("바퀴와 지우개","잘 닳아야 쓸모가 있어요?",
      "바퀴는 오래 굴러야 하고 지우개는 연필 자국을 떼어 내야 해요. 섞는 재료와 엮는 정도를 달리해요.",
      "쓰임",["타이어","고무 지우개"],
      ["노면을 붙잡으면서도 쉽게 닳지 않아야 해요.","부드러운 표면이 흑연을 붙잡아 지우개 가루와 함께 떨어져요."],
      v=>v?{B:[block("eraser",0,156,72,54,"white"),...seq(7,i=>bead("dust"+i,110+i*14,i%2*38,0,"dark",10))]}:tire(0)),
    explore("추운 날","찬 고무가 뻣뻣해져요",
      "같은 힘으로 잠깐 당겨 봐요. 온도가 충분히 낮아지면 사슬의 일부가 움직이기 어려워져요.",
      "온도",["실온","아주 낮음"],
      ["사슬의 굽은 곳이 쉽게 펴져요.","움직임이 느려 같은 시간 동안 덜 늘어나요."],
      v=>stretch(v?23:44),"갑자기 딱딱해지는 온도는 고무 종류에 따라 달라요."),
    explore("돌아오는 힘","두 배 당기면 힘은 얼마나 될까요?",
      "조금 늘릴 때 1 cm마다 2 N씩 되당기는 고무줄을 가정해요. N은 힘의 단위인 뉴턴이에요.",
      "늘린 길이",{min:0,max:5,unit:" cm",start:2},
      v=>"되당기는 힘의 크기는 2 × "+v+" = <b>"+2*v+" N</b>이에요.",
      v=>{const s=stretch(21+v*5);if(v) for(const sign of [-1,1])s.W.push({p:[[sign*230,0,112],[sign*(230-32*v),0,112]],tone:"bad thick",arrow:1,over:1});return s;},
      "힘과 늘어난 길이가 비례한다고 본 예예요. 실제 고무줄은 크게 늘리면 이 관계에서 벗어나요.",SIM),
    explore("갈라진 고무","오래된 고무에 금이 가요",
      "햇빛과 공기 중 산소나 오존은 고무 사슬을 끊거나 더 엮이게 할 수 있어요. 이런 변화를 <b>노화</b>라고 해요.",
      "표면",["새것","작은 금","여러 갈래 금"],
      ["아직 눈에 띄는 금이 없어요.","유연함을 잃은 표면에 작은 틈이 보여요.","반복해서 휘면 틈이 자랄 수 있어요."],
      v=>tire([0,1,6][v]),"타이어에 갈라짐이 보이면 정비 전문가에게 점검을 받아요.")
  ]);

  function cushion(v,helmet=false){
    const h=[112,82,52][v],b=foam({h,cols:7});
    const load=helmet?prism("shell",seq(25,i=>[104*Math.cos(i*Math.PI/24),h+94*Math.sin(i*Math.PI/24)]),{t:110,y:-55,tone:"dark"})
      :{...part("pack","parcel",0,0,{w:140,d:92,h:94}),z:h+(v?0:72)};
    return {B:[b,load],L:[under(b,["눌리기 전","조금 눌림","많이 눌림"][v])],V:[[0,0,286]]};
  }
  const foams=lesson("foam","숨은 구멍의 쓸모","스펀지의 작은 방에서 물과 열의 길을 찾아봐요.","발포 기포 단열 열전도 스펀지 충격 헬멧",[
    explore("기포 만들기","빵처럼 부푼 플라스틱이에요",
      "빵 속에 기포가 남듯 플라스틱 안에도 기체가 든 작은 방을 만들 수 있어요. 이렇게 부풀리는 일을 <b>발포</b>라고 해요.",
      "생긴 기포",{min:0,max:18,unit:"개",start:6},
      v=>v?"재료 양이 같아도 기포가 차지하는 만큼 부피가 커져요.":"아직 기포가 없는 덩어리예요.",
      v=>({...one(foam({cells:v,h:54+4*v}),v+"개"),V:[[0,0,170]]}),"",EX),
    explore("열의 길","두껍게 감싸면 열이 덜 새요",
      "작은 방에 갇힌 공기는 열을 잘 전하지 않고 크게 돌기도 어려워요. 같은 넓이와 온도 차에서 두께를 바꿔 봐요.",
      "단열재 두께",{min:1,max:6,unit:" cm",start:2},
      v=>"1 cm에서 12 W라면 지금은 12 ÷ "+v+" = <b>"+num1(12/v)+" W</b>예요.",
      v=>{const b=foam({w:40*v,cols:v+1}),a=block("hot",-201,28,128,130,"bad"),c=block("cold",201,28,128,130,"acc");
        return {B:[a,b,c],L:[above(a,"따뜻한 쪽"),under(c,"찬 쪽")],W:[{p:[[-188,0,72],[188,0,72]],over:1,flow:go2(v*.85,"bad",3),arrow:1}]};},
      "일정하게 열이 흐를 때 판을 통과하는 열만 계산했어요. 1 W는 1초에 1 J의 에너지가 이동하는 크기예요.",SIM),
    explore("물 먹는 틈","스펀지 아래부터 젖어요",
      "물과 잘 어울리는 벽을 따라 물이 들어가요. 이어진 틈을 지나며 안에 있던 공기는 밖으로 밀려나요.",
      "젖은 층",{min:0,max:3,unit:"층",start:1},
      v=>v?"한 층에 6칸씩, "+v*6+"칸에 물이 들어갔어요.":"아직 빈틈에 공기가 들어 있어요.",
      v=>({B:[foam({open:true,water:v}),{...block("pool",0,268,156,8,"acc"),z:-9}]}),
      "층마다 차례로 물이 찬다고 단순하게 그렸어요. 실제로는 통로 굵기와 표면에 따라 달라요.",SIM),
    explore("포장재","천천히 멈추게 해요",
      "푹신한 매트처럼 포장재가 찌그러지면 물건이 멈출 거리가 생겨요. 같은 속도에서 멈출 시간이 길수록 평균 충격력이 작아져요.",
      "상자 위치",["떨어지기 전","닿아 누를 때","멈출 때"],
      ["아직 기포 벽이 눌리지 않았어요.","기포 벽이 휘면서 상자가 느려져요.","눌리는 동안 포장재가 에너지를 받아 냈어요."],
      v=>cushion(v)),
    explore("구멍 크기","작은 방을 몇 개 넣을까요?",
      "폭이 24 mm인 단면을 같은 폭의 방으로 나눠요. 방이 작아질수록 한 줄에 들어가는 칸이 많아져요.",
      "한 칸의 폭",{min:2,max:6,unit:" mm",start:4},
      v=>"한 줄에 온전히 들어가는 방은 "+Math.floor(24/v)+"개예요. "+(24%v?24%v+" mm가 남아요.":"딱 맞아요."),
      v=>{const n=Math.floor(24/v);return one(foam({cols:n,w:n*v*10,h:30*v}),"한 줄 "+n+"칸");},
      "작은 방은 공기가 크게 돌기 어려워요. 단열 성능에는 벽의 재료와 기체 종류도 영향을 줘요.",SIM),
    explore("헬멧 속","눌린 안감은 돌아올까요?",
      "껍데기는 힘을 넓게 퍼뜨리고 그 안의 단단한 발포재는 찌그러지며 충격을 줄여요. 일회 충격용 헬멧을 살펴봐요.",
      "충격",["받기 전","받는 중","받은 뒤"],
      ["안감이 눌릴 여유가 있어요.","기포 벽이 무너지며 에너지를 흡수해요.","겉이 멀쩡해도 안감이 눌린 채 남을 수 있어요."],
      v=>cushion(v,true),"큰 충격을 받은 헬멧은 다시 쓰지 말고 제조사의 교체 안내를 따라요."),
    explore("방 사이 문","물이 지날 길을 찾아요",
      "방마다 문이 있는 집과 벽으로 막힌 집을 떠올려 봐요. 구멍이 이웃과 이어져 있는지가 중요해요.",
      "구멍",["열린 구조","닫힌 구조"],
      ["벽 사이에 길이 나 있어 물과 공기가 드나들 수 있어요.","각 방이 막혀 있어 안으로 물이 잘 들어가지 않아요."],
      v=>one(foam({open:!v,water:v?0:2}),v?"갇힌 기체":"이어진 틈"))
  ]);

  const items=["PET 병","PP 뚜껑","HDPE 통"], bins=["PET","HDPE","PP"];
  function item(i,x){
    return i===1?{...bead("cap",x,0,0,"sun",102),h:36,p:gearP(22,.04)}:bottle(i?"HDPE":"PET",x,{m:i?"white":"teal"});
  }
  const sorting={n:"재질 분류",h:"세 물건의 자리를 찾아요",k:"직접 해보기",legend:SIM,
    b:"<p>선별장에 재질별 통이 세 개 있어요. 물건을 골라 표시와 같은 통에 넣어 보세요.</p>",
    c:S=>ctl(picks("물건","which",items,S.which)+GAP+picks("넣을 통","bin",bins,S.bin))+
      "<p>"+(S.bin<0?"통을 골라 보세요.":S.bin===[0,2,1][S.which]?"맞아요. 다른 물건도 골라 보세요.":"글자가 달라요. 물건의 재질을 다시 확인해요.")+"</p>",
    hud:S=>[["맞게 분류한 물건",S.sorted.filter((b,i)=>b===[0,2,1][i]).length+" / 3",1]],
    scene:S=>{
      const B=bins.map((t,i)=>part("bucket","bin"+i,(i-1)*210,0,{n:S.sorted.filter(b=>b===i).length,max:3}));
      const L=B.map((b,i)=>under(b,bins[i]));
      const a=item(S.which,S.bin<0?-260:(S.bin-1)*210);
      B.push({...a,z:135});return {B,L,V:[[-260,0,320],[260,0,0]]};
    }};
  function pieces(n){
    const side=144/n;
    return {B:seq(n*n,i=>{const b=block("chip"+i,(i%n-(n-1)/2)*(side+13),side,side,14,"teal");
      b.y+=(Math.floor(i/n)-(n-1)/2)*(side+13);return b;}),V:[[-120,-120,0],[120,120,0]]};
  }
  const recycle=lesson("recycle","버린 뒤의 길","빈 병을 따라가며 다시 쓰는 길과 덜 쓰는 길을 비교해요.","분리배출 재활용 생분해 미세플라스틱 감량",[
    explore("비우고 헹구기","빈 병도 준비가 필요해요",
      "빨래를 색깔별로 나누듯 재활용품도 섞이지 않게 해요. 음료병 하나를 순서대로 정리해 봐요.",
      "준비",["마신 뒤","비우기","헹구기","라벨 떼기"],
      ["바닥에 음료가 남았어요.","내용물을 비워도 벽에 자국이 남을 수 있어요.","남은 음료를 씻어 냈어요.","쉽게 떼어지는 라벨을 분리했어요."],
      v=>({B:[bottle(v===3?"":"주스",0,{full:v===0,m:v<2?"card":"teal"}),...(v===3?[block("label",168,88,54,3,"white")]:[])]}),
      "뚜껑 처리와 투명 페트병을 따로 내는 곳은 지역 배출 안내를 확인해요."),
    sorting,
    explore("다시 쓰기","병이 작은 알갱이가 돼요",
      "같은 재질끼리 모은 열가소성 플라스틱을 씻고 잘게 잘라요. 공장에서 녹여 작은 알갱이로 만들 수 있어요.",
      "공정",["세척","분쇄","알갱이","새 물건"],
      ["이물질을 씻어 내요.","작게 잘라 다루기 쉽게 해요.","녹인 재료를 가늘게 뽑아 잘라요.","알갱이를 다시 녹여 새 통을 만들 수 있어요."],
      v=>[()=>one(bottle("HDPE"),"깨끗한 통"),()=>pieces(4),()=>({B:seq(24,i=>bead("pellet"+i,(i%6-2.5)*36,(Math.floor(i/6)-1.5)*36,0,"acc"))}),()=>lunch("수납 통")][v]()),
    explore("짧아진 사슬","몇 가닥으로 나뉘었나요?",
      "다시 녹이는 동안 열과 산소 때문에 사슬이 끊어질 수 있어요. 구슬 12개가 이어진 한 줄을 나눠 봐요.",
      "끊긴 곳",{min:0,max:3,unit:"곳",start:1},
      v=>"총 "+(v+1)+"가닥이에요. 한 가닥에 평균 12 ÷ "+(v+1)+" = "+12/(v+1)+"개예요.",
      v=>strands(12,1,33,24,0,v),"짧아지면 질긴 성질이 약해질 수 있어요. 한 번 재활용할 때마다 일정하게 끊어지는 건 아니에요.",SIM),
    explore("썩는 조건","어디에서 분해될까요?",
      "미생물이 재료를 물과 이산화 탄소 등으로 바꾸는 일을 <b>생분해</b>라고 해요. 공기와 수분, 온도 조건이 중요해요.",
      "재료와 장소",["일반 PE","퇴비화용·시설","퇴비화용·바다"],
      ["일반 폴리에틸렌은 자연에서 생분해가 매우 느려요.","산업용 퇴비화 인증 제품은 알맞은 시설 조건에서 분해돼요.","같은 제품도 바다에서는 잘 분해되지 않을 수 있어요."],
      v=>v===1?{B:seq(8,i=>bead("gas"+i,(i-4)*46,i%2*55,24+i%3*48,"acc"))}:one(film(3),v?"바닷속에 남은 필름":"일반 폴리에틸렌"),
      "생분해 표시가 있어도 밖에 버리지 않아요. 지역에서 정한 방법으로 배출해요."),
    explore("작은 조각","안 보이면 사라진 걸까요?",
      "햇빛과 파도에 큰 조각이 잘게 부서져도 재료는 남아요. 보통 5 mm보다 작은 플라스틱을 <b>미세플라스틱</b>이라고 해요.",
      "한 변을 나눈 수",{min:1,max:6,unit:"칸",start:2},
      v=>"가로와 세로를 각각 "+v+"칸으로 나누면 "+v*v+"조각이에요. 잃어버린 부분이 없다면 전체 무게는 같아요.",
      pieces,"잘게 나뉠수록 주변에 퍼진 조각을 다시 모으기 어려워져요.",SIM),
    explore("처음부터 줄이기","이번 달에 몇 g을 아낄까요?",
      "한 달에 일회용 컵을 20번 쓴다고 해요. 한 개에 12 g인 컵을 몇 번이나 다회용 컵으로 바꿀까요?",
      "바꾼 횟수",{min:0,max:20,unit:"번",start:10},
      v=>"12 × "+v+" = <b>"+12*v+" g</b> 줄어요. 남은 일회용 컵은 "+(20-v)+"개예요.",
      v=>{const a=block("before",-112,94,88,192,"steel"),b=block("after",112,94,88,Math.max(1,(20-v)*9.6),"green");
        return {B:[a,b],L:[above(a,"처음 240 g"),above(b,"남은 양 "+12*(20-v)+" g")]};},
      "컵 무게는 예시예요. 일회용 컵의 양만 계산했어요. 다회용 컵의 제조와 세척에 드는 자원은 따로 따져야 해요.",SIM)
  ]);
  recycle.init=()=>({step:0,which:0,bin:-1,sorted:[-1,-1,-1]});
  recycle.changed=(S,key)=>{
    if(key==="which") S.bin=S.sorted[S.which];
    if(key==="bin") S.sorted[S.which]=S.bin;
  };
  return [plastics,fiber,rubber,foams,recycle];
})();
