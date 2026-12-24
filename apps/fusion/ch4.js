"use strict";
/* ═════════ 4장 전용 부품 (이름은 fusion4로 시작) ═════════ */
{
  const q=v=>v.toFixed(1);
  // 레이저 표적 연료 알갱이: rad(크기 0.25~1), beams(빔 수), shell(겉껍질), hot(점화 0~1), asym(찌그러짐 0~1)
  ART.fusion4Pellet=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, cz=h*.56, [a,b]=P(cx,cy,cz), r=Math.min(w,d)*(o.rad??.72)*.34;
    const m=mat(o,"acc"), asym=o.asym||0, hot=o.hot||0, bm=o.beams||0;
    let s=cyl(cx,cy,0,w*.26,8,MAT.steel)+cyl(cx,cy,8,3.2,Math.max(4,cz-r-10),MAT.steel);
    if(o.shell){
      const ro=r*1.45;
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(ro)}" style="fill:rgba(238,176,74,.14);stroke:var(--sun-d);stroke-dasharray:4 4;stroke-width:1.6"/>`;
      for(let i=0;i<8;i++){
        const g=i*Math.PI/4, x1=a+Math.cos(g)*(ro+2), y1=b+Math.sin(g)*(ro+2), x2=a+Math.cos(g)*(ro+11), y2=b+Math.sin(g)*(ro+11);
        s+=`<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:var(--sun-d);stroke-width:1.8"/>`;
      }
    }
    if(bm>0){
      const R2=Math.min(w,d)*.48;
      for(let i=0;i<bm;i++){
        const g=bm===1?Math.PI:bm===2?i*Math.PI:i*2*Math.PI/bm-Math.PI/6;
        const x1=a+Math.cos(g)*R2, y1=b+Math.sin(g)*R2, x2=a+Math.cos(g)*(r+2), y2=b+Math.sin(g)*(r+2);
        s+=`<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:#ff6b4a;stroke-width:${bm>6?2.2:3.2}"/>`;
        s+=`<circle class="n" cx="${q(x1)}" cy="${q(y1)}" r="3.4" style="fill:#24304a"/>`;
      }
    }
    const rx=r*(1+asym*.42), ry=r*(1-asym*.28);
    if(asym>.25){
      const jx=a+rx*.85, jy=b-ry*.35;
      s+=`<path class="n" d="M${q(jx)} ${q(jy)} L${q(jx+22*asym)} ${q(jy-14*asym)} L${q(jx+15*asym)} ${q(jy+6*asym)} Z" style="fill:#ff8552;opacity:.88"/>`;
    }
    s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:${m[1]}"/>`;
    s+=`<ellipse class="n" cx="${q(a-rx*.25)}" cy="${q(b-ry*.25)}" rx="${q(rx*.42)}" ry="${q(ry*.35)}" style="fill:${m[0]};opacity:.75"/>`;
    if(hot>.05){
      s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*(.26+.34*hot))}" style="fill:#ffe27a;opacity:${(.45+.55*hot).toFixed(2)}"/>`;
      s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*(.12+.18*hot))}" style="fill:#ffffff;opacity:${(.6+.4*hot).toFixed(2)}"/>`;
    }
    if(o.txt) s+=`<text x="${q(a)}" y="${q(b+1)}" font-size="${o.fs||15}" style="fill:${hot>.5?"#23211d":"#fff"}">${esc(o.txt)}</text>`;
    return s;
  };
  SIZE.fusion4Pellet=[124,124,120];

  // 양파 껍질 별 / 붕괴 중심핵 / 초신성 / 중성자별 / 블랙홀
  const SHELLS=["#f6c967","#ee964b","#55a66d","#4a9f9b","#5482c4","#8e72c9","#4b5563"];
  ART.fusion4Star=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, cz=h*.54, [a,b]=P(cx,cy,cz), mode=o.mode||"onion", R=Math.min(w,d)*(o.rad??.88)*.42;
    let s=disc(cx,cy,0,R*.62,"rgba(20,30,50,.15)",NOL);
    if(mode==="bh"){
      s+=`<ellipse cx="${q(a)}" cy="${q(b+2)}" rx="${q(R*1.12)}" ry="${q(R*.34)}" transform="rotate(-18 ${q(a)} ${q(b+2)})" style="fill:none;stroke:#f59e0b;stroke-width:6"/>`;
      s+=`<ellipse cx="${q(a)}" cy="${q(b+2)}" rx="${q(R*.92)}" ry="${q(R*.24)}" transform="rotate(-18 ${q(a)} ${q(b+2)})" style="fill:none;stroke:#fde68a;stroke-width:2.6"/>`;
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.48)}" style="fill:#111318;stroke:#f59e0b;stroke-width:2"/>`;
      return s;
    }
    if(mode==="ns"){
      s+=`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(R*.96)}" ry="${q(R*.42)}" transform="rotate(24 ${q(a)} ${q(b)})" style="fill:none;stroke:#7cc4ff;stroke-width:1.8;stroke-dasharray:4 4"/>`;
      s+=`<line class="i" x1="${q(a-R*.78)}" y1="${q(b-R*.9)}" x2="${q(a+R*.78)}" y2="${q(b+R*.9)}" style="stroke:#bae6fd;stroke-width:5.5;opacity:.85"/>`;
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.32)}" style="fill:#38bdf8"/>`;
      s+=`<circle class="n" cx="${q(a-3)}" cy="${q(b-3)}" r="${q(R*.15)}" style="fill:#f0f9ff"/>`;
      return s;
    }
    if(mode==="sn"){
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*1.04)}" style="fill:rgba(239,108,53,.18);stroke:#ef6c35;stroke-width:2.4;stroke-dasharray:6 4"/>`;
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.72)}" style="fill:rgba(251,191,36,.35);stroke:#f59e0b;stroke-width:2"/>`;
      for(let i=0;i<10;i++){
        const g=i*Math.PI/5, x1=a+Math.cos(g)*R*.42, y1=b+Math.sin(g)*R*.42, x2=a+Math.cos(g)*R*1.12, y2=b+Math.sin(g)*R*1.12;
        s+=`<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:#f97316;stroke-width:2.2"/>`;
      }
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.34)}" style="fill:#fffbeb"/>`;
      return s;
    }
    const n=Math.max(1,Math.min(7,o.layers||5)), hi=o.hi??-1;
    s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R)}" style="fill:${SHELLS[0]}"/>`;
    s+=`<path class="n" d="M${q(a)} ${q(b-R)} A${q(R)} ${q(R)} 0 0 0 ${q(a-R)} ${q(b)} L${q(a)} ${q(b)} Z" style="fill:rgba(255,255,255,.24)"/>`;
    // 오른쪽 아래 단면을 잘라 안쪽 껍질 표시
    for(let i=0;i<n;i++){
      const ri=R*(1-i/Math.max(n+.6,2.2)), on=i===hi;
      s+=`<path d="M${q(a)} ${q(b)} L${q(a)} ${q(b-ri)} A${q(ri)} ${q(ri)} 0 0 1 ${q(a+ri)} ${q(b+ri*.28)} Z" style="fill:${SHELLS[i]};stroke:${on?"#fff":"#23211d"};stroke-width:${on?2.8:1.3}"/>`;
    }
    if(hi>=0&&hi<n){
      const ri=R*(1-hi/Math.max(n+.6,2.2));
      s+=`<circle class="i" cx="${q(a)}" cy="${q(b)}" r="${q(ri)}" style="fill:none;stroke:#fff;stroke-width:2;stroke-dasharray:3 3;opacity:.8"/>`;
    }
    if(mode==="collapse"){
      for(let i=0;i<6;i++){
        const g=i*Math.PI/3, x1=a+Math.cos(g)*(R+15), y1=b+Math.sin(g)*(R+15), x2=a+Math.cos(g)*(R*.46), y2=b+Math.sin(g)*(R*.46);
        s+=`<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:var(--bad);stroke-width:2.8"/>`;
      }
    }
    if(o.txt) s+=`<text x="${q(a-R*.36)}" y="${q(b+R*.35)}" font-size="${o.fs||14}" style="fill:#23211d">${esc(o.txt)}</text>`;
    return s;
  };
  SIZE.fusion4Star=[144,144,140];

  // 원자핵 모형: cntP(양성자 공), cntN(중성자 공), sym(원소 기호), beta(베타 붕괴), inc(들어오는 중성자)
  ART.fusion4Nucleus=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, cz=h*.54, [a,b]=P(cx,cy,cz), np=Math.max(1,Math.min(10,o.cntP??4)), nn=Math.max(0,Math.min(12,o.cntN??5));
    const tot=np+nn, m=mat(o,"steel");
    let s=cyl(cx,cy,0,w*.38,9,m);
    if(o.st==="bad"||o.st==="busy"){
      s+=`<circle class="i" cx="${q(a)}" cy="${q(b)}" r="34" style="fill:none;stroke:${o.st==="bad"?"var(--bad)":"var(--sun-d)"};stroke-width:2.2;stroke-dasharray:5 4"/>`;
    }
    const balls=[];
    for(let i=0;i<tot;i++){
      const ang=i*2.39996, rr=i===0?0:Math.min(24,8.2*Math.sqrt(i));
      const isP=i<np;
      balls.push({bx:a+Math.cos(ang)*rr,by:b+Math.sin(ang)*rr*.86,isP});
    }
    balls.sort((u,v)=>u.by-v.by);
    for(const u of balls){
      s+=`<circle cx="${q(u.bx)}" cy="${q(u.by)}" r="7.2" style="fill:${u.isP?"#d9534f":"#5b7fa6"}"/>`;
      s+=`<circle class="n" cx="${q(u.bx-2.1)}" cy="${q(u.by-2.2)}" r="2.2" style="fill:rgba(255,255,255,.55)"/>`;
    }
    if(o.inc){
      s+=`<line class="i" x1="${q(a-44)}" y1="${q(b-6)}" x2="${q(a-23)}" y2="${q(b-2)}" style="stroke:#5b7fa6;stroke-width:2.4"/>`;
      s+=`<circle cx="${q(a-44)}" cy="${q(b-6)}" r="6" style="fill:#7ea6cf"/>`;
    }
    if(o.beta){
      s+=`<line class="i" x1="${q(a+16)}" y1="${q(b-12)}" x2="${q(a+43)}" y2="${q(b-30)}" style="stroke:var(--sun-d);stroke-width:2.6"/>`;
      s+=`<circle cx="${q(a+44)}" cy="${q(b-31)}" r="4.5" style="fill:var(--sun)"/>`;
    }
    if(o.sym){
      s+=`<rect x="${q(a-18)}" y="${q(b+20)}" width="36" height="19" rx="7" style="fill:#24304a;stroke:#fff;stroke-width:1.4"/>`;
      s+=`<text x="${q(a)}" y="${q(b+30)}" font-size="12.5" style="fill:#fff">${esc(o.sym)}</text>`;
    }
    return s;
  };
  SIZE.fusion4Nucleus=[104,104,104];
}

/* ═════════ 1. 레이저로 순식간에 누르기 ═════════ */
const LASERICF=(()=>{
  const BM=[1,2,4,12], BM_L=["1방향","2방향","4방향","사방(12방향)"];
  const tau=S=>S.rr/S.vv*1000; // R[μm] / v[km/s] * 1000 = ps
  const gain=S=>S.eout/S.ein;
  const wallQ=S=>(S.eff/100)*S.q;
  const asymYield=err=>Math.max(2,Math.round(100*Math.exp(-err/9)));
  return {
    id:"laser-icf",title:"레이저로 순식간에 누르기",sub:"오래 가두는 대신, 사방에서 빛을 쏴 순식간에 압축해요.",legend:SIM,key:"레이저 핵융합 관성 가둠 ICF NIF 점화 반작용 이득",
    init:()=>({step:0,bm:3,pw:3,rr:50,vv:1000,ein:2.05,eout:3.15,eff:1,q:1.5,err:0}),
    acts:{nif:S=>{ S.ein=2.05; S.eout=3.15; }},
    goals:[["관성 가둠의 발상",0],["사방 조준과 반작용 압축",1],["아주 짧은 가둠 시간 계산",3],["2022년 NIF 이득과 전체 전기 기준",4],["대칭이 깨질 때의 문제",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["연료 크기","약 2 mm",0],["가두는 방식","관성 가둠",1]];
      if(s===1) return [["레이저 방향",BM_L[S.bm],1],["모양",S.bm===3?"둥글게 압축":"한쪽으로 밀림",0]];
      if(s===2) return [["겉이 날아가는 세기",S.pw+"단계",0],["안쪽 압력",["약함","보통","강함","매우 강함","극한"][S.pw-1],1]];
      if(s===3) return [["반지름 / 퍼지는 속력",`${S.rr} μm / ${num(S.vv)} km/s`,0],["머무는 시간",num1(tau(S))+" ps",1]];
      if(s===4) return [["표적 이득 Q",gain(S).toFixed(2),1],["결과",gain(S)>=1?"넣은 빛보다 큼":"모자람",gain(S)>=1?1:0]];
      if(s===5) return [["레이저 효율 × 이득",`${S.eff}% × ${S.q}`,0],["전기 대비 이득",wallQ(S).toFixed(2),1]];
      return [["빔 어긋남",S.err+"%",0],["예상 반응량",asymYield(S.err)+"%",1]];
    },
    steps:[
      {n:"관성 가둠",k:"개념",h:"순식간에 눌러 불을 붙여요",legend:EX,
       b:`<p>토카막이 옅은 플라스마를 오래 가둔다면, <b>레이저 핵융합</b>은 깨알만 한 연료 알갱이를 사방에서 눌러 순식간에 태워요.</p><p>흩어지기 전의 짧은 관성을 써서 <b>관성 가둠</b>이라고 해요.</p>`,
       r:`optics 앱에서 본 레이저는 빛을 한 방향으로 아주 강하게 모아 좁은 표적에 에너지를 쏟아요.`,
       scene:()=>{
         const p=part("fusion4Pellet","pel",0,0,{rad:.82,beams:8,shell:1,hot:.55}), ck=part("clock","ck",-210,10,{t:.05,w:72,d:72,h:86}), br=part("bar","den",210,0,{h:135,m:"sun",grow:1});
         return {B:[ck,p,br],L:[under(ck,"찰나의 시간"),above(p,"지름 약 2 mm 알갱이",{tone:"sun"}),above(br,"아주 높은 밀도")],W:[link(ck,p),link(p,br)]};
       }},
      {n:"빔 개수",k:"직접 해보기",h:"사방에서 고르게 쏴야 모여요",legend:EX,
       b:`<p>풍선을 한쪽에서만 치면 옆으로 날아갈 뿐이에요. 레이저 빔 방향을 늘려 보며 알갱이가 어떻게 눌리는지 봐요.</p>`,
       c:S=>ctl(picks("레이저 방향","bm",BM_L,S.bm))+`<p>${["한쪽에서 쏘면 알갱이가 밀려나기만 해요.","양쪽에서 누르면 납작한 빈대떡처럼 옆으로 새요.","네 방향이면 틈새로 연료가 삐져나와요.","사방에서 고르게 쏴야 공 모양을 지키며 작아져요."][S.bm]}</p>`,
       r:`미국 국립점화시설(NIF)은 192개 레이저 빔을 작은 금 통 안에 쏴 X선으로 바꾼 뒤 알갱이를 고르게 둘러싸요.`,
       scene:S=>{
         const asym=[.85,.6,.35,0][S.bm], rad=[.92,.85,.72,.52][S.bm], hot=S.bm===3?.75:0;
         const p=part("fusion4Pellet","pel",0,0,{beams:BM[S.bm],asym,rad,hot,m:S.bm===3?"acc":"bad"});
         return {B:[p],L:[above(p,S.bm===3?"사방에서 고르게 압축!":"옆으로 밀려나고 있어요",{tone:S.bm===3?"ok":"bad"}),under(p,`빔 ${BM[S.bm]}방향`)]};
       }},
      {n:"반작용",k:"직접 해보기",h:"겉이 날아가며 속을 눌러요",legend:EX,
       b:`<p>강한 빛을 맞은 알갱이 겉면이 순식간에 기체가 되어 밖으로 튀어나가요. <b>로켓 원리</b>처럼 그 반작용이 속을 안쪽으로 꽉 눌러요.</p>`,
       c:S=>ctl(range("레이저 세기","pw",S.pw,1,5,1,S.pw+"단계","약하게","아주 세게"))+`<p>${S.pw<3?"겉면이 약하게 날아가 속이 아직 크게 줄지 않았어요.":S.pw<5?"겉이 빠르게 튀어나가며 안쪽 연료가 세게 눌려요.":"초속 수백 km로 안으로 몰리며 중심 온도와 압력이 치솟아요."}</p>`,
       r:`로켓이 연료를 뒤로 뿜어 앞으로 나아가듯, 공 모양 겉껍질이 사방으로 날아가면 속은 중심으로 몰려요.`,
       scene:S=>{
         const p=part("fusion4Pellet","pel",-40,0,{rad:1.0-.12*S.pw,shell:1,beams:8,hot:S.pw>3?.65:.15}), out=part("bar","ab",-240,0,{h:24+S.pw*24,m:"sun",grow:1}), inn=part("bar","pr",190,0,{h:18+S.pw*30,m:"acc",grow:1});
         return {B:[out,p,inn],L:[above(out,"겉이 날아가는 힘"),under(p,"연료 알갱이"),above(inn,"속을 누르는 압력",{tone:"sun"})],W:[{...link(p,out,{back:1}),flow:go2(2.2-.3*S.pw,"sun",2)},{...link(p,inn),flow:go2(2.2-.3*S.pw,"acc",2)}],V:[[190,0,185]]};
       }},
      {n:"머무는 시간",k:"직접 해보기",h:"퍼지기 전 찰나가 전부예요",legend:"시간 ≈ 압축 반지름 ÷ 퍼지는 속력으로 어림해요.",
       b:`<p>벽이나 자기장이 없으니, 눌린 연료가 스스로 터져 퍼지기 전까지만 반응해요. <b>1 ps</b>는 1조 분의 1초예요.</p>`,
       c:S=>ctl(range("압축된 반지름","rr",S.rr,20,100,10,S.rr+" μm","20 μm","100 μm")+range("퍼지는 속력","vv",S.vv,500,1500,100,num(S.vv)+" km/s","500","1,500"))+`<p>가둠 시간은 대략 <b>${num1(tau(S))} ps</b>예요. 눈 깜짝할 새보다 수십억 배 짧지만, 밀도가 아주 높아 반응이 일어나요.</p>`,
       scene:S=>{
         const t=tau(S), p=part("fusion4Pellet","pel",-200,0,{rad:.32+S.rr/160,hot:.7}), ck=part("clock","ck",15,0,{t:Math.min(.95,t/200),w:80,d:80,h:96}), b=part("bar","tm",230,0,{h:Math.max(8,t*.85),m:"acc",grow:1});
         return {B:[p,ck,b],L:[under(p,`반지름 ${S.rr} μm`),above(ck,"퍼지기 전 찰나",{tone:"mute"}),under(b,`${num1(t)} ps`,{tone:"sun"})],W:[link(p,ck),link(ck,b)],V:[[230,0,190]]};
       }},
      {n:"이득 계산",k:"직접 해보기",h:"넣은 빛보다 더 많은 에너지",legend:"이득 Q = 나온 핵융합 에너지 ÷ 연료에 쏜 레이저 에너지예요.",
       b:`<p>2022년 미국 국립점화시설(NIF)에서 레이저 약 <b>2.05 MJ</b>를 쏴 약 <b>3.15 MJ</b>를 얻었어요.</p>`,
       c:S=>ctl(range("레이저 에너지","ein",S.ein,1.0,3.0,0.05,S.ein.toFixed(2)+" MJ","1.0","3.0")+range("나온 에너지","eout",S.eout,0.5,5.0,0.05,S.eout.toFixed(2)+" MJ","0.5","5.0")+`<div class="picks" style="margin-top:6px"><button type="button" data-act="nif">2022년 NIF 값 맞추기</button></div>`)+`<p>표적 이득은 <b>${gain(S).toFixed(2)}</b>예요. ${gain(S)>=1?"연료에 닿은 빛보다 더 큰 에너지를 얻었어요.":"아직 쏜 빛보다 나온 에너지가 작아요."}</p>`,
       scene:S=>{
         const g=gain(S), b1=part("bar","in",-220,0,{h:15+S.ein*42,m:"sun",grow:1}), p=part("fusion4Pellet","pel",0,0,{rad:.62,beams:8,hot:g>=1?.95:.2}), b2=part("bar","out",220,0,{h:15+S.eout*32,m:g>=1?"green":"bad",grow:1});
         return {B:[b1,p,b2],L:[under(b1,`레이저 ${S.ein.toFixed(2)} MJ`),above(p,`Q = ${g.toFixed(2)}`,{tone:g>=1?"ok":"mute"}),under(b2,`핵융합 ${S.eout.toFixed(2)} MJ`,{tone:g>=1?"ok":"bad"})],W:[{...link(b1,p),flow:go2(1.4,"sun",2)},{...link(p,b2),flow:go2(1.4,g>=1?"green":"bad",2)}],V:[[220,0,185]]};
       }},
      {n:"전기 기준",k:"직접 해보기",h:"전체 전기 기준은 아직 멀어요",legend:"전체 이득 = 레이저 효율 × 표적 이득으로 간단히 계산했어요.",
       b:`<p>2022년 기록은 <b>레이저 빛 기준</b>이에요. 빛을 만들려 쓴 전기는 약 300 MJ나 돼요(효율 약 1% 미만).</p>`,
       c:S=>ctl(range("레이저 전기 효율","eff",S.eff,1,15,1,S.eff+"%","1%","15%")+range("표적 이득 Q","q",S.q,1.5,60,1.5,num1(S.q)+"배","1.5배","60배"))+`<p>전기 대비 이득은 <b>${wallQ(S).toFixed(2)}배</b>예요. ${wallQ(S)>=3?"발전 효율을 빼도 전기를 남길 가능성이 보여요.":"레이저 효율과 표적 이득을 함께 크게 높여야 해요."}</p>`,
       r:`발전소는 1초에 여러 번 알갱이를 쏴야 해요. 레이저 발전은 아직 연구 중이에요.`,
       scene:S=>{
         const wq=wallQ(S), t=part("tower","pw",-260,0,{icon:"bolt",m:"navy"}), h=part("hub","las",-85,0,{m:"sun",icon:"bolt"}), p=part("fusion4Pellet","pel",95,0,{rad:.56,beams:6,hot:wq>=1?.85:.25}), b=part("bar","net",265,0,{h:Math.min(175,8+wq*26),m:wq>=3?"green":wq>=1?"sun":"bad",grow:1});
         return {B:[t,h,p,b],L:[above(t,"들어간 전기"),under(h,`효율 ${S.eff}%`),above(p,`표적 ${num1(S.q)}배`),under(b,`전체 ${wq.toFixed(2)}배`,{tone:wq>=3?"ok":"bad"})],W:[{...link(t,h),flow:go2(1.6,"sun",2)},{...link(h,p),flow:go2(1.4,"acc",1)},{...link(p,b),flow:go2(1.4,wq>=3?"green":"bad",2)}],V:[[265,0,185]]};
       }},
      {n:"고른 조준",k:"직접 해보기",h:"조금만 어긋나도 식어 버려요",legend:"흔들림에 따라 반응량이 줄어드는 모습을 보인 예시 모형이에요.",
       b:`<p>알갱이를 원래 지름의 수십 분의 1로 줄여야 해요. 레이저 세기가 한쪽만 조금 달라도 <b>주름이 커지며</b> 중심이 식어요.</p>`,
       c:S=>ctl(range("빔 세기 어긋남","err",S.err,0,25,1,S.err+"%","완벽히 고름","25% 어긋남"))+`<p>예상 핵융합 반응량은 최대치의 <b>${asymYield(S.err)}%</b>예요. ${S.err<=3?"매우 고르게 눌려 가운데가 뜨겁게 불붙어요.":S.err<=10?"찌그러짐이 커져 중심 에너지가 바깥으로 새기 시작해요.":"모양이 크게 무너져 점화 온도에 닿기 어려워요."}</p>`,
       r:`알갱이 표면도 머리카락 굵기의 수천 분의 1 수준으로 매끈하게 만들어야 찌그러짐을 줄일 수 있어요.`,
       scene:S=>{
         const y=asymYield(S.err), p=part("fusion4Pellet","pel",-100,0,{rad:.62,beams:8,asym:S.err/25,hot:y/100,m:y>60?"acc":"bad"}), b=part("bar","yd",160,0,{h:8+y*1.5,m:y>60?"green":y>25?"sun":"bad",grow:1});
         return {B:[p,b],L:[under(p,S.err?`어긋남 ${S.err}%`:"완벽 대칭"),above(b,`반응량 ${y}%`,{tone:y>60?"ok":"bad"})],W:[link(p,b)],V:[[160,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 2. 얼마나 눌러야 불붙을까 ═════════ */
const COMPRESS=(()=>{
  const RHO0=.25, R0=.1; // D-T 얼음 약 0.25 g/cm³, 초기 반지름 0.1 cm (1 mm)
  const rhoOf=cr=>RHO0*cr*cr*cr;
  const prOf=S=>S.rho*(S.rad/1e4); // rho[g/cm³] * rad[μm -> cm]
  const burn=pr=>pr/(pr+6);
  const REF=[["물",1,"teal"],["납",11.3,"steel"],["태양 중심",150,"sun"]];
  return {
    id:"compress-calc",title:"얼마나 눌러야 불붙을까",sub:"반지름을 줄일수록 밀도와 ρR이 커져 연료가 잘 타요.",legend:SIM,key:"압축 밀도 세제곱 ρR 알파 입자 타는 비율 핫스팟 대칭",
    init:()=>({step:0,cr:5,k:10,rho:250,rad:50,th:30,pr:3.0,dist:0}),
    goals:[["반지름과 밀도의 세제곱 관계",0],["밀도와 반지름의 곱 ρR",2],["0.3 g/cm² 점화 문턱과 타는 비율",3],["가운데 핫스팟 점화",5],["대칭이 깨질 때 손실",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["반지름",`1 / ${S.cr}`,0],["밀도 배수",num(S.cr**3)+"배",1]];
      if(s===1) return [["압축 D-T 밀도",num1(rhoOf(S.k))+" g/cm³",1],["배수",num(S.k**3)+"배",0]];
      if(s===2) return [["밀도 × 반지름",prOf(S).toFixed(2)+" g/cm²",1],["반지름",S.rad+" μm",0]];
      if(s===3){ const v=S.th/100; return [["ρR",v.toFixed(2)+" g/cm²",0],["자체 가열",v>=.3?"가능해요":"새어 나가요",1]]; }
      if(s===4) return [["ρR",S.pr.toFixed(1)+" g/cm²",0],["타는 비율",pct(burn(S.pr)),1]];
      if(s===5) return [["가열 방식","가운데 핫스팟",1],["에너지 절약","훨씬 적게 듦",0]];
      const effPr=Math.max(.1,3*(1-S.dist/120));
      return [["유효 ρR",effPr.toFixed(2)+" g/cm²",0],["타는 비율",pct(burn(effPr)),1]];
    },
    steps:[
      {n:"부피와 밀도",k:"직접 해보기",h:"반지름이 줄면 밀도가 치솟아요",
       b:`<p>공의 부피는 반지름의 <b>세제곱</b>에 비례해요. 질량이 그대로일 때 반지름을 줄이면 빽빽한 정도(밀도)가 무섭게 치솟아요.</p>`,
       c:S=>ctl(range("반지름을 몇 분의 1로?","cr",S.cr,1,12,1,`1 / ${S.cr}`,"그대로","1 / 12"))+`<p>부피는 <b>1 / ${num(S.cr**3)}</b>이 되고, 밀도는 <b>${num(S.cr**3)}배</b>로 뛰어요. ${S.cr>=10?"반지름을 10분의 1 이하로 줄이자 밀도가 1,000배를 넘겼어요!":"슬라이더를 오른쪽으로 밀어 10분의 1까지 줄여 보세요."}</p>`,
       r:`질량은 그대로인데 공간이 가로·세로·높이 세 방향으로 모두 줄어들기 때문에 세제곱 효과가 생겨요.`,
       scene:S=>{
         const p0=part("fusion4Pellet","p0",-210,0,{rad:.9,m:"steel"}), p1=part("fusion4Pellet","p1",10,0,{rad:Math.max(.26,.9/Math.pow(S.cr,.48)),hot:S.cr>=8?.75:.15,m:"acc"}), b=part("bar","den",215,0,{h:10+Math.log10(S.cr**3+1)*46,m:"sun",grow:1});
         return {B:[p0,p1,b],L:[under(p0,"원래 크기"),under(p1,`1 / ${S.cr}`),above(b,`밀도 ${num(S.cr**3)}배`,{tone:"sun"})],W:[{...link(p0,p1),arrow:1},link(p1,b)],V:[[215,0,185]]};
       }},
      {n:"천 배 확인",k:"직접 해보기",h:"지름 1/10이면 밀도 1,000배",legend:"높이는 한 칸에 10배씩 커지는 눈금이에요. 초기 D-T 얼음은 약 0.25 g/cm³예요.",
       b:`<p>처음 D-T 얼음 밀도는 물보다 가벼운 약 <b>0.25 g/cm³</b>예요. 지름을 몇 분의 1로 줄였는지 골라 다른 물질과 견줘 봐요.</p>`,
       c:S=>ctl(pickN("지름 압축 비율","k",[1,2,5,10],S.k,"분의 1"))+`<p>압축된 D-T 밀도는 약 <b>${num1(rhoOf(S.k))} g/cm³</b>(원래의 ${num(S.k**3)}배)예요. ${S.k===10?"납(11.3)은 물론 태양 중심(약 150)보다도 더 빽빽해요!":S.k===5?"벌써 납보다 훨씬 빽빽해졌어요. 10분의 1도 눌러 보세요.":"아직은 비교적 느슨해요. 더 눌러 보세요."}</p>`,
       scene:S=>{
         const d=rhoOf(S.k), vals=[...REF.map(r=>r[1]),d], names=[...REF.map(r=>r[0]),"압축 D-T"];
         const B=chart(vals.map(v=>Math.max(.2,Math.log10(v)+1)),{sp:142,w:78,d:70,unit:44,id:"cmp",tone:i=>i===3?"acc":REF[i][2]});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${names[i]} ${num1(vals[i])}`,{tone:i===3?"sun":"mute"}))};
       }},
      {n:"ρR 곱셈",k:"직접 해보기",h:"밀도와 반지름의 곱 ρR",
       b:`<p>핵융합이 이어지려면 밀도(<b>ρ</b>)와 반지름(<b>R</b>)의 곱 <b>ρR</b>이 커야 입자가 빠져나가기 전에 부딪혀요.</p>`,
       c:S=>ctl(range("압축 밀도 ρ","rho",S.rho,50,600,50,S.rho+" g/cm³","50","600")+range("압축 반지름 R","rad",S.rad,20,120,10,S.rad+" μm","20 μm","120 μm"))+`<p>ρ × R = <b>${prOf(S).toFixed(2)} g/cm²</b>예요. ${prOf(S)>=.3?"0.3 g/cm² 이상이라 헬륨 핵이 열을 남겨요.":"0.3 g/cm² 미만이라 열이 금방 새어 나가요."}</p>`,
       r:`안개가 짙고 두꺼울수록 빛이 못 지나가듯, ρR이 클수록 에너지를 잘 붙잡아요.`,
       scene:S=>{
         const pr=prOf(S), p=part("fusion4Pellet","pel",-130,0,{rad:.34+S.rad/190,hot:pr>=.3?.75:.15,m:pr>=.3?"acc":"steel"}), b=part("bar","pr",165,0,{h:Math.min(180,8+pr*30),m:pr>=.3?"sun":"bad",grow:1});
         return {B:[p,b],L:[above(p,`${S.rho} × ${S.rad} μm`),under(b,`ρR = ${pr.toFixed(2)} g/cm²`,{tone:pr>=.3?"sun":"bad"})],W:[link(p,b)],V:[[165,0,190]]};
       }},
      {n:"점화 문턱",k:"직접 해보기",h:"0.3 g/cm²을 넘어야 불붙어요",legend:"D-T 연료 기준 대략적인 문턱값이에요.",
       b:`<p>D-T 반응에서 나온 헬륨 핵(알파 입자)이 연료 밖으로 도망치지 않고 안에서 멈추려면 ρR이 대략 <b>0.3 g/cm² 이상</b>이어야 해요.</p>`,
       c:S=>{ const v=S.th/100, ok=v>=.3; return ctl(range("ρR 값","th",S.th,5,100,5,v.toFixed(2)+" g/cm²","0.05","1.00"))+`<p>${ok?"헬륨 핵이 연료 안에서 멈추며 주변을 더 데워요. <b>스스로 타오르는 점화</b>의 첫 문턱을 넘었어요!":"연료가 너무 얇아서 헬륨 핵이 열을 남기지 못하고 그냥 빠져나가요."}</p>`; },
       r:`2장에서 배운 로슨 조건이 레이저 핵융합에서는 밀도와 반지름의 곱 ρR 조건으로 모습을 바꾼 거예요.`,
       scene:S=>{
         const v=S.th/100, ok=v>=.3, p=part("fusion4Pellet","pel",-90,0,{rad:.45+v*.35,hot:ok?.95:.15,shell:ok?1:0,m:ok?"acc":"steel"}), out=part("pad","esc",185,0,{w:120,d:96,h:12,m:ok?"green":"bad",text:ok?"열 가둠":"열 탈출"});
         return {B:[p,out],L:[above(p,`ρR = ${v.toFixed(2)}`,{tone:ok?"ok":"bad"}),under(out,ok?"알파 입자 붙잡음":"밖으로 새어 나감")],W:[{...link(p,out),tone:ok?"cut":"road",flow:ok?null:go2(1,"bad",3)}]};
       }},
      {n:"타는 비율",k:"직접 해보기",h:"연료 중 얼마나 탈지 계산해요",legend:"타는 비율 ≈ ρR ÷ (ρR + 6) 어림식으로 계산했어요.",
       b:`<p>연료가 흩어지기 전에 실제로 핵융합하는 비율은 보통 <b>ρR ÷ (ρR + 6)</b>로 어림해요. ρR을 키워 보며 타는 비율을 재 봐요.</p>`,
       c:S=>{ const f=burn(S.pr); return ctl(range("전체 연료의 ρR","pr",S.pr,0.3,12.0,0.3,S.pr.toFixed(1)+" g/cm²","0.3","12.0"))+`<p>${S.pr.toFixed(1)} ÷ (${S.pr.toFixed(1)} + 6) = <b>${pct(f)}</b>가 타요. ${S.pr<1?"점화는 시작되지만 연료 대부분이 타기 전에 흩어져요.":S.pr<6?"실제 레이저 핵융합 목표는 보통 ρR 약 3 안팎(약 33%)이에요.":"절반 이상을 태우려면 ρR이 6을 넘겨야 해서 압축이 훨씬 어려워요."}</p>`; },
       scene:S=>{
         const f=burn(S.pr), p=part("fusion4Pellet","pel",-200,0,{rad:.6,hot:Math.min(1,f*1.5+.2)}), b1=part("bar","bu",30,0,{h:Math.max(8,f*180),m:"sun",grow:1}), b2=part("bar","lf",200,0,{h:Math.max(8,(1-f)*180),m:"steel",grow:1});
         return {B:[p,b1,b2],L:[under(p,`ρR ${S.pr.toFixed(1)}`),above(b1,`탄 연료 ${pct(f)}`,{tone:"sun"}),under(b2,`남은 연료 ${pct(1-f)}`,{tone:"mute"})],W:[link(p,b1)],V:[[200,0,190]]};
       }},
      {n:"핫스팟",k:"개념",h:"가운데만 뜨겁게, 둘레는 차갑게",legend:EX,
       b:`<p>장작 더미를 통째로 불에 달구려면 기름이 너무 많이 들어요. 대신 <b>가운데 작은 점(핫스팟)</b>만 뜨겁게 달궈 불을 붙여요.</p><p>핫스팟에서 불이 붙으면 연소 물결이 차갑고 빽빽한 바깥 연료로 순식간에 번져 나가요.</p>`,
       r:`이 방식을 중심 점화(핫스팟 점화)라고 해요. 연료 전체를 달구는 것보다 레이저 에너지를 크게 아낄 수 있어요.`,
       scene:()=>{
         const a=part("fusion4Pellet","all",-180,0,{rad:.76,hot:.9,m:"bad",txt:"전체"}), b=part("fusion4Pellet","hs",160,0,{rad:.76,shell:1,hot:.65,m:"teal",txt:"중심"});
         return {B:[a,b],L:[above(a,"전체 가열: 에너지 과다",{tone:"bad"}),under(a,"모두 뜨겁게"),above(b,"가운데만 점화: 효율적",{tone:"ok"}),under(b,"둘레는 차갑고 빽빽하게")]};
       }},
      {n:"대칭 깨짐",k:"직접 해보기",h:"찌그러지면 뜨거운 속이 새요",legend:"찌그러짐에 따른 유효 ρR 감소를 보인 예시 모형이에요.",
       b:`<p>손아귀로 물풍선을 누를 때 손가락 사이에 틈이 있으면 물이 삐져나가요. <b>대칭이 깨지면</b> 뜨거운 속이 얇은 곳으로 새어 나가요.</p>`,
       c:S=>{ const effPr=Math.max(.1,3*(1-S.dist/120)); return ctl(range("대칭 깨짐 정도","dist",S.dist,0,100,5,S.dist+"%","완벽한 공","크게 찌그러짐"))+`<p>유효 ρR이 <b>${effPr.toFixed(2)} g/cm²</b>로 줄어 타는 비율이 <b>${pct(burn(effPr))}</b>가 됐어요. ${S.dist<20?"둥글게 눌려 핫스팟이 잘 갇혀 있어요.":S.dist<60?"차가운 껍질이 안으로 파고들어 중심이 식고 있어요.":"연료가 찢어져 불이 번지기 전에 꺼져 버려요."}</p>`; },
       scene:S=>{
         const effPr=Math.max(.1,3*(1-S.dist/120)), f=burn(effPr);
         const p=part("fusion4Pellet","pel",-110,0,{rad:.68,shell:1,asym:S.dist/100,hot:Math.max(0,1-S.dist/70),m:S.dist<30?"acc":"bad"}), b=part("bar","bf",165,0,{h:8+f*300,m:S.dist<30?"green":S.dist<65?"sun":"bad",grow:1});
         return {B:[p,b],L:[under(p,S.dist<20?"대칭 유지":"뜨거운 속 누출"),above(b,`타는 비율 ${pct(f)}`,{tone:S.dist<30?"ok":"bad"})],W:[link(p,b)],V:[[165,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 3. 별 속의 양파 껍질 ═════════ */
const ONIONSHELL=(()=>{
  // 태양 질량 약 25배 별의 핵연소 단계 예시값 (질량마다 크게 달라요)
  const ST=[
    {el:"수소",sym:"H",to:"헬륨(He)",T:"약 4천만 K",tk:.4,life:"약 700만 년",days:2.55e9,z:1},
    {el:"헬륨",sym:"He",to:"탄소·산소",T:"약 2억 K",tk:2,life:"약 50만 년",days:1.82e8,z:2},
    {el:"탄소",sym:"C",to:"네온·마그네슘",T:"약 8억 K",tk:8,life:"약 600년",days:2.19e5,z:6},
    {el:"네온",sym:"Ne",to:"산소·마그네슘",T:"약 15억 K",tk:15,life:"약 1년",days:365,z:10},
    {el:"산소",sym:"O",to:"규소·황",T:"약 20억 K",tk:20,life:"약 6개월",days:180,z:8},
    {el:"규소",sym:"Si",to:"철(Fe) 무리",T:"약 35억 K",tk:35,life:"약 하루 안팎",days:1,z:14}
  ];
  const LAY=[...ST.map(s=>({n:s.el,sym:s.sym,info:`${s.to} 생성 · ${s.T}`})),{n:"철 중심핵",sym:"Fe",info:"더 이상 핵융합 불가"}];
  // 핵자당 결합 에너지 (MeV, 널리 알려진 측정값)
  const BE=[["H-1",0],["He-4",7.07],["C-12",7.68],["O-16",7.98],["Si-28",8.45],["Fe-56",8.79],["U-238",7.57]];
  return {
    id:"onion-shell",title:"별 속의 양파 껍질",sub:"무거운 별 속에서는 가벼운 원소부터 철까지 차례로 층을 이뤄요.",legend:"별 질량별 수명은 태양 약 25배 별 기준 예시값이에요.",key:"양파 껍질 핵연소 수소 헬륨 탄소 네온 산소 규소 철 결합 에너지",
    init:()=>({step:0,stg:0,lay:0,tf:0,ls:0,el:5}),
    goals:[["수소 다음 헬륨 연소",0],["여섯 단계 차례로 쌓기",1],["무거울수록 높아지는 온도",3],["확 짧아지는 단계별 수명",4],["철에서 멈추는 결합 에너지",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바깥층","수소 연소",0],["가운데","헬륨 연소",1]];
      if(s===1) return [["지금 타는 연료",ST[S.stg].el,1],["만드는 원소",ST[S.stg].to,0]];
      if(s===2) return [["고른 층",LAY[S.lay].n,1],["상태",LAY[S.lay].info,0]];
      if(s===3) return [["연료",ST[S.tf].el,0],["필요한 온도",ST[S.tf].T,1]];
      if(s===4) return [["연료",ST[S.ls].el,0],["수명(예시값)",ST[S.ls].life,1]];
      if(s===5) return [["원자핵",BE[S.el][0],0],["핵자당 결합 에너지",BE[S.el][1].toFixed(2)+" MeV",1]];
      return [["중심핵","철(Fe)",1],["핵융합 에너지","0 (멈춤)",1]];
    },
    steps:[
      {n:"수소 다음",k:"개념",h:"수소가 다 타면 헬륨이 타요",legend:EX,
       b:`<p>가운데 수소가 바닥나면 핵융합이 잠시 멈추고 중심이 중력에 눌려 수축해요. 그러면서 온도가 <b>약 2억 K</b>까지 오르면 이번엔 헬륨이 타요.</p><p>그 바깥에서는 남아 있는 수소가 껍질처럼 계속 타요.</p>`,
       scene:()=>{
         const st=part("fusion4Star","st",-100,0,{layers:2,hi:1}), b1=part("bar","t1",115,0,{h:36,m:"sun",grow:1}), b2=part("bar","t2",245,0,{h:125,m:"acc",grow:1});
         return {B:[st,b1,b2],L:[under(st,"수소 껍질 + 헬륨 핵"),under(b1,"수소 약 4천만 K"),above(b2,"헬륨 약 2억 K",{tone:"sun"})],W:[link(st,b1)],V:[[245,0,170]]};
       }},
      {n:"차례로 태우기",k:"직접 해보기",h:"무거운 별은 여섯 단계를 이어가요",
       b:`<p>태양보다 8배 이상 무거운 별은 헬륨 뒤에도 <b>탄소·네온·산소·규소</b>를 차례로 태우며 안쪽에 새 층을 쌓아요.</p>`,
       c:S=>ctl(picks("태우는 단계","stg",ST.map(x=>x.el),S.stg))+`<p><b>${ST[S.stg].el}</b>가 타서 <b>${ST[S.stg].to}</b>을 만들어요. 온도는 ${ST[S.stg].T}쯤이에요. ${S.stg===5?"드디어 가운데에 타지 않는 <b>철 중심핵</b>이 쌓였어요!":"오른쪽 버튼을 차례로 눌러 안쪽 층을 쌓아 보세요."}</p>`,
       scene:S=>{
         const st=part("fusion4Star","st",-90,0,{layers:S.stg+2,hi:S.stg}), b=part("chip","prd",185,0,{m:S.stg===5?"steel":"sun",text:ST[S.stg].sym,fs:24});
         return {B:[st,b],L:[under(st,`양파 ${S.stg+2}겹`),above(b,`${ST[S.stg].el} → ${ST[S.stg].to}`,{tone:"sun"})],W:[{...link(st,b),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"양파 단면",k:"직접 해보기",h:"층마다 다른 원소가 동시에 타요",
       b:`<p>규소까지 타고 나면 별 속은 <b>양파 껍질</b>처럼 여러 겹이 돼요. 각 층을 골라 어떤 일이 벌어지는지 살펴봐요.</p>`,
       c:S=>ctl(picks("들여다볼 층","lay",LAY.map(x=>x.sym),S.lay))+`<p><b>${LAY[S.lay].n}</b> 층이에요. ${LAY[S.lay].info}. ${S.lay===6?"가장 안쪽의 철은 불이 꺼진 채 무게만 계속 늘어요.":"바깥일수록 가볍고 온도가 낮으며, 안쪽일수록 무겁고 뜨거워요."}</p>`,
       r:`실제 양파 껍질의 두께는 일정하지 않아요. 바깥 수소층이 부피 대부분을 차지하고, 안쪽 무거운 층들은 중심에 좁게 모여 있어요.`,
       scene:S=>{
         const st=part("fusion4Star","st",-100,0,{layers:7,hi:S.lay}), n=part("fusion4Nucleus","nuc",180,0,{cntP:Math.min(10,1+S.lay),cntN:Math.min(12,S.lay*2),sym:LAY[S.lay].sym,st:S.lay===6?"bad":"ok"});
         return {B:[st,n],L:[under(st,"무거운 별의 단면"),above(n,LAY[S.lay].n,{tone:S.lay===6?"bad":"sun"}),under(n,LAY[S.lay].info)],W:[link(st,n)]};
       }},
      {n:"필요한 온도",k:"직접 해보기",h:"무거울수록 더 뜨거워야 해요",legend:"단계별 중심 온도는 대략적인 값이에요.",
       b:`<p>원자핵의 양성자가 많을수록 서로 밀어내는 힘(쿨롱 장벽)이 세져요. 그래서 다음 연료에 불을 붙이려면 훨씬 더 뜨거워야 해요.</p>`,
       c:S=>ctl(range("핵연소 단계","tf",S.tf,0,5,1,`${ST[S.tf].el} (${ST[S.tf].T})`,"수소","규소"))+`<p><b>${ST[S.tf].el}</b> 핵은 양성자가 ${ST[S.tf].z}개라 대략 <b>${ST[S.tf].T}</b>까지 올라야 합쳐져요. ${S.tf===5?"수소가 탈 때보다 거의 90배 가까이 뜨거워요!":"단계가 갈수록 막대가 가파르게 올라가요."}</p>`,
       scene:S=>{
         const B=chart(ST.map(x=>x.tk),{sp:88,w:56,d:62,unit:4.8,id:"tp",tone:i=>i===S.tf?"sun":i>3?"bad":"acc"});
         return {B,L:[above(B[S.tf],`${ST[S.tf].el} ${ST[S.tf].T}`,{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"짧아지는 수명",k:"직접 해보기",h:"수백만 년에서 하루 안팎으로",legend:"태양 약 25배 별의 예시값이에요. 별 질량마다 달라요. 높이는 자릿수 눈금이에요.",
       b:`<p>안쪽으로 갈수록 한 번에 나오는 에너지는 줄고, 중성미자로 열이 쏟아져 나가요. 그래서 <b>갈수록 미친 듯이 빨리</b> 태워요.</p>`,
       c:S=>ctl(range("핵연소 단계","ls",S.ls,0,5,1,`${ST[S.ls].el} · ${ST[S.ls].life}`,"수소","규소"))+`<p><b>${ST[S.ls].el}</b> 단계는 예시값으로 <b>${ST[S.ls].life}</b>쯤 걸려요. ${S.ls===5?"수백만 년 산 별이 마지막 규소 연소는 단 하루 안팎 만에 끝내요!":"오른쪽으로 갈수록 수명이 자릿수 단위로 뚝뚝 떨어져요."}</p>`,
       r:`이 수명은 태양 질량 25배 별을 예로 든 값이에요. 질량이 다른 별은 단계마다 걸리는 시간이 달라요.`,
       scene:S=>{
         const B=chart(ST.map(x=>Math.log10(x.days)+.6),{sp:86,w:54,d:60,unit:18,id:"lf",tone:i=>i===S.ls?"sun":"violet"});
         return {B,L:[above(B[S.ls],`${ST[S.ls].el}: ${ST[S.ls].life}`,{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"철의 벽",k:"직접 해보기",h:"철은 합쳐도 에너지를 못 내요",legend:"실제 원자핵 측정값(핵자당 결합 에너지, MeV)이에요.",
       b:`<p>원자핵이 얼마나 단단히 묶였는지 보여 주는 곡선이에요. 막대가 <b>더 높은 쪽</b>으로 옮겨 갈 때만 에너지가 나와요.</p>`,
       c:S=>ctl(range("원자핵 고르기","el",S.el,0,6,1,`${BE[S.el][0]} (${BE[S.el][1].toFixed(2)} MeV)`,"H-1","U-238"))+`<p>${S.el<5?`<b>${BE[S.el][0]}</b>은 철보다 낮아서 합치며 올라갈 때 에너지가 나와요.`:S.el===5?"<b>철-56</b>은 꼭대기 근처예요. 합쳐도 쪼개도 에너지를 얻지 못하고 오히려 써야 해요.":"<b>우라늄-238</b>은 철보다 무거워서 쪼개며(핵분열) 올라갈 때 에너지가 나와요."}</p>`,
       r:`particle 앱에서 본 결합 에너지 꼭대기가 바로 철과 니켈 근처예요. 그래서 별의 핵융합은 철에서 끝나요.`,
       scene:S=>{
         const B=chart(BE.map(x=>x[1]+.4),{sp:78,w:48,d:56,unit:18.5,id:"be",tone:i=>i===S.el?"sun":i===5?"bad":"acc"});
         return {B,L:[above(B[S.el],`${BE[S.el][0]} ${BE[S.el][1].toFixed(2)} MeV`,{tone:"sun"}),...(S.el!==5?[under(B[5],"꼭대기 철-56",{tone:"bad"})]:[])],V:[[0,0,190]]};
       }},
      {n:"철 중심핵",k:"개념",h:"불이 꺼진 철 공이 가운데 쌓여요",legend:EX,
       b:`<p>규소가 타며 만든 철이 별 한가운데 쌓이지만, 철은 더 이상 핵융합으로 열을 내지 못해요. 결국 <b>무거운 중력</b>만 계속 커져요.</p><p>잠시 전자가 밀어내는 힘으로 버티지만, 무게가 한계를 넘는 순간 대폭발이 시작돼요.</p>`,
       scene:()=>{
         const st=part("fusion4Star","st",-110,0,{layers:7,hi:6}), sf=part("safe","fe",165,0,{m:"navy",icon:"lock",w:84,d:72,h:84});
         return {B:[st,sf],L:[under(st,"쌓이는 철 중심핵"),above(sf,"핵융합 종료",{tone:"bad"}),under(sf,"무게만 계속 증가")],W:[{...link(st,sf),tone:"bad",arrow:1}]};
       }}
    ]
  };
})();

/* ═════════ 4. 중심핵이 무너질 때 ═════════ */
const COLLAPSE=(()=>{
  const LIM=1.4, MSUN=1.989e30, G=6.674e-11;
  // 중력 결합 에너지 어림 E ≈ (3/5) G M² / R (단위: 10^46 J)
  const eg46=(m,rkm)=>0.6*G*(m*MSUN)**2/(rkm*1e3)/1e46;
  const COL=[{t:"0.0초",r:"약 3,000 km",sc:.94,note:"지구만 한 철 중심핵이 버티기를 포기해요."},{t:"0.4초",r:"약 600 km",sc:.66,note:"안쪽으로 초속 수만 km로 떨어져요."},{t:"0.8초",r:"약 80 km",sc:.42,note:"양성자와 전자가 눌려 중성자가 돼요."},{t:"1.0초",r:"약 10 km",sc:.28,note:"도시 하나 크기의 초고밀도 중성자 공이 돼요!"}];
  const rem=m=>m<8?0:m<20?1:2;
  const REM=[["백색왜성","철 중심핵까지 가지 않아 중심핵 붕괴 초신성이 일어나지 않아요."],["중성자별","반지름 약 10 km로 뭉친 초고밀도 중성자별이 남아요."],["블랙홀","중성자 힘도 중력을 못 이겨 빛마저 못 나오는 블랙홀이 돼요."]];
  return {
    id:"core-collapse",title:"중심핵이 무너질 때",sub:"철 중심핵이 한계를 넘으면 1초 만에 무너져 초신성이 터져요.",legend:SIM,key:"찬드라세카르 한계 중심핵 붕괴 중력 에너지 중성미자 초신성 중성자별 블랙홀",
    init:()=>({step:0,cm:1.2,ci:0,gm:1.4,gr:10,ns:70,sm:14}),
    goals:[["1.4 태양 질량 한계",0],["1초 만의 급격한 수축",1],["풀려나는 중력 에너지 계산",2],["중성미자가 가져가는 99%",3],["남는 천체: 중성자별과 블랙홀",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["철 중심핵 질량",S.cm.toFixed(1)+" 태양 질량",0],["상태",S.cm>=LIM?"붕괴 시작!":"버티는 중",1]];
      if(s===1) return [["흐른 시간",COL[S.ci].t,0],["중심핵 반지름",COL[S.ci].r,1]];
      if(s===2) return [["풀려난 중력 에너지",`약 ${eg46(S.gm,S.gr).toFixed(1)} × 10⁴⁶ J`,1],["최종 반지름",S.gr+" km",0]];
      if(s===3) return [["중성미자 몫",S.ns+"%",1],["나머지(폭발·빛)",(100-S.ns)+"%",0]];
      if(s===4) return [["겉껍질 폭발","약 1%",1],["보이는 빛","약 0.01%",0]];
      if(s===5) return [["처음 별 질량",`약 ${S.sm} 태양 질량`,0],["남는 천체",REM[rem(S.sm)][0],1]];
      return [["흩어진 원소","O · Si · Fe 등",1],["역할","다음 별의 재료",0]];
    },
    steps:[
      {n:"버티는 한계",k:"직접 해보기",h:"1.4 태양 질량을 넘으면 무너져요",legend:"한계 질량은 별의 성분에 따라 조금 달라져요(약 1.4 태양 질량).",
       b:`<p>불이 꺼진 철 중심핵은 전자가 서로 겹치지 않으려는 힘으로 중력을 버텨요. 하지만 질량이 <b>약 1.4 태양 질량</b>을 넘으면 무너져요.</p>`,
       c:S=>ctl(range("철 중심핵 질량","cm",S.cm,0.8,1.8,0.1,S.cm.toFixed(1)+" 태양 질량","0.8","1.8"))+`<p>${S.cm<LIM?"아직은 전자가 밀어내는 압력이 중력을 버티고 있어요.":"한계를 넘겼어요! 중력이 압력을 이기며 중심핵이 순식간에 무너져 내려요."}</p>`,
       r:`이 한계를 찬드라세카르 한계라고 해요. 백색왜성에도 똑같이 적용되는 중요한 경계예요.`,
       scene:S=>{
         const bad=S.cm>=LIM, st=part("fusion4Star","st",-130,0,{mode:bad?"collapse":"onion",layers:7,hi:6}), b1=part("bar","grv",100,0,{h:20+S.cm*90,m:"bad",grow:1}), b2=part("bar","prs",235,0,{h:Math.min(146,20+Math.min(S.cm,1.4)*90),m:bad?"steel":"acc",grow:1});
         return {B:[st,b1,b2],L:[under(st,bad?"붕괴 시작!":"균형 유지",{tone:bad?"bad":"ok"}),above(b1,"중력"),above(b2,"버티는 압력")],V:[[235,0,190]]};
       }},
      {n:"1초의 추락",k:"직접 해보기",h:"1초 안에 약 10 km로 줄어요",legend:EX,
       b:`<p>무너지기 시작하면 멈출 틈이 없어요. <b>1초도 안 되는 시간</b>에 지구만 한 철 중심핵이 작은 도시 크기로 쪼그라들어요.</p>`,
       c:S=>ctl(picks("시간 따라 보기","ci",COL.map(c=>c.t),S.ci))+`<p>반지름 <b>${COL[S.ci].r}</b>. ${COL[S.ci].note}</p>`,
       r:`너무 강하게 눌려 원자 속 전자와 양성자가 합쳐져 중성자와 중성미자로 바뀌어요.`,
       scene:S=>{
         const c=COL[S.ci], st=part("fusion4Star","st",-120,0,{mode:S.ci===3?"ns":"collapse",layers:7,hi:6,rad:c.sc}), ck=part("clock","ck",90,0,{t:.06+S.ci*.3,w:82,d:82,h:96}), b=part("bar","rd",245,0,{h:[160,90,34,12][S.ci],m:S.ci===3?"acc":"sun",grow:1});
         return {B:[st,ck,b],L:[under(st,c.r,{tone:"sun"}),above(ck,c.t),above(b,"반지름")],W:[link(st,ck)],V:[[245,0,185]]};
       }},
      {n:"중력 에너지",k:"직접 해보기",h:"무너지며 약 10⁴⁶ J이 풀려나요",legend:"공의 중력 결합 에너지 어림식 0.6 × G M² ÷ R로 계산했어요.",
       b:`<p>중심핵이 수천 km에서 약 10 km로 주저앉으며 <b>엄청난 중력 에너지</b>가 한꺼번에 풀려나요.</p>`,
       c:S=>ctl(range("중심핵 질량","gm",S.gm,1.2,2.0,0.1,S.gm.toFixed(1)+" 태양 질량","1.2","2.0")+range("최종 반지름","gr",S.gr,10,30,2,S.gr+" km","10 km","30 km"))+`<p>풀려나는 에너지는 대략 <b>${eg46(S.gm,S.gr).toFixed(1)} × 10⁴⁶ J</b>이에요. 태양이 100억 년 동안 낼 빛 에너지의 100배가 넘어요!</p>`,
       scene:S=>{
         const e=eg46(S.gm,S.gr), st=part("fusion4Star","st",-130,0,{mode:"collapse",layers:7,hi:6,rad:.38+S.gr/45}), b=part("bar","eg",165,0,{h:Math.min(185,18+e*28),m:"sun",grow:1});
         return {B:[st,b],L:[under(st,`${S.gm.toFixed(1)} 태양 질량 · ${S.gr} km`),above(b,`약 ${e.toFixed(1)} × 10⁴⁶ J`,{tone:"sun"})],W:[{...link(st,b),flow:go2(1.2,"sun",3)}],V:[[165,0,195]]};
       }},
      {n:"에너지 나누기",k:"직접 해보기",h:"거의 99%는 중성미자가 가져가요",legend:"초신성 에너지 배분을 직접 맞춰 보는 막대예요.",
       b:`<p>풀려난 약 10⁴⁶ J의 에너지는 누가 가져갈까요? 슬라이더로 <b>중성미자의 몫</b>을 실제 비율에 가깝게 맞춰 보세요.</p>`,
       c:S=>ctl(range("중성미자가 가져가는 비율","ns",S.ns,50,99,1,S.ns+"%","50%","99%"))+`<p>${S.ns>=98?"맞아요! 거의 <b>99%</b>를 중성미자가 가져가요. 겉껍질을 날리는 데는 약 1%, 눈부신 빛은 약 0.01%뿐이에요.":"더 오른쪽으로 밀어 보세요. 눈에 보이는 빛과 폭발은 전체의 아주 작은 조각뿐이에요."}</p>`,
       r:`particle 앱에서 본 중성미자는 물질을 거의 그냥 통과해서, 빽빽한 별 속에서도 가장 먼저 빠져나와요.`,
       scene:S=>{
         const rest=100-S.ns, b1=part("bar","nu",-175,0,{h:10+S.ns*1.75,m:"violet",grow:1}), b2=part("bar","ki",20,0,{h:10+rest*1.75,m:"sun",grow:1}), b3=part("bar","lt",215,0,{h:Math.max(6,rest*.18),m:"acc",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`중성미자 ${S.ns}%`,{tone:S.ns>=98?"ok":"sun"}),above(b2,`겉껍질 폭발 ${rest}%`),under(b3,"빛은 약 0.01%")],V:[[0,0,200]]};
       }},
      {n:"폭발과 충격파",k:"개념",h:"나머지 1%가 겉을 날려 보내요",legend:EX,
       b:`<p>중성자 밀도에 닿은 중심핵이 튕겨 나오고, 빠져나가는 중성미자의 약 1%가 충격파를 밀어 올려 <b>초신성 폭발</b>이 일어나요.</p><p>빛은 전체의 0.01% 남짓인데도 은하 하나만큼 밝게 빛나요.</p>`,
       r:`cosmos 앱에서 본 초신성 폭발이 바로 이 장면이에요. 양파 껍질에 쌓아 둔 원소들이 이때 우주로 흩어져요.`,
       scene:()=>{
         const sn=part("fusion4Star","sn",0,0,{mode:"sn"}), p1=part("pack","o1",-225,-95,{text:"O",m:"acc"}), p2=part("pack","o2",225,-95,{text:"Si",m:"violet"}), p3=part("pack","o3",-225,115,{text:"C",m:"green"}), p4=part("pack","o4",225,115,{text:"Fe",m:"sun"});
         return {B:[sn,p1,p2,p3,p4],L:[above(sn,"초신성 충격파",{tone:"sun"})],W:[p1,p2,p3,p4].map(p=>({...link(sn,p),flow:go2(1.4,"sun",1)}))};
       }},
      {n:"남는 천체",k:"직접 해보기",h:"중성자별이나 블랙홀이 남아요",legend:"경계 질량은 대략적인 값이며 별의 성분과 질량 손실에 따라 달라져요.",
       b:`<p>폭발 뒤 한가운데에 무엇이 남을지는 <b>처음 별의 질량</b>이 크게 좌우해요. 슬라이더로 질량을 바꿔 판정해 봐요.</p>`,
       c:S=>{ const r=rem(S.sm); return ctl(range("처음 별 질량","sm",S.sm,4,36,2,`태양의 ${S.sm}배`,"4배","36배"))+`<p>남는 천체: <b>${REM[r][0]}</b>. ${REM[r][1]}</p>`; },
       r:`보통 태양의 약 8~20배 별은 중성자별을, 대략 20배 이상 아주 무거운 별은 블랙홀을 남긴다고 봐요.`,
       scene:S=>{
         const r=rem(S.sm), st=part("fusion4Star","rem",0,0,{mode:["onion","ns","bh"][r],layers:3});
         return {B:[st],L:[above(st,REM[r][0],{tone:r===2?"bad":r===1?"sun":"mute"}),under(st,`처음 별: 태양의 ${S.sm}배`)]};
       }},
      {n:"씨앗 뿌리기",k:"개념",h:"별의 마지막이 새 별의 재료예요",legend:EX,
       b:`<p>초신성이 뿜어낸 산소·규소·철 같은 원소는 성간 구름에 섞여요. 오랜 뒤 그 구름이 다시 뭉치면 <b>새 별과 암석 행성</b>이 태어나요.</p><p>그렇다면 철보다 더 무거운 금이나 우라늄은 어떻게 만들어질까요?</p>`,
       scene:()=>{
         const sn=part("fusion4Star","sn",-230,0,{mode:"sn"}), cl=part("pad","cl",0,0,{w:150,d:120,h:14,m:"violet",text:"성간 구름"}), gl=part("globe","gl",240,0);
         return {B:[sn,cl,gl],L:[under(sn,"초신성"),above(cl,"무거운 원소 확산"),under(gl,"다음 세대 행성")],W:[{...link(sn,cl),flow:go2(1.4,"sun",2)},{...link(cl,gl),flow:go2(1.4,"acc",2)}]};
       }}
    ]
  };
})();

/* ═════════ 5. 중성자를 잡아 무거워져요 ═════════ */
const NEUTRONCAP=(()=>{
  const EL={26:"Fe",27:"Co",28:"Ni",29:"Cu",30:"Zn"}, ELK={26:"철",27:"코발트",28:"니켈",29:"구리",30:"아연"};
  // 작은 핵종 지도(Z=26~29, N=30~36)의 안정 핵종 집합
  const STABLE=new Set(["26,30","26,31","26,32","27,32","28,30","28,32","28,33","28,34","28,36","29,34","29,36"]);
  const isOk=(z,n)=>STABLE.has(`${z},${n}`);
  const DEC=[{z:26,n:33,ok:0,msg:"철-59는 중성자가 너무 많아 불안정해요. 베타 붕괴를 눌러 보세요."},{z:27,n:32,ok:1,msg:"중성자 하나가 양성자로 바뀌어 <b>코발트-59</b>가 됐어요! 원소 번호가 1 올랐어요."},{z:27,n:33,ok:0,msg:"코발트에 중성자가 하나 더 붙은 코발트-60이에요. 다시 불안정해졌어요."},{z:28,n:32,ok:1,msg:"한 번 더 베타 붕괴해 <b>니켈-60</b>이 됐어요! 이렇게 계단처럼 무거워져요."}];
  // s-과정 경로와 r-과정 경로
  const SPATH=[[26,30],[26,31],[26,32],[26,33],[27,32],[27,33],[28,32]];
  const RPATH=[[26,30],[26,32],[26,34],[26,36],[27,35],[28,34],[29,33]];
  const gridScene=(curZ,curN,trail=[])=>{
    const B=[], L=[], ts=new Set(trail.map(([z,n])=>`${z},${n}`));
    for(let z=26;z<=29;z++) for(let n=30;n<=36;n++){
      const x=(n-33)*66, y=(27.5-z)*66, now=z===curZ&&n===curN, vis=ts.has(`${z},${n}`), ok=isOk(z,n);
      B.push({id:`g_${z}_${n}`,x:x-26,y:y-26,z:0,w:52,d:52,h:now?42:vis?22:ok?14:6,top:`${EL[z]}`,ts:13,tone:now?"sun":vis?"acc":ok?"":"ghost"});
    }
    L.push({id:"cur",x:20,y:-205,z:54,dy:-28,text:`${ELK[curZ]}-${curZ+curN} (${isOk(curZ,curN)?"안정":"불안정"})`,tone:isOk(curZ,curN)?"ok":"bad"});
    L.push({id:"axn",x:0,y:200,z:0,dy:34,text:"중성자 수 N 증가 →",tone:"mute"});
    L.push({id:"axz",x:285,y:0,z:0,dy:20,text:"↑ 양성자 Z",tone:"mute"});
    const W=trail.length>1?[{p:trail.map(([z,n])=>[(n-33)*66,(27.5-z)*66,28]),tone:"sun",arrow:1,over:1}]:[];
    return {B,L,W,V:[[-260,-150,0],[240,180,60]]};
  };
  return {
    id:"neutron-capture",title:"중성자를 잡아 무거워져요",sub:"철보다 무거운 원소는 중성자 포획과 베타 붕괴로 만들어져요.",legend:SIM,key:"중성자 포획 베타 붕괴 핵종 지도 s-과정 r-과정 중성자별 충돌 금",
    init:()=>({step:0,add:0,ds:0,mz:26,mn:30,tr:[[26,30]],sp:0,flux:1,rt:0}),
    enter:S=>{ S.add=0; S.ds=0; S.mz=26; S.mn=30; S.tr=[[26,30]]; },
    acts:{
      addN:S=>{ if(S.add<3) S.add++; }, rstN:S=>{ S.add=0; },
      nextD:S=>{ S.ds=(S.ds+1)%4; },
      cap:S=>{ if(S.mn<36){ S.mn++; S.tr.push([S.mz,S.mn]); } },
      dec:S=>{ if(S.mz<29&&S.mn>30){ S.mz++; S.mn--; S.tr.push([S.mz,S.mn]); } },
      rstM:S=>{ S.mz=26; S.mn=30; S.tr=[[26,30]]; }
    },
    goals:[["철 이후 중성자가 필요한 이유",0],["중성자 잡기와 베타 붕괴",1],["핵종 지도 위를 직접 걷기",3],["느린 s-과정과 빠른 r-과정",4],["중성자별 충돌과 금의 기원",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["중성자 전하","0 (밀리지 않음)",1],["장벽","통과 가능",0]];
      if(s===1) return [["현재 핵종",`철-${56+S.add}`,1],["안정 여부",S.add<3?"안정":"불안정!",S.add===3?1:0]];
      if(s===2){ const d=DEC[S.ds]; return [["현재 원소",`${ELK[d.z]}-${d.z+d.n}`,1],["양성자 Z",d.z+"개",0]]; }
      if(s===3) return [["위치",`${ELK[S.mz]}-${S.mz+S.mn}`,1],["양성자 / 중성자",`${S.mz} / ${S.mn}`,0]];
      if(s===4){ const [z,n]=SPATH[S.sp]; return [["s-과정 위치",`${ELK[z]}-${z+n}`,1],["특징","안정 띠를 따라 천천히",0]]; }
      if(s===5){ const [z,n]=(S.flux?RPATH:SPATH)[S.rt]; return [["과정",S.flux?"빠른 r-과정":"느린 s-과정",1],["위치",`${ELK[z]}-${z+n}`,0]]; }
      return [["관측 연도","2017년",0],["핵심 과정","빠른 r-과정",1]];
    },
    steps:[
      {n:"전하 없는 열쇠",k:"개념",h:"중성자는 전기 벽을 지나가요",legend:EX,
       b:`<p>철은 합쳐도 에너지를 못 내고, 양성자가 많아 다른 양성자를 세게 밀어내요. 대신 <b>전하가 없는 중성자</b>는 전기 벽을 느끼지 않아 쑥 들어가요.</p>`,
       scene:()=>{
         const fe=part("fusion4Nucleus","fe",0,0,{cntP:6,cntN:7,sym:"Fe"}), pr=part("pack","pr",-225,0,{text:"양성자 +",m:"bad",w:68,d:44,h:34}), ne=part("pack","ne",225,0,{text:"중성자 0",m:"acc",w:68,d:44,h:34});
         return {B:[pr,fe,ne],L:[above(pr,"밀려남",{tone:"bad"}),under(fe,"철 원자핵"),above(ne,"쉽게 진입",{tone:"ok"})],W:[{...link(pr,fe),tone:"cut"},{...link(ne,fe),flow:go2(1.2,"acc",2)}]};
       }},
      {n:"중성자 잡기",k:"직접 해보기",h:"철 핵에 중성자를 붙여 봐요",
       b:`<p>철-56(양성자 26, 중성자 30)에 중성자를 붙이면 <b>같은 철</b>이지만 점점 무거워져요. 세 번째 중성자에서 무슨 일이 생길까요?</p>`,
       c:S=>ctl(`<div class="picks"><button type="button" data-act="addN">${S.add<3?"중성자 1개 잡기":"더 붙으면 바로 붕괴"}</button><button type="button" data-act="rstN">철-56으로 초기화</button></div>`)+`<p>지금은 <b>철-${56+S.add}</b>(중성자 ${30+S.add}개)예요. ${["아직 안정한 철-56이에요. 눌러서 중성자를 붙여 보세요.","철-57도 안정해요. 한 개 더 붙여 보세요.","철-58까지 안정해요. 한 개 더 붙이면요?","<b>철-59는 불안정해요!</b> 중성자가 너무 많아 스스로 바뀌려고 해요."][S.add]}</p>`,
       scene:S=>{
         const fe=part("fusion4Nucleus","fe",0,0,{cntP:5,cntN:5+S.add*2,sym:`Fe${56+S.add}`,inc:S.add<3?1:0,st:S.add===3?"bad":"ok"}), b=part("bar","nb",210,0,{h:30+S.add*42,m:S.add===3?"bad":"acc",grow:1});
         return {B:[fe,b],L:[above(fe,`철-${56+S.add}`,{tone:S.add===3?"bad":"sun"}),above(b,`중성자 ${30+S.add}개`)],W:[link(fe,b)],V:[[210,0,185]]};
       }},
      {n:"베타 붕괴",k:"직접 해보기",h:"베타 붕괴로 새 원소가 돼요",
       b:`<p>불안정한 핵 속 중성자 하나가 양성자와 전자로 바뀌는 일을 <b>베타 붕괴</b>라고 해요. 양성자 수가 1 늘며 <b>다음 원소</b>가 돼요.</p>`,
       c:S=>ctl(act("nextD",["베타 붕괴 일으키기","중성자 1개 더 잡기","베타 붕괴 일으키기","처음부터 다시"][S.ds]))+`<p>${DEC[S.ds].msg}</p>`,
       r:`particle 앱에서 배운 베타 붕괴가 바로 이것이에요. 이 과정을 반복하면 철에서 코발트, 니켈, 구리로 올라가요.`,
       scene:S=>{
         const d=DEC[S.ds], nu=part("fusion4Nucleus","nu",-40,0,{cntP:d.z-21,cntN:d.n-24,sym:EL[d.z],st:d.ok?"ok":"bad",beta:d.ok?1:0,inc:!d.ok?1:0}), b=part("pack","el",195,0,{text:`Z=${d.z} ${ELK[d.z]}`,m:d.ok?"green":"sun",w:88,d:48,h:40});
         return {B:[nu,b],L:[above(nu,`${ELK[d.z]}-${d.z+d.n}`,{tone:d.ok?"ok":"bad"}),under(b,d.ok?"새 원소 완성!":"붕괴 대기 중")],W:[{...link(nu,b),flow:d.ok?go2(1.3,"green",2):null}]};
       }},
      {n:"핵종 지도 걷기",k:"직접 해보기",h:"핵종 지도 위를 직접 걸어요",legend:"가로가 중성자 수 N, 세로가 양성자 수 Z인 핵종 지도예요. 불투명 칸이 안정 핵종이에요.",
       b:`<p><b>중성자 잡기</b>는 오른쪽(→), <b>베타 붕괴</b>는 왼쪽 위(↖) 한 칸이에요. 철-56에서 구리(Cu)까지 걸어가 보세요.</p>`,
       c:S=>ctl(`<div class="picks"><button type="button" data-act="cap">중성자 잡기 (→)</button><button type="button" data-act="dec">베타 붕괴 (↖)</button><button type="button" data-act="rstM">처음부터</button></div>`)+`<p>지금 위치는 <b>${ELK[S.mz]}-${S.mz+S.mn}</b>예요. ${S.mz>=29?"<b>구리(Cu)</b>까지 올라왔어요! 중성자 포획으로 원소 번호를 키웠어요.":isOk(S.mz,S.mn)?"안정한 칸이에요. 중성자를 잡아 오른쪽으로 가 보세요.":"불안정한 칸이에요! 베타 붕괴(↖)로 위쪽 원소로 올라가 보세요."}</p>`,
       scene:S=>gridScene(S.mz,S.mn,S.tr)},
      {n:"느린 s-과정",k:"직접 해보기",h:"안정 띠를 따라 천천히 걸어요",legend:"s-과정(느린 중성자 포획) 경로 예시예요.",
       b:`<p>늙은 거성 속에서는 중성자가 아주 드물게 와요. 불안정한 칸에 닿으면 <b>다음 중성자가 오기 전에</b> 베타 붕괴가 먼저 일어나요.</p>`,
       c:S=>ctl(range("s-과정 따라가기","sp",S.sp,0,6,1,`${S.sp+1} / 7단계`,"출발","도착"))+`<p>안정한 칸들 사이를 지그재그로 천천히 올라가요. 이 <b>s-과정</b>이 바륨, 스트론튬, 납 같은 원소를 많이 만들어요.</p>`,
       r:`s는 느리다는 뜻의 slow에서 왔어요. 늙은 별 속에서 수천 년에 걸쳐 천천히 일어나는 일이에요.`,
       scene:S=>gridScene(...SPATH[S.sp],SPATH.slice(0,S.sp+1))},
      {n:"빠른 r-과정",k:"직접 해보기",h:"중성자 폭풍 속을 단숨에 달려요",legend:"r-과정(빠른 중성자 포획)과 s-과정의 길 차이를 비교한 예시예요.",
       b:`<p>중성자가 쏟아지는 곳에서는 붕괴할 틈도 없이 중성자를 <b>연달아 붙잡은 뒤</b> 한꺼번에 위로 올라와요.</p>`,
       c:S=>ctl(picks("중성자 밀도","flux",["낮음 (s-과정)","아주 높음 (r-과정)"],S.flux)+GAP+range("시간 흐름","rt",S.rt,0,6,1,`${S.rt+1} / 7`,"시작","끝"))+`<p>${S.flux?"중성자가 넘쳐 오른쪽 불안정 구역까지 단숨에 치달린 뒤 왼쪽 위로 내려앉아요. <b>금·백금·우라늄</b>이 이 길로 만들어져요.":"중성자가 드물어 안정 띠를 벗어나지 못하고 한 칸씩 올라가요."}</p>`,
       scene:S=>{ const path=S.flux?RPATH:SPATH; return gridScene(...path[S.rt],path.slice(0,S.rt+1)); }},
      {n:"2017년 충돌",k:"개념",h:"중성자별 충돌에서 흔적을 찾았어요",legend:EX,
       b:`<p>2017년 두 <b>중성자별이 부딪히는 신호</b>(중력파와 빛)를 함께 관측했어요. 빛의 색과 밝기 변화에서 r-과정 원소가 생긴 뚜렷한 증거가 나왔어요.</p><p>금이나 백금 같은 원소는 이런 충돌 등에서 만들어진다고 보며 지금도 연구 중이에요.</p>`,
       r:`그 빛을 킬로노바라고 해요. 초신성 일부에서도 r-과정이 얼마나 일어나는지는 천문학자들이 계속 살피고 있어요.`,
       scene:()=>{
         const n1=part("fusion4Star","n1",-220,-85,{mode:"ns",rad:.75}), n2=part("fusion4Star","n2",-220,95,{mode:"ns",rad:.75}), au=part("fusion4Nucleus","au",35,0,{cntP:9,cntN:11,sym:"Au",m:"sun"}), mon=part("monitor","mon",245,0,{data:[.1,.25,.85,.95,.65,.42,.25],st:"busy"});
         return {B:[n1,n2,au,mon],L:[under(n2,"중성자별 충돌"),above(au,"금 등 r-과정 원소",{tone:"sun"}),above(mon,"2017년 빛·중력파 관측")],W:[{...link(n1,au),flow:go2(1.2,"sun",2)},{...link(n2,au),flow:go2(1.2,"sun",2)},link(au,mon)]};
       }}
    ]
  };
})();

/* ═════════ 6. 주기율표의 출처 지도 ═════════ */
const ORIGINMAP=(()=>{
  const SRCS=[{n:"빅뱅",m:"sun",t:"sun"},{n:"작은 별",m:"green",t:"ok"},{n:"큰 별·초신성",m:"acc",t:""},{n:"중성자별 충돌",m:"violet",t:"mute"}];
  // 대표 원소 8개의 주된 출처(간단화한 대표 출처)
  const TILES=[
    {sym:"H",k:"수소",ans:0},{sym:"He",k:"헬륨",ans:0},{sym:"C",k:"탄소",ans:1},{sym:"N",k:"질소",ans:1},
    {sym:"O",k:"산소",ans:2},{sym:"Si",k:"규소",ans:2},{sym:"Fe",k:"철",ans:2},{sym:"Au",k:"금",ans:3}
  ];
  const BODY=[{sym:"O",n:"산소",pct:65,src:2,txt:"몸무게의 약 65%예요. 물과 세포 속 산소는 큰 별이 만들고 초신성이 뿌렸어요."},{sym:"C",n:"탄소",pct:18,src:1,txt:"약 18%예요. 몸의 뼈대를 이루는 탄소는 작은 별과 큰 별에서 왔어요."},{sym:"H",n:"수소",pct:10,src:0,txt:"약 10%예요. 몸속 물의 수소 원자는 약 138억 년 전 빅뱅 때 태어난 원소예요."},{sym:"N",n:"질소",pct:3,src:1,txt:"약 3%예요. 단백질과 DNA 속 질소는 주로 죽어가는 작은 별이 내놓았어요."}];
  const CRUST=[{sym:"O",n:"산소",pct:46,txt:"암석 대부분이 규산염이라 지구 지각 무게의 약 46%가 산소예요."},{sym:"Si",n:"규소",pct:28,txt:"모래와 돌의 주성분인 규소가 약 28%예요. 큰 별의 산소 연소로 만들어져요."},{sym:"Al",n:"알루미늄",pct:8,txt:"약 8%예요. 큰 별과 초신성 폭발 속에서 흩어진 원소예요."},{sym:"Fe",n:"철",pct:5,txt:"지각의 약 5%, 지구 중심핵의 주성분이에요. 초신성이 우주에 뿌려 주었어요."}];
  const MIX=[
    {sym:"C",n:"탄소",a:"작은 별",b:"큰 별·초신성",p:65,txt:"탄소는 주로 죽어가는 작은 별이 만들지만, 큰 별과 초신성도 함께 보태요."},
    {sym:"Fe",n:"철",a:"백색왜성 초신성",b:"큰 별 초신성",p:60,txt:"철은 큰 별 폭발뿐 아니라 백색왜성이 터지는 초신성에서도 아주 많이 나와요."},
    {sym:"Ag",n:"은",a:"중성자별 충돌(r)",b:"늙은 별(s)",p:75,txt:"은처럼 철보다 무거운 원소는 r-과정과 s-과정이 함께 섞여 만들어져요."}
  ];
  const REV=[
    {q:"무거운 별이 가벼운 별보다 수명이 훨씬 짧아요.",ans:0,why:"1장: 질량이 크면 밝기가 급격히 커져(L ∝ M³·⁵) 연료를 훨씬 빨리 써요."},
    {q:"태양 중심 온도인데도 양성자가 전기 벽을 넘어요.",ans:1,why:"2장: 터널 효과 덕분에 확률이 높은 가모프 봉우리에서 핵융합이 일어나요."},
    {q:"수억 도 플라스마가 장치 벽에 닿지 않게 가둬요.",ans:2,why:"3장: 자기장 속 나선 운동을 이용해 도넛 모양 토카막에 가둬요."},
    {q:"철보다 무거운 금이 우주에서 만들어져요.",ans:3,why:"4장: 중성자별 충돌 같은 곳에서 빠른 중성자 포획(r-과정)이 일어나요."}
  ];
  const CHS=["1장 별의 균형","2장 융합 조건","3장 토카막","4장 별의 마지막"];
  const PRESET=["별은 중력과 압력의 균형으로 빛나고, 마지막에 원소를 우주로 뿌려요.","핵융합은 가벼운 핵을 합쳐 빛을 내고, 지상에서는 토카막과 레이저로 도전 중이에요.","빅뱅의 수소에서 시작해 별과 초신성, 중성자별 충돌이 주기율표를 채웠어요."];
  return {
    id:"origin-map",title:"주기율표의 출처 지도",sub:"우주 곳곳에서 태어난 원소들을 한눈에 묶고 앱 전체를 정리해요.",legend:EX,key:"주기율표 빅뱅 작은 별 큰 별 초신성 중성자별 충돌 원소 출처 정리",
    init:()=>({step:0,brush:0,cols:TILES.map(()=>-1),bp:0,ep:0,mx:0,rv:0,ra:-1,note:PRESET[0]}),
    acts:{
      fillAll:S=>{ S.cols=TILES.map(t=>t.ans); },
      clearAll:S=>{ S.cols=TILES.map(()=>-1); },
      paint:S=>{},
      useP0:S=>{ S.note=PRESET[0]; }, useP1:S=>{ S.note=PRESET[1]; }, useP2:S=>{ S.note=PRESET[2]; }
    },
    changed:(S,k)=>{
      if(k==="_tile"){ const i=S._tile; S.cols[i]=S.brush; }
      if(k==="rv"){ S.ra=-1; }
    },
    goals:[["빅뱅과 별이 맡은 원소",0],["주기율표 출처 직접 색칠하기",2],["우리 몸과 지구의 원소 출처",3],["섞여 있는 출처 이해하기",5],["별과 핵융합 전체 정리하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["빅뱅 원소","수소·헬륨",1],["비율(질량)","약 75% : 25%",0]];
      if(s===1) return [["주요 출처","4갈래",1],["무거운 원소","별과 충돌",0]];
      if(s===2){ const ok=TILES.filter((t,i)=>S.cols[i]===t.ans).length; return [["맞힌 칸",`${ok} / ${TILES.length}`,1],["지금 붓",SRCS[S.brush].n,0]]; }
      if(s===3){ const b=BODY[S.bp]; return [["고른 원소",`${b.n} (약 ${b.pct}%)`,0],["주된 출처",SRCS[b.src].n,1]]; }
      if(s===4){ const e=CRUST[S.ep]; return [["지각 원소",`${e.n} (약 ${e.pct}%)`,1],["출처","큰 별·초신성",0]]; }
      if(s===5){ const m=MIX[S.mx]; return [["원소",`${m.n}(${m.sym})`,0],["출처","둘 이상 섞임",1]]; }
      if(s===6) return [["상황",`${S.rv+1} / 4번`,0],["판정",S.ra<0?"골라 보세요":S.ra===REV[S.rv].ans?"맞아요!":"다시 봐요",1]];
      return [["한 줄 정리",`${S.note.trim().length}자`,1],["코스 완주","4장 완료!",1]];
    },
    steps:[
      {n:"빅뱅의 선물",k:"개념",h:"수소와 헬륨은 빅뱅 때 태어났어요",
       b:`<p>약 138억 년 전 우주가 태어나고 몇 분 만에 <b>수소(약 75%)와 헬륨(약 25%)</b>이 만들어졌어요. 우주가 빨리 식어서 더 무거운 원소는 거의 못 만들었어요.</p>`,
       r:`cosmos 앱에서 본 빅뱅 직후의 우주예요. 탄소나 산소 같은 원소는 훗날 별이 태어난 뒤에야 생겼어요.`,
       scene:()=>{
         const h=part("fusion4Nucleus","nh",-195,0,{cntP:1,cntN:0,sym:"H",m:"sun"}), he=part("fusion4Nucleus","nhe",-25,0,{cntP:2,cntN:2,sym:"He",m:"sun"}), b1=part("bar","bh",130,0,{h:145,m:"sun",grow:1}), b2=part("bar","bhe",245,0,{h:52,m:"acc",grow:1});
         return {B:[h,he,b1,b2],L:[under(h,"수소(H)"),under(he,"헬륨(He)"),above(b1,"약 75%"),above(b2,"약 25%")],V:[[245,0,175]]};
       }},
      {n:"별이 만든 원소",k:"개념",h:"네 우주 공장이 주기율표를 채워요",
       b:`<p><b>작은 별</b>은 탄소·질소를, <b>큰 별과 초신성</b>은 산소부터 철까지를, <b>중성자별 충돌</b> 같은 격한 곳은 금처럼 철보다 훨씬 무거운 원소를 만들어요.</p>`,
       scene:()=>{
         const x=[-240,-80,80,240], nm=["빅뱅","작은 별","큰 별·초신성","중성자별 충돌"], ex=["H · He","C · N","O · Si · Fe","Au · U"];
         const B=[part("fusion4Nucleus","s0",x[0],0,{cntP:1,cntN:0,sym:"H",m:"sun"}),part("fusion4Star","s1",x[1],0,{layers:2,rad:.62}),part("fusion4Star","s2",x[2],0,{mode:"sn",rad:.72}),part("fusion4Star","s3",x[3],0,{mode:"ns",rad:.72})];
         return {B,L:B.map((b,i)=>i%2?under(b,`${nm[i]} (${ex[i]})`):above(b,`${nm[i]} (${ex[i]})`,{tone:i===0?"sun":""}))};
       }},
      {n:"출처 색칠하기",k:"직접 해보기",h:"원소 칸마다 출처를 색칠해 봐요",legend:"대표 원소 8개의 주된 출처를 간단히 나타낸 지도예요. 그림의 칸을 직접 눌러도 돼요.",
       b:`<p>출처 붓을 고른 뒤, <b>그림 속 원소 칸</b>을 눌러 색칠해 보세요.</p>`,
       c:S=>{
         const ok=TILES.filter((t,i)=>S.cols[i]===t.ans).length, tried=S.cols.filter(v=>v>=0).length;
         return ctl(picks("출처 붓 고르기","brush",SRCS.map(x=>x.n),S.brush)+`<div class="picks" style="margin-top:8px"><button type="button" data-act="fillAll">정답으로 채우기</button><button type="button" data-act="clearAll">비우기</button></div>`)+`<p>${ok===TILES.length?"<b>8칸 모두 맞혔어요!</b> 주기율표의 큰 그림이 잡혔어요.":tried?`지금 ${ok}칸이 맞았어요. 틀린 칸은 다른 붓으로 다시 눌러 보세요.`:"붓을 고르고 왼쪽 그림의 원소 칸을 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const SH=["빅뱅","작은 별","초신성","충돌"];
         const B=TILES.map((t,i)=>{
           const c=S.cols[i], x=-195+(i%4)*130, y=i<4?-68:72, ok=c===t.ans;
           return {id:"t"+i,x:x-44,y:y-40,z:0,w:88,d:80,h:c<0?24:ok?52:34,face:`${t.sym} ${t.k}`,fs:17,tone:c<0?"":c===0?"sun":c===1?"acc":c===2?"dark":"bad",hit:["_tile",i]};
         });
         const L=TILES.map((t,i)=>{
           const c=S.cols[i]; if(c<0) return null;
           const b=B[i], ok=c===t.ans, txt=ok?`${SH[c]} ✓`:`${SH[c]}?`, tone=ok?"ok":"bad";
           return i<4?above(b,txt,{tone}):{id:"u_"+b.id,x:b.x+b.w/2,y:b.y+b.d+54,z:0,dy:20,text:txt,tone};
         }).filter(Boolean);
         return {B,L,V:[[-260,-140,0],[260,180,80]]};
       }},
      {n:"우리 몸 원소",k:"직접 해보기",h:"내 몸도 빅뱅과 별의 원소예요",legend:"사람 몸의 질량 비율은 대략적인 값이에요.",
       b:`<p>내 몸을 이루는 주요 원소 네 가지를 눌러 어디서 왔는지 따라가 봐요. <b>빅뱅과 별의 역사</b>가 몸 안에 그대로 담겨 있어요.</p>`,
       c:S=>ctl(picks("우리 몸 원소","bp",BODY.map(b=>`${b.n}(${b.pct}%)`),S.bp))+`<p>${BODY[S.bp].txt}</p>`,
       r:`그 밖의 칼슘과 혈액 속 철도 초신성이 우주에 뿌린 원소예요.`,
       scene:S=>{
         const p=part("person","me",-240,0,{h:74,m:"acc"}), B=chart(BODY.map(b=>b.pct),{x:-20,sp:105,w:66,d:62,unit:2.2,id:"bd",tone:i=>i===S.bp?"sun":SRCS[BODY[i].src].m});
         return {B:[p,...B],L:[under(p,"우리 몸"),above(B[S.bp],`${BODY[S.bp].n} 약 ${BODY[S.bp].pct}% · ${SRCS[BODY[S.bp].src].n}`,{tone:"sun"})],W:[link(p,B[0])],V:[[320,0,180]]};
       }},
      {n:"지구 지각",k:"직접 해보기",h:"땅은 큰 별이 남긴 재예요",legend:"지구 지각의 질량 비율은 대략적인 값이에요.",
       b:`<p>지구 껍데기(지각)는 대부분 <b>산소와 규소, 알루미늄, 철</b>로 이뤄져 있어요. 모두 빅뱅에는 없던 무거운 원소들이에요.</p>`,
       c:S=>ctl(picks("지각 주요 원소","ep",CRUST.map(e=>`${e.n}(${e.pct}%)`),S.ep))+`<p>${CRUST[S.ep].txt}</p>`,
       r:`우주 초기에는 무거운 원소가 없어 지구 같은 암석 행성이 생길 수 없었어요. 여러 세대의 별이 살다 간 덕분이에요.`,
       scene:S=>{
         const g=part("globe","gl",-230,0), B=chart(CRUST.map(e=>e.pct),{x:-10,sp:105,w:66,d:62,unit:3.1,id:"cr",tone:i=>i===S.ep?"sun":"acc"});
         return {B:[g,...B],L:[under(g,"지구 지각"),above(B[S.ep],`${CRUST[S.ep].n} 약 ${CRUST[S.ep].pct}%`,{tone:"sun"})],W:[link(g,B[0])],V:[[320,0,180]]};
       }},
      {n:"섞인 출처",k:"직접 해보기",h:"많은 원소는 여러 곳에서 섞여요",legend:"출처 비율은 이해를 돕기 위한 대략적인 예시예요.",
       b:`<p>실제로는 원소 하나가 꼭 한 곳에서만 오지 않아요. <b>두세 가지 과정</b>이 서로 다른 비율로 힘을 보태요.</p>`,
       c:S=>ctl(picks("원소 고르기","mx",MIX.map(m=>`${m.n}(${m.sym})`),S.mx))+`<p>${MIX[S.mx].txt}</p>`,
       r:`각 원소가 어느 비율로 어디서 오는지는 관측과 계산이 쌓이며 지금도 계속 정교해지고 있어요.`,
       scene:S=>{
         const m=MIX[S.mx], b1=part("bar","m1",-215,0,{h:18+m.p*1.4,m:"acc",grow:1}), nu=part("fusion4Nucleus","nu",0,0,{cntP:4+S.mx*2,cntN:5+S.mx*3,sym:m.sym,m:"sun"}), b2=part("bar","m2",215,0,{h:18+(100-m.p)*1.4,m:"violet",grow:1});
         return {B:[b1,nu,b2],L:[above(b1,m.a),under(nu,`${m.n}(${m.sym})`,{tone:"sun"}),above(b2,m.b)],W:[{...link(b1,nu),flow:go2(1.4,"acc",2)},{...link(b2,nu),flow:go2(1.4,"sun",1)}],V:[[215,0,185]]};
       }},
      {n:"전체 되짚기",k:"직접 해보기",h:"상황에 맞는 개념을 짝지어 봐요",legend:"1장부터 4장까지 배운 내용을 한눈에 되짚어요.",
       b:`<p>현상을 고른 뒤, <b>알맞은 장의 개념</b>을 짝지어 보세요.</p>`,
       c:S=>{
         const r=REV[S.rv], ok=S.ra===r.ans;
         return ctl(picks("현상 고르기","rv",["1번","2번","3번","4번"],S.rv)+GAP+`<p style="margin:0 0 6px;font-weight:700">${r.q}</p>`+picks("어느 장의 개념일까요?","ra",CHS,S.ra))+`<p>${S.ra<0?"알맞은 장을 골라 보세요.":ok?`<b>맞아요!</b> ${r.why}`:"조금 아쉬워요. 다른 장을 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const r=REV[S.rv], ok=S.ra===r.ans, ms=["sun","acc","teal","violet"];
         const B=CHS.map((t,i)=>part("tower","ch"+i,-225+i*150,0,{w:76,d:68,h:i===S.ra?(ok?132:76):96,m:i===S.ra?(ok?"green":"bad"):ms[i]}));
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,CHS[i],{tone:i===S.ra?(ok?"ok":"bad"):"mute"}))};
       }},
      {n:"한 줄 요약",k:"직접 해보기",h:"별과 핵융합을 한 줄로 정리해요",legend:"짧은 문장으로 정리하면 오래 기억에 남아요.",
       b:`<p>별에서 지상 핵융합, 초신성과 원소까지 걸어왔어요. 가장 기억에 남는 내용을 <b>한 줄</b>로 적어 보세요.</p>`,
       c:S=>ctl(editor("내 한 줄 요약","note",S.note,2)+`<div class="picks" style="margin-top:6px"><button type="button" data-act="useP0">예시 1</button><button type="button" data-act="useP1">예시 2</button><button type="button" data-act="useP2">예시 3</button></div>`)+`<p>직접 고쳐 쓰거나 예시를 눌러 바꿔 볼 수 있어요. 이제 <b>확인 문제</b>와 <b>요약표</b>로 마무리해요!</p>`,
       scene:S=>{
         const st=part("fusion4Star","st",-240,0,{layers:6,rad:.72}), pel=part("fusion4Pellet","pel",-65,0,{rad:.62,beams:6,hot:.7}), nu=part("fusion4Nucleus","nu",105,0,{cntP:6,cntN:7,sym:"Au",m:"sun"}), gl=part("globe","gl",260,0,{w:76,d:76,h:104});
         return {B:[st,pel,nu,gl],L:[under(st,"별의 삶"),above(pel,"지상 핵융합"),under(nu,"원소 탄생"),above(gl,S.note.trim().length>=8?"정리 완료!":"한 줄 적어 보세요",{tone:"ok"})],W:[{...link(st,pel),flow:go2(1.8,"sun",1)},{...link(pel,nu),flow:go2(1.8,"acc",1)},{...link(nu,gl),flow:go2(1.8,"green",1)}]};
       }}
    ]
  };
})();
