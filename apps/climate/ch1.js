"use strict";

// 지표와 대기 사이의 복사 흐름
SIZE.climate1Layer=[230,128,235];
ART.climate1Layer=(w,d,h,o)=>{
  const e=o.opacityIR, mid=d/2;
  let svg=cube(0,0,0,w,d,16,MAT.green)+onT(0,0,w*.4,d,16,"#62b6da");
  if(e) svg+='<g opacity="'+(.3+.7*e)+'">'+cube(0,0,134,w,d,10,MAT.teal)+'</g>';
  function arrow(x,a,b,v,c){
    if(!v)return "";
    const k=Math.sign(b-a), r=4+v/55;
    return line([[x,mid,a],[x,mid,b-10*k]],c,r)+pg([[x-12,mid,b-20*k-6],[x+12,mid,b-20*k+6],[x,mid,b]],c,NOL);
  }
  return svg+arrow(24,222,18,240,"#eba820")+arrow(80,18,134,o.up*e,"#d85642")+
    arrow(130,134,18,o.down,"#db7046")+arrow(130,144,235,o.down,"#db7046")+arrow(200,18,235,o.up*(1-e),"#d85642");
};

// 눈금과 선택한 지점을 함께 그리는 기록계
SIZE.climate1Plot=[420,40,250];
ART.climate1Plot=(w,d,h,o)=>{
  const [x,y]=P(w/2,d/2,h/2), ink="#263957", blue="#007a85", red="#ca4a30";
  const label=(u,v,t)=>`<text class="w" x="${u}" y="${v}" font-size="15" style="fill:${ink};text-anchor:middle">${esc(t)}</text>`;
  const X=i=>58+332*i/(o.values.length-1), Y=v=>198-154*(v-o.low)/(o.high-o.low);
  let s=cube(0,0,0,w,d,9,MAT.navy)+`<g transform="translate(${x-210} ${y-124})"><rect width="420" height="248" rx="16" style="fill:#f6fafc"/>`;
  for(const v of [o.low,(o.low+o.high)/2,o.high]){
    s+=`<path d="M58 ${Y(v)}h332" style="stroke:#c3d2df"/>`+label(30,Y(v)+4,+v.toFixed(2));
  }
  const trace=(a,c)=>`<polyline points="${pts(a.map((v,i)=>[X(i),Y(v)]))}" style="fill:none;stroke:${c};stroke-width:3"/>`;
  s+=trace(o.values,blue);
  if(o.second)s+=trace(o.second,red);
  if(o.mark!=null){
    const i=o.mark;
    s+=`<path d="M${X(i)} 44V198" style="stroke:${ink};stroke-dasharray:4 4"/><circle cx="${X(i)}" cy="${Y(o.values[i])}" r="6" style="fill:${red}"/>`;
  }
  return s+label(210,23,o.caption)+label(64,227,o.left)+label(366,227,o.right)+"</g>";
};

SIZE.climate1Mol=[130,100,120];
ART.climate1Mol=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2);
  const atoms=[[[0,0,"O"],[-34,26,"H"],[34,26,"H"]],[[-44,0,"O"],[0,0,"C"],[44,0,"O"]],
    [[0,0,"C"],[-32,-32,"H"],[32,32,"H"],[-32,32,"H"],[32,-32,"H"]],
    [[-44,0,"N"],[0,0,"N"],[44,0,"O"]],[[0,0,"C"],[-33,-33,"Cl"],[33,33,"Cl"],[-33,33,"F"],[33,-33,"F"]],
    [[-22,0,"N"],[22,0,"N"]]][o.kind];
  const colors={C:"#334963",H:"#72849c",O:"#d95340",N:"#487eda",Cl:"#49824e",F:"#008c82"};
  return cyl(w/2,d/2,0,42,6,MAT.steel)+`<g transform="translate(${a} ${b})">`+
    atoms.map(([u,v])=>`<path d="M0 0L${u} ${v}" style="stroke:#8399a9;stroke-width:9"/>`).join("")+
    atoms.map(([u,v,t])=>`<circle cx="${u}" cy="${v}" r="${t==="H"?14:20}" style="fill:${colors[t]}"/><text class="w" x="${u}" y="${v+1}" font-size="16" style="fill:white;text-anchor:middle">${t}</text>`).join("")+"</g>";
};

const [BALANCE_,ONELAYER,GASES,KEELING,WHODUNIT]=(()=>{
  const lesson=(id,title,sub,key,legend,initial,goals,steps)=>({
    id,title,sub,key,legend,init:()=>({step:0,...initial}),enter:()=>{},acts:{},goals,steps,
    hud:S=>steps[S.step]?.hud?.(S)||[]
  });
  const step=(n,h,b,control,answer,scene,status,r)=>({
    n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",r,scene,
    c:control?S=>ctl(control(S))+"<p>"+answer(S)+"</p>":undefined,
    hud:S=>[status(S).concat(1)]
  });
  const choose=(label,key,opts)=>S=>picks(label,key,opts,S[key]);
  const slide=(label,key,min,max,inc,u="")=>S=>range(label,key,S[key],min,max,inc,S[key]+u,min+u,max+u);
  const plot=(caption,values,low,high,left,right,mark,second)=>({
    B:[part("climate1Plot","plot",0,0,{caption,values,low,high,left,right,mark,second})],V:[[-145,145,0],[145,-145,250]]
  });
  function compare(names,values,scale,focus=1){
    const B=chart(values,{min:0.1,sp:205,w:82,d:78,unit:scale,id:"level",tone:i=>i===focus?"sun":"teal"});
    return {B,L:B.flatMap((b,i)=>[above(b,String(+values[i].toFixed(1))),under(b,names[i])]),V:[[0,0,210]]};
  }
  function route(items,back=false){
    const B=items.map(([art,id,text,o],i)=>part(art,id,(i-(items.length-1)/2)*210,0,o));
    return {B,L:B.map((b,i)=>i%2?above(b,items[i][2]):under(b,items[i][2])),
      W:B.slice(1).map((b,i)=>link(B[i],b,{back,flow:go2(1.8,back?"acc":"sun")}))};
  }
  const earth=["globe","earth","지구"], flux=v=>+v.toFixed(1)+" W/㎡";
  const sigma=5.67e-8, kelvin=f=>(f/sigma)**.25, emit=t=>sigma*t**4, temp=f=>Math.round(kelvin(f)-273.15)+"℃";
  const absorbed=S=>340*(1-S.reflect/100);
  const balance=lesson("energy-balance","들어오는 빛, 나가는 열","지구가 받은 만큼 열을 내보내는 온도를 찾아요.","햇빛 반사율 복사 평형 절대온도",SIM,
    {area:1,reflect:30,out:200,K:240,root:0},
    [["햇빛을 나눠 보기",0],["흡수량 계산하기",2],["균형 온도 찾기",4]],[
    step("햇빛 나누기","둥근 지구에 빛을 나눠요","손전등 앞에 공을 놓으면 그림자는 원이에요. 지구도 원 한 장 넓이로 햇빛을 받아요. 지구과학 앱에서 본 균형을 한 걸음 더 들어가 계산해 봐요.",
      choose("햇빛을 나눌 넓이","area",["원 한 장","구 전체"]),
      S=>S.area?"구의 겉넓이는 원의 4배예요. 1,360 ÷ 4 = <b>340 W/㎡</b>예요.":"대기 밖에서 빛에 수직인 1㎡에 약 1,360 W가 들어와요.",
      S=>route([["bar","beam","햇빛",{m:"sun",h:160}],S.area?earth:["pad","area","받는 면",{w:126,d:126}]]),
      S=>["빛의 세기",flux(S.area?340:1360)],"낮과 밤, 위도에 따른 차이를 펼쳐서 낸 어림값이에요. W는 1초에 오가는 에너지의 크기를 나타내요."),
    step("반사","돌아가는 빛을 빼요","거울처럼 빛을 돌려보내는 몫을 <b>반사율</b>이라고 해요. 지구는 구름과 땅, 바다를 합쳐 약 30%를 돌려보내요.",
      slide("반사율","reflect",0,60,5,"%"),S=>"340 × "+(S.reflect/100).toFixed(2)+" = "+flux(340-absorbed(S))+"만큼 돌아가요.",
      S=>compare(["들어옴","반사"],[340,340-absorbed(S)],.6),S=>["반사",flux(340-absorbed(S))]),
    step("흡수","남은 빛이 지구를 데워요","들어온 양에서 반사된 양을 빼 보세요. 반사율을 30%로 놓으면 약 240 W/㎡를 흡수해요.",
      slide("반사율","reflect",0,60,5,"%"),S=>`340 × (1 − ${(S.reflect/100).toFixed(2)}) = <b>${flux(absorbed(S))}</b>예요.`,
      S=>compare(["반사","흡수","합계"],[340-absorbed(S),absorbed(S),340],.55),S=>["흡수",flux(absorbed(S))]),
    step("열 맞추기","열의 수입과 지출을 맞춰요","흡수를 240 W/㎡로 어림해 고정해요. 우주로 나가는 열이 이와 같으면 <b>복사 평형</b>이에요.",
      slide("나가는 열","out",160,320,10," W/㎡"),S=>S.out===240?"차이가 0이에요. 균형을 찾았어요.":flux(Math.abs(240-S.out))+(S.out<240?"만큼 남아 지구가 데워져요.":"만큼 더 잃어 지구가 식어요."),
      S=>compare(["흡수","방출"],[240,S.out],.65),S=>["남는 양",flux(240-S.out)]),
    step("네제곱","온도를 올리면 얼마나 나갈까요?","열을 잘 내보내는 표면을 가정해요. 온도 T를 켈빈(K)으로 넣으면 나가는 열은 <b>σ × T⁴</b>이에요. σ는 약 0.0000000567이에요.",
      slide("온도","K",220,300,1," K"),S=>`σ × ${S.K}⁴ ≈ ${flux(emit(S.K))}. ${Math.abs(emit(S.K)-240)<1?"거의 맞았어요.":S.K<255?"온도를 높여 보세요.":"온도를 낮춰 보세요."}`,
      S=>plot("방출량 (W/㎡) · 빨강은 흡수량",seq(81,i=>emit(220+i)),0,500,"220 K","300 K",S.K-220,Array(81).fill(240)),S=>["방출",flux(emit(S.K))]),
    step("거꾸로","제곱근을 두 번 구해요","대기가 없어도 반사율이 같다고 가정해요. T⁴ = 240 ÷ σ에서 제곱근을 두 번 구하면 T가 나와요.",
      choose("계산 순서","root",["나누기","첫 √","둘째 √"]),S=>["T⁴ ≈ "+num(240/sigma),"T² ≈ "+num(Math.sqrt(240/sigma)),"T ≈ "+num(kelvin(240))+" K예요. 273.15를 빼면 약 −18℃예요."][S.root],
      S=>route([["doc","eq",["T⁴","T²","T"][S.root]],["laptop","calc",["240 ÷ σ","√(240 ÷ σ)","√√(240 ÷ σ)"][S.root]]]),S=>["구한 값",["T⁴","T²","T"][S.root]]),
    step("새 균형","반사율로 온도를 바꿔요","이제 흡수량을 그대로 네제곱근 식에 넣어요. 같은 햇빛 아래에서 어느 행성이 더 따뜻할까요?",
      slide("반사율","reflect",0,60,5,"%"),S=>`흡수량 ${flux(absorbed(S))}에서 균형 온도는 약 ${num(kelvin(absorbed(S)))} K, 즉 ${temp(absorbed(S))}예요.`,
      S=>plot("균형 온도 (K)",seq(61,i=>kelvin(340*(1-i/100))),210,290,"0%","60%",S.reflect),S=>["균형 온도",temp(absorbed(S))],"30%일 때 238을 240으로 반올림하는지에 따라 답이 조금 달라져요. 실제 지표 온도에는 대기의 영향도 있어요.")
  ]);

  const surface=e=>240/(1-e/2);
  const layer=(e,up=surface(e),down=e*up/2)=>{
    const b=part("climate1Layer","layer",0,0,{opacityIR:e,up,down});
    return {B:[b],L:[above(b,"우주로 "+flux(up*(1-e)+down)),under(b,"지표에서 "+flux(up))]};
  };
  const one=lesson("one-layer","이불 한 겹 모형","지표와 대기에서 따로 열의 균형을 맞춰요.","자연 온실효과 대기 적외선 불투명도",SIM,
    {cover:1,down:160,up:400,e:60,view:0},[["두 방향으로 나가는 열",1],["두 곳의 균형",2],["실제 지구와 비교",5]],[
    step("이불","하늘에서도 열이 내려와요","이불을 덮은 듯 대기가 지표를 따뜻하게 해요. 노란 햇빛은 통과하고 지표가 내보내는 붉은 <b>적외선</b>만 흡수하는 한 겹을 놓아요.",
      choose("대기","cover",["없음","한 겹"]),S=>S.cover?"대기는 흡수한 에너지를 위아래로 내보내요.":"흡수한 햇빛 240 W/㎡만큼 지표에서 곧장 우주로 나가요.",S=>layer(S.cover),S=>["지표",temp(surface(S.cover))],"이불은 공기의 움직임도 막아요. 이 모형은 복사만으로 원리를 살펴봐요."),
    step("대기 균형","한 겹이 받은 열을 반씩 나눠요","지표에서 480 W/㎡가 올라오고 대기가 전부 흡수해요. 위아래로 똑같이 보낼 때 한쪽 양을 맞춰 보세요.",
      slide("한쪽 방출","down",120,300,20," W/㎡"),S=>`두 쪽 합은 ${flux(2*S.down)}예요. ${S.down===240?"대기가 받은 양과 같아요.":S.down<240?"대기에 열이 남아요.":"대기가 받은 양보다 커요."}`,
      S=>layer(1,480,S.down),S=>["대기에 남는 양",flux(480-2*S.down)]),
    step("지표 균형","햇빛과 대기에서 받은 열을 더해요","대기가 아래로 240 W/㎡를 보내요. 햇빛도 240 W/㎡만큼 흡수해요. 지표가 얼마를 내보내야 할까요?",
      slide("지표 방출","up",320,560,20," W/㎡"),S=>`240 + 240 − ${S.up} = ${flux(480-S.up)}. ${S.up===480?"두 곳 모두 균형이에요.":S.up<480?"방출을 늘려 보세요.":"방출을 줄여 보세요."}`,
      S=>layer(1,S.up,240),S=>["지표에 남는 양",flux(480-S.up)]),
    step("온도 계산","방출이 두 배면 온도는요?","지표 방출량을 σ로 나눈 뒤 제곱근을 두 번 구해요. 켈빈 온도는 2의 네제곱근인 약 1.19배가 돼요.",
      choose("지표 방출 (W/㎡)","view",["240","480"]),S=>`√√(${240*(S.view+1)} ÷ σ) ≈ ${num(kelvin(surface(S.view)))} K예요.`,
      S=>compare(["대기 없음","완전 흡수"],[kelvin(240),kelvin(480)],.66,S.view),S=>["지표",temp(surface(S.view))]),
    step("일부 흡수","빠져나가는 길을 열어요","적외선을 흡수하는 비율을 <b>불투명도</b> e라 해요. 지표 방출 F 중 eF/2가 돌아와요. F = 240 + eF/2를 풀어 봐요.",
      slide("불투명도","e",0,100,5,"%"),S=>`F = 240 ÷ (1 − ${S.e/100}/2) ≈ ${flux(surface(S.e/100))}. 지표는 약 ${temp(surface(S.e/100))}예요.`,
      S=>layer(S.e/100),S=>["바로 우주로",flux(surface(S.e/100)*(1-S.e/100))]),
    step("실제와 비교","지구의 평균에 가까이 가요","실제 지표 평균을 약 15℃로 잡아요. 대기가 적외선을 전부 흡수하는 한 겹 모형은 약 30℃로 너무 높아요.",
      slide("불투명도","e",0,100,1,"%"),S=>`모형은 ${temp(surface(S.e/100))}예요. 15℃와 약 ${Math.abs(Math.round(kelvin(surface(S.e/100))-288.15))}℃ 차이예요.`,
      S=>compare(["지구 약","모형"],[288,kelvin(surface(S.e/100))],.67),S=>["모형",temp(surface(S.e/100))],"막대 단위는 K예요. 온도가 맞아도 실제 대기가 한 겹이란 뜻은 아니에요. 구름과 바람, 물의 증발도 열을 옮겨요."),
    step("사는 지구","자연이 덮어 준 이불이에요","약 15℃와 −18℃의 차이인 약 33℃로 <b>자연 온실효과</b>의 크기를 가늠해요. 덕분에 넓은 곳에서 액체 상태의 물을 볼 수 있어요.",
      null,null,()=>route([["globe","earth","약 −18℃"],["bucket","water","물과 생명"],["person","life","약 15℃"]]),()=>["온도 차이","약 33℃"])
  ]);
  const names=["수증기","이산화탄소","메테인","아산화질소","프레온류","질소"];
  const sources=["물의 증발","석탄 연소","소의 소화","비료 쓴 흙","옛 냉매"];
  const molecule=i=>["climate1Mol","mol",names[i],{kind:i}];
  const weights=[1,28,273];
  const gases=lesson("ghg","온실가스 종류","분자가 흡수하는 빛과 공기 중에 남는 시간을 살펴봐요.","수증기 메테인 아산화질소 프레온 스펙트럼 온난화 지수",SIM,
    {gas:0,src:-1,band:1,mol:0,years:12,g:1,kg:2,human:60},
    [["분자와 발생원",0],["빛과 분자 운동",2],["시간과 온난화 지수",4]],[
    step("분자 모형","구슬을 이으면 모양이 달라요","구슬 목걸이처럼 원자들이 이어져 분자를 이뤄요. 지구가 내보내는 적외선을 흡수하고 다시 내보내는 기체를 <b>온실가스</b>라고 해요.",
      choose("분자를 골라 보세요","gas",names.slice(0,5)),S=>["H₂O는 가운데 산소를 두고 굽어 있어요.","CO₂는 탄소 양옆에 산소가 있어요.","CH₄는 탄소에 수소 넷이 붙어요.","N₂O에는 질소 둘과 산소 하나가 있어요.","예로 든 CFC-12는 탄소에 염소와 플루오린이 둘씩 붙어요."][S.gas],
      S=>({B:[part("climate1Mol","mol",0,0,{kind:S.gas})]}),S=>["기체",names[S.gas]]),
    step("짝짓기","어디에서 많이 나올까요?","대표적인 발생원을 하나씩 짝지어 보세요. 한 곳에서 여러 기체가 나올 수도 있어요.",
      S=>picks("기체","gas",["H₂O","CO₂","CH₄","N₂O","CFC"],S.gas)+picks("대표 발생원","src",sources,S.src),
      S=>S.src<0?"아래에서 짝을 골라 보세요.":S.src===S.gas?"맞아요. "+sources[S.src]+"에서 나오는 대표 기체예요.":"그 보기의 대표 기체는 "+names[S.src]+"예요.",
      S=>route([[["bucket","tower","crowd","pad","drawers"][Math.max(0,S.src)],"src",sources[S.src]||"발생원"],molecule(S.src<0?S.gas:S.src)]),S=>["찾을 기체",names[S.gas]]),
    step("빛의 띠","어떤 빛이 잘 통과할까요?","빛을 파장별로 펼친 그림을 <b>스펙트럼</b>이라 해요. 이산화탄소가 있는 공기층을 통과한 빛의 비율을 예시로 그렸어요.",
      choose("파장","band",["가시광선","적외선 10 μm","적외선 15 μm"]),S=>["눈에 보이는 빛은 대부분 통과해요.","이 파장에서는 이산화탄소의 흡수가 약해요.","이 부근은 흡수가 강해 통과하는 몫이 작아요."][S.band],
      S=>plot("통과율 예시 (%) · 파장", [98,96,95,70,25,85,93,92,91,90,88,85,75,32,6,28,60],0,100,"가시광선","17 μm",[0,9,14][S.band]),S=>["통과율 예시",[98,90,6][S.band]+"%"]),
    step("분자 운동","휘어질 때 전하가 치우쳐요","그네를 때맞춰 밀듯 적외선이 분자의 특정 떨림을 키워요. 이때 분자 안에서 전하가 한쪽으로 쏠리는 정도가 바뀌어야 해요.",
      choose("떨림","mol",["CO₂ 굽힘","질소 늘이기"]),S=>S.mol?"같은 원자 둘이 늘고 줄어도 전하가 치우치지 않아 흡수가 매우 약해요.":"곧은 CO₂가 휘면 전하의 치우침이 변해 적외선을 흡수해요.",
      S=>route([["bar","ir","적외선",{m:"sun"}],molecule(S.mol?5:1)]),S=>["흡수",S.mol?"매우 약함":"가능"]),
    step("남는 시간","힘이 세도 줄어들어요","현재 농도에서 한 분자를 더할 때 메테인의 온난화 효과가 이산화탄소보다 커요. 하지만 메테인은 공기 중에서 화학 반응으로 줄어요.",
      slide("한 번 내보낸 뒤","years",0,48,1,"년"),S=>`처음 양의 약 ${num(100*Math.exp(-S.years/12))}%가 남아요. 약 12년마다 직전 양의 37% 정도로 줄어드는 모형이에요.`,
      S=>plot("남은 메테인 (%)",seq(49,i=>100*Math.exp(-i/12)),0,100,"처음","48년",S.years),S=>["경과",S.years+"년"]),
    step("지수 읽기","같은 무게로 100년을 견줘요","같은 질량을 한 번 배출한 뒤 일정 기간 더 붙잡는 열을 합쳐 비교한 값이 <b>지구온난화지수</b>예요. 이산화탄소를 1로 놓아요.",
      null,null,()=>compare(["CO₂","CH₄","N₂O"],weights,.78,2),()=>["비교 기간","100년"],"100년 지수 예시로 1, 28, 273을 써요. 평가 시기와 메테인의 출처, 비교 기간에 따라 값이 달라져요."),
    step("환산","이산화탄소 몇 kg과 같을까요?","배출한 무게에 100년 지수를 곱하면 <b>이산화탄소 환산량</b>이 돼요.",
      S=>picks("기체","g",["CO₂","CH₄","N₂O"],S.g)+slide("배출량","kg",1,10,1," kg")(S),
      S=>`${S.kg} × ${weights[S.g]} = ${num(S.kg*weights[S.g])} kg이에요. 같은 기간의 효과를 견준 값이에요.`,
      S=>compare(["배출 kg","환산 kg"],[S.kg,S.kg*weights[S.g]],200/(10*weights[S.g])),S=>["환산",num(S.kg*weights[S.g])+" kg"]),
    step("사람의 몫","배출량 중 몇 퍼센트일까요?","자연의 습지에서도, 사람이 키우는 가축에서도 메테인이 나와요. 한 해 메테인 배출이 100칸인 예시에서 사람의 몫을 바꿔 보세요.",
      slide("사람이 낸 양","human",0,100,10,"칸"),S=>`사람 ${S.human}%, 자연 ${100-S.human}%예요. 공기 중에 이미 쌓인 양의 비율과 구별해요.`,
      S=>compare(["사람","자연"],[S.human,100-S.human],2,0),S=>["사람",S.human+"%"],"전 세계 메테인 배출 중 사람의 몫은 대략 60%예요. CFC-12는 거의 전부 사람이 만들었어요.")
  ]);
  gases.steps[2].legend=EX;
  gases.steps[5].b+=table(["기체","CO₂","CH₄","N₂O"],[["100년 지수",...weights]]);
  gases.steps[7].legend=EX;
  const curve=seq(61,i=>405+i*2.5/12+[0,1,2,3,4,3,1,-1,-2,-2,-1,0][i%12]);
  const month=i=>Math.floor(i/12)+1+"년 차 "+(i%12+1)+"월";
  const ppm=v=>+v.toFixed(1)+" ppm";
  const record=lesson("keeling","이산화탄소 농도 곡선","한 해의 톱니와 여러 해의 오르막을 따로 읽어요.","킬링 곡선 마우나로아 얼음 코어 ppm 계절",EX,
    {sample:420,month:4,season:0,trend:0,era:1,span:10,signal:1},
    [["농도 단위 읽기",0],["계절과 추세 나누기",1],["과거와 비교하기",4],["공기 재기",6]],[
    step("백만 분의","공기 한 봉지 속에서 세어요","구슬 백만 개를 봉지에 넣었다고 생각해요. 마른 공기 분자 백만 개 중 이산화탄소가 몇 개인지 나타내는 단위가 <b>ppm</b>이에요.",
      slide("이산화탄소","sample",280,440,10,"개"),S=>`${S.sample} ppm은 100으로 환산하면 ${(S.sample/10000).toFixed(3)}%예요.`,
      S=>route([["pack","air","마른 공기"],["monitor","sensor",ppm(S.sample)]]),S=>["농도",ppm(S.sample)]),
    step("톱니 읽기","한 칸씩 달을 옮겨 보세요","하와이 마우나로아에서 1958년부터 이어 온 기록을 <b>킬링 곡선</b>이라 불러요. 톱니 모양을 본뜬 예시에서 높은 달과 낮은 달을 찾아요.",
      slide("1월부터","month",0,11,1,"개월 뒤"),S=>`${month(S.month)}은 ${ppm(curve[S.month])}이에요. 첫해 5월과 9월을 견줘 보세요.`,
      S=>plot("월별 농도 예시 (ppm)",curve.slice(0,12),400,412,"1월","12월",S.month),S=>["농도",ppm(curve[S.month])]),
    step("계절","숲이 자라면 공기가 달라져요","육지가 넓은 북반구의 숲이 계절 신호를 크게 만들어요. 식물은 호흡하면서도 빛이 있으면 광합성을 해요.",
      choose("북반구","season",["여름 성장기","겨울"]),S=>S.season?"광합성이 약해져 호흡과 분해로 나오는 양이 더 많아지기 쉬워요.":"광합성이 호흡과 분해보다 많은 이산화탄소를 거두면 농도가 내려가요.",
      S=>route([["globe","earth","대기"],["pad","land","숲과 흙",{m:"green",w:130,d:100}]],!!S.season),S=>["농도 경향",S.season?"상승":"하강"]),
    step("긴 오르막","같은 달끼리 이어 봐요","옆 달과 비교하면 계절에 따른 차이가 섞여요. 매년 1월끼리 이은 빨간 선을 겹쳐 보세요.",
      choose("5년 기록","trend",["월별만","1월 잇기"]),S=>S.trend?"405에서 417.5 ppm으로 올랐어요. 톱니의 바닥도 올라가요.":"한 해 안에 내려가는 구간이 있어도 긴 흐름은 오르막이에요.",
      S=>plot("농도 예시 (ppm)",curve,400,424,"첫 1월","5년 뒤",null,S.trend?seq(61,i=>405+i*2.5/12):null),S=>["5년 증가",ppm(curve[60]-curve[0])]),
    step("얼음 기록","얼음 속 기포는 공기 타임캡슐이에요","남극 얼음 속 공기로 수십만 년 전까지 거슬러 가요. 산업화 전 약 280 ppm과 2020년대의 대표 어림값 420 ppm을 견줘요.",
      choose("시기","era",["산업화 전","2020년대"]),S=>S.era?"420 ÷ 280 = 1.5배예요. 약 50% 늘었어요.":"기준은 280 ppm이에요. 얼음에 갇힌 기포에서 당시 공기를 꺼내 재요.",
      S=>compare(["산업화 전","2020년대"],[280,420],.5,S.era),S=>["어림값",S.era?"420 ppm":"280 ppm"],"최근 약 80만 년의 얼음 기록에서는 대체로 180~300 ppm 사이를 오갔어요. 420은 실시간 측정값이 아니에요."),
    step("증가 속도","늘어난 양을 몇 년으로 나눌까요?","같은 달에 395에서 420 ppm으로 늘어난 예시예요. 걸린 기간이 길수록 한 해 평균 증가량은 어떻게 될까요?",
      slide("걸린 기간","span",5,20,1,"년"),S=>`(420 − 395) ÷ ${S.span} ≈ ${ppm(25/S.span)}씩 해마다 늘어요.`,
      S=>plot("연평균 증가량 (ppm/년)",seq(16,i=>25/(i+5)),0,6,"5년","20년",S.span-5),S=>["한 해 평균",ppm(25/S.span)],"최근 여러 해의 증가 속도는 대략 해마다 2~3 ppm이에요. 개별 연도에는 이 범위를 벗어나기도 해요."),
    step("측정기","공기에 적외선을 쏴요","농도를 아는 표준 공기로 기기를 먼저 맞춰요. 같은 길이의 관에 시료를 넣고 이산화탄소가 흡수하는 적외선을 비춰요.",
      choose("통에 넣은 공기","signal",["낮은 농도","높은 농도"]),S=>S.signal?"더 많이 흡수해 검출기에 닿는 빛이 약해져요.":"덜 흡수해 검출기에 닿는 빛이 강해져요.",
      S=>{ const scene=route([["chip","lamp","광원"],["pack","air","시료",{m:S.signal?"navy":"steel"}],["monitor","sensor",S.signal?"약한 빛":"강한 빛"]]); scene.W[0].flow.n=5; scene.W[1].flow.n=S.signal?1:4; return scene; },S=>["검출 신호",S.signal?"약함":"강함"],"습기 영향을 보정하고 주변 화산이나 식물의 영향을 크게 받은 공기는 배경 농도 분석에서 걸러요.")
  ]);
  record.steps[4].legend="과거와 최근 농도를 어림해 비교해요.";
  const factors=["태양","화산","지구 궤도","온실가스"];
  const natural=seq(41,i=>.055*Math.sin(i*2*Math.PI/11)-.22*Math.exp(-((i-12)**2)/2));
  const combined=natural.map((v,i)=>v+.02*i);
  const observed=combined.map((v,i)=>v+.07*Math.sin(i*1.6));
  const issues=["최근 온난화의 주원인","구름이 키울 온도 폭","우리 동네 강수 변화량","빙상 임계점 도달 시기"];
  const who=lesson("attribution","자연 탓일까 사람 탓일까","기온 변화에 남은 단서로 원인을 좁혀요.","기후 변화 원인 성층권 화산 태양 궤도 과학적 합의 IPCC",EX,
    {cause:0,sign:-1,model:0,bar:0,clue:0,issue:0,classify:-1},
    [["원인의 방향과 시간",0],["관측과 모형 비교",2],["과학적 합의와 한계",5]],[
    step("네 용의자","범인이 남긴 자국을 찾아요","발자국을 보면 누가 지나갔는지 짐작할 수 있어요. 기온에도 원인마다 다른 흔적이 남아요. 40년 동안의 모양을 견줘 보세요.",
      choose("원인 하나씩 보기","cause",factors),S=>["태양 밝기는 약 11년 주기로 오르내려요. 최근의 긴 오름세를 설명하기 어려워요.","큰 분화 뒤에는 몇 년 동안 햇빛이 덜 들어와요.","공전 궤도는 수만 년 규모로 변해 이 짧은 기간에는 거의 평평해요.","온실가스가 쌓이면 우주로 빠지는 열이 처음에 줄어 지표가 데워져요."][S.cause],
      S=>plot("기온 변화 예시 (℃)",seq(41,i=>[.055*Math.sin(i*2*Math.PI/11),-.22*Math.exp(-((i-12)**2)/2),0,.02*i][S.cause]),-.4,1,"처음","40년 뒤"),S=>["원인",factors[S.cause]]),
    step("방향 찾기","큰 분화 뒤에는 어느 쪽일까요?","화산재가 햇빛을 가려요. 특히 높이 올라간 황 기체가 작은 방울로 바뀌면 햇빛을 우주로 돌려보내는 효과가 오래가요.",
      choose("분화 뒤 몇 해의 효과","sign",["데워요","식혀요"]),S=>S.sign<0?"지구가 흡수할 햇빛을 생각해 보세요.":(S.sign?"맞아요. ":"다시 생각해 봐요. ")+"흡수하는 햇빛이 줄어 일시적으로 식어요.",
      S=>{ const scene=route([["bar","light","햇빛",{m:"sun",h:145}],["pack","dust","작은 방울",{m:S.sign===1?"teal":"steel"}],earth]); scene.W[0].flow.n=4; scene.W[1].flow.n=1; scene.W.push(link(scene.B[1],scene.B[0],{off:28,flow:go2(2,"acc",3)})); return scene; },S=>["내 예상",["온난화","냉각"][S.sign]||"선택 전"]),
    step("겹쳐 보기","어느 선이 긴 흐름을 따르나요?","청록은 관측을 본뜬 예시, 빨강은 원인을 넣어 계산한 선이에요. 자연 요인에 사람이 늘린 온실가스 효과를 더해 보세요.",
      choose("빨간 선","model",["자연만","자연과 사람"]),S=>S.model?"긴 오름세와 중간의 꺼짐이 함께 보여요. 해마다 생기는 작은 차이도 남아요.":"분화 뒤 꺼짐은 보이지만 뒤로 갈수록 두 선이 벌어져요.",
      S=>plot("기온 변화 예시 (℃)",observed,-.4,1,"처음","40년 뒤",null,S.model?combined:natural),S=>["모형",S.model?"자연과 사람":"자연만"],"실제 연구는 바다와 대기의 자연스러운 출렁임도 고려해 여러 모형을 반복해서 돌려요."),
    step("기여 막대","데우는 몫에서 식히는 몫을 빼요","40년간의 기여를 단순화한 예시예요. 막대 높이는 크기(℃)예요. 사람이 낸 미세 입자 중 햇빛을 돌려보내는 입자도 넣어 보세요.",
      choose("계산에 넣기","bar",["온실가스만","입자도 포함"]),S=>S.bar?"온실가스 +1.0℃, 입자 −0.2℃를 더하면 +0.8℃예요.":"온실가스로 1℃ 올라도 다른 원인이 일부 상쇄할 수 있어요.",
      S=>compare(["가스 (+)","입자 (−)","합계"],[1,S.bar ? .2 : 0,S.bar ? .8 : 1],190,2),S=>["합계",S.bar?"+0.8℃":"+1.0℃"]),
    step("온도의 지문","위쪽 공기는 오히려 식어요","태양이 더 밝아졌다면 지표와 위쪽 대기가 함께 데워지기 쉬워요. 온실가스가 늘 때는 어떤 흔적이 보일까요?",
      choose("비교할 곳","clue",["낮과 밤","지표와 성층권"]),S=>S.clue?"지표는 따뜻해져도 성층권에서는 CO₂가 우주로 열을 더 잘 내보내 식을 수 있어요.":"밤에도 적외선 흡수가 이어져요. 여러 육지에서 밤 최저 기온이 낮 최고 기온보다 빨리 올랐어요.",
      S=>route([["globe","earth",S.clue?"지표 상승":"낮"],["monitor","read",S.clue?"성층권 하강":"밤에도 상승"]]),S=>["단서",S.clue?"높이":"시간대"],"낮과 밤의 차이는 지역과 기간에 따라 달라요. 성층권에는 오존 변화도 영향을 줘요. 여러 증거를 함께 살펴요."),
    step("평가 보고서","여러 증거가 같은 곳을 가리켜요","<b>사람이 낸 온실가스가 최근 온난화의 주된 원인이에요.</b> 관측, 열의 흐름, 모형 비교가 함께 뒷받침하는 과학적 합의예요.",
      null,null,()=>route([["monitor","read","관측"],["laptop","calc","모형 비교"],["doc","report","평가 보고서"]]),()=>["평가","IPCC 6차"],"기후변화에 관한 정부 간 협의체(IPCC)는 6차 평가에서 사람의 영향으로 대기와 바다와 육지가 따뜻해졌다는 점이 명백하다고 밝혔어요."),
    step("분류하기","무엇이 아직 불확실할까요?","큰 결론을 알아도 세부 변화의 크기와 시기에는 범위가 남아요. 주제를 바꿔 가며 두 갈래로 나눠 보세요.",
      S=>picks("주제","issue",issues,S.issue)+picks("판단","classify",["합의가 뚜렷해요","불확실성이 커요"],S.classify),
      S=>S.classify<0?"판단을 골라 보세요.":(S.classify===Number(S.issue>0)?"맞아요. ":"다시 살펴봐요. ")+["최근 온난화의 주원인은 사람이 낸 온실가스예요.","구름이 온난화를 얼마나 키울지는 범위가 넓어요.","지역별 강수 변화량은 바람과 지형에도 달려 있어요.","변화가 스스로 커지는 경계인 임계점을 언제 넘을지는 불확실해요."][S.issue],
      S=>route([["doc","report",["주원인","구름","강수","임계점"][S.issue]],["drawers","sort",["합의","불확실"][S.classify]||"분류 전",{m:S.classify===1?"sun":"teal"}]]),()=>["분류","원인과 세부"])
  ]);
  record.steps[0].legend=SIM;
  record.steps[5].legend=EX;
  for(const i of [1,4,5,6]) who.steps[i].legend="관측과 원리를 간추린 그림이에요.";
  return [balance,one,gases,record,who];
})();
