"use strict";

SIZE.discrete2Tile=[70,70,16];
ART.discrete2Tile=(w,d,h,o)=>{
  const m=mat(o,"white");
  return cube(0,0,0,w,d,h,m)+onT(4,4,w-8,d-8,h,m[0])+
    word(o.label??"","S",w/2,d/2,h,o.font||21,o.m==="navy"?"#fff":"#172943");
};
SIZE.discrete2Net=[400,400,10];
ART.discrete2Net=(w,d,h,o)=>cyl(w/2,d/2,0,196,h,MAT.white)+
  o.edges.map(([a,b,col,bold])=>{
    const path=[a,b].map(([u,v])=>[u+200,v+200,h]);
    return line(path,"white",bold?12:7)+line(path,["#c3ccda","#d53546","#195dc2"][col],bold?8:col?4:2);
  }).join("");

SIZE.discrete2Horse=[114,62,114];
ART.discrete2Horse=(w,d,h,o)=>{
  const coat=o.m==="card"?"#c78952":"#596989";
  return disc(57,31,1,32,"#d7e1ed",NOL)+
    `<g transform="translate(-7 -55)" stroke="#25324b" stroke-width="2.5" stroke-linejoin="round">
      <path fill="#35445f" d="M16 65Q-5 57 -7 93Q-1 79 14 82"/>
      <path fill="${coat}" d="M14 76L11 99H21L28 80H53L56 102H65L69 72Q77 70 77 50L91 59Q105 59 102 47L83 25L78 11L72 24L61 17L62 31L46 59L22 55Q6 55 14 76Z"/>
      <path fill="#35445f" d="M42 58Q44 31 66 27L52 60Z"/>
      <circle cx="79" cy="36" r="2.5"/><path d="M91 53L99 45M12 95H21M56 98H65"/>
    </g>`;
};

const [PIGEON2,RAMSEY,PROPLOGIC,CONTRAPROOF,STRONGIND,INVARIANT]=(()=>{
  const tile=(id,u,v,label,m="white",hit,size=70,extra={})=>
    part("discrete2Tile",id,u,v,{label:String(label),m,hit,w:size,d:size,...extra});
  const strip=(items,active=-1,key="answer")=>({B:items.map((t,i)=>{
    const u=(i-(items.length-1)/2)*Math.min(125,550/items.length);
    return tile("choice"+i,u,-u*.55,t,i===active?"sun":"white",key?[key,i]:null,
      Math.min(106,495/items.length),{h:i===active?33:15,font:Math.min(21,Math.floor(110/Math.max(1,String(t).length)))});
  })});
  const play=(n,h,b,c,scene,r,hud)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c,scene,r,hud});
  const note=t=>"<p>"+t+"</p>";
  const slide=(S,k,t,a,b)=>range(t,k,S[k],a,b,1,S[k],a,b);
  const lesson=(id,title,sub,key,steps,initial={},changed,acts={})=>{
    const reset=S=>Object.assign(S,{answer:-1,page:0},initial[S.step]?.()||{});
    return {id,title,sub,key,legend:SIM,steps,changed,acts,enter:reset,
      init:()=>reset({step:0,part:0}),goals:steps.map((s,i)=>[s.n,i]),
      hud:S=>steps[S.step].hud?.(S)||[["단계",S.step+1+" / "+steps.length],["주제",steps[S.step].n,1]]};
  };
  function ask(n,h,b,opts,right,why,r,scene,labels){
    const ok=S=>S.answer===right;
    return play(n,h,b,S=>ctl(picks("골라 보세요","answer",opts,S.answer))+
      note(S.answer<0?"한 가지를 고르고 까닭을 확인해요.":(ok(S)?"<b>맞아요.</b> ":"다시 살펴봐요. ")+why),
      scene||(S=>strip(labels||opts.map((_,i)=>i+1),S.answer)),r,
      S=>[["선택",S.answer<0?"미정":opts[S.answer]],["판정",S.answer<0?"?":ok(S)?"맞아요":"다시",1]]);
  }
  function proof(n,h,b,lines,tags,r,scene){
    return play(n,h,b,S=>ctl(act("backLine","이전",1)+act("nextLine",S.page===lines.length-1?"처음부터":"다음 줄"))+
      note("<b>"+(S.page+1)+".</b> "+lines[S.page]),
      scene||(S=>strip(tags.map((t,i)=>i>S.page?"?":t),S.page,null)),r,
      S=>[["증명",S.page+1+" / "+lines.length,1],["지금",tags[S.page]]]);
  }
  const proofs={backLine:S=>S.page=Math.max(0,S.page-1),nextLine:S=>{
    S.page=(S.page+1)%4;
  }};

  function piles(counts,names,kind="pack"){
    const B=[],L=[];
    counts.forEach((n,i)=>{
      const u=(i-(counts.length-1)/2)*115,v=-u*.4;
      const base=part("pad","tray"+i,u,v,{w:100,d:90,h:10});
      B.push(base);
      for(let j=0;j<n;j++) {
        const m=["acc","sun","violet","green","card"][i%5];
        const item=kind==="stone"?{...CYL,id:"pebble"+i+"_"+j,x:u-25,y:v-25,w:50,d:50,h:21,tone:"dark"}:
          kind==="sock"?prism("sock"+i+"_"+j,[[u-17,0],[u+17,0],[u+17,16],[u+4,16],[u+4,52],[u-17,52]],{y:v-10,t:20,tone:["acc","sun","dark","bad",""][i]}):
          part("pack","parcel"+i+"_"+j,u,v,{m});
        B.push({...item,z:10+(kind==="sock"?57:kind==="stone"?23:30)*j});
      }
      L.push(under(base,(names?.[i]||i+1+"칸")+" · "+n));
    });
    return {B,L};
  }
  const spread=(n,k)=>seq(k,i=>Math.floor(n/k)+(i<n%k?1:0));
  const pair=S=>S.chosen.find(x=>S.chosen.includes(11-x));
  const pigeon=lesson("pigeonhole-deep","비둘기집 원리 더 쓰기","무엇끼리 같은 칸에 넣을까요?","비둘기집 평균 올림 양말 생일 나머지",[
    play("평균 올림","짐을 고르게 나눠도 넘쳐요","number 앱의 <b>비둘기집 원리</b>를 택배 칸에 써 봐요. 짐 n개를 k칸에 넣으면 한 칸 이상은 평균을 올린 ⌈n/k⌉개 이상을 받아요.",
      S=>ctl(slide(S,"n","짐",1,17)+pickN("칸 수","bins",[3,4,5],S.bins,"칸"))+
        note(S.n+" ÷ "+S.bins+"의 올림은 <b>"+Math.ceil(S.n/S.bins)+"</b>이에요. 그림은 최대한 고르게 둔 모습이에요."),
      S=>piles(spread(S.n,S.bins)),"모든 칸이 평균보다 적게 받으면 합이 원래 짐 수보다 작아져요."),
    proof("한계 확인","딱 한 개 더 넣으면요?","네 칸에 짐 13개를 넣어요. 한 칸에 네 개 이상 들어갈 수밖에 없는 까닭을 따라가요.",
      ["어느 칸에도 네 개가 없다고 해 봐요.","한 칸에 많아야 세 개예요.","네 칸을 꽉 채워도 4 × 3 = 12개예요.","13번째 짐을 넣으면 네 개 이상인 칸이 생겨요."],
      ["가정","칸당 3","총 12","초과"],"칸마다 t개까지 허용하면 k칸에는 kt개까지만 들어가요.",S=>piles([[0,0,0,0],[3,0,0,0],[3,3,3,3],[4,3,3,3]][S.page])),
    play("양말","어둠 속에서 한 켤레를 찾아요","색마다 양말이 넉넉해요. 색만 같으면 한 켤레예요. 색마다 하나씩 다르게 집을 때를 생각해 보세요.",
      S=>ctl(slide(S,"colors","색 종류",2,5)+slide(S,"draw","꺼낸 수",1,6))+note(S.draw>S.colors?"같은 색 두 짝이 꼭 있어요.":"아직 전부 다른 색일 수 있어요."),
      S=>piles(spread(S.draw,S.colors),["가","나","다","라","마"],"sock"),"확실히 한 켤레를 얻는 최소 개수는 색 수보다 하나 많아요."),
    play("합이 11","숫자 여섯 개를 골라 봐요","1부터 10까지 서로 다른 수 여섯 개를 눌러요. 합이 11인 쌍을 피할 수 있을까요? 다시 누르면 빠져요.",
      S=>ctl(act("clear","선택 지우기"))+note(pair(S)?pair(S)+" + "+(11-pair(S))+" = 11이에요.":S.chosen.length+"개를 골랐어요. 아직 짝이 없어요."),
      S=>({B:seq(10,i=>tile("num"+i,(i%5-2)*94,(Math.floor(i/5)-.5)*110,i+1,S.chosen.includes(i+1)?S.chosen.includes(10-i)?"sun":"acc":"white",["num",i+1]))}),
      "다섯 개까지는 1, 2, 3, 4, 5처럼 피할 수 있어요."),
    play("짝 만들기","합이 11인 수끼리 묶어요","1부터 5까지 한 칸씩 맡겼어요. 빈칸을 누르고 짝을 골라 다섯 칸을 완성하세요.",
      S=>ctl(pickN((S.slot+1)+"의 짝","mate",[6,7,8,9,10],S.mate,""))+note(S.done.every(Boolean)?"다섯 칸에 여섯 수를 넣으면 한 쌍은 꼭 함께 들어가요.":S.mate<0?"11에서 첫 수를 빼 보세요.":S.done[S.slot]?"맞아요. 다른 칸도 눌러 봐요.":"두 수의 합을 다시 확인해요."),
      S=>({B:S.done.flatMap((v,i)=>[i+1,v?10-i:"?"].map((t,j)=>tile("pair"+i+j,(i-2)*108,j*74-37,t,S.slot===i?"sun":v?"green":"white",["slot",i])))}),
      "같은 칸에 둘이 들어갔다는 사실만으로 원하는 결론이 나오게 칸을 만들어요."),
    play("생일","며칠을 칸으로 쓸까요?","태어난 해는 빼고 월과 일만 봐요. 2월 29일을 넣거나 빼고 생일이 겹칠 수밖에 없는 인원을 찾아요.",
      S=>ctl(picks("2월 29일","leap",["제외","포함"],S.leap)+slide(S,"people","사람 수",360,370))+note(S.people>365+S.leap?"날짜보다 사람이 많아 생일이 겹쳐요.":"서로 다른 날짜에 한 명씩 둘 수 있어요."),
      S=>({B:ids(10).map(i=>part("bar","day"+i,(i-4.5)*50,0,{w:38,h:i+361<=S.people?75:5,m:i+361>S.people?"steel":i+361>365+S.leap?"bad":"acc"}))}),
      "앞의 360명은 날짜가 다르다고 해요. 남은 열 자리에서 빨간 막대는 새 날짜를 줄 수 없는 사람이에요."),
    ask("칸 설계","차가 5의 배수인 두 수를 찾아요","서로 다른 정수 여섯 개를 담아요. 같은 칸의 두 수를 빼면 꼭 5의 배수가 되도록 칸을 설계해요.",
      ["십의 자리로 묶기","5로 나눈 나머지","5개씩 연속 묶기"],1,"5a+r에서 5b+r을 빼면 5(a−b)만 남아요.","나머지는 0부터 4까지예요. 여섯 수 중 두 수는 나머지가 같아요.",null,["크기","나머지","연속"])
  ],{0:()=>({n:13,bins:4}),2:()=>({colors:3,draw:3}),3:()=>({chosen:[]}),4:()=>({slot:0,mate:-1,done:Array(5).fill(false)}),5:()=>({people:366,leap:1})},
  (S,k)=>{
    if(k==="num"){const a=S.chosen,i=a.indexOf(S.num);if(i>=0)a.splice(i,1);else if(a.length<6)a.push(S.num);}
    if(k==="slot")S.mate=-1;
    if(k==="mate")S.done[S.slot]=S.mate===10-S.slot;
  },{...proofs,clear:S=>S.chosen=[]});

  const ids=n=>seq(n,i=>i);
  const pairs=n=>ids(n).flatMap(i=>ids(i).map(j=>[j,i]));
  const edge=(i,j)=>Math.min(i,j)+":"+Math.max(i,j);
  const paint=(n,f)=>Object.fromEntries(pairs(n).map(([i,j])=>[edge(i,j),f(i,j)]));
  const ring=(i,j)=>j-i===1||j-i===4?1:2;
  const triangles=S=>pairs(S.count).flatMap(([j,k])=>ids(j).filter(i=>{
    const c=S.ink[edge(i,j)];
    return c&&c===S.ink[edge(i,k)]&&c===S.ink[edge(j,k)];
  }).map(i=>[i,j,k]));
  function net(S){
    const n=S.count, selected=S.group;
    const pos=ids(n).map(i=>{
      const a=i*2*Math.PI/n-.8;
      return [165*Math.cos(a),165*Math.sin(a)];
    });
    const edges=pairs(n).map(([i,j])=>[pos[i],pos[j],S.ink[edge(i,j)],selected.includes(i)&&selected.includes(j)]).sort((a,b)=>a[3]-b[3]);
    return {B:[part("discrete2Net","net",0,0,{edges}),...pos.map(([u,v],i)=>
      ({...tile("dot"+i,u,v,i+1,selected.includes(i)?"sun":"white",S.lock?null:["dot",i],49),z:11}))]};
  }
  const graph=(count,f=()=>0)=>({count,ink:paint(count,f),group:[],brush:1,lock:false});
  const demo=(i,j)=>i===0?(j<4?1:2):i<4&&j<4?2:ring(i,j);
  const info=S=>[["색칠한 선",Object.values(S.ink).filter(Boolean).length+" / "+pairs(S.count).length],["한 색 삼각형",triangles(S).length+"개",1]];
  const drawNet=(n,h,b,r)=>play(n,h,b,S=>ctl(picks("두 점을 차례로 눌러요","colorIndex",["빨강","파랑"],S.brush-1)+act("fill",S.count===5?"오각형 예시":"색칠 예시")+act("wipe","지우기",1))+
    note(S.group.length?(S.group[0]+1)+"번과 이을 점을 골라요.":Object.values(S.ink).includes(0)?"회색 선을 모두 칠해 보세요.":triangles(S).length?"한 색 삼각형이 "+triangles(S).length+"개예요.":"성공! 한 색 삼각형이 없어요."),net,r,info);
  const ramsey=lesson("ramsey-six","여섯 사람 중 셋","빨강과 파랑으로 삼각형을 피할 수 있을까요?","램지 완전그래프 삼각형 친구",[
    drawNet("선 칠하기","여섯 점을 두 색으로 이어요","실로 핀을 잇듯 두 점마다 선 하나를 걸어요. 같은 두 점을 다시 고르면 덧칠할 수 있어요.","여섯 점에서 다섯 곳으로 선을 그으면 각 선을 두 번 세요. 서로 다른 선은 6 × 5 ÷ 2 = 15개예요."),
    play("삼각형 찾기","세 변이 같은 색인가요?","앞에서 남긴 회색 선은 예시 색으로 채웠어요. 점 세 개를 눌러 같은 색 삼각형을 찾으세요.",
      S=>ctl(act("hint","정답 보기")+act("again","다시",1))+note(S.group.length<3?"고른 점 "+S.group.map(i=>i+1).join(", "):triangles(S).some(t=>t.every(i=>S.group.includes(i)))?"찾았어요! 굵은 세 변이 한 색이에요.":"두 색이 섞였어요. 새 점을 눌러 다시 시작해요."),
      net,"선이 교차하는 곳은 새 점으로 세지 않아요. 번호가 붙은 점만 골라요.",info),
    drawNet("다섯 점","점 하나를 빼면 피할 수 있어요","바깥 오각형과 안쪽 별을 다른 색으로 칠해 보세요.","오각형도 별도 다섯 변을 따라야 제자리로 돌아와요. 한 색만으로 세 변을 닫을 수 없어요."),
    play("한 점에서","다섯 선을 두 칸에 넣어요","1번에서 뻗은 선만 남겼어요. 빨강을 줄이면 파랑은 어떻게 될까요?",
      S=>ctl(slide(S,"red","빨강",0,5))+note("빨강 "+S.red+"개, 파랑 "+(5-S.red)+"개예요. 많은 쪽은 적어도 세 개예요."),
      S=>net({...graph(6,(i,j)=>i?0:j<=S.red?1:2),group:[0],lock:true}),"두 색이 각각 두 개 이하면 네 선밖에 못 그어요."),
    proof("두 갈래","세 이웃을 서로 이어요","많은 쪽을 빨강이라 불러요. 1번과 빨강으로 이어진 이웃 셋을 2, 3, 4번이라 해요.",
      ["1번에서 빨간 선 세 개를 골라요.","이웃끼리 빨간 선이 하나라도 있으면 1번과 빨간 삼각형이에요.","그런 선이 없으면 이웃 사이 세 선은 전부 파랑이에요.","어느 쪽이든 한 색 삼각형이 생겨요."],
      ["세 이웃","빨강 있음","빨강 없음","결론"],"다섯 점 반례까지 합치면 보장에 필요한 최소 점 수인 램지 수 R(3,3)은 6이에요.",
      S=>net({...graph(6,(i,j)=>j>3?0:i===0?1:S.page===1&&j===2?1:S.page>=2?2:0),group:[[0],[0,1,2],[1,2,3],[1,2,3]][S.page],lock:true})),
    play("친구 관계","선의 색을 말로 바꿔요","서로 친구이거나 서로 모르는 사이인 모임이에요. 빨강은 친구, 파랑은 모르는 사이로 읽어요.",
      S=>ctl(picks("관계를 바꾸면","swap",["원래대로","두 색 교환"],S.swap))+note("2, 3, 4번은 "+(S.swap?"모두 서로 친구예요.":"서로 모르는 세 사람이에요.")),
      S=>net({...graph(6,(i,j)=>S.swap?3-demo(i,j):demo(i,j)),group:[1,2,3],lock:true}),"한쪽만 상대를 안다면 두 사람 사이를 한 선으로 나타내기 어려워요."),
    play("더 많은 점","색칠을 다 살펴볼 수 있을까요?","점이 늘면 선마다 두 선택이 쌓여요. 네 명끼리 한 색인 모임을 찾으려면 삼각형보다 더 많은 선을 맞춰야 해요.",
      S=>ctl(slide(S,"size","점 수",5,10))+note("선 "+pairs(S.size).length+"개에 두 색을 칠하는 방법은 "+num(2**pairs(S.size).length)+"가지예요."),
      S=>net({...graph(S.size,ring),lock:true}),"여섯 명 이상이면 그중 여섯 명만 골라도 한 색 삼각형이 있어요. 네 명의 모임은 별도 증명이 필요해요.")
  ],{0:()=>graph(6),1:()=>graph(6,demo),2:()=>graph(5),3:()=>({red:3}),5:()=>({swap:0}),6:()=>({size:6})},
  (S,k)=>{
    if(k==="colorIndex")S.brush=S.colorIndex+1;
    if(k!=="dot")return;
    if(S.step===1){if(S.group.length===3)S.group=[];if(!S.group.includes(S.dot))S.group.push(S.dot);return;}
    if(!S.group.length)S.group=[S.dot];
    else{if(S.dot!==S.group[0])S.ink[edge(S.dot,S.group[0])]=S.brush;S.group=[];}
  },{...proofs,fill:S=>Object.assign(S,graph(S.count,S.count===5?ring:demo)),wipe:S=>Object.assign(S,graph(S.count)),again:S=>S.group=[],hint:S=>S.group=triangles(S)[0]});
  const resetGraph=ramsey.enter;
  ramsey.enter=S=>{
    const last=S.count===6&&S.ink;
    resetGraph(S);
    if(S.step===1&&last)for(const k in last)if(last[k])S.ink[k]=last[k];
  };

  const truth=v=>v?"참":"거짓";
  function logicGrid(n,h,b,fn,r){
    const cases=[[1,1],[1,0],[0,1],[0,0]],values=cases.map(([a,b])=>+fn(a,b));
    const correct=S=>S.cells.filter((v,i)=>v===values[i]).length;
    return play(n,h,b,S=>ctl(picks("그림에서 줄을 고른 뒤 답해요","bit",["거짓","참"],S.cells[S.focus]))+
      note("P "+truth(cases[S.focus][0])+", Q "+truth(cases[S.focus][1])+" → "+(S.cells[S.focus]<0?"?":S.cells[S.focus]===values[S.focus]?"맞아요!":"다시 생각해요.")),
      S=>({B:[["P","Q",n],...cases.map(([a,b],i)=>[truth(a),truth(b),S.cells[i]<0?"?":truth(S.cells[i])])].flatMap((row,i)=>row.map((t,j)=>
        tile("cell"+i+j,(j-1)*65+(i-2)*60,(i-2)*60-(j-1)*65,t,!i?"navy":j===2&&S.cells[i-1]>=0?S.cells[i-1]===values[i-1]?"green":"bad":S.focus===i-1?"sun":"white",i?["focus",i-1]:null,60,{font:17})))}),
      r,S=>[["맞힌 줄",correct(S)+" / 4",1],["선택한 줄",S.focus+1]]);
  }
  const blank=()=>({focus:0,cells:[-1,-1,-1,-1]});
  const logic=lesson("prop-logic","참과 거짓으로 말 다듬기","약속을 어긴 경우만 골라 볼까요?","명제 진리표 대우 역 반례 부정",[
    logicGrid("그리고","두 스위치가 다 켜져야 해요","참과 거짓을 가릴 수 있는 문장을 <b>명제</b>라고 해요. 두 명제 P와 Q가 모두 참일 때만 ‘그리고’가 참이에요.",(a,b)=>a&&b,"logic 앱의 논리 회로처럼 입력마다 결과를 적은 표가 진리표예요."),
    logicGrid("또는","하나라도 켜지면 돼요","버스나 지하철을 타면 할인을 받아요. 둘 다 탔을 때도 조건을 채워요. ‘또는’의 네 줄을 채우세요.",(a,b)=>a||b,"둘 중 딱 하나만 고르는 규칙과 달리 둘 다 참인 줄도 참이에요."),
    logicGrid("아니다","P의 값만 뒤집어요","‘비가 온다’의 <b>부정</b>은 ‘비가 오지 않는다’예요. Q를 바꿔도 P의 부정은 달라지지 않아요.",a=>!a,"같은 문장을 두 번 부정하면 처음 값으로 돌아와요."),
    logicGrid("P→Q","약속을 어긴 줄은 어디일까요?","‘숙제를 하면(P) 도장을 준다(Q)’는 약속이에요. 숙제를 했는데 도장을 못 받은 경우만 거짓으로 채우세요.",(a,b)=>!a||b,"숙제를 안 한 날은 도장을 주든 말든 이 약속을 어긴 게 아니에요."),
    ask("역과 대우","원래 말과 뜻이 같은 것은요?","‘4의 배수이면 짝수다’에서 앞뒤만 바꾸면 <b>역</b>, 둘 다 부정하고 바꾸면 <b>대우</b>예요.",
      ["짝수면 4의 배수","홀수면 4의 배수가 아님","4의 배수가 아니면 홀수"],1,"대우는 원래 말과 거짓인 경우가 같아요. 6을 넣으면 나머지 두 말은 틀려요.","대우가 틀리려면 Q가 거짓이고 P가 참이어야 해요.",null,["Q→P","¬Q→¬P","¬P→¬Q"]),
    play("반례","홀수는 다 소수일까요?","1보다 큰 홀수 중 소수가 아닌 수를 눌러요. ‘모두’라는 말을 깨는 예 하나를 <b>반례</b>라고 해요.",
      S=>ctl(pickN("후보","odd",[3,5,7,9,11],S.odd,""))+note(S.odd===9?"9 = 3 × 3이에요. 홀수지만 소수가 아니에요.":S.odd+"은 소수라서 반례가 되지 않아요."),
      S=>strip([3,5,7,9,11],(S.odd-3)/2,"candidate"),"맞는 예를 여럿 모아도 살펴보지 않은 수에서 반례가 나올 수 있어요."),
    ask("부정하기","‘모두’의 반대를 골라요","‘모든 상자가 비었다’를 부정해 보세요. 상자 하나만 차 있어도 원래 말은 틀려요.",
      ["모두 차 있다","빈 상자가 있다","비지 않은 상자가 있다"],2,"하나라도 비지 않으면 충분해요.","반대로 ‘빈 상자가 있다’의 부정은 ‘빈 상자가 하나도 없다’예요.",S=>piles([[0,0,0],[1,1,1],[0,0,1],[0,1,0]][S.answer+1]))
  ],{0:blank,1:blank,2:blank,3:blank,5:()=>({odd:3})},(S,k)=>{
    if(k==="bit")S.cells[S.focus]=S.bit;
    if(k==="candidate")S.odd=3+2*S.candidate;
  });

  const primes=[2,3,5,7,11,13];
  const product=S=>primes.slice(0,S.limit).reduce((a,b)=>a*b,1);
  const contra=lesson("contradiction","모순으로 증명하기","반대로 놓으면 어디서 막힐까요?","귀류법 모순 무리수 소수 대우 직접 증명",[
    proof("반대로","가장 큰 정수가 있을까요?","끝이라고 붙인 표지판 너머에 길이 더 있다면 이상하겠죠? 결론을 부정해 <b>모순</b>을 찾는 방법이 귀류법이에요.",
      ["가장 큰 정수 M이 있다고 가정해요.","M에 1을 더해도 정수예요.","M+1은 M보다 커서 ‘가장 크다’와 부딪혀요.","그래서 가장 큰 정수는 없어요."],
      ["최대 M","M+1","M+1>M","없음"],"단지 이상해 보이는 것으로는 부족해요. 동시에 참일 수 없는 두 말을 찾아야 해요."),
    play("홀수 제곱","짝을 짓고 하나를 남겨요","홀수는 정수 k를 써서 2k+1로 적어요. 제곱하면 4k²+4k+1이에요. 앞 두 항을 2로 묶어 보세요.",
      S=>ctl(slide(S,"k","정수 k",-3,5))+note("("+ (2*S.k+1)+")² = 2 × "+(2*S.k*(S.k+1))+" + 1이에요."),
      S=>strip([2*S.k+1,"제곱",(2*S.k+1)**2,"홀수"],3,null),"어떤 정수 k에도 2(2k²+2k)+1 꼴이에요. 조건에서 결론으로 바로 가는 직접 증명이에요."),
    ask("짝수 제곱","제곱이 짝수면 원래 수도 짝수","이 말을 <b>대우</b>로 증명하려면 정수 n에 대해 무엇을 보이면 될까요?",
      ["짝수의 제곱은 짝수","홀수의 제곱은 홀수","제곱이 홀수면 홀수"],1,"결론을 부정한 ‘n이 홀수’에서 출발해요.","바로 앞에서 보인 결과를 이제 거꾸로 추론하는 데 쓸 수 있어요.",null,["짝→짝","홀→홀","n² 홀"]),
    proof("루트 2","분수를 끝까지 줄였는데요?","√2를 분수로 쓸 수 있다고 해 봐요. 더 약분할 수 없는 양의 정수 a, b로 √2 = a/b라 놓아요.",
      ["두 변을 제곱하고 b²을 곱하면 a² = 2b²이에요.","a²이 짝수라 a도 짝수예요. a = 2k라 써요.","4k² = 2b²에서 b² = 2k²이므로 b도 짝수예요.","둘 다 2로 약분돼요. 처음 조건과 모순이라 √2는 분수로 쓸 수 없어요."],
      ["a² 짝","a 짝","b 짝","약분"],"처음에 기약분수로 고른 까닭은 마지막에 약분이 된다는 사실과 부딪히게 하려는 거예요."),
    play("곱에 1 더하기","나머지가 모두 1이에요","첫 소수 몇 개를 곱하고 1을 더해요. 고른 소수로 이 수를 나누면 무엇이 남나요?",
      S=>ctl(slide(S,"limit","앞에서 고른 소수 수",2,6))+note(primes.slice(0,S.limit).join(" × ")+" + 1 = <b>"+(product(S)+1)+"</b>이에요."),
      S=>strip(primes.slice(0,S.limit).map(p=>p+"…"+((product(S)+1)%p)),-1,null),"카드는 나눈 수와 나머지예요. 30031 = 59 × 509처럼 새 수 자체는 합성수일 수도 있어요."),
    proof("소수의 끝","빠진 소수가 꼭 있어요","소수를 전부 적은 유한한 명단이 있다고 가정해요. 명단 속 소수를 모두 곱한 값을 P라고 불러요.",
      ["P보다 하나 큰 수 N = P+1을 만들어요.","명단의 어느 소수로 나눠도 나머지가 1이에요.","N은 1보다 커서 소인수가 있어요. 그 소수는 명단에 없어요.","전부 적었다는 가정과 모순이에요. 소수는 끝없이 많아요."],
      ["P+1","나머지 1","새 소수","무한"],"number 앱의 소인수분해에서처럼 합성수도 소수로 나눌 수 있다는 점이 핵심이에요."),
    ask("방법 비교","같은 결론에 다른 길로 가요","‘n²이 짝수면 n도 짝수’에서 n²은 짝수이고 n은 홀수라고 함께 놓았어요. 어떤 출발인가요?",
      ["직접 증명","대우 증명","모순 증명"],2,"조건과 결론의 부정을 함께 놓았어요. 홀수의 제곱은 홀수라 가정과 충돌해요.","직접 증명은 조건에서 시작해요. 대우 증명은 결론의 부정에서 조건의 부정을 이끌어요.",null,["P","¬Q","P와 ¬Q"])
  ],{1:()=>({k:2}),4:()=>({limit:3})},null,proofs);

  const postage=S=>3*S.three+5*S.five;
  const strong=lesson("strong-induction","귀납법 더 깊이: 앞의 모두를 쓰기","바로 앞 한 칸으로 충분할까요?","강한 귀납법 소인수분해 우표 말 반례 시작",[
    play("첫 칸","어디까지 이어지나요?","number 앱의 도미노처럼 <b>수학적 귀납법</b>에는 시작과 다음 칸으로 넘어가는 규칙이 필요해요.",
      S=>ctl(picks("확인한 것","mode",["첫 칸만","연결만","둘 다"],S.mode))+note(["첫 칸만 확실해요.","시작이 없어 한 칸도 보장할 수 없어요.","1에서 시작해 원하는 자연수까지 갈 수 있어요."][S.mode]),
      S=>({B:ids(6).map(i=>part("bar","stone"+i,(i-2.5)*80,0,{w:28,d:68,h:90,m:S.mode===2||!S.mode&&!i?"acc":"steel"})),W:S.mode?ids(5).map(i=>({from:"stone"+i,to:"stone"+(i+1),arrow:1})):[]}),
      "다음 칸 규칙은 특정한 몇 칸에서만 확인해서는 부족해요."),
    ask("다음 칸","홀수의 합에 무엇을 더할까요?","처음 k개 홀수의 합이 k²이라고 놓아요. 첫 칸은 1 = 1²이에요. (k+1)²을 만들려면 무엇을 더할까요?",
      ["2k−1","2k+1","k+1"],1,"(k+1)²−k² = 2k+1이에요. 바로 다음 홀수예요.","임의의 k에서 이 연결을 확인했으니 1부터 시작해 계속 갈 수 있어요.",null,["2k−1","2k+1","k+1"]),
    play("앞의 모두","36을 두 수로 쪼개요","바로 앞 35만 알아서는 36을 쪼개기 어려워요. <b>강한 귀납법</b>은 2부터 35까지의 결과를 모두 쓸 수 있어요.",
      S=>ctl(pickN("36의 약수","factor",[2,3,4,6],S.factor,""))+note(S.factor+"와 "+36/S.factor+" 모두 2 이상 36 미만이에요."),
      S=>strip([S.factor,"×",36/S.factor,"=",36],0,null),"두 약수를 각각 소수의 곱으로 적은 뒤 한 줄로 이으면 돼요."),
    proof("소수의 곱","2 이상인 정수를 빠짐없이 봐요","소수 한 개도 소수의 곱으로 쳐요. 1은 이번 주장에서 빼요.",
      ["첫 수 2는 그 자체가 소수예요.","2부터 k까지 된다고 놓아요. k+1이 소수면 끝이에요.","합성수면 k+1 = ab로 쪼개요. a와 b는 모두 2 이상 k 이하예요.","가정에 따라 a와 b를 소수의 곱으로 적고 이어 붙이면 돼요."],
      ["2","소수","a × b","이어 붙임"],"이 증명은 소수의 곱으로 쓸 수 있다는 데까지예요. 그 방법이 유일한지는 따로 보여야 해요."),
    play("우표 표","8원부터 세 칸을 채워요","3원짜리와 5원짜리 우표를 붙여 8, 9, 10원을 만들어 보세요. 합이 맞으면 해당 칸이 초록색으로 바뀌어요.",
      S=>ctl(pickN("3원짜리","three",[0,1,2,3],S.three,"장")+pickN("5원짜리","five",[0,1,2],S.five,"장"))+
        note("지금 "+postage(S)+"원이에요. "+(S.filled.every(Boolean)?"이제 각 금액에 3원씩 더하면 8원 이상을 다 만들어요.":"세 금액을 모두 찾아보세요.")),
      S=>({B:[...S.filled.map((v,i)=>tile("sum"+i,(i-1)*130,-75,i+8+"원",v?"green":"white",null,95)),...ids(S.three+S.five).map(i=>tile("stamp"+i,(i-2)*78,80,i<S.three?"3원":"5원",i<S.three?"sun":"violet"))]}),
      "11원 이상은 3원을 빼도 8원 이상이에요. 앞에서 만든 금액에 3원 한 장을 붙이면 돼요."),
    ask("말의 색","‘모든 말은 같은 색’의 오류는?","① 한 마리면 같은 색이에요. ② 임의의 k마리가 같은 색이라면 k+1마리 중 앞 k마리도, 뒤 k마리도 각자 한 색이에요. ③ 두 무리는 꼭 겹치므로 서로 같은 색이에요.",
      ["① 시작","② 무리의 크기","③ 겹치는 말"],2,"k=1이면 두 마리 중 한 마리씩 남아 겹치지 않아요. 1에서 2로 못 넘어가요.","겹치는 말 수는 k−1이에요. 첫 연결부터 확인해요.",
      S=>{
        const n=[3,1,3,2][S.answer+1];
        const B=ids(n).map(i=>part("discrete2Horse","horse"+i,(i-(n-1)/2)*164,0,{m:i===n-1?"card":"navy"}));
        return {B,L:B.map((b,i)=>under(b,n===1?"한 마리":i===0?"앞 무리":i===n-1?"뒤 무리":"겹침"))};
      }),
    ask("시작 누락","연결만 맞으면 충분할까요?","‘1 이상인 모든 n은 2 이상이다.’ n이 2 이상이면 n+1도 2 이상이에요. 무엇을 빠뜨렸나요?",
      ["n=1 확인","n+1로 가는 규칙","두 수의 크기 비교"],0,"1은 2보다 작아요. 시작을 2로 바꾸면 그때부터는 참이에요.","시작점을 옮기면 증명한 주장의 범위도 달라져요.",null,["n=1","n+1","비교"])
  ],{0:()=>({mode:0}),2:()=>({factor:3}),4:()=>({three:0,five:0,filled:[false,false,false]})},(S,k)=>{
    if(["three","five"].includes(k)&&postage(S)>=8&&postage(S)<=10)S.filled[postage(S)-8]=true;
  },proofs);

  const square=(i,n,t,m,hit,extra)=>tile("sq"+n+"_"+i,(i%n-(n-1)/2)*360/n,(Math.floor(i/n)-(n-1)/2)*360/n,t,m,hit,360/n-2,extra);
  const near=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
  const dark=i=>(i%8+Math.floor(i/8))%2===0;
  const spaces=S=>ids(64).filter(i=>i!==0&&i!==63&&!S.tiles[i]);
  const chess=S=>({B:ids(64).filter(i=>i&&i!==63).map(i=>{
    const v=S.tiles[i];
    return square(i,8,v||"",v?v%2?"sun":"green":i===S.start?"acc":S.color&&dark(i)?"navy":"white",S.step===0?["place",i]:null,{h:v?18:7,font:15});
  })});
  const puzzle=()=>[...seq(15,i=>i+1),0];
  const inv=a=>pairs(16).filter(([i,j])=>a[i]&&a[j]&&a[i]>a[j]).length;
  const bottom=a=>4-Math.floor(a.indexOf(0)/4);
  const board=S=>({B:S.arr.map((t,i)=>square(i,4,t||"",!t?"navy":t===i+1?"white":"sun",["moveTile",i],{h:t?18:4,font:26}))});
  const deal=S=>{
    S.arr=puzzle();
    if(S.layout===1)[S.arr[13],S.arr[14]]=[15,14];
    if(S.layout===2)[S.arr[11],S.arr[15]]=[0,12];
    S.answer=-1;
  };
  const initialPuzzle=()=>({arr:puzzle(),layout:0});
  const stat=S=>[["역전 수",inv(S.arr)],["아래서 빈칸 줄",bottom(S.arr)],["합",inv(S.arr)+bottom(S.arr),1]];
  const invariant=lesson("invariant","변하지 않는 것으로 불가능 보이기","움직여도 남는 단서를 찾아요.","불변량 체스판 도미노 홀짝 15 퍼즐 역전",[
    play("덮어 보기","반대쪽 두 귀퉁이를 뺐어요","8 × 8 판에서 마주 보는 두 귀퉁이를 뺐어요. 변을 맞댄 두 칸을 차례로 눌러 도미노를 놓아요. 같은 번호가 한 조각이에요.",
      S=>ctl(act("undo","한 조각 빼기")+act("empty","비우기",1))+note(S.msg||"62칸이면 31조각으로 딱 맞을까요?"),
      chess,"빈칸이 짝수라는 것만으로는 덮을 수 있는지 알 수 없어요.",S=>[["남은 칸",spaces(S).length,1],["놓은 조각",S.moves.length]]),
    play("색으로 세기","어느 색이 더 많을까요?","판을 번갈아 색칠해요. 빠진 두 칸은 모두 검은색이에요. 검은 칸과 흰 칸의 수를 순서대로 고르세요.",
      S=>ctl(picks("검정과 흰색","answer",["31과 31","30과 32","32와 30"],S.answer))+note(S.answer<0?"원래 두 색은 32칸씩이에요.":(S.answer===1?"맞아요. ":"다시 세어 봐요. ")+"검정 "+spaces(S).filter(dark).length+"칸, 흰색 "+spaces(S).filter(i=>!dark(i)).length+"칸이에요."),
      chess,"조각마다 검정 하나와 흰색 하나를 덮어요. 두 색의 개수 차이가 그대로 남아요."),
    proof("불가능 증명","끝에 남아야 할 차이를 봐요","동작을 해도 바뀌지 않는 값을 <b>불변량</b>이라고 해요. 흰 칸 수에서 검은 칸 수를 빼 볼게요.",
      ["처음 차이는 32−30 = 2예요.","한 조각을 놓으면 두 색이 한 칸씩 줄어요.","몇 조각을 놓아도 차이는 2예요.","다 덮었다면 차이는 0이어야 해요. 그래서 다 덮을 수 없어요."],
      ["차이 2","각각 −1","여전히 2","0 불가"],"시작과 목표의 불변량이 다르면 중간 과정을 다 찾아보지 않아도 돼요."),
    play("돌 옮기기","한 번에 두 개씩 옮겨요","처음 왼쪽에 돌 다섯 개, 오른쪽에 한 개가 있어요. 두 개씩 옮겨 왼쪽에 두 개만 남길 수 있을까요?",
      S=>ctl(act("left","왼쪽으로")+act("right","오른쪽으로")+picks("왼쪽 두 개","answer",["가능","불가능"],S.answer))+
        note(S.answer<0?"왼쪽 돌 수의 홀짝을 지켜보세요.":(S.answer?"맞아요. ":"다시 봐요. ")+"홀수에 2를 더하거나 빼도 홀수예요."),
      S=>piles([S.stones,6-S.stones],["왼쪽","오른쪽"],"stone"),"전체 개수도 그대로지만 목표도 합이 6이라서 그것만으로는 가려낼 수 없어요."),
    play("15 퍼즐","빈칸 옆 숫자를 눌러요","윗줄부터 왼쪽에서 오른쪽으로 읽어요. 빈칸을 빼고 큰 수가 작은 수보다 먼저 나온 쌍을 <b>역전</b>이라고 해요.",
      S=>ctl(act("restore","줄 맞추기"))+note("역전 "+inv(S.arr)+"쌍이에요. 가로 이동은 순서를 유지하고 세로 이동은 숫자 세 개를 건너뛰어요."),
      board,"세로 이동은 세 쌍의 순서를 뒤집어 역전 수의 홀짝과 아래서 센 빈칸 줄의 홀짝을 함께 바꿔요.",stat),
    play("풀릴까요","역전 수와 빈칸 줄을 더해요","목표는 1부터 15까지 차례로 놓고 오른쪽 아래를 비우는 거예요. 목표의 합은 0+1이에요. 움직여도 합의 홀짝은 같아요.",
      S=>ctl(picks("시작 판","layout",["정렬","14와 15 교환","12 이동"],S.layout)+picks("정렬 가능?","answer",["가능","불가능"],S.answer))+
        note(S.answer<0?"아래에서 센 줄과 역전 수를 더해요.":(S.answer===1-(inv(S.arr)+bottom(S.arr))%2?"맞아요. ":"다시 따져 봐요. ")+(S.layout===1?"합이 짝수라 목표에 못 가요.":"이 판은 목표에서 한 동작들을 되돌리면 돼요.")),
      board,"불변량이 같다는 사실만으로 가능하다고 결론짓지 마세요. 여기서는 되돌리는 길도 알아요.",stat),
    play("방법 짝짓기","문제에 맞는 도구를 찾아요","세 문제를 바꿔 가며 가장 잘 맞는 첫 전략을 고르세요.",
      S=>ctl(picks("문제","task",["생일 겹침","소수의 곱","판 덮기"],S.task)+picks("전략","answer",["불변량","비둘기집","강한 귀납법"],S.answer))+
        note(S.answer<0?"어떤 정보를 쓸 수 있나요?":(S.answer===(S.task+1)%3?"맞아요. ":"다시 골라요. ")+["날짜를 칸으로 써요.","작은 두 약수의 결과를 써요.","두 색의 차이를 봐요."][S.task]),
      S=>strip([["사람","날짜","겹침"],["a","b","ab"],["흰 칸","검은 칸","차이"]][S.task],S.answer,null),"모든 경우라는 말이 의심스러우면 반례를 찾고, 부정했을 때 모순이 생기는지도 살펴봐요.")
  ],{0:()=>({tiles:{},moves:[],start:-1,color:false,msg:""}),1:()=>({tiles:{},color:true}),3:()=>({stones:5}),4:initialPuzzle,5:()=>({...initialPuzzle(),arr:[...seq(13,i=>i+1),15,14,0],layout:1}),6:()=>({task:0})},
  (S,k)=>{
    if(k==="place"){
      const i=S.place;
      if(S.tiles[i])S.msg="이미 덮은 칸이에요.";
      else if(S.start<0){S.start=i;S.msg="바로 옆 빈칸을 고르세요.";}
      else{
        if(near(S.start,i,8)){
          S.moves.push([S.start,i]);
          S.tiles[S.start]=S.tiles[i]=S.moves.length;
          S.msg="남은 칸은 "+spaces(S).length+"개예요.";
        }else S.msg="변을 맞댄 두 칸을 다시 골라요.";
        S.start=-1;
      }
    }
    if(k==="layout")deal(S);
    if(k==="task")S.answer=-1;
    if(k==="moveTile"){
      const i=S.arr.indexOf(0),j=S.moveTile;
      if(near(i,j,4))[S.arr[i],S.arr[j]]=[S.arr[j],0];
    }
  },{...proofs,undo:S=>{for(const i of S.moves.pop()||[])delete S.tiles[i];S.start=-1;S.msg="";},
    empty:S=>invariant.enter(S),left:S=>S.stones=Math.min(5,S.stones+2),right:S=>S.stones=Math.max(1,S.stones-2),restore:S=>S.arr=puzzle()});
  return [pigeon,ramsey,logic,contra,strong,invariant];
})();
