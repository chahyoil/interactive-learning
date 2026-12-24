"use strict";
/* ═════════ 2장 톱니바퀴 계산기와 배비지 ═════════ */

/* ───────── 2장 전용 그림 부품 (3종) ───────── */
ART.computing2Gear=function(w,d,h,o){
  const m=mat(o,"sun"), dig=((o.dig??0)%10+10)%10, cx=w/2, cy=d/2, rIn=Math.min(w,d)*.33, rOut=Math.min(w,d)*.47, zB=3, zT=Math.max(12,h*.64);
  const tooth=i=>{
    const a=((i-dig)*Math.PI*2)/10, da=.17, tm=i===0&&o.carry?MAT.bad:i===0?MAT.acc:m;
    const p0=[cx+Math.cos(a-da)*rIn,cy+Math.sin(a-da)*rIn], p1=[cx+Math.cos(a-da)*rOut,cy+Math.sin(a-da)*rOut];
    const p2=[cx+Math.cos(a+da)*rOut,cy+Math.sin(a+da)*rOut], p3=[cx+Math.cos(a+da)*rIn,cy+Math.sin(a+da)*rIn];
    let t=pg([[...p1,zT],[...p2,zT],[...p2,zB],[...p1,zB]],tm[1]);
    t+=pg([[...p2,zT],[...p3,zT],[...p3,zB],[...p2,zB]],tm[2]);
    t+=pg([[...p0,zT],[...p1,zT],[...p1,zB],[...p0,zB]],tm[2]);
    t+=pg([[...p0,zT],[...p1,zT],[...p2,zT],[...p3,zT]],tm[0]);
    return {dep:Math.cos(a)+Math.sin(a),s:t};
  };
  const ts=seq(10,tooth).sort((a,b)=>a.dep-b.dep);
  let s=ts.filter(t=>t.dep<0).map(t=>t.s).join("");
  s+=cyl(cx,cy,zB,rIn,zT-zB,m);
  s+=ts.filter(t=>t.dep>=0).map(t=>t.s).join("");
  const pa=-dig*Math.PI*2/10;
  s+=disc(cx,cy,zT,rIn*.8,"rgba(20,30,50,.15)",NOL);
  s+=line([[cx,cy,zT],[cx+Math.cos(pa)*rIn*.78,cy+Math.sin(pa)*rIn*.78,zT]],o.carry?"#ff6b57":"#23211d",2.4);
  s+=disc(cx,cy,zT,rIn*.56,o.st==="bad"?"#8a2d1f":o.st==="off"?"#6b7280":"#1c2940");
  const txt=o.txt!==undefined?String(o.txt):String(dig);
  s+=word(txt,"S",cx,cy,zT,Math.min(w,d)*(txt.length>2?.19:.27),"#fff",1);
  if(o.comp!==undefined){
    s+=disc(cx+rIn*.52,cy+rIn*.52,zT+2,rIn*.26,"var(--sun-l)");
    s+=word(String(o.comp),"S",cx+rIn*.52,cy+rIn*.52,zT+2,Math.min(w,d)*.16,"#23211d",1);
  }
  if(o.st==="bad") s+=ico("x","S",cx,cy,zT+8,34,"#ff6b57",4);
  return s;
};
SIZE.computing2Gear=[88,88,42];

ART.computing2Drum=function(w,d,h,o){
  const m=mat(o,"sun"), pos=Math.max(1,Math.min(9,o.pos||5)), turn=o.turn||0;
  let s=cube(0,0,0,w,d,8,MAT.navy);
  s+=cube(4,d*.18,8,10,d*.64,h*.64,MAT.steel)+cube(w-14,d*.18,8,10,d*.64,h*.64,MAT.steel);
  const bx=16, bw=w-32, by=d*.22, bd=d*.52, bz=h*.22, bh=h*.54;
  s+=cube(bx,by,bz,bw,bd,bh,m);
  const px=bx+bw*((10-pos)/10);
  for(let k=0;k<9;k++){
    const len=(bw-4)*((k+1)/9), hit=bx+2+len>=px, col=o.st==="bad"?"#ff6b57":hit?"#1c2940":"rgba(35,33,29,.28)";
    const z=bz+bh*(.08+k*.094);
    s+=onF(bx+2,z,len,bh*.055,by+bd,col);
    if(k%2===0) s+=onT(bx+2,by+bd*(.12+k*.09),len,bd*.09,bz+bh,col);
  }
  s+=cube(px-6,by+bd-2,bz-4,12,d*.26,bh+8,o.st==="bad"?MAT.bad:MAT.acc);
  s+=onT(px-4,by+bd,8,d*.22,bz+bh+4,"rgba(255,255,255,.35)");
  const ang=(turn%4)*Math.PI/2, cx=w-4, cy=d*.5, cz=bz+bh*.5, r=14;
  s+=line([[cx,cy,cz],[cx+14,cy,cz]],"#23211d",4)+line([[cx+14,cy,cz],[cx+14,cy+Math.cos(ang)*r,cz+Math.sin(ang)*r]],"#23211d",3.5);
  s+=disc(cx+14,cy+Math.cos(ang)*r,cz+Math.sin(ang)*r,4.5,"var(--sun)");
  if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.65,38,"#ff6b57",4);
  return s;
};
SIZE.computing2Drum=[132,76,72];

ART.computing2Card=function(w,d,h,o){
  const m=o.st==="bad"?MAT.bad:mat(o,"card"), z0=o.slot?12:0, ch=h-z0, Y=d*.75;
  let s=o.slot?cube(-5,0,0,w+10,d+8,13,MAT.steel):"";
  s+=cube(0,d*.25,z0,w,d*.5,ch,m);
  s+=onF(w*.07,z0+ch*.74,w*.86,ch*.19,Y,o.active?"var(--acc)":"#35445f");
  if(o.txt) s+=word(o.txt,"F",w/2,Y,z0+ch*.835,Math.min(13,w*(String(o.txt).length>3?.17:.22)),"#fff",1);
  const mask=o.holes??0b101101101010;
  for(let r=0;r<3;r++) for(let c=0;c<4;c++){
    const bit=(mask>>(r*4+c))&1, hx=w*(.13+c*.205), hz=z0+ch*(.53-r*.2);
    s+=onF(hx,hz,w*.12,ch*.11,Y,bit?"#16203a":"rgba(35,33,29,.16)");
  }
  return s;
};
SIZE.computing2Card=[68,22,88];

/* ───────── 1. 파스칼의 계산기 ───────── */
const PASCAL=(()=>{
  const ADDS=[125,480,1250], CHAINS=[1234,1299,1999,9999];
  const WHY=[
    ["비싼 값","황동 톱니를 장인이 손으로 일일이 깎아 값이 아주 비쌌어요."],
    ["잦은 고장","올림 걸쇠가 섬세해 운반하거나 세게 돌리면 금방 틀어졌어요."],
    ["계산원 임금","당시에는 사람 계산원을 고용하는 쪽이 훨씬 싸고 편했어요."]
  ];
  const digs=(v,n)=>seq(n,i=>Math.floor(v/Math.pow(10,n-1-i))%10);
  const carryCnt=v=>{ let c=1, t=v; while(t%10===9&&c<4){ c++; t=Math.floor(t/10); } return c; };
  return {
    id:"pascaline",title:"파스칼의 계산기",sub:"톱니바퀴가 한 바퀴 돌면 옆 바퀴가 한 칸 움직여요.",legend:SIM,
    key:"파스칼린 톱니 올림 9의 보수 올림 연쇄 주행계",
    init:()=>({step:0,val:8,carried:0,sum:347,addIdx:0,lastC:[],sa:75,sb:20,chain:3,pushed:0,whyNo:0}),
    enter:S=>{ S.carried=0; S.pushed=0; S.lastC=[]; },
    changed:(S,k)=>{ if(k==="chain") S.pushed=0; },
    acts:{
      tick:S=>{ const prev=Math.floor(S.val/10); S.val=(S.val+1)%100; S.carried=Math.floor(S.val/10)!==prev?1:0; },
      add5:S=>{ const prev=Math.floor(S.val/10); S.val=(S.val+5)%100; S.carried=Math.floor(S.val/10)!==prev?1:0; },
      zero:S=>{ S.val=0; S.carried=0; },
      doAdd:S=>{
        const a=ADDS[S.addIdx], before=digs(S.sum,6), next=(S.sum+a)%1000000;
        const c=[]; let cy=0;
        for(let i=5;i>=0;i--){ const s=before[i]+digs(a,6)[i]+cy; cy=s>=10?1:0; if(cy) c.push(i-1); }
        S.sum=next; S.lastC=c.filter(i=>i>=0);
      },
      rstAdd:S=>{ S.sum=347; S.lastC=[]; },
      step1:S=>{ S.pushed=S.pushed?0:1; }
    },
    goals:[["세금 계산을 돕던 소년",0],["열 칸마다 옆 바퀴로 올림",1],["여섯 자리 덧셈 돌리기",2],["9의 보수로 빼기 계산",3],["올림 연쇄와 한계",4],["주행계에 남은 원리",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["제작 시기","1640년대",0],["목적","세금 덧셈",1]];
      if(s===1) return [["십의 자리",Math.floor(S.val/10),0],["일의 자리",S.val%10,1],["올림",S.carried?"발생!":"대기",S.carried]];
      if(s===2) return [["현재 합계",num(S.sum),1],["올림 난 자리",S.lastC.length?S.lastC.length+"곳":"없음",0]];
      if(s===3) return [["계산식",`${S.sa} − ${S.sb}`,0],["9의 보수",String(99-S.sb).padStart(2,"0"),0],["답",S.sa-S.sb,1]];
      if(s===4){ const n=CHAINS[S.chain], k=carryCnt(n); return [["현재 수",num(S.pushed?(n+1)%10000:n),0],["움직이는 바퀴",k+"개",k>=3?1:0]]; }
      if(s===5) return [["제작 수량","약 50대",0],["핵심 걸림돌",WHY[S.whyNo][0],1]];
      return [["자리 올림","10진 톱니",0],["오늘의 예","주행계",1]];
    },
    steps:[
      {n:"소년의 고민",k:"개념",h:"세금 계산을 돕던 열아홉 소년",legend:EX,
       b:`<p>1640년대 프랑스에서 세무 관리였던 아버지는 밤마다 장부를 손으로 더했어요. 열아홉 살 블레즈 파스칼은 덧셈을 대신할 톱니 기계 <b>파스칼린</b>을 만들기 시작했어요.</p>`,
       r:`파스칼은 1642년 무렵 첫 시제품을 만들었고, 여러 해에 걸쳐 약 50대를 제작했다고 알려져 있어요.`,
       scene:()=>{
         const p=part("person","boy",-220,0,{h:62,m:"acc"}), d=part("doc","tax",-70,-70,{w:44,d:20,h:54,m:"white"});
         const pad=part("pad","base",140,10,{w:230,d:130,h:10}), g1=part("computing2Gear","g1",90,10,{z:10,dig:4,m:"sun"}), g2=part("computing2Gear","g2",190,10,{z:10,dig:2,m:"sun"});
         return {B:[p,d,pad,g1,g2],L:[under(p,"파스칼"),above(d,"세금 장부",{tone:"mute"}),under(pad,"파스칼린 구상",{tone:"sun"})],W:[{...link(p,pad),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"톱니 올림",k:"직접 해보기",h:"열 칸 차면 옆 바퀴가 돌아요",
       b:`<p>바퀴 하나에 톱니가 열 개예요. 일의 자리가 9에서 0으로 넘어가면 옆 바퀴가 <b>딱 한 칸</b> 돌아요.</p>`,
       c:S=>ctl(act("tick","+1 돌리기")+act("add5","+5 돌리기",1))+`<p>지금 값은 <b>${String(S.val).padStart(2,"0")}</b>이에요. ${S.carried?"<b>올림이 일어났어요!</b> 십의 자리가 한 칸 돌았어요.":S.val%10===9?"빨간 톱니가 맞물렸어요. 한 번 더 눌러 보세요.":"9에서 0으로 넘어가는 순간을 보세요."}</p>`,
       r:`9에서 0으로 갈 때 작은 추(걸쇠)가 떨어지며 옆 바퀴를 밀어 주는 장치를 썼어요.`,
       scene:S=>{
         const t=Math.floor(S.val/10), u=S.val%10;
         const g1=part("computing2Gear","tens",-120,0,{w:116,d:116,h:50,dig:t,m:S.carried?"green":"steel"});
         const g2=part("computing2Gear","ones",100,0,{w:116,d:116,h:50,dig:u,carry:u===9||S.carried?1:0,m:"sun"});
         return {B:[g1,g2],L:[above(g1,`십의 자리 · ${t}`,{tone:S.carried?"ok":"mute"}),above(g2,`일의 자리 · ${u}`,{tone:u===9?"bad":"sun"}),under(g2,u===9?"다음에 올림!":"10개 톱니")],W:[{...link(g2,g1),tone:S.carried?"sun":"road",arrow:1,flow:S.carried?go2(.9,"sun",2):null}]};
       }},
      {n:"여섯 자리 합",k:"직접 해보기",h:"바퀴 여섯 개로 큰 수를 더해요",
       b:`<p>파스칼린은 자릿수 바퀴를 나란히 놓아 큰 수를 더했어요. 더할 수를 고르고 바퀴에 <b>차례로 더해</b> 보세요.</p>`,
       c:S=>ctl(picks("더할 수","addIdx",["+125","+480","+1,250"],S.addIdx)+GAP+act("doAdd","바퀴에 더하기")+act("rstAdd","347로 되돌리기",1))+`<p>바퀴가 가리키는 합은 <b>${num(S.sum)}</b>이에요. ${S.lastC.length?`이번 덧셈에서 <b>${S.lastC.length}군데</b> 자리 올림이 일어났어요.`:"바퀴마다 0부터 9까지 돌아가며 합을 기억해요."}</p>`,
       scene:S=>{
         const ds=digs(S.sum,6), NM=["십만","만","천","백","십","일"], B=[], L=[];
         const pad=part("pad","box",0,0,{w:640,d:130,h:10});
         ds.forEach((v,i)=>{
           const x=-255+i*102, hit=S.lastC.includes(i), g=part("computing2Gear","d"+i,x,0,{z:10,w:80,d:80,h:40,dig:v,carry:hit?1:0,m:hit?"green":v?"sun":"steel"});
           B.push(g); L.push((i%2?under:above)(g,`${NM[i]}·${v}`,{tone:hit?"ok":"mute"}));
         });
         return {B:[pad,...B],L,V:[[-310,0,0],[310,0,0]]};
       }},
      {n:"9의 보수 빼기",k:"직접 해보기",h:"9의 보수로 빼기를 풀어요",
       b:`<p>바퀴를 거꾸로 못 돌려, 뺄 수의 각 자리를 9에서 뺀 <b>9의 보수</b>에 1을 더해 덧셈으로 풀었어요.</p>`,
       c:S=>{
         const c9=99-S.sb, raw=S.sa+c9+1, ans=S.sa-S.sb;
         return ctl(range("원래 수 (A)","sa",S.sa,40,95,5,S.sa,"40","95")+range("뺄 수 (B)","sb",S.sb,5,35,5,S.sb,"5","35"))+`<p>99 − ${S.sb} = <b>${String(c9).padStart(2,"0")}</b>. ${S.sa}+${String(c9).padStart(2,"0")}+1 = ${raw}, 100을 버리면 <b>${ans}</b>예요.</p>`;
       },
       r:`실제 바퀴엔 원래 수와 9의 보수가 함께 적혀 있어, 가림 막대만 밀어 빼기로 바꿨어요.`,
       scene:S=>{
         const c9=99-S.sb, ans=S.sa-S.sb;
         const a=part("computing2Gear","ga",-230,0,{w:92,d:92,h:44,dig:S.sa%10,txt:S.sa,m:"acc"});
         const b=part("computing2Gear","gb",-40,0,{w:92,d:92,h:44,dig:c9%10,txt:String(c9).padStart(2,"0"),comp:S.sb,m:"sun"});
         const d1=part("computing2Gear","gd",140,-80,{w:68,d:68,h:34,dig:1,m:"off",st:"off"});
         const r=part("computing2Gear","gr",210,30,{w:98,d:98,h:46,dig:ans%10,txt:ans,m:"green"});
         return {B:[a,b,d1,r],L:[under(a,`A = ${S.sa}`),above(b,`보수 ${String(c9).padStart(2,"0")} (+1)`,{tone:"sun"}),above(d1,"100은 버림",{tone:"mute"}),under(r,`결과 ${ans}`,{tone:"ok"})],W:[{...link(a,b),flow:go2(1.6)},{...link(b,r),flow:go2(1.6,"green")}]};
       }},
      {n:"올림 연쇄",k:"직접 해보기",h:"9999에 1을 더하면 왜 무거울까요?",
       b:`<p>9가 이어져 있을 때 1을 더하면 옆 바퀴가 연달아 밀리는 <b>올림 연쇄</b>가 생겨요.</p>`,
       c:S=>{
         const n=CHAINS[S.chain], k=carryCnt(n), res=(n+1)%10000;
         return ctl(picks("현재 숫자","chain",CHAINS.map(String),S.chain)+GAP+act("step1",S.pushed?"되돌리기":"+1 밀어 보기"))+`<p>${S.pushed?`${n} + 1 → <b>${String(res).padStart(4,"0")}</b>. 바퀴 <b>${k}개</b>가 연달아 돌았어요.`:`여기서 +1을 하면 바퀴 <b>${k}개</b>가 한꺼번에 움직여야 해요.`}</p>`;
       },
       r:`여러 바퀴를 밀다 톱니가 엉키기 쉬워, 중력으로 떨어지는 추로 힘을 줄였어요.`,
       scene:S=>{
         const n=CHAINS[S.chain], k=carryCnt(n), curN=S.pushed?(n+1)%10000:n, ds=digs(curN,4), B=[], L=[];
         ds.forEach((v,i)=>{
           const mv=i>=4-k, g=part("computing2Gear","c"+i,-230+i*116,0,{w:86,d:86,h:42,dig:v,carry:mv&&!S.pushed?1:0,m:mv?(S.pushed?"green":"bad"):"steel"});
           B.push(g); L.push((i%2?under:above)(g,mv?(S.pushed?"올림 완료":"연쇄 대상"):"그대로",{tone:mv?(S.pushed?"ok":"bad"):"mute"}));
         });
         const f=part("bar","force",250,0,{w:62,d:58,h:18+k*36,m:k>=3?"bad":"acc",grow:1});
         B.push(f); L.push(above(f,`필요한 힘 ${k}배`,{tone:k>=3?"bad":"sun"}));
         return {B,L,V:[[250,0,175]]};
       }},
      {n:"왜 안 팔렸나",k:"직접 해보기",h:"멋진 기계인데 왜 널리 못 퍼졌을까요?",legend:EX,
       b:`<p>파스칼린은 당시 유럽에서 큰 화제가 됐지만 상업적으로는 크게 팔리지 않았어요. 세 가지 현실적인 벽을 살펴보세요.</p>`,
       c:S=>ctl(picks("이유 고르기","whyNo",WHY.map(w=>w[0]),S.whyNo))+`<p>${WHY[S.whyNo][1]}</p>`,
       r:`기술이 앞서 있어도 부품 제조 능력과 비용이 뒷받침되지 않으면 널리 쓰이기 어려워요.`,
       scene:S=>{
         const g=part("computing2Gear","m",-225,0,{w:102,d:102,h:46,dig:7,m:S.whyNo===1?"bad":"sun",st:S.whyNo===1?"bad":"ok"});
         const cr=part("crowd","cl",20,0,{w:130,d:106,n:8,m:S.whyNo===2?"green":"acc"});
         const br=part("bar","cost",240,0,{w:64,d:58,h:[145,112,40][S.whyNo],m:S.whyNo===2?"green":"bad",grow:1});
         return {B:[g,cr,br],L:[under(g,"파스칼린"),above(cr,"사람 계산원",{tone:S.whyNo===2?"ok":"mute"}),above(br,["높은 가격","잦은 수리","낮은 인건비"][S.whyNo],{tone:S.whyNo===2?"ok":"bad"})],V:[[240,0,160]]};
       }},
      {n:"오늘의 주행계",k:"개념",h:"자동차 거리계에 그대로 남았어요",legend:EX,
       b:`<p>파스칼린은 적게 팔렸지만, 열 칸마다 옆 바퀴를 한 칸 돌리는 <b>톱니 올림</b> 원리는 살아남았어요. 옛 자동차 주행계나 수도 계량기가 바로 이 구조예요.</p>`,
       r:`요즘은 전자 화면이 많지만, 자리마다 숫자가 차면 다음 자리로 올림 신호를 보내는 생각은 전자 회로에도 이어져요.`,
       scene:()=>{
         const pad=part("pad","dash",0,0,{w:520,d:130,h:12}), ds=[0,9,9,9,9], B=[pad], L=[under(pad,"기계식 주행계 (9,999km)",{tone:"sun"})];
         ds.forEach((v,i)=>{ const g=part("computing2Gear","o"+i,-196+i*98,0,{z:12,w:78,d:78,h:38,dig:v,carry:i===4?1:0,m:v===9?"sun":"steel"}); B.push(g); });
         L.push(above(B[5],"1km 더 가면 10,000",{tone:"sun"}));
         return {B,L};
       }}
    ]
  };
})();

/* ───────── 2. 곱셈하는 계산기 (라이프니츠) ───────── */
const LEIBNIZ=(()=>{
  const OPS=[
    ["더하기 (+)","앞으로 1바퀴 돌려 24 + 6 = 30을 만들어요.",30,0],
    ["빼기 (−)","거꾸로 1바퀴 돌려 24 − 6 = 18을 만들어요.",18,1],
    ["곱하기 (×)","앞으로 3바퀴 돌려 24 × 3 = 72를 만들어요.",72,0],
    ["나누기 (÷)","0이 될 때까지 거꾸로 4바퀴 빼 24 ÷ 6 = 4를 구해요.",4,1]
  ];
  const jam=tol=>1-Math.pow(1-tol*.055,8);
  return {
    id:"leibniz-wheel",title:"곱셈하는 계산기",sub:"계단 모양 톱니와 옮기는 수레로 곱셈까지 자동으로 해요.",legend:SIM,
    key:"라이프니츠 단계 톱니 스텝드 레코너 수레 2진수 사칙연산",
    init:()=>({step:0,dval:5,mulA:7,turns:0,mulB:34,dec:11,op:2,tol:2}),
    enter:S=>{ S.turns=0; },
    changed:(S,k)=>{ if(k==="mulA") S.turns=0; },
    acts:{
      crank:S=>{ S.turns=(S.turns+1)%10; },
      rstM:S=>{ S.turns=0; }
    },
    goals:[["계단 모양 단계 톱니 원리",0],["손잡이 돌려 곱셈하기",1],["수레를 옮겨 횟수 줄이기",2],["2진수와 10진수 바꾸기",3],["사칙연산의 꿈과 한계",4],["사무용 기계식 계산기까지",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["선택한 숫자",S.dval,0],["맞물린 톱니",S.dval+"개",1]];
      if(s===1) return [["식",`${S.mulA} × ${S.turns}`,0],["결과",S.mulA*S.turns,1]];
      if(s===2){ const t=Math.floor(S.mulB/10), u=S.mulB%10; return [["12 × "+S.mulB,num(12*S.mulB),0],["손잡이 횟수",`${t+u}번 (그냥 ${S.mulB}번)`,1]]; }
      if(s===3) return [["10진수",S.dec,0],["2진수",S.dec.toString(2).padStart(4,"0")+"₂",1]];
      if(s===4) return [["연산",OPS[S.op][0],0],["결과",OPS[S.op][2],1]];
      if(s===5) return [["오차 수준",S.tol+"/5",0],["8바퀴 중 걸릴 확률",pct(jam(S.tol)),1]];
      return [["발명","1670년대",0],["상용화","19세기 사무실",1]];
    },
    steps:[
      {n:"단계 톱니",k:"직접 해보기",h:"톱니 길이가 1부터 9까지 계단처럼 달라요",
       b:`<p>1670년대 독일의 라이프니츠는 원통에 길이가 1부터 9까지 다른 막대 톱니를 붙인 <b>단계 톱니</b>를 고안했어요. 작은 바퀴 위치에 따라 맞물리는 개수가 달라져요.</p>`,
       c:S=>ctl(range("작은 바퀴 위치 (숫자)","dval",S.dval,1,9,1,S.dval,"1","9"))+`<p>위치 <b>${S.dval}</b>에서는 원통이 한 바퀴 돌 때마다 톱니 <b>${S.dval}개</b>만 걸려 결과 바퀴가 ${S.dval}칸 돌아가요.</p>`,
       r:`이 원통을 ‘라이프니츠 휠’이라고 해요. 숫자마다 다른 톱니를 갈아 끼울 필요 없이, 옆으로 밀기만 하면 돼요.`,
       scene:S=>{
         const dr=part("computing2Drum","dr",-110,0,{w:170,d:92,h:86,pos:S.dval});
         const g=part("computing2Gear","res",150,0,{w:106,d:106,h:48,dig:S.dval,m:"acc"});
         return {B:[dr,g],L:[under(dr,`단계 톱니 (${S.dval}개 맞물림)`,{tone:"sun"}),above(g,`+${S.dval}칸`,{tone:"ok"}),under(g,"결과 바퀴")],W:[{...link(dr,g),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"덧셈 반복",k:"직접 해보기",h:"같은 수를 여러 번 더하면 곱셈이에요",
       b:`<p>곱셈은 같은 수를 여러 번 더하는 일이에요. 곱할 수를 맞추고 손잡이를 <b>한 바퀴씩</b> 돌려 보세요.</p>`,
       c:S=>ctl(range("곱할 수","mulA",S.mulA,2,9,1,S.mulA,"2","9")+GAP+act("crank","손잡이 1바퀴 돌리기")+act("rstM","0으로",1))+`<p>${S.mulA} × ${S.turns} = <b>${S.mulA*S.turns}</b>. ${S.turns?`손잡이를 ${S.turns}바퀴 돌려 ${S.mulA}를 ${S.turns}번 더했어요.`:"손잡이를 눌러 결과 바퀴가 돌아가는 걸 보세요."}</p>`,
       scene:S=>{
         const tot=S.mulA*S.turns, t=Math.floor(tot/10), u=tot%10;
         const dr=part("computing2Drum","dr",-160,0,{w:152,d:86,h:80,pos:S.mulA,turn:S.turns});
         const g1=part("computing2Gear","t",80,0,{w:92,d:92,h:44,dig:t,m:t?"acc":"steel"});
         const g2=part("computing2Gear","u",215,0,{w:92,d:92,h:44,dig:u,m:"sun"});
         return {B:[dr,g1,g2],L:[under(dr,`${S.mulA} 맞춤 · ${S.turns}바퀴`),above(g1,`십의 자리 ${t}`,{tone:"mute"}),above(g2,`일의 자리 ${u}`,{tone:"sun"})],W:[{...link(dr,g1),flow:S.turns?go2(1.2,"sun",2):null}]};
       }},
      {n:"옮기는 수레",k:"직접 해보기",h:"수레를 한 칸 밀면 10배가 돼요",
       b:`<p>12에 두 자리 수를 곱할 때 수십 번 돌릴 필요 없어요. 윗부분 <b>수레</b>를 십의 자리로 옮기면 한 바퀴가 10배 효과를 내요.</p>`,
       c:S=>{
         const t=Math.floor(S.mulB/10), u=S.mulB%10;
         return ctl(range("곱하는 두 자리 수","mulB",S.mulB,11,59,1,S.mulB,"11","59"))+`<p>12 × ${S.mulB} = <b>${num(12*S.mulB)}</b>. 일의 자리 ${u}번 + 수레 옮겨 ${t}번 = <b>${t+u}번</b>이면 끝나요! (그냥 돌리면 ${S.mulB}번)</p>`;
       },
       r:`세 자리 수라도 백의 자리로 한 칸 더 옮기면 돼요. 손잡이 횟수가 자릿수 합만큼으로 확 줄어요.`,
       scene:S=>{
         const t=Math.floor(S.mulB/10), u=S.mulB%10;
         const dr=part("computing2Drum","dr",-205,55,{w:144,d:78,h:72,pos:2,turn:t});
         const car=part("pad","car",-195,-95,{w:176,d:92,h:10,m:"sun"});
         const g=part("computing2Gear","r",-195,-95,{z:10,w:74,d:74,h:36,txt:12*S.mulB,dig:(12*S.mulB)%10,m:"green"});
         const b1=part("bar","raw",105,25,{w:58,d:54,h:12+S.mulB*2.1,m:"bad",grow:1});
         const b2=part("bar","shf",235,25,{w:58,d:54,h:12+(t+u)*2.1,m:"green",grow:1});
         return {B:[dr,car,g,b1,b2],L:[under(dr,"단계 톱니"),above(car,"수레 이동 → ×10",{tone:"sun"}),above(b1,`그냥 ${S.mulB}번`,{tone:"bad"}),above(b2,`수레 ${t+u}번`,{tone:"ok"})],V:[[105,25,160]]};
       }},
      {n:"2진수의 꿈",k:"직접 해보기",h:"0과 1 두 숫자로도 모든 수를 써요",
       b:`<p>라이프니츠는 0과 1만 쓰는 <b>2진수</b>도 깊이 연구했어요. 10진수를 옮기거나 그림의 칸을 눌러 2진수로 바꿔 보세요.</p>`,
       c:S=>{
         const bits=[8,4,2,1].map(w=>(S.dec&w)?1:0), parts=[8,4,2,1].filter(w=>S.dec&w);
         return ctl(range("10진수","dec",S.dec,0,15,1,S.dec,"0","15"))+`<p>2진수 <b>${bits.join("")}₂</b> = ${parts.length?parts.join(" + "):"0"} = <b>${S.dec}</b>. 자리마다 켜짐(1)·꺼짐(0)만 있으면 돼요.</p>`;
       },
       r:`라이프니츠는 구슬을 굴리는 2진수 기계도 구상했지만 실물로 만들지는 않았어요. 이 생각은 훗날 전자 컴퓨터의 바탕이 됐어요.`,
       scene:S=>{
         const W=[8,4,2,1], B=[], L=[];
         W.forEach((w,i)=>{
           const on=(S.dec&w)?1:0, b={id:"bit"+i,x:-260+i*104,y:-36,z:0,w:78,d:72,h:on?76:26,face:String(on),top:String(w),fs:26,ts:16,tone:on?"sun":"",hit:["dec",S.dec^w]};
           B.push(b); L.push(i%2?under(b,`${w}의 자리`,{y:b.y+b.d+14,dy:46,tone:on?"sun":"mute"}):above(b,`${w}의 자리`,{dy:-46,tone:on?"sun":"mute"}));
         });
         const out=part("computing2Gear","decg",220,0,{w:98,d:98,h:46,txt:S.dec,dig:S.dec%10,m:"acc"});
         B.push(out); L.push(above(out,`10진수 ${S.dec}`,{tone:"ok"}));
         return {B,L,V:[[220,0,110]]};
       }},
      {n:"사칙연산",k:"직접 해보기",h:"더하기·빼기·곱하기·나누기를 한 기계로",legend:EX,
       b:`<p>라이프니츠의 계산기(스텝드 레코너)는 손잡이 방향과 수레 이동을 조합해 <b>사칙연산</b>을 모두 하려 했어요.</p>`,
       c:S=>ctl(picks("연산 고르기","op",OPS.map(o=>o[0]),S.op))+`<p>${OPS[S.op][1]}</p>`,
       r:`나눗셈은 나눌 수를 반복해서 빼며 몇 번 뺐는지 세는 방식이에요. 파스칼린보다 할 수 있는 일이 크게 넓어졌어요.`,
       scene:S=>{
         const rev=OPS[S.op][3], dr=part("computing2Drum","dr",-140,0,{w:152,d:86,h:80,pos:6,turn:S.op});
         const g=part("computing2Gear","res",145,0,{w:110,d:110,h:48,txt:OPS[S.op][2],dig:OPS[S.op][2]%10,m:rev?"violet":"green"});
         return {B:[dr,g],L:[under(dr,rev?"거꾸로 돌리기":"앞으로 돌리기",{tone:rev?"bad":"sun"}),above(g,`결과 ${OPS[S.op][2]}`,{tone:"ok"})],W:[{...link(dr,g),arrow:1,flow:{n:2,dur:1.3,tone:rev?"bad":"sun",rev}}]};
       }},
      {n:"만들기의 벽",k:"직접 해보기",h:"설계는 훌륭했지만 깎기가 어려웠어요",legend:"바퀴 8개마다 같은 비율로 걸린다고 보고 계산한 모형이에요.",
       b:`<p>17세기 손가공으로는 톱니 간격을 똑같이 맞추기 어려웠어요. 바퀴가 여럿 맞물릴수록 작은 오차가 <b>걸림</b>으로 이어져요.</p>`,
       c:S=>ctl(range("톱니 가공 오차","tol",S.tol,0,5,1,S.tol===0?"정밀":S.tol<=2?"약간 어긋남":"크게 어긋남","정밀","거침"))+`<p>바퀴 8개 중 하나라도 걸릴 확률은 <b>${pct(jam(S.tol))}</b>예요. ${S.tol>=3?"계산 도중 멈추기 쉬워 실무에 쓰기 어려웠어요.":S.tol?"올림이 겹칠 때 가끔 틀어져요.":"정밀 공작 기계가 나온 뒤에야 안정적으로 돌아갔어요."}</p>`,
       r:`라이프니츠의 기계는 생전에 널리 쓰이지 못했고, 한동안 건물 다락에 보관돼 있었다고 전해져요.`,
       scene:S=>{
         const bad=S.tol>=3, dr=part("computing2Drum","dr",-190,0,{w:146,d:82,h:76,pos:7,st:bad?"bad":"ok"});
         const gs=seq(3,i=>part("computing2Gear","g"+i,-15+i*88,-35+i*35,{w:74,d:74,h:36,dig:(i*3+S.tol)%10,m:bad?"bad":S.tol?"sun":"green",st:bad&&i===1?"bad":"ok"}));
         const br=part("bar","jm",255,0,{w:58,d:54,h:8+jam(S.tol)*150,m:bad?"bad":"acc",grow:1});
         return {B:[dr,...gs,br],L:[under(dr,"단계 톱니"),above(br,`걸릴 확률 ${pct(jam(S.tol))}`,{tone:bad?"bad":"sun"})],V:[[255,0,170]]};
       }},
      {n:"사무실로",k:"개념",h:"150년 뒤 사무용 계산기로 꽃피웠어요",legend:EX,
       b:`<p>19세기에 정밀 공작 기계가 발달하자, 라이프니츠의 <b>단계 톱니</b>를 개량한 아리스모미터 같은 계산기가 공장에서 만들어져 은행과 회사의 책상에 놓였어요.</p>`,
       r:`전자 계산기가 보급되기 전인 20세기 중반까지, 톱니바퀴 기반 기계식 계산기가 전 세계 사무실에서 활약했어요.`,
       scene:()=>{
         const d1=part("computing2Drum","d1",-240,0,{w:136,d:76,h:72,pos:5});
         const sf=part("safe","fac",0,0,{w:84,d:72,h:82,icon:"gear",m:"acc"});
         const tw=part("tower","off",230,0,{w:92,d:84,h:122,m:"white"});
         return {B:[d1,sf,tw],L:[under(d1,"1670년대 설계"),above(sf,"19세기 정밀 가공",{tone:"sun"}),under(tw,"은행·사무실 보급")],W:[{...link(d1,sf),flow:go2(1.8)},{...link(sf,tw),flow:go2(1.8,"green")}]};
       }}
    ]
  };
})();

/* ───────── 3. 틀린 수표를 어떻게 막나 ───────── */
const TABLEERR=(()=>{
  const SQR=[[12,144],[13,169],[14,198],[15,225],[16,256]];
  const AUTO=[
    ["모두 사람 손",3.7,"계산·베끼기·활자 조판 세 곳 모두에서 실수가 끼어들어요."],
    ["계산만 기계",2.2,"계산은 정확해졌지만, 사람이 베껴 인쇄판에 꽂을 때 여전히 틀려요."],
    ["계산+인쇄 기계",0,"답이 곧바로 인쇄판에 찍혀 사람이 옮겨 적는 실수가 사라져요."]
  ];
  const errProb=S=>1-Math.pow(1-S.ep*.001,S.rows);
  const devKm=S=>S.dist*Math.sin(S.degErr*Math.PI/180);
  // 20칸 표의 오류 위치 (시드 고정)
  const BAD_ORD=(()=>{ const r=rng(202), a=seq(20,i=>i); for(let i=19;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  return {
    id:"table-error",title:"틀린 수표를 어떻게 막나",sub:"사람이 손으로 베낀 숫자 표에는 왜 자꾸 오류가 남을까요?",legend:SIM,
    key:"수표 항해표 로그표 오류 확률 인쇄 배비지 자동 인쇄",
    init:()=>({step:0,ep:2,rows:200,guess:-1,autoSt:0,stmp:1,degErr:2,dist:500}),
    enter:S=>{ S.guess=-1; S.stmp=1; },
    acts:{
      stamp:S=>{ S.stmp=S.stmp>=5?1:S.stmp+1; },
      rstSt:S=>{ S.stmp=1; }
    },
    goals:[["항해와 은행이 의지한 수표",0],["오류가 쌓이는 확률 계산",1],["수표 속 틀린 숫자 찾기",2],["계산과 인쇄 단계의 실수",3],["배비지의 자동 인쇄 구상",5],["작은 오차가 부르는 위험",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["당시 계산 도구","인쇄된 수표",0]];
      if(s===1) return [["평균 오류 수",(S.ep*.001*S.rows).toFixed(2)+"개",0],["1개 이상 틀릴 확률",pct(errProb(S)),1]];
      if(s===2) return [["고른 줄",S.guess<0?"아직 없음":`${SQR[S.guess][0]}²`,0],["판정",S.guess<0?"찾아보세요":S.guess===2?"정답!":"맞는 값",S.guess===2?1:0]];
      if(s===3) return [["방식",AUTO[S.autoSt][0],0],["1,000줄당 예상 오류",AUTO[S.autoSt][1]+"개",1]];
      if(s===4) return [["출발점","1821년 무렵",0],["목표","기계 계산",1]];
      if(s===5) return [["찍은 줄",S.stmp+" / 5줄",1],["옮겨 적기 오류","0개",0]];
      return [["각도 오차",S.degErr+"°",0],["벗어난 거리",devKm(S).toFixed(1)+"km",S.degErr?1:0]];
    },
    steps:[
      {n:"수표의 시대",k:"개념",h:"배와 은행이 모두 책 한 권에 의지했어요",legend:EX,
       b:`<p>계산기가 없던 19세기에는 미리 계산해 인쇄한 <b>수표(숫자 표)</b> 책을 펼쳐 답을 찾았어요. 배의 길을 잡는 항해표와 은행의 이자표가 대표적이었어요.</p>`,
       r:`당시 ‘컴퓨터(computer)’는 기계가 아니라, 종이와 펜으로 수표를 계산하던 사람 계산원을 뜻했어요.`,
       scene:()=>{
         const gl=part("globe","sea",-230,-60,{w:88,d:88,h:114}), tw=part("tower","bnk",-230,90,{w:84,d:76,h:110});
         const d1=part("doc","tb",20,10,{w:58,d:24,h:76,m:"sun"}), cr=part("crowd","hm",230,10,{w:136,d:110,n:9});
         return {B:[gl,tw,d1,cr],L:[above(gl,"항해표"),under(tw,"금융표"),above(d1,"수표 책",{tone:"sun"}),under(cr,"손으로 계산하는 사람들")],W:[{...link(cr,d1),flow:go2(1.8)},link(d1,gl),link(d1,tw)]};
       }},
      {n:"쌓이는 오류",k:"직접 해보기",h:"작은 실수도 책엔 꼭 남아요",
       b:`<p>한 줄 실수는 작아도, 줄이 늘면 <b>적어도 한 곳</b> 틀릴 확률이 크게 올라가요.</p>`,
       c:S=>{
         const p=errProb(S), exp=S.ep*.001*S.rows;
         return ctl(range("한 줄 실수 확률","ep",S.ep,1,10,1,(S.ep*.1).toFixed(1)+"%","0.1%","1.0%")+pickN("표의 줄 수","rows",[10,50,200,1000],S.rows,"줄"))+`<p>오류가 남을 확률 <b>${pct(p)}</b>, 평균 <b>${exp.toFixed(1)}개</b>쯤 틀려요.</p>`;
       },
       r:`한 줄당 0.1%만 틀려도 1,000줄 표엔 약 63% 확률로 오류가 남아요.`,
       scene:S=>{
         const p=errProb(S), badN=Math.min(20,Math.round(p*12));
         const badSet=new Set(BAD_ORD.slice(0,badN));
         const B=seq(20,i=>({id:"c"+i,x:-240+(i%5)*62,y:-90+Math.floor(i/5)*58,z:0,w:50,d:46,h:badSet.has(i)?34:18,tone:badSet.has(i)?"bad thin":"thin"}));
         const br=part("bar","pr",210,0,{w:74,d:64,h:8+p*165,m:p>.5?"bad":"sun",grow:1});
         return {B:[...B,br],L:[{id:"lb",x:-115,y:135,z:0,dy:26,text:`${num(S.rows)}줄 수표`,tone:"mute"},above(br,`오류 확률 ${pct(p)}`,{tone:p>.5?"bad":"sun"})],V:[[210,0,185]]};
       }},
      {n:"틀린 칸 찾기",k:"직접 해보기",h:"틀린 숫자를 직접 찾아보세요",
       b:`<p>제곱수(n²) 수표에서 <b>딱 한 칸</b>이 틀렸어요. 틀린 줄을 고르거나 그림 상자를 눌러 보세요.</p>`,
       c:S=>ctl(picks("어느 줄이 틀렸을까요?","guess",SQR.map(([n,v])=>`${n}² = ${v}`),S.guess))+`<p>${S.guess<0?"다섯 줄을 검산해 보세요.":S.guess===2?"<b>정답!</b> 14²는 198이 아니라 <b>196</b>이에요.":`${SQR[S.guess][0]}² = ${SQR[S.guess][1]}로 맞는 값이에요.`}</p>`,
       r:`다섯 줄에서도 찾기 힘들어요. 수천 줄 수표를 눈으로 검수하는 일은 아주 고됐어요.`,
       scene:S=>{
         const B=[], L=[];
         SQR.forEach(([n,v],i)=>{
           const picked=S.guess===i, ok=i===2&&picked, wr=picked&&i!==2;
           const b={id:"sq"+i,x:-240+i*104,y:-36,z:0,w:84,d:72,h:ok?68:44,face:String(v),top:`${n}²`,fs:22,ts:15,tone:ok?"bad":wr?"acc":picked?"sun":"",hit:["guess",i]};
           B.push(b); L.push((i%2?under:above)(b,ok?"정답 196!":wr?"맞는 값":`${n}의 제곱`,{tone:ok?"bad":wr?"ok":"mute"}));
         });
         return {B,L};
       }},
      {n:"오류가 드는 곳",k:"직접 해보기",h:"계산이 맞아도 인쇄하며 틀려요",legend:EX,
       b:`<p>수표는 <b>계산 → 옮겨 적기 → 활자 인쇄</b>를 거쳐요. 단계를 기계로 바꿔 보세요.</p>`,
       c:S=>ctl(picks("자동화 범위","autoSt",AUTO.map(a=>a[0]),S.autoSt))+`<p>${AUTO[S.autoSt][2]}</p>`,
       r:`19세기 수표 오류의 상당수는 계산 실수가 아니라 활자를 잘못 꽂은 인쇄 오타였어요.`,
       scene:S=>{
         const m1=S.autoSt>=1, m2=S.autoSt>=2;
         const a=m1?part("computing2Gear","s1",-230,0,{w:92,d:92,h:44,dig:4,m:"green"}):part("person","s1",-230,0,{h:62,m:"bad"});
         const b=part("doc","s2",0,0,{w:54,d:24,h:70,m:m2?"green":"bad"});
         const c=part("safe","s3",230,0,{w:84,d:72,h:80,icon:m2?"check":"doc",m:m2?"green":"sun"});
         return {B:[a,b,c],L:[under(a,m1?"기계 계산":"사람 계산",{tone:m1?"ok":"bad"}),above(b,m2?"옮겨 적기 생략":"손으로 옮겨 적기",{tone:m2?"ok":"bad"}),under(c,m2?"자동 인쇄판":"활자 조판",{tone:m2?"ok":"sun"})],W:[{...link(a,b),flow:go2(1.4,m1?"green":"bad")},{...link(b,c),flow:go2(1.4,m2?"green":"bad")}]};
       }},
      {n:"배비지의 꿈",k:"개념",h:"“증기기관으로 계산하면 좋겠군!”",legend:EX,
       b:`<p>1821년 무렵 영국의 수학자 찰스 배비지는 동료와 천문표의 오류를 대조하다 지쳐 “이 계산을 <b>증기기관</b>이 해 줬으면 좋겠다”고 말했다고 전해져요.</p>`,
       r:`사람은 피곤하면 실수하지만, 잘 설계된 톱니바퀴는 같은 규칙을 밤새 틀리지 않고 반복할 수 있다고 봤어요.`,
       scene:()=>{
         const p=part("person","bab",-220,0,{h:64,m:"acc"}), d=part("doc","err",-50,-70,{w:52,d:22,h:66,m:"bad"});
         const g1=part("computing2Gear","g1",120,-30,{w:96,d:96,h:44,dig:6,m:"sun"}), g2=part("computing2Gear","g2",225,55,{w:86,d:86,h:40,dig:2,m:"acc"});
         return {B:[p,d,g1,g2],L:[under(p,"찰스 배비지"),above(d,"오류 투성이 수표",{tone:"bad"}),under(g2,"기계 계산의 꿈",{tone:"sun"})],W:[{...link(d,g1),flow:go2(1.6,"sun",2)}]};
       }},
      {n:"자동 인쇄",k:"직접 해보기",h:"답을 구하자마자 금속 판에 찍어요",
       b:`<p>배비지는 답을 종이에 옮겨 적지 않고, 계산 바퀴가 <b>곧바로 금속 판에 도장처럼 찍어</b> 인쇄판을 만드는 장치까지 설계했어요.</p>`,
       c:S=>{
         const v=S.stmp*S.stmp+2*S.stmp;
         return ctl(act("stamp",S.stmp>=5?"처음부터":"다음 줄 계산하고 찍기")+act("rstSt","1줄로",1))+`<p>지금 <b>${S.stmp}번째 줄(${v})</b>을 인쇄판에 바로 찍었어요. 사람 손을 거치지 않아 오타가 끼어들 틈이 없어요.</p>`;
       },
       scene:S=>{
         const val=S.stmp*S.stmp+2*S.stmp;
         const g=part("computing2Gear","cal",-210,0,{w:106,d:106,h:48,txt:val,dig:val%10,m:"sun"});
         const pl=part("pad","plate",140,0,{w:230,d:210,h:10,m:"steel"});
         const rows=seq(S.stmp,i=>({id:"r"+i,x:55,y:-82+i*38,z:10,w:170,d:28,h:14,top:`n=${i+1} → ${(i+1)*(i+1)+2*(i+1)}`,ts:13,tone:i===S.stmp-1?"sun thin":"acc thin"}));
         return {B:[g,pl,...rows],L:[under(g,"계산 바퀴"),{id:"p_plate",x:pl.x,y:pl.y,z:pl.z+pl.h,dy:-32,text:`금속 인쇄판 (${S.stmp}/5줄)`,tone:"ok"}],W:[{...link(g,pl),arrow:1,flow:go2(1.1,"sun",2)}]};
       }},
      {n:"오류의 대가",k:"직접 해보기",h:"숫자 하나가 얼마나 어긋날까요?",legend:"직선 항로에서 각도 오차로 벌어지는 옆 거리를 삼각함수로 계산했어요.",
       b:`<p>항해표 숫자 하나가 틀려 방향이 어긋나면, 멀리 갈수록 목표에서 <b>크게 벗어나요</b>.</p>`,
       c:S=>ctl(range("각도 틀어짐","degErr",S.degErr,0,5,1,S.degErr+"°","0°","5°")+range("항해 거리","dist",S.dist,100,1000,100,num(S.dist)+"km","100km","1,000km"))+`<p>${S.degErr?`목표에서 옆으로 <b>${devKm(S).toFixed(1)}km</b> 벗어나요.`:`오차가 0°라 항구에 정확히 도착해요.`}</p>`,
       r:`잘못된 항해표가 좌초 위험을 높여 영국 정부도 정확한 수표 제작에 큰 관심을 뒀어요.`,
       scene:S=>{
         const st=part("pad","p0",-250,0,{w:84,d:84,h:10,m:"steel"}), goal=part("edge","port",210,-70,{w:84,d:70,h:88,m:"green"});
         const dy=S.degErr*34, ship=part("pack","ship",210,-70+dy,{w:52,d:36,h:28,m:S.degErr?"bad":"sun",text:"배",fs:14});
         return {B:[st,goal,ship],L:[under(st,"출발지"),above(goal,"목표 항구",{tone:"ok"}),under(ship,S.degErr?`${devKm(S).toFixed(1)}km 벗어남`:"정확히 도착",{tone:S.degErr?"bad":"ok"})],W:[{p:[[-204,0,4],[164,-70,4]],tone:"road"},{p:[[-204,0,4],[178,-70+dy,4]],tone:S.degErr?"bad":"acc",arrow:1}],V:[[210,120,0],[210,-90,0]]};
       }}
    ]
  };
})();

/* ───────── 4. 차분기관 ───────── */
const DIFFENG=(()=>{
  // 2차식 f(x) = x² + x + 1 (x = 0..6)
  const Q2=seq(7,x=>[x,x*x+x+1,2*x+2,2]);
  // 3차식 f(x) = x³ (x = 0..5)
  const Q3=seq(6,x=>[x,x*x*x,3*x*x+3*x+1,6*x+6,6]);
  // 기계 순서 시뮬레이션: f(x)=x²+x+1, phase 0=대기, 1=Δ¹→f, 2=Δ²→Δ¹
  const mState=step=>{
    let f=1, d1=2, d2=2, row=0;
    const cyc=Math.floor(step/2), ph=step%2;
    for(let i=0;i<cyc;i++){ f+=d1; d1+=d2; row++; }
    if(ph===1) f+=d1;
    return {f,d1,d2,row,ph};
  };
  const FAILS=[
    ["부품 정밀도","수천 개의 톱니를 19세기 수작업으로 오차 없이 똑같이 깎기 어려웠어요."],
    ["비용과 갈등","제작이 10년 넘게 길어지며 예산이 커졌고, 장인 및 정부와 갈등이 쌓였어요."],
    ["새 설계 전환","배비지가 더 범용적인 ‘해석기관’ 구상에 몰두하며 힘이 분산됐어요."]
  ];
  return {
    id:"difference-engine",title:"차분기관",sub:"곱셈 없이 덧셈만 반복해서 다항식 표를 채워요.",legend:SIM,
    key:"차분기관 배비지 차분법 2차식 3차식 다항식 톱니 기둥",
    init:()=>({step:0,d1n:5,r2:1,r3:1,ms:0,fail:0}),
    enter:S=>{ S.r2=1; S.r3=1; S.ms=0; },
    acts:{
      row2:S=>{ S.r2=S.r2>=6?1:S.r2+1; }, rst2:S=>{ S.r2=1; },
      row3:S=>{ S.r3=S.r3>=5?1:S.r3+1; }, rst3:S=>{ S.r3=1; },
      mStep:S=>{ S.ms=S.ms>=10?0:S.ms+1; }, rstMs:S=>{ S.ms=0; }
    },
    goals:[["이웃 값의 차이, 차분법",0],["2차식 표를 덧셈으로 채우기",1],["3차식 표를 덧셈으로 채우기",2],["톱니 기둥의 덧셈 순서",3],["1820년대 배비지와 중단 이유",4],["20세기 말 실제 제작 성공",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["식","f(x) = x²",0],["둘째 차이 Δ²","항상 2",1]];
      if(s===1){ const r=Q2[S.r2]; return [["채운 줄",`x = 0~${S.r2}`,0],["방금 구한 f(x)",r[1],1]]; }
      if(s===2){ const r=Q3[S.r3]; return [["채운 줄",`x = 0~${S.r3}`,0],["방금 구한 x³",r[1],1]]; }
      if(s===3){ const m=mState(S.ms); return [["결과 기둥 f",m.f,1],["Δ¹ 기둥",m.d1,0],["Δ² 기둥",m.d2,0]]; }
      if(s===4) return [["시작","1820년대",0],["1호 결과","일부만 완성",1]];
      if(s===5) return [["살펴보는 원인",FAILS[S.fail][0],1]];
      return [["복원 성공","1991년",1],["부품 수","약 8,000개",0]];
    },
    steps:[
      {n:"차분법 원리",k:"직접 해보기",h:"이웃한 값의 차이를 보면 규칙이 나와요",
       b:`<p>제곱수 1, 4, 9, 16, 25는 곱셈이 필요해 보이죠. 그런데 이웃한 값의 <b>차이(Δ¹)</b>를 빼면 3, 5, 7, 9이고, 그 차이(<b>Δ²</b>)는 늘 <b>2</b>예요.</p>`,
       c:S=>ctl(range("살펴볼 줄 수","d1n",S.d1n,2,6,1,`x = 1~${S.d1n}`,"2줄","6줄"))+`<p>x = ${S.d1n}일 때 ${S.d1n}² = <b>${S.d1n*S.d1n}</b>. 둘째 차이가 늘 2라서 덧셈만 이어 가면 다음 제곱수가 나와요.</p>`,
       r:`이렇게 차이의 차이를 이용하는 방법을 <b>차분법</b>이라고 해요. 곱셈 회로를 안 만들어도 다항식 표를 구할 수 있어요.`,
       scene:S=>{
         const B=[], L=[], X=[-130,0,130], HD=["x²","차이 Δ¹","차이 Δ²"];
         HD.forEach((t,c)=>L.push({id:"h"+c,x:X[c],y:-145,z:42,dy:-16,text:t,tone:c===2?"sun":"mute"}));
         for(let i=0;i<S.d1n;i++){
           const x=i+1, y=-110+i*46, vals=[x*x,i<S.d1n-1?2*x+1:null,i<S.d1n-2?2:null];
           vals.forEach((v,c)=>{ if(v!==null) B.push({id:`d${i}_${c}`,x:X[c]-40,y,z:0,w:80,d:36,h:22,top:String(v),ts:16,tone:c===2?"sun thin":i===S.d1n-1?"acc thin":"thin"}); });
         }
         return {B,L,V:[[0,-120,0],[0,165,0]]};
       }},
      {n:"2차식 표",k:"직접 해보기",h:"덧셈 두 번으로 2차식 표를 채워요",
       b:`<p><b>f(x) = x² + x + 1</b> 표를 곱셈 없이 채워 봐요. 단추를 누를 때마다 <b>한 줄씩 아래로</b> 덧셈이 이어져요.</p>`,
       c:S=>{
         const prev=Q2[S.r2-1], cur=Q2[S.r2];
         return ctl(act("row2",S.r2>=6?"처음부터 다시":"다음 줄 채우기 (+1줄)")+act("rst2","초기화",1))+`<p>x=${cur[0]}: f = ${prev[1]} + ${prev[2]} = <b>${cur[1]}</b>, 다음 Δ¹ = ${prev[2]} + 2 = <b>${cur[2]}</b>예요.</p>`;
       },
       scene:S=>{
         const B=[], L=[], X=[-165,-45,75,195], HD=["x","f(x)","Δ¹","Δ²"];
         HD.forEach((t,c)=>L.push({id:"h2"+c,x:X[c],y:-150,z:40,dy:-14,text:t,tone:c===1?"sun":"mute"}));
         for(let r=0;r<=S.r2;r++){
           const y=-120+r*44, nw=r===S.r2;
           Q2[r].forEach((v,c)=>{
             B.push({id:`q2_${r}_${c}`,x:X[c]-42,y,z:0,w:84,d:34,h:nw?30:18,top:String(v),ts:15,tone:nw?(c===1?"sun thin":"acc thin"):c===3?"dark thin":"thin"});
           });
         }
         const yP=-120+(S.r2-1)*44+17, yN=-120+S.r2*44+17;
         return {B,L,W:[{p:[[X[2],yP,24],[X[1],yN,32]],tone:"sun",arrow:1,over:1},{p:[[X[3],yP,24],[X[2],yN,32]],tone:"acc",arrow:1,over:1}],V:[[0,-140,0],[0,175,0]]};
       }},
      {n:"3차식 표",k:"직접 해보기",h:"3차식도 덧셈뿐이에요",
       b:`<p><b>f(x) = x³</b>은 셋째 차이(Δ³)가 늘 <b>6</b>이에요. 덧셈 세 번만으로 한 줄씩 채워 보세요.</p>`,
       c:S=>{
         const prev=Q3[S.r3-1], cur=Q3[S.r3];
         return ctl(act("row3",S.r3>=5?"처음부터 다시":"다음 줄 채우기 (+1줄)"))+`<p>x=${cur[0]}: <b>${prev[1]} + ${prev[2]} = ${cur[1]}</b> (${cur[0]}³). Δ¹은 +${prev[3]}, Δ²는 +6씩 커져요.</p>`;
       },
       r:`로그나 삼각함수도 짧은 구간은 다항식으로 근사해 차분기관으로 수표를 만들 수 있어요.`,
       scene:S=>{
         const B=[], L=[], X=[-180,-60,60,180], HD=["f(x)=x³","Δ¹","Δ²","Δ³"];
         HD.forEach((t,c)=>L.push({id:"h3"+c,x:X[c],y:-145,z:40,dy:-14,text:t,tone:c===0?"sun":"mute"}));
         for(let r=0;r<=S.r3;r++){
           const y=-115+r*48, nw=r===S.r3;
           Q3[r].slice(1).forEach((v,c)=>{
             B.push({id:`q3_${r}_${c}`,x:X[c]-44,y,z:0,w:88,d:36,h:nw?30:18,top:String(v),ts:15,tone:nw?(c===0?"sun thin":"acc thin"):c===3?"dark thin":"thin"});
           });
         }
         const yP=-115+(S.r3-1)*48+18, yN=-115+S.r3*48+18;
         return {B,L,W:[{p:[[X[1],yP,24],[X[0],yN,32]],tone:"sun",arrow:1,over:1},{p:[[X[2],yP,24],[X[1],yN,32]],tone:"acc",arrow:1,over:1}],V:[[0,-140,0],[0,175,0]]};
       }},
      {n:"기계의 순서",k:"직접 해보기",h:"톱니 기둥들이 옆 기둥에 차례로 더해요",
       b:`<p>차분기관은 톱니바퀴를 세로로 쌓은 <b>기둥</b> 여러 개로 이뤄져요. 손잡이를 돌리면 뒤 기둥 값이 앞 기둥에 차례로 더해져요.</p>`,
       c:S=>{
         const m=mState(S.ms);
         return ctl(act("mStep",S.ms>=10?"처음부터":"다음 기계 동작")+act("rstMs","처음으로",1))+`<p>${S.ms===0?"초기값 f=1, Δ¹=2, Δ²=2를 기둥에 맞췄어요. 눌러 보세요.":m.ph===1?`<b>1박자:</b> Δ¹ 기둥(${m.d1})을 결과 기둥에 더해 <b>f = ${m.f}</b>가 됐어요.`:`<b>2박자:</b> Δ² 기둥(2)을 Δ¹ 기둥에 더해 <b>Δ¹ = ${m.d1}</b>이 됐어요. 다음 줄 준비 끝!`}</p>`;
       },
       scene:S=>{
         const m=mState(S.ms), a1=S.ms>0&&m.ph===1, a2=S.ms>0&&m.ph===0;
         const c0=part("computing2Gear","cf",-200,0,{w:106,d:106,h:52,txt:m.f,dig:m.f%10,m:a1?"green":"sun"});
         const c1=part("computing2Gear","c1",0,0,{w:106,d:106,h:52,txt:m.d1,dig:m.d1%10,m:a2?"green":"acc"});
         const c2=part("computing2Gear","c2",200,0,{w:106,d:106,h:52,txt:m.d2,dig:m.d2,m:"steel"});
         return {B:[c0,c1,c2],L:[above(c0,`결과 f = ${m.f}`,{tone:a1?"ok":"sun"}),under(c0,"결과 기둥"),above(c1,`Δ¹ = ${m.d1}`,{tone:a2?"ok":"mute"}),under(c1,"첫째 차이"),above(c2,"Δ² = 2",{tone:"mute"}),under(c2,"둘째 차이")],W:[{...link(c1,c0),arrow:1,flow:a1?go2(1,"sun",2):null},{...link(c2,c1),arrow:1,flow:a2?go2(1,"acc",2):null}]};
       }},
      {n:"1820년대 배비지",k:"개념",h:"정부 지원으로 시작했지만 끝내 못 마쳤어요",legend:EX,
       b:`<p>1820년대 영국 정부는 정확한 항해표를 기대하며 배비지에게 큰 예산을 지원했어요. 하지만 배비지의 <b>차분기관 1호</b>는 끝내 완성되지 못했어요.</p>`,
       r:`1832년에 완성한 작은 시험용 부분(전체 일부)만으로도 차분 계산이 정확히 작동한다는 점은 증명됐어요.`,
       scene:()=>{
         const gov=part("tower","gov",-230,0,{w:88,d:80,h:122,m:"white"}), fund=part("pack","fd",-60,0,{w:58,d:50,h:40,m:"sun",text:"예산",fs:14});
         const g1=part("computing2Gear","pt",120,-35,{w:92,d:92,h:44,dig:3,m:"acc"}), d=part("doc","bp",200,75,{w:52,d:22,h:64,m:"off"});
         return {B:[gov,fund,g1,d],L:[under(gov,"영국 정부"),above(g1,"시험 모형 작동",{tone:"ok"}),under(d,"미완성 본체 도면",{tone:"bad"})],W:[{...link(gov,fund),flow:go2(1.8)},link(fund,g1)]};
       }},
      {n:"중단된 이유",k:"직접 해보기",h:"왜 10년 넘게 만들고도 멈췄을까요?",legend:EX,
       b:`<p>아이디어는 훌륭했지만 19세기 초의 기술과 여건이 따라오지 못했어요. 세 가지 이유를 하나씩 살펴보세요.</p>`,
       c:S=>ctl(picks("원인 고르기","fail",FAILS.map(f=>f[0]),S.fail))+`<p>${FAILS[S.fail][1]}</p>`,
       scene:S=>{
         const g=part("computing2Gear","f0",-210,0,{w:96,d:96,h:46,dig:8,m:S.fail===0?"bad":"steel",st:S.fail===0?"bad":"ok"});
         const tw=part("tower","f1",0,0,{w:84,d:76,h:112,m:S.fail===1?"bad":"white",st:S.fail===1?"bad":"ok"});
         const cd=part("computing2Card","f2",210,0,{w:76,d:24,h:96,txt:"NEW",slot:1,active:S.fail===2?1:0,m:S.fail===2?"sun":"card"});
         return {B:[g,tw,cd],L:[under(g,"정밀 가공 한계",{tone:S.fail===0?"bad":"mute"}),above(tw,"예산과 갈등",{tone:S.fail===1?"bad":"mute"}),under(cd,"해석기관 구상",{tone:S.fail===2?"sun":"mute"})]};
       }},
      {n:"20세기 말 성공",k:"개념",h:"150년 뒤 도면대로 만들어 성공했어요",legend:EX,
       b:`<p>배비지는 1840년대에 더 단순한 <b>차분기관 2호</b> 도면을 남겼어요. 1991년 영국 과학박물관 팀이 19세기 수준의 공차로 직접 제작해, 계산과 인쇄가 실제로 작동함을 증명했어요.</p>`,
       r:`복원된 차분기관 2호는 부품 약 8,000개, 무게 약 5톤 규모로, 지금도 박물관에서 실물을 볼 수 있어요.`,
       scene:()=>{
         const bp=part("doc","bp",-240,0,{w:58,d:24,h:76,m:"white"});
         const pad=part("pad","de2",20,0,{w:260,d:130,h:10,m:"steel"});
         const gs=seq(3,i=>part("computing2Gear","ok"+i,-65+i*85,0,{z:10,w:78,d:78,h:40,dig:(i+1)*3%10,m:"sun"}));
         const pr=part("doc","out",255,0,{w:54,d:22,h:72,m:"green"});
         return {B:[bp,pad,...gs,pr],L:[under(bp,"1840년대 도면"),above(pad,"1991년 실제 제작 성공",{tone:"ok"}),under(pr,"정확한 인쇄표",{tone:"ok"})],W:[{...link(bp,pad),flow:go2(1.6,"sun",2)},{...link(pad,pr),flow:go2(1.6,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 5. 해석기관 ───────── */
const ANALYTIC=(()=>{
  const C_OPS=[
    ["더하기 (+)","ADD",0b100101100101,18+6],
    ["빼기 (−)","SUB",0b011010011010,18-6],
    ["곱하기 (×)","MUL",0b110011001011,18*6],
    ["나누기 (÷)","DIV",0b001100111100,18/6]
  ];
  const CMP=[
    ["연산소 ↔ CPU","실제로 더하고 곱하는 곳이에요. 오늘날 CPU의 연산 장치(ALU)에 해당해요."],
    ["저장소 ↔ 메모리","계산 전후의 숫자를 보관하는 곳이에요. 오늘날 메모리(RAM)와 닮았어요."],
    ["카드 ↔ 입력·명령","명령을 카드 줄로 읽었어요. 단, 오늘날처럼 명령을 메모리에 함께 담지는 않았어요."],
    ["다른 점","해석기관은 10진 톱니와 증기 동력 설계였고, 오늘날 컴퓨터는 전기와 2진수를 써요."]
  ];
  const SCALE=[
    ["긴 숫자 자리","소수점 아래 수십 자리(약 40~50자리)까지 다루는 큰 기둥을 구상했다고 알려져 있어요."],
    ["저장소 크기","숫자 약 1,000개를 담는 규모로 구상했어요. 당시 기계식으로는 방을 채울 크기였어요."],
    ["증기 동력","수만 개 부품을 손으로 돌릴 수 없어 증기기관으로 움직일 계획이었어요."]
  ];
  return {
    id:"analytical-engine",title:"해석기관",sub:"계산과 기억을 나누고 카드로 명령하는, 설계만 된 기계예요.",legend:EX,
    key:"해석기관 배비지 연산소 저장소 천공카드 조건 분기 되풀이 루프",
    init:()=>({step:0,stMode:1,cardOp:0,condV:2,loopN:5,lCur:0,cmp:0,scaleA:0}),
    enter:S=>{ S.lCur=0; },
    changed:(S,k)=>{ if(k==="loopN") S.lCur=0; },
    acts:{
      lStep:S=>{ S.lCur=S.lCur>=S.loopN?0:S.lCur+1; },
      lRst:S=>{ S.lCur=0; }
    },
    goals:[["계산(연산소)과 기억(저장소)",0],["카드로 명령 바꿔 주기",1],["조건에 따라 다른 길 가기",2],["되풀이(루프)로 카드 줄이기",3],["현대 컴퓨터와 닮은 점·다른 점",4],["설계만 된 기계의 의미",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["저장소(Store)","V1=12, V2=8",0],["연산소(Mill)",S.stMode===1?"12+8=20":S.stMode===2?"저장 완료":"대기",1]];
      if(s===1) return [["연산 카드",C_OPS[S.cardOp][1],0],["18과 6 결과",C_OPS[S.cardOp][3],1]];
      if(s===2) return [["현재 값",S.condV,0],["고른 길",S.condV<=0?"멈추기":"계속 계산",1]];
      if(s===3){ const sum=S.lCur*(S.lCur+1)/2; return [["진행",`${S.lCur} / ${S.loopN}바퀴`,0],["누적 합",sum,1],["필요한 카드","3장",0]]; }
      if(s===4) return [["살펴보는 곳",CMP[S.cmp][0],1]];
      if(s===5) return [["제작 상태","설계만 된 기계",1],["구상 항목",SCALE[S.scaleA][0],0]];
      return [["역사적 위치","범용 컴퓨터의 원형",1]];
    },
    steps:[
      {n:"연산소와 저장소",k:"직접 해보기",h:"계산과 기억을 따로 나눴어요",
       b:`<p>1830년대 <b>해석기관</b>은 숫자를 담는 <b>저장소(Store)</b>와 계산하는 <b>연산소(Mill)</b>를 나눴어요.</p>`,
       c:S=>ctl(picks("데이터 흐름","stMode",["1. 꺼내기","2. 계산하기","3. 돌려놓기"],S.stMode))+`<p>${["저장소에서 V1(12)과 V2(8)을 연산소로 보내요.","연산소 톱니가 12 + 8 = <b>20</b>을 계산해요.","결과 20을 다시 저장소 V3 칸에 보관해요."][S.stMode]}</p>`,
       r:`해석기관은 끝내 완성되지 못한 <b>설계만 된 기계</b>지만, 기억과 연산을 나눈 틀이 앞섰어요.`,
       scene:S=>{
         const st=part("drawers","store",-200,0,{w:124,d:68,h:116,r:3,c:3,open:S.stMode===2?2:0,m:"card"});
         const ml=part("computing2Gear","mill",190,0,{w:116,d:116,h:52,txt:S.stMode===0?"12,8":"20",dig:S.stMode===0?8:0,m:S.stMode===1?"sun":"acc"});
         const dir=S.stMode===2?1:0;
         return {B:[st,ml],L:[under(st,"저장소 (Store)"),above(st,S.stMode===2?"V3 = 20 저장!":"V1=12, V2=8",{tone:S.stMode===2?"ok":"mute"}),under(ml,"연산소 (Mill)"),above(ml,S.stMode===1?"12 + 8 = 20":"계산 대기",{tone:S.stMode===1?"sun":"mute"})],W:[{...link(st,ml),arrow:1,flow:S.stMode!==1?{n:2,dur:1.3,tone:dir?"green":"sun",rev:dir}:null}]};
       }},
      {n:"카드로 명령",k:"직접 해보기",h:"구멍 뚫린 카드를 바꾸면 다른 일을 해요",
       b:`<p>차분기관은 다항식만 풀었지만, 해석기관은 <b>연산 카드</b>와 <b>변수 카드</b>만 바꿔 끼워 여러 계산을 하도록 설계했어요.</p>`,
       c:S=>{
         const [nm,cd,,res]=C_OPS[S.cardOp];
         return ctl(picks("연산 카드 고르기","cardOp",C_OPS.map(o=>o[0]),S.cardOp))+`<p><b>${cd}</b> 카드가 구멍 무늬로 명령을 전해 18과 6으로 <b>${res}</b>을 만들었어요. 기계 부품을 뜯어고칠 필요가 없어요.</p>`;
       },
       r:`구멍 뚫린 카드로 기계를 조종하는 생각은 무늬를 짜던 자카드 직기에서 가져왔어요.`,
       scene:S=>{
         const [,cd,mask,res]=C_OPS[S.cardOp];
         const c1=part("computing2Card","op",-220,-45,{txt:cd,holes:mask,slot:1,active:1,m:"sun"});
         const c2=part("computing2Card","vr",-220,85,{txt:"V1,V2",holes:0b101001011100,slot:1,m:"card"});
         const ml=part("computing2Gear","ml",140,15,{w:116,d:116,h:52,txt:res,dig:res%10,m:"green"});
         return {B:[c1,c2,ml],L:[above(c1,`연산 카드 (${cd})`,{tone:"sun"}),under(c2,"변수 카드 (18, 6)"),above(ml,`결과 ${res}`,{tone:"ok"}),under(ml,"연산소")],W:[{...link(c1,ml,{at:-40}),flow:go2(1.4,"sun",2)},{...link(c2,ml,{at:-40}),flow:go2(1.4,"acc",1)}]};
       }},
      {n:"조건 갈래",k:"직접 해보기",h:"결과를 보고 다음 카드를 건너뛰어요",
       b:`<p>계산 결과가 0 이하로 내려가면 기계가 스스로 카드를 건너뛰어 <b>다른 길</b>을 고르도록 설계했어요. 값을 바꿔 갈래를 보세요.</p>`,
       c:S=>ctl(range("남은 값 (V1)","condV",S.condV,-4,6,2,S.condV,"-4","6"))+`<p>${S.condV<=0?`값이 ${S.condV}로 0 이하라 <b>멈춤 카드</b>로 건너뛰었어요.`:`값이 ${S.condV}로 0보다 커서 <b>계속 계산 카드</b>로 가요.`}</p>`,
       r:`오늘날 프로그래밍의 조건문(if)과 같은 원리예요. 계산 결과를 보고 스스로 흐름을 바꿀 수 있어요.`,
       scene:S=>{
         const stop=S.condV<=0;
         const g=part("computing2Gear","v1",-230,0,{w:94,d:94,h:44,txt:S.condV,dig:Math.abs(S.condV)%10,m:stop?"bad":"sun"});
         const hb=part("hub","chk",-30,0,{w:92,d:84,h:34,icon:"split",m:"acc"});
         const c1=part("computing2Card","go",200,-95,{txt:"NEXT",holes:0b110010101100,slot:1,active:!stop?1:0,m:!stop?"green":"off"});
         const c2=part("computing2Card","st",200,95,{txt:"STOP",holes:0b001101010011,slot:1,active:stop?1:0,m:stop?"bad":"off"});
         return {B:[g,hb,c1,c2],L:[under(g,`V1 = ${S.condV}`),above(hb,"0 이하인가?",{tone:"sun"}),above(c1,"계속 계산",{tone:!stop?"ok":"mute"}),under(c2,"건너뛰어 멈춤",{tone:stop?"bad":"mute"})],W:[{...link(g,hb),flow:go2(1.3)},{...link(hb,c1,{at:80}),flow:!stop?go2(1.2,"green",2):null},{...link(hb,c2,{at:80}),flow:stop?go2(1.2,"bad",2):null}]};
       }},
      {n:"되풀이",k:"직접 해보기",h:"같은 카드 묶음을 거꾸로 감아 반복해요",legend:SIM,
       b:`<p>1부터 N까지 더할 때 카드 수십 장을 뚫을 필요 없어요. 조건이 남으면 카드를 뒤로 감아 <b>되풀이(루프)</b>하면 카드 3장으로 끝나요.</p>`,
       c:S=>{
         const sum=S.lCur*(S.lCur+1)/2;
         return ctl(range("되풀이 횟수 (N)","loopN",S.loopN,1,8,1,S.loopN+"번","1번","8번")+GAP+act("lStep",S.lCur>=S.loopN?"처음부터":"1바퀴 실행")+act("lRst","0으로",1))+`<p>${S.lCur?`${S.lCur}바퀴째: 1부터 ${S.lCur}까지 합 = <b>${sum}</b>. ${S.lCur<S.loopN?"아직 남아서 1번 카드로 되돌아가요!":"모두 끝났어요!"}`:`카드 <b>3장</b>을 반복하면 펼쳤을 때 ${S.loopN*2}장짜리 일을 대신해요.`}</p>`;
       },
       scene:S=>{
         const sum=S.lCur*(S.lCur+1)/2, doneL=S.lCur>=S.loopN;
         const c1=part("computing2Card","l1",-220,-40,{txt:"ADD",holes:0b100101100101,slot:1,active:S.lCur>0&&!doneL?1:0,m:"sun"});
         const c2=part("computing2Card","l2",-40,-40,{txt:"i+1",holes:0b010110100101,slot:1,active:S.lCur>0&&!doneL?1:0,m:"card"});
         const c3=part("computing2Card","l3",140,-40,{txt:"LOOP",holes:0b111000111000,slot:1,active:!doneL?1:0,m:doneL?"green":"acc"});
         const g=part("computing2Gear","sm",140,120,{w:92,d:92,h:44,txt:sum,dig:sum%10,m:doneL?"green":"sun"});
         return {B:[c1,c2,c3,g],L:[above(c1,"1. 더하기"),above(c2,"2. 횟수 +1"),above(c3,doneL?"반복 끝!":"3. 뒤로 감기",{tone:doneL?"ok":"sun"}),under(g,`합계 ${sum}`,{tone:"ok"})],W:[link(c1,c2),link(c2,c3),{p:[[140,-95,2],[-220,-95,2]],tone:doneL?"mute":"sun",arrow:1,flow:!doneL?go2(1.5,"sun",2):null},{...link(c3,g),arrow:1}]};
       }},
      {n:"오늘날과 견주기",k:"직접 해보기",h:"지금 컴퓨터와 닮은 점, 다른 점",
       b:`<p>해석기관 설계를 오늘날 컴퓨터와 짝지어 보세요. 뼈대는 닮았지만 <b>기계식과 전자식의 차이</b>가 커요.</p>`,
       c:S=>ctl(picks("비교할 부분","cmp",CMP.map(c=>c[0]),S.cmp))+`<p>${CMP[S.cmp][1]}</p>`,
       r:`오늘날 컴퓨터 구조는 ‘시스템 디자인’ 앱(system)과 한 흐름으로 이어져 있어요.`,
       scene:S=>{
         const g=part("computing2Gear","m0",-220,-145,{w:82,d:82,h:40,dig:5,m:S.cmp===0||S.cmp===3?"sun":"steel"});
         const dr=part("drawers","m1",-220,0,{w:86,d:52,h:74,r:2,c:2,open:S.cmp===1?0:-1,m:S.cmp===1?"sun":"card"});
         const cd=part("computing2Card","m2",-220,145,{w:62,d:20,h:76,txt:"OP",active:S.cmp===2?1:0,m:S.cmp===2?"sun":"card"});
         const cp=part("chip","n0",195,-145,{w:82,d:82,h:28,text:"CPU",fs:18,m:S.cmp===0||S.cmp===3?"acc":"steel"});
         const sv=part("server","n1",195,0,{w:74,d:60,h:82,n:3,m:S.cmp===1?"acc":"navy"});
         const dc=part("doc","n2",195,145,{w:48,d:20,h:62,m:S.cmp===2?"acc":"white"});
         return {B:[g,dr,cd,cp,sv,dc],L:[above(g,"연산소"),above(cp,"CPU"),above(dr,"저장소",{tone:"mute",dy:-20}),above(sv,"메모리",{tone:"mute",dy:-20}),under(cd,"천공카드"),under(dc,"입력·코드")],W:[{...link(g,cp),flow:S.cmp===0?go2(1.4,"sun",2):null},{...link(dr,sv),flow:S.cmp===1?go2(1.4,"sun",2):null},{...link(cd,dc),flow:S.cmp===2?go2(1.4,"sun",2):null}]};
       }},
      {n:"만들지 못한 기계",k:"직접 해보기",h:"도면만 남고 완성 못 했어요",
       b:`<p>해석기관은 <b>설계만 된 기계</b>예요. 19세기 기술로는 규모와 정밀도 요구가 너무 컸어요.</p>`,
       c:S=>ctl(picks("설계 규모 보기","scaleA",SCALE.map(x=>x[0]),S.scaleA))+`<p>${SCALE[S.scaleA][1]}</p>`,
       r:`배비지는 평생 도면을 다듬었지만, 영국 정부는 예산 문제로 추가 지원을 거절했어요.`,
       scene:S=>{
         const pad=part("pad","bp",0,0,{w:530,d:210,h:8,m:"pad"});
         const st=part("drawers","st",-170,0,{z:8,w:112,d:62,h:100,r:3,c:3,open:S.scaleA===1?1:-1,m:S.scaleA===1?"sun":"off"});
         const ml=part("computing2Gear","ml",15,0,{z:8,w:100,d:100,h:46,txt:"50자리",dig:0,m:S.scaleA===0?"sun":"off"});
         const pw=part("server","pw",195,0,{z:8,w:78,d:64,h:94,n:3,icon:"gear",m:S.scaleA===2?"sun":"off"});
         return {B:[pad,st,ml,pw],L:[{id:"bpL",x:-175,y:135,z:0,dy:20,text:"설계만 된 기계 (미완성)",tone:"bad"},above(st,"약 1,000칸 저장소",{tone:S.scaleA===1?"sun":"mute"}),under(ml,"긴 자릿수 기둥",{tone:S.scaleA===0?"sun":"mute"}),above(pw,"증기 동력 구상",{tone:S.scaleA===2?"sun":"mute"})]};
       }},
      {n:"설계가 남긴 것",k:"개념",h:"만들지 못해도 생각은 시대를 앞섰어요",
       b:`<p>해석기관은 완성되지 못해 20세기 초기 컴퓨터가 도면을 그대로 옮겨 만든 것은 아니에요. 그래도 <b>기억·연산·조건·되풀이</b>라는 틀을 100년 앞서 그려 냈어요.</p>`,
       r:`배비지 사후 아들 헨리 배비지가 연산소 일부를 제작해 간단한 배수 표를 계산해 보인 기록이 남아 있어요.`,
       scene:()=>{
         const bp=part("doc","doc",-240,0,{w:56,d:22,h:74,m:"white"});
         const cd=part("computing2Card","cd",-60,0,{txt:"IF/LOOP",holes:0b101110011010,slot:1,active:1,m:"sun"});
         const ch=part("chip","cpu",180,0,{w:106,d:106,h:34,text:"컴퓨터",fs:18,m:"acc"});
         return {B:[bp,cd,ch],L:[under(bp,"1830년대 설계도"),above(cd,"조건과 되풀이",{tone:"sun"}),under(ch,"100년 뒤 컴퓨터")],W:[{...link(bp,cd),flow:go2(1.8)},{...link(cd,ch),flow:go2(1.8,"acc")}]};
       }}
    ]
  };
})();

/* ───────── 6. 에이다 러브레이스 ───────── */
const ADALOVE=(()=>{
  // 실제 분수 계산기 (에이다 노트 G 베르누이 수: n=1 → 1/6, n=2 → -1/30)
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const fStr=(n,d)=>{ if(n===0) return "0"; const g=gcd(n,d), s=(n<0)!==(d<0)?"−":""; const a=Math.abs(n)/g, b=Math.abs(d)/g; return b===1?s+a:`${s}${a}/${b}`; };
  const bernSteps=n=>{
    const v4=2*n, v5=v4-1, v6=v4+1;
    // A0 = -(1/2) * (2n-1)/(2n+1)
    const a0n=-v5, a0d=2*v6;
    if(n===1){
      return [
        {op:"×",eq:`2 × 1 = ${v4}`,reg:[v4,"–","–","–"],msg:`V4에 2n = ${v4}를 저장해요.`},
        {op:"−",eq:`${v4} − 1 = ${v5}`,reg:[v4,v5,"–","–"],msg:`V5에 2n − 1 = ${v5}을 구해요.`},
        {op:"+",eq:`${v4} + 1 = ${v6}`,reg:[v4,v5,v6,"–"],msg:`V6에 2n + 1 = ${v6}을 구해요.`},
        {op:"÷",eq:`${v5} ÷ (2×${v6}) = ${fStr(-a0n,a0d)}`,reg:[v4,v5,v6,fStr(-a0n,a0d)],msg:`부호를 바꾸면 첫째 항 <b>${fStr(-a0n,a0d)}</b>이 완성돼요!`}
      ];
    }
    // n=2: A0 = -3/10, A1*B1 = (2n/2)*(1/6) = 2*(1/6) = 1/3, sum = 1/30, B3 = -1/30
    const b1n=2, b1d=6, sumN=a0n*b1d+b1n*a0d, sumD=a0d*b1d;
    return [
      {op:"×",eq:`2 × 2 = ${v4}`,reg:[v4,"–","–","–"],msg:`n=2를 넣어 V4에 2n = ${v4}를 구해요.`},
      {op:"±",eq:`2n−1 = ${v5}, 2n+1 = ${v6}`,reg:[v4,v5,v6,"–"],msg:`분자 ${v5}과 분모 ${v6}을 차례로 구해요.`},
      {op:"÷",eq:`A₀ = ${fStr(a0n,a0d)}, A₁B₁ = ${fStr(b1n,b1d)}`,reg:[v4,fStr(a0n,a0d),fStr(b1n,b1d),"–"],msg:`앞서 구한 1/6을 불러와 두 항을 준비해요.`},
      {op:"+",eq:`−(${fStr(a0n,a0d)} + ${fStr(b1n,b1d)}) = ${fStr(-sumN,sumD)}`,reg:[v4,fStr(a0n,a0d),fStr(b1n,b1d),fStr(-sumN,sumD)],msg:`둘을 더하고 부호를 바꾸면 둘째 항 <b>${fStr(-sumN,sumD)}</b>이에요!`}
    ];
  };
  const NOTES=[
    ["메나브레아 원문","배비지의 강연을 정리해 1842년 프랑스어로 발표한 해석기관 소개 논문이에요."],
    ["노트 A (가능성)","해석기관이 숫자 계산을 넘어 기호와 음악까지 다룰 수 있다는 통찰을 담았어요."],
    ["노트 G (순서표)","베르누이 수를 해석기관의 연산·변수 카드로 계산하는 단계표를 실었어요."]
  ];
  const SYMS=[
    ["숫자 계산",["60","64","67"],"숫자 자체를 더하고 곱하는 일반 계산이에요."],
    ["음표 (음악)",["도","미","솔"],"숫자에 음 높이를 짝지으면 화음과 악보 규칙도 다룰 수 있어요."],
    ["글자 (기호)",["A","B","C"],"숫자에 글자를 대응하면 문장과 기호 처리로 넓어져요."]
  ];
  const MYTH=[
    ["알려진 사실","1843년 노트 G에 베르누이 수 계산 표를 싣고, 기호 처리 가능성도 적었어요."],
    ["갈리는 평가","배비지의 메모와 편지가 남아 있어, 표를 누가 얼마나 만들었는지는 평가가 갈려요."],
    ["실제 실행 여부","해석기관이 완성되지 못해 당시엔 실행되지 못했어요. 표엔 오류도 한 곳 있었어요."]
  ];
  const evalProg=S=>{
    const m1=S.p1===0?3+5:5*4;
    const m2=S.p2===0?m1*4:m1+3;
    return {m1,m2,ok:S.p1===0&&S.p2===0};
  };
  return {
    id:"ada-lovelace",title:"에이다 러브레이스",sub:"해석기관의 가능성을 기록하고, 베르누이 수 계산 순서를 적었어요.",legend:SIM,
    key:"에이다 러브레이스 메나브레아 노트 베르누이 수 순서표 프로그램 알고리즘",
    init:()=>({step:0,note:2,bn:0,bs:0,sym:1,p1:0,p2:1,myth:0}),
    enter:S=>{ S.bs=0; },
    changed:(S,k)=>{ if(k==="bn") S.bs=0; },
    acts:{
      bStep:S=>{ S.bs=(S.bs+1)%4; },
      bRst:S=>{ S.bs=0; }
    },
    goals:[["시인의 딸과 수학",0],["1843년 번역과 해설 노트",1],["베르누이 수 순서표 따라가기",2],["숫자 너머 기호의 가능성",3],["직접 계산 순서 짜 보기",5],["알려진 사실과 갈리는 평가",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["활동 시기","19세기 영국",0]];
      if(s===1) return [["발표 연도","1843년",0],["노트 분량","원문의 약 3배",1]];
      if(s===2){ const st=bernSteps(S.bn+1)[S.bs]; return [["단계",`${S.bs+1} / 4`,0],["연산",st.op,0],["현재 결과",st.reg[3],st.bs===3?1:0]]; }
      if(s===3) return [["다루는 대상",SYMS[S.sym][0],1]];
      if(s===4) return [["핵심 요소","변수·순서·반복",1]];
      if(s===5){ const e=evalProg(S); return [["목표","32",0],["내 순서 결과",e.m2,1]]; }
      return [["살펴보기",MYTH[S.myth][0],1]];
    },
    steps:[
      {n:"수학과 만남",k:"개념",h:"시인 바이런의 딸, 수학에 빠지다",legend:EX,
       b:`<p>에이다 러브레이스(1815~1852)는 영국 시인 바이런의 딸이에요. 어릴 때부터 수학을 배웠고, 열일곱 무렵 배비지를 만나 차분기관 모형을 보고 깊이 매료됐어요.</p>`,
       r:`당시 여성은 대학에 들어가기 어려웠지만, 에이다는 수학자 드 모르간 등과 편지를 주고받으며 공부를 이어 갔어요.`,
       scene:()=>{
         const p=part("person","ada",-210,0,{h:64,m:"violet"}), d=part("doc","let",-40,-60,{w:48,d:20,h:60,m:"white"});
         const g=part("computing2Gear","de",170,10,{w:106,d:106,h:48,dig:4,m:"sun"});
         return {B:[p,d,g],L:[under(p,"에이다 러브레이스"),above(d,"수학 공부 편지",{tone:"mute"}),under(g,"배비지의 차분기관 모형",{tone:"sun"})],W:[link(p,d),{...link(d,g),flow:go2(1.8,"sun",1)}]};
       }},
      {n:"1843년 노트",k:"직접 해보기",h:"번역문에 긴 해설 노트를 붙였어요",legend:EX,
       b:`<p>에이다는 메나브레아의 해석기관 논문을 영어로 옮기며 <b>노트 A~G</b>를 덧붙여 1843년에 발표했어요.</p>`,
       c:S=>ctl(picks("어느 부분을 볼까요?","note",NOTES.map(n=>n[0]),S.note))+`<p>${NOTES[S.note][1]}</p>`,
       r:`당시 관례에 따라 에이다는 머리글자 ‘A.A.L.’로 서명해 발표했어요.`,
       scene:S=>{
         const b1=part("bar","orig",-185,0,{w:84,d:72,h:52,m:S.note===0?"sun":"steel",grow:1});
         const b2=part("bar","nts",0,0,{w:84,d:72,h:156,m:S.note===1?"sun":"violet",grow:1});
         const cd=part("computing2Card","ng",200,0,{w:76,d:24,h:98,txt:"NOTE G",holes:0b110101101011,slot:1,active:S.note===2?1:0,m:S.note===2?"sun":"card"});
         return {B:[b1,b2,cd],L:[under(b1,"원문 (1배)",{tone:S.note===0?"sun":"mute"}),above(b2,"노트 A~G (약 3배)",{tone:S.note===1?"sun":"mute"}),under(cd,"베르누이 표",{tone:S.note===2?"sun":"mute"})],V:[[0,0,180]]};
       }},
      {n:"베르누이 표",k:"직접 해보기",h:"베르누이 수 순서를 따라가요",
       b:`<p>노트 G의 <b>베르누이 수</b> 단계표를 한 단계씩 직접 실행해 보세요.</p>`,
       c:S=>{
         const st=bernSteps(S.bn+1)[S.bs];
         return ctl(picks("구할 항","bn",["첫째 항 (1/6)","둘째 항 (−1/30)"],S.bn)+GAP+act("bStep",S.bs===3?"1단계부터 다시":"다음 단계 실행"))+`<p><b>${S.bs+1}단계 (${st.op}):</b> ${st.eq}. ${st.msg}</p>`;
       },
       r:`노트 G의 B₁·B₃은 오늘날 표기로 B₂(1/6)·B₄(−1/30)예요.`,
       scene:S=>{
         const steps=bernSteps(S.bn+1), st=steps[S.bs], B=[], L=[];
         steps.forEach((x,i)=>{
           const cd=part("computing2Card","bc"+i,-210+i*140,-95,{w:64,d:20,h:78,txt:`${i+1}.${x.op}`,holes:0b101001011001^(i*37),slot:1,active:i===S.bs?1:0,m:i===S.bs?"sun":i<S.bs?"green":"card"});
           B.push(cd); L.push(above(cd,`${i+1}단계`,{tone:i===S.bs?"sun":"mute"}));
         });
         const RN=["V4","V5","V6","결과"];
         st.reg.forEach((v,i)=>{
           const b={id:"rg"+i,x:-250+i*140,y:45,z:0,w:92,d:62,h:i===3&&S.bs===3?52:32,face:String(v),top:RN[i],fs:17,ts:14,tone:i===3&&S.bs===3?"acc":v!=="–"?"sun":""};
           B.push(b); L.push(under(b,RN[i],{tone:i===3&&S.bs===3?"ok":"mute"}));
         });
         return {B,L,V:[[220,90,0],[-220,-100,0]]};
       }},
      {n:"숫자를 넘어",k:"직접 해보기",h:"숫자 말고 음악도 다룰까요?",legend:EX,
       b:`<p>에이다는 규칙으로 표현하면 해석기관이 <b>숫자 말고 음표·기호</b>도 다룰 수 있다고 적었어요.</p>`,
       c:S=>ctl(picks("기호 대응","sym",SYMS.map(x=>x[0]),S.sym))+`<p>${SYMS[S.sym][2]}</p>`,
       r:`노트 A에서 기계가 규칙에 따라 악곡을 작곡할 수도 있을 것이라는 생각을 남겼어요.`,
       scene:S=>{
         const cd=part("computing2Card","rule",-230,0,{txt:"RULE",holes:0b110110100110,slot:1,active:1,m:"sun"});
         const g=part("computing2Gear","eng",-35,0,{w:100,d:100,h:46,dig:S.sym*3+1,m:"acc"});
         const vals=SYMS[S.sym][1], B=[cd,g], L=[under(cd,"규칙 카드"),above(g,"기계 처리",{tone:"sun"})];
         vals.forEach((t,i)=>{
           const b={id:"sy"+i,x:145,y:-100+i*85,z:0,w:78,d:56,h:40,face:t,fs:20,tone:S.sym===1?"sun":S.sym===2?"acc":""};
           B.push(b);
         });
         L.push({id:"outL",x:184,y:130,z:0,dy:24,text:SYMS[S.sym][0],tone:"ok"});
         return {B,L,W:[{...link(cd,g),flow:go2(1.3)},{...link(g,B[3]),flow:go2(1.3,"green")}]};
       }},
      {n:"프로그램의 싹",k:"개념",h:"‘프로그램’이란 말이 없던 시절의 설계도",legend:EX,
       b:`<p>1843년에는 ‘프로그램’이란 말이 지금처럼 쓰이지 않았어요. 그래도 노트 G의 표에는 <b>입력 변수, 연산 순서, 되풀이 구간</b>이 깔끔하게 담겨 있어요.</p>`,
       r:`에이다는 “기계는 우리가 명령하는 것만 수행할 뿐 스스로 창조하지는 못한다”고도 적었고, 훗날 앨런 튜링이 이를 인용했어요.`,
       scene:()=>{
         const inp=part("doc","in",-245,0,{w:52,d:22,h:66,m:"white"});
         const ops=part("computing2Card","ops",-65,0,{txt:"STEP",holes:0b101101011100,slot:1,active:1,m:"sun"});
         const lp=part("hub","lp",110,0,{w:84,d:76,h:32,icon:"loop",m:"acc"});
         const out=part("computing2Gear","out",260,0,{w:88,d:88,h:42,txt:"B₁",dig:6,m:"green"});
         return {B:[inp,ops,lp,out],L:[under(inp,"입력 변수"),above(ops,"연산 순서",{tone:"sun"}),under(lp,"되풀이 구간"),above(out,"계산 결과",{tone:"ok"})],W:[{...link(inp,ops),flow:go2(1.5)},{...link(ops,lp),flow:go2(1.5,"sun")},{...link(lp,out),flow:go2(1.5,"green")}]};
       }},
      {n:"직접 순서 짜기",k:"직접 해보기",h:"(3 + 5) × 4의 카드 순서를 맞춰 보세요",
       b:`<p>에이다처럼 카드 두 장의 <b>순서</b>를 골라 목표 값 <b>32</b>를 만들어 보세요. 순서가 바뀌면 전혀 다른 답이 나와요.</p>`,
       c:S=>{
         const e=evalProg(S);
         return ctl(picks("1번 카드","p1",["3 + 5","5 × 4"],S.p1)+picks("2번 카드","p2",["앞 결과 × 4","앞 결과 + 3"],S.p2))+`<p>1단계 → <b>${e.m1}</b>, 2단계 → <b>${e.m2}</b>. ${e.ok?"<b>정확해요!</b> 먼저 더하고 나중에 곱해야 32가 나와요.":"목표 32와 달라요. 카드 순서를 바꿔 보세요."}</p>`;
       },
       scene:S=>{
         const e=evalProg(S);
         const c1=part("computing2Card","c1",-245,0,{txt:S.p1?"5×4":"3+5",holes:S.p1?0b110011001011:0b100101100101,slot:1,active:1,m:"sun"});
         const m1=part("computing2Gear","m1",-70,0,{w:88,d:88,h:42,txt:e.m1,dig:e.m1%10,m:"acc"});
         const c2=part("computing2Card","c2",95,0,{txt:S.p2?"+3":"×4",holes:S.p2?0b100101100101:0b110011001011,slot:1,active:1,m:"sun"});
         const m2=part("computing2Gear","m2",255,0,{w:94,d:94,h:44,txt:e.m2,dig:e.m2%10,m:e.ok?"green":"bad"});
         return {B:[c1,m1,c2,m2],L:[above(c1,"1번 카드"),under(m1,`중간값 ${e.m1}`),above(c2,"2번 카드"),above(m2,e.ok?"목표 32 달성!":`결과 ${e.m2}`,{tone:e.ok?"ok":"bad"})],W:[{...link(c1,m1),flow:go2(1.2)},{...link(m1,c2),flow:go2(1.2)},{...link(c2,m2),flow:go2(1.2,e.ok?"green":"bad")}]};
       }},
      {n:"오해와 사실",k:"직접 해보기",h:"알려진 사실과 갈리는 평가",legend:EX,
       b:`<p>에이다 이야기엔 <b>사실</b>과 <b>해석이 갈리는 부분</b>이 있어요.</p>`,
       c:S=>ctl(picks("살펴볼 항목","myth",MYTH.map(m=>m[0]),S.myth))+`<p>${MYTH[S.myth][1]}</p>`,
       r:`사실대로 볼 때 통찰이 더 또렷해져요.`,
       scene:S=>{
         const p1=part("person","ada",-210,-45,{h:62,m:"violet"}), p2=part("person","bab",-210,75,{h:62,m:"acc"});
         const doc=part("doc","nt",0,15,{w:58,d:24,h:76,m:"sun"});
         const sf=part("safe","chk",210,15,{w:84,d:72,h:82,icon:["check","search","clock"][S.myth],m:["green","sun","steel"][S.myth]});
         return {B:[p1,p2,doc,sf],L:[above(p1,"에이다"),under(p2,"배비지"),above(doc,"1843년 노트 G",{tone:"sun"}),under(sf,MYTH[S.myth][0],{tone:S.myth===0?"ok":"sun"})],W:[link(p1,doc),{...link(p2,doc),tone:S.myth===1?"sun":"road"},{...link(doc,sf),flow:go2(1.6)}]};
       }}
    ]
  };
})();
