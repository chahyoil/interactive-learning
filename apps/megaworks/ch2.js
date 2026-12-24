"use strict";
/* ═════════ 2장 물을 나누고 끌어와요 ═════════ */
// 새 부품 세 가지: 밭(megaworks2Field), 둑 두른 저수지(megaworks2Basin), 돌벽 계단 한 칸(megaworks2Tier)
ART.megaworks2Field=(w,d,h,o)=>{
  const wet=o.wet??1, crop=o.crop??1, soil=wet?["#a88d5f","#8b7148","#6f5936"]:["#dcc48f","#c4a870","#a98d58"], col=[0,"#6fb86f","#e3c552","#b09a62"][crop];
  let s=cube(0,0,0,w,d,h,soil)+onT(3,3,w-6,d-6,h,wet?"#85693f":"#cdb27a");
  const n=o.rows||5, g=(d-10)/n;
  if(crop) for(let i=0;i<n;i++) s+=onT(7,5+i*g+g*.18,w-14,g*.52,h,col);
  if(!wet) for(let i=0;i<3;i++) s+=line([[w*(.2+i*.25),d*.2,h],[w*(.28+i*.25),d*.5,h],[w*(.2+i*.25),d*.8,h]],"rgba(90,70,40,.55)",1.2);
  if(wet>1) s+=cube(1,1,h,w-2,d-2,4,MAT.teal);
  return s;
};
ART.megaworks2Basin=(w,d,h,o)=>{
  const t=Math.max(10,Math.min(w,d)*.1), m=MAT[o.m||"green"], lv=Math.max(0,Math.min(1,o.lv??.7)), zw=3+(h-8)*lv;
  let s=cube(0,0,0,w,d,3,MAT.card)+cube(0,0,0,w,t,h,m)+cube(0,t,0,t,d-t,h,m);
  if(lv<.03) s+=line([[w*.3,d*.3,3],[w*.45,d*.5,3],[w*.35,d*.7,3]],"rgba(90,70,40,.6)",1.2)+line([[w*.6,d*.25,3],[w*.7,d*.5,3]],"rgba(90,70,40,.6)",1.2);
  else s+=onT(t,t,w-2*t,d-2*t,zw,"rgba(86,170,190,.92)");
  return s+cube(t,d-t,0,w-t,t,h,m)+cube(w-t,t,0,t,d-2*t,h,m);
};
ART.megaworks2Tier=(w,d,h,o)=>{
  const st=["#cfcabd","#aaa496","#8c8679"], CR={corn:"#e1c34a",potato:"#6fb86f",quinoa:"#d0668f",grass:"#9cc272"}, bad=o.bad, rows=Math.max(2,Math.round(h/11)), ln="rgba(60,55,45,.42)";
  let s=cube(0,0,0,w,d,h,st);
  for(let i=0;i<rows;i++){ const z0=h*i/rows, z1=h*(i+1)/rows;
    if(i) s+=line([[w,0,z0],[w,d,z0]],ln,1)+line([[0,d,z0],[w,d,z0]],ln,1);
    for(let k=0;k<Math.floor(d/24);k++){ const y=(k+.5+.5*(i%2))*24; if(!bad||(k+i)%3) s+=line([[w,y,z0],[w,y,z1]],ln,1); }
    for(let k=0;k<Math.floor(w/24);k++){ const x=(k+.5+.5*(i%2))*24; if(!bad||(k+i)%3) s+=line([[x,d,z0],[x,d,z1]],ln,1); } }
  if(bad) s+=onR(d*.3,h*.15,d*.26,h*.45,w,"#4a463e")+onR(d*.7,h*.5,d*.16,h*.3,w,"#4a463e");
  s+=onT(3,3,w-6,d-6,h,bad?"#8d8a5c":"#7b5d38");
  const c=CR[o.crop]; if(c&&!bad) for(let r=0;r<2;r++) for(let i=0;i<5;i++) s+=cube(w*.1+i*w*.18,d*(.28+r*.36),h,6,6,o.crop==="corn"?14:8,[c,c,"#8a7a30"]);
  if(bad) for(let i=0;i<4;i++) s+=cube(w*.15+i*w*.2,d*(.3+(i%2)*.3),h,5,5,6,["#a5b068","#8e9a52","#77823f"]);
  if(o.wet) s+=onT(3,d-14,w-6,9,h+.5,"rgba(86,170,190,.88)");
  return s;
};
SIZE.megaworks2Field=[110,76,12]; SIZE.megaworks2Basin=[200,140,50]; SIZE.megaworks2Tier=[120,90,40];

const DUJIANGYAN=(()=>{
  const CAP=60, BANK=12, OUTF=[.4,.7,.85];
  const wat=(id,x0,y0,x1,y1,o={})=>part("pad",id,(x0+x1)/2,(y0+y1)/2,{w:x1-x0,d:y1-y0,h:6,m:"teal",...o});
  const run=(pts,n,tone="sun",dur=2.2)=>n>0?{p:pts.map(([x,y])=>[x,y,9]),tone:"mute",over:1,flow:{n,dur,tone}}:null;
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const GR=(()=>{ const r=rng(11), a=seq(20,i=>i); for(let i=19;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  const share=S=>Math.min(.9,Math.max(.3,.6+S.ang/100));
  const WHY=[["막지 않고 나눠요","물과 힘겨루기를 하지 않아요. 물이 많으면 갈라서 한쪽으로 덜어 내니 둑이 버텨야 할 힘이 줄어요."],["해마다 손봐요","모래와 자갈은 해마다 쌓여요. 강바닥을 파내고 낮은 둑을 고치는 일을 되풀이해서 물길을 지켜 왔어요."],["땅 기울기를 써요","서쪽은 높고 동쪽은 낮은 땅 모양에 맞춰 물길을 냈어요. 물이 저절로 논으로 흘러 퍼 올릴 힘이 필요 없어요."]];
  // 위에서 본 지도: rot 어취 끝의 기울기, n 흐름 개수, bn 병목, wr 비사언 높이
  const top=(S,o={})=>{
    const n=o.n||[3,2,2], B=[wat("mn",-330,-45,-70,45),wat("pl",-70,-120,40,120),wat("in",40,-120,260,-34),wat("ou",40,34,260,120),
      part("pad","is1",75,0,{w:70,d:68,h:14,m:o.isl||"green"}),part("pad","wr",150,0,{w:80,d:68,h:o.wr??6,m:o.spill?"sun":"green"}),part("pad","is2",225,0,{w:70,d:68,h:14,m:o.isl||"green"}),
      prism("wg",[[-60,0],[40,-34],[40,34]],{axis:"z",z:6,t:14,rot:o.rot||0,tone:"dark"}),...(o.B||[])];
    if(o.bn) B.push(part("pad","b1",228,-107,{w:60,d:26,h:22,m:"steel"}),part("pad","b2",228,-47,{w:60,d:26,h:22,m:"steel"}));
    return {B,L:[lab("lr",-250,0,6,"민강"),...(o.L||[])],V:[[-330,0,0],[260,0,0]],
      W:[run([[-320,0],[-80,0]],n[0]),run([[-60,0],[-20,-77],[250,-77]],n[1]),run([[-60,0],[-20,77],[250,77]],n[2]),run([[150,-30],[150,30]],o.sp||0,"bad",1.6),...(o.W||[])].filter(Boolean)};
  };
  return {id:"dujiangyan",title:"도강언",sub:"강을 막지 않고 둘로 나눠 물난리와 가뭄을 함께 다스린 둑이에요.",legend:EX,key:"도강언 민강 쓰촨 이빙 어취 비사언 보병구 내강 외강 세계유산",
    init:()=>({step:0,rain:0,way:0,q:100,ang:0,shape:0,qq:100,why:0}),
    goals:[["강이 넘치는 문제",0],["막기와 나누기",1],["어취로 물 가르기",2],["모래 걸러내기",3],["큰물 때 저절로 덜기",4],["오래 쓰이는 까닭",5],["둑의 생각",6]],
    hud:S=>{ const s=S.step, a=share(S), inn=Math.min(CAP,.6*S.qq);
      if(s===0) return [["강물",S.rain?"불었어요":"보통",S.rain],["논밭",S.rain?"4곳 모두 잠김":"안전",S.rain]];
      if(s===1){ const l=S.way?S.q/20:S.q/10; return [["물높이",l+"칸",1],["둑 높이",BANK+"칸",0]]; }
      if(s===2) return [["안쪽 물길",num(a*100)+"%",1],["바깥 물길",num((1-a)*100)+"%",1]];
      if(s===3){ const o=Math.round(OUTF[S.shape]*20); return [["안쪽으로 든 모래",20-o+"개",1],["바깥으로 간 모래",o+"개",0]]; }
      if(s===4) return [["안쪽",num(inn)+"칸",1],["바깥",num(S.qq-inn)+"칸",1],["넘친 물",num(Math.max(0,.6*S.qq-CAP))+"칸",0]];
      if(s===5) return [["세계유산","2000년",0],["쓰인 지","2천 년 넘게",1]];
      return [["어취","물 가르기",0],["비사언","넘친 물 내보내기",0],["보병구","안쪽 입구 좁히기",0]]; },
    steps:[
      {n:"넘치는 강",k:"직접 해보기",h:"비가 오면 평야가 잠겨요",
       b:`<p>쓰촨의 <b>민강</b>은 높은 산에서 평야로 쏟아져 내려와요. 비가 오면 물이 한꺼번에 불어나 논밭을 덮쳤어요.</p><p>기원전 3세기 후반 진나라 때 이 강을 다스렸다고 전해져요.</p>`,
       c:S=>ctl(picks("날씨","rain",["맑은 날","큰비 온 날"],S.rain))+`<p>${S.rain?"산에서 모인 물이 평야로 쏟아져 <b>논밭 네 곳이 모두</b> 잠겨요. 해마다 되풀이되던 일이에요.":"물이 얌전히 흘러요. 문제는 비가 올 때예요."}</p>`,
       r:`평야로 나오는 곳은 물살이 센 데다 흙과 자갈도 많이 실려 와서 더 다스리기 어려웠어요.`,
       scene:S=>{ const r=S.rain, f=(id,x,y)=>part("megaworks2Field",id,x,y,{wet:r?2:1,crop:1});
         return {B:[part("pad","mt",-290,0,{w:110,d:230,h:90,m:"steel"}),part("pad","mt2",-300,0,{w:60,d:130,h:60,z:90,m:"steel"}),wat("rv",-235,-40,330,40,{h:r?26:8}),f("f1",30,-115),f("f2",170,-115),f("f3",30,115),f("f4",170,115)],
           L:[lab("a",-300,0,150,"높은 산"),lab("b",110,0,r?30:12,"민강",r?"bad":"mute"),lab("c",100,-115,14,r?"물에 잠겼어요":"논밭",r?"bad":"mute",-26)],W:[run([[-230,0],[320,0]],r?6:2,r?"bad":"sun",r?1.2:2.6)].filter(Boolean)}; }},
      {n:"막기?",k:"직접 해보기",h:"막을까요, 나눌까요?",
       b:`<p>둑으로 강을 막으면 물이 더 높이 쌓였다가 한꺼번에 터질 수 있어요. 이빙은 강을 <b>막지 않고 둘로 나누는</b> 길을 골랐다고 전해져요.</p>`,
       c:S=>{ const l=S.way?S.q/20:S.q/10; return ctl(picks("방법","way",["강을 막기","둘로 나누기"],S.way)+GAP+range("큰물의 양","q",S.q,40,200,10,S.q+"칸","보통","큰물"))+`<p>${S.way?`한쪽에 절반씩 가서 물높이가 <b>${l}칸</b>이에요. 같은 큰물이라도 한결 낮아요.`:`막으면 물이 <b>${l}칸</b>까지 쌓여요. ${l>BANK?`둑(${BANK}칸)을 넘어 터져요.`:"아직은 버텨요. 큰물로 밀어 보세요."}`}</p>`; },
       r:`강을 막는 둑은 힘으로 버티는 방식이고, 나누는 방식은 물이 많을 때 힘을 덜어요. 칸은 예시 단위예요.`,
       scene:S=>{ const l=S.way?S.q/20:S.q/10, h=6+l*3, bad=l>BANK, B=S.way
           ?[wat("a",-230,-40,-40,40,{h}),wat("b",-40,-105,330,-35),wat("c",-40,35,330,105),prism("wg",[[-40,0],[40,-30],[40,30]],{axis:"z",z:0,t:14,tone:"dark"}),part("pad","isl",185,0,{w:290,d:70,h:14,m:"green"})]
           :[wat("a",-230,-40,0,40,{h}),wat("b",30,-40,330,40),part("pad","wl",15,0,{w:30,d:100,h:42,m:"steel"})];
         return {B,L:[lab("lv",-130,0,h,`물높이 ${l}칸`,bad?"bad":"sun"),lab("lm",-230,-40,42,`둑 높이 ${BANK}칸`,"mute",-24)],
           W:[{p:[[-230,-40,42],[-40,-40,42]],tone:"bad"},run([[-225,0],[-45,0]],3,bad?"bad":"sun"),...(S.way?[run([[-30,-70],[320,-70]],2),run([[-30,70],[320,70]],2)]:[run([[40,0],[320,0]],1)])].filter(Boolean),V:[[330,0,0]]}; }},
      {n:"어취",k:"직접 해보기",h:"뾰족한 둑이 물을 갈라요",legend:EX,
       b:`<p>강 한가운데 물고기 입처럼 뾰족한 둑이 <b>어취</b>예요. 논으로 가는 안쪽 물길(<b>내강</b>)과 바깥 물길(<b>외강</b>)로 물을 가르는 칼날이에요.</p>`,
       c:S=>{ const a=share(S); return ctl(range("어취 끝이 향하는 쪽","ang",S.ang,-30,30,5,S.ang+"도","안쪽 물길","바깥 물길"))+`<p>끝을 바깥 쪽으로 틀수록 안쪽 몫이 늘어요. 물 100 중 안쪽 <b>${num(a*100)}</b>, 바깥 <b>${num((1-a)*100)}</b>이에요.</p>`; },
       r:`알려진 바로는 평소에 안쪽 6, 바깥 4쯤으로 나뉘게 했어요. 이 그림은 설명용 모형이에요.`,
       scene:S=>{ const a=share(S); return top(S,{rot:-S.ang*Math.PI/180,n:[3,Math.max(1,Math.round(a*6)),Math.max(1,Math.round((1-a)*6))],L:[lab("lw",-10,0,22,"어취"),lab("li",150,-77,6,`안쪽 ${num(a*100)}%`,"sun"),lab("lo",150,77,6,`바깥 ${num((1-a)*100)}%`)]}); }},
      {n:"모래 거르기",k:"직접 해보기",h:"휘어진 물길이 모래를 밀어내요",legend:EX,
       b:`<p>물이 휘어 돌 때 무거운 <b>모래와 자갈</b>은 물 위쪽과 다른 길로 쏠려요. 이 성질로 맑은 물은 안쪽으로, 모래는 바깥으로 보내요.</p>`,
       c:S=>{ const o=Math.round(OUTF[S.shape]*20); return ctl(picks("물길 모양","shape",["곧은 물길","휘어진 물길","휘어짐 + 병목"],S.shape))+`<p>${["곧게 흐르면 모래가 물을 따라 갈려요.","휘어 돌면 무거운 모래가 바깥 물길로 쏠려요.","안쪽 끝에 좁은 입구(<b>보병구</b>)까지 두면 큰 돌이 더 걸러져요."][S.shape]} 모래 20개 중 안쪽에는 <b>${20-o}개</b>가 들어가요.</p>`; },
       r:`모래가 논 쪽 물길에 쌓이면 물길이 막혀요. 그래서 모래를 가려내는 일이 아주 중요했어요.`,
       scene:S=>{ const f=OUTF[S.shape], G=GR.map((v,k)=>{ const out=(v+.5)/20<f, y=(out?77:-77)+((k*29)%36-18); return {id:"g"+k,x:60+((k*53)%130),y,z:7,w:9,d:9,h:8,tone:"sun"}; }),
           bk=prism("bk",[[100,-62],[200,-62],[215,-34],[85,-34]],{axis:"z",z:6,t:S.shape?16:1,tone:"dark"}), o=Math.round(f*20);
         return top(S,{n:[2,2,2],bn:S.shape===2,B:[...G,bk],L:[lab("li",100,-120,6,`안쪽 모래 ${20-o}개`,"sun",-18),lab("lo",110,120,6,`바깥 모래 ${o}개`,"mute",24)]}); }},
      {n:"큰물 조절",k:"직접 해보기",h:"물이 많으면 저절로 덜어요",legend:SIM,
       b:`<p>강물이 많아져도 사람이 문을 열고 닫지 않아요. 안쪽 입구가 받는 양은 정해져 있고, 넘치는 물은 낮은 둑 <b>비사언</b> 위로 넘쳐 바깥 강으로 가요.</p>`,
       c:S=>{ const inn=Math.min(CAP,.6*S.qq), sp=Math.max(0,.6*S.qq-CAP); return ctl(range("강물의 양","qq",S.qq,20,200,10,S.qq+"칸","적음","큰물"))+`<p>안쪽 입구는 ${CAP}칸까지만 받아요. 지금 안쪽 <b>${num(inn)}칸</b>, 바깥 <b>${num(S.qq-inn)}칸</b>이에요. ${sp?`넘친 ${num(sp)}칸은 비사언 위로 바깥에 가요.`:"아직 넘치는 물이 없어요."}</p>`; },
       r:`비사언은 ‘모래를 날려 보내는 둑’이라는 뜻이에요. 넘치는 물과 함께 모래도 바깥으로 나가요.`,
       scene:S=>{ const q=S.qq, inn=Math.min(CAP,.6*q), out=q-inn, sp=Math.max(0,.6*q-CAP); return top(S,{n:[Math.min(5,Math.ceil(q/40)),Math.min(4,Math.max(1,Math.ceil(inn/20))),Math.min(6,Math.max(1,Math.ceil(out/30)))],bn:1,sp:sp?Math.min(3,Math.ceil(sp/25)):0,spill:sp>0,wr:sp?8:6,
           L:[lab("li",100,-120,6,`안쪽 ${num(inn)}칸`,"sun",-18),lab("lo",110,120,6,`바깥 ${num(out)}칸`,"mute",24),lab("lw",150,0,16,sp?"비사언으로 넘쳐요":"비사언",sp?"sun":"mute",30),lab("lb",228,-77,22,"보병구","mute",-26)]}); }},
      {n:"오래 쓰는 법",k:"직접 해보기",h:"지금도 쓰이는 세 가지 까닭",
       b:`<p>도강언은 2천 년이 넘은 지금도 쓰여요. 오래 쓰인 까닭을 세 가지로 나눠 볼 수 있어요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("까닭","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`2000년 도강언은 청성산과 함께 유네스코 세계유산이 됐어요. 지금도 쓰촨 평야에 물을 대요.`,
       scene:S=>{ const w=S.why, P=seq(3,i=>part("person","pp"+i,60+i*55,-77,{w:30,d:30,h:48,m:["sun","acc","violet"][i]})),
           pile=seq(3,i=>({id:"sd"+i,x:60+i*45,y:70+(i%2)*14,z:6,w:24,d:24,h:14,tone:"sun"}));
         const o=w===0?{isl:"sun",L:[lab("lw",150,0,16,"나누는 둑","sun",-22)]}:w===1?{B:[...P,...pile],L:[lab("lw",110,-77,40,"해마다 파내기","sun",-26),lab("l2",110,77,20,"쌓인 모래","mute",24)]}
           :{W:[{p:[[-300,-60,40],[250,-60,4]],tone:"sun",arrow:1}],L:[lab("l1",-250,-60,40,"서쪽 높음","sun",-20),lab("l2",230,-80,10,"동쪽 낮음","mute",-24)]};
         return top(S,{n:[3,2,2],...o}); }},
      {n:"나누는 둑",k:"개념",h:"둑은 막는 것이 아니라 나누는 것",
       b:`<p>도강언은 물과 싸우지 않았어요. 휘어지면 모래가 쏠리고 많으면 넘쳐 나가는 <b>물의 성질</b>을 그대로 썼어요.</p><p>다음 레슨에서는 이 생각을 숫자로 직접 실험해 봐요.</p>`,
       scene:S=>top(S,{bn:1,n:[3,2,2],L:[lab("l1",-10,0,22,"① 어취","sun",-26),lab("l2",150,0,16,"② 비사언","sun",-22),lab("l3",228,-77,22,"③ 보병구","sun",-26)]})}
    ]};
})();

const WEIRSIM=(()=>{
  const BANK=4, ZS=12, NEED=.000926, GOAL=5000, B0={w:6,s:.6}, BIG=40, AREA=[120,14,24];
  const solve=(Q,a,b)=>{ let lo=0,hi=30; const f=H=>a.w*Math.max(0,H-a.s)**1.5+b.w*Math.max(0,H-b.s)**1.5; for(let i=0;i<60;i++){ const H=(lo+hi)/2; f(H)<Q?lo=H:hi=H; } const H=(lo+hi)/2; return {H,qa:a.w*Math.max(0,H-a.s)**1.5,qb:b.w*Math.max(0,H-b.s)**1.5}; };
  const wat=(id,x0,y0,x1,y1,o={})=>part("pad",id,(x0+x1)/2,(y0+y1)/2,{w:x1-x0,d:y1-y0,h:6,m:"teal",...o});
  const run=(pts,n,tone="sun",dur=2.2)=>n>0?{p:pts.map(([x,y])=>[x,y,9]),tone:"mute",over:1,flow:{n,dur,tone}}:null;
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const hasl=(q,loss)=>q*(1-loss/100)/NEED;
  // 둑이 있는 지도: o={Q,A,B,sil}
  const gate=(S,o)=>{
    const {A,B:Bb}=o, r=solve(o.Q,A,Bb), hA=A.w*5, sil=o.sil||0, hz=Math.max(6,r.H*ZS), shA=r.qa/o.Q, bad=r.H>BANK;
    const hB=Bb.w*5, segs=[[-150,-90-hA],[-90+hA,90-hB],[90+hB,150]].filter(([a,b])=>b-a>2), farm=hasl(r.qa,20), dry=farm<GOAL*.35;
    const B=[wat("rv",-330,-45,-135,45,{h:hz}),wat("po",-135,-150,-100,150,{h:hz}),...segs.map(([a,b],i)=>part("pad","wl"+i,-85,(a+b)/2,{w:30,d:b-a,h:BANK*ZS,m:"steel"})),
      wat("ca",-70,-120,150,-60),wat("cb",-70,60,330,120),part("megaworks2Field","fa",240,-90,{wet:dry?0:1,crop:dry?3:1})];
    if(A.s>.05) B.push(part("pad","sa",-85,-90,{w:30,d:2*hA,h:Math.max(2,A.s*ZS),m:"card"}));
    if(Bb.s>.05) B.push(part("pad","sb",-85,90,{w:30,d:Bb.w*10,h:Math.max(2,Bb.s*ZS),m:"card"}));
    if(sil>.02) B.push(part("bar","sl",-118,0,{w:26,d:100,h:sil*ZS+3,m:"card"}));
    const nA=Math.round(shA*5);
    return {B,r,bad,dry,V:[[330,0,0]],L:[lab("la",30,-90,6,"농수로","sun",-22),lab("lb",200,90,6,"큰물 길","mute",24),...(o.L||[])],
      W:[run([[-320,0],[-125,0]],3,bad?"bad":"sun"),run([[-118,-90],[140,-90]],nA),run([[-118,90],[320,90]],5-nA)].filter(Boolean)};
  };
  const FARM=(q,loss)=>{ const A={w:4,s:0}, r=solve(q,A,B0), ha=hasl(r.qa,loss), n=Math.min(8,Math.round(ha/GOAL*8));
    return {r,ha,n,B:[wat("rv",-330,-45,-230,45),part("pad","gt",-215,0,{w:30,d:90,h:30,m:"steel"}),wat("cn",-200,-18,300,18),...seq(8,i=>part("megaworks2Field","f"+i,-30+(i%4)*90,i<4?-55:55,{w:80,d:60,h:12,wet:i<n?1:0,crop:i<n?1:3,rows:4}))],
      W:[run([[-320,0],[-220,0]],3),run([[-195,0],[290,0]],Math.max(1,Math.round(r.qa/2)))].filter(Boolean)}; };
  const DSG=[["문턱 너무 높음",{w:4,s:1.4},B0],["큰물 길 너무 좁음",{w:4,s:0},{w:1,s:.6}],["잘 맞춘 설계",{w:4,s:0},B0]];
  const pc=v=>num(v*100)+"%";
  return {id:"weir-sim",title:"물 나누는 둑 모의실험",sub:"폭과 높이를 바꿔 가며 물이 어떻게 갈리는지 직접 계산해 봐요.",legend:SIM,key:"월류 둑 문턱 폭 준설 퇴적 농수로 관개 하천 관리",
    init:()=>({step:0,wa:4,sa:0,q2:10,q3:6,yr:0,q5:6,loss:20,dsg:2,big:0}),
    acts:{year:S=>{ if(S.yr<10) S.yr++; }, dredge:S=>{ S.yr=0; }},
    goals:[["폭과 문턱으로 나누기",0],["큰물을 안전한 쪽으로",1],["모래가 쌓이는 곳",2],["해마다 하는 준설",3],["논에 닿는 물 계산",4],["잘못된 설계",5],["오늘의 하천 관리",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const r=solve(6,{w:S.wa,s:S.sa},B0); return [["농수로 몫",pc(r.qa/6),1],["물높이",r.H.toFixed(2)+"m",0]]; }
      if(s===1){ const r=solve(S.q2,{w:4,s:0},{w:6,s:1}); return [["농수로 몫",pc(r.qa/S.q2),1],["물높이",r.H.toFixed(2)+"m",r.H>BANK?1:0]]; }
      if(s===2){ const v=AREA.map(a=>S.q3/a); return [["못 물살",v[0].toFixed(2)+"m/초",0],["농수로 물살",v[1].toFixed(2)+"m/초",0],["큰물 길 물살",v[2].toFixed(2)+"m/초",0]]; }
      if(s===3){ const sl=S.yr*.4, r=solve(6,{w:4,s:sl},{w:6,s:.6+sl}); return [["쌓인 흙",sl.toFixed(1)+"m",1],["물높이",r.H.toFixed(2)+"m",r.H>BANK?1:0]]; }
      if(s===4){ const f=FARM(S.q5,S.loss); return [["적신 논",num(f.ha)+"헥타르",1],["목표 대비",pc(f.ha/GOAL),0]]; }
      if(s===5){ const d=DSG[S.dsg], r=solve(S.big?BIG:6,d[1],d[2]); return [["물높이",r.H.toFixed(2)+"m",r.H>BANK?1:0],["농수로 물",r.qa.toFixed(1)+"㎥/초",0]]; }
      return [["다룬 것","폭·문턱·준설",0]]; },
    steps:[
      {n:"폭과 문턱",k:"직접 해보기",h:"구멍의 크기가 물을 나눠요",
       b:`<p>강을 둑으로 막고 구멍 두 개를 내요. 논으로 가는 <b>농수로</b>와 남는 물을 보내는 <b>큰물 길</b>이에요. 구멍의 폭과 문턱 높이가 물을 나눠요.</p>`,
       c:S=>{ const r=solve(6,{w:S.wa,s:S.sa},B0); return ctl(range("농수로 폭","wa",S.wa,2,10,1,S.wa+"m","좁게","넓게")+range("농수로 문턱 높이","sa",S.sa,0,1.5,.1,S.sa.toFixed(1)+"m","바닥","높게"))+`<p>물은 농수로에 <b>${pc(r.qa/6)}</b>, 큰물 길에 ${pc(r.qb/6)}가 가요. 넓고 낮을수록 농수로로 많이 가요.</p>`; },
       r:`둑 위로 넘는 물의 양은 폭 × (물높이 − 문턱)의 1.5제곱에 비례해요(보 공식을 쉽게 쓴 식). 물은 초당 6㎥로 두었어요.`,
       scene:S=>gate(S,{Q:6,A:{w:S.wa,s:S.sa},B:B0,L:[lab("lh",-118,0,30,"문턱·폭","mute",-24)]})},
      {n:"월류 둑",k:"직접 해보기",h:"큰물은 안전한 쪽으로 넘쳐요",
       b:`<p>큰물 길의 문턱을 <b>농수로보다 높게</b> 하면, 물이 적을 땐 모두 논으로 가요. 물이 문턱을 넘을 만큼 불어야 큰물 길로 넘쳐 가요. 이런 둑을 <b>월류 둑</b>이라고 해요.</p>`,
       c:S=>{ const r=solve(S.q2,{w:4,s:0},{w:6,s:1}), w=Math.pow(S.q2/4,2/3); return ctl(range("강물의 양","q2",S.q2,2,40,2,S.q2+"㎥/초","적음","큰물"))+`<p>농수로 몫은 <b>${pc(r.qa/S.q2)}</b>, 물높이 <b>${r.H.toFixed(1)}m</b>예요. 큰물 길이 없다면 ${w.toFixed(1)}m라서 ${w>BANK?`둑(${BANK}m)을 넘어요.`:"아직 괜찮아요."}</p>`; },
       r:`큰물 길의 문턱은 둑 높이보다 낮게 둬요. 그래야 물이 둑 위로 터지기 전에 안전한 쪽으로 먼저 넘쳐요.`,
       scene:S=>{ const g=gate(S,{Q:S.q2,A:{w:4,s:0},B:{w:6,s:1},L:[]}); return {...g,L:[...g.L,lab("lw",-118,0,Math.max(6,g.r.H*ZS)+4,`물높이 ${g.r.H.toFixed(1)}m`,g.bad?"bad":"sun",-26)]}; }},
      {n:"모래 자리",k:"직접 해보기",h:"물이 느린 곳에 모래가 쌓여요",
       b:`<p>빠른 물은 모래를 싣고 가고, 느린 물은 모래를 내려놓아요. 넓은 <b>못</b>(둑 앞)은 물살이 가장 느려서 모래가 먼저 쌓여요.</p>`,
       c:S=>{ const v=AREA.map(a=>S.q3/a), d=v.map(x=>Math.max(0,1-x/.8)); return ctl(range("강물의 양","q3",S.q3,2,40,2,S.q3+"㎥/초","적음","큰물"))+`<p>못은 물살이 ${v[0].toFixed(2)}m/초라 모래가 <b>${pc(d[0])}</b> 쌓이는 정도예요. 빠른 길일수록 모래가 쓸려 가요.</p>`; },
       r:`모래가 가라앉는 한계 물살은 모래 크기마다 달라요. 여기서는 초속 0.8m를 예시로 썼어요.`,
       scene:S=>{ const g=gate(S,{Q:S.q3,A:{w:4,s:0},B:B0,L:[]}), d=AREA.map(a=>Math.max(0,1-S.q3/a/.8)), pile=[[-118,0,26,100],[30,-90,70,36],[170,90,100,40]].map(([x,y,w,dd],i)=>part("bar","pl"+i,x,y,{w,d:dd,h:2+d[i]*38,m:"card",z:i?6:0}));
         return {...g,B:[...g.B,...pile],L:[...g.L,lab("l0",-118,0,44,`못 ${pc(d[0])}`,"sun",-26)]}; }},
      {n:"준설",k:"직접 해보기",h:"해마다 쌓인 흙을 파내요",legend:EX,
       b:`<p>둑 앞에 흙이 해마다 쌓여요. 1년에 0.4m씩 쌓인다고 해 봐요. 쌓인 흙은 구멍 바닥을 높여서 물이 지나갈 길을 막아요.</p>`,
       c:S=>{ const sl=S.yr*.4, r=solve(6,{w:4,s:sl},{w:6,s:.6+sl}); return ctl(act("year","한 해 지나기")+act("dredge","준설하기",1))+`<p>${S.yr}년째 흙이 <b>${sl.toFixed(1)}m</b> 쌓였고 물높이는 <b>${r.H.toFixed(1)}m</b>예요. ${r.H>BANK?`둑(${BANK}m) 위로 넘쳐요! 준설이 필요해요.`:S.yr?"조금씩 차오르고 있어요.":"눌러서 해를 보내 보세요."}</p>`; },
       r:`그래서 준설(바닥을 파내는 일)은 한 번이 아니라 해마다 하는 일이에요. 일을 멈추면 둑이 있어도 쓸모가 줄어요.`,
       scene:S=>{ const sl=S.yr*.4, g=gate(S,{Q:6,A:{w:4,s:sl},B:{w:6,s:.6+sl},sil:sl,L:[]}); return {...g,L:[...g.L,lab("lw",-118,0,Math.max(6,g.r.H*ZS)+4,g.bad?"둑 위로 넘쳐요":`쌓인 흙 ${sl.toFixed(1)}m`,g.bad?"bad":"sun",-26)]}; }},
      {n:"논에 닿는 물",k:"직접 해보기",h:"농수로 물로 논 넓이를 셈해요",
       b:`<p>논 1헥타르(100m×100m)가 하루 <b>8mm</b>의 물을 마신다고 해요. 초당 0.0009㎥쯤이라 물을 이 값으로 나눠요.</p>`,
       c:S=>{ const f=FARM(S.q5,S.loss); return ctl(range("강물의 양","q5",S.q5,2,12,1,S.q5+"㎥/초","적음","많음")+range("수로에서 새는 물","loss",S.loss,0,50,10,S.loss+"%","거의 없음","많이 샘"))+`<p>수로에 <b>${f.r.qa.toFixed(1)}㎥/초</b>가 오고, 논 <b>${num(f.ha)}헥타르</b>를 적셔요. 목표 ${num(GOAL)}의 ${pc(f.ha/GOAL)}예요.</p>`; },
       r:`흙 수로는 스미거나 증발해 잃는 물이 커요. 새는 비율과 목표는 예시예요.`,
       scene:S=>{ const f=FARM(S.q5,S.loss); return {B:f.B,W:f.W,L:[lab("l1",-275,0,6,"강","mute",-24),lab("l2",50,0,6,"농수로","sun",-24),lab("l3",105,55,14,`논 ${f.n} / 8칸 적심`,"mute",30)],V:[[300,0,0]]}; }},
      {n:"잘못된 설계",k:"직접 해보기",h:"구멍을 잘못 내면 어떻게 될까요?",
       b:`<p>폭과 문턱을 잘못 정하면 한쪽은 마르고 한쪽은 넘쳐요. 세 가지 설계를 보통 때와 큰물 때 모두 시험해 봐요.</p>`,
       c:S=>{ const d=DSG[S.dsg], r=solve(S.big?BIG:6,d[1],d[2]), ha=hasl(r.qa,20); return ctl(picks("설계","dsg",DSG.map(x=>x[0]),S.dsg)+GAP+picks("강물","big",["보통(6㎥/초)","큰물(40㎥/초)"],S.big))+`<p>${r.H>BANK?`물높이 <b>${r.H.toFixed(1)}m</b>로 둑(${BANK}m)을 넘어요. 큰물이 빠져나갈 길이 모자랐어요.`:ha<GOAL*.35?`농수로에 물이 거의 안 가요. 논 <b>${num(ha)}헥타르</b>밖에 못 적셔요.`:`물높이 ${r.H.toFixed(1)}m로 둑 안에서 버텨요. 논 <b>${num(ha)}헥타르</b>를 적셔요.`}</p>`; },
       r:`설계가 좋은지는 보통 때와 큰물 때를 둘 다 따져야 알 수 있어요. 한쪽만 맞추면 다른 때 문제가 나요.`,
       scene:S=>{ const d=DSG[S.dsg], Q=S.big?BIG:6, g=gate(S,{Q,A:d[1],B:d[2],L:[]}); return {...g,L:[...g.L,lab("lw",-118,0,Math.max(6,g.r.H*ZS)+4,g.bad?"둑 위로 넘쳐요":g.dry?"논이 말라요":"안전해요",g.bad||g.dry?"bad":"sun",-26)]}; }},
      {n:"오늘",k:"개념",h:"오늘의 댐과 하천 관리",
       b:`<p>오늘의 댐과 하천 관리도 ‘얼마를 흘려보내고 얼마를 가둘까’를 정하는 일이에요. 큰 댐과 홍수 조절은 <b>civil</b> 앱에서 이어서 배워요.</p>`,
       scene:S=>{ const g=gate(S,{Q:6,A:{w:4,s:0},B:B0,L:[]}); return {...g,L:[...g.L,lab("p1",-85,-90,50,"① 폭","sun",-24),lab("p2",-85,90,50,"② 문턱","sun",-24),lab("p3",-118,0,60,"③ 준설","sun",-24)]}; }}
    ]};
})();

const ZHENGGUO=(()=>{
  const wat=(id,x0,y0,x1,y1,o={})=>part("pad",id,(x0+x1)/2,(y0+y1)/2,{w:x1-x0,d:y1-y0,h:6,m:"teal",...o});
  const run=(pts,n,tone="sun",dur=2.2)=>n>0?{p:pts.map(([x,y])=>[x,y,9]),tone:"mute",over:1,flow:{n,dur,tone}}:null;
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const vel=sl=>33.3*Math.sqrt(sl/100000), kind=v=>v<.4?0:v>1.2?2:1, silt=(c,t)=>t*.3*c/1300*1000;
  const KIND=["물살이 너무 느려서 흙이 바닥에 가라앉아요. 수로가 점점 막혀요.","물살이 알맞아요. 흙을 싣고 끝까지 가요.","물살이 너무 빨라서 바닥과 둑이 깎여 나가요."];
  const STORY=[["① 한나라의 꾀","한나라가 이웃 진나라의 힘을 빼려고, 정국을 보내 큰 수로 공사를 권했다고 해요."],["② 들통나다","공사 도중 속셈이 들통났어요. 정국은 ‘수로가 완성되면 진나라에도 큰 이익’이라고 말했대요."],["③ 끝까지 지어요","진나라는 공사를 이어 갔고, 수로가 완성되자 곡식이 크게 늘었다고 해요."]];
  const hours=h=>h>=48?(h/24).toFixed(1)+"일":Math.round(h)+"시간";
  const map=(canal,wet)=>({B:[wat("jr",-330,-60,-250,60),wat("lr",270,-60,330,60),wat("cn",-250,-14,270,14,{h:canal?6:2,m:canal?"teal":"card"}),...[-120,10,140].flatMap((x,i)=>[-1,1].map(s=>part("megaworks2Field","f"+i+(s<0?"a":"b"),x,s*75,{wet:wet?1:0,crop:wet?1:3})))],
    W:[run([[-245,0],[265,0]],canal?3:0)].filter(Boolean)});
  return {id:"zhengguo",title:"정국거",sub:"경사가 아주 낮은 긴 수로로 마른 땅에 물을 댄 큰 공사예요.",legend:EX,key:"정국거 정국 경수 낙수 관중 진나라 수로 기울기 흙탕물 사기",
    init:()=>({step:0,canal:0,len:120,sl:50,conc:10,irr:3,ha:4,gain:1,story:0}),
    goals:[["마른 땅과 수로",0],["기울기와 높이 차",1],["알맞은 물살",2],["흙탕물이 만든 땅",3],["곡식이 늘어난 양",4],["공사의 계기 이야기",5],["나라의 바탕",6]],
    hud:S=>{ const s=S.step, v=vel(S.sl), mm=silt(S.conc,S.irr), p=S.ha*1e4*S.gain/.25;
      if(s===0) return [["수로",S.canal?"있음":"없음",S.canal],["곡식",S.canal?"자라요":"말라요",S.canal]];
      if(s===1) return [["가는 길",S.len+"km",0],["내려가는 높이",num(S.len*S.sl/100)+"m",1]];
      if(s===2) return [["물살",v.toFixed(2)+"m/초",1],["끝까지 가는 시간",hours(S.len*1000/v/3600),1]];
      if(s===3) return [["한 해에 쌓이는 흙",mm.toFixed(1)+"mm",1],["50년 뒤",num1(mm*5)+"cm",1]];
      if(s===4) return [["늘어난 곡식",num(S.ha*1e4*S.gain)+"톤",1],["먹일 수 있는 사람",num(p)+"명",1]];
      if(s===5) return [["이야기",STORY[S.story][0],0],["성격","전해지는 이야기",0]];
      return [["수로가 한 일","곡식을 늘려 힘을 키움",0]]; },
    steps:[
      {n:"마른 땅",k:"직접 해보기",h:"비가 적은 땅에 수로를 내요",
       b:`<p>관중 평야 북쪽 땅은 비가 적고 소금기가 많아 곡식이 잘 자라지 않았어요. 기원전 246년경 시작한 <b>정국거</b>는 경수의 물을 동쪽 낙수까지 끌어 갔어요.</p>`,
       c:S=>ctl(picks("수로","canal",["수로 없음","정국거 있음"],S.canal))+`<p>${S.canal?"경수의 물이 수로를 타고 흘러 <b>여섯 밭이 모두</b> 푸르러져요.":"비가 적고 소금기가 있어 밭 여섯 곳이 모두 말랐어요."}</p>`,
       r:`정국거는 높은 곳을 따라 물을 끌어, 그 아래 넓은 땅이 물을 받을 수 있게 했어요.`,
       scene:S=>({...map(S.canal,S.canal),L:[lab("a",-290,0,6,"경수"),lab("b",300,0,6,"낙수"),lab("c",10,0,6,S.canal?"정국거":"마른 도랑",S.canal?"sun":"mute",-24),lab("d",10,-75,14,S.canal?"푸른 밭":"말라붙은 밭",S.canal?"mute":"bad",-26)]})},
      {n:"높이 차",k:"직접 해보기",h:"아주 조금씩 내려가는 긴 길",legend:EX,
       b:`<p>물은 높은 데서 낮은 데로만 흘러요. <b>기울기</b>(1km 가는 동안 내려가는 높이)에 길이를 곱하면 내려가는 높이예요.</p>`,
       c:S=>{ const dr=S.len*S.sl/100; return ctl(range("수로 길이","len",S.len,20,150,10,S.len+"km","짧게","길게")+range("기울기","sl",S.sl,10,200,10,S.sl+"cm/km","아주 완만","가파름"))+`<p>${S.len}km를 1km에 ${S.sl}cm씩 내려가면 <b>${num(dr)}m</b>예요. 1km에 20m씩이면 ${num(S.len*20)}m나 돼요.</p>`; },
       r:`옛 사람들은 먹줄과 물 그릇으로 높이를 쟀어요. 값은 설명용 예시예요.`,
       scene:S=>{ const dz=Math.min(150,S.len*S.sl/100*.5), H=i=>14+dz*(1-i/7), x=i=>-262+i*75;
         return {B:[...seq(8,i=>part("pad","st"+i,x(i),0,{w:70,d:90,h:H(i),m:"green"})),...seq(8,i=>part("pad","cw"+i,x(i),0,{w:70,d:28,h:5,z:H(i),m:"teal"}))],
           L:[lab("l0",x(0),0,H(0)+5,"경수 쪽 (높음)","mute",-24),lab("l1",x(7),0,H(7)+5,"낙수 쪽 (낮음)","mute",-24),lab("l2",x(3.5),0,Math.max(H(3),H(4))+30,`높이 차 ${num(S.len*S.sl/100)}m`,"sun",-24)],V:[[300,0,0]],
           W:[{p:seq(8,i=>[x(i),0,H(i)+8]),tone:"mute",over:1,flow:{n:3,dur:3,tone:"sun"}}]}; }},
      {n:"물살",k:"직접 해보기",h:"기울기가 물살을 정해요",legend:SIM,
       b:`<p>기울기가 크면 물이 빨리 달려요. 너무 느리면 흙이 가라앉고, 너무 빠르면 바닥이 깎여요. 깊이 1m인 흙 수로의 물살을 공식으로 구해 봐요.</p>`,
       c:S=>{ const v=vel(S.sl), t=S.len*1000/v/3600; return ctl(range("기울기","sl",S.sl,10,200,10,S.sl+"cm/km","아주 완만","가파름"))+`<p>물살은 <b>${v.toFixed(2)}m/초</b>, ${S.len}km를 가는 데 약 <b>${hours(t)}</b>이에요. ${KIND[kind(v)]}</p>`; },
       r:`맨닝 공식으로 구했어요. 거칠기 0.03, 느림 0.4m/초 미만, 빠름 1.2m/초 초과는 예시 기준이에요.`,
       scene:S=>{ const v=vel(S.sl), k=kind(v), B=[wat("cn",-300,-24,300,24,{h:6,m:k===2?"card":"teal"})];
         if(k===0) B.push(...seq(5,i=>part("bar","sd"+i,-240+i*120,0,{w:50,d:36,h:16,m:"card"})));
         if(k===2) B.push(...seq(3,i=>part("pad","bk"+i,-160+i*150,-38,{w:100,d:18,h:8,m:"bad"})));
         return {B,L:[lab("a",-240,0,6,`물살 ${v.toFixed(2)}m/초`,k===1?"sun":"bad",-24),lab("b",120,0,16,["흙이 가라앉아요","알맞아요","둑이 깎여요"][k],k===1?"sun":"bad",-26)],V:[[300,0,0]],
           W:[run([[-290,0],[290,0]],3,k===1?"sun":"bad",Math.max(.6,Math.min(6,1.8/v)))].filter(Boolean)}; }},
      {n:"기름진 땅",k:"직접 해보기",h:"흙탕물이 땅을 두껍게 해요",legend:EX,
       b:`<p>경수는 흙탕물이었다고 해요. 이 물을 대면 <b>고운 흙</b>이 내려앉아 땅이 두꺼워지고 소금기도 씻겨요.</p>`,
       c:S=>{ const mm=silt(S.conc,S.irr); return ctl(range("흙탕물 진하기","conc",S.conc,2,30,2,S.conc+"kg/㎥","맑음","진함")+range("한 해 물 대는 횟수","irr",S.irr,1,5,1,S.irr+"번","적게","많이"))+`<p>한 번에 30cm씩 대면 한 해 <b>${mm.toFixed(1)}mm</b>, 50년이면 약 <b>${num1(mm*5)}cm</b> 쌓여요.</p>`; },
       r:`흙 1㎥를 1,300kg으로 본 어림셈이에요. 너무 진하면 수로에 쌓여요.`,
       scene:S=>{ const mm=silt(S.conc,S.irr), cm=[mm/10,mm,mm*5];
         return {B:[wat("cn",-330,-16,-170,16),part("megaworks2Field","ff",-100,0,{wet:1,crop:1}),...cm.map((c,i)=>part("bar","sb"+i,30+i*85,60-i*85,{w:50,d:50,h:4+c*3,m:"card"}))],
           L:[lab("a",-250,0,6,"흙탕물","sun",-24),lab("b",-100,0,14,"밭","mute",-24),...cm.map((c,i)=>lab("c"+i,30+i*85,60-i*85,4+c*3,`${["1년","10년","50년"][i]} ${c.toFixed(c<10?1:0)}cm`,i===2?"sun":"mute",[-22,34,-22][i]))],W:[run([[-320,0],[-170,0]],2,"sun",2)].filter(Boolean),V:[[290,0,0]]}; }},
      {n:"곡식 늘기",k:"직접 해보기",h:"늘어난 곡식으로 몇 명을 먹일까",legend:EX,
       b:`<p>정국거가 완성된 뒤 곡식이 크게 늘었다고 기록돼요. 늘어난 양을 어림해 봐요. 한 사람이 한 해에 곡식 <b>0.25톤</b>을 먹는다고 해요.</p>`,
       c:S=>ctl(range("물을 댄 밭","ha",S.ha,1,10,1,S.ha+"만 헥타르","좁게","넓게")+range("헥타르마다 늘어난 곡식","gain",S.gain,.5,2,.5,S.gain+"톤","조금","많이"))+`<p>곡식이 <b>${num(S.ha*1e4*S.gain)}톤</b> 늘면 <b>${num(S.ha*1e4*S.gain/.25)}명</b>을 먹일 수 있어요. 물이 닿은 땅이 넓을수록 크게 달라져요.</p>`,
       r:`기록에 적힌 넓이와 수확량은 학자마다 해석이 달라요. 여기 숫자는 계산 연습용이에요. 1헥타르는 100m×100m예요.`,
       scene:S=>{ const t=S.ha*1e4*S.gain, k=Math.min(12,Math.max(1,Math.round(t/10000))), p=Math.min(14,Math.max(1,Math.round(t/.25/30000)));
         return {B:[...seq(4,i=>part("megaworks2Field","f"+i,-210+(i%2)*115,(i<2?-1:1)*60,{w:100,d:70,h:12,crop:2,wet:1,rows:4})),...seq(k,i=>part("pack","pk"+i,60+(i%4)*45,-60+Math.floor(i/4)*50,{w:40,d:36,h:28,delay:i*30})),part("crowd","cr",275,0,{w:100,d:90,n:p})],
           L:[lab("a",-150,0,12,"물 댄 밭","mute",-26),lab("b",120,0,40,`곡식 ${num(t)}톤`,"sun",-30),lab("c",275,0,44,`${num(t/.25)}명`,"mute",-24)],V:[[300,0,0],[-290,0,0]]}; }},
      {n:"계기 이야기",k:"직접 해보기",h:"공사를 시작한 이야기가 전해져요",legend:"전해지는 이야기예요. 어디까지 사실인지는 학자마다 달라요.",
       b:`<p>『사기』에는 이런 이야기가 전해져요. 정국이라는 기술자가 한나라의 부탁으로 진나라에 큰 공사를 권했다는 거예요. 어디까지 사실인지는 학자마다 달리 봐요.</p>`,
       c:S=>ctl(picks("이야기 순서","story",STORY.map(s=>s[0]),S.story))+`<p>${STORY[S.story][1]}</p>`,
       r:`수로가 실제로 만들어졌고 오래 쓰였다는 점은 널리 받아들여져요. 계기 이야기는 전해지는 말로 읽어야 해요.`,
       scene:S=>{ const k=S.story, x=[-170,20,170][k];
         return {B:[part("tower","han",-250,40),part("tower","qin",240,40),part("person","en",x,40,{w:30,d:30,h:50,m:"sun"}),wat("cn2",-150,-120,150,-100,{h:k<2?2:6,m:k<2?"card":"teal"})],
           L:[lab("a",-250,40,130,"한나라"),lab("b",240,40,130,"진나라"),lab("c",x,40,52,["공사를 권해요","속셈이 들통나요","수로를 지어요"][k],k===1?"bad":"sun",-26)],W:k===2?[run([[-145,-110],[145,-110]],2)].filter(Boolean):[],V:[[300,0,0]]}; }},
      {n:"나라의 바탕",k:"개념",h:"곡식이 나라의 힘이 돼요",
       b:`<p>곡식이 많이 나는 땅은 나라의 힘이 돼요. 진나라는 이런 땅에서 병사와 일꾼을 먹이며 힘을 키웠다는 평가가 있어요.</p><p>논밭에 물을 대는 방법은 <b>farming</b> 앱에서 따로 배워요.</p>`,
       scene:()=>({B:[wat("jr",-330,-60,-250,60),wat("cn",-250,-14,-60,14),part("megaworks2Field","f0",-130,-75,{crop:2,wet:1}),part("megaworks2Field","f1",-130,75,{crop:2,wet:1}),part("pack","g1",20,-20,{w:44,d:40,h:34}),part("pack","g2",20,30,{w:44,d:40,h:34}),part("pack","g3",75,5,{w:44,d:40,h:34}),part("tower","qin",230,5,{w:100,d:90,h:150})],
         L:[lab("a",-150,0,6,"정국거","sun",-24),lab("b",50,5,40,"곡식 창고","mute",-26),lab("c",230,5,150,"진나라의 힘","sun",-26)],W:[run([[-245,0],[-70,0]],2),{p:[[100,5,6],[170,5,6]],tone:"sun",arrow:1}].filter(Boolean),V:[[300,0,0]]})}
    ]};
})();

const ANGKOR=(()=>{
  const RAIN=[10,10,40,80,150,170,180,190,260,230,100,25], TOT=RAIN.reduce((a,b)=>a+b), WET=RAIN.slice(4,10).reduce((a,b)=>a+b), EVAP=.005, NEED=80, VMAX=48, ANN=30;
  const wat=(id,x0,y0,x1,y1,o={})=>part("pad",id,(x0+x1)/2,(y0+y1)/2,{w:x1-x0,d:y1-y0,h:6,m:"teal",...o});
  const run=(pts,n,tone="sun",dur=2.2)=>n>0?{p:pts.map(([x,y])=>[x,y,9]),tone:"mute",over:1,flow:{n,dur,tone}}:null;
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const vol=S=>S.L*S.W*S.D, use=S=>S.ha*1000*NEED*S.days/1e6;
  const sim=memo(v=>{ const r=rng(21), out=[]; let V=VMAX/2, dry=0, flood=0; for(let t=0;t<100;t++){ const z=seq(12,()=>r()).reduce((a,b)=>a+b)-6, m=Math.min(2.2,Math.max(.2,1+.28*v*z)), I=32*m; V+=I-ANN; let kind=0; if(m>1.5){ flood++; kind=2; } if(V<0){ dry++; V=0; kind=1; } if(V>VMAX) V=VMAX; out.push({V,kind}); } return {out,dry,flood}; });
  const TH=[["가뭄과 큰비","나이테 연구는 14~15세기에 큰 가뭄과 큰비가 번갈아 왔다고 해요. 저수지와 물길이 가뭄에도 큰비에도 약해졌다는 설이에요."],["물길 관리","물길과 저수지를 해마다 손보기가 점점 어려워졌다는 설이에요. 흙이 쌓이고 둑이 약해졌을 수 있어요."],["전쟁과 이웃","이웃 나라와의 전쟁과 도읍의 이동이 영향을 줬다는 설이에요."],["무역과 믿음","바다 무역의 중심이 옮겨 가고 믿음의 모습이 바뀌며 큰 사원을 짓는 힘이 줄었다는 설이에요."]];
  const pc=v=>num(v*100)+"%";
  return {id:"angkor-baray",title:"앙코르의 저수지 바라이",sub:"우기에 비를 모아 건기에 쓰려고 만든 네모난 저수지를 계산해 봐요.",legend:EX,key:"앙코르 바라이 크메르 저수지 우기 건기 서바라이 해자 증발",
    init:()=>({step:0,m:7,pool:0,L:8,W:2,D:3,ha:2,days:150,lay:0,v:1,th:0}),
    goals:[["우기와 건기",0],["저수지 바라이",1],["용량 계산",2],["논에 보내는 물",3],["도시와 물길",4],["가뭄과 큰비 모의",5],["쇠퇴의 여러 설",6]],
    hud:S=>{ const s=S.step, V=vol(S), ev=S.L*S.W*EVAP*S.days, nd=use(S);
      if(s===0) return [["한 해 비(대략)",num(TOT)+"mm",0],["우기(5~10월) 몫",pc(WET/TOT),1],[`${S.m+1}월 비`,RAIN[S.m]+"mm",1]];
      if(s===1) return [["건기 논",S.pool?"물이 있어요":"말라요",S.pool],["저수지",S.pool?"가득":"없음",S.pool]];
      if(s===2) return [["용량",num(V)+"백만㎥",1],["올림픽 수영장",num(V*1e6/2500)+"개",0]];
      if(s===3) return [["증발",num1(ev)+"백만㎥",0],["논이 쓸 물",num1(nd)+"백만㎥",1],["남는 물",num1(V-ev-nd)+"백만㎥",V-ev-nd<0?1:0]];
      if(s===4) return [["보이는 것",["물길","물길 + 사원·도시","물길 + 사원·도시 + 논"][S.lay],0]];
      if(s===5){ const a=sim(S.v); return [["물이 모자란 해",a.dry+"년",a.dry?1:0],["큰비 해",a.flood+"년",a.flood?1:0]]; }
      return [["고른 설",TH[S.th][0],0],["정답","하나로 정해지지 않았어요",0]]; },
    steps:[
      {n:"우기 건기",k:"직접 해보기",h:"비가 반년에 몰려서 와요",
       b:`<p>캄보디아 앙코르 지역은 비가 오는 <b>우기</b>(5~10월)와 거의 안 오는 <b>건기</b>가 뚜렷해요. 한 해 비의 대부분이 반년에 몰려 와요.</p>`,
       c:S=>ctl(range("달","m",S.m,0,11,1,`${S.m+1}월`,"1월","12월"))+`<p>${S.m+1}월 비는 약 <b>${RAIN[S.m]}mm</b>예요. 우기 여섯 달에 한 해 비의 <b>${pc(WET/TOT)}</b>가 내려요.</p>`,
       r:`월별 비는 오늘 날씨를 바탕으로 한 대략값이에요. 해마다 달라서 비가 적은 해에는 건기가 더 힘들었어요.`,
       scene:S=>{ const B=chart(RAIN,{sp:44,w:34,d:56,unit:.8,id:"rn",lag:20,tone:i=>i===S.m?"sun":i>=4&&i<10?"teal":"card"}); return {B,L:[above(B[S.m],`${S.m+1}월 ${RAIN[S.m]}mm`,{tone:"sun"}),under(B[1],"건기"),under(B[7],"우기")]}; }},
      {n:"저수지",k:"직접 해보기",h:"비를 모아 두면 건기에도 물이 있어요",
       b:`<p>앙코르 사람들은 비를 모아 두려고 크고 네모난 저수지 <b>바라이</b>를 만들었어요. 서바라이는 가로 8km, 세로 2km쯤으로 알려져 있어요.</p><p>9세기쯤부터 12세기쯤까지 여러 개를 지었어요.</p>`,
       c:S=>ctl(picks("건기에는","pool",["바라이 없음","바라이 있음"],S.pool))+`<p>${S.pool?"우기에 모아 둔 물을 건기에 논으로 보내요. 밭 네 곳이 모두 푸르러요.":"우기에 내린 비가 흘러가 버려서 건기에는 물이 없어요. 논이 말라요."}</p>`,
       r:`바라이는 논에 물을 대는 일 말고도 의식이나 도시의 상징이었다는 해석도 있어요. 쓰임을 하나로 정하긴 어려워요.`,
       scene:S=>{ const p=S.pool; return {B:[part("megaworks2Basin","bs",-130,0,{w:220,d:150,h:46,lv:p?.85:0,m:"green"}),wat("cn",-20,-14,60,14,{h:p?6:2,m:p?"teal":"card"}),...seq(4,i=>part("megaworks2Field","f"+i,130+(i%2)*120,(i<2?-1:1)*60,{w:100,d:70,h:12,wet:p?1:0,crop:p?1:3,rows:4}))],
           L:[lab("a",-130,0,46,"바라이"),lab("b",190,0,12,p?"푸른 논":"마른 논",p?"mute":"bad",-24)],W:[run([[-15,0],[100,0]],p?3:0)].filter(Boolean),V:[[300,0,0]]}; }},
      {n:"용량",k:"직접 해보기",h:"가로 × 세로 × 깊이",
       b:`<p>담기는 물의 양(<b>용량</b>)은 가로 × 세로 × 깊이예요. km와 m를 곱하면 <b>백만㎥</b>예요.</p>`,
       c:S=>{ const V=vol(S); return ctl(range("가로","L",S.L,2,8,1,S.L+"km","짧게","길게")+range("세로","W",S.W,1,2.5,.5,S.W+"km","좁게","넓게")+range("깊이","D",S.D,1,5,.5,S.D+"m","얕게","깊게"))+`<p>${S.L}×${S.W}×${S.D} = <b>${num(V)}백만㎥</b>(수영장 약 ${num(V*1e6/2500)}개)</p>`; },
       r:`깊이는 예시 값이에요.`,
       scene:S=>{ const V=vol(S); return {B:[part("megaworks2Basin","bs",0,0,{w:S.L*30,d:S.W*70,h:12+S.D*7,lv:.85,m:"green"}),part("bar","vb",260,0,{w:50,d:60,h:4+V*1.1,m:"teal"})],
           L:[lab("a",0,0,12+S.D*7,"바라이"),lab("b",260,0,4+V*1.1,`${num(V)}백만㎥`,"sun",-24)],V:[[-130,0,0],[290,0,0]]}; }},
      {n:"논에 보낼 물",k:"직접 해보기",h:"증발을 빼고 남는 물을 따져요",
       b:`<p>저수지 물은 하늘로도 날아가요(<b>증발</b>). 하루 5mm씩 증발하고, 논은 헥타르마다 하루 80㎥를 마셔요.</p>`,
       c:S=>{ const V=vol(S), ev=S.L*S.W*EVAP*S.days, nd=use(S), left=V-ev-nd; return ctl(range("논 넓이","ha",S.ha,1,6,.5,num1(S.ha)+"천 헥타르","좁게","넓게")+range("건기 길이","days",S.days,90,180,30,S.days+"일","짧게","길게"))+`<p>${num(V)}에서 증발 ${num1(ev)}, 논 ${num1(nd)}을 빼면 <b>${num1(left)}백만㎥</b>예요. ${left<0?"물이 모자라 논이 말라요.":"건기를 버텨요."}</p>`; },
       r:`증발량과 논이 마시는 양은 예시예요. 8×2km, 깊이 3m면 48백만㎥예요.`,
       scene:S=>{ const V=vol(S), ev=S.L*S.W*EVAP*S.days, nd=use(S), left=V-ev-nd;
         return {B:[part("megaworks2Basin","bs",-160,0,{w:190,d:130,h:46,lv:Math.max(0,Math.min(1,left/V)),m:"green"}),...[["ev",ev,"violet"],["nd",nd,"sun"],["lf",Math.max(0,left),"teal"]].map(([id,v,m],i)=>part("bar",id,50+i*60,90-i*90,{w:50,d:50,h:4+v*1.6,m}))],
           L:[lab("a",-160,0,46,left<0?"물이 모자라요":"저수지",left<0?"bad":"mute",-24),lab("b",50,90,4+ev*1.6,`증발 ${num1(ev)}`,"mute",-24),lab("c",110,0,4+nd*1.6,`논 ${num1(nd)}`,"sun",-24),lab("d",170,-90,4+Math.max(0,left)*1.6,`남음 ${num1(left)}`,left<0?"bad":"mute",-24)],V:[[290,0,0]]}; }},
      {n:"한 몸",k:"직접 해보기",h:"도시, 사원, 물길이 이어져 있어요",
       b:`<p>연구자들은 앙코르의 저수지, 물길, 사원의 <b>해자</b>(둘러 판 물길), 도시, 논이 이어진 하나의 체계였다고 봐요. 하나씩 더해 보세요.</p>`,
       c:S=>ctl(picks("보기","lay",["물길만","+ 사원과 도시","+ 논"],S.lay))+`<p>${["바라이에서 나온 물이 물길을 따라 사원의 해자까지 가요. 물길이 도시의 뼈대 같아요.","사원과 도시는 물길 가까이에 놓였어요. 물은 신성하다는 믿음과도 이어졌다고 해요.","물은 마지막으로 논에 가서 곡식을 키워요. 저수지 하나가 도시 전체를 먹여 살렸어요."][S.lay]}</p>`,
       r:`레이저로 땅을 훑는 조사(라이다)로 숲속에 묻힌 옛 물길과 도시 터가 더 많이 드러났어요.`,
       scene:S=>{ const l=S.lay, B=[part("megaworks2Basin","bs",-180,-100,{w:190,d:120,h:40,lv:.8,m:"green"}),wat("c1",-85,-90,-10,-72),wat("m1",-10,-60,170,-42),wat("m2",-10,102,170,120),wat("m3",-10,-42,8,102),wat("m4",152,-42,170,102)];
         if(l>=1) B.push(part("pad","t1",80,30,{w:110,d:110,h:18,m:"sun"}),part("pad","t2",80,30,{w:74,d:74,h:18,z:18,m:"sun"}),part("pad","t3",80,30,{w:40,d:40,h:22,z:36,m:"sun"}),part("tower","ct1",-140,50,{w:60,d:52,h:56}),part("tower","ct2",-120,130,{w:60,d:52,h:44}));
         if(l>=2) B.push(wat("c2",170,25,205,45),part("megaworks2Field","f1",260,-10,{w:100,d:70,rows:4}),part("megaworks2Field","f2",260,80,{w:100,d:70,rows:4}));
         return {B,L:[lab("a",-180,-100,40,"바라이"),lab("b",140,-51,8,"해자","mute",24),...(l>=1?[lab("c",80,30,58,"사원","sun",-26),lab("d",-140,50,56,"도시","mute",-24)]:[]),...(l>=2?[lab("e",260,35,12,"논","mute",-24)]:[])],
           W:[run([[-85,-81],[-5,-81],[80,-51]],2),...(l>=2?[run([[170,35],[205,35]],2)]:[])].filter(Boolean),V:[[300,100,0],[-290,-150,0]]}; }},
      {n:"가뭄 모의",k:"직접 해보기",h:"비가 들쭉날쭉하면 어떨까요?",legend:SIM,
       b:`<p>해마다 비가 일정하면 저수지 하나로 충분해요. 어떤 해는 아주 적고 어떤 해는 아주 많다면요? 100년 동안 저수지를 모의해 봤어요. 막대는 앞 20년이에요.</p>`,
       c:S=>{ const a=sim(S.v); return ctl(range("비가 들쭉날쭉한 정도","v",S.v,0,3,1,["일정","약간","많이","아주 많이"][S.v],"일정","아주 많이"))+`<p>100년 중 물이 모자란 해 <b>${a.dry}년</b>, 큰비가 온 해 <b>${a.flood}년</b>이에요. 들쭉날쭉할수록 저수지도 힘들어요.</p>`; },
       r:`저수지 크기 48, 한 해 쓰는 물 30, 들어오는 물 평균 32로 둔 모형이에요. 실제 앙코르의 숫자가 아니에요.`,
       scene:S=>{ const a=sim(S.v), B=chart(a.out.slice(0,20).map(o=>o.V),{sp:30,w:22,d:60,unit:3.2,id:"sy",lag:12,tone:i=>["","bad","sun"][a.out[i].kind]}); return {B,L:[above(B[10],`앞 20년의 물 높이`,{tone:"mute"}),{id:"lg",x:0,y:35,z:0,dy:50,text:"빨강은 물 모자람, 노랑은 큰비 해",tone:"mute"}]}; }},
      {n:"여러 설",k:"개념",h:"쇠퇴의 까닭은 하나가 아니에요",
       b:`<p>앙코르가 약해진 까닭은 아직 하나로 모이지 않았어요. 학자마다 여러 설을 내놓고, 대개 여러 원인이 겹쳤다고 봐요.</p><p>지금 드러난 옛 물길의 위성 사진은 <b>earth</b> 앱에서 만나요.</p>`,
       c:S=>ctl(picks("한 가지 설","th",TH.map(t=>t[0]),S.th))+`<p>${TH[S.th][1]}</p>`,
       r:`막대 높이를 똑같이 한 것은 어느 설이 더 큰지 정해지지 않았기 때문이에요.`,
       scene:S=>{ const B=TH.map((t,i)=>part("bar","th"+i,-120+i*80,120-i*80,{w:70,d:70,h:56,m:i===S.th?"sun":"steel"}));
         return {B:[...B,part("megaworks2Basin","bs",0,-165,{w:150,d:70,h:30,lv:.2,m:"green"})],L:[...B.map((b,i)=>lab("t"+i,-120+i*80,120-i*80,56,TH[i][0],i===S.th?"sun":"mute",-22)),lab("q",0,-165,30,"서바라이","mute",-24)],V:[[200,40,0]]}; }}
    ]};
})();

const NILELABOR=(()=>{
  const wat=(id,x0,y0,x1,y1,o={})=>part("pad",id,(x0+x1)/2,(y0+y1)/2,{w:x1-x0,d:y1-y0,h:6,m:"teal",...o});
  const run=(pts,n,tone="sun",dur=2.2)=>n>0?{p:pts.map(([x,y])=>[x,y,9]),tone:"mute",over:1,flow:{n,dur,tone}}:null;
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const lvl=m=>1+5*Math.exp(-((m-8)**2)/3.38), season=m=>m>=6&&m<=9?0:m>=10||m<=1?1:2, SN=["범람철","자라는 철","거두는 철"], FREE=[.9,.3,.15], VOL=30000, PER=3;
  const moist=h=>1-Math.exp(-h/20), pc=v=>num(v*100)+"%";
  const WORK=(len,sec)=>len*1000*sec, need=v=>Math.ceil(v/(PER*60));
  const VIEW=[["큰 물 관리가 권력을 낳았다","한 가지 설이에요. 큰 물을 다루려면 많은 사람을 모아 지휘할 사람이 필요했고, 그래서 강한 중앙 권력이 생겼다고 봐요."],["마을이 스스로 관리했다","반대 의견이에요. 이집트의 관개는 마을 단위가 많았고, 나라는 이미 있었다고 봐요. 어느 쪽이 맞는지는 아직 논쟁이에요."]];
  return {id:"nile-labor",title:"이집트 관개와 노동",sub:"나일이 넘치는 철에 농사 대신 물길과 둑을 만든 사람들의 이야기예요.",legend:EX,key:"나일 범람 관개 저수 연못 둑 농한기 배급 나일로미터 달력 시리우스 수력 사회",
    init:()=>({step:0,mo:7,hold:30,len:5,sec:6,sea:0,n:300,N:2000,days:90,view:0,lv:14}),
    goals:[["나일의 범람",0],["둑으로 물 가두기",1],["일꾼 수 셈하기",2],["농한기 일손",3],["먹이는 일",4],["권력과 관개의 설",5],["눈금과 달력",6]],
    hud:S=>{ const s=S.step, L=lvl(S.mo), o=season(S.mo);
      if(s===0) return [["철",SN[o],1],["물높이",num1(L)+"m",0]];
      if(s===1) return [["물 가둔 날",S.hold+"일",0],["흙에 스민 물",pc(moist(S.hold)),1]];
      if(s===2){ const v=WORK(S.len,S.sec); return [["파낼 흙",num(v)+"㎥",1],["60일에 끝내려면",num(need(v))+"명",1]]; }
      if(s===3) return [["철",SN[S.sea],0],["일할 수 있는 몫",pc(FREE[S.sea]),1],["걸리는 날",num(VOL/(S.n*FREE[S.sea]*PER))+"일",1]];
      if(s===4) return [["필요한 곡식",num(S.N*S.days/1000)+"톤",1],["일꾼",num(S.N)+"명",0]];
      if(s===5) return [["보는 쪽",S.view?"마을":"중앙",0],["논쟁","아직 안 끝남",0]];
      const f=Math.max(0,Math.min(1,(S.lv-8)/8)); return [["눈금",S.lv+"칸",0],["물이 닿는 땅",pc(f),1]]; },
    steps:[
      {n:"넘치는 강",k:"직접 해보기",h:"해마다 강이 땅을 덮어요",
       b:`<p>나일은 해마다 같은 때에 넘쳐요. 이집트 사람들은 한 해를 <b>범람철, 자라는 철, 거두는 철</b> 셋으로 나눴어요. 넘친 물은 기름진 흙을 남기고 물러가요.</p>`,
       c:S=>{ const L=lvl(S.mo), o=season(S.mo); return ctl(range("달","mo",S.mo,0,11,1,`${S.mo+1}월`,"1월","12월"))+`<p>${S.mo+1}월은 <b>${SN[o]}</b>이에요. 물높이는 ${num1(L)}m예요. ${o===0?"밭이 물에 잠겨서 농사를 쉬어요.":o===1?"물이 빠진 밭에 씨를 뿌려 자라요.":"곡식을 거두어요."}</p>`; },
       r:`범람철은 대략 7~10월이에요. 물높이는 설명용 곡선이고 실제 수치가 아니에요.`,
       scene:S=>{ const L=lvl(S.mo), o=season(S.mo), wet=L>=3.5;
         return {B:[wat("rv",-330,-40,330,40,{h:Math.max(6,L*8)}),...[-150,0,150].flatMap((x,i)=>[-1,1].map(s=>part("megaworks2Field","f"+i+(s<0?"a":"b"),x,s*110,{w:110,d:76,h:12,wet:wet?2:1,crop:o===0?0:o===1?1:2})))],
           L:[lab("a",-250,0,Math.max(6,L*8),"나일","mute",-24),lab("b",0,-110,14,wet?"물에 잠긴 밭":SN[o],wet?"sun":"mute",-26)],W:[run([[-320,0],[320,0]],Math.min(6,Math.round(L)))].filter(Boolean)}; }},
      {n:"둑과 연못",k:"직접 해보기",h:"물을 가둬 흙에 스미게 해요",legend:EX,
       b:`<p>밭 둘레에 흙둑을 쌓아 <b>저수 연못</b>을 만들고 넘친 물을 가둬요. 물이 땅 속까지 스며든 뒤에 남은 물을 강으로 빼요.</p>`,
       c:S=>{ const m=moist(S.hold); return ctl(range("물을 가둔 날","hold",S.hold,0,60,5,S.hold+"일","바로 빼기","오래 가두기"))+`<p>${S.hold}일 가두면 흙에 물이 <b>${pc(m)}</b> 스며요. ${m>=.8?"씨를 뿌리기에 충분해요.":"아직 흙이 말라서 곡식이 잘 안 자라요."}</p>`; },
       r:`스며드는 정도는 흙 종류마다 달라요. 곡선과 80% 기준은 예시예요. 가둔 날이 길수록 소금기도 씻겨 내려가요.`,
       scene:S=>{ const m=moist(S.hold), ok=m>=.8; return {B:[part("megaworks2Basin","bs",-170,0,{w:200,d:140,h:44,lv:S.hold?.9:.1,m:"card"}),part("bar","mo",50,0,{w:46,d:60,h:4+m*120,m:ok?"green":"sun"}),part("megaworks2Field","fd",230,0,{wet:ok?1:0,crop:ok?1:3})],
           L:[lab("a",-170,0,44,"저수 연못"),lab("b",50,0,4+m*120,`스민 물 ${pc(m)}`,ok?"sun":"mute",-24),lab("c",230,0,14,ok?"자라요":"말라요",ok?"mute":"bad",-24)],W:[run([[-60,0],[20,0]],S.hold?2:0)].filter(Boolean),V:[[300,0,0]]}; }},
      {n:"일꾼 수",k:"직접 해보기",h:"수로를 파려면 몇 명이 필요할까",legend:EX,
       b:`<p>수로를 파면 흙이 나와요. 길이 × 단면적이 <b>파낼 흙의 양</b>이에요. 한 사람이 하루 3㎥를 판다고 해요. 60일 안에 끝내려면 몇 명일까요?</p>`,
       c:S=>{ const v=WORK(S.len,S.sec); return ctl(range("수로 길이","len",S.len,1,10,1,S.len+"km","짧게","길게")+range("수로 단면적","sec",S.sec,3,12,1,S.sec+"㎡","작게","크게"))+`<p>${S.len}km × ${S.sec}㎡ = <b>${num(v)}㎥</b>예요. 3㎥ × 60일 = 180㎥씩 맡으면 <b>${num(need(v))}명</b>이 필요해요.</p>`; },
       r:`한 사람이 하루 파는 양과 60일은 예시예요. 흙을 나르는 사람과 둑 쌓는 사람이 따로 필요해서 실제로는 더 많아요.`,
       scene:S=>{ const v=WORK(S.len,S.sec), n=need(v), end=-300+S.len*58;
         return {B:[wat("cn",-300,-20,end,20,{h:3}),part("pad","bk1",(-300+end)/2,-40,{w:end+300,d:16,h:12,m:"card"}),part("pad","bk2",(-300+end)/2,40,{w:end+300,d:16,h:12,m:"card"}),part("crowd","cr",end+60,0,{w:110,d:90,n:Math.min(16,Math.max(2,Math.round(n/20)))})],
           L:[lab("a",-150,0,3,`길이 ${S.len}km`,"mute",24),lab("b",end+60,0,44,`${num(n)}명`,"sun",-24)],V:[[-310,0,0],[330,0,0]]}; }},
      {n:"농한기",k:"직접 해보기",h:"밭이 쉬는 철에 일손이 남아요",legend:EX,
       b:`<p>범람철에는 밭이 물에 잠겨 농사를 못 해요. 이때 일손이 남아서 나라가 일을 시키기 좋았어요. 같은 수로 공사(30,000㎥)를 철마다 해 봐요.</p>`,
       c:S=>{ const f=FREE[S.sea], d=VOL/(S.n*f*PER); return ctl(picks("일을 시작하는 철","sea",SN,S.sea)+GAP+range("모을 사람","n",S.n,100,1000,100,S.n+"명","적게","많게"))+`<p>일할 수 있는 사람은 ${pc(f)}예요. 공사가 끝나기까지 약 <b>${num(d)}일</b> 걸려요. ${S.sea?"농사철이라 일손이 부족해요.":"일손이 가장 넉넉한 철이에요."}</p>`; },
       r:`철마다 일할 수 있는 몫은 예시예요. 농사철에 사람을 모으면 곡식 거두기가 늦어질 수 있어요.`,
       scene:S=>{ const f=FREE[S.sea], o=S.sea, g=Math.round(f*10); return {B:[part("crowd","cr",-120,0,{w:200,d:160,n:10,gray:g}),part("megaworks2Field","fd",150,-80,{wet:o===0?2:1,crop:o===0?0:o===1?1:2}),part("megaworks2Field","fe",150,80,{wet:o===0?2:1,crop:o===0?0:o===1?1:2})],
           L:[lab("a",-120,0,44,`일할 수 있는 사람 ${g}/10`,"sun",-26),lab("b",150,0,14,SN[o],"mute",-24)],V:[[250,0,0]]}; }},
      {n:"먹이기",k:"직접 해보기",h:"일꾼에게 빵과 맥주를 줘요",legend:EX,
       b:`<p>나라는 일꾼에게 빵과 맥주를 나눠 줬다고 알려져 있어요. 기록에 따르면 이 배급이 사람을 모으는 중요한 방법이었다는 평가가 있어요.</p>`,
       c:S=>{ const t=S.N*S.days/1000; return ctl(range("일꾼 수","N",S.N,500,5000,500,num(S.N)+"명","적게","많게")+range("일하는 날","days",S.days,30,120,30,S.days+"일","짧게","길게"))+`<p>한 사람이 하루 곡식 1kg을 먹는다고 하면 <b>${num(S.N)}명 × ${S.days}일 = ${num(t)}톤</b>이 필요해요.</p>`; },
       r:`한 사람 하루 몫 1kg은 예시예요. 같은 시기 피라미드를 짓던 일꾼 이야기는 ancient 앱에서 이어져요.`,
       scene:S=>{ const t=S.N*S.days/1000, k=Math.min(16,Math.max(1,Math.ceil(t/25))); return {B:[...seq(k,i=>part("pack","pk"+i,-250+(i%4)*48,-70+Math.floor(i/4)*48,{w:40,d:36,h:26+Math.floor(i/8)*14,delay:i*25})),part("crowd","cr",150,0,{w:150,d:120,n:Math.min(16,Math.max(2,Math.round(S.N/300)))})],
           L:[lab("a",-205,0,50,`곡식 ${num(t)}톤`,"sun",-26),lab("b",150,0,48,`${num(S.N)}명`,"mute",-24)],W:[{p:[[-110,0,6],[70,0,6]],tone:"sun",arrow:1}],V:[[-300,-100,0],[260,0,0]]}; }},
      {n:"권력의 설",k:"직접 해보기",h:"관개가 권력을 낳았을까요?",legend:"여러 학자의 설이에요. 찬반이 있어요.",
       b:`<p>큰 물 관리가 강한 권력을 낳았다는 설이 있어요. 하지만 반대 의견도 있어요. 두 설을 눌러 비교해 봐요.</p>`,
       c:S=>ctl(picks("한 가지 설","view",VIEW.map(v=>v[0]),S.view))+`<p>${VIEW[S.view][1]}</p>`,
       r:`한쪽이 옳다고 단정하지 않아요. 어떤 시대와 어떤 지역을 보느냐에 따라 달리 보이기 때문이에요.`,
       scene:S=>{ const v=S.view, P=[[-210,-100],[-210,100],[210,-100],[210,100]];
         return {B:[...P.map(([x,y],i)=>part("megaworks2Basin","b"+i,x,y,{w:130,d:90,h:30,lv:.8,m:"card"})),part("tower","tw",0,0,{w:90,d:80,h:v?60:130,m:v?"white":"sun"}),...(v?P.map(([x,y],i)=>part("person","p"+i,x*.55,y*.55,{w:28,d:28,h:44,m:"sun"})):[])],
           W:v?[]:P.map(([x,y])=>({p:[[x*.5,y*.5,6],[x*.8,y*.8,6]],tone:"sun",arrow:1})),L:[lab("a",0,0,v?60:130,v?"나라(작은 몫)":"중앙 권력",v?"mute":"sun",-24),lab("b",-210,-100,30,v?"마을이 관리":"나눠 주는 물","mute",-24)],V:[[300,150,0],[-300,-150,0]]}; }},
      {n:"눈금과 달력",k:"직접 해보기",h:"올해 물높이를 미리 알아요",legend:EX,
       b:`<p>이집트 사람들은 <b>나일로미터</b>(강물 눈금)로 물높이를 쟀어요. 시리우스 별이 새벽에 다시 보이는 때가 범람이 시작될 무렵이라 달력의 기준이 되기도 했어요.</p>`,
       c:S=>{ const f=Math.max(0,Math.min(1,(S.lv-8)/8)); return ctl(range("나일로미터 눈금","lv",S.lv,8,20,1,S.lv+"칸","낮음","높음"))+`<p>${S.lv>=18?"너무 높아요. 마을과 둑이 위험해요.":f<.4?"물이 모자라요. 높은 땅에는 물이 못 닿아요.":"알맞아요. 대부분의 밭에 물이 닿아요."} 물이 닿는 땅은 <b>${pc(f)}</b>예요.</p>`; },
       r:`눈금을 보고 그해 수확을 어림해 세금을 정하는 데도 썼다고 알려져 있어요. 칸 수와 비율은 예시예요.`,
       scene:S=>{ const f=Math.max(0,Math.min(1,(S.lv-8)/8)), n=Math.round(f*4), bad=S.lv>=18; return {B:[part("bar","nm",-170,0,{w:44,d:44,h:170,m:"steel"}),part("bar","wl",-170,0,{w:44,d:44,h:S.lv*8,m:"teal"}),...seq(4,i=>part("megaworks2Field","f"+i,40+(i%2)*120,(i<2?-1:1)*60,{w:100,d:70,h:12,wet:i<n?(bad?2:1):0,crop:i<n?1:3,rows:4}))],
           L:[lab("a",-170,0,S.lv*8,`눈금 ${S.lv}칸`,bad?"bad":"sun",-24),lab("b",100,0,12,`물 닿는 땅 ${pc(f)}`,"mute",-24)],V:[[300,0,0]]}; }}
    ]};
})();

const INCATERRACE=(()=>{
  const lab=(id,x,y,z,text,tone="mute",dy=-24)=>({id,x,y,z,dy,text,tone});
  const rad=d=>d*Math.PI/180, ero=th=>(Math.sin(rad(th))/Math.sin(rad(10)))**1.5, EROT=(Math.sin(rad(3))/Math.sin(rad(10)))**1.5;
  const LAY=[["큰 돌","바닥에는 큰 돌을 깔아요. 빗물이 쉽게 빠져서 흙이 물에 잠기지 않아요."],["자갈","그 위에 자갈을 덮어요. 물이 천천히 걸러지고 위의 흙이 아래로 빠지지 않아요."],["모래","모래로 고운 흙이 새는 것을 막아요."],["흙","맨 위에 기름진 흙을 깔아요. 여기에 작물이 뿌리를 내려요."]];
  const ALTS=[2400,2900,3400,3900,4400], temp=a=>18-6.5*(a-2400)/1000, cropOf=a=>a<=3200?["corn","옥수수"]:a<=4200?["potato","감자"]:["grass","라마 풀밭"];
  const CMP=[["지키는 방법","잉카는 돌을 촘촘히 쌓은 벽을 세웠어요. 우리나라 다랑이논도 돌로 둑을 쌓아 지켜요."],["심는 것","잉카는 옥수수와 감자를 많이 심었어요. 우리나라 다랑이논은 주로 벼를 심어요."],["물 대는 법","잉카는 샘과 계곡에서 끌어온 물길을 층마다 돌려요. 우리나라는 위 논의 물이 아래 논으로 넘쳐 내려가기도 해요."]];
  const tiers=(n,o={})=>seq(n,i=>part("megaworks2Tier","t"+i,-250+i*100,0,{w:96,d:100,h:(o.h||140)-i*(o.step||24),...(o.f?o.f(i):{})}));
  return {id:"inca-terrace",title:"잉카의 계단식 밭",sub:"가파른 산비탈을 돌벽으로 층층이 깎아 밭과 물길로 만든 이야기예요.",legend:EX,key:"잉카 안데스 계단식 밭 안데네스 돌벽 배수 물길 고도 기온 감자 옥수수 다랑이논",
    init:()=>({step:0,th:30,terr:0,k:0,w:0,alt:3400,L:50,H:2,cmp:0,care:0}),
    acts:{add:S=>{ if(S.k<5) S.k++; }, undo:S=>{ S.k=0; }, down:S=>{ if(S.w<5) S.w++; }, again:S=>{ S.w=0; }},
    goals:[["가파른 비탈의 문제",0],["돌벽과 층 쌓기",1],["물이 내려가는 길",2],["높이마다 다른 기온",3],["한 칸 만드는 사람 수",4],["다랑이논과 비교",5],["지금도 쓰이는 곳",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["비탈",S.th+"도",0],["흙 쓸림 지수",num1(S.terr?EROT:ero(S.th)),1]];
      if(s===1) return [["쌓은 층",S.k+" / 5",1]];
      if(s===2) return [["닿은 층",S.w+" / 5",1],["아래로 보낸 물",num(100*.8**S.w)+"%",0]];
      if(s===3) return [["높이",num(S.alt)+"m",0],["낮 기온",num1(temp(S.alt))+"도",1],["맨 아래와 차",num1(temp(2400)-temp(S.alt))+"도",1]];
      if(s===4){ const v=S.L*S.H*.8+S.L*4*S.H; return [["쌓을 돌과 흙",num(v)+"㎥",1],["30일에 끝내려면",Math.ceil(v/45)+"명",1]]; }
      if(s===5) return [["견주기",CMP[S.cmp][0],0]];
      return [["밭",S.care?"버려짐":"돌봄",S.care]]; },
    steps:[
      {n:"가파른 비탈",k:"직접 해보기",h:"비가 오면 흙이 쓸려 가요",
       b:`<p>안데스의 산비탈은 아주 가팔라요. 비가 오면 물이 빠르게 흘러 <b>흙을 쓸어 가고</b>, 밭을 평평하게 만들기도 어려워요.</p>`,
       c:S=>{ const e=S.terr?EROT:ero(S.th); return ctl(range("비탈 경사","th",S.th,10,45,5,S.th+"도","완만","가파름")+GAP+picks("밭","terr",["그냥 비탈","계단 밭"],S.terr))+`<p>${S.terr?`계단은 층마다 바닥이 평평해서 흙이 거의 안 쓸려요. 지수 <b>${num1(e)}</b>예요.`:`${S.th}도 비탈은 10도 비탈보다 흙이 <b>${num1(e)}배</b> 잘 쓸려요.`}</p>`; },
       r:`흙이 쓸리는 정도를 경사의 1.5제곱에 비례한다고 본 어림셈이에요. 계단 밭은 남은 경사를 3도로 두었어요.`,
       scene:S=>{ const h=160*Math.tan(rad(S.th)), e=S.terr?EROT:ero(S.th), B=S.terr?seq(5,i=>part("megaworks2Tier","t"+i,-130+i*64,0,{w:62,d:120,h:Math.max(10,h*(1-i/5)),crop:"corn"}))
           :[prism("hill",[[-160,0],[160,0],[-160,h]],{axis:"y",y:-60,t:120,tone:"sun"})];
         return {B:[...B,part("bar","er",230,0,{w:50,d:60,h:6+Math.min(110,e*13),m:"card"})],L:[lab("a",-60,0,h+10,S.terr?"계단 밭":`${S.th}도 비탈`,"mute",-24),lab("b",230,0,6+Math.min(110,e*13),`쓸려 간 흙 ${num1(e)}`,S.terr?"mute":"sun",-24)],V:[[-170,0,0],[290,0,0]]}; }},
      {n:"층 쌓기",k:"직접 해보기",h:"돌벽 안을 네 겹으로 채워요",
       b:`<p>계단 한 칸은 먼저 <b>돌벽</b>을 쌓고, 그 안을 큰 돌, 자갈, 모래, 흙 순서로 채워요. 아래로 갈수록 알갱이가 커서 물이 잘 빠져요.</p>`,
       c:S=>ctl(act("add",S.k<5?"다음 층 쌓기":"다 쌓았어요")+act("undo","처음부터",1))+`<p>${S.k===0?"눌러서 한 층씩 쌓아 보세요.":S.k===1?"돌벽이 앞을 막아요. 흙이 무너져 내리지 않아요.":LAY[S.k-2][1]}</p>`,
       r:`이런 배수층 덕분에 큰비가 와도 밭이 물에 잠기지 않았어요. 층의 두께는 설명용이에요.`,
       scene:S=>{ const k=S.k, ly=[["off",0,28],["steel",28,20],["sun",48,14],["card",62,30]], B=[];
         if(k>=1) B.push(part("bar","wl",40,0,{w:24,d:150,h:92,m:"steel"}));
         ly.forEach(([m,z,h],i)=>{ if(k>=i+2) B.push(part("bar","ly"+i,-40,0,{w:130,d:150,h,z,m})); });
         return {B,L:[lab("a",-40,0,98,k===0?"빈 비탈":k===1?"돌벽만":LAY[k-2][0]+(k===5?" (맨 위)":""),"sun",-26),...(k>=1?[lab("b",40,0,92,"돌벽","mute",-24)]:[])],W:k>=5?[{p:[[-40,0,96],[-40,0,8]],tone:"sun",arrow:1}]:[],V:[[-120,-80,0],[60,80,0]]}; }},
      {n:"물길",k:"직접 해보기",h:"물이 위에서 아래로 내려가요",
       b:`<p>계단밭에는 돌로 만든 <b>물길</b>이 위에서 아래로 이어져 있어요. 물은 밭마다 들렀다가 내려가요. 밭마다 물이 20% 스민다고 해 봐요.</p>`,
       c:S=>ctl(act("down",S.w<5?`${S.w+1}층으로 내려보내기`:"맨 아래까지 왔어요")+act("again","처음부터",1))+`<p>${S.w?`${S.w}층에 닿은 물은 처음의 <b>${num(100*.8**(S.w-1))}%</b>, 아래로 내려보낸 물은 <b>${num(100*.8**S.w)}%</b>예요.`:"맨 위 물길에서 물을 내려보내 보세요."}</p>`,
       r:`층마다 20%가 스민다는 값은 예시예요. 아래 밭일수록 물이 적어서 윗밭이 물을 아껴 쓰는 약속이 필요했을 거예요.`,
       scene:S=>{ const x=i=>-250+i*100, h=i=>140-i*24; return {B:tiers(5,{f:i=>({wet:i<S.w?1:0,crop:["corn","potato","corn","potato","quinoa"][i]})}),
           L:S.w?[lab("a",x(S.w-1),0,h(S.w-1)+6,`${num(100*.8**(S.w-1))}%`,"sun",-26)]:[lab("a",x(0),0,h(0),"맨 위 밭","mute",-24)],
           W:seq(5,i=>i<S.w?{p:[[x(i)+30,0,h(i)+4],[x(i)+66,0,h(Math.min(4,i+1))+4]],tone:"sun",arrow:1}:null).filter(Boolean),V:[[300,0,0]]}; }},
      {n:"높이",k:"직접 해보기",h:"높이마다 다른 작물을 심어요",
       b:`<p>산은 100m 오르면 기온이 0.65도쯤 내려가요. 잉카 사람들은 같은 산에서 <b>높이마다 다른 작물</b>을 심었어요. 1,000m 차이는 6~7도 차이예요.</p>`,
       c:S=>{ const c=cropOf(S.alt); return ctl(range("밭의 높이","alt",S.alt,2400,4400,500,num(S.alt)+"m","낮은 곳","높은 곳"))+`<p>${num(S.alt)}m는 낮 기온이 <b>${num1(temp(S.alt))}도</b>예요. 맨 아래 밭과 <b>${num1(temp(2400)-temp(S.alt))}도</b> 차이라서 <b>${c[1]}</b>이 어울려요.</p>`; },
       r:`아래는 18도에서 시작한 예시 기온이고, 심는 작물은 대략이에요. 모라이의 움푹한 원형 밭은 위아래 기온 차가 크다고 알려져 있어요.`,
       scene:S=>{ const sel=ALTS.indexOf(S.alt), B=ALTS.map((a,i)=>part("megaworks2Tier","t"+i,250-i*125,0,{w:110,d:100,h:30+i*28,crop:cropOf(a)[0]}));
         return {B,L:[lab("a",250-sel*125,0,30+sel*28,`${num1(temp(S.alt))}도 · ${cropOf(S.alt)[1]}`,"sun",-26),lab("b",250,0,30,"낮은 밭","mute",24),lab("c",-250,0,30+4*28,"높은 밭","mute",sel===4?24:-24)],V:[[300,0,0],[-300,0,0]]}; }},
      {n:"한 칸",k:"직접 해보기",h:"한 칸을 만들려면 몇 명일까",legend:EX,
       b:`<p>계단 한 칸은 돌벽과 속 채움으로 이뤄져요. 폭 4m, 한 사람이 하루 1.5㎥를 옮긴다면 30일에 몇 명이 필요할까요?</p>`,
       c:S=>{ const wl=S.L*S.H*.8, fl=S.L*4*S.H, v=wl+fl; return ctl(range("칸의 길이","L",S.L,20,80,10,S.L+"m","짧게","길게")+range("벽 높이","H",S.H,1,3,.5,S.H+"m","낮게","높게"))+`<p>돌벽 ${num(wl)}㎥ + 속 채움 ${num(fl)}㎥ = <b>${num(v)}㎥</b>예요. 30일에 끝내려면 <b>${Math.ceil(v/45)}명</b>이 필요해요.</p>`; },
       r:`돌벽 두께 0.8m와 하루 1.5㎥는 예시예요. 돌 캐고 나르는 사람은 따로 있어 실제 인원은 더 많아요.`,
       scene:S=>{ const v=S.L*S.H*.8+S.L*4*S.H, n=Math.ceil(v/45); return {B:[part("megaworks2Tier","tr",30,0,{w:S.L*2.4,d:80,h:S.H*30,crop:"corn"}),part("crowd","cr",-230,0,{w:100,d:90,n:Math.min(16,Math.max(2,Math.round(n/2)))})],
           L:[lab("a",30,0,S.H*30+4,`${S.L}m × ${S.H}m`,"mute",-24),lab("b",-230,0,48,`${n}명`,"sun",-24)],V:[[-290,0,0],[200,0,0]]}; }},
      {n:"다랑이논",k:"직접 해보기",h:"우리나라 다랑이논과 견줘요",
       b:`<p>우리나라에도 산비탈에 층층이 만든 <b>다랑이논</b>이 있어요. 모양은 닮았지만 심는 것과 물 대는 법이 달라요. 논농사 방법은 <b>farming</b> 앱에서 배워요.</p>`,
       c:S=>ctl(picks("견주기","cmp",CMP.map(c=>c[0]),S.cmp))+`<p>${CMP[S.cmp][1]}</p>`,
       r:`두 곳 모두 가파른 땅에서 흙과 물을 지키려는 같은 문제를 풀었어요. 그림은 설명을 위해 단순하게 줄였어요.`,
       scene:S=>({B:[...seq(3,i=>part("megaworks2Tier","a"+i,-250+i*100,-90,{w:96,d:90,h:90-i*26,crop:i%2?"potato":"corn"})),...seq(3,i=>part("megaworks2Tier","k"+i,-250+i*100,90,{w:96,d:90,h:90-i*26,wet:1,crop:"grass"}))],
         L:[lab("l1",-200,-90,90,"잉카 밭",S.cmp===1?"sun":"mute",-24),lab("l2",-200,90,90,"우리나라 다랑이논",S.cmp===1?"sun":"mute",-24)],V:[[-310,0,0],[100,0,0]]})},
      {n:"지금도",k:"개념",h:"지금도 쓰이는 계단밭",
       b:`<p>페루의 피삭, 오얀타이탐보, 모라이 같은 곳에는 잉카 시대 계단밭이 지금도 남아 있어요. 돌보는 곳에서는 여전히 농사를 지어요.</p><p>돌보지 않으면 돌벽이 무너지고 밭이 사라져요.</p>`,
       c:S=>ctl(picks("밭의 모습","care",["돌본 밭","돌보지 않은 밭"],S.care))+`<p>${S.care?"사람이 떠나면 돌벽이 무너지고 풀만 자라요. 한 번 무너지면 다시 쌓기 어려워요.":"해마다 돌벽을 고치고 물길을 치우면 오래 가요."}</p>`,
       scene:S=>({B:seq(4,i=>part("megaworks2Tier","t"+i,-250+i*120,0,{w:112,d:100,h:120-i*28,bad:S.care,crop:i%2?"potato":"corn",wet:S.care?0:i===0?1:0})),
         L:[lab("a",-250,0,120,S.care?"무너진 돌벽":"돌본 돌벽",S.care?"bad":"sun",-26),lab("b",110,0,80,S.care?"풀만 자라요":"작물이 자라요","mute",-24)],V:[[300,0,0]]})}
    ]};
})();
