"use strict";

// 정면에서 읽는 파형 계측기. 화면 중심이 (0, 0), 위쪽이 양수예요.
SIZE.complex3Scope=[300,80,310];
ART.complex3Scope=(w,d,h,o)=>{
  const [u,v]=P(w/2,d/2,h/2+13), gold="#ffd268", mint="#66f3db", pale="#b4c9e9";
  const path=(q,c,width=2,dash="")=>`<polyline points="${pts(q.map(([a,b])=>[a,-b]))}" style="fill:none;stroke:${c};stroke-width:${width};stroke-linejoin:round;stroke-dasharray:${dash||"none"}"/>`;
  const dot=(a,b,r,c)=>`<circle cx="${a}" cy="${-b}" r="${r}" style="fill:${c};stroke:none"/>`;
  const label=(a,b,t,c)=>`<text x="${a}" y="${-b}" text-anchor="middle" style="fill:${c};stroke:none;font:bold 15px sans-serif">${esc(t)}</text>`;
  let g=cube(w/2-70,d/2-42,0,140,84,13,MAT.navy)+cube(w/2-19,d/2-14,13,38,28,84,MAT.steel);
  g+=`<g transform="translate(${u} ${v})"><rect x="-228" y="-134" width="462" height="276" rx="20" style="fill:#435574;stroke:#253651;stroke-width:3"/><rect x="-228" y="-134" width="456" height="268" rx="18" style="fill:#152946;stroke:#829ab8;stroke-width:4"/>`;
  for(let a=-200;a<=200;a+=25) g+=path([[a,-100],[a,100]],a?"#294260":"#587398",1);
  for(let b=-100;b<=100;b+=25) g+=path([[-200,b],[200,b]],b?"#294260":"#7894b9",1);
  g+=label(-103,110,o.left,mint)+label(103,110,o.right,gold);
  if(o.ref) g+=path(o.ref,gold,5,"6 4");
  if(o.trace) g+=path(o.trace,mint,3);
  (o.bars||[]).forEach(([name,value,lit],i)=>{
    const a=(i-(o.bars.length-1)/2)*390/o.bars.length,c=lit?gold:mint;
    g+=path([[a,0],[a,value]],c,22)+dot(a,value,3,c)+label(a,-121,name,c);
  });
  for(const [a,b,r] of o.rings||[]) g+=path(seq(81,j=>[a+r*Math.cos(j*Math.PI/40),b+r*Math.sin(j*Math.PI/40)]),"#809bc1",1.3);
  if(o.arms) g+=path(o.arms,gold,3)+o.arms.map(([a,b])=>dot(a,b,3,gold)).join("");
  for(const [a,b] of o.marks||[]) g+=path([[a,0],[a,b]],gold,1.6)+dot(a,b,4,gold);
  if(!o.bars) g+=label(0,-121,o.caption||"0                      반 바퀴                      한 바퀴",pale);
  return g+"</g>";
};

const [FOURCOEF,FSYNTH,GIBBS,COMPFS,EPICYCLE,DFTHAND]=(()=>{
  const {PI:pi,sin,cos,abs,hypot}=Math, tau=2*pi;
  const fmt=(x,n=3)=>String(+x.toFixed(n)).replace("-","−");
  const pair=([a,b])=>fmt(a)+(b<-.0005?" − ":" + ")+fmt(abs(b))+"i";
  const polar=(r,t)=>[r*cos(t),r*sin(t)], add=([a,b],[c,d])=>[a+c,b+d];
  const sum=v=>v.reduce(add,[0,0]);
  const scope=(left,right,data)=>({B:[part("complex3Scope","scope",0,0,{left,right,...data})],V:[[-275,0,168],[275,0,168]]});
  const plot=(f,k=70,N=480)=>seq(N+1,j=>[400*j/N-200,k*f(tau*j/N)]);
  const wave=(l,f,r="",g,k=70,marks=[],caption)=>scope(l,r,{trace:plot(f,k),ref:g&&plot(g,k),marks,caption});
  const spectrum=(names,values,index,unit,l,r)=>scope(l,r,{bars:values.map((v,i)=>[names[i],unit*v,i===index])});
  const slide=(S,key,label,min,max,step=1,out=S[key])=>range(label,key,S[key],min,max,step,out,min,max);
  const choose=(S,key,label,list)=>picks(label,key,list,S[key]);
  const panel=(controls,answer)=>ctl(controls)+"<p>"+answer+"</p>";
  const lesson=(id,title,sub,key,defaults,steps,acts={},enter=()=>{})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts,enter,steps,
    goals:steps.flatMap(({n},i)=>i%2?[]:[[n,i]]),hud:S=>steps[S.step].hud(S)
  });
  const step=(n,h,b,c,scene,hud,r)=>({n,h,k:c?"직접 해보기":"개념",b:"<p>"+b+"</p>",c,scene,hud,r});
  const names=["사각 파","톱니 파","삼각 파"];
  const target=(m,t)=>m===0?(t<pi?1:-1):m===1?1-t/pi:2*Math.asin(sin(t))/pi;
  const freq=(m,j)=>m===1?j+1:2*j+1;
  function coef(m,n){
    if(m===1) return 2/(pi*n);
    if(n%2===0) return 0;
    return m===0?4/(pi*n):8*(-1)**((n-1)/2)/(pi*n)**2;
  }
  function synthesis(m,count,smooth=false){
    const terms=seq(count,j=>{
      const n=freq(m,j);
      return [n,coef(m,n)*(smooth?1-n/(2*count):1)];
    });
    return t=>terms.reduce((v,[n,b])=>v+b*sin(n*t),0);
  }
  const compare=(m,count)=>wave("합친 파",synthesis(m,count),names[m],t=>target(m,t));
  const error=(m,count)=>{
    const f=synthesis(m,count);
    return mean(seq(512,j=>{const t=tau*(j+.5)/512;return abs(f(t)-target(m,t));}));
  };
  const terms=(S,max=24)=>slide(S,"count","더할 항 수",1,max);
  const kind=S=>choose(S,"mode","파형",names);
  const mix=t=>2*sin(t)-sin(3*t), average=f=>mean(seq(64,j=>f(tau*j/64)));
  const product=S=>t=>mix(t)*sin(S.n*t);
  const probe=S=>slide(S,"n","찾을 사인 번호 n",1,5);
  const measure=S=>[["번호",S.n],["곱의 평균",fmt(average(product(S))),1]];
  const four=lesson("fourier-coef","섞인 파에서 성분 찾기","파도에 사인을 곱해 숨은 몫을 찾아요.","직교 평균 푸리에 계수",{n:1,count:3,j:1},[
    step("네모난 소리","둥근 파로 각을 만들어요","여러 색 실을 엮듯 사인 파를 포개 보세요. geom 앱의 사각 파도 이렇게 만들 수 있어요. 주기마다 되풀이되는 파를 사인과 코사인의 합으로 쓰는 게 <b>푸리에 급수</b>예요.",
      null,S=>compare(0,S.count),S=>[["사인 파",S.count+"개"]],"높이가 갑자기 바뀌는 지점에서는 급수가 양쪽 높이의 가운데로 가요."),
    step("다른 박자","곱의 위아래가 맞먹을까요?","sin θ와 sin(nθ)를 곱해요. 한 바퀴에서 곱의 평균이 0이면 두 파가 <b>직교</b>한다고 해요. n을 2부터 바꿔 보세요.",
      S=>panel(probe(S),S.n===1?"같은 파를 제곱해 음수가 없어요. 평균은 ½이에요.":"양수와 음수가 서로 지워져 평균이 0이에요."),
      S=>wave("두 사인의 곱",t=>sin(t)*sin(S.n*t),"sin θ",sin),
      S=>[["곱의 평균",fmt(average(t=>sin(t)*sin(S.n*t))),1]]),
    step("두 배 하기","섞인 파에서 한 몫만 꺼내요","f = 2sin θ − sin(3θ)에 찾을 사인을 곱해요. 같은 번호만 평균에 절반 남으니 2를 곱하면 앞에 붙은 수인 <b>계수</b>가 나와요.",
      S=>panel(probe(S),`2 × (${fmt(average(product(S)))}) = <b>${fmt(2*average(product(S)))}</b>. 음수면 사인을 뒤집어 더해요.`),
      S=>wave("곱",product(S),"섞인 파",mix,30),measure),
    step("한 칸씩 곱하기","네 점으로 계산해 봐요","이번엔 f = 2sin θ예요. 90°씩 옮겨 가며 f와 sin θ를 곱하세요. 네 칸을 채운 뒤 합을 4로 나눠요.",
      S=>{const a=seq(S.j,i=>sin(i*pi/2));return panel(slide(S,"j","채운 칸",1,4),
        table(["각도",...a.map((_,i)=>90*i+"°")],[["f",...a.map(v=>fmt(2*v))],["곱",...a.map(v=>fmt(2*v*v))]])+(S.j===4?"평균은 4 ÷ 4 = 1, 계수는 2예요.":"다음 칸의 곱을 예상해 보세요."));},
      S=>wave("2sin θ",t=>2*sin(t),"곱",null,42,seq(S.j,i=>[100*i-200,84*sin(i*pi/2)**2])),
      S=>[["곱의 합",fmt(seq(S.j,i=>2*sin(i*pi/2)**2).reduce((a,b)=>a+b,0)),1]]),
    step("사각 파 넓이","뒤쪽 반 바퀴를 뒤집어요","앞은 +1, 뒤는 −1인 사각 파를 곱해요. 앞쪽 사인의 넓이는 부호까지 세면 (1 − cos nπ)/n이에요. 홀수라면 뒤쪽도 같은 넓이가 돼요.",
      S=>panel(probe(S),S.n%2?`양쪽을 합치면 4/${S.n}이에요. 평균은 이 값을 2π로 나눠요.`:"짝수라서 반 바퀴 안에서도 넓이의 합이 0이에요."),
      S=>wave("곱",t=>target(0,t)*sin(S.n*t),"사각 파",t=>target(0,t)),
      S=>[["곱의 평균",fmt(coef(0,S.n)/2),1]]),
    step("홀수 계수","번호가 커지면 얼마나 줄까요?","곱의 평균을 두 배 하면 홀수 번호에서 4/(nπ)가 나와요. 짝수 번호도 눌러 막대가 남는지 보세요.",
      S=>panel(probe(S),S.n%2?`4 ÷ (${S.n} × π) ≈ <b>${fmt(coef(0,S.n))}</b>예요.`:"짝수에는 이 공식을 쓰지 않아요. 계수는 0이에요."),
      S=>spectrum([1,2,3,4,5],seq(5,i=>coef(0,i+1)),S.n-1,70,"사인 계수","고른 번호"),
      S=>[["계수",fmt(coef(0,S.n)),1]]),
    step("다시 맞추기","찾은 계수로 되돌려요","1번부터 홀수 사인에 계수를 곱해 더하세요. 꼭대기 가운데와 양끝 중 어디가 더 잘 맞나요?",
      S=>panel(terms(S),`마지막은 ${2*S.count-1}번이에요. 90°에서 합은 ${fmt(synthesis(0,S.count)(pi/2))}, 목표는 1이에요.`),
      S=>compare(0,S.count),S=>[["항 수",S.count],["평균 거리",fmt(error(0,S.count)),1]])
  ]);

  const stats=S=>[["항 수",S.count],["평균 거리",fmt(error(S.mode,S.count),4),1]];
  const rules=["홀수에 4/(nπ)","모든 번호에 2/(nπ)","홀수에 8/(nπ)², 부호는 +, − 번갈아"];
  const build=(m,n,h,b)=>step(n,h,b,
    S=>panel(terms(S),`마지막 ${freq(m,S.count-1)}번의 계수는 <b>${fmt(coef(m,freq(m,S.count-1)),5)}</b>예요.`),
    S=>compare(m,S.count),S=>stats({...S,mode:m}));
  const timbres=[[1,.1,.05],[1,.55,.3],[1,0,.45]];
  const synth=lesson("fourier-synth","사인 몇 개로 파형 만들기","같은 사인도 섞는 비율에 따라 표정이 달라져요.","합성 고조파 톱니 삼각 음색",{mode:0,count:2,sound:0},[
    step("섞는 규칙","막대에서 규칙을 찾아요","요리마다 재료의 양이 다르듯 파형마다 계수가 달라요. 첫 일곱 번호에서 빈자리와 아래로 뻗는 막대를 찾아보세요.",
      S=>panel(kind(S),rules[S.mode]+"로 넣어요. 빠진 번호의 계수는 0이에요."),
      S=>spectrum(seq(7,i=>i+1),seq(7,i=>coef(S.mode,i+1)),-1,73,"사인 계수",names[S.mode]),S=>[["1번 계수",fmt(coef(S.mode,1)),1]]),
    build(0,"사각 파","봉우리를 납작하게 눌러요","1항에서 2항으로 옮겨 보세요. 3번 사인이 가운데를 누르고 양쪽을 올려요. 더 높은 번호는 어디를 바꿀까요?"),
    build(1,"톱니 파","한쪽으로 기울여요","높이 1에서 −1까지 비스듬히 내려가다 다시 뛰어요. 2번부터 짝수 사인까지 빠짐없이 더해 보세요."),
    build(2,"삼각 파","부호를 번갈아 바꿔요","3번 사인을 거꾸로 넣으면 가운데가 솟아요. 다음은 5번을 바로 넣어요. 번호의 제곱으로 나누니 뒤로 갈수록 변화가 작아요."),
    step("반 바퀴 대칭","뒤쪽을 뒤집어 겹쳐요","반 바퀴 옮긴 파에 −1을 곱해 원래 파와 견줘요. 둘이 같으면 짝수 사인과 곱한 값은 앞뒤에서 지워져요.",
      S=>panel(kind(S),S.mode===1?"두 선이 달라요. 톱니 파에는 짝수도 남아요.":"두 선이 포개져요. 짝수 사인은 반 바퀴 옮겨도 그대로여서 계수가 0이에요."),
      S=>wave("원래 파",t=>target(S.mode,t%tau),"옮겨서 뒤집기",t=>-target(S.mode,(t+pi)%tau)),
      S=>[["2번 계수",fmt(coef(S.mode,2)),1]]),
    step("오차 재기","몇 항이면 충분할까요?","한 바퀴를 512칸으로 나눠 각 칸 한가운데서 두 높이의 차이를 재요. 차이의 절댓값을 평균 내서 0.05 아래로 내려 보세요.",
      S=>panel(kind(S)+terms(S),error(S.mode,S.count)<.05?"목표에 들었어요. 항을 줄여도 될까요?":"아직 차이가 커요. 항을 늘려 보세요."),
      S=>compare(S.mode,S.count),stats),
    step("악기와 음색","같은 음도 모양이 달라요","같은 음을 연주해도 악기마다 기본 진동수의 몇 배로 떠는 <b>배음</b>의 세기가 달라요. 세 사인을 섞은 악기 모형을 비교해 보세요.",
      S=>panel(choose(S,"sound","악기 모형",["가","나","다"]),`1, 2, 3번 계수는 ${timbres[S.sound].join(", ")}예요. 점선은 기본음이에요.`),
      S=>wave("합친 소리",t=>timbres[S.sound].reduce((v,b,i)=>v+b*sin((i+1)*t),0),"기본음",sin,51),
      S=>[["2번 계수",timbres[S.sound][1],1]],"music 앱에서는 소리의 성분을 나눠 음색을 살펴봐요.")
  ]);

  // 홀수 사인 M개의 합은 θ = π/(2M)에서 첫 봉우리를 이뤄요.
  const peak=S=>pi/(2*S.count), top=S=>synthesis(0,S.count)(peak(S));
  const excess=v=>fmt((v-1)*50,2)+"%";
  const peakHud=S=>[["첫 봉우리",fmt(top(S),5)],["초과 비율",excess(top(S)),1]];
  const peakView=S=>wave("사각 파 합",synthesis(0,S.count),"기준 높이 1",()=>1,70,[[200/S.count-200,70*top(S)]]);
  const gibbs=lesson("gibbs","깁스 현상: 뾰족한 모서리의 울렁임","선을 더 그려도 남는 물결을 재 봐요.","깁스 불연속 초과 페예르 평균",{count:5,mode:0,n:3,avg:0,pos:80},[
    step("넘친 높이","점프 전체를 자로 써요","물잔을 흔들면 물이 수면보다 올라가듯, 사각 파를 합치면 1 위로 솟아요. 점프는 −1에서 1까지 2예요. 노란 점은 첫 봉우리예요.",
      S=>panel(terms(S,48),`(봉우리 − 1) ÷ 2 × 100 ≈ <b>${excess(top(S))}</b>예요.`),peakView,peakHud),
    step("봉우리 찾기","꼭대기를 직접 짚어 봐요","다섯 항을 더한 파의 시작 부분을 확대했어요. 커서를 옮겨 높이가 가장 큰 곳을 찾아보세요.",
      S=>{const v=synthesis(0,5)(S.pos*pi/1000);return panel(slide(S,"pos","각도",65,145,1,fmt(S.pos*.18)+"°"),`높이 ${fmt(v,5)}, 초과 비율 ${excess(v)}예요. ${S.pos===100?"첫 봉우리예요!":S.pos<100?"오른쪽으로 옮겨 보세요.":"왼쪽으로 옮겨 보세요."}`);},
      S=>wave("앞쪽 36°",t=>synthesis(0,5)(t/10),"기준 높이 1",()=>1,78,[[2*S.pos-200,78*synthesis(0,5)(S.pos*pi/1000)]],"0°                         18°                         36°"),
      S=>[["항 수",5],["각도",fmt(S.pos*.18)+"°",1]]),
    step("남는 물결","폭과 높이를 따로 봐요","항이 M개면 첫 봉우리는 90° ÷ M에 있어요. 점프 쪽으로 다가가도 초과 비율은 약 9%로 남아요. 이게 <b>깁스 현상</b>이에요.",
      S=>panel(terms(S,48),`점프에서 ${fmt(90/S.count)}° 떨어져 있어요. 점프 자체에서는 합이 0이에요.`),peakView,peakHud),
    step("이어진 모서리","꺾여도 점프가 없으면요?","삼각 파는 꼭대기에서 방향만 바뀌고 높이는 이어져요. 같은 항 수로 사각 파와 평균 거리를 비교해 보세요.",
      S=>panel(kind(S)+terms(S,48),S.mode===2?"삼각 파는 꼭대기가 조금 둥글게 남아요.":"높이가 뛰는 자리 근처에 물결이 남아요."),S=>compare(S.mode,S.count),stats),
    step("줄어드는 속도","뒤쪽 항의 힘을 읽어요","홀수 번호에서 첫 계수에 비해 크기가 얼마나 남는지 봐요. 사각 파는 1/n, 삼각 파는 1/n²로 줄어요.",
      S=>panel(pickN("번호 n","n",[3,5,7,9],S.n,"번"),`사각 파는 1/${S.n}, 삼각 파는 1/${S.n**2}만큼 남아요.`),
      S=>spectrum(["사각","삼각"],[1/S.n,1/S.n**2],1,290,"사각 파","삼각 파"),
      S=>[["크기 비율",S.n+"배",1]]),
    step("갑작스런 변화","신호에도 물결이 남아요","소리가 갑자기 켜지는 구간에서 높은 진동수를 잘라 내면 경계 앞뒤가 흔들릴 수 있어요. 점프를 가운데 놓고 살펴봐요.",
      null,()=>wave("낮은 6개 항",t=>synthesis(0,6)(t-pi),"원래 신호",t=>t<pi?-1:1,70,[],"켜지기 전                 켜진 뒤"),()=>[["가장 높은 번호",11]]),
    step("평균 내기","높은 번호를 살짝 덜어요","0번부터 2M−1번까지 각 번호에서 끊은 합 2M개를 평균 내요. n번 계수에 1 − n/(2M)을 곱하는 것과 같아요.",
      S=>panel(choose(S,"avg","합치는 법",["그대로","평균 내기"])+terms(S,48),S.avg?"넘침이 줄고 경사가 완만해져요.":"높은 번호까지 원래 계수를 써요."),
      S=>wave("선택한 합",synthesis(0,S.count,S.avg),"사각 파",t=>target(0,t)),
      S=>[["항 수 M",S.count],["최대 높이",fmt(S.avg?synthesis(0,S.count,true)(pi/2):top(S)),1]])
  ]);

  const angle=S=>slide(S,"deg","각도",0,360,5,S.deg+"°");
  const theta=S=>S.deg*pi/180;
  function chain(vectors,scale){
    const rings=[], arms=[[0,0]];
    for(const [a,b] of vectors){
      const last=arms.at(-1);
      rings.push([...last,scale*hypot(a,b)]);
      arms.push(add(last,[scale*a,scale*b]));
    }
    return {arms,rings};
  }
  function rotation(S){
    const t=theta(S),a=S.fn?pi/2:0;
    return [polar(.5,t-a),polar(.5,a-t)];
  }
  const real=t=>1+2*cos(t)+sin(2*t);
  const cn=n=>sum(seq(32,j=>polar(real(tau*j/32)/32,-n*tau*j/32)));
  const selectN=S=>slide(S,"n","진동수 번호 n",-3,3);
  const spec=S=>spectrum(seq(7,i=>i-3),seq(7,i=>hypot(...cn(i-3))),S.n+3,85,"계수 크기","n = "+S.n);
  const read=S=>[["번호",S.n],["계수",pair(cn(S.n)),1]];
  const complex=lesson("complex-fourier","복소수로 쓰는 푸리에","두 방향의 회전을 한 줄로 적어요.","복소 계수 켤레 스펙트럼 음의 진동수",{deg:45,fn:0,n:1},[
    step("두 회전","두 손으로 줄을 당겨요","두 손이 위아래로 똑같이 당기면 옆 방향만 남아요. E = e^(iθ), F = e^(−iθ)라 쓰면 cos θ = (E + F)/2예요.",
      S=>panel(angle(S),`두 화살표의 합은 ${pair(sum(rotation({...S,fn:0})))}예요.`),
      S=>scope("회전 반지름 ½","두 벡터의 합",{...chain(rotation({...S,fn:0}),95),caption:"가로는 실수 · 세로는 허수"}),
      S=>[["cos θ",fmt(cos(theta(S))),1]]),
    step("사인 바꾸기","빼고 i로 나누면 돼요","E − F에는 허수 부분만 남아요. 2i로 나누면 sin θ예요. 두 회전에 붙일 계수가 어떻게 바뀌나요?",
      S=>panel(choose(S,"fn","함수",["코사인","사인"])+angle(S),S.fn?"E에는 −i/2, F에는 i/2를 곱해요.":"E와 F에 각각 ½을 곱해요."),
      S=>scope("반지름 ½","이어 붙인 합",{...chain(rotation(S),95),caption:S.fn?"(E − F) / (2i)":"(E + F) / 2"}),
      S=>[["합",pair(sum(rotation(S))),1]]),
    step("방향의 부호","거꾸로 도는 쪽도 세요","e^(inθ)에서 n이 양수면 반시계, 음수면 시계 방향이에요. <b>음의 진동수</b>는 이렇게 도는 방향을 나타내요.",
      S=>panel(selectN(S)+angle(S),S.n?`돌아간 각은 ${S.n*S.deg}°예요.`:"0번은 움직이지 않아요."),
      S=>scope("반지름 1","n = "+S.n,{...chain([polar(1,S.n*theta(S))],90),caption:"오른쪽에서 출발"}),
      S=>[["회전각",S.n*S.deg+"°",1]]),
    step("거꾸로 곱하기","원하는 회전만 멈춰요","f = 1 + 2cos θ + sin(2θ)에 e^(−inθ)를 곱해 한 바퀴 평균을 내요. 그 값이 <b>복소 계수</b> cₙ이에요.",
      S=>panel(selectN(S),`32점에서 곱한 값의 합 ${pair(cn(S.n).map(v=>v*32))}을 32로 나눠요.`),
      S=>scope("곱한 점의 자취","평균까지",{trace:seq(257,i=>polar(25*real(tau*i/256),-S.n*tau*i/256)),arms:[[0,0],cn(S.n).map(v=>25*v)],caption:"실수축과 허수축"}),read),
    step("켤레 한 쌍","부호를 바꿔 대조해요","같은 실수 신호에서 n과 −n의 계수는 <b>켤레</b>예요. 곱하는 회전을 거꾸로 하면 허수 부분만 뒤집히기 때문이에요.",
      S=>panel(selectN(S),`c(${S.n}) = ${pair(cn(S.n))}<br>c(${-S.n}) = ${pair(cn(-S.n))}`),
      S=>scope("실수 신호","두 계수",{arms:[cn(S.n).map(v=>85*v),[0,0],cn(-S.n).map(v=>85*v)],caption:"실수축에 비춰 보기"}),read),
    step("막대 읽기","짝을 더해 진폭을 찾아요","번호마다 계수 크기를 그린 그림을 <b>크기 스펙트럼</b>이라고 해요. 0번은 평균이고 나머지는 짝으로 읽어요.",
      S=>panel(selectN(S),S.n?`±${abs(S.n)}번을 합친 진폭은 ${fmt(2*hypot(...cn(S.n)))}예요.`:"평균은 1이에요. 한 번만 세요."),spec,read),
    step("막대의 한계","크기만 알면 충분할까요?","2번 성분을 사인에서 코사인으로 바꿔요. 두 막대의 높이는 같아도 시작 각도인 <b>위상</b>이 달라져요.",
      S=>panel(choose(S,"fn","2번 성분",["코사인","사인"]),`+2번 계수는 ${S.fn?"−0.5i":"0.5"}예요. 시작 높이는 ${S.fn?3:4}예요.`),
      S=>wave("선택한 파",t=>1+2*cos(t)+(S.fn?sin:cos)(2*t),"원래 사인 조합",real,23),
      ()=>[["±2번 크기","각 0.5",1]])
  ]);

  // 닫힌 윤곽을 같은 길이 간격으로 따라가며 양방향 계수를 구해요.
  const outlines=[seq(10,j=>polar(j%2?.44:1,pi/2+j*pi/5)),[[-.7,1],[0,1],[0,-.4],[.75,-.4],[.75,-1],[-.7,-1]]];
  const outline=memo(m=>{
    const v=outlines[m], lengths=v.map(([a,b],j)=>hypot(a-v[(j+1)%v.length][0],b-v[(j+1)%v.length][1]));
    const length=lengths.reduce((a,b)=>a+b);
    return seq(256,j=>{
      let u=length*j/256,i=0;
      while(u>lengths[i]) u-=lengths[i++];
      return v[i].map((a,k)=>a+(v[(i+1)%v.length][k]-a)*u/lengths[i]);
    });
  });
  const rotate=([a,b],t)=>add(polar(a,t),polar(b,t+pi/2));
  const circles=memo(m=>seq(81,j=>{
    const n=j-40, c=sum(outline(m).map((v,i)=>rotate(v,-tau*n*i/256))).map(a=>a/256);
    return {n,c,r:hypot(...c)};
  }).sort((a,b)=>b.r-a.r));
  const custom=S=>[{n:1,c:[1,0]},{n:-2,c:[S.re/10,S.im/10]},{n:4,c:[.16,0]}].slice(0,S.num);
  const drawing=S=>S.step>=4&&S.step<=5?circles(S.shape).slice(0,S.num):custom(S);
  const vectors=(list,t)=>list.map(({n,c})=>rotate(c,n*t));
  const pen=S=>{
    const list=drawing(S),k=S.step>=4&&S.step<=5?77:51;
    const points=seq(257,i=>sum(vectors(list,tau*i/256)).map(a=>a*k));
    return scope("펜의 자취","회전 팔",{trace:points,...chain(vectors(list,theta(S)),k),
      ref:k===77?[...outlines[S.shape],outlines[S.shape][0]].map(v=>v.map(a=>a*k)):null,caption:"가로는 실수 · 세로는 허수"});
  };
  const spin=S=>angle(S)+playBtn("spin","돌리기",80);
  const penHud=S=>[["항 수",drawing(S).length],["펜 끝",pair(sum(vectors(drawing(S),theta(S)))),1]];
  const shapes=S=>choose(S,"shape","그릴 윤곽",["별","글자 L"]);
  const epi=lesson("epicycle-draw","도는 원들로 그림 그리기","앞 화살표 끝에 다음 원의 중심을 놓아요.","주전원 복소 계수 그림",{num:2,re:4,im:0,deg:25,shape:0},[
    step("원 쌓기","회전목마에 펜을 달아요","큰 원 위에 작은 회전목마를 얹고 끝에 펜을 달았다고 생각해요. 원을 하나씩 올리고 돌려 보세요.",
      S=>panel(slide(S,"num","원 수",1,3)+playBtn("spin","돌리기",80),"노란 팔의 마지막 점이 민트색 길을 따라가요."),pen,penHud),
    step("한 원 한 항","원 하나를 식으로 적어요","반지름 1인 첫 원은 e^(iθ)예요. 두 번째 팔은 0.4e^(−2iθ)라서 첫 팔이 한 바퀴 돌 때 반대로 두 바퀴 돌아요.",
      S=>panel(spin(S),`두 번째 팔이 돈 각은 ${fmt(-2*S.deg)}°예요.`),pen,penHud),
    step("팔 길이","작은 원을 키워요","두 번째 항의 앞에 붙은 수를 바꿔 보세요. 반지름이 길어지면 펜 끝이 안으로 얼마나 깊이 파고드나요?",
      S=>panel(slide(S,"re","두 번째 반지름",1,7,1,S.re/10),`중심에서 펜까지 가장 먼 거리는 ${fmt(1+S.re/10)}예요.`),pen,penHud),
    step("계수 입력","출발 방향도 바꿔요","두 번째 계수 a + bi를 입력하세요. a와 b는 시작할 때 오른쪽과 위쪽으로 뻗는 길이예요. 각각 −0.6부터 0.6까지 넣어요.",
      S=>panel(["re","im"].map((k,i)=>`<label>${i?"b":"a"} <input type="number" data-key="${k}Val" min="-0.6" max="0.6" step="0.1" value="${esc(String(S[k+"Val"]))}"></label>`).join(""),`적용한 계수는 ${pair([S.re/10,S.im/10])}, 반지름은 ${fmt(hypot(S.re,S.im)/10)}예요.`),pen,penHud),
    step("별과 글자","윤곽도 파로 읽어요","윤곽을 따라 256곳에 점을 찍어요. 가로와 세로를 한 복소수로 묶어 회전 계수를 구하고 큰 것부터 그려요.",
      S=>panel(shapes(S)+playBtn("spin","돌리기",80),"점선은 목표예요. 0번 항이 있으면 그림 전체를 옮겨요."),pen,penHud),
    step("선 다듬기","모서리가 얼마나 닮았나요?","−40번부터 40번까지 구한 계수 중 쓸 개수를 바꿔요. 각 점과 펜 사이 거리의 제곱을 평균 내고 제곱근을 구해요.",
      S=>panel(shapes(S)+slide(S,"num","항 수",1,32),"오차가 작을수록 원래 점을 가깝게 따라가요."),pen,
      S=>{const list=drawing(S);return [["항 수",S.num],["오차",fmt(Math.sqrt(mean(outline(S.shape).map(([a,b],i)=>{const [u,v]=sum(vectors(list,tau*i/256));return (u-a)**2+(v-b)**2;}))),4),1]];}),
    step("옛 하늘 그림","행성이 뒤로 가는 듯 보여요","옛 천문학자들은 큰 원을 따라 도는 작은 원인 <b>주전원</b>으로 행성이 잠시 거꾸로 가는 듯한 움직임을 설명했어요.",
      S=>panel(spin(S),"두 팔을 더한 이 모형에서 작은 고리를 따라가 보세요."),pen,penHud,"여기서는 고리가 생기는 원리만 살펴봐요. 실제 행성의 위치를 예측하는 계산은 아니에요.")
  ],{spin:S=>{S.deg=(S.deg+5)%360;}},S=>{
    S.num=[2,2,2,2,8,12,2][S.step];S.re=S.step===6?7:4;S.im=0;S.reVal="0.4";S.imVal="0";
  });
  epi.changed=(S,k)=>{
    if(k==="reVal"||k==="imVal") S[k.slice(0,2)]=Math.max(-6,Math.min(6,Number(S[k]) * 10||0));
  };

  const sample=(N,j)=>cos(tau*j*(N===4?1:2)/N);
  const products=(N,k,q=N)=>seq(q,j=>polar(sample(N,j),-tau*k*j/N));
  const dft=(N,k,q=N)=>sum(products(N,k,q));
  const bins=(N,k)=>spectrum(seq(N,i=>i),seq(N,i=>hypot(...dft(N,i))),k,180/N,"합의 크기","k = "+k);
  const hand=N=>step(N+"점 손계산","하나씩 곱하고 더해요",
    N===4?"표본은 1, 0, −1, 0이에요. k = 1로 두고 n번째 값에 e^(−2πikn/N)을 곱해요. 아래에서 다음 곱을 먼저 예상해 보세요.":"1, 0, −1, 0이 두 번 나와요. k를 바꾸면 같은 표본에 곱하는 화살표가 달라져요. 여덟 곱을 끝까지 더해 보세요.",
    S=>{const j=S.q-1,k=S.bin;
      return panel((N===8?pickN("번호 k","bin",[1,2,6],k,""):"")+slide(S,"q","더한 개수",1,N),
        `n = ${j}에서 ${fmt(sample(N,j))} × (${pair(polar(1,-tau*k*j/N))})<br>이번 곱은 <b>${pair(products(N,k,S.q)[j])}</b>예요.`);},
    S=>scope("표본 × 회전","누적 합",{...chain(products(N,S.bin,S.q),160/N),caption:"원점에서 출발해 차례로 더해요"}),
    S=>[["더한 개수",S.q+"/"+N],["지금 합",pair(dft(N,S.bin,S.q)),1]]);
  const dftLesson=lesson("dft-by-hand","점 몇 개로 하는 푸리에: DFT","표본을 회전시켜 어떤 박자가 남는지 세어 봐요.","이산 푸리에 변환 표본 DFT FFT",{q:1,bin:1,j:0,size:4,review:0},[
    step("여덟 표본","소리에 도장을 찍어요","도장으로 길을 표시하듯 소리의 높이를 같은 시간 간격으로 재요. 이렇게 얻은 값을 <b>표본</b>이라고 해요. 끝점은 다음 구간에 넘겨요.",
      S=>panel(slide(S,"q","찍은 점",1,8),seq(S.q,i=>fmt(sample(8,i))).join(", ")),
      S=>wave("두 번 진동",t=>cos(2*t),"표본",null,75,seq(S.q,i=>[50*i-200,75*sample(8,i)])),
      S=>[["마지막 번호",S.q-1,1]]),
    hand(4),
    step("회전표","네 방향이면 충분해요","1장에서 본 1의 네제곱근을 시계 방향으로 읽어요. k = 1이면 한 칸마다 −i를 곱해요. k = 2라면 두 칸씩 건너뛰어요.",
      S=>panel(pickN("번호 k","bin",[1,2],S.bin,"")+slide(S,"j","표본 번호 n",0,3),`곱할 수는 ${pair(polar(1,-pi*S.bin*S.j/2))}예요.`),
      S=>scope("네제곱근","곱할 수",{...chain([polar(1,-pi*S.bin*S.j/2)],85),caption:"1에서 시계 방향으로"}),
      S=>[["회전각",-90*S.bin*S.j+"°",1]]),
    step("합 읽기","네 합이 알려 주는 것","번호마다 곱의 합 X[k]를 구하는 게 <b>이산 푸리에 변환</b>(DFT)이에요. 여기서는 합을 그대로 쓰고 계수로 바꿀 때 N으로 나눠요.",
      S=>panel(slide(S,"bin","번호 k",0,3),`X[${S.bin}] = ${pair(dft(4,S.bin))}. 4로 나눈 계수는 ${pair(dft(4,S.bin).map(v=>v/4))}예요.`),
      S=>bins(4,S.bin),S=>[["합의 크기",fmt(hypot(...dft(4,S.bin))),1]]),
    hand(8),
    step("짝 찾기","6번도 같은 박자예요","여덟 점에서 6칸 앞으로 가면 2칸 뒤로 간 것과 같아요. 그래서 2번과 6번이 실수 코사인 하나를 나눠 가져요.",
      S=>panel(slide(S,"bin","번호 k",0,7),`합은 ${pair(dft(8,S.bin))}예요. 2번과 6번의 합을 각각 8로 나누면 ½씩이에요.`),
      S=>bins(8,S.bin),S=>[["짝 번호",(8-S.bin)%8,1]]),
    step("빠른 계산","짝수와 홀수로 나눠요","8점을 한 칸씩 건너뛰며 두 묶음으로 나눠요. 각 묶음의 4점 DFT를 한 번씩 구해 여러 번호의 답에 다시 써요.",
      S=>panel(choose(S,"j","표본 번호",["짝수","홀수"]),`묶은 값은 ${seq(4,i=>fmt(sample(8,2*i+S.j))).join(", ")}예요.`),
      S=>spectrum(seq(4,i=>2*i+S.j),seq(4,i=>sample(8,2*i+S.j)),-1,80,"표본 높이","아래는 번호"),
      ()=>[["묶음 수",2],["한 묶음","4점"]],"signal 앱에서는 주파수 나누기와 DFT를 빠르게 계산하는 FFT를 다뤄요."),
    step("3장 되짚기","계수에서 다시 표본으로","분해할 때와 반대로 양의 각도로 돌려 더하고 N으로 나누세요. 원래 표본을 되찾는 <b>역변환</b>이에요.",
      S=>panel(pickN("점 수","size",[4,8],S.size,"점")+slide(S,"review","표본 번호 n",0,3),`두 회전의 합을 ${S.size}로 나누면 ${pair(sum(inverse(S)).map(v=>v/S.size))}예요. 원래 값은 ${fmt(sample(S.size,S.review))}예요.`),
      S=>scope("남은 두 성분","두 회전의 합",{...chain(inverse(S),90/S.size),caption:"합을 점 수로 나눠요"}),
      S=>[["짝 번호",S.size/4+" · "+3*S.size/4,1]])
  ],{},S=>{S.q=1;S.bin=S.step===4||S.step===5?2:1;S.j=0;});
  function inverse(S){
    return [S.size/4,3*S.size/4].map(k=>rotate(dft(S.size,k),tau*k*S.review/S.size));
  }
  return [four,synth,gibbs,complex,epi,dftLesson];
})();
