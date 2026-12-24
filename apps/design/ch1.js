"use strict";
const [PIXEL,RESOL,COLORSP,LAYERS,BLEND]=(()=>{
  const coral=[237,76,81], cream=[255,237,188], sea=[23,116,129], ink=[37,47,76];
  const rgb=a=>"rgb("+a.map(Math.round).join(",")+")";
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const modes=["곱하기","화면","겹치기"];
  function blend(a,b,m,t){
    return mix(a,a.map((v,i)=>{
      const u=v/255,q=b[i]/255;
      return 255*(m===0?u*q:m===1?1-(1-u)*(1-q):u<.5?2*u*q:1-2*(1-u)*(1-q));
    }),t);
  }
  // 100 × 100 도안. 색 계산과 모양을 분리해 같은 도안을 필름에도 찍어요.
  function print(o){
    const {dye=coral,ground=cream,trim=sea,order=1,alpha=1,showSock=true,tag=true,shift=0}=o;
    const paint=a=>rgb(o.wash?blend(a,o.wash,o.mode,o.strength):a);
    const base=`<rect width="100" height="100" fill="${paint(ground)}"/>
      <circle cx="50" cy="50" r="41" fill="${paint(mix(ground,trim,.18))}"/>
      <path d="M12 23h10m-5-5v10M76 80h12m-6-6v12" style="stroke:${paint(trim)};stroke-width:2"/>`;
    const sock=showSock?`<g transform="translate(${shift},0)" opacity="${alpha}">
      <path d="M41 14H73V60Q73 70 63 75L39 87C19 96 8 70 25 61L41 53Z" fill="${paint(dye)}"/>
      <path d="M41 18H73M41 27H73" style="stroke:${paint(ground)};stroke-width:4"/>
      <path d="M73 50Q53 52 60 76Q73 72 73 60ZM25 61Q40 67 39 87C19 96 8 70 25 61" fill="${paint(trim)}"/>
      <path d="M56 36l2 5 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1Z" fill="${paint(ground)}"/></g>`:"";
    const badge=tag?`<g transform="translate(${o.tagShift||0} 0)"><circle cx="74" cy="39" r="20" fill="${paint(ink)}"/><text x="74" y="39" style="font:bold 12px sans-serif;text-anchor:middle;fill:white">신상</text></g>`:"";
    return [base,sock,badge];
  }
  const heart=["000000000","011101110","111111111","111111111","011111110","001111100","000111000","000010000","000000000"];
  function pixels(o){
    const n=o.grid||9, k=100/n, z=o.zoom||1;
    let svg="";
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const inside=o.round?Math.hypot(i+.5-n/2,j+.5-n/2)<n*.4:+heart[j][i];
      svg+=`<rect x="${i*k}" y="${j*k}" width="${k+.15}" height="${k+.15}" fill="${rgb(inside?o.dye||coral:cream)}" stroke="#fff" stroke-width="${o.round?0:.42}"/>`;
    }
    return `<svg width="100" height="100" viewBox="${50-50/z} ${34-34/z} ${100/z} ${100/z}" overflow="hidden">${svg}</svg>`;
  }
  SIZE.design1Proof=[175,12,180];
  ART.design1Proof=(w,d,h,o)=>{
    const [base,sock,badge]=print(o);
    let art=base+(o.order===0?badge+sock:sock+badge);
    if(o.pixel) art=pixels(o);
    if(o.vector) art=`<rect width="100" height="100" fill="#ffedbc"/><circle cx="50" cy="50" r="40" class="n" fill="#ed4c51"/>`;
    if(o.solid) art=`<rect width="100" height="100" fill="${rgb(o.solid)}"/>`;
    if(o.ramp) art=seq(2**o.bits,i=>`<rect x="${i*100/2**o.bits}" width="${100/2**o.bits+.1}" height="100" fill="${rgb([255*i/(2**o.bits-1),0,0])}"/>`).join("");
    if(o.fx==="shadow") art=base+`<g transform="translate(5 6)" opacity="${o.power}"><path style="mix-blend-mode:multiply;fill:#302044" d="M41 14H73V60Q73 70 63 75L39 87C19 96 8 70 25 61L41 53Z"/></g>`+sock;
    if(o.fx==="light") art+=seq(18,i=>`<circle cx="48" cy="34" r="${40-i*2}" class="n" fill="white" opacity="${o.power*.13}"/>`).join("");
    if(o.fx==="cloth") art+=seq(24,i=>`<path d="M0 ${2+4*i}h100 M${2+4*i} 0v100" style="mix-blend-mode:overlay;stroke:white;stroke-width:1.4;fill:none" opacity="${.45*o.power}"/>`).join("");
    if(o.blur) art=`<g style="filter:blur(${o.blur}px)">${art}</g>`;
    const a=w-12,b=h-12;
    const face=`<g style="isolation:isolate;stroke:none" transform="matrix(${C*a/100} ${a/200} 0 ${b/100} ${C*(6-d)} ${3+d/2-h+6})">${art}</g>`;
    return cube(0,0,0,w,d,h,o.paper?MAT.white:MAT.navy)+face;
  };
  SIZE.design1Films=[138,138,164];
  ART.design1Films=(w,d,h,o)=>{
    const sheets=print(o), list=o.order===0?[0,2,1]:[0,1,2];
    return list.map((j,i)=>{
      const z=i*(h-3)/2;
      return cube(0,0,z,w,d,3,MAT.steel).replace(/<polygon/g,'<polygon opacity=".36"')+
        `<g transform="matrix(${C*w/100} ${w/200} ${-C*d/100} ${d/200} 0 ${-z-3})">${sheets[j]}</g>`;
    }).join("");
  };
  const proof=(opts={},caption="")=>["design1Proof",opts,caption];
  const item=(type,caption,opts={})=>[type,opts,caption];
  function view(...cards){
    const B=[],L=[];
    cards.forEach(([type,opts,label],i)=>{
      const offset=i-(cards.length-1)/2;
      const b=part(type,opts.uid||type+i,offset*(cards.length===3?177:222),-offset*82,opts);
      B.push(b);
      if(label)L.push(under(b,label));
    });
    return {B,L};
  }
  const slider=(s,key,name,min,max,unit="",step=1,labels)=>range(name,key,s[key],min,max,step,labels?labels[s[key]]:s[key]+unit,labels?labels[min]:min+unit,labels?labels[max]:max+unit);
  const choose=(s,key,name,list)=>picks(name,key,list,s[key]);
  const result=(control,msg)=>ctl(control)+"<p>"+msg+"</p>";
  function step(n,h,b,c,scene,r,stat){
    return {n,h,k:c?"직접 해보기":"개념",b:"<p>"+b+"</p>",c,scene,r,stat};
  }
  function lesson(id,title,sub,key,state,steps,acts={},legend=SIM){
    return {id,title,sub,key,legend,init:()=>({step:0,...state}),acts,
      goals:steps.map((v,i)=>[v.h,i]).filter((_,i)=>i%2===0),
      hud:s=>{const v=steps[s.step];return [[v.n,v.stat?v.stat(s):v.n,1]]},steps};
  }
  const dye=s=>[s.red,s.green,s.blue], count=s=>s.wide*s.high;
  const size=s=>count(s)*(3+s.extra);
  const pixel=lesson("pixel","점으로 된 그림","하트 스티커를 한 칸씩 들여다봐요.","픽셀 RGB 비트 벡터 저장 용량",
    {zoom:2,red:237,green:76,blue:81,wide:800,high:600,bits:3,grid:9,extra:0},[
    step("작은 네모","모눈종이에 하트를 칠해요","십자수처럼 한 칸에 한 색씩 채워요. 점으로 된 그림에서 이런 작은 칸을 <b>픽셀</b>이라고 해요. 빈칸처럼 보이는 곳에도 바탕색이 들어 있어요.",null,
      ()=>view(proof({pixel:true},"가로 9칸"),proof({solid:coral,w:86,h:86},"빨간 한 칸")),"그림 편집 프로그램에서 픽셀 격자를 켜면 칸의 경계를 찾기 쉬워요.",()=>9*9+"픽셀"),
    step("확대","하트의 골을 확대해 봐요","돋보기를 대면 계단처럼 꺾인 자리가 보여요. 손잡이를 끌어 <b>확대율</b>을 높여 보세요.",
      s=>result(slider(s,"zoom","확대율",1,6,"배"),"한 칸의 폭이 "+s.zoom+"배로 보여요. 원본은 여전히 81픽셀이에요."),
      s=>view(proof({pixel:true,w:120,h:120},"원본"),proof({pixel:true,zoom:s.zoom},s.zoom+"배 보기")),"여기서는 이웃한 색을 섞지 않고 칸을 그대로 키웠어요.",s=>s.zoom+"배"),
    step("한 점의 색","세 값을 섞어 하트를 칠해요","<b>RGB</b>는 빨강, 초록, 파랑 순서예요. 각 값을 0부터 255까지 바꿔 보세요.",
      s=>result([["red","빨강"],["green","초록"],["blue","파랑"]].map(([k,n])=>slider(s,k,n,0,255).split('<div class="ends">')[0]).join(""),"RGB ("+dye(s).join(", ")+")"),
      s=>view(proof({solid:dye(s),w:92,h:92},"한 점"),proof({pixel:true,dye:dye(s)},"같은 색으로 채우기")),null,s=>dye(s).join(" · ")),
    step("칸 세기","한 줄의 칸 수에 줄 수를 곱해요","바둑판처럼 가로와 세로를 따로 세요. 두 길이를 각각 두 배로 늘리면 <b>전체 픽셀 수</b>는 몇 배일까요?",
      s=>result(slider(s,"wide","가로",200,1600,"px",100)+slider(s,"high","세로",200,1200,"px",100),`${s.wide} × ${s.high} = <b>${num(count(s))}픽셀</b>이에요.`),
      s=>view(proof({w:35+s.wide/9,h:35+s.high/9,pixel:true,dye:dye(s)},s.wide+" × "+s.high)),"두 방향을 두 배씩 늘리면 칸은 네 배예요. 왼쪽은 가로와 세로 변화를 줄여 그렸어요.",s=>num(count(s))+"픽셀"),
    step("비트","색을 몇 단계로 나눌까요?","스위치 하나처럼 <b>1비트</b>에는 두 가지 상태가 있어요. 빨강 한 채널에 쓰는 비트를 늘려 보세요.",
      s=>result(slider(s,"bits","채널마다",1,8,"비트"),`한 채널은 2의 ${s.bits}제곱인 ${2**s.bits}단계예요. RGB 세 채널을 조합하면 ${num(2**(3*s.bits))}가지예요.`),
      s=>view(proof({ramp:true,bits:s.bits,w:245,h:100},"빨강 "+2**s.bits+"단계")),"표현할 수 있는 색 수와 그림에 실제로 쓴 색 수는 달라요.",s=>3*s.bits+"비트 RGB"),
    step("점과 선","동그라미 끝을 견줘 봐요","점을 기록한 그림과 달리 <b>벡터</b> 그림은 선과 곡선을 그리는 법을 기록해요. 같은 크기의 원을 비교해 보세요.",
      s=>result(slider(s,"grid","점 그림 한 변",5,33,"칸",2),"칸이 많아질수록 계단이 잘게 나뉘어요. 벡터 원은 보여 줄 크기에 맞춰 다시 그려요."),
      s=>view(proof({pixel:true,round:true,grid:s.grid},"점으로 그린 원"),proof({vector:true},"벡터 원")),"사진에는 점 그림을, 자주 키우는 가게 표시에 벡터를 많이 써요.",s=>s.grid**2+"칸"),
    step("저장","한 점에 몇 바이트가 들까요?","8비트는 1바이트예요. RGB 세 채널에 각각 1바이트씩, 투명한 정도를 담는 <b>알파</b>까지 넣으면 점마다 4바이트예요.",
      s=>result(choose(s,"extra","저장할 정보",["RGB","RGB + 알파"]),`${num(count(s))}점 × ${3+s.extra}바이트 = <b>${num(size(s))}바이트</b>예요.`),
      s=>view(proof({pixel:true,dye:dye(s)},s.wide+" × "+s.high),item("doc",bytes(size(s)),{w:80,h:100,m:s.extra?"teal":"sun"})),"압축도 부가 정보도 없는 한 장의 픽셀 데이터만 계산했어요. 저장한 파일은 형식에 따라 크기가 달라져요.",s=>bytes(size(s)))
  ]);
  const printSize=s=>[s.cm,s.cm*1.5].map(v=>Math.ceil(v*s.ppi/2.54));
  const disk=(grid,caption,w=155,blur=0)=>proof({pixel:true,round:true,grid,w,h:w,blur},caption);
  const resolution=lesson("resolution","해상도와 크기","한 장의 스티커를 어디까지 키울 수 있을까요?","해상도 ppi 인치 인쇄 축소 고밀도",
    {cells:15,inches:4,use:0,scale:2,cm:10,ppi:300,down:3,density:2},[
    step("해상도","같은 자리에 더 많은 점을 넣어요","같은 크기의 모자이크도 작은 조각을 쓰면 둥근 가장자리를 더 잘 나타내요. <b>해상도</b>를 비교할 때는 먼저 가로와 세로 픽셀 수를 봐요.",
      s=>result(slider(s,"cells","정사각형 한 변",6,36,"칸",3),`한 변에 ${s.cells}칸씩, 총 ${num(s.cells**2)}칸이에요.`),
      s=>view(disk(6,"6 × 6"),disk(s.cells,s.cells+" × "+s.cells)),"원본이 흐리면 칸만 늘려도 무늬가 살아나지 않아요.",s=>s.cells**2+"픽셀"),
    step("점의 밀도","1인치에 몇 점이 들어갈까요?","폭 1,200픽셀짜리 그림을 종이에 펼쳐요. 인쇄 폭 1인치마다 들어가는 픽셀 수를 <b>ppi</b>라고 해요.",
      s=>result(slider(s,"inches","인쇄 폭",2,12,"인치"),`1,200 ÷ ${s.inches} = ${num1(1200/s.inches)}ppi예요. 넓게 펼칠수록 점 사이가 멀어져요.`),
      s=>view(proof({paper:true,w:60+s.inches*15,h:60+s.inches*15},s.inches+"인치"),item("doc","1,200px",{icon:"photo",w:76,h:94})),"1인치는 2.54cm예요. 프린터가 찍는 잉크 점의 밀도는 dpi로 구분해요.",s=>num1(1200/s.inches)+"ppi"),
    step("화면과 종이","어디에 보여 줄지 먼저 정해요","같은 1,200픽셀로도 화면에서는 표시할 칸을, 종이에서는 실제 길이를 따져요. <b>출력 크기</b>의 단위를 살펴보세요.",
      s=>result(choose(s,"use","보여 줄 곳",["화면","종이"]),s.use?"300ppi로 찍으면 폭이 1,200 ÷ 300 = 4인치예요.":"그림 한 점을 화면 한 점에 맞추면 가로로 1,200점을 써요."),
      s=>view(item(s.use?"doc":"monitor",s.use?"인쇄물":"화면",{w:140,h:124,icon:"photo"}),proof({paper:s.use},s.use?"4인치":"1,200px")),"픽셀 수를 그대로 두고 인쇄용 ppi 값만 바꾸면 화면에 쓸 점은 늘지 않아요.",s=>s.use?"4인치":"1,200px"),
    step("크게 늘리기","빈 사이를 메우면 흐려져요","고무판을 늘리듯 원을 키워요. <b>보간</b>은 새 칸의 색을 주변 칸에서 짐작해 채우는 일이에요.",
      s=>result(slider(s,"scale","한 변을 늘릴 배수",1,4,"배"),`한 변이 16칸에서 ${16*s.scale}칸이 돼요. 원래 알고 있던 색은 256칸뿐이에요.`),
      s=>view(disk(16,"원본",87),disk(16,"확대 결과",87+36*(s.scale-1),(s.scale-1)*.85)),"가장자리의 흐려짐을 강조해 그렸어요. 실제 결과는 칸을 채우는 방법에 따라 달라요.",s=>(16*s.scale)**2+"칸"),
    step("엽서 한 장","인쇄에 필요한 점을 구해요","가로와 세로가 2 대 3인 엽서예요. 각 길이를 2.54로 나눠 인치로 바꾸고 <b>목표 ppi</b>를 곱해 올림해요.",
      s=>result(slider(s,"cm","가로",6,20,"cm",2)+pickN("목표 밀도","ppi",[150,240,300],s.ppi,"ppi"),`${s.cm} × ${s.cm*1.5}cm에 ${printSize(s).map(num).join(" × ")}픽셀 이상이 필요해요.`),
      s=>view(proof({w:72+4*s.cm,h:108+6*s.cm,paper:true},printSize(s).join(" × ")),item("doc",s.ppi+"ppi",{icon:"photo"})),"재단 여유를 뺀 계산이에요. 인쇄소에서 요구하는 크기와 밀도를 먼저 확인해요.",s=>num(printSize(s).reduce((a,b)=>a*b))+"픽셀"),
    step("줄였다 키우기","버린 점은 어디로 갔을까요?","한 변이 36칸인 그림을 줄여 저장한 뒤 다시 키워요. <b>축소본</b>에 남은 점만 가지고 원을 다시 그려 보세요.",
      s=>result(pickN("가로와 세로를 나눌 수","down",[2,3,6,9],s.down,""),`줄인 직후에는 ${(36/s.down)**2}칸만 남아요. 다시 36칸 폭으로 키워도 처음의 경계와 달라요.`),
      s=>view(disk(36,"원본"),disk(36/s.down,"다시 키운 원")),"원본을 따로 보관하면 작은 그림에서 출발할 필요가 없어요.",s=>36/s.down+"칸 폭"),
    step("촘촘한 화면","표시할 한 칸에 여러 점을 써요","폭 300칸 자리에 그림을 넣어요. <b>고밀도 화면</b>은 한 칸 너비에 화면 점을 두세 개씩 쓰기도 해요.",
      s=>result(slider(s,"density","한 칸 너비의 점",1,3,"개"),`가로 300 × ${s.density} = ${300*s.density}픽셀을 준비하면 화면 점마다 원본 점을 하나씩 줄 수 있어요.`),
      s=>view(item("phone","폭 300칸",{w:78,h:144}),disk(10*s.density,"밀도 비교")),"확대하지 않고 정해진 폭으로 볼 때의 계산이에요. 왼쪽 원은 점 수를 줄인 예예요.",s=>300*s.density+"px")
  ]);

  const spaces=["sRGB","Display P3","인쇄 예시"];
  const swatches=[[255,64,45],[25,212,131],[94,92,229]];
  const paperColors=[[201,79,65],[62,159,119],[99,94,169]];
  // 같은 부호값을 Display P3에서 sRGB로 옮겨 미리 보여 줘요.
  const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  const encode=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
  function preview(i,j){
    if(i!==1)return (i===2?paperColors:swatches)[j];
    const [r,g,b]=swatches[j].map(v=>linear(v/255));
    return [1.22494*r-.22494*g,-.042057*r+1.042057*g,-.019638*r-.078636*g+1.098274*b].map(v=>Math.round(encode(Math.max(0,Math.min(1,v)))));
  }
  const sample=(i,j,caption=spaces[i])=>proof({dye:preview(i,j),paper:i===2,tag:false},caption);
  const gray=(a,t)=>{const v=encode(a.map(c=>linear(c/255)).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0));return mix(a,[v,v,v],t)};
  const colorspace=lesson("colorspace","색의 약속","양말의 색을 화면과 종이에서 견줘 봐요.","색 공간 sRGB Display P3 CMYK 흑백 프로필",
    {medium:0,space:0,sw:1,mono:100,convert:0,web:0},[
    step("두 가지 재료","화면과 종이는 색을 다르게 내요","색연필 상자가 바뀌면 쓸 수 있는 색도 달라져요. 화면은 RGB로 색을 나타내고, 네 가지 잉크로 찍는 인쇄는 <b>CMYK</b>를 써요.",
      s=>result(choose(s,"medium","결과물",["화면","인쇄물"]),s.medium?"청록, 자홍, 노랑, 검정 잉크를 얼마나 쓸지 정해요.":"빨강, 초록, 파랑 값을 정해요."),
      s=>view(item(s.medium?"doc":"monitor",s.medium?"CMYK":"RGB",{icon:"photo",w:130,h:120}),sample(s.medium?2:0,0)),"종이와 잉크에 따라 결과가 달라져요. 여기서는 비교용 견본을 써요.",s=>s.medium?"잉크 네 가지":"RGB"),
    step("색 공간","숫자를 읽는 약속에 이름을 붙여요","지도에 좌표 기준이 있듯 RGB 숫자에도 <b>색 공간</b>이 필요해요. sRGB와 Display P3는 서로 다른 RGB 색 공간이에요.",
      s=>result(slider(s,"space","같은 숫자를 읽을 기준",0,1,"",1,spaces),"RGB (25, 212, 131)을 "+spaces[s.space]+"로 읽고 sRGB 화면에서 보여 줘요."),
      s=>view(sample(0,1,"sRGB 기준"),sample(s.space,1)),"Display P3가 담는 색 범위는 sRGB보다 넓어요. 여기서 범위를 벗어난 값은 끝값으로 잘랐어요.",s=>spaces[s.space]),
    step("인쇄 미리 보기","선명한 초록이 종이에서도 나올까요?","잉크로 낼 수 있는 <b>색 범위</b> 밖의 색은 인쇄할 때 달라져요. 양말 색을 바꿔 두 견본을 견줘 보세요.",
      s=>result(choose(s,"sw","실 색",["다홍","초록","보라"]),"오른쪽은 인쇄 뒤 색이 탁해지는 경우를 보여 주는 예예요."),
      s=>view(sample(0,s.sw,"화면"),sample(2,s.sw)),"정확히 예측하려면 인쇄소에서 받은 색 정보로 미리 보고 시험 인쇄도 해 봐요.",s=>["다홍","초록","보라"][s.sw]),
    step("흑백","색을 빼도 별이 보이나요?","연필로 옮겨 그리듯 밝고 어두운 차이만 남겨요. <b>회색조</b>로 바꿀 때는 세 값 중 초록에 가장 큰 비중을 줬어요.",
      s=>{const a=gray(swatches[s.sw],s.mono/100);return result(slider(s,"mono","흑백으로 바꾸기",0,100,"%"),"양말의 RGB 값은 "+a.map(Math.round).join(", ")+"이에요. 100%에서는 세 값이 같아요.")},
      s=>{const f=a=>gray(a,s.mono/100);return view(sample(0,s.sw,"원본"),proof({dye:f(swatches[s.sw]),ground:f(cream),trim:f(sea),tag:false},"바꾼 뒤"))},"여기서는 sRGB의 밝기를 구해 회색을 만들었어요. 그림 편집 프로그램마다 방법이 다를 수 있어요.",s=>s.mono+"%"),
    step("지정과 변환","기준만 바꾸면 색도 달라져요","<b>색 프로필</b>은 숫자로 어떤 색을 뜻하는지 알려 줘요. Display P3 그림을 sRGB로 옮겨 보세요.",
      s=>result(choose(s,"convert","sRGB로 옮기는 방법",["프로필만 지정","색 변환"]),s.convert?"보이는 색을 가깝게 맞추려고 RGB를 "+preview(1,1).join(", ")+"로 바꿨어요.":"숫자 25, 212, 131을 그대로 두고 읽는 기준만 바꿨어요."),
      s=>view(sample(1,1,"P3 원본 미리 보기"),sample(s.convert,1,"sRGB 결과")),"새 공간에 없는 색은 변환해도 그대로 옮길 수 없어요.",s=>s.convert?"색을 맞춤":"숫자 유지"),
    step("웹에 올리기","상품 사진에 색 정보를 붙여요","여러 기기에서 볼 사진은 <b>sRGB</b>로 변환하고 그 프로필을 함께 저장하는 방법이 무난해요.",
      s=>result(choose(s,"web","웹용 복사본",["색 정보 빼기","sRGB 정보 넣기"]),s.web?"보는 쪽에서 숫자를 읽을 기준을 확인할 수 있어요.":"색 정보가 없으면 보는 쪽에서 기준을 짐작해야 해요."),
      s=>view(item("doc",s.web?"sRGB 포함":"정보 없음",{m:s.web?"teal":"off",w:80,h:104}),sample(0,s.sw,"웹용 사진"),item("phone","기기 확인")),"색 정보를 넣어도 화면 설정에 따라 다르게 보일 수 있어요. 실제 양말과도 견줘 봐요.",s=>s.web?"sRGB":"정보 없음"),
    step("색 확인","견본과 나란히 놓고 확인해요","<b>시험 인쇄</b> 한 장을 화면 옆에 놓고 실 색과 줄무늬를 살펴요. 차이가 크면 어떤 프로필로 변환했는지부터 다시 확인해요.",null,
      s=>view(sample(0,s.sw,"화면"),sample(2,s.sw,"시험 인쇄")),"화면에서 빛이 섞여 색이 되는 원리는 카메라와 렌즈 앱(optics)에서 살펴봐요.",()=>"두 견본")
  ],{},EX);
  const stack=(opts={},caption="낱장 보기")=>item("design1Films",caption,opts);
  const sheets=(opts,caption)=>view(stack(opts),proof(opts,caption));
  const layers=lesson("layers","투명 필름 겹쳐 쌓기","양말과 신상 딱지를 따로 움직여요.","레이어 순서 투명도 그룹 병합 이름",
    {shift:0,order:1,visible:1,trans:30,group:0,name:"봄 양말",flat:0,move:0,check:0},[
    step("한 층씩","양말만 옆으로 옮겨요","투명 필름마다 하나씩 그려 포개요. 이 필름을 <b>레이어</b>라고 해요. 바탕과 신상 딱지를 그대로 두고 양말만 옮겨 보세요.",
      s=>result(slider(s,"shift","양말 위치", -14,14,"칸"),"빈 부분은 투명해서 아래에 있는 바탕이 보여요."),
      s=>sheets({shift:s.shift},"포갠 모습"),"손대고 싶은 부분을 따로 그려 두면 다른 부분을 다시 그릴 일이 줄어요.",()=>"세 장"),
    step("쌓는 순서","딱지 필름을 위아래로 끌어요","위에 있는 필름의 불투명한 부분이 아래를 가려요. <b>층 순서</b>를 바꿔 신상 두 글자가 다 보이게 해 보세요.",
      s=>result(`<div style="display:flex;align-items:center;gap:22px"><input style="writing-mode:vertical-lr;direction:rtl;width:26px;height:88px" type="range" data-key="order" aria-label="딱지 층 위치" min="0" max="1" value="${s.order}"><div>위　${s.order?"신상 딱지":"양말"}<br>아래　${s.order?"양말":"신상 딱지"}<br>맨 밑　바탕</div></div>`,s.order?"딱지가 양말 위에 있어 두 글자가 다 보여요.":"양말이 딱지 왼쪽을 가렸어요."),
      s=>sheets({order:s.order},s.order?"딱지가 위":"양말이 위"),"맨 밑의 바탕을 맨 위에 올리면 다른 두 층이 전부 가려져요.",s=>s.order?"딱지가 위":"양말이 위"),
    step("눈 켜기","딱지를 잠시 숨겨요","무대 조명을 끄듯 층을 잠깐 감춰요. <b>보이기</b>를 끄면 완성 그림에서는 사라져도 작업 파일에 내용이 남아요.",
      s=>result(choose(s,"visible","딱지 층",["숨기기","보이기"]),s.visible?"딱지까지 함께 보여요.":"딱지 뒤에 있던 양말이 드러났어요. 다시 켜 보세요."),
      s=>view(proof({tag:!!s.visible},"현재 그림"),item("doc","딱지 층",{m:s.visible?"sun":"off",w:76,h:94})),"그림을 내보내기 전에 감춰 둔 층이 있는지 확인해요.",s=>s.visible?"보임":"숨김"),
    step("비치는 정도","양말 너머로 바탕을 봐요","얇은 천을 대듯 <b>투명도</b>를 올려 보세요. 양말과 별에만 적용하니 딱지의 색은 그대로예요.",
      s=>result(slider(s,"trans","양말 투명도",0,100,"%"),`불투명도는 100에서 ${s.trans}만큼 빼서 ${100-s.trans}%예요.`),
      s=>view(proof({},"원본"),proof({alpha:1-s.trans/100},"투명도 "+s.trans+"%")),"그림 편집 프로그램에 불투명도라고 적혀 있으면 값을 낮출수록 더 비쳐요.",s=>s.trans+"%"),
    step("묶고 이름 짓기","함께 움직일 층을 묶어요","서류철처럼 관련된 층을 <b>그룹</b>에 넣고 이름을 붙여요. 양말과 딱지를 묶은 뒤 왼쪽으로 옮겨 보세요.",
      s=>result(`<label for="sockName">그룹 이름</label><input type="text" id="sockName" data-key="name" maxlength="12" value="${esc(s.name)}">`+choose(s,"group","왼쪽으로 옮길 대상",["양말만","그룹 전체"]),esc(s.name.trim()||"이름 없는 그룹")+(s.group?" 안의 두 층이 함께 움직여요.":" 안에서 양말만 움직여요.")),
      s=>view(item("drawers","두 층 한 묶음"),proof({shift:-14,tagShift:s.group?-14:0},"옮긴 뒤")),"상품 이름이나 용도를 적어 두면 다른 사람이 열어도 쉽게 찾을 수 있어요.",s=>s.group?"두 층":"한 층"),
    step("층 합치기","한 장으로 굳히면 무엇이 달라질까요?","필름을 붙이듯 <b>병합</b>하면 한 층이 돼요. 합쳐서 저장하고 닫은 파일만 남았다고 생각해 보세요.",
      s=>result(choose(s,"flat","다시 연 파일",["층을 보관함","한 장으로 합침"])+act("toggle",s.move?"원래대로":"딱지만 숨겨 보기"),s.flat?"딱지를 따로 고를 수 없어요. 뒤에 가린 부분도 남지 않았어요.":s.move?"딱지 층만 감췄어요.":"세 층을 따로 고를 수 있어요."),
      s=>view(s.flat?proof({paper:true},"합친 한 장"):stack({},"세 층"),proof({tag:!!s.flat||!s.move},"결과")),"작업 원본은 층을 살려 남기고 복사본만 합쳐요.",s=>s.flat?"한 장":"세 장"),
    step("마무리 습관","다음에 열어도 바로 찾게 해요","책상 정리처럼 작업을 마칠 때도 순서가 있어요. <b>작업 원본</b>과 올릴 그림을 나눠 둘 때 확인할 일을 짚어 보세요.",
      s=>result(choose(s,"check","점검할 곳",["층 이름","보이는 층","복사본"]),["층 1 대신 줄무늬 양말처럼 내용을 적어요.","시안용 딱지가 잘못 들어가지 않았는지 살펴요.","원본을 덮어쓰지 않게 올릴 파일에 다른 이름을 붙여요."][s.check]),
      s=>view(stack({tag:s.check!==1},"작업 원본"),s.check===0?item("drawers","상품별 정리"):proof({tag:s.check===2,paper:true},s.check===1?"딱지 숨김":"올릴 그림")),"수정 요청이 오면 원본에서 고치고 올릴 그림을 다시 만들어요.",s=>(s.check+1)+" / 3")
  ],{toggle:s=>{s.move=1-s.move}});
  const wash=[108,161,223], white=[255,255,255];
  const tint=(mode,strength=1,color=wash)=>({wash:color,mode,strength,tag:false});
  const tintMsg=(mode,t=1,color=wash)=>"양말의 RGB 값이 "+blend(coral,color,mode,t).map(Math.round).join(", ")+"이 돼요.";
  const compare=opts=>view(proof({tag:false},"아래층"),proof(opts,modes[opts.mode]));
  const effect=(fx,power,label)=>view(proof({tag:false},"원본"),proof({fx,power:power/100,tag:false},label));
  const blendLesson=lesson("blend","섞는 방법","한 장을 더 얹어 그늘과 빛을 표현해요.","혼합 모드 곱하기 화면 겹치기 그림자 빛 번짐 질감",
    {mode:0,dark:60,light:1,shadow:45,glow:55,cloth:45,ratio:80,last:2},[
    step("세 가지 방법","파란 필름 한 장을 얹어요","색유리를 대듯 위층의 색으로 아래층을 바꿔요. 두 색을 계산하는 규칙을 <b>혼합 모드</b>라고 해요. 같은 파랑으로 세 방법을 시험해 보세요.",
      s=>result(slider(s,"mode","섞는 방법",0,2,"",1,modes),["곱하기는 아래 색을 어둡게 만들어요.","화면은 아래 색을 밝게 만들어요.","겹치기는 아래의 어두운 값은 곱하기 쪽으로, 밝은 값은 화면 쪽으로 섞어요."][s.mode]),
      s=>view(proof({tag:false,w:135,h:140},"아래층"),proof({solid:wash,w:78,h:78},"위층"),proof(tint(s.mode),modes[s.mode])),"각 RGB 값을 0부터 1 사이로 바꿔 따로 계산한 다음 다시 255를 곱해요.",s=>modes[s.mode]),
    step("어둡게","곱하면 왜 어두워질까요?","<b>곱하기</b>는 두 값을 곱해요. 1을 곱하면 그대로이고 0을 곱하면 0이에요. 위에 놓을 회색의 값을 바꿔 보세요.",
      s=>result(slider(s,"dark","위층의 회색 값",0,100,"%"),`빨강은 237 × ${s.dark/100} ≈ ${Math.round(237*s.dark/100)}이에요.`),
      s=>compare(tint(0,1,white.map(v=>v*s.dark/100))),"흰색 부분은 아래 그림을 그대로 두므로 흰 바탕에 그린 어두운 선을 얹을 때도 좋아요.",s=>Math.round(237*s.dark/100)+" / 255"),
    step("밝게","검은 바탕을 그대로 통과시켜요","<b>화면</b>은 각 값을 1에서 뺀 뒤 서로 곱하고, 그 결과를 다시 1에서 빼요. 위층의 검정과 흰색을 번갈아 골라 보세요.",
      s=>result(choose(s,"light","위층의 색",["검정","파랑","흰색"]),tintMsg(1,1,[[0,0,0],wash,white][s.light])),
      s=>compare(tint(1,1,[[0,0,0],wash,white][s.light])),"검정은 아래 색을 그대로 두고 흰색은 결과를 흰색으로 만들어요.",s=>["그대로","밝아짐","흰색"][s.light]),
    step("그림자","양말 아래에 그늘을 놓아요","양말 모양을 복사해 조금 비켜 놓아요. 바탕과 양말 사이에 어두운 <b>그림자 층</b>을 넣고 세기를 맞춰 보세요.",
      s=>result(slider(s,"shadow","곱하기 불투명도",0,100,"%"),s.shadow===0?"그림자가 사라졌어요.":"오른쪽 아래로 나온 그늘이 짙어질수록 양말과 바탕이 더 떨어져 보여요."),
      s=>effect("shadow",s.shadow,"그림자"),"다른 물건이 함께 있다면 그림자가 향하는 방향도 맞춰요.",s=>s.shadow+"%"),
    step("빛 번짐","빛의 중심에서 멀수록 옅게 해요","손전등처럼 가운데가 밝고 가장자리가 옅은 흰빛을 <b>화면 모드</b>로 얹어요. 줄무늬가 어디까지 보이나요?",
      s=>result(slider(s,"glow","빛의 세기",0,100,"%"),s.glow>65?"밝은 자리에 줄무늬가 묻히기 쉬워요.":"양말 위쪽의 줄무늬와 별을 살펴보세요."),
      s=>effect("light",s.glow,"빛 번짐"),"상품의 실제 색이나 무늬를 알아보기 어렵다면 빛을 줄여요.",s=>s.glow+"%"),
    step("천의 결","촘촘한 실 무늬를 얹어요","날실과 씨실처럼 가는 선을 교차시켜 <b>질감</b>을 만들어요. 겹치기로 밝은 실을 얹고 양말 색이 잘 보이게 조절해요.",
      s=>result(slider(s,"cloth","실 무늬 세기",0,100,"%"),s.cloth?"같은 실도 아래 색에 따라 밝아지는 정도가 달라요.":"실 무늬를 걷어 냈어요."),
      s=>effect("cloth",s.cloth,"겹치기"),"실제 상품에 없는 재질처럼 보이지 않도록 원본과 비교해요.",s=>s.cloth+"%"),
    step("나란히 비교","같은 색과 세기로 비교해요","시식할 때처럼 한 조건만 바꿔 봐요. 같은 파랑을 같은 <b>불투명도</b>로 얹고 세 결과 중 하나를 골라 양말 값을 확인해요.",
      s=>result(choose(s,"last","확인할 그림",modes)+slider(s,"ratio","불투명도",0,100,"%"),tintMsg(s.last,s.ratio/100)),
      s=>view(...modes.map((m,i)=>proof({...tint(i,s.ratio/100),w:135,h:144,paper:s.last===i},m))),"불투명도가 0이면 원본만 보여요. 흰 테두리가 지금 고른 그림이에요.",s=>modes[s.last])
  ]);
  for(const i of [1,3,4]) colorspace.steps[i].legend=SIM;
  return [pixel,resolution,colorspace,layers,blendLesson];
})();
