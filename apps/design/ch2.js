"use strict";

const [MASK_,CUTOUT,LEVELS,CURVES,HUE]=(()=>{
  // 편집판의 안쪽은 200 × 200 좌표로 그려요.
  SIZE.design2Board=[212,16,212];
  ART.design2Board=(w,d,h,o)=>cube(0,0,0,w,d,h,MAT.navy)+
    `<g transform="matrix(${C} .5 0 1 ${C*(6-d)} ${(6+d)/2-h+6})" style="stroke:none">${o.paper}</g>`;
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const oval=(x,y,a,b,c)=>`<ellipse class="n" cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const path=(d,c,s="none",w=1)=>`<path d="${d}" style="fill:${c};stroke:${s};stroke-width:${w};stroke-linecap:round"/>`;
  const ink="#263659",mint="#c2eee3",cream="#fff5e2",blue="#365698";
  const paper=c=>rect(0,0,200,200,c,3);
  const grid=paper("#fff")+seq(50,i=>rect(40*(i%5)+20*(Math.floor(i/5)%2),20*Math.floor(i/5),20,20,"#d9e1ec")).join("");
  const room=paper("#efd0ac")+rect(0,139,200,61,"#b68968")+oval(38,32,24,24,"#fff1c1");
  const shadow=oval(101,164,76,13,"#19284542");
  const body="M32 51 Q33 33 91 33 Q150 33 150 51 L143 143 Q139 165 88 165 Q39 165 38 143Z";
  const handle="M145 71 C205 48 191 139 142 132";
  function cup(colors=["#813533","#ad4640","#e5634d","#ff9470","#ffddad"],rim=0,hole=false){
    const [a,b,c,d,e]=colors;
    return (hole?oval(160,99,20,31,"#efd0ac"):"")+
      (rim?path(handle,"none","#fff",17+rim*2)+path(body,"#fff","#fff",rim*2):"")+
      path(handle,"none",a,17)+path(handle,"none",c,10)+path(body,c,b,2)+
      path("M33 52 Q51 66 65 65 L68 163 Q40 158 38 142Z",b)+
      path("M122 63 L143 54 L137 142 Q135 150 119 155Z",d)+
      oval(91,51,58,18,e)+oval(91,51,51,13,a)+oval(91,55,43,8,b)+
      path("M99 86 A25 25 0 1 0 113 129 A23 23 0 0 1 99 86",e)+
      path("M108 91 l3 8 7 3 -7 3 -3 8 -3 -8 -7 -3 7 -3Z",e);
  }
  function boards(...items){
    const B=items.map(([label,paper,id],i)=>{
      const t=i-(items.length-1)/2;
      return part("design2Board",id||"photo",220*t,-55*t,{paper});
    });
    return {B,L:B.map((b,i)=>under(b,items[i][0]))};
  }
  const photo=(bg=paper(cream),colors)=>bg+shadow+cup(colors);
  const choose=(s,label,opts,key="v")=>picks(label,key,opts,s[key]);
  const slide=(s,label,min,max,unit="",key="v",step=1)=>range(label,key,s[key],min,max,step,s[key]+unit,min+unit,max+unit);
  const step=(n,h,b,control,note,scene,r,defaults={})=>({
    n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,scene,defaults,
    c:s=>ctl(control(s))+"<p>"+(typeof note==="function"?note(s):note)+"</p>"
  });
  function lesson(id,title,sub,key,steps,hud,acts={},legend=SIM){
    const enter=s=>Object.assign(s,{v:0},steps[s.step]?.defaults);
    return {id,title,sub,key,legend,steps,hud,acts,enter,
      init:()=>{const s={step:0,part:0};enter(s);return s;},
      goals:[0,2,4,6].map(i=>[steps[i].h,i])};
  }
  const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,v));
  // 그림이 다시 그려져도 처음 잡은 판의 좌표로 계속 칠하고 끌어요.
  document.addEventListener("pointerdown",e=>{
    const node=e.target.closest("[data-design2]");
    if(node?.dataset.design2==="paint"&&(cur?.id!=="mask"||S.step!==2))return;
    if(node&&node.dataset.design2!=="paint"&&(cur?.id!=="curves"||!S.keys?.includes(node.dataset.design2)))return;
    if(!node||e.button!==0)return;
    let lastCell=null;
    const tag=node.dataset.design2, inv=node.getScreenCTM().inverse(),state=S,index=S.step;
    e.preventDefault();e.stopPropagation();
    function move(ev){
      if(ev.pointerId!==e.pointerId)return;
      if(state!==S||index!==S.step)return end();
      const {x,y}=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(inv);
      if(tag==="paint"){
        const i=Math.floor(x/20),j=Math.floor(y/20);
        if(i<0||j<0||i>=10||j>=10){lastCell=null;return;}
        const [u,v]=lastCell||[i,j],n=Math.max(1,Math.abs(i-u),Math.abs(j-v));
        const a=S.tiles.split("");
        for(let k=0;k<=n;k++)a[Math.round(u+(i-u)*k/n)+10*Math.round(v+(j-v)*k/n)]=String(S.v);
        lastCell=[i,j];S.tiles=a.join("");
      }else S[tag]=clamp(Math.round((180-y)/1.6),0,index===3?49:100);
      draw();
    }
    function end(){
      window.removeEventListener("pointermove",move);
      window.removeEventListener("pointerup",end);
      window.removeEventListener("pointercancel",end);
    }
    window.addEventListener("pointermove",move);
    window.addEventListener("pointerup",end);
    window.addEventListener("pointercancel",end);
    move(e);
  },true);

  function masked(stencil,content=cup(),base=grid){
    return base+'<mask id="design2mask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">' +stencil.replaceAll('design2fade','design2inside')+'</mask><g mask="url(#design2mask)">'+content+'</g>';
  }
  const pair=(m,content,base,paint=false)=>boards(["마스크",m+(paint?'<rect width="200" height="200" fill="transparent" data-design2="paint" style="touch-action:none;cursor:crosshair"/>':""),"mask"],["보이는 모습",masked(m,content,base)]);
  const fade=(a,b,reverse=false)=>`<defs><linearGradient id="design2fade"><stop offset="${a}%" stop-color="${reverse?"black":"white"}"/><stop offset="${b}%" stop-color="${reverse?"white":"black"}"/></linearGradient></defs>`+paper("url(#design2fade)");
  const cut=paper("white")+rect(120,0,80,200,"black");
  const mask=lesson("mask","가렸다 보이기","머그잔을 지우지 않고 숨겨 볼까요?","마스크 흑백 지우개 페더 그라데이션 그룹",[
    step("흑백의 뜻","흰 곳으로 그림이 보여요","창문에 가림막을 달듯 그림에 <b>마스크</b>를 붙여요. 검정은 가리고 흰색은 보여 줘요. 회색은 조금만 비쳐요.",
      s=>choose(s,"마스크 색",["검정","회색","흰색"]),s=>["컵이 가려져 뒤의 바둑판만 보여요.","컵 너머로 바둑판이 비쳐요.","컵이 온전히 보여요."][s.v],
      s=>pair(paper(["black","#808080","white"][s.v])),"바둑판은 투명한 곳을 알아보기 위한 표시예요. 그림에 무늬가 찍힌 건 아니에요.",{v:1}),
    step("지우개 비교","손잡이를 다시 꺼내 봐요","두 컵의 오른쪽을 잘랐어요. 하나는 사진에서 지웠고 하나는 마스크에 검정을 칠했어요.",
      s=>choose(s,"마스크",["켜기","끄기"]),s=>s.v?"마스크로 숨긴 쪽만 손잡이가 돌아와요.":"지금은 두 컵이 똑같이 잘려 보여요.",
      s=>boards(["지우개",grid+'<clipPath id="design2clip">'+rect(0,0,120,200,"white")+'</clipPath><g clip-path="url(#design2clip)">'+cup()+'</g>',"erase"],["마스크",s.v?grid+cup():masked(cut)]),
      "사진에서 지운 부분은 실행 취소 기록이나 원본이 없으면 되살리기 어려워요."),
    step("직접 칠하기","검은 판 위에 흰색을 칠해요","왼쪽 판 한가운데를 누른 채 움직여 보세요. 붓을 바꾸면 방금 드러낸 곳도 다시 가릴 수 있어요.",
      s=>choose(s,"붓",["검정","흰색"])+act("clear","판 비우기",1),s=>"흰 칸이 "+(s.tiles.split("1").length-1)+"개예요. 컵 바깥은 칠해도 비어 있어요.",
      s=>pair(paper("black")+seq(100,i=>+s.tiles[i]?rect(i%10*20,Math.floor(i/10)*20,20,20,"white"):"").join(""),undefined,grid,true),
      "사진을 직접 칠하지 않도록 붓을 들기 전에 마스크 그림이 선택됐는지 살펴요.",{v:1,tiles:"0".repeat(100)}),
    step("부드러운 끝","경계에 회색을 끼워 넣어요","종이를 자른 듯 날카로운 끝을 풀어 볼까요? <b>페더</b>는 보이는 곳과 숨은 곳 사이를 부드럽게 해요.",
      s=>slide(s,"경계 폭",0,80,"%"),s=>s.v?"폭이 넓을수록 컵이 서서히 사라져요.":"흑백이 맞닿아 컵이 뚝 끊겨요.",
      s=>pair(fade(50-s.v/2,50+s.v/2)),"금속처럼 윤곽이 또렷한 물건은 폭을 좁혀야 모양이 흐려지지 않아요.",{v:20}),
    step("서서히 섞기","두 배경을 이어 붙여요","한쪽에서 다른 쪽으로 밝기가 이어지는 <b>그라데이션</b>을 마스크에 넣어요. 위 사진이 흐려지며 아래 색이 드러나요.",
      s=>choose(s,"사진을 남길 쪽",["왼쪽","오른쪽"]),s=>s.v?"왼쪽에 민트색이 보여요.":"오른쪽에 민트색이 보여요.",
      s=>pair(fade(0,100,s.v),photo(room),paper(mint)),"배너에 글을 얹을 때 상품까지 희미해지면 배경에만 마스크를 붙여요."),
    step("여러 층","컵과 그림자를 함께 가려요","컵과 그림자를 폴더처럼 한 <b>그룹</b>에 담아요. 마스크를 어디에 붙이는지에 따라 가려지는 층이 달라져요.",
      s=>choose(s,"붙일 곳",["컵만","그룹"]),s=>s.v?"그림자도 컵과 같은 선에서 잘려요.":"그림자 끝이 컵 밖에 남았어요.",
      s=>pair(cut,(s.v?shadow:"")+cup(),paper(mint)+(s.v?"":shadow))),
    step("다시 고치기","가린 선을 다시 잡아요","작업을 열어 보니 손잡이가 잘렸어요. 사진은 그대로 두고 마스크의 흰 영역만 넓혀 보세요.",
      s=>slide(s,"왼쪽부터 보일 폭",40,100,"%"),s=>s.v>=95?"손잡이 끝까지 넉넉해요.":"흰 영역을 더 넓혀 끝을 확인해요.",
      s=>pair(paper("black")+rect(0,0,s.v*2,200,"white")),"다음에도 수정하려면 마스크와 층이 따로 남는 작업 파일을 보관해요.",{v:60})
  ],s=>[["편집 대상",s.step===5&&s.v?"그룹":"마스크",1]],{clear:s=>s.tiles="0".repeat(100)},EX);

  const stray=seq(11,i=>path("M"+(40+i*9)+" 52 q-8 -19 "+(i%3*6)+" -"+(27+i%4*5),"none",cream,2)).join("");
  const cutout=lesson("cutout","누끼 따기","컵 손잡이 안쪽까지 깨끗하게 오려 봐요.","누끼 선택 도구 투명 배경 후광 그림자 자동 선택",[
    step("배경 떼기","컵만 새 종이에 붙여요","잡지에서 물건만 오려 붙이듯 사진에서 상품을 따로 떼는 일을 <b>누끼 따기</b>라고 해요.",
      s=>choose(s,"민트색 종이에 붙이기",["사진째","컵만"]),s=>s.v?"종이 색이 손잡이 안까지 이어져요.":"네모난 식탁 사진이 따라왔어요.",
      s=>boards(["원본",photo(room),"source"],["새 종이",paper(mint)+(s.v?cup():'<g transform="translate(10 10) scale(.9)">'+photo(room)+'</g>')])),
    step("도구 고르기","어디까지 골라질까요?","<b>선택 도구</b>로 남길 곳을 정해요. 네모로 두르거나 서로 닿은 배경색을 빼거나 테두리를 따라 그려 봐요.",
      s=>choose(s,"선택 방법",["네모","바깥색 빼기","안팎 따기"]),s=>["네 귀퉁이에 배경이 남아요.","끊어진 손잡이 속은 따로 빼야 해요.","바깥 선과 안쪽 구멍을 함께 땄어요."][s.v],
      s=>boards(["단색 배경",paper("#efd0ac")+cup(),"source"],["선택 결과",grid+(s.v===0?rect(29,30,164,138,"#efd0ac"):"")+cup(undefined,0,s.v===1)]),
      "곡선이 매끈한 물건은 점을 이어 윤곽을 그리기 좋아요. 색이 비슷한 배경에서는 색만으로 구별하기 어려워요."),
    step("가는 털과 유리","가장자리를 얼마나 남길까요?","머리카락처럼 가는 솔털과 빛이 비치는 유리컵은 경계가 달라요. 털 사이의 빈틈과 유리 너머의 줄을 살펴요.",
      s=>choose(s,"남기는 방법",["덩어리로","털과 비침 살리기"]),s=>s.v?"솔털 사이가 트이고 컵 뒤로 줄이 보여요.":"털이 뭉치고 유리가 불투명해졌어요.",
      s=>boards(["솔 끝",paper(blue)+(s.v?stray:rect(35,20,102,40,cream,6))+rect(33,50,108,35,"#f3ad52",6)+rect(70,84,34,99,"#cd7247",12),"brush"],["유리컵",paper(mint)+rect(0,93,200,20,blue)+`<g opacity="${s.v ? .36 : 1}">`+cup(["#468690","#85bac1","#b4dee2","#dbfaff","#fff"])+"</g>"]),
      "여기서는 유리의 비침만 단순하게 그렸어요. 실제 유리에서는 뒤의 무늬가 휘어 보이기도 해요."),
    step("하얀 테두리","진한 바탕에 올려 봐요","밝은 배경이 가장자리에 묻으면 테두리가 빛나는 듯 보여요. 이 <b>후광</b>을 줄여 봐요.",
      s=>slide(s,"흰 테두리 제거",0,8,"칸"),s=>s.v===8?"흰 선이 사라졌어요. 손잡이 두께도 살펴요.":"흰 테두리가 "+(8-s.v)+"칸 남았어요.",
      s=>boards(["어두운 배경",paper(ink)+cup(undefined,8-s.v)]),"배경색이 섞인 부분만 다듬어요. 안쪽까지 깎으면 얇은 손잡이도 가늘어져요."),
    step("흰색과 투명","흰색도 배경색이에요","흰 종이 위에서는 흰 바탕과 빈자리가 비슷해요. 아래 종이를 바꿔 두 파일을 견줘 보세요.",
      s=>choose(s,"아래 종이",["흰색","남색","민트색"]),s=>s.v?"투명한 곳에만 아래 색이 보여요.":"흰 종이 위라 차이가 보이지 않아요.",
      s=>boards(["흰 바탕",paper("white")+cup(),"white"],["투명 바탕",paper(["white",ink,mint][s.v])+cup()])),
    step("그림자 붙이기","컵 바닥을 탁자에 붙여요","오려 낸 컵이 떠 보이면 아래에 그림자를 따로 그려요. 컵은 그대로 두고 그림자만 옮겨 보세요.",
      s=>slide(s,"그림자를 아래로",0,24,"칸"),s=>s.v>13?"컵과 그늘 사이가 벌어져 떠 보여요.":"그늘이 컵 바닥에 닿아요.",
      s=>boards(["그림자 층",grid+oval(101,161+s.v,76,10,"#26365966"),"shade"],["겹친 결과",paper(cream)+oval(101,161+s.v,76,10,"#26365966")+cup()]),
      "빛이 오는 방향과 바닥의 기울기를 보고 그림자의 방향과 길이도 맞춰요.",{v:22}),
    step("자동 선택 점검","놓친 구멍을 찾아요","자동으로 컵을 골랐더니 손잡이 안쪽에 식탁 색이 남았어요. 남은 조각만 마스크에서 가려 봐요.",
      s=>choose(s,"손잡이 안쪽",["자동 결과","검정으로 가리기"]),s=>s.v?"구멍으로 새 바탕이 보여요.":"베이지색 조각이 붙어 있어요.",
      s=>boards(["손잡이 확대",paper(mint)+'<svg width="200" height="200" viewBox="115 50 90 100">'+cup(undefined,0,!s.v)+"</svg>","detail"],["전체",paper(mint)+cup(undefined,0,!s.v)]),
      "확대한 뒤 구멍과 가는 부분을 살피고 마지막에는 올릴 크기로 줄여 전체 모양을 봐요.")
  ],s=>[["살필 곳",["배경","선택 범위","빈틈","윤곽","투명도","바닥","구멍"][s.step],1]],{},EX);

  // 10 × 10 밝기 표본. 막대와 컵의 다섯 명암에 같은 함수를 적용해요.
  const values=[20,35,50,65,80],samples=seq(100,i=>values[i<12?0:i<30?1:i<70?2:i<94?3:4]);
  const gray=v=>"hsl(0 0% "+v+"%)";
  const level=(s,x)=>Math.round(100*Math.pow(clamp((x-s.black)*100/(s.white-s.black))/100,100/s.mid));
  function histogram(data,focus=-1){
    const counts=seq(10,j=>data.filter(v=>Math.min(9,Math.floor(v/10))===j).length);
    return paper(cream)+seq(10,j=>rect(10+j*18,174,18,15,gray(j*10+5))+
      rect(11+j*18,169-counts[j]*1.55,16,counts[j]*1.55,focus<0||focus===j?blue:"#aabcd6",2)).join("");
  }
  const shades=f=>values.map(v=>gray(f(v)));
  const corrected=(s,shift=0)=>photo(paper("#a7cbd2"),shades(x=>level(s,x+shift)));
  const distribution=s=>boards(["보정 뒤 분포",histogram(samples.map(x=>level(s,x))),"hist"],["컵",corrected(s)]);
  const ends=s=>slide(s,"검정점",0,40,"","black")+slide(s,"흰점",60,100,"","white");
  const batch=(f)=>boards(...[-15,0,15].map((v,i)=>[["그늘","기준","햇빛"][i],f(v,i),"shot"+i]));
  const levels=lesson("levels","밝기 분포 맞추기","밝기 막대를 읽고 컵의 무늬를 살려요.","레벨 히스토그램 검정점 흰점 중간톤 밝기 잘림 일괄 보정",[
    step("세 구역","어두운 곳부터 짚어요","연필을 누르는 힘에 따라 선이 달라지듯 사진에도 여러 밝기가 있어요. <b>레벨</b>로 밝기 범위를 맞추기 전에 컵에서 세 구역을 찾아요.",
      s=>choose(s,"파랗게 표시할 곳",["어두운 곳","중간","밝은 곳"]),s=>["컵 안쪽과 손잡이 그늘이에요.","몸통에서 넓게 보이는 회색이에요.","컵 입구와 달무늬가 밝아요."][s.v],
      s=>boards(["원래 밝기",corrected(s),"source"],["위치 표시",photo(paper(cream),values.map((x,i)=>i===2*s.v?blue:gray(x)))])),
    step("막대 읽기","긴 막대는 점이 많다는 뜻이에요","밝기별로 점을 세운 그림이 <b>히스토그램</b>이에요. 컵을 본뜬 표본 100개를 어두운 왼쪽부터 모았어요.",
      s=>slide(s,"살필 막대",1,10,"번째"),s=>{const lo=10*(s.v-1);return "밝기 "+lo+"~"+(s.v===10?100:lo+9)+"인 점이 "+samples.filter(x=>Math.floor(x/10)===s.v-1).length+"개예요.";},
      s=>boards(["밝기 표본",paper(cream)+samples.map((v,i)=>rect(i%10*20,Math.floor(i/10)*20,20,20,gray(v))).join(""),"sample"],["밝기별 개수",histogram(samples,s.v-1),"hist"]),
      "막대는 점이 사진 어디에 있는지 알려 주지 않아요. 위치는 원본에서 찾아요.",{v:6}),
    step("양끝 맞추기","검정과 흰색의 기준을 옮겨요","<b>검정점</b> 이하는 검정, <b>흰점</b> 이상은 흰색이 돼요. 표본 양끝인 20과 80으로 좁혀 봐요.",
      ends,s=>"컵의 가장 어두운 값은 "+level(s,20)+", 가장 밝은 값은 "+level(s,80)+"이에요.",distribution),
    step("가운데 밝기","양끝을 두고 가운데를 바꿔요","줄의 양끝을 고정하고 가운데를 당기듯 <b>중간 밝기</b>를 움직여요. 검정 0과 흰색 100은 그대로예요.",
      s=>slide(s,"중간 조절",50,200,"%","mid",5),s=>"밝기 50이 "+level(s,50)+"이 돼요. 100%가 원래 설정이에요.",distribution),
    step("밝기 잘림","밝은 무늬가 왜 사라질까요?","다른 밝기가 같은 흰색이 되면 차이를 구별할 수 없어요. 이런 <b>잘림</b>이 생기는 지점을 찾아요.",
      s=>slide(s,"흰점",45,100,"","white"),s=>s.white<=50?"달과 몸통이 함께 하얗게 됐어요.":s.white<=65?"오른쪽 밝은 띠와 달이 같은 흰색이에요.":"밝은 띠와 달의 밝기가 달라요.",distribution,
      "흰색 자체가 문제는 아니에요. 소재의 결처럼 보여 줘야 할 차이가 남았는지 살펴요.",{white:50}),
    step("전후 비교","같은 자리의 명암을 견줘요","원본과 보정본을 나란히 놓아요. 달이 또렷해져도 손잡이의 그늘이 뭉쳤다면 양끝을 조금 풀어요.",
      s=>choose(s,"보정 범위",["그대로","20~80","35~65"]),s=>["두 컵이 같아요.","다섯 밝기가 서로 구별돼요.","짙은 두 색과 옅은 두 색이 각각 합쳐져요."][s.v],
      s=>boards(["원본",corrected(s),"source"],["보정본",corrected({...s,black:[0,20,35][s.v],white:[100,80,65][s.v]})]),"색이 있는 상품은 밝기를 바꾼 뒤 실물과 색도 다시 견줘요.",{v:1}),
    step("묶어서 적용","같은 설정이 세 장에 맞을까요?","빛이 다른 세 장에 검정점 20과 흰점 80을 함께 써 봐요. 양옆 컵에서 사라진 밝기가 있는지 살펴요.",
      s=>choose(s,"세 장에 적용",["원본","같은 양끝","따로 맞춤"]),s=>["세 컵의 밝기가 달라요.","그늘의 어두운 띠와 햇빛의 밝은 띠가 뭉쳐요.","각 사진의 가장 어둡고 밝은 값에 맞췄어요."][s.v],
      s=>batch(v=>corrected(s.v?{...s,black:20+(s.v===2?v:0),white:80+(s.v===2?v:0)}:s,v)),
      "비슷한 조명에서 찍은 사진끼리 묶어 시작하고 한 장씩 잘림을 확인해요.")
  ].map(t=>({...t,defaults:{black:0,white:100,mid:100,...t.defaults}})),s=>[["밝기 기준","0 ~ 100",0],...(s.step===4?[["흰색",samples.filter(x=>level(s,x)===100).length+"개",1]]:[])]);

  // 이웃한 두 구간이 같은 방향일 때만 접선의 기울기를 이어 줘요.
  function curve(s,x){
    if(s.step===3&&x>=50)return x;
    const a=[0,s.lo,s.center,s.hi,100],i=Math.min(3,Math.floor(x/25)),t=x/25-i;
    function slope(j){
      if(j===0)return a[1];
      if(j===4)return 100-a[3];
      const u=a[j]-a[j-1],v=a[j+1]-a[j];
      return u*v<=0?0:2*u*v/(u+v);
    }
    return a[i]+(a[i+1]-a[i])*t*t*(3-2*t)+t*(1-t)*((1-t)*slope(i)-t*slope(i+1));
  }
  const result=(s,x)=>Math.round(curve(s,x));
  const knobs=s=>[["lo",25],["center",50],["hi",75]].filter(([k])=>s.keys.includes(k));
  function plot(s){
    const X=x=>20+x*1.6,Y=y=>180-y*1.6;
    let g=paper("#fbfcff")+seq(5,i=>path("M20 "+Y(i*25)+"H180 M"+X(i*25)+" 20V180","none","#d4deed")).join("")+
      path("M20 20V180H180","none",ink,2)+path("M20 180L180 20","none","#96a7bf",2);
    g+=path(seq(101,i=>(i?"L":"M")+X(i)+" "+Y(curve(s,i))).join(" "),"none",s.step===4?["#ce433a","#198754",blue][s.v]:blue,4);
    if(s.step===0)g+=path("M"+X(s.v)+" 180V"+Y(result(s,s.v))+"H20","none","#cf5537",2)+oval(X(s.v),Y(result(s,s.v)),6,6,"#ee6941");
    for(const [k,x] of knobs(s)){
      g+=`<circle data-design2="${k}" cx="${X(x)}" cy="${Y(s[k])}" r="10" style="fill:#ffc848;stroke:#593e1b;touch-action:none;cursor:ns-resize"/>`;
    }
    return g;
  }
  function preview(s){
    const colors=values.map(x=>{
      if(s.step!==4)return gray(result(s,x));
      return "rgb("+seq(3,i=>Math.round(2.55*(s.v===i?result(s,x):x))).join(",")+")";
    });
    return boards(["가로 입력 · 세로 출력",plot(s),"plot"],["보정 결과",photo(paper(mint),colors)]);
  }
  const sliders=s=>knobs(s).map(([k,x])=>slide(s,"입력 "+x+"의 출력",0,s.step===3?49:100,"",k)).join("");
  const curves=lesson("curves","곡선으로 조절","점 하나를 끌면 어느 밝기가 바뀔까요?","곡선 입력 출력 대각선 S 곡선 대비 그림자 채널",[
    step("입력과 출력","가로에서 세로로 읽어요","길을 찾듯 가로축에서 위로 가다가 <b>곡선</b>을 만나면 왼쪽으로 가요. 원래 밝기가 입력, 바뀐 밝기가 출력이에요.",
      s=>slide(s,"입력",0,100),s=>"입력 "+s.v+"에서 빨간 점의 높이는 "+result(s,s.v)+"예요. 점을 옮겨도 선은 그대로예요.",preview,undefined,{center:65,v:50,keys:[]}),
    step("대각선","가운데 점을 제자리로 옮겨요","왼쪽 아래에서 오른쪽 위로 곧게 이으면 입력과 출력이 같아요. 노란 점을 위아래로 끌어 출력 50에 놓아 봐요.",
      sliders,s=>s.center===50?"기준선과 겹쳤어요. 원래 명암이에요.":"가운데 밝기가 원래보다 "+(s.center>50?"밝아졌어요.":"어두워졌어요."),preview,undefined,{center:67}),
    step("S자 그리기","양쪽 점을 반대로 움직여요","왼쪽 점은 25보다 조금 아래로, 오른쪽 점은 75보다 조금 위로 끌어요. <b>S 곡선</b>으로 밝기 차이를 벌려요.",
      sliders,s=>s.lo<25&&s.hi>75?"두 점 사이 밝기 차이가 50에서 "+(s.hi-s.lo)+"으로 커졌어요.":"왼쪽 15, 오른쪽 85를 목표로 움직여 봐요.",preview,undefined,{keys:["lo","hi"]}),
    step("그림자만","그늘 속을 들여다봐요","한낮의 밝은 부분은 두고 그늘만 밝히고 싶어요. 50부터는 대각선에 고정하고 왼쪽 점을 올려요.",
      sliders,s=>"입력 25는 "+s.lo+", 입력 75는 그대로 75예요.",preview,"밝기 순서가 뒤집히지 않도록 여기서는 왼쪽 점을 50 아래에서만 움직여요.",{keys:["lo"],lo:35}),
    step("색 채널","한 색의 양만 조절해요","빨강·초록·파랑 각각의 길을 <b>채널</b>이라고 해요. 회색 컵에서 한 채널만 골라 가운데 점을 끌어 보세요.",
      s=>choose(s,"채널",["빨강","초록","파랑"])+sliders(s),s=>s.center===50?"세 값이 같아 회색이에요.":"중간의 "+["빨강","초록","파랑"][s.v]+" 값만 "+s.center+"이 돼요.",preview,undefined,{center:62}),
    step("지나친 보정","선이 평평해지면 결이 사라져요","가운데 점을 75까지 올려 보세요. 입력이 달라도 출력이 같으면 그 구간의 색을 구별할 수 없어요.",
      sliders,s=>s.center===75?"50부터 75까지 같은 회색이 돼요.":s.center>75||s.center<25?"선이 내려가 밝기 순서가 뒤집힌 곳이 있어요.":"점 사이 높이 차이가 작을수록 명암이 비슷해져요.",preview,
      "작업 중에는 점을 되돌려요. 합친 결과만 저장하면 잃어버린 결을 그대로 복원하기 어려워요.",{center:75}),
    step("세 장 맞추기","같은 부분을 기준으로 삼아요","세 사진에서 같은 컵 몸통의 밝기를 쟀어요. 가운데 사진의 50을 기준으로 양옆 사진의 출력을 맞춰 보세요.",
      s=>slide(s,"그늘 사진 · 입력 35",20,65,"","left")+slide(s,"햇빛 사진 · 입력 65",35,80,"","right"),
      s=>s.left===50&&s.right===50?"몸통 밝기가 같아요. 이제 그늘과 무늬도 견줘요.":"양쪽 출력이 각각 50이 되게 해 보세요.",
      s=>batch((v,i)=>{const k=50+v,out=[s.left,50,s.right][i];return photo(paper(mint),shades(x=>x+v<=k?(x+v)*out/k:out+(x+v-k)*(100-out)/(100-k)));}),undefined,{left:35,right:65,keys:[]})
  ].map(t=>({...t,defaults:{lo:25,center:50,hi:75,keys:["center"],...t.defaults}})),s=>s.step===6?[["몸통",[s.left,50,s.right].join(" · "),1]]:[["입력",s.step===0?s.v:knobs(s).map(a=>a[1]).join(" · "),0],["출력",s.step===0?result(s,s.v):knobs(s).map(a=>s[a[0]]).join(" · "),1]]);
  const tint=(h,s=70)=>[26,38,50,66,84].map(l=>"hsl("+h+" "+s+"% "+l+"%)");
  const product=(h=15,s=70,bg=cream)=>photo(paper(bg),tint(h,s));
  function wheel(h){
    const point=(angle,r)=>[100+r*Math.sin(angle*Math.PI/180),100-r*Math.cos(angle*Math.PI/180)];
    return paper(cream)+seq(72,i=>path("M"+point(5*i-2.5,66)+" L"+point(5*i+2.5,66),"none",tint(5*i)[2],26)).join("")+
      oval(100,100,36,36,tint(h)[2])+path("M"+point(h,44)+" L"+point(h,89),"none",ink,5)+oval(...point(h,66),6,6,"white");
  }
  const compare=(h,s=70)=>boards(["기준 컵",product(),"reference"],["화면 속 컵",product(h,s)]);
  const checked=s=>s.real+s.skin+s.edge;
  const hue=lesson("hue","색조와 채도","색을 돌려 보고 실물에 맞춰 돌려놔요.","색상환 색조 채도 피부색 선택 보정 점검표",[
    step("색의 주소","색을 시계처럼 읽어요","시계판처럼 색을 둥글게 놓은 그림이 <b>색상환</b>이에요. 어떤 색인지 나타내는 <b>색조</b>를 여기서는 각도로 읽어요.",
      s=>choose(s,"찾을 색",["빨강","초록","파랑"]),s=>"위에서 시계 방향으로 "+s.v*120+"°예요. 한 바퀴 돌면 제자리예요.",
      s=>boards(["색상환",wheel(s.v*120),"wheel"],["연습용 컵",product(s.v*120)])),
    step("색조 돌리기","한 바퀴 돌려 봐요","같은 진하기로 색조만 바꿔요. 0°에서 시작해 노랑과 초록을 거쳐 360°까지 움직여 보세요.",
      s=>slide(s,"색조",0,360,"°"),s=>s.v%360===0?"0°와 360°는 같은 빨강이에요.":"색상환에서 바늘이 가리키는 색을 컵에 입혔어요.",
      s=>boards(["색상환",wheel(s.v),"wheel"],["연습용 컵",product(s.v)]),undefined,{v:60}),
    step("채도 바꾸기","회색에서 선명한 색으로","물감에 회색을 섞은 듯 색이 흐릿해지는 정도를 살펴요. <b>채도</b>가 높으면 색이 선명해져요.",
      s=>slide(s,"채도",0,100,"%"),s=>!s.v?"색 기운이 사라지고 명암만 남아요.":s.v===70?"기준과 채도가 같아요.":"기준보다 색이 "+(s.v<70?"흐려요.":"선명해요."),s=>compare(15,s.v),undefined,{v:20}),
    step("실물 맞추기","판매할 컵의 색으로 돌아와요","실물과 견줘 정한 기준은 15°예요. 화면 속 컵이 노랗게 나왔어요. 두 컵을 보며 색조를 맞춰요.",
      s=>slide(s,"사진 색조",0,60,"°"),s=>s.v===15?"이 모형에서는 기준과 같아요.":"기준에서 "+Math.abs(s.v-15)+"° 떨어져 있어요.",s=>compare(s.v),
      "판매 사진은 실제 상품과 색이 달라지지 않게 해요. 화면마다 다르게 보일 수 있어 같은 빛 아래 실물과 견줘요.",{v:45}),
    step("피부색 지키기","사람이 있는 영역은 보호해요","컵을 든 손에도 비슷한 붉은 기가 있어요. 배경만 고칠 때는 피부색과 상품 색이 함께 바뀌지 않게 범위를 골라요.",
      s=>choose(s,"배경을 칠할 범위",["전체 선택","배경만"]),s=>s.v?"컵과 피부색 표본은 선택 밖에 있어요.":"빗금 범위에 컵과 피부색 표본까지 들어갔어요.",
      s=>{const chips=["#81503b","#bc795a","#efbc95"].map((c,i)=>rect(28+49*i,172,45,20,c,5)).join("");
        const hatch=seq(19,i=>path("M"+Math.max(0,20*i-160)+" "+Math.min(200,20*i+40)+"L"+Math.min(200,20*i+40)+" "+Math.max(0,20*i-160),"none","#2259ab77",4)).join("");
        return boards(["선택 범위",paper(mint)+(s.v?hatch:"")+cup(tint(15))+chips+(s.v?"":hatch)]);},
      "피부색은 사람마다 달라요. 한 가지 색에 맞추지 말고 원본을 옆에 두고 살펴요."),
    step("한 색만","배경의 파랑만 바꿔요","색을 골라 바꾸면 비슷한 색도 따라가요. 컵 옆의 파란 장식은 그대로 남기고 배경만 바꿔 보세요.",
      s=>choose(s,"바꿀 부분",["원본","파랑 전체","배경 파랑"]),s=>["배경과 장식이 같은 파랑이에요.","장식까지 초록이 됐어요.","마스크로 장식을 빼서 파랑이 남았어요."][s.v],
      s=>boards(["장식 달린 컵",product(15,70,s.v?mint:"#96bbee")+oval(55,103,11,11,s.v===1?mint:"#96bbee")])),
    step("올리기 전","세 곳을 직접 짚어 봐요","기준과 상품 색을 견주고 피부색 표본과 컵의 밝은 무늬도 확인해요. 살펴본 항목을 하나씩 눌러요.",
      s=>'<div class="picks">'+["real","skin","edge"].map((k,i)=>`<button type="button" data-set="${k}" data-val="${1-s[k]}" aria-pressed="${!!s[k]}">${s[k]?"✓ ":""}${["실물 색","피부색","무늬"][i]}</button>`).join("")+"</div>",
      s=>checked(s)===3?"세 곳을 짚었어요. 색이 다르면 원본에서 다시 고쳐요.":"확인할 곳이 "+(3-checked(s))+"개 남았어요.",
      s=>{const sw=rect(15,174,45,16,"#bc795a",4);return boards(["기준",product()+sw,"reference"],["최종 사진",product()+sw+[[28,75],[37,182],[90,110]].map(([x,y],i)=>[s.real,s.skin,s.edge][i]?oval(x,y,11,11,ink)+path("M"+(x-5)+" "+y+"l4 4 7 -9","none","white",3):"").join("")]);},
      "원본과 보정본을 함께 보관해요. 실제로 팔지 않는 색을 만들어 선택지에 넣지 않아요.",{real:0,skin:0,edge:0})
  ],s=>s.step===6?[["확인",checked(s)+" / 3",1]]:s.step<4?[["색조",[s.v*120,s.v,15,s.v][s.step]+"°",0],["채도",(s.step===2?s.v:70)+"%",1]]:[["보호 대상","사람과 상품",1]]);
  return [mask,cutout,levels,curves,hue];
})();



