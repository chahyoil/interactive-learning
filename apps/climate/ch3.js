"use strict";
/* ═════════ 3장 전기를 어떻게 만들고 나를까 ═════════ */

// 새 부품 1: 발전소(kind: coal gas ccs nuke hydro geo)
ART.climate3Plant=(w,d,h,o)=>{
  const k=o.kind||"coal", on=o.st!=="off", gray=k==="coal"||k==="gas"||k==="ccs", B=["#a9d6f3","#6fb0e0","#4c8fc4"];
  const puff=(x,y,z,r,a)=>on?disc(x,y,z,r,`rgba(${gray?"112,122,138":"246,249,253"},${a})`,NOL):"";
  const win=(x,z,ww,hh,Y)=>onF(x,z,ww,hh,Y,on?"#ffe3a1":"#7f91a8");
  let s=cube(0,0,0,w,d,5,MAT.steel);
  if(gray){
    const bh=h*.36, bx=w*.06, bw=w*(k==="ccs"?.4:.52), by=d*.12, bd=d*.76, sx=k==="ccs"?w*.6:w*.8;
    s+=cube(bx,by,5,bw,bd,bh,mat(o,"navy"))+win(bx+bw*.12,5+bh*.45,bw*.76,bh*.18,by+bd);
    if(k==="coal") s+=cyl(sx,d*.5,5,w*.11,h*.9,MAT.steel)+[0,1,2].map(i=>puff(sx+i*6,d*.5+i*3,h*.9+10+i*17,w*(.12+i*.04),.62-i*.12)).join("");
    if(k==="gas") s+=[.3,.7].map(f=>cyl(sx,d*f,5,w*.07,h*.58,MAT.steel)+puff(sx,d*f,h*.58+11,w*.1,.5)+puff(sx+4,d*f+3,h*.58+27,w*.12,.32)).join("");
    if(k==="ccs") s+=cyl(sx,d*.5,5,w*.07,h*.55,MAT.steel)+puff(sx,d*.5,h*.55+11,w*.07,.22)+line([[sx+w*.07,d*.5,h*.45],[w*.76,d*.5,h*.45]],"#93a3b6",3)+cyl(w*.85,d*.5,5,w*.1,h*.86,MAT.green)+cyl(w*.85,d*.5,5+h*.86-8,w*.1,8,MAT.steel);
  }
  if(k==="nuke"){
    s+=cube(w*.04,d*.1,5,w*.4,d*.8,h*.3,mat(o,"white"))+win(w*.1,5+h*.1,w*.28,h*.1,d*.9)+cyl(w*.24,d*.5,5+h*.3,w*.15,h*.12,MAT.steel)
      +cyl(w*.72,d*.5,5,w*.2,h*.3,MAT.white)+cyl(w*.72,d*.5,5+h*.3,w*.16,h*.32,MAT.white)+disc(w*.72,d*.5,5+h*.62,w*.12,"#6f7f93",NOL)
      +puff(w*.72,d*.5,5+h*.62+10,w*.12,.8)+puff(w*.72+4,d*.5+3,5+h*.62+28,w*.15,.6)+puff(w*.72+8,d*.5+6,5+h*.62+48,w*.18,.4);
  }
  if(k==="hydro"){
    s+=cube(0,0,5,w,d*.42,h*.5,B)+cube(0,d*.42,5,w,d*.22,h*.66,MAT.steel)+cube(0,d*.64,5,w,d*.36,h*.08,["#cfe9f8","#9ccdee","#78b2dc"])
      +onF(w*.36,5+h*.04,w*.28,h*.58,d*.64,"#d4ecfa")+cube(w*.7,d*.7,5+h*.08,w*.26,d*.26,h*.2,mat(o,"white"))+ico("bolt","T",w*.83,d*.83,5+h*.28,w*.2,"#35445f",2.4);
  }
  if(k==="geo"){
    s+=cube(w*.08,d*.14,5,w*.5,d*.72,h*.3,mat(o,"white"))+win(w*.16,5+h*.1,w*.34,h*.1,d*.86)+cyl(w*.78,d*.3,5,w*.05,h*.4,MAT.steel)+cyl(w*.78,d*.7,5,w*.05,h*.4,MAT.steel)
      +line([[w*.58,d*.5,h*.22],[w*.78,d*.3,h*.22]],"#c97a3a",3.5)+line([[w*.58,d*.5,h*.22],[w*.78,d*.7,h*.22]],"#c97a3a",3.5)
      +puff(w*.78,d*.3,h*.4+12,w*.1,.8)+puff(w*.78,d*.7,h*.4+12,w*.1,.8)+puff(w*.78+4,d*.5,h*.4+30,w*.13,.5);
  }
  return s;
};
SIZE.climate3Plant=[96,84,124];

// 새 부품 2: 풍력 발전기(spin: 날개 각도, 도)
ART.climate3Wind=(w,d,h,o)=>{
  const cx=w/2, cy=d/2, zt=h*.74, Ln=h*.4, a0=(o.spin||0)*Math.PI/180, Y=cy+14, on=o.st!=="off";
  let s=cyl(cx,cy,0,w*.2,5,MAT.steel)+cyl(cx,cy,5,w*.07,zt-5,MAT.white)+cube(cx-6,cy-12,zt-6,12,26,12,on?MAT.white:MAT.off);
  for(let k=0;k<3;k++){
    const a=a0+k*2*Math.PI/3, tip=[cx+Ln*Math.sin(a),Y,zt+Ln*Math.cos(a)], n=[Math.cos(a)*4.5,-Math.sin(a)*4.5];
    s+=pg([[cx+n[0],Y,zt+n[1]],tip,[cx-n[0]*.5,Y,zt-n[1]*.5]],on?"#f6f9fc":"#cfd4da")+line([[cx,Y,zt],tip],"#9fadbd",1.2);
  }
  const [a,b]=P(cx,Y,zt);
  return s+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" style="fill:#35445f"/>`;
};
SIZE.climate3Wind=[64,64,150];

// 새 부품 3: 태양광 패널(lit: 0~1 햇빛 세기)
ART.climate3Solar=(w,d,h,o)=>{
  const lit=Math.max(0,Math.min(1,o.lit??1)), top=h*.82, low=h*.3, off=o.st==="off";
  const c=off?"#8c949f":`rgb(${Math.round(36+lit*62)},${Math.round(70+lit*84)},${Math.round(124+lit*70)})`;
  let s=line([[w*.2,d*.9,low],[w*.2,d*.9,0]],"#93a3b6",3)+line([[w*.8,d*.9,low],[w*.8,d*.9,0]],"#93a3b6",3);
  s+=pg([[0,0,top],[w,0,top],[w,d,low],[0,d,low]],c)+line([[0,0,top],[w,0,top],[w,d,low],[0,d,low],[0,0,top]],"#dfe6ee",1.8);
  for(let i=1;i<4;i++) s+=line([[w*i/4,0,top],[w*i/4,d,low]],"rgba(255,255,255,.45)",1.1);
  s+=line([[0,d/2,(top+low)/2],[w,d/2,(top+low)/2]],"rgba(255,255,255,.45)",1.1);
  return s;
};
SIZE.climate3Solar=[104,72,62];

// 레슨들이 함께 쓰는 도우미
ART.climate3Plant.lib={
  src:(k,id,x,y,o={})=>k==="solar"?part("climate3Solar",id,x,y,o):k==="wind"?part("climate3Wind",id,x,y,o):part("climate3Plant",id,x,y,{kind:k,...o}),
  // 평균 0, 퍼짐 1인 정규분포 난수가 이어지는 줄(rho가 클수록 천천히 변해요)
  z:(r,n,rho=.85)=>{ const g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), k=Math.sqrt(1-rho*rho); let x=g(); return Array.from({length:n},()=>{ const v=x; x=rho*x+k*g(); return v; }); },
  cx:t=>`<div class="ctl" style="margin:8px 0;padding:8px 12px">${t}</div>`,
  rg:(...a)=>range(...a).replace(/<div class="ends">.*?<\/div>/,""),
  tog:(label,keys,names,S)=>`<div class="lb">${label}</div><div class="picks">${keys.map((k,i)=>`<button type="button" data-set="${k}" data-val="${1-S[k]}" aria-pressed="${S[k]===1}">${names[i]}</button>`).join("")}</div>`,
  wind:z=>Math.min(1,Math.max(0,.35+.3*z)),
  sun:(h,c=0)=>(h>=6&&h<18?Math.sin(Math.PI*(h+.5-6)/12):0)*(1-c)
};

const GRIDCO2=(()=>{
  const L=ART.climate3Plant.lib;
  // [이름, 전 생애 합계 g/kWh, 태울 때, 만들 때, 낮은 쪽, 높은 쪽, 그림]. 연구마다 달라서 가운데쯤 예시 값이에요.
  const SRC=[["석탄",900,820,80,800,1000,"coal"],["가스",450,400,50,400,500,"gas"],["태양광",45,0,45,20,80,"solar"],["풍력",12,0,12,5,25,"wind"],["원자력",12,0,12,5,25,"nuke"],["수력",25,0,25,5,60,"hydro"]];
  const NAMES=SRC.map(s=>s[0]), RN=28.5, OT=18.5, GROUP=["navy","violet","sun","green"];
  const kgs=v=>v>=100?num(v):String(Math.round(v*10)/10);
  const avg=(c,g,r,o)=>(c*900+g*450+r*RN+o*OT)/100;
  const mixOf=S=>{ const g=Math.min(S.g,100-S.c), r=Math.min(S.r,100-S.c-g); return {c:S.c,g,r,o:100-S.c-g-r}; };
  const CO=[["가 나라","석탄을 많이 쓰는 나라",60,15,10,15],["나 나라","가스를 많이 쓰는 나라",5,55,20,20],["다 나라","물과 원자력이 많은 나라",0,10,15,75],["라 나라","바람과 햇빛이 많은 나라",10,30,55,5]];
  const coAvg=c=>avg(c[2],c[3],c[4],c[5]);
  const tail=h=>{ const s=30*L.sun(h); return {s,v:(25*900+(45-s)*450+s*45+5*12+25*18.5)/100}; };
  const val=(e,t)=>Math.round(e[4]+(e[5]-e[4])*t/100);
  return {id:"grid-co2",title:"전기 1kWh의 탄소",sub:"같은 전기도 만든 방법에 따라 탄소 꼬리표가 달라요.",legend:EX,key:"탄소 꼬리표 전 생애 배출 g/kWh 석탄 가스 태양광 풍력 원자력 수력 전력 구성",
    init:()=>({step:0,src:0,kwh:300,c:30,g:30,r:20,co:0,t:50,h:12}), acts:{},
    changed:(S,k)=>{ if(k==="c"||k==="g"){ S.g=Math.min(S.g,100-S.c); S.r=Math.min(S.r,100-S.c-S.g); } },
    goals:[["전기마다 다른 꼬리표",0],["우리 집 배출 계산",1],["나라 평균 만들기",2],["태울 때와 만들 때",3],["나라마다 달라요",4],["연구마다 달라요",5],["하루 중 달라져요",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["가장 높은 값","석탄 약 900g",1],["가장 낮은 쪽","10g 안팎",0]];
      if(s===1){ const e=SRC[S.src]; return [["이달 전기",S.kwh+"kWh",0],["내보낸 이산화탄소",kgs(S.kwh*e[1]/1000)+"kg",1]]; }
      if(s===2){ const m=mixOf(S); return [["나라 평균",num(avg(m.c,m.g,m.r,m.o))+"g/kWh",1],["태양광·풍력 몫",m.r+"%",0]]; }
      if(s===3){ const e=SRC[S.src]; return [["태울 때",e[2]+"g",0],["만들 때",e[3]+"g",1]]; }
      if(s===4){ const c=CO[S.co]; return [["평균 꼬리표",num(coAvg(c))+"g/kWh",1],["300kWh를 쓰면",kgs(coAvg(c)*.3)+"kg",0]]; }
      if(s===5) return [["가스",val(SRC[1],S.t)+"g",0],["태양광",val(SRC[2],S.t)+"g",1]];
      return [["시각",S.h+"시",0],["평균 꼬리표",num(tail(S.h).v)+"g/kWh",1]]; },
    steps:[
      {n:"꼬리표",k:"개념",h:"같은 전기, 다른 탄소 꼬리표",
       b:`<p>전기 1<b>kWh</b>는 100W 전구를 10시간 켜는 양이에요. 같은 1kWh도 만든 방법마다 <b>탄소 꼬리표</b>(내보낸 이산화탄소 g)가 달라요.</p><p>꼬리표는 설비를 짓고 연료를 캐는 일까지 합친 <b>전 생애</b> 값이에요.</p>`,
       r:`값은 연구마다 달라서 ‘대략 이만큼’으로 읽어요. 전기를 만드는 원리는 발전소 앱에서 배워요.`,
       scene:()=>{ const B=SRC.map((s,i)=>L.src(s[6],"s"+i,-325+130*i,0)); return {B,L:[...B.map((b,i)=>under(b,SRC[i][0])),...B.map((b,i)=>above(b,SRC[i][1]+"g",{tone:i<2?"bad":"ok"}))]}; }},
      {n:"우리 집",k:"직접 해보기",h:"우리 집 전기는 몇 kg일까요?",
       b:`<p>한 달에 쓴 전기량에 꼬리표를 곱하면 우리 집 전기가 낸 이산화탄소를 어림할 수 있어요.</p>`,
       c:S=>{ const e=SRC[S.src], kg=S.kwh*e[1]/1000; return ctl(picks("전기를 만든 방법","src",NAMES,S.src)+GAP+range("한 달에 쓰는 전기","kwh",S.kwh,100,600,50,S.kwh+"kWh","100","600"))+`<p>${S.kwh}kWh × ${e[1]}g = <b>${kgs(kg)}kg</b>이에요. 휘발유 약 ${num(kg/2.3)}리터를 태운 양과 비슷해요.</p>`; },
       r:`집마다 쓰는 양은 달라요. 사용량에 꼬리표를 곱하면 어떤 집이든 어림할 수 있어요.`,
       scene:S=>{ const e=SRC[S.src], kg=S.kwh*e[1]/1000, pl=L.src(e[6],"pl",-250,0), hs=part("tower","home",-10,0,{w:70,d:64,h:84,icon:"bolt"}), b=part("bar","kg",220,0,{h:Math.max(4,kg*.3),m:kg>100?"bad":"acc",grow:1});
         return {B:[pl,hs,b],W:[{...link(pl,hs),flow:go2(1.6,"sun")}],L:[under(pl,e[0]+" 전기"),under(hs,"우리 집 "+S.kwh+"kWh"),above(b,kgs(kg)+"kg",{tone:kg>100?"bad":"ok"})]}; }},
      {n:"나라 평균",k:"직접 해보기",h:"여러 방법을 섞으면 평균은?",
       b:`<p>나라 전기는 여러 방법의 섞임이에요. <b>비중 × 꼬리표</b>를 더하면 평균이에요.</p>`,
       c:S=>{ const m=mixOf(S), a=avg(m.c,m.g,m.r,m.o); return L.cx(L.rg("석탄 비중","c",S.c,0,100,5,m.c+"%","0","100")+L.rg("가스 비중","g",m.g,0,100-m.c,5,m.g+"%","0","")+L.rg("태양광·풍력 비중","r",m.r,0,100-m.c-m.g,5,m.r+"%","0",""))+`<p>원자력·수력은 남은 ${m.o}%예요. 평균은 <b>${num(a)}g</b>이에요.</p>`; },
       r:`태양광·풍력 약 29g, 원자력·수력 약 19g으로 계산했어요.`,
       scene:S=>{ const m=mixOf(S), v=[m.c,m.g,m.r,m.o], a=avg(m.c,m.g,m.r,m.o), nm=["석탄","가스","태양광·풍력","원자력·수력"], B=v.map((x,i)=>part("bar","m"+i,-300+130*i,0,{w:56,d:56,h:Math.max(4,x*1.6),m:GROUP[i],grow:1})), r=part("bar","res",250,0,{w:56,d:56,h:Math.max(4,a*.2),m:a>400?"bad":"acc",grow:1});
         return {B:[...B,r],L:[...B.map((b,i)=>under(b,nm[i])),...B.map((b,i)=>above(b,v[i]+"%",{tone:"mute"})),under(r,"평균 꼬리표"),above(r,num(a)+"g",{tone:a>400?"bad":"ok"})]}; }},
      {n:"두 덩어리",k:"직접 해보기",h:"굴뚝 배출과 만드는 배출",
       b:`<p>꼬리표는 두 덩어리예요. 연료를 <b>태울 때</b> 굴뚝에서 나오는 것과 설비를 <b>만들 때</b>(재료, 건설, 연료 캐기) 나오는 것이에요.</p>`,
       c:S=>{ const e=SRC[S.src]; return ctl(picks("발전 방법","src",NAMES,S.src))+`<p>${e[0]}은 태울 때 ${e[2]}g, 만들 때 ${e[3]}g이에요. ${e[2]?"줄이려면 굴뚝에서 잡거나 다른 방법으로 바꿔야 해요.":"굴뚝 배출이 거의 없어서 남는 몫은 만들 때예요."}</p>`; },
       r:`수력은 저수지가 있는 곳에 따라 값이 많이 달라요. 태양광과 풍력은 설비를 만드는 몫이 대부분이에요.`,
       scene:S=>{ const e=SRC[S.src], B=[], Lb=[]; SRC.forEach((q,i)=>{ const x=-325+130*i; B.push(part("bar","d"+i,x-26,0,{w:42,d:50,h:Math.max(3,q[2]*.17),m:"bad",grow:1,hit:["src",i]}),part("bar","m"+i,x+26,0,{w:42,d:50,h:Math.max(3,q[3]*.17),m:"acc",grow:1,hit:["src",i]})); Lb.push({id:"n"+i,x,y:0,z:0,dy:44,text:q[0],tone:i===S.src?"sun":"mute"}); });
         return {B,L:[...Lb,{id:"sel",x:-325+130*S.src,y:0,z:Math.max(e[2],e[3])*.17,dy:-30,text:`합계 ${e[1]}g`,tone:"sun"}]}; }},
      {n:"나라마다",k:"직접 해보기",h:"같은 전기, 나라마다 다른 값",
       b:`<p>나라마다 전기를 만드는 방법의 구성이 달라요. 지어낸 네 나라를 비교해 봐요. 색은 석탄(남색), 가스(보라), 태양광·풍력(노랑), 원자력·수력(초록)이에요.</p>`,
       c:S=>{ const c=CO[S.co], a=CO.map(coAvg); return ctl(picks("나라","co",CO.map(x=>x[0]),S.co))+`<p>${c[1]}예요. 300kWh를 쓰면 <b>${kgs(coAvg(c)*.3)}kg</b>이에요. 같은 전기인데 나라에 따라 ${kgs(Math.min(...a)*.3)}kg에서 ${kgs(Math.max(...a)*.3)}kg까지 벌어져요.</p>`; },
       r:`나라 이름과 비중은 모두 지어낸 예시예요. 실제 나라의 구성은 해마다 바뀌어요.`,
       scene:S=>{ const B=[], Lb=[]; CO.forEach((c,i)=>{ const x=-195+130*i; let z=3; if(i===S.co) B.push(part("pad","sel",x,0,{w:90,d:84,h:3})); c.slice(2).forEach((v,j)=>{ if(v>0){ B.push(part("bar",`k${i}_${j}`,x,0,{w:60,d:56,h:v*1.5,z,m:GROUP[j],hit:["co",i]})); z+=v*1.5; } }); Lb.push({id:"top"+i,x,y:0,z,dy:-26,text:`${c[0]} ${num(coAvg(c))}g`,tone:i===S.co?"sun":"mute"}); });
         return {B,L:Lb}; }},
      {n:"연구마다",k:"직접 해보기",h:"숫자는 연구마다 달라요",
       b:`<p>같은 방법도 나라, 설비, 계산 범위에 따라 값이 달라서 보통 <b>범위</b>로 써요. 슬라이더로 어느 연구를 따를지 골라 봐요.</p>`,
       c:S=>{ const g=val(SRC[1],S.t), s=val(SRC[2],S.t); return ctl(range("어느 연구를 따를까요?","t",S.t,0,100,10,S.t===0?"낮게 본 쪽":S.t===100?"높게 본 쪽":"가운데 "+S.t+"%","낮게 본 연구","높게 본 연구"))+`<p>가스는 태양광의 <b>${num(g/s)}배</b>예요. 저탄소끼리 순서는 연구마다 바뀌어도 석탄과 가스가 훨씬 높다는 점은 같아요.</p>`; },
       r:`범위를 보는 이유예요. 작은 차이는 연구마다 뒤바뀌지만 큰 차이는 거의 뒤바뀌지 않아요.`,
       scene:S=>{ const v=SRC.map(e=>val(e,S.t)), B=chart(v,{sp:110,w:62,d:62,unit:.17,id:"r",lag:30,tone:i=>i<2?"bad":"acc"}); return {B,L:[...B.map((b,i)=>above(b,v[i]+"g",{tone:i<2?"bad":"ok"})),...B.map((b,i)=>under(b,SRC[i][0]))]}; }},
      {n:"하루 중",k:"직접 해보기",h:"시간에 따라 변하는 평균",
       b:`<p>나라 평균도 하루 안에서 변해요. 해가 뜨면 태양광이 가스를 대신해서 꼬리표가 내려가요. 시각을 움직여 봐요.</p>`,
       c:S=>{ const t=tail(S.h); return ctl(range("시각","h",S.h,0,23,1,S.h+"시","0시","23시"))+`<p>${S.h}시의 평균은 <b>${num(t.v)}g</b>이에요. ${t.s>5?`태양광이 ${Math.round(t.s)}%를 채워서 낮아졌어요.`:"해가 없어서 가스가 더 많이 돌아요."}</p>`; },
       r:`시간대별로 전기의 탄소를 알려 주는 곳도 있어요. 세탁기를 낮에 돌려 줄이는 사람도 있어요.`,
       legend:"석탄 25%, 가스 45%, 풍력 5%, 원자력·수력 25%에 햇빛이 가스를 대신하는 예시예요.",
       scene:S=>{ const v=seq(24,h=>tail(h).v), ck=part("clock","ck",-290,0,{t:Math.max(.02,(S.h%12)/12),w:80,d:80,h:96}), B=chart(v,{x:-150,sp:19,w:15,d:50,unit:.35,id:"t",lag:10,tone:h=>h===S.h?"sun":"acc"}); return {B:[ck,...B],L:[under(ck,"지금 "+S.h+"시"),above(B[S.h],num(v[S.h])+"g",{tone:"sun"})]}; }}
    ]};
})();

const INTERMIT=(()=>{
  const L=ART.climate3Plant.lib, CL=[0,.65];
  const wd=seed=>L.z(rng(seed*31+7),24,.85).map(L.wind);
  const SRC3=[["태양광",20,"solar"],["풍력",35,"wind"],["석탄",60,"coal"],["원자력",90,"nuke"]];
  // 해마다 비슷한 중위도 예시. 평균이 1이 되게 맞춰요.
  const norm=a=>{ const m=mean(a); return a.map(x=>x/m); };
  const SUN=norm([.45,.6,.8,1,1.1,1.1,1,1.05,.9,.7,.5,.4]), WIN=norm([1.2,1.15,1.1,.95,.8,.7,.65,.65,.8,.95,1.1,1.2]);
  const MIXN=["태양광만","풍력만","반반 섞기"], mixv=(m,i)=>m===0?SUN[i]:m===1?WIN[i]:(SUN[i]+WIN[i])/2;
  const RHO=[.95,.8,.55,.3,.1], KM=[20,100,300,600,1000];
  const reg=(seed,rho)=>{ const r=rng(seed*17+3), a=L.z(r,24,.85), i=L.z(r,24,.85), q=Math.sqrt(1-rho*rho), A=a.map(L.wind), B=a.map((x,k)=>L.wind(rho*x+q*i[k])); return {A,B,C:A.map((x,k)=>(x+B[k])/2)}; };
  const avgMin=memo((d,mode)=>{ let s=0; for(let t=0;t<300;t++){ const g=reg(1000+t,RHO[d]); s+=Math.min(...(mode?g.C:g.A)); } return s/300; });
  const year=memo(seed=>{ const r=rng(seed*29+11), zs=L.z(r,365,.75); let s=[], w=[];
    for(let d=0;d<365;d++){ const f=r()<.3?.15+.35*r():.75+.25*r(); s.push((1+.45*Math.sin(2*Math.PI*(d-80)/365))*f); w.push(L.wind(zs[d]+.35*Math.cos(2*Math.PI*(d-15)/365))); }
    s=norm(s); w=norm(w); return [s,w,s.map((x,i)=>(x+w[i])/2)]; });
  const stat=(a)=>{ let n=0, run=0, best=0; const bins=Array(10).fill(0); for(const x of a){ bins[Math.min(9,Math.floor(x/.25))]++; if(x<.5){ n++; run++; best=Math.max(best,run); } else run=0; } return {n,best,bins}; };
  const lo=(a)=>Math.min(...a), hi=(a)=>Math.max(...a);
  return {id:"intermittent",title:"해가 지고 바람이 멎으면",sub:"태양광과 풍력은 날씨를 따라 들쭉날쭉해요. 얼마나, 어떻게 달라지는지 직접 봐요.",legend:SIM,key:"태양광 풍력 변동 이용률 설비 용량 계절 지역 분산",
    init:()=>({step:0,h:12,cloud:0,seed:3,cap:500,src:0,cfs:20,cfw:35,mon:5,mix:2,dist:2,mode:1,ys:5,ym:2}),
    acts:{seed:S=>{ S.seed++; }, ys:S=>{ S.ys++; }},
    goals:[["해가 뜨고 지는 곡선",0],["바람의 제멋대로",1],["이용률 계산",2],["석탄과 같은 양 내기",3],["계절에 따른 변화",4],["여러 곳에 흩어 놓기",5],["변동 큰 날과 적은 날",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const v=L.sun(S.h,CL[S.cloud]); return [["지금 출력",pct(v),1],["하루 합계",seq(24,h=>L.sun(h,CL[S.cloud])).reduce((a,b)=>a+b).toFixed(1)+"시간치",0]]; }
      if(s===1){ const v=wd(S.seed); return [["가장 센 때",pct(hi(v)),0],["가장 약한 때",pct(lo(v)),1]]; }
      if(s===2){ const e=SRC3[S.src]; return [["이용률",e[1]+"%",0],["1년 전력량",num(S.cap*8.76*e[1]/100)+"GWh",1]]; }
      if(s===3) return [["필요한 태양광",num(60000/S.cfs)+"MW",0],["필요한 풍력",num(60000/S.cfw)+"MW",1]];
      if(s===4){ const v=seq(12,i=>mixv(S.mix,i)); return [["이달",pct(v[S.mon]/1),0],["가장 약한 달",pct(lo(v)),1]]; }
      if(s===5){ const g=reg(S.seed,RHO[S.dist]); return [["이 날 가장 약한 때",pct(lo(S.mode?g.C:g.A)),1],["거리",KM[S.dist]+"km",0]]; }
      const t=stat(year(S.ys)[S.ym]); return [["절반 미만인 날",t.n+"일",1],["가장 길게 이어진 때",t.best+"일",0]]; },
    steps:[
      {n:"해 뜨고 지고",k:"직접 해보기",h:"태양광은 해를 따라 움직여요",
       b:`<p>태양광은 해가 뜨면 오르고 해가 지면 <b>0</b>이에요. 구름이 끼면 낮에도 뚝 떨어져요. 시각과 날씨를 바꿔 봐요.</p>`,
       c:S=>{ const v=L.sun(S.h,CL[S.cloud]), sum=seq(24,h=>L.sun(h,CL[S.cloud])).reduce((a,b)=>a+b); return ctl(range("시각","h",S.h,0,23,1,S.h+"시","0시","23시")+picks("날씨","cloud",["맑은 날","구름 많은 날"],S.cloud))+`<p>${S.h}시에는 최대 출력의 <b>${pct(v)}</b>를 내요. 하루 전체는 최대 출력으로 ${sum.toFixed(1)}시간 낸 것과 같아요.</p>`; },
       r:`이 곡선은 단순하게 그린 거예요. 실제로는 계절, 위도, 패널 방향에 따라 달라요.`,
       scene:S=>{ const v=seq(24,h=>L.sun(h,CL[S.cloud])), pn=part("climate3Solar","pn",-290,0,{lit:v[S.h]}), B=chart(v,{x:-130,sp:19,w:15,d:50,unit:150,id:"sd",lag:10,tone:h=>h===S.h?"sun":"acc"}); return {B:[pn,...B],L:[under(pn,"태양광 패널"),above(B[S.h],`${S.h}시 · ${pct(v[S.h])}`,{tone:"sun"})]}; }},
      {n:"바람 하루",k:"직접 해보기",h:"바람은 제멋대로 불어요",
       b:`<p>바람은 밤에도 불지만 세기가 <b>제멋대로</b>예요. 날마다 곡선이 달라요. 버튼으로 다른 날을 뽑아 봐요.</p>`,
       c:S=>{ const v=wd(S.seed); return ctl(range("시각","h",S.h,0,23,1,S.h+"시","0시","23시")+act("seed","다른 날씨 뽑기",1))+`<p>${S.h}시에는 최대 출력의 <b>${pct(v[S.h])}</b>예요. 이 날은 ${pct(hi(v))}까지 올랐다가 ${pct(lo(v))}까지 내려갔어요.</p>`; },
       r:`풍력은 바람이 약하면 못 돌고 너무 세면 날개를 세워 멈춰요. 이 곡선은 그 점까지 단순하게 줄였어요.`,
       scene:S=>{ const v=wd(S.seed), tb=part("climate3Wind","tb",-290,0,{st:v[S.h]<.06?"off":"ok",spin:v[S.h]*300}), B=chart(v,{x:-130,sp:19,w:15,d:50,unit:150,id:"wd",lag:10,tone:h=>h===S.h?"sun":"acc"}); return {B:[tb,...B],L:[under(tb,v[S.h]<.06?"바람이 약해 멈춤":"풍력 발전기"),above(B[S.h],`${S.h}시 · ${pct(v[S.h])}`,{tone:"sun"})]}; }},
      {n:"이용률",k:"직접 해보기",h:"용량의 몇 %를 실제로 만들까요?",
       b:`<p>설비 용량은 쉬지 않고 돌 때의 힘이에요. 1년에 실제로 만든 양을 용량 기준으로 나눈 것이 <b>이용률</b>이에요.</p>`,
       c:S=>{ const e=SRC3[S.src]; return ctl(picks("발전 방법","src",SRC3.map(x=>x[0]),S.src)+GAP+range("설비 용량","cap",S.cap,100,1000,100,S.cap+"MW","100","1,000"))+`<p>${S.cap}MW × 8,760시간 × ${e[1]}% = <b>${num(S.cap*8.76*e[1]/100)}GWh</b>예요. 늘 평균 ${num(S.cap*e[1]/100)}MW씩 낸 셈이에요.</p>`; },
       r:`이용률은 곳마다 달라요. 태양광은 대략 15~25%, 풍력은 대략 25~45%를 많이 써요. 표의 값은 예시예요.`,legend:EX,
       scene:S=>{ const e=SRC3[S.src], pl=L.src(e[2],"pl",-270,0), a=part("bar","cp",-20,0,{w:60,d:60,h:S.cap*.15,m:"steel",grow:1}), b=part("bar","av",130,0,{w:60,d:60,h:Math.max(4,S.cap*e[1]/100*.15),m:"sun",grow:1}); return {B:[pl,a,b],L:[under(pl,e[0]),above(a,`풀가동 ${S.cap}MW`,{tone:"mute"}),above(b,`평균 ${num(S.cap*e[1]/100)}MW`,{tone:"sun"}),under(b,`이용률 ${e[1]}%`)]}; }},
      {n:"석탄과 견주기",k:"직접 해보기",h:"같은 양을 내려면 몇 개나 필요할까요?",legend:EX,
       b:`<p>이용률이 낮으면 같은 양을 얻으려고 설비를 <b>더 많이</b> 지어야 해요. 석탄 1,000MW(이용률 60%)와 같은 양을 내 봐요.</p>`,
       c:S=>L.cx(L.rg("태양광 이용률","cfs",S.cfs,15,25,1,S.cfs+"%","","")+L.rg("풍력 이용률","cfw",S.cfw,25,45,1,S.cfw+"%","",""))+`<p>석탄 평균 600MW를 내려면 태양광 <b>${num(60000/S.cfs)}MW</b>, 풍력 <b>${num(60000/S.cfw)}MW</b>가 필요해요.</p>`,
       r:`그림의 한 칸은 500MW예요. 설비가 많다고 값이 더 드는 건 아니에요.`,
       scene:S=>{ const nS=Math.ceil(60000/S.cfs/500), nW=Math.ceil(60000/S.cfw/500), co=L.src("coal","co",-280,0), sp=seq(nS,i=>part("climate3Solar","sp"+i,-110+(i%4)*85+35,-120+Math.floor(i/4)*70+25,{w:70,d:50,h:44})), wt=seq(nW,i=>part("climate3Wind","wt"+i,-110+i*85+22,100+22,{w:44,d:44,h:100,spin:i*40}));
         return {B:[co,...sp,...wt],L:[under(co,"석탄"),above(sp[0],`태양광 ${num(60000/S.cfs)}MW`,{tone:"sun"}),above(wt[nW-1],`풍력 ${num(60000/S.cfw)}MW`,{tone:"sun"})]}; }},
      {n:"계절",k:"직접 해보기",h:"겨울과 여름은 달라요",
       b:`<p>태양광은 여름에 많고 겨울에 줄어요. 바람은 겨울에 더 센 곳이 많아요. 둘을 섞으면 달마다 얼마나 고를까요?</p>`,
       c:S=>{ const v=seq(12,i=>mixv(S.mix,i)); return ctl(picks("설비","mix",MIXN,S.mix)+GAP+range("달","mon",S.mon,0,11,1,(S.mon+1)+"월","1월","12월"))+`<p>${S.mon+1}월은 연평균의 <b>${pct(v[S.mon])}</b>예요. 가장 약한 달은 ${pct(lo(v))}이고 빨간 막대예요.</p>`; },
       r:`이 곡선은 중위도 지역을 단순하게 그린 예시예요. 위치와 바다와의 거리에 따라 많이 달라요.`,legend:EX,
       scene:S=>{ const v=seq(12,i=>mixv(S.mix,i)), mn=v.indexOf(lo(v)), B=chart(v,{sp:52,w:38,d:60,unit:110,id:"ss",lag:30,tone:i=>i===S.mon?"sun":i===mn?"bad":"acc"}); return {B,L:[above(B[S.mon],`${S.mon+1}월 · ${pct(v[S.mon])}`,{tone:"sun"}),under(B[0],"1월"),under(B[11],"12월")]}; }},
      {n:"흩어 놓기",k:"직접 해보기",h:"두 곳을 합치면 부드러워져요",
       b:`<p>한 곳의 바람이 멎어도 멀리 있는 곳은 불 수 있어요. 두 곳을 <b>전선으로 이어</b> 합치면 어떻게 달라질까요?</p>`,
       c:S=>{ const g=reg(S.seed,RHO[S.dist]); return L.cx(picks("보는 방법","mode",["한 곳만","두 곳 합치기"],S.mode)+L.rg("두 곳 사이 거리","dist",S.dist,0,4,1,KM[S.dist]+"km","","")+act("seed","다른 날씨 뽑기",1))+`<p>이 날 가장 약한 때는 <b>${pct(lo(S.mode?g.C:g.A))}</b>예요. 수백 번 평균하면 한 곳 ${pct(avgMin(S.dist,0))}, 합치면 ${pct(avgMin(S.dist,1))}예요.</p>`; },
       r:`가까운 두 곳은 함께 약해져요. 멀수록 합친 값이 덜 흔들려요.`,
       scene:S=>{ const g=reg(S.seed,RHO[S.dist]), v=S.mode?g.C:g.A, mn=v.indexOf(lo(v)), a=part("climate3Wind","ta",-300,-100,{spin:30}), b=part("climate3Wind","tb",-300,100,{st:S.mode?"ok":"off",spin:80}), B=chart(v,{x:-160,sp:19,w:15,d:50,unit:150,id:"rg",lag:10,tone:h=>h===mn?"bad":"acc"});
         return {B:[a,b,...B],W:[{...link(a,b),tone:S.mode?"road":"cut",flow:S.mode?go2(1.6,"green"):null}],L:[above(a,"A 지역"),above(b,S.mode?"B 지역":"B 지역(안 이음)",{tone:S.mode?"":"mute"}),above(B[mn],`가장 약한 때 ${pct(v[mn])}`,{tone:"bad"})]}; }},
      {n:"큰 날과 적은 날",k:"직접 해보기",h:"한 해 동안 날마다 세어 봐요",
       b:`<p>막대는 <b>평균의 몇 배</b>를 낸 날이 며칠인지 세어 본 거예요. 빨간 막대는 평균의 절반도 못 낸 날이에요.</p>`,
       c:S=>{ const t=stat(year(S.ys)[S.ym]); return ctl(picks("설비","ym",MIXN,S.ym)+act("ys","다른 해 보기",1))+`<p>평균의 절반도 못 내는 날이 <b>${t.n}일</b>이고, 이어진 가장 긴 때는 ${t.best}일이에요. ${S.ym===2?"두 가지를 섞으면 적은 날이 줄어요.":"한 가지만 쓰면 적은 날이 더 자주 와요."}</p>`; },
       r:`바람 없는 흐린 날이 며칠씩 이어지기도 해요. 이런 때를 어떻게 메울지는 다음 레슨들에서 다뤄요.`,
       scene:S=>{ const t=stat(year(S.ys)[S.ym]), mx=Math.max(...t.bins), B=chart(t.bins,{sp:56,w:42,d:60,unit:150/mx,id:"hs",lag:30,tone:i=>i<2?"bad":"acc"}); return {B,L:[under(B[0],"아주 적은 날"),under(B[4],"평균쯤"),under(B[9],"아주 많은 날"),above(B[t.bins.indexOf(mx)],t.bins[t.bins.indexOf(mx)]+"일",{tone:"sun"})]}; }}
    ]};
})();

const TIMESTORE=(()=>{
  const L=ART.climate3Plant.lib;
  const ST=["배터리","양수 발전","열 저장","수소"];
  const NEED=[["몇 분","발전소 하나가 갑자기 멈춰요.",[0],"반응이 빠른 배터리가 맞아요."],["몇 시간","해 진 저녁의 피크를 메워요.",[0,1],"배터리와 양수 발전이 맞아요."],["며칠","추운 며칠의 난방 열이 필요해요.",[2],"열은 열로 담으면 효율이 좋아요."],["몇 달","여름 전기를 겨울에 쓰고 싶어요.",[3],"큰 통에 담는 수소가 후보예요."]];
  const EFF=[["배터리",90,"acc"],["양수 발전",75,"steel"],["열 저장→전기",40,"sun"],["열 저장→열",90,"bad"],["수소→전기",35,"violet"]];
  const DEM=[.5,.4,.4,.4,.4,.5,.9,1.3,1.1,.8,.7,.7,.8,.7,.7,.8,1.1,1.8,2.4,2.5,2.2,1.7,1.1,.7], TOT=DEM.reduce((a,b)=>a+b);
  const home=memo(b=>{ let e=0, imp=[], lv=[]; for(let day=0;day<2;day++){ imp=[]; lv=[]; for(let h=0;h<24;h++){ const g=4*L.sun(h), d=DEM[h]; if(g>=d){ e+=Math.min((g-d)*.95,b-e); imp.push(0); } else { const give=Math.min(d-g,e*.95); e-=give/.95; imp.push(d-g-give); } lv.push(e); } } return {imp,lv,tot:imp.reduce((a,b)=>a+b),eve:imp.slice(17,23).reduce((a,b)=>a+b)}; });
  const CAPS=[["배터리",4/24,"bucket"],["양수 발전",.5,"hydro"],["수소 저장고",10,"db"]], DEF=.8;
  const norm=a=>{ const m=mean(a); return a.map(x=>x/m); };
  const SUP=norm(norm([.45,.6,.8,1,1.1,1.1,1,1.05,.9,.7,.5,.4]).map((x,i)=>x+norm([1.2,1.15,1.1,.95,.8,.7,.65,.65,.8,.95,1.1,1.2])[i])), DM=seq(12,m=>1+.2*Math.cos(2*Math.PI*(m+.5)/12));
  const season=memo((k,cap)=>{ let st=0, lv=[], un=[]; const dmS=DM.reduce((a,b)=>a+b); for(let y=0;y<3;y++){ lv=[]; un=[]; for(let m=0;m<12;m++){ const g=SUP[m]*k/100, d=DM[m]; if(g>=d){ st=Math.min(cap,st+(g-d)*.4); un.push(0); } else { const take=Math.min(d-g,st); st-=take; un.push(d-g-take); } lv.push(st); } } return {lv,un,share:un.reduce((a,b)=>a+b)/dmS,n:un.filter(x=>x>.001).length}; });
  const r1=v=>Math.round(v*10)/10;
  return {id:"storage-time",title:"얼마 동안 담을까",sub:"저장은 하나가 아니에요. 담아 둘 시간에 따라 어울리는 방법이 달라요.",legend:EX,key:"저장 배터리 양수 발전 열 저장 수소 시간 규모 효율 계절 저장",
    init:()=>({step:0,need:1,pick:-1,eff:0,b:6,h:20,lw:300,dt:40,days:6,cs:0,k:110,cap:4}), acts:{},
    changed:(S,k)=>{ if(k==="need") S.pick=-1; },
    goals:[["시간 규모에 맞는 저장",0],["담았다 꺼내면 얼마 남나",1],["하루 배터리 크기",2],["열로 담기",3],["며칠 이어지는 흐린 날",4],["달 단위 저장",5],["저장의 사다리",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["필요한 때",NEED[S.need][0],0],["어울리는 저장",NEED[S.need][2].map(i=>ST[i]).join("·"),1]];
      if(s===1) return [["담은 전기","100kWh",0],["돌려받는 전기",EFF[S.eff][1]+"kWh",1]];
      if(s===2){ const o=home(S.b); return [["전기망에서 사 온 양",r1(o.tot)+"kWh",1],["저녁(17~22시)",r1(o.eve)+"kWh",0]]; }
      if(s===3) return [["담은 열",r1(S.lw*S.dt*4.186/3600)+"kWh",1],["물",S.lw+"L",0]];
      if(s===4) return [["모자라는 전기",r1(DEF*S.days)+"GWh",1],["저장 크기",r1(CAPS[S.cs][1])+"GWh",0]];
      if(s===5){ const o=season(S.k,S.cap/4); return [["모자라는 전기",pct(o.share),1],["모자라는 달",o.n+"개월",0]]; }
      return [["짧은 쪽","배터리",0],["긴 쪽","수소",1]]; },
    steps:[
      {n:"시간 규모",k:"직접 해보기",h:"필요한 시간에 맞는 저장을 골라요",
       b:`<p>담아 둘 시간에 따라 어울리는 <b>저장</b>이 달라요.</p>`,
       c:S=>{ const n=NEED[S.need], ok=n[2].includes(S.pick); return L.cx(picks("필요한 때","need",NEED.map(x=>x[0]),S.need)+picks("무엇에 담을까요?","pick",ST,S.pick))+`<p>${n[1]} ${S.pick<0?"저장을 골라 봐요.":ok?`<b>어울려요.</b> ${n[3]}`:`<b>아쉬워요.</b> ${n[3]}`}</p>`; },
       r:`현실에서는 여러 저장을 섞어 써요.`,
       scene:S=>{ const n=NEED[S.need], ck=part("clock","ck",-330,0,{t:[.03,.15,.45,.9][S.need],w:80,d:80,h:96}), bt=part("bucket","bt",-195,0,{n:7,max:10,hit:["pick",0]}), pm=part("climate3Plant","pm",-65,0,{kind:"hydro",hit:["pick",1]}), ht=part("db","ht",65,0,{m:"bad",n:2,h:84,hit:["pick",2]}), hy=part("db","hy",195,0,{m:"violet",n:3,h:96,hit:["pick",3]}), P4=[bt,pm,ht,hy];
         return {B:[ck,...P4],L:[under(ck,n[0]),...P4.map((b,i)=>under(b,ST[i])),...(S.pick<0?[]:P4.map((b,i)=>n[2].includes(i)?above(b,"어울려요",{tone:"ok"}):i===S.pick?above(b,"아쉬워요",{tone:"bad"}):null).filter(Boolean))]}; }},
      {n:"담았다 꺼내면",k:"직접 해보기",h:"전기 100을 담으면 얼마 돌아올까요?",
       b:`<p>담고 꺼내는 사이에 일부는 열로 사라져요. 돌려받는 몫을 <b>왕복 효율</b>이라고 해요. 방법마다 비교해 봐요.</p>`,
       c:S=>{ const e=EFF[S.eff]; return ctl(picks("저장 방법","eff",EFF.map(x=>x[0]),S.eff))+`<p>전기 100kWh를 담으면 <b>${e[1]}kWh</b>를 돌려받아요. 나머지 ${100-e[1]}kWh는 도중에 사라져요.</p>`; },
       r:`효율은 설비와 쓰는 방식에 따라 달라요. 효율이 낮아도 남는 전기가 아주 싸면 쓸 만할 수 있어요.`,
       scene:S=>{ const e=EFF[S.eff], a=part("bucket","in",-250,0,{n:10,max:10}), d=part("db","dv",-60,0,{m:e[2],n:2,h:80}), o=part("bucket","out",140,0,{n:Math.round(e[1]/10),max:10});
         return {B:[a,d,o],W:[{...link(a,d),flow:go2(1.4,"sun")},{...link(d,o),flow:go2(1.4,"sun",Math.max(1,Math.round(e[1]/45)))}],L:[above(a,"전기 100",{tone:"sun"}),under(d,e[0]),above(o,"돌려받음 "+e[1],{tone:e[1]>=70?"ok":"bad"}),under(o,"사라진 "+(100-e[1]),{tone:"mute"})]}; }},
      {n:"하루 배터리",k:"직접 해보기",h:"낮에 남은 전기를 저녁에 써요",
       b:`<p>집 지붕 태양광(최대 4kW)이 낮에 전기를 남겨요. 배터리가 클수록 저녁에 전기망에서 덜 사 와도 돼요.</p>`,
       c:S=>{ const o=home(S.b); return ctl(range("배터리 크기","b",S.b,0,15,1,S.b+"kWh","없음","15kWh")+range("시각","h",S.h,0,23,1,S.h+"시","0시","23시"))+`<p>하루 ${r1(TOT)}kWh 가운데 <b>${r1(o.tot)}kWh</b>를 전기망에서 사 와요. 그중 저녁(17~22시)은 ${r1(o.eve)}kWh예요.</p>`; },
       r:`배터리는 담는 양(kWh)과 낼 수 있는 힘(kW)을 따로 말해요. 발전소 앱의 오리 곡선 문제를 집 한 곳으로 줄여 본 거예요.`,
       scene:S=>{ const o=home(S.b), bt=part("bucket","bt",-300,0,{n:S.b?Math.round(o.lv[S.h]/S.b*10):0,max:10}), B=chart(o.imp,{x:-100,sp:17,w:14,d:50,unit:60,id:"im",lag:10,tone:h=>h===S.h?"sun":o.imp[h]>.05?"bad":"acc"}); return {B:[bt,...B],L:[under(bt,S.b?`배터리 ${r1(o.lv[S.h])}kWh`:"배터리 없음"),above(B[S.h],`${S.h}시 · ${r1(o.imp[S.h])}kW`,{tone:"sun"})]}; }},
      {n:"열로 담기",k:"직접 해보기",h:"전기를 열로 바꿔 물에 담아요",
       b:`<p>남는 전기로 물을 데워 두는 것도 저장이에요. 물 1L를 1℃ 올리려면 약 4.19kJ가 필요해요.</p>`,
       c:S=>{ const x=r1(S.lw*S.dt*4.186/3600); return ctl(range("물의 양","lw",S.lw,100,1000,50,S.lw+"L","100L","1,000L")+range("올린 온도","dt",S.dt,20,60,5,S.dt+"℃","20℃","60℃"))+`<p>${S.lw}L × ${S.dt}℃ × 4.19kJ ÷ 3,600 = <b>${x}kWh</b>예요. 집 배터리(약 10kWh)의 ${r1(x/10)}배예요.</p>`; },
       r:`난방과 온수에 쓸 열이면 전기로 되돌리지 않아도 돼서 손실이 적어요. 전기로 다시 바꾸면 많이 줄어요.`,
       scene:S=>{ const x=S.lw*S.dt*4.186/3600, tk=part("db","tk",-180,0,{m:"bad",n:1,w:80,d:80,h:50+S.lw*.1}), a=part("bar","kw",40,0,{w:60,d:60,h:Math.max(4,x*2.2),m:"bad",grow:1}), b=part("bar","rf",190,0,{w:60,d:60,h:22,m:"green",grow:1});
         return {B:[tk,a,b],L:[under(tk,S.lw+"L 온수통"),above(a,r1(x)+"kWh",{tone:"bad"}),above(b,"10kWh",{tone:"ok"}),under(b,"집 배터리 한 대")]}; }},
      {n:"흐린 며칠",k:"직접 해보기",h:"며칠 이어지는 부족은 얼마나 클까요?",legend:"하루 1GWh를 쓰는 도시에서, 흐리고 바람이 약한 날 하루에 0.8GWh가 모자란다고 본 예시예요.",
       b:`<p>해도 바람도 약한 날이 이어지면 하루용 배터리로는 모자라요.</p>`,
       c:S=>{ const c=CAPS[S.cs], d=DEF*S.days, cv=c[1]/DEF; return L.cx(L.rg("이어진 날","days",S.days,1,14,1,S.days+"일","","")+picks("저장","cs",CAPS.map(x=>x[0]),S.cs))+`<p>${S.days}일에 <b>${r1(d)}GWh</b>가 모자라요. ${c[0]}은 ${cv<1?`약 ${Math.round(cv*24)}시간`:`약 ${r1(cv)}일`}을 버텨요.</p>`; },
       r:`4시간치 배터리로 채우려면 ${num(Math.ceil(DEF*14/(4/24)))}개까지 필요해요.`,
       scene:S=>{ const c=CAPS[S.cs], v=seq(14,i=>DEF*(i+1)), st=c[2]==="db"?part("db","stg",-300,0,{m:"violet",n:3,h:96}):c[2]==="hydro"?part("climate3Plant","stg",-300,0,{kind:"hydro"}):part("bucket","stg",-300,0,{n:8,max:10}), B=chart(v,{x:-100,sp:28,w:22,d:50,unit:12,id:"df",lag:20,tone:i=>v[i]<=c[1]?(i===S.days-1?"sun":"green"):"bad"});
         return {B:[st,...B],L:[under(st,c[0]),above(B[S.days-1],`${S.days}일 · ${r1(v[S.days-1])}GWh`,{tone:v[S.days-1]<=c[1]?"ok":"bad"})]}; }},
      {n:"계절 저장",k:"직접 해보기",h:"여름 남는 전기를 겨울로 옮겨요",legend:"효율 40%, 한 해 수요를 월별로 나눈 단순한 모형이에요.",
       b:`<p>여름에는 전기가 남고 겨울에는 모자라요. 남는 전기를 수소 같은 연료로 바꿔 통에 담아 겨울에 꺼내 쓰면 어떨까요?</p>`,
       c:S=>{ const o=season(S.k,S.cap/4); return ctl(range("태양광·풍력 설비","k",S.k,80,160,10,S.k+"%","수요의 80%","160%")+range("저장통 크기","cap",S.cap,0,8,1,S.cap/4+"개월치","없음","2개월치"))+`<p>${o.n?`모자라는 달이 <b>${o.n}개월</b>이고, 한 해 전기의 ${pct(o.share)}가 부족해요.`:"모자라는 달이 없어요."} ${S.cap===0?"저장통이 없으면 여름 전기는 쓸 곳이 없어요.":"설비와 통을 함께 키워야 해요."}</p>`; },
       r:`효율이 낮아서 담는 만큼 많이 돌려받지 못해요. 그래서 계절 저장은 설비를 더 크게 짓는 일과 함께 따져야 해요.`,
       scene:S=>{ const o=season(S.k,S.cap/4), tk=part("db","tk",-310,0,{m:"violet",n:3,h:60+S.cap*10}), B=chart(o.lv,{x:-110,sp:36,w:28,d:50,unit:60,id:"se",lag:25,tone:i=>o.un[i]>.001?"bad":"acc"}); return {B:[tk,...B],L:[under(tk,"저장통"),under(B[0],"1월"),under(B[11],"12월"),...(o.n?[above(B[o.un.findIndex(x=>x>.001)],"모자란 달",{tone:"bad"})]:[])]}; }},
      {n:"저장 사다리",k:"개념",h:"시간이 길수록 다른 방법이 필요해요",
       b:`<p>시간이 길수록 효율이 낮아도 큰 통에 담는 방법이 필요해요. 하나로 다 하기 어려워서 섞어서 써요.</p>${table(["저장","잘하는 일","아쉬운 점"],[["배터리","초~몇 시간","오래 담기엔 비싸요"],["양수","몇 시간~하루","알맞은 지형이 필요해요"],["열 저장","몇 시간~며칠","전기로 되돌리면 효율이 낮아요"],["수소","며칠~계절","효율이 낮고 다루기 어려워요"]])}`,
       scene:()=>{ const X=[-195,-65,65,195], H=[30,60,90,120], bs=X.map((x,i)=>part("bar","st"+i,x,0,{w:100,d:90,h:H[i],m:"steel"})), ps=[part("bucket","pb",X[0],0,{z:H[0],n:7,max:10,w:70,d:70,h:70}),part("climate3Plant","pp",X[1],0,{z:H[1],kind:"hydro",w:84,d:70,h:90}),part("db","ph",X[2],0,{z:H[2],m:"bad",n:2,w:70,d:70,h:70}),part("db","py",X[3],0,{z:H[3],m:"violet",n:3,w:70,d:70,h:80})], T=["초~시간","시간~하루","시간~며칠","며칠~계절"];
         return {B:[...bs,...ps],L:bs.map((b,i)=>under(b,T[i],{tone:"sun"}))}; }}
    ]};
})();

const GRIDBAL=(()=>{
  const L=ART.climate3Plant.lib;
  const D0=[.5,.4,.4,.4,.4,.5,.9,1.3,1.1,.8,.7,.7,.8,.7,.7,.8,1.1,1.8,2.4,2.5,2.2,1.7,1.1,.7], DN=D0.map(x=>x/mean(D0));
  const WCAP=2.6, SCAP=1, EVT=.12*24;
  // 전기차 충전은 보통 저녁(18~23시). 옮기면 낮(10~15시)에 충전해요.
  const demand=(h,sh)=>DN[h]+EVT*((h>=18?1/6:0)*(1-.8*sh)+(h>=10&&h<=15?.8*sh/6:0));
  const wx=memo(seed=>{ const r=rng(seed*13+5), a=L.z(r,24,.88), b=L.z(r,24,.88), c=r()<.4?.5:0, d=r()<.4?.5:0; return {A:a.map(L.wind),B:b.map(x=>L.wind(.1*a[0]+x)),cA:c,cB:d}; });
  // 두 지역의 하루. lc 선 용량, sh 전기차 옮김(0~1), bt 지역마다 배터리 크기, loss 송전 손실
  const day=memo((seed,lc,sh,bt,loss)=>{ const w=wx(seed), e=[0,0], un=[]; let U=0, Wst=0, D=0;
    for(let h=0;h<24;h++){ const d=demand(h,sh), n=[WCAP*w.A[h]+SCAP*L.sun(h,w.cA)-d,WCAP*w.B[h]+SCAP*L.sun(h,w.cB)-d]; D+=2*d;
      if(lc>0) for(const [i,j] of [[0,1],[1,0]]) if(n[i]>0&&n[j]<0){ const f=Math.min(n[i],-n[j]/(1-loss),lc); n[i]-=f; n[j]+=f*(1-loss); break; }
      let u=0; for(let i=0;i<2;i++){ if(n[i]>0){ const c=Math.min(n[i]*.95,bt-e[i]); e[i]+=c; Wst+=n[i]-c/.95; } else { const g=Math.min(-n[i],e[i]*.95); e[i]-=g/.95; u+=-n[i]-g; } }
      un.push(u); U+=u; }
    return {un,U,share:U/D,waste:Wst}; });
  const loss=len=>.015+.03*len/1000;
  const LEAD=[["1시간 전",.03],["6시간 전",.07],["하루 전",.14],["3일 전",.25]];
  const fc=memo((seed,i)=>{ const r=rng(seed*13+3), a=L.z(rng(seed*13+2),24,.85).map(L.wind), g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), f=a.map(x=>Math.min(1,Math.max(0,x+LEAD[i][1]*g()))); return {a,f,err:mean(a.map((x,k)=>Math.abs(x-f[k])))}; });
  const SZ=[["섬이나 마을",1,0],["나라 하나",3,.6],["여러 나라",8,.3]];
  const sizeMin=memo(i=>{ let s=0; const [,N,rho]=SZ[i]; for(let t=0;t<300;t++){ const r=rng(2000+t), zc=L.z(r,24), zs=seq(N,()=>L.z(r,24)); s+=Math.min(...seq(24,h=>mean(zs.map(z=>L.wind(Math.sqrt(rho)*zc[h]+Math.sqrt(1-rho)*z[h]))))); } return s/300; });
  const PRO=[["한 곳의 문제가 다른 곳으로 번지지 않고, 스스로 정할 수 있어요.","날씨가 같아 함께 약해져서, 대비 설비가 커야 해요."],["지역끼리 남는 전기를 나눠 써요.","송전선을 짓는 값과 시간이 들고, 문제가 퍼질 수 있어요."],["멀리 흩어져 날씨와 수요 시간이 더 달라요.","나라 사이 합의와 가격 규칙이 필요하고 서로 의존해요."]];
  const tw=(i,x,y,o={})=>part("tower","tw"+i,x,y,{w:50,d:50,h:60,icon:"bolt",...o});
  const TOOLS=["선으로 잇기","전기차 충전 옮기기","배터리 두기"];
  const all=(S,t1,t2,t3)=>day(S.seed,t1?.8:0,t2?1:0,t3?3:0,.03);
  return {id:"grid-balance",title:"넓게 이어 균형 맞추기",sub:"멀리 이어서 나누고, 쓰는 때를 옮기고, 미리 준비하면 균형이 쉬워져요.",legend:SIM,key:"전력망 송전선 수요 반응 예보 마이크로그리드 균형 연결",
    init:()=>({step:0,sup:100,seed:3,mode:1,lc:1,len:300,sh:0,lead:2,sz:1,t1:0,t2:0,t3:0}), acts:{seed:S=>{ S.seed++; }},
    goals:[["공급과 수요는 늘 같아야 해요",0],["멀리 이어서 나누기",1],["송전선의 비용과 한계",2],["쓰는 시간 옮기기",3],["날씨 예보로 준비",4],["작은 전력망과 큰 전력망",5],["도구 모두 합치기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["공급",S.sup+"%",1],["수요","100%",0]];
      if(s===1){ const a=day(S.seed,S.mode?.8:0,0,0,.03); return [["모자란 전기",pct(a.share),1],["송전선",S.mode?"이어짐":"없음",0]]; }
      if(s===2){ const a=day(S.seed,S.lc,0,0,loss(S.len)); return [["모자란 전기",pct(a.share),1],["비용 지수",num(S.lc*S.len/100),0]]; }
      if(s===3){ const a=seq(24,h=>demand(h,S.sh/100)-1.6*L.sun(h)); return [["저녁 최대 부담",Math.max(...a).toFixed(1)+"배",1],["옮긴 충전",S.sh+"%",0]]; }
      if(s===4) return [["예보 시점",LEAD[S.lead][0],0],["대비 전력",num(1.64*LEAD[S.lead][1]*1000)+"MW",1]];
      if(s===5) return [["연결된 지역",SZ[S.sz][1]+"곳",0],["가장 약한 때",pct(sizeMin(S.sz)),1]];
      return [["모자란 전기",pct(all(S,S.t1,S.t2,S.t3).share),1],["쓰는 도구",S.t1+S.t2+S.t3+"개",0]]; },
    steps:[
      {n:"늘 같아야",k:"직접 해보기",h:"공급과 수요는 같아야 해요",legend:EX,
       b:`<p>전기는 쌓아 두기 어려워서 만드는 양과 쓰는 양이 <b>그때그때 같아야</b> 해요. 공급을 바꿔 보세요.</p>`,
       c:S=>{ const d=S.sup-100, a=Math.abs(d); return ctl(range("공급","sup",S.sup,60,140,5,S.sup+"%","60%","140%"))+`<p>${a<=5?"균형이 맞아요. 전기의 박자(주파수)가 안정적이에요.":a<=10?(d<0?"수요가 더 커서 전기의 박자가 느려지기 시작해요.":"공급이 더 커서 전기의 박자가 빨라져요."):"너무 어긋나서 보호 장치가 선을 끊어요. 정전이 날 수 있어요."}</p>`; },
       r:`한국의 전기는 1초에 60번 도는 주파수로 균형을 알아봐요. 자세한 원리는 발전소 앱에서 다뤄요.`,
       scene:S=>{ const d=S.sup-100, a=Math.abs(d), op=a<=5?0:a<=10?2:1, pl=part("climate3Plant","pl",-300,0,{kind:"gas",st:S.sup<70?"busy":"ok"}), br=part("breaker","br",-160,0,{open:op}), hm=part("tower","hm",-10,0,{w:70,d:64,h:84,icon:"bolt",st:op===1?"off":"ok"}), s=part("bar","sp",120,0,{w:50,d:50,h:S.sup*1.2,m:"sun",grow:1}), q=part("bar","dm",290,0,{w:50,d:50,h:120,m:"acc",grow:1});
         return {B:[pl,br,hm,s,q],W:[{...link(pl,br),flow:op===1?null:go2(1.6)},{...link(br,hm),flow:op===1?null:go2(1.6)}],L:[under(pl,"발전"),above(br,op===1?"끊김":op===2?"흔들림":"안정",{tone:op===1?"bad":op===2?"sun":"ok"}),under(hm,"수요"),above(s,"공급 "+S.sup+"%",{tone:"sun"}),above(q,"수요 100%",{tone:"mute"})]}; }},
      {n:"이어 나누기",k:"직접 해보기",h:"멀리 이으면 서로 도와요",
       b:`<p>A 지역은 바람이 약하고 B 지역은 센 날이 있어요. 두 곳을 <b>송전선</b>으로 이으면 남는 곳에서 모자란 곳으로 전기가 흘러요.</p>`,
       c:S=>{ const a=day(S.seed,0,0,0,.03).share, b=day(S.seed,.8,0,0,.03).share; return ctl(picks("두 지역","mode",["따로","선으로 잇기"],S.mode)+act("seed","다른 날씨 뽑기",1))+`<p>모자란 전기는 따로 하면 <b>${pct(a)}</b>, 이으면 <b>${pct(b)}</b>예요. ${a-b<.002?"이 날은 두 곳이 함께 모자라서 선이 도움이 안 돼요.":"선이 모자란 쪽을 도와요."}</p>`; },
       r:`선은 어느 쪽으로든 흘러요. 그림은 하루 24시간을 합친 모자람이에요.`,
       scene:S=>{ const o=day(S.seed,S.mode?.8:0,0,0,.03), mx=Math.max(.5,...o.un), a=tw(0,-300,-100), b=tw(1,-300,100), B=chart(o.un,{x:-160,sp:19,w:15,d:50,unit:130/mx,id:"un",lag:10,tone:h=>o.un[h]>.01?"bad":"acc"});
         return {B:[a,b,...B],W:[{...link(a,b),tone:S.mode?"road":"cut",flow:S.mode?go2(1.6,"green"):null}],L:[above(a,"A 지역"),above(b,"B 지역"),under(B[0],"0시"),under(B[23],"23시"),{id:"hd",x:60,y:0,z:130,dy:-34,text:"시간별 모자란 전기",tone:"mute"}]}; }},
      {n:"선의 값",k:"직접 해보기",h:"선을 늘리면 얼마나 이득일까요?",
       b:`<p>선을 굵게, 길게 지을수록 값이 올라요. 길수록 가는 도중 전기도 조금 사라져요. 용량을 바꿔 이득을 봐요.</p>`,
       c:S=>{ const a=day(S.seed,S.lc,0,0,loss(S.len)), a0=day(S.seed,0,0,0,loss(S.len)); return ctl(range("선 용량","lc",S.lc,0,2,.25,S.lc+"단위","없음","2단위")+range("선 길이","len",S.len,100,800,100,S.len+"km","100km","800km"))+`<p>모자란 전기가 ${pct(a0.share)}에서 <b>${pct(a.share)}</b>로 줄었어요. 비용 지수는 ${num(S.lc*S.len/100)}이고 가는 길에 약 ${(loss(S.len)*100).toFixed(1)}%가 사라져요.</p>`; },
       r:`선을 짓는 데는 허가와 공사로 몇 해에서 십 년 넘게 걸리기도 해요. 값은 구간마다 크게 달라서 지수로만 봤어요.`,legend:"손실은 직류 송전을 단순하게 어림한 값이고, 비용 지수는 용량×길이예요.",
       scene:S=>{ const lcs=seq(9,i=>i*.25), v=lcs.map(l=>day(S.seed,l,0,0,loss(S.len)).share), mx=Math.max(.001,v[0]), a=tw(0,-300,-90), b=tw(1,-300,90), B=chart(v,{x:-80,sp:38,w:30,d:50,unit:150/mx,id:"lc",lag:25,tone:i=>Math.abs(lcs[i]-S.lc)<.01?"sun":"acc"});
         return {B:[a,b,...B],W:[{...link(a,b),tone:S.lc?"road":"cut",flow:S.lc?go2(1.8,"green"):null}],L:[above(a,"A 지역"),above(b,"B 지역"),{id:"ln",x:-300,y:0,z:0,dy:0,text:S.len+"km",tone:"mute"},under(B[0],"선 없음"),under(B[8],"2단위"),above(B[Math.round(S.lc*4)],pct(v[Math.round(S.lc*4)]),{tone:"sun"})]}; }},
      {n:"시간 옮기기",k:"직접 해보기",h:"전기차 충전을 낮으로 옮겨요",
       b:`<p>쓰는 때를 옮기는 것을 <b>수요 반응</b>이라고 해요. 저녁에 몰린 전기차 충전을 해가 나는 낮으로 옮기면 어떻게 될까요?</p>`,
       c:S=>{ const sh=S.sh/100, net=seq(24,h=>demand(h,sh)-1.6*L.sun(h)), w=seq(24,h=>Math.max(0,1.6*L.sun(h)-demand(h,sh))).reduce((x,y)=>x+y), w0=seq(24,h=>Math.max(0,1.6*L.sun(h)-demand(h,0))).reduce((x,y)=>x+y); return ctl(range("낮으로 옮긴 충전","sh",S.sh,0,100,10,S.sh+"%","0%","100%"))+`<p>저녁 최대 부담은 평균 수요의 <b>${Math.max(...net).toFixed(1)}배</b>예요. 남아서 버려지는 태양광은 옮기기 전의 ${pct(w/w0)}로 줄어요.</p>`; },
       r:`옮기려면 낮에 충전할 곳과 값 차이로 유도하는 요금이 필요해요. 모두가 따라 줄지는 사람마다 달라요.`,legend:"전기차 충전을 하루 수요의 12%로 두고 계산한 예시예요.",
       scene:S=>{ const sh=S.sh/100, net=seq(24,h=>Math.max(0,demand(h,sh)-1.6*L.sun(h))), pk=net.indexOf(Math.max(...net)), sp=part("climate3Solar","sp",-300,-90,{}), ev=part("pack","ev",-300,90,{w:70,d:44,h:36,m:"green",text:"전기차",fs:15}), B=chart(net,{x:-160,sp:19,w:15,d:50,unit:45,id:"nt",lag:10,tone:h=>h===pk?"bad":"acc"});
         return {B:[sp,ev,...B],L:[under(sp,"태양광"),under(ev,"충전"),above(B[pk],`${pk}시 · ${net[pk].toFixed(1)}배`,{tone:"bad"}),under(B[0],"0시"),under(B[23],"23시")]}; }},
      {n:"날씨 예보",k:"직접 해보기",h:"미리 알면 덜 놀라요",legend:EX,
       b:`<p>바람이 얼마나 불지 <b>예보</b>가 있으면 모자랄 때를 미리 대비해요. 예보는 멀수록 틀려요. 언제 낸 예보일까요?</p>`,
       c:S=>{ const o=fc(S.seed,S.lead), l=LEAD[S.lead]; return ctl(picks("예보 시점","lead",LEAD.map(x=>x[0]),S.lead)+act("seed","다른 날씨 뽑기",1))+`<p>${l[0]} 예보는 실제와 평균 <b>${pct(o.err)}</b> 어긋났어요. 풍력 1,000MW라면 약 ${num(1.64*l[1]*1000)}MW를 따로 대비해요.</p>`; },
       r:`예보 오차는 지역과 계절에 따라 달라요. 숫자는 설명을 위한 예시예요.`,
       scene:S=>{ const o=fc(S.seed,S.lead), F=chart(o.f,{x:-130,y:-80,sp:15,w:11,d:40,unit:90,id:"fc",lag:8,tone:()=>"acc"}), A=chart(o.a,{x:-130,y:80,sp:15,w:11,d:40,unit:90,id:"ac",lag:8,tone:()=>"sun"});
         return {B:[...F,...A],L:[{id:"lf",x:-190,y:-80,z:0,dy:0,text:"예보",tone:"mute"},{id:"la",x:-190,y:80,z:0,dy:0,text:"실제",tone:"sun"},above(F[11],LEAD[S.lead][0]+" 예보",{tone:"mute"}),above(A[11],"실제로 분 바람",{tone:"sun"})]}; }},
      {n:"크기 견주기",k:"직접 해보기",h:"작은 전력망 대 큰 전력망",
       b:`<p>전력망이 작으면 따로 놀고, 크면 서로 기대요. 연결된 지역 수를 바꿔 장단점을 나란히 봐요.</p>`,
       c:S=>{ const p=PRO[S.sz]; return ctl(picks("전력망의 크기","sz",SZ.map(x=>x[0]),S.sz))+`<p><b>좋은 점</b> ${p[0]}</p><p><b>어려운 점</b> ${p[1]}</p>`; },
       r:`풍력의 가장 약한 때는 수백 번 뽑아 평균한 값이에요. 어느 쪽이 낫다기보다 무엇을 더 중요하게 보느냐의 문제예요.`,
       scene:S=>{ const n=SZ[S.sz][1], P2=seq(n,i=>tw(i,n===1?-150:n===3?-300+i*150:-300+(i%4)*100,n===8?(i<4?-60:60):0)), W=[]; P2.forEach((a,i)=>{ if(n===3&&i<2) W.push({...link(a,P2[i+1]),flow:go2(1.8,"green",1)}); if(n===8){ if(i%4<3) W.push({...link(a,P2[i+1]),flow:go2(1.8,"green",1)}); if(i<4) W.push({...link(a,P2[i+4]),flow:go2(1.8,"green",1)}); } });
         const B=SZ.map((s,i)=>part("bar","sz"+i,50+i*110,0,{w:50,d:50,h:Math.max(4,sizeMin(i)*400),m:i===S.sz?"sun":"acc",grow:1,hit:["sz",i]})); return {B:[...P2,...B],W,L:[...B.map((b,i)=>under(b,["섬","나라","대륙"][i])),...B.map((b,i)=>above(b,pct(sizeMin(i)),{tone:i===S.sz?"sun":"mute"})),{id:"cn",x:-150,y:0,z:0,dy:90,text:SZ[S.sz][1]+"곳 연결",tone:"mute"}]}; }},
      {n:"모두 합치기",k:"직접 해보기",h:"도구를 하나씩 켜 봐요",
       b:`<p>도구를 켜고 끄며 모자란 전기가 얼마나 줄지 봐요.</p>`,
       c:S=>{ const a0=all(S,0,0,0).share, a=all(S,S.t1,S.t2,S.t3).share, a3=all(S,1,1,1).share; return L.cx(L.tog("켤 도구",["t1","t2","t3"],TOOLS,S)+act("seed","다른 날씨 뽑기",1))+`<p>안 쓰면 ${pct(a0)}, 지금 <b>${pct(a)}</b>, 모두 켜면 ${pct(a3)}가 모자라요.</p>`; },
       r:`무엇을 먼저 쓸지는 지역마다 달라요.`,
       scene:S=>{ const o=all(S,S.t1,S.t2,S.t3), mx=Math.max(.5,...all(S,0,0,0).un), hb=part("hub","t1",-300,-110,{st:S.t1?"ok":"off",w:80,d:70}), ev=part("pack","t2",-300,0,{w:70,d:44,h:36,m:S.t2?"green":"off",text:"충전",fs:15}), bt=part("bucket","t3",-300,110,{n:S.t3?6:0,max:10,w:70,d:70,h:80}), B=chart(o.un,{x:-150,sp:19,w:15,d:50,unit:130/mx,id:"al",lag:10,tone:h=>o.un[h]>.01?"bad":"acc"});
         return {B:[hb,ev,bt,...B],L:[under(hb,"선"),under(ev,"충전 옮기기"),under(bt,"배터리"),under(B[0],"0시"),under(B[23],"23시")]}; }}
    ]};
})();

const FIRM=(()=>{
  const L=ART.climate3Plant.lib;
  const ST4=["원자력","수력","지열","가스+포집"], KIND=["nuke","hydro","geo","ccs"], ROLE=["늘 일정하게","물로 조절","땅속 열","굴뚝에서 잡기"];
  const CLUE=[["물이 모이는 강과 높은 땅이 필요해요.",1],["땅속의 뜨거운 물이나 증기가 가까워야 해요.",2],["우라늄 연료를 쓰고, 쓴 연료를 오래 따로 관리해요.",0],["굴뚝의 이산화탄소를 잡아 땅속으로 보내요.",3]];
  const NEED=[["우라늄·냉각수"],["강과 높은 땅"],["땅속 열"],["가스·보관지"]];
  const FACT=[["운전 중에는 이산화탄소를 거의 내지 않고, 날씨와 상관없이 오래 일정하게 돌려요.","안전한 저탄소 전기라고 보는 쪽과, 폐기물·사고 위험·건설 값을 이유로 줄이자는 쪽이 있어요."],
    ["저수지 물을 아껴 두었다가 필요할 때 출력을 늘릴 수 있어요.","깨끗한 조절 수단이라는 쪽과, 강과 생태계와 주민 영향이 크다는 쪽이 있어요. 가뭄에는 발전량이 줄어요."],
    ["땅속 열은 날씨와 상관없이 늘 있어서 거의 일정하게 돌릴 수 있어요.","쓸 만한 곳이 한정돼요. 땅속 깊이 뚫는 방식은 작은 지진이 우려된다는 지적도 있어요."],
    ["굴뚝의 이산화탄소를 일부 잡아 땅속에 보내요. 90% 안팎이 목표예요.","탄소를 줄이는 다리라는 쪽과, 가스를 계속 쓰게 한다는 쪽이 있어요."]];
  const KN={hydro:"수력",wind:"풍력",nuke:"원자력",solar:"태양광",ccs:"가스+포집",geo:"지열"};
  const CTRY=[["가 나라","강이 많고 산이 높아요",["hydro","wind","nuke"],"물로 조절할 수 있어 바람과 섞기 좋아요. 가뭄 해에는 물이 줄고, 댐을 더 지을 곳도 한정돼요."],["나 나라","햇빛이 좋고 빈 땅이 넓어요",["solar","wind","ccs"],"태양광이 많이 나와요. 밤과 겨울을 메울 저장이나 다른 설비, 먼 곳으로 보낼 송전선이 숙제예요."],["다 나라","땅이 좁고 인구가 많아요",["nuke","wind","ccs"],"설비를 놓을 자리가 모자라요. 원자력과 포집을 함께 쓸지, 이웃 나라와 이을지를 두고 의견이 갈려요."],["라 나라","땅속 열이 가까운 화산 지대예요",["geo","solar","hydro"],"지열이 늘 켜진 전기를 줄 수 있어요. 쓸 만한 곳이 한정돼서 나머지는 다른 방법이 필요해요."]];
  const D0=[.5,.4,.4,.4,.4,.5,.9,1.3,1.1,.8,.7,.7,.8,.7,.7,.8,1.1,1.8,2.4,2.5,2.2,1.7,1.1,.7], DN=D0.map(x=>x/mean(D0));
  // 하루 수요에 일정한 출력 n을 깔고, 수력(힘 .5, 물 3)은 모자란 큰 때부터 채워요
  const dayMix=memo((n,hy)=>{ const u=DN.map(d=>Math.max(0,d-n)), s=DN.map(d=>Math.max(0,n-d)); let bud=3; if(hy) u.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).forEach(([v,i])=>{ const g=Math.min(v,.5,bud); bud-=g; u[i]=v-g; }); return {u,s,un:u.reduce((a,b)=>a+b),sur:s.reduce((a,b)=>a+b)}; });
  const wx=memo(seed=>{ const r=rng(seed*7+1); return {z:L.z(r,8760,.97),cl:seq(365,()=>r()<.3?.15+.35*r():.75+.25*r())}; });
  // 1년 8,760시간. 용량은 평균 수요의 몇 배. B는 배터리가 담는 시간(4시간짜리 힘)
  const run=memo((seed,Sc,Wc,Bc,Fc)=>{ const {z,cl}=wx(seed), P=Bc/4, mon=Array(12).fill(0); let e=0, hrs=0, ev=0, prev=0, un=0, dm=0, ws=0;
    for(let t=0;t<8760;t++){ const d=Math.floor(t/24), h=t%24, sea=Math.cos(2*Math.PI*(d-15)/365), sol=L.sun(h)*(1+.4*Math.sin(2*Math.PI*(d-80)/365))*cl[d], dem=DN[h]*(1+.15*sea), net=Sc*sol+Wc*L.wind(z[t]+.25*sea)+Fc*.92-dem; let short=0;
      if(net>=0){ const x=Math.min(net,P,(Bc-e)/.95); e+=x*.95; ws+=net-x; } else { const need=-net, give=Math.min(need,P,e*.95); e-=give/.95; const u=need-give; un+=u; short=u>.01?1:0; }
      dm+=dem; if(short){ hrs++; mon[Math.min(11,Math.floor(d/30.4167))]++; if(!prev) ev++; } prev=short; }
    return {hrs,ev,share:un/dm,waste:ws/dm,mon}; });
  const cost=S=>S.sc*1+S.wc*1.2+S.bc*.1+S.fc*S.fv/2;
  const row=(i,o={})=>seq(4,k=>part("climate3Plant","f"+k,-195+130*k,0,{kind:KIND[k],...(o[k]||{})}));
  return {id:"firm",title:"언제든 켤 수 있는 전기",sub:"날씨와 상관없이 켤 수 있는 설비를 나란히 비교하고, 조합을 직접 짜 봐요.",legend:EX,key:"원자력 수력 지열 포집 설비 조합 정전 비용 기저 전원 안정",
    init:()=>({step:0,q:0,a:-1,ok:[0,0,0,0],msg:0,src:0,n:8,hy:0,co:0,seed:7,sc:3,wc:2,bc:4,fc:0,fv:6}),
    acts:{seed:S=>{ S.seed++; }},
    changed:(S,k)=>{ if(k==="a"){ if(S.q<4){ if(S.a===CLUE[S.q][1]){ S.ok[S.a]=1; S.q++; S.msg=1; } else S.msg=2; } S.a=-1; } },
    goals:[["늘 켤 수 있는 전기의 종류",0],["조건 짝짓기",1],["사실과 쟁점 나란히",2],["하루 수요에 맞추기",3],["나라마다 다른 답",4],["태양광·풍력·배터리 조합",5],["늘 켤 수 있는 설비 더하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["후보","네 가지",0]];
      if(s===1) return [["맞힌 조건",S.ok.reduce((a,b)=>a+b)+" / 4",1]];
      if(s===2) return [["고른 전기",ST4[S.src],1]];
      if(s===3){ const o=dayMix(S.n/10,S.hy); return [["밤에 남는 전기",pct(o.sur/24),0],["저녁에 모자란 전기",pct(o.un/24),1]]; }
      if(s===4) return [["고른 나라",CTRY[S.co][0],1]];
      const o=run(S.seed,S.sc,S.wc,S.bc,s===6?S.fc/10:0); return s===5?[["모자란 시간",num(o.hrs)+"시간",1],["끊긴 횟수",o.ev+"번",0]]:[["모자란 시간",num(o.hrs)+"시간",1],["비용 지수",num(cost({...S,fc:S.fc/10})),0]]; },
    steps:[
      {n:"네 후보",k:"개념",h:"날씨와 상관없이 켤 수 있어요",
       b:`<p>날씨와 상관없이 필요할 때 켤 수 있는 전기를 <b>늘 켤 수 있는 전기</b>라고 불러요. 원자력, 수력, 지열, 그리고 가스발전소에 포집 설비를 단 것이 후보예요.</p><p>포집은 굴뚝에서 나오는 이산화탄소를 잡는 원리예요.</p>`,
       r:`이 설비들도 정비와 가뭄 같은 사정으로 가끔 쉬어요. 그래서 ‘언제나’가 아니라 ‘대체로’ 켤 수 있다고 읽어요.`,
       scene:()=>{ const B=row(0); return {B,L:[...B.map((b,i)=>under(b,ST4[i])),...B.map((b,i)=>above(b,ROLE[i],{tone:"sun"}))]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"어떤 조건이 어떤 전기일까요?",
       b:`<p>조건을 읽고 알맞은 전기를 골라요. 그림을 눌러도 돼요.</p>`,
       c:S=>{ const q=S.q; return L.cx(q<4?`<p style="margin:0 0 6px"><b>조건 ${q+1}</b> ${CLUE[q][0]}</p>`+picks("어느 전기일까요?","a",ST4,S.a):`<p style="margin:0"><b>모두 맞혔어요.</b></p>`)+(S.msg===2&&q<4?`<p>아쉬워요. 다시 골라 봐요.</p>`:"")+`<p style="margin:4px 0 0;font-size:.9em">${ST4.map((t,i)=>t+": "+(S.ok[i]?NEED[i][0]:"?")).join(" · ")}</p>`; },
       r:`조건이 맞아도 주민 동의가 먼저예요.`,
       scene:S=>{ const B=row(0,Object.fromEntries(ST4.map((_,i)=>[i,{hit:["a",i],st:S.ok[i]?"ok":"ok"}]))); return {B,L:[...B.map((b,i)=>under(b,ST4[i])),...B.map((b,i)=>S.ok[i]?above(b,"맞아요",{tone:"ok"}):null).filter(Boolean)]}; }},
      {n:"사실·쟁점",k:"직접 해보기",h:"사실과 의견이 갈리는 점을 나란히",
       b:`<p>같은 설비도 사실과 쟁점을 나눠 봐요. 하나 골라 읽어 봐요.</p>`,
       c:S=>ctl(picks("전기","src",ST4,S.src))+`<p><b>사실</b> ${FACT[S.src][0]}</p><p><b>의견이 갈려요</b> ${FACT[S.src][1]}</p>`,
       r:`쟁점은 어느 한쪽이 틀렸다는 뜻이 아니에요. 무엇을 더 크게 보느냐가 달라서 생겨요.`,
       scene:S=>{ const p=part("climate3Plant","f"+S.src,-200,0,{kind:KIND[S.src],w:120,d:104,h:150}), a=part("doc","fa",40,0,{w:50,d:20,h:80,m:"white"}), b=part("doc","fb",190,0,{w:50,d:20,h:80,m:"sun"}); return {B:[p,a,b],L:[under(p,ST4[S.src]),above(a,"사실",{tone:"ok"}),above(b,"의견이 갈려요",{tone:"sun"})]}; }},
      {n:"하루 맞추기",k:"직접 해보기",h:"일정한 출력과 물로 하루를 맞춰요",legend:"출력과 수요는 설명용 예시예요.",
       b:`<p>원자력과 지열은 대개 <b>일정한 힘</b>으로 돌려요. 수요는 저녁에 솟고 밤에는 줄어요. 일정한 출력을 바꿔 보고 수력으로 조절해 봐요.</p>`,
       c:S=>{ const o=dayMix(S.n/10,S.hy), o0=dayMix(S.n/10,0); return ctl(range("일정한 출력","n",S.n,4,12,1,"평균 수요의 "+S.n/10+"배","0.4배","1.2배")+picks("물로 조절","hy",["없음","수력 더하기"],S.hy))+`<p>밤에 남는 전기는 하루 수요의 ${pct(o.sur/24)}예요. 저녁에 모자라는 전기는 ${S.hy?`${pct(o0.un/24)}에서 <b>${pct(o.un/24)}</b>로 줄어요.`:`<b>${pct(o.un/24)}</b>예요.`}</p>`; },
       r:`원자력도 출력을 조금 바꿀 수는 있어요. 다만 자주 바꾸면 부담이 늘어서 대개 일정하게 써요.`,
       scene:S=>{ const o=dayMix(S.n/10,S.hy), nk=part("climate3Plant","nk",-300,-80,{kind:"nuke"}), hy=part("climate3Plant","hy",-300,80,{kind:"hydro",st:S.hy?"ok":"off"}), B=chart(DN,{x:-150,sp:19,w:15,d:50,unit:55,id:"dm",lag:10,tone:h=>o.u[h]>.01?"bad":o.s[h]>.01?"sun":"acc"}); return {B:[nk,hy,...B],L:[above(nk,"일정하게"),above(hy,S.hy?"물로 조절":"쉬는 중",{tone:S.hy?"ok":"mute"}),under(B[0],"0시"),under(B[23],"23시")]}; }},
      {n:"나라마다",k:"직접 해보기",h:"어울리는 조합은 나라마다 달라요",
       b:`<p>나라마다 가진 것이 달라요. 지어낸 네 나라에서 어떤 조합이 눈에 띄는지 살펴봐요. 정답은 하나가 아니에요.</p>`,
       c:S=>ctl(picks("나라","co",CTRY.map(c=>c[0]),S.co))+`<p>${CTRY[S.co][1]}. ${CTRY[S.co][3]}</p>`,
       r:`값을 어떻게 가정하는지, 안전을 어떻게 보는지에 따라 전문가도 답이 달라요. 이 나라들은 모두 지어낸 예시예요.`,
       scene:S=>{ const k=CTRY[S.co][2], B=k.map((x,i)=>L.src(x,"c"+i,-150+150*i,0,x==="wind"?{spin:i*40}:{})); return {B,L:B.map((b,i)=>under(b,KN[k[i]]))}; }},
      {n:"해와 바람만",k:"직접 해보기",h:"태양광·풍력·배터리로 한 해를 버텨 봐요",legend:"한 해 8,760시간의 날씨를 무작위로 뽑아 계산했어요. 설비 크기는 평균 수요의 몇 배예요.",
       b:`<p>막대는 달마다 <b>모자란 시간</b>이에요.</p>`,
       c:S=>{ const o=run(S.seed,S.sc,S.wc,S.bc,0); return L.cx(L.rg("태양광","sc",S.sc,0,6,.5,S.sc+"배","","")+L.rg("풍력","wc",S.wc,0,4,.5,S.wc+"배","","")+L.rg("배터리","bc",S.bc,0,24,2,S.bc+"시간치","","")+act("seed","다른 해 뽑기",1))+`<p>모자란 시간 <b>${num(o.hrs)}시간</b>, ${o.ev}번 끊겼어요. 버린 전기는 ${pct(o.waste)}예요.</p>`; },
       r:`마지막 몇 시간을 없애는 데 가장 많이 들어요.`,
       scene:S=>{ const o=run(S.seed,S.sc,S.wc,S.bc,0), sp=part("climate3Solar","sp",-300,-110,{}), wd=part("climate3Wind","wd",-170,-110,{spin:20}), bt=part("bucket","bt",-40,-110,{n:Math.min(10,Math.round(S.bc/2.4)),max:10}), B=chart(o.mon,{x:-250,y:90,sp:42,w:30,d:50,unit:.12,id:"mn",lag:25,tone:i=>o.mon[i]>0?"bad":"acc"}); return {B:[sp,wd,bt,...B],L:[under(sp,"태양광 "+S.sc+"배"),under(wd,"풍력 "+S.wc+"배"),under(bt,"배터리 "+S.bc+"시간"),under(B[0],"1월"),under(B[11],"12월")]}; }},
      {n:"켤 수 있는 설비",k:"직접 해보기",h:"늘 켤 수 있는 설비를 더해요",legend:"값 지수는 태양광 1배를 짓는 값을 1로 둔 예시예요(풍력 1.2, 배터리 시간당 0.1).",
       b:`<p>켤 수 있는 설비를 더하고 <b>값 가정</b>도 바꿔 봐요. 목표는 한 해 10시간 이하예요.</p>`,
       c:S=>{ const f=S.fc/10, o=run(S.seed,S.sc,S.wc,S.bc,f), c=cost({...S,fc:f}); return L.cx(L.rg("켤 수 있는 설비","fc",S.fc,0,15,1,f+"배","","")+L.rg("그 설비의 값 가정","fv",S.fv,1,12,1,"태양광의 "+S.fv/2+"배","","")+act("seed","다른 해 뽑기",1))+`<p>모자란 시간 <b>${num(o.hrs)}시간</b>, 비용 지수 ${num(c)}예요. 목표를 ${o.hrs<=10?"채웠어요":"아직 못 채웠어요"}.</p>`; },
       r:`값을 어떻게 가정하느냐에 따라 가장 좋은 조합이 달라져요. 정답이 하나가 아닌 까닭이에요.`,
       scene:S=>{ const f=S.fc/10, o=run(S.seed,S.sc,S.wc,S.bc,f), sp=part("climate3Solar","sp",-300,-110,{}), wd=part("climate3Wind","wd",-170,-110,{spin:20}), bt=part("bucket","bt",-40,-110,{n:Math.min(10,Math.round(S.bc/2.4)),max:10}), fm=part("climate3Plant","fm",90,-110,{kind:"nuke",st:f?"ok":"off"}), B=chart(o.mon,{x:-250,y:90,sp:42,w:30,d:50,unit:.12,id:"mn",lag:25,tone:i=>o.mon[i]>0?"bad":"acc"}); return {B:[sp,wd,bt,fm,...B],L:[under(sp,"태양광"),under(wd,"풍력"),under(bt,"배터리"),under(fm,f?"켤 수 있는 설비 "+f+"배":"설비 없음"),under(B[0],"1월"),under(B[11],"12월")]}; }}
    ]};
})();
