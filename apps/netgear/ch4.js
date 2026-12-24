"use strict";
/* ═════════ 4장 전용 부품 (최대 3개, netgear4로 시작) ═════════ */
ART.netgear4Cell=(w,d,h,o)=>{
  const st=o.state||"idle", mm=st==="hit"?MAT.green:st==="miss"?MAT.bad:st==="mask"?MAT.sun:mat(o,"navy");
  const z=6; let s="";
  for(let i=0;i<3;i++){ s+=cube(w-7,d*(.18+i*.28),0,7,d*.09,z+4,MAT.steel)+cube(w*(.18+i*.28),d-7,0,w*.09,7,z+4,MAT.steel); }
  s+=cube(3,3,z,w-9,d-9,h-z,mm)+onT(w*.14,d*.14,w*.66,d*.66,h,"rgba(255,255,255,.22)");
  const dark=st==="mask"||o.m==="sun"||o.m==="white";
  if(o.bits){
    const b0=o.bits[0]==="1", b1=o.bits[1]==="1";
    s+=onT(w*.18,d*.18,w*.26,d*.18,h,b0?"#ffd466":"#16203a",'class="k"')+onT(w*.50,d*.18,w*.26,d*.18,h,b1?"#ffd466":"#16203a",'class="k"');
  }
  s+=word(o.val??"0","T",w*.47,d*(o.bits?.56:.48),h,o.fs||22,dark?"#1c2940":"#fff",1);
  s+=onF(w*.1,z+(h-z)*.24,w*.74,(h-z)*.52,d-6,"#16203a",'class="k"');
  const led=st==="hit"?LED.ok:st==="miss"?LED.bad:st==="mask"?LED.busy:"#64748b";
  s+=onF(w*.15,z+(h-z)*.38,w*.12,(h-z)*.24,d-6,led,'class="n led"');
  if(o.bits) s+=word(o.bits,"F",w*.56,d-6,z+(h-z)*.5,12,"#e2e8f0",1);
  else if(o.sbit!==undefined) s+=word("S:"+o.sbit,"F",w*.56,d-6,z+(h-z)*.5,11,"#e2e8f0",1);
  return s;
};
SIZE.netgear4Cell=[84,72,48];

ART.netgear4Tcam=(w,d,h,o)=>{
  const m=mat(o,"navy"), rows=o.rows||[{txt:"0: 198.51.100.0/24"}], n=rows.length, topH=14, g=(h-topH-8)/n;
  let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.12,w*.84,d*.76,h,"rgba(255,255,255,.16)");
  s+=word(o.head||"TCAM","T",w*.5,d*.5,h,15,"#fff",1);
  rows.forEach((r,i)=>{
    const z=h-topH-(i+1)*g+g*.1, rh=g*.8;
    const bg=r.win?"#eeb04a":r.bad?"#5c2018":r.hit?"#1e5234":r.off?"#4b5563":"#16203a";
    const fc=r.win?"#1c2940":r.off?"#cbd5e1":"#f1f5f9";
    const ld=r.win?"#fff":r.bad?LED.bad:r.hit?LED.ok:r.off?"#6b7280":"#46536c";
    s+=onF(w*.06,z,w*.88,rh,d,bg,'class="k"')+onF(w*.84,z+rh*.28,w*.07,rh*.44,d,ld,r.hit||r.win?`class="n led l${i%3}"`:NOL);
    if(r.txt) s+=word(r.txt,"F",w*.43,d,z+rh*.5,Math.min(12,rh*.64),fc,1);
  });
  s+=onR(d*.16,8,d*.68,h-18,w,"rgba(15,23,42,.45)",'class="k"');
  const wi=rows.findIndex(r=>r.win);
  if(wi>=0){ const z=h-topH-(wi+1)*g+g*.15; s+=onR(d*.28,z,d*.44,g*.7,w,"var(--sun)",'class="n"'); }
  return s;
};
SIZE.netgear4Tcam=[168,80,132];

ART.netgear4Queue=(w,d,h,o)=>{
  const cap=o.cap||6, items=o.items||[], bh=10, slotW=(w-16)/cap;
  let s=cube(0,0,0,w,d,bh,mat(o,"steel"))+cube(0,0,bh,w,6,h-bh,MAT.navy);
  for(let i=0;i<cap;i++){
    const sx=8+(cap-1-i)*slotW;
    s+=onT(sx+2,10,slotW-4,d-16,bh,"rgba(15,23,42,.22)",'class="k"');
    if(i<items.length){
      const cm=MAT[items[i]]||MAT.acc;
      s+=cube(sx+3,11,bh,slotW-6,d-18,h-bh-4,cm);
    }
  }
  s+=cube(0,d-5,bh,w,5,(h-bh)*.42,MAT.navy);
  if(o.blocked) s+=cube(w-6,6,bh,6,d-12,h-bh+4,MAT.bad);
  if(o.tag) s+=word(o.tag,"F",w*.5,d,bh*.5,10,"#1c2940",1);
  return s;
};
SIZE.netgear4Queue=[176,58,44];

/* ═════════ 4장 레슨 1: CAMBASIC ═════════ */
const CAMBASIC=(()=>{
  const MACS=[["AA:01","포트 1"],["BB:02","포트 2"],["CC:03","포트 3"],["DD:04","포트 4"]];
  const ASKS=["AA:01","BB:02","CC:03","DD:04","EE:99"];
  const PATS=[["1010","모두 일치",0],["1011","4번째 불일치",1],["1100","2·3번째 불일치",2],["0101","모두 불일치",4]];
  const SIZES=[16,64,256,1024,4096,16384];
  const WRITES=[["EE:55","포트 2"],["FF:66","포트 4"],["AA:99","포트 1"]];
  return {
    id:"cam-basic",title:"CAM: 내용으로 찾는 메모리",sub:"번호 대신 내용으로 바로 줄 번호를 찾아내는 메모리예요.",
    legend:EX,key:"CAM RAM 내용 주소화 메모리 비교기 MAC 표 해시 와일드카드 덮어쓰기",
    init:()=>({step:0,ask:1,par:1,pat:0,sz:3,wrRow:1,wrVal:0,table:MACS.map(r=>[...r]),wrote:0}),
    enter:S=>{ if(S.step===6){ S.table=MACS.map(r=>[...r]); S.wrote=0; } },
    acts:{
      writeRow:S=>{ S.wrVal=(S.wrVal+1)%WRITES.length; S.table[S.wrRow]=[...WRITES[S.wrVal]]; S.wrote=1; }
    },
    goals:[["RAM과 CAM의 차이",0],["내용으로 줄 번호 찾기",1],["모든 줄 동시 비교",2],["한 비트만 달라도 탈락",3],["줄 수와 비교 횟수",4],["해시 표와 와일드카드",5],["고정 회로와 표 덮어쓰기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["RAM","번호 → 내용",0],["CAM","내용 → 번호",1]];
      if(s===1){ const i=MACS.findIndex(r=>r[0]===ASKS[S.ask]); return [["찾는 MAC",ASKS[S.ask],0],["결과",i>=0?`${i}번 줄 (${MACS[i][1]})`:"없음 (넘치게 보내기)",1]]; }
      if(s===2) return [["방식",S.par?"CAM (동시)":"차례로 찾기",1],["비교 걸음",S.par?"1번":"최대 4번",1]];
      if(s===3){ const m=PATS[S.pat][2]; return [["틀린 비트",m+"개",m?1:0],["줄 판정",m?"탈락":"일치!",1]]; }
      if(s===4){ const n=SIZES[S.sz]; return [["표 크기",num(n)+"줄",0],["차례로 찾기",`평균 ${num(n/2)}번`,0],["CAM","1번",1]]; }
      if(s===5) return [["해시 표","정확 일치에 강함",0],["TCAM","와일드카드 쉬움",1]];
      return [["회로","고정",0],["바뀐 줄",S.wrote?`${S.wrRow}번 → ${S.table[S.wrRow][0]}`:"아직 없음",1]];
    },
    steps:[
      {n:"주소 vs 내용",k:"개념",h:"주소가 아니라 내용으로 찾아요",
       b:`<p>보통 메모리(<b>RAM</b>)는 사물함 번호를 말하면 안에 든 값을 꺼내 줘요. <b>CAM</b>은 거꾸로 내용을 보여 주면 어느 줄에 있는지 번호를 알려 줘요.</p><p>스위치가 도착 MAC 주소의 포트를 찾을 때 딱 이 일이 필요해요.</p>`,
       r:`CAM은 Content-Addressable Memory의 줄임말이에요. 찾은 줄 번호로 옆 SRAM에서 나가는 포트를 꺼내요.`,
       scene:()=>{
         const ram=part("drawers","ram",-180,0,{r:4,c:1,open:1,m:"card"}), cam=part("netgear4Tcam","cam",180,0,{head:"CAM",rows:MACS.map((r,i)=>({txt:`${i}: ${r[0]}`,win:i===1}))});
         return {B:[ram,cam],L:[above(ram,"RAM: 1번 → BB:02",{tone:"mute"}),under(ram,"번호로 내용 꺼내기"),above(cam,"CAM: BB:02 → 1번",{tone:"sun"}),under(cam,"내용으로 줄 찾기")],W:[{...link(ram,cam),tone:"mute"}]};
       }},
      {n:"내용으로 찾기",k:"직접 해보기",h:"내용을 넣으면 줄 번호가 나와요",
       b:`<p>스위치 MAC 표가 CAM에 들어 있어요. 도착 MAC 주소를 넣으면 맞는 줄이 바로 불을 켜요.</p>`,
       c:S=>{ const i=MACS.findIndex(r=>r[0]===ASKS[S.ask]); return ctl(picks("찾을 도착 MAC","ask",ASKS,S.ask))+`<p>${i>=0?`<b>${i}번 줄</b>이 맞았어요. 옆 표에서 바로 <b>${MACS[i][1]}</b>을 꺼내 보내요.`:"어느 줄에도 없어요. 스위치는 들어온 포트만 빼고 모든 포트로 넘치게 보내요."}</p>`; },
       scene:S=>{
         const i=MACS.findIndex(r=>r[0]===ASKS[S.ask]);
         const pk=part("pack","pk",-240,0,{w:72,d:48,h:36,m:"sun",text:ASKS[S.ask],fs:13});
         const tb=part("netgear4Tcam","tb",0,0,{head:"CAM 표",rows:MACS.map((r,k)=>({txt:`${k}: ${r[0]}`,win:k===i}))});
         const out=part("hub","out",240,0,{m:i>=0?"green":"bad",st:i>=0?"ok":"busy",icon:i>=0?"check":"split"});
         return {B:[pk,tb,out],L:[under(pk,"검색 값"),above(tb,i>=0?`${i}번 줄 일치`:"일치 없음",{tone:i>=0?"ok":"bad"}),under(out,i>=0?MACS[i][1]:"모두에게 보내기")],W:[{...link(pk,tb),flow:go2(1.2,"sun",2)},{...link(tb,out),flow:go2(1.2,i>=0?"green":"bad",2)}]};
       }},
      {n:"줄마다 비교기",k:"직접 해보기",h:"모든 줄이 한꺼번에 비교해요",
       b:`<p>CAM이 빠른 비결은 <b>줄마다 비교 회로</b>가 따로 달려 있어서예요. 한 줄씩 훑지 않고 모든 줄에 검색 값을 동시에 보내요.</p>`,
       c:S=>ctl(picks("찾는 방법","par",["한 줄씩 차례로","CAM (모든 줄 동시에)"],S.par))+`<p>${S.par?"네 줄의 비교기가 <b>한꺼번에</b> 돌아가 1번에 답이 나와요. 대신 회로가 많고 전기를 더 써요.":"비교기 하나로 0번부터 차례로 읽어요. 회로는 작지만 줄이 많아지면 느려져요."}</p>`,
       r:`하드웨어로 비교기를 줄마다 복제해 넣는 셈이에요. 공간과 전기를 더 쓰고 속도를 얻는 맞바꿈이에요.`,
       scene:S=>{
         const src=part("chip","src",-250,0,{m:"sun",text:"검색",fs:16});
         const cs=MACS.map((r,i)=>part("netgear4Cell","c"+i,30,(i-1.5)*102,{w:84,d:62,h:40,val:r[0].slice(0,2),state:i===1?"hit":S.par?"miss":i<2?"miss":"idle"}));
         const enc=part("hub","enc",250,0,{w:92,d:82,h:34,m:"acc",icon:"bolt"});
         return {B:[src,...cs,enc],L:[under(src,"검색 버스"),above(cs[0],S.par?"4줄 동시 비교":"0→1번 차례 비교",{tone:"sun"}),under(enc,"줄 번호 출력")],W:[...cs.map((c,i)=>({...link(src,c,{at:-110}),flow:S.par||i<=1?go2(1.2,i===1?"green":"sun",1):null})),...cs.map((c,i)=>({...link(c,enc,{at:150}),tone:i===1?"sun":"road"}))],V:[[30,-190,0],[30,190,0]]};
       }},
      {n:"한 비트라도",k:"직접 해보기",h:"한 칸이라도 다르면 탈락이에요",
       b:`<p>기본 CAM(이진 CAM)은 모든 비트가 <b>정확히</b> 같아야 해요. 표에 저장된 값 <b>1010</b>과 검색 값을 한 비트씩 견줘 보세요.</p>`,
       c:S=>{ const [p,desc,m]=PATS[S.pat]; return ctl(picks("검색할 4비트","pat",PATS.map(x=>x[0]),S.pat))+`<p>저장 <b>1010</b> vs 검색 <b>${p}</b>: ${desc}. ${m?"한 비트라도 틀리면 그 줄은 곧장 <b>탈락</b>이에요.":"네 비트가 모두 같아서 이 줄이 일치했어요!"}</p>`; },
       scene:S=>{
         const saved="1010", curP=PATS[S.pat][0], ok=PATS[S.pat][2]===0;
         const cells=seq(4,i=>part("netgear4Cell","b"+i,-210+i*110,0,{val:saved[i],sbit:curP[i],state:saved[i]===curP[i]?"hit":"miss"}));
         const res=part("safe","res",255,0,{w:68,d:58,h:64,m:ok?"green":"bad",icon:ok?"check":"x"});
         return {B:[...cells,res],L:[above(cells[0],"저장 1010",{tone:"mute"}),under(cells[1],"검색 "+curP,{tone:"sun"}),above(res,ok?"줄 일치":"줄 탈락",{tone:ok?"ok":"bad"})],W:[...seq(3,i=>link(cells[i],cells[i+1],{tone:ok?"sun":"bad"})),{...link(cells[3],res),tone:ok?"sun":"cut",arrow:1}]};
       }},
      {n:"시간 비교",k:"직접 해보기",h:"표가 커져도 찾는 걸음은 그대로",legend:SIM,
       b:`<p>소프트웨어로 표를 훑으면 줄 수에 따라 비교 횟수가 늘어요. 표 크기를 키워 비교해 보세요.</p>`,
       c:S=>{ const n=SIZES[S.sz], lin=n/2, bin=Math.ceil(Math.log2(n)); return ctl(range("표의 줄 수","sz",S.sz,0,5,1,num(n)+"줄","16줄","16,384줄"))+`<p>차례로 찾으면 평균 <b>${num(lin)}번</b>, 정렬해 반씩 줄여도 <b>${bin}번</b> 읽어요. CAM은 줄이 ${num(n)}개여도 <b>1번</b> 비교로 끝나요.</p>`; },
       r:`막대는 10배마다 한 칸씩 커지는 눈금이에요. CAM은 빠르지만 줄마다 회로가 늘어 칩 크기가 커져요.`,
       scene:S=>{
         const n=SIZES[S.sz], vals=[n/2,Math.ceil(Math.log2(n)),1], names=["차례로","이진 탐색","CAM"];
         const B=vals.map((v,i)=>part("bar","t"+i,-170+i*170,0,{w:76,d:68,h:Math.max(12,18+Math.log10(v)*44),m:i===2?"green":i===1?"acc":"bad",grow:1,delay:i*50}));
         return {B,L:B.map((b,i)=>above(b,`${names[i]} ${num(vals[i])}번`,{tone:i===2?"ok":i===0?"bad":"mute"})),V:[[0,0,210]]};
       }},
      {n:"MAC 표와 해시",k:"개념",h:"정확히 맞출 땐 해시도 잘해요",
       b:`<p>MAC 주소처럼 48비트가 <b>정확히 같은지</b> 찾을 때는 <b>해시 표</b>도 싸고 빨라요. 그래서 스위치 MAC 표는 보통 해시 표와 SRAM을 많이 써요.</p><p>하지만 해시는 뒤쪽 비트를 가리는 <b>와일드카드</b>(/24 접두어, ACL)에 약해요. 그래서 와일드카드가 쉬운 <b>TCAM</b>이 필요해져요.</p>`,
       r:`해시 표는 주소가 한 비트만 달라도 다른 칸으로 흩어져요. 다음 레슨부터 와일드카드를 다루는 TCAM 속으로 들어가요.`,
       scene:()=>{
         const h=part("db","hs",-180,0,{m:"acc",text:"해시",fs:18}), t=part("netgear4Tcam","tc",180,0,{head:"TCAM",rows:[{txt:"198.51.100.X",hit:1},{txt:"192.0.2.X",hit:1},{txt:"0.0.0.0/0",win:1}]});
         return {B:[h,t],L:[above(h,"정확 일치 (MAC 표)",{tone:"ok"}),under(h,"와일드카드 어려움"),above(t,"접두어 · ACL",{tone:"sun"}),under(t,"와일드카드 쉬움")],W:[{...link(h,t),tone:"mute"}]};
       }},
      {n:"값 덮어쓰기",k:"직접 해보기",h:"회로는 그대로, 값만 전기로 바꿔요",
       b:`<p>새 기기를 꽂아도 <b>회로는 고정</b>이고 표 값만 전기로 덮어써요.</p>`,
       c:S=>ctl(picks("바꿀 줄","wrRow",["0번 줄","1번 줄","2번 줄"],S.wrRow)+GAP+act("writeRow","새 주소로 덮어쓰기"))+`<p>${S.wrote?`<b>${S.wrRow}번 줄</b>을 ${S.table[S.wrRow][0]}로 덮어썼어요. 회로는 그대로예요.`:"줄을 고르고 버튼을 눌러 값만 바꿔 보세요."}</p>`,
       r:`제어 소프트웨어가 표만 바꾸면 칩이 곧바로 새 포트로 전달해요.`,
       scene:S=>{
         const cpu=part("chip","cpu",-220,0,{m:"sun",text:"CPU",fs:18});
         const tb=part("netgear4Tcam","tb",130,0,{head:"고정 CAM 회로",rows:S.table.map((r,i)=>({txt:`${i}: ${r[0]} → ${r[1]}`,win:S.wrote&&i===S.wrRow,hit:!S.wrote&&i===S.wrRow}))});
         return {B:[cpu,tb],L:[under(cpu,"제어 평면"),above(tb,S.wrote?`${S.wrRow}번 줄 덮어씀`:"표 값 대기 중",{tone:S.wrote?"ok":"sun"}),under(tb,"회로는 고정")],W:[{...link(cpu,tb),flow:go2(1.3,S.wrote?"green":"sun",2),arrow:1}]};
       }}
    ]
  };
})();

/* ═════════ 4장 레슨 2: TCAMCELL ═════════ */
const TCAMCELL=(()=>{
  const VALS=["0","1","X"], BITS=[["0","0"],["0","1"],["1","0"],["1","1"]];
  const BMAP={"01":["0","저장값 0 (0일 때만 일치)"],"10":["1","저장값 1 (1일 때만 일치)"],"00":["X","상관없음 X (0·1 모두 일치)"],"11":["–","보통 안 써요 (항상 불일치)"]};
  const WIDTHS=[8,16,32,64,128];
  const ENTRIES=[1000,4000,16000,64000,256000];
  const match=(v,sb)=>v==="X"||v===String(sb);
  return {
    id:"tcam-cell",title:"TCAM 한 칸의 속",sub:"0, 1, 그리고 ‘상관없음(X)’을 회로 한 칸에 담는 방법이에요.",
    legend:EX,key:"TCAM 셀 0 1 X 상관없음 저장 비트 2개 검색선 64가닥 트랜지스터 방전 면적 전력",
    init:()=>({step:0,val:2,sb:1,ba:0,bb:1,widx:2,pbit:1,plen:24,ent:2}),
    goals:[["0·1·X 세 상태",0],["저장 비트가 2개인 이유",1],["검색선 참값·반전값 한 쌍",2],["불일치하면 방전하는 회로",3],["X가 통과하는 원리",4],["접두어를 X로 채우기",5],["면적과 전력 부담",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=VALS[S.val], ok=match(v,S.sb); return [["칸 저장값",v,0],["검색 비트",String(S.sb),0],["결과",ok?"일치":"불일치",1]]; }
      if(s===1){ const k=`${S.ba}${S.bb}`; return [["저장 비트",`(${S.ba}, ${S.bb})`,0],["뜻",BMAP[k][0]==="–"?"사용 안 함":BMAP[k][0],1]]; }
      if(s===2){ const w=WIDTHS[S.widx]; return [["주소 길이",w+"비트",0],["검색선 수",w*2+"가닥",1]]; }
      if(s===3){ const v=VALS[S.val], ok=match(v,S.sb); return [["트랜지스터",ok?"꺼짐":"켜짐(닫힘)",1],["매치 라인",ok?"전기 남음":"방전됨",1]]; }
      if(s===4) return [["저장값","X (0, 0)",0],["매치 라인","언제나 유지",1]];
      if(s===5) return [["접두어 길이","/"+S.plen,0],["고정 비트",S.plen+"개",0],["X(상관없음)",32-S.plen+"개",1]];
      const n=ENTRIES[S.ent], sramT=n*32*6, tcamT=n*32*16;
      return [["표 크기",big(n)+"줄",0],["SRAM (6T)",big(sramT)+"개",0],["TCAM (~16T)",big(tcamT)+"개",1]];
    },
    steps:[
      {n:"세 가지 상태",k:"직접 해보기",h:"0, 1 말고 X(상관없음)가 있어요",
       b:`<p><b>TCAM</b>의 T는 ‘셋(Ternary)’이에요. 한 칸에 0과 1뿐 아니라 무엇이 와도 통과하는 <b>X(상관없음)</b>를 넣을 수 있어요.</p>`,
       c:S=>{ const v=VALS[S.val], ok=match(v,S.sb); return ctl(picks("칸에 저장한 값","val",["0","1","X (상관없음)"],S.val)+GAP+picks("검색할 비트","sb",["0","1"],S.sb))+`<p>저장 <b>${v}</b>, 검색 <b>${S.sb}</b> → ${v==="X"?"X는 0이 와도 1이 와도 <b>통과</b>해요.":ok?"값이 같아서 <b>일치</b>했어요.":"값이 달라서 <b>불일치</b>예요."}</p>`; },
       scene:S=>{
         const v=VALS[S.val], ok=match(v,S.sb);
         const pk=part("pack","sb",-220,0,{w:54,d:46,h:34,m:"sun",text:String(S.sb),fs:18});
         const cell=part("netgear4Cell","c0",0,0,{w:104,d:86,h:58,val:v,sbit:String(S.sb),state:v==="X"?"mask":ok?"hit":"miss",fs:26});
         const out=part("safe","out",220,0,{w:68,d:58,h:64,m:ok?"green":"bad",icon:ok?"check":"x"});
         return {B:[pk,cell,out],L:[under(pk,"검색 비트"),above(cell,`저장: ${v}`,{tone:v==="X"?"sun":"mute"}),above(out,ok?"일치":"불일치",{tone:ok?"ok":"bad"})],W:[{...link(pk,cell),flow:go2(1.2,"sun",2)},{...link(cell,out),tone:ok?"sun":"cut",arrow:1}]};
       }},
      {n:"저장 비트 2개",k:"직접 해보기",h:"세 상태라 저장 비트가 보통 2개예요",
       b:`<p>비트 하나는 0·1 둘뿐이라, 세 상태(0·1·X)를 담으려면 한 칸에 <b>저장 비트가 보통 2개</b> 필요해요.</p>`,
       c:S=>{ const k=`${S.ba}${S.bb}`; return ctl(picks("비트 A","ba",["0","1"],S.ba)+picks("비트 B","bb",["0","1"],S.bb))+`<p>조합 <b>(${S.ba}, ${S.bb})</b> → <b>${BMAP[k][1]}</b></p>`; },
       r:`부호 약속은 칩마다 조금씩 달라도, 한 칸에 보통 SRAM 2비트 분량이 들어가요.`,
       scene:S=>{
         const k=`${S.ba}${S.bb}`, v=BMAP[k][0];
         const a=part("chip","ba",-190,-75,{w:76,d:76,h:28,m:S.ba?"sun":"off",text:"A="+S.ba,fs:17});
         const b=part("chip","bb",-190,85,{w:76,d:76,h:28,m:S.bb?"sun":"off",text:"B="+S.bb,fs:17});
         const cell=part("netgear4Cell","c0",120,0,{w:116,d:92,h:60,val:v,bits:k,state:v==="X"?"mask":v==="–"?"miss":"hit",fs:26});
         return {B:[a,b,cell],L:[above(a,"비트 A",{tone:S.ba?"sun":"mute"}),under(b,"비트 B",{tone:S.bb?"sun":"mute"}),above(cell,`TCAM 칸 = ${v}`,{tone:v==="–"?"bad":"sun"})],W:[{...link(a,cell,{at:-40}),tone:S.ba?"sun":"road"},{...link(b,cell,{at:-40}),tone:S.bb?"sun":"road"}]};
       }},
      {n:"검색선 한 쌍",k:"직접 해보기",h:"비트마다 참값·반전값 두 가닥이에요",legend:SIM,
       b:`<p>비교 회로가 0·1을 모두 재려면 비트마다 <b>참값(SL)·반전값(SL̄) 한 쌍</b>이 필요해요.</p>`,
       c:S=>{ const w=WIDTHS[S.widx]; return ctl(range("주소 길이","widx",S.widx,0,4,1,w+"비트","8비트","128비트")+picks("1비트 검색값","pbit",["0 (SL=0, SL̄=1)","1 (SL=1, SL̄=0)"],S.pbit))+`<p>${w}비트면 검색선 <b>${w*2}가닥</b>이에요.${w===32?" IPv4(32비트)는 64가닥이에요.":""}</p>`; },
       r:`IPv6(128비트)는 검색선만 256가닥이라 검색마다 전력 부담이 커요.`,
       scene:S=>{
         const w=WIDTHS[S.widx];
         const drv=part("chip","drv",-230,0,{m:"acc",text:String(S.pbit),fs:24});
         const cell=part("netgear4Cell","c0",0,0,{w:98,d:84,h:54,val:"1",sbit:String(S.pbit),state:S.pbit?"hit":"miss"});
         const bar=part("bar","cnt",220,0,{w:72,d:64,h:Math.max(14,w*1.3),m:"sun",grow:1});
         return {B:[drv,cell,bar],L:[above(drv,"검색 드라이버",{tone:"mute"}),{id:"sl1",x:-115,y:-38,z:12,dy:-14,text:`SL=${S.pbit}`,tone:S.pbit?"sun":"mute"},{id:"sl2",x:-115,y:42,z:0,dy:26,text:`SL̄=${1-S.pbit}`,tone:S.pbit?"mute":"sun"},above(bar,`${w*2}가닥`,{tone:"sun"}),under(bar,`${w}비트 × 2`)],W:[{p:[[-178,-18,8],[-58,-18,8]],tone:S.pbit?"sun":"mute"},{p:[[-178,18,8],[-58,18,8]],tone:S.pbit?"mute":"sun"}],V:[[220,0,190]]};
       }},
      {n:"방전 회로",k:"직접 해보기",h:"틀리면 트랜지스터가 켜져 방전해요",
       b:`<p>매치 라인을 미리 충전해 두고, 칸이 <b>불일치하면 트랜지스터가 켜져(닫혀)</b> 전기가 땅으로 방전돼요.</p>`,
       c:S=>{ const v=VALS[S.val], ok=match(v,S.sb); return ctl(picks("저장값","val",["0","1","X"],S.val)+picks("검색 비트","sb",["0","1"],S.sb))+`<p>${ok?`저장 ${v}과 검색 ${S.sb}이 맞아 트랜지스터가 <b>꺼져</b> 전기가 남아요.`:`저장 ${v}과 검색 ${S.sb}이 달라 트랜지스터가 <b>켜져(닫혀) 방전</b>돼요.`}</p>`; },
       r:`트랜지스터 스위치 원리는 전자회로(circuit) 앱에서도 이어져요.`,
       scene:S=>{
         const v=VALS[S.val], ok=match(v,S.sb);
         const pwr=part("chip","pwr",-235,-55,{w:74,d:74,h:28,m:"sun",icon:"bolt"});
         const cell=part("netgear4Cell","c0",0,-55,{w:100,d:82,h:54,val:v,sbit:String(S.sb),state:v==="X"?"mask":ok?"hit":"miss"});
         const end=part("safe","end",235,-55,{w:68,d:58,h:62,m:ok?"green":"off",icon:ok?"check":"x"});
         const gnd=part("pad","gnd",0,115,{w:124,d:68,h:12,m:ok?"steel":"bad",text:"땅 (GND)",fs:13});
         return {B:[pwr,cell,end,gnd],L:[above(pwr,"미리 충전",{tone:"sun"}),above(cell,ok?"트랜지스터 꺼짐":"트랜지스터 켜짐(닫힘)",{tone:ok?"ok":"bad"}),above(end,ok?"전기 남음":"방전됨",{tone:ok?"ok":"bad"}),under(gnd,ok?"방전 길 막힘":"전기가 빠짐",{tone:ok?"mute":"bad"})],W:[{...link(pwr,cell),tone:"sun",flow:go2(1.4,"sun",2)},{...link(cell,end),tone:ok?"sun":"bad",flow:ok?go2(1.4,"green",2):null},{...link(cell,gnd),tone:ok?"mute":"bad",flow:ok?null:go2(.9,"bad",3),arrow:!ok}]};
       }},
      {n:"X가 통과할 때",k:"개념",h:"X는 두 트랜지스터가 모두 꺼져요",
       b:`<p>저장 비트 두 개가 모두 <b>(0, 0)</b>이면 X예요. 검색선 참값(SL)이 켜지든 반전값(SL̄)이 켜지든 방전 길의 트랜지스터가 <b>둘 다 켜지지 않아요</b>.</p><p>그래서 X 칸은 매치 라인의 전기를 빼지 않고 그대로 흘려보내요.</p>`,
       r:`한 줄이 32칸이면 32개 방전 길이 한 매치 라인에 나란히 붙어요. 하나만 켜져도 줄 전체가 방전돼요.`,
       scene:()=>{
         const c0=part("netgear4Cell","x0",-155,0,{w:104,d:86,h:56,val:"X",bits:"00",state:"mask",fs:24});
         const c1=part("netgear4Cell","x1",155,0,{w:104,d:86,h:56,val:"X",bits:"00",state:"mask",fs:24});
         const g0=part("safe","g0",-155,-135,{w:58,d:48,h:50,m:"green",icon:"check"});
         const g1=part("safe","g1",155,-135,{w:58,d:48,h:50,m:"green",icon:"check"});
         return {B:[c0,c1,g0,g1],L:[under(c0,"검색 0 → 안 꺼짐",{tone:"ok"}),under(c1,"검색 1 → 안 꺼짐",{tone:"ok"}),above(g0,"전기 유지",{tone:"ok"}),above(g1,"전기 유지",{tone:"ok"})],W:[{...link(c0,g0),tone:"sun",arrow:1},{...link(c1,g1),tone:"sun",arrow:1}]};
       }},
      {n:"접두어 쓰기",k:"직접 해보기",h:"접두어는 뒤쪽 비트를 X로 채워요",legend:SIM,
       b:`<p>주소 <b>198.51.100.0</b>의 접두어 길이를 바꿔 보세요. 앞쪽 비트는 0·1로 고정하고, 나머지 뒤쪽 비트는 모두 <b>X</b>로 채워요.</p>`,
       c:S=>{ const xCnt=32-S.plen; return ctl(range("접두어 길이","plen",S.plen,24,32,1,"/"+S.plen,"/24","/32"))+`<p>앞 <b>${S.plen}비트</b>만 비교하고 뒤 <b>${xCnt}비트</b>는 X예요. ${S.plen===24?"마지막 8비트가 모두 X라 256개 주소가 한 줄에 맞아요.":S.plen===32?"X가 하나도 없어 딱 1개 주소만 맞아요.":`마지막 8비트 중 ${xCnt}칸이 X라 ${Math.pow(2,xCnt)}개 주소가 맞아요.`}</p>`; },
       scene:S=>{
         const tail="00000000", fixed=S.plen-24;
         const cells=seq(8,i=>part("netgear4Cell","t"+i,-280+i*80,0,{w:64,d:58,h:42,val:i<fixed?tail[i]:"X",state:i<fixed?"hit":"mask",fs:18}));
         return {B:cells,L:[above(cells[0],`앞 24비트 고정 + ${fixed}비트`,{tone:"ok"}),under(cells[7],`뒤 ${32-S.plen}비트 = X`,{tone:"sun"})]};
       }},
      {n:"면적과 전기",k:"직접 해보기",h:"한 칸이 크고 전기를 많이 써요",legend:"보통 SRAM 6T, TCAM ~16T 수준으로 어림해 비교했어요.",
       b:`<p>TCAM 한 칸은 보통 트랜지스터가 <b>14~16개쯤</b> 들어 일반 SRAM(6개)보다 크고 전기도 많이 써요.</p>`,
       c:S=>{ const n=ENTRIES[S.ent]; return ctl(range("표 크기 (32비트 기준)","ent",S.ent,0,4,1,big(n)+"줄","1천 줄","25만 줄"))+`<p>트랜지스터가 약 <b>2.7배</b> 많고 매 검색마다 모든 줄이 움직여 칩 안 TCAM은 아껴 써요.</p>`; },
       r:`큰 라우터는 ACL 등 꼭 필요한 곳에 TCAM을 두고, 많은 경로는 SRAM 나무와 섞어 써요.`,
       scene:S=>{
         const k=(S.ent+1)/5;
         const sr=part("chip","sr",-190,0,{w:76,d:76,h:28,m:"acc",text:"SRAM",fs:15});
         const tc=part("chip","tc",10,0,{w:86+k*30,d:86+k*30,h:32+k*14,m:S.ent>=3?"bad":"sun",st:S.ent>=3?"busy":"ok",text:"TCAM",fs:16});
         const b1=part("bar","b1",160,-10,{w:50,d:48,h:18+k*45,m:"acc",grow:1});
         const b2=part("bar","b2",270,-10,{w:50,d:48,h:18+k*120,m:S.ent>=3?"bad":"sun",grow:1});
         return {B:[sr,tc,b1,b2],L:[under(sr,"6T/비트"),under(tc,"~16T/비트 · 발열↑",{tone:S.ent>=3?"bad":"sun"}),above(b1,"SRAM",{tone:"mute"}),above(b2,"TCAM",{tone:"sun"})],V:[[270,-10,175]]};
       }}
    ]
  };
})();

/* ═════════ 4장 레슨 3: TCAMSEARCH ═════════ */
const TCAMSEARCH=(()=>{
  const IPS=[
    {ip:"198.51.100.5",b:5,desc:"/32·/28·/24·/0 모두 해당"},
    {ip:"198.51.100.12",b:12,desc:"/28·/24·/0에 해당"},
    {ip:"198.51.100.200",b:200,desc:"/24·/0에 해당"},
    {ip:"203.0.113.9",b:9,other:1,desc:"기본 경로 /0만 해당"}
  ];
  const BASE=[
    {id:"r32",txt:"198.51.100.5/32",len:32,hop:"포트 1",match:x=>!x.other&&x.b===5},
    {id:"r28",txt:"198.51.100.0/28",len:28,hop:"포트 2",match:x=>!x.other&&x.b<16},
    {id:"r24",txt:"198.51.100.0/24",len:24,hop:"포트 3",match:x=>!x.other},
    {id:"r0", txt:"0.0.0.0/0",      len:0, hop:"포트 4",match:()=>true}
  ];
  const ORDERS=[
    ["긴 접두어 위쪽 (/32→/0)",[0,1,2,3]],
    ["/24를 맨 위로",[2,0,1,3]],
    ["0.0.0.0/0을 맨 위로",[3,0,1,2]]
  ];
  const BLOCKS=[["1블록 (통째로)",1,100,1.0],["4블록 병렬",4,55,0.55],["8블록 중 1개만 켜기",8,18,0.45]];
  const PIPE_N=["충전","비교","인코딩","결과 읽기","전달"];
  return {
    id:"tcam-search",title:"TCAM 검색 따라가기",sub:"충전, 비교, 방전, 그리고 가장 앞선 줄을 고르기까지 따라가요.",
    legend:EX,key:"매치 라인 프리차지 방전 우선순위 인코더 정렬 1클럭 처리량 지연 블록 분할 해시",
    init:()=>({step:0,ph:2,ip:0,ord:0,arr:[2,3,0,1],clk:1,lat:4,blk:1}),
    enter:S=>{ if(S.step===1&&S.ip>2) S.ip=0; if(S.step===4) S.arr=[2,3,0,1]; if(S.step===5) S.clk=1; },
    acts:{
      sortBest:S=>{ S.arr=[0,1,2,3]; },
      scramble:S=>{ S.arr=[2,3,0,1]; },
      tickClk:S=>{ S.clk=S.clk>=8?1:S.clk+1; },
      resetClk:S=>{ S.clk=1; }
    },
    goals:[["매치 라인 미리 충전",0],["불일치 줄 방전",1],["여러 줄 동시 생존",2],["우선순위 인코더의 기준",3],["소프트웨어의 정렬",4],["1클럭 처리량과 지연",5],["큰 표의 블록 나누기",6],["해시와 TCAM 견주기",7]],
    hud:S=>{
      const s=S.step, x=IPS[S.ip];
      if(s===0) return [["단계","미리 충전",1],["후보 줄","4줄 모두",0]];
      if(s===1){ const m=BASE.filter(r=>r.match(x)).length; return [["동작",["미리 충전","검색선 입력","불일치 방전"][S.ph],1],["전기가 남은 줄",S.ph<2?"4줄":m+"줄",1]]; }
      if(s===2){ const m=BASE.filter(r=>r.match(x)).length; return [["검색 주소",x.ip,0],["살아남은 줄",m+"줄",1]]; }
      if(s===3){ const rows=ORDERS[S.ord][1].map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])); return [["인코더 선택",`${w}번 줄 (${rows[w].txt})`,1],["가장 긴 접두어?",rows[w].len===32?"맞아요":"틀려요!",1]]; }
      if(s===4){ const rows=S.arr.map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])); return [["0번 줄",rows[0].txt,0],["198.51.100.5 결과",rows[w].txt,1]]; }
      if(s===5){ const done=Math.max(0,S.clk-S.lat+1); return [["지금 클럭",S.clk+"클럭",0],["답 1개 지연",S.lat+"클럭",0],["나온 답",done+"개",1]]; }
      if(s===6){ const [,b,pw]=BLOCKS[S.blk]; return [["블록 수",b+"개",0],["상대 전력",pw+"%",1]]; }
      return [["해시 표","정확 일치",0],["TCAM","와일드카드",1]];
    },
    steps:[
      {n:"미리 충전",k:"개념",h:"검색 전에 매치 라인을 충전해요",
       b:`<p>TCAM 검색은 <b>매치 라인을 미리 충전</b>하는 일부터 시작해요. 모든 줄에 전기를 채워 두면, 처음에는 네 줄 모두 ‘일치 후보’로 켜져 있어요.</p><p>이제 검색 값을 흘려보내 틀린 줄만 전기를 빼낼 차례예요.</p>`,
       r:`이 준비 과정을 프리차지(precharge)라고 해요. 클럭마다 충전과 비교가 번갈아 돌아가요.`,
       scene:()=>{
         const pwr=part("chip","pwr",-230,0,{m:"sun",icon:"bolt"});
         const tb=part("netgear4Tcam","tb",70,0,{head:"매치 라인 충전",rows:BASE.map((r,i)=>({txt:`${i}: ${r.txt}`,hit:1}))});
         return {B:[pwr,tb],L:[under(pwr,"충전 회로"),above(tb,"4줄 모두 전기 가득",{tone:"sun"}),under(tb,"검색 준비 완료")],W:[{...link(pwr,tb),tone:"sun",flow:go2(1.2,"sun",3),arrow:1}]};
       }},
      {n:"방전 따라가기",k:"직접 해보기",h:"틀린 칸이 있는 줄은 전기가 빠져요",
       b:`<p>검색 값을 검색선에 흘리면, <b>한 칸이라도 불일치하는 줄</b>은 트랜지스터가 켜져(닫혀) 매치 라인 전기가 빠져요.</p>`,
       c:S=>{ const x=IPS[S.ip], m=BASE.filter(r=>r.match(x)).length; return ctl(picks("검색 단계","ph",["1. 미리 충전","2. 검색선 입력","3. 불일치 방전"],S.ph)+GAP+picks("도착 주소","ip",IPS.slice(0,3).map(v=>v.ip),Math.min(2,S.ip)))+`<p>${S.ph===0?"네 줄의 매치 라인에 전기를 채워 뒀어요.":S.ph===1?`${x.ip} 비트가 64가닥 검색선을 타고 모든 줄에 동시에 들어가요.`:`틀린 칸이 있는 ${4-m}줄은 방전되고, <b>${m}줄</b>만 전기가 남았어요.`}</p>`; },
       scene:S=>{
         const x=IPS[Math.min(2,S.ip)];
         const pk=part("pack","pk",-235,0,{w:84,d:48,h:36,m:"sun",text:x.ip.slice(7),fs:12});
         const tb=part("netgear4Tcam","tb",55,0,{head:"TCAM 4줄",rows:BASE.map((r,i)=>{ const ok=r.match(x); return {txt:`${i}: ${r.txt}`,hit:S.ph<2||ok,bad:S.ph===2&&!ok}; })});
         const gnd=part("pad","gnd",255,65,{w:92,d:62,h:12,m:S.ph===2?"bad":"steel",text:"방전(GND)",fs:11});
         return {B:[pk,tb,gnd],L:[under(pk,x.ip),above(tb,["모두 충전","64선 입력 중","일치 줄만 유지"][S.ph],{tone:S.ph===2?"ok":"sun"}),under(gnd,S.ph===2?"불일치 줄 빠짐":"대기")],W:[{...link(pk,tb),flow:S.ph>=1?go2(1.1,"sun",2):null},{...link(tb,gnd),tone:S.ph===2?"bad":"mute",flow:S.ph===2?go2(1,"bad",2):null}]};
       }},
      {n:"여러 줄 생존",k:"직접 해보기",h:"살아남은 줄이 여럿일 수 있어요",
       b:`<p>접두어 표에는 짧은 경로와 긴 경로가 함께 들어 있어요. 주소를 바꿔 보며 몇 줄이 동시에 살아남는지 세어 보세요.</p>`,
       c:S=>{ const x=IPS[S.ip], m=BASE.filter(r=>r.match(x)).length; return ctl(picks("찾을 주소","ip",IPS.map(v=>v.ip),S.ip))+`<p><b>${m}줄</b>이 동시에 전기를 유지했어요 (${x.desc}). 여러 줄이 살아남으면 그중 <b>딱 한 줄</b>을 골라야 해요.</p>`; },
       scene:S=>{
         const x=IPS[S.ip], m=BASE.filter(r=>r.match(x)).length;
         const tb=part("netgear4Tcam","tb",-95,0,{head:"동시 일치 결과",rows:BASE.map((r,i)=>({txt:`${i}: ${r.txt}`,hit:r.match(x),bad:!r.match(x)}))});
         const cnt=part("bar","cnt",180,0,{w:76,d:68,h:16+m*36,m:m>1?"sun":"green",grow:1});
         return {B:[tb,cnt],L:[under(tb,x.ip),above(cnt,`${m}줄 생존`,{tone:m>1?"sun":"ok"}),under(cnt,"여러 줄이면 골라야 해요")],W:[{...link(tb,cnt),tone:"sun",arrow:1}],V:[[180,0,180]]};
       }},
      {n:"우선순위 인코더",k:"직접 해보기",h:"번호가 가장 앞선 줄을 골라요",
       b:`<p><b>우선순위 인코더</b>는 가장 구체적인 줄을 알아보지 않고 보통 <b>번호가 가장 앞선 줄</b>을 골라요.</p>`,
       c:S=>{ const rows=ORDERS[S.ord][1].map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])); return ctl(picks("표 순서 (검색: 198.51.100.5)","ord",["긴 것 위쪽","/24 맨 위","/0 맨 위"],S.ord))+`<p>맨 앞인 <b>${w}번 줄(${rows[w].txt})</b>을 골랐어요. ${rows[w].len===32?"/32가 0번에 있어 바르게 뽑혔어요.":"순서를 바꾸자 넓은 줄이 가로채 버렸어요!"}</p>`; },
       r:`인코더는 불이 켜진 줄 중 가장 작은 번호만 출력해요. 접두어 길이는 몰라요.`,
       scene:S=>{
         const rows=ORDERS[S.ord][1].map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])), good=rows[w].len===32;
         const tb=part("netgear4Tcam","tb",-155,0,{head:"TCAM 줄 순서",rows:rows.map((r,i)=>({txt:`${i}: ${r.txt}`,win:i===w,hit:i!==w&&r.match(IPS[0])}))});
         const enc=part("hub","enc",95,0,{w:98,d:86,h:36,m:"acc",icon:"bolt"});
         const out=part("pack","out",275,0,{w:76,d:50,h:38,m:good?"green":"bad",text:rows[w].hop,fs:14});
         return {B:[tb,enc,out],L:[above(tb,"198.51.100.5 검색",{tone:"mute"}),under(enc,"우선순위 인코더",{tone:"sun"}),above(out,`${w}번: /${rows[w].len}`,{tone:good?"ok":"bad"})],W:[{...link(tb,enc),flow:go2(1.2,"sun",2)},{...link(enc,out),flow:go2(1.2,good?"green":"bad",2),arrow:1}]};
       }},
      {n:"소프트웨어 정렬",k:"직접 해보기",h:"그래서 소프트웨어가 긴 것을 위에 둬요",
       b:`<p>인코더가 맨 앞 줄만 고르므로 <b>소프트웨어</b>가 <b>긴 접두어(/32→/28→/24→/0)</b>를 위에 정렬해 둬요.</p>`,
       c:S=>{ const rows=S.arr.map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])), ok=rows[w].len===32; return ctl(act("sortBest","긴 접두어순 정렬")+act("scramble","순서 뒤섞기",1))+`<p>${ok?"긴 접두어가 위에 놓여 198.51.100.5가 정확히 <b>/32(포트 1)</b>로 가요.":`순서가 섞여 0번 줄인 <b>${rows[w].txt}</b>가 먼저 뽑혀요.`}</p>`; },
       r:`새 경로를 끼워 넣을 때 기존 줄 몇 개를 옮겨 쓰기도 해요.`,
       scene:S=>{
         const rows=S.arr.map(i=>BASE[i]), w=rows.findIndex(r=>r.match(IPS[0])), ok=rows[w].len===32;
         const sw=part("server","sw",-225,0,{w:76,d:64,h:96,m:"acc",icon:"gear"});
         const tb=part("netgear4Tcam","tb",35,0,{head:"정렬된 표",rows:rows.map((r,i)=>({txt:`${i}: ${r.txt}`,win:i===w,hit:i!==w&&r.match(IPS[0])}))});
         const out=part("safe","out",255,0,{w:68,d:58,h:64,m:ok?"green":"bad",icon:ok?"check":"x"});
         return {B:[sw,tb,out],L:[under(sw,"제어 소프트웨어"),above(tb,ok?"/32 → /28 → /24 → /0":"순서 뒤섞임",{tone:ok?"ok":"bad"}),above(out,ok?"정답 /32":`오답 /${rows[w].len}`,{tone:ok?"ok":"bad"})],W:[{...link(sw,tb),flow:go2(1.4,"sun",2),arrow:1},{...link(tb,out),tone:ok?"sun":"bad",arrow:1}]};
       }},
      {n:"1클럭의 뜻",k:"직접 해보기",h:"매 클럭 넣지만 답은 몇 클럭 뒤에",legend:SIM,
       b:`<p>‘1클럭’은 주로 <b>처리량</b>(매 클럭 새 검색)이고, 답은 파이프라인을 지나 <b>보통 몇 클럭 뒤</b>에 나와요.</p>`,
       c:S=>{ const done=Math.max(0,S.clk-S.lat+1); return ctl(range("파이프라인 지연","lat",S.lat,3,5,1,S.lat+"클럭","3클럭","5클럭")+act("tickClk",S.clk>=8?"처음부터 (1클럭)":`클럭 +1 (지금 ${S.clk}클럭)`))+`<p>매 클럭 새 검색을 넣지만 첫 답은 <b>${S.lat}클럭</b>째에 나와요. 지금 나온 답은 <b>${done}개</b>예요.</p>`; },
       r:`파이프라인이 차면 그 뒤부터는 매 클럭 답이 1개씩 쏟아져 나와요.`,
       scene:S=>{
         const stg=seq(S.lat,i=>part("chip","p"+i,-255+i*(510/(S.lat-1)),0,{w:82,d:76,h:28,m:S.clk-i>=1?"sun":"steel",text:S.clk-i>=1?`#${S.clk-i}`:"빔",fs:16}));
         return {B:stg,L:stg.map((b,i)=>(i%2?under:above)(b,PIPE_N[i],{tone:S.clk-i>=1?"sun":"mute"})),W:seq(S.lat-1,i=>({...link(stg[i],stg[i+1]),flow:S.clk>i+1?go2(1.1,"acc",1):null}))};
       }},
      {n:"블록 나누기",k:"직접 해보기",h:"큰 표는 블록으로 나눠 동시에 찾아요",legend:"4,096줄 표를 블록으로 나눴을 때의 상대 전력 어림이에요.",
       b:`<p>표가 크면 매치 라인과 검색선이 길어져 전기와 시간이 많이 들어요. 그래서 <b>여러 블록으로 나눠</b> 동시에 찾거나 필요한 블록만 켜요.</p>`,
       c:S=>{ const [nm,b,pw]=BLOCKS[S.blk]; return ctl(picks("블록 구성","blk",BLOCKS.map(x=>x[0]),S.blk))+`<p><b>${nm}</b>: 상대 전력 약 <b>${pw}%</b>. ${b===1?"4,096줄 전체를 한꺼번에 움직여 전기가 가장 많이 들어요.":b===4?"4개 블록(각 1,024줄)이 짧아져 빠르고 전기도 줄어요.":"앞 비트로 필요한 블록 1개만 켜면 전기를 크게 아껴요."}</p>`; },
       scene:S=>{
         const [,b]=BLOCKS[S.blk];
         const blks=b===1?[part("netgear4Tcam","b0",-90,0,{w:176,d:86,h:136,head:"4,096줄 통째",m:"bad",rows:[{txt:"0~1023",hit:1},{txt:"1024~2047",hit:1},{txt:"2048~3071",win:1},{txt:"3072~4095",hit:1}]})]:
           seq(4,i=>part("netgear4Tcam","b"+i,-180+(i%2)*160,(Math.floor(i/2)-.5)*145,{w:118,d:62,h:74,head:`블록 ${i+1}`,m:b===8&&i!==2?"off":"navy",rows:[{txt:b===8&&i!==2?"꺼짐":"비교 중",win:i===2,off:b===8&&i!==2}]}));
         const mg=part("hub","mg",235,0,{w:92,d:82,h:34,m:"green",icon:"check"});
         return {B:[...blks,mg],L:[above(mg,"블록 결과 합치기",{tone:"ok"}),{id:"info",x:-100,y:-150,z:85,dy:-26,text:BLOCKS[S.blk][0],tone:"sun"}],W:blks.map((x,i)=>({...link(x,mg,{at:115}),flow:b!==8||i===2?go2(1.3,i===2||b===1?"green":"sun",1):null}))};
       }},
      {n:"해시와 견주기",k:"개념",h:"해시는 정확 일치, TCAM은 와일드카드",
       b:`<table class="calc"><tr><th></th><th>해시 표</th><th>TCAM</th></tr><tr><td><b>정확 일치</b></td><td>싸고 빨라요</td><td>가능하지만 비싸요</td></tr><tr><td><b>와일드카드(X)</b></td><td>길이마다 따로 찾아야 해요</td><td><b>한 번에 찾아요</b></td></tr><tr><td><b>순서 우선순위</b></td><td>직접 처리해야 해요</td><td><b>인코더가 골라요</b></td></tr><tr><td><b>전력·면적</b></td><td>작아요</td><td>커요</td></tr></table><p>그래서 실제 장비는 보통 MAC·정확 흐름은 해시 표로, 접두어·ACL은 TCAM이나 나무로 <b>섞어 써요</b>.</p>`,
       scene:()=>{
         const inH=part("hub","in",-240,0,{m:"acc",icon:"split"});
         const hs=part("db","hs",140,-105,{m:"acc",text:"해시",fs:18});
         const tc=part("netgear4Tcam","tc",140,105,{w:152,d:74,h:108,head:"TCAM",rows:[{txt:"접두어 /24",hit:1},{txt:"ACL 차단",win:1}]});
         return {B:[inH,hs,tc],L:[under(inH,"패킷 분류"),above(hs,"MAC · 정확 일치",{tone:"ok"}),under(tc,"접두어 · ACL (X 가능)",{tone:"sun"})],W:[{...link(inH,hs,{at:-50}),flow:go2(1.4,"acc",2)},{...link(inH,tc,{at:-50}),flow:go2(1.4,"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 4장 레슨 4: ACLTABLE ═════════ */
const ACLTABLE=(()=>{
  const PKTS=[
    {nm:"192.0.2.10 → :443",src:"192.0.2.10",port:443,rule:0,act:"허용",why:"1번 줄(웹 443 허용)에 맞았어요."},
    {nm:"192.0.2.10 → :22", src:"192.0.2.10",port:22, rule:1,act:"허용",why:"2번 줄(사내 SSH 22 허용)에 맞았어요."},
    {nm:"203.0.113.5 → :22",src:"203.0.113.5",port:22,rule:2,act:"거부",why:"1·2번에 안 맞아 3번 줄(나머지 거부)에 걸렸어요."}
  ];
  const SHAD=[
    {txt:"0: 198.51.100.0/24 허용",dead:0,why:"맨 위 규칙이라 대역 패킷이 바로 맞아요."},
    {txt:"1: 192.0.2.0/24 :80 허용",dead:0,why:"다른 대역이라 0번에 안 걸리고 잘 닿아요."},
    {txt:"2: 198.51.100.7 거부",   dead:1,why:"0번 줄(198.51.100.0/24)이 이미 다 가져가서 <b>한 번도 실행되지 않아요!</b>"},
    {txt:"3: 모든 패킷 거부",      dead:0,why:"위에 안 맞은 나머지 패킷을 마지막에 막아요."}
  ];
  // 포트 범위를 정확한 2의 거듭제곱 TCAM 접두어 블록으로 쪼개기
  const rangeSplit=(lo,hi)=>{ const out=[]; let a=lo; while(a<=hi){ let sz=1; while((a&(sz*2-1))===0&&a+sz*2-1<=hi) sz*=2; out.push([a,a+sz-1]); a+=sz; } return out; };
  const RANGES=[[":443",443,443],["1024~2047",1024,2047],["1000~1023",1000,1023],["1000~2000",1000,2000],["1024~65535",1024,65535]];
  const AUDITS=[
    {nm:"관리 포트 22 전체 개방",ok:0,txt:"0.0.0.0/0 → :22 허용",why:"누구나 관리 포트에 닿을 수 있어요. 꼭 필요한 관리 대역만 열어 둬야 안전해요."},
    {nm:"웹 443만 열고 나머지 거부",ok:1,txt:"*:443 허용 → 나머지 거부",why:"필요한 서비스만 허용하고 나머지를 막는 안전한 기본 구성이에요."},
    {nm:"차단 규칙이 허용 아래에 있음",ok:0,txt:"/24 허용 → .50 거부",why:"위쪽 허용 규칙이 먼저 맞아 차단 규칙이 가려졌어요. 차단 규칙을 위로 올려야 해요."}
  ];
  return {
    id:"acl",title:"ACL: 차단 규칙 표",sub:"패킷을 통과시킬지 막을지, 위에서부터 규칙 표로 따져 봐요.",
    legend:EX,key:"ACL 접근 제어 목록 허용 거부 순서 가려짐 포트 범위 기본 거부 덮어쓰기 방화벽",
    init:()=>({step:0,pkt:0,swap:0,sh:2,rg:3,defp:0,blkSet:0,aud:0}),
    enter:S=>{ if(S.step===6) S.blkSet=0; },
    acts:{ toggleBlk:S=>{ S.blkSet=S.blkSet?0:1; } },
    goals:[["ACL 규칙의 네 칸",0],["패킷과 규칙 대조하기",1],["위에서 먼저 맞는 순서",2],["가려진 규칙 찾기",3],["포트 범위의 TCAM 줄 수",4],["어디에도 안 맞을 때 기본 행동",5],["회로가 아니라 표에 쓰기",6],["막는 쪽 규칙 점검",7]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["규칙 칸","출발·도착·포트·행동",0]];
      if(s===1){ const p=PKTS[S.pkt]; return [["맞은 줄",`${p.rule+1}번 줄`,0],["판정",p.act,1]]; }
      if(s===2) return [["192.0.2.50 결과",S.swap?"허용 (차단 실패!)":"거부 (차단됨)",1]];
      if(s===3) return [["선택 줄",S.sh+"번 줄",0],["실행 가능?",SHAD[S.sh].dead?"가려져서 0번!":"실행돼요",1]];
      if(s===4){ const [,lo,hi]=RANGES[S.rg], sp=rangeSplit(lo,hi); return [["포트 범위",`${lo}~${hi}`,0],["필요한 TCAM 줄",sp.length+"줄",1]]; }
      if(s===5) return [["기본 행동",S.defp?"기본 허용":"기본 거부",1],["포트 8080",S.defp?"통과":"차단",1]];
      if(s===6) return [["TCAM 회로","고정",0],["203.0.113.40",S.blkSet?"표에 차단 규칙 있음":"차단 규칙 없음",1]];
      return [["점검 결과",AUDITS[S.aud].ok?"안전해요":"고쳐야 해요",1]];
    },
    steps:[
      {n:"규칙 한 줄",k:"개념",h:"출발·도착·포트·행동을 한 줄에 적어요",
       b:`<p><b>ACL</b>(접근 제어 목록)은 건물 경비실의 출입 명부예요. 규칙 한 줄에 <b>출발 주소·도착 주소·포트·행동(허용/거부)</b>을 적어요.</p><p>하드웨어 장비는 이 표를 보통 TCAM에 넣어 패킷 속도를 떨어뜨리지 않고 걸러요.</p>`,
       r:`출발·도착 주소와 포트 번호를 함께 보니, 라우팅 표보다 한 줄의 폭이 더 넓은 TCAM을 써요.`,
       scene:()=>{
         const pk=part("pack","pk",-250,0,{w:72,d:48,h:36,m:"sun",text:"패킷",fs:14});
         const sf=part("safe","sf",-25,0,{w:84,d:70,h:84,m:"acc",icon:"shield"});
         const ok=part("server","ok",225,-95,{w:72,d:62,h:86,m:"green",icon:"check"});
         const no=part("breaker","no",225,105,{w:68,d:40,h:84,open:1});
         return {B:[pk,sf,ok,no],L:[under(pk,"출발·도착·포트"),above(sf,"ACL 규칙 검사",{tone:"sun"}),above(ok,"허용 (통과)",{tone:"ok"}),under(no,"거부 (버림)",{tone:"bad"})],W:[{...link(pk,sf),flow:go2(1.2,"sun",2)},{...link(sf,ok,{at:95}),flow:go2(1.3,"green",2)},{...link(sf,no,{at:95}),tone:"cut"}]};
       }},
      {n:"규칙 대조",k:"직접 해보기",h:"조건이 모두 맞아야 그 줄이 선택돼요",
       b:`<p>세 줄짜리 ACL이 켜져 있어요. 패킷을 골라 어느 줄에 걸리는지 보세요.</p>`,
       c:S=>{ const p=PKTS[S.pkt]; return ctl(picks("들어온 패킷","pkt",PKTS.map(x=>x.nm),S.pkt))+`<p><b>${p.act}</b>: ${p.why}</p>`; },
       scene:S=>{
         const p=PKTS[S.pkt], pass=p.act==="허용";
         const pk=part("pack","pk",-245,0,{w:74,d:48,h:36,m:"sun",text:`:${p.port}`,fs:16});
         const tb=part("netgear4Tcam","tb",0,0,{head:"ACL 표",rows:[{txt:"1: *:443 허용",win:p.rule===0},{txt:"2: 192.0.2/24:22 허용",win:p.rule===1},{txt:"3: 모두 거부",win:p.rule===2,bad:p.rule===2}]});
         const out=part("safe","out",245,0,{w:72,d:60,h:68,m:pass?"green":"bad",icon:pass?"check":"x"});
         return {B:[pk,tb,out],L:[under(pk,p.src),above(tb,`${p.rule+1}번 줄 일치`,{tone:pass?"ok":"bad"}),above(out,p.act,{tone:pass?"ok":"bad"})],W:[{...link(pk,tb),flow:go2(1.2,"sun",2)},{...link(tb,out),tone:pass?"sun":"cut",flow:pass?go2(1.2,"green",2):null}]};
       }},
      {n:"순서가 승부",k:"직접 해보기",h:"위에서 먼저 맞는 줄이 이겨요",
       b:`<p>ACL도 TCAM 우선순위 인코더를 쓰므로 <b>위에서 먼저 맞는 줄</b>이 이겨요. <b>192.0.2.50</b>을 막으려는데 두 줄의 순서를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("규칙 순서","swap",["1: .50 거부 → 2: /24 허용","1: /24 허용 → 2: .50 거부"],S.swap))+`<p>${S.swap?"1번 줄(/24 허용)에 <b>먼저 맞아 통과</b>해 버려요! 2번 차단 규칙은 빛을 못 봐요.":"구체적인 차단 규칙이 위에 있어서 192.0.2.50만 막고 나머지 /24는 잘 통과해요."}</p>`,
       scene:S=>{
         const rows=S.swap?[{txt:"1: 192.0.2/24 허용",win:1},{txt:"2: 192.0.2.50 거부",hit:1,off:1}]:[{txt:"1: 192.0.2.50 거부",win:1,bad:1},{txt:"2: 192.0.2/24 허용",hit:1}];
         const pk=part("pack","pk",-245,0,{w:78,d:48,h:36,m:"sun",text:".50",fs:16});
         const tb=part("netgear4Tcam","tb",0,0,{head:"ACL 순서",rows});
         const br=part("breaker","br",240,0,{open:S.swap?0:1});
         return {B:[pk,tb,br],L:[under(pk,"192.0.2.50"),above(tb,"1번 줄이 우선",{tone:"sun"}),above(br,S.swap?"통과 (차단 실패)":"차단 성공",{tone:S.swap?"bad":"ok"})],W:[{...link(pk,tb),flow:go2(1.2,"sun",2)},{...link(tb,br),tone:S.swap?"bad":"cut",flow:S.swap?go2(1.2,"bad",2):null}]};
       }},
      {n:"가려진 규칙",k:"직접 해보기",h:"넓은 규칙이 아래 규칙을 가려 버려요",
       b:`<p>위쪽의 넓은 규칙이 아래 규칙을 <b>가려 버리는</b> 실수가 생겨요. 각 줄을 눌러 확인해 보세요.</p>`,
       c:S=>ctl(picks("검사할 규칙","sh",["0번","1번","2번","3번"],S.sh))+`<p>${SHAD[S.sh].why}</p>`,
       r:`규칙 가려짐(shadowing)은 관리 도구가 배포 전에 미리 찾아 경고를 띄워 줘요.`,
       scene:S=>{
         const tb=part("netgear4Tcam","tb",-70,0,{w:196,d:82,h:142,head:"ACL 4줄",rows:SHAD.map((r,i)=>({txt:r.txt,win:i===S.sh&&!r.dead,bad:i===S.sh&&r.dead,off:r.dead&&i!==S.sh}))});
         const st=part("safe","st",215,0,{w:76,d:64,h:74,m:SHAD[S.sh].dead?"bad":"green",icon:SHAD[S.sh].dead?"x":"check"});
         return {B:[tb,st],L:[under(tb,"위에서 아래로 검사"),above(st,SHAD[S.sh].dead?"가려진 규칙!":"도달 가능",{tone:SHAD[S.sh].dead?"bad":"ok"})],W:[{...link(tb,st),tone:SHAD[S.sh].dead?"cut":"sun",arrow:1}]};
       }},
      {n:"포트 범위 쪼개기",k:"직접 해보기",h:"포트 범위는 여러 줄로 나눠 담아요",legend:SIM,
       b:`<p>주소 접두어는 1줄이지만, <b>포트 범위</b>는 2의 거듭제곱 경계에 안 맞아 <b>여러 TCAM 줄</b>로 쪼개요.</p>`,
       c:S=>{ const [,lo,hi]=RANGES[S.rg], sp=rangeSplit(lo,hi); return ctl(picks("포트 범위","rg",RANGES.map(r=>r[0]),S.rg))+`<p>${lo}~${hi}는 비트 묶음 <b>${sp.length}줄</b>로 나뉘어요. (${sp.slice(0,2).map(a=>a[0]===a[1]?a[0]:`${a[0]}~${a[1]}`).join(", ")}${sp.length>2?" …":""})</p>`; },
       r:`범위를 많이 쓰면 TCAM 칸이 금방 차서 일부 칩은 범위 비교기를 따로 둬요.`,
       scene:S=>{
         const [,lo,hi]=RANGES[S.rg], sp=rangeSplit(lo,hi);
         const dc=part("doc","dc",-235,0,{w:58,d:24,h:70,m:"sun"});
         const tb=part("netgear4Tcam","tb",0,0,{head:`TCAM ${sp.length}줄`,rows:sp.slice(0,5).map((a,i)=>({txt:`${i+1}: ${a[0]===a[1]?a[0]:a[0]+"~"+a[1]}`,hit:1}))});
         const br=part("bar","br",235,0,{w:64,d:58,h:18+sp.length*18,m:sp.length>4?"bad":sp.length>1?"sun":"green",grow:1});
         return {B:[dc,tb,br],L:[above(dc,`${lo}~${hi}`,{tone:"sun"}),under(tb,"2의 거듭제곱 블록"),above(br,`${sp.length}줄 소모`,{tone:sp.length>4?"bad":"sun"})],W:[{...link(dc,tb),arrow:1},{...link(tb,br),tone:"mute"}],V:[[235,0,180]]};
       }},
      {n:"기본 행동",k:"직접 해보기",h:"어디에도 안 맞으면 마지막 규칙이 맡아요",
       b:`<p>규칙 1·2번에 모두 안 맞은 패킷(예: 포트 8080)은 맨 아래 <b>기본 규칙(모두 X)</b>에 걸려요. 기본을 막을까요, 열까요?</p>`,
       c:S=>ctl(picks("맨 아래 기본 행동","defp",["기본 거부 (필요한 것만 열기)","기본 허용 (막을 것만 적기)"],S.defp))+`<p>${S.defp?"목록에 없는 포트 8080이 <b>그대로 통과</b>해요. 미처 못 적은 위험한 포트도 열려 버려요.":"목록에 없는 포트 8080을 <b>자동으로 막아요</b>. 대부분의 장비 ACL은 끝에 ‘모두 거부’가 붙어요."}</p>`,
       scene:S=>{
         const pk=part("pack","pk",-245,0,{w:72,d:48,h:36,m:"sun",text:":8080",fs:15});
         const tb=part("netgear4Tcam","tb",0,0,{head:"끝에 기본 줄",rows:[{txt:"1: :443 허용",off:1},{txt:"2: :53 허용",off:1},{txt:S.defp?"3: X 모두 허용":"3: X 모두 거부",win:1,bad:!S.defp}]});
         const out=part("safe","out",245,0,{w:72,d:60,h:68,m:S.defp?"sun":"green",icon:S.defp?"globe":"lock"});
         return {B:[pk,tb,out],L:[under(pk,"목록 밖 :8080"),above(tb,S.defp?"기본 허용":"기본 거부",{tone:S.defp?"bad":"ok"}),under(out,S.defp?"열려 있음":"안전하게 차단")],W:[{...link(pk,tb),flow:go2(1.2,"sun",2)},{...link(tb,out),tone:S.defp?"sun":"cut",flow:S.defp?go2(1.2,"bad",2):null}]};
       }},
      {n:"회로가 아닌 표",k:"직접 해보기",h:"차단 명령은 표 한 줄을 덮어쓰는 일이에요",
       b:`<p>“203.0.113.40을 막아 줘”라고 해도 새 회로를 만들지 않아요. <b>고정된 TCAM 회로의 표 한 줄</b>에 값을 써 넣어요.</p>`,
       c:S=>ctl(act("toggleBlk",S.blkSet?"차단 규칙 지우기":"203.0.113.40 차단 쓰기"))+`<p>${S.blkSet?"0번 줄에 <b>203.0.113.40 거부</b>를 썼어요. 회로는 그대로인데 바로 하드웨어 속도로 막혀요.":"아직 표가 비어 통과해요. 버튼을 눌러 표 한 줄을 써 보세요."}</p>`,
       r:`제어 소프트웨어가 표만 덮어쓰면 데이터 평면 칩이 곧바로 집행해요.`,
       scene:S=>{
         const adm=part("laptop","adm",-245,-105,{w:94,d:70,h:72,ui:S.blkSet?"lock":"web"});
         const pk=part("pack","pk",-245,105,{w:76,d:48,h:36,m:S.blkSet?"bad":"sun",text:".40",fs:16});
         const tb=part("netgear4Tcam","tb",20,0,{head:"고정 TCAM 회로",rows:[{txt:S.blkSet?"0: 203.0.113.40 거부":"0: (빈 칸)",win:S.blkSet,bad:S.blkSet,off:!S.blkSet},{txt:"1: 나머지 허용",win:!S.blkSet}]});
         const srv=part("server","srv",250,0,{w:76,d:64,h:96,m:"acc",st:S.blkSet?"ok":"busy"});
         return {B:[adm,pk,tb,srv],L:[above(adm,"관리자 명령",{tone:"sun"}),under(pk,"203.0.113.40"),above(tb,S.blkSet?"0번 줄에 값 쓰기 완료":"회로는 늘 고정",{tone:S.blkSet?"ok":"mute"}),under(srv,S.blkSet?"차단돼 안전":"패킷 도달")],W:[{...link(adm,tb,{at:-100}),flow:S.blkSet?go2(1.3,"sun",1):null,arrow:1},{...link(pk,tb,{at:-100}),flow:go2(1.2,S.blkSet?"bad":"sun",2)},{...link(tb,srv),tone:S.blkSet?"cut":"road",flow:S.blkSet?null:go2(1.2,"sun",2)}]};
       }},
      {n:"규칙 점검",k:"직접 해보기",h:"막는 쪽에서 규칙을 점검해요",
       b:`<p>잘못 짠 규칙 한 줄이 문을 열어 버릴 수 있어요. 세 가지 설정을 눌러 안전한지 살펴보세요.</p>`,
       c:S=>{ const a=AUDITS[S.aud]; return ctl(picks("규칙 사례","aud",AUDITS.map(x=>x.nm),S.aud))+`<p><b>${a.ok?"안전한 구성":"주의 필요"}</b>: ${a.why}</p>`; },
       r:`방화벽이 바깥에서 어떤 흐름을 거르는지는 <b>인터넷(net)</b> 앱의 ‘문지기’에서도 이어져요.`,
       scene:S=>{
         const a=AUDITS[S.aud];
         const tb=part("netgear4Tcam","tb",-150,0,{head:"점검 대상",rows:[{txt:a.txt,win:a.ok,bad:!a.ok}]});
         const sf=part("safe","sf",60,0,{w:80,d:68,h:80,m:a.ok?"green":"bad",icon:a.ok?"shield":"x"});
         const srv=part("server","srv",255,0,{w:76,d:64,h:96,m:"acc",st:a.ok?"ok":"bad"});
         return {B:[tb,sf,srv],L:[under(tb,a.nm),above(sf,a.ok?"안전":"수정 필요",{tone:a.ok?"ok":"bad"}),under(srv,"내부 서버")],W:[{...link(tb,sf),arrow:1},{...link(sf,srv),tone:a.ok?"road":"cut"}]};
       }}
    ]
  };
})();

/* ═════════ 4장 레슨 5: BUFFER ═════════ */
const BUFFER=(()=>{
  const PORTS=[2,4,8,16];
  // 입력 FIFO 크로스바 모의실험 (균일 무작위 목적지, 1500박자) -> N 커지면 ~58.6% 수렴
  const holSim=memo(N=>{
    const r=rng(17+N*3), head=seq(N,()=>Math.floor(r()*N)); let sent=0, T=1500;
    for(let t=0;t<T;t++){
      const want=seq(N,()=>[]);
      for(let i=0;i<N;i++) want[head[i]].push(i);
      for(let o=0;o<N;o++){
        if(!want[o].length) continue;
        const pick=want[o][Math.floor(r()*want[o].length)];
        sent++; head[pick]=Math.floor(r()*N);
      }
    }
    return sent/(T*N);
  });
  const BUF_MB=[1,4,16,64,128], SPD_G=[0.1,1,10], SPD_N=["100Mbps","1Gbps","10Gbps"];
  const delayMs=S=>(BUF_MB[S.bm]*8*1000)/(SPD_G[S.sp]*1000); // MB*8Mbits / (Gbps*1000 Mbps) * 1000ms = MB*8/Gbps ms
  return {
    id:"buffer-hol",title:"버퍼와 줄 앞 막힘",sub:"잠깐 담아 두는 버퍼와, 맨 앞 하나가 뒤를 다 막는 현상을 살펴봐요.",
    legend:SIM,key:"버퍼 입력 큐 HOL 줄 앞 막힘 처리량 VOQ 가상 출력 줄 공유 버퍼 버퍼블로트 지연",
    init:()=>({step:0,inG:20,holT:0,pn:2,voq:0,sh:0,burst:5,bm:2,sp:1}),
    enter:S=>{ if(S.step===1) S.holT=0; },
    acts:{ holStep:S=>{ S.holT=(S.holT+1)%3; }, holReset:S=>{ S.holT=0; } },
    goals:[["버퍼가 필요한 순간",0],["줄 앞 막힘(HOL)",1],["포트 수와 처리량 손실",2],["가상 출력 줄(VOQ)",3],["공유 버퍼와 분할 버퍼",4],["버퍼 크기와 지연 계산",5],["버퍼의 진짜 역할",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const over=Math.max(0,S.inG-10); return [["들어오는 속도",S.inG+"Gbps",0],["출구 속도","10Gbps",0],["버퍼에 쌓임",over?`초당 ${over}Gbps`:"안 쌓여요",over?1:0]]; }
      if(s===1) return [["출구 A","혼잡 (2개 다툼)",0],["출구 B",S.holT===1?"비어 있는데 놀아요!":"대기 중",1]];
      if(s===2){ const p=holSim(PORTS[S.pn]); return [["포트 수",PORTS[S.pn]+"×"+PORTS[S.pn],0],["최대 처리량",pct(p),1]]; }
      if(s===3) return [["줄 구조",S.voq?"VOQ (출구별)":"입력 FIFO 1줄",1],["이번 박자 전송",S.voq?"2개 (A·B 동시)":"1개 (B는 놂)",1]];
      if(s===4){ const cap=S.sh?8:2, drop=Math.max(0,S.burst-cap); return [["포트 1 쓸 수 있는 칸",cap+"칸",0],["버린 패킷",drop+"개",drop?1:0]]; }
      if(s===5) return [["버퍼",BUF_MB[S.bm]+"MB",0],["링크 속도",SPD_N[S.sp],0],["꽉 찼을 때 지연",ms(delayMs(S)),1]];
      return [["버퍼의 역할","순간 몰림 흡수",0]];
    },
    steps:[
      {n:"버퍼가 필요할 때",k:"직접 해보기",h:"들어오는 속도가 더 빠르면 잠깐 쌓아요",legend:EX,
       b:`<p>두 입구에서 패킷이 한꺼번에 들어와 출구(<b>10Gbps</b>)보다 빠르면 바로 못 내보내요. 이때 잠깐 담아 두는 메모리가 <b>버퍼</b>예요.</p>`,
       c:S=>{ const over=Math.max(0,S.inG-10); return ctl(range("순간 들어오는 속도","inG",S.inG,10,30,5,S.inG+"Gbps","10G","30G"))+`<p>${over?`초당 <b>${over}Gbps</b>만큼 남아서 버퍼에 쌓여요. 잠깐 몰렸다 잦아들면 버퍼가 비워져요.`:"출구 속도와 같아서 버퍼에 쌓이지 않고 곧바로 나가요."}</p>`; },
       scene:S=>{
         const fill=Math.min(6,Math.round((S.inG-10)/4));
         const in1=part("hub","in1",-250,0,{w:86,d:76,h:32,m:"acc",icon:"split"});
         const q=part("netgear4Queue","q0",0,0,{cap:6,items:seq(fill,()=>"sun")});
         const out=part("server","out",250,0,{w:74,d:62,h:90,m:"green",st:fill>3?"busy":"ok"});
         return {B:[in1,q,out],L:[under(in1,`입구 ${S.inG}G`),above(q,fill?`버퍼 ${fill}/6칸 채워짐`:"버퍼 비어 있음",{tone:fill>3?"bad":fill?"sun":"ok"}),under(out,"출구 10G")],W:[{...link(in1,q),flow:go2(1.8-fill*.18,"sun",Math.max(1,1+Math.floor(fill/2)))},{...link(q,out),flow:go2(1.4,"green",2)}]};
       }},
      {n:"줄 앞 막힘",k:"직접 해보기",h:"맨 앞이 막히면 뒤도 못 나가요",legend:EX,
       b:`<p>입구 1의 맨 앞은 <b>출구 A행</b>, 그 바로 뒤는 <b>출구 B행</b>이에요. 입구 2의 맨 앞도 출구 A행이라 둘이 부딪쳤어요.</p>`,
       c:S=>ctl(act("holStep",["1박자 보내기","다음 박자","처음으로"][S.holT]))+`<p>${["입구 1·2 모두 맨 앞이 출구 A행이에요. 버튼을 눌러 한 박자를 보내 보세요.","입구 2가 출구 A로 갔어요. 입구 1의 앞 패킷이 기다리는 동안, <b>뒤의 B행 패킷까지 갇혀</b> 빈 출구 B가 놀아요!","다음 박자에 입구 1의 A행이 빠지고 나서야 뒤의 B행이 앞으로 나와요."][S.holT]}</p>`,
       r:`이렇게 맨 앞 하나가 뒤의 다른 출구 패킷까지 막는 현상을 줄 앞 막힘(HOL, Head-of-Line blocking)이라고 해요.`,
       scene:S=>{
         const q1Items=S.holT<2?["acc","sun"]:["sun"], q2Items=S.holT===0?["acc","acc"]:["acc"];
         const blk=S.holT===1?1:0;
         const q1=part("netgear4Queue","q1",-185,-95,{w:156,d:50,h:38,cap:4,items:q1Items,blocked:blk});
         const q2=part("netgear4Queue","q2",-185,95,{w:156,d:50,h:38,cap:4,items:q2Items});
         const sw=part("hub","sw",35,0,{w:90,d:80,h:34,m:"navy",icon:"split"});
         const oA=part("server","oA",245,-95,{w:68,d:58,h:82,m:"acc",st:S.holT===1?"busy":"ok"});
         const oB=part("server","oB",245,95,{w:68,d:58,h:82,m:"sun",st:S.holT===1?"off":"ok"});
         return {B:[q1,q2,sw,oA,oB],L:[above(q1,blk?"앞(A)에 막힌 B!":"입구 1 (앞 A, 뒤 B)",{tone:blk?"bad":"mute"}),under(q2,"입구 2 (앞 A)"),above(oA,"출구 A",{tone:"sun"}),under(oB,blk?"출구 B 놂!":"출구 B",{tone:blk?"bad":"mute"})],W:[{...link(q1,sw,{at:-65}),tone:blk?"cut":"road"},{...link(q2,sw,{at:-65}),flow:S.holT===1?go2(1,"acc",2):null},{...link(sw,oA,{at:140}),flow:S.holT>=1?go2(1,"acc",2):null},{...link(sw,oB,{at:140}),tone:blk?"cut":"road"}]};
       }},
      {n:"처리량 손실",k:"직접 해보기",h:"줄 앞 막힘이 처리량을 깎아 먹어요",
       b:`<p>입력에 줄이 하나뿐인 스위치에 무작위 패킷을 1,500박자 보냈어요. 포트 수별 <b>최대 처리량</b>을 보세요.</p>`,
       c:S=>{ const N=PORTS[S.pn], p=holSim(N); return ctl(picks("포트 수","pn",PORTS.map(n=>`${n}×${n}`),S.pn))+`<p>${N}×${N} 스위치 처리량은 약 <b>${pct(p)}</b>예요. 출구 ${Math.round((1-p)*100)}%가 놀아요.</p>`; },
       r:`포트가 늘면 입력 FIFO 최대 처리량은 약 58.6%(2 − √2)로 떨어져요.`,
       scene:S=>{
         const vals=PORTS.map(n=>holSim(n)*100);
         const B=chart(vals,{sp:115,w:72,d:68,unit:1.9,id:"hl",tone:i=>i===S.pn?"sun":"bad"});
         return {B,L:B.map((b,i)=>above(b,`${PORTS[i]}×${PORTS[i]} · ${Math.round(vals[i])}%`,{tone:i===S.pn?"sun":"mute"})),V:[[0,0,185]]};
       }},
      {n:"가상 출력 줄",k:"직접 해보기",h:"출구마다 줄을 따로 세워요",legend:EX,
       b:`<p>해결책은 간단해요. 입력 버퍼 안에 <b>출구마다 줄을 따로</b> 세우는 거예요. 이걸 <b>가상 출력 줄(VOQ)</b>이라고 해요.</p>`,
       c:S=>ctl(picks("입력 버퍼 방식","voq",["한 줄 (FIFO)","출구별 줄 (VOQ)"],S.voq))+`<p>${S.voq?"A행 줄이 기다려도 <b>B행 줄의 패킷이 바로 출구 B로</b> 나가요! 줄 앞 막힘이 사라져 처리량이 크게 올라요.":"한 줄에 섞여 있어 A행 패킷이 막히면 뒤의 B행까지 함께 멈춰요."}</p>`,
       r:`실제 고속 라우터와 스위치 라인카드는 보통 VOQ를 써서 입력 쪽 줄 앞 막힘을 없애요.`,
       scene:S=>{
         const sw=part("hub","sw",45,0,{w:90,d:80,h:34,m:"acc",icon:"split"});
         const oA=part("server","oA",245,-95,{w:68,d:58,h:82,m:"acc",st:"ok"});
         const oB=part("server","oB",245,95,{w:68,d:58,h:82,m:"sun",st:S.voq?"ok":"off"});
         if(!S.voq){
           const q=part("netgear4Queue","q0",-185,0,{w:168,d:54,h:40,cap:4,items:["acc","sun","acc"],blocked:1});
           return {B:[q,sw,oA,oB],L:[above(q,"한 줄: B가 갇힘",{tone:"bad"}),above(oA,"출구 A"),under(oB,"출구 B 놂",{tone:"bad"})],W:[{...link(q,sw),tone:"cut"},{...link(sw,oA,{at:145}),flow:go2(1.2,"acc",1)},{...link(sw,oB,{at:145}),tone:"cut"}]};
         }
         const qA=part("netgear4Queue","qA",-185,-95,{w:156,d:48,h:36,cap:4,items:["acc","acc"]});
         const qB=part("netgear4Queue","qB",-185,95,{w:156,d:48,h:36,cap:4,items:["sun"]});
         return {B:[qA,qB,sw,oA,oB],L:[above(qA,"VOQ: A행 줄",{tone:"mute"}),under(qB,"VOQ: B행 줄 (통과!)",{tone:"ok"}),above(oA,"출구 A",{tone:"ok"}),under(oB,"출구 B 작동!",{tone:"ok"})],W:[{...link(qA,sw,{at:-60}),flow:go2(1.3,"acc",1)},{...link(qB,sw,{at:-60}),flow:go2(1.1,"sun",2)},{...link(sw,oA,{at:145}),flow:go2(1.3,"acc",1)},{...link(sw,oB,{at:145}),flow:go2(1.1,"sun",2)}]};
       }},
      {n:"공유 vs 분할",k:"직접 해보기",h:"버퍼를 같이 쓸까요, 나눠 쓸까요?",legend:EX,
       b:`<p>전체 버퍼 <b>8칸</b>을 4포트에 고정할 때와 공유할 때, 포트 1에 몰리는 패킷을 견줘 보세요.</p>`,
       c:S=>{ const cap=S.sh?8:2, drop=Math.max(0,S.burst-cap); return ctl(picks("버퍼 방식","sh",["포트별 고정(2칸)","공유(8칸)"],S.sh)+range("포트 1 몰림","burst",S.burst,1,8,1,S.burst+"개","1개","8개"))+`<p>${drop?`${cap}칸을 넘어 <b>${drop}개</b>를 버렸어요. 남는 칸을 못 빌려요.`:S.sh?`공용 칸을 빌려 <b>${S.burst}개 모두</b> 담았어요.`:`2칸 안에 무사히 담았어요.`}</p>`; },
       r:`공유 버퍼는 한 포트가 독차지하지 않게 보통 포트별 상한을 함께 둬요.`,
       scene:S=>{
         const cap=S.sh?8:2, kept=Math.min(cap,S.burst), drop=S.burst-kept;
         if(!S.sh){
           const qs=seq(4,i=>part("netgear4Queue","p"+i,-145+(i%2)*250,(Math.floor(i/2)-.5)*140,{w:150,d:48,h:36,cap:2,items:i===0?seq(kept,()=>"sun"):[],blocked:i===0&&drop>0?1:0}));
           return {B:qs,L:[above(qs[0],drop?`포트 1: ${drop}개 버림`:"포트 1: 2칸",{tone:drop?"bad":"ok"}),under(qs[1],"포트 2 (비어 있음)"),under(qs[2],"포트 3 (비어 있음)"),above(qs[3],"포트 4 (비어 있음)")],V:[[-220,-150,0],[220,150,0]]};
         }
         const pool=part("pad","pl",0,20,{w:280,d:150,h:12,m:"sun",text:"공유 버퍼 8칸",fs:14});
         const q=part("netgear4Queue","shq",0,15,{z:12,w:230,d:58,h:42,cap:8,items:seq(kept,()=>"sun")});
         return {B:[pool,q],L:[above(q,`포트 1이 ${kept}/8칸 사용 (버림 0)`,{tone:"ok"}),under(pool,"비어 있는 포트 몫을 빌려 써요")]};
       }},
      {n:"버퍼와 지연",k:"직접 해보기",h:"버퍼가 클수록 줄 서는 시간이 길어져요",legend:"지연 = 버퍼 크기(비트) ÷ 링크 속도로 계산했어요.",
       b:`<p>버퍼가 꽉 차면 맨 뒤 패킷은 앞줄이 다 나갈 때까지 기다려요.</p>`,
       c:S=>{ const d=delayMs(S); return ctl(range("버퍼 크기","bm",S.bm,0,4,1,BUF_MB[S.bm]+"MB","1MB","128MB")+picks("출구 속도","sp",SPD_N,S.sp))+`<p>지연 <b>${ms(d)}</b>. ${d>100?"통화·게임이 끊길 정도예요!":d>30?"실시간 서비스가 답답해져요.":"반응이 아주 빨라요."}</p>`; },
       r:`큰 버퍼가 늘 차서 지연만 커지는 현상을 버퍼블로트라고 해요.`,
       scene:S=>{
         const d=delayMs(S), bad=d>100, q=part("netgear4Queue","q0",-170,0,{w:120+S.bm*24,d:56,h:42,cap:6,items:seq(6,()=>bad?"bad":"sun")});
         const ck=part("clock","ck",40,0,{t:Math.min(.98,d/1200),st:bad?"bad":"ok"});
         const br=part("bar","br",225,0,{w:68,d:60,h:Math.min(185,Math.max(12,Math.log10(d+1)*52)),m:bad?"bad":d>30?"sun":"green",grow:1});
         return {B:[q,ck,br],L:[under(q,`버퍼 ${BUF_MB[S.bm]}MB`),above(ck,ms(d),{tone:bad?"bad":"sun"}),above(br,bad?"버퍼블로트 주의":"쾌적",{tone:bad?"bad":"ok"})],W:[{...link(q,ck),flow:go2(1.4,bad?"bad":"sun",2)}],V:[[225,0,200]]};
       }},
      {n:"버퍼 정리",k:"개념",h:"버퍼는 속도를 늘리지 않아요",
       b:`<table class="calc"><tr><th></th><th>작은 버퍼</th><th>큰 버퍼</th></tr><tr><td><b>순간 몰림</b></td><td>넘쳐서 버릴 수 있어요</td><td>잘 받아 내요</td></tr><tr><td><b>가득 찼을 때 지연</b></td><td>짧아요</td><td>아주 길어져요</td></tr></table><p>버퍼는 평균 속도를 높이는 장치가 아니라 <b>순간 몰림(버스트)</b>만 흡수해요. 계속 출구보다 빠르게 들어오면 결국 넘치므로, 다음 레슨의 출력 큐 관리가 필요해요.</p>`,
       scene:()=>{
         const i=part("hub","in",-245,0,{w:84,d:74,h:32,m:"acc",icon:"bolt"});
         const q=part("netgear4Queue","q0",0,0,{cap:6,items:["sun","sun","acc"]});
         const o=part("server","out",245,0,{w:74,d:62,h:90,m:"green"});
         return {B:[i,q,o],L:[under(i,"순간 몰림"),above(q,"완충 장치 (평균 속도 그대로)",{tone:"sun"}),under(o,"일정한 출구 속도")],W:[{...link(i,q),flow:go2(1.2,"sun",2)},{...link(q,o),flow:go2(1.2,"green",2)}]};
       }}
    ]
  };
})();

/* ═════════ 4장 레슨 6: OUTQ ═════════ */
const OUTQ=(()=>{
  const LOADS=[["여유 (70%)",0.7],["딱 맞음 (100%)",1.0],["몰림 (140%)",1.4]];
  const QCAPS=[2,4,6,8,12];
  // 14개 몰림(한 번에 도착, 출구는 1박자당 1개, 도착은 4박자 동안 4,4,3,3개)
  const tailSim=memo(cap=>{
    const arr=[4,4,3,3,0,0,0,0]; let q=0, drop=0, sent=0;
    for(const a of arr){
      for(let i=0;i<a;i++) q<cap?q++:drop++;
      if(q>0){ q--; sent++; }
    }
    sent+=q; return {sent,drop};
  });
  const PRIO_INIT=[["백업","steel"],["웹","acc"],["음성","sun"],["백업","steel"],["음성","sun"]];
  const COPP_CASES=[
    {nm:"정상 전달 패킷",where:"출력 큐",who:"출구 포트에서 우선순위·버퍼 조절",wh:2},
    {nm:"차단 대상 패킷",where:"ACL (TCAM)",who:"데이터 평면에서 규칙에 따라 바로 버림",wh:0},
    {nm:"예외·제어 패킷 (ARP/TTL 1)",where:"CoPP (3장)",who:"CPU로 가는 옆길(punt)에서 속도 제한",wh:1}
  ];
  const TRIP=[
    {nm:"프레임 받기",sub:"1장 · FCS 검사"},
    {nm:"ACL · 표 찾기",sub:"2·4장 · TCAM"},
    {nm:"TTL · 머리말 수정",sub:"3장 · 체크섬"},
    {nm:"패브릭 건너기",sub:"3장 · 나가는 카드"},
    {nm:"출력 큐로 내보내기",sub:"4장 · 우선순위"}
  ];
  const simReset=S=>{ S.qs=0; S.qdrop=0; S.qt=0; S.qr=rng(42+S.ld*7); };
  const prioReset=S=>{ S.pq=PRIO_INIT.map(x=>[...x]); S.psent=[]; };
  return {
    id:"output-queue",title:"출력 큐와 우선순위",sub:"하나의 출구에 패킷이 몰릴 때, 누구를 먼저 내보내고 무엇을 버릴지 정해요.",
    legend:SIM,key:"출력 큐 꼬리 버리기 우선순위 큐 WRR 가중치 RED ECN CoPP 패킷 여행",
    init:()=>({step:0,ld:2,qs:0,qdrop:0,qt:0,qr:rng(56),qcap:2,pm:1,pq:PRIO_INIT.map(x=>[...x]),psent:[],w1:4,w2:2,cp:0,tr:0,trMsg:""}),
    enter:S=>{ if(S.step===0) simReset(S); if(S.step===2) prioReset(S); if(S.step===6){ S.tr=0; S.trMsg=""; } },
    changed:(S,k)=>{ if(k==="ld") simReset(S); if(k==="pm") prioReset(S); },
    acts:{
      qTick:S=>{
        if(S.qt>=24) return false;
        const a=poisson(S.qr,LOADS[S.ld][1]);
        for(let i=0;i<a;i++) S.qs<6?S.qs++:S.qdrop++;
        if(S.qs>0) S.qs--;
        S.qt++;
        if(S.qt>=24) return false;
      },
      qReset:simReset,
      pNext:S=>{
        if(!S.pq.length){ prioReset(S); return; }
        let idx=0;
        if(S.pm){ const order=["음성","웹","백업"]; for(const o of order){ const k=S.pq.findIndex(x=>x[0]===o); if(k>=0){ idx=k; break; } } }
        S.psent.push(S.pq.splice(idx,1)[0]);
      },
      pReset:prioReset,
      pickTrip:(S,v)=>{
        const k=+v;
        if(k===S.tr){ S.tr++; S.trMsg=S.tr===5?"완벽해요! 한 패킷이 장비 속을 무사히 통과했어요.":"맞아요! 다음 단계를 골라 보세요."; }
        else S.trMsg=`힌트: 지금 차례는 ‘${TRIP[S.tr].nm}’이에요.`;
      },
      resetTrip:S=>{ S.tr=0; S.trMsg=""; }
    },
    goals:[["한 출구로 몰리는 패킷",0],["큐가 꽉 차면 꼬리 버리기",1],["급한 패킷 먼저: 우선순위 큐",2],["가중치로 비율 나누기",3],["꽉 차기 전에 미리 버리기",4],["ACL·CoPP·출력 큐 위치 비교",5],["장비 속 한 패킷의 여행",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["박자",S.qt+" / 24",0],["큐 길이",S.qs+" / 6칸",1],["버린 패킷",S.qdrop+"개",S.qdrop?1:0]];
      if(s===1){ const r=tailSim(QCAPS[S.qcap]); return [["큐 크기",QCAPS[S.qcap]+"칸",0],["통과",r.sent+"개",0],["꼬리 버림",r.drop+"개",r.drop?1:0]]; }
      if(s===2) return [["방식",S.pm?"우선순위 큐":"한 줄 FIFO",1],["먼저 나간 것",S.psent.length?S.psent.map(x=>x[0]).join("→"):"아직 없음",1]];
      if(s===3){ const tot=S.w1+S.w2+1; return [["음성",num1(S.w1/tot*10)+"Gbps",1],["웹",num1(S.w2/tot*10)+"Gbps",0],["백업",num1(1/tot*10)+"Gbps",0]]; }
      if(s===4) return [["방식","RED · ECN",0],["목적","한꺼번에 버림 방지",1]];
      if(s===5) return [["패킷",COPP_CASES[S.cp].nm,0],["거르는 곳",COPP_CASES[S.cp].where,1]];
      if(s===6) return [["진행",S.tr+" / 5단계",1]];
      return [["장비 속 흐름","1~4장 연결",1]];
    },
    steps:[
      {n:"한 출구로 몰림",k:"직접 해보기",h:"여러 입구가 한 출구로 몰려요",
       b:`<p>여러 입구에서 온 패킷이 <b>한 출구</b>로 몰리면 출력 큐에 줄을 서요. 들어오는 양을 바꿔 모의실험해 보세요.</p>`,
       c:S=>ctl(picks("들어오는 양","ld",LOADS.map(x=>x[0]),S.ld)+GAP+playBtn("qTick","24박자 흘려보내기",220)+act("qReset","처음으로",1))+`<p>${S.qt?`큐 <b>${S.qs}/6칸</b>, 버린 패킷 <b>${S.qdrop}개</b>. ${S.qdrop?"출구보다 많이 들어와 큐가 넘쳤어요.":"출구가 감당해 버린 패킷이 없어요."}`:"재생을 눌러 큐 길이가 어떻게 변하는지 보세요."}</p>`,
       scene:S=>{
         const ins=[-1,0,1].map(i=>part("server","i"+i,-255,i*115,{w:64,d:54,h:66,m:"acc",n:2}));
         const q=part("netgear4Queue","oq",25,0,{cap:6,items:seq(S.qs,()=>S.qs>=5?"bad":"sun"),blocked:S.qs>=6?1:0});
         const out=part("hub","out",255,0,{w:84,d:74,h:34,m:"green",st:S.qdrop?"busy":"ok",icon:"bolt"});
         return {B:[...ins,q,out],L:[under(ins[2],"여러 입구"),above(q,`출력 큐 ${S.qs}/6칸`,{tone:S.qs>=5?"bad":"sun"}),under(out,"출구 1개")],W:[...ins.map(x=>({...link(x,q,{at:-130}),flow:S.qt?go2(1.4-S.ld*.2,"sun",1):null})),{...link(q,out),flow:S.qt?go2(1.2,"green",2):null}]};
       }},
      {n:"꼬리 버리기",k:"직접 해보기",h:"큐가 꽉 차면 새로 온 걸 버려요",
       b:`<p>짧은 순간에 패킷 <b>14개</b>가 몰려왔어요. 큐가 꽉 차면 맨 뒤에 도착한 새 패킷을 버리는데, 이걸 <b>꼬리 버리기(tail drop)</b>라고 해요.</p>`,
       c:S=>{ const cap=QCAPS[S.qcap], r=tailSim(cap); return ctl(range("출력 큐 크기","qcap",S.qcap,0,4,1,cap+"칸","2칸","12칸"))+`<p>14개 중 <b>${r.sent}개</b> 통과, <b>${r.drop}개</b>는 빈 칸이 없어 꼬리에서 버렸어요.${r.drop===0?" 몰림을 다 받아 냈어요.":""}</p>`; },
       r:`꼬리 버리기는 구현이 가장 쉬워 기본으로 쓰이지만, 큐가 꽉 찰 때 여러 흐름이 한꺼번에 버려지는 단점이 있어요.`,
       scene:S=>{
         const cap=QCAPS[S.qcap], r=tailSim(cap), vis=Math.min(6,cap);
         const q=part("netgear4Queue","q0",-90,0,{cap:vis,items:seq(vis,()=>r.drop?"bad":"sun")});
         const okB=part("bar","ok",125,0,{w:62,d:54,h:14+r.sent*10,m:"green",grow:1});
         const drB=part("bar","dr",255,0,{w:62,d:54,h:Math.max(8,14+r.drop*10),m:r.drop?"bad":"steel",grow:1});
         return {B:[q,okB,drB],L:[under(q,`큐 ${cap}칸`),above(okB,`통과 ${r.sent}개`,{tone:"ok"}),above(drB,`버림 ${r.drop}개`,{tone:r.drop?"bad":"mute"})],V:[[125,0,175]]};
       }},
      {n:"우선순위 큐",k:"직접 해보기",h:"급한 패킷은 먼저 내보내요",legend:EX,
       b:`<p><b>우선순위 큐</b>는 음성 통화처럼 급한 패킷을 앞선 줄에 세워 백업보다 먼저 내보내요.</p>`,
       c:S=>ctl(picks("방식","pm",["한 줄 (FIFO)","우선순위 큐"],S.pm)+GAP+act("pNext",S.pq.length?"1개 내보내기":"처음부터 다시"))+`<p>${S.psent.length?`순서: <b>${S.psent.map(x=>x[0]).join("→")}</b>. ${S.pm?"음성이 백업보다 먼저 나갔어요!":"백업이 나갈 때까지 음성이 기다려요."}`:"눌러서 나가는 순서를 비교해 보세요."}</p>`,
       r:`엄격 우선순위만 쓰면 백업이 영영 못 나갈 수 있어(기아) 보통 비율을 함께 둬요.`,
       scene:S=>{
         const hi=S.pq.filter(x=>x[0]==="음성").map(x=>x[1]), md=S.pq.filter(x=>x[0]==="웹").map(x=>x[1]), lo=S.pq.filter(x=>x[0]==="백업").map(x=>x[1]);
         const sc=part("hub","sc",100,0,{w:92,d:82,h:36,m:"acc",icon:"bolt"});
         const out=part("server","out",270,0,{w:70,d:60,h:84,m:"green"});
         if(!S.pm){
           const q=part("netgear4Queue","all",-150,0,{w:176,d:54,h:40,cap:5,items:S.pq.map(x=>x[1])});
           return {B:[q,sc,out],L:[above(q,"한 줄에 섞여 대기",{tone:"mute"}),above(out,S.psent.length?`방금: ${S.psent.at(-1)[0]}`:"출구",{tone:"sun"})],W:[{...link(q,sc),flow:S.psent.length?go2(1.2,"sun",1):null},{...link(sc,out),arrow:1}]};
         }
         const q1=part("netgear4Queue","q1",-155,-115,{w:150,d:46,h:34,cap:3,items:hi});
         const q2=part("netgear4Queue","q2",-155,0,{w:150,d:46,h:34,cap:3,items:md});
         const q3=part("netgear4Queue","q3",-155,115,{w:150,d:46,h:34,cap:3,items:lo});
         return {B:[q1,q2,q3,sc,out],L:[above(q1,"긴급 (음성)",{tone:"sun"}),under(q3,"여유 (백업)"),above(sc,"급한 줄 먼저",{tone:"sun"}),above(out,S.psent.length?`방금: ${S.psent.at(-1)[0]}`:"출구",{tone:"ok"})],W:[{...link(q1,sc,{at:-35}),flow:hi.length?go2(1,"sun",2):null},{...link(q2,sc,{at:-35}),flow:!hi.length&&md.length?go2(1.2,"acc",1):null},{...link(q3,sc,{at:-35}),flow:!hi.length&&!md.length&&lo.length?go2(1.4,"sun",1):null},{...link(sc,out),arrow:1}]};
       }},
      {n:"가중치 나누기",k:"직접 해보기",h:"비율대로 골고루 나눠 보내요",
       b:`<p><b>가중치</b>로 10Gbps 출구를 나누면 여유 큐도 굶지 않아요. 백업은 1로 두고 비율을 바꿔 보세요.</p>`,
       c:S=>{ const tot=S.w1+S.w2+1; return ctl(range("음성 가중치","w1",S.w1,1,6,1,String(S.w1),"1","6")+range("웹 가중치","w2",S.w2,1,4,1,String(S.w2),"1","4"))+`<p>${tot}번 중 음성 ${S.w1}·웹 ${S.w2}·백업 1번. 백업도 <b>${num1(10/tot)}Gbps</b>를 보장받아요.</p>`; },
       r:`가중치 라운드 로빈(WRR)이며, 크기가 다를 땐 바이트 기준(DRR)을 써요.`,
       scene:S=>{
         const tot=S.w1+S.w2+1, sh=[S.w1/tot*10,S.w2/tot*10,1/tot*10], nm=["음성","웹","백업"], ms2=["sun","acc","steel"];
         const sc=part("hub","sc",-215,0,{w:92,d:82,h:36,m:"navy",icon:"split"});
         const B=sh.map((v,i)=>part("bar","w"+i,-10+i*125,0,{w:72,d:64,h:14+v*17,m:ms2[i],grow:1}));
         return {B:[sc,...B],L:[under(sc,"10Gbps 분배"),...B.map((b,i)=>above(b,`${nm[i]} ${num1(sh[i])}G`,{tone:i===0?"sun":"mute"}))],W:B.map((b,i)=>({...link(sc,b,{at:-110}),flow:go2(1.4,i===0?"sun":"acc",1)})),V:[[115,0,195]]};
       }},
      {n:"미리 버리기",k:"개념",h:"꽉 차기 전에 미리 조금씩 버려요",legend:EX,
       b:`<p>큐가 100% 찰 때까지 기다려 한꺼번에 버리면, 여러 TCP 연결이 동시에 속도를 줄였다 올리는 출렁임이 생겨요.</p><p>그래서 큐가 길어지기 전에 <b>미리 조금씩 버리거나(RED)</b>, 패킷에 <b>혼잡 표시(ECN)</b>를 달아 보내는 쪽이 속도를 부드럽게 줄이게 해요.</p>`,
       r:`ECN을 쓰면 패킷을 아예 버리지 않고도 “앞이 막히기 시작했어요”라고 신호를 보낼 수 있어요.`,
       scene:()=>{
         const z1=part("bar","z1",-220,0,{w:84,d:68,h:44,m:"green"}), z2=part("bar","z2",0,0,{w:84,d:68,h:96,m:"sun"}), z3=part("bar","z3",220,0,{w:84,d:68,h:148,m:"bad"});
         return {B:[z1,z2,z3],L:[above(z1,"안전 · 통과",{tone:"ok"}),under(z1,"0~40%"),above(z2,"미리 표시·버림",{tone:"sun"}),under(z2,"40~80% (RED/ECN)"),above(z3,"가득 참 · 버림",{tone:"bad"}),under(z3,"80~100%")],W:[link(z1,z2),link(z2,z3)],V:[[220,0,180]]};
       }},
      {n:"CoPP와 비교",k:"직접 해보기",h:"어디서 막는지 위치가 달라요",legend:EX,
       b:`<p>3장의 <b>CoPP</b>, 4장의 <b>ACL</b>과 <b>출력 큐</b>는 모두 패킷을 다루지만 지키는 자리가 달라요. 패킷 종류를 골라 위치를 확인해 보세요.</p>`,
       c:S=>{ const c=COPP_CASES[S.cp]; return ctl(picks("패킷 종류","cp",COPP_CASES.map(x=>x.nm),S.cp))+`<p><b>${c.where}</b>: ${c.who}.</p>`; },
       scene:S=>{
         const wh=COPP_CASES[S.cp].wh;
         const acl=part("safe","acl",-225,0,{w:78,d:66,h:78,m:wh===0?"bad":"acc",icon:"shield"});
         const pp=part("hub","pp",-20,0,{w:92,d:82,h:34,m:"navy",icon:"split"});
         const copp=part("bucket","cp",200,-120,{w:76,d:76,h:90,n:wh===1?3:7,max:8});
         const oq=part("netgear4Queue","oq",210,110,{w:152,d:50,h:38,cap:5,items:wh===2?["sun","sun","acc"]:["acc"]});
         return {B:[acl,pp,copp,oq],L:[above(acl,"ACL (규칙 차단)",{tone:wh===0?"bad":"mute"}),under(pp,"데이터 평면"),above(copp,"CoPP (CPU 보호)",{tone:wh===1?"sun":"mute"}),under(oq,"출력 큐 (출구 조절)",{tone:wh===2?"ok":"mute"})],W:[{...link(acl,pp),flow:go2(1.2,wh===0?"bad":"sun",2)},{...link(pp,copp,{at:80}),flow:wh===1?go2(1.1,"sun",2):null},{...link(pp,oq,{at:80}),flow:wh===2?go2(1.1,"green",2):null}]};
       }},
      {n:"패킷 여행",k:"직접 해보기",h:"장비 속 한 패킷의 여행 순서예요",legend:"이해를 돕는 대표 순서예요. 실제 순서는 칩마다 달라요.",
       b:`<p>1~4장에서 배운 부품들이 한 상자 안에서 이어져요. 패킷이 거치는 순서대로 다음 단계를 눌러 보세요.</p>`,
       c:S=>ctl(`<div class="lb">다음에 거칠 곳은? (${S.tr} / 5)</div><div class="picks">${TRIP.map((t,i)=>`<button type="button" data-run="pickTrip" data-text="${i}" ${i<S.tr?"disabled":""}>${t.nm}</button>`).join("")}</div>`+GAP+act("resetTrip","처음부터",1))+`<p>${S.trMsg||"패킷이 포트에 막 도착했어요. 가장 먼저 할 일을 골라 보세요."}</p>`,
       scene:S=>{
         const xs=[-260,-130,0,130,260];
         const B=[
           part("hub","t0",xs[0],0,{w:76,d:68,h:32,m:S.tr>0?"green":S.tr===0?"sun":"steel",icon:"link"}),
           part("netgear4Tcam","t1",xs[1],0,{w:92,d:62,h:78,head:"TCAM",m:S.tr>1?"green":S.tr===1?"sun":"navy",rows:[{txt:"ACL/LPM",win:S.tr===1,hit:S.tr>1}]}),
           part("chip","t2",xs[2],0,{w:76,d:76,h:28,m:S.tr>2?"green":S.tr===2?"sun":"steel",text:"TTL",fs:16}),
           part("hub","t3",xs[3],0,{w:76,d:68,h:32,m:S.tr>3?"green":S.tr===3?"sun":"steel",icon:"split"}),
           part("netgear4Queue","t4",xs[4],0,{w:100,d:50,h:36,cap:3,items:S.tr>4?["green"]:S.tr===4?["sun"]:[]})
         ];
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${i+1}. ${TRIP[i].nm}`,{tone:i<S.tr?"ok":i===S.tr?"sun":"mute"})),W:seq(4,i=>({...link(B[i],B[i+1]),flow:i<S.tr?go2(1,"green",1):null}))};
       }},
      {n:"네 장의 큰 그림",k:"개념",h:"네 장이 한 상자 안에서 맞물려요",legend:EX,
       b:`<p><b>1장</b> 스위치의 MAC·VLAN·STP, <b>2장</b> 라우터의 LPM·나무·ARP·ECMP, <b>3장</b> 제어/데이터 평면·파이프라인·punt·CoPP, <b>4장</b> TCAM·ACL·버퍼·출력 큐가 모두 한 장비 안에서 맞물려요.</p><p>소프트웨어가 표를 채워 두면, 고정된 칩 회로가 눈 깜짝할 새 패킷을 실어 날라요.</p>`,
       r:`요약표 탭에서 1~4장 핵심을 한눈에 정리해 두고 언제든 다시 펼쳐 볼 수 있어요.`,
       scene:()=>{
         const box=part("pad","box",0,15,{w:540,d:250,h:10,text:"네트워크 장비 상자",fs:14});
         const cp=part("server","cp",0,-85,{z:10,w:92,d:68,h:92,m:"acc",icon:"gear"});
         const p1=part("hub","p1",-190,60,{z:10,w:84,d:72,h:32,m:"navy",icon:"link"});
         const p2=part("netgear4Tcam","p2",0,60,{z:10,w:120,d:68,h:92,head:"TCAM · ACL",rows:[{txt:"LPM / ACL",win:1}]});
         const p3=part("netgear4Queue","p3",190,60,{z:10,w:124,d:50,h:38,cap:4,items:["sun","green","acc"]});
         return {B:[box,cp,p1,p2,p3],L:[above(cp,"제어 평면 (표 계산·정렬)",{tone:"sun"}),under(p1,"입구 · 프레임"),under(p2,"데이터 평면 칩"),under(p3,"버퍼 · 출력 큐")],W:[{...link(cp,p2,{z:14}),tone:"sun",arrow:1},{...link(p1,p2,{z:14}),flow:go2(1.3,"sun",2)},{...link(p2,p3,{z:14}),flow:go2(1.3,"green",2)}]};
       }}
    ]
  };
})();
