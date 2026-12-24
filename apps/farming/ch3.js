"use strict";
ART.farming3Field=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,15,MAT.card)+cube(5,5,15,w-10,d-10,3,o.cold?MAT.steel:o.crop?MAT.teal:MAT.card);
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=15+i*30,y=14+j*27,t=18+o.crop*10,c=o.cold?"#7492aa":o.crop===3?"#b57720":"#26764b";
    if(!o.crop){s+=disc(x,y,19,3,"#976133",NOL);continue;}
    for(const a of [-1,1])s+=pg([[x,y,18],[x+a*3,y,t-5],[x+a*12,y,t],[x+a*4,y,t-10]],c,NOL);
    s+=line([[x,y,18],[x,y,t+4],[x+6,y,t]],c,2);
    if(o.crop===3)for(let k=0;k<4;k++)s+=disc(x+4+k*2,y,t+4-k*3,3,"#ffcc47",NOL);
    if(o.cold)s+=disc(x,y,t+3,3,"#fff",NOL);
  }
  if(o.flag)s+=cyl(10,10,18,2,112,MAT.card)+pg([[10,10,130],[65,10,130],[53,10,117],[65,10,104],[10,10,104]],"#db5641");
  return s;
};
SIZE.farming3Field=[150,110,58];
ART.farming3Sky=(w,d,h,o)=>{
  const x=w/2,y=d/2,t=h-33;
  if(o.cloud){
    let s="";
    if(o.rain)for(let i=-3;i<=3;i++)s+=line([[x+i*9,y,t-18],[x+i*9-6,y,9]],"#418bc6",3);
    for(const [u,v,r] of [[-24,0,19],[0,9,25],[24,0,17],[0,-4,19]])s+=disc(x+u,y-u,t+v,r,o.rain?"#60799b":"#bacbd8",NOL);
    return s;
  }
  return seq(12,i=>{
    const a=i*Math.PI/6;
    return line([24,31].map(r=>[x+r*Math.cos(a)/2/C,y-r*Math.cos(a)/2/C,t+r*Math.sin(a)]),"#ef9836",3);
  }).join("")+disc(x,y,t,19,"#ffbf35",NOL);
};
SIZE.farming3Sky=[100,72,100];
ART.farming3Orbit=(w,d,h,o)=>{
  const [cx,cy]=P(w/2,d/2,h/2);
  const label=(x,y,msg,size,color)=>`<text x="${x}" y="${y}" style="font-size:${size}px;font-weight:800;text-anchor:middle;fill:${color};stroke:none">${msg}</text>`;
  let s=`<g transform="translate(${cx} ${cy})"><ellipse rx="262" ry="175" cy="7" style="fill:#9eb4c0"/><ellipse rx="262" ry="175" style="fill:#fffaf0"/>`;
  o.names.forEach((name,i)=>{
    const a=(i-3)*Math.PI/12,x=Math.cos(a),y=-Math.sin(a),color=["#267652","#176b9a","#aa581f","#57528e"][Math.floor(i/6)];
    const active=i===o.pos;
    s+=`<path d="M${x*174} ${y*101} L${x*200} ${y*120}" style="stroke:${color};stroke-width:4"/>`;
    if(active)s+=`<circle cx="${x*186}" cy="${y*110}" r="12" style="fill:#ffbd26;stroke:#ad571b"/>`;
    s+=label(x*229,y*147,o.open.includes(i)?name:((i+21)%24)*15+"°",16,active?"#c34220":color);
  });
  return s+`<circle r="29" style="fill:#74bddd"/><path d="M-23 -10L-8 -23 14 -14 4 -4 16 4 0 22 -9 4Z" style="fill:#398660;stroke:none"/>`+label(0,-53,o.caption,22,"#233b55")+label(0,63,"해의 위치 "+((o.pos+21)%24)*15+"°",17,"#445871")+"</g>";
};
SIZE.farming3Orbit=[340,340,35];
const [SEASON,SOLARTERM,FARMCAL,DURE,PUMASI]=(()=>{

  const lesson=(id,title,sub,key,init,rows,acts={},changed)=>{
    const steps=rows.map(([n,h,b,draw,c,r,hud,legend])=>({n,h,b:`<p>${b}</p>`,k:c?"직접 해보기":"개념",c,r,hud,legend,
      scene:S=>{const v=draw(S);if(!Array.isArray(v))return v;
        const B=v.map(([id,,art,opt],i)=>part(art,id,(i-(v.length-1)/2)*210,0,opt));
        return {B,L:B.map((b,i)=>i%2?above(b,v[i][1],{dy:-43}):under(b,v[i][1]))};
      }}));
    return {id,title,sub,key,legend:EX,init:()=>({step:0,...init()}),steps,acts,changed,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud?.(S)||[["살펴볼 것",steps[S.step].n,0]]};
  };
  const ui=(controls,msg)=>ctl(controls)+`<p>${msg}</p>`;
  const pick=(S,key,label,list)=>picks(label,key,list,S[key]);
  const slide=(S,key,label,min,max,u)=>range(label,key,S[key],min,max,1,S[key]+u,min+u,max+u);
  const field=(t,crop,cold=false,flag=false,id="rice")=>[id,t,"farming3Field",{crop,cold,flag,h:flag?130:crop?58:20}];
  const crew=(n,t=n+"명",id="team")=>[id,t,"crowd",{n,w:146,d:112}];
  const doc=(t,m="white",id="book")=>[id,t,"doc",{w:74,h:92,m}];
  const sky=(t,cloud=false,rain=false,h=100)=>["sky",t,"farming3Sky",{h,cloud,rain}];
  const bar=(t,n,m="sun",id="count")=>[id,t,"bar",{h:Math.max(3,n),m,grow:1}];
  const seasons=["봄","여름","가을","겨울"],jobs=["씨뿌리기","김매기","벼 베기","도구 손질"];
  const season=lesson("season","계절과 농사","보리울 논에서 벼를 키울 때를 찾아요.","해 높이 서리 늦추위 농사철",()=>({sun:1,grow:100,month:4,when:1,frost:0,area:0,order:[]}),[
    ["해 높이","한낮의 해가 오르내려요","햇빛은 손전등 빛 같아요. 비스듬히 비추면 빛이 넓게 퍼져요. 우리나라에서는 <b>한낮의 해</b>가 여름에 높고 겨울에 낮아요.",
      S=>[sky("한낮",false,false,[133,210,133,65][S.sun]),field(seasons[S.sun]+" 논",[1,2,3,0][S.sun])],
      S=>ui(pick(S,"sun","계절",seasons),["겨울보다 낮이 길어져요.","하지 무렵에는 낮도 길어요.","여름보다 낮이 짧아져요.","동지 무렵에는 낮도 짧아요."][S.sun]),"해 그림자로 시각을 읽는 해시계는 ancient 앱에서 만나요."],
    ["자랄 시간","추워지기 전에 익을까요?","씨앗에서 이삭까지 가려면 따뜻한 날이 필요해요. 여기서는 심은 뒤 120일이 지나야 익는다고 해요.",
      S=>[field("어린 모",1,false,false,"start"),bar(S.grow+"일",S.grow),field(S.grow>=120?"익은 벼":"덜 익음",S.grow>=120?3:2)],
      S=>ui(range("따뜻한 날","grow",S.grow,90,150,10,S.grow+"일","90일","150일"),S.grow<120?`${120-S.grow}일 모자라요.`:`필요한 날을 채우고 ${S.grow-120}일 남아요.`),"품종과 기온에 따라 익기까지 걸리는 날수가 달라요.",null,SIM],
    ["달력 보기","모를 옮길 달을 찾아요","보리울에서는 4월에 모를 키워요. 5월에 논에 물을 대고 6월에는 이미 심은 벼 사이의 풀을 뽑아요.",
      S=>[doc(S.month+"월"),field(["못자리","모내기","김매기"][S.month-4],S.month===6?2:1)],
      S=>ui(pickN("모내기할 달","month",[4,5,6],S.month,"월"),["아직 모가 작고 논에 물을 대기 전이에요.","모가 자랐고 논에 물도 있어요.","이 달에는 벌써 모가 논에 뿌리를 내렸어요."][S.month-4])],
    ["심는 때","앞당기거나 미루면 어때요?","같은 벼를 심어도 봄추위와 가을 추위 사이에 쓸 수 있는 시간이 달라요.",
      S=>[field(["일찍","계획대로","늦게"][S.when],1,!S.when,false,"start"),field(["냉해 위험","익은 벼","덜 익은 벼"][S.when],[1,3,2][S.when])],
      S=>ui(pick(S,"when","모내기",["한 달 먼저","계획대로","한 달 뒤"]),["찬물에 모가 뿌리내리기 어려울 수 있어요.","이 예에서는 추워지기 전에 이삭이 익어요.","가을 추위가 오기까지 익을 날이 짧아져요."][S.when])],
    ["늦추위","낮이 따뜻해도 밤을 살펴요","봄에 다시 추워지는 <b>늦추위</b>가 와요. 잎이 차갑게 식으면 수증기가 얼음 결정으로 붙어 서리가 내려요.",
      S=>[field(S.frost?"서리":"새싹",1,S.frost),doc(S.frost?"새벽 기록":"낮 기록",S.frost?"steel":"card")],
      S=>ui(pick(S,"frost","살펴볼 때",["낮","서리 내린 새벽"]),S.frost?"어린 잎이 얼어 상할 수 있어요. 밤 기온도 살펴요.":"낮 기온만으로는 새벽에 서리가 내릴지 알기 어려워요.")],
    ["고장 차이","같은 날 두 마을을 찾아가요","산 위와 바닷가는 같은 달에도 기온이 달라요. 두 마을에서 서리가 그치는 때를 비교해 봐요.",
      S=>[doc("5월 초","card"),field(S.area?"산골":"바닷가",S.area?0:1,S.area)],
      S=>ui(pick(S,"area","예시 마을",["바닷가","산골"]),S.area?"산골은 5월 중순까지 서리가 예상돼 모를 더 키워요.":"바닷가는 4월에 마지막 서리가 지나 논에 모를 옮겨요.")],
    ["한 해 표","계절마다 할 일을 채워요","봄부터 겨울까지 차례로 일을 골라요. 벼를 거둔 뒤에는 다음 해에 쓸 도구를 손질해요.",
      S=>S.order.length?S.order.map((v,i)=>field(seasons[i],[1,2,3,0][i],false,false,"plot"+i)):[field("봄을 기다려요",0)],
      S=>{const i=S.order.length;return table(seasons,[seasons.map((_,j)=>S.order[j]||"·")])+ui((i<4?chips(seasons[i]+"에 할 일","fill",[jobs[2],jobs[0],jobs[3],jobs[1]]):"")+act("clear","다시 채우기",1),S.miss?"그 일은 "+seasons[jobs.indexOf(S.miss)]+"에 해요.":i===4?"겨울 준비가 다음 봄으로 이어져요.":"빈칸을 채워 보세요.");}]
  ],{fill(S,t){S.miss=t===jobs[S.order.length]?"":t;if(!S.miss)S.order.push(t);},clear(S){S.order=[];S.miss="";}});

  const names="입춘 우수 경칩 춘분 청명 곡우 입하 소만 망종 하지 소서 대서 입추 처서 백로 추분 한로 상강 입동 소설 대설 동지 소한 대한".split(" ");
  const all=seq(24,i=>i),anchors=[0,3,9,21],spring=[1,2,4,5],terms=[5,8,17],tasks=["가을걷이","봄 파종","보리 베기"];
  const orbit=(pos,caption,open=all)=>({B:[part("farming3Orbit","wheel",0,0,{names,pos,caption,open})]});
  const goal=S=>S.step===2?anchors[S.found.length]:S.quarter*6+S.lines[S.quarter].length;
  const done=S=>S.step===2?S.found.length===4:S.lines[S.quarter].length===6;
  const dial=S=>range("해의 위치","angle",S.angle,0,23,1,S.angle*15+"°","춘분 0°","345°");
  const pos=S=>(S.angle+3)%24;
  const puzzle=S=>orbit(pos(S),done(S)?"완성":names[goal(S)]+" 놓기",S.step===2?S.found:S.lines.flat());
  const controls=S=>ui((S.step===4?pick(S,"quarter","계절",seasons):"")+dial(S)+(done(S)?"":act("place",names[goal(S)]+" 놓기"))+act("reset","다시",1),
    done(S)?"이 줄을 완성했어요.":S.error?`지금은 ${names[pos(S)]} 자리예요. ${josa(names[goal(S)],"은","는")} ${(goal(S)+21)%24*15}°에 놓아요.`:`${josa(names[goal(S)],"을","를")} 놓아 보세요. `+(S.step===2?["춘분 세 칸 전이에요.","각도를 재는 출발점이에요.","춘분에서 여섯 칸 뒤예요.","하지 맞은편이에요."][S.found.length]:"15°씩 옮겨 보세요."));
  const solar=lesson("solarterm","24절기 맞추기","해가 한 해 동안 가는 길에 이름을 놓아요.","황도 입춘 춘분 하지 동지 우수 경칩 청명 곡우",()=>({angle:0,found:[],quarter:0,lines:[[],[],[],[]],pair:0,job:0,word:0,years:1}),[
    ["해의 길","하늘에 이정표를 세워요","계절이 돌아오는 길에 세운 이정표가 <b>절기</b>예요. 달의 모양만 보면 해마다 같은 계절을 찾기 어려워 해의 자리를 기준으로 삼았어요.",
      ()=>orbit(0,"입춘"),null,"땅에서 볼 때 해가 별들 사이로 한 해 동안 지나가는 길을 황도라고 해요."],
    ["열다섯 도","한 바퀴를 똑같이 나눠요","원 한 바퀴 360°를 24로 나누면 15°예요. 춘분을 0°로 놓고 노란 해를 한 칸씩 옮겨 보세요.",
      S=>orbit(pos(S),names[pos(S)]),S=>ui(dial(S),`춘분에서 ${S.angle}칸 움직인 자리예요. 다음은 ${names[(pos(S)+1)%24]}이에요.`),"각도는 일정해도 지구가 해 둘레를 도는 빠르기가 달라 절기 사이 날수는 조금씩 달라요.",S=>[["한 칸","15°",0],["현재",names[pos(S)],1]],SIM],
    ["네 자리","입춘부터 동지까지 찾아요","입춘은 봄의 시작을 알려요. 춘분에는 밤낮의 길이가 비슷해요. 우리나라에서 낮이 가장 긴 때는 하지, 짧은 때는 동지예요.",
      puzzle,controls,null,S=>[["찾은 자리",S.found.length+" / 4",1]]],
    ["농사 짝","절기에 농사일을 이어요","보리울은 곡우 무렵에 봄씨를 뿌리고 망종 무렵에 보리를 베요. 상강 무렵엔 가을걷이를 마쳐요.",
      S=>[doc(names[terms[S.pair]],"card"),field(tasks[S.job],[3,0,3][S.job]),sky(["가을","봄","초여름"][S.job],false,false,[110,110,155][S.job])],
      S=>ui(pick(S,"pair","절기",terms.map(i=>names[i]))+pick(S,"job","할 일",tasks),S.job===(S.pair+1)%3?"보리울 달력과 맞아요.":"그 일은 "+names[terms[(S.job+2)%3]]+" 무렵이에요."),"고장과 해에 따라 실제 일하는 때는 달라요."],
    ["계절별 여섯","네 계절의 빈자리를 채워요","봄 315°, 여름 45°, 가을 135°, 겨울 225°부터 여섯 개씩 놓아요. 345° 다음은 0°예요.",
      puzzle,S=>controls(S),null,S=>[["계절",seasons[S.quarter],0],["놓은 절기",S.lines.flat().length+" / 24",1]]],
    ["봄의 이름","봄 소식을 이름에서 읽어요","봄 절기에는 눈과 비, 잠에서 깨는 동물처럼 사람들이 눈여겨본 변화가 담겼어요.",
      S=>orbit(spring[S.word],names[spring[S.word]],spring),
      S=>ui(pick(S,"word","이름 풀이",spring.map(i=>names[i])),["눈이 녹고 비가 내린다는 뜻이에요.","겨울잠을 자던 벌레가 놀라 깬다는 뜻이에요.","하늘이 맑고 밝아진다는 뜻이에요.","곡식을 기르는 봄비라는 뜻이에요."][S.word]),"절기 이름만 보고 그날 비가 올지 알 수는 없어요."],
    ["날짜 차이","같은 각도에 몇 시에 올까요?","계절이 한 바퀴 도는 데는 약 365일과 6시간이 걸려요. 평년 365일을 빼면 남는 시간을 모아 봐요.",
      S=>[doc(S.years+"년","card"),bar(S.years*6+"시간",S.years*6*6),doc("윤일 1일","white","leap")],
      S=>ui(slide(S,"years","365일씩 센 해",1,4,"년"),`약 ${6*S.years}시간 차이가 나요. 절기 시각이 자정을 넘으면 날짜도 바뀌어요.`),"양력은 윤년에 하루를 더해 차이를 줄여요. 실제 한 해의 남는 시간은 6시간보다 조금 짧아요.",null,SIM]
  ],{
    place(S){if(done(S))return;S.error=pos(S)!==goal(S);if(!S.error)(S.step===2?S.found:S.lines[S.quarter]).push(pos(S));},
    reset(S){if(S.step===2)S.found=[];else S.lines[S.quarter]=[];S.error=false;}
  },(S,k)=>{S.error=false;if(k==="quarter")S.angle=(S.quarter*6+21)%24;});
  solar.enter=S=>{S.error=false;};

  const signs=["개구리 울음","낮게 나는 제비","먹구름"];
  const trials=S=>{const random=rng(101+S.round*5+S.sign);return seq(20,()=>random()<.6);};
  const hitsFor=S=>trials(S).filter(Boolean).length;
  const start=S=>Math.max(S.sow+30,S.water),finish=S=>start(S)+120;
  const calendar=lesson("farmcal","농사 달력과 날씨 살피기","속담을 시험하고 농사 일정을 짜요.","음력 양력 윤달 농사직설 속담 측우기",()=>({year:1,sign:0,forecast:1,round:0,sow:1,water:31,delay:2}),[
    ["두 달력","열두 달의 길이를 견줘요","달력은 한 해의 시간표예요. <b>음력</b>은 달의 모양으로 한 달을 세고 <b>양력</b>은 해를 기준으로 한 해를 세요.",
      S=>[doc("음력 354일"),bar(11*S.year+"일 차이",44*S.year),doc("양력 365일","card","solar")],
      S=>ui(slide(S,"year","윤달 없이 센 기간",1,4,"년"),`한 해 약 11일씩, ${S.year}년이면 약 ${11*S.year}일 차이가 나요.`),"음력 열두 달을 약 354일로 잡았어요. 우리 음력에는 계절과 맞추려고 윤달을 넣기도 해요.",null,SIM],
    ["농서","책에 농사 경험을 모아요","농사짓는 방법을 적은 책을 <b>농서</b>라고 해요. 『농사직설』은 세종 때 만든 농서예요.",
      ()=>[field("논",2),doc("농사직설","card"),crew(2,"읽는 사람")],null,"보리울에서 책을 참고한다면 마을의 물 사정과 지난봄 기록도 함께 살필 수 있어요."],
    ["비 소식","속담 속 날씨를 맞혀요","‘제비가 낮게 날면 비가 온다’는 말이 있어요. 개구리가 크게 울거나 먹구름이 끼는 모습도 비 소식으로 보곤 했어요.",
      S=>[doc(signs[S.sign],"card"),sky(S.forecast?"맑음 예상":"비 예상",!S.forecast,!S.forecast)],
      S=>ui(pick(S,"sign","살핀 모습",signs)+pick(S,"forecast","옛말의 예상",["비","맑음"]),S.forecast?"이 모습은 비가 올 징조로 여겼어요.":"옛말과 같아요. 정말 비가 오는지도 살펴볼까요?")],
    ["속담 실험","스무 번 예측하면 몇 번 맞을까요?","선택한 모습이 보인 날마다 비를 예상해요. 예시로 비 올 확률을 60%로 정했어요. 높은 막대가 비 온 날이에요.",
      S=>{const sample=trials(S);return {B:chart(sample.map(v=>v?85:27),{sp:29,w:23,tone:i=>sample[i]?"acc":"sun"})};},
      S=>ui(pick(S,"sign","단서",signs)+act("again","20번 다시 시험"),`비가 와서 ${hitsFor(S)}번 맞고, 오지 않아 ${20-hitsFor(S)}번 틀렸어요.`),"실제 관측값은 아니에요. 단서가 없는 날과도 비교해야 이 단서가 얼마나 쓸모 있는지 알 수 있어요.",S=>[["시험",S.round+1+"회차",0],["맞은 비율",hitsFor(S)*5+"%",1]],SIM],
    ["일정 짜기","모와 논이 함께 준비될 날은?","4월 1일을 첫날로 세요. 씨를 뿌린 뒤 30일이 지나고 물도 와야 모내기를 해요. 그 뒤 120일이면 벼를 베요.",
      S=>[field(S.sow+"일째 파종",0,false,false,"seed"),field(start(S)+"일째 이앙",1),field(finish(S)+"일째 수확",3,false,false,"end")],
      S=>ui(slide(S,"sow","씨 뿌리는 날",1,20,"일째")+slide(S,"water","물 들어오는 날",31,60,"일째"),`${start(S)}일째 모내기해요. 모가 자란 뒤 물을 ${start(S)-S.sow-30}일 기다려요.`),null,S=>[["벼 베기",finish(S)+"일째",1]],SIM],
    ["비로 밀린 날","여유가 며칠 남을까요?","앞에서 정한 모내기가 비로 밀렸어요. 보리울에서는 180일째까지 벼 베기를 마치려고 해요.",
      S=>[doc(finish(S)+"일째 예정"),sky("비 "+S.delay+"일",!!S.delay,!!S.delay),field(finish(S)+S.delay+"일째 수확",3)],
      S=>{const spare=180-finish(S)-S.delay;return ui(slide(S,"delay","미룬 날수",0,15,"일"),`수확도 ${S.delay}일 밀려요. `+(spare<0?`기한을 ${-spare}일 넘겨요.`:`기한까지 ${spare}일 남아요.`));},"모내기부터 수확까지 걸리는 날수를 고정한 계산이에요.",null,SIM],
    ["비 기록","예상 옆에 관측값을 적어요","‘비가 올 것 같다’와 ‘비가 왔다’를 따로 적어요. 비가 온 날에는 얼마나 내렸는지도 기록하면 다음에 비교할 수 있어요.",
      S=>[sky(trials(S)[0]?"비":"맑음",trials(S)[0],trials(S)[0]),doc("관측 장부")],
      S=>ui(act("again","다른 표본 뽑기"),`실험 ${S.round+1}회차 첫날에는 비를 예상했고 ${trials(S)[0]?"비가 왔어요.":"비가 오지 않았어요."}`),"비의 양을 재는 측우기는 ancient 앱에서 만나요.",null,SIM]
  ],{again(S){S.round++;}});
  const days=(amount,n)=>Math.ceil(amount/n),span=n=>bar(n+"일",n*9);
  const plots=["윗논","아랫논","가운뎃논"];
  const dure=lesson("dure","두레","마을 일손을 모아 논을 돌면 며칠 걸릴까요?","공동 노동 농악 깃발 일손 논 순서",()=>({task:0,size:12,people:4,beat:0,away:1,first:0,record:0}),[
    ["바쁜 철","한꺼번에 손이 필요해요","여럿이 긴 줄을 함께 당기듯 마을 사람들이 일할 무리를 꾸려요. 농사일을 함께 하던 조직을 <b>두레</b>라고 해요.",
      S=>[crew(6,"두레"),field(S.task?"김매기":"모내기",S.task+1,false,true)],
      S=>ui(pick(S,"task","몰린 일",["모내기","김매기"]),S.task?"풀이 더 자라기 전에 여러 논을 매야 해요.":"물이 들어온 여러 논에 모를 제때 옮겨야 해요.")],
    ["혼자 하면","일의 양을 품으로 세요","여기서 <b>한 품</b>은 한 사람이 하루 일하는 양이에요. 논 한 칸을 매는 데 한 품이 든다고 해요.",
      S=>[crew(1),field(S.size+"칸",2),span(S.size)],
      S=>ui(slide(S,"size","논 크기",6,18,"칸"),`${S.size}품을 하루 한 품씩 하면 ${S.size}일 걸려요.`),"논의 크기와 풀의 양이 같다고 본 예시예요.",null,SIM],
    ["함께 하면","며칠째 일을 마칠까요?","같은 논을 여럿이 나눠 매요. 마지막 날에 조금만 일해도 하루로 세요.",
      S=>[crew(S.people),span(days(S.size,S.people))],
      S=>ui(slide(S,"people","일손",1,8,"명"),`${S.size}품을 하루 ${S.people}품씩 해요. 마지막 날 일은 ${(S.size-1)%S.people+1}품이에요.`),"사람마다 같은 속도로 일하고 서로 기다리는 시간은 뺐어요.",S=>[["걸린 날",days(S.size,S.people)+"일",1],["혼자보다 단축",S.size-days(S.size,S.people)+"일",0]],SIM],
    ["깃발과 장단","장단에 맞춰 손을 움직여요","두레를 나타내는 깃발을 세우고 농악을 울리기도 했어요. 한 장단에 모 한 포기를 심는 놀이로 속도를 비교해요.",
      S=>[field("두레기",1,false,true),crew(4),bar((S.beat?60:40)+"포기",S.beat?120:80)],
      S=>ui(pick(S,"beat","네 사람이 맞춘 장단",["10장단","15장단"]),`한 사람에 ${S.beat?15:10}포기씩 네 사람이 ${(S.beat?15:10)*4}포기를 심어요.`),"같은 시간에 친 장단 수를 바꾼 예시예요. 농악이 실제 작업 속도를 얼마나 바꿨는지는 알 수 없어요.",null,SIM],
    ["빠진 날","참여한 일손만 세어요","보리울 두레는 여섯 명이에요. 그날 일한 품을 적고 빠진 사람의 일은 다음 모임에서 따로 의논해요.",
      S=>[doc("출석 장부"),crew(6-S.away),span(days(12,6-S.away))],
      S=>ui(slide(S,"away","매일 빠진 사람",0,3,"명"),`하루 ${6-S.away}품씩 일해 12품을 ${days(12,6-S.away)}일째 마쳐요.`),"참여 방법과 빠진 날을 처리하는 규칙은 마을마다 달랐어요.",null,SIM],
    ["논 순서","물을 받은 논부터 돌아요","윗논은 첫날, 아랫논은 둘째 날, 가운뎃논은 셋째 날 물이 와요. 논마다 하루씩 걸려요. 고른 논부터 이 순서로 돌고 끝에 닿으면 윗논으로 이어요.",
      S=>seq(3,i=>{const k=(S.first+i)%3;return field((i+1)+"번째 "+plots[k],1,false,false,"plot"+k);}),
      S=>ui(pick(S,"first","첫 논",plots),`첫 논에서 ${S.first}일 기다려요. 셋째 논은 ${S.first+3}일째 마쳐요.`),"먼저 받은 물은 논에 남아 있다고 봐요.",null,SIM],
    ["남긴 것","다음 해에 무엇을 이어 갈까요?","두레로 함께 일하며 익힌 농악 가락이나 논을 도는 순서를 다음 사람에게 전할 수 있었어요.",
      S=>S.record?[doc("작업 순서"),field("첫 논",1)]:[field("두레기",2,false,true),crew(6,"농악대")],
      S=>ui(pick(S,"record","보리울에서 전할 것",["가락","작업 순서"]),S.record?`올해는 ${plots[S.first]}부터 돌았다고 적어요.`:"함께 익힌 가락을 마을 잔치에서 다시 연주해요.")]
  ]);

  const balance=n=>n>0?`${n}품 더 받았어요.`:n<0?`${-n}품 더 도왔어요.`:"받은 품과 준 품이 같아요.";
  const exchange=(n,reverse)=>{
    const a=part("crowd","help",reverse?150:-150,0,{n}),b=part("farming3Field","rice",reverse?-150:150,0,{crop:reverse?2:1});
    return {B:[a,b],L:[under(a,(reverse?"우리 집 ":"옆집 ")+n+"명"),above(b,reverse?"옆집 논":"우리 논",{dy:-46})],W:[link(a,b,{flow:go2()})]};
  };
  const pumasi=lesson("pumasi","품앗이","두 집이 주고받은 일손을 장부에 적어요.","품 품삯 두레 장부 도움",()=>({turn:0,got:3,gave:1,team:2,length:2,kind:0,pay:3,now:0,summer:1,fall:2}),[
    ["도움 왕복","오늘은 우리 논, 내일은 옆집 논","공을 주고받듯 서로 일손을 주고받는 일을 <b>품앗이</b>라고 해요. 보리울 두 집은 하루씩 서로 돕기로 했어요.",
      S=>exchange(2,S.turn),S=>ui(pick(S,"turn","일하는 날",["오늘","내일"]),S.turn?"우리 집 두 사람이 옆집 김매기를 도와요.":"옆집 두 사람이 우리 집 모내기를 도와요.")],
    ["품 장부","우리 집에서 본 장부를 써요","한 사람이 하루 도우면 한 품으로 적어요. 받은 품에서 우리가 도운 품을 빼 봐요.",
      S=>[bar("받음 "+S.got,S.got*22,"green","got"),doc("품 장부"),bar("도움 "+S.gave,S.gave*22)],
      S=>ui(slide(S,"got","받은 품",0,6,"품")+slide(S,"gave","도운 품",0,6,"품"),`${S.got} − ${S.gave} = ${S.got-S.gave}. `+balance(S.got-S.gave)),null,null,SIM],
    ["큰일 나누기","여섯 품을 며칠에 나눌까요?","보리울 두 집은 추수 때 받은 여섯 품만큼 다음 일에 가기로 했어요. 사람 수와 날수를 곱해 봐요.",
      S=>[crew(S.team),span(S.length),field(S.team*S.length+"품",3)],
      S=>ui(slide(S,"team","가는 사람",1,6,"명")+slide(S,"length","일하는 날",1,6,"일"),`${S.team}명 × ${S.length}일 = ${S.team*S.length}품이에요. `+balance(6-S.team*S.length)),"같은 인원이 매일 참여하는 예시예요. 실제로 품을 세는 방식은 당사자끼리 정해요.",S=>[["6품에 필요한 날",days(6,S.team)+"일",1]],SIM],
    ["두레와 비교","누가 일을 정했나요?","두 집이 서로 돕는 날을 정했어요. 마을 조직이 깃발을 들고 여러 논을 함께 도는 모습과 비교해요.",
      S=>S.kind?exchange(2,1):[field("두레기",2,false,true),crew(8,"마을 조직")],
      S=>ui(pick(S,"kind","두 집의 약속에 가까운 것은?",["두레","품앗이"]),S.kind?"두 집이 직접 일손을 주고받는 품앗이예요.":"두레는 마을에서 꾸린 조직이 함께 일하는 쪽이에요."),"인원수만으로 두 가지를 구별하기는 어려워요."],
    ["돈으로 주기","일손 대신 품삯을 계산해요","일한 대가로 주는 돈이나 물건을 <b>품삯</b>이라고 해요. 예시로 한 품에 동전 열 닢을 주기로 했어요.",
      S=>[crew(S.pay),doc("하루 품삯","card"),bar(10*S.pay+"닢",20*S.pay)],
      S=>ui(slide(S,"pay","하루 일한 사람",1,6,"명"),`${S.pay}품 × 10닢 = ${10*S.pay}닢이에요. 이 일은 돈으로 셈을 마쳐요.`),"열 닢은 계산용 예시로 정한 값이에요.",null,SIM],
    ["오늘의 도움","지금도 번갈아 도울까요?","두 이웃이 이삿짐을 나르거나 아이를 돌보는 시간을 나눠요. 옛 품앗이처럼 서로 시간을 내는 예예요.",
      S=>[crew(S.now?1:3,"돕는 이웃"),doc(S.now?"돌봄 시간표":"이사 일정"),crew(2,"도움받는 집","home")],
      S=>ui(pick(S,"now","함께 할 일",["이사","돌봄"]),S.now?"한 시간씩 번갈아 아이를 돌봐요.":"세 사람이 이삿날에 모이고 다음 이사 때 다시 만나요.")],
    ["계절 장부","여름과 가을에 나눠 도와요","봄에 네 품을 받았어요. 여름에는 두 명이 김매기를, 가을에는 한 명이 벼 베기를 도와요. 계절마다 날수를 정해요.",
      S=>[field("봄 4품 받음",1,false,false,"spring"),field("여름 "+2*S.summer+"품",2),field("가을 "+S.fall+"품",3,false,false,"fall")],
      S=>ui(slide(S,"summer","여름 두 명",0,3,"일")+slide(S,"fall","가을 한 명",0,4,"일"),`도운 품은 2 × ${S.summer} + ${S.fall} = ${2*S.summer+S.fall}품이에요. `+balance(4-2*S.summer-S.fall)),null,S=>[["일한 날",S.summer+S.fall+"일",0],["도운 품",2*S.summer+S.fall+"품",1]],SIM]
  ]);
  return [season,solar,calendar,dure,pumasi];
})();
