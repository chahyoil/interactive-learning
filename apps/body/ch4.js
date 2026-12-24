"use strict";
/* ═════════ 4장 지키기 ═════════ */
// 새 부품: 체온계(t 0~1 눈금, set 0~1 목표 표시), 꽃가루, 비만세포(ige 붙은 항체 수, pop 0~1 쏟은 알갱이)
ART.body4Thermo=(w,d,h,o)=>{ const c=v=>Math.max(0,Math.min(1,v)), top=-24-c(o.t??.3)*68, ys=o.set==null?null:-24-c(o.set)*68;
  return bb(w,d,h,pa("M-9-92a9 9 0 0 1 18 0V-20H-9Z","#fdfbf8")+`<rect class="n" x="-4" y="${top.toFixed(1)}" width="8" height="${(-12-top).toFixed(1)}" style="fill:${RED}"/>`+ci(0,-13,13,RED)+ci(-4,-17,3.6,"#f6b2a6",NN)+seq(7,i=>ln(`M9 ${-26-i*11}h6`,"var(--line-art,#23211d)",1.6)).join("")+(ys==null?"":pa(`M-26 ${(ys-7).toFixed(1)}L-12 ${ys.toFixed(1)}L-26 ${(ys+7).toFixed(1)}Z`,"var(--sun)"))); };
ART.body4Pollen=(w,d,h,o)=>{ const f=o.off?"#c4c9cf":"#f2c84b", e=o.off?"#aeb4bb":"#dfa92e"; return bb(w,d,h,seq(14,i=>{ const a=i*Math.PI/7; return ci((Math.cos(a)*31).toFixed(1),(-48+Math.sin(a)*31).toFixed(1),6,e); }).join("")+ci(0,-48,29,f)+[[-10,-56],[9,-40],[8,-60]].map(([x,y])=>ci(x,y,4.5,e,NN)).join("")); };
ART.body4Mast=(w,d,h,o)=>{ const pop=Math.max(0,Math.min(1,o.pop||0)), out=Math.round(pop*14), ige=o.ige||0;
  const ys=seq(ige,i=>{ const a=(-155+i*130/Math.max(1,ige-1))*Math.PI/180, x=Math.cos(a)*42, y=-46+Math.sin(a)*38, u=Math.cos(a)*11, v=Math.sin(a)*11; return ln(`M${x.toFixed(1)} ${y.toFixed(1)}l${u.toFixed(1)} ${v.toFixed(1)}l${(u*.5-v*.6).toFixed(1)} ${(v*.5+u*.6).toFixed(1)}M${(x+u).toFixed(1)} ${(y+v).toFixed(1)}l${(u*.5+v*.6).toFixed(1)} ${(v*.5-u*.6).toFixed(1)}`,"#3b6fb8",3.4); }).join("");
  const gin=seq(14-out,i=>{ const a=i*2.4+.5, r=13+(i%4)*7; return ci((Math.cos(a)*r*1.1).toFixed(1),(-46+Math.sin(a)*r*.85).toFixed(1),4.4,"#9a4f96"); }).join(""), gout=seq(out,i=>{ const a=-2.6+i*.37, r=52+(i%3)*7; return ci((Math.cos(a)*r).toFixed(1),(-46+Math.sin(a)*r*.82).toFixed(1),3.6,"#d17fc6",NN); }).join("");
  return bb(w,d,h,ys+el2(0,-46,44,40,o.off?"#e3e0e3":"#f6e6f1")+el2(-16,-50,11,13,"#9b7fd1")+gin+gout); };
Object.assign(SIZE,{body4Thermo:[40,30,180],body4Pollen:[44,36,50],body4Mast:[84,64,100]});

{ // ───── 면역 세포의 싸움: 짝 찾기와 킬러 T세포
  const P1=1e-5, NS=[1e3,1e4,3e4,1e5,3e5,1e6], hitP=n=>1-Math.pow(1-P1,n), first=t=>Math.ceil(Math.log(1-rng(45+t*7)())/Math.log(1-P1));
  const bean=seq(40,i=>{ const a=i/40*2*Math.PI, k=1-.24*Math.exp(-((a-Math.PI/2)**2)/.22); return [-40+Math.cos(a)*210*k,Math.sin(a)*165*k]; });
  const CX=[-210,0,210];
  more(KEEP["immunity"],{init:{nk:3,lt:0,tc:0},acts:{imLt:S=>{ S.lt++; }},goals:[["드문 짝을 찾는 림프절",0],["감염된 세포를 없애는 T세포",1]],steps:[
    {n:"짝 찾기",k:"직접 해보기",h:"딱 맞는 세포는 아주 드물어요",legend:"10만 개에 하나는 어림값이에요. 확률은 식으로, 무리는 정해진 씨앗으로 뽑았어요.",
     b:`<p>B세포와 T세포는 저마다 알아보는 모양이 달라요. 이번 침입자에 딱 맞는 세포는 <b>10만 개에 하나</b>쯤이라, 세포들은 <b>림프절</b>을 돌며 짝을 찾아요.</p>`,
     c:S=>{ const n=NS[S.nk], k=first(S.lt); return ctl(range("림프절을 지나간 세포","nk",S.nk,0,5,1,big(n)+"개","1천 개","100만 개")+act("imLt","다른 무리로 해 보기",1))+`<p>${big(n)}개를 살펴보면 짝을 만날 확률은 <b>${pct(hitP(n))}</b>예요. ${k<=n?`이번에는 ${num(k)}번째 세포가 딱 맞았어요.`:"이번 무리에는 없었어요."}</p>`; },
     r:`확률은 1 − (1 − 1/100,000)<sup>n</sup>로 계산해요. 감기로 림프절이 붓는 건 짝을 찾은 세포가 그곳에서 늘기 때문이에요.`,
     hud:S=>[["살펴본 세포",big(NS[S.nk])+"개",0],["짝을 만날 확률",pct(hitP(NS[S.nk])),1]],
     scene:S=>{ const n=NS[S.nk], ok=first(S.lt)<=n, node=prism("lnode",bean,{axis:"z",z:0,t:10,tone:"ghost"}), apc=part("cellO","apc",-150,10,{m:"#f6dcc8",n:0,w:100,d:70,h:118}), ag=part("bar","ag",-150,10,{z:110,w:22,d:22,h:20,m:"bad"}), cs=[-1,0,1].map(i=>part("wbc","pc"+i,70,i*105,{ab:1,m:i===-1&&ok?"acc":"white",w:66,d:56,h:86})), b=part("bar","pb",290,0,{w:60,d:60,h:6+hitP(n)*160,m:ok?"green":"sun",grow:1});
       return {B:[node,apc,ag,...cs,b],L:[{id:"lnd",x:-40,y:170,z:0,dy:30,text:"림프절",tone:"mute"},above(ag,"침입자 조각",{tone:"bad"}),under(apc,"조각을 보여 주는 세포"),above(cs[0],ok?"딱 맞아요!":"아직 못 만났어요",{tone:ok?"ok":"mute"}),above(b,pct(hitP(n)),{tone:"sun"}),under(b,"만날 확률"),{id:"lv",x:70,y:250,z:0,dy:26,text:"림프관",tone:"mute"}],W:[{p:[[70,-260,2],[70,-170,2]],tone:"road",flow:go2(1.4,"acc",2)},{p:[[70,170,2],[70,250,2]],tone:"road",flow:go2(1.4,"acc",2)}],V:[[-270,-190,0],[330,280,0]]}; }},
    {n:"킬러 T세포",k:"직접 해보기",h:"감염된 세포만 골라 없애요",legend:"원리를 보여 주는 단순한 그림이에요.",
     b:`<p>바이러스가 세포 안에 숨으면 항체가 닿지 못해요. 대신 세포는 안에서 만든 조각을 겉에 내걸어요. <b>킬러 T세포</b>는 이 조각을 살펴보고, 바이러스 조각을 건 세포만 없애요.</p>`,
     c:S=>ctl(picks("어느 세포를 살펴볼까요?","tc",["세포 1","세포 2","세포 3"],S.tc))+`<p>${S.tc===1?"<b>바이러스 조각</b>이 걸려 있어요. T세포가 달라붙어 그 세포가 스스로 무너지게 해요. 그 안의 바이러스는 더 늘지 못해요.":"우리 몸의 조각만 걸려 있어요. T세포는 <b>그냥 지나가요.</b>"}</p>`,
     r:`도움 T세포는 B세포와 킬러 T세포를 깨워 일을 돕게 해요. 도움 T세포가 크게 줄면 면역 전체가 약해져요.`,
     hud:S=>[["살펴본 세포",`세포 ${S.tc+1}`,0],["T세포의 판단",S.tc===1?"없애요":"지나가요",1]],
     scene:S=>{ const cs=CX.map((x,i)=>part("cellO","tc"+i,x,60,{m:i===1&&S.tc===1?"#ddd6d2":i===1?"#f7d0c4":"#fbdcd0",n:i===1&&S.tc===1?0:3,w:100,d:70,h:118})), fl=CX.map((x,i)=>part("bar","fl"+i,x,60,{z:112,w:22,d:22,h:22,m:i===1?"bad":"sun"})), t=part("wbc","tk",CX[S.tc],-120,{ab:1,m:"acc",w:74,d:60,h:94});
       return {B:[t,...cs,...fl],L:[...fl.map((f,i)=>above(f,i===1?"바이러스 조각":"우리 몸 조각",{tone:i===1?"bad":"mute"})),...cs.map((c,i)=>under(c,i===1&&S.tc===1?"무너져요":"세포 "+(i+1),{tone:i===S.tc?(i===1?"bad":"sun"):"mute"})),above(t,"킬러 T세포",{tone:"sun",dy:-20})],W:[{...link(t,cs[S.tc]),arrow:1,tone:S.tc===1?"bad":"mute"}],V:[[-290,-200,0],[290,150,0]]}; }}
  ]});
}

const FEVER=(()=>{
  const KIND=[["붉은 피톨",7500,"약 7.5μm"],["세균",2000,"약 2μm"],["감기 바이러스",30,"약 0.03μm"]];
  const ROAD=[["큰 기침 방울","큰 방울은 무거워서 대부분 1~2m 안에 떨어져요. 가까이 마주할 때 잘 옮아요.","코·입","거리 두기"],["공기 속 작은 방울","아주 작은 방울은 공기에 오래 떠다녀요. 창을 열어 바람이 통하면 옅어져요.","코·입","바람 통하기"],["손으로 만지기","문손잡이에 묻은 바이러스가 손을 거쳐 코나 눈으로 가요. 손을 씻으면 이 길이 줄어요.","손 → 코·눈","손 씻기"]];
  const DBL=[20,40,60], dub=S=>S.hr*60/DBL[S.dbl], cnt=S=>10*Math.pow(2,dub(S));
  // 목표 온도(시상하부)와 몸 온도: 몸은 목표를 1시간에 1.1배의 빠르기로 따라가요
  const setT=t=>t<1?37:t<2?37+2*(t-1):t<8?39:t<9?39-2*(t-8):37;
  const BODY=(()=>{ const o=[37]; let T=37; for(let i=1;i<=1200;i++){ T+=1.1*(setT(i/100)-T)/100; if(i%100===0) o.push(T); } return o; })();
  const phase=h=>{ const d=setT(h)-BODY[h]; return d>.3?0:d<-.3?2:1; };
  // 감기의 모형: 바이러스 V가 늘고, 면역 I가 뒤따라 늘어 바이러스를 없애요 (하루 단위)
  const COLD=(()=>{ let V=1,I=.02; const o=[]; for(let i=0;i<=1000;i++){ if(i%100===0) o.push([V,I]); const dV=3*V*(1-V/100)-10*I*V, dI=3.2*V/(V+8)*I*(1-I)-.4*I; V+=dV/100; if(V<.3) V=0; I=Math.max(0,I+dI/100); } const mv=Math.max(...o.map(a=>a[0])), mi=Math.max(...o.map(a=>a[1])); return o.map(([v,i])=>[v/mv*100,i/mi*100]); })();
  const FOE=["바이러스","세균","버티는 세균도"], RS=6, ALIVE=[[12,12,12],[12,0,0],[12,1,12]];
  const TXT=[["감기 바이러스예요. 항생제가 노리는 세포벽 같은 부분이 아예 없어요.","약을 넣어도 <b>그대로</b>예요. 바이러스는 우리 세포 안에서 늘어서 약이 노릴 곳이 없어요.","며칠 지나 면역이 이겨 내면 바이러스가 줄어요. 약 덕분이 아니에요."],["세균이에요. 몸을 감싸는 세포벽을 스스로 만들어요.","세포벽을 못 만들어서 세균이 <b>터져요</b>.","남은 찌꺼기는 면역 세포가 치워요."],["열두 마리 가운데 한 마리는 약을 견디는 성질을 우연히 가졌어요.","약에 약한 세균은 죽고, <b>버티는 한 마리</b>만 남았어요.","남은 한 마리가 늘어 <b>약이 듣지 않는 무리</b>가 됐어요. 이걸 <b>내성</b>이라고 해요."]];
  const C5=()=>({gp:[.06,.2,.34,.5,.63,.8].map((pos,i)=>({i,pos})),nid:6,out:0,cgh:0,cf:0,tk:0});
  return {id:"fever",title:"감기와 열",sub:"작은 침입자가 들어오면 몸은 열을 내고 콧물을 만들어 싸워요.",legend:SIM,key:"감기 바이러스 세균 열 발열 시상하부 콧물 기침 섬모 항생제 내성",
    init:()=>({step:0,kind:2,road:0,dbl:0,hr:5,fh:3,cil:0,...C5(),foe:0,dg:0,day:2}),
    enter:S=>{ if(S.step===4) Object.assign(S,C5()); },
    acts:{flow:S=>{ if(!S.gp.length) Object.assign(S,C5()); S.tk++; S.cf=0; if(!S.cil){ S.gp.forEach(g=>g.pos+=.07); const n=S.gp.length; S.gp=S.gp.filter(g=>g.pos<=1); S.out+=n-S.gp.length; if(!S.gp.length) return false; } else { if(S.tk%2===0&&S.gp.length<14) S.gp.push({i:S.nid++,pos:.05+rng(S.tk+11)()*.9}); if(S.gp.length>=14) return false; } },
      cough:S=>{ const n=S.gp.length; S.gp=S.gp.filter(g=>g.pos<.4); S.cgh+=n-S.gp.length; S.cf=1; }, again:S=>Object.assign(S,C5())},
    goals:[["세균과 바이러스의 차이",0],["몸에 들어오는 길",1],["두 배씩 늘어나는 속도",2],["열이 나는 까닭",3],["콧물과 기침의 쓸모",4],["항생제가 듣는 상대",5],["낫는 순서",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const k=KIND[S.kind]; return [["크기",k[2],1],["1mm에 줄 세우면",num(1e6/k[1])+"개",0]]; }
      if(s===1) return [["들어오는 곳",ROAD[S.road][2],1],["줄이는 방법",ROAD[S.road][3],0]];
      if(s===2) return [["나뉜 횟수",num1(dub(S))+"번",0],["세균",big(cnt(S))+"마리",1]];
      if(s===3) return [["목표 온도",setT(S.fh).toFixed(1)+"℃",0],["몸 온도",BODY[S.fh].toFixed(1)+"℃",1]];
      if(s===4) return [["점액 속 세균",S.gp.length+"마리",1],["밀어낸 세균",S.out+S.cgh+"마리",0]];
      if(s===5) return [["살아 있는 것",ALIVE[S.foe][S.dg]+(S.foe?"마리":"개"),1],["약이 듣나요?",S.foe===0?"안 들어요":S.foe===2&&S.dg===2?"안 들어요":"들어요",0]];
      const [v,i]=COLD[S.day]; return [["지난 날",S.day+"일째",0],["바이러스",Math.round(v)+"",1],["면역 반응",Math.round(i)+"",1]]; },
    steps:[
      {n:"작은 침입자",k:"직접 해보기",h:"세균과 바이러스는 크기도 사는 법도 달라요",legend:"크기는 흔한 값을 어림한 거예요. 종류마다 달라요.",
       b:`<p><b>세균</b>은 혼자서도 먹고 둘로 나뉘는 아주 작은 생물이에요. <b>바이러스</b>는 그보다 훨씬 작고, 우리 세포 안에 들어가야만 수를 늘려요.</p>`,
       c:S=>{ const k=KIND[S.kind]; return ctl(picks("견줘 볼 것","kind",KIND.map(a=>a[0]),S.kind))+`<p>${k[0]} 하나는 ${k[2]}예요. 1μm는 1mm의 1,000분의 1이에요. 1mm에 줄 세우면 <b>${num(1e6/k[1])}개</b>가 들어가요.</p>`; },
       r:`감기를 일으키는 바이러스는 여러 가지예요. 가장 흔한 리노바이러스는 크기가 30nm쯤이라 보통 현미경으로는 보이지 않아요.`,
       scene:S=>{ const r=part("rbc","rb",-210,0,{w:120,d:120,h:30}), g=part("germ","gm",10,0,{w:70,d:50,h:110}), v=part("virus","vr",190,0,{w:40,d:34,h:44}), rule=part("pad","rule",0,150,{w:470,d:44,h:6}), A=[r,g,v];
         return {B:[r,g,v,rule],L:[...A.map((b,i)=>(i===1?above:under)(b,KIND[i][0]+" "+KIND[i][2],{tone:i===S.kind?"sun":"mute"})),under(rule,`1mm에 ${KIND[S.kind][0]} ${num(1e6/KIND[S.kind][1])}개`,{tone:"sun"})],V:[[-280,-80,0],[280,200,0]]}; }},
      {n:"들어오는 길",k:"직접 해보기",h:"코와 입, 그리고 손이 길이 돼요",legend:"단순하게 그린 그림이에요. 거리는 흔히 말하는 어림값이에요.",
       b:`<p>감기 바이러스는 주로 <b>코와 목의 점막</b>에 자리를 잡아요. 기침 방울을 들이마시거나, 바이러스가 묻은 손으로 코와 눈을 만지면 들어와요.</p>`,
       c:S=>ctl(picks("어떤 길로 올까요?","road",ROAD.map(a=>a[0]),S.road))+`<p>${ROAD[S.road][1]}</p>`,
       r:`감기 바이러스는 주로 코와 눈으로 들어와요. 입으로 삼킨 것은 상당수가 강한 위산에서 힘을 잃어요.`,
       scene:S=>{ const a=part("figure","fa",-230,0,{h:220}), b=part("figure","fb",170,0,{h:220,at:S.road===2?[["arm",1],["head",.8]]:[["head",1]]}), B=[a,b], L=[under(a,"기침한 사람"),under(b,"옆 사람",{tone:"sun"})], W=[];
         if(S.road===0){ seq(6,i=>B.push({id:"dp"+i,x:-180+i*34,y:-6,z:Math.max(6,190-i*i*6),w:12,d:12,h:12,...CYL,tone:"acc"})); L.push({id:"dl",x:-90,y:0,z:0,dy:34,text:"1~2m 안에 떨어져요",tone:"mute"}); }
         if(S.road===1){ const r=rng(41); seq(12,i=>B.push({id:"dp"+i,x:-180+i*26,y:-30+r()*60,z:150+r()*50,w:7,d:7,h:7,...CYL,tone:"acc"})); L.push({id:"dl",x:-20,y:0,z:0,dy:34,text:"공기에 떠다녀요",tone:"mute"}); }
         if(S.road===2){ const dr=part("pack","door",-30,-40,{w:24,d:110,h:200,m:"card"}), kn=part("bar","knob",-30,30,{z:96,w:18,d:18,h:12,m:"bad"}); B.push(dr,kn); L.push(above(kn,"문손잡이",{tone:"bad"})); W.push({p:[[-200,20,110],[-50,30,110]],tone:"bad",arrow:1},{p:[[-10,30,110],[140,20,110]],tone:"bad",arrow:1}); }
         return {B,L,W,V:[[-290,-60,0],[230,80,230]]}; }},
      {n:"늘어나는 속도",k:"직접 해보기",h:"두 배, 또 두 배로 늘어요",legend:"식으로 계산한 값이에요. 막대 높이는 한 칸에 10배씩 커지는 눈금이에요.",
       b:`<p>세균 하나가 둘로 나뉘고, 둘이 넷이 돼요. 한 번 나뉘는 데 걸리는 시간을 <b>배가 시간</b>이라고 해요. 세균 10마리로 시작해 볼게요.</p>`,
       c:S=>ctl(picks("배가 시간","dbl",DBL.map(v=>v<60?v+"분":"1시간"),S.dbl)+range("지난 시간","hr",S.hr,0,10,1,S.hr+"시간","0시간","10시간"))+`<p>${S.hr*60}분 ÷ ${DBL[S.dbl]}분 = ${num1(dub(S))}번 나뉘어요. 10 × 2<sup>${num1(dub(S))}</sup> = <b>${big(cnt(S))}마리</b>${S.hr&&S.dbl===0?". 한 시간마다 8배가 돼요.":"."}</p>`,
       r:`실험실의 대장균은 좋은 조건에서 20분쯤마다 나뉘어요. 몸속에서는 먹이가 모자라고 면역이 막아서 이렇게 끝없이 늘지는 않아요.`,
       scene:S=>{ const v=seq(11,h=>10*Math.pow(2,h*60/DBL[S.dbl])), B=chart(v.map(x=>Math.log10(x)),{sp:46,w:34,d:56,unit:17,id:"gr",lag:30,tone:h=>h===S.hr?"sun":v[h]>1e6?"bad":"green"}), g=part("germ","gm",-300,-110,{w:60,d:44,h:70});
         return {B:[g,...B],L:[above(B[S.hr],`${S.hr}시간 · ${big(v[S.hr])}`,{tone:"sun"})],V:[[-340,-120,0],[260,40,190]]}; }},
      {n:"목표 온도",k:"직접 해보기",h:"뇌가 목표 온도를 올려요",legend:"단순한 모형으로 계산한 값이에요. 사람마다 달라요.",
       b:`<p>뇌의 <b>시상하부</b>는 온도 조절기처럼 몸의 목표 온도를 정해요. 면역 세포가 신호를 보내면 목표가 37도에서 39도쯤으로 올라가요. 몸이 목표보다 차가우니 <b>춥다고</b> 느껴요.</p>`,
       c:S=>{ const p=phase(S.fh); return ctl(range("감기 기운이 온 뒤","fh",S.fh,0,12,1,S.fh+"시간","0시간","12시간"))+`<p>목표 ${setT(S.fh).toFixed(1)}℃, 몸 <b>${BODY[S.fh].toFixed(1)}℃</b>. ${["목표보다 낮아요. 몸을 <b>떨고</b> 살갗의 핏줄을 좁혀 열을 모아요.",S.fh<2||S.fh>9?"목표와 몸 온도가 맞아서 덥지도 춥지도 않아요.":"목표에 닿았어요. 이제 춥지 않지만 몸이 뜨거워요.","목표가 내려갔어요. 몸이 더 뜨거우니 <b>땀</b>을 흘리고 살갗이 붉어지며 열을 내보내요."][p]}</p>`; },
       r:`흔히 38도쯤부터 열이 있다고 해요. 열은 면역 세포의 일을 돕는다고 여겨져요. 평소 체온은 사람과 재는 곳에 따라 조금씩 달라요.`,
       scene:S=>{ const t=part("body4Thermo","th",-270,0,{w:44,d:34,h:200,t:(BODY[S.fh]-35)/6,set:(setT(S.fh)-35)/6}), v=seq(13,h=>BODY[h]), B=chart(v.map(x=>x-36),{x:-110,sp:30,w:22,d:50,unit:55,id:"tb",lag:20,tone:h=>h===S.fh?"sun":["teal","steel","bad"][phase(h)]});
         return {B:[t,...B],L:[above(t,`목표 ${setT(S.fh).toFixed(0)}℃`,{tone:"sun"}),under(t,`몸 ${BODY[S.fh].toFixed(1)}℃`),above(B[S.fh],`${S.fh}시간`,{tone:"sun"}),{id:"ph",x:80,y:60,z:0,dy:34,text:["떨면서 열을 모아요","목표에 맞춰졌어요","땀으로 열을 내보내요"][phase(S.fh)],tone:["mute","mute","bad"][phase(S.fh)]}],V:[[-300,-20,0],[270,60,190]]}; }},
      {n:"콧물과 기침",k:"직접 해보기",h:"끈끈한 덫과 쉬지 않는 빗자루",legend:"움직임을 보여 주려고 만든 예시예요.",
       b:`<p>숨길 안쪽은 끈끈한 <b>점액</b>이 덮고 있어 세균이 달라붙어요. 아주 작은 털인 <b>섬모</b>가 쉬지 않고 점액을 목 쪽으로 밀어 올려요.</p>`,
       c:S=>ctl(picks("섬모","cil",["움직여요","멈췄어요"],S.cil)+GAP+playBtn("flow","시간 흐르기",450)+act("cough","기침하기",1))+`<p>${S.cf?`기침으로 모두 <b>${S.cgh}마리</b>를 한 번에 내보냈어요.`:S.cil?`점액이 고여서 세균이 머물며 <b>수가 늘어요</b>. 지금 ${S.gp.length}마리예요.`:`섬모가 점액을 목 쪽으로 밀어요. 목으로 간 점액은 삼켜져 위산을 만나요.`}</p>`,
       r:`감기에 걸리면 점액이 늘어 콧물이 돼요. 담배 연기는 섬모의 움직임을 떨어뜨려요.`,
       scene:S=>{ const bt=part("belt","belt",0,0,{w:460,d:80,h:34}), G=S.gp.map(g=>part("germ","g"+g.i,-205+g.pos*410,0,{z:34,w:44,d:30,h:46,off:0}));
         return {B:[bt,...G],L:[under(bt,"깊은 숨길",{x:-200,y:0,dy:60}),{id:"thr",x:220,y:40,z:0,dy:44,text:"목 쪽 →",tone:S.cil?"mute":"sun"},{id:"cl",x:0,y:-40,z:40,dy:-90,text:S.cil?"섬모가 멈췄어요":"섬모가 밀어요",tone:S.cil?"bad":"ok"}],W:S.cil?[]:[{p:[[-230,-52,4],[230,-52,4]],tone:"road",flow:go2(1.8,"green",3)}],V:[[-260,-60,0],[270,60,130]]}; }},
      {n:"항생제",k:"직접 해보기",h:"감기에는 항생제가 듣지 않아요",legend:"원리를 보여 주려고 만든 예시예요.",
       b:`<p><b>항생제</b>는 세균만 가진 부분을 망가뜨리는 약이에요. 세균의 껍질인 세포벽을 못 만들게 하는 식이에요.</p>`,
       c:S=>ctl(picks("상대","foe",FOE,S.foe)+picks("때","dg",["약 넣기 전","약을 넣은 뒤","며칠 뒤"],S.dg))+`<p>${TXT[S.foe][S.dg]}</p>`,
       r:`감기는 대부분 바이러스 때문이에요. 괜히 쓰면 버티는 세균만 늘 수 있어서 의사가 따져서 처방해요.`,
       scene:S=>{ const B=[], L=[]; seq(12,i=>{ const x=-165+(i%4)*110, y=-110+Math.floor(i/4)*110, res=S.foe===2&&(i===RS||S.dg===2), dead=S.foe===1&&S.dg>0||S.foe===2&&S.dg===1&&i!==RS;
           if(res) B.push({id:"ring"+i,x:x-34,y:y-34,z:0,w:68,d:68,h:5,...CYL,tone:"sun"});
           B.push(S.foe?part("germ","f"+i,x,y,{w:60,d:40,h:62,off:dead?1:0}):part("virus","f"+i,x,y,{w:44,d:36,h:54})); });
         if(S.foe===2&&S.dg<2) L.push(above(B.find(b=>b.id==="f"+RS),"버티는 세균",{tone:"sun"}));
         L.push({id:"cap",x:0,y:170,z:0,dy:30,text:S.dg===0?"약 넣기 전":S.foe===0?"바이러스는 그대로":S.foe===1?(S.dg===1?"세포벽이 무너졌어요":"모두 치웠어요"):S.dg===1?"한 마리가 버텼어요":"약이 듣지 않는 무리",tone:S.foe===0&&S.dg||S.foe===2&&S.dg?"bad":"mute"});
         return {B,L,V:[[-230,-170,0],[230,200,0]]}; }},
      {n:"낫는 곡선",k:"직접 해보기",h:"바이러스가 먼저, 증상은 조금 뒤에",legend:"단순한 모형으로 계산한 값이에요. 가장 많을 때를 100으로 봤어요. 사람마다 달라요.",
       b:`<p>바이러스가 먼저 늘고, 면역이 뒤따라 힘을 내요. 열, 콧물, 목 아픔 같은 증상은 대부분 <b>면역이 싸우면서</b> 생겨요. 그래서 바이러스가 줄어든 뒤에도 증상이 조금 남아요.</p>`,
       c:S=>{ const d=S.day; return ctl(range("감기에 걸린 뒤","day",d,0,10,1,d+"일째","0일","10일"))+`<p>${d<2?"바이러스가 늘고 있지만 아직 멀쩡해요. 이때도 남에게 옮길 수 있어요.":d<4?"면역이 <b>힘껏 싸워요</b>. 증상이 가장 심한 때예요.":d<7?"바이러스는 거의 사라졌고 증상도 줄어요. 기침은 조금 더 가기도 해요.":"감기는 보통 <b>일주일 안팎</b>이면 나아요."}</p>`; },
       r:`숨쉬기 힘들거나, 열이 며칠째 내리지 않거나, 나아지다가 다시 나빠지면 병원에서 살펴보는 게 좋아요.`,
       scene:S=>{ const V=chart(COLD.map(a=>a[0]),{y:-115,sp:40,w:30,d:40,unit:1.5,id:"cv",lag:25,tone:d=>d===S.day?"sun":"bad"}), I=chart(COLD.map(a=>a[1]),{y:115,sp:40,w:30,d:40,unit:1.5,id:"ci",lag:25,tone:d=>d===S.day?"sun":"violet"});
         return {B:[...V,...I],L:[above(V[S.day],"바이러스 "+Math.round(COLD[S.day][0]),{tone:"bad"}),above(I[S.day],"면역 "+Math.round(COLD[S.day][1]),{tone:"sun"}),{id:"d0",x:-200,y:150,z:0,dy:30,text:"0일",tone:"mute"},{id:"d10",x:200,y:150,z:0,dy:30,text:"10일",tone:"mute"}],V:[[-240,-140,0],[240,190,170]]}; }}
    ]};
})();

const VACCINE=(()=>{
  const GOAL=1e5, DT=8/24, MEM=[100,1000,10000], grow=(s,t)=>Math.min(GOAL,s*Math.pow(2,t/DT)), need=s=>Math.log2(GOAL/s)*DT;
  const KINDS=[["약하게 만든 것","살아 있지만 아주 약하게 만든 바이러스예요. 진짜와 많이 닮아 면역이 오래가는 편이에요. 면역이 아주 약한 사람에게는 쓰지 않기도 해요.","약한 바이러스"],["힘을 없앤 것","열이나 약품으로 바이러스가 늘지 못하게 만들었어요. 늘지 못하니 여러 번 맞아야 할 때가 많아요.","늘지 못하는 바이러스"],["조각만","바이러스 겉의 조각만 만들어 넣어요. 면역은 이 조각의 모양을 익혀요.","겉 조각"],["설계도 (mRNA)","조각을 만드는 설계도를 넣어요. 세포가 잠깐 조각을 만들고 설계도는 곧 분해돼요. 우리 몸의 DNA에 섞이지 않아요.","조각의 설계도"]];
  const GAPS=[0,1,4,8], ab=(t,g)=>{ const d1=t<0?0:t<2?20*(t/2)**2:20*.5**((t-2)/8); if(!g||t<g) return d1; const A=20+100*(1-Math.exp(-g/2)), u=t-g; return d1+(u<1?A*u*u:A*.5**((u-1)/10)); };
  const dose=memo(g=>{ const v=seq(21,t=>ab(t,g)); return {v,peak:Math.max(...v),wk:v.filter(x=>x>=40).length}; });
  const R0S=[1.5,2,3,4,6,9,12,15], RR=S=>R0S[S.r0]*(1-S.cov/100), who=v=>v<1?"1명 미만":big(v)+"명";
  // 256명 마을: 면역 있는 사람을 뽑고, 첫 환자부터 세대마다 퍼뜨려요 (R₀=3)
  const NV=256, R3=3;
  const town=memo((cov,run)=>{ const r=rng(500+run*131+cov), n=Math.round(NV*cov/100), idx=seq(NV,i=>i); for(let i=NV-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [idx[i],idx[j]]=[idx[j],idx[i]]; }
    const vac=new Set(idx.slice(0,n)), gen=Array(NV).fill(-1), st=idx[n]; gen[st]=0; let cur=[st], g=0;
    while(cur.length){ const nx=[]; for(const a of cur){ const k=poisson(r,R3); for(let j=0;j<k;j++){ let b=Math.floor(r()*(NV-1)); if(b>=a) b++; if(!vac.has(b)&&gen[b]<0){ gen[b]=g+1; nx.push(b); } } } cur=nx; if(nx.length) g++; }
    return {vac,gen,st,max:g,n:gen.filter(x=>x>=0).length}; });
  const avg=memo(cov=>mean(seq(40,k=>town(cov,1000+k).n)));
  const fit=S=>S.nv?1:Math.pow(.7,S.yr);
  const GRP=[500,5000,50000], trial=memo((g,t)=>{ const r=rng(900+t*17+g); let a=0,b=0; for(let i=0;i<GRP[g];i++){ if(r()<.02) a++; if(r()<.004) b++; } return {a,b}; }), eff=({a,b})=>a?Math.round((1-b/a)*100)+"%":"알 수 없어요";
  const SE=[["주사 맞은 팔","면역 세포가 주사 자리로 모여요. 붓고 뻐근한 건 <b>흔한 반응</b>이에요."],["미열과 피곤함","면역 신호가 온몸에 퍼지면 감기 기운처럼 느껴질 수 있어요. 대개 하루 이틀이면 지나가요."],["아주 드문 심한 반응","심한 알레르기 반응은 <b>아주 드물어요</b>. 그래서 맞은 뒤 15~30분쯤 그 자리에서 지켜봐요. 숨쉬기 힘들거나 얼굴이 부으면 바로 도움을 받아야 해요."]];
  return {id:"vaccine",title:"미리 연습하기",sub:"진짜 병을 만나기 전에 면역이 연습 상대와 미리 겨뤄 봐요.",legend:EX,key:"백신 예방 접종 기억 세포 mRNA 재생산수 R0 집단 면역 독감 효과 위약 부작용",
    init:()=>({step:0,mem:1,vk:0,gap:2,r0:2,cov:0,gen:99,run:0,yr:1,nv:0,grp:0,tr:0,se:0}),
    enter:S=>{ S.gen=99; }, changed:(S,k)=>{ if(k==="cov") S.gen=99; },
    acts:{spread:S=>{ const m=town(S.cov,S.run).max; S.gen=S.gen>=m?0:S.gen+1; if(S.gen>=m) return false; }, vxAgain:S=>{ S.run++; S.gen=99; }, vxTry:S=>{ S.tr++; }},
    goals:[["기억 세포가 빠른 까닭",0],["연습 상대를 만드는 방법",1],["두 번 맞는 까닭",2],["퍼지는 수와 집단 면역 문턱",3],["모의실험으로 보는 집단 면역",4],["해마다 맞는 까닭",5],["효과를 재는 법",6],["흔한 부작용의 정체",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["처음",num1(need(10))+"일",0],["다시 만났을 때",num1(need(MEM[S.mem]))+"일",1]];
      if(s===1) return [["넣는 것",KINDS[S.vk][2],1]];
      if(s===2){ const d=dose(GAPS[S.gap]); return [["가장 높은 항체",Math.round(d.peak)+"",1],["기준을 넘은 기간",d.wk+"주",0]]; }
      if(s===3) return [["실제 재생산수 R",RR(S).toFixed(2),1],["집단 면역 문턱",pct(1-1/R0S[S.r0]),0]];
      if(s===4){ const t=town(S.cov,S.run), g=Math.min(S.gen,t.max); return [["면역 있는 사람",S.cov+"%",0],["이번에 걸린 사람",t.gen.filter(x=>x>=0&&x<=g).length+"명",1],["40개 마을 평균",num1(avg(S.cov))+"명",0]]; }
      if(s===5) return [["바뀐 햇수",S.yr+"년",0],["들어맞는 정도",pct(fit(S)),1]];
      if(s===6){ const t=trial(S.grp,S.tr); return [["가짜 주사 쪽",num(t.a)+"명",0],["백신 쪽",num(t.b)+"명",0],["계산한 효과",eff(t),1]]; }
      return [["반응",SE[S.se][0],1],["흔한가요?",S.se<2?"흔해요":"아주 드물어요",0]]; },
    steps:[
      {n:"빨라지는 까닭",k:"직접 해보기",h:"출발점이 크면 금방 충분해져요",legend:"숫자는 예시예요. 세포가 8시간마다 두 배가 되고 10만 개면 충분하다고 봤어요.",
       b:`<p>처음 만난 침입자에 딱 맞는 세포는 몇 개뿐이라, 두 배씩 늘어 충분해지기까지 며칠이 걸려요. 한번 이겨 내면 <b>기억 세포</b>가 많이 남아서 다음에는 출발점이 달라요.</p>`,
       c:S=>{ const s=MEM[S.mem]; return ctl(picks("기억 세포로 남은 수","mem",MEM.map(v=>num(v)+"개"),S.mem))+`<p>10개에서 시작하면 <b>${num1(need(10))}일</b>, ${num(s)}개에서 시작하면 <b>${num1(need(s))}일</b> 걸려요. 출발점이 ${num(s/10)}배라서 두 배 되기를 ${num1(Math.log2(s/10))}번 덜 해도 돼요.</p>`; },
       r:`기억 세포는 수만 많은 게 아니라 깨어나는 것도 빨라요. 그래서 다시 만나면 모르고 지나가거나 가볍게 앓고 끝나기 쉬워요.`,
       scene:S=>{ const s=MEM[S.mem], T=seq(6,i=>i), a=chart(T.map(t=>Math.log10(grow(10,t))),{x:-300,sp:48,w:36,d:50,unit:30,id:"m0",lag:30,tone:i=>grow(10,T[i])>=GOAL?"green":"steel"}), b=chart(T.map(t=>Math.log10(grow(s,t))),{x:60,sp:48,w:36,d:50,unit:30,id:"m1",lag:30,tone:i=>grow(s,T[i])>=GOAL?"green":"acc"});
         return {B:[...a,...b],L:[under(a[0],"처음 10개",{tone:"mute",id:"r0"}),under(b[0],`기억 ${num(s)}개`,{tone:"sun",id:"r1"}),above(a[5],"5일",{tone:"mute"}),above(b[5],"5일",{tone:"mute"}),{id:"gl",x:0,y:150,z:0,dy:40,text:"초록: 10만 개 넘음",tone:"ok"}],V:[[-320,-40,0],[320,120,160]]}; }},
      {n:"연습 상대",k:"직접 해보기",h:"진짜 대신 연습 상대를 보여 줘요",legend:"원리를 보여 주는 단순한 그림이에요.",
       b:`<p>백신은 병을 일으키지 않거나 아주 약한 <b>연습 상대</b>예요. 면역은 연습 상대의 모양을 익히고 기억 세포를 남겨요. 연습 상대를 만드는 방법은 여러 가지예요.</p>`,
       c:S=>ctl(picks("백신의 종류","vk",KINDS.map(k=>k[0]),S.vk))+`<p>${KINDS[S.vk][1]}</p>`,
       r:`어느 방법이든 목표는 같아요. 면역이 침입자의 겉모양을 미리 익혀 두는 거예요.`,
       scene:S=>{ const w=part("wbc","bc",220,0,{ab:1,m:"acc",w:80,d:66,h:104}), B=[w], L=[under(w,"모양을 익히는 B세포",{tone:"sun"})]; let src;
         if(S.vk<2){ src=part("virus","vx",-200,0,{w:70,d:56,h:90,off:S.vk}); B.push(src); L.push(under(src,S.vk?"늘지 못해요":"아주 약해요",{tone:"mute"})); }
         if(S.vk===2){ src=part("pad","sp",-200,0,{w:120,d:100,h:4}); B.push(src,...[[-230,-20],[-175,-25],[-200,25]].map(([x,y],i)=>({id:"pc"+i,x:x-11,y:y-11,z:4,w:22,d:22,h:28,...CYL,tone:"bad"}))); L.push(under(src,"겉 조각만",{tone:"mute"})); }
         if(S.vk===3){ const dc=part("doc","plan",-290,0,{w:44,d:18,h:56}), ce=part("cellO","ce",-90,0,{w:96,d:66,h:112}); src=ce; B.push(dc,ce,...[[-20,-40],[0,30]].map(([x,y],i)=>({id:"pc"+i,x:x-10,y:y-10,z:4,w:20,d:20,h:26,...CYL,tone:"bad"}))); L.push(under(dc,"설계도",{tone:"mute"}),under(ce,"우리 세포가 조각을 만들어요",{tone:"mute"})); }
         const W=[{...link(src,w),arrow:1,flow:go2(1.6,"acc",2)}]; if(S.vk===3) W.unshift({...link(B.find(b=>b.id==="plan"),src),arrow:1});
         return {B,L,W,V:[[-320,-90,0],[290,90,0]]}; }},
      {n:"두 번 맞기",k:"직접 해보기",h:"두 번째에 훨씬 크게 올라요",legend:"숫자는 설명을 위해 만든 예시예요. 막대 하나가 1주예요.",
       b:`<p>첫 주사로 생긴 기억 세포는 아직 수가 적고 덜 다듬어졌어요. 몇 주 뒤 한 번 더 맞으면 기억 세포가 <b>크게 늘고</b> 항체도 더 높이, 더 오래 남아요.</p>`,
       c:S=>{ const g=GAPS[S.gap], d=dose(g); return ctl(picks("두 번째 주사","gap",["한 번만","1주 뒤","4주 뒤","8주 뒤"],S.gap))+`<p>가장 높을 때 <b>${Math.round(d.peak)}</b>, 기준 40을 넘은 기간은 20주 가운데 <b>${d.wk}주</b>예요. ${!g?"한 번만 맞으면 높이 오르지 못해요.":g===1?"너무 빨리 맞으면 첫 주사의 기억 세포가 덜 자라서 덜 올라요.":"기억 세포가 자란 뒤라 훨씬 높이 올라요."}</p>`; },
       r:`백신마다 맞는 횟수와 간격이 달라요. 시험으로 효과가 좋은 간격을 찾아 정해요.`,
       scene:S=>{ const g=GAPS[S.gap], d=dose(g), B=chart(d.v,{sp:22,w:16,d:44,unit:1.3,id:"ab",lag:18,tone:t=>t===0||(g&&t===g)?"sun":d.v[t]>=40?"acc":"steel"});
         return {B,L:[above(B[0],"첫 주사",{tone:"sun"}),...(g?[above(B[g],"두 번째",{tone:"sun",dy:-26-Math.max(0,d.v[g+1]-d.v[g])*1.3})]:[]),{id:"th",x:200,y:70,z:0,dy:30,text:"진한 막대: 기준 40을 넘음",tone:"sun"},{id:"wk",x:-220,y:70,z:0,dy:30,text:"0주",tone:"mute"}],V:[[-250,-40,0],[260,100,175]]}; }},
      {n:"퍼지는 수",k:"직접 해보기",h:"한 사람이 몇 사람에게 옮기나요?",legend:"평균으로 계산했어요. 실제로는 만나는 사람과 행동에 따라 달라요.",
       b:`<p>아무도 면역이 없을 때 환자 한 명이 평균 몇 명에게 옮기는지가 <b>기초 재생산수</b> R₀예요. 면역 있는 사람에게는 옮지 않으니 실제 수는 R = R₀ × (면역 없는 비율)이에요.</p>`,
       c:S=>{ const R=RR(S), th=1-1/R0S[S.r0]; return ctl(range("기초 재생산수 R₀","r0",S.r0,0,7,1,String(R0S[S.r0]),"1.5","15")+range("면역 있는 사람","cov",S.cov,0,95,5,S.cov+"%","0%","95%"))+`<p>R = ${R0S[S.r0]} × ${(1-S.cov/100).toFixed(2)} = <b>${R.toFixed(2)}</b>. ${Math.abs(R-1)<1e-9?"딱 1이라 늘지도 줄지도 않아요.":R<1?"1보다 작아서 세대마다 환자가 줄어요.":"1보다 커서 세대마다 늘어요."} 문턱은 1 − 1/R₀ = <b>${pct(th)}</b>예요.</p>`; },
       r:`면역이 문턱을 넘으면 퍼지지 못해요. 아주 잘 옮는 홍역은 95% 가까이 면역이 필요하다고 해요.`,
       scene:S=>{ const R=RR(S), v=seq(7,g=>Math.pow(R,g)), B=chart(v.map(x=>Math.max(0,Math.log10(x)+2)),{sp:72,w:50,d:56,unit:22,id:"gn",lag:40,tone:g=>g===0?"sun":R<1-1e-9?"green":"bad"});
         return {B,L:[above(B[0],"첫 환자 1명",{tone:"sun"}),above(B[6],`6세대 ${who(v[6])}`,{tone:R<1-1e-9?"ok":"bad"}),{id:"gx",x:0,y:80,z:0,dy:34,text:"세대 →",tone:"mute"}],V:[[-240,-40,0],[240,110,200]]}; }},
      {n:"모두가 맞으면",k:"직접 해보기",h:"면역의 벽이 퍼짐을 막아요",legend:"정해진 씨앗으로 돌린 작은 모의실험이에요.",
       b:`<p>256명이 사는 마을에 환자 한 명이 왔어요(R₀ = 3). 면역 있는 사람(초록)은 옮지도, 옮기지도 않아요.</p>`,
       c:S=>{ const t=town(S.cov,S.run), g=Math.min(S.gen,t.max), a=avg(S.cov); return ctl(range("면역 있는 사람","cov",S.cov,0,95,5,S.cov+"%","0%","95%")+GAP+playBtn("spread","퍼지는 모습 보기",500)+act("vxAgain","다른 마을로",1))+`<p>${g<t.max?`${g}번째 세대까지 퍼졌어요.`:`이 마을에서는 <b>${t.n}명</b>이 걸렸어요.`} ${S.cov>=70?"문턱 67%를 넘어 대부분 금방 멈춰요.":S.cov>=50?"문턱 가까이라 번지기도, 멈추기도 해요.":"문턱 67%보다 한참 낮아 크게 번지기 쉬워요."}</p>`; },
       r:`둘레에 면역이 많으면 백신을 맞을 수 없는 아기도 함께 지켜져요. 이걸 집단 면역이라고 해요.`,
       scene:S=>{ const t=town(S.cov,S.run), g=Math.min(S.gen,t.max), B=seq(NV,i=>{ const v=t.vac.has(i), s=t.gen[i]>=0&&t.gen[i]<=g; return part("bar","t"+i,-180+(i%16)*24,-180+Math.floor(i/16)*24,{w:18,d:18,h:i===t.st?34:s?24:v?12:6,m:i===t.st?"sun":s?"bad":v?"green":"steel"}); });
         return {B,L:[above(B[t.st],"첫 환자",{tone:"sun"})],V:[[-200,-200,0],[200,200,40]]}; }},
      {n:"해마다",k:"직접 해보기",h:"독감은 겉모양을 조금씩 바꿔요",legend:"숫자는 설명을 위해 만든 예시예요.",
       b:`<p>독감 바이러스는 늘어날 때 설계도가 조금씩 틀리게 베껴져서 겉모양이 해마다 바뀌어요. 그래서 세계보건기구가 해마다 유행할 모양을 골라 백신을 새로 만들어요.</p>`,
       c:S=>ctl(range("백신을 맞은 뒤","yr",S.yr,0,4,1,S.yr+"년","올해","4년 뒤")+picks("백신","nv",["예전 백신 그대로","그해 새 백신"],S.nv))+`<p>${S.nv?"그해 유행할 모양에 맞춰 새로 만든 백신이라 다시 잘 들어맞아요.":S.yr?`${S.yr}년 사이 겉모양이 바뀌어 예전 항체가 들어맞는 정도가 <b>${pct(fit(S))}</b>로 줄었어요.`:"올해 유행하는 모양과 똑같아요."}</p>`,
       r:`독감 백신으로 생긴 면역은 몇 달에 걸쳐 조금씩 줄기도 해요.`,
       scene:S=>{ const w=part("wbc","ab",-250,0,{ab:1,m:"acc",w:76,d:62,h:98}), v=part("virus","vf",-70,0,{w:60+S.yr*4,d:48,h:76+S.yr*6,off:fit(S)<.4?1:0}), B=chart(seq(5,y=>S.nv&&y===S.yr?1:Math.pow(.7,y)),{x:110,sp:48,w:34,d:50,unit:150,id:"yf",lag:30,tone:y=>y===S.yr?"sun":"steel"});
         return {B:[w,v,...B],L:[under(w,"예전에 만든 항체",{tone:"mute"}),above(v,S.yr?`${S.yr}년 뒤의 모양`:"올해의 모양",{tone:fit(S)<.5?"bad":"sun"}),above(B[S.yr],pct(fit(S)),{tone:"sun"}),under(B[2],"들어맞는 정도")],W:[{...link(w,v),tone:fit(S)>.6?"acc":"mute"}],V:[[-300,-60,0],[320,60,170]]}; }},
      {n:"효과 재기",k:"직접 해보기",h:"두 무리를 견줘서 재요",legend:"정해진 씨앗으로 돌린 모의실험이에요. 진짜 효과는 80%로 정했어요.",
       b:`<p>사람들을 제비뽑기로 두 무리로 나눠요. 한쪽은 백신, 다른 쪽은 <b>가짜 주사</b>(위약)를 맞고, 누가 어느 쪽인지 모르게 해요. 그리고 몇 명이 병에 걸리는지 세요.</p>`,
       c:S=>{ const t=trial(S.grp,S.tr); return ctl(picks("한 무리의 사람 수","grp",GRP.map(v=>num(v)+"명"),S.grp)+act("vxTry","다시 해 보기",1))+`<p>가짜 주사 쪽 ${num(t.a)}명, 백신 쪽 ${num(t.b)}명이 걸렸어요. 효과 = 1 − ${num(t.b)} ÷ ${num(t.a)} = <b>${eff(t)}</b>. ${S.grp===0?"사람이 적으면 해 볼 때마다 값이 크게 흔들려요.":S.grp===1?"꽤 믿을 만해졌어요. 여러 번 해 보세요.":"사람이 많으니 진짜 값 80%에 가까워요."}</p>`; },
       r:`실제 시험에는 수만 명이 참여하기도 해요. 허가 뒤에도 드문 부작용이 없는지 계속 살펴봐요.`,
       scene:S=>{ const t=trial(S.grp,S.tr), mx=Math.max(1,t.a,t.b), ga=part("crowd","ga",-170,-90,{n:12,w:150,d:110}), gb=part("crowd","gb",-170,90,{n:12,w:150,d:110}), ba=part("bar","ba",110,-90,{w:70,d:70,h:6+t.a/mx*150,m:"steel",grow:1}), bb2=part("bar","bb",110,90,{w:70,d:70,h:6+t.b/mx*150,m:"acc",grow:1});
         return {B:[ga,gb,ba,bb2],L:[under(ga,"가짜 주사"),under(gb,"백신",{tone:"sun"}),above(ba,`걸린 사람 ${num(t.a)}명`,{tone:"mute"}),above(bb2,`걸린 사람 ${num(t.b)}명`,{tone:"sun"}),{id:"ef",x:280,y:0,z:0,dy:0,text:`효과 ${eff(t)}`,tone:"ok"}],V:[[-260,-160,0],[330,170,170]]}; }},
      {n:"흔한 부작용",k:"직접 해보기",h:"팔이 뻐근한 건 면역이 일하는 신호",legend:"원리를 보여 주는 단순한 그림이에요.",
       b:`<p>주사 맞은 자리가 붓고 아프거나, 미열과 피곤함이 생길 수 있어요. 면역이 연습을 시작하면서 생기는 반응이라 보통 며칠 안에 사라져요.</p>`,
       c:S=>ctl(picks("어떤 반응일까요?","se",SE.map(s=>s[0]),S.se))+`<p>${SE[S.se][1]}</p>`,
       r:`반응이 없다고 면역이 안 생긴 건 아니에요. 반응의 세기는 사람마다 달라요. 걱정되는 증상은 접종한 곳이나 의사에게 물어봐요.`,
       scene:S=>{ const f=part("figure","fg",-110,0,{h:220,at:[[["arm",1]],[["head",1],["chest",.7]],[["neck",1],["chest",1],["head",.6]]][S.se]}), B=[f], L=[under(f,["주사 맞은 자리","온몸","온몸"][S.se],{tone:"sun"})];
         if(S.se===0){ const w=part("wbc","wb",130,0,{ab:1,m:"acc",w:70,d:58,h:90}); B.push(w); L.push(above(w,"모여드는 면역 세포",{tone:"mute"})); }
         if(S.se===1){ const t=part("body4Thermo","th",140,0,{w:40,d:30,h:180,t:.5}); B.push(t); L.push(under(t,"미열",{tone:"mute"})); }
         if(S.se===2){ const c=part("clock","ck",140,0,{t:.25,st:"bad"}); B.push(c); L.push(under(c,"15~30분 지켜보기",{tone:"bad"})); }
         return {B,L,V:[[-180,-60,0],[220,60,230]]}; }}
    ]};
})();

const ALLERGY=(()=>{
  const sym=f=>f<.2?"거의 없어요":f<.5?"코가 간질간질":f<.8?"콧물과 가려운 눈":"코가 꽉 막혀요", trig=S=>1-Math.exp(-.25*S.pol);
  const CH=[50,90,99,99.9], NT=10000;
  const school=memo(c=>{ const r=rng(77); let self=0,esc=0; for(let i=0;i<NT;i++){ if(r()<.3){ self++; if(r()>=CH[c]/100) esc++; } } return {self,esc}; });
  // 형제자매 1,000쌍: 엄마와 아빠에게서 HLA 묶음을 하나씩 받아요
  const PAIRS=(()=>{ const r=rng(58); return seq(1000,()=>{ const m=[r()<.5?0:1,r()<.5?0:1], d=[r()<.5?0:1,r()<.5?0:1]; return [m,d,(m[0]===m[1])+(d[0]===d[1])]; }); })(), sib=k=>PAIRS.filter(p=>p[2]===k).length;
  const DON=["일란성 쌍둥이","형제자매","남"], HM=["acc","violet"], HD=["sun","green"];
  const flags=S=>{ if(S.don===0) return {me:[0,0],you:[HM[0],HD[0]],k:2}; if(S.don===2) return {you:["teal","steel"],k:0}; const p=PAIRS[S.pr%1000]; return {you:[HM[p[0][1]],HD[p[1][1]]],mine:[HM[p[0][0]],HD[p[1][0]]],k:p[2]}; };
  // 친구 세균이 자리를 차지하면 나쁜 세균이 자라기 어려워요 (하루 단위로 10일)
  const gut=memo(fr=>{ const F=fr/100; let I=.01; for(let i=0;i<1000;i++){ I+=(1.5*I*(1-F-I)-1.2*F*I)/100; I=Math.max(0,I); } return Math.round(I*100); });
  const SLOT=(()=>{ const r=rng(19), a=seq(20,i=>i); for(let i=19;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  return {id:"allergy",title:"엉뚱한 상대와 싸우기",sub:"해롭지 않은 것이나 우리 몸을 적으로 착각하면 면역이 오히려 탈이 돼요.",legend:EX,key:"알레르기 꽃가루 IgE 비만세포 히스타민 아나필락시스 자가 면역 이식 거부 반응 HLA 장내 세균 위생 가설",
    init:()=>({step:0,who:1,pol:4,ana:0,chk:2,don:1,pr:0,frd:7,hy:0}),
    acts:{alPair:S=>{ S.pr++; }},
    goals:[["꽃가루를 적으로 착각하기",0],["히스타민이 하는 일",1],["아주 급한 반응",2],["자기 몸을 공격하는 병",3],["장기 이식과 거부 반응",4],["몸속 친구 세균",5],["위생 가설과 그 한계",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["꽃가루를",S.who?"적으로 봐요":"무시해요",1],["비만세포의 IgE",S.who?"붙었어요":"없어요",0]];
      if(s===1) return [["터진 비만세포",pct(trig(S)),1],["증상",sym(trig(S)),0]];
      if(s===2) return [["퍼진 곳",S.ana?"온몸":"코와 눈",1],["숨길",S.ana?"부을 수 있어요":"괜찮아요",0]];
      if(s===3){ const a=school(S.chk); return [["시험 본 T세포",num(NT)+"개",0],["우리 몸에 반응",num(a.self)+"개",0],["빠져나간 세포",num(a.esc)+"개",1]]; }
      if(s===4){ const f=flags(S); return [["깃발이 같은 정도",["모두 달라요","반만 같아요","모두 같아요"][f.k],1],["모두 같은 형제자매",sib(2)/10+"%",0]]; }
      if(s===5) return [["친구 세균",S.frd*10+"%",0],["열흘 뒤 나쁜 세균",gut(S.frd*10)+"%",1]];
      return [["알레르기가 는 까닭",S.hy?"하나로 단정 못 해요":"가설 하나",1]]; },
    steps:[
      {n:"엉뚱한 적",k:"직접 해보기",h:"꽃가루를 침입자로 착각해요",legend:"원리를 보여 주는 단순한 그림이에요.",
       b:`<p>꽃가루는 해롭지 않아요. 그런데 어떤 사람의 면역은 꽃가루를 침입자로 여기고 <b>IgE</b>라는 항체를 만들어요. 이 항체는 <b>비만세포</b>에 붙어 다음 만남을 기다려요.</p>`,
       c:S=>ctl(picks("누구의 몸일까요?","who",["알레르기가 없는 사람","알레르기가 있는 사람"],S.who))+`<p>${S.who?"처음 만났을 때 IgE를 만들어 비만세포에 붙여 둬요. 이때는 아직 <b>아무 증상이 없어요.</b>":"면역이 꽃가루를 <b>그냥 둬요</b>. 아무 일도 일어나지 않아요."}</p>`,
       r:`비만세포의 ‘비만’은 살이 찐다는 뜻이 아니에요. 알갱이가 가득 차 부풀어 보여서 붙은 이름이에요.`,
       scene:S=>{ const P=[-70,0,70].map((y,i)=>part("body4Pollen","pl"+i,-280,y,{w:44,d:36,h:50})), w=part("wbc","bc",-60,0,{ab:1,m:S.who?"acc":"white",w:74,d:60,h:94}), m=part("body4Mast","ms",200,0,{ige:S.who?5:0,w:90,d:70,h:110});
         return {B:[...P,w,m],L:[under(P[2],"꽃가루"),above(w,S.who?"적이다!":"괜찮아",{tone:S.who?"bad":"ok"}),under(m,"비만세포"),...(S.who?[above(m,"IgE가 붙었어요",{tone:"sun",dy:-30})]:[])],W:[{...link(P[1],w),flow:go2(1.6,"sun",2)},{...link(w,m),arrow:S.who?1:0,tone:S.who?"road":"cut",flow:S.who?go2(1.4,"acc",2):null}],V:[[-320,-80,0],[280,80,0]]}; }},
      {n:"히스타민",k:"직접 해보기",h:"알갱이가 터지며 증상이 생겨요",legend:"숫자는 설명을 위해 만든 예시예요.",
       b:`<p>꽃가루를 다시 만나면 비만세포 위의 IgE에 꽃가루가 걸려요. 그러면 비만세포가 알갱이 속 <b>히스타민</b>을 쏟아요. 히스타민은 핏줄을 넓히고 물이 새게 해서 붓고 가렵게 해요.</p>`,
       c:S=>{ const f=trig(S); return ctl(range("들이마신 꽃가루","pol",S.pol,0,10,1,["없음","조금","보통","많이","아주 많이"][Math.min(4,Math.ceil(S.pol/2.5))],"없음","아주 많이"))+`<p>비만세포의 <b>${pct(f)}</b>가 알갱이를 쏟았어요. ${["아직 증상이 거의 없어요.","코가 간질간질하고 재채기가 나요.","콧물이 흐르고 눈이 가렵고 부어요.","코가 꽉 막히고 눈물이 줄줄 나요."][f<.2?0:f<.5?1:f<.8?2:3]}</p>`; },
       r:`항히스타민제는 히스타민이 붙는 자리를 막는 약이에요. 꽃가루가 많은 날일수록 알갱이를 쏟는 비만세포도 많아져요.`,
       scene:S=>{ const f=trig(S), M=[-1,0,1].map(i=>part("body4Mast","ms"+i,i*200,-60,{ige:5,pop:Math.max(0,Math.min(1,f*3-(i+1))),w:90,d:70,h:110})), np=Math.ceil(S.pol/2), P=seq(np,i=>part("body4Pollen","pl"+i,-240+i*120,-200,{w:34,d:28,h:38})), v=part("vessel","vs",120,170,{w:300,d:70,h:44+f*30,open:.55+f*.35});
         return {B:[...P,...M,v],L:[...(np?[above(P[0],"꽃가루",{tone:"mute"})]:[]),under(M[0],"비만세포"),under(v,f>.3?"핏줄이 넓어지고 물이 새요":"핏줄",{tone:f>.3?"bad":"mute"})],V:[[-300,-230,0],[300,220,0]]}; }},
      {n:"급한 반응",k:"개념",h:"온몸에 한꺼번에 퍼지면 위험해요",legend:"원리를 보여 주는 단순한 그림이에요.",
       b:`<p>드물게 히스타민 같은 물질이 <b>온몸에서 한꺼번에</b> 쏟아지기도 해요. 이걸 <b>아나필락시스</b>라고 해요. 몇 분 안에 숨길이 붓고 혈압이 떨어질 수 있어요.</p>`,
       c:S=>ctl(picks("반응이 일어난 곳","ana",["코와 눈","온몸"],S.ana))+`<p>${S.ana?"숨쉬기 힘들거나, 입술과 목이 붓거나, 어지럽다면 <b>바로 도움을 받아야 해요.</b>":"꽃가루가 닿은 코와 눈에서만 일어나는 반응이에요."}</p>`,
       r:`음식, 벌에 쏘임, 일부 약이 원인이 될 수 있어요. 무엇에 반응하는지는 사람마다 달라요.`,
       scene:S=>{ const f=part("figure","fg",-60,0,{h:230,at:S.ana?[["head",1],["neck",1],["chest",1],["belly",.8],["arm",.8],["leg",.7]]:[["head",.8]]}), v=part("vessel","vs",230,-90,{w:150,d:60,h:S.ana?60:40,open:S.ana?.9:.6});
         return {B:[f,v],L:[under(f,S.ana?"온몸에서 한꺼번에":"코와 눈에서만",{tone:S.ana?"bad":"sun"}),above(v,S.ana?"혈압이 떨어져요":"핏줄은 그대로",{tone:S.ana?"bad":"mute"})],V:[[-150,-150,0],[320,80,240]]}; }},
      {n:"자기를 공격",k:"직접 해보기",h:"우리 편을 적으로 보는 실수",legend:"비율은 설명을 위해 만든 예시예요. 정해진 씨앗으로 뽑았어요.",
       b:`<p>T세포는 <b>가슴샘</b>(흉선)이라는 학교에서 시험을 봐요. 우리 몸 조각에 세게 반응하는 세포는 여기서 걸러져요. 몇몇이 빠져나가 우리 몸을 공격하면 <b>자가 면역 질환</b>이 생길 수 있어요.</p>`,
       c:S=>{ const a=school(S.chk); return ctl(range("시험이 걸러 내는 비율","chk",S.chk,0,3,1,CH[S.chk]+"%","50%","99.9%"))+`<p>새 T세포 ${num(NT)}개 가운데 ${num(a.self)}개가 우리 몸에 반응했어요. 시험이 ${CH[S.chk]}%를 걸러 내도 <b>${num(a.esc)}개</b>가 빠져나가요.</p>`; },
       r:`빠져나간 세포도 대부분은 조절 T세포 같은 다른 브레이크가 붙잡아요. 제1형 당뇨는 인슐린을 만드는 세포를 면역이 공격하는 병이에요.`,
       scene:S=>{ const a=school(S.chk), t=part("tower","sc",-140,0,{w:110,d:96,h:140,icon:"check"}), nw=part("wbc","nw",-330,0,{ab:1,w:60,d:50,h:78}), ok=part("wbc","ok",90,-110,{ab:1,m:"acc",w:66,d:54,h:86}), b=part("bar","es",90,110,{w:66,d:66,h:6+Math.log10(a.esc+1)*55,m:"bad",grow:1}), c=part("cellO","me",270,110,{w:90,d:60,h:104,m:a.esc>100?"#e9cfc8":"#fbdcd0"});
         return {B:[nw,t,ok,c,b],L:[under(nw,"새 T세포"),above(t,"가슴샘 학교",{tone:"sun"}),above(ok,"통과",{tone:"ok"}),above(b,`빠져나감 ${num(a.esc)}개`,{tone:"bad"}),under(c,"우리 몸 세포")],W:[{...link(nw,t),arrow:1},{...link(t,ok,{turn:"x"}),arrow:1,flow:go2(1.6,"green",2)},{...link(t,b,{turn:"x"}),arrow:1,tone:"bad"},{...link(b,c),arrow:1,tone:"bad",flow:a.esc?go2(1.6,"bad",1):null}],V:[[-360,-170,0],[320,170,0]]}; }},
      {n:"장기 이식",k:"직접 해보기",h:"남의 세포에 달린 깃발을 알아봐요",legend:"형제자매의 값은 정해진 씨앗으로 1,000쌍을 뽑아 계산했어요.",
       b:`<p>세포는 겉에 <b>HLA</b>라는 깃발을 달고 있어요. 면역은 이 깃발로 우리 편을 알아봐요. 남의 장기를 옮겨 심으면 깃발이 달라서 공격하기도 해요. 이걸 <b>거부 반응</b>이라고 해요.</p>`,
       c:S=>{ const f=flags(S); return ctl(picks("장기를 주는 사람","don",DON,S.don)+(S.don===1?act("alPair","다른 형제 보기",1):""))+`<p>${S.don===0?"깃발이 <b>똑같아서</b> 거부 반응이 거의 없어요.":S.don===1?`엄마와 아빠에게서 깃발 묶음을 하나씩 받아요. 1,000쌍을 뽑아 보면 모두 같은 쌍이 <b>${sib(2)}쌍</b>, 반만 같은 쌍이 ${sib(1)}쌍이에요.`:"깃발이 모두 맞는 남은 아주 드물어요. 그래서 맞는 사람을 넓게 찾고, 면역을 누그러뜨리는 약을 함께 써요."}</p>`; },
       r:`조혈모세포(골수) 이식은 깃발이 맞는 게 특히 중요해서, 형제자매부터 찾고 기증 등록자 가운데서도 찾아요.`,
       scene:S=>{ const f=flags(S), a=part("cellO","me",-200,30,{w:100,d:70,h:118}), b=part("cellO","you",200,30,{w:100,d:70,h:118,m:"#f3e1c9"}), mine=f.mine||[HM[0],HD[0]], fa=mine.map((m,i)=>part("bar","fa"+i,-200+(i?18:-18),30,{z:112,w:20,d:20,h:30,m})), fb=f.you.map((m,i)=>part("bar","fb"+i,200+(i?18:-18),30,{z:112,w:20,d:20,h:30,m})), w=part("wbc","ck",0,-120,{ab:1,m:"acc",w:70,d:58,h:90});
         return {B:[w,a,b,...fa,...fb],L:[under(a,"받는 사람"),under(b,DON[S.don]),above(w,["모두 달라요","반만 같아요","모두 같아요"][f.k],{tone:["bad","sun","ok"][f.k]})],W:[{p:[[-25,-95,40],[-160,5,40]],tone:"mute"},{p:[[25,-95,40],[160,5,40]],tone:f.k===2?"mute":"bad",arrow:f.k<2?1:0}],V:[[-280,-200,0],[280,150,150]]}; }},
      {n:"친구 세균",k:"직접 해보기",h:"좋은 세균이 자리를 지켜요",legend:"단순한 모형으로 계산한 값이에요.",
       b:`<p>큰창자에는 우리 몸의 세포 수와 비슷한 <b>수십조 마리</b>의 세균이 살아요. 이 친구 세균들이 자리와 먹이를 차지하고 있어서, 나쁜 세균이 들어와도 자리 잡기 어려워요.</p>`,
       c:S=>{ const g=gut(S.frd*10); return ctl(range("친구 세균이 차지한 자리","frd",S.frd,0,9,1,S.frd*10+"%","텅 빔","90%"))+`<p>나쁜 세균이 조금 들어왔어요. 열흘 뒤 나쁜 세균은 자리의 <b>${g}%</b>를 차지해요. ${g?S.frd>=4?"친구가 꽤 있어도 빈자리가 넉넉하면 끼어들어요.":"빈자리가 많아서 마음껏 늘어요.":"친구 세균에 밀려서 자리를 잡지 못했어요."}</p>`; },
       r:`항생제는 친구 세균도 함께 줄여요. 그 틈에 다른 세균이 늘어 배탈이 나기도 해요. 친구 세균은 면역을 길들이는 데도 관여한다고 알려져 있어요.`,
       scene:S=>{ const g=gut(S.frd*10), nf=S.frd*2, ni=Math.round(g/5), gt=part("gutO","gt",-260,0,{w:90,d:70,h:150}), B=seq(20,k=>{ const i=SLOT[k], s=k<nf?0:k<nf+ni?1:2; return part("bar","sl"+i,-30+(i%5)*68,-102+Math.floor(i/5)*68,{w:46,d:46,h:[28,40,6][s],m:["green","bad","steel"][s]}); });
         return {B:[gt,...B],L:[under(gt,"큰창자"),{id:"lf",x:106,y:170,z:0,dy:30,text:`초록 친구 ${S.frd*10}% · 빨강 나쁜 세균 ${g}%`,tone:g?"bad":"ok"}],V:[[-300,-140,0],[260,200,150]]}; }},
      {n:"깨끗해서?",k:"개념",h:"너무 깨끗해서라는 가설과 그 한계",legend:"생각을 보여 주는 그림이에요.",
       b:`<p>지난 몇십 년 동안 많은 나라에서 알레르기가 늘었어요. 어릴 때 미생물을 덜 만나 면역이 덜 길들여졌다는 <b>위생 가설</b>이 나왔어요. 농장에서 자란 아이에게 알레르기가 적다는 조사도 있어요.</p>`,
       c:S=>ctl(picks("따져 보기","hy",["가설이 말하는 것","한계"],S.hy))+`<p>${S.hy?"함께 나타난다고 원인인 것은 아니에요. 유전, 공기, 먹는 것도 다르니까요. 손 씻기 같은 위생 습관이 원인이라는 근거는 부족하다는 의견이 많아요.":"여러 미생물을 자주 만나면 면역이 싸울 상대와 그냥 둘 상대를 더 잘 배운다는 생각이에요."}</p>`,
       r:`요즘은 ‘깨끗함’보다 오래 함께 지낸 미생물과 덜 만나게 된 생활이 문제라는 쪽으로 생각이 다듬어지고 있어요.`,
       scene:S=>{ const fa=part("pad","farm",-170,0,{w:230,d:200,h:8}), ci=part("pad","city",170,0,{w:230,d:200,h:8}), ca=part("crowd","ca",-200,30,{n:4,w:90,d:70}), cb=part("crowd","cb",140,30,{n:4,w:90,d:70}), tw=part("tower","tw",215,-40,{w:70,d:60,h:120}), G=[[-110,-50],[-210,-55],[-100,40]].map(([x,y],i)=>part("germ","gf"+i,x,y,{z:8,w:44,d:30,h:44}));
         return {B:[fa,ci,ca,cb,tw,...G],L:[under(fa,"미생물과 자주 만나는 곳"),under(ci,"미생물을 덜 만나는 곳"),...(S.hy?[{id:"q",x:0,y:0,z:0,dy:-60,text:"원인일까요?",tone:"bad"}]:[above(G[1],"오랜 친구 미생물",{tone:"ok"})])],V:[[-300,-120,0],[300,120,130]]}; }}
    ]};
})();
