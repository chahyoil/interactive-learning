"use strict";
/* ═════════ 1장 뉴런에서 그물로 ═════════
   전용 부품(dl1Neuron, dl1Node, dl1Board) + KEEP["neuron"]·KEEP["layers"] 확장 + ACTIV, LOSSFN, CHAINR */

{
  // 공 모양 뉴런: m 재질, st 상태(ok|off|bad), val 가운데 글자, fs 글자 크기, dead 꺼진 표시
  ART.dl1Neuron=(w,d,h,o)=>{
    const m=mat(o,"acc"), r=Math.min(w,d)*.40, [a,b]=P(w/2,d/2,h*.56), q=v=>v.toFixed(1);
    const light=m===MAT.sun||m===MAT.off||m===MAT.white||m===MAT.steel;
    let s=cyl(w/2,d/2,0,r*.62,7,MAT.steel);
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/>`;
    s+=`<path class="n" d="M${q(a-r*.66)} ${q(b+r*.66)}A${q(r)} ${q(r)} 0 0 0 ${q(a+r*.66)} ${q(b-r*.66)}A${q(r*1.18)} ${q(r*1.18)} 0 0 1 ${q(a-r*.66)} ${q(b+r*.66)}Z" style="fill:${m[2]};opacity:.45"/>`;
    s+=`<ellipse class="n" cx="${q(a-r*.28)}" cy="${q(b-r*.3)}" rx="${q(r*.34)}" ry="${q(r*.21)}" transform="rotate(-30 ${q(a-r*.28)} ${q(b-r*.3)})" style="fill:${m[0]};opacity:.75"/>`;
    s+=`<circle class="n" cx="${q(a-r*.36)}" cy="${q(b-r*.36)}" r="${q(r*.1)}" style="fill:#fff;opacity:.82"/>`;
    if(o.dead){
      const k=r*.36;
      s+=`<path class="i" d="M${q(a-k)} ${q(b-k)}L${q(a+k)} ${q(b+k)}M${q(a+k)} ${q(b-k)}L${q(a-k)} ${q(b+k)}" style="stroke:#ff6b57;stroke-width:3.2"/>`;
    } else if(o.val!==undefined&&o.val!==""){
      s+=`<text x="${q(a)}" y="${q(b+1)}" font-size="${o.fs||15}" style="fill:${light?"#1c2940":"#fff"}">${esc(String(o.val))}</text>`;
    }
    return s;
  };
  SIZE.dl1Neuron=[64,64,68];

  // 계산 그래프 마디 상자: op 윗면 기호, val 앞면 숫자, bwd 역전파 강조, m 재질, st 상태
  ART.dl1Node=(w,d,h,o)=>{
    const m=mat(o,"acc"), light=m===MAT.sun||m===MAT.off||m===MAT.white||m===MAT.steel;
    let s=cube(0,0,0,w,d,h,m)+onT(w*.1,d*.1,w*.8,d*.8,h,"rgba(255,255,255,.24)");
    s+=onF(w*.08,h*.14,w*.84,h*.38,d,"#16203a",'class="k"');
    s+=onR(d*.38,h*.4,d*.24,h*.2,w,"#93a3b6");
    if(o.op!==undefined&&o.op!=="") s+=word(String(o.op),"T",w/2,d/2,h,o.fs||23,light?"#1c2940":"#fff");
    if(o.val!==undefined&&o.val!=="") s+=word(String(o.val),"F",w/2,d,h*.33,13.5,o.bwd?"#ff9c8a":"#f8d493",1);
    return s;
  };
  SIZE.dl1Node=[76,68,52];

  // 곡선 계기판: curve/curve2 곡선([u,v] 0~1), mark/mark2 점, tan 접선/할선, zeroX/zeroY 축, shade 음영
  ART.dl1Board=(w,d,h,o)=>{
    const Y=d*.62, sx=w*.05, sw=w*.9, sz=h*.2, sh=h*.72;
    const pt=(u,v)=>[sx+sw*(.04+.92*Math.max(0,Math.min(1,u))),Y,sz+sh*(.06+.88*Math.max(0,Math.min(1,v)))];
    let s=cube(w*.15,d*.1,0,w*.7,d*.8,6,MAT.steel)+cube(w*.42,d*.42,6,w*.16,8,h*.12,MAT.steel);
    s+=cube(0,d*.44,h*.14,w,d*.18,h*.86,MAT.navy)+onF(sx,sz,sw,sh,Y,"#111b31");
    for(let i=1;i<4;i++){
      s+=line([[sx+sw*.04,Y,sz+sh*(.06+.88*i/4)],[sx+sw*.96,Y,sz+sh*(.06+.88*i/4)]],"rgba(255,255,255,.1)",1);
      s+=line([[sx+sw*(.04+.92*i/4),Y,sz+sh*.06],[sx+sw*(.04+.92*i/4),Y,sz+sh*.94]],"rgba(255,255,255,.1)",1);
    }
    if(o.shade){
      const [u1,u2]=o.shade;
      s+=onF(sx+sw*(.04+.92*u1),sz+sh*.06,sw*.92*(u2-u1),sh*.88,Y,"rgba(255,107,87,.2)");
    }
    if(o.zeroX!==undefined) s+=line([pt(o.zeroX,0),pt(o.zeroX,1)],"rgba(255,255,255,.35)",1.4);
    if(o.zeroY!==undefined) s+=line([pt(0,o.zeroY),pt(1,o.zeroY)],"rgba(255,255,255,.35)",1.4);
    if(o.curve2&&o.curve2.length>1) s+=line(o.curve2.map(([u,v])=>pt(u,v)),o.col2||"#ffc94d",2.2);
    if(o.curve&&o.curve.length>1) s+=line(o.curve.map(([u,v])=>pt(u,v)),o.col1||"#5fe08a",3);
    if(o.tan) s+=line([pt(o.tan[0],o.tan[1]),pt(o.tan[2],o.tan[3])],o.tanCol||"#ff6b57",2.4);
    if(o.mark2){
      const [a,b]=P(...pt(o.mark2[0],o.mark2[1]));
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.6" style="fill:#ff6b57;stroke:#111b31;stroke-width:1.8"/>`;
    }
    if(o.mark){
      const [a,b]=P(...pt(o.mark[0],o.mark[1]));
      s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5.6" style="fill:#ffc94d;stroke:#111b31;stroke-width:2"/>`;
    }
    if(o.cap) s+=word(String(o.cap),"F",w/2,Y,h*.95,11.5,"#cfe0f5");
    return s;
  };
  SIZE.dl1Board=[220,44,150];
}

/* ═════════ 기존 레슨 1 확장: 뉴런 하나로 판단하기 ═════════ */
{
  const sig=x=>1/(1+Math.exp(-x)), f1=x=>(x<-.049?"−":"")+Math.abs(x).toFixed(1), sg=x=>(x>.049?"+":"")+f1(x);
  // 작은 정수 날씨 자료: [맑음(0~4), 추위(0~4), 나감(0|1)]
  const DAYS8=[[4,1,1],[3,0,1],[3,1,1],[2,0,1],[1,1,0],[2,2,0],[1,3,0],[0,2,0]];
  const score=(a,b,nb)=>2*a-2*b+nb;
  const hit8=nb=>DAYS8.filter(([a,b,y])=>(score(a,b,nb)>=0)===!!y).length;
  const beam=(id,[x1,y1],[x2,y2],wv)=>{
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1, trim=38;
    const sx=x1+dx/L*trim, sy=y1+dy/L*trim, ex=x2-dx/L*trim, ey=y2-dy/L*trim;
    const th=Math.max(4,Math.min(20,3+Math.abs(wv)*4.5)), tone=wv<-.04?"bad thin":wv>.04?"acc thin":"ghost";
    if(Math.abs(dy)<2) return {id,x:Math.min(sx,ex),y:y1-th/2,z:0,w:Math.max(6,Math.abs(ex-sx)),d:th,h:8,tone};
    const nx=-dy/L*th/2, ny=dx/L*th/2;
    return prism(id,[[sx+nx,sy+ny],[ex+nx,ey+ny],[ex-nx,ey-ny],[sx-nx,sy-ny]],{axis:"z",z:0,t:8,tone});
  };
  more(KEEP["neuron"],{
    init:{nb:2,dw:.4,un:0},
    goals:[["치우침으로 선 옮기기",0],["입력 크기 맞추기",1],["뇌 신경과 다른 점",2]],
    steps:[
      {n:"선 옮기기",k:"직접 해보기",h:"치우침으로 경계선을 밀어요",legend:SIM,
       b:`<p>가중치는 선의 <b>기울기</b>를, <b>치우침</b>(편향)은 선의 <b>위치</b>를 정해요. 가중치는 +2, −2로 두고 치우침만 바꿔 보세요.</p>`,
       c:S=>{ const ok=hit8(S.nb); return ctl(range("치우침 (편향)","nb",S.nb,-6,4,1,sg(S.nb),"집에 있자 쪽","나가자 쪽"))+`<p>점수 = 2×맑음 − 2×추위 ${S.nb>=0?"+":"−"} ${Math.abs(S.nb)}. ${ok===8?"<b>8일 모두 맞혔어요!</b> 기울기는 그대로 두고 선만 밀었어요.":S.nb>-2?"선이 너무 왼쪽이라 추운 날까지 ‘나가자’가 돼요.":"선이 너무 오른쪽이라 맑은 날까지 놓쳐요."}</p>`; },
       r:`치우침이 없으면 경계선이 늘 (0, 0)을 지나야 해서, 나눌 수 있는 문제가 크게 줄어들어요.`,
       hud:S=>[["가중치","+2, −2",0],["치우침",sg(S.nb),1],["맞힌 날",`${hit8(S.nb)} / 8`,1]],
       scene:S=>{
         const N=5, P0=52, X0=-N*P0/2, B=[];
         for(let r=0;r<N;r++) for(let c=0;c<N;c++){
           const p=sig(score(c,r,S.nb));
           B.push({id:`bt${r}_${c}`,x:X0+c*P0,y:X0+r*P0,z:0,w:P0-3,d:P0-3,h:6+p*24,tone:(p>=.5?"acc":"")+" thin",grow:1});
         }
         DAYS8.forEach(([a,b,y],i)=>{
           const p=sig(score(a,b,S.nb)), ok=(p>=.5)===!!y, z=6+p*24;
           B.push({id:"bd"+i,x:X0+a*P0+14,y:X0+b*P0+14,z,w:21,d:21,h:21,tone:(!ok?"bad":y?"sun":"dark")+" thin"});
         });
         return {B,L:[{id:"bax",x:0,y:-X0,z:0,dy:28,text:"맑음(0~4) →",tone:"mute"},{id:"bay",x:-X0,y:0,z:0,dy:28,text:"← 추위(0~4)",tone:"mute"}]};
       }},
      {n:"크기 차이",k:"직접 해보기",h:"입력 단위가 다르면 한쪽에 끌려요",legend:SIM,
       b:`<p>맑음(1)과 기온(20)처럼 단위가 크게 다르면 어떻게 될까요? 가중치를 살짝 옮겨 보세요.</p>`,
       c:S=>{ const x2=S.un?.2:20, v2=S.dw*x2; return ctl(picks("기온의 단위","un",["그대로 (20)","0~1 맞춤 (0.2)"],S.un)+range("기온 가중치","dw",S.dw,-1,1,.1,f1(S.dw),"−1.0","+1.0"))+`<p>맑음 +2.0, 기온 <b>${sg(v2)}</b>. ${S.un?"단위를 맞추니 두 입력이 고르게 작용해요.":Math.abs(v2)>4?"기온이 20배 커서 맑음이 묻혀요.":"가중치를 조금만 더 옮겨 보세요."}</p>`; },
       r:`학습 전 모든 입력 크기를 비슷하게 맞춰요. 2장 ‘크기 맞추기’에서 자세히 배워요.`,
       hud:S=>[["맑음 몫","+2.0",0],["기온 몫",sg(S.dw*(S.un?.2:20)),1]],
       scene:S=>{
         const x2=S.un?.2:20, v1=2, v2=S.dw*x2;
         const n1=part("dl1Neuron","sc1",-230,-80,{m:"acc",val:"1"}), n2=part("dl1Neuron","sc2",-230,80,{m:"sun",val:S.un?"0.2":"20"});
         const no=part("dl1Neuron","sco",-20,0,{m:v1+v2>=0?"acc":"bad",val:f1(v1+v2)});
         const b1=part("bar","sb1",135,35,{w:52,d:48,h:Math.max(8,Math.abs(v1)*12),m:"acc",grow:1});
         const b2=part("bar","sb2",265,-65,{w:52,d:48,h:Math.max(8,Math.min(180,Math.abs(v2)*12)),m:v2<0?"bad":"sun",grow:1});
         return {
           B:[beam("bm1",[-230,-80],[-20,0],2),beam("bm2",[-230,80],[-20,0],S.dw*2),n1,n2,no,b1,b2],
           L:[above(n1,"맑음 ×2"),under(n2,`기온 ×${f1(S.dw)}`),under(no,"합계"),under(b1,"맑음 +2.0",{tone:"mute"}),above(b2,`기온 ${sg(v2)}`,{tone:Math.abs(v2)>6?"bad":"sun"})],
           V:[[265,-65,190]]
         };
       }},
      {n:"뇌와 다른 점",k:"개념",h:"이름은 빌렸지만 작동은 달라요",legend:EX,
       b:`<p>인공 뉴런은 뇌의 신경세포에서 이름과 모양만 빌려 온 <b>작은 계산기</b>예요. 숫자를 곱해 더하고 매끄러운 값 하나를 내요.</p><p>실제 뇌 신경은 정해진 순간에 전기 신호를 쏘고 화학 물질로 주고받아요. 뇌 신경의 작동은 <b>뇌와 감각(brain)</b> 앱에서 자세히 볼 수 있어요.</p>`,
       r:`비행기가 새처럼 날갯짓하지 않고도 날듯, 뇌를 그대로 베끼지 않아도 유용한 AI를 만들 수 있어요.`,
       hud:()=>[["인공 뉴런","숫자 곱하고 더하기",1],["뇌 속 신경","전기·화학 신호",0]],
       scene:()=>{
         const p1=part("pad","p1",-170,0,{w:240,d:200,h:10}), p2=part("pad","p2",170,0,{w:240,d:200,h:10});
         const a1=part("dl1Node","an1",-230,-45,{z:10,w:62,d:54,h:42,op:"×",val:"2×3",m:"acc"});
         const a2=part("dl1Neuron","an2",-110,35,{z:10,m:"sun",val:"0.8"});
         const b1=part("dl1Neuron","bn1",115,-45,{z:10,m:"violet",val:"⚡"});
         const b2=part("dl1Neuron","bn2",225,35,{z:10,m:"green",val:"신호"});
         return {
           B:[p1,p2,a1,a2,b1,b2],
           W:[{...link(a1,a2,{z:24}),tone:"acc",arrow:1},{...link(b1,b2,{z:24}),tone:"sun",flow:go2(1.1,"sun",2)}],
           L:[under(p1,"인공 뉴런 (곱하고 더함)"),under(p2,"뇌 속 신경 (전기·화학 신호)",{tone:"sun"})]
         };
       }}
    ]
  });
}

/* ═════════ 새 레슨 2: 켜지는 모양 고르기 (ACTIV) ═════════ */
const ACTIV=(()=>{
  const sig=x=>1/(1+Math.exp(-x)), dsig=x=>{ const s=sig(x); return s*(1-s); };
  const relu=x=>Math.max(0,x), lrelu=x=>x>=0?x:.1*x;
  const gelu=x=>.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+.044715*x*x*x)));
  const dgelu=x=>(gelu(x+1e-4)-gelu(x-1e-4))/2e-4;
  const f1=x=>(x<-.049?"−":"")+Math.abs(x).toFixed(1), f2=x=>(x<-.0049?"−":"")+Math.abs(x).toFixed(2), neg=v=>String(v).replace("-","−");
  const beam=(id,[x1,y1],[x2,y2],wv)=>{
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1, trim=38;
    const sx=x1+dx/L*trim, sy=y1+dy/L*trim, ex=x2-dx/L*trim, ey=y2-dy/L*trim;
    const th=Math.max(4,Math.min(20,3+Math.abs(wv)*4)), tone=wv<-.04?"bad thin":wv>.04?"acc thin":"ghost";
    if(Math.abs(dy)<2) return {id,x:Math.min(sx,ex),y:y1-th/2,z:0,w:Math.max(6,Math.abs(ex-sx)),d:th,h:8,tone};
    const nx=-dy/L*th/2, ny=dx/L*th/2;
    return prism(id,[[sx+nx,sy+ny],[ex+nx,ey+ny],[ex-nx,ey-ny],[sx-nx,sy-ny]],{axis:"z",z:0,t:8,tone});
  };
  const DEAD_N=[["A",1,0],["B",-1,2],["C",1,-5],["D",2,-1]];
  const VAR_NM=["ReLU","Leaky ReLU","GELU"];
  const varFn=(k,x)=>k===0?relu(x):k===1?lrelu(x):gelu(x);
  const varSl=(k,x)=>k===0?(x>0?1:0):k===1?(x>=0?1:.1):dgelu(x);
  const TASKS=["내일 기온 (숫자)","스팸 판별 (예/아니요)","동물 3종 고르기"];
  const FNS=["그대로","시그모이드","소프트맥스"];

  return {
    id:"activation",title:"켜지는 모양 고르기",sub:"뉴런이 점수를 그대로 내지 않고 한 번 꺾어 보내는 까닭을 알아봐요.",legend:SIM,
    key:"활성 함수 계단 시그모이드 ReLU Leaky GELU 비선형 소프트맥스 죽은 뉴런",
    init:()=>({step:0,z1:-1,z2:0,z3:2,dx:2,dn:0,vt:1,z5:-2,bent:0,lw1:2,lw2:3,tk:1,fn:1}),
    goals:[["계단 함수의 한계",0],["시그모이드 기울기 최대 0.25",1],["ReLU와 굳은 뉴런",3],["직선을 꺾어야 하는 까닭",5],["마지막 층 함수 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["합계 점수",f1(S.z1),0],["출력",S.z1>=0?"1 (켜짐)":"0 (꺼짐)",1],["기울기",S.z1===0?"절벽":"0",1]];
      if(s===1) return [["시그모이드",sig(S.z2).toFixed(3),0],["기울기",dsig(S.z2).toFixed(3),1]];
      if(s===2) return [["입력",neg(S.z3),0],["ReLU 출력",String(relu(S.z3)),1],["기울기",S.z3>0?"1":"0",1]];
      if(s===3) return [["입력 x",String(S.dx),0],["고른 뉴런",DEAD_N[S.dn][0],1],["결과",S.dn===2?"굳은 뉴런!":"켜질 때 있음",1]];
      if(s===4) return [["함수",VAR_NM[S.vt],0],["출력",f2(varFn(S.vt,S.z5)),1],["기울기",f2(varSl(S.vt,S.z5)),1]];
      if(s===5) return [["두 층 곱",`${neg(S.lw1)}×${neg(S.lw2)}=${neg(S.lw1*S.lw2)}`,1],["모양",S.bent&&S.lw1&&S.lw2?"꺾인 선":"곧은 직선",1]];
      return [["문제",["기온 예측","스팸 분류","동물 3분류"][S.tk],0],["짝짓기",S.tk===S.fn?"딱 맞아요!":"어울리지 않아요",1]];
    },
    steps:[
      {n:"계단 모양",k:"직접 해보기",h:"문턱을 넘으면 딱 켜져요",
       b:`<p>합계를 그대로 내지 않고 한 번 걸러 주는 규칙이 <b>활성 함수</b>예요. 0에서 뚝 켜지는 <b>계단 함수</b>부터 눌러 보세요.</p>`,
       c:S=>ctl(range("합계 점수","z1",S.z1,-4,4,.5,f1(S.z1),"−4.0","+4.0"))+`<p>${S.z1>=0?"0 이상이라 바로 <b>1</b>로 켜졌어요. 더 키워도 값은 그대로라 기울기가 0이에요.":"0보다 작아 <b>0</b>으로 꺼져 있어요. 조금 올려도 변화가 없어 어느 쪽으로 고칠지 알 수 없어요."}</p>`,
       r:`기울기가 0이면 가중치를 살짝 고쳐도 출력이 안 바뀌어요. 그래서 학습하려면 부드러운 기울기가 필요해요.`,
       scene:S=>{
         const on=S.z1>=0, u=(S.z1+4)/8;
         const cv=[[0,.15],[.499,.15],[.5,.85],[1,.85]];
         const bd=part("dl1Board","bd",-110,0,{curve:cv,zeroX:.5,zeroY:.15,mark:[u,on?.85:.15],cap:"계단 함수"});
         const nr=part("dl1Neuron","nr",155,-45,{m:on?"sun":"off",st:on?"ok":"off",val:on?"1":"0",fs:20});
         const br=part("bar","br",155,75,{w:64,d:54,h:on?110:12,m:on?"sun":"off",grow:1});
         return {B:[bd,nr,br],L:[under(bd,"0에서 뚝 끊겨요"),above(nr,on?"켜짐 (1)":"꺼짐 (0)",{tone:on?"sun":"mute"}),under(br,"출력 크기")],V:[[155,75,130]]};
       }},
      {n:"S자 기울기",k:"직접 해보기",h:"시그모이드 기울기는 0.25가 최대예요",
       b:`<p>부드러운 <b>시그모이드</b>는 어느 곳에서나 기울기를 잴 수 있어요. 기울기는 <b>출력 × (1 − 출력)</b>이에요.</p>`,
       c:S=>{ const p=sig(S.z2), g=dsig(S.z2); return ctl(range("점수 z","z2",S.z2,-6,6,.5,f1(S.z2),"−6.0","+6.0"))+`<p>${p.toFixed(2)} × ${(1-p).toFixed(2)} = <b>${g.toFixed(3)}</b>. ${Math.abs(S.z2)<.6?"한가운데(z=0)에서 가장 크지만 그래도 <b>0.25</b>뿐이에요.":Math.abs(S.z2)>=4?"양끝에서는 곡선이 평평해져서 기울기가 거의 0이에요.":"0에서 멀어질수록 기울기가 빠르게 줄어요."}</p>`; },
       r:`미분의 기초는 미분과 적분(calc) 앱에서 다뤄요. 0.25를 여러 층 곱하면 기울기가 금세 사라져요.`,
       scene:S=>{
         const p=sig(S.z2), g=dsig(S.z2), u=(S.z2+6)/12;
         const cv=seq(37,i=>{ const x=-6+i/3; return [i/36,sig(x)]; });
         const cv2=seq(37,i=>{ const x=-6+i/3; return [i/36,dsig(x)*3.2]; });
         const du=.14, t1=Math.max(0,Math.min(1,p-g*12*du)), t2=Math.max(0,Math.min(1,p+g*12*du));
         const bd=part("dl1Board","bd",-115,0,{curve:cv,curve2:cv2,zeroX:.5,zeroY:0,mark:[u,p],tan:[Math.max(0,u-du),t1,Math.min(1,u+du),t2],cap:"초록: S자 / 노랑: 기울기"});
         const b1=part("bar","b1",125,-55,{w:58,d:52,h:8+p*120,m:"acc",grow:1});
         const b2=part("bar","b2",245,45,{w:58,d:52,h:8+g*480,m:g>.2?"sun":"bad",grow:1});
         return {B:[bd,b1,b2],L:[under(bd,`z = ${f1(S.z2)}`),above(b1,`출력 ${p.toFixed(2)}`),above(b2,`기울기 ${g.toFixed(3)}`,{tone:g>.2?"sun":"bad"})],V:[[245,45,140]]};
       }},
      {n:"ReLU",k:"직접 해보기",h:"0 아래는 0, 위는 그대로 내보내요",
       b:`<p><b>ReLU</b>는 음수면 0으로 자르고, 양수면 그대로 보내요. 계산이 아주 빠르고 양수 쪽 기울기가 늘 <b>1</b>이에요.</p>`,
       c:S=>ctl(range("입력 점수","z3",S.z3,-4,4,1,neg(S.z3),"−4","+4"))+`<p>${S.z3>0?`양수라 그대로 <b>${S.z3}</b>이 나오고, 기울기도 1 그대로예요.`:S.z3===0?"딱 꺾이는 점이에요. 출력은 0이에요.":"음수라 <b>0</b>으로 잘렸어요. 왼쪽에서는 기울기가 0이에요."}</p>`,
       r:`양수 기울기가 1이라 층을 깊게 쌓아도 시그모이드처럼 0.25씩 줄어들지 않아 가장 널리 쓰여요.`,
       scene:S=>{
         const y=relu(S.z3), u=(S.z3+4)/8, v=y/4;
         const cv=seq(33,i=>{ const x=-4+i*.25; return [i/32,relu(x)/4]; });
         const bd=part("dl1Board","bd",-110,0,{curve:cv,zeroX:.5,zeroY:0,shade:[0,.5],mark:[u,v],cap:"ReLU(x) = max(0, x)"});
         const nr=part("dl1Neuron","nr",155,-50,{m:y>0?"acc":"off",st:y>0?"ok":"off",val:String(y),fs:20});
         const br=part("bar","br",155,75,{w:64,d:54,h:8+y*30,m:y>0?"sun":"off",grow:1});
         return {B:[bd,nr,br],L:[under(bd,"음수는 0, 양수는 기울기 1"),above(nr,`출력 ${y}`,{tone:y>0?"":"mute"}),under(br,S.z3>0?"기울기 1":"기울기 0",{tone:S.z3>0?"ok":"bad"})],V:[[155,75,140]]};
       }},
      {n:"굳은 뉴런",k:"직접 해보기",h:"음수만 받으면 영영 깨어나지 못해요",
       b:`<p>ReLU 뉴런이 늘 음수만 받으면 출력도 기울기도 <b>계속 0</b>이에요. 입력을 바꿔 굳은 뉴런을 찾으세요.</p>`,
       c:S=>{
         const [nm,w,b]=DEAD_N[S.dn], raw=w*S.dx+b, out=relu(raw);
         return ctl(pickN("입력 x 바꿔 보기","dx",[1,2,3],S.dx,"")+picks("굳은 뉴런 고르기","dn",DEAD_N.map(d=>"뉴런 "+d[0]),S.dn))+`<p>뉴런 ${nm}: 합계 ${neg(raw)} → 출력 <b>${out}</b>. ${S.dn===2?"<b>정답!</b> x가 1, 2, 3 모두 음수라 영영 굳어요.":"다른 x를 넣으면 켜질 때가 있어요."}</p>`;
       },
       r:`죽은 ReLU라고 해요. 학습 걸음이 커 치우침이 큰 음수로 밀리면 잘 생겨요.`,
       scene:S=>{
         const inp=part("dl1Neuron","din",-230,0,{m:"sun",val:`x=${S.dx}`,fs:15});
         const B=[inp], L=[under(inp,"입력 x")];
         DEAD_N.forEach(([nm,w,b],i)=>{
           const cy=-150+i*100, raw=w*S.dx+b, out=relu(raw), dead=i===2, sel=i===S.dn;
           B.push(beam("dbm"+i,[-230,0],[110,cy],w));
           const nr=part("dl1Neuron","dn"+i,110,cy,{m:dead?"off":out>0?"acc":"steel",st:dead?"off":"ok",dead:dead&&sel?1:0,val:String(out),hit:["dn",i]});
           B.push(nr);
           L.push({id:"dl"+i,x:215,y:cy,z:24,dy:0,text:`${nm}: ${out}${dead&&sel?" (굳음)":""}`,tone:sel?(dead?"bad":"sun"):out>0?"":"mute"});
         });
         return {B,L,V:[[250,-160,0],[250,160,0]]};
       }},
      {n:"부드러운 변형",k:"직접 해보기",h:"음수 쪽도 살짝 열어 두는 변형들",
       b:`<p>굳은 뉴런을 줄이려고 음수에 작은 기울기를 남기거나, 0 근처를 둥글게 꺾은 변형이 있어요.</p>`,
       c:S=>{
         const y=varFn(S.vt,S.z5), sl=varSl(S.vt,S.z5);
         return ctl(picks("함수 고르기","vt",VAR_NM,S.vt)+range("입력 점수","z5",S.z5,-3,3,.5,f1(S.z5),"−3.0","+3.0"))+`<p><b>${VAR_NM[S.vt]}</b> 출력 ${f2(y)}, 기울기 <b>${f2(sl)}</b>. ${S.vt===0?"음수 기울기가 딱 0이에요.":S.vt===1?"음수에도 기울기 0.1이 살아 있어요.":"0 근처가 매끄럽게 꺾여요."}</p>`;
       },
       r:`큰 언어 모델은 0 근처가 부드러운 GELU 같은 활성 함수를 자주 써요.`,
       scene:S=>{
         const y=varFn(S.vt,S.z5), sl=varSl(S.vt,S.z5), mapY=v=>(v+1)/4;
         const cv=seq(37,i=>{ const x=-3+i/6; return [i/36,mapY(varFn(S.vt,x))]; });
         const cv2=seq(37,i=>{ const x=-3+i/6; return [i/36,mapY(relu(x))]; });
         const bd=part("dl1Board","bd",-110,0,{curve:cv,curve2:S.vt?cv2:null,zeroX:.5,zeroY:.25,mark:[(S.z5+3)/6,mapY(y)],cap:`${VAR_NM[S.vt]} (노랑: ReLU)`});
         const b1=part("bar","vb1",135,-50,{w:56,d:50,h:Math.max(8,Math.abs(y)*38),m:y<0?"bad":"acc",grow:1});
         const b2=part("bar","vb2",245,50,{w:56,d:50,h:Math.max(8,Math.abs(sl)*110),m:Math.abs(sl)<.01?"off":"sun",grow:1});
         return {B:[bd,b1,b2],L:[under(bd,VAR_NM[S.vt]),above(b1,`출력 ${f2(y)}`),under(b2,`기울기 ${f2(sl)}`,{tone:Math.abs(sl)<.01?"bad":"sun"})],V:[[245,50,130]]};
       }},
      {n:"직선만 쌓으면",k:"직접 해보기",h:"꺾지 않으면 두 층도 한 층과 같아요",
       b:`<p>활성 함수 없이 곱하기만 쌓으면 <b>w₁ × w₂</b> 직선 하나와 같아요. 중간에 ReLU를 넣어 보세요.</p>`,
       c:S=>{
         const prod=S.lw1*S.lw2;
         return ctl(picks("중간 층","bent",["직선 그대로","ReLU 넣기"],S.bent)+range("첫 층 w₁","lw1",S.lw1,-3,3,1,neg(S.lw1),"−3","+3")+range("둘째 층 w₂","lw2",S.lw2,-3,3,1,neg(S.lw2),"−3","+3"))+`<p>${!prod?"가중치가 0이라 평평한 선이에요.":S.bent?"중간에 0 아래를 잘라 <b>꺾인 선</b>이 됐어요.":`두 층을 거쳐도 <b>y = ${neg(prod)}x</b> 직선 하나예요.`}</p>`;
       },
       scene:S=>{
         const f=x=>{ const h=S.lw1*x; return S.lw2*(S.bent?relu(h):h); };
         const cv=seq(33,i=>{ const x=-2+i/8; return [i/32,(f(x)+18)/36]; });
         const n0=part("dl1Neuron","ln0",-290,0,{m:"sun",val:"x"});
         const n1=S.bent?part("dl1Node","ln1",-115,0,{op:"ReLU",fs:15,val:`×${neg(S.lw1)}`,m:"acc"}):part("dl1Neuron","ln1",-115,0,{m:"steel",val:`×${neg(S.lw1)}`,fs:14});
         const n2=part("dl1Neuron","ln2",45,0,{m:"violet",val:`×${neg(S.lw2)}`,fs:14});
         const bd=part("dl1Board","lbd",225,0,{w:180,d:42,h:136,curve:cv,zeroX:.5,zeroY:.5,cap:S.bent&&S.lw1&&S.lw2?"꺾인 선":"곧은 직선"});
         return {
           B:[beam("lb1",[-290,0],[-115,0],S.lw1),beam("lb2",[-115,0],[45,0],S.lw2),n0,n1,n2,bd],
           L:[under(n0,"입력"),above(n1,S.bent?"꺾어 줌":"그대로",{tone:S.bent?"ok":"mute"}),under(n2,"출력"),under(bd,S.bent&&S.lw1&&S.lw2?"비선형":"직선 하나",{tone:S.bent&&S.lw1&&S.lw2?"sun":"bad"})]
         };
       }},
      {n:"마지막 층",k:"직접 해보기",h:"풀려는 문제에 맞는 출력을 골라요",legend:EX,
       b:`<p>중간 층은 보통 ReLU를 쓰지만, <b>마지막 층</b>은 원하는 답의 모양에 따라 골라요. 문제와 알맞은 함수를 짝지어 보세요.</p>`,
       c:S=>{
         const ok=S.tk===S.fn;
         const why=[
           ["맞아요! 기온은 음수도 30도도 되니 꺾지 않고 그대로 내요.","시그모이드는 0~1 사이만 나와서 18.5°C 같은 숫자를 못 내요.","소프트맥스는 여럿의 확률을 합쳐 100%로 만드는 함수예요."],
           ["그대로 내면 120%나 −5%처럼 확률이 아닌 숫자가 나와요.","맞아요! 예/아니요 하나는 시그모이드로 0~100% 확률을 내요.","선택지가 두 개면 시그모이드 하나로 충분해요."],
           ["그대로 내면 셋을 합쳐도 100%가 안 돼요.","시그모이드를 각각 쓰면 세 확률의 합이 100%를 넘을 수 있어요.","맞아요! 소프트맥스는 세 동물의 확률 합을 딱 100%로 맞춰요."]
         ][S.tk][S.fn];
         return ctl(picks("풀 문제","tk",TASKS,S.tk)+GAP+picks("마지막 층 함수","fn",FNS,S.fn))+`<p>${ok?"<b>딱 맞아요!</b> ":""}${why}</p>`;
       },
       scene:S=>{
         const ok=S.tk===S.fn, nd=part("dl1Node","fnd",-145,0,{w:92,d:74,h:56,op:["y=z","σ(z)","Soft"][S.fn],fs:19,val:FNS[S.fn],m:ok?"acc":"bad"});
         const B=[nd], L=[under(nd,FNS[S.fn],{tone:ok?"ok":"bad"})];
         if(S.fn===0){
           const b=part("bar","fb0",110,0,{w:72,d:62,h:125,m:ok?"sun":"bad",grow:1});
           B.push(b); L.push(above(b,S.tk===0?"18.5°C":"숫자 18.5",{tone:ok?"sun":"bad"}));
           return {B,W:[{...link(nd,b),arrow:1}],L,V:[[110,0,150]]};
         }
         if(S.fn===1){
           const b=part("bar","fb0",110,0,{w:72,d:62,h:104,m:ok?"acc":"bad",grow:1});
           B.push(b); L.push(above(b,S.tk===1?"스팸 82%":"0~1로 갇힘",{tone:ok?"ok":"bad"}));
           return {B,W:[{...link(nd,b),arrow:1}],L,V:[[110,0,150]]};
         }
         const ps=[.7,.2,.1], nm=["고양이","강아지","새"];
         const bs=ps.map((v,i)=>part("bar","fs"+i,70+i*95,(i-1)*55,{w:58,d:50,h:14+v*135,m:ok?(i===0?"sun":"acc"):"bad",grow:1}));
         B.push(...bs);
         bs.forEach((b,i)=>L.push(above(b,`${nm[i]} ${pct(ps[i])}`,{tone:ok?(i===0?"sun":"mute"):"bad"})));
         return {B,W:bs.map(b=>({...link(nd,b,{at:-35}),arrow:1})),L,V:[[260,55,160]]};
       }}
    ]
  };
})();

/* ═════════ 기존 레슨 3 확장: 층을 쌓아 문제 풀기 ═════════ */
{
  const sig=x=>1/(1+Math.exp(-x));
  // 파라미터 수 계산: 입력 2, 은닉층 nl개(각 nw 뉴런), 출력 1
  const countP=(nl,nw)=>{
    let w=2*nw+nw, b=nw+1;
    for(let i=1;i<nl;i++){ w+=nw*nw; b+=nw; }
    return {w,b,tot:w+b};
  };
  // 넓게(2→9→1, 37개) vs 깊게(2→4→4→1, 37개) 실제 학습 비교 (2.5바퀴 나선 30점)
  const SPIRAL30=(()=>{
    const out=[];
    for(let k=0;k<2;k++) for(let i=0;i<15;i++){
      const t=i/14*Math.PI*2.5+k*Math.PI, r=.07+.39*(i/14);
      out.push([.5+Math.cos(t)*r,.5+Math.sin(t)*r,k]);
    }
    return out;
  })();
  const evalData=(f,D)=>{
    let ok=0, ls=0;
    for(const [a,b,y] of D){
      const p=Math.min(1-1e-7,Math.max(1e-7,f(a,b)));
      if((p>=.5)===!!y) ok++;
      ls-=y?Math.log(p):Math.log(1-p);
    }
    return {ok,ls:ls/D.length};
  };
  // 범용 작은 다층 신경망 (dims: [2,9,1] 또는 [2,4,4,1])
  function trainMLP(dims,seed,steps){
    const r=rng(seed), R=()=>r()*2-1;
    const W=[], B=[];
    for(let l=0;l<dims.length-1;l++){
      const fi=dims[l], fo=dims[l+1], sc=Math.sqrt(2/fi);
      W.push(seq(fo,()=>seq(fi,()=>R()*sc)));
      B.push(seq(fo,()=>0));
    }
    const fwd=(a,b)=>{
      const acts=[[a*2-1,b*2-1]];
      for(let l=0;l<W.length;l++){
        const prev=acts[l], last=l===W.length-1;
        acts.push(W[l].map((row,i)=>{ const z=row.reduce((s,w,j)=>s+w*prev[j],B[l][i]); return last?sig(z):Math.tanh(z); }));
      }
      return acts;
    };
    const mW=W.map(M=>M.map(r=>r.map(()=>[0,0]))), mB=B.map(v=>v.map(()=>[0,0]));
    for(let t=1;t<=steps;t++){
      const gW=W.map(M=>M.map(r=>r.map(()=>0))), gB=B.map(v=>v.map(()=>0));
      for(const [a,b,y] of SPIRAL30){
        const acts=fwd(a,b);
        let del=[acts.at(-1)[0]-y];
        for(let l=W.length-1;l>=0;l--){
          const prev=acts[l], nextDel=seq(prev.length,()=>0);
          for(let i=0;i<W[l].length;i++){
            gB[l][i]+=del[i]/SPIRAL30.length;
            for(let j=0;j<prev.length;j++){
              gW[l][i][j]+=del[i]*prev[j]/SPIRAL30.length;
              if(l>0) nextDel[j]+=del[i]*W[l][i][j]*(1-prev[j]*prev[j]);
            }
          }
          del=nextDel;
        }
      }
      const lr=.06, b1=.9, b2=.999;
      for(let l=0;l<W.length;l++) for(let i=0;i<W[l].length;i++){
        const mb=mB[l][i]; mb[0]=b1*mb[0]+(1-b1)*gB[l][i]; mb[1]=b2*mb[1]+(1-b2)*gB[l][i]**2;
        B[l][i]-=lr*(mb[0]/(1-b1**t))/(Math.sqrt(mb[1]/(1-b2**t))+1e-8);
        for(let j=0;j<W[l][i].length;j++){
          const mw=mW[l][i][j]; mw[0]=b1*mw[0]+(1-b1)*gW[l][i][j]; mw[1]=b2*mw[1]+(1-b2)*gW[l][i][j]**2;
          W[l][i][j]-=lr*(mw[0]/(1-b1**t))/(Math.sqrt(mw[1]/(1-b2**t))+1e-8);
        }
      }
    }
    const f=(a,b)=>fwd(a,b).at(-1)[0];
    return {f,...evalData(f,SPIRAL30)};
  }
  const cmpModel=memo(sh=>{
    const dims=sh?[2,4,4,1]:[2,9,1];
    let best=null;
    for(const sd of [1,5]){ const m=trainMLP(dims,sd,420); if(!best||m.ls<best.ls) best=m; }
    return best;
  });
  // 중간 층 엿보기: 3개의 은닉 뉴런이 각각 한 변의 경계를 맡아 가운데 삼각형 섬을 만들어요
  const H1=(a,b)=>sig(12*a-3), H2=(a,b)=>sig(12*b-3), H3=(a,b)=>sig(-10*(a+b)+13);
  const peekF=S=>(a,b)=>{
    const cnt=S.m1+S.m2+S.m3;
    if(!cnt) return .1;
    const sum=(S.m1?H1(a,b):0)+(S.m2?H2(a,b):0)+(S.m3?H3(a,b):0);
    return sig(8*sum-(cnt*8-3.5));
  };

  more(KEEP["layers"],{
    init:{nl:1,nw:4,sh:0,m1:1,m2:1,m3:1},
    acts:{t1:S=>{S.m1=S.m1?0:1;},t2:S=>{S.m2=S.m2?0:1;},t3:S=>{S.m3=S.m3?0:1;}},
    goals:[["층마다 파라미터 세기",0],["넓게 쌓기와 깊게 쌓기",1],["중간 층이 본 것 엿보기",2]],
    steps:[
      {n:"숫자 세기",k:"직접 해보기",h:"층마다 배워야 할 숫자가 몇 개인가요?",legend:SIM,
       b:`<p>가중치와 치우침을 합쳐 <b>파라미터</b>라 해요. 두 층을 모두 이으면 <b>앞×뒤 + 뒤</b>개씩 늘어요.</p>`,
       c:S=>{ const p=countP(S.nl,S.nw); return ctl(range("은닉층 수","nl",S.nl,1,3,1,S.nl+"층","1층","3층")+range("한 층의 뉴런","nw",S.nw,2,6,1,S.nw+"개","2개","6개"))+`<p>가중치 <b>${num(p.w)}</b> + 치우침 <b>${num(p.b)}</b> = <b>${num(p.tot)}개</b>. ${S.nl>1?"은닉층 사이(뉴런×뉴런)가 가장 빨리 늘어요.":"층을 늘려 숫자가 뛰는 걸 보세요."}</p>`; },
       r:`큰 언어 모델은 파라미터가 수십억~수천억 개라 메모리와 계산이 함께 커져요.`,
       hud:S=>{ const p=countP(S.nl,S.nw); return [["가중치",num(p.w)+"개",0],["치우침",num(p.b)+"개",0],["전체 파라미터",num(p.tot)+"개",1]]; },
       scene:S=>{
         const cols=[2,...seq(S.nl,()=>S.nw),1], xs=cols.length===3?[-240,0,240]:cols.length===4?[-270,-90,90,270]:[-300,-150,0,150,300];
         const B=[], W=[], L=[], nodes=[];
         cols.forEach((cnt,ci)=>{
           const col=[], sp=cnt>4?68:84;
           for(let i=0;i<cnt;i++){
             const cy=(i-(cnt-1)/2)*sp, m=ci===0?"sun":ci===cols.length-1?"green":"acc";
             const nd=part("dl1Neuron",`pn${ci}_${i}`,xs[ci],cy,{w:48,d:48,h:52,m});
             B.push(nd); col.push(nd);
           }
           nodes.push(col);
           const nm=ci===0?"입력 2":ci===cols.length-1?"출력 1":`은닉 ${ci}`;
           L.push({id:"pl"+ci,x:xs[ci],y:((cnt-1)/2)*sp+34,z:0,dy:26,text:nm,tone:ci===cols.length-1?"ok":"mute"});
         });
         for(let ci=0;ci<nodes.length-1;ci++){
           for(const a of nodes[ci]) for(const b of nodes[ci+1]) W.push({p:[[a.x+a.w/2,a.y+a.d/2,12],[b.x+b.w/2,b.y+b.d/2,12]],tone:"mute"});
         }
         return {B,W,L,V:[[-310,-210,0],[310,210,0]]};
       }},
      {n:"넓게 vs 깊게",k:"직접 해보기",h:"같은 숫자라도 쌓는 모양이 달라요",legend:SIM,
       b:`<p>파라미터 <b>37개</b>를 한 층(9개)에 넓게 두거나 두 층(4개씩)에 깊게 나눠 같은 횟수로 학습해 봤어요.</p>`,
       c:S=>{ const m=cmpModel(S.sh); return ctl(picks("쌓는 모양","sh",["넓게 1층 (2→9→1)","깊게 2층 (2→4→4→1)"],S.sh))+`<p><b>${m.ok} / 30개</b> 맞혔고 손실은 <b>${m.ls.toFixed(2)}</b>예요. ${S.sh?"앞 층이 만든 조각을 뒤 층이 조합해 소용돌이를 다 풀었어요.":"한 층에 9개를 몰아도 소용돌이 안쪽을 다 감싸지 못했어요."}</p>`; },
       r:`깊은 층은 앞 층이 찾은 선을 조합해 적은 숫자로 복잡한 모양을 만들어요.`,
       hud:S=>{ const m=cmpModel(S.sh); return [["파라미터","37개",0],["맞힌 개수",`${m.ok} / 30`,1],["손실",m.ls.toFixed(2),1]]; },
       scene:S=>{
         const m=cmpModel(S.sh), B=[], W=[], L=[];
         const dims=S.sh?[2,4,4,1]:[2,9,1], xs=S.sh?[-310,-230,-150,-70]:[-290,-180,-70], cols=[];
         dims.forEach((cnt,ci)=>{
           const col=[], sp=cnt>6?33:cnt>3?56:76, sz=cnt>6?26:36;
           for(let i=0;i<cnt;i++){
             const nd=part("dl1Neuron",`wd${ci}_${i}`,xs[ci],(i-(cnt-1)/2)*sp,{w:sz,d:sz,h:sz+4,m:ci===0?"sun":ci===dims.length-1?"green":"acc"});
             B.push(nd); col.push(nd);
           }
           cols.push(col);
         });
         for(let ci=0;ci<cols.length-1;ci++) for(const a of cols[ci]) for(const b of cols[ci+1]) W.push({p:[[a.x+a.w/2,a.y+a.d/2,10],[b.x+b.w/2,b.y+b.d/2,10]],tone:"mute"});
         L.push({id:"wdl",x:-190,y:160,z:0,dy:26,text:S.sh?"깊게 2→4→4→1":"넓게 2→9→1",tone:"sun"});
         const G=7, P0=34, X0=40, Y0=-G*P0/2;
         for(let r=0;r<G;r++) for(let c=0;c<G;c++){
           const p=m.f((c+.5)/G,(r+.5)/G);
           B.push({id:`wf${r}_${c}`,x:X0+c*P0,y:Y0+r*P0,z:0,w:P0-3,d:P0-3,h:6+p*24,tone:(p>=.5?"acc":"")+" thin",grow:1});
         }
         SPIRAL30.forEach(([a,b,y],i)=>{
           const p=m.f(a,b), ok=(p>=.5)===!!y, z=6+p*24;
           B.push({id:"wp"+i,x:X0+a*G*P0-7,y:Y0+b*G*P0-7,z,w:14,d:14,h:14,tone:(!ok?"bad":y?"sun":"dark")+" thin"});
         });
         L.push({id:"wmr",x:X0+G*P0/2,y:-Y0,z:0,dy:26,text:`손실 ${m.ls.toFixed(2)}`,tone:S.sh?"ok":"bad"});
         return {B,W,L};
       }},
      {n:"중간 층 엿보기",k:"직접 해보기",h:"은닉층 뉴런은 저마다 한 면을 맡아요",legend:SIM,
       b:`<p>가운데 삼각형 섬을 찾는 은닉 뉴런 3개를 <b>하나씩 끄고 켜 보세요.</b> 각 뉴런이 맡은 벽이 바로 보여요.</p>`,
       c:S=>{
         const cnt=S.m1+S.m2+S.m3;
         return ctl(`<div class="lb">은닉 뉴런 켜고 끄기</div><div class="picks"><button type="button" data-act="t1" aria-pressed="${!!S.m1}">1 왼쪽 벽</button><button type="button" data-act="t2" aria-pressed="${!!S.m2}">2 위쪽 벽</button><button type="button" data-act="t3" aria-pressed="${!!S.m3}">3 대각선 벽</button></div>`)+`<p>${cnt===3?"세 벽이 모여 <b>가운데 삼각형 섬</b>을 딱 가둬요.":cnt===2?"벽 하나를 끄니 그쪽으로 새어 나가요.":cnt===1?"뉴런 하나만 켜니 곧은 선 하나로 반쪽만 나눠요.":"모두 꺼져서 지도가 바닥에 가라앉았어요."}</p>`;
       },
       r:`은닉층은 사람이 시키지 않아도 문제를 풀기 쉬운 중간 경계를 스스로 나눠 맡아요.`,
       hud:S=>{ const cnt=S.m1+S.m2+S.m3; return [["켜진 뉴런",`${cnt} / 3개`,1],["만든 모양",["없음","반쪽 평면","열린 모서리","닫힌 삼각형"][cnt],1]]; },
       scene:S=>{
         const f=peekF(S), B=[], L=[];
         const nm=["왼쪽 벽","위쪽 벽","대각선"], on=[S.m1,S.m2,S.m3], acts=["t1","t2","t3"];
         on.forEach((v,i)=>{
           const nr=part("dl1Neuron","pk"+i,-210,-100+i*100,{m:v?"sun":"off",st:v?"ok":"off",val:String(i+1),fs:19,hit:[`m${i+1}`,v?0:1]});
           B.push(nr);
           L.push({id:"pkl"+i,x:-295,y:-100+i*100,z:24,dy:0,text:nm[i],tone:v?"sun":"mute"});
         });
         const G=8, P0=34, X0=-40, Y0=-G*P0/2;
         for(let r=0;r<G;r++) for(let c=0;c<G;c++){
           const p=f((c+.5)/G,(r+.5)/G);
           B.push({id:`pf${r}_${c}`,x:X0+c*P0,y:Y0+r*P0,z:0,w:P0-3,d:P0-3,h:6+p*26,tone:(p>=.5?"acc":"")+" thin",grow:1});
         }
         L.push({id:"pft",x:X0+G*P0/2,y:-Y0,z:0,dy:26,text:"합쳐진 출력 지도",tone:"mute"});
         return {B,L};
       }}
    ]
  });
}

/* ═════════ 새 레슨 4: 틀린 정도 재기 (LOSSFN) ═════════ */
const LOSSFN=(()=>{
  const f1=x=>(x<-.049?"−":"")+Math.abs(x).toFixed(1), f2=x=>(x<-.0049?"−":"")+Math.abs(x).toFixed(2), neg=v=>String(v).replace("-","−");
  const T3=[2,4,6], mse3=p=>mean(T3.map(y=>(y-p)**2));
  const lossW=w=>14/3*(w-2)**2, dlossW=w=>28/3*(w-2);
  const MODS=[
    {nm:"조심스러운 A",ps:[.8,.75,.7,.4]},
    {nm:"확신이 과한 B",ps:[.99,.98,.95,.02]}
  ];
  const beam=(id,[x1,y1],[x2,y2],wv)=>{
    const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1, trim=38;
    const sx=x1+dx/L*trim, sy=y1+dy/L*trim, ex=x2-dx/L*trim, ey=y2-dy/L*trim;
    const th=Math.max(4,Math.min(20,3+Math.abs(wv)*3.5)), tone=wv<-.04?"bad thin":wv>.04?"acc thin":"ghost";
    return {id,x:Math.min(sx,ex),y:y1-th/2,z:0,w:Math.max(6,Math.abs(ex-sx)),d:th,h:8,tone};
  };

  return {
    id:"loss-fn",title:"틀린 정도 재기",sub:"모델이 얼마나 틀렸는지 점수 하나로 재야, 어느 쪽으로 고칠지 알 수 있어요.",legend:SIM,
    key:"손실 함수 제곱 오차 MSE MAE 절댓값 교차 엔트로피 소프트맥스 손실 지형 경사하강법",
    init:()=>({step:0,pv:1,out:8,cp:50,s0:2,s1:1,gw:-.5,md:0}),
    acts:{
      stepW:S=>{ const nxt=S.gw-.08*dlossW(S.gw); S.gw=Math.max(-1,Math.min(5,Math.round(nxt*20)/20)); }
    },
    goals:[["빼서 제곱하는 손실(MSE)",0],["튀는 점과 제곱 오차",1],["확률 벌점(교차 엔트로피)",2],["소프트맥스로 확률 만들기",3],["손실 지형 따라 내려가기",4],["정확도와 손실의 차이",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["예측 값",String(S.pv),0],["평균 제곱 오차",mse3(S.pv).toFixed(2),1]];
      if(s===1){ const mn=(6+S.out)/4; return [["MSE 기준선",mn.toFixed(1),1],["MAE 기준선","2.0",0],["튀는 점 제곱",String((S.out-2)**2),1]]; }
      if(s===2) return [["고양이 확률",S.cp+"%",0],["교차 엔트로피",(-Math.log(S.cp/100)).toFixed(2),1]];
      if(s===3){ const p=softmax([S.s0,S.s1,0]); return [["고양이",pct(p[0]),1],["강아지",pct(p[1]),0],["새",pct(p[2]),0]]; }
      if(s===4) return [["가중치 w",f2(S.gw),0],["손실",lossW(S.gw).toFixed(2),1],["기울기",f1(dlossW(S.gw)),1]];
      if(s===5) return [["학습 목표","손실 줄이기",1],["규칙","문제에 맞는 자 고르기",0]];
      const m=MODS[S.md], ce=mean(m.ps.map(p=>-Math.log(p)));
      return [["정확도","75% (3/4)",0],["평균 손실",ce.toFixed(2),1],["틀린 문제 벌점",(-Math.log(m.ps[3])).toFixed(2),1]];
    },
    steps:[
      {n:"빼서 제곱",k:"직접 해보기",h:"정답과의 차이를 제곱해 평균 내요",
       b:`<p>틀린 정도를 숫자 하나로 재는 자가 <b>손실 함수</b>예요. 그냥 빼서 더하면 양수와 음수가 지워지니, <b>차이를 제곱</b>해 평균 내요(MSE).</p>`,
       c:S=>{ const sq=T3.map(y=>(y-S.pv)**2), m=mean(sq); return ctl(range("예측 값","pv",S.pv,0,8,1,String(S.pv),"0","8"))+`<p>정답 2, 4, 6과의 제곱 오차는 <b>${sq.join(", ")}</b>, 평균 <b>${m.toFixed(2)}</b>예요. ${S.pv===4?"평균인 4에서 손실이 가장 작아요!":"4에 가까울수록 빨간 오차 기둥이 낮아져요."}</p>`; },
       scene:S=>{
         const B=[], L=[];
         T3.forEach((y,i)=>{
           const x=-170+i*170, sq=(y-S.pv)**2;
           const bt=part("bar","lt"+i,x-32,-45,{w:44,d:44,h:10+y*18,m:"acc",grow:1});
           const bp=part("bar","lp"+i,x+22,-45,{w:44,d:44,h:10+S.pv*18,m:"sun",grow:1});
           const be=part("bar","le"+i,x,55,{w:54,d:44,h:6+Math.min(130,sq*4),m:sq?"bad":"green",grow:1});
           B.push(bt,bp,be);
           L.push(above(bt,`정답 ${y}`,{tone:"mute"}),under(be,`제곱 ${sq}`,{tone:sq?"bad":"ok"}));
         });
         return {B,L,V:[[170,55,150]]};
       }},
      {n:"튀는 점",k:"직접 해보기",h:"큰 실수는 제곱이라 크게 벌받아요",
       b:`<p>오차가 2배면 제곱은 <b>4배</b>, 4배면 <b>16배</b>가 돼요. 튀는 점 하나를 올려 두 기준선이 얼마나 끌려가는지 보세요.</p>`,
       c:S=>{ const mn=(6+S.out)/4; return ctl(range("튀는 점의 값","out",S.out,2,10,1,String(S.out),"보통 (2)","크게 튐 (10)"))+`<p>나머지 셋은 모두 2인데, 제곱 오차(MSE) 기준선은 <b>${mn.toFixed(1)}</b>까지 끌려 올라가요. 절댓값 오차(MAE) 기준선은 <b>2.0</b>을 지켜요.</p>`; },
       r:`튀는 값이 많은 자료에서는 절댓값 오차(MAE)나, 작은 오차만 제곱하는 후버 손실을 쓰기도 해요.`,
       scene:S=>{
         const vals=[2,2,2,S.out], mn=(6+S.out)/4;
         const B=vals.map((v,i)=>part("bar","ob"+i,-250+i*100,-20,{w:54,d:48,h:10+v*16,m:i===3&&v>2?"bad":"acc",grow:1}));
         const lMse=part("bar","omse",235,-75,{w:64,d:46,h:10+mn*16,m:"sun",grow:1});
         const lMae=part("bar","omae",235,65,{w:64,d:46,h:10+2*16,m:"green",grow:1});
         return {B:[...B,lMse,lMae],L:[under(B[0],"보통 3개 (값 2)"),above(B[3],`튀는 점 ${S.out}`,{tone:S.out>2?"bad":"mute"}),above(lMse,`MSE ${mn.toFixed(1)}`,{tone:"sun"}),under(lMae,"MAE 2.0",{tone:"ok"})],V:[[50,-20,180]]};
       }},
      {n:"확률 벌점",k:"직접 해보기",h:"틀린 답을 확신할수록 벌점이 치솟아요",
       b:`<p>정답이 ‘고양이’일 때 모델이 말한 고양이 확률을 <b>p</b>라 해요. <b>교차 엔트로피</b>는 <b>−ln(p)</b>로 벌점을 매겨요.</p>`,
       c:S=>{ const ce=-Math.log(S.cp/100); return ctl(range("고양이 확률 p","cp",S.cp,5,99,1,S.cp+"%","5% (오답 확신)","99% (정답 확신)"))+`<p>벌점은 <b>${ce.toFixed(2)}</b>예요. ${S.cp>=90?"정답을 자신 있게 맞혀서 벌점이 거의 0이에요.":S.cp>=50?"확신이 반쯤이면 벌점이 0.7 안팎이에요.":"정답이 아닌 쪽을 강하게 믿어서 벌점이 가파르게 치솟아요!"}</p>`; },
       r:`제곱 오차는 1이 끝이지만, 교차 엔트로피는 0%에 가까울수록 벌점이 끝없이 커져 오답 확신을 세게 고쳐요.`,
       scene:S=>{
         const p=S.cp/100, ce=-Math.log(p), mx=3.2;
         const cv=seq(39,i=>{ const x=.05+i*.95/38; return [x,Math.min(1,-Math.log(x)/mx)]; });
         const bd=part("dl1Board","cbd",-110,0,{curve:cv,mark:[p,Math.min(1,ce/mx)],col1:"#ff6b57",cap:"교차 엔트로피 −ln(p)"});
         const b1=part("bar","cb1",135,-50,{w:58,d:50,h:10+p*125,m:"acc",grow:1});
         const b2=part("bar","cb2",245,50,{w:58,d:50,h:10+Math.min(165,ce*52),m:ce>1?"bad":ce>.4?"sun":"green",grow:1});
         return {B:[bd,b1,b2],L:[under(bd,"확률 0에 가까우면 급상승"),above(b1,`확률 ${S.cp}%`),above(b2,`벌점 ${ce.toFixed(2)}`,{tone:ce>1?"bad":"sun"})],V:[[245,50,185]]};
       }},
      {n:"소프트맥스",k:"직접 해보기",h:"점수 여럿을 합이 100%인 확률로 바꿔요",
       b:`<p>세 동물 중 하나를 고를 때 <b>소프트맥스</b>는 점수마다 e<sup>점수</sup>를 계산해 나눠, 합이 <b>100%</b>인 확률을 만들어요.</p>`,
       c:S=>{ const p=softmax([S.s0,S.s1,0]), ce=-Math.log(p[0]); return ctl(range("고양이 점수","s0",S.s0,-2,4,1,neg(S.s0),"−2","+4")+range("강아지 점수","s1",S.s1,-2,4,1,neg(S.s1),"−2","+4"))+`<p>새 점수는 0 고정. 확률은 <b>${pct(p[0])}, ${pct(p[1])}, ${pct(p[2])}</b> (정답이 고양이면 손실 <b>${ce.toFixed(2)}</b>).</p>`; },
       scene:S=>{
         const sc=[S.s0,S.s1,0], p=softmax(sc), nm=["고양이","강아지","새"], best=argmax(p);
         const inp=sc.map((v,i)=>part("dl1Node","smx"+i,-230,(i-1)*120,{w:68,d:58,h:44,op:nm[i][0],fs:19,val:neg(v),m:v<0?"steel":"acc"}));
         const gate=part("dl1Node","smg",-30,0,{w:84,d:74,h:54,op:"Soft",fs:19,val:"합 100%",m:"sun"});
         const out=p.map((v,i)=>part("bar","smo"+i,170,(i-1)*120,{w:60,d:52,h:10+v*145,m:i===best?"sun":"acc",grow:1}));
         return {
           B:[...inp,gate,...out],
           W:[...inp.map(a=>({...link(a,gate,{at:-130}),arrow:1})),...out.map(b=>({...link(gate,b,{at:70}),arrow:1}))],
           L:[...inp.map((a,i)=>({id:"smi"+i,x:-315,y:(i-1)*120,z:22,dy:0,text:`${nm[i]} ${neg(sc[i])}`,tone:"mute"})),above(gate,"소프트맥스",{tone:"sun",dy:-34}),...out.map((b,i)=>({id:"sml"+i,x:275,y:(i-1)*120,z:24,dy:0,text:`${nm[i]} ${pct(p[i])}`,tone:i===best?"sun":"mute"}))],
           V:[[320,120,165],[-345,-120,0]]
         };
       }},
      {n:"손실 지형",k:"직접 해보기",h:"손실이 가장 낮은 골짜기를 찾아 굴러가요",
       b:`<p>가중치 w를 옮기면 손실이 골짜기처럼 변해요. <b>기울기 반대쪽</b>으로 걸어가면 바닥(w=2)에 닿아요.</p>`,
       c:S=>{ const sl=dlossW(S.gw); return ctl(range("가중치 w","gw",S.gw,-1,5,.25,f2(S.gw),"−1.0","+5.0")+act("stepW","기울기 따라 한 걸음 굴리기"))+`<p>${Math.abs(sl)<.6?"<b>바닥(w=2)에 거의 닿았어요!</b> 기울기가 0에 가까워요.":sl<0?"기울기가 음수라 <b>오른쪽(+)</b>으로 내려가요.":"기울기가 양수라 <b>왼쪽(−)</b>으로 내려가요."}</p>`; },
       r:`걸음 크기·관성 같은 옵티마이저는 LLM 작동 원리(llm) 앱 ‘내려가는 법’에서 배워요.`,
       scene:S=>{
         const L=lossW(S.gw), sl=dlossW(S.gw), mx=42, u=(S.gw+1)/6, v=Math.min(1,L/mx);
         const cv=seq(37,i=>{ const w=-1+i/6; return [i/36,Math.min(1,lossW(w)/mx)]; });
         const du=.13, t1=Math.max(0,Math.min(1,v-sl*6/mx*du)), t2=Math.max(0,Math.min(1,v+sl*6/mx*du));
         const bd=part("dl1Board","gbd",-105,0,{curve:cv,mark:[u,v],tan:[Math.max(0,u-du),t1,Math.min(1,u+du),t2],cap:"손실 골짜기 L(w)"});
         const n1=part("dl1Neuron","gn1",115,-55,{m:"acc",val:"x=2",fs:14});
         const n2=part("dl1Neuron","gn2",265,-55,{m:Math.abs(S.gw-2)<.2?"green":"sun",val:f1(S.gw*2),fs:15});
         const br=part("bar","gbr",190,65,{w:68,d:54,h:8+Math.min(130,L*3),m:L<1?"green":L<8?"sun":"bad",grow:1});
         return {
           B:[bd,beam("gbm",[115,-55],[265,-55],S.gw),n1,n2,br],
           L:[under(bd,`w = ${f2(S.gw)}`),above(n2,"정답 4",{tone:"mute"}),above(br,`손실 ${L.toFixed(2)}`,{tone:L<1?"ok":"bad"})],
           V:[[190,65,155]]
         };
       }},
      {n:"재는 것이 목표",k:"개념",h:"무엇을 재느냐가 모델의 행동을 정해요",legend:EX,
       b:`<p>모델은 오직 <b>손실 숫자를 줄이는 쪽</b>으로만 배워요. 같은 자료라도 제곱 오차로 재면 평균을, 절댓값 오차로 재면 가운데 값을 향해 가요.</p><p>그래서 풀려는 일에 어울리지 않는 손실 함수를 쓰면, 손실은 줄어도 원하는 답과 어긋날 수 있어요.</p>`,
       r:`사진을 또렷하게 만들 때 픽셀 제곱 오차만 쓰면, 여러 가능성의 평균을 내서 흐릿한 그림이 나오기도 해요.`,
       hud:()=>[["학습 목표","손실 줄이기",1],["핵심","문제에 맞는 자 고르기",0]],
       scene:()=>{
         const items=[["MSE","평균 쪽","숫자 예측","acc"],["MAE","중앙값 쪽","튀는 값 많음","green"],["CE","확률 맞춤","분류 문제","sun"]];
         const B=[], W=[], L=[];
         items.forEach(([op,to,nm,m],i)=>{
           const x=-210+i*210;
           const n=part("dl1Node","gln"+i,x,-55,{op,fs:20,val:nm.split(" ")[0],m});
           const t=part("dl1Neuron","glt"+i,x,85,{m,val:to.split(" ")[0],fs:13});
           B.push(n,t); W.push({...link(n,t),arrow:1});
           L.push(above(n,nm,{tone:"mute"}),under(t,to,{tone:m==="sun"?"sun":""}));
         });
         return {B,W,L};
       }},
      {n:"확신이 엉망",k:"직접 해보기",h:"맞힌 개수는 같아도 손실은 크게 달라요",
       b:`<p>두 모델 모두 4문제 중 <b>3문제(75%)</b>를 맞혔어요. 틀린 1문제에서 얼마나 확신했는지에 따라 손실이 얼마나 다른지 보세요.</p>`,
       c:S=>{ const m=MODS[S.md], ce=mean(m.ps.map(p=>-Math.log(p))); return ctl(picks("어느 모델을 볼까요?","md",MODS.map(x=>x.nm),S.md))+`<p>평균 교차 엔트로피는 <b>${ce.toFixed(2)}</b>예요. ${S.md?"틀린 4번을 98% 확신해서 혼자 벌점 <b>3.91</b>을 받았어요.":"틀린 4번에서 확신이 낮아(60%) 벌점이 <b>0.92</b>로 훨씬 작아요."}</p>`; },
       r:`정확도는 맞고 틀림만 세지만, 손실은 확신의 크기까지 따져요. 그래서 학습할 때는 정확도 대신 손실을 줄여요.`,
       scene:S=>{
         const m=MODS[S.md], B=[], L=[];
         m.ps.forEach((p,i)=>{
           const x=-165+i*110, y=165-i*110, pen=-Math.log(p), ok=p>=.5;
           const b=part("bar","mb"+i,x,y,{w:64,d:56,h:8+pen*44,m:ok?"green":"bad",grow:1});
           B.push(b);
           L.push(above(b,`벌점 ${pen.toFixed(2)}`,{tone:ok?"ok":"bad"}),under(b,`${i+1}번 (${pct(p)})`,{tone:ok?"mute":"bad"}));
         });
         return {B,L,V:[[165,-165,190]]};
       }}
    ]
  };
})();

/* ═════════ 새 레슨 5: 뒤로 전하는 계산 (CHAINR) ═════════ */
const CHAINR=(()=>{
  const neg=v=>String(v).replace("-","−");
  const MULTS=[.25,1,1.5], HS=[1,.5,.1,.01,.001];
  const fmtG=v=>v>=100?num(v):v>=1?v.toFixed(2):v>=.001?v.toFixed(4):v.toExponential(1);

  return {
    id:"chain-rule",title:"뒤로 전하는 계산",sub:"연쇄 법칙으로 복잡한 식의 기울기를 거꾸로 한 번에 구해요.",legend:SIM,
    key:"계산 그래프 연쇄 법칙 역전파 기울기 소실 기울기 폭발 자동 미분 수치 미분",
    init:()=>({step:0,stg:2,cx:2,op:1,ga:2,gb:3,cw1:2,cw2:3,dir:1,fw:3,mult:0,dep:6,hi:2}),
    goals:[["계산 그래프 그리기",0],["더하기·곱하기 기울기 규칙",1],["연쇄 법칙으로 곱해 가기",2],["한 번의 역전파",3],["기울기 소실과 폭발",4],["수치 미분으로 검사하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["중간 u=x+1",S.stg>=1?String(S.cx+1):"–",S.stg===1],["결과 y=u×3",S.stg>=2?String((S.cx+1)*3):"–",S.stg===2]];
      if(s===1) return [["결과",String(S.op?S.ga*S.gb:S.ga+S.gb),0],["a 기울기",String(S.op?S.gb:1),1],["b 기울기",String(S.op?S.ga:1),1]];
      if(s===2) return [["y (x=2)",String(2*S.cw1*S.cw2),0],["dy/du",String(S.cw2),0],["dy/dx",String(S.cw1*S.cw2),1]];
      if(s===3){ const y=3*S.fw, e=y-11, L=e*e; return [["손실 L",String(L),0],["w 기울기",S.dir?neg(6*e):"–",S.dir===1],["b 기울기",S.dir?neg(2*e*S.fw):"–",S.dir===1]]; }
      if(s===4){ const m=MULTS[S.mult], v=Math.pow(m,S.dep); return [["층마다 곱",m+"배",0],[`${S.dep}층 뒤 기울기`,fmtG(v),1]]; }
      if(s===5) return [["순전파","계산 순서 기록",0],["역전파","기록을 거꾸로 훑기",1]];
      const h=HS[S.hi], ng=((3+h)**2-9)/h;
      return [["역전파 값","6.000",0],["수치 미분",ng.toFixed(3),1],["차이",Math.abs(ng-6).toFixed(3),1]];
    },
    steps:[
      {n:"계산 그래프",k:"직접 해보기",h:"식을 마디 상자와 화살표로 펼쳐요",
       b:`<p>복잡한 식도 <b>더하기(+)와 곱하기(×)</b> 조각으로 쪼개 이을 수 있어요. 이 그림이 <b>계산 그래프</b>예요.</p>`,
       c:S=>{ const u=S.cx+1, y=u*3; return ctl(picks("그래프 잇기","stg",["1. 입력만","2. + 잇기","3. × 까지 잇기"],S.stg)+GAP+range("입력 x","cx",S.cx,1,4,1,String(S.cx),"1","4"))+`<p>식: (x + 1) × 3. ${S.stg===0?"먼저 입력 x, b, w 세 값을 놓아요.":S.stg===1?`x(${S.cx})와 b(1)를 더해 중간값 <b>u = ${u}</b>를 만들어요.`:`중간값 ${u}에 w(3)를 곱해 최종 결과 <b>y = ${y}</b>가 나와요.`}</p>`; },
       r:`수백 층짜리 신경망도 결국 이런 작은 마디들이 길게 이어진 계산 그래프예요.`,
       scene:S=>{
         const u=S.cx+1, y=u*3;
         const nx=part("dl1Node","gx",-260,-85,{op:"x",val:String(S.cx),m:"sun"});
         const nb=part("dl1Node","gb",-260,65,{op:"b",val:"1",m:"steel"});
         const nw=part("dl1Node","gw",-40,125,{op:"w",val:"3",m:"violet"});
         const B=[nx,nb,nw], W=[], L=[above(nx,`x = ${S.cx}`,{tone:"sun"}),under(nb,"b = 1"),under(nw,"w = 3")];
         if(S.stg>=1){
           const np=part("dl1Node","gp",-40,-15,{op:"+",val:`u=${u}`,m:"acc"});
           B.push(np); W.push({...link(nx,np,{at:-155}),arrow:1,flow:go2(1.4,"sun",1)},{...link(nb,np,{at:-155}),arrow:1});
           L.push(above(np,`u = ${u}`));
           if(S.stg>=2){
             const nm=part("dl1Node","gm",195,45,{op:"×",val:`y=${y}`,m:"green"});
             B.push(nm); W.push({...link(np,nm,{at:75}),arrow:1,flow:go2(1.4,"acc",1)},{...link(nw,nm,{at:75}),arrow:1});
             L.push(above(nm,`결과 y = ${y}`,{tone:"ok"}));
           }
         }
         return {B,W,L};
       }},
      {n:"두 마디 규칙",k:"직접 해보기",h:"더하기는 그대로, 곱하기는 짝꿍을 곱해요",
       b:`<p><b>더하기</b>는 기울기를 그대로 나누고, <b>곱하기</b>는 상대방 값을 곱해 거꾸로 전해요.</p>`,
       c:S=>ctl(picks("마디 종류","op",["더하기 (+)","곱하기 (×)"],S.op)+range("입력 a","ga",S.ga,1,5,1,String(S.ga),"1","5")+range("입력 b","gb",S.gb,1,5,1,String(S.gb),"1","5"))+`<p>${S.op?`a의 기울기는 <b>b(${S.gb})</b>, b의 기울기는 <b>a(${S.ga})</b>. 서로 짝꿍을 곱해요.`:`a나 b가 1 커지면 결과도 <b>1</b> 커져요. 기울기가 그대로 지나가요.`}</p>`,
       scene:S=>{
         const out=S.op?S.ga*S.gb:S.ga+S.gb, da=S.op?S.gb:1, db=S.op?S.ga:1;
         const na=part("dl1Node","oa",-220,-85,{op:"a",val:`기울기 ${da}`,bwd:1,m:"sun"});
         const nb=part("dl1Node","ob",-220,85,{op:"b",val:`기울기 ${db}`,bwd:1,m:"violet"});
         const no=part("dl1Node","oo",15,0,{op:S.op?"×":"+",val:String(out),m:"acc"});
         const ny=part("dl1Node","oy",235,0,{op:"y",val:"기울기 1",bwd:1,m:"green"});
         return {
           B:[na,nb,no,ny],
           W:[{...link(ny,no),tone:"bad",arrow:1,flow:go2(1.4,"bad",1)},{...link(no,na,{at:-105}),tone:"bad",arrow:1,flow:go2(1.4,"bad",1)},{...link(no,nb,{at:-105}),tone:"bad",arrow:1,flow:go2(1.4,"bad",1)}],
           L:[above(na,`a=${S.ga} → ×${da}`,{tone:"bad"}),under(nb,`b=${S.gb} → ×${db}`,{tone:"bad"}),above(no,`결과 ${out}`),under(ny,"뒤에서 온 기울기 1",{tone:"mute"})]
         };
       }},
      {n:"연쇄 법칙",k:"직접 해보기",h:"마디마다 기울기를 차례로 곱해 가요",
       b:`<p>마디가 이어져 있으면 뒤에서부터 <b>기울기를 차례로 곱하며</b> 앞으로 와요. 이게 <b>연쇄 법칙</b>이에요.</p>`,
       c:S=>{ const y=2*S.cw1*S.cw2; return ctl(range("첫 곱하기 w₁","cw1",S.cw1,1,4,1,String(S.cw1),"1","4")+range("둘째 곱하기 w₂","cw2",S.cw2,1,4,1,String(S.cw2),"1","4"))+`<p>x가 1 커지면 y는 ${S.cw1} × ${S.cw2} = <b>${S.cw1*S.cw2}</b> 커져요. (x=2일 때 y=${y})</p>`; },
       r:`맞물린 톱니바퀴 회전 비율의 곱과 같아요. 미분 기초는 미분과 적분(calc) 앱에서 다뤄요.`,
       scene:S=>{
         const u=2*S.cw1, y=u*S.cw2, g=S.cw1*S.cw2;
         const n0=part("dl1Node","cn0",-245,0,{op:"x",val:`기울기 ${g}`,bwd:1,m:"sun"});
         const n1=part("dl1Node","cn1",0,0,{op:`×${S.cw1}`,fs:20,val:`u=${u}`,m:"acc"});
         const n2=part("dl1Node","cn2",245,0,{op:`×${S.cw2}`,fs:20,val:`y=${y}`,m:"green"});
         return {
           B:[n0,n1,n2],
           W:[
             {...link(n0,n1,{off:-16}),tone:"acc",arrow:1},
             {...link(n1,n2,{off:-16}),tone:"acc",arrow:1},
             {...link(n2,n1,{off:16}),tone:"bad",arrow:1,flow:go2(1.4,"bad",1)},
             {...link(n1,n0,{off:16}),tone:"bad",arrow:1,flow:go2(1.4,"bad",1)}
           ],
           L:[above(n0,"x = 2",{tone:"sun"}),under(n0,`dy/dx = ${g}`,{tone:"bad"}),above(n1,`×${S.cw1}`),under(n1,`dy/du = ${S.cw2}`,{tone:"bad"}),above(n2,`결과 ${y}`,{tone:"ok"})]
         };
       }},
      {n:"한 번에 모두",k:"직접 해보기",h:"역전파 한 번이면 모든 기울기가 나와요",
       b:`<p>숫자마다 따로 계산하면 너무 느려요. <b>역전파</b>는 손실에서 거꾸로 한 번만 훑어 <b>모든 가중치와 치우침의 기울기</b>를 얻어요.</p>`,
       c:S=>{ const y=3*S.fw, e=y-11, L=e*e, gw=6*e, gb=2*e*S.fw; return ctl(picks("흐름 방향","dir",["앞으로 (순전파)","뒤로 (역전파)"],S.dir)+GAP+range("가중치 w","fw",S.fw,1,5,1,String(S.fw),"1","5"))+`<p>${S.dir?`역전파 한 번으로 <b>w 기울기 ${neg(gw)}</b>, <b>b 기울기 ${neg(gb)}</b>를 함께 구했어요.`:`순전파로 u=3, y=${y}, 손실 L=(${y}−11)²=<b>${L}</b>을 계산해 둬요.`}</p>`; },
       scene:S=>{
         const y=3*S.fw, e=y-11, L=e*e, dy=2*e, gw=6*e, gb=2*e*S.fw, bw=S.dir===1;
         const nx=part("dl1Node","fx",-275,-85,{op:"x",val:bw?neg(gb):"2",bwd:bw,m:"steel"});
         const nb=part("dl1Node","fb",-275,75,{op:"b",val:bw?neg(gb):"1",bwd:bw,m:"sun"});
         const np=part("dl1Node","fp",-95,-10,{op:"+",val:bw?neg(gb):"u=3",bwd:bw,m:"acc"});
         const nw=part("dl1Node","fw",-95,125,{op:"w",val:bw?neg(gw):String(S.fw),bwd:bw,m:"violet"});
         const nm=part("dl1Node","fm",95,40,{op:"×",val:bw?neg(dy):`y=${y}`,bwd:bw,m:"acc"});
         const nl=part("dl1Node","fl",275,40,{op:"L",val:String(L),bwd:bw,m:L?"bad":"green"});
         const edge=(a,b,at)=>bw?{...link(b,a,{at}),tone:"bad",arrow:1,flow:go2(1.5,"bad",1)}:{...link(a,b,{at}),tone:"acc",arrow:1,flow:go2(1.5,"sun",1)};
         return {
           B:[nx,nb,np,nw,nm,nl],
           W:[edge(nx,np,-185),edge(nb,np,-185),edge(np,nm,0),edge(nw,nm,0),edge(nm,nl,185)],
           L:[above(nb,bw?`b 기울기 ${neg(gb)}`:"b = 1",{tone:bw?"bad":"mute"}),under(nw,bw?`w 기울기 ${neg(gw)}`:`w = ${S.fw}`,{tone:bw?"bad":"sun"}),above(nl,`손실 ${L}`,{tone:L?"bad":"ok"})]
         };
       }},
      {n:"사라지고 커짐",k:"직접 해보기",h:"작은 수를 거듭 곱하면 사라지고, 크면 커져요",
       b:`<p>층마다 기울기가 1보다 작으면 <b>소실</b>되고, 1보다 크면 <b>폭발</b>해요. 층 수를 늘려 보세요.</p>`,
       c:S=>{ const m=MULTS[S.mult], v=Math.pow(m,S.dep); return ctl(picks("층마다 곱하는 기울기","mult",["0.25 (S자)","1.0 (ReLU)","1.5 (큰 값)"],S.mult)+range("층 수","dep",S.dep,1,10,1,S.dep+"층","1층","10층"))+`<p>${m}을 ${S.dep}번 곱하면 <b>${fmtG(v)}</b>. ${S.mult===0?"앞층 기울기가 거의 0이라 학습이 멈춰요.":S.mult===1?"몇 층을 지나도 기울기가 1로 살아 있어요.":"앞층으로 갈수록 숫자가 걷잡을 수 없이 커져요."}</p>`; },
       r:`그래서 ReLU, 초기값(2장), 건너뛰는 길(3장)로 기울기를 1 근처로 지켜요.`,
       scene:S=>{
         const m=MULTS[S.mult], vals=seq(S.dep,i=>Math.pow(m,i+1));
         const B=vals.map((v,i)=>{
           const h=S.mult===0?Math.max(4,v*320):S.mult===1?88:Math.min(185,18+v*3);
           return part("bar","vd"+i,-(S.dep-1)*27+i*54,0,{w:40,d:48,h,m:S.mult===0?(v<.02?"off":"acc"):S.mult===1?"green":v>8?"bad":"sun",grow:1,delay:i*25});
         });
         const L=S.dep===1?[above(B[0],`1층 뒤 ${fmtG(vals[0])}`,{tone:S.mult===1?"ok":"sun"})]:[under(B[0],`1층 뒤 ${fmtG(vals[0])}`,{tone:"mute"}),above(B.at(-1),`${S.dep}층 뒤 ${fmtG(vals.at(-1))}`,{tone:S.mult===1?"ok":"bad"})];
         return {B,L,V:[[0,0,195]]};
       }},
      {n:"자동 미분",k:"개념",h:"컴퓨터가 계산을 기록해 알아서 미분해요",legend:EX,
       b:`<p>수천 층짜리 식을 사람이 손으로 미분하진 않아요. 딥러닝 도구는 순전파 때 한 계산을 <b>기록표</b>에 적어 뒀다가, 끝나면 거꾸로 훑어요.</p><p>이 기능이 <b>자동 미분</b>이에요. 앞 단계의 마디 규칙과 연쇄 법칙을 컴퓨터가 대신 실행해 줘요.</p>`,
       r:`PyTorch나 JAX 같은 도구가 이 방식을 써요. 앞 단계 계산 값을 잠깐 기억해 둬야 해서 학습 때 메모리를 많이 써요.`,
       scene:()=>{
         const lp=part("laptop","alp",-265,0,{w:102,d:76,h:78,text:"y=(x+b)w",fs:13});
         const belt=part("belt","ablt",0,0,{w:240,d:64,h:34});
         const n1=part("dl1Node","an1",-65,0,{z:34,w:56,d:48,h:38,op:"+",fs:19,m:"acc"});
         const n2=part("dl1Node","an2",55,0,{z:34,w:56,d:48,h:38,op:"×",fs:19,m:"sun"});
         const ch=part("chip","ach",250,0,{m:"green",text:"기울기",fs:15});
         return {
           B:[lp,belt,n1,n2,ch],
           W:[{...link(lp,belt),arrow:1,flow:go2(1.4,"sun",2)},{...link(belt,ch),arrow:1,flow:go2(1.4,"green",2)}],
           L:[under(lp,"내가 쓴 식"),above(n1,"순전파 기록",{tone:"mute"}),under(belt,"계산 기록표"),under(ch,"자동으로 구한 기울기",{tone:"ok"})]
         };
       }},
      {n:"수치 미분 확인",k:"직접 해보기",h:"살짝 바꿔 역전파가 맞는지 검사해요",
       b:`<p>역전파가 맞는지 검사할 때, 값을 <b>작은 h만큼</b> 늘려 기울기를 직접 재요(<b>수치 미분</b>).</p>`,
       c:S=>{ const h=HS[S.hi], ng=((3+h)**2-9)/h; return ctl(picks("바꿔 볼 크기 h","hi",HS.map(String),S.hi))+`<p>f(w)=w², w=3에서 (f(3+${h})−f(3))÷${h} = <b>${ng.toFixed(3)}</b>. 역전파 <b>6.000</b>과 차이는 <b>${Math.abs(ng-6).toFixed(3)}</b>예요.</p>`; },
       r:`수치 미분은 느려서 학습엔 역전파를 쓰고, 검사할 때만 써요.`,
       scene:S=>{
         const h=HS[S.hi], ng=((3+h)**2-9)/h, mapX=w=>(w-1)/4, mapY=y=>y/25;
         const cv=seq(33,i=>{ const w=1+i/8; return [mapX(w),mapY(w*w)]; });
         const w1=3, w2=3+h, y1=9, y2=w2*w2;
         const bd=part("dl1Board","nbd",-110,0,{curve:cv,mark:[mapX(w1),mapY(y1)],mark2:[mapX(w2),mapY(y2)],tan:[mapX(2.1),mapY(Math.max(0,y1-ng*.9)),mapX(Math.min(5,w2+.4)),mapY(Math.min(25,y2+ng*.4))],cap:"f(w) = w² (w=3)"});
         const b1=part("bar","nb1",135,-50,{w:58,d:50,h:6*18,m:"acc",grow:1});
         const b2=part("bar","nb2",245,50,{w:58,d:50,h:Math.min(160,ng*18),m:Math.abs(ng-6)<.02?"green":"sun",grow:1});
         return {
           B:[bd,b1,b2],
           L:[under(bd,`h = ${h}`),above(b1,"역전파 6.000"),above(b2,`수치 ${ng.toFixed(3)}`,{tone:Math.abs(ng-6)<.02?"ok":"sun"})],
           V:[[245,50,150]]
         };
       }}
    ]
  };
})();
