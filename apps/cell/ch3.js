"use strict";
/* ═════════ 3장 유전자가 일하는 법 ═════════ */

/* ───────── 3장 전용 그림 부품 (3개) ───────── */
{
  const BMAT={A:MAT.acc,T:MAT.green,U:MAT.sun,G:MAT.violet,C:MAT.teal};
  const COMP={A:"T",T:"A",G:"C",C:"G"};

  // 1. DNA 이중 가닥 / RNA 단일 가닥 리본
  ART.cell3Strand=(w,d,h,o)=>{
    const seq=o.seq||"AUGCGA", n=seq.length, pad=8, step=(w-pad*2)/n, tw=Math.max(8,step-4);
    const cuts=o.cuts||[], kind=o.kind||"rna";
    let s="";
    if(kind==="dna"){
      s+=cube(0,2,4,w,9,h-10,MAT[o.m||"acc"]);
      for(let i=0;i<n;i++){
        const c=seq[i], x=pad+i*step, cut=cuts.includes(i);
        const m1=i===o.err?MAT.bad:i===o.hi?MAT.sun:cut?MAT.off:(BMAT[c]||MAT.steel);
        const m2=i===o.err?MAT.bad:cut?MAT.off:(BMAT[COMP[c]]||MAT.steel);
        s+=cube(x,11,6,tw,d/2-12,h-16,m1)+cube(x,d/2+1,6,tw,d/2-12,h-16,m2);
      }
      s+=cube(0,d-11,4,w,9,h-10,MAT.navy);
    } else {
      s+=cube(0,4,4,w,10,h-10,MAT[o.m||"sun"]);
      for(let i=0;i<n;i++){
        const c=seq[i], x=pad+i*step, cut=cuts.includes(i);
        const m1=i===o.err?MAT.bad:i===o.hi?MAT.sun:cut?MAT.off:(BMAT[c]||MAT.steel);
        s+=cube(x,14,5,tw,d-18,h-14,m1);
        if(tw>=15) s+=word(c,"T",x+tw/2,14+(d-18)/2,h-9,Math.min(13,tw*.62),cut?"#555":c==="U"||i===o.hi?"#23211d":"#fff",1);
      }
    }
    return s;
  };
  SIZE.cell3Strand=[184,48,30];

  // 2. 단백질 접힘·구조·적혈구 모양
  ART.cell3Fold=(w,d,h,o)=>{
    const f=o.form||"fold", m=mat(o,"acc"), cx=w/2, cy=d/2;
    let s="";
    if(f==="chain"){
      const pts=[[12,cy-12,18],[28,cy+14,26],[46,cy-14,34],[64,cy+12,42],[82,cy-10,50],[96,cy+8,56]];
      s+=line(pts,"var(--outline)",3.2);
      const ms=[MAT.acc,MAT.sun,MAT.green,MAT.violet,MAT.sun,MAT.teal];
      pts.forEach(([x,y,z],i)=>{ s+=cyl(x,y,z-6,8,12,ms[i%ms.length]); });
      return s;
    }
    if(f==="helix"){
      s+=cube(cx-24,cy-20,0,48,40,6,MAT.steel);
      for(let i=0;i<5;i++) s+=cyl(cx+(i%2?4:-4),cy,8+i*14,22,10,i%2?MAT.sun:m);
      s+=line([[cx-20,cy,14],[cx-20,cy,70]],"var(--outline)",2.2)+line([[cx+20,cy,14],[cx+20,cy,70]],"var(--outline)",2.2);
      return s;
    }
    if(f==="sheet"){
      for(let i=0;i<3;i++){
        const y=12+i*24;
        s+=cube(8,y,14+i*6,w-16,15,12,i===1?MAT.sun:m);
        if(i<2) s+=line([[w*.3,y+15,24+i*6],[w*.3,y+24,24+i*6]],"#64748b",1.8)+line([[w*.7,y+15,24+i*6],[w*.7,y+24,24+i*6]],"#64748b",1.8);
      }
      return s;
    }
    if(f==="bad"){
      s+=cube(10,16,0,42,36,24,MAT.off)+cube(44,24,10,44,34,26,MAT.bad)+cube(22,38,24,48,28,24,MAT.navy)+cube(48,14,36,36,32,22,MAT.bad);
      s+=ico("x","S",cx,cy,h*.58,34,"#fff",4);
      return s;
    }
    if(f==="rbc"){
      s+=cyl(cx,cy,10,Math.min(w,d)*.44,24,MAT.bad)+disc(cx,cy,34,Math.min(w,d)*.22,"#8a2d1f");
      return s;
    }
    if(f==="sickle"){
      // 낫 모양 초승달 단면 + 내부 굳은 섬유 막대
      const R=Math.min(w,d)*.44, outer=[], inner=[];
      for(let i=0;i<=10;i++){ const a=-.9+i*.18*Math.PI; outer.push([cx+R*Math.cos(a),cy+R*Math.sin(a),24]); }
      for(let i=10;i>=0;i--){ const a=-.9+i*.18*Math.PI; inner.push([cx+R*.55*Math.cos(a)+14,cy+R*.55*Math.sin(a),24]); }
      const top=[...outer,...inner], bot=top.map(([x,y])=>[x,y,8]);
      s+=pg(bot,"#8a2d1f")+pg(top,"var(--bad)");
      for(let i=0;i<3;i++) s+=cube(cx-24+i*4,cy-18+i*14,24,42,6,6,MAT.sun);
      return s;
    }
    // 기본: 활성 틈이 있는 입체 단백질
    s+=cube(8,10,0,w-16,d-20,34,m)+cube(8,10,34,28,d-20,34,m)+cube(w-36,10,34,28,d-20,34,m);
    s+=cyl(22,cy,68,12,12,MAT.sun)+cyl(w-22,cy,68,12,12,MAT.teal);
    if(o.fit) s+=cube(38,22,36,w-76,d-44,28,MAT.sun);
    return s;
  };
  SIZE.cell3Fold=[106,86,86];

  // 3. 유전자 스위치(조절 자리 + 프로모터 + 억제/활성/메틸 블록)
  ART.cell3Gate=(w,d,h,o)=>{
    const mode=o.mode||"on", off=mode==="off"||mode==="block"||mode==="meth";
    let s=cube(0,d*.18,0,w,d*.64,16,MAT[o.m||"navy"]);
    // 왼쪽: 스위치 자리, 오른쪽: 프로모터·유전자 입구
    s+=onT(8,d*.24,w*.38,d*.52,16,off?"#8c949f":"var(--sun)");
    s+=onT(w*.54,d*.24,w*.38,d*.52,16,off?"#adb4bd":"#55a66d");
    if(mode==="on"){
      s+=cube(10,d*.26,16,w*.34,d*.48,26,MAT.green)+ico("play","T",w*.73,d*.5,16,22,"#fff",2.5);
    } else if(mode==="weak"){
      s+=ico("play","T",w*.73,d*.5,16,20,"#23211d",2.3);
    } else if(mode==="block"){
      s+=cube(w*.34,d*.14,16,w*.42,d*.72,40,MAT.bad)+ico("x","F",w*.55,d*.86,36,24,"#fff",3.5);
    } else if(mode==="meth"){
      for(let i=0;i<3;i++) s+=cyl(w*(.22+i*.28),d*.5,16,10,22,MAT.violet)+cyl(w*(.22+i*.28),d*.5,38,14,10,MAT.navy);
      s+=ico("lock","F",w*.5,d*.82,8,16,"#fff",2.2);
    } else {
      s+=cube(w*.52,d*.28,16,w*.36,d*.44,10,MAT.off);
    }
    if(o.lbl) s+=word(o.lbl,"F",w*.5,d*.82,8,13,"#fff");
    return s;
  };
  SIZE.cell3Gate=[126,72,66];
}

/* ═════════ 레슨 1. RNA는 심부름꾼 ═════════ */
const RNA_=(()=>{
  const LET="UCAG", CTBL="FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const AA={F:"페닐알라닌",L:"류신",S:"세린",Y:"타이로신",C:"시스테인",W:"트립토판",P:"프롤린",H:"히스티딘",Q:"글루타민",R:"아르지닌",I:"아이소류신",M:"메티오닌",T:"트레오닌",N:"아스파라진",K:"라이신",V:"발린",A:"알라닌",D:"아스파트산",E:"글루탐산",G:"글리신","*":"멈춤"};
  const RNA_MAP={A:"U",T:"A",G:"C",C:"G"}, codon=c=>CTBL[LET.indexOf(c[0])*16+LET.indexOf(c[1])*4+LET.indexOf(c[2])];
  const DIFF=[
    ["가닥 수","DNA는 두 가닥이 꼬여 있지만 RNA는 보통 <b>한 가닥</b>이에요. 가볍게 들고 다니기 좋아요."],
    ["당의 종류","뼈대를 이루는 당이 달라요. RNA의 <b>리보스</b>는 산소가 하나 더 있어 반응이 잘 일어나요."],
    ["글자 하나","DNA의 T 자리에 RNA는 <b>U(유라실)</b>를 써요. 그래서 A의 짝이 U가 돼요."]
  ];
  const NEED=[
    ["인슐린","혈당을 낮출 때 췌장 세포가 인슐린 구간만 골라 베껴요.",0],
    ["헤모글로빈","적혈구를 만들 때 산소를 나르는 유전자만 잔뜩 베껴요.",1],
    ["소화 효소","밥을 먹으면 위와 이자 세포가 소화 효소 구간을 베껴요.",2]
  ];
  const TEMPS=["TACCGA","TACGGA","TACTTC"];
  const tr=s=>[...s].map(c=>RNA_MAP[c]).join("");
  const KINDS=[
    ["mRNA (전령)","핵에서 설계도를 베껴 리보솜까지 나르는 <b>심부름꾼 쪽지</b>예요."],
    ["tRNA (운반)","코돈에 맞는 아미노산을 하나씩 들고 오는 <b>배달부</b>예요."],
    ["rRNA (리보솜)","단백질과 뭉쳐 조립 공장인 <b>리보솜의 뼈대</b>를 이뤄요."]
  ];
  const HL=[10,60,600]; // 반감기(분)
  const remain=(m,t)=>100*Math.pow(0.5,t*60/m);
  const tile=(id,t,x,y,tone,w=40)=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:19,tone});
  return {
    id:"rna",title:"RNA는 심부름꾼",sub:"소중한 원본 DNA는 핵에 두고, 필요한 쪽지만 RNA로 베껴 써요.",legend:EX,
    key:"RNA 전사 mRNA tRNA rRNA 반감기 유라실 리보스 백신",
    init:()=>({step:0,df:0,nd:0,tp:0,fl:0,kd:0,hl:1,hr:3,len:1500,rib:4}),
    enter:()=>{},
    goals:[["DNA와 RNA의 세 차이",0],["필요한 유전자만 베끼기",1],["상보 규칙으로 RNA 쓰기",2],["전령·운반·리보솜 RNA",3],["짧은 수명과 생산 속도",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["비교 항목",DIFF[S.df][0],1],["RNA 특징",["한 가닥","리보스","U 사용"][S.df],1]];
      if(s===1) return [["고른 유전자",NEED[S.nd][0],1],["원본 DNA","핵 안에 보관",0]];
      if(s===2){ const b="ATGC"[S.fl], d=TEMPS[S.tp].slice(0,3)+b+TEMPS[S.tp].slice(4), r=tr(d); return [["mRNA",r,1],["둘째 아미노산",AA[codon(r.slice(3,6))],1]]; }
      if(s===3) return [["종류",KINDS[S.kd][0],1]];
      if(s===4) return [["mRNA 역할","표면 조각 설계도",1],["DNA 변화","없음",0]];
      if(s===5) return [["반감기",HL[S.hl]<60?HL[S.hl]+"분":HL[S.hl]/60+"시간",0],["남은 양",remain(HL[S.hl],S.hr)<1?"1% 미만":Math.round(remain(HL[S.hl],S.hr))+"%",1]];
      const tSec=Math.round(S.len/50), perMin=Math.round(S.rib*(60/(S.len/15)));
      return [["전사 시간","약 "+tSec+"초",0],["1분당 단백질","약 "+perMin+"개",1]];
    },
    steps:[
      {n:"세 가지 차이",k:"직접 해보기",h:"원본은 두고 가벼운 쪽지만 챙겨요",
       b:`<p>도서관의 귀한 책(DNA)은 밖으로 못 나가요. 필요한 쪽만 <b>RNA</b>로 베껴 나와요. DNA와 세 가지가 달라요.</p>`,
       c:S=>ctl(picks("무엇이 다를까요?","df",DIFF.map(d=>d[0]),S.df))+`<p>${DIFF[S.df][1]}</p>`,
       r:`RNA는 한 가닥이라 스스로 접혀 입체 모양을 만들 수도 있어요. 그래서 효소처럼 일하는 RNA도 있어요.`,
       scene:S=>{
         const dna=part("cell3Strand","dna",-160,0,{kind:"dna",seq:"ATGCGA",hi:S.df===2?1:-1,m:"acc"});
         const rna=part("cell3Strand","rna",150,0,{kind:"rna",seq:"AUGCGA",hi:S.df===2?1:-1,m:"sun"});
         const dnL=["두 가닥","디옥시리보스","글자 T"][S.df], rnL=["한 가닥","리보스","글자 U"][S.df];
         return {B:[dna,rna],L:[above(dna,dnL,{tone:"mute"}),under(dna,"DNA (원본)"),above(rna,rnL,{tone:"sun"}),under(rna,"RNA (쪽지)")],W:[{...link(dna,rna),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"필요한 곳만",k:"직접 해보기",h:"책 전체가 아니라 한 쪽만 베껴요",
       b:`<p>사람 DNA에는 단백질 유전자가 약 2만 개 있어요. 한 번에 다 베끼지 않고 지금 필요한 구간만 <b>전사</b>해요.</p>`,
       c:S=>ctl(picks("지금 필요한 단백질","nd",NEED.map(n=>n[0]),S.nd))+`<p>${NEED[S.nd][1]}</p>`,
       r:`DNA는 핵 안에 그대로 남아 있어 손상될 위험이 줄어들어요. 쪽지만 바깥 세포질로 나가요.`,
       scene:S=>{
         const sf=part("safe","nuc",-230,0,{w:76,d:66,h:76,icon:"lock",m:"navy"});
         const gs=NEED.map((x,i)=>part("cell3Gate","g"+i,-30,(i-1)*115,{w:116,d:58,h:52,mode:i===S.nd?"on":"off",lbl:x[0]}));
         const note=part("doc","mrna",225,(S.nd-1)*115,{w:54,d:22,h:64,m:"sun"});
         return {B:[sf,...gs,note],L:[under(sf,"핵 속 DNA"),above(note,NEED[S.nd][0]+" mRNA",{tone:"sun"})],W:[...gs.map((g,i)=>link(sf,g,{at:-135})),{...link(gs[S.nd],note),flow:go2(1.2,"sun",2)}],V:[[-260,-150,0],[260,150,0]]};
       }},
      {n:"상보 계산",k:"직접 해보기",h:"DNA 글자를 보고 짝을 맞춰 적어요",legend:"실제 유전 암호표로 계산해요.",
       b:`<p>전사 효소는 DNA 가닥을 보며 짝을 붙여요. T는 A, G는 C, C는 G, 그리고 <b>A에는 U</b>가 와요.</p>`,
       c:S=>{ const b="ATGC"[S.fl], d=TEMPS[S.tp].slice(0,3)+b+TEMPS[S.tp].slice(4), r=tr(d);
         return ctl(picks("DNA 원본 고르기","tp",TEMPS,S.tp)+picks("넷째 글자 바꾸기","fl",["A","T","G","C"],S.fl))+`<p>DNA의 <b>${b}</b>를 보고 RNA에 <b>${RNA_MAP[b]}</b>를 붙였어요. 둘째 코돈 ${r.slice(3,6)}은 <b>${AA[codon(r.slice(3,6))]}</b>이에요.</p>`; },
       scene:S=>{
         const b="ATGC"[S.fl], d=TEMPS[S.tp].slice(0,3)+b+TEMPS[S.tp].slice(4), r=tr(d), B=[], W=[];
         for(let i=0;i<6;i++){
           const x=-145+i*50;
           B.push(tile("d"+i,d[i],x,-56,i===3?"sun":"acc"),tile("r"+i,r[i],x,28,r[i]==="U"?"sun":i===3?"dark":""));
           W.push({p:[[x+20,-16,6],[x+20,28,6]],tone:i===3?"sun":"solid"});
         }
         return {B,W,L:[{id:"dl",x:-195,y:-36,z:12,dy:0,text:"DNA",tone:"mute"},{id:"rl",x:-195,y:48,z:12,dy:0,text:"mRNA",tone:"sun"},{id:"al",x:75,y:86,z:0,dy:26,text:`${r.slice(3,6)} → ${AA[codon(r.slice(3,6))]}`,tone:"ok"}]};
       }},
      {n:"세 가지 일",k:"직접 해보기",h:"심부름, 배달, 공장까지 맡아요",
       b:`<p>RNA는 한 가지가 아니에요. 단백질을 만드는 현장에서 <b>세 종류의 RNA</b>가 손발을 맞춰 일해요.</p>`,
       c:S=>ctl(picks("살펴볼 RNA","kd",["mRNA","tRNA","rRNA"],S.kd))+`<p>${KINDS[S.kd][1]}</p>`,
       r:`세포 속 RNA의 대부분은 rRNA와 tRNA예요. 정작 설계도를 나르는 mRNA는 전체의 몇 %뿐이에요.`,
       scene:S=>{
         const mr=part("cell3Strand","mr",-220,30,{w:150,d:44,h:28,kind:"rna",seq:"AUGGCU",m:S.kd===0?"sun":"off"});
         const trn=part("pack","tr",20,-125,{w:58,d:48,h:44,m:S.kd===1?"sun":"card",text:"AA",fs:15});
         const rr=part("chip","rr",20,30,{w:110,d:96,h:40,m:S.kd===2?"sun":"acc",icon:"gear"});
         const pr=part("cell3Fold","pr",230,30,{w:88,d:76,h:76,form:"fold",m:"green"});
         return {B:[mr,trn,rr,pr],L:[under(mr,"mRNA (설계도)",{tone:S.kd===0?"sun":"mute"}),above(trn,"tRNA (아미노산 배달)",{tone:S.kd===1?"sun":"mute"}),under(rr,"rRNA (리보솜)",{tone:S.kd===2?"sun":"mute"}),above(pr,"단백질",{tone:"ok"})],
           W:[{...link(mr,rr),flow:go2(1.4,S.kd===0?"sun":"acc",2)},{...link(trn,rr),flow:go2(1.4,S.kd===1?"sun":"green",2)},{...link(rr,pr),flow:go2(1.6,"green",1)}]};
       }},
      {n:"mRNA 백신",k:"개념",h:"설계도 쪽지를 보내 미리 연습해요",legend:"원리를 보여 주는 그림이에요.",
       b:`<p>mRNA 백신은 바이러스의 <b>표면 조각 설계도</b>만 기름 방울에 담아 보내요. 세포가 잠깐 조각을 만들어 면역 세포에 보여 줘요.</p><p>쪽지는 핵으로 들어가지 않아 내 DNA를 바꾸지 않고, 할 일을 마치면 곧 분해돼요.</p>`,
       r:`면역 세포가 이 조각을 기억해 두는 과정은 ‘몸속 탐험’ 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const cap=part("bucket","cap",-260,0,{w:76,d:76,h:84,n:4,max:6});
         const rib=part("chip","rib",-30,0,{w:100,d:92,h:36,m:"sun",icon:"gear"});
         const pc=part("cell3Fold","pc",210,0,{w:92,d:78,h:78,form:"fold",m:"green"});
         const nuc=part("safe","nuc",-30,-155,{w:74,d:62,h:70,icon:"lock",m:"navy"});
         return {B:[cap,rib,pc,nuc],L:[under(cap,"기름 방울 + mRNA"),under(rib,"리보솜"),above(pc,"표면 조각",{tone:"ok"}),above(nuc,"핵 속 DNA (안 건드림)",{tone:"mute"})],
           W:[{...link(cap,rib),flow:go2(1.5,"sun",2)},{...link(rib,pc),flow:go2(1.5,"green",2)},{...link(cap,nuc,{turn:"y"}),tone:"cut"}]};
       }},
      {n:"짧은 수명",k:"직접 해보기",h:"쪽지는 오래 남지 않고 분해돼요",legend:SIM,
       b:`<p>단백질이 더 필요 없으면 mRNA도 치워야 해요. 절반으로 줄어드는 시간(<b>반감기</b>)에 따라 남는 양이 달라져요.</p>`,
       c:S=>{ const r=remain(HL[S.hl],S.hr);
         return ctl(picks("반감기","hl",["10분 (짧음)","1시간 (보통)","10시간 (김)"],S.hl)+range("지난 시간","hr",S.hr,0,12,1,S.hr+"시간","0시간","12시간"))+`<p>${S.hr}시간 뒤 남은 mRNA는 <b>${r<1?"1% 미만":Math.round(r)+"%"}</b>예요. ${r<15?"거의 사라져 생산이 멈춰요.":"아직 쪽지가 남아 계속 만들어요."}</p>`; },
       r:`급히 켜고 끄는 조절 단백질의 mRNA는 수명이 짧고, 늘 쓰는 단백질은 오래 남아요.`,
       scene:S=>{
         const vals=seq(7,i=>remain(HL[S.hl],i*2)), B=chart(vals,{sp:62,w:42,d:58,unit:1.6,id:"hl",tone:i=>i*2===S.hr||(S.hr%2&&i*2===S.hr-1)?"sun":"acc"});
         const ck=part("clock","ck",-260,-70,{w:72,d:72,h:84,t:S.hr/12});
         const idx=Math.min(6,Math.round(S.hr/2));
         return {B:[ck,...B],L:[under(ck,S.hr+"시간 뒤"),above(B[idx],`${Math.round(remain(HL[S.hl],S.hr))}% 남음`,{tone:"sun"})],V:[[0,0,180]]};
       }},
      {n:"생산 속도",k:"직접 해보기",h:"한 줄에 리보솜 여러 대가 붙어요",legend:"전사 초당 50글자, 번역 초당 5아미노산으로 어림한 모형이에요.",
       b:`<p>mRNA 한 줄을 여러 리보솜이 <b>줄지어</b> 동시에 읽어요. 공장 컨베이어 벨트와 같아서 짧은 시간에 많은 단백질을 얻어요.</p>`,
       c:S=>{ const tSec=Math.round(S.len/50), perMin=Math.round(S.rib*(60/(S.len/15)));
         return ctl(range("mRNA 길이","len",S.len,600,3000,300,num(S.len)+"글자","짧게","길게")+range("동시에 읽는 리보솜","rib",S.rib,1,8,1,S.rib+"대","1대","8대"))+`<p>mRNA 한 줄을 베끼는 데 약 <b>${tSec}초</b>, 리보솜 ${S.rib}대가 붙으면 1분에 단백질 약 <b>${perMin}개</b>를 만들어요.</p>`; },
       r:`이렇게 mRNA 한 가닥에 리보솜이 줄줄이 붙은 모습을 폴리솜이라고 불러요.`,
       scene:S=>{
         const belt=part("belt","bl",-60,20,{w:300,d:62,h:30});
         const ribs=seq(S.rib,i=>part("chip","rb"+i,-185+i*(250/Math.max(1,S.rib-1||1))*(S.rib>1?1:0),20,{z:30,w:34,d:34,h:18,m:"sun",icon:"gear"}));
         const perMin=Math.round(S.rib*(60/(S.len/15)));
         const out=part("bar","out",200,20,{w:72,d:62,h:Math.min(180,Math.max(12,perMin*1.4)),m:"green",grow:1});
         return {B:[belt,...ribs,out],L:[under(belt,`mRNA ${num(S.len)}글자`),above(out,`분당 약 ${perMin}개`,{tone:"ok"})],V:[[200,20,190]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2. KEEP["protein"] 확장 (5 → 8단계) ═════════ */
{
  const LET="UCAG", CTBL="FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const AA={F:"페닐알라닌",L:"류신",S:"세린",Y:"타이로신",C:"시스테인",W:"트립토판",P:"프롤린",H:"히스티딘",Q:"글루타민",R:"아르지닌",I:"아이소류신",M:"메티오닌",T:"트레오닌",N:"아스파라진",K:"라이신",V:"발린",A:"알라닌",D:"아스파트산",E:"글루탐산",G:"글리신","*":"멈춤"};
  const codon=c=>CTBL[LET.indexOf(c[0])*16+LET.indexOf(c[1])*4+LET.indexOf(c[2])];
  const tile=(id,t,x,y,tone,w=22)=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(20,w*.64),tone});

  // 6단계: 시작과 끝 신호
  const STOPS=["UAA","UAG","UGA","UUA"];
  const runStartStop=k=>{
    const m="CCGAUGGAAUAC"+STOPS[k]+"GCU";
    const aa=[]; for(let i=3;i+2<m.length;i+=3){ const a=codon(m.slice(i,i+3)); aa.push(a); if(a==="*") break; }
    return {m,aa};
  };

  // 7단계: 61개 아미노산 코돈 전체에서 각 자리 치환 시 조용한 변화 비율 실제 계산
  const SILENT=[0,1,2].map(pos=>{
    let same=0, tot=0;
    for(let i=0;i<64;i++){
      if(CTBL[i]==="*") continue;
      const c=LET[i>>4]+LET[(i>>2)&3]+LET[i&3];
      for(const b of LET){
        if(b===c[pos]) continue;
        tot++;
        const nc=c.slice(0,pos)+b+c.slice(pos+1);
        if(codon(nc)===CTBL[i]) same++;
      }
    }
    return {same,tot,pct:Math.round(same/tot*100)};
  });
  const EX_COD=["GCU","CUU","GAG","AUG"];

  // 8단계: 세 가지 읽기 틀
  const FRM_SEQ="UGAUGGCUUACUAAU";
  const readFrm=f=>{
    const aa=[];
    for(let i=f;i+2<FRM_SEQ.length;i+=3){ const a=codon(FRM_SEQ.slice(i,i+3)); aa.push({c:FRM_SEQ.slice(i,i+3),a}); if(a==="*") break; }
    return aa;
  };

  more(KEEP["protein"],{
    init:{stStop:0,stPos:2,stEx:0,stFrm:2},
    goals:[["시작과 끝 신호",0],["암호의 여유와 셋째 글자",1],["세 가지 읽기 틀",2]],
    steps:[
      {n:"시작과 끝",k:"직접 해보기",h:"AUG에서 시작해 멈춤에서 끝나요",legend:"실제 유전 암호표로 계산해요. 앞뒤의 흐린 글자는 읽지 않아요.",
       b:`<p>리보솜은 mRNA 맨 앞부터 무작정 읽지 않아요. <b>AUG</b>를 만나야 조립을 시작하고, <b>UAA·UAG·UGA</b> 셋 중 하나에서 멈춰요.</p>`,
       c:S=>{ const {aa}=runStartStop(S.stStop), noStop=S.stStop===3;
         return ctl(picks("다섯째 코돈 자리","stStop",["UAA (멈춤)","UAG (멈춤)","UGA (멈춤)","UUA (멈춤 깨짐)"],S.stStop))+`<p>${noStop?"멈춤 신호가 <b>류신</b>으로 바뀌어 리보솜이 뒤의 GCU(알라닌)까지 계속 읽어요.":`앞의 CCG는 건너뛰고 AUG부터 아미노산 <b>${aa.length-1}개</b>를 이어 붙인 뒤 ${STOPS[S.stStop]}에서 멈춰요.`}</p>`; },
       r:`앞부분의 안 읽는 구간은 리보솜이 자리를 잡도록 돕고, mRNA의 수명을 조절하는 데 쓰여요.`,
       hud:S=>{ const {aa}=runStartStop(S.stStop); return [["다섯째 코돈",STOPS[S.stStop],0],["만든 아미노산",aa.filter(a=>a!=="*").length+"개",1]]; },
       scene:S=>{
         const {m,aa}=runStartStop(S.stStop), B=[], g=78, x0=-234;
         for(let i=0;i<18;i++){
           const j=Math.floor(i/3), active=j>=1&&j<=aa.length;
           const tn=j===0?"ghost":j===1?"acc":j===4?(S.stStop===3?"sun":"bad"):active?"":"ghost";
           B.push(tile("s"+i,m[i],x0+j*g+(i%3)*24,-42,tn));
         }
         B.push({id:"aa0",x:x0-1,y:4,z:0,w:73,d:46,h:4,top:"건너뜀",ts:13,tone:"ghost"});
         for(let j=0;j<5;j++){
           const a=aa[j];
           B.push({id:"aa"+(j+1),x:x0+(j+1)*g-1,y:4,z:0,w:73,d:46,h:a?18:4,top:a?AA[a]:"",ts:AA[a]?.length>4?13:15,tone:!a?"ghost":a==="*"?"bad":j===0?"acc":j>=3?"sun":""});
         }
         return {B,L:[{id:"st",x:x0+g+36,y:-60,z:12,dy:-24,text:"여기서 시작",tone:"sun"},{id:"ed",x:x0+4*g+36,y:58,z:0,dy:26,text:S.stStop===3?"못 멈추고 이어감":"멈춤 신호",tone:S.stStop===3?"sun":"bad"}],V:[[-240,-60,40],[240,80,0]]};
       }},
      {n:"암호의 여유",k:"직접 해보기",h:"셋째 글자는 바뀌어도 뜻이 같아요",legend:"실제 64개 유전 암호표 전체로 계산한 비율이에요.",
       b:`<p>아미노산은 20가지인데 코돈은 64가지예요. 특히 <b>셋째 글자</b>는 바뀌어도 같은 아미노산일 때가 많아요.</p>`,
       c:S=>{ const base=EX_COD[S.stEx], orig=codon(base), st=SILENT[S.stPos];
         const sameCnt=[...LET].filter(b=>codon(base.slice(0,S.stPos)+b+base.slice(S.stPos+1))===orig).length;
         return ctl(picks("바꿀 자리","stPos",["첫째 글자","둘째 글자","셋째 글자"],S.stPos)+picks("예시 코돈","stEx",EX_COD,S.stEx))+`<p>전체 암호표에서 ${["첫째","둘째","셋째"][S.stPos]} 글자 유지율은 <b>${st.pct}%</b>예요. ${base}에서는 4가지 중 <b>${sameCnt}가지</b>가 ${AA[orig]}이에요.</p>`; },
       r:`이 여유 덕분에 DNA에 작은 오타가 나도 단백질이 안 망가지고 버티는 일이 많아요.`,
       hud:S=>[["바꾼 자리",["첫째","둘째","셋째"][S.stPos],0],["전체 유지 비율",SILENT[S.stPos].pct+"%",1]],
       scene:S=>{
         const base=EX_COD[S.stEx], orig=codon(base), B=[], L=[];
         [...LET].forEach((b,k)=>{
           const nc=base.slice(0,S.stPos)+b+base.slice(S.stPos+1), a=codon(nc), same=a===orig;
           B.push({id:"v"+k,x:-240,y:-108+k*56,z:0,w:170,d:44,h:nc===base?22:12,top:`${nc} ${AA[a]}`,ts:16,tone:nc===base?"acc":a==="*"?"bad":same?"":"sun"});
         });
         SILENT.forEach((st,i)=>{
           const b=part("bar","sb"+i,50+i*92,0,{w:58,d:58,h:Math.max(8,st.pct*2.1),m:i===S.stPos?"sun":"acc",grow:1});
           B.push(b); L.push((i===1?under:above)(b,`${["첫째","둘째","셋째"][i]} ${st.pct}%`,{tone:i===S.stPos?"sun":"mute"}));
         });
         return {B,L:[...L,{id:"exl",x:-155,y:-125,z:18,dy:-24,text:`${base}의 변화`,tone:"mute"}],V:[[-240,-120,0],[260,120,160]]};
       }},
      {n:"세 읽기 틀",k:"직접 해보기",h:"한 칸만 옮겨 읽어도 딴판이에요",legend:"실제 유전 암호표로 계산해요. 같은 15글자 RNA예요.",
       b:`<p>세 글자씩 끊어 읽는 묶음을 <b>읽기 틀</b>이라고 해요. 똑같은 RNA라도 어디서 시작하느냐에 따라 완전히 다른 단백질이 돼요.</p>`,
       c:S=>{ const aa=readFrm(S.stFrm), names=aa.map(x=>AA[x.a]).join("·");
         return ctl(picks("어디서부터 끊어 읽을까요?","stFrm",["1번째 글자부터","2번째 글자부터","3번째 글자부터"],S.stFrm))+`<p>읽은 결과: <b>${names}</b>. ${S.stFrm===2?"3번째에서 AUG로 시작해 UAA에서 깔끔하게 끝나요.":S.stFrm===0?"첫 묶음부터 멈춤(UGA)이 나와 아무것도 못 만들어요.":"시작 신호도 없고 엉뚱한 아미노산이 이어져요."}</p>`; },
       r:`그래서 리보솜이 첫 AUG 자리를 정확히 찾는 일이 아주 중요해요. 한 칸만 어긋나도 설계도가 무너져요.`,
       hud:S=>{ const aa=readFrm(S.stFrm); return [["읽기 틀",`${S.stFrm+1}번째부터`,0],["첫 코돈",`${aa[0].c}(${AA[aa[0].a]})`,1]]; },
       scene:S=>{
         const aa=readFrm(S.stFrm), B=[], g=84, x0=-190;
         for(let i=0;i<FRM_SEQ.length;i++){
           const rel=i-S.stFrm, grp=Math.floor(rel/3), inUse=rel>=0&&grp<aa.length;
           const x=x0+(rel<0?rel*25-9:grp*g+(rel%3)*25);
           B.push(tile("f"+i,FRM_SEQ[i],x,-44,inUse?(grp===0&&aa[0].c==="AUG"?"acc":""):"ghost",22));
         }
         aa.forEach((x,j)=>{
           B.push({id:"fa"+j,x:x0+j*g-1,y:6,z:0,w:76,d:46,h:18,top:AA[x.a],ts:AA[x.a].length>4?13:15,tone:x.a==="*"?"bad":x.c==="AUG"?"acc":"sun"});
         });
         return {B,L:[{id:"fl",x:10,y:-155,z:12,dy:-36,text:`${S.stFrm+1}번째 글자부터 3글자씩`,tone:"sun"}],V:[[-250,-80,30],[230,70,0]]};
       }}
    ]
  });
}

/* ═════════ 레슨 3. 잘라 이어 붙이기 ═════════ */
const SPLICE=(()=>{
  const SEG=[
    {t:"엑손 1",ex:1,m:"acc",aa:"머리"},
    {t:"인트론 A",ex:0,m:"off",aa:"멈춤!"},
    {t:"엑손 2",ex:1,m:"sun",aa:"몸통"},
    {t:"인트론 B",ex:0,m:"off",aa:"어긋남"},
    {t:"엑손 3",ex:1,m:"green",aa:"꼬리"}
  ];
  const MODE_ALT=[
    ["모두 넣기",[1,1,1],"긴 단백질 (근육·구조용)"],
    ["가운데 빼기",[1,0,1],"중간 크기 (신호 전달용)"],
    ["앞쪽만 넣기",[1,0,0],"짧은 단백질 (조절용)"]
  ];
  const ERR=[
    ["정상 자르기","인트론의 시작(GU)과 끝(AG)을 정확히 찾아 깨끗하게 잘라냈어요.","fold","ok"],
    ["인트론이 남음","경계 글자가 바뀌어 인트론을 못 잘랐어요. 안에 있던 멈춤 신호로 단백질이 끊겨요.","bad","bad"],
    ["엑손까지 빠짐","옆 엑손까지 통째로 잘려 나갔어요. 일하는 틈이 사라져 제 구실을 못해요.","chain","bad"]
  ];
  return {
    id:"splice",title:"잘라 이어 붙이기",sub:"설계도 속에 낀 군더더기를 잘라내고, 남은 조각을 조합해 써요.",legend:EX,
    key:"스플라이싱 인트론 엑손 선택적 스플라이싱 원핵 진핵",
    init:()=>({step:0,st:0,cutA:0,cutB:0,opt:3,alt:0,avg:3,er:0}),
    enter:()=>{},
    goals:[["인트론과 엑손 구분하기",0],["직접 잘라 이어 붙이기",2],["선택적 조합의 경우의 수",3],["경계가 틀릴 때와 세균 비교",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["엑손","3구간",1],["인트론","2구간",0]];
      if(s===1) return [["단계",["처음 mRNA","고리 접기","잘라내기","이어 붙이기"][S.st],1],["남은 길이",[900,900,450,450][S.st]+"글자",0]];
      if(s===2){ const ok=S.cutA&&S.cutB; return [["잘라낸 인트론",(S.cutA+S.cutB)+" / 2",1],["단백질",ok?"정상 완성":"만들기 실패",ok?1:0]]; }
      if(s===3) return [["선택 엑손",S.opt+"개",0],["가능한 조합",num(2**S.opt)+"가지",1]];
      if(s===4) return [["사람 유전자","약 2만 개",0],["조합 단백질","약 "+big(20000*S.avg)+"가지",1]];
      if(s===5) return [["편집 결과",ERR[S.er][0],1]];
      return [["사람 세포","자른 뒤 번역",1],["세균","바로 번역",0]];
    },
    steps:[
      {n:"인트론",k:"개념",h:"설계도 속에 군더더기가 끼어 있어요",
       b:`<p>영화 촬영본에서 NG 장면을 빼고 본편만 잇는 것과 같아요. 유전자에도 남길 구간(<b>엑손</b>)과 잘라낼 구간(<b>인트론</b>)이 섞여 있어요.</p><p>전사 직후의 mRNA는 아직 다듬기 전이라, 인트론을 빼내야 읽을 수 있어요.</p>`,
       r:`사람 유전자 길이의 상당 부분은 인트론이에요. 인트론은 버려지는 것 같지만, 유전자를 조절하는 신호도 품고 있어요.`,
       scene:()=>{
         const B=SEG.map((g,i)=>part("pack","sg"+i,-200+i*100,0,{w:84,d:50,h:g.ex?36:20,m:g.m,text:g.t,fs:13}));
         return {B,L:[above(B[0],"남길 부분(엑손)",{tone:"sun"}),under(B[1],"잘라낼 부분(인트론)"),above(B[4],"남길 부분(엑손)",{tone:"ok"})],W:B.slice(1).map((b,i)=>link(B[i],b))};
       }},
      {n:"이어 붙이기",k:"직접 해보기",h:"고리로 접어 자르고 딱 붙여요",
       b:`<p><b>스플라이소좀</b>이라는 편집 기계가 인트론 양끝을 잡아 고리처럼 접은 뒤, 싹둑 잘라내고 엑손끼리 이어 붙여요.</p>`,
       c:S=>ctl(range("편집 순서","st",S.st,0,3,1,["처음","고리 접기","자르기","완성"][S.st],"처음","완성"))+`<p>${["아직 엑손과 인트론이 한 줄로 이어져 있어요.","편집 기계가 인트론 두 곳을 위로 당겨 고리를 만들어요.","인트론을 잘라내어 밖으로 치워요.","엑손 셋이 틈 없이 이어져 완성된 mRNA가 됐어요."][S.st]}</p>`,
       scene:S=>{
         const xs=S.st===3?[-110,0,0,0,110]:[-200,-100,0,100,200];
         const B=SEG.map((g,i)=>{
           const out=!g.ex&&S.st>=2, lift=!g.ex&&S.st===1;
           return part("pack","sg"+i,out?(i===1?-120:120):xs[i],out?-125:0,{z:lift?48:0,w:84,d:50,h:g.ex?36:20,m:g.m,text:g.t,fs:13});
         });
         return {B,L:[{id:"st",x:0,y:76,z:0,dy:26,text:["900글자 (편집 전)","인트론 들어 올리기","인트론 분리됨","450글자 완성 mRNA"][S.st],tone:S.st===3?"ok":"sun"}],V:[[-230,-140,70],[230,90,0]]};
       }},
      {n:"직접 자르기",k:"직접 해보기",h:"인트론을 빼서 단백질을 완성해요",
       b:`<p>인트론이 남아 있으면 그 안의 엉뚱한 글자 때문에 리보솜이 중간에 멈춰요. 아래에서 인트론을 잘라 보세요.</p>`,
       c:S=>{ const ok=S.cutA&&S.cutB;
         return ctl(picks("인트론 A","cutA",["남겨 둠","잘라냄"],S.cutA)+picks("인트론 B","cutB",["남겨 둠","잘라냄"],S.cutB))+`<p>${ok?"인트론을 모두 빼내어 <b>엑손 1·2·3</b>이 깔끔하게 이어졌어요. 단백질이 완성돼요.":!S.cutA?"인트론 A 안의 멈춤 신호 때문에 조립이 중간에 끊겼어요.":"인트론 B가 남아 뒤쪽 엑손 3의 읽기 틀이 어긋났어요."}</p>`; },
       scene:S=>{
         const ok=S.cutA&&S.cutB;
         const items=SEG.map((g,i)=>({...g,i,cut:(i===1&&S.cutA)||(i===3&&S.cutB)}));
         const kept=items.filter(x=>!x.cut), B=[];
         kept.forEach((g,k)=>B.push(part("pack","k"+g.i,-230+k*74,20,{w:64,d:44,h:g.ex?34:20,m:g.m,text:g.t,fs:12,hit:g.i===1?["cutA",1]:g.i===3?["cutB",1]:undefined})));
         items.filter(x=>x.cut).forEach((g,k)=>B.push(part("pack","k"+g.i,-150+k*120,-115,{w:64,d:44,h:18,m:"off",text:g.t,fs:12,hit:g.i===1?["cutA",0]:["cutB",0]})));
         const pr=part("cell3Fold","pr",220,20,{w:92,d:78,h:78,form:ok?"fold":"bad",m:ok?"green":"bad"});
         return {B:[...B,pr],L:[above(pr,ok?"정상 단백질":"조립 실패",{tone:ok?"ok":"bad"}),{id:"hd",x:-120,y:80,z:0,dy:24,text:"블록을 눌러도 자를 수 있어요",tone:"mute"}],V:[[-260,-130,0],[260,100,80]]};
       }},
      {n:"조합 늘리기",k:"직접 해보기",h:"조각을 골라 쓰면 종류가 늘어요",legend:SIM,
       b:`<p>엑손 일부는 넣거나 뺄 수 있어요. 이걸 <b>선택적 스플라이싱</b>이라고 해요. 선택 엑손마다 2가지 갈래예요.</p>`,
       c:S=>ctl(range("선택 엑손 수","opt",S.opt,1,6,1,S.opt+"개","1개","6개")+picks("예시 조합","alt",MODE_ALT.map(a=>a[0]),S.alt))+`<p>${S.opt}개면 2<sup>${S.opt}</sup> = <b>${num(2**S.opt)}가지</b> 조합이 생겨요. 예시는 ${MODE_ALT[S.alt][2]}이에요.</p>`,
       r:`같은 유전자도 근육에서는 길게, 뇌에서는 짧게 이어 붙여 서로 다른 일을 해요.`,
       scene:S=>{
         const pat=MODE_ALT[S.alt][1], cols=["acc","sun","green","violet","teal"];
         const ex=seq(5,i=>{ const on=i===0||i===4||pat[i-1]; return part("pack","e"+i,-230+i*70,-40,{w:58,d:42,h:on?34:14,m:on?cols[i]:"off",text:"E"+(i+1),fs:14}); });
         const bars=seq(6,i=>part("bar","cb"+i,-170+i*68,100,{w:44,d:44,h:Math.max(10,Math.log2(2**(i+1))*22),m:i+1===S.opt?"sun":"acc",grow:1}));
         return {B:[...ex,...bars],L:[{id:"al",x:-90,y:-90,z:34,dy:-18,text:MODE_ALT[S.alt][2],tone:"sun"},above(bars[S.opt-1],`${S.opt}개 → ${num(2**S.opt)}가지`,{tone:"sun"})],V:[[-250,-90,0],[240,140,150]]};
       }},
      {n:"유전자와 단백질",k:"직접 해보기",h:"유전자는 2만 개, 단백질은 훨씬 많아요",legend:"어림값으로 비교한 그림이에요.",
       b:`<p>사람의 단백질 유전자는 약 <b>2만 개</b>로 생각보다 적어요. 그런데 조각 조합을 바꾸고 나중에 꼬리표까지 붙여 훨씬 많은 종류를 만들어요.</p>`,
       c:S=>ctl(range("유전자 하나당 평균 조합","avg",S.avg,1,5,1,S.avg+"가지","1가지","5가지"))+`<p>2만 × ${S.avg} = 약 <b>${big(20000*S.avg)}가지</b>예요. ${S.avg===1?"조합이 하나뿐이면 유전자 수와 같아요.":"유전자 수를 늘리지 않고도 다양한 부품을 만들어 내요."}</p>`,
       r:`사람 유전자의 대다수가 선택적 스플라이싱을 거치며, 실제로 몸속 단백질 형태는 10만 가지가 넘는다고 어림해요.`,
       scene:S=>{
         const dr=part("drawers","dr",-230,0,{w:110,d:62,h:104,r:4,c:3,open:4});
         const b1=part("bar","g",0,0,{w:76,d:66,h:44,m:"navy",grow:1});
         const b2=part("bar","p",210,0,{w:76,d:66,h:44*S.avg,m:"sun",grow:1});
         return {B:[dr,b1,b2],L:[above(dr,"유전자 서랍",{tone:"mute"}),under(b1,"유전자 약 2만"),above(b2,"단백질 약 "+big(20000*S.avg),{tone:"sun"})],W:[{...link(dr,b1),flow:go2(1.6,"acc",1)},{...link(b1,b2),flow:go2(1.4,"sun",2)}],V:[[210,0,230]]};
       }},
      {n:"잘못 자르면",k:"직접 해보기",h:"자르는 표지가 틀리면 엉뚱해져요",legend:"원리를 보여 주는 그림이에요.",
       b:`<p>편집 기계는 인트론 양끝의 짧은 표지(<b>GU와 AG</b>)를 보고 자리를 찾아요. 이 표지 글자가 바뀌면 편집이 어긋나요.</p>`,
       c:S=>ctl(picks("어떤 일이 생겼나요?","er",ERR.map(e=>e[0]),S.er))+`<p>${ERR[S.er][1]}</p>`,
       r:`유전 질환 가운데 일부는 단백질 글자 자체가 아니라, 이렇게 자르는 경계 표지가 바뀐 탓에 생겨요.`,
       scene:S=>{
         const st=part("cell3Strand","st",-165,0,{w:184,d:48,h:30,kind:"rna",seq:"AUGGUAGCU",cuts:S.er===0?[3,4]:S.er===2?[3,4,5,6]:[],err:S.er?3:-1,m:"sun"});
         const br=part("breaker","br",25,0,{w:62,d:38,h:84,open:S.er?1:0});
         const pr=part("cell3Fold","pr",200,0,{w:98,d:80,h:82,form:ERR[S.er][2],m:S.er?"bad":"green"});
         return {B:[st,br,pr],L:[under(st,"경계 표지 GU·AG"),above(br,S.er?"경계 오류":"정확히 자름",{tone:S.er?"bad":"ok"}),above(pr,S.er?"망가진 단백질":"정상 단백질",{tone:S.er?"bad":"ok"})],W:[link(st,br),{...link(br,pr),tone:S.er?"cut":"road",flow:S.er?null:go2(1.5,"green",2)}]};
       }},
      {n:"세균에는 없어요",k:"개념",h:"세균은 자르지 않고 바로 읽어요",
       b:`<p>사람과 식물처럼 핵이 있는 세포(<b>진핵세포</b>)는 핵에서 자르고 이어 붙인 뒤에야 번역해요.</p><p>반면 세균에는 핵막도 없고 인트론도 거의 없어요. mRNA를 베끼는 <b>동시에</b> 리보솜이 붙어 바로 번역해요.</p>`,
       r:`그래서 세균은 환경이 바뀌면 아주 빠르게 필요한 단백질을 만들어 내요.`,
       scene:()=>{
         const p1=part("pad","euk",-155,0,{w:240,d:180,h:10}), p2=part("pad","pro",165,0,{w:220,d:180,h:10});
         const s1=part("safe","n1",-210,-15,{z:10,w:56,d:50,h:56,icon:"lock",m:"navy"});
         const c1=part("hub","sp",-100,-15,{z:10,w:66,d:58,h:28,m:"sun",icon:"split"});
         const r1=part("chip","r1",-155,55,{z:10,w:66,d:56,h:24,m:"acc",icon:"gear"});
         const d2=part("cell3Strand","d2",165,-30,{z:10,w:150,d:40,h:26,kind:"rna",seq:"AUGGCU",m:"green"});
         const r2=part("chip","r2",165,45,{z:10,w:72,d:62,h:26,m:"sun",icon:"gear"});
         return {B:[p1,p2,s1,c1,r1,d2,r2],L:[under(p1,"사람 세포 (핵 → 편집 → 번역)"),above(c1,"자르기",{tone:"sun"}),under(p2,"세균 (전사·번역 동시)"),above(d2,"인트론 없음",{tone:"ok"})],
           W:[{...link(s1,c1,{z:20}),flow:go2(1.5,"sun",1)},{...link(c1,r1,{z:20}),flow:go2(1.5,"acc",1)},{...link(d2,r2,{z:20}),flow:go2(.9,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4. 단백질 접기 ═════════ */
const FOLD=(()=>{
  const SEC=[
    ["펼친 사슬","chain","아직 접히기 전 한 줄 사슬이에요. 스스로 모양을 잡기 시작해요."],
    ["알파 나선","helix","사슬이 <b>용수철</b>처럼 빙글빙글 감기고, 위아래가 약한 결합으로 붙어요."],
    ["베타 판","sheet","사슬이 지그재그로 나란히 누워 단단한 <b>병풍</b> 모양 판을 만들어요."]
  ];
  const STG=[
    ["1차 (한 줄 사슬)","아미노산이 이어진 순서예요. 이 순서가 뒤의 모양을 정해요."],
    ["2차 (나선과 판)","가까운 아미노산끼리 용수철과 병풍 모양을 먼저 만들어요."],
    ["3차 (입체 완성)","나선과 판이 한 덩어리로 뭉쳐 일할 수 있는 틈을 만들어요."],
    ["4차 (여러 덩이)","접힌 단백질 여럿이 합체해요. 헤모글로빈은 4덩이가 모여요."]
  ];
  const KEYS=[
    ["맞는 짝",1,"틈의 모양과 성질이 딱 맞아 반응이 빠르게 일어나요."],
    ["너무 큰 조각",0,"입구에 걸려 활성 틈 안으로 들어가지 못해요."],
    ["모양이 다른 조각",0,"크기는 비슷해도 모양이 어긋나 붙지 않고 지나가요."]
  ];
  const MIS=[
    ["정상 접힘","fold","ok","알맞은 입체 모양으로 접혀 제 일을 시작해요."],
    ["도우미가 다시 접기","fold","sun","<b>샤페론</b>이라는 도우미 통 안에서 엉킨 사슬을 다시 접어요."],
    ["못 쓰면 분해","chain","acc","고치기 어려운 단백질은 꼬리표를 달아 잘게 분해해 재활용해요."],
    ["엉겨 쌓임","bad","bad","분해되지 못하고 서로 들러붙으면 세포가 제 기능을 하기 어려워져요."]
  ];
  // 물 싫어함(1)은 안쪽, 물 좋아함(0)은 바깥쪽으로 이동
  const BEADS=[0,1,1,0,1,0,1,0];
  return {
    id:"fold",title:"단백질 접기",sub:"한 줄로 만든 아미노산 사슬이 입체 모양으로 접혀야 비로소 일해요.",legend:EX,
    key:"단백질 접힘 아미노산 소수성 알파 나선 베타 판 변성 샤페론 알파폴드",
    init:()=>({step:0,wet:1,sec:1,stg:2,key:0,tmp:35,mis:0}),
    enter:()=>{},
    goals:[["물 좋아함·싫어함과 접힘",1],["나선·판과 입체 단계",2],["모양이 일을 정하는 까닭",4],["열·산 변성과 잘못 접힘",5],["모양 예측 도구",7]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["상태","1줄 사슬",0],["재료","아미노산 20종",1]];
      if(s===1) return [["환경",S.wet?"물속 (세포 안)":"펼친 상태",1],["노란 조각","안쪽으로 숨음",S.wet?1:0]];
      if(s===2) return [["모양",SEC[S.sec][0],1]];
      if(s===3) return [["단계",STG[S.stg][0],1]];
      if(s===4) return [["결과",KEYS[S.key][1]?"딱 맞아요":"안 맞아요",1]];
      if(s===5) return [["온도",S.tmp+"°C",0],["단백질",S.tmp>=65?"풀려 엉킴 (변성)":"모양 유지",1]];
      if(s===6) return [["처리",MIS[S.mis][0],1]];
      return [["100개 사슬 조합","약 3의 100제곱",0],["AI 예측","수 분 안팎",1]];
    },
    steps:[
      {n:"한 줄 사슬",k:"개념",h:"처음엔 구슬을 꿴 긴 사슬이에요",
       b:`<p>리보솜에서 막 나온 단백질은 아직 <b>한 줄로 이어진 아미노산 사슬</b>이에요. 실타래를 쭉 펴 놓은 것과 같아요.</p><p>이대로는 일을 못 해요. 정해진 입체 모양으로 접혀야 효소나 문 역할을 해요.</p>`,
       r:`단백질 길이는 짧은 건 수십 개, 긴 건 수만 개의 아미노산으로 이루어져 있어요.`,
       scene:()=>{
         const rib=part("chip","rb",-230,0,{w:92,d:82,h:34,m:"navy",icon:"gear"});
         const ch=part("cell3Fold","ch",-15,0,{w:140,d:86,h:84,form:"chain"});
         const fd=part("cell3Fold","fd",215,0,{w:104,d:86,h:84,form:"fold",m:"acc"});
         return {B:[rib,ch,fd],L:[under(rib,"리보솜"),above(ch,"한 줄 사슬",{tone:"sun"}),under(fd,"접힌 뒤 (일하는 모양)")],W:[{...link(rib,ch),flow:go2(1.4,"sun",2)},{...link(ch,fd),arrow:1}]};
       }},
      {n:"물과의 사이",k:"직접 해보기",h:"물 싫어하는 조각이 안으로 숨어요",
       b:`<p>아미노산 중에는 물을 좋아하는 것(파랑)과 <b>물을 싫어하는 것</b>(노랑)이 있어요. 세포 속은 물로 가득 차 있어요.</p>`,
       c:S=>ctl(picks("단백질 상태","wet",["펼쳐 둔 상태","물속에 넣기"],S.wet))+`<p>${S.wet?"물 싫어하는 노란 조각이 서로 뭉쳐 <b>가운데로 숨고</b>, 물 좋아하는 조각이 겉을 감싸요. 이게 접힘의 큰 힘이에요.":"아직 펼쳐져 있어 노란 조각이 물에 닿아 있어요. 물속에 넣어 보세요."}</p>`,
       r:`기름 방울이 물속에서 서로 뭉치는 것과 같은 원리예요. 이 힘을 소수성 상호작용이라고 해요.`,
       scene:S=>{
         const outP=[[-105,-55],[105,-55],[105,55],[-105,55]], inP=[[-32,-22],[32,-22],[32,22],[-32,22]];
         let oi=0, ii=0;
         const B=BEADS.map((hy,i)=>{
           const x=S.wet?(hy?inP[ii][0]:outP[oi][0]):-210+i*60;
           const y=S.wet?(hy?inP[ii++][1]:outP[oi++][1]):0;
           return part("pack","b"+i,x,y,{w:42,d:42,h:34,m:hy?"sun":"acc",text:hy?"소":"친",fs:15});
         });
         return {B,L:[{id:"lb",x:0,y:108,z:0,dy:26,text:S.wet?"노란(소수성) 조각이 안으로 모였어요":"한 줄로 펼쳐져 있어요",tone:S.wet?"sun":"mute"}],V:[[-220,-90,0],[220,120,40]]};
       }},
      {n:"나선과 판",k:"직접 해보기",h:"먼저 용수철과 병풍으로 접혀요",
       b:`<p>긴 사슬은 한꺼번에 뭉치지 않고, 곳곳에서 자주 쓰이는 <b>기본 접기 모양</b>을 먼저 만들어요.</p>`,
       c:S=>ctl(picks("접기 모양 고르기","sec",SEC.map(x=>x[0]),S.sec))+`<p>${SEC[S.sec][2]}</p>`,
       r:`머리카락 단백질 케라틴은 알파 나선이 많고, 거미줄 단백질에는 베타 판이 많아 질겨요.`,
       scene:S=>{
         const f=part("cell3Fold","fd",0,0,{w:150,d:116,h:110,form:SEC[S.sec][1],m:"acc"});
         return {B:[f],L:[above(f,SEC[S.sec][0],{tone:"sun"})]};
       }},
      {n:"접히는 순서",k:"직접 해보기",h:"네 단계를 거쳐 완성돼요",
       b:`<p>단백질 모양은 1차부터 4차까지 단계로 나눠 설명해요. 단계를 골라 모양이 어떻게 바뀌는지 보세요.</p>`,
       c:S=>ctl(picks("구조 단계","stg",["1차","2차","3차","4차"],S.stg))+`<p><b>${STG[S.stg][0]}</b>: ${STG[S.stg][1]}</p>`,
       scene:S=>{
         if(S.stg===0){ const a=part("cell3Fold","f0",0,0,{w:170,d:90,h:84,form:"chain"}); return {B:[a],L:[above(a,"1차: 아미노산 순서",{tone:"sun"})]}; }
         if(S.stg===1){
           const a=part("cell3Fold","f0",-120,0,{w:115,d:95,h:96,form:"helix"}), b=part("cell3Fold","f1",120,0,{w:115,d:95,h:96,form:"sheet",m:"teal"});
           return {B:[a,b],L:[above(a,"알파 나선",{tone:"sun"}),under(b,"베타 판")]};
         }
         if(S.stg===2){ const a=part("cell3Fold","f0",0,0,{w:140,d:110,h:106,form:"fold",m:"acc"}); return {B:[a],L:[above(a,"3차: 하나의 입체 덩이",{tone:"sun"})]}; }
         const pos=[[-75,-55],[75,-55],[-75,55],[75,55]], ms=["acc","sun","teal","violet"];
         const B=pos.map(([x,y],i)=>part("cell3Fold","f"+i,x,y,{w:92,d:76,h:76,form:"fold",m:ms[i]}));
         return {B,L:[{id:"q",x:0,y:125,z:0,dy:26,text:"4차: 4덩이가 모인 복합체",tone:"ok"}],V:[[-160,-120,0],[160,140,90]]};
       }},
      {n:"모양이 일해요",k:"직접 해보기",h:"접힌 틈의 모양이 짝을 골라요",
       b:`<p>입체로 접히면 표면에 작은 <b>틈(활성 자리)</b>이 생겨요. 자물쇠와 열쇠처럼 모양이 맞는 분자만 들어와 반응해요.</p>`,
       c:S=>ctl(picks("다가오는 분자","key",KEYS.map(k=>k[0]),S.key))+`<p>${KEYS[S.key][2]}</p>`,
       r:`많은 약이 바로 이 단백질 틈에 딱 맞게 들어가 작용해요. ‘약이 몸에서 하는 일’ 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const ok=KEYS[S.key][1];
         const p=part("cell3Fold","pr",95,0,{w:136,d:106,h:104,form:"fold",m:"acc",fit:ok});
         const k=S.key===1?part("pack","ky",-155,0,{w:94,d:74,h:66,m:"bad",text:"큼",fs:18}):S.key===2?part("db","ky",-155,0,{w:64,d:64,h:52,m:"violet",text:"?",fs:18}):part("pack","ky",-155,0,{w:50,d:44,h:34,m:"sun",text:"짝",fs:15});
         return {B:[k,p],L:[under(k,KEYS[S.key][0]),above(p,ok?"딱 맞아 일해요":"틈에 안 맞아요",{tone:ok?"ok":"bad"})],W:[{...link(k,p),tone:ok?"road":"cut",flow:ok?go2(1.2,"sun",2):null}]};
       }},
      {n:"열과 산",k:"직접 해보기",h:"뜨거우면 약한 결합이 풀려요",legend:"달걀흰자 단백질은 대략 62~65°C부터 굳기 시작해요.",
       b:`<p>단백질 모양을 붙잡는 결합은 꽤 약해요. 열이나 강한 산을 만나면 모양이 풀려 엉기는 <b>변성</b>이 일어나요.</p>`,
       c:S=>ctl(range("온도 올리기","tmp",S.tmp,20,85,5,S.tmp+"°C","상온","뜨거움"))+`<p>${S.tmp<55?"아직 모양을 잘 지키며 투명한 액체 상태예요.":S.tmp<65?"슬슬 흔들리며 약한 결합이 끊어지기 시작해요.":"<b>변성됐어요!</b> 풀린 사슬끼리 서로 엉겨 하얗게 굳어요. 식혀도 원래대로 안 돌아가요."}</p>`,
       r:`그래서 사람 몸은 체온이 40°C를 넘기지 않도록 애써요. 고열이 오래가면 효소가 제 일을 못해요.`,
       scene:S=>{
         const hot=S.tmp>=65, warm=S.tmp>=55;
         const th=part("bar","th",-210,0,{w:54,d:54,h:S.tmp*2,m:hot?"bad":warm?"sun":"acc",grow:1});
         const ps=[-40,145].map((x,i)=>part("cell3Fold","p"+i,x,0,{w:116,d:94,h:92,form:hot?"bad":warm?"chain":"fold",m:hot?"bad":"acc"}));
         return {B:[th,...ps],L:[above(th,S.tmp+"°C",{tone:hot?"bad":"sun"}),under(ps[0],hot?"엉겨 굳음":"모양 유지",{tone:hot?"bad":"ok"})],V:[[-230,0,180],[220,0,0]]};
       }},
      {n:"잘못 접히면",k:"직접 해보기",h:"도우미가 고치거나 분해해 치워요",legend:"원리를 보여 주는 그림이에요.",
       b:`<p>긴 사슬은 가끔 엉뚱하게 꼬여요. 세포에는 다시 접어 주는 <b>도우미</b>와, 못 쓰는 단백질을 치우는 <b>분해 장치</b>가 있어요.</p>`,
       c:S=>ctl(picks("단백질의 운명","mis",MIS.map(m=>m[0]),S.mis))+`<p>${MIS[S.mis][3]}</p>`,
       r:`잘못 접힌 단백질이 치워지지 않고 쌓이면 세포가 스트레스를 받아요. 품질 관리는 세포의 핵심 살림이에요.`,
       scene:S=>{
         const help=part("safe","hp",-155,0,{w:84,d:74,h:84,icon:S.mis===2?"x":"loop",m:S.mis===1?"sun":S.mis===2?"acc":"steel"});
         const pr=part("cell3Fold","pr",135,0,{w:122,d:98,h:96,form:MIS[S.mis][1],m:MIS[S.mis][2]==="ok"?"green":MIS[S.mis][2]});
         return {B:[help,pr],L:[under(help,S.mis===2?"분해 장치":"샤페론 도우미"),above(pr,MIS[S.mis][0],{tone:MIS[S.mis][2]})],W:[{...link(help,pr),tone:S.mis===3?"cut":"road",flow:S.mis===3?null:go2(1.4,S.mis===1?"sun":"green",2)}]};
       }},
      {n:"모양 예측",k:"개념",h:"글자 순서만 보고 입체 모양을 짐작해요",
       b:`<p>아미노산 100개짜리 사슬이 각 자리마다 3가지 각도만 가져도 3<sup>100</sup>가지가 넘어요. 하나씩 다 시험해 볼 수는 없어요.</p><p>요즘은 이미 밝혀진 단백질 구조를 학습한 <b>AI 도구</b>가 아미노산 순서만으로 입체 모양을 빠르게 예측해요.</p>`,
       r:`알파폴드 같은 도구가 대표적이에요. 예측한 모양은 실험으로 한 번 더 확인해 신약 연구 등에 써요.`,
       scene:()=>{
         const sq=part("doc","sq",-240,0,{w:64,d:24,h:78,m:"white"});
         const ai=part("chip","ai",0,0,{w:110,d:100,h:40,m:"sun",icon:"bolt"});
         const pr=part("cell3Fold","pr",235,0,{w:112,d:92,h:92,form:"fold",m:"green",fit:1});
         return {B:[sq,ai,pr],L:[under(sq,"아미노산 순서"),above(ai,"구조 예측 AI",{tone:"sun"}),under(pr,"예측된 입체 모양")],W:[{...link(sq,ai),flow:go2(1.3,"sun",2)},{...link(ai,pr),flow:go2(1.3,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5. 유전자 켜고 끄기 ═════════ */
const SWITCH=(()=>{
  const CELLS=[
    ["근육 세포",[1,0,0,1],"움직이는 단백질인 <b>액틴</b> 스위치를 켜고, 나머지 특수 유전자는 꺼 둬요."],
    ["적혈구 전구세포",[0,1,0,1],"산소를 나르는 <b>헤모글로빈</b> 유전자를 최대로 켜요."],
    ["신경 세포",[0,0,1,1],"전기 신호를 주고받는 <b>신호 통로</b> 유전자를 켜서 일해요."]
  ];
  const GENES=["액틴","헤모글로빈","신호 통로","기본 살림"];
  const lacState=S=>!S.lac?0:S.glu?1:2; // 0 꺼짐, 1 약하게, 2 최대로
  const ENV=[
    ["평온한 상태",0,"평소 살림 유전자만 잔잔하게 켜져 있어요."],
    ["혈당이 오름",1,"인슐린 신호가 닿으면 당을 들여오는 유전자 스위치가 켜져요."],
    ["갑자기 뜨거워짐",2,"열 신호를 받으면 단백질을 지키는 보호 유전자가 빠르게 켜져요."]
  ];
  return {
    id:"switch",title:"유전자 켜고 끄기",sub:"같은 DNA를 가진 세포가 서로 다른 일을 하는 비결은 스위치에 있어요.",legend:EX,
    key:"유전자 발현 조절 프로모터 젖당 오페론 전사인자 후성유전 메틸화",
    init:()=>({step:0,cl:0,lac:0,glu:1,rep:1,act:0,sw:4,ev:0,me:0}),
    enter:()=>{},
    goals:[["같은 DNA, 다른 세포",0],["스위치 자리와 젖당 세균",1],["막기와 켜기·스위치 조합",3],["환경 신호와 메틸 꼬리표",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 세포",CELLS[S.cl][0],1],["켜진 유전자",CELLS[S.cl][1].filter(Boolean).length+" / 4",0]];
      if(s===1) return [["스위치 역할","전사 시작 결정",1]];
      if(s===2){ const k=lacState(S); return [["젖당 분해 효소",["꺼짐 (0%)","약하게 켜짐","최대로 켜짐"][k],1]]; }
      if(s===3){ const v=S.rep?0:S.act?10:1; return [["전사 빠르기",v===0?"0 (막힘)":v+"배",1]]; }
      if(s===4) return [["스위치 수",S.sw+"개",0],["만드는 조합",num(2**S.sw)+"가지",1]];
      if(s===5) return [["바깥 신호",ENV[S.ev][0],1]];
      return [["DNA 글자","그대로",0],["유전자 상태",S.me?"잠김 (꺼짐)":"열림 (켜짐)",1]];
    },
    steps:[
      {n:"같은 설계도",k:"직접 해보기",h:"근육과 신경은 같은 DNA를 써요",
       b:`<p>내 몸의 근육 세포와 신경 세포는 <b>똑같은 DNA</b>를 갖고 있어요. 그런데 모양도 일도 완전히 달라요. 켜 둔 유전자가 다르기 때문이에요.</p>`,
       c:S=>ctl(picks("세포 고르기","cl",CELLS.map(c=>c[0]),S.cl))+`<p>${CELLS[S.cl][2]} ‘기본 살림’ 유전자는 어느 세포에서나 켜져 있어요.</p>`,
       r:`요리책 한 권을 나눠 갖고, 한식당은 한식 쪽만, 빵집은 빵 쪽만 펼쳐 쓰는 것과 같아요.`,
       scene:S=>{
         const on=CELLS[S.cl][1], B=[], L=[];
         GENES.forEach((g,i)=>{
           const x=-210+i*140, gt=part("cell3Gate","g"+i,x,-40,{w:116,d:62,h:56,mode:on[i]?"on":"off",lbl:g});
           const br=part("bar","b"+i,x,90,{w:54,d:48,h:on[i]?100:12,m:on[i]?(i===3?"teal":"sun"):"off",grow:1});
           B.push(gt,br); L.push(under(br,on[i]?"켜짐":"꺼짐",{tone:on[i]?"ok":"mute"}));
         });
         return {B,L,V:[[-260,-70,60],[260,140,120]]};
       }},
      {n:"스위치 자리",k:"개념",h:"유전자 앞쪽에 스위치 자리가 있어요",
       b:`<p>유전자 바로 앞에는 전사 효소가 내려앉는 <b>프로모터</b>와, 스위치를 누르는 단백질이 붙는 <b>조절 자리</b>가 있어요.</p><p>이 앞마당이 열려야 전사 효소가 출발해 유전자를 베낄 수 있어요.</p>`,
       r:`사람 세포에서는 유전자에서 멀리 떨어진 곳에 있는 조절 자리(인핸서)가 고리처럼 굽어 와 스위치를 누르기도 해요.`,
       scene:()=>{
         const reg=part("cell3Gate","rg",-220,0,{w:120,d:66,h:60,mode:"on",lbl:"조절"});
         const prm=part("hub","pm",0,0,{w:92,d:80,h:34,m:"sun",icon:"play"});
         const gn=part("cell3Strand","gn",220,0,{w:160,d:48,h:30,kind:"dna",seq:"ATGCCA",m:"acc"});
         return {B:[reg,prm,gn],L:[above(reg,"조절 자리(스위치)",{tone:"mute"}),under(prm,"프로모터 (출발선)",{tone:"sun"}),above(gn,"유전자 본문",{tone:"ok"})],W:[{...link(reg,prm),flow:go2(1.4,"green",2)},{...link(prm,gn),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"젖당 스위치",k:"직접 해보기",h:"젖당이 있을 때만 효소를 만들어요",legend:"대장균의 젖당 오페론 원리를 단순화한 그림이에요.",
       b:`<p>대장균은 젖당이 없으면 분해 효소를 안 만들어 에너지를 아껴요. 먹이 조건을 바꿔 스위치를 확인해 보세요.</p>`,
       c:S=>{ const k=lacState(S);
         return ctl(picks("젖당","lac",["없음","있음"],S.lac)+picks("포도당","glu",["부족함","많음"],S.glu))+`<p>${["젖당이 없어 <b>억제 단백질</b>이 길을 막았어요. 효소를 만들지 않아요.","젖당이 억제 단백질을 치웠지만, 포도당이 많아 조금만 만들어요.","젖당만 있어요! 활성 단백질까지 도와 효소를 <b>최대로</b> 만들어요."][k]}</p>`; },
       r:`1961년 자코브와 모노가 이 원리를 밝혀 유전자 조절 연구의 문을 열었어요.`,
       scene:S=>{
         const k=lacState(S), gt=part("cell3Gate","gt",-150,0,{w:146,d:76,h:68,mode:["block","weak","on"][k],lbl:"젖당"});
         const en=part("bar","en",150,0,{w:84,d:74,h:[10,55,155][k],m:["off","sun","green"][k],grow:1});
         return {B:[gt,en],L:[under(gt,["억제 단백질이 막음","길 열림 (약하게)","활성 단백질이 밀어줌"][k]),above(en,["효소 0%","효소 조금","효소 최대!"][k],{tone:["mute","sun","ok"][k]})],W:[{...link(gt,en),tone:k?"road":"cut",flow:k?go2(k===2?.9:2.2,"green",k===2?3:1):null}],V:[[150,0,180]]};
       }},
      {n:"켜기와 막기",k:"직접 해보기",h:"막는 단백질과 켜는 단백질이 다퉈요",
       b:`<p>유전자 스위치를 다루는 단백질(<b>전사 인자</b>)에는 길을 막는 억제 단백질과, 전사 효소를 불러들이는 활성 단백질이 있어요.</p>`,
       c:S=>{ const v=S.rep?0:S.act?10:1;
         return ctl(picks("억제 단백질","rep",["없음","붙음"],S.rep)+picks("활성 단백질","act",["없음","붙음"],S.act))+`<p>${S.rep?"억제 단백질이 자리를 막아 활성 단백질이 있어도 전사가 멈춰요.":S.act?"막는 것이 없고 활성 단백질이 밀어 주어 평소보다 <b>10배</b> 빠르게 베껴요.":"막는 것도, 밀어 주는 것도 없어 기본 속도(1배)로 천천히 베껴요."}</p>`; },
       scene:S=>{
         const v=S.rep?0:S.act?10:1;
         const gt=part("cell3Gate","gt",-140,0,{w:140,d:76,h:68,mode:S.rep?"block":S.act?"on":"weak"});
         const rn=part("bar","rn",140,0,{w:76,d:68,h:v===0?8:v===1?36:160,m:v===0?"bad":v===1?"sun":"green",grow:1});
         return {B:[gt,rn],L:[under(gt,S.rep?"길 막힘":S.act?"활성 단백질 작동":"기본 상태"),above(rn,v?`전사 ${v}배`:"전사 멈춤",{tone:v===10?"ok":v?"sun":"bad"})],W:[{...link(gt,rn),tone:v?"road":"cut",flow:v?go2(v===10?.8:2.2,"sun",v===10?3:1):null}],V:[[140,0,180]]};
       }},
      {n:"스위치 조합",k:"직접 해보기",h:"스위치 몇 개로 수많은 상태를 나눠요",legend:SIM,
       b:`<p>세포마다 스위치 단백질이 모두 따로 있을 필요는 없어요. 스위치 몇 개를 <b>켜고 끄는 조합</b>만으로 다양한 세포를 구분해요.</p>`,
       c:S=>ctl(range("조절 스위치 수","sw",S.sw,1,8,1,S.sw+"개","1개","8개"))+`<p>스위치가 ${S.sw}개면 2<sup>${S.sw}</sup> = <b>${num(2**S.sw)}가지</b> 조합이 생겨요. ${S.sw>=8?"스위치 8개만으로 사람 몸의 세포 종류(200가지 이상)를 넉넉히 나눌 수 있어요.":"스위치를 하나 늘릴 때마다 조합이 두 배가 돼요."}</p>`,
       r:`사람 몸에는 약 1,600가지 안팎의 전사 인자가 있고, 이들이 조합을 이루어 약 2만 개 유전자를 정교하게 나눠 켜요.`,
       scene:S=>{
         const sws=seq(S.sw,i=>part("breaker","sw"+i,-230+(i%4)*86,-50+Math.floor(i/4)*110,{w:54,d:34,h:64,open:i%2?1:0}));
         const bar=part("bar","cb",200,0,{w:76,d:68,h:Math.min(180,20+S.sw*20),m:"sun",grow:1});
         return {B:[...sws,bar],L:[above(bar,`조합 ${num(2**S.sw)}가지`,{tone:"sun"}),under(bar,"2의 "+S.sw+"제곱")],V:[[-260,-90,0],[240,120,190]]};
       }},
      {n:"환경의 신호",k:"직접 해보기",h:"바깥 신호가 안쪽 스위치를 눌러요",
       b:`<p>세포는 바깥 변화를 느낀 뒤 <b>신호 전달</b>을 거쳐 핵 안의 스위치를 눌러요. 그래야 상황에 맞는 단백질을 제때 만들어요.</p>`,
       c:S=>ctl(picks("세포 밖 변화","ev",ENV.map(e=>e[0]),S.ev))+`<p>${ENV[S.ev][2]}</p>`,
       r:`식물이 햇빛 쪽으로 굽거나, 추울 때 몸이 반응하는 것도 환경 신호가 유전자 스위치를 건드리기 때문이에요.`,
       scene:S=>{
         const sg=part("mail","sg",-260,0,{w:58,d:26,h:42,m:S.ev?"sun":"white"});
         const rc=part("hub","rc",-70,0,{w:88,d:78,h:34,m:S.ev?"acc":"off",icon:"bell"});
         const gt=part("cell3Gate","gt",120,0,{w:124,d:68,h:62,mode:S.ev?"on":"weak",lbl:S.ev===1?"당 통로":S.ev===2?"열 보호":"기본"});
         const pr=part("cell3Fold","pr",290,0,{w:86,d:74,h:74,form:"fold",m:S.ev?"green":"off"});
         return {B:[sg,rc,gt,pr],L:[above(sg,ENV[S.ev][0],{tone:S.ev?"sun":"mute"}),under(rc,"신호 전달"),above(pr,S.ev?"맞춤 단백질 생산":"평소 상태",{tone:S.ev?"ok":"mute"})],
           W:[{...link(sg,rc),flow:S.ev?go2(1.2,"sun",2):null},{...link(rc,gt),flow:S.ev?go2(1.2,"acc",2):null},{...link(gt,pr),flow:S.ev?go2(1.3,"green",2):null}]};
       }},
      {n:"메틸 꼬리표",k:"직접 해보기",h:"잠금 꼬리표를 달아 오래 꺼 둬요",
       b:`<p>DNA 글자는 하나도 안 바꾸고, 위에 <b>메틸 꼬리표</b>를 달아 유전자를 단단히 잠글 수도 있어요. 세포가 나뉘어도 이 잠금이 이어지기도 해요.</p>`,
       c:S=>ctl(picks("꼬리표 상태","me",["꼬리표 없음 (열림)","메틸 꼬리표 (잠김)"],S.me))+`<p>${S.me?"꼬리표가 붙은 자리는 <b>단단히 감겨</b> 전사 효소가 접근하지 못해요. 글자는 그대로인데 꺼져 있어요.":"꼬리표가 없어 DNA가 느슨하게 풀려 있어요. 필요하면 바로 스위치를 켤 수 있어요."}</p>`,
       r:`DNA 글자를 바꾸지 않고 스위치를 잠그거나 여는 조절을 후성유전이라고 불러요.`,
       scene:S=>{
         const gt=part("cell3Gate","gt",-110,0,{w:150,d:78,h:70,mode:S.me?"meth":"on",lbl:"DNA"});
         const out=part("doc","out",155,0,{w:64,d:24,h:78,m:S.me?"off":"sun"});
         return {B:[gt,out],L:[under(gt,S.me?"메틸 꼬리표로 잠김":"느슨하게 열림"),above(out,S.me?"mRNA 안 나옴":"mRNA 생산",{tone:S.me?"bad":"ok"})],W:[{...link(gt,out),tone:S.me?"cut":"road",flow:S.me?null:go2(1.3,"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 6. 글자가 바뀌면 ═════════ */
const MUTATION=(()=>{
  const LET="UCAG", CTBL="FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const AA={F:"페닐알라닌",L:"류신",S:"세린",Y:"타이로신",C:"시스테인",W:"트립토판",P:"프롤린",H:"히스티딘",Q:"글루타민",R:"아르지닌",I:"아이소류신",M:"메티오닌",T:"트레오닌",N:"아스파라진",K:"라이신",V:"발린",A:"알라닌",D:"아스파트산",E:"글루탐산",G:"글리신","*":"멈춤"};
  const codon=c=>CTBL[LET.indexOf(c[0])*16+LET.indexOf(c[1])*4+LET.indexOf(c[2])];
  const readM=m=>{ const out=[]; for(let i=0;i+2<m.length;i+=3){ const a=codon(m.slice(i,i+3)); out.push(a); if(a==="*") break; } return out; };
  const tile=(id,t,x,y,tone,w=22)=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(20,w*.64),tone});

  const BASE1="AUGGCUGAAUACUGA";
  const KINDS=[
    ["그대로",BASE1,"원래 설계도예요. 아미노산 4개를 이어 붙이고 멈춰요."],
    ["바뀜 (치환)",BASE1.slice(0,4)+"A"+BASE1.slice(5),"다섯째 글자 C가 A로 바뀌어 둘째 아미노산만 달라졌어요."],
    ["빠짐 (결실)",BASE1.slice(0,4)+BASE1.slice(5),"다섯째 글자가 빠져 그 뒤의 읽기 틀이 모두 밀렸어요."],
    ["끼임 (삽입)",BASE1.slice(0,4)+"U"+BASE1.slice(4),"다섯째 자리에 U가 끼어들어 뒤쪽 뜻이 모두 바뀌었어요."]
  ];
  const BASE3="AUGGCUGAAUACAAAGGUUGA"; // 6개 아미노산 + 멈춤
  const delAt=pos=>{
    const idx=pos*3, m=BASE3.slice(0,idx)+BASE3.slice(idx+1), ref=readM(BASE3), cur=readM(m);
    const diff=ref.slice(0,6).filter((a,i)=>cur[i]!==a).length;
    return {m,ref,cur,diff};
  };
  return {
    id:"mutation",title:"글자가 바뀌면",sub:"DNA 글자가 바뀌거나 빠질 때 단백질에 어떤 일이 생기는지 직접 계산해 봐요.",legend:"실제 유전 암호표로 계산해요.",
    key:"돌연변이 치환 결실 삽입 침묵 과오 무의미 낫 모양 적혈구 체세포 생식세포",
    init:()=>({step:0,mk:0,p:2,b:0,dp:1,sc:0,wh:0,div:10,cod:0}),
    enter:()=>{},
    goals:[["바뀜·빠짐·끼임 세 종류",0],["조용함·뜻 바뀜·멈춤",1],["밀림 위치와 낫 모양 적혈구",2],["체세포와 생식세포의 차이",4],["유리한 변이와 어림 계산",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const a=readM(KINDS[S.mk][1]); return [["변화",KINDS[S.mk][0],1],["아미노산",a.filter(x=>x!=="*").length+"개",0]]; }
      if(s===1){ const nc="UAC".slice(0,S.p)+LET[S.b]+"UAC".slice(S.p+1), a=codon(nc);
        const tp=nc==="UAC"?"원래 그대로":a==="Y"?"조용한 변화":a==="*"?"멈추는 변화":"뜻이 바뀐 변화";
        return [["바뀐 코돈",`${nc} (${AA[a]})`,1],["분류",tp,1]]; }
      if(s===2){ const d=delAt(S.dp); return [["빠진 자리",`${S.dp+1}번째 코돈`,0],["달라진 아미노산",`${d.diff} / 6개`,1]]; }
      if(s===3) return [["여섯째 코돈",S.sc?"GUG (발린)":"GAG (글루탐산)",1],["적혈구 모양",S.sc?"낫 모양":"둥근 원반",1]];
      if(s===4) return [["일어난 곳",S.wh?"생식세포":"체세포",1],["다음 세대 전달",S.wh?"될 수 있음":"안 됨",1]];
      if(s===5) return [["변이의 방향","대부분 무해·드물게 유리",1]];
      const tot=6*S.div, cod=tot*0.015;
      return [["세포 분열",S.div+"번",0],[S.cod?"단백질 구간 변이":"전체 DNA 변이",S.cod?`약 ${num1(cod)}개`:`약 ${num(tot)}개`,1]];
    },
    steps:[
      {n:"세 가지 변화",k:"직접 해보기",h:"바뀌고, 빠지고, 끼어들 수 있어요",
       b:`<p>DNA 글자에 생기는 작은 변화를 <b>돌연변이</b>라고 해요. 글자가 다른 글자로 바뀌거나, 아예 빠지거나, 새로 끼어들 수 있어요.</p>`,
       c:S=>ctl(picks("변화 종류","mk",KINDS.map(k=>k[0]),S.mk))+`<p>${KINDS[S.mk][2]}</p>`,
       scene:S=>{
         const m=KINDS[S.mk][1], ref=readM(BASE1), cur=readM(m), B=[], g=78, x0=-195;
         for(let i=0;i<m.length;i++){
           const j=Math.floor(i/3);
           B.push(tile("m"+i,m[i],x0+j*g+(i%3)*24,-42,i===4&&S.mk?"sun":j<cur.length?"":"ghost"));
         }
         for(let j=0;j<5&&j*3+2<m.length;j++){
           const a=cur[j], diff=a&&a!==ref[j];
           B.push({id:"a"+j,x:x0+j*g-1,y:6,z:0,w:73,d:46,h:a?18:4,top:a?AA[a]:"",ts:AA[a]?.length>4?13:15,tone:!a?"ghost":a==="*"?"bad":diff?"sun":"acc"});
         }
         return {B,V:[[-210,-60,30],[220,70,0]]};
       }},
      {n:"결과 세 가지",k:"직접 해보기",h:"글자를 직접 눌러 결과를 바꿔 봐요",
       b:`<p>원래 코돈 <b>UAC(타이로신)</b>에서 글자 하나를 바꿔 보세요. 같은 한 글자 변화라도 결과는 세 갈래예요.</p>`,
       c:S=>{ const nc="UAC".slice(0,S.p)+LET[S.b]+"UAC".slice(S.p+1), a=codon(nc);
         const msg=nc==="UAC"?"원래 글자예요. 다른 글자를 눌러 보세요.":a==="Y"?"<b>조용한 변화</b>예요. 글자는 바뀌었지만 여전히 타이로신이에요.":a==="*"?"<b>멈추는 변화</b>예요. 조립이 도중에 뚝 끊겨요.":`<b>뜻이 바뀐 변화</b>예요. 타이로신이 <b>${AA[a]}</b>으로 바뀌었어요.`;
         return ctl(picks("바꿀 자리","p",["1번째 (U)","2번째 (A)","3번째 (C)"],S.p)+picks("바꿀 글자","b",[...LET],S.b))+`<p>${msg}</p>`; },
       r:`셋째 자리를 U로 바꾸면 조용한 변화, A나 G로 바꾸면 멈추는 변화가 돼요.`,
       scene:S=>{
         const orig="UAC", nc=orig.slice(0,S.p)+LET[S.b]+orig.slice(S.p+1), a=codon(nc);
         const tp=nc===orig?-1:a==="Y"?0:a==="*"?2:1;
         const ts=[0,1,2].map(i=>({id:"c"+i,x:-260+i*60,y:-24,z:0,w:50,d:50,h:i===S.p?24:14,top:nc[i],ts:22,tone:i===S.p&&nc!==orig?(tp===2?"bad":"sun"):"acc"}));
         const out=part("pack","out",40,0,{w:116,d:70,h:54,m:tp===2?"bad":tp===1?"sun":"green",text:AA[a],fs:17});
         const lms=["조용함","뜻 바뀜","멈춤"].map((t,i)=>part("bar","lm"+i,230,(i-1)*140,{w:54,d:48,h:tp===i?74:18,m:tp===i?["green","sun","bad"][i]:"off"}));
         return {B:[...ts,out,...lms],L:[above(out,`${nc} → ${AA[a]}`,{x:60,dy:-94,tone:tp===2?"bad":"sun"}),...lms.map((b,i)=>({id:"lb"+i,x:b.x+b.w+64,y:b.y+b.d/2-30,z:24,dy:0,text:["조용함","뜻 바뀜","멈춤"][i],tone:tp===i?["ok","sun","bad"][i]:"mute"}))],W:[link(ts[2],out),...lms.map((b,i)=>({...link(out,b,{at:150}),flow:tp===i?go2(1.1,"sun",2):null}))],V:[[-260,-160,0],[330,160,90]]};
       }},
      {n:"앞에서 밀리면",k:"직접 해보기",h:"앞쪽에서 빠질수록 피해가 커요",
       b:`<p>글자 하나가 빠지면 그 뒤의 아미노산이 줄줄이 바뀌어요. 앞쪽에서 빠질 때와 뒤쪽에서 빠질 때를 비교해 봐요.</p>`,
       c:S=>{ const d=delAt(S.dp);
         return ctl(range("글자가 빠진 위치","dp",S.dp,1,5,1,`${S.dp+1}번째 코돈`,"앞쪽","뒤쪽"))+`<p>아미노산 6개 가운데 <b>${d.diff}개</b>(${Math.round(d.diff/6*100)}%)가 원래와 달라졌어요. ${S.dp<=2?"앞쪽에서 밀려 단백질 대부분이 딴판이 돼요.":"끝쪽이라 앞부분 아미노산은 그대로 지켜졌어요."}</p>`; },
       scene:S=>{
         const {ref,cur,diff}=delAt(S.dp), B=[], g=76, x0=-230;
         for(let j=0;j<6;j++){
           const a=cur[j], bad=a!==ref[j];
           B.push({id:"d"+j,x:x0+j*g,y:-24,z:0,w:68,d:48,h:bad?26:14,top:a?AA[a]:"없음",ts:13,tone:!a?"ghost":a==="*"?"bad":bad?"sun":"acc"});
         }
         const br=part("bar","dm",0,115,{w:120,d:46,h:12+diff*20,m:diff>=4?"bad":"sun",grow:1});
         return {B:[...B,br],L:[{id:"mk",x:x0+S.dp*g+34,y:-60,z:26,dy:-26,text:"여기서 1글자 빠짐",tone:"bad"},under(br,`바뀐 아미노산 ${diff} / 6개`,{tone:diff>=4?"bad":"sun"})],V:[[-240,-90,40],[240,170,140]]};
       }},
      {n:"낫 모양 적혈구",k:"직접 해보기",h:"한 글자 변화가 적혈구 모양을 바꿔요",legend:"원리를 보여 주는 그림이에요.",
       b:`<p>헤모글로빈 유전자의 6번째 코돈 <b>GAG</b>가 <b>GUG</b>로 한 글자만 바뀌면, 물 좋아하는 글루탐산이 물 싫어하는 발린으로 바뀌어요.</p>`,
       c:S=>ctl(picks("6번째 코돈","sc",["정상 (GAG · 글루탐산)","변이 (GUG · 발린)"],S.sc))+`<p>${S.sc?"발린이 서로 들러붙어 <b>단단한 막대</b>를 만들어요. 산소가 적을 때 적혈구가 낫 모양으로 휘어 좁은 혈관을 지나기 어려워져요.":"헤모글로빈이 서로 엉기지 않고 잘 녹아 있어요. 적혈구가 말랑하고 둥근 모양을 유지해요."}</p>`,
       r:`사람은 같은 유전자를 부모에게서 하나씩 받아요. 보통 양쪽 모두 바뀐 경우에 증상이 뚜렷하게 나타나요.`,
       scene:S=>{
         const c=S.sc?"GUG":"GAG";
         const ts=[0,1,2].map(i=>({id:"h"+i,x:-240+i*54,y:-24,z:0,w:46,d:46,h:i===1&&S.sc?22:14,top:c[i],ts:21,tone:i===1&&S.sc?"sun":"acc"}));
         const rb=part("cell3Fold","rb",145,0,{w:150,d:130,h:76,form:S.sc?"sickle":"rbc"});
         return {B:[...ts,rb],L:[{id:"aa",x:-163,y:40,z:0,dy:26,text:S.sc?"발린 (물 싫어함)":"글루탐산 (물 좋아함)",tone:S.sc?"sun":"ok"},above(rb,S.sc?"낫 모양으로 휨":"둥근 원반 모양",{tone:S.sc?"bad":"ok"})],W:[{...link(ts[2],rb),flow:go2(1.4,S.sc?"bad":"green",2)}]};
       }},
      {n:"어느 세포인가",k:"직접 해보기",h:"몸 세포의 변이는 나에게만 남아요",legend:"원리를 보여 주는 그림이에요.",
       b:`<p>햇빛 때문에 피부 세포에 변이가 생겨도 아이에게 전해지지 않아요. 다음 세대로 이어지는 것은 <b>생식세포(정자·난자)</b>의 변이뿐이에요.</p>`,
       c:S=>ctl(picks("변이가 생긴 세포","wh",["피부 세포 (체세포)","정자·난자 (생식세포)"],S.wh))+`<p>${S.wh?"생식세포의 변이는 수정란을 거쳐 <b>아기의 모든 세포</b>로 전해질 수 있어요.":"체세포의 변이는 그 사람의 해당 조직에만 남고, 다음 세대로는 넘어가지 않아요."}</p>`,
       scene:S=>{
         const par=part("person","p0",-200,0,{w:54,d:54,h:84,m:"sun"});
         const tag=part("pack","tg",-55,0,{w:72,d:52,h:42,m:S.wh?"bad":"acc",text:S.wh?"생식":"체세포",fs:14});
         const k1=part("person","k1",180,-75,{w:46,d:46,h:68,m:S.wh?"bad":"green"});
         const k2=part("person","k2",180,75,{w:46,d:46,h:68,m:S.wh?"bad":"green"});
         return {B:[par,tag,k1,k2],L:[under(par,"부모 (변이 발생)"),above(tag,S.wh?"다음 세대로 전달":"여기서 멈춤",{tone:S.wh?"bad":"ok"}),under(k2,"다음 세대")],
           W:[{...link(par,tag),flow:go2(1.4,"sun",1)},{...link(tag,k1,{at:75}),tone:S.wh?"road":"cut",flow:S.wh?go2(1.4,"bad",2):null},{...link(tag,k2,{at:75}),tone:S.wh?"road":"cut",flow:S.wh?go2(1.4,"bad",2):null}]};
       }},
      {n:"도움이 되기도",k:"개념",h:"드물게는 살아남는 데 유리해요",legend:"비율은 이해를 돕기 위한 개념 그림이에요.",
       b:`<p>돌연변이가 늘 나쁜 건 아니에요. 대부분은 큰 영향이 없고, 드물게 환경에 <b>유리한 특징</b>을 만들기도 해요.</p><p>어른이 되어서도 우유의 젖당을 소화할 수 있게 스위치가 켜진 변이가 잘 알려진 예예요.</p>`,
       r:`이렇게 생긴 다양한 변이 가운데 환경에 유리한 쪽이 퍼지는 과정은 ‘진화와 유전’ 앱에서 이어서 봐요.`,
       scene:()=>{
         const b1=part("bar","u0",-240,0,{w:68,d:60,h:150,m:"steel",grow:1});
         const b2=part("bar","u1",-90,0,{w:68,d:60,h:52,m:"bad",grow:1});
         const b3=part("bar","u2",60,0,{w:68,d:60,h:18,m:"green",grow:1});
         const gt=part("cell3Gate","lt",240,0,{w:116,d:64,h:58,mode:"on",lbl:"젖당 소화"});
         return {B:[b1,b2,b3,gt],L:[above(b1,"영향 거의 없음",{tone:"mute"}),above(b2,"불리함",{tone:"bad"}),under(b3,"드물게 유리함",{tone:"ok"}),above(gt,"어른 젖당 분해 예",{tone:"sun"})],W:[{...link(b3,gt),flow:go2(1.5,"green",1)}],V:[[-260,0,175],[290,0,0]]};
       }},
      {n:"얼마나 생기나",k:"직접 해보기",h:"나뉠 때마다 아주 조금씩 쌓여요",legend:"복제 오류율 10억분의 1, DNA 60억 글자, 단백질 구간 1.5%로 어림한 계산이에요.",
       b:`<p>교정 덕분에 복제 오류는 약 10억 글자에 1개꼴로 줄어요. 한 번 나눌 때 약 60억 글자를 베끼니 평균 <b>6개쯤</b> 남아요.</p>`,
       c:S=>{ const tot=6*S.div, cod=tot*0.015;
         return ctl(range("세포 분열 횟수","div",S.div,1,50,1,S.div+"번","1번","50번")+picks("세어 볼 구간","cod",["DNA 전체","암호 구간 (1.5%)"],S.cod))+`<p>${S.div}번 나뉘면 전체 DNA에 약 <b>${num(tot)}개</b>, 단백질 암호 구간에는 약 <b>${num1(cod)}개</b>쯤 쌓여요.</p>`; },
       r:`사람 DNA에서 단백질을 직접 적는 구간은 약 1.5%뿐이라, 변이 대부분은 단백질 모양을 안 바꿔요.`,
       scene:S=>{
         const tot=6*S.div, cod=tot*0.015;
         const st=part("cell3Strand","st",-180,0,{w:170,d:48,h:30,kind:"dna",seq:"GATTAC",err:2});
         const b1=part("bar","bt",65,0,{w:74,d:64,h:Math.max(10,Math.min(180,tot*.55)),m:S.cod?"steel":"sun",grow:1});
         const b2=part("bar","bc",215,0,{w:74,d:64,h:Math.max(6,cod*22),m:S.cod?"sun":"acc",grow:1});
         return {B:[st,b1,b2],L:[under(st,`${S.div}번 복제`),above(b1,`전체 약 ${num(tot)}개`,{tone:S.cod?"mute":"sun"}),under(b2,`암호 구간 약 ${num1(cod)}개`,{tone:S.cod?"sun":"mute"})],V:[[215,0,190]]};
       }}
    ]
  };
})();
