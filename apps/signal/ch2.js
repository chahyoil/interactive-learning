"use strict";

// 측정기 앞면에 두 파형이나 시간별 주파수 띠를 그려요.
SIZE.signal2Scope=[350,32,180];
ART.signal2Scope=(w,d,h,o)=>{
  const W=w-32,H=h-38;
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(10,20,w-20,h-30,d,"#102139");
  for(let i=0;i<3;i++) s+=onF(16+i*17,7,11,6,d,["#54e5cb","#ffd272","#93a3b6"][i]);
  if(o.grid){
    const dx=W/o.grid.length,dz=H/o.grid[0].length;
    o.grid.forEach((col,i)=>col.forEach((v,j)=>{
      s+=onF(16+i*dx,25+j*dz,dx*.96,dz*.92,d,v>.68?"#ffe693":v>.32?"#56dfc9":v>.08?"#4385ad":"#213952");
    }));
    if(o.mark!=null) s+=onF(16+o.mark*dx,20,dx,4,d,"#ff876f");
  }else{
    for(let j=0;j<=4;j++) s+=onF(16,25+j*H/4,W,1,d,j===2?"#617b94":"#263e56");
    for(let i=1;i<12;i++) s+=onF(16+W*i/12,25,1,H,d,"#263e56");
    o.traces.forEach((a,j)=>{ s+=line(a.map((v,i)=>[16+W*i/(a.length-1),d,25+H*(.5+.47*v/o.limit)]),j?"#54e5cb":"#ffd272",j?3:2); });
  }
  return s;
};

const [FILTER,SPECTRO,ECHO,FASTFT]=(()=>{
  const tau=2*Math.PI, sine=(k,i,n)=>Math.sin(tau*k*i/n);
  const sum=a=>a.reduce((v,x)=>v+x,0);
  const mix=(amps,ks,n=64)=>seq(n,i=>sum(amps.map((a,j)=>a*sine(ks[j],i,n))));
  const rms=a=>Math.sqrt(mean(a.map(x=>x*x)));
  const error=(a,b)=>rms(a.map((v,i)=>v-b[i])).toFixed(2);
  const scope=(a,b,limit,extra=[],label="노랑 원본 · 민트 결과")=>{
    const screen=part("signal2Scope","scope",0,-110,{traces:[a,b],limit});
    return {B:[screen,...extra],L:[above(screen,label,{dy:-80})]};
  };
  // 각 보기의 풀이, 수치, 장면이 같은 계산 결과를 써요.
  function step(n,h,b,key,label,opts,calc,r){
    const read=memo(calc);
    return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",legend:SIM,r,
      c:S=>ctl(picks(label,key,opts,S[key]))+"<p>"+read(S[key]).answer+"</p>",
      hud:S=>read(S[key]).hud,scene:S=>read(S[key]).scene};
  }
  const result=(answer,hud,scene)=>({answer,hud,scene});
  function lesson(id,title,sub,key,init,steps){
    return {id,title,sub,key,legend:SIM,real:"실제로는",init:()=>({step:0,...init}),
      goals:steps.map((s,i)=>[s.n,i]),hud:S=>steps[S.step].hud(S),steps};
  }
  const amps=[.6,.3,.1], ks=[2,5,11], original=mix(amps,ks);
  const compare=a=>{
    const b=mix(a,ks);
    const B=a.map((v,i)=>({id:"w"+i,x:-205+150*i,y:40,z:0,w:62,d:40,h:3+130*v,tone:v?"acc":"ghost"}));
    return result("원본과의 차이를 제곱해 평균을 내고 뿌리를 씌우면 <b>"+error(original,b)+"</b>예요.",
      [["남긴 성분",a.filter(Boolean).length+"개",1],["오차",error(original,b),0]],
      scope(original,b,1,B));
  };
  more(KEEP["fourier"],{init:{muteBand:0,retain:1},goals:[["한 성분씩 빼 보기",0],["오차에 맞춰 고르기",1]],steps:[
    step("하나씩 끄기","잔물결은 어디서 왔을까요?","처음 섞은 사인파 셋을 다시 꺼냈어요. 느린 것부터 크기가 0.6, 0.3, 0.1이에요. 하나씩 끄고 두 선을 견줘 보세요.","muteBand","뺄 성분",["없음","느린 파","중간 파","빠른 파"],i=>compare(amps.map((v,j)=>i===j+1?0:v))),
    step("오차 맞추기","두 선이 얼마나 닮아야 할까요?","여행 가방에 꼭 필요한 짐만 담듯 큰 성분부터 담아요. <b>오차 0.10 이하</b>를 만족하는 가장 적은 개수를 찾아보세요.","retain","남길 개수",["1개","2개","3개"],i=>{
      const v=compare(amps.map((x,j)=>j<=i?x:0));
      v.answer=["잔물결을 너무 많이 잃었어요.","두 개면 충분해요. 빠른 파 하나를 뺐어요.","원본과 같아요. 하나 더 빼 볼까요?"][i];return v;
    })
  ]});

  const freq=[100,400,1000], tones=[.65,.55,.45], bins=[1,4,10], raw=mix(tones,bins);
  function filtered(gain,answer,output=mix(tones.map((v,i)=>v*gain[i]),bins)){
    const bars=chart(gain,{sp:150,y:70,min:.5,unit:100,tone:i=>gain[i]>.5?"acc":"steel"});
    const scene=scope(raw,output,1.7,bars);
    scene.L.push(...bars.map((b,i)=>under(b,freq[i]+" Hz")));
    return result(answer,gain.map((v,i)=>[freq[i]+" Hz",pct(v),v>.5?1:0]),scene);
  }
  const cuts=[200,600,1200], choices=cuts.map(x=>x+" Hz");
  const filter=lesson("filter","거르개","원하는 소리를 남기고 잡음을 줄여요.","필터 저역 고역 대역 통과 차단 주파수 이동 평균",
    {low:1,high:0,band:1,rc:1,slope:0,avg:1,notch:0},[
    step("낮은 쪽","큰 물결만 남겨 봐요","체로 알갱이를 가르듯 <b>거르개</b>로 주파수를 골라요. 여기서는 경계보다 낮은 성분만 남기는 <b>저역 통과</b> 방식이에요. 막대는 각 파동의 크기가 남은 비율이에요.","low","경계",choices,i=>{
      const g=freq.map(f=>+(f<cuts[i]));
      return filtered(g,"낮은 쪽부터 "+sum(g)+"개가 남아요. "+(i===2?"두 선이 포개져요.":"빠른 출렁임이 줄어요."));
    }),
    step("높은 쪽","낮은 웅웅 소리를 빼요","이번에는 반대로 경계보다 <b>높은 주파수</b>만 남기는 고역 통과 방식이에요. 100 Hz만 빼려면 경계를 어디에 놓아야 할까요?","high","경계",choices,i=>filtered(freq.map(f=>+(f>cuts[i])),["400 Hz와 1,000 Hz는 그대로예요.","가장 빠른 파동만 남아요.","세 파동을 다 막아 선이 평평해요."][i])),
    step("띠 고르기","두 경계 사이만 열어요","창문을 조금만 열듯 <b>대역 통과</b> 거르개로 한 구간만 열어요. 느린 떨림과 날카로운 소리를 함께 빼 보세요.","band","통과 범위 (Hz)",["50~250","250~550","850~1150"],i=>filtered(freq.map(f=>+(Math.abs(f-[150,400,1000][i])<=[100,150,150][i])),freq[i]+" Hz 하나가 남아요. 0.01초 동안 "+bins[i]+"번 떨려요.")),
    step("차단 주파수","경계에서도 조금은 지나가요","실제 거르개는 서서히 줄여요. 이 회로에서는 파동의 크기가 약 71%가 되는 <b>차단 주파수</b>를 1 ÷ (2π × 시간 상수)로 구해요.","rc","회로의 시간 상수",["0.1 ms","0.4 ms","1 ms"],i=>{
      const fc=1000/(tau*[.1,.4,1][i]);
      return filtered(freq.map(f=>1/Math.hypot(1,f/fc)),"차단 주파수는 약 <b>"+num(fc)+" Hz</b>예요. 그보다 높으면 크기가 더 줄어요.");
    },"저항과 축전기를 하나씩 쓴 저역 통과 회로예요. 여기서는 성분의 크기 변화만 그려요."),
    step("경사","경계 밖을 더 가파르게 줄여요","경계를 400 Hz에 고정해요. 거르개의 <b>차수</b>를 높이면 경계에서 먼 높은 소리가 더 많이 줄어요.","slope","차수",["1차","2차","4차"],i=>{
      const g=freq.map(f=>1/Math.sqrt(1+(f/400)**(2*2**i)));
      return filtered(g,"400 Hz는 약 71%로 같지만 1,000 Hz는 약 "+pct(g[2])+" 남아요.");
    },"버터워스 거르개의 크기 응답을 썼어요. 파동이 옆으로 밀리는 효과는 생략했어요."),
    step("이동 평균","이웃끼리 평균을 내요","울퉁불퉁한 길을 다듬듯 이웃한 표본의 평균으로 가운데 값을 바꿔요. 한 칸씩 옮겨 가서 <b>이동 평균</b>이라고 해요.","avg","한 번에 묶을 표본",["1개","3개","5개"],i=>{
      const n=2*i+1, smooth=a=>a.map((_,j)=>mean(seq(n,k=>a[(j+k-i+64)%64])));
      return filtered(bins.map(k=>{const a=mix([1],[k]);return rms(smooth(a))/rms(a);}),i?"빠른 파동은 이웃끼리 더 많이 지워져요.":"하나만 쓰면 원래 값 그대로예요.",smooth(raw));
    },"같은 구간이 반복된다고 보고 양 끝을 이어서 평균을 냈어요."),
    step("잡음 빼기","삐 소리 한 줄만 지워요","녹음에 1,000 Hz 잡음이 끼었어요. 좁은 띠만 막는 <b>노치 필터</b>로 나머지 두 성분을 살려 보세요.","notch","막을 주파수",freq.map(f=>f+" Hz"),i=>filtered(freq.map((_,j)=>+(i!==j)),i===2?"성공했어요. 낮은 두 파동이 남았어요.":"삐 소리가 남고 필요한 소리가 하나 빠졌어요."))
  ]);

  // 3,200 Hz로 잰 160 ms. 각 열은 겹치지 않는 한 토막의 변환이에요.
  const record=fn=>seq(512,i=>fn(Math.floor(i/32),i%32));
  const sweep=dir=>record((t,i)=>sine(dir===0?2+Math.floor(t/2):dir===1?9-Math.floor(t/2):5,i,32));
  function gram(a,n,answer,mark,device="phone"){
    const grid=seq(a.length/n,t=>{
      const block=a.slice(t*n,t*n+n);
      return seq(n/2-1,j=>{
        const angle=i=>tau*(j+1)*i/n;
        return 2*Math.hypot(...[Math.cos,Math.sin].map(f=>sum(block.map((v,i)=>v*f(angle(i))))))/n;
      });
    });
    const panel=part("signal2Scope","scope",80,0,{w:390,h:220,grid,mark});
    const src=part(device,"src",-230,0);
    return result(answer,[["토막",grid.length+"개",0],["한 칸",n/3.2+" ms",1],["줄 간격",3200/n+" Hz",1]],
      {B:[src,panel],L:[above(panel,"위로 갈수록 높은 소리",{dy:-91}),under(panel,"시간 →")],W:[link(src,panel,{flow:go2()})]});
  }
  const win=["10 ms","20 ms","40 ms"];
  const hit=record((t,i)=>t===7&&i===15?1:0);
  const whistle=record((t,i)=>t>=4&&t<12?sine(9,i,32):0);
  const spectro=lesson("spectro","소리의 그림","빛나는 줄을 따라 소리가 바뀐 때를 찾아요.","스펙트로그램 시간 주파수 해상도 배음",
    {dir:0,pos:1,span:0,vowel:0,inst:0,guess:0,soundPick:-1,bird:1},[
    step("소리의 길","높낮이를 선으로 읽어요","악보처럼 옆으로 시간을, 위로 주파수를 읽어요. 성분이 클수록 밝게 칠한 그림이 <b>스펙트로그램</b>이에요.","dir","소리의 움직임",["올라가요","내려가요","그대로"],i=>gram(sweep(i),32,["200 Hz에서 900 Hz까지 계단처럼 올라가요.","900 Hz에서 200 Hz까지 내려와요.","500 Hz가 이어져 한 줄이 돼요."][i])),
    step("한 칸 읽기","소리를 얇게 썰어 봐요","필름 한 장을 고르듯 빨간 표시 위의 한 칸을 읽어요. 1초에 3,200번 쟀으니 10 ms에 표본 32개가 들어요.","pos","시작 시각",["0 ms","60 ms","140 ms"],i=>{
      const t=[0,6,14][i];return gram(sweep(0),32,"이 토막에는 "+(2+t/2)+"번 떨리는 파동이 있어요. 주파수는 "+(200+50*t)+" Hz예요.",t);
    }),
    step("토막 길이","시간과 높낮이 중 뭘 볼까요?","돋보기를 돌리듯 토막 길이를 바꿔요. 400 Hz와 450 Hz를 함께 내다가 80 ms에 멈췄어요. 두 줄이 갈라지는지 보세요.","span","토막 길이",win,i=>gram(seq(512,j=>j<256 ? .8*(sine(8,j,64)+sine(9,j,64)):0),32<<i,["100 Hz 간격이라 450 Hz가 눈금 사이에 걸려요.","50 Hz 간격이라 두 소리가 이웃한 줄에 놓여요.","25 Hz 간격이라 두 줄 사이가 벌어져요. 대신 시간 칸은 넓어요."][i])),
    step("말소리","입 모양이 바뀌면 줄도 달라요","목소리의 밑음은 그대로 두고 입 모양을 바꿔요. 입안에서 잘 울리는 주파수 근처의 줄이 밝아져요.","vowel","강하게 울릴 곳",["낮은 쪽","높은 쪽","중간에 변경"],i=>gram(record((t,j)=>sum(seq(7,k=>(k===((i===1||i===2&&t>=8)?4:1) ? .95:.25)*sine(2*k+2,j,32)))),32,"줄 간격은 200 Hz예요. "+["400 Hz가 밝아요.","1,000 Hz가 밝아요.","밝은 줄이 400 Hz에서 1,000 Hz로 옮겨 가요."][i],undefined,"person"),"실제 모음에는 잘 울리는 주파수 띠가 여러 개 있어요. 여기서는 하나만 강조했어요."),
    step("악기 무늬","같은 음도 다르게 보여요","같은 색 물감도 섞는 양에 따라 달라져요. 300 Hz 위에 그 정수 배인 <b>배음</b>을 다르게 섞어 두 악기를 흉내 내요.","inst","악기 모형",["피리","뜯은 줄"],i=>gram(record((t,j)=>i?Math.exp(-t/8)*sum([1,.8,.6,.5].map((v,k)=>v*sine(3*k+3,j,32))):sine(3,j,32)+.2*sine(6,j,32)),32,i?"여러 줄이 함께 시작해 점점 어두워져요.":"밑음이 밝게 이어지고 그 위에 약한 줄이 보여요.",undefined,"laptop")),
    {n:"소리 맞히기",h:"박수와 휘파람을 구별해요",k:"직접 해보기",
      b:"<p>박수는 짧은 순간에 여러 높이가 번쩍이고 휘파람은 한 높이가 길게 이어져요. 그림을 바꿔 가며 맞혀 보세요.</p>",
      c:S=>ctl(picks("그림","guess",["가","나"],S.guess)+GAP+picks("어떤 소리일까요?","soundPick",["박수","휘파람"],S.soundPick))+
        "<p>"+(S.soundPick<0?"밝은 줄의 방향을 살펴보세요.":S.soundPick!==S.guess?"다시 살펴보세요. 한순간에 여러 높이가 보이나요?":S.guess?"맞아요. 900 Hz 줄이 길게 이어져요.":"맞아요. 짧은 박수를 한 점으로 나타내니 세로줄이 생겨요.")+"</p>",
      hud:S=>[["그림",S.guess?"나":"가",1],["한 칸","10 ms",0]],
      scene:S=>gram(S.guess?whistle:hit.map(x=>16*x),32,"").scene},
    step("새 소리","배경에 없던 줄을 찾아요","300 Hz 소리가 이어지는 동안 새가 1,200 Hz로 짧게 울었어요. 표시를 옮겨 새소리가 시작된 칸을 찾아보세요.","bird","시작 시각 추측",["40 ms","80 ms","100 ms"],i=>gram(record((t,j)=>.5*sine(3,j,32)+(t>=10&&t<13?sine(12,j,32):0)),32,i===2?"맞아요. 열한 번째 칸에서 높은 줄이 시작해요.":"이때는 낮은 줄뿐이에요. 더 뒤를 살펴보세요.",[4,8,10][i]))
  ]);

  // 짧은 신호와 방의 응답을 겹쳐 더해요. 한 칸은 1 ms예요.
  const convolve=(a,b)=>seq(a.length+b.length-1,i=>sum(b.map((v,j)=>v*(a[i-j]??0))));
  const pulse=seq(12,i=>sine(2,i,12)*Math.sin(Math.PI*i/12));
  const taps=(d,n,g)=>seq(d*n+1,i=>i%d?0:g**(i/d));
  const pad=(a,n)=>seq(n,i=>a[i]??0);
  function room(a,b,answer,hud,extras=[],limit=2){
    const out=convolve(a,b),n=Math.max(64,out.length);
    return result(answer,hud,scope(pad(a,n),pad(out,n),limit,extras,"노랑 입력 · 민트 합친 소리"));
  }
  const wall=d=>[part("person","listener",-155,70,{h:84}),part("bar","wall",55+d*3,70,{w:16,d:112,h:105,m:"steel"})];
  const echo=lesson("echo","메아리와 겹침","늦게 도착한 소리를 더해 방의 울림을 만들어요.","지연 반사 잔향 임펄스 응답 합성곱 하울링 되먹임",
    {lag:1,reps:1,hall:0,claps:0,loop:1,pair:0,delay:1},[
    step("늦게 더하기","복사한 소리를 뒤로 밀어요","벽을 맞고 온 공처럼 소리도 늦게 돌아와요. 원래 값에 조금 전 값의 절반을 더해 <b>메아리</b>를 만들어요.","lag","늦출 시간",["3 ms","6 ms","24 ms"],i=>{
      const d=[3,6,24][i];return room(pulse,taps(d,1,.5),["반대 방향으로 흔들려 일부가 지워져요.","같은 방향으로 흔들려 겹친 곳이 커져요.","두 파형 사이에 빈틈이 보여요."][i],[["더 간 길",num1(.343*d)+" m",1]],wall(d));
    }),
    step("여러 번","돌아올 때마다 작아져요","두 벽 사이에서 소리가 오가요. 12 ms마다 파동의 크기가 직전의 절반이 된다고 해 볼게요.","reps","돌아오는 횟수",["1번","2번","4번"],i=>{
      const n=2**i;return room(pulse,taps(12,n,.5),"마지막 메아리는 처음 크기의 1/"+2**n+"이에요.",[["마지막 지연",12*n+" ms",1]],chart(seq(n+1,j=>.5**j),{y:75,unit:85}));
    }),
    step("방의 기록","딱 한 번 튕겨 방을 재요","아주 짧은 소리를 내고 돌아온 시각과 크기를 적어요. 방의 지문 같은 이 기록을 <b>임펄스 응답</b>이라고 해요.","hall","벽까지 거리",["1.715 m","3.43 m","6.86 m"],i=>{
      const d=10*2**i;return room([1],taps(d,2,.6),"소리가 초당 약 343 m를 가요. 첫 반사는 왕복 "+(.343*d).toFixed(2)+" m를 지나와요.",[["첫 반사",d+" ms",1]],wall(d));
    }),
    step("울림 입히기","방의 기록을 다른 소리에 써요","도장을 여러 번 찍듯 입력의 각 표본 자리에 방의 기록을 놓아요. 표본 값만큼 곱하고 겹쳐 더하는 계산이 <b>합성곱</b>이에요.","claps","입력",["한 번","두 번","세 번"],i=>room(convolve(pulse,taps(16,i,1)),taps(10,3,.6),"한 번 낼 때마다 10 ms 간격으로 작은 복사본이 세 번 더 붙어요.",[["원음",i+1+"번",0],["반사음",3*(i+1)+"번",1]],[part("laptop","mix",-80,80),part("chip","chip",105,80,{text:"×+"})])),
    step("되먹임","마이크로 소리가 돌아와요","스피커 소리가 마이크로 다시 들어가요. 박자가 맞고 한 바퀴마다 커지면 삐 소리인 <b>하울링</b>이 날 수 있어요.","loop","한 바퀴 뒤 크기",["0.7배","1배","1.2배"],i=>{
      const g=[.7,1,1.2][i],d=3.43/343;
      return room(seq(10,j=>sine(1,j,10)),taps(Math.round(d*1000),5,g),"3.43 m를 가는 데 10 ms가 걸려요. 한 주기가 딱 맞는 100 Hz 파동이 "+["잦아들어요.","그대로 이어져요.","점점 커져요."][i],[["주파수",num(1/d)+" Hz",1],["5바퀴 뒤",num1(g**5)+"배",1]],chart(seq(6,j=>g**j),{unit:40,y:70}),2.6);
    },"기기의 지연은 뺐어요. 실제로는 다른 주파수도 박자가 맞을 수 있고 기기가 낼 수 있는 크기에는 한계가 있어요."),
    step("평균의 비밀","한 칸 늦춰 반씩 섞어요","현재 값과 한 칸 전 값에 각각 0.5를 곱해 더해요. 두 값의 <b>이동 평균</b>도 짧은 울림을 입히는 셈이에요.","pair","표본 모양",["천천히","번갈아 ±1"],i=>room(seq(64,j=>i?(-1)**j:sine(4,j,64)),[.5,.5],i?"양 끝을 빼고는 +1과 −1이 만나 0이 돼요.":"이웃끼리 값이 비슷해서 물결이 조금만 줄어요.",[["복사본 지연","1 ms",1]],chart([.5,.5],{sp:125,unit:120,y:60}),1.2)),
    step("벽까지 거리","왕복 시간을 반으로 나눠요","소리를 낸 자리에서 첫 메아리를 받았어요. 맞은편 벽까지 거리는 <b>소리 속도 × 시간 ÷ 2</b>예요.","delay","왕복 시간",["10 ms","20 ms","30 ms"],i=>{
      const d=10*(i+1),m=343*d/2000;
      return room([1],taps(d,1,.7),"343 × "+(d/1000).toFixed(2)+" ÷ 2로 계산하면 "+num1(m)+" m예요.",[["벽까지",num1(m)+" m",1]],wall(d));
    },"한쪽 벽 바로 앞에서 반대편 벽의 반사를 재면 방의 폭을 어림할 수 있어요. 기온에 따라 소리 속도가 달라져요.")
  ]);

  const cost=n=>n*Math.log2(n);
  function bench(n,answer,hud){
    const chip=part("chip","chip",-205,0,{text:"N",m:"steel"});
    const bars=chart([1,cost(n)/(n*n)],{x:0,sp:180,min:.5,unit:185,tone:i=>i?"acc":"sun"});
    return result(answer,hud,{B:[chip,...bars],L:[under(chip,num(n)+"개"),under(bars[0],"직접 계산"),under(bars[1],"FFT"),above(bars[0],num(n*n)),above(bars[1],num(cost(n)))]});
  }
  const lengths=["8","32","128"];
  const fft=lesson("fastft","빨리 계산하기","같은 계산을 나눠 쓰고 주파수 눈금을 정해요.","고속 푸리에 변환 FFT DFT 주파수 간격",
    {direct:0,split:1,parity:0,power:1,use:0,rate:0,size:1},[
    step("직접 세기","표본마다 눈금을 훑어요","가로세로가 N칸인 바둑판을 떠올려요. 주파수 N곳마다 표본 N개를 곱해 더하면 <b>N × N</b>개 항을 살펴봐요.","direct","표본 수 N",lengths,i=>{
      const n=8*4**i;
      const a=part("drawers","matrix",0,0,{r:[2,4,8][i],c:[2,4,8][i],w:220,h:180,m:"acc"});
      return result(n+" × "+n+" = <b>"+num(n*n)+"</b>개예요. 한 변이 두 배면 칸 수는 네 배예요.",[["계산 항",num(n*n)+"개",1]],{B:[a],L:[under(a,"한 칸에 "+num((n/([2,4,8][i]))**2)+"개씩")]});
    }),
    step("나눠 쓰기","같은 부분은 한 번만 계산해요","<b>고속 푸리에 변환(FFT)</b>은 작은 계산을 여러 곳에 써요. 반씩 나누는 횟수를 log₂ N이라 써요. 일의 양을 N × log₂ N으로 견줘요.","split","표본 수 N",lengths,i=>{
      const n=8*4**i;return bench(n,n+" × "+Math.log2(n)+" = "+num(cost(n))+"이에요. 직접 계산량이 "+num1(n*n/cost(n))+"배예요.",[["직접",num(n*n),0],["FFT",num(cost(n)),1]]);
    },"계산량이 늘어나는 정도를 보는 식이에요. 실제 곱셈 횟수나 걸리는 시간과는 달라요."),
    step("짝수와 홀수","한 칸씩 건너뛰어 나눠요","표본 번호를 0부터 붙여요. 짝수 번째와 홀수 번째를 따로 계산한 뒤 두 결과를 섞어 원래 길이의 답을 얻어요.","parity","강조할 번호",["짝수","홀수"],i=>{
      const B=seq(8,j=>part("pack","p"+j,(j>>1)*100-150,j%2?85:-85,{m:j%2===i?"sun":"steel",w:60,h:42,text:String(j)}));
      return result("고른 묶음은 "+seq(4,j=>2*j+i).join(", ")+"번이에요. 두 묶음에 빠진 번호가 없어요.",[["한 묶음","4개",1]],{B,L:[above(B[0],"짝수"),under(B[7],"홀수")]});
    }),
    step("반씩 나누기","몇 번 만에 하나가 될까요?","종이를 반으로 접듯 길이를 반씩 줄여요. <b>2의 거듭제곱</b>이면 나머지 없이 하나까지 갈 수 있어요.","power","시작 길이",["8","16","32"],i=>{
      const v=seq(4+i,j=>2**(3+i-j)),B=chart(v,{unit:155/v[0],sp:98,w:56});
      return result(v.join(" → ")+" 순서로 "+(3+i)+"번 나눠요.",[["나눈 횟수",3+i+"번",1]],{B,L:B.map((b,j)=>under(b,String(v[j])))});
    },"다른 길이도 처리하는 FFT가 있어요. 여기서는 반씩 나누는 방법만 봐요."),
    step("쓰이는 곳","그림 한 장에도 줄이 많아요","녹음기와 진동계는 시간에 따라 잰 값을, 사진 편집기는 화소 줄을 주파수로 바꿀 수 있어요. 같은 길이의 줄을 여러 번 계산해 봐요.","use","자료 예시",["녹음 1토막","진동 3축","사진 64줄"],i=>{
      const n=[1,3,64][i],a=part(["phone","chip","laptop"][i],"source"+i,-185,0),b=part("chip","chip",0,0,{text:"FFT"}),c=part("monitor","display",185,0,{data:seq(8,j=>(j+i)%4/4)});
      return result("한 줄은 표본 64개예요. FFT 계산량은 64 × 6 × "+n+" = "+num(cost(64)*n)+"이에요.",[["줄 수",n+"개",0],["계산량",num(cost(64)*n),1]],{B:[a,b,c],L:[under(a,n+"줄"),above(c,"주파수 그림")],W:[link(a,b,{flow:go2()}),link(b,c,{flow:go2()})]});
    },"사진 전체를 두 방향으로 변환하려면 세로줄도 계산해요. 여기서는 가로줄만 셌어요."),
    step("눈금 간격","한 칸은 몇 Hz일까요?","같은 수의 표본을 더 빨리 모으면 기록이 짧아져요. 주파수의 <b>눈금 간격</b>은 초당 표본 수를 표본 개수로 나눈 값이에요.","rate","초당 표본 수",["8,000","16,000","32,000"],i=>{
      const fs=8000*2**i,g=fs/1024,B=chart(seq(1+16/2**i,j=>j%4?25:75),{sp:25*2**i,w:12,d:32});
      return result(num(fs)+" ÷ 1,024 = "+g+" Hz예요. 125 Hz 안에 "+(125/g)+"칸이 들어가요.",[["기록",1024000/fs+" ms",0],["간격",g+" Hz",1]],{B,L:[under(B[0],"0 Hz"),under(B.at(-1),"125 Hz")]});
    }),
    step("길이 고르기","촘촘한 눈금에는 값이 들어요","초당 8,192개씩 재요. 눈금 간격이 <b>10 Hz 이하</b>가 되는 가장 짧은 기록을 골라 보세요. 두 막대의 계산량도 비교해요.","size","표본 수",["256","512","1024","2048"],i=>{
      const n=256*2**i;
      return bench(n,"간격은 "+8192/n+" Hz예요. "+(i<2?"더 길게 재 보세요.":i===2?"조건을 만족하는 가장 짧은 보기예요.":"조건에 맞지만 시간이 더 들어요."),[["기록",1000*n/8192+" ms",0],["간격",8192/n+" Hz",1]]);
    },"실제로 가까운 두 소리를 구별하려면 눈금 간격 외에 두 소리의 크기와 토막 양 끝을 다루는 방법도 중요해요.")
  ]);
  spectro.changed=(S,key)=>{ if(key==="guess") S.soundPick=-1; };
  return [filter,spectro,echo,fft];
})();
