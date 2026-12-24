"use strict";
/* ═════════ 3장 기계어와 레지스터 ═════════ */
{
  // 스택 꽂이: 바닥판, 양쪽 기둥, 층층이 쌓이는 값 판
  ART.compiler3Stack=(w,d,h,o)=>{
    const items=o.items||[], cap=o.cap||5, err=o.err?1:0, base=err?MAT.bad:MAT.steel, sh=(h-18)/cap;
    let s=cube(0,0,0,w,d,10,base)+cube(2,2,10,7,7,h-10,base)+cube(w-9,2,10,7,7,h-10,base)+onF(9,10,w-18,h-12,6,"rgba(140,165,200,.14)");
    for(let i=1;i<cap;i++) s+=line([[9,6,10+i*sh],[w-9,6,10+i*sh]],"rgba(100,120,150,.3)",1);
    const vis=items.slice(0,cap);
    vis.forEach((it,i)=>{
      const z=11+i*sh, th=Math.max(10,sh-4), m=MAT[it.m||"sun"], dark=it.m==="acc"||it.m==="bad"||it.m==="violet"||it.m==="navy"||it.m==="green"||it.m==="teal";
      s+=cube(9,10,z,w-18,d-16,th,m)+word(String(it.t),"F",w/2,d-6,z+th/2,o.fs||14,dark?"#fff":"#1c2940",o.mono);
      if(i===vis.length-1) s+=onR(d*.32,z+th*.3,d*.32,th*.4,w-9,LED[err?"bad":"busy"]);
    });
    if(o.lbl) s+=word(o.lbl,"F",w/2,d,5,10,"#1c2940",1);
    if(err) s+=ico("x","S",w/2,d/2,h*.72,40,"#ff6b57",4.2);
    return s;
  };
  SIZE.compiler3Stack=[96,80,154];

  // 레지스터 작업대 칩: 다리가 달린 칩 위에 R0~R3 칸이 나란히 놓여요
  ART.compiler3Reg=(w,d,h,o)=>{
    const slots=o.slots||[{k:"R0",v:""},{k:"R1",v:""},{k:"R2",v:""}], n=slots.length, bw=(w-22)/n;
    let s="";
    for(let i=0;i<6;i++) s+=cube(w-7,d*.14+i*d*.76/6,0,7,d*.05,12,MAT.steel);
    for(let i=0;i<8;i++) s+=cube(w*.1+i*w*.8/8,d-7,0,w*.04,7,12,MAT.steel);
    s+=cube(4,4,8,w-10,d-10,h-18,o.st==="off"?MAT.off:MAT.navy);
    slots.forEach((sl,i)=>{
      const bx=10+i*bw, has=sl.v!==undefined&&sl.v!=="", hi=o.hi===i;
      const mn=sl.m||(has?"sun":"off"), m=MAT[mn], dark=mn==="acc"||mn==="bad"||mn==="violet"||mn==="navy"||mn==="green"||mn==="teal";
      const bh=has?10:4, bz=h-12;
      s+=cube(bx+2,11,bz,bw-5,d-22,bh,m);
      s+=word(has?String(sl.v):"-","T",bx+bw/2,d/2,bz+bh,n>3?13:15,dark?"#fff":"#1c2940",1);
      s+=onF(bx+3,13,bw-7,15,d-6,hi?"#f8d493":"#16203a",'class="k"');
      s+=word(sl.k,"F",bx+bw/2,d-6,20.5,11,hi?"#1c2940":"#e6ecf3",1);
      s+=onF(bx+bw*.38,31,bw*.24,4,d-6,LED[sl.st||(hi?"busy":has?"ok":"off")],hi?'class="n led"':NOL);
    });
    return s;
  };
  SIZE.compiler3Reg=[168,90,48];

  // 비트 기판: 8비트 기계어 명령을 구역별 색과 스위치 높이로 보여 줘요
  ART.compiler3Bits=(w,d,h,o)=>{
    const bits=String(o.bits||"00000000"), n=bits.length, gr=o.groups||[[2,"acc"],[2,"sun"],[4,"green"]], cw=(w-16)/n;
    const gm=[], gi=[];
    gr.forEach(([len,m],k)=>{ for(let i=0;i<len;i++){ gm.push(m); gi.push(k); } });
    let s=cube(0,0,0,w,d,16,MAT.navy);
    for(let i=0;i<n;i++){
      const bx=8+i*cw, on=bits[i]==="1", dim=o.hi!==undefined&&o.hi>=0&&gi[i]!==o.hi;
      const m=dim?MAT.off:on?MAT[gm[i]||"sun"]:MAT.steel, sh=on?18:6;
      if(i>0&&gi[i]!==gi[i-1]) s+=line([[bx,6,16.5],[bx,d-6,16.5]],"rgba(255,255,255,.55)",1.8);
      s+=cube(bx+2,11,16,cw-4,d-22,sh,m);
      s+=word(bits[i],"F",bx+cw/2,d,8,12,on&&!dim?"#ffe3a1":"#9fb1c6",1);
    }
    return s;
  };
  SIZE.compiler3Bits=[252,72,38];
}

const STACKVM=(()=>{
  const EXPR=[
    {op:"PUSH 1",s:[1],d:"1을 스택 맨 위에 올려요."},
    {op:"PUSH 2",s:[1,2],d:"2를 그 위에 올려요."},
    {op:"ADD",s:[3],d:"위 두 값(1, 2)을 꺼내 더해 3을 올려요.",alu:"1+2=3"},
    {op:"PUSH 3",s:[3,3],d:"3을 올려요. 앞의 3은 아래에 남아요."},
    {op:"PUSH 4",s:[3,3,4],d:"4를 올려요. 지금 스택에 3개가 쌓였어요."},
    {op:"ADD",s:[3,7],d:"3과 4를 꺼내 더해 7을 올려요.",alu:"3+4=7"},
    {op:"MUL",s:[21],d:"3과 7을 꺼내 곱해 답 21을 올려요.",alu:"3×7=21"}
  ];
  const OPS=[
    {k:"PUSH 4",s:[2,3,4],x:10,d:"숫자 4를 스택 맨 위에 올려요. 변수는 그대로예요."},
    {k:"ADD",s:[5],x:10,d:"맨 위 둘(2, 3)을 꺼내 더해 5를 올려요."},
    {k:"MUL",s:[6],x:10,d:"맨 위 둘(2, 3)을 꺼내 곱해 6을 올려요."},
    {k:"LOAD x",s:[2,3,10],x:10,d:"변수 칸 x의 값 10을 복사해 스택 위에 올려요."},
    {k:"STORE x",s:[2],x:3,d:"맨 위 값 3을 꺼내 변수 칸 x에 덮어써요."}
  ];
  const VPRG=[
    {op:"PUSH 2",s:[2],x:null,d:"2를 스택에 올려요."},
    {op:"PUSH 3",s:[2,3],x:null,d:"3을 스택에 올려요."},
    {op:"ADD",s:[5],x:null,d:"2와 3을 더해 5를 만들어요."},
    {op:"STORE x",s:[],x:5,d:"5를 꺼내 변수 x 칸에 저장해요. 스택이 비어요."},
    {op:"LOAD x",s:[5],x:5,d:"x 칸에서 5를 읽어 스택에 올려요."},
    {op:"PUSH 4",s:[5,4],x:5,d:"곱할 수 4를 올려요."},
    {op:"MUL",s:[20],x:5,d:"5와 4를 곱해 20을 구해요."}
  ];
  const PRGS=[
    {name:"(1+2)*(3+4)",code:[["PUSH",1],["PUSH",2],["ADD"],["PUSH",3],["PUSH",4],["ADD"],["MUL"]]},
    {name:"2+3*4",code:[["PUSH",2],["PUSH",3],["PUSH",4],["MUL"],["ADD"]]},
    {name:"a=3; a*a+1",code:[["PUSH",3],["STORE","a"],["LOAD","a"],["LOAD","a"],["MUL"],["PUSH",1],["ADD"]]}
  ];
  const runPrg=(pi,pc)=>{
    const code=PRGS[pi].code, st=[]; let a=null, last="대기";
    for(let i=0;i<pc&&i<code.length;i++){
      const [op,v]=code[i]; last=v!==undefined?`${op} ${v}`:op;
      if(op==="PUSH") st.push(v);
      else if(op==="ADD"){ const y=st.pop(), x=st.pop(); st.push(x+y); }
      else if(op==="MUL"){ const y=st.pop(), x=st.pop(); st.push(x*y); }
      else if(op==="STORE"){ a=st.pop(); }
      else if(op==="LOAD"){ st.push(a); }
    }
    return {st,a,last,done:pc>=code.length,len:code.length};
  };
  const toItems=(arr,hi)=>arr.map((v,i)=>({t:String(v),m:i===arr.length-1&&hi?"acc":"sun"}));
  return {id:"stackvm",title:"쌓아 놓고 계산하는 기계",sub:"접시를 쌓듯 값을 올리고 꺼내며 식을 계산하는 가상 기계예요.",legend:SIM,key:"스택 머신 stack push pop 후위 표기법 바이트코드 점프 가상 기계",
    init:()=>({step:0,st:[3],nxt:0,msg:"3이 들어 있어요. 단추를 눌러 보세요.",pc2:0,op:0,pc4:0,jx:0,prg:0,pc6:0}),
    enter:S=>{ if(S.step===5) S.pc6=0; },
    changed:(S,k)=>{ if(k==="prg") S.pc6=0; },
    acts:{
      push:S=>{ if(S.st.length>=5){ S.msg="5칸이 꽉 찼어요. 먼저 꺼내거나 더하세요."; return; } const v=[2,5,4,1][S.nxt%4]; S.nxt++; S.st.push(v); S.msg=`${v}를 맨 위에 올렸어요 (PUSH ${v}).`; },
      add:S=>{ if(S.st.length<2){ S.msg="더하려면 값이 2개 이상 쌓여 있어야 해요."; return; } const b=S.st.pop(), a=S.st.pop(); S.st.push(a+b); S.msg=`${a}와 ${b}를 꺼내 더해 ${a+b}를 올렸어요 (ADD).`; },
      pop:S=>{ if(!S.st.length){ S.msg="스택이 이미 비어 있어요."; return; } const v=S.st.pop(); S.msg=`맨 위 ${v}를 꺼냈어요 (POP).`; },
      clr:S=>{ S.st=[3]; S.nxt=0; S.msg="처음 상태(3)로 되돌렸어요."; },
      vmStep:S=>{ const n=PRGS[S.prg].code.length; if(S.pc6>=n) return false; S.pc6++; if(S.pc6>=n) return false; },
      vmReset:S=>{ S.pc6=0; }
    },
    goals:[["스택에 넣고 꺼내기",0],["(1+2)*(3+4) 후위 실행",1],["기본 명령과 변수 저장소",2],["조건 따라 점프하기",4],["한 줄씩 실행해 보기",5],["스택 기계의 득과 실",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["쌓인 값",S.st.length+"개",0],["맨 위 값",S.st.length?String(S.st.at(-1)):"비어 있음",1]];
      if(s===1) return [["실행한 줄",`${S.pc2} / 7줄`,0],["맨 위 값",S.pc2?String(EXPR[S.pc2-1].s.at(-1)):"비어 있음",1]];
      if(s===2) return [["고른 명령",OPS[S.op].k,0],["스택 개수",OPS[S.op].s.length+"개",1]];
      if(s===3) return [["실행한 줄",`${S.pc4} / 7줄`,0],["변수 x",S.pc4>=4?"5":"비어 있음",1]];
      if(s===4) return [["변수 x",S.jx?"5 (0 아님)":"0",0],["스택 결과",S.jx?"100":"10",1]];
      if(s===5){ const r=runPrg(S.prg,S.pc6); return [["줄 번호",`${S.pc6} / ${r.len}`,0],["맨 위 값",r.st.length?String(r.st.at(-1)):"비어 있음",1]]; }
      return [["(1+2)*(3+4)","7줄",0],["명령 길이","짧음",1]];
    },
    steps:[
      {n:"넣고 꺼내기",k:"직접 해보기",h:"접시를 쌓듯 값을 올려요",
       b:`<p>식당 접시 꽂이처럼 맨 위에서만 넣고 빼는 통을 <b>스택</b>이라고 해요. 넣기는 <b>PUSH</b>, 빼기는 <b>POP</b>이에요.</p>`,
       c:S=>ctl(act("push",`PUSH ${[2,5,4,1][S.nxt%4]} (올리기)`)+act("add","ADD (위 둘 더하기)",1)+act("pop","POP (꺼내기)",1))+`<p>${S.msg}</p>`,
       r:`알고리즘 앱의 스택 구조를 그대로 계산 기계로 만든 거예요. 늘 맨 위만 보니 규칙이 단순해요.`,
       scene:S=>{
         const sk=part("compiler3Stack","sk",-50,0,{items:toItems(S.st,1),cap:5,lbl:`SP=${S.st.length}`});
         const alu=part("chip","alu",190,0,{text:"+",m:"acc",st:S.st.length>=2?"ok":"off"});
         return {B:[sk,alu],L:[under(sk,"스택 (최대 5칸)"),above(alu,"더하기 장치",{tone:S.st.length>=2?"sun":"mute"})],W:[{...link(sk,alu),flow:S.st.length>=2?go2(1.8,"sun",1):null}]};
       }},
      {n:"후위 실행",k:"직접 해보기",h:"(1+2)*(3+4)를 차례대로 풀어요",
       b:`<p>숫자 뒤에 기호가 오는 <b>후위 식</b>은 스택에 그대로 넣으면 풀려요. 7줄을 한 줄씩 따라가 봐요.</p>`,
       c:S=>ctl(range("실행한 줄","pc2",S.pc2,0,7,1,S.pc2?`${S.pc2}줄: ${EXPR[S.pc2-1].op}`:"0줄 (시작)","시작","7줄 끝"))+`<p>${S.pc2?EXPR[S.pc2-1].d:"막대를 오른쪽으로 밀어 PUSH 1부터 실행해 보세요."}</p>`,
       r:`1장에서 만든 구문 트리를 후위 순회하면 이 7줄이 바로 나와요. 괄호가 하나도 필요 없어요.`,
       scene:S=>{
         const cur=S.pc2?EXPR[S.pc2-1]:null, st=cur?cur.s:[];
         const mon=part("monitor","code",-240,0,{text:cur?cur.op:"대기",fs:18,st:S.pc2===7?"ok":"busy"});
         const sk=part("compiler3Stack","sk",0,0,{items:toItems(st,1),cap:5,lbl:`${st.length}개`});
         const alu=part("chip","alu",230,0,{text:cur?.alu||"ALU",fs:16,m:cur?.alu?"acc":"steel"});
         return {B:[mon,sk,alu],L:[under(mon,"현재 명령"),above(sk,st.length?`맨 위: ${st.at(-1)}`:"비어 있음",{tone:S.pc2===7?"ok":"sun"}),under(alu,"계산 장치")],W:[{...link(mon,sk),flow:S.pc2?go2(1.4,"sun",1):null},{...link(sk,alu),flow:cur?.alu?go2(1.1,"acc",2):null}]};
       }},
      {n:"명령 목록",k:"직접 해보기",h:"몇 가지 명령이면 충분해요",
       b:`<p>스택이 <b>[2, 3]</b>이고 변수 <b>x = 10</b>인 상태예요. 명령 하나를 골라 결과를 확인해 보세요.</p>`,
       c:S=>ctl(picks("실행할 명령","op",OPS.map(o=>o.k),S.op))+`<p>${OPS[S.op].d}</p>`,
       r:`명령에 ‘어느 칸끼리 더하라’고 적지 않아도 늘 맨 위 값을 쓰므로 명령 하나가 짧아요.`,
       scene:S=>{
         const o=OPS[S.op], mem=S.op>=3;
         const mon=part("monitor","code",-250,0,{text:o.k,fs:18});
         const sk=part("compiler3Stack","sk",0,0,{items:toItems(o.s,1),cap:5,lbl:"스택"});
         const dr=part("drawers","mem",240,0,{r:2,c:2,open:mem?0:-1,m:mem?"sun":"card"});
         return {B:[mon,sk,dr],L:[under(mon,"명령"),above(sk,`스택 [${o.s.join(", ")}]`,{tone:"sun"}),under(dr,`변수 x = ${o.x}`,{tone:mem?"ok":"mute"})],W:[{...link(mon,sk),flow:go2(1.5,"sun",1)},{...link(sk,dr,{back:S.op===3}),flow:mem?go2(1.3,S.op===3?"acc":"green",1):null}]};
       }},
      {n:"변수 저장소",k:"직접 해보기",h:"이름 붙은 칸에 값을 맡겨요",
       b:`<p><code>let x = 2 + 3</code> 뒤에 <code>x * 4</code>를 구해요. 계산이 끝나면 <b>STORE</b>로 변수 서랍에 넣어 둬요.</p>`,
       c:S=>ctl(range("실행한 줄","pc4",S.pc4,0,7,1,S.pc4?`${S.pc4}줄: ${VPRG[S.pc4-1].op}`:"0줄 (시작)","시작","7줄 끝"))+`<p>${S.pc4?VPRG[S.pc4-1].d:"2+3을 계산해 x에 넣었다가 다시 꺼내 4를 곱해 봐요."}</p>`,
       r:`스택은 잠깐 쓰는 계산대이고, 변수는 따로 마련한 서랍장에 번호를 붙여 보관해요.`,
       scene:S=>{
         const cur=S.pc4?VPRG[S.pc4-1]:null, st=cur?cur.s:[], x=cur?cur.x:null;
         const mon=part("monitor","code",-245,0,{text:cur?cur.op:"대기",fs:17});
         const sk=part("compiler3Stack","sk",0,0,{items:toItems(st,1),cap:5,lbl:"스택"});
         const dr=part("drawers","mem",240,0,{r:2,c:2,open:S.pc4===4||S.pc4===5?0:-1,m:x!==null?"sun":"card"});
         return {B:[mon,sk,dr],L:[under(mon,"명령"),above(sk,st.length?`스택 [${st.join(", ")}]`:"스택 비어 있음",{tone:S.pc4===7?"ok":"sun"}),under(dr,x!==null?`서랍 x = ${x}`:"서랍 x (빔)",{tone:x!==null?"ok":"mute"})],W:[link(mon,sk),{...link(sk,dr,{back:S.pc4===5}),flow:S.pc4===4||S.pc4===5?go2(1.2,"acc",2):null}]};
       }},
      {n:"조건 점프",k:"직접 해보기",h:"값에 따라 줄을 건너뛰어요",
       b:`<p><b>JZ</b>는 스택 맨 위가 0이면 정해진 줄로 건너뛰어요. <code>x</code>가 0이면 10을, 아니면 100을 올려요.</p>`,
       c:S=>ctl(picks("변수 x의 값","jx",["x = 0 (건너뜀)","x = 5 (그대로 진행)"],S.jx))+`<p>${S.jx?"맨 위가 5(0 아님)라 건너뛰지 않고 <b>PUSH 100</b>을 실행해요.":"맨 위가 0이라 <b>JZ</b>가 작동해 PUSH 100을 건너뛰고 <b>PUSH 10</b>으로 가요."}</p>`,
       r:`뒤쪽 줄로 점프하면 반복문이 돼요. 조건 점프 하나만 있어도 if문과 반복문을 모두 만들 수 있어요.`,
       scene:S=>{
         const h=part("hub","jz",-230,0,{icon:"split",m:"acc"});
         const p1=part("pack","b1",0,-125,{w:98,d:50,h:38,text:"PUSH 100",fs:13,m:S.jx?"sun":"off"});
         const p2=part("pack","b2",0,125,{w:98,d:50,h:38,text:"PUSH 10",fs:13,m:S.jx?"off":"sun"});
         const sk=part("compiler3Stack","sk",240,0,{items:[{t:S.jx?"100":"10",m:"acc"}],cap:4,lbl:"결과"});
         return {B:[h,p1,p2,sk],L:[under(h,`JZ 검사 (x=${S.jx?5:0})`),above(p1,"0이 아닐 때",{tone:S.jx?"sun":"mute"}),under(p2,"0일 때 (점프)",{tone:S.jx?"mute":"sun"}),above(sk,`결과 ${S.jx?100:10}`,{tone:"ok"})],W:[{...link(h,p1,{at:-110}),tone:S.jx?"sun":"mute",flow:S.jx?go2(1.3,"sun",1):null},{...link(h,p2,{at:-110}),tone:S.jx?"mute":"sun",flow:S.jx?null:go2(1.3,"sun",1)},{...link(p1,sk,{at:120}),tone:S.jx?"acc":"mute"},{...link(p2,sk,{at:120}),tone:S.jx?"mute":"acc"}]};
       }},
      {n:"한 줄씩 보기",k:"직접 해보기",h:"기계가 한 줄씩 도는 모습",
       b:`<p>세 가지 식을 골라 가상 기계에서 직접 돌려 보세요. 줄 번호가 넘어가며 스택이 바뀌어요.</p>`,
       c:S=>{ const r=runPrg(S.prg,S.pc6); return ctl(picks("프로그램","prg",PRGS.map(p=>p.name),S.prg)+GAP+playBtn("vmStep","자동 실행",550)+act("vmStep","한 줄 실행",1)+act("vmReset","처음부터",1))+`<p>${!S.pc6?"실행 단추를 눌러 한 줄씩 돌려 보세요.":r.done?`실행 끝! 스택 맨 위에 답 <b>${r.st.at(-1)}</b>이 남았어요.`:`방금 실행: <b>${r.last}</b> · 스택 [${r.st.join(", ")}]`}</p>`; },
       scene:S=>{
         const r=runPrg(S.prg,S.pc6), nxt=PRGS[S.prg].code[S.pc6], nxtT=nxt?(nxt[1]!==undefined?`${nxt[0]} ${nxt[1]}`:nxt[0]):"끝!";
         const mon=part("monitor","code",-245,0,{text:r.last,fs:17,st:r.done?"ok":"busy"});
         const sk=part("compiler3Stack","sk",0,0,{items:toItems(r.st,1),cap:5,lbl:`PC=${S.pc6}`});
         const out=part("chip","alu",235,0,{text:r.done?String(r.st.at(-1)):nxtT,fs:15,m:r.done?"green":"acc"});
         return {B:[mon,sk,out],L:[under(mon,`방금: ${r.last}`),above(sk,r.st.length?`스택 ${r.st.length}개`:"비어 있음",{tone:"sun"}),under(out,r.done?"최종 답":`다음: ${nxtT}`,{tone:r.done?"ok":"mute"})],W:[{...link(mon,sk),flow:!r.done&&S.pc6?go2(1.3,"sun",1):null},{...link(sk,out),flow:r.done?go2(1.3,"green",1):null}]};
       }},
      {n:"득과 실",k:"개념",h:"만들기 쉽지만 명령이 길어져요",legend:EX,
       b:`<table class="calc"><tr><th></th><th>스택 기계</th></tr><tr><td><b>좋은 점</b></td><td>번역이 쉽고 명령 하나가 짧아요</td></tr><tr><td><b>아쉬운 점</b></td><td>값을 올렸다 내려 명령 수가 많아요</td></tr></table><p><code>(1+2)*(3+4)</code>를 푸는 데 <b>7줄</b>이나 썼어요. 다음 레슨에서는 더 빠른 <b>레지스터</b> 방식을 비교해 봐요.</p>`,
       r:`자바 가상 기계(JVM), 파이썬 바이트코드, 웹어셈블리(Wasm)가 이런 스택 기계 방식을 써요.`,
       scene:()=>{
         const sk=part("compiler3Stack","sk",-165,0,{items:[{t:"3",m:"sun"},{t:"7",m:"acc"}],cap:5,lbl:"7줄"});
         const rg=part("compiler3Reg","rg",165,0,{slots:[{k:"R0",v:"3",m:"sun"},{k:"R1",v:"7",m:"acc"},{k:"R2",v:""}],hi:0});
         return {B:[sk,rg],L:[under(sk,"스택 기계 (7줄)"),under(rg,"레지스터 기계 (다음 장)")],W:[{...link(sk,rg),tone:"acc",arrow:1}]};
       }}
    ]};
})();

const REGS=(()=>{
  const RCNT=[4,8,16,32];
  const ST_STEPS=[
    {op:"PUSH 1",s:[1]},{op:"PUSH 2",s:[1,2]},{op:"ADD",s:[3]},
    {op:"PUSH 3",s:[3,3]},{op:"PUSH 4",s:[3,3,4]},{op:"ADD",s:[3,7]},{op:"MUL",s:[21]}
  ];
  const RG_STEPS=[
    {op:"SET R0, 1",r:["1","",""],hi:0},{op:"ADD R0, 2",r:["3","",""],hi:0},
    {op:"SET R1, 3",r:["3","3",""],hi:1},{op:"ADD R1, 4",r:["3","7",""],hi:1},
    {op:"MUL R0, R1",r:["21","7",""],hi:0}
  ];
  const EXPRS=[
    {t:"1+2",st:3,rg:2,slots:1,d:"짧은 식은 1줄 차이예요."},
    {t:"(1+2)*(3+4)",st:7,rg:5,slots:2,d:"중간 값 2개를 R0, R1에 두고 바로 곱해요."},
    {t:"(1+2)*(3+4)+(5+6)",st:11,rg:8,slots:3,d:"식이 길어질수록 스택의 올리고 내리는 줄이 더 빨리 늘어나요."}
  ];
  return {id:"regs",title:"레지스터라는 작업대",sub:"CPU 바로 옆의 아주 빠른 작은 칸, 레지스터로 계산해 봐요.",legend:EX,key:"레지스터 register 작업대 명령 수 스택 기계 비교 스필 spill 메모리 속도",
    init:()=>({step:0,rc:0,mch:0,st3:5,dst:1,rn:2,sp:1,ex:1}),
    changed:(S,k)=>{ if(k==="mch") S.st3=S.mch?5:7; },
    goals:[["빠른 작업대 레지스터",0],["레지스터 칸 수가 적은 이유",1],["(1+2)*(3+4) 명령 수 비교",2],["직접 레지스터에 담기",3],["칸이 모자랄 때 쏟아내기",4],["읽고 쓰는 속도 차이",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["레지스터","CPU 바로 옆",1],["메모리","조금 먼 창고",0]];
      if(s===1){ const n=RCNT[S.rc], b=Math.log2(n); return [["레지스터 수",n+"개",0],["번호 비트",b+"비트",1]]; }
      if(s===2) return [["스택 기계","7줄",S.mch?0:1],["레지스터 기계","5줄",S.mch?1:0]];
      if(s===3) return [["기대한 답","21",0],["계산된 답",S.dst===0?"49 (틀림)":"21 (맞음)",1]];
      if(s===4) return [["필요한 값","3개",0],["메모리 쏟아내기",S.rn<3?"1개 (2번 왕복)":"0개",1]];
      if(s===5) return [["레지스터만","10박자",0],["지금 총 시간",`${10+S.sp*100}박자`,1]];
      const e=EXPRS[S.ex]; return [["스택 기계",e.st+"줄",0],["레지스터 기계",e.rg+"줄",1]];
    },
    steps:[
      {n:"빠른 작업대",k:"개념",h:"CPU 바로 옆의 작은 책상이에요",
       b:`<p>창고(메모리)에 매번 다녀오면 느려요. 계산기 바로 옆에 숫자를 잠깐 올려 두는 초고속 칸이 <b>레지스터</b>예요.</p><p>시스템 디자인과 논리 회로 앱의 CPU가 계산할 때 가장 먼저 꺼내 쓰는 자리예요.</p>`,
       r:`레지스터는 CPU 칩 안에 직접 새겨져 있어서 신호가 오가는 거리부터 메모리와 달라요.`,
       scene:()=>{
         const alu=part("chip","alu",-260,0,{text:"계산기",fs:16,m:"acc"});
         const rg=part("compiler3Reg","rg",-10,0,{slots:[{k:"R0",v:"3",m:"sun"},{k:"R1",v:"7",m:"acc"},{k:"R2",v:""}],hi:0});
         const mem=part("drawers","mem",255,0,{r:4,c:3,m:"card"});
         return {B:[alu,rg,mem],L:[above(alu,"CPU 계산기"),under(rg,"레지스터 (아주 빠름)",{tone:"sun"}),above(mem,"메모리 (넓지만 느림)")],W:[{...link(alu,rg),flow:go2(.8,"green",3)},{...link(rg,mem),flow:go2(3.2,"bad",1)}]};
       }},
      {n:"적은 칸 수",k:"직접 해보기",h:"빠른 대신 칸을 많이 못 만들어요",legend:SIM,
       b:`<p>레지스터가 많으면 칩 자리도 커지고, 명령마다 <b>어느 칸인지 적는 비트</b>도 늘어나요.</p>`,
       c:S=>{ const n=RCNT[S.rc], b=Math.log2(n); return ctl(range("레지스터 개수","rc",S.rc,0,3,1,n+"개","4개","32개"))+`<p>${n}개를 구분하려면 칸 번호에 <b>${b}비트</b>가 필요해요. 세 칸을 적는 명령은 번호만 <b>${b*3}비트</b>를 차지해요.</p>`; },
       r:`이 장에서는 이해하기 쉽게 레지스터가 3~4개뿐인 장난감 CPU(R0~R3)만 써요.`,
       scene:S=>{
         const n=RCNT[S.rc], b=Math.log2(n);
         const rg=part("compiler3Reg","rg",-150,0,{slots:seq(4,i=>({k:"R"+i,v:i<2?String(i+3):"",m:i<2?"sun":"off"})),hi:0});
         const bar=part("bar","bits",155,0,{w:82,d:68,h:24+b*3*11,m:S.rc>2?"bad":"acc",grow:1});
         return {B:[rg,bar],L:[under(rg,`레지스터 ${n}개`),above(bar,`번호만 ${b*3}비트`,{tone:S.rc>2?"bad":"sun"})],V:[[155,0,195]]};
       }},
      {n:"명령 수 비교",k:"직접 해보기",h:"(1+2)*(3+4), 몇 줄이면 될까요?",legend:SIM,
       b:`<p>같은 식 <code>(1+2)*(3+4)</code>를 두 기계로 번역했어요. 스택은 <b>7줄</b>, 레지스터는 <b>5줄</b>이면 끝나요.</p>`,
       c:S=>{ const mx=S.mch?5:7, k=Math.min(S.st3,mx), cur=S.mch?RG_STEPS[k-1]:ST_STEPS[k-1]; return ctl(picks("비교할 기계","mch",["스택 기계 (7줄)","레지스터 기계 (5줄)"],S.mch)+GAP+range("실행한 줄","st3",k,1,mx,1,`${k} / ${mx}줄`,"1줄",mx+"줄"))+`<p>지금 명령: <b>${cur.op}</b>. ${S.mch?"값을 칸에 바로 담아 올리고 내리는 줄이 없어요.":"숫자를 매번 스택에 올리고 꺼내느라 2줄 더 길어요."}</p>`; },
       r:`레지스터 기계는 명령 수가 적을 뿐 아니라, 스택 메모리를 들락날락하는 횟수도 크게 줄어요.`,
       scene:S=>{
         const k=Math.min(S.st3,S.mch?5:7), st=S.mch?[]:ST_STEPS[k-1].s, r=S.mch?RG_STEPS[k-1]:{r:["","",""],hi:-1};
         const sk=part("compiler3Stack","sk",-165,0,{items:st.map((v,i)=>({t:String(v),m:i===st.length-1?"acc":"sun"})),cap:5,lbl:S.mch?"사용 안 함":"7줄"});
         const rg=part("compiler3Reg","rg",165,0,{slots:[0,1,2].map(i=>({k:"R"+i,v:r.r[i],m:i===r.hi?"acc":r.r[i]?"sun":"off"})),hi:r.hi,st:S.mch?"ok":"off"});
         return {B:[sk,rg],L:[above(sk,S.mch?"스택 7줄":`스택: ${ST_STEPS[k-1].op}`,{tone:S.mch?"mute":"sun"}),above(rg,S.mch?`레지스터: ${RG_STEPS[k-1].op}`:"레지스터 5줄",{tone:S.mch?"sun":"mute"})]};
       }},
      {n:"직접 담기",k:"직접 해보기",h:"중간 값을 어느 칸에 넣을까요?",legend:SIM,
       b:`<p><code>1+2 = 3</code>을 이미 <b>R0</b>에 담았어요. 이제 <code>3+4 = 7</code>을 어느 칸에 넣을지 골라 보세요.</p>`,
       c:S=>ctl(picks("7을 담을 레지스터","dst",["R0에 덮어쓰기","R1에 담기","R2에 담기"],S.dst))+`<p>${S.dst===0?"<b>R0의 3이 지워졌어요!</b> 마지막 곱셈이 7×7 = <b>49</b>가 되어 틀렸어요.":`R0의 3이 무사해요. R0 × R${S.dst} = 3 × 7 = <b>21</b>, 정답이에요!`}</p>`,
       r:`아직 써야 할 값이 든 칸에 덮어쓰면 답이 망가져요. 그래서 다음 레슨의 ‘레지스터 나눠 주기’가 중요해요.`,
       scene:S=>{
         const bad=S.dst===0;
         const sl=[{k:"R0",v:bad?"7":"3",m:bad?"bad":"sun"},{k:"R1",v:S.dst===1?"7":"",m:S.dst===1?"acc":"off"},{k:"R2",v:S.dst===2?"7":"",m:S.dst===2?"acc":"off"}];
         const rg=part("compiler3Reg","rg",-120,0,{slots:sl,hi:S.dst});
         const out=part("chip","alu",195,0,{text:bad?"49?":"21!",fs:22,m:bad?"bad":"green"});
         return {B:[rg,out],L:[under(rg,bad?"R0의 3이 덮어씌워짐!":`R0=3, R${S.dst}=7`,{tone:bad?"bad":"ok"}),above(out,bad?"틀린 답 49":"정답 21",{tone:bad?"bad":"ok"})],W:[{...link(rg,out),tone:bad?"cut":"acc",flow:go2(1.4,bad?"bad":"green",2)}]};
       }},
      {n:"쏟아내기",k:"직접 해보기",h:"칸이 모자라면 메모리에 맡겨요",legend:SIM,
       b:`<p>중간 값 <b>3개(a, b, c)</b>를 동시에 쥐고 있어야 해요. 레지스터 개수를 바꿔 보며 무슨 일이 생기는지 보세요.</p>`,
       c:S=>ctl(pickN("레지스터 개수","rn",[2,3,4],S.rn,"개"))+`<p>${S.rn===2?"2칸뿐이라 값 하나(c)를 <b>메모리로 쏟아내야</b> 해요. 저장 1번, 다시 읽기 1번이 추가돼요.":`${S.rn}칸이면 3개 값을 모두 레지스터에 올려 둘 수 있어요. 메모리에 다녀올 필요가 없어요.`}</p>`,
       r:`레지스터가 모자라 메모리로 잠깐 내보내는 일을 스필(spill)이라고 해요.`,
       scene:S=>{
         const sp=S.rn===2, sl=seq(S.rn,i=>({k:"R"+i,v:["a","b","c",""][i],m:i<3?["sun","acc","green"][i]:"off"}));
         const rg=part("compiler3Reg","rg",-155,0,{slots:sl,hi:sp?0:-1});
         const mem=part("drawers","mem",195,0,{r:3,c:2,open:sp?0:-1,m:sp?"bad":"card"});
         return {B:[rg,mem],L:[under(rg,`레지스터 ${S.rn}칸`),above(mem,sp?"값 c 쏟아냄!":"메모리 안 씀",{tone:sp?"bad":"ok"})],W:[{...link(rg,mem),tone:sp?"bad":"mute",flow:sp?go2(1.3,"bad",2):null}]};
       }},
      {n:"속도 차이",k:"직접 해보기",h:"레지스터와 메모리는 속도 차가 커요",
       b:`<p>레지스터 1번은 <b>1박자</b>, 메모리는 <b>100박자</b>라고 해 봐요. 10번 계산하는 동안 메모리에 몇 번 다녀올까요?</p>`,
       c:S=>ctl(range("메모리 다녀오는 횟수","sp",S.sp,0,4,1,S.sp+"번","0번","4번"))+`<p>10 + ${S.sp} × 100 = <b>${10+S.sp*100}박자</b>예요. ${!S.sp?"메모리를 한 번도 안 써서 가장 빨라요.":`메모리에 ${S.sp}번만 다녀와도 <b>${Math.round((10+S.sp*100)/10)}배</b> 느려져요.`}</p>`,
       r:`실제 컴퓨터에는 중간에 캐시가 있어 메모리보다 빠를 때도 많지만, 그래도 레지스터가 가장 빨라요.`,
       scene:S=>{
         const tot=10+S.sp*100;
         const b1=part("bar","b1",-135,0,{w:76,d:68,h:16,m:"green",grow:1});
         const b2=part("bar","b2",135,0,{w:76,d:68,h:16+S.sp*44,m:S.sp?"bad":"green",grow:1});
         return {B:[b1,b2],L:[above(b1,"레지스터만 10박자",{tone:"ok"}),above(b2,`지금 ${tot}박자`,{tone:S.sp?"bad":"ok"})],V:[[135,0,210]]};
       }},
      {n:"식별 비교",k:"직접 해보기",h:"식이 커질수록 차이가 드러나요",legend:SIM,
       b:`<p>세 가지 식을 스택 기계와 레지스터 기계로 번역해 명령 줄 수를 세어 봤어요.</p>`,
       c:S=>{ const e=EXPRS[S.ex]; return ctl(picks("계산할 식","ex",EXPRS.map(x=>x.t),S.ex))+`<p>스택 <b>${e.st}줄</b> vs 레지스터 <b>${e.rg}줄</b>(필요한 칸 ${e.slots}개). ${e.d}</p>`; },
       r:`그래서 가상 기계는 단순한 스택 방식을, 실제 CPU는 빠른 레지스터 방식을 주로 써요.`,
       scene:S=>{
         const e=EXPRS[S.ex];
         const b1=part("bar","st",-135,0,{w:80,d:68,h:e.st*16,m:"sun",grow:1});
         const b2=part("bar","rg",135,0,{w:80,d:68,h:e.rg*16,m:"acc",grow:1});
         return {B:[b1,b2],L:[above(b1,`스택 ${e.st}줄`,{tone:"sun"}),above(b2,`레지스터 ${e.rg}줄`,{tone:""})],V:[[0,0,195]]};
       }}
    ]};
})();

const REGALLOC=(()=>{
  // 네 변수와 살아 있는 줄 구간 (1~5줄)
  const VARS=[
    {id:"a",s:1,e:3,m:"acc",d:"1줄에서 만들어 3줄에서 마지막으로 써요. 4줄부터는 칸을 비워도 돼요."},
    {id:"b",s:2,e:3,m:"sun",d:"2줄에서 만들어 3줄에서 마지막으로 써요. a와 2~3줄이 겹쳐요."},
    {id:"c",s:4,e:5,m:"green",d:"4줄에서 만들어 5줄까지 써요. a, b와는 한 줄도 안 겹쳐요."},
    {id:"d",s:3,e:5,m:"violet",d:"3줄에서 만들어 5줄까지 써요. 3줄에서는 a, b와, 4~5줄에서는 c와 겹쳐요."}
  ];
  const PAIRS=[[0,1],[0,3],[1,3],[2,3]]; // 겹치는 쌍
  const check=(rb,rc,rd)=>{
    const as=[0,rb,rc,rd], bad=[];
    for(const [i,j] of PAIRS) if(as[i]===as[j]) bad.push([i,j]);
    return {as,bad};
  };
  const SP=[{k:"a",u:2,d:"2번 읽고 써서 20박자가 들어요."},{k:"b",u:1,d:"딱 1번만 써서 10박자예요. 가장 손해가 적어요!"},{k:"d",u:4,d:"4번이나 써서 40박자나 손해 봐요."}];
  const barOf=(v,i,m,hi)=>part("bar","v"+v.id,-180+(v.s+v.e-2)*45,-120+i*80,{w:(v.e-v.s+1)*86-8,d:42,h:hi?38:24,m:m||v.m});
  return {id:"regalloc",title:"레지스터 나눠 주기",sub:"값마다 살아 있는 시간을 보고, 안 겹치면 같은 칸을 나눠 써요.",legend:SIM,key:"레지스터 배정 할당 생존 구간 liveness 그래프 색칠 간섭 그래프 스필 spill",
    init:()=>({step:0,v1:0,ln:3,rb:1,rc:0,rd:2,cols:1,spv:1,who:0,rep:20}),
    goals:[["값이 살아 있는 구간 찾기",0],["겹치는 구간과 최소 칸 수",1],["겹치지 않으면 같이 쓰기",2],["직접 레지스터 배정하기",3],["그래프 색칠로 보기",4],["쏟아낼 값 똑똑하게 고르기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=VARS[S.v1]; return [["고른 값",v.id,0],["살아 있는 구간",`${v.s}~${v.e}줄`,1]]; }
      if(s===1){ const alive=VARS.filter(v=>S.ln>=v.s&&S.ln<=v.e); return [["지금 줄",S.ln+"줄",0],["살아 있는 값",alive.length+"개",1]]; }
      if(s===2) return [["전체 값","4개",0],["필요한 칸","3개",1]];
      if(s===3){ const {bad}=check(S.rb,S.rc,S.rd); return [["배정 결과",bad.length?"충돌!":"성공!",1],["부딪힌 쌍",bad.length+"개",0]]; }
      if(s===4) return [["색(레지스터)",S.cols?"3가지":"2가지",0],["색칠 가능",S.cols?"가능":"불가능",1]];
      if(s===5){ const x=SP[S.spv]; return [["보낸 값",x.k,0],["추가 비용",x.u*10+"박자",1]]; }
      const c=S.who?S.rep*20:10; return [["보낸 값",S.who?"반복문 안 sum":"바깥 값 x",0],["추가 비용",num(c)+"박자",1]];
    },
    steps:[
      {n:"살아 있는 때",k:"직접 해보기",h:"처음 만든 때부터 마지막으로 쓸 때까지",
       b:`<p>값이 만들어져 마지막으로 읽힐 때까지를 <b>생존 구간</b>이라고 해요. 그 뒤에는 그 칸을 비워도 돼요.</p>`,
       c:S=>ctl(picks("어느 값을 볼까요?","v1",VARS.map(v=>`${v.id} (${v.s}~${v.e}줄)`),S.v1))+`<p>${VARS[S.v1].d}</p>`,
       r:`컴파일러는 코드를 거꾸로 훑으며 각 값이 마지막으로 쓰이는 줄을 먼저 찾아요.`,
       scene:S=>{
         const pad=part("pad","tl",0,0,{w:456,d:330,h:6});
         const B=VARS.map((v,i)=>({...barOf(v,i,i===S.v1?"sun":v.m,i===S.v1),z:6}));
         const v=VARS[S.v1];
         return {B:[pad,...B],L:[above(B[S.v1],`${v.id}: ${v.s}~${v.e}줄`,{tone:"sun"}),{id:"t1",x:-200,y:175,z:0,dy:22,text:"1줄 → 5줄 (시간 흐름)",tone:"mute"}]};
       }},
      {n:"겹치는 구간",k:"직접 해보기",h:"같은 줄에 살아 있으면 다른 칸이 필요해요",
       b:`<p>시간 막대를 옮겨 보세요. 한 줄에서 동시에 살아 있는 값들은 <b>서로 다른 레지스터</b>에 있어야 해요.</p>`,
       c:S=>{ const al=VARS.filter(v=>S.ln>=v.s&&S.ln<=v.e); return ctl(range("지금 보는 줄","ln",S.ln,1,5,1,S.ln+"줄","1줄","5줄"))+`<p>${S.ln}줄에 살아 있는 값은 <b>${al.map(v=>v.id).join(", ")}</b> (${al.length}개)예요. ${al.length===3?"여기가 가장 붐벼요! 최소 <b>3칸</b>이 필요해요.":"아직 3칸보다 여유가 있어요."}</p>`; },
       r:`가장 많은 값이 동시에 살아 있는 줄의 개수가 최소로 필요한 레지스터 수예요.`,
       scene:S=>{
         const pad=part("pad","tl",-20,0,{w:456,d:330,h:6}), sx=-200+(S.ln-1)*90;
         const scan=part("bar","sc",sx,0,{w:14,d:324,h:44,m:"sun",z:6});
         const B=VARS.map((v,i)=>{ const on=S.ln>=v.s&&S.ln<=v.e; return {...barOf(v,i,on?v.m:"off",on),x:barOf(v,i).x-20,z:6}; });
         const al=VARS.filter(v=>S.ln>=v.s&&S.ln<=v.e);
         return {B:[pad,scan,...B],L:[above(scan,`${S.ln}줄: ${al.length}개 살아 있음`,{tone:al.length===3?"bad":"sun"})]};
       }},
      {n:"같은 칸 쓰기",k:"개념",h:"겹치지 않으면 한 칸을 나눠 써요",
       b:`<p><b>a</b>는 3줄에 끝나고 <b>c</b>는 4줄에 시작해요. 둘은 한 번도 같이 살아 있지 않으니 <b>같은 R0 칸</b>을 나눠 써요.</p><p>덕분에 값 4개를 레지스터 <b>3칸</b>에 깔끔하게 담아요.</p>`,
       r:`변수가 100개여도 동시에 살아 있는 값이 4개뿐이면 레지스터 4개로 모두 해결돼요.`,
       scene:()=>{
         const lanes=[["R0","acc"],["R1","sun"],["R2","violet"]];
         const B=[
           part("bar","la",-140,-110,{w:210,d:44,h:28,m:"acc"}),
           part("bar","lc",125,-110,{w:140,d:44,h:28,m:"acc"}),
           part("bar","lb",-95,0,{w:140,d:44,h:28,m:"sun"}),
           part("bar","ld",65,110,{w:210,d:44,h:28,m:"violet"})
         ];
         return {B,L:[above(B[0],"R0: a (1~3)",{tone:""}),above(B[1],"R0: c (4~5)",{tone:"ok"}),under(B[2],"R1: b (2~3)",{tone:"sun"}),under(B[3],"R2: d (3~5)",{tone:"mute"})]};
       }},
      {n:"직접 배정",k:"직접 해보기",h:"네 값에 R0, R1, R2를 나눠 줘요",
       b:`<p><b>a</b>는 R0에 넣었어요. 나머지 <b>b, c, d</b>가 겹치지 않게 칸을 골라 보세요.</p>`,
       c:S=>{ const {bad}=check(S.rb,S.rc,S.rd), nm=k=>"R"+k; return ctl(picks("b (2~3줄)","rb",["R0","R1","R2"],S.rb)+picks("c (4~5줄)","rc",["R0","R1","R2"],S.rc)+picks("d (3~5줄)","rd",["R0","R1","R2"],S.rd))+`<p>${bad.length?`<b>충돌!</b> ${bad.map(([i,j])=>`${VARS[i].id}와 ${VARS[j].id}(${nm([0,S.rb,S.rc,S.rd][i])})`).join(", ")}이 같은 줄에 부딪혀요.`:`<b>성공!</b> 네 값을 3칸(R0~R2)에 충돌 없이 배정했어요.`}</p>`; },
       scene:S=>{
         const {as,bad}=check(S.rb,S.rc,S.rd), hit=new Set(bad.flat()), col=["acc","sun","violet"];
         const laneZ=[0,0,0];
         const B=VARS.map((v,i)=>{
           const ln=as[i], z=hit.has(i)?laneZ[ln]:0;
           if(hit.has(i)) laneZ[ln]+=28;
           return part("bar","p"+v.id,-180+(v.s+v.e-2)*45,-110+ln*110,{w:(v.e-v.s+1)*84-8,d:44,h:24,z,m:hit.has(i)?"bad":col[ln]});
         });
         const L=[
           {id:"r0",x:-295,y:-110,z:12,dy:0,text:"R0",tone:"mute"},
           {id:"r1",x:-295,y:0,z:12,dy:0,text:"R1",tone:"mute"},
           {id:"r2",x:-295,y:110,z:12,dy:0,text:"R2",tone:"mute"},
           above(B[3],bad.length?"충돌 발생!":"충돌 없음!",{tone:bad.length?"bad":"ok"})
         ];
         return {B,L};
       }},
      {n:"색칠 놀이",k:"직접 해보기",h:"겹치는 둘을 선으로 이으면 지도 색칠이에요",
       b:`<p>값이 점이고, 겹치는 쌍을 선으로 이으면 <b>간섭 그래프</b>가 돼요. 이어진 점끼리 다른 색을 칠하면 끝나요.</p>`,
       c:S=>ctl(picks("사용할 색(레지스터) 수","cols",["2가지 (R0, R1)","3가지 (R0, R1, R2)"],S.cols))+`<p>${S.cols?"<b>a·b·d</b> 삼각형에 세 색을 나눠 칠하고, d만 닿는 <b>c</b>는 a와 같은 R0을 써요.":"<b>a·b·d</b>가 서로 다 이어진 삼각형이라 2가지 색으로는 꼭 한 쌍이 부딪혀요."}</p>`,
       r:`1980년대부터 많은 컴파일러가 레지스터 배정을 이 ‘그래프 색칠’ 문제로 바꿔 풀었어요.`,
       scene:S=>{
         const ok=S.cols===1;
         const pos=[[-175,-95],[-175,105],[225,5],[35,5]], ms=ok?["acc","sun","acc","violet"]:["acc","sun","sun","acc"];
         const B=VARS.map((v,i)=>({id:"g"+v.id,x:pos[i][0]-36,y:pos[i][1]-36,z:0,w:72,d:72,h:54,face:v.id,fs:24,...CYL,tone:ms[i]==="acc"?"acc":ms[i]==="sun"?"sun":"dark"}));
         const W=PAIRS.map(([i,j])=>{ const clash=!ok&&ms[i]===ms[j]; return {from:"g"+VARS[i].id,to:"g"+VARS[j].id,z:24,tone:clash?"bad":"solid",over:clash?1:0}; });
         const L=[above(B[0],"a → R0",{tone:""}),under(B[1],"b → R1",{tone:"sun"}),under(B[3],ok?"d → R2":"d → R0 (충돌!)",{tone:ok?"mute":"bad"}),above(B[2],ok?"c → R0":"c → R1",{tone:ok?"ok":"mute"})];
         return {B,L,W};
       }},
      {n:"칸이 모자라면",k:"직접 해보기",h:"2칸뿐이면 하나를 메모리로 보내요",legend:EX,
       b:`<p>레지스터가 <b>2칸</b>뿐인데 a, b, d 세 값이 겹쳐요. 하나를 메모리로 쏟아내야 해요(1번 쓸 때마다 10박자).</p>`,
       c:S=>{ const x=SP[S.spv]; return ctl(picks("메모리로 보낼 값","spv",["a (2번 씀)","b (1번 씀)","d (4번 씀)"],S.spv))+`<p><b>${x.k}</b>를 보내면 <b>${x.u*10}박자</b>가 추가돼요. ${x.d}</p>`; },
       r:`칸이 모자랄 때 메모리로 보내는 일을 쏟아내기(스필)라고 해요. 덜 쓰는 값을 고를수록 빨라요.`,
       scene:S=>{
         const x=SP[S.spv], kept=SP.filter((_,i)=>i!==S.spv);
         const rg=part("compiler3Reg","rg",-190,0,{slots:[{k:"R0",v:kept[0].k,m:"acc"},{k:"R1",v:kept[1].k,m:"sun"}],hi:0});
         const mem=part("drawers","mem",30,0,{r:3,c:2,open:0,m:S.spv===1?"sun":"bad"});
         const bar=part("bar","cost",240,0,{w:74,d:64,h:x.u*36,m:S.spv===1?"green":S.spv===0?"sun":"bad",grow:1});
         return {B:[rg,mem,bar],L:[under(rg,"2칸 레지스터"),under(mem,`메모리: ${x.k}`),above(bar,`${x.u*10}박자`,{tone:S.spv===1?"ok":"bad"})],W:[{...link(rg,mem),flow:go2(S.spv===2?.8:1.8,S.spv===1?"sun":"bad",S.spv===2?3:1)}],V:[[240,0,175]]};
       }},
      {n:"반복문 속 값",k:"직접 해보기",h:"반복문 안의 값은 끝까지 남겨 둬요",legend:EX,
       b:`<p>바깥에서 1번 쓰는 <b>x</b>와, 반복문 안에서 매 바퀴 2번 쓰는 <b>sum</b>이 마지막 한 칸을 두고 다퉈요.</p>`,
       c:S=>{ const c1=10, c2=S.rep*20; return ctl(picks("메모리로 보낼 값","who",["바깥 값 x","반복문 안 sum"],S.who)+GAP+range("반복 횟수","rep",S.rep,1,50,1,S.rep+"바퀴","1바퀴","50바퀴"))+`<p><b>${S.who?"sum":"x"}</b>을 보내면 <b>${num(S.who?c2:c1)}박자</b>가 들어요. ${S.who?`반복문이 ${S.rep}바퀴 돌아 손해가 <b>${num(c2/c1)}배</b> 커졌어요!`:"바깥 값 x를 보내면 반복이 아무리 많아도 10박자뿐이에요."}</p>`; },
       r:`컴파일러는 반복문 안쪽처럼 자주 도는 변수에 높은 점수를 줘서 레지스터에 꼭 남겨 둬요.`,
       scene:S=>{
         const c2=S.rep*20, h2=Math.min(185,12+c2*.17);
         const rg=part("compiler3Reg","rg",-235,0,{slots:[{k:"R0",v:S.who?"x":"sum",m:S.who?"bad":"green"}],hi:0,w:104});
         const b1=part("bar","bx",10,0,{w:72,d:64,h:16,m:S.who?"steel":"green",grow:1});
         const b2=part("bar","bs",235,0,{w:72,d:64,h:h2,m:S.who?"bad":"steel",grow:1});
         return {B:[rg,b1,b2],L:[under(rg,S.who?"sum을 쫓아냄":"sum을 지킴",{tone:S.who?"bad":"ok"}),above(b1,"x 보낼 때 10",{tone:S.who?"mute":"ok"}),under(b2,`sum 보낼 때 ${num(c2)}`,{tone:S.who?"bad":"mute"})],V:[[235,0,205]]};
       }}
    ]};
})();

const ASM=(()=>{
  const OPS=["SET","ADD","SUB","MUL"], OPB=["00","01","10","11"], RGB=["00","01","10","11"];
  const bin=(v,n)=>v.toString(2).padStart(n,"0"), hex=v=>v.toString(16).toUpperCase().padStart(2,"0");
  const encode=(op,rg,imm)=>OPB[op]+RGB[rg]+bin(imm,4);
  const asmText=(op,rg,imm)=>op===3?`MUL R${rg}, R${imm}`:`${OPS[op]} R${rg}, ${imm}`;
  const PROG=[
    {h:"01",b:"00000001",op:0,rg:0,imm:1,d:"R0에 1을 넣어요."},
    {h:"42",b:"01000010",op:1,rg:0,imm:2,d:"R0에 2를 더해 3이 돼요."},
    {h:"13",b:"00010011",op:0,rg:1,imm:3,d:"R1에 3을 넣어요."},
    {h:"54",b:"01010100",op:1,rg:1,imm:4,d:"R1에 4를 더해 7이 돼요."},
    {h:"C1",b:"11000001",op:3,rg:0,imm:1,d:"R0과 R1을 곱해 21을 R0에 담아요."}
  ];
  const SECS=[
    {t:"머리말 (헤더)",m:"sun",h:"4D 5A 00 05",d:"실행 파일 종류와 프로그램이 시작할 첫 줄 번호가 적혀 있어요."},
    {t:"코드 구역",m:"acc",h:"01 42 13 54 C1",d:"방금 번역한 (1+2)*(3+4) 기계어 5바이트가 나란히 들어 있어요."},
    {t:"데이터 구역",m:"violet",h:"00 15 48 69",d:"프로그램이 미리 품고 있는 상수와 글자들이 모여 있어요."}
  ];
  const CYC=[
    {t:"1. 가져오기",d:"메모리에서 다음 명령 01000010(ADD R0, 2)을 CPU로 가져와요."},
    {t:"2. 해석하기",d:"앞 2비트 01은 더하기, 가운데 00은 R0, 뒤 0010은 숫자 2로 읽어요."},
    {t:"3. 실행하기",d:"R0의 1에 2를 더해 3을 적고, 다음 줄로 넘어가요."}
  ];
  return {id:"asm",title:"기계어 한 줄",sub:"사람이 읽는 어셈블리 한 줄이 CPU가 읽는 0과 1로 바뀌어요.",legend:SIM,key:"어셈블리 기계어 이진수 비트 opcode 명령어 형식 파일 디스어셈블 CPU",
    init:()=>({step:0,fld:0,op:1,rg:0,imm:2,arch:0,sec:1,bi:1,cyc:0}),
    changed:(S,k)=>{ if(k==="op"&&S.op===3&&S.imm>3) S.imm=1; },
    goals:[["어셈블리와 기계어",0],["8비트 명령의 세 칸",1],["직접 이진수로 짜 보기",2],["CPU마다 다른 기계어",3],["실행 파일 속 구역",4],["거꾸로 읽기(디스어셈블)",5],["CPU 한 바퀴와 이어 보기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["어셈블리","ADD R0, 2",0],["기계어","01000010",1]];
      if(s===1) return [["고른 칸",["동작 2비트","칸 2비트","값 4비트"][S.fld],0],["가짓수",["4가지","4칸","0~15"][S.fld],1]];
      if(s===2){ const b=encode(S.op,S.rg,S.imm); return [["어셈블리",asmText(S.op,S.rg,S.imm),0],["기계어",`${b} (0x${hex(parseInt(b,2))})`,1]]; }
      if(s===3) return [["장난감 CPU",S.arch?"묶음형":"단순형",0],["명령 길이",S.arch?"제각각":"모두 8비트",1]];
      if(s===4) return [["열어 본 구역",SECS[S.sec].t,0],["바이트 예",SECS[S.sec].h,1]];
      if(s===5){ const p=PROG[S.bi]; return [["바이트","0x"+p.h,0],["풀어 읽은 줄",asmText(p.op,p.rg,p.imm),1]]; }
      return [["CPU 단계",CYC[S.cyc].t,0],["R0 값",S.cyc===2?"3":"1",1]];
    },
    steps:[
      {n:"글에서 비트로",k:"개념",h:"사람 말과 CPU 말이 1대1로 맞닿아요",
       b:`<p>피아노 음표 이름(‘도’)과 건반 번호처럼, 사람이 읽기 좋게 쓴 것이 <b>어셈블리</b>, CPU가 읽는 0과 1이 <b>기계어</b>예요.</p><p><b>어셈블러</b>가 글 한 줄을 비트 한 줄로 곧바로 바꿔 줘요.</p>`,
       r:`어셈블리 한 줄은 보통 기계어 명령 한 줄로 1대1 대응돼요.`,
       scene:()=>{
         const d=part("doc","asm",-245,0,{w:64,d:22,h:76,m:"white"});
         const h=part("hub","tr",-55,0,{icon:"gear",m:"acc",w:88,d:78,h:34});
         const bt=part("compiler3Bits","bt",195,0,{bits:"01000010",w:220});
         return {B:[d,h,bt],L:[above(d,"ADD R0, 2",{tone:"sun"}),under(h,"어셈블러"),above(bt,"01 00 0010",{tone:""})],W:[{...link(d,h),flow:go2(1.4,"sun",1)},{...link(h,bt),flow:go2(1.4,"acc",1)}]};
       }},
      {n:"명령의 짜임",k:"직접 해보기",h:"8비트를 세 칸으로 나눠 읽어요",
       b:`<p>우리 장난감 CPU의 명령은 <b>8비트</b>예요. 앞부터 동작 2비트, 레지스터 2비트, 값 4비트로 나눠 써요.</p>`,
       c:S=>ctl(picks("살펴볼 구역","fld",["앞 2비트 (동작)","가운데 2비트 (칸)","뒤 4비트 (값)"],S.fld))+`<p>${["<b>01</b>은 ADD(더하기)를 뜻해요. 2비트라 SET·ADD·SUB·MUL 4가지를 적어요.","<b>00</b>은 R0 칸이에요. 2비트라 R0~R3 네 칸을 골라요.","<b>0010</b>은 숫자 2예요. 4비트라 0부터 15까지 적을 수 있어요."][S.fld]}</p>`,
       r:`앞쪽 동작 비트를 연산 코드(opcode)라고 해요. CPU는 이 비트부터 먼저 읽어요.`,
       scene:S=>{
         const bt=part("compiler3Bits","bt",0,0,{bits:"01000010",hi:S.fld,w:280,d:82,h:44});
         const tags=[["01 = ADD","acc"],["00 = R0","sun"],["0010 = 2","green"]];
         const info=part("pack","inf",0,-140,{w:116,d:50,h:38,text:tags[S.fld][0],fs:15,m:tags[S.fld][1]});
         return {B:[info,bt],L:[above(info,["연산 코드 (2비트)","레지스터 번호 (2비트)","숫자 값 (4비트)"][S.fld],{tone:"sun"}),under(bt,"ADD R0, 2 → 01 00 0010")],W:[{...link(info,bt),tone:"sun",arrow:1}]};
       }},
      {n:"직접 짜 보기",k:"직접 해보기",h:"장난감 CPU의 8비트 명령을 만들어요",
       b:`<p>동작, 칸, 숫자를 고르면 <b>8비트 기계어</b>가 바로 만들어져요. 스위치가 올라간 칸이 1이에요.</p>`,
       c:S=>{ const b=encode(S.op,S.rg,S.imm), mx=S.op===3?3:15, lbl=S.op===3?`R${S.imm} (${bin(S.imm,4)})`:`${S.imm} (${bin(S.imm,4)})`; return ctl(picks("동작","op",["SET 00","ADD 01","SUB 10","MUL 11"],S.op)+picks("목적 칸","rg",["R0","R1","R2","R3"],S.rg)+range(S.op===3?"곱할 칸":"숫자 값","imm",S.imm,0,mx,1,lbl,"0",String(mx)))+`<p><b>${asmText(S.op,S.rg,S.imm)}</b> → <b>${b.slice(0,2)} ${b.slice(2,4)} ${b.slice(4)}</b> (16진수 0x${hex(parseInt(b,2))})</p>`; },
       scene:S=>{
         const b=encode(S.op,S.rg,S.imm);
         const bt=part("compiler3Bits","bt",-110,0,{bits:b,w:236});
         const rg=part("compiler3Reg","rg",195,0,{slots:seq(4,i=>({k:"R"+i,v:i===S.rg?(S.op===0?String(S.imm):S.op===3?`*R${S.imm}`:(S.op===1?"+":"-")+S.imm):"",m:i===S.rg?"acc":"off"})),hi:S.rg,w:152});
         return {B:[bt,rg],L:[above(bt,asmText(S.op,S.rg,S.imm),{tone:"sun"}),under(rg,`0x${hex(parseInt(b,2))} 실행 대상`)],W:[{...link(bt,rg),flow:go2(1.4,"sun",1)}]};
       }},
      {n:"CPU마다 달라요",k:"직접 해보기",h:"같은 계산도 기계마다 말이 달라요",legend:EX,
       b:`<p>같은 <code>(1+2)*(3+4)</code>라도 CPU 설계가 다르면 명령 모양과 줄 수가 달라져요.</p>`,
       c:S=>ctl(picks("장난감 CPU 설계","arch",["단순형 (길이 일정)","묶음형 (길이 제각각)"],S.arch))+`<p>${S.arch?"한 명령에 여러 일을 묶어 <b>3줄</b>로 줄였지만, 명령 길이가 들쭉날쭉해 해석 회로가 복잡해요.":"모든 명령이 똑같이 <b>8비트</b>라 5줄이지만, CPU가 끊어 읽고 빠르게 처리하기 쉬워요."}</p>`,
       r:`실제로도 노트북과 스마트폰 CPU(예: x86, ARM)는 기계어 규칙이 달라 프로그램을 따로 번역해요.`,
       scene:S=>{
         const src=part("doc","src",-255,0,{w:58,d:22,h:72,m:"white"});
         const B=S.arch
           ?[part("compiler3Bits","c0",80,-95,{bits:"0100110010",groups:[[2,"acc"],[4,"sun"],[4,"green"]],w:240}),part("compiler3Bits","c1",80,0,{bits:"0101110100",groups:[[2,"acc"],[4,"sun"],[4,"green"]],w:240}),part("compiler3Bits","c2",20,95,{bits:"110001",groups:[[2,"acc"],[2,"sun"],[2,"green"]],w:150})]
           :[part("compiler3Bits","r0",60,-105,{bits:"00000001",w:210,d:54,h:32}),part("compiler3Bits","r1",60,-35,{bits:"01000010",w:210,d:54,h:32}),part("compiler3Bits","r2",60,35,{bits:"00010011",w:210,d:54,h:32}),part("compiler3Bits","r3",60,105,{bits:"11000001",w:210,d:54,h:32})];
         return {B:[src,...B],L:[under(src,"(1+2)*(3+4)"),above(B[0],S.arch?"길이 제각각 (3줄)":"길이 일정 8비트 (5줄 중 4줄)",{tone:"sun"})],W:[{...link(src,B[1]),flow:go2(1.5,"acc",1)}]};
       }},
      {n:"파일 속 모습",k:"직접 해보기",h:"실행 파일 안에는 뭐가 들었을까요?",legend:EX,
       b:`<p>번역이 끝나면 실행 파일이 생겨요. 안을 열어 보면 크게 <b>세 구역</b>으로 나뉘어 있어요.</p>`,
       c:S=>ctl(picks("열어 볼 구역","sec",SECS.map(x=>x.t),S.sec))+`<p><b>${SECS[S.sec].t}</b>: ${SECS[S.sec].d}</p>`,
       r:`운영체제는 실행 파일을 열면 먼저 머리말을 읽어 시작 위치를 찾고, 코드와 데이터를 메모리에 올려요.`,
       scene:S=>{
         const B=SECS.map((x,i)=>part("pack","s"+i,-130,(-1+i)*120,{w:110,d:66,h:44,z:i===S.sec?16:0,text:x.t.split(" ")[0],fs:15,m:i===S.sec?x.m:"steel"}));
         const mon=part("monitor","mon",180,0,{text:SECS[S.sec].h,fs:15,st:"ok",w:156});
         return {B:[...B,mon],L:[above(B[S.sec],SECS[S.sec].t,{tone:"sun"}),under(mon,"파일 속 16진수")],W:[{...link(B[S.sec],mon),flow:go2(1.3,"sun",1)}]};
       }},
      {n:"거꾸로 읽기",k:"직접 해보기",h:"0과 1을 다시 어셈블리로 풀어요",
       b:`<p><code>(1+2)*(3+4)</code>를 번역한 5바이트예요. 바이트를 고르면 비트를 쪼개 어셈블리로 되돌려 줘요.</p>`,
       c:S=>{ const p=PROG[S.bi]; return ctl(picks("바이트 고르기","bi",PROG.map(x=>"0x"+x.h),S.bi))+`<p><code>${p.b.slice(0,2)} ${p.b.slice(2,4)} ${p.b.slice(4)}</code> → <b>${asmText(p.op,p.rg,p.imm)}</b>. ${p.d}</p>`; },
       r:`기계어를 어셈블리로 되돌려 읽는 일을 디스어셈블이라고 해요. 오류를 찾거나 보안 점검에 써요.`,
       scene:S=>{
         const p=PROG[S.bi];
         const bs=PROG.map((x,i)=>part("pack","b"+i,-230+i*62,-130,{w:48,d:42,h:i===S.bi?36:24,text:x.h,fs:14,m:i===S.bi?"sun":"card",hit:["bi",i]}));
         const bt=part("compiler3Bits","bt",-85,55,{bits:p.b,w:230});
         const mon=part("monitor","mon",215,55,{text:asmText(p.op,p.rg,p.imm),fs:16,w:146});
         return {B:[...bs,bt,mon],L:[above(bs[S.bi],"0x"+p.h,{tone:"sun"}),under(bt,"8비트 분해"),above(mon,"디스어셈블",{tone:"ok"})],W:[{...link(bt,mon),flow:go2(1.2,"acc",1)}]};
       }},
      {n:"CPU 한 바퀴",k:"직접 해보기",h:"기계어 한 줄이 돌아가는 순서",
       b:`<p><code>R0 = 1</code>인 상태에서 <b>ADD R0, 2</b>(<code>01000010</code>)가 CPU 안에서 실행되는 세 단계예요.</p>`,
       c:S=>ctl(picks("CPU 한 바퀴","cyc",CYC.map(x=>x.t),S.cyc))+`<p>${CYC[S.cyc].d}</p>`,
       r:`논리 게이트에서 CPU까지 앱의 ‘CPU 한 바퀴’가 바로 이렇게 기계어 한 줄을 돌리는 과정이에요.`,
       scene:S=>{
         const mem=part("drawers","mem",-250,0,{r:3,c:2,open:S.cyc===0?0:-1,m:S.cyc===0?"sun":"card"});
         const bt=part("compiler3Bits","bt",0,0,{bits:"01000010",w:210,hi:S.cyc===1?-1:undefined});
         const rg=part("compiler3Reg","rg",250,0,{slots:[{k:"R0",v:S.cyc===2?"3":"1",m:S.cyc===2?"green":"sun"},{k:"R1",v:"0",m:"off"}],hi:S.cyc===2?0:-1,w:126});
         return {B:[mem,bt,rg],L:[under(mem,"메모리",{tone:S.cyc===0?"sun":"mute"}),above(bt,S.cyc===1?"해석 중: ADD R0, 2":"명령어",{tone:S.cyc===1?"sun":"mute"}),under(rg,S.cyc===2?"R0 = 3 완료!":"레지스터 R0=1",{tone:S.cyc===2?"ok":"mute"})],W:[{...link(mem,bt),flow:S.cyc===0?go2(1.1,"sun",2):null},{...link(bt,rg),flow:S.cyc===2?go2(1.1,"green",2):null}]};
       }}
    ]};
})();

const CALLCONV=(()=>{
  const FRAMES=[
    {st:[{t:"main",m:"acc"}],cur:"main",d:"프로그램이 시작돼 main의 스택 틀 하나가 쌓였어요."},
    {st:[{t:"main",m:"acc"},{t:"f(3)",m:"sun"}],cur:"f(3)",d:"main이 f(3)을 불렀어요. 돌아올 주소와 f의 틀이 위에 쌓여요."},
    {st:[{t:"main",m:"acc"},{t:"f(3)",m:"sun"},{t:"g(4)",m:"green"}],cur:"g(4)",d:"f가 g(4)를 불렀어요. 이제 세 층이 쌓였어요."},
    {st:[{t:"main",m:"acc"},{t:"f(3)",m:"sun"}],cur:"f(3)",d:"g가 끝나며 맨 위 틀을 걷어 냈어요. 다시 f로 돌아가요."},
    {st:[{t:"main",m:"acc"}],cur:"main",d:"f도 끝나며 틀을 걷어 냈어요. main만 남아요."},
    {st:[],cur:"끝",d:"main까지 끝나면 스택이 깨끗이 비어요."}
  ];
  const fact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
  return {id:"callconv",title:"함수를 부를 때",sub:"함수를 부르고 돌아오려면 인자, 돌아올 주소, 지역 변수를 약속대로 챙겨야 해요.",legend:SIM,key:"함수 호출 규약 calling convention 인자 반환 주소 스택 프레임 지역 변수 재귀 스택 오버플로 꼬리 호출",
    init:()=>({step:0,ag:0,from:0,ph2:0,cs:2,rn5:4,dp:4,fsz:0,tail:0,tn:5}),
    goals:[["인자 넘기는 약속",0],["돌아올 곳 적어 두기",1],["스택 틀 쌓고 걷기",2],["틀 안의 지역 변수",3],["재귀의 깊이 계산",4],["스택 넘침과 꼬리 호출",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["add(3, 4) 기대값","7",0],["받은 답",S.ag?"3 (틀림)":"7 (맞음)",1]];
      if(s===1){ const ret=S.from?26:11; return [["부른 줄",S.from?"25번 줄":"10번 줄",0],["돌아올 주소",ret+"번 줄",1]]; }
      if(s===2) return [["실행 중인 함수",FRAMES[S.cs].cur,0],["쌓인 틀",FRAMES[S.cs].st.length+"층",1]];
      if(s===3) return [["f의 x","10",0],["g의 x","99",1]];
      if(s===4) return [["쌓인 틀",S.rn5+"층",0],[`fact(${S.rn5})`,num(fact(S.rn5)),1]];
      if(s===5){ const sz=S.fsz?80:32, u=S.dp*sz; return [["쓴 공간",`${u} / 160B`,1],["상태",u>160?"넘침!":"안전",1]]; }
      return [["쌓인 틀",`${S.tail?1:S.tn}층`,1],[`fact(${S.tn})`,num(fact(S.tn)),0]];
    },
    steps:[
      {n:"인자 약속",k:"직접 해보기",h:"건네줄 값은 정해진 칸에 올려 둬요",legend:EX,
       b:`<p>주방과 홀이 접시 놓는 자리를 약속하듯, 함수를 부를 때 인자를 놓을 칸을 정한 것이 <b>호출 규약</b>이에요.</p>`,
       c:S=>ctl(picks("add(3, 4) 인자 놓기","ag",["약속대로 (R0=3, R1=4)","어긋남 (R1=3, R2=4)"],S.ag))+`<p>${S.ag?"add는 약속대로 <b>R0+R1</b>을 더해요. 빈 R0(0)과 3을 더해 <b>3</b>이라는 엉뚱한 답이 나와요.":"부른 쪽과 불린 쪽이 같은 칸(R0, R1)을 써서 <b>3 + 4 = 7</b>이 정확히 나와요."}</p>`,
       r:`실제 컴퓨터에서도 앞의 몇 개 인자는 레지스터로, 더 많으면 스택으로 넘기는 약속을 정해 둬요.`,
       scene:S=>{
         const bad=S.ag===1;
         const sl=bad?[{k:"R0",v:"0",m:"bad"},{k:"R1",v:"3",m:"sun"},{k:"R2",v:"4",m:"off"}]:[{k:"R0",v:"3",m:"sun"},{k:"R1",v:"4",m:"acc"},{k:"R2",v:""}];
         const rg=part("compiler3Reg","rg",-115,0,{slots:sl,hi:bad?0:1});
         const fn=part("chip","fn",195,0,{text:bad?"3?":"7!",fs:22,m:bad?"bad":"green"});
         return {B:[rg,fn],L:[under(rg,bad?"R0이 비어 있음":"R0=3, R1=4",{tone:bad?"bad":"sun"}),above(fn,bad?"add = 0 + 3 = 3":"add = 3 + 4 = 7",{tone:bad?"bad":"ok"})],W:[{...link(rg,fn),tone:bad?"cut":"acc",flow:go2(1.3,bad?"bad":"green",2)}]};
       }},
      {n:"돌아올 곳",k:"직접 해보기",h:"끝나면 어디로 갈지 쪽지에 적어요",
       b:`<p><code>add</code>는 10번 줄에서도, 25번 줄에서도 불려요. 부르기 직전 <b>돌아올 주소</b>를 스택에 올려 두면 헷갈리지 않아요.</p>`,
       c:S=>{ const ret=S.from?26:11; return ctl(picks("어디서 불렀나요?","from",["10번 줄에서 CALL","25번 줄에서 CALL"],S.from)+picks("지금 순간","ph2",["부를 때 (CALL)","돌아올 때 (RET)"],S.ph2))+`<p>${S.ph2?`<b>RET</b>가 스택에서 <b>${ret}번 줄</b>을 꺼내 그 자리로 정확히 돌아가요.`:`<b>CALL</b>이 다음 줄인 <b>${ret}번 줄</b>을 스택에 적고 add로 건너가요.`}</p>`; },
       r:`함수 안에서 또 다른 함수를 불러도 스택 맨 위부터 꺼내므로 늘 마지막에 부른 곳으로 돌아가요.`,
       scene:S=>{
         const ret=S.from?26:11;
         const c1=part("pack","c1",-240,-105,{w:92,d:48,h:36,text:"10번 줄",fs:14,m:!S.from?"sun":"off"});
         const c2=part("pack","c2",-240,105,{w:92,d:48,h:36,text:"25번 줄",fs:14,m:S.from?"sun":"off"});
         const sk=part("compiler3Stack","sk",0,0,{items:S.ph2?[]:[{t:`복귀:${ret}`,m:"sun"}],cap:4,lbl:"스택"});
         const fn=part("chip","fn",235,0,{text:"add",fs:20,m:"acc"});
         const src=S.from?c2:c1;
         return {B:[c1,c2,sk,fn],L:[above(sk,S.ph2?`${ret}번으로 복귀!`:`적어 둠: ${ret}번`,{tone:S.ph2?"ok":"sun"}),under(fn,"add 함수")],W:[{...link(src,sk,{at:-115,back:S.ph2===1}),flow:go2(1.2,S.ph2?"green":"sun",1)},{...link(sk,fn,{back:S.ph2===1}),flow:go2(1.2,S.ph2?"green":"acc",1)}]};
       }},
      {n:"스택 틀",k:"직접 해보기",h:"함수마다 자기 서랍 한 층을 쌓아요",
       b:`<p>함수가 불릴 때마다 돌아올 주소와 변수를 묶은 <b>스택 틀(프레임)</b> 한 층이 쌓이고, 끝나면 바로 걷혀요.</p>`,
       c:S=>ctl(range("실행 순서","cs",S.cs,0,5,1,`${S.cs+1}단계: ${FRAMES[S.cs].cur}`,"시작","완료"))+`<p>${FRAMES[S.cs].d}</p>`,
       r:`함수가 끝나면 맨 위 층을 통째로 걷어 내기만 해서 자리를 비우는 일이 아주 빨라요.`,
       scene:S=>{
         const f=FRAMES[S.cs];
         const mon=part("monitor","mon",-190,0,{text:f.cur,fs:22,st:S.cs===5?"ok":"busy"});
         const sk=part("compiler3Stack","sk",140,0,{items:f.st,cap:4,lbl:`${f.st.length}층`,fs:13});
         return {B:[mon,sk],L:[under(mon,"지금 실행 중"),above(sk,`스택 틀 ${f.st.length}층`,{tone:f.st.length?"sun":"ok"})],W:[{...link(mon,sk,{back:S.cs>=3}),flow:S.cs<5?go2(1.3,S.cs>=3?"green":"sun",1):null}]};
       }},
      {n:"지역 변수",k:"개념",h:"함수 안 변수는 자기 틀 안에 살아요",legend:EX,
       b:`<p>스택 틀 하나에는 <b>돌아올 주소, 인자, 지역 변수</b>가 함께 들어가요. <code>f</code>와 <code>g</code>가 둘 다 <code>x</code>를 써도 층이 달라 안 섞여요.</p><p><code>g</code>가 끝나면 그 층과 함께 <code>g</code>의 <code>x</code>도 사라져요.</p>`,
       r:`4장 ‘스택과 힙’에서 함수가 끝나도 남아야 하는 값은 왜 힙에 두는지 이어서 살펴봐요.`,
       scene:()=>{
         const sk=part("compiler3Stack","sk",-165,0,{items:[{t:"f: x=10",m:"acc"},{t:"g: x=99",m:"sun"}],cap:4,lbl:"각각 다른 층",fs:13});
         const p1=part("pack","d1",165,-110,{w:126,d:48,h:34,text:"돌아올 주소",fs:13,m:"steel"});
         const p2=part("pack","d2",165,0,{w:126,d:48,h:34,text:"인자",fs:13,m:"acc"});
         const p3=part("pack","d3",165,110,{w:126,d:48,h:34,text:"지역 변수 x",fs:13,m:"sun"});
         return {B:[sk,p1,p2,p3],L:[under(sk,"서로 안 섞이는 두 틀"),above(p1,"한 틀의 속 모습",{tone:"sun"})],W:[link(sk,p1,{at:0}),link(sk,p2,{at:0}),link(sk,p3,{at:0})]};
       }},
      {n:"재귀의 깊이",k:"직접 해보기",h:"자신을 부를수록 틀이 높이 쌓여요",
       b:`<p><code>fact(n) = n * fact(n-1)</code>처럼 자신을 부르는 함수를 <b>재귀</b>라고 해요. 호출할 때마다 새 틀이 쌓여요.</p>`,
       c:S=>ctl(range("fact(n)의 n","rn5",S.rn5,1,6,1,`n = ${S.rn5}`,"1","6"))+`<p>틀이 <b>${S.rn5}층</b>(틀당 32B면 <b>${S.rn5*32}B</b>) 쌓이고, 맨 위 <code>fact(1)</code>부터 되돌아오며 답 <b>${num(fact(S.rn5))}</b>을 곱해 줘요.</p>`,
       r:`함수 이름은 같지만 층이 달라 각 단계의 n 값이 서로 덮어씌워지지 않아요.`,
       scene:S=>{
         const its=seq(S.rn5,i=>({t:`f(${S.rn5-i})`,m:i===S.rn5-1?"acc":"sun"}));
         const sk=part("compiler3Stack","sk",-140,0,{items:its,cap:6,lbl:`${S.rn5}층`,fs:13,h:174});
         const out=part("monitor","out",175,0,{text:`=${num(fact(S.rn5))}`,fs:22,st:"ok"});
         return {B:[sk,out],L:[under(sk,`깊이 ${S.rn5}층 (${S.rn5*32}B)`),above(out,`fact(${S.rn5}) = ${num(fact(S.rn5))}`,{tone:"ok"})],W:[{...link(sk,out),flow:go2(1.4,"green",1)}]};
       }},
      {n:"스택 넘침",k:"직접 해보기",h:"너무 깊거나 틀이 크면 넘쳐요",
       b:`<p>스택 공간은 한정돼 있어요(여기서는 <b>160바이트</b>). 재귀 깊이와 지역 변수 크기를 바꿔 보세요.</p>`,
       c:S=>{ const sz=S.fsz?80:32, u=S.dp*sz, over=u>160; return ctl(range("재귀 깊이","dp",S.dp,1,6,1,S.dp+"층","1층","6층")+picks("틀 하나 크기","fsz",["작은 틀 (32B)","큰 배열 포함 (80B)"],S.fsz))+`<p>${S.dp}층 × ${sz}B = <b>${u}B</b>. ${over?"<b>160B를 넘겨 멈췄어요!</b> 끝나는 조건을 빠뜨리거나 큰 배열을 쌓으면 이렇게 돼요.":`아직 ${160-u}B 여유가 있어요. 최대 ${Math.floor(160/sz)}층까지 안전해요.`}</p>`; },
       r:`이 오류를 스택 오버플로(stack overflow)라고 해요. 끝나는 조건을 꼭 확인해야 해요.`,
       scene:S=>{
         const sz=S.fsz?80:32, cap=Math.floor(160/sz), u=S.dp*sz, over=u>160;
         const its=seq(Math.min(S.dp,cap),i=>({t:`${i+1}층`,m:over?"bad":"sun"}));
         const sk=part("compiler3Stack","sk",-130,0,{items:its,cap,err:over?1:0,lbl:`${u}/160B`,fs:13});
         const bar=part("bar","mem",170,0,{w:76,d:64,h:Math.min(180,u*.75),m:over?"bad":"acc",grow:1});
         return {B:[sk,bar],L:[under(sk,over?"스택 오버플로!":`최대 ${cap}층 안전`,{tone:over?"bad":"ok"}),above(bar,`${u}B / 160B`,{tone:over?"bad":"sun"})],V:[[170,0,195]]};
       }},
      {n:"꼬리 호출",k:"직접 해보기",h:"마지막 일이라면 틀을 새로 안 쌓아요",
       b:`<p>돌아와서 곱할 일이 남으면 틀을 지켜야 해요. 하지만 <b>누적값(acc)</b>을 넘겨 마지막에 바로 부르면 틀을 다시 쓸 수 있어요.</p>`,
       c:S=>ctl(picks("호출 방식","tail",["보통 재귀","꼬리 호출 최적화"],S.tail)+GAP+range("반복 깊이 n","tn",S.tn,1,6,1,`n = ${S.tn}`,"1","6"))+`<p>${S.tail?`돌아와서 할 일이 없어 <b>1층</b>만 갈아 끼워 써요. n=${S.tn}이어도 넘치지 않아요.`:S.tn>5?"<b>6층이 쌓여 5층 한계를 넘쳤어요!</b> 꼬리 호출로 바꿔 보세요.":`돌아와서 곱해야 해서 <b>${S.tn}층</b>을 모두 쌓아 둬요.`}</p>`,
       r:`돌아와서 할 일이 없으면 CALL 대신 JMP로 바꿔 틀을 재사용해요. 함수형 언어 컴파일러에서 중요해요.`,
       scene:S=>{
         const over=!S.tail&&S.tn>5;
         const its=S.tail?[{t:`acc=${num(fact(S.tn))}`,m:"green"}]:seq(Math.min(S.tn,5),i=>({t:`f(${S.tn-i})`,m:over?"bad":"sun"}));
         const sk=part("compiler3Stack","sk",-120,0,{items:its,cap:5,err:over?1:0,lbl:S.tail?"1층 재사용":`${S.tn}/5층`,fs:12});
         const fn=part("chip","fn",185,0,{icon:S.tail?"loop":"bolt",m:S.tail?"green":over?"bad":"acc"});
         return {B:[sk,fn],L:[under(sk,S.tail?"틀 1층만 반복 사용":over?"5층 한계 넘침!":`틀 ${S.tn}층 쌓임`,{tone:S.tail?"ok":over?"bad":"sun"}),above(fn,S.tail?"JMP로 덮어쓰기":"CALL로 계속 쌓기",{tone:S.tail?"ok":"mute"})],W:[{...link(sk,fn),flow:go2(1.2,S.tail?"green":over?"bad":"sun",2)}]};
       }}
    ]};
})();
