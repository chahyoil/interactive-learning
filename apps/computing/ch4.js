"use strict";
/* ═════════ 4장 저장 프로그램에서 책상 위까지 ═════════ */

/* 새 부품 세 개: 진공관, 트랜지스터, 플로피 디스크 */
ART.computing4Tube=(w,d,h,o)=>{
  const st=o.st||"ok", on=!!o.lit&&st!=="off"&&st!=="bad", r=Math.min(w,d)/2-4, x=w/2, y=d/2;
  const glass=on?["#fff3c2","#ffd86b","#f0b13a"]:st==="bad"?["#d9d2cc","#b3a79c","#8f8377"]:["#e8f2fc","#bcd6ee","#93b6d6"];
  let s=on?disc(x,y,0,r*1.35,"rgba(255,196,77,.35)",'class="n led l1"'):"";
  s+=cyl(x,y,0,r,h*.16,MAT.navy)+cyl(x,y,h*.16,r*.86,h*.7,glass)+cyl(x,y,h*.86,r*.58,h*.1,glass);
  s+=cube(x-r*.3,y-r*.06,h*.28,r*.6,r*.12,h*.46,on?MAT.sun:MAT.steel);
  s+=line([[x,y+r*.12,h*.3],[x,y+r*.12,h*.7]],on?"#ff7a2e":"#7d8a9c",on?3.4:2.6);
  if(st==="bad") s+=ico("x","S",x,y,h*.5,36,"#c0392b",4.2);
  return s; };
SIZE.computing4Tube=[56,56,116];
ART.computing4Trans=(w,d,h,o)=>{
  const on=!!o.lit&&o.st!=="off", r=Math.min(w,d)*.34, x=w/2, y=d/2, body=on?MAT.sun:["#5a6578","#323c4e","#1f2735"];
  let s=on?disc(x,y,0,r*1.7,"rgba(255,196,77,.3)",'class="n led l1"'):"";
  for(let i=-1;i<=1;i++) s+=cube(x+i*r*.62-1.5,y-1.5,0,3,3,h*.42,MAT.steel);
  s+=cyl(x,y,h*.38,r,h*.62,body);
  if(o.text) s+=word(o.text,"T",x,y,h,o.fs||14,on?"#1c2940":"#fff");
  return s; };
SIZE.computing4Trans=[56,56,64];
ART.computing4Floppy=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT[o.m||"navy"]);
  if(o.kind==="3") s+=onT(w*.22,0,w*.52,d*.36,h,"#cfd8e3")+onT(w*.5,d*.06,w*.14,d*.24,h,"#2a3550")+onT(w*.14,d*.5,w*.72,d*.42,h,"#ffffff")+[0,1,2].map(i=>onT(w*.2,d*(.58+i*.1),w*(i===2?.3:.56),d*.04,h,i?"#9fb1c6":"var(--acc)")).join("");
  else s+=disc(w/2,d*.46,h,Math.min(w,d)*.2,"#161d2e",NOL)+disc(w/2,d*.46,h,Math.min(w,d)*.07,"#e7ecf2",NOL)+onT(w*.34,d*.82,w*.32,d*.07,h,"#161d2e")+onT(w*.1,d*.08,w*.22,d*.1,h,"#ffffff");
  return s; };
SIZE.computing4Floppy=[96,96,8];

const TUBEMACH=(()=>{
  const N=18000, Z3=.8, EN=5000, PCT=[.0005,.001,.003,.01,.03], JOB=[[0,1,2,3],[1,0,2,3],[1,0,3,2]], JN=["일 A","일 B","일 C"];
  const dur=v=>v>=86400?num1(v/86400)+"일":v>=3600?num1(v/3600)+"시간":v>=60?num1(v/60)+"분":v>=1?num1(v)+"초":String(Math.round(v*100)/100)+"초";
  const fail=memo(pi=>{ const r=rng(7), m=N*PCT[pi]/100; return seq(30,()=>poisson(r,m)); });
  const tube=(id,x,y,o={})=>part("computing4Tube",id,x,y,o);
  return {id:"tube-computer",title:"진공관 컴퓨터",sub:"켜졌다 꺼지는 유리 스위치 1만 8천 개가 방 하나를 채웠어요.",legend:EX,key:"진공관 에니악 ENIAC 릴레이 고장 배선 1945",
    init:()=>({step:0,on:0,cnt:1000,pi:2,nt:18000,w:[0,1,2,3],job:0,moved:0}), enter:S=>{ S.w=[0,1,2,3]; S.job=0; S.moved=0; },
    acts:{fix:S=>{ const t=JOB[S.job], i=S.w.findIndex((v,k)=>v!==t[k]); if(i<0) return false; S.w[i]=t[i]; S.moved++; }},
    goals:[["진공관은 켜짐·꺼짐 스위치",0],["릴레이보다 빠른 정도",1],["에니악의 크기",2],["진공관이 나갈 확률",3],["늘어나는 공간과 열",4],["배선을 바꿔 일 바꾸기",5],["더 작게 하려는 이유",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["입력",S.on?"1 (켜짐)":"0 (꺼짐)",0],["전류",S.on?"흘러요":"막혀요",1]];
      if(s===1) return [["릴레이(Z3)",dur(S.cnt*Z3),0],["에니악",dur(S.cnt/EN),1]];
      if(s===2) return [["진공관","약 1만 8천 개",0],["완성","1945년",0]];
      if(s===3){ const m=N*PCT[S.pi]/100, f=fail(S.pi); return [["하루 평균 고장",num1(m)+"개",0],["고장 난 날",f.filter(Boolean).length+"일 / 30일",1]]; }
      if(s===4) return [["진공관",num(S.nt)+"개",0],["전기",num1(S.nt*150/N)+"kW",1]];
      if(s===5){ const d=S.w.filter((v,k)=>v!==JOB[S.job][k]).length; return [["다른 전선",d+"개",1],["옮긴 횟수",S.moved+"번",0]]; }
      return [["문제","열, 크기, 고장",1]]; },
    steps:[
      {n:"유리 스위치",k:"직접 해보기",h:"진공관은 전기로 켜지는 스위치",
       b:`<p>유리관 속을 비우고 열선을 달구면 전자가 튀어나와요. 작은 전기 신호로 이 흐름을 열고 닫는 <b>진공관</b>은 스위치예요.</p>`,
       c:S=>ctl(picks("입력 신호","on",["꺼짐 (0)","켜짐 (1)"],S.on))+`<p>${S.on?"신호가 들어오자 전자가 건너가서 <b>전류가 흘러요.</b> 켜짐은 1이에요.":"신호가 없으면 전자가 건너가지 못해 <b>전류가 막혀요.</b> 꺼짐은 0이에요."}</p>`,
       r:`켜짐과 꺼짐을 0과 1로 보면, 스위치 하나가 숫자 한 자리를 나타내요.`,
       scene:S=>{ const a=part("breaker","sw",-250,0,{open:S.on?0:1}), t=tube("tb",-30,0,{lit:S.on}), m=part("monitor","out",190,0,S.on?{icon:"bolt",c:"#ffd24d"}:{});
         return {B:[a,t,m],L:[under(a,"입력 신호"),above(t,S.on?"전류가 흘러요":"전류가 막혀요",{tone:S.on?"sun":"mute"}),under(m,S.on?"출력 1":"출력 0")],W:[{...link(a,t),tone:S.on?"road":"cut",flow:S.on?go2(1.6):null},{...link(t,m),tone:S.on?"road":"cut",flow:S.on?go2(1.6):null}]}; }},
      {n:"릴레이와 겨루기",k:"직접 해보기",h:"움직이는 부품이 없어 빨라요",legend:"Z3 덧셈 약 0.8초, 에니악 초당 약 5,000번으로 알려진 값을 써서 계산했어요.",
       b:`<p>릴레이는 쇳조각이 딸깍 움직여야 해서 느려요. 진공관은 전자만 달려요. 덧셈을 여러 번 시키면 시간이 얼마나 다를까요?</p>`,
       c:S=>ctl(pickN("덧셈 횟수","cnt",[100,1000,10000,100000],S.cnt,"번"))+`<p>릴레이 기계(Z3)는 <b>${dur(S.cnt*Z3)}</b> 걸리고, 에니악은 <b>${dur(S.cnt/EN)}</b> 걸려요. 약 ${num(Z3*EN)}배 빨라요.</p>`,
       r:`초당 5,000번이면 한 번에 0.2ms예요. 같은 일을 사람이 연필로 하면 훨씬 오래 걸려요.`,
       scene:S=>{ const hs=t=>Math.max(8,22*(Math.log10(t)+3.2)), a=part("bar","z3",-110,0,{w:76,d:66,h:hs(S.cnt*Z3),m:"violet",grow:1}), b=part("bar","en",110,0,{w:76,d:66,h:hs(S.cnt/EN),m:"sun",grow:1});
         return {B:[a,b],L:[under(a,"릴레이 기계"),under(b,"에니악"),above(a,dur(S.cnt*Z3),{tone:"mute"}),above(b,dur(S.cnt/EN),{tone:"sun"}),{id:"sc",x:0,y:100,z:0,dy:10,text:"막대는 10배씩 커지는 눈금",tone:"mute"}],V:[[0,0,200]]}; }},
      {n:"에니악",k:"개념",h:"방 하나를 채운 계산 기계",
       b:`<p>1945년에 완성된 <b>에니악(ENIAC)</b>은 진공관이 약 1만 8천 개였어요. 사람보다 큰 상자들이 방 하나를 빙 둘렀어요.</p>`,
       r:`무게는 약 27톤, 바닥은 약 170㎡(교실 두세 개쯤)로 알려져 있어요.`,
       scene:()=>{ const cab=seq(10,i=>part("server","cb"+i,-200+(i%5)*100,i<5?-120:120,{w:62,d:52,h:122,n:5,m:"navy"})), p=part("person","me",0,0,{h:56,m:"sun"});
         return {B:[...cab,p],L:[above(cab[0],"진공관 약 1만 8천 개",{tone:"sun"}),under(p,"사람 키와 견줘 봐요"),under(cab[9],"에니악")]}; }},
      {n:"불이 나가면",k:"직접 해보기",h:"하나만 나가도 기계가 멈춰요",legend:SIM,
       b:`<p>진공관은 전구처럼 쓸수록 닳아요. 관이 1만 8천 개면 하루에 몇 개가 나갈까요? 한 달 동안 모의실험해 봐요.</p>`,
       c:S=>{ const p=PCT[S.pi]/100, m=N*p, one=1-Math.pow(1-p,N), f=fail(S.pi); return ctl(range("관 하나가 하루에 고장 날 확률","pi",S.pi,0,4,1,PCT[S.pi]+"%","낮음","높음"))+`<p>하루 평균 <b>${num1(m)}개</b>가 나가요. 하루에 하나라도 나갈 확률은 <b>${pct(one)}</b>이고, 이번 한 달은 <b>${f.filter(Boolean).length}일</b> 고장이 났어요.</p>`; },
       r:`에니악은 고장이 잦았지만, 전원을 자주 껐다 켜지 않는 식으로 줄였다고 알려져 있어요.`,
       scene:S=>{ const f=fail(S.pi), B=chart(f,{sp:20,w:15,d:40,unit:26,id:"dy",lag:10,tone:i=>f[i]?"bad":"acc"}), mx=Math.max(...f), at=Math.max(0,f.indexOf(mx));
         return {B,L:[above(B[at],mx?`${mx}개 고장`:"한 달 내내 멀쩡",{tone:mx?"bad":"ok"}),under(B[0],"1일"),under(B[29],"30일")],V:[[0,0,200]]}; }},
      {n:"방과 열",k:"직접 해보기",h:"관이 늘면 공간도 열도 늘어요",legend:"에니악의 값(약 1만 8천 개, 170㎡, 150kW)을 비례로 나눈 어림값이에요.",
       b:`<p>진공관이 늘면 상자도, 전기도, 열도 같이 늘어요. 에니악의 값을 나눠서 관 수에 따른 크기를 어림해 봐요.</p>`,
       c:S=>{ const area=S.nt*167/N, kw=S.nt*150/N; return ctl(range("진공관 수","nt",S.nt,1000,18000,1000,num(S.nt)+"개","1천 개","1만 8천 개"))+`<p>바닥은 <b>${num1(area)}㎡</b>, 전기는 <b>${num1(kw)}kW</b>예요. 전기난로(1kW) ${num1(kw)}대를 켠 것만큼 열이 나요.</p>`; },
       r:`쓴 전기는 거의 열이 돼요. 그래서 큰 송풍기로 식히는 일도 큰 문제였어요.`,
       scene:S=>{ const area=S.nt*167/N, pw=Math.round(60+Math.sqrt(area)*10), c=Math.ceil(S.nt/1500), cols=Math.min(4,c), rows=Math.ceil(c/cols), pad=part("pad","fl",-70,0,{w:pw,d:pw,h:6}),
           cab=seq(c,i=>part("server","cb"+i,-70+((i%cols)-(cols-1)/2)*40,((Math.floor(i/cols))-(rows-1)/2)*38,{w:30,d:26,h:64,n:3,m:"navy",z:6,st:S.nt>12000?"busy":"ok"})), p=part("person","me",-70+pw/2+70,40,{h:52,m:"sun"});
         return {B:[pad,...cab,p],L:[under(pad,`바닥 ${num1(area)}㎡`),under(p,"사람"),above(cab[0],`진공관 ${num(S.nt)}개`,{tone:"sun"})],V:[[-175,-100,0],[190,100,110]]}; }},
      {n:"배선 바꾸기",k:"직접 해보기",h:"새 일을 시키려면 전선을 옮겨요",legend:"전선 4개짜리 작은 배선판으로 단순하게 만든 모형이에요.",
       b:`<p>에니악은 일을 바꿀 때마다 전선을 뽑아 다시 꽂고 스위치를 돌렸어요. 일을 고른 뒤 전선을 하나씩 옮겨 보세요.</p>`,
       c:S=>{ const d=S.w.filter((v,k)=>v!==JOB[S.job][k]).length; return ctl(picks("시킬 일","job",JN,S.job)+GAP+act("fix","전선 하나 옮기기"))+`<p>${d?`전선 <b>${d}개</b>를 더 옮겨야 해요. 지금까지 ${S.moved}번 옮겼어요.`:`이 일에 맞게 배선이 <b>끝났어요.</b> 지금까지 ${S.moved}번 옮겼어요. 다른 일을 골라 보세요.`}</p>`; },
       r:`진짜 에니악은 전선과 스위치가 수없이 많아서, 새 문제에 맞게 바꾸는 데 며칠이 걸리기도 했어요.`,
       scene:S=>{ const Y=[-120,-40,40,120], pad=part("pad","pn",2,0,{w:300,d:330,h:8}), L=Y.map((y,i)=>({id:"l"+i,x:-130,y:y-22,z:8,w:44,d:44,h:26,face:String(i+1),fs:22,tone:"dark"})), R=Y.map((y,i)=>({id:"r"+i,x:90,y:y-22,z:8,w:44,d:44,h:26,face:"가나다라"[i],fs:22,tone:"dark"})), t=JOB[S.job];
         const W=Y.map((y,i)=>({p:[[-84,y,38],[88,Y[S.w[i]],38]],tone:S.w[i]===t[i]?"acc":"sun",over:1})), d=S.w.filter((v,k)=>v!==t[k]).length;
         return {B:[pad,...L,...R],W,L:[above(pad,"배선판"),{id:"df",x:2,y:190,z:0,dy:14,text:d?`다른 전선 ${d}개`:"배선 끝",tone:d?"sun":"ok"}],V:[[2,-190,0],[2,200,40]]}; }},
      {n:"더 작게",k:"개념",h:"작고 차갑고 오래가는 스위치가 필요해요",
       b:`<p>진공관은 크고, 뜨겁고, 자꾸 나가요. 컴퓨터가 쓸 만해지려면 같은 일을 하는 <b>더 작은 스위치</b>가 필요했어요.</p>`,
       r:`그 답이 1947년에 나온 트랜지스터예요. 다음 레슨에서 만나요.`,
       scene:()=>{ const a=tube("tb",-130,0,{lit:1,w:80,d:80,h:160}), b=part("computing4Trans","tr",130,0,{lit:1,w:44,d:44,h:50}); return {B:[a,b],L:[under(a,"크고 뜨거운 진공관",{tone:"bad"}),under(b,"작은 스위치",{tone:"ok"})],W:[{...link(a,b),arrow:1,flow:go2(2)}]}; }}
    ]};
})();

const STOREDPROG=(()=>{
  const OPN=["멈춤","가져오기","더하기","빼기","넣기","0이 아니면 가기"];
  const PROGS=[{name:"5 + 3",mem:[17,28,49,0,0,0,0,5,3,0],end:m=>`5 + 3의 답 ${m[9]}를 9번 칸에 적고 멈췄어요.`},{name:"9 − 4",mem:[17,38,49,0,0,0,0,9,4,0],end:m=>`9 − 4의 답 ${m[9]}를 9번 칸에 적고 멈췄어요.`},{name:"3부터 세기",mem:[17,38,51,0,0,0,0,3,1,0],end:()=>`A가 3에서 0이 될 때까지 같은 두 줄을 되풀이하고 멈췄어요.`}];
  const EV=[["1945","폰 노이만의 보고서","프로그램을 메모리에 넣자는 생각이 글로 널리 퍼졌어요. 에드박(EDVAC) 설계 이야기예요."],["1948","맨체스터 베이비","영국 맨체스터에서 저장된 프로그램을 처음 돌린 기계 중 하나로 알려져 있어요."],["1949","에드삭","영국 케임브리지의 에드삭이 쓸모 있는 계산을 돌린 초기 기계예요."]];
  // 작은 가상 컴퓨터: 명령 번호 = 종류 × 10 + 번지
  const run=m0=>{ const mem=[...m0], out=[]; let pc=0, a=0; for(let i=0;i<60;i++){ const w=mem[pc], op=Math.floor(w/10), ad=w%10; let np=op===0?pc:pc+1; if(op===1) a=mem[ad]; else if(op===2) a+=mem[ad]; else if(op===3) a-=mem[ad]; else if(op===4) mem[ad]=a; else if(op===5&&a!==0) np=ad; out.push({pc,op,ad,a,mem:[...mem],next:np}); if(op===0) break; pc=np; } return out; };
  const T0=run(PROGS[0].mem), say=r=>r.op?`${OPN[r.op]} ${r.ad}번`:"멈춤";
  const mach=(mem,o={})=>{ const B=mem.map((v,i)=>{ const cx=-60+(i%5)*92, cy=i<5?-62:62; return {id:"c"+i,x:cx-38,y:cy-30,z:0,w:76,d:60,h:26,face:String(v).padStart(2,"0"),fs:26,tone:i===o.at?"acc":o.bad===i?"bad":i<7?"":"sun"}; }),
      cpu=part("chip","cpu",-230,0,{text:"CPU",fs:24}), reg={id:"reg",x:-270,y:62,z:0,w:80,d:56,h:26,face:"A "+(o.a??0),fs:24,tone:"dark"};
    return {B:[cpu,reg,...B],W:o.at>=0?[{...link(cpu,B[o.at],{turn:"x",z:34}),over:1,flow:o.flow?go2(1.4,"sun",1):null}]:[],L:[under(cpu,"CPU"),...(o.L||[])]}; };
  // 한 걸음씩 보기: t번 눌렀을 때의 모습
  const view=t=>{ if(t<=0) return {pc:0,a:0,mem:PROGS[0].mem,msg:"처음 상태예요. 0번 칸부터 읽을 차례예요.",ph:-1};
    const k=Math.floor((t-1)/3), ph=(t-1)%3, r=T0[k], pre=k?T0[k-1]:{a:0,mem:PROGS[0].mem}, nm=String(PROGS[0].mem[r.pc]).padStart(2,"0");
    return ph===0?{pc:r.pc,a:pre.a,mem:pre.mem,ph,msg:`가져오기: ${r.pc}번 칸의 ${nm}을 CPU로 가져왔어요.`}:ph===1?{pc:r.pc,a:pre.a,mem:pre.mem,ph,msg:`읽기: ${nm}은 ‘${say(r)}’이라는 뜻이에요.`}:{pc:r.next,a:r.a,mem:r.mem,ph,msg:`실행: ${say(r)}. A는 ${r.a}이에요.`}; };
  return {id:"stored-program",title:"기억 속의 프로그램",sub:"프로그램도 숫자라서 메모리에 넣어 두고 꺼내 쓸 수 있어요.",legend:EX,key:"저장 프로그램 폰 노이만 메모리 가져오기 실행 에드삭 맨체스터 베이비 명령",
    init:()=>({step:0,op:0,ad:0,t:0,pg:0,t2:0,ev:0,c1:0}), enter:S=>{ S.t=0; S.t2=0; },
    changed:(S,k)=>{ if(k==="pg") S.t2=0; },
    acts:{go:S=>{ if(S.t>=T0.length*3) return false; S.t++; if(S.t>=T0.length*3) return false; }, again:S=>{ S.t=0; },
      go2:S=>{ const n=run(PROGS[S.pg].mem).length; if(S.t2>=n) return false; S.t2++; if(S.t2>=n) return false; }, again2:S=>{ S.t2=0; }},
    goals:[["배선을 바꾸던 불편",0],["명령을 숫자로 적기",1],["가져와 읽고 실행하기",2],["처음 만든 기계들",3],["작은 컴퓨터로 프로그램 돌리기",4],["프로그램도 데이터",5],["지금 컴퓨터와 같은 틀",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["일을 바꾸는 방법","전선 옮기기",0]];
      if(s===1) return [["명령 번호",String((S.op+1)*10+7+S.ad).padStart(2,"0"),1]];
      if(s===2){ const v=view(S.t); return [["단계",S.t+" / "+T0.length*3,0],["A",String(v.a),1]]; }
      if(s===3) return [["연도",EV[S.ev][0]+"년",1]];
      if(s===4){ const tr=run(PROGS[S.pg].mem), r=tr[Math.max(0,S.t2-1)]; return [["실행한 명령",S.t2+" / "+tr.length,0],["A",String(S.t2?r.a:0),1]]; }
      if(s===5){ const m=run(altered(S.c1)).at(-1).mem; return [["9번 칸",String(m[9]),1]]; }
      return [["같은 틀","CPU + 메모리",1]]; },
    steps:[
      {n:"배선의 불편",k:"개념",h:"일이 바뀔 때마다 배선도 바꿔요",
       b:`<p>에니악은 새 일을 시킬 때마다 전선을 뽑아 다시 꽂고 스위치를 돌려야 했어요. 계산은 빨랐지만 준비에 며칠이 걸릴 수 있었어요.</p>`,
       r:`프로그램을 짜는 일과 배선하는 일이 같았던 셈이에요.`,
       scene:()=>{ const pad=part("pad","pn",0,0,{w:240,d:200,h:8}), c=part("clock","ck",230,-30,{t:.85,w:90,d:90,h:100}), p=[part("person","p1",-190,-80,{h:54,m:"acc"}),part("person","p2",-190,70,{h:54,m:"sun"})];
         const W=[[[-100,-60,24],[40,40,24]],[[-60,60,24],[90,-50,24]],[[-90,0,24],[70,60,24]],[[-30,-70,24],[100,20,24]]].map(q=>({p:q,tone:"sun",over:1}));
         return {B:[pad,c,...p],W,L:[above(pad,"전선을 다시 꽂아요"),under(c,"며칠이 걸려요",{tone:"bad"})],V:[[0,0,120]]}; }},
      {n:"번호로 적기",k:"직접 해보기",h:"명령도 숫자로 적어요",
       b:`<p>명령도 숫자로 바꿔 메모리 칸에 적을 수 있어요. 이 숫자 목록이 <b>프로그램</b>이에요. 이 앱의 가상 컴퓨터는 명령 번호를 ‘종류 × 10 + 칸 번호’로 정해요.</p>`,
       c:S=>{ const code=(S.op+1)*10+7+S.ad; return ctl(picks("명령 종류","op",["가져오기","더하기","빼기","넣기"],S.op)+GAP+picks("칸 번호","ad",["7번","8번","9번"],S.ad))+`<p>‘${OPN[S.op+1]} ${7+S.ad}번’은 숫자 <b>${code}</b>로 적어요. 앞 숫자는 종류, 뒤 숫자는 칸 번호예요.</p>`; },
       r:`종류는 1 가져오기, 2 더하기, 3 빼기, 4 넣기, 5 0이 아니면 가기, 0 멈춤이에요. 이 규칙은 이 앱의 예시예요.`,
       scene:S=>{ const code=(S.op+1)*10+7+S.ad, a=part("pack","ins",-170,0,{w:150,d:56,h:42,m:"acc",text:`${OPN[S.op+1]} ${7+S.ad}번`,fs:19}), c={id:"cell",x:60,y:-48,z:0,w:110,d:96,h:44,face:String(code),fs:44,tone:"sun"};
         return {B:[a,c],L:[above(a,"사람이 읽는 명령"),above(c,"메모리 칸에는 숫자만 있어요",{tone:"sun"})],W:[{...link(a,{x:c.x,y:c.y,w:c.w,d:c.d}),arrow:1,flow:go2(1.5)}],V:[[0,0,100]]}; }},
      {n:"읽고 실행",k:"직접 해보기",h:"가져오고, 읽고, 실행해요",
       b:`<p>CPU는 번호 순서대로 칸의 숫자를 <b>가져와서</b>, 무슨 뜻인지 <b>읽고</b>, <b>실행</b>해요. 5 + 3을 하는 프로그램을 한 걸음씩 따라가 봐요.</p>`,
       c:S=>{ const v=view(S.t), end=S.t>=T0.length*3; return ctl(act("go",end?"끝났어요":"한 걸음")+playBtn("go","자동으로",650,1)+act("again","처음부터",1))+`<p>${v.msg}${end?" 회색 칸이 명령, 노란 칸이 데이터예요.":""}</p>`; },
       r:`컴퓨터는 이 세 걸음을 1초에 수억 번 되풀이해요. 이름은 가져오기-해독-실행이에요.`,
       scene:S=>{ const v=view(S.t); return mach(v.mem,{at:v.pc,a:v.a,flow:v.ph===0||v.ph===1}); }},
      {n:"첫 기계들",k:"직접 해보기",h:"프로그램을 기억하는 기계가 나왔어요",
       b:`<p>1945년 보고서가 ‘프로그램을 메모리에 넣자’는 생각을 퍼뜨렸고, 1948~49년 영국에서 실제 기계들이 이를 돌렸어요. 세 가지를 눌러 봐요.</p>`,
       c:S=>ctl(picks("살펴볼 것","ev",EV.map(e=>e[0]+"년"),S.ev))+`<p><b>${EV[S.ev][1]}</b>: ${EV[S.ev][2]}</p>`,
       r:`이 생각은 여러 사람이 함께 키워서, 누구 것인지는 이야기가 갈려요.`,
       scene:S=>{ const a=part("doc","e0",-200,0,{w:56,d:20,h:90,hit:["ev",0]}), b=part("server","e1",0,0,{w:80,d:66,h:96,n:4,m:"navy",hit:["ev",1]}), c=part("server","e2",200,0,{w:88,d:72,h:130,n:6,m:"navy",hit:["ev",2]}), bx=[a,b,c];
         return {B:bx.map((x,i)=>i===0?{...x,m:i===S.ev?"acc":"steel"}:{...x,st:i===S.ev?"ok":"off"}),L:bx.map((x,i)=>i%2?under(x,EV[i][1],{tone:i===S.ev?"sun":"mute"}):above(x,EV[i][0]+"년 "+EV[i][1],{tone:i===S.ev?"sun":"mute"})),V:[[0,0,150]]}; }},
      {n:"프로그램 돌리기",k:"직접 해보기",h:"작은 컴퓨터로 직접 돌려요",legend:"작은 가상 컴퓨터를 코드로 실제 돌린 값이에요.",
       b:`<p>이제 가상 컴퓨터가 프로그램을 스스로 돌려요. 프로그램을 골라 실행하면, 한 번에 명령 하나씩 읽으며 A의 값이 바뀌어요.</p>`,
       c:S=>{ const tr=run(PROGS[S.pg].mem), end=S.t2>=tr.length, r=tr[Math.max(0,S.t2-1)]; return ctl(picks("프로그램","pg",PROGS.map(p=>p.name),S.pg)+GAP+playBtn("go2","실행하기",600)+act("again2","처음부터",1))+`<p>${end?`<b>${PROGS[S.pg].end(r.mem)}</b> 명령을 ${tr.length}번 실행했어요.`:S.t2?`${r.pc}번 칸 ‘${say(r)}’을 실행했어요. A는 ${r.a}이에요.`:"실행하면 0번 칸부터 읽어요."}</p>`; },
       r:`‘0이 아니면 가기’ 한 줄 덕분에 같은 줄을 되풀이할 수 있어요. 이게 반복문의 시작이에요.`,
       scene:S=>{ const tr=run(PROGS[S.pg].mem), r=S.t2?tr[S.t2-1]:null, mem=r?r.mem:PROGS[S.pg].mem; return mach(mem,{at:r?r.next:0,a:r?r.a:0,flow:!!r&&S.t2<tr.length}); }},
      {n:"숫자 하나 고치기",k:"직접 해보기",h:"프로그램도 데이터처럼 바꿔요",legend:"작은 가상 컴퓨터를 코드로 실제 돌린 값이에요.",
       b:`<p>프로그램도 메모리 속 숫자라서 데이터처럼 고칠 수 있어요. 배선은 그대로 두고 1번 칸의 숫자 하나만 바꿔 보세요.</p>`,
       c:S=>{ const code=[28,38,48][S.c1], m=run(altered(S.c1)).at(-1).mem; return ctl(picks("1번 칸의 숫자","c1",["28 더하기 8번","38 빼기 8번","48 넣기 8번"],S.c1))+`<p>1번 칸이 ${code}이면 9번 칸의 답은 <b>${m[9]}</b>이에요. ${["5 + 3이에요.","5 − 3이에요.","더하지 않고 A를 8번 칸에 넣어서, 5가 그대로예요."][S.c1]}</p>`; },
       r:`프로그램도 메모리에 있으니 다른 프로그램이 읽고 만들 수 있어요. 프로그램을 번역하는 프로그램도 그래서 가능해요.`,
       scene:S=>{ const m=run(altered(S.c1)).at(-1); return mach(m.mem,{at:-1,a:m.a,bad:1,L:[{id:"nt",x:32,y:-62,z:26,dy:-30,text:"여기를 바꿨어요",tone:"sun"}]}); }},
      {n:"지금의 틀",k:"개념",h:"오늘의 컴퓨터도 같은 틀이에요",
       b:`<p>노트북도 휴대폰도 <b>메모리에 프로그램을 넣고 CPU가 가져와 실행</b>하는 같은 틀이에요. CPU 안쪽은 system 앱에서 더 자세히 봐요.</p>`,
       r:`이 틀은 폰 노이만 구조라고도 불러요. 지금도 컴퓨터 설계의 바탕이에요.`,
       scene:()=>{ const a=part("laptop","lp",-130,-170,{}), b=part("phone","ph",130,-170,{icon:"play"}), c=part("chip","cpu",-130,40,{text:"CPU",fs:22}), d=part("db","mem",130,40,{n:3,m:"violet"});
         return {B:[a,b,c,d],L:[above(a,"노트북"),above(b,"휴대폰"),under(c,"CPU: 가져와 실행"),under(d,"메모리: 명령과 데이터")],W:[{...link(c,d),flow:go2(1.4,"sun",2)},{...link(d,c,{off:14}),flow:go2(1.4,"acc",2)}]}; }}
    ]};
  function altered(c1){ const m=[...PROGS[0].mem]; m[1]=[28,38,48][c1]; return m; }
})();

const TRANSTOR=(()=>{
  const TV=2.5, TT=.05, VV=20, VT=1, SW=[1000,10000,100000,1000000];
  const watt=v=>v>=1e6?num1(v/1e6)+"MW":v>=1e3?num1(v/1e3)+"kW":num1(v)+"W", vol=v=>v>=1e6?num1(v/1e6)+"㎥":v>=1e3?num1(v/1e3)+"L":num1(v)+"cm³";
  const out=v=>v<2?0:v>6?100:(v-2)*25;
  const EVT=[["1947","첫 트랜지스터","미국 벨 연구소의 바딘과 브래튼이 12월에 만든 것으로 알려져 있어요. 점접촉형이에요."],["1948","접합형 설계","쇼클리가 더 만들기 쉬운 접합형 구조를 내놓았어요. 뒤에 칩 공장의 바탕이 됐어요."],["1956","노벨 물리학상","바딘, 브래튼, 쇼클리 세 사람이 노벨 물리학상을 함께 받았어요."]];
  const tr=(id,x,y,o={})=>part("computing4Trans",id,x,y,o);
  return {id:"transistor",title:"트랜지스터",sub:"유리관 대신 반도체 한 조각으로 켜고 끄는 작은 스위치예요.",legend:EX,key:"트랜지스터 반도체 벨 연구소 바딘 브래튼 쇼클리 NAND 라디오",
    init:()=>({step:0,vin:4,ev:0,sw:1000,ga:0,gb:0,gm:0,rd:0}),
    goals:[["진공관의 열과 크기 문제",0],["반도체 스위치",1],["1947년 벨 연구소",2],["크기와 전력 견주기",3],["한 개와 두 개로 하는 일",4],["트랜지스터 라디오",5],["진공관과 같고 다른 점",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["진공관 문제","열, 크기, 수명",0]];
      if(s===1){ const o=out(S.vin); return [["입력",S.vin+" 칸",0],["출력",o+"%",1]]; }
      if(s===2) return [["연도",EVT[S.ev][0]+"년",1]];
      if(s===3) return [["전기 차이",num(TV/TT)+"배",0],["부피 차이",num(VV/VT)+"배",1]];
      if(s===4){ const o=S.gm?+!(S.ga&&S.gb):+!S.ga; return [["출력",String(o),1]]; }
      if(s===5) return [["켜는 데 걸리는 일",S.rd?"바로 켜져요":"예열 기다림",1]];
      return [["공통점","스위치",0]]; },
    steps:[
      {n:"열과 크기",k:"개념",h:"진공관은 뜨겁고 커요",
       b:`<p>진공관은 열선을 빨갛게 달궈야 일해요. 그래서 전기를 많이 먹고, 뜨겁고, 전구처럼 끊어져요. 유리관이라 크기도 커요.</p>`,
       r:`그래서 진공관 컴퓨터는 큰 방과 식히는 장치가 꼭 필요했어요.`,
       scene:()=>{ const a=part("computing4Tube","t0",-150,0,{lit:1}), b=part("computing4Tube","t1",0,0,{lit:1}), c=part("computing4Tube","t2",150,0,{st:"bad"}); return {B:[a,b,c],L:[above(a,"달궈져요",{tone:"sun"}),above(b,"달궈져요",{tone:"sun"}),above(c,"끊어졌어요",{tone:"bad"}),under(b,"유리관 속 열선")]}; }},
      {n:"반도체 스위치",k:"직접 해보기",h:"작은 입력으로 큰 전류를 조절해요",legend:"입력 2칸 아래는 꺼짐, 6칸 위는 켜짐으로 둔 예시 값이에요.",
       b:`<p>반도체 조각에 다리가 셋 달린 <b>트랜지스터</b>는, 한 다리로 들어오는 작은 입력이 나머지 두 다리 사이의 전류를 조절해요.</p>`,
       c:S=>{ const o=out(S.vin); return ctl(range("입력 세기","vin",S.vin,0,10,1,S.vin+"칸","0","10"))+`<p>${S.vin<2?"입력이 약해서 전류가 막혀요. <b>꺼짐(0)</b>이에요.":S.vin>6?"입력이 충분히 세서 전류가 가득 흘러요. <b>켜짐(1)</b>이에요.":"이 사이에서는 입력이 클수록 출력도 따라 커져요. 이게 <b>증폭</b>이에요."} 출력은 ${o}%예요.</p>`; },
       r:`스위치로도, 약한 신호를 키우는 증폭기로도 써요. 라디오와 컴퓨터가 모두 이 부품을 써요.`,
       scene:S=>{ const o=out(S.vin), a=part("bar","inb",-190,0,{w:60,d:60,h:6+S.vin*16,m:"acc",grow:1}), t=tr("tr",0,0,{lit:o>50,w:80,d:80,h:96}), c=part("bar","outb",190,0,{w:60,d:60,h:6+o*1.7,m:"sun",grow:1});
         return {B:[a,t,c],L:[under(a,"입력 세기"),under(c,"출력 전류"),above(t,o<1?"꺼짐":o>=100?"켜짐":"증폭 중",{tone:o<1?"mute":"sun"})],W:[{...link(a,t),flow:S.vin>0?go2(2):null},{...link(t,c),tone:o?"road":"cut",flow:o?go2(2.4-o/60,"sun"):null}],V:[[0,0,190]]}; }},
      {n:"벨 연구소",k:"직접 해보기",h:"1947년 겨울에 나왔어요",
       b:`<p>1947년 미국 벨 연구소에서 첫 트랜지스터가 나왔어요. 세 가지 일을 눌러서 차례로 살펴봐요.</p>`,
       c:S=>ctl(picks("살펴볼 일","ev",EVT.map(e=>e[0]+"년"),S.ev))+`<p><b>${EVT[S.ev][1]}</b>: ${EVT[S.ev][2]}</p>`,
       r:`누가 먼저냐를 두고 다른 이야기도 있어서, 여기서는 널리 알려진 것만 적었어요.`,
       scene:S=>{ const a=tr("e0",-200,0,{lit:S.ev===0,hit:["ev",0],w:60,d:60,h:80}), b=tr("e1",0,0,{lit:S.ev===1,hit:["ev",1],w:60,d:60,h:80}), c=part("pack","e2",200,0,{w:84,d:58,h:50,m:S.ev===2?"sun":"card",text:"노벨상",fs:18,hit:["ev",2]});
         return {B:[a,b,c],L:[above(a,"1947 첫 트랜지스터",{tone:S.ev===0?"sun":"mute"}),under(b,"1948 접합형",{tone:S.ev===1?"sun":"mute"}),above(c,"1956 노벨상",{tone:S.ev===2?"sun":"mute"})]}; }},
      {n:"크기와 전력",k:"직접 해보기",h:"스위치가 많을수록 차이가 커져요",legend:"관 하나 2.5W·20㎤, 트랜지스터 하나 0.05W·1㎤로 둔 예시 값이에요.",
       b:`<p>스위치가 많이 필요한 기계를 진공관으로 만들 때와 트랜지스터로 만들 때를 견줘 봐요. 값은 어림한 예시예요.</p>`,
       c:S=>ctl(pickN("스위치 수","sw",SW,S.sw,"개"))+`<p>전기는 <b>${watt(S.sw*TV)}</b> 대 <b>${watt(S.sw*TT)}</b>, 부피는 <b>${vol(S.sw*VV)}</b> 대 <b>${vol(S.sw*VT)}</b>예요.</p>`,
       r:`실제 값은 부품마다 달라요. 중요한 점은 개수가 늘수록 차이도 같이 커진다는 거예요.`,
       scene:S=>{ const n=S.sw, mk=(id,x,r,m)=>part("bar",id,x,0,{w:70,d:60,h:Math.max(4,190*r),m,grow:1}), a=mk("pa",-300,1,"bad"), b=mk("pb",-100,TT/TV,"acc"), c=mk("pc",100,1,"bad"), d=mk("pd",300,VT/VV,"acc");
         return {B:[a,b,c,d],L:[above(a,"전기 "+watt(n*TV),{tone:"bad"}),above(b,"전기 "+watt(n*TT)),above(c,"부피 "+vol(n*VV),{tone:"bad"}),above(d,"부피 "+vol(n*VT)),under(a,"진공관",{dy:84}),under(b,"반도체",{dy:84}),under(c,"진공관",{dy:84}),under(d,"반도체",{dy:84})],V:[[0,0,230]]}; }},
      {n:"한 개와 두 개",k:"직접 해보기",h:"스위치만으로 판단을 해요",
       b:`<p>스위치 하나는 입력을 <b>뒤집어요</b>(NOT). 둘을 이으면 둘 다 켜질 때만 꺼져요(NAND).</p>`,
       c:S=>{ const a=S.ga, b=S.gb, o=S.gm?+!(a&&b):+!a; return ctl(picks("트랜지스터 수","gm",["한 개","두 개 이어서"],S.gm)+GAP+picks("입력 A","ga",["꺼짐 0","켜짐 1"],S.ga)+(S.gm?GAP+picks("입력 B","gb",["꺼짐 0","켜짐 1"],S.gb):""))+`<p>${S.gm?`A=${a}, B=${b}이면 출력은 <b>${o}</b>이에요.`:`입력 ${a}이면 출력은 <b>${o}</b>, 늘 반대예요.`}</p>`; },
       r:`NAND만 모아도 어떤 계산 회로든 만들 수 있다고 알려져 있어요.`,
       scene:S=>{ const o=S.gm?+!(S.ga&&S.gb):+!S.ga, xs=S.gm?[-190,-30]:[-100], a=tr("ga",xs[0],0,{lit:S.ga,w:56,d:56,h:72}), b=S.gm?tr("gb",xs[1],0,{lit:S.gb,w:56,d:56,h:72}):null, m=part("monitor","lamp",S.gm?170:140,0,o?{icon:"bolt",c:"#ffd24d"}:{});
         return {B:[a,...(b?[b]:[]),m],L:[above(a,"입력 A "+S.ga,{tone:S.ga?"sun":"mute"}),...(b?[above(b,"입력 B "+S.gb,{tone:S.gb?"sun":"mute"})]:[]),under(m,"출력 "+o,{tone:o?"sun":"mute"})],W:[...(b?[{...link(a,b),flow:S.ga?go2(2):null}]:[]),{...link(b||a,m),tone:o?"road":"cut",flow:o?go2(1.6):null}],V:[[0,0,140]]}; }},
      {n:"라디오",k:"직접 해보기",h:"주머니에 들어가는 라디오가 나왔어요",
       b:`<p>1950년대 중반부터 <b>트랜지스터 라디오</b>가 나왔어요. 진공관 라디오는 콘센트가 필요하고 예열을 기다렸지만, 새 라디오는 건전지로 바로 켜졌어요.</p>`,
       c:S=>ctl(picks("라디오","rd",["진공관 라디오","트랜지스터 라디오"],S.rd))+`<p>${S.rd?"건전지로 <b>바로 켜지고</b>, 작아서 주머니에 넣고 다녀요. 열도 많이 나지 않아요.":"콘센트에 꽂고 진공관이 달궈질 때까지 <b>잠깐 기다려요.</b> 크고 열이 나요."}</p>`,
       r:`미국의 리전시 TR-1(1954년)이 첫 상품으로 알려져 있고, 일본 회사들도 곧 만들었어요.`,
       scene:S=>{ const t=S.rd, rb={id:"rb",x:t?-110:-230,y:t?-20:-45,z:0,w:t?90:190,d:t?40:90,h:t?60:105,face:"라디오",fs:t?18:26,tone:t?"sun":"dark"}, ps=seq(3,i=>t?tr("x"+i,60+i*80,0,{lit:1,w:40,d:40,h:50}):part("computing4Tube","x"+i,30+i*90,0,{lit:1,w:50,d:50,h:104}));
         return {B:[rb,...ps],L:[above(rb,t?"건전지로 바로 켜요":"콘센트와 예열이 필요",{tone:t?"ok":"mute"}),under(rb,t?"주머니에 쏙":"책장 위에 놓는 크기"),under(ps[1],t?"트랜지스터 부품":"진공관 부품")],V:[[-250,-60,0],[300,60,140]]}; }},
      {n:"같고 다른 점",k:"개념",h:"스위치라는 점은 같아요",
       b:`<p>둘은 닮았어요. 작은 전기 신호로 큰 전류를 열고 닫는 <b>스위치</b>예요. 달라진 건 크기, 열, 수명이에요. 트랜지스터는 달굴 열선이 없어요.</p>`,
       r:`반도체가 왜 이렇게 움직이는지는 circuit 앱에서 한 걸음 더 알 수 있어요.`,
       scene:()=>{ const a=part("computing4Tube","tb",-170,0,{lit:1,w:70,d:70,h:140}), b=tr("tr",150,0,{lit:1,w:44,d:44,h:50}); return {B:[a,b],L:[above(a,"큰 유리관",{tone:"mute"}),above(b,"작은 반도체",{tone:"sun"}),under(a,"켜짐·꺼짐 스위치"),under(b,"켜짐·꺼짐 스위치")]}; }}
    ]};
})();

const ICCHIP=(()=>{
  const JN=[10,100,1000,10000], PAIRS=[[0,1],[1,2],[3,4],[4,5],[0,3],[2,5],[0,4],[1,5],[2,3],[1,3]];
  const ST=["실리콘 판 닦기","감광액 바르기","무늬 판으로 빛 쪼이기","빛 받은 곳 씻어 내기","드러난 곳 깎기"], ORD=[3,1,4,0,2], NOTE=["더러운 판","깨끗한 판","감광액을 발랐어요","무늬 판 아래서 빛을 받아요","무늬가 남았어요","무늬대로 깎았어요"];
  const PTS=[[1971,2300,"4004"],[1978,29000,"8086"],[1985,275000,"386"],[1993,3.1e6,"펜티엄"],[2000,4.2e7,"펜티엄 4"],[2020,1.6e10,"M1"]];
  const model=(y,T)=>2300*Math.pow(2,(y-1971)/T), fmt=v=>v>=1e14?"100조 이상":big(v), hs=v=>Math.max(6,Math.min(230,22*(Math.log10(v)-2.8)));
  const gap=T=>Math.pow(10,mean(PTS.map(p=>Math.abs(Math.log10(model(p[0],T)/p[1])))));
  const SH=[1,.7,.5,.35], WAF=70686, LV=[["SSI","수십 개 정도","논리 문 몇 개짜리 작은 칩이에요."],["MSI","수백 개 정도","덧셈기 한 개 같은 부품 하나가 들어가요."],["LSI","수천~수만 개","4004(약 2,300개)처럼 CPU도 한 칩에 들어가요."],["VLSI","수십만 개 이상","1980년대 이후 마이크로프로세서가 여기에 들어가요."]];
  const tr=(id,x,y,o={})=>part("computing4Trans",id,x,y,o);
  const cnt=k=>Math.floor(.8*WAF/(400*SH[k]*SH[k]));
  return {id:"integrated-circuit",title:"집적회로",sub:"부품과 전선을 한 조각 위에 새기면, 손으로 잇던 일이 사라져요.",legend:EX,key:"집적회로 IC 킬비 노이스 포토리소그래피 무어의 법칙 웨이퍼 D램 칩",
    init:()=>({step:0,cn:100,k:0,ans:-1,msg:"",T:3,pi:3,sh:0,lv:0}), enter:S=>{ S.k=0; S.msg=""; },
    changed:(S,k)=>{ if(k==="ans"){ if(S.ans===S.k){ S.k++; S.msg=""; } else S.msg="그건 지금 할 일이 아니에요. 그림에서 판 위에 무엇이 있는지 봐요."; } },
    acts:{again:S=>{ S.k=0; S.msg=""; }},
    goals:[["손으로 잇는 일의 한계",0],["킬비와 노이스",1],["사진 찍듯 만드는 순서",2],["부품 수가 두 배씩 느는 그래프",3],["값이 내려가는 이유",4],["집적도 이름",5],["한국의 메모리 칩",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const j=3*S.cn; return [["납땜 자리",num(j)+"곳",0],["모두 맞을 확률",pct(Math.pow(.999,j)),1]]; }
      if(s===1) return [["연도","1958~59년",1]];
      if(s===2) return [["끝낸 단계",S.k+" / 5",1]];
      if(s===3){ const g=gap(S.T); return [["두 배 걸리는 햇수",S.T+"년",0],["어긋난 정도",g<10?"평균 "+num1(g)+"배":"매우 커요",1]]; }
      if(s===4) return [["한 판의 칩 수",num(cnt(S.sh))+"개",0],["칩 하나 값","약 "+(1000/cnt(S.sh)).toFixed(2)+"달러",1]];
      if(s===5) return [[LV[S.lv][0],LV[S.lv][1],1]];
      return [["1983년","64K D램",1]]; },
    steps:[
      {n:"손으로 잇기",k:"직접 해보기",h:"부품이 늘면 납땜이 폭발해요",legend:"연결 하나가 틀릴 확률 0.1%는 예시 값이에요.",
       b:`<p>트랜지스터는 다리가 셋이라 하나마다 납땜이 세 번이에요. 부품이 늘면 이을 곳이 폭발해요. 연결 하나가 틀릴 확률을 0.1%라고 해 봐요.</p>`,
       c:S=>{ const j=3*S.cn; return ctl(pickN("부품 수","cn",JN,S.cn,"개"))+`<p>납땜 <b>${num(j)}곳</b>을 하나도 틀리지 않을 확률은 <b>${pct(Math.pow(.999,j))}</b>예요.</p>`; },
       r:`이 문제를 ‘숫자의 폭정’이라고 불렀어요. 선이 길어져 느려지는 문제도 있었어요.`,
       scene:S=>{ const j=3*S.cn, ok=Math.pow(.999,j), n=Math.min(6,Math.max(3,Math.round(Math.log10(S.cn)*2.5))), pad=part("pad","pn",-190,0,{w:190,d:150,h:6}), ts=seq(n,i=>tr("t"+i,-190+((i%3)-1)*56,(Math.floor(i/3)-.5)*66,{w:36,d:36,h:42,z:6})),
           W=PAIRS.slice(0,Math.min(10,Math.round(Math.log10(S.cn)*3))).filter(q=>q[0]<n&&q[1]<n).map(q=>({p:[[ts[q[0]].x+18,ts[q[0]].y+18,52],[ts[q[1]].x+18,ts[q[1]].y+18,52]],tone:"sun",over:1})),
           a=part("bar","jb",40,0,{w:60,d:60,h:Math.max(4,55*(Math.log10(j)-1.2)),m:"violet",grow:1}), b=part("bar","ob",170,0,{w:60,d:60,h:Math.max(4,ok*180),m:ok>.5?"acc":"bad",grow:1});
         return {B:[pad,...ts,a,b],W,L:[under(pad,`부품 ${num(S.cn)}개 중 일부만 그렸어요`),above(a,num(j)+"곳"),above(b,pct(ok),{tone:ok>.5?"":"bad"}),under(a,"납땜 자리"),under(b,"모두 맞을 확률")],V:[[0,0,200]]}; }},
      {n:"한 조각에",k:"개념",h:"부품과 전선을 한 조각에 새겨요",
       b:`<p>1958년 잭 킬비가 한 조각 위에 부품 여러 개를 만들어 이었어요. 1959년 로버트 노이스는 선까지 함께 새기는 방법을 내놓았어요.</p>`,
       r:`킬비는 2000년 노벨 물리학상을 받았어요. 이런 칩 한 조각을 집적회로(IC)라고 불러요.`,
       scene:()=>{ const t=seq(3,i=>tr("t"+i,-250,(i-1)*90,{w:44,d:44,h:50})), c=part("chip","ic",90,0,{w:150,d:150,h:36,text:"IC",fs:34}), W=[[0,1],[1,2]].map(q=>({p:[[-250,t[q[0]].y+22,30],[-290,t[q[0]].y+22,30],[-290,t[q[1]].y+22,30],[-250,t[q[1]].y+22,30]],tone:"sun"}));
         return {B:[...t,c],W:[...W,{p:[[-190,0,10],[0,0,10]],tone:"acc",arrow:1,flow:go2(2)}],L:[above(t[0],"따로 만든 부품",{tone:"mute"}),above(c,"한 조각 위에 모두",{tone:"sun"}),under(t[2],"전선으로 이어요"),under(c,"1958~59년")]}; }},
      {n:"사진 기술",k:"직접 해보기",h:"사진 찍듯이 회로를 새겨요",
       b:`<p>칩은 사진 찍듯 만들어요. 실리콘 판에 빛에 반응하는 막을 바르고, 무늬 판으로 빛을 쪼여 회로 모양을 새겨요. 순서를 맞춰 봐요.</p>`,
       c:S=>{ const end=S.k>=5; return ctl(end?act("again","다시 해 보기",1):`<div class="lb">다음에 할 일은?</div><div class="picks">${ORD.filter(i=>i>=S.k).map(i=>`<button type="button" data-set="ans" data-val="${i}" aria-pressed="false">${ST[i]}</button>`).join("")}</div>`)+`<p>${end?"<b>순서를 모두 맞혔어요!</b> 이걸 층마다 되풀이해서 회로를 쌓아요.":S.msg||`지금까지 ${S.k}단계를 끝냈어요. 그림을 보고 다음 일을 골라요.`}</p>`; },
       r:`이 방법을 포토리소그래피라고 해요. 칩 하나에 이런 층이 수십 겹 쌓여요.`,
       scene:S=>{ const k=S.k, B=[{id:"wf",x:-120,y:-120,z:0,w:240,d:240,h:14,...CYL,tone:k?"":"dark"}], W=[];
         if(k===2||k===3) B.push({id:"rs",x:-116,y:-116,z:14,w:232,d:232,h:6,...CYL,tone:"sun"});
         if(k===3){ B.push({id:"mk",x:-140,y:-140,z:90,w:280,d:280,h:6,tone:"ghost thin"}); for(let i=0;i<4;i++) W.push({p:[[-81+i*54,0,170],[-81+i*54,0,24]],tone:"sun",arrow:1,over:1}); }
         if(k===4) for(let i=0;i<4;i++) B.push({id:"sp"+i,x:-94+i*54,y:-90,z:14,w:26,d:180,h:6,tone:"sun"});
         if(k===5) for(let i=0;i<4;i++) B.push({id:"gr"+i,x:-94+i*54,y:-90,z:14,w:26,d:180,h:2,tone:"dark"});
         return {B,W,L:[{id:"nt",x:0,y:150,z:0,dy:24,text:NOTE[k],tone:k>=5?"ok":"sun"}],V:[[0,0,180]]}; }},
      {n:"무어의 법칙",k:"직접 해보기",h:"부품 수는 두 해쯤마다 두 배가 됐어요",legend:"부품 수는 어림값이고, 모형은 두 배 햇수로 계산했어요.",
       b:`<p>1965년 고든 무어는 칩 속 부품 수가 해마다 두 배쯤 된다고 봤어요. 이를 <b>무어의 법칙</b>이라 불러요.</p>`,
       c:S=>{ const p=PTS[S.pi], m=model(p[0],S.T), g=gap(S.T); return ctl(range("두 배가 되는 데 걸리는 해","T",S.T,1,4,.5,S.T+"년","1년","4년")+picks("칩 고르기","pi",PTS.map(q=>q[0]+""),S.pi))+`<p><b>${p[2]}</b>: 실제 ${big(p[1])}개, 모형 ${fmt(m)}개예요. ${g<10?`여섯 칩 평균 ${num1(g)}배쯤 어긋나요.`:"모형이 너무 어긋나요."}</p>`; },
       r:`법칙보다는 업계가 목표로 삼은 어림 규칙에 가까워요.`,
       scene:S=>{ const gx=[-270,-162,-54,54,162,270], B=[], p=PTS[S.pi]; PTS.forEach((q,i)=>{ B.push(part("bar","ra"+i,gx[i]-22,0,{w:36,d:56,h:hs(q[1]),m:"acc",grow:1}),part("bar","rm"+i,gx[i]+22,0,{w:36,d:56,h:hs(model(q[0],S.T)),m:"sun",grow:1})); });
         const top=Math.max(hs(p[1]),hs(model(p[0],S.T)));
         return {B,L:[...PTS.map((q,i)=>({id:"yr"+i,x:gx[i],y:36,z:0,dy:22,text:String(q[0]),tone:i===S.pi?"sun":"mute"})),{id:"sel",x:gx[S.pi],y:0,z:top+16,dy:-14,text:`${p[2]}: 실제 ${big(p[1])}, 모형 ${fmt(model(p[0],S.T))}`,tone:"sun"}],V:[[0,0,250]]}; }},
      {n:"값이 내려가요",k:"직접 해보기",h:"작아질수록 한 판에서 더 많이 나와요",legend:"한 판 1,000달러, 칩 넓이 400㎟, 쓸 수 있는 비율 80%로 둔 예시예요.",
       b:`<p>부품을 작게 만들면 같은 부품 수가 더 작은 칩에 들어가요. 실리콘 한 판에서 칩이 더 많이 나오니 칩 하나의 값이 내려가요.</p>`,
       c:S=>{ const a=400*SH[S.sh]*SH[S.sh], c=cnt(S.sh); return ctl(picks("부품 크기(선 너비)","sh",["1배","0.7배","0.5배","0.35배"],S.sh))+`<p>칩 넓이 <b>${num(a)}㎟</b>, 한 판에서 <b>${num(c)}개</b>, 칩 하나는 약 <b>${(1000/c).toFixed(2)}달러</b>예요.</p>`; },
       r:`실제로는 미세한 공정일수록 장비값이 비싸고, 못 쓰는 칩도 나와요. 그래도 부품 하나의 값은 크게 내려갔어요.`,
       scene:S=>{ const wf={id:"wf",x:-325,y:-135,z:0,w:150,d:150,h:10,...CYL}, ch=part("chip","cp",-250,110,{w:30+60*SH[S.sh],d:30+60*SH[S.sh],h:20}), B=SH.map((_,i)=>part("bar","cb"+i,-60+i*125,0,{w:70,d:60,h:Math.max(6,cnt(i)/1154*180),m:i===S.sh?"sun":"navy",grow:1}));
         return {B:[wf,ch,...B],L:[above(wf,"300mm 판"),under(ch,"칩 하나의 크기"),...B.map((b,i)=>above(b,num(cnt(i))+"개",{dy:-26-(i%2)*44,tone:i===S.sh?"sun":"mute"})),...B.map((b,i)=>under(b,["1배","0.7배","0.5배","0.35배"][i]))],V:[[0,0,200]]}; }},
      {n:"집적도",k:"직접 해보기",h:"칩 속 부품 수에 이름이 붙었어요",legend:"구분 기준은 책마다 조금 달라요. 어림한 값이에요.",
       b:`<p>칩 하나에 든 부품 수가 늘자 이름도 붙었어요. 작은 규모(SSI), 중간(MSI), 큰 규모(LSI), 아주 큰 규모(VLSI)예요.</p>`,
       c:S=>ctl(picks("규모","lv",LV.map(l=>l[0]),S.lv))+`<p><b>${LV[S.lv][0]}</b>는 칩 하나에 ${LV[S.lv][1]}예요. ${LV[S.lv][2]}</p>`,
       r:`오늘의 큰 칩은 수십억 개를 넘어서 이런 이름으로는 다 나타내지 못해요.`,
       scene:S=>{ const B=LV.map((l,i)=>part("chip","lv"+i,-210+i*140,i%2?50:-50,{w:50+i*22,d:50+i*22,h:24,text:l[0],fs:16+i*2,m:i===S.lv?"sun":"steel",hit:["lv",i]}));
         return {B,L:[...B.map((b,i)=>i%2?under(b,LV[i][1],{tone:i===S.lv?"sun":"mute"}):above(b,LV[i][1],{tone:i===S.lv?"sun":"mute"}))]}; }},
      {n:"한국 칩",k:"개념",h:"기억하는 칩으로 이름이 높아요",
       b:`<p>우리나라는 기억하는 칩인 <b>D램</b>으로 이름이 높아요. 1983년 삼성전자가 64K D램을 개발했다고 알려져 있어요. 칩 공장 이야기는 factory 앱에서 해요.</p>`,
       r:`64K는 6만 5천 비트쯤이에요. 지금 칩 하나가 수십억 비트를 담는 것과 견주면 아주 작아요.`,
       scene:()=>{ const a=part("chip","dr",-190,0,{w:100,d:100,h:28,text:"D램",fs:26}), b=part("db","mm",0,0,{n:3,m:"violet"}), c=part("tower","fa",190,0,{}); return {B:[a,b,c],L:[above(a,"기억하는 칩",{tone:"sun"}),under(b,"메모리"),under(c,"칩 공장 (factory)")],W:[{...link(a,b),flow:go2(1.8)}]}; }}
    ]};
})();

const MICROPROC=(()=>{
  const PT=[["계산하는 곳","숫자를 더하고 빼요. 4004는 4비트씩 계산해요."],["순서 정하는 곳","메모리의 명령을 읽고 다음에 할 일을 정해요."],["기억 칸","계산하는 동안 숫자를 잠깐 들고 있어요."],["바깥과 이어진 곳","키, 표시창, 메모리와 신호를 주고받아요."]];
  const AB=[8,10,12,14,16], CH=["A","B","a","Z","한"], size=b=>2**b>=1024?num(2**b/1024)+"KB":2**b+"바이트";
  const codes=c=>c==="한"?[199,209]:[c.charCodeAt(0)];
  const AP=[{n:"세탁기",ti:"물 높이 센서",to:"물 밸브와 모터",rule:"물이 정한 높이에 닿으면 밸브를 닫아요."},{n:"전자레인지",ti:"시간 버튼",to:"가열과 표시창",rule:"남은 시간을 세다가 0이 되면 멈춰요."},{n:"온도 조절기",ti:"온도 센서",to:"난방 스위치",rule:"정한 온도보다 낮으면 켜고 높으면 꺼요."}];
  const chip=(id,x,y,o)=>part("chip",id,x,y,o);
  return {id:"microprocessor",title:"계산기 칩 하나로: 마이크로프로세서",sub:"계산하고 판단하는 부분을 칩 하나에 담은 것이 마이크로프로세서예요.",legend:EX,key:"마이크로프로세서 인텔 4004 비지콤 비트 8080 마이크로컨트롤러 가전 CPU",
    init:()=>({step:0,pt:0,bits:4,v:5,ab:4,ch:0,ap:0}),
    changed:(S,k)=>{ if(k==="bits") S.v=Math.min(S.v,2**S.bits-1); },
    goals:[["계산기 회사의 부탁",0],["인텔 4004 안쪽",1],["비트 수와 나타낼 수",2],["번지 비트와 메모리 크기",3],["8비트로 글자 나타내기",4],["가전 속 작은 칩",5],["CPU가 커진 길",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["칩 수","열둘쯤 → 넷",1]];
      if(s===1) return [["살펴보는 곳",PT[S.pt][0],1]];
      if(s===2) return [["가짓수",num(2**S.bits),1],["가장 큰 수",num(2**S.bits-1),0]];
      if(s===3) return [["칸 수",num(2**AB[S.ab])+"개",0],["크기",size(AB[S.ab]),1]];
      if(s===4) return [["글자","‘"+CH[S.ch]+"’",0],["필요한 비트",codes(CH[S.ch]).length*8+"비트",1]];
      if(s===5) return [["가전",AP[S.ap].n,1]];
      return [["CPU 비트","4 → 8 → 16",1]]; },
    steps:[
      {n:"계산기의 부탁",k:"개념",h:"계산기 하나가 칩 하나를 낳았어요",
       b:`<p>1969년 일본 계산기 회사 비지콤이 인텔에 칩 설계를 맡겼어요. 계산기마다 다른 칩을 열두 개쯤 만드는 대신, 프로그램으로 일을 바꾸는 칩 넷이 나왔다고 알려져 있어요.</p>`,
       r:`그 중심이 인텔 4004예요. 계산기용으로 만든 칩이 곧 다른 기계에도 쓰였어요.`,
       scene:()=>{ const L=seq(12,i=>chip("m"+i,-310+(i%4)*56,(Math.floor(i/4)-1)*60,{w:40,d:40,h:14,m:"steel"})), R=["4001","4002","4003","4004"].map((t,i)=>chip("n"+i,70+(i%2)*90,-45+Math.floor(i/2)*90,{w:62,d:62,h:22,text:t,fs:16,m:i===3?"sun":"steel"}));
         return {B:[...L,...R],W:[{p:[[-110,0,12],[10,0,12]],tone:"acc",arrow:1,flow:go2(2)}],L:[above(L[1],"맞춤 칩 열두 개쯤",{tone:"mute"}),above(R[0],"칩 네 개 묶음",{tone:"sun"}),under(R[3],"4004: CPU 역할")],V:[[0,0,60]]}; }},
      {n:"4004 안쪽",k:"직접 해보기",h:"계산, 순서, 기억이 한 칩에",
       b:`<p>1971년 <b>인텔 4004</b>는 약 2,300개의 트랜지스터를 손톱만 한 칩에 담았어요. 네 부분을 눌러서 하는 일을 살펴봐요.</p>`,
       c:S=>ctl(picks("살펴볼 곳","pt",PT.map(p=>p[0]),S.pt))+`<p><b>${PT[S.pt][0]}</b>: ${PT[S.pt][1]}</p>`,
       r:`4004는 한 번에 4비트씩 다뤘어요. 계산기용이라 숫자 한 자리를 4비트로 나타내기 좋았어요.`,
       scene:S=>{ const c=chip("big",0,0,{w:280,d:210,h:30,m:"navy"}), nm=["계산","순서","기억","입출력"], tn=["acc","sun","dark",""], B=nm.map((t,i)=>({id:"q"+i,x:-120+(i%2)*125,y:-60+Math.floor(i/2)*110,z:30,w:100,d:56,h:40,face:t,fs:S.pt===i?15:13,tone:S.pt===i?"sun":tn[i],hit:["pt",i]}));
         return {B:[c,...B],L:[under(c,"인텔 4004 (1971년)")],V:[[0,0,110]]}; }},
      {n:"비트 수",k:"직접 해보기",h:"비트가 하나 늘면 가짓수가 두 배",
       b:`<p>켜짐·꺼짐 하나를 <b>비트</b>라고 해요. 비트가 하나 늘 때마다 나타낼 수 있는 가짓수가 두 배가 돼요.</p>`,
       c:S=>{ const mx=2**S.bits-1, v=Math.min(S.v,mx); return ctl(range("비트 수","bits",S.bits,1,16,1,S.bits+"비트","1","16")+range("나타낼 수","v",v,0,mx,1,num(v),"0",num(mx)))+`<p><b>${S.bits}비트</b>는 <b>${num(2**S.bits)}가지</b>를 나타내요. 0부터 ${num(mx)}까지예요.</p>`; },
       r:`4004는 한 번에 4비트, 곧 16가지를 다뤘어요. 큰 수는 여러 번에 나눠 계산했어요.`,
       scene:S=>{ const n=S.bits, mx=2**n-1, v=Math.min(S.v,mx), bin=v.toString(2).padStart(n,"0"), B=seq(n,i=>{ const on=bin[i]==="1"; return {id:"bt"+i,x:(i-n/2)*38+4,y:-15,z:0,w:30,d:30,h:on?44:24,face:on?"1":"0",fs:18,top:n<=8?String(2**(n-1-i)):"",ts:13,tone:on?"acc":""}; });
         return {B,L:[{id:"vl",x:-40,y:-190,z:0,dy:0,text:`${bin} = ${num(v)}`,tone:"sun"},{id:"ct",x:40,y:130,z:0,dy:0,text:`${num(2**n)}가지 (0~${num(mx)})`,tone:"mute"}],V:[[-320,-20,0],[320,20,80]]}; }},
      {n:"메모리 크기",k:"직접 해보기",h:"번지가 길수록 메모리가 커져요",legend:"영어 글자로 쓴 한 쪽을 2,000자로 어림했어요.",
       b:`<p>메모리 칸마다 번호(번지)가 있어요. 번지를 나타내는 비트가 많을수록 칸 수가 두 배씩 늘어요. 한 칸에는 8비트(1바이트)가 들어가요.</p>`,
       c:S=>{ const b=AB[S.ab], pg=2**b/2000; return ctl(picks("번지의 비트 수","ab",AB.map(x=>x+"비트"),S.ab))+`<p>칸이 <b>${num(2**b)}개</b>라서 <b>${size(b)}</b>를 담아요. ${pg<1?"영어 글자로는 한 쪽도 안 돼요.":`영어 글자로는 약 ${num(pg)}쪽이에요.`}</p>`; },
       r:`8008은 번지 14비트로 16KB, 8080은 16비트로 64KB까지 다룰 수 있었어요.`,
       scene:S=>{ const B=AB.map((b,i)=>part("bar","ab"+i,-240+i*120,0,{w:70,d:60,h:(b-6)*18,m:i===S.ab?"sun":"navy",grow:1,hit:["ab",i]})); return {B,L:[...B.map((b,i)=>above(b,size(AB[i]),{tone:i===S.ab?"sun":"mute"})),...B.map((b,i)=>under(b,AB[i]+"비트"))],V:[[0,0,210]]}; }},
      {n:"글자 번호",k:"직접 해보기",h:"8비트면 글자 한 자가 들어가요",
       b:`<p>8비트면 256가지를 나타내요. 알파벳 한 글자는 8비트 안에 쏙 들어가서, 글자마다 번호를 붙여 메모리에 적어요.</p>`,
       c:S=>{ const c=CH[S.ch], cs=codes(c); return ctl(picks("글자","ch",CH,S.ch))+`<p>${c==="한"?"‘한’은 한 바이트로 모자라 <b>두 바이트</b>를 써요. 번호는 199와 209예요.":`‘${c}’의 번호는 <b>${cs[0]}</b>이고, 이진수로는 <b>${cs[0].toString(2).padStart(8,"0")}</b>예요.`}</p>`; },
       r:`영어 글자 번호표가 ASCII예요. 한글은 글자가 많아 완성형에서 두 바이트로 적어요.`,
       scene:S=>{ const c=CH[S.ch], cs=codes(c), B=[{id:"chr",x:-290,y:-45,z:0,w:90,d:90,h:50,face:c,fs:46,tone:"sun"}];
         cs.forEach((v,j)=>v.toString(2).padStart(8,"0").split("").forEach((t,i)=>B.push({id:`b${j}_${i}`,x:-150+i*46,y:(cs.length===1?-18:-70+j*90),z:0,w:36,d:36,h:t==="1"?30:24,face:t,fs:18,tone:t==="1"?"acc":""})));
         return {B,L:[{id:"nt",x:-100,y:190,z:0,dy:0,text:cs.length===1?"8비트 = 1바이트":"8비트 둘 = 2바이트",tone:"mute"}],V:[[-300,-60,0],[220,40,70]]}; }},
      {n:"가전 속 칩",k:"직접 해보기",h:"버튼을 읽고 모터를 움직여요",
       b:`<p>작은 계산기 칩은 가전에도 들어갔어요. 버튼과 센서의 값을 읽고, 프로그램대로 판단해 모터와 불을 움직이는 칩을 <b>마이크로컨트롤러</b>라고 해요.</p>`,
       c:S=>ctl(picks("가전","ap",AP.map(a=>a.n),S.ap))+`<p>읽는 것: ${AP[S.ap].ti}<br>판단: ${AP[S.ap].rule}<br>움직이는 것: ${AP[S.ap].to}</p>`,
       r:`자동차 한 대에도 이런 칩이 여러 개 들어가요. 개수는 차종마다 달라요.`,
       scene:S=>{ const a=S.ap, i=a===0?part("bucket","in",-250,0,{n:4,max:10}):a===1?part("clock","in",-250,0,{t:.25}):part("monitor","in",-250,0,{data:[.2,.3,.45,.6,.7,.62]}), c=chip("mc",0,0,{w:110,d:110,h:30,text:"MCU",fs:26}),
           o=a===0?part("clock","out",250,0,{t:.6}):a===1?part("monitor","out",250,0,{icon:"bolt",c:"#ffd24d"}):part("breaker","out",250,0,{open:0});
         return {B:[i,c,o],L:[under(i,AP[a].ti),above(c,"마이크로컨트롤러",{tone:"sun"}),under(o,AP[a].to)],W:[{...link(i,c),flow:go2(1.6,"acc")},{...link(c,o),flow:go2(1.6)}]}; }},
      {n:"커지는 비트",k:"개념",h:"4비트에서 8비트, 16비트로",
       b:`<p>그 뒤 4비트는 8비트(1974년 8080), 16비트(1978년 8086)로 커졌어요. CPU 안쪽 구조는 system과 circuit 앱에서 더 자세히 만나요.</p>`,
       r:`비트 수가 늘면 한 번에 다루는 수와 메모리 칸 수가 늘어요. 그래서 쓸 수 있는 일이 늘었어요.`,
       scene:()=>{ const a=chip("c4",-200,0,{w:70,d:70,h:24,text:"4004",fs:18,m:"steel"}), b=chip("c8",0,0,{w:100,d:100,h:28,text:"8080",fs:22,m:"steel"}), c=chip("c16",200,0,{w:130,d:130,h:32,text:"8086",fs:26,m:"sun"});
         return {B:[a,b,c],L:[above(a,"4비트 · 1971년"),above(b,"8비트 · 1974년"),above(c,"16비트 · 1978년",{tone:"sun"})],W:[{p:[[-150,0,12],[-70,0,12]],tone:"acc",arrow:1},{p:[[70,0,12],[130,0,12]],tone:"acc",arrow:1}]}; }}
    ]};
})();

const EARLYPC=(()=>{
  const FL=[{n:"8인치",kind:"8",tr:77,sd:1,sec:26,by:128,sz:150},{n:"5¼인치",kind:"5",tr:40,sd:2,sec:9,by:512,sz:112},{n:"3½인치",kind:"3",tr:80,sd:2,sec:18,by:512,sz:84}];
  const LN=["S = 0","FOR I = 1 TO 5","S = S + I","NEXT I","PRINT S"], OR1=[3,1,4,0,2], HINT=["합계 S를 먼저 0으로 만들어야 해요.","되풀이를 시작하는 FOR 줄이 먼저예요.","더하는 줄은 FOR 안에 있어야 해요.","NEXT는 더한 다음에 와요.","출력은 모두 더한 다음이에요."];
  const TL=[[1804,"자카드 직기"],[1890,"홀러리스 인구조사"],[1945,"에니악"],[1947,"트랜지스터"],[1971,"인텔 4004"],[1981,"IBM PC"]], OR2=[4,1,5,0,3,2];
  const COLS=[20,40,80], ROWS=[12,24], EN=128*8, HG=2350*32, HC=200*32, kb=B=>num(Math.round(B/1024))+"KB";
  const bits=S=>seq(8,i=>S["b"+i]|0), val=S=>bits(S).reduce((a,b)=>a*2+b,0);
  return {id:"early-pc",title:"초기 개인용 컴퓨터",sub:"방을 채우던 컴퓨터가 책상 위로 올라오기까지의 마지막 걸음이에요.",legend:EX,key:"알테어 애플 II 플로피 디스크 IBM PC 한글 BASIC 연표 개인용 컴퓨터",
    init:()=>({step:0,b0:0,b1:0,b2:0,b3:0,b4:0,b5:0,b6:0,b7:0,sc:1,sr:1,fl:2,hg:0,k:0,msg:"",tk:0,tl:-1}), enter:S=>{ S.k=0; S.msg=""; S.tk=0; },
    changed:(S,k)=>{ if(k==="tl"){ if(S.tl===S.tk){ S.tk++; S.msg=""; } else S.msg="그것보다 먼저 일어난 일이 남아 있어요. 연도를 떠올려 봐요."; } },
    acts:{add:(S,t)=>{ if(S.k<5&&t===LN[S.k]){ S.k++; S.msg=""; } else S.msg="아직 아니에요. 힌트: "+HINT[S.k]; }, again:S=>{ S.k=0; S.msg=""; }, again3:S=>{ S.tk=0; S.msg=""; }},
    goals:[["스위치로 0과 1 넣기",0],["화면 한 장의 메모리",1],["플로피 디스크 용량 계산",2],["IBM PC와 작아진 컴퓨터",3],["한글 글꼴과 메모리",4],["프로그램 줄 순서 짜기",5],["앱 전체 연표 맞추기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["이진수",bits(S).join(""),0],["십진수",String(val(S)),1]];
      if(s===1) return [["화면 메모리",num(COLS[S.sc]*ROWS[S.sr])+"바이트",1]];
      if(s===2){ const f=FL[S.fl]; return [["용량",num(f.tr*f.sd*f.sec*f.by)+"바이트",1]]; }
      if(s===3) return [["연도","1981년",0]];
      if(s===4) return [["한글 글꼴",num(S.hg?HC:HG)+"바이트",1],["8비트 CPU의 메모리","65,536바이트",0]];
      if(s===5) return [["쓴 줄",S.k+" / 5",1]];
      return [["맞힌 순서",S.tk+" / 6",1]]; },
    steps:[
      {n:"알테어 8800",k:"직접 해보기",h:"스위치로 0과 1을 넣어요",
       b:`<p>1975년의 <b>알테어 8800</b>에는 화면도 키보드도 없었어요. 앞면의 스위치를 올리고 내려 0과 1을 한 줄씩 직접 넣었어요.</p>`,
       c:S=>{ const v=val(S); return ctl(`<div class="lb">스위치 8개 (눌러서 바꿔요)</div><div class="picks">${seq(8,i=>`<button type="button" data-set="b${i}" data-val="${S["b"+i]?0:1}" aria-pressed="${!!S["b"+i]}">${S["b"+i]}</button>`).join("")}</div>`)+`<p>스위치 값은 <b>${bits(S).join("")}</b>이고, 십진수로 ${v}예요. ${v===72?"글자 ‘H’의 번호예요!":"‘H’(72)를 만들어 보세요."}</p>`; },
       r:`프로그램 한 줄을 넣는 데 스위치를 수없이 만져야 했지만, 컴퓨터를 직접 만지려는 사람들이 몰렸어요.`,
       scene:S=>{ const pn={id:"pn",x:-215,y:-70,z:0,w:430,d:140,h:30,tone:"dark"}, B=[pn]; seq(8,i=>{ const on=S["b"+i]|0, cx=-175+i*50; B.push({id:"sw"+i,x:cx-14,y:15,z:30,w:28,d:28,h:on?46:12,tone:on?"sun":"acc",hit:["b"+i,on?0:1]},{id:"ld"+i,x:cx-10,y:-45,z:30,w:20,d:20,h:8,tone:on?"bad":"dark"}); });
         return {B,L:[above(pn,"알테어 8800 앞면"),under(pn,`${bits(S).join("")} = ${val(S)}`,{tone:"sun"})],V:[[0,0,100]]}; }},
      {n:"애플 II",k:"직접 해보기",h:"글자 화면 한 장은 메모리를 얼마나 쓸까",
       b:`<p>1977년 <b>애플 II</b>는 키보드를 달고 화면에 글자와 그림을 띄웠어요. 글자 한 칸이 1바이트라면 화면 한 장은 얼마나 들까요?</p>`,
       c:S=>{ const B=COLS[S.sc]*ROWS[S.sr]; return ctl(picks("가로 칸","sc",COLS.map(v=>v+"칸"),S.sc)+GAP+picks("세로 줄","sr",ROWS.map(v=>v+"줄"),S.sr))+`<p>${COLS[S.sc]}칸 × ${ROWS[S.sr]}줄 = <b>${num(B)}바이트</b>예요. 메모리 4KB면 ${pct(B/4096)}를 써요.</p>`; },
       r:`애플 II의 글자 화면은 40칸 × 24줄이에요.`,
       scene:S=>{ const B=COLS[S.sc]*ROWS[S.sr], m=part("monitor","mn",-170,0,{w:180,d:70,h:140,text:`${COLS[S.sc]}×${ROWS[S.sr]}`,fs:26}), a=part("bar","mem",60,0,{w:60,d:60,h:190,m:"steel"}), b=part("bar","scr",190,0,{w:60,d:60,h:Math.max(6,B/4096*190),m:"sun",grow:1});
         return {B:[m,a,b],L:[under(m,"글자 화면"),above(a,"메모리 4KB",{tone:"mute"}),above(b,num(B)+"바이트",{tone:"sun"}),under(a,"전체"),under(b,"화면이 쓰는 양")],V:[[0,0,220]]}; }},
      {n:"플로피 디스크",k:"직접 해보기",h:"트랙 × 면 × 조각 × 바이트",legend:"대표적인 형식의 트랙·섹터 값으로 계산했어요. 다른 형식도 많아요.",
       b:`<p><b>플로피 디스크</b>는 얇은 자기 원판을 봉투에 넣은 저장 장치예요. 원판은 동심원(트랙)으로, 트랙은 조각(섹터)으로 나뉘어요.</p>`,
       c:S=>{ const f=FL[S.fl], B=f.tr*f.sd*f.sec*f.by; return ctl(picks("크기","fl",FL.map(x=>x.n),S.fl))+`<p>${f.tr}트랙 × ${f.sd}면 × ${f.sec}조각 × ${f.by}바이트 = <b>${num(B)}바이트</b>(약 ${kb(B)})예요. 한글로 약 ${big(B/2)}자, 소설 ${(B/2/200000).toFixed(1)}권쯤이에요.</p>`; },
       r:`형식은 대표적인 것 하나씩 골랐어요. 한글 한 자는 2바이트, 소설 한 권은 20만 자로 어림했어요.`,
       scene:S=>{ const xs=[-230,0,200], B=FL.map((f,i)=>part("computing4Floppy","fd"+i,xs[i],i%2?60:-60,{w:f.sz,d:f.sz,h:8,kind:f.kind,m:i===S.fl?"sun":"navy",hit:["fl",i]}));
         return {B,L:FL.map((f,i)=>i%2?under(B[i],`${f.n} ${kb(f.tr*f.sd*f.sec*f.by)}`,{tone:i===S.fl?"sun":"mute"}):above(B[i],`${f.n} ${kb(f.tr*f.sd*f.sec*f.by)}`,{tone:i===S.fl?"sun":"mute"})),V:[[0,0,60]]}; }},
      {n:"IBM PC",k:"개념",h:"규격을 공개해 PC가 퍼졌어요",legend:"크기는 느낌을 비교한 그림이에요. 트랜지스터 컴퓨터는 예시예요.",
       b:`<p>1981년 IBM이 내놓은 <b>IBM PC</b>는 규격을 공개했어요. 그래서 다른 회사들도 호환 컴퓨터를 만들 수 있었고, 책상 위 컴퓨터가 빠르게 퍼졌어요.</p>`,
       r:`방 하나를 채우던 계산 기계가 책상 위 한 대로 줄어든 길을 한눈에 봐요.`,
       scene:()=>{ const pad=part("pad","room",-290,0,{w:200,d:160,h:6}), cab=seq(4,i=>part("server","cb"+i,-290+((i%2)-.5)*70,(Math.floor(i/2)-.5)*60,{w:30,d:26,h:70,n:3,m:"navy",z:6})), tc=part("server","tc",-90,0,{w:78,d:66,h:104,n:5,m:"navy"}), al=part("hub","al",90,0,{w:96,d:70,h:30,m:"steel",icon:"bolt"}), mo=part("monitor","pc",270,-24,{w:110,d:56,h:96,icon:"play"}), sy=part("hub","sy",270,50,{w:110,d:60,h:18,m:"steel",icon:"bolt"});
         return {B:[pad,...cab,tc,al,mo,sy],L:[under(pad,"에니악 1945",{tone:"mute"}),above(tc,"트랜지스터 1960년대",{tone:"mute"}),under(al,"알테어 1975",{tone:"mute"}),under(sy,"IBM PC 1981",{tone:"sun"})],V:[[0,0,130]]}; }},
      {n:"한글 글꼴",k:"직접 해보기",h:"한글 글자판은 메모리를 많이 먹어요",legend:"조합형의 조각 수(200개)는 예시 값이에요.",
       b:`<p>영문은 8×8 점이면 한 글자가 되지만, 한글은 보통 16×16 점으로 그려요. 한 글자가 32바이트인데 글자는 2,350자나 돼요.</p>`,
       c:S=>ctl(picks("글꼴 방식","hg",["완성형 (글자마다 한 장)","조합형 (조각을 겹쳐서)"],S.hg))+`<p>영문 128자는 ${num(EN)}바이트인데, 한글은 ${S.hg?`조각 200개 × 32바이트 = <b>${num(HC)}바이트</b>예요. 64KB의 10분의 1이 안 돼요.`:`2,350자 × 32바이트 = <b>${num(HG)}바이트</b>(약 ${kb(HG)})예요. 8비트 CPU가 다루는 64KB보다 커요.`}</p>`,
       r:`완성형은 널리 쓰인 한글 2,350자를 한 글자씩 담아요. 조합형은 자음·모음 조각을 겹쳐 그려서 메모리를 아껴요.`,
       scene:S=>{ const h=B=>Math.max(5,B/HG*190), a=part("bar","en",-170,0,{w:70,d:60,h:h(1024),m:"acc",grow:1}), b=part("bar","hg",-30,0,{w:70,d:60,h:h(S.hg?HC:HG),m:S.hg?"green":"bad",grow:1}), c=part("bar","cap",110,0,{w:70,d:60,h:h(65536),m:"steel",grow:1}), mo=part("monitor","mo",270,0,{w:90,d:50,h:84,text:"한글",fs:24});
         return {B:[a,b,c,mo],L:[above(a,"영문 1,024바이트"),above(b,num(S.hg?HC:HG)+"바이트",{tone:S.hg?"ok":"bad"}),above(c,"64KB",{tone:"mute"}),under(a,"영문 128자",{dy:84}),under(b,S.hg?"한글 조합형":"한글 완성형",{dy:84}),under(c,"8비트 CPU 메모리",{dy:84})],V:[[0,0,230]]}; }},
      {n:"BASIC 짜기",k:"직접 해보기",h:"1부터 5까지 더하는 프로그램",
       b:`<p>BASIC은 초기 개인용 컴퓨터가 많이 쓴 쉬운 언어예요. 1부터 5까지 더해 출력하려면 줄을 어떤 순서로 쓸까요? 한 줄씩 골라 봐요.</p>`,
       c:S=>{ const end=S.k>=5; return ctl(end?act("again","다시 해 보기",1):chips("다음 줄","add",OR1.filter(i=>i>=S.k).map(i=>LN[i])))+`<p>${end?"<b>15</b>가 나와요. 1+2+3+4+5=15예요. 같은 두 줄을 5번 되풀이한 거예요.":S.msg||`${S.k}줄을 썼어요. 다음 줄을 골라요.`}</p>`; },
       r:`FOR와 NEXT는 같은 일을 되풀이하라는 말이에요. 앞에서 본 ‘0이 아니면 가기’와 닮았어요.`,
       scene:S=>{ const B=seq(S.k,i=>({id:"ln"+i,x:-290,y:-130+i*52,z:0,w:310,d:42,h:26,face:`${(i+1)*10} ${LN[i]}`,fs:19,tone:"mono"})), m=part("monitor","scr",200,0,S.k>=5?{text:"15",fs:30}:{});
         return {B:[...B,m],L:[under(m,S.k>=5?"출력: 15":"출력 화면",{tone:S.k>=5?"sun":"mute"}),...(S.k?[]:[{id:"em",x:-140,y:-110,z:0,dy:0,text:"아직 빈 프로그램",tone:"mute"}])],V:[[-290,-140,0],[300,120,110]]}; }},
      {n:"연표 맞추기",k:"직접 해보기",h:"앱에서 만난 일을 순서대로 놓아요",
       b:`<p>이 앱에서 만난 일을 시간 순서로 놓아 봐요. 아직 놓지 않은 것 중 가장 먼저 일어난 일을 한 장씩 골라요.</p>`,
       c:S=>{ const end=S.tk>=6; return ctl(end?act("again3","다시 해 보기",1):`<div class="lb">가장 먼저 일어난 일은?</div><div class="picks">${OR2.filter(i=>i>=S.tk).map(i=>`<button type="button" data-set="tl" data-val="${i}" aria-pressed="false">${TL[i][1]}</button>`).join("")}</div>`)+`<p>${end?"<b>모두 맞혔어요!</b> 1804년 자카드 직기에서 1981년 IBM PC까지 177년이에요.":S.msg||`${S.tk}장을 놓았어요. 다음은 무엇일까요?`}</p>`; },
       r:`연도는 널리 알려진 값이에요. 시작, 완성, 발표 시점이 달라서 책마다 조금씩 다른 일도 있어요.`,
       scene:S=>{ const B=TL.map((t,i)=>i<S.tk?{id:"tl"+i,x:-290+i*100,y:-30,z:0,w:80,d:60,h:30+(t[0]-1800)*.4,face:String(t[0]),fs:22,tone:"acc"}:{id:"tl"+i,x:-290+i*100,y:-30,z:0,w:80,d:60,h:30,face:"?",fs:26,tone:"ghost thin"});
         return {B,L:TL.slice(0,S.tk).map((t,i)=>i%2?under(B[i],t[1]):above(B[i],t[1])),V:[[0,0,140]]}; }}
    ]};
})();
