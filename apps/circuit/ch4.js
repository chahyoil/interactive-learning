"use strict";
/* ═════════ 4장 전기 공급하기 ═════════ */

/* 새 부품 셋 */
// 그래프 화면(앞을 보고 서 있어요): rows=[[0~1 값들, 색, 이름],…], lim=[[높이, 색],…], at=세로 표시줄 자리(0~1), cap=아래 글
ART.circuit4Graph=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,0), W=(w+d)*C, x0=a-W/2, y0=b-h, H=h-10, f=v=>v.toFixed(1), K={sun:"#ffd35c",acc:"#7cc4ff",ok:"#6fdd92",bad:"#ff8a78",mute:"#8fa3bd"}, X=t=>x0+16+(W-32)*t, Y=v=>y0+H-(o.cap?28:16)-(H-(o.cap?62:50))*Math.max(0,Math.min(1,v));
  const t=(s,x,y,c,q)=>`<text class="w" x="${f(x)}" y="${f(y)}" font-size="14" style="fill:${c};text-anchor:${q||"start"}">${esc(s)}</text>`;
  let s=`<path d="M${f(a-34)} ${f(b)}l12-14h44l12 14z" style="fill:#93a3b6"/><rect x="${f(x0+4)}" y="${f(y0+4)}" width="${f(W)}" height="${f(H)}" rx="10" style="fill:#1a2438"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" rx="10" style="fill:#35445f"/><rect class="n" x="${f(x0+7)}" y="${f(y0+7)}" width="${f(W-14)}" height="${f(H-14)}" rx="5" style="fill:#101a30"/>`;
  for(const v of [0,.5,1]) s+=`<path class="i" d="M${f(X(0))} ${f(Y(v))}H${f(X(1))}" style="fill:none;stroke:rgba(255,255,255,.13);stroke-width:1.2"/>`;
  for(const [v,c] of o.lim||[]) s+=`<path class="i" d="M${f(X(0))} ${f(Y(v))}H${f(X(1))}" style="fill:none;stroke:${K[c]};stroke-width:2;stroke-dasharray:6 6"/>`;
  for(const [v,c] of o.rows) s+=`<polyline class="i" points="${v.map((q,i)=>f(X(i/(v.length-1)))+","+f(Y(q))).join(" ")}" style="fill:none;stroke:${K[c]};stroke-width:3.2;stroke-linejoin:round"/>`;
  if(o.at!==undefined){ s+=`<path class="i" d="M${f(X(o.at))} ${f(Y(1))}V${f(Y(0))}" style="fill:none;stroke:rgba(255,255,255,.55);stroke-width:1.6"/>`; for(const [v,c] of o.rows){ const k=o.at*(v.length-1), i=Math.min(v.length-2,Math.floor(k)); s+=`<circle cx="${f(X(o.at))}" cy="${f(Y(v[i]+(v[i+1]-v[i])*(k-i)))}" r="5.5" style="fill:${K[c]}"/>`; } }
  let x=x0+16; for(const [,c,n] of o.rows) if(n){ s+=t("● "+n,x,y0+22,K[c]); x+=textW("● "+n,14,700)+14; }
  return s+(o.cap?t(o.cap,x0+W-16,y0+H-16,"#c5d1de","end"):""); };
SIZE.circuit4Graph=[170,170,190];
// 충전기: 앞에 USB 구멍, text에 와트 수
ART.circuit4Charger=(w,d,h,o)=>{ const m=MAT[o.m||"white"], k=o.m&&o.m!=="white"&&o.m!=="sun"?"#fff":"#24304a", port=[]; for(let i=0;i<20;i++){ const a=i*Math.PI/10, c=Math.cos(a), r=h*.06; port.push([w/2+(c>0?1:-1)*w*.13+c*r,d,h*.22+Math.sin(a)*r]); } return cube(0,0,0,w,d,h,m)+pg(port,"#1b2436")+ico("bolt","F",w/2,d,h*.76,Math.min(w,h)*.36,k,2.2)+(o.text?word(o.text,"F",w/2,d,h*.45,o.fs||h*.19,k):""); };
SIZE.circuit4Charger=[76,64,92];
// 납작한 코일: turns 바퀴, m 판 색, on이면 자기장 고리
ART.circuit4Spiral=(w,d,h,o)=>{ const n=o.turns||6, R=Math.min(w,d)*.42, A=[], x=w/2, y=d/2; for(let i=0;i<=n*24;i++){ const a=i*Math.PI/12, r=R*(.3+.7*i/(n*24)); A.push([x+Math.cos(a)*r,y+Math.sin(a)*r,h]); } let s=cube(0,0,0,w,d,h,MAT[o.m||"navy"])+line(A,"rgba(20,16,10,.6)",6)+line(A,"#e08a45",3.6); if(o.on) for(const k of [.55,.95]){ const [a,b]=P(x,y,h); s+=[-1,1].map(q=>`<ellipse class="i" cx="${(a+q*R*k*1.1).toFixed(1)}" cy="${b.toFixed(1)}" rx="${(R*k*.75).toFixed(1)}" ry="${(R*k*1.05).toFixed(1)}" style="fill:none;stroke:var(--acc);stroke-width:2;stroke-dasharray:5 6;opacity:.6"/>`).join(""); } return s; };
SIZE.circuit4Spiral=[150,150,14];

{ // ───── 어댑터 속 들여다보기에 이어 붙이는 단계 (기존 그림처럼 단순한 덩어리로 그려요)
  const N1=1000, v2=S=>220*S.n2/N1, bl=(id,x,y,z,w,d,h,tone="",face="")=>({id,x,y,z,w,d,h,tone,face}), tube=(id,x,y,z,w,k,tone)=>({...bl(id,x,y-k/2,z-k/2,w,k,k,tone),axis:"x",p:circleP()});
  const ring=(id,x,z,k,h,tone)=>({...bl(id,x-k/2,-k/2,z,k,k,h,tone),...CYL});
  const AD=[["12V 1A",12,1,1,"전압은 맞지만 1A까지만 낼 수 있어요. 기기가 꺼졌다 켜지거나 어댑터가 <b>뜨거워져요.</b>"],["12V 2A",12,2,1,"전압과 극성이 같고 전류는 넉넉해요. 2A라고 다 밀어 넣지 않아요. <b>기기가 필요한 1.5A만</b> 꺼내 써요."],["19V 2A",19,2,1,"구멍에 들어가도 전압이 7V나 높아요. 부품이 견디지 못하고 <b>망가질 수 있어요.</b>"],["12V 2A, 가운데 −",12,2,0,"숫자는 같은데 플러스와 마이너스가 <b>뒤바뀌었어요.</b> 막아 주는 부품이 없는 기기는 망가져요."]];
  const good=S=>S.ad===1;
  more(KEEP["supply"],{init:{n2:50,ad:0},goals:[["감은 수로 전압 낮추기",0],["알맞은 어댑터 고르기",1]],steps:[
    {n:"변압기",k:"직접 해보기",h:"220 V는 어떻게 낮출까요?",legend:"고리 하나는 50바퀴예요. 손실은 빼고 계산했어요.",
     b:`<p>쇠 고리 양쪽에 선을 따로 감아요. 왼쪽 교류가 만든 자기장이 오른쪽에 전압을 만들어요. 이게 <b>변압기</b>예요. 전압은 감은 수를 따라가요.</p>`,
     c:S=>ctl(range("오른쪽에 감은 수","n2",S.n2,50,500,50,S.n2+"바퀴","50바퀴","500바퀴"))+`<p>220 × ${S.n2} ÷ 1,000 = <b>${+v2(S).toFixed(0)} V</b>. ${S.n2<=100?"왼쪽보다 훨씬 적게 감아서 전압이 뚝 떨어져요.":"많이 감을수록 전압이 높아져요."} 10 W를 쓰면 전류는 ${(10/v2(S)).toFixed(2)} A예요.</p>`,
     r:`요즘 어댑터는 전기를 1초에 수만 번 넘게 끊어서 훨씬 작은 변압기로 같은 일을 해요. 두 선이 떨어져 있어 콘센트 전기가 손까지 오지 못해요.`,
     hud:S=>[["왼쪽","220 V"],["감은 수의 비",`${N1/S.n2>=10?N1/S.n2:+(N1/S.n2).toFixed(1)} : 1`],["오른쪽",+v2(S).toFixed(0)+" V",1]],
     scene:S=>{ const B=[bl("base",-170,-28,0,340,56,40,"dark"),bl("roof",-170,-28,232,340,56,40,"dark")], leg=(k,x,n,tone)=>{ const from=136-n*4.5; B.push(bl("la"+k,x-22,-22,40,44,44,from-40,"dark"),bl("lb"+k,x-22,-22,from+n*9,44,44,232-from-n*9,"dark")); seq(n,i=>{ B.push(ring("t"+k+i,x,from+i*9,92,6,tone),ring("g"+k+i,x,from+i*9+6,60,3,"dark thin")); }); }; leg("a",-110,20,"sun"); leg("b",110,S.n2/50,"acc");
       return {B,W:[{p:[[-320,0,56],[-156,0,56]],tone:"sun"},{p:[[-320,0,216],[-156,0,216]],tone:"sun"},...[-1,1].map(k=>({p:[[156,0,136+k*S.n2/50*4],[200,0,136+k*S.n2/50*4],[200,0,136+k*50],[320,0,136+k*50]],tone:"acc"}))],L:[{id:"in",x:-320,y:0,z:136,dy:0,text:"220 V",tone:"sun"},{id:"ou",x:320,y:0,z:136,dy:0,text:+v2(S).toFixed(0)+" V"}]}; }},
    {n:"고르기",k:"직접 해보기",h:"잃어버린 어댑터를 대신해요",legend:"기기에 ‘12V 1.5A, 가운데가 +’라고 적힌 예시예요.",
     b:`<p>공유기 어댑터를 잃어버렸어요. 바닥에는 <b>12V 1.5A</b>, 가운데가 +라고 적혀 있어요. 구멍 크기는 모두 맞아요.</p>`,
     c:S=>ctl(picks("어느 것을 꽂을까요?","ad",AD.map(a=>a[0]),S.ad))+`<p>${AD[S.ad][4]}</p>`,
     r:`전압은 같게, 전류는 같거나 크게, 극성은 같게. 이 세 가지를 라벨에서 확인해요.`,
     hud:S=>[["전압",AD[S.ad][1]===12?"맞아요":"높아요",AD[S.ad][1]!==12],["전류",AD[S.ad][2]>=1.5?"넉넉해요":"모자라요",AD[S.ad][2]<1.5],["극성",AD[S.ad][3]?"맞아요":"반대예요",!AD[S.ad][3]]],
     scene:S=>{ const a=AD[S.ad], ok=good(S), plus=a[3]; return {B:[bl("brick",-300,-55,0,140,110,70,"dark",`${a[1]}V ${a[2]}A`),tube("neck",-62,0,60,34,56,"dark"),tube("shell",-28,0,60,66,44,plus?"dark":"bad"),tube("pin",38,0,60,16,20,plus?"bad":"dark"),
         bl("dev",170,-80,0,150,160,56,ok?"acc":"","공유기"),bl("ant0",200,-70,56,10,10,90,"dark"),bl("ant1",280,-70,56,10,10,90,"dark"),...[0,1,2].map(i=>({...ring("led"+i,200+i*44,56,18,8,ok?"sun":S.ad===0?"":"bad"),y:40}))],
         W:[{p:[[-151,0,35],[-110,0,35],[-110,0,60],[-62,0,60]],tone:"solid"},{p:[[66,0,60],[158,0,60]],arrow:1,tone:ok?"acc":"bad"}],L:[{id:"pl",x:5,y:0,z:88,dy:-30,text:plus?"가운데 +":"가운데 −",tone:plus?"":"bad"},{id:"dv",x:245,y:0,z:146,dy:-34,text:ok?"잘 켜졌어요":S.ad===0?"꺼졌다 켜져요":"망가질 수 있어요",tone:ok?"ok":"bad"}]}; }}
  ]});
}

const REGUL=(()=>{
  const f2=v=>+v.toFixed(2), len=p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1],q[2]-p[i][2]),0);
  // 전선: on이면 알갱이가 흘러요. 길이가 달라도 빠르기가 비슷해요
  const wf=(p,on,tone="sun")=>({p,tone:"road",flow:on?{n:Math.max(1,Math.round(len(p)/85)),dur:Math.max(.7,len(p)/110),tone}:null});
  const drop=S=>Math.min(5,S.vin-2), RTH=[65,10], temp=S=>25+7*S.i*RTH[S.sink], dead=S=>temp(S)>150;
  // 손실을 단순하게 본 모형. 선형은 스스로 2µA, 스위칭은 0.2mW를 늘 써요
  const AMP=[1e-5,1e-4,1e-3,1e-2,.1,1], AMPT=["0.01 mA","0.1 mA","1 mA","10 mA","0.1 A","1 A"], VI=[3.7,12];
  const lin=(v,i)=>3.3*i/(v*(i+2e-6)), swi=i=>3.3*i/(3.3*i+2e-4+.12*i+.15*i*i);
  const FQ=[1e5,3e5,1e6], FT=["10만 번","30만 번","100만 번"], CP=[4.7,10,22,47], dI=S=>7*(5/12)/(FQ[S.fq]*1e-5), dV=S=>dI(S)/(8*FQ[S.fq]*CP[S.cp]*1e-6);
  // 삼각형 전류를 쌓아 만든 출렁임(한 주기에서 -.5~.5)
  const wave=memo((a,b)=>{ const D=5/12, n=360, T=30e-6*FQ[a], v=dV({fq:a,cp:b}); return seq(n,i=>{ const u=i/n*T%1, y=u<D?-.5*Math.sin(Math.PI*u/D):.5*Math.sin(Math.PI*(u-D)/(1-D)); return .5+y*v/.8; }); });
  const CASE=[["전지로 온도 센서",3.7,3.3,.01],["차에서 휴대폰 충전",12,5,2],["건전지 하나로 LED",1.5,3.3,.05],["작은 소리 회로",12,5,.05]], HOW=["선형","낮추기","높이기"];
  const watt=w=>w<.1?Math.round(w*1000)+" mW":f2(w)+" W", judge=(c,h)=>{ const [,a,b,i]=CASE[c], w=(a-b)*i; if(h===0) return a<b?["bad","선형은 남는 전압을 버릴 뿐이에요. 모자란 전압을 만들지 못해요."]:w>5?["bad",`열이 (${a} − ${b}) × ${i} = <b>${watt(w)}</b>나 나와요. 방열판이 아주 커야 해요.`]:c===3?["ok",`열은 ${watt(w)}뿐이고, 출렁임이 거의 없어 <b>소리가 깨끗해요.</b>`]:["ok",`버리는 열이 ${watt(w)}뿐이에요. 부품도 적어서 <b>이게 가장 간단해요.</b>`];
    if(h===1) return a<b?["bad","낮추기 회로는 들어온 전압보다 높게 만들지 못해요."]:c===1?["ok","남는 전압을 버리지 않고 옮겨 담아요. <b>이 일에 딱 맞아요.</b>"]:c===3?["busy","쓸 수는 있지만 출렁임이 소리에 섞일 수 있어요."]:["busy","쓸 수는 있지만 전압 차이가 작아서 얻는 게 적어요. 코일 자리만 차지해요."];
    return a<b?["ok","코일에 담았다가 얹어서 3.3 V로 올려요. <b>세 방법 중 이것만 할 수 있어요.</b>"]:["bad","지금은 낮춰야 해요. 높이기 회로는 들어온 전압보다 낮게 만들지 못해요."]; };
  const src=(x,y,t,o={})=>part("battery","src",x,y,{...o}), load=(x,y,o={})=>part("chip","load",x,y,{m:"sun",...o});
  const dio=(id,x,y,k)=>k==="y"?[{id,x:x-15,y:y-32,z:6,w:30,d:64,h:30,tone:"dark",...WHEEL},{id:id+"s",x:x-15,y:y-42,z:6,w:30,d:10,h:30,tone:"",...WHEEL}]:[{id,x:x-32,y:y-15,z:6,w:64,d:30,h:30,tone:"dark",axis:"x",p:circleP()},{id:id+"s",x:x+32,y:y-15,z:6,w:10,d:30,h:30,tone:"",axis:"x",p:circleP()}];
  return {id:"regulator",title:"전압을 지키는 회로",sub:"들어오는 전압이 출렁여도, 칩에는 늘 같은 전압을 줘요.",legend:SIM,key:"레귤레이터 LDO 7805 벅 부스트 컨버터 DC-DC 듀티 효율 리플",
    init:()=>({step:0,vin:12,i:.2,sink:0,d:42,t:0,ph:0,bd:26,amp:3,vi:1,fq:1,cp:1,cs:0,how:0}), enter:S=>{ S.t=0; S.ph=0; if(S.step===2) S.d=60; if(S.step===3) S.d=42; },
    acts:{run:(S,dt)=>{ S.t=(S.t+dt/9)%1; }},
    goals:[["전압을 지키는 까닭",0],["남는 전압을 열로 버리기",1],["켰다 껐다 해서 낮추고 높이기",3],["효율 견주기",5],["출렁임 줄이기",6],["알맞은 방식 고르기",7]],
    hud:S=>[()=>[["들어온 전압",S.vin+" V"],["나온 전압",f2(drop(S))+" V",1]],()=>[["버리는 열",f2(7*S.i)+" W"],["부품 온도",dead(S)?"150°C 넘음":Math.round(temp(S))+"°C",1]],()=>[["켜 둔 비율",S.d+"%"],["평균",f2(.12*S.d)+" V",1]],
      ()=>[["켜 둔 비율",S.d+"%"],["나온 전압",f2(.12*S.d)+" V",1]],()=>[["켜 둔 비율",S.bd+"%"],["나온 전압",f2(3.7/(1-S.bd/100))+" V",1]],()=>[["쓰는 전류",AMPT[S.amp]],["선형",Math.round(lin(VI[S.vi],AMP[S.amp])*100)+"%",lin(VI[S.vi],AMP[S.amp])>=swi(AMP[S.amp])],["스위칭",Math.round(swi(AMP[S.amp])*100)+"%",lin(VI[S.vi],AMP[S.amp])<swi(AMP[S.amp])]],
      ()=>[["코일 전류의 출렁임",f2(dI(S))+" A"],["전압 출렁임",dV(S)<.01?(dV(S)*1000).toFixed(1)+" mV":Math.round(dV(S)*1000)+" mV",1]],()=>[["들어온 전압",CASE[S.cs][1]+" V"],["필요한 전압",CASE[S.cs][2]+" V"],["전류",CASE[S.cs][3]+" A"]]][S.step](),
    steps:[
      {n:"지키기",k:"직접 해보기",h:"수도꼭지처럼 알아서 조여요",legend:"여유 전압이 2 V 필요한 5 V 부품의 예시예요.",
       b:`<p>전지는 쓸수록 전압이 내려가요. 그런데 칩은 정해진 전압을 좋아해요. 사이에서 출력을 5 V로 지키는 부품이 <b>레귤레이터</b>예요.</p>`,
       c:S=>ctl(range("들어오는 전압","vin",S.vin,5,12,.5,S.vin+" V","5 V","12 V"))+`<p>${S.vin>=7?`${S.vin} V가 들어와도 나오는 건 <b>5 V</b>예요. 남는 ${f2(S.vin-5)} V는 부품이 떠맡아요.`:`여유가 2 V보다 적어서 더는 못 지켜요. <b>${f2(drop(S))} V</b>로 같이 내려가요.`}</p>`,
       r:`꼭 필요한 이 여유를 드롭아웃 전압이라고 해요. 0.1~0.3 V만 있어도 되는 LDO라는 종류도 많이 써요.`,
       scene:S=>{ const a=src(-230,60,0,{q:(S.vin-5)/7}), g=part("tr","reg",-40,60,{tab:1,text:"5V",fs:20,w:78,d:52,h:108}), l=load(160,60,{m:drop(S)>=4.7?"sun":"off"}), n=15; return {B:[part("circuit4Graph","gr",40,-170,{rows:[[seq(n,i=>(5+i/2)/13),"sun","들어온 전압"],[seq(n,i=>Math.min(5,3+i/2)/13),"ok","나온 전압"]],at:(S.vin-5)/7,cap:"들어온 전압 5 → 12 V"}),a,g,l],L:[under(a,S.vin+" V",{tone:"sun"}),under(g,"레귤레이터"),under(l,f2(drop(S))+" V",{tone:drop(S)>=5?"ok":"bad"})],W:[wf(link(a,g).p,1),wf(link(g,l).p,1)]}; }},
      {n:"열로 버리기",k:"직접 해보기",h:"남는 전압은 열이 돼요",legend:"방열판이 없으면 1 W에 65°C, 있으면 10°C 오른다고 계산했어요.",
       b:`<p>12 V에서 5 V를 만들어요. 남는 7 V를 부품이 막고 서 있어서 <b>7 V × 전류</b>만큼 뜨거워져요. 이걸 선형 방식이라고 해요.</p>`,
       c:S=>ctl(range("쓰는 전류","i",S.i,.1,1,.1,S.i+" A","0.1 A","1 A")+picks("방열판","sink",["없음","붙이기"],S.sink))+`<p>7 × ${S.i} = <b>${f2(7*S.i)} W</b>가 열이에요. ${dead(S)?"150°C를 넘어서 안전장치가 <b>스스로 꺼요.</b>":temp(S)>85?"손을 대면 데일 만큼 뜨거워요.":"이 정도는 버텨요."}</p>`,
       r:`효율은 5 ÷ 12 = 42%예요. 전류가 얼마든, 절반 넘게 열로 나가요.`,
       scene:S=>{ const h=dead(S)?"off":temp(S)>85?"bad":temp(S)>55?"sun":"navy", B=[part("tr","reg",-150,20,{tab:1,text:"5V",fs:26,w:110,d:66,h:150,m:h})]; if(S.sink) seq(6,i=>B.push(part("bar","fin"+i,-198+i*19,-62,{w:9,d:90,h:140,m:"steel",delay:i*30}))); const u=part("bar","use",70,30,{h:Math.max(4,5*S.i*20),m:"acc",grow:1}), q=part("bar","heat",210,30,{h:Math.max(4,7*S.i*20),m:"bad",grow:1}); B.push(u,q);
         return {B,L:[under(B[0],dead(S)?"스스로 꺼짐":Math.round(temp(S))+"°C",{tone:temp(S)>85?"bad":"sun"}),above(u,`기기 ${f2(5*S.i)} W`),above(q,`열 ${f2(7*S.i)} W`,{tone:"bad"})],V:[[210,30,170],[-150,-100,190]]}; }},
      {n:"켰다 껐다",k:"직접 해보기",h:"막지 말고 끊어서 보내요",
       b:`<p>이번에는 스위치를 완전히 켜거나 완전히 꺼요. 켜졌을 때는 막는 전압이, 꺼졌을 때는 전류가 거의 없어서 <b>열이 적어요.</b></p>`,
       c:S=>ctl(range("켜 두는 비율","d",S.d,10,90,5,S.d+"%","잠깐","오래")+playBtn("run","천천히 보기",16))+`<p>12 V × ${S.d}% = 평균 <b>${f2(.12*S.d)} V</b>. 하지만 칩에는 12 V와 0 V가 번갈아 닿아요. 이대로는 못 써요.</p>`,
       r:`실제로는 1초에 수만 번에서 수백만 번 켰다 꺼요. 이걸 고르게 펴 줄 부품이 다음 단계에 나와요.`,
       scene:S=>{ const on=S.t*4%1<S.d/100, a=src(-230,80), w=part("sw","sw",-60,80,{on,w:120,d:56,h:62}), l=load(140,80,{m:on?"bad":"off"}), n=241; return {B:[part("circuit4Graph","gr",40,-165,{rows:[[seq(n,i=>(i/(n-1)*4%1)<S.d/100&&i<n-1?.92:0),"sun","스위치 뒤 전압"],[[S.d/100*.92,S.d/100*.92],"ok","평균"]],at:S.t,cap:"시간"}),a,w,l],L:[under(a,"12 V"),under(w,on?"켜짐":"꺼짐",{tone:on?"ok":"mute"}),under(l,on?"12 V":"0 V",{tone:on?"bad":"mute"})],W:[wf(link(a,w).p,on),wf(link(w,l).p,on)]}; }},
      {n:"낮추기",k:"직접 해보기",h:"코일에 담았다가 이어서 내줘요",legend:"손실이 없다고 본 계산이에요. 알갱이는 전류의 방향이에요.",
       b:`<p>코일은 전류가 갑자기 끊기는 걸 싫어해요. 켜졌을 때 에너지를 담고, 꺼지면 <b>담은 것을 내주며</b> 전류를 이어 가요. 콘덴서가 남은 출렁임을 펴요.</p>`,
       c:S=>ctl(picks("지금 스위치는","ph",["켜짐: 담기","꺼짐: 내주기"],S.ph)+range("켜 두는 비율","d",S.d,10,90,1,S.d+"%","10%","90%"))+`<p>${S.ph?"전원이 끊겨도 코일이 밀어 줘서, 전류가 다이오드로 한 바퀴 돌아요.":"전원의 전류가 코일을 지나 칩으로 가요."} 12 V × ${S.d}% = <b>${f2(.12*S.d)} V</b></p>`,
       r:`벅(buck) 컨버터라고 해요. 다이오드 자리에 모스펫을 하나 더 넣으면 손실이 더 줄어요.`,
       scene:S=>{ const on=!S.ph, y=-40, r=130, a=src(-310,y), w=part("sw","sw",-190,y,{on}), c=part("coil","coil",10,y,{on:1}), k=part("cap","cap",150,y,{q:S.d/100}), l=load(290,y), nx=-105; return {B:[a,w,c,k,...dio("dio",nx,45,"y"),l],L:[above(a,"12 V"),above(w,on?"켜짐":"꺼짐",{tone:on?"ok":"mute"}),above(c,on?"담는 중":"내주는 중",{tone:"sun",dy:-30}),above(k,"콘덴서",{tone:"mute"}),above(l,f2(.12*S.d)+" V",{tone:"ok"}),{id:"dl",x:nx,y:r,z:0,dy:26,text:"다이오드",tone:"mute"}],
         W:[wf([[-275,y,2],[-245,y,2]],on),wf([[-135,y,2],[nx,y,2]],on),wf([[nx,y,2],[-70,y,2]],1,on?"sun":"acc"),wf([[90,y,2],[116,y,2]],1,on?"sun":"acc"),wf([[184,y,2],[240,y,2]],1,on?"sun":"acc"),wf([[290,y+52,2],[290,r,2],[nx,r,2]],1,on?"sun":"acc"),wf([[nx,r,2],[-310,r,2],[-310,y+34,2]],on),wf([[nx,r,2],[nx,82,2]],!on,"acc"),wf([[nx,0,2],[nx,y,2]],!on,"acc"),wf([[150,y+36,2],[150,r,2]],0)]}; }},
      {n:"높이기",k:"직접 해보기",h:"담은 것을 얹어서 더 높여요",legend:"손실이 없다고 본 계산이에요. 5 W를 쓰는 예시예요.",
       b:`<p>코일을 전원 바로 뒤에 두고 순서를 바꿔요. 켜졌을 때 코일에 담고, 꺼지는 순간 <b>전지 전압 위에 코일의 전압을 얹어요.</b></p>`,
       c:S=>{ const v=3.7/(1-S.bd/100); return ctl(picks("지금 스위치는","ph",["켜짐: 담기","꺼짐: 얹기"],S.ph)+range("켜 두는 비율","bd",S.bd,0,80,2,S.bd+"%","0%","80%"))+`<p>3.7 ÷ (1 − ${(S.bd/100).toFixed(2)}) = <b>${f2(v)} V</b>. ${S.bd?`공짜는 아니에요. 5 W면 전지에서는 ${f2(5/3.7)} A가 나가는데 출력은 ${f2(5/v)} A예요.`:"켜지 않으면 전지 전압 그대로예요."}</p>`; },
       r:`부스트(boost) 컨버터예요. 보조 배터리가 3.7 V 전지로 5 V를 내보낼 때 써요.`,
       scene:S=>{ const on=!S.ph, y=-60, r=170, a=src(-320,y), c=part("coil","coil",-175,y,{on:1}), nx=-45, m=part("tr","mos",nx,70,{on,text:"MOS",w:62,d:44,h:84}), k=part("cap","cap",150,y,{q:Math.min(1,3.7/(1-S.bd/100)/18.5)}), l=load(290,y); return {B:[a,c,m,...dio("dio",52,y),k,l],L:[above(a,"3.7 V"),above(c,on?"담는 중":"얹는 중",{tone:"sun",dy:-30}),{id:"ml",x:nx,y:r,z:0,dy:26,text:on?"스위치 켜짐":"스위치 꺼짐",tone:on?"ok":"mute"},above(k,"콘덴서",{tone:"mute"}),above(l,f2(3.7/(1-S.bd/100))+" V",{tone:"ok"})],
         W:[wf([[-285,y,2],[-252,y,2]],1),wf([[-98,y,2],[nx,y,2]],1),wf([[nx,y,2],[nx,42,2]],on),wf([[nx,98,2],[nx,r,2]],on),wf([[nx,r,2],[-320,r,2],[-320,y+34,2]],1),wf([[nx,y,2],[12,y,2]],!on,"acc"),wf([[102,y,2],[116,y,2]],!on,"acc"),wf([[184,y,2],[240,y,2]],1,"acc"),wf([[290,y+52,2],[290,r,2],[150,r,2]],1,"acc"),wf([[150,r,2],[nx,r,2]],!on,"acc"),wf([[150,r,2],[150,y+36,2]],on,"acc")]}; }},
      {n:"효율 견주기",k:"직접 해보기",h:"늘 이기는 방식은 없어요",legend:"3.3 V를 만들 때예요. 손실을 단순하게 본 모형으로 계산했어요.",
       b:`<p>스위칭은 켰다 껐다 하는 일 자체에도 전기가 조금 들어요. 그래서 <b>아주 적게 쓸 때</b>는 이야기가 달라져요.</p>`,
       c:S=>{ const a=lin(VI[S.vi],AMP[S.amp]), b=swi(AMP[S.amp]); return ctl(picks("들어오는 전압","vi",["3.7 V","12 V"],S.vi)+range("쓰는 전류","amp",S.amp,0,5,1,AMPT[S.amp],"0.01 mA","1 A"))+`<p>${Math.abs(a-b)<.045?"둘이 거의 비슷해요. 이럴 땐 부품이 적은 선형이 편해요.":a>b?"지금은 <b>선형</b>이 더 나아요. 스위칭은 스스로 쓰는 전기가 아까워요.":"지금은 <b>스위칭</b>이 더 나아요."} 선형은 3.3 ÷ ${VI[S.vi]}인 ${Math.round(330/VI[S.vi])}%를 넘지 못해요.</p>`; },
       r:`요즘 칩은 한가하면 스위칭을 띄엄띄엄 해서, 적게 쓸 때의 효율도 높여요.`,
       scene:S=>{ const e=[lin(VI[S.vi],AMP[S.amp]),swi(AMP[S.amp])], n=41, at=i=>Math.pow(10,-5+5*i/(n-1)), t=part("tr","reg",-200,90,{tab:1,text:"선형",fs:18,w:78,d:52,h:108}), c=part("coil","coil",60,90,{on:1}), a=part("bar","b0",-90,90,{h:Math.max(4,e[0]*130),m:"sun",grow:1,w:52,d:52}), b=part("bar","b1",205,90,{h:Math.max(4,e[1]*130),m:"acc",grow:1,w:52,d:52}); return {B:[part("circuit4Graph","gr",10,-190,{rows:[[seq(n,i=>lin(VI[S.vi],at(i))),"sun","선형 효율"],[seq(n,i=>swi(at(i))),"acc","스위칭 효율"]],at:S.amp/5,cap:"전류 0.01 mA → 1 A"}),t,a,c,b],L:[under(t,"선형"),under(c,"스위칭"),above(a,Math.round(e[0]*100)+"%",{tone:e[0]>=e[1]?"ok":"mute"}),above(b,Math.round(e[1]*100)+"%",{tone:e[1]>e[0]?"ok":"mute"})],V:[[205,90,150]]}; }},
      {n:"출렁임",k:"직접 해보기",h:"빨리 끊고, 많이 담아요",legend:"12 V를 5 V로, 코일은 10 µH예요. 콘덴서 속 저항은 뺐어요.",
       b:`<p>출력에는 잔물결이 남아요. <b>리플</b>이라고 해요. 더 자주 끊거나 콘덴서를 키우면 줄어요. 50 mV 아래로 낮춰 보세요.</p>`,
       c:S=>{ const v=dV(S)*1000; return ctl(range("1초에 끊는 횟수","fq",S.fq,0,2,1,FT[S.fq],"10만","100만")+range("콘덴서","cp",S.cp,0,3,1,CP[S.cp]+" µF","4.7","47"))+`<p>위아래로 <b>${v<10?v.toFixed(1):Math.round(v)} mV</b> 출렁여요. ${v<50?"5 V의 1%도 안 돼요. 좋아요!":v<200?"조금만 더 줄여 봐요.":"칩이 잘못 움직일 수 있어요."}</p>`; },
       r:`자주 끊으면 코일과 콘덴서가 작아져요. 대신 끊을 때마다 생기는 손실이 늘어서, 알맞은 곳을 골라요.`,
       scene:S=>{ const k=.7+S.cp*.18, ok=dV(S)<.05, c=part("coil","coil",-170,95,{on:1}), q=part("cap","cap",20,95,{w:64*k,d:64*k,h:110*k}), m=part("ic","ic",190,95,{icon:"loop"}); return {B:[part("circuit4Graph","gr",10,-175,{w:200,d:200,h:200,rows:[[wave(S.fq,S.cp),ok?"ok":"bad","나온 전압"]],lim:[[.5+.025/.8,"mute"],[.5-.025/.8,"mute"]],cap:"0.00003초 동안"}),c,q,m],L:[under(c,"코일"),under(q,CP[S.cp]+" µF",{tone:"sun"}),under(m,FT[S.fq],{tone:"sun"})],W:[wf(link(c,q).p,1),wf(link(m,q).p,0)]}; }},
      {n:"고르기",k:"직접 해보기",h:"무엇을 고를까요?",legend:EX,
       b:`<p>만들 것을 고르고, 어울리는 방식을 찾아보세요. <b>전압 차이</b>와 <b>전류</b>를 먼저 보면 돼요.</p>`,
       c:S=>ctl(picks("만들 것","cs",CASE.map(c=>c[0]),S.cs)+GAP+picks("방식","how",HOW,S.how))+`<p>${judge(S.cs,S.how)[1]}</p>`,
       r:`둘을 이어 쓰기도 해요. 스위칭으로 크게 낮추고, 선형으로 마지막 잔물결을 지워요.`,
       scene:S=>{ const [st]=judge(S.cs,S.how), c=CASE[S.cs], a=S.cs===1||S.cs===3?part("circuit4Charger","src",-240,0,{text:"12V",m:"navy"}):src(-240,0,0,{h:S.cs===2?80:96,q:1}), g=S.how===0?part("tr","rg0",-20,0,{tab:1,text:c[2]+"V",fs:20,w:88,d:58,h:120}):part("coil","coil",-20,0,{on:1,w:170,d:68,h:68}), l=S.cs===1?part("phone","ld1",210,0,{icon:"bolt",w:62,d:34,h:112}):S.cs===3?part("speaker","ld3",210,0,{on:st==="ok"}):S.cs===2?part("led","ld2",210,0,{c:"white",b:st==="ok"?1:0,w:70,d:70,h:126}):load(210,0,{icon:"eye"});
         return {B:[a,g,l],L:[under(a,c[1]+" V"),above(g,HOW[S.how],{tone:"sun"}),above(l,{ok:"잘 맞아요",busy:"쓸 수는 있어요",bad:"안 맞아요"}[st],{tone:{ok:"ok",busy:"sun",bad:"bad"}[st]}),under(l,c[2]+" V")],W:[wf(link(a,g).p,st!=="bad"),{...wf(link(g,l).p,st!=="bad"),...(st==="bad"?{tone:"cut"}:{})}]}; }}
    ]};
})();

const BATT=(()=>{
  const f1=v=>+v.toFixed(1), len=p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1],q[2]-p[i][2]),0);
  const wf=(p,on,tone="sun")=>({p,tone:"road",flow:on?{n:Math.max(1,Math.round(len(p)/85)),dur:Math.max(.7,len(p)/110),tone}:null});
  const span=h=>h<1?Math.round(h*60)+"분":h<48?f1(h)+"시간":h<24*60?Math.round(h/24)+"일":h<24*730?Math.round(h/730)+"개월":h<87600?f1(h/8760)+"년":"10년 넘게";
  const KIND=[["AAA",800,44,82],["AA",2000,56,100],["단1",8000,88,122]], hrs=S=>KIND[S.kd][1]/S.ma;
  const BANK=[5000,10000,20000], wh=S=>BANK[S.bk]*3.7/1000, times=S=>wh(S)*.85/(S.ph*3.85/1000);
  const ARR=[[4,1],[2,2],[1,4]], HOWA=["한 줄로 4개","둘씩 두 줄","나란히 4개"];
  // 가끔 깨어나는 온도계: 1초 동안 20mA, AA 전지 2,000mAh, 저절로 새는 몫 1년에 2%
  const GAPS=[10,60,600,3600], GT=["10초","1분","10분","1시간"], REST=[[.005,"깊은 잠 0.005 mA"],[5,"그냥 켜 둠 5 mA"]], day=S=>[20*24/GAPS[S.gp],REST[S.rs][0]*24,2000*.02/365];
  // 쉬고 있는 리튬 이온 전지의 전압(어림 표)
  const TB=[[0,3],[5,3.45],[10,3.68],[20,3.74],[30,3.77],[40,3.79],[50,3.82],[60,3.87],[70,3.92],[80,3.98],[90,4.06],[100,4.2]];
  const look=(x,a,b)=>{ const i=Math.max(1,TB.findIndex(r=>r[a]>=x)), k=TB.findIndex(r=>r[a]>=x)<0?TB.length-1:i, [p,q]=[TB[k-1],TB[k]]; return Math.max(0,Math.min(b?9:100,p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a]))); };
  const ocv=s=>look(s,0,1), guess=v=>look(v,1,0), seen=S=>ocv(S.soc)-(S.use?.1:0);
  const res=t=>.1*Math.exp(.04*(25-t)), left=t=>100-guess(3.4+res(t));
  const SAFE=[["보통","3.8 V",1,"모든 값이 정해진 범위 안이에요. 길을 <b>열어 둬요.</b>",""],["너무 채움","4.35 V",0,"4.3 V쯤을 넘기면 속에서 금속이 자라거나 가스가 생길 수 있어요. <b>충전을 끊어요.</b>","전압"],["너무 비움","2.4 V",0,"지나치게 비우면 속이 상해요. 남은 전기를 지키려고 <b>쓰는 길을 끊어요.</b>","전압"],["합선","40 A",0,"선끼리 닿아 전류가 확 뛰었어요. 1초도 안 되는 짧은 순간에 <b>끊어요.</b>","전류"],["너무 뜨거움","70°C",0,"뜨거우면 충전도 방전도 위험해요. 식을 때까지 <b>멈춰요.</b>","온도"]];
  // 버튼 전지 220mAh, 한 번 누르면 10mA를 0.1초, 저절로 새는 몫 1년에 1%
  const SLP=[1,5,50], coin=(k,n)=>220/(SLP[k]*.024+n*10*.1/3600+220*.01/365)*24;
  const cell=(id,x,y,o={})=>part("battery",id,x,y,o), plug=(x,y,o={})=>part("chip","load",x,y,{m:"sun",...o});
  return {id:"battery",title:"전지로 얼마나 버틸까",sub:"용량을 전류로 나누면, 며칠 갈지 미리 알 수 있어요.",legend:SIM,key:"mAh Wh 보조 배터리 직렬 병렬 평균 전류 대기 전류 BMS 보호 회로 CR2032",
    init:()=>({step:0,kd:1,ma:200,bk:1,ph:5000,ar:0,gp:1,rs:0,soc:50,use:1,cold:-10,sf:0,sl:1,pr:50}),
    goals:[["용량으로 시간 구하기",0],["Wh로 견주기",1],["전지 묶는 방법",2],["평균 전류 줄이기",3],["남은 양과 추위",4],["보호 회로",6],["버튼 전지로 몇 년",7]],
    hud:S=>[()=>[["용량",num(KIND[S.kd][1])+" mAh"],["버티는 시간",span(hrs(S)),1]],()=>[["보조 배터리",f1(wh(S))+" Wh"],["휴대폰 충전",f1(times(S))+"번",1]],()=>{ const [s,p]=ARR[S.ar]; return [["전압",f1(1.2*s)+" V",1],["용량",num(2000*p)+" mAh"],["에너지","9.6 Wh"]]; },()=>[["평균 전류",(v=>v<1?Math.round(v*1000)+" µA":f1(v)+" mA")(day(S).reduce((a,b)=>a+b)/24)],["버티는 시간",span(2000/day(S).reduce((a,b)=>a+b)*24),1]],
      ()=>[["잰 전압",seen(S).toFixed(2)+" V"],["전압으로 짐작",Math.round(guess(seen(S)))+"%",1],["진짜 남은 양",S.soc+"%"]],()=>[["온도",S.cold+"°C"],["속 저항",res(S.cold).toFixed(2)+" Ω"],["꺼낼 수 있는 양",Math.round(left(S.cold))+"%",1]],()=>[["지금 값",SAFE[S.sf][1]],["길",SAFE[S.sf][2]?"열림":"끊음",1]],()=>[["하루에 누르기",S.pr+"번"],["버티는 시간",span(coin(S.sl,S.pr)),1]]][S.step](),
    steps:[
      {n:"용량",k:"직접 해보기",h:"용량을 전류로 나눠요",legend:"충전해서 쓰는 니켈 수소 전지의 어림값이에요.",
       b:`<p>전지에는 <b>mAh</b>가 적혀 있어요. 2,000 mAh면 2,000 mA를 1시간, 또는 200 mA를 10시간 쓸 수 있다는 뜻이에요.</p>`,
       c:S=>ctl(picks("전지","kd",KIND.map(k=>k[0]),S.kd)+range("쓰는 전류","ma",S.ma,20,1000,20,S.ma+" mA","작은 불빛","큰 불빛"))+`<p>${num(KIND[S.kd][1])} ÷ ${S.ma} = <b>${span(hrs(S))}</b>${hrs(S)>=48?` (${num(hrs(S))}시간)`:""} 버텨요. ${S.ma>=600?"밝은 만큼 빨리 닳아요.":"전류를 반으로 줄이면 두 배 오래가요."}</p>`,
       r:`적힌 용량은 천천히 쓸 때 잰 값이에요. 한꺼번에 많이 꺼내면 그보다 적게 나와요.`,
       scene:S=>{ const [,,w,h]=KIND[S.kd], a=cell("c0",-200,0,{w,d:w,h}), b=part("bulb","bulb",20,0,{b:.12+S.ma/1000*.88,w:88,d:88,h:146}), k=part("clock","ck",220,0,{t:Math.min(.98,Math.max(.03,Math.log10(1+hrs(S))/2.7)),w:104,d:104,h:124}); return {B:[a,b,k],L:[under(a,num(KIND[S.kd][1])+" mAh",{tone:"sun"}),under(b,S.ma+" mA"),under(k,span(hrs(S)))],W:[wf(link(a,b).p,1)],V:[[-200,0,150]]}; }},
      {n:"보조 배터리",k:"직접 해보기",h:"숫자만큼 안 채워지는 까닭",legend:"전압을 바꾸고 옮기며 15%를 잃는다고 보고 계산했어요.",
       b:`<p>mAh는 전압이 같을 때만 견줄 수 있어요. 전압까지 곱한 <b>Wh</b>가 진짜 에너지예요. 전지 속은 3.7 V쯤이에요.</p>`,
       c:S=>ctl(picks("보조 배터리 (mAh)","bk",BANK.map(num),S.bk)+range("휴대폰 전지","ph",S.ph,3000,6000,500,num(S.ph)+" mAh","3,000","6,000"))+`<p>${num(BANK[S.bk])} × 3.7 V = ${f1(wh(S))} Wh. 15%를 잃고 휴대폰을 <b>${f1(times(S))}번</b> 채워요.</p>`,
       r:`비행기에 들고 탈 때도 Wh로 따져요. 100 Wh까지는 대개 괜찮지만, 꼭 항공사 규정을 확인해요.`,
       scene:S=>{ const n=Math.ceil(times(S)-.005), a=part("circuit4Charger","bank",-240,0,{m:"navy",text:f1(wh(S))+"Wh",w:88+S.bk*10,d:48,h:104+S.bk*18,fs:19}), v=seq(n,i=>part("phone","p"+i,-50+(i%3)*105,n>3?-60+Math.floor(i/3)*140:20,{text:Math.round(Math.min(1,times(S)-i)*100)+"%",fs:16,w:54,d:28,h:96,st:times(S)-i>=1?"ok":"bad",delay:i*70})); return {B:[a,...v],L:[above(a,num(BANK[S.bk])+" mAh",{tone:"sun"}),{id:"t",x:55,y:n>3?80:20,z:0,dy:n>3?96:100,text:`${f1(times(S))}번 충전`,tone:"ok"}],W:[wf([[-180,20,2],[-90,20,2]],1)],V:[[200,100,0],[160,-80,100]]}; }},
      {n:"묶기",k:"직접 해보기",h:"네 개를 어떻게 묶을까요?",legend:"1.2 V 2,000 mAh 전지 네 개로 3 W를 쓰는 예시예요.",
       b:`<p>한 줄로 이으면 <b>전압</b>이, 나란히 이으면 <b>용량</b>이 늘어요. 그럼 어느 쪽이 더 오래갈까요?</p>`,
       c:S=>{ const [s,p]=ARR[S.ar]; return ctl(picks("묶는 방법","ar",HOWA,S.ar))+`<p>${f1(1.2*s)} V × ${2*p} Ah = 9.6 Wh예요. 3 W를 쓰면 ${f1(3/(1.2*s))} A가 흘러서 <b>3.2시간</b> 가요. ${["전류가 작아서 선에서 잃는 열이 적어요.","전압과 전류를 반반 나눴어요.","전류가 커서 굵은 선이 필요해요."][S.ar]}</p>`; },
       r:`모양을 바꿔도 에너지는 같아요. 새것과 헌것을 섞으면 약한 전지가 먼저 상하니, 같은 전지끼리 묶어요.`,
       scene:S=>{ const [s,p]=ARR[S.ar], B=[], W=[], x0=-90-(s-1)*46, y0=-(p-1)*48; for(let j=0;j<p;j++) for(let i=0;i<s;i++) B.push(cell("c"+(j*s+i),x0+i*92,y0+j*96,{w:50,d:50,h:86})); const l=plug(230,0), xe=x0+(s-1)*92, xr=100, xl=x0-70; for(let j=0;j<p;j++){ const y=y0+j*96; for(let i=1;i<s;i++) W.push(wf([[x0+(i-1)*92+32,y,2],[x0+i*92-32,y,2]],1)); W.push(wf([[xe+32,y,2],[xr,y,2],[xr,0,2]],1),{p:[[x0-32,y,2],[xl,y,2]],tone:"road"}); } W.push(wf([[xr,0,2],[176,0,2]],1),{p:[[230,54,2],[230,210,2],[xl,210,2],[xl,y0,2]],tone:"road"});
         return {B:[...B,l],L:[{id:"v",x:x0+(s-1)*46,y:y0+(p-1)*96,z:0,dy:66,text:`${f1(1.2*s)} V · ${num(2000*p)} mAh`,tone:"sun"},above(l,"3 W 기기"),under(l,"3.2시간",{tone:"ok",dy:86})],W}; }},
      {n:"잠자는 기기",k:"직접 해보기",h:"깨어 있는 시간은 아주 짧아요",legend:"깨어나면 1초 동안 20 mA를 쓰는 온도계의 예시 계산이에요.",
       b:`<p>벽에 붙인 온도계는 대부분 <b>잠을 자요.</b> 가끔 깨어나 온도를 보내요. 그래서 시간으로 나눈 평균 전류를 봐야 해요.</p>`,
       c:S=>{ const d=day(S), t=d.reduce((a,b)=>a+b); return ctl(range("깨어나는 간격","gp",S.gp,0,3,1,GT[S.gp],"자주","가끔")+picks("쉴 때","rs",REST.map(r=>r[1]),S.rs))+`<p>AA 전지로 <b>${span(2000/t*24)}</b> 가요. ${S.rs?"쉴 때 쓰는 5 mA가 더 많이 먹어요. 띄엄띄엄 깨워도 별로 늘지 않아요.":d[0]/t>.8?"깨어나는 일이 거의 다 써요. 간격을 늘려 보세요.":d[0]/t>.5?"이제 잠자는 몫도 눈에 띄어요.":"이제는 새는 몫과 잠자는 몫이 절반을 넘어요."}</p>`; },
       r:`칩에는 여러 깊이의 잠이 있어요. 깨어나서 할 일을 모아 한 번에 빨리 끝내는 것도 큰 도움이 돼요.`,
       scene:S=>{ const d=day(S), t=d.reduce((a,b)=>a+b), a=cell("c0",-290,0,{q:.9}), c=part("ic","mcu",-150,0,{icon:"clock"}), B=d.map((v,i)=>part("bar","b"+i,10+i*150,0,{h:Math.max(4,v/t*170),m:["sun","acc","steel"][i],grow:1,w:62,d:62})); return {B:[a,c,...B],L:[under(a,"AA"),above(c,"온도계",{tone:"mute"}),...B.map((b,i)=>above(b,`${["깨어","잠","샘"][i]} ${pct(d[i]/t)}`,{tone:d[i]/t>.5?"sun":"mute"}))],W:[wf(link(a,c).p,1)],V:[[10,0,200],[310,0,30]]}; }},
      {n:"남은 양",k:"직접 해보기",h:"전압만 보면 속아요",legend:"쉬고 있는 리튬 이온 전지의 어림 표로 계산했어요.",
       b:`<p>전지는 닳을수록 전압이 내려가요. 하지만 <b>가운데가 평평해서</b> 조금만 달라져도 짐작이 크게 빗나가요.</p>`,
       c:S=>{ const g=Math.round(guess(seen(S))), e=S.soc-g; return ctl(range("진짜 남은 양","soc",S.soc,0,100,5,S.soc+"%","0%","100%")+picks("재는 때","use",["쉴 때","1 A 쓰는 중"],S.use))+`<p>${!S.use?"쉴 때 재면 꽤 잘 맞아요.":`쓰는 동안에는 속 저항 때문에 0.1 V 낮게 보여요. <b>${g}%</b>로 짐작해서 ${e?`${e}%p나 낮게 봐요.`:"거의 맞아요."}`}</p>`; },
       r:`그래서 휴대폰은 드나든 전류를 하나하나 세어 더하는 방법을 함께 써요. 그래도 조금씩 어긋나서 가끔 바로잡아요.`,
       scene:S=>{ const g=guess(seen(S)), a=cell("c0",-220,90,{q:S.soc/100,w:64,d:64,h:110}), m=part("meter","mt",-60,90,{text:seen(S).toFixed(2)+"V",dial:.3}), p=part("phone","ph",110,90,{text:Math.round(g)+"%",fs:19,w:60,d:30,h:104,st:Math.abs(g-S.soc)>15?"bad":"ok"}); return {B:[part("circuit4Graph","gr",20,-175,{w:190,d:190,h:200,rows:[[seq(51,i=>(ocv(i*2)-2.9)/1.35),"ok","쉴 때 전압"],[seq(51,i=>(ocv(i*2)-(S.use?.1:0)-2.9)/1.35),"sun","잰 전압"]],at:S.soc/100,cap:"남은 양 0 → 100%"}),a,m,p],L:[under(a,`진짜 ${S.soc}%`,{tone:"ok"}),under(m,"잰 전압"),under(p,"화면에 뜨는 양",{tone:Math.abs(g-S.soc)>15?"bad":"mute"})],W:[wf(link(a,m).p,0),wf(link(m,p).p,0)]}; }},
      {n:"추위",k:"직접 해보기",h:"겨울에는 왜 갑자기 꺼질까요?",legend:"추울수록 속 저항이 커진다고 본 간단한 모형이에요. 1 A를 쓰고 3.4 V에서 꺼져요.",
       b:`<p>추우면 전지 속 물질이 굼떠져서 <b>속 저항</b>이 커져요. 남은 양이 있어도 전압이 먼저 뚝 떨어져서 기기가 꺼져요.</p>`,
       c:S=>ctl(range("온도","cold",S.cold,-20,30,5,S.cold+"°C","−20°C","30°C"))+`<p>전류 때문에 ${res(S.cold).toFixed(2)} V를 잃어요. 가득 찬 전지에서 <b>${Math.round(left(S.cold))}%</b>만 쓰고 꺼져요. ${S.cold<=-15?"절반도 못 쓰고 꺼지네요.":S.cold<-5?"꽤 많이 남기고 꺼져요.":S.cold<15?"조금 덜 나와요.":"거의 다 꺼내 써요."}</p>`,
       r:`따뜻해지면 대부분 되돌아와요. 단, 리튬 전지는 0°C 아래에서 충전하면 상해요. 녹인 다음에 충전해요.`,
       scene:S=>{ const L=left(S.cold), v=t=>seq(51,i=>(ocv(100-i*2)-res(t)-2.7)/1.55), a=cell("c0",-200,90,{q:1-L/100,m:S.cold<0?"steel":"navy",w:64,d:64,h:110}), p=part("phone","ph",-40,90,{icon:S.cold<0?"x":"check",c:S.cold<0?"var(--bad)":"#3b8152",w:60,d:30,h:104}), b=part("bar","lf",120,90,{h:Math.max(4,L*1.3),m:L<60?"bad":"acc",grow:1,w:62,d:62}); return {B:[part("circuit4Graph","gr",20,-175,{w:190,d:190,h:200,rows:[[v(25),"mute","25°C"],[v(S.cold),"acc",S.cold+"°C"]],at:L/100,lim:[[(3.4-2.7)/1.55,"bad"]],cap:"쓴 양 0 → 100%"}),a,p,b],L:[under(a,"꺼졌을 때 남은 양",{tone:"mute"}),above(b,`쓴 양 ${Math.round(L)}%`,{tone:L<60?"bad":"ok"})],W:[wf(link(a,p).p,0)]}; }},
      {n:"지키는 회로",k:"직접 해보기",h:"위험해지면 길을 끊어요",legend:"끊는 값은 흔히 쓰는 어림이에요. 전지마다 달라요.",
       b:`<p>리튬 전지는 힘이 센 만큼 조심해야 해요. 그래서 전압, 전류, 온도를 지켜보다가 길을 끊는 <b>보호 회로</b>가 꼭 붙어요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","sf",SAFE.map(s=>s[0]),S.sf))+`<p>${SAFE[S.sf][3]}</p>`,
       r:`전지를 뜯거나 이 회로 없이 충전하면 불이 날 수 있어요. 부풀거나 뜨거운 전지는 쓰지 말고, 서비스 센터에 맡겨요.`,
       scene:S=>{ const [,v,ok,,w]=SAFE[S.sf], y=-30, a=cell("c0",-240,y,{q:S.sf===1?1:S.sf===2?0:.7,w:66,d:66,h:114}), c=part("ic","prot",-60,130,{icon:"shield",m:ok?"green":"bad",w:120,d:72}), t=part("tr","gate",-50,y,{on:ok,text:ok?"열림":"닫힘",fs:17,w:74,d:48,h:104}), l=S.sf===1?part("circuit4Charger","chg",170,y,{text:"충전기",fs:16}):part("phone","ph",170,y,{icon:S.sf===3?"bolt":"play",c:S.sf===3?"var(--bad)":"var(--acc)",w:62,d:32,h:110}); return {B:[a,t,c,l],L:[above(a,(w?w+" ":"")+v,{tone:ok?"ok":"bad"}),under(c,"지켜보는 칩"),above(t,"문 (모스펫)",{tone:"mute"}),above(l,ok?"잘 써요":"끊겼어요",{tone:ok?"ok":"bad"})],W:[wf(link(a,t).p,ok),{...link(t,l),tone:ok?"road":"cut",flow:ok?go2(1.4):null},{p:[[-240,y+44,2],[-240,130,2],[-130,130,2]],tone:"mute"},{p:[[-50,86,2],[-50,y+34,2]],tone:ok?"acc":"bad",arrow:1}]}; }},
      {n:"버튼 전지",k:"직접 해보기",h:"동전만 한 전지로 몇 년",legend:"220 mAh, 한 번 누르면 10 mA를 0.1초 쓰는 리모컨의 예시 계산이에요.",
       b:`<p>리모컨의 버튼 전지는 <b>220 mAh</b>쯤이에요. 누르는 시간보다 쉬는 시간이 훨씬 길어요.</p>`,
       c:S=>ctl(picks("쉴 때 전류","sl",SLP.map(v=>v+" µA"),S.sl)+range("하루에 누르기","pr",S.pr,0,300,10,S.pr+"번","0번","300번"))+`<p>누르는 데 하루 ${(S.pr*10*.1/3600).toFixed(2)} mAh, 쉬는 데 ${(SLP[S.sl]*.024).toFixed(2)} mAh. ${S.sl===2?"쉴 때 새는 전류가 너무 커서 <b>덜 눌러도 별 차이가 없어요.</b>":S.sl===1?"쉬는 몫이 누르는 몫보다 커요.":S.pr*1/3600>SLP[0]*.024?"이제는 누르는 몫이 더 커요. 덜 누르면 더 오래가요.":"아주 깊이 자서 몇 년을 거뜬히 버텨요."}</p>`,
       r:`버튼 전지를 삼키면 몇 시간 안에 크게 다칠 수 있어요. 아이 손에 닿지 않게 두고, 삼킨 것 같으면 바로 응급실로 가요.`,
       scene:S=>{ const c={id:"coin",x:-300,y:-55,z:0,w:110,d:110,h:18,tone:"",...CYL}, c2={id:"coin2",x:-289,y:-44,z:18,w:88,d:88,h:4,tone:"sun",...CYL,top:"+ 3V",ts:22}, i=part("ic","mcu",-80,0,{icon:"bell"}), y=SLP.map((_,k)=>coin(k,S.pr)/8760), B=y.map((v,k)=>part("bar","y"+k,70+k*100,0,{h:Math.max(4,Math.min(12,v)*14),m:k===S.sl?"sun":"steel",grow:1,w:58,d:58})); return {B:[c,c2,i,...B],L:[{id:"cn",x:-245,y:0,z:0,dy:76,text:"버튼 전지",tone:"mute"},above(i,"리모컨",{tone:"mute"}),...B.map((b,k)=>above(b,k===S.sl?`${SLP[k]} µA · ${span(y[k]*8760)}`:SLP[k]+" µA",{tone:k===S.sl?"sun":"mute"}))],W:[wf([[-182,0,2],[-146,0,2]],1)],V:[[70,0,190]]}; }}
    ]};
})();

const CHARGE=(()=>{
  const f1=v=>+v.toFixed(1), len=p=>p.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-p[i][0],q[1]-p[i][1],q[2]-p[i][2]),0);
  const wf=(p,on,tone="sun",sp=110)=>({p,tone:"road",flow:on?{n:Math.max(1,Math.round(len(p)/85)),dur:Math.max(.7,len(p)/sp),tone}:null});
  // 3,000mAh 전지, 속 저항 0.1Ω. 3A로 채우다가 4.2V에 닿으면 전압을 지키며 전류를 줄여요. 0.15A에서 멈춰요
  const TB=[[0,3],[5,3.45],[10,3.68],[20,3.74],[30,3.77],[40,3.79],[50,3.82],[60,3.87],[70,3.92],[80,3.98],[90,4.06],[100,4.2]];
  const ocv=s=>{ const k=Math.max(1,TB.findIndex(r=>r[0]>=s)), [p,q]=[TB[k-1],TB[k]]; return p[1]+(q[1]-p[1])*(s-p[0])/(q[0]-p[0]); };
  const run=(()=>{ let s=0, off=0; const out=[]; for(let t=0;t<=150*20;t++){ const o=ocv(Math.min(100,s)), i=off?0:Math.min(3,(4.2-o)/.1), v=o+i*.1; if(t%20===0) out.push({s,i,v}); if(i<.15) off=1; s+=(off?0:i)/3*100/60/20; } return out; })();
  const reach=p=>run.findIndex(r=>r.s>=p), endAt=run.findIndex(r=>r.i===0);
  const DEV=[["이어폰",5,.5],["휴대폰",9,2.2],["노트북",20,3]], VS=[5,9,15,20];
  const amp=S=>S.pw/VS[S.vv], loss=S=>amp(S)**2*.2;
  // 케이블: 한 가닥 1m의 저항. 기기는 전압이 4.5V 아래로 내려가지 않게 전류를 줄여요
  const CB=[["가는 선",.21,8],["보통 선",.084,14],["굵은 선",.033,22]], cr=S=>2*S.cl*CB[S.cb][1]+.05, ci=S=>Math.min(3,.5/cr(S)), cw=S=>ci(S)*(5-ci(S)*cr(S));
  const eta=S=>{ const k=.7/Math.pow(1+(S.gap/20)**2,1.5)*Math.exp(-((S.off/20)**2)), x=(k*30)**2; return x/(1+Math.sqrt(1+x))**2*.88; };
  const ENV=[["그냥",25,6],["두꺼운 케이스",25,9],["여름 햇볕",38,6]], heat=c=>{ const i=5*c; return i*i*.05+.2*i; }, hot=(c,e)=>ENV[e][1]+heat(c)*ENV[e][2], cap=e=>{ const w=(42-ENV[e][1])/ENV[e][2]; return (-.2+Math.sqrt(.04+.2*w))/.1/5; }, real=S=>Math.min(S.sp,cap(S.env));
  const lifeOf=p=>500*Math.pow(2,(4.2-ocv(p))/.1), r50=v=>num(Math.round(v/50)*50);
  const CH=[20,45,100], CW=[60,100], GW=[["휴대폰 27 W",27],["노트북 65 W",65]], least=S=>Math.min(CH[S.ch],CW[S.cw],GW[S.gd][1]);
  const chg=(x,y,o={})=>part("circuit4Charger","chg",x,y,o), phone=(x,y,o={})=>part("phone","dev",x,y,{icon:"bolt",w:62,d:32,h:112,...o});
  // 케이블: 양쪽 끝 단자와 둥근 선. x0에서 x1까지
  const cord=(x0,x1,y,k,tone)=>[{id:"plugA",x:x0,y:y-13,z:3,w:24,d:26,h:16,tone:"dark"},{id:"cable",x:x0+24,y:y-k/2,z:11-k/2,w:x1-x0-48,d:k,h:k,tone,axis:"x",p:circleP()},{id:"plugB",x:x1-24,y:y-13,z:3,w:24,d:26,h:16,tone:"dark"}];
  const SAY=S=>{ const [n,v,a]=DEV[S.gdv]; return [["","","꽂자마자 나오는 건 가장 낮은 <b>5 V</b>예요. 아직 서로를 몰라요."],["5, 9, 15, 20 V 돼요","","충전기가 먼저 낼 수 있는 전압을 <b>모두 알려요.</b>"],["",`${v} V ${a} A 주세요`,`${josa(n,"이","가")} 자기에게 맞는 것을 골라 <b>부탁해요.</b>`],["좋아요, 기다려요","","충전기가 그만큼 낼 수 있는지 보고 <b>허락해요.</b>"],[v===5?"5 V 그대로예요":`${v} V로 올렸어요`,"고마워요",v===5?"5 V면 충분해서 전압을 올리지 않아요. 작은 기기도 안전해요.":`이제야 전압이 <b>${v} V</b>가 돼요. 대화가 끝나기 전에는 올리지 않아요.`]][S.k]; };
  return {id:"charge",title:"충전과 USB",sub:"충전기와 기기가 먼저 이야기를 나누고, 알맞은 만큼만 보내요.",legend:SIM,key:"USB-C PD 고속 충전 CC CV 무선 충전 케이블 와트 배터리 수명",
    init:()=>({step:0,m:30,gdv:1,k:0,vv:0,pw:15,cb:0,cl:2,gap:5,off:0,sp:1,env:0,lim:80,ch:2,cw:0,gd:1}), enter:S=>{ S.k=0; if(S.step===0) S.m=30; }, changed:(S,k)=>{ if(k==="gdv") S.k=0; },
    acts:{fill:(S,dt)=>{ if(S.m>=150) S.m=0; S.m=Math.min(150,S.m+dt*22); return S.m<150; }, talk:S=>{ S.k=(S.k+1)%5; }},
    goals:[["두 단계로 채우기",0],["충전기와 기기의 대화",1],["전압을 올리는 까닭",2],["케이블과 무선 충전",3],["열과 전지 수명",5],["가장 작은 것이 정해요",7]],
    hud:S=>[()=>{ const r=run[Math.round(S.m)]; return [["남은 양",Math.round(r.s)+"%",1],["전류",f1(r.i)+" A"],["전압",r.v.toFixed(2)+" V"]]; },()=>[["지금 전압",(S.k===4?DEV[S.gdv][1]:5)+" V",1],["대화",S.k?S.k+" / 4":"시작 전"]],()=>[["전류",f1(amp(S))+" A"],["선에서 잃는 열",loss(S).toFixed(loss(S)<1?2:1)+" W",1]],()=>[["선의 저항",cr(S).toFixed(2)+" Ω"],["전류",f1(ci(S))+" A"],["기기가 받는 전력",f1(cw(S))+" W",1]],
      ()=>[["효율",Math.round(eta(S)*100)+"%",1],["10 W 보내면",f1(eta(S)*10)+" W 도착"]],()=>[["온도",Math.round(hot(real(S),S.env))+"°C",1],["고른 전력",Math.round(S.sp*20)+" W"],["실제 전력",Math.round(real(S)*20)+" W"]],()=>[["한 번에 쓰는 양",S.lim+"%"],["버티는 횟수",`약 ${r50(lifeOf(S.lim))}번`,1]],()=>[["실제 충전",least(S)+" W",1]]][S.step](),
    steps:[
      {n:"두 단계",k:"직접 해보기",h:"처음은 빨리, 끝은 천천히",legend:"3,000 mAh 전지를 3 A로 채우는 모형 계산이에요.",
       b:`<p>빈 물병에는 콸콸 붓고, 넘칠 때쯤엔 졸졸 부어요. 전지도 처음엔 <b>전류</b>를 일정하게, 4.2 V에 닿으면 <b>전압</b>을 일정하게 지켜요.</p>`,
       c:S=>{ const r=run[Math.round(S.m)]; return ctl(range("지난 시간","m",Math.round(S.m),0,150,1,Math.round(S.m)+"분","0분","150분")+playBtn("fill","채워 보기",16))+`<p>${r.i>=2.99?"아직 3 A로 콸콸 채우는 중이에요.":r.i>0?`전압이 4.2 V에 닿아서 전류를 ${f1(r.i)} A로 줄였어요.`:"전류가 아주 작아져서 충전을 끝냈어요."} 80%까지 <b>${reach(80)}분</b>, 다 채우는 데 <b>${endAt}분</b>이에요.</p>`; },
       r:`앞 단계를 정전류(CC), 뒤 단계를 정전압(CV) 충전이라고 해요. 마지막 20%가 유난히 느린 까닭이에요.`,
       scene:S=>{ const r=run[Math.round(S.m)], a=chg(-240,90,{text:f1(r.i)+"A",fs:18}), b=part("battery","bt",-60,90,{q:r.s/100,w:66,d:66,h:116}); return {B:[part("circuit4Graph","gr",30,-165,{w:205,d:205,h:220,rows:[[run.map(x=>x.s/104),"ok","남은 양"],[run.map(x=>x.i/3.3),"sun","전류"],[run.map(x=>(x.v-2.6)/1.75),"acc","전압"]],at:S.m/150,cap:"0분 → 150분"}),a,b],L:[under(a,"충전기"),under(b,Math.round(r.s)+"%",{tone:"ok"})],W:[wf(link(a,b).p,r.i>0,"sun",30+r.i*35)]}; }},
      {n:"대화",k:"직접 해보기",h:"꽂으면 먼저 물어봐요",legend:"USB PD 약속의 순서를 간단히 줄인 예시예요.",
       b:`<p>USB-C 충전기는 처음부터 센 전기를 보내지 않아요. 기기와 <b>짧은 대화</b>를 나눈 다음에 전압을 정해요.</p>`,
       c:S=>ctl(picks("꽂을 기기","gdv",DEV.map(d=>d[0]),S.gdv)+GAP+act("talk",S.k===4?"뽑았다 다시 꽂기":"다음 말 듣기"))+`<p>${SAY(S)[2]}</p>`,
       r:`이 약속을 USB PD라고 해요. 대화는 케이블 속 따로 있는 가는 선으로 오가요. 답이 없으면 5 V에 머물러요.`,
       scene:S=>{ const [n,v]=DEV[S.gdv], a=chg(-220,0,{text:"65W",w:92,d:74,h:116}), d=S.gdv===2?part("laptop","dev2",210,0,{ui:"web",w:130,d:96,h:96}):S.gdv?phone(200,0):part("safe","dev0",200,0,{icon:"heart",m:"white",w:70,d:52,h:44}), [q,w]=SAY(S), k=S.k, mv=k===1||k===3?[part("mail","say",-30,-34,{m:"sun"})]:k===2?[part("mail","say",60,-34,{m:"acc"})]:[], on=k===4;
         return {B:[a,...cord(-164,150,0,on&&v>5?16:12,on?"acc":""),...mv,d],L:[under(a,"충전기"),under(d,n),...(q?[above(a,q,{tone:"sun"})]:[]),...(w?[above(d,w,{tone:"ok"})]:[]),{id:"vn",x:-5,y:20,z:0,dy:44,text:(on?v:5)+" V",tone:on?"":"mute"}],V:[[-220,0,160],[210,0,160]]}; }},
      {n:"전압 올리기",k:"직접 해보기",h:"같은 선으로 더 많이 보내요",legend:"오가는 선의 저항이 0.2 Ω인 케이블이에요.",
       b:`<p>전력은 전압 × 전류예요. 전압을 올리면 <b>전류가 줄어요.</b> 선에서 잃는 열은 전류 × 전류 × 저항이라 훨씬 크게 줄어요.</p>`,
       c:S=>ctl(picks("전압","vv",VS.map(v=>v+" V"),S.vv)+range("보낼 전력","pw",S.pw,10,100,5,S.pw+" W","10 W","100 W"))+`<p>${S.pw} ÷ ${VS[S.vv]} = ${f1(amp(S))} A. 열은 <b>${loss(S).toFixed(loss(S)<1?2:1)} W</b>예요. ${amp(S)>5?"USB-C 선의 한계인 5 A를 넘어서 <b>실제로는 못 보내요.</b>":amp(S)>3?"3 A를 넘으니 5 A용 케이블이 필요해요.":"보통 케이블로 넉넉해요."}</p>`,
       r:`전압이 2배면 전류는 반, 열은 4분의 1이에요. 발전소에서 아주 높은 전압으로 보내는 것도 같은 까닭이에요.`,
       scene:S=>{ const l=loss(S), no=amp(S)>5, a=chg(-270,-40,{text:VS[S.vv]+"V",w:86,d:70,h:106}), d=part("laptop","dev2",230,-40,{ui:no?"err":"web",w:124,d:92,h:92}), b=part("bar","ls",-20,110,{h:4+Math.min(80,l)*2,m:no?"bad":l>2?"sun":"acc",grow:1}); return {B:[a,...cord(-216,158,-40,14,no?"bad":l>2?"sun":""),d,b],L:[under(a,"충전기"),above(d,no?"못 보내요":S.pw+" W",{tone:no?"bad":"ok"}),above(b,`열 ${l.toFixed(l<1?2:1)} W`,{tone:no?"bad":"sun"}),{id:"am",x:-30,y:-55,z:22,dy:-34,text:f1(amp(S))+" A",tone:"mute"}],V:[[-20,110,130]]}; }},
      {n:"케이블 차이",k:"직접 해보기",h:"케이블이 느리게 만들기도 해요",legend:"5 V 3 A 충전기예요. 기기는 전압이 4.5 V 아래로 떨어지지 않게 전류를 줄여요.",
       b:`<p>가늘고 긴 선은 저항이 커서 전압이 도중에 내려가요. 기기는 이를 눈치채고 <b>덜 받아요.</b> 그래서 충전이 느려져요.</p>`,
       c:S=>ctl(picks("선의 굵기","cb",CB.map(c=>c[0]),S.cb)+range("길이","cl",S.cl,.5,3,.5,S.cl+" m","0.5 m","3 m"))+`<p>저항 ${cr(S).toFixed(2)} Ω, 받는 전력 <b>${f1(cw(S))} W</b>. ${ci(S)>=2.999?"3 A를 다 받아요.":ci(S)>2?"3 A를 다 받지는 못해요.":ci(S)>1?`3 A를 낼 수 있는데 ${f1(ci(S))} A만 받아요.`:"충전기를 바꿔도 소용없어요. 선을 바꿔야 해요."}</p>`,
       r:`충전만 되고 자료는 못 보내는 케이블도 있어요. 겉모습은 똑같으니 포장에 적힌 와트와 속도를 확인해요.`,
       scene:S=>{ const L=80+S.cl*85, x0=-60-L/2, a=chg(x0-50,0), d=phone(x0+L+46,0,{icon:0,text:f1(cw(S))+"W",fs:17,st:ci(S)<1?"bad":"ok"}); return {B:[a,...cord(x0,x0+L,0,CB[S.cb][2],ci(S)<1?"bad":ci(S)<2.999?"sun":"acc"),d,...[0,1].map(i=>part("bar","w"+i,80+i*110,170,{h:[15,cw(S)][i]*7,m:i?"acc":"steel",grow:1,w:54,d:54}))],L:[above(a,"5 V 3 A"),above(d,(5-ci(S)*cr(S)).toFixed(2)+" V",{tone:ci(S)<2.999?"sun":"ok"}),{id:"b0",x:80,y:170,z:105,dy:-24,text:"보낼 수 있는 15 W",tone:"mute"},{id:"b1",x:190,y:170,z:0,dy:50,text:`받은 ${f1(cw(S))} W`}],V:[[260,0,0],[-260,0,100]]}; }},
      {n:"무선 충전",k:"직접 해보기",h:"선 대신 코일 두 개로",legend:"거리와 어긋남에 따른 효율을 단순하게 본 모형이에요.",
       b:`<p>충전판 코일이 자기장을 빠르게 흔들면, 휴대폰 속 코일에 전류가 생겨요. <b>가깝고 가운데가 맞을수록</b> 잘 전해져요.</p>`,
       c:S=>ctl(range("사이 거리","gap",S.gap,2,20,1,S.gap+" mm","붙음","두꺼운 케이스")+range("옆으로 어긋남","off",S.off,0,30,2,S.off+" mm","가운데","비뚤게"))+`<p>효율은 <b>${Math.round(eta(S)*100)}%</b>예요. ${eta(S)>.72?"잘 맞았어요. 그래도 남는 몫은 열이 돼요.":eta(S)>.45?"꽤 많은 몫이 열로 나가요. 자리를 맞춰 보세요.":"거의 전해지지 않아요. 실제 충전판은 이럴 때 멈춰요."}</p>`,
       r:`그래서 자석으로 가운데를 딱 맞춰 주는 휴대폰도 있어요. 카드나 동전은 뜨거워질 수 있으니 사이에 두지 않아요.`,
       scene:S=>{ const e=eta(S), z=44+S.gap*6, b=part("circuit4Spiral","pad",-90,20,{w:190,d:190,h:16,on:e>.45}), t={...part("circuit4Spiral","rx",-90+S.off*4.2,20,{w:120,d:190,h:9,m:"steel",turns:5}),z}, q=part("bar","ef",200,20,{h:Math.max(4,e*170),m:e>.72?"acc":e>.45?"sun":"bad",grow:1}); return {B:[b,t,q],L:[under(b,"충전판 코일"),{id:"rx",x:-90+S.off*4.2,y:20,z:z+9,dy:-66,text:"휴대폰 속 코일",tone:"mute"},above(q,Math.round(e*100)+"%",{tone:e>.72?"ok":e>.45?"sun":"bad"})],V:[[200,20,180],[-90,-75,190]]}; }},
      {n:"뜨거워짐",k:"직접 해보기",h:"뜨거우면 스스로 느려져요",legend:"5,000 mAh 전지의 열을 단순하게 계산한 모형이에요. 42°C에서 속도를 줄여요.",
       b:`<p>빨리 채울수록 전류가 커지고, 전지 속 열은 <b>전류를 두 번 곱한 만큼</b> 늘어요. 기기는 온도를 보며 속도를 줄여요.</p>`,
       c:S=>ctl(picks("놓인 곳","env",ENV.map(e=>e[0]),S.env)+range("고른 충전 속도","sp",S.sp,.2,1.6,.1,Math.round(S.sp*20)+" W","천천히","아주 빨리"))+`<p>${real(S)<S.sp-1e-9?`그대로면 ${Math.round(hot(S.sp,S.env))}°C까지 올라요. 그래서 <b>${Math.round(real(S)*20)} W</b>로 줄였어요.`:`${Math.round(hot(S.sp,S.env))}°C예요. 줄이지 않고 그대로 채워요.`}</p>`,
       r:`충전이 갑자기 느려졌다면 고장이 아니라 열 때문일 수 있어요. 케이스를 벗기고 그늘에 두면 빨라져요.`,
       scene:S=>{ const slow=real(S)<S.sp-1e-9, T=hot(real(S),S.env), y=90, p=phone(-90,y,{text:Math.round(T)+"°C",icon:0,fs:16,st:slow?"bad":"ok"}), a=chg(-240,y,{text:Math.round(real(S)*20)+"W"}), n=29, B=[part("circuit4Graph","gr",40,-165,{w:195,d:195,h:208,rows:[[seq(n,i=>(hot(.2+1.4*i/(n-1),S.env)-20)/62),"bad","그냥 두면"],[seq(n,i=>(Math.min(42,hot(.2+1.4*i/(n-1),S.env))-20)/62),"ok","스스로 줄이면"]],at:(S.sp-.2)/1.4,cap:"충전 속도 4 → 32 W"}),a,p]; if(S.env===1) B.push({id:"case",x:-128,y:y-26,z:0,w:76,d:10,h:122,tone:"dark"}); if(S.env===2) B.push(part("bulb","sun",80,y,{b:1,w:84,d:84,h:130}));
         return {B,L:[under(a,"충전기"),under(p,slow?"느려졌어요":"그대로",{tone:slow?"bad":"ok"}),...(S.env===2?[under(B.at(-1),"뜨거운 햇볕",{tone:"sun"})]:[])],W:[wf(link(a,p).p,1,slow?"bad":"sun",50+real(S)*70)]}; }},
      {n:"80%까지",k:"직접 해보기",h:"꽉 채우지 않으면 오래가요",legend:"전압을 0.1 V 낮출 때마다 횟수가 두 배라고 본 어림이에요. 전지마다 달라요.",
       b:`<p>리튬 전지는 전압이 높은 채로 있을 때 더 빨리 늙어요. 조금 덜 채우면 <b>훨씬 여러 번</b> 쓸 수 있어요.</p>`,
       c:S=>{ const a=lifeOf(S.lim), k=a*S.lim/100/500; return ctl(range("여기까지만 채우기","lim",S.lim,80,100,5,S.lim+"%","80%","100%"))+`<p>용량이 80%로 줄 때까지 약 <b>${r50(a)}번</b>이에요. ${S.lim===100?"끝까지 채우면 한 번에 가장 오래 쓰지만 가장 빨리 늙어요.":`한 번에 쓰는 양은 줄어도, 평생 쓰는 양은 ${f1(k)}배예요.`}</p>`; },
       r:`많은 휴대폰에 80%에서 멈추는 설정이 있어요. 멀리 가는 날은 100%로 채워도 괜찮아요. 뜨거운 곳에 꽉 채워 오래 두는 게 더 나빠요.`,
       scene:S=>{ const n=41, h=N=>seq(n,i=>(100-20*(i*50)/N-60)/42), a=part("battery","bt",-260,90,{q:S.lim/100,w:66,d:66,h:116}), L=[100,S.lim].map(lifeOf), B=[0,1].map(i=>part("bar","lf"+i,-90+i*200,90,{h:Math.max(4,L[i]/2400*150),m:i?"acc":"steel",grow:1,w:62,d:62})); return {B:[part("circuit4Graph","gr",30,-175,{w:200,d:200,h:214,rows:[[h(500),"mute","100% 채움"],...(S.lim<100?[[h(lifeOf(S.lim)),"ok",S.lim+"% 채움"]]:[])],lim:[[20/42,"bad"]],cap:"충전 0번 → 2,000번"}),a,...B],L:[under(a,"전지",{tone:"mute"}),above(B[0],"500번",{tone:"mute"}),above(B[1],`${r50(L[1])}번`),under(B[0],"100% 채움",{tone:"mute"}),under(B[1],S.lim+"% 채움")],V:[[110,90,165],[-260,90,0]]}; }},
      {n:"짝 맞추기",k:"직접 해보기",h:"가장 작은 것이 속도를 정해요",legend:"USB PD를 쓰는 충전기와 케이블의 예시예요.",
       b:`<p>충전기, 케이블, 기기가 모두 버티는 만큼만 흘러요. 셋 중 <b>가장 작은 숫자</b>가 실제 속도예요.</p>`,
       c:S=>ctl(picks("충전기","ch",CH.map(v=>v+" W"),S.ch)+picks("케이블","cw",["3 A (60 W)","5 A (100 W)"],S.cw)+picks("기기","gd",GW.map(g=>g[0]),S.gd))+`<p><b>${least(S)} W</b>로 충전돼요. ${least(S)===GW[S.gd][1]?"기기가 받을 수 있는 만큼 다 받아요.":least(S)===CH[S.ch]?"충전기가 작아서 기기가 덜 받아요.":"케이블이 막고 있어요. 5 A 케이블로 바꿔 보세요."}</p>`,
       r:`힘센 충전기에 작은 기기를 꽂아도 괜찮아요. 기기가 부탁한 만큼만 나가니까요.`,
       scene:S=>{ const w=least(S), v=[CH[S.ch],CW[S.cw],GW[S.gd][1]], j=v[2]===w?2:v[0]===w?0:1, k=.8+S.ch*.18, a=chg(-230,0,{text:CH[S.ch]+"W",w:80*k,d:66*k,h:98*k}), d=S.gd?part("laptop","dev2",215,0,{ui:"web",w:134,d:100,h:100}):phone(200,0), x0=-230+40*k+9, x1=S.gd?139:160; return {B:[a,...cord(x0,x1,0,S.cw?22:12,j===1?"bad":"acc"),d],L:[above(a,`충전기 ${v[0]} W`,{tone:j===0?"sun":"mute"}),{id:"cb",x:(x0+x1)/2,y:0,z:22,dy:-44,text:`케이블 ${v[1]} W`,tone:j===1?"sun":"mute"},above(d,`기기 ${v[2]} W`,{tone:j===2?"sun":"mute"}),{id:"re",x:(x0+x1)/2,y:20,z:0,dy:60,text:`실제 ${w} W`,tone:"ok"}],V:[[-230,0,150]]}; }}
    ]};
})();
