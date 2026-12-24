"use strict";
/* ═════════ 1장 피와 숨: 새 부품 ═════════ */
// 가슴 단면: s 0(내쉼)~1(들이쉼) 허파 크기, dia 0~1 가로막이 내려간 정도
ART.body1Chest=(w,d,h,o)=>{
  const s=Math.max(0,Math.min(1,o.s??0)), dn=Math.max(0,Math.min(1,o.dia??s)), top=-40+14*dn, ky=(top+90)/84, ty=top+4*ky, kx=.84+.16*s, c=((top+4.5)/.75).toFixed(1), f=o.off?"#c9b3ae":PINK;
  const lobe=m=>`<g transform="translate(0 ${ty.toFixed(1)}) scale(${(m*kx).toFixed(3)} ${ky.toFixed(3)})">`+pa("M6-70C14-88 34-84 42-52C48-26 46-10 40-4C28-8 16-10 8-14C4-34 4-54 6-70Z",f)+ln("M8-58C16-52 22-44 24-34M16-51C24-54 28-52 32-48M22-42C20-32 18-26 14-22",REDD,1.6)+"</g>";
  const rib=i=>{ const y=-88+i*15, a=3+s*3; return ln(`M6 ${y}C28 ${y-5} ${44+a} ${y+4} ${44+a} ${y+15}M-6 ${y}C-28 ${y-5} ${-44-a} ${y+4} ${-44-a} ${y+15}`,"rgba(233,214,196,.9)",3.4); };
  return bb(w,d,h,pa(`M-34-104C-46-100-${52+s*3}-84-${52+s*3}-60V-2H${52+s*3}V-60C${52+s*3}-84 46-100 34-104Z`,"#f8e6da")+pa(`M-${51+s*3}-18C-30 ${c} 30 ${c} ${51+s*3}-18V-3H-${51+s*3}Z`,"#f1c6b4",NN)+lobe(-1)+lobe(1)+[0,1,2,3].map(rib).join("")
    +pa("M-5-110H5V-70L10-60H4L0-66L-4-60H-10L-5-70Z","#f7e3d6")+[0,1,2].map(i=>ln(`M-5 ${-104+i*9}H5`,"#c9a08f",1.5)).join("")
    +ln(`M-${51+s*3}-18C-30 ${c} 30 ${c} ${51+s*3}-18`,"var(--line-art,#23211d)",7.4)+ln(`M-${51+s*3}-18C-30 ${c} 30 ${c} ${51+s*3}-18`,"#cf6a5a",4.6));
};
// 시험관: sep 0(섞임)~1(다 가라앉음), hct 적혈구 비율
ART.body1Tube=(w,d,h,o)=>{
  const sep=Math.max(0,Math.min(1,o.sep??1)), hc=o.hct??.45, top=-90, bot=-6, L=bot-top, yR=bot-L*hc, yB=yR-2.4, q=v=>v.toFixed(1);
  const rnd=y=>`M-12 ${q(y)}V-16A12 12 0 0 0 12-16V${q(y)}Z`;
  return bb(w,d,h,pa("M-15-102V-16A15 15 0 0 0 15-16V-102Z","rgba(225,238,250,.55)")+pa(rnd(yR),RED,NN)+pa(`M-12 ${q(yB)}H12V${q(yR)}H-12Z`,"#f6f2ea",NN)+pa(`M-12 ${top}H12V${q(yB)}H-12Z`,"#f2cf63",NN)
    +`<path class="n" d="${rnd(top)}" style="fill:#a8342b;opacity:${(1-sep).toFixed(2)}"/>`+ln("M-7-96V-22","rgba(255,255,255,.7)",2.4)+el2(0,-102,15,3.6,"rgba(230,240,250,.8)"));
};
// 작은 그림 여럿: kind = alv(허파꽈리, n개) plt(혈소판, on) net(그물) wall(심실 벽, t 두께) vein(정맥, sq 조임, bad) lie(누운 사람)
ART.body1Bit=(w,d,h,o)=>{
  const k=o.kind, q=v=>v.toFixed(1);
  if(k==="lie"){ const [a,b]=P(w/2,d/2,0), H=w*.92; return cube(0,0,0,w,d,14,MAT.white)+`<g transform="translate(${q(a+H/2)} ${q(b-30)}) rotate(-90)">${ART.figure(0,0,H,o)}</g>`; }
  if(k==="alv"){ const n=Math.max(1,o.n||1), r=n===1?34:Math.max(5,30/Math.sqrt(n)), pts=[]; let ring=0; if(n===1) pts.push([0,-46]); else while(pts.length<n){ const m=ring?ring*6:1; for(let i=0;i<m&&pts.length<n;i++){ const t=i/m*2*Math.PI+ring*.3; pts.push([Math.cos(t)*ring*r*1.75,-46+Math.sin(t)*ring*r*1.6]); } ring++; }
    const top=Math.min(...pts.map(p=>p[1]))-r; return bb(w,d,h,ln(`M0-100V${q(top+4)}`,"var(--line-art,#23211d)",9)+ln(`M0-100V${q(top+4)}`,"#f7e3d6",5.6)+pts.map(([x,y])=>ci(q(x),q(y),q(r),PINK)+ci(q(x-r*.3),q(y-r*.3),q(r*.28),"rgba(255,255,255,.55)",NN)).join("")+(o.cap?ln("M-52-14C-40-30-30-40-8-44",BLUE,3.4)+ln("M-8-44C14-48 30-62 52-80",RED,3.4):"")); }
  if(k==="plt") return bb(w,d,h,o.on?pa(Array.from({length:16},(_,i)=>{ const t=i/16*2*Math.PI, R=i%2?26:44; return (i?"L":"M")+q(Math.cos(t)*R)+" "+q(-46+Math.sin(t)*R*.8); }).join("")+"Z","#e9c46a"):el2(0,-46,40,28,"#efd58a")+el2(-8,-50,12,7,"#c99a3a",NN));
  if(k==="net") return bb(w,d,h,[-40,-20,0,20,40].map(x=>ln(`M${x-10}-88L${x+14}-8`,"#d9b45a",2.6)+ln(`M${x+10}-88L${x-14}-8`,"#d9b45a",2.6)).join("")+ln("M-48-60H48M-48-34H48","#d9b45a",2.4));
  if(k==="wall"){ const t=o.t||10; return bb(w,d,h,ci(0,-48,44,"#c75a4d")+ci(0,-48,44-t,"#7d231c")+ln(`M${-40+t} -48a${40-t} ${40-t} 0 0 1 ${q((40-t)*.6)} ${q(-(40-t)*.8)}`,"rgba(255,255,255,.35)",2)); }
  if(k==="vein"){ const sq=o.sq?1:0, bad=o.bad, half=bad?.45:1, flap=(y,shut)=>{ const L=12*(shut?half:1), ang=shut?0:1; return ln(`M-12 ${y}L${q(-12+L*(1-ang*.85))} ${q(y-L*(shut?.5:1))}M12 ${y}L${q(12-L*(1-ang*.85))} ${q(y-L*(shut?.5:1))}`,"#f2d27c",3.4); };
    return bb(w,d,h,el2(-30+sq*6,-52,14+sq*4,34,"#cf5b4c")+el2(30-sq*6,-52,14+sq*4,34,"#cf5b4c")+pa(`M-${13-sq*3}-100V0H${13-sq*3}V-100Z`,"#9fb8e6")+pa(`M-${9-sq*3}-100V0H${9-sq*3}V-100Z`,"#4f74b8",NN)+flap(-76,!sq)+flap(-26,!!sq)); }
  return "";
};
Object.assign(SIZE,{body1Chest:[110,70,170],body1Tube:[40,34,150],body1Bit:[60,50,80]});

/* ═════════ 심장과 피의 길: 이어 붙이는 단계 ═════════ */
{
  const g=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2);
  // 심전도 3초: P파, QRS, T파. 빨리 뛰면 T파가 조금 앞당겨져요
  const ecg=bpm=>{ const T=60/bpm, k=Math.sqrt(T/.857); return seq(220,i=>{ const t=i/220*3; let v=.3; for(let n=-1;n*T<3.2;n++){ const u=t-n*T-.05; v+=.08*g(u,.06,.022)-.05*g(u,.17,.01)+.55*g(u,.2,.011)-.12*g(u,.225,.01)+.15*g(u,.2+.22*k,.04); } return Math.max(0,Math.min(1,v)); }); };
  const MM=133.3, LUNGP=15, BODYP=95, work=(p,ml)=>p*MM*ml*1e-6;
  more(KEEP["heart"],{init:{bpm:70,ej:70},goals:[["박자를 만드는 곳",0],["왼쪽 벽이 두꺼운 까닭",1]],steps:[
    {n:"박자 신호",k:"직접 해보기",h:"심장은 스스로 박자를 만들어요",legend:"심전도는 모양을 단순하게 그린 그림이에요.",
     b:`<p>심장 오른쪽 위의 작은 세포 무리(<b>동방결절</b>)가 스스로 전기 신호를 내요. 신호는 심방을 지나 <b>방실결절</b>에서 0.1초쯤 머문 뒤 심실로 퍼져요.</p>`,
     c:S=>ctl(range("심박수","bpm",S.bpm,50,150,5,S.bpm+"회/분","느리게","빠르게"))+`<p>한 박자는 60 ÷ ${S.bpm} = <b>${(60/S.bpm).toFixed(2)}초</b>예요. 이대로면 하루에 약 ${big(S.bpm*1440)}번 뛰어요.</p>`,
     r:`뇌가 시키지 않아도 심장은 스스로 뛰어요. 신경과 호르몬은 빠르기만 바꿔요. 이 전기 신호를 몸 밖에서 잰 것이 심전도예요.`,
     hud:S=>[["심박수",S.bpm+"회/분",0],["한 박자",(60/S.bpm).toFixed(2)+"초",1],["하루 박동","약 "+big(S.bpm*1440)+"번",0]],
     scene:S=>{ const h=part("heartO","hO",-230,0,{w:90,d:70,h:150}), m=part("monitor","ecg",110,0,{w:230,d:70,h:160,data:ecg(S.bpm)}); return {B:[h,m],L:[above(h,"동방결절에서 시작",{tone:"sun",dy:-20}),under(h,"심장"),under(m,`3초 동안 ${num1(S.bpm/20)}번`)],W:[{...link(h,m),flow:go2(60/S.bpm*1.2,"sun",2)}]}; }},
    {n:"왼쪽 벽",k:"직접 해보기",h:"왼쪽 심실 벽이 더 두꺼운 까닭",legend:"평균 압력으로 어림한 계산이에요. 사람마다 달라요.",
     b:`<p>두 심실은 한 번에 같은 양을 내보내요. 하지만 가까운 폐로는 평균 <b>${LUNGP} mmHg</b>쯤이면 되고, 온몸으로는 <b>${BODYP} mmHg</b>쯤으로 밀어야 해요.</p>`,
     c:S=>{ const a=work(LUNGP,S.ej), b=work(BODYP,S.ej); return ctl(range("한 번에 내보내는 양","ej",S.ej,50,100,5,S.ej+" mL","적게","많이"))+`<p>일 = 압력 × 부피예요. 폐 쪽은 ${a.toFixed(2)} J, 온몸 쪽은 <b>${b.toFixed(2)} J</b>로 약 ${Math.round(b/a)}배 힘들어요.</p>`; },
     r:`어른의 왼쪽 심실 벽은 1 cm 안팎, 오른쪽은 0.3~0.5 cm쯤이에요. 사람마다 달라요. 일을 많이 하는 쪽 근육이 더 두꺼워요.`,
     hud:S=>[["폐로 보내는 일",work(LUNGP,S.ej).toFixed(2)+" J",0],["온몸으로 보내는 일",work(BODYP,S.ej).toFixed(2)+" J",1]],
     scene:S=>{ const a=work(LUNGP,S.ej), b=work(BODYP,S.ej), rv=part("body1Bit","rvw",-250,0,{kind:"wall",t:7,w:70,d:60,h:100}), lv=part("body1Bit","lvw",40,0,{kind:"wall",t:19,w:80,d:66,h:116}), ba=part("bar","wa",-110,0,{w:56,d:50,h:8+a*150,m:"acc",grow:1}), bb2=part("bar","wb",180,0,{w:56,d:50,h:8+b*150,m:"bad",grow:1});
       return {B:[rv,ba,lv,bb2],L:[above(rv,"오른쪽 심실 → 폐"),under(ba,a.toFixed(2)+" J",{tone:"mute"}),above(lv,"왼쪽 심실 → 온몸"),under(bb2,b.toFixed(2)+" J",{tone:"sun"})],V:[[180,0,170]]}; }}
  ]});
}

/* ═════════ 숨 쉬기 ═════════ */
const LUNG=(()=>{
  const air=cm=>.3*cm, VOL=2e6, NS=[1,1e3,1e6,1e8,4.8e8], NM=["1개","1천 개","100만 개","1억 개","4억 8천만 개"], dia=n=>Math.cbrt(6*VOL/(n*Math.PI)), area=n=>n*Math.PI*dia(n)**2/1e6;
  const TAU=.07, po2=t=>100-60*Math.exp(-t/TAU), pco2=t=>40+6*Math.exp(-t/TAU), sat=p=>p<=0?0:p**2.7/(p**2.7+26.8**2.7), DEAD=.15;
  const drive=p=>Math.max(2,6+2*(p-40));
  const PL=[["바닷가",0],["한라산",1947],["백두산",2744],["에베레스트 기지",5364]], atm=h=>760*Math.pow(1-2.25577e-5*h,5.25588), pio=h=>.2095*(atm(h)-47), pao=(h,c)=>Math.max(1,pio(h)-c/.8), CO=[40,28];
  const mm=v=>Math.round(v)+" mmHg", L1=v=>v.toFixed(1)+" L";
  const chest=(id,x,s,o={})=>part("body1Chest",id,x,0,{w:120,d:80,h:180,s,dia:s,...o});
  // 갈라지는 숨길: 깊이 n까지 그리기 (최대 5)
  const tree=(n,x0,x1)=>{ const W=[], lv=Math.min(5,n), dx=(x1-x0)/Math.max(1,lv); const go=(x,y,d,span)=>{ if(d>=lv) return; for(const s of [-1,1]){ const ny=y+s*span/2, nx=x+dx; W.push({p:[[x,y,4],[x+dx*.35,ny,4],[nx,ny,4]],tone:d<2?"road":"mute"}); go(nx,ny,d+1,span/2); } }; go(x0,0,0,340); return W; };
  return {id:"lung",title:"숨 쉬기",sub:"가로막이 내려가면 공기가 들어오고, 허파꽈리에서 산소와 이산화탄소를 바꿔요.",legend:EX,key:"허파 폐 가로막 횡격막 기관지 허파꽈리 폐포 확산 호흡량 이산화탄소 고산",
    init:()=>({step:0,cm:1.5,gen:3,an:4,tt:.1,rate:14,vt:.5,co2:40,pl:1,deep:0}),
    goals:[["가로막이 숨을 당겨요",0],["갈라지는 숨길",1],["허파꽈리가 넓은 까닭",2],["산소와 이산화탄소 바꾸기",3],["1분에 쉬는 숨의 양",4],["숨을 재촉하는 것",5],["높은 산에서",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["가로막",S.cm+" cm 내려감",0],["들어온 공기","약 "+L1(air(S.cm)),1]];
      if(s===1) return [["갈라진 횟수",S.gen+"번",0],["가지",big(2**S.gen)+"개",1]];
      if(s===2){ const n=NS[S.an]; return [["주머니",NM[S.an],0],["하나의 지름",dia(n)>=1?dia(n).toFixed(1)+" mm":dia(n).toFixed(2)+" mm",0],["모두 합친 넓이",area(n)<1?area(n).toFixed(2)+" m²":"약 "+Math.round(area(n))+" m²",1]]; }
      if(s===3) return [["머문 시간",S.tt.toFixed(2)+"초",0],["피 속 산소",mm(po2(S.tt)),1],["피 속 이산화탄소",mm(pco2(S.tt)),0]];
      if(s===4) return [["1분에 쉬는 숨",L1(S.rate*S.vt),0],["허파꽈리까지",L1(S.rate*Math.max(0,S.vt-DEAD)),1]];
      if(s===5) return [["피 속 이산화탄소",S.co2+" mmHg",0],["1분에 쉬는 숨","약 "+Math.round(drive(S.co2))+" L",1]];
      const h=PL[S.pl][1], a=pao(h,CO[S.deep]); return [["공기 압력",mm(atm(h)),0],["허파꽈리 산소",mm(a),0],["산소 포화도",pct(sat(a)),1]]; },
    steps:[
      {n:"가로막",k:"직접 해보기",h:"가로막이 내려가면 공기가 들어와요",legend:"1 cm에 약 0.3 L로 어림했어요. 사람마다 달라요.",
       b:`<p>허파는 스스로 부풀지 못해요. 가슴 아래 둥근 근육인 <b>가로막</b>이 아래로 당기면 가슴 안이 넓어지고, 허파 속 압력이 바깥보다 살짝 낮아져 공기가 밀려 들어와요.</p>`,
       c:S=>ctl(range("가로막이 내려간 거리","cm",S.cm,0,6,.5,S.cm+" cm","쉼","깊게"))+`<p>${!S.cm?"가로막이 위로 둥글게 올라가 있어요. 공기가 드나들지 않아요.":S.cm<=2?`조용히 숨 쉴 때쯤이에요. 공기가 약 <b>${L1(air(S.cm))}</b> 들어와요.`:`깊게 들이쉴 때예요. 약 <b>${L1(air(S.cm))}</b>. 갈비뼈 사이 근육도 가슴을 넓혀요.`}</p>`,
       r:`조용히 숨 쉴 때 가로막은 1~2 cm쯤 움직이고, 깊게 쉬면 몇 배 더 내려가요. 내쉴 때는 근육이 풀리며 저절로 되돌아가요.`,
       scene:S=>{ const k=S.cm/6, c=chest("ch",-90,k), b=part("bar","air",180,0,{w:64,d:56,h:6+air(S.cm)*90,m:"sun",grow:1}); return {B:[c,b],L:[{id:"dia",x:-10,y:-60,z:70-k*26,dy:0,text:"가로막",tone:"sun"},under(c,"가슴 안"),above(b,"공기 "+L1(air(S.cm)),{tone:"mute"})],W:[{p:[[-90,0,330],[-90,0,215]],tone:"road",flow:S.cm?go2(2.4-k*1.4,"sun",2):null}],V:[[-90,0,340]]}; }},
      {n:"갈래길",k:"직접 해보기",h:"숨길은 둘로, 또 둘로 갈라져요",legend:"그림은 다섯 번째 갈래까지만 그렸어요.",
       b:`<p>목의 <b>기관</b>은 두 <b>기관지</b>로 나뉘고, 갈라질 때마다 가지 수가 두 배가 돼요. 스무 번 남짓 갈라지면 끝에 작은 주머니가 달려요.</p>`,
       c:S=>ctl(range("갈라진 횟수","gen",S.gen,0,23,1,S.gen+"번","0번","23번"))+`<p>2를 ${S.gen}번 곱하면 <b>${num(2**S.gen)}개</b>예요. ${S.gen<10?"아직은 셀 만해요. 끝까지 밀어 보세요.":S.gen<20?"열 번만 넘어도 천 개가 넘어요.":"23번이면 약 840만 갈래예요. 두 배씩 늘면 금세 커져요."}</p>`,
       r:`실제 가지는 늘 똑같이 둘로 나뉘지는 않아요. 그래도 평균 23번쯤 갈라진다고 보는 모형을 많이 써요. 가지 끝으로 갈수록 공기는 천천히 퍼져 들어가요.`,
       scene:S=>{ const l=part("lungO","lg",-300,0,{w:80,d:56,h:120}); return {B:[l],L:[under(l,"허파"),{id:"tip",x:250,y:0,z:0,dy:-150,text:`가지 ${big(2**S.gen)}개`,tone:"sun"}],W:tree(S.gen,-230,250),V:[[250,-190,0],[250,190,0]]}; }},
      {n:"넓이",k:"직접 해보기",h:"작은 주머니가 많을수록 넓어져요",legend:"허파꽈리를 모두 합친 부피를 2 L로 놓고 공 모양으로 계산했어요.",
       b:`<p>숨길 끝의 포도송이 같은 주머니가 <b>허파꽈리</b>예요. 같은 양의 공기를 큰 주머니 하나에 담을 때와 작은 주머니 여럿에 나눌 때, 벽 넓이를 견줘 봐요.</p>`,
       c:S=>{ const n=NS[S.an], a=area(n); return ctl(range("주머니 개수","an",S.an,0,4,1,NM[S.an],"1개","4억 8천만 개"))+`<p>지름 ${dia(n)>=1?dia(n).toFixed(1):dia(n).toFixed(2)} mm 주머니 ${NM[S.an]}, 넓이 <b>${a<1?a.toFixed(2):"약 "+Math.round(a)} m²</b>. ${S.an===4?"교실 하나만 한 넓이를 가슴 속에 접어 넣었어요.":S.an?"잘게 나눌수록 넓어져요.":"큰 공 하나면 손바닥 몇 개만 해요."}</p>`; },
       r:`두 허파의 허파꽈리는 어른에서 3억~5억 개쯤으로 어림해요. 실제 넓이는 재는 방법에 따라 50~100 m²쯤으로 알려져 있어요.`,
       scene:S=>{ const n=NS[S.an], v=[1,4,9,19,37][S.an], c=part("body1Bit","alv",-150,0,{kind:"alv",n:v,w:150,d:110,h:170,cap:S.an===4}), b=part("bar","ar",160,0,{w:70,d:60,h:6+Math.log10(area(n)*100)*36,m:"sun",grow:1}); return {B:[c,b],L:[under(c,S.an?`그림은 ${v}개`:"큰 주머니 하나"),above(b,area(n)<1?area(n).toFixed(2)+" m²":"약 "+Math.round(area(n))+" m²",{tone:"sun"})],V:[[160,0,190]]}; }},
      {n:"바꾸기",k:"직접 해보기",h:"산소는 피로, 이산화탄소는 허파로",legend:"벽 두께와 머무는 시간은 쉬는 어른의 흔한 값으로 어림했어요.",
       b:`<p>허파꽈리 벽과 모세혈관 벽은 합쳐도 1 μm가 안 될 만큼 얇아요. 기체는 많은 쪽에서 적은 쪽으로 저절로 퍼져요. 이것이 <b>확산</b>이에요.</p>`,
       c:S=>{ const o=po2(S.tt); return ctl(range("피가 허파꽈리 곁을 지난 시간","tt",S.tt,0,.75,.05,S.tt.toFixed(2)+"초","들어올 때","0.75초"))+`<p>${S.tt===0?"막 들어온 피는 산소 40, 이산화탄소 46 mmHg예요.":o<97?`산소가 <b>${mm(o)}</b>까지 올라왔어요. 금세 따라잡아요.`:`벌써 <b>${mm(o)}</b>. 0.25초쯤이면 거의 다 채워요. 쉴 때는 0.75초쯤 머무니 넉넉해요.`}</p>`; },
       r:`운동하면 피가 더 빨리 지나가도 대개 충분히 채워요. 벽이 두꺼워지거나 넓이가 줄면 이 여유가 줄어요.`,
       scene:S=>{ const o=po2(S.tt), sa=sat(o), a=part("body1Bit","alv",-60,-150,{kind:"alv",n:7,w:120,d:90,h:120}), v=part("vessel","cap",-60,60,{w:400,d:50,h:44,open:.72}), x=-240+S.tt/.75*340, r=part("rbc","rb",x,60,{z:46,w:44,d:44,h:12,o2:Math.round(sa*4),blue:sa<.85});
         return {B:[a,v,r],L:[above(a,"허파꽈리: 산소 100",{tone:"sun"}),above(r,mm(o),{tone:sa<.85?"mute":"sun"}),under(v,"모세혈관")],W:[{p:[[-60,-90,40],[-60,20,48]],tone:"sun",arrow:1},{p:[[30,20,48],[30,-90,40]],tone:"mute",arrow:1},{p:[[-250,60,24],[150,60,24]],over:0,tone:"mute",flow:go2(2.4,"bad",3)}]}; }},
      {n:"숨의 양",k:"직접 해보기",h:"1분에 쉬는 숨을 계산해요",legend:"숨길에 머물다 나가는 공기를 0.15 L로 놓았어요.",
       b:`<p>1분 동안 쉬는 숨은 <b>횟수 × 한 번의 양</b>이에요. 그런데 코부터 기관지까지 숨길에 머무는 약 0.15 L는 허파꽈리까지 가지 못하고 그대로 나가요.</p>`,
       c:S=>{ const all=S.rate*S.vt, al=S.rate*Math.max(0,S.vt-DEAD); return ctl(range("1분에 숨 쉬는 횟수","rate",S.rate,8,40,2,S.rate+"번","천천히","빠르게")+range("한 번에 들이쉬는 양","vt",S.vt,.2,2,.1,S.vt.toFixed(1)+" L","얕게","깊게"))+`<p>${S.rate} × ${S.vt.toFixed(1)} = <b>${L1(all)}</b>, 허파꽈리까지는 ${S.rate} × ${(Math.max(0,S.vt-DEAD)).toFixed(2)} = <b>${L1(al)}</b>. ${S.vt<.35?"얕고 빠른 숨은 헛도는 몫이 커요.":"깊게 쉴수록 헛도는 몫이 작아요."}</p>`; },
       r:`쉬는 어른은 1분에 12~20번, 한 번에 0.5 L 안팎을 쉬어서 1분에 6~8 L쯤이에요. 사람마다 달라요.`,
       scene:S=>{ const k=Math.min(1,(S.vt-.2)/1.8), c=chest("ch",-200,k), all=S.rate*S.vt, al=S.rate*Math.max(0,S.vt-DEAD), u=2.6, a=part("bar","all",40,0,{w:64,d:56,h:6+all*u,m:"steel",grow:1}), b=part("bar","alv2",190,0,{w:64,d:56,h:6+al*u,m:"sun",grow:1});
         return {B:[c,a,b],L:[under(c,`1분에 ${S.rate}번`),above(a,"모두 "+L1(all),{tone:"mute"}),above(b,"허파꽈리 "+L1(al),{tone:"sun"})],W:[{p:[[-200,0,330],[-200,0,225]],tone:"road",flow:go2(60/S.rate,"sun",2)}],V:[[190,0,200],[-200,0,340]]}; }},
      {n:"재촉",k:"직접 해보기",h:"숨을 재촉하는 건 이산화탄소예요",legend:"1 mmHg에 2 L씩 느는 단순한 모형이에요. 사람마다 많이 달라요.",
       b:`<p>숨을 참으면 괴로운 까닭은 산소가 모자라서라기보다 <b>이산화탄소</b>가 쌓여서예요. 뇌의 숨 중추가 피 속 이산화탄소를 재고 숨을 더 쉬라고 시켜요.</p>`,
       c:S=>ctl(range("피 속 이산화탄소","co2",S.co2,38,50,1,S.co2+" mmHg","적음","많음"))+`<p>${S.co2<40?"평소보다 적어서 숨이 얕고 느려져요.":S.co2===40?"평소 값이에요. 1분에 6 L쯤 쉬어요.":`평소보다 ${S.co2-40} 올랐을 뿐인데 숨이 <b>${(drive(S.co2)/6).toFixed(1)}배</b>로 늘어요.`}</p>`,
       r:`물에 들어가기 전에 일부러 숨을 몰아쉬면 이산화탄소가 줄어 괴로움이 늦게 와요. 그사이 산소가 먼저 바닥나 정신을 잃을 수 있어 아주 위험해요.`,
       scene:S=>{ const v=drive(S.co2), k=Math.min(1,v/26), br=part("brainO","br",-230,0,{w:90,d:66,h:110}), c=chest("ch",60,.2+k*.8), b=part("bar","co",250,0,{w:56,d:50,h:8+(S.co2-36)*12,m:S.co2>44?"bad":"green",grow:1});
         return {B:[br,c,b],L:[under(br,"숨 중추"),under(c,`1분에 약 ${Math.round(v)} L`),above(b,"이산화탄소 "+S.co2,{tone:S.co2>44?"bad":"mute"})],W:[{...link(br,c),flow:go2(Math.max(.4,2.6-k*2.2),"sun",2)},{...link(b,c,{back:1}),tone:"mute"}]}; }},
      {n:"높은 산",k:"직접 해보기",h:"높이 오를수록 공기가 묽어요",legend:"공기 압력 공식과 허파꽈리 산소 식으로 어림했어요. 실제 값은 날씨와 사람에 따라 달라요.",
       b:`<p>높은 곳은 공기가 묽어요. 산소 비율은 21%로 같아도, 들이쉰 숨 속 <b>산소 압력</b>이 낮아져요.</p>`,
       c:S=>{ const h=PL[S.pl][1], a=pao(h,CO[S.deep]), s=sat(a); return ctl(picks("어디에 있나요?","pl",PL.map(p=>p[0]),S.pl)+picks("숨은요?","deep",["평소처럼","깊고 빠르게"],S.deep))+`<p>허파꽈리 산소 <b>${mm(a)}</b>, 적혈구는 <b>${pct(s)}</b>쯤 차요. ${S.deep?"숨을 더 쉬면 이산화탄소가 빠져 산소 자리가 생겨요.":h>2500?"숨을 깊고 빠르게 해 보세요.":"아직은 넉넉해요."}</p>`; },
       r:`높은 곳에서는 숨이 차고 머리가 아플 수 있어요. 천천히 오르고, 심해지면 내려와야 해요.`,
       scene:S=>{ const h=PL[S.pl][1], a=pao(h,CO[S.deep]), s=sat(a), i=Math.round(h/5364*5)-1, M=seq(5,k=>part("bar","mt"+k,-130,0,{w:300-k*60,d:300-k*60,h:40,z:k*40,m:k===4?"white":"green",delay:k*40})), off=i<0?190:(300-i*60)/2-18, cl=part("person","man",-130+off,off,{z:(i+1)*40,w:30,d:30,h:46,m:"sun"}), r=part("rbc","rb",230,-60,{w:60,d:60,h:16,o2:Math.round(s*4),blue:s<.85}), b=part("bar","sa",230,90,{w:56,d:50,h:6+s*120,m:s<.85?"bad":"acc",grow:1});
         return {B:[...M,cl,r,b],L:[above(cl,`${num(h)} m`,{tone:"sun"}),under(r,"적혈구"),above(b,"포화도 "+pct(s),{tone:s<.85?"bad":"mute"})]}; }}
    ]};
})();

/* ═════════ 핏속 세상 ═════════ */
const BLOOD=(()=>{
  const sat=(p,p50=26.8)=>p<=0?0:p**2.7/(p**2.7+p50**2.7), TY=["A","B","AB","O"], AG=[1,2,3,0], fits=(r,d)=>(AG[d]&~AG[r])===0, AB=["항B","항A","없음","항A, 항B"];
  const CL=[["베였어요","핏줄이 찢어져 피가 새어 나와요. 몸은 곧바로 여러 단계로 막기 시작해요."],["오므리기","다친 핏줄이 먼저 오므라들어 새는 양을 줄여요."],["혈소판 마개","찢어진 곳에 <b>혈소판</b>이 달라붙고 서로 엉겨 임시 마개를 만들어요."],["그물로 굳히기","피 속 단백질이 실 같은 <b>피브린</b> 그물이 되어 마개를 단단히 묶어요. 이제 새지 않아요."],["다 나으면 녹이기","핏줄 벽이 아물면 그물을 녹여 치워요. 길이 다시 시원하게 뚫려요."]];
  const RBC=S=>S.ul*1e6*S.vol*1e6, span=S=>RBC(S)*7.5e-6/1000;
  const make=life=>2.5e13/(life*86400), o2=hb=>1.34*hb*10*.97, need=hb=>70*15/hb;
  const tube=(S,o={})=>part("body1Tube","tb",-160,0,{w:46,d:40,h:200,...o});
  return {id:"blood",title:"핏속 세상",sub:"피를 가라앉혀 보고, 붉은 알갱이가 산소를 싣고 내리는 모습을 따라가요.",legend:SIM,key:"혈액 혈장 적혈구 백혈구 혈소판 헤모글로빈 산소 해리 곡선 지혈 혈액형 수혈 골수 빈혈",
    init:()=>({step:0,spin:0,kg:60,ul:5,vol:5,po:40,hot:0,cl:0,rc:1,dn:0,tried:1<<4,life:120,hb:15}),
    acts:{clot:S=>{ S.cl=(S.cl+1)%CL.length; }},
    changed:(S,k)=>{ if(k==="rc"||k==="dn") S.tried|=1<<(S.rc*4+S.dn); },
    goals:[["피를 이루는 것",0],["산소를 나르는 적혈구",1],["산소를 싣고 내리는 곡선",2],["피가 멎는 순서",3],["혈액형과 수혈",4],["새로 만들고 거두기",5],["피가 모자라면",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["혈장","약 55%",0],["적혈구","약 45%",0],["온몸의 피","약 "+(S.kg*.07).toFixed(1)+" L",1]];
      if(s===1) return [["적혈구",big(RBC(S))+"개",1],["한 줄로 이으면",num(span(S))+" km",0]];
      if(s===2){ const p50=S.hot?33:26.8, a=sat(S.po,p50); return [["산소 압력",S.po+" mmHg",0],["싣고 있는 비율",pct(a),1],["내려놓은 비율",pct(Math.max(0,sat(100)-a)),0]]; }
      if(s===3) return [["단계",`${S.cl} / 4`,0],["새는 피",["많아요","줄어요","조금","멈췄어요","멈췄어요"][S.cl],1]];
      if(s===4) return [["받는 사람",TY[S.rc]+"형",0],["주는 적혈구",TY[S.dn]+"형",0],["결과",fits(S.rc,S.dn)?"괜찮아요":"엉겨요",1]];
      if(s===5) return [["적혈구 수명",S.life+"일",0],["1초에 새로","약 "+big(make(S.life))+"개",1]];
      return [["헤모글로빈",S.hb+" g/dL",0],["피 1 L의 산소","약 "+Math.round(o2(S.hb))+" mL",1],["같은 산소를 주려면",Math.round(need(S.hb))+"회/분",0]]; },
    steps:[
      {n:"가라앉히기",k:"직접 해보기",h:"피를 돌리면 층이 나뉘어요",legend:"층의 비율은 건강한 어른의 흔한 값이에요. 사람마다 달라요.",
       b:`<p>피를 시험관에 담아 빠르게 돌리면 무거운 것이 가라앉아요. 위는 노란 <b>혈장</b>, 아래는 붉은 <b>적혈구</b>, 사이의 흰 띠는 백혈구와 혈소판이에요.</p>`,
       c:S=>ctl(range("돌린 시간","spin",S.spin,0,10,1,S.spin+"분","0분","10분")+range("몸무게","kg",S.kg,30,90,5,S.kg+" kg","30 kg","90 kg"))+`<p>${S.spin<3?"아직 고루 섞여 있어요.":"층이 뚜렷해졌어요."} 몸무게 ${S.kg} kg이면 피는 약 <b>${(S.kg*.07).toFixed(1)} L</b>예요.</p>`,
       r:`어른의 피는 몸무게의 7~8%쯤이에요. 적혈구가 차지하는 비율은 남자 40~50%, 여자 36~44%쯤이에요.`,
       scene:S=>{ const sp=1-Math.exp(-S.spin/2.2), t=tube(S,{sep:sp}), f=part("figure","fig",150,0,{w:70,d:50,h:220}), on=sp>.7;
         return {B:[t,f],L:[...(on?[{id:"pl",x:-110,y:-50,z:140,dy:0,text:"혈장 55%",tone:"sun"},{id:"bc",x:-110,y:-50,z:96,dy:0,text:"흰 띠 1% 미만",tone:"mute"},{id:"rd",x:-110,y:-50,z:54,dy:0,text:"적혈구 45%",tone:"bad"}]:[]),under(t,"시험관"),under(f,`피 약 ${(S.kg*.07).toFixed(1)} L`)]}; }},
      {n:"붉은 알갱이",k:"직접 해보기",h:"적혈구는 몇 개나 될까요?",
       b:`<p><b>적혈구</b>는 지름 7~8 μm의 오목한 원반이에요. 산소를 붙잡는 <b>헤모글로빈</b>이 가득해요. 피 1 μL에 수백만 개가 들어 있어요.</p>`,
       c:S=>ctl(range("1 μL 속 적혈구","ul",S.ul,4,6,.1,S.ul.toFixed(1)+"백만 개","4백만","6백만")+range("온몸의 피","vol",S.vol,4,6,.5,S.vol.toFixed(1)+" L","4 L","6 L"))+`<p>${S.ul.toFixed(1)}백만 × ${num(S.vol*1e6)} μL = <b>${big(RBC(S))}개</b>. 한 줄로 이으면 ${num(span(S))} km로 지구를 <b>${(span(S)/40075).toFixed(1)}바퀴</b> 돌아요.</p>`,
       r:`어른의 적혈구에는 핵이 없어요. 몸을 휘어 자기보다 가는 모세혈관도 지나가요.`,
       scene:S=>{ const n=Math.round(S.ul*2), B=seq(n,i=>part("rbc","r"+i,-280+(i%4)*62,-110+Math.floor(i/4)*72,{w:46,d:46,h:12,delay:i*20})), g=part("globe","gl",200,0,{w:100,d:100,h:130}), big1=part("rbc","rbig",-10,40,{w:96,d:96,h:22,o2:4});
         return {B:[...B,big1,g],L:[under(big1,"지름 7~8 μm"),under(g,`지구 ${(span(S)/40075).toFixed(1)}바퀴`,{tone:"sun"})]}; }},
      {n:"산소 곡선",k:"직접 해보기",h:"산소가 많은 곳에서 싣고 적은 곳에서 내려요",legend:"힐 식으로 계산했어요(산소 압력 26.8 mmHg에서 절반). 사람마다 조금씩 달라요.",
       b:`<p>헤모글로빈은 둘레에 산소가 많으면 꽉 붙잡고, 적으면 놓아줘요. 그 관계는 S자 곡선이에요.</p>`,
       c:S=>{ const p50=S.hot?33:26.8, a=sat(S.po,p50); return ctl(range("둘레의 산소 압력","po",S.po,0,100,5,S.po+" mmHg","0","100")+picks("어떤 곳인가요?","hot",["보통","운동하는 근육 곁"],S.hot))+`<p><b>${pct(a)}</b>를 싣고 있어요. ${S.hot?"따뜻하고 이산화탄소가 많으면 곡선이 오른쪽으로 비켜 더 잘 내려놓아요.":S.po>=90?"허파처럼 산소가 많아 거의 꽉 차요.":S.po>=35?"쉬는 몸(40쯤)에서는 4분의 1쯤 내려놓아요.":"산소가 적을수록 훨씬 많이 내려놓아요."}</p>`; },
       r:`피 1 L에는 산소가 200 mL쯤 실려요. 거의 다 헤모글로빈에 붙어 있어요.`,
       scene:S=>{ const p50=S.hot?33:26.8, a=sat(S.po,p50), m=part("monitor","cv",-170,0,{w:230,d:70,h:160,data:seq(41,i=>.03+.94*sat(i*2.5,p50)),st:S.hot?"busy":"ok"}), r=part("rbc","rb",90,0,{w:64,d:64,h:16,o2:Math.round(a*4),blue:a<.5}), c=part("cellO","cl",260,0,{w:90,d:60,h:100,n:S.hot?3:1});
         return {B:[m,r,c],L:[above(m,`${S.po} mmHg → ${pct(a)}`,{tone:"sun"}),under(m,"산소 압력 →"),under(r,"적혈구"),under(c,S.hot?"운동하는 근육":"몸의 세포")],W:[{...link(r,c),flow:S.po<90?go2(1.6,"sun",2):null}]}; }},
      {n:"피 멎기",k:"직접 해보기",h:"피가 멎는 데에도 순서가 있어요",legend:"순서를 보이려고 단순하게 그린 그림이에요.",
       b:`<p>살짝 베인 상처의 피는 보통 몇 분 안에 멎어요. 몸 안에서 여러 단계가 차례로 일어나기 때문이에요. 단추를 눌러 하나씩 넘겨 보세요.</p>`,
       c:S=>ctl(act("clot",S.cl===4?"처음부터":"다음 단계"))+`<p><b>${S.cl}. ${CL[S.cl][0]}</b><br>${CL[S.cl][1]}</p>`,
       r:`혈소판은 피 1 μL에 15만~45만 개쯤 있어요. 그물을 만드는 단백질이 모자라면 피가 잘 멎지 않는 병(혈우병)이 생겨요.`,
       scene:S=>{ const c=S.cl, v=part("vessel","vs",-20,0,{w:360,d:70,h:62,open:c===1?.45:.72}), P2=[[-80,30],[-30,40],[20,30],[-55,60],[0,62]], pl=c>=2&&c<4?P2.map(([x,y],i)=>part("body1Bit","pt"+i,x,y+20,{kind:"plt",on:1,z:4,w:34,d:30,h:34,delay:i*40})):[], net=c===3?[part("body1Bit","net",-30,80,{kind:"net",z:2,w:110,d:30,h:70})]:[], leak=[40,20,8,0,0][c];
         const sp=c<3?seq(c?1:3,i=>part("rbc","sp"+i,90+i*40,180-i*14,{w:34,d:34,h:8,delay:i*60})):[];
         return {B:[v,...pl,...net,...sp],L:[above(v,["찢어졌어요","오므라들어요","혈소판이 모여요","그물로 묶었어요","말끔히 아물었어요"][c],{tone:c===4?"ok":c?"sun":"bad"})],W:leak?[{p:[[-30,36,8],[-30,130,0],[60,170,0]],tone:"bad",over:1,flow:go2(c?2.6:1,"bad",c?1:4)}]:c<4?[]:[{p:[[-200,0,30],[160,0,30]],tone:"mute",over:1,flow:go2(2,"bad",2)}],V:[[60,190,0]]}; }},
      {n:"혈액형",k:"직접 해보기",h:"표를 직접 채워 봐요",legend:"ABO형만 다룬 원리예요. 실제 수혈 전에는 Rh형도 맞추고 두 피를 섞어 보는 검사를 해요.",
       b:`<p>적혈구 겉에는 A, B <b>표지</b>가 있어요. 받는 사람 혈장의 <b>항체</b>가 그 표지에 붙으면 피가 엉겨요.</p>`,
       c:S=>ctl(picks("받는 사람","rc",TY.map(t=>t+"형"),S.rc)+picks("주는 적혈구","dn",TY.map(t=>t+"형"),S.dn))+table(["받는↓ 주는→",...TY],TY.map((t,r)=>[t,...TY.map((_,d)=>S.tried>>(r*4+d)&1?(fits(r,d)?"○":"✕"):"?")]))+`<p>${fits(S.rc,S.dn)?`붙을 표지가 없어서 <b>괜찮아요.</b>`:`${AB[S.rc]} 항체가 붙어 <b>엉겨요.</b>`}</p>`,
       scene:S=>{ const ok=fits(S.rc,S.dn), bag=part("pack","bag",-280,0,{w:62,d:54,h:84,m:"bad",text:TY[S.dn],fs:22}), pl=part("pad","plate",-20,0,{w:220,d:170,h:8}), P6=ok?[[-90,-50],[10,-55],[60,20],[-40,10],[-100,45],[20,55]]:[[-35,-10],[-5,-12],[-20,10],[10,8],[-40,18],[-8,28]], r=P6.map(([x,y],i)=>part("rbc","c"+i,-20+x+10,y,{z:8,w:36,d:36,h:9,delay:i*30})), who=part("person","who",240,0,{w:40,d:40,h:66,m:"acc"});
         return {B:[bag,pl,...r,who],L:[above(bag,`주는 피 ${TY[S.dn]}형`,{tone:"sun"}),above(pl,ok?"고루 퍼져요":"엉겨요",{tone:ok?"ok":"bad",dy:-30}),above(who,`받는 사람 ${TY[S.rc]}형`)],W:[{...link(bag,pl),flow:go2(1.6,"bad",2)},{...link(pl,who),tone:ok?"road":"cut",flow:ok?go2(1.6,"bad",2):null}]}; }},
      {n:"만들고 거두기",k:"직접 해보기",h:"뼈 속에서 만들고, 넉 달쯤 일해요",
       b:`<p>피의 세 가지 알갱이는 모두 큰 뼈 속 <b>골수</b>에서 만들어져요. 적혈구는 120일쯤 일하다가 낡으면 지라와 간에서 거둬 가요.</p>`,
       c:S=>ctl(range("적혈구 수명","life",S.life,30,120,10,S.life+"일","30일","120일"))+`<p>적혈구 25조 개를 지키려면 1초에 약 <b>${big(make(S.life))}개</b>를 새로 만들어야 해요. ${S.life<120?"수명이 짧아지면 골수가 더 바빠져요. 못 따라가면 피가 모자라요.":"이것만 해도 1초에 수백만 개예요."}</p>`,
       r:`낡은 적혈구 속 철은 버리지 않고 다시 써요. 산소가 모자라면 콩팥이 신호를 보내 골수가 더 많이 만들게 해요.`,
       scene:S=>{ const k=S.life/120, b=part("boneO","bn",-260,0,{w:44,d:38,h:170,cut:1}), lv=part("liverO","lv",240,0,{w:110,d:60,h:110}), r=seq(3,i=>part("rbc","m"+i,-130+i*120,0,{w:48,d:48,h:12,delay:i*60}));
         return {B:[b,...r,lv],L:[under(b,"골수에서 만들어요"),under(lv,"지라와 간에서 거둬요"),above(r[1],`${S.life}일 동안 일해요`,{tone:"sun"})],W:[{...link(b,r[0]),flow:go2(.6+k*1.8,"bad",3)},{...link(r[2],lv),flow:go2(.6+k*1.8,"acc",2)}]}; }},
      {n:"모자라면",k:"직접 해보기",h:"헤모글로빈이 줄면 심장이 바빠져요",legend:"한 번에 70 mL를 내보내고, 몸이 쓰는 산소는 그대로라고 보고 계산했어요.",
       b:`<p>피가 모자라거나 헤모글로빈이 줄면 피 1 L가 나르는 산소가 줄어요. 몸은 심장을 더 자주 뛰게 해서 모자란 만큼을 메우려 해요.</p>`,
       c:S=>ctl(range("헤모글로빈","hb",S.hb,7,16,.5,S.hb+" g/dL","적음","많음"))+`<p>피 1 L에 산소 약 <b>${Math.round(o2(S.hb))} mL</b>. 15일 때와 같은 산소를 주려면 1분에 <b>${Math.round(need(S.hb))}번</b> 뛰어야 해요. ${S.hb<11?"쉽게 지치고 숨이 차며 얼굴이 창백해질 수 있어요.":S.hb<13?"쉴 때는 잘 모르다가 움직이면 숨이 찰 수 있어요.":"흔한 범위 안이에요."}</p>`,
       r:`헤모글로빈의 흔한 범위는 어른 남자 13.5~17.5, 여자 12~15.5 g/dL쯤이에요. 줄어드는 원인이 여러 가지라 의사가 피검사로 살펴요.`,
       scene:S=>{ const n=Math.round(S.hb), hr=need(S.hb), h=part("heartO","hrt",-260,-60,{w:84,d:64,h:140,beat:Math.min(1,(hr-70)/80)}), r=seq(n,i=>part("rbc","h"+i,-140+(i%6)*56,50+Math.floor(i/6)*58,{w:42,d:42,h:11,o2:4,delay:i*15})), b=part("bar","need",260,-60,{w:60,d:54,h:10+hr*1.1,m:hr>110?"bad":"acc",grow:1});
         return {B:[h,...r,b],L:[above(h,"심장",{tone:"mute"}),above(b,`${Math.round(hr)}회/분`,{tone:hr>110?"bad":"mute"}),{id:"cnt",x:0,y:-60,z:0,dy:-30,text:`피 1 L에 산소 ${Math.round(o2(S.hb))} mL`,tone:"sun"}],W:[{...link(h,b),tone:"mute",flow:go2(60/hr*1.6,"bad",3)}],V:[[0,200,0]]}; }}
    ]};
})();

/* ═════════ 핏줄과 혈압 ═════════ */
const VESSEL=(()=>{
  const Q=5000/60, KIND=[["대동맥",5],["모세혈관 모두",2500],["대정맥 둘",8]], spd=a=>Q/a, sp=v=>v>=1?v.toFixed(v>=10?0:1)+" cm":(v*10).toFixed(1)+" mm";
  const g=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2);
  const shape=ph=>{ let s=ph<.12?Math.sin(ph/.12*Math.PI/2):ph<.35?1-.4*(ph-.12)/.23:.6*Math.exp(-(ph-.35)*1.8)+.06*g(ph,.4,.025); const lo=.6*Math.exp(-.65*1.8); return Math.max(0,(s-lo*(ph>=.35?1:ph/.35))/(1-lo)); };
  const wave=(sy,di)=>seq(140,i=>{ const t=i/140*2.4, ph=(t%.857)/.857; return Math.max(0,Math.min(1,(di+(sy-di)*shape(ph)-40)/140)); });
  const SPOT=[["머리",35],["심장",0],["발",-120]], at=(pose,k)=>93+(pose?-.78*SPOT[k][1]:0);
  const C0=.0019, RD=.22, flow=(f,tg)=>{ if(f>=100) return 0; const rs=C0/Math.pow(1-f/100,4)-C0, rd=Math.max(RD,1/tg-rs); return 1/(rs+rd); };
  const ORG=[["근육",1,2.14,"muscleO",{w:50,d:40,h:130}],["뇌",.75,1,"brainO",{w:80,d:60,h:100}],["소화기관",1.25,.795,"stomachO",{w:70,d:50,h:100}],["콩팥",1,.84,"kidneyO",{w:60,d:46,h:96}]], REST=[1,1.2247];
  const share=x=>{ const q=ORG.map(o=>o[1]*Math.pow(o[2],4*x)), rest=REST[0]*Math.pow(REST[1],4*x); return {q,rest,tot:q.reduce((a,b)=>a+b,0)+rest}; };
  return {id:"vessel",title:"핏줄과 혈압",sub:"핏줄의 굵기와 압력이 피를 어디로, 얼마나 빨리 보낼지 정해요.",legend:SIM,key:"혈관 동맥 정맥 모세혈관 혈압 저항 반지름 네제곱 기립성 판막 동맥경화 혈류 분배",
    init:()=>({step:0,kd:0,rr:100,sys:120,dia:80,pose:1,spot:2,sq:0,bad:0,nar:0,ex2:0}),
    acts:{squeeze:S=>{ S.sq=S.sq?0:1; }},
    changed:(S,k)=>{ if(k==="sys"&&S.dia>S.sys-20) S.dia=S.sys-20; if(k==="dia"&&S.sys<S.dia+20) S.sys=S.dia+20; },
    goals:[["핏줄마다 다른 빠르기",0],["좁아지면 저항이 훌쩍",1],["혈압의 두 숫자",2],["일어설 때 어지러운 까닭",3],["정맥의 판막과 종아리",4],["좁아지고 막히면",5],["운동할 때 피의 몫",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=KIND[S.kd][1]; return [["단면 넓이",num(a)+" cm²",0],["1초에 가는 거리",sp(spd(a)),1]]; }
      if(s===1){ const r=S.rr/100; return [["반지름",S.rr+"%",0],["저항",(1/r**4).toFixed(1)+"배",1],["흐름",pct(Math.min(1,r**4))+(r>1?" 넘게":""),0]]; }
      if(s===2) return [["윗숫자",S.sys+" mmHg",0],["아랫숫자",S.dia+" mmHg",0],["평균","약 "+Math.round(S.dia+(S.sys-S.dia)/3)+" mmHg",1]];
      if(s===3) return [["자세",S.pose?"서 있어요":"누웠어요",0],[SPOT[S.spot][0]+" 핏줄 압력","약 "+Math.round(at(S.pose,S.spot))+" mmHg",1]];
      if(s===4) return [["종아리",S.sq?"조였어요":"풀었어요",0],["판막",S.bad?"헐거워요":"튼튼해요",0],["피의 방향",S.sq?"심장 쪽 ↑":S.bad?"발 쪽 ↓":"멈춰 있어요",1]];
      if(s===5) return [["좁아진 지름",S.nar+"%",0],["쉴 때 흐름",pct(flow(S.nar,1)),1],["운동 때 필요한 양의",pct(flow(S.nar,4)/4),1]];
      const r=share(S.ex2/100); return [["심장이 내보내는 양",r.tot.toFixed(1)+" L/분",0],["근육 몫",pct(r.q[0]/r.tot),1],["뇌 몫",pct(r.q[1]/r.tot),0]]; },
    steps:[
      {n:"세 핏줄",k:"직접 해보기",h:"넓은 곳에서는 피가 느려져요",legend:"단면 넓이는 어른의 흔한 값으로 어림했어요. 사람마다, 책마다 달라요.",
       b:`<p>심장이 1분에 5 L를 내보내면, 그 피는 <b>동맥</b>에서 <b>모세혈관</b>을 지나 <b>정맥</b>으로 모두 차례로 지나가요. 빠르기는 <b>흐르는 양 ÷ 단면 넓이</b>예요.</p>`,
       c:S=>{ const a=KIND[S.kd][1]; return ctl(picks("어느 핏줄을 볼까요?","kd",KIND.map(k=>k[0]),S.kd))+`<p>1초에 83 cm³ ÷ ${num(a)} cm² = 1초에 <b>${sp(spd(a))}</b>. ${S.kd===1?"한 가닥은 가늘어도 모두 합친 넓이가 아주 넓어서 피가 천천히 지나며 산소를 건넬 시간을 벌어요.":S.kd?"모세혈관에서 모인 피가 넓이가 좁아진 만큼 다시 빨라져요.":"가장 굵지만 하나뿐이라 피가 가장 빨라요."}</p>`; },
       r:`모세혈관은 머리카락보다 훨씬 가늘지만 수십억 가닥이 넘어서, 모두 합친 넓이가 대동맥의 수백 배예요.`,
       scene:S=>{ const rows=[-195,0,195], B=[part("vessel","ao",-40,rows[0],{w:300,d:60,h:52}),...[-48,-16,16,48].map((o,i)=>part("vessel","cp"+i,-40,o,{w:300,d:20,h:18,open:.5})),part("vessel","vc",-40,rows[2],{w:300,d:64,h:56,m:"blue"})];
         return {B,L:KIND.map((k,i)=>({id:"k"+i,x:160,y:rows[i],z:i===1?20:56,dy:-26,text:`${k[0]} ${sp(spd(k[1]))}/초`,tone:i===S.kd?"sun":"mute"})),W:rows.map((y,i)=>({p:[[-200,y,i===1?20:56],[115,y,i===1?20:56]],over:1,tone:i===S.kd?"sun":"mute",flow:go2(Math.min(14,4/Math.sqrt(spd(KIND[i][1]))),i===2?"acc":"bad",i===S.kd?3:1)}))}; }},
      {n:"좁아지면",k:"직접 해보기",h:"조금만 좁아져도 저항이 훌쩍 커져요",legend:"관 속을 고르게 흐른다고 보고 계산했어요(푸아죄유 법칙).",
       b:`<p>작은 동맥 벽에는 고리 모양 근육이 있어서 굵기를 바꿔요. 관 속을 고르게 흐를 때 저항은 <b>반지름의 네제곱</b>에 반비례해요.</p>`,
       c:S=>{ const r=S.rr/100, R=1/r**4; return ctl(range("작은 동맥의 반지름","rr",S.rr,50,130,5,S.rr+"%","조임","풀림"))+`<p>저항은 1 ÷ ${r.toFixed(2)}⁴ = <b>${R.toFixed(1)}배</b>예요. 압력이 같으면 흐름은 <b>${Math.round(r**4*100)}%</b>, 흐름을 지키려면 압력이 ${R.toFixed(1)}배 필요해요.</p>`; },
       r:`그래서 몸은 근육을 살짝만 조이거나 풀어도 흐름을 크게 바꿀 수 있어요. 실제 피는 더 복잡하게 흐르지만 큰 줄기는 이 규칙을 따라요.`,
       scene:S=>{ const r=S.rr/100, f=r**4, v=part("vessel","v",-130,0,{w:300,d:20+50*r,h:16+50*r,open:.75}), a=part("bar","fl",130,0,{w:60,d:54,h:6+Math.min(2.9,f)*60,m:"bad",grow:1}), b=part("bar","rs",260,0,{w:60,d:54,h:6+Math.min(16,1/f)*11,m:"steel",grow:1});
         return {B:[v,a,b],L:[above(v,`반지름 ${S.rr}%`,{tone:"sun"}),above(a,"흐름 "+Math.round(f*100)+"%",{tone:"bad"}),under(b,"저항 "+(1/f).toFixed(1)+"배")],W:[{p:[[-290,0,8+25*r],[20,0,8+25*r]],over:1,tone:"mute",flow:go2(Math.max(.5,Math.min(8,1.6/f)),"bad",2)}],V:[[260,0,190]]}; }},
      {n:"두 숫자",k:"직접 해보기",h:"혈압은 왜 숫자가 두 개일까요?",legend:"평균은 아랫숫자 + 차이의 3분의 1로 어림했어요. 파형은 단순하게 그린 그림이에요.",
       b:`<p>혈압은 피가 핏줄 벽을 미는 힘이에요. 심장이 밀어낼 때의 <b>수축기 혈압</b>(윗숫자)과 쉬는 동안의 <b>이완기 혈압</b>(아랫숫자)을 함께 적어요.</p>`,
       c:S=>{ const m=S.dia+(S.sys-S.dia)/3; return ctl(range("윗숫자","sys",S.sys,90,160,5,S.sys+" mmHg","90","160")+range("아랫숫자","dia",S.dia,50,100,5,S.dia+" mmHg","50","100"))+`<p>평균은 약 <b>${Math.round(m)} mmHg</b>예요. 윗숫자는 <b>${(S.sys*1.36/100).toFixed(2)} m</b> 물기둥을 밀어 올리는 힘이에요.</p>`; },
       r:`건강한 어른은 120/80 mmHg 아래가 흔해요. 같은 사람도 하루 동안 오르내려서 여러 번 재어 봐요.`,
       scene:S=>{ const m=part("monitor","pw",-150,0,{w:240,d:70,h:160,data:wave(S.sys,S.dia)}), w=part("bar","wt",150,0,{w:60,d:54,h:S.sys*1.36*.9,m:"teal",grow:1}), v=part("vessel","art",290,0,{w:70,d:40,h:20+S.sys/6,open:.7});
         return {B:[m,w,v],L:[above(m,`${S.sys} / ${S.dia}`,{tone:"sun"}),under(m,"한 박자마다 오르내려요"),above(w,`물기둥 ${(S.sys*1.36/100).toFixed(2)} m`,{tone:"mute"}),under(v,"동맥")]}; }},
      {n:"일어설 때",k:"직접 해보기",h:"벌떡 일어나면 왜 핑 돌까요?",legend:"심장 높이의 평균 압력을 93 mmHg로 놓고 계산했어요.",
       b:`<p>피도 물처럼 무게가 있어요. 서 있으면 심장보다 낮은 곳의 핏줄은 더 세게, 높은 곳은 덜 눌려요. 높이 1 cm마다 약 <b>0.78 mmHg</b>씩 달라져요.</p>`,
       c:S=>ctl(picks("자세","pose",["누웠어요","서 있어요"],S.pose)+picks("어디를 볼까요?","spot",SPOT.map(s=>s[0]),S.spot))+`<p>${S.pose?`${SPOT[S.spot][0]}는 심장보다 ${S.spot===1?"높이 차이가 없어요":Math.abs(SPOT[S.spot][1])+" cm "+(SPOT[S.spot][1]>0?"높아서":"낮아서")} 약 <b>${Math.round(at(1,S.spot))} mmHg</b>예요.`:"누우면 온몸이 심장과 비슷한 높이라 압력이 거의 같아요."}</p>`,
       r:`갑자기 일어나면 피가 다리 쪽으로 몰려 심장으로 돌아오는 피가 잠깐 줄어요. 몸은 몇 초 안에 심박을 올리고 핏줄을 조여 맞추는데, 그사이 핑 돌 수 있어요.`,
       scene:S=>{ const who=S.pose?part("figure","fg",-180,0,{w:70,d:50,h:230,at:[[["head","chest","foot"][S.spot],1]]}):part("body1Bit","fg2",-180,0,{kind:"lie",w:230,d:70,h:70,at:[[["head","chest","foot"][S.spot],1]]}), B=SPOT.map((s,i)=>part("bar","p"+i,60+i*135,0,{w:50,d:46,h:at(S.pose,i)*.9,m:i===S.spot?"sun":"steel",grow:1}));
         return {B:[who,...B],L:[...B.map((b,i)=>(i%2?under:above)(b,`${SPOT[i][0]} ${Math.round(at(S.pose,i))}`,{tone:i===S.spot?"sun":"mute"})),under(who,S.pose?"서 있어요":"누웠어요")],V:[[310,0,180]]}; }},
      {n:"판막",k:"직접 해보기",h:"종아리가 피를 짜 올려요",
       b:`<p>정맥은 압력이 낮아서 발에서 심장까지 피를 올리기 힘들어요. 정맥 속 한쪽으로만 열리는 <b>판막</b>과 둘레의 <b>종아리 근육</b>이 함께 펌프 노릇을 해요.</p>`,
       c:S=>ctl(act("squeeze",S.sq?"종아리 풀기":"종아리 조이기")+picks("판막","bad",["튼튼해요","헐거워요"],S.bad))+`<p>${S.sq?"근육이 정맥을 눌러요. 위쪽 판막은 열리고 아래쪽은 닫혀 피가 <b>심장 쪽으로만</b> 올라가요.":S.bad?"판막이 꼭 닫히지 않아 피가 <b>다시 아래로</b> 새요. 다리에 피가 고여 붓기 쉬워요.":"근육이 풀리면 위쪽 판막이 닫혀 피가 내려가지 못해요. 그사이 아래에서 새 피가 차올라요."}</p>`,
       r:`걷기만 해도 이 펌프가 돌아요. 판막이 약해져 다리 핏줄이 늘어나고 울퉁불퉁해진 것을 하지정맥류라고 해요.`,
       scene:S=>{ const f=part("figure","fg",-230,0,{w:60,d:44,h:200,at:[["leg",1]]}), v=part("body1Bit","vn",60,0,{kind:"vein",sq:S.sq,bad:S.bad,w:110,d:80,h:220}), up=S.sq, down=!S.sq&&S.bad;
         return {B:[f,v],L:[under(f,"종아리"),{id:"top",x:60,y:0,z:250,dy:-12,text:"심장 쪽",tone:"mute"},under(v,"발 쪽"),{id:"dir",x:210,y:0,z:120,dy:0,text:up?"위로 올라가요":down?"아래로 새요":"멈춰 있어요",tone:up?"ok":down?"bad":"mute"}],W:[{p:[[150,0,40],[150,0,210]],tone:up||down?"acc":"mute",flow:up?go2(1.2,"acc",3):down?{...go2(1.8,"acc",2),rev:1}:null}]}; }},
      {n:"막히면",k:"직접 해보기",h:"좁아져도 한동안은 버텨요",legend:"단순한 모형으로 계산했어요. 실제 값은 사람과 핏줄마다 달라요.",
       b:`<p>핏줄 안쪽에 기름 찌꺼기 덩이(<b>죽상판</b>)가 쌓이면 길이 좁아져요. 몸은 그 뒤쪽 작은 동맥을 넓혀 저항을 덜어 내며 한동안 버텨요.</p>`,
       c:S=>{ const a=flow(S.nar,1), b=flow(S.nar,4)/4; return ctl(range("좁아진 지름","nar",S.nar,0,100,5,S.nar+"%","멀쩡","꽉 막힘"))+`<p>쉴 때 <b>${pct(a)}</b>, 운동할 때는 필요한 양의 <b>${pct(b)}</b>가 가요. ${S.nar>=100?"완전히 막혀서 그 뒤 조직이 산소를 받지 못해요.":a<.97?"쉴 때도 모자라기 시작해요.":b<.97?"쉴 때는 괜찮지만 움직이면 모자라요. 움직일 때만 아프거나 답답한 신호가 올 수 있어요.":"뒤쪽 핏줄이 넓어져서 아직은 버텨요."}</p>`; },
       r:`심장 핏줄이 막히면 심근경색, 뇌 핏줄이면 뇌졸중이에요. 가슴이 심하게 조이거나 한쪽 몸에 갑자기 힘이 빠지면 바로 119에 알려야 해요.`,
       scene:S=>{ const a=flow(S.nar,1), b=flow(S.nar,4)/4, v=part("vessel","v",-120,0,{w:280,d:74,h:66,open:Math.max(.04,.74*(1-S.nar/100)),plaque:S.nar>0}), m=part("muscleO","mu",230,0,{w:56,d:44,h:150,s:.3,off:S.nar>=100}), ok=b>=.97;
         return {B:[v,m],L:[above(v,`지름 ${100-S.nar}% 남음`,{tone:S.nar>50?"bad":"mute"}),above(m,S.nar>=100?"산소가 끊겼어요":a<.97?"쉴 때도 모자라요":ok?"넉넉해요":"운동하면 모자라요",{tone:ok?"ok":"bad"}),under(m,"그 뒤의 근육")],W:[{...link(v,m),tone:a>0?"road":"cut",flow:a>0?go2(Math.min(8,1.4/a),"bad",2):null}]}; }},
      {n:"피의 몫",k:"직접 해보기",h:"운동하면 피가 근육으로 몰려요",legend:"쉴 때와 힘껏 운동할 때의 흔한 몫을 바탕으로 한 모형이에요. 사람마다 달라요.",
       b:`<p>심장이 내보내는 피를 여러 기관이 나눠 가져요. 기관마다 작은 동맥의 반지름을 바꿔 자기 몫을 정해요. 흐름은 반지름의 네제곱을 따라요.</p>`,
       c:S=>{ const x=S.ex2/100, r=share(x), m=Math.pow(2.14,x); return ctl(range("운동 세기","ex2",S.ex2,0,100,10,S.ex2+"%","쉬기","힘껏"))+`<p>근육 쪽 반지름이 ${Math.round(m*100)}%가 되니 흐름은 ${m.toFixed(2)}⁴ ≈ <b>${(m**4).toFixed(1)}배</b>예요. 근육 몫은 <b>${pct(r.q[0]/r.tot)}</b>${x?", 뇌로 가는 양은 거의 그대로예요.":"예요."}</p>`; },
       r:`쉴 때는 1분에 5 L쯤, 잘 단련된 사람은 힘껏 뛸 때 20~25 L 넘게 내보내기도 해요. 소화기관과 콩팥 몫은 잠깐 줄어요.`,
       scene:S=>{ const r=share(S.ex2/100), h=part("heartO","ht",-190,-190,{w:80,d:60,h:110,beat:S.ex2/140}), ks=[-195,-65,65,195], B=ORG.map((o,i)=>part(o[3],"o"+i,ks[i],-ks[i],{...o[4]})), t=k=>[k-85,-k-85,2];
         return {B:[h,...B],L:[above(h,r.tot.toFixed(1)+" L/분",{tone:"sun"}),...ORG.map((o,i)=>under(B[i],`${o[0]} ${r.q[i].toFixed(1)} L · ${pct(r.q[i]/r.tot)}`,{tone:i===0&&S.ex2?"sun":"mute"}))],W:[{p:[[-152,-152,2],t(0)],tone:"bad thick"},{p:[t(ks[0]),t(ks[3])],tone:"bad"},...ORG.map((o,i)=>({p:[t(ks[i]),[ks[i]-o[4].d/2-6,-ks[i]-o[4].d/2-6,2]],tone:r.q[i]>3?"bad thick":"bad",arrow:1,flow:go2(Math.max(.5,3/Math.sqrt(r.q[i])),"bad",Math.max(1,Math.min(5,Math.round(r.q[i]/2)+1)))}))]}; }}
    ]};
})();
