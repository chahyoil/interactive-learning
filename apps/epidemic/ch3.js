"use strict";

SIZE.epidemic3Pump=[96,72,112];
ART.epidemic3Pump=(w,d,h,o)=>{
  const m=mat(o,"teal");
  return cyl(48,36,0,30,8,MAT.steel)+cyl(48,36,8,19,12,m)+cyl(48,36,20,12,78,m)
    +cyl(48,36,94,16,8,m)+cyl(48,36,102,7,8,MAT.sun)
    +cube(46,32,64,41,10,10,m)+cube(77,32,55,10,10,10,m)
    +(o.removed?"":line([[48,36,90],[23,36,94],[5,36,55]],"#35445f",7)+cyl(5,36,49,5,10,MAT.card))
    +(o.water?line([[82,37,54],[82,37,7]],"#55b6ea",4)+disc(82,37,6,9,"#82cff2",NOL):"");
};
SIZE.epidemic3House=[80,68,82];
ART.epidemic3House=(w,d,h,o)=>{
  const m=mat(o,"card");
  return cube(0,0,0,w,d,50,MAT.white)
    +onF(12,0,19,34,d,"#35445f")+onF(45,16,22,18,d,"#7fb8e8")
    +onR(18,14,26,21,w,"#7fb8e8")
    +pg([[0,d,50],[40,d,h],[w,d,50]],m[1])
    +pg([[40,0,h],[40,d,h],[w,d,50],[w,0,50]],m[2])
    +(o.mark?disc(40,d+20,2,13,"var(--bad)","class='n'"):"");
};
SIZE.epidemic3Strip=[132,58,14];
ART.epidemic3Strip=(w,d,h,o)=>cube(0,0,0,w,d,h,MAT.white)
  +disc(22,29,h,10,"#aec2da")+disc(22,29,h,6,"#e7b39b",NOL)
  +onT(46,12,70,34,h,"#cdd8e5")+onT(49,15,64,28,h,"#fff")
  +onT(97,15,5,28,h,"#b73360")+(o.plus?onT(65,15,5,28,h,"#b73360"):"");

const [QUARANT,TESTSET,PPV,SNOW,TRACE]=(()=>{
  const step=(n,h,b,scene,c,r)=>({n,h,b:"<p>"+b+"</p>",scene,c,r,k:c?"직접 해보기":"개념"});
  const lesson=(id,title,sub,key,legend,initial,steps,goals,hud,acts={})=>({
    id,title,sub,key,legend,init:()=>({step:0,...initial}),steps,goals,hud,acts
  });
  const explain=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const choose=(S,k,label,opts,answers)=>explain(picks(label,k,opts,S[k]),answers[S[k]]??"분모에 어떤 사람을 넣을지 생각해 보세요.");
  const slide=(S,k,label,a,b,u,inc=1)=>range(label,k,S[k],a,b,inc,S[k]+u,a+u,b+u);
  const people=(n,m="steel")=>["crowd",{n,m,w:120,d:94}];
  const person=m=>["person",{m,h:86}], home=m=>["epidemic3House",{m}], clock=t=>["clock",{t}], phone=icon=>["phone",{icon}], strip=plus=>["epidemic3Strip",{plus}];
  // 한 줄에 놓되 이름표는 위아래로 번갈아 붙여요.
  function display(items,labels,connect=false){
    const B=items.map(([art,o],i)=>part(art,art+i,(i-(items.length-1)/2)*192,0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,labels[i])),
      W:connect?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  }
  const barsView=(names,values,scale,colors=["acc","sun"],unit="명")=>{
    const B=chart(values,{unit:scale,sp:185,w:86,d:76,tone:i=>colors[i]});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,values[i]+unit)])};
  };
  const onset=[1,3,6,5,3,1,1], total=v=>v.reduce((a,b)=>a+b,0);
  const late=d=>total(onset.slice(d));
  function distribution(d){
    const B=chart(onset,{unit:26,sp:66,w:52,tone:i=>i<d?"acc":"sun"});
    return {B,L:[under(B[0],"1일"),above(B[d-1],d+"일째까지"),under(B[6],"7일")]};
  }
  const quarantine=lesson("quarantine","떨어져 지내는 기간","언제부터 며칠 동안 살펴볼까요?","격리 검역 자가 관찰 잠복기 생활 지원",EX,
    {who:0,day:3,span:4,start:28,rule:0,help:0},[
    step("누가 쉬나요","같은 집에서도 이유가 달라요","불씨가 옮겨붙지 않게 거리를 두듯, 감염된 사람이 다른 사람과 떨어져 지내는 걸 <b>격리</b>라고 해요.",
      S=>display([person(S.who?"sun":"bad"),home("teal"),S.who?clock(.4):people(5)],["나",S.who?"자가 관찰":"격리",S.who?"증상 확인":"이웃"]),
      S=>choose(S,"who","상황을 골라요",["감염 확인","접촉만 확인"],["다른 사람에게 옮길 기회를 줄여요.","감염 여부는 아직 몰라요. 스스로 증상을 살피는 걸 <b>자가 관찰</b>이라고 해요."])),
    step("검역","국경을 지날 때도 살펴요","공항이나 항구에서 감염병이 들어오거나 나가는 걸 막기 위한 절차를 <b>검역</b>이라고 해요.",
      ()=>display([["globe"],["doc"],person("sun")],["입국","건강 정보","여행자"]),
      null,"여행 이력과 증상을 확인할 수 있어요. 증상이 없는 시기에는 이 절차만으로 감염을 가려내기 어려워요."),
    step("잠복기 분포","언제 첫 증상이 나타날까요?","같은 날 감염돼 나중에 증상이 생긴 20명이에요. 막대는 그날 처음 증상이 나타난 사람 수예요.",
      S=>distribution(S.day),S=>explain(slide(S,"day","관찰한 기간",1,7,"일"),"이날까지 "+(20-late(S.day))+"명에게 증상이 나타나요. 이후에 나타날 "+late(S.day)+"명은 노란색이에요."),
      "노출 뒤 관찰 기간을 정할 때는 감염부터 증상이 생기기까지 걸리는 잠복기의 분포를 참고해요."),
    step("기간 정하기","하루 더 살피면 무엇이 달라질까요?","같은 20명을 같은 기간 동안 살펴봐요. 늦게 증상이 생기는 사람을 놓치지 않으려면 며칠이 좋을까요?",
      S=>display([clock(S.span/7),["doc"],person(late(S.span)?"sun":"green")],[S.span+"일",20*S.span+"일분","이후 "+late(S.span)+"명"]),
      S=>explain(slide(S,"span","관찰 기간",1,7,"일"),"기간 뒤에 증상이 생기는 사람은 <b>"+late(S.span)+"명</b>이에요. 기록할 양은 20명 × "+S.span+"일로 "+20*S.span+"일분이에요.")),
    step("달력 세기","달이 바뀌면 언제 끝날까요?","바람 마을에서는 마지막 접촉 다음 날을 1일째로 쳐요. 5일째 저녁에 관찰을 마치는 가상 규칙이에요.",
      S=>display([["doc"],clock(.5),phone("check")],["4월 "+S.start+"일","5일 뒤",end(S.start+5)],true),
      S=>explain(slide(S,"start","4월 마지막 접촉일",24,30,"일"),"첫날은 "+end(S.start+1)+", 마지막 날은 <b>"+end(S.start+5)+"</b>이에요.")),
    step("다른 시계","격리를 끝낼 때는 무엇을 볼까요?","감염된 사람이 남에게 옮길 수 있는 기간은 잠복기와 다를 수 있어요. 두 가상 마을의 기준을 비교해 보세요.",
      S=>display([person("bad"),S.rule?strip(false):clock(.7),home("violet")],["감염 확인",S.rule?"검사도 확인":"시간과 증상","격리 장소"]),
      S=>choose(S,"rule","예시 규칙",["바람 마을","강 마을"],["증상이 시작된 뒤 흐른 시간과 증상 변화를 봐요.","시간과 증상에 더해 검사 결과도 살펴요."]),
      "실제 기준은 병과 나라, 시기에 따라 달라요. 이 예시로 개인의 격리 기간을 정할 수는 없어요."),
    step("생활 지원","집에서 쉴 수 있게 도와요","떨어져 지내려면 장보기와 일자리 걱정부터 풀어야 할 때가 있어요. 이웃에게 필요한 도움을 찾아보세요.",
      S=>display([S.help?["doc"]:["pack"],home("green"),person("teal")],[S.help?"유급 휴가":"식료품","집","이웃"],true),
      S=>choose(S,"help","어떤 어려움이 있나요?",["빈 냉장고","줄어든 수입"],["문 앞에 식료품을 두면 장을 보러 나갈 일을 줄여요.","유급 휴가가 있으면 일을 쉬어도 생활비 걱정을 덜 수 있어요."]))
    ],[["격리와 관찰 구별하기",0],["기간과 부담 견주기",3],["마지막 날 세기",4],["생활 돕기",6]],
    S=>[["살펴볼 것",["대상","검역","잠복기","부담","종료일","전파 가능 기간","생활 지원"][S.step],1]]);
  function end(d){return d>30?"5월 "+(d-30)+"일":"4월 "+d+"일";}
  // 표 순서: 감염 양성, 감염 음성, 비감염 양성, 비감염 음성
  function counts(n,se,sp){
    const a=Math.round(n*se/100), c=Math.round((1000-n)*(100-sp)/100);
    return [a,n-a,c,1000-n-c];
  }
  const grid=([a,b,c,d],n)=>table(["실제 상태","양성","음성","합계"],[["걸림",a,b,n],["안 걸림",c,d,1000-n]]);
  const fixed=counts(50,90,98), cells=["걸림 양성","걸림 음성","안 걸림 양성","안 걸림 음성"];
  const filled=S=>fixed.map((v,i)=>i<S.pos?v:i===S.pos?"?":"·");
  const setting=S=>S.step===3?[S.se,98]:S.step===4?[90,S.sp]:S.step===5?[[98,90],[90,98],[70,100]][S.cut]:[90,98];
  const result=S=>counts(50,...setting(S));
  function adjust(S,control){
    const [a,b,c,d]=result(S),[se,sp]=setting(S);
    return explain(control,"민감도 "+se+"%, 특이도 "+sp+"%예요. 1,000명 중 놓친 사람은 <b>"+b+"명</b>, 잘못 양성이 나온 사람은 <b>"+c+"명</b>이에요.");
  }
  const testing=lesson("testing","검사가 알려 주는 것","검사 결과와 실제 상태를 맞춰 봐요.","민감도 특이도 위양성 위음성 기준값 검사 시기",SIM,
    {sens:0,spec:0,pos:0,miss:false,se:90,sp:98,cut:1,time:0},[
    step("민감도","걸린 사람을 얼마나 잘 찾나요?","그물이 물고기를 얼마나 잡아낼까요? 실제 걸린 사람 중 양성이 나온 비율을 <b>민감도</b>라고 해요.",
      S=>display([people(8),strip(!S.sens),person(S.sens?"sun":"green")],["걸린 50명",S.sens?"음성":"양성",fixed[S.sens]+"명"],true),
      S=>choose(S,"sens","민감도가 90%라면",["찾은 사람","놓친 사람"],["50 × 0.9 = 45명이 양성이에요.","남은 5명은 걸렸는데 음성이에요. 이를 <b>위음성</b>이라고 해요."])),
    step("특이도","안 걸린 사람은 어떻게 나올까요?","실제로 안 걸린 사람 중 음성이 나온 비율을 <b>특이도</b>라고 해요. 이번에는 950명에서 출발해요.",
      S=>display([people(12,"teal"),strip(S.spec),["doc"]],["안 걸린 950명",S.spec?"양성":"음성",fixed[3-S.spec]+"명"],true),
      S=>choose(S,"spec","특이도가 98%라면",["맞게 음성","잘못 양성"],["950 × 0.98 = 931명이 음성이에요.","나머지 19명은 안 걸렸는데 양성이에요. 이를 <b>위양성</b>이라고 해요."])),
    step("네 칸 채우기","1,000명 표를 완성해 보세요","민감도 90%, 특이도 98%예요. 물음표에 들어갈 수를 골라요.",
      S=>{const B=cells.map((t,i)=>part("doc","cell"+i,(i-1.5)*166,0,{m:i<S.pos?"green":i===S.pos?"sun":"white",w:65,h:90}));
        return {B,L:B.map((b,i)=>(i%2?above:under)(b,cells[i]+" "+filled(S)[i]))};},
      S=>grid(filled(S),50)+(S.pos===4?explain(act("reset","다시 채우기"),"양성은 두 줄을 더한 64명, 음성은 936명이에요."):
        explain([19,931,5,45].map(v=>act("fill"+v,String(v),true)).join(" "),S.miss?["50에 0.9를 곱해요.","50에서 양성을 빼요.","950의 2%를 구해요.","950에서 양성을 빼요."][S.pos]:"가로로 더하면 오른쪽 합계가 돼요."))),
    step("놓친 사람","민감도를 높이면 누가 줄까요?","걸린 50명을 두 막대로 나눠요. 두 수를 더하면 언제나 50명이에요.",
      S=>barsView(["찾음","놓침"],result(S).slice(0,2),3.6),S=>adjust(S,slide(S,"se","민감도",50,100,"%",2))),
    step("잘못된 경보","특이도 1%p 차이는 몇 명일까요?","안 걸린 950명 중 잘못 양성이 나오는 수를 살펴봐요. 여기서는 사람 수를 반올림해요.",
      S=>display([people(10),strip(true),["bar",{m:"sun",h:Math.max(3,result(S)[2]*2)}]],["안 걸린 950명","위양성",result(S)[2]+"명"]),
      S=>adjust(S,slide(S,"sp","특이도",90,100,"%")),"특이도가 1%포인트 오르면 위양성이 약 9~10명 줄어요."),
    step("기준 바꾸기","어디부터 양성으로 볼까요?","검사 신호가 기준 이상이면 양성이에요. 기준을 낮추면 약한 신호도 잡지만 잘못된 경보도 늘 수 있어요.",
      S=>barsView(["위음성","위양성"],result(S).slice(1,3),2,["violet","sun"]),
      S=>adjust(S,picks("양성 기준","cut",["낮게","중간","높게"],S.cut)),"한 검사의 기준을 바꾸는 예예요. 앞의 두 실험처럼 두 비율을 따로 정하기는 어려워요."),
    step("검사 시기","아직 신호가 약하다면요?","감염된 뒤에도 검사로 찾을 만큼 신호가 커지기까지 시간이 걸릴 수 있어요.",
      S=>display([clock(S.time ? .7 : .1),["monitor",{data:S.time?[0,.2,.6,.8]:[0,.04,.09,.12]}],strip(S.time)],["검사 시점","신호",S.time?"양성":"음성"]),
      S=>choose(S,"time","같은 감염의 예",["감염 직후","시간이 지난 뒤"],["잠복기 초기에 신호가 약해 놓친 예예요.","신호가 기준을 넘어 양성으로 나왔어요."]),
      "검출할 수 있는 시기와 증상이 나타나는 시기는 다를 수 있어요. 검사 종류와 검체 상태도 영향을 줘요.")
    ],[["두 비율 구별하기",1],["네 칸 채우기",2],["기준 바꿔 보기",5],["시기 살피기",6]],
    S=>S.step===2?[["채운 칸",S.pos+" / 4",1]]:S.step===6?[["검사 신호",S.time?"강함":"약함",1]]:[["걸림","50명"],["안 걸림","950명"]],
    {reset:S=>{S.pos=0;S.miss=false;},...Object.fromEntries(fixed.map(v=>["fill"+v,S=>{S.miss=fixed[S.pos]!==v;if(!S.miss)S.pos++;}]))});

  const rate=(a,b)=>num1(100*a/(a+b))+"%";
  const pop=S=>S.step===2||S.step===4?S.prev*10:S.step===3?10:50;
  const test=S=>counts(pop(S),90,S.step===0||S.step===1?98:99);
  const posScene=S=>{
    const [a,,c]=test(S);
    const colors=S.answer===2&&S.step===1?["steel","sun"]:["acc","sun"];
    const scene=barsView(["진짜 양성","위양성"],[a,c],S.step===2 ? .8 : 4,colors);
    if(S.step===2) scene.V=[[-92,0,230]];
    return scene;
  };
  function prediction(S,negative=false){
    const [a,b,c,d]=test(S),v=negative?d:a,w=negative?b:c;
    return grid([a,b,c,d],pop(S))+explain(slide(S,"prev","유병률",1,30,"%"),(negative?"음성":"양성")+" 예측도는 "+v+" ÷ "+(v+w)+" = <b>"+rate(v,w)+"</b>예요.");
  }
  const ppv=lesson("ppv","양성이면 정말 걸렸을까","이번에는 양성인 사람부터 모아 봐요.","양성 예측도 음성 예측도 유병률 재검사",SIM,
    {group:0,answer:-1,prev:1,which:0,twice:0,context:0},[
    step("읽는 방향","표에서 어느 쪽을 따라갈까요?","출석부를 가로로 읽다가 세로로 읽듯, 이번엔 검사 결과가 같은 사람을 모아요.",
      S=>display([S.group?strip(true):people(7),["doc"],person("teal")],[S.group?"양성 64명":"걸린 50명","두 조건이 겹쳐요","45명"]),
      S=>grid(fixed,50)+choose(S,"group","출발점",["걸린 사람","양성인 사람"],["50명 중 45명이 양성이에요. 이게 민감도예요.","64명 중 45명이 실제로 걸렸어요. 같은 45명도 나누는 수가 달라요."])),
    step("양성 예측도","양성 중 진짜 양성은 얼마일까요?","진짜 양성 수를 전체 양성 수로 나눈 값이 <b>양성 예측도</b>예요. 진짜 45명에 위양성 19명이 섞였어요.",
      S=>S.answer===0?barsView(["진짜 양성","위음성"],[45,5],4):S.answer===1?display([strip(true),["monitor",{text:rate(45,19)}]],["양성 64명","양성 예측도"]):posScene(S),
      S=>choose(S,"answer","어떤 식일까요?",["45 ÷ 50","45 ÷ 64","19 ÷ 64"],["걸린 사람으로 나누면 민감도예요.","맞아요. 양성 예측도는 "+rate(45,19)+"예요.","이건 양성 중 잘못 나온 비율이에요."]) ),
    step("유병률","같은 검사로 마을을 바꿔 봐요","전체 중 병에 걸린 비율이 <b>유병률</b>이에요. 민감도 90%, 특이도 99%로 고정하고 1%와 30%를 비교해요.",
      posScene,S=>prediction(S),"1,000명 표에서 사람 수를 반올림해요. 드문 병이면 진짜 양성이 적어 위양성의 몫이 커져요."),
    step("거의 절반","특이도 99%인데 왜 그럴까요?","유병률이 1%인 마을이에요. 걸린 10명과 안 걸린 990명에서 각각 양성이 몇 명 나올까요?",
      S=>display([people(S.which?12:3),strip(true),person(S.which?"sun":"green")],[S.which?"990명":"10명","양성",S.which?"약 10명":"9명"]),
      S=>grid(test(S),10)+choose(S,"which","어느 줄을 볼까요?",["걸림","안 걸림"],["10명의 90%는 9명이에요.","990명의 1%는 약 10명이에요. 양성 19명 중 절반쯤이 위양성이에요."])),
    step("음성 예측도","음성인 사람만 모으면요?","음성 중 실제 안 걸린 비율이 <b>음성 예측도</b>예요. 같은 검사에서 유병률을 높여 보세요.",
      S=>{const [,b,,d]=test(S);return barsView(["진짜 음성","위음성"],[d,b],.19,["teal","bad"]);},S=>prediction(S,true)),
    step("두 번 검사","첫 양성만 다시 검사해요","첫 양성이 진짜 100명, 위양성 100명인 다른 예예요. 각각 90%, 1%가 다시 양성이라고 가정해요.",
      S=>barsView(["진짜 양성","위양성"],S.twice?[90,1]:[100,100],1.8),
      S=>choose(S,"twice","양성인 사람",["첫 검사","두 번 연속"],["100 ÷ 200 = 50%예요.","90명과 1명이 남아 90 ÷ 91 = "+rate(90,1)+"예요."]),
      "같은 원인으로 오류가 반복되면 이 계산과 달라져요. 확률을 이어 계산하는 방법은 통계 앱에서 더 배워요."),
    step("개인의 결과","표 밖에서 살펴볼 것도 있어요","표는 비슷한 사람을 모아 본 결과예요. 개인의 검사 결과는 증상과 노출 상황 등을 함께 놓고 의료진과 상의해요.",
      S=>display([S.context?clock(.25):people(6),["doc"],person("green")],[S.context?"검사 시기":"검사 집단","결과지","의료진"]),
      S=>choose(S,"context","무엇이 달랐나요?",["검사한 집단","검사한 시점"],["증상이 있는 사람만 모으면 마을 전체와 유병률이 다를 수 있어요.","너무 일찍 검사했다면 표에서 가정한 민감도와 다를 수 있어요."]))
    ],[["분모 찾기",1],["유병률 바꾸기",2],["음성 열 읽기",4],["두 번 양성 세기",5]],
    S=>S.step===5?[["양성",S.twice?"91명":"200명",1]]:S.step===6?[["해석","의료진과 함께"]]:[["검사","1,000명"],["걸림",pop(S)+"명",1]]);
  const pump=(o={})=>["epidemic3Pump",o];
  const sites=[[-270,-145],[-115,145],[30,-145],[-265,145],[215,145],[-115,-145],[215,-145],[30,145]];
  function map(n,removed=false,focus=-1){
    const bro=part("epidemic3Pump","main",-117,0,{removed,m:focus===1?"off":"teal"});
    const other=part("epidemic3Pump","other",215,0,{m:focus===0?"off":"violet"});
    const B=sites.map(([x,y],i)=>part("epidemic3House","house"+i,x,y,{mark:i<n,m:i<n?"bad":"steel"}));
    return {B:[...B,bro,other],L:[under(bro,"브로드 가",{dy:32}),under(other,"다른 펌프",{dy:44})],
      W:[{p:[[-330,55,0],[320,55,0]],tone:"mute"},{p:[[-30,-200,0],[-30,200,0]],tone:"mute"}]};
  }
  const snow=lesson("snow","존 스노와 콜레라 지도","주소를 점으로 바꾸면 무엇이 보일까요?","1854 런던 소호 콜레라 브로드 가 물 펌프 역학",EX,
    {idea:0,dots:0,focus:0,ratio:0,removed:0,source:0},[
    step("소호의 거리","한 동네에 콜레라가 퍼졌어요","퍼즐 조각처럼 흩어진 주소를 모으면 단서가 보일까요? 1854년 런던 소호에서 콜레라가 크게 유행했어요.",
      ()=>display([home("card"),pump(),home("violet")],["런던 소호","거리의 펌프","이웃집"]),
      null,"의사 존 스노는 사람들이 마신 물에 주목했어요. 여기 나오는 거리와 집의 배치는 연습용이에요."),
    step("두 가지 생각","무엇을 조사하면 좋을까요?","당시에는 나쁜 공기가 병을 일으킨다고 믿는 사람이 많았어요. 생각이 다르면 찾아볼 단서도 달라져요.",
      S=>display([home("card"),S.idea?pump({water:true}):["tower",{h:80}],person("teal")],["집",S.idea?"물 긷는 곳":"주변 환경","주민"]),
      S=>choose(S,"idea","원인으로 짐작한 것",["나쁜 공기","마시는 물"],["서로 가까이 사는 집에서 비슷하게 병이 났는지 살펴봐요.","이웃이라도 물을 다른 곳에서 길어 왔다면 두 집을 비교할 수 있어요."])),
    step("점 찍기","주소를 하나씩 지도에 옮겨요","스노는 콜레라로 숨진 사람들이 살던 집을 지도에 표시했어요. 연습 지도에서 주소 하나마다 빨간 점을 찍어 보세요.",
      S=>map(S.dots),S=>explain((S.dots<6?act("plot","다음 주소 찍기"):"")+act("clear","처음부터",true),
        S.dots===6?"여섯 점 중 다섯 점이 브로드 가 펌프 쪽에 모였어요.":"지금까지 "+S.dots+"곳을 표시했어요. 어느 쪽에 점이 늘어나는지 보세요.")),
    step("펌프 둘레","가까운 곳에서 물을 길었을까요?","실제 지도에서도 브로드 가 펌프 둘레에 표시가 모였어요. 연습 지도에서 두 펌프 주변을 번갈아 보세요.",
      S=>map(6,false,S.focus),S=>choose(S,"focus","살펴볼 펌프",["브로드 가","다른 펌프"],["가까운 집 다섯 곳에 점이 있어요. 이쪽에 사람이 더 많이 살았을 수도 있어요.","이쪽에도 한 점이 있어요. 집에서 가까운 펌프와 실제로 쓴 펌프가 같을까요?"])),
    step("사용자 비교","물 마신 사람 수로 나눠 봐요","별도의 가상 조사예요. 가 펌프는 80명 중 8명, 나 펌프는 20명 중 4명이 아팠어요.",
      S=>barsView(["가 펌프","나 펌프"],S.ratio?[100*8/80,100*4/20]:[8,4],S.ratio?9:22,["teal","violet"],S.ratio?"%":"명"),
      S=>choose(S,"ratio","비교 방법",["아픈 사람 수","아픈 비율"],["8명이 4명보다 많지만 가 펌프를 쓴 사람도 더 많아요.","가 10%, 나 20%예요. 사용자 수로 나누니 나 쪽 비율이 더 높아요."])),
    step("손잡이","물을 퍼 올리는 길을 막아요","스노는 브로드 가 펌프 손잡이를 빼자고 권했어요. 손잡이를 빼면 이곳에서 물을 긷기 어려워져요.",
      S=>display([home("steel"),pump({water:!S.removed,removed:S.removed}),person("teal")],["소호",S.removed?"손잡이 없음":"브로드 가","주민"]),
      S=>choose(S,"removed","펌프 손잡이",["그대로 두기","빼기"],["펌프에서 물을 길어 올릴 수 있어요.","이 펌프 사용을 막았어요. 대신 마실 깨끗한 물도 필요해요."]),
      "손잡이를 뺀 일 하나로 유행이 끝났다고 단정하기는 어려워요."),
    step("역학의 단서","지도와 주민 이야기를 맞춰요","사람들 사이에서 병이 언제, 어디서, 왜 생기는지 연구하는 분야가 <b>역학</b>이에요. 스노의 조사는 초기 역학의 대표 사례예요.",
      S=>display([["doc"],S.source?person("green"):home("bad"),pump()],["기록",S.source?"주민 이야기":"집의 위치","물의 출처"]),
      S=>choose(S,"source","자료가 알려 주는 것",["주소","물 사용 기록"],["어디에 환자가 모였는지 찾을 수 있어요.","누가 같은 물을 마셨는지 비교해 원인에 대한 짐작을 확인해요."]))
    ],[["가설 견주기",1],["주소 표시하기",2],["비율 비교하기",4],["예방 행동 찾기",5]],
    S=>S.step===2?[["표시한 집",S.dots+" / 6",1]]:S.step===4?[["자료","가상 조사"]]:[["장소","런던 소호"],["시기","1854년"]],
    {plot:S=>{S.dots=Math.min(6,S.dots+1);},clear:S=>{S.dots=0;}});

  const names=["봄","솔","별"], records=[["솔","책방","2~3시"],["별","책방","4~5시"],["달","빵집","2~3시"]];
  function network(n){
    const B=names.map((t,i)=>part("person","friend"+i,(1-i)*190,0,{m:["bad","sun","teal"][i],h:86}));
    return {B,L:B.map((b,i)=>under(b,names[i])),W:B.slice(1,n+1).map((b,i)=>link(B[i],b,{flow:go2(1.6,"acc"),arrow:1}))};
  }
  const spread=d=>2*(2**Math.floor(d/2)-1);
  const trace=lesson("tracing","역학 조사와 접촉자 추적","누구에게 먼저 알려야 할까요?","접촉자 추적 역학 조사 개인정보 삭제",SIM,
    {edges:0,rows:0,match:0,delay:2,info:0,erase:0,gap:0},[
    step("거꾸로 잇기","처음 확인된 사람부터 따라가요","실타래를 풀듯 바람 마을의 만남을 거슬러 가요. 봄은 어제 솔을, 솔은 그제 별을 만났어요.",
      S=>network(S.edges),S=>explain((S.edges<2?act("join",S.edges?"솔과 별 잇기":"봄과 솔 잇기"):"")+act("undo","선 지우기",true),
        ["먼저 봄이 만난 사람을 이어요.","솔이 그 전에 만난 사람도 찾아봐요.","선은 조사 순서예요. 누가 옮겼는지는 아직 몰라요."][S.edges]),
      "처음 확인된 봄이 처음 감염됐다고 볼 수는 없어요. 감염 가능성이 있는 사람을 찾아 알리는 일을 <b>접촉자 추적</b>이라고 해요."),
    step("기록 만들기","같은 날의 기록을 모아 봐요","어제 오후 봄은 2시부터 3시까지 책방에 있었어요. 친구들의 방문 기록을 표에 보태 보세요.",
      S=>display([person("bad"),["drawers",{open:S.rows-1}],["doc"]],["봄","방문 기록",S.rows+"건"]),
      S=>table(["사람","장소","오후"],[["봄","책방","2~3시"],...records.slice(0,S.rows)])+explain((S.rows<3?act("add","한 줄 추가"):"")+act("empty","비우기",true),S.rows===3?"봄과 장소도 시간도 겹치는 사람을 찾아보세요.":"사람마다 장소와 시간을 같은 순서로 적어요.")),
    step("겹치는 만남","봄과 마주쳤을 사람은 누구일까요?","봄의 기록은 어제 오후 2~3시 책방이에요. 장소와 시간이 함께 겹쳐야 그곳에서 만날 수 있어요.",
      S=>display([person("bad"),home(S.match===2?"violet":"card"),person(S.match?"off":"sun")],["봄",records[S.match][1],records[S.match][0]+" "+records[S.match][2]]),
      S=>choose(S,"match","친구의 기록",["솔","별","달"],["책방에서 시간도 겹쳐요. 실제로 가까이 있었는지 더 물어봐요.","책방은 같지만 오후 4~5시라 시간이 달라요.","시간은 같지만 달은 빵집에 있었어요."])),
    step("연락 속도","연락이 늦으면 얼마나 더 퍼질까요?","감염된 한 명에서 시작해 이틀마다 직전 세대의 각 사람이 두 명씩을 감염시킨다고 해 봐요.",
      S=>{const B=chart([0,2,4,6].map(spread).map((v,i)=>i<=S.delay/2?v:0),{unit:13,sp:125,w:74,tone:i=>i===Math.floor(S.delay/2)?"sun":"teal"});
        return {B,L:[under(B[0],"시작"),above(B[Math.floor(S.delay/2)],spread(S.delay)+"명"),under(B[3],"6일")]};},
      S=>explain(slide(S,"delay","연락까지",0,6,"일"),"연락 직전까지 처음 한 명 외에 <b>"+spread(S.delay)+"명</b>이 더 감염돼요."),
      "연락일과 전파일이 겹치면 전파 직후에 연락하고, 연락 뒤에는 전파가 멈춘다는 단순한 모형이에요."),
    step("최소한만","연락하려면 무엇이 필요할까요?","조사 목적에 꼭 필요한 <b>개인정보</b>만 모으고 담당자만 볼 수 있게 해요.",
      S=>display([phone("chat"),["doc",{m:S.info?"bad":"white"}],["safe",{m:S.info?"sun":"teal"}]],["개별 연락",S.info?"과한 정보":"필요한 정보","접근 제한"]),
      S=>choose(S,"info","노출 안내에 쓸 자료",["연락처와 만난 때","친구 전체 명단"],["해당자에게 따로 알려요. 단체방에 이름을 올릴 필요는 없어요.","관련 없는 친구의 정보까지 모이니 범위를 줄여요."])),
    step("기록 지우기","쓸 일이 끝난 자료는 어떻게 할까요?","조사 목적을 달성하고 정해진 보관 기간도 끝났어요. 따로 보관할 근거가 없는 자료예요.",
      S=>display([["safe"],["db",{st:S.erase?"off":"ok",n:S.erase?1:3,icon:S.erase?"x":"lock"}],phone(S.erase?"check":"clock")],["담당자",S.erase?"삭제 완료":"개인 기록",S.erase?"확인":"대기"]),
      S=>choose(S,"erase","보관 기한이 지난 뒤",["계속 보관","안전하게 삭제"],["막연히 나중에 쓰려고 남겨 두면 유출 위험이 커져요.","복사본까지 규정에 맞게 지우고 처리 결과를 확인해요."])),
    step("빈칸 남기기","기억나지 않는 만남도 있어요","추적에서 빠진 사람이 있을 수 있어요. 모르는 부분은 빈칸으로 남기고 다른 단서를 찾아요.",
      S=>display([person("teal"),S.gap?people(7):clock(.4),["doc"]],["면담",S.gap?"낯선 사람":"가물가물한 때","미확인"]),
      S=>choose(S,"gap","어디서 막혔나요?",["시간이 흐릿해요","이름을 몰라요"],["동의를 받아 일정표에서 필요한 시간만 확인해요.","필요하면 개인을 알아볼 정보는 빼고 해당 시간과 장소를 안내해요."]))
    ],[["만남 잇기",0],["시간과 장소 맞추기",2],["지연 비교하기",3],["개인정보 지키기",5]],
    S=>S.step===3?[["추가 감염",spread(S.delay)+"명",1]]:[["조사 대상","바람 마을"]],
    {join:S=>{S.edges=Math.min(2,S.edges+1);},undo:S=>{S.edges=0;},add:S=>{S.rows=Math.min(3,S.rows+1);},empty:S=>{S.rows=0;}});
  return [quarantine,testing,ppv,snow,trace];
})();
