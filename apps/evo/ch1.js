"use strict";
/* ═════════ 1장 새 부품 ═════════
   evo1Fly   초파리: bd(gray|black) 몸 색, wg(long|short) 날개, ey(red|white) 눈, sx(f|m) 암수
   evo1Chrom 염색체: m1, m2 재질, cut(0~1) 앞쪽은 m1 뒤쪽은 m2, bands [[위치,재질,글자]], cen 잘록한 곳, text 글자
   evo1Vial  시험관: m 액체 색, lv 채운 높이(0~1), text 글자 */
ART.evo1Fly=(w,d,h,o)=>{
  const bd=o.bd==="black"?["#4d5260","#2b2f3a"]:["#d3c3a4","#b0996f"], red=o.ey!=="white", wl=o.wg==="short"?.15:.62, q=v=>v.toFixed(1), yc=d/2;
  const ball=(x,y,z,r,f,st="")=>{ const [a,b]=P(x,y,z); return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${f}" ${st}/>`; };
  const wing=s=>pg([[w*.52,yc+s*d*.04,h*.8],[w*.52-w*wl*.3,yc+s*d*.32,h*.76],[w*.52-w*wl,yc+s*d*.22,h*.72],[w*.52-w*wl*.5,yc+s*d*.03,h*.78]],"rgba(196,222,248,.62)");
  let s=disc(w*.5,yc,0,w*.42,"rgba(20,30,50,.16)",NOL);
  for(const k of [.38,.52,.66]) s+=line([[w*k,yc,h*.34],[w*k-5,yc-d*.4,0]],"#2b2f3a",1.8);
  s+=ball(w*.24,yc,h*.46,h*.31,bd[0])+(o.sx==="m"?ball(w*.1,yc,h*.44,h*.22,"#2b2f3a"):ball(w*.13,yc,h*.43,h*.2,bd[1]))+ball(w*.22,yc-h*.08,h*.58,h*.1,"rgba(255,255,255,.28)",NOL);
  s+=ball(w*.52,yc,h*.5,h*.29,bd[0])+ball(w*.78,yc,h*.47,h*.23,bd[0]);
  for(const e of [-1,1]) s+=ball(w*.83,yc+e*h*.2,h*.54,h*.13,red?"#c83a2b":"#fff",red?"":'stroke="#9aa3b2" stroke-width="1.2"');
  for(const k of [.38,.52,.66]) s+=line([[w*k,yc,h*.34],[w*k-5,yc+d*.4,0]],"#2b2f3a",1.8);
  return s+wing(-1)+wing(1);
};
SIZE.evo1Fly=[92,56,46];
ART.evo1Chrom=(w,d,h,o)=>{
  const m1=MAT[o.m1||"violet"], m2=MAT[o.m2||o.m1||"violet"], cut=o.cut==null?1:o.cut, cx=w*cut;
  let s=cut>=1?cube(0,0,0,w,d,h,m1):cut<=0?cube(0,0,0,w,d,h,m2):cube(0,0,0,cx,d,h,m1)+cube(cx,0,0,w-cx,d,h,m2);
  if(o.cen!=null) s+=cube(w*o.cen-3,-1.5,-1.5,6,d+3,h+3,MAT.steel);
  for(const [p,m,t] of o.bands||[]){ s+=cube(w*p-5,-1,-1,10,d+2,h+2,MAT[m]); if(t) s+=word(t,"T",w*p,d/2,h+2,Math.min(d*.9,17),"#23211d"); }
  return s+(o.text?word(o.text,"T",w/2,d/2,h+2,Math.min(d*.9,17),"#fff"):"");
};
SIZE.evo1Chrom=[110,20,18];
ART.evo1Vial=(w,d,h,o)=>{
  const m=mat(o,"bad"), r=Math.min(w,d)/2-3, x=w/2, y=d/2, lv=o.lv??.7, dark=!["sun","white","steel","off","card"].includes(o.m||"bad");
  return cyl(x,y,1,r*.84,h*.7*lv,m)+cyl(x,y,0,r,h*.78,["rgba(255,255,255,.4)","rgba(205,225,248,.34)","rgba(160,190,225,.34)"])+cyl(x,y,h*.78,r*1.08,h*.12,MAT.white)+(o.text?word(o.text,"S",x,y,h*.3,o.fs||h*.27,dark?"#fff":"#1c2940"):"");
};
SIZE.evo1Vial=[44,44,92];

/* ═════════ 1. 닮고 달라지는 이유: 기존 레슨에 이어 붙이기 ═════════ */
{ // ───── 멘델: 검정 교배, 확률 곱하기
  const WR={axis:"z",p:Array.from({length:54},(_,i)=>{ const a=i/54*2*Math.PI, r=.43+.07*Math.cos(9*a); return [Math.cos(a)*r,Math.sin(a)*r]; })}, RD={axis:"z",p:circleP(24)};
  const pea=(id,x,y,s,wr,tone="sun",o={})=>({id,x,y,z:0,w:s,d:s,h:22,tone,...(wr?WR:RD),...o});
  const HID=[1,0,1,1,0,1,0], MAXS=24;
  // 속을 모르는 둥근 완두(1이면 Rr, 0이면 RR)를 주름진 완두(rr)와 교배해서 얻은 씨. 1은 주름진 씨
  const seeds=S=>{ const r=rng(S.tp*977+31), hid=HID[S.tp%HID.length], out=[]; for(let i=0;i<S.tn;i++) out.push(hid&&r()<.5?1:0); return out; };
  const P1=v=>(v*100).toFixed(v<.1?1:0)+"%", frac=(n,d)=>`${n}/${d}`;
  const KN=[[1,"모두 둥글어요"],[1,"주름진 씨가 하나 이상"],[1,"첫 씨만 주름져요"]];
  const prob=(n,q)=>q===0?[3**n,4**n]:q===1?[4**n-3**n,4**n]:[3**(n-1),4**n];
  more(KEEP["mendel"],{init:{tp:0,tn:0,tv:0,kn:3,kq:0},goals:[["검정 교배로 숨은 유전자 찾기",0],["확률은 곱하고 더해요",1]],
    acts:{tc:S=>{ S.tn=Math.min(MAXS,S.tn+4); }, tnew:S=>{ S.tp++; S.tn=0; S.tv=0; }, tv:S=>{ S.tv=1; }},
    steps:[
    {n:"검정 교배",k:"직접 해보기",h:"겉만 보고는 몰라요",legend:"씨가 주름질지는 뽑기로 정해요. 완두의 속 유전자는 설명을 위해 정했어요.",
     b:`<p>둥근 완두는 RR일 수도, Rr일 수도 있어요. 이럴 때 <b>주름진 완두(rr)</b>와 교배해 보면 알 수 있어요. 이것을 <b>검정 교배</b>라고 해요.</p>`,
     c:S=>{ const s=seeds(S), n=s.length, w=s.reduce((a,b)=>a+b,0), hid=HID[S.tp%HID.length];
       return ctl(act("tc",n>=MAXS?"씨를 다 얻었어요":"씨 4개 얻기")+act("tv","속 유전자 열어 보기",1)+act("tnew","다른 완두로 바꾸기",1))+`<p>${S.tv?`열어 보니 <b>${hid?"Rr":"RR"}</b>예요. ${hid?"주름진 씨가 나온 것이 단서였어요.":"주름진 씨가 한 번도 안 나왔어요."}`:!n?"속이 RR인지 Rr인지 몰라요. 씨를 얻어 보세요.":w?`주름진 씨가 나왔어요! rr에게서 r를 받았으니, 이 완두는 r를 가진 <b>Rr</b>예요.`:`아직 모두 둥글어요. Rr였다면 이럴 확률은 (1/2)<sup>${n}</sup> = <b>${P1(.5**n)}</b>예요. 씨가 많을수록 RR이 확실해요.`}</p>`; },
     r:`동물 교배에서도 겉모습이 같은 두 유전자 짝을 가려낼 때 이 방법을 써요.`,
     hud:S=>{ const s=seeds(S); return [["얻은 씨",s.length+"개",0],["주름진 씨",s.reduce((a,b)=>a+b,0)+"개",1]]; },
     scene:S=>{ const s=seeds(S), n=s.length, hid=HID[S.tp%HID.length], u=pea("u",-250,-90,100,0,"sun",{top:S.tv?(hid?"Rr":"RR"):"?",ts:34}), t=pea("t",-250,70,100,1,"sun",{top:"rr",ts:34}), tray={id:"tray",x:-30,y:-120,z:0,w:228,d:170,h:8};
       const B=[u,t,tray,...s.map((k,i)=>pea("s"+i,-18+i%6*36,-108+Math.floor(i/6)*40,32,k,"sun",{z:8,h:12,delay:i%4*30}))];
       return {B,L:[above(u,S.tv?"둥근 완두":"둥근 완두, 속은 몰라요",{dy:-50}),under(t,"주름진 완두"),above(tray,`씨 ${n}개 중 주름진 씨 ${s.reduce((a,b)=>a+b,0)}개`,{tone:"sun"})],W:[{p:[[-140,-40,2],[-48,-40,2]],tone:"solid",arrow:1},{p:[[-140,120,2],[-70,120,2],[-70,58,2]],tone:"solid",arrow:1}],V:[[-250,170,0],[200,-120,60]]}; }},
    {n:"확률 곱하기",k:"직접 해보기",h:"겹치는 일은 곱하고, 반대쪽은 빼요",legend:SIM,
     b:`<p>Rr끼리 만나면 씨 하나가 둥글 확률은 <b>3/4</b>예요. 서로 상관없는 일이 겹칠 때는 확률을 <b>곱해요</b>.</p>`,
     c:S=>{ const n=S.kn, q=S.kq, [a,d]=prob(n,q), v=a/d, chain=q===0?(n<=4?Array(n).fill("3/4").join(" × "):`(3/4)<sup>${n}</sup>`):q===1?`1 − (3/4)<sup>${n}</sup>`:(n===1?"1/4":`1/4 × (3/4)<sup>${n-1}</sup>`);
       return ctl(range("얻은 씨의 수","kn",n,1,8,1,n+"개","1개","8개")+picks("알고 싶은 것","kq",KN.map(k=>k[1]),q))+`<p>${chain} = <b>${frac(a,d)}</b>, 약 <b>${P1(v)}</b>예요.</p><p>${["씨마다 3/4를 곱하니 점점 작아져요.","‘모두 둥글다’의 반대쪽이라서 1에서 빼요.","첫 씨는 1/4, 나머지는 3/4씩 곱해요."][q]}</p>`; },
     r:`그래서 Rr 부모의 씨가 열 개쯤 되면 주름진 씨가 하나도 없기는 아주 어려워요.`,
     hud:S=>{ const [a,d]=prob(S.kn,S.kq); return [["확률",frac(a,d),1],["백분율",P1(a/d),0]]; },
     scene:S=>{ const n=S.kn, q=S.kq, [a,d]=prob(n,q), k=Math.round(a/d*100);
       const B=[...seq(n,i=>pea("c"+i,-280,-150+i*44,34,q===2&&i===0,"sun",{top:q===1?"?":"",ts:24,tone:q===1?"sun thin":"sun"})),...seq(100,i=>({id:"g"+i,x:-150+i%10*26,y:-120+Math.floor(i/10)*26,z:0,w:20,d:20,h:i<k?30:8,tone:i<k?"sun":"acc thin",...RD,delay:i*4}))];
       return {B,L:[{id:"gl",x:-25,y:-120,z:30,dy:-30,text:`100번 중 약 ${k}번`,tone:"sun"},{id:"cl",x:-263,y:-150,z:22,dy:-30,text:"씨를 얻을 때마다",tone:"mute"}],V:[[-150,140,0]]}; }}
  ]});
}

/* ═════════ 두 가지를 함께 물려받기 ═════════ */
const TWOGENE=(()=>{
  const WR={axis:"z",p:Array.from({length:54},(_,i)=>{ const a=i/54*2*Math.PI, r=.43+.07*Math.cos(9*a); return [Math.cos(a)*r,Math.sin(a)*r]; })}, RD={axis:"z",p:circleP(24)};
  const pea=(id,x,y,s,wr,tone="sun",o={})=>({id,x,y,z:0,w:s,d:s,h:22,tone,...(wr?WR:RD),...o});
  const dot=(id,x,y,s,o={})=>({id,x,y,z:0,w:s,d:s,h:14,...RD,...o});
  const GA=["RY","Ry","rY","ry"], LK=["둥글고 노란","둥글고 초록","주름지고 노란","주름지고 초록"];
  const gt=(a,b)=>[a[0],b[0]].sort().join("")+[a[1],b[1]].sort().join(""), kind=g=>(/R/.test(g)?0:2)+(/Y/.test(g)?0:1);
  const peaK=(id,x,y,s,k,o={})=>pea(id,x,y,s,k>=2,k%2?"acc":"sun",o);
  const pc=v=>Math.round(v*100)+"%";
  const CELLS=GA.flatMap(a=>GA.map(b=>gt(a,b)));   // 앞이 밑씨(왼쪽 줄), 뒤가 꽃가루(위쪽 줄)
  const FR=[[3,3],[3,1],[1,3],[1,1]];
  // 16칸 가운데 모습별 칸 수는 9, 3, 3, 1
  const draw4=memo((n,sd)=>{ const r=rng(sd*1009+n), c=[0,0,0,0]; for(let i=0;i<n;i++){ const u=r()*16; c[u<9?0:u<12?1:u<15?2:3]++; } return c; });
  const N4=[16,160,1600];
  // 초파리: 회색·긴 날개(BV), 검정·흔적 날개(bv)는 부모 짝, 나머지 둘은 새 조합
  const RFS=[.5,.05,.17], POS=["서로 다른 염색체","같은 염색체, 아주 가까이","같은 염색체, 조금 멀리"];
  const FC=[["회색·긴","gray","long"],["검정·흔적","black","short"],["회색·흔적","gray","short"],["검정·긴","black","long"]];
  const NT=[20,100,1000];
  const trial=memo((n,rf,sd)=>{ const r=rng(sd*733+n*7+rf), out=[]; for(let e=0;e<12;e++){ let k=0; for(let i=0;i<n;i++) if(r()<rf/100) k++; out.push(k/n); } return out; });
  const chrom=(id,cx,cy,o)=>part("evo1Chrom",id,cx,cy,{w:110,d:20,h:18,...o});
  const tops=S=>[S.oa?"r":"R",S.ob?"y":"Y"];
  const steps=[
    {n:"함께 보기",k:"개념",h:"모양과 색을 한꺼번에 봐요",
     b:`<p>완두 씨는 <b>모양</b>(둥글다, 주름지다)과 <b>색</b>(노랗다, 초록이다)을 함께 가져요. RRYY와 rryy를 교배하면 어떻게 될까요?</p><p>자식은 모두 RrYy예요. 둘 다 우성이 드러나서 둥글고 노래요.</p>`,
     r:`멘델은 완두의 일곱 가지 특징을 따로, 또 함께 따져 보며 규칙을 찾았어요.`,
     hud:()=>[["부모","RRYY × rryy",0],["자식","모두 RrYy",1]],
     scene:()=>({B:[pea("p1",-230,-130,96,0,"sun",{top:"RRYY",ts:24}),pea("p2",60,-130,96,1,"acc",{top:"rryy",ts:24}),pea("kid",-80,70,96,0,"sun",{top:"RrYy",ts:24}),dot("g1",-120,-34,50,{top:"RY",ts:20,tone:"dark"}),dot("g2",20,-34,50,{top:"ry",ts:20})],
       W:[{p:[[-168,-40,2],[-124,-18,2]],tone:"solid",arrow:1},{p:[[100,-40,2],[64,-18,2]],tone:"solid",arrow:1},{p:[[-92,28,2],[-70,64,2]],tone:"solid",arrow:1},{p:[[28,28,2],[0,64,2]],tone:"solid",arrow:1}],
       L:[{id:"a",x:-182,y:-82,z:22,dy:-56,text:"둥글고 노란 부모"},{id:"b",x:108,y:-82,z:22,dy:-56,text:"주름지고 초록 부모"},{id:"c",x:-32,y:166,z:0,dy:30,text:"자식은 둥글고 노래요",tone:"sun"}]})},
    {n:"알갱이 짝짓기",k:"직접 해보기",h:"알갱이는 네 가지, 짝은 열여섯",
     b:`<p>RrYy가 알갱이(생식세포)를 만들 때는 모양 유전자 하나와 색 유전자 하나를 골라 담아요. 알갱이는 <b>RY, Ry, rY, ry</b> 네 가지예요.</p>`,
     c:S=>{ const g=gt(GA[S.ga],GA[S.gb]); return ctl(picks("꽃가루 알갱이","ga",GA,S.ga)+picks("밑씨 알갱이","gb",GA,S.gb))+`<p>${GA[S.ga]}와 ${GA[S.gb]}가 만나면 <b>${g}</b>, ${LK[kind(g)]} 씨예요.</p><p>알갱이 4가지 × 4가지 = 16가지 짝이 나와요.</p>`; },
     r:`알갱이를 이렇게 네 가지로 만드는 일은 다음 두 단계에서 표로 모두 채워 봐요.`,
     hud:S=>{ const g=gt(GA[S.ga],GA[S.gb]); return [["만든 씨",g,1],["모습",LK[kind(g)],0]]; },
     scene:S=>{ const g=gt(GA[S.ga],GA[S.gb]), yc=i=>-150+i*100, B=[], W=[]; GA.forEach((t,i)=>{ B.push(dot("pa"+i,-270,yc(i)-27,54,{top:t,ts:22,h:i===S.ga?30:10,tone:i===S.ga?"sun":""}),dot("ob"+i,215,yc(i)-27,54,{top:t,ts:22,h:i===S.gb?30:10,tone:i===S.gb?"sun":""})); });
       B.push(peaK("kid",-55,-55,110,kind(g),{top:g,ts:26,h:26}));
       W.push({p:[[-206,yc(S.ga),2],[-66,-8,2]],tone:"sun",arrow:1},{p:[[205,yc(S.gb),2],[66,8,2]],tone:"sun",arrow:1});
       return {B,W,L:[above(B[0],"꽃가루 알갱이",{dy:-40}),above(B[1],"밑씨 알갱이",{dy:-40}),under(B.at(-1),`${g} · ${LK[kind(g)]}`,{tone:"sun",dy:78})]}; }},
    {n:"열여섯 칸",k:"직접 해보기",h:"사각표를 모두 채우면 9 : 3 : 3 : 1",
     b:`<p>네 가지 알갱이를 위와 왼쪽에 놓고 칸마다 만나게 하면 <b>열여섯 칸</b>이 나와요. 세어 볼 모습을 골라 보세요.</p>`,
     c:S=>{ const n=CELLS.filter(g=>kind(g)===S.hk).length, [a,b]=FR[S.hk]; return ctl(picks("세어 볼 씨","hk",LK,S.hk))+`<p>${LK[S.hk]} 씨는 16칸 중 <b>${n}칸</b>이에요.</p><p>모양 ${a}/4 × 색 ${b}/4 = ${a*b}/16이에요. 칸을 세지 않아도 곱해서 알 수 있어요.</p>`; },
     r:`그래서 모양만 세면 9+3 : 3+1, 곧 3 : 1이고 색만 세어도 3 : 1이에요. 두 가지가 서로 상관없기 때문이에요.`,
     hud:S=>{ const n=CELLS.filter(g=>kind(g)===S.hk).length; return [["세는 모습",LK[S.hk],0],["칸 수",n+" / 16",1]]; },
     scene:S=>{ const gx=-70, gy=-90, st=62, B=[]; GA.forEach((t,i)=>B.push(dot("tp"+i,gx+i*st+3,gy-66,50,{top:t,ts:20,tone:"dark",h:12}),dot("lf"+i,gx-66,gy+i*st+3,50,{top:t,ts:20,tone:"dark",h:12})));
       CELLS.forEach((g,k)=>{ const kk=kind(g); B.push(peaK("ce"+k,gx+k%4*st,gy+Math.floor(k/4)*st,56,kk,{top:g,ts:15,h:kk===S.hk?34:8,delay:k*10})); });
       return {B,L:[above(B[0],"꽃가루",{dy:-30}),above(B[1],"밑씨",{dy:-30})],V:[[gx+4*st,gy+4*st,0]]}; }},
    {n:"뽑아 보기",k:"직접 해보기",h:"씨가 적으면 비율이 흔들려요",legend:SIM,
     b:`<p>RrYy끼리 씨를 얻어 보세요. 한 알씩은 우연이라 비율이 흔들리고, 많을수록 <b>9 : 3 : 3 : 1</b>에 가까워져요.</p>`,
     c:S=>{ const n=N4[S.n4], c=draw4(n,S.sd), e=[9,3,3,1].map(v=>n*v/16); return ctl(picks("얻은 씨의 수","n4",N4.map(num),S.n4)+act("go4","다시 얻기"))+`<p>나온 개수는 <b>${c.join(" : ")}</b>이에요. 기대하는 개수는 ${e.map(v=>+v.toFixed(1)).join(" : ")}이에요.</p><p>${n<100?"씨가 열여섯 개뿐이면 모습 하나가 아예 안 나오기도 해요.":n<1000?"많아지니 비율이 안정돼요.":"이제 거의 9 : 3 : 3 : 1이에요."}</p>`; },
     r:`멘델은 씨 556개를 세어 315 : 108 : 101 : 32를 얻었어요. 9 : 3 : 3 : 1과 아주 가까워요.`,
     hud:S=>{ const n=N4[S.n4]; return [["씨의 수",num(n)+"개",0],["나온 비율",draw4(n,S.sd).join(" : "),1]]; },
     scene:S=>{ const n=N4[S.n4], c=draw4(n,S.sd), e=[9,3,3,1].map(v=>n*v/16), u=150/Math.max(...c,...e), B=[], L=[], W=[];
       c.forEach((v,i)=>{ const cx=-195+i*130, b=part("bar","b"+i,cx,-20,{w:70,d:56,h:Math.max(4,v*u),m:i%2?"green":"sun",grow:1}); B.push(b,peaK("k"+i,cx-28,50,56,i,{h:16})); L.push(above(b,v+"개",{tone:"sun"})); W.push({p:[[cx-42,12,e[i]*u],[cx+42,12,e[i]*u]],tone:"bad",over:1}); });
       return {B,L,W,V:[[-195,-60,170]]}; }},
    {n:"따로따로",k:"직접 해보기",h:"염색체 짝이 제멋대로 갈라져요",legend:"보라색은 아빠에게서, 초록색은 엄마에게서 받은 염색체예요.",
     b:`<p>모양 유전자와 색 유전자가 <b>서로 다른 염색체</b>에 있으면, 짝이 갈라질 때 서로 상관없이 한쪽으로 가요. 서는 방향을 바꿔 보세요.</p>`,
     c:S=>{ const [a,b]=tops(S), oa=a==="R"?"r":"R", ob=b==="Y"?"y":"Y", t=a+b, u=oa+ob, par=t==="RY"||t==="ry"; return ctl(picks("모양 염색체 짝","oa",["R가 위쪽","R가 아래쪽"],S.oa)+picks("색 염색체 짝","ob",["Y가 위쪽","Y가 아래쪽"],S.ob))+`<p>알갱이가 <b>${t}</b>와 <b>${u}</b>로 나뉘어요. ${par?"부모에게서 받은 묶음 그대로예요.":"아빠와 엄마의 것이 섞인 새 묶음이에요."}</p><p>방향은 매번 우연이라 네 가지가 1/4씩 나와요.</p>`; },
     r:`짝마다 방향이 제각각이라서, 다른 염색체에 있는 유전자는 따로따로 섞여요.`,
     hud:S=>{ const [a,b]=tops(S); return [["한쪽 알갱이",a+b,1],["다른 쪽",(a==="R"?"r":"R")+(b==="Y"?"y":"Y"),0]]; },
     scene:S=>{ const [a,b]=tops(S), ra=a==="R"?"r":"R", rb=b==="Y"?"y":"Y", col=t=>t===t.toUpperCase()?"violet":"green";
       const B=[{id:"cell",x:-178,y:-75,z:0,w:270,d:150,h:5,tone:"ghost",...RD},{id:"top",x:-178,y:-202,z:0,w:270,d:84,h:5,tone:"ghost",...RD},{id:"bot",x:-178,y:118,z:0,w:270,d:84,h:5,tone:"ghost",...RD},
         chrom("a0",-95,-30,{text:a,m1:col(a),z:5}),chrom("a1",-95,30,{text:ra,m1:col(ra),z:5}),chrom("b0",32,-30,{w:64,text:b,m1:col(b),z:5}),chrom("b1",32,30,{w:64,text:rb,m1:col(rb),z:5}),
         chrom("ga0",-95,-160,{text:a,m1:col(a),z:5}),chrom("gb0",32,-160,{w:64,text:b,m1:col(b),z:5}),chrom("ga1",-95,160,{text:ra,m1:col(ra),z:5}),chrom("gb1",32,160,{w:64,text:rb,m1:col(rb),z:5})];
       return {B,W:[{p:[[-43,-78,2],[-43,-114,2]],tone:"solid",arrow:1},{p:[[-43,78,2],[-43,114,2]],tone:"solid",arrow:1}],L:[{id:"lc",x:-178,y:0,z:0,dy:30,text:"RrYy 세포"},{id:"l1",x:-43,y:-160,z:5,dy:-48,text:"알갱이 "+a+b,tone:"sun"},{id:"l2",x:-43,y:160,z:5,dy:48,text:"알갱이 "+ra+rb,tone:"sun"}]}; }},
    {n:"붙어 다니기",k:"직접 해보기",h:"같은 염색체에 있으면 함께 와요",legend:"검정·흔적 날개 수컷과 교배한 새끼 1,000마리의 기대값이에요.",
     b:`<p>두 유전자가 <b>같은 염색체</b>에 있으면 한 덩어리로 따라다녀요. 초파리의 몸 색과 날개로 봐요.</p>`,
     c:S=>{ const r=RFS[S.pos], a=(1-r)/2*1000, b=r/2*1000; return ctl(picks("두 유전자의 자리","pos",POS,S.pos))+`<p>부모 모습 둘이 각 <b>${num(a)}마리</b>, 새 조합 둘이 각 <b>${num(b)}마리</b>예요.</p><p>${["네 가지가 같은 수예요. 따로따로 섞일 때와 같아요.","부모 모습이 거의 그대로예요. 새 조합은 5%뿐이에요.","새 조합이 17%쯤이에요. 멀수록 많이 섞여요."][S.pos]}</p>`; },
     r:`암컷 BbVv와 검정·흔적 날개 수컷의 교배예요. 17%는 어림값이에요.`,
     hud:S=>[["새 조합",pc(RFS[S.pos]),1],["부모 모습",pc(1-RFS[S.pos]),0]],
     scene:S=>{ const r=RFS[S.pos], cnt=[(1-r)/2,(1-r)/2,r/2,r/2].map(v=>v*1000), B=[], L=[], rods=[];
       cnt.forEach((v,i)=>{ const cx=-250+i*130, b=part("bar","b"+i,cx,-20,{w:70,d:50,h:Math.max(4,v*.34),m:i<2?"sun":"violet",grow:1}); B.push(b,part("evo1Fly","f"+i,cx,66,{bd:FC[i][1],wg:FC[i][2]})); L.push(above(b,num(v)+"마리",{tone:i<2?"sun":"mute"}),under(B.at(-1),FC[i][0],{dy:54})); });
       if(S.pos===0) rods.push(chrom("c0",215,-28,{w:56,m1:"violet",bands:[[.5,"sun","B"]]}),chrom("c1",215,28,{w:56,m1:"green",bands:[[.5,"white","b"]]}),chrom("c2",285,-28,{w:56,m1:"violet",bands:[[.5,"sun","V"]]}),chrom("c3",285,28,{w:56,m1:"green",bands:[[.5,"white","v"]]}));
       else { const g=S.pos===1?[.42,.58]:[.22,.78]; rods.push(chrom("c0",250,-28,{w:120,m1:"violet",bands:[[g[0],"sun","B"],[g[1],"sun","V"]]}),chrom("c1",250,28,{w:120,m1:"green",bands:[[g[0],"white","b"],[g[1],"white","v"]]})); }
       return {B:[...B,...rods],L:[...L,{id:"lm",x:250,y:0,z:0,dy:-60,text:"엄마 파리의 염색체",tone:"mute"}],V:[[-250,-60,170],[300,60,0]]}; }},
    {n:"교차",k:"직접 해보기",h:"끊어서 맞바꾸면 새 조합이 생겨요",legend:"보라색과 초록색은 짝인 두 염색체예요. 자르는 자리는 우연이라고 단순하게 봤어요.",
     b:`<p>짝인 염색체가 끊어져 맞바뀌는 일을 <b>교차</b>라고 해요. 자르는 자리를 옮겨 보세요.</p>`,
     c:S=>{ const g1=50-S.gp/2, g2=50+S.gp/2, mid=S.c>g1&&S.c<g2; return ctl(range("자르는 자리","c",S.c,5,95,5,S.c+"%","왼쪽 끝","오른쪽 끝")+range("두 유전자 사이 거리","gp",S.gp,10,70,5,S.gp+"%","가까이","멀리"))+`<p>${mid?"자르는 자리가 두 유전자 <b>사이</b>예요. 맞바꾸면 <b>Bv, bV</b> 새 조합이 생겨요.":"자르는 자리가 두 유전자 <b>밖</b>이에요. 맞바꿔도 BV, bv 그대로예요."}</p><p>사이에 떨어질 확률은 ${S.gp}%예요.</p>`; },
     r:`실제 교차는 여러 번 일어나요. 그래서 먼 유전자일수록 잘 섞여요.`,
     hud:S=>{ const g1=50-S.gp/2, g2=50+S.gp/2, mid=S.c>g1&&S.c<g2; return [["두 유전자 사이",S.gp+"%",0],["이번 결과",mid?"새 조합":"그대로",1]]; },
     scene:S=>{ const x0=-170, w=300, g1=(50-S.gp/2)/100, g2=(50+S.gp/2)/100, ct=S.c/100, cx=x0+ct*w, lt=(g,a,b)=>g<ct?a:b;
       const mkRes=(id,cy,m1,m2,u1,u2)=>part("evo1Chrom",id,x0+w/2,cy,{w,d:20,h:18,m1,m2,cut:ct,bands:[[g1,g1<ct?(m1==="violet"?"sun":"white"):(m2==="violet"?"sun":"white"),g1<ct?u1[0]:u2[0]],[g2,g2<ct?(m1==="violet"?"sun":"white"):(m2==="violet"?"sun":"white"),g2<ct?u1[1]:u2[1]]]});
       const B=[part("evo1Chrom","p0",x0+w/2,-160,{w,d:20,h:18,m1:"violet",bands:[[g1,"sun","B"],[g2,"sun","V"]]}),part("evo1Chrom","p1",x0+w/2,-100,{w,d:20,h:18,m1:"green",bands:[[g1,"white","b"],[g2,"white","v"]]}),mkRes("r0",30,"violet","green",["B","V"],["b","v"]),mkRes("r1",110,"green","violet",["b","v"],["B","V"])];
       const t0=lt(g1,"B","b")+lt(g2,"V","v"), t1=lt(g1,"b","B")+lt(g2,"v","V"), mid=t0!=="BV"&&t0!=="bv";
       return {B,W:[{p:[[cx,-172,24],[cx,-88,24]],tone:"bad",over:1},{p:[[cx,-76,2],[cx,16,2]],tone:"solid",arrow:1}],L:[{id:"q0",x:x0+w+8,y:-160,z:10,dy:-14,text:"BV"},{id:"q1",x:x0+w+8,y:-100,z:10,dy:14,text:"bv"},{id:"q2",x:x0+w+8,y:30,z:10,dy:-14,text:t0,tone:mid?"sun":""},{id:"q3",x:x0+w+8,y:110,z:10,dy:14,text:t1,tone:mid?"sun":""}],V:[[x0,-170,0],[x0+w,120,0]]}; }},
    {n:"새 조합 세기",k:"직접 해보기",h:"세어 보면 거리를 어림할 수 있어요",legend:SIM,
     b:`<p>새 조합의 %로 두 유전자 사이 <b>거리</b>를 어림해요(최대 50%).</p>`,
     c:S=>{ const n=NT[S.nn], t=trial(n,S.rf,S.sd), lo=Math.min(...t), hi=Math.max(...t); return ctl(picks("센 새끼","nn",NT.map(v=>num(v)+"마리"),S.nn)+range("진짜 비율","rf",S.rf,5,45,1,S.rf+"%","5%","45%")+act("go8","다시 12번 세기"))+`<p>12번 센 값은 <b>${pc(lo)} ~ ${pc(hi)}</b>예요. 진짜 값은 ${S.rf}%예요.</p><p>${n<100?"적게 세면 값이 많이 흔들려요.":n<1000?"조금 안정돼요.":"진짜 값에 아주 가까워요."}</p>`; },
     r:`초파리 연구도 이 방법으로 거리를 어림했어요.`,
     hud:S=>{ const t=trial(NT[S.nn],S.rf,S.sd); return [["진짜 값",S.rf+"%",0],["센 값의 범위",pc(Math.min(...t))+" ~ "+pc(Math.max(...t)),1]]; },
     scene:S=>{ const n=NT[S.nn], t=trial(n,S.rf,S.sd), u=300, B=t.map((v,i)=>part("bar","t"+i,-275+i*50,-10,{w:34,d:46,h:Math.max(3,v*u),m:Math.abs(v-S.rf/100)<.05?"green":"sun",grow:1}));
       return {B,W:[{p:[[-305,20,S.rf/100*u],[300,20,S.rf/100*u]],tone:"bad",over:1}],L:[{id:"tl",x:300,y:20,z:S.rf/100*u,dy:-4,text:"진짜 "+S.rf+"%",tone:"bad"},{id:"nl",x:-275,y:-10,z:0,dy:40,text:`${num(n)}마리씩 12번`,tone:"mute"}],V:[[-300,-10,170]]}; }}
  ];
  return {id:"twogene",title:"두 가지를 함께 물려받기",sub:"모양과 색을 함께 따지며 열여섯 칸 표를 채우고, 붙어 다니는 유전자를 만나요.",legend:"R은 둥근 씨, Y는 노란 씨를 만드는 유전자예요.",key:"양성 잡종 9 3 3 1 독립의 법칙 연관 교차 재조합 초파리",
    init:()=>({step:0,ga:0,gb:3,hk:0,n4:0,sd:1,oa:0,ob:0,pos:1,c:20,gp:40,nn:0,rf:17}),
    acts:{go4:S=>{ S.sd++; }, go8:S=>{ S.sd++; }},
    goals:[["두 특징을 함께 보기",0],["알갱이 네 가지",1],["열여섯 칸과 9 : 3 : 3 : 1",2],["작은 수는 흔들려요",3],["따로따로 나뉘는 까닭",4],["붙어 다니는 유전자",5],["교차가 만드는 새 조합",6],["새 조합 비율로 거리 어림",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 성이 정해지는 법 ═════════ */
const SEX_=(()=>{
  const RD={axis:"z",p:circleP(24)};
  const dot=(id,x,y,s,o={})=>({id,x,y,z:0,w:s,d:s,h:14,...RD,...o});
  const rod=(id,cx,cy,o)=>part("evo1Chrom",id,cx,cy,{w:100,d:20,h:18,...o});
  const pc=v=>Math.round(v*100)+"%", f2=v=>+v.toFixed(2);
  const man=(id,cx,cy,m)=>part("person",id,cx,cy,{w:60,d:60,h:96,m});
  // 적록색약 유전자: C는 색을 잘 구분하는 쪽, c는 적록색약 쪽(열성). X에 있어요.
  const GX=[["여자 CC",["C","C"],0],["여자 Cc",["C","c"],0],["여자 cc",["c","c"],0],["남자 C",["C"],1],["남자 c",["c"],1]];
  const stat=g=>{ const n=g.filter(a=>a==="c").length, male=g.length===1; return male?(n?2:0):n===2?2:n===1?1:0; };
  const STAT=["색을 잘 구분해요","보인자예요. 겉으로는 색을 잘 구분해요","적록색약이 나타나요"];
  const MOM=[["C","C"],["C","c"],["c","c"]], DAD=["C","c"];
  const cells4=S=>{ const m=MOM[S.mm], d=DAD[S.dd], r=[]; for(let i=0;i<2;i++){ r.push({al:[m[i],d],sx:0,i,j:0},{al:[m[i]],sx:1,i,j:1}); } return r; };
  const NAMES=["사람 같은 포유류","새","일부 거북","꿀벌"];
  const female=t=>1/(1+Math.exp(-(t-29)/.8));
  const sexTxt=[["여자 XX","남자 XY"],["암컷 ZW","수컷 ZZ"]];
  const EGG=[["X"],["X","X"],[]], SPERM=[["X"],["Y"]], EGGN=["X","XX","없음"];
  const CHILD=(e,s)=>{ const g=[...e,...s].sort(), t=g.join(""); return {g,t,n:44+g.length}; };
  const OUT={XX:"딸이에요.",XY:"아들이에요.",XXX:"차이를 못 느끼는 사람도 많아요.",XXY:"클라인펠터 증후군이라고 불러요.",X:"터너 증후군이라고 불러요.",Y:"X가 없으면 태어나기 어렵다고 알려져 있어요."};
  const FAM=memo((n,sd)=>{ const r=rng(sd*541+n*13), bins=Array(11).fill(0); let same=0; for(let f=0;f<100;f++){ let k=0; for(let i=0;i<n;i++) if(r()<.5) k++; bins[Math.round(k/n*10)]++; if(k===0||k===n) same++; } return {bins,same}; });
  const NF=[2,4,10,50];
  const steps=[
    {n:"X와 Y",k:"개념",h:"성염색체 한 쌍이 달라요",
     b:`<p>사람의 염색체는 46개, 23쌍이에요. 그중 한 쌍이 <b>성염색체</b>예요. 여자는 X가 둘(XX), 남자는 X와 Y(XY)를 가져요.</p><p>Y는 X보다 훨씬 작아요.</p>`,
     r:`사람은 보통 Y에 있는 유전자(SRY)가 남성의 몸으로 자라게 하는 신호를 줘요.`,
     hud:()=>[["여자","XX",0],["남자","XY",1]],
     scene:()=>({B:[man("w",-230,-110,"sun"),man("m",-230,90,"acc"),rod("x1",-50,-125,{text:"X",m1:"violet"}),rod("x2",-50,-95,{text:"X",m1:"violet"}),rod("x3",-50,75,{text:"X",m1:"violet"}),rod("y",-75,105,{w:50,text:"Y",m1:"navy"})],
       L:[above(man("w",-230,-110,"sun"),"여자",{dy:-34}),above(man("m",-230,90,"acc"),"남자",{dy:-34}),{id:"n1",x:50,y:-110,z:10,dy:0,text:"XX",tone:"sun"},{id:"n2",x:50,y:90,z:10,dy:0,text:"XY",tone:"sun"},{id:"n3",x:160,y:-10,z:0,dy:30,text:"나머지 22쌍은 같아요",tone:"mute"}],V:[[-300,-150,0],[120,140,0]]})},
    {n:"정자가 정해요",k:"직접 해보기",h:"아기의 성은 정자가 가져와요",
     b:`<p>난자는 늘 X를 가져요. 정자는 <b>X 또는 Y</b>를 가져와요. 어느 정자가 난자를 만나느냐에 따라 아기의 성이 정해져요.</p>`,
     c:S=>ctl(picks("난자를 만난 정자","sp",["X 정자","Y 정자"],S.sp))+`<p>난자 X와 정자 ${S.sp?"Y":"X"}가 만나서 <b>${S.sp?"아들(XY)":"딸(XX)"}</b>이에요.</p><p>아빠는 X 정자와 Y 정자를 반반 만들어요. 네 칸이 XX, XX, XY, XY라서 아들일 확률은 2/4 = 1/2예요.</p>`,
     r:`정자는 한꺼번에 수억 개가 나와도, 난자 하나를 만나는 정자 하나가 이 비율을 정해요.`,
     hud:S=>[["정자",S.sp?"Y":"X",0],["아기",S.sp?"아들 XY":"딸 XX",1]],
     scene:S=>{ const k=S.sp?"acc":"sun", sy=[-70,70], B=[dot("egg",-300,-40,80,{top:"X",ts:30,tone:"sun",h:20}),dot("sx",-130,-97,54,{top:"X",ts:24,h:S.sp?10:30,tone:S.sp?"":"dark"}),dot("sy",-130,43,54,{top:"Y",ts:24,h:S.sp?30:10,tone:S.sp?"dark":""}),man("kid",150,0,k)];
       return {B,W:[{p:[[-215,0,2],[100,0,2]],tone:"solid",arrow:1},{p:[[-95,sy[S.sp],2],[100,sy[S.sp]/3,2]],tone:"sun",arrow:1}],L:[above(B[0],"난자",{dy:-34}),above(B[1],"정자"),above(B[2],"정자"),above(B[3],S.sp?"아들":"딸",{tone:"sun",dy:-34})]}; }},
    {n:"성염색체 위 유전자",k:"직접 해보기",h:"X에 있는 유전자는 남자에게 하나뿐",legend:"C는 색을 잘 구분하는 유전자, c는 적록색약 유전자예요(열성). 둘 다 X에 있어요.",
     b:`<p>성염색체에도 성과 상관없는 유전자가 있어요. 적록색약 유전자는 <b>X</b>에 있어요. Y에는 짝이 되는 유전자가 없어서, 남자는 X 하나뿐이에요.</p>`,
     c:S=>{ const [nm,g,m]=GX[S.gx], s=stat(g); return ctl(picks("사람","gx",GX.map(x=>x[0]),S.gx))+`<p>${nm}는 <b>${STAT[s]}</b>.</p><p>${m?"X가 하나라서 c가 하나만 있어도 나타나요.":"X가 둘이라서 cc라야 나타나요. Cc는 c를 가졌지만 드러나지 않아요."}</p>`; },
     r:`c를 한 개 가졌지만 겉으로 드러나지 않는 사람을 보인자라고 해요. 보인자는 아이에게 c를 물려줄 수 있어요.`,
     hud:S=>{ const [nm,g]=GX[S.gx]; return [["유전자",g.join(""),0],["색 구분",["잘 구분","보인자","어려움"][stat(g)],1]]; },
     scene:S=>{ const [nm,g,m]=GX[S.gx], s=stat(g), P0=man("pp",-230,0,m?"acc":"sun"), B=[P0], xr=(a,i)=>rod("x"+i,0,m?-30:i?30:-30,{bands:[[.5,a==="c"?"bad":"sun",a]],m1:"violet"});
       B.push(xr(g[0],0)); if(m) B.push(rod("y",-25,30,{w:50,text:"Y",m1:"navy"})); else B.push(xr(g[1],1));
       return {B,L:[above(P0,nm,{dy:-34,tone:s===2?"bad":"sun"}),{id:"s",x:50,y:0,z:10,dy:46,text:STAT[s],tone:s===2?"bad":"mute"}],V:[[-260,-40,0],[70,70,0]]}; }},
    {n:"색약 교배",k:"직접 해보기",h:"엄마가 보인자이면 아들이 위험해요",legend:"동그라미는 딸, 네모는 아들이에요. 진한 칸은 적록색약이 나타나는 아이, 노란 칸은 보인자예요.",
     b:`<p>딸은 엄마와 아빠의 X를, 아들은 엄마의 X와 아빠의 Y를 받아요. 부모의 유전자를 골라 보세요.</p>`,
     c:S=>{ const k=cells4(S), dau=k.filter(c=>!c.sx), son=k.filter(c=>c.sx), ad=dau.filter(c=>stat(c.al)===2).length/2, as=son.filter(c=>stat(c.al)===2).length/2, cd=dau.filter(c=>stat(c.al)===1).length/2;
       return ctl(picks("엄마","mm",["CC","Cc","cc"],S.mm)+picks("아빠","dd",["C (정상)","c (적록색약)"],S.dd))+`<p>딸 가운데 <b>${pc(ad)}</b>가 나타나고 ${pc(cd)}가 보인자예요.</p><p>아들 가운데 <b>${pc(as)}</b>가 나타나요.</p>`; },
     r:`아빠가 c여도 아들은 엄마의 X를 받으니 아빠에게서는 오지 않아요. 아빠의 c는 딸에게 가요.`,
     hud:S=>{ const k=cells4(S); return [["딸 중 나타남",pc(k.filter(c=>!c.sx&&stat(c.al)===2).length/2),0],["아들 중 나타남",pc(k.filter(c=>c.sx&&stat(c.al)===2).length/2),1]]; },
     scene:S=>{ const gx=0, gy=-30, k=cells4(S), B=[dot("h0",gx+13,gy-85,50,{top:DAD[S.dd],ts:24,tone:"dark"}),dot("h1",gx+123,gy-85,50,{top:"Y",ts:24,tone:"dark"}),dot("m0",gx-80,gy+13,50,{top:MOM[S.mm][0],ts:24,tone:"dark"}),dot("m1",gx-80,gy+123,50,{top:MOM[S.mm][1],ts:24,tone:"dark"})];
       k.forEach((c,q)=>{ const s=stat(c.al), o={id:"c"+q,x:gx+c.j*110,y:gy+c.i*110,z:0,w:76,d:76,h:s?24:12,tone:s===2?"dark":s?"sun":"",top:c.al.join("")+(c.sx?"Y":""),ts:24,delay:q*40}; B.push(c.sx?o:{...o,...RD}); });
       return {B,L:[above(B[0],"아빠",{dy:-30}),above(B[2],"엄마",{dy:-30})]}; }},
    {n:"왜 남자에게 많을까",k:"직접 해보기",h:"X가 하나뿐인 쪽에서 더 자주 보여요",legend:"c 유전자를 가진 X의 비율로 계산한 값이에요. 점 하나가 사람 한 명이에요.",
     b:`<p>c를 가진 X가 전체 X의 <b>q</b>라고 해 봐요. 남자는 X가 하나라서 q만큼 나타나고, 여자는 둘이 다 c여야 해서 <b>q × q</b>만큼 나타나요.</p>`,
     c:S=>{ const p=S.qp, w=p*p/100; return ctl(range("c를 가진 X의 비율 q","qp",p,2,20,1,p+"%","2%","20%"))+`<p>남자 100명 중 <b>${p}명</b>, 여자 100명 중 <b>${+w.toFixed(2)}명</b>이에요. ${p}% × ${p}% = ${+w.toFixed(2)}%예요.</p><p>남자가 여자보다 약 ${f2(p/w)}배 많아요.</p>`; },
     r:`북유럽계 남자에서는 약 8%쯤이라고 알려져 있어요. 여자는 1% 안팎이에요. 집단마다 달라요.`,
     hud:S=>[["남자",S.qp+"%",1],["여자",+(S.qp*S.qp/100).toFixed(2)+"%",0]],
     scene:S=>{ const p=S.qp, km=Math.round(p), kw=Math.round(p*p/100), B=[];
       for(let i=0;i<100;i++){ B.push(dot("m"+i,-300+i%10*24,-120+Math.floor(i/10)*24,18,{h:i<km?24:8,tone:i<km?"dark":"acc thin"}),dot("f"+i,50+i%10*24,-120+Math.floor(i/10)*24,18,{h:i<kw?24:8,tone:i<kw?"dark":"sun thin"})); }
       return {B,L:[{id:"lm",x:-190,y:-120,z:0,dy:-24,text:`남자 100명 중 ${p}명`,tone:"sun"},{id:"lf",x:160,y:-120,z:0,dy:-24,text:`여자 100명 중 ${+(p*p/100).toFixed(2)}명`,tone:"sun"}],V:[[-300,120,0],[290,120,0]]}; }},
    {n:"다른 동물",k:"직접 해보기",h:"성을 정하는 방법은 여러 가지예요",legend:"둥지 온도에 따른 암컷 비율은 설명을 위해 만든 예시예요.",
     b:`<p>성을 정하는 방법은 동물마다 달라요. 염색체가 정하는 동물도 있고, 알이 자라는 <b>온도</b>나 수정 여부가 정하는 동물도 있어요.</p>`,
     c:S=>ctl(picks("동물","an",NAMES,S.an)+(S.an===2?range("둥지 온도","tp",S.tp,24,34,1,S.tp+"℃","서늘하게","따뜻하게"):""))+`<p>${["여자 XX, 남자 XY예요. 아빠의 정자가 정해요.","수컷이 ZZ, 암컷이 ZW예요. 사람과 반대로 <b>암컷</b>의 알이 Z나 W를 가져 정해요.",`알 스무 개 중 암컷이 <b>${Math.round(female(S.tp)*20)}개</b>예요. 따뜻할수록 암컷이 많아지는 예예요.`,"수정된 알은 암컷(염색체 두 벌), 수정되지 않은 알은 수컷(한 벌)이 돼요."][S.an]}</p>`,
     r:`악어는 거북과 달리 중간 온도에서 수컷이 많은 종도 있어요. 방식마다 규칙이 달라요.`,
     hud:S=>[["방식",["XY","ZW","온도","수정 여부"][S.an],1],["정하는 것",["정자","암컷의 알","둥지 온도","수정 여부"][S.an],0]],
     scene:S=>{ const a=S.an, B=[], L=[];
       if(a<2){ const [f,m]=sexTxt[a], ch=a?["Z","W"]:["X","X"], cm=a?["Z","Z"]:["X","Y"];
         B.push(rod("a0",-60,-110,{text:ch[0],m1:"violet"}),rod("a1",-60,-80,{text:ch[1],m1:a?"navy":"violet"}),rod("b0",-60,80,{text:cm[0],m1:"violet"}),rod("b1",-60,110,{w:cm[1]==="Y"?50:100,text:cm[1],m1:cm[1]==="Y"?"navy":"violet"}));
         L.push({id:"f",x:-60,y:-95,z:20,dy:-40,text:f,tone:"sun"},{id:"m",x:-60,y:95,z:20,dy:40,text:m,tone:"sun"}); }
       else if(a===2){ const k=Math.round(female(S.tp)*20); for(let i=0;i<20;i++) B.push(dot("e"+i,-130+i%5*52,-110+Math.floor(i/5)*52,40,{h:i<k?30:12,tone:i<k?"sun":"acc",delay:i*10})); L.push({id:"t",x:-5,y:-110,z:0,dy:-28,text:`${S.tp}℃ 둥지의 알 20개`,tone:"mute"},{id:"f",x:-5,y:90,z:0,dy:36,text:`노랑 ${k}개 암컷 · 초록 ${20-k}개 수컷`,tone:"sun"}); }
       else { B.push(dot("z1",-220,-90,100,{tone:"sun",h:14}),rod("h0",-170,-60,{w:60,text:"1",m1:"violet",z:14}),rod("h1",-170,-30,{w:60,text:"2",m1:"green",z:14}),dot("z2",-220,70,100,{tone:"acc",h:14}),rod("h2",-170,120,{w:60,text:"1",m1:"green",z:14}));
         L.push({id:"f",x:-170,y:-40,z:20,dy:-48,text:"수정된 알: 염색체 두 벌 → 암컷",tone:"sun"},{id:"m",x:-170,y:110,z:20,dy:44,text:"수정 안 된 알: 한 벌 → 수컷",tone:"sun"}); }
       return {B,L,V:[[-300,-150,0],[200,150,0]]}; }},
    {n:"수가 다를 때",k:"직접 해보기",h:"성염색체가 달라질 때",
     b:`<p>감수분열에서 염색체가 잘 나뉘지 못하면 성염색체가 하나 더 있거나 없는 알이 생길 수 있어요.</p>`,
     c:S=>{ const c=CHILD(EGG[S.eg],SPERM[S.sg]), key=c.t; return ctl(picks("난자","eg",EGGN,S.eg)+picks("정자","sg",["X 정자","Y 정자"],S.sg))+`<p>염색체 <b>${c.n}개</b>, 성염색체는 <b>${key}</b>예요. ${OUT[key]}</p>`; },
     r:`아주 드문 일이고, 사람마다 몸의 모습과 필요한 도움이 달라요.`,
     hud:S=>{ const c=CHILD(EGG[S.eg],SPERM[S.sg]); return [["염색체 수",c.n+"개",1],["성염색체",c.t,0]]; },
     scene:S=>{ const c=CHILD(EGG[S.eg],SPERM[S.sg]), eg=EGG[S.eg], sp=SPERM[S.sg], B=[{id:"d1",x:-300,y:-150,z:0,w:110,d:110,h:8,tone:"sun thin",...RD},{id:"d2",x:-300,y:50,z:0,w:110,d:110,h:8,tone:"acc thin",...RD},{id:"d3",x:20,y:-110,z:0,w:200,d:200,h:8,tone:"ghost",...RD}];
       eg.forEach((t,i)=>B.push(rod("eg"+i,-245,-110+i*34,{w:60,text:t,m1:"violet",z:8}))); sp.forEach((t,i)=>B.push(rod("sg"+i,-245,90+i*34,{w:t==="Y"?36:60,text:t,m1:t==="Y"?"navy":"violet",z:8}))); c.g.forEach((t,i)=>B.push(rod("ch"+i,120,-10+(i-(c.g.length-1)/2)*40,{w:t==="Y"?44:80,text:t,m1:t==="Y"?"navy":"violet",z:8})));
       return {B,W:[{p:[[-180,-80,2],[10,-20,2]],tone:"solid",arrow:1},{p:[[-180,110,2],[10,0,2]],tone:"solid",arrow:1}],L:[{id:"le",x:-245,y:-95,z:8,dy:-60,text:"난자"},{id:"ls",x:-245,y:105,z:8,dy:48,text:"정자"},{id:"lc",x:120,y:0,z:8,dy:58,text:`${c.n}개 · ${c.t}`,tone:"sun"}],V:[[-300,-150,0],[220,100,0]]}; }},
    {n:"작은 수",k:"직접 해보기",h:"아이가 몇 명 안 되면 쏠려요",legend:"막대 높이는 그런 집의 수예요. 작은 모형으로 실제 계산한 값이에요.",
     b:`<p>아이가 딸이 될지 아들이 될지는 늘 반반이에요. 그래도 아이가 적은 집은 한쪽으로 <b>쏠리기</b> 쉬워요. 가족 100집을 만들어 봐요.</p>`,
     c:S=>{ const n=NF[S.nf], a=FAM(n,S.sd), th=100*2*.5**n; return ctl(picks("한 집의 아이 수","nf",NF.map(v=>v+"명"),S.nf)+act("go7","100집 다시 만들기"))+`<p>한 가지 성뿐인 집이 <b>${a.same}집</b>이에요. 계산하면 100 × 2 × (1/2)<sup>${n}</sup> = ${th<.1?"거의 0":+th.toFixed(1)}집이에요.</p><p>${n<=4?"앞의 아이가 모두 딸이어도 다음 아이가 아들일 확률은 그대로 1/2예요.":"아이가 많아지면 반반에 가까운 집이 대부분이에요."}</p>`; },
     r:`실제 출생 성비는 정확히 1 : 1이 아니고, 남자 아기가 조금 더 많은 편이에요(100 : 105쯤).`,
     hud:S=>{ const a=FAM(NF[S.nf],S.sd); return [["아이 수",NF[S.nf]+"명",0],["한쪽 성뿐인 집",a.same+" / 100",1]]; },
     scene:S=>{ const n=NF[S.nf], a=FAM(n,S.sd), B=a.bins.map((v,i)=>part("bar","h"+i,-300+i*60,-10,{w:44,d:50,h:Math.max(3,v*2.2),m:i===0||i===10?"bad":"sun",grow:1}));
       return {B,L:[{id:"l0",x:-300,y:-10,z:0,dy:38,text:"모두 딸",tone:"mute"},{id:"l5",x:0,y:-10,z:0,dy:38,text:"반반",tone:"mute"},{id:"l10",x:300,y:-10,z:0,dy:38,text:"모두 아들",tone:"mute"}],V:[[-300,-10,200]]}; }}
  ];
  return {id:"sex",title:"성이 정해지는 법",sub:"X와 Y 염색체, 적록색약, 다른 동물의 방법을 따라가며 확률을 계산해요.",legend:"여자는 XX, 남자는 XY예요.",key:"성염색체 XY ZW 적록색약 반성유전 보인자 온도 성결정 클라인펠터 터너",
    init:()=>({step:0,sp:0,gx:1,mm:1,dd:0,qp:8,an:0,tp:29,eg:0,sg:0,nf:0,sd:1}),
    acts:{go7:S=>{ S.sd++; }},
    goals:[["X와 Y 염색체",0],["정자가 아기의 성을 정해요",1],["X에 있는 유전자",2],["엄마가 보인자일 때",3],["남자에게 더 많은 까닭",4],["동물마다 다른 방법",5],["성염색체가 더 있거나 없을 때",6],["작은 수에서는 쏠려요",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 가계도 읽기 ═════════ */
const PEDIGREE=(()=>{
  const RD={axis:"z",p:circleP(24)};
  const dot=(id,x,y,s,o={})=>({id,x,y,z:0,w:s,d:s,h:14,...RD,...o});
  const gcd=(a,b)=>b?gcd(b,a%b):a, fr=(n,d)=>{ if(!n) return "0"; const g=gcd(n,d); return d/g===1?String(n/g):`${n/g}/${d/g}`; };
  const pc=v=>v>=.1?Math.round(v*100)+"%":+(v*100).toFixed(2)+"%";
  // 가상의 가족: 세대 g, 가로 위치 x
  const LAY={F1:[0,-85],F2:[0,25],S1:[1,-250],B1:[1,-140],B2:[1,-30],B3:[1,80],B4:[1,190],C1:[2,-250],C2:[2,-140],C3:[2,135]};
  const IDS=Object.keys(LAY), NAME={F1:"I-1",F2:"I-2",S1:"II-1",B1:"II-2",B2:"II-3",B3:"II-4",B4:"II-5",C1:"III-1",C2:"III-2",C3:"III-3"};
  const FAMS=[["F1","F2",["B1","B2","B3"]],["S1","B1",["C1","C2"]],["B3","B4",["C3"]]], MALE=new Set(["F1","S1","B2","B4","C2","C3"]);
  const PA=new Set(["B1","C2"]), PB=new Set(["F1","B1","B3","C1","C3"]), PX=new Set(["F1","C2"]);
  const YS=g=>-150+g*130;
  // 가계도 그리기. fn(id)이 상자에 더할 값을 돌려줘요.
  const ped=(aff,fn)=>{ const B=IDS.map(id=>{ const [g,x]=LAY[id], o={id,x:x-23,y:YS(g)-23,z:0,w:46,d:46,h:18,tone:aff.has(id)?"dark":"",top:NAME[id],ts:13,...(MALE.has(id)?{}:RD)}; return fn?{...o,...fn(id)}:o; }), W=[];
    for(const [a,b,k] of FAMS){ const y=YS(LAY[a][0]), xa=LAY[a][1], xb=LAY[b][1], xm=(xa+xb)/2, ym=y+65, xs=k.map(c=>LAY[c][1]);
      W.push({p:[[xa+23,y,2],[xb-23,y,2]],tone:"solid"},{p:[[xm,y,2],[xm,ym,2]],tone:"solid"},{p:[[Math.min(xm,...xs),ym,2],[Math.max(xm,...xs),ym,2]],tone:"solid"}); for(const x of xs) W.push({p:[[x,ym,2],[x,y+107,2]],tone:"solid"}); }
    return {B,W}; };
  const tag=(id,text,o={})=>{ const [g,x]=LAY[id]; return {id:"t_"+id,x,y:YS(g),z:18,dy:-30,text,...o}; };
  const rel=id=>{ const par=FAMS.find(f=>f[2].includes(id)), sp=FAMS.filter(f=>f[0]===id||f[1]===id), kids=sp.flatMap(f=>f[2]); return {par:par?[par[0],par[1]]:[],sib:par?par[2].filter(c=>c!==id):[],sp:sp.map(f=>f[0]===id?f[1]:f[0]),kids}; };
  // 숨은 유전자 찾기: 겉으로 정상인 사람 여덟 명
  const UN=["F1","F2","S1","B2","B3","B4","C1","C3"], TRUE={F1:0,F2:0,S1:0,C1:0,B2:2,B3:2,B4:2,C3:2}, MKT=["Aa","AA","AA·Aa"];
  const WHY={F1:"딸 II-2가 aa라서 a를 줬어요. 겉이 정상이니 Aa예요.",F2:"딸 II-2가 aa라서 a를 줬어요. 겉이 정상이니 Aa예요.",S1:"아들 III-2가 aa라서 a를 줬어요. 겉이 정상이니 Aa예요.",C1:"엄마 II-2가 aa라서 a를 받았어요. Aa예요.",
    B2:"부모가 둘 다 Aa라서 AA 1/3, Aa 2/3예요. 겉으론 몰라요.",B3:"부모가 둘 다 Aa라서 AA 1/3, Aa 2/3예요. 겉으론 몰라요.",B4:"밖에서 온 사람이라 정보가 없어요. AA인지 Aa인지 알 수 없어요.",C3:"부모 II-4와 II-5의 유전자를 몰라서 알 수 없어요."};
  const CLUE=[["가계도 A",PA,"열성","II-2는 부모가 둘 다 정상인데 특징이 나타났어요. 숨어 있던 a가 둘 만난 거라서 열성이에요.","우성이라면 특징이 있는 사람의 부모 중 한 명에게는 있어야 해요. II-2의 부모는 둘 다 없어요."],
    ["가계도 B",PB,"우성","특징이 있는 아이마다 부모 중 한 명에게 있고, 세대를 건너뛰지 않아요. 우성이에요.","열성이라면 건너뛰는 일이 흔해요. 여기는 매 세대 이어져서 열성으로는 설명하기 어려워요."]];
  const XT=["상염색체 열성","상염색체 우성","X 염색체 열성"];
  const XR=["가능은 해요. 하지만 밖에서 온 II-1도 보인자여야 하고, 환자가 모두 남자인 것도 우연이어야 해요.","아니에요. III-2는 부모가 둘 다 정상인데 나타났어요. 우성이라면 부모 중 한 명에게 나타나야 해요.","맞아요. 환자가 남자뿐이고, 정상인 딸 II-2를 거쳐 외할아버지에게서 손자에게 건너갔어요."];
  // 아이에게 a를 물려줄 확률
  const PS=[["aa",1,1],["Aa 확실",1,2],["AA 또는 Aa",1,3],["AA",0,1]];
  const REL=[["남남",0],["육촌",1/64],["사촌",1/16],["형제자매",1/4]];
  const prob=(q,F)=>q*q+F*q*(1-q);
  const CASES=[["아이만 특징이 있어요",[["P1",0,-55,0,0],["P2",0,55,1,0],["K",1,0,0,1]],[[ "P1","P2",["K"]]],"가능한 설명이 여럿이에요. 부모가 보인자인 열성, 아들이라면 X 열성, 아이에게 새로 생긴 변화, 환경 때문까지 모두 남아요."],
    ["세 대가 모두 특징이 있어요",[["G0",0,0,1,1],["G1",1,0,1,1],["G2",2,0,0,1]],[],"우성이 가장 잘 맞아요. 다만 같이 사는 가족은 환경도 닮아서, 환경 탓이라는 설명도 완전히 지우지는 못해요."],
    ["아무도 특징이 없어요",[["P1",0,-55,0,0],["P2",0,55,1,0],["K",1,0,0,0]],[["P1","P2",["K"]]],"알 수 있는 것이 거의 없어요. 모두 보인자일 수도, 아닐 수도 있어요. 정상인 사람만으로는 유전자를 확정할 수 없어요."]];
  const HYP=["열성","우성","X 열성","환경"], OKH=[[1,1,1,1],[0,1,0,1],[1,1,1,1]];
  const mini=(c)=>{ const [,pp,fam]=c, at=Object.fromEntries(pp.map(([id,g,x,f,a])=>[id,{g,x,f,a}])), B=pp.map(([id,g,x,f,a])=>({id:"m"+id,x:x-23,y:-110+g*130-23,z:0,w:46,d:46,h:18,tone:a?"dark":"",...(f?RD:{})})), W=[];
    for(const [a,b,k] of fam){ const xa=at[a].x, xb=at[b].x, y=-110+at[a].g*130; W.push({p:[[xa+23,y,2],[xb-23,y,2]],tone:"solid"},{p:[[(xa+xb)/2,y,2],[(xa+xb)/2,y+107,2]],tone:"solid"}); }
    if(!fam.length) W.push({p:[[0,-87,2],[0,-43,2]],tone:"solid"},{p:[[0,43,2],[0,87,2]],tone:"solid"}); return {B,W}; };
  const steps=[
    {n:"기호 읽기",k:"개념",h:"네모와 동그라미, 그리고 선",
     b:`<p>가계도에서 <b>네모는 남자, 동그라미는 여자</b>예요. 둘을 잇는 가로선은 부부, 아래로 내려가는 선은 자식이에요.</p><p>특징이 있는 사람은 색을 진하게 칠해요.</p>`,
     r:`가계도는 한 집안의 몇 세대를 한눈에 보며 특징이 어떻게 전해졌는지 따질 때 써요.`,
     hud:()=>[["세대","3대",0],["특징이 있는 사람","2명",1]],
     scene:()=>{ const s=ped(PA); return {...s,L:[tag("F1","남자",{dy:-30}),tag("F2","여자",{dy:-60}),tag("B1","특징이 있어요",{tone:"sun"}),tag("S1","부부는 가로선")],V:[[-300,150,0],[240,-180,0]]}; }},
    {n:"선 따라가기",k:"직접 해보기",h:"부모, 형제, 배우자, 자녀를 찾아요",
     b:`<p>사람을 눌러 보세요. 선을 따라 그 사람의 부모, 형제자매, 배우자, 자녀를 찾아 줘요.</p>`,
     c:S=>{ const id=IDS[S.who], r=rel(id), nm=a=>a.map(x=>NAME[x]).join(", "); return ctl(picks("누구를 볼까요?","who",IDS.map(x=>NAME[x]),S.who))+`<p><b>${NAME[id]}</b>: ${MALE.has(id)?"남자":"여자"}예요.</p><p>${[["부모",r.par],["형제자매",r.sib],["배우자",r.sp],["자녀",r.kids]].map(([t,a])=>`${t} ${a.length?nm(a):"없음"}`).join(" · ")}</p>`; },
     r:`아이 선은 부부선 가운데에서 내려와요. 바깥에서 온 사람은 부모를 그리지 않아요.`,
     hud:S=>[["고른 사람",NAME[IDS[S.who]],1],["세대",["1대","2대","3대"][LAY[IDS[S.who]][0]],0]],
     scene:S=>{ const id=IDS[S.who], r=rel(id), role=x=>x===id?"나":r.par.includes(x)?"부모":r.sib.includes(x)?"형제자매":r.sp.includes(x)?"배우자":r.kids.includes(x)?"자녀":"", s=ped(PA,x=>({h:role(x)?(x===id?46:32):18,tone:x===id?"sun":PA.has(x)?"dark":"",hit:["who",IDS.indexOf(x)]}));
       return {...s,L:IDS.filter(x=>role(x)).map(x=>tag(x,role(x),{tone:x===id?"sun":"",z:x===id?46:32,dy:-36}))}; }},
    {n:"숨은 유전자",k:"직접 해보기",h:"정상인 사람의 유전자를 짐작해요",legend:"진한 색은 특징이 있는 사람(aa)이에요. 사람을 눌러 유전자를 골라 표시해요.",
     b:`<p>겉이 정상인 사람도 a를 숨기고 있을 수 있어요. 사람을 눌러 유전자를 짐작해 보세요.</p>`,
     c:S=>{ const id=UN[S.sel], m=S.mk[S.sel], ok=S.mk.filter((v,i)=>v===TRUE[UN[i]]).length;
       return ctl(`<div class="lb">${NAME[id]}의 유전자는?</div><div class="picks">${MKT.map((t,i)=>`<button type="button" class="btn pick${m===i?"":" plain"}" style="width:auto;margin:0 6px 6px 0" data-act="mk${i}">${t}</button>`).join("")}</div>`+act("ck","정답 확인하기",1)+act("rs","다시 표시하기",1))+`<p>${S.ck?`맞은 표시 <b>${ok} / 8</b>. ${NAME[id]}: ${WHY[id]}`:`표시한 사람 ${S.mk.filter(v=>v>=0).length} / 8. 알 수 없으면 ‘AA·Aa’를 골라요.`}</p>`; },
     r:`정상인 부모에게 aa 자녀가 있으면 두 부모는 모두 Aa예요.`,
     hud:S=>[["표시한 사람",S.mk.filter(v=>v>=0).length+" / 8",0],["맞은 표시",S.ck?S.mk.filter((v,i)=>v===TRUE[UN[i]]).length+" / 8":"–",1]],
     scene:S=>{ const s=ped(PA,id=>{ const i=UN.indexOf(id); if(i<0) return {top:"aa"}; const m=S.mk[i]; return {hit:["sel",i],h:i===S.sel?40:18,top:m>=0?MKT[m]:NAME[id],ts:m>=0?(m===2?11:15):13,tone:S.ck&&m>=0?(m===TRUE[id]?"acc":"bad"):i===S.sel?"sun":""}; }); return s; }},
    {n:"우성인가 열성인가",k:"직접 해보기",h:"어느 쪽 가계도일까요?",
     b:`<p>두 집안의 가계도가 있어요. 특징이 <b>우성</b>인지 <b>열성</b>인지, 부모와 자식을 비교하며 가려내 보세요.</p>`,
     c:S=>{ const c=CLUE[S.pd], right=c[2]===["우성","열성"][S.gu]; return ctl(picks("가계도","pd",["가계도 A","가계도 B"],S.pd)+picks("내 생각","gu",["우성","열성"],S.gu))+`<p>${S.gu<0?"부모에게는 없는데 자식에게 나타난 일이 있는지 찾아보세요.":right?`맞아요. ${c[3]}`:`다시 생각해 봐요. ${c[4]}`}</p>`; },
     r:`한 가계도만으로는 확신하기 어려울 때가 많아요. 사람 수가 많을수록 단서가 늘어요.`,
     hud:S=>[["보는 가계도",CLUE[S.pd][0],0],["특징 있는 사람",CLUE[S.pd][1].size+"명",1]],
     scene:S=>{ const aff=CLUE[S.pd][1], s=ped(aff); return {...s,L:[tag("F1",S.pd?"특징이 있어요":"정상",{tone:"sun"})]}; }},
    {n:"X 가계도",k:"직접 해보기",h:"환자가 남자에게만 보여요",
     b:`<p>이 집안은 특징이 있는 사람이 <b>남자뿐</b>이에요. 유전 방식 셋 가운데 어느 것이 맞을지 하나씩 대어 보세요.</p>`,
     c:S=>ctl(picks("생각해 볼 방식","xt",XT,S.xt))+`<p>${XR[S.xt]}</p>`,
     r:`딸이 보인자이면 자기는 멀쩡해도 아들에게 물려줄 수 있어요. 앞에서 배운 적록색약이 이런 모양이에요.`,
     hud:S=>[["특징이 있는 사람","남자 2명",0],["생각해 본 방식",XT[S.xt],1]],
     scene:S=>{ const s=ped(PX); return {...s,L:[tag("F1","환자",{tone:"sun"}),tag("C2","환자",{tone:"sun"}),tag("B1","보인자?",{tone:"mute"})]}; }},
    {n:"앞으로의 확률",k:"직접 해보기",h:"아이가 aa일 확률을 곱해요",legend:SIM,
     b:`<p>부모가 <b>a를 물려줄 확률</b>을 곱하면 아이가 aa일 확률이 나와요. aa는 늘 a를 주고, Aa는 1/2을 줘요.</p>`,
     c:S=>{ const [,a1,b1]=PS[S.p1], [,a2,b2]=PS[S.p2], n=a1*a2, d=b1*b2, v=n/d; return ctl(picks("한쪽 부모","p1",PS.map(p=>p[0]),S.p1)+picks("다른 쪽 부모","p2",PS.map(p=>p[0]),S.p2))+`<p>${fr(a1,b1)} × ${fr(a2,b2)} = <b>${fr(n,d)}</b>, 약 <b>${pc(v)}</b>예요.</p><p>${S.p1===2&&S.p2===2?"둘 다 ‘AA 또는 Aa’면 부모가 a를 줄 확률은 각각 1/3이라서 1/3 × 1/3 = 1/9예요.":v===0?"한쪽이 AA면 아이는 aa가 될 수 없어요.":"아이가 나올 때마다 같은 확률로 새로 정해져요."}</p>`; },
     r:`AA 또는 Aa인 사람이 a를 줄 확률 1/3은, Aa일 확률 2/3에 a를 줄 확률 1/2를 곱한 값이에요.`,
     hud:S=>{ const n=PS[S.p1][1]*PS[S.p2][1], d=PS[S.p1][2]*PS[S.p2][2]; return [["aa일 확률",fr(n,d),1],["백분율",pc(n/d),0]]; },
     scene:S=>{ const n=PS[S.p1][1]*PS[S.p2][1], d=PS[S.p1][2]*PS[S.p2][2], k=Math.round(n/d*100), B=[{id:"pa",x:-273,y:-133,z:0,w:46,d:46,h:18,top:S.p1===2?"?":S.p1===1?"Aa":PS[S.p1][0],ts:13,tone:S.p1===0?"dark":""},{...dot("pb",-173,-133,46,{top:S.p2===2?"?":S.p2===1?"Aa":PS[S.p2][0],ts:13,tone:S.p2===0?"dark":""})},{...dot("kid",-223,17,46,{top:"?",ts:20,tone:"sun"})}];
       for(let i=0;i<100;i++) B.push(dot("g"+i,-30+i%10*24,-120+Math.floor(i/10)*24,18,{h:i<k?24:8,tone:i<k?"dark":"acc thin"}));
       return {B,W:[{p:[[-227,-110,2],[-173,-110,2]],tone:"solid"},{p:[[-200,-110,2],[-200,12,2]],tone:"solid",arrow:1}],L:[above(B[0],"부모 1",{dy:-30}),under(B[1],"부모 2",{dy:40}),{id:"gl",x:90,y:-120,z:0,dy:-24,text:`아이 100명 중 약 ${k}명이 aa`,tone:"sun"}],V:[[-290,60,0],[230,130,0]]}; }},
    {n:"가까운 친척",k:"직접 해보기",h:"같은 조상이 있으면 겹칠 수 있어요",legend:"희귀한 열성 유전자 하나를 따진 계산이에요. 사람의 가치와는 상관없어요.",
     b:`<p>가까운 친척은 같은 조상의 유전자를 나눠 가질 수 있어요. 그래서 같은 a가 만날 확률이 조금 커져요.</p>`,
     c:S=>{ const q=S.qr/1000, F=REL[S.rl][1], v=prob(q,F), v0=prob(q,0); return ctl(picks("두 사람의 관계","rl",REL.map(r=>r[0]),S.rl)+range("희귀한 열성 유전자의 비율 q","qr",S.qr,5,50,5,(S.qr/10)+"%","0.5%","5%"))+`<p>aa 확률 = q² + F×q×(1−q), F = ${S.rl?fr(Math.round(F*64),64):"0"}</p><p>10만 명 중 약 <b>${num(v*1e5)}명</b>이에요. 남남은 ${num(v0*1e5)}명${S.rl?`, <b>${num1(v/v0)}배</b>예요.`:"이라 기준이에요."}</p>`; },
     r:`대부분의 아이는 건강해요. 먼 친척일수록 차이가 작고, 유전자 하나만 본 계산이에요.`,
     hud:S=>{ const q=S.qr/1000, v=prob(q,REL[S.rl][1]); return [["10만 명당",num(v*1e5)+"명",1],["남남과 견주면",num1(v/prob(q,0))+"배",0]]; },
     scene:S=>{ const q=S.qr/1000, vs=REL.map(r=>prob(q,r[1])*1e5), u=150/Math.max(...vs), B=vs.map((v,i)=>part("bar","r"+i,-195+i*130,-20,{w:70,d:56,h:Math.max(4,v*u),m:i===S.rl?"sun":"green",grow:1}));
       return {B,L:[...B.map((b,i)=>above(b,num(vs[i])+"명",{tone:i===S.rl?"sun":"mute"})),...B.map((b,i)=>under(b,REL[i][0],{dy:60,tone:i===S.rl?"sun":"mute"}))],V:[[-195,-20,170]]}; }},
    {n:"알 수 없는 것",k:"직접 해보기",h:"가계도 하나로는 한계가 있어요",
     b:`<p>가계도는 강력하지만 만능은 아니에요. 사람 수가 적거나 정보가 모자라면 여러 설명이 함께 남아요. 세 경우를 살펴보세요.</p>`,
     c:S=>ctl(picks("경우","cs",CASES.map(c=>c[0]),S.cs))+`<p>${CASES[S.cs][3]}</p>`,
     r:`그래서 의사는 가계도에 검사 결과를 더해 판단해요. 유전자 검사로 정확히 확인하기도 해요.`,
     hud:S=>[["남은 설명",OKH[S.cs].filter(Boolean).length+" / 4",1],["경우",CASES[S.cs][0],0]],
     scene:S=>{ const m=mini(CASES[S.cs]), ok=OKH[S.cs], B=[...m.B,...HYP.map((t,i)=>({id:"hy"+i,x:100+i%2*110,y:-90+Math.floor(i/2)*110,z:0,w:84,d:84,h:ok[i]?34:8,tone:ok[i]?"sun":"ghost",top:t,ts:20}))];
       return {B,W:m.W,L:[{id:"hl",x:197,y:-90,z:0,dy:-30,text:"남은 설명",tone:"sun"}],V:[[-120,-140,0],[300,110,0]]}; }}
  ];
  return {id:"pedigree",title:"가계도 읽기",sub:"네모와 동그라미를 따라가며 숨은 유전자와 앞으로의 확률을 찾아요.",legend:"네모는 남자, 동그라미는 여자, 진한 색은 특징이 있는 사람이에요.",key:"가계도 보인자 열성 우성 근친 X 연관 확률 유전 상담",
    init:()=>({step:0,who:3,sel:0,mk:UN.map(()=>-1),ck:0,pd:0,gu:-1,xt:0,p1:2,p2:2,rl:2,qr:10,cs:0}),
    changed:(S,k)=>{ if(k==="pd") S.gu=-1; },
    acts:{mk0:S=>{ S.mk[S.sel]=0; S.ck=0; },mk1:S=>{ S.mk[S.sel]=1; S.ck=0; },mk2:S=>{ S.mk[S.sel]=2; S.ck=0; },ck:S=>{ S.ck=1; },rs:S=>{ S.mk=UN.map(()=>-1); S.ck=0; }},
    goals:[["네모와 동그라미, 선",0],["선을 따라 식구 찾기",1],["겉이 정상인 사람의 유전자",2],["우성과 열성 가려내기",3],["X에 있는 유전자의 모양",4],["아이가 나올 확률 곱하기",5],["가까운 친척 사이의 확률",6],["가계도의 한계",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 혈액형은 어떻게 정해질까 ═════════ */
const ABO=(()=>{
  const RD={axis:"z",p:circleP(24)};
  const dot=(id,x,y,s,o={})=>({id,x,y,z:0,w:s,d:s,h:14,...RD,...o});
  const T4=["A","B","AB","O"], GEN=["AA","AO","BB","BO","AB","OO"], MT={A:"sun",B:"green",AB:"violet",O:"bad"};
  const GTS={A:["AA","AO"],B:["BB","BO"],AB:["AB"],O:["OO"]}, ANT={A:["A"],B:["B"],AB:["A","B"],O:[]};
  const bt=g=>g.includes("A")&&g.includes("B")?"AB":g.includes("A")?"A":g.includes("B")?"B":"O", norm=(a,b)=>[a,b].sort().join("");
  const kids=(g1,g2)=>new Set([...g1].flatMap(a=>[...g2].map(b=>bt(a+b))));
  const kidsT=(t1,t2)=>{ const s=new Set(); for(const g1 of GTS[t1]) for(const g2 of GTS[t2]) kids(g1,g2).forEach(x=>s.add(x)); return T4.filter(x=>s.has(x)); };
  const okT=(d,r)=>ANT[d].every(a=>ANT[r].includes(a)), lack=(d,r)=>ANT[d].filter(a=>!ANT[r].includes(a));
  const vial=(id,cx,cy,t,o={})=>part("evo1Vial",id,cx,cy,{m:MT[t],text:t,w:52,d:52,h:104,...o});
  const pc=v=>Math.round(v*100)+"%", f1=v=>+v.toFixed(1);
  const RH=["DD","Dd","dd"], PAIRS=[["A","B"],["A","A"],["AB","O"]];
  const PRE=[["O 많음",20,10],["A 많음",40,10],["고름",25,25]];
  const freq=(a,b)=>{ const p=a/100, q=b/100, r=1-p-q; return [p*p+2*p*r,q*q+2*q*r,2*p*q,r*r]; };
  const steps=[
    {n:"세 가지 유전자",k:"개념",h:"한 자리에 A, B, O 셋이 있어요",
     b:`<p>ABO 혈액형은 한 자리에 <b>A, B, O</b> 세 가지 유전자가 있어요. 사람은 둘을 가져서 짝이 여섯 가지예요.</p><p>이 여섯 가지가 혈액형 네 가지로 나뉘어요.</p>`,
     r:`한 자리에 셋 이상의 유전자가 있을 수 있어요. 이렇게 짝이 될 수 있는 형태를 대립 유전자라고 해요.`,
     hud:()=>[["유전자 짝","6가지",0],["혈액형","4가지",1]],
     scene:()=>{ const vx={A:-220,B:0,AB:165,O:275}, B=[...GEN.map((g,i)=>dot("c"+g,-275+i*110-33,-173,66,{top:g,ts:22,h:16,tone:bt(g)==="A"?"sun":bt(g)==="B"?"acc":bt(g)==="AB"?"dark":""})),...T4.map(t=>vial("v"+t,vx[t],70,t))];
       return {B,W:GEN.map((g,i)=>({p:[[-275+i*110,-100,2],[vx[bt(g)],30,2]],tone:"solid",arrow:1})),L:[{id:"lc",x:0,y:-140,z:16,dy:-80,text:"유전자 짝 여섯 가지",tone:"sun"},...T4.map(t=>under(B.find(b=>b.id==="v"+t),t+"형",{dy:46}))],V:[[-300,-180,0],[300,100,0]]}; }},
    {n:"함께 드러나요",k:"직접 해보기",h:"A와 B는 둘 다 보이고 O는 가려져요",legend:"네모 표지는 A, 동그라미 표지는 B예요. O는 표지가 없어요.",
     b:`<p>적혈구 겉에는 혈액형을 정하는 <b>표지</b>가 붙어요. A 유전자는 A 표지, B 유전자는 B 표지를 만들고, O는 표지를 만들지 못해요.</p>`,
     c:S=>{ const g=norm("ABO"[S.g1],"ABO"[S.g2]), t=bt(g); return ctl(picks("유전자 하나","g1",["A","B","O"],S.g1)+picks("다른 하나","g2",["A","B","O"],S.g2))+`<p>유전자 짝은 <b>${g}</b>, 혈액형은 <b>${t}형</b>이에요.</p><p>${t==="AB"?"A와 B가 둘 다 드러나요. 이것을 공우성이라고 해요.":t==="O"?"표지가 하나도 없어요. O는 둘 다 O일 때만 드러나요.":`${t} 표지만 보여요. O는 ${t}와 함께 있으면 가려져요.`}</p>`; },
     r:`이 표지를 항원이라고 해요. 혈액형은 적혈구 겉에 어떤 항원이 있는지로 나눠요.`,
     hud:S=>{ const g=norm("ABO"[S.g1],"ABO"[S.g2]); return [["유전자 짝",g,0],["혈액형",bt(g)+"형",1]]; },
     scene:S=>{ const a=["A","B","O"][S.g1], b=["A","B","O"][S.g2], t=bt(a+b), cx=-150, off=[[[-50,-30],[-10,-62],[30,-38]],[[-45,30],[-5,60],[35,34]]], B=[{id:"cell",x:-250,y:-100,z:0,w:200,d:200,h:16,tone:"bad",...RD}];
       [a,b].forEach((al,i)=>{ if(al!=="O") off[i].forEach(([ox,oy],k)=>B.push(al==="A"?{id:`mk${i}${k}`,x:cx+ox-14,y:oy-14,z:16,w:28,d:28,h:14,tone:"sun"}:dot(`mk${i}${k}`,cx+ox-14,oy-14,28,{z:16,h:14,tone:"dark"}))); });
       B.push(vial("res",150,0,t,{w:64,d:64,h:130}));
       return {B,W:[{p:[[-40,0,2],[100,0,2]],tone:"solid",arrow:1}],L:[above(B[0],`유전자 ${a}와 ${b}`,{dy:-34}),under(B.at(-1),t+"형",{dy:60,tone:"sun"})]}; }},
    {n:"자녀의 혈액형",k:"직접 해보기",h:"부모의 혈액형으로 자녀를 가늠해요",
     b:`<p>A형은 AA일 수도 AO일 수도 있어요. 그래서 <b>나올 수 있는 혈액형</b>을 가짓수로 말해요.</p>`,
     c:S=>{ const k=kidsT(T4[S.t1],T4[S.t2]); return ctl(picks("한쪽 부모","t1",T4.map(t=>t+"형"),S.t1)+picks("다른 쪽 부모","t2",T4.map(t=>t+"형"),S.t2))+`<p>${T4[S.t1]}형과 ${T4[S.t2]}형 부모에게서 나올 수 있는 혈액형은 <b>${k.join(", ")}</b>예요.</p><p>${k.length===1?"하나로 정해져요.":"숨은 유전자에 따라 여러 혈액형이 나올 수 있어요."}</p>`; },
     r:`A형 × A형 부모가 둘 다 AO라면 OO인 아이도 나와요. 겉이 같아도 유전자는 달라요.`,
     hud:S=>{ const k=kidsT(T4[S.t1],T4[S.t2]); return [["부모",T4[S.t1]+"형 × "+T4[S.t2]+"형",0],["나올 수 있는 혈액형",k.join(", "),1]]; },
     scene:S=>{ const k=kidsT(T4[S.t1],T4[S.t2]), B=[vial("pa",-250,-60,T4[S.t1]),vial("pb",-250,60,T4[S.t2]),...T4.map((t,j)=>vial("r"+t,-60+j*110,0,t,{st:k.includes(t)?"ok":"off",lv:k.includes(t)?.7:.3}))];
       return {B,W:[{p:[[-215,-60,2],[-110,-60,2],[-110,0,2]],tone:"solid"},{p:[[-215,60,2],[-110,60,2],[-110,0,2]],tone:"solid"},{p:[[-110,0,2],[-92,0,2]],tone:"solid",arrow:1}],L:[under(B[0],"한쪽 부모",{dy:44}),under(B[1],"다른 쪽 부모",{dy:44}),...T4.map((t,j)=>under(B[2+j],k.includes(t)?t+"형 가능":t+"형 불가",{dy:46,tone:k.includes(t)?"sun":"mute"}))],V:[[-290,-100,0],[300,100,0]]}; }},
    {n:"불가능한 조합",k:"직접 해보기",h:"이런 부모는 있을 수 없어요",
     b:`<p>아이의 혈액형과 한쪽 부모의 혈액형을 알면, <b>다른 쪽 부모가 될 수 없는 혈액형</b>을 지울 수 있어요.</p>`,
     c:S=>{ const ok=T4.filter(o=>kidsT(T4[S.p0],o).includes(T4[S.c0])); return ctl(picks("아이","c0",T4.map(t=>t+"형"),S.c0)+picks("한쪽 부모","p0",T4.map(t=>t+"형"),S.p0))+`<p>${ok.length?`다른 쪽 부모는 <b>${ok.map(t=>t+"형").join(", ")}</b> 중 하나예요.`:`이 조합은 ABO 유전자로는 만들어지지 않아요. ${T4[S.p0]}형 부모는 ${T4[S.c0]}형 아이에게 필요한 유전자를 줄 수 없어요.`}</p>`; },
     r:`아주 드문 예외가 있어서, 혈액형만으로 가족 관계를 단정하지 않아요. 확인할 때는 DNA 검사를 써요.`,
     hud:S=>{ const ok=T4.filter(o=>kidsT(T4[S.p0],o).includes(T4[S.c0])); return [["가능한 다른 부모",ok.length+"가지",1],["아이",T4[S.c0]+"형",0]]; },
     scene:S=>{ const ok=T4.map(o=>kidsT(T4[S.p0],o).includes(T4[S.c0])), B=[vial("pa",-250,-70,T4[S.p0]),vial("ch",-250,70,T4[S.c0]),...T4.map((t,j)=>vial("r"+t,-60+j*110,0,t,{st:ok[j]?"ok":"off",lv:ok[j]?.7:.3}))];
       return {B,L:[under(B[0],"한쪽 부모",{dy:44}),under(B[1],"아이",{dy:44}),{id:"lq",x:105,y:0,z:104,dy:-44,text:"다른 쪽 부모는?",tone:"sun"},...T4.map((t,j)=>under(B[2+j],ok[j]?t+"형 가능":t+"형 불가",{dy:46,tone:ok[j]?"sun":"mute"}))],V:[[-290,-110,0],[300,100,0]]}; }},
    {n:"피를 섞으면",k:"직접 해보기",h:"표지가 낯설면 뭉쳐요",legend:"○는 ABO로 맞는 경우, ×는 맞지 않는 경우예요.",
     b:`<p>혈액형이 다른 피가 섞이면 받는 사람의 몸이 낯선 표지를 알아보고 막으려 해요. 그래서 적혈구가 뭉칠 수 있어요.</p>`,
     c:S=>{ const d=T4[S.d0], r=T4[S.r0], ok=okT(d,r), m=lack(d,r); return ctl(picks("피를 주는 사람","d0",T4.map(t=>t+"형"),S.d0)+picks("받는 사람","r0",T4.map(t=>t+"형"),S.r0))+`<p>${ok?`${d}형 피의 표지가 ${r}형 사람에게도 모두 있어서 ABO로는 맞아요.`:`${r}형 사람은 ${m.join("·")} 표지를 낯설게 여겨요. 뭉쳐서 위험해요.`}</p>`; },
     r:`O형 피는 ABO 표지가 없지만 다른 검사도 꼭 필요해요. 직접 섞어 보지 않아요.`,
     hud:S=>{ const d=T4[S.d0], r=T4[S.r0]; return [["주는 사람",d+"형",0],["ABO로",okT(d,r)?"맞아요":"맞지 않아요",1]]; },
     scene:S=>{ const d=T4[S.d0], r=T4[S.r0], ok=okT(d,r), B=[vial("dn",-290,-60,d),vial("rc",-290,70,r,{st:ok?"ok":"bad"})];
       T4.forEach((t,i)=>{ B.push(dot("rh"+i,-188,-123+i*58,50,{top:t,ts:18,tone:"dark",h:12}),dot("ch"+i,-130+i*58+0,-181,50,{top:t,ts:18,tone:"dark",h:12})); T4.forEach((u,j)=>{ const o=okT(t,u), sel=i===S.d0&&j===S.r0; B.push({id:`m${i}${j}`,x:-130+j*58,y:-123+i*58,z:0,w:50,d:50,h:sel?30:o?18:8,tone:o?"sun":"bad",top:o?"○":"×",ts:22}); }); });
       return {B,W:[{p:[[-290,-28,2],[-290,38,2]],tone:ok?"sun":"bad",arrow:1}],L:[above(B[0],"주는 사람",{dy:-34}),under(B[1],"받는 사람",{dy:50}),above(B[2],"주는 쪽",{dy:-30}),above(B[3],"받는 쪽",{dy:-30})],V:[[-320,-190,0],[60,130,0]]}; }},
    {n:"Rh 혈액형",k:"직접 해보기",h:"+와 −는 또 다른 유전자예요",legend:"빨간 칸은 Rh+, 노란 칸은 Rh−예요.",
     b:`<p>Rh는 ABO와 <b>다른 자리</b>의 유전자예요. D가 있으면 Rh+, dd라야 Rh−예요.</p>`,
     c:S=>{ const A=[...RH[S.h1]], Bm=[...RH[S.h2]], cells=A.flatMap(a=>Bm.map(b=>[a,b].sort().join(""))), n=cells.filter(g=>g==="dd").length; return ctl(picks("한쪽 부모","h1",RH,S.h1)+picks("다른 쪽 부모","h2",RH,S.h2))+`<p>Rh−인 아이는 4칸 중 <b>${n}칸</b>, 확률은 ${n}/4 = ${pc(n/4)}예요.</p><p>ABO와 따로 물려받아서 곱해요. 둘 다 AO면 O형이고 Rh−일 확률은 ${n}/16이에요.</p>`; },
     r:`Rh−인 엄마와 Rh+인 아기는 병원에서 미리 확인해요.`,
     hud:S=>{ const n=[...RH[S.h1]].flatMap(a=>[...RH[S.h2]].map(b=>[a,b].sort().join(""))).filter(g=>g==="dd").length; return [["Rh−일 확률",pc(n/4),1],["Rh+일 확률",pc(1-n/4),0]]; },
     scene:S=>{ const A=[...RH[S.h1]], Bm=[...RH[S.h2]], gx=0, gy=0, B=[];
       Bm.forEach((a,j)=>B.push(dot("hc"+j,gx+j*94+17,gy-84,50,{top:a,ts:22,tone:"dark",h:12}))); A.forEach((a,i)=>B.push(dot("hr"+i,gx-84,gy+i*94+17,50,{top:a,ts:22,tone:"dark",h:12})));
       A.forEach((a,i)=>Bm.forEach((b,j)=>{ const g=[a,b].sort().join(""), m=g==="dd"; B.push(dot("rc"+i+j,gx+j*94,gy+i*94,84,{top:g,ts:26,h:m?10:30,tone:m?"sun":"bad",delay:(i*2+j)*40})); }));
       return {B,L:[above(B[0],"다른 쪽 부모",{dy:-30}),above(B[2],"한쪽 부모",{dy:-30})],V:[[-100,-110,0],[200,200,0]]}; }},
    {n:"나라마다 달라요",k:"직접 해보기",h:"비율이 다르면 결과도 달라요",legend:"비율은 설명을 위한 예시예요.",
     b:`<p>O형은 <b>O 비율의 제곱</b>이에요.</p>`,
     c:S=>{ const r=100-S.pa-S.pb, f=freq(S.pa,S.pb); return ctl(picks("예시","pre",PRE.map(p=>p[0]),S.pre)+range("A 비율","pa",S.pa,0,90,5,S.pa+"%","0%","90%")+range("B 비율","pb",S.pb,0,90,5,S.pb+"%","0%","90%"))+`<p>O형 ${r}%×${r}% = <b>${f1(f[3]*100)}%</b>, AB형 2×${S.pa}%×${S.pb}% = <b>${f1(f[2]*100)}%</b></p>`; },
     r:`집단마다 달라요. 우열은 아니에요.`,
     hud:S=>{ const f=freq(S.pa,S.pb); return [["가장 많은 혈액형",T4[f.indexOf(Math.max(...f))]+"형",1],["O 유전자",(100-S.pa-S.pb)+"%",0]]; },
     scene:S=>{ const f=freq(S.pa,S.pb), mx=Math.max(...f), B=[], L=[]; f.forEach((v,i)=>{ const cx=-250+i*130, b=part("bar","b"+i,cx,-30,{w:70,d:50,h:Math.max(4,v*320),m:MT[T4[i]],grow:1}); B.push(b,vial("v"+i,cx,70,T4[i])); L.push(above(b,f1(v*100)+"%",{tone:v===mx?"sun":"mute"}),under(B.at(-1),T4[i]+"형",{dy:i%2?92:50})); });
       return {B,L,V:[[-250,-30,200]]}; }},
    {n:"자녀로 추리",k:"직접 해보기",h:"자녀의 혈액형이 부모의 숨은 유전자를 알려요",
     b:`<p>자녀의 혈액형으로 부모의 <b>숨은 유전자</b>를 추리해요. 부모와 자녀를 골라 보세요.</p>`,
     c:S=>{ const [ft,mt]=PAIRS[S.pr], ct=T4[S.ck2], sets=cons(ft,mt,ct); return ctl(picks("부모","pr",PAIRS.map(p=>p[0]+"형 × "+p[1]+"형"),S.pr)+picks("자녀","ck2",T4.map(t=>t+"형"),S.ck2))+`<p>${!sets?`${ft}형 × ${mt}형 부모에게서 ${ct}형 아이는 나올 수 없어요.`:`${ft}형 부모는 <b>${sets[0].join(" 또는 ")}</b>, ${mt}형 부모는 <b>${sets[1].join(" 또는 ")}</b>예요.`}</p>${!sets?"":`<p>${sets[0].length===1&&sets[1].length===1?"유전자 짝이 모두 정해졌어요!":"아직 정해지지 않았어요. 자녀가 더 있으면 단서가 늘어요."}</p>`}`; },
     r:`한 사람의 혈액형이 다른 사람의 단서가 돼요. 가계도 읽기의 기본이에요.`,
     hud:S=>{ const [ft,mt]=PAIRS[S.pr], sets=cons(ft,mt,T4[S.ck2]); return [["남은 짝",sets?sets[0].length*sets[1].length+"가지":"없음",1],["자녀",T4[S.ck2]+"형",0]]; },
     scene:S=>{ const [ft,mt]=PAIRS[S.pr], ct=T4[S.ck2], sets=cons(ft,mt,ct), B=[vial("fa",-280,-80,ft),vial("mo",-280,80,mt),vial("ch",170,0,ct,{w:64,d:64,h:130})];
       const chips=(id,t,y,s)=>GTS[t].map((g,k)=>dot(id+k,-225+k*70,y-28,56,{top:g,ts:20,h:s&&s.includes(g)?30:6,tone:s&&s.includes(g)?"sun":"ghost"}));
       B.push(...chips("fg",ft,-80,sets&&sets[0]),...chips("mg",mt,80,sets&&sets[1]));
       return {B,W:[{p:[[-70,-80,2],[100,-20,2]],tone:sets?"sun":"bad",arrow:1},{p:[[-70,80,2],[100,20,2]],tone:sets?"sun":"bad",arrow:1}],L:[above(B[0],"아빠 "+ft+"형",{dy:-50}),under(B[1],"엄마 "+mt+"형",{dy:46}),under(B[2],"자녀 "+ct+"형",{dy:60,tone:"sun"})],V:[[-310,-120,0],[220,120,0]]}; }}
  ];
  // 부모 유전자 짝 가운데 자녀의 혈액형을 낼 수 있는 것만 남겨요. 없으면 null
  function cons(ft,mt,ct){ const a=new Set(), b=new Set(); for(const g1 of GTS[ft]) for(const g2 of GTS[mt]) if(kids(g1,g2).has(ct)){ a.add(g1); b.add(g2); } return a.size?[GTS[ft].filter(g=>a.has(g)),GTS[mt].filter(g=>b.has(g))]:null; }
  return {id:"abo",title:"혈액형은 어떻게 정해질까",sub:"A, B, O 유전자를 짝지으며 가능한 혈액형을 따지고, 비율이 달라지는 까닭을 봐요.",legend:"A, B, O는 한 자리에 있는 세 가지 유전자예요.",key:"ABO 혈액형 공우성 Rh 수혈 대립 유전자 항원 항체",
    init:()=>({step:0,g1:0,g2:2,t1:0,t2:1,c0:3,p0:0,d0:3,r0:0,h1:1,h2:1,pre:0,pa:20,pb:10,pr:0,ck2:3}),
    changed:(S,k)=>{ if(k==="pre"){ S.pa=PRE[S.pre][1]; S.pb=PRE[S.pre][2]; } else if(k==="pa"||k==="pb"){ S.pre=-1; if(S.pa+S.pb>95){ if(k==="pa") S.pb=95-S.pa; else S.pa=95-S.pb; } } },
    goals:[["유전자가 셋, 짝이 여섯",0],["A와 B는 함께 드러나요",1],["부모로 자녀의 혈액형 가늠하기",2],["불가능한 조합 지우기",3],["피를 섞으면 생기는 일",4],["Rh 혈액형과 확률 곱하기",5],["나라마다 다른 비율",6],["자녀로 부모의 숨은 유전자 추리",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 같은 종도 모두 달라요 ═════════ */
const VARIATION=(()=>{
  const gs=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const zs=(seed,n)=>{ const r=rng(seed); return Array.from({length:n},()=>gs(r)); };
  const pc=v=>Math.round(v*100)+"%", f1=v=>(Math.round(v*10)/10).toFixed(1), sdOf=a=>{ const m=mean(a); return Math.sqrt(mean(a.map(v=>(v-m)**2))); };
  const erf=x=>{ const t=1/(1+.3275911*Math.abs(x)), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x); return x<0?-y:y; }, within=k=>erf(k/Math.SQRT2);
  const Z1=zs(42,1000), H=Z1.map(z=>165+8*z), N2=[10,50,200,1000];
  const hist=(a,lo,w,n)=>{ const c=Array(n).fill(0); for(const v of a){ const i=Math.floor((v-lo)/w); if(i>=0&&i<n) c[i]++; } return c; };
  const ZA=zs(7,500), DS=[ZA.map(z=>165+4*z),ZA.map(z=>165+10*z)];
  const C=n=>{ let c=1; return Array.from({length:n+1},(_,k)=>{ if(k) c=c*(n-k+1)/k; return c; }); };
  const ZG=zs(11,40), ZE=zs(12,40), ZN=zs(13,16), ZV=zs(14,16), Z8=zs(15,30);
  const TW=[["키",.90,.50],["몸무게",.75,.40],["취미",.55,.45]];
  const SD8=[0,3,8], sim8=memo((vr,gens)=>{ const r=rng(vr*131+5), sd=SD8[vr]; let pop=Z8.map(z=>100+sd*z); const means=[mean(pop)]; for(let g=0;g<gens;g++){ const top=pop.map(v=>[v+3*gs(r),v]).sort((a,b)=>b[0]-a[0]).slice(0,15).map(q=>q[1]); pop=Array.from({length:30},()=>top[Math.floor(r()*15)]+sd*.5*gs(r)); means.push(mean(pop)); } return {pop:pop.slice().sort((a,b)=>a-b),means}; });
  const fly=(id,cx,cy,o={})=>{ const k=o.k||1; return part("evo1Fly",id,cx,cy,{w:Math.round(92*k),d:Math.round(56*k),h:Math.round(46*k),bd:o.bd,wg:o.wg,ey:o.ey,sx:o.sx}); };
  const FL=[{},{ey:"white"},{wg:"short"},{bd:"black"},{k:1.25,sx:"m"},{k:.8},{sx:"m"},{bd:"black",ey:"white",wg:"short"}];
  const steps=[
    {n:"다 달라요",k:"개념",h:"같은 종도 한 마리씩 달라요",
     b:`<p>같은 종이어도 개체마다 조금씩 달라요. 초파리 여덟 마리만 봐도 눈 색, 날개, 크기, 몸 색이 서로 달라요.</p><p>이런 차이를 <b>변이</b>라고 해요.</p>`,
     r:`이 차이에는 유전자 때문인 것도, 자란 환경 때문인 것도 있어요. 이어지는 단계에서 나눠 봐요.`,
     hud:()=>[["보이는 차이","4가지",1],["살펴본 초파리","8마리",0]],
     scene:()=>{ const B=FL.map((o,i)=>fly("f"+i,-195+i%4*130,i<4?-70:70,o)), at=n=>B[n];
       return {B,L:[under(at(1),"눈 색",{dy:46}),under(at(2),"날개",{dy:46}),under(at(3),"몸 색",{dy:46}),under(at(4),"크기",{dy:50})],V:[[-250,-130,0],[250,130,0]]}; }},
    {n:"종 모양",k:"직접 해보기",h:"많이 재면 산 모양이 보여요",legend:"어른 키의 예시예요. 막대 높이는 그 범위의 사람 수이고, 가장 높은 막대에 맞춰 그렸어요.",
     b:`<p>키를 5cm 범위로 묶어 막대로 쌓아 봐요. 적게 재면 들쭉날쭉하지만 <b>많이 재면</b> 가운데가 높은 종 모양이 보여요.</p>`,
     c:S=>{ const n=N2[S.n2], c=hist(H.slice(0,n),135,5,12), mx=c.indexOf(Math.max(...c)); return ctl(picks("잰 사람 수","n2",N2.map(v=>num(v)+"명"),S.n2))+`<p>${num(n)}명을 쟀어요. 가장 많은 범위는 <b>${135+mx*5}~${140+mx*5}cm</b>예요.</p><p>${n<50?"사람이 적으면 모양을 알기 어려워요.":n<500?"가운데가 높은 산 모양이 보여요.":"매끈한 종 모양이에요. 양쪽 끝은 드물어요."}</p>`; },
     r:`키, 몸무게처럼 연속으로 변하는 특징은 보통 가운데가 흔하고 양 끝이 드문 모양을 해요.`,
     hud:S=>{ const n=N2[S.n2], a=H.slice(0,n); return [["잰 사람",num(n)+"명",0],["평균 키",f1(mean(a))+"cm",1]]; },
     scene:S=>{ const n=N2[S.n2], c=hist(H.slice(0,n),135,5,12), u=170/Math.max(...c,1), B=c.map((v,i)=>part("bar","h"+i,-275+i*50,-10,{w:38,d:50,h:Math.max(3,v*u),m:v===Math.max(...c)?"sun":"green",grow:1}));
       return {B,L:[{id:"a",x:-275,y:-10,z:0,dy:38,text:"135~140cm",tone:"mute"},{id:"b",x:25,y:-10,z:0,dy:38,text:"165~170cm",tone:"mute"},{id:"c",x:275,y:-10,z:0,dy:38,text:"190~195cm",tone:"mute"}],V:[[-275,-10,190]]}; }},
    {n:"평균과 퍼짐",k:"직접 해보기",h:"평균이 같아도 퍼짐이 달라요",legend:"각 무리 500명을 모의로 만든 값이에요. 노란 막대는 평균 ± 퍼짐 안이에요.",
     b:`<p>가운데는 <b>평균</b>, 퍼진 정도는 <b>표준편차</b>(SD)예요. 평균은 같아도 퍼짐은 달라요.</p>`,
     c:S=>{ const a=DS[S.sp], m=mean(a), sd=sdOf(a), k=S.sk/2, c=a.filter(v=>Math.abs(v-m)<=k*sd).length; return ctl(picks("무리","sp",["퍼짐이 작은 무리","퍼짐이 큰 무리"],S.sp)+range("평균에서 퍼짐의 몇 배까지","sk",S.sk,1,6,1,k+"배","0.5배","3배"))+`<p>평균 ${f1(m)}cm, 퍼짐(SD) ${f1(sd)}cm예요. 평균 ± ${k}×SD 안에 500명 중 <b>${c}명</b>(${pc(c/500)})이에요.</p><p>이론 값은 ${pc(within(k))}예요. (1배 약 68%, 2배 약 95%)</p>`; },
     r:`SD가 작으면 모두 비슷하고 크면 차이가 커요. 평균만 보면 놓쳐요.`,
     hud:S=>{ const a=DS[S.sp]; return [["평균",f1(mean(a))+"cm",0],["퍼짐(SD)",f1(sdOf(a))+"cm",1]]; },
     scene:S=>{ const a=DS[S.sp], m=mean(a), sd=sdOf(a), k=S.sk/2, c=hist(a,125,4,20), mx=Math.max(...hist(DS[0],125,4,20),...hist(DS[1],125,4,20)), u=170/mx, B=c.map((v,i)=>part("bar","d"+i,-285+i*30,-10,{w:22,d:40,h:Math.max(3,v*u),m:Math.abs(127+i*4-m)<=k*sd?"sun":"green",grow:1}));
       const x=v=>-285+(v-127)/4*30;
       return {B,W:[{p:[[x(m),-40,0],[x(m),-40,200]],tone:"bad",over:1}],L:[{id:"m",x:x(m),y:-40,z:200,dy:-6,text:"평균 "+f1(m),tone:"bad"}],V:[[-285,-10,200],[300,-10,0]]}; }},
    {n:"유전자가 몇 개",k:"직접 해보기",h:"유전자가 많을수록 매끈해져요",legend:"각 유전자는 ‘큼’과 ‘작음’ 두 가지이고, 큰 유전자를 몇 개 가졌는지로 계산했어요.",
     b:`<p>어떤 특징에 영향을 주는 유전자가 하나면 모습이 몇 가지로 뚝뚝 나뉘고, <b>여럿</b>이면 점점 이어져 보여요. 유전자 수를 바꿔 보세요.</p>`,
     c:S=>{ const n=S.ng, c=C(2*n), tot=2**(2*n); return ctl(range("영향을 주는 유전자 수","ng",n,1,10,1,n+"개","1개","10개"))+`<p>${n===1?`큰 유전자를 0, 1, 2개 가진 세 무리가 <b>${c.join(" : ")}</b>으로 나뉘어요.`:`큰 유전자 수에 따라 <b>${2*n+1}가지</b> 모습이 나와요. 가운데(${n}개)가 가장 흔해 ${pc(c[n]/tot)}예요.`}</p><p>${n<4?"계단처럼 끊겨 보여요.":"계단이 잘게 쪼개져 거의 이어진 산 모양이에요."}</p>`; },
     r:`사람의 키에는 아주 많은 유전자 자리가 조금씩 영향을 준다고 알려져 있어요. 환경까지 더하면 더 매끈해져요.`,
     hud:S=>[["유전자",S.ng+"개",0],["모습의 가짓수",(2*S.ng+1)+"가지",1]],
     scene:S=>{ const n=S.ng, c=C(2*n), m=2*n+1, sp=Math.min(48,560/m), u=170/Math.max(...c), B=c.map((v,k)=>part("bar","g"+k,-(m-1)*sp/2+k*sp,-10,{w:sp*.8,d:50,h:Math.max(3,v*u),m:k===n?"sun":"green",grow:1}));
       return {B,L:[{id:"l0",x:-(m-1)*sp/2,y:-10,z:0,dy:38,text:"작아요",tone:"mute"},{id:"l1",x:(m-1)*sp/2,y:-10,z:0,dy:38,text:"커요",tone:"mute"}],V:[[-290,-10,190],[290,-10,0]]}; }},
    {n:"유전과 환경",k:"직접 해보기",h:"차이는 유전과 환경이 함께 만들어요",legend:"막대 하나가 한 사람의 키(모의값)예요.",
     b:`<p>보이는 차이는 <b>유전자 차이</b>와 <b>환경 차이</b>가 합쳐진 거예요. 유전의 몫은 <b>유전 차이² ÷ 전체 차이²</b>예요.</p>`,
     c:S=>{ const g=S.vg, e=S.ve, t=g*g+e*e, h2=t?g*g/t:0; return ctl(range("유전자 차이의 크기","vg",g,0,10,1,g+"cm","없음","큼")+range("환경 차이의 크기","ve",e,0,10,1,e+"cm","없음","큼"))+`<p>${t?`${g}² ÷ (${g}² + ${e}²) = <b>${pc(h2)}</b>가 유전의 몫이에요.`:"유전도 환경도 차이가 없으면 모두 똑같아요."}</p><p>이 무리, 이 환경에서만 맞는 값이에요. 한 사람의 몇 %가 유전이라는 뜻은 아니에요.</p>`; },
     r:`환경이 똑같아지면 남은 차이는 거의 유전이에요.`,
     hud:S=>{ const t=S.vg**2+S.ve**2; return [["유전의 몫",t?pc(S.vg**2/t):"–",1],["전체 퍼짐",f1(Math.sqrt(t))+"cm",0]]; },
     scene:S=>{ const t=S.vg**2+S.ve**2, h2=t?S.vg**2/t:0, ph=ZG.map((z,i)=>165+S.vg*z+S.ve*ZE[i]).sort((a,b)=>a-b), B=ph.map((v,i)=>part("bar","p"+i,-250+i*11.5,-10,{w:8,d:40,h:Math.max(3,(v-110)*2.4),m:"green",grow:1}));
       B.push(part("bar","sg",290,-60,{w:34,d:44,h:Math.max(3,h2*150),m:"green",grow:1}),part("bar","se",290,30,{w:34,d:44,h:Math.max(3,(t?1-h2:0)*150),m:"sun",grow:1}));
       return {B,L:[above(B.at(-2),"유전 "+(t?pc(h2):"–"),{tone:"sun"}),under(B.at(-1),"환경 "+(t?pc(1-h2):"–"),{tone:"sun"})],V:[[-260,-10,230],[310,60,0]]}; }},
    {n:"쌍둥이 연구",k:"직접 해보기",h:"쌍둥이가 얼마나 닮았나 견줘요",legend:"닮은 정도(r)는 설명을 위해 만든 예시 값이에요.",
     b:`<p>일란성 쌍둥이는 유전자가 거의 같고, 이란성은 평균 절반이 같아요. 두 쌍둥이가 얼마나 닮았는지(<b>r</b>) 견주면 유전의 몫을 어림할 수 있어요.</p>`,
     c:S=>{ const [nm,a,b]=TW[S.tw], h=2*(a-b), c=2*b-a, e=1-a; return ctl(picks("특징","tw",TW.map(t=>t[0]),S.tw))+`<p>유전의 몫 = 2 × (${a} − ${b}) = <b>${f1(h*100)}%</b>이에요.</p><p>같은 집 환경은 ${f1(c*100)}%, 나머지(각자의 경험과 우연)는 ${f1(e*100)}%예요.</p>`; },
     r:`여러 나라의 연구를 모으면 키는 유전의 몫이 큰 편으로 알려져 있어요. 이 방법은 어림이라서 가정이 맞을 때만 쓸 수 있어요.`,
     hud:S=>{ const [nm,a,b]=TW[S.tw]; return [["일란성 r",String(a),0],["이란성 r",String(b),0],["유전의 몫",f1(2*(a-b)*100)+"%",1]]; },
     scene:S=>{ const [nm,a,b]=TW[S.tw], h=2*(a-b), c=2*b-a, e=1-a, B=[part("bar","mz",-250,-10,{w:60,d:50,h:Math.max(3,a*170),m:"acc",grow:1}),part("bar","dz",-130,-10,{w:60,d:50,h:Math.max(3,b*170),m:"violet",grow:1}),part("bar","sh",100,-10,{w:70,d:50,h:Math.max(3,h*190),m:"green",grow:1}),part("bar","sc",100,-10,{w:70,d:50,h:Math.max(3,c*190),m:"sun",z:Math.max(3,h*190),grow:1}),part("bar","se",100,-10,{w:70,d:50,h:Math.max(3,e*190),m:"violet",z:Math.max(3,h*190)+Math.max(3,c*190),grow:1})];
       return {B,L:[under(B[0],"일란성 r "+a,{dy:46}),under(B[1],"이란성 r "+b,{dy:46}),{id:"s1",x:185,y:-10,z:Math.max(3,h*190)/2,dy:0,text:"유전 "+f1(h*100)+"%",tone:"sun"},{id:"s2",x:185,y:-10,z:Math.max(3,h*190)+Math.max(3,c*190)/2+30,dy:0,text:"같은 집 "+f1(c*100)+"%",tone:""},{id:"s3",x:185,y:-10,z:Math.max(3,h*190)+Math.max(3,c*190)+Math.max(3,e*190)/2+60,dy:0,text:"나머지 "+f1(e*100)+"%",tone:"mute"}],V:[[-260,-10,200],[150,-10,0]]}; }},
    {n:"같은 곳에서 길러도",k:"직접 해보기",h:"유전자도 환경도 같아도 달라요",legend:"유전자가 같은 식물 열여섯 포기의 모의 키예요.",
     b:`<p>유전자가 똑같은 식물을 <b>같은 조건</b>에서 길러도 키가 조금씩 달라요. 작은 우연 때문이에요.</p>`,
     c:S=>{ const a=ZN.map((z,i)=>100+S.sn*z+(S.ev?8*ZV[i]:0)), sd=sdOf(a); return ctl(range("자라는 동안의 작은 우연","sn",S.sn,0,10,1,S.sn+"cm","없음","큼")+picks("환경","ev",["모두 같은 화분","화분마다 햇빛이 달라요"],S.ev))+`<p>열여섯 포기의 키 차이(SD)가 <b>${f1(sd)}cm</b>예요. ${!S.sn&&!S.ev?"우연도 환경 차이도 없으면 모두 똑같아요.":S.ev?"환경 차이까지 더해져서 더 벌어졌어요.":"우연이 차이를 만들어요."}</p>`; },
     r:`일란성 쌍둥이도 지문은 서로 달라요.`,
     hud:S=>{ const a=ZN.map((z,i)=>100+S.sn*z+(S.ev?8*ZV[i]:0)); return [["평균 키",f1(mean(a))+"cm",0],["키 차이(SD)",f1(sdOf(a))+"cm",1]]; },
     scene:S=>{ const a=ZN.map((z,i)=>100+S.sn*z+(S.ev?8*ZV[i]:0)), m=mean(a), B=[part("pad","soil",0,-10,{w:500,d:50,h:6,m:"card"}),...a.map((v,i)=>part("bar","c"+i,-225+i*30,-10,{w:20,d:24,h:Math.max(3,(v-60)*3.4),z:6,m:"green",grow:1}))];
       return {B,W:[{p:[[-250,25,6+(m-60)*3.4],[250,25,6+(m-60)*3.4]],tone:"bad",over:1}],L:[{id:"ml",x:250,y:25,z:6+(m-60)*3.4,dy:-4,text:"평균",tone:"bad"}],V:[[-250,-10,220],[260,20,0]]}; }},
    {n:"변이가 없으면",k:"직접 해보기",h:"차이가 없으면 고를 것이 없어요",legend:"무리 30마리의 값을 모의로 만들었어요. 노란 선은 처음 평균, 빨간 선은 지금 평균이에요.",
     b:`<p>큰 쪽 절반만 남겨 자손을 낳게 해 봐요. 무리에 <b>변이</b>가 있어야 평균이 바뀌어요. 변이를 바꿔 가며 세대를 돌려 보세요.</p>`,
     c:S=>{ const r=sim8(S.vr,S.g8), d=r.means[S.g8]-r.means[0]; return ctl(picks("무리의 변이","vr",["없음","조금","많이"],S.vr)+act("n8",S.g8>=8?"8세대까지 했어요":"큰 쪽만 남겨 다음 세대")+act("z8","처음부터",1))+`<p>${S.g8}세대가 지났어요. 평균이 ${f1(r.means[0])}에서 <b>${f1(r.means[S.g8])}</b>이 됐어요. ${!S.g8?"":S.vr===0?"모두 똑같아서 누구를 남겨도 그대로예요.":d>0?`${f1(d)}만큼 올랐어요.`:"크게 바뀌지 않았어요."}</p>`; },
     r:`그래서 자연 선택도 변이가 있어야 일어나요. 변이는 돌연변이와 유전자 섞임으로 생겨요. 다음 장에서 이어 봐요.`,
     hud:S=>{ const r=sim8(S.vr,S.g8); return [["세대",S.g8+"번째",0],["평균",f1(r.means[S.g8]),1]]; },
     scene:S=>{ const r=sim8(S.vr,S.g8), B=r.pop.map((v,i)=>part("bar","s"+i,-290+i*20,-10,{w:14,d:40,h:Math.max(3,(v-70)*3.4),m:"green",grow:1})), y0=(r.means[0]-70)*3.4, y1=(r.means[S.g8]-70)*3.4;
       return {B,W:[{p:[[-300,25,y0],[300,25,y0]],tone:"sun",over:1},{p:[[-300,25,y1],[300,25,y1]],tone:"bad",over:1}],L:[{id:"p0",x:300,y:25,z:y0,dy:-4,text:"처음 평균",tone:"sun"},{id:"p1",x:-300,y:25,z:y1,dy:-34,text:"지금 평균",tone:"bad"}],V:[[-300,-10,200],[310,25,0]]}; }}
  ];
  return {id:"variation",title:"같은 종도 모두 달라요",sub:"키와 무게의 분포를 재 보고, 변이가 유전과 환경에서 어떻게 생기는지 따져요.",legend:"숫자는 설명을 위해 만든 예시이고, 뽑기와 계산은 실제로 했어요.",key:"변이 정규분포 평균 표준편차 유전율 쌍둥이 연구 연속 변이 다유전자",
    init:()=>({step:0,n2:1,sp:0,sk:2,ng:1,vg:6,ve:6,tw:0,sn:3,ev:0,vr:1,g8:0}),
    changed:(S,k)=>{ if(k==="vr") S.g8=0; },
    acts:{n8:S=>{ if(S.g8<8) S.g8++; },z8:S=>{ S.g8=0; }},
    goals:[["변이가 있다는 것",0],["키의 분포는 종 모양",1],["평균과 퍼짐 계산",2],["유전자가 많으면 이어져 보임",3],["유전과 환경의 몫",4],["쌍둥이로 유전의 몫 어림",5],["같은 조건에서도 생기는 차이",6],["변이가 없으면 선택도 없음",7]],
    hud:S=>steps[S.step].hud(S),steps};
})();
