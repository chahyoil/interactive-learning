"use strict";
/* ═════════ 2장 방사선과 붕괴: 새 부품 3종 ═════════ */
{
  const NPOS=[[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.72,.72,.52],[-.72,.72,.52],[.72,-.72,.52],[-.72,-.72,.52],[.72,.72,-.52],[-.72,.72,-.52],[.72,-.72,-.52],[-.72,-.72,-.52],[0,.9,.72]];
  const q=v=>v.toFixed(1);
  // 1. 입체 원자핵 덩어리: cnt(핵자 수), red(양성자 수), glow(들뜸), tag(기호), m(재질)
  ART.particle2Nuc=(w,d,h,o)=>{
    const cnt=Math.max(1,Math.min(16,o.cnt||12)), red=o.red??Math.ceil(cnt/2);
    const cx=w/2, cy=d/2, cz=h*.52, rad=Math.min(w,d,h)*.17, sp=rad*1.45;
    let s=disc(cx,cy,2,Math.min(w,d)*.36,"rgba(25,35,55,.15)",NOL);
    if(o.glow){
      const [ga,gb]=P(cx,cy,cz), gr=Math.min(w,d)*.46;
      s+=`<circle class="i" cx="${q(ga)}" cy="${q(gb)}" r="${q(gr)}" style="fill:rgba(248,212,147,.26);stroke:var(--sun-d);stroke-width:2;stroke-dasharray:5 4"/>`;
    }
    const pm=MAT[o.m||"acc"], nm=o.st==="off"?MAT.off:MAT.navy;
    const pts3=NPOS.slice(0,cnt).map((v,i)=>({v,i,ord:v[0]+v[1]+v[2]*.6})).sort((a,b)=>a.ord-b.ord);
    for(const {v,i} of pts3){
      const [a,b]=P(cx+v[0]*sp,cy+v[1]*sp,cz+v[2]*sp), isP=i<red;
      const fill=o.st==="off"?MAT.off[1]:isP?pm[1]:nm[1];
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(rad)}" style="fill:${fill}"/>`+
         `<circle class="n" cx="${q(a-rad*.32)}" cy="${q(b-rad*.32)}" r="${q(rad*.3)}" style="fill:rgba(255,255,255,.45)"/>`;
    }
    if(o.tag){
      const [ta,tb]=P(cx,cy,h*.1), bw=Math.max(38,o.tag.length*9+16);
      s+=`<rect x="${q(ta-bw/2)}" y="${q(tb-10)}" width="${q(bw)}" height="20" rx="10" style="fill:var(--panel);stroke:var(--outline);stroke-width:1.6"/>`+
         `<text x="${q(ta)}" y="${q(tb+1)}" font-size="${o.fs||12}" style="fill:var(--ink)">${esc(o.tag)}</text>`;
    }
    return s;
  };
  SIZE.particle2Nuc=[88,88,88];

  // 2. 차폐벽(종이·알루미늄·납·콘크리트): kind, layers(겹 수)
  ART.particle2Wall=(w,d,h,o)=>{
    const kind=o.kind||"lead", n=Math.max(1,Math.min(6,o.layers||1));
    const palette={paper:MAT.white,alu:MAT.steel,lead:MAT.navy,conc:MAT.off}[kind]||MAT.navy;
    const m=o.m?MAT[o.m]:palette, gap=n>1?3:0, sw=Math.max(4,(w-(n-1)*gap)/n);
    let s="";
    for(let i=0;i<n;i++){
      const sx=i*(sw+gap);
      s+=cube(sx,0,0,sw,d,h,m);
      if(i===n-1){
        const X=sx+sw;
        if(kind==="paper"){
          for(let k=1;k<=4;k++) s+=line([[X,d*.14,h*k/5],[X,d*.86,h*k/5]],"rgba(120,130,150,.35)",1.2);
        }else if(kind==="alu"){
          s+=onR(d*.16,h*.12,d*.18,h*.76,X,"rgba(255,255,255,.32)");
          for(const [ry,rz] of [[.12,.12],[.88,.12],[.12,.88],[.88,.88]]){
            const [ra,rb]=P(X,d*ry,h*rz); s+=`<circle class="n" cx="${q(ra)}" cy="${q(rb)}" r="2.3" style="fill:#607086"/>`;
          }
        }else if(kind==="lead"){
          for(let k=1;k<4;k++) s+=line([[X,0,h*k/4],[X,d,h*k/4]],"rgba(12,18,32,.42)",1.5);
          for(let k=0;k<4;k++){ const ry=k%2?.35:.65; s+=line([[X,d*ry,h*k/4],[X,d*ry,h*(k+1)/4]],"rgba(12,18,32,.36)",1.4); }
        }else{
          for(let k=0;k<9;k++){ const [ra,rb]=P(X,d*(.15+(k%3)*.34),h*(.18+Math.floor(k/3)*.3)); s+=`<circle class="n" cx="${q(ra)}" cy="${q(rb)}" r="2.4" style="fill:rgba(70,76,84,.42)"/>`; }
        }
      }
    }
    return s;
  };
  SIZE.particle2Wall=[42,110,126];

  // 3. 방사선 검출기: kind("cloud"|"geiger"|"scint"), trk, mag, ray, read, flash, st
  ART.particle2Det=(w,d,h,o)=>{
    const kind=o.kind||"cloud";
    if(kind==="cloud"){
      const bh=h*.24;
      let s=cube(0,0,0,w,d,bh,MAT.navy)+onT(7,7,w-14,d-14,bh,"#151d2e");
      const trk=o.trk||"mix", z0=bh+2;
      if(trk==="alpha"||trk==="mix"){
        s+=line([[w*.12,d*.32,z0],[w*.44,d*.36,z0]],"#fff",4.2)+line([[w*.12,d*.68,z0],[w*.4,d*.62,z0]],"#fff",4.2);
      }
      if(trk==="beta"||trk==="mix"){
        s+=line([[w*.16,d*.5,z0],[w*.32,d*.43,z0],[w*.46,d*.58,z0],[w*.62,d*.46,z0],[w*.74,d*.62,z0],[w*.82,d*.52,z0]],"#9fe6ff",1.9);
      }
      if(trk==="muon"||trk==="mix"){
        s+=line([[w*.08,d*.2,z0],[w*.92,d*.82,z0]],"#ffe7a8",2.1);
      }
      if(trk==="curve"){
        const mg=o.mag||0, ry=o.ray||0;
        const ptsC=seq(13,i=>{
          const t=i/12, px=w*(.1+.8*t);
          const bend=ry===2?0:(ry===0?-1:1)*mg*(ry===0?14:34)*t*t;
          return [px,Math.max(d*.12,Math.min(d*.88,d*.5+bend)),z0];
        });
        const col=ry===0?"#fff":ry===1?"#9fe6ff":"#ffe7a8";
        s+=line(ptsC,col,ry===0?4:2.2,ry===2?'stroke-dasharray="5 5"':"");
      }
      // 유리 벽과 뚜껑
      s+=pg([[0,d,h],[w,d,h],[w,d,bh],[0,d,bh]],"rgba(200,230,255,.16)")+
         pg([[w,d,h],[w,0,h],[w,0,bh],[w,d,bh]],"rgba(180,215,245,.2)")+
         pg([[0,0,h],[w,0,h],[w,d,h],[0,d,h]],"rgba(235,248,255,.18)");
      return s;
    }
    if(kind==="geiger"){
      const m=mat(o,"sun"), st=o.st||"ok";
      let s=cube(0,d*.18,0,w*.64,d*.64,h*.68,m);
      s+=onT(w*.08,d*.26,w*.48,d*.48,h*.68,"#182438",'class="k"');
      if(o.read) s+=word(o.read,"T",w*.32,d*.5,h*.68,14,"#7df0a5",1);
      for(let i=0;i<3;i++) s+=onF(w*(.1+i*.15),h*.24,w*.09,h*.28,d*.82,"#24304a");
      const [la,lb]=P(w*.52,d*.82,h*.54);
      s+=`<circle class="n led" cx="${q(la)}" cy="${q(lb)}" r="3.6" style="fill:${LED[st]}"/>`;
      // 원통 탐침관
      s+=cyl(w*.84,d*.5,4,w*.13,h*.78,MAT.steel)+line([[w*.64,d*.5,h*.36],[w*.74,d*.5,h*.22],[w*.84,d*.5,h*.12]],"#23211d",2.6);
      return s;
    }
    // 섬광 검출기(결정 + 광전자증배관)
    const fl=Math.max(0,Math.min(1,o.flash??.6));
    let s=cube(0,d*.16,h*.1,w*.42,d*.68,h*.72,MAT.teal)+cube(w*.42,d*.24,h*.18,w*.56,d*.52,h*.56,MAT.navy);
    const [fa,fb]=P(w*.21,d*.5,h*.46), fr=6+fl*14;
    if(fl>.05){
      s+=`<circle class="n" cx="${q(fa)}" cy="${q(fb)}" r="${q(fr)}" style="fill:rgba(255,248,180,${(.35+fl*.5).toFixed(2)})"/>`+
         `<circle class="n" cx="${q(fa)}" cy="${q(fb)}" r="${q(fr*.45)}" style="fill:#fff"/>`;
    }
    for(let i=0;i<3;i++) s+=onF(w*(.5+i*.14),h*.32,w*.08,h*.28,d*.76,"#5b6c8a");
    return s;
  };
  SIZE.particle2Det=[132,110,92];
}

/* ═════════ 1. 기존 레슨 KEEP["decay"] 확장 (5 → 8단계) ═════════ */
{
  const NUC=[
    ["아이오딘-131","I-131",8*86400,"8일",8,"일"],
    ["코발트-60","Co-60",5.27*365.25*86400,"5.3년",5.27,"년"],
    ["세슘-137","Cs-137",30.1*365.25*86400,"30년",30.1,"년"],
    ["탄소-14","C-14",5730*365.25*86400,"5,730년",5730,"년"],
    ["우라늄-238","U-238",4.47e9*365.25*86400,"45억 년",4.47e9,"년"]
  ];
  const HL=[10,20,40];
  const fmtSpan=(val,u)=>u==="년"&&val>=1e8?(val/1e8).toFixed(1)+"억 년":val>=100?num(val)+" "+u:(Math.round(val*10)/10)+" "+u;
  const actRate=S=>Math.LN2*S.n0/HL[S.hl];
  const runMem=S=>{
    const r=rng(17+S.mTry*31);
    let a=0, b=0;
    for(let i=0;i<100;i++){ if(r()<.5) a++; if(r()<.5) b++; }
    S.mTry++; S.mFresh=a; S.mOld=b;
  };
  more(KEEP["decay"],{
    init:{iso:0,th:2,n0:800,hl:1,mTry:0,mFresh:100,mOld:100},
    acts:{memTest:runMem,memReset:S=>{ S.mTry=0; S.mFresh=100; S.mOld=100; }},
    goals:[["반감기가 짧고 긴 것",0],["개수와 붕괴 속도의 관계",1],["시간이 지나도 안 변하는 이유",2]],
    steps:[
      {n:"짧고 긴 것",k:"직접 해보기",h:"몇 초부터 수십억 년까지",legend:"막대 높이는 10배마다 한 칸씩 커지는 로그 눈금이에요.",
       b:`<p>핵마다 반감기가 크게 달라요. 시간 t, 반감기 T이면 남은 비율은 <b>(½)<sup>t/T</sup></b>예요.</p>`,
       c:S=>{ const [nm,, ,tStr,v,u]=NUC[S.iso], rem=Math.pow(.5,S.th)*100, elp=v*S.th;
         return ctl(picks("핵종 고르기","iso",NUC.map(x=>x[1]),S.iso)+GAP+range("지난 반감기 (t/T)","th",S.th,0,6,.5,S.th+"번","0번","6번"))+
           `<p><b>${nm}</b>(반감기 ${tStr})은 ${S.th}번(${fmtSpan(elp,u)}) 뒤 <b>${rem<1?rem.toFixed(2):num1(rem)}%</b>가 남아요.</p>`; },
       r:`아이오딘-131은 며칠이면 크게 줄고, 우라늄-238은 지구 나이와 맞먹어요.`,
       hud:S=>{ const [nm,,,tStr]=NUC[S.iso], rem=Math.pow(.5,S.th)*100; return [["핵종",nm,0],["반감기",tStr,0],["남은 비율",(rem<1?rem.toFixed(2):num1(rem))+"%",1]]; },
       scene:S=>{
         const logs=NUC.map(x=>Math.log10(x[2])), mn=Math.min(...logs)-1;
         const B=chart(logs.map(v=>v-mn),{x:-230,y:10,sp:66,w:46,d:56,unit:13,id:"hlb",tone:i=>i===S.iso?"sun":"acc"});
         const rem=Math.pow(.5,S.th), nuc=part("particle2Nuc","hln",210,10,{cnt:Math.max(2,Math.round(14*rem)),red:Math.max(1,Math.round(7*rem)),tag:NUC[S.iso][1],glow:rem>.2});
         return {B:[...B,nuc],L:[above(B[S.iso],`${NUC[S.iso][1]} · ${NUC[S.iso][3]}`,{tone:"sun"}),under(nuc,`남은 비율 ${rem<.01?(rem*100).toFixed(2):num1(rem*100)}%`)],V:[[-260,0,180],[260,0,120]]};
       }},
      {n:"붕괴 속도",k:"직접 해보기",h:"많고 반감기가 짧을수록 빨라요",legend:SIM,
       b:`<p>1초에 붕괴하는 개수를 <b>방사능</b>이라고 해요. 핵 수(N)가 많고 반감기(T)가 짧을수록 커져요.</p>`,
       c:S=>{ const a=actRate(S); return ctl(range("핵 개수 (N)","n0",S.n0,200,2000,200,num(S.n0)+"개","적음","많음")+picks("반감기 (T)","hl",["10초","20초","40초"],S.hl))+
         `<p>0.693 × ${num(S.n0)} ÷ ${HL[S.hl]} = <b>초당 ${a.toFixed(1)}개</b>. 핵이 반으로 줄면 속도도 반이에요.</p>`; },
       r:`반감기가 아주 긴 물질은 같은 개수라도 1초에 붕괴하는 수가 훨씬 적어요.`,
       hud:S=>[["핵 개수",num(S.n0)+"개",0],["반감기",HL[S.hl]+"초",0],["붕괴 속도",actRate(S).toFixed(1)+"회/초",1]],
       scene:S=>{
         const a=actRate(S), nuc=part("particle2Nuc","src",-220,0,{cnt:Math.max(4,Math.round(S.n0/130)),red:Math.max(2,Math.round(S.n0/260)),glow:1,tag:`N=${S.n0}`});
         const det=part("particle2Det","gm",20,0,{kind:"geiger",read:a.toFixed(0)+"/s",st:a>60?"bad":a>25?"busy":"ok"});
         const bar=part("bar","rb",230,0,{h:Math.max(8,a*1.4),m:a>60?"bad":"sun",grow:1});
         return {B:[nuc,det,bar],L:[under(nuc,`반감기 ${HL[S.hl]}초`),under(det,"계수기"),above(bar,`초당 ${a.toFixed(1)}개`,{tone:a>60?"bad":"sun"})],W:[{...link(nuc,det),flow:go2(Math.max(.5,2.6-a/40),a>60?"bad":"sun",Math.min(5,Math.max(1,Math.ceil(a/25))))}],V:[[230,0,200]]};
       }},
      {n:"기억 없음",k:"직접 해보기",h:"오래 버틴 핵도 늙지 않아요",legend:"100개 중 남은 개수를 25칸 상자(1칸=4개)로 보여 줘요.",
       b:`<p>방금 생긴 핵과 반감기 3번을 버틴 핵 100개씩을 함께 시험해 봐요.</p>`,
       c:S=>ctl(act("memTest","다음 반감기 시험")+act("memReset","처음으로",1))+
         `<p>${!S.mTry?"버튼을 눌러 다음 반감기에 몇 개가 남는지 보세요.":`방금 만든 쪽 <b>${S.mFresh}개</b>, 3번 버틴 쪽 <b>${S.mOld}개</b>. 핵은 <b>시간을 기억하지 않아요.</b>`}</p>`,
       r:`앞면이 3번 나온 동전도 다음 확률이 50%인 것과 같아요.`,
       hud:S=>[["시험 횟수",S.mTry+"번",0],["방금 만든 핵",S.mFresh+"개 남음",1],["3번 버틴 핵",S.mOld+"개 남음",1]],
       scene:S=>{
         const grid=(px,n,pre,tone)=>seq(25,i=>({...CYL,id:pre+i,x:px+(i%5)*26-65,y:Math.floor(i/5)*26-65,z:10,w:18,d:18,h:i<Math.round(n/4)?20:4,tone:i<Math.round(n/4)?tone:"ghost thin"}));
         const p1=part("pad","p1",-165,0,{w:160,d:160,h:10}), p2=part("pad","p2",165,0,{w:160,d:160,h:10});
         return {B:[p1,p2,...grid(-165,S.mFresh,"f","acc"),...grid(165,S.mOld,"o","sun")],
           L:[above(p1,`방금 만든 핵 ${S.mFresh}개`,{dy:-48}),under(p1,"나이 0"),above(p2,`3번 버틴 핵 ${S.mOld}개`,{tone:"sun",dy:-48}),under(p2,"반감기 3번 경과")]};
       }}
    ]
  });
}

/* ═════════ 2. ALPHA: 알파·베타·감마 ═════════ */
const ALPHA=(()=>{
  const EL={5:"B",6:"C",7:"N",8:"O",27:"Co",28:"Ni",29:"Cu",82:"Pb",83:"Bi",84:"Po",86:"Rn",88:"Ra",89:"Ac",90:"Th",92:"U"};
  const EQ_N=[["라듐-226",88,226,0],["탄소-14",6,14,1],["니켈-60*",28,60,2]];
  const MODE=[["알파 (α)",-2,-4,"He-4"],["베타− (β⁻)",1,0,"e⁻ + ν̄"],["감마 (γ)",0,0,"γ"]];
  const PEN_R=["알파 (α)","베타 (β⁻)","감마 (γ)"];
  const PEN_W=[["종이","paper"],["알루미늄","alu"],["두꺼운 납","lead"]];
  // 통과 상태: 0=막힘, 1=약해짐, 2=통과
  const PEN_M=[[0,0,0],[2,0,0],[2,2,1]];
  const CHAIN=[
    {sym:"²¹⁴Po",z:84,a:214,via:""},
    {sym:"²¹⁰Pb",z:82,a:210,via:"α"},
    {sym:"²¹⁰Bi",z:83,a:210,via:"β⁻"},
    {sym:"²¹⁰Po",z:84,a:210,via:"β⁻"},
    {sym:"²⁰⁶Pb",z:82,a:206,via:"α"}
  ];
  return {
    id:"alphabetagamma",title:"알파·베타·감마",sub:"핵이 내보내는 세 가지 방사선과 원소가 바뀌는 규칙을 알아봐요.",legend:EX,
    key:"알파 베타 감마 붕괴 중성미자 붕괴 사슬 관통력",
    init:()=>({step:0,bDone:0,gDone:0,eqN:0,eqM:0,ray:0,wall:0,eShare:50,ch:0}),
    enter:S=>{ S.bDone=0; S.gDone=0; S.ch=0; },
    acts:{
      doBeta:S=>{ S.bDone=1-S.bDone; },
      doGamma:S=>{ S.gDone=1-S.gDone; },
      chNext:S=>{ S.ch=(S.ch+1)%CHAIN.length; },
      chReset:S=>{ S.ch=0; }
    },
    goals:[["알파·베타·감마의 차이",0],["붕괴 식 완성하기",3],["종이·알루미늄·납으로 막기",4],["중성미자와 에너지 보존",5],["붕괴 사슬 따라가기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방출 입자","헬륨-4 핵",1],["양성자 / 질량수","−2 / −4",0]];
      if(s===1) return [["핵종",S.bDone?"질소-14 (Z=7)":"탄소-14 (Z=6)",1],["질량수","14 그대로",0]];
      if(s===2) return [["상태",S.gDone?"안정 상태":"들뜬 상태 (*)",1],["원소 변화","없음",0]];
      if(s===3){ const [,z,a]=EQ_N[S.eqN], [,dz,da]=MODE[S.eqM], nz=z+dz, na=a+da; return [["바뀐 핵종",`${EL[nz]||"?"}-${na} (Z=${nz})`,1],["보존 확인","A·Z 합 일치",0]]; }
      if(s===4){ const st=PEN_M[S.ray][S.wall]; return [["방사선",PEN_R[S.ray],0],["결과",["막혔어요","크게 줄었어요","통과했어요"][st],1]]; }
      if(s===5){ const e=Math.round(156*S.eShare/100); return [["전자 에너지",e+" keV",0],["반중성미자",156-e+" keV",1],["합계","156 keV",0]]; }
      const c=CHAIN[S.ch]; return [["단계",`${S.ch+1} / 5`,0],["현재 핵종",`${c.sym} (Z=${c.z})`,1],["상태",S.ch===4?"안정한 납":"불안정",S.ch===4?1:0]];
    },
    steps:[
      {n:"알파 붕괴",k:"개념",h:"헬륨 핵이 통째로 튀어나가요",
       b:`<p>무거운 핵은 양성자가 너무 많아 불안정해요. 이때 양성자 2개와 중성자 2개가 뭉친 <b>알파 입자(⁴He)</b>를 내보내며 가벼워져요.</p><p>양성자가 2개 줄어드니 아예 <b>다른 원소</b>로 바뀌어요.</p>`,
       r:`우라늄-238(Z=92)이 알파 붕괴하면 토륨-234(Z=90)와 헬륨-4 핵이 돼요.`,
       scene:()=>{
         const p=part("particle2Nuc","par",-210,0,{cnt:16,red:8,glow:1,tag:"U-238"}), d=part("particle2Nuc","dau",30,-50,{cnt:12,red:6,tag:"Th-234",m:"teal"}), al=part("particle2Nuc","em",230,70,{cnt:4,red:2,w:56,d:56,h:56,tag:"α (He-4)",m:"sun"});
         return {B:[p,d,al],L:[under(p,"양성자 92"),above(d,"양성자 90 (−2)"),above(al,"양성자 2 · 중성자 2",{tone:"sun"})],W:[{...link(p,d),arrow:1},{...link(p,al),flow:go2(1.4,"sun",2),arrow:1}]};
       }},
      {n:"베타 붕괴",k:"직접 해보기",h:"중성자가 양성자로 바뀌어요",
       b:`<p>중성자가 너무 많으면 중성자 하나가 양성자로 바뀌고 빠른 전자(<b>베타 입자, β⁻</b>)가 튀어나가요.</p>`,
       c:S=>ctl(act("doBeta",S.bDone?"붕괴 전으로":"베타 붕괴 일으키기"))+
         `<p>${S.bDone?"양성자가 6개에서 <b>7개(질소-14)</b>로 늘었어요. 질량수 14는 그대로예요.":"탄소-14는 양성자 6개, 중성자 8개예요. 눌러서 붕괴시켜 보세요."}</p>`,
       r:`전자와 함께 가벼운 반중성미자(ν̄)도 나와 에너지를 나눠 가져요.`,
       scene:S=>{
         const n=part("particle2Nuc","par",-110,0,{cnt:14,red:S.bDone?7:6,glow:!S.bDone,tag:S.bDone?"N-14":"C-14",m:S.bDone?"green":"acc"});
         const B=[n], L=[under(n,S.bDone?"양성자 7 · 중성자 7":"양성자 6 · 중성자 8")], W=[];
         if(S.bDone){
           const elB=part("pack","em",170,-50,{w:44,d:44,h:36,m:"sun",text:"e⁻",fs:18});
           const nu=part("pack","nu",170,70,{w:40,d:40,h:32,m:"violet",text:"ν̄",fs:16});
           B.push(elB,nu); L.push(above(elB,"빠른 전자 (β⁻)",{tone:"sun"}),under(nu,"반중성미자"));
           W.push({...link(n,elB),flow:go2(1.1,"sun",2),arrow:1},{...link(n,nu),arrow:1});
         }
         return {B,L,W,V:[[-160,-90,0],[220,100,0]]};
       }},
      {n:"감마 방출",k:"직접 해보기",h:"원소는 그대로, 에너지만 빛으로",
       b:`<p>알파나 베타 붕괴 직후의 핵은 아직 에너지가 남아 들떠 있어요. 이 남은 에너지를 아주 센 빛인 <b>감마선(γ)</b>으로 내보내며 가라앉아요.</p>`,
       c:S=>ctl(act("doGamma",S.gDone?"들뜬 상태로":"감마선 내보내기"))+
         `<p>${S.gDone?"양성자와 중성자 수는 하나도 안 바뀌었어요. 에너지만 내려가 안정해졌어요.":"니켈-60*의 별표(*)는 에너지가 남아 들뜬 상태라는 뜻이에요."}</p>`,
       r:`감마선은 질량도 전하도 없는 전자기파예요. 빛과 같은 속도로 날아가요.`,
       scene:S=>{
         const n=part("particle2Nuc","par",-150,0,{cnt:14,red:7,glow:!S.gDone,tag:S.gDone?"Ni-60":"Ni-60*",m:S.gDone?"teal":"acc"});
         const bar=part("bar","en",190,0,{h:S.gDone?36:145,m:S.gDone?"green":"sun",grow:1});
         const W=S.gDone?[{p:[[-95,0,46],[-55,-14,46],[-15,14,46],[25,-14,46],[65,14,46],[115,0,46]],tone:"sun",arrow:1,over:1}]:[];
         return {B:[n,bar],L:[under(n,S.gDone?"안정된 니켈-60":"들뜬 니켈-60*"),above(bar,S.gDone?"낮은 에너지":"높은 에너지",{tone:S.gDone?"ok":"sun"}),...(S.gDone?[{id:"gm",x:10,y:0,z:78,dy:-20,text:"감마선 (γ) 방출",tone:"sun"}]:[])],W,V:[[190,0,170]]};
       }},
      {n:"식 완성하기",k:"직접 해보기",h:"양쪽의 양성자와 질량수 합은 같아요",legend:SIM,
       b:`<p>핵이 붕괴해도 양쪽의 <b>질량수(A) 합</b>과 <b>원자번호(Z) 합</b>은 항상 보존돼요. 시작 핵종과 붕괴 방식을 골라 식을 계산해 봐요.</p>`,
       c:S=>{
         const [nm,z,a,nat]=EQ_N[S.eqN], [mn,dz,da,em]=MODE[S.eqM], nz=z+dz, na=a+da, dSym=EL[nz]||"?";
         return ctl(picks("시작 핵종","eqN",EQ_N.map(x=>x[0]),S.eqN)+picks("붕괴 방식","eqM",MODE.map(x=>x[0]),S.eqM))+
           `<p>Z: ${z} → <b>${nz} (${dSym})</b>, A: ${a} → <b>${na}</b> + ${em}. ${S.eqM===nat?"이 핵종이 실제로 겪는 붕괴예요!":"규칙상 계산은 맞지만, 이 핵종은 자연에서 주로 "+MODE[nat][0]+" 붕괴를 해요."}</p>`;
       },
       scene:S=>{
         const [,z,a]=EQ_N[S.eqN], [,dz,da,em]=MODE[S.eqM], nz=z+dz, na=a+da, dSym=EL[nz]||"?";
         const p=part("particle2Nuc","par",-220,0,{cnt:14,red:7,glow:1,tag:`${EL[z]}-${a}`});
         const d=part("particle2Nuc","dau",20,-20,{cnt:S.eqM===0?10:14,red:S.eqM===0?5:S.eqM===1?8:7,tag:`${dSym}-${na}`,m:"teal"});
         const e=part("pack","em",230,30,{w:64,d:48,h:44,m:"sun",text:em,fs:15});
         return {B:[p,d,e],L:[under(p,`Z=${z}, A=${a}`),above(d,`Z=${nz}, A=${na}`),under(e,`ΔZ=${dz>=0?"+":""}${dz}, ΔA=${da}`,{tone:"sun"})],W:[{...link(p,d),arrow:1},{...link(d,e),arrow:1}]};
       }},
      {n:"뚫는 힘",k:"직접 해보기",h:"무겁고 전하가 클수록 금방 멈춰요",
       b:`<p>방사선과 막을 직접 짝지어 보세요. 물질 속 원자와 자주 부딪힐수록 에너지를 빨리 잃고 <b>금방 멈춰요</b>.</p>`,
       c:S=>{
         const st=PEN_M[S.ray][S.wall];
         const msg=[
           ["알파 입자는 무겁고 전하가 +2라 종이 한 장에서도 바로 멈춰요.","알루미늄 판을 전혀 뚫지 못해요.","납은 물론 종이만으로도 충분해요."],
           ["가벼운 베타 입자는 얇은 종이는 뚫고 지나가요.","알루미늄 판에서 부딪혀 에너지를 잃고 멈춰요.","납에서는 더 짧은 거리 안에 멈춰요."],
           ["전하가 없는 감마선은 종이를 그대로 통과해요.","알루미늄 판도 대부분 지나가요.","무거운 원자가 빽빽한 두꺼운 납이라야 세기가 크게 줄어요."]
         ][S.ray][S.wall];
         return ctl(picks("방사선","ray",PEN_R,S.ray)+picks("막는 물질","wall",PEN_W.map(x=>x[0]),S.wall))+
           `<p><b>${["차단됨!","약해짐","통과함"][st]}</b> ${msg}</p>`;
       },
       scene:S=>{
         const st=PEN_M[S.ray][S.wall], src=part("particle2Nuc","src",-240,0,{cnt:12,red:6,glow:1,tag:PEN_R[S.ray].split(" ")[0]});
         const wl=part("particle2Wall","wl",0,0,{kind:PEN_W[S.wall][1],w:[16,28,54][S.wall],layers:S.wall===2?2:1});
         const det=part("particle2Det","dt",230,0,{kind:"geiger",read:st===0?"0":st===1?"약함":"통과",st:st===0?"ok":st===1?"busy":"bad"});
         const W=[{...link(src,wl),flow:go2(1.2,"sun",3),arrow:1}];
         if(st>0) W.push({...link(wl,det),tone:st===2?"bad":"sun",flow:go2(st===2?1.2:2.6,st===2?"bad":"sun",st===2?3:1),arrow:1});
         return {B:[src,wl,det],L:[under(src,"방출"),above(wl,PEN_W[S.wall][0]),under(det,["완전 차단","세기 감소","그대로 통과"][st],{tone:st===0?"ok":st===1?"sun":"bad"})],W};
       }},
      {n:"중성미자",k:"직접 해보기",h:"사라진 에너지의 주인공",legend:"탄소-14 베타 붕괴의 최대 방출 에너지 156 keV를 기준으로 계산했어요.",
       b:`<p>베타 전자의 에너지는 매번 달라요. 남은 몫을 유령 같은 입자 <b>반중성미자</b>가 들고 나가기 때문이에요.</p>`,
       c:S=>{ const e=Math.round(156*S.eShare/100), v=156-e;
         return ctl(range("전자가 가져간 몫","eShare",S.eShare,10,90,5,e+" keV","적게","많이"))+
           `<p>전자 <b>${e}</b> + 반중성미자 <b>${v}</b> = 언제나 <b>156 keV</b>로 보존돼요.</p>`; },
       r:`1930년 파울리가 예언했고, 26년 뒤 실제로 발견됐어요.`,
       scene:S=>{
         const e=Math.round(156*S.eShare/100), v=156-e;
         const n=part("particle2Nuc","par",-230,10,{cnt:14,red:7,tag:"C-14 → N-14"});
         const b1=part("bar","be",30,50,{h:Math.max(10,e*1.1),m:"sun",grow:1});
         const b2=part("bar","bv",190,-110,{h:Math.max(10,v*1.1),m:"violet",grow:1});
         return {B:[n,b1,b2],L:[under(n,"총 156 keV"),above(b1,`전자 ${e} keV`,{tone:"sun"}),above(b2,`반중성미자 ${v} keV`),under(b1,"매번 달라요"),under(b2,"나머지 몫")],W:[link(n,b1),link(n,b2)],V:[[30,50,190],[190,-110,190]]};
       }},
      {n:"붕괴 사슬",k:"직접 해보기",h:"안정한 납이 될 때까지 이어져요",legend:"우라늄-238 붕괴 사슬의 마지막 다섯 단계예요.",
       b:`<p>무거운 핵은 한 번 붕괴해도 여전히 불안정해요. 안정한 핵에 닿을 때까지 알파와 베타 붕괴를 연달아 거치는 길을 <b>붕괴 사슬</b>이라고 해요.</p>`,
       c:S=>{
         const c=CHAIN[S.ch];
         return ctl(act("chNext",S.ch===4?"처음부터 다시":"다음 붕괴 진행")+act("chReset","처음으로",1))+
           `<p>${S.ch===0?"폴로늄-214에서 출발해요. 다음 붕괴를 눌러 안정한 납까지 따라가 봐요.":S.ch===4?"마침내 안정한 <b>납-206(²⁰⁶Pb)</b>에 도착했어요! 여기서 붕괴 사슬이 멈춰요.":`${c.via} 붕괴를 거쳐 <b>${c.sym} (Z=${c.z})</b>가 됐어요. 아직 불안정해서 한 번 더 바뀌어요.`}</p>`;
       },
       scene:S=>{
         const B=CHAIN.map((c,i)=>part("particle2Nuc","ch"+i,-260+i*130,0,{w:64,d:64,h:64,cnt:Math.max(6,14-i*2),red:c.z-78,tag:c.sym,glow:i===S.ch&&i<4,m:i===4&&S.ch===4?"green":i<=S.ch?"acc":"off",st:i>S.ch?"off":"ok"}));
         const W=CHAIN.slice(1).map((c,i)=>({...link(B[i],B[i+1]),tone:i<S.ch?"sun":"mute",arrow:1}));
         return {B,W,L:[above(B[S.ch],S.ch===4?"안정! 사슬 끝":`지금: ${CHAIN[S.ch].sym} (Z=${CHAIN[S.ch].z})`,{tone:S.ch===4?"ok":"sun"}),under(B[0],"시작 ²¹⁴Po"),under(B[2],"β⁻ 거침"),under(B[4],"끝 ²⁰⁶Pb (안정)")],V:[[-290,0,100],[290,0,100]]};
       }}
    ]
  };
})();

/* ═════════ 3. DATING: 방사성 연대 측정 ═════════ */
const DATING=(()=>{
  const T14=5730, TU=44.7; // 억 년
  const age14=pctLeft=>T14*Math.log2(100/pctLeft);
  const rem14=kyr=>Math.pow(.5,kyr*1000/T14)*100;
  const remU=byr=>Math.pow(.5,byr/TU)*100;
  const CAL=[["약 1,000년 전",980,1020],["약 3,000년 전",2860,3010],["약 5,000년 전",4420,5020]];
  const QUIZ_IT=[
    ["3천 년 목조 배",0,"5만 년 이내 생물 유물이라 <b>탄소-14</b>가 맞아요."],
    ["200년 소나무",2,"최근 나무는 <b>나이테</b>로 1년 단위까지 재요."],
    ["30억 년 암석",1,"수십억 년 된 암석이라 <b>우라늄-납</b>을 써요."],
    ["7천만 년 화산재",1,"탄소-14가 다 사라져 <b>우라늄-납</b>으로 재요."]
  ];
  const METHS=["탄소-14","우라늄-납","나이테"];
  return {
    id:"dating",title:"방사성 연대 측정",sub:"남아 있는 방사성 핵의 비율로 유물과 암석의 나이를 읽어요.",legend:SIM,
    key:"탄소 연대 측정 탄소-14 반감기 5730년 우라늄 납 나이테 보정",
    init:()=>({step:0,dead:0,pct:25,kyr:15,byr:20,calE:1,calOn:0,qIt:0,qM:0}),
    goals:[["살아 있을 때와 죽은 뒤의 차이",0],["남은 비율로 나이 계산하기",2],["탄소-14의 한계와 우라늄-납",3],["나이테 보정과 방법 고르기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["공기 속 ¹⁴C","늘 보충돼요",0],["몸속 비율","100% 유지",1]];
      if(s===1){ const f=[100,50,25,12.5][S.dead]; return [["지난 시간",num(S.dead*T14)+"년",0],["남은 ¹⁴C",f+"%",1]]; }
      if(s===2) return [["남은 ¹⁴C",S.pct+"%",0],["계산한 나이",num(age14(S.pct))+"년",1]];
      if(s===3){ const r=rem14(S.kyr); return [["나이",S.kyr===0?"0년":S.kyr+"천 년",0],["남은 ¹⁴C",r<.05?"0.05% 미만":r.toFixed(2)+"%",1],["측정 가능",r>=.2?"가능":"한계 초과",r>=.2?0:1]]; }
      if(s===4){ const u=remU(S.byr); return [["암석 나이",S.byr===0?"방금 굳음":S.byr+"억 년",0],["남은 ²³⁸U",num1(u)+"%",0],["쌓인 ²⁰⁶Pb",num1(100-u)+"%",1]]; }
      if(s===5){ const [,raw,tr]=CAL[S.calE]; return [["단순 계산",num(raw)+"년",0],["보정 뒤",S.calOn?num(tr)+"년":"보정 전",1]]; }
      const ok=S.qM===QUIZ_IT[S.qIt][1]; return [["대상",QUIZ_IT[S.qIt][0],0],["판정",ok?"알맞아요":"다시 골라요",1]];
    },
    steps:[
      {n:"보충되는 시계",k:"개념",h:"살아 있는 동안은 비율이 일정해요",legend:EX,
       b:`<p>우주에서 날아온 입자가 하늘의 질소(¹⁴N)를 <b>탄소-14(¹⁴C)</b>로 만들어요. 식물이 숨 쉬고 동물이 먹으며 살아 있는 동안은 몸속 ¹⁴C 비율이 공기와 같게 유지돼요.</p>`,
       r:`공기 속 탄소 대부분은 안정한 탄소-12이고, 탄소-14는 1조 개 중 1개꼴로 아주 적어요.`,
       scene:()=>{
         const gl=part("globe","sky",-240,-20,{w:88,d:88,h:112}), pe=part("person","liv",0,10,{h:64,m:"green"}), bk=part("bucket","bk",240,-10,{n:8,max:8});
         return {B:[gl,pe,bk],L:[above(gl,"대기에서 ¹⁴C 생성"),under(pe,"살아 있는 생물",{tone:"ok"}),above(bk,"¹⁴C 비율 100%",{tone:"sun"}),under(bk,"보충 = 붕괴")],W:[{...link(gl,pe),flow:go2(1.4,"green",2),arrow:1},{...link(pe,bk),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"멈춘 보충",k:"직접 해보기",h:"죽는 순간부터 줄기만 해요",
       b:`<p>생물이 죽어 숨 쉬기와 먹기가 멈추면 새 ¹⁴C가 들어오지 못해요. 이때부터 <b>5,730년마다 절반씩</b> 줄어드는 시계가 시작돼요.</p>`,
       c:S=>ctl(picks("죽은 뒤 지난 시간","dead",["살아 있음","5,730년","11,460년","17,190년"],S.dead))+
         `<p>${S.dead===0?"안정한 탄소-12와 불안정한 탄소-14의 비율이 그대로 유지돼요.":`탄소-12는 그대로인데 탄소-14만 <b>${[100,50,25,12.5][S.dead]}%</b>로 줄었어요.`}</p>`,
       scene:S=>{
         const c12=part("bar","c12",-180,0,{h:150,m:"navy"}), c14=part("bar","c14",-20,0,{h:150*Math.pow(.5,S.dead),m:"sun",grow:1});
         const ck=part("clock","ck",200,0,{t:S.dead/4,w:84,d:84,h:96});
         return {B:[c12,c14,ck],L:[above(c12,"안정한 ¹²C"),under(c12,"안 변해요"),above(c14,`¹⁴C ${[100,50,25,12.5][S.dead]}%`,{tone:"sun"}),under(ck,num(S.dead*T14)+"년 경과")],V:[[0,0,180]]};
       }},
      {n:"나이 계산",k:"직접 해보기",h:"남은 비율로 나이를 구해요",
       b:`<p>남은 ¹⁴C 비율(R)로 <b>나이 = 5,730 × log₂(100 ÷ R)</b>를 계산해요.</p>`,
       c:S=>{ const y=age14(S.pct), k=Math.log2(100/S.pct);
         return ctl(range("남은 ¹⁴C 비율","pct",S.pct,2,100,1,S.pct+"%","오래전","방금"))+
           `<p>반감기 <b>${k.toFixed(2)}번</b> 경과 → 약 <b>${num(y)}년 전</b> 유물이에요.</p>`; },
       r:`질량 분석기(AMS)는 ¹⁴C 원자를 직접 세어 아주 작은 조각도 재요.`,
       scene:S=>{
         const y=age14(S.pct), pk=part("pack","art",-220,0,{w:72,d:62,h:52,m:"card",text:"유물"});
         const b1=part("bar","rem",0,0,{h:Math.max(6,S.pct*1.5),m:"sun",grow:1}), b2=part("bar","age",210,0,{h:Math.max(8,y/220),m:"acc",grow:1});
         return {B:[pk,b1,b2],L:[under(pk,"시료 분석"),above(b1,`남은 ¹⁴C ${S.pct}%`,{tone:"sun"}),above(b2,`약 ${num(y)}년`,{tone:"ok"}),under(b2,"계산한 나이")],W:[link(pk,b1),{...link(b1,b2),arrow:1}],V:[[210,0,180]]};
       }},
      {n:"5만 년 한계",k:"직접 해보기",h:"너무 오래되면 흔적이 사라져요",legend:"실제 한계는 장비와 시료 오염에 따라 4만~5만 년 안팎이에요.",
       b:`<p>반감기 10번(약 5만 7천 년)이 지나면 ¹⁴C는 <b>0.1%도 남지 않아요.</b> 배경 잡음과 구분하기 어려워져 더 오래된 화석은 잴 수 없어요.</p>`,
       c:S=>{ const r=rem14(S.kyr);
         return ctl(range("유물의 진짜 나이","kyr",S.kyr,0,60,5,S.kyr===0?"0년":S.kyr+"천 년","최근","6만 년"))+
           `<p>남은 비율은 <b>${r<.05?"0.05% 미만":r.toFixed(2)+"%"}</b>. ${r>=.2?"신호가 잡음보다 커서 탄소-14로 나이를 잴 수 있어요.":"신호가 잡음 아래로 묻혀 버렸어요. 공룡 뼈(6,600만 년 전)에는 쓸 수 없어요."}</p>`; },
       scene:S=>{
         const vals=seq(7,i=>rem14(i*10)), idx=Math.min(6,Math.round(S.kyr/10)), r=rem14(S.kyr);
         const B=chart(vals,{x:-230,y:10,sp:58,w:42,d:54,unit:1.5,id:"lm",tone:i=>i===idx?(r<.2?"bad":"sun"):"acc"});
         const det=part("particle2Det","dt",230,10,{kind:"geiger",read:r<.2?"잡음":r.toFixed(1)+"%",st:r<.2?"bad":"ok"});
         return {B:[...B,det],L:[above(B[idx],`${S.kyr}천 년 → ${r<.05?"<0.05":r.toFixed(2)}%`,{tone:r<.2?"bad":"sun"}),under(det,r<.2?"구분 불가":"측정 가능",{tone:r<.2?"bad":"ok"})],V:[[-250,0,180],[260,0,140]]};
       }},
      {n:"암석의 시계",k:"직접 해보기",h:"오래된 암석은 우라늄과 납으로",
       b:`<p>아주 오래된 돌은 반감기가 약 <b>45억 년</b>인 우라늄-238이 납-206으로 바뀐 비율을 재요.</p>`,
       c:S=>{ const u=remU(S.byr), pb=100-u;
         return ctl(range("암석이 굳은 뒤 시간","byr",S.byr,0,45,5,S.byr===0?"방금 굳음":S.byr+"억 년","0년","45억 년"))+
           `<p>²³⁸U <b>${num1(u)}%</b>, ²⁰⁶Pb <b>${num1(pb)}%</b>. 지구 나이(약 45~46억 년)도 이렇게 구했어요.</p>`; },
       r:`지르콘 결정은 굳을 때 납을 밀어내어 나중에 생긴 납만 깨끗이 세요.`,
       scene:S=>{
         const u=remU(S.byr), pb=100-u, pd=part("pad","rk",0,0,{w:420,d:160,h:14,m:"off"});
         const bu={...part("bar","bu",-125,20,{h:Math.max(6,u*1.5),m:"acc",grow:1}),z:14}, bp={...part("bar","bp",125,-20,{h:Math.max(6,pb*1.5),m:"sun",grow:1}),z:14};
         return {B:[pd,bu,bp],L:[above(bu,`²³⁸U ${num1(u)}%`),above(bp,`²⁰⁶Pb ${num1(pb)}%`,{tone:"sun"}),under(pd,"광물 결정(지르콘) 속 비율")],V:[[0,0,190]]};
       }},
      {n:"나이테 보정",k:"직접 해보기",h:"나이테와 맞춰 시계를 교정해요",legend:"보정 차이는 시대별 경향을 보여 주는 어림 예시예요.",
       b:`<p>옛날 태양 활동과 지구 자기장에 따라 대기 속 ¹⁴C 양이 조금씩 달랐어요. 그래서 1년마다 생기는 <b>나이테</b>와 맞춰 오차를 고쳐요.</p>`,
       c:S=>{ const [,raw,tr]=CAL[S.calE];
         return ctl(picks("유물 시대","calE",CAL.map(c=>c[0]),S.calE)+picks("보정 적용","calOn",["단순 계산","나이테 보정"],S.calOn))+
           `<p>${S.calOn?`나이테 기준표로 고치면 <b>${num(tr)}년 전</b>이에요. 단순 계산(${num(raw)}년)과 ${num(Math.abs(tr-raw))}년 차이가 나요.`:`대기 ¹⁴C가 늘 같았다고 가정하면 <b>${num(raw)}년 전</b>으로 나와요. 보정을 켜서 비교해 보세요.`}</p>`; },
       scene:S=>{
         const [,raw,tr]=CAL[S.calE];
         const tree=part("db","tr",-210,0,{w:110,d:110,h:34,n:1,m:"card",text:"나이테"});
         const b1=part("bar","b1",20,0,{h:raw/32,m:"steel",grow:1}), b2=part("bar","b2",200,0,{h:(S.calOn?tr:raw)/32,m:S.calOn?"green":"sun",grow:1});
         return {B:[tree,b1,b2],L:[under(tree,"1년마다 줄 1개"),above(b1,`단순 ${num(raw)}년`),above(b2,S.calOn?`보정 ${num(tr)}년`:"보정 전",{tone:S.calOn?"ok":"sun"})],W:[link(tree,b2)],V:[[200,0,180]]};
       }},
      {n:"방법 고르기",k:"직접 해보기",h:"유물마다 맞는 시계가 달라요",legend:EX,
       b:`<p>생물인지 암석인지, 얼마나 오래됐는지 보고 맞는 방법을 골라 보세요.</p>`,
       c:S=>{ const [,ans,why]=QUIZ_IT[S.qIt], ok=S.qM===ans;
         return ctl(picks("무엇의 나이를 잴까요?","qIt",QUIZ_IT.map(x=>x[0]),S.qIt)+picks("고른 방법","qM",METHS,S.qM))+
           `<p class="${ok?"ok-msg":""}"><b>${ok?"맞아요!":"다시 골라요."}</b> ${why}</p>`; },
       scene:S=>{
         const [nm,ans]=QUIZ_IT[S.qIt], ok=S.qM===ans;
         const it=part("pack","obj",-200,0,{w:92,d:74,h:64,m:S.qIt<2?"card":"off",text:nm.split(" ").at(-1),fs:16});
         const tool=S.qM===0?part("clock","tl",170,0,{t:.35,w:88,d:88,h:100}):S.qM===1?part("particle2Nuc","tl",170,0,{cnt:14,red:7,tag:"U→Pb",m:"teal"}):part("db","tl",170,0,{w:100,d:100,h:36,n:1,m:"card",text:"나이테"});
         return {B:[it,tool],L:[above(it,nm),above(tool,ok?"알맞아요":"다시 골라요",{tone:ok?"ok":"bad"}),under(tool,METHS[S.qM])],W:[{...link(it,tool),tone:ok?"sun":"cut",arrow:ok}]};
       }}
    ]
  };
})();

/* ═════════ 4. DETECT: 눈에 안 보이는 것을 보는 법 ═════════ */
const DETECT=(()=>{
  const GM_R=[["약함",0.2],["보통",1.0],["높음",4.0]]; // 초당 평균
  const MYST=[
    ["흔적 A","alpha",0,"굵고 짧게 곧장 뻗었어요. 무겁고 전하가 +2인 <b>알파 입자</b>예요."],
    ["흔적 B","beta",1,"가늘고 구불구불해요. 가벼워 공기 분자에 부딪혀 꺾이는 <b>베타 입자(전자)</b>예요."],
    ["흔적 C","muon",2,"가늘고 상자를 끝까지 가로질러요. 에너지가 아주 큰 <b>우주선 뮤온</b>이에요."]
  ];
  const PART3=["알파 (+2)","전자 (−1)","감마 (0)"];
  const SECS=[1,4,16,64,100];
  const PLACES=[["지표면",1,"공기층이 두꺼워 대부분 막히지만, 손바닥 위로 초당 1개꼴의 뮤온이 지나가요."],
    ["높은 산",3,"해발 3 km는 공기가 얇아 지표면보다 뮤온이 약 3배 늘어나요."],
    ["깊은 지하",0.05,"두꺼운 바위가 뮤온 대부분을 막아 줘요. 드문 입자 실험실이 땅속에 있는 이유예요."]];
  const trials=memo(sec=>{
    const r=rng(41+sec*7), m=sec*10;
    return seq(5,()=>{
      if(m<=30) return poisson(r,m);
      const u1=Math.max(1e-9,r()), u2=r(), z=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);
      return Math.max(0,Math.round(m+Math.sqrt(m)*z));
    });
  });
  return {
    id:"detector",title:"눈에 안 보이는 것을 보는 법",sub:"방사선이 남긴 물방울 흔적과 전기 신호로 입자의 정체를 읽어요.",legend:SIM,
    key:"안개상자 가이거 계수기 로렌츠 힘 자기장 섬광 검출기 포아송 불확실성 뮤온",
    init:()=>({step:0,gmLvl:1,gmLog:[1,0,2,1,1,1],gmSeed:1,trk:0,guess:0,mag:1,mRay:0,scE:6,sec:16,loc:0}),
    enter:S=>{ S.gmLog=[1,0,2,1,1,1]; S.gmSeed=1; },
    acts:{
      gmTick:S=>{
        const r=rng(99+S.gmSeed*17+S.gmLvl*53); S.gmSeed++;
        const k=poisson(r,GM_R[S.gmLvl][1]);
        S.gmLog=[...S.gmLog.slice(1),k];
      }
    },
    goals:[["안개상자와 가이거 계수기",0],["흔적과 자기장으로 입자 읽기",2],["섬광 검출기의 원리",4],["셈의 불확실성 √N 계산",5],["우주에서 오는 뮤온",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원리","물방울 응결",0],["보이는 것","입자의 흔적",1]];
      if(s===1) return [["평균 속도",GM_R[S.gmLvl][1]+"회/초",0],["방금 1초",S.gmLog.at(-1)+"회 딸깍",1]];
      if(s===2){ const ok=S.guess===MYST[S.trk][2]; return [["관찰 중",MYST[S.trk][0],0],["판정",ok?"맞혔어요!":"다시 보기",1]]; }
      if(s===3) return [["입자",PART3[S.mRay],0],["휘는 모습",S.mag===1||S.mRay===2?"곧장 감":S.mRay===0?"조금 휨":"반대로 크게 휨",1]];
      if(s===4) return [["입사 에너지",(S.scE/10).toFixed(1)+" MeV",0],["빛·신호 세기",Math.round(S.scE/14*100)+"%",1]];
      if(s===5){ const N=S.sec*10, err=Math.sqrt(N); return [["센 횟수 (N)",num(N)+"회",0],["흔들림 (±√N)","±"+err.toFixed(1),1],["상대 오차",(err/N*100).toFixed(1)+"%",1]]; }
      return [["장소",PLACES[S.loc][0],0],["상대 뮤온 수",PLACES[S.loc][1]+"배",1]];
    },
    steps:[
      {n:"안개상자",k:"개념",h:"눈에 안 보이는 입자가 비행운을 남겨요",legend:EX,
       b:`<p>바닥을 아주 차갑게 식혀 알코올 증기를 꽉 채운 상자예요. 전하를 띤 입자가 지나가면 길을 따라 작은 물방울이 맺혀 <b>하얀 줄</b>이 드러나요.</p><p>하늘의 비행기가 남기는 비행운과 같은 원리예요.</p>`,
       r:`1911년 윌슨이 발명해 노벨상을 받았어요. 드라이아이스와 투명 통만 있어도 과학관에서 직접 볼 수 있어요.`,
       scene:()=>{
         const c=part("particle2Det","cc",0,0,{kind:"cloud",trk:"mix",w:220,d:170,h:112});
         return {B:[c],L:[above(c,"알파(굵음) · 베타(구불) · 뮤온(길쭉)",{tone:"sun"}),under(c,"차가운 바닥 + 알코올 증기")]};
       }},
      {n:"가이거 계수기",k:"직접 해보기",h:"입자 하나마다 딸깍 소리가 나요",
       b:`<p>기체가 든 관에 방사선이 들어오면 기체에서 전자가 떨어져 나오고, 높은 전압에 끌려가며 작은 전류가 흘러 <b>딸깍</b> 하고 세어요.</p>`,
       c:S=>ctl(picks("방사선 세기","gmLvl",GM_R.map(x=>x[0]),S.gmLvl)+GAP+act("gmTick","1초 더 재기"))+
         `<p>최근 6초 기록: <b>${S.gmLog.join(", ")}회</b>. 평균은 일정해도 1초마다 세는 숫자는 매번 들쭉날쭉해요.</p>`,
       r:`가이거 계수기는 입자가 몇 개 들어왔는지 빠르게 세지만, 어떤 에너지의 입자인지는 구분하지 못해요.`,
       scene:S=>{
         const det=part("particle2Det","gm",-190,0,{kind:"geiger",read:S.gmLog.at(-1)+" /s",st:S.gmLvl===2?"busy":"ok"});
         const B=chart(S.gmLog,{x:30,y:0,sp:48,w:36,d:50,unit:22,id:"gmb",tone:i=>i===5?"sun":"acc"});
         return {B:[det,...B],L:[under(det,"가이거 계수기"),above(B[5],`방금 ${S.gmLog[5]}회`,{tone:"sun"})],V:[[280,0,160]]};
       }},
      {n:"흔적 읽기",k:"직접 해보기",h:"굵기와 길이로 입자를 알아맞혀요",legend:EX,
       b:`<p>안개상자 속 흔적 모양만 보고도 입자의 성격을 읽을 수 있어요. 세 가지 흔적을 보고 어떤 입자인지 골라 보세요.</p>`,
       c:S=>{ const [,tk,ans,why]=MYST[S.trk], ok=S.guess===ans;
         return ctl(picks("흔적 고르기","trk",MYST.map(x=>x[0]),S.trk)+picks("어떤 입자일까요?","guess",["알파 입자","베타 입자","우주선 뮤온"],S.guess))+
           `<p class="${ok?"ok-msg":""}"><b>${ok?"정답이에요!":"다시 살펴보세요."}</b> ${ok?why:"선의 굵기와 얼마나 곧게 뻗었는지 보세요."}</p>`; },
       scene:S=>{
         const [,tk,ans]=MYST[S.trk], ok=S.guess===ans;
         const c=part("particle2Det","cc",0,0,{kind:"cloud",trk:tk,w:230,d:175,h:112});
         return {B:[c],L:[above(c,ok?["알파 입자","베타 입자","우주선 뮤온"][ans]:MYST[S.trk][0]+" 관찰 중",{tone:ok?"ok":"sun"}),under(c,"굵기 · 구부러짐 · 길이를 보세요")]};
       }},
      {n:"자기장에서 휨",k:"직접 해보기",h:"자석을 대면 전하와 무게가 드러나요",legend:EX,
       b:`<p>검출기에 자기장을 걸면 전하를 띤 입자는 옆으로 힘을 받아 휘어요. <b>휘는 방향</b>이 전하 부호(+, −)를, <b>휘는 정도</b>가 무게를 알려 줘요.</p>`,
       c:S=>{ const mg=S.mag-1;
         return ctl(picks("자기장","mag",["아래쪽","끄기","위쪽"],S.mag)+picks("입자","mRay",PART3,S.mRay))+
           `<p>${mg===0?"자기장이 꺼져 있어 모든 입자가 곧장 지나가요.":S.mRay===2?"감마선은 전하가 0이라 자기장에서도 <b>전혀 휘지 않아요.</b>":S.mRay===0?"알파 입자는 양전하(+)이고 아주 무거워서 한쪽으로 <b>살짝만</b> 휘어요.":"전자는 음전하(−)이고 아주 가벼워서 알파와 <b>반대쪽으로 크게</b> 휘어요."}</p>`; },
       scene:S=>{
         const mg=S.mag-1;
         const m1=part("pad","mn",0,-130,{w:150,d:42,h:24,m:mg===0?"off":mg>0?"bad":"acc",text:mg===0?"OFF":mg>0?"N극":"S극"});
         const c=part("particle2Det","cc",0,15,{kind:"cloud",trk:"curve",mag:mg,ray:S.mRay,w:220,d:160,h:106});
         return {B:[m1,c],L:[above(m1,mg===0?"자기장 꺼짐":"자기장 켜짐",{tone:mg===0?"mute":"sun"}),under(c,PART3[S.mRay]+" 경로")]};
       }},
      {n:"섬광 검출기",k:"직접 해보기",h:"빛의 세기로 에너지를 재요",
       b:`<p>특수 결정에 방사선이 닿으면 작은 <b>섬광(빛)</b>이 나요. 에너지가 클수록 빛과 전기 신호도 커져요.</p>`,
       c:S=>ctl(range("감마선 에너지","scE",S.scE,2,14,2,(S.scE/10).toFixed(1)+" MeV","낮음","높음"))+
         `<p>신호 높이가 <b>${Math.round(S.scE/14*100)}%</b>예요. 이 높이로 어떤 핵종인지 구별해요.</p>`,
       r:`핵종마다 감마선 에너지가 지문처럼 달라서 종류를 찾아낼 수 있어요.`,
       scene:S=>{
         const k=S.scE/14;
         const sc=part("particle2Det","sc",-150,0,{kind:"scint",flash:k,w:150,d:108,h:96});
         const wave=seq(12,i=>i===5?k:i===4||i===6?k*.45:.06);
         const mon=part("monitor","mn",170,0,{data:wave,st:k>.7?"busy":"ok",w:150,d:64,h:118});
         return {B:[sc,mon],L:[above(sc,"결정 + 광전자증배관",{tone:"sun"}),under(sc,`에너지 ${(S.scE/10).toFixed(1)} MeV`),under(mon,"신호 높이 = 에너지")],W:[{...link(sc,mon),flow:go2(1.2,"sun",2),arrow:1}]};
       }},
      {n:"셈과 불확실성",k:"직접 해보기",h:"N번 세면 ±√N만큼 흔들려요",legend:"초당 평균 10회가 들어오는 신호를 다섯 번 반복해 잰 모의실험이에요.",
       b:`<p>방사선 붕괴는 무작위라 N번 세면 자연스럽게 <b>±√N</b>만큼 흔들려요. 오래 잴수록 전체에 대한 오차 비율(1/√N)이 작아져요.</p>`,
       c:S=>{ const N=S.sec*10, er=Math.sqrt(N), tr=trials(S.sec);
         return ctl(pickN("재는 시간","sec",SECS,S.sec,"초"))+
           `<p>평균 <b>${num(N)}회 ± ${er.toFixed(1)}회</b> (상대 오차 <b>${(er/N*100).toFixed(1)}%</b>). ${S.sec===1?"너무 짧게 재면 들쭉날쭉해요.":"시간을 4배 늘릴 때마다 상대 오차가 절반으로 줄어요."}</p>`; },
       scene:S=>{
         const tr=trials(S.sec), N=S.sec*10, rel=tr.map(v=>v/N);
         const B=chart(rel,{x:-140,y:0,sp:70,w:48,d:56,unit:110,id:"tr",tone:i=>Math.abs(rel[i]-1)>.12?"bad":"acc"});
         return {B,L:[above(B[2],`5번 반복 · 상대 오차 ±${(100/Math.sqrt(N)).toFixed(1)}%`,{tone:"sun"}),under(B[0],`${num(tr[0])}회`),under(B[4],`${num(tr[4])}회`)],V:[[0,0,190]]};
       }},
      {n:"우주에서 온 입자",k:"직접 해보기",h:"지금도 우주선 뮤온이 내려와요",legend:"지표면 대비 상대 비율의 어림값이에요.",
       b:`<p>주변에 선원이 없어도 검출기가 반응해요. 우주선이 대기에서 만든 <b>뮤온</b>이 늘 내려와요.</p>`,
       c:S=>ctl(picks("어디에서 잴까요?","loc",PLACES.map(x=>x[0]),S.loc))+
         `<p>${PLACES[S.loc][2]}</p>`,
       r:`중성미자나 암흑 물질을 찾는 검출기는 뮤온을 피하려 깊은 지하 터널에 둬요.`,
       scene:S=>{
         const k=PLACES[S.loc][1];
         const env=S.loc===0?part("tower","en",-200,0,{h:96}):S.loc===1?part("bar","en",-200,0,{w:110,d:90,h:140,m:"teal"}):part("particle2Wall","en",-200,0,{kind:"conc",w:90,d:100,h:126,layers:3});
         const det=part("particle2Det","cc",30,0,{kind:"cloud",trk:"muon",w:146,d:114,h:90});
         const bar=part("bar","mb",235,0,{h:Math.max(8,k*52),m:S.loc===1?"sun":S.loc===2?"green":"acc",grow:1});
         return {B:[env,det,bar],L:[under(env,PLACES[S.loc][0]),under(det,"안개상자"),above(bar,`상대 ${k}배`,{tone:"sun"})],W:[{...link(env,det),flow:S.loc<2?go2(S.loc===1?.8:1.6,"sun",S.loc===1?3:1):null}],V:[[235,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 5. SHIELD_: 막는 법과 양 ═════════ */
const SHIELD_=(()=>{
  const RAYS=["알파 (α)","베타 (β⁻)","감마 (γ)"];
  const SHD=[["없음","paper"],["종이","paper"],["알루미늄","alu"],["두꺼운 납","lead"]];
  // 남은 비율(예시 %)
  const LEFT=[[100,0,0,0],[100,85,0,0],[100,99,85,15]];
  const HVL=[["납 (1겹 ≈ 1.2 cm)",1.2,"lead"],["콘크리트 (1겹 ≈ 6 cm)",6,"conc"]];
  const UNITS=[
    ["Bq (베크렐)","1초에 핵이 몇 번 붕괴하는지(방사능)를 세어요. 1 Bq은 1초에 1번 붕괴한다는 뜻이에요."],
    ["Gy (그레이)","물질 1 kg이 실제로 흡수한 에너지(J)예요. 몸에 닿아 흡수된 물리적인 양을 뜻해요."],
    ["Sv (시버트)","방사선 종류와 장기별 민감도까지 반영해 <b>사람 몸에 미치는 영향</b>을 나타내요. 안전 기준은 Sv(주로 mSv)로 정해요."]
  ];
  const HOSP=[
    ["없음",1.0,"막이 없고 가까우면 하루 선량이 빠르게 쌓여요."],
    ["납 앞치마",0.1,"납 앞치마가 몸통에 닿는 산란 X선을 크게 줄여요."],
    ["칸막이",0.01,"납유리 칸막이 뒤로 물러나면 노출이 거의 없어요."]
  ];
  const STDS=[
    ["일반인 연간 한도",1,"자연 방사선과 병원 진료는 빼고, 인공 방사선 노출을 <b>연 1 mSv 이하</b>로 제한해요."],
    ["종사자 연간 평균",20,"방사선 작업 종사자는 정기 검사와 선량계 관리를 받으며 <b>5년 평균 연 20 mSv 이하</b>(최대 연 50 mSv)를 지켜요."],
    ["ALARA 원칙",0.2,"한도 아래라도 ‘합리적으로 달성할 수 있는 만큼 낮게(ALARA)’ 줄이는 것이 국제 안전 원칙이에요."]
  ];
  return {
    id:"shielding",title:"막는 법과 양",sub:"시간·거리·차폐의 계산과 선량 단위, 안전 기준을 함께 배워요.",legend:SIM,
    key:"방호 시간 거리 차폐 역제곱 법칙 반가층 Bq Gy Sv 시버트 안전 기준 ALARA",
    init:()=>({step:0,dist:2,ray:2,shd:0,hvlM:0,hvlN:2,unit:2,hosp:2,exams:20,std:0}),
    goals:[["시간·거리·차폐 세 원칙",0],["거리 제곱 법칙 계산",1],["재료와 반가층 계산",2],["Bq·Gy·Sv 단위 구별",4],["병원 방호와 안전 기준",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["방호 원칙","시간 · 거리 · 차폐",1]];
      if(s===1){ const v=100/(S.dist*S.dist); return [["거리",S.dist.toFixed(1)+" m",0],["상대 세기",v.toFixed(1)+"%",1]]; }
      if(s===2) return [["방사선",RAYS[S.ray],0],["남은 세기",LEFT[S.ray][S.shd]+"%",1]];
      if(s===3){ const p=Math.pow(.5,S.hvlN)*100, cm=(S.hvlN*HVL[S.hvlM][1]).toFixed(1); return [["두께",`${S.hvlN}겹 (${cm} cm)`,0],["남은 세기",(p<1?p.toFixed(2):num1(p))+"%",1]]; }
      if(s===4) return [["단위",UNITS[S.unit][0],1],["무엇을 재나",["초당 붕괴 수","흡수 에너지","인체 영향"][S.unit],0]];
      if(s===5){ const d=S.exams*0.002*HOSP[S.hosp][1]; return [["하루 촬영",S.exams+"건",0],["의료진 추정 선량",(d*1000).toFixed(1)+" μSv",1]]; }
      return [["기준",STDS[S.std][0],0],["값",S.std===2?"최대한 낮게":STDS[S.std][1]+" mSv/년",1]];
    },
    steps:[
      {n:"세 가지 원칙",k:"개념",h:"시간은 짧게, 거리는 멀리, 막은 두껍게",legend:EX,
       b:`<p>방사선 방호의 기본은 뜨거운 모닥불을 피하는 법과 같아요. 가까이 있는 <b>시간</b>을 줄이고, <b>거리</b>를 띄우고, 사이에 <b>차폐벽</b>을 세워요.</p><p>안전 기준을 지키기 위해 이 세 가지를 늘 함께 써요.</p>`,
       scene:()=>{
         const sr=part("hub","sr",-250,0,{w:72,d:72,h:34,m:"sun",icon:"star"}), w=part("particle2Wall","w",-50,0,{kind:"lead",layers:2}), p=part("person","p",210,0,{h:64,m:"green"}), c=part("clock","t",210,-145,{t:.18,w:74,d:74,h:84});
         return {B:[sr,w,c,p],L:[under(sr,"방사선원"),above(w,"3. 막으로 차단"),above(c,"1. 시간 짧게",{tone:"sun"}),under(p,"2. 거리 멀리",{tone:"ok"})],W:[{...link(sr,w),flow:go2(1.4,"sun",2),arrow:1},{...link(w,p),tone:"mute"}]};
       }},
      {n:"거리 법칙",k:"직접 해보기",h:"거리 두 배면 세기는 1/4",
       b:`<p>사방으로 퍼지는 방사선은 공 껍질 넓이(4πr²)에 맞춰 묽어져 <b>1/d²</b>로 줄어요.</p>`,
       c:S=>{ const v=100/(S.dist*S.dist);
         return ctl(range("거리 (d)","dist",S.dist,1,5,.5,S.dist.toFixed(1)+" m","1 m","5 m"))+
           `<p>${S.dist.toFixed(1)} m에서는 100 ÷ ${(S.dist*S.dist).toFixed(2)} = <b>${v.toFixed(1)}%</b>예요. 조금만 멀어져도 크게 줄어요.</p>`; },
       r:`2배 떨어지면 25%, 3배면 11%예요. 안전 구역에 출입선을 긋는 이유예요.`,
       scene:S=>{
         const v=100/(S.dist*S.dist), px=-120+(S.dist-1)*75;
         const src=part("hub","sr",-250,0,{w:72,d:72,h:34,m:"sun",icon:"star"});
         const pe=part("person","pe",px,0,{h:62,m:v>30?"bad":v>12?"sun":"green"});
         const bar=part("bar","br",260,0,{h:Math.max(8,v*1.5),m:v>30?"bad":v>12?"sun":"green",grow:1});
         return {B:[src,pe,bar],L:[under(src,"기준점"),above(pe,`${S.dist.toFixed(1)} m`,{tone:"sun"}),above(bar,`${v.toFixed(1)}%`,{tone:v>30?"bad":"ok"})],W:[{...link(src,pe),flow:go2(1+S.dist*.35,"sun",2)}],V:[[-260,0,0],[280,0,180]]};
       }},
      {n:"재료 차이",k:"직접 해보기",h:"종이·알루미늄·납의 역할을 견줘요",legend:EX,
       b:`<p>방사선 종류마다 잘 막는 재료가 달라요. 알파·베타·감마에 네 가지 막을 차례로 대어 보고 통과량을 확인해요.</p>`,
       c:S=>{ const lf=LEFT[S.ray][S.shd];
         return ctl(picks("방사선","ray",RAYS,S.ray)+picks("차폐 재료","shd",SHD.map(x=>x[0]),S.shd))+
           `<p>남은 세기 약 <b>${lf}%</b>. ${lf===0?"완전히 막혔어요!":lf<30?"대부분 막고 크게 줄었어요.":"이 재료로는 막기 어려워요. 더 알맞은 막을 골라 보세요."}</p>`; },
       scene:S=>{
         const lf=LEFT[S.ray][S.shd], src=part("hub","sr",-240,0,{w:74,d:74,h:34,m:"acc",icon:"bolt"});
         const B=[src], L=[under(src,RAYS[S.ray])], W=[];
         const det=part("particle2Det","dt",230,0,{kind:"geiger",read:lf+"%",st:lf===0?"ok":lf<30?"busy":"bad"});
         if(S.shd>0){
           const wl=part("particle2Wall","wl",0,0,{kind:SHD[S.shd][1],w:[16,18,28,54][S.shd],layers:S.shd===3?2:1});
           B.push(wl); L.push(above(wl,SHD[S.shd][0]));
           W.push({...link(src,wl),flow:go2(1.2,"sun",3),arrow:1});
           if(lf>0) W.push({...link(wl,det),tone:lf>50?"bad":"sun",flow:go2(lf>50?1.3:2.4,lf>50?"bad":"sun",lf>50?3:1),arrow:1});
         }else{
           W.push({...link(src,det),tone:"bad",flow:go2(1.2,"bad",3),arrow:1});
         }
         B.push(det); L.push(under(det,lf===0?"안전 차단":`통과 ${lf}%`,{tone:lf===0?"ok":lf<30?"sun":"bad"}));
         return {B,L,W};
       }},
      {n:"반가층 계산",k:"직접 해보기",h:"한 겹 더할 때마다 절반씩 줄어요",legend:"약 1 MeV 감마선 기준 어림 두께예요. 에너지에 따라 두께가 달라져요.",
       b:`<p>감마선 세기를 딱 절반으로 줄이는 벽 두께를 <b>반가층</b>이라고 해요. n겹을 쌓으면 <b>(½)<sup>n</sup></b>만 남아요.</p>`,
       c:S=>{ const p=Math.pow(.5,S.hvlN)*100, cm=(S.hvlN*HVL[S.hvlM][1]).toFixed(1);
         return ctl(picks("벽 재료","hvlM",HVL.map(x=>x[0]),S.hvlM)+GAP+range("반가층 겹 수 (n)","hvlN",S.hvlN,0,6,1,S.hvlN+"겹","0겹","6겹"))+
           `<p>총 두께 <b>${cm} cm</b>를 지나면 <b>${p<1?p.toFixed(2):num1(p)}%</b>만 남아요. 밀도가 큰 납은 콘크리트보다 5배쯤 얇아도 같은 효과를 내요.</p>`; },
       scene:S=>{
         const p=Math.pow(.5,S.hvlN)*100, src=part("hub","sr",-250,0,{w:70,d:70,h:34,m:"acc",icon:"bolt"});
         const B=[src], L=[under(src,"감마선 100%")], W=[];
         const bar=part("bar","br",240,0,{h:Math.max(6,p*1.5),m:p<10?"green":p<40?"sun":"bad",grow:1});
         if(S.hvlN>0){
           const wl=part("particle2Wall","wl",0,0,{kind:HVL[S.hvlM][2],w:Math.min(110,18+S.hvlN*14),layers:S.hvlN});
           B.push(wl); L.push(above(wl,`${S.hvlN}겹 (${(S.hvlN*HVL[S.hvlM][1]).toFixed(1)} cm)`));
           W.push({...link(src,wl),flow:go2(1.1,"sun",3),arrow:1},{...link(wl,bar),flow:go2(1.4+S.hvlN*.4,p<10?"green":"sun",Math.max(1,4-Math.floor(S.hvlN/2))),arrow:1});
         }else W.push({...link(src,bar),tone:"bad",flow:go2(1.1,"bad",3),arrow:1});
         B.push(bar); L.push(above(bar,`${p<1?p.toFixed(2):num1(p)}%`,{tone:p<10?"ok":"sun"}));
         return {B,L,W,V:[[240,0,180]]};
       }},
      {n:"Bq·Gy·Sv",k:"직접 해보기",h:"재는 관점이 세 가지예요",legend:EX,
       b:`<p>비에 비유하면 <b>Bq</b>는 빗방울 수, <b>Gy</b>는 젖은 물의 양, <b>Sv</b>는 몸이 느끼는 영향이에요.</p>`,
       c:S=>ctl(picks("단위 살펴보기","unit",UNITS.map(u=>u[0]),S.unit))+
         `<p>${UNITS[S.unit][1]}</p>`,
       r:`같은 1 Gy라도 몸속 알파선은 감마선보다 영향이 약 20배 커서 20을 곱해요.`,
       scene:S=>{
         const n=part("particle2Nuc","u0",-230,0,{cnt:12,red:6,glow:S.unit===0,tag:"Bq",m:S.unit===0?"sun":"acc"});
         const pk=part("pack","u1",0,0,{w:76,d:68,h:64,m:S.unit===1?"sun":"steel",text:"Gy",fs:20});
         const pe=part("person","u2",230,0,{h:68,m:S.unit===2?"sun":"green"});
         return {B:[n,pk,pe],L:[under(n,"방출 횟수 (Bq)",{tone:S.unit===0?"sun":"mute"}),above(pk,"흡수 에너지 (Gy)",{tone:S.unit===1?"sun":"mute"}),under(pe,"인체 영향 (Sv)",{tone:S.unit===2?"sun":"mute"})],W:[{...link(n,pk),arrow:1},{...link(pk,pe),arrow:1}]};
       }},
      {n:"병원 방호",k:"직접 해보기",h:"앞치마와 칸막이로 막아요",legend:"산란 X선 기준 방호 효과를 보여 주는 예시예요.",
       b:`<p>의료진은 하루 수십 번 촬영을 도와 <b>납 앞치마</b>와 <b>칸막이</b>로 노출을 줄여요.</p>`,
       c:S=>{ const d=S.exams*0.002*HOSP[S.hosp][1];
         return ctl(picks("방호 방법","hosp",HOSP.map(x=>x[0]),S.hosp)+range("하루 촬영 건수","exams",S.exams,10,50,10,S.exams+"건","10건","50건"))+
           `<p>하루 약 <b>${(d*1000).toFixed(1)} μSv</b>. ${HOSP[S.hosp][2]}</p>`; },
       r:`X선·CT 촬영 원리는 ‘의료기기(medical)’ 앱에서 다뤄요.`,
       scene:S=>{
         const mon=part("monitor","xr",-230,0,{icon:"photo",w:116,d:58,h:102});
         const pe=part("person","dr",200,0,{h:64,m:S.hosp===0?"bad":"green"});
         const B=[mon,pe], L=[under(mon,"촬영 장치"),under(pe,S.hosp===2?"칸막이 뒤 안전":S.hosp===1?"납 앞치마 착용":"보호 없음",{tone:S.hosp===0?"bad":"ok"})], W=[];
         if(S.hosp===2){
           const wl=part("particle2Wall","wl",10,0,{kind:"lead",layers:2});
           B.push(wl); L.push(above(wl,"방호 칸막이",{tone:"sun"}));
           W.push({...link(mon,wl),flow:go2(1.4,"sun",2)});
         }else W.push({...link(mon,pe),tone:S.hosp===0?"bad":"sun",flow:go2(S.hosp===0?1.1:2.2,S.hosp===0?"bad":"sun",S.hosp===0?3:1)});
         return {B,L,W};
       }},
      {n:"안전 기준",k:"직접 해보기",h:"선량 한도는 국제 권고와 법으로 지켜요",legend:"국제방사선방호위원회(ICRP) 권고와 국내 법령 기준이에요.",
       b:`<p>방사선은 눈에 안 보이기 때문에, 나라마다 <b>연간 선량 한도</b>를 법으로 정하고 선량계로 기록하며 관리해요.</p>`,
       c:S=>ctl(picks("기준 살펴보기","std",STDS.map(x=>x[0]),S.std))+
         `<p>${STDS[S.std][2]}</p>`,
       r:`안전 기준은 사고를 막고 장기 건강을 지키려는 넉넉한 안전 여유를 두고 정해요.`,
       scene:S=>{
         const sf=part("safe","sf",-230,0,{icon:"shield",m:"green",w:84,d:72,h:84});
         const b1=part("bar","b1",-20,0,{h:24,m:S.std===0?"sun":"acc",grow:1});
         const b2=part("bar","b2",130,0,{h:150,m:S.std===1?"sun":"navy",grow:1});
         const b3=part("bar","b3",260,0,{h:10,m:S.std===2?"sun":"green",grow:1});
         return {B:[sf,b1,b2,b3],L:[under(sf,"국제 권고·법령"),above(b1,"일반인 1 mSv",{tone:S.std===0?"sun":"mute"}),above(b2,"종사자 20 mSv",{tone:S.std===1?"sun":"mute"}),under(b3,"ALARA 최소",{tone:S.std===2?"sun":"mute"})],V:[[260,0,180]]};
       }}
    ]
  };
})();

/* ═════════ 6. BACKGROUND: 일상 속의 방사선 ═════════ */
const BACKGROUND=(()=>{
  // UNSCEAR 세계 평균 자연 방사선 구성(mSv/년, 합계 약 2.42 mSv)
  const NAT=[
    ["라돈 (공기)",1.26,"땅속 우라늄이 붕괴하며 나온 라돈 기체를 숨 쉴 때 마셔요. 자연 방사선의 절반쯤을 차지해요."],
    ["땅과 건물",0.48,"화강암 같은 암석과 콘크리트 벽에 미량 들어 있는 자연 방사성 원소에서 와요."],
    ["우주 (하늘)",0.39,"우주에서 날아오는 입자가 대기를 뚫고 내려와요. 높은 산이나 비행기에서 커져요."],
    ["음식 (몸속)",0.29,"바나나, 채소, 물 등에 자연히 섞인 칼륨-40 같은 원소에서 와요."]
  ];
  const ALT=[
    ["지표면",0.04,0.04,"두꺼운 대기층이 우주선을 대부분 막아 줘요."],
    ["한라산 (2 km)",0.08,0.08,"공기가 얇아 시간당 우주 방사선이 지표면의 약 2배예요."],
    ["국내선 (10 km)",4.5,0.005,"1시간 비행은 약 0.005 mSv로 치과 X선 1회 수준이에요."],
    ["인천~뉴욕 왕복",5.0,0.13,"장거리 왕복은 약 0.1~0.15 mSv로 흉부 X선 1~2회 수준이에요."]
  ];
  const RADON=[200,130,75,40,25]; // Bq/m³ 예시
  const MED=[
    ["치과 X선",0.005,"자연 방사선 1일치도 안 되는 아주 작은 양이에요."],
    ["흉부 X선",0.1,"일상에서 약 보름 동안 받는 자연 방사선과 비슷해요."],
    ["자연 방사선 1년",2.4,"아무 검사를 안 받아도 지구에서 1년 살며 자연히 받는 세계 평균이에요."],
    ["복부 CT",8.0,"정밀 단층 사진이라 선량이 크지만, 꼭 필요한 진단을 위해 의사가 판단해 찍어요."]
  ];
  // 7단계 순서 맞추기 (작은 것 -> 큰 것 정답: 1 -> 3 -> 0 -> 2)
  const ITEMS=[
    {name:"흉부 X선",val:"0.1 mSv",rank:2,h:96},
    {name:"바나나 1개",val:"0.0001 mSv",rank:0,h:24},
    {name:"자연 1년",val:"2.4 mSv",rank:3,h:156},
    {name:"치과 X선",val:"0.005 mSv",rank:1,h:56}
  ];
  return {
    id:"background",title:"일상 속의 방사선",sub:"하늘, 땅, 공기, 음식에서 날마다 받는 자연 방사선을 숫자로 비교해요.",legend:"세계 평균(UNSCEAR)과 대표적인 어림값을 바탕으로 계산했어요.",
    key:"자연 방사선 배경 방사선 칼륨-40 바나나 라돈 환기 비행기 X선 선량 비교",
    init:()=>({step:0,ban:10,nat:0,alt:0,vent:1,med:1,ord:[],pick:0}),
    enter:S=>{ S.ord=[]; },
    changed:(S,k)=>{
      if(k==="pick"&&!S.ord.includes(S.pick)&&S.ord.length<4) S.ord=[...S.ord,S.pick];
    },
    acts:{ ordClear:S=>{ S.ord=[]; } },
    goals:[["자연 방사선의 네 갈래",0],["바나나와 몸속 칼륨-40",1],["높은 곳과 실내 라돈 환기",3],["의료 검사와 일상 선량 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["세계 평균","연 약 2.4 mSv",1],["한국 평균","연 약 3 mSv",0]];
      if(s===1){ const u=S.ban*0.1; return [["바나나",S.ban+"개",0],["어림 선량",u.toFixed(1)+" μSv",1],["자연 1년의",(u/2400*100).toFixed(3)+"%",0]]; }
      if(s===2){ const [nm,v]=NAT[S.nat]; return [["항목",nm,0],["연간 선량",v+" mSv",1],["비중",Math.round(v/2.42*100)+"%",0]]; }
      if(s===3){ const [nm,r,tot]=ALT[S.alt]; return [["장소",nm.split(" ")[0],0],["시간당",r+" μSv/h",0],[S.alt<2?"상대 세기":"이동 선량",S.alt<2?(r/0.04).toFixed(0)+"배":tot+" mSv",1]]; }
      if(s===4){ const c=RADON[S.vent]; return [["실내 라돈",c+" Bq/m³",1],["국내 권고 기준","148 Bq/m³ 이하",0]]; }
      if(s===5){ const [nm,v]=MED[S.med], d=v/2.4*365; return [["항목",nm,0],["선량",v+" mSv",1],["자연 방사선 환산",v>=2.4?(v/2.4).toFixed(1)+"년치":d<1?`약 ${Math.round(d*24)}시간치`:`약 ${Math.round(d)}일치`,1]]; }
      const done=S.ord.length===4, ok=done&&S.ord.every((idx,pos)=>ITEMS[idx].rank===pos);
      return [["고른 수",S.ord.length+" / 4",0],["결과",!done?"작은 것부터 고르세요":ok?"완벽해요!":"순서를 다시 확인해요",1]];
    },
    steps:[
      {n:"자연 방사선",k:"개념",h:"방사선은 원래 자연 속에도 있어요",legend:EX,
       b:`<p>방사선은 발전소나 병원에만 있지 않아요. 하늘의 우주선, 땅속 암석, 공기 중 라돈, 그리고 음식까지 날마다 소량의 <b>자연 방사선</b>을 받아요.</p><p>세계 평균은 1년에 약 <b>2.4 mSv</b>(한국은 지질 영향으로 약 3 mSv)예요.</p>`,
       scene:()=>{
         const pe=part("person","me",0,0,{h:64,m:"green"});
         const a=part("globe","sk",-210,-100,{w:72,d:72,h:92}), b=part("pad","gr",-210,110,{w:110,d:84,h:18,m:"off",text:"암석"});
         const c=part("tower","rd",210,-100,{w:74,d:68,h:92}), d=part("pack","fd",210,110,{w:64,d:54,h:46,m:"sun",text:"음식"});
         return {B:[a,b,pe,c,d],L:[above(a,"하늘 (우주)"),under(b,"땅 (암석)"),above(pe,"일상 속 사람",{tone:"ok"}),above(c,"공기 (라돈)"),under(d,"음식 (칼륨)")],W:[a,b,c,d].map(x=>({...link(x,pe),flow:go2(2,"sun",1)}))};
       }},
      {n:"바나나와 칼륨",k:"직접 해보기",h:"바나나 속 칼륨-40의 양",legend:"바나나 1개 약 0.1 μSv(0.0001 mSv)로 어림한 값이에요.",
       b:`<p>바나나·채소 속 자연 칼륨 중 약 0.012%는 방사성 <b>칼륨-40(⁴⁰K)</b>이에요.</p>`,
       c:S=>{ const u=S.ban*0.1, msv=(u/1000).toFixed(4).replace(/0+$/,"");
         return ctl(range("바나나 개수","ban",S.ban,1,100,1,S.ban+"개","1개","100개"))+
           `<p>어림 <b>${u.toFixed(1)} μSv</b> (${msv} mSv). 100개도 흉부 X선 1회의 <b>1/10</b> 수준이에요.</p>`; },
       r:`몸이 칼륨 농도를 일정하게 유지하고 남은 양을 배출해 계속 쌓이지 않아요.`,
       scene:S=>{
         const pk=part("pack","bn",-245,0,{w:74,d:62,h:50,m:"sun",text:`×${S.ban}`});
         const nc=part("particle2Nuc","k40",-75,0,{cnt:10,red:5,tag:"K-40",m:"teal"});
         const b1=part("bar","b1",105,0,{h:Math.max(6,S.ban*1.1),m:"sun",grow:1}), b2=part("bar","b2",255,0,{h:150,m:"acc"});
         return {B:[pk,nc,b1,b2],L:[under(pk,`바나나 ${S.ban}개`),above(nc,"칼륨 0.012%"),above(b1,`${(S.ban*.1).toFixed(1)} μSv`,{tone:"sun"}),under(b2,"흉부 X선 100 μSv")],W:[link(pk,nc)],V:[[265,0,180]]};
       }},
      {n:"연간 구성",k:"직접 해보기",h:"자연 방사선의 절반은 공기 속 라돈",
       b:`<p>세계 평균 연간 <b>2.4 mSv</b>를 네 갈래로 나누어 막대로 세워 봤어요. 어느 쪽 비중이 가장 큰지 눌러서 확인해 보세요.</p>`,
       c:S=>{ const [nm,v,desc]=NAT[S.nat];
         return ctl(picks("항목 고르기","nat",NAT.map(x=>x[0]),S.nat))+
           `<p><b>${nm}</b>: 연 약 <b>${v} mSv</b> (전체의 ${Math.round(v/2.42*100)}%). ${desc}</p>`; },
       scene:S=>{
         const B=chart(NAT.map(x=>x[1]),{x:-180,y:0,sp:120,w:76,d:66,unit:115,id:"nt",tone:i=>i===S.nat?"sun":"acc"});
         return {B,L:[above(B[S.nat],`${NAT[S.nat][0]} · ${NAT[S.nat][1]} mSv`,{tone:"sun"}),...B.map((b,i)=>under(b,NAT[i][0].split(" ")[0]))],V:[[0,0,180]]};
       }},
      {n:"비행기와 산",k:"직접 해보기",h:"높이 갈수록 공기가 얇아져요",legend:"고도와 항로, 태양 활동에 따라 실제 값은 달라져요.",
       b:`<p>지구 대기는 우주선 방패예요. 산이나 여객기(10 km)에서는 공기가 얇아 선량이 커져요.</p>`,
       c:S=>ctl(picks("장소·비행 고르기","alt",ALT.map(x=>x[0]),S.alt))+
         `<p>${ALT[S.alt][3]}</p>`,
       r:`항공 승무원은 법령에 따라 우주 방사선 피폭량을 따로 계산해 관리해요.`,
       scene:S=>{
         const h=[20,76,136,160][S.alt];
         const g=part("pad","gr",-170,0,{w:150,d:120,h:12,m:"green",text:"지표면"});
         const pl={...part("pack","pl",-170,0,{w:66,d:44,h:28,m:"sun",text:S.alt<2?"사람":"비행기",fs:14}),z:h};
         const bar=part("bar","ab",170,0,{h:Math.max(10,ALT[S.alt][1]*30),m:S.alt>1?"sun":"acc",grow:1});
         return {B:[g,pl,bar],L:[under(g,"지표면 기준"),above(pl,ALT[S.alt][0].split(" ")[0],{tone:"sun"}),above(bar,`시간당 ${ALT[S.alt][1]} μSv`,{tone:S.alt>1?"sun":"mute"})],V:[[-170,0,200],[170,0,180]]};
       }},
      {n:"라돈과 환기",k:"직접 해보기",h:"창문을 열면 실내 라돈이 쑥 줄어요",legend:"실내 환기 효과를 보여 주는 예시 농도예요. 국내 권고 기준은 148 Bq/m³예요.",
       b:`<p>라돈은 땅속 암석에서 나와 건물 바닥 틈으로 스며드는 기체예요. 냄새도 색도 없지만, 창문을 열어 <b>환기</b>하면 금방 빠져나가요.</p>`,
       c:S=>{ const c=RADON[S.vent];
         return ctl(range("환기 정도","vent",S.vent,0,4,1,["닫힘","조금","보통","자주","활짝"][S.vent],"밀폐","충분한 환기"))+
           `<p>실내 라돈 약 <b>${c} Bq/m³</b>. ${c>148?"국내 실내 권고 기준(148 Bq/m³)을 넘었어요. 환기가 꼭 필요해요.":"권고 기준(148 Bq/m³) 아래로 낮아졌어요. 반지하나 1층은 아침저녁 환기가 특히 좋아요."}</p>`; },
       scene:S=>{
         const c=RADON[S.vent], hs=part("tower","hs",-180,0,{w:110,d:96,h:118,m:c>148?"bad":"white"});
         const br=part("bar","rb",160,0,{h:c*.75,m:c>148?"bad":c>80?"sun":"green",grow:1});
         const W=S.vent>0?[{p:[[-290,0,50],[-240,0,50]],tone:"acc",flow:go2(2-S.vent*.3,"green",S.vent),arrow:1},{p:[[-115,0,50],[-55,0,50]],tone:"acc",flow:go2(2-S.vent*.3,"sun",S.vent),arrow:1}]:[];
         return {B:[hs,br],L:[under(hs,S.vent?"환기 중":"닫힌 실내"),above(br,`${c} Bq/m³`,{tone:c>148?"bad":"ok"}),under(br,"기준 148 Bq/m³")],W,V:[[160,0,180]]};
       }},
      {n:"병원 검사와 비교",k:"직접 해보기",h:"흉부 X선 한 번은 자연 방사선 보름치",
       b:`<p>병원 검사 선량을 평소 받는 자연 방사선(연 2.4 mSv)과 견줘 보면 크기가 와닿아요. 항목을 골라 비교해 보세요.</p>`,
       c:S=>{ const [nm,v,desc]=MED[S.med], d=v/2.4*365, span=v>=2.4?(v/2.4).toFixed(1)+"년치":d<1?`약 ${Math.round(d*24)}시간치`:`약 ${Math.round(d)}일치`;
         return ctl(picks("비교할 항목","med",MED.map(x=>x[0]),S.med))+
           `<p><b>${nm}</b>은 약 <b>${v} mSv</b> (${span}). ${desc}</p>`; },
       r:`X선과 CT가 몸속을 영상으로 만드는 원리는 ‘의료기기(medical)’ 앱에서 한눈에 볼 수 있어요.`,
       scene:S=>{
         const [,v]=MED[S.med], mon=part("monitor","mn",-220,0,{icon:"photo",w:116,d:58,h:104});
         const b1=part("bar","b1",20,0,{h:Math.max(6,Math.min(165,v*20)),m:v>3?"sun":"acc",grow:1}), b2=part("bar","b2",210,0,{h:2.4*20,m:"green"});
         return {B:[mon,b1,b2],L:[above(mon,"의료·일상 비교"),above(b1,`${MED[S.med][0]} ${v} mSv`,{tone:"sun"}),under(b2,"자연 1년 2.4 mSv",{tone:"ok"})],V:[[210,0,180]]};
       }},
      {n:"순서 맞추기",k:"직접 해보기",h:"작은 것부터 차례로 골라 보세요",legend:"높이는 크기를 알아보기 쉽게 로그 눈금으로 그렸어요.",
       b:`<p>단위가 μSv인지 mSv인지에 따라 크기가 1,000배씩 달라져요. 네 가지를 <b>선량이 작은 것부터</b> 차례로 눌러 보세요.</p>`,
       c:S=>{
         const done=S.ord.length===4, ok=done&&S.ord.every((idx,pos)=>ITEMS[idx].rank===pos);
         return ctl(`<div class="lb">작은 것부터 차례로 누르기 (${S.ord.length}/4)</div><div class="picks">${ITEMS.map((it,i)=>{
           const at=S.ord.indexOf(i); return `<button type="button" data-set="pick" data-val="${i}" aria-pressed="${at>=0}">${at>=0?`${at+1}. `:""}${it.name}</button>`;
         }).join("")}</div>`+GAP+act("ordClear","다시 고르기",1))+
           `<p class="${ok?"ok-msg":""}">${!done?"그림의 기둥이나 위 버튼을 작은 순서대로 눌러 보세요.":ok?"<b>정답이에요!</b> 바나나(0.0001) < 치과 X선(0.005) < 흉부 X선(0.1) < 자연 1년(2.4 mSv) 순서예요.":"조금 어긋났어요. 바나나가 가장 작고 자연 방사선 1년이 가장 커요. 다시 해 보세요."}</p>`;
       },
       scene:S=>{
         const done=S.ord.length===4, ok=done&&S.ord.every((idx,pos)=>ITEMS[idx].rank===pos);
         const B=ITEMS.map((it,i)=>{
           const at=S.ord.indexOf(i), rev=done||at>=0;
           return part("bar","it"+i,-210+i*140,0,{w:76,d:64,h:rev?it.h:52,m:done?(ok?"green":"bad"):at>=0?"sun":"acc",grow:1,hit:["pick",i]});
         });
         return {B,L:B.map((b,i)=>{ const at=S.ord.indexOf(i); return (i%2?under:above)(b,at>=0?`${at+1}번 · ${ITEMS[i].name}`:ITEMS[i].name,{tone:at>=0?"sun":"mute"}); }),V:[[210,0,180]]};
       }}
    ]
  };
})();
