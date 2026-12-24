"use strict";
/* ═════════ 2장 무손실 압축 (정보와 압축) ═════════ */

{ // 2장 전용 실물 부품 (3개): 비트 띠(infocode2Tape), 나무 마디(infocode2Node), 흑백 격자판(infocode2Board)
  const inRange=(i,r)=>r!==undefined&&r!==null&&(Array.isArray(r)?i>=r[0]&&i<=r[1]:i===r);

  ART.infocode2Tape=(w,d,h,o)=>{
    const m=mat(o,"navy"), items=Array.isArray(o.bits)?o.bits:String(o.bits??"0101").split("");
    const n=Math.max(1,items.length), pad=6, cw=(w-pad*2)/n;
    const cuts=new Set(o.cuts||[]), hiSet=o.hiSet?new Set(o.hiSet):null, fs=o.fs||Math.min(17,Math.max(9.5,cw*.58));
    let s=cube(0,0,0,w,d,h,m);
    for(let i=0;i<n;i++){
      const x=pad+i*cw, ch=String(items[i]);
      const isErr=inRange(i,o.err), isHi=(hiSet&&hiSet.has(i))||inRange(i,o.hi), isHi2=inRange(i,o.hi2);
      const topFill=isErr?"var(--bad-l)":isHi?"var(--sun-l)":isHi2?"var(--acc-l)":ch==="1"?"#5c82b8":"#3c4d6b";
      const fFill=isErr?"var(--bad)":isHi?"var(--sun)":isHi2?"var(--acc)":ch==="1"?"#2c4166":"#1a253d";
      const tCol=isHi?"#23211d":"#ffffff";
      s+=onT(x+1.2,d*.18,Math.max(2,cw-2.4),d*.64,h,topFill,'class="k"');
      s+=onF(x+1.2,h*.16,Math.max(2,cw-2.4),h*.68,d,fFill,'class="k"');
      if(cw>=10) s+=word(ch,"F",x+cw/2,d,h*.5,fs,tCol,1);
      if(cuts.has(i+1)&&i<n-1){
        s+=line([[x+cw,0,h],[x+cw,d,h],[x+cw,d,0]],"#ffe082",2.6);
      }
    }
    return s;
  };
  SIZE.infocode2Tape=[260,44,40];

  ART.infocode2Node=(w,d,h,o)=>{
    const m=mat(o,"acc"), r=Math.min(w,d)/2-2, x=w/2, y=d/2;
    const darkTxt=m===MAT.sun||m===MAT.white||m===MAT.steel||m===MAT.off||m===MAT.card;
    const tc=darkTxt?"#1c2940":"#ffffff";
    let s=cyl(x,y,0,r,h,m);
    s+=disc(x,y,h,r*.78,"rgba(255,255,255,.22)",NOL);
    const lbl=o.lbl!==undefined?String(o.lbl):"";
    const sub=o.sub!==undefined?String(o.sub):"";
    if(lbl&&sub){
      s+=word(lbl,"S",x,y,h+4,o.fs||Math.min(18,r*.64),tc);
      s+=word(sub,"S",x,y,h-10,Math.max(11,(o.fs||r*.64)*.68),tc,1);
    }else if(lbl){
      s+=word(lbl,"S",x,y,h,o.fs||Math.min(19,r*.68),tc);
    }
    return s;
  };
  SIZE.infocode2Node=[64,64,24];

  ART.infocode2Board=(w,d,h,o)=>{
    const cols=o.cols||8, rows=o.rows||4, pix=String(o.pix||"0".repeat(cols*rows));
    const m=mat(o,"steel"), padX=12, padY=10, cw=(w-padX*2)/cols, cd=(d-padY*2)/rows;
    let s=cube(0,0,0,w,d,h,m);
    s+=onT(padX-3,padY-3,w-padX*2+6,d-padY*2+6,h,"#24304a",'class="k"');
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const idx=r*cols+c, v=pix[idx]||"0", actHi=inRange(idx,o.hi);
        const fill=actHi?"var(--sun)":v==="1"?"#24334d":v==="2"?"var(--acc)":"#faf7f0";
        s+=onT(padX+c*cw+.8,padY+r*cd+.8,cw-1.6,cd-1.6,h,fill,'class="k"');
      }
    }
    if(o.scan===0) s+=line([[padX,padY-5,h],[w-padX,padY-5,h]],"var(--sun-d)",3);
    if(o.scan===1) s+=line([[padX-5,padY,h],[padX-5,d-padY,h]],"var(--sun-d)",3);
    return s;
  };
  SIZE.infocode2Board=[210,120,16];
}

/* ═════════ 레슨 1: 헷갈리지 않는 부호 (PREFIX) ═════════ */
const PREFIX=(()=>{
  const SPLIT=[
    {lbl:"0|1|0|1",cuts:[1,2,3],word:"ABAB",note:"A(0)와 B(1)로 읽었어요."},
    {lbl:"01|01",cuts:[2],word:"CC",note:"C(01) 두 번으로 읽었어요."},
    {lbl:"0|1|01",cuts:[1,2],word:"ABC",note:"A, B 뒤에 C로 읽었어요."},
    {lbl:"01|0|1",cuts:[2,3],word:"CAB",note:"C 뒤에 A, B로 읽었어요."}
  ];
  const CAND=[
    {code:"01",ok:0,why:"A(0)가 01의 앞부분이에요. 0을 읽자마자 멈출지 더 볼지 헷갈려요."},
    {code:"1",ok:0,why:"1이 B(10)의 앞부분이에요. 1 뒤에 0이 오면 B인지 C+A인지 몰라요."},
    {code:"110",ok:1,why:"A(0), B(10), C(110) 가운데 어느 것도 다른 부호의 앞부분이 아니에요!"},
    {code:"101",ok:0,why:"B(10)가 101의 앞부분이에요. 10에서 멈출지 1을 더 읽을지 헷갈려요."}
  ];
  const STREAM="0101100111", DEC_TBL={0:"A",10:"B",110:"C",111:"D"};
  const trace=n=>{
    let cur="", out=[], cuts=[];
    for(let i=0;i<Math.min(n,STREAM.length);i++){
      cur+=STREAM[i];
      if(DEC_TBL[cur]){ out.push(DEC_TBL[cur]); cuts.push(i+1); cur=""; }
    }
    return {cur,out,cuts};
  };
  const KRAFT=[
    {name:"1·2·3·3",lens:[1,2,3,3],codes:["0","10","110","111"]},
    {name:"2·2·2·2",lens:[2,2,2,2],codes:["00","01","10","11"]},
    {name:"1·1·2·3",lens:[1,1,2,3],codes:null},
    {name:"1·2·2·2",lens:[1,2,2,2],codes:null}
  ];
  const kSum=lens=>lens.reduce((s,l)=>s+Math.pow(2,-l),0);
  const edge=(a,b,tone="solid")=>({p:[[a.x+a.w/2,a.y+a.d/2,a.z+a.h/2],[b.x+b.w/2,b.y+b.d/2,b.z+b.h/2]],tone});

  return {
    id:"prefix-code",title:"헷갈리지 않는 부호",sub:"글자마다 길이를 다르게 주되, 이어 붙여도 딱 한 가지로 읽히게 해요.",
    legend:SIM,key:"가변 길이 부호 접두어 부호 prefix code 이진 트리 모스 부호 크래프트 부등식",
    init:()=>({step:0,sp:0,cd:0,tr:0,ms:0,dn:0,kr:0}),
    enter:S=>{ if(S.step===5) S.dn=0; },
    acts:{
      read1:S=>{ if(S.dn<STREAM.length) S.dn++; else S.dn=0; },
      readAll:S=>{ S.dn=STREAM.length; },
      resetRead:S=>{ S.dn=0; }
    },
    goals:[["자주 나오는 글자는 짧게",0],["앞부분이 겹치면 헷갈려요",2],["잎에만 글자를 두는 나무",3],["구분 없이 이어서 해독하기",5],["짧은 부호의 총합 예산",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고정 2비트","16비트",0],["길이를 다르게","12비트",1]];
      if(s===1) return [["비트 줄","0101",0],["읽은 결과",SPLIT[S.sp].word,1]];
      if(s===2) return [["고른 C 부호",CAND[S.cd].code,0],["판정",CAND[S.cd].ok?"헷갈리지 않아요":"앞부분이 겹쳐요",1]];
      if(s===3) return [["부호 종류",S.tr?"접두어 부호":"겹치는 부호",1],["글자 위치",S.tr?"모두 잎에만":"가지 중간에 낌",0]];
      if(s===4) return [["부호","·−·",0],["읽는 가짓수",S.ms?"1가지 (R)":"여러 가지",1]];
      if(s===5){ const t=trace(S.dn); return [["읽은 비트",`${S.dn} / ${STREAM.length}`,0],["해독한 글",t.out.join("")||"–",1]]; }
      const sum=kSum(KRAFT[S.kr].lens);
      return [["쓴 나무 넓이",Math.round(sum*100)+"%",1],["가능 여부",sum<=1?"만들 수 있어요":"100% 초과 (불가능)",1]];
    },
    steps:[
      {n:"짧게 주기",k:"개념",h:"자주 나오는 글자는 짧게 적어요",legend:EX,
       b:`<p>자주 쓰는 물건을 책상 앞에 두듯, 자주 나오는 글자에 짧은 비트를 주면 전체가 짧아져요. 이걸 <b>가변 길이 부호</b>라고 해요.</p><p>글자 8개 ‘AAAAABBC’는 2비트씩 적으면 16비트지만, A를 1비트(0)로 줄이면 12비트면 충분해요.</p>`,
       r:`짧게 줄이는 것만으로는 부족해요. 띄어쓰기 없이 이어 붙여도 원래 글자로 정확히 돌아와야 해요.`,
       scene:()=>{
         const t1=part("infocode2Tape","t1",-40,-95,{w:310,d:40,h:34,bits:"0000000000010110",cuts:[2,4,6,8,10,12,14]});
         const t2=part("infocode2Tape","t2",-80,65,{w:235,d:40,h:34,bits:"000001010110",cuts:[1,2,3,4,5,7,9],hi:[0,4]});
         const b1=part("bar","b1",235,-85,{w:54,d:48,h:128,m:"steel",grow:1});
         const b2=part("bar","b2",235,65,{w:54,d:48,h:96,m:"acc",grow:1});
         return {B:[t1,t2,b1,b2],L:[above(t1,"고정 2비트 (16비트)",{tone:"mute"}),above(t2,"가변 길이 (12비트)",{tone:"sun"}),above(b1,"16비트",{tone:"mute"}),above(b2,"12비트",{tone:"ok"})]};
       }},
      {n:"끊어 읽기",k:"직접 해보기",h:"띄어쓰기 없이 어디서 끊을까요?",
       b:`<p>A=0, B=1, C=01일 때 <b>0101</b>을 받았어요. 끊어 읽기를 골라 보세요.</p>`,
       c:S=>ctl(picks("어디서 끊을까요?","sp",SPLIT.map(x=>x.lbl),S.sp))+`<p>결과는 <b>${SPLIT[S.sp].word}</b>! ${SPLIT[S.sp].note} 같은 비트가 네 뜻으로 읽혀요.</p>`,
       r:`컴퓨터는 0과 1 사이에 공백을 안 넣어요. 딱 한 가지로만 끊어져야 무손실이에요.`,
       scene:S=>{
         const sp=SPLIT[S.sp], tp=part("infocode2Tape","tp",-150,0,{w:220,d:46,h:42,bits:"0101",cuts:sp.cuts,hi:[0,3]});
         const d=part("doc","out",170,0,{w:76,d:28,h:90,m:"bad"});
         return {B:[tp,d],L:[under(tp,"받은 비트 0101"),above(tp,sp.lbl,{tone:"sun"}),above(d,`${sp.word}?`,{tone:"bad"}),under(d,"뜻이 여러 개")],W:[{...link(tp,d),arrow:1,flow:go2(1.4,"bad",2)}]};
       }},
      {n:"앞부분 금지",k:"직접 해보기",h:"다른 부호의 앞부분이면 안 돼요",
       b:`<p>A=<b>0</b>, B=<b>10</b>은 이미 정했어요. 어느 부호도 다른 부호의 앞부분이 되지 않는 <b>접두어 부호</b>를 만들어 봐요.</p>`,
       c:S=>ctl(picks("C에 줄 부호는?","cd",CAND.map(x=>x.code),S.cd))+`<p><b>${CAND[S.cd].ok?"통과!":"충돌!"}</b> ${CAND[S.cd].why}</p>`,
       scene:S=>{
         const c=CAND[S.cd], a=part("infocode2Tape","ca",-210,-125,{w:120,d:38,h:34,bits:"0",hi2:[0,0]});
         const b=part("infocode2Tape","cb",-210,0,{w:140,d:38,h:34,bits:"10",hi2:[0,1]});
         const cc=part("infocode2Tape","cc",-210,125,{w:160,d:38,h:34,bits:c.code,err:c.ok?null:[0,c.code.length-1],hi:c.ok?[0,c.code.length-1]:null});
         const chk=part("safe","chk",150,0,{w:84,d:70,h:84,m:c.ok?"green":"bad",icon:c.ok?"check":"x"});
         return {B:[a,b,cc,chk],L:[above(a,"A = 0",{tone:"mute"}),above(b,"B = 10",{tone:"mute"}),under(cc,`C = ${c.code}`,{tone:c.ok?"ok":"bad"}),above(chk,c.ok?"겹침 없음":"앞부분 겹침",{tone:c.ok?"ok":"bad"})],
           W:[link(a,chk,{at:-40}),link(b,chk,{at:-40}),{...link(cc,chk,{at:-40}),tone:c.ok?"road":"cut",flow:c.ok?go2(1.4,"green",1):null}]};
       }},
      {n:"부호 나무",k:"직접 해보기",h:"나무로 그리면 잎에만 글자가 있어요",
       b:`<p>왼쪽 길을 <b>0</b>, 오른쪽 길을 <b>1</b>로 두면 부호가 나무가 돼요. 두 나무의 차이를 비교해 보세요.</p>`,
       c:S=>ctl(picks("나무 고르기","tr",["겹치는 부호 (A=0, B=01)","접두어 부호 (A=0, B=10, C=11)"],S.tr))+`<p>${S.tr?"A, B, C가 모두 <b>끝점(잎)</b>에만 있어요. 잎에 닿으면 고민 없이 바로 멈추면 돼요.":"A가 가지 중간(0)에 걸려 있어요. 0을 읽었을 때 A로 끝낼지 B(01)로 내려갈지 알 수 없어요."}</p>`,
       scene:S=>{
         const r=part("infocode2Node","r",0,-120,{z:130,lbl:"시작",m:"steel",fs:14});
         if(!S.tr){
           const nA=part("infocode2Node","n0",-130,0,{z:65,lbl:"A",sub:"0",m:"bad"});
           const nB=part("infocode2Node","n01",-50,120,{z:0,lbl:"B",sub:"01",m:"sun"});
           const n1=part("infocode2Node","n1",140,0,{z:65,lbl:"빈칸",sub:"1",m:"off",fs:12});
           return {B:[r,nA,nB,n1],W:[edge(r,nA,"bad"),edge(nA,nB,"bad"),edge(r,n1,"mute")],
             L:[above(r,"뿌리",{tone:"mute"}),above(nA,"가지 중간에 A!",{tone:"bad"}),under(nB,"A 아래에 B(01)",{tone:"sun"})]};
         }
         const nA=part("infocode2Node","n0",-150,20,{z:55,lbl:"A",sub:"0",m:"green"});
         const n1=part("infocode2Node","n1",120,-10,{z:65,lbl:"1",m:"steel"});
         const nB=part("infocode2Node","n10",20,120,{z:0,lbl:"B",sub:"10",m:"acc"});
         const nC=part("infocode2Node","n11",220,110,{z:0,lbl:"C",sub:"11",m:"sun"});
         return {B:[r,nA,n1,nB,nC],W:[edge(r,nA,"acc"),edge(r,n1,"solid"),edge(n1,nB,"acc"),edge(n1,nC,"sun")],
           L:[above(r,"뿌리",{tone:"mute"}),under(nA,"잎: A(0)",{tone:"ok"}),under(nB,"잎: B(10)"),under(nC,"잎: C(11)",{tone:"sun"})]};
       }},
      {n:"모스 부호",k:"직접 해보기",h:"모스 부호는 왜 쉬는 칸이 필요할까요?",legend:EX,
       b:`<p>모스 부호는 E=<b>·</b>, T=<b>−</b>, A=<b>·−</b>, R=<b>·−·</b>처럼 자주 쓰는 글자가 짧지만 접두어 부호는 아니에요.</p>`,
       c:S=>ctl(picks("신호 보내기","ms",["쉬는 칸 없음","쉬는 칸 넣기"],S.ms))+`<p>${S.ms?"글자마다 <b>쉬는 칸</b>(3번째 기호)을 넣어 R 하나로 읽혀요. 대신 시간이 더 들어요.":"E(·)가 A·R의 앞부분이라 ·−·가 ETE, AE, EN, R 중 무엇인지 몰라요."}</p>`,
       r:`컴퓨터는 0과 1 두 기호만 쓰므로, 쉬는 칸 대신 접두어 부호로 경계를 없애요.`,
       scene:S=>{
         const tp=part("infocode2Tape","morse",-150,0,{w:S.ms?260:170,d:44,h:40,bits:S.ms?["·","−","·","쉼","·"]:["·","−","·"],cuts:S.ms?[3,4]:[],hi:S.ms?[0,2]:null,err:S.ms?null:[0,2]});
         const rec=part("hub","tel",160,0,{w:104,d:90,h:38,m:S.ms?"green":"bad",icon:"bolt"});
         return {B:[tp,rec],L:[under(tp,S.ms?"쉬는 칸으로 구분":"붙여서 보낸 ·−·"),above(rec,S.ms?"R + E (정확함)":"ETE? AE? R?",{tone:S.ms?"ok":"bad"})],W:[{...link(tp,rec),arrow:1,flow:go2(1.5,S.ms?"green":"bad",2)}]};
       }},
      {n:"바로 해독",k:"직접 해보기",h:"이어 붙인 비트를 나무로 바로 읽어요",
       b:`<p>A=0, B=10, C=110, D=111이에요. 받은 줄 <b>0101100111</b>을 한 비트씩 따라가며 글자를 꺼내 보세요.</p>`,
       c:S=>{ const t=trace(S.dn); return ctl(act("read1",S.dn<STREAM.length?"한 비트 읽기":"처음부터")+act("readAll","끝까지 읽기",1))+`<p>${!S.dn?"단추를 눌러 첫 비트 0부터 읽어 보세요.":t.cur?`지금 <b>${t.cur}</b> 위치에 있어요. 잎이 아니니 비트를 하나 더 읽어요.`:`잎에 닿아 <b>${t.out.at(-1)}</b>를 꺼내고 뿌리로 돌아왔어요! 지금까지: <b>${t.out.join("")}</b>`}</p>`; },
       scene:S=>{
         const t=trace(S.dn), c=t.cur;
         const r=part("infocode2Node","dr",-80,-130,{z:125,lbl:"시작",m:c===""?"sun":"steel",fs:13});
         const nA=part("infocode2Node","d0",-210,-15,{z:60,lbl:"A",sub:"0",m:S.dn&&t.out.at(-1)==="A"&&!c?"green":"acc"});
         const n1=part("infocode2Node","d1",40,-25,{z:65,lbl:"1",m:c==="1"?"sun":"steel"});
         const nB=part("infocode2Node","d10",-50,85,{z:0,lbl:"B",sub:"10",m:S.dn&&t.out.at(-1)==="B"&&!c?"green":"acc"});
         const n11=part("infocode2Node","d11",135,70,{z:35,lbl:"11",m:c==="11"?"sun":"steel"});
         const nC=part("infocode2Node","d110",80,170,{z:0,lbl:"C",sub:"110",m:S.dn&&t.out.at(-1)==="C"&&!c?"green":"acc",w:56,d:56});
         const nD=part("infocode2Node","d111",210,160,{z:0,lbl:"D",sub:"111",m:S.dn&&t.out.at(-1)==="D"&&!c?"green":"acc",w:56,d:56});
         const tp=part("infocode2Tape","stm",210,-115,{w:220,d:36,h:32,bits:STREAM,cuts:t.cuts,hi:S.dn?[S.dn-1,S.dn-1]:null,hi2:S.dn>1?[0,S.dn-2]:null});
         return {B:[r,nA,n1,nB,n11,nC,nD,tp],W:[edge(r,nA),edge(r,n1),edge(n1,nB),edge(n1,n11),edge(n11,nC),edge(n11,nD)],
           L:[above(tp,`결과: ${t.out.join("")||"대기 중"}`,{tone:t.out.length===5?"ok":"sun"}),under(nA,"0",{tone:"mute"}),under(nC,"110",{tone:"mute"}),under(nD,"111",{tone:"mute"})]};
       }},
      {n:"길이 예산",k:"직접 해보기",h:"짧은 부호가 많으면 자리가 모자라요",
       b:`<p>1비트는 <b>50%</b>, 2비트는 <b>25%</b>, 3비트는 <b>12.5%</b>를 써요. 합이 100% 이하여야 해요.</p>`,
       c:S=>{ const k=KRAFT[S.kr], sum=kSum(k.lens), p=Math.round(sum*1000)/10; return ctl(picks("길이 조합","kr",KRAFT.map(x=>x.name),S.kr))+`<p>합계 <b>${p}%</b>. ${sum<=1?`접두어 부호(${k.codes.join(", ")}) 가능!`:"100% 초과로 꼭 겹쳐요."}</p>`; },
       r:`크래프트 부등식이에요. 짧은 부호를 여럿 쓰면 다른 잎이 사라져요.`,
       scene:S=>{
         const k=KRAFT[S.kr], shares=k.lens.map(l=>Math.pow(2,-l)), sum=shares.reduce((a,b)=>a+b,0);
         const B=shares.map((v,i)=>part("bar","kb"+i,-210+i*105,0,{w:64,d:58,h:Math.max(8,v*220),m:sum>1?"bad":["acc","sun","green","violet"][i],grow:1}));
         const tot=part("bar","ktot",230,0,{w:74,d:62,h:Math.min(240,sum*160),m:sum>1?"bad":"green",grow:1});
         return {B:[...B,tot],L:[...B.map((b,i)=>above(b,`${"ABCD"[i]} ${Math.round(shares[i]*1000)/10}%`,{tone:"mute"})),above(tot,`합계 ${Math.round(sum*1000)/10}%`,{tone:sum>1?"bad":"ok"}),under(tot,"한도 100%")],V:[[230,0,220]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 허프만 부호 직접 만들기 (HUFFMAN) ═════════ */
const HUFFMAN=(()=>{
  const WORD="ABRACADABRA";
  const FREQ=[["A",5],["B",2],["R",2],["C",1],["D",1]];
  const CODES={A:"0",C:"100",D:"101",B:"110",R:"111"};
  const ENC=WORD.split("").map(c=>CODES[c]).join(""); // 23비트
  // 실제 허프만 나무 평균 길이와 엔트로피 계산
  const calcStats=str=>{
    const cnt={}; for(const c of str) cnt[c]=(cnt[c]||0)+1;
    const n=str.length, entries=Object.entries(cnt);
    let H=0; for(const [,v] of entries){ const p=v/n; H-=p*Math.log2(p); }
    const fix=Math.max(1,Math.ceil(Math.log2(entries.length)));
    if(entries.length===1) return {n,H,hufAvg:1,hufBits:n,fix,fixBits:n};
    let q=entries.map(([k,w])=>({k,w,l:null,r:null}));
    while(q.length>1){ q.sort((a,b)=>a.w-b.w); const a=q.shift(), b=q.shift(); q.push({k:null,w:a.w+b.w,l:a,r:b}); }
    let hufBits=0;
    const walk=(nd,d)=>{ if(nd.k!==null) hufBits+=nd.w*d; else{ walk(nd.l,d+1); walk(nd.r,d+1); } };
    walk(q[0],0);
    return {n,H,hufAvg:hufBits/n,hufBits,fix,fixBits:n*fix};
  };
  const SAMPLES=[
    {name:"ABRACADABRA",s:"ABRACADABRA",note:"엔트로피 바닥과 불과 0.05비트 차이예요."},
    {name:"ABCDABCD",s:"ABCDABCD",note:"네 글자가 1/4씩이라 엔트로피와 딱 같아요."},
    {name:"AAAAABBC",s:"AAAAABBC",note:"A가 많아 고정 2비트보다 크게 줄었어요."},
    {name:"AAAAAAAAB",s:"AAAAAAAAB",note:"한 글자에 최소 1비트는 써야 해서 틈이 남아요."}
  ];
  const MERGE_MSG=[
    "다섯 글자가 모두 흩어져 있어요. 빈도가 가장 작은 둘을 찾아 묶어 보세요.",
    "1단계: 가장 작은 C(1)와 D(1)를 묶어 CD(2)를 만들었어요.",
    "2단계: 남은 {5, 2, 2, 2} 중 B(2)와 R(2)를 묶어 BR(4)를 만들었어요.",
    "3단계: 남은 {5, 2, 4} 중 작은 둘 CD(2)와 BR(4)를 묶어 6을 만들었어요.",
    "4단계: 마지막 A(5)와 6을 묶어 뿌리(11)가 완성됐어요!"
  ];
  const edge=(a,b,tone="solid")=>({p:[[a.x+a.w/2,a.y+a.d/2,a.z+a.h/2],[b.x+b.w/2,b.y+b.d/2,b.z+b.h/2]],tone});
  // 완성 나무 좌표
  const fullTree=(hiPath="")=>{
    const p=k=>hiPath&&k.length<=hiPath.length&&hiPath.startsWith(k);
    const root=part("infocode2Node","hr",0,-150,{z:170,lbl:"11",m:hiPath?"sun":"steel"});
    const nA=part("infocode2Node","hA",-195,-45,{z:105,lbl:"A",sub:"5",m:hiPath==="0"?"sun":"acc"});
    const n6=part("infocode2Node","h6",125,-45,{z:105,lbl:"6",m:p("1")?"sun":"steel"});
    const nCD=part("infocode2Node","hCD",15,50,{z:50,lbl:"2",m:p("10")?"sun":"steel"});
    const nBR=part("infocode2Node","hBR",235,45,{z:50,lbl:"4",m:p("11")?"sun":"steel"});
    const nC=part("infocode2Node","hC",-55,145,{z:0,lbl:"C",sub:"1",w:56,d:56,m:hiPath==="100"?"sun":"violet"});
    const nD=part("infocode2Node","hD",85,145,{z:0,lbl:"D",sub:"1",w:56,d:56,m:hiPath==="101"?"sun":"violet"});
    const nB=part("infocode2Node","hB",175,140,{z:0,lbl:"B",sub:"2",w:56,d:56,m:hiPath==="110"?"sun":"green"});
    const nR=part("infocode2Node","hR",295,140,{z:0,lbl:"R",sub:"2",w:56,d:56,m:hiPath==="111"?"sun":"green"});
    const W=[
      edge(root,nA,hiPath==="0"?"sun":"solid"),
      edge(root,n6,p("1")?"sun":"solid"),
      edge(n6,nCD,p("10")?"sun":"solid"),
      edge(n6,nBR,p("11")?"sun":"solid"),
      edge(nCD,nC,hiPath==="100"?"sun":"solid"),
      edge(nCD,nD,hiPath==="101"?"sun":"solid"),
      edge(nBR,nB,hiPath==="110"?"sun":"solid"),
      edge(nBR,nR,hiPath==="111"?"sun":"solid")
    ];
    return {nodes:{root,nA,n6,nCD,nBR,nC,nD,nB,nR},B:[root,nA,n6,nCD,nBR,nC,nD,nB,nR],W};
  };
  const DOC_LEN=[11,100,1000], TBL_BITS=60;

  return {
    id:"huffman",title:"허프만 부호 직접 만들기",sub:"자주 나오는 글자엔 짧은 부호, 드문 글자엔 긴 부호를 나무로 만들어요.",
    legend:SIM,key:"허프만 부호 huffman 빈도 트리 엔트로피 무손실 압축",
    init:()=>({step:0,pick:0,mg:0,ch:0,cmp:2,smp:0,hdr:1,dlen:0}),
    enter:S=>{ if(S.step===1) S.mg=0; },
    acts:{
      mergeNext:S=>{ S.mg=S.mg<4?S.mg+1:0; },
      mergeReset:S=>{ S.mg=0; }
    },
    goals:[["글자 빈도 세기",0],["가장 작은 둘을 묶어 나무 만들기",1],["왼쪽 0·오른쪽 1로 부호 읽기",3],["압축 전후 비트 수 비교",4],["엔트로피 한계와 견주기",5],["풀 때 필요한 부호 표",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const k=S.pick?FREQ[S.pick-1]:null; return [["글자 수","11글자",0],[k?`${k[0]} 빈도`:"글자 종류",k?`${k[1]}번`:"5종류",1]]; }
      if(s===1) return [["묶은 횟수",`${S.mg} / 4번`,1],["남은 묶음",`${5-S.mg}개`,0]];
      if(s===2) return [["가장 짧은 부호","A (1비트)",1],["가장 긴 부호","C·D·B·R (3비트)",0]];
      if(s===3){ const l=FREQ[S.ch][0]; return [["고른 글자",l,0],["허프만 부호",`${CODES[l]} (${CODES[l].length}비트)`,1]]; }
      if(s===4){ const bits=[88,33,23][S.cmp]; return [["전체 비트",bits+"비트",1],["글자당 평균",(bits/11).toFixed(2)+"비트",0]]; }
      if(s===5){ const st=calcStats(SAMPLES[S.smp].s); return [["허프만 평균",st.hufAvg.toFixed(2)+"비트",1],["엔트로피 한계",st.H.toFixed(2)+"비트",0]]; }
      const n=DOC_LEN[S.dlen], body=Math.round(n*23/11), tot=body+(S.hdr?TBL_BITS:0);
      return [["본문 + 표",S.hdr?`${body}+${TBL_BITS}=${tot}비트`:`${body}비트 (표 없음)`,1],["고정 3비트",`${n*3}비트`,0]];
    },
    steps:[
      {n:"빈도 세기",k:"직접 해보기",h:"ABRACADABRA의 글자를 세어 봐요",
       b:`<p>압축의 첫걸음은 어떤 글자가 몇 번 나오는지 세는 거예요. 글자를 눌러 어느 자리에 나오는지 확인해 보세요.</p>`,
       c:S=>{ const k=S.pick?FREQ[S.pick-1]:null; return ctl(picks("글자 고르기","pick",["전체",...FREQ.map(f=>`${f[0]}(${f[1]})`)],S.pick))+`<p>${k?`<b>${k[0]}</b>는 11글자 가운데 <b>${k[1]}번</b> 나와요.${k[1]===5?" 절반 가까이 차지하니 가장 짧은 부호를 줘야 해요.":" 자주 안 나오니 조금 길어도 괜찮아요."}`:"A가 5번으로 가장 많고, C와 D는 1번씩뿐이에요."}</p>`; },
       scene:S=>{
         const ch=S.pick?FREQ[S.pick-1][0]:null;
         const hiIdxs=[]; if(ch) WORD.split("").forEach((c,i)=>{ if(c===ch) hiIdxs.push(i); });
         const B=FREQ.map(([c,v],i)=>part("bar","f"+i,-200+i*100,65,{w:62,d:54,h:v*28,m:ch===c?"sun":i===0?"acc":"navy",grow:1}));
         const tp=part("infocode2Tape","w0",0,-125,{w:330,d:40,h:36,bits:WORD,hiSet:hiIdxs});
         return {B:[tp,...B],L:[above(tp,"ABRACADABRA (11글자)",{tone:"mute"}),...B.map((b,i)=>above(b,`${FREQ[i][0]}: ${FREQ[i][1]}번`,{tone:ch===FREQ[i][0]?"sun":"mute"}))]};
       }},
      {n:"작은 둘 묶기",k:"직접 해보기",h:"가장 적은 두 묶음부터 합쳐요",
       b:`<p><b>허프만 부호</b> 규칙은 하나예요. 빈도가 <b>가장 작은 둘</b>을 골라 한 묶음으로 합치는 일을 하나가 남을 때까지 반복해요.</p>`,
       c:S=>ctl(act("mergeNext",S.mg<4?`작은 둘 묶기 (${S.mg+1}/4)`:"처음부터 다시")+act("mergeReset","처음으로",1))+`<p>${MERGE_MSG[S.mg]}</p>`,
       scene:S=>{
         const m=S.mg;
         const nA=part("infocode2Node","hA",-220,m>=4?-35:40,{z:m>=4?105:0,lbl:"A",sub:"5",m:"acc"});
         const nB=part("infocode2Node","hB",m>=2?165:-110,m>=2?135:40,{z:0,lbl:"B",sub:"2",w:58,d:58,m:m===1?"sun":"green"});
         const nR=part("infocode2Node","hR",m>=2?285:0,m>=2?135:40,{z:0,lbl:"R",sub:"2",w:58,d:58,m:m===1?"sun":"green"});
         const nC=part("infocode2Node","hC",m>=1?-55:110,m>=1?135:40,{z:0,lbl:"C",sub:"1",w:56,d:56,m:m===0?"sun":"violet"});
         const nD=part("infocode2Node","hD",m>=1?75:220,m>=1?135:40,{z:0,lbl:"D",sub:"1",w:56,d:56,m:m===0?"sun":"violet"});
         const B=[nA,nB,nR,nC,nD], W=[], L=[];
         if(m>=1){ const nCD=part("infocode2Node","hCD",10,45,{z:52,lbl:"2",m:m===1||m===2?"sun":"steel"}); B.push(nCD); W.push(edge(nCD,nC),edge(nCD,nD)); L.push(above(nCD,"C+D = 2",{tone:m===1?"sun":"mute"})); }
         if(m>=2){ const nBR=part("infocode2Node","hBR",225,45,{z:52,lbl:"4",m:m===2?"sun":"steel"}); B.push(nBR); W.push(edge(nBR,nB),edge(nBR,nR)); L.push(above(nBR,"B+R = 4",{tone:m===2?"sun":"mute"})); }
         if(m>=3){ const n6=part("infocode2Node","h6",120,-45,{z:105,lbl:"6",m:m===3?"sun":"steel"}); B.push(n6); W.push(edge(n6,B[5]),edge(n6,B[6])); L.push(above(n6,"2+4 = 6",{tone:m===3?"sun":"mute"})); }
         if(m>=4){ const rt=part("infocode2Node","hr",-10,-145,{z:168,lbl:"11",m:"sun"}); B.push(rt); W.push(edge(rt,nA),edge(rt,B[7])); L.push(above(rt,"뿌리 11 완성!",{tone:"ok"})); }
         if(m===0) L.push(above(nC,"가장 작음",{tone:"sun"}),above(nD,"가장 작음",{tone:"sun"}));
         return {B,W,L,V:[[-220,-150,180],[290,150,0]]};
       }},
      {n:"나무 완성",k:"개념",h:"드문 글자일수록 뿌리에서 멀어져요",
       b:`<p>C와 D는 맨 처음 묶여서 계속 아래로 밀려 <b>3층</b>까지 내려갔어요. A는 마지막에 묶여서 바로 아래 <b>1층</b>에 남았어요.</p><p>덕분에 자주 나오는 글자는 자연스럽게 짧은 길을 얻어요.</p>`,
       r:`빈도가 같은 묶음이 여럿이면 어느 둘을 먼저 묶어도 되며, 부호 모양은 달라도 전체 비트 수는 똑같이 최소예요.`,
       scene:()=>{
         const t=fullTree("");
         return {B:t.B,W:t.W,L:[above(t.nodes.root,"뿌리 (11)",{tone:"mute"}),above(t.nodes.nA,"깊이 1 (1비트)",{tone:"ok"}),under(t.nodes.nC,"깊이 3 (3비트)",{tone:"mute"}),under(t.nodes.nR,"깊이 3 (3비트)",{tone:"mute"})]};
       }},
      {n:"부호 읽기",k:"직접 해보기",h:"왼쪽은 0, 오른쪽은 1을 따라 읽어요",
       b:`<p>뿌리에서 갈림길마다 왼쪽으로 가면 <b>0</b>, 오른쪽으로 가면 <b>1</b>을 적어요. 글자를 골라 길을 따라가 보세요.</p>`,
       c:S=>{ const [l,cnt]=FREQ[S.ch], cd=CODES[l]; return ctl(picks("글자 고르기","ch",FREQ.map(f=>f[0]),S.ch))+`<p><b>${l}</b>의 부호는 <b>${cd}</b> (${cd.length}비트)예요. ${cnt}번 나오니 모두 ${cnt*cd.length}비트를 써요.</p>`; },
       scene:S=>{
         const l=FREQ[S.ch][0], cd=CODES[l], t=fullTree(cd);
         const tp=part("infocode2Tape","code",-210,120,{w:Math.max(96,cd.length*56),d:40,h:36,bits:cd,hi:[0,cd.length-1]});
         return {B:[...t.B,tp],W:t.W,L:[above(t.nodes.root,"왼쪽 0 · 오른쪽 1",{tone:"mute"}),above(tp,`${l} → ${cd}`,{tone:"sun"})]};
       }},
      {n:"비트 비교",k:"직접 해보기",h:"압축 전후 비트 수를 직접 세어 봐요",
       b:`<p>ABRACADABRA(11글자)를 세 가지 방법으로 적었을 때 비트 띠가 얼마나 짧아지는지 비교해 보세요.</p>`,
       c:S=>ctl(picks("부호 방식","cmp",["ASCII (8비트)","고정 3비트","허프만 부호"],S.cmp))+`<p>${[
         "글자마다 8비트씩 써서 11 × 8 = <b>88비트</b>예요.",
         "5종류 글자라 3비트면 구분해요. 11 × 3 = <b>33비트</b>예요.",
         "5×1 + 2×3 + 2×3 + 1×3 + 1×3 = <b>23비트</b>예요. 고정 3비트보다 10비트 줄었어요!"
       ][S.cmp]}</p>`,
       scene:S=>{
         const bits=[88,33,23][S.cmp];
         const w=S.cmp===0?380:S.cmp===1?240:185;
         const tp=part("infocode2Tape","cmpT",-40,-105,{w,d:40,h:36,bits:S.cmp===2?ENC:S.cmp===1?"000001010000011000100000":"01000001010000100101001001000001",hi:S.cmp===2?[0,22]:null});
         const B=[88,33,23].map((v,i)=>part("bar","cb"+i,-170+i*170,70,{w:72,d:60,h:v*1.8,m:i===S.cmp?"sun":i===2?"acc":"steel",grow:1}));
         return {B:[tp,...B],L:[above(tp,`${["ASCII","고정 3비트","허프만"][S.cmp]}: ${bits}비트`,{tone:"sun"}),...B.map((b,i)=>above(b,`${["ASCII","고정 3","허프만"][i]} ${[88,33,23][i]}b`,{tone:i===S.cmp?"sun":"mute"}))],V:[[0,70,185]]};
       }},
      {n:"한계와 비교",k:"직접 해보기",h:"엔트로피 한계에 얼마나 가까울까요?",
       b:`<p><b>엔트로피</b>는 이론상 바닥이에요. 낱말마다 허프만 평균과 견줘 보세요.</p>`,
       c:S=>{ const sp=SAMPLES[S.smp], st=calcStats(sp.s); return ctl(picks("낱말","smp",SAMPLES.map(x=>x.name),S.smp))+`<p>허프만 <b>${st.hufAvg.toFixed(2)}b</b> · 바닥 <b>${st.H.toFixed(2)}b</b>. ${sp.note}</p>`; },
       r:`한 글자씩은 1비트보다 작게 못 쪼개요. 묶어 쓰거나 산술 부호로 틈을 줄여요.`,
       scene:S=>{
         const st=calcStats(SAMPLES[S.smp].s), vals=[st.fix,st.hufAvg,st.H], names=["고정 길이","허프만 평균","엔트로피 바닥"];
         const B=vals.map((v,i)=>part("bar","eb"+i,-180+i*180,20,{w:78,d:64,h:Math.max(8,v*60),m:["steel","sun","acc"][i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${names[i]} ${vals[i].toFixed(2)}b`,{tone:i===1?"sun":i===2?"ok":"mute"})),V:[[0,20,210]]};
       }},
      {n:"표도 함께",k:"직접 해보기",h:"풀 때는 부호 표가 꼭 필요해요",
       b:`<p>받는 쪽은 <b>0이 A인지 B인지</b> 몰라서, 부호 표(머리말 약 60비트)를 함께 보내야 해요. 글이 짧을 때와 길 때를 비교해 보세요.</p>`,
       c:S=>{ const n=DOC_LEN[S.dlen], body=Math.round(n*23/11), tot=body+TBL_BITS; return ctl(picks("부호 표","hdr",["표 안 보냄","표 함께 보냄"],S.hdr)+GAP+picks("글 길이","dlen",DOC_LEN.map(x=>x+"글자"),S.dlen))+`<p>${!S.hdr?"부호 표가 없으면 받는 컴퓨터가 <b>원래 글자로 풀 수 없어요.</b>":tot>n*3?`본문 ${body} + 표 ${TBL_BITS} = <b>${tot}비트</b>. 글이 너무 짧아 표 값 때문에 고정 3비트(${n*3}비트)보다 커졌어요.`:`본문 ${body} + 표 ${TBL_BITS} = <b>${tot}비트</b>. 글이 길어지니 표 비중이 작아져 고정(${n*3}비트)보다 훨씬 작아요.`}</p>`; },
       scene:S=>{
         const n=DOC_LEN[S.dlen], body=Math.round(n*23/11), hd=part("doc","hdr",-230,-60,{w:52,d:22,h:64,m:S.hdr?"sun":"off",st:S.hdr?"ok":"off"});
         const bd=part("infocode2Tape","bd",-80,45,{w:150+S.dlen*55,d:38,h:34,bits:S.dlen===0?ENC:"01101110100010101101110".slice(0,12+S.dlen*4)});
         const rx=part("laptop","rx",235,0,{w:104,d:78,h:78,ui:S.hdr?"web":"err"});
         return {B:[hd,bd,rx],L:[above(hd,S.hdr?"부호 표 60b":"표 빠짐!",{tone:S.hdr?"sun":"bad"}),under(bd,`본문 ${body}비트`),above(rx,S.hdr?"정확히 풀었어요":"표가 없어 못 풀어요",{tone:S.hdr?"ok":"bad"})],
           W:[{...link(bd,rx),arrow:1,flow:go2(1.5,S.hdr?"green":"bad",2)},...(S.hdr?[{...link(hd,rx,{at:60}),flow:go2(1.8,"sun",1)}]:[])]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 줄 길이 부호 (RLE) ═════════ */
const RLE=(()=>{
  const rleRuns=s=>{ const out=[]; for(let i=0;i<s.length;){ let j=i; while(j<s.length&&s[j]===s[i]) j++; out.push({ch:s[i],n:j-i,i,end:j-1}); i=j; } return out; };
  const TEXTS=["AAAABBBCC","WWWWWWBBBB","OOOOOXXOOO"];
  // 8x4 흑백 아이콘 (32칸)
  const ICONS=[
    {name:"빈 종이",pix:"0".repeat(32)},
    {name:"십자 모양",pix:"00011000111111110001100000011000"},
    {name:"얼굴 아이콘",pix:"00111100010110100111111000111100"},
    {name:"체스판 무늬",pix:"10101010010101011010101001010101"}
  ];
  const BLOW=[
    {name:"긴 반복",s:"AAAAAAAABBBB",note:"같은 글자가 길게 이어져 12바이트가 4바이트로 67% 줄었어요."},
    {name:"짧은 반복",s:"AABBCCDD",note:"2개씩만 반복되면 ‘개수+글자’도 2바이트라 본전(8바이트)이에요."},
    {name:"반복 없음",s:"ABCDEFGH",note:"1A 1B 1C…처럼 모두 1이 붙어서 오히려 2배(16바이트)로 커졌어요!"}
  ];
  const STRIPE=[
    {name:"가로 줄무늬",pix:"11111111000000001111111100000000"},
    {name:"세로 줄무늬",pix:"10101010101010101010101010101010"}
  ];
  const scanStr=(pix,cols,rows,dir)=>{
    if(dir===0) return pix;
    let s=""; for(let c=0;c<cols;c++) for(let r=0;r<rows;r++) s+=pix[r*cols+c];
    return s;
  };
  const KBITS=[3,4,6,8];

  return {
    id:"rle",title:"줄 길이 부호",sub:"같은 값이 길게 이어지면 ‘몇 개 + 무엇’으로 줄여 적어요.",
    legend:SIM,key:"RLE 줄 길이 부호 런 렝스 run length 팩스 흑백 그림",
    init:()=>({step:0,tx:0,rn:1,ic:1,bl:0,st:0,dir:0,kb:1,pat:0}),
    changed:(S,k)=>{ if(k==="tx") S.rn=1; },
    acts:{
      nextRun:S=>{ const tot=rleRuns(TEXTS[S.tx]).length; S.rn=S.rn<tot?S.rn+1:1; },
      allRuns:S=>{ S.rn=rleRuns(TEXTS[S.tx]).length; }
    },
    goals:[["개수+글자로 줄이는 원리",0],["직접 덩어리 묶어 압축하기",1],["흑백 그림에 강한 이유",2],["반복이 없으면 커지는 약점",3],["가로·세로 읽는 방향의 차이",4],["개수 칸의 비트 수 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원본","9글자 (AAAABBBCC)",0],["줄 길이 부호","6글자 (4A3B2C)",1]];
      if(s===1){ const runs=rleRuns(TEXTS[S.tx]), done=runs.slice(0,S.rn); return [["원본 길이",TEXTS[S.tx].length+"글자",0],["지금까지 결과",done.map(r=>r.n+r.ch).join(""),1]]; }
      if(s===2){ const runs=rleRuns(ICONS[S.ic].pix); return [["원본 칸 수","32칸",0],["RLE 덩어리",runs.length+"개",1]]; }
      if(s===3){ const str=BLOW[S.bl].s, out=rleRuns(str).length*2; return [["원본",str.length+"바이트",0],["RLE 결과",out+"바이트",1]]; }
      if(s===4){ const n=rleRuns(scanStr(STRIPE[S.st].pix,8,4,S.dir)).length; return [["읽는 방향",S.dir?"세로로":"가로로",0],["나온 덩어리",n+"개",1]]; }
      if(s===5) return [["잘 맞는 곳","팩스 · 단순 아이콘",1],["이어지는 장","4장 JPEG의 0 묶기",0]];
      const k=KBITS[S.kb], mx=(1<<k)-1;
      const chunks=S.pat===0?Math.ceil(200/mx):20, bits=chunks*(k+8);
      return [["한 덩어리 최대",mx+"개",0],["전체 비트",bits+"비트",1]];
    },
    steps:[
      {n:"개수+글자",k:"개념",h:"같은 글자가 이어지면 개수만 적어요",
       b:`<p>“빨강, 빨강, 빨강, 빨강”을 “빨강 4개”라고 줄여 말하는 것과 같아요. 이어진 길이와 값만 적는 법을 <b>줄 길이 부호(RLE)</b>라고 해요.</p><p>AAAABBBCC는 <b>4A3B2C</b>로 9글자가 6글자로 줄어요.</p>`,
       r:`아주 단순해서 컴퓨터가 1초에도 수백 MB씩 빠르게 압축하고 풀 수 있어요.`,
       scene:()=>{
         const a=part("infocode2Tape","r0",-210,0,{w:210,d:40,h:36,bits:"AAAABBBCC",cuts:[4,7]});
         const c=part("chip","enc",0,0,{w:84,d:84,h:30,text:"RLE",fs:19,m:"sun"});
         const b=part("infocode2Tape","r1",210,0,{w:155,d:40,h:36,bits:"4A3B2C",cuts:[2,4],hi:[0,5]});
         return {B:[a,c,b],L:[above(a,"원본 9글자",{tone:"mute"}),above(c,"같은 것 묶기",{tone:"sun"}),above(b,"4A3B2C (6글자)",{tone:"ok"})],W:[{...link(a,c),flow:go2(1.4,"sun",2)},{...link(c,b),arrow:1,flow:go2(1.4,"green",1)}]};
       }},
      {n:"직접 압축",k:"직접 해보기",h:"한 덩어리씩 직접 줄여 봐요",
       b:`<p>글자가 바뀌는 곳에서 끊고, 이어진 횟수와 글자를 적어요. 단추를 눌러 차례대로 묶어 보세요.</p>`,
       c:S=>{ const str=TEXTS[S.tx], runs=rleRuns(str), curR=runs[S.rn-1], res=runs.slice(0,S.rn).map(r=>r.n+r.ch).join(""); return ctl(picks("글 고르기","tx",TEXTS,S.tx)+GAP+act("nextRun",S.rn<runs.length?"다음 덩어리 묶기":"처음부터")+act("allRuns","모두 묶기",1))+`<p>${curR.ch}가 <b>${curR.n}번</b> 이어져 <b>${curR.n+curR.ch}</b>가 됐어요. 결과: <b>${res}</b> (${str.length}→${res.length}글자)</p>`; },
       scene:S=>{
         const str=TEXTS[S.tx], runs=rleRuns(str), curR=runs[S.rn-1];
         const outToks=runs.slice(0,S.rn).map(r=>r.n+r.ch);
         const src=part("infocode2Tape","src",-110,-90,{w:290,d:40,h:36,bits:str,cuts:runs.map(r=>r.end+1),hi:[curR.i,curR.end]});
         const dst=part("infocode2Tape","dst",-40,85,{w:Math.max(120,outToks.length*64),d:42,h:36,bits:outToks,hi:[outToks.length-1,outToks.length-1]});
         return {B:[src,dst],L:[above(src,`원본 (${str.length}글자)`,{tone:"mute"}),under(dst,`압축: ${outToks.join(" ")}`,{tone:"ok"})],W:[{p:[[-110,-45,2],[-40,40,2]],tone:"sun",arrow:1}]};
       }},
      {n:"흑백 그림",k:"직접 해보기",h:"바탕이 넓은 흑백 그림에 잘 맞아요",
       b:`<p>흑백 그림은 흰 바탕(0)과 검은 선(1)이 길게 이어져요. 그림마다 덩어리가 몇 개 나오는지 살펴보세요.</p>`,
       c:S=>{ const ic=ICONS[S.ic], runs=rleRuns(ic.pix); return ctl(picks("그림 고르기","ic",ICONS.map(x=>x.name),S.ic))+`<p>32칸이 <b>${runs.length}덩어리</b>로 묶였어요. ${runs.length<=2?"통째로 같은 색이라 1덩어리면 끝나요!":runs.length<=12?"흰 바탕이 길어 덩어리가 훨씬 적어요.":"한 칸마다 색이 바뀌어서 32덩어리나 돼요. 줄 길이 부호가 힘을 못 써요."}</p>`; },
       scene:S=>{
         const ic=ICONS[S.ic], runs=rleRuns(ic.pix);
         const bd=part("infocode2Board","bd",-145,0,{pix:ic.pix,cols:8,rows:4});
         const b1=part("bar","rb1",115,0,{w:64,d:54,h:160,m:"steel",grow:1});
         const b2=part("bar","rb2",225,0,{w:64,d:54,h:Math.max(8,runs.length*5),m:runs.length>=24?"bad":"acc",grow:1});
         return {B:[bd,b1,b2],L:[under(bd,ic.name),above(b1,"원본 32칸",{tone:"mute"}),above(b2,`${runs.length}덩어리`,{tone:runs.length>=24?"bad":"ok"})],V:[[225,0,180]]};
       }},
      {n:"오히려 커짐",k:"직접 해보기",h:"반복이 없으면 파일이 오히려 커져요",
       b:`<p>글자 하나를 1바이트, ‘개수+글자’ 한 쌍을 2바이트로 세어 봐요. 반복이 줄어들수록 어떻게 달라질까요?</p>`,
       c:S=>{ const b=BLOW[S.bl], runs=rleRuns(b.s), out=runs.length*2; return ctl(picks("데이터 모습","bl",BLOW.map(x=>x.name),S.bl))+`<p>원본 <b>${b.s.length}바이트</b> → 결과 <b>${out}바이트</b>. ${b.note}</p>`; },
       r:`그래서 실제 프로그램은 3번 이상 이어질 때만 묶거나, 커지면 원본을 그대로 저장해요.`,
       scene:S=>{
         const b=BLOW[S.bl], runs=rleRuns(b.s), out=runs.length*2, bad=out>b.s.length;
         const tp=part("infocode2Tape","blt",0,-130,{w:280,d:38,h:34,bits:runs.map(r=>r.n+r.ch),err:bad?[0,runs.length-1]:null,hi:bad?null:[0,runs.length-1]});
         const b1=part("bar","orig",-135,85,{w:76,d:62,h:b.s.length*10,m:"steel",grow:1});
         const b2=part("bar","comp",135,85,{w:76,d:62,h:out*10,m:bad?"bad":out<b.s.length?"green":"sun",grow:1});
         return {B:[tp,b1,b2],L:[above(tp,bad?"1A1B1C… (16B)":`결과: ${runs.map(r=>r.n+r.ch).join("")}`,{tone:bad?"bad":"sun"}),under(b1,`원본 ${b.s.length}B`,{tone:"mute"}),above(b2,`RLE ${out}B`,{tone:bad?"bad":"ok"})],V:[[135,85,190]]};
       }},
      {n:"읽는 방향",k:"직접 해보기",h:"가로로 읽느냐 세로로 읽느냐가 달라요",
       b:`<p>똑같은 8×4 그림도 <b>가로줄</b>로 읽을지 <b>세로줄</b>로 읽을지에 따라 이어지는 길이가 확 달라져요.</p>`,
       c:S=>{ const n=rleRuns(scanStr(STRIPE[S.st].pix,8,4,S.dir)).length; return ctl(picks("그림 무늬","st",STRIPE.map(x=>x.name),S.st)+GAP+picks("읽는 방향","dir",["가로로 읽기","세로로 읽기"],S.dir))+`<p>덩어리가 <b>${n}개</b> 나왔어요. ${n<=8?"줄무늬 방향과 맞춰 읽으니 같은 색이 길게 이어졌어요!":"줄무늬를 가로질러 읽으니 매 칸 색이 바뀌어 덩어리가 32개나 됐어요."}</p>`; },
       scene:S=>{
         const st=STRIPE[S.st], n=rleRuns(scanStr(st.pix,8,4,S.dir)).length;
         const bd=part("infocode2Board","sbd",-135,0,{pix:st.pix,cols:8,rows:4,scan:S.dir});
         const bar=part("bar","sbar",175,0,{w:84,d:68,h:Math.max(12,n*5.2),m:n<=8?"green":"bad",grow:1});
         return {B:[bd,bar],L:[under(bd,S.dir?"세로 방향 읽기":"가로 방향 읽기",{tone:"sun"}),above(bar,`${n}덩어리`,{tone:n<=8?"ok":"bad"})],V:[[175,0,185]]};
       }},
      {n:"쓰이는 곳",k:"개념",h:"팩스와 아이콘, 그리고 JPEG의 마지막에",legend:EX,
       b:`<p>종이 대부분이 흰 바탕인 <b>팩스</b>, 색 수가 적은 <b>아이콘·BMP</b> 그림에서 줄 길이 부호가 오래 쓰였어요.</p><p>4장에서 배울 JPEG 사진 압축도 마지막 단계에서 길게 이어진 0을 줄 길이 부호로 묶어 버려요.</p>`,
       r:`단독으로는 사진이나 일반 글에 약하지만, 다른 방법의 뒷정리 도구로 아주 자주 쓰여요.`,
       scene:()=>{
         const d=part("doc","fx",-235,-95,{w:54,d:22,h:66,m:"white"});
         const bd=part("infocode2Board","ic",-225,85,{w:135,d:82,h:14,pix:"00111100010110100111111000111100",cols:8,rows:4});
         const c=part("chip","rle",20,0,{w:94,d:94,h:32,text:"RLE",fs:20,m:"sun"});
         const p=part("pack","out",230,0,{w:58,d:50,h:42,m:"green",text:"압축"});
         return {B:[d,bd,c,p],L:[above(d,"팩스 문서",{tone:"mute"}),under(bd,"단순 아이콘",{tone:"mute"}),above(c,"긴 연속 묶기",{tone:"sun"}),under(p,"작은 파일",{tone:"ok"})],
           W:[{...link(d,c,{at:-100}),flow:go2(1.6,"sun",1)},{...link(bd,c,{at:-100}),flow:go2(1.6,"acc",1)},{...link(c,p),arrow:1,flow:go2(1.3,"green",2)}]};
       }},
      {n:"길이 칸 크기",k:"직접 해보기",h:"개수를 몇 비트로 적을지 정해야 해요",
       b:`<p>개수 칸이 작으면 긴 연속을 <b>쪼개</b> 적어야 하고, 크면 짧은 연속마다 비트가 남아요(글자 8비트).</p>`,
       c:S=>{ const k=KBITS[S.kb], mx=(1<<k)-1, chunks=S.pat===0?Math.ceil(200/mx):20, bits=chunks*(k+8); return ctl(picks("데이터 모양","pat",["A 200개 연속","3개×20묶음"],S.pat)+GAP+picks("개수 칸 크기","kb",KBITS.map(b=>`${b}비트`),S.kb))+`<p>최대 <b>${mx}개</b>씩 ${chunks}묶음 = <b>${bits}비트</b>.${S.pat===0&&k<8?" 칸이 작아 여러 조각으로 나뉘었어요.":S.pat===1&&k>4?" 3개만 적는데 칸이 너무 커요.":" 지금 데이터에 알맞은 크기예요!"}</p>`; },
       scene:S=>{
         const k=KBITS[S.kb], mx=(1<<k)-1, chunks=S.pat===0?Math.ceil(200/mx):20, bits=chunks*(k+8);
         const showN=Math.min(10,chunks);
         const packs=seq(showN,i=>part("pack","pk"+i,-230+(i%5)*58,-45+Math.floor(i/5)*64,{w:44,d:38,h:28,m:k===8&&S.pat===0||k===3&&S.pat===1?"green":"sun",text:String(S.pat===0?Math.min(mx,200-i*mx):3),fs:12}));
         const bar=part("bar","kbar",200,0,{w:76,d:62,h:Math.min(200,bits*.5),m:bits>260?"bad":"acc",grow:1});
         return {B:[...packs,bar],L:[{id:"pl",x:-115,y:-95,z:35,dy:-28,text:`${chunks}묶음${chunks>10?" (10개만 표시)":""}`,tone:"mute"},above(bar,`${bits}비트`,{tone:bits>260?"bad":"ok"}),under(bar,`칸당 ${k}+8비트`)],V:[[200,0,205]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 앞에 나온 것 가리키기(LZ) (LZDICT) ═════════ */
const LZDICT=(()=>{
  const EXS=[
    {name:"ABRACADABRA",s:"ABRACADABRA",pre:"ABRACAD",dist:7,len:4,rep:"ABRA",src:[0,3],dst:[7,10]},
    {name:"사과와포도사과와",s:"사과와포도사과와",pre:"사과와포도",dist:5,len:3,rep:"사과와",src:[0,2],dst:[5,7]},
    {name:"가나다라마가나다라",s:"가나다라마가나다라",pre:"가나다라마",dist:5,len:4,rep:"가나다라",src:[0,3],dst:[5,8]}
  ];
  // 슬라이딩 윈도우 테스트용 22글자 (패턴 ABCD가 거리 6, 13에 다시 등장)
  const WIN_STR="ABCDXYABCD1234567ABCD!";
  const lzWin=win=>{
    let i=0, toks=[], hits=0;
    while(i<WIN_STR.length){
      let bl=0, bd=0;
      const start=Math.max(0,i-win);
      for(let j=start;j<i;j++){
        let l=0; while(i+l<WIN_STR.length&&WIN_STR[j+l]===WIN_STR[i+l]&&l<8) l++;
        if(l>=3&&l>bl){ bl=l; bd=i-j; }
      }
      if(bl>=3){ toks.push(`(${bd},${bl})`); hits++; i+=bl; }
      else{ toks.push(WIN_STR[i]); i++; }
    }
    return {toks,hits};
  };
  const WINS=[4,8,14];
  // LZW식 사전 만들기 단계 ("ABABABA", 초기 사전 1:A, 2:B)
  const LZW_ENC=[
    {inIdx:-1,out:[],dict:["1:A","2:B"],msg:"사전에 기본 글자 1:A, 2:B만 들어 있어요. 한 걸음씩 읽어 보세요."},
    {inIdx:0,out:[1],dict:["1:A","2:B","3:AB"],msg:"A를 읽고 다음 B를 보고 1을 출력해요. 새 낱말 3:AB를 사전에 넣어요."},
    {inIdx:1,out:[1,2],dict:["1:A","2:B","3:AB","4:BA"],msg:"B를 읽고 다음 A를 보고 2를 출력해요. 새 낱말 4:BA를 사전에 넣어요."},
    {inIdx:2,out:[1,2,3],dict:["1:A","2:B","3:AB","4:BA","5:ABA"],msg:"사전에 있던 AB(3)를 한 번에 읽고 3을 출력해요. 5:ABA를 추가해요."},
    {inIdx:4,out:[1,2,3,5],dict:["1:A","2:B","3:AB","4:BA","5:ABA"],msg:"방금 넣은 ABA(5)까지 한 번에 줄였어요! 7글자가 숫자 4개(1,2,3,5)로 끝나요."}
  ];
  const LZW_DEC=[
    {out:"",dict:["1:A","2:B"],msg:"받는 쪽도 처음엔 1:A, 2:B만 알아요. 숫자 1, 2, 3, 5를 차례로 풀어 봐요."},
    {out:"A",dict:["1:A","2:B"],msg:"1을 받아 A를 적어요."},
    {out:"AB",dict:["1:A","2:B","3:AB"],msg:"2를 받아 B를 적고, 방금 A+B를 합쳐 3:AB를 스스로 사전에 넣어요!"},
    {out:"ABAB",dict:["1:A","2:B","3:AB","4:BA"],msg:"3은 방금 만든 AB예요! 이전 B + 새 첫 글자 A로 4:BA를 사전에 넣어요."},
    {out:"ABABABA",dict:["1:A","2:B","3:AB","4:BA","5:ABA"],msg:"5:ABA까지 똑같이 복원됐어요. 사전을 따로 안 보내도 완벽해요!"}
  ];
  const PCOST=[16,24];

  return {
    id:"lz-dict",title:"앞에 나온 것 가리키기(LZ)",sub:"방금 나왔던 구절을 또 쓰지 말고, ‘몇 칸 앞에서 몇 글자’로 가리켜요.",
    legend:SIM,key:"LZ LZ77 LZ78 LZW 슬라이딩 윈도우 사전 압축 ZIP GZIP",
    init:()=>({step:0,ex:0,done:0,wi:1,es:0,ds:0,ml:3,pc:1}),
    enter:S=>{ if(S.step===3) S.es=0; if(S.step===4) S.ds=0; },
    changed:(S,k)=>{ if(k==="ex") S.done=0; },
    acts:{
      toggleLz:S=>{ S.done=S.done?0:1; },
      encStep:S=>{ S.es=S.es<4?S.es+1:0; },
      decStep:S=>{ S.ds=S.ds<4?S.ds+1:0; }
    },
    goals:[["(거리, 길이)로 반복 가리키기",0],["짧은 글에서 직접 바꿔 보기",1],["살피는 창이 클수록 많이 찾아요",2],["읽으며 사전을 함께 만들고 풀기",3],["짧은 반복은 손해인 이유",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원본","8글자 (가나다라가나다라)",0],["LZ 표현","가나다라 + (4,4)",1]];
      if(s===1){ const e=EXS[S.ex]; return [["반복 구절",e.rep,0],["가리키기",S.done?`(${e.dist}칸 앞, ${e.len}글자)`:"아직 원본",1]]; }
      if(s===2){ const w=WINS[S.wi], r=lzWin(w); return [["창 크기",w+"칸",0],["찾은 반복",r.hits+"곳",1]]; }
      if(s===3){ const st=LZW_ENC[S.es]; return [["사전 항목",st.dict.length+"개",0],["보낸 숫자",st.out.join(",")||"–",1]]; }
      if(s===4){ const st=LZW_DEC[S.ds]; return [["되살린 사전",st.dict.length+"개",0],["복원된 글",st.out||"–",1]]; }
      const raw=S.ml*8, ptr=PCOST[S.pc], diff=raw-ptr;
      return [["그대로 적기",raw+"비트",0],["이득 / 손해",diff>0?`${diff}비트 이득`:diff===0?"본전":`${-diff}비트 손해`,1]];
    },
    steps:[
      {n:"앞을 가리키기",k:"개념",h:"이미 나온 말은 자리만 알려 줘요",
       b:`<p>편지에 같은 긴 주소를 두 번 쓰는 대신 “위와 같음”이라고 적는 것과 같아요. 앞에 나온 구절을 <b>(몇 칸 앞, 몇 글자)</b>로 바꾸는 방식이 <b>LZ77</b>이에요.</p><p>‘가나다라가나다라’는 뒤쪽 4글자를 <b>(4, 4)</b> 한 묶음으로 줄여요.</p>`,
       r:`1977년 렘펠과 지브가 발표한 방법이라 앞 글자를 따서 LZ라고 불러요.`,
       scene:()=>{
         const b1=part("infocode2Tape","lz0",-10,-95,{w:280,d:42,h:38,bits:"가나다라가나다라",cuts:[4],hi2:[0,3],hi:[4,7]});
         const b2=part("infocode2Tape","lz1",-10,85,{w:220,d:42,h:38,bits:["가","나","다","라","(4,4)"],cuts:[4],hi:[4,4]});
         return {B:[b1,b2],L:[above(b1,"앞의 ‘가나다라’를 4칸 뒤에서 가리킴",{tone:"mute"}),under(b2,"가나다라 + (4칸 앞, 4글자)",{tone:"ok"})],
           W:[{p:[[-10,-48,2],[-10,40,2]],tone:"sun",arrow:1}]};
       }},
      {n:"직접 바꾸기",k:"직접 해보기",h:"짧은 글에서 반복을 찾아 바꿔 봐요",
       b:`<p>앞에 똑같이 나온 구절을 찾아 <b>(거리, 길이)</b>로 바꿔 보세요. 글자를 고르고 단추를 눌러 볼까요?</p>`,
       c:S=>{ const e=EXS[S.ex]; return ctl(picks("글 고르기","ex",EXS.map(x=>x.name),S.ex)+GAP+act("toggleLz",S.done?"원래대로 보기":"반복을 (거리, 길이)로 바꾸기"))+`<p>${S.done?`뒤의 <b>${e.rep}</b>가 ${e.dist}칸 앞에 이미 있어요. <b>${e.pre}(${e.dist},${e.len})</b>로 줄였어요!`:`‘${e.s}’ 안에서 두 번 나오는 <b>${e.rep}</b>를 찾아 단추를 눌러 보세요.`}</p>`; },
       scene:S=>{
         const e=EXS[S.ex];
         const src=part("infocode2Tape","exS",0,-95,{w:Math.min(340,e.s.length*30),d:40,h:36,bits:e.s,hi2:e.src,hi:e.dst});
         const outItems=S.done?[...e.pre.split(""),`(${e.dist},${e.len})`]:e.s.split("");
         const dst=part("infocode2Tape","exD",0,85,{w:Math.min(340,outItems.length*34),d:40,h:36,bits:outItems,hi:S.done?[outItems.length-1,outItems.length-1]:null});
         return {B:[src,dst],L:[above(src,`${e.dist}칸 앞의 ‘${e.rep}’와 같음`,{tone:"sun"}),under(dst,S.done?`${e.pre} + (${e.dist}, ${e.len})`:"원본 그대로",{tone:S.done?"ok":"mute"})],
           W:[{p:[[0,-48,2],[0,40,2]],tone:S.done?"acc":"mute",arrow:1}]};
       }},
      {n:"살피는 창",k:"직접 해보기",h:"창이 클수록 먼 반복까지 찾아요",
       b:`<p>앞을 다 뒤지면 느려서 최근 몇 칸만 보는 <b>살피는 창</b>을 둬요. 창을 넓혀 보세요.</p>`,
       c:S=>{ const w=WINS[S.wi], r=lzWin(w); return ctl(range("살피는 창 크기","wi",S.wi,0,2,1,w+"칸","4칸","14칸"))+`<p>ABCD 반복 <b>${r.hits}곳</b> 발견 (토큰 22→<b>${r.toks.length}개</b>).${r.hits===0?" 6칸 앞 반복도 창 밖이에요.":r.hits===1?" 6칸 앞은 잡았지만 11칸 앞은 놓쳤어요.":" 멀리 떨어진 반복까지 모두 잡았어요!"}</p>`; },
       r:`DEFLATE는 최근 32KB 창을 살피고, 최신 압축기는 몇 MB 창까지 써요.`,
       scene:S=>{
         const w=WINS[S.wi], r=lzWin(w);
         const belt=part("belt","blt",0,-85,{w:360,d:50,h:28});
         const win=part("pad","win",165-w*7,-85,{z:28,w:w*14,d:54,h:8,m:"sun"});
         const tp=part("infocode2Tape","wt",0,75,{w:Math.min(350,r.toks.length*22),d:38,h:34,bits:r.toks,hi:r.hits?[r.toks.findIndex(t=>t.startsWith("(")),r.toks.length-1]:null});
         return {B:[belt,win,tp],L:[above(win,`최근 ${w}칸 탐색`,{tone:"sun"}),under(tp,`결과 ${r.toks.length}토큰 (반복 ${r.hits}곳)`,{tone:r.hits===2?"ok":"mute"})],V:[[-180,-85,60],[180,85,0]]};
       }},
      {n:"사전 만들기",k:"직접 해보기",h:"읽으면서 사전을 스스로 만들어요",
       b:`<p>또 다른 LZ 방법(LZW)은 글자를 읽으며 <b>새 구절에 번호</b>를 붙여 사전을 키워요. ‘ABABABA’를 한 걸음씩 압축해 봐요.</p>`,
       c:S=>{ const st=LZW_ENC[S.es]; return ctl(act("encStep",S.es<4?`한 걸음 읽기 (${S.es+1}/4)`:"처음부터"))+`<p>${st.msg}</p>`; },
       scene:S=>{
         const st=LZW_ENC[S.es];
         const tp=part("infocode2Tape","in",-195,-90,{w:210,d:40,h:36,bits:"ABABABA",hi:st.inIdx>=0?[st.inIdx,Math.min(6,st.inIdx+(S.es>=3?S.es-2:0))]:null});
         const dr=part("drawers","dict",30,10,{r:3,c:2,open:S.es?S.es+1:-1});
         const out=part("infocode2Tape","out",230,-90,{w:130,d:40,h:36,bits:st.out.length?st.out.map(String):["–"],hi:st.out.length?[st.out.length-1,st.out.length-1]:null});
         return {B:[tp,dr,out],L:[above(tp,"입력: ABABABA",{tone:"mute"}),under(dr,st.dict.join(" · "),{tone:"sun"}),above(out,`출력: ${st.out.join(",")||"대기"}`,{tone:"ok"})],
           W:[link(tp,dr,{turn:"x"}),{...link(dr,out,{turn:"y"}),arrow:1}]};
       }},
      {n:"풀 때도 사전",k:"직접 해보기",h:"사전을 안 보내도 똑같이 풀 수 있어요",
       b:`<p>받는 쪽은 <b>숫자 1, 2, 3, 5</b>만 받아요. 기본 글자(1:A, 2:B)에서 시작해, 방금 푼 글자를 이어 붙이며 사전을 똑같이 되살려요.</p>`,
       c:S=>{ const st=LZW_DEC[S.ds]; return ctl(act("decStep",S.ds<4?`한 숫자 풀기 (${S.ds+1}/4)`:"처음부터"))+`<p>${st.msg}</p>`; },
       r:`허프만은 부호 표를 보내야 하지만, LZ는 앞 글자나 같은 규칙으로 사전을 다시 만들어 표를 안 보내도 돼요.`,
       scene:S=>{
         const st=LZW_DEC[S.ds];
         const inp=part("infocode2Tape","din",-220,-85,{w:135,d:40,h:36,bits:["1","2","3","5"],hi:S.ds?[S.ds-1,S.ds-1]:null});
         const dr=part("drawers","ddict",0,15,{r:3,c:2,open:S.ds>=2?S.ds:-1,m:"acc"});
         const res=part("infocode2Tape","dout",215,-85,{w:190,d:40,h:36,bits:st.out||"–",hi:st.out?[st.out.length-1,st.out.length-1]:null});
         return {B:[inp,dr,res],L:[above(inp,"받은 숫자 1,2,3,5",{tone:"mute"}),under(dr,st.dict.join(" · "),{tone:"sun"}),above(res,`복원: ${st.out||"대기"}`,{tone:S.ds===4?"ok":"mute"})],
           W:[link(inp,dr,{turn:"x"}),{...link(dr,res,{turn:"y"}),arrow:1,flow:S.ds?go2(1.4,"green",1):null}]};
       }},
      {n:"짧은 반복 손해",k:"직접 해보기",h:"짧은 반복은 오히려 손해예요",
       b:`<p>1글자 8비트일 때 몇 글자부터 가리키는 게 이득일까요?</p>`,
       c:S=>{ const raw=S.ml*8, ptr=PCOST[S.pc], diff=raw-ptr; return ctl(range("같은 구절 길이","ml",S.ml,1,8,1,S.ml+"글자","1글자","8글자")+picks("표식 크기","pc",["16비트","24비트"],S.pc))+`<p>그대로 <b>${raw}b</b> vs 표식 <b>${ptr}b</b>. ${diff>0?`<b>${diff}b 이득!</b>`:diff===0?"본전이에요.":"<b>손해예요.</b> 그대로 적어요."}</p>`; },
       r:`DEFLATE는 최소 3바이트 이상 같을 때만 가리켜요.`,
       scene:S=>{
         const raw=S.ml*8, ptr=PCOST[S.pc], win=raw>ptr;
         const b1=part("bar","rbar",-120,0,{w:84,d:68,h:raw*3,m:"steel",grow:1});
         const b2=part("bar","pbar",120,0,{w:84,d:68,h:ptr*3,m:win?"green":"bad",grow:1});
         return {B:[b1,b2],L:[above(b1,`그대로 ${raw}비트`,{tone:"mute"}),above(b2,`가리키기 ${ptr}비트`,{tone:win?"ok":"bad"}),under(b2,win?`${raw-ptr}비트 절감`:raw===ptr?"본전":`${ptr-raw}비트 손해`,{tone:win?"ok":"bad"})],V:[[0,0,210]]};
       }},
      {n:"글에 강한 이유",k:"개념",h:"글과 코드에서 잘 먹히고 널리 쓰여요",legend:EX,
       b:`<p>소설의 등장인물 이름, 웹 문서의 태그, 프로그램의 변수 이름은 가까운 줄에 계속 다시 나와요. 그래서 <b>LZ</b>는 글과 코드에서 특히 강해요.</p><p>우리가 매일 쓰는 <b>ZIP, GZIP, PNG, GIF</b> 같은 널리 알려진 파일 형식들이 모두 LZ 계열을 바탕에 두고 있어요.</p>`,
       scene:()=>{
         const d1=part("doc","txt",-235,-105,{w:54,d:22,h:66,m:"white"});
         const d2=part("laptop","code",-225,85,{w:92,d:68,h:68,ui:"web"});
         const dr=part("drawers","lz",10,0,{w:116,d:58,h:104});
         const pk=part("pack","zip",235,0,{w:64,d:54,h:46,m:"acc",text:"ZIP"});
         return {B:[d1,d2,dr,pk],L:[above(d1,"소설·문서",{tone:"mute"}),under(d2,"코드·웹",{tone:"mute"}),above(dr,"LZ 사전·창",{tone:"sun"}),under(pk,"ZIP·GZIP·PNG",{tone:"ok"})],
           W:[{...link(d1,dr,{at:-95}),flow:go2(1.5,"sun",1)},{...link(d2,dr,{at:-95}),flow:go2(1.5,"acc",1)},{...link(dr,pk),arrow:1,flow:go2(1.4,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 두 방법을 합치기 (DEFLATE) ═════════ */
const DEFLATE=(()=>{
  const S23="ABRACADABRA ABRACADABRA"; // 23글자
  const hufTotal=toks=>{
    const cnt={}; for(const t of toks) cnt[t]=(cnt[t]||0)+1;
    const entries=Object.entries(cnt);
    if(entries.length<=1) return toks.length;
    let q=entries.map(([k,w])=>({k,w,l:null,r:null}));
    while(q.length>1){ q.sort((a,b)=>a.w-b.w); const a=q.shift(), b=q.shift(); q.push({k:null,w:a.w+b.w,l:a,r:b}); }
    let sum=0; const walk=(nd,d)=>{ if(nd.k!==null) sum+=nd.w*d; else{ walk(nd.l,d+1); walk(nd.r,d+1); } };
    walk(q[0],0); return sum;
  };
  const lzSimple=str=>{
    let i=0, toks=[], ptrs=0;
    while(i<str.length){
      let bl=0, bd=0;
      for(let j=0;j<i;j++){
        let l=0; while(i+l<str.length&&str[j+l]===str[i+l]&&l<15) l++;
        if(l>=3&&l>bl){ bl=l; bd=i-j; }
      }
      if(bl>=3){ toks.push(`<${bd},${bl}>`); ptrs++; i+=bl; }
      else{ toks.push(str[i]); i++; }
    }
    return {toks,ptrs,lits:toks.length-ptrs};
  };
  const analyze=str=>{
    const raw=str.length*8;
    const hufOnly=hufTotal(str.split(""));
    const lz=lzSimple(str);
    // LZ만: 토큰당 9비트 + 거리당 5비트(모형)
    const lzOnly=lz.toks.length*9+lz.ptrs*5;
    // DEFLATE: LZ 토큰을 허프만으로 부호화 + 거리당 5비트
    const defl=hufTotal(lz.toks)+lz.ptrs*5;
    return {raw,lzOnly,hufOnly,defl,lz};
  };
  const CMP_DATA=[
    {name:"반복 많은 글",s:S23,note:"LZ가 큰 덩어리를 없애고, 허프만이 남은 기호를 조여 가장 작아요."},
    {name:"글자만 치우친 글",s:"AAABAAACAADAAAEAAAFAAAG",note:"반복이 짧아 LZ만으론 덜 줄지만, 허프만을 더하면 확 작아져요."},
    {name:"무작위 글",s:"K9M2P7X4Q1W8Z5V3N6R0J8L",note:"반복도 없고 빈도도 고르니 어떤 방법으로도 거의 안 줄어요."}
  ];
  const LZ_STEPS=[
    {toks:S23.split(""),hi:null,msg:"아직 원본 23글자예요. 첫 번째 반복을 찾아 볼까요?"},
    {toks:["A","B","R","A","C","A","D","<7,4>"," ","A","B","R","A","C","A","D","A","B","R","A"],hi:[7,7],msg:"1단계: 뒤의 ABRA를 7칸 앞의 <7,4> 하나로 바꿨어요 (23→20토큰)."},
    {toks:["A","B","R","A","C","A","D","<7,4>"," ","<12,11>"],hi:[9,9],msg:"2단계: 두 번째 ABRACADABRA 통째를 <12,11> 하나로! 23글자가 10토큰이 됐어요."}
  ];
  const BLOCKS=[
    {name:"글 블록 (반복 많음)",best:2,sizes:[800,340,260],why:"반복과 빈도 치우침이 커서 맞춤 허프만 표를 만들어 압축하는 게 가장 작아요."},
    {name:"짧은 표 블록",best:1,sizes:[240,165,195],why:"블록이 짧아 맞춤 표를 넣으면 손해예요. 미리 정한 고정 허프만 표가 가장 작아요."},
    {name:"이미 압축된 블록",best:0,sizes:[800,825,860],why:"이미 압축돼 안 줄어드는 구간은 압축을 건너뛰고 원본 그대로 저장해요!"}
  ];
  // 압축 수준 1~9 모형 (10MB 글 파일 기준 어림)
  const LV_SZ=[3.4,3.2,3.05,2.92,2.82,2.75,2.71,2.68,2.66];
  const LV_MS=[120,160,220,320,480,720,1200,2100,3600];

  return {
    id:"deflate",title:"두 방법을 합치기",sub:"LZ로 반복을 줄이고, 남은 부호는 허프만으로 한 번 더 줄여요.",
    legend:SIM,key:"DEFLATE LZ77 허프만 ZIP PNG GZIP 블록 압축 수준",
    init:()=>({step:0,lz:0,hf:0,cd:0,blk:0,lv:5}),
    enter:S=>{ if(S.step===1) S.lz=0; },
    acts:{ lzNext:S=>{ S.lz=(S.lz+1)%3; } },
    goals:[["LZ와 허프만을 잇는 이유",0],["짧은 글에서 두 단계 따라가기",1],["따로 쓸 때와 합칠 때 비교",3],["ZIP과 PNG 속 DEFLATE",4],["블록으로 끊어 압축하기",5],["압축 수준과 시간의 균형",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["1단계","LZ77 (반복 제거)",0],["2단계","허프만 (짧은 비트)",1]];
      if(s===1) return [["원본","23글자",0],["지금 토큰 수",LZ_STEPS[S.lz].toks.length+"개",1]];
      if(s===2){ const a=analyze(S23); return [["고정 비트",a.lzOnly+"비트",0],["허프만 더하기",S.hf?a.defl+"비트":"적용 전",1]]; }
      if(s===3){ const a=analyze(CMP_DATA[S.cd].s); return [["원본",a.raw+"비트",0],["DEFLATE",a.defl+"비트",1]]; }
      if(s===4) return [["쓰이는 파일","ZIP · PNG · GZIP",1]];
      if(s===5){ const b=BLOCKS[S.blk]; return [["고른 블록 방식",["그대로 저장","고정 허프만","맞춤 허프만"][b.best],1],["최소 크기",b.sizes[b.best]+"비트",0]]; }
      return [["압축 수준",`레벨 ${S.lv+1}`,0],["결과 크기",LV_SZ[S.lv].toFixed(2)+"MB",1],["걸린 시간",ms(LV_MS[S.lv]),1]];
    },
    steps:[
      {n:"두 단계 만남",k:"개념",h:"서로 다른 강점을 이어 붙여요",legend:EX,
       b:`<p>옷을 먼저 접어 부피를 줄이고, 자주 꺼내는 옷을 앞에 두는 것과 같아요. <b>LZ77</b>이 반복 구절을 지우고, <b>허프만</b>이 남은 글자와 표식의 비트를 줄여요.</p><p>이 둘을 합친 방법이 바로 <b>DEFLATE</b>예요.</p>`,
       r:`LZ 결과물에는 자주 나오는 길이와 드문 길이가 섞여 있어서, 뒤에 허프만을 붙이면 시너지가 커요.`,
       scene:()=>{
         const d=part("doc","orig",-275,0,{w:58,d:24,h:72,m:"white"});
         const lz=part("drawers","lz",-95,0,{w:98,d:54,h:92});
         const hf=part("infocode2Node","hf",95,0,{w:76,d:76,h:34,lbl:"허프만",m:"sun",fs:14});
         const pk=part("pack","out",265,0,{w:54,d:46,h:38,m:"green",text:"압축"});
         return {B:[d,lz,hf,pk],L:[under(d,"원본"),above(lz,"1단계 LZ77",{tone:"acc"}),above(hf,"2단계 허프만",{tone:"sun"}),under(pk,"DEFLATE",{tone:"ok"})],
           W:[{...link(d,lz),flow:go2(1.4,"sun",3)},{...link(lz,hf),flow:go2(1.6,"acc",2)},{...link(hf,pk),arrow:1,flow:go2(1.8,"green",1)}]};
       }},
      {n:"1단계: LZ",k:"직접 해보기",h:"먼저 반복되는 덩어리를 가리켜요",
       b:`<p>‘ABRACADABRA ABRACADABRA’(23글자)에서 1단계 LZ77을 돌려 볼게요. 단추를 눌러 반복을 줄여 보세요.</p>`,
       c:S=>ctl(act("lzNext",S.lz<2?`반복 줄이기 (${S.lz+1}/2)`:"처음부터 다시"))+`<p>${LZ_STEPS[S.lz].msg}</p>`,
       scene:S=>{
         const st=LZ_STEPS[S.lz];
         const tp=part("infocode2Tape","lzT",0,0,{w:Math.max(210,st.toks.length*16),d:44,h:40,bits:st.toks,hi:st.hi});
         return {B:[tp],L:[above(tp,`토큰 ${st.toks.length}개 (원본 23글자)`,{tone:S.lz===2?"ok":"sun"})],V:[[-190,0,0],[190,0,0]]};
       }},
      {n:"2단계: 허프만",k:"직접 해보기",h:"남은 10토큰을 허프만으로 조여요",legend:"순수 본문 기준 모형 계산이에요(표 크기 제외).",
       b:`<p>1단계에서 남은 10토큰 가운데 <b>A</b>가 3번으로 가장 많고 나머지는 1번씩이에요. 여기에 허프만을 씌워 보세요.</p>`,
       c:S=>{ const a=analyze(S23); return ctl(picks("2단계 적용","hf",["고정 길이로 적기","허프만 씌우기"],S.hf))+`<p>${S.hf?`자주 나온 A를 2비트로 줄여 <b>${a.defl}비트</b>가 됐어요! 원본(184비트)의 약 5분의 1이에요.`:`고정 길이로 적으면 <b>${a.lzOnly}비트</b>예요. 허프만을 켜서 얼마나 더 줄어드는지 보세요.`}</p>`; },
       scene:S=>{
         const a=analyze(S23), lz=part("infocode2Tape","toks",-145,-95,{w:240,d:38,h:34,bits:a.lz.toks,hi:S.hf?[0,9]:null});
         const nd=part("infocode2Node","hn",-145,75,{w:74,d:74,h:32,lbl:S.hf?"2비트":"9비트",sub:"A",m:S.hf?"sun":"steel",fs:14});
         const b1=part("bar","hb1",95,0,{w:74,d:60,h:a.lzOnly*1.5,m:"steel",grow:1});
         const b2=part("bar","hb2",215,0,{w:74,d:60,h:(S.hf?a.defl:a.lzOnly)*1.5,m:S.hf?"green":"sun",grow:1});
         return {B:[lz,nd,b1,b2],L:[above(lz,"1단계 결과 10토큰",{tone:"mute"}),under(nd,S.hf?"A는 2비트로!":"모두 9비트"),above(b1,`LZ만 ${a.lzOnly}b`,{tone:"mute"}),above(b2,S.hf?`합치기 ${a.defl}b`:`적용 전 ${a.lzOnly}b`,{tone:S.hf?"ok":"sun"})],V:[[215,0,175]]};
       }},
      {n:"단계별 비교",k:"직접 해보기",h:"따로 쓸 때와 합칠 때를 견줘 봐요",legend:"순수 본문 모형 계산이에요(표 크기 제외).",
       b:`<p>같은 23글자라도 데이터 성격에 따라 각 방법의 힘이 달라요. 세 가지 글을 번갈아 비교해 보세요.</p>`,
       c:S=>{ const d=CMP_DATA[S.cd], a=analyze(d.s); return ctl(picks("글 종류","cd",CMP_DATA.map(x=>x.name),S.cd))+`<p>원본 ${a.raw}b → LZ만 ${a.lzOnly}b · 허프만만 ${a.hufOnly}b → 합치기 <b>${a.defl}b</b>. ${d.note}</p>`; },
       scene:S=>{
         const a=analyze(CMP_DATA[S.cd].s), vals=[a.raw,a.lzOnly,a.hufOnly,a.defl], nm=["원본","LZ만","허프만만","합치기"];
         const B=vals.map((v,i)=>part("bar","db"+i,-210+i*140,10,{w:74,d:60,h:Math.max(8,v*.95),m:["steel","acc","sun","green"][i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${vals[i]}b`,{tone:i===3?"ok":"mute"})),V:[[0,10,195]]};
       }},
      {n:"ZIP과 PNG",k:"개념",h:"널리 쓰는 파일 속에 들어 있어요",legend:EX,
       b:`<p>파일 여러 개를 묶는 <b>ZIP</b>, 웹 문서를 빠르게 보내는 <b>GZIP</b>, 깨끗한 그림을 담는 <b>PNG</b> 모두 안에 DEFLATE가 들어 있어요.</p><p>PNG는 압축 전에 옆 픽셀과의 차이만 남기는 정리를 먼저 해서 DEFLATE가 더 잘 먹히게 해요.</p>`,
       r:`웹 브라우저가 페이지를 열 때도 서버가 GZIP으로 압축해 보내면 브라우저가 몰래 풀어서 보여 줘요.`,
       scene:()=>{
         const c=part("chip","def",0,0,{w:110,d:110,h:36,text:"DEFLATE",fs:15,m:"sun"});
         const z=part("pack","zip",-225,-105,{w:64,d:54,h:46,m:"acc",text:"ZIP"});
         const p=part("monitor","png",-220,105,{w:110,d:54,h:94,icon:"photo"});
         const g=part("globe","gz",230,0,{w:84,d:84,h:108});
         return {B:[z,p,c,g],L:[above(z,"ZIP 묶음"),under(p,"PNG 그림"),above(c,"같은 압축 엔진",{tone:"sun"}),under(g,"GZIP 웹 전송")],
           W:[link(z,c,{at:-115}),link(p,c,{at:-115}),{...link(c,g),flow:go2(1.5,"green",2)}]};
       }},
      {n:"블록 나누기",k:"직접 해보기",h:"긴 파일은 블록으로 끊어서 압축해요",legend:EX,
       b:`<p>큰 파일을 한 번에 읽지 않고 <b>블록</b>으로 잘라 처리해요. DEFLATE는 블록마다 세 방법 중 가장 작은 쪽을 골라요.</p>`,
       c:S=>{ const b=BLOCKS[S.blk]; return ctl(picks("블록 내용","blk",BLOCKS.map(x=>x.name),S.blk))+`<p>그대로 ${b.sizes[0]}b · 고정 표 ${b.sizes[1]}b · 맞춤 표 ${b.sizes[2]}b → <b>${["그대로 저장","고정 허프만","맞춤 허프만"][b.best]}</b> 선택! ${b.why}</p>`; },
       scene:S=>{
         const b=BLOCKS[S.blk], nm=["그대로","고정 표","맞춤 표"];
         const B=b.sizes.map((v,i)=>part("bar","bl"+i,-175+i*175,15,{w:80,d:64,h:v*.2,m:i===b.best?"green":"steel",grow:1}));
         return {B,L:B.map((x,i)=>above(x,`${nm[i]} ${b.sizes[i]}b`,{tone:i===b.best?"ok":"mute"})),V:[[0,15,190]]};
       }},
      {n:"압축 수준",k:"직접 해보기",h:"더 오래 찾으면 조금 더 작아져요",legend:"10MB 글 파일을 기준으로 경향을 보여 주는 예시예요.",
       b:`<p>압축 도구의 <b>압축 수준(1~9)</b>은 앞쪽 창에서 더 좋은 일치를 얼마나 꼼꼼히 찾을지 정하는 눈금이에요.</p>`,
       c:S=>ctl(range("압축 수준","lv",S.lv,0,8,1,`레벨 ${S.lv+1}`,"빠르게 (1)","최대로 (9)"))+`<p>크기 <b>${LV_SZ[S.lv].toFixed(2)}MB</b>, 시간 <b>${ms(LV_MS[S.lv])}</b>. ${S.lv<2?"아주 빠르고 크기도 꽤 줄었어요.":S.lv<6?"시간과 크기의 균형이 좋아 기본값으로 자주 써요.":"시간은 몇 배로 늘었지만 크기는 아주 조금만 더 줄었어요."}</p>`,
       r:`실시간 전송에는 낮은 수준을, 한 번 만들어 두고 수만 명이 내려받는 파일에는 높은 수준을 써요.`,
       scene:S=>{
         const ck=part("clock","ck",-215,0,{t:(S.lv+1)/9.5,w:84,d:84,h:98,st:S.lv>=7?"bad":"ok"});
         const b1=part("bar","sz",15,0,{w:76,d:62,h:LV_SZ[S.lv]*44,m:"acc",grow:1});
         const b2=part("bar","tm",215,0,{w:76,d:62,h:Math.max(10,LV_MS[S.lv]/20),m:S.lv>=7?"bad":"sun",grow:1});
         return {B:[ck,b1,b2],L:[above(ck,`레벨 ${S.lv+1}`,{tone:"mute"}),under(b1,`크기 ${LV_SZ[S.lv].toFixed(2)}MB`),above(b2,`시간 ${ms(LV_MS[S.lv])}`,{tone:S.lv>=7?"bad":"sun"})],V:[[215,0,200]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 6: 압축률 계산 (RATIO) ═════════ */
const RATIO=(()=>{
  const FILES=[
    {name:"소스코드 (글)",after:2.5,art:"doc",why:"변수 이름, 괄호, 들여쓰기가 계속 반복되어 75%나 줄었어요."},
    {name:"단순 도표 (BMP)",after:1.5,art:"infocode2Board",why:"압축 안 된 그림에 같은 색 바탕이 넓어 85%까지 확 줄었어요."},
    {name:"사진 (JPG)",after:9.9,art:"monitor",why:"이미 손실 압축이 끝난 파일이라 무손실 압축을 더 해도 거의 안 줄어요."},
    {name:"동영상 (MP4)",after:10.1,art:"monitor",why:"강하게 압축된 상태라 줄일 곳이 없고, 묶음 머리말 때문에 살짝 커지기도 해요."}
  ];
  // 4글자 확률 치우침 슬라이더: p1 = 0.25 ~ 0.94, 나머지 3글자 균등
  const BIAS=[.25,.50,.70,.85,.94];
  const ent4=p=>{ const q=(1-p)/3; return -(p*Math.log2(p)+3*q*Math.log2(q)); };
  const ALGS=[
    {name:"빠름(LZ4형)",ratio:.55,mbps:400},
    {name:"균형(DEFLATE)",ratio:.32,mbps:60},
    {name:"강함(고압축)",ratio:.25,mbps:8}
  ];
  const NETS=[{name:"빠른 망 100Mbps",mbps:100},{name:"느린 망 10Mbps",mbps:10}];
  const totalSec=(ai,ni)=>{ const a=ALGS[ai], net=NETS[ni], c=100/a.mbps, t=(100*a.ratio*8)/net.mbps; return {c,t,tot:c+t,sz:100*a.ratio}; };
  const RE_SZ=[1000,320,321,322,323];

  return {
    id:"ratio",title:"압축률 계산",sub:"얼마나 줄었는지 숫자로 말하고, 언제 압축이 안 먹히는지도 알아봐요.",
    legend:SIM,key:"압축률 절감률 크기 비 엔트로피 중복 제거 비둘기집 원리 암호",
    init:()=>({step:0,aft:40,ft:0,bi:2,al:1,nt:0,dup:10,dd:1,re:0}),
    enter:S=>{ if(S.step===5) S.re=0; },
    acts:{ reZip:S=>{ S.re=S.re<4?S.re+1:0; }, reReset:S=>{ S.re=0; } },
    goals:[["크기 비와 줄어든 비율 구분",0],["파일 종류별 압축 효과",1],["엔트로피 한계와 암호화 순서",2],["압축 속도와 전송 시간의 맞바꿈",3],["중복 제거로 크게 아끼기",4],["두 번 압축해도 안 줄어드는 이유",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["남은 크기 비",S.aft+"%",0],["줄어든 비율",(100-S.aft)+"% 절감",1]];
      if(s===1){ const f=FILES[S.ft]; return [["원본","10MB",0],["압축 후",f.after.toFixed(1)+"MB",1]]; }
      if(s===2){ const h=ent4(BIAS[S.bi]); return [["엔트로피",h.toFixed(2)+"비트",1],["1만 글자 바닥",num(Math.ceil(10000*h/8))+"바이트",0]]; }
      if(s===3){ const r=totalSec(S.al,S.nt); return [["압축+전송",r.tot.toFixed(1)+"초",1],["보낸 크기",r.sz.toFixed(0)+"MB",0]]; }
      if(s===4){ const raw=S.dup*5, saved=S.dd?5+S.dup*.001:raw; return [["필요한 용량",saved<10?saved.toFixed(2)+"MB":num(saved)+"MB",1],["절감",S.dd?pct(1-saved/raw):"0%",0]]; }
      if(s===5) return [["압축 횟수",S.re+"번",0],["파일 크기",num(RE_SZ[S.re])+"KB",1]];
      return [["무손실 핵심","반복 + 빈도",1]];
    },
    steps:[
      {n:"두 가지 말",k:"직접 해보기",h:"40%와 60%, 어느 쪽이 압축률일까요?",
       b:`<p>100MB가 40MB가 되면 남은 크기 <b>40%</b>(2.5:1)와 줄어든 양 <b>60%</b>를 자주 헷갈려요.</p>`,
       c:S=>ctl(range("압축 후 크기 (원본 100MB)","aft",S.aft,10,100,5,S.aft+"MB","10MB","100MB"))+`<p>남은 크기 <b>${S.aft}%</b> (${(100/S.aft).toFixed(1)}배), 줄어든 비율 <b>${100-S.aft}%</b>.${S.aft===100?" 줄지 않았어요.":" 둘 중 어느 쪽인지 꼭 구분해요."}</p>`,
       r:`원본과 결과 크기를 나란히 적으면 헷갈리지 않아요.`,
       scene:S=>{
         const b1=part("bar","o1",-120,0,{w:84,d:66,h:180,m:"steel",grow:1});
         const b2=part("bar","o2",120,0,{w:84,d:66,h:Math.max(10,S.aft*1.8),m:S.aft<=50?"green":"sun",grow:1});
         return {B:[b1,b2],L:[above(b1,"원본 100MB",{tone:"mute"}),above(b2,`남음 ${S.aft}% (${S.aft}MB)`,{tone:"sun"}),under(b2,`${100-S.aft}% 줄어듦`,{tone:"ok"})],V:[[0,0,200]]};
       }},
      {n:"파일별 차이",k:"직접 해보기",h:"파일 종류마다 줄어드는 정도가 달라요",legend:EX,
       b:`<p>똑같은 10MB 파일이라도 안에 규칙이 남아 있느냐에 따라 압축 결과가 하늘과 땅 차이예요.</p>`,
       c:S=>{ const f=FILES[S.ft], save=Math.round((10-f.after)/10*100); return ctl(picks("파일 종류 (10MB)","ft",FILES.map(x=>x.name),S.ft))+`<p>10MB → <b>${f.after.toFixed(1)}MB</b> (${save>0?`${save}% 절감`:save===0?"변화 없음":`${-save}% 커짐`}). ${f.why}</p>`; },
       scene:S=>{
         const f=FILES[S.ft], item=S.ft===0?part("doc","it",-195,0,{w:64,d:26,h:78,m:"white"}):S.ft===1?part("infocode2Board","it",-195,0,{w:145,d:86,h:14,pix:"00000000011111100111111000000000",cols:8,rows:4}):part("monitor","it",-195,0,{w:115,d:54,h:96,icon:S.ft===2?"photo":"play"});
         const b1=part("bar","f1",50,0,{w:68,d:56,h:160,m:"steel",grow:1});
         const b2=part("bar","f2",190,0,{w:68,d:56,h:f.after*16,m:f.after<5?"green":f.after>10?"bad":"sun",grow:1});
         return {B:[item,b1,b2],L:[under(item,f.name),above(b1,"원본 10MB",{tone:"mute"}),above(b2,`압축 ${f.after.toFixed(1)}MB`,{tone:f.after<5?"ok":f.after>10?"bad":"sun"})],V:[[190,0,185]]};
       }},
      {n:"엔트로피 벽",k:"직접 해보기",h:"정보의 양보다 작게는 못 줄여요",
       b:`<p>네 글자 1만 글자 파일이에요. 한쪽에 쏠릴수록 <b>엔트로피</b>가 낮아져요.</p>`,
       c:S=>{ const p=BIAS[S.bi], h=ent4(p), minB=Math.ceil(10000*h/8); return ctl(range("A 비율","bi",S.bi,0,4,1,Math.round(p*100)+"%","25%","94%"))+`<p>엔트로피 <b>${h.toFixed(2)}b</b> → 바닥 <b>${num(minB)}B</b> (고정 2,500B). ${S.bi===0?"고르게 섞여 못 줄여요.":"쏠릴수록 바닥이 낮아져요."}</p>`; },
       r:`암호화한 데이터는 무작위와 같아 압축이 거의 안 되니, 압축 뒤에 암호를 걸어요(암호는 sec 앱에서 배워요).`,
       scene:S=>{
         const h=ent4(BIAS[S.bi]), minB=Math.ceil(10000*h/8);
         const b1=part("bar","eb1",-150,0,{w:76,d:62,h:175,m:"steel",grow:1});
         const b2=part("bar","eb2",30,0,{w:76,d:62,h:Math.max(12,minB/2500*175),m:"acc",grow:1});
         const sf=part("safe","wall",215,0,{w:76,d:64,h:76,m:"sun",icon:"lock"});
         return {B:[b1,b2,sf],L:[above(b1,"고정 2,500B",{tone:"mute"}),above(b2,`바닥 ${num(minB)}B`,{tone:"ok"}),under(sf,"이 아래는 불가능")],V:[[30,0,195]]};
       }},
      {n:"속도 vs 크기",k:"직접 해보기",h:"가장 작은 게 늘 정답은 아니에요",legend:"100MB 글 파일을 압축해 보내는 모형 계산이에요.",
       b:`<p>전체 시간은 <b>압축 시간 + 전송 시간</b>이에요. 어느 쪽이 빠를까요?</p>`,
       c:S=>{ const r=totalSec(S.al,S.nt); return ctl(picks("통신 속도","nt",NETS.map(x=>x.name),S.nt)+GAP+picks("압축 방식","al",ALGS.map(x=>x.name),S.al))+`<p>압축 ${r.c.toFixed(1)}초 + 전송 ${r.t.toFixed(1)}초 = <b>${r.tot.toFixed(1)}초</b>. ${S.nt===0&&S.al===2?"빠른 망에선 압축 시간 때문에 제일 느려요!":S.nt===1&&S.al===0?"느린 망에선 전송이 길어졌어요.":"잘 맞는 균형이에요."}</p>`; },
       scene:S=>{
         const r=totalSec(S.al,S.nt);
         const ck=part("clock","tck",-215,0,{t:Math.min(.98,r.tot/45),w:82,d:82,h:96,st:r.tot>20?"bad":"ok"});
         const b1=part("bar","bc",15,0,{w:72,d:58,h:Math.max(8,Math.min(180,r.c*11)),m:"sun",grow:1});
         const b2=part("bar","bt",215,0,{w:72,d:58,h:Math.max(8,Math.min(180,r.t*4)),m:"acc",grow:1});
         return {B:[ck,b1,b2],L:[above(ck,`총 ${r.tot.toFixed(1)}초`,{tone:r.tot>20?"bad":"ok"}),under(b1,`압축 ${r.c.toFixed(1)}초`,{tone:"sun"}),above(b2,`전송 ${r.t.toFixed(1)}초`)],V:[[215,0,195]]};
       }},
      {n:"중복 제거",k:"직접 해보기",h:"같은 파일을 여러 번 저장하지 않아요",
       b:`<p>같은 5MB 파일을 여러 명이 올렸어요. 한 부만 두는 게 <b>중복 제거</b>예요.</p>`,
       c:S=>{ const raw=S.dup*5, sv=S.dd?5+S.dup*.001:raw; return ctl(range("올린 사람","dup",S.dup,1,50,1,S.dup+"명","1명","50명")+picks("방식","dd",["따로 저장","중복 제거"],S.dd))+`<p>용량 <b>${sv<10?sv.toFixed(2):num(sv)}MB</b> (따로 ${num(raw)}MB). ${S.dd?"원본 1부와 쪽지만 써요.":"그대로 겹쳐 쌓여요."}</p>`; },
       r:`클라우드는 파일 지문(해시)으로 같은 덩어리를 하나로 합쳐요.`,
       scene:S=>{
         const u=part("crowd","usr",-245,0,{n:Math.min(12,S.dup),w:130,d:110});
         const hb=part("hub","chk",-20,0,{m:S.dd?"green":"steel",icon:"hash"});
         const cnt=S.dd?1:Math.min(6,Math.ceil(S.dup/8));
         const dbs=seq(cnt,i=>part("db","db"+i,210,(i-(cnt-1)/2)*82,{w:76,d:76,h:64,m:S.dd?"green":"bad"}));
         return {B:[u,hb,...dbs],L:[under(u,`${S.dup}명`),above(hb,S.dd?"같은 지문 → 1부만":"그대로 복사",{tone:S.dd?"ok":"bad"}),under(dbs[dbs.length-1],S.dd?"5MB + 쪽지":`${num(S.dup*5)}MB`)],
           W:[{...link(u,hb),flow:go2(1.4,"sun",2)},...dbs.map(d=>({...link(hb,d,{at:95}),flow:go2(1.6,S.dd?"green":"bad",1)}))]};
       }},
      {n:"두 번 압축",k:"직접 해보기",h:"압축한 파일을 또 압축하면요?",legend:EX,
       b:`<p>1,000KB 글을 압축하면 320KB가 돼요. 이걸 또 압축하면 더 줄어들까요?</p>`,
       c:S=>ctl(act("reZip",S.re<4?`압축하기 (${S.re+1}회째)`:"원본으로 되돌리기"))+`<p>${[
         "원본 1,000KB예요. 첫 번째 압축을 눌러 보세요.",
         "1회: <b>320KB</b>! 규칙과 반복을 빼서 68% 줄었어요.",
         "2회: <b>321KB</b>! 규칙이 사라져 안 줄고, 포장(머리말) 때문에 커졌어요.",
         "3회: <b>322KB</b>. 겹겹이 포장지만 늘어나요.",
         "4회: <b>323KB</b>. 모든 파일을 무조건 줄이는 압축기는 없어요."
       ][S.re]}</p>`,
       r:`더 짧은 비트 줄은 개수가 모자라서(비둘기집 원리), 어떤 파일이 줄면 다른 파일은 커져요.`,
       scene:S=>{
         const B=RE_SZ.slice(0,S.re+1).map((v,i)=>part("bar","rz"+i,-210+i*105,10,{w:68,d:58,h:Math.max(12,v*.17),m:i===0?"steel":i===1?"green":"bad",grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${i?i+"회":"원본"} ${RE_SZ[i]}KB`,{tone:i===1?"ok":i>=2?"bad":"mute"})),V:[[-210,10,190],[210,10,190]]};
       }},
      {n:"방법 고르기",k:"개념",h:"2장 무손실 압축을 한눈에 정리해요",legend:EX,
       b:`<table class="calc"><tr><th>방법</th><th>노리는 군더더기</th><th>잘 맞는 곳</th></tr><tr><td><b>허프만</b></td><td>글자 빈도 치우침</td><td>빈도가 다른 기호</td></tr><tr><td><b>RLE</b></td><td>같은 값의 긴 연속</td><td>흑백 그림 · 팩스</td></tr><tr><td><b>LZ</b></td><td>앞 구절의 반복</td><td>글 · 소스코드</td></tr><tr><td><b>DEFLATE</b></td><td>LZ + 허프만 합치기</td><td>ZIP · PNG · 웹</td></tr></table><p>군더더기를 뺀 데이터는 한 비트만 틀려도 크게 망가져요. 다음 3장에서는 <b>오류를 찾고 고치는 법</b>을 배워요.</p>`,
       scene:()=>{
         const p1=part("infocode2Node","m1",-225,-55,{lbl:"허프만",m:"acc",fs:14,w:76,d:76,h:32});
         const p2=part("infocode2Board","m2",-55,85,{w:120,d:76,h:14,pix:"11110000000011111111000000001111",cols:8,rows:4});
         const p3=part("drawers","m3",105,-65,{w:92,d:52,h:84});
         const p4=part("pack","m4",245,75,{w:66,d:56,h:48,m:"green",text:"ZIP"});
         return {B:[p1,p2,p3,p4],L:[above(p1,"빈도 → 짧은 비트"),under(p2,"연속 → 개수+값"),above(p3,"반복 → 앞 가리키기"),under(p4,"DEFLATE로 합치기",{tone:"ok"})],
           W:[link(p1,p4,{turn:"y"}),link(p3,p4,{turn:"x"})]};
       }}
    ]
  };
})();
