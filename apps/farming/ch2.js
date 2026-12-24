"use strict";

const [SEEDSEL,SEEDBED,TRANSPLANT,WEED,MANURE,ROTATE]=(()=>{
  const soil=["#bc8659","#965e42","#70432f"], straw=["#ffe298","#d8a151","#ae733a"];
  // 흙 단면과 수면 위에 먼 포기부터 그려요.
  SIZE.farming2Plot=[166,128,82];
  ART.farming2Plot=(w,d,h,o)=>{
    const base=o.depth||20, wet=o.water||0, z=base+wet, rand=rng(41);
    let s=cube(0,0,0,w,d,base,soil);
    for(let i=0;i<18;i++) s+=onF(rand()*(w-7),3+rand()*(base-7),5,2,d,i%2?"#ba8059":"#784730");
    if(wet) s+=cube(5,5,base,w-10,d-10,wet,["#95d9e1","#61b2ca","#398ba5"]);
    for(let i=0;i<12;i++) s+=onT(9+rand()*(w-30),10+rand()*(d-24),10,2,z,wet?"#e1ffff":"#a46c48");
    const cols=o.cols||4, rows=o.rows||3, plants=[];
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const k=j*cols+i;
      if(k>=(o.count??rows*cols)) continue;
      const jitter=()=>o.scatter?(rand()-.5)*.8:0;
      plants.push([(i+.5+jitter())*w/cols,(j+.5+jitter())*d/rows,
        o.mix?(o.scatter?k%2:j%2)?"콩":"보리":k<(o.late||0)?"모":o.crop||"모"]);
    }
    for(let i=0;i<(o.weeds||0);i++) plants.push([w*(1+i%3)/4,d*(1+Math.floor(i/3))/4,"풀"]);
    plants.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,c])=>{
      const t=z+(h-z-7)*(.78+.2*rand()), weed=c==="풀", gold=["보리","조","벼"].includes(c);
      s+=disc(x,y,z,6,"#50362333",NOL);
      if(c==="씨"){s+=disc(x,y,z+3,4,"#ffdc79");return;}
      const green=weed?"#91365b":gold?"#926420":"#206643";
      s+=line([[x,y,z],[x,y,t]],green,2.5);
      for(const side of [-1,1]){
        if(c==="콩"||weed) s+=disc(x+side*6,y,t-7+side*4,6,weed?"#e47a88":"#64b94b");
        else s+=pg([[x,y,z],[x+side*6,y,(t+z)/2],[x+side*13,y,t-5],[x+side*3,y,z+5]],side===1?"#83be43":"#429452",NOL);
      }
      if(gold){
        s+=line([[x,y,t],[x+6,y,t+3],[x+12,y,t-6]],green,2);
        for(let a=0;a<4;a++) s+=disc(x+3+a*3,y,t+3-a*a,c==="조"?4:o.thin?1.6:3.2,c==="조"?"#df8037":"#ffca42",NOL);
      }
    });
    if(o.cord) for(let i=0;i<rows;i++) s+=line([[0,(i+.5)*d/rows,z+4],[w,(i+.5)*d/rows,z+4]],"#fff8ce",2);
    if(o.snail){
      const u=w*.72,v=d*.8;
      s+=line([[u-10,v,z+4],[u+16,v,z+4],[u+20,v,z+12]],"#574830",8);
      for(const a of [-1,1]) s+=line([[u+20,v,z+12],[u+24+a*5,v,z+22]],"#574830",2);
      const [cx,cy]=P(u,v,z+16);
      s+='<g transform="translate('+cx+' '+cy+')"><circle r="14" style="fill:#e4a54c"/><path d="M0 12C-17 11 -13 -12 0 -10C12 -10 12 6 2 6C-5 6 -6 -3 0 -3" style="fill:none;stroke:#835536;stroke-width:3"/></g>';
    }
    if(o.cover) for(let i=0;i<9;i++) s+=cube(i*w/9,0,h-6,w/9-1,d,5,straw);
    return s;
  };
  SIZE.farming2Basket=[110,110,62];
  ART.farming2Basket=(w,d,h,o)=>{
    const x=w/2,y=d/2,r=Math.min(x,y)-3, salt=o.kind==="물", jar=o.kind==="독";
    const m=jar?soil:salt?MAT.teal:straw;
    let s=cyl(x,y,0,r,h,m);
    for(let i=1;i<=3;i++) s+=line(seq(17,j=>{const a=(j-4)*Math.PI/16;return [x+r*Math.cos(a),y+r*Math.sin(a),h*i/5];}),m[2],2);
    s+=disc(x,y,h,r-5,salt?"#b6edf5":"#67442d");
    if(jar) return s+cyl(x,y,h, r*.86,7,soil)+disc(x,y,h+8,9,"#d09d72");
    const rand=rng(7), colors={풀:"#73b454",재:"#b5b4ac",두엄:"#906044",짚:"#ebbb56",오줌:"#d09b38",똥:"#623921"};
    if(o.kind==="오줌") return s+disc(x,y,h,r-6,colors[o.kind]);
    for(let i=0;i<(o.n??52);i++){
      const a=rand()*6.28,b=Math.sqrt(rand())*(r-11),u=x+b*Math.cos(a),v=y+b*Math.sin(a);
      s+=line([[u-3,v,h+1],[u+3,v,h+2]],colors[o.kind]||(o.pale?"#fff6d8":i%2?"#ffcb47":"#ffe59a"),o.kind&&!salt?7:4);
    }
    return s;
  };
  SIZE.farming2Hoe=[120,72,105];
  ART.farming2Hoe=(w,d,h)=>pg([[8,8,24],[40,8,24],[20,65,1]],"#71869d")+
    line([[24,8,24],[24,8,46],[52,10,62]],"#36455a",8)+line([[48,10,60],[112,13,99]],"#945533",14)+line([[48,9,64],[112,12,103]],"#edb875",5);

  const item=(art,id,label,o={})=>({art,id,label,o});
  const field=(label,o={},id="land")=>item("farming2Plot",id,label,o);
  const tub=(label,kind="",o={},id="bin")=>item("farming2Basket",id,label,{kind,...o});
  const bar=(label,v,m="sun")=>item("bar","amount",label,{h:Math.max(4,v),m,grow:1});
  const people=n=>item("crowd","folk",n+"명",{n});
  const clock=(label,t)=>item("clock","time",label,{t});
  const scene=items=>{
    const B=items.map(({art,id,o},i)=>{
      const offset=i-(items.length-1)/2;
      return part(art,id,offset*(items.length===2?280:202),-offset*52,o);
    });
    return {B,L:B.map((b,i)=>i%2?above(b,items[i].label,{dy:-55}):under(b,items[i].label))};
  };
  const choose=(key,label,opts)=>S=>picks(label,key,opts,S[key]);
  const slide=(key,label,min,max,step,unit)=>S=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const page=(n,h,b,control,view,r)=>({
    n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",r,
    c:control?S=>ctl(control(S))+"<p>"+view(S)[0]+"</p>":undefined,
    scene:S=>scene(view(S)[1]),hud:S=>view(S)[2]
  });
  const result=(note,items,name,value)=>[note,items,[[name,value,1]]];
  const lesson=(id,title,sub,key,init,steps,acts={})=>({
    id,title,sub,key,legend:EX,init:()=>({step:0,...init}),steps,acts,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)
  });

  const varieties=["일찍 익는 벼","늦게 익는 벼"];
  const seed=lesson("seedselect","씨앗 고르기","보리울에서 내년 봄에 뿌릴 볍씨를 골라요.","종자 볍씨 소금물 쭉정이 품종",
    {float:0,ear:1,dry:0,kind:0,hill:1,mix:20},[
    page("씨앗","봄에 쓸 몫을 남겨요","도시락을 미리 싸듯 가을에 내년 농사를 준비해요. 거둔 벼 가운데 심을 씨로 따로 남긴 벼를 <b>씨나락</b>이라고 해요. 보리울에서는 100알을 골라 10알로 싹이 트는지 시험해요.",null,
      ()=>result("",[field("가을 논",{crop:"벼"}),tub("남긴 볍씨"),field("싹 시험",{count:8,cols:5,rows:2,h:50},"test")],"싹튼 볍씨","10알 중 8알")),
    page("소금물","어떤 알을 걷어 낼까요?","속이 빈 <b>쭉정이</b>는 가벼워 소금물에 잘 떠요. 100알 가운데 20알이 떴어요. 씨로 쓸 몫을 남겨 보세요.",
      choose("float","걷어 버릴 알",["뜬 알","가라앉은 알"]),S=>result(S.float?"무거운 알을 버렸어요. 남은 뜬 알에는 쭉정이가 많아요.":"속이 찬 알이 많이 남아요. 깨끗한 물로 소금기를 씻어 내요.",
      [tub("뜬 알 20개","물",{n:20,pale:1}),tub("남긴 씨","",{n:S.float?20:80,pale:S.float},"kept")],"남긴 볍씨",(100-(S.float?80:20))+"알"),"무게로만 싹틀지를 알 수는 없어요. 따로 싹 시험을 해 봐요."),
    page("이삭","어느 이삭을 남길까요?","가지에 열매가 달리듯 벼 줄기 끝 <b>이삭</b>에 낟알이 달려요. 같은 품종에서 병든 흔적이 없는 두 이삭을 견줘요.",
      choose("ear","씨 받을 이삭",["굵고 알찬 쪽","가늘고 빈 쪽"]),S=>result(S.ear?"빈 껍질이 많아 쓸 씨가 적어요.":"잘 여문 알을 많이 얻었어요. 크기와 함께 상처도 살펴요.",
      [field("고른 이삭",{crop:"벼",thin:S.ear,cols:2,rows:1,h:130}),tub("찬 알","",{n:S.ear?10:40})],"찬 알",S.ear?"10알":"40알")),
    page("갈무리","겨울을 어떻게 날까요?","젖은 옷을 개어 두면 냄새가 나죠. 볍씨도 습기가 남으면 곰팡이가 피기 쉬워요. 이듬해 파종 때까지 둘 자리를 골라요.",
      choose("dry","갈무리 방법",["젖은 채 담기","말려서 담기"]),S=>result(S.dry?"서늘하고 마른 곳에 두고 벌레가 생겼는지 살펴요.":"먼저 고루 말려요. 젖은 채로 닫아 두면 씨가 상하기 쉬워요.",
      [tub(S.dry?"마른 볍씨":"젖은 볍씨",S.dry?"":"물"),tub("보관할 독","독",{},"jar")],"습기",S.dry?"적음":"많음")),
    page("품종","같은 날 심어도 달라요","익는 때나 키처럼 특징이 다른 벼의 갈래를 <b>품종</b>이라고 해요. 심은 지 110일째에 논을 살펴봐요.",
      choose("kind","예시 품종",varieties),S=>result(S.kind?"130일에 익는다면 20일을 더 기다려요.":"100일에 익었다면 벌써 10일이 지났어요.",
      [clock("110일째",110/150),field(S.kind?"아직 푸름":"익은 벼",{crop:S.kind?"모":"벼"})],"익기까지",S.kind?"130일":"100일")),
    page("산골 논","추워지기 전에 익을까요?","산골 논은 심은 날부터 추워질 때까지 120일이 남아요. 앞에서 본 두 품종 중 어느 쪽이 이 논에 맞을까요?",
      choose("hill","산골에 심을 벼",varieties),S=>result(S.hill?"10일이 모자라요. 덜 여문 채 추위를 만날 수 있어요.":"20일 여유가 있어요. 서늘한 산골에서는 익는 때가 중요해요.",
      [field("산골 논",{crop:S.hill?"모":"벼"}),clock("남은 철",120/150),bar("필요한 날",S.hill?130:100,S.hill?"bad":"green")],"여유",120-(S.hill?130:100)+"일")),
    page("섞인 씨","한 번에 벨 수 있을까요?","일찍 익는 벼 100포기 중 일부를 늦게 익는 벼로 바꿔요. 이른 벼에 맞춰 베면 푸른 이삭이 얼마나 섞일까요?",
      slide("mix","늦게 익는 벼",0,100,10,"포기"),S=>result("익은 벼는 <b>"+(100-S.mix)+"포기</b>예요. "+(S.mix===100?"이 논은 늦은 벼에 맞춰 베요.":"품종별로 자루를 나눠 이름을 써 두면 좋아요."),
      [field("10포기씩 표시",{crop:"벼",cols:5,rows:2,late:S.mix/10,w:220}),tub("익은 몫","",{n:100-S.mix})],"덜 익은 벼",S.mix+"포기"))
  ]);

  const bed=(label,o={})=>field(label,{w:124,d:98,water:4,cols:5,rows:4,...o},"bed");
  const nursery=lesson("seedbed","못자리와 모","작은 자리 한 칸에서 몇 포기를 키울까요?","모판 못자리 볍씨 모내기",
    {flat:0,density:40,days:20,cold:0,pull:0,loss:5},[
    page("작은 논","어린 벼를 한데 모아요","아기 침대처럼 어린 벼만 돌보는 작은 자리를 <b>못자리</b>라고 해요. 여기서 키운 어린 벼가 <b>모</b>예요. 큰 논을 손보는 동안 작은 곳에 물을 대고 추위를 막을 수 있어요.",null,
      ()=>result("",[bed("못자리"),field("옮겨 심을 논",{count:0,w:230,d:170,water:6})],"먼저 돌볼 곳","못자리")),
    page("바닥","물이 고르게 닿게 해요","얕은 접시 한쪽이 낮으면 물이 몰려요. 흙덩이를 잘게 부순 뒤 못자리 양쪽의 높이를 맞춰 보세요.",
      choose("flat","바닥 모양",["한쪽이 높게","나란히"]),S=>result(S.flat?"양쪽에 얕게 물이 찼어요. 이제 씨를 고루 뿌려요.":"높은 쪽이 드러났어요. 높은 곳의 흙을 낮은 쪽으로 옮겨요.",
      [bed("왼쪽",{count:0,water:S.flat?5:10}),field("오른쪽",{count:0,depth:S.flat?20:32,water:S.flat?5:0})],"높이 차",S.flat?"없음":"있음")),
    page("촘촘함","씨앗도 자리가 필요해요","같은 모판 한 칸에 뿌릴 양을 바꿔요. 그림 한 알을 볍씨 두 알로 세어 보세요.",
      slide("density","한 칸에 뿌릴 씨",20,80,10,"알"),S=>result(S.density>50?"모가 자라면서 잎이 겹쳐 햇빛을 가리기 쉬워요.":"한 알이 쓸 자리가 넓을수록 같은 칸에 들어가는 씨는 줄어요.",
      [tub("뿌릴 씨","",{n:S.density}),bed("모판 한 칸",{crop:"씨",cols:S.density/10,rows:5,w:190,d:150})],"그림 속 씨",S.density/2+"알")),
    page("날수","뿌린 날부터 세어 봐요","씨를 뿌린 날을 0일로 잡아요. 보리울은 30일 뒤에 옮겨 심을 계획이에요. 날짜를 넘겨 모의 모습을 살펴봐요.",
      slide("days","지난 날",0,35,5,"일"),S=>result(S.days>30?"계획보다 "+(S.days-30)+"일 지났어요.":"계획한 날까지 "+(30-S.days)+"일 남았어요.",
      [bed("자라는 모",{crop:S.days?"모":"씨",h:34+2*S.days}),clock("지난 날",S.days/35)],"지난 날",S.days+"일"),"그림은 자라는 모습을 단순하게 나타냈어요. 식물이 자라는 원리는 plant 앱에서 살펴봐요."),
    page("찬바람","찬 밤에는 이불을 덮어요","봄에도 밤사이 기온이 뚝 떨어질 수 있어요. 짚을 엮은 거적을 준비했어요. 어느 때 덮는 게 좋을까요?",
      choose("cold","거적 쓰는 때",["밤낮 내내","추운 밤만"]),S=>result(S.cold?"낮에 따뜻해지면 걷어 빛과 바람이 닿게 해요.":"낮에도 계속 덮으면 빛이 부족해져요.",
      [bed("밤",{cover:1}),field("따뜻한 낮",{cover:!S.cold,water:4})],"낮의 빛",S.cold?"잘 들어요":"가려져요")),
    page("뽑는 때","날짜와 모를 함께 봐요","큰 논에 물을 대고 모를 받을 준비를 마쳤어요. 뿌리가 흙을 붙잡고 줄기가 튼튼한 모를 찾아보세요.",
      choose("pull","옮길 모",["갓 싹튼 모","튼튼한 모","웃자란 모"]),S=>result(["아직 뿌리가 약해 뽑다가 다치기 쉬워요.","뿌리가 끊기지 않도록 조심히 떠서 옮겨요.","키가 커도 줄기가 가늘면 쉽게 쓰러져요."][S.pull],
      [bed("고른 모",{h:[40,78,122][S.pull],cols:S.pull===2?7:4}),field("큰 논",{count:0,water:8})],"줄기",["어려요","튼튼해요","가늘어요"][S.pull])),
    page("모 수","한 칸에서 몇 포기 나올까요?","앞에서 정한 수만큼 씨를 뿌렸어요. 한 알에서 모 한 포기씩 나온다고 보고 싹이 안 트거나 약한 몫을 빼요.",
      slide("loss","쓰지 못할 몫",0,20,5,"알"),S=>result(S.density+" − "+S.loss+" = <b>"+(S.density-S.loss)+"포기</b>예요. 같은 모판 두 칸이면 "+2*(S.density-S.loss)+"포기예요.",
      [bed("한 칸",{count:Math.ceil((S.density-S.loss)/4)}),bar("쓸 모",(S.density-S.loss)*2,"green")],"쓸 모",S.density-S.loss+"포기"))
  ]);

  const direct=(label,o={})=>field(label,{scatter:1,water:5,cols:5,rows:4,...o},"direct");
  const lined=(label,o={})=>field(label,{water:5,...o});
  // 길이 2m인 열 줄에 한 자리당 모 두 포기. 수확은 예시 상대 점수예요.
  const spaces=S=>Math.floor(200/S.gap)*10;
  const harvest=S=>Math.round(spaces(S)*(S.gap===10?.4:S.gap===15?.7:1));
  const transplant=lesson("transplant","모내기와 이앙법","같은 논에 씨를 뿌릴 때와 모를 옮길 때를 견줘요.","직파 이앙법 모내기 모줄 품 수확",
    {method:0,line:0,gap:20,area:1,hands:4,rain:0,team:0},[
    page("두 방법","논에 씨를 넣을까요, 모를 넣을까요?","곧장 목적지에 가듯 큰 논에 씨를 뿌려 그 자리에서 키우면 <b>직파</b>예요. 못자리에서 기른 모를 옮기는 모내기는 <b>이앙법</b>이라고 해요.",
      choose("method","같은 논에 심기",["직파","이앙법"]),S=>result(S.method?"먼저 모를 키우고 다시 옮기는 일이 생겨요.":"모를 뽑고 옮기는 품을 아껴요.",
      S.method?[bed("못자리"),lined("모를 심은 논")]:[tub("볍씨"),direct("씨 뿌린 논",{crop:"씨"})],"큰 논에 넣은 것",S.method?"모":"씨")),
    page("모줄","표시를 따라 심어 봐요","자를 대고 점을 찍듯 <b>모줄</b>에 같은 간격으로 표시를 해요. 줄을 한 줄씩 옮겨 가며 표시마다 모를 꽂아요.",
      choose("line","심는 방법",["눈대중","모줄 따라"]),S=>result(S.line?"줄 사이에 발을 디딜 길이 보여요.":"포기 사이가 들쭉날쭉해요. 모줄을 써 볼까요?",
      [lined(S.line?"줄 맞춘 모":"눈대중",{w:260,d:170,scatter:!S.line,cord:S.line,cols:6,rows:4})],"기준",S.line?"모줄":"눈대중")),
    page("간격","더 심으면 더 거둘까요?","2m짜리 열 줄에 한 간격마다 두 포기씩 심어요. 예시로 한 자리 수확을 10cm에서 0.4점, 15cm에서 0.7점, 그 이상은 1점으로 잡아요.",
      slide("gap","자리 사이",10,30,5,"cm"),S=>result(spaces(S)+"자리에 모 "+2*spaces(S)+"포기예요. 수확은 <b>"+harvest(S)+"점</b>이에요.",
      [lined("포기 간격",{cols:Math.round(90/S.gap),w:210}),bar("수확",harvest(S))],"한 줄",spaces(S)/10+"자리"),"너무 붙으면 서로 빛을 가리고 너무 멀면 빈 땅이 늘어요. 알맞은 간격은 품종과 땅에 따라 달라요."),
    page("견주기","같은 논에서 무엇을 아낄까요?","직파는 흩뿌리고 이앙은 앞에서 정한 간격으로 줄 심기 해요. 한 사람이 하루 일하면 <b>한 품</b>이에요.",
      ctlCompare,S=>result("이 예에서는 줄을 맞춰 김매기 "+3*S.area+"품을 아껴요. 직파도 줄지어 뿌릴 수 있어요.",
      [direct("직파 "+S.area+"칸",{w:130+20*S.area,rows:2+S.area}),lined("이앙 "+S.area+"칸",{w:130+20*S.area,rows:2+S.area,cols:Math.round(90/S.gap)})],"논",S.area+"칸")),
    page("일손","모내기 이틀 안에 끝낼까요?","모를 뽑아 나르고 심는 데 한 칸에 8품이 들어요. 앞에서 고른 논을 이틀 안에 마치려면 몇 명이 필요할까요?",
      slide("hands","일할 사람",1,12,1,"명"),S=>result("총 "+8*S.area+"품이에요. "+(S.hands>=4*S.area?"이틀 안에 마쳐요.":(4*S.area-S.hands)+"명이 더 필요해요."),
      [people(S.hands),clock("이틀치 일손",Math.min(1,S.hands/(4*S.area)))],"필요한 날",Math.ceil(8*S.area/S.hands)+"일")),
    page("물 걱정","논이 말랐다면 어쩌죠?","모를 옮겨 심을 때 논에 댈 물이 모자라면 뿌리가 자리 잡기 어려워요. 물길을 살피고 언제 뽑을지 정해요.",
      choose("rain","물을 기다리는 동안",["먼저 뽑기","못자리에서 돌보기"]),S=>result(S.rain?"물이 들어오면 모 상태를 보고 옮길 날을 다시 정해요.":"뽑은 모가 마를 수 있어요. 물이 올 때까지 뿌리를 보호해야 해요.",
      [bed(S.rain?"기다리는 모":"빈 못자리",{count:S.rain?16:0}),field("마른 논",{count:0})],"모 뽑기",S.rain?"미뤘어요":"뽑았어요")),
    page("마을","이웃과 심는 날을 맞춰요","모내기가 퍼지면서 짧은 때에 일손을 모으고 물 쓰는 차례를 의논하는 일이 중요해졌어요. 두 집이 각각 한 칸씩 심어요.",
      choose("team","집마다 네 명씩",["각자 심기","한 집씩 함께"]),S=>result(S.team?"여덟 명이 첫날 한 집, 다음 날 다른 집 논을 마쳐요.":"두 집 모두 이틀째에 끝나요. 함께하면 첫 논을 더 일찍 마칠 수 있어요.",
      [people(S.team?8:4),lined("첫날 첫 논",{count:S.team?12:6}),linedSecond(S.team?0:6)],"첫날 끝낸 논",S.team?"1칸":"0칸"))
  ]);
  function linedSecond(count){return field("첫날 둘째 논",{water:5,count},"other");}
  function ctlCompare(S){
    return pickN("논 크기","area",[1,2,3],S.area,"칸")+table(["방법","모(포기)","김매기(품)","수확(점)"],
      [["직파",240*S.area,6*S.area,90*S.area],["이앙",2*spaces(S)*S.area,3*S.area,harvest(S)*S.area]]);
  }

  const hoe=item("farming2Hoe","hoe","호미");
  const weed=lesson("weed","김매기","벼 사이에 난 풀을 언제, 어떻게 뽑을까요?","김매기 잡초 호미 줄 심기 우렁이",
    {grass:4,hand:0,plots:2,rowed:0,times:1,reuse:0,snail:0},[
    page("풀의 몫","벼와 풀이 한 그릇을 나눠요","한 그릇의 밥을 나누듯 벼와 잡초도 빛과 물, 양분을 나눠 써요. 잡초를 뽑거나 흙을 긁어 없애는 일을 <b>김매기</b>라고 해요.",
      slide("grass","붉은 잡초",0,9,1,"포기"),S=>result("양분 100점 중 잡초 한 포기가 5점씩 쓴다면 벼의 몫은 100 − "+5*S.grass+"점이에요.",
      [lined("벼와 자라는 풀",{weeds:S.grass}),bar("벼의 몫",100-5*S.grass,"green")],"벼의 몫",100-5*S.grass+"점")),
    page("손과 호미","벼 바로 옆에 풀이 났어요","좁은 틈의 실밥을 손으로 집듯 벼 곁의 풀을 골라 뽑아요. <b>호미</b>는 굽은 날로 흙을 긁어 풀뿌리를 들춰요.",
      choose("hand","벼에 바짝 붙은 풀",["호미로 깊이 긁기","손으로 골라 뽑기"]),S=>result(S.hand?"벼 밑동을 받치고 풀만 잡으면 벼 뿌리를 덜 건드려요.":"벼 뿌리까지 다칠 수 있어요. 호미는 넓은 틈에서 얕게 써요.",
      [S.hand?people(1):hoe,lined("벼 곁",{weeds:S.hand?0:3})],"쓸 도구",S.hand?"손":"호미")),
    page("한 번의 품","해 지기 전에 마칠까요?","줄 맞춰 심은 논 한 칸을 한 번 매는 데 3품이 들어요. 오늘은 여섯 명이 하루씩 일할 수 있어요.",
      slide("plots","맬 논",1,5,1,"칸"),S=>result("3품 × "+S.plots+"칸 = "+3*S.plots+"품이에요. "+(S.plots>2?3*S.plots-6+"품이 모자라요.":"오늘 마칠 수 있어요."),
      [people(6),hoe,bar("필요한 품",24*S.plots)],"필요한 품",3*S.plots+"품")),
    page("줄 사이","어느 논에서 매기 쉬울까요?","벼와 비슷한 풀은 골라내기 어려워요. 같은 넓이에서 포기가 놓인 모양에 따라 걸어갈 길과 풀 찾는 시간이 달라져요.",
      choose("rowed","김을 맬 논",["흩어 심은 논","줄 심은 논"]),S=>result(S.rowed?"줄 밖의 풀이 눈에 띄고 호미가 지나갈 틈도 이어져요.":"벼를 밟지 않게 한 포기씩 살피느라 이 예에서는 품이 두 배 들어요.",
      [lined("풀 찾기",{scatter:!S.rowed,cord:S.rowed,weeds:6}),bar("한 칸의 품",S.rowed?60:120)],"한 번",S.rowed?"3품":"6품")),
    page("횟수","풀이 다시 나면 또 맬까요?","줄 심은 한 칸에 풀이 여덟 포기 있어요. 한 번에 절반씩 줄어든다고 가정해요. 남는 풀과 드는 품을 함께 보세요.",
      slide("times","김매기",0,3,1,"번"),S=>result("남은 풀은 "+8/2**S.times+"포기예요. 매번 3품씩 들지만 뽑는 수는 차츰 줄어요.",
      [hoe,lined("남은 풀",{weeds:8/2**S.times}),bar("쓴 품",30*S.times)],"든 품",3*S.times+"품"),"풀은 다시 돋기도 해요. 실제로는 자라는 속도와 벼가 얼마나 무성한지도 살펴요."),
    page("뽑은 풀","씨가 달렸는지 보세요","뽑은 풀도 잘 썩으면 거름 재료가 돼요. 하지만 씨가 여문 풀을 밭에 그대로 깔면 다시 풀이 날 수 있어요.",
      choose("reuse","두엄에 보탤 풀",["씨가 여문 풀","씨 맺기 전 풀"]),S=>result(S.reuse?"다시 뿌리내리지 않도록 다른 재료와 충분히 썩혀요.":"씨가 살아남아 퍼질 수 있어요. 씨 달린 부분을 먼저 가려내요.",
      [field("뽑기 전",{crop:S.reuse?"풀":"조",cols:3,rows:2}),tub("모은 풀","풀")],"씨앗",S.reuse?"맺기 전":"여물었어요")),
    page("우렁이","풀을 먹는 손님도 있어요","논에 사는 우렁이 중에는 부드러운 풀을 먹는 종류가 있어요. 어린 벼도 연할 때는 어떤 일이 생길까요?",
      choose("snail","먹을 수 있는 것",["잡초만","어린 벼도"]),S=>result(S.snail?"맞아요. 어린 벼까지 갉아먹을 수 있어요.":"잡초만 가려 먹지는 않아요. 어린 모도 피해를 입을 수 있어요.",
      [lined("먹기 전",{weeds:6,snail:1}),field("내 예상",{snail:1,water:5,weeds:2,count:S.snail?8:12},"after")],"예상한 벼 피해",S.snail?"있음":"없음"),"밖으로 퍼지면 다른 생물에 영향을 줄 수도 있어요. 함부로 논이나 개울에 풀어놓지 않아요.")
  ]);

  const layers=["짚 깔기","풀 얹기","뒤집기","익히기"];
  const bin=(title,n,kind="두엄")=>tub(title,kind,{h:26+8*n,n:n?55:0});
  const manure=lesson("manure","거름 만들기","보리울에서 거둔 만큼 땅에 무엇을 돌려줄까요?","두엄 퇴비 풀거름 녹비 마지기 양분",
    {years:2,stuff:0,stage:0,miss:0,green:0,bags:4,extra:4,loads:3},[
    page("지친 땅","꺼내기만 하면 줄어들어요","곡식 단지에서 한 바가지씩 퍼내듯 수확할 때 작물에 담긴 양분도 밭 밖으로 나가요. 양분을 보태는 재료가 <b>거름</b>이에요.",
      slide("years","거름 없이 거둔 해",0,5,1,"년"),S=>result("60점에서 해마다 10점씩 빼면 "+(60-10*S.years)+"점이 남아요.",
      [field("수확 뒤",{count:0}),bar("남은 양분",120-20*S.years,"green")],"남은 양분",60-10*S.years+"점")),
    page("재료","버리기 전에 쓰임을 봐요","옛 농가에서는 집과 외양간에서 나온 것도 모았어요. 모양이 다른 만큼 밭에 돌려주는 방법도 달랐어요.",
      choose("stuff","거름 재료",["똥","오줌","재","풀"]),S=>{
        const kind=["똥","오줌","재","풀"][S.stuff];
        return result(["가축 똥을 깔짚과 모아 두엄으로 썩혔어요.","오줌에는 물에 녹은 양분이 있어요. 진하면 뿌리가 상할 수 있어요.","나무를 태운 재에는 무기질이 남아요. 많이 쓰면 흙의 성질이 바뀌어요.","푸른 풀은 흙 속에서 썩으며 양분을 돌려줘요."][S.stuff],
          [tub(kind,kind),field("거름 줄 밭",{count:0})],"재료",kind);
      },"옛 쓰임을 살펴보는 예예요. 덜 썩은 배설물에는 병을 옮기는 미생물이 남을 수 있어요."),
    page("두엄 쌓기","먼저 무엇을 깔까요?","보리울에서는 마른 짚 위에 풀을 얹어요. 한동안 쌓아 둔 뒤 안팎을 섞어 공기를 들이고 더 썩혀 <b>두엄</b>을 만들어요.",
      S=>'<div class="picks">'+[2,0,3,1].map(i=>'<button type="button" data-act="layer'+i+'" aria-pressed="'+(i<S.stage)+'">'+layers[i]+'</button>').join("")+'<button type="button" data-act="resetPile">다시 쌓기</button></div>',
      S=>result(S.stage===4?"두엄이 익었어요. 쌓고 뒤집고 기다리는 시간이 필요해요.":(S.miss?"순서를 다시 살펴봐요. ":"")+["바닥에 깔 재료부터 골라요.","짚 위에 푸른 재료를 올려요.","공기가 통하도록 안팎을 섞어요.","이제 충분히 기다려요."][S.stage],
      [tub("마른 짚","짚",{},"straw"),bin(S.stage?layers[S.stage-1]:"빈 자리",S.stage,["","짚","풀","두엄","두엄"][S.stage])],"마친 일",S.stage+" / 4")),
    page("두 거름","밭에서 바로 썩힐까요?","푸른 작물을 흙에 섞어 썩히면 <b>풋거름</b>이에요. 풀과 짚 등을 따로 모아 썩힌 거름은 <b>퇴비</b>라고 해요.",
      choose("green","이미 썩힌 거름이 필요해요",["풋거름","익은 퇴비"]),S=>result(S.green?"따로 충분히 익혀 둔 퇴비가 맞아요.":"풋거름은 밭에서 썩을 시간을 남겨 둬야 해요.",
      [S.green?bin("익은 퇴비",4):tub("푸른 풀","풀"),field("밭",{count:S.green?0:12,crop:"콩"})],"썩히는 곳",S.green?"두엄 더미":"밭 안")),
    page("한 마지기","몇 지게를 나를까요?","<b>마지기</b>는 씨 한 말을 뿌릴 만한 넓이예요. 보리울의 한 마지기를 네 구역으로 나눠 구역마다 비슷하게 거름을 놔요.",
      slide("bags","한 구역에 어림잡아",1,5,1,"지게"),S=>result("한 마지기에 약 "+S.bags+" × 4 = <b>"+4*S.bags+"지게</b>로 어림해요.",
      [bin("한 구역 몫",S.bags),field("한 마지기",{count:0}),bar("네 구역 몫",24*S.bags)],"어림한 양","약 "+4*S.bags+"지게"),"마지기의 넓이와 한 지게의 양은 고장과 사람에 따라 달라요. 실제로 줄 양을 정하는 기준은 아니에요."),
    page("넘친 몫","많을수록 좋을까요?","작물이 쓸 수 있는 양분이 약 5점인 예예요. 거름으로 보탠 양분 중 쓰고 남는 몫을 살펴봐요.",
      slide("extra","보탠 양분",0,10,1,"점"),S=>result(S.extra>5?"약 "+(S.extra-5)+"점이 남아요. 빗물에 씻겨 개울로 흘러갈 수도 있어요.":S.extra===5?"예시에서 필요한 몫을 채웠어요.":"필요한 몫까지 약 "+(5-S.extra)+"점이 모자라요.",
      [bar("쓸 몫",20*Math.min(5,S.extra),"green"),field("작물",{h:40+10*Math.min(5,S.extra)}),item("bar","left","남는 몫",{h:Math.max(3,20*(S.extra-5)),m:"bad"})],"남는 몫","약 "+Math.max(0,S.extra-5)+"점")),
    page("거름값","모으고 나르는 일도 값져요","집에서 모은 두엄을 쓰면 밖에서 사 올 돈을 아낄 수 있어요. 이 마을에서 비슷한 크기 한 짐을 두 냥에 산다고 가정해요.",
      slide("loads","집에서 마련한 양",1,6,1,"짐"),S=>result("두 냥씩 약 "+S.loads+"짐이면 약 "+2*S.loads+"냥을 아껴요. 두엄을 만들고 나르는 품은 따로 들어요.",
      [bin("모은 두엄",S.loads),people(1),bar("아낀 돈",20*S.loads)],"아낀 돈","약 "+2*S.loads+"냥"),"계산을 위한 가상 가격이에요. 가까운 곳에서 재료를 구하면 운반하는 수고도 줄어요.")
  ],{
    resetPile:S=>{S.stage=S.miss=0;},
    ...Object.fromEntries(layers.map((_,i)=>["layer"+i,S=>{S.miss=i!==S.stage;if(!S.miss) S.stage++;}]))
  });

  const crops=["보리","콩","조"], delta=[-10,10,-5];
  // 미정인 칸은 미리 볼 때만 기본 작물을 넣어요.
  const plan=S=>seq(3,i=>S["year"+i]);
  const scores=S=>{
    let score=60;
    return plan(S).map((c,i)=>score+=delta[c<0?i:c]);
  };
  const cropPlot=(c,i,label,score)=>field(label,{crop:c<0?"모":crops[c],count:c<0?0:9,cols:3,
    w:142,d:112,depth:score,h:score+60},"year"+i);
  const rotation=lesson("rotate","돌려짓기와 땅심","한 밭의 세 해를 설계하고 땅심 변화를 따라가요.","연작 돌려짓기 땅심 콩 휴경 사이짓기 섞어짓기 이모작",
    {repeat:3,year0:-1,year1:-1,year2:-1,slot:0,returning:0,season:3,rest:0,pattern:0,double:2},[
    page("같은 작물","한 밭에 보리만 심으면요?","같은 반찬만 덜어 먹듯 같은 작물을 거듭 심는 <b>연작</b>은 특정 양분을 많이 써요. 그 작물을 해치는 병이나 벌레도 늘 수 있어요.",
      slide("repeat","보리만 기른 해",1,3,1,"년"),S=>result("작물을 키우는 땅의 힘을 <b>땅심</b>이라 해요. 60점에서 해마다 10점씩 빼 봐요.",
      seq(S.repeat,i=>cropPlot(0,i,(i+1)+"년째",50-10*i)),"땅심",60-10*S.repeat+"점")),
    page("세 해 채우기","한 밭에 차례로 심어 봐요","해마다 작물을 바꿔 심는 <b>돌려짓기</b>예요. 60점에서 보리 −10점, 콩 +10점, 조 −5점으로 세 해를 채워 봐요.",
      S=>["첫해","둘째 해","셋째 해"].map((t,i)=>picks(t,"year"+i,crops,plan(S)[i])).join(""),
      S=>{
        const a=plan(S),v=scores(S),filled=a.filter(c=>c>=0).length;
        return result(filled===3?"해마다 "+v.join(" → ")+"점이에요. "+(new Set(a).size===3?"세 작물을 한 번씩 심었어요.":"세 작물을 한 번씩 써 볼까요?"):"다른 해도 눌러 채워요. 빈칸 뒤의 점수는 앞칸을 채우면 나와요.",
          a.map((c,i)=>{
            const known=!a.slice(0,i+1).includes(-1);
            return cropPlot(c,i,(i+1)+"년 "+(c<0?"빈칸":crops[c])+(known?" "+v[i]+"점":""),known?v[i]:20);
          }),"채운 해",filled+" / 3");
      }),
    page("콩 뿌리","콩밭에 남는 선물이 있어요","콩 뿌리의 작은 혹에는 <b>뿌리혹박테리아</b>가 살아요. 공기 속 질소를 콩이 쓸 수 있게 바꿔요. 콩을 거두고 줄기와 잎을 어떻게 할까요?",
      choose("returning","줄기와 잎",["밖으로 내가기","흙에 돌려주기"]),S=>result(S.returning?"남은 줄기와 잎이 썩으면 다음 작물이 쓸 양분이 늘 수 있어요.":"줄기와 잎에 든 양분도 밭 밖으로 나가요.",
      [field("콩밭",{crop:"콩"}),tub(S.returning?"흙으로":"밭 밖으로","풀",{n:S.returning?55:12})],"돌려준 줄기",S.returning?"있어요":"없어요"),"콩알도 질소를 품고 나가요. 콩을 심었다고 땅심이 꼭 높아지는 건 아니에요."),
    page("해마다","흙층 높이로 점수를 읽어요","앞에서 짠 순서로 땅심을 계산해요. 비워 둔 칸은 첫해 보리, 둘째 해 콩, 셋째 해 조로 대신해요. 처음은 60점이에요.",
      slide("season","지난 해",0,3,1,"년"),S=>{
        const a=plan(S).map((c,i)=>c<0?i:c),v=[60,...scores(S)],i=S.season;
        return result(a.map(c=>crops[c]).join(" → ")+". "+(i?v[i-1]+"점에서 "+Math.abs(delta[a[i-1]])+"점 "+(delta[a[i-1]]>0?"늘었어요.":"줄었어요."):"심기 전이에요."),
          [cropPlot(i?a[i-1]:-1,0,i?crops[a[i-1]]:"시작",v[i]),bar("땅심 "+v[i]+"점",v[i]*1.6,"green")],"땅심",v[i]+"점");
      },"점수와 흙층 높이는 변화를 보여 주는 예예요. 실제 흙 두께가 이렇게 바뀌는 것은 아니에요."),
    page("쉬는 밭","올해 수확을 한 번 쉴까요?","밭에 작물을 심지 않고 쉬게 하는 걸 <b>휴경</b>이라 해요. 50점인 밭에 보리를 심거나 풀을 기른 뒤 흙에 돌려줘요.",
      choose("rest","한 해 쓰임",["보리 심기","쉬며 풀 돌려주기"]),S=>result(S.rest?"곡식은 못 거두지만 풀이 흙을 덮고 썩어 5점을 보태요.":"보리를 한 번 거두고 10점을 빼요. 다음 해 쓸 양분도 생각해요.",
      [field(S.rest?"풀 덮인 밭":"보리밭",{crop:S.rest?"풀":"보리"}),bar("남은 땅심",S.rest?110:80)],"땅심",50+(S.rest?5:-10)+"점")),
    page("함께 심기","같은 철에도 나눠 심어요","작물이 자라는 동안 줄 사이에 다른 작물을 심는 건 <b>사이짓기</b>예요. 여러 작물을 자리를 따로 가르지 않고 섞어 심는 건 <b>섞어짓기</b>예요.",
      choose("pattern","배치 바꾸기",["줄 사이","한데 섞기"]),S=>result(S.pattern?"두 작물이 곳곳에 섞여 따로 거두기 까다로울 수 있어요.":"작물별로 줄이 나뉘어 어느 줄을 돌볼지 찾기 쉬워요.",
      [field("보리와 콩",{w:250,d:184,rows:4,cols:6,mix:1,scatter:S.pattern})],"방법",S.pattern?"섞어짓기":"사이짓기")),
    page("두 번 농사","한 해에 두 번 거둬요","한 땅에서 한 해에 두 번 농사짓는 걸 <b>이모작</b>이라 해요. 초여름에 보리를 거둔 뒤 모를 심고 가을에 벼를 거둬요.",
      slide("double","이모작한 기간",1,5,1,"년"),S=>result("보리 "+S.double+"번에 벼 "+S.double+"번을 더해요. 앞 작물을 제때 거둬야 뒤 작물이 익을 시간이 나요.",
      [field("초여름 보리",{crop:"보리"}),clock(S.double+"년",S.double/5),field("가을 벼",{crop:"벼",water:4},"rice")],"거둔 횟수",2*S.double+"번"))
  ]);
  return [seed,nursery,transplant,weed,manure,rotation];
})();
