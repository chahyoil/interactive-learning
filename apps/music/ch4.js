"use strict";

SIZE.music4Mic=[72,72,166];
ART.music4Mic=(w,d,h,o)=>{
  const c=w/2;
  return cyl(c,c,0,34,9,MAT.navy)+cyl(c,c,9,5,65,MAT.steel)+
    cyl(c,c,74,24,42,MAT.navy)+cyl(c,c,116,25,47,MAT.steel)+
    seq(6,i=>cyl(c,c,119+i*7,26,3,MAT.navy)).join("")+disc(c,c,163,20,mat(o,"acc")[0]);
};
SIZE.music4Speaker=[92,64,145];
ART.music4Speaker=(w,d,h,o)=>{
  const cone=(z,r)=>[r,r*.83,r*.41].map((v,i)=>{
    const [a,b]=P(w/2,d,z);
    return `<circle cx="${a}" cy="${b}" r="${v}" transform="translate(0 0) matrix(.866 .5 0 1 ${.134*a} ${-.5*a})" style="fill:${[MAT.steel[1],MAT.navy[2],mat(o,"sun")[0]][i]}"/>`;
  }).join("");
  return cube(0,0,0,w,d,h,MAT.navy)+cone(44,36)+cone(110,20);
};
SIZE.music4Keys=[154,88,40];
ART.music4Keys=(w,d,h,o)=>cube(0,0,0,w,d,23,MAT.navy)+
  seq(10,i=>cube(3+i*15,15,23,14,71,7,i===o.note?MAT.sun:MAT.white)).join("")+
  [1,2,4,5,6,8,9].map(i=>cube(i*15-2,15,30,10,40,10,o.sharp===i?MAT.sun:MAT.navy)).join("");

const [METER,SONGFORM,ARRANGE,MIX_,RECORD]=(()=>{
  const choose=(s,k,t,a)=>picks(t,k,a,s[k]);
  const slide=(s,k,t,a,b,d,u)=>range(t,k,s[k],a,b,d,s[k]+u,a+u,b+u);
  const tempo=s=>slide(s,"speed","빠르기",60,180,5," BPM");
  const play=()=>playBtn("listen","들어 보기",16);
  const step=(n,h,b,controls,result,scene,r)=>({n,h,b:"<p>"+b+"</p>",k:"직접 해보기",r,scene,
    c:s=>ctl(controls(s))+"<p>"+result(s)+"</p>"});
  const lesson=(id,title,sub,key,init,steps,hud,score,legend=SIM)=>({
    id,title,sub,key,legend,real:"실제로는",init:()=>({step:0,speed:120,pos:-1,...init}),
    steps,hud,goals:steps.flatMap((v,i)=>[0,2,4,steps.length-1].includes(i)?[[v.h,i]]:[]),
    enter:s=>{s.pos=-1;},acts:{listen:listen(score)}
  });
  // 한 칸마다 [주파수, 진폭, 좌우, 파형, 지연 시간] 목록을 연주해요.
  let audio,session,bus;
  function listen(score){
    return (s,dt)=>{
      if(!playing) return false;
      if(session!==playing){
        session=playing; s.pos=-1; s.left=0;
        try{audio??=new AudioContext(); if(audio.state==="suspended") audio.resume();
          const owner=session,out=audio.createGain();
          bus=out;out.connect(audio.destination);
          const timer=setInterval(()=>{
            if(playing===owner&&!document.hidden)return;
            clearInterval(timer);out.gain.setTargetAtTime(0,audio.currentTime,.01);
            setTimeout(()=>out.disconnect(),80);
          },30);
        }catch{bus=null;}
      }
      s.left-=dt;
      if(s.left>0) return;
      const [n,seconds,notes]=score(s);
      s.pos=(s.pos+1)%n; s.left+=seconds;
      if(!bus||document.hidden) return;
      for(const [hz,vol=.035,pan=0,type="sine",delay=0] of notes(s.pos)){
        const osc=audio.createOscillator(),gain=audio.createGain(),lr=audio.createStereoPanner();
        const t=audio.currentTime+delay,end=t+Math.min(.32,seconds*.93);
        osc.type=type; osc.frequency.value=hz; lr.pan.value=pan;
        gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(vol,t+.005);
        gain.gain.exponentialRampToValueAtTime(.00005,end);
        osc.connect(gain).connect(lr).connect(bus); osc.start(t); osc.stop(end+.01);
      }
    };
  }
  const hot=(s,i)=>playing?.name==="listen"&&s.pos===i;
  const tiles=(s,items,y=0,id="key",width=520)=>items.map(([top,tone,h=30,hit],i)=>{
    const dx=width/items.length,on=hot(s,i);
    return {id:id+i,x:i*dx-width/2,y:y-38,z:0,w:dx-7,d:76,h:h+(on?18:0),
      top:String(top),ts:Math.min(23,dx*.34),tone:on?"sun":tone,hit};
  });
  const total=a=>a.reduce((x,y)=>x+y,0);
  const countScore=s=>[s.step===6?8:4+s.lead,60/s.bpm,i=>[[i%4===(s.step===6?0:s.lead)?880:440]]];
  more(KEEP["beat"],{init:{lead:1},acts:{listen:listen(countScore)},goals:[["첫 박 앞에서 시작하기",1]],steps:[
    {...step("박 세기","쉬는 동안에도 박을 세요","줄넘기 줄이 돌아올 때처럼 다음 <b>첫 박</b>을 기다려요. 두 번째 마디는 입을 다물고 속으로만 세 보세요.",
      s=>slide(s,"bpm","빠르기",50,180,5," BPM")+play(),
      s=>`60초 ÷ ${s.bpm} = 한 박에 ${(60/s.bpm).toFixed(3)}초예요. 높은 소리에 맞춰 다시 하나를 외쳐요.`,
      s=>({B:tiles(s,seq(8,i=>[i<4?i+1:"·",i%4?i<4?"acc":"":"dark",i%4?22:48]))})),
      hud:s=>[["두 마디",num1(480/s.bpm)+"초",1]]},
    {...step("못갖춘마디","하나보다 먼저 노래해요","달리기 전에 발을 구르듯 첫 센박 전에 노래가 시작되기도 해요. 맨 앞의 짧은 마디를 <b>못갖춘마디</b>라고 해요.",
      s=>pickN("첫 마디 길이","lead",[1,2,3],s.lead,"박")+GAP+play(),
      s=>`${5-s.lead}박째부터 불러요. 앞 ${s.lead}박을 지나 높은 소리에서 새 마디가 열려요.`,
      s=>({B:tiles(s,seq(4+s.lead,i=>[i<s.lead?5-s.lead+i:i-s.lead+1,i<s.lead?"":"acc",i===s.lead?60:26])).map((b,i)=>({...b,x:b.x+(i<s.lead?-14:14)}))}),
      "첫 마디와 마지막 마디를 더해 온전한 한 마디를 이루는 곡도 있어요."),
      hud:s=>[["첫 센박까지",num1(s.lead*60/s.bpm)+"초",1]]}
  ]});

  const groups=s=>[[[3],[4]][s.size],[4],[[3,3],[2,2,2]][s.six],
    [[2,2,3],[2,3,2],[3,2,2]][s.seven],[4],[s.size+3],[[3],[4],[3,3]][s.mode]][s.step];
  const unit=s=>[2,3].includes(s.step)||s.step===6&&s.mode===2?8:4;
  const strong=(s,i)=>groups(s).some((_,j)=>total(groups(s).slice(0,j))===i);
  const pulse=s=>60/(s.step>=4?s.speed:96)/(unit(s)===8?2:1);
  const meterScore=s=>[total(groups(s)),pulse(s),i=>{
    const mark=s.step===1?i===s.accent:strong(s,i);
    return [[mark?760:390,mark?.045:.018],...(s.step===6&&(s.mask>>i&1)?[[146,.055]]:[])];
  }];
  function pad(s){
    const g=groups(s),n=total(g),B=tiles(s,seq(n,i=>{
      const a=s.step===1?s.accent===i:strong(s,i);
      const height=s.step===3?32:a?58:22;
      return [s.step===5?["왼","오"][(i+s.foot)%2]:i+1,a?"acc":"",height];
    }));
    let start=0;
    g.forEach((v,j)=>{
      B.push(part("bar","group"+j,(start+v/2)*520/n-264,67,{w:v*520/n-10,d:22,h:10,m:j%2?"sun":"navy"})); start+=v;
    });
    if(s.step===6) B.push(...tiles(s,seq(n,i=>["북",s.mask>>i&1?"bad":"ghost",28,["mask",s.mask^(1<<i)]]),-108,"drum"));
    if(s.step===4) B.push(part("clock","time",-90,-150,{t:pulse(s)/2}));
    if(s.step===5) B.push(part("person","walker",-125,-120,{h:100}));
    return {B};
  }
  const size=s=>choose(s,"size","박자표",["3/4","4/4"]);
  const meter=lesson("meter","박자표 읽기","높은 소리마다 손뼉을 치며 박 묶음을 찾아요.","센박 여린박 복합박자 BPM 시퀀서",
    {size:1,six:0,seven:0,accent:0,foot:0,mode:0,mask:5},[
    step("박자표","몇 개씩 한 봉지에 담을까요?","<b>박자표</b> 아래 수는 음표 종류, 위 수는 그 음표가 한 마디에 몇 개 들어가는지 알려 줘요.",
      s=>size(s)+GAP+play(),s=>`4분음표 ${s.size+3}개 길이마다 하나로 돌아와요.`,pad),
    step("센박","어디에 힘을 줄까요?","말할 때 한 글자에 힘을 주듯 첫 <b>센박</b>을 짚어 봐요. 여린박에 힘을 옮겨 원래 박과 비교해요.",
      s=>choose(s,"accent","강조할 자리",["하나","둘","셋","넷"])+GAP+play(),
      s=>s.accent?"첫 박을 속으로 세면서 강조한 박에 손뼉을 쳐요.":"네 박의 시작이 또렷하게 들려요.",pad,
      "4/4에서 셋째 박은 둘째와 넷째보다 조금 강하게 느끼기도 해요."),
    step("여섯 칸","같은 여섯 칸을 달리 묶어요","<b>6/8</b>은 보통 8분음표 세 개씩 두 덩이예요. 두 개씩 세 덩이로 세는 3/4와 비교해요.",
      s=>choose(s,"six","8분음표 묶음",["3+3","2+2+2"])+GAP+play(),s=>s.six?"하나 둘을 세 번 외쳐요.":"점4분음표 하나가 큰 한 박이에요.",pad),
    step("일곱 칸","긴 묶음을 옮겨요","<b>7/8</b> 한 마디를 짧은 묶음 둘과 긴 묶음 하나로 나눠요. 파란 칸에서 무릎을 두드려요.",
      s=>choose(s,"seven","묶는 순서",["2+2+3","2+3+2","3+2+2"])+GAP+play(),s=>groups(s).map(v=>v===3?"딴따따":"딴따").join(" · ")+"로 읽어요.",pad),
    step("빠르기","1분에 몇 번 셀까요?","시계의 초침처럼 고른 박을 만들어요. 여기서는 <b>BPM</b>을 4분음표 기준으로 적어요.",
      s=>tempo(s)+play(),s=>`한 박은 60 ÷ ${s.speed}초예요. 4/4 한 마디는 ${num1(240/s.speed)}초예요.`,pad),
    step("걸음","첫 박을 어느 발로 밟을까요?","한 박에 한 걸음씩 번갈아 걸어요. 한 마디가 끝날 때마다 <b>첫발</b>을 살펴봐요.",
      s=>size(s)+choose(s,"foot","시작할 발",["왼발","오른발"]),s=>s.size?"짝수 걸음이라 다음 마디도 같은 발로 시작해요.":"세 걸음 뒤에는 반대 발로 시작해요.",pad),
    step("박자 바꾸기","내 북소리에 박자를 입혀요","<b>시퀀서</b>는 칸에 놓은 소리를 차례로 연주해요. 북 칸을 눌러 켜거나 끄고 박자표를 바꿔 보세요.",
      s=>choose(s,"mode","박자표",["3/4","4/4","6/8"])+tempo(s)+play(),
      s=>`4분음표 기준이에요. 북은 한 마디에 ${seq(total(groups(s)),i=>s.mask>>i&1).reduce((a,b)=>a+b)}번 울려요.`,pad)
  ],s=>[["묶음",groups(s).join(" + "),1],["한 마디",num1(total(groups(s))*pulse(s))+"초",0]],meterScore);

  const names=["전주","절","후렴","다리"];
  const order=s=>[
    s.intro?[0,1,2]:[1,2], [1,2,1,2],s.bridge?[1,2,3,2]:[1,2,1,2],
    [1,2,1,2], [1,3,2], [s.a,s.b,s.c,s.d], [1,2,3,2],
    seq(s.rounds,()=>[1,2]).flat()
  ][s.step];
  const length=(s,v)=>s.step===3?s.bars:v===0||v===3?4:8;
  const barsIn=s=>total(order(s).map(v=>length(s,v)));
  const secs=s=>barsIn(s)*240/(s.step===3?s.speed:120);
  function strips(s){
    const list=order(s),w=570/barsIn(s);
    let x=-285,verse=0;
    const B=list.map((v,i)=>{
      const span=w*length(s,v),lift=s.step===6&&i===3?s.up*16:0;
      const h=s.step===7&&s.rounds===4?52:[27,42,68,52][v];
      const b={id:"clip"+i,x:x+lift,y:-46,w:span-6,d:92,z:lift,h,
        face:names[v]+(s.step===1&&v===1?++verse:""),fs:18,top:length(s,v)+"마디",ts:16,
        tone:s.step===6&&hot(s,i)?"dark":["","acc","sun","bad"][v],hit:s.step===5?["abcd"[i],(v+1)%4]:undefined};
      x+=span;return b;
    });
    if(s.step===3||s.step===7) B.push(part("clock","time",-100,-165,{t:secs(s)/180}));
    if(s.step===4) B.push(...chart([30,45,60,85,110,s.resolve?40:120],{y:-140,sp:55,tone:i=>i===5?"sun":"acc"}));
    if(s.step===6) B.push(part("music4Keys","keys",80,-150,{note:[5,-1,6][s.up],sharp:s.up===1?6:0}));
    return {B};
  }
  const form=lesson("songform","곡의 짜임새","색깔이 같은 구간을 찾아 한 곡의 지도를 그려요.","전주 절 후렴 다리 전조 마디",
    {focus:0,intro:1,bridge:1,bars:8,resolve:1,a:0,b:1,c:3,d:2,up:0,rounds:2},[
    step("전주","노래 전에 문을 열어요","책의 첫 그림처럼 <b>전주</b>가 노래의 분위기를 미리 알려 줘요. 여기서는 네 마디 동안 악기만 연주해요.",
      s=>choose(s,"intro","시작",["바로 노래","전주 넣기"]),s=>`노래가 ${s.intro?5:1}번째 마디에 시작해요.`,strips),
    step("절과 후렴","바뀌는 이야기와 돌아오는 말","<b>절</b>은 같은 가락에 새 이야기를 얹곤 해요. 기억에 남길 한마디는 <b>후렴</b>에서 되풀이해요.",
      s=>choose(s,"focus","가사 살펴보기",["첫 절","둘째 절","후렴"]),
      s=>["첫 절은 ‘아침 길을 걸어’예요.","둘째 절은 ‘저녁 별을 따라’로 바꿔요.","후렴에선 두 번 다 ‘우리 같이 가자’예요."][s.focus],
      s=>{const g=strips(s);g.B.forEach((b,i)=>{if([0,2,1][s.focus]===i||s.focus===2&&i===3)b.z=34;});return g;}),
    step("다리","익숙해질 때 길을 틀어요","두 번째 절 대신 새 가락을 넣어 봐요. 앞뒤와 다른 구간을 <b>다리</b>라고 해요.",
      s=>choose(s,"bridge","세 번째 구간",["절 반복","다리 넣기"]),s=>s.bridge?"짧은 다리를 건너 후렴으로 돌아와요.":"절과 후렴 한 쌍을 반복해요.",strips),
    step("곡 길이","마디를 초로 바꿔요","네 구간을 같은 길이로 맞춰요. <b>4/4</b>에서 마디 수에 네 박을 곱하면 곡 전체의 박 수가 나와요.",
      s=>pickN("구간 하나","bars",[4,8,12],s.bars,"마디")+tempo(s),
      s=>`${barsIn(s)}마디 × 4박 × 60 ÷ ${s.speed} = ${num1(secs(s))}초예요.`,strips,"템포가 일정하고 중간에 더 길게 끄는 음이 없을 때예요."),
    step("긴장과 풀림","물음표에서 마칠까요?","질문 뒤에 답이 오듯 높은 음으로 치솟다가 으뜸음으로 내려오면 <b>긴장</b>이 풀릴 수 있어요.",
      s=>choose(s,"resolve","마지막 음",["높은 레","낮은 도"])+GAP+play(),
      s=>s.resolve?"끝 막대가 낮아져요. 마침표처럼 들리나요?":"끝까지 올라가요. 더 이어 부르고 싶나요?",strips),
    step("칸 배치","구간 네 개를 직접 놓아요","기차 칸을 바꾸듯 그림 속 <b>구간</b>을 눌러 보세요. 절과 후렴 사이에 다리를 넣으면 길이가 어떻게 달라질까요?",
      s=>choose(s,"d","마지막 칸",names),s=>order(s).map(i=>names[i]).join(" → ")+" 순서예요.",strips),
    step("마지막 후렴","후렴을 한 계단 올려요","계단을 통째로 옮기듯 마지막 후렴의 가락과 화음을 함께 올려요. 곡 안에서 조가 바뀌는 <b>전조</b>예요.",
      s=>pickN("올릴 높이","up",[0,1,2],s.up,"반음")+GAP+play(),s=>`후렴 첫 음이 440Hz에서 ${num1(440*2**(s.up/12))}Hz로 ${s.up?"올라가요":"그대로예요"}.`,strips),
    step("반복 횟수","공연 시간에 맞춰요","절과 후렴이 각각 여덟 마디예요. <b>120 BPM</b>으로 1분 안에 몇 쌍까지 연주할 수 있을까요?",
      s=>pickN("절과 후렴","rounds",[1,2,3,4],s.rounds,"쌍"),s=>`1분보다 ${Math.abs(60-secs(s))}초 ${secs(s)>60?"길어요":"짧아요"}.`,strips)
  ],s=>[["전체",barsIn(s)+"마디",1],["4/4",num1(secs(s))+"초",0]],
    s=>s.step===4?[6,.35,i=>[[[262,294,330,392,494,s.resolve?262:587][i]]]]:
      [4,.65,i=>{const f=[330,440,392,440*2**(s.up/12)][i];return [[f],[f*.5,.02],[f*.75,.02]];}]);
  const roles=["큰북","베이스","건반","피리"];
  const events=s=>{
    const low=s.reg?392:131;
    const lines=[[110,0,110,0],[low,low,low,low],[262,330,392,330],[392,440,494,392]];
    switch(s.step){
      case 0:return [[],lines[1],[],lines[3]];
      case 1:return [[],[],s.double?lines[3]:[],lines[3]];
      case 2:return [[],[],[[262,0,262,0],[0,262,0,262],lines[2]][s.pattern],lines[3]];
      case 3:return lines.map((l,i)=>i===s.role?l:[]);
      case 4:return [lines[0],[],[262,330,392,330],[392,440,0,0]].map((l,i)=>i===2&&s.space?[0,0,392,330]:l);
      case 5:return [[],[],lines[3],lines[3].map(f=>s.layer?f*2:f)];
      default:return lines.map((l,i)=>s.band>>i&1?l:[]);
    }
  };
  const bandScore=s=>[4,.45,i=>events(s).flatMap((l,j)=>l[i]?[[l[i],.032,0,j===2?"triangle":"sine"],
    ...(j===2&&[3,6].includes(s.step)?[[l[i]*1.25,.015],[l[i]*1.5,.015]]:[])]:[])];
  function tracks(s){
    const B=[],L=[];
    events(s).forEach((l,j)=>{
      if(!l.length&&s.step!==6)return;
      const y=(j-1.5)*100;
      const b=part("bar","track"+j,-232,y,{w:66,d:65,h:l.length?35:10,m:l.length?["navy","teal","sun","acc"][j]:"off"});
      B.push(b);L.push({...under(b,roles[j]),x:-315,dy:0});
      B.push(...tiles(s,seq(4,i=>[l[i]?i+1:"",l[i]?["dark","bad","sun","acc"][j]:"ghost",l[i]?16+l[i]/15:4,s.step===6?["band",s.band^(1<<j)]:undefined]),y,"row"+j,400).map(v=>({...v,x:v.x+70})));
    });
    if(s.step===2||s.step===5)B.push(part("music4Keys","keys",-60,-95,{note:playing&&s.pos>=0?({262:0,330:2,392:4,440:5,494:6}[events(s)[2][s.pos]]??-1):-1}));
    return {B,L};
  }
  const arrange=lesson("arrange","악기를 쌓는 법","네 줄 악보에 한 박씩 소리를 채우며 합주해요.","편곡 음역 반주 음색 화음",
    {reg:0,double:1,pattern:0,role:0,space:1,layer:0,band:15},[
    step("소리 자리","낮은 층에 바닥을 깔아요","건물의 층처럼 소리에도 높낮이 자리가 있어요. 베이스의 <b>음역</b>을 바꿔 피리와 거리를 벌려 봐요.",
      s=>choose(s,"reg","베이스",["낮게","높게"])+GAP+play(),s=>s.reg?"첫 박에서 피리와 같은 음을 내요.":"피리 아래에 낮은 음이 이어져요.",tracks),
    step("한 가락","두 악기가 한 줄로 노래해요","두 사람이 같은 말을 하듯 두 악기가 같은 높이와 리듬으로 연주해요. 이런 연주를 <b>유니슨</b>이라고 해요.",
      s=>choose(s,"double","가락",["피리만","건반도 함께"])+GAP+play(),s=>s.double?"두 줄의 높이가 박마다 같아요.":"피리 한 줄만 남아요.",tracks),
    step("반주","노래 밑에 무늬를 넣어요","가락 뒤에서 받쳐 주는 <b>반주</b>를 바꿔요. 숫자가 있는 칸에서 소리가 나요.",
      s=>choose(s,"pattern","건반",["홀수 박","짝수 박","매 박"])+GAP+play(),s=>["하나와 셋에서 짚어요.","둘과 넷에서 대답해요.","도 미 솔 미로 화음을 풀어요."][s.pattern],tracks),
    step("역할","한 줄씩 따로 들어요","연극 배역처럼 악기에 일을 나눠 줘요. 한 줄만 골라 듣는 걸 <b>솔로</b>라고도 해요.",
      s=>choose(s,"role","들을 악기",roles)+GAP+play(),s=>["큰북이 리듬을 짚어요.","베이스가 바닥음을 깔아요.","건반은 여러 음으로 화음을 내요.","피리가 주인공 가락을 불어요."][s.role],tracks),
    step("빈 곳","가락이 쉴 때 대답해요","대화하듯 피리가 두 박을 연주한 뒤 건반이 받아요. <b>쉼</b>도 편곡의 재료예요.",
      s=>choose(s,"space","건반",["계속","뒤 두 박만"])+GAP+play(),s=>s.space?"피리와 건반이 번갈아 나와요.":"앞 두 박에서 두 악기가 만나요.",tracks),
    step("음색","같은 선을 다른 색으로 그려요","건반은 삼각파, 피리는 둥근 사인파로 흉내 냈어요. 두 <b>음색</b>이 어떻게 섞이는지 들어요.",
      s=>choose(s,"layer","피리",["같은 높이","한 옥타브 위"])+GAP+play(),s=>s.layer?"피리 진동수가 건반의 두 배예요.":"높이는 같아도 파형이 달라요.",tracks),
    step("네 악기","내 합주를 지휘해요","누가 언제 연주할지 정하는 일이 <b>편곡</b>이에요. 그림에서 원하는 줄의 박 칸을 눌러 악기를 넣고 빼세요.",
      s=>pickN("시작 조합","band",[3,12,15],s.band,"").replace(">3<",">저음과 북<").replace(">12<",">건반과 피리<").replace(">15<",">전체<")+GAP+play(),
      s=>roles.filter((_,i)=>s.band>>i&1).join(" · ")||"모든 악기가 쉬어요.",tracks)
  ],s=>[["연주",events(s).filter(l=>l.length).length+"개 악기",1],["한 마디","4박",0]],bandScore,EX);

  const gain=db=>10**(db/20);
  const levels=s=>[
    [1,gain(s.db)],[[1,0],[.707,.707],[0,1]][s.pan],
    [gain(s.low),1,gain(s.high)],[1,s.cut?.25:1],
    [-18,-6,-12,0].map(v=>gain(v>-12?-12+(v+12)/s.ratio:v)),
    seq(5,i=>(s.tail*.2)**i),s.radio?[.1,1,.3]:[1,1,1]
  ][s.step];
  const mixScore=s=>[4,.42,i=>{
    const v=levels(s);
    switch(s.step){
      case 0:return [[196,.036],[494,.036*v[1]]];
      case 1:return [[440,.04,s.pan-1]];
      case 3:return [[440,.025],[466,.04*v[1]]];
      case 4:return [[392,.06*v[i]]];
      case 5:return i?[]:v.map((a,j)=>[523,.04*a+.0001,0,"sine",j*.12]);
      default:return v.map((a,j)=>[[131,523,1568][j],.022*a]);
    }
  }];
  function consoleView(s){
    const v=levels(s),labels=[["반주","가락"],["왼쪽","오른쪽"],["저음","중음","고음"],["목소리","반주"],["1","2","3","4"],["원음","1","2","3","4"],["저음","중음","고음"]][s.step];
    const B=[],L=[];
    v.forEach((a,i)=>{
      const x=(i-(v.length-1)/2)*Math.min(135,460/v.length);
      const b=part("bar","level"+i,x,40,{w:66,d:55,h:6+a*105,m:i%2?"sun":"acc",grow:1});
      B.push(b);L.push(under(b,labels[i]));
      if(s.step===1||s.step===6&&i===1)B.push(part("music4Speaker","sp"+i,x,-105,{m:a?"sun":"off"}));
      if(s.step===4)B.push(part("bar","dry"+i,x,-44,{w:66,d:55,h:6+105*gain([-18,-6,-12,0][i]),m:"steel"}));
    });
    if(s.step===3)B.push(part("music4Mic","mic",-200,40));
    if(s.step===5)B.push(part("music4Speaker","sp0",-190,-110));
    return {B,L,V:[[0,0,225]]};
  }
  const mix=lesson("mix","섞고 다듬기","같은 재료도 섞는 양과 자리에 따라 달리 들려요.","믹싱 dB 패닝 EQ 마스킹 압축 잔향",
    {db:-6,pan:1,low:0,high:0,cut:0,ratio:4,tail:2,radio:0},[
    step("균형","가락의 크기를 맞춰요","저울 양쪽처럼 반주와 가락을 견줘요. <b>게인</b>은 신호를 키우거나 줄이는 비율이에요. 0dB면 그대로예요.",
      s=>slide(s,"db","가락 조절",-18,6,3," dB")+play(),
      s=>`가락 진폭은 원래의 ${gain(s.db).toFixed(2)}배예요. 10을 (dB ÷ 20)제곱해요.`,consoleView,"진폭이 두 배가 돼도 귀에 꼭 두 배로 크게 들리지는 않아요."),
    step("좌우","무대 위 자리를 정해요","양쪽 스피커에 보내는 양을 바꿔 소리의 위치를 잡아요. 이걸 <b>패닝</b>이라고 해요.",
      s=>choose(s,"pan","보낼 곳",["왼쪽","가운데","오른쪽"])+GAP+play(),s=>s.pan===1?"두 쪽에 같은 양을 보내요.":"한쪽에만 보내요. 이어폰은 작은 음량으로 들어요.",consoleView),
    step("음역 조절","저음과 고음을 골라 바꿔요","색연필을 고르듯 원하는 높이만 골라 조절해요. <b>이퀄라이저(EQ)</b>를 세 음으로 시험해요.",
      s=>slide(s,"low","저음",-6,6,3," dB")+slide(s,"high","고음",-6,6,3," dB")+play(),
      s=>`중음에 비해 저음은 ${gain(s.low).toFixed(2)}배, 고음은 ${gain(s.high).toFixed(2)}배예요.`,consoleView),
    step("가려진 음","반주 뒤의 음을 찾으세요","같은 색 글씨가 배경에 묻히듯 가까운 음이 서로 가릴 수 있어요. 이를 <b>마스킹</b>이라고 해요.",
      s=>choose(s,"cut","466Hz 반주",["그대로","줄이기"])+GAP+play(),s=>s.cut?"반주 진폭만 ¼로 낮췄어요.":"목소리 대신 낸 440Hz 음을 찾아보세요.",consoleView),
    step("압축","튀어나온 꼭대기를 눌러요","<b>컴프레서</b>는 기준을 넘는 부분을 줄여요. 뒤는 원래 신호, 앞은 조절한 결과예요.",
      s=>pickN("압축 비율","ratio",[1,2,4],s.ratio," 대 1")+GAP+play(),
      s=>`마지막 음은 기준 −12dB보다 12dB 높아요. 조절 뒤에는 ${12/s.ratio}dB만큼 기준을 넘어요.`,consoleView),
    step("울림","소리 끝에 꼬리를 달아요","빈 복도에서 박수를 치면 소리가 남아요. 여러 번 돌아오는 소리로 <b>잔향</b>을 흉내 내요.",
      s=>choose(s,"tail","남는 양",["없음","조금","보통","많이"])+GAP+play(),s=>`120밀리초마다 앞 진폭의 ${s.tail*20}%를 남겨요.`,consoleView,"실제 방에서는 여러 벽에서 돌아온 소리가 훨씬 촘촘하게 겹쳐요."),
    step("재생 기기","다른 기기에서도 들어요","작은 라디오와 이어폰은 음역마다 소리를 내는 정도가 다를 수 있어요. 이를 <b>주파수 응답</b>이라고 해요.",
      s=>choose(s,"radio","가상 기기",["고른 이어폰","작은 라디오"])+GAP+play(),s=>s.radio?"저음을 10%, 고음을 30% 남긴 예예요.":"세 음을 같은 진폭으로 보내요.",consoleView)
  ],s=>[["최대 진폭",Math.max(...levels(s)).toFixed(2)+"배",1]],mixScore);

  const samples=s=>s.seconds*s.rate*1000;
  const dataSize=s=>samples(s)*s.channels*2;
  const songNotes=[262,294,330,392,440];
  const finishScore=s=>[s.beats,60/s.speed,i=>s["note"+i]===5?[]:[[songNotes[s["note"+i]]],[131,.02]]];
  function capture(s){
    const mic=part("music4Mic","mic",s.step===4?s.distance-100:-40,0,{m:s.step===3&&s.input>100?"bad":"acc"});
    const source=part("person","singer",-265,0,{h:118});
    const pc=part("laptop","pc",205,0);
    if(s.step===0||s.step===4){
      const B=[source,mic],L=[under(source,"노래"),above(mic,"마이크")],W=[link(source,mic,{flow:go2()})];
      if(!s.step){B.push(pc);L.push(under(pc,"전기 신호"));W.push(link(mic,pc,{flow:go2(1.2)}));}
      const a=s.step===4?20/s.distance:s.voice/2;
      B.push(...chart(seq(12,i=>10+120*a*Math.abs(Math.sin(i*.8))),{sp:28,y:130,w:22,d:30}));
      return {B,L,W};
    }
    if(s.step===1||s.step===3){
      const n=s.step===1?s.points:24,k=s.step===1?1:s.input/100;
      const wave=i=>k*Math.sin(4*Math.PI*i/n);
      const B=seq(n,i=>{
        const v=wave(i),h=Math.max(2,Math.min(1,Math.abs(v))*100);
        return part("bar","sample"+i,(i-n/2)*480/n,0,{w:360/n,d:30,h,z:v<0?110-h:110,m:Math.abs(v)>1?"bad":"acc"});
      });
      return {B,W:[10,110,210].map(z=>({p:[[-260,0,z],[260,0,z]],tone:z===110?"solid":"mute"}))};
    }
    if(s.step===2||s.step===5){
      const disk=part("db","disk",160,0,{h:s.step===2?65+dataSize(s)/160000:105});
      const file=part("doc","file",-45,0,{m:["acc","green","sun"][s.step===5?s.format:0],h:s.step===5?[110,78,44][s.format]:78});
      const laptop=part("laptop","pc",-235,0);
      return {B:[laptop,file,disk],L:[under(laptop,"녹음"),above(file,s.step===2?"16비트":["WAV","FLAC","MP3"][s.format]),under(disk,"저장")],
        W:[link(laptop,file,{flow:go2()}),link(file,disk,{flow:go2()})]};
    }
    const current=playing&&s.pos>=0?s.pos%s.beats:0;
    const keys=part("music4Keys","keys",-110,-100,{note:[0,1,2,4,5,-1][s["note"+current]]});
    return {B:[keys,...tiles(s,seq(s.beats,i=>{
      const v=s["note"+i];return [["도","레","미","솔","라","쉼"][v],v===5?"ghost":"acc",v===5?8:30+v*17,["note"+i,(v+1)%6]];
    }),65)]};
  }
  const record=lesson("record","녹음하고 저장하기","노랫소리가 마이크를 지나 파일이 되는 길을 따라가요.","마이크 샘플 녹음 클리핑 압축 파일",
    {voice:1,points:16,seconds:30,rate:48,channels:2,input:100,distance:40,format:0,beats:4,note0:0,note1:2,note2:3,note3:0},[
    step("마이크","공기의 떨림을 받아요","북 가죽처럼 <b>마이크</b> 속 얇은 막이 떨려요. 이 움직임을 전기 신호로 바꿔요.",
      s=>pickN("목소리 진폭","voice",[1,2,3],s.voice,"배"),s=>`같은 거리에서 신호의 진폭도 ${s.voice}배가 된다고 봤어요. 막대는 신호의 크기예요.`,capture),
    step("숫자 찍기","순간마다 높이를 재요","동영상을 사진으로 나누듯 순간마다 소리 신호의 값을 재요. 한 번 잰 값이 <b>샘플</b>이에요.",
      s=>pickN("두 주기에서","points",[8,16,24,32],s.points,"개"),s=>`한 주기에 ${s.points/2}번 재요. 가운데 선 아래는 음수예요.`,capture,"신호를 숫자로 바꾸는 과정은 signal 앱에서 더 살펴봐요."),
    step("파일 크기","샘플을 몇 개 담을까요?","한 줄에 초당 48,000번씩 재면 <b>48kHz</b>예요. 압축하지 않은 16비트 소리는 샘플 하나에 2바이트를 써요.",
      s=>slide(s,"seconds","녹음 시간",5,90,5,"초")+pickN("소리 줄 수","channels",[1,2],s.channels,"줄"),
      s=>`한 줄에 ${num(samples(s))}개 × ${s.channels}줄 × 2바이트예요. 파일 설명 부분은 뺐어요.`,capture),
    step("한계 넘기","꼭대기가 잘리면 깨져요","컵에 물이 넘치듯 녹음 한계를 넘은 부분이 잘려요. 이걸 <b>클리핑</b>이라고 해요.",
      s=>slide(s,"input","입력 꼭대기",40,180,10,"%"),s=>s.input>100?"빨간 부분이 잘렸어요. 입력을 낮추고 다시 녹음해요.":s.input===100?"한계에 닿았어요. 조금 더 여유를 두세요.":"위아래에 여유가 있어요.",capture),
    step("거리","마이크를 어디에 둘까요?","손전등 빛이 퍼지듯 소리도 퍼져요. 벽이 없는 곳의 작은 음원에서 <b>음압</b>은 거리에 반비례해요.",
      s=>slide(s,"distance","입과 마이크",20,120,10,"cm"),s=>`20cm일 때와 비교하면 음압이 ${num1(2000/s.distance)}%예요.`,capture,"가까이 두면 숨소리도 들어갈 수 있어요. 실제 방에서는 벽의 반사도 살펴요."),
    step("저장 형식","원래 값을 되찾을 수 있나요?","옷을 접듯 파일을 줄여도 원래 샘플을 되찾으면 <b>무손실 압축</b>이에요.",
      s=>choose(s,"format","파일",["WAV","FLAC","MP3"]),s=>["여기선 압축하지 않은 PCM을 WAV에 담아요.","풀면 원래 샘플이 돌아와요.","일부 정보를 버려 원래 샘플을 그대로 되찾기 어려워요."][s.format],capture,"종이 크기는 예시예요. 실제 크기는 내용과 압축 설정에 따라 달라져요."),
    step("내 첫 곡","한 마디짜리 곡을 지어요","칸을 눌러 도, 레, 미, 솔, 라, 쉼을 골라요. <b>한 마디</b>를 되풀이하며 끝 음과 첫 음이 잘 이어지는지 들어요.",
      s=>pickN("한 마디","beats",[3,4],s.beats,"박")+tempo(s)+play(),
      s=>`이대로 8마디를 연주하면 ${s.beats*8}박, ${num1(480*s.beats/s.speed)}초예요.`,capture)
  ],s=>[[["신호",s.voice+"배"],["샘플",s.points+"개"],["소리 데이터",bytes(dataSize(s))],["입력",s.input+"%"],["거리",s.distance+"cm"],["형식",["WAV","FLAC","MP3"][s.format]],["한 마디",num1(60*s.beats/s.speed)+"초"]][s.step].concat(1)],finishScore);
  record.steps[5].legend=EX;
  return [meter,form,arrange,mix,record];
})();
