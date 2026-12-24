/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* ───────── 통계 계산 도우미 ───────── */
const sum=a=>a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length, sorted=a=>a.slice().sort((x,y)=>x-y);
const median=a=>{ const s=sorted(a), n=s.length; return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2; };
const vari=a=>{ const m=mean(a); return mean(a.map(v=>(v-m)**2)); }, sd=a=>Math.sqrt(vari(a));
const corr=(x,y)=>{ const a=mean(x), b=mean(y); return sum(x.map((v,i)=>(v-a)*(y[i]-b)))/Math.sqrt(sum(x.map(v=>(v-a)**2))*sum(y.map(v=>(v-b)**2))); };
// 표준정규분포에서 -z와 z 사이에 들 확률
const within=z=>{ const n=400, h=z/n; let s=0; for(let i=0;i<=n;i++) s+=Math.exp(-((i*h)**2)/2)*(i===0||i===n?1:i%2?4:2); return Math.min(1,2*s*h/3/Math.sqrt(2*Math.PI)); };
const seeded=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const gauss=(r=Math.random)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace(/\.0$/,""), f2=x=>x.toFixed(2), neg=t=>String(t).replace(/^-(0(\.0+)?)$/,"$1").replace("-","−"), pc=x=>f1(x*100)+"%", I=v=>Math.round(v), won=n=>Math.round(n).toLocaleString("ko-KR");
const DISC={axis:"z",p:circleP(16)}, COIN={axis:"y",p:circleP(16)}, gap='<div style="height:8px"></div>';
const MADE="숫자는 설명을 위해 만든 예시이고, 계산은 실제로 했어요.";

/* ═════════ 1. 평균과 중앙값 ═════════ */
const L1=(()=>{
  const PILE=[2,3,4,5,6], SEE=[1,2,2,3,7], TALL=[152,168,145,171,160,149,163,175], PAY=[220,250,270,300,310], SIZE=[240,245,250,255,260], SOLD=[2,3,5,4,1];
  // 신장 결석 치료 두 가지의 실제 기록(1986년 영국): [나은 사람, 환자]
  const STONE={a:[[81,87],[192,263]],b:[[234,270],[55,80]]}, rate=q=>q[0]/q[1], tot=q=>[q[0][0]+q[1][0],q[0][1]+q[1][1]];
  const fresh=()=>{ let n=0; return PILE.map(k=>Array.from({length:k},()=>n++)); };
  const line=S=>{ const a=TALL.slice(0,S.pn?8:7).map((v,i)=>({v,i})); return S.so?a.sort((p,q)=>p.v-q.v):a; };
  const shoes=S=>SIZE.flatMap((v,i)=>Array(S.sold[i]).fill(v)), modes=S=>{ const m=Math.max(...S.sold); return SIZE.filter((_,i)=>S.sold[i]===m); };
  const mixA=S=>(1-S.big/100)*rate(STONE.a[0])+S.big/100*rate(STONE.a[1]);
  const tower=(id,x,v,name,tone)=>({id,x,y:-45,z:0,w:100,d:90,h:(v-.6)*540,face:name,fs:26,tone,grow:1});
  return {id:"average",title:"평균과 중앙값",sub:"여러 숫자를 하나로 줄여 말하는 세 가지 방법과 그 함정을 살펴봐요.",legend:MADE,
    init:()=>({step:0,pile:fresh(),f:5,so:0,pn:0,boss:320,sold:SOLD.slice(),sz:0,view:0,big:75}),
    enter:S=>{ S.pile=fresh(); S.f=5; S.boss=320; S.sold=SOLD.slice(); S.so=0; S.big=75; },
    acts:{move:S=>{ const n=S.pile.map(p=>p.length), hi=argmax(n), lo=n.indexOf(Math.min(...n)); if(n[hi]-n[lo]<2){ S.pile=fresh(); return false; } S.pile[lo].push(S.pile[hi].pop()); },
      sell:S=>{ if(S.sold[S.sz]>=10) S.sold=SOLD.slice(); else S.sold[S.sz]++; }},
    goals:[["평균은 고르게 편 값",0],["가운데 사람의 값, 중앙값",2],["큰 값 하나가 평균을 끌어올리는 까닭",3],["가장 흔한 값, 최빈값",4],["합치면 뒤집히는 심슨의 역설",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["모두",sum(PILE)+"개",0],["평균",mean(PILE)+"개",1]]; if(s===1) return [["받침 자리",f1(S.f),0],["평균",f1(mean(SEE)),1]]; if(s===2){ const v=line(S).map(q=>q.v); return [["중앙값",S.so?f1(median(v))+"cm":"줄을 세워요",1],["평균",f1(mean(v))+"cm",0]]; }
      if(s===3){ const a=[...PAY,S.boss]; return [["평균",won(mean(a))+"만 원",1],["중앙값",won(median(a))+"만 원",0]]; } if(s===4){ const a=shoes(S); return [["최빈값",modes(S).join(", "),1],["중앙값",f1(median(a)),0],["평균",f1(mean(a)),0]]; }
      if(s===5){ const p=k=>S.view?STONE[k][S.view-1]:tot(STONE[k]); return [["치료 가",`${p("a")[0]} / ${p("a")[1]}명`,0],["치료 나",`${p("b")[0]} / ${p("b")[1]}명`,0]]; } return [["가의 전체 결과",pc(mixA(S)),1],["나의 전체 결과",pc(rate(tot(STONE.b))),0]]; },
    steps:[
      {n:"고르게 펴기",k:"직접 해보기",h:"평균은 똑같이 나눈 값이에요",
       b:`<p>다섯 명이 블록을 2, 3, 4, 5, 6개 갖고 있어요. 많은 쪽에서 적은 쪽으로 옮겨 <b>높이를 같게</b> 만들어 보세요.</p>`,
       c:S=>{ const n=S.pile.map(p=>p.length), even=Math.max(...n)-Math.min(...n)<2; return ctl(act("move",even?"처음으로":"블록 하나 옮기기"))+`<p>${even?"모두 4개가 됐어요. 이 높이가 <b>평균</b>이에요.":`지금은 ${n.join(", ")}개예요.`}</p><p>다 더해서 사람 수로 나눠도 같아요.<br>(2+3+4+5+6) ÷ 5 = 4</p>`; },
       scene:S=>({B:S.pile.flatMap((p,i)=>[{id:"pad"+i,x:-246+i*102,y:-40,z:0,w:84,d:84,h:8},...p.map((c,k)=>({id:"c"+c,x:-236+i*102,y:-30,z:8+k*26,w:64,d:64,h:24,tone:"acc"}))]),W:[{p:[[-246,46,112],[246,46,112]],tone:"sun",over:1}],V:[[204,0,170],[-246,0,170]],L:[{id:"m",x:200,y:46,z:112,dy:-30,text:"평균 4개",tone:"sun"},...S.pile.filter((_,i)=>i<4).map((p,i)=>({id:"n"+i,x:-204+i*102,y:44,z:0,dy:26,text:p.length+"개",tone:"mute"}))]})},
      {n:"균형점",k:"직접 해보기",h:"평균은 시소의 균형점이에요",
       b:`<p>숫자를 눈금 위에 같은 무게의 공으로 올려요. 받침을 <b>평균 자리</b>에 놓을 때만 시소가 평평해져요.</p>`,
       c:S=>{ const t=sum(SEE.map(v=>v-S.f)); return ctl(range("받침 자리","f",S.f,1,7,.5,f1(S.f),"1","7"))+`<p>${Math.abs(t)<.01?"평평해졌어요! (1+2+2+3+7) ÷ 5 = <b>3</b>이에요.":t>0?"오른쪽이 무거워요. 받침을 오른쪽으로 옮겨 보세요.":"왼쪽이 무거워요. 받침을 왼쪽으로 옮겨 보세요."}</p><p>7 하나가 멀리 있어서 균형점을 자기 쪽으로 당겨요.</p>`; },
       scene:S=>{ const X=v=>(v-4)*54, t=sum(SEE.map(v=>v-S.f)), k=Math.max(-.2,Math.min(.2,t*.025)), z=x=>78-(x-X(S.f))*k, B=[{id:"flo",x:-200,y:-26,z:0,w:400,d:52,h:5},rod("beam",[-200,z(-200)],[200,z(200)],{width:14,y:-22,t:44}),prism("ful",[[X(S.f)-34,5],[X(S.f)+34,5],[X(S.f),69]],{y:-18,t:36,tone:"dark"})], seen={};
         SEE.forEach((v,i)=>{ const n=seen[v]=(seen[v]||0)+1; B.push({id:"b"+i,x:X(v)-19,y:-18,z:z(X(v))+8+(n-1)*39,w:38,d:36,h:38,face:String(v),fs:22,tone:v===7?"sun":"acc",...WHEEL}); });
         return {B,V:[[-200,0,150],[200,0,150],[-200,0,0],[200,0,0]],L:[{id:"f",x:X(S.f),y:18,z:0,dy:32,text:"받침 "+f1(S.f),tone:Math.abs(t)<.01?"sun":""},Math.abs(t)<.01?{id:"lv",x:200,y:22,z:78,dy:-40,text:"평평해요",tone:"sun"}:{id:"lv",x:t>0?200:-200,y:22,z:z(t>0?200:-200),dy:t>0?74:56,text:"내려갔어요",tone:"mute"}]}; }},
      {n:"중앙값",k:"직접 해보기",h:"한가운데 선 사람의 값이에요",
       b:`<p>값을 작은 것부터 줄 세우면 <b>한가운데 값</b>이 중앙값이에요. 짝수 명이면 가운데 두 값의 평균을 써요.</p>`,
       c:S=>{ const a=line(S), n=a.length; return ctl(picks("줄","so",["선 대로","키 순서로"],S.so)+picks("사람 수","pn",["7명","8명"],S.pn))+`<p>${!S.so?"아직 순서가 뒤죽박죽이에요. 키 순서로 세워 보세요.":n%2?`양쪽에 ${(n-1)/2}명씩 있어요. 가운데 키는 <b>${f1(median(a.map(q=>q.v)))}cm</b>예요.`:`가운데 두 명이 ${a[3].v}, ${a[4].v}cm라서 중앙값은 <b>${f1(median(a.map(q=>q.v)))}cm</b>예요.`}</p>`; },
       scene:S=>{ const a=line(S), n=a.length, mid=S.so?(n%2?[(n-1)/2]:[n/2-1,n/2]):[]; return {B:a.map((q,i)=>({id:"t"+q.i,x:-n*30+i*60,y:-24,z:0,w:50,d:48,h:(q.v-130)*3.4,face:String(q.v),fs:21,tone:mid.includes(i)?"sun":"acc",grow:1})),V:[[-240,0,150],[240,0,0]],L:mid.length?[{id:"m",x:-n*30+mean(mid)*60+25,y:24,z:0,dy:34,text:"가운데",tone:"sun"}]:[]}; }},
      {n:"사장님 한 명",k:"직접 해보기",h:"큰 값 하나가 평균을 끌어올려요",
       b:`<p>직원 다섯 명과 사장님의 월급이에요. <b>사장님 월급만</b> 올려 보세요.</p>`,
       c:S=>{ const a=[...PAY,S.boss], m=mean(a), low=PAY.filter(v=>v<m).length; return ctl(range("사장님 월급","boss",S.boss,320,3000,10,won(S.boss)+"만 원","320","3,000"))+`<p>${low===5?`여섯 명 중 <b>다섯 명이 평균보다 적게</b> 받아요. 평균 ${won(m)}만 원은 아무도 대표하지 못해요.`:`평균 ${won(m)}만 원, 중앙값 ${won(median(a))}만 원으로 아직 비슷해요.`}</p><p>중앙값은 가운데 사람이 그대로라 꼼짝하지 않아요.</p>`; },
       r:`소득이나 집값처럼 아주 큰 값이 섞이는 자료는 중앙값도 함께 발표해요.`,
       scene:S=>{ const a=[...PAY,S.boss], k=.075, m=mean(a)*k, d=median(a)*k; return {B:a.map((v,i)=>({id:"p"+i,x:-215+i*74,y:-30,z:0,w:58,d:56,h:v*k,tone:i===5?"sun":"acc",grow:1})),W:[{p:[[-225,30,m],[222,30,m]],tone:"bad",over:1},{p:[[-225,30,d],[222,30,d]],tone:"solid",over:1}],V:[[184,0,225],[-225,0,80]],L:[{id:"a",x:-225,y:30,z:m,dy:-26,text:"평균 "+won(mean(a)),tone:"bad"},{id:"d",x:222,y:30,z:d,dy:44,text:"중앙값 "+won(median(a))}]}; }},
      {n:"최빈값",k:"직접 해보기",h:"가장 자주 나온 값이에요",
       b:`<p>신발 가게는 평균 크기보다 <b>가장 많이 팔린 크기</b>가 궁금해요. 이 값이 최빈값이에요.</p>`,
       c:S=>ctl(picks("팔 신발 크기","sz",SIZE,S.sz)+gap+act("sell",S.sold[S.sz]>=10?"처음으로":"한 켤레 더 팔기"))+`<p>${modes(S).length>1?`${modes(S).join(", ")} 크기가 똑같이 가장 많아요. 최빈값은 여러 개일 수 있어요.`:`${modes(S)[0]} 크기가 가장 많이 팔렸어요.`}</p><p>${SIZE.includes(mean(shoes(S)))?"":`평균은 ${f1(mean(shoes(S)))}인데, 그런 크기의 신발은 없어요.`}</p>`,
       scene:S=>{ const m=Math.max(...S.sold); return {B:SIZE.flatMap((v,i)=>[...Array.from({length:S.sold[i]},(_,k)=>({id:`s${i}_${k}`,x:-230+i*94,y:-50,z:k*17,w:76,d:50,h:15,tone:S.sold[i]===m?"sun":"acc"})),{id:"lb"+i,x:-230+i*94,y:14,z:0,w:76,d:46,h:8,top:String(v),ts:24,hit:["sz",i]}]),V:[[0,0,170]]}; }},
      {n:"심슨의 역설",k:"직접 해보기",h:"나눠 보면 가, 합치면 나",legend:"1986년 영국에서 발표된 신장 결석 치료 기록이에요. 환자를 무작위로 나눈 시험은 아니에요. 막대는 60%부터 그렸어요.",
       b:`<p>결석을 없애는 두 치료의 <b>실제 기록</b>이에요. 성공 비율은 어느 쪽이 높을까요?</p>`,
       c:S=>{ const p=k=>rate(S.view?STONE[k][S.view-1]:tot(STONE[k])); return ctl(picks("누구를 볼까요?","view",["모두","작은 결석","큰 결석"],S.view))+table(["","가","나"],[["성공 비율",`<b>${pc(p("a"))}</b>`,`<b>${pc(p("b"))}</b>`]])+`<p>${S.view?"이 환자들만 보면 <b>가</b>의 성공 비율이 더 높아요.":"모두 합치면 <b>나</b>가 더 높아요. 작은 결석과 큰 결석으로 나눠서 봐 보세요."}</p>`; },
       scene:S=>{ const p=k=>rate(S.view?STONE[k][S.view-1]:tot(STONE[k])), a=p("a"), b=p("b"), B=[tower("ta",-140,a,"가",a>b?"sun":""),tower("tb",40,b,"나",b>a?"sun":"")]; return {B,V:[[0,0,200]],L:[above(B[0],pc(a),{tone:a>b?"sun":"mute"}),above(B[1],pc(b),{tone:b>a?"sun":"mute"})]}; }},
      {n:"뒤집힌 까닭",k:"직접 해보기",h:"어려운 환자를 누가 맡았을까요?",legend:"환자 구성만 바꿔 실제 기록의 비율로 다시 계산해요. 말 하나는 환자의 약 5%예요.",
       b:`<p>큰 결석은 고치기 어려워요. 그런데 가는 환자의 <b>75%</b>가 큰 결석이었고, 나는 <b>23%</b>뿐이었어요. 가의 환자 구성을 바꿔 보세요.</p>`,
       c:S=>{ const a=mixA(S), b=rate(tot(STONE.b)); return ctl(range("가가 맡은 큰 결석 환자","big",S.big,0,100,5,I(S.big)+"%","0%","100%"))+`<p>결석 크기별 성공 비율은 그대로인데 전체 성공 비율이 ${pc(a)}로 바뀌어요. ${a>b?"이제 전체로도 <b>가</b>가 앞서요.":"어려운 환자가 많으면 전체 숫자는 <b>나</b>보다 낮아 보여요."}</p>`; },
       r:`합친 숫자를 볼 때는 ‘서로 비슷한 무리를 견주고 있나?’를 먼저 물어보세요.`,
       scene:S=>{ const a=mixA(S), b=rate(tot(STONE.b)), k=I(S.big/5), kb=I(80/350*20), B=[tower("ta",-140,a,"가",a>b?"sun":""),tower("tb",40,b,"나",b>a?"sun":"")];
         for(const [n,x,q] of [["a",-190,k],["b",30,kb]]) for(let i=0;i<20;i++) B.push({id:n+i,x:x+(i%10)*17,y:100+Math.floor(i/10)*24,z:0,w:14,d:14,h:i<q?26:12,tone:(i<q?"dark":"acc")+" thin",...DISC});
         return {B,V:[[0,0,200]],L:[above(B[0],pc(a),{tone:a>b?"sun":"mute"}),above(B[1],pc(b),{tone:b>a?"sun":"mute"}),{id:"k",x:10,y:146,z:0,dy:40,text:"검은 말: 큰 결석"}]}; }}
    ]};
})();

/* ═════════ 2. 흩어진 정도 ═════════ */
const L2=(()=>{
  const BUS=[[9,10,10,10,11],[2,6,10,14,18]], DEV=[-2,-1,0,1,2], ROWS=8, BIN=Array.from({length:9},(_,k)=>{ let c=1; for(let i=0;i<k;i++) c=c*(8-i)/(i+1); return c/256; });
  const CLS=[52,56,58,60,62,64,65,67,70,72], drop=S=>{ let k=0; for(let i=0;i<ROWS;i++) k+=Math.random()<.5?1:0; S.bin[k]++; };
  // 사분위수: 가운데 값을 뺀 앞쪽 절반과 뒤쪽 절반의 중앙값
  const five=a=>{ const s=sorted(a), h=Math.floor(s.length/2), q1=median(s.slice(0,h)), q3=median(s.slice(-h)), r=(q3-q1)*1.5, ok=s.filter(v=>v>=q1-r&&v<=q3+r); return {s,q1,m:median(s),q3,lo:ok[0],hi:ok.at(-1),out:s.filter(v=>v<q1-r||v>q3+r)}; };
  const vals=S=>DEV.map(d=>10+d*S.k), bell=z=>Math.exp(-z*z/2), T=[{n:"수학",m:70,s:5,key:"m1"},{n:"국어",m:80,s:10,key:"m2"}];
  return {id:"spread",title:"흩어진 정도",sub:"평균이 같아도 다른 자료를 구별하는 자, 표준편차를 만들어 봐요.",legend:MADE,
    init:()=>({step:0,k:2,bin:Array(9).fill(0),row:-1,pos:0,z:1,x:74,m1:80,m2:85}), enter:S=>{ S.bin=Array(9).fill(0); S.row=-1; S.pos=0; S.k=2; S.z=1; S.x=74; S.m1=80; S.m2=85; },
    acts:{one:S=>{ if(S.row<0||S.row>=ROWS){ if(sum(S.bin)>=400) S.bin=Array(9).fill(0); S.row=0; S.pos=0; return; } S.pos+=Math.random()<.5?1:0; S.row++; if(S.row===ROWS) S.bin[S.pos]++; }, many:S=>{ if(sum(S.bin)>=2000) S.bin=Array(9).fill(0); for(let i=0;i<200;i++) drop(S); S.row=-1; }},
    goals:[["흩어진 정도와 표준편차",1],["종 모양이 생기는 까닭",2],["68, 95, 99.7의 뜻",3],["상자 그림 읽기",4],["점수를 공평하게 견주기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["평균","둘 다 10분",0],["표준편차",BUS.map(b=>f1(sd(b))).join(" · ")+"분",1]]; if(s===1) return [["분산",f1(vari(vals(S))),0],["표준편차",f1(sd(vals(S))),1]]; if(s===2) return [["떨어진 공",sum(S.bin)+"개",1],["가운데 칸",sum(S.bin)?pc(S.bin[4]/sum(S.bin)):"–",0]];
      if(s===3) return [["범위",`${f1(60-10*S.z)}~${f1(60+10*S.z)}점`,0],["이 안의 비율",pc(within(S.z)),1]]; if(s===4){ const q=five([...CLS,I(S.x)]); return [["중앙값",q.m+"점",0],["가운데 절반",`${q.q1}~${q.q3}점`,1]]; } return T.map(t=>[t.n,`평균 ${t.m}, 표준편차 ${t.s}`,0]); },
    steps:[
      {n:"같은 평균",k:"개념",h:"평균 10분인데 느낌은 달라요",
       b:`<p>두 버스를 다섯 번씩 기다렸어요. 평균은 <b>둘 다 10분</b>이에요. 그런데 흰 버스는 9~11분, 색 버스는 2~18분이에요.</p><p>평균만 들으면 이 차이를 알 수 없어요. <b>얼마나 흩어졌는지</b>도 함께 말해야 해요.</p>`,
       scene:()=>{ const X=v=>(v-10)*23, B=BUS.flatMap((b,r)=>{ const seen={}; return [{id:"road"+r,x:-216,y:-90+r*130,z:0,w:432,d:50,h:8},...b.map((v,i)=>{ const n=seen[v]=(seen[v]||0)+1; return {id:`b${r}_${i}`,x:X(v)-10,y:-82+r*130,z:8+(n-1)*27,w:20,d:34,h:25,tone:r?"acc":""}; })]; });
         return {B,W:[{p:[[0,-110,10],[0,110,10]],tone:"sun"}],L:[{id:"m",x:0,y:110,z:8,dy:30,text:"평균 10분",tone:"sun"},{id:"a",x:-190,y:-65,z:8,dy:-30,text:"흰 버스"},{id:"b",x:-190,y:65,z:8,dy:44,text:"색 버스"}]}; }},
      {n:"표준편차",k:"직접 해보기",h:"평균에서 먼 만큼 네모를 그려요",legend:MADE,
       b:`<p>평균과의 차이를 한 변으로 네모를 그려요. 네모 넓이의 평균이 <b>분산</b>, 그 한 변이 <b>표준편차</b>예요.</p>`,
       c:S=>{ const v=vals(S), d=v.map(x=>x-10); return ctl(range("벌어진 정도","k",S.k,0,3,.5,f1(S.k),"모두 같음","많이 흩어짐"))+table(["값",...v.map(x=>f1(x))],[["차이",...d.map(x=>neg(f1(x)))],["제곱",...d.map(x=>String(x*x))]])+`<p>제곱의 평균 ${f1(vari(v))} → 표준편차 <b>${f1(sd(v))}</b></p>`; },
       r:`일부만 조사해 전체를 어림할 때는 개수보다 하나 적은 수로 나누기도 해요.`,
       scene:S=>{ const v=vals(S), u=15, B=[{id:"rail",x:-210,y:-150,z:0,w:420,d:40,h:8}], s=sd(v)*u, w=DEV.map(d=>Math.max(4,Math.abs(d*S.k)*u)), all=sum(w)+4*14; let x=-all/2;
         v.forEach((q,i)=>B.push({id:"v"+i,x:(q-10)*32-13,y:-143,z:8,w:26,d:26,h:26,tone:"sun",...DISC})); DEV.forEach((d,i)=>{ const a=String((d*S.k)**2); B.push({id:"q"+i,x,y:-60,z:0,w:w[i],d:w[i],h:8,tone:"acc",top:w[i]>44?a:"",ts:22}); x+=w[i]+14; });
         B.push({id:"avg",x:-Math.max(4,s)/2,y:80,z:0,w:Math.max(4,s),d:Math.max(4,s),h:14,tone:"sun",top:s>44?f1(vari(v)):"",ts:22});
         return {B,V:[[-200,30,0],[200,30,0],[0,160,0]],L:[{id:"a",x:Math.max(4,s)/2+24,y:80+s/2,z:8,dy:34,text:`한 변 ${f1(sd(v))}`,tone:"sun"},{id:"s",x:170,y:-110,z:8,dy:34,text:"값"}]}; }},
      {n:"종 모양",k:"직접 해보기",h:"작은 우연이 쌓이면 종 모양",legend:"못마다 왼쪽과 오른쪽이 반반이에요. 공마다 실제로 무작위로 굴려요.",
       b:`<p>공이 못에 부딪힐 때마다 왼쪽이나 오른쪽으로 튀어요. 여덟 번의 우연이 더해지면 <b>가운데가 높은 모양</b>이 돼요.</p>`,
       c:S=>ctl(playBtn("one","공 하나씩 떨어뜨리기",130)+act("many","200개 한꺼번에",1))+`<p>${sum(S.bin)<30?"공을 많이 떨어뜨릴수록 모양이 또렷해져요.":`양 끝 칸은 여덟 번 모두 한쪽으로 튀어야 해서 드물어요. 노란 선은 계산으로 구한 모양이에요.`}</p>`,
       r:`못의 줄을 늘릴수록 매끄러운 종 모양에 가까워져요. 그 모양을 정규분포라고 해요.`,
       scene:S=>{ const n=sum(S.bin), B=[{id:"wall",x:-206,y:-52,z:0,w:412,d:8,h:262}], top=Math.max(.3,...S.bin.map(b=>n?b/n:0)), h=p=>4+p/top*88; for(let r=0;r<ROWS;r++) for(let j=0;j<=r;j++) B.push({id:`p${r}_${j}`,x:(j-r/2)*44-5,y:-44,z:242-r*18,w:10,d:14,h:10,tone:"dark thin",...COIN});
         S.bin.forEach((b,i)=>B.push({id:"h"+i,x:(i-4)*44-19,y:-40,z:0,w:38,d:40,h:n?h(b/n):4,tone:i===4?"sun":"acc",grow:1})); if(S.row>=0) B.push({id:"ball",x:(S.pos-S.row/2)*44-8,y:-40,z:S.row<ROWS?254-S.row*18:100,w:16,d:20,h:16,tone:"bad thin",...COIN});
         return {B,W:n>29?[{p:BIN.map((p,i)=>[(i-4)*44,2,h(p)]),tone:"sun",over:1}]:[],L:[{id:"n",x:150,y:0,z:0,dy:34,text:`공 ${n}개`}]}; }},
      {n:"68·95·99.7",k:"직접 해보기",h:"표준편차로 거리를 재요",legend:"평균 60점, 표준편차 10점인 정규분포로 계산했어요.",
       b:`<p>종 모양에서는 평균에서 표준편차의 <b>몇 배 안</b>에 있는지만 알면 비율을 알 수 있어요.</p>`,
       c:S=>ctl(range("평균에서 표준편차의","z",S.z,.5,3,.25,`${f2(S.z).replace(/0$/,"")}배`,"0.5배","3배"))+`<p>${f1(60-10*S.z)}점과 ${f1(60+10*S.z)}점 사이에 <b>${pc(within(S.z))}</b>가 들어 있어요.</p><p>1배 안에 약 68%, 2배 안에 약 95%, 3배 안에 약 99.7%예요.</p>`,
       scene:S=>{ const B=Array.from({length:28},(_,i)=>{ const z=-3.375+i*.25; return {id:"c"+i,x:z*64-7,y:-30,z:0,w:14,d:60,h:3+bell(z)*150,tone:(Math.abs(z)<S.z?"sun":"")+" thin",grow:1,delay:Math.abs(z)*60}; }); const a=S.z*64; return {B,W:[{p:[[-a,36,2],[a,36,2]],tone:"solid",over:1}],L:[{id:"m",x:0,y:36,z:0,dy:38,text:`${f1(60-10*S.z)}~${f1(60+10*S.z)}점`,tone:"sun"}],V:[[0,0,170]]}; }},
      {n:"상자 그림",k:"직접 해보기",h:"다섯 숫자로 그리는 상자",legend:"상자 길이의 1.5배보다 더 떨어진 값은 따로 점으로 그려요.",
       b:`<p>상자에는 <b>가운데 절반</b>이 들어 있고, 검은 줄이 중앙값이에요. 수염은 나머지가 퍼진 곳까지 뻗어요. 노란 학생의 점수를 움직여 보세요.</p>`,
       c:S=>{ const q=five([...CLS,I(S.x)]); return ctl(range("한 학생의 점수","x",S.x,40,100,1,I(S.x)+"점","40","100"))+`<p>${q.out.length?`${q.out[0]}점은 너무 멀어서 <b>따로 떨어진 점</b>으로 그려요. 상자는 거의 그대로예요.`:`11명의 점수가 ${q.lo}점부터 ${q.hi}점까지 퍼져 있어요.`}</p>`; },
       scene:S=>{ const X=v=>(v-70)*7.4, a=[...CLS,I(S.x)], q=five(a), seen={}, B=[{id:"w1",x:X(q.lo),y:-84,z:26,w:Math.max(2,X(q.q1)-X(q.lo)),d:10,h:8},{id:"w2",x:X(q.q3),y:-84,z:26,w:Math.max(2,X(q.hi)-X(q.q3)),d:10,h:8},{id:"e1",x:X(q.lo)-4,y:-100,z:8,w:4,d:42,h:44},{id:"e2",x:X(q.hi),y:-100,z:8,w:4,d:42,h:44},
           {id:"b1",x:X(q.q1),y:-114,z:0,w:X(q.m)-X(q.q1)-3,d:70,h:60,tone:"acc"},{id:"bm",x:X(q.m)-3,y:-114,z:0,w:6,d:72,h:64,tone:"dark"},{id:"b2",x:X(q.m)+3,y:-114,z:0,w:X(q.q3)-X(q.m)-3,d:70,h:60,tone:"acc"},{id:"rail",x:-232,y:40,z:0,w:464,d:40,h:6},
           ...a.map((v,i)=>{ const n=seen[v]=(seen[v]||0)+1; return {id:"s"+i,x:X(v)-6,y:54,z:6+(n-1)*24,w:13,d:13,h:22,tone:(i===10?"sun":"dark")+" thin",...DISC}; }),...q.out.map((v,i)=>({id:"o"+i,x:X(v)-10,y:-92,z:20,w:20,d:20,h:20,tone:"sun",...COIN}))];
         return {B,V:[[-232,-100,60],[232,-100,60]],L:[{id:"m",x:X(q.m),y:-80,z:64,dy:-38,text:`중앙값 ${q.m}`},{id:"r",x:-150,y:80,z:0,dy:32,text:"40점 → 100점",tone:"mute"}]}; }},
      {n:"공평한 비교",k:"직접 해보기",h:"어느 시험을 더 잘 봤을까요?",
       b:`<p>수학은 점수가 촘촘하고 국어는 넓게 퍼져 있어요. 평균에서 <b>표준편차의 몇 배</b> 떨어졌는지로 바꾸면 견줄 수 있어요.</p>`,
       c:S=>{ const z=T.map(t=>(S[t.key]-t.m)/t.s); return ctl(range("수학 점수","m1",S.m1,50,100,1,I(S.m1)+"점","50","100")+range("국어 점수","m2",S.m2,50,100,1,I(S.m2)+"점","50","100"))+`<p>수학 (${I(S.m1)}−70)÷5 = <b>${neg(f1(z[0]))}</b>, 국어 (${I(S.m2)}−80)÷10 = <b>${neg(f1(z[1]))}</b></p><p>${f1(z[0])===f1(z[1])?"두 시험의 자리가 같아요.":`친구들 사이에서는 <b>${z[0]>z[1]?"수학":"국어"}</b>을 더 잘 봤어요.`}</p>`.replace("국어</b>을","국어</b>를"); },
       scene:S=>{ const X=v=>(v-78)*5.4, B=[], L=[]; T.forEach((t,r)=>{ const y=-110+r*190, H=r?58:116; for(let i=0;i<13;i++){ const z=-3+i*.5, w=t.s*2.7-2; B.push({id:`c${r}_${i}`,x:X(t.m+z*t.s)-w/2,y,z:0,w,d:44,h:3+bell(z)*H,tone:(r?"":"acc")+" thin",grow:1}); } const v=S[t.key], z=(v-t.m)/t.s, h=3+(Math.abs(z)<=3.3?bell(z)*H:0); B.push({id:"me"+r,x:X(v)-11,y:y+10,z:h,w:22,d:22,h:34,tone:"sun",...DISC}); L.push({id:"l"+r,x:X(v),y:y+20,z:h+34,dy:-26,text:`${t.n} ${neg(f1(z))}`,tone:"sun"}); });
         return {B,L,V:[[X(50),-110,80],[X(110),80,60],[X(50),120,0]]}; }}
    ]};
})();

/* ═════════ 3. 일부로 전체 알아내기 ═════════ */
const L3=(()=>{
  const N=12, r0=seeded(11), TOWN=Array.from({length:N*N},(_,i)=>{ const d=Math.hypot(i%N,Math.floor(i/N)); return r0()<(d<6?.8:.28)?1:0; }), TRUE=mean(TOWN);
  const W0=Array.from({length:20},(_,v)=>Math.exp(-v/4.5)), POP=W0.map(w=>w/sum(W0)), MU=sum(POP.map((p,v)=>p*v)), SG=Math.sqrt(sum(POP.map((p,v)=>p*(v-MU)**2))), SIZES=[2,10,40];
  const LV=[["80%",1.2816],["95%",1.96],["99%",2.5758]], wait=()=>pickBy(POP), err=n=>1.96*Math.sqrt(.25/n), near=i=>i%N<5&&Math.floor(i/N)<5;
  const fill=S=>{ for(let k=0;k<100;k++) S.avg.push(mean(Array.from({length:SIZES[S.sz]},wait))); }, hits=(S,a)=>a.filter(d=>Math.abs(d)<=LV[S.lv][1]).length;
  const ask=(S,n,ok)=>{ const left=shuffle(TOWN.map((_,i)=>i).filter(i=>ok(i)&&!S.got.includes(i))); S.got.push(...left.slice(0,n)); };
  function town(S,lib){
    const all=S.all, B=TOWN.map((v,i)=>{ const on=S.got.includes(i); return {id:"h"+i,x:-200+(i%N)*34,y:-200+Math.floor(i/N)*34,z:0,w:28,d:28,h:on?30:7,tone:(on||all?(v?"sun":"dark"):"")+" thin"}; });
    if(lib) B.push({id:"lib",x:-262,y:-262,z:0,w:52,d:52,h:70,tone:"acc"},prism("roof",[[-268,70],[-204,70],[-236,96]],{y:-266,t:60,tone:"acc"}));
    return {B,V:[[-262,-262,100]],L:[...(lib?[{id:"li",x:-205,y:-236,z:60,dy:-46,text:"도서관"}]:[]),{id:"y",x:-90,y:210,z:0,dy:30,text:"노랑: 좋아해요",tone:"sun"},{id:"n",x:210,y:-60,z:0,dy:34,text:"검정: 아니에요"}]};
  }
  const est=S=>mean(S.got.map(i=>TOWN[i]));
  return {id:"sample",title:"일부로 전체 알아내기",sub:"몇 명에게만 물어도 전체를 어림할 수 있는 이유와 한계를 실험해요.",legend:"마을과 숫자는 만든 예시이고, 뽑기는 실제로 무작위예요.",
    init:()=>({step:0,got:[],all:0,how:0,sz:1,avg:[],n:400,lv:1,ci:[],seen:[]}), enter:S=>{ S.got=[]; S.all=0; S.avg=[]; S.n=400; S.lv=1; S.how=0; S.seen=[]; S.ci=S.step===3?Array.from({length:20},()=>gauss()):[]; if(S.step===3) S.seen=S.ci.slice(); },
    changed:(S,k)=>{ if(k==="sz") S.avg=[]; if(k==="how") S.got=[]; },
    acts:{ask:S=>{ if(S.got.length>=140) S.got=[]; ask(S,20,()=>true); }, poll:S=>{ if(S.got.length>=20) S.got=[]; ask(S,20,S.how?near:()=>true); },
      draw:S=>{ if(S.avg.length>=5000) S.avg=[]; fill(S); }, flow:S=>{ if(S.avg.length>=5000) return false; fill(S); }, ci:S=>{ S.ci=Array.from({length:20},()=>gauss()); S.seen.push(...S.ci); }},
    goals:[["일부를 고르게 뽑아 어림하기",0],["평균들이 종 모양으로 모이는 것",1],["네 배 모아야 오차가 절반",2],["95%가 맞히는 것은 방법이에요",3],["많이 물어도 틀리는 표본",4]],
    hud:S=>{ const s=S.step; if(s===0||s===4) return [["물어본 사람",S.got.length+"명",0],["좋아하는 비율",S.got.length?pc(est(S)):"–",1],...(S.all||s===4?[["마을 전체",pc(TRUE),0]]:[])]; if(s===1) return [["뽑은 횟수",won(S.avg.length)+"번",0],["평균들의 표준편차",S.avg.length?f2(sd(S.avg)):"–",1]];
      if(s===2) return [["물어본 사람",won(S.n)+"명",0],["오차 범위",`±${f2(err(S.n)*100)}%p`,1]]; return [["이번에 맞힌 구간",`${hits(S,S.ci)} / 20`,1],["지금까지",`${won(S.seen.length)}개 중 ${pc(hits(S,S.seen)/S.seen.length)}`,0]]; },
    steps:[
      {n:"몇 명만 묻기",k:"직접 해보기",h:"국 한 숟갈로 간을 보듯이",
       b:`<p>144명 마을에서 ‘책을 좋아하세요?’를 물어요. <b>무작위로 뽑은 몇 명</b>의 비율로 마을 전체를 어림해요. 뽑힌 일부를 <b>표본</b>이라고 해요.</p>`,
       c:S=>ctl(act("ask",S.got.length>=140?"처음부터 다시 묻기":"20명 더 묻기")+picks("정답","all",["가리기","전체 보기"],S.all))+`<p>${S.got.length?`${S.got.length}명 중 ${pc(est(S))}가 좋아한대요.${S.all?` 실제는 ${pc(TRUE)}라서 <b>${f1(Math.abs(est(S)-TRUE)*100)}%p</b> 차이예요.`:" 더 물으면 이 값이 점점 덜 흔들려요."}`:"누구에게 물을지는 컴퓨터가 무작위로 골라요."}</p>`,
       scene:S=>town(S)},
      {n:"평균의 분포",k:"직접 해보기",h:"많이 뽑아 평균 내면 종 모양이 돼요",legend:"뒤는 손님 한 명씩의 시간, 앞은 표본마다 구한 평균이에요. 가로 한 칸은 1분이에요.",
       b:`<p>손님이 기다린 시간은 짧은 쪽에 몰려 있어요. 하지만 몇 명씩 뽑아 구한 평균들은 달라요. <b>한 번에 많이 뽑을수록</b> 가운데로 모여 종 모양에 가까워져요.</p>`,
       c:S=>ctl(picks("한 번에 뽑는 수","sz",SIZES.map(n=>n+"명"),S.sz)+gap+playBtn("flow","계속 뽑기",160)+act("draw","100번 뽑기",1))+`<p>${S.avg.length?`평균들의 표준편차 ${f2(sd(S.avg))}분. 계산으로는 ${f2(SG)} ÷ √${SIZES[S.sz]} = <b>${f2(SG/Math.sqrt(SIZES[S.sz]))}</b>분이에요.`:"수를 바꿔 가며 앞쪽 산의 너비를 비교해 보세요."}</p>`,
       scene:S=>{ const n=S.avg.length, H=Array(20).fill(0); S.avg.forEach(v=>H[Math.min(19,Math.floor(v+.5))]++); const m=Math.max(1,...H), B=[]; for(let i=0;i<20;i++) B.push({id:"p"+i,x:-230+i*23,y:-120,z:0,w:20,d:40,h:3+POP[i]/POP[0]*90,tone:"dark thin"},{id:"a"+i,x:-230+i*23,y:70,z:0,w:20,d:40,h:n?3+H[i]/m*105:3,tone:"acc thin",grow:1});
         const x=-230+MU*23+10; return {B,W:[{p:[[x,-70,2],[x,130,2]],tone:"sun"}],V:[[-230,70,110],[-230,-120,100]],L:[{id:"m",x,y:132,z:0,dy:30,text:`전체 평균 ${f1(MU)}분`,tone:"sun"},{id:"a",x:130,y:-100,z:10,dy:-44,text:"한 명씩"},{id:"b",x:170,y:90,z:10,dy:-30,text:`${SIZES[S.sz]}명의 평균`}]}; }},
      {n:"오차 범위",k:"직접 해보기",h:"네 배를 물어야 오차가 절반",legend:"작은 블록 하나가 100명이에요. 무작위로 뽑았을 때의 95% 오차 범위예요.",
       b:`<p>찬성이 52%로 나온 조사예요. 오차는 사람 수의 <b>제곱근</b>에 반비례해요. 그래서 정확도를 두 배로 높이려면 네 배를 물어야 해요.</p>`,
       c:S=>{ const e=err(S.n)*100; return ctl(range("물어본 사람","n",S.n,100,3000,100,won(S.n)+"명","100","3,000"))+`<p>실제 찬성은 대략 ${f2(52-e)}~${f2(52+e)}% 사이로 봐요. ${Math.abs(e-2)<.01?"50%에 거의 닿아 있어요. <b>아슬아슬해서 장담하기 어려워요.</b>":e>2?"50%가 이 안에 들어서 <b>과반이라고 말하기 어려워요.</b>":"50%보다 전체가 위에 있어서 <b>과반이라고 볼 만해요.</b>"}</p>`; },
       r:`100명이면 ±9.8%p, 400명이면 ±4.9%p, 1,000명쯤이면 ±3.1%p예요.`,
       scene:S=>{ const n=Math.max(1,I(S.n/100)), e=err(S.n)*100, X=p=>(p-52)*20, B=Array.from({length:n},(_,i)=>({id:"p"+i,x:-130+(i%10)*27,y:-170+Math.floor(i/10)*27,z:0,w:23,d:23,h:20,tone:"acc thin"})); B.push({id:"rail",x:-210,y:30,z:0,w:420,d:60,h:8},{id:"band",x:X(52-e),y:38,z:8,w:e*40,d:44,h:26,tone:"sun"},{id:"mid",x:-3,y:38,z:34,w:6,d:44,h:16,tone:"dark"});
         return {B,W:[{p:[[X(50),28,42],[X(50),92,42],[X(50),92,8]],tone:"bad",over:1}],V:[[-130,-170,20],[140,-90,0],[-210,90,0]],L:[{id:"h",x:X(50)-10,y:96,z:0,dy:34,text:"50%",tone:"bad"},{id:"r",x:150,y:90,z:0,dy:36,text:`±${f1(e)}%p`,tone:"sun"}]}; }},
      {n:"신뢰구간",k:"직접 해보기",h:"95%는 방법이 맞히는 비율이에요",legend:"막대 하나가 조사 한 번의 구간이에요. 빨간 막대는 참값을 놓쳤어요.",
       b:`<p>같은 조사를 20번 하면 구간 20개가 나와요. <b>95% 신뢰구간</b>은 이 방법을 계속 쓰면 약 95%의 구간이 참값(노란 선)을 품는다는 뜻이에요.</p>`,
       c:S=>ctl(picks("신뢰 수준","lv",LV.map(l=>l[0]),S.lv)+gap+act("ci","20번 다시 조사하기"))+`<p>이번에는 ${20-hits(S,S.ci)}개가 놓쳤어요. ${S.lv===2?"확실하게 하려니 구간이 길어져요.":S.lv===0?"구간이 짧은 대신 자주 놓쳐요.":""}</p><p>이미 나온 구간 하나는 맞거나 틀리거나 둘 중 하나예요. ‘참값이 여기 있을 확률이 95%’라는 뜻은 아니에요.</p>`,
       scene:S=>{ const u=38, B=S.ci.map((d,i)=>{ const h=LV[S.lv][1]*u, ok=Math.abs(d)<=LV[S.lv][1]; return {id:"c"+i,x:d*u-h,y:-200+i*20,z:0,w:h*2,d:13,h:9,tone:(ok?"acc":"bad")+" thin"}; }); return {B,W:[{p:[[0,-215,12],[0,205,12]],tone:"sun",over:1}],V:[[-215,0,0],[215,0,0]],L:[{id:"t",x:0,y:205,z:8,dy:30,text:"참값",tone:"sun"}]}; }},
      {n:"치우친 표본",k:"직접 해보기",h:"물어본 곳이 문제예요",
       b:`<p>20명을 마을 전체에서 뽑을 때와 <b>도서관 앞</b>에서만 뽑을 때를 비교해요. 도서관 근처에는 책을 좋아하는 사람이 많이 살아요.</p>`,
       c:S=>ctl(picks("어떻게 뽑을까요?","how",["마을 전체에서","도서관 앞에서"],S.how)+gap+act("poll",S.got.length?"다시 20명 뽑기":"20명 뽑기"))+`<p>${!S.got.length?"두 방법으로 여러 번 뽑아 비교해 보세요.":S.how?`실제는 ${pc(TRUE)}인데 ${pc(est(S))}로 나왔어요. 여러 번 해도 <b>늘 높은 쪽으로</b> 쏠려요.`:`${pc(est(S))}가 나왔어요. 조금씩 흔들리지만 실제 ${pc(TRUE)}의 위아래로 고르게 나와요.`}</p>`,
       r:`치우친 방법으로는 사람을 늘려도 바로잡히지 않아요. 얼마나 많이보다 어떻게 뽑았는지가 먼저예요.`,
       scene:S=>town(S,1)}
    ]};
})();

/* ═════════ 4. 우연일까 아닐까 (순열 검정을 실제로 계산) ═════════ */
const L4=(()=>{
  const DAY=[4,5,5,6,7,6,7,8,8,9], ALL=sum(DAY), diff=ord=>(ALL-2*sum(ord.slice(0,5).map(i=>DAY[i])))/5, OBS=diff([0,1,2,3,4,5,6,7,8,9]);
  const KEYS=Array.from({length:14},(_,i)=>(i*2-13)/5), bin=d=>I((d*5+13)/2), far=d=>Math.abs(d)>=OBS-1e-9;
  const EXACT=(()=>{ const h=Array(14).fill(0); for(let m=0;m<1024;m++){ const a=[]; for(let i=0;i<10;i++) if(m>>i&1) a.push(DAY[i]); if(a.length===5) h[bin((ALL-2*sum(a))/5)]++; } return h; })(), CASES=sum(EXACT), PX=sum(EXACT.filter((_,i)=>far(KEYS[i])))/CASES;
  const HERE=[0,1,2,3,4,5,6,7,8,9], group=(S,k)=>S.ord.slice(k*5,k*5+5).map(i=>DAY[i]), tail=S=>sum(S.h.filter((_,i)=>far(KEYS[i])));
  const any=m=>1-.95**m, zed=S=>S.d/(2*Math.sqrt(2/S.n)), pOf=S=>1-within(Math.min(8,zed(S)));
  // 기준 0.05와 똑같아 보이면 자릿수를 늘려요
  const showP=p=>{ if(p<.001) return "0.001 미만"; let k=3; while(k<7&&+p.toFixed(k)===.05) k++; return p.toFixed(k); };
  function people(S){
    const B=[], L=[]; [0,1].forEach(k=>{ const x0=-262+k*272; B.push({id:"pad"+k,x:x0,y:-40,z:0,w:252,d:80,h:8,tone:k?"":"acc"}); group(S,k).forEach((v,j)=>B.push({id:"d"+S.ord[k*5+j],x:x0+8+j*48,y:-26,z:8,w:42,d:48,h:v*15,face:String(v),fs:26,tone:S.ord[k*5+j]<5?"sun":""})); L.push({id:"g"+k,x:x0+70,y:44,z:0,dy:34,text:`${k?"가짜 약":"새 약"} ${f1(mean(group(S,k)))}일`,tone:k?"":"sun"}); });
    return {B,L,V:[[-262,0,150],[262,0,150]]};
  }
  return {id:"chance",title:"우연일까 아닐까",sub:"새 약의 효과가 우연히도 나올 수 있는지, 이름표를 섞어 직접 세어 봐요.",legend:MADE,
    init:()=>({step:0,ord:HERE.slice(),h:Array(14).fill(0),last:null,m:20,res:[],d:.2,n:100}), enter:S=>{ S.ord=HERE.slice(); S.h=Array(14).fill(0); S.last=null; S.res=[]; S.m=20; S.d=.2; S.n=100; }, changed:(S,k)=>{ if(k==="m") S.res=[]; },
    acts:{mix:S=>{ S.ord=shuffle(HERE); }, back:S=>{ S.ord=HERE.slice(); }, pour:S=>{ if(sum(S.h)>=3000) return false; for(let i=0;i<10;i++){ S.last=diff(shuffle(HERE)); S.h[bin(S.last)]++; } }, pile:S=>{ if(sum(S.h)>=3000) S.h=Array(14).fill(0); for(let i=0;i<500;i++){ S.last=diff(shuffle(HERE)); S.h[bin(S.last)]++; } },
      test:S=>{ S.res=Array.from({length:I(S.m)},()=>Math.random()<.05?1:0); }},
    goals:[["우연도 차이를 만든다는 것",0],["이름표를 섞어 보는 방법",1],["p값 어림하기",2],["p값을 바르게 읽기",3],["여러 번 시험할 때의 함정",4],["뚜렷한 차이와 큰 차이",5]],
    hud:S=>{ const s=S.step, t=sum(S.h); if(s<2) return [["가짜 약 − 새 약",neg(f1(diff(S.ord)))+"일",1],["처음 차이",f1(OBS)+"일",0]]; if(s===2) return [["섞은 횟수",won(t)+"번",0],["2.2일 이상 벌어짐",t?pc(tail(S)/t):"–",1]]; if(s===3) return [["모든 경우",CASES+"가지",0],["p값",`${sum(EXACT.filter((_,i)=>far(KEYS[i])))} / ${CASES} = ${f2(PX)}`,1]];
      if(s===4) return [["우연히 걸린 것",S.res.length?sum(S.res)+"개":"–",1],["하나라도 걸릴 확률",pc(any(I(S.m))),0]]; return [["차이",f1(S.d)+"일",0],["p값",showP(pOf(S)),1]]; },
    steps:[
      {n:"차이가 났다",k:"개념",h:"새 약을 먹은 쪽이 2.2일 빨라요",legend:"기둥 위 숫자가 낫기까지 걸린 날이에요. "+MADE,
       b:`<p>열 명을 무작위로 둘로 나눠 한쪽은 새 약, 다른 쪽은 가짜 약을 먹었어요. 평균은 5.4일과 7.6일이에요.</p><p>약 덕분일까요? 아니면 <b>원래 금방 나을 사람들이 우연히</b> 한쪽에 몰린 걸까요?</p>`,
       scene:people},
      {n:"이름표 섞기",k:"직접 해보기",h:"약이 소용없다고 치고 섞어요",legend:"노란 기둥은 실제로 새 약을 먹은 사람이에요.",
       b:`<p>약이 아무 일도 안 했다면 <b>누가 무슨 약을 먹었든 날수는 같았을</b> 거예요. 그러니 이름표를 섞어도 돼요. 우연만으로 얼마나 벌어지는지 보세요.</p>`,
       c:S=>{ const d=diff(S.ord); return ctl(act("mix","이름표 섞기")+act("back","처음 나눈 대로",1))+`<p>새 약 ${f1(mean(group(S,0)))}일, 가짜 약 ${f1(mean(group(S,1)))}일로 차이는 <b>${f1(Math.abs(d))}일</b>이에요.${d<0?" 이번에는 가짜 약 쪽이 더 빨라요.":""}</p>`; },
       scene:people},
      {n:"수없이 섞기",k:"직접 해보기",h:"2.2일 차이는 얼마나 드물까요?",legend:"가로는 두 평균의 차이예요. 빨간 막대는 어느 쪽으로든 2.2일 이상 벌어진 경우예요.",
       b:`<p>섞을 때마다 나온 차이를 쌓아요. 실제 차이만큼 벌어진 경우가 드물수록 <b>우연이라고 보기 어려워요.</b></p>`,
       c:S=>{ const t=sum(S.h); return ctl(playBtn("pour","계속 섞기",90)+act("pile","500번 한꺼번에",1))+`<p>${t?`${won(t)}번 중 ${won(tail(S))}번, <b>${pc(tail(S)/t)}</b>가 2.2일 이상이었어요.`:"먼저 어느 정도일지 짐작해 보세요."}</p><p>이 비율로 <b>p값</b>을 어림해요. 많이 섞을수록 정확해져요.</p>`; },
       scene:S=>{ const t=sum(S.h), m=Math.max(1,...S.h), B=KEYS.map((k,i)=>({id:"h"+i,x:-230+i*33,y:-30,z:0,w:29,d:54,h:4+(t?S.h[i]/m*150:0),tone:(far(k)?"bad":"acc")+" thin",grow:1})); return {B,V:[[0,0,160]],L:[{id:"z",x:0,y:26,z:0,dy:32,text:"차이 없음",tone:"mute"},{id:"o",x:-230+bin(OBS)*33+14,y:26,z:0,dy:32,text:"실제 2.2일",tone:"bad"}]}; }},
      {n:"p값의 뜻",k:"개념",h:"p값은 약이 안 들을 확률이 아니에요",legend:"열 명을 다섯씩 나누는 252가지를 모두 세었어요. 빨간 칸이 2.2일 이상이에요.",
       b:`<p>p값은 <b>‘약이 소용없다면’</b> 이만큼 또는 더 큰 차이가 나올 확률이에요. 소용없다고 먼저 정해 놓고 구했으니, 약이 소용없을 확률일 수는 없어요.</p><p>크다고 해서 ‘효과가 없다’가 증명된 것도 아니에요. 아직 모른다는 뜻이에요.</p>`,
       scene:()=>{ const B=[]; KEYS.forEach((k,i)=>{ for(let j=0;j<EXACT[i];j++) B.push({id:`e${i}_${j}`,x:-232+i*33+(j%3)*10,y:-34+Math.floor(j/3)%5*11,z:Math.floor(j/15)*11,w:9,d:10,h:9,tone:(far(k)?"bad":"acc")+" thin"}); }); return {B,V:[[0,0,60]],L:[{id:"z",x:0,y:26,z:0,dy:36,text:"차이 없음",tone:"mute"},{id:"o",x:190,y:26,z:0,dy:36,text:"2.2일 이상",tone:"bad"}]}; }},
      {n:"여러 번 시험",k:"직접 해보기",h:"자꾸 시험하면 우연히 걸려요",legend:"효과가 전혀 없는 사탕이라고 정해 놓고 시험해요. 칸마다 5% 확률로 빨개져요.",
       b:`<p>p값이 0.05보다 작으면 ‘효과 있음’이라고 부르기로 해요. 그러면 효과 없는 사탕도 <b>스무 번에 한 번꼴</b>로 걸려요.</p>`,
       c:S=>{ const m=I(S.m); return ctl(range("시험할 색의 수","m",S.m,1,40,1,m+"가지","1","40")+act("test","모두 시험하기"))+`<p>${S.res.length?(sum(S.res)?`<b>${sum(S.res)}가지</b> 색이 걸렸어요. 이것만 발표하면 대단한 발견처럼 보여요.`:"이번에는 하나도 안 걸렸어요. 다시 해 보세요."):`${m}가지를 시험하면 하나라도 걸릴 확률이 ${pc(any(m))}예요.`}</p>`; },
       r:`그래서 시험한 횟수를 모두 밝히고, 다른 사람이 다시 해 보는 일이 중요해요.`,
       scene:S=>{ const m=I(S.m), B=Array.from({length:m},(_,i)=>({id:"c"+i,x:-220+(i%8)*42,y:-110+Math.floor(i/8)*46,z:0,w:32,d:32,h:S.res[i]?38:14,tone:S.res[i]?"bad":S.res.length?"":"acc",...DISC})); B.push({id:"pg",x:170,y:-60,z:0,w:60,d:60,h:140,tone:"ghost"},{id:"pr",x:170,y:-60,z:0,w:60,d:60,h:Math.max(2,any(m)*140),tone:"sun",grow:1});
         return {B,V:[[-220,-110,20],[-220,120,0]],L:[{id:"p",x:200,y:0,z:0,dy:36,text:`확률 ${pc(any(m))}`,tone:"sun"}]}; }},
      {n:"크기와 확실함",k:"직접 해보기",h:"우연이 아니어도 작을 수 있어요",legend:"표준편차 2일인 정규분포로 어림한 p값이에요.",
       b:`<p>p값은 <b>차이의 크기</b>가 아니에요. 아주 작은 차이도 사람을 많이 모으면 p값이 작아져요. 둘을 따로 움직여 보세요.</p>`,
       c:S=>{ const p=pOf(S); return ctl(range("빨리 낫는 정도","d",S.d,.1,2,.1,f1(S.d)+"일","0.1일","2일")+range("한쪽 사람 수","n",S.n,10,5000,10,won(S.n)+"명","10","5,000"))+`<p>${p<.05?(S.d<.5?"우연이라고 보기 어렵지만, 겨우 <b>"+f1(S.d)+"일</b> 빨라질 뿐이에요.":"차이도 크고 우연이라고 보기도 어려워요."):(S.d>=1?"차이는 커 보여도 사람이 적어서 우연일 수 있어요.":"이 정도 차이는 우연히도 흔히 나와요.")}</p>`; },
       scene:S=>{ const p=pOf(S), u=20, B=[{id:"t0",x:-210,y:-110,z:0,w:80,d:70,h:7*u},{id:"t1",x:-90,y:-110,z:0,w:80,d:70,h:(7-S.d)*u,tone:"sun"},{id:"rail",x:-210,y:60,z:0,w:420,d:56,h:8},{id:"pv",x:-206,y:66,z:8,w:Math.max(3,p*412),d:44,h:26,tone:p<.05?"sun":"dark",grow:1}];
         return {B,W:[{p:[[-206+.05*412,56,40],[-206+.05*412,118,40],[-206+.05*412,118,4]],tone:"bad",over:1}],V:[[210,-40,60]],L:[above(B[0],"가짜 약 7일"),{id:"b",x:30,y:-40,z:60,dy:0,text:`새 약 ${f1(7-S.d)}일`,tone:"sun"},{id:"c",x:-180,y:124,z:0,dy:34,text:"기준 0.05",tone:"bad"},{id:"p",x:130,y:116,z:0,dy:36,text:`p값 ${showP(p)}`}]}; }}
    ]};
})();

/* ═════════ 5. 상관과 원인 ═════════ */
const L5=(()=>{
  const TEMP=[18,20,21,23,24,26,27,29,30,32,33,35], ICE=[22,20,31,28,39,36,48,45,58,55,66,70];
  const RX=Array.from({length:20},(_,i)=>(i-9.5)/5.766), RE=(()=>{ const r=seeded(5), e=RX.map(()=>gauss(r)), m=mean(e), a=e.map(v=>v-m), b=sum(a.map((v,i)=>v*RX[i]))/sum(RX.map(v=>v*v)), q=a.map((v,i)=>v-b*RX[i]), s=sd(q); return q.map(v=>v/s); })(), RS=sd(RX);
  const HOUR=[1,2,3,4,5,6,7,8], SCORE=[58,57,66,64,74,70,81,82], FIT=(()=>{ const mx=mean(HOUR), my=mean(SCORE), a=sum(HOUR.map((x,i)=>(x-mx)*(SCORE[i]-my)))/sum(HOUR.map(x=>(x-mx)**2)); return [a,my-a*mx]; })();
  const AX=[10,8,13,9,11,14,6,4,12,7,5], ANS=[[AX,[8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68]],[AX,[9.14,8.14,8.74,8.77,9.26,8.1,6.13,3.1,9.13,7.26,4.74]],[AX,[7.46,6.77,12.74,7.11,7.81,8.84,6.08,5.39,8.15,6.42,5.73]],[[8,8,8,8,8,8,8,19,8,8,8],[6.58,5.76,7.71,8.84,8.47,7.04,5.25,12.5,5.56,7.91,6.89]]];
  const ANT=["점들이 비스듬한 띠를 이뤄요. 직선으로 말해도 괜찮은 모양이에요.","사실은 매끈한 곡선이에요. 직선으로 말하면 틀려요.","한 점만 빼면 모두 곧은 줄에 있어요.","세로로 선 점들뿐이에요. 멀리 있는 한 점이 상관을 만들었어요."];
  const DAYS=(()=>{ const r=seeded(72); return [17,24,31].flatMap((t,g)=>Array.from({length:14},()=>{ const T=t+r()*2; return {g,T,x:3*(T-15)+gauss(r)*5+12,y:.55*(T-15)+gauss(r)*1.3+3}; })); })(), GN=["선선한 날","따뜻한 날","더운 날"];
  const inG=S=>S.g?DAYS.filter(d=>d.g===S.g-1):DAYS, rice=S=>[...ICE.slice(0,11),S.ice], ly=S=>RX.map((x,i)=>S.r*x/RS+Math.sqrt(Math.max(0,1-S.r*S.r))*RE[i]);
  const sse=S=>sum(HOUR.map((x,i)=>(SCORE[i]-S.a*x-S.b)**2)), BEST=sum(HOUR.map((x,i)=>(SCORE[i]-FIT[0]*x-FIT[1])**2));
  // 세운 판 위의 산점도
  const BW=270, BH=290, boardB=()=>({id:"board",x:-BW/2,y:-40,z:0,w:BW,d:14,h:BH+16}), lines=()=>[1,2,3].flatMap(i=>[{p:[[-BW/2+6,-25,i*76],[BW/2-6,-25,i*76]],tone:"mute",over:1},{p:[[-BW/2+i*BW/4,-25,6],[-BW/2+i*BW/4,-25,BH+10]],tone:"mute",over:1}]), at=(x,y,[x0,x1],[y0,y1])=>[-BW/2+18+(x-x0)/(x1-x0)*(BW-36),18+(y-y0)/(y1-y0)*(BH-26)];
  const dot=(id,[x,z],tone="acc",o={})=>({id,x:x-9,y:-26,z:z-9,w:18,d:14,h:18,tone,...COIN,...o});
  const axes=(a,b)=>[{id:"ax",x:30,y:-20,z:0,dy:36,text:a+" →",tone:"mute"},{id:"ay",x:-BW/2,y:-26,z:BH+16,dy:-22,text:"↑ "+b,tone:"mute"}];
  const say=r=>Math.abs(r)<.3?"거의 관계가 없어 보여요":Math.abs(r)<.7?"느슨한 관계가 있어요":"뚜렷한 관계가 있어요";
  const GRP=["모임에 든 사람","안 든 사람"], split=S=>{ S.who=Array.from({length:40},(_,i)=>{ const fit=i<20; return S.how?null:(Math.random()<(fit?.8:.25)?0:1); }); if(S.how){ const o=shuffle(S.who.map((_,i)=>i)); o.forEach((k,i)=>S.who[k]=i<20?0:1); } };
  const share=(S,g)=>{ const a=S.who.map((v,i)=>[v,i]).filter(q=>q[0]===g); return a.length?a.filter(q=>q[1]<20).length/a.length:0; }, health=p=>60+20*p;
  return {id:"cause",title:"상관과 원인",sub:"함께 움직이는 두 숫자를 재고, 그것이 원인인지 따져 봐요.",legend:MADE,
    init:()=>({step:0,ice:70,r:.8,a:1,b:58,q:0,g:0,how:0,who:null}), enter:S=>{ S.ice=70; S.r=.8; S.a=1; S.b=58; S.g=0; S.how=0; S.who=null; }, changed:(S,k)=>{ if(k==="how") S.who=null; },
    acts:{best:S=>{ [S.a,S.b]=FIT; }, split},
    goals:[["산점도로 관계 보기",0],["상관계수 −1에서 1까지",1],["가장 잘 맞는 선 긋기",2],["숫자만 보면 놓치는 것",3],["숨은 원인 찾기",4],["무작위로 나누는 까닭",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["상관계수",neg(f2(corr(TEMP,rice(S)))),1]]; if(s===1) return [["상관계수",neg(f2(corr(RX,ly(S)))),1]]; if(s===2) return [["빗나간 네모의 합",won(sse(S)),1],["가장 작은 합",won(BEST),0]]; if(s===3){ const [x,y]=ANS[S.q]; return [["상관계수",f2(corr(x,y)),1],["세로 평균",f1(mean(y)),0]]; }
      if(s===4){ const d=inG(S); return [["본 날",d.length+"일",0],["상관계수",neg(f2(corr(d.map(q=>q.x),d.map(q=>q.y)))),1]]; } return S.who?[0,1].map(g=>[GRP[g],`건강 ${f1(health(share(S,g)))}점`,1]):[["사람","40명",0]]; },
    steps:[
      {n:"산점도",k:"직접 해보기",h:"하루를 점 하나로 찍어요",
       b:`<p>기온과 아이스크림 판매량을 날마다 점으로 찍었어요. 점들이 <b>오른쪽 위로</b> 올라가면 함께 커지는 관계예요.</p>`,
       c:S=>{ const r=corr(TEMP,rice(S)); return ctl(range("35도인 날의 판매량","ice",S.ice,0,80,1,I(S.ice)+"개","0","80"))+`<p>상관계수는 <b>${neg(f2(r))}</b>로 ${say(r)}.${S.ice<25?" 별난 하루가 숫자를 크게 떨어뜨렸어요.":" 노란 점 하나를 아래로 내려 보세요."}</p>`; },
       scene:S=>({B:[boardB(),...rice(S).map((v,i)=>dot("p"+i,at(TEMP[i],v,[16,37],[0,80]),i===11?"sun":"acc"))],W:lines(),L:axes("기온","판매량")})},
      {n:"상관계수",k:"직접 해보기",h:"−1부터 1까지의 숫자예요",
       b:`<p>가로가 클 때 세로도 크면 더하기, 반대면 빼기로 모아 <b>−1에서 1 사이</b>로 맞춘 숫자예요. 0이면 직선 관계가 없어요.</p>`,
       c:S=>ctl(range("상관계수","r",S.r,-1,1,.1,neg(f1(S.r)),"−1","1"))+`<p>${S.r>.95?"모든 점이 오른쪽 위로 가는 한 줄에 있어요.":S.r<-.95?"모든 점이 오른쪽 아래로 가는 한 줄에 있어요.":`${say(S.r)}.${Math.abs(S.r)<.3?"":S.r>0?" 한쪽이 크면 다른 쪽도 큰 편이에요.":" 한쪽이 크면 다른 쪽은 작은 편이에요."}`}</p><p>부호는 방향, 크기는 한 줄에 얼마나 모였는지를 알려 줘요.</p>`,
       scene:S=>({B:[boardB(),...ly(S).map((v,i)=>dot("p"+i,at(RX[i],v,[-1.8,1.8],[-2.9,2.9]),(RX[i]>0)===(v>0)?"acc":"sun"))],W:[{p:[[0,-25,18],[0,-25,BH+8]],tone:"mute",over:1},{p:[[-BW/2+10,-25,18+(BH-26)/2],[BW/2-10,-25,18+(BH-26)/2]],tone:"mute",over:1}],L:axes("가로 값","세로 값")}),legend:"색 점은 두 값이 같은 쪽, 노란 점은 서로 반대쪽이에요."},
      {n:"선 긋기",k:"직접 해보기",h:"빗나간 네모를 가장 작게",
       b:`<p>점마다 선까지의 세로 거리를 제곱해 모두 더해요. 그 합이 <b>가장 작은 선</b>이 회귀선이에요.</p>`,
       c:S=>ctl(range("기울기","a",S.a,0,5,.1,f1(S.a)+"점","0","5")+range("시작 높이","b",S.b,46,60,1,f1(S.b)+"점","46","60")+act("best","가장 좋은 선 찾기"))+`<p>합 ${won(sse(S))} ${sse(S)-BEST<1e-6?"· 더 줄일 수 없어요!":sse(S)<BEST*1.02?"· 거의 다 왔어요.":"· 줄여 보세요."} 이 선은 1시간마다 ${f1(S.a)}점씩 올라요.</p>`,
       scene:S=>{ const q=(x,y)=>at(x,y,[0,9],[45,103]), end=8.6, B=[boardB(),...HOUR.map((x,i)=>dot("p"+i,q(x,SCORE[i])))], A=q(.4,S.a*.4+S.b), Z=q(end,S.a*end+S.b); B.push(rod("ln",A,Z,{width:5,y:-26,t:6,tone:"sun thin"})); return {B,W:[...lines(),...HOUR.map((x,i)=>{ const a=q(x,SCORE[i]), b=q(x,S.a*x+S.b); return {p:[[a[0],-11,a[1]],[a[0],-11,b[1]]],tone:"bad",over:1}; })],L:axes("공부 시간","점수")}; }},
      {n:"네 그림",k:"직접 해보기",h:"숫자는 같은데 그림은 달라요",legend:"통계학자 앤스컴이 1973년에 만든 유명한 네 자료예요.",
       b:`<p>네 자료는 평균도, 상관계수도, 회귀선도 <b>거의 똑같아요.</b> 숫자만 봤다면 같은 자료라고 생각했을 거예요.</p>`,
       c:S=>{ const [x,y]=ANS[S.q]; return ctl(picks("자료","q",["첫째","둘째","셋째","넷째"],S.q))+`<p>가로 평균 ${f1(mean(x))}, 세로 평균 ${f1(mean(y))}, 상관계수 ${f2(corr(x,y))}</p><p>${ANT[S.q]}</p>`; },
       scene:S=>{ const [x,y]=ANS[S.q], q=(a,b)=>at(a,b,[3,20],[2,14]); return {B:[boardB(),...x.map((v,i)=>dot("p"+i,q(v,y[i]))),rod("ln",q(3.4,3+.5*3.4),q(19.6,3+.5*19.6),{width:4,y:-40+14.5,t:3,tone:"sun thin"})],W:lines(),L:axes("가로 값","세로 값")}; }},
      {n:"숨은 원인",k:"직접 해보기",h:"아이스크림이 사고를 부를까요?",legend:"점 하나가 하루예요. 흰 점은 선선한 날, 색 점은 따뜻한 날, 노란 점은 더운 날이에요.",
       b:`<p>아이스크림이 많이 팔린 날에 물놀이 사고도 많았어요. 둘 다 <b>더운 날</b>에 늘어나기 때문이에요. 기온이 비슷한 날끼리만 보세요.</p>`,
       c:S=>{ const d=inG(S), r=corr(d.map(q=>q.x),d.map(q=>q.y)); return ctl(picks("어떤 날을 볼까요?","g",["모든 날",...GN],S.g))+`<p>상관계수 <b>${neg(f2(r))}</b>. ${S.g?"기온이 비슷한 날끼리 보니 관계가 거의 사라졌어요.":"뚜렷한 관계예요. 하지만 아이스크림 판매를 막아도 사고는 줄지 않아요."}</p>`; },
       scene:S=>({B:[boardB(),...DAYS.map((d,i)=>{ const on=!S.g||d.g===S.g-1; return dot("d"+i,at(d.x,d.y,[0,78],[0,17]),(on?["","acc","sun"][d.g]:"ghost")+" thin"); })],W:lines(),L:axes("아이스크림","물놀이 사고")})},
      {n:"무작위 나누기",k:"직접 해보기",h:"원인을 알려면 무작위로 나눠요",legend:"노란 사람은 평소 운동을 해요. 운동하면 80점, 아니면 60점이고 약은 아무 효과가 없다고 정했어요.",
       b:`<p>영양제 모임에 든 사람이 더 건강해 보여요. 영양제 덕분일까요? <b>누가 모임에 들었는지</b> 보세요.</p>`,
       c:S=>{ const d=S.who&&health(share(S,0))-health(share(S,1)); return ctl(picks("어떻게 나눌까요?","how",["원하는 사람이","무작위로"],S.how)+gap+act("split","40명 나누기"))+`<p>${!S.who?"효과 없는 영양제인데도 차이가 날까요?":S.how?`차이가 ${f1(Math.abs(d))}점이에요. ${Math.abs(d)<4?"운동하는 사람이 양쪽에 비슷하게 들어갔어요.":"이번엔 우연히 한쪽에 조금 쏠렸어요."} 어느 쪽으로 쏠릴지는 나눌 때마다 우연이에요.`:`건강이 ${f1(Math.abs(d))}점이나 차이 나요. <b>원래 운동하던 사람</b>이 더 많이 신청했기 때문이에요.`}</p>`; },
       r:`무작위로 나누면 우리가 모르는 차이까지 양쪽에 고르게 섞여요. 사람이 많을수록 더 고르게 돼요.`,
       scene:S=>{ const n=[0,0], B=[{id:"g0",x:-250,y:-110,z:0,w:236,d:210,h:8},{id:"g1",x:14,y:-110,z:0,w:236,d:210,h:8}], body=circleP(12); if(S.who) S.who.forEach((g,i)=>{ const k=n[g]++; B.push({id:"m"+i,x:-242+g*264+(k%7)*33,y:-102+Math.floor(k/7)*34,z:8,w:24,d:24,h:34,axis:"z",p:body,tone:(i<20?"sun":"dark")+" thin"}); }); else for(let i=0;i<40;i++) B.push({id:"m"+i,x:-190+(i%10)*38,y:130+Math.floor(i/10)*30,z:0,w:24,d:24,h:34,axis:"z",p:body,tone:(i<20?"sun":"dark")+" thin"});
         return {B,V:[[0,240,0]],L:[0,1].map(g=>({id:"l"+g,x:-132+g*264,y:-110,z:42,dy:-52,text:GRP[g]}))}; }}
    ]};
})();

startApp("stats",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
