"use strict";
/* ═════════ 4장 되돌아가지 않는 세계 ═════════
   새 부품: thermo4Gas(분자 상자), thermo4Coin(동전), thermo4Piston(피스톤 통) */
SIZE.thermo4Gas=[300,170,70]; SIZE.thermo4Coin=[60,60,14]; SIZE.thermo4Piston=[110,110,150];
// 분자 상자: dots=[[u,v,색],…] (u,v는 0~1), mid=칸막이 위치(0~1), gate=칸막이에 구멍, grid=바닥 칸 수, rad=분자 반지름
ART.thermo4Gas=(w,d,h,o)=>{
  const dots=o.dots||[], r=o.rad||5, mid=o.mid, z0=6, hh=h-z0, c4=[MAT.acc[1],MAT.sun[1],MAT.bad[1],MAT.violet[1]];
  const px=u=>5+u*(w-10), py=v=>5+v*(d-10), mx=mid==null?null:w*mid;
  const ball=q=>{ const x=px(q[0]), y=py(q[1]), [a,b]=P(x,y,z0+r); return disc(x,y,z0,r*.8,"rgba(20,30,50,.2)",NOL)+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}" style="fill:${c4[q[2]||0]};stroke:rgba(20,30,50,.4);stroke-width:1"/><circle class="n" cx="${(a-r*.3).toFixed(1)}" cy="${(b-r*.3).toFixed(1)}" r="${(r*.3).toFixed(1)}" style="fill:rgba(255,255,255,.55)"/>`; };
  const by=(a,b)=>px(a[0])+py(a[1])-px(b[0])-py(b[1]);
  let s=cube(0,0,0,w,d,z0,MAT.steel)+onT(5,5,w-10,d-10,z0,"#f2f6fa")+onF(0,z0,w,hh,0,"rgba(170,190,215,.3)")+onR(0,z0,d,hh,0,"rgba(170,190,215,.24)");
  if(o.grid) for(let i=1;i<o.grid;i++){ const t=5+i*(w-10)/o.grid, u=5+i*(d-10)/o.grid; s+=line([[t,5,z0],[t,d-5,z0]],"rgba(60,80,110,.35)",1.2)+line([[5,u,z0],[w-5,u,z0]],"rgba(60,80,110,.35)",1.2); }
  s+=dots.filter(q=>mx==null||px(q[0])<mx).sort(by).map(ball).join("");
  if(mx!=null){ const wh=hh*.85; if(o.gate) s+=cube(mx-2,0,z0,4,d*.36,wh,MAT.steel)+cube(mx-2,d*.64,z0,4,d*.36,wh,MAT.steel); else s+=cube(mx-2,0,z0,4,d,wh,MAT.steel); }
  s+=dots.filter(q=>mx!=null&&px(q[0])>=mx).sort(by).map(ball).join("");
  return s+cube(0,d-4,z0,w,4,5,MAT.steel)+cube(w-4,0,z0,4,d-4,5,MAT.steel);
};
// 동전: face가 "앞"이면 노랑, "뒤"면 은색
ART.thermo4Coin=(w,d,h,o)=>{ const r=Math.min(w,d)/2-2, x=w/2, y=d/2; return cyl(x,y,0,r,h,o.side==="앞"?MAT.sun:MAT.steel)+disc(x,y,h,r*.8,"rgba(255,255,255,.3)",NOL)+word(o.side||"","T",x,y,h,r*.8,"#23211d"); };
// 피스톤 통: lift(0~1)만큼 기체가 부풀고, hot(0~1)이 높을수록 붉어요
ART.thermo4Piston=(w,d,h,o)=>{ const r=Math.min(w,d)/2-6, x=w/2, y=d/2, lift=Math.max(0,Math.min(1,o.lift??.5)), hot=o.hot??.3, gm=hot>.66?MAT.bad:hot>.33?MAT.sun:MAT.acc, gh=(h-52)*(.15+.85*lift);
  return cyl(x,y,0,r+5,6,MAT.steel)+cyl(x,y,6,r,gh,gm)+cyl(x,y,6+gh,r+2,9,MAT.navy)+cube(x-4,y-4,15+gh,8,8,h-23-gh,MAT.steel)+cube(x-16,y-16,h-8,32,32,8,MAT.navy); };

/* ───────── 1. 열의 규칙 세 가지 ───────── */
const LAWS=(()=>{
  const TEMPS=[20,50,80], TT=["acc","sun","bad"], U0=1000, sg=v=>v>0?"+"+v:v<0?"−"+(-v):"0";
  const cup=(id,x,t,hit)=>({id,x:x-45,y:-45,z:0,w:90,d:90,h:70,...CYL,tone:TT[t],...(hit?{hit}:{})});
  const PRC=[["부피 고정","ΔU = Q"],["열 차단","ΔU = −W"],["온도 고정","Q = W"],["한 바퀴","Q = W"]];
  const SC=[["용기 가열",300,0],["가열 + 팽창",500,300],["단열 압축",0,-200],["방열 + 냉각",-300,0],["단열 팽창",0,200]];
  const TH=353.15, TCL=293.15, QJ=836, dS=d=>(d?1:-1)*QJ/TH+(d?-1:1)*QJ/TCL;
  const fmtT=t=>t>=10?t.toFixed(0):t>=1?t.toFixed(1):t.toFixed(3);
  const MC=[["공짜로 일을 더 내는 바퀴",100,150,0],["열 100 J을 모두 일로",100,100,0],["열 100 J로 일 40 J",100,40,60]];
  const verdict=m=>m[2]>m[1]?"1법칙 위반":m[3]<=0?"2법칙 위반":"가능해요";
  const SIT=[["얼음물",-1,"얼음물이 저절로 미지근해져요. 열이 뜨거운 곳에서 찬 곳으로 가니 어느 법칙도 안 어겨요."],
    ["한쪽 끓음",2,"미지근한 물의 한쪽이 저절로 끓어요. 열이 찬 쪽에서 뜨거운 쪽으로 가는 셈이라 2법칙을 어겨요."],
    ["공짜 전기",1,"연료 없이 영원히 전기를 내는 발전기예요. 에너지가 어디서도 안 오니 1법칙을 어겨요."],
    ["열을 다 일로",2,"열을 버리지 않고 모두 일로 바꾸는 엔진이에요. 2법칙을 어겨요."],
    ["0 K 냉각",3,"물체를 0 K까지 식히는 냉각기예요. 유한한 단계로는 못 닿으니 3법칙을 어겨요."],
    ["온도계 C",0,"A=C, B=C인데 A와 B 사이에 열이 흘러요. 0법칙을 어겨요."]];
  const steps=[
    {n:"0법칙",k:"직접 해보기",h:"온도계가 같은 눈금이면",
     b:`<p>같은 온도계 C를 컵 A와 B에 차례로 대요(컵을 누르면 C가 옮겨 가요). <b>0법칙</b>은 C와 열평형인 두 물체는 서로도 열평형이라는 약속이에요.</p>`,
     c:S=>{ const a=TEMPS[S.ta], b=TEMPS[S.tb]; return ctl(picks("컵 A","ta",TEMPS.map(t=>t+" °C"),S.ta)+picks("컵 B","tb",TEMPS.map(t=>t+" °C"),S.tb))+`<p>C는 A에서 <b>${a} °C</b>, B에서 <b>${b} °C</b>예요. ${a===b?"눈금이 같아서 열이 흐르지 않아요.":`눈금이 달라서 열이 ${a>b?"A에서 B로":"B에서 A로"} 흘러요.`}</p>`; },
     r:`열평형은 열이 더는 한쪽으로 흐르지 않는 상태예요.`,
     hud:S=>[["컵 A",TEMPS[S.ta]+" °C",0],["컵 B",TEMPS[S.tb]+" °C",0],["A와 B",S.ta===S.tb?"열평형":"열이 흘러요",1]],
     scene:S=>{ const a=cup("ca",-170,S.ta,["pr",0]), b=cup("cb",170,S.tb,["pr",1]), tx=S.pr?110:-110, t=TEMPS[S.pr?S.tb:S.ta], cs={id:"th",x:tx-7,y:-7,z:0,w:14,d:14,h:110,tone:"ghost"}, hg={id:"mer",x:tx-4,y:-4,z:0,w:8,d:8,h:20+(t-20)*1.1,tone:"bad"}, same=S.ta===S.tb;
       return {B:[a,b,cs,hg],L:[above(a,`컵 A ${TEMPS[S.ta]} °C`),above(b,`컵 B ${TEMPS[S.tb]} °C`),{id:"tl",x:tx,y:0,z:0,dy:38,text:`온도계 C ${t} °C`,tone:"sun"}],W:[{...link(a,b,{off:55}),tone:same?"mute":"road",flow:same?null:{...go2(1.4,"sun",2),rev:S.ta<S.tb?1:0}}],V:[[-230,-60,0],[230,60,0]]}; }},
    {n:"1법칙",k:"직접 해보기",h:"에너지는 새로 생기지 않아요",
     b:`<p>기체가 열 Q를 받고 일 W를 하면 속 에너지는 <b>ΔU = Q − W</b>만큼 변해요. 에너지가 생기거나 사라지지 않고 모양만 바뀐다는 <b>1법칙</b>이에요.</p>`,
     c:S=>{ const d=S.q-S.w; return ctl(range("받은 열 Q","q",S.q,0,600,50,S.q+" J","0 J","600 J")+range("한 일 W","w",S.w,0,600,50,S.w+" J","0 J","600 J"))+`<p>ΔU = ${S.q} − ${S.w} = <b>${sg(d)} J</b>. ${d>0?"속 에너지가 늘어서 기체가 더 뜨거워져요.":d<0?"속 에너지가 줄어서 기체가 식어요.":"들어온 만큼 나가서 온도가 그대로예요."}</p>`; },
     r:`Q는 받으면 +, W는 기체가 밖으로 하면 +로 정했어요. 책에 따라 W의 부호를 반대로 쓰기도 해요.`,
     hud:S=>[["받은 열 Q",S.q+" J",0],["한 일 W",S.w+" J",0],["속 에너지 ΔU",sg(S.q-S.w)+" J",1]],
     scene:S=>{ const d=S.q-S.w, pis=part("thermo4Piston","pis",-120,0,{lift:.25+S.w/800,hot:Math.max(0,Math.min(1,(U0+d-400)/1200))}), src={id:"src",x:-340,y:-40,z:0,w:80,d:80,h:24,...CYL,tone:"sun"},
         bq=part("bar","bq",40,0,{h:Math.max(3,S.q*.2),m:"sun",grow:1}), bw=part("bar","bw",185,0,{h:Math.max(3,S.w*.2),m:"acc",grow:1}), bu=part("bar","bu",330,0,{h:Math.max(3,Math.abs(d)*.2),m:d<0?"bad":"green",grow:1});
       return {B:[src,pis,bq,bw,bu],L:[above(src,"열 Q",{tone:"sun"}),above(bq,`Q ${S.q}`),above(bw,`W ${S.w}`),above(bu,`ΔU ${sg(d)}`,{tone:d<0?"bad":""}),under(pis,"기체")],W:[{...link(src,pis),flow:S.q?go2(1.4,"sun",2):null}]}; }},
    {n:"부호",k:"직접 해보기",h:"받으면 +, 내보내면 −",
     b:`<p>기체가 <b>열을 받으면 Q가 +</b>, 기체가 <b>일을 하면 W가 +</b>예요. 단열은 열을 막았다는 뜻이에요.</p>`,
     c:S=>{ const [,q,w]=SC[S.sc]; return ctl(picks("어떤 일이 일어났나요?","sc",SC.map(s=>s[0]),S.sc))+`<p>Q = <b>${sg(q)} J</b>(${q>0?"열을 받아요":q<0?"열을 내보내요":"열 없음"}), W = <b>${sg(w)} J</b>(${w>0?"일을 해요":w<0?"일을 받아요":"일 없음"}). ΔU = <b>${sg(q-w)} J</b></p>`; },
     r:`기체가 눌려서 일을 받으면 W는 −가 돼요. 자전거 펌프를 빨리 누르면 공기가 따뜻해지는 까닭이에요.`,
     hud:S=>{ const [,q,w]=SC[S.sc]; return [["Q",sg(q)+" J",0],["W",sg(w)+" J",0],["ΔU",sg(q-w)+" J",1]]; },
     scene:S=>{ const [,q,w]=SC[S.sc], d=q-w, pis=part("thermo4Piston","pis",0,0,{lift:w>0?.8:w<0?.2:.5,hot:d>0?.85:.1});
       return {B:[pis],L:[{id:"lq",x:-155,y:0,z:70,dy:-28,text:q?`열 ${sg(q)} J`:"열 없음",tone:q?"sun":"mute"},{id:"lw",x:0,y:0,z:235,dy:-22,text:w?`일 ${sg(w)} J`:"일 없음",tone:w?"":"mute"},under(pis,"기체")],
         W:[...(q?[{p:q>0?[[-230,0,70],[-80,0,70]]:[[-80,0,70],[-230,0,70]],arrow:1,tone:"sun thick"}]:[]),...(w?[{p:w>0?[[0,0,170],[0,0,225]]:[[0,0,225],[0,0,170]],arrow:1,tone:"acc thick"}]:[])],V:[[-250,-60,0],[80,60,0],[0,0,245]]}; }},
    {n:"특수한 경우",k:"직접 해보기",h:"하나가 0이면 식이 쉬워져요",
     b:`<p>부피가 그대로면 W = 0, 열을 막으면 Q = 0이에요. 알려 준 값 하나로 나머지를 구해 봐요.</p>`,
     c:S=>{ const a=S.amt, q=[a,0,a,a][S.proc], w=[0,a,a,a][S.proc]; return ctl(picks("어떤 변화일까요?","proc",PRC.map(p=>p[0]),S.proc)+range("알려 준 값","amt",S.amt,100,600,50,S.amt+" J","100 J","600 J"))+`<p>${["밀 곳이 없어서 받은 열이 모두 속 에너지가 돼요.","일한 만큼 속 에너지가 줄어서 식어요.","온도가 같아서 받은 열이 모두 일이 돼요.","처음으로 돌아와서 열의 합이 한 일과 같아요."][S.proc]} Q = ${q} J, W = ${w} J, ΔU = <b>${sg(q-w)} J</b></p>`; },
     r:`이상기체는 온도가 같으면 속 에너지도 같아요.`,
     hud:S=>{ const a=S.amt, q=[a,0,a,a][S.proc], w=[0,a,a,a][S.proc]; return [["변화",PRC[S.proc][0],0],["식",PRC[S.proc][1],1],["ΔU",sg(q-w)+" J",1]]; },
     scene:S=>{ const st=[[.35,.85],[.85,.12],[.85,.45],[.5,.45]], B=PRC.map((p,i)=>part("thermo4Piston","p"+i,-240+i*160,0,{w:90,d:90,h:130,lift:st[i][0],hot:st[i][1],hit:["proc",i]}));
       return {B,L:[...B.map((b,i)=>under(b,PRC[i][0],{tone:i===S.proc?"sun":"mute"})),above(B[S.proc],PRC[S.proc][1],{tone:"sun"})],V:[[-290,-60,0],[290,60,0]]}; }},
    {n:"2법칙",k:"직접 해보기",h:"열이 흐르는 방향이 있어요",
     b:`<p>1법칙은 에너지의 합만 따져요. 뜨거운 컵에서 찬 컵으로 가든 반대로 가든 합은 같아요. 그런데 실제로는 한쪽만 일어나요. 그 방향을 정하는 것이 <b>2법칙</b>이에요.</p>`,
     c:S=>{ const d=dS(S.dir); return ctl(picks("열 836 J이 옮겨 가요","dir",["뜨거운 컵 → 찬 컵","찬 컵 → 뜨거운 컵"],S.dir))+`<p>한쪽이 잃은 만큼 다른 쪽이 얻으니 1법칙은 둘 다 통과해요. ‘열 ÷ 온도’를 더하면 <b>${d>0?"+":"−"}${Math.abs(d).toFixed(2)} J/K</b>예요. ${d>0?"합이 늘어서 저절로 일어나요.":"합이 줄어서 저절로는 안 일어나요."}</p>`; },
     r:`이 값이 엔트로피 변화예요(뒤에서 자세히 배워요). 에어컨은 전기로 일을 해 주어서 열을 반대로 보내요(hvac 앱).`,
     hud:S=>[["엔트로피 합",(dS(S.dir)>0?"+":"−")+Math.abs(dS(S.dir)).toFixed(2)+" J/K",1],["저절로",S.dir?"안 일어나요":"일어나요",1]],
     scene:S=>{ const a=cup("ca",-170,2), b=cup("cb",170,0), rev=S.dir?1:0;
       return {B:[a,b],L:[above(a,"뜨거운 컵 80 °C"),above(b,"찬 컵 20 °C"),{id:"mid",x:0,y:0,z:60,dy:-30,text:S.dir?"저절로는 안 돼요":"저절로 흘러요",tone:S.dir?"bad":"sun"}],W:[{...link(a,b),flow:{...go2(1.3,S.dir?"bad":"sun",3),rev}}]}; }},
    {n:"3법칙",k:"직접 해보기",h:"0 K는 가까이 갈 수만 있어요",legend:"단계마다 온도가 반으로 줄어든다고 놓은 모형이에요.",
     b:`<p>식힐수록 온도는 <b>0 K</b>에 가까워져요. <b>3법칙</b>은 유한한 단계로는 0 K에 닿을 수 없다는 법칙이에요.</p>`,
     c:S=>{ const t=300/2**S.nc; return ctl(range("식히는 단계","nc",S.nc,0,12,1,S.nc+"단계","0단계","12단계"))+`<p>${S.nc}단계 뒤 온도는 <b>${fmtT(t)} K</b>예요. 단계마다 반으로 줄어도 0 K에는 닿지 않아요.</p>`; },
     r:`실험실에서 0 K에 아주 가깝게 식힌 기록이 있어요. 그래도 0 K 자체에는 닿지 못해요.`,
     hud:S=>[["단계",S.nc+"단계",0],["온도",fmtT(300/2**S.nc)+" K",1]],
     scene:S=>{ const v=seq(13,i=>300/2**i), B=chart(v,{sp:48,w:34,d:60,unit:.55,id:"t",tone:i=>i===S.nc?"sun":"acc"}); return {B,L:[above(B[S.nc],fmtT(v[S.nc])+" K",{tone:"sun"}),under(B[0],"처음 300 K"),under(B[12],"12단계")],V:[[0,0,190]]}; }},
    {n:"영구기관",k:"직접 해보기",h:"공짜 일은 없어요",
     b:`<p>연료 없이 계속 일하는 기계를 <b>영구기관</b>이라고 불러요. 에너지를 새로 만드는 것은 1법칙이, 받은 열을 남김없이 일로 바꾸는 것은 2법칙이 막아요.</p>`,
     c:S=>{ const m=MC[S.mc]; return ctl(picks("어떤 기계일까요?","mc",MC.map(x=>x[0]),S.mc))+`<p>받은 열 ${m[1]} J, 일 ${m[2]} J, 버린 열 ${m[3]} J이에요. ${["내보낸 일이 받은 열보다 커요. 없는 에너지를 쓰는 기계예요.","버릴 열이 없어요. 열기관은 차가운 곳으로 열을 꼭 버려야 해요.","받은 열이 일과 버린 열로 나뉘고 합이 맞아요. 만들 수 있어요."][S.mc]}</p>`; },
     r:`영구기관 설계는 따져 보면 어딘가에서 에너지가 들어오거나 열이 새고 있었어요.`,
     hud:S=>[["판정",verdict(MC[S.mc]),1],["받은 열",MC[S.mc][1]+" J",0],["일",MC[S.mc][2]+" J",0]],
     scene:S=>{ const m=MC[S.mc], v=verdict(m), pis=part("thermo4Piston","pis",-150,0,{lift:.6,hot:.6,st:v==="가능해요"?"ok":"bad"}), bi=part("bar","bi",70,0,{h:Math.max(3,m[1]*1.2),m:"sun",grow:1}), bw=part("bar","bw",170,0,{h:Math.max(3,m[2]*1.2),m:"acc",grow:1}), bl=part("bar","bl",270,0,{h:Math.max(3,m[3]*1.2),m:"navy",grow:1});
       return {B:[pis,bi,bw,bl],L:[above(pis,v,{tone:v==="가능해요"?"ok":"bad"}),above(bi,`열 ${m[1]}`),under(bw,`일 ${m[2]}`,{dy:80,tone:""}),above(bl,`버림 ${m[3]}`),under(pis,"기계")]}; }},
    {n:"판단하기",k:"직접 해보기",h:"어느 법칙을 어겼을까요?",
     b:`<p>법칙 네 개를 손에 쥐었어요. 상황을 고르면 어느 법칙을 어기는지 알려 줘요.</p>`,
     c:S=>ctl(picks("이런 일이 있다면","jd",SIT.map(s=>s[0]),S.jd))+`<p>${SIT[S.jd][2]}</p>`,
     r:`법칙은 어떤 기계도 넘지 못하는 선이에요. 새 기계를 소개하는 글을 읽을 때 이 선부터 확인해 봐요.`,
     hud:S=>[["어긴 법칙",SIT[S.jd][1]<0?"없음":SIT[S.jd][1]+"법칙",1]],
     scene:S=>{ const w=SIT[S.jd][1], B=seq(4,i=>({id:"law"+i,x:-275+i*150,y:-50,z:0,w:100,d:100,h:i===w?150:40,face:i+"법칙",fs:22,tone:i===w?"bad":"acc"}));
       return {B,L:[w<0?{id:"ok",x:0,y:0,z:60,dy:-34,text:"어느 법칙도 안 어겨요",tone:"ok"}:above(B[w],"이 법칙을 어겨요",{tone:"bad"})]}; }}
  ];
  return {id:"laws",title:"열의 규칙 세 가지",sub:"0법칙부터 3법칙까지, 열이 따르는 약속을 손으로 확인해요.",legend:EX,key:"열역학 법칙 0법칙 1법칙 2법칙 3법칙 영구기관 에너지 보존 절대영도",
    init:()=>({step:0,ta:0,tb:2,pr:0,q:300,w:200,sc:0,proc:0,amt:300,dir:0,nc:3,mc:0,jd:0}),
    goals:[["0법칙: 온도의 뜻",0],["1법칙 ΔU = Q − W",1],["열과 일의 부호",2],["2법칙: 열의 방향",4],["3법칙: 0 K",5],["영구기관은 안 돼요",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ───────── 2. 경우의 수 세기 ───────── */
const MICRO=(()=>{
  const lf=(()=>{ const a=[0]; for(let i=1;i<=2000;i++) a.push(a[i-1]+Math.log(i)); return a; })();
  const lnC=(n,k)=>k<0||k>n?-Infinity:lf[n]-lf[k]-lf[n-k], comb=(n,k)=>Math.round(Math.exp(lnC(n,k))), KB=1.380649e-23;
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", sup=e=>(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>SUP[+c]).join("");
  const sci=v=>{ if(!(v>0)) return "0"; const e=Math.floor(Math.log10(v)), m=v/10**e; return (m>=9.95?"1.0":m.toFixed(1))+"×10"+sup(m>=9.95?e+1:e); };
  const erf=x=>{ const t=1/(1+.3275911*Math.abs(x)), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x); return x<0?-y:y; };
  const Phi=z=>.5*(1+erf(z/Math.SQRT2));
  // N개 중 왼쪽에 있는 수가 구간에 들어올 확률
  const mass=(N,lo,hi)=>{ if(N<=2000){ let s=0; for(let k=Math.max(0,Math.ceil(lo));k<=Math.min(N,Math.floor(hi));k++) s+=Math.exp(lnC(N,k)-N*Math.LN2); return s; } const sd=Math.sqrt(N)/2; return Phi((hi-N/2)/sd)-Phi((lo-N/2)/sd); };
  const fbin=(N,i)=>mass(N,i===0?0:N*(i-.5)/10,i===10?N:N*(i+.5)/10-1e-9);
  const NS=[10,100,1000,100000], NL=["10개","100개","1,000개","10만 개"];
  const pc1=p=>p>.99995?"거의 100%":(p*100).toFixed(1)+"%";
  const R0=rng(3), UV=seq(100,()=>[R0(),R0()]);
  const deal=(n,left,seed)=>{ const r=rng(seed), side=seq(n,i=>i<left?0:1); for(let i=n-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [side[i],side[j]]=[side[j],side[i]]; } return side.map((s,i)=>[s?.53+UV[i][0]*.44:.03+UV[i][0]*.44,UV[i][1]*.94+.03,i?0:1]); };
  const BIN=k=>k<=29?0:k<=39?1:k<=46?2:k<=53?3:k<=60?4:k<=70?5:6, BL=["29↓","30~39","40~46","47~53","54~60","61~70","71↑"];
  const years=n=>{ const s=2**n/1e9; return s<1?"1초도 안 걸려요":s<86400*365?(s<3600?num(s)+"초":s<86400?num(s/3600)+"시간":num(s/86400)+"일")+" 걸려요":sci(s/3.15576e7)+"년 걸려요"; };
  const sim0=S=>{ const r=rng(21), m={dots:seq(60,i=>[r()*.46+.02,r()*.94+.03,i?0:1]),t:0,hist:[60]}; S.rs=rng(41); S.sim=m; };
  const refl=x=>x<0?-x:x>1?2-x:x;
  const leftOf=m=>m.dots.filter(p=>p[0]<.5).length;
  const steps=[
    {n:"동전 넷",k:"직접 해보기",h:"앞뒤 모양은 모두 몇 가지?",
     b:`<p>동전 4개를 던지면 앞뒤 모양이 나와요. 동전마다 두 가지씩이라 모양은 2 × 2 × 2 × 2 = <b>16가지</b>예요. 동전을 눌러 뒤집어 봐요.</p>`,
     c:S=>{ const k=seq(4,i=>S["c"+i]).reduce((a,b)=>a+b,0); return ctl(act("toss","던지기"))+`<p>지금 모양은 <b>${seq(4,i=>S["c"+i]?"앞":"뒤").join(" ")}</b>이에요. 이 모양 하나가 나올 확률은 16분의 1이에요.</p><p>앞면이 ${k}개인 모양은 ${comb(4,k)}가지예요.</p>`; },
     r:`하나하나의 구체적인 모양을 <b>미시 상태</b>라고 불러요. 이 레슨에서 센 ‘경우’가 바로 그거예요.`,
     hud:S=>{ const k=seq(4,i=>S["c"+i]).reduce((a,b)=>a+b,0); return [["앞면",k+"개",0],["전체 모양","16가지",0],["지금 모양","1/16",1]]; },
     scene:S=>{ const B=seq(4,i=>part("thermo4Coin","c"+i,-195+i*130,0,{side:S["c"+i]?"앞":"뒤",hit:["c"+i,1-S["c"+i]]})); return {B,L:B.map((b,i)=>under(b,`${i+1}번`)),V:[[-250,-50,0],[250,50,40]]}; }},
    {n:"앞면 개수",k:"직접 해보기",h:"같은 개수라도 모양이 여럿",
     b:`<p>‘앞이 몇 개인가’만 보면 모양이 묶여요. 앞이 2개인 모양은 여러 가지예요. 이렇게 묶인 가짓수를 <b>경우의 수</b>라고 불러요.</p>`,
     c:S=>{ const k=S.kk, list=[]; for(let m=0;m<16;m++){ const bits=seq(4,i=>m>>i&1); if(bits.reduce((a,b)=>a+b,0)===k) list.push(bits.map(x=>x?"앞":"뒤").join("")); } return ctl(range("앞면 개수","kk",k,0,4,1,k+"개","0개","4개"))+`<p>앞면이 ${k}개인 경우는 <b>${comb(4,k)}가지</b>예요.</p><p>${list.join(" · ")}</p>`; },
     r:`4개 중 k개를 고르는 방법을 조합 C(4, k)라고 해요. 값은 1, 4, 6, 4, 1로 이어져요.`,
     hud:S=>[["앞면",S.kk+"개",0],["경우의 수",comb(4,S.kk)+"가지",1],["확률",pct(comb(4,S.kk)/16),0]],
     scene:S=>{ const v=seq(5,k=>comb(4,k)), B=chart(v,{sp:90,w:64,d:64,unit:24,id:"k",tone:i=>i===S.kk?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,`앞 ${i}개`,{tone:i===S.kk?"sun":"mute"})),above(B[S.kk],`${v[S.kk]}가지`,{tone:"sun"})]}; }},
    {n:"동전 N개",k:"직접 해보기",h:"가운데가 점점 우뚝해져요",
     b:`<p>동전을 늘리면 모양은 두 배씩 늘어요. 그런데 ‘반반’에 가까운 묶음은 훨씬 빠르게 커져요.</p>`,
     c:S=>{ const n=S.nn, c=comb(n,n/2); return ctl(range("동전 수 N","nn",n,4,30,2,n+"개","4개","30개"))+`<p>모양은 모두 <b>${num(2**n)}가지</b>예요. 반반(앞 ${n/2}개)인 모양이 <b>${num(c)}가지</b>로 전체의 ${(c/2**n*100).toFixed(1)}%예요.</p>`; },
     r:`모양 하나하나는 확률이 똑같아요. 반반 묶음에 모양이 많이 들어 있어서 흔할 뿐이에요.`,
     hud:S=>[["동전",S.nn+"개",0],["전체 모양",num(2**S.nn)+"가지",0],["반반 묶음",pct(comb(S.nn,S.nn/2)/2**S.nn),1]],
     scene:S=>{ const n=S.nn, v=seq(n+1,k=>comb(n,k)), mx=Math.max(...v), sp=Math.min(60,560/(n+1)), B=chart(v,{sp,w:sp*.78,d:60,unit:190/mx,id:"n",lag:6,tone:i=>i===n/2?"sun":"acc"}); return {B,L:[above(B[n/2],`반반 ${num(v[n/2])}가지`,{tone:"sun"}),under(B[0],"앞 0개"),under(B[n],`앞 ${n}개`)],V:[[0,0,215]]}; }},
    {n:"분자 100개",k:"직접 해보기",h:"두 칸에 흩어져 있어요",legend:SIM,
     b:`<p>칸막이로 나뉜 상자의 왼쪽에 분자 100개가 모여 있어요. 칸막이를 열고 섞을 때마다 분자는 왼쪽과 오른쪽 어디에나 있을 수 있어요.</p>`,
     c:S=>{ const l=S.mx?S.lc:100; return ctl(act("mix","칸막이 열고 한 번 섞기")+act("mix1k","천 번 더 섞어 보기",1))+`<p>왼쪽 <b>${l}개</b>, 오른쪽 <b>${100-l}개</b>예요. ${S.tn?`${num(S.tn)}번 섞는 동안 가장 치우친 때도 ${50+S.ex}개 대 ${50-S.ex}개였어요.`:"버튼을 눌러 섞어 봐요."}</p>`; },
     r:`실제 기체 분자는 10²³개쯤이에요. 여기서는 100개로 줄여서 세어 봐요.`,
     hud:S=>[["왼쪽",(S.mx?S.lc:100)+"개",0],["오른쪽",(S.mx?100-S.lc:0)+"개",0],["섞은 횟수",num(S.tn)+"번",1]],
     scene:S=>{ const g=part("thermo4Gas","gas",0,-50,{w:300,d:170,h:70,rad:3.6,mid:S.mx?null:.5,dots:S.mx?deal(100,S.lc,1000+S.mx*7):deal(100,100,5)}), tot=Math.max(1,S.tn), B=chart(S.hb.map(x=>x/tot),{y:105,sp:62,w:46,d:46,unit:130,id:"h",tone:i=>i===3?"sun":"acc"});
       return {B:[g,...B],L:[above(g,S.mx?"칸막이를 열었어요":"칸막이가 닫혀 있어요",{tone:"sun",dy:-30}),...B.map((b,i)=>under(b,BL[i],{tone:"mute",...(i%2?{dy:135}:{})})),...(S.tn?[above(B[3],"가장 흔한 쪽",{tone:"sun"})]:[])],V:[[0,-135,0],[0,170,0]]}; }},
    {n:"한 점에 몰려요",k:"직접 해보기",h:"분자가 많을수록 반반이 확실",legend:"작은 수는 정확히 세었고, 큰 수는 정규분포로 어림했어요.",
     b:`<p>분자 수 N을 바꾸며 왼쪽 몫이 얼마가 될지 막대로 봐요. N이 크면 거의 반반인 곳에만 확률이 남아요.</p>`,
     c:S=>{ const N=NS[S.pn], p=mass(N,N*.45,N*.55); return ctl(picks("분자 수 N","pn",NL,S.pn))+`<p>왼쪽 몫이 45~55%일 확률은 <b>${pc1(p)}</b>예요. ${S.pn<2?"아직은 크게 치우칠 수 있어요.":"거의 반반만 보게 돼요."}</p>`; },
     r:`그래서 눈에 보이는 큰 물체에서는 열이나 압력이 제멋대로 요동치지 않아요.`,
     hud:S=>[["분자 수",NL[S.pn],0],["45~55%일 확률",pc1(mass(NS[S.pn],NS[S.pn]*.45,NS[S.pn]*.55)),1]],
     scene:S=>{ const v=seq(11,i=>fbin(NS[S.pn],i)), B=chart(v,{sp:56,w:42,d:60,unit:190,id:"f",tone:i=>i===5?"sun":"acc"}); return {B,L:[under(B[0],"왼쪽 0%"),under(B[5],"50%"),under(B[10],"100%"),above(B[5],pc1(v[5]),{tone:"sun"})],V:[[0,0,215]]}; }},
    {n:"모두 한쪽",k:"직접 해보기",h:"한쪽으로 몰릴 확률은요?",legend:"1초에 10억 번 섞어 본다고 놓고 어림했어요.",
     b:`<p>분자 N개가 모두 왼쪽에 있는 모양은 딱 1가지, 전체는 2<sup>N</sup>가지예요. N이 커지면 이 확률은 믿기 어려울 만큼 작아져요.</p>`,
     c:S=>{ const n=S.na; return ctl(range("분자 수 N","na",n,1,100,1,n+"개","1개","100개"))+`<p>확률은 1 ÷ 2<sup>${n}</sup> ≈ <b>${n<=20?"1/"+num(2**n):sci(2**-n)}</b>이에요. 처음 나올 때까지 평균 ${years(n)}${n>=90?` (우주 나이 약 138억 년보다 훨씬 길어요)`:""}</p>`; },
     r:`상자 속 분자는 10²³개쯤이라서 모두 한쪽에 모일 확률은 사실상 0이에요.`,
     hud:S=>[["분자 수",S.na+"개",0],["모두 왼쪽일 확률",S.na<=20?"1/"+num(2**S.na):sci(2**-S.na),1]],
     scene:S=>{ const n=Math.min(100,S.na), a=part("thermo4Gas","ga",-170,0,{w:240,d:150,h:60,rad:3.4,mid:.5,gate:1,dots:deal(n,n,5)}), b=part("thermo4Gas","gb",170,0,{w:240,d:150,h:60,rad:3.4,mid:.5,gate:1,dots:deal(n,Math.round(n/2),7)});
       return {B:[a,b],L:[above(a,"모두 왼쪽 (1가지)",{tone:"sun"}),above(b,"반반 (아주 많은 가지)")],V:[[0,-110,0],[0,110,0]]}; }},
    {n:"칸막이 열기",k:"직접 해보기",h:"열면 흩어지고, 닫으면 갇혀요",legend:SIM,auto:["run",16],
     b:`<p>왼쪽에 몰린 분자 60개를 풀어 줘요. 칸막이를 열면 분자가 퍼져서 왼쪽 수가 30 언저리에서 흔들려요.</p>`,
     c:S=>ctl(picks("칸막이","op",["닫아 둠","열어 둠"],S.op)+playBtn("run","움직이기",16)+GAP+act("reset","처음으로",1))+`<p>왼쪽 <b>${leftOf(S.sim)}개</b>, 오른쪽 <b>${60-leftOf(S.sim)}개</b>예요. ${S.op?(S.sim.t<80?"분자가 퍼져 나가고 있어요.":"반반 근처에서 흔들릴 뿐 한쪽으로 돌아가지 않아요."):"칸막이가 닫혀 있어서 분자가 갇혀 있어요."}</p>`,
     r:`다시 한쪽에 모이는 일이 불가능하지는 않아요. 분자가 많을수록 그 순간을 기다릴 수 없을 만큼 드물어요.`,
     hud:S=>[["왼쪽",leftOf(S.sim)+"개",0],["오른쪽",60-leftOf(S.sim)+"개",0],["흐른 시간",(S.sim.t/60).toFixed(1)+"초",1]],
     scene:S=>{ const m=S.sim, g=part("thermo4Gas","gas",0,-55,{w:300,d:170,h:70,rad:4,mid:S.op?null:.5,dots:m.dots.map(p=>[p[0],p[1],p[2]])}), B=chart(m.hist,{y:105,sp:16,w:12,d:30,unit:1.3,id:"t",lag:0,x:-(m.hist.length-1)*8,tone:i=>i===m.hist.length-1?"sun":"acc"});
       return {B:[g,...B],L:[above(g,S.op?"칸막이를 열었어요":"칸막이가 닫혀 있어요",{tone:"sun",dy:-30}),{id:"hl",x:0,y:150,z:0,dy:34,text:"왼쪽 분자 수의 기록",tone:"mute"}],V:[[0,-140,0],[0,170,0],[-220,105,0],[220,105,0]]}; }},
    {n:"S = k ln W",k:"직접 해보기",h:"경우의 수를 엔트로피로",legend:SIM,
     b:`<p>가짓수 W는 숫자가 너무 커서 로그를 써요. <b>엔트로피</b>는 S = k ln W예요. k는 볼츠만 상수 1.38 × 10⁻²³ J/K예요.</p>`,
     c:S=>{ const n=S.ls, l=lnC(100,n); return ctl(range("왼쪽 분자 수","ls",n,0,100,10,n+"개","0개","100개"))+`<p>W = C(100, ${n}) ≈ <b>${n%100?sci(Math.exp(l)):"1"}</b>, ln W = <b>${l.toFixed(1)}</b>이에요. S = ${(l*KB>0?sci(l*KB):"0")} J/K예요.</p>`; },
     r:`W가 곱해지면 ln W는 더해져요. 두 상자를 합치면 엔트로피도 더하기가 되어서 편해요.`,
     hud:S=>[["왼쪽",S.ls+"개",0],["ln W",lnC(100,S.ls).toFixed(1),1],["S ÷ k","= ln W",0]],
     scene:S=>{ const g=part("thermo4Gas","gas",0,-125,{w:240,d:120,h:60,rad:3.2,mid:.5,gate:1,dots:deal(100,S.ls,9)}), v=seq(11,i=>lnC(100,i*10)), B=chart(v,{y:50,sp:52,w:38,d:50,unit:2.4,id:"s",tone:i=>i*10===S.ls?"sun":"acc"}); return {B:[g,...B],L:[above(B[S.ls/10],`ln W ${v[S.ls/10].toFixed(1)}`,{tone:"sun"}),under(B[0],"왼쪽 0개"),under(B[5],"50개"),under(B[10],"100개")],V:[[0,-190,0],[0,110,0]]}; }}
  ];
  return {id:"microstate",title:"경우의 수 세기",sub:"동전과 분자를 칸에 나누며, 흔한 모습이 왜 흔한지 세어 봐요.",legend:SIM,key:"미시 상태 경우의 수 조합 확률 볼츠만 엔트로피 로그 칸막이",
    init:()=>({step:0,c0:1,c1:0,c2:1,c3:0,tc:0,kk:2,nn:10,mx:0,lc:100,tn:0,ex:0,hb:[0,0,0,0,0,0,0],bt:0,pn:1,na:20,op:0,sim:null,rs:null,ls:50}),
    enter:S=>{ if(S.step===6) sim0(S); },
    acts:{toss:S=>{ S.tc++; const r=rng(S.tc*131+7); for(let i=0;i<4;i++) S["c"+i]=r()<.5?1:0; },
      mix:S=>{ S.mx++; const r=rng(500+S.mx*13); let l=0; for(let i=0;i<100;i++) if(r()<.5) l++; S.lc=l; S.tn++; S.hb[BIN(l)]++; S.ex=Math.max(S.ex,Math.abs(l-50)); },
      mix1k:S=>{ S.bt++; const r=rng(9000+S.bt*31); for(let t=0;t<1000;t++){ let l=0; for(let i=0;i<100;i++) if(r()<.5) l++; S.hb[BIN(l)]++; S.ex=Math.max(S.ex,Math.abs(l-50)); } S.tn+=1000; if(!S.mx){ S.mx=1; S.lc=50; } },
      run:(S,dt)=>{ const m=S.sim, n=Math.max(1,Math.round(dt*120)); for(let s=0;s<n;s++){ for(const p of m.dots){ const u=refl(p[0]+(S.rs()-.5)*.14), v=refl(p[1]+(S.rs()-.5)*.14); if(S.op||(u<.5)===(p[0]<.5)) p[0]=u; p[1]=v; } m.t++; if(m.t%12===0){ m.hist.push(leftOf(m)); if(m.hist.length>24) m.hist.shift(); } } },
      reset:S=>sim0(S)},
    goals:[["동전으로 경우의 수 세기",0],["앞면 개수별 가짓수",1],["분자 100개를 두 칸에",3],["많을수록 반반이 확실해요",4],["칸막이를 열면",6],["엔트로피 S = k ln W",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ───────── 기존 entropy에 이어 붙이기 ───────── */
{
  const INK=memo(()=>{ const r=rng(7), ps=seq(60,()=>[r()*.2+.02,r()*.2+.02]), out=[ps.map(p=>[...p])]; for(let t=1;t<=100;t++){ ps.forEach(p=>{ for(const k of [0,1]){ let x=p[k]+(r()-.5)*.14; if(x<.01) x=.02-x; if(x>.99) x=1.98-x; p[k]=Math.min(.99,Math.max(.01,x)); } }); out.push(ps.map(p=>[...p])); } return out; });
  const Hof=ps=>{ const c=Array(16).fill(0); ps.forEach(p=>c[Math.min(3,Math.floor(p[1]*4))*4+Math.min(3,Math.floor(p[0]*4))]++); const n=ps.length; return {H:-c.reduce((s,k)=>k?s+k/n*Math.log(k/n):0,0),occ:c.filter(k=>k).length}; };
  const RS=[2,4,8], Rg=8.314;
  more(KEEP["entropy"],{init:{ink:0,rt:0,tk:300},acts:{ink:(S,dt)=>{ S.ink=Math.min(100,S.ink+dt*18); return S.ink<100; }},
    goals:[["잉크가 퍼지는 모습",0],["치우는 데 드는 일",1]],steps:[
    {n:"잉크 퍼지기",k:"직접 해보기",h:"퍼지는 것은 쉬워요",legend:SIM,
     b:`<p>물에 잉크 한 방울을 떨어뜨리면 알갱이들이 제멋대로 움직이며 퍼져요. 한 칸에서 시작한 알갱이가 몇 칸에 흩어지는지 세 봐요.</p>`,
     c:S=>{ const f=INK()[Math.round(S.ink)], h=Hof(f); return ctl(range("흐른 시간","ink",Math.round(S.ink),0,100,1,Math.round(S.ink)+"","처음","나중")+playBtn("ink","퍼지기",16))+`<p>알갱이 60개가 칸 16개 가운데 <b>${h.occ}칸</b>에 있어요. 퍼진 정도는 <b>${h.H.toFixed(2)}</b>예요(가장 퍼지면 약 2.77).</p>`; },
     r:`알갱이가 한 칸에 도로 모일 확률은 16⁻⁶⁰, 약 10⁻⁷²이에요. 섞는 것은 쉽고 되돌리기는 어려운 까닭이에요.`,
     hud:S=>{ const h=Hof(INK()[Math.round(S.ink)]); return [["차지한 칸",h.occ+" / 16",0],["퍼진 정도",h.H.toFixed(2),1]]; },
     scene:S=>{ const fr=INK()[Math.round(S.ink)], g=part("thermo4Gas","ink",-130,0,{w:220,d:220,h:56,rad:4,grid:4,dots:fr.map((p,i)=>[p[0],p[1],i?0:1])}), v=seq(11,i=>Hof(INK()[i*10]).H), B=chart(v,{x:80,sp:26,w:20,d:50,unit:55,id:"hh",tone:i=>i*10<=Math.round(S.ink)?"sun":"acc"});
       return {B:[g,...B],L:[above(g,"잉크 알갱이 60개",{tone:"mute"}),under(B[9],"퍼진 정도의 기록",{dy:60}),above(B[Math.min(10,Math.round(Math.round(S.ink)/10))],`H ${Hof(fr).H.toFixed(2)}`,{tone:"sun"})],V:[[0,0,180]]}; }},
    {n:"치우는 일",k:"직접 해보기",h:"정리하려면 일이 필요해요",legend:"기체 1 mol, 온도가 일정한 이상기체로 계산했어요.",
     b:`<p>퍼진 기체를 작은 부피로 모으려면 밖에서 일을 해 줘야 해요. 어질러진 방이 저절로 정리되지 않는 것과 같아요.</p>`,
     c:S=>{ const r=RS[S.rt], W=Rg*S.tk*Math.log(r), dS=Rg*Math.log(r); return ctl(picks("부피를 몇 분의 1로 눌러요?","rt",RS.map(x=>x+"분의 1"),S.rt)+range("온도","tk",S.tk,250,350,10,S.tk+" K","250 K","350 K"))+`<p>필요한 일은 nRT ln ${r} = <b>${num(W)} J</b>이에요. 기체는 ${dS.toFixed(1)} J/K 줄고 주변은 그만큼 늘어요.</p>`; },
     r:`방을 치우면 몸에서 열이 나가요. 그 열이 주변의 엔트로피를 늘려요.`,
     hud:S=>[["부피",`1/${RS[S.rt]}`,0],["드는 일",num(Rg*S.tk*Math.log(RS[S.rt]))+" J",1],["기체의 ΔS","−"+(Rg*Math.log(RS[S.rt])).toFixed(1)+" J/K",0]],
     scene:S=>{ const r=RS[S.rt], pis=part("thermo4Piston","pis",-110,0,{lift:1/r,hot:.35}), room=part("pad","room",190,0,{w:150,d:150,h:12}), W=Rg*S.tk*Math.log(r);
       return {B:[pis,room],L:[above(pis,"기체 1 mol"),under(pis,`부피 1/${r}`,{tone:"sun"}),under(room,`주변이 받는 열 ${num(W)} J`,{tone:"mute"})],W:[{...link(pis,room),flow:go2(1.4,"bad",3)},{p:[[-110,0,225],[-110,0,172]],arrow:1,tone:"acc thick"}],V:[[-110,0,235],[190,90,0]]}; }}
  ]});
}

/* ───────── 기존 engine에 이어 붙이기 ───────── */
{
  const V1=10, PL=100, X0=-250, SXV=8, ZK=.6;
  more(KEEP["engine"],{init:{ph:200,v2:30,pd:0,fr:10,lk:10},
    goals:[["PV 곡선의 넓이 = 일",0],["마찰과 열 손실",1]],steps:[
    {n:"PV 곡선",k:"직접 해보기",h:"넓이가 곧 일이에요",legend:"압력 100 kPa, 부피 10 L에서 출발하는 네모 모양 순환으로 계산했어요.",
     b:`<p>P-V 그래프에서 한 바퀴 돈 곡선이 두른 <b>넓이</b>가 한 일이에요.</p>`,
     c:S=>{ const W=(S.ph-PL)*(S.v2-V1)*(S.pd?-1:1); return ctl(range("높은 압력","ph",S.ph,150,300,25,S.ph+" kPa","150 kPa","300 kPa")+range("늘어난 부피","v2",S.v2,20,50,5,S.v2+" L","20 L","50 L")+picks("도는 방향","pd",["시계 방향","반시계 방향"],S.pd))+`<p>넓이 ${(S.ph-PL)*(S.v2-V1)} J. ${S.pd?`반시계라 일을 <b>받아요</b>(${num(W)} J).`:`시계라 일을 <b>해요</b>(+${num(W)} J).`}</p>`; },
     r:`곡선이 둥글어도 두른 넓이가 일이에요.`,
     hud:S=>[["한 바퀴의 일",num((S.ph-PL)*(S.v2-V1)*(S.pd?-1:1))+" J",1],["방향",S.pd?"반시계":"시계",0]],
     scene:S=>{ const x=v=>X0+v*SXV, z=p=>p*ZK, a=[x(V1),0,z(PL)], b=[x(V1),0,z(S.ph)], c=[x(S.v2),0,z(S.ph)], d=[x(S.v2),0,z(PL)], E=S.pd?[[b,a],[c,b],[d,c],[a,d]]:[[a,b],[b,c],[c,d],[d,a]];
       return {B:[{id:"area",x:x(V1),y:-8,z:z(PL),w:x(S.v2)-x(V1),d:16,h:z(S.ph)-z(PL),tone:"sun thin"}],W:[{p:[[X0,0,0],[X0+55*SXV,0,0]],tone:"solid"},{p:[[X0,0,0],[X0,0,330*ZK]],tone:"solid"},...E.map(p=>({p,arrow:1,over:1,tone:"bad thick"}))],
         L:[{id:"lx",x:X0+55*SXV,y:0,z:0,dy:62,text:"부피 V",tone:"mute"},{id:"lp",x:X0,y:0,z:330*ZK,dy:-24,text:"압력 P",tone:"mute"},{id:"lv1",x:x(V1),y:0,z:0,dy:26,text:V1+" L",tone:"mute"},{id:"lv2",x:x(S.v2),y:0,z:0,dy:26,text:S.v2+" L",tone:"mute"},{id:"la",x:(x(V1)+x(S.v2))/2,y:0,z:(z(PL)+z(S.ph))/2,dy:0,text:S.pd?"일을 받아요":"일을 해요",tone:"sun"}],V:[[X0-60,0,0],[X0+55*SXV+30,0,0],[X0,0,200]]}; }},
    {n:"새는 열",k:"직접 해보기",h:"일은 줄고 버린 열은 늘어요",legend:EX,
     b:`<p>실제 기관은 마찰이 있고 열도 새요. 마찰로 일이 줄어도 에너지는 사라지지 않고 버린 열이 돼요. 슬라이더로 손실을 키워 봐요.</p>`,
     c:S=>{ const W=500*(1-S.lk/100)*(1-S.fr/100), qc=1000-W; return ctl(range("마찰로 잃는 일","fr",S.fr,0,40,5,S.fr+"%","0%","40%")+range("곧장 새는 열","lk",S.lk,0,40,5,S.lk+"%","0%","40%"))+`<p>일 <b>${num(W)} J</b> + 버린 열 <b>${num(qc)} J</b> = 1,000 J이에요. 효율은 ${(W/10).toFixed(1)}%로, 이상적인 50%보다 낮아요.</p>`; },
     r:`손실은 에너지를 없애지 않고 쓸모없는 열로 바꿔요. 버린 열이 늘어난 만큼 일이 줄어든 거예요.`,
     hud:S=>{ const W=500*(1-S.lk/100)*(1-S.fr/100); return [["효율",(W/10).toFixed(1)+"%",1],["일",num(W)+" J",0],["버린 열",num(1000-W)+" J",0]]; },
     scene:S=>{ const W=500*(1-S.lk/100)*(1-S.fr/100), hot=part("pad","hot",-300,0,{w:110,d:110,h:20,m:"bad"}), pis=part("thermo4Piston","pis",-130,0,{lift:.6,hot:.7}), bq=part("bar","bq",20,0,{h:150,m:"sun",grow:1}), bw=part("bar","bw",155,0,{h:Math.max(3,W*.15),m:"acc",grow:1}), bc=part("bar","bc",290,0,{h:Math.max(3,(1000-W)*.15),m:"navy",grow:1});
       return {B:[hot,pis,bq,bw,bc],L:[above(hot,"고온부 600 K",{tone:"mute"}),above(bq,"받은 1,000"),above(bw,`일 ${num(W)}`,{tone:"sun"}),above(bc,`버림 ${num(1000-W)}`),under(pis,"열기관")],W:[{...link(hot,pis),flow:go2(1.4,"sun",3)}],V:[[-340,-70,0],[330,70,0]]}; }}
  ]});
}

/* ───────── 3. 열기관의 한계 ───────── */
const CARNOT=(()=>{
  const R=8.314, G=5/3, N=.1, TH=600, TC=300, V1=1, V2=2, K=(TH/TC)**(1/(G-1)), V3=V2*K, V4=V1*K, SX=60, ZX=.35, X0=-310;
  const st=q=>{ q=(q%400+400)%400; const s=Math.floor(q/100), f=(q%100)/100; let V,T; if(s===0){ V=V1+(V2-V1)*f; T=TH; } else if(s===1){ V=V2+(V3-V2)*f; T=TH*(V2/V)**(G-1); } else if(s===2){ V=V3+(V4-V3)*f; T=TC; } else { V=V4+(V1-V4)*f; T=TC*(V4/V)**(G-1); } return {s,V,T,P:N*R*T/V}; };
  const pt=q=>{ const o=st(q); return [X0+o.V*SX,0,o.P*ZX]; };
  const crv=s=>seq(25,i=>pt(s*100+i*99/24));
  const SN=["① 뜨거운 곳에서 열을 받으며 팽창해요","② 열을 막고 계속 팽창해서 식어요","③ 찬 곳에 열을 버리며 압축해요","④ 열을 막고 압축해서 다시 뜨거워져요"];
  const eta=(h,c)=>1-c/h, pc=v=>(v*100).toFixed(1)+"%";
  const TCS=[200,250,300,350], LS=[["냉각수 온도",30],["받는 쪽 온도",60],["마찰",0],["열 새기",0]];
  const real=S=>{ const tc=303+(S.l0?30:0), th=813-(S.l1?60:0); return eta(th,tc)*(S.l2?.92:1)*(S.l3?.92:1); };
  const steps=[
    {n:"네 단계",k:"직접 해보기",h:"가장 좋은 기관은 이렇게 돌아요",legend:"이상기체 0.1 mol, 600 K와 300 K 사이의 카르노 순환을 계산했어요.",
     b:`<p>프랑스의 카르노는 <b>가장 좋은 기관</b>을 생각했어요. 열을 받을 때와 버릴 때는 온도를 그대로 두고, 그 사이에는 열을 막아요. 슬라이더를 돌려 네 단계를 따라가요.</p>`,
     c:S=>{ const o=st(S.q); return ctl(range("한 바퀴 속 위치","q",Math.round(S.q),0,399,1,["①","②","③","④"][o.s],"출발","한 바퀴")+playBtn("run","돌리기",16))+`<p><b>${SN[o.s]}</b>.</p><p>부피 ${o.V.toFixed(2)} L, 압력 ${o.P.toFixed(0)} kPa, 온도 ${o.T.toFixed(0)} K예요.</p>`; },
     r:`어떤 기관도 같은 두 온도 사이에서 이 기관보다 효율이 높을 수 없어요. 그래서 한계의 기준이 돼요.`,
     hud:S=>{ const o=st(S.q); return [["단계",["①","②","③","④"][o.s],0],["온도",o.T.toFixed(0)+" K",1],["부피",o.V.toFixed(2)+" L",0]]; },
     scene:S=>{ const o=st(S.q), p=pt(S.q), hot=part("pad","hot",210,-165,{w:140,d:90,h:12,m:"bad"}), cold=part("pad","cold",210,165,{w:140,d:90,h:12,m:"acc"}), pis=part("thermo4Piston","pis",210,0,{lift:(o.V-1)/(V3-1)*.9+.05,hot:(o.T-300)/300}),
         W=[{p:[[X0,0,0],[X0+6.4*SX,0,0]],tone:"solid"},{p:[[X0,0,0],[X0,0,520*ZX]],tone:"solid"},...seq(4,s=>({p:crv(s),over:1,tone:s===o.s?"sun thick":s%2?"mute":s?"acc":"bad"})),...(o.s===0?[{...link(hot,pis),flow:go2(1.2,"sun",3)}]:[]),...(o.s===2?[{...link(pis,cold),flow:go2(1.2,"acc",3)}]:[])];
       return {B:[hot,cold,pis,{id:"pt",x:p[0]-9,y:-9,z:p[2]-9,w:18,d:18,h:18,...CYL,tone:"sun"}],W,L:[{id:"lx",x:X0+6.4*SX,y:0,z:0,dy:26,text:"부피 V",tone:"mute"},{id:"lp",x:X0,y:0,z:520*ZX,dy:-24,text:"압력 P",tone:"mute"},above(hot,"뜨거운 곳 600 K",{tone:"mute"}),under(cold,"찬 곳 300 K",{tone:"mute"}),under(pis,["열을 받아요","열이 막혀요","열을 버려요","열이 막혀요"][o.s],{tone:"sun"})],V:[[X0-30,0,0],[290,0,0],[0,0,200]]}; }},
    {n:"효율의 식",k:"직접 해보기",h:"효율은 온도만 알면 돼요",legend:"이상기체 0.1 mol로 계산했어요. 찬 곳은 300 K예요.",
     b:`<p>같은 순환에서 받은 열은 Qh = nRTh ln r, 버린 열은 Qc = nRTc ln r이에요. r은 부피가 늘어난 비율이에요. 둘의 비가 온도의 비예요.</p>`,
     c:S=>{ const l=Math.log(S.rr/2), qh=N*R*S.th*l, qc=N*R*TC*l; return ctl(range("부피가 늘어난 비율 r","rr",S.rr,3,8,1,S.rr/2+"배","1.5배","4배")+range("뜨거운 쪽 Th","th",S.th,400,900,50,S.th+" K","400 K","900 K"))+`<p>Qh = ${qh.toFixed(0)} J, Qc = ${qc.toFixed(0)} J, 일 = ${(qh-qc).toFixed(0)} J이에요. 효율 = 1 − ${TC} ÷ ${S.th} = <b>${pc(eta(S.th,TC))}</b>. r을 바꿔도 효율은 그대로예요.</p>`; },
     r:`그래서 효율을 올리려면 부피를 더 늘릴 게 아니라 두 온도의 비를 벌려야 해요.`,
     hud:S=>{ const l=Math.log(S.rr/2), qh=N*R*S.th*l, qc=N*R*TC*l; return [["받은 열",qh.toFixed(0)+" J",0],["일",(qh-qc).toFixed(0)+" J",0],["효율",pc(eta(S.th,TC)),1]]; },
     scene:S=>{ const l=Math.log(S.rr/2), qh=N*R*S.th*l, qc=N*R*TC*l, a=part("bar","bh",-170,0,{h:Math.max(3,qh*.16),m:"sun",grow:1}), b=part("bar","bw",0,0,{h:Math.max(3,(qh-qc)*.16),m:"acc",grow:1}), c=part("bar","bc",170,0,{h:Math.max(3,qc*.16),m:"navy",grow:1});
       return {B:[a,b,c],L:[above(a,`받은 열 ${qh.toFixed(0)} J`),above(b,`일 ${(qh-qc).toFixed(0)} J`,{tone:"sun"}),above(c,`버린 열 ${qc.toFixed(0)} J`),under(b,`효율 ${pc(eta(S.th,TC))}`,{tone:"sun"})],V:[[0,0,190]]}; }},
    {n:"켈빈으로",k:"직접 해보기",h:"섭씨를 그대로 넣으면 틀려요",
     b:`<p>효율 식의 온도는 꼭 <b>켈빈</b>이에요. 섭씨를 그대로 넣으면 엉뚱한 값이 나와요. 0 °C는 열이 하나도 없는 온도가 아니기 때문이에요.</p>`,
     c:S=>{ const w=eta(S.tj,S.tl), r=eta(S.tj+273.15,S.tl+273.15); return ctl(range("뜨거운 쪽","tj",S.tj,100,900,25,S.tj+" °C","100 °C","900 °C")+range("찬 쪽","tl",S.tl,0,60,5,S.tl+" °C","0 °C","60 °C"))+`<p>섭씨 그대로: 1 − ${S.tl} ÷ ${S.tj} = ${pc(w)} <b>(틀려요)</b></p><p>켈빈으로: 1 − ${(S.tl+273.15).toFixed(0)} ÷ ${(S.tj+273.15).toFixed(0)} = <b>${pc(r)}</b></p>`; },
     r:`켈빈은 섭씨에 273.15를 더하면 돼요. 온도 차이는 같지만 비율은 켈빈으로만 뜻이 있어요.`,
     hud:S=>[["섭씨로 넣은 값",pc(eta(S.tj,S.tl)),0],["맞는 효율",pc(eta(S.tj+273.15,S.tl+273.15)),1]],
     scene:S=>{ const w=eta(S.tj,S.tl), r=eta(S.tj+273.15,S.tl+273.15), a=part("bar","bw",-100,0,{h:Math.max(3,w*190),m:"bad",grow:1}), b=part("bar","br",100,0,{h:Math.max(3,r*190),m:"acc",grow:1}); return {B:[a,b],L:[above(a,`섭씨로 ${pc(w)}`,{tone:"bad"}),above(b,`켈빈으로 ${pc(r)}`,{tone:"sun"}),under(a,"틀린 계산"),under(b,"맞는 계산")],V:[[0,0,215]]}; }},
    {n:"온도 바꾸기",k:"직접 해보기",h:"높일까요, 낮출까요?",
     b:`<p>효율을 올리려면 뜨거운 쪽을 더 뜨겁게 하거나, 찬 쪽을 더 차갑게 하면 돼요. 어느 쪽이 더 도움이 될까요?</p>`,
     c:S=>{ const tc=TCS[S.tcx], e=eta(S.tx,tc), a=eta(S.tx+100,tc)-e, b=eta(S.tx,tc-100)-e; return ctl(range("뜨거운 쪽 Th","tx",S.tx,400,1500,50,S.tx+" K","400 K","1,500 K")+picks("찬 쪽 Tc","tcx",TCS.map(t=>t+" K"),S.tcx))+`<p>효율은 <b>${pc(e)}</b>예요. Th를 100 K 올리면 +${(a*100).toFixed(1)}%p, Tc를 100 K 낮추면 +${(b*100).toFixed(1)}%p예요. ${b>a?"찬 쪽을 낮추는 편이 더 커요.":"뜨거운 쪽을 올리는 편이 더 커요."}</p>`; },
     r:`아무리 온도를 벌려도 효율은 100%에 이르지 못해요. 그러려면 찬 쪽이 0 K여야 해요.`,
     hud:S=>[["효율",pc(eta(S.tx,TCS[S.tcx])),1],["Th",S.tx+" K",0],["Tc",TCS[S.tcx]+" K",0]],
     scene:S=>{ const tc=TCS[S.tcx], v=seq(12,i=>eta(400+i*100,tc)), n=Math.round((S.tx-400)/100), B=chart(v,{sp:48,w:36,d:60,unit:190,id:"e",tone:i=>i===n?"sun":"acc"}); return {B,L:[above(B[n],pc(eta(S.tx,tc)),{tone:"sun"}),under(B[0],"400 K"),under(B[11],"1,500 K")],V:[[0,0,215]]}; }},
    {n:"실제 기관",k:"직접 해보기",h:"현실에서는 더 낮아요",legend:EX,
     b:`<p>카르노 효율은 가장 좋은 경우예요. 540 °C(813 K) 증기를 쓰고 30 °C(303 K)로 식히는 발전소의 한계는 약 63%예요. 현실의 손실을 하나씩 켜 봐요.</p>`,
     c:S=>ctl(`<div class="lb">켜 볼 손실 (그림의 상자를 눌러도 돼요)</div><div class="picks">${LS.map((l,i)=>`<button type="button" data-set="l${i}" data-val="${1-S["l"+i]}" aria-pressed="${!!S["l"+i]}">${l[0]}</button>`).join("")}</div>`)+`<p>지금 효율은 <b>${pc(real(S))}</b>예요. 이상적인 ${pc(eta(813,303))}에서 ${((eta(813,303)-real(S))*100).toFixed(1)}%p 줄었어요.</p>`,
     r:`실제 발전소의 열효율은 약 35~45%예요(종류마다 달라요). 여기서 켠 손실보다 더 많은 손실이 쌓이기 때문이에요.`,
     hud:S=>[["카르노 한계",pc(eta(813,303)),0],["지금",pc(real(S)),1]],
     scene:S=>{ const B=LS.map((l,i)=>part("pack","l"+i,-225+i*150,95,{m:S["l"+i]?"bad":"steel",hit:["l"+i,1-S["l"+i]]})), a=part("bar","bi",-60,-80,{h:eta(813,303)*200,m:"sun",grow:1}), b=part("bar","bn",60,-80,{h:real(S)*200,m:S.l0||S.l1||S.l2||S.l3?"acc":"sun",grow:1});
       return {B:[...B,a,b],L:[...B.map((x,i)=>under(x,LS[i][0],{tone:S["l"+i]?"bad":"mute"})),above(a,`한계 ${pc(eta(813,303))}`),above(b,`지금 ${pc(real(S))}`,{tone:"sun"})],V:[[0,-80,200]]}; }},
    {n:"거꾸로 돌리면",k:"직접 해보기",h:"발전소 그림을 뒤집으면 냉장고",
     b:`<p>카르노 기관은 되돌릴 수 있어요. 거꾸로 돌리면 일을 넣어서 찬 곳의 열을 뜨거운 곳으로 퍼 올리는 <b>냉장고</b>가 돼요.</p>`,
     c:S=>{ const e=S.rv===0, th=e?S.te:S.rm, tc=e?300:270; if(e){ const W=1000*eta(th,300); return ctl(picks("돌리는 방향","rv",["엔진","거꾸로(냉장고)"],S.rv)+range("뜨거운 쪽 Th","te",S.te,400,800,50,S.te+" K","400 K","800 K"))+`<p>열 1,000 J을 받아 일 <b>${W.toFixed(0)} J</b>을 하고 ${(1000-W).toFixed(0)} J을 버려요. 효율은 ${pc(eta(th,300))}예요.</p>`; }
       const cop=tc/(th-tc); return ctl(picks("돌리는 방향","rv",["엔진","거꾸로(냉장고)"],S.rv)+range("방 온도 Th","rm",S.rm,285,315,5,S.rm+" K","285 K","315 K"))+`<p>안쪽 ${tc} K에서 일 100 J을 넣으면 열 <b>${(cop*100).toFixed(0)} J</b>을 퍼 올려요(이상적인 경우). 방이 안쪽에 가까울수록 쉬워져요.</p>`; },
     r:`발전소는 power 앱에서, 냉장고와 에어컨은 hvac 앱에서 이어서 봐요.`,
     hud:S=>S.rv?[["이상적인 성능",(270/(S.rm-270)).toFixed(1)+"배",1],["방 온도",S.rm+" K",0]]:[["효율",pc(eta(S.te,300)),1],["Th",S.te+" K",0]],
     scene:S=>{ const e=S.rv===0, th=e?S.te:S.rm, tc=e?300:270, hot=part("pad","hot",0,-165,{w:150,d:90,h:12,m:"bad"}), cold=part("pad","cold",0,165,{w:150,d:90,h:12,m:"acc"}), pis=part("thermo4Piston","pis",0,0,{lift:.6,hot:e?.8:.15}),
         W=e?[{...link(hot,pis),flow:go2(1.3,"sun",3)},{...link(pis,cold),flow:go2(1.3,"acc",3)},{p:[[-110,0,70],[-110,0,140]],arrow:1,tone:"acc thick"}]:[{...link(cold,pis),flow:go2(1.3,"acc",3)},{...link(pis,hot),flow:go2(1.3,"sun",3)},{p:[[-110,0,140],[-110,0,70]],arrow:1,tone:"acc thick"}];
       return {B:[hot,cold,pis],W,L:[above(hot,e?`뜨거운 쪽 ${th} K`:`방 ${th} K`,{tone:"mute"}),under(cold,e?`찬 쪽 ${tc} K`:`냉장고 안 ${tc} K`,{tone:"mute"}),{id:"lw",x:-110,y:0,z:150,dy:-24,text:e?"일이 나와요":"일을 넣어요",tone:"sun"}],V:[[-160,0,160],[130,0,0]]}; }},
    {n:"주장 따지기",k:"직접 해보기",h:"카르노보다 높다는 기관?",
     b:`<p>누가 500 K와 300 K 사이에서 효율이 높은 기관을 만들었다고 해요. 한계는 40%예요. 주장이 맞다면 어떤 일이 생길까요?</p>`,
     c:S=>{ const W=S.cl*10, net=W*2.5-1000; return ctl(range("그 기관의 효율","cl",S.cl,20,90,5,S.cl+"%","20%","90%"))+`<p>${S.cl>40?`일 ${W} J로 카르노 냉장고를 돌리면 열 ${(W*2.5).toFixed(0)} J을 뜨거운 곳에 줘요. 받아 온 1,000 J보다 <b>${net.toFixed(0)} J 더</b>예요. 차가운 곳의 열이 저절로 옮겨 간 셈이라 불가능해요.`:S.cl===40?"한계와 같아요. 되돌릴 수 있는 이상적인 기관일 때만 가능해요.":"한계 아래라서 만들 수 있어요."}</p>`; },
     r:`이 논리로 카르노 효율이 같은 온도 사이 기관의 한계라는 것이 보여요. 한계는 재료가 아니라 온도가 정해요.`,
     hud:S=>[["주장한 효율",S.cl+"%",0],["한계","40%",0],["판정",S.cl>40?"불가능":"가능해요",1]],
     scene:S=>{ const W=S.cl*10, net=Math.max(0,W*2.5-1000), a=part("bar","lim",-200,0,{h:400*.5,m:"acc",grow:1}), b=part("bar","clm",0,0,{h:Math.max(3,S.cl*2),m:S.cl>40?"bad":"sun",grow:1}), c=part("bar","net",200,0,{h:Math.max(3,net*.2),m:"bad",grow:1});
       return {B:[a,b,c],L:[above(a,"한계 40%"),above(b,`주장 ${S.cl}%`,{tone:S.cl>40?"bad":"sun"}),above(c,net?`옮겨 간 열 ${net.toFixed(0)} J`:"옮겨 간 열 0",{tone:net?"bad":"mute"})],V:[[0,0,230]]}; }}
  ];
  return {id:"carnot",title:"열기관의 한계",sub:"가장 좋은 기관의 효율은 온도 두 개만으로 정해져요.",legend:EX,key:"카르노 효율 카르노 기관 켈빈 열효율 냉장고 발전소 가역",
    init:()=>({step:0,q:0,rr:4,th:600,tj:327,tl:27,tx:600,tcx:2,l0:0,l1:0,l2:0,l3:0,rv:0,te:600,rm:300,cl:50}),
    acts:{run:(S,dt)=>{ S.q=(S.q+dt*40)%400; }},
    goals:[["카르노 기관의 네 단계",0],["효율은 온도가 정해요",1],["켈빈으로 넣기",2],["온도를 바꾸면",3],["실제 기관은 더 낮아요",4],["거꾸로 돌리면 냉장고",5],["카르노보다 높다는 주장",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ───────── 4. 도깨비와 정보 ───────── */
const DEMON=(()=>{
  const KB=1.380649e-23, LN2=Math.LN2, SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", sup=e=>(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>SUP[+c]).join("");
  const sci=v=>{ if(!(v>0)) return "0"; const e=Math.floor(Math.log10(v)), m=v/10**e; return (m>=9.95?"1.0":m.toFixed(1))+"×10"+sup(m>=9.95?e+1:e); };
  const lf=[0]; for(let i=1;i<=40;i++) lf.push(lf[i-1]+Math.log(i));
  const lnW=k=>2*(lf[20]-lf[10-k]-lf[10+k]);
  const R0=rng(5), UV=seq(40,()=>[R0()*.9+.05,R0()*.9+.05]);
  // 분자 번호 0~19는 빠른 분자, 20~39는 느린 분자. 처음엔 양쪽에 반반이에요.
  const base=()=>seq(40,i=>(i<10||(i>=20&&i<30))?0:1);
  const RND=memo(()=>{ const r=rng(17), s=base(), out=[s.slice()]; for(let t=0;t<20;t++){ const L=s.map((x,i)=>x?-1:i).filter(i=>i>=0), Rr=s.map((x,i)=>x?i:-1).filter(i=>i>=0), a=L[Math.floor(r()*L.length)], b=Rr[Math.floor(r()*Rr.length)]; s[a]=1; s[b]=0; out.push(s.slice()); } return out; });
  const SRT=k=>base().map((x,i)=>i<20?(i>=10-k&&i<10?1:x):(i>=30&&i<30+k?0:x));
  const dots=side=>side.map((s,i)=>[s?.54+UV[i][0]*.42:.04+UV[i][0]*.42,UV[i][1],i<20?2:0]);
  const temps=side=>[0,1].map(c=>{ const m=side.map((s,i)=>s===c?(i<20?4:1):0), n=side.filter(s=>s===c).length; return 300*(m.reduce((a,b)=>a+b,0)/n)/2.5; });
  const gas=(side,o={})=>part("thermo4Gas","gas",0,-20,{w:340,d:170,h:60,rad:4.4,mid:.5,gate:1,dots:dots(side),...o});
  const dm=()=>part("person","dm",0,-20,{m:"violet",h:60});
  const BITS=seq(40,()=>R0()<.5?1:0), RM=[2,4,8], AM=[["1비트",1],["1바이트",8],["1GB",8e9],["1TB",8e12]];
  const steps=[
    {n:"문지기 도깨비",k:"직접 해보기",h:"문을 열어 두면 어떻게 될까요?",legend:EX,
     b:`<p>온도가 같은 기체 두 칸 사이에 작은 문이 있어요. 문지기 도깨비가 지켜봐요. 먼저 도깨비가 가만히 있을 때, 분자가 오가면 양쪽 온도가 어떻게 될까요?</p>`,
     c:S=>{ const s=RND()[S.pa], t=temps(s); return ctl(range("문을 지나간 분자 쌍","pa",S.pa,0,20,1,S.pa+"쌍","0쌍","20쌍"))+`<p>빨간 점은 빠른 분자, 파란 점은 느린 분자예요. 마구 오가면 왼쪽 ${t[0].toFixed(0)} K, 오른쪽 ${t[1].toFixed(0)} K로 <b>비슷한 채</b>예요.</p>`; },
     r:`1867년 맥스웰이 떠올린 생각 실험이에요. 도깨비는 실제 생물이 아니라 ‘분자를 보고 고르는 존재’를 가리켜요.`,
     hud:S=>{ const t=temps(RND()[S.pa]); return [["왼쪽",t[0].toFixed(0)+" K",0],["오른쪽",t[1].toFixed(0)+" K",0]]; },
     scene:S=>({B:[gas(RND()[S.pa]),dm()],L:[above(dm(),"도깨비",{tone:"sun"}),under(gas(RND()[S.pa]),"빨강: 빠른 분자 · 파랑: 느린 분자",{tone:"mute",dy:96})],V:[[-190,-110,0],[190,70,0]]})},
    {n:"골라 보내기",k:"직접 해보기",h:"빠른 분자만 오른쪽으로",legend:EX,
     b:`<p>이제 도깨비가 일해요. 왼쪽에서 오는 빠른 분자만 오른쪽으로, 오른쪽에서 오는 느린 분자만 왼쪽으로 보내요.</p>`,
     c:S=>{ const t=temps(SRT(S.ps)); return ctl(range("골라 보낸 분자 쌍","ps",S.ps,0,10,1,S.ps+"쌍","0쌍","10쌍"))+`<p>왼쪽 <b>${t[0].toFixed(0)} K</b>, 오른쪽 <b>${t[1].toFixed(0)} K</b>예요. ${S.ps?"일을 하지 않았는데 온도 차이가 생겼어요.":"아직은 두 쪽의 온도가 같아요."}</p>`; },
     r:`온도 차이가 생기면 열기관을 돌릴 수 있어요. 그래서 도깨비가 2법칙을 깨는 것처럼 보였어요.`,
     hud:S=>{ const t=temps(SRT(S.ps)); return [["왼쪽",t[0].toFixed(0)+" K",0],["오른쪽",t[1].toFixed(0)+" K",1],["온도 차",(t[1]-t[0]).toFixed(0)+" K",1]]; },
     scene:S=>({B:[gas(SRT(S.ps)),dm()],L:[above(dm(),"도깨비",{tone:"sun"}),{id:"tl",x:-120,y:-20,z:60,dy:-70,text:temps(SRT(S.ps))[0].toFixed(0)+" K",tone:"mute"},{id:"tr",x:120,y:-20,z:60,dy:-70,text:temps(SRT(S.ps))[1].toFixed(0)+" K",tone:S.ps?"bad":"mute"}],V:[[-190,-110,0],[190,70,0]]})},
    {n:"엔트로피",k:"직접 해보기",h:"엔트로피가 줄어드는 듯 보여요",legend:EX,
     b:`<p>빠른 분자 20개와 느린 분자 20개가 왼쪽·오른쪽에 섞여 있는 가짓수 W는 많아요. 정리된 모양은 가짓수가 적어요. 막대는 ln W예요.</p>`,
     c:S=>{ const w=lnW(S.ps); return ctl(range("골라 보낸 분자 쌍","ps",S.ps,0,10,1,S.ps+"쌍","0쌍","10쌍"))+`<p>ln W는 <b>${w.toFixed(1)}</b>이에요. 처음보다 ${(lnW(0)-w).toFixed(1)} 줄었어요. 엔트로피는 줄어든 것처럼 보여요.</p>`; },
     r:`엔트로피는 k × ln W예요. 도깨비가 정리할수록 가짓수가 줄어서 엔트로피가 내려가는 듯 보여요.`,
     hud:S=>[["ln W",lnW(S.ps).toFixed(1),1],["처음보다",(lnW(S.ps)-lnW(0)).toFixed(1),0]],
     scene:S=>{ const v=seq(11,k=>lnW(k)), B=chart(v,{y:100,sp:30,w:22,d:40,unit:4,id:"w",tone:i=>i===S.ps?"sun":"acc"}); return {B:[gas(SRT(S.ps),{h:56}),...B],L:[above(B[S.ps],`ln W ${v[S.ps].toFixed(1)}`,{tone:"sun"}),under(B[0],"섞임"),under(B[10],"정리됨")],V:[[-190,-110,0],[190,150,0]]}; }},
    {n:"기억 칸",k:"직접 해보기",h:"알려면 적어 둬야 해요",legend:EX,
     b:`<p>도깨비는 분자가 빠른지 느린지 알아야 문을 열어요. 한 번 볼 때마다 <b>한 비트</b>를 기억에 적어요. 기억 칸은 20개뿐이에요.</p>`,
     c:S=>ctl(range("지켜본 분자","dc",S.dc,0,30,1,S.dc+"개","0개","30개"))+`<p>기억 칸이 <b>${Math.min(20,S.dc)} / 20</b>이에요. ${S.dc>20?"칸이 다 찼어요. 더 지켜보려면 먼저 기억을 지워야 해요.":S.dc===20?"꼭 찼어요. 다음부터는 지워야 해요.":"아직 비어 있는 칸이 있어요."}</p>`,
     r:`처음엔 보는 데 드는 빛 에너지 때문이라고 설명했어요. 지금은 기억을 지우는 비용이 핵심이라고 봐요.`,
     hud:S=>[["지켜본 분자",S.dc+"개",0],["기억 칸",Math.min(20,S.dc)+" / 20",1]],
     scene:S=>{ const full=S.dc>20, B=seq(20,i=>({id:"m"+i,x:-130+(i%10)*42-17,y:-59+Math.floor(i/10)*84,z:0,w:34,d:34,h:i<S.dc?18:5,face:i<S.dc?String(BITS[i]):"",fs:18,tone:full?"bad":i<S.dc?"sun":"ghost"})), p=part("person","dm",-250,0,{m:"violet",h:60});
       return {B:[p,...B],L:[above(p,"도깨비",{tone:"sun"}),under(p,full?"가득 찼어요":"기억 칸 20개",{tone:full?"bad":"mute"})],V:[[-300,-80,0],[320,80,0]]}; }},
    {n:"지우는 열",k:"직접 해보기",h:"기억을 지우면 열이 나와요",legend:"분자 하나가 든 상자를 온도가 일정하게 누른다고 계산했어요.",
     b:`<p>분자 하나가 어느 쪽에 있는지가 정보 한 비트예요. 이 분자를 한쪽 칸으로 몰아 넣으면 ‘어느 쪽인지’ 기억이 지워져요. 몰아 넣는 데는 일이 들어요.</p>`,
     c:S=>{ const r=RM[S.rz], W=KB*S.tz*Math.log(r); return ctl(picks("몰아 넣는 크기","rz",RM.map(x=>x+"분의 1"),S.rz)+range("온도","tz",S.tz,200,400,20,S.tz+" K","200 K","400 K"))+`<p>들어가는 일은 kT ln ${r} = <b>${sci(W)} J</b>이에요. 지운 정보는 ${Math.log2(r)}비트예요.</p>`; },
     r:`한 비트를 지울 때마다 적어도 kT ln 2의 열이 나와요. 이를 랜다우어의 한계라고 불러요.`,
     hud:S=>[["드는 일",sci(KB*S.tz*Math.log(RM[S.rz]))+" J",1],["지운 정보",Math.log2(RM[S.rz])+"비트",0]],
     scene:S=>{ const r=RM[S.rz], g=part("thermo4Gas","box",0,0,{w:300,d:150,h:60,rad:7,mid:1/r,dots:[[.5/r,.5,1]]}); return {B:[g],L:[above(g,"분자 1개",{tone:"sun"}),under(g,`${r}분의 1 칸으로 몰았어요`,{tone:"mute"})]}; }},
    {n:"1비트 계산",k:"직접 해보기",h:"1비트는 얼마의 열일까요?",legend:"온도 300 K로 계산한 최소값이에요. 실제 장치는 이보다 훨씬 많이 써요.",
     b:`<p>한 비트를 지울 때 필요한 최소 열은 kT ln 2예요. k = 1.38 × 10⁻²³ J/K, T = 300 K를 넣어 봐요. 양을 바꾸며 얼마나 커지는지 봐요.</p>`,
     c:S=>{ const e=AM[S.am][1]*KB*300*LN2, e1=KB*300*LN2; return ctl(picks("지우는 양","am",AM.map(a=>a[0]),S.am))+`<p>1비트는 <b>${sci(e1)} J</b>예요. ${AM[S.am][0]}를 지우면 최소 <b>${sci(e)} J</b>이에요.</p><p>스마트폰 배터리 약 15 Wh(54,000 J)로 이 한계까지 지울 수 있는 비트는 약 ${sci(54000/e1)}개예요.</p>`; },
     r:`지금 쓰는 칩은 한 비트를 바꾸는 데 이 한계보다 훨씬 많은 에너지를 써요. 한계는 아직 멀리 있어요.`,
     hud:S=>[["지우는 양",AM[S.am][0],0],["최소 열",sci(AM[S.am][1]*KB*300*LN2)+" J",1]],
     scene:S=>{ const B=AM.map((a,i)=>part("bar","a"+i,-195+i*130,0,{h:Math.max(4,(Math.log10(a[1]*KB*300*LN2)+22)*14),m:i===S.am?"sun":"acc",grow:1})); return {B,L:[...B.map((b,i)=>under(b,AM[i][0],{tone:i===S.am?"sun":"mute"})),above(B[S.am],sci(AM[S.am][1]*KB*300*LN2)+" J",{tone:"sun"})],V:[[0,0,230]]}; }},
    {n:"정보와 열",k:"직접 해보기",h:"정리한 만큼 지우는 값이 나와요",legend:EX,
     b:`<p>도깨비가 분자를 정리하면 기체의 엔트로피가 줄어요. 그 정보를 적은 기억을 지우면 줄어든 만큼 이상의 엔트로피가 새로 생겨요. 합은 줄지 않아요.</p>`,
     c:S=>{ const ds=lnW(0)-lnW(S.ps), bits=ds/LN2; return ctl(range("골라 보낸 분자 쌍","ps",S.ps,0,10,1,S.ps+"쌍","0쌍","10쌍"))+`<p>기체의 엔트로피는 <b>${ds.toFixed(1)} k</b> 줄었어요. 이 모양을 적은 정보는 약 ${bits.toFixed(0)}비트예요.</p><p>지우면 적어도 ${bits.toFixed(0)} × k ln 2 = ${ds.toFixed(1)} k가 생겨요. 합은 0 이상이에요.</p>`; },
     r:`1비트는 엔트로피 k ln 2예요. 정보와 열이 이렇게 이어져 있어서, 도깨비도 2법칙을 깨지 못해요.`,
     hud:S=>{ const ds=lnW(0)-lnW(S.ps); return [["기체의 줄어든 몫",ds.toFixed(1)+" k",0],["지울 때 생기는 몫","≥ "+ds.toFixed(1)+" k",1],["합","≥ 0",1]]; },
     scene:S=>{ const ds=lnW(0)-lnW(S.ps), p=part("person","dm",-290,0,{m:"violet",h:60}), a=part("bar","ga",-70,0,{h:Math.max(3,ds*4),m:"acc",grow:1}), b=part("bar","er",130,0,{h:Math.max(3,ds*4),m:"sun",grow:1});
       return {B:[p,a,b],L:[above(p,"도깨비",{tone:"sun"}),above(a,`기체 −${ds.toFixed(1)} k`),above(b,`지우기 +${ds.toFixed(1)} k 이상`,{tone:"sun"}),under(a,"줄어든 쪽"),under(b,"늘어난 쪽")],V:[[-330,-60,0],[200,60,120]]}; }}
  ];
  return {id:"demon",title:"도깨비와 정보",sub:"분자를 골라 보내는 도깨비 이야기로 정보와 열이 이어지는 모습을 봐요.",legend:EX,key:"맥스웰 도깨비 정보 비트 랜다우어 지우기 엔트로피 기억",
    init:()=>({step:0,pa:0,ps:0,dc:8,rz:0,tz:300,am:0}),
    goals:[["문지기 도깨비 이야기",0],["빠른 분자만 보내면",1],["엔트로피가 줄어드는 듯",2],["알아내는 데도 값이 있어요",3],["지우는 데 드는 최소 열",4],["1비트의 열 계산",5],["정보와 열의 관계",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();
