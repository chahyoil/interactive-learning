"use strict";
/* ═════════ 1장: 말을 갈아타며 이어 가는 길 ═════════
   새 부품: courier1Post(역참 건물), courier1Rider(말과 전령·수레·도보), courier1Pass(패자·마패·봉인 문서통) */
{
  const HORSE_OK=["#c98c5b","#9c6236","#754522"];

  ART.courier1Post=(w,d,h,o)=>{
    const m=mat(o,"acc"), st=o.st||"ok", kind=o.kind||0, off=st==="off";
    const wall=off?MAT.off:kind===2?MAT.white:MAT.card, baseM=off?MAT.off:MAT.steel;
    let s="";
    if(kind===1){
      // 몽골 초원 역참(게르와 깃발)
      s+=cube(0,0,0,w,d,7,off?MAT.off:MAT.card);
      const cx=w*.44, cy=d*.54, r=Math.min(w,d)*.33, bh=h*.42;
      s+=cyl(cx,cy,7,r,bh,off?MAT.off:MAT.white);
      const [ax,ay]=P(cx,cy,h*.90), [bx,by]=P(cx,cy,7+bh), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1);
      s+=`<path d="M${q(bx-rx)} ${q(by)}L${q(ax)} ${q(ay)}L${q(bx+rx)} ${q(by)}A${q(rx)} ${q(ry)} 0 0 1 ${q(bx-rx)} ${q(by)}Z" style="fill:${m[0]}"/>`;
      s+=`<path class="n" d="M${q(bx+rx*.1)} ${q(by+ry*.98)}L${q(ax)} ${q(ay)}L${q(bx+rx)} ${q(by)}A${q(rx)} ${q(ry)} 0 0 1 ${q(bx+rx*.1)} ${q(by+ry*.98)}Z" style="fill:${m[2]};opacity:.45"/>`;
      s+=disc(cx,cy,h*.87,r*.22,m[1]);
      s+=onF(cx-r*.22,8,r*.44,bh*.62,cy+r*.82,off?"#7b8490":"#6b4423",'class="k"');
      s+=line([[w*.86,d*.24,7],[w*.86,d*.24,h*.96]],"var(--outline)",2.2);
      s+=pg([[w*.86,d*.24,h*.95],[w*.86,d*.24,h*.70],[w*.99,d*.08,h*.82]],m[1]);
    }else{
      // 페르시아·로마 석조/기와 역참(0) 또는 중국·조선 기와지붕 역참(2)
      s+=cube(0,0,0,w,d,8,baseM);
      const bx=w*.08, by=d*.12, bw=w*.84, bd=d*.74, bh=h*.46, ze=8+bh, zr=h*.95;
      s+=cube(bx,by,8,bw,bd,bh,wall);
      s+=onF(bx+bw*.36,8,bw*.28,bh*.68,by+bd,off?"#7b8490":"#5c3d24",'class="k"');
      s+=onF(bx+bw*.10,8+bh*.32,bw*.18,bh*.32,by+bd,off?"#909aa6":"#ffe3a1",'class="k"');
      s+=onF(bx+bw*.72,8+bh*.32,bw*.18,bh*.32,by+bd,off?"#909aa6":"#ffe3a1",'class="k"');
      s+=onR(by+bd*.26,8+bh*.28,bd*.46,bh*.36,bx+bw,off?"#858f9c":"#3a4a63",'class="k"');
      if(kind===2) for(const k of [.02,.31,.65,.92]) s+=onF(bx+bw*k,8,bw*.06,bh,by+bd,off?"#858f9c":"#7c4a2d",NOL);
      const rx0=w*.01, rx1=w*.99, ry0=d*.04, ry1=d*.94, rym=(ry0+ry1)/2;
      if(kind===2){
        const rg0=w*.18, rg1=w*.82;
        s+=pg([[rx0,ry0,ze],[rx1,ry0,ze],[rg1,rym,zr],[rg0,rym,zr]],m[0]);
        s+=pg([[rg0,rym,zr],[rg1,rym,zr],[rx1,ry1,ze],[rx0,ry1,ze]],m[1]);
        s+=pg([[rg1,rym,zr],[rx1,ry0,ze],[rx1,ry1,ze]],m[2]);
        s+=line([[rg0,rym,zr],[rg1,rym,zr]],"rgba(255,255,255,.75)",2);
      }else{
        s+=pg([[rx0,ry0,ze],[rx1,ry0,ze],[rx1,rym,zr],[rx0,rym,zr]],m[0]);
        s+=pg([[rx0,rym,zr],[rx1,rym,zr],[rx1,ry1,ze],[rx0,ry1,ze]],m[1]);
        s+=pg([[rx1,ry0,ze],[rx1,ry1,ze],[rx1,rym,zr]],wall[2]);
        s+=line([[rx1,ry0,ze],[rx1,rym,zr],[rx1,ry1,ze]],m[2],2.6);
      }
      if(o.flag){
        s+=line([[w*.14,d*.88,ze],[w*.14,d*.88,h*1.08]],"var(--outline)",2);
        s+=pg([[w*.14,d*.88,h*1.07],[w*.14,d*.88,h*.88],[w*.34,d*.88,h*.97]],"var(--sun)");
      }
    }
    const hn=Math.min(4,o.horses||0);
    for(let i=0;i<hn;i++){
      const hx=w*(.16+i*.22);
      s+=cube(hx,d*.89,8,w*.12,d*.10,h*.14,HORSE_OK);
    }
    if(o.tag) s+=word(o.tag,"F",w*.5,d*.92,h*.72,o.fs||13,"#fff");
    if(st==="busy"){ const [a,b]=P(w*.5,d*.9,h*.92); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5" style="fill:${LED.busy}"/>`; }
    if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.6,34,"#ff6b57",4);
    return s;
  };
  SIZE.courier1Post=[88,76,82];

  ART.courier1Rider=(w,d,h,o)=>{
    const st=o.st||"ok", off=st==="off", cm=mat(o,"sun"), hm=off?MAT.off:st==="bad"?MAT.bad:HORSE_OK;
    if(o.foot){
      let s=man(w*.46,d*.5,0,h*.84,off?"off":(o.m||"acc"));
      s+=line([[w*.68,d*.58,0],[w*.58,d*.58,h*.70]],"#6b4423",2.4);
      s+=cube(w*.22,d*.36,h*.28,w*.18,d*.26,h*.20,MAT.sun);
      return s;
    }
    let s="", hx=w*.04, hw=w*.92;
    if(o.cart){
      hx=w*.46; hw=w*.52;
      const [wa,wb]=P(w*.22,d*.18,h*.18), [fa,fb]=P(w*.22,d*.84,h*.18), q=v=>v.toFixed(1);
      s+=`<ellipse cx="${q(wa)}" cy="${q(wb)}" rx="10" ry="12" style="fill:#6b4423"/>`;
      s+=cube(w*.04,d*.20,h*.16,w*.36,d*.60,h*.36,off?MAT.off:MAT.card);
      s+=cube(w*.08,d*.26,h*.52,w*.26,d*.46,h*.14,cm);
      s+=`<ellipse cx="${q(fa)}" cy="${q(fb)}" rx="10" ry="12" style="fill:#754522"/><circle cx="${q(fa)}" cy="${q(fb)}" r="3.5" style="fill:#d6b27b"/>`;
      s+=line([[w*.40,d*.34,h*.32],[hx+hw*.24,d*.34,h*.36]],"#6b4423",2.3);
      s+=line([[w*.40,d*.66,h*.32],[hx+hw*.24,d*.66,h*.36]],"#6b4423",2.3);
    }
    s+=disc(hx+hw*.48,d*.52,1,hw*.34,"rgba(20,30,50,.18)",NOL);
    s+=cube(hx+hw*.16,d*.30,0,hw*.10,d*.12,h*.28,hm);
    s+=cube(hx+hw*.56,d*.30,0,hw*.10,d*.12,h*.28,hm);
    s+=line([[hx+hw*.14,d*.50,h*.48],[hx+hw*.02,d*.50,h*.22]],off?"#7b8490":"#4a2c15",3);
    s+=cube(hx+hw*.14,d*.30,h*.26,hw*.54,d*.40,h*.26,hm);
    s+=cube(hx+hw*.16,d*.56,0,hw*.10,d*.12,h*.28,hm);
    s+=cube(hx+hw*.56,d*.56,0,hw*.10,d*.12,h*.28,hm);
    s+=cube(hx+hw*.28,d*.28,h*.50,hw*.26,d*.44,h*.06,cm);
    s+=cube(hx+hw*.58,d*.35,h*.46,hw*.16,d*.30,h*.26,hm);
    s+=cube(hx+hw*.68,d*.36,h*.62,hw*.26,d*.28,h*.16,hm);
    s+=onF(hx+hw*.56,h*.52,hw*.06,h*.22,d*.65,off?"#7b8490":"#4a2c15",NOL);
    if(o.pouch) s+=cube(hx+hw*.16,d*.36,h*.52,hw*.13,d*.28,h*.14,MAT.sun);
    if(o.rider!==0) s+=man(hx+hw*.41,d*.50,h*.54,h*.46,off?"off":(o.m||"acc"));
    if(o.bell){
      const [a,b]=P(hx+hw*.76,d*.50,h*.46), q=v=>v.toFixed(1);
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="5.5" style="fill:var(--sun)"/>`;
      s+=`<path class="i" d="M${q(a+9)} ${q(b-5)}a7 7 0 0 1 0 10M${q(a+13)} ${q(b-8)}a11 11 0 0 1 0 16" style="fill:none;stroke:var(--sun-d);stroke-width:2"/>`;
    }
    if(st==="bad") s+=ico("x","S",hx+hw*.48,d*.5,h*.62,30,"#ff6b57",4);
    return s;
  };
  SIZE.courier1Rider=[76,48,66];

  ART.courier1Pass=(w,d,h,o)=>{
    const m=mat(o,"sun"), kind=o.kind||"paiza", q=v=>v.toFixed(1);
    let s="";
    if(kind==="tube"){
      const r=Math.min(w,d)*.44;
      s+=cyl(w/2,d/2,0,r,h*.74,o.m?m:MAT.card);
      s+=cyl(w/2,d/2,h*.72,r*1.06,h*.20,o.sealed?MAT.acc:MAT.bad);
      const [sx,sy]=P(w*.5,d*.88,h*.72);
      s+=`<circle cx="${q(sx)}" cy="${q(sy)}" r="10.5" style="fill:${o.sealed?"#c83c2b":"#7b8490"}"/>`;
      s+=o.sealed
        ?`<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="6" style="fill:#f8d493"/>`
        :`<path class="i" d="M${q(sx-7)} ${q(sy-6)}L${q(sx+1)} ${q(sy)}L${q(sx-2)} ${q(sy+3)}L${q(sx+7)} ${q(sy+7)}" style="fill:none;stroke:#fff;stroke-width:2.4"/>`;
      if(o.tag) s+=word(o.tag,"S",w*.5,d*.88,h*.36,13,"#23211d");
    }else if(kind==="mapae"){
      const [ax,ay]=P(w*.5,d*.5,h*.44), r=Math.min(w,h)*.40;
      s+=line([[w*.5,d*.5,h*.82],[w*.5,d*.5,h*.99]],"#b4412f",3);
      s+=`<circle cx="${q(ax+4)}" cy="${q(ay+2)}" r="${q(r)}" style="fill:${m[2]}"/>`;
      s+=`<circle cx="${q(ax)}" cy="${q(ay)}" r="${q(r)}" style="fill:${m[1]}"/>`;
      s+=`<circle cx="${q(ax)}" cy="${q(ay)}" r="${q(r*.82)}" style="fill:${m[0]}"/>`;
      const hn=Math.max(1,Math.min(5,o.horses||3));
      const pos={1:[[0,0]],2:[[-.34,0],[.34,0]],3:[[-.36,.22],[0,-.28],[.36,.22]],4:[[-.32,-.26],[.32,-.26],[-.32,.26],[.32,.26]],5:[[-.36,-.28],[.36,-.28],[0,0],[-.36,.28],[.36,.28]]}[hn];
      for(const [px,py] of pos){
        s+=`<circle cx="${q(ax+px*r)}" cy="${q(ay+py*r)}" r="${q(r*.16)}" style="fill:#4a2c15"/>`;
      }
      if(o.tag) s+=word(o.tag,"S",w*.5,d*.5,h*.12,13,"#23211d");
    }else{
      s+=line([[w*.5,d*.5,h*.86],[w*.5,d*.5,h*.99]],"#b4412f",3);
      s+=cube(w*.10,d*.28,0,w*.80,d*.44,h*.86,m);
      s+=onF(w*.18,h*.08,w*.64,h*.70,d*.72,"rgba(255,255,255,.22)",'class="k"');
      const [hx,hy]=P(w*.5,d*.72,h*.77);
      s+=`<circle cx="${q(hx)}" cy="${q(hy)}" r="3.2" style="fill:#23211d"/>`;
      const b=o.badge||"shield", ic=b==="tiger"?"crown":b==="hawk"?"star":b==="wood"?"doc":"shield";
      s+=ico(ic,"F",w*.5,d*.72,h*.50,w*.46,"#23211d",2.2);
      if(o.tag) s+=word(o.tag,"F",w*.5,d*.72,h*.22,13,"#23211d");
    }
    if(o.bad) s+=ico("x","S",w*.5,d*.5,h*.48,34,"#ff6b57",4.2);
    return s;
  };
  SIZE.courier1Pass=[62,28,86];
}

/* ═════════ 1. 페르시아 왕의 길 ═════════ */
const ROYALROAD=(()=>{
  const ST=["수사(수도)","1역","2역","3역","사르디스"];
  const POS=[[-270,-20],[-135,35],[0,-25],[135,35],[270,-20]];
  const RSPEED=[200,280,350], WSPEED=[25,30], HPER=[2,4,6];
  const WTH=[["맑은 평지",1],["비·진흙길",0.75],["산길·겨울",0.6]];
  const REC=[
    ["헤로도토스 기록 (7~9일)",300,"최고급 긴급 릴레이 기준이거나 왕의 위엄을 강조한 과장일 수 있어요."],
    ["빠른 공식 전달 (12~15일)",185,"길 상태와 밤 이동 제한을 고려한 현실적인 빠른 전달 예시예요."],
    ["보통 관료 이동 (25~30일)",90,"밤에는 역에서 쉬고 낮에만 이동하면 한 달 가까이 걸려요."]
  ];
  const days=(dist,spd)=>Math.ceil(dist/spd);
  return {
    id:"royal-road",title:"페르시아 왕의 길",sub:"넓은 제국에서 왕의 명령을 며칠 만에 끝까지 보냈을까요?",
    legend:"길이, 역 수, 하루 거리는 설명을 위해 만든 예시 값이에요.",
    key:"페르시아 왕의 길 헤로도토스 수사 사르디스 역참 이어달리기",
    init:()=>({step:0,hop:0,dist:2500,ws:0,rs:1,gap:25,hp:1,spd:260,wth:0,rec:0}),
    enter:S=>{ S.hop=0; },
    acts:{
      stepHop:S=>{ S.hop=(S.hop+1)%5; },
      runHop:S=>{ if(S.hop>=4) S.hop=0; S.hop++; if(S.hop>=4) return false; }
    },
    goals:[
      ["넓은 나라에서 소식이 늦는 이유",0],
      ["역마다 말을 갈아타는 왕의 길",1],
      ["걷기와 말 이어 타기 비교",2],
      ["역 간격과 필요한 말·사람 수",3],
      ["날씨에 따른 도착 시간 계산",4],
      ["옛 기록의 과장 살펴보기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["예시 거리","2,500km",0],["걸어서 가면","약 90일",1]];
      if(s===1) return [["현재 위치",ST[S.hop],1],["말 교체",S.hop+"번",0]];
      if(s===2) return [["도보",days(S.dist,WSPEED[S.ws])+"일",0],["말 이어 타기",days(S.dist,RSPEED[S.rs])+"일",1]];
      if(s===3){ const stn=Math.ceil(2500/S.gap); return [["필요한 역",stn+"곳",0],["필요한 말",num(stn*HPER[S.hp])+"마리",1]]; }
      if(s===4){ const eff=Math.round(S.spd*WTH[S.wth][1]); return [["실제 하루 거리",eff+"km",0],["도착까지",days(2500,eff)+"일",1]]; }
      if(s===5) return [["핵심 원리","새 말·새 사람 교체",1]];
      return [["하루 예시 거리",REC[S.rec][1]+"km",0],["2,500km 걸리는 날",days(2500,REC[S.rec][1])+"일",1]];
    },
    steps:[
      {n:"넓은 나라",k:"개념",h:"나라가 커지면 소식이 너무 늦어요",
       b:`<p>기원전 5세기 페르시아 제국은 아주 넓었어요. 수도 수사에서 서쪽 도시 사르디스까지 예시 거리 <b>2,500km</b>를 걸어가면 석 달 가까이 걸렸어요.</p><p>반란이나 재난 소식이 석 달 뒤에 닿으면 이미 늦어요. 그래서 왕은 소식만 빠르게 잇는 길을 만들었어요.</p>`,
       scene:()=>{
         const a=part("courier1Post","p0",-250,0,{m:"acc",flag:1}), b=part("courier1Post","p4",250,0,{m:"navy"});
         const r=part("courier1Rider","walk",-60,0,{foot:1,m:"bad"});
         return {B:[a,r,b],L:[under(a,"수사 (수도)"),above(r,"걸어서 약 90일",{tone:"bad"}),under(b,"사르디스")],W:[link(a,r),link(r,b)]};
       }},
      {n:"왕의 길",k:"직접 해보기",h:"역마다 새 말로 갈아타며 이어 가요",
       b:`<p>그리스 역사가 헤로도토스는 <b>왕의 길</b>에 역 111곳을 두고 말을 갈아타며 소식을 이었다고 적었어요. 아래에서 소식을 한 칸씩 보내 보세요.</p>`,
       c:S=>ctl(playBtn("runHop","소식 이어 보내기",650)+act("stepHop","한 역씩 넘기기",1))+`<p>${S.hop===0?"수도 수사에서 급한 명령이 출발을 기다려요.":S.hop<4?`${ST[S.hop]}에 닿아 <b>새 말로 갈아탔어요.</b> 지친 말은 여기서 쉬어요.`:"사르디스에 도착했어요! 말 한 마리가 아니라 여러 역이 이어 달렸어요."}</p>`,
       r:`길 자체를 닦고 다리를 놓은 이야기는 ‘옛날 길찾기(wayfind)’와 ‘제국의 큰 공사(megaworks)’에서 더 볼 수 있어요.`,
       scene:S=>{
         const ps=POS.map(([x,y],i)=>part("courier1Post","st"+i,x,y,{w:74,d:64,h:70,m:i<S.hop?"green":i===S.hop?"sun":"acc",horses:i===S.hop?1:2}));
         const [rx,ry]=POS[S.hop], rd=part("courier1Rider","rd",rx,ry-56,{w:68,d:42,h:58,m:"sun",pouch:1});
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),tone:i<S.hop?"sun":"road",flow:i===S.hop-1?go2(1.2,"sun",2):null}));
         const L=[...ps.map((b,i)=>under(b,ST[i],{tone:i===S.hop?"sun":"mute"})),above(rd,S.hop===4?"도착!":"소식 전달 중",{tone:S.hop===4?"ok":"sun"})];
         return {B:[...ps,rd],L,W,V:[[-290,-90,90],[290,90,90]]};
       }},
      {n:"걷기 vs 말",k:"직접 해보기",h:"걸어가는 날과 말 이어 타는 날 비교",legend:SIM+" (거리·속도는 예시 값)",
       b:`<p>같은 길이라도 한 사람이 걸어갈 때와 역마다 말을 갈아탈 때는 며칠이나 차이 날까요? 거리와 하루 이동 거리를 바꿔 보세요.</p>`,
       c:S=>{
         const wd=days(S.dist,WSPEED[S.ws]), rd=days(S.dist,RSPEED[S.rs]), ratio=(wd/rd).toFixed(1);
         return ctl(range("전체 거리 (예시)","dist",S.dist,500,3000,250,num(S.dist)+"km","500km","3,000km")+picks("하루 말 이어 타기","rs",RSPEED.map(v=>v+"km"),S.rs))+`<p>걸으면 <b>${wd}일</b>(하루 ${WSPEED[S.ws]}km), 말을 갈아타면 <b>${rd}일</b>이에요. 약 <b>${ratio}배</b> 빨라져요.</p>`;
       },
       scene:S=>{
         const wd=days(S.dist,WSPEED[S.ws]), rd=days(S.dist,RSPEED[S.rs]), u=175/Math.max(wd,120);
         const wR=part("courier1Rider","w",-190,65,{foot:1,m:"bad"}), hR=part("courier1Rider","h",190,65,{m:"acc",pouch:1});
         const b1=part("bar","b1",-190,-60,{w:76,d:64,h:Math.max(10,wd*u),m:"bad",grow:1});
         const b2=part("bar","b2",190,-60,{w:76,d:64,h:Math.max(10,rd*u),m:"acc",grow:1});
         return {B:[b1,b2,wR,hR],L:[above(b1,`걷기 ${wd}일`,{tone:"bad"}),above(b2,`말 릴레이 ${rd}일`,{tone:"ok"}),under(wR,"도보"),under(hR,"말 갈아타기")],V:[[0,-60,185]]};
       }},
      {n:"역의 구조",k:"직접 해보기",h:"역 간격이 좁을수록 말과 사람이 늘어요",legend:SIM+" (2,500km 예시 길 기준)",
       b:`<p>역 사이가 가까우면 말은 덜 지쳐요. 하지만 세워야 할 역과 대기할 말, 역지기가 크게 늘어나요.</p>`,
       c:S=>{
         const stn=Math.ceil(2500/S.gap), hs=stn*HPER[S.hp], men=stn*2;
         return ctl(range("역 간격 (예시)","gap",S.gap,20,60,5,S.gap+"km","촘촘히","듬성듬성")+picks("역마다 대기하는 말","hp",HPER.map(v=>v+"마리"),S.hp))+`<p>역 <b>${stn}곳</b>에 말 <b>${num(hs)}마리</b>, 역지기 최소 <b>${num(men)}명</b>이 필요해요. ${S.gap<=25?"말은 싱싱하지만 유지 부담이 아주 커요.":"역 수는 줄지만 말 한 마리가 뛰는 거리가 길어져요."}</p>`;
       },
       scene:S=>{
         const stn=Math.ceil(2500/S.gap), hs=stn*HPER[S.hp];
         const p=part("courier1Post","p",-190,0,{w:96,d:82,h:88,m:"acc",horses:Math.min(4,HPER[S.hp])});
         const b1=part("bar","b1",30,0,{w:68,d:60,h:Math.max(12,stn*1.3),m:"sun",grow:1});
         const b2=part("bar","b2",210,0,{w:68,d:60,h:Math.max(12,hs*0.24),m:"violet",grow:1});
         return {B:[p,b1,b2],L:[under(p,`역 ${stn}곳`),above(b1,`역 ${stn}곳`,{tone:"sun"}),above(b2,`말 ${num(hs)}마리`)],V:[[210,0,190]]};
       }},
      {n:"도착 시간",k:"직접 해보기",h:"날씨와 길 상태에 따라 시간이 달라져요",legend:SIM+" (2,500km 예시 값)",
       b:`<p>아무리 역을 잘 둬도 비가 오거나 겨울 산길이 얼면 속도가 뚝 떨어져요. 하루 목표 거리와 날씨를 바꿔 보세요.</p>`,
       c:S=>{
         const eff=Math.round(S.spd*WTH[S.wth][1]), d=days(2500,eff);
         return ctl(range("평소 하루 거리","spd",S.spd,150,350,25,S.spd+"km","느리게","빠르게")+picks("길과 날씨","wth",WTH.map(w=>w[0]),S.wth))+`<p>실제 하루 거리는 <b>${eff}km</b>, 2,500km 도착까지 <b>${d}일</b> 걸려요. ${S.wth===0?"맑은 길에서는 계획대로 닿아요.":"날씨가 나쁘면 예정보다 며칠 더 잡아야 해요."}</p>`;
       },
       scene:S=>{
         const eff=Math.round(S.spd*WTH[S.wth][1]), d=days(2500,eff), dur=Math.max(0.8,3.2-eff/140);
         const a=part("courier1Post","a",-250,0,{m:"acc"}), b=part("courier1Post","b",250,0,{m:S.wth===2?"navy":"green"});
         const ck=part("clock","ck",0,-120,{t:Math.min(.95,d/30),st:d>15?"bad":"ok"});
         const rd=part("courier1Rider","r",0,30,{m:S.wth===2?"bad":"sun",pouch:1});
         return {B:[a,ck,rd,b],L:[under(a,"출발"),above(ck,`${d}일 걸림`,{tone:d>15?"bad":"sun"}),under(b,"도착")],W:[{...link(a,b),flow:go2(dur,S.wth===2?"bad":"sun",3)}]};
       }},
      {n:"이어진 길",k:"개념",h:"뒤의 큰 나라들도 같은 원리를 썼어요",
       b:`<p>말 한 마리를 끝까지 몰지 않고 <b>역마다 새 말로 바꾸는 원리</b>는 로마, 중국, 몽골, 조선까지 이어졌어요.</p><p>나라마다 건물 모양과 규칙은 달랐지만, 속도를 얻는 비결은 모두 같았어요.</p>`,
       scene:()=>{
         const xs=[-255,-85,85,255], ks=[0,0,1,2], ms=["acc","sun","teal","violet"], nm=["페르시아","로마","몽골","중국·조선"];
         const B=xs.map((x,i)=>part("courier1Post","e"+i,x,0,{w:74,d:64,h:72,kind:ks[i],m:ms[i]}));
         const W=B.slice(1).map((b,i)=>({...link(B[i],b),flow:go2(1.5,"sun",1)}));
         return {B,L:B.map((b,i)=>(i%2?above:under)(b,nm[i],{tone:i===0?"sun":"mute"})),W};
       }},
      {n:"기록 읽기",k:"직접 해보기",h:"옛 기록의 속도는 과장일 수도 있어요",
       b:`<p>헤로도토스는 “눈도 비도 더위도 밤도 전령을 막지 못한다”고 썼지만, 실제 평균 속도는 기록보다 느렸을 가능성이 커요.</p>`,
       c:S=>ctl(picks("어떤 기준으로 볼까요?","rec",REC.map(r=>r[0]),S.rec))+`<p>하루 <b>${REC[S.rec][1]}km</b> 예시라면 <b>${days(2500,REC[S.rec][1])}일</b>이에요. ${REC[S.rec][2]}</p>`,
       r:`옛 문헌은 가장 빨랐던 비상 기록을 남기거나 왕의 힘을 과장할 때가 있어요. 그래서 이 앱의 수치는 모두 예시 값으로 봐요.`,
       scene:S=>{
         const v=REC.map(r=>days(2500,r[1])), B=chart(v,{sp:190,w:84,d:74,unit:5.4,id:"rc",tone:i=>i===S.rec?"sun":i===0?"acc":"navy"});
         const nm=["기록 기준","빠른 전달","보통 이동"];
         return {B,L:B.map((b,i)=>(i===1?under:above)(b,`${nm[i]} ${v[i]}일`,{tone:i===S.rec?"sun":"mute"})),V:[[0,0,175]]};
       }}
    ]
  };
})();

/* ═════════ 2. 로마의 공공 우편 ═════════ */
const CURSUS=(()=>{
  const WHO=[
    ["황제의 급사","허가증(디플로마) 있음",1,"공식 허가증이 있으니 바로 새 말을 내어 줘요."],
    ["지방 총독","기한 남은 허가증 있음",1,"공무로 이동 중이고 기한이 남아 있어 이용할 수 있어요."],
    ["부유한 상인","허가증 없음",0,"돈을 낸다고 해도 개인 장사에는 공공 우편을 쓸 수 없어요."],
    ["전직 관리","기한 지난 허가증",0,"기한이 지난 허가증은 무효예요. 함부로 말을 빌려주면 처벌받아요."]
  ];
  const MODES=[["긴급 말 릴레이",150,"acc"],["보통 말 이동",75,"sun"],["짐 수레",40,"card"],["걸어서 이동",25,"bad"]];
  const ST_T=["말 교체역(무타티오)","숙소·수레역(만시오)","말 교체역(무타티오)","숙소·수레역(만시오)"];
  const ST_X=[-255,-85,85,255];
  const days=(d,v)=>Math.ceil(d/v);
  return {
    id:"cursus-publicus",title:"로마의 공공 우편",sub:"황제의 명령과 세금 보고를 나르던 로마의 역참 제도예요.",
    legend:"거리, 하루 속도, 마을 부담은 설명을 위한 예시 값이에요.",
    key:"로마 공공 우편 쿠르수스 푸블리쿠스 만시오 무타티오 디플로마 허가증",
    init:()=>({step:0,hop:0,veh:0,who:0,dist:900,mode:0,hs:20,vis:60,abuse:20,aid:0}),
    enter:S=>{ S.hop=0; },
    acts:{
      stepC:S=>{ S.hop=(S.hop+1)%4; },
      playC:S=>{ if(S.hop>=3) S.hop=0; S.hop++; if(S.hop>=3) return false; }
    },
    goals:[
      ["쿠르수스 푸블리쿠스의 목적",0],
      ["말 교체역과 숙소역의 차이",1],
      ["허가증(디플로마)으로 이용자 가리기",2],
      ["말과 수레의 하루 이동 거리",3],
      ["마을이 떠안은 비용과 부담",4],
      ["남용이 불러온 불만과 문제",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["운영 주체","로마 제국",0],["용도","황제 공문·세금 보고",1]];
      if(s===1) return [["현재 역",S.hop%2?"만시오(숙소·수레)":"무타티오(말 교체)",1],["탈것",S.veh?"짐 수레":"급한 말",0]];
      if(s===2) return [["판정",WHO[S.who][2]?"이용 가능":"이용 불가",1]];
      if(s===3) return [["하루 거리",MODES[S.mode][1]+"km",0],["도착까지",days(S.dist,MODES[S.mode][1])+"일",1]];
      if(s===4){ const grain=S.hs*4+Math.round(S.vis*0.5); return [["한 달 곡식 부담",grain+"자루(예시)",1],["대기 말",S.hs+"마리",0]]; }
      if(s===5) return [["공공 우편","국가 일만",0],["개인 편지","상인·지인 편",1]];
      const need=Math.round(20*(1+S.abuse/100)), cap=S.aid?28:22;
      return [["필요한 말",need+"마리",1],["감당 한도",cap+"마리",0]];
    },
    steps:[
      {n:"공공 우편",k:"개념",h:"황제의 소식을 나르는 쿠르수스 푸블리쿠스",
       b:`<p>로마 황제 아우구스투스는 넓은 제국을 다스리려고 <b>쿠르수스 푸블리쿠스</b>를 정비했어요. 도로마다 역을 두고 명령서와 세금 보고서를 날랐어요.</p><p>이름은 ‘공공’이지만 시민 누구나 쓰는 우체국이 아니라 나라 일을 위한 길이었어요.</p>`,
       r:`로마가 돌길을 깔고 다리를 놓은 이야기는 ‘제국의 큰 공사(megaworks)’와 ‘옛날 길찾기(wayfind)’에서 더 볼 수 있어요.`,
       scene:()=>{
         const rm=part("tower","rm",-240,0,{w:92,d:84,h:122,m:"acc",icon:"crown"});
         const ps=[-1,0,1].map(i=>part("courier1Post","p"+i,170,i*145,{w:76,d:66,h:72,m:["sun","green","teal"][i+1]}));
         const nm=["갈리아","이집트","변방"];
         return {B:[rm,...ps],L:[under(rm,"로마 (수도)"),...ps.map((b,i)=>above(b,nm[i],{tone:"mute"}))],W:ps.map(b=>({...link(rm,b,{at:-60}),flow:go2(1.6,"sun",2)}))};
       }},
      {n:"역과 수레",k:"직접 해보기",h:"말만 바꾸는 역과 자고 가는 역을 번갈아 둬요",
       b:`<p>로마 길에는 말만 갈아타는 작은 역 <b>무타티오</b>(약 15km 예시)와 잠자리·수레를 갖춘 큰 역 <b>만시오</b>(약 40km 예시)가 있었어요.</p>`,
       c:S=>ctl(picks("무엇을 탈까요?","veh",["급한 말","짐 수레"],S.veh)+GAP+playBtn("playC","길 따라 가기",650)+act("stepC","한 역씩 이동",1))+`<p>지금은 <b>${ST_T[S.hop]}</b>이에요. ${S.veh?"무거운 세금 물품이나 관료는 수레를 타고 만시오에서 쉬었어요.":"급한 편지는 무타티오마다 새 말로 갈아타며 쉬지 않고 달렸어요."}</p>`,
       scene:S=>{
         const ps=ST_X.map((x,i)=>part("courier1Post","cp"+i,x,0,{w:i%2?86:68,d:i%2?74:58,h:i%2?82:62,m:i===S.hop?"sun":i%2?"acc":"card",horses:i%2?3:2}));
         const rd=part("courier1Rider","cr",ST_X[S.hop],-68,{w:S.veh?96:72,d:46,h:60,cart:S.veh,m:S.veh?"card":"acc",pouch:1});
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),tone:i<S.hop?"sun":"road"}));
         return {B:[...ps,rd],L:[...ps.map((b,i)=>under(b,i%2?"만시오":"무타티오",{tone:i===S.hop?"sun":"mute"})),above(rd,S.veh?"수레 이동":"급사 이동",{tone:"sun"})],W,V:[[-270,-90,90],[270,90,90]]};
       }},
      {n:"허가증",k:"직접 해보기",h:"허가증이 있어야 말과 수레를 빌려요",
       b:`<p>역에서 말을 빌리려면 황제나 총독이 내준 공식 허가증 <b>디플로마</b>를 보여 줘야 했어요. 누가 쓸 수 있는지 골라 보세요.</p>`,
       c:S=>ctl(picks("역에 찾아온 사람","who",WHO.map(w=>w[0]),S.who))+`<p><b>${WHO[S.who][1]}</b> → ${WHO[S.who][2]?"<b>통과!</b>":"<b>거절!</b>"} ${WHO[S.who][3]}</p>`,
       scene:S=>{
         const ok=WHO[S.who][2];
         const ps=part("person","u",-240,0,{h:64,m:ok?"acc":"bad"});
         const tk=part("courier1Pass","tk",-40,0,{kind:"paiza",m:ok?"sun":"bad",badge:ok?"shield":"wood",bad:ok?0:1,tag:ok?"허가":"불가"});
         const st=part("courier1Post","st",210,0,{m:ok?"green":"navy",st:ok?"ok":"off",horses:ok?2:0});
         return {B:[ps,tk,st],L:[under(ps,WHO[S.who][0]),above(tk,ok?"유효한 디플로마":"허가 없음·만료",{tone:ok?"ok":"bad"}),under(st,"로마 역참")],W:[link(ps,tk),{...link(tk,st),tone:ok?"sun":"cut",arrow:ok}]};
       }},
      {n:"하루 거리",k:"직접 해보기",h:"말 릴레이와 수레는 며칠이나 차이 날까요?",legend:SIM+" (거리·속도는 예시 값)",
       b:`<p>같은 로마 돌길이라도 긴급 말 릴레이와 무거운 수레, 도보는 하루에 갈 수 있는 거리가 크게 달라요.</p>`,
       c:S=>{
         const d=days(S.dist,MODES[S.mode][1]), wd=days(S.dist,25);
         return ctl(range("이동 거리 (예시)","dist",S.dist,300,1500,150,num(S.dist)+"km","300km","1,500km")+picks("이동 방법","mode",MODES.map(m=>m[0]),S.mode))+`<p>하루 <b>${MODES[S.mode][1]}km</b> 예시로 <b>${d}일</b> 걸려요. ${S.mode===3?"가장 느리지만 말과 역 비용이 들지 않아요.":`걸어서 가는 ${wd}일보다 <b>${wd-d}일</b> 빨라요.`}</p>`;
       },
       scene:S=>{
         const ds=MODES.map(m=>days(S.dist,m[1])), mx=Math.max(...ds,12), sn=["긴급 말","보통 말","짐 수레","도보"];
         const B=chart(ds,{sp:165,w:72,d:64,unit:165/mx,id:"cm",tone:i=>i===S.mode?"sun":MODES[i][2]});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${sn[i]} ${ds[i]}일`,{tone:i===S.mode?"sun":"mute"})),V:[[0,0,180]]};
       }},
      {n:"마을 부담",k:"직접 해보기",h:"말과 먹이 비용은 길가 마을이 냈어요",legend:SIM+" (마을 부담 예시 계산)",
       b:`<p>역에 둘 말과 수레, 먹이와 마부는 대부분 길가 마을과 주민이 마련해야 했어요. 대기 말과 한 달 방문자 수를 늘려 보세요.</p>`,
       c:S=>{
         const grain=S.hs*4+Math.round(S.vis*0.5), work=Math.round(S.hs*1.5+S.vis*0.2);
         return ctl(range("역에 두는 말","hs",S.hs,10,40,5,S.hs+"마리","10마리","40마리")+range("한 달 이용자","vis",S.vis,20,120,20,S.vis+"명","적음","많음"))+`<p>한 달에 곡식 <b>${grain}자루</b>와 일손 <b>${work}일치</b>가 들어요. ${grain>140?"마을 부담이 너무 커서 농사 지을 힘까지 모자라요.":"아직 감당할 만하지만 관리가 몰리면 금방 벅차져요."}</p>`;
       },
       scene:S=>{
         const grain=S.hs*4+Math.round(S.vis*0.5), bad=grain>140;
         const v=part("crowd","vil",-230,0,{n:9,m:bad?"bad":"steel"});
         const pk=part("pack","fd",-20,0,{w:52,d:46,h:34+Math.min(55,grain*0.28),m:"card",text:grain+"포"});
         const st=part("courier1Post","st",210,0,{m:bad?"bad":"acc",st:bad?"busy":"ok",horses:Math.min(4,Math.round(S.hs/10))});
         return {B:[v,pk,st],L:[under(v,"길가 마을"),above(pk,"마을이 낸 먹이",{tone:bad?"bad":"sun"}),under(st,"로마 역참")],W:[{...link(v,pk),flow:go2(1.4,"sun",2)},{...link(pk,st),flow:go2(1.4,bad?"bad":"sun",2)}]};
       }},
      {n:"개인 편지",k:"개념",h:"보통 사람은 자기 편지를 따로 보냈어요",
       b:`<p>쿠르수스 푸블리쿠스는 국가 공무 전용이었어요. 가족 안부나 장사 편지는 <b>개인 심부름꾼</b>이나 그쪽으로 가는 상인·여행자에게 부탁했어요.</p><p>그래서 같은 로마 안에서도 황제 소식은 빨랐지만, 일반 편지는 인편이 생길 때까지 기다려야 했어요.</p>`,
       scene:()=>{
         const a1=part("courier1Post","a1",-250,-110,{w:74,d:64,h:70,m:"acc"}), b1=part("courier1Post","b1",250,-110,{w:74,d:64,h:70,m:"acc"});
         const r1=part("courier1Rider","r1",0,-110,{m:"sun",pouch:1});
         const p1=part("person","p1",-250,115,{h:56,m:"teal"}), m1=part("mail","m1",0,115,{w:52,d:22,h:36,m:"white"}), p2=part("person","p2",250,115,{h:56,m:"teal"});
         return {B:[a1,r1,b1,p1,m1,p2],L:[above(r1,"황제 공문 (공공 우편)",{tone:"sun"}),under(m1,"개인 편지 (상인·지인 편)")],W:[{...link(a1,r1),flow:go2(1.2,"sun",2)},{...link(r1,b1),flow:go2(1.2,"sun",2)},link(p1,m1),link(m1,p2)]};
       }},
      {n:"쌓인 불만",k:"직접 해보기",h:"허가증 남용이 늘면 역이 무너져요",legend:SIM+" (남용 비율에 따른 예시 계산)",
       b:`<p>권력자들이 허가증을 남발해 사적인 여행까지 공짜로 쓰면, 말이 지치고 마을 불만이 폭발했어요.</p>`,
       c:S=>{
         const need=Math.round(20*(1+S.abuse/100)), cap=S.aid?28:22, over=need>cap;
         return ctl(range("사적·과다 이용 비율","abuse",S.abuse,0,60,10,S.abuse+"%","엄격함","남발")+picks("국고 지원","aid",["마을이 모두 부담","황제 국고 지원"],S.aid))+`<p>필요한 말은 <b>${need}마리</b>, 감당 한도는 <b>${cap}마리</b>예요. ${over?"말이 모자라 진짜 급한 소식까지 막히고 주민들이 마을을 떠났어요.":"이용을 통제하거나 비용을 나누면 역이 버틸 수 있어요."}</p>`;
       },
       r:`그래서 로마 황제들은 여러 차례 법을 내려 허가증 발급을 제한하고 국고로 부담을 줄이려 했어요.`,
       scene:S=>{
         const need=Math.round(20*(1+S.abuse/100)), cap=S.aid?28:22, over=need>cap;
         const ps=[-1,0,1].map(i=>part("courier1Post","e"+i,i*190,0,{m:over?"bad":"green",st:over?(i===1?"bad":"busy"):"ok",horses:over?0:3}));
         return {B:ps,L:[above(ps[1],over?`말 ${need-cap}마리 부족!`:"안정적으로 운영",{tone:over?"bad":"ok"}),under(ps[0],"1번 역"),under(ps[2],"3번 역")],W:[link(ps[0],ps[1],{tone:over?"cut":"road"}),link(ps[1],ps[2],{tone:over?"cut":"road"})]};
       }}
    ]
  };
})();

/* ═════════ 3. 몽골 제국의 역참 ═════════ */
const YAM=(()=>{
  const ST=["대도(출발)","1참","2참","3참","서쪽 초원"];
  const POS=[[-270,20],[-135,-30],[0,25],[135,-30],[270,20]];
  const TIER=[["일반 공문",120],["급한 공문",220],["방울 급사",320]];
  const GRD=[["작은 초원 역참",1],["큰 길목 역참",1.5]];
  const days=(d,v)=>Math.ceil(d/v);
  return {
    id:"yam",title:"몽골 제국의 역참",sub:"13세기 넓은 초원을 하루 수백 km씩 가로지른 몽골의 역참이에요.",
    legend:"거리, 역참 수, 하루 속도는 설명을 위해 만든 예시 값이에요.",
    key:"몽골 제국 13세기 역참 얌 방울 급사 초원 마르코 폴로",
    init:()=>({step:0,dist:2400,gap:40,hs:20,grd:0,tier:2,bell:1,hop:0,trips:15,rule:0}),
    enter:S=>{ S.hop=0; },
    acts:{
      stepY:S=>{ S.hop=(S.hop+1)%5; },
      playY:S=>{ if(S.hop>=4) S.hop=0; S.hop++; if(S.hop>=4) return false; }
    },
    goals:[
      ["13세기 초원을 이은 몽골 역참(얌)",0],
      ["역참 간격과 필요한 말 계산",1],
      ["마을 가구가 말과 양식을 맡는 방식",2],
      ["방울 소리로 교체 시간을 줄이는 원리",3],
      ["한 역씩 직접 이어 달리기",4],
      ["빠름 뒤에 숨은 백성의 부담",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["시대","13세기 몽골 제국",0],["이름","역참 (얌)",1]];
      if(s===1){ const n=Math.ceil(S.dist/S.gap); return [["역참 수",n+"곳",0],["예시 말 수",num(n*20)+"마리",1]]; }
      if(s===2){ const f=Math.round(S.hs*2*GRD[S.grd][1]); return [["맡는 가구",f+"가구(예시)",1],["대기 말",S.hs+"마리",0]]; }
      if(s===3){ const hops=50, wait=S.bell?2:20, save=hops*18; return [["하루 예시 거리",TIER[S.tier][1]+"km",0],["교체 대기 총합",num(hops*wait)+"분",1]]; }
      if(s===4) return [["현재 위치",ST[S.hop],1],["이동 거리",S.hop*40+"km",0]];
      if(s===5) return [["함께 오간 사람","사신·여행자·상인",1]];
      const load=Math.round(S.trips*(S.rule?1.7:1));
      return [["하루 부담 지수",load+"점",1],["상태",load>35?"과부하":"유지 가능",load>35?1:0]];
    },
    steps:[
      {n:"초원의 길",k:"개념",h:"13세기 유라시아 초원을 이은 역참 얌",
       b:`<p>13세기 몽골 제국은 동아시아에서 동유럽까지 뻗어 있었어요. 이 광대한 땅에 소식을 전하려고 만든 역참망이 <b>얌(Yam)</b>이에요.</p><p>초원과 사막, 도시를 잇는 큰길마다 쉼터와 말을 두어 소식이 끊기지 않게 했어요.</p>`,
       scene:()=>{
         const ps=[-260,-85,85,260].map((x,i)=>part("courier1Post","y"+i,x,i%2?-25:25,{w:78,d:68,h:74,kind:1,m:i===0?"sun":"teal",horses:2}));
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),flow:go2(1.4,"sun",2)}));
         const nm=["대도","초원 1참","오아시스","서쪽 도시"];
         return {B:ps,L:ps.map((b,i)=>(i%2?above:under)(b,nm[i],{tone:i===0?"sun":"mute"})),W};
       }},
      {n:"역참 간격",k:"직접 해보기",h:"말로 한 번에 달릴 거리마다 역참을 둬요",legend:SIM+" (역참당 말 20마리 예시)",
       b:`<p>몽골 역참은 대체로 말이 지치지 않고 달릴 수 있는 <b>30~50km</b> 안팎마다 두었어요. 길 길이와 간격을 바꿔 보세요.</p>`,
       c:S=>{
         const n=Math.ceil(S.dist/S.gap), hs=n*20;
         return ctl(range("전체 길 길이 (예시)","dist",S.dist,1000,4000,500,num(S.dist)+"km","1,000km","4,000km")+range("역참 간격","gap",S.gap,30,60,5,S.gap+"km","30km","60km"))+`<p>역참이 <b>${n}곳</b> 필요해요. 역참마다 말 20마리를 둔다고 보면 모두 <b>${num(hs)}마리</b>예요. 사막이나 험한 길은 간격이 더 넓어지기도 했어요.</p>`;
       },
       scene:S=>{
         const n=Math.ceil(S.dist/S.gap), cnt=Math.min(5,Math.max(3,Math.round(n/22)));
         const ps=seq(cnt,i=>part("courier1Post","g"+i,-270+i*(540/(cnt-1)),0,{w:72,d:64,h:68,kind:1,m:"teal",horses:2}));
         const W=ps.slice(1).map((b,i)=>link(ps[i],b,{tone:"sun"}));
         return {B:ps,L:[above(ps[0],`간격 ${S.gap}km`,{tone:"sun"}),under(ps[Math.floor(cnt/2)],`전체 ${n}곳 · 말 ${num(n*20)}마리`)],W};
       }},
      {n:"마을의 몫",k:"직접 해보기",h:"말과 먹을 것은 근처 가구가 맡았어요",legend:SIM+" (가구·양식은 예시 계산)",
       b:`<p>제국은 역참 근처 가구들에게 말과 양식, 숙소를 맡기고 대신 다른 세금을 줄여 주었어요. 역참 규모에 따라 몇 가구가 필요한지 봐요.</p>`,
       c:S=>{
         const fam=Math.round(S.hs*2*GRD[S.grd][1]), food=Math.round(S.hs*3*GRD[S.grd][1]);
         return ctl(range("역참에 둘 말","hs",S.hs,10,50,10,S.hs+"마리","10마리","50마리")+picks("역참 크기","grd",GRD.map(g=>g[0]),S.grd))+`<p>예시로 <b>${fam}가구</b>가 돌아가며 말 ${S.hs}마리와 하루 식량 <b>${food}인분</b>을 대요. 큰 길목 역참일수록 배정된 가구가 훨씬 많았어요.</p>`;
       },
       scene:S=>{
         const fam=Math.round(S.hs*2*GRD[S.grd][1]);
         const cr=part("crowd","cr",-220,0,{n:Math.min(16,Math.max(6,Math.round(fam/8))),m:"steel"});
         const pk=part("pack","pk",-20,0,{w:52,d:46,h:34+S.hs*0.8,m:"card",text:"양식"});
         const ym=part("courier1Post","ym",210,0,{w:92,d:80,h:84,kind:1,m:"teal",horses:Math.min(4,S.hs/10)});
         return {B:[cr,pk,ym],L:[under(cr,`담당 ${fam}가구`),above(pk,"말 먹이·식량",{tone:"sun"}),under(ym,GRD[S.grd][0])],W:[{...link(cr,pk),flow:go2(1.5,"sun",2)},{...link(pk,ym),flow:go2(1.5,"green",2)}]};
       }},
      {n:"방울 급사",k:"직접 해보기",h:"방울 소리로 교체 시간을 줄여요",legend:SIM+" (2,000km · 50역참 예시)",
       b:`<p>급한 전령은 <b>방울</b>을 달아 역에서 새 말을 미리 준비하게 했어요.</p>`,
       c:S=>{
         const hops=50, waitH=(hops*(S.bell?2:20)/60).toFixed(1), runD=days(2000,TIER[S.tier][1]);
         return ctl(picks("소식 등급 (예시)","tier",["일반","급보","방울 급사"],S.tier)+picks("말 교체 방식","bell",["도착 뒤(20분)","방울 대기(2분)"],S.bell))+`<p>2,000km(50역참) 대기 <b>${waitH}시간</b>(${S.bell?"15시간 절약":"오래 지체"}), 하루 ${TIER[S.tier][1]}km면 <b>${runD}일</b>이에요.</p>`;
       },
       r:`마르코 폴로의 하루 300~400km 기록은 비상 최고치이거나 과장일 수 있어요.`,
       scene:S=>{
         const rd=part("courier1Rider","rd",-200,0,{m:"sun",bell:S.bell,pouch:1});
         const sp=part("courier1Rider","sp",20,30,{rider:0,m:"green",st:S.bell?"ok":"off"});
         const ym=part("courier1Post","ym",220,0,{kind:1,m:"teal",horses:S.bell?3:1});
         return {B:[rd,sp,ym],L:[above(rd,S.bell?"방울 울리며 도착!":"소리 없이 도착",{tone:S.bell?"sun":"mute"}),under(sp,S.bell?"새 말 바로 대기":"안장 준비 중",{tone:S.bell?"ok":"bad"}),under(ym,"다음 역참")],W:[{...link(rd,ym),flow:go2(S.bell?0.9:2.2,S.bell?"sun":"bad",2)}]};
       }},
      {n:"이어 달리기",k:"직접 해보기",h:"한 사람이 다음 역까지 가고 바로 넘겨요",
       b:`<p>방울 급사가 역참 다섯 곳을 차례로 거쳐 소식을 넘기는 모습을 직접 움직여 보세요. 한 구간을 예시 거리 <b>40km</b>로 잡았어요.</p>`,
       c:S=>ctl(playBtn("playY","이어 달리기 시작",600)+act("stepY","다음 역참으로",1))+`<p>${S.hop===0?"대도에서 출발 신호를 기다려요.":S.hop<4?`${ST[S.hop]} 도착(${S.hop*40}km)! 새 전령과 새 말이 곧바로 다음 구간으로 뛰어요.`:"서쪽 초원 도착(160km)! 한 사람도 무리하지 않고 속도를 지켰어요."}</p>`,
       scene:S=>{
         const ps=POS.map(([x,y],i)=>part("courier1Post","yp"+i,x,y,{w:74,d:64,h:70,kind:1,m:i<S.hop?"green":i===S.hop?"sun":"teal",horses:i===S.hop?1:2}));
         const [rx,ry]=POS[S.hop], rd=part("courier1Rider","yr",rx,ry-58,{w:68,d:42,h:58,m:"sun",bell:1,pouch:1});
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),tone:i<S.hop?"sun":"road",flow:i===S.hop-1?go2(1,"sun",2):null}));
         return {B:[...ps,rd],L:[...ps.map((b,i)=>under(b,ST[i],{tone:i===S.hop?"sun":"mute"})),above(rd,S.hop===4?"전달 완료!":`${S.hop*40}km 지점`,{tone:S.hop===4?"ok":"sun"})],W,V:[[-290,-95,90],[290,95,90]]};
       }},
      {n:"상인과 길",k:"개념",h:"여행자와 상인도 안전한 길을 이용했어요",
       b:`<p>역참을 따라 치안이 잡히고 물과 쉼터가 생기면서 사신뿐 아니라 허가받은 상인과 여행자도 먼 유라시아를 오갔어요.</p><p>덕분에 동쪽과 서쪽 사이에 물건, 지도, 기술 이야기가 훨씬 빨리 퍼졌어요.</p>`,
       r:`먼 길을 오가는 상인들이 무거운 동전 대신 어음과 종이돈을 쓴 이야기는 ‘돈의 역사(coinage)’에서 볼 수 있어요.`,
       scene:()=>{
         const ym=part("courier1Post","ym",0,0,{w:92,d:80,h:84,kind:1,m:"teal",horses:2});
         const rd=part("courier1Rider","rd",-230,-60,{m:"sun",bell:1,pouch:1});
         const cr=part("crowd","mc",-230,90,{n:6,w:116,d:90,m:"card"});
         const pk=part("pack","pk",230,0,{w:58,d:50,h:42,m:"card",text:"교역품"});
         return {B:[rd,cr,ym,pk],L:[above(rd,"제국 사신",{tone:"sun"}),under(cr,"여행자·상인"),above(ym,"초원 역참"),under(pk,"먼 도시로")],W:[{...link(rd,ym,{at:-110}),flow:go2(1.2,"sun",2)},{...link(cr,ym,{at:-110}),flow:go2(2,"green",1)},{...link(ym,pk),flow:go2(1.5,"sun",2)}]};
       }},
      {n:"빠름의 대가",k:"직접 해보기",h:"이용이 넘치면 백성의 부담이 커졌어요",legend:SIM+" (역참 과부하 예시 모형)",
       b:`<p>사신과 특권 상인이 지나치게 많은 말과 식량을 요구하면, 역참을 맡은 가구들이 빚을 지고 도망가기도 했어요.</p>`,
       c:S=>{
         const load=Math.round(S.trips*(S.rule?1.7:1)), bad=load>35;
         return ctl(range("하루 통과 사신 수","trips",S.trips,5,35,5,S.trips+"명","여유","폭주")+picks("이용 질서","rule",["규정대로 이용","과다 징발·사적 짐"],S.rule))+`<p>부담 지수는 <b>${load}점</b>이에요. ${bad?"말이 쓰러지고 담당 가구가 버티지 못해 역참망이 흔들려요.":"규정을 지키고 통행량을 조절해야 빠른 길도 오래가요."}</p>`;
       },
       scene:S=>{
         const load=Math.round(S.trips*(S.rule?1.7:1)), bad=load>35;
         const ym=part("courier1Post","ym",-190,0,{kind:1,m:bad?"bad":"teal",st:bad?"bad":load>24?"busy":"ok",horses:bad?0:3});
         const cr=part("crowd","cr",20,0,{n:9,m:bad?"bad":"steel"});
         const br=part("bar","br",210,0,{w:74,d:64,h:Math.max(12,load*2.8),m:bad?"bad":load>24?"sun":"green",grow:1});
         return {B:[ym,cr,br],L:[under(ym,bad?"말 바닥남":"역참 정상",{tone:bad?"bad":"ok"}),under(cr,"역참 담당 가구"),above(br,`부담 ${load}점`,{tone:bad?"bad":"sun"})],V:[[210,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 4. 패자: 통행증 ═════════ */
const PAIZA=(()=>{
  const GRD=[
    ["나무 패자","card","wood","4급",1,"가까운 구간 말 1마리와 간단한 식사만 빌려요."],
    ["은 패자","steel","shield","3급",2,"지방 관리용으로 말 2마리와 숙소를 쓸 수 있어요."],
    ["금 패자","sun","hawk","2급",4,"높은 사신이 말 4마리와 우선 안내를 받아요."],
    ["호랑이·매 금패","acc","tiger","1급",6,"황제의 긴급 명령으로 가장 먼저 말 6마리를 받아요."]
  ];
  const CHK=[
    ["금 패자 + 공식 봉인 문서",1,"금패 등급과 봉인 문서 내용이 딱 맞아요. 바로 말을 내어 줘요."],
    ["은 패자인데 말 8마리 요구",0,"은 패자는 말 2마리 기준이에요. 등급을 넘는 요구는 거절해요."],
    ["무늬가 뭉개진 수상한 패자",0,"글자와 문양이 어색해요. 위조 패자로 보고 붙잡아 확인해요."],
    ["나무 패자 + 기한 지난 문서",0,"통행증이 있어도 임무 기한이 끝났으니 말을 빌려줄 수 없어요."]
  ];
  const DEF=[
    ["패자만 대충 확인",65,"비슷한 쇠판만 만들어도 역지기를 속이기 쉬워요."],
    ["정교한 주조·문자 검사",35,"함부로 베끼기 어려운 문양과 글자를 꼼꼼히 봐요."],
    ["봉인 공문서와 대조",15,"훔친 패자라도 공문서의 이름·경로가 다르면 바로 들통나요."],
    ["반납 대장까지 확인",5,"임무가 끝난 패자는 즉시 회수해 재사용과 도용을 막아요."]
  ];
  const MOD=[
    ["신분 확인","여권·사원증","패자처럼 ‘내가 허가된 사람’임을 증명해요."],
    ["권한 등급","접근 권한 단계","금패·은패처럼 등급마다 열 수 있는 문과 자원이 달라요."],
    ["분실 시 정지","분실 신고·무효화","도난당한 패자를 역참에 알리듯 지금도 카드를 즉시 정지해요."]
  ];
  return {
    id:"paiza",title:"패자: 통행증",sub:"말과 잠자리를 아무나 쓰지 못하게 만든 금속 통행증이에요.",
    legend:"등급별 말 수와 위험 수치는 이해를 돕기 위한 예시 값이에요.",
    key:"패자 파이자 통행증 금패 은패 호랑이 매 위조 도용 마패",
    init:()=>({step:0,grd:2,chk:0,ans:-1,def:0,ret:0,trip:0,mod:0}),
    enter:S=>{ S.ans=-1; S.trip=0; },
    changed:(S,k)=>{ if(k==="chk") S.ans=-1; },
    acts:{
      judgeOk:S=>{ S.ans=1; },
      judgeNo:S=>{ S.ans=0; },
      nextTrip:S=>{ S.trip=Math.min(5,S.trip+1); },
      resetTrip:S=>{ S.trip=0; }
    },
    goals:[
      ["통행증이 없으면 생기는 문제",0],
      ["패자의 재료와 무늬 등급",1],
      ["역장이 되어 통과 여부 판정하기",2],
      ["위조와 도용을 막는 방법",3],
      ["임무 뒤 반납이 중요한 까닭",4],
      ["조선의 마패와 오늘날 신분증 연결",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["역참의 말","한정됨",0],["해결책","공식 통행증(패자)",1]];
      if(s===1) return [["등급",GRD[S.grd][0],1],["빌리는 말(예시)",GRD[S.grd][4]+"마리",0]];
      if(s===2) return [["내 판정",S.ans<0?"아직 안 고름":S.ans?"통과":"거절",0],["정답 여부",S.ans<0?"–":S.ans===CHK[S.chk][1]?"맞아요!":"다시 봐요",1]];
      if(s===3) return [["속임수 성공 위험(예시)",DEF[S.def][1]+"%",1]];
      if(s===4){ const leak=S.ret?S.trip:0; return [["다녀온 임무",S.trip+"번",0],["돌아오지 않은 패자",leak+"개",leak?1:0]]; }
      if(s===5) return [["몽골","네모 금속 패자",0],["조선","둥근 청동 마패",1]];
      return [["오늘날 짝",MOD[S.mod][1],1]];
    },
    steps:[
      {n:"왜 필요할까",k:"개념",h:"아무나 말을 빌려 가면 역이 텅 비어요",
       b:`<p>역참에 준비된 말은 몇 마리뿐이에요. 지나가는 사람이 모두 “나도 급한 사신이오!” 하고 말을 데려가면 진짜 급보가 멈춰 서요.</p><p>그래서 몽골 제국은 황제의 권한을 증명하는 금속 판 <b>패자(Paiza)</b>를 발급했어요.</p>`,
       scene:()=>{
         const cr=part("crowd","cr",-240,0,{n:9,m:"steel"});
         const ps=part("courier1Pass","pa",0,0,{kind:"paiza",m:"sun",badge:"tiger",tag:"허가"});
         const ym=part("courier1Post","ym",240,0,{kind:1,m:"teal",horses:3});
         return {B:[cr,ps,ym],L:[under(cr,"지나가는 사람들"),above(ps,"패자 확인",{tone:"sun"}),under(ym,"역참의 말")],W:[link(cr,ps),{...link(ps,ym),flow:go2(1.5,"sun",1)}]};
       }},
      {n:"등급과 모양",k:"직접 해보기",h:"재료와 무늬만 봐도 등급을 알 수 있어요",
       b:`<p>글을 못 읽는 역지기도 한눈에 알아보도록 패자는 나무·은·금 같은 재료와 호랑이·매 무늬로 등급을 나눴어요.</p>`,
       c:S=>ctl(picks("패자 등급 고르기","grd",GRD.map(g=>g[0]),S.grd))+`<p><b>${GRD[S.grd][0]}</b>(예시 말 <b>${GRD[S.grd][4]}마리</b>): ${GRD[S.grd][5]}</p>`,
       r:`실제 몽골 패자에는 몽골 문자나 파스파 문자로 “하늘의 힘으로 황제의 명령을 따르지 않는 자는 벌한다” 같은 글이 새겨져 있었어요.`,
       scene:S=>{
         const g=GRD[S.grd], hn=Math.min(4,g[4]);
         const pa=part("courier1Pass","pa",-190,0,{w:74,d:32,h:96,kind:"paiza",m:g[1],badge:g[2],tag:g[3]});
         const hs=seq(hn,i=>part("courier1Rider","h"+i,20+(i%2)*145,-65+Math.floor(i/2)*130,{w:68,d:42,h:54,rider:0,m:g[1],delay:i*40}));
         return {B:[pa,...hs],L:[under(pa,g[0],{tone:"sun"}),{id:"hn",x:90,y:-100,z:54,dy:-30,text:`예시 말 ${g[4]}마리 제공`,tone:"ok"}],V:[[-220,-110,100],[220,110,90]]};
       }},
      {n:"통과 판정",k:"직접 해보기",h:"역장이 되어 통과시킬지 직접 가려 보세요",
       b:`<p>역참 문 앞에 손님이 왔어요. 들고 온 패자와 요구를 보고 통과시킬지 거절할지 골라 보세요.</p>`,
       c:S=>{
         const c=CHK[S.chk], done=S.ans>=0, right=S.ans===c[1];
         return ctl(picks("손님 사례","chk",["1번","2번","3번","4번"],S.chk)+GAP+act("judgeOk","통과시키기")+act("judgeNo","거절하기",1))+`<p><b>${c[0]}</b></p><p>${!done?"통과할지 거절할지 버튼을 눌러 판단해 보세요.":right?`<b>맞아요!</b> ${c[2]}`:`<b>다시 생각해 봐요.</b> ${c[2]}`}</p>`;
       },
       scene:S=>{
         const c=CHK[S.chk], bad=!c[1], p=part("person","u",-240,0,{h:64,m:bad?"bad":"acc"});
         const pa=part("courier1Pass","pa",-30,0,{kind:"paiza",m:S.chk===0?"sun":S.chk===1?"steel":S.chk===2?"bad":"card",badge:S.chk===0?"hawk":S.chk===1?"shield":"wood",bad:S.chk===2?1:0,tag:S.chk===0?"금패":S.chk===1?"은패":S.chk===2?"의심":"나무"});
         const ym=part("courier1Post","ym",210,0,{kind:1,m:S.ans<0?"teal":S.ans===c[1]?"green":"bad",horses:2});
         return {B:[p,pa,ym],L:[under(p,"도착한 손님"),above(pa,c[0].split(" + ")[0],{tone:bad?"bad":"sun"}),above(ym,S.ans<0?"판정 대기":S.ans===c[1]?"정확한 판정!":"다시 확인!",{tone:S.ans<0?"mute":S.ans===c[1]?"ok":"bad"})],W:[link(p,pa),{...link(pa,ym),tone:S.ans===0?"cut":"road"}]};
       }},
      {n:"위조 막기",k:"직접 해보기",h:"가짜 패자와 남의 패자 도용을 막아요",legend:SIM+" (확인 단계별 위험도 예시)",
       b:`<p>패자만 보여 주면 가짜를 만들거나 잃어버린 패자를 주워 쓸 수 있어요. 확인 단계를 늘릴수록 위험이 어떻게 줄어드는지 보세요.</p>`,
       c:S=>ctl(picks("확인 수준","def",DEF.map(d=>d[0]),S.def))+`<p>속임수가 통할 위험이 <b>${DEF[S.def][1]}%</b>로 줄어요. ${DEF[S.def][2]}</p>`,
       scene:S=>{
         const risk=DEF[S.def][1];
         const pa=part("courier1Pass","pa",-240,0,{kind:"paiza",m:"sun",badge:"tiger"});
         const dc=part("doc","dc",-75,0,{w:54,d:22,h:68,m:S.def>=2?"acc":"off"});
         const sf=part("safe","sf",90,0,{icon:"check",m:S.def>=3?"green":"steel",st:S.def>=3?"ok":"off"});
         const br=part("bar","rk",255,0,{w:64,d:58,h:Math.max(10,risk*2.4),m:risk>40?"bad":risk>20?"sun":"green",grow:1});
         return {B:[pa,dc,sf,br],L:[above(pa,"패자"),under(dc,"공문 대조",{tone:S.def>=2?"ok":"mute"}),above(sf,"반납 대장",{tone:S.def>=3?"ok":"mute"}),under(br,`위험 ${risk}%`,{tone:risk>40?"bad":"ok"})],V:[[255,0,175]]};
       }},
      {n:"반납과 확인",k:"직접 해보기",h:"임무를 마치면 패자를 꼭 돌려줘야 했어요",
       b:`<p>출장이 끝난 사신이 패자를 그대로 들고 다니면 공짜로 말과 밥을 얻어 쓸 수 있어요. 임무를 보낸 뒤 결과를 비교해 보세요.</p>`,
       c:S=>ctl(picks("임무 뒤 규칙","ret",["꼭 반납하기","반납 안 챙김"],S.ret)+GAP+act("nextTrip","임무 한 번 다녀오기")+act("resetTrip","처음으로",1))+`<p>${S.trip===0?"버튼을 눌러 사신을 보내 보세요.":S.ret?`돌아오지 않은 패자가 <b>${S.trip}개</b>나 쌓였어요. 누가 어디서 쓰는지 알 수 없어요.`:`${S.trip}번 모두 반납해서 궁궐 보관함에 깔끔히 돌아왔어요.`}</p>`,
       scene:S=>{
         const leak=S.ret?S.trip:0;
         const sf=part("safe","sf",-230,0,{icon:"lock",m:"acc"});
         const ym=part("courier1Post","ym",40,0,{kind:1,m:leak>2?"bad":"teal",st:leak>2?"busy":"ok"});
         const ls=seq(leak,i=>part("courier1Pass","lk"+i,220,-90+i*45,{w:44,d:20,h:56,kind:"paiza",m:"bad",bad:1}));
         return {B:[sf,ym,...ls],L:[under(sf,"궁궐 보관함"),above(ym,leak?`미반납 ${leak}개 떠돌아다님`:"모두 안전 반납",{tone:leak?"bad":"ok"})],W:[{...link(sf,ym),flow:go2(1.4,leak?"bad":"green",1)}],V:[[250,-100,80],[250,110,80]]};
       }},
      {n:"조선의 마패",k:"개념",h:"고려와 조선에서는 둥근 마패로 이어졌어요",
       b:`<p>몽골과 교류하던 고려를 거쳐 조선에서는 둥근 청동 통행증 <b>마패</b>를 썼어요. 앞면에 새긴 말 그림 수만큼 역마를 빌릴 수 있었어요.</p><p>생김새는 네모에서 동그라미로 달라졌지만, 권한을 증명해 역마를 빌리는 역할은 똑같았어요.</p>`,
       scene:()=>{
         const p1=part("courier1Pass","p1",-165,0,{w:76,d:34,h:100,kind:"paiza",m:"sun",badge:"tiger",tag:"패자"});
         const p2=part("courier1Pass","p2",165,0,{w:84,d:34,h:100,kind:"mapae",m:"card",horses:3,tag:"3마"});
         return {B:[p1,p2],L:[under(p1,"몽골 패자 (네모)"),under(p2,"조선 마패 (둥글고 말 수 표시)"),{id:"lk",x:0,y:0,z:50,dy:-30,text:"같은 역할!",tone:"sun"}],W:[{...link(p1,p2),arrow:1}]};
       }},
      {n:"지금도 같아요",k:"직접 해보기",h:"통행증이 필요한 까닭은 오늘날도 같아요",
       b:`<p>옛날 역참에서 패자를 검사하던 원리는 오늘날 사원증, 여권, 컴퓨터 접근 권한에서도 그대로 쓰여요.</p>`,
       c:S=>ctl(picks("비교할 원리","mod",MOD.map(m=>m[0]),S.mod))+`<p><b>${MOD[S.mod][0]} → ${MOD[S.mod][1]}</b>: ${MOD[S.mod][2]}</p>`,
       scene:S=>{
         const pa=part("courier1Pass","pa",-190,0,{w:72,d:32,h:94,kind:"paiza",m:"sun",badge:["shield","tiger","wood"][S.mod]});
         const md=S.mod===0?part("phone","md",190,0,{icon:"key",m:"acc"}):S.mod===1?part("safe","md",190,0,{icon:"shield",m:"green"}):part("breaker","md",190,0,{open:1});
         return {B:[pa,md],L:[under(pa,"옛날 패자"),above(md,MOD[S.mod][1],{tone:"sun"}),under(md,MOD[S.mod][0])],W:[{...link(pa,md),flow:go2(1.4,"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 5. 중국의 역참과 우역 ═════════ */
const CHINAPOST=(()=>{
  const KIND=[
    ["역 (말 릴레이)",200,3,"acc","빠르지만 말과 먹이, 마구간 유지 비용이 많이 들어요."],
    ["우·포 (도보 릴레이)",70,1,"green","느리지만 비용이 적어서 보통 공문을 보내는 데 알맞아요."],
    ["수역 (배 물길)",90,1.5,"teal","강과 운하가 있는 곳에서는 무거운 문서와 짐을 편하게 날랐어요."]
  ];
  const URG=[
    ["일반 공문",150,"green","지방 세금·행정 보고처럼 여유가 있는 소식이에요."],
    ["급보",200,"sun","재난이나 급한 인사처럼 빨리 닿아야 하는 문서예요."],
    ["최긴급 군보",300,"bad","변방 위기처럼 밤낮없이 말을 바꿔 타며 달리는 예시예요."]
  ];
  const DAY=[
    ["새벽 (05시)","아침 출발 전령에게 새 말과 문서를 넘겨요.","sun"],
    ["한낮 (13시)","지친 말을 씻기고 콩과 여물을 먹이며 장부를 적어요.","green"],
    ["저녁 (19시)","도착한 공문의 시각을 기록하고 다음 역으로 보내요.","acc"],
    ["한밤중 (02시)","급보가 오면 자던 역졸도 바로 일어나 말을 바꿔 줘요.","bad"]
  ];
  const days=(d,v)=>Math.ceil(d/v);
  return {
    id:"china-post",title:"중국의 역참과 우역",sub:"한나라부터 명·청까지 천 년 넘게 이어진 중국의 역참 제도예요.",
    legend:"거리, 속도, 비용 비율은 설명을 위해 만든 예시 값이에요.",
    key:"중국 역참 우역 한나라 당나라 명나라 청나라 말 도보 문서통 봉인",
    init:()=>({step:0,dist:600,kind:0,urg:1,seal:1,tamper:0,tod:0,alive:100}),
    enter:S=>{ S.tamper=0; },
    goals:[
      ["한나라 이후 이어진 역참망",0],
      ["말을 쓰는 역과 걷는 우의 차이",1],
      ["군사 소식과 일반 소식의 속도 차이",2],
      ["문서통과 봉인으로 비밀 지키기",3],
      ["쉬지 않고 돌아가는 역지기의 하루",4],
      ["역참이 무너지면 생기는 일",5]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["역사","한나라~명·청",0],["역할","수도와 변방 연결",1]];
      if(s===1){ const k=KIND[S.kind]; return [["도착까지",days(S.dist,k[1])+"일",1],["상대 비용",k[2]+"배",0]]; }
      if(s===2){ const u=URG[S.urg]; return [["하루 예시 거리",u[1]+"km",0],["1,800km 도착",days(1800,u[1])+"일",1]]; }
      if(s===3) return [["봉인 상태",!S.seal?"봉인 없음":S.tamper?"봉인 깨짐!":"봉인 온전",1]];
      if(s===4) return [["시각",DAY[S.tod][0],1]];
      if(s===5){ const d=Math.round(7*(100/S.alive)*(1+(100-S.alive)/100)); return [["남은 역참",S.alive+"%",0],["예상 도착",d+"일",1]]; }
      return [["관청 소식","역참 전용",0],["민간 편지","상인·민간 우편",1]];
    },
    steps:[
      {n:"오랜 역참",k:"개념",h:"한나라 이후 큰 나라를 지탱한 역참",
       b:`<p>중국은 진·한나라 때부터 수도를 중심으로 <b>역참</b>을 세웠고, 당·송·원·명·청을 거치며 더 촘촘하게 다듬었어요.</p><p>수천 km 떨어진 변방의 소식도 정해진 길과 역을 따라 수도 조정에 닿았어요.</p>`,
       scene:()=>{
         const cap=part("tower","cap",-240,0,{w:92,d:84,h:126,m:"acc",icon:"crown"});
         const ps=[-1,0,1].map(i=>part("courier1Post","cp"+i,170,i*145,{w:76,d:66,h:74,kind:2,m:["sun","teal","violet"][i+1],horses:2}));
         const nm=["북쪽 변방","서역 길목","남쪽 지방"];
         return {B:[cap,...ps],L:[under(cap,"수도 조정"),...ps.map((b,i)=>above(b,nm[i],{tone:"mute"}))],W:ps.map(b=>({...link(cap,b,{at:-60}),flow:go2(1.5,"sun",2)}))};
       }},
      {n:"역과 우",k:"직접 해보기",h:"말을 쓰는 역과 걸어가는 우가 달라요",legend:SIM+" (속도와 비용은 예시 값)",
       b:`<p>모든 공문에 비싼 말을 쓸 수는 없어요. 급한 일은 말을 타는 <b>역(驛)</b>, 보통 공문은 사람이 뛰어 잇는 <b>우·포(郵·鋪)</b>를 썼어요.</p>`,
       c:S=>{
         const k=KIND[S.kind], d=days(S.dist,k[1]);
         return ctl(range("보낼 거리 (예시)","dist",S.dist,200,1200,200,num(S.dist)+"km","200km","1,200km")+picks("전달 방식","kind",KIND.map(x=>x[0]),S.kind))+`<p><b>${d}일</b> 걸리고 비용은 도보의 <b>${k[2]}배</b>예요. ${k[4]}</p>`;
       },
       scene:S=>{
         const k=KIND[S.kind], d=days(S.dist,k[1]);
         const r=part("courier1Rider","r",-210,0,{foot:S.kind===1?1:0,m:k[3],pouch:1});
         const b1=part("bar","b1",20,0,{w:72,d:64,h:Math.max(12,d*8.5),m:k[3],grow:1});
         const b2=part("bar","b2",200,0,{w:72,d:64,h:Math.max(12,k[2]*48),m:"sun",grow:1});
         return {B:[r,b1,b2],L:[under(r,k[0].split(" ")[0]),above(b1,`걸리는 날 ${d}일`,{tone:"ok"}),above(b2,`비용 ${k[2]}배`,{tone:"sun"})],V:[[200,0,180]]};
       }},
      {n:"군사 vs 일반",k:"직접 해보기",h:"급한 정도에 따라 하루 거리가 달라져요",legend:SIM+" (1,800km 변방 예시)",
       b:`<p>변방에서 수도까지 예시 거리 1,800km예요. 문서의 긴급 등급에 따라 말을 얼마나 자주 갈아타는지 달라졌어요.</p>`,
       c:S=>{
         const u=URG[S.urg], d=days(1800,u[1]);
         return ctl(picks("소식 긴급도 (예시)","urg",URG.map(x=>x[0]),S.urg))+`<p>하루 <b>${u[1]}km</b> 예시로 <b>${d}일</b> 만에 닿아요. ${u[3]}</p>`;
       },
       r:`명·청 시대 기록에는 하루 300리~600리 같은 등급이 나오지만, 실제 속도는 길과 날씨에 따라 달라졌어요.`,
       scene:S=>{
         const u=URG[S.urg], dur=[2.2,1.3,0.75][S.urg];
         const ps=[-260,-85,85,260].map((x,i)=>part("courier1Post","u"+i,x,0,{w:74,d:64,h:72,kind:2,m:i===0?"bad":i===3?"acc":u[2],horses:S.urg+1}));
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),flow:go2(dur,u[2]==="bad"?"bad":"sun",S.urg+1)}));
         return {B:ps,L:[under(ps[0],"변방 초소"),above(ps[1],`하루 ${u[1]}km`,{tone:u[2]==="bad"?"bad":"sun"}),under(ps[3],`수도 (${days(1800,u[1])}일)`)],W};
       }},
      {n:"문서통과 봉인",k:"직접 해보기",h:"문서통을 봉인해 몰래 열어 보지 못하게 해요",
       b:`<p>먼 길을 가는 공문은 비에 젖거나 남이 훔쳐볼 수 있어요. 그래서 나무·대나무 <b>문서통</b>에 넣고 진흙·밀랍·종이로 <b>봉인</b>했어요.</p>`,
       c:S=>ctl(picks("봉인 여부","seal",["봉인 안 함","봉인하고 도장"],S.seal)+picks("중간에서 몰래 열기","tamper",["그대로 전달","누군가 열어 봄"],S.tamper))+`<p>${!S.seal?(S.tamper?"봉인이 없어서 <b>누가 훔쳐봤는지도 몰라요.</b>":"아무도 안 열었지만 믿을 근거가 없어요."):S.tamper?"<b>봉인이 깨졌어요!</b> 받는 곳에서 바로 이상을 알아채요.":"봉인과 도장이 그대로예요. 중간에 열지 않았다는 증거예요."}</p>`,
       scene:S=>{
         const ok=S.seal&&!S.tamper, broken=S.seal&&S.tamper;
         const a=part("courier1Post","a",-240,0,{kind:2,m:"acc"}), b=part("courier1Post","b",240,0,{kind:2,m:broken?"bad":ok?"green":"navy"});
         const tb=part("courier1Pass","tb",0,0,{w:68,d:46,h:88,kind:"tube",sealed:ok?1:0,bad:broken?1:0,m:broken?"bad":"card",tag:S.seal?"봉인":"열림"});
         return {B:[a,tb,b],L:[under(a,"보낸 곳"),above(tb,broken?"봉인이 깨졌어요!":ok?"봉인 온전함":"봉인 없음",{tone:broken?"bad":ok?"ok":"mute"}),under(b,"수도 조정")],W:[link(a,tb),{...link(tb,b),tone:broken?"cut":"road",arrow:1}]};
       }},
      {n:"역지기의 하루",k:"직접 해보기",h:"역참은 밤낮없이 돌아가는 작은 일터예요",
       b:`<p>역참을 지키는 <b>역졸</b>은 말을 갈아주는 일 말고도 먹이 챙기기, 문서 도착 시각 적기, 한밤중 급보 대비까지 쉴 틈이 없었어요.</p>`,
       c:S=>ctl(picks("시간대 고르기","tod",DAY.map(d=>d[0]),S.tod))+`<p>${DAY[S.tod][1]}</p>`,
       scene:S=>{
         const d=DAY[S.tod], t=[.2,.54,.8,.08][S.tod];
         const ck=part("clock","ck",-220,0,{t,st:S.tod===3?"bad":"ok"});
         const st=part("courier1Post","st",0,0,{w:92,d:80,h:84,kind:2,m:d[2],flag:S.tod===3?1:0,horses:3});
         const ob=S.tod===1?part("pack","ob",220,0,{w:54,d:48,h:44,m:"card",text:"여물"}):S.tod===2?part("doc","ob",220,0,{w:54,d:22,h:68,m:"white"}):part("courier1Rider","ob",220,0,{m:d[2],pouch:1});
         return {B:[ck,st,ob],L:[under(ck,d[0]),above(st,"역참 운영 중",{tone:d[2]==="bad"?"bad":"sun"}),under(ob,["출발 전령","말 먹이","도착 장부","야간 급보"][S.tod])],W:[link(st,ob,{flow:go2(1.5,"sun",1)})]};
       }},
      {n:"역참이 멈추면",k:"직접 해보기",h:"예산을 줄여 역참이 비면 나라가 느려져요",legend:SIM+" (1,500km 예시 모형)",
       b:`<p>나라 살림이 어려워져 역참을 줄이면 말이 두 배 이상 뛰어야 해요. 살아 있는 역참 비율을 낮춰 보세요.</p>`,
       c:S=>{
         const d=Math.round(7*(100/S.alive)*(1+(100-S.alive)/100));
         return ctl(range("운영 중인 역참 비율","alive",S.alive,40,100,15,S.alive+"%","많이 폐쇄","모두 운영"))+`<p>소식이 닿는 데 <b>${d}일</b> 걸려요. ${S.alive<=55?"빈 역참이 많아 변방 소식이 너무 늦게 닿고 일자리를 잃은 역졸의 불만도 커졌어요.":"역참이 이어져야 넓은 나라의 눈과 귀가 제때 움직여요."}</p>`;
       },
       scene:S=>{
         const aliveN=Math.round(S.alive/20);
         const ps=seq(5,i=>part("courier1Post","k"+i,-260+i*130,0,{w:70,d:62,h:68,kind:2,m:i<aliveN?"acc":"off",st:i<aliveN?"ok":"off"}));
         const W=ps.slice(1).map((b,i)=>link(ps[i],b,{tone:i<aliveN-1?"sun":"cut"}));
         const d=Math.round(7*(100/S.alive)*(1+(100-S.alive)/100));
         return {B:ps,L:[above(ps[2],`예상 도착 ${d}일`,{tone:S.alive<=55?"bad":"sun"}),under(ps[0],"변방"),under(ps[4],"수도")],W};
       }},
      {n:"민간 편지",k:"개념",h:"장거리 편지와 여행기는 민간 길로도 흘렀어요",
       b:`<p>나라 역참은 공문만 다뤘기 때문에 일반 편지는 상인이나 여행자 편에 보냈어요. 훗날에는 요금을 받고 편지를 나르는 민간 우편소(민신국)도 생겼어요.</p><p>여행자들이 남긴 기록 덕분에 옛 길과 역참의 풍경이 오늘날까지 전해져요.</p>`,
       r:`상인들이 먼 곳으로 편지와 함께 어음을 보내던 이야기는 ‘돈의 역사(coinage)’에서 볼 수 있어요.`,
       scene:()=>{
         const p1=part("courier1Post","p1",-220,-105,{w:74,d:64,h:70,kind:2,m:"acc"}), p2=part("courier1Post","p2",220,-105,{w:74,d:64,h:70,kind:2,m:"acc"});
         const u1=part("person","u1",-220,110,{h:56,m:"teal"}), dc=part("mail","dc",0,110,{w:54,d:22,h:38,m:"sun"}), u2=part("person","u2",220,110,{h:56,m:"teal"});
         return {B:[p1,p2,u1,dc,u2],L:[above(p1,"나라 공문 (역참)",{tone:"sun"}),under(dc,"민간 편지·여행기")],W:[{...link(p1,p2),flow:go2(1.2,"sun",2)},{...link(u1,dc),flow:go2(2,"green",1)},{...link(dc,u2),flow:go2(2,"green",1)}]};
       }}
    ]
  };
})();

/* ═════════ 6. 조선의 역참과 마패 ═════════ */
const JOSEONYEOK=(()=>{
  const NEED=[["급한 혼자 출장",1],["수행원과 짐 있음",3],["고위 관리 행차",5]];
  const DEST=[["수원",40],["전주",220],["부산",400],["의주",440]];
  const JSPD=[["걸어서 (30km/일)",30,"bad"],["보통 역마 (80km/일)",80,"sun"],["급한 역마 (160km/일)",160,"acc"]];
  const TRV=[
    ["공무 관리","마패를 보여 주고 역에서 말을 바꾸며 원에서 묵었어요.","acc"],
    ["과거 보러 가는 선비","역마는 못 빌려서 걸어 다니며 길가 주막에서 밥과 잠을 해결했어요.","teal"],
    ["보부상·상인","장터를 잇는 큰길을 따라 다니며 주막에서 쉬고 소식도 나눴어요.","card"]
  ];
  const RGRD=[["보통 길 (중로)",1],["큰 길 (대로)",1.5]];
  const days=(d,v)=>Math.max(1,Math.ceil(d/v));
  return {
    id:"joseon-yeok",title:"조선의 역참과 마패",sub:"한양과 전국을 30리마다 역으로 잇고, 마패로 말을 빌려 썼어요.",
    legend:"거리, 역 수, 하루 속도와 비용은 설명을 위한 예시 값이에요.",
    key:"조선 역참 원 마패 암행어사 역전 역졸 한양 주막 30리",
    init:()=>({step:0,hm:3,need:1,hs:10,rgrd:0,dest:2,jspd:2,hop:0,trv:0,gap:12,hpp:6}),
    enter:S=>{ S.hop=0; },
    acts:{
      stepJ:S=>{ S.hop=(S.hop+1)%5; },
      playJ:S=>{ if(S.hop>=4) S.hop=0; S.hop++; if(S.hop>=4) return false; }
    },
    goals:[
      ["역과 원, 마패의 역할 구별하기",0],
      ["마패의 말 수와 빌릴 수 있는 말",1],
      ["암행어사 마패의 원래 쓰임",2],
      ["역마다 말을 먹일 땅(역전)과 사람",3],
      ["한양에서 지방까지 걸리는 날 계산",4],
      ["소식망 속도와 유지 비용의 균형",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["간격(예시)","약 30리(12km)",0],["세 가지","역 · 원 · 마패",1]];
      if(s===1) return [["마패 말 수",S.hm+"마리",1],["필요한 말",NEED[S.need][1]+"마리",0]];
      if(s===2) return [["마패 본래 역할","역마 통행증",1]];
      if(s===3){ const men=Math.round(S.hs*2*RGRD[S.rgrd][1]); return [["대기 말",S.hs+"마리",0],["필요 역졸(예시)",men+"명",1]]; }
      if(s===4){ const km=DEST[S.dest][1], d=days(km,JSPD[S.jspd][1]); return [["목적지",`${DEST[S.dest][0]} (${km}km)`,0],["걸리는 날",d+"일",1]]; }
      if(s===5) return [["머무는 곳",S.trv===0?"역 · 원":"길가 주막",1]];
      const stn=Math.ceil(400/S.gap), totH=stn*S.hpp;
      return [["필요한 역",stn+"곳",0],["총 말 수",num(totH)+"마리",1]];
    },
    steps:[
      {n:"역·원·마패",k:"개념",h:"말을 바꾸는 역, 쉬어 가는 원, 증명하는 마패",
       b:`<p>조선은 한양에서 전국으로 뻗는 큰길에 약 <b>30리(12km 예시)</b>마다 <b>역(驛)</b>을 두었어요. 관리가 머무는 공용 숙소는 <b>원(院)</b>이었어요.</p><p>역에서 말을 빌릴 때는 청동 통행증 <b>마패(馬牌)</b>를 보여 주었어요.</p>`,
       scene:()=>{
         const y=part("courier1Post","y",-220,0,{kind:2,m:"acc",horses:3});
         const w=part("courier1Post","w",0,0,{kind:2,m:"card"});
         const m=part("courier1Pass","m",220,0,{w:78,d:32,h:96,kind:"mapae",m:"sun",horses:3,tag:"3마"});
         return {B:[y,w,m],L:[under(y,"역 (말 갈아타기)"),above(w,"원 (공용 숙소)"),under(m,"마패 (통행증)")],W:[link(y,w),link(w,m)]};
       }},
      {n:"마패의 말 수",k:"직접 해보기",h:"마패에 새긴 말 수만큼 역마를 빌려요",
       b:`<p>마패 앞면에는 말 그림이 1마리부터 여러 마리까지 새겨져 있었어요. 관직과 임무에 맞춰 정해진 수만큼만 말을 빌릴 수 있었어요.</p>`,
       c:S=>{
         const need=NEED[S.need][1], ok=S.hm>=need;
         return ctl(range("마패에 새긴 말 수","hm",S.hm,1,5,1,S.hm+"마패","1마패","5마패")+picks("출장 상황","need",NEED.map(n=>n[0]),S.need))+`<p>필요한 말은 <b>${need}마리</b>, 빌릴 수 있는 말은 <b>${S.hm}마리</b>예요. ${ok?(S.hm>need?"여유 있게 말을 빌릴 수 있어요.":"딱 맞게 빌려서 바로 출발해요."):"마패 말 수가 모자라서 짐이나 인원을 줄여야 해요."}</p>`;
       },
       scene:S=>{
         const need=NEED[S.need][1], ok=S.hm>=need;
         const mp=part("courier1Pass","mp",-215,0,{w:80,d:32,h:98,kind:"mapae",m:ok?"sun":"bad",horses:S.hm,tag:S.hm+"마"});
         const hs=seq(S.hm,i=>part("courier1Rider","jh"+i,-20+(i%3)*135,-65+Math.floor(i/3)*130,{w:64,d:40,h:52,rider:0,m:"acc",delay:i*35}));
         return {B:[mp,...hs],L:[under(mp,`${S.hm}마패`),{id:"ok",x:120,y:-100,z:52,dy:-30,text:ok?`${need}마리 필요 · 충분해요`:`${need}마리 필요 · ${need-S.hm}마리 부족`,tone:ok?"ok":"bad"}],V:[[-220,-100,100],[260,110,90]]};
       }},
      {n:"암행어사",k:"개념",h:"암행어사 마패도 원래는 역마 통행증이에요",
       b:`<p>이야기 속 <b>암행어사</b>가 “암행어사 출두요!” 하며 마패를 흔드는 장면이 유명하지만, 마패의 원래 쓰임은 역에서 말을 빌리는 통행증이에요.</p><p>실제로 신분을 밝힐 때는 마패와 함께 임금이 내린 임명장(봉서)과 지침서(사목)를 함께 보여 주었어요.</p>`,
       scene:()=>{
         const u=part("person","u",-230,0,{h:66,m:"violet"});
         const mp=part("courier1Pass","mp",-40,-60,{w:72,d:30,h:88,kind:"mapae",m:"sun",horses:3,tag:"마패"});
         const dc=part("doc","dc",-40,85,{w:54,d:22,h:68,m:"white"});
         const of=part("courier1Post","of",210,0,{kind:2,m:"navy"});
         return {B:[u,mp,dc,of],L:[under(u,"암행어사"),above(mp,"마패 (역마 이용)",{tone:"sun"}),under(dc,"봉서·사목 (임명장)"),under(of,"지방 관아")],W:[link(u,mp,{at:-130}),link(u,dc,{at:-130}),link(mp,of,{at:90}),link(dc,of,{at:90})]};
       }},
      {n:"땅과 사람",k:"직접 해보기",h:"역마다 말을 먹일 땅과 일꾼이 필요했어요",legend:SIM+" (역전·역졸 규모 예시 계산)",
       b:`<p>역에 말을 두려면 먹일 곡식이 나오는 땅(<b>역전</b>)과 말을 돌보는 사람(<b>역졸</b>)이 꼭 필요했어요. 말 수를 늘려 보세요.</p>`,
       c:S=>{
         const men=Math.round(S.hs*2*RGRD[S.rgrd][1]), field=Math.round(S.hs*1.5*RGRD[S.rgrd][1]);
         return ctl(range("역에 두는 말","hs",S.hs,5,25,5,S.hs+"마리","5마리","25마리")+picks("길 등급","rgrd",RGRD.map(g=>g[0]),S.rgrd))+`<p>예시로 밭 <b>${field}결</b> 안팎과 역졸 <b>${men}명</b>이 필요해요. ${men>=40?"사신 행차가 잦은 큰길 역은 역졸의 노역 부담이 매우 컸어요.":"작은 역이라도 해마다 말 먹이와 인력을 꾸준히 대야 했어요."}</p>`;
       },
       scene:S=>{
         const men=Math.round(S.hs*2*RGRD[S.rgrd][1]), field=Math.round(S.hs*1.5*RGRD[S.rgrd][1]);
         const fd=part("pad","fd",-210,0,{w:140,d:120,h:14,m:"green",text:`역전 ${field}`});
         const cr=part("crowd","cr",0,0,{n:Math.min(16,Math.max(4,Math.round(men/4))),m:"steel"});
         const yk=part("courier1Post","yk",220,0,{kind:2,m:men>=40?"bad":"acc",st:men>=40?"busy":"ok",horses:Math.min(4,Math.round(S.hs/6))});
         return {B:[fd,cr,yk],L:[under(fd,"말 먹일 땅 (역전)"),above(cr,`역졸 ${men}명`,{tone:"sun"}),under(yk,`말 ${S.hs}마리`)],W:[{...link(fd,cr),flow:go2(1.6,"green",2)},{...link(cr,yk),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"한양에서 지방",k:"직접 해보기",h:"한양에서 부산·의주까지 며칠 걸릴까요?",legend:SIM+" (거리·30리 간격·속도는 예시 값)",
       b:`<p>한양에서 지방으로 소식을 보내 봐요. 목적지와 이동 방식을 고르고, 역을 따라 한 칸씩 이어 보내 보세요.</p>`,
       c:S=>{
         const [nm,km]=DEST[S.dest], [mn,sp]=JSPD[S.jspd], hops=Math.max(1,Math.round(km/12)), d=days(km,sp);
         return ctl(picks("목적지 (예시)","dest",DEST.map(x=>x[0]),S.dest)+picks("이동 방식","jspd",JSPD.map(x=>x[0].split(" ")[0]),S.jspd)+GAP+playBtn("playJ","한양에서 소식 보내기",580))+`<p>한양→<b>${nm}</b>(${km}km, 약 ${hops}개 역): ${mn} 기준 <b>${d}일</b> 걸려요. ${S.hop===4?`${nm} 도착!`:`지금 ${S.hop*25}% 지점을 지나고 있어요.`}</p>`;
       },
       scene:S=>{
         const [nm,km]=DEST[S.dest], xs=[-260,-130,0,130,260], ys=[-20,25,-20,25,-20];
         const ps=xs.map((x,i)=>part("courier1Post","jp"+i,x,ys[i],{w:72,d:62,h:68,kind:2,m:i<S.hop?"green":i===S.hop?"sun":"acc",horses:i===S.hop?1:2}));
         const rd=part("courier1Rider","jr",xs[S.hop],ys[S.hop]-58,{w:68,d:42,h:58,foot:S.jspd===0?1:0,m:JSPD[S.jspd][2],pouch:1});
         const W=ps.slice(1).map((b,i)=>({...link(ps[i],b),tone:i<S.hop?"sun":"road",flow:i===S.hop-1?go2(1,"sun",2):null}));
         return {B:[...ps,rd],L:[under(ps[0],"한양"),under(ps[4],`${nm} (${km}km)`),above(rd,S.hop===4?`도착 (${days(km,JSPD[S.jspd][1])}일)`:`${Math.round(km*S.hop/4)}km`,{tone:S.hop===4?"ok":"sun"})],W,V:[[-285,-95,90],[285,95,90]]};
       }},
      {n:"길과 주막",k:"직접 해보기",h:"큰길과 역 주변에는 주막이 함께 자랐어요",
       b:`<p>역과 원은 주로 공무 여행자가 썼기 때문에, 일반 길손과 상인은 역 근처나 길목에 생긴 <b>주막</b>에서 쉬며 소식을 주고받았어요.</p>`,
       c:S=>ctl(picks("길 위의 사람","trv",TRV.map(t=>t[0]),S.trv))+`<p>${TRV[S.trv][1]}</p>`,
       r:`옛 사람들이 이 큰길을 따라 방향을 찾고 이동한 이야기는 ‘옛날 길찾기(wayfind)’에서 더 볼 수 있어요.`,
       scene:S=>{
         const u=part("person","u",-230,0,{h:64,m:TRV[S.trv][2]});
         const yk=part("courier1Post","yk",180,-115,{w:82,d:70,h:78,kind:2,m:S.trv===0?"acc":"off",st:S.trv===0?"ok":"off",horses:S.trv===0?2:0});
         const jm=part("courier1Post","jm",180,115,{w:82,d:70,h:74,kind:2,m:S.trv>0?"sun":"card"});
         return {B:[u,yk,jm],L:[under(u,TRV[S.trv][0]),above(yk,"역 · 원 (공무용)",{tone:S.trv===0?"ok":"mute"}),under(jm,"주막 (일반 길손)",{tone:S.trv>0?"sun":"mute"})],W:[{...link(u,yk,{at:-40}),tone:S.trv===0?"sun":"cut",flow:S.trv===0?go2(1.4,"sun",2):null},{...link(u,jm,{at:-40}),tone:S.trv>0?"sun":"road",flow:S.trv>0?go2(1.4,"green",2):null}]};
       }},
      {n:"소식의 비용",k:"직접 해보기",h:"빨라질수록 역과 말의 유지 비용이 커져요",legend:SIM+" (400km 예시 길 기준)",
       b:`<p>1장에서 본 모든 제국의 고민은 같아요. 역을 촘촘히 두고 말을 많이 채울수록 소식은 빨라지지만, 땅과 백성의 부담이 커져요.</p>`,
       c:S=>{
         const stn=Math.ceil(400/S.gap), totH=stn*S.hpp;
         const spd=Math.min(200,Math.round(40+1200/S.gap+S.hpp*3.5)), d=days(400,spd);
         return ctl(range("역 간격 (예시)","gap",S.gap,10,30,5,S.gap+"km","촘촘히","넓게")+range("역당 대기 말","hpp",S.hpp,3,12,3,S.hpp+"마리","적게","넉넉히"))+`<p>400km 길에 역 <b>${stn}곳</b>, 말 <b>${num(totH)}마리</b>가 필요하고 <b>${d}일</b> 걸려요. ${totH>240?"아주 빠르지만 유지 비용이 막대해요.":d>=4?"비용은 가볍지만 급한 소식을 보내기엔 느려요.":"속도와 비용 사이에서 균형을 맞춘 편이에요."}</p>`;
       },
       scene:S=>{
         const stn=Math.ceil(400/S.gap), totH=stn*S.hpp;
         const spd=Math.min(200,Math.round(40+1200/S.gap+S.hpp*3.5)), d=days(400,spd);
         const y=part("courier1Post","y",-210,0,{kind:2,m:"acc",horses:Math.min(4,Math.round(S.hpp/3))});
         const b1=part("bar","b1",10,0,{w:74,d:64,h:Math.max(14,d*26),m:d>=4?"bad":"green",grow:1});
         const b2=part("bar","b2",200,0,{w:74,d:64,h:Math.max(14,totH*0.36),m:totH>240?"bad":"sun",grow:1});
         return {B:[y,b1,b2],L:[under(y,`역 ${stn}곳`),above(b1,`도착 ${d}일`,{tone:d>=4?"bad":"ok"}),above(b2,`말 ${num(totH)}마리`,{tone:totH>240?"bad":"sun"})],V:[[200,0,185]]};
       }}
    ]
  };
})();
