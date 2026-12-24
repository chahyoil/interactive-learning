"use strict";
/* ═════════ 1장 몸으로 재기 ═════════ */

// 새 부품 세 가지: 손(뼘), 되(그릇), 자(눈금)
{ const MEASURE1_WOOD=["#d9b680","#b58d55","#98723f"], MEASURE1_GRAIN=["#fff4cf","#ead69b","#cdb775"], MEASURE1_RULER={wood:["#ecd09a","#d1ab68","#b48c4c"],bamboo:["#e6e0a8","#c9bf78","#a9a054"],brass:["#f7e394","#dbbb4e","#b3932f"]};
ART.measure1Hand=(w,d,h,o)=>{ const k=["#f8e2cb","#e8c19a","#cb9d73"];
  let s=cube(0,d*.34,0,w*.3,d*.16,h*.9,k)+cube(w*.26,d*.16,0,w*.46,d*.46,h,k)+cube(w*.7,d*.2,0,w*.3,d*.13,h*.9,k);
  for(let i=0;i<3;i++) s+=cube(w*(.3+i*.15),d*.62,0,w*.11,d*(i===1?.38:i?.3:.34),h*.9,k);
  return s; };
ART.measure1Cup=(w,d,h,o)=>{ const t=Math.max(4,Math.min(w,d)*.07), fl=Math.max(0,Math.min(1,o.fill??1)), Z=4+(h-4)*fl, WD=MEASURE1_WOOD, GR=MEASURE1_GRAIN;
  let s=cube(0,0,0,w,d,4,WD)+cube(0,0,0,w,t,h,WD)+cube(0,0,0,t,d,h,WD);
  if(fl>0) s+=cube(t,t,4,w-2*t,d-2*t,Z-4,GR);
  s+=cube(0,d-t,0,w,t,h,WD)+cube(w-t,t,0,t,d-t,h,WD);
  const hp=o.heap||0; if(hp>0&&fl>=1){ const pk=[w/2,d/2,h+hp]; s+=pg([[t,d-t,h],[w-t,d-t,h],pk],GR[1])+pg([[w-t,d-t,h],[w-t,t,h],pk],GR[2]); }
  if(o.stick>=0) s+=cube(-4,Math.max(0,Math.min(d-8,(d-8)*o.stick)),h,w+8,8,6,["#c49a63","#a0763d","#835d2c"]);
  return s; };
ART.measure1Ruler=(w,d,h,o)=>{ const m=MEASURE1_RULER[o.kind||"wood"]||MAT.steel, n=o.div||10, big=o.big||0, tk="rgba(35,33,29,.78)"; let s=cube(0,0,0,w,d,h,m);
  if(o.hi>0) s+=onT(0,0,w*Math.min(1,o.hi),d,h,"rgba(255,201,77,.75)");
  for(let i=0;i<=n;i++){ const x=Math.min(w-1.6,Math.max(0,w*i/n-.8)), b=big?i%big===0:i===0||i===n; s+=onT(x,0,1.6,d*(b?.55:.3),h,tk); }
  for(const [f,t] of o.lab||[]) s+=word(t,"T",Math.max(2,w*f-6),d*.8,h,Math.min(14,d*.36),"#3a2a10");
  return s; };
SIZE.measure1Hand=[80,60,10]; SIZE.measure1Cup=[96,96,100]; SIZE.measure1Ruler=[300,36,8]; }

const BODY=(()=>{
  const U=4, DESK=90, HS=20, KID=14, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  // 책상 위에 뼘 손을 줄지어 놓아요
  const handRow=(pre,cy,hs)=>{ const cnt=Math.floor(DESK/hs), rem=DESK-cnt*hs, B=[part("pad",pre+"d",0,cy,{w:DESK*U,d:90,h:12,m:"card"}),...seq(cnt,i=>part("measure1Hand",pre+i,-DESK*U/2+hs*U*(i+.5),cy,{w:hs*U,d:hs*U*.75,h:8,z:12}))];
    if(rem>0.05) B.push(part("bar",pre+"r",-DESK*U/2+cnt*hs*U+rem*U/2,cy,{w:rem*U,d:40,h:6,z:12,m:"sun"})); return B; };
  const CU=52, FT=29.6;
  const H=[
    S=>[["뼘","약 20cm",0],["발","약 25cm",0],["큐빗","약 45cm",0]],
    S=>[["놓은 뼘",S.n+"뼘",1],["잰 길이",S.n*HS+"cm",0]],
    S=>[["내 뼘",S.hand+"cm",0],["책상",f1(DESK/S.hand)+"뼘",1]],
    S=>[["벽",S.len+"m",0],["큐빗",f1(S.len*100/CU)+"개",1],["발",f1(S.len*100/FT)+"개",1]],
    S=>[["받은 천",10*S.sell+"cm",1],["원한 천","500cm",0]],
    S=>[["한 큐빗",[52,56,52][S.who]+"cm",1],["100큐빗",[52,56,52][S.who]+"m",0]],
    S=>[["가장 긴 단위","1m",0],["가장 짧은 단위","뼘",0]]
  ];
  return {id:"bodyunit",title:"뼘·발·큐빗",sub:"자가 없던 때에는 내 몸이 자였어요.",legend:EX,key:"뼘 발 큐빗 몸 단위 표준 막대 이집트 로마",
    init:()=>({step:0,n:0,hand:20,len:6,sell:46,who:0}), enter:S=>{ S.n=0; },
    acts:{add:S=>{ S.n=Math.min(5,S.n+1); }, clear:S=>{ S.n=0; }},
    goals:[["몸으로 재던 때",0],["내 뼘으로 재기",1],["사람마다 다른 뼘",2],["큐빗과 발 견주기",3],["왜 표준이 필요한지",5]],
    hud:S=>H[S.step](S),
    steps:[
      {n:"몸이 자",k:"개념",h:"내 몸이 첫 자였어요",
       b:`<p>자가 없던 때에는 내 몸이 자였어요. 손을 쫙 편 길이는 <b>뼘</b>, 발 길이는 <b>발</b>, 팔꿈치에서 가운뎃손가락 끝까지는 <b>큐빗</b>이라고 불렀어요.</p>`,
       r:`막대 길이는 어른 몸으로 어림한 예시예요. 사람마다 다르니 값을 정해 두지는 못했어요.`,
       scene:()=>{ const B=[[HS,"뼘","sun"],[25,"발","acc"],[45,"큐빗","green"]].map(([cm,t,m],i)=>part("bar","b"+i,-200+cm*U*.5*1.2,(i-1)*130,{w:cm*U*1.2,d:34,h:14,m})); return {B,L:B.map((b,i)=>above(b,["뼘 약 20cm","발 약 25cm","큐빗 약 45cm"][i],{tone:["sun","","ok"][i]})),V:[[-220,-150,0],[100,150,40]]}; }},
      {n:"뼘으로 재기",k:"직접 해보기",h:"내 뼘으로 책상을 재 봐요",
       b:`<p>책상 가로를 <b>뼘</b>으로 재 봐요. 손을 한쪽 끝에서 끝으로 이어 놓으며 몇 번인지 세요. 한 뼘은 20cm라고 해 볼게요.</p>`,
       c:S=>{ const n=S.n, cov=n*HS; return ctl(act("add","한 뼘 놓기")+act("clear","처음부터",1))+`<p>${!n?"한쪽 끝에서부터 뼘을 하나씩 놓아 보세요.":cov<DESK?`${n}뼘이 놓였어요. 아직 ${DESK-cov}cm가 남았어요.`:`${n-1}뼘을 놓고 ${DESK-(n-1)*HS}cm가 남았어요. 책상은 <b>${n-1}뼘 반</b>쯤이에요.`}</p>`; },
       r:`딱 떨어지지 않으면 “반 뼘”이나 “조금 넘게”처럼 말했어요. 몸 단위는 이렇게 어림으로 재요.`,
       scene:S=>{ const d=part("pad","desk",0,0,{w:DESK*U,d:100,h:12,m:"card"}), hs=seq(S.n,i=>part("measure1Hand","h"+i,-DESK*U/2+HS*U*(i+.5),0,{w:HS*U,d:HS*U*.75,h:8,z:12,delay:i*30})); return {B:[d,...hs],L:[under(d,"책상 가로 90cm"),...(S.n?[{id:"cnt",x:0,y:0,z:50,dy:-40,text:`${S.n}뼘`,tone:"sun"}]:[])],V:[[-190,-80,0],[190,80,60]]}; }},
      {n:"사람마다",k:"직접 해보기",h:"내 뼘이 작으면 숫자가 커져요",
       b:`<p>같은 책상을 어른과 아이가 재면 숫자가 달라요. 어른의 뼘 길이를 바꿔 보세요. 아래 줄은 뼘이 14cm인 아이예요.</p>`,
       c:S=>ctl(range("내 뼘의 길이","hand",S.hand,16,24,1,S.hand+"cm","작은 손","큰 손"))+`<p>책상 ${DESK}cm ÷ ${S.hand}cm = <b>${f1(DESK/S.hand)}뼘</b>이에요. 아이는 ${DESK} ÷ ${KID} = ${f1(DESK/KID)}뼘이라고 말해요.</p>`,
       r:`같은 책상인데 “4뼘”이라고도, “6뼘”이라고도 해요. 거래할 때 둘이 말이 다르면 다툼이 생겨요.`,
       scene:S=>{ const A=handRow("a",-110,S.hand), K=handRow("k",110,KID); return {B:[...A,...K],L:[above(A[0],`어른 ${f1(DESK/S.hand)}뼘`,{tone:"sun"}),above(K[0],`아이 ${f1(DESK/KID)}뼘`,{tone:"mute"})],V:[[-190,-170,0],[190,170,60]]}; }},
      {n:"큐빗과 발",k:"직접 해보기",h:"단위가 짧을수록 숫자가 커져요",legend:"큐빗 약 52cm, 로마의 발 약 29.6cm, 뼘 20cm는 값이 시대마다 달라서 예시로 썼어요.",
       b:`<p>이집트 사람은 <b>큐빗</b>으로, 로마 사람은 <b>발</b>로 길이를 쟀어요. 같은 벽을 서로 다른 단위로 재면 숫자가 어떻게 될까요?</p>`,
       c:S=>ctl(range("벽의 길이","len",S.len,1,10,1,S.len+"m","1m","10m"))+`<p>${S.len}m는 큐빗으로 <b>${f1(S.len*100/CU)}개</b>, 발로 ${f1(S.len*100/FT)}개, 뼘으로 ${f1(S.len*100/HS)}개예요.</p>`,
       r:`이집트의 왕실 큐빗은 약 52cm, 로마의 발은 약 29.6cm라고 알려져 있어요. 시대와 곳에 따라 달랐어요.`,
       scene:S=>{ const v=[S.len*100/CU,S.len*100/FT,S.len*100/HS], B=chart(v,{sp:150,w:80,d:80,unit:3.1,id:"cb",lag:50,tone:i=>["green","acc","sun"][i]}); return {B,L:B.map((b,i)=>above(b,`${["큐빗","발","뼘"][i]} ${f1(v[i])}개`,{tone:["ok","","sun"][i]})),V:[[-150,-60,170],[150,60,0]]}; }},
      {n:"값이 달라요",k:"직접 해보기",h:"내 큐빗과 네 큐빗이 다르면요",
       b:`<p>천 열 큐빗을 사려 해요. 내 큐빗은 50cm인데 파는 사람의 큐빗은 달라요. 파는 사람의 큐빗 길이를 바꿔 보세요.</p>`,
       c:S=>{ const got=10*S.sell, diff=got-500; return ctl(range("파는 사람의 한 큐빗","sell",S.sell,44,56,1,S.sell+"cm","짧아요","길어요"))+`<p>받은 천은 ${S.sell}cm × 10 = <b>${got}cm</b>예요. ${diff<0?`원한 500cm보다 <b>${-diff}cm 모자라요.</b>`:diff>0?`원한 길이보다 ${diff}cm 많아서 파는 사람이 손해예요.`:"딱 맞아요."}`+`</p>`; },
       r:`이름은 같은 “열 큐빗”인데 길이가 달라서, 사고팔 때마다 말다툼이 생길 수 있었어요.`,
       scene:S=>{ const K=.55, w=part("bar","want",-215+500*K/2,-90,{w:500*K,d:34,h:14,m:"acc"}), g=part("bar","got",-215+10*S.sell*K/2,90,{w:10*S.sell*K,d:34,h:14,m:S.sell<50?"bad":S.sell>50?"sun":"acc"}), a=part("person","buyer",-290,-90,{m:"acc"}), b=part("person","seller",-290,90,{m:"sun"}); return {B:[a,b,w,g],L:[above(w,"원한 길이 500cm"),above(g,`받은 길이 ${10*S.sell}cm`,{tone:S.sell<50?"bad":S.sell>50?"sun":"ok"}),under(a,"산 사람"),under(b,"파는 사람")],V:[[-320,-150,0],[110,150,40]]}; }},
      {n:"표준 막대",k:"직접 해보기",h:"왕의 몸을 기준으로 삼으면요",
       b:`<p>이집트에는 왕실 큐빗을 새긴 막대가 남아 있어요. 왕의 팔에서 나온 길이라는 설명이 있어요. 기준이 사람의 몸이면 왕이 바뀔 때 어떻게 될까요?</p>`,
       c:S=>ctl(picks("무엇이 기준일까요?","who",["왕의 팔","새 왕의 팔","돌 막대"],S.who))+`<p>${["왕의 팔 길이가 기준이면 큐빗은 52cm쯤이에요. 아직은 문제가 없어 보여요.","새 왕의 팔이 4cm 더 길면 큐빗도 길어져요. 100큐빗짜리 땅이 갑자기 4m 늘어요.","돌 막대에 길이를 새겨 두면 왕이 바뀌어도 그대로예요. 가게들은 막대를 베껴 쓰면 돼요."][S.who]}</p>`,
       r:`몸이 아니라 물건에 길이를 담아 둔 것이 <b>표준</b>의 시작이에요. 이 이야기는 2장에서 이어져요.`,
       scene:S=>{ const L=[52,56,52][S.who], k=part("person","king",-270,0,{m:"sun",h:70}), cur=part("bar","cur",-70+L*1.6,-70,{w:L*3.2,d:34,h:14,m:S.who===2?"steel":"sun"}), old=part("bar","old",-70+52*1.6,70,{w:52*3.2,d:34,h:14,m:"steel"}); return {B:[k,cur,old],L:[under(k,S.who===2?"왕은 바뀌어도":"왕"),above(cur,`한 큐빗 ${L}cm`,{tone:S.who===1?"bad":"sun"}),above(old,"처음 길이 52cm",{tone:"mute"})],V:[[-300,-120,0],[130,120,40]]}; }},
      {n:"한 장 비교",k:"개념",h:"몸 단위를 한 장으로 비교해요",
       b:`${table(["단위","누구의 몸","길이(예시)"],[["뼘","손을 쫙 편 길이","약 20cm"],["발","로마의 발","약 29.6cm"],["큐빗","이집트 왕실","약 52cm"],["1m","오늘의 약속","100cm"]])}<p>쓰기는 편하지만 사람과 때마다 달랐어요.</p>`,
       scene:()=>{ const K=2.6, v=[[20,"뼘","sun"],[29.6,"발","acc"],[52.4,"큐빗","green"],[100,"1m","navy"]], B=v.map(([cm,t,m],i)=>part("bar","c"+i,-200+cm*K/2,(i-1.5)*110,{w:cm*K,d:34,h:14,m})); return {B,L:B.map((b,i)=>above(b,v[i][1]+" "+v[i][0]+"cm",{tone:i===3?"":"mute"})),V:[[-220,-180,0],[100,180,40]]}; }}
    ]};
})();

const CHEOK=(()=>{
  const U=8, CM=.303, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  const QS=[[2,7],[1,4],[3,9]], ORD=[[0,1,2],[1,2,0],[2,0,1]], raw=q=>{ const [j,c]=QS[q]; return [`${j}자 ${c}치`,`${j}자 ${c}푼`,`${j}자 ${c>1?c-1:c+1}치`]; };
  const opts=q=>ORD[q].map(i=>raw(q)[i]);
  const NM=["포백척","영조척","조례기척"], JOB=["옷감 재기","집 짓기","제사 그릇 만들기"], USE=["옷감을 재는 자","집을 짓는 일에 쓰는 자","제사 그릇을 만드는 데 쓰는 자"], KIND=["wood","bamboo","brass"];
  const MAT3=["나무 자","대나무 자","놋쇠 자"], EXP=[[0,.3],[0,.15],[0,0]];
  const ROOM=[15,12], ROPE=[5,10,15], lab5=[[.2,"1자"],[.4,"2자"],[.6,"3자"],[.8,"4자"],[1,"5자"]];
  const side=(L,len)=>{ const w=Math.floor(L/len), r=L-w*len; return L<len?`줄 하나로 되고 ${L}자만 써요`:r?`${w}번 하고 ${r}자`:`${w}번`; };
  const H=[
    S=>[["한 자","열 치",0],["한 치","열 푼",0]],
    S=>{ const t=S.ja*100+S.chi*10; return [["푼으로",t+"푼",1],["센티미터로","약 "+f1(t*CM)+"cm",0]]; },
    S=>[["문제",S.q+1+" / 3",0],["내 답",S.a<0?"–":opts(S.q)[S.a],1]],
    S=>[["일",JOB[S.job],0],["고른 자",S.g<0?"–":NM[S.g],1]],
    S=>[["줄 길이",ROPE[S.rope]+"자",0],["방 넓이","약 16.5m²",1]],
    S=>{ const e=EXP[S.mat][S.wet]; return [["자의 늘어남",e?"+"+e+"%":"거의 없음",1],["100자에서",f1(3030*e/100)+"cm",0]]; },
    S=>[["내 마을","30.3cm",0],["옆 마을",S.other+"cm",1]]
  ];
  return {id:"cheok",title:"척과 자",sub:"한 자, 한 치, 한 푼. 이름과 길이를 맞춰 봐요.",legend:EX,key:"척 자 치 푼 포백척 영조척 눈금 길이",
    init:()=>({step:0,u:0,ja:2,chi:5,q:0,a:-1,job:0,g:-1,rope:1,mat:0,wet:0,other:32}), enter:S=>{ S.a=-1; S.g=-1; },
    changed:(S,k)=>{ if(k==="job") S.g=-1; },
    acts:{next:S=>{ S.q=(S.q+1)%3; S.a=-1; }},
    goals:[["자·치·푼 이름",0],["푼으로 바꾸기",1],["눈금 읽기",2],["쓰임마다 다른 자",3],["자로 방 재기",4],["재료와 길이 변화",5]],
    hud:S=>H[S.step](S),
    steps:[
      {n:"이름 맞추기",k:"직접 해보기",h:"한 자는 열 치, 한 치는 열 푼",
       b:`<p>옛 길이의 기본은 <b>자</b>(척)예요. 한 자를 열로 나눈 것이 <b>치</b>(촌), 한 치를 또 열로 나눈 것이 <b>푼</b>이에요.</p>`,
       c:S=>ctl(picks("눈금에서 볼 길이","u",["한 자","한 치","한 푼"],S.u))+`<p>${["한 자는 열 치예요. 한자로 척(尺)이라고 써요.","한 치(寸)는 손가락 폭에서 나온 이름이라고 해요. 한 자의 10분의 1이에요.","한 푼은 한 치의 10분의 1이에요. 한 자의 100분의 1이라서 아주 작아요."][S.u]}</p>`,
       r:`한 자의 실제 길이는 시대마다 달랐어요. 이 장에서는 약 30.3cm를 예시로 써요.`,
       scene:S=>{ const top=part("measure1Ruler","r1",0,S.u?-70:0,{w:300,d:40,h:10,div:10,big:1,hi:S.u===0?1:S.u===1?.1:.01}), B=[top], L=[above(top,"한 자 = 열 치",{tone:"mute"})]; if(S.u>0){ const b=part("measure1Ruler","r2",0,70,{w:300,d:40,h:10,div:10,big:1,hi:S.u===1?1:.1,kind:"bamboo"}); B.push(b); L.push(under(b,S.u===1?"한 치를 크게 본 모습":"한 푼을 크게 본 모습",{tone:"sun"})); } return {B,L,V:[[-170,-110,0],[170,110,40]]}; }},
      {n:"푼으로 바꾸기",k:"직접 해보기",h:"자와 치를 푼으로 바꿔요",
       b:`<p>작은 단위로 모두 바꾸면 비교하기 쉬워요. 한 자는 100푼, 한 치는 10푼이에요. 자와 치 수를 바꿔 보세요.</p>`,
       c:S=>{ const t=S.ja*100+S.chi*10; return ctl(range("자","ja",S.ja,0,5,1,S.ja+"자","0","5")+range("치","chi",S.chi,0,9,1,S.chi+"치","0","9"))+`<p>${S.ja}자 ${S.chi}치 = ${S.ja}×100 + ${S.chi}×10 = <b>${t}푼</b>이에요. 한 푼을 0.303cm로 치면 약 <b>${f1(t*CM)}cm</b>예요.</p>`; },
       r:`옛 문서의 길이를 오늘 센티미터로 바꿀 때도 먼저 푼 같은 작은 단위로 모아서 곱해요.`,
       scene:S=>{ const t=S.ja*100+S.chi*10, r=part("measure1Ruler","r5",0,0,{w:400,d:40,h:10,div:50,big:10,hi:t/500,lab:lab5}); return {B:[r],L:[above(r,`${S.ja}자 ${S.chi}치`,{tone:"sun"}),under(r,"눈금은 한 자마다 굵게 그렸어요",{tone:"mute"})],V:[[-210,-40,0],[210,40,30]]}; }},
      {n:"눈금 읽기",k:"직접 해보기",h:"물건의 끝이 가리키는 길이는?",
       b:`<p>자 옆에 물건을 맞대 놓았어요. 한 쪽 끝이 0에 닿아 있어요. 다른 끝이 닿은 눈금을 읽어 보세요.</p>`,
       c:S=>{ const o=opts(S.q), ok=S.a>=0&&ORD[S.q][S.a]===0; return ctl(picks("길이는?","a",o,S.a)+act("next","다음 물건",1))+`<p>${S.a<0?"굵은 눈금은 한 자, 가는 눈금은 한 치예요.":ok?`맞아요. <b>${o[S.a]}</b>이에요. 푼 눈금은 따로 없어요.`:"눈금 한 칸이 치인지 푼인지 다시 봐요. 굵은 눈금부터 세어 보세요."}</p>`; },
       r:`옛 자의 눈금은 대개 치까지 그려 있었고, 푼은 눈으로 어림해 읽었다고 해요.`,
       scene:S=>{ const [j,c]=QS[S.q], len=(j*10+c)*U, r=part("measure1Ruler","r5",0,-20,{w:400,d:40,h:10,div:50,big:10,lab:lab5}), o=part("bar","obj",-200+len/2,40,{w:len,d:24,h:12,m:"sun"}); return {B:[r,o],L:[above(r,"자",{tone:"mute"}),under(o,S.a>=0&&ORD[S.q][S.a]===0?opts(S.q)[S.a]:"물건",{tone:S.a>=0&&ORD[S.q][S.a]===0?"ok":"sun"})],V:[[-210,-60,0],[210,70,30]]}; }},
      {n:"쓰임마다",k:"직접 해보기",h:"일마다 쓰는 자가 달랐어요",
       b:`<p>조선에는 일에 따라 여러 자를 썼다고 해요. <b>포백척</b>, <b>영조척</b>, <b>조례기척</b>이 그 이름이에요. 이 일에는 어느 자를 썼을까요?</p>`,
       c:S=>ctl(picks("무슨 일?","job",JOB,S.job)+picks("어느 자?","g",NM,S.g))+`<p>${S.g<0?"일을 고르고 자를 골라 보세요.":S.g===S.job?`맞아요. ${NM[S.job]}은 ${USE[S.job]}라고 해요.`:`아니에요. ${NM[S.g]}는 이 일의 자가 아니에요. 다시 골라 봐요.`}</p>`,
       r:`길이는 시대와 곳마다 달라서 숫자는 적지 않았어요. 일마다 자가 달랐다는 것이 중요해요.`,
       scene:S=>{ const it=S.job===0?part("doc","it",-130,0,{w:70,d:24,h:90}):S.job===1?part("tower","it",-130,0,{w:76,d:70,h:100}):part("bucket","it",-130,0,{w:70,d:70,h:76}), gk=S.g<0?"wood":KIND[S.g], ok=S.g===S.job, r=part("measure1Ruler","rr",100,0,{w:220,d:40,h:10,div:20,big:5,kind:gk}); return {B:[it,r],L:[above(it,JOB[S.job],{tone:"sun"}),under(r,S.g<0?"어떤 자일까요?":NM[S.g],{tone:S.g<0?"mute":ok?"ok":"bad"})],V:[[-190,-70,0],[210,70,100]]}; }},
      {n:"방 재기",k:"직접 해보기",h:"줄과 자로 방 한 변을 재요",
       b:`<p>방은 가로 15자, 세로 12자예요. 줄 하나로 재면 줄을 몇 번 옮겨야 할까요? 줄의 길이를 바꿔 보세요.</p>`,
       c:S=>{ const len=ROPE[S.rope]; return ctl(picks("줄 한 가닥의 길이","rope",ROPE.map(v=>v+"자"),S.rope))+`<p>가로는 ${side(ROOM[0],len)}, 세로는 ${side(ROOM[1],len)}예요. 방은 약 4.5m × 3.6m, 넓이는 약 <b>16.5m²</b>예요.</p>`; },
       r:`줄을 옮길 때마다 어긋남이 쌓일 수 있어서 줄이 길면 옮기는 횟수가 줄어요. 오차는 4장에서 살펴봐요.`,
       scene:S=>{ const len=ROPE[S.rope], W=20, room=part("pad","room",0,0,{w:ROOM[0]*W,d:ROOM[1]*W,h:6,m:"teal"}), B=[room], pc=(L,id,f)=>seq(Math.ceil(L/len),i=>{ const pl=Math.min(len,L-i*len); return f(id+i,i*len,pl,pl===len?"acc":"sun"); });
         B.push(...pc(ROOM[0],"rx",(id,s,pl,m)=>part("bar",id,-ROOM[0]*W/2+(s+pl/2)*W,-ROOM[1]*W/2-14,{w:pl*W-3,d:10,h:8,m})),...pc(ROOM[1],"ry",(id,s,pl,m)=>part("bar",id,-ROOM[0]*W/2-14,-ROOM[1]*W/2+(s+pl/2)*W,{w:10,d:pl*W-3,h:8,m})));
         return {B,L:[under(room,"가로 15자 × 세로 12자",{tone:"mute"}),{id:"nx",x:0,y:-ROOM[1]*W/2-14,z:8,dy:-30,text:`가로 ${side(ROOM[0],len)}`,tone:"sun"}],V:[[-190,-160,0],[190,150,30]]}; }},
      {n:"재료 고르기",k:"직접 해보기",h:"나무·대나무·놋쇠 자를 견줘요",legend:"변한 길이는 눈에 보이게 크게 그렸고, 숫자는 예시예요.",
       b:`<p>자는 재료에 따라 날씨에 다르게 반응해요. 장마철에 100자 땅(3,030cm)을 재면 자가 얼마나 어긋날까요?</p>`,
       c:S=>{ const e=EXP[S.mat][S.wet], d=3030*e/100; return ctl(picks("재료","mat",MAT3,S.mat)+picks("날씨","wet",["마른 날","장마철"],S.wet))+`<p>${e?`${MAT3[S.mat]}는 장마철에 약 ${e}% 늘어난다고 해 볼게요. 100자를 재면 <b>${f1(d)}cm</b>가 어긋나요.`:"놋쇠는 습기에 거의 변하지 않아요. 그래서 기준 자로 좋아요."}</p>`; },
       r:`나무 자는 마르고 젖을 때 길이가 조금씩 변해요. 변하지 않는 자를 기준으로 삼은 까닭이에요.`,
       scene:S=>{ const e=EXP[S.mat][S.wet], std=part("measure1Ruler","std",0,-70,{w:300,d:36,h:8,div:10,big:5,kind:"brass"}), r=part("measure1Ruler","sel",150*(e*20/100),70,{w:300*(1+e*20/100),d:36,h:8,div:10,big:5,kind:KIND[S.mat]}); return {B:[std,r],L:[above(std,"기준 자",{tone:"mute"}),under(r,MAT3[S.mat]+(S.wet?" (장마철)":" (마른 날)"),{tone:e?"bad":"ok"})],V:[[-170,-120,0],[210,120,30]]}; }},
      {n:"같은 이름",k:"직접 해보기",h:"같은 “열 자”인데 길이가 달라요",
       b:`<p>내 마을의 한 자는 30.3cm예요. 옆 마을도 “한 자”라고 부르지만 길이가 조금 달라요. 옆 마을 자의 길이를 바꿔 보세요.</p>`,
       c:S=>{ const a=303, b=10*S.other, d=Math.abs(b-a); return ctl(range("옆 마을의 한 자","other",S.other,28,35,1,S.other+"cm","짧아요","길어요"))+`<p>열 자는 우리 마을 ${f1(a)}cm, 옆 마을 ${b}cm예요. <b>${d}cm</b> ${b>a?"더 길어요":b<a?"더 짧아요":"어긋나지 않아요"}.</p>`; },
       r:`이런 어긋남을 줄이려고 나라에서 자를 하나로 맞추려 했어요. 그 이야기는 2장에서 이어져요.`,
       scene:S=>{ const K=.9, a=part("bar","ma",-190+303*K/2,-70,{w:303*K,d:36,h:14,m:"acc"}), b=part("bar","mb",-190+10*S.other*K/2,70,{w:10*S.other*K,d:36,h:14,m:"sun"}); return {B:[a,b],L:[above(a,"우리 마을 열 자 30.3cm"),above(b,`옆 마을 열 자 ${f1(S.other)}cm`,{tone:"sun"})],V:[[-200,-130,0],[140,130,30]]}; }}
    ]};
})();

const DOEMAL=(()=>{
  const TOE=1.8, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), K=8;
  const HEIGHT=12.5;
  const H=[
    S=>[["한 말","열 되",0],["한 섬","열 말",0]],
    S=>{ const t=S.mal*10+S.toe; return [["모두 되로",t+"되",1],["부피","약 "+f1(t*TOE)+"L",0]]; },
    S=>{ const v=S.wid*S.wid*S.dep/1000; return [["부피",f1(v)+"L",1],["되로",f1(v/TOE)+"되",0]]; },
    S=>[["담긴 모습",["수북이","미는 중","깎아 담음"][S.lev],1],["한 되보다",["약 11% 많아요","줄어드는 중","같아요"][S.lev],0]],
    S=>[["열 되를 받으면",f1(10*TOE*(S.how?1+S.hp/(3*HEIGHT):1))+"L",1],["깎아 담으면","18L",0]],
    S=>[["쌀 한 말",f1(18*S.den/100)+"kg",0],["한 가마(80kg)",f1(80/(18*S.den/100))+"말",1]],
    S=>{ const c=S.cl/10; return [["내야 할 양","180L",0],["실제로 걷은 양",f1(100*c)+"L",c>1.8?1:0]]; }
  ];
  return {id:"doemal",title:"되와 말",sub:"곡식은 그릇으로 퍼서 부피를 쟀어요.",legend:EX,key:"되 말 섬 홉 평미레 부피 곡식",
    init:()=>({step:0,mal:2,toe:4,wid:12,dep:12.5,lev:0,hp:3,how:1,den:80,cl:18}),
    goals:[["되·말·섬 이름",0],["단위 바꾸기",1],["그릇 모양과 부피",2],["평미레로 깎기",3],["수북이와 깎아 담기",4],["쌀 한 가마의 말 수",5],["되가 크면 생기는 일",6]],
    hud:S=>H[S.step](S),
    steps:[
      {n:"되·말·섬",k:"개념",h:"곡식은 그릇으로 퍼서 쟀어요",
       b:`<p>곡식은 저울보다 그릇으로 퍼서 재곤 했어요. 작은 그릇이 <b>되</b>, 열 되가 <b>말</b>, 열 말이 <b>섬</b>이에요. 오늘 값으로 한 되는 약 1.8L쯤이에요.</p>`,
       r:`옛 책에는 열다섯 말이나 스무 말을 한 섬으로 센 기록도 있어요. 때와 곳마다 달랐어요.`,
       scene:()=>{ const a=part("measure1Cup","c1",-240,0,{w:70,d:70,h:76}), b=part("measure1Cup","c2",-60,0,{w:150,d:150,h:164}), c=part("pack","c3",190,0,{w:170,d:130,h:150}); return {B:[a,b,c],L:[under(a,"되 약 1.8L"),under(b,"말 = 열 되"),under(c,"섬 = 열 말")],V:[[-290,-120,0],[280,120,170]]}; },legend:"그릇 크기는 알아보기 쉽게 줄여 그렸어요."},
      {n:"열 되 한 말",k:"직접 해보기",h:"말과 되를 모두 되로 바꿔요",
       b:`<p>단위를 바꿀 때는 작은 쪽으로 모아요. 한 말이 열 되니까 말 수에 10을 곱하고 되를 더해요.</p>`,
       c:S=>{ const t=S.mal*10+S.toe; return ctl(range("말","mal",S.mal,0,5,1,S.mal+"말","0","5")+range("되","toe",S.toe,0,9,1,S.toe+"되","0","9"))+`<p>${S.mal}말 ${S.toe}되 = ${S.mal}×10 + ${S.toe} = <b>${t}되</b>예요. 한 되를 1.8L로 치면 약 <b>${f1(t*TOE)}L</b>예요.</p>`; },
       r:`한 되의 10분의 1은 한 <b>홉</b>이에요. 오늘의 값으로 약 180mL쯤이라서 컵 한 잔보다 작아요.`,
       scene:S=>{ const B=[...seq(S.mal,i=>part("measure1Cup","m"+i,-200+i*100,-100,{w:84,d:84,h:92,delay:i*40})),...seq(10,i=>part("measure1Cup","t"+i,-252+i*56,90,{w:44,d:44,h:48,fill:i<S.toe?1:.06}))]; return {B,L:[{id:"lm",x:0,y:-100,z:92,dy:-34,text:S.mal?`말 ${S.mal}개`:"말은 아직 없어요",tone:S.mal?"sun":"mute"},{id:"lt",x:0,y:90,z:0,dy:56,text:`되 ${S.toe}개 (열 개가 한 말)`,tone:"mute"}],V:[[-290,-150,0],[290,150,110]]}; }},
      {n:"그릇 모양",k:"직접 해보기",h:"그릇 모양이 바뀌면 부피도 달라져요",
       b:`<p>되는 네모난 나무 그릇이었어요. 가로와 깊이를 바꾸면 담기는 양이 어떻게 변할까요?</p>`,
       c:S=>{ const v=S.wid*S.wid*S.dep/1000; return ctl(range("가로·세로 (안쪽)","wid",S.wid,8,16,1,S.wid+"cm","좁게","넓게")+range("깊이","dep",S.dep,8,16,.5,S.dep+"cm","얕게","깊게"))+`<p>${S.wid}×${S.wid}×${S.dep} = ${num(S.wid*S.wid*S.dep)}cm³, 곧 <b>${f1(v)}L</b>(${f1(v/TOE)}되)예요. 가로가 한 칸 늘면 부피는 가로 방향으로 두 번 늘어요.</p>`; },
       r:`밑이 정사각형이라 가로를 두 배로 하면 부피는 네 배, 깊이를 두 배로 하면 두 배가 돼요.`,
       scene:S=>{ const v=S.wid*S.wid*S.dep/1000, c=part("measure1Cup","cup",-150,0,{w:S.wid*K,d:S.wid*K,h:S.dep*K}), a=part("bar","now",70,-70,{w:70,d:70,h:v*40,m:"acc",grow:1}), b=part("bar","one",190,70,{w:70,d:70,h:TOE*40,m:"steel"}); return {B:[c,a,b],L:[above(c,`${S.wid}×${S.wid}×${S.dep}cm`,{tone:"mute"}),above(a,`${f1(v)}L`,{tone:"sun"}),above(b,"한 되 1.8L",{tone:"mute"})],V:[[-230,-120,0],[240,130,190]]}; }},
      {n:"평미레",k:"직접 해보기",h:"평미레로 윗면을 깎아 맞춰요",
       b:`<p>곡식을 수북이 담으면 담는 사람마다 양이 달라져요. 그래서 <b>평미레</b>라는 막대로 윗면을 밀어 평평하게 깎았어요.</p>`,
       c:S=>ctl(picks("단계","lev",["수북이 담음","평미레로 미는 중","깎아 담음"],S.lev))+`<p>${["수북하게 쌓인 곡식이 그릇 위로 솟았어요. 높이를 4cm라 하면 약 11% 더 담긴 거예요.","막대를 대고 밀면 솟은 곡식이 밀려 내려가요.","그릇 높이에서 딱 잘렸어요. 누가 담아도 같은 양이 돼요."][S.lev]}</p>`,
       r:`솟은 높이 4cm는 예시예요. 높이에 따라 얼마나 달라지는지는 다음 단계에서 계산해 봐요.`,
       scene:S=>{ const c=part("measure1Cup","cup",0,0,{w:120,d:120,h:125,heap:[40,20,0][S.lev],stick:S.lev===1?.5:-1}); return {B:[c],L:[above(c,["수북이","평미레로 밀어요","깎아 담음"][S.lev],{tone:S.lev===2?"ok":"sun",dy:-60})],V:[[-100,-100,0],[100,100,190]]}; }},
      {n:"수북이와 깎아",k:"직접 해보기",h:"열 되를 어떻게 담느냐에 따라",
       b:`<p>열 되를 사면서 값은 같이 냈어요. 파는 사람은 깎아서, 사는 사람은 수북이 담고 싶겠죠. 솟은 높이를 바꿔 보세요.</p>`,
       c:S=>{ const ex=S.hp/(3*HEIGHT); return ctl(picks("담는 방법","how",["깎아 담기","수북이 담기"],S.how)+range("솟은 높이","hp",S.hp,0,5,.5,S.hp+"cm","평평","높이"))+`<p>${S.how?`수북이 담으면 한 번에 ${f1(ex*100)}% 더 담겨요. 열 되가 <b>${f1(10*(1+ex))}되</b>, ${f1(10*TOE*ex)}L를 더 받아요.`:"깎아 담으면 열 되는 정확히 <b>18L</b>예요. 담는 방법을 바꿔 봐요."}</p>`; },
       r:`솟은 부분을 뾰족한 산으로 보고 계산했어요(산의 부피는 밑넓이×높이의 3분의 1).`,
       scene:S=>{ const ex=S.hp/(3*HEIGHT), a=part("measure1Cup","a",-190,-110,{w:90,d:90,h:94}), b=part("measure1Cup","b",30,-110,{w:90,d:90,h:94,heap:S.hp*7.5}), ba=part("bar","va",-190,100,{w:70,d:70,h:10*TOE*7,m:S.how?"steel":"sun",grow:1}), bb=part("bar","vb",30,100,{w:70,d:70,h:10*TOE*(1+ex)*7,m:S.how?"sun":"steel",grow:1}); return {B:[a,b,ba,bb],L:[above(a,"깎아 담기",{tone:"mute"}),above(b,"수북이 담기",{tone:"mute"}),above(ba,"18L"),above(bb,`${f1(10*TOE*(1+ex))}L`,{tone:"sun"})],V:[[-250,-160,0],[100,160,200]]}; }},
      {n:"쌀 한 가마",k:"직접 해보기",h:"쌀 한 가마는 몇 말일까요?",
       b:`<p>오늘 쌀 한 가마는 80kg이에요. 한 말은 18L인데, 쌀 1L의 무게는 쌀마다 달라요. 무게를 바꿔 보세요.</p>`,
       c:S=>{ const d=S.den/100, m=80/(18*d); return ctl(range("쌀 1L의 무게","den",S.den,70,90,2,d.toFixed(2)+"kg","가벼워요","무거워요"))+`<p>한 말은 18L × ${d.toFixed(2)}kg = ${f1(18*d)}kg이에요. 80 ÷ ${f1(18*d)} = <b>${f1(m)}말</b>, 곧 ${f1(m*10)}되쯤이에요.</p>`; },
       r:`옛날 가마니와 오늘의 80kg 가마는 같지 않아요. 옛 기록의 “한 가마”를 오늘 값으로 바로 바꾸면 안 돼요.`,
       scene:S=>{ const m=80/(18*S.den/100), s=part("pack","sack",-240,-80,{w:90,d:70,h:84,m:"card",text:"80kg",fs:20}), B=seq(7,i=>part("measure1Cup","k"+i,-190+i*68,80,{w:50,d:50,h:54,fill:i<Math.floor(m)?1:i===Math.floor(m)?m-Math.floor(m)||.04:.04})); return {B:[s,...B],L:[above(s,"쌀 한 가마",{tone:"sun"}),{id:"km",x:0,y:80,z:0,dy:56,text:`말 ${f1(m)}개 분량`,tone:"sun"}],V:[[-290,-130,0],[220,130,100]]}; }},
      {n:"큰 되",k:"직접 해보기",h:"세금 걷는 되가 크면 생기는 일",
       b:`<p>세금으로 쌀 100되(180L)를 내야 해요. 그런데 관리가 쓰는 되가 표준보다 크면 100번을 퍼도 더 많이 가져가요.</p>`,
       c:S=>{ const c=S.cl/10, g=100*c, ex=g-180; return ctl(range("관리가 쓰는 되","cl",S.cl,18,24,1,c.toFixed(1)+"L","표준","큰 되"))+`<p>100번 퍼면 ${f1(g)}L예요. ${ex>0?`내야 할 180L보다 <b>${f1(ex)}L</b>(${f1(ex/180*100)}%)를 더 내요.`:"표준 되라서 딱 맞아요."}</p>`; },
       r:`이런 일을 막으려고 임금이 나서 되와 말을 하나로 맞췄어요. 비를 그릇으로 재던 측우기는 ancient 앱에 있어요.`,
       scene:S=>{ const c=S.cl/10, k=Math.cbrt(c/TOE), a=part("measure1Cup","std",-190,0,{w:96,d:96,h:100}), b=part("measure1Cup","big",-20,0,{w:96*k,d:96*k,h:100*k}), x=part("bar","tx",170,-70,{w:60,d:60,h:90,m:"acc",grow:1}), y=part("bar","ty",170,70,{w:60,d:60,h:100*c*.5,m:c>1.8?"bad":"acc",grow:1}); return {B:[a,b,x,y],L:[under(a,"표준 되",{tone:"mute"}),under(b,`관리의 되 ${c.toFixed(1)}L`,{tone:c>1.8?"bad":"mute"}),above(x,"내야 할 180L"),above(y,`걷은 양 ${f1(100*c)}L`,{tone:c>1.8?"bad":"ok"})],V:[[-250,-130,0],[220,130,120]]}; }}
    ]};
})();

const GEUNNYANG=(()=>{
  const f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), G=[.375,3.75,37.5,600], NM=["푼","돈","냥","근"], SH=[2,0,3,1], PRICE=[100000,150000,200000];
  // 받침 위에 접시 둘이 놓인 저울. 무거운 쪽이 내려가요.
  const bal=(n1,n2,w1,w2,m1,m2,t1,t2)=>{ const T=Math.max(-1,Math.min(1,(w1-w2)/600))*24, zl=60-T, zr=60+T,
    B=[part("pad","bas",0,0,{w:130,d:70,h:8,m:"navy"}),part("bar","pil",0,0,{w:16,d:16,h:62,m:"steel"}),rod("beam",[-150,zl],[150,zr],{width:12,y:-7,t:14,tone:"dark"}),part("pad","tl",-150,0,{w:100,d:80,h:6,m:"steel",z:zl+8}),part("pad","tr",150,0,{w:100,d:80,h:6,m:"steel",z:zr+8}),
      ...seq(n1,i=>part("pack","a"+i,-150,0,{w:52,d:48,h:24,m:m1,z:zl+16+i*26})),...seq(n2,i=>part("pack","b"+i,150,0,{w:52,d:48,h:24,m:m2,z:zr+16+i*26}))];
    return {B,L:[{id:"lw1",x:-150,y:0,z:zl+16+n1*26,dy:-28,text:t1,tone:"sun"},{id:"lw2",x:150,y:0,z:zr+16+n2*26,dy:-28,text:t2,tone:"sun"}]}; };
  const SHOP=[["약방","drawers","냥·돈·푼","약재 석 돈","11.3g"],["금은방","safe","돈·냥","반지 두 돈","7.5g"],["푸줏간","pack","근","고기 한 근","600g"]];
  const take=(S,i)=>{ if(i===S.seq.length) S.seq.push(i); else { S.miss++; } };
  const H=[
    S=>[["한 냥","37.5g",0],["한 근","600g",1]],
    S=>[["무게",f1(S.geun*600+S.nyang*37.5)+"g",1],["돈으로",S.geun*160+S.nyang*10+"돈",0]],
    S=>[["고기",S.meat*600+"g",0],["채소",S.veg*400+"g",1]],
    S=>[["줄 선 것",S.seq.length+" / 4",1],["틀린 횟수",S.miss+"번",0]],
    S=>[["금",f1(S.don*3.75)+"g",0],["값",big(S.don*3.75*PRICE[S.price])+"원",1]],
    S=>[["가게",SHOP[S.shop][0],0],["쓰는 단위",SHOP[S.shop][2],1]],
    S=>[["한 냥","37.5g",0],["한 근","400~600g",1]]
  ];
  return {id:"geunnyang",title:"근과 냥",sub:"무게도 작은 것에서 큰 것으로 이름이 이어졌어요.",legend:EX,key:"근 냥 돈 푼 무게 저울 금 한 돈",
    init:()=>({step:0,geun:1,nyang:4,meat:2,veg:3,seq:[],miss:0,don:3,price:1,shop:0}), enter:S=>{ S.seq=[]; S.miss=0; },
    acts:{k0:S=>take(S,SH[0]),k1:S=>take(S,SH[1]),k2:S=>take(S,SH[2]),k3:S=>take(S,SH[3]),again:S=>{ S.seq=[]; S.miss=0; }},
    goals:[["푼·돈·냥·근 이름",0],["단위 바꾸기",1],["근이 다른 까닭",2],["줄 세우기",3],["금 한 돈의 값",4],["가게마다 다른 단위",5],["오늘의 g과 비교",6]],
    hud:S=>H[S.step](S),
    steps:[
      {n:"이름들",k:"개념",h:"푼, 돈, 냥, 근으로 커져요",
       b:`<p>한 <b>근</b>은 열여섯 <b>냥</b>, 한 냥은 열 <b>돈</b>, 한 돈은 열 <b>푼</b>이에요. 오늘 쓰는 값으로 한 냥은 37.5g, 한 근은 600g이에요.</p>`,
       r:`옛날의 근과 냥은 시대와 곳마다 값이 달랐어요. 여기 값은 오늘 장사에서 쓰는 관행이에요.`,
       scene:()=>{ const B=G.map((g,i)=>part("pack","u"+i,-270+i*130+(i>2?30:0),0,{w:14*Math.cbrt(g),d:14*Math.cbrt(g),h:14*Math.cbrt(g),m:["card","sun","acc","green"][i]})); return {B,L:B.map((b,i)=>under(b,`${NM[i]} ${f1(G[i])}g`,{tone:"mute"})),V:[[-300,-80,0],[290,80,140]]}; },legend:"작은 상자의 크기는 무게에 맞춰 줄여 그렸어요."},
      {n:"단위 바꾸기",k:"직접 해보기",h:"근과 냥을 그램으로 바꿔요",
       b:`<p>근과 냥이 섞인 무게를 g으로 바꿔 봐요. 한 근은 600g, 한 냥은 37.5g이니 각각 곱해서 더해요.</p>`,
       c:S=>{ const g=S.geun*600+S.nyang*37.5; return ctl(range("근","geun",S.geun,0,5,1,S.geun+"근","0","5")+range("냥","nyang",S.nyang,0,15,1,S.nyang+"냥","0","15"))+`<p>${S.geun}×600 + ${S.nyang}×37.5 = <b>${f1(g)}g</b>이에요. 돈으로는 ${S.geun*160+S.nyang*10}돈이에요.</p>`; },
       r:`열여섯 냥이 되면 한 근으로 올려요. 냥이 열여섯 개 모이면 한 근이니까 냥은 열다섯 개까지만 남아요.`,
       scene:S=>({B:[...seq(S.geun,i=>part("pack","g"+i,-200+i*80,-100,{w:70,d:60,h:50,m:"card",delay:i*30})),...seq(S.nyang,i=>part("pack","n"+i,-255+i*34,90,{w:28,d:26,h:22,m:"sun",delay:i*20}))],L:[{id:"lg",x:0,y:-100,z:50,dy:-34,text:S.geun?`근 ${S.geun}개 = ${S.geun*600}g`:"근은 아직 없어요",tone:S.geun?"sun":"mute"},{id:"ln",x:0,y:90,z:0,dy:56,text:S.nyang?`냥 ${S.nyang}개 = ${f1(S.nyang*37.5)}g`:"냥은 아직 없어요",tone:S.nyang?"sun":"mute"}],V:[[-290,-150,0],[290,150,70]]})},
      {n:"근이 달라요",k:"직접 해보기",h:"고기 두 근과 채소 세 근",legend:"고기 한 근 600g, 채소 한 근 400g은 오늘 장사의 관행이에요.",
       b:`<p>시장에서는 고기 한 근을 600g, 채소 한 근을 400g으로 쳐요. 같은 “근”인데 무게가 달라요. 저울을 맞춰 보세요.</p>`,
       c:S=>{ const a=S.meat*600, b=S.veg*400; return ctl(range("고기","meat",S.meat,1,3,1,S.meat+"근","1근","3근")+range("채소","veg",S.veg,1,4,1,S.veg+"근","1근","4근"))+`<p>고기 ${a}g, 채소 ${b}g이에요. ${a===b?"<b>딱 맞아요!</b> 고기 두 근과 채소 세 근이 같아요.":a>b?"고기 쪽이 더 무거워서 내려갔어요.":"채소 쪽이 더 무거워서 내려갔어요."}</p>`; },
       r:`왜 다른지 정확한 까닭은 분명하지 않아요. 그래서 요즘은 g으로 적은 값표를 많이 써요.`,
       scene:S=>{ const o=bal(S.meat,S.veg,S.meat*600,S.veg*400,"card","green",`고기 ${S.meat*600}g`,`채소 ${S.veg*400}g`); return {...o,V:[[-210,-60,0],[210,60,170]]}; }},
      {n:"줄 세우기",k:"직접 해보기",h:"가벼운 것부터 차례로 눌러요",
       b:`<p>가벼운 것부터 눌러요. 상자 크기가 힌트예요.</p>`,
       c:S=>{ const rest=SH.map((it,j)=>[j,it]).filter(([j,it])=>!S.seq.includes(it)); return ctl(rest.map(([j,it])=>act("k"+j,NM[it])).join("")+act("again","처음부터",1))+`<p>${S.seq.length===4?"다 세웠어요!":S.miss?`아직이에요. (${S.miss}번)`:"가장 가벼운 것은?"}</p>`; },
       r:`근만 열여섯 배라 틀리기 쉬워요.`,
       scene:S=>{ const B=SH.map((it,j)=>{ const r=S.seq.indexOf(it), s=14*Math.cbrt(G[it]); return part("pack","o"+it,-240+(r<0?j:r)*160,r<0?-100:90,{w:s,d:s,h:s,m:["card","sun","acc","green"][it]}); }); return {B,L:B.map((b,i)=>S.seq.includes(i)?under(b,`${NM[i]} ${f1(G[i])}g`,{tone:"ok"}):above(b,"?",{tone:"mute"})),V:[[-300,-150,0],[300,150,130]]}; }},
      {n:"금 한 돈",k:"직접 해보기",h:"금 한 돈은 얼마일까요?",legend:"금값은 날마다 달라요. 값은 계산 연습용 예시예요.",
       b:`<p>금반지는 지금도 <b>돈</b> 단위로 팔아요. 금 한 돈은 3.75g이에요. 금값(1g)과 돈 수를 고르면 값을 어림해 볼 수 있어요.</p>`,
       c:S=>ctl(picks("1g당 금값(예시)","price",PRICE.map(v=>big(v)+"원"),S.price)+range("금의 양","don",S.don,1,10,1,S.don+"돈","1돈","10돈"))+`<p>${S.don}돈 = ${S.don}×3.75 = <b>${f1(S.don*3.75)}g</b>. 값은 ${f1(S.don*3.75)}g × ${big(PRICE[S.price])}원 = <b>${big(S.don*3.75*PRICE[S.price])}원</b>이에요.</p>`,
       r:`한 돈이 3.75g인 까닭은 옛 단위의 값을 오늘 g으로 맞춰 둔 데서 왔어요.`,
       scene:S=>{ const B=seq(S.don,i=>part("bar","au"+i,-190+i*42,0,{w:34,d:46,h:24,m:"sun",delay:i*25})); return {B,L:[{id:"la",x:0,y:0,z:24,dy:-52,text:`${S.don}돈 = ${f1(S.don*3.75)}g`,tone:"sun"}],V:[[-220,-50,0],[220,50,70]]}; }},
      {n:"가게마다",k:"직접 해보기",h:"약방과 금은방은 다른 단위를 써요",
       b:`<p>가게마다 자주 쓰는 단위가 달라요. 약재는 작은 양이라 <b>냥·돈·푼</b>을, 고기는 <b>근</b>을 써요. 가게를 골라 보세요.</p>`,
       c:S=>ctl(picks("가게","shop",SHOP.map(s=>s[0]),S.shop))+`<p>${SHOP[S.shop][0]}에서는 보통 <b>${SHOP[S.shop][2]}</b>을 써요. 예를 들어 “${SHOP[S.shop][3]}”은 약 ${SHOP[S.shop][4]}이에요.</p>`,
       r:`가게마다 단위가 달라도 g으로 바꾸면 비교할 수 있어요. 가게 이름과 단위는 예시로 든 거예요.`,
       scene:S=>{ const p=[part("drawers","shop",-120,0,{w:130,d:70,h:110,open:5,r:4,c:4}),part("safe","shop",-120,0,{w:90,d:70,h:90}),part("pack","shop",-120,0,{w:110,d:80,h:76,m:"card",text:"고기",fs:20})][S.shop], g=[11.25,7.5,600][S.shop], b=part("bar","wt",150,0,{w:70,d:70,h:Math.max(10,Math.sqrt(g)*6.5),m:"sun",grow:1}); return {B:[p,b],L:[above(p,SHOP[S.shop][0],{tone:"sun"}),under(p,SHOP[S.shop][2],{tone:"mute"}),above(b,`${SHOP[S.shop][3]} ${SHOP[S.shop][4]}`,{tone:"sun"})],V:[[-210,-70,0],[200,70,170]]}; },legend:"막대 높이는 무게의 제곱근에 맞춰 줄여 그렸어요."},
      {n:"g과 견주기",k:"개념",h:"오늘의 g으로 한 장 비교해요",
       b:`${table(["단위","오늘 쓰는 값"],[["푼","0.375g"],["돈","3.75g"],["냥","37.5g"],["근","고기 600g · 채소 400g"]])}<p>g은 어디서나 같은 값이에요.</p>`,
       r:`g은 2장에서 만날 미터법에서 나왔어요. 옛 단위는 g으로 바꿔야 서로 견줄 수 있어요.`,
       scene:()=>{ const v=[.375,3.75,37.5,400,600], B=v.map((g,i)=>part("bar","c"+i,-240+i*120,0,{w:60,d:60,h:Math.max(6,Math.sqrt(g)*7),m:["card","sun","acc","green","green"][i]})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,["푼 0.375g","돈 3.75g","냥 37.5g","채소 근 400g","고기 근 600g"][i],{tone:"mute"})),V:[[-270,-60,0],[270,60,180]]}; },legend:"막대 높이는 g의 제곱근에 맞춰 줄여 그렸어요."}
    ]};
})();

const MAJIGI=(()=>{
  const PY=400/121, MJ=200, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  const REG=[150,200,250,300];
  // 평 수에 맞춰 가로:세로 3:2인 땅 바닥판을 그려요 (한 평이 k칸²)
  const padFor=(id,cx,cy,py,k,o={})=>{ const A=py*k, w=Math.sqrt(A*1.5); return part("pad",id,cx,cy,{w,d:w/1.5,h:8,m:"teal",...o}); };
  const H=[
    S=>[["재는 방법","걸음 · 씨앗 · 곡식",0]],
    S=>[["씨앗",S.mal+"말",1],["땅",S.mal*MJ+"평",0]],
    S=>{ const b=S.bo/100, A=40*b*30*b; return [["보폭",S.bo+"cm",0],["넓이",num(A)+"m²",1]]; },
    S=>{ const g=Math.floor(S.sok/1000), r=S.sok%1000; return [["거둔 곡식",S.sok+"속",0],["결부",`${g}결 ${Math.floor(r/10)}부 ${r%10}속`,1]]; },
    S=>[["한 마지기",REG[S.reg]+"평",0],["1000평은",f1(1000/REG[S.reg])+"마지기",1]],
    S=>{ const a=(30+S.bw)/2*20; return [["가로 평균",f1((30+S.bw)/2)+"m",0],["넓이",num(a)+"m²",1]]; },
    S=>[["평",S.py+"평",0],["m²",f1(S.py*PY)+"m²",1]]
  ];
  return {id:"majigi",title:"마지기와 결부법",sub:"땅은 길이만으로 잴 수 없어요.",legend:EX,key:"마지기 결부법 결 부 속 평 논 넓이 세금",
    init:()=>({step:0,mal:2,bo:70,sok:1260,reg:1,bw:24,py:200}),
    goals:[["땅 넓이 재는 옛 방식",0],["마지기",1],["몸으로 재는 논",2],["결·부·속",3],["지역마다 다른 마지기",4],["직사각형으로 어림하기",5],["평과 m² 바꾸기",6]],
    hud:S=>H[S.step](S),
    steps:[
      {n:"옛 방식",k:"개념",h:"땅은 걸음과 씨앗과 곡식으로 쟀어요",
       b:`<p>땅의 넓이는 길이처럼 곧바로 재기 어려워요. 그래서 <b>걸음 수</b>나 뿌리는 <b>씨앗의 양</b>, 거두는 <b>곡식의 양</b>으로 넓이를 말했어요.</p>`,
       r:`이 단원에서는 씨앗으로 재는 마지기와 곡식으로 재는 결부법을 살펴봐요.`,
       scene:()=>{ const P=[-210,0,210].map((x,i)=>part("pad","p"+i,x,0,{w:130,d:110,h:10,m:"teal"})), a=part("person","w",-210,0,{z:10,m:"acc"}), b=part("pack","s",0,0,{z:10,w:56,d:44,h:44,m:"card"}), c=seq(3,i=>part("bar","c"+i,180+i*30,0,{z:10,w:22,d:22,h:30+i*14,m:"sun"})); return {B:[...P,a,b,...c],L:[under(P[0],"걸음으로 재요"),under(P[1],"씨앗으로 재요"),under(P[2],"거둔 곡식으로 재요")],V:[[-290,-70,0],[290,70,90]]}; }},
      {n:"마지기",k:"직접 해보기",h:"한 말의 씨앗을 뿌리는 땅이에요",
       b:`<p><b>마지기</b>는 씨앗 한 말을 뿌릴 수 있는 땅의 넓이예요. 논 한 마지기를 예시로 200평이라고 해 볼게요. 씨앗이 많을수록 넓은 땅이에요.</p>`,
       c:S=>ctl(range("씨앗","mal",S.mal,1,5,1,S.mal+"말","1말","5말"))+`<p>씨앗 ${S.mal}말을 뿌릴 땅은 <b>${S.mal}마지기</b>, ${S.mal*MJ}평이에요. 약 ${num(S.mal*MJ*PY)}m²쯤이에요.</p>`,
       r:`한 마지기의 넓이는 지역마다 150평에서 300평쯤으로 달랐다고 해요. 200평은 예시예요.`,
       scene:S=>{ const p=padFor("field",-60,0,S.mal*MJ,72.6), B=[p,...seq(S.mal,i=>part("pack","sd"+i,215,-120+i*60,{w:40,d:34,h:36,m:"card",delay:i*30}))]; return {B,L:[above(p,`${S.mal*MJ}평 (약 ${num(S.mal*MJ*PY)}m²)`,{tone:"sun"}),above(B[1],`씨앗 ${S.mal}말`,{tone:"mute"})],V:[[-230,-120,0],[240,120,40]]}; }},
      {n:"몸으로 재기",k:"직접 해보기",h:"걸음으로 논의 넓이를 어림해요",
       b:`<p>논 한 변이 40걸음, 다른 변이 30걸음이에요. 걸음 수는 같아도 보폭이 다르면 땅의 넓이가 달라져요. 보폭을 바꿔 보세요.</p>`,
       c:S=>{ const b=S.bo/100, A=40*b*30*b, py=A/PY; return ctl(range("한 걸음의 길이","bo",S.bo,60,80,2,S.bo+"cm","짧은 걸음","큰 걸음"))+`<p>${f1(40*b)}m × ${f1(30*b)}m = <b>${num(A)}m²</b>, 약 ${f1(py)}평(${f1(py/MJ)}마지기)이에요.</p>`; },
       r:`보폭이 10% 크면 넓이는 21% 커져요. 걸음으로 잰 땅은 사람마다 꽤 달랐어요.`,
       scene:S=>{ const b=S.bo/100, A=40*b*30*b, p=part("pad","fd",-80,0,{w:240,d:180,h:8,m:"teal"}), me=part("person","me",-80-120,-90,{z:8,m:"sun"}), x=part("bar","va",170,-70,{w:60,d:60,h:A*.25,m:"acc",grow:1}), y=part("bar","vb",170,70,{w:60,d:60,h:588*.25,m:"steel",grow:1}); return {B:[p,me,x,y],L:[above(x,`${num(A)}m²`,{tone:"sun"}),under(y,"보폭 70cm: 588m²",{tone:"mute"}),under(p,"40걸음 × 30걸음",{tone:"mute"})],V:[[-230,-150,0],[230,150,200]]}; }},
      {n:"결·부·속",k:"직접 해보기",h:"거둔 곡식으로 땅을 세는 결부법",
       b:`<p><b>결부법</b>은 거둔 곡식의 양으로 땅을 셌어요. 열 속이 한 <b>부</b>, 백 부가 한 <b>결</b>이에요. 곡식을 묶은 단과 짊어진 짐에서 온 이름이에요.</p>`,
       c:S=>{ const g=Math.floor(S.sok/1000), r=S.sok%1000, u=Math.floor(r/10), s=r%10; return ctl(range("거둔 곡식","sok",S.sok,0,2500,5,S.sok+"속","0속","2,500속"))+`<p>${S.sok}속 = <b>${g}결 ${u}부 ${s}속</b>이에요. 열 속이 모일 때마다 부로, 백 부가 모일 때마다 결로 올려요.</p>`; },
       r:`세금은 땅의 넓이보다 이 결부를 기준으로 매겼다고 해요. 좋은 땅은 1결이 좁고 나쁜 땅은 넓었다고 알려져 있어요.`,
       scene:S=>{ const g=Math.floor(S.sok/1000), r=S.sok%1000, u=Math.floor(r/10), s=r%10, B=[part("bar","kg",-150,0,{w:70,d:70,h:Math.max(6,g*60),m:"acc",grow:1}),part("bar","ku",0,0,{w:70,d:70,h:Math.max(6,u*1.6),m:"sun",grow:1}),part("bar","ks",150,0,{w:70,d:70,h:Math.max(6,s*14),m:"green",grow:1})]; return {B,L:[above(B[0],`${g}결`),above(B[1],`${u}부`,{tone:"sun"}),above(B[2],`${s}속`,{tone:"ok"})],V:[[-190,-60,0],[190,60,180]]}; },legend:"막대 높이는 알아보기 쉽게 줄여 그렸어요."},
      {n:"마을마다",k:"직접 해보기",h:"같은 한 마지기도 마을마다 달라요",
       b:`<p>씨를 뿌리는 양과 땅의 힘이 달라서 한 마지기의 넓이는 마을마다 달랐다고 해요. 마지기의 넓이를 골라 1000평 땅을 재 보세요.</p>`,
       c:S=>ctl(picks("우리 마을의 한 마지기","reg",REG.map(v=>v+"평"),S.reg))+`<p>1000평 ÷ ${REG[S.reg]}평 = <b>${f1(1000/REG[S.reg])}마지기</b>예요. 같은 땅인데 마을에 따라 마지기 수가 달라져요.</p>`,
       r:`마지기 수만 듣고는 땅의 넓이를 알 수 없었어요. 그래서 나라에서는 결부 같은 공통 기준이 필요했어요.`,
       scene:S=>{ const B=REG.map((v,i)=>padFor("m"+i,-225+i*150,0,v,40,{m:i===S.reg?"sun":"teal"})); return {B,L:B.map((b,i)=>under(b,REG[i]+"평",{tone:i===S.reg?"sun":"mute"})),V:[[-300,-70,0],[300,70,40]]}; }},
      {n:"직사각형 어림",k:"직접 해보기",h:"반듯하지 않은 땅은 평균으로 어림해요",
       b:`<p>모든 땅이 반듯하지는 않아요. 위 변이 30m, 아래 변이 달라지는 땅은 두 변의 <b>평균</b>을 가로로 삼아 직사각형으로 어림할 수 있어요.</p>`,
       c:S=>{ const avg=(30+S.bw)/2, A=avg*20; return ctl(range("아래 변의 길이","bw",S.bw,20,40,1,S.bw+"m","좁게","넓게"))+`<p>가로 평균 (30+${S.bw})÷2 = ${f1(avg)}m, 세로 20m예요. <b>${num(A)}m²</b>, 약 ${f1(A/PY)}평(${f1(A/PY/MJ)}마지기)이에요.</p>`; },
       r:`이 방법은 윗변과 아랫변이 나란한 사다리꼴에서 딱 맞아요. 더 복잡한 땅은 여러 조각으로 나눠 더해요.`,
       scene:S=>{ const avg=(30+S.bw)/2, f=prism("field",[[-90,-60],[90,-60],[S.bw*3,60],[-S.bw*3,60]],{axis:"z",z:0,t:8,tone:"acc"}), g={id:"rect",x:-avg*3,y:-60,z:8,w:avg*6,d:120,h:3,tone:"ghost thin"}; return {B:[f,g],L:[{id:"ln",x:0,y:0,z:11,dy:-30,text:`평균 가로 ${f1(avg)}m × 세로 20m`,tone:"sun"}],V:[[-130,-90,0],[130,90,40]]}; },legend:"점선 직사각형이 어림한 모양이에요. 6칸이 1m예요."},
      {n:"평과 m²",k:"직접 해보기",h:"평을 오늘의 m²로 바꿔요",
       b:`<p>한 평은 사방 6자의 넓이예요. 오늘은 약 3.3m²로 바꿔 써요. 평 수에 3.3058을 곱하면 m²가 돼요. 평 수를 바꿔 보세요.</p>`,
       c:S=>ctl(range("땅의 넓이","py",S.py,50,600,10,S.py+"평","50평","600평"))+`<p>${S.py} × 3.3058 = <b>${f1(S.py*PY)}m²</b>예요. 한 마지기를 200평으로 치면 <b>${f1(S.py/MJ)}마지기</b>쯤이에요.</p>`,
       r:`한 자를 30.3cm로 치면 6자는 약 1.82m, 그 제곱이 3.3058m²예요. 1장 “척과 자”의 값과 이어져요.`,
       scene:S=>{ const p=padFor("fld",0,0,S.py,30), q=padFor("one",230,-100,1,30,{m:"sun"}); return {B:[p,q],L:[above(p,`${S.py}평 = ${f1(S.py*PY)}m²`,{tone:"sun"}),above(q,"한 평",{tone:"mute"})],V:[[-170,-120,0],[260,120,40]]}; }}
    ]};
})();
