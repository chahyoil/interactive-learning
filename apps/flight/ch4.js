"use strict";
/* ═════════ 4장 스스로 나는 비행 ═════════ */

/* ───────── 4장 전용 부품 (이름은 flight4로 시작) ───────── */
{
  const rotor=(ax,ay,z,r,idx,bad,off)=>{
    let s=cyl(ax,ay,z-5,7,11,bad?MAT.bad:MAT.navy);
    if(bad){
      s+=disc(ax,ay,z+7,r*.92,"rgba(235,95,78,.28)")+ico("x","T",ax,ay,z+7,r*1.15,"#d9483b",3.2);
    }else if(!off){
      const col=idx===0||idx===3?"rgba(74,144,226,.28)":"rgba(242,189,85,.32)";
      s+=disc(ax,ay,z+7,r,col)+line([[ax-r*.78,ay,z+7],[ax+r*.78,ay,z+7]],"#24304a",2.2)+line([[ax,ay-r*.78,z+7],[ax,ay+r*.78,z+7]],"#24304a",2.2);
    }else{
      s+=line([[ax-r*.7,ay,z+7],[ax+r*.7,ay,z+7]],"#6b7280",2.4);
    }
    return s;
  };
  ART.flight4Drone=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, bz=h*.34, bh=h*.32, bw=w*.34, bd=d*.34, az=bz+bh*.5, r=Math.min(w,d)*.18;
    const st=o.st||"ok", off=st==="off", badM=o.badM??-1, m=mat(o,"navy");
    const pts4=[[w*.17,d*.17],[w*.83,d*.17],[w*.17,d*.83],[w*.83,d*.83]];
    const ang=((o.dir||0)*Math.PI)/180, ca=Math.cos(ang), sa=Math.sin(ang);
    const nose=[[bw*.62,0],[bw*.05,-bd*.32],[bw*.05,bd*.32]].map(([u,v])=>[cx+u*ca-v*sa,cy+u*sa+v*ca,bz+bh+1]);
    let s="";
    // 착륙 다리
    s+=line([[cx-bw*.36,cy-bd*.3,0],[cx-bw*.26,cy-bd*.24,bz]],"#35445f",2.2);
    s+=line([[cx+bw*.36,cy-bd*.3,0],[cx+bw*.26,cy-bd*.24,bz]],"#35445f",2.2);
    s+=line([[cx-bw*.4,cy-bd*.32,0],[cx+bw*.4,cy-bd*.32,0]],"#35445f",2.6);
    // 뒤쪽 팔 3개
    for(const i of [0,1,2]){
      const [ax,ay]=pts4[i];
      s+=line([[cx,cy,az],[ax,ay,az]],"#24304a",3.6)+rotor(ax,ay,az,r,i,i===badM,off);
    }
    // 몸체 + 기수 표시 + 상태 불
    s+=cube(cx-bw/2,cy-bd/2,bz,bw,bd,bh,m)+pg(nose,"var(--sun)");
    const [lx,ly]=P(cx-bw*.18,cy,bz+bh);
    s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" style="fill:${LED[st]}"/>`;
    // 앞쪽 다리와 팔
    s+=line([[cx-bw*.36,cy+bd*.3,0],[cx-bw*.26,cy+bd*.24,bz]],"#35445f",2.2);
    s+=line([[cx+bw*.36,cy+bd*.3,0],[cx+bw*.26,cy+bd*.24,bz]],"#35445f",2.2);
    s+=line([[cx-bw*.4,cy+bd*.32,0],[cx+bw*.4,cy+bd*.32,0]],"#35445f",2.6);
    const [fx,fy]=pts4[3];
    s+=line([[cx,cy,az],[fx,fy,az]],"#24304a",3.6)+rotor(fx,fy,az,r,3,3===badM,off);
    if(st==="bad"&&badM<0) s+=ico("x","S",cx,cy,bz+bh*.6,38,"#ff6b57",4.2);
    return s;
  };
  SIZE.flight4Drone=[96,96,44];

  ART.flight4Sat=(w,d,h,o)=>{
    const st=o.st||"ok", off=st==="off", wm=off?MAT.off:MAT.acc, bm=mat(o,"sun");
    let s=cube(0,d*.32,h*.38,w*.32,d*.36,5,wm);
    for(let i=1;i<=2;i++) s+=line([[w*.32*i/3,d*.32,h*.38+5],[w*.32*i/3,d*.68,h*.38+5]],"rgba(255,255,255,.55)",1.2);
    s+=cyl(w*.5,d*.5,h*.04,w*.11,h*.18,MAT.steel);
    s+=cube(w*.34,d*.22,h*.22,w*.32,d*.56,h*.54,bm);
    const [lx,ly]=P(w*.5,d*.5,h*.76);
    s+=`<circle class="n led" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" style="fill:${LED[st]}"/>`;
    s+=cube(w*.68,d*.32,h*.38,w*.32,d*.36,5,wm);
    for(let i=1;i<=2;i++) s+=line([[w*.68+w*.32*i/3,d*.32,h*.38+5],[w*.68+w*.32*i/3,d*.68,h*.38+5]],"rgba(255,255,255,.55)",1.2);
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.5,34,"#ff6b57",4);
    return s;
  };
  SIZE.flight4Sat=[104,56,54];

  ART.flight4Pad=(w,d,h,o)=>{
    const k=o.kind||"land", r=Math.min(w,d)*.42, cx=w/2, cy=d/2;
    const baseM=k==="ban"?MAT.bad:k==="warn"?MAT.sun:k==="wp"?MAT.white:MAT.steel;
    const ring=k==="ban"?"rgba(255,255,255,.28)":k==="warn"?"rgba(35,33,29,.18)":k==="wp"?"var(--acc-l)":"#4a9f9b";
    const inner=k==="ban"?"rgba(180,38,30,.35)":k==="warn"?"#fff7e0":k==="wp"?"#fff":"#eef3f8";
    let s=cube(0,0,0,w,d,h,baseM)+disc(cx,cy,h,r,ring)+disc(cx,cy,h,r*.74,inner);
    if(k==="ban") s+=ico("x","T",cx,cy,h,r*1.1,"#fff",3.6);
    else{
      const tx=o.txt??(k==="land"?"H":"");
      if(tx) s+=word(tx,"T",cx,cy,h,o.fs||Math.min(26,r*.85),k==="warn"?"#7a4f00":"#1c2940");
    }
    return s;
  };
  SIZE.flight4Pad=[110,110,10];
}

/* ───────── 1. 기존 레슨 KEEP["navigation"] 6단계 → 8단계 ───────── */
{
  const rad=Math.PI/180, cos=Math.cos, sin=Math.sin;
  const arrow=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const disk=(id,x,y,z,r,h,tone)=>({id,...CYL,x:x-r,y:y-r,z,w:2*r,d:2*r,h,tone});
  // keep.js의 navigation 비행기 모양을 그대로 이어 그려요
  const plane=(x,y,z,a,sc=1)=>{
    const pt=(u,v)=>[x+sc*(u*cos(a)-v*sin(a)),y+sc*(u*sin(a)+v*cos(a))];
    const pl=(id,out,h,t,tone)=>prism(id,out.map(q=>pt(...q)),{axis:"z",z:z+h*sc,t:t*sc,tone});
    return [
      pl("craft",[[12,0],[-4,42],[-13,42],[-7,0],[-13,-42],[-4,-42]],0,3,"acc"),
      pl("stabilizer",[[-23,0],[-31,17],[-36,17],[-34,0],[-36,-17],[-31,-17]],0,3,"acc"),
      pl("hull",[[40,0],[34,5],[21,7],[-12,6],[-36,2],[-36,-2],[-12,-6],[21,-7],[34,-5]],3,6,""),
      pl("windshield",[[31,0],[24,5],[16,5],[16,-5],[24,-5]],9,2,"dark"),
      disk("sensor",x,y,z+9*sc,5*sc,5*sc,"sun")
    ];
  };
  // 7단계: 180 m 왕복 비행 시간 (비행 속력 10 m/s, 앞뒤 바람 rw m/s)
  const LEG=180, rtOut=w=>LEG/(10-w), rtBack=w=>LEG/(10+w), rtSum=w=>rtOut(w)+rtBack(w);
  // 8단계: 모든 방향의 바람 (0=맞바람, 1=앞옆 45°, 2=옆바람 90°, 3=뒤옆 135°, 4=뒷바람 180°)
  const WDIR=[["맞바람",0],["앞옆",45],["옆바람",90],["뒤옆",135],["뒷바람",180]];
  const wCalc=S=>{
    const th=WDIR[S.wd][1]*rad, w=S.ws;
    const head=w*cos(th), cross=w*sin(th); // +head는 앞을 막는 맞바람, +cross는 +y로 미는 옆바람
    const crab=Math.asin(Math.max(-.95,Math.min(.95,cross/10)));
    const gs=10*cos(crab)-head;
    return {head,cross,crab,gs};
  };

  more(KEEP["navigation"],{
    init:{rw:4,wd:1,ws:4},
    goals:[["맞바람과 뒷바람의 왕복 시간",0],["비스듬한 바람 속 보정과 속력",1]],
    steps:[
      {n:"왕복 바람",k:"직접 해보기",h:"맞바람 손해는 뒷바람으로 못 메워요",legend:"속력 10 m/s로 180 m를 갔다가 돌아오는 가상 비행이에요.",
       b:`<p>갈 때는 <b>맞바람</b>을 뚫고, 올 때는 <b>뒷바람</b>을 타면 서로 비길 것 같죠? 실제로는 맞바람에서 훨씬 오래 머물러서 왕복 시간이 늘어나요.</p>`,
       c:S=>ctl(range("바람 세기","rw",S.rw,0,6,1,S.rw+" m/s","바람 없음","6 m/s"))+`<p>갈 때 ${rtOut(S.rw).toFixed(1)}초, 올 때 ${rtBack(S.rw).toFixed(1)}초, 모두 <b>${rtSum(S.rw).toFixed(1)}초</b>예요. ${S.rw===0?"바람이 없으면 36.0초로 가장 빨라요.":`바람 없을 때보다 <b>${(rtSum(S.rw)-36).toFixed(1)}초</b> 더 걸려요.`}</p>`,
       r:`바람이 셀수록 돌아올 시간과 배터리를 더 넉넉히 남겨야 해요. 갈 때 뒷바람이었다면 돌아올 때 맞바람이 기다려요.`,
       hud:S=>[["갈 때 (맞바람)",(10-S.rw)+" m/s",0],["올 때 (뒷바람)",(10+S.rw)+" m/s",0],["왕복 시간",rtSum(S.rw).toFixed(1)+"초",1]],
       scene:S=>{
         const w=S.rw, tOut=rtOut(w), tBack=rtBack(w);
         const B=[
           ...plane(-150,-70,56,0,.9),
           disk("way0",-200,-70,0,14,7,"acc"), disk("way1",180,-70,0,14,7,"sun"),
           part("bar","bOut",10,105,{w:64,d:54,h:Math.max(12,tOut*3.1),m:w>=4?"bad":"acc",grow:1}),
           part("bar","bBack",180,105,{w:64,d:54,h:Math.max(12,tBack*3.1),m:"green",grow:1})
         ];
         const W=[{p:[[-200,-70,3],[180,-70,3]],tone:"acc thick"}];
         if(w>0) W.push(arrow([120,-150,56],[120-w*28,-150,56],"sun"));
         const L=[
           {id:"st",x:-200,y:-70,z:10,dy:-36,text:"출발",tone:"mute"},
           {id:"en",x:180,y:-70,z:10,dy:-34,text:"180 m 반환점",tone:"mute"},
           above(B[7],`갈 때 ${tOut.toFixed(1)}초`,{tone:w>=4?"bad":""}),
           above(B[8],`올 때 ${tBack.toFixed(1)}초`,{tone:"ok"})
         ];
         if(w>0) L.push({id:"wl",x:120-w*14,y:-150,z:56,dy:-26,text:`바람 ${w} m/s`,tone:"sun"});
         return {B,W,L,V:[[-230,-170,150],[230,150,0]]};
       }},
      {n:"바람 방향",k:"직접 해보기",h:"비스듬한 바람을 둘로 나눠요",legend:"속력 10 m/s 비행기가 오른쪽(+x) 길을 지키는 예시예요.",
       b:`<p>바람을 <b>앞뒤 성분</b>과 <b>옆 성분</b>으로 나누면 보정각과 지상 속력을 함께 구해요.</p>`,
       c:S=>{
         const f=wCalc(S);
         return ctl(picks("바람 방향","wd",WDIR.map(d=>d[0]),S.wd)+range("바람 세기","ws",S.ws,2,6,1,S.ws+" m/s","2 m/s","6 m/s"))+`<p>보정각 <b>${Math.abs(f.crab/rad).toFixed(1)}°</b>, 지상 속력 <b>${f.gs.toFixed(1)} m/s</b>. ${f.head>.5?"맞바람이 속력을 줄였어요.":f.head<-.5?"뒷바람이 속력을 높였어요.":"옆으로만 밀어요."}</p>`;
       },
       r:`비행 제어기는 경로에서 벗어난 거리를 재며 각도를 계속 다듬어요.`,
       hud:S=>{ const f=wCalc(S); return [["보정각",Math.abs(f.crab/rad).toFixed(1)+"°",1],["지상 속력",f.gs.toFixed(1)+" m/s",1]]; },
       scene:S=>{
         const f=wCalc(S), a=-f.crab, th=WDIR[S.wd][1]*rad;
         const o=[-150,80,52], b=[o[0]+22*10*cos(a),o[1]+22*10*sin(a),52];
         const end=[b[0]-22*S.ws*cos(th),b[1]+22*S.ws*sin(th),52];
         const B=[...plane(0,-90,60,a,1.25),disk("way0",-210,-90,0,12,6,"acc"),disk("way1",210,-90,0,12,6,"sun")];
         const W=[
           {p:[[-210,-90,3],[210,-90,3]],tone:""},
           arrow(o,b,"acc"), arrow(b,end,"sun"), arrow(o,end,"solid")
         ];
         const L=[
           {id:"la",x:(o[0]+b[0])/2,y:(o[1]+b[1])/2,z:52,dy:-30,text:"비행 10 m/s",tone:""},
           {id:"lg",x:(o[0]+end[0])/2,y:o[1]+35,z:52,dy:34,text:`지상 ${f.gs.toFixed(1)} m/s`,tone:"sun"},
           {id:"lw",x:210,y:-90,z:0,dy:28,text:"목표 방향",tone:"mute"}
         ];
         return {B,W,L,V:[[-230,-150,110],[230,180,0]]};
       }}
    ]
  });
}

/* ───────── 2. FUSION: 센서 섞어 위치 알기 ───────── */
const FUSION=(()=>{
  // 시드 있는 30초 모의실험: 위성 오차(±3 m) + 움직임 센서 누적 치우침(0.08 m/s²)을 비율 k로 섞기
  const simBlend=memo(kPct=>{
    const r=rng(41), k=kPct/100;
    let est=0, imu=0, sumErr=0, sumJump=0, prev=0;
    for(let t=1;t<=30;t++){
      const n1=(r()+r()+r()-1.5)*2.4; // 약 ±3 m 잡음
      const gps=n1;
      const dImu=0.06*t*0.18; // 매 초 조금씩 쌓이는 오차
      imu+=dImu;
      est=(1-k)*(est+dImu)+k*gps;
      sumErr+=Math.abs(est);
      if(t>1) sumJump+=Math.abs(est-prev);
      prev=est;
    }
    return {err:sumErr/30, jump:sumJump/29, imuEnd:imu};
  });
  const ENV=[
    {name:"들판",gpsErr:1.4,best:40,note:"신호가 깨끗해 위성을 넉넉히 믿어도 좋아요."},
    {name:"아파트",gpsErr:5.2,best:15,note:"반사 신호가 튀어 움직임 센서를 더 믿어요."},
    {name:"다리 아래",gpsErr:20,best:0,note:"신호가 끊겨 잠깐은 내부 센서로 버텨요."}
  ];
  const envErr=memo((ev,tr)=>{
    const r=rng(73+ev*11), k=tr/100, noise=ENV[ev].gpsErr;
    if(ev===2) return tr===0?1.2:Math.min(25,1.2+k*22);
    let est=0, sum=0;
    for(let t=1;t<=30;t++){
      const g=(r()+r()-1)*noise*1.4;
      const d=0.09;
      est=(1-k)*(est+d)+k*g;
      sum+=Math.abs(est);
    }
    return sum/30;
  });
  const FAULT=[
    ["정상","모든 센서가 잘 맞아요."],
    ["위성 튐","위성 값이 갑자기 50 m 옆으로 튀었어요."],
    ["기압 멈춤","기압 센서 값이 그대로 굳어 버렸어요."]
  ];
  const SAT_N=[2,4,6,8], SAT_ERR=[null,7.5,2.8,1.5];

  return {
    id:"fusion",title:"센서 섞어 위치 알기",sub:"성격이 다른 센서를 합치면 하나씩 쓸 때보다 훨씬 정확해져요.",legend:SIM,key:"센서 융합 GPS IMU 칼만 필터 기압계 고도 위성",
    init:()=>({step:0,t:8,k:30,alt:40,wx:0,env:0,tr:30,flt:1,chk:1,sn:1}),
    enter:()=>{},
    goals:[["위성과 움직임 센서의 장단점",1],["두 값을 비율로 섞기",2],["기압계로 높이 재기",3],["환경에 맞춰 믿는 정도 조절",4],["이상한 센서 걸러내기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["위성 갱신","초당 1~5번",0],["위치 흔들림","약 ±3 m",1]];
      if(s===1){ const e=.5*.08*S.t*S.t; return [["흐른 시간",S.t+"초",0],["쌓인 오차",e.toFixed(1)+" m",1]]; }
      if(s===2){ const a=simBlend(S.k); return [["위성 비율",S.k+"%",0],["평균 오차",a.err.toFixed(1)+" m",1]]; }
      if(s===3){ const p=(S.wx?1011.2:1013.2)-.12*S.alt; return [["기압",p.toFixed(1)+" hPa",1],["표시 높이",(S.alt+(S.wx?17:0))+" m",S.wx?1:0]]; }
      if(s===4) return [["환경",ENV[S.env].name,0],["추정 오차",envErr(S.env,S.tr).toFixed(1)+" m",1]];
      if(s===5) return [["비행 상태",S.flt===0||S.chk?"안정적":"크게 흔들림",1]];
      const n=SAT_N[S.sn]; return [["보이는 위성",n+"개",0],["예상 오차",SAT_ERR[S.sn]?`약 ${SAT_ERR[S.sn]} m`:"위치 못 잡음",1]];
    },
    steps:[
      {n:"위성 위치",k:"개념",h:"위성 위치는 가끔, 거칠게 와요",legend:EX,
       b:`<p>먼 등대 여러 개를 보고 내 자리를 짐작하듯, <b>위성 수신기(GPS)</b>는 위성 신호로 위치를 구해요. 오래 날아도 한쪽으로 치우치진 않지만, 1초에 몇 번만 오고 몇 m씩 흔들려요.</p>`,
       r:`그래서 GPS만 보고 호버링하면 드론이 제자리에서 계속 울컥울컥 흔들려요.`,
       scene:()=>{
         const s1=part("flight4Sat","s1",-180,-120,{z:170}), s2=part("flight4Sat","s2",180,-120,{z:170});
         const pd=part("pad","area",0,30,{w:220,d:180,h:6}), dr=part("flight4Drone","dr",0,30,{z:40});
         const dots=[[-55,-15],[48,-22],[-30,45],[60,32]].map(([dx,dy],i)=>({id:"g"+i,...CYL,x:dx-7,y:30+dy-7,z:6,w:14,d:14,h:6,tone:"sun"}));
         return {B:[pd,...dots,dr,s1,s2],L:[above(s1,"위성 신호",{tone:"sun"}),under(pd,"±3 m 범위로 흔들려요",{tone:"mute"}),above(dr,"실제 드론",{dy:-22})],W:[[[s1.x+52,s1.y+28,175],[0,30,72]],[[s2.x+52,s2.y+28,175],[0,30,72]]],V:[[0,-120,235],[0,160,0]]};
       }},
      {n:"움직임 센서",k:"직접 해보기",h:"자주 재지만 오차가 쌓여요",legend:"작은 치우침(0.08 m/s²)이 계속 쌓인다고 보고 계산했어요.",
       b:`<p>눈을 감고 발걸음을 세며 걷는 것과 같아요. 기체 안의 <b>움직임 센서(IMU)</b>는 1초에 수백 번 읽어 아주 부드럽지만, 작은 오차가 시간마다 눈덩이처럼 쌓여요.</p>`,
       c:S=>{ const e=.5*.08*S.t*S.t; return ctl(range("지난 시간","t",S.t,1,20,1,S.t+"초","1초","20초"))+`<p>${S.t}초 뒤 계산된 위치가 실제보다 <b>${e.toFixed(1)} m</b> 어긋났어요. ${S.t<=4?"처음 몇 초는 아주 정확해요.":S.t<=10?"시간이 지나니 어긋남이 눈에 띄어요.":"오차가 제곱으로 커져 혼자서는 길을 잃어요."}</p>`; },
       r:`가속도를 두 번 더해 위치를 구하기 때문에, 아주 작은 오차도 시간의 제곱에 비례해 커져요.`,
       scene:S=>{
         const e=.5*.08*S.t*S.t, shift=Math.min(240,e*14);
         const im=part("chip","imu",-250,0,{m:"sun",icon:"gear"}), dr=part("flight4Drone","dr",-40,0,{z:50});
         const gh=part("flight4Pad","est",-40+shift,0,{kind:"warn",w:76,d:76,h:8,txt:"?"});
         const bar=part("bar","eb",240,-110,{w:54,d:54,h:Math.max(8,e*11),m:e>6?"bad":"sun",grow:1});
         return {B:[im,dr,gh,bar],L:[under(im,"움직임 센서"),above(dr,"실제 위치"),under(gh,`어긋남 ${e.toFixed(1)} m`,{tone:e>6?"bad":"sun"}),above(bar,"쌓인 오차",{tone:"mute"})],W:[link(im,dr),{p:[[-40,0,50],[-40+shift,0,10]],tone:e>6?"bad":"sun"}],V:[[-280,0,0],[270,-110,190]]};
       }},
      {n:"둘을 섞기",k:"직접 해보기",h:"두 센서의 약점을 서로 메워요",
       b:`<p>움직임 센서로 매 순간 부드럽게 예측하고, 위성 값이 올 때마다 조금씩 고쳐요. 위성을 얼마나 섞을지 정해 보세요.</p>`,
       c:S=>{ const a=simBlend(S.k); return ctl(range("위성 반영 비율","k",S.k,0,100,10,S.k+"%","움직임만","위성만"))+`<p>평균 오차 <b>${a.err.toFixed(1)} m</b>, 흔들림 ${a.jump.toFixed(1)} m. ${S.k===0?"위성으로 고치지 않아 오차가 끝없이 쌓여요.":S.k>=80?"위성 잡음을 그대로 따라가 흔들림이 커져요.":S.k>=20&&S.k<=40?"오차와 흔들림이 모두 작아요. <b>가장 균형이 좋아요!</b>":"비율을 조금 더 조절해 가장 낮은 오차를 찾아보세요."}</p>`; },
       r:`여러 센서 값을 알맞은 비율로 섞는 대표 방법이 칼만 필터예요.`,
       scene:S=>{
         const a=simBlend(S.k), s=part("flight4Sat","sat",-260,-100,{z:110}), im=part("chip","imu",-260,95,{m:"sun"});
         const hb=part("hub","mix",-55,0,{m:"acc",icon:"loop"});
         const b1=part("bar","b1",115,-80,{w:58,d:50,h:Math.max(8,simBlend(100).err*36),m:"steel",grow:1});
         const b2=part("bar","b2",245,60,{w:58,d:50,h:Math.max(8,a.err*36),m:a.err<1.2?"green":a.err<2?"sun":"bad",grow:1});
         return {B:[s,im,hb,b1,b2],L:[above(s,"위성",{tone:"mute"}),under(im,"움직임 센서"),above(hb,`위성 ${S.k}% 섞기`,{tone:"sun"}),above(b1,`위성만 ${simBlend(100).err.toFixed(1)} m`,{tone:"mute"}),above(b2,`섞은 값 ${a.err.toFixed(1)} m`,{tone:a.err<1.2?"ok":"bad"})],W:[{...link(s,hb,{at:-155}),flow:S.k>0?go2(2.2-S.k/80,"acc",Math.max(1,Math.round(S.k/35))):null},{...link(im,hb,{at:-155}),flow:S.k<100?go2(1.1,"sun",2):null},{...link(hb,b2,{at:85}),arrow:1}],V:[[0,-120,190],[280,100,0]]};
       }},
      {n:"높이와 기압",k:"직접 해보기",h:"높이는 공기의 무게로 재요",legend:"바닷가 부근에서 1 m 오를 때마다 기압이 약 0.12 hPa 낮아지는 예시예요.",
       b:`<p>위성은 높이 오차가 커서, 높이 변화는 공기 압력을 재는 <b>기압계</b>로 촘촘하게 구해요.</p>`,
       c:S=>{
         const p=(S.wx?1011.2:1013.2)-.12*S.alt;
         return ctl(range("실제 높이","alt",S.alt,0,120,10,S.alt+" m","땅","120 m")+picks("날씨 기압","wx",["그대로","2 hPa 낮아짐"],S.wx))+`<p>기압 <b>${p.toFixed(1)} hPa</b>. ${S.wx?"기압이 내려가면 약 <b>17 m</b> 더 높다고 착각해요.":"올라갈수록 기압이 차분히 내려가요."}</p>`;
       },
       r:`뜨기 직전 0 m를 맞추고, 땅 가까이에선 거리 센서로 보정해요.`,
       scene:S=>{
         const pd=part("flight4Pad","pd",-130,0,{kind:"land"}), dr=part("flight4Drone","dr",-130,0,{z:16+S.alt*1.3});
         const p=(S.wx?1011.2:1013.2)-.12*S.alt, hBar=Math.max(18,(p-995)*9);
         const b=part("bar","bp",140,0,{w:76,d:70,h:hBar,m:S.wx?"sun":"acc",grow:1});
         return {B:[pd,dr,b],L:[under(pd,"출발점 0 m"),above(dr,`실제 ${S.alt} m`,{tone:"sun"}),above(b,`${p.toFixed(1)} hPa`,{tone:S.wx?"bad":""}),under(b,"공기 기둥(기압)")],W:[{p:[[-130,0,10],[-130,0,16+S.alt*1.3]],tone:"acc"}],V:[[-130,0,220],[140,0,190]]};
       }},
      {n:"믿는 정도",k:"직접 해보기",h:"장소마다 믿는 비율을 바꿔요",
       b:`<p>위성 신호가 늘 깨끗하진 않아요. 장소에 따라 위성을 얼마나 믿어야 오차가 작을까요?</p>`,
       c:S=>{
         const e=envErr(S.env,S.tr);
         return ctl(picks("비행 장소","env",ENV.map(v=>v.name),S.env)+range("위성 믿기","tr",S.tr,0,80,10,S.tr+"%","0%","80%"))+`<p>오차 <b>${e.toFixed(1)} m</b>. ${ENV[S.env].note}</p>`;
       },
       r:`실제 필터는 신호 품질을 보고 믿는 비율을 자동으로 조절해요.`,
       scene:S=>{
         const e=envErr(S.env,S.tr), s=part("flight4Sat","sat",-200,-120,{z:160,st:S.env===2?"off":S.env===1?"busy":"ok"});
         const dr=part("flight4Drone","dr",20,20,{z:45,st:e>4?"bad":e>2?"busy":"ok"});
         const tw=S.env>=1?[part("tower","tw",-90,-70,{w:74,d:66,h:130,m:S.env===2?"navy":"steel"})]:[];
         const br=part("bar","er",230,20,{w:56,d:56,h:Math.max(10,Math.min(180,e*20)),m:e>4?"bad":e>2?"sun":"green",grow:1});
         return {B:[...tw,dr,s,br],L:[above(s,S.env===2?"신호 끊김":S.env===1?"신호 반사":"깨끗한 신호",{tone:S.env===2?"bad":S.env===1?"sun":"ok"}),under(dr,ENV[S.env].name),above(br,`오차 ${e.toFixed(1)} m`,{tone:e>4?"bad":"ok"})],W:[{p:[[s.x+52,s.y+28,162],[20,20,76]],tone:S.env===2?"cut":S.env===1?"sun":"acc"}],V:[[-200,-120,220],[260,60,180]]};
       }},
      {n:"센서 고장",k:"직접 해보기",h:"센서가 갑자기 틀리면요?",legend:EX,
       b:`<p>새 센서 값이 움직임 예측과 <b>너무 다르면</b> 고장으로 보고 걸러 내요.</p>`,
       c:S=>{
         const bad=S.flt>0&&!S.chk;
         return ctl(picks("센서 상황","flt",FAULT.map(f=>f[0]),S.flt)+picks("대처","chk",["그대로 믿기","걸러내기"],S.chk))+`<p>${FAULT[S.flt][1]} ${S.flt===0?"안정적이에요.":bad?"<b>기체가 갑자기 쏠려요.</b>":"이상 값을 버리고 안전하게 날아요."}</p>`;
       },
       r:`이상치 걸러내기라고 해요. 중요한 드론은 센서를 2~3개 달아요.`,
       scene:S=>{
         const bad=S.flt>0&&!S.chk;
         const s=part("flight4Sat","sat",-250,-85,{z:50,st:S.flt===1?"bad":"ok"});
         const im=part("chip","imu",-250,95,{m:"sun",st:S.flt===2?"bad":"ok"});
         const br=part("breaker","bk",-45,0,{open:S.flt>0&&S.chk?1:0});
         const dr=part("flight4Drone","dr",185,bad?55:0,{z:55,st:bad?"bad":"ok"});
         return {B:[s,im,br,dr],L:[above(s,S.flt===1?"50 m 튐!":"위성 정상",{tone:S.flt===1?"bad":"ok"}),under(im,S.flt===2?"기압 멈춤!":"내부 센서",{tone:S.flt===2?"bad":"mute"}),above(br,S.chk?"이상 값 차단":"그대로 통과",{tone:S.chk?"ok":"sun"}),under(dr,bad?"위험하게 쏠림":"안정 비행",{tone:bad?"bad":"ok"})],W:[{...link(s,br,{at:-145}),tone:S.flt===1&&S.chk?"cut":"road"},{...link(im,br,{at:-145}),tone:S.flt===2&&S.chk?"cut":"road"},{...link(br,dr),flow:go2(1.4,bad?"bad":"green",2)}],V:[[-270,-110,120],[240,120,0]]};
       }},
      {n:"위성 수",k:"직접 해보기",h:"위성이 많을수록 위치가 또렷해요",legend:"단순한 모형으로 어림한 수평 오차예요.",
       b:`<p>위성 하나로는 거리만 알 수 있고, 3차원 위치와 시계 오차까지 풀려면 적어도 <b>위성 4개</b>가 보여야 해요. 위성 항법의 자세한 원리는 위성 앱에서 따로 배워요.</p>`,
       c:S=>{
         const n=SAT_N[S.sn], er=SAT_ERR[S.sn];
         return ctl(picks("보이는 위성 수","sn",SAT_N.map(v=>v+"개"),S.sn))+`<p>${!er?"위성이 4개보다 적어 <b>3차원 위치를 구할 수 없어요.</b>":`위성 ${n}개로 수평 오차 약 <b>${er} m</b>예요. ${n===4?"겨우 잡혔지만 위성이 하늘 한쪽에 몰리면 오차가 커져요.":"하늘 사방에 위성이 많을수록 위치가 또렷해져요."}`}</p>`;
       },
       r:`요즘 드론은 GPS뿐 아니라 갈릴레오·글로나스 등 여러 나라 위성을 함께 받아 10개 넘게 잡아요.`,
       scene:S=>{
         const n=SAT_N[S.sn], er=SAT_ERR[S.sn];
         const pos=[[-260,-120],[-170,-160],[-60,-175],[60,-175],[170,-160],[260,-120],[-115,-85],[115,-85]];
         const sats=pos.slice(0,n).map(([x,y],i)=>part("flight4Sat","st"+i,x,y,{w:68,d:36,h:36,z:165}));
         const dr=part("flight4Drone","dr",0,65,{z:36,st:er?"ok":"bad"});
         const pd=part("flight4Pad","pd",0,65,{kind:er?"land":"ban",w:er?70+er*12:120,d:er?70+er*12:120,h:6,txt:er?"":undefined});
         return {B:[pd,dr,...sats],L:[{id:"sl",x:0,y:-175,z:205,dy:-26,text:`위성 ${n}개 연결`,tone:er?"ok":"bad"},under(pd,er?`오차 약 ${er} m`:"4개 이상 필요해요",{tone:er?"sun":"bad"})],W:sats.map(s=>[[s.x+34,s.y+18,168],[0,65,58]]),V:[[-280,-180,225],[280,140,0]]};
       }}
    ]
  };
})();

/* ───────── 3. PATH_: 점을 이어 가는 길 ───────── */
const PATH_=(()=>{
  const ROUTES=[
    {name:"삼각형",pts:[[-190,80],[0,-110],[190,80]],dist:300},
    {name:"네모",pts:[[-180,90],[-180,-90],[180,-90],[180,90]],dist:440},
    {name:"지그재그",pts:[[-210,100],[-70,-100],[70,100],[210,-100]],dist:620}
  ];
  const PLANS=[
    {name:"초안 (문제 2개)",ban:1,low:1,note:"금지 구역을 지나고 건물보다 낮아요. <b>출발 불가!</b>"},
    {name:"우회만 고침",ban:0,low:1,note:"금지 구역은 피했지만 아직 35 m 건물보다 낮아요."},
    {name:"고도만 고침",ban:1,low:0,note:"건물은 넘지만 금지 구역을 통과해요."},
    {name:"완성안 (통과)",ban:0,low:0,note:"금지 구역 우회, 안전 고도, 배터리 여유까지 <b>모두 통과!</b>"}
  ];
  return {
    id:"waypoints",title:"점을 이어 가는 길",sub:"지나는 점과 속도, 높이를 잘 짜야 안전하게 임무를 끝내요.",legend:SIM,key:"경유점 웨이포인트 경로 계획 도착 반경 선회 고도 배터리",
    init:()=>({step:0,spd:10,rt:1,radA:5,tv:10,cm:0,pz:40,wps:4,pw:0,pl:0}),
    enter:()=>{},
    goals:[["경유점 목록의 뜻",0],["거리·시간 계산과 도착 반경",2],["모서리 속도와 고도 계획",4],["배터리 여유와 경로 검사",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["경유점","4개",0],["좌표","가로·세로·높이",1]];
      if(s===1){ const d=ROUTES[S.rt].dist; return [["총 거리",d+" m",0],["예상 시간",(d/S.spd).toFixed(1)+"초",1]]; }
      if(s===2) return [["판정 반경",S.radA+" m",1],["GPS 오차","약 ±3 m",0]];
      if(s===3){ const r=S.cm?0:S.tv*S.tv/4; return [["비행 속력",S.tv+" m/s",0],["선회 반지름",S.cm?"0 m (정지)":r.toFixed(1)+" m",1]]; }
      if(s===4) return [["비행 고도",S.pz+" m",1],["건물 높이","35 m",0]];
      if(s===5){ const dist=S.wps*240, v=S.pw?6:10, use=Math.round(dist/v*0.32), rem=100-use; return [["예상 비행",Math.round(dist/v)+"초",0],["남는 배터리",rem+"%",1]]; }
      const p=PLANS[S.pl], bad=p.ban+p.low; return [["남은 문제",bad+"개",1],["출발 허가",bad?"불가":"통과",1]];
    },
    steps:[
      {n:"경유점",k:"개념",h:"지나갈 점을 순서대로 적어요",legend:EX,
       b:`<p>보물찾기 지도처럼 드론이 들를 곳을 번호대로 적은 목록이 <b>경유점</b>이에요. 점마다 가로·세로 위치와 높이를 함께 적어요.</p>`,
       r:`실제 지도에서는 위도·경도·고도로 적고, 점마다 “사진 찍기” 같은 동작도 붙일 수 있어요.`,
       scene:()=>{
         const pts=[[-220,70,"출발"],[-70,-90,"1"],[90,-90,"2"],[220,70,"3"]];
         const pads=pts.map(([x,y,t],i)=>part("flight4Pad","wp"+i,x,y,{kind:i?"wp":"land",w:72,d:72,h:8,txt:t,fs:i?20:14}));
         const dr=part("flight4Drone","dr",-220,70,{z:58}), dc=part("doc","plan",-220,-120,{w:46,d:20,h:56,m:"sun"});
         return {B:[...pads,dr,dc],L:[above(dc,"경유점 목록",{tone:"sun"}),under(pads[0],"출발점"),under(pads[3],"마지막 점")],W:[{p:pts.map(([x,y])=>[x,y,10]),tone:"acc thick",arrow:1}],V:[[-260,-150,120],[260,120,0]]};
       }},
      {n:"거리와 시간",k:"직접 해보기",h:"구간마다 거리와 시간을 더해요",
       b:`<p>점 사이 거리를 모두 더해 <b>비행 속력</b>으로 나누면 걸리는 시간이 나와요.</p>`,
       c:S=>{ const rt=ROUTES[S.rt], t=rt.dist/S.spd; return ctl(picks("경로 모양","rt",ROUTES.map(r=>r.name),S.rt)+range("비행 속력","spd",S.spd,5,15,1,S.spd+" m/s","5 m/s","15 m/s"))+`<p><b>${rt.dist} m</b>를 ${S.spd} m/s로 날면 <b>${t.toFixed(1)}초</b>예요. ${S.spd>12?"빠르지만 모서리 감속이 커져요.":"제어하기 좋은 속력이에요."}</p>`; },
       r:`실제 비행 시간은 오르내림과 모서리 감속 때문에 조금 더 길어요.`,
       scene:S=>{
         const rt=ROUTES[S.rt], pads=rt.pts.map(([x,y],i)=>part("flight4Pad","p"+i,x,y,{kind:i?"wp":"land",w:66,d:66,h:8,txt:String(i+1),fs:18}));
         const dr=part("flight4Drone","dr",rt.pts[0][0],rt.pts[0][1],{z:56});
         return {B:[...pads,dr],L:[above(dr,`${S.spd} m/s`,{tone:"sun"}),{id:"tm",x:0,y:135,z:0,dy:20,text:`총 ${rt.dist} m · ${(rt.dist/S.spd).toFixed(1)}초`,tone:""}],W:[{p:rt.pts.map(([x,y])=>[x,y,10]),tone:"road",flow:go2(Math.max(.7,2.8-S.spd*.14),"sun",3)}],V:[[-250,-140,110],[250,150,0]]};
       }},
      {n:"도착 반경",k:"직접 해보기",h:"점 바로 위까지 안 가도 넘어가요",legend:"GPS 오차를 약 ±3 m로 본 예시예요.",
       b:`<p>바람과 GPS 오차 때문에 점 한가운데를 1 cm 단위로 밟기는 어려워요. 그래서 정한 <b>도착 판정 반경</b> 안에 들어오면 다음 점으로 넘어가요.</p>`,
       c:S=>ctl(range("도착 판정 반경","radA",S.radA,1,25,2,S.radA+" m","1 m","25 m"))+`<p>${S.radA<3?"GPS 오차(±3 m)보다 좁아서 점 주위를 <b>빙글빙글 맴돌아요.</b>":S.radA<=11?"오차를 넉넉히 품으면서도 경로를 <b>깔끔하게</b> 따라가요.":"너무 넓어서 목표 지점에 닿기도 전에 <b>일찍 꺾어 버려요.</b>"}</p>`,
       r:`정밀 촬영은 반경을 좁게, 빠른 이동은 넓게 잡는 식으로 임무에 맞춰 조절해요.`,
       scene:S=>{
         const bad=S.radA<3, wide=S.radA>11, rPx=18+S.radA*4.5;
         const p1=part("flight4Pad","a",-220,90,{kind:"wp",w:58,d:58,h:6,txt:"1",fs:16});
         const p2=part("flight4Pad","b",0,-80,{kind:bad?"ban":wide?"warn":"wp",w:Math.min(180,rPx*2),d:Math.min(180,rPx*2),h:6,txt:"2",fs:18});
         const p3=part("flight4Pad","c",220,90,{kind:"wp",w:58,d:58,h:6,txt:"3",fs:16});
         const dr=part("flight4Drone","dr",bad?18:wide?-55:-15,bad?-75:wide?25:-45,{z:52,st:bad?"bad":"ok"});
         const curve=bad?[[-220,90,10],[-10,-60,10],[35,-85,10],[10,-115,10],[-25,-80,10],[15,-55,10]]:wide?[[-220,90,10],[-75,20,10],[0,10,10],[75,20,10],[220,90,10]]:[[-220,90,10],[-25,-55,10],[0,-65,10],[25,-55,10],[220,90,10]];
         return {B:[p1,p2,p3,dr],L:[above(p2,`반경 ${S.radA} m`,{tone:bad?"bad":wide?"sun":"ok"}),under(p2,bad?"도착 못 하고 맴돎":wide?"모서리 크게 잘림":"매끄럽게 통과",{tone:bad?"bad":wide?"sun":"ok"})],W:[{p:[[-220,90,8],[0,-80,8],[220,90,8]],tone:""},{p:curve,tone:bad?"bad thick":"acc thick",arrow:1}],V:[[-250,-160,110],[250,150,0]]};
       }},
      {n:"모서리 돌기",k:"직접 해보기",h:"빠를수록 모서리를 크게 돌아야 해요",legend:"옆으로 꺾는 힘의 한계를 4 m/s²로 두고 계산한 반지름이에요.",
       b:`<p>달리던 자전거가 급커브를 못 돌듯, 드론도 속력이 빠를수록 <b>부드럽게 도는 반지름</b>이 속력의 제곱으로 커져요.</p>`,
       c:S=>{
         const r=S.tv*S.tv/4;
         return ctl(picks("모서리 방식","cm",["부드럽게 돌기","잠깐 멈췄다 돌기"],S.cm)+range("비행 속력","tv",S.tv,4,14,2,S.tv+" m/s","4 m/s","14 m/s"))+`<p>${S.cm?`모서리마다 속력을 0으로 줄였다가 꺾어요. 정확한 <b>직각</b>을 그리지만 시간과 배터리를 더 써요.`:`반지름이 <b>${r.toFixed(1)} m</b>예요. ${S.tv>=12?"빠르게 돌면 반지름이 커져서 장애물을 건드릴 수 있어요.":"속력을 줄이면 훨씬 좁게 꺾을 수 있어요."}`}</p>`;
       },
       r:`고정익 비행기는 제자리에 멈출 수 없어 늘 선회 반지름을 남기고 경로를 짜요.`,
       scene:S=>{
         const r=S.cm?0:S.tv*S.tv/4, k=Math.min(130,r*2.4);
         const p1=part("flight4Pad","p1",-210,100,{kind:"wp",w:58,d:58,h:6,txt:"1",fs:16});
         const p2=part("flight4Pad","p2",0,-100,{kind:"wp",w:58,d:58,h:6,txt:"2",fs:16});
         const p3=part("flight4Pad","p3",210,100,{kind:"wp",w:58,d:58,h:6,txt:"3",fs:16});
         const dr=part("flight4Drone","dr",0,-100+k*.55,{z:52,st:r>30?"busy":"ok"});
         const pts=S.cm?[[-210,100,10],[0,-100,10],[210,100,10]]:[[-210,100,10],[-k,-100+k,10],[-k*.45,-100+k*.58,10],[0,-100+k*.46,10],[k*.45,-100+k*.58,10],[k,-100+k,10],[210,100,10]];
         return {B:[p1,p2,p3,dr],L:[above(dr,S.cm?"정지 후 회전":`반지름 ${r.toFixed(1)} m`,{tone:r>30?"bad":"sun"}),under(p1,"진입"),under(p3,"진출")],W:[{p:[[-210,100,8],[0,-100,8],[210,100,8]],tone:""},{p:pts,tone:r>30?"bad thick":"acc thick",arrow:1}],V:[[-240,-150,110],[240,150,0]]};
       }},
      {n:"고도 계획",k:"직접 해보기",h:"건물과 나무 위로 안전하게 넘어가요",legend:EX,
       b:`<p>지도에서는 직선이어도 중간에 건물이나 나무가 있을 수 있어요. 장애물 높이에 <b>안전 여유(15 m)</b>를 더해 비행 고도를 정해요.</p>`,
       c:S=>ctl(range("비행 고도","pz",S.pz,15,80,5,S.pz+" m","15 m","80 m"))+`<p>중간 건물 높이는 <b>35 m</b>예요. ${S.pz<=35?"건물보다 낮아 <b>충돌해요!</b>":S.pz<50?"넘어가긴 하지만 바람에 흔들리면 위험한 빠듯한 여유예요.":"건물 위로 여유가 넉넉해 안전하게 지나가요."}</p>`,
       r:`지형이 오르내리는 산에서는 해수면 높이가 아니라 땅에서 잰 높이(상대 고도)를 꼭 확인해요.`,
       scene:S=>{
         const bad=S.pz<=35, tight=S.pz>35&&S.pz<50, zPx=S.pz*2.2;
         const a=part("flight4Pad","a",-240,0,{kind:"land",w:74,d:74,h:8,txt:"출발",fs:14});
         const tw=part("tower","tw",0,0,{w:84,d:76,h:35*2.2,st:bad?"bad":"ok"});
         const b=part("flight4Pad","b",240,0,{kind:"wp",w:74,d:74,h:8,txt:"도착",fs:14});
         const dr=part("flight4Drone","dr",bad?-70:0,0,{z:zPx,st:bad?"bad":tight?"busy":"ok"});
         return {B:[a,tw,b,dr],L:[under(tw,"건물 35 m"),above(dr,`비행 고도 ${S.pz} m`,{tone:bad?"bad":tight?"sun":"ok"}),under(a,"출발"),under(b,"도착")],W:[{p:[[-240,0,10],[-240,0,zPx],[240,0,zPx],[240,0,10]],tone:bad?"bad thick":tight?"sun thick":"acc thick",arrow:1}],V:[[-260,0,190],[260,0,190]]};
       }},
      {n:"배터리 경로",k:"직접 해보기",h:"돌아올 배터리까지 합쳐 짜요",legend:"속력 10 m/s, 맞바람 4 m/s일 때 지상 6 m/s로 계산한 예시예요.",
       b:`<p>배터리를 <b>20% 이상</b> 남기고 돌아오도록 경유점 수를 정해요.</p>`,
       c:S=>{
         const dist=S.wps*240, v=S.pw?6:10, sec=Math.round(dist/v), use=Math.round(sec*.32), rem=100-use;
         return ctl(range("경유점 수","wps",S.wps,2,6,1,S.wps+"개","2개","6개")+picks("바람","pw",["잔잔함","맞바람 4 m/s"],S.pw))+`<p>${dist} m, 배터리 <b>${use}%</b> 사용. ${rem<20?`<b>${rem}%</b>뿐이라 위험해요! 점을 줄여요.`:`여유 <b>${rem}%</b>로 안전해요.`}</p>`;
       },
       r:`추운 날엔 배터리 성능이 떨어져 여유를 더 크게 잡아요.`,
       scene:S=>{
         const dist=S.wps*240, v=S.pw?6:10, use=Math.round(dist/v*.32), rem=Math.max(0,100-use);
         const home=part("flight4Pad","hm",-230,75,{kind:"land",w:72,d:72,h:8,txt:"집",fs:16});
         const pts=seq(S.wps,i=>{ const a=-Math.PI*.75+i*Math.PI*1.35/Math.max(1,S.wps-1); return [-40+Math.cos(a)*130,-10+Math.sin(a)*105]; });
         const wps=pts.map(([x,y],i)=>part("flight4Pad","w"+i,x,y,{kind:"wp",w:50,d:50,h:6,txt:String(i+1),fs:15}));
         const dr=part("flight4Drone","dr",pts[0][0],pts[0][1],{z:56,st:rem<20?"bad":"ok"});
         const bat=part("bar","bat",230,0,{w:70,d:64,h:Math.max(8,rem*1.7),m:rem<20?"bad":rem<35?"sun":"green",grow:1});
         return {B:[home,...wps,dr,bat],L:[under(home,"출발·귀환"),above(bat,`남은 배터리 ${rem}%`,{tone:rem<20?"bad":"ok"}),under(bat,"최소 20% 여유")],W:[{p:[[-230,75,10],...pts.map(([x,y])=>[x,y,10]),[-230,75,10]],tone:rem<20?"bad thick":"acc thick"}],V:[[-260,-140,180],[270,130,0]]};
       }},
      {n:"경로 검사",k:"직접 해보기",h:"뜨기 전에 컴퓨터가 먼저 확인해요",legend:EX,
       b:`<p>계획을 다 짰으면 바로 띄우지 않고 <b>자동 경로 검사</b>를 돌려요. 금지 구역, 장애물 고도, 배터리 여유를 한꺼번에 살피죠.</p>`,
       c:S=>ctl(picks("비행 계획 고르기","pl",PLANS.map(p=>p.name),S.pl))+`<p>${PLANS[S.pl].note}</p>`,
       r:`실제 비행 앱도 금지 구역을 가로지르거나 고도가 너무 낮으면 경고를 띄워 출발을 막아 줘요.`,
       scene:S=>{
         const p=PLANS[S.pl], ok=!p.ban&&!p.low, zPx=p.low?36:118;
         const st=part("flight4Pad","st",-250,60,{kind:"land",w:66,d:66,h:8,txt:"출발",fs:14});
         const en=part("flight4Pad","en",150,60,{kind:"wp",w:66,d:66,h:8,txt:"도착",fs:14});
         const ban=part("flight4Pad","bn",-100,60,{kind:"ban",w:96,d:96,h:8});
         const tw=part("tower","tw",40,60,{w:64,d:60,h:76,st:p.low?"bad":"ok"});
         const mon=part("monitor","mn",240,-105,{w:116,d:54,h:96,icon:ok?"check":"x",c:ok?"#5fe08a":"#ff6b57"});
         const path=p.ban?[[-250,60,zPx],[150,60,zPx]]:[[-250,60,zPx],[-100,-85,zPx],[40,-85,zPx],[150,60,zPx]];
         const dr=part("flight4Drone","dr",p.ban?-100:-100,p.ban?60:-85,{z:zPx,st:ok?"ok":"bad"});
         return {B:[st,ban,tw,en,mon,dr],L:[under(ban,"금지 구역",{tone:"bad"}),under(tw,"건물 35 m"),above(mon,ok?"검사 통과":"출발 불가",{tone:ok?"ok":"bad"})],W:[{p:path,tone:ok?"acc thick":"bad thick",arrow:1}],V:[[-270,-130,170],[290,130,0]]};
       }}
    ]
  };
})();

/* ───────── 4. LAND: 내려앉기 ───────── */
const LAND=(()=>{
  const rad=Math.PI/180, H0=30;
  // 시각 표식 착륙 모의실험 (시드 고정)
  const drops=(()=>{ const r=rng(55); return seq(12,()=>[(r()-.5)*4.6,(r()-.5)*4.6]); })();
  const SIT=[
    ["안전함",0,"착륙장이 비어 있어 안전해요."],
    ["사람 진입",1,"착륙판에 사람이 들어와 위험해요!"],
    ["돌풍",1,"강한 옆바람에 뒤집힐 수 있어요!"]
  ];
  const POST=["1. 모터 정지 확인","2. 배터리 분리","3. 날개·기록 점검"];

  return {
    id:"landing",title:"내려앉기",sub:"날아오르기보다 부드럽게 땅에 닿는 일이 더 까다로워요.",legend:SIM,key:"착륙 접근 각도 감속 맞바람 지면 효과 시각 표식 복행",
    init:()=>({step:0,ang:6,lh:14,ldir:0,lw:4,vis:0,tr:0,sit:1,goA:1,post:0}),
    enter:S=>{ S.tr=0; },
    acts:{tryLand:S=>{ S.tr=(S.tr+1)%drops.length; }},
    goals:[["접근 각도와 내려가는 속도",0],["땅 가까이 감속과 지면 효과",3],["맞바람 착륙과 시각 표식",4],["위험할 때 복행과 착륙 후 확인",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const vs=10*Math.sin(S.ang*rad), d=H0/Math.tan(S.ang*rad); return [["내려가는 속도",vs.toFixed(1)+" m/s",1],["필요한 거리",Math.round(d)+" m",0]]; }
      if(s===1){ const vs=S.lh===0?0:S.lh<6?.3+S.lh*.25:2.5; return [["남은 높이",S.lh+" m",0],["하강 속도",vs.toFixed(1)+" m/s",1]]; }
      if(s===2){ const v=S.ldir?10+S.lw:10-S.lw, stop=v*v/4; return [["땅 위 속력",v+" m/s",1],["멈추는 거리",Math.round(stop)+" m",1]]; }
      if(s===3) return [["땅까지 높이","날개 지름 안쪽",0],["필요한 힘","줄어듦 (지면 효과)",1]];
      if(s===4){ const [dx,dy]=drops[S.tr], k=S.vis?.07:1, e=Math.hypot(dx*k,dy*k); return [["유도 방식",S.vis?"카메라 표식":"GPS만",0],["가운데서 벗어남",e.toFixed(2)+" m",1]]; }
      if(s===5){ const ok=(SIT[S.sit][1]===0&&S.goA===0)||(SIT[S.sit][1]===1&&S.goA===1); return [["판단",ok?"안전해요":"위험해요",1]]; }
      return [["점검 단계",`${S.post+1} / 3`,1],["모터 상태",S.post>=0?"정지":"작동",0]];
    },
    steps:[
      {n:"접근 각도",k:"직접 해보기",h:"얼마나 가파르게 내려갈까요?",legend:"높이 30 m에서 속력 10 m/s로 접근하는 예시예요.",
       b:`<p>미끄럼틀처럼 비스듬히 내려오는 각도가 <b>접근 각도</b>예요. 각이 클수록 짧은 거리에서 내려오지만 아래로 떨어지는 속도가 빨라져요.</p>`,
       c:S=>{ const vs=10*Math.sin(S.ang*rad), d=H0/Math.tan(S.ang*rad); return ctl(range("접근 각도","ang",S.ang,3,15,3,S.ang+"°","완만하게","가파르게"))+`<p>내려가는 속도 <b>${vs.toFixed(1)} m/s</b>, 거리 <b>${Math.round(d)} m</b>가 필요해요. ${S.ang<=6?"여객기처럼 부드럽게 닿는 완만한 각도예요.":S.ang<=9?"드론이 쓰기 무난한 각도예요.":"충격이 커져 땅 가까이서 꼭 속도를 줄여야 해요."}</p>`; },
       r:`여객기는 보통 3° 안팎으로 아주 완만하게 내려와요. 드론은 제자리 하강도 가능하지만 비스듬히 내려오면 더 안정적이에요.`,
       scene:S=>{
         const vs=10*Math.sin(S.ang*rad), xDr=-40-(18-S.ang)*14, zDr=45+S.ang*8;
         const pd=part("flight4Pad","pd",140,0,{kind:"land",w:104,d:104,h:8});
         const dr=part("flight4Drone","dr",xDr,0,{z:zDr,st:S.ang>=12?"busy":"ok"});
         const bar=part("bar","vs",260,-105,{w:50,d:50,h:Math.max(12,vs*60),m:S.ang>=12?"bad":"acc",grow:1});
         return {B:[pd,dr,bar],L:[above(dr,`각도 ${S.ang}°`,{tone:"sun"}),under(pd,"착륙장"),above(bar,`하강 ${vs.toFixed(1)} m/s`,{tone:S.ang>=12?"bad":""})],W:[{p:[[xDr,0,zDr+10],[140,0,10]],tone:"acc thick",arrow:1},{p:[[xDr,0,10],[140,0,10]],tone:""}],V:[[-260,-120,210],[290,80,0]]};
       }},
      {n:"감속 착륙",k:"직접 해보기",h:"땅이 가까워지면 살포시 늦춰요",legend:EX,
       b:`<p>계단 마지막 칸에서 무릎을 굽히듯, 드론도 땅 가까이 오면 <b>거리 센서</b>로 높이를 재며 내려가는 속도를 줄여요.</p>`,
       c:S=>{ const vs=S.lh===0?0:S.lh<6?.3+S.lh*.25:2.5; return ctl(range("남은 높이","lh",S.lh,0,20,2,S.lh+" m","땅","20 m"))+`<p>${S.lh===0?"<b>0.3 m/s</b> 이하로 사뿐히 닿았어요!":S.lh<6?`거리 센서가 땅을 보고 <b>${vs.toFixed(1)} m/s</b>로 천천히 늦추고 있어요.`:`아직 높아서 <b>${vs.toFixed(1)} m/s</b>로 빠르게 내려오는 중이에요.`}</p>`; },
       r:`너무 세게 닿으면 다리가 부러지거나 기체가 튕겨 올라 다시 기울어질 수 있어요.`,
       scene:S=>{
         const vs=S.lh===0?0:S.lh<6?.3+S.lh*.25:2.5, close=S.lh>0&&S.lh<10;
         const pd=part("flight4Pad","pd",-100,0,{kind:"land",w:116,d:116,h:8});
         const dr=part("flight4Drone","dr",-100,0,{z:8+S.lh*8.5,st:S.lh===0?"off":"ok"});
         const br=part("bar","sp",160,0,{w:64,d:60,h:Math.max(6,vs*64),m:vs<.8?"green":vs<1.8?"sun":"acc",grow:1});
         return {B:[pd,dr,br],L:[above(dr,S.lh===0?"착륙 완료":`높이 ${S.lh} m`,{tone:S.lh===0?"ok":"sun"}),under(pd,"착륙판"),above(br,`속도 ${vs.toFixed(1)} m/s`,{tone:vs<.8?"ok":""})],W:close?[{p:[[-100,0,8+S.lh*8.5],[-100,0,10]],tone:"sun thick",arrow:1}]:[],V:[[-160,0,220],[210,0,180]]};
       }},
      {n:"맞바람 착륙",k:"직접 해보기",h:"바람을 마주 보고 내려앉아요",legend:"비행 속력 10 m/s, 멈추는 거리는 땅 위 속력의 제곱에 비례하는 예시예요.",
       b:`<p><b>맞바람</b>으로 내려앉으면 땅 위 속력이 줄어 짧고 안전하게 멈춰요.</p>`,
       c:S=>{ const v=S.ldir?10+S.lw:10-S.lw, st=Math.round(v*v/4); return ctl(picks("착륙 방향","ldir",["맞바람","뒷바람"],S.ldir)+range("바람 세기","lw",S.lw,0,6,1,S.lw+" m/s","0 m/s","6 m/s"))+`<p>땅 위 <b>${v} m/s</b>, 멈추는 거리 약 <b>${st} m</b>. ${S.lw===0?"바람이 없어 같아요.":S.ldir?"뒷바람에 거리가 길어졌어요.":"맞바람이 속력을 줄여 줘요."}</p>`; },
       r:`공항 활주로도 그날 바람 방향에 따라 착륙 방향을 바꿔요.`,
       scene:S=>{
         const v=S.ldir?10+S.lw:10-S.lw, stop=Math.min(260,v*v*1.1);
         const pd=part("flight4Pad","pd",-160,0,{kind:"land",w:90,d:90,h:8});
         const dr=part("flight4Drone","dr",-160,0,{z:52,st:S.ldir&&S.lw>=3?"bad":"ok"});
         const run=part("pad","rn",40,0,{w:270,d:70,h:6}), bar=part("bar","sb",-90+stop/2,0,{w:Math.max(18,stop),d:44,h:16,m:S.ldir&&S.lw>=3?"bad":"green",z:6});
         const W=S.lw>0?[{p:S.ldir?[[-150,-100,52],[-150+S.lw*26,-100,52]]:[[60,-100,52],[60-S.lw*26,-100,52]],tone:"sun thick",arrow:1}]:[];
         return {B:[pd,run,bar,dr],L:[above(dr,`땅 위 ${v} m/s`,{tone:S.ldir&&S.lw>=3?"bad":"ok"}),under(run,`멈추는 거리 약 ${Math.round(v*v/4)} m`,{tone:S.ldir&&S.lw>=3?"bad":"mute"})],W,V:[[-220,-120,120],[220,90,0]]};
       }},
      {n:"지면 효과",k:"개념",h:"땅 가까이서는 공기가 쿠션이 돼요",legend:EX,
       b:`<p>손바닥으로 책상 위를 내려치면 공기가 옆으로 빠지며 살짝 받쳐 줘요. 드론이 <b>날개 지름만큼</b> 땅에 가까워지면 아래로 민 공기가 막혀 쿠션처럼 떠받쳐요. 이게 <b>지면 효과</b>예요.</p>`,
       r:`같은 힘으로도 더 잘 떠서 착륙 직전에 잠깐 둥실 떠 있을 수 있어요. 그래서 마지막에 출력을 차분히 줄여요.`,
       scene:()=>{
         const pd=part("flight4Pad","pd",0,0,{kind:"land",w:170,d:170,h:8});
         const dr=part("flight4Drone","dr",0,0,{z:36});
         const W=[
           {p:[[0,0,36],[0,0,12],[-115,0,12]],tone:"sun thick",arrow:1},
           {p:[[0,0,36],[0,0,12],[115,0,12]],tone:"sun thick",arrow:1},
           {p:[[0,0,36],[0,0,12],[0,115,12]],tone:"sun thick",arrow:1},
           {p:[[0,0,36],[0,0,12],[0,-115,12]],tone:"sun thick",arrow:1}
         ];
         return {B:[pd,dr],L:[above(dr,"공기 쿠션이 받쳐 줘요",{tone:"sun"}),under(pd,"옆으로 퍼지는 공기",{tone:"mute"})],W,V:[[-160,-140,120],[160,140,0]]};
       }},
      {n:"목표 맞추기",k:"직접 해보기",h:"카메라로 착륙 표식을 찾아요",legend:"GPS 오차 약 ±2.5 m, 시각 표식 오차 약 ±0.2 m로 본 예시예요.",
       b:`<p>땅 가까이서는 아래쪽 카메라가 <b>H 표식</b>을 보고 한가운데로 맞춰요.</p>`,
       c:S=>{
         const [dx,dy]=drops[S.tr], k=S.vis?.07:1, e=Math.hypot(dx*k,dy*k);
         return ctl(picks("유도 방식","vis",["GPS만","카메라 표식"],S.vis)+GAP+act("tryLand","다시 내려앉기"))+`<p>중심 오차 <b>${e.toFixed(2)} m</b>. ${e<=.5?"착륙판 한가운데에 <b>정확히</b> 안착했어요!":"착륙판에서 벗어났어요."}</p>`;
       },
       r:`자동 충전 스테이션은 QR 무늬를 읽어 cm 단위로 맞춰요.`,
       scene:S=>{
         const [dx,dy]=drops[S.tr], k=S.vis?.07:1, ox=dx*k*48, oy=dy*k*48, ok=Math.hypot(dx*k,dy*k)<=.5;
         const area=part("pad","ar",0,0,{w:280,d:240,h:4});
         const pd=part("flight4Pad","pd",0,0,{kind:"land",w:106,d:106,h:8,z:4});
         const dr=part("flight4Drone","dr",ox,oy,{z:52,st:ok?"ok":"busy"});
         const mk={id:"mk",...CYL,x:ox-9,y:oy-9,z:12,w:18,d:18,h:5,tone:ok?"acc":"bad"};
         const W=S.vis?[{p:[[ox,oy,52],[0,0,12]],tone:"acc thick"}]:[{p:[[ox,oy,52],[ox,oy,15]],tone:"bad"}];
         return {B:[area,pd,mk,dr],L:[above(dr,S.vis?"표식 추적 중":"GPS만으로 착륙",{tone:S.vis?"ok":"sun"}),under(area,ok?"착륙판 안착!":"표식에서 벗어남",{tone:ok?"ok":"bad"})],W,V:[[-170,-150,120],[170,150,0]]};
       }},
      {n:"마지막 중단",k:"직접 해보기",h:"위험하면 닿기 전 다시 떠요",legend:EX,
       b:`<p>착륙 직전 위험이 보이면 출력을 올려 다시 뜨는 게 <b>복행</b>이에요.</p>`,
       c:S=>{
         const danger=SIT[S.sit][1], ok=(!danger&&!S.goA)||(danger&&S.goA);
         return ctl(picks("착륙장 상황","sit",SIT.map(v=>v[0]),S.sit)+picks("선택","goA",["내리기","복행(다시 뜨기)"],S.goA))+`<p>${SIT[S.sit][2]} ${ok?(S.goA?"<b>잘했어요!</b> 안전할 때까지 기다려요.":"안전하게 착륙했어요."):(danger?"<b>사고 위험이 커요!</b>":"바로 내려도 괜찮았어요.")}</p>`;
       },
       r:`복행할 배터리 여유를 늘 남겨 두는 게 기본이에요.`,
       scene:S=>{
         const danger=SIT[S.sit][1], ok=(!danger&&!S.goA)||(danger&&S.goA);
         const pd=part("flight4Pad","pd",0,0,{kind:danger?"ban":"land",w:116,d:116,h:8});
         const dr=part("flight4Drone","dr",S.goA?110:0,0,{z:S.goA?130:22,st:ok?"ok":"bad"});
         const extra=S.sit===1?[part("person","ps",-10,12,{z:8,m:"bad",h:52})]:[];
         const W=S.goA?[{p:[[-150,0,70],[0,0,40],[110,0,130]],tone:"acc thick",arrow:1}]:[{p:[[-150,0,70],[0,0,22]],tone:danger?"bad thick":"acc thick",arrow:1}];
         if(S.sit===2) W.push({p:[[-120,-90,45],[90,-90,45]],tone:"sun thick",arrow:1});
         return {B:[pd,...extra,dr],L:[above(dr,S.goA?"복행 상승!":danger?"충돌 위험!":"안전 착륙",{tone:ok?"ok":"bad"}),under(pd,SIT[S.sit][0],{tone:danger?"bad":"mute"})],W,V:[[-180,-110,180],[180,100,0]]};
       }},
      {n:"착륙 뒤 확인",k:"직접 해보기",h:"땅에 닿았다고 끝이 아니에요",legend:EX,
       b:`<p>바퀴나 다리가 땅에 닿아도 날개가 돌고 있으면 위험해요. 정해진 순서대로 <b>모터를 잠그고</b> 기체를 살펴야 비행이 끝나요.</p>`,
       c:S=>ctl(picks("착륙 뒤 순서","post",POST,S.post))+`<p>${["모터가 완전히 멈추고 잠겼는지 확인한 뒤 기체에 다가가요.","전원을 끄고 배터리를 빼서 부풀거나 너무 뜨겁지 않은지 살펴요.","프로펠러에 금이 가지 않았는지 보고 비행 기록을 남겨요."][S.post]}</p>`,
       r:`착륙 뒤 잠깐의 점검이 다음 비행의 고장을 막아 줘요. 특히 배터리 발열은 바로 알아채는 게 중요해요.`,
       scene:S=>{
         const pd=part("flight4Pad","pd",-160,0,{kind:"land",w:106,d:106,h:8});
         const dr=part("flight4Drone","dr",-160,0,{z:8,st:"off"});
         const sf=part("safe","sf",20,0,{icon:S.post===0?"lock":S.post===1?"bolt":"check",m:S.post===2?"green":"sun"});
         const dc=part("doc","lg",200,0,{w:54,d:22,h:66,m:S.post===2?"acc":"white"});
         return {B:[pd,dr,sf,dc],L:[under(pd,"모터 정지"),above(sf,POST[S.post],{tone:"sun"}),under(dc,"비행 기록")],W:[link(dr,sf),link(sf,dc)],V:[[-220,-80,100],[250,90,0]]};
       }}
    ]
  };
})();

/* ───────── 5. FAILS: 고장 났을 때 ───────── */
const FAILS=(()=>{
  const ACT_L=["대기","귀환","착륙"];
  const SENS_C=[
    ["모두 일치","세 센서의 값이 비슷해요. 정상 비행이에요."],
    ["1번만 어긋남","2번과 3번이 같으니 1번 고장! 1번을 끄고 계속 날아요."],
    ["GPS·기압 불일치","위성 높이와 기압 높이가 달라요. 착륙을 준비하며 경고해요."]
  ];
  const CHK=[
    ["모두 확인함",0,"이상 없이 출발해요. 점검표가 사고를 미리 막았어요."],
    ["프로펠러 헐거움",1,"뜨자마자 날개가 풀려 <b>균형을 잃고 떨어져요.</b>"],
    ["배터리 반만 충전",1,"돌아오는 길에 전원이 꺼져 <b>비상 착륙</b>하게 돼요."],
    ["귀환 고도 10 m",1,"자동 귀환 때 <b>앞 건물에 그대로 부딪혀요.</b>"]
  ];
  return {
    id:"failsafe",title:"고장 났을 때",sub:"신호가 끊기거나 부품이 멈춰도 안전하게 끝내는 약속이에요.",legend:SIM,key:"안전 복귀 페일세이프 자동 귀환 RTH 배터리 센서 여분 점검표",
    init:()=>({step:0,fs:1,gr:1,fd:400,fb:30,rz:25,sc:1,rot:1,mBad:1,ck:0}),
    enter:()=>{},
    goals:[["신호 끊김과 배터리 귀환",1],["귀환 고도 정하기",2],["센서와 모터 고장 대처",4],["점검표와 여러 겹의 안전",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const ok=(S.fs===1)||(S.fs===2&&S.gr===0); return [["신호","끊김",1],["결과",S.fs===1?"집으로 복귀":S.fs===2?(S.gr?"물 위 착륙 위험":"안전 착륙"):"배터리 소모 대기",ok?0:1]]; }
      if(s===1){ const need=S.fd/100*2+15; return [["돌아오는 데 필요",need+"%",0],["남은 배터리",S.fb+"%",1]]; }
      if(s===2) return [["귀환 고도",S.rz+" m",1],["중간 건물","40 m",0]];
      if(s===3) return [["판정",S.sc===0?"정상":S.sc===1?"1번 제외 비행":"경고·착륙 준비",1]];
      if(s===4){ const n=[4,6,8][S.rot], left=S.mBad?n-1:n; return [["켜진 모터",`${left} / ${n}개`,1],["상태",!S.mBad?"정상":n===4?"균형 상실 위험":"비상 착륙 가능",1]]; }
      if(s===5) return [["점검 결과",CHK[S.ck][1]?"사고 위험":"출발 가능",1]];
      return [["안전 장치","4겹 방패",1]];
    },
    steps:[
      {n:"신호 끊김",k:"직접 해보기",h:"신호가 끊기면 어떡하죠?",legend:EX,
       b:`<p>신호가 끊길 때의 약속을 미리 정해 두는 게 <b>안전 복귀(페일세이프)</b>예요.</p>`,
       c:S=>ctl(picks("끊겼을 때","fs",ACT_L,S.fs)+picks("아래 지형","gr",["공원","강 위"],S.gr))+`<p>${S.fs===0?"신호를 기다리며 떠요. 오래 끊기면 배터리가 닳아요.":S.fs===1?"GPS가 살아 있으면 출발점으로 <b>스스로 돌아와요.</b>":S.gr?"강 위에서 내리면 <b>물에 빠져요!</b>":"공원이라 천천히 내려앉아도 돼요."}</p>`,
       r:`실내처럼 GPS가 없으면 대기나 그 자리 착륙으로 정해요.`,
       scene:S=>{
         const rc=part("edge","rc",-250,80,{w:74,d:62,h:82,st:"off"});
         const hm=part("flight4Pad","hm",-200,-95,{kind:"land",w:84,d:84,h:8,txt:"집",fs:15});
         const gr=part("pad","gr",150,40,{w:170,d:130,h:6,m:S.gr?"acc":"green"});
         const bad=S.fs===2&&S.gr===1;
         const dr=part("flight4Drone","dr",S.fs===1?10:150,S.fs===1?-40:40,{z:S.fs===2?18:82,st:bad?"bad":"ok"});
         const W=[{...link(rc,dr),tone:"cut"}];
         if(S.fs===1) W.push({p:[[150,40,82],[-200,-95,82],[-200,-95,12]],tone:"acc thick",arrow:1});
         if(S.fs===2) W.push({p:[[150,40,85],[150,40,18]],tone:bad?"bad thick":"acc thick",arrow:1});
         return {B:[rc,hm,gr,dr],L:[under(rc,"신호 끊김",{tone:"bad"}),above(hm,"출발점"),under(gr,S.gr?"강 위":"평평한 공원",{tone:bad?"bad":"mute"}),above(dr,ACT_L[S.fs],{tone:bad?"bad":"sun"})],W,V:[[-280,-120,130],[250,120,0]]};
       }},
      {n:"배터리 귀환",k:"직접 해보기",h:"돌아올 만큼 남기고 귀환해요",legend:"속력 10 m/s, 100 m마다 배터리 2%, 착륙 여유 15% 기준이에요.",
       b:`<p>멀리 갈수록 돌아올 배터리가 더 들어요. <b>지금 돌아갈 시점</b>을 계산해요.</p>`,
       c:S=>{
         const need=S.fd/100*2+15, diff=S.fb-need;
         return ctl(range("집까지 거리","fd",S.fd,100,800,100,S.fd+" m","100 m","800 m")+range("남은 배터리","fb",S.fb,15,50,5,S.fb+"%","15%","50%"))+`<p>필요 <b>${need}%</b>. ${diff<0?`<b>${-diff}% 부족!</b> 비상 착륙 위험이 커요.`:diff<=5?"<b>지금 자동 귀환</b>을 시작해요!":`${diff}% 여유가 남았어요.`}</p>`;
       },
       r:`맞바람이면 배터리가 더 드니 알림이 뜨면 바로 돌아와요.`,
       scene:S=>{
         const need=S.fd/100*2+15, low=S.fb<need, now=S.fb>=need&&S.fb<=need+5;
         const hm=part("flight4Pad","hm",-250,0,{kind:"land",w:76,d:76,h:8,txt:"집",fs:15});
         const xDr=-150+S.fd*.34;
         const dr=part("flight4Drone","dr",xDr,0,{z:58,st:low?"bad":now?"busy":"ok"});
         const b1=part("bar","bn",195,-115,{w:46,d:46,h:Math.max(10,need*3),m:"steel",grow:1});
         const b2=part("bar","bf",265,-115,{w:46,d:46,h:Math.max(10,S.fb*3),m:low?"bad":now?"sun":"green",grow:1});
         return {B:[hm,dr,b1,b2],L:[under(hm,"출발점"),above(dr,`${S.fd} m`,{tone:"sun"}),above(b1,`필요 ${need}%`,{tone:"mute"}),under(b2,`남음 ${S.fb}%`,{tone:low?"bad":"ok"})],W:[{p:[[xDr,0,58],[-250,0,58]],tone:low?"bad thick":"acc thick",arrow:1}],V:[[-280,-130,175],[300,90,0]]};
       }},
      {n:"귀환 고도",k:"직접 해보기",h:"돌아오는 높이가 낮으면 부딪혀요",legend:EX,
       b:`<p>자동 귀환은 먼저 정해 둔 <b>귀환 고도</b>까지 수직으로 올라간 뒤, 집까지 직선으로 날아가 내려앉아요.</p>`,
       c:S=>ctl(range("귀환 고도","rz",S.rz,15,70,5,S.rz+" m","15 m","70 m"))+`<p>중간에 <b>40 m 건물</b>이 서 있어요. ${S.rz<=40?"귀환 고도가 건물보다 낮아 <b>그대로 부딪혀요!</b>":S.rz<50?"건물 끝을 아슬아슬하게 스쳐요. 10 m 이상 여유를 둬요.":"건물 위로 넉넉히 넘어 안전하게 돌아와요."}</p>`,
       r:`반대로 귀환 고도를 너무 높게 잡으면 위쪽 강한 바람을 만나고 배터리도 낭비해요. 주변에서 가장 높은 장애물보다 15~20 m 위가 무난해요.`,
       scene:S=>{
         const bad=S.rz<=40, tight=S.rz>40&&S.rz<50, zPx=S.rz*2.2;
         const hm=part("flight4Pad","hm",-235,0,{kind:"land",w:76,d:76,h:8,txt:"집",fs:15});
         const tw=part("tower","tw",0,0,{w:84,d:76,h:40*2.2,st:bad?"bad":"ok"});
         const dr=part("flight4Drone","dr",220,0,{z:zPx,st:bad?"bad":tight?"busy":"ok"});
         return {B:[hm,tw,dr],L:[under(hm,"출발점"),under(tw,"건물 40 m"),above(dr,`귀환 고도 ${S.rz} m`,{tone:bad?"bad":tight?"sun":"ok"})],W:[{p:[[220,0,20],[220,0,zPx],[-235,0,zPx],[-235,0,12]],tone:bad?"bad thick":tight?"sun thick":"acc thick",arrow:1}],V:[[-260,0,185],[250,0,185]]};
       }},
      {n:"센서 교차",k:"직접 해보기",h:"센서끼리 말이 안 맞으면 알아채요",legend:EX,
       b:`<p>중요한 드론은 같은 센서를 여러 개 달거나, 서로 다른 센서의 결과를 <b>교차 확인</b>해요. 하나만 엉뚱한 말을 하면 금방 들통나요.</p>`,
       c:S=>ctl(picks("센서 상태","sc",SENS_C.map(v=>v[0]),S.sc))+`<p>${SENS_C[S.sc][1]}</p>`,
       r:`여객기 비행 컴퓨터도 같은 원리로 셋 이상을 나란히 두고 다수결로 고장을 골라내요.`,
       scene:S=>{
         const cs=[0,1,2].map(i=>part("chip","s"+i,-210,(i-1)*120,{w:76,d:76,h:26,m:i===0&&S.sc===1?"bad":i===2&&S.sc===2?"sun":"acc",st:i===0&&S.sc===1?"bad":"ok",text:String(i+1),fs:20}));
         const hb=part("hub","fc",15,0,{m:S.sc===2?"sun":"acc",icon:"check"});
         const dr=part("flight4Drone","dr",230,0,{z:44,st:S.sc===2?"busy":"ok"});
         return {B:[...cs,hb,dr],L:[above(cs[0],S.sc===1?"1번 이상!":"센서 1",{tone:S.sc===1?"bad":"mute"}),under(cs[2],S.sc===2?"높이 불일치":"센서 3",{tone:S.sc===2?"sun":"mute"}),above(hb,"다수결 비교",{tone:"sun"}),under(dr,S.sc===2?"착륙 준비":"정상 비행",{tone:S.sc===2?"sun":"ok"})],W:[...cs.map((c,i)=>({...link(c,hb,{at:-95}),tone:i===0&&S.sc===1?"cut":"road",flow:i===0&&S.sc===1?null:go2(1.4,"green",1)})),{...link(hb,dr),flow:go2(1.3,S.sc===2?"sun":"green",2)}],V:[[-260,-150,90],[280,150,0]]};
       }},
      {n:"모터 고장",k:"직접 해보기",h:"모터가 멈추면 날개 수가 갈라요",legend:"남은 모터의 추력 여유가 충분하다고 본 단순 예시예요.",
       b:`<p>4개 날개는 하나만 멈춰도 균형이 무너져요. 6개·8개는 <b>남은 모터로 비상 착륙</b>해요.</p>`,
       c:S=>{
         const n=[4,6,8][S.rot], share=S.mBad?Math.round(100/(n-1)):Math.round(100/n);
         return ctl(picks("날개 수","rot",["4개","6개","8개"],S.rot)+picks("모터 상태","mBad",["정상","1번 멈춤"],S.mBad))+`<p>${!S.mBad?`${n}개가 힘을 ${share}%씩 고르게 나눠 내요.`:n===4?"균형을 잃어 <b>추락 위험이 커요.</b>":`남은 ${n-1}개로 <b>비상 착륙</b>해요. 짐이 가벼워야 버텨요.`}</p>`;
       },
       r:`큰 촬영·산업 드론이 날개를 6개·8개 쓰는 큰 이유예요.`,
       scene:S=>{
         const n=[4,6,8][S.rot], crash=S.mBad&&n===4;
         const dr=part("flight4Drone","dr",-180,0,{z:crash?24:64,badM:S.mBad?0:-1,st:crash?"bad":S.mBad?"busy":"ok"});
         const bars=seq(n,i=>part("bar","m"+i,-20+i*(290/n),0,{w:Math.max(20,210/n),d:48,h:S.mBad&&i===0?6:S.mBad?Math.min(165,100/(n-1)*4.5):100/n*4.5,m:S.mBad&&i===0?"bad":crash?"sun":"acc",grow:1}));
         return {B:[dr,...bars],L:[above(dr,crash?"균형 상실!":S.mBad?"비상 착륙 가능":"정상 비행",{tone:crash?"bad":S.mBad?"sun":"ok"}),{id:"ml",x:120,y:45,z:0,dy:34,text:`모터 ${n}개 부담 분배`,tone:"mute"}],V:[[-240,-60,180],[290,90,0]]};
       }},
      {n:"점검표",k:"직접 해보기",h:"고장의 절반은 뜨기 전에 막아요",legend:EX,
       b:`<p>자동차 안전벨트를 매듯, 뜨기 전에 <b>점검표</b>를 하나씩 확인하면 공중에서 벌어질 큰 사고를 미리 막을 수 있어요.</p>`,
       c:S=>ctl(picks("놓친 항목 보기","ck",CHK.map(c=>c[0]),S.ck))+`<p>${CHK[S.ck][2]}</p>`,
       r:`숙련된 조종자일수록 기억에 의존하지 않고 꼭 같은 순서로 점검표를 훑어요.`,
       scene:S=>{
         const bad=CHK[S.ck][1];
         const dc=part("doc","ck",-220,0,{w:60,d:24,h:76,m:bad?"bad":"acc"});
         const dr=part("flight4Drone","dr",0,0,{z:bad?26:62,st:bad?"bad":"ok",badM:S.ck===1?0:-1});
         const out=S.ck===3?part("tower","ob",210,0,{w:74,d:68,h:106,st:"bad"}):part("safe","ob",210,0,{icon:bad?"x":"check",m:bad?"bad":"green"});
         return {B:[dc,dr,out],L:[under(dc,"비행 전 점검표"),above(dr,bad?"비행 중 사고 위험":"안전 출발",{tone:bad?"bad":"ok"}),under(out,CHK[S.ck][0],{tone:bad?"bad":"ok"})],W:[link(dc,dr),{...link(dr,out),tone:bad?"cut":"road",arrow:1}],V:[[-260,-70,130],[260,80,0]]};
       }},
      {n:"겹겹이 안전",k:"개념",h:"방패를 여러 겹으로 세워요",legend:EX,
       b:`<p>하나의 안전 장치도 실패할 수 있어요. 그래서 <b>예방 → 감지 → 자동 복귀 → 피해 줄이기</b>의 네 겹으로 방패를 세워요.</p>`,
       r:`사람 머리 위를 피하는 규칙까지 합쳐져야 마지막 겹의 방패가 완성돼요.`,
       scene:()=>{
         const p1=part("doc","l1",-270,0,{w:54,d:22,h:68,m:"acc"});
         const p2=part("monitor","l2",-90,0,{w:92,d:46,h:76,icon:"eye"});
         const p3=part("flight4Drone","l3",95,0,{z:24});
         const p4=part("safe","l4",270,0,{icon:"shield",m:"green"});
         return {B:[p1,p2,p3,p4],L:[under(p1,"1. 점검표"),above(p2,"2. 센서 감시",{tone:"sun"}),under(p3,"3. 자동 귀환"),above(p4,"4. 피해 줄이기",{tone:"ok"})],W:[link(p1,p2),link(p2,p3),link(p3,p4)],V:[[-310,-60,110],[320,80,0]]};
       }}
    ]
  };
})();

/* ───────── 6. AIRSPACE: 날려도 되는 곳 ───────── */
const AIRSPACE=(()=>{
  const AP=[
    ["공항 관제권 안","bad","비행기가 낮게 오르내려 허가 없이 날릴 수 없어요."],
    ["주변 제한 구역","warn","관할 기관의 사전 승인과 조건을 공식 안내에서 확인해야 해요."],
    ["허용 공원 공터","land","공식 지도에서 허용 구역임을 확인하고 현장 안전도 살펴요."]
  ];
  const LAY=[
    ["낮은 드론 층","ok","공식 지도에서 확인한 허용 고도 안에서만 날아요."],
    ["제한 높이 경계","busy","조종 앱에 최대 고도 제한을 미리 걸어 넘지 않게 해요."],
    ["유인 항공기 층","bad","비행기·헬기가 다니는 하늘이에요. 들어가면 매우 위험해요."]
  ];
  const VIS=[
    ["맑은 시야","ok","기체 방향과 주변 장애물이 눈으로 또렷이 보여요."],
    ["건물 뒤","bad","시야가 막혀 옆에서 오는 사람·새·전선을 못 봐요."],
    ["안개·밤하늘","bad","거리와 방향을 잃기 쉬워요. 야간 비행은 나라별 허가 기준을 확인해요."]
  ];
  const PURP=[
    ["취미 연습","항공청 공식 안내에서 무게 기준과 기본 안전 수칙을 먼저 확인해요."],
    ["무거운 기체","기체 등록, 조종 자격, 보험 기준을 공식 안내에서 확인해요."],
    ["구역 촬영","비행 승인과 별도로 촬영 허가가 필요한지 둘 다 확인해요."]
  ];
  const SPOTS=[
    {name:"A 공항 옆",kind:"ban",x:-210,y:-80,ok:0,note:"공항 근처 금지·제한 구역이에요. 공식 공역 지도에서 바로 걸러요."},
    {name:"B 축제 광장",kind:"ban",x:190,y:-80,ok:0,note:"사람이 모인 곳 위는 사고 위험이 커 날릴 수 없어요."},
    {name:"C 임시 행사 구역",kind:"warn",x:-190,y:95,ok:0,note:"평소엔 괜찮아도 임시 비행 제한 공지(항공고시보)가 뜰 수 있어요."},
    {name:"D 한적한 지정 공터",kind:"land",x:190,y:95,ok:1,note:"공식 지도·임시 공지·현장 사람과 날씨를 확인한 뒤 안전하게 날려요."}
  ];

  return {
    id:"airspace",title:"날려도 되는 곳",sub:"규칙과 기준은 나라마다 달라요. 뜨기 전에 확인하는 방법을 익혀요.",legend:"규칙과 수치는 나라·시기마다 달라요. 실제 비행 전 공식 안내를 꼭 확인해요.",key:"공역 비행 금지 구역 고도 제한 가시권 VLOS 등록 허가 안전 수칙",
    init:()=>({step:0,ap:0,ly:0,vs:0,pu:0,sp:3}),
    enter:()=>{},
    goals:[["사람 위와 공항 근처 피하기",1],["하늘 층과 눈으로 보는 거리",3],["등록·허가와 지도 확인 방법",5],["기록 남기기와 이웃 배려",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["사람 머리 위","비행 금지",1]];
      if(s===1) return [["고른 곳",AP[S.ap][0],0],["가능 여부",["금지","승인 확인","확인 후 가능"][S.ap],1]];
      if(s===2) return [["위치",LAY[S.ly][0],1],["규칙","나라·구역마다 다름",0]];
      if(s===3) return [["눈으로 보기",S.vs===0?"보여요":"안 보여요",1]];
      if(s===4) return [["확인할 곳","공식 항공 안내",1]];
      if(s===5) return [["고른 장소",SPOTS[S.sp].name,0],["결과",SPOTS[S.sp].ok?"확인 후 가능":"날리면 안 돼요",1]];
      return [["마무리","기록 + 배려",1]];
    },
    steps:[
      {n:"사람 위",k:"개념",h:"사람 머리 위로는 날리지 않아요",
       b:`<p>작은 드론도 떨어지면 크게 다칠 수 있고, 도는 날개도 날카로워요. 사람이 모인 곳과 도로 위를 피하고 <b>안전한 거리</b>를 둬요.</p>`,
       r:`사람과 떨어져야 하는 거리와 예외 기준은 나라마다 달라요. 공식 안전 수칙에서 기준을 확인해요.`,
       scene:()=>{
         const bn=part("flight4Pad","bn",-165,30,{kind:"ban",w:156,d:126,h:6});
         const cr=part("crowd","cr",-165,30,{w:136,d:106,n:9,z:6});
         const ok=part("flight4Pad","ok",175,15,{kind:"land",w:116,d:116,h:8});
         const dr=part("flight4Drone","dr",175,15,{z:66,st:"ok"});
         return {B:[bn,cr,ok,dr],L:[above(cr,"사람 위 비행 금지",{tone:"bad",dy:-32}),above(dr,"빈 공간에서 안전 비행",{tone:"ok"}),under(ok,"이착륙 구역")],W:[{p:[[-85,30,66],[125,15,66]],tone:"cut"}],V:[[-245,-60,125],[240,110,0]]};
       }},
      {n:"공항 근처",k:"직접 해보기",h:"비행기가 오르내리는 하늘은 비워 둬요",
       b:`<p>공항 주변은 큰 비행기가 낮게 날아요. 작은 드론과 부딪혀도 큰 사고로 이어져요. 위치에 따라 무엇을 확인해야 하는지 골라 보세요.</p>`,
       c:S=>ctl(picks("비행 위치","ap",AP.map(v=>v[0]),S.ap))+`<p>${AP[S.ap][2]}</p>`,
       r:`공항 반경과 승인 절차는 나라마다 달라요. 외우려 하지 말고, 매번 나라의 공식 공역 지도 앱으로 확인해요.`,
       scene:S=>{
         const tw=part("tower","ap",-230,0,{w:74,d:68,h:122,m:"navy"});
         const p0=part("flight4Pad","z0",-120,0,{kind:"ban",w:88,d:88,h:6});
         const p1=part("flight4Pad","z1",45,0,{kind:"warn",w:88,d:88,h:6,txt:"승인",fs:14});
         const p2=part("flight4Pad","z2",220,0,{kind:"land",w:92,d:92,h:8});
         const xs=[-120,45,220];
         const dr=part("flight4Drone","dr",xs[S.ap],0,{z:62,st:S.ap===0?"bad":S.ap===1?"busy":"ok"});
         return {B:[tw,p0,p1,p2,dr],L:[above(tw,"공항 관제탑",{tone:"mute"}),under(p0,"금지",{tone:"bad"}),under(p1,"제한·승인",{tone:"sun"}),under(p2,"허용 구역",{tone:"ok"})],V:[[-270,-80,150],[275,90,0]]};
       }},
      {n:"높이 제한",k:"직접 해보기",h:"하늘도 층을 나눠 써요",
       b:`<p>도로에 자전거 길과 고속도로가 있듯, 하늘도 드론이 쓰는 낮은 층과 유인 비행기가 쓰는 높은 층으로 나눠요. <b>제한 높이는 나라와 구역마다 달라요.</b></p>`,
       c:S=>ctl(picks("비행 높이 층","ly",LAY.map(v=>v[0]),S.ly))+`<p>${LAY[S.ly][2]}</p>`,
       r:`뜨기 전에 ① 공식 지도에서 그 구역의 허용 높이를 확인하고 ② 드론 앱에서 최대 고도 제한을 미리 설정해요.`,
       scene:S=>{
         const zs=[36,92,158], pd=part("flight4Pad","pd",-130,0,{kind:"land",w:96,d:96,h:8});
         const dr=part("flight4Drone","dr",-130,0,{z:zs[S.ly],st:LAY[S.ly][1]});
         const lim=part("pad","lim",140,0,{w:130,d:90,h:6,z:96,m:"sun"});
         const sf=part("safe","sf",140,0,{icon:"lock",m:S.ly===2?"bad":"acc"});
         return {B:[pd,sf,lim,dr],L:[above(dr,LAY[S.ly][0],{tone:S.ly===2?"bad":S.ly===1?"sun":"ok"}),above(lim,"구역별 제한 높이",{tone:"sun"}),under(sf,"앱에 고도 제한 설정")],W:[{p:[[-130,0,10],[-130,0,zs[S.ly]]],tone:S.ly===2?"bad thick":"acc"}],V:[[-190,-60,210],[220,90,0]]};
       }},
      {n:"눈으로 보기",k:"직접 해보기",h:"직접 눈으로 보이는 거리에서만 날려요",
       b:`<p>화면만 보면 시야가 좁아 옆에서 다가오는 장애물을 놓쳐요. 내 눈으로 기체를 직접 보며 조종하는 게 <b>가시권 비행</b>이에요.</p>`,
       c:S=>ctl(picks("드론 위치","vs",VIS.map(v=>v[0]),S.vs))+`<p>${VIS[S.vs][2]}</p>`,
       r:`눈에 안 보이는 거리나 야간 비행은 나라마다 까다로운 별도 허가와 장비 기준이 있는지 먼저 확인해야 해요.`,
       scene:S=>{
         const me=part("person","me",-240,20,{h:58,m:"acc"});
         const tw=S.vs===1?[part("tower","tw",-20,20,{w:76,d:70,h:118,m:"steel"})]:[];
         const dr=part("flight4Drone","dr",210,20,{z:S.vs===2?80:56,st:VIS[S.vs][1]});
         return {B:[me,...tw,dr],L:[under(me,"조종자"),above(dr,VIS[S.vs][0],{tone:S.vs===0?"ok":"bad"})],W:[{p:[[-220,20,48],[170,20,S.vs===2?88:68]],tone:S.vs===0?"acc thick":"cut"}],V:[[-270,-50,140],[260,90,0]]};
       }},
      {n:"등록과 허가",k:"직접 해보기",h:"등록·자격·승인을 확인해요",
       b:`<p>일정 무게나 용도 이상은 <b>등록과 자격</b>이 필요해요. 기준이 바뀌니 공식 안내로 확인해요.</p>`,
       c:S=>ctl(picks("비행 목적","pu",PURP.map(v=>v[0]),S.pu))+`<p>${PURP[S.pu][1]}</p>`,
       r:`① 항공청 안내 조회 → ② 등록·자격 확인 → ③ 승인 신청 순서로 해요.`,
       scene:S=>{
         const ph=part("phone","ph",-220,0,{icon:"globe",c:"var(--acc)"});
         const dc=part("doc","dc",-20,0,{w:60,d:24,h:76,m:S.pu===2?"sun":"white"});
         const sf=part("safe","sf",185,0,{icon:S.pu===0?"check":S.pu===1?"shield":"lock",m:"acc"});
         return {B:[ph,dc,sf],L:[under(ph,"1. 공식 안내 조회"),above(dc,["2. 기본 수칙","2. 등록·자격","2. 비행·촬영 승인"][S.pu],{tone:"sun"}),under(sf,"3. 확인 뒤 출발")],W:[{...link(ph,dc),arrow:1},{...link(dc,sf),arrow:1}],V:[[-260,-60,100],[240,80,0]]};
       }},
      {n:"지도에서 찾기",k:"직접 해보기",h:"공식 지도에서 날릴 곳을 골라 봐요",legend:"연습용 가상 지도예요. 실제 비행엔 나라별 공식 공역 지도를 쓰세요.",
       b:`<p>지도 위 네 곳 중 안전하게 날릴 수 있는 곳을 찾아보세요. 그림 속 장소를 직접 눌러도 돼요.</p>`,
       c:S=>ctl(picks("장소 고르기","sp",SPOTS.map(v=>v.name),S.sp))+`<p>${SPOTS[S.sp].note}</p>`,
       r:`공식 지도에 더해 그날의 임시 비행 제한 공지(행사·산불 진화 등)와 바람·날씨까지 확인하면 완벽해요.`,
       scene:S=>{
         const pads=SPOTS.map((sp,i)=>part("flight4Pad","sp"+i,sp.x,sp.y,{kind:sp.kind,w:96,d:96,h:8,txt:sp.kind==="ban"?undefined:sp.name.slice(0,1),hit:["sp",i]}));
         const tw=part("tower","tw",-305,-115,{w:52,d:48,h:82,m:"navy"});
         const cr=part("crowd","cr",290,-110,{w:84,d:70,n:6});
         const curSp=SPOTS[S.sp], dr=part("flight4Drone","dr",curSp.x,curSp.y,{z:64,st:curSp.ok?"ok":"bad"});
         return {B:[tw,cr,...pads,dr],L:SPOTS.map((sp,i)=>i<2?above(pads[i],sp.name,{tone:i===S.sp?(sp.ok?"ok":"bad"):"mute",z:110,dy:-22}):under(pads[i],sp.name,{tone:i===S.sp?(sp.ok?"ok":"bad"):"mute",dy:48})),V:[[-330,-150,150],[340,165,0]]};
       }},
      {n:"기록과 예의",k:"개념",h:"비행 기록을 남기고 이웃을 배려해요",
       b:`<p>날짜·장소·배터리 상태·이상 여부를 <b>비행 기록</b>으로 남기면 부품 노화를 미리 알아챌 수 있어요. 남의 창문을 찍지 않고 소음도 배려해요.</p>`,
       r:`야생동물 서식지나 이른 아침·늦은 밤에는 비행을 삼가고, 떠나기 전 이착륙 자리를 깨끗이 정리해요.`,
       scene:()=>{
         const dc=part("doc","log",-210,0,{w:58,d:24,h:74,m:"sun"});
         const pd=part("flight4Pad","pd",0,0,{kind:"land",w:104,d:104,h:8});
         const dr=part("flight4Drone","dr",0,0,{z:8,st:"off"});
         const me=part("person","me",210,0,{h:56,m:"green"});
         return {B:[dc,pd,dr,me],L:[under(dc,"비행 기록"),above(dr,"정리·점검 완료",{tone:"ok"}),under(me,"이웃과 자연 배려")],W:[link(dc,dr),link(dr,me)],V:[[-260,-70,100],[260,80,0]]};
       }}
    ]
  };
})();
