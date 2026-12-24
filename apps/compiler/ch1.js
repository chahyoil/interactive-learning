"use strict";
/* ═════════ 1장 전용 부품 (이름은 compiler1로 시작) ═════════ */
// 글자 띠: chars(글자 배열), hi(현재 칸), hi2(엿보기 칸), errAt(오류 칸), cuts(자른 경계 위치 배열)
ART.compiler1Strip=(w,d,h,o)=>{
  const m=mat(o,"navy"), ch=o.chars||["2","+","3","*","4"], n=Math.max(1,ch.length);
  const pad=10, cw=(w-pad*2)/n, fs=Math.min(20,Math.max(12,cw*.66)), cuts=new Set(o.cuts||[]);
  let s=cube(0,0,0,w,d,h,m)+onT(3,3,w-6,d-6,h,"#24304a");
  for(let i=0;i<n;i++){
    const cx=pad+i*cw, isErr=o.errAt===i, isHi=o.hi===i, isHi2=o.hi2===i;
    const fill=isErr?"var(--bad-l)":isHi?"var(--sun-l)":isHi2?"#a8dcb6":ch[i]===" "?"#d6dde6":"#fbfdff";
    const tc=isErr?"#7a1c10":ch[i]===" "?"#8a96a8":"#1c2940";
    s+=onT(cx+1.5,8,cw-3,d-16,h,fill,'class="k"');
    s+=word(ch[i]===" "?"␣":ch[i],"T",cx+cw/2,d/2,h,fs,tc,1);
    if(isHi) s+=onF(cx+2,h*.28,cw-4,h*.44,d,"var(--sun)");
    else if(isErr) s+=onF(cx+2,h*.28,cw-4,h*.44,d,"var(--bad)");
    if(cuts.has(i+1)&&i<n-1) s+=line([[cx+cw,4,h+1],[cx+cw,d-4,h+1]],"var(--sun-d)",2.8);
  }
  for(let i=0;i<Math.min(8,Math.floor(w/30));i++) s+=onF(14+i*30,h*.36,8,h*.28,d,"rgba(255,255,255,.22)");
  return s;
};
SIZE.compiler1Strip=[250,54,24];

// 토큰 블록: txt(토큰 글자), tag(종류 표), m(색), st(상태)
ART.compiler1Token=(w,d,h,o)=>{
  const m=mat(o,"white"), dark=m===MAT.navy||m===MAT.acc||m===MAT.bad||m===MAT.violet;
  const band=o.st==="bad"?"var(--bad)":o.band||(m===MAT.sun?"var(--sun-d)":m===MAT.green?"#3b8152":m===MAT.acc?"var(--acc-d)":m===MAT.violet?"#6c52a6":"#35445f");
  const txt=o.txt??"", fs=o.fs||Math.min(20,Math.max(12,(w-14)/Math.max(1,txt.length*.62)));
  let s=cube(0,0,0,w,d,h*.34,MAT.steel)+cube(3,3,h*.3,w-6,d-6,h*.7,m);
  s+=onT(7,7,w-14,d-14,h,"rgba(255,255,255,.22)");
  s+=onF(3,h*.3,w-6,h*.32,d-3,band);
  if(o.tag) s+=word(o.tag,"F",w/2,d-3,h*.46,Math.min(12.5,h*.28),"#fff");
  if(txt) s+=word(txt,"T",w/2,d/2,h,fs,dark?"#fff":"#1c2940",1);
  if(o.st==="bad") s+=ico("x","S",w/2,d/2,h*.8,26,"#fff",3.6);
  return s;
};
SIZE.compiler1Token=[70,54,42];

// 구문 트리 마디: sym(연산자나 숫자), sub(앞면 작은 글), ring(강조 테두리), m(색)
ART.compiler1Node=(w,d,h,o)=>{
  const m=mat(o,"acc"), r=Math.min(w,d)/2-3, x=w/2, y=d/2;
  const dark=m===MAT.navy||m===MAT.acc||m===MAT.bad||m===MAT.violet||m===MAT.green||m===MAT.teal;
  const sym=String(o.sym??""), fs=o.fs||(sym.length>2?14:sym.length>1?17:21);
  let s=(o.ring?disc(x,y,1,r*1.16,o.ring===2?"rgba(180,65,47,.38)":"rgba(238,176,74,.45)",NOL):"");
  s+=cyl(x,y,0,r,h*.34,MAT.steel)+cyl(x,y,h*.3,r*.9,h*.7,m)+disc(x,y,h,r*.74,"rgba(255,255,255,.2)",NOL);
  if(sym) s+=word(sym,"S",x,y,h,fs,dark?"#fff":"#1c2940",1);
  if(o.sub) s+=word(o.sub,"F",x,y+r*.86,h*.48,12.5,dark?"#fff":"#1c2940",1);
  return s;
};
SIZE.compiler1Node=[64,64,40];

/* ═════════ 1-1. 작은 계산기 언어 ═════════ */
const CALCLANG=(()=>{
  const SAMPLES=[
    {name:"계산식",code:"2 + 3 * 4",toks:[["2","숫자","white"],["+","기호","sun"],["3","숫자","white"],["*","기호","sun"],["4","숫자","white"]],out:"14",desc:"숫자와 연산 기호로 값을 구해요. 곱셈부터 계산해 <b>14</b>가 나와요."},
    {name:"변수 저장",code:"let x = 5",toks:[["let","예약","acc"],["x","이름","green"],["=","기호","sun"],["5","숫자","white"]],out:"x ← 5",desc:"<b>let</b>으로 이름표를 붙여 값을 담아 둬요. 다음 줄에서 <code>x</code>를 꺼내 써요."},
    {name:"화면 출력",code:"print x + 1",toks:[["print","예약","acc"],["x","이름","green"],["+","기호","sun"],["1","숫자","white"]],out:"화면: 6",desc:"<b>print</b>는 식의 값을 계산해서 화면에 보여 줘요. <code>x</code>가 5라면 <b>6</b>이 나와요."}
  ];
  // 실제 계산기 언어 한 줄 실행기
  function evalLine(raw,env){
    const s=raw.trim(); if(!s) return {err:"식을 한 줄 입력해 보세요."};
    const ts=[]; let i=0;
    while(i<s.length){
      if(/\s/.test(s[i])){ i++; continue; }
      if(/\d/.test(s[i])){ let j=i; while(/\d/.test(s[j]||"")) j++; ts.push({k:"num",v:+s.slice(i,j),t:s.slice(i,j)}); i=j; continue; }
      if(/[A-Za-z_]/.test(s[i])){ let j=i; while(/[A-Za-z0-9_]/.test(s[j]||"")) j++; const w=s.slice(i,j); ts.push({k:w==="let"||w==="print"?"kw":"id",v:w,t:w}); i=j; continue; }
      if("+-*/=()".includes(s[i])){ ts.push({k:"op",v:s[i],t:s[i]}); i++; continue; }
      return {err:`‘${s[i]}’는 우리 언어에 없는 글자예요.`};
    }
    let p=0; const peek=()=>ts[p], eat=()=>ts[p++];
    const factor=()=>{
      const t=peek(); if(!t) throw "식이 중간에 끝났어요.";
      if(t.k==="num"){ eat(); return t.v; }
      if(t.k==="id"){ eat(); if(!(t.v in env)) throw `이름 ‘${t.v}’를 먼저 let으로 만들어야 해요.`; return env[t.v]; }
      if(t.v==="("){ eat(); const v=expr(); if(peek()?.v!==")") throw "닫는 괄호 ‘)’가 빠져 있어요."; eat(); return v; }
      throw `‘${t.t}’ 자리에 숫자나 이름이 와야 해요.`;
    };
    const term=()=>{ let v=factor(); while(peek()?.v==="*"||peek()?.v==="/"){ const op=eat().v, r=factor(); if(op==="/"&&r===0) throw "0으로는 나눌 수 없어요."; v=op==="*"?v*r:Math.trunc(v/r); } return v; };
    const expr=()=>{ let v=term(); while(peek()?.v==="+"||peek()?.v==="-"){ const op=eat().v, r=term(); v=op==="+"?v+r:v-r; } return v; };
    try{
      if(peek()?.v==="let"){ eat(); const nm=eat(); if(!nm||nm.k!=="id") throw "let 뒤에 변수 이름이 와야 해요."; if(eat()?.v!=="=") throw "이름 뒤에 ‘=’이 와야 해요."; const v=expr(); if(peek()) throw `뒤에 남는 ‘${peek().t}’가 있어요.`; env[nm.v]=v; return {ok:`${nm.v} = ${v}`,kind:"let",val:v,name:nm.v}; }
      if(peek()?.v==="print"){ eat(); const v=expr(); if(peek()) throw `뒤에 남는 ‘${peek().t}’가 있어요.`; return {ok:`출력: ${v}`,kind:"print",val:v}; }
      const v=expr(); if(peek()) throw `뒤에 남는 ‘${peek().t}’가 있어요.`; return {ok:`값: ${v}`,kind:"expr",val:v};
    }catch(e){ return {err:String(e)}; }
  }
  const PROG=[
    {code:"let a = 4",note:"이름표 <b>a</b>에 숫자 4를 담아요.",env:{a:4},out:"–"},
    {code:"let b = a * 3",note:"저장소에서 a(4)를 꺼내 3을 곱해 <b>b = 12</b>를 담아요.",env:{a:4,b:12},out:"–"},
    {code:"print b + 2",note:"b(12)에 2를 더해 화면에 <b>14</b>를 보여 줘요.",env:{a:4,b:12},out:"14"}
  ];
  const STAGES=[
    {nm:"1. 글자 줄",sub:"그냥 이어진 글자",desc:"아직 컴퓨터에는 <b>‘2’, ‘+’, ‘3’, ‘*’, ‘4’</b> 다섯 글자일 뿐이에요."},
    {nm:"2. 토큰 자르기",sub:"의미 있는 조각",desc:"공백을 빼고 숫자·기호·이름 조각(<b>토큰</b>)으로 잘라요. 다음 레슨에서 배워요."},
    {nm:"3. 구문 트리",sub:"계산 순서 나무",desc:"곱셈을 아래 가지에 놓아 계산 순서를 담은 <b>나무</b>로 엮어요. 1장의 목표예요."},
    {nm:"4. 다듬고 기계어",sub:"CPU가 실행",desc:"뜻을 확인하고 줄인 뒤 기계어로 바꿔요. 2~3장에서 이어서 배워요."}
  ];
  const AMB=[
    {nm:"사람 말",txt:"웃는 친구의 동생",ways:2,desc:"친구가 웃는지, 동생이 웃는지 <b>두 가지</b>로 읽혀요. 사람은 상황으로 짐작해요."},
    {nm:"2 + 3 * 4",txt:"2 + 3 * 4",ways:1,val:"14",desc:"곱셈이 먼저라는 규칙 덕분에 뜻이 <b>14 하나</b>로 딱 정해져요."},
    {nm:"(2 + 3) * 4",txt:"(2 + 3) * 4",ways:1,val:"20",desc:"괄호를 둘러 순서를 바꾸면 이번엔 <b>20 하나</b>로 정해져요."}
  ];
  const ct=n=>20+n*1, it=n=>n*4; // 컴파일(미리 20ms + 실행 1ms) vs 인터프리터(바로 실행 4ms)
  return {id:"calc-lang",title:"작은 계산기 언어",sub:"컴퓨터가 알아듣는 아주 작은 언어를 만들고 번역 지도를 살펴봐요.",legend:EX,key:"컴파일러 인터프리터 문법 언어 토큰 구문 트리",
    init:()=>({step:0,kind:0,env:{x:5},log:[{c:"note",t:"예시: 2+3*4, let a=6, print a*2"}],last:"준비",ln:0,stg:0,amb:0,way:0,runs:10}),
    enter:S=>{ if(S.step===3) S.ln=0; },
    acts:{
      run:(S,raw)=>{ const r=evalLine(raw,S.env); S.log=[...S.log.slice(-2),{c:"cmd",t:raw.trim()||"(빈 줄)"},r.err?{c:"err",t:r.err}:{c:"out",t:r.ok}]; S.last=r.err?"오류":r.ok; },
      stepLine:S=>{ S.ln=(S.ln+1)%4; },
      resetLine:S=>{ S.ln=0; }
    },
    goals:[["글자는 아직 계산이 아니에요",0],["우리 언어의 세 가지 문장",1],["직접 한 줄 실행해 보기",2],["번역 네 단계 한눈에",4],["뜻이 하나인 이유",5],["미리 번역 vs 바로 실행",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["글자 수","5개",0],["컴퓨터의 이해","아직 0%",1]];
      if(s===1) return [["문장 종류",SAMPLES[S.kind].name,0],["결과",SAMPLES[S.kind].out,1]];
      if(s===2) return [["저장된 변수",Object.keys(S.env).length+"개",0],["마지막 결과",S.last,1]];
      if(s===3) return [["실행한 줄",`${S.ln} / 3줄`,0],["화면 출력",S.ln>=3?"14":"–",1]];
      if(s===4) return [["지금 단계",STAGES[S.stg].nm,1],["목표 식","2 + 3 * 4",0]];
      if(s===5) return [["읽히는 뜻",AMB[S.amb].ways+"가지",1]];
      return [["미리 번역",ct(S.runs)+"ms",ct(S.runs)<=it(S.runs)?1:0],["바로 실행",it(S.runs)+"ms",it(S.runs)<ct(S.runs)?1:0]];
    },
    steps:[
      {n:"글자일 뿐",k:"개념",h:"컴퓨터는 이어진 글자만 봐요",
       b:`<p>사람 눈에는 <code>2 + 3 * 4</code>가 계산식으로 보이지만, 컴퓨터에는 그저 <b>글자 5개</b>가 줄 선 띠예요.</p><p>어디가 숫자고 무엇을 먼저 계산할지 번역해 줘야 비로소 계산할 수 있어요.</p>`,
       r:`우리가 키보드로 친 코드도 파일 안에서는 글자 번호(문자 코드)가 줄줄이 적힌 띠로 저장돼요.`,
       scene:()=>{ const lp=part("laptop","lp",-230,0,{text:"2+3*4",fs:18,ui:"blank"}), st=part("compiler1Strip","st",10,0,{chars:["2","+","3","*","4"],w:220}), cp=part("chip","cpu",245,0,{text:"?",fs:26,m:"steel"}); return {B:[lp,st,cp],L:[under(lp,"사람이 친 코드"),above(st,"그냥 글자 5개",{tone:"sun"}),under(cp,"아직 모르는 CPU")],W:[link(lp,st,{flow:go2(1.8)}),{...link(st,cp),tone:"cut"}]}; }},
      {n:"세 가지 문장",k:"직접 해보기",h:"우리 언어는 문장이 세 가지예요",
       b:`<p>이 앱 전체에서 쓰는 장난감 계산기 언어예요. 숫자, 이름, 사칙연산, 괄호, <b>let</b>, <b>print</b>만 있어요.</p>`,
       c:S=>{ const k=SAMPLES[S.kind]; return ctl(picks("문장 고르기","kind",SAMPLES.map(x=>x.name),S.kind))+`<p>${k.desc}</p>`; },
       r:`작은 언어지만 번역기가 하는 핵심 일(자르기·엮기·확인·기계어)을 모두 겪어 볼 수 있어요.`,
       scene:S=>{ const k=SAMPLES[S.kind], st=part("compiler1Strip","st",-180,-95,{chars:k.code.split(""),w:Math.max(180,k.code.length*20)}), ts=k.toks.map(([txt,tag,m],i)=>part("compiler1Token","t"+i,-190+i*76,65,{txt,tag,m,w:66,delay:i*40})), mn=part("monitor","mn",225,0,{text:k.out,fs:17}); return {B:[st,...ts,mn],L:[above(st,k.code,{tone:"sun"}),under(mn,"실행 결과")],W:[link(st,mn,{turn:"x",flow:go2(1.6,"green")})],V:[[-260,-120,0],[270,110,0]]}; }},
      {n:"직접 써 보기",k:"직접 해보기",h:"한 줄을 입력해 바로 돌려 봐요",legend:SIM,
       b:`<p>아래 단추를 누르거나 식을 직접 쳐 보세요. 작은 번역기가 문장을 읽어 값을 계산해요.</p>`,
       c:S=>ctl(chips("눌러서 실행","run",["2 + 3 * 4","let a = 6","print a * 2 + 1"])+GAP+term(S.log,"run",">")),
       scene:S=>{ const ks=Object.entries(S.env).slice(0,4), lp=part("laptop","lp",-245,0,{text:">_",fs:22,ui:"blank"}), hb=part("hub","hb",-30,0,{icon:"gear",m:"acc"}), mn=part("monitor","mn",215,0,{text:S.last,fs:15,st:S.last==="오류"?"bad":"ok"}), vs=ks.map(([k,v],i)=>part("compiler1Token","v"+i,-110+i*80,145,{txt:`${k}=${v}`,tag:"변수",m:"green",w:72})); return {B:[lp,hb,mn,...vs],L:[under(lp,"입력"),above(hb,"작은 번역기"),under(mn,"결과")],W:[link(lp,hb,{flow:go2(1.4)}),link(hb,mn,{flow:go2(1.4,S.last==="오류"?"bad":"green")})],V:[[-260,-40,0],[260,175,0]]}; }},
      {n:"여러 줄 흐름",k:"직접 해보기",h:"변수를 만들고 다음 줄에서 써요",legend:SIM,
       b:`<p>한 줄씩 차례대로 실행해요. 앞 줄에서 <b>let</b>으로 담은 값은 뒤 줄에서 이름만 불러 꺼내 써요.</p>`,
       c:S=>ctl(act("stepLine",S.ln>=3?"처음부터 다시":`${S.ln+1}번째 줄 실행`)+act("resetLine","비우기",1))+`<p>${!S.ln?"아직 실행 전이에요. 단추를 눌러 1번째 줄부터 따라가 보세요.":`<b>${S.ln}번째 줄</b> <code>${PROG[S.ln-1].code}</code>: ${PROG[S.ln-1].note}`}</p>`,
       scene:S=>{ const cur=S.ln?PROG[S.ln-1]:null, lines=PROG.map((p,i)=>part("compiler1Strip","l"+i,-205,-110+i*95,{chars:p.code.split(""),w:210,hi:S.ln===i+1?0:-1,m:S.ln===i+1?"sun":S.ln>i+1?"teal":"navy"})), env=cur?Object.entries(cur.env):[], shelf=part("pad","sh",125,-60,{w:190,d:105,h:10}), vs=env.map(([k,v],i)=>part("compiler1Token","ev"+i,80+i*90,-60,{z:10,txt:`${k}=${v}`,tag:"변수",m:"green",w:76})), mn=part("monitor","mn",125,105,{text:cur?cur.out:"–",fs:22,st:S.ln>=3?"ok":"off"}); return {B:[...lines,shelf,...vs,mn],L:[above(lines[0],"3줄 프로그램"),above(shelf,"변수 상자",{tone:"mute"}),under(mn,"출력 화면")],W:S.ln?[link(lines[S.ln-1],S.ln>=3?mn:shelf,{flow:go2(1.3,"sun")})]:[],V:[[-310,-140,0],[240,160,0]]}; }},
      {n:"번역 지도",k:"직접 해보기",h:"글자에서 기계어까지 네 단계예요",
       b:`<p>글자를 기계어로 바꾸는 프로그램을 <b>컴파일러</b>라고 해요. 한 번에 못 바꾸고 네 단계를 거쳐요.</p>`,
       c:S=>ctl(picks("단계 살펴보기","stg",["1. 글자","2. 토큰","3. 나무","4. 기계어"],S.stg))+`<p>${STAGES[S.stg].desc}</p>`,
       r:`단계마다 일을 깔끔하게 나누면, 새 언어를 붙이거나 다른 CPU로 바꾸기가 쉬워져요.`,
       scene:S=>{ const X=[-265,-90,90,265], Y=[-30,45,-30,45], a=part("compiler1Strip","s0",X[0],Y[0],{chars:["2","+","3","*","4"],w:126,m:S.stg===0?"sun":"navy",z:S.stg===0?14:0}), b=part("compiler1Token","s1",X[1],Y[1],{txt:"3*4",tag:"토큰",w:76,m:S.stg===1?"sun":"white",z:S.stg===1?14:0}), c=part("compiler1Node","s2",X[2],Y[2],{sym:"+",m:S.stg===2?"sun":"acc",ring:S.stg===2?1:0,z:S.stg===2?14:0}), d=part("chip","s3",X[3],Y[3],{text:"14",m:S.stg===3?"sun":"steel",z:S.stg===3?14:0}), all=[a,b,c,d]; return {B:all,L:all.map((p,i)=>i%2?under(p,STAGES[i].nm,{tone:i===S.stg?"sun":"mute"}):above(p,STAGES[i].nm,{tone:i===S.stg?"sun":"mute"})),W:[0,1,2].map(i=>link(all[i],all[i+1],{flow:i<S.stg?go2(1.3,"green"):i===S.stg?go2(1.3,"sun"):null})),V:[[-330,-80,0],[330,100,0]]}; }},
      {n:"뜻은 하나",k:"직접 해보기",h:"코드는 뜻이 하나로 정해져요",
       b:`<p>사람 말은 눈치로 뜻을 맞히지만, 컴퓨터는 추측하지 않아 규칙으로 <b>뜻을 하나</b>로 고정해요.</p>`,
       c:S=>{ const a=AMB[S.amb]; return ctl(picks("문장 고르기","amb",AMB.map(x=>x.nm),S.amb))+`<p>${a.desc}</p>`; },
       r:`뜻이 둘로 갈리는 문법을 모호한 문법이라고 해요. 언어는 모호함이 없게 짜요.`,
       scene:S=>{ const a=AMB[S.amb], src=part("doc","src",-230,0,{w:58,d:22,h:76,m:a.ways>1?"bad":"white"});
         if(a.ways>1){ const d1=part("pack","d1",140,-100,{w:115,d:60,h:44,text:"친구가 웃음",fs:14,m:"bad"}), d2=part("pack","d2",140,100,{w:115,d:60,h:44,text:"동생이 웃음",fs:14,m:"bad"}); return {B:[src,d1,d2],L:[above(src,a.txt,{tone:"bad"}),above(d1,"뜻 1?",{tone:"bad"}),under(d2,"뜻 2?",{tone:"bad"})],W:[link(src,d1,{at:-50,tone:"cut"}),link(src,d2,{at:-50,tone:"cut"})]}; }
         const nd=part("compiler1Node","nd",140,0,{sym:a.val,m:"green",w:76,d:76,h:46,ring:1}); return {B:[src,nd],L:[above(src,a.txt,{tone:"sun"}),above(nd,"뜻이 하나뿐!",{tone:"ok"})],W:[link(src,nd,{flow:go2(1.3,"green")})]}; }},
      {n:"두 가지 길",k:"직접 해보기",h:"미리 번역할까요, 바로 돌릴까요?",legend:"번역 20ms·실행 1ms와 바로 실행 4ms로 계산한 예시예요.",
       b:`<p>미리 번역하는 쪽이 <b>컴파일러</b>, 바로 읽으며 돌리는 쪽이 <b>인터프리터</b>예요.</p>`,
       c:S=>ctl(range("같은 코드를 돌리는 횟수","runs",S.runs,1,20,1,S.runs+"번","1번","20번"))+`<p>${ct(S.runs)<it(S.runs)?`${S.runs}번 돌리면 미리 번역(<b>${ct(S.runs)}ms</b>)이 바로 실행(${it(S.runs)}ms)보다 빨라요.`:ct(S.runs)===it(S.runs)?`두 방식의 시간이 비슷해지는 지점이에요.`:`${S.runs}번만 돌릴 때는 바로 실행(<b>${it(S.runs)}ms</b>)이 번역 기다림이 없어 빨라요.`}</p>`,
       r:`C·Rust는 미리 번역하고 Python은 바로 읽어요. 4장에서 절충안(JIT)도 배워요.`,
       scene:S=>{ const c=ct(S.runs), t=it(S.runs), mx=80, b1=part("bar","b1",-120,0,{w:84,d:74,h:10+c/mx*170,m:c<=t?"sun":"acc",grow:1}), b2=part("bar","b2",120,0,{w:84,d:74,h:10+t/mx*170,m:t<c?"sun":"violet",grow:1}); return {B:[b1,b2],L:[above(b1,`미리 번역 ${c}ms`,{tone:c<=t?"ok":"mute"}),under(b1,"컴파일러"),above(b2,`바로 실행 ${t}ms`,{tone:t<c?"ok":"mute"}),under(b2,"인터프리터")],V:[[0,0,195]]}; }}
    ]};
})();

/* ═════════ 1-2. 글자를 토큰으로 ═════════ */
const LEXER=(()=>{
  const SAMPLE="let sum = 12 + x", TOK2=[["let","예약","acc"],["sum","이름","green"],["=","기호","sun"],["12","숫자","white"],["+","기호","sun"],["x","이름","green"]];
  const KINDS=[["전체",null],["숫자","숫자"],["이름","이름"],["기호","기호"],["예약어","예약"]];
  const SRC3="let a = 12 + 3";
  // 실제 한 칸씩 토큰화 (3단계)
  function scanUpTo(src,limit){
    const toks=[], cuts=[]; let i=0, cur=0;
    while(i<src.length&&i<limit){
      if(src[i]===" "){ i++; continue; }
      const st=i;
      if(/\d/.test(src[i])){ while(i<src.length&&/\d/.test(src[i])) i++; if(i<=limit){ toks.push({txt:src.slice(st,i),tag:"숫자",m:"white"}); cuts.push(i); } }
      else if(/[a-z]/.test(src[i])){ while(i<src.length&&/[a-z0-9]/.test(src[i])) i++; if(i<=limit){ const w=src.slice(st,i); toks.push({txt:w,tag:w==="let"?"예약":"이름",m:w==="let"?"acc":"green"}); cuts.push(i); } }
      else { i++; toks.push({txt:src[st],tag:"기호",m:"sun"}); cuts.push(i); }
      cur=i;
    }
    return {toks,cuts,cur};
  }
  const MUNCH=[
    {code:"a < 5",peek:" ",res:[["a","이름","green"],["<","기호","sun"],["5","숫자","white"]],hi:2,hi2:3,desc:"‘<’ 다음이 공백이라서 <b>‘<’ 하나</b>로 자르고 넘어가요."},
    {code:"a <= 5",peek:"=",res:[["a","이름","green"],["<=","기호","sun"],["5","숫자","white"]],hi:2,hi2:3,desc:"‘<’ 다음이 ‘=’이라서 둘을 묶어 <b>‘<=’ 하나</b>로 잘라요."},
    {code:"a < = 5",peek:" ",res:[["a","이름","green"],["<","기호","sun"],["=","기호","sun"],["5","숫자","white"]],hi:2,hi2:3,desc:"사이에 공백이 끼면 ‘<’와 ‘=’ <b>두 토큰</b>으로 따로 잘려요."}
  ];
  const NUMS=["345","208","1904"];
  const digitSteps=str=>{ const out=[{d:"시작",v:0,eq:"0"}]; let v=0; for(const c of str){ const d=+c, nv=v*10+d; out.push({d:c,v:nv,eq:`${v} × 10 + ${d} = ${nv}`}); v=nv; } return out; };
  const WORDS=[
    {w:"let",kw:1,desc:"사전에 있는 말이에요. 변수 선언을 알리는 <b>예약어</b> 토큰이 돼요."},
    {w:"print",kw:1,desc:"사전에 있는 말이에요. 출력을 알리는 <b>예약어</b> 토큰이 돼요."},
    {w:"letter",kw:0,desc:"앞에 let이 들어 있지만 가장 길게 읽어 한 덩어리 <b>이름</b>이 돼요."},
    {w:"x1",kw:0,desc:"글자로 시작하고 뒤에 숫자가 붙었어요. 사전에 없으니 <b>이름</b>이에요."}
  ];
  const BADS=[
    {code:"2 + 3 * 4",ok:1,errAt:-1,toks:["2","+","3","*","4"],msg:"모든 글자가 규칙에 맞아요. 토큰 <b>5개</b>를 무사히 잘랐어요."},
    {code:"2 @ 3",ok:0,errAt:2,toks:["2"],msg:"3번째 칸의 <b>‘@’</b>는 우리 언어에 없는 글자라 여기서 멈춰요."},
    {code:"let x = 5$",ok:0,errAt:9,toks:["let","x","=","5"],msg:"10번째 칸의 <b>‘$’</b>에서 막혔어요. 앞의 4개만 읽고 오류를 알려요."},
    {code:"12 + #1",ok:0,errAt:5,toks:["12","+"],msg:"6번째 칸의 <b>‘#’</b>는 기호 목록에 없어요. 바로 위치를 짚어 줘요."}
  ];
  return {id:"lexer",title:"글자를 토큰으로",sub:"이어진 글자 띠를 공백과 규칙에 따라 의미 있는 조각으로 잘라요.",legend:SIM,key:"렉서 토큰 공백 최장 일치 예약어 어휘 분석",
    init:()=>({step:0,k:0,pos:0,mc:1,ni:0,nd:3,wi:0,bi:1}),
    enter:S=>{ if(S.step===2) S.pos=0; if(S.step===4) S.nd=NUMS[S.ni].length; },
    changed:(S,k)=>{ if(k==="ni") S.nd=NUMS[S.ni].length; },
    acts:{
      stepPos:S=>{ if(S.pos>=SRC3.length) return false; S.pos++; while(S.pos<SRC3.length&&SRC3[S.pos-1]===" ") S.pos++; },
      resetPos:S=>{ S.pos=0; }
    },
    goals:[["공백으로 낱말 경계 찾기",0],["토큰의 네 가지 종류",1],["직접 글자 띠 자르기",2],["가장 길게 읽기 규칙",3],["글자를 숫자로 쌓기",4],["예약어와 변수 이름 구분",5],["모르는 글자 잡아내기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원래 글자","9칸",0],["잘린 토큰","4개",1]];
      if(s===1){ const t=KINDS[S.k][1]; return [["고른 종류",KINDS[S.k][0],0],["해당 토큰",(t?TOK2.filter(x=>x[1]===t).length:TOK2.length)+"개",1]]; }
      if(s===2){ const r=scanUpTo(SRC3,S.pos); return [["읽은 위치",`${S.pos} / ${SRC3.length}칸`,0],["완성 토큰",r.toks.length+"개",1]]; }
      if(s===3) return [["엿본 다음 글자",MUNCH[S.mc].peek===" "?"공백":`‘${MUNCH[S.mc].peek}’`,0],["토큰 수",MUNCH[S.mc].res.length+"개",1]];
      if(s===4){ const st=digitSteps(NUMS[S.ni])[S.nd]; return [["지금 값",num(st.v),1],["읽은 자릿수",`${S.nd} / ${NUMS[S.ni].length}자리`,0]]; }
      if(s===5) return [["읽은 낱말",WORDS[S.wi].w,0],["분류",WORDS[S.wi].kw?"예약어":"변수 이름",1]];
      return [["검사 결과",BADS[S.bi].ok?"정상":"오류 발생",1],["문제 칸",BADS[S.bi].ok?"없음":(BADS[S.bi].errAt+1)+"번째 칸",0]];
    },
    steps:[
      {n:"공백과 경계",k:"개념",h:"공백을 건너뛰며 낱말을 잘라요",legend:EX,
       b:`<p>글자 줄을 의미 있는 가장 작은 조각으로 자르는 일을 <b>어휘 분석</b>, 그 조각을 <b>토큰</b>이라고 해요.</p><p>공백은 낱말 사이를 가르는 울타리 역할을 하고, 자른 뒤에는 버려요.</p>`,
       r:`기호(+ * =)는 공백이 없어도 앞뒤와 성격이 달라서 렉서가 저절로 경계를 찾을 수 있어요.`,
       scene:()=>{ const st=part("compiler1Strip","st",-10,-105,{chars:"let x = 5".split(""),w:270,cuts:[3,5,7]}), b=part("belt","bl",-10,15,{w:280,d:50,h:24}), ts=[["let","예약","acc"],["x","이름","green"],["=","기호","sun"],["5","숫자","white"]].map(([txt,tag,m],i)=>part("compiler1Token","t"+i,-135+i*90,110,{txt,tag,m,delay:i*50})); return {B:[st,b,...ts],L:[above(st,"글자 띠 (공백 3칸 포함)"),under(ts[1],"토큰 4개 (공백 제거)",{tone:"sun"})],W:[link(st,b,{flow:go2(1.5,"sun")})],V:[[-190,-135,0],[190,160,0]]}; }},
      {n:"토큰 종류",k:"직접 해보기",h:"토큰마다 종류 이름표를 붙여요",
       b:`<p>잘라 낸 토큰에는 글자뿐 아니라 <b>종류 이름표</b>가 같이 붙어요. 그래야 다음 단계가 구조를 알 수 있어요.</p>`,
       c:S=>ctl(picks("종류 골라 보기","k",KINDS.map(x=>x[0]),S.k))+`<p>${["모두 6개 토큰이에요. 종류를 눌러 해당 토큰만 띄워 보세요.","숫자 <code>12</code>는 계산할 값이에요.","<code>sum</code>과 <code>x</code>는 값을 담는 변수 이름이에요.","<code>=</code>과 <code>+</code>는 동작을 뜻하는 기호예요.","<code>let</code>은 언어에 뜻이 미리 정해진 예약어예요."][S.k]}</p>`,
       r:`실제 컴파일러에서도 토큰은 보통 (종류, 글자, 줄·칸 위치) 세 정보를 한 묶음으로 들고 다녀요.`,
       scene:S=>{ const want=KINDS[S.k][1], ts=TOK2.map(([txt,tag,m],i)=>{ const on=!want||tag===want; return part("compiler1Token","tk"+i,-205+i*82,0,{txt,tag,m:on?m:"off",z:on&&want?24:0,w:66}); }); return {B:ts,L:[above(ts[2],want?`‘${KINDS[S.k][0]}’ 토큰만 강조`:"let sum = 12 + x",{tone:want?"sun":"mute"})],V:[[-260,-40,0],[260,60,0]]}; }},
      {n:"직접 자르기",k:"직접 해보기",h:"글자 띠를 따라 직접 잘라 봐요",
       b:`<p><b>렉서</b>는 왼쪽에서 한 글자씩 읽으며 같은 성격끼리 묶어요. 공백을 만나면 건너뛰어요.</p>`,
       c:S=>{ const r=scanUpTo(SRC3,S.pos); return ctl(playBtn("stepPos","차례로 자르기",480)+act("stepPos","한 칸 읽기",1)+act("resetPos","처음부터",1))+`<p>${!S.pos?"재생이나 ‘한 칸 읽기’를 눌러 보세요.":S.pos>=SRC3.length?`끝까지 읽었어요! 14글자가 토큰 <b>${r.toks.length}개</b>로 정리됐어요.`:`지금 ${S.pos}번째 칸 <code>${SRC3[S.pos-1]===" "?"(공백)":SRC3[S.pos-1]}</code>를 읽었어요. 숫자 12처럼 이어진 글자는 한 묶음이 돼요.`}</p>`; },
       scene:S=>{ const r=scanUpTo(SRC3,S.pos), st=part("compiler1Strip","st",0,-85,{chars:SRC3.split(""),w:360,hi:S.pos>0?S.pos-1:-1,cuts:r.cuts}), ts=r.toks.map((t,i)=>part("compiler1Token","tk"+i,-200+i*80,85,{txt:t.txt,tag:t.tag,m:t.m,w:66})); return {B:[st,...ts],L:[above(st,"원본 글자 띠",{tone:"sun"}),{id:"out",x:0,y:150,z:0,dy:22,text:r.toks.length?`잘린 토큰 ${r.toks.length}개`:"아직 자른 토큰 없음",tone:r.toks.length?"ok":"mute"}],V:[[-240,-120,0],[240,175,0]]}; }},
      {n:"가장 길게",k:"직접 해보기",h:"`<`와 `<=`는 한 글자 더 보고 잘라요",
       b:`<p><code>&lt;</code>를 보자마자 자르면 <code>&lt;=</code>를 못 읽어요. 그래서 <b>가능한 한 가장 길게</b> 묶는 규칙을 써요.</p>`,
       c:S=>{ const m=MUNCH[S.mc]; return ctl(picks("입력 고르기","mc",MUNCH.map(x=>x.code),S.mc))+`<p>${m.desc}</p>`; },
       r:`이 규칙을 최장 일치(maximal munch)라고 해요. ‘==’, ‘!=’, ‘>=’ 같은 두 글자 기호도 똑같이 읽어요.`,
       scene:S=>{ const m=MUNCH[S.mc], st=part("compiler1Strip","st",-165,-70,{chars:m.code.split(""),w:210,hi:m.hi,hi2:m.hi2}), eye=part("hub","eye",-10,0,{icon:"eye",m:"sun",w:84,d:74,h:34}), ts=m.res.map(([txt,tag,c],i)=>part("compiler1Token","r"+i,145+i*74,75,{txt,tag,m:c,w:62,delay:i*40})); return {B:[st,eye,...ts],L:[above(st,"다음 글자 엿보기",{tone:"sun"}),under(eye,"최장 일치"),above(ts[1],`결과 ${m.res.length}개`,{tone:"ok"})],W:[link(st,eye,{flow:go2(1.4,"sun")}),link(eye,ts[0],{flow:go2(1.4,"green")})],V:[[-280,-105,0],[350,120,0]]}; }},
      {n:"숫자 쌓기",k:"직접 해보기",h:"글자 조각을 진짜 숫자로 쌓아요",
       b:`<p>한 자리씩 읽으며 <b>앞 값 × 10 + 새 자리</b>로 진짜 숫자를 만들어요.</p>`,
       c:S=>{ const str=NUMS[S.ni], st=digitSteps(str)[S.nd]; return ctl(picks("숫자 고르기","ni",NUMS,S.ni)+range("읽은 자릿수","nd",S.nd,0,str.length,1,`${S.nd}자리`,"0","끝"))+`<p>${S.nd?`계산: <b>${st.eq}</b>`:"슬라이더로 자릿수가 쌓이는 과정을 보세요."}</p>`; },
       r:`글자 ‘0’의 코드값(48)을 빼서 한 자리 숫자를 얻은 뒤 10을 곱해 쌓아요.`,
       scene:S=>{ const str=NUMS[S.ni], st=digitSteps(str)[S.nd], mx=+str, strip=part("compiler1Strip","st",-185,0,{chars:str.split(""),w:Math.max(150,str.length*44),hi:S.nd-1}), cpu=part("chip","cp",25,0,{text:"×10+",fs:18,m:"sun"}), bar=part("bar","br",225,0,{w:76,d:66,h:8+(st.v/mx)*165,m:"acc",grow:1}); return {B:[strip,cpu,bar],L:[under(strip,`글자 "${str}"`),under(cpu,"자릿수 쌓기"),above(bar,`값 ${num(st.v)}`,{tone:"sun"})],W:[link(strip,cpu,{flow:S.nd?go2(1.3,"sun"):null}),link(cpu,bar,{flow:S.nd?go2(1.3,"green"):null})],V:[[225,0,190]]}; }},
      {n:"예약어 구분",k:"직접 해보기",h:"먼저 낱말을 다 읽고 사전에서 찾아요",
       b:`<p><code>let</code>과 <code>letter</code>는 앞 세 글자가 같아요. 렉서는 <b>낱말 끝까지 다 읽은 뒤</b> 예약어 사전을 뒤져요.</p>`,
       c:S=>{ const w=WORDS[S.wi]; return ctl(picks("낱말 고르기","wi",WORDS.map(x=>x.w),S.wi))+`<p>${w.desc}</p>`; },
       r:`그래서 변수 이름으로 let이나 print 같은 예약어는 쓸 수 없지만, letter나 print1은 쓸 수 있어요.`,
       scene:S=>{ const w=WORDS[S.wi], tk=part("compiler1Token","w",-235,0,{txt:w.w,tag:"낱말",m:"white",w:88}), dic=part("drawers","dic",-20,0,{r:3,c:2,open:w.kw?0:-1,w:104,d:60,h:96}), b1=part("compiler1Token","kw",215,-95,{txt:w.kw?w.w:"–",tag:"예약어",m:w.kw?"sun":"off",w:88}), b2=part("compiler1Token","id",215,95,{txt:w.kw?"–":w.w,tag:"이름",m:w.kw?"off":"green",w:88}); return {B:[tk,dic,b1,b2],L:[under(tk,"끝까지 읽음"),above(dic,"예약어 사전"),above(b1,"예약어",{tone:w.kw?"sun":"mute"}),under(b2,"변수 이름",{tone:w.kw?"mute":"ok"})],W:[link(tk,dic,{flow:go2(1.3)}),link(dic,b1,{at:95,flow:w.kw?go2(1.3,"sun"):null}),link(dic,b2,{at:95,flow:w.kw?null:go2(1.3,"green")})]}; }},
      {n:"잘못된 글자",k:"직접 해보기",h:"우리 언어에 없는 글자를 잡아요",
       b:`<p>어느 규칙에도 안 맞는 낯선 글자가 나오면 렉서가 바로 멈추고 <b>어휘 오류</b>를 알려 줘요.</p>`,
       c:S=>{ const b=BADS[S.bi]; return ctl(picks("입력 고르기","bi",BADS.map(x=>x.code),S.bi))+`<p>${b.msg}</p>`; },
       r:`따옴표를 닫지 않은 문자열이나 잘못된 숫자(예: 12abc)도 렉서 단계에서 가장 먼저 잡혀요.`,
       scene:S=>{ const b=BADS[S.bi], st=part("compiler1Strip","st",-60,-85,{chars:b.code.split(""),w:Math.max(210,b.code.length*28),errAt:b.errAt}), br=part("breaker","br",225,0,{open:b.ok?0:1}), ts=b.toks.map((t,i)=>part("compiler1Token","t"+i,-210+i*76,90,{txt:t,tag:"통과",m:"green",w:64})); return {B:[st,...ts,br],L:[above(st,b.ok?"모두 정상 글자":`${b.errAt+1}번째 칸에서 막힘`,{tone:b.ok?"ok":"bad"}),under(br,b.ok?"통과":"렉서 멈춤",{tone:b.ok?"ok":"bad"})],W:[{...link(st,br,{turn:"x"}),tone:b.ok?"road":"cut"}],V:[[-260,-120,0],[275,140,0]]}; }}
    ]};
})();

/* ═════════ 1-3. 토큰에서 문장 만들기 ═════════ */
const PARSE=(()=>{
  const xy=(c,r)=>[c+r,r-c]; // 화면 가로 c, 세로 r → 등각 (x,y)
  const nd=(id,c,r,o={})=>part("compiler1Node",id,...xy(c,r),o);
  const TD=[
    {nm:"시작",desc:"아직 펼치기 전이에요. 가장 큰 틀인 <b>문장</b> 하나에서 출발해요."},
    {nm:"문장 규칙",desc:"첫 토큰이 <code>let</code>이라 <b>let 이름 = 식</b> 규칙을 꺼내요."},
    {nm:"이름 맞추기",desc:"<code>let</code>, <code>x</code>, <code>=</code> 세 토큰이 차례대로 딱 맞았어요."},
    {nm:"식 펼치기",desc:"남은 <code>식</code>을 <b>항 + 항</b>으로 한 번 더 펼쳐요."},
    {nm:"완성!",desc:"<code>2</code>, <code>+</code>, <code>3</code>이 모두 맞아서 문장 하나가 완성됐어요."}
  ];
  // 3단계: 직접 규칙 고르기 (목표: print 2 + 3)
  const PUZ=[
    {at:"문장",opts:["let 이름 = 식","print 식","식"],ans:1,hint:"첫 토큰이 print예요. print로 시작하는 규칙을 골라 보세요!"},
    {at:"식",opts:["항","항 + 항","항 * 항"],ans:1,hint:"토큰 사이에 ‘+’가 보여요. 더하기로 나누는 규칙이 맞아요!"},
    {at:"항(왼쪽·오른쪽)",opts:["숫자 2와 3","이름 x와 y","괄호 (식)"],ans:0,hint:"남은 토큰이 숫자 2와 3이에요. 숫자로 채워 마무리해요!"}
  ];
  const PEEK=[
    {tok:"let",tag:"예약",rule:"let 이름 = 식",idx:0,desc:"첫 토큰이 <code>let</code>이면 바로 <b>변수 선언 문장</b>이에요."},
    {tok:"print",tag:"예약",rule:"print 식",idx:1,desc:"첫 토큰이 <code>print</code>이면 바로 <b>출력 문장</b>이에요."},
    {tok:"2",tag:"숫자",rule:"식 (항 + 항)",idx:2,desc:"숫자나 <code>(</code>로 시작하면 바로 <b>계산식</b> 규칙으로 들어가요."},
    {tok:"(",tag:"괄호",rule:"식 (괄호 인수)",idx:2,desc:"여는 괄호도 계산식의 시작이에요. 다음 토큰 하나면 충분해요!"}
  ];
  const PARENS=["(2 + 3)","((1 + 2) * 3)","((1 + 2)","1 + 2)"];
  function depthTrace(str){
    const ch=str.replace(/\s+/g,"").split(""); let d=0, bad=0; const out=[{d:0,bad:0,ch:""}];
    for(const c of ch){ if(c==="(") d++; else if(c===")"){ d--; if(d<0) bad=1; } out.push({d,bad,ch:c}); }
    return {ch,out,endBad:bad||d!==0,finalD:d,neg:bad};
  }
  const BT=[
    {code:"x = 5",toks:["x","=","5"],want:0},
    {code:"x + 5",toks:["x","+","5"],want:1}
  ];
  const FNS=[
    {nm:"parseStmt()",calls:"let / print / 식",desc:"문장의 첫 토큰을 보고 <code>let</code>, <code>print</code>, 또는 <code>parseExpr()</code>를 불러요."},
    {nm:"parseExpr()",calls:"항 (+ − 항)*",desc:"<code>parseTerm()</code>을 부른 뒤, 뒤에 <code>+</code>나 <code>−</code>가 있으면 반복해 엮어요."},
    {nm:"parseFactor()",calls:"숫자 | ( 식 )",desc:"숫자면 바로 돌려주고, <code>(</code>를 만나면 다시 <code>parseExpr()</code>를 불러요!"}
  ];
  return {id:"parse",title:"토큰에서 문장 만들기",sub:"토큰을 문법 규칙에 맞춰 엮어 구조 있는 문장으로 만들어요.",legend:SIM,key:"파서 구문 분석 문법 규칙 하향식 미리 보기 괄호 깊이 재귀 하강",
    init:()=>({step:0,td:0,ps:0,wrong:"",pk:0,pi:1,pc:4,bti:1,btm:0,fi:0}),
    enter:S=>{ if(S.step===1) S.td=0; if(S.step===2){ S.ps=0; S.wrong=""; } if(S.step===4) S.pc=depthTrace(PARENS[S.pi]).ch.length; },
    changed:(S,k)=>{ if(k==="pi") S.pc=depthTrace(PARENS[S.pi]).ch.length; },
    acts:{
      nextTd:S=>{ S.td=(S.td+1)%5; },
      pickRule:(S,idx)=>{ const k=+idx; if(S.ps>=3) return; if(k===PUZ[S.ps].ans){ S.ps++; S.wrong=""; } else S.wrong=PUZ[S.ps].hint; },
      resetPuz:S=>{ S.ps=0; S.wrong=""; }
    },
    goals:[["문법 규칙의 뜻",0],["위에서 아래로 펼치기",1],["직접 규칙 골라 맞추기",2],["다음 토큰 하나 엿보기",3],["괄호 깊이 계산하기",4],["되돌아가기를 피하는 법",5],["규칙 하나가 함수 하나",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["입력 토큰","3개 (2 + 3)",0],["묶인 구조","식 1개",1]];
      if(s===1) return [["진행",`${S.td} / 4단계`,0],["상태",TD[S.td].nm,1]];
      if(s===2) return [["목표","print 2 + 3",0],["맞춘 규칙",`${S.ps} / 3`,1]];
      if(s===3) return [["엿본 토큰",PEEK[S.pk].tok,0],["고른 규칙",PEEK[S.pk].rule,1]];
      if(s===4){ const tr=depthTrace(PARENS[S.pi]), cur=tr.out[Math.min(S.pc,tr.out.length-1)]; return [["지금 괄호 깊이",cur.d+"겹",1],["짝 검사",S.pc<tr.ch.length?"읽는 중":tr.endBad?"짝 안 맞음":"짝 맞음",1]]; }
      if(s===5){ const back=!S.btm&&S.bti===1; return [["필요한 시도",back?"2번 (되돌아감)":"1번 (바로 성공)",1]]; }
      return [["보고 있는 함수",FNS[S.fi].nm,1],["역할",FNS[S.fi].calls,0]];
    },
    steps:[
      {n:"문법 규칙",k:"개념",h:"토큰을 엮는 조립 설명서가 문법이에요",legend:EX,
       b:`<p>낱말을 아무렇게나 놓으면 문장이 안 돼요. 토큰을 엮는 규칙을 <b>문법</b>, 그 규칙대로 구조를 짜는 기계를 <b>파서</b>라고 해요.</p><p>예: <code>식 → 항 + 항</code>은 항 두 개를 <code>+</code>로 잇는 규칙이에요.</p>`,
       r:`이처럼 토큰의 차례를 검사해 문장 구조를 세우는 일을 구문 분석(파싱)이라고 해요.`,
       scene:()=>{ const doc=part("doc","doc",-245,0,{w:64,d:24,h:84,m:"sun"}), hb=part("hub","hb",-65,0,{icon:"split",m:"acc"}), r=nd("n0",115,-55,{sym:"+",m:"acc"}), a=nd("n1",60,45,{sym:"2",m:"white"}), b=nd("n2",170,45,{sym:"3",m:"white"}); return {B:[doc,hb,r,a,b],L:[under(doc,"문법 규칙"),above(hb,"파서"),above(r,"묶인 문장",{tone:"ok"})],W:[link(doc,hb,{flow:go2(1.5,"sun")}),link(hb,r,{flow:go2(1.5,"green")}),{from:"n0",to:"n1",tone:"solid"},{from:"n0",to:"n2",tone:"solid"}]}; }},
      {n:"위에서 아래로",k:"직접 해보기",h:"큰 틀에서 시작해 토큰까지 내려가요",
       b:`<p><code>let x = 2 + 3</code>을 읽어 볼게요. 가장 큰 이름 <b>문장</b>에서 시작해 규칙을 한 층씩 펼쳐요.</p>`,
       c:S=>ctl(act("nextTd",S.td>=4?"처음부터 다시":"다음 펼치기")+GAP+range("펼침 단계","td",S.td,0,4,1,TD[S.td].nm,"시작","완성"))+`<p>${TD[S.td].desc}</p>`,
       scene:S=>{ const B=[nd("st",0,-105,{sym:"문장",m:S.td===0?"sun":"acc",w:72,d:72})], W=[], L=[above(B[0],"위에서 아래로",{tone:"mute"})];
         if(S.td>=1){ const c0=nd("c0",-120,-15,{sym:"let",m:S.td>=2?"green":"white"}), c1=nd("c1",-40,-15,{sym:"x",m:S.td>=2?"green":"white"}), c2=nd("c2",40,-15,{sym:"=",m:S.td>=2?"green":"white"}), c3=nd("c3",120,-15,{sym:"식",m:S.td===3?"sun":S.td>3?"acc":"white"}); B.push(c0,c1,c2,c3); W.push(...["c0","c1","c2","c3"].map(t=>({from:"st",to:t,tone:"solid"}))); }
         if(S.td>=3){ const e0=nd("e0",55,85,{sym:S.td>=4?"2":"항",m:S.td>=4?"green":"sun"}), e1=nd("e1",120,85,{sym:"+",m:S.td>=4?"green":"sun"}), e2=nd("e2",185,85,{sym:S.td>=4?"3":"항",m:S.td>=4?"green":"sun"}); B.push(e0,e1,e2); W.push(...["e0","e1","e2"].map(t=>({from:"c3",to:t,tone:"solid"}))); }
         return {B,W,L,V:[[-170,-120,0],[220,120,0]]}; }},
      {n:"직접 펼치기",k:"직접 해보기",h:"규칙을 직접 골라 문장을 완성해요",
       b:`<p>목표 토큰은 <code>print 2 + 3</code>이에요. 지금 빛나는 칸에 알맞은 문법 규칙을 골라 보세요.</p>`,
       c:S=>{ const done=S.ps>=3, p=PUZ[Math.min(S.ps,2)]; return ctl(done?act("resetPuz","처음부터 다시 해 보기"):`<div class="lb">‘${p.at}’에 쓸 규칙 고르기</div><div class="picks">${p.opts.map((t,i)=>`<button type="button" data-run="pickRule" data-text="${i}">${t}</button>`).join("")}</div>`)+`<p>${done?"<b>성공!</b> 세 번의 규칙 펼치기로 <code>print 2 + 3</code> 나무를 완성했어요.":S.wrong?`<span style="color:var(--bad)"><b>안 맞아요:</b> ${S.wrong}</span>`:"목표 토큰과 첫 조각이 맞는지 보고 골라 보세요."}</p>`; },
       scene:S=>{ const B=[nd("st",0,-105,{sym:"문장",m:S.ps===0?"sun":"acc",ring:S.ps===0?1:0,w:72,d:72})], W=[], L=[];
         if(S.ps>=1){ const a=nd("p0",-75,-10,{sym:"print",m:"green",w:72,d:72}), b=nd("p1",75,-10,{sym:"식",m:S.ps===1?"sun":"acc",ring:S.ps===1?1:0}); B.push(a,b); W.push({from:"st",to:"p0",tone:"solid"},{from:"st",to:"p1",tone:"solid"}); }
         if(S.ps>=2){ const c=nd("p2",5,85,{sym:S.ps>=3?"2":"항",m:S.ps>=3?"green":"sun",ring:S.ps===2?1:0}), d=nd("p3",75,85,{sym:"+",m:S.ps>=3?"green":"white"}), e=nd("p4",145,85,{sym:S.ps>=3?"3":"항",m:S.ps>=3?"green":"sun",ring:S.ps===2?1:0}); B.push(c,d,e); W.push({from:"p1",to:"p2",tone:"solid"},{from:"p1",to:"p3",tone:"solid"},{from:"p1",to:"p4",tone:"solid"}); }
         const strip=part("compiler1Strip","tg",-135,105,{chars:["print","2","+","3"],w:200,m:"navy"}); B.push(strip); L.push(under(strip,"목표 토큰"));
         return {B,W,L,V:[[-240,-130,0],[220,150,0]]}; }},
      {n:"하나 엿보기",k:"직접 해보기",h:"다음 토큰 하나만 보면 갈래가 보여요",
       b:`<p>우리 언어는 첫 토큰 <b>딱 하나만 엿보면</b> 어느 규칙을 쓸지 바로 결정할 수 있게 설계했어요.</p>`,
       c:S=>{ const p=PEEK[S.pk]; return ctl(picks("앞에 놓인 첫 토큰","pk",PEEK.map(x=>x.tok),S.pk))+`<p>${p.desc}</p>`; },
       r:`앞의 토큰 k개만 보고 결정하는 문법을 LL(k)라고 해요. k=1이면 파서가 빠르고 단순해져요.`,
       scene:S=>{ const p=PEEK[S.pk], tk=part("compiler1Token","t0",-245,0,{txt:p.tok,tag:p.tag,m:"sun",w:78}), hb=part("hub","eye",-55,0,{icon:"eye",m:"acc"}), br=["let 문장","print 문장","계산식"].map((nm,i)=>part("pack","b"+i,185,(i-1)*125,{w:122,d:62,h:44,text:nm,fs:15,m:i===p.idx?"green":"off"})); return {B:[tk,hb,...br],L:[under(tk,"다음 토큰"),above(hb,"1개 엿보기",{tone:"sun"})],W:[link(tk,hb,{flow:go2(1.2,"sun")}),...br.map((b,i)=>link(hb,b,{at:55,flow:i===p.idx?go2(1.2,"green"):null}))]}; }},
      {n:"괄호 깊이",k:"직접 해보기",h:"열면 +1, 닫으면 −1로 짝을 맞춰요",
       b:`<p>열 때 +1, 닫을 때 −1을 해 끝에 <b>0</b>이 되면 괄호 짝이 맞아요.</p>`,
       c:S=>{ const tr=depthTrace(PARENS[S.pi]), cur=tr.out[Math.min(S.pc,tr.out.length-1)], done=S.pc>=tr.ch.length; return ctl(picks("식 고르기","pi",PARENS,S.pi)+range("읽는 위치","pc",S.pc,0,tr.ch.length,1,`${S.pc} / ${tr.ch.length}`,"시작","끝"))+`<p>${cur.bad?"깊이가 <b>0 아래</b>예요! 열지 않은 괄호를 닫았어요.":done?(tr.finalD>0?`끝났는데 <b>${tr.finalD}개</b>가 안 닫혔어요.`:"끝에서 깊이 <b>0</b>! 짝이 딱 맞아요."):`지금 깊이는 <b>${cur.d}겹</b>이에요.`}</p>`; },
       r:`열린 괄호를 쌓는 구조는 알고리즘 앱의 스택과 같아요.`,
       scene:S=>{ const tr=depthTrace(PARENS[S.pi]), cur=tr.out[Math.min(S.pc,tr.out.length-1)], bad=cur.bad||(S.pc>=tr.ch.length&&tr.endBad), st=part("compiler1Strip","st",-100,0,{chars:tr.ch,w:Math.max(200,tr.ch.length*30),hi:S.pc-1,errAt:cur.bad?S.pc-1:-1}), bk=part("bucket","bk",185,0,{n:Math.max(0,cur.d*2),max:6,w:96,d:96,h:116}); return {B:[st,bk],L:[under(st,"왼쪽부터 읽기"),above(bk,bad?"짝이 안 맞아요":`깊이 ${cur.d}겹`,{tone:bad?"bad":S.pc>=tr.ch.length?"ok":"sun"})],W:[{...link(st,bk),tone:bad?"cut":"road",flow:bad?null:go2(1.4,"sun")}]}; }},
      {n:"되돌아가기",k:"직접 해보기",h:"첫 토큰이 같으면 되돌아가요",legend:EX,
       b:`<p><code>x = 5</code>와 <code>x + 5</code>는 첫 토큰이 <code>x</code>로 같아 하나만 보고는 몰라요.</p>`,
       c:S=>{ const b=BT[S.bti], back=!S.btm&&S.bti===1; return ctl(picks("입력","bti",BT.map(x=>x.code),S.bti)+picks("읽는 법","btm",["1개만 보고 찍기","2개 미리 보기"],S.btm))+`<p>${back?"대입을 시도했다가 <code>+</code>를 보고 <b>되돌아갔어요.</b>":S.btm?"두 번째 토큰까지 보고 한 번에 골랐어요.":"먼저 시도한 대입이 맞았어요. <code>x + 5</code>도 눌러 보세요."}</p>`; },
       r:`우리 언어에 예약어 let을 붙인 이유도 되돌아가기를 없애기 위해서예요.`,
       scene:S=>{ const b=BT[S.bti], back=!S.btm&&S.bti===1, st=part("compiler1Strip","st",-220,0,{chars:b.toks,w:150,hi:0,hi2:S.btm?1:-1}), hb=part("hub","hb",-25,0,{icon:S.btm?"eye":"split",m:back?"bad":"acc"}), p0=part("pack","p0",185,-95,{w:116,d:58,h:44,text:"대입 (x =)",fs:15,m:b.want===0?"green":back?"bad":"off"}), p1=part("pack","p1",185,95,{w:116,d:58,h:44,text:"식 (x +)",fs:15,m:b.want===1?"green":"off"}); return {B:[st,hb,p0,p1],L:[under(st,b.code),above(hb,back?"실패→되돌아감!":S.btm?"2개 보고 결정":"1개만 보고 시도",{tone:back?"bad":"sun"})],W:[link(st,hb,{flow:go2(1.4)}),link(hb,p0,{at:75,tone:back?"cut":"road",flow:b.want===0?go2(1.3,"green"):null}),link(hb,p1,{at:75,flow:b.want===1?go2(1.3,"green"):null})]}; }},
      {n:"규칙이 함수",k:"직접 해보기",h:"규칙 하나가 함수 하나가 돼요",
       b:`<p>규칙마다 함수를 하나씩 만들어요. 괄호를 만나면 아래 함수가 위 함수를 다시 불러요.</p>`,
       c:S=>ctl(picks("함수 눌러 보기","fi",FNS.map(f=>f.nm),S.fi))+`<p>${FNS[S.fi].desc}</p>`,
       r:`규칙을 따라 내려가며 스스로를 부르는 방식을 재귀 하강 파서라고 해요.`,
       scene:S=>{ const X=[-205,0,205], ms=FNS.map((f,i)=>part("server","f"+i,X[i],0,{w:84,d:70,h:96,n:3,m:i===S.fi?"sun":"acc",st:i===S.fi?"busy":"ok"})); return {B:ms,L:ms.map((m,i)=>(i===1?under:above)(m,FNS[i].nm,{tone:i===S.fi?"sun":"mute"})),W:[link(ms[0],ms[1],{flow:go2(1.4)}),link(ms[1],ms[2],{flow:go2(1.4)}),{p:[[205,-58,2],[205,-118,2],[0,-118,2],[0,-58,2]],tone:"sun",arrow:1}],V:[[-260,-135,0],[260,90,0]]}; }}
    ]};
})();

/* ═════════ 1-4. 곱셈이 먼저인 까닭 ═════════ */
const PRECEDE=(()=>{
  const xy=(c,r)=>[c+r,r-c], nd=(id,c,r,o={})=>part("compiler1Node",id,...xy(c,r),o);
  const TIERS=[
    {nm:"1층: 식 (+ −)",ops:"+  −",desc:"가장 느슨하게 묶어요. 나무의 <b>위쪽</b>에 자리 잡아 <b>나중에</b> 계산돼요."},
    {nm:"2층: 항 (* /)",ops:"*  /",desc:"식 안의 조각이에요. 나무의 <b>중간</b>에 놓여 덧셈보다 <b>먼저</b> 계산돼요."},
    {nm:"3층: 인수 (숫자·괄호)",ops:"숫자  ( 식 )",desc:"가장 단단한 알맹이예요. 나무의 <b>맨 아래 잎</b>에 놓여 가장 먼저 값이 돼요."}
  ];
  const BUILD=[
    {code:"2 + 3 * 4",ops:["+","*"],rightRoot:0,okVal:14,badVal:20,okText:"2 + (3 * 4) = 14",badText:"(2 + 3) * 4 = 20"},
    {code:"2 * 3 + 4",ops:["+","*"],rightRoot:0,okVal:10,badVal:14,okText:"(2 * 3) + 4 = 10",badText:"2 * (3 + 4) = 14"}
  ];
  const ASSOC=[
    {code:"8 − 3 − 2",op:"−",a:8,b:3,c:2,lv:3,li:5,rv:7,ri:1,ls:"(8 − 3) − 2 = 3",rs:"8 − (3 − 2) = 7"},
    {code:"24 / 6 / 2",op:"/",a:24,b:6,c:2,lv:2,li:4,rv:8,ri:3,ls:"(24 / 6) / 2 = 2",rs:"24 / (6 / 2) = 8"}
  ];
  const PAR3=[
    {nm:"2 + 3 * 4",val:14,root:"+",flip:0,desc:"괄호가 없으면 <code>*</code>가 아래층에 있어 <code>3 * 4 = 12</code>를 먼저 해요."},
    {nm:"(2 + 3) * 4",val:20,root:"*",flip:1,desc:"괄호가 <code>2 + 3</code>을 인수 층으로 내려 보내서 <b>덧셈이 먼저</b> 계산돼요!"},
    {nm:"2 + (3 * 4)",val:14,root:"+",flip:0,desc:"원래도 곱셈이 먼저라 나무 모양과 값(<b>14</b>)이 처음과 똑같아요."}
  ];
  // 6단계: 우선순위 숫자(힘) 비교 단계 (2 + 3 * 4 + 5)
  const PW=[
    {cur:"+",nxt:"*",cp:1,np:2,hi:1,hi2:3,msg:"다음 연산자 <b>*</b>(힘 2)가 <b>+</b>(힘 1)보다 세요! <code>3</code>을 <code>*</code>에게 넘겨 먼저 묶어요."},
    {cur:"*",nxt:"+",cp:2,np:1,hi:3,hi2:5,msg:"다음 연산자 <b>+</b>(힘 1)가 <b>*</b>(힘 2)보다 약해요. <code>3 * 4 = 12</code>를 먼저 끝내요."},
    {cur:"+",nxt:"+",cp:1,np:1,hi:1,hi2:5,msg:"같은 힘(1 대 1)이면 왼쪽부터! <code>2 + 12 = 14</code>를 끝내고 마지막 <code>+ 5</code>를 해요."}
  ];
  // 7단계: 실제 파서 + AST + 괄호 표시 + 계산기
  function parseExprTree(raw){
    const s=raw.trim(); if(!s) return {err:"식을 입력해 보세요."};
    const ts=[]; let i=0;
    while(i<s.length){
      if(/\s/.test(s[i])){ i++; continue; }
      if(/\d/.test(s[i])){ let j=i; while(/\d/.test(s[j]||"")) j++; ts.push({k:"n",v:+s.slice(i,j)}); i=j; continue; }
      if("+-*/()".includes(s[i])){ ts.push({k:"o",v:s[i]}); i++; continue; }
      return {err:`‘${s[i]}’는 쓸 수 없어요.`};
    }
    let p=0; const peek=()=>ts[p], eat=()=>ts[p++];
    const fac=()=>{ const t=peek(); if(!t) throw "식이 중간에 끝났어요."; if(t.k==="n"){ eat(); return {k:"n",v:t.v}; } if(t.v==="("){ eat(); const e=exp(); if(peek()?.v!==")") throw "닫는 괄호 ‘)’가 없어요."; eat(); return e; } throw `‘${t.v}’ 자리에 숫자가 와야 해요.`; };
    const trm=()=>{ let a=fac(); while(peek()?.v==="*"||peek()?.v==="/"){ const op=eat().v, b=fac(); if(op==="/"&&b.v===0) throw "0으로 나눌 수 없어요."; a={k:"b",op,l:a,r:b,v:op==="*"?a.v*b.v:Math.trunc(a.v/b.v)}; } return a; };
    const exp=()=>{ let a=trm(); while(peek()?.v==="+"||peek()?.v==="-"){ const op=eat().v, b=trm(); a={k:"b",op,l:a,r:b,v:op==="+"?a.v+b.v:a.v-b.v}; } return a; };
    try{ const root=exp(); if(peek()) throw `뒤에 남는 ‘${peek().v}’가 있어요.`; const fmt=n=>n.k==="n"?String(n.v):`(${fmt(n.l)} ${n.op} ${fmt(n.r)})`; return {root,val:root.v,grouped:fmt(root)}; }
    catch(e){ return {err:String(e)}; }
  }
  function layoutTree(root){
    const B=[], W=[]; let seqId=0;
    const walk=(n,c,r,sp,pid)=>{
      const id="nd"+(seqId++), sym=n.k==="n"?String(n.v):n.op, m=n.k==="n"?"white":(n.op==="*"||n.op==="/")?"sun":"acc";
      B.push(nd(id,c,r,{sym,m,w:58,d:58,h:38}));
      if(pid) W.push({from:pid,to:id,tone:"solid"});
      if(n.k==="b"&&r<95){ walk(n.l,c-sp,r+78,Math.max(42,sp*.55),id); walk(n.r,c+sp,r+78,Math.max(42,sp*.55),id); }
    };
    walk(root,0,-90,98,null);
    return {B,W};
  }
  return {id:"precedence",title:"곱셈이 먼저인 까닭",sub:"문법을 층으로 나누고 결합 방향을 정해 식의 순서를 하나로 고정해요.",legend:SIM,key:"연산자 우선순위 모호함 항 인수 결합 방향 좌결합 괄호",
    init:()=>({step:0,amb:1,tier:1,bi:0,br:0,ai:0,ad:0,pi:0,pw:0,calc:"2 + 3 * 4",log:[{c:"note",t:"2+3*4, (2+3)*4, 8-3-2 등을 눌러 보세요."}]}),
    acts:{
      calcRun:(S,raw)=>{ const r=parseExprTree(raw); if(!r.err) S.calc=raw.trim(); S.log=[...S.log.slice(-1),{c:"cmd",t:raw.trim()||"(빈 줄)"},r.err?{c:"err",t:r.err}:{c:"out",t:`${r.grouped} = ${r.val}`}]; }
    },
    goals:[["모호한 식이 만드는 두 나무",0],["식·항·인수 세 층 문법",1],["직접 우선순위 나무 짓기",2],["왼쪽부터 묶기(8−3−2)",3],["괄호가 층을 뒤집는 원리",4],["우선순위 숫자로 풀기",5],["계산기에서 직접 확인",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["식","2 + 3 * 4",0],["읽은 값",S.amb?"14 (곱셈 먼저)":"20 (앞에서부터)",1]];
      if(s===1) return [["보고 있는 층",TIERS[S.tier].nm,1],["담당 기호",TIERS[S.tier].ops,0]];
      if(s===2){ const b=BUILD[S.bi], ok=S.br===b.rightRoot; return [["내 나무의 답",ok?b.okVal:b.badVal,1],["우선순위",ok?"맞아요!":"뒤집혔어요",1]]; }
      if(s===3){ const a=ASSOC[S.ai]; return [["묶인 식",S.ad?a.rs:a.ls,1]]; }
      if(s===4) return [["식",PAR3[S.pi].nm,0],["계산 값",PAR3[S.pi].val,1]];
      if(s===5){ const p=PW[S.pw]; return [["지금 힘",`${p.cur} (${p.cp})`,0],["다음 힘",`${p.nxt} (${p.np})`,1]]; }
      const r=parseExprTree(S.calc); return [["묶인 순서",r.err?"오류":r.grouped,0],["값",r.err?"–":r.val,1]];
    },
    steps:[
      {n:"두 가지 뜻",k:"직접 해보기",h:"규칙이 한 층뿐이면 나무가 둘 나와요",
       b:`<p><code>식 → 식 연산자 식</code> 한 줄만 쓰면, <code>2 + 3 * 4</code>에서 <b>서로 다른 나무 두 개</b>가 만들어져요.</p>`,
       c:S=>ctl(picks("어느 나무로 읽을까요?","amb",["앞에서부터 (20)","곱셈 먼저 (14)"],S.amb))+`<p>${S.amb?"<code>*</code>가 아래에 놓여 <code>3 * 4 = 12</code>를 먼저 계산하고, 마지막에 2를 더해 <b>14</b>가 돼요.":"<code>+</code>가 아래에 놓여 <code>2 + 3 = 5</code>를 먼저 계산하고, 4를 곱해 <b>20</b>이 돼요."}</p>`,
       r:`나무에서 아래쪽에 있는 연산일수록 먼저 계산돼요. 뿌리(맨 위)가 가장 마지막 계산이에요.`,
       scene:S=>{ const mulFirst=S.amb===1;
         const r=nd("rt",0,-95,{sym:mulFirst?"+":"*",m:"acc",ring:1});
         const a=nd("n2",mulFirst?-95:-140,mulFirst?5:95,{sym:"2",m:"white"});
         const m=nd("md",mulFirst?95:-95,5,{sym:mulFirst?"*":"+",m:"sun"});
         const b=nd("n3",mulFirst?45:-45,95,{sym:"3",m:"white"});
         const c=nd("n4",mulFirst?145:95,mulFirst?95:5,{sym:"4",m:"white"});
         const W=mulFirst?[{from:"rt",to:"n2",tone:"solid"},{from:"rt",to:"md",tone:"solid"},{from:"md",to:"n3",tone:"solid"},{from:"md",to:"n4",tone:"solid"}]:[{from:"rt",to:"md",tone:"solid"},{from:"rt",to:"n4",tone:"solid"},{from:"md",to:"n2",tone:"solid"},{from:"md",to:"n3",tone:"solid"}];
         return {B:[r,a,m,b,c],W,L:[above(r,`값 = ${mulFirst?14:20}`,{tone:mulFirst?"ok":"bad"}),under(m,mulFirst?"먼저: 3*4=12":"먼저: 2+3=5",{tone:"sun"})],V:[[-170,-125,0],[175,130,0]]}; }},
      {n:"세 층 문법",k:"직접 해보기",h:"규칙을 식·항·인수 세 층으로 나눠요",
       b:`<p>곱셈이 아래 가지로 내려가도록 문법을 <b>세 층</b>으로 나눠요. 위층일수록 나중에 계산돼요.</p>`,
       c:S=>ctl(picks("층 살펴보기","tier",["1층: 식 (+ −)","2층: 항 (* /)","3층: 인수 (숫자)"],S.tier))+`<p>${TIERS[S.tier].desc}</p>`,
       r:`더 많은 연산자(비교, 논리 등)가 있는 실제 언어는 이런 층을 10개 넘게 쌓기도 해요.`,
       scene:S=>{ const Z=[110,55,0], cols=["acc","sun","green"], labs=["1층 식 (+ −)","2층 항 (* /)","3층 인수 (숫자·괄호)"];
         const ps=[0,1,2].map(i=>part("pad","lv"+i,0,0,{z:Z[i],w:250,d:110,h:12,m:S.tier===i?cols[i]:"pad"}));
         const ns=[part("compiler1Node","x0",0,0,{z:122,sym:"+",m:S.tier===0?"sun":"acc",w:52,d:52,h:34}),part("compiler1Node","x1",55,0,{z:67,sym:"*",m:S.tier===1?"sun":"navy",w:52,d:52,h:34}),part("compiler1Node","x2",-65,0,{z:12,sym:"2",m:S.tier===2?"sun":"white",w:48,d:48,h:32}),part("compiler1Node","x3",55,0,{z:12,sym:"3·4",m:S.tier===2?"sun":"white",w:54,d:54,h:32})];
         return {B:[...ps,...ns],L:[0,1,2].map(i=>({id:"lb"+i,x:155,y:0,z:Z[i]+16,dy:0,text:labs[i],tone:S.tier===i?"sun":"mute"})),V:[[-150,-60,0],[220,70,185]]}; }},
      {n:"직접 짓기",k:"직접 해보기",h:"어느 연산자를 뿌리에 놓을까요?",
       b:`<p><b>나중에 계산할 연산자</b>가 나무의 맨 위(뿌리)에 올라가요. 직접 뿌리를 골라 나무를 완성해 보세요.</p>`,
       c:S=>{ const b=BUILD[S.bi], ok=S.br===b.rightRoot; return ctl(picks("식 고르기","bi",BUILD.map(x=>x.code),S.bi)+GAP+picks("맨 위(뿌리)에 놓을 연산자","br",["+ (덧셈이 맨 위)","* (곱셈이 맨 위)"],S.br))+`<p>${ok?`<b>맞아요!</b> <code>${b.okText}</code>. 곱셈이 아래 가지라 먼저 계산돼요.`:`<b>뒤집혔어요:</b> <code>${b.badText}</code>가 돼 버려요. 덧셈이 맨 위에 와야 해요.`}</p>`; },
       scene:S=>{ const b=BUILD[S.bi], ok=S.br===b.rightRoot, leftSub=S.bi===1?ok:!ok;
         const rt=nd("rt",0,-95,{sym:S.br?"*":"+",m:ok?"green":"bad",ring:1});
         const sub=nd("sub",leftSub?-90:90,5,{sym:S.br?"+":"*",m:"sun"});
         const lone=nd("ln",leftSub?90:-90,5,{sym:leftSub?"4":"2",m:"white"});
         const c1=nd("c1",leftSub?-140:40,95,{sym:leftSub?"2":"3",m:"white"});
         const c2=nd("c2",leftSub?-40:140,95,{sym:leftSub?"3":"4",m:"white"});
         return {B:[rt,sub,lone,c1,c2],W:[{from:"rt",to:"sub",tone:"solid"},{from:"rt",to:"ln",tone:"solid"},{from:"sub",to:"c1",tone:"solid"},{from:"sub",to:"c2",tone:"solid"}],L:[above(rt,`결과 ${ok?b.okVal:b.badVal}`,{tone:ok?"ok":"bad"}),under(sub,"아래 가지 먼저 계산",{tone:"sun"})],V:[[-170,-125,0],[170,130,0]]}; }},
      {n:"왼쪽부터",k:"직접 해보기",h:"`8 − 3 − 2`는 왜 3일까요?",
       b:`<p>같은 층 연산이 나란히 오면 <b>왼쪽부터</b> 묶어야 올바른 답이 나와요.</p>`,
       c:S=>{ const a=ASSOC[S.ai]; return ctl(picks("식 고르기","ai",ASSOC.map(x=>x.code),S.ai)+picks("묶는 방향","ad",["왼쪽부터","오른쪽부터"],S.ad))+`<p>${S.ad?`오른쪽부터 묶으면 <code>${a.rs}</code>로 틀려요!`:`왼쪽부터 묶어 <code>${a.ls}</code>. 정확한 답이에요.`}</p>`; },
       r:`거듭제곱(2^3^2)이나 대입(a=b=1)은 오른쪽부터 묶어요.`,
       scene:S=>{ const a=ASSOC[S.ai], right=S.ad===1;
         const rt=nd("rt",0,-95,{sym:a.op,m:right?"bad":"green",ring:1});
         const inner=nd("in",right?90:-90,5,{sym:a.op,m:"sun"});
         const na=nd("na",right?-90:-140,right?5:95,{sym:String(a.a),m:"white"});
         const nb=nd("nb",right?40:-40,95,{sym:String(a.b),m:"white"});
         const nc=nd("nc",right?140:90,right?95:5,{sym:String(a.c),m:"white"});
         const W=right?[{from:"rt",to:"na",tone:"solid"},{from:"rt",to:"in",tone:"solid"},{from:"in",to:"nb",tone:"solid"},{from:"in",to:"nc",tone:"solid"}]:[{from:"rt",to:"in",tone:"solid"},{from:"rt",to:"nc",tone:"solid"},{from:"in",to:"na",tone:"solid"},{from:"in",to:"nb",tone:"solid"}];
         return {B:[rt,inner,na,nb,nc],W,L:[above(rt,`답 = ${right?a.rv:a.lv}`,{tone:right?"bad":"ok"}),under(inner,`먼저 = ${right?a.ri:a.li}`,{tone:"sun"})],V:[[-170,-125,0],[170,130,0]]}; }},
      {n:"괄호의 힘",k:"직접 해보기",h:"괄호는 맨 아래층에서 식을 다시 열어요",
       b:`<p>인수 규칙 <code>인수 → ( 식 )</code> 덕분에 괄호 안의 덧셈이 곱셈보다 <b>아래 가지</b>로 내려가요.</p>`,
       c:S=>ctl(picks("괄호 놓기","pi",PAR3.map(x=>x.nm),S.pi))+`<p>${PAR3[S.pi].desc}</p>`,
       scene:S=>{ const p=PAR3[S.pi], f=p.flip;
         const rt=nd("rt",0,-95,{sym:p.root,m:"acc",ring:1});
         const sub=nd("sub",f?-90:90,5,{sym:f?"+":"*",m:"sun"});
         const n2=nd("n2",f?-140:-90,f?95:5,{sym:"2",m:"white"});
         const n3=nd("n3",f?-40:40,95,{sym:"3",m:"white"});
         const n4=nd("n4",f?90:140,f?5:95,{sym:"4",m:"white"});
         const W=f?[{from:"rt",to:"sub",tone:"solid"},{from:"rt",to:"n4",tone:"solid"},{from:"sub",to:"n2",tone:"solid"},{from:"sub",to:"n3",tone:"solid"}]:[{from:"rt",to:"n2",tone:"solid"},{from:"rt",to:"sub",tone:"solid"},{from:"sub",to:"n3",tone:"solid"},{from:"sub",to:"n4",tone:"solid"}];
         return {B:[rt,sub,n2,n3,n4],W,L:[above(rt,`값 = ${p.val}`,{tone:"sun"}),under(sub,f?"괄호 덕분에 먼저":"곱셈이라 먼저",{tone:"ok"})],V:[[-170,-125,0],[170,130,0]]}; }},
      {n:"힘 비교",k:"직접 해보기",h:"연산자마다 힘을 매겨 한 번에 풀어요",
       b:`<p><code>+ −</code>는 <b>힘 1</b>, <code>* /</code>는 <b>힘 2</b>로 매겨 다음 연산자와 힘만 비교해요.</p>`,
       c:S=>ctl(picks("비교 순간","pw",["1. + vs *","2. * vs +","3. + vs +"],S.pw))+`<p>${PW[S.pw].msg}</p>`,
       r:`우선순위 오르기 방식이에요. 연산자가 많아져도 함수 하나로 깔끔히 풀어요.`,
       scene:S=>{ const p=PW[S.pw], st=part("compiler1Strip","st",-95,-115,{chars:["2","+","3","*","4","+","5"],w:250,hi:p.hi,hi2:p.hi2}), b1=part("bar","b1",-30,105,{w:72,d:62,h:p.cp*52,m:"acc",grow:1}), b2=part("bar","b2",155,105,{w:72,d:62,h:p.np*52,m:p.np>p.cp?"sun":"steel",grow:1}); return {B:[st,b1,b2],L:[above(st,"2 + 3 * 4 + 5"),under(b1,`지금 ‘${p.cur}’ 힘 ${p.cp}`),under(b2,`다음 ‘${p.nxt}’ 힘 ${p.np}`,{tone:p.np>p.cp?"sun":"mute"})],V:[[-220,-145,0],[220,165,120]]}; }},
      {n:"계산기 확인",k:"직접 해보기",h:"식을 넣어 나무와 답을 확인해 봐요",
       b:`<p>직접 식을 고르거나 입력해 보세요. 세 층 문법으로 짠 실제 나무와 계산 결과가 바로 바뀌어요.</p>`,
       c:S=>ctl(chips("예시 식","calcRun",["2+3*4","(2+3)*4","8-3-2","8-(3-2)","10-2*3"])+GAP+term(S.log,"calcRun","=")),
       scene:S=>{ const r=parseExprTree(S.calc); if(r.err){ const br=part("breaker","br",0,0,{open:1}); return {B:[br],L:[above(br,r.err,{tone:"bad"})]}; } const g=layoutTree(r.root); return {B:g.B,W:g.W,L:[above(g.B[0],`답 = ${r.val}`,{tone:"ok"})],V:[[-170,-120,0],[170,130,0]]}; }}
    ]};
})();

/* ═════════ 1-5. 구문 트리 ═════════ */
const AST_=(()=>{
  const xy=(c,r)=>[c+r,r-c], nd=(id,c,r,o={})=>part("compiler1Node",id,...xy(c,r),o);
  // 3단계: (2 + 3) * (4 + 1) 후위 순회
  const POST_NODES=[
    {id:"n0",sym:"*",c:0,r:-95,ch:["n1","n2"],val:25},
    {id:"n1",sym:"+",c:-100,r:-5,ch:["n3","n4"],val:5},
    {id:"n2",sym:"+",c:100,r:-5,ch:["n5","n6"],val:5},
    {id:"n3",sym:"2",c:-145,r:88,val:2},
    {id:"n4",sym:"3",c:-55,r:88,val:3},
    {id:"n5",sym:"4",c:55,r:88,val:4},
    {id:"n6",sym:"1",c:145,r:88,val:1}
  ];
  const POST_ORDER=["n3","n4","n1","n5","n6","n2","n0"];
  const POST_MSG=[
    "아직 출발 전이에요. ‘다음 마디’나 재생을 눌러 아래에서 위로 올라가 보세요.",
    "왼쪽 잎 <b>2</b>를 읽어요.",
    "오른쪽 잎 <b>3</b>을 읽어요.",
    "두 잎이 모였으니 <b>2 + 3 = 5</b>를 계산해요!",
    "오른쪽 가지의 잎 <b>4</b>를 읽어요.",
    "오른쪽 가지의 잎 <b>1</b>을 읽어요.",
    "<b>4 + 1 = 5</b>를 계산해요!",
    "마지막 뿌리에서 <b>5 * 5 = 25</b>! 전체 값이 나왔어요."
  ];
  // 4단계: 직접 계산하기 (클릭/버튼으로 계산 가능한 연산자 고르기)
  const EV_PUZ=[
    {nm:"2 + 3 * 4",ops:[{id:"mul",sym:"*",label:"3 * 4",val:12,need:null},{id:"add",sym:"+",label:"2 + (결과)",val:14,need:"mul"}],leaves:[["l1","2",-95,5],["l2","3",45,95],["l3","4",145,95]],pos:{add:[0,-95],mul:[95,5]},edges:[["add","l1"],["add","mul"],["mul","l2"],["mul","l3"]]},
    {nm:"(1 + 2) * (3 + 4)",ops:[{id:"a1",sym:"+",label:"1 + 2",val:3,need:null},{id:"a2",sym:"+",label:"3 + 4",val:7,need:null},{id:"mul",sym:"*",label:"(왼쪽) * (오른쪽)",val:21,need:"both"}],leaves:[["l1","1",-145,88],["l2","2",-55,88],["l3","3",55,88],["l4","4",145,88]],pos:{mul:[0,-95],a1:[-100,-5],a2:[100,-5]},edges:[["mul","a1"],["mul","a2"],["a1","l1"],["a1","l2"],["a2","l3"],["a2","l4"]]}
  ];
  // 5단계: 순회 3종 on (2 + 3) * 4
  const ORDERS=[
    {nm:"중위 (사람 식)",out:"(2 + 3) * 4",desc:"왼쪽 → 부모 → 오른쪽. 우리가 읽는 식이 나오지만 <b>괄호</b>를 다시 넣어야 해요."},
    {nm:"후위 (스택 식)",out:"2 3 + 4 *",desc:"왼쪽 → 오른쪽 → 부모. <b>괄호가 전혀 필요 없어요!</b> 3장 스택 기계가 이대로 실행해요."},
    {nm:"전위 (함수 식)",out:"* + 2 3 4",desc:"부모 → 왼쪽 → 오른쪽. 연산자가 먼저 나와 <code>mul(add(2,3), 4)</code>처럼 읽혀요."}
  ];
  // 6단계: 높이와 크기 (실제 재귀 계산)
  const SHAPES=[
    {nm:"2 + 3",tree:{op:"+",l:{v:2},r:{v:3}}},
    {nm:"2 + 3 * 4",tree:{op:"+",l:{v:2},r:{op:"*",l:{v:3},r:{v:4}}}},
    {nm:"(1+2)*(3+4)",tree:{op:"*",l:{op:"+",l:{v:1},r:{v:2}},r:{op:"+",l:{v:3},r:{v:4}}}},
    {nm:"1+2+3+4",tree:{op:"+",l:{op:"+",l:{op:"+",l:{v:1},r:{v:2}},r:{v:3}},r:{v:4}}}
  ];
  const tSize=n=>n.op?1+tSize(n.l)+tSize(n.r):1;
  const tHeight=n=>n.op?1+Math.max(tHeight(n.l),tHeight(n.r)):1;
  // 7단계: 같은 식 다른 글자
  const SAME=[
    {code:"2+3*4",toks:5,desc:"공백도 괄호도 없는 가장 짧은 글자예요. 토큰 <b>5개</b>."},
    {code:"2  +  3  *  4",toks:5,desc:"공백이 넉넉해도 렉서가 공백을 버려 토큰은 그대로 <b>5개</b>예요."},
    {code:"2 + (3 * 4)",toks:7,desc:"괄호가 붙어 토큰은 <b>7개</b>지만, 나무를 짓고 괄호를 버리면 똑같아져요."},
    {code:"((2)+(3*4))",toks:11,desc:"겹괄호로 토큰이 <b>11개</b>나 되지만, 완성된 구문 트리는 한 글자도 안 달라요!"}
  ];
  return {id:"ast",title:"구문 트리",sub:"불필요한 껍질을 버린 나무를 만들고, 직접 따라가며 계산해 봐요.",legend:SIM,key:"AST 구문 트리 파스 트리 후위 순회 중위 전위 높이 크기",
    init:()=>({step:0,trim:1,ws:0,ep:0,solved:[],emsg:"",ord:0,si:2,sm:0}),
    enter:S=>{ if(S.step===2) S.ws=0; if(S.step===3){ S.solved=[]; S.emsg=""; } },
    changed:(S,k)=>{ if(k==="ep"){ S.solved=[]; S.emsg=""; } if(k==="pickOp"){ const pz=EV_PUZ[S.ep], op=pz.ops.find(x=>x.id===S.pickOp); if(!op||S.solved.includes(op.id)) return; const ok=!op.need||(op.need==="both"?S.solved.includes("a1")&&S.solved.includes("a2"):S.solved.includes(op.need)); if(ok){ S.solved=[...S.solved,op.id]; S.emsg=`좋아요! <b>${op.label} = ${op.val}</b>로 줄였어요.`; } else S.emsg=`아직 아래 가지 값이 안 나왔어요! <b>잎 두 개가 숫자인 마디</b>부터 골라 보세요.`; } },
    acts:{
      walkNext:S=>{ if(S.ws>=POST_ORDER.length) return false; S.ws++; if(S.ws>=POST_ORDER.length) return false; },
      walkStep:S=>{ S.ws=(S.ws+1)%(POST_ORDER.length+1); },
      walkReset:S=>{ S.ws=0; },
      evalOp:(S,id)=>{ const pz=EV_PUZ[S.ep], op=pz.ops.find(x=>x.id===id); if(!op||S.solved.includes(id)) return;
        const ok=!op.need||(op.need==="both"?S.solved.includes("a1")&&S.solved.includes("a2"):S.solved.includes(op.need));
        if(ok){ S.solved=[...S.solved,id]; S.emsg=`좋아요! <b>${op.label} = ${op.val}</b>로 줄였어요.`; }
        else S.emsg=`아직 아래 가지 값이 안 나왔어요! <b>잎 두 개가 숫자인 마디</b>부터 골라 보세요.`; },
      evalReset:S=>{ S.solved=[]; S.emsg=""; }
    },
    goals:[["구문 트리의 생김새",0],["파스 트리에서 껍질 버리기",1],["후위 순회로 아래서 위로 계산",2],["직접 나무 마디 계산하기",3],["나무를 글로 되돌리기",4],["나무의 크기와 높이 재기",5],["겉모양이 달라도 같은 나무",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["연산자(가지)","2개 (+, *)",0],["숫자(잎)","3개 (2, 3, 4)",1]];
      if(s===1) return [["보이는 모양",S.trim?"구문 트리(AST)":"파스 트리",1],["마디 수",S.trim?"5개":"10개",1]];
      if(s===2){ const v=S.ws?POST_NODES.find(x=>x.id===POST_ORDER[S.ws-1]):null; return [["방문 순서",`${S.ws} / 7`,0],["지금 마디",v?`${v.sym} (값 ${v.val})`:"시작 전",1]]; }
      if(s===3){ const pz=EV_PUZ[S.ep]; return [["계산한 마디",`${S.solved.length} / ${pz.ops.length}`,1],["최종 값",S.solved.length===pz.ops.length?pz.ops.at(-1).val:"계산 중",1]]; }
      if(s===4) return [["읽기 순서",ORDERS[S.ord].nm,0],["출력 식",ORDERS[S.ord].out,1]];
      if(s===5){ const t=SHAPES[S.si].tree; return [["크기(마디 수)",tSize(t)+"개",0],["높이(층 수)",tHeight(t)+"층",1]]; }
      return [["토큰 수",SAME[S.sm].toks+"개",0],["구문 트리 마디","모두 5개",1]];
    },
    steps:[
      {n:"나무로 쓴 식",k:"개념",h:"연산자는 가지에, 숫자는 잎에 놓여요",legend:EX,
       b:`<p>줄 서 있던 토큰을 계산 순서대로 엮은 나무를 <b>구문 트리(AST)</b>라고 해요. 연산자가 부모, 숫자가 자식이에요.</p><p>뿌리·가지·잎의 생김새는 알고리즘 앱의 트리 자료구조와 같아요.</p>`,
       r:`앞으로 2장의 타입 확인·최적화와 3장의 기계어 만들기 모두 이 구문 트리를 받아서 일해요.`,
       scene:()=>{ const st=part("compiler1Strip","st",-225,0,{chars:["2","+","3","*","4"],w:160}), r=nd("n0",95,-90,{sym:"+",m:"acc"}), a=nd("n1",25,0,{sym:"2",m:"white"}), m=nd("n2",165,0,{sym:"*",m:"sun"}), b=nd("n3",120,90,{sym:"3",m:"white"}), c=nd("n4",210,90,{sym:"4",m:"white"}); return {B:[st,r,a,m,b,c],L:[under(st,"토큰 줄"),above(r,"뿌리(마지막 계산)",{tone:"sun"}),under(m,"가지(먼저 계산)")],W:[link(st,r,{at:-85,flow:go2(1.5,"sun")}),{from:"n0",to:"n1",tone:"solid"},{from:"n0",to:"n2",tone:"solid"},{from:"n2",to:"n3",tone:"solid"},{from:"n2",to:"n4",tone:"solid"}],V:[[-310,-120,0],[260,130,0]]}; }},
      {n:"껍질 버리기",k:"직접 해보기",h:"괄호와 중간 이름은 버리고 알맹이만 남겨요",
       b:`<p><code>(2 + 3) * 4</code>를 읽고 나무 모양이 잡히면 괄호와 <b>껍질은 버려요.</b></p>`,
       c:S=>ctl(picks("트리 종류","trim",["파스 트리","구문 트리"],S.trim))+`<p>${S.trim?"괄호와 껍질을 버려 <b>5개</b>만 남았어요. <code>2 + 3</code>이 먼저인 뜻은 그대로예요.":"문법 단계와 괄호가 모두 남아 <b>10개</b>예요. 구문 트리로 줄여 보세요."}</p>`,
       r:`껍질을 덜어 내고 뜻만 추렸다고 해서 ‘추상 구문 트리(AST)’라고 불러요.`,
       scene:S=>{ const full=!S.trim;
         const rt=nd("rt",0,-95,{sym:"*",m:"acc"}), ad=nd("ad",-85,5,{sym:"+",m:"sun"}), n4=nd("n4",95,5,{sym:"4",m:"white"}), n2=nd("n2",-135,95,{sym:"2",m:"white"}), n3=nd("n3",-35,95,{sym:"3",m:"white"});
         const B=[rt,ad,n4,n2,n3], W=[{from:"rt",to:"ad",tone:"solid"},{from:"rt",to:"n4",tone:"solid"},{from:"ad",to:"n2",tone:"solid"},{from:"ad",to:"n3",tone:"solid"}], L=[above(rt,full?"마디 10개 (괄호·껍질 포함)":"마디 5개 (알맹이만!)",{tone:full?"mute":"ok"})];
         if(full){
           const pL=nd("pL",-175,5,{sym:"(",m:"off",w:48,d:48,h:32}), pR=nd("pR",5,5,{sym:")",m:"off",w:48,d:48,h:32}), w1=nd("w1",-85,-50,{sym:"인수",m:"off",w:50,d:50,h:32}), w2=nd("w2",95,-50,{sym:"인수",m:"off",w:50,d:50,h:32}), w3=nd("w3",0,-150,{sym:"식",m:"off",w:50,d:50,h:32});
           B.push(pL,pR,w1,w2,w3); W.push({from:"w3",to:"rt",tone:"mute"},{from:"w1",to:"pL",tone:"mute"},{from:"w1",to:"pR",tone:"mute"});
         } else {
           const bin=part("pack","bin",225,80,{w:76,d:56,h:42,text:"( ) 버림",fs:14,m:"off"}); B.push(bin);
         }
         return {B,W,L,V:[[-210,-165,0],[265,130,0]]}; }},
      {n:"후위 순회",k:"직접 해보기",h:"잎부터 계산해 뿌리로 올려요",
       b:`<p><code>(2 + 3) * (4 + 1)</code>을 계산해요. 두 자식 값을 먼저 얻은 뒤 부모를 계산하는 순서를 <b>후위 순회</b>라고 해요.</p>`,
       c:S=>ctl(playBtn("walkNext","차례로 계산",750)+act("walkStep","다음 마디",1)+act("walkReset","처음부터",1))+`<p>${POST_MSG[S.ws]}</p>`,
       scene:S=>{ const doneSet=new Set(POST_ORDER.slice(0,S.ws)), nowId=S.ws?POST_ORDER[S.ws-1]:null;
         const B=POST_NODES.map(x=>{ const isNow=x.id===nowId, isDone=doneSet.has(x.id); return nd(x.id,x.c,x.r,{sym:isDone&&x.ch?String(x.val):x.sym,sub:isDone&&x.ch?x.sym:"",m:isNow?"sun":isDone?"green":x.ch?"acc":"white",ring:isNow?1:0,w:60,d:60}); });
         const W=[["n0","n1"],["n0","n2"],["n1","n3"],["n1","n4"],["n2","n5"],["n2","n6"]].map(([a,b])=>({from:a,to:b,tone:doneSet.has(b)?"acc":"solid"}));
         const now=POST_NODES.find(x=>x.id===nowId);
         return {B,W,L:[now?above(B[POST_NODES.indexOf(now)],`값 = ${now.val}`,{tone:"sun"}):above(B[0],"아래 잎부터 올라가요",{tone:"mute"})],V:[[-180,-125,0],[180,125,0]]}; }},
      {n:"직접 계산",k:"직접 해보기",h:"지금 계산할 수 있는 마디를 골라 봐요",
       b:`<p>양쪽 자식이 모두 숫자여야 계산할 수 있어요. 그림 속 마디나 아래 단추를 눌러 직접 나무를 줄여 보세요.</p>`,
       c:S=>{ const pz=EV_PUZ[S.ep], done=S.solved.length===pz.ops.length; return ctl(picks("문제","ep",EV_PUZ.map(x=>x.nm),S.ep)+GAP+(done?act("evalReset","다시 풀어 보기"):`<div class="lb">어느 마디를 계산할까요?</div><div class="picks">${pz.ops.filter(o=>!S.solved.includes(o.id)).map(o=>`<button type="button" data-run="evalOp" data-text="${o.id}">${o.label}</button>`).join("")}</div>`))+`<p>${done?`<b>완성!</b> 뿌리까지 계산해 최종 답 <b>${pz.ops.at(-1).val}</b>을 얻었어요.`:S.emsg||"잎이 모두 숫자인 가장 아래 연산자부터 골라 보세요."}</p>`; },
       scene:S=>{ const pz=EV_PUZ[S.ep], B=[], W=[];
         pz.ops.forEach(op=>{ const sl=S.solved.includes(op.id), [c,r]=pz.pos[op.id]; B.push(nd(op.id,c,r,{sym:sl?String(op.val):op.sym,m:sl?"green":"sun",ring:sl?0:1,w:62,d:62,hit:sl?null:["pickOp",op.id]})); });
         pz.leaves.forEach(([id,sym,c,r])=>B.push(nd(id,c,r,{sym,m:"white",w:56,d:56})));
         pz.edges.forEach(([a,b])=>W.push({from:a,to:b,tone:S.solved.includes(a)?"acc":"solid"}));
         return {B,W,L:[above(B[B.length-pz.leaves.length-1],S.solved.length===pz.ops.length?`답 = ${pz.ops.at(-1).val}`:"아래 연산자부터!",{tone:S.solved.length===pz.ops.length?"ok":"sun"})],V:[[-180,-125,0],[180,125,0]]}; }},
      {n:"글로 되돌리기",k:"직접 해보기",h:"읽는 순서에 따라 식 모양이 달라져요",
       b:`<p>같은 나무 <code>(2 + 3) * 4</code>도 부모를 언제 읽느냐에 따라 세 가지 글자가 돼요.</p>`,
       c:S=>ctl(picks("읽는 순서","ord",ORDERS.map(x=>x.nm),S.ord))+`<p><code><b>${ORDERS[S.ord].out}</b></code>: ${ORDERS[S.ord].desc}</p>`,
       r:`코드 자동 정리 도구(포매터)도 나무로 바꾼 뒤 깔끔히 다시 찍어 내요.`,
       scene:S=>{ const o=ORDERS[S.ord], rt=nd("rt",-115,-85,{sym:"*",m:S.ord===2?"sun":"acc"}), ad=nd("ad",-185,10,{sym:"+",m:S.ord===0?"sun":"navy"}), n4=nd("n4",-45,10,{sym:"4",m:"white"}), n2=nd("n2",-230,95,{sym:"2",m:S.ord===1?"sun":"white"}), n3=nd("n3",-140,95,{sym:"3",m:"white"}), out=part("compiler1Strip","out",165,0,{chars:o.out.split(" "),w:210,m:"navy"}); return {B:[rt,ad,n4,n2,n3,out],W:[{from:"rt",to:"ad",tone:"solid"},{from:"rt",to:"n4",tone:"solid"},{from:"ad",to:"n2",tone:"solid"},{from:"ad",to:"n3",tone:"solid"},link(rt,out,{at:20,flow:go2(1.4,"sun")})],L:[above(out,o.out,{tone:"sun"}),under(out,o.nm)],V:[[-260,-120,0],[290,130,0]]}; }},
      {n:"높이와 크기",k:"직접 해보기",h:"같은 마디 수라도 높이가 달라질 수 있어요",
       b:`<p>나무의 <b>크기</b>는 전체 마디 수(계산량), <b>높이</b>는 뿌리에서 가장 먼 잎까지의 층 수(깊이)예요.</p>`,
       c:S=>{ const sh=SHAPES[S.si], sz=tSize(sh.tree), ht=tHeight(sh.tree); return ctl(picks("식 고르기","si",SHAPES.map(x=>x.nm),S.si))+`<p>마디 <b>${sz}개</b>, 높이 <b>${ht}층</b>이에요. ${S.si===2?"양쪽이 균형 잡혀 마디 7개인데 높이는 3층뿐이에요.":S.si===3?"왼쪽으로만 기울어 마디 7개에 높이가 4층까지 깊어졌어요.":"식이 길어질수록 나무가 자라요."}</p>`; },
       scene:S=>{ const sh=SHAPES[S.si], sz=tSize(sh.tree), ht=tHeight(sh.tree), B=[], W=[]; let seqId=0;
         const walk=(n,c,r,sp,pid)=>{ const id="s"+(seqId++); B.push(nd(id,c,r,{sym:n.op||String(n.v),m:n.op?"acc":"white",w:52,d:52,h:34})); if(pid) W.push({from:pid,to:id,tone:"solid"}); if(n.op){ walk(n.l,c-sp,r+64,Math.max(38,sp*.58),id); walk(n.r,c+sp,r+64,Math.max(38,sp*.58),id); } };
         walk(sh.tree,-75,-95,78,null);
         const b1=part("bar","sz",150,25,{w:62,d:56,h:sz*20,m:"acc",grow:1}), b2=part("bar","ht",255,25,{w:62,d:56,h:ht*35,m:"sun",grow:1});
         return {B:[...B,b1,b2],W,L:[above(b1,`크기 ${sz}개`),under(b2,`높이 ${ht}층`,{tone:"sun"})],V:[[-235,-120,0],[305,130,175]]}; }},
      {n:"같은 나무",k:"직접 해보기",h:"겉모양이 달라도 뜻이 같으면 같은 나무예요",
       b:`<p>공백이나 불필요한 괄호가 달라도 <b>뜻이 같으면 구문 트리는 똑같아요.</b></p>`,
       c:S=>{ const m=SAME[S.sm]; return ctl(picks("표기 고르기","sm",SAME.map(x=>x.code),S.sm))+`<p>${m.desc}</p>`; },
       r:`띄어쓰기 스타일이 달라도 나무가 같아 똑같은 기계어가 나와요.`,
       scene:S=>{ const m=SAME[S.sm], st=part("compiler1Strip","st",-195,0,{chars:m.code.replace(/\s+/g," ").split(""),w:Math.min(230,Math.max(150,m.code.length*20))}), hb=part("hub","hb",-10,0,{icon:"gear",m:"acc",w:76,d:70,h:34}), r=nd("n0",155,-85,{sym:"+",m:"green"}), a=nd("n1",95,5,{sym:"2",m:"white"}), mu=nd("n2",215,5,{sym:"*",m:"sun"}), b=nd("n3",170,90,{sym:"3",m:"white"}), c=nd("n4",260,90,{sym:"4",m:"white"}); return {B:[st,hb,r,a,mu,b,c],W:[link(st,hb,{flow:go2(1.4,"sun")}),link(hb,r,{flow:go2(1.4,"green")}),{from:"n0",to:"n1",tone:"solid"},{from:"n0",to:"n2",tone:"solid"},{from:"n2",to:"n3",tone:"solid"},{from:"n2",to:"n4",tone:"solid"}],L:[under(st,`토큰 ${m.toks}개`),above(r,"똑같은 나무!",{tone:"ok"})],V:[[-315,-120,0],[300,130,0]]}; }}
    ]};
})();

/* ═════════ 1-6. 틀렸을 때 알려 주기 ═════════ */
const SYNERR=(()=>{
  const LOCS=[
    {nm:"1줄 오류",lines:["let x = 2 + * 3","print x"],line:1,col:13,badCh:"*",errIdx:12,why:"1줄 13칸의 <code>*</code> 앞에 숫자가 빠져 있어요."},
    {nm:"2줄 오류",lines:["let x = 5","let y = (x + 2"],line:2,col:15,badCh:"끝",errIdx:13,why:"2줄 15칸, 줄이 끝났는데 <code>)</code>가 닫히지 않았어요."},
    {nm:"3줄 오류",lines:["let a = 1","let b = 2","print a +"],line:3,col:10,badCh:"끝",errIdx:8,why:"3줄 10칸, <code>+</code> 뒤에 더할 값이 빠져 있어요."}
  ];
  const EXPS=[
    {code:"let = 5",exp:"변수 이름",got:"=",at:1,toks:[["let","예약","acc"],["=","기호","bad"],["5","숫자","white"]],why:"<code>let</code> 다음엔 변수 이름이 와야 하는데 바로 <code>=</code>이 왔어요."},
    {code:"let x 5",exp:"기호 =",got:"5",at:2,toks:[["let","예약","acc"],["x","이름","green"],["5","숫자","bad"]],why:"이름 <code>x</code> 뒤에 대입 기호 <code>=</code>이 빠져 있어요."},
    {code:"2 + * 3",exp:"숫자·괄호",got:"*",at:2,toks:[["2","숫자","white"],["+","기호","sun"],["*","기호","bad"],["3","숫자","white"]],why:"<code>+</code> 뒤에는 값이 와야 하는데 연산자 <code>*</code>가 바로 이어졌어요."},
    {code:"print",exp:"식",got:"줄 끝",at:1,toks:[["print","예약","acc"],["끝","없음","bad"]],why:"무엇을 출력할지 적지 않고 줄이 끝나 버렸어요."}
  ];
  // 3단계: 괄호가 안 닫힘 (직접 위치 골라 ')' 끼워 넣어 실제 파싱!)
  const PFIX=[
    {nm:"(2 + (3 * 4)",toks:["(","2","+","(","3","*","4"],val:14},
    {nm:"(1 + 2) * (3 + 4",toks:["(","1","+","2",")","*","(","3","+","4"],val:21}
  ];
  function checkParenInsert(toks,pos){
    const arr=[...toks.slice(0,pos),")",...toks.slice(pos)];
    let p=0; const peek=()=>arr[p], eat=()=>arr[p++];
    const fac=()=>{ const t=peek(); if(!t) throw "식이 끝났어요."; if(/^\d+$/.test(t)){ eat(); return +t; } if(t==="("){ eat(); const v=exp(); if(peek()!==")") throw "괄호 짝이 아직 안 맞아요."; eat(); return v; } throw `‘${t}’ 앞에 괄호가 이상해요.`; };
    const trm=()=>{ let v=fac(); while(peek()==="*"||peek()==="/"){ const o=eat(), r=fac(); v=o==="*"?v*r:Math.trunc(v/r); } return v; };
    const exp=()=>{ let v=trm(); while(peek()==="+"||peek()==="-"){ const o=eat(), r=trm(); v=o==="+"?v+r:v-r; } return v; };
    try{ const v=exp(); if(peek()) throw `뒤에 ‘${peek()}’가 남았어요.`; return {ok:1,val:v,arr}; }
    catch(e){ return {ok:0,err:String(e),arr}; }
  }
  const MSGS=[
    {nm:"무뚝뚝함",txt:"오류",sec:180,desc:"어느 줄인지, 무엇이 틀렸는지 몰라 코드를 처음부터 다 뒤져야 해요."},
    {nm:"위치만",txt:"1줄 18칸: 문법 오류",sec:60,desc:"막힌 칸은 찾았지만, 왜 틀렸는지 한참 따져 봐야 해요."},
    {nm:"친절한 안내",txt:"1줄 18칸: 9칸 ‘(’의 짝 ‘)’가 없어요",sec:10,desc:"여는 괄호 위치까지 짚어 줘서 <b>몇 초 만에</b> 바로 고칠 수 있어요."}
  ];
  const CASC=[
    {nm:"괄호 하나 빠짐",real:1,shown:3,line1:"let x = (2 + 3",desc:"1줄에 <code>)</code> 하나 빠졌을 뿐인데, 파서가 2·3줄까지 괄호 안으로 착각해 <b>가짜 오류 2개</b>가 따라 나와요."},
    {nm:"예약어 오타",real:1,shown:4,line1:"lt x = 5",desc:"<code>let</code>을 <code>lt</code>로 잘못 쓰면 줄 전체가 꼬이고, 아래 줄은 <code>x</code>를 못 찾아 <b>4개</b>로 불어나요."}
  ];
  return {id:"syntax-error",title:"틀렸을 때 알려 주기",sub:"어디서 왜 막혔는지 정확히 짚어 주는 좋은 오류 안내를 배워요.",legend:SIM,key:"문법 오류 줄 칸 기대 토큰 오류 복구 동기화 연쇄 오류",
    init:()=>({step:0,li:0,ei:0,fi:0,ins:3,rec:0,mi:2,ci:0}),
    changed:(S,k)=>{ if(k==="fi") S.ins=2; },
    goals:[["줄과 칸으로 위치 짚기",0],["기대한 것과 받은 것 비교",1],["빠진 닫는 괄호 직접 찾기",2],["첫 오류 뒤에 계속 읽기",3],["좋은 오류 문구의 조건",4],["연쇄 오류는 첫 번째부터",5],["실행 전 안전망의 가치",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const l=LOCS[S.li]; return [["오류 위치",`${l.line}줄 ${l.col}칸`,1],["문제 조각",l.badCh,0]]; }
      if(s===1){ const e=EXPS[S.ei]; return [["기대한 것",e.exp,0],["실제 받은 것",e.got,1]]; }
      if(s===2){ const r=checkParenInsert(PFIX[S.fi].toks,S.ins); return [["끼워 넣은 칸",(S.ins+1)+"번째 앞",0],["검사 결과",r.ok?`통과! 답 ${r.val}`:"아직 오류",1]]; }
      if(s===3) return [["방식",S.rec?"건너뛰어 계속":"첫 오류서 멈춤",0],["찾은 오류",S.rec?"2개 모두":"1개만",1]];
      if(s===4) return [["고치는 시간",MSGS[S.mi].sec>=60?(MSGS[S.mi].sec/60)+"분":MSGS[S.mi].sec+"초",1]];
      if(s===5) return [["진짜 실수","1개",0],["화면에 뜬 오류",CASC[S.ci].shown+"개",1]];
      return [["1장 완성","글자 → 토큰 → 나무",1]];
    },
    steps:[
      {n:"줄과 칸",k:"직접 해보기",h:"어디서 막혔는지 줄과 칸으로 짚어 줘요",
       b:`<p>렉서가 토큰마다 <b>줄 번호와 칸 번호</b>를 적어 둬서, 파서가 막히면 정확한 자리를 가리킬 수 있어요.</p>`,
       c:S=>{ const l=LOCS[S.li]; return ctl(picks("코드 고르기","li",LOCS.map(x=>x.nm),S.li))+`<p>${l.why}</p>`; },
       r:`긴 프로그램에서 줄과 칸 번호가 없으면 오타 하나를 찾는 데도 몇 분씩 걸려요.`,
       scene:S=>{ const l=LOCS[S.li], txt=l.lines[l.line-1], st=part("compiler1Strip","st",-65,0,{chars:txt.split(""),w:Math.max(230,txt.length*22),errAt:l.errIdx}), br=part("breaker","br",225,0,{open:1}); return {B:[st,br],L:[above(st,`${l.line}줄 ${l.col}칸 ^`,{tone:"bad"}),under(st,txt),under(br,"파서 멈춤",{tone:"bad"})],W:[{...link(st,br),tone:"cut"}]}; }},
      {n:"기대와 실제",k:"직접 해보기",h:"기대한 토큰과 받은 토큰을 나란히 적어요",
       b:`<p>파서는 규칙상 다음에 올 토큰을 알고 있어요. <b>기대한 것</b>과 <b>실제로 받은 것</b>이 다르면 바로 멈춰요.</p>`,
       c:S=>{ const e=EXPS[S.ei]; return ctl(picks("틀린 식 고르기","ei",EXPS.map(x=>x.code),S.ei))+`<p>${e.why}</p>`; },
       scene:S=>{ const e=EXPS[S.ei], ts=e.toks.map(([t,tag,m],i)=>part("compiler1Token","t"+i,-210+i*76,-75,{txt:t,tag,m,w:66})), hb=part("hub","hb",-20,55,{icon:"x",m:"bad",w:80,d:70,h:34}), ex=part("compiler1Token","ex",185,55,{txt:e.exp,tag:"기대",m:"sun",w:102}); return {B:[...ts,hb,ex],L:[above(ts[e.at],`받음: ${e.got}`,{tone:"bad"}),above(ex,`기대: ${e.exp}`,{tone:"sun"})],W:[{...link(ts[e.at],hb,{turn:"y"}),tone:"cut"},link(hb,ex,{tone:"sun"})],V:[[-260,-110,0],[260,110,0]]}; }},
      {n:"괄호 찾기",k:"직접 해보기",h:"빠진 닫는 괄호 `)`를 직접 끼워 넣어 봐요",
       b:`<p>여는 괄호보다 닫는 괄호가 하나 적어요. 슬라이더를 옮겨 <b>올바른 자리</b>에 <code>)</code>를 넣어 보세요.</p>`,
       c:S=>{ const pz=PFIX[S.fi], r=checkParenInsert(pz.toks,S.ins); return ctl(picks("문제","fi",PFIX.map(x=>x.nm),S.fi)+GAP+range("‘)’를 넣을 자리","ins",S.ins,1,pz.toks.length,1,`${S.ins+1}번째 앞`,"앞쪽","맨 끝"))+`<p>${r.ok?`<b>고쳤어요!</b> <code>${r.arr.join(" ")}</code> → 값 <b>${r.val}</b>!`:`여기 넣으면 <code>${r.arr.join(" ")}</code>: ${r.err}`}</p>`; },
       scene:S=>{ const pz=PFIX[S.fi], r=checkParenInsert(pz.toks,S.ins), st=part("compiler1Strip","st",-55,0,{chars:r.arr,w:Math.max(240,r.arr.length*30),hi:r.ok?S.ins:-1,errAt:r.ok?-1:S.ins}), br=part("breaker","br",235,0,{open:r.ok?0:1}); return {B:[st,br],L:[above(st,r.ok?`성공! 값 = ${r.val}`:"아직 안 맞아요",{tone:r.ok?"ok":"bad"}),under(br,r.ok?"통과":"오류",{tone:r.ok?"ok":"bad"})],W:[{...link(st,br),tone:r.ok?"road":"cut",flow:r.ok?go2(1.3,"green"):null}]}; }},
      {n:"계속 읽기",k:"직접 해보기",h:"첫 오류에서 멈출까요, 계속 읽을까요?",legend:EX,
       b:`<p>3줄 코드에 실수가 2곳(1줄·3줄) 있어요. 첫 오류에서 바로 멈추면 뒤의 실수를 고치러 두 번 돌려야 해요.</p>`,
       c:S=>ctl(picks("파서 전략","rec",["첫 오류에서 멈추기","다음 줄로 건너뛰어 계속"],S.rec))+`<p>${S.rec?"1줄에서 오류가 나도 <b>줄 끝까지 건너뛰고</b> 2·3줄을 계속 읽어 <b>2개 모두</b> 한 번에 알려 줘요.":"1줄 오류만 보고 멈춰서 3줄의 빠진 괄호는 아직 발견하지 못했어요."}</p>`,
       r:`줄 끝이나 세미콜론(;) 같은 안전한 경계로 건너뛰는 기술을 오류 복구(동기화)라고 해요.`,
       scene:S=>{ const l1=part("compiler1Strip","l1",-85,-105,{chars:"let x = 2 +".split(""),w:230,errAt:10}), l2=part("compiler1Strip","l2",-85,0,{chars:"let y = 3 * 4".split(""),w:230,m:S.rec?"teal":"off"}), l3=part("compiler1Strip","l3",-85,105,{chars:"print (y + 1".split(""),w:230,errAt:S.rec?11:-1,m:S.rec?"navy":"off"}), hb=part("hub","hb",195,0,{icon:S.rec?"loop":"x",m:S.rec?"sun":"bad"}); return {B:[l1,l2,l3,hb],L:[above(l1,"1줄: 오류 발견",{tone:"bad"}),under(l3,S.rec?"3줄: 오류도 발견!":"3줄: 아직 못 봄",{tone:S.rec?"bad":"mute"}),above(hb,S.rec?"건너뛰어 계속":"여기서 멈춤",{tone:S.rec?"sun":"bad"})],W:[{...link(l1,hb,{at:75}),tone:"cut"},...(S.rec?[link(l2,hb,{at:75,flow:go2(1.5,"green")}),{...link(l3,hb,{at:75}),tone:"cut"}]:[])]}; }},
      {n:"좋은 문구",k:"직접 해보기",h:"친절한 오류 문구가 시간을 아껴요",legend:EX,
       b:`<p><code>let a = (2 + 3 * 4</code>에 오류가 났을 때, 안내 문장에 따라 고치는 시간이 달라져요.</p>`,
       c:S=>{ const m=MSGS[S.mi]; return ctl(picks("오류 문구 고르기","mi",MSGS.map(x=>x.nm),S.mi))+`<p><code>${m.txt}</code><br>${m.desc}</p>`; },
       r:`Rust·Elm 같은 컴파일러는 틀린 곳에 밑줄과 수정 제안까지 보여 줘요.`,
       scene:S=>{ const m=MSGS[S.mi], lp=part("laptop","lp",-215,0,{ui:S.mi===2?"web":"err"}), dc=part("doc","dc",-10,0,{w:64,d:24,h:84,m:S.mi===2?"green":S.mi===1?"sun":"bad"}), ck=part("clock","ck",205,0,{t:m.sec/200,st:S.mi===0?"bad":"ok"}); return {B:[lp,dc,ck],L:[under(lp,"개발자"),above(dc,m.nm,{tone:S.mi===2?"ok":S.mi===1?"sun":"bad"}),above(ck,m.sec>=60?(m.sec/60)+"분 걸림":m.sec+"초 만에 해결!",{tone:S.mi===2?"ok":"bad"})],W:[link(dc,lp,{flow:go2(1.4,S.mi===2?"green":"bad")}),link(dc,ck)]}; }},
      {n:"연쇄 오류",k:"직접 해보기",h:"오류 하나가 가짜 오류를 불러요",legend:EX,
       b:`<p>계속 읽다 보면 <b>앞의 실수 하나</b> 때문에 뒤 줄까지 줄줄이 틀려 보일 때가 있어요.</p>`,
       c:S=>{ const c=CASC[S.ci]; return ctl(picks("상황 고르기","ci",CASC.map(x=>x.nm),S.ci))+`<p>${c.desc}</p>`; },
       r:`오류가 많이 떠도 <b>가장 위의 1번 오류</b>부터 고쳐 보세요. 뒤가 함께 풀려요.`,
       scene:S=>{ const c=CASC[S.ci], B=seq(c.shown,i=>part("pack","e"+i,-180+i*125,0,{w:76,d:58,h:46+(i===0?16:0),text:i===0?"진짜 1":`연쇄 ${i+1}`,fs:15,m:i===0?"bad":"sun",delay:i*50})); return {B,W:seq(c.shown-1,i=>link(B[i],B[i+1],{tone:"cut",flow:go2(1.2,"bad",1)})),L:[above(B[0],"1번부터 고쳐요!",{tone:"bad"}),under(B[c.shown-1],"같이 사라질 오류",{tone:"mute"})],V:[[-240,-50,0],[260,80,0]]}; }},
      {n:"안전망",k:"개념",h:"실행하기 전에 미리 잡아 주는 고마운 친구예요",legend:EX,
       b:`<p>빨간 오류 줄이 성가셔 보이지만, 프로그램이 <b>돌아가다 갑자기 멈추기 전에</b> 미리 막아 주는 안전망이에요.</p><p>이제 글자를 토큰으로 자르고 구문 트리를 세웠어요. 다음 장에서는 이 나무의 <b>뜻과 종류</b>를 확인해요.</p>`,
       r:`오류를 일찍 발견할수록 고치는 비용이 훨씬 적어요. 1장의 구문 검사가 첫 번째 관문이에요.`,
       scene:()=>{ const s=part("compiler1Strip","s",-255,0,{chars:["2","+","3","*","4"],w:135}), t=part("compiler1Token","t",-85,0,{txt:"3*4",tag:"토큰",m:"sun",w:72}), n=part("compiler1Node","n",75,0,{sym:"+",m:"acc"}), sf=part("safe","sf",235,0,{icon:"shield",m:"green"}); return {B:[s,t,n,sf],L:[under(s,"글자"),above(t,"토큰"),under(n,"구문 트리"),above(sf,"1장 검사 통과!",{tone:"ok"})],W:[link(s,t,{flow:go2(1.4,"sun")}),link(t,n,{flow:go2(1.4,"sun")}),link(n,sf,{flow:go2(1.4,"green")})]}; }}
    ]};
})();
