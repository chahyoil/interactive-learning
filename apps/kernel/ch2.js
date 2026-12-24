"use strict";
/* ═════════ 2장 주소와 특권, 메모리 맡기 ═════════ */
// 새 부품: kernel2Ring(링 과녁), kernel2Tbl(칸이 줄지은 표)
{
  ART.kernel2Ring=(w,d,h,o)=>{ const x=w/2, y=d/2, R=w/2-3, r=[R,R*.76,R*.56,R*.34], ms=[MAT.violet,MAT.steel,MAT.white,MAT.acc]; let s="";
    r.forEach((k,i)=>{ s+=cyl(x,y,i*5,k,5,ms[i]); });
    [3,2,1].forEach((n,i)=>{ s+=word(String(n),"T",x,y+(r[i]+r[i+1])/2,i*5+5,n===3?20:15,"#1c2940"); });
    s+=word("0","T",x,y+r[3]*.35,20,15,"#1c2940");
    if(o.cur>=0){ const rm=o.cur===0?r[3]*.45:(r[3-o.cur]+r[4-o.cur])/2, k=o.cur===0?1:.7; s+=cyl(x+rm*k,y-rm*k,20,8,14,MAT.sun); }
    return s; };
  SIZE.kernel2Ring=[190,190,20];
  ART.kernel2Tbl=(w,d,h,o)=>{ const n=o.n||4, m=mat(o,"white"), rh=(h-8)/n, rows=o.rows||[]; let s=cube(0,0,0,w,d,h,m);
    for(let i=0;i<n;i++){ const z=h-4-(i+1)*rh, hot=i===o.hot, fill=o.st==="off"?"#c9ced4":i%2?"#e3eaf2":"#f6f8fb", Y=hot?d+6:d;
      s+=hot?cube(3,d,z+1,w-6,6,rh-2,o.bad?MAT.bad:MAT.sun):onF(3,z+1,w-6,rh-2,d,fill,'class="k"');
      if(rows[i]!==undefined) s+=word(rows[i],"F",w/2,Y,z+rh/2,o.fs||Math.min(13,rh*.62),o.bad&&hot?"#fff":"#1c2940"); }
    if(o.text) s+=word(o.text,"T",w/2,d/2,h,14,"#1c2940");
    return s; };
  SIZE.kernel2Tbl=[84,34,130];
}

/* ───────── RING_ 링 0과 링 3 ───────── */
const RING_=(()=>{
  const SEL=[0x10,0x33], SELN=["커널 코드 칸 0x10","프로그램 코드 칸 0x33"];
  const INS=[["hlt","CPU를 멈춰요",1],["cli","인터럽트를 꺼요",1],["mov rax, rbx","값을 옮겨요",0],["lgdt","세그먼트 표를 바꿔요",1],["add rax, 1","1을 더해요",0],["mov cr3, rax","주소 표를 바꿔요",1]];
  const DOOR=[["syscall 명령","<b>syscall</b> 명령을 쓰면 CPU가 커널이 정해 둔 입구로만 건너가요. 도착 주소를 프로그램이 못 골라요."],["인터럽트·예외","<b>인터럽트와 예외</b>도 커널이 만든 표에 적힌 입구로만 가요. 3장에서 자세히 봐요."],["CS 값 직접 바꾸기","링 0 코드 칸으로 곧장 뛰어들면 CPU가 <b>예외</b>를 내요. 권한이 맞지 않기 때문이에요."]];
  const STAGE=["프로그램이 syscall 명령을 실행해요. 아직 링 3이에요.","CPU가 돌아올 주소를 RCX에 적고, CS를 커널 칸으로 바꿔 <b>링 0</b>으로 건너가요.","커널 입구 코드가 프로그램 스택을 버리고 커널 스택으로 갈아타요.","커널이 부탁받은 일을 처리해요. 이때는 링 0이에요.","sysret 명령이 RCX 주소로 돌아가며 <b>링 3</b>으로 내려와요."];
  const ADDR=[["내 스택 (예시)","0x00007ffd12345678"],["내 코드 (예시)","0x0000000000401000"],["커널 데이터 (예시)","0xffff888012345000"],["커널 코드 (예시)","0xffffffff81000000"],["엉터리 주소","0x0123456789abcdef"]];
  const cls=a=>{ const t=BigInt(a)>>47n; return t===0n?0:t===0x1ffffn?1:2; };
  const hx=(v,w=2)=>v.toString(16).padStart(w,"0");
  return {id:"ring",title:"링 0과 링 3",sub:"커널은 가장 센 권한으로, 내 프로그램은 한 단계 낮은 권한으로 돌아요.",legend:EX,key:"링 CPL 특권 명령 일반 보호 예외 syscall 사용자 모드 커널 모드",
    init:()=>({step:0,sel:0,ins:0,ring:0,tries:0,faults:0,last:0,door:0,stg:0,ad:2}),
    enter:S=>{ S.tries=S.faults=S.last=0; },
    acts:{run:S=>{ S.tries++; if(S.ring===0){ S.faults++; S.last=2; } else S.last=1; }, clear:S=>{ S.tries=S.faults=S.last=0; }},
    goals:[["링 0과 링 3",0],["현재 링이 적힌 곳",1],["링 3이 못 쓰는 명령",2],["허락 없이 하면 막힘",3],["링이 바뀌는 문",4],["syscall로 링 오가기",5],["커널 주소 막기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["리눅스가 쓰는 링","0과 3",0]]; if(s===1) return [["CS 값","0x"+hx(SEL[S.sel]),0],["링",SEL[S.sel]&3,1]]; if(s===2) return [["명령",INS[S.ins][0],0],["링 3에서",INS[S.ins][2]?"막혀요":"돼요",1]];
      if(s===3) return [["실행한 횟수",S.tries+"번",0],["예외",S.faults+"번",1]]; if(s===4) return [["방법",DOOR[S.door][0],0],["링 0으로",S.door<2?"들어가요":"막혀요",1]];
      if(s===5) return [["지금 링",S.stg>=1&&S.stg<=3?"링 0":"링 3",1],["단계",`${S.stg+1} / 5`,0]]; const c=cls(ADDR[S.ad][1]); return [["주소 쪽",["프로그램","커널","비정규"][c],0],["링 3이 읽으면",["읽혀요","폴트","#GP"][c],1]]; },
    steps:[
      {n:"두 권한",k:"개념",h:"관리실과 손님방",
       b:`<p>건물에 관리실과 손님방이 있듯, CPU도 코드에 <b>링</b>이라는 권한 등급을 줘요. 숫자가 작을수록 센 권한이에요.</p><p>x86은 링 0~3을 지원하지만, 리눅스는 <b>링 0(커널)</b>과 <b>링 3(내 프로그램)</b>만 써요.</p>`,
       r:`하이퍼바이저가 있으면 그 아래에 더 센 권한이 놓여요. 가상화는 os 앱에서 봐요.`,
       scene:()=>{ const r=part("kernel2Ring","ring",0,0,{cur:-1}); return {B:[r],L:[above(r,"링 0 · 커널",{tone:"sun"}),under(r,"링 3 · 내 프로그램"),{id:"r12",x:r.x+r.w+80,y:0,z:12,dy:0,text:"링 1·2는 안 써요",tone:"mute"}]}; }},
      {n:"CS 값",k:"직접 해보기",h:"지금 링은 CS 레지스터에 있어요",legend:"0x10, 0x33은 리눅스에서 흔히 보는 예시 값이에요.",
       b:`<p>CPU 안 <b>CS 레지스터</b>에는 지금 돌고 있는 코드 칸의 번호가 들어 있어요. 그 값의 <b>아래 두 비트</b>가 지금 링이에요.</p>`,
       c:S=>{ const v=SEL[S.sel], bin=v.toString(2).padStart(8,"0"); return ctl(picks("CS에 들어 있는 값","sel",SELN,S.sel))+`<p>0x${hx(v)} = 이진수 ${bin}. 아래 두 비트는 <b>${bin.slice(6)}</b>, 곧 <b>링 ${v&3}</b>이에요.</p>`; },
       r:`프로그램은 CS를 마음대로 바꿀 수 없어요. 바꾸는 길은 뒤에 나오는 정해진 문뿐이에요.`,
       scene:S=>{ const v=SEL[S.sel], bits=seq(8,i=>{ const k=7-i; return {id:"bit"+i,x:-100+i*54,y:-22,z:0,w:44,d:44,h:36,face:String(v>>k&1),fs:22,tone:k<2?"sun":""}; }), cs=part("chip","cs",-250,0,{text:"CS",m:"acc",fs:26});
         return {B:[cs,...bits],L:[under(cs,"CS 레지스터"),{id:"cpl",x:(bits[6].x+bits[7].x)/2+22,y:0,z:36,dy:-26,text:`링 ${v&3}`,tone:"sun"},above(bits[0],"칸 번호 비트")],W:[link(cs,bits[0],{gap:12})]}; }},
      {n:"못 쓰는 명령",k:"직접 해보기",h:"링 3에서 막히는 명령이 있어요",
       b:`<p>링 3 프로그램도 계산은 마음껏 해요. 하지만 CPU 자체를 건드리는 <b>특권 명령</b>은 링 0만 쓸 수 있어요.</p>`,
       c:S=>{ const [n,t,p]=INS[S.ins]; return ctl(picks("링 3에서 실행해 볼 명령","ins",INS.map(x=>x[0]),S.ins))+`<p><b>${n}</b>: ${t}. ${p?"링 3에서는 <b>막혀요</b>.":"그냥 계산이라 <b>돼요</b>."}</p>`; },
       r:`CPU를 멈추고, 인터럽트를 끄고, 주소 표를 바꾸는 명령이 대표적인 특권 명령이에요.`,
       scene:S=>{ const [n,,p]=INS[S.ins], a=part("pack","ins",-250,0,{w:140,d:60,h:40,text:n,fs:16,m:"sun"}), c=part("chip","cpu",20,0,{text:"CPU",m:p?"bad":"green",fs:24}), g=part("kernel2Ring","ring",250,0,{w:110,d:110,cur:3});
         return {B:[a,c,g],L:[under(a,"링 3 프로그램의 한 줄"),above(c,p?"예외! 링 3은 안 돼요":"그냥 실행돼요",{tone:p?"bad":"ok"}),under(g,"지금 링 3")],W:[{...link(a,c,{gap:14}),tone:p?"cut":"road",flow:p?null:go2(1.4)}]}; }},
      {n:"예외로 막힘",k:"직접 해보기",h:"허락 없이 하면 예외가 나요",
       b:`<p>링 3에서 특권 명령을 실행하면 CPU가 그 줄을 실행하지 않고 <b>일반 보호 예외(#GP)</b>를 일으켜요. 커널이 대신 받아 처리해요.</p>`,
       c:S=>ctl(picks("지금 링","ring",["링 3 프로그램","링 0 커널"],S.ring)+act("run","cli 실행해 보기")+act("clear","지우기",1))+`<p>${["링을 고르고 cli를 실행해 보세요.","링 0이라 cli가 <b>그냥 실행됐어요</b>.","<b>#GP 예외!</b> 리눅스는 보통 이 프로그램에 SIGSEGV 신호를 보내 끝내요."][S.last]}</p>`,
       r:`그래서 프로그램 하나가 잘못된 명령을 써도 컴퓨터 전체가 아니라 그 프로그램만 끝나요.`,
       scene:S=>{ const bad=S.last===2, g=part("kernel2Ring","ring",-260,0,{w:120,d:120,cur:S.ring?0:3}), a=part("pack","ins",-60,0,{w:80,d:50,h:36,text:"cli",fs:20,m:"sun"}), c=part("chip","cpu",150,0,{text:"CPU",m:bad?"bad":S.last?"green":"acc",fs:24});
         return {B:[g,a,c],L:[under(g,S.ring?"링 0":"링 3"),above(c,bad?"예외 → 프로그램 종료":S.last?"실행됐어요":"기다려요",{tone:bad?"bad":S.last?"ok":"mute"}),under(a,"특권 명령")],W:[{...link(a,c,{gap:14}),tone:bad?"cut":"road",flow:S.last===1?go2(1.2):null}]}; }},
      {n:"문은 하나",k:"직접 해보기",h:"링 3에서 링 0으로 가는 길",
       b:`<p>프로그램이 커널의 도움이 필요할 때는 <b>정해진 문</b>으로만 들어가요. 문은 커널이 미리 만들어 둬요.</p>`,
       c:S=>ctl(picks("들어가는 방법","door",DOOR.map(x=>x[0]),S.door))+`<p>${DOOR[S.door][1]}</p>`,
       r:`도착지를 정하는 건 프로그램이 아니라 커널이에요. 그래서 아무 곳에나 뛰어들 수 없어요.`,
       scene:S=>{ const ok=S.door<2, p=part("person","me",-270,0,{m:"acc",h:60}), g=part("safe","gate",-20,0,{icon:ok?"check":"lock",m:ok?"green":"bad"}), k=part("server","kn",230,0,{h:100,m:"navy",st:ok?"busy":"ok"});
         return {B:[p,g,k],L:[under(p,"링 3 프로그램"),above(g,DOOR[S.door][0],{tone:ok?"ok":"bad"}),under(k,"링 0 커널")],W:[{...link(p,g),flow:go2(1.4)},{...link(g,k),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null}]}; }},
      {n:"권한 바꾸기",k:"직접 해보기",h:"syscall 한 번을 따라가요",
       b:`<p>시스템 콜 하나가 지나가는 동안 링이 어떻게 바뀌는지 봐요. 슬라이더를 끌어 단계를 옮겨 보세요.</p>`,
       c:S=>ctl(range("진행","stg",S.stg,0,4,1,`${S.stg+1} / 5`,"시작","끝"))+`<p>${STAGE[S.stg]}</p>`,
       r:`입구 코드는 4장 SYSCALL에서 자세히 읽어요. 여기서는 링이 바뀌는 순간만 기억해요.`,
       scene:S=>{ const t=S.stg, r0=t>=1&&t<=3, p=part("person","me",-270,0,{m:"acc",h:60}), k=part("server","kn",270,0,{h:100,m:"navy",st:t===3?"busy":"ok"}), g=part("kernel2Ring","ring",0,120,{w:130,d:130,cur:r0?0:3}), x=[-270,-20,270,270,-270][t],
           q=part("pack","req",x,-100,{w:70,d:44,h:30,text:t===4?"결과":"부탁",fs:15,m:t===4?"green":"sun"});
         return {B:[p,k,g,q],L:[under(p,"프로그램"),under(k,"커널"),above(q,["링 3","링 0로 건너가요","커널 스택","링 0","링 3로 복귀"][t],{tone:r0?"sun":"mute"}),above(g,r0?"지금 링 0":"지금 링 3",{tone:r0?"sun":""})],W:[link(p,k,{gap:20})],V:[[0,230,0]]}; }},
      {n:"커널 주소",k:"직접 해보기",h:"프로그램이 커널 메모리를 읽으면",
       b:`<p>링 3 프로그램이 <b>커널 주소</b>를 읽으려 하면 CPU가 주소 표의 <b>사용자 허용 비트</b>를 보고 막아요. 먼저 주소가 어느 쪽인지 봐요.</p>`,
       c:S=>{ const a=ADDR[S.ad][1], c=cls(a); return ctl(picks("읽어 볼 주소","ad",ADDR.map(x=>x[0]),S.ad))+`<p><b>${a}</b><br>${["위쪽 17비트가 모두 0이라 프로그램 쪽이에요. 사용자 허용 비트가 켜져 있어 <b>읽혀요</b>.","위쪽 17비트가 모두 1이라 커널 쪽이에요. 사용자 허용 비트가 꺼져 있어 <b>페이지 폴트</b>로 막혀요.","위쪽 비트가 섞인 <b>비정규 주소</b>예요. CPU가 변환 전에 일반 보호 예외를 내요."][c]}</p>`; },
       r:`주소 표는 다음 레슨 WALK에서 직접 따라가 봐요. 가상 메모리 일반론은 os 앱에 있어요.`,
       scene:S=>{ const c=cls(ADDR[S.ad][1]), p=part("person","me",-270,0,{m:"acc",h:60}), mine=part("db","mine",70,-130,{h:70}), kn=part("server","kn",70,130,{h:90,m:"navy",st:c===1?"bad":"ok"}), tg=c===1?kn:mine;
         return {B:[p,mine,kn],L:[under(p,"링 3 프로그램"),above(mine,"내 메모리",{tone:c===0?"ok":"mute"}),above(kn,c===1?"막혔어요 (폴트)":"커널 메모리",{tone:c===1?"bad":"mute"}),...(c===2?[{id:"np",x:-60,y:-30,z:20,dy:-34,text:"주소가 엉터리 (#GP)",tone:"bad"}]:[])],
           W:c===2?[{p:[[-230,0,2],[-110,0,2]],tone:"cut"}]:[{...link(p,tg,{gap:14}),tone:c===1?"cut":"road",flow:c===0?go2(1.4,"green"):null}]}; }}
    ]};
})();

/* ───────── GDT_ 세그먼트 표 ───────── */
const GDT_=(()=>{
  const T=[{n:"빈 칸",s:"빈 칸",dpl:"–",ty:"비어 있음"},{n:"커널 32비트 코드",s:"커널 32비트",dpl:0,ty:"코드"},{n:"커널 코드",s:"커널 코드",dpl:0,ty:"코드"},{n:"커널 데이터",s:"커널 데이터",dpl:0,ty:"데이터"},{n:"사용자 32비트 코드",s:"사용자 32비트",dpl:3,ty:"코드"},{n:"사용자 데이터",s:"사용자 데이터",dpl:3,ty:"데이터"},{n:"사용자 코드",s:"사용자 코드",dpl:3,ty:"코드"}];
  const rows=T.map((t,i)=>`${i} ${t.s}`), CS=[0x10,0x18,0x2b,0x33], BASE=[0x100000,0x500000];
  const hx=(v,w=2)=>v.toString(16).padStart(w,"0");
  const STG=["① 커널이 메모리에 표를 만들어요.","② lgdt로 시작 주소와 크기를 GDTR에 적어요.","③ 선택자를 CS, DS 같은 레지스터에 넣어요.","④ CPU가 GDTR을 보고 표에서 칸을 읽어요."];
  const tbl=(id,x,y,o={})=>part("kernel2Tbl",id,x,y,{n:7,rows,w:190,h:168,...o});
  return {id:"gdt",title:"세그먼트 표(GDT)",sub:"옛날에 메모리를 조각내던 표가, 지금은 권한을 알려 주는 표로 남았어요.",legend:"표의 배치는 리눅스 x86_64의 흔한 모습을 줄인 예시예요.",key:"GDT 세그먼트 선택자 DPL RPL GDTR lgdt 평평한 모델",
    init:()=>({step:0,row:2,v:0x33,flat:0,off:2,cs:3,cpl:1,tg:0,st:0,n:7}),
    goals:[["세그먼트의 옛 뜻",0],["표 한 칸의 내용",1],["선택자 비트 나누기",2],["평평한 모델",3],["코드 칸과 데이터 칸",4],["권한이 안 맞으면",5],["표를 CPU에 알리기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["조각 종류","코드·데이터·스택",0]]; if(s===1) return [["칸 하나",8+"바이트",0],["고른 칸",S.row+"번",1]]; if(s===2) return [["선택자","0x"+hx(S.v),0],["표 번호",S.v>>3,1],["링(RPL)",S.v&3,1]];
      if(s===3){ const b=S.flat?[0,0]:BASE, o=S.off*0x1000; return [["코드 주소","0x"+hx(b[0]+o,6),0],["데이터 주소","0x"+hx(b[1]+o,6),1]]; } if(s===4){ const t=T[CS[S.cs]>>3]; return [["고른 칸",t.n,0],["링 3 코드용",t.ty==="코드"&&t.dpl===3?"맞아요":"아니에요",1]]; }
      if(s===5){ const dpl=S.tg?3:0, c=S.cpl?3:0; return [["max(CPL,RPL)",c,0],["DPL",dpl,0],["결과",c<=dpl?"허락":"#GP",1]]; } return [["GDTR 크기",8*S.n-1+"바이트",1]]; },
    steps:[
      {n:"조각",k:"개념",h:"옛날엔 메모리를 조각으로 나눴어요",
       b:`<p>아주 옛날 CPU는 메모리를 <b>세그먼트</b>라는 조각으로 나눠 썼어요. 조각마다 시작과 길이, 권한을 정해 두고 주소는 <b>시작 + 위치</b>로 계산했어요.</p>`,
       r:`이 방식은 CPU 안에 지금도 남아 있어요. 그래서 리눅스도 조각 표를 하나는 꼭 만들어야 해요.`,
       scene:()=>{ const p=part("pad","pad",0,0,{w:430,d:110,h:8}), B=[part("bar","c",-140,0,{z:8,w:96,d:70,h:64,m:"acc"}),part("bar","d",10,0,{z:8,w:96,d:70,h:46,m:"sun"}),part("bar","s",150,0,{z:8,w:70,d:70,h:30,m:"violet"})];
         return {B:[p,...B],L:[above(B[0],"코드 조각"),above(B[1],"데이터 조각",{tone:"sun"}),above(B[2],"스택 조각"),under(p,"메모리 한 줄")]}; }},
      {n:"표 한 칸",k:"직접 해보기",h:"칸 하나에는 네 가지가 있어요",
       b:`<p>조각 정보는 <b>GDT</b>라는 표에 적어요. 칸 하나는 8바이트이고, <b>시작, 끝, 권한(DPL), 종류</b>가 들어 있어요.</p>`,
       c:S=>{ const t=T[S.row]; return ctl(picks("표에서 볼 칸","row",T.map((_,i)=>String(i)),S.row))+`<p><b>${S.row}번 ${t.n}</b>: ${S.row?`권한 ${t.dpl}, 종류 ${t.ty}. 시작은 0, 끝은 0xFFFFF(쪽 단위)예요.`:"0번은 일부러 비워 둬요. 실수로 쓰면 CPU가 알아채요."}</p>`; },
       r:`64비트에서는 코드·데이터 칸의 시작과 끝을 CPU가 따지지 않아요. 권한과 종류는 꼭 읽어요.`,
       scene:S=>{ const t=T[S.row], z=S.row===0, f=z?["시작 –","끝 –","권한 –","종류 –"]:["시작 0","끝 0xFFFFF",`권한 ${t.dpl}`,`종류 ${t.ty}`], g=tbl("tb",-170,0,{hot:S.row}), cards=f.map((s,i)=>({id:"cd"+i,x:75,y:-135+i*80-23,z:0,w:150,d:46,h:28,face:s,fs:18,tone:z?"ghost":i===2?"sun":""}));
         return {B:[g,...cards],L:[above(g,"GDT (메모리 속 표)"),{id:"c8",x:150,y:-190,z:28,dy:-14,text:"한 칸 = 8바이트",tone:"mute"}]}; }},
      {n:"선택자",k:"직접 해보기",h:"선택자 값에서 표 번호를 뽑아요",legend:"아래 8비트만 그렸어요. 위쪽은 모두 0이에요.",
       b:`<p>CPU는 <b>선택자</b>라는 16비트 값으로 칸을 골라요. 위쪽 13비트가 <b>표 번호</b>, 다음 1비트(TI)가 어느 표인지, 아래 2비트(RPL)가 요청 링이에요.</p>`,
       c:S=>{ const v=S.v, bin=v.toString(2).padStart(8,"0"); return ctl(range("선택자 값","v",v,0,55,1,"0x"+hx(v),"0x00","0x37"))+`<p>0x${hx(v)} = ${bin}. 번호 = ${v} ÷ 8의 몫 = <b>${v>>3}</b>, TI = ${v>>2&1}, RPL = <b>${v&3}</b>이에요.</p>`; },
       r:`TI가 1이면 GDT 대신 LDT라는 다른 표를 봐요. 요즘 리눅스는 거의 쓰지 않아요.`,
       scene:S=>{ const v=S.v, bits=seq(8,i=>{ const k=7-i; return {id:"bit"+i,x:-190+i*54,y:-190,z:0,w:44,d:44,h:36,face:String(v>>k&1),fs:22,tone:k>=3?"acc":k===2?"":"sun"}; }), g=tbl("tb",-210,40,{hot:v>>3,w:120}), c=(a,b)=>(bits[a].x+bits[b].x)/2+22;
         return {B:[...bits,g],L:[{id:"ix",x:c(0,4),y:-168,z:36,dy:-26,text:`번호 ${v>>3}`,tone:"sun"},{id:"ti",x:c(5,5),y:-168,z:36,dy:-62,text:`TI ${v>>2&1}`,tone:"mute"},{id:"rp",x:c(6,7),y:-168,z:36,dy:-26,text:`링 ${v&3}`,tone:"mute"},above(g,"GDT")],W:[{p:[[c(0,4),-140,2],[c(0,4),57,2],[-88,57,2]],tone:"sun",arrow:1}],V:[[0,170,0]]}; }},
      {n:"평평하게",k:"직접 해보기",h:"64비트에서는 모두 0에서 시작해요",legend:"옛 방식의 시작 값은 설명을 위한 예시예요.",
       b:`<p>64비트 모드에서는 CPU가 코드·데이터 칸의 시작을 <b>0으로 봐요</b>. 모든 조각이 같은 곳에서 시작하는 <b>평평한</b> 모델이에요.</p>`,
       c:S=>{ const b=S.flat?[0,0]:BASE, o=S.off*0x1000; return ctl(picks("모드","flat",["옛 방식","64비트"],S.flat)+GAP+range("조각 안의 위치","off",S.off,0,7,1,"0x"+hx(o,4),"0x0000","0x7000"))+`<p>코드 <b>0x${hx(b[0]+o,6)}</b>, 데이터 <b>0x${hx(b[1]+o,6)}</b>. ${S.flat?"같은 주소예요.":"시작이 달라 주소도 달라요."}</p>`; },
       r:`그래서 메모리 나누기는 페이지 표가 맡아요.`,
       scene:S=>{ const f=S.flat, p=part("pad","pad",0,0,{w:440,d:130,h:8}), c=part("bar","c",f?-40:-130,f?-30:0,{z:8,w:f?300:110,d:f?44:70,h:f?30:56,m:"acc"}), d=part("bar","d",f?-40:90,f?30:0,{z:8,w:f?300:110,d:f?44:70,h:f?20:40,m:"sun"});
         return {B:[p,c,d],L:[above(c,f?"코드 칸: 시작 0":"코드 칸"),above(d,f?"데이터 칸: 시작 0":"데이터 칸",{tone:"sun"}),under(p,f?"둘 다 같은 곳에서 시작해요":"조각마다 시작이 달라요")]}; }},
      {n:"칸 고르기",k:"직접 해보기",h:"링 3 프로그램 코드에 맞는 칸은?",
       b:`<p>링 3 프로그램의 코드를 돌리려면 CS에 <b>코드 칸이면서 권한이 3인</b> 칸의 선택자를 넣어야 해요. 어느 값일까요?</p>`,
       c:S=>{ const v=CS[S.cs], t=T[v>>3], ok=t.ty==="코드"&&t.dpl===3; return ctl(picks("CS에 넣을 선택자","cs",CS.map(x=>"0x"+hx(x)),S.cs))+`<p>0x${hx(v)}는 표 ${v>>3}번 <b>${t.n}</b>이에요. ${ok?"코드 칸이고 권한도 3이라 <b>맞아요</b>.":t.ty!=="코드"?"데이터 칸이라 CS에 넣을 수 없어요.":"권한이 0이라 링 3 프로그램용이 아니에요."}</p>`; },
       r:`선택자의 아래 2비트가 3으로 끝나는 값이 프로그램용이에요. 0x33은 0x30에 3을 더한 값이에요.`,
       scene:S=>{ const v=CS[S.cs], t=T[v>>3], ok=t.ty==="코드"&&t.dpl===3, g=tbl("tb",-150,0,{hot:v>>3}), c=part("chip","cs",170,0,{text:"CS",m:ok?"green":"bad",fs:26});
         return {B:[g,c],L:[above(g,`0x${hx(v)} → ${v>>3}번 칸`,{tone:"sun"}),above(c,ok?"링 3 코드 실행":"안 돼요",{tone:ok?"ok":"bad"}),under(c,"CS")],W:[{...link(g,c,{gap:14}),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null}]}; }},
      {n:"권한 검사",k:"직접 해보기",h:"권한이 안 맞으면 막혀요",
       b:`<p>칸을 쓰려면 규칙이 하나 있어요. 지금 링(CPL)과 요청 링(RPL) 중 <b>큰 값이 칸의 권한(DPL) 이하</b>여야 해요.</p>`,
       c:S=>{ const c=S.cpl?3:0, dpl=S.tg?3:0, ok=c<=dpl; return ctl(picks("지금 링","cpl",["링 0","링 3"],S.cpl)+picks("고른 칸","tg",["3번 커널 데이터 (DPL 0)","5번 사용자 데이터 (DPL 3)"],S.tg))+`<p>max(${c}, ${c}) = ${c}, ${c} ≤ ${dpl}? ${ok?"예. <b>허락</b>이에요.":"아니요. <b>#GP 예외</b>예요."}</p>`; },
       r:`요청 링을 낮춰 보내 커널을 속이는 일을 막으려고, CPU는 두 값 중 큰 쪽으로 따져요.`,
       scene:S=>{ const c=S.cpl?3:0, dpl=S.tg?3:0, ok=c<=dpl, g=tbl("tb",-130,0,{hot:S.tg?5:3,bad:!ok}), p=part("kernel2Ring","ring",190,0,{w:120,d:120,cur:c});
         return {B:[g,p],L:[above(g,ok?"읽을 수 있어요":"막혔어요",{tone:ok?"ok":"bad"}),under(p,`지금 링 ${c}`)],W:[{...link(p,g,{gap:16}),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null}]}; }},
      {n:"표 알리기",k:"직접 해보기",h:"표를 CPU에게 알려 줘요",
       b:`<p>표를 만들었다고 CPU가 알지는 못해요. 커널이 <b>lgdt</b> 명령으로 표의 <b>시작 주소와 크기</b>를 CPU 안 GDTR 레지스터에 적어 줘요.</p>`,
       c:S=>ctl(range("진행","st",S.st,0,3,1,`${S.st+1} / 4`,"표 만들기","읽기")+range("칸 수","n",S.n,3,9,1,S.n+"칸","3칸","9칸"))+`<p>${STG[S.st]} 칸이 ${S.n}개면 GDTR에 적는 크기는 8×${S.n}−1 = <b>${8*S.n-1}</b>이에요.</p>`,
       r:`크기에서 1을 빼는 건 이 레지스터가 ‘마지막 바이트의 번호’를 적기 때문이에요.`,
       scene:S=>{ const t=S.st, g=part("kernel2Tbl","tb",-230,0,{n:S.n,rows:seq(S.n,i=>String(i)),w:100,h:150,hot:t===3?2:-1}), r=part("chip","gdtr",0,0,{text:"GDTR",m:t>=1?"acc":"off",fs:20}), c=part("chip","cs",230,0,{text:t>=2?"0x10":"CS",m:t>=2?"sun":"off",fs:22});
         return {B:[g,r,c],L:[above(g,"메모리 속 GDT"),above(r,t>=1?`크기 ${8*S.n-1}`:"비어 있어요",{tone:t>=1?"ok":"mute"}),under(r,"GDTR 레지스터"),under(c,"CS")],W:[{...link(g,r),flow:t===1?go2(1.4):t===3?{...go2(1.4),rev:1}:null},{...link(r,c),flow:t===3?{...go2(1.4),rev:1}:null}]}; }}
    ]};
})();

/* ───────── WALK 4단계 주소 변환 ───────── */
const WALK=(()=>{
  const NAMES=["PML4","PDPT","PD","PT"], SH=[39,30,21,12], X0=-200, DX=120;
  const idx=(a,k)=>Math.floor(a/2**SH[k])%512, off=a=>a%4096, hexs=(n,w=1)=>n.toString(16).padStart(w,"0");
  const sz=bits=>bits<20?`${2**(bits-10)} KiB`:bits<30?`${2**(bits-20)} MiB`:bits<40?`${2**(bits-30)} GiB`:`${2**(bits-40)} TiB`;
  const hi=a=>a>=2**47;
  // 가짜 표: 표 주소와 칸 값은 주소에서 계산해 만들어요(같은 주소는 늘 같은 결과)
  const walk=(a,gap=-1)=>{ const path=[], rows=[]; let base=0x1a2000; for(let k=0;k<4;k++){ const i=idx(a,k); if(k===gap){ rows.push({k,i,base,e:0,ok:0}); break; } path.push(i); const next=0x1000*(1+hash(k+":"+path.join(","))%0x7ffff); rows.push({k,i,base,e:next|(hi(a)&&k===3?0x63:0x67),ok:1,next}); base=next; }
    return {rows,phys:base+off(a),done:rows.length===4&&rows[3].ok}; };
  const full=a=>(hi(a)?"ffff":"0000")+hexs(a,12);
  const parse=t=>{ let s=t.trim().replace(/^0x/i,"").replace(/_/g,""); if(!/^[0-9a-f]{1,16}$/i.test(s)) return "16진수만 넣어요 (최대 16자리)"; if(s.length>12){ s=s.padStart(16,"0"); const n=parseInt(s.slice(4),16); if(!(s.slice(0,4).toLowerCase()===(hi(n)?"ffff":"0000"))) return "위쪽 16비트는 47번 비트와 같아야 해요 (비정규 주소)"; return n; } return parseInt(s,16); };
  const walkScene=(S,o={})=>{ const a=S.a, st=o.stage??5, g=o.gap??-1, w=walk(a,g), B=[], L=[], W=[];
    const cr3=part("chip","cr3",X0-130,0,{text:"CR3",m:"acc",fs:24}); B.push(cr3);
    const T=seq(4,k=>{ const r=w.rows[k], live=st>k&&r&&(g<0||k<=g), cutAt=r&&!r.ok&&st>k; return part("kernel2Tbl","t"+k,X0+k*DX,0,{n:8,hot:live?Math.floor(idx(a,k)/64):-1,bad:cutAt,st:live?"ok":"off",w:84,h:o.bits?64:130}); });
    B.push(...T);
    const fr=part("pack","fr",X0+4*DX,0,{w:70,d:70,h:o.big?60:34,m:w.done&&st>=5?"green":"off"}); B.push(fr);
    T.forEach((t,k)=>{ const r=w.rows[k], live=st>k&&r; L.push(under(t,NAMES[k],{tone:"mute"})); if(live) L.push(above(t,r.ok?`${r.i}번 칸`:"비었어요 (P=0)",{tone:r.ok?"sun":"bad"})); });
    const nodes=[cr3,...T,fr]; nodes.slice(1).forEach((b,j)=>{ const on=st>j&&(g<0||j<=g); W.push({...link(nodes[j],b,{gap:12}),tone:on?"sun":"road",flow:on&&!(j===4&&!w.done)?go2(1.4):null}); });
    const fl=o.bits?under:above;
    if(w.done&&st>=5) L.push(fl(fr,`물리 0x${hexs(w.phys)}`,{tone:"ok"})); else if(st>=5&&g>=0) L.push(fl(fr,"닿지 못해요",{tone:"bad"}));
    if(o.bits){ const f=seq(5,k=>({id:"bf"+k,x:X0+k*DX-(k<4?30:35),y:-150,z:0,w:k<4?60:70,d:40,h:24,face:k<4?String(idx(a,k)):"0x"+hexs(off(a)),fs:k<4?18:16,tone:["acc","sun","acc","sun","dark"][k]})); B.push(...f); f.forEach((b,k)=>W.push({p:[[b.x+b.w/2,-122,2],[b.x+b.w/2,-30,2]],tone:"road",arrow:1})); L.push({id:"bfl",x:X0-130,y:-150,z:0,dy:0,text:"주소 조각",tone:"mute"}); }
    return {B,L,W,V:[[0,-170,0],[0,120,0]]}; };
  // TLB 모형: 12쪽에 85%가 몰리고 나머지는 300쪽에 흩어지는 3,000번의 접근
  const SZ=[4,8,16,32,64], tlb=memo(n=>{ const r=rng(77), c=[]; let hit=0; for(let i=0;i<3000;i++){ const p=r()<.85?Math.floor(r()*12):12+Math.floor(r()*300), at=c.indexOf(p); if(at>=0){ hit++; c.splice(at,1); } c.unshift(p); if(c.length>n) c.pop(); } return hit; });
  const PG=[["4 KiB 쪽",12,4],["2 MiB 큰 쪽",21,3],["1 GiB 큰 쪽",30,2]];
  const FL=["존재(P)","쓰기(R/W)","사용자(U/S)","실행 금지(NX)"];
  const allow=S=>{ const r3=S.ring===0, ac=S.ac; if(r3&&!S.us) return [0,"사용자 허용 비트가 꺼져 있어 링 3은 못 들어가요."]; if(ac===1&&!S.rw) return [0,"쓰기 비트가 꺼져 있어요."]; if(ac===2&&S.nx) return [0,"실행 금지 비트가 켜져 있어요."]; return [1,"비트 검사를 모두 통과했어요."]; };
  return {id:"pagewalk",title:"4단계 주소 변환",sub:"가상 주소를 비트로 쪼개 표 4장을 차례로 넘기면 물리 주소가 나와요.",legend:"표 속 번호와 주소는 설명을 위해 계산해 만든 예시예요.",key:"페이지 표 PML4 CR3 TLB 페이지 폴트 가상 주소 물리 주소 큰 쪽",
    init:()=>({step:0,a:0x7f3a5c2b1e48,log:[{c:"note",t:"주소를 입력하고 엔터를 눌러 보세요."}],stg:0,lv:0,gap:0,rw:1,us:1,nx:0,ac:0,ring:0,tl:2,hp:0}),
    acts:{addr:(S,t)=>{ const r=parse(t); S.log=[...S.log.filter(l=>l.c!=="note"),{c:"cmd",t:t.trim()},typeof r==="number"?{c:"out",t:"→ "+full(r)}:{c:"err",t:r}].slice(-2); if(typeof r==="number") S.a=r; }},
    goals:[["주소를 9+9+9+9+12로 쪼개기",0],["표 4장 따라가기",1],["표 한 장은 512칸",2],["물리 주소 만들기",3],["칸의 권한 비트",4],["빈 칸이면 페이지 폴트",5],["TLB로 빠르게",6],["큰 쪽",7]],
    hud:S=>{ const s=S.step, a=S.a, w=walk(a); if(s===0) return [["가상 주소","0x"+hexs(a,12),0],["쪽 안 위치",off(a),1]]; if(s===1) return [["읽은 표",Math.min(4,S.stg)+" / 4",0],["다음",S.stg<4?NAMES[S.stg]:S.stg===4?"물리 주소":"끝",1]];
      if(s===2) return [["표 한 장","4,096바이트",0],["칸",`4096 ÷ 8 = 512개`,1]]; if(s===3) return [["물리 주소",w.done?"0x"+hexs(w.phys):"–",1],["읽은 표","4장",0]]; if(s===4){ const v=allow(S); return [["접근",v[0]?"허락":"막힘",1]]; }
      if(s===5) return [["빈 칸",S.gap?NAMES[S.gap-1]:"없음",0],["결과",S.gap?"페이지 폴트":"변환 성공",1]]; if(s===6){ const h=tlb(SZ[S.tl]); return [["TLB 적중",pct(h/3000),1],["평균 메모리 읽기",(1+4*(1-h/3000)).toFixed(2)+"번",0]]; } const p=PG[S.hp]; return [["표 읽기",p[2]+"장",0],["쪽 크기",sz(p[1]),1]]; },
    steps:[
      {n:"쪼개기",k:"직접 해보기",h:"주소 하나를 다섯 조각으로 쪼개요",
       b:`<p>우편번호처럼 48비트 가상 주소를 <b>9+9+9+9+12비트</b>로 나눠요. 앞 네 조각이 표 4장의 칸 번호예요.</p>`,
       c:S=>ctl(chips("예시 주소","addr",["0x7f3a5c2b1e48","0x401000","0xffff888012345000"])+term(S.log,"addr","주소 ▸"))+`<p>칸 번호: <b>${seq(4,k=>idx(S.a,k)).join(" · ")}</b>, 쪽 안 위치 <b>${off(S.a)}</b>.</p>`,
       r:`리눅스에서는 이 표 4장을 PGD, PUD, PMD, PTE라고 불러요.`,
       scene:S=>{ const a=S.a, W=[72,72,72,72,96], xs=[], x0=-220; let x=x0; W.forEach(w=>{ xs.push(x); x+=w+14; });
         const B=W.map((w,k)=>({id:"f"+k,x:xs[k],y:-30,z:0,w,d:60,h:36,face:k<4?String(idx(a,k)):"0x"+hexs(off(a)),fs:k<4?24:20,tone:["acc","sun","acc","sun","dark"][k]})), c=k=>xs[k]+W[k]/2;
         B.unshift({id:"f_h",x:x0-86,y:-30,z:0,w:60,d:60,h:36,face:hi(a)?"ffff":"0000",fs:17,tone:"ghost"});
         const nm=(k,t,x,dn,tone,dy)=>({id:"nm"+k,x,y:-30,z:dn?0:36,dy:dy??(dn?46:-30),text:t,tone});
         return {B,L:[nm(0,"PML4",c(0),0,"sun"),nm(1,"PDPT",c(1),0,"mute"),nm(2,"PD",c(2),0,"sun"),nm(3,"PT",c(3),0,"mute"),nm(4,"쪽 안",c(4),0,"sun"),nm(5,"부호",x0-56,0,"mute"),{...nm(6,"가상 주소",xs[0]-30,1,"ok",0),y:90,dy:20}]}; }},
      {n:"표 4장",k:"직접 해보기",h:"위에서 아래로 표를 하나씩 읽어요",legend:"표는 512칸을 8줄로 줄여 그렸어요.",
       b:`<p>CPU는 <b>CR3</b>이 가리키는 첫 표부터 읽어요. 칸에는 다음 표의 주소가 적혀 있고, 마지막 표의 칸에는 <b>실제 메모리 쪽</b>의 주소가 있어요.</p>`,
       c:S=>{ const a=S.a, w=walk(a), s=S.stg, t=s===0?"CR3이 첫 표(PML4)의 주소를 가리켜요.":s<5?`${NAMES[s-1]}의 <b>${idx(a,s-1)}번</b> 칸을 읽어요. 다음 표의 주소가 적혀 있어요.`:`쪽 주소 0x${hexs(w.rows[3].next)} + 위치 ${off(a)} = <b>물리 0x${hexs(w.phys)}</b>`; return ctl(range("읽은 표","stg",S.stg,0,5,1,s<5?`${s}장`:"끝","CR3만","물리 주소"))+`<p>${t}</p>`; },
       r:`CPU가 표를 읽는 일은 하드웨어가 알아서 해요. 커널은 표의 내용을 채우고 CR3만 알려 줘요.`,
       scene:S=>walkScene(S,{stage:S.stg})},
      {n:"512칸",k:"직접 해보기",h:"표 한 장에는 칸이 512개예요",
       b:`<p>표 한 장은 쪽 하나(4 KiB)와 같은 크기예요. 칸 하나가 8바이트라서 <b>4096 ÷ 8 = 512칸</b>이고, 칸 번호가 딱 9비트예요.</p>`,
       c:S=>{ const lv=S.lv, bits=[12,21,30,39][lv]; return ctl(picks("어느 표의 칸 하나일까요?","lv",["PT","PD","PDPT","PML4"],S.lv))+`<p>${["PT","PD","PDPT","PML4"][lv]} 칸 하나가 맡는 범위는 <b>${sz(bits)}</b>이고, 512칸이 모이면 ${sz(bits+9)}예요.</p>`; },
       r:`PML4 칸 512개가 맡는 범위를 모두 더하면 2의 48제곱, 곧 256 TiB예요.`,
       scene:S=>{ const hs=[12,21,30,39], B=chart(hs.map(b=>(b-6)*4),{sp:120,w:70,d:70,unit:1,id:"cv",tone:i=>i===S.lv?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,sz(hs[i]),{tone:i===S.lv?"sun":"mute"})).concat(B.map((b,i)=>under(b,["PT 칸","PD 칸","PDPT 칸","PML4 칸"][i]))) }; }},
      {n:"직접 변환",k:"직접 해보기",h:"주소를 넣어 물리 주소를 만들어요",
       b:`<p>16진수 가상 주소를 넣어 보세요. 위쪽 조각이 표 4장의 칸을 차례로 고르고, 마지막 쪽 주소에 <b>쪽 안 위치</b>를 더하면 물리 주소예요.</p>`,
       c:S=>{ const w=walk(S.a); return ctl(chips("예시 주소","addr",["0x7f3a5c2b1e48","0x401000","0xffff888012345000"])+term(S.log,"addr","주소 ▸"))+`<p>물리 주소 = 0x${hexs(w.rows[3].next)} + 0x${hexs(off(S.a))} = <b>0x${hexs(w.phys)}</b></p>`; },
       r:`위쪽 16비트는 47번 비트와 같아야 해요. 어긋나면 표를 읽기 전에 CPU가 예외를 내요.`,
       scene:S=>walkScene(S,{stage:5,bits:1})},
      {n:"권한 비트",k:"직접 해보기",h:"칸에는 권한 비트도 적혀 있어요",
       b:`<p>마지막 칸에는 주소 말고도 <b>스위치 비트</b>가 있어요. 그림의 네모를 눌러 켜고 끄며, 접근이 허락되는지 봐요.</p>`,
       c:S=>{ const v=allow(S); return ctl(picks("누가","ring",["링 3 프로그램","링 0 커널"],S.ring)+picks("무엇을","ac",["읽기","쓰기","실행"],S.ac))+`<p>${v[0]?"<b>허락</b>:":"<b>막힘</b>:"} ${v[1]}</p>`; },
       r:`쓰기를 막으면 프로그램 코드가 실수로 덮이지 않고, 실행을 막으면 데이터 쪽에 심은 코드가 돌지 못해요.`,
       scene:S=>{ const v=allow(S), bits=[["쓰기",S.rw,"rw"],["사용자",S.us,"us"],["실행금지",S.nx,"nx"]], B=bits.map(([n,x,k],i)=>({id:"pb"+k,x:-210+i*112-48,y:-26,z:0,w:96,d:52,h:x?44:24,face:`${n} ${x}`,fs:17,tone:x?"acc":"",hit:[k,1-x]})), p=part("kernel2Ring","ring",-330,0,{w:100,d:100,cur:S.ring?0:3}), c=part("chip","cpu",190,0,{text:S.ac===0?"읽기":S.ac===1?"쓰기":"실행",m:v[0]?"green":"bad",fs:22});
         return {B:[p,...B,c],L:[under(p,S.ring?"링 0":"링 3"),above(B[1],"칸 속 비트 (눌러 보세요)",{tone:"mute",dy:-70}),above(c,v[0]?"허락":"막힘",{tone:v[0]?"ok":"bad"})],W:[{p:[[-150,0,2],[135,0,2]],tone:v[0]?"road":"cut",flow:v[0]?go2(1.4,"green"):null}]}; }},
      {n:"빈 칸",k:"직접 해보기",h:"칸이 비어 있으면 어떻게 될까요?",
       b:`<p>칸의 <b>존재 비트(P)</b>가 0이면 ‘이 주소엔 아무것도 없다’는 뜻이에요. CPU는 거기서 멈추고 <b>페이지 폴트</b>라는 예외를 내요.</p>`,
       c:S=>{ const g=S.gap; return ctl(picks("어느 칸이 비었을까요?","gap",["없음","PML4","PDPT","PD","PT"],S.gap))+`<p>${g?`${NAMES[g-1]}의 ${idx(S.a,g-1)}번 칸이 비어 있어서 <b>페이지 폴트</b>예요. 뒤의 표는 읽지도 못해요.`:"모든 칸이 차 있어서 물리 주소까지 닿아요."}</p>`; },
       r:`폴트가 난 주소는 CR2 레지스터에 적혀요. 커널이 이걸 보고 메모리를 새로 주기도 해요. 3장에서 이어져요.`,
       scene:S=>walkScene(S,{stage:5,gap:S.gap-1})},
      {n:"TLB",k:"직접 해보기",h:"한 번 본 변환을 기억해 둬요",legend:SIM+" 표를 CPU 캐시에 두지 않는 단순한 모형이에요.",
       b:`<p>매번 표를 4번 읽으면 너무 느려요. 그래서 CPU는 최근 변환을 <b>TLB</b>에 적어 둬요. 칸 수를 바꾸며 적중이 얼마나 느는지 봐요.</p>`,
       c:S=>{ const n=SZ[S.tl], h=tlb(n), r=h/3000; return ctl(range("TLB 칸 수","tl",S.tl,0,4,1,n+"칸","4칸","64칸"))+`<p>3,000번 중 <b>${num(h)}번</b> 적중(${pct(r)}). 놓치면 표를 4번 더 읽어서 평균 <b>${(1+4*(1-r)).toFixed(2)}번</b> 읽어요.</p>`; },
       r:`진짜 CPU의 TLB는 칸 수도 구조도 다르고, 표 내용도 캐시에 담아 놓침이 이만큼 아프지는 않아요.`,
       scene:S=>{ const v=SZ.map(n=>tlb(n)/3000), B=chart(v,{sp:100,w:60,d:60,unit:170,id:"tl",tone:i=>i===S.tl?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,pct(v[i]),{tone:i===S.tl?"sun":"mute"})).concat(B.map((b,i)=>under(b,SZ[i]+"칸")))}; }},
      {n:"큰 쪽",k:"직접 해보기",h:"쪽을 크게 잡으면 표를 덜 읽어요",
       b:`<p>PD나 PDPT의 칸에서 <b>PS 비트</b>를 켜면 그 칸이 바로 큰 쪽(2 MiB, CPU가 지원하면 1 GiB)을 가리켜요. 아래 표가 필요 없어져요.</p>`,
       c:S=>{ const p=PG[S.hp], cnt=2**30/2**p[1]; return ctl(picks("쪽 크기","hp",PG.map(x=>x[0]),S.hp))+`<p>표를 <b>${p[2]}장</b>만 읽어요. 1 GiB를 덮는 데 TLB 칸이 <b>${num(cnt)}개</b>면 돼요. 대신 작게 쓰고 싶어도 덩이째 줘야 해요.</p>`; },
       r:`데이터베이스처럼 메모리를 크게 쓰는 프로그램에 도움이 돼요. 리눅스에서는 투명 거대 쪽이나 hugetlb로 써요.`,
       scene:S=>{ const p=PG[S.hp], w=walk(S.a), B=[], L=[], W=[], cr3=part("chip","cr3",X0-130,0,{text:"CR3",m:"acc",fs:24}); B.push(cr3);
         const T=seq(4,k=>part("kernel2Tbl","t"+k,X0+k*DX,0,{n:8,hot:k<p[2]?Math.floor(idx(S.a,k)/64):-1,st:k<p[2]?"ok":"off",w:84,h:130})); B.push(...T);
         const fr=part("pack","fr",X0+4*DX,0,{w:60+(p[1]-12)*2,d:60+(p[1]-12)*2,h:34+(p[1]-12)*2,m:"green"}); B.push(fr);
         T.forEach((t,k)=>L.push(under(t,NAMES[k],{tone:"mute"}))); L.push(above(T[p[2]-1],S.hp?"여기서 끝 (PS=1)":"마지막 표",{tone:"sun"}),above(fr,p[0],{tone:"ok"}));
         const nodes=[cr3,...T,fr]; W.push(link(cr3,T[0],{gap:12,flow:go2(1.4)})); for(let j=1;j<p[2];j++) W.push({...link(T[j-1],T[j],{gap:12}),flow:go2(1.4)}); W.push({p:[[T[p[2]-1].x+84+12,0,2],[fr.x-12,0,2]],tone:"road",flow:go2(1.4)});
         return {B,L,W,V:[[0,-120,0],[0,120,0]]}; }}
    ]};
})();

/* ───────── PAGEALLOC 초기 메모리에서 페이지 할당까지 ───────── */
const PAGEALLOC=(()=>{
  const REG=[["펌웨어",1],["커널",2],["램디스크",1],["빈 메모리",58],["장치·ACPI",2]], HT=[40,44,38,104,40], TRUE=[0,0,0,1,0];
  const GIB=[1,2,4,8,16,32], REQ=[3,5,9,16,33], ORD=seq(6,o=>`${4<<o} KiB`);
  const hx=(v,w=1)=>v.toString(16).padStart(w,"0");
  const fresh=()=>({fl:[[],[],[],[0]],used:[],log:"8쪽짜리 덩이 하나로 시작해요."});
  const fix=(a,o)=>{ a.fl[o].sort((x,y)=>x-y); };
  const alloc=(a,o)=>{ let k=o; while(k<=3&&!a.fl[k].length) k++; if(k>3){ a.log=`${1<<o}쪽 덩이가 없어요.`; return; } const s=a.fl[k].shift(), k0=k; let n=0; while(k>o){ k--; a.fl[k].push(s+(1<<k)); fix(a,k); n++; } a.used.push({s,o}); a.log=n?`${1<<k0}쪽을 ${n}번 쪼갰어요.`:`${1<<o}쪽을 그대로 내줬어요.`; };
  const free=(a,i)=>{ const [u]=a.used.splice(i,1); if(!u) return; let s=u.s, o=u.o; while(o<3){ const b=s^(1<<o), at=a.fl[o].indexOf(b); if(at<0) break; a.fl[o].splice(at,1); s=Math.min(s,b); o++; } a.fl[o].push(s); fix(a,o); a.log=`${1<<u.o}쪽 반납. `+(o>u.o?`합쳐서 ${1<<o}쪽이 됐어요.`:"짝꿍이 쓰는 중이에요."); };
  const blocks=a=>[...a.fl.flatMap((l,o)=>l.map(s=>({s,o,u:-1}))),...a.used.map((u,i)=>({s:u.s,o:u.o,u:i}))].sort((x,y)=>x.s-y.s);
  const mem=S=>{ const bad=REG.map((_,i)=>(S.mask>>i&1)!==TRUE[i]), use=REG.reduce((t,r,i)=>t+(S.mask>>i&1?r[1]:0),0); return {bad,use}; };
  const ZN=[["여유 있어요","free가 충분해서 바로 내줘요."],["조금 줄었어요","아직 낮은 경계(low) 위라서 정리 일꾼은 쉬고 있어요."],["정리 시작","낮은 경계 아래예요. <b>kswapd</b>가 깨어나 뒤에서 되찾아요."],["직접 정리","최소 경계(min) 아래예요. 요청한 프로세스가 <b>직접</b> 되찾느라 느려져요."],["OOM 킬러","되찾을 게 없어요. 커널이 프로세스 하나를 골라 <b>끝내요</b>."]];
  const zone=S=>{ const f=100-S.used; return f>=20?0:f>=15?1:f>=10?2:S.rec?3:4; };
  return {id:"pagealloc",title:"초기 메모리에서 페이지 할당까지",sub:"부팅 직후엔 단순한 장부로, 그 뒤엔 2의 거듭제곱 덩이로 메모리를 나눠 줘요.",legend:EX,key:"memblock 버디 할당자 페이지 ioremap fixmap OOM kswapd 워터마크",
    init:()=>({step:0,mask:31,gi:2,ar:fresh(),fr:0,rq:1,gs:1,me:0,sl:2,used:70,rec:1}),
    enter:S=>{ S.ar=fresh(); },
    changed:(S,k)=>{ if(k==="fr") free(S.ar,S.fr); },
    acts:{a0:S=>alloc(S.ar,0),a1:S=>alloc(S.ar,1),a2:S=>alloc(S.ar,2),a3:S=>alloc(S.ar,3),again:S=>{ S.ar=fresh(); }},
    goals:[["부팅 초기의 단순 장부",0],["쓸 수 있는 구간 표시하기",1],["페이지 단위로 쪼개기",2],["버디 쪼개기와 합치기",3],["요청에 맞는 덩이",4],["장치 주소 이어 쓰기",5],["고정 주소 칸",6],["메모리가 모자랄 때",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["쓰는 장부","memblock",0]]; if(s===1){ const m=mem(S); return [["쓸 수 있다고 표시",m.use+" MiB",0],["잘못 표시",m.bad.filter(Boolean).length+"곳",1]]; } if(s===2){ const g=GIB[S.gi]; return [["쪽 수",num(g*262144)+"개",0],["쪽 장부",g*16+" MiB",1]]; }
      if(s===3){ const a=S.ar, fr=a.fl.reduce((t,l,o)=>t+l.length*(1<<o),0), big=a.fl.findLastIndex(l=>l.length); return [["빈 쪽",fr+" / 8",0],["가장 큰 빈 덩이",big<0?"없음":(1<<big)+"쪽",1]]; }
      if(s===4){ const p=Math.ceil(REQ[S.rq]/4), o=Math.ceil(Math.log2(p)); return [["필요한 쪽",p+"쪽",0],["맞는 덩이",ORD[o],1]]; } if(s===5) return [["커널이 쓰는 주소",S.me?"가상 (매핑됨)":"물리 (그대로)",1]]; if(s===6) return [["슬롯",S.sl+"번",0]]; return [["쓴 메모리",S.used+"%",0],["지금 상태",ZN[zone(S)][0],1]]; },
    steps:[
      {n:"단순 장부",k:"개념",h:"부팅 직후엔 장부 두 쪽뿐이에요",
       b:`<p>부팅 직후엔 메모리를 나눠 주는 본격 관리자가 아직 없어요. 커널은 <b>memblock</b>이라는 단순한 장부로 시작해요.</p><p>장부는 두 쪽이에요. ‘쓸 수 있는 구간’과 ‘이미 맡은 구간’.</p>`,
       r:`memblock은 구간 목록만 가진 아주 단순한 방식이에요. 부팅이 끝나갈 즈음 본격 관리자에게 넘겨줘요.`,
       scene:()=>{ const p=part("pad","pad",0,70,{w:500,d:100,h:6}), B=REG.map((r,i)=>part("bar","r"+i,-200+i*100,70,{z:6,w:70,d:64,h:HT[i],m:TRUE[i]?"green":"navy"})), d1=part("doc","d1",-90,-120,{h:56}), d2=part("doc","d2",110,-120,{h:56,m:"sun"});
         return {B:[p,...B,d1,d2],L:[above(d1,"쓸 수 있는 구간 장부",{tone:"ok"}),above(d2,"맡은 구간 장부",{tone:"sun"}),above(B[3],"빈 메모리",{tone:"ok"}),under(p,"메모리 한 줄")]}; }},
      {n:"지도",k:"직접 해보기",h:"어디를 써도 되는지 표시해요",legend:"메모리 64 MiB와 구간 크기는 설명을 위한 예시예요. 그림은 크기에 비례하지 않아요.",
       b:`<p>펌웨어가 메모리 지도를 알려 줘요. 커널은 <b>쓸 수 있는 구간</b>만 장부에 올려야 해요. 막대를 눌러 쓸 수 있는지 표시해 봐요.</p>`,
       c:S=>{ const m=mem(S), i=m.bad.findIndex((b,k)=>b&&!TRUE[k]), j=m.bad.findIndex((b,k)=>b&&TRUE[k]); return ctl(`<p class="lb">초록은 쓸 수 있음, 남색은 예약이에요.</p>`)+`<p>${i>=0?`<b>${REG[i][0]}</b>를 쓸 수 있다고 했어요. 덮어쓰면 큰일나요.`:j>=0?`빈 메모리를 예약해서 ${REG[3][1]} MiB를 놀리고 있어요.`:`딱 맞아요! 쓸 수 있는 메모리는 <b>${m.use} MiB</b>예요.`}</p>`; },
       r:`진짜 지도는 펌웨어가 구간별 종류(쓸 수 있음, 예약, ACPI 등)로 알려 줘요.`,
       scene:S=>{ const m=mem(S), p=part("pad","pad",0,0,{w:500,d:100,h:6}), B=REG.map((r,i)=>part("bar","r"+i,-200+i*100,0,{z:6,w:70,d:64,h:HT[i],m:m.bad[i]&&(S.mask>>i&1)?"bad":S.mask>>i&1?"green":"navy",hit:["mask",S.mask^1<<i]}));
         return {B:[p,...B],L:B.map((b,i)=>(i%2?under:above)(b,`${REG[i][0]} ${REG[i][1]} MiB`,{tone:m.bad[i]?"bad":"mute"}))}; }},
      {n:"쪽으로",k:"직접 해보기",h:"메모리를 4 KiB 쪽으로 쪼개요",legend:"쪽 장부는 보통 64바이트 안팎이라고 보고 계산한 예시예요(버전마다 달라요).",
       b:`<p>커널은 메모리를 <b>쪽(page)</b>이라는 4 KiB 조각으로 세어요. 쪽마다 장부 한 줄이 필요해서, 메모리가 클수록 장부도 커져요.</p>`,
       c:S=>{ const g=GIB[S.gi], pg=g*262144; return ctl(range("메모리 크기","gi",S.gi,0,5,1,g+" GiB","1 GiB","32 GiB"))+`<p>${g} GiB ÷ 4 KiB = <b>${num(pg)}쪽</b>. 쪽마다 64바이트면 장부는 <b>${g*16} MiB</b>예요.</p>`; },
       r:`장부 크기는 메모리의 1.5% 안팎이에요. 메모리가 아주 큰 서버에서는 이 장부도 신경 써서 관리해요.`,
       scene:S=>{ const B=chart(GIB.map(g=>g*16),{sp:124,w:56,d:60,unit:.3,id:"pg",tone:i=>i===S.gi?"sun":"acc"}); return {B,L:[above(B[S.gi],GIB[S.gi]*16+" MiB",{tone:"sun"})].concat(B.map((b,i)=>under(b,GIB[i]+" GiB")))}; }},
      {n:"버디",k:"직접 해보기",h:"2의 거듭제곱 덩이로 쪼개고 합쳐요",legend:"쪽 8개로 줄여 그렸어요. 실제는 보통 1024개까지예요.",
       b:`<p>덩이는 2의 거듭제곱으로만 줘요. 큰 덩이는 <b>쪼개고</b>, 돌려받으면 <b>짝꿍</b>과 <b>합쳐요</b>.</p>`,
       c:S=>ctl(act("a0","1쪽")+act("a1","2쪽")+act("a2","4쪽")+act("a3","8쪽")+act("again","처음",1))+`<p>${S.ar.log}</p>`,
       r:`짝꿍 번호는 XOR로 바로 찾아요.`,
       scene:S=>{ const a=S.ar, bs=blocks(a), p=part("pad","pad",0,0,{w:480,d:90,h:6}), B=bs.map(b=>part("pack",`b${b.s}_${b.o}_${b.u<0?"f":"u"}`,-208+(b.s+(1<<b.o)/2)*52,0,{z:6,w:(1<<b.o)*52-8,d:60,h:34,text:String(1<<b.o),fs:17,m:b.u<0?"green":"sun",...(b.u>=0?{hit:["fr",b.u]}:{})}));
         return {B:[p,...B],L:[under(p,"초록: 비어 있음 · 노랑: 쓰는 중 (눌러서 돌려주기)"),{id:"lo",x:-224,y:0,z:6,dy:-40,text:"낮은 주소",tone:"mute"}]}; }},
      {n:"덩이 고르기",k:"직접 해보기",h:"요청에 맞는 덩이는 어느 것?",
       b:`<p>쪽 수로 올림한 뒤, 그 이상인 <b>가장 작은 2의 거듭제곱</b> 덩이를 줘요.</p>`,
       c:S=>{ const p=Math.ceil(REQ[S.rq]/4), o=Math.ceil(Math.log2(p)), g=S.gs, waste=(4<<o)-REQ[S.rq]; return ctl(picks("요청 크기","rq",REQ.map(x=>x+" KiB"),S.rq)+picks("내가 고른 덩이","gs",ORD,S.gs))+`<p>${p}쪽이 필요해요. ${g<o?"<b>모자라요</b>.":g>o?"<b>너무 커요</b>.":`<b>딱 맞아요</b>. ${waste} KiB 남아요.`}</p>`; },
       r:`덩이 안에 남는 곳을 ‘내부 단편화’라고 해요.`,
       scene:S=>{ const p=Math.ceil(REQ[S.rq]/4), o=Math.ceil(Math.log2(p)), g=S.gs, ok=g>=o, q=part("bar","rq",-130,0,{w:70,d:60,h:REQ[S.rq]*1.3,m:"sun"}), b=part("bar","bk",120,0,{w:90,d:70,h:(4<<g)*1.3,m:ok?(g===o?"green":"navy"):"bad"});
         return {B:[q,b],L:[above(q,REQ[S.rq]+" KiB",{tone:"sun"}),above(b,ORD[g],{tone:ok?(g===o?"ok":"mute"):"bad"}),under(q,"요청"),under(b,"고른 덩이")],V:[[0,0,170]]}; }},
      {n:"ioremap",k:"직접 해보기",h:"장치 주소를 커널 주소로 이어 써요",legend:"주소 값은 설명을 위해 고른 예시예요.",
       b:`<p>장치(예: 네트워크 카드)의 레지스터는 <b>물리 주소</b>에 있어요. 그런데 커널 코드는 <b>가상 주소</b>로만 읽어요. 그 사이를 <b>ioremap</b>이 이어 줘요.</p>`,
       c:S=>ctl(picks("레지스터를 읽는 방법","me",["물리 주소를 그대로 쓰기","ioremap으로 이어 쓰기"],S.me))+`<p>${S.me?"ioremap이 표에 칸을 만들어 줘서 가상 주소로 읽으면 <b>장치에 닿아요</b>. 캐시를 쓰지 않게 이어요.":"0xfebc0000을 가상 주소로 해석해요. 표에 이어진 곳이 없어 <b>페이지 폴트</b>예요."}</p>`,
       r:`그래서 장치 드라이버는 레지스터를 읽기 전에 늘 ioremap으로 가상 주소부터 받아요.`,
       scene:S=>{ const m=S.me, c=part("chip","cpu",-280,0,{text:"커널",m:"acc",fs:22}), t=part("kernel2Tbl","tb",-40,0,{n:4,hot:m?1:-1,st:m?"ok":"off",w:100,h:110,text:"표"}), d=part("hub","dv",220,0,{m:m?"green":"off",icon:"gear",st:m?"ok":"off"});
         return {B:[c,t,d],L:[above(c,m?"0xffffc90000001000":"0xfebc0000",{tone:"sun"}),under(c,"읽으려는 주소"),above(t,m?"ioremap이 만든 칸":"이어진 곳 없음",{tone:m?"ok":"bad"}),under(d,"장치 레지스터 (물리 0xfebc0000)")],W:[{...link(c,t,{gap:14}),flow:go2(1.4)},{...link(t,d,{gap:14}),tone:m?"road":"cut",flow:m?go2(1.4,"green"):null}]}; }},
      {n:"고정 주소",k:"직접 해보기",h:"컴파일할 때 정해 둔 주소 칸이에요",legend:"주소 값은 설명을 위한 예시예요. 위치는 구조와 버전마다 달라요.",
       b:`<p><b>fixmap</b>은 컴파일할 때 가상 주소가 미리 정해진 칸들이에요. 메모리 관리자가 아직 없는 부팅 초기에도 쓸 수 있어요.</p>`,
       c:S=>ctl(range("슬롯 번호","sl",S.sl,0,5,1,S.sl+"번","0번","5번"))+`<p>가상 주소 = 위쪽 끝 − ${S.sl} × 4096 = <b>0x${(0xffffffffff7ff000n-BigInt(S.sl)*4096n).toString(16)}</b></p>`,
       r:`슬롯마다 쓰임이 정해져 있어요. 초기 콘솔이나 장치 몇 개를 잠깐 이어 쓰는 데 알맞아요.`,
       scene:S=>{ const t=part("kernel2Tbl","tb",-110,0,{n:6,rows:seq(6,i=>`슬롯 ${i}`),w:150,h:160,hot:S.sl}), c=part("chip","dv",170,0,{text:"장치",m:"sun",fs:22});
         return {B:[t,c],L:[above(t,"fixmap 슬롯"),above(c,"물리 장치",{tone:"mute"})],W:[{...link(t,c,{gap:14}),flow:go2(1.4)}]}; }},
      {n:"메모리 부족",k:"직접 해보기",h:"쪽이 모자라면 어떻게 될까요?",legend:"경계 값(20%, 15%, 10%)은 설명을 위한 예시예요.",
       b:`<p>빈 쪽이 줄면 커널은 단계마다 다르게 움직여요. 메모리를 얼마나 썼는지 올려 보고, 되찾을 만한 메모리가 있는지도 골라 봐요.</p>`,
       c:S=>ctl(range("쓴 메모리","used",S.used,50,100,1,S.used+"%","50%","100%")+picks("되찾을 수 있는 메모리","rec",["거의 없어요","파일 캐시가 많아요"],S.rec))+`<p><b>${ZN[zone(S)][0]}</b>: ${ZN[zone(S)][1]}</p>`,
       r:`파일 캐시는 디스크 내용을 메모리에 둔 것이라 비워도 다시 읽으면 돼요. 그래서 먼저 되찾아요.`,
       scene:S=>{ const z=zone(S), b=part("bucket","mem",-250,0,{n:Math.min(10,Math.round(S.used/10)),max:10}), k=part("chip","ks",-20,0,{text:"kswapd",m:z===2||z===3?"sun":"off",fs:15}), p=part("person","pr",230,0,{m:z===4?"off":"acc",h:60});
         return {B:[b,k,p],L:[under(b,`쓴 메모리 ${S.used}%`),above(k,z===2?"되찾는 중":z===3?"직접 정리":"쉬는 중",{tone:z===2||z===3?"sun":"mute"}),above(p,z===4?"끝났어요 (OOM)":"프로세스",{tone:z===4?"bad":"mute"})],W:[{...link(b,k,{gap:14}),flow:z===2||z===3?{...go2(1.4),rev:1}:null},{...link(k,p,{gap:14}),tone:z===4?"cut":"road"}]}; }}
    ]};
})();
