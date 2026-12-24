"use strict";
/* ═════════ 2장 몸의 움직임: 지레와 달리기 ═════════ */
// 새 부품 세 개: 운동하는 사람(관절 각도로 자세를 바꿔요), 달리기 트랙, 아령
ART.sport2Body=(w,d,h,o)=>{
  const s=h/150, rad=Math.PI/180, T=36*s, Sh=38*s, Tor=50*s, UA=26*s, FA=24*s, R=10*s, q=v=>v.toFixed(1);
  const SK=["#f7dcc2","#f3d2b3","#d9b290"], pants=MAT.navy, shirt=MAT[o.m||"acc"], shoe=MAT.white;
  // 옆에서 본 사각 조각(x-z 평면)을 y 방향으로 밀어낸 팔다리
  const limb=(a,b,t,y0,y1,m)=>{
    const dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1, nx=-dz/L*t/2, nz=dx/L*t/2;
    let c=[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]];
    if(c.reduce((u,p,i)=>{ const r=c[(i+1)%4]; return u+p[0]*r[1]-r[0]*p[1]; },0)<0) c=c.reverse();
    let g="";
    c.forEach((p,i)=>{ const r=c[(i+1)%4], X=r[1]-p[1], Z=-(r[0]-p[0]); if(X+Z>1e-6) g+=pg([[p[0],y1,p[1]],[r[0],y1,r[1]],[r[0],y0,r[1]],[p[0],y0,p[1]]],X>Z?m[2]:m[0]); });
    return g+pg(c.map(p=>[p[0],y1,p[1]]),m[1]);
  };
  const legs=[o.leg1||[0,0],o.leg2||[0,0]].map(([a,k])=>{ a*=rad; k*=rad; return {kn:[T*Math.sin(a),-T*Math.cos(a)],an:[T*Math.sin(a)+Sh*Math.sin(a-k),-T*Math.cos(a)-Sh*Math.cos(a-k)]}; });
  const hz=Math.max(-legs[0].an[1],-legs[1].an[1])+(o.air||0), hx=w/2+(o.hip||0), at=([x,z])=>[hx+x,hz+z], lean=(o.lean||0)*rad, hip=[hx,hz];
  const leg=(i,y0,y1)=>{ const kn=at(legs[i].kn), an=at(legs[i].an); return limb(hip,kn,15*s,y0,y1,pants)+limb(kn,an,11*s,y0,y1,SK)+limb([an[0]-3*s,an[1]+2.5*s],[an[0]+11*s,an[1]+2.5*s],5*s,y0-1,y1+1,shoe); };
  const top=[hx+Tor*Math.sin(lean),hz+Tor*Math.cos(lean)], sh=[hx+.88*Tor*Math.sin(lean),hz+.88*Tor*Math.cos(lean)], hc=[top[0]+(R+2*s)*Math.sin(lean),top[1]+(R+2*s)*Math.cos(lean)];
  const arm=(a,e,y0)=>{ a*=rad; e*=rad; const el=[sh[0]+UA*Math.sin(a),sh[1]-UA*Math.cos(a)], wr=[el[0]+FA*Math.sin(a+e),el[1]-FA*Math.cos(a+e)]; return limb(sh,el,9*s,y0,y0+9*s,shirt)+limb(el,wr,8*s,y0,y0+9*s,SK); };
  const [ha,hb]=P(hc[0],d*.5,hc[1]);
  let g=disc(hx,d*.5,0,R*2.4,"rgba(20,30,50,.18)",NOL);
  if(!o.noarm) g+=arm(o.armb??0,o.elbb??0,d*.1);
  g+=leg(0,d*.1,d*.1+13*s)+limb(hip,top,22*s,d*.2,d*.8,shirt)+leg(1,d*.62,d*.62+13*s);
  g+=`<circle cx="${q(ha)}" cy="${q(hb)}" r="${q(R)}" style="fill:${SK[1]}"/><path d="M${q(ha-R)} ${q(hb)}A${q(R)} ${q(R)} 0 0 1 ${q(ha+R)} ${q(hb)}Q${q(ha)} ${q(hb-R*.5)} ${q(ha-R)} ${q(hb)}Z" style="fill:#35445f"/>`;
  if(!o.noarm) g+=arm(o.arm||0,o.elb||0,d*.64);
  return g;
};
SIZE.sport2Body=[130,44,150];
// 달리기 트랙: 레인 선과 거리 눈금(ticks칸)
ART.sport2Track=(w,d,h,o)=>{
  const n=o.lanes||3, k=o.ticks??5; let g=cube(0,0,0,w,d,h,["#e59a7a","#cf7b5b","#b0634a"]);
  for(let i=1;i<n;i++) g+=onT(0,d*i/n-1,w,2,h,"rgba(255,255,255,.85)");
  for(let i=0;i<=k;i++){ const e=i===0||i===k; g+=onT(Math.min(w-4,i*w/k),0,e?4:2,d,h,e?"#fff":"rgba(255,255,255,.6)"); }
  return g;
};
SIZE.sport2Track=[600,100,8];
// 아령: 양쪽 판에 글자를 적어요
ART.sport2Weight=(w,d,h,o)=>{
  const m=mat(o,"navy");
  return cube(0,0,0,w,d*.2,h,m)+cube(w*.38,d*.18,h*.38,w*.24,d*.64,h*.24,MAT.steel)+cube(0,d*.8,0,w,d*.2,h,m)+(o.text?word(o.text,"F",w/2,d,h*.42,o.fs||13,"#fff"):"");
};
SIZE.sport2Weight=[44,60,44];
// 장면 도우미: 이름표, 막대, 받침 삼각형 (같은 y 두께로 그려요)
ART.sport2Body.k={
  tag:(id,x,z,text,o={},dy=-28,y=0)=>({id,x,y,z,dy,text,...o}),
  beam:(id,a,b,wd,o={})=>rod(id,a,b,{width:wd,y:-20,t:40,...o}),
  tri:(id,cx,zb,hgt,wd,o={})=>prism(id,[[cx-wd/2,zb],[cx+wd/2,zb],[cx,zb+hgt]],{y:-20,t:40,...o})
};

const LEVERS=(()=>{
  const {tag,beam,tri}=ART.sport2Body.k, G=9.8, ZB=70;
  const KINDS=["받침이 가운데","짐이 가운데","힘이 가운데"];
  const KIND_TXT=["<b>1종</b>은 받침이 가운데예요. 시소와 가위가 그래요. 고개를 끄덕이는 목을 흔히 이 예로 들어요.","<b>2종</b>은 짐이 가운데예요. 손수레와 병따개가 그래요. 발끝으로 서는 발을 흔히 이 예로 들어요.","<b>3종</b>은 힘이 가운데예요. 핀셋과 낚싯대가 그래요. 팔꿈치를 굽힐 때의 팔도 이 종류예요."];
  // 막대 위의 받침(f), 짐(l), 힘(e) 자리
  const POS=[{f:0,l:150,e:-190},{f:-190,l:0,e:190},{f:-190,l:190,e:-20}];
  const ITEMS=[["가위",0,"나사(받침)가 가운데에 있고, 손가락 힘과 자르는 곳이 양쪽에 있어요."],["손수레",1,"바퀴 축(받침)이 끝에 있고, 짐은 가운데, 들어 올리는 손은 반대쪽 끝이에요."],["핀셋",2,"받침이 끝에 있고, 손가락이 가운데를 눌러서 끝으로 집어요."],["병따개",1,"뚜껑 가장자리(받침)가 끝에 있고, 뚜껑이 가운데, 손이 반대쪽 끝이에요."]];
  const ROLE=["<b>받침</b>은 팔꿈치 관절이에요. 아래팔이 이 점을 중심으로 돌아요.","<b>힘</b>은 알통 근육이 아래팔을 당기는 곳이에요. 팔꿈치에서 4cm쯤 떨어져 있어요.","<b>짐</b>은 손에 든 아령이에요. 팔꿈치에서 30cm쯤 떨어져 있어요."];
  const lever=(c,o={})=>{
    const p=POS[c], up=c>0, g=o.ghost?" ghost":"";
    const B=[beam("bm",[-215,ZB],[215,ZB],14,{tone:(o.ghost?"":"sun")+g}),tri("fl",p.f,0,ZB-7,56,{tone:"dark"+g}),part("pack","ld",p.l,0,{z:ZB+7,w:46,d:46,h:34,m:"card",text:o.ghost?"":"짐",fs:15})];
    if(o.person) B.push(part("person","pe",p.e,0,{z:ZB+7,w:34,d:34,h:60,m:"sun"}));
    const L=[tag("tf",p.f,0,"받침",{tone:"mute"},34),tag("tl",p.l,ZB+41,"짐",{tone:"mute"},-24)];
    if(!o.person) L.push(tag("te",p.e,up?0:ZB+100,"힘",{tone:"sun"},up?34:-24));
    return {B,L,W:o.person?[]:[{p:up?[[p.e,0,0],[p.e,0,ZB-9]]:[[p.e,0,ZB+100],[p.e,0,ZB+12]],tone:"sun",arrow:1}],V:[[0,0,150],[0,0,-20]]};
  };
  // 팔 지레: 위팔은 세로, 아래팔은 가로. 1cm = 8칸
  const arm=(kg,dist,mw)=>{
    const at=-60+dist*8;
    return {at,B:[beam("ua",[-60,235],[-60,120],18,{tone:"sun"}),beam("fa",[-60,120],[180,120],16,{tone:"sun"}),beam("mu",[at+16,222],[at,128],mw,{tone:"bad"}),{id:"jt",x:-75,y:-18,z:105,w:30,d:36,h:30,...WHEEL,tone:"dark"},part("sport2Weight","wt",172,0,{z:128,text:kg+"kg"})]};
  };
  const pull=(kg,dist)=>kg*G*30/dist;
  return {id:"levers",title:"관절은 지레예요",sub:"뼈는 막대, 관절은 받침, 근육은 당기는 힘이에요.",legend:SIM,key:"지레 받침 힘 짐 모멘트 팔꿈치 근육 1종 2종 3종",
    init:()=>({step:0,cls:0,role:0,kg:5,dist:1,reach:30,it:0,gs:-1}),
    changed:(S,k)=>{ if(k==="it") S.gs=-1; },
    goals:[["지레의 세 부분",0],["세 가지 지레",1],["팔 속의 지레",2],["모멘트 계산",3],["근육이 붙은 자리",4],["뻗은 팔의 부담",5],["도구와 짝짓기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["받침","1곳",0],["힘과 짐","각각 1개",1]];
      if(s===1) return [["지레",(S.cls+1)+"종",1],["가운데에 있는 것",["받침","짐","힘"][S.cls],0]];
      if(s===2) return [["받침에서 근육까지","4cm",0],["받침에서 손까지","30cm",1]];
      if(s===3) return [["짐이 누르는 힘",num1(S.kg*G)+"N",0],["근육이 내는 힘",num1(pull(S.kg,4))+"N",1]];
      if(s===4) return [["근육이 내는 힘",num1(pull(5,S.dist+3))+"N",1],["손이 움직이는 비율",num1(30/(S.dist+3))+"배",1]];
      if(s===5) return [["어깨가 버티는 돌림힘",num1(3*G*S.reach/100)+"N·m",1]];
      return [["고른 물건",ITEMS[S.it][0],0],["내 답",S.gs<0?"–":S.gs===ITEMS[S.it][1]?"맞아요":"아니에요",1]]; },
    steps:[
      {n:"시소",k:"개념",h:"막대가 한 점에서 돌아요",
       b:`<p>시소를 떠올려 봐요. 막대가 한 점을 중심으로 돌면 <b>지레</b>예요. 도는 점이 <b>받침</b>, 누르는 곳이 <b>힘</b>, 들어 올릴 것이 <b>짐</b>이에요.</p><p>몸의 뼈와 관절, 근육이 이 셋을 이뤄요.</p>`,
       r:`뼈는 막대, 관절은 받침, 근육은 당기는 힘이에요. 몸 곳곳이 지레예요.`,
       scene:()=>{ const l=lever(0,{person:1}); l.L.push(tag("te",-190,ZB+82,"힘",{tone:"sun"},-26)); return l; }},
      {n:"세 종류",k:"직접 해보기",h:"가운데에 오는 것이 셋이에요",
       b:`<p>받침, 힘, 짐 중에 무엇이 가운데에 오느냐로 지레를 세 종류로 나눠요. 눌러서 비교해 봐요.</p>`,
       c:S=>ctl(picks("가운데에 있는 것","cls",KINDS,S.cls))+`<p>${KIND_TXT[S.cls]}</p>`,
       r:`몸의 지레는 3종이 많은 편이에요. 큰 힘보다 빠르고 넓은 움직임에 알맞아요.`,
       scene:S=>lever(S.cls)},
      {n:"팔 속 지레",k:"직접 해보기",h:"아령 드는 팔을 막대로 그려요",legend:EX,
       b:`<p>아령을 드는 팔을 막대 그림으로 바꿨어요. 받침, 힘, 짐이 어디인지 눌러서 찾아봐요.</p>`,
       c:S=>ctl(picks("무엇일까요?","role",["받침","힘","짐"],S.role))+`<p>${ROLE[S.role]}</p>`,
       r:`근육은 받침 가까이, 짐은 멀리에 있어요. 이 모양이 3종 지레예요.`,
       scene:S=>{ const a=arm(5,4,12), t=i=>S.role===i?"sun":"mute"; return {B:a.B,L:[tag("l0",-60,100,"받침 팔꿈치",{tone:t(0)},40),tag("l1",a.at+16,235,"힘 근육",{tone:t(1)},-24),tag("l2",172,172,"짐 아령",{tone:t(2)},-26)],V:[[-60,0,250],[190,0,0]]}; }},
      {n:"모멘트",k:"직접 해보기",h:"힘 × 거리를 양쪽에 맞춰요",legend:EX,
       b:`<p>지레는 <b>힘 × 받침까지 거리</b>가 양쪽에서 같을 때 균형이 맞아요. 이 값을 <b>모멘트</b>라고 해요.</p>`,
       c:S=>{ const W=S.kg*G, F=pull(S.kg,4); return ctl(range("짐 무게","kg",S.kg,1,10,1,S.kg+"kg","1kg","10kg"))+`<p>짐이 누르는 힘 ${S.kg}×9.8 = ${num1(W)}N<br>${num1(W)}N × 30cm = 힘 × 4cm</p><p>근육 힘은 <b>${num1(F)}N</b>, 짐의 7.5배예요.</p>`; },
       r:`아래팔의 무게는 빼고 계산했어요. 실제 근육은 더 큰 힘을 내야 해요.`,
       scene:S=>{ const F=pull(S.kg,4), a=arm(S.kg,4,8+F/40); return {B:a.B,L:[tag("l1",a.at+16,235,"근육 "+num1(F)+"N",{tone:"bad"},-24),tag("l2",172,172,"짐 "+num1(S.kg*G)+"N",{tone:"sun"},-26),tag("l0",-60,100,"받침",{tone:"mute"},40)],V:[[-60,0,250],[190,0,0]]}; }},
      {n:"붙은 자리",k:"직접 해보기",h:"근육이 가까이 붙은 까닭이 있어요",legend:EX,
       b:`<p>짐은 5kg 그대로예요. 근육이 붙은 자리를 팔꿈치에서 가깝게, 또는 멀게 옮겨 봐요.</p>`,
       c:S=>{ const d=S.dist+3, F=pull(5,d); return ctl(range("근육이 붙은 곳","dist",S.dist,0,3,1,d+"cm","3cm","6cm"))+`<p>근육 힘은 <b>${num1(F)}N</b>이에요. 근육이 1cm 줄어들 때 손은 <b>${num1(30/d)}cm</b> 움직여요.</p>`; },
       r:`가까이 붙으면 힘은 더 들지만 손이 빠르고 넓게 움직여요. 몸의 지레는 힘보다 움직임에 유리해요.`,
       scene:S=>{ const d=S.dist+3, F=pull(5,d), a=arm(5,d,8+F/40); return {B:a.B,L:[tag("l1",a.at+16,235,"근육 "+num1(F)+"N",{tone:"bad"},-24),tag("l2",172,172,"손은 "+num1(30/d)+"배",{tone:"sun"},-26),tag("l0",-60,100,d+"cm",{tone:"mute"},40)],V:[[-60,0,250],[190,0,0]]}; }},
      {n:"뻗은 팔",k:"직접 해보기",h:"짐이 멀어질수록 힘들어요",legend:EX,
       b:`<p>팔을 옆으로 곧게 뻗고 3kg을 들어요. 짐이 어깨에서 멀어지면 어깨는 얼마나 애쓸까요?</p>`,
       c:S=>{ const t=3*G*S.reach/100; return ctl(range("어깨에서 짐까지","reach",S.reach,10,60,5,S.reach+"cm","10cm","60cm"))+`<p>29.4N × ${S.reach}cm = <b>${num1(t)}N·m</b></p><p>거리가 2배가 되면 돌림힘도 2배예요.</p>`; },
       r:`팔 무게는 뺐어요. 어깨가 아프면 전문가와 상의해요. 날아가는 공의 움직임은 motion 앱에서 다뤄요.`,
       scene:S=>{ const t=3*G*S.reach/100, x=-150+S.reach*5, bar=part("bar","tq",-20,-150,{w:60,d:60,h:8+t*8,m:"bad",grow:1}), me=part("person","me",-170,0,{w:40,d:40,h:170,m:"acc"});
         return {B:[me,beam("sa",[-160,102],[x,102],14,{tone:"sun"}),part("sport2Weight","wt",x,0,{z:109,text:"3kg"}),bar],L:[tag("l2",x,153,S.reach+"cm",{tone:"sun"},-26),above(bar,num1(t)+"N·m",{tone:"bad"})],V:[[-170,0,190],[x+30,0,0],[-20,-150,0]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"도구는 몇 종 지레일까요?",legend:EX,
       b:`<p>도구도 같은 규칙을 따라요. 받침이 어디에 있는지 보고 몇 종 지레인지 골라 봐요.</p>`,
       c:S=>{ const it=ITEMS[S.it], ok=S.gs===it[1]; return ctl(picks("물건","it",ITEMS.map(i=>i[0]),S.it)+GAP+picks("몇 종일까요?","gs",["1종","2종","3종"],S.gs))+`<p>${S.gs<0?"물건을 고르고 종류를 눌러 보세요.":(ok?"<b>맞아요.</b> ":"<b>아니에요.</b> ")+`답은 ${it[1]+1}종이에요. ${it[2]}`}</p>`; },
       scene:S=>{ const l=lever(S.gs<0?0:S.gs,{ghost:S.gs<0}); if(S.gs>=0) l.L.push(tag("vd",0,0,S.gs===ITEMS[S.it][1]?"맞아요":"다시 생각해요",{tone:S.gs===ITEMS[S.it][1]?"ok":"bad"},30,150)); return l; }}
    ]};
})();

const JUMP=(()=>{
  const {tag}=ART.sport2Body.k, G=9.8, PX=160, MASS=60, BW=MASS*G;   // 1m = 160칸
  const hOf=v=>v*v/(2*G), air=[[10,40],[0,30]];
  const gnd=()=>part("pad","gd",0,0,{w:400,d:150,h:2});
  const SPORTS=["농구","배구","높이뛰기"];
  const Q=[["한 발로 구르고 몸을 휘어 가로대를 넘어요.",2,"달려오던 속도를 한 발로 구르며 위로 바꿔요. 도움닫기가 중요해요."],["두 발로 뛰고 팔을 크게 휘둘러 공을 내리쳐요.",1,"스파이크는 몇 걸음 달려와 두 발로 뛰고, 팔을 휘둘러 도움을 받아요."],["골대 가까이에서 뛰어 올라 림에 공을 넣어요.",0,"림 높이가 3.05m라서 높이 뛸수록 공을 넣기 쉬워요."]];
  const props=S=>{ const tn=i=>S.a<0?"mute":i===Q[S.q][1]?"ok":i===S.a?"bad":"mute";
    return {B:[{id:"hp",x:-204,y:-4,z:0,w:8,d:8,h:150,tone:"dark"},{id:"hb",x:-212,y:-32,z:112,w:6,d:64,h:42,tone:"thin"},{id:"hr",x:-196,y:-14,z:110,w:26,d:28,h:4,...CYL,tone:"bad"},
      {id:"n1",x:-4,y:-84,z:0,w:8,d:8,h:140,tone:"dark"},{id:"n2",x:-4,y:76,z:0,w:8,d:8,h:140,tone:"dark"},{id:"nt",x:-2,y:-80,z:82,w:4,d:160,h:50,tone:"ghost"},
      {id:"j1",x:196,y:-64,z:0,w:8,d:8,h:130,tone:"dark"},{id:"j2",x:196,y:56,z:0,w:8,d:8,h:130,tone:"dark"},{id:"jb",x:198,y:-60,z:110,w:4,d:120,h:5,tone:"sun"}],
      L:[tag("p0",-200,0,"농구",{tone:tn(0)},34),tag("p1",0,0,"배구",{tone:tn(1)},34),tag("p2",200,0,"높이뛰기",{tone:tn(2)},34)]}; };
  return {id:"jump",title:"높이 뛰기의 물리",sub:"얼마나 높이 뛰는지는 땅을 떠나는 순간의 속도가 정해요.",legend:SIM,key:"점프 떠나는 속도 체공 시간 도움닫기 g 중력",
    init:()=>({step:0,v:30,t:30,dp:30,sw:0,hj:40,q:0,a:-1}),
    changed:(S,k)=>{ if(k==="q") S.a=-1; },
    goals:[["떠나는 속도가 높이를 정해요",0],["높이 계산하기",1],["땅을 미는 힘",2],["웅크리는 깊이",3],["팔 휘두르기",4],["공중에 뜬 시간",5],["종목별 점프",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["높이를 정하는 것","떠나는 속도",1]];
      if(s===1) return [["떠나는 속도",(S.v/10).toFixed(1)+"m/s",0],["올라가는 높이",num1(hOf(S.v/10)*100)+"cm",1]];
      if(s===2) return [["땅이 미는 힘",num(MASS*(3/(S.t/100)+G))+"N",1],["체중의 몇 배",num1(MASS*(3/(S.t/100)+G)/BW)+"배",1]];
      if(s===3) return [["웅크린 깊이",S.dp+"cm",0],["뛰는 높이",num1(1.5*S.dp)+"cm",1]];
      if(s===4) return [["뛰는 높이",S.sw?"45cm":"40cm",0],["떠나는 속도",S.sw?"3.0m/s":"2.8m/s",1]];
      if(s===5) return [["올라가는 시간",num1(Math.sqrt(2*S.hj/100/G))+"초",0],["떠 있는 시간",num1(2*Math.sqrt(2*S.hj/100/G))+"초",1]];
      return [["설명",(S.q+1)+" / 3번",0],["내 답",S.a<0?"–":S.a===Q[S.q][1]?"맞아요":"아니에요",1]]; },
    steps:[
      {n:"떠나는 순간",k:"개념",h:"공중에서는 더 높아질 수 없어요",legend:EX,
       b:`<p>발이 땅을 떠나면 몸은 공중에서 더 밀 곳이 없어요. 그래서 얼마나 높이 오르는지는 <b>땅을 떠나는 순간의 속도</b>로 정해져요.</p><p>던져 올린 공과 똑같아요.</p>`,
       r:`뛰는 높이를 늘리려면 공중이 아니라 땅에 있는 동안에 속도를 더 만들어야 해요.`,
       scene:()=>{ const a=part("sport2Body","a",-110,0,{leg1:air[0],leg2:air[1],air:hOf(2.5)*PX,arm:150,armb:150,elb:20,elbb:20}), b=part("sport2Body","b",110,0,{leg1:air[0],leg2:air[1],air:hOf(3.5)*PX,arm:150,armb:150,elb:20,elbb:20,m:"sun"});
         return {B:[gnd(),a,b],L:[tag("la",-110,0,"느리게 떠남",{tone:"mute"},34,60),tag("lb",110,0,"빠르게 떠남",{tone:"sun"},34,60)],W:[{p:[[-170,60,4],[-170,60,4+2.5*22]],tone:"sun",arrow:1},{p:[[170,60,4],[170,60,4+3.5*22]],tone:"sun",arrow:1}],V:[[0,0,230]]}; }},
      {n:"높이 계산",k:"직접 해보기",h:"h = v² ÷ 2g 로 구해요",
       b:`<p>속도 <b>v</b>로 떠난 몸은 중력 <b>g</b>(9.8m/s²)에 끌려 속도가 0이 될 때까지 올라가요. 오르는 높이는 <b>h = v² ÷ (2×g)</b>예요.</p>`,
       c:S=>{ const v=S.v/10; return ctl(range("떠나는 속도","v",S.v,20,45,1,v.toFixed(1)+"m/s","2.0","4.5"))+`<p>${v.toFixed(1)}² ÷ 19.6 = <b>${num1(hOf(v)*100)}cm</b></p><p>속도가 2배가 되면 높이는 4배가 돼요.</p>`; },
       r:`여기서 높이는 몸의 무게중심이 올라가는 높이예요. 발이 떨어진 높이와 조금 달라요.`,
       scene:S=>{ const h=hOf(S.v/10)*PX, a=part("sport2Body","a",-60,0,{leg1:air[0],leg2:air[1],air:h,arm:150,armb:150,elb:20,elbb:20}), mk={id:"mk",x:92,y:-12,z:h,w:22,d:24,h:4,tone:"sun"};
         return {B:[gnd(),a,{id:"pole",x:100,y:-3,z:0,w:6,d:6,h:175,tone:"ghost"},mk],L:[above(mk,num1(hOf(S.v/10)*100)+"cm",{tone:"sun"}),tag("lv",-60,0,"v "+(S.v/10).toFixed(1)+"m/s",{tone:"mute"},34,60)],V:[[0,0,230]]}; }},
      {n:"미는 힘",k:"직접 해보기",h:"오래 밀면 힘이 덜 들어요",legend:EX,
       b:`<p>속도를 만드는 일은 땅을 미는 <b>힘 × 시간</b>이에요. 몸무게 60kg이 3m/s로 떠난다고 해요. 미는 시간을 바꿔 봐요.</p>`,
       c:S=>{ const t=S.t/100, F=MASS*(3/t+G); return ctl(range("땅을 미는 시간","t",S.t,20,60,5,t.toFixed(2)+"초","0.20초","0.60초"))+`<p>(힘 − 체중) × 시간 = 몸무게 × 속도<br>힘 = 60×3 ÷ ${t.toFixed(2)} + 588 = <b>${num(F)}N</b></p><p>체중의 <b>${num1(F/BW)}배</b>예요.</p>`; },
       r:`오래 밀수록 힘은 줄지만, 몸이 더 낮게 웅크려야 해요. 힘과 시간은 맞바꿈이에요.`,
       scene:S=>{ const t=S.t/100, F=MASS*(3/t+G), bar=part("bar","fb",160,0,{w:44,d:44,h:F/10,m:"bad",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,{leg1:[48,96],leg2:[48,96],lean:34,arm:-40,armb:-40,elb:30,elbb:30}),{id:"bw",x:138,y:-22,z:0,w:44,d:44,h:BW/10,tone:"ghost"},bar],L:[above(bar,num(F)+"N",{tone:"bad"}),tag("lw",160,0,"체중 588N",{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"웅크리기",k:"직접 해보기",h:"더 깊이 웅크리면 더 높이",legend:EX,
       b:`<p>땅을 미는 힘이 체중의 2.5배로 같다고 해요. 몸을 밀어 올리는 거리가 길수록 속도를 더 만들 수 있어요. 깊이를 바꿔 봐요.</p>`,
       c:S=>ctl(range("웅크리는 깊이","dp",S.dp,10,50,5,S.dp+"cm","10cm","50cm"))+`<p>높이 = (2.5 − 1) × ${S.dp}cm = <b>${num1(1.5*S.dp)}cm</b></p><p>뜀 높이는 깊이에 비례해요.</p>`,
       r:`너무 깊이 웅크리면 근육이 같은 힘을 못 내요. 그래서 알맞은 깊이가 따로 있어요.`,
       scene:S=>{ const th=Math.acos(1-1.19*S.dp/100)*180/Math.PI, bar=part("bar","jh",160,0,{w:44,d:44,h:Math.max(4,1.5*S.dp*1.6),m:"sun",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,{leg1:[th,2*th],leg2:[th,2*th],lean:th*.7,arm:-30,armb:-30,elb:30,elbb:30}),bar],L:[above(bar,"뜀 "+num1(1.5*S.dp)+"cm",{tone:"sun"}),tag("ld",-70,0,"깊이 "+S.dp+"cm",{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"팔 휘두르기",k:"직접 해보기",h:"팔이 높이를 도와요",legend:EX,
       b:`<p>뛸 때 두 팔을 위로 휘두르면 몸통이 땅을 더 세게 누르게 돼요. 팔을 쓰는 때와 안 쓰는 때를 견줘 봐요.</p>`,
       c:S=>ctl(picks("팔","sw",["팔을 안 써요","팔을 휘둘러요"],S.sw))+`<p>${S.sw?"높이 <b>45cm</b>, 떠나는 속도는 3.0m/s예요. 팔 덕분에 속도가 조금 늘었어요.":"높이 <b>40cm</b>, 떠나는 속도는 2.8m/s예요."}</p>`,
       r:`팔이 돕는 정도는 사람과 동작마다 달라요. 여기 숫자는 예시예요.`,
       scene:S=>{ const h=(S.sw?.45:.4)*PX, pose=S.sw?{arm:165,armb:165,elb:10,elbb:10}:{arm:15,armb:15,elb:80,elbb:80}, bar=part("bar","sh",160,0,{w:44,d:44,h:h*1.2,m:"sun",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,{leg1:air[0],leg2:air[1],air:h,...pose}),bar],L:[above(bar,S.sw?"45cm":"40cm",{tone:"sun"}),tag("lv",-70,0,S.sw?"3.0m/s":"2.8m/s",{tone:"mute"},34,60)],V:[[0,0,230]]}; }},
      {n:"체공 시간",k:"직접 해보기",h:"공중에 얼마나 떠 있을까요?",
       b:`<p>올라가는 시간과 내려오는 시간은 같아요. 올라가는 시간은 <b>√(2h ÷ g)</b>이고, 떠 있는 시간은 그 2배예요.</p>`,
       c:S=>{ const h=S.hj/100, up=Math.sqrt(2*h/G); return ctl(range("뛰는 높이","hj",S.hj,20,100,10,S.hj+"cm","20cm","100cm"))+`<p>올라가는 시간 √(2×${h.toFixed(1)}÷9.8) = ${up.toFixed(2)}초<br>떠 있는 시간 = 2×${up.toFixed(2)} = <b>${(2*up).toFixed(2)}초</b></p>`; },
       r:`떠 있는 시간을 재면 높이를 거꾸로 알 수 있어요. h = g × t² ÷ 8이에요.`,
       scene:S=>{ const h=S.hj/100, tt=2*Math.sqrt(2*h/G), a=part("sport2Body","a",-70,0,{leg1:air[0],leg2:air[1],air:h*PX,arm:150,armb:150,elb:20,elbb:20}), ck=part("clock","ck",160,0,{t:tt,w:80,d:80,h:96});
         return {B:[gnd(),a,ck],L:[above(ck,tt.toFixed(2)+"초",{tone:"sun"}),tag("lh",-70,0,"높이 "+S.hj+"cm",{tone:"mute"},34,60)],V:[[0,0,240]]}; }},
      {n:"종목 짝짓기",k:"직접 해보기",h:"어느 종목의 점프일까요?",legend:EX,
       b:`<p>종목마다 점프의 쓰임이 달라요. 설명을 고르고, 어느 종목인지 맞혀 봐요.</p>`,
       c:S=>{ const q=Q[S.q]; return ctl(picks("설명","q",["1번","2번","3번"],S.q)+GAP+picks("어느 종목일까요?","a",SPORTS,S.a))+`<p>“${q[0]}”</p><p>${S.a<0?"종목을 눌러 보세요.":(S.a===q[1]?"<b>맞아요.</b> ":"<b>아니에요.</b> ")+`답은 ${SPORTS[q[1]]}예요. ${q[2]}`}</p>`; },
       scene:S=>{ const p=props(S), px=[-200,0,200], B=[...p.B]; if(S.a>=0) B.push(part("sport2Body","jp",px[S.a]+10,110,{leg1:air[0],leg2:air[1],air:40,arm:150,armb:150,elb:20,elbb:20}));
         return {B,L:p.L,V:[[-200,0,160],[200,0,160],[0,150,0]]}; }}
    ]};
})();

const JOINTFORCE=(()=>{
  const {tag}=ART.sport2Body.k, G=9.8, MASS=60, BW=MASS*G, PX=160;
  const MODES=["서 있기","걷기","달리기"], MULT=[1,1.2,2.5];
  const POSE=[{},{leg1:[22,6],leg2:[-18,12],arm:25,armb:-25,elb:20,elbb:20},{leg1:[34,70],leg2:[-28,105],lean:8,arm:50,armb:-50,elb:80,elbb:80,air:6}];
  const LAND=[["다리를 쭉 편 채",.05,[0,0]],["무릎을 조금 굽혀",.15,[22,44]],["무릎을 깊이 굽혀",.30,[48,96]]];
  const V=Math.sqrt(2*G*.4), force=t=>MASS*(V/t+G), quad=f=>BW/2*10*Math.sin(f*Math.PI/180);
  const PH=[["공중이에요","아직 힘이 없어요. 몸은 2.8m/s로 내려와요."],["발이 닿아요","땅이 몸을 밀기 시작해요. 발목이 먼저 굽어요."],["무릎과 엉덩이","관절이 굽으며 근육이 늘어나요. 근육이 에너지를 받아내요."],["가장 깊은 곳","몸이 멈춰요. 받은 에너지는 대부분 열이 돼요."]];
  const PHP=[{leg1:[8,40],leg2:[0,30],air:36},{leg1:[0,0],leg2:[0,0],lean:0},{leg1:[26,52],leg2:[26,52],lean:18},{leg1:[50,100],leg2:[50,100],lean:35}];
  const gnd=()=>part("pad","gd",0,0,{w:520,d:150,h:2});
  const STRIDE_LEN=[.7,1];
  return {id:"joint-force",title:"관절에 걸리는 힘",sub:"한 걸음마다 땅이 몸을 밀어 올려요. 그 힘은 관절이 받아요.",legend:SIM,key:"지면 반력 무릎 착지 충격 시간 근육 반복 부담",
    init:()=>({step:0,m:1,kn:30,lm:1,lt:15,ph:0,hh:40,wk:0,km:5}),
    goals:[["땅이 미는 힘",0],["무릎 각도와 힘",1],["착지 방식 비교",2],["충격 시간 계산",3],["근육이 받아내요",4],["높이와 충격",5],["반복되는 부담",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["땅이 미는 힘",num(BW*MULT[S.m])+"N",1],["체중의 몇 배",MULT[S.m]+"배",1]];
      if(s===1) return [["무릎 굽힘",S.kn+"도",0],["허벅지 앞 근육 힘",num(quad(S.kn))+"N",1]];
      if(s===2) return [["멈추는 시간",LAND[S.lm][1]+"초",0],["땅이 미는 힘",num(force(LAND[S.lm][1]))+"N",1]];
      if(s===3) return [["멈추는 시간",(S.lt/100).toFixed(2)+"초",0],["땅이 미는 힘",num(force(S.lt/100))+"N",1]];
      if(s===4) return [["받아낼 에너지",num(MASS*G*.4)+"J",1],["지금",PH[S.ph][0],0]];
      if(s===5) return [["떨어진 높이",S.hh+"cm",0],["받아낼 에너지",num(MASS*G*S.hh/100)+"J",1]];
      return [["한 발이 닿는 횟수",num(S.km*1000/STRIDE_LEN[S.wk]/2)+"번",1],["한 번의 힘",MULT[S.wk+1]+"배",0]]; },
    steps:[
      {n:"땅의 힘",k:"직접 해보기",h:"발이 누르면 땅도 밀어요",legend:EX,
       b:`<p>발이 땅을 누르면, 땅도 같은 크기로 발을 밀어 올려요. 이 힘이 몸무게의 몇 배인지 60kg인 사람으로 봐요.</p>`,
       c:S=>ctl(picks("움직임","m",MODES,S.m))+`<p>땅이 미는 가장 큰 힘은 약 <b>${num(BW*MULT[S.m])}N</b>, 체중의 <b>${MULT[S.m]}배</b>예요. ${["가만히 서 있으면 체중과 같아요.","걸을 때는 체중보다 조금 커요.","달릴 때는 체중의 두세 배까지 커져요."][S.m]}</p>`,
       r:`발이 닿는 순간의 가장 큰 값이에요. 속도, 신발, 사람에 따라 크게 달라요.`,
       scene:S=>{ const F=BW*MULT[S.m], bar=part("bar","fb",160,0,{w:44,d:44,h:F/10,m:"bad",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,POSE[S.m]),{id:"bw",x:138,y:-22,z:0,w:44,d:44,h:BW/10,tone:"ghost"},bar],L:[above(bar,num(F)+"N",{tone:"bad"}),tag("lw",160,0,"체중 588N",{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"무릎 각도",k:"직접 해보기",h:"무릎을 굽힐수록 근육이 애써요",legend:"몸무게 60kg, 한 다리에 절반이 실린다고 단순하게 계산했어요.",
       b:`<p>무릎을 굽히면 몸무게가 무릎을 꺾으려는 힘이 커져요. 이걸 버티려면 허벅지 앞 근육이 더 세게 당겨야 해요.</p>`,
       c:S=>ctl(range("무릎 굽힘","kn",S.kn,0,70,5,S.kn+"도","펴짐","깊이"))+`<p>근육 힘 = ${num1(BW/2)}N × 0.4m × sin(${S.kn}°) ÷ 0.04m<br>= <b>${num(quad(S.kn))}N</b>, 체중의 ${num1(quad(S.kn)/BW)}배</p>`,
       r:`단순한 모형이라 실제와 달라요. 그래도 무릎이 많이 굽을수록 부담이 커지는 방향은 같아요.`,
       scene:S=>{ const F=quad(S.kn), bar=part("bar","fb",160,0,{w:44,d:44,h:Math.max(4,F/16),m:"bad",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,{leg1:[S.kn,2*S.kn],leg2:[S.kn,2*S.kn],lean:S.kn*.7,arm:20,armb:20,elb:70,elbb:70}),bar],L:[above(bar,num(F)+"N",{tone:"bad"}),tag("lk",-70,0,"굽힘 "+S.kn+"도",{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"착지 방식",k:"직접 해보기",h:"같은 높이, 다른 충격",legend:EX,
       b:`<p>40cm 높이에서 뛰어내려요. 몸이 멈추는 데 걸리는 시간은 착지 방식마다 달라요. 어느 쪽이 충격이 클까요?</p>`,
       c:S=>ctl(picks("착지 방식","lm",LAND.map(l=>l[0]),S.lm))+`<p>멈추는 데 ${LAND[S.lm][1]}초가 걸려서 땅이 미는 힘은 체중의 <b>${num1(force(LAND[S.lm][1])/BW)}배</b>예요.</p>`,
       r:`똑같은 속도를 멈춰야 하니, 시간이 길수록 힘이 줄어요. 다음 단계에서 계산해 봐요.`,
       scene:S=>{ const L=LAND[S.lm], B=chart(LAND.map(l=>force(l[1])),{x:120,y:0,sp:70,w:44,d:44,unit:1/25,id:"lb",lag:30,tone:i=>i===S.lm?"sun":"bad"});
         return {B:[gnd(),part("sport2Body","a",-80,0,{leg1:L[2],leg2:L[2],lean:L[2][0]*.7,arm:30,armb:30,elb:40,elbb:40}),...B],L:[above(B[S.lm],num1(force(L[1])/BW)+"배",{tone:"sun"}),tag("ll",-80,0,L[0],{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"충격 시간",k:"직접 해보기",h:"힘 × 시간 = 몸무게 × 속도",
       b:`<p>떨어지며 얻은 속도를 0으로 멈추는 일이에요. 40cm에서는 속도가 √(2×9.8×0.4) = <b>2.8m/s</b>예요. 멈추는 시간을 바꿔 봐요.</p>`,
       c:S=>{ const t=S.lt/100, F=force(t); return ctl(range("멈추는 시간","lt",S.lt,5,40,5,t.toFixed(2)+"초","0.05초","0.40초"))+`<p>힘 = 60×2.8 ÷ ${t.toFixed(2)} + 588 = <b>${num(F)}N</b><br>체중의 ${num1(F/BW)}배예요.</p>`; },
       r:`체중을 뺀 멈춤 힘은 시간이 2배면 절반이 돼요. 그래서 무릎을 굽혀 시간을 벌어요.`,
       scene:S=>{ const t=S.lt/100, F=force(t), th=Math.max(0,(S.lt-5)/35*55), bar=part("bar","fb",160,0,{w:44,d:44,h:F/25,m:"bad",grow:1});
         return {B:[gnd(),part("sport2Body","a",-70,0,{leg1:[th,2*th],leg2:[th,2*th],lean:th*.7,arm:30,armb:30,elb:40,elbb:40}),{id:"bw",x:138,y:-22,z:0,w:44,d:44,h:BW/25,tone:"ghost"},bar],L:[above(bar,num(F)+"N",{tone:"bad"}),tag("lt",-70,0,t.toFixed(2)+"초",{tone:"mute"},34,60)],V:[[0,0,190]]}; }},
      {n:"근육의 몫",k:"직접 해보기",h:"관절과 근육이 나눠 받아요",legend:SIM,
       b:`<p>40cm 높이에서 내려오는 몸에는 <b>${num(MASS*G*.4)}J</b>의 에너지가 있어요(m×g×h). 착지하는 순간을 한 칸씩 따라가 봐요.</p>`,
       c:S=>ctl(range("착지 순간","ph",S.ph,0,3,1,PH[S.ph][0],"공중","깊이"))+`<p>${PH[S.ph][1]}</p>`,
       r:`근육이 늘어나며 힘을 내는 일을 하고, 힘줄도 늘었다 줄어요. 한 관절만 일하지 않아요.`,
       scene:S=>({B:[gnd(),part("sport2Body","a",-30,0,{...PHP[S.ph],arm:30,armb:30,elb:40,elbb:40})],L:[tag("le",-30,0,S.ph?"받아낸 에너지 "+num(MASS*G*.4)+"J":"에너지 "+num(MASS*G*.4)+"J",{tone:S.ph?"bad":"sun"},34,60)],V:[[0,0,190]]})},
      {n:"높이와 충격",k:"직접 해보기",h:"더 높은 곳에서 내려오면",
       b:`<p>무릎을 굽혀 <b>25cm</b>를 움직이며 멈춘다고 해요. 뛰어내린 높이가 달라지면 받아낼 에너지와 힘은 어떻게 변할까요?</p>`,
       c:S=>{ const h=S.hh/100, F=BW*(h/.25+1); return ctl(range("떨어진 높이","hh",S.hh,10,80,10,S.hh+"cm","10cm","80cm"))+`<p>속도 ${num1(Math.sqrt(2*G*h))}m/s, 에너지 ${num(MASS*G*h)}J<br>힘 = 588 × (${h.toFixed(1)}÷0.25 + 1) = <b>${num(F)}N</b></p><p>체중의 ${num1(F/BW)}배예요.</p>`; },
       r:`거리를 멈추는 데 쓸수록 힘이 작아요. 같은 높이라도 무릎을 안 굽히면 힘이 몇 배로 늘어요.`,
       scene:S=>{ const h=S.hh/100, F=BW*(h/.25+1), bar=part("bar","fb",170,0,{w:44,d:44,h:F/20,m:"bad",grow:1});
         return {B:[gnd(),{id:"pf",x:-250,y:-45,z:0,w:90,d:90,h:h*PX,tone:"thin"},part("sport2Body","a",-205,0,{z:h*PX,arm:30,armb:30,elb:40,elbb:40}),part("sport2Body","b",-20,0,{leg1:[40,80],leg2:[40,80],lean:28,arm:30,armb:30,elb:40,elbb:40}),bar],L:[above(bar,num(F)+"N",{tone:"bad"}),tag("lh",-250,h*PX,S.hh+"cm",{tone:"sun"},-26,0)],V:[[0,0,190]]}; }},
      {n:"쌓이는 부담",k:"직접 해보기",h:"걸음이 쌓이면 부담도 쌓여요",legend:"걸음 길이는 걷기 0.7m, 달리기 1.0m로 가정한 예시예요.",
       b:`<p>한 걸음의 힘이 작아도 수천 번 쌓이면 달라져요. 걷기와 달리기로 같은 거리를 갈 때 한 발이 땅에 닿는 횟수를 세 봐요.</p>`,
       c:S=>{ const n=S.km*1000/STRIDE_LEN[S.wk]/2; return ctl(picks("움직임","wk",["걷기","달리기"],S.wk)+GAP+range("거리","km",S.km,1,10,1,S.km+"km","1km","10km"))+`<p>한 발이 닿는 횟수 = ${S.km*1000} ÷ ${STRIDE_LEN[S.wk]} ÷ 2 = <b>${num(n)}번</b>, 한 번에 체중의 ${MULT[S.wk+1]}배예요.</p>`; },
       r:`아프거나 다친 곳이 있으면 무리하지 말고 전문가와 상의해요. 이 앱은 치료법을 알려 주지 않아요.`,
       scene:S=>{ const n=S.km*1000/STRIDE_LEN[S.wk]/2, a=part("bar","fb",70,0,{w:44,d:44,h:MULT[S.wk+1]*30,m:"bad",grow:1}), b=part("bar","nb",250,0,{w:44,d:44,h:Math.max(6,n/32),m:"sun",grow:1});
         return {B:[gnd(),part("sport2Body","a",-100,0,POSE[S.wk+1]),a,b],L:[above(a,"힘 "+MULT[S.wk+1]+"배",{tone:"bad"}),above(b,num(n)+"번",{tone:"sun"})],V:[[0,0,230]]}; }}
    ]};
})();

const STRIDE=(()=>{
  const {tag}=ART.sport2Body.k, M=80;   // 1m = 80칸
  const mmss=s=>{ const t=Math.round(s); return Math.floor(t/60)+":"+String(t%60).padStart(2,"0"); };
  const track=()=>part("sport2Track","tr",0,0,{w:600,d:110,h:8,ticks:10});
  // 발자국: 간격 L(m), 왼발 오른발이 번갈아 찍혀요
  const prints=(n,L,x0=-250)=>seq(n,i=>({id:"fp"+i,x:x0+i*L*M,y:i%2?8:-26,z:8,w:18,d:12,h:2,tone:"sun"}));
  const spread=L=>Math.asin(Math.min(.95,L*M/148))*180/Math.PI;
  const run=(L,o={})=>{ const a=spread(L); return {leg1:[a,8],leg2:[-a,28],lean:6,arm:-a*.8,armb:a*.8,elb:70,elbb:70,...o}; };
  const MODES=[["걷기",.7,110,{leg1:[20,5],leg2:[-16,10],arm:22,armb:-22,elb:15,elbb:15}],["가볍게 달리기",.95,160,{leg1:[32,60],leg2:[-26,100],lean:8,arm:50,armb:-50,elb:80,elbb:80,air:5}],["빠르게 달리기",1.3,190,{leg1:[44,70],leg2:[-34,110],lean:14,arm:60,armb:-60,elb:85,elbb:85,air:8}]];
  const spd=(L,c)=>L*c/60;
  return {id:"stride",title:"보폭과 걸음 수",sub:"달리는 속도는 한 걸음의 길이와 걸음의 횟수가 정해요.",legend:SIM,key:"보폭 걸음 수 케이던스 속도 평균 속도 5km",
    init:()=>({step:0,L:110,cad:170,fc:170,ov:10,md:1,v:10,mn:30,t5:25}),
    goals:[["보폭과 걸음 수",0],["속도 계산하기",1],["같은 속도 여러 조합",2],["길게 뻗는 보폭의 한계",3],["걸음 수 예시",4],["시간당 거리",5],["5km 기록 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["보폭","1.0m",0],["걸음 수","초당 3번",0],["속도","3.0m/s",1]];
      if(s===1) return [["속도",spd(S.L/100,S.cad).toFixed(2)+"m/s",1],["시속",num1(spd(S.L/100,S.cad)*3.6)+"km/h",1]];
      if(s===2) return [["보폭",(3/(S.fc/60)).toFixed(2)+"m",1],["걸음 수","분당 "+S.fc+"번",0]];
      if(s===3) return [["앞에 닿는 거리",num1(90*Math.sin(S.ov*Math.PI/180))+"cm",1],["브레이크",S.ov<8?"약해요":"걸려요",1]];
      if(s===4) return [["보폭",MODES[S.md][1]+"m",0],["속도",spd(MODES[S.md][1],MODES[S.md][2]).toFixed(1)+"m/s",1]];
      if(s===5) return [["달린 거리",num1(S.v*S.mn/60)+"km",1],["시간",S.mn+"분",0]];
      return [["평균 속도",num1(300/S.t5)+"km/h",1],["1km 페이스",mmss(S.t5*12),1]]; },
    steps:[
      {n:"한 걸음",k:"개념",h:"한 걸음의 길이가 보폭이에요",legend:EX,
       b:`<p>달리기는 걸음의 반복이에요. 한 걸음에 가는 거리가 <b>보폭</b>, 1초에 딛는 걸음이 <b>걸음 수</b>예요.</p><p>그러면 속도는 <b>보폭 × 걸음 수</b>예요.</p>`,
       r:`1.0m씩 초당 3걸음이면 1초에 3m, 시속으로 10.8km예요.`,
       scene:()=>{ const L=1, a=part("sport2Body","a",-250+L*M+20,0,{...run(L),z:8}), P=prints(4,L), w=[{p:[[-241,-20,9],[-241+L*M,-20,9]],tone:"sun",arrow:1}];
         return {B:[track(),a,...P],L:[tag("lb",-241+L*M/2,9,"보폭 1.0m",{tone:"sun"},-30,-20)],W:w,V:[[-300,0,0],[300,0,150]]}; }},
      {n:"속도 계산",k:"직접 해보기",h:"보폭 × 걸음 수 = 속도",
       b:`<p>보폭과 분당 걸음 수를 바꿔 속도를 구해 봐요. 1분에 가는 거리를 구한 뒤 60으로 나누면 초속이에요.</p>`,
       c:S=>{ const v=spd(S.L/100,S.cad); return ctl(range("보폭","L",S.L,60,160,5,(S.L/100).toFixed(2)+"m","0.6m","1.6m")+range("분당 걸음 수","cad",S.cad,120,200,5,S.cad+"번","120","200"))+`<p>${(S.L/100).toFixed(2)}m × ${S.cad} = ${num1(S.L/100*S.cad)}m/분<br>÷ 60 = <b>${v.toFixed(2)}m/s</b> = <b>${num1(v*3.6)}km/h</b></p>`; },
       r:`초속에 3.6을 곱하면 시속이에요. 1m/s는 시속 3.6km예요.`,
       scene:S=>{ const L=S.L/100, v=spd(L,S.cad), a=part("sport2Body","a",-250+L*M+20,0,{...run(L),z:8});
         return {B:[track(),a,...prints(5,L)],L:[tag("lv",-250+L*M+20,160,v.toFixed(2)+"m/s",{tone:"sun"},-26)],V:[[-300,0,0],[300,0,170]]}; }},
      {n:"같은 속도",k:"직접 해보기",h:"조합은 여러 가지예요",legend:EX,
       b:`<p>속도 3.0m/s(시속 10.8km)로 달리려고 해요. 걸음 수를 바꾸면 보폭은 얼마여야 할까요?</p>`,
       c:S=>{ const L=3/(S.fc/60); return ctl(range("분당 걸음 수","fc",S.fc,140,200,5,S.fc+"번","140","200"))+`<p>보폭 = 3.0 ÷ (${S.fc}÷60) = <b>${L.toFixed(2)}m</b></p><p>걸음 수를 늘리면 보폭이 짧아도 같은 속도예요.</p>`; },
       r:`어느 조합이 좋은지는 사람마다 달라요. 편안하게 유지할 수 있는 쪽이 좋아요.`,
       scene:S=>{ const L=3/(S.fc/60); return {B:[track(),part("sport2Body","a",-250+L*M+20,0,{...run(L),z:8}),...prints(5,L)],L:[tag("lv",-250+L*M+20,160,"보폭 "+L.toFixed(2)+"m",{tone:"sun"},-26)],V:[[-300,0,0],[300,0,170]]}; }},
      {n:"뻗기의 한계",k:"직접 해보기",h:"발을 앞에 뻗으면 브레이크예요",
       b:`<p>보폭을 늘리려고 발을 몸 앞쪽에 뻗으면 어떻게 될까요? 발이 몸 중심보다 <b>앞</b>에 닿으면 땅이 몸을 뒤로 밀어요.</p>`,
       c:S=>{ const d=90*Math.sin(S.ov*Math.PI/180); return ctl(range("발을 뻗은 각","ov",S.ov,0,30,5,S.ov+"도","0도","30도"))+`<p>앞에 닿는 거리 = 90cm × sin ${S.ov}° = <b>${num1(d)}cm</b></p><p>${S.ov<8?"몸 바로 아래에 가까워서 브레이크가 약해요.":"브레이크가 걸려서 보폭은 길어도 속도는 깎여요."}</p>`; },
       r:`빠른 사람은 발을 더 뻗기보다 땅을 힘 있게 밀어서 보폭을 키우는 경우가 많아요.`,
       scene:S=>{ const th=S.ov, fx=-30+74*Math.sin(th*Math.PI/180), a=part("sport2Body","a",-30,0,{leg1:[th,0],leg2:[-12,50],lean:4,arm:20,armb:-20,elb:70,elbb:70,z:8});
         return {B:[track(),a,{id:"hipm",x:-33,y:-50,z:8,w:6,d:100,h:3,tone:"ghost"}],L:[tag("lo",fx,8,"브레이크",{tone:th<8?"ok":"bad"},-48,12)],W:th>=8?[{p:[[fx+30,12,10],[fx-30,12,10]],tone:"bad",arrow:1}]:[],V:[[-300,0,0],[300,0,170]]}; }},
      {n:"걸음 수 예시",k:"직접 해보기",h:"움직임마다 걸음이 달라요",legend:EX,
       b:`<p>1분 동안 딛는 걸음이 <b>걸음 수(케이던스)</b>예요. 걷기, 가볍게 달리기, 빠르게 달리기의 흔한 예시로 속도를 구해 봐요.</p>`,
       c:S=>{ const m=MODES[S.md], v=spd(m[1],m[2]); return ctl(picks("움직임","md",MODES.map(x=>x[0]),S.md))+`<p>보폭 ${m[1]}m × 분당 ${m[2]}걸음 ÷ 60 = <b>${v.toFixed(1)}m/s</b>, 시속 ${num1(v*3.6)}km예요.</p>`; },
       r:`사람의 키와 몸 상태에 따라 크게 달라요. 숫자는 흔한 범위의 예시예요.`,
       scene:S=>{ const m=MODES[S.md], v=spd(m[1],m[2]); return {B:[track(),part("sport2Body","a",-250+m[1]*M+20,0,{...m[3],z:8}),...prints(5,m[1])],L:[tag("lv",-250+m[1]*M+20,170,m[0]+" "+v.toFixed(1)+"m/s",{tone:"sun"},-26)],V:[[-300,0,0],[300,0,180]]}; }},
      {n:"시간당 거리",k:"직접 해보기",h:"속도 × 시간 = 거리",
       b:`<p>속도가 시속으로 주어지면 <b>거리 = 속도 × 시간</b>으로 얼마나 갔는지 알 수 있어요. 시간은 시간 단위로 바꿔서 곱해요.</p>`,
       c:S=>{ const D=S.v*S.mn/60; return ctl(range("속도","v",S.v,6,16,1,S.v+"km/h","6","16")+range("달린 시간","mn",S.mn,10,90,5,S.mn+"분","10분","90분"))+`<p>${S.v}km/h × ${(S.mn/60).toFixed(2)}시간 = <b>${num1(D)}km</b></p><p>5km를 가려면 ${Math.round(5/S.v*60)}분이 걸려요.</p>`; },
       scene:S=>{ const D=S.v*S.mn/60, bar=part("bar","db",190,0,{w:50,d:50,h:Math.max(6,D*8),m:"sun",grow:1}), ck=part("clock","ck",30,0,{t:S.mn/60,w:80,d:80,h:96});
         return {B:[part("sport2Body","a",-130,0,run(1)),ck,bar],L:[above(bar,num1(D)+"km",{tone:"sun"}),above(ck,S.mn+"분",{tone:"mute"})],V:[[0,0,230]]}; }},
      {n:"5km 기록",k:"직접 해보기",h:"기록에서 평균 속도를 읽어요",legend:EX,
       b:`<p>5km 기록을 알면 평균 속도를 구할 수 있어요. 기록을 바꿔 보고 이 속도에 필요한 보폭도 어림해 봐요.</p>`,
       c:S=>{ const v=300/S.t5, L=v/3.6/(170/60); return ctl(range("5km 기록","t5",S.t5,18,45,1,S.t5+"분","18분","45분"))+`<p>5 ÷ (${S.t5}÷60) = <b>${num1(v)}km/h</b>, 1km마다 <b>${mmss(S.t5*12)}</b>예요.</p><p>분당 170걸음이면 보폭은 약 <b>${L.toFixed(2)}m</b>예요.</p>`; },
       r:`기록은 평균이에요. 출발과 오르막, 지칠 때마다 보폭이 계속 바뀌어요.`,
       scene:S=>{ const v=300/S.t5, L=v/3.6/(170/60), ck=part("clock","ck",190,-20,{t:S.t5/60,w:80,d:80,h:96,z:8});
         return {B:[track(),part("sport2Body","a",-250+L*M+20,0,{...run(L),z:8}),...prints(4,L),ck],L:[above(ck,S.t5+"분",{tone:"sun"}),tag("lv",-250+L*M+20,160,num1(v)+"km/h",{tone:"mute"},-26)],V:[[-300,0,0],[300,0,170]]}; }}
    ]};
})();

const SPRINT=(()=>{
  const {tag}=ART.sport2Body.k, G=9.8, M=6;   // 1m = 6칸 (트랙 100m = 600칸)
  const pos=(vm,tau,t)=>t<=0?0:vm*(t-tau*(1-Math.exp(-t/tau))), vel=(vm,tau,t)=>t<=0?0:vm*(1-Math.exp(-t/tau));
  const timeAt=memo((vm,tau,x)=>{ let a=0, b=60; for(let i=0;i<50;i++){ const m=(a+b)/2; if(pos(vm,tau,m)<x) a=m; else b=m; } return (a+b)/2; });
  const RUN=[["동호인",6.5,1.2],["학교 선수",8,1.3],["잘 달리는 사람",10,1.4]];
  const split=(r,i)=>{ const [,vm,tau]=RUN[r], t=timeAt(vm,tau,i*10)-timeAt(vm,tau,(i-1)*10); return {t,v:10/t}; };
  const track=(y=0)=>part("sport2Track","tr"+y,0,y,{w:600,d:100,h:8,ticks:10});
  const px=m=>-300+m*M;
  const contact=v=>.21-(v-5)*.022, freq=v=>3+(v-5)*.28, avgF=v=>1/freq(v)/contact(v);
  const ABIL=["폭발적인 속도","오래 버티는 힘","빠른 방향 전환"], SPORTS=[["100m 달리기",0,"출발에서 가속하고 최고 속도까지 올리는 짧은 승부예요."],["마라톤",1,"느려 보여도 두 시간 넘게 같은 속도를 이어 가야 해서 효율과 지구력이 중요해요."],["축구",2,"짧게 달려 가속하고, 멈추고, 방향을 바꾸는 일이 계속 이어져요."]];
  const sportPoses=[{leg1:[40,80],leg2:[-30,105],lean:22,arm:60,armb:-60,elb:85,elbb:85,air:6},{leg1:[12,25],leg2:[-10,35],lean:3,arm:15,armb:-15,elb:80,elbb:80},{leg1:[28,65],leg2:[-18,50],lean:15,arm:40,armb:-30,elb:70,elbb:60}];
  const REF=.15, V0=RUN[1];
  return {id:"sprint",title:"빨리 달리기",sub:"출발에서 속도를 올리고, 최고 속도에 닿고, 끝까지 버텨요.",legend:SIM,key:"가속 최고 속도 접지 시간 100m 구간 기록 몸 기울기 반응 시간",
    init:()=>({step:0,vm:80,tau:13,sp:8,rn:1,sg:1,ac:5,pk:0,sq:-1,rt:15}),
    changed:(S,k)=>{ if(k==="pk") S.sq=-1; },
    goals:[["출발에서 속도 올리기",0],["최고 속도에 닿는 거리",1],["땅 닿는 시간과 힘",2],["100m를 구간으로 쪼개기",3],["몸을 기울이는 까닭",4],["종목마다 다른 달리기",5],["출발 반응 시간",6]],
    hud:S=>{ const s=S.step, vm=S.vm/10, tau=S.tau/10;
      if(s===0) return [["속도","0 → 최고",0],["몸 기울기","큼 → 작음",1]];
      if(s===1) return [["최고 속도의 95%",num1(3*tau)+"초",1],["그때까지 거리",num1(pos(vm,tau,3*tau))+"m",1]];
      if(s===2) return [["땅에 닿는 시간",Math.round(contact(S.sp)*1000)+"ms",1],["평균으로 누르는 힘",num1(avgF(S.sp))+"배",1]];
      if(s===3) return [["100m 기록",timeAt(RUN[S.rn][1],RUN[S.rn][2],100).toFixed(2)+"초",0],["고른 구간 속도",split(S.rn,S.sg).v.toFixed(1)+"m/s",1]];
      if(s===4) return [["가속",S.ac+"m/s²",0],["몸 기울기",Math.round(Math.atan(S.ac/G)*180/Math.PI)+"도",1]];
      if(s===5) return [["달리기",SPORTS[S.pk][0],0],["내 답",S.sq<0?"–":"골랐어요",1]];
      return [["내 기록",(S.rt/100+timeAt(V0[1],V0[2],100)).toFixed(2)+"초",1],["달린 시간",timeAt(V0[1],V0[2],100).toFixed(2)+"초",0]]; },
    steps:[
      {n:"출발",k:"개념",h:"처음에는 속도가 빨리 늘어요",legend:EX,
       b:`<p>100m는 멈춘 상태에서 출발해요. 처음에는 속도가 빠르게 늘고, 어느 순간부터는 거의 그대로예요.</p><p>몸이 기울어진 정도도 달라져요.</p>`,
       r:`최고 속도에 닿은 뒤에는 속도를 지키는 일이 중요해서, 마지막 구간에 조금 느려지는 선수가 많아요.`,
       scene:()=>({B:[track(),part("sport2Body","a",px(8),0,{...sportPoses[0],lean:38,leg2:[-38,5],leg1:[50,100],air:0,z:8}),part("sport2Body","b",px(45),0,{...sportPoses[0],lean:15,leg2:[-18,40],z:8}),part("sport2Body","c",px(85),0,{...sportPoses[0],lean:4,leg2:[-14,60],z:8})],L:[tag("l0",px(8),8,"출발",{tone:"mute"},34,60),tag("l1",px(45),8,"가속 중",{tone:"sun"},34,60),tag("l2",px(85),8,"최고 속도",{tone:"ok"},34,60)],V:[[-300,0,0],[300,0,170]]})},
      {n:"가속 모델",k:"직접 해보기",h:"최고 속도에는 언제 닿을까요?",
       b:`<p>속도가 v = 최고 속도 × (1 − e<sup>−t/τ</sup>)로 오른다고 봐요. τ(타우)가 작을수록 빨리 가속해요. 95%에는 약 3τ초에 닿아요.</p>`,
       c:S=>{ const vm=S.vm/10, tau=S.tau/10; return ctl(range("최고 속도","vm",S.vm,60,110,5,vm.toFixed(1)+"m/s","6.0","11.0")+range("가속의 느긋함 τ","tau",S.tau,8,16,1,tau.toFixed(1)+"초","빠름","느림"))+`<p>3×${tau.toFixed(1)} = ${(3*tau).toFixed(1)}초 뒤 거리 = <b>${num1(pos(vm,tau,3*tau))}m</b></p><p>100m 기록은 ${timeAt(vm,tau,100).toFixed(2)}초예요.</p>`; },
       r:`가장 단순한 모형이에요. 실제로는 반응 시간과 걸음마다 달라지는 속도가 더해져요.`,
       scene:S=>{ const vm=S.vm/10, tau=S.tau/10, x=pos(vm,tau,3*tau), mk={id:"mk",x:px(x),y:-50,z:8,w:5,d:100,h:3,tone:"sun"};
         return {B:[track(),mk,part("sport2Body","a",px(x),0,{...sportPoses[0],lean:6,z:8})],L:[tag("lx",px(x),8,num1(x)+"m",{tone:"sun"},-150,-55)],V:[[-300,0,0],[300,0,170]]}; }},
      {n:"땅 닿는 시간",k:"직접 해보기",h:"빠를수록 짧게, 세게 눌러요",legend:"접지 시간과 걸음 수는 흔한 범위로 어림한 값이에요.",
       b:`<p>빨리 달릴수록 발이 땅에 닿아 있는 시간은 짧아져요. 그런데 한 걸음 동안 몸무게를 받쳐 줘야 하니, 짧은 시간에 더 센 힘으로 눌러요.</p>`,
       c:S=>{ const t=contact(S.sp), T=1/freq(S.sp); return ctl(range("달리는 속도","sp",S.sp,4,11,1,S.sp+"m/s","4","11"))+`<p>닿는 시간 ${Math.round(t*1000)}ms, 한 걸음 ${Math.round(T*1000)}ms<br>평균 힘 = 체중 × ${T.toFixed(2)} ÷ ${t.toFixed(2)} = <b>체중의 ${num1(avgF(S.sp))}배</b></p>`; },
       r:`가장 센 순간은 평균의 1.5배쯤이에요. 걸음 사이 공중에 뜨는 시간이 있어서 그래요.`,
       scene:S=>{ const F=avgF(S.sp), bar={...part("bar","fb",190,0,{w:44,d:44,h:F*45,m:"bad",grow:1}),z:8};
         return {B:[track(),part("sport2Body","a",-60,0,{leg1:[6,10],leg2:[-30,110],lean:8+S.sp,arm:40,armb:-40,elb:80,elbb:80,z:8}),{id:"bw",x:168,y:-22,z:8,w:44,d:44,h:45,tone:"ghost"},bar],L:[above(bar,"체중의 "+num1(F)+"배",{tone:"bad"}),tag("lc",-60,8,Math.round(contact(S.sp)*1000)+"ms",{tone:"sun"},34,60)],V:[[-300,0,0],[300,0,190]]}; }},
      {n:"구간 쪼개기",k:"직접 해보기",h:"10m마다 걸린 시간을 읽어요",legend:EX,
       b:`<p>100m를 10m씩 잘라요. <b>속도 = 10m ÷ 구간 시간</b>이에요.</p>`,
       c:S=>{ const best=seq(10,i=>split(S.rn,i+1).v), bi=best.indexOf(Math.max(...best)), a=split(S.rn,S.sg), b=split(S.rn,bi+1);
         return ctl(picks("달리는 사람","rn",RUN.map(r=>r[0]),S.rn)+range("구간","sg",S.sg,1,10,1,`${(S.sg-1)*10}~${S.sg*10}m`,"처음","끝"))+table(["구간","시간","속도"],[["고른 구간",a.t.toFixed(2)+"초",a.v.toFixed(1)+"m/s"],["가장 빠른 곳",b.t.toFixed(2)+"초",b.v.toFixed(1)+"m/s"]]); },
       r:`처음 10m가 가장 오래 걸려요. 속도가 0에서 시작해요.`,
       scene:S=>{ const v=seq(10,i=>split(S.rn,i+1).v), B=chart(v,{y:-20,sp:52,w:38,d:50,unit:15,id:"sp",lag:20,tone:i=>i===S.sg-1?"sun":"acc"});
         return {B,L:[above(B[S.sg-1],v[S.sg-1].toFixed(1)+"m/s",{tone:"sun"})],V:[[0,0,170]]}; }},
      {n:"몸 기울기",k:"직접 해보기",h:"가속할수록 더 기울여요",
       b:`<p>빨리 가속하려면 땅이 몸을 앞으로도 밀어야 해요. 그 힘이 몸의 중심을 지나려면 몸이 기울어요. 기울기는 <b>atan(가속 ÷ 9.8)</b>이에요.</p>`,
       c:S=>{ const lean=Math.atan(S.ac/G)*180/Math.PI; return ctl(range("가속","ac",S.ac,0,8,1,S.ac+"m/s²","0","8"))+`<p>atan(${S.ac}÷9.8) = <b>${Math.round(lean)}도</b></p><p>${S.ac?`6m/s까지 ${(6/S.ac).toFixed(1)}초 걸려요.`:"가속이 0이면 몸이 똑바로 서요."}</p>`; },
       r:`속도가 오를수록 가속이 줄어서 몸이 점점 일어서요. 최고 속도에서는 거의 곧게 서 있어요.`,
       scene:S=>{ const l=Math.atan(S.ac/G)*180/Math.PI, r=l*Math.PI/180, fx=-74*Math.sin(r);
         return {B:[track(),part("sport2Body","a",0,0,{leg2:[-l,0],leg1:[Math.min(55,l+25),100],lean:l,arm:-l,armb:l,elb:80,elbb:80,z:8})],L:[tag("ll",fx,8,Math.round(l)+"도",{tone:"sun"},34,12)],W:[{p:[[fx,12,9],[fx+150*Math.sin(r),12,9+150*Math.cos(r)]],tone:"sun",arrow:1}],V:[[-300,0,0],[300,0,200]]}; }},
      {n:"종목 짝짓기",k:"직접 해보기",h:"달리기도 종목마다 달라요",legend:EX,
       b:`<p>같은 달리기여도 종목마다 필요한 능력이 달라요. 종목을 고르고, 가장 중요한 능력을 맞혀 봐요.</p>`,
       c:S=>ctl(picks("종목","pk",SPORTS.map(x=>x[0]),S.pk)+GAP+picks("가장 중요한 것","sq",ABIL,S.sq))+`<p>${S.sq<0?"능력을 하나 눌러 보세요.":(S.sq===SPORTS[S.pk][1]?"<b>맞아요.</b> ":"<b>아니에요.</b> ")+SPORTS[S.pk][2]}</p>`,
       scene:S=>{ const k=S.pk, ok=S.sq<0?"":S.sq===SPORTS[k][1]?"ok":"bad"; return {B:[part("pad","gd",0,0,{w:560,d:150,h:8}),...SPORTS.map((s,i)=>part("sport2Body","b"+i,-190+i*190,0,{...sportPoses[i],m:i===k?"sun":"navy",z:8}))],L:SPORTS.map((s,i)=>tag("t"+i,-190+i*190,8,s[0],{tone:i===k?(ok||"sun"):"mute"},34,60)),V:[[-300,0,0],[300,0,170]]}; }},
      {n:"출발 반응",k:"직접 해보기",h:"신호 뒤 0.1초가 따라붙어요",legend:EX,
       b:`<p>기록은 <b>반응 시간 + 달린 시간</b>이에요. 총소리가 난 뒤 몸이 움직이기까지 걸리는 반응 시간이 100m에서는 꽤 커요.</p>`,
       c:S=>{ const rt=S.rt/100, tr=timeAt(V0[1],V0[2],100), vf=vel(V0[1],V0[2],tr), d=(rt-REF)*vf;
         return ctl(range("내 반응 시간","rt",S.rt,10,30,1,rt.toFixed(2)+"초","0.10초","0.30초"))+`<p>기록 = ${rt.toFixed(2)} + ${tr.toFixed(2)} = <b>${(rt+tr).toFixed(2)}초</b></p><p>${Math.abs(d)<.005?"반응이 0.15초인 선수와 똑같이 들어와요.":`반응이 0.15초인 선수와 같은 달리기라면 결승선에서 약 <b>${num1(Math.abs(d))}m</b> ${d>0?"뒤":"앞"}예요.`}</p>`; },
       r:`반응 시간이 0.1초보다 짧으면 신호 전에 움직인 것으로 봐서 부정 출발이에요.`,
       scene:S=>{ const [,vm,tau]=V0, t=3, xa=pos(vm,tau,t-REF), xb=pos(vm,tau,t-S.rt/100);
         return {B:[part("sport2Track","t1",0,-65,{w:600,d:100,h:8,ticks:10}),part("sport2Track","t2",0,65,{w:600,d:100,h:8,ticks:10}),part("sport2Body","a",px(xa),-65,{...sportPoses[0],lean:20,z:8,m:"navy"}),part("sport2Body","b",px(xb),65,{...sportPoses[0],lean:20,z:8,m:"sun"})],L:[tag("la",px(xa),8,"반응 0.15초",{tone:"mute"},34,-65),tag("lb",px(xb),8,"반응 "+(S.rt/100).toFixed(2)+"초",{tone:"sun"},34,65)],V:[[-300,-120,0],[300,120,170]]}; }}
    ]};
})();

const ENDURE=(()=>{
  const {tag}=ART.sport2Body.k;
  const mmss=s=>{ const t=Math.round(s); return Math.floor(t/60)+":"+String(t%60).padStart(2,"0"); };
  // 5km 달리기 모형: 빠를수록 힘이 훨씬 빨리 닳고(속도의 4제곱), 지칠수록 같은 거리가 더 힘들어요. 힘이 바닥나면 계획 속도의 70%로 떨어져요.
  const race=(vb,mult)=>{ let u=1, t=0, wall=null; const kt=[0,0,0,0,0];
    for(let i=0;i<50;i++){ const k=Math.floor(i/10), c=2*(u-1), v=c>=1?.7*vb:vb*mult[k]; if(c>=1&&wall===null) wall=i*100; t+=100/v; kt[k]+=100/v; u*=Math.exp(.5*(.7906/5000)*100*(v/3.4)**4); }
    return {t,wall,v:kt.map(x=>1000/x),left:Math.max(0,1-2*(u-1))}; };
  const SHAPES=[["일정하게",[1,1,1,1,1]],["처음 빠르게",[1.10,1.04,1,.96,.90]],["처음 느리게",[.90,.96,1,1.04,1.10]]];
  const shape=i=>{ const m=SHAPES[i][1], s=m.reduce((a,x)=>a+1/x,0)/5; return m.map(x=>x*s); };
  const DIST=[["400m",40,"1~2분"],["800m",60,"2~4분"],["1500m",80,"4~8분"],["5km",95,"20~30분"],["10km",98,"40~60분"],["마라톤",99,"3~5시간"]];
  const ENV=[["평지",0,"기준이에요. 같은 힘으로 1km를 5:00에 달린다고 해요."],["오르막",20,"중력을 거슬러 올라야 해서, 같은 힘이면 속도가 느려져요."],["더운 날",15,"몸이 열을 식히느라 힘을 쓰고 땀도 흘려서, 같은 힘에도 속도가 떨어지기 쉬워요."],["맞바람",10,"공기가 몸을 막아서, 같은 힘이면 속도가 느려져요."]];
  const OPT=[["느리게",.95],["계획대로",1],["빠르게",1.05]];
  const plan=S=>[OPT[S.p1][1],OPT[S.p2][1],OPT[S.p2][1],OPT[S.p2][1],OPT[S.p3][1]];
  const pose={leg1:[32,60],leg2:[-26,100],lean:8,arm:50,armb:-50,elb:80,elbb:80,air:5};
  const gnd=()=>part("pad","gd",0,0,{w:560,d:150,h:2});
  const GOAL=1480, BASE=3.4;
  return {id:"endurance-pace",title:"오래 달리는 페이스",sub:"오래 달릴수록 속도를 나눠 쓰는 법이 기록을 정해요.",legend:SIM,key:"페이스 분 킬로 시속 변환 에너지 배분 더위 오르막 물 소금 레이스 전략",
    init:()=>({step:0,sh:0,vb:34,dd:3,pc:300,gm:50,ev:0,sw:10,dk:4,p1:1,p2:1,p3:1}),
    goals:[["속도를 나눠 쓰기",0],["거리와 에너지 길",1],["페이스에서 시속으로",2],["목표 기록에서 페이스로",3],["더위와 오르막",4],["물과 소금",5],["레이스 전략 짜기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const r=race(S.vb/10,shape(S.sh)); return [["완주 시간",mmss(r.t),1],["힘이 바닥난 곳",r.wall===null?"없어요":num1(r.wall/1000)+"km",1]]; }
      if(s===1) return [["유산소 길 몫",DIST[S.dd][1]+"%",1],["걸리는 시간",DIST[S.dd][2],0]];
      if(s===2) return [["페이스",mmss(S.pc)+"/km",0],["시속",num1(3600/S.pc)+"km/h",1]];
      if(s===3) return [["10km 목표",S.gm+"분",0],["페이스",mmss(S.gm*6)+"/km",1]];
      if(s===4) return [["기준 페이스","5:00/km",0],["이 조건",mmss(300+ENV[S.ev][1])+"/km",1]];
      if(s===5){ const l=Math.max(0,(S.sw-S.dk)/10*2); return [["체중 변화",l?"-"+num1(l)+"kg":"0kg",1]]; }
      const r=race(BASE,plan(S)); return [["완주 시간",mmss(r.t),1],["목표 24:40",r.t<=GOAL?"해냈어요":"못 했어요",1]]; },
    steps:[
      {n:"나눠 쓰기",k:"직접 해보기",h:"처음부터 달리면 끝에서 지쳐요",
       b:`<p>5km를 달려요. 속도를 나눠 쓰는 방법을 바꿔 봐요. 빠를수록 힘이 훨씬 빨리 닳는다고 모형을 세웠어요.</p>`,
       c:S=>{ const r=race(S.vb/10,shape(S.sh)); return ctl(picks("속도 나누기","sh",SHAPES.map(x=>x[0]),S.sh)+GAP+range("평균 목표 속도","vb",S.vb,30,38,1,(S.vb/10).toFixed(1)+"m/s","3.0","3.8"))+`<p>${r.wall===null?`힘이 남아요. 완주 <b>${mmss(r.t)}</b>.`:`${num1(r.wall/1000)}km에서 힘이 바닥났어요. 완주 <b>${mmss(r.t)}</b>.`}</p>`; },
       r:`가장 단순한 모형이에요. 일정하게 달리는 쪽이 같은 시간에 힘을 가장 적게 써요.`,
       scene:S=>{ const r=race(S.vb/10,shape(S.sh)), B=chart(r.v,{x:-80,y:0,sp:64,w:44,d:60,unit:34,id:"kv",lag:30,tone:i=>r.wall!==null&&r.wall<(i+1)*1000?"bad":"acc"}), bk=part("bucket","bk",240,0,{n:Math.round(r.left*10),max:10});
         return {B:[...B,bk],L:[tag("lk",-80,0,"1km마다 평균 속도",{tone:"mute"},34,70),above(bk,"남은 힘 "+Math.round(r.left*100)+"%",{tone:r.wall===null?"ok":"bad"})],V:[[0,0,150]]}; }},
      {n:"에너지 길",k:"직접 해보기",h:"오래 달릴수록 유산소 길이에요",legend:EX,
       b:`<p>1장에서 본 에너지 길을 떠올려 봐요. 거리가 길수록 달리는 시간이 길어져 유산소 길이 더 많이 맡아요. 거리를 골라 봐요.</p>`,
       c:S=>{ const d=DIST[S.dd]; return ctl(picks("거리","dd",DIST.map(x=>x[0]),S.dd))+`<p>${d[0]}는 보통 ${d[2]} 걸려요. 유산소 길이 약 <b>${d[1]}%</b>, 나머지 ${100-d[1]}%는 짧고 빠른 길이 맡아요.</p>`; },
       r:`몫은 사람과 기록에 따라 달라요. 여기 숫자는 흔히 말하는 범위의 예시예요.`,
       scene:S=>{ const d=DIST[S.dd], a=part("bar","aa",-30,0,{w:56,d:56,h:d[1]*1.6,m:"green",grow:1}), b=part("bar","bb",150,0,{w:56,d:56,h:Math.max(6,(100-d[1])*1.6),m:"sun",grow:1});
         return {B:[a,b,part("sport2Body","pp",-250,0,pose)],L:[above(a,"유산소 "+d[1]+"%",{tone:"ok"}),above(b,"빠른 "+(100-d[1])+"%",{tone:"sun"}),tag("ld",-250,0,d[0],{tone:"mute"},34,60)],V:[[-250,0,170],[150,0,170]]}; }},
      {n:"페이스→시속",k:"직접 해보기",h:"1km 시간을 시속으로 바꿔요",
       b:`<p><b>페이스</b>는 1km를 달리는 데 걸리는 시간이에요. 시속과 반대로, 시간이 짧을수록 빨라요. 3,600초를 페이스(초)로 나누면 시속이에요.</p>`,
       c:S=>ctl(range("1km 페이스","pc",S.pc,210,480,10,mmss(S.pc),"3:30","8:00"))+`<p>3,600 ÷ ${S.pc}초 = <b>${num1(3600/S.pc)}km/h</b></p><p>5km는 ${mmss(S.pc*5)}, 10km는 ${mmss(S.pc*10)}예요.</p>`,
       r:`페이스는 "분/km", 시속은 "km/h"예요. 단위를 보면 어느 쪽인지 알 수 있어요.`,
       scene:S=>{ const bar=part("bar","vb",190,0,{w:50,d:50,h:3600/S.pc*10,m:"sun",grow:1}), ck=part("clock","ck",30,0,{t:S.pc/600,w:80,d:80,h:96});
         return {B:[part("sport2Body","a",-140,0,pose),ck,bar],L:[above(ck,mmss(S.pc)+"/km",{tone:"mute"}),above(bar,num1(3600/S.pc)+"km/h",{tone:"sun"})],V:[[0,0,230]]}; }},
      {n:"목표→페이스",k:"직접 해보기",h:"목표 기록에서 거꾸로 구해요",
       b:`<p>이번에는 반대로 해 봐요. 10km 목표 기록을 정하면 1km마다 얼마에 달려야 할까요? 기록(분)에 6을 곱하면 초 단위 페이스예요.</p>`,
       c:S=>ctl(range("10km 목표","gm",S.gm,35,90,1,S.gm+"분","35분","90분"))+`<p>${S.gm}분 × 60 ÷ 10km = ${S.gm*6}초 = <b>${mmss(S.gm*6)}/km</b></p><p>시속으로는 ${num1(600/S.gm)}km/h이고, 반환점(5km)은 ${mmss(S.gm*30)}에 지나요.</p>`,
       r:`목표 페이스는 평균이에요. 오르막이나 바람에 따라 구간마다 조금씩 달라져요.`,
       scene:S=>{ const ck=part("clock","ck",210,0,{t:S.gm/90,w:80,d:80,h:96,z:8}), bar=part("bar","pb",20,0,{w:44,d:44,h:S.gm*6/4,m:"acc",grow:1,z:8});
         return {B:[part("sport2Track","tr",0,0,{w:600,d:110,h:8,ticks:10}),part("sport2Body","a",-210,0,{...pose,z:8}),bar,ck],L:[above(bar,mmss(S.gm*6)+"/km",{tone:"sun"}),above(ck,S.gm+"분",{tone:"mute"})],V:[[-300,0,0],[300,0,200]]}; }},
      {n:"더위·오르막",k:"직접 해보기",h:"같은 힘이어도 느려져요",legend:EX,
       b:`<p>같은 힘으로 달려도 조건이 나쁘면 느려져요. 평지에서 1km를 5:00에 달리는 힘이라고 해요. 조건을 골라 봐요.</p>`,
       c:S=>{ const e=ENV[S.ev]; return ctl(picks("조건","ev",ENV.map(x=>x[0]),S.ev))+`<p>${e[2]}</p><p>같은 힘의 페이스는 <b>${mmss(300+e[1])}/km</b> 정도가 돼요.</p>`; },
       r:`이럴 땐 페이스에 매달리지 말고 숨 가쁜 정도로 조절해요. 숫자는 예시예요.`,
       scene:S=>{ const B=[gnd(),part("sport2Body","a",-170,0,pose)], W=[], L=[tag("lp",-170,0,mmss(300+ENV[S.ev][1])+"/km",{tone:S.ev?"bad":"ok"},34,60)];
         if(S.ev===1) B.push(prism("hill",[[-60,2],[240,2],[240,110]],{y:-60,t:120,tone:"dark"}));
         if(S.ev===2) B.push({id:"sun",x:100,y:-30,z:130,w:70,d:70,h:16,...CYL,tone:"sun"});
         if(S.ev===3) for(const y of [-50,0,50]) W.push({p:[[240,y,70],[100,y,70]],tone:"sun",arrow:1});
         return {B,L,W,V:[[-300,0,0],[250,0,190]]}; }},
      {n:"물과 소금",k:"직접 해보기",h:"땀으로 빠진 만큼 채워요",legend:EX,
       b:`<p>땀에는 물과 소금이 섞여 나가요. 2시간 달리는 60kg인 사람이 땀만큼 마시면 체중이 거의 그대로예요.</p>`,
       c:S=>{ const sw=S.sw/10, dk=S.dk/10, loss=(sw-dk)*2, pc=loss/60*100; return ctl(range("땀","sw",S.sw,3,15,1,sw.toFixed(1)+"L/시간","0.3","1.5")+range("마신 물","dk",S.dk,0,15,1,dk.toFixed(1)+"L/시간","0","1.5"))+`<p>(${sw.toFixed(1)} − ${dk.toFixed(1)}) × 2시간 = <b>${num1(Math.abs(loss))}kg</b> ${loss>=0?"줄어요":"늘어요"} (${num1(Math.abs(pc))}%)<br>${loss<0?"많이 마시면 몸속 소금이 묽어질 수 있어요.":pc>=2?"2% 넘게 줄면 힘들어지기 쉬워요.":"크지 않은 감소예요."}</p>`; },
       r:`알맞은 양은 사람과 날씨마다 달라요. 몸이 이상하면 멈추고 전문가와 상의해요.`,
       scene:S=>{ const loss=(S.sw-S.dk)/10*2, h=Math.max(6,Math.abs(loss)*40), bar=part("bar","wl",150,0,{w:50,d:50,h,m:loss<0?"acc":loss/60*100>=2?"bad":"sun",grow:1});
         return {B:[part("sport2Body","a",-130,0,pose),{id:"lim",x:128,y:-27,z:0,w:50,d:50,h:48,tone:"ghost"},bar],L:[above(bar,(loss>0?"-":"+")+num1(Math.abs(loss))+"kg",{tone:"sun"}),tag("lm",150,0,"2% 선",{tone:"mute"},34,70)],V:[[0,0,180]]}; }},
      {n:"전략 짜기",k:"직접 해보기",h:"5km를 24분 40초 안에",legend:SIM,
       b:`<p>평균 3.4m/s(1km에 4:54)가 기준이에요. 구간별 속도를 정해 <b>24:40 안에</b> 들어와 봐요.</p>`,
       c:S=>{ const r=race(BASE,plan(S)); return ctl(picks("처음 1km","p1",OPT.map(o=>o[0]),S.p1)+picks("가운데 3km","p2",OPT.map(o=>o[0]),S.p2)+picks("마지막 1km","p3",OPT.map(o=>o[0]),S.p3))+`<p>완주 <b>${mmss(r.t)}</b>. ${r.t<=GOAL?"목표 안이에요.":"목표를 넘었어요."} ${r.wall===null?"힘이 남았어요.":`${num1(r.wall/1000)}km에서 힘이 바닥났어요.`}</p>`; },
       r:`정답은 하나가 아니에요. 몸 상태와 코스에 따라 좋은 전략이 달라져요.`,
       scene:S=>{ const r=race(BASE,plan(S)), B=chart(r.v,{x:-80,y:0,sp:64,w:44,d:60,unit:34,id:"kv",lag:30,tone:i=>r.wall!==null&&r.wall<(i+1)*1000?"bad":"acc"}), bk=part("bucket","bk",240,0,{n:Math.round(r.left*10),max:10});
         return {B:[...B,bk],L:[tag("lk",-80,0,"1km마다 평균 속도",{tone:"mute"},34,70),above(bk,mmss(r.t),{tone:r.t<=GOAL?"ok":"bad"})],V:[[0,0,150]]}; }}
    ]};
})();
