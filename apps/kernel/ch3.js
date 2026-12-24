"use strict";
/* ═════════ 3장 인터럽트와 예외, 그리고 시간 ═════════ */

// 새 부품: 칸이 가로세로로 늘어선 표. sel 칸은 솟아오르고, lit 칸은 파랗게, zone보다 앞 칸은 보라색, bad 칸은 빨갛게 보여요.
ART.kernel3Grid=(w,d,h,o)=>{
  const nc=o.cols||16, nr=o.rows||16, m=mat(o,"white"), cw=(w-8)/nc, ch=(d-8)/nr, lit=new Set(o.lit||[]); let s=cube(0,0,0,w,d,h,m);
  for(let r=0;r<nr;r++) for(let c=0;c<nc;c++){ const i=r*nc+c, f=lit.has(i)?"var(--acc)":i<(o.zone||0)?"#cbb9ee":"#f4f7fb"; s+=onT(4+c*cw+.5,4+r*ch+.5,cw-1,ch-1,h,f); }
  for(const [k,mm] of [[o.sel,MAT.sun],[o.bad,MAT.bad]]) if(k>=0){ const r=Math.floor(k/nc), c=k%nc; s+=cube(4+c*cw,4+r*ch,h,cw,ch,7,mm); }
  return s;
};
SIZE.kernel3Grid=[160,160,14];

/* ───────── 1. 인터럽트 서술자 표 ───────── */
const IDTLOOK=(()=>{
  const hx=(v,n=2)=>v.toString(16).toUpperCase().padStart(n,"0");
  const VEC=[[0,"나누기 오류"],[14,"페이지 폴트"],[32,"타이머"],[33,"키보드"]];
  const FIELD=[["처리기 주소","처리기 함수가 시작되는 64비트 주소예요. CPU는 여기로 뛰어요.","주소",170],["구역 번호","그 함수를 어느 코드 구역에서 실행할지 알려 줘요. 보통 커널 코드 구역이에요.","구역",76],["종류","인터럽트 게이트는 들어갈 때 인터럽트를 잠시 꺼 줘요. 트랩 게이트는 끄지 않아요.","종류",76],["권한","프로그램이 int 명령으로 이 칸을 직접 부를 수 있는지 정해요. 장치가 부를 때는 보지 않아요.","권한",76],["있음","이 칸이 쓰이는지 나타내요. 쓰지 않는 칸을 부르면 CPU가 예외를 일으켜요.","있음",56]];
  const NM={0:"나누기 오류",1:"디버그",2:"NMI",3:"중단점",6:"잘못된 명령",8:"이중 폴트",13:"일반 보호",14:"페이지 폴트"};
  const CNT=[32,64,128,256], NAMES=["SS","RSP","RFLAGS","CS","RIP","오류 코드"];
  const POPS=["아직 꺼내지 않았어요. 쌓인 5개가 그대로예요.","RIP가 돌아와요. 어디서 이어 달릴지 알아요.","CS가 돌아와요. 원래 권한(링)으로 돌아가요.","RFLAGS가 돌아와요. 인터럽트 켬 같은 상태가 복원돼요.","RSP가 돌아와요. 프로그램 스택 자리를 찾았어요.","SS까지 돌아왔어요. 프로그램이 이어서 달려요."];
  const stack=(S,n,x,from)=>{ const base=part("pad","kp",x,0,{w:120,d:110,h:8,m:"steel"}), kw=from?[{...part("pack","kw",x,0,{w:90,d:70,h:34,m:"navy",text:"커널 일",fs:15}),z:8}]:[], z0=8+(from?36:0), fr=seq(n,i=>({...part("pack","f"+i,x,0,{w:84,d:62,h:20,m:i===4?"sun":i===5?"bad":"card",text:NAMES[i],fs:14}),z:z0+i*21})); return {base,kw,fr}; };
  return {id:"idtlook",title:"인터럽트 서술자 표(IDT)",sub:"번호 하나로 처리기를 찾아가는 256칸 표예요.",legend:EX,key:"IDT 인터럽트 서술자 벡터 게이트 IDTR iret 인터럽트 스택 lidt",
    init:()=>({step:0,n:14,v:1,f:0,from:0,err:0,pop:0,cnt:1,vn:14}),
    goals:[["사건 번호와 IDT",0],["번호로 칸 찾기",1],["처리기로 가는 길",2],["칸에 적힌 것",3],["번호 영역",4],["스택 갈아타기",5],["돌아오는 법",6],["표를 CPU에 알리기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["표 칸 수","256개",0]];
      if(s===1) return [["번호",S.n,0],["칸 위치","+0x"+hx(S.n*16,3),1]];
      if(s===2) return [["번호",VEC[S.v][0],0],["처리기",VEC[S.v][1],1]];
      if(s===3) return [["칸 크기","16바이트",0],["고른 항목",FIELD[S.f][2],1]];
      if(s===4) return [["번호",S.n,0],["영역",S.n<32?"CPU 사건":"장치·소프트웨어",1]];
      if(s===5) return [["쌓인 값",(5+S.err)+"개",0],["크기",(5+S.err)*8+"바이트",1]];
      if(s===6) return [["남은 값",(5-S.pop)+"개",0],["프로그램",S.pop===5?"다시 달림":"멈춤",1]];
      return [["표 크기",CNT[S.cnt]*16+"바이트",0],["번호 "+S.vn,S.vn<CNT[S.cnt]?"표 안":"표 밖",1]]; },
    steps:[
      {n:"사건과 표",k:"개념",h:"사건 번호로 표 칸을 찾아요",
       b:`<p>119는 사건마다 출동할 곳이 정해져 있어요. CPU도 사건마다 <b>번호</b>(벡터)를 받고, <b>IDT</b>라는 표에서 그 칸을 찾아 처리기로 가요.</p><p>인터럽트가 무엇인지는 운영체제 앱에서 배웠어요.</p>`,
       r:`코어마다 이 표가 어디 있는지 알려 줘야 해요. 보통은 같은 표를 코어들이 함께 써요.`,
       scene:()=>{ const ev=part("pack","ev",-300,0,{m:"bad",text:"사건",fs:15}), cpu=part("chip","cpu",-150,0,{icon:"bolt"}), g=part("kernel3Grid","idt",40,0,{w:150,d:150,sel:-1,zone:32}), h=part("server","hd",250,0,{h:84,m:"acc"});
         return {B:[ev,cpu,g,h],L:[above(ev,"사건 발생",{tone:"bad"}),under(cpu,"번호를 받아요"),above(g,"IDT 표",{tone:"sun"}),under(h,"처리기 함수")],W:[{...link(ev,cpu),flow:go2(1.4,"bad",2)},{...link(cpu,g),flow:go2(1.4,"sun",2)},{...link(g,h),flow:go2(1.6,"sun",2)}]}; }},
      {n:"칸 찾기",k:"직접 해보기",h:"번호 × 16이 칸의 위치예요",legend:"표 크기와 칸 위치는 계산한 값이에요.",
       b:`<p>칸 하나는 <b>16바이트</b>예요. 그래서 번호가 정해지면 표 시작에서 <b>번호 × 16</b>만큼 떨어진 곳이 그 칸이에요.</p>`,
       c:S=>ctl(range("사건 번호","n",S.n,0,255,1,S.n,"0","255"))+`<p>칸 ${S.n} = 시작 + ${S.n} × 16 = <b>+0x${hx(S.n*16,3)}</b>(${num(S.n*16)}바이트 뒤)예요. 그림에서는 ${(S.n>>4)+1}줄 ${(S.n&15)+1}번째예요.</p>`,
       r:`칸 256개 × 16바이트 = 4,096바이트라서 4 KiB 한 쪽에 딱 들어가요.`,
       scene:S=>{ const g=part("kernel3Grid","idt",-70,0,{w:200,d:200,sel:S.n}), base=part("pad","bs",230,0,{w:100,d:100,h:4}), bar={...part("bar","ofs",230,0,{w:50,d:50,h:6+S.n/255*150,m:"sun",grow:1}),z:4};
         return {B:[g,base,bar],L:[above(g,`칸 ${S.n}`,{tone:"sun"}),under(g,"IDT 256칸"),above(bar,`+0x${hx(S.n*16,3)}`,{tone:"sun"}),under(base,"표 시작에서 거리")],V:[[230,0,170]]}; }},
      {n:"처리기로",k:"직접 해보기",h:"칸을 따라 처리기로 가요",legend:"32번과 33번은 예시예요. 장치 번호는 운영체제가 정해요.",
       b:`<p>칸에는 처리기 함수의 주소가 적혀 있어요. 사건을 고르면 선이 그 칸에서 처리기로 이어져요.</p>`,
       c:S=>ctl(picks("사건","v",VEC.map(v=>`${v[1]} (${v[0]}번)`),S.v))+`<p>번호 <b>${VEC[S.v][0]}</b> → 칸 ${VEC[S.v][0]} → <b>${VEC[S.v][1]} 처리기</b>예요. ${S.v<2?"CPU가 스스로 일으킨 사건이에요.":"장치가 부른 사건이에요."}</p>`,
       r:`처리기는 커널 안의 평범한 함수예요. 번호가 다르면 선이 다른 함수로 이어져요.`,
       scene:S=>{ const n=VEC[S.v][0], cpu=part("chip","cpu",-320,0,{icon:"bolt"}), g=part("kernel3Grid","idt",-110,0,{w:150,d:150,sel:n}), hs=VEC.map((v,i)=>part("server","h"+i,240,(i-1.5)*100,{w:60,d:54,h:56,n:2,m:i===S.v?"sun":"navy"}));
         return {B:[cpu,g,...hs],L:[above(cpu,`번호 ${n}`,{tone:"sun"}),above(g,`칸 ${n}`,{tone:"sun"}),...hs.map((h,i)=>(i%2?under:above)(h,VEC[i][1]+" 처리기",{tone:i===S.v?"":"mute"}))],W:[{...link(cpu,g),flow:go2(1.2,"sun",2)},...hs.map((h,i)=>({...link(g,h,{at:70}),tone:i===S.v?"sun":"mute",flow:i===S.v?go2(1.4,"sun",2):null}))]}; }},
      {n:"칸 안",k:"직접 해보기",h:"16바이트 칸에 적힌 것",legend:"칸의 모양은 단순하게 줄여 그렸어요.",
       b:`<p>칸에는 처리기 주소만 있는 게 아니에요. 몇 가지가 더 적혀 있고 CPU가 모두 읽어요. 항목을 눌러 보세요.</p>`,
       c:S=>ctl(picks("칸의 부분","f",FIELD.map(f=>f[0]),S.f))+`<p>${FIELD[S.f][1]}</p>`,
       r:`실제 칸은 주소가 세 토막으로 나뉘어 있어요. 앱은 항목만 알아보기 쉽게 그렸어요.`,
       scene:S=>{ let x=-243; const B=FIELD.map((f,i)=>{ const b={id:"fd"+i,x,y:-30,z:0,w:f[3],d:60,h:34,face:f[2],tone:i===S.f?"sun":"",hit:["f",i]}; x+=f[3]+8; return b; });
         return {B,L:[above(B[S.f],FIELD[S.f][0],{tone:"sun"}),{id:"tot",x:0,y:120,z:0,dy:30,text:"한 칸 = 16바이트",tone:"mute"}]}; }},
      {n:"번호 영역",k:"직접 해보기",h:"앞쪽 32개는 CPU 몫이에요",
       b:`<p>0~31번은 CPU가 자기 사건용으로 정해 둔 번호예요. 32번부터는 운영체제가 장치와 소프트웨어에 나눠 써요.</p>`,
       c:S=>ctl(range("번호","n",S.n,0,255,1,S.n,"0","255"))+`<p>${S.n<32?`<b>${S.n}번</b>은 CPU 사건 영역이에요. ${NM[S.n]?NM[S.n]+" 사건이 와요.":"지금은 따로 쓰이지 않는 예약 번호예요."}`:`<b>${S.n}번</b>은 운영체제가 정한 영역이에요. ${S.n===128?"리눅스 x86에서 옛 프로그램이 시스템 콜을 부를 때 쓰던 번호(int 0x80)예요.":"장치나 소프트웨어 사건이 와요."}`}</p>`,
       r:`0~31번 가운데 안 쓰는 번호도 있어요. 그래도 장치에는 나눠 주지 않고 비워 둬요.`,
       scene:S=>{ const g=part("kernel3Grid","idt",20,0,{w:230,d:230,sel:S.n,zone:32}), a=part("pack","sw0",-290,-70,{m:"violet",w:40,d:40,h:24}), b=part("pack","sw1",-290,70,{m:"white",w:40,d:40,h:24});
         return {B:[a,b,g],L:[above(g,S.n<32?"0~31번: CPU 사건용":"32~255번: 장치·소프트웨어용",{tone:"sun"}),under(a,"0~31 CPU 사건"),under(b,"32~255 나머지")]}; }},
      {n:"스택 갈아타기",k:"직접 해보기",h:"돌아갈 길을 스택에 적어요",legend:"스택 한 칸은 8바이트예요. 64비트 x86 기준이에요.",
       b:`<p>사건이 오면 CPU가 <b>돌아올 정보</b>를 스택에 쌓아요. 프로그램에서 왔다면 <b>커널 스택</b>으로 먼저 갈아타요.</p>`,
       c:S=>{ const n=5+S.err; return ctl(picks("사건이 온 때","from",["프로그램 실행 중","커널 실행 중"],S.from)+GAP+picks("사건","err",["코드 없음(나누기)","코드 있음(페이지 폴트)"],S.err))+`<p>${S.from?"이미 커널 스택이라 그대로 쌓아요.":"CPU가 <b>커널 스택</b>으로 갈아타고 쌓아요."} ${n}개 × 8 = <b>${n*8}바이트</b>예요.</p>`; },
       r:`갈아탈 커널 스택 자리는 CPU가 TSS라는 표에서 읽어요.`,
       scene:S=>{ const n=5+S.err, us=part("pad","us",-180,0,{w:120,d:110,h:8,m:"white",st:S.from?"off":"ok"}), u1=[0,1].map(i=>({...part("pack","ud"+i,-180,0,{w:80,d:60,h:20,m:"card",text:"프로그램",fs:13}),z:8+i*21})), k=stack(S,n,120,S.from), top=k.fr.at(-1);
         return {B:[us,...(S.from?[]:u1),k.base,...k.kw,...k.fr],L:[under(us,"프로그램 스택",{tone:S.from?"mute":""}),under(k.base,"커널 스택"),above(top,`${n}개 × 8 = ${n*8}바이트`,{tone:"sun"})],W:S.from?[]:[{...link(us,k.base,{z:10}),flow:go2(1.3,"sun",2)}],V:[[120,0,180]]}; }},
      {n:"돌아오기",k:"직접 해보기",h:"iret으로 하나씩 되돌려요",
       b:`<p>처리기가 끝나면 <b>iret</b> 명령이 쌓인 값을 꺼내 하던 일로 돌아가요. 슬라이더로 꺼내는 순서를 따라가 봐요.</p>`,
       c:S=>ctl(range("꺼낸 값","pop",S.pop,0,5,1,S.pop+"개","0개","5개"))+`<p>${POPS[S.pop]}</p>`,
       r:`iret은 실제로는 명령 하나예요. 천천히 보려고 나눠 그렸어요. 오류 코드는 그 전에 걷어 내요.`,
       scene:S=>{ const k=stack(S,5-S.pop,70,0), lap=part("laptop","lap",-250,0,{ui:S.pop===5?"web":"wait",w:96,d:72,h:74}), top=k.fr.at(-1)||k.base;
         return {B:[lap,k.base,...k.fr],L:[above(lap,S.pop===5?"다시 달려요":"멈춰 있어요",{tone:S.pop===5?"ok":"mute"}),under(k.base,"커널 스택"),above(top,S.pop<5?`남은 값 ${5-S.pop}개`:"비었어요",{tone:"sun"})],W:[{...link(k.base,lap),tone:S.pop===5?"sun":"mute",flow:S.pop===5?go2(1.2,"green",2):null}]}; }},
      {n:"표 알리기",k:"직접 해보기",h:"표의 위치와 크기를 CPU에 알려요",
       b:`<p>CPU는 표가 어디 있는지 몰라요. 커널이 <b>IDTR</b> 레지스터에 시작 주소와 크기를 적어 줘요(lidt 명령). 크기 밖 번호는 막혀요.</p>`,
       c:S=>{ const c=CNT[S.cnt], ok=S.vn<c; return ctl(picks("표에 담은 칸 수","cnt",CNT.map(v=>v+"칸"),S.cnt)+GAP+range("들어온 번호","vn",S.vn,0,255,1,S.vn,"0","255"))+`<p>크기 값은 ${c} × 16 − 1 = <b>${c*16-1}</b>이에요. ${ok?`번호 ${S.vn}은 표 안이라 칸을 찾아요.`:`번호 ${S.vn}은 표 밖이라 CPU가 <b>예외</b>를 일으켜요(일반 보호).`}</p>`; },
       r:`리눅스는 보통 256칸을 모두 채워 둬요. 칸 수를 줄이면 표 밖 번호가 예외가 돼요.`,
       scene:S=>{ const c=CNT[S.cnt], ok=S.vn<c, ch=part("chip","tr",-250,0,{text:"IDTR",fs:20}), g=part("kernel3Grid","idt",70,0,{w:200,d:200,lit:seq(c,i=>i),sel:ok?S.vn:-1,bad:ok?-1:S.vn});
         return {B:[ch,g],L:[above(ch,"시작 주소 + 크기",{tone:"sun"}),under(ch,"CPU 안"),above(g,ok?`칸 ${S.vn}을 찾았어요`:`번호 ${S.vn}: 표 밖!`,{tone:ok?"ok":"bad"}),under(g,`파란 칸 ${c}개가 표 안`)],W:[{...link(ch,g),flow:go2(1.4,"sun",2)}]}; }}
    ]};
})();

/* ───────── 2. 예외와 페이지 폴트 ───────── */
const EXCEPT=(()=>{
  const hx=(v,n=2)=>v.toString(16).toUpperCase().padStart(n,"0");
  const KINDS=["폴트","트랩","어보트"];
  const KD=["고칠 수 있는 실수예요. 고친 뒤 <b>같은 명령</b>을 다시 해요. 페이지 폴트가 대표예요.","명령이 끝난 <b>다음 명령</b>부터 이어요. 디버거의 중단점(int3)이 그래요.","심각한 오류라 돌아갈 곳이 없어요. 이중 폴트가 대표예요."];
  const EV=[["10 ÷ 0",0,"나누기 오류","SIGFPE"],["모르는 명령",6,"잘못된 명령","SIGILL"],["int3 중단점",3,"중단점","SIGTRAP"],["허락 없는 명령",13,"일반 보호","SIGSEGV"]];
  const WHY=[["처음 쓰는 쪽",0,1,1,"아직 물리 메모리를 못 받은 쪽이에요. 표 칸이 비어 있었어요."],["읽기 전용에 쓰기",1,1,1,"칸은 있는데 쓰기 허락이 없어요."],["커널 주소 읽기",1,0,1,"커널 쪽 칸은 프로그램이 쓸 수 없게 막혀 있어요."]];
  const ADDR=[0x00007F3A5C2D1A40n,0x0000000000400A10n,0x00007FFC12345678n], LV=["PGD","PUD","PMD","PTE"], HOLE=["없음","PGD","PUD","PMD","PTE"];
  const idx=(a,k)=>Number((a>>BigInt(39-9*k))&511n), hex16=a=>"0x"+a.toString(16).toUpperCase().padStart(16,"0");
  const touched=memo(n=>{ const r=rng(21), s=new Set(); for(let i=0;i<n;i++) s.add(Math.floor(r()*256)); return [...s]; });
  const FX=[["할당한 구역의 빈 쪽",1,"고칠 수 있어요","빈 칸에 쪽을 채우고 같은 명령을 다시 해요. 프로그램은 눈치채지 못해요."],["할당 안 한 주소(0번지 근처)",0,"고칠 수 없어요","주인 없는 주소라 SIGSEGV를 보내요. 보통 ‘세그멘테이션 오류’로 끝나요."],["읽기 전용 구역에 쓰기",0,"권한이 없어요","코드 구역은 쓰기가 막혀 있어요. 이것도 SIGSEGV로 끝나요."],["커널이 잘못된 주소를 만짐",0,"커널의 실수예요","oops 메시지를 남기고 그 일을 멈춰요. 설정에 따라 시스템이 멈추기도 해요."]];
  const DB=["폴트 한 번은 평범한 일이에요. 처리기가 알아서 고쳐요.","폴트를 처리하다 또 폴트가 났어요. CPU는 <b>이중 폴트</b>(8번)를 일으켜요. 대개 커널이 멈추는 큰 일이에요.","이중 폴트 처리 중에도 또 났어요. CPU는 포기하고 <b>스스로 재시작</b>해요(삼중 폴트)."];
  return {id:"exception",title:"예외와 페이지 폴트",sub:"CPU가 스스로 일으키는 사건과, 그중 가장 흔한 페이지 폴트예요.",legend:EX,key:"예외 폴트 트랩 어보트 페이지 폴트 CR2 NMI 이중 폴트 SIGSEGV",
    init:()=>({step:0,kind:0,ev:0,why:0,ad:0,hole:4,acc:60,fx:0,dbl:1,cli:1,sig:0}),
    goals:[["예외 세 가지",0],["자주 보는 예외",1],["페이지 폴트의 까닭",2],["주소에서 빈 칸 찾기",3],["필요할 때만 주기",4],["고칠 수 없는 폴트",5],["이중 폴트",6],["막을 수 없는 알림",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["종류",KINDS[S.kind],0],["돌아갈 곳",["같은 명령","다음 명령","없음"][S.kind],1]];
      if(s===1) return [["예외 번호",EV[S.ev][1],0],["프로그램이 받는 신호",EV[S.ev][3],1]];
      if(s===2){ const w=WHY[S.why]; return [["오류 코드",w[1]+w[2]*2+w[3]*4,1],["P·W·U",`${w[1]}·${w[2]}·${w[3]}`,0]]; }
      if(s===3) return [["주소","ABC"[S.ad],0],["비어 있던 곳",HOLE[S.hole],1]];
      if(s===4){ const t=touched(S.acc).length; return [["폴트",t+"번",1],["받은 메모리",t*4+" KiB",0]]; }
      if(s===5) return [["결과",FX[S.fx][2],1]];
      if(s===6) return [["연달은 폴트",S.dbl+"번",0],["결과",["정상 처리","이중 폴트","재시작"][S.dbl-1],1]];
      return [["인터럽트 문",S.cli?"닫힘":"열림",0],["신호",S.cli&&!S.sig?"기다림":"전달됨",1]]; },
    steps:[
      {n:"세 가지",k:"직접 해보기",h:"고쳐 줄까, 넘어갈까, 포기할까",
       b:`<p>프로그램이 명령을 하다 문제가 생기면 CPU가 <b>예외</b>를 일으켜요. 느낌은 크게 세 가지예요. 돌아갈 곳이 서로 달라요.</p>`,
       c:S=>ctl(picks("예외의 종류","kind",KINDS,S.kind))+`<p>${KD[S.kind]}</p>`,
       r:`폴트는 문제 난 명령의 주소를, 트랩은 그다음 명령의 주소를 적어 두고 처리기로 가요.`,
       scene:S=>{ const k=S.kind, ins=seq(5,i=>part("pack","i"+i,-200+i*100,60,{text:String(i+1),fs:16,m:i===2?"bad":(k===2&&i>2)?"off":"card"})), h=part("chip","hd",0,-120,{icon:"gear",m:k===2?"bad":"sun"}), back=k===1?3:2, W=[{...link(ins[2],h,{off:-10}),flow:go2(1.2,"bad",2)}]; if(k<2) W.push({...link(h,ins[back],{off:10,turn:"x"}),flow:go2(1.4,"green",2)});
         return {B:[...ins,h],L:[under(ins[0],"프로그램의 명령들"),above(ins[2],"여기서 문제",{tone:"bad"}),above(h,["문제를 고쳐요","디버거에 알려요","더는 못 해요"][k],{tone:k===2?"bad":"sun"}),...(k<2?[under(ins[back],["같은 명령부터","다음 명령부터"][k],{tone:"ok"})]:[under(ins[4],"더 못 달려요",{tone:"bad"})])],W}; }},
      {n:"자주 보는 예외",k:"직접 해보기",h:"어떤 실수가 어떤 번호일까요",
       b:`<p>프로그램이 이런 실수를 하면 CPU가 각각 정해진 번호의 예외를 일으켜요. 리눅스는 이걸 프로그램에 <b>신호</b>로 알려요.</p>`,
       c:S=>ctl(picks("프로그램의 실수","ev",EV.map(e=>e[0]),S.ev))+`<p>${EV[S.ev][2]}(<b>${EV[S.ev][1]}번</b>)이 일어나고, 프로그램은 <b>${EV[S.ev][3]}</b>를 받아요. 처리하지 않으면 대개 끝나요.</p>`,
       r:`신호를 직접 받아 처리하는 프로그램도 있어요. 디버거는 SIGTRAP을 받아 멈춰요.`,
       scene:S=>{ const e=EV[S.ev], pr=part("laptop","pr",-300,0,{ui:"err",w:96,d:72,h:74}), g=part("kernel3Grid","idt",-60,0,{w:150,d:150,sel:e[1]}), sg=part("chip","sg",190,0,{icon:"bell",m:"bad"});
         return {B:[pr,g,sg],L:[above(pr,e[0],{tone:"bad"}),above(g,`${e[1]}번 칸`,{tone:"sun"}),under(g,e[2],{tone:"sun"}),above(sg,e[3],{tone:"bad"}),under(sg,"프로그램에게 신호")],W:[{...link(pr,g),flow:go2(1.2,"bad",2)},{...link(g,sg),flow:go2(1.4,"sun",2)}]}; }},
      {n:"폴트의 까닭",k:"개념",h:"페이지 폴트는 왜 날까요",
       b:`<p>페이지 폴트(14번)는 주소 변환에 실패한 사건이에요. 폴트 난 주소는 <b>CR2</b>에, 이유는 <b>오류 코드</b> 비트에 담겨요.</p>`,
       c:S=>{ const w=WHY[S.why]; return ctl(picks("이런 일이 있었어요","why",WHY.map(x=>x[0]),S.why))+`<p>${w[4]} 비트는 P=${w[1]}, W=${w[2]}, U=${w[3]}이라 코드는 <b>${w[1]+w[2]*2+w[3]*4}</b>예요.</p>`; },
       r:`P는 칸이 있었는지(0=없음), W는 쓰기였는지, U는 프로그램이 한 일이었는지를 뜻해요.`,
       scene:S=>{ const w=WHY[S.why], cr=part("chip","cr2",-300,0,{text:"CR2",fs:20}), q=[["P",w[1],w[1]?"권한 문제":"칸 없음"],["W",w[2],w[2]?"쓰기":"읽기"],["U",w[3],w[3]?"프로그램":"커널"]], b=q.map((t,i)=>part("pack","b"+i,-130+i*110,0,{w:60,d:60,h:40,text:t[0]+"="+t[1],fs:20,m:t[1]?"acc":"off"})), mo=part("monitor","mo",230,0,{text:String(w[1]+w[2]*2+w[3]*4),fs:34});
         return {B:[cr,...b,mo],L:[under(cr,"폴트 난 주소"),...b.map((x,i)=>(i%2?under:above)(x,q[i][2],{tone:q[i][1]?"sun":"mute"})),above(mo,"오류 코드",{tone:"sun"})],W:[link(cr,b[0]),link(b[0],b[1]),link(b[1],b[2]),{...link(b[2],mo),flow:go2(1.4,"sun",2)}]}; }},
      {n:"빈 칸 찾기",k:"직접 해보기",h:"어느 단계 칸이 비었을까요",legend:"주소는 예시예요. 그림은 칸 512개를 8개씩 묶어 그렸어요.",
       b:`<p>2장의 주소 변환을 다시 써요. 표 4장을 차례로 읽다가 <b>빈 칸</b>을 만나면 폴트예요.</p>`,
       c:S=>{ const a=ADDR[S.ad], ix=seq(4,k=>idx(a,k)); return ctl(picks("폴트 난 주소","ad",["주소 A","주소 B","주소 C"],S.ad)+GAP+picks("비어 있는 칸","hole",HOLE,S.hole))+`<p>칸 번호: ${LV.map((l,k)=>`${l} <b>${ix[k]}</b>`).join(" · ")}</p><p>${S.hole?`<b>${LV[S.hole-1]}</b>이 비었어요. ${S.hole<4?"아래 표는 아직 없어요.":"가장 흔한 폴트예요."}`:"네 칸이 모두 찼어요. <b>권한</b> 문제예요."}</p>`; },
       r:`커널이 칸을 채워 주면 같은 명령이 성공해요.`,
       scene:S=>{ const a=ADDR[S.ad], B=[], L=[], W=[]; seq(4,k=>{ const ix=idx(a,k), miss=S.hole===k+1, off=S.hole&&k>=S.hole, g=part("kernel3Grid","pt"+k,-225+k*150,0,{w:100,d:100,cols:8,rows:8,sel:miss||off?-1:ix>>3,bad:miss?ix>>3:-1,st:off?"off":"ok"}); B.push(g); L.push((k%2?above:under)(g,off?`${LV[k]} 없음`:miss?`${LV[k]} 빔!`:`${LV[k]} ${ix}`,{tone:off?"mute":miss?"bad":"sun"})); if(k) W.push({...link(B[k-1],g),tone:off?"mute":"road",flow:off?null:go2(1.2,"sun",1)}); });
         return {B,L,W}; }},
      {n:"필요할 때만",k:"직접 해보기",h:"처음 만질 때 메모리를 줘요",legend:SIM,
       b:`<p>프로그램이 메모리 <b>1 MiB</b>(256쪽)를 달라고 해도 커널은 바로 주지 않아요. 처음 쓰는 쪽에서 폴트가 나면 그때 한 쪽씩 줘요.</p>`,
       c:S=>{ const t=touched(S.acc).length; return ctl(range("프로그램이 쓴 횟수","acc",S.acc,0,600,10,S.acc+"번","0번","600번"))+`<p>${t?`${S.acc}번 쓰는 동안 서로 다른 <b>${t}쪽</b>을 처음 만져서 폴트가 <b>${t}번</b> 났어요. 받은 메모리는 ${t*4} KiB뿐이에요.`:"아직 아무것도 안 썼어요. 1 MiB를 달라고 했지만 받은 메모리는 0이에요."}</p>`; },
       r:`그래서 큰 메모리를 달라고 해도 프로그램이 빨리 시작해요. 이 방식을 요구 페이징이라고 해요.`,
       scene:S=>{ const t=touched(S.acc), lap=part("laptop","lap",-260,0,{ui:"web",w:96,d:72,h:74}), g=part("kernel3Grid","pg",40,0,{w:200,d:200,lit:t}), bar=part("bar","mem",290,0,{w:50,d:50,h:6+t.length/256*150,m:"sun",grow:1});
         return {B:[lap,g,bar],L:[above(lap,"1 MiB 달라고 해요"),above(g,`만진 쪽 ${t.length} / 256`,{tone:"sun"}),under(g,"파란 칸이 받은 쪽"),above(bar,`${t.length*4} KiB`,{tone:"sun"})],V:[[290,0,170]]}; }},
      {n:"고칠 수 없는",k:"직접 해보기",h:"못 고치는 폴트는 일을 끝내요",
       b:`<p>폴트 처리기는 먼저 그 주소를 프로그램이 써도 되는지 확인해요. 허락된 곳이면 고치고, 아니면 <b>끝내요</b>.</p>`,
       c:S=>ctl(picks("무슨 일이 있었나요?","fx",FX.map(f=>f[0]),S.fx))+`<p><b>${FX[S.fx][2]}.</b> ${FX[S.fx][3]}</p>`,
       r:`‘Segmentation fault’는 이때 프로그램이 받은 SIGSEGV 때문에 나오는 메시지예요.`,
       scene:S=>{ const c=FX[S.fx], ok=c[1], k=S.fx===3, src=k?part("server","srvK",-290,0,{h:84,m:"navy"}):part("laptop","srvL",-290,0,{ui:ok?"wait":"err",w:96,d:72,h:74}), hd=part("chip","hd",-70,0,{icon:"search"}), out=ok?part("pack","ok",190,0,{m:"green",w:70,d:60,h:34,text:"새 쪽",fs:16}):k?part("server","k2",190,0,{h:90,st:"bad"}):part("chip","sg",190,0,{icon:"bell",m:"bad"});
         return {B:[src,hd,out],L:[above(src,k?"커널 코드":"프로그램",{tone:"mute"}),under(hd,"폴트 처리기"),above(out,ok?"쪽을 채워요":k?"oops":"SIGSEGV",{tone:ok?"ok":"bad"})],W:[{...link(src,hd),flow:go2(1.2,"bad",2)},{...link(hd,out),tone:ok?"road":"bad",flow:go2(1.4,ok?"green":"bad",2)}]}; }},
      {n:"이중 폴트",k:"직접 해보기",h:"폴트 처리 중에 또 나면",
       b:`<p>폴트를 처리하다가 또 폴트가 나면 어떻게 될까요? 연달아 나는 횟수를 올려 봐요. 쌓인 상자가 처리 중인 폴트예요.</p>`,
       c:S=>ctl(range("연달아 난 폴트","dbl",S.dbl,1,3,1,S.dbl+"번","1번","3번"))+`<p>${DB[S.dbl-1]}</p>`,
       r:`이중 폴트에는 따로 마련한 안전한 스택(IST)을 쓰게 하기도 해요. 쓰던 스택이 망가졌을 수 있어서예요.`,
       scene:S=>{ const n=S.dbl, pad=part("pad","pd",-150,0,{w:130,d:110,h:8,m:"steel"}), fr=seq(n,i=>({...part("pack","f"+i,-150,0,{w:90,d:70,h:24,m:["card","sun","bad"][i],text:["폴트","또 폴트","또 또!"][i],fs:15}),z:8+i*26})), res=[part("monitor","r1",150,0,{icon:"check"}),part("monitor","r2",150,0,{icon:"x",st:"bad"}),part("server","r3",150,0,{h:90,st:"off"})][n-1];
         return {B:[pad,...fr,res],L:[under(pad,"처리 중인 폴트"),above(fr.at(-1),`${n}겹`,{tone:n>1?"bad":"sun"}),above(res,["정상","이중 폴트","재시작"][n-1],{tone:n>1?"bad":"ok"})],W:[{...link(pad,res),flow:go2(1.4,n>1?"bad":"green",2)}]}; }},
      {n:"막을 수 없는",k:"직접 해보기",h:"NMI는 문이 닫혀도 들어와요",
       b:`<p>커널이 <b>cli</b>로 인터럽트를 막아도 <b>NMI</b>(2번)는 못 막아요. 하드웨어 오류, 먹통 감시처럼 꼭 알려야 할 일에 써요.</p>`,
       c:S=>{ const ok=!S.cli||S.sig; return ctl(picks("인터럽트 문","cli",["열림","닫힘(cli)"],S.cli)+GAP+picks("들어온 신호","sig",["장치 인터럽트","NMI"],S.sig))+`<p>${ok?(S.sig?"NMI는 문과 상관없이 <b>바로 들어와요</b>.":"문이 열려 있어서 <b>바로 처리해요</b>."):"문이 닫혀서 장치 신호는 <b>문 앞에서 기다려요</b>."}</p>`; },
       r:`NMI 처리기는 끼어들기가 위험해서 아주 조심스럽게 짜요. 쓸 수 있는 도구도 적어요.`,
       scene:S=>{ const ok=!S.cli||S.sig, src=part("chip","src",-290,0,{icon:"bell",m:S.sig?"bad":"sun"}), br=part("breaker","br",-90,0,{open:S.cli?1:0}), cpu=part("chip","cpu",130,0,{icon:"bolt"}), W=[]; if(S.sig) W.push({p:[[-290,-55,2],[-290,-120,2],[130,-120,2],[130,-55,2]],tone:"bad",flow:go2(1.6,"bad",2)}); else { W.push({...link(src,br),tone:S.cli?"cut":"road",flow:S.cli?null:go2(1.3,"sun",2)}); W.push({...link(br,cpu),tone:S.cli?"cut":"road",flow:S.cli?null:go2(1.3,"sun",2)}); }
         return {B:[src,br,cpu],L:[under(src,S.sig?"NMI":"장치 신호"),above(br,S.cli?"문 닫힘":"문 열림",{tone:S.cli?"bad":"ok"}),above(cpu,ok?"처리기로 가요":"기다려요",{tone:ok?"ok":"mute"})],W,V:[[130,-120,0]]}; }}
    ]};
})();

/* ───────── 3. 장치가 부르는 인터럽트 ───────── */
const IRQ_=(()=>{
  const hx=(v,n=2)=>v.toString(16).toUpperCase().padStart(n,"0");
  const DEV=["키보드","디스크","네트워크 카드","타이머"], BASE=[32,48];
  const STAGE=["키를 눌러요. 키보드가 인터럽트 신호를 보내요.","인터럽트 컨트롤러가 신호를 받아 번호(벡터)를 붙여요.","CPU가 하던 일을 멈추고 IDT에서 그 번호의 칸을 찾아요.","키보드 처리기(윗부분)가 키 값을 읽어 와요. 급한 일만 해요.","컨트롤러에 ‘끝났어요(EOI)’를 알려요. 그래야 다음 신호를 받아요.","하던 일로 돌아가요. 읽은 키는 나중에 프로그램이 받아 가요."];
  const NCS=[1,2,4,8], LENS=[5,100,500,768,1000,2000], RATE_COST=10;
  const share=memo((n,sp)=>{ if(!sp||n===1) return seq(n,i=>i?0:1); const r=rng(31), c=seq(n,()=>0); for(let i=0;i<2000;i++) c[Math.floor(r()*n)]++; return c.map(x=>x/2000); });
  const devPart=(i,y)=>[part("laptop","d0",-310,y,{ui:"blank",w:90,d:70,h:60}),part("db","d1",-310,y,{w:70,d:70,h:60}),part("hub","d2",-310,y,{w:90,d:70,h:30,icon:"globe"}),part("clock","d3",-310,y,{w:60,d:60,h:70,t:.3})][i];
  return {id:"irq",title:"장치가 부르는 인터럽트",sub:"장치의 신호가 번호를 달고 코어까지 가는 길이에요.",legend:EX,key:"IRQ 인터럽트 컨트롤러 APIC MSI cli sti EOI 인터럽트 폭풍 코어 나눠 받기",
    init:()=>({step:0,dev:0,base:0,irq:1,md:0,nd:3,on:1,pend:[0,0],got:0,ph:0,nc:1,sp:1,rate:60,len:2}),
    enter:S=>{ if(S.step===3){ S.on=1; S.pend=[0,0]; S.got=0; } },
    acts:{sw:S=>{ S.on=S.on?0:1; if(S.on){ S.got+=S.pend[0]+S.pend[1]; S.pend=[0,0]; } }, kb:S=>{ if(S.on) S.got++; else S.pend[0]=1; }, dk:S=>{ if(S.on) S.got++; else S.pend[1]=1; }, clr:S=>{ S.on=1; S.pend=[0,0]; S.got=0; }},
    goals:[["장치에서 코어까지 길",0],["장치 번호에서 IDT 번호로",1],["줄 공유와 MSI",2],["인터럽트 끄고 켜기",3],["키보드 한 번의 여행",4],["코어마다 나눠 받기",5],["너무 많이 몰릴 때",6],["처리기를 빨리 끝내는 까닭",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["신호를 보낸 장치",DEV[S.dev],1],["받는 코어","코어 "+S.dev%2,0]];
      if(s===1) return [["IDT 번호",BASE[S.base]+S.irq,1],["16진수","0x"+hx(BASE[S.base]+S.irq),0]];
      if(s===2) return [["장치",S.nd+"개",0],["처리기가 묻는 횟수",(S.md?1:S.nd)+"번",1]];
      if(s===3) return [["인터럽트",S.on?"켜짐":"꺼짐",0],["기다리는 신호",S.pend[0]+S.pend[1]+"개",1],["처리한 신호",S.got+"개",0]];
      if(s===4) return [["단계",S.ph+1+" / 6",0]];
      if(s===5){ const n=NCS[S.nc], a=share(n,S.sp); return [["코어",n+"개",0],["가장 바쁜 코어",Math.round(Math.max(...a)*50)+"%",1]]; }
      if(s===6){ const b=Math.min(1,S.rate/100); return [["초당 인터럽트",num(S.rate*1000)+"번",0],["프로그램이 쓸 시간",Math.round((1-b)*100)+"%",1]]; }
      return [["막은 시간",LENS[S.len]+"µs",0],["놓친 패킷",Math.max(0,Math.floor(LENS[S.len]/12)-64)+"개",1]]; },
    steps:[
      {n:"신호의 길",k:"직접 해보기",h:"장치 → 컨트롤러 → 코어",
       b:`<p>장치는 CPU에 직접 말하지 않아요. <b>인터럽트 컨트롤러</b>가 신호를 모아 번호를 붙이고, 정해진 <b>코어</b>에게 전해요.</p>`,
       c:S=>ctl(picks("신호를 보낸 장치","dev",DEV,S.dev))+`<p>${DEV[S.dev]} 신호가 컨트롤러에 닿아요. 컨트롤러는 이 장치를 맡기로 한 <b>코어 ${S.dev%2}</b>에게 알려요.</p>`,
       r:`요즘 x86에서는 장치 쪽 컨트롤러(IO-APIC)와 코어마다 하나씩 있는 로컬 APIC가 함께 일해요.`,
       scene:S=>{ const ds=DEV.map((_,i)=>devPart(i,(i-1.5)*110)).map((d,i)=>({...d,id:"dv"+i,y:(i-1.5)*110-d.d/2,x:-310-d.w/2})), hb=part("hub","hb",-60,0,{icon:"split"}), cs=[0,1].map(i=>part("chip","c"+i,200,(i?1:-1)*90,{icon:"bolt",m:S.dev%2===i?"sun":"off"}));
         return {B:[...ds,hb,...cs],L:[...ds.map((d,i)=>under(d,DEV[i],{tone:i===S.dev?"sun":"mute"})),above(hb,"인터럽트 컨트롤러"),...cs.map((c,i)=>above(c,"코어 "+i,{tone:S.dev%2===i?"sun":"mute"}))],W:[...ds.map((d,i)=>({...link(d,hb,{at:-185}),tone:i===S.dev?"sun":"mute",flow:i===S.dev?go2(1.3,"sun",2):null})),...cs.map((c,i)=>({...link(hb,c,{at:100}),tone:S.dev%2===i?"sun":"mute",flow:S.dev%2===i?go2(1.3,"sun",2):null}))]}; }},
      {n:"번호 더하기",k:"직접 해보기",h:"장치 번호가 IDT 번호가 돼요",legend:"시작 번호 32와 48은 예시예요. 실제 번호는 운영체제와 컨트롤러 설정이 정해요.",
       b:`<p>장치마다 선 번호가 있어요. 운영체제는 <b>시작 번호 + 장치 번호</b>를 IDT 번호로 써요. 0~31번은 CPU 몫이라 그 뒤에서 시작해요.</p>`,
       c:S=>{ const v=BASE[S.base]+S.irq; return ctl(picks("시작 번호","base",BASE.map(String),S.base)+GAP+range("장치 선 번호","irq",S.irq,0,15,1,S.irq,"0","15"))+`<p>${BASE[S.base]} + ${S.irq} = <b>${v}번</b>(0x${hx(v)})이에요. IDT의 ${v}번 칸이 이 장치의 처리기예요.</p>`; },
       r:`옛 PC는 컨트롤러 두 개가 선 16개를 나눠 썼어요. 선 번호가 곧 장치 번호처럼 보였던 까닭이에요.`,
       scene:S=>{ const v=BASE[S.base]+S.irq, dv=part("pack","dv",-310,0,{m:"sun",text:"장치"+S.irq,fs:12,w:46,d:40,h:30}), hb=part("hub","hb",-150,0,{icon:"split",w:84,d:76}), g=part("kernel3Grid","idt",100,0,{w:200,d:200,sel:v,zone:32});
         return {B:[dv,hb,g],L:[above(dv,`선 ${S.irq}번`,{tone:"sun"}),under(hb,`+ ${BASE[S.base]}`),above(g,`${v}번 칸`,{tone:"sun"}),under(g,"보라색은 CPU 몫")],W:[{...link(dv,hb),flow:go2(1.2,"sun",2)},{...link(hb,g),flow:go2(1.4,"sun",2)}]}; }},
      {n:"줄 공유와 MSI",k:"직접 해보기",h:"장치마다 번호를 따로 받아요",
       b:`<p>선을 여럿이 나눠 쓰면 처리기가 <b>누가 불렀는지</b> 물어봐야 해요. <b>MSI</b>는 장치마다 번호가 따로예요.</p>`,
       c:S=>ctl(picks("신호 방식","md",["선 같이 쓰기","장치마다(MSI)"],S.md)+GAP+range("장치 수","nd",S.nd,1,4,1,S.nd+"개","1개","4개"))+`<p>${S.md?`번호만 보면 누구인지 알아요. 처리기가 물어볼 일이 <b>없어요</b>.`:`장치 ${S.nd}개를 모두 물어봐요. 신호마다 <b>${S.nd}번</b> 확인해요.`}</p>`,
       r:`요즘 PCIe 장치는 MSI, MSI-X를 많이 써요. 큐마다 번호를 줄 수도 있어요.`,
       scene:S=>{ const n=S.nd, ds=seq(n,i=>part("chip","dv"+i,-290,(i-(n-1)/2)*110,{w:70,d:70,icon:"bell",m:"sun"})), cn=S.md?n:1, cs=seq(cn,i=>part("chip","cp"+i,170,(i-(cn-1)/2)*110,{w:70,d:70,icon:"bolt"})), W=[];
         if(S.md) ds.forEach((d,i)=>W.push({...link(d,cs[i]),flow:go2(1.4,"sun",1)})); else { ds.forEach(d=>W.push({p:[[d.x+d.w+9,d.y+d.d/2,2],[-60,d.y+d.d/2,2],[-60,0,2]],tone:"road"})); W.push({...link({x:-60,y:-1,w:2,d:2},cs[0],{gap:0}),flow:go2(1.3,"sun",2)}); }
         return {B:[...ds,...cs],L:[...ds.map((d,i)=>under(d,"장치 "+(i+1),{tone:"mute"})),...cs.map((c,i)=>above(c,S.md?`번호 ${40+i}`:`물어보기 ×${n}`,{tone:S.md?"sun":"bad"}))],W}; }},
      {n:"끄고 켜기",k:"직접 해보기",h:"인터럽트를 잠깐 막을 수 있어요",
       b:`<p>코어는 <b>cli</b>로 인터럽트를 끄고 <b>sti</b>로 켜요. 꺼진 동안 온 신호는 컨트롤러가 붙들고 있다가 켜지면 전해요.</p>`,
       c:S=>ctl(act("sw",S.on?"끄기(cli)":"켜기(sti)")+act("kb","키보드 누르기",1)+act("dk","디스크 끝남",1))+`<p>${S.on?`문이 열려 있어요. 신호가 오면 바로 처리해요. 처리한 신호 ${S.got}개.`:`문이 닫혔어요. 신호는 컨트롤러에서 기다려요. 기다리는 신호 <b>${S.pend[0]+S.pend[1]}개</b>.`}</p>`,
       r:`같은 장치 신호가 여러 번 와도 ‘왔어요’ 표시는 하나만 남을 수 있어요. 꺼 두는 시간은 짧게 해요.`,
       scene:S=>{ const hb=part("hub","hb",-190,0,{icon:"split",w:84,d:76}), br=part("breaker","br",-20,0,{open:S.on?0:1}), cpu=part("chip","cpu",150,0,{icon:"bolt"}), pk=[0,1].map(i=>S.pend[i]?part("pack","pk"+i,-190,(i?1:-1)*95,{m:i?"violet":"sun",text:i?"디스크":"키보드",fs:11,w:60,d:44,h:26}):null).filter(Boolean);
         return {B:[hb,br,cpu,...pk],L:[under(hb,"컨트롤러"),above(br,S.on?"열림":"닫힘",{tone:S.on?"ok":"bad"}),above(cpu,`처리 ${S.got}개`,{tone:"sun"})],W:[{...link(hb,br),tone:S.on?"road":"cut"},{...link(br,cpu),tone:S.on?"road":"cut",flow:S.on&&S.got?go2(1.4,"sun",1):null}]}; }},
      {n:"키보드 한 번",k:"직접 해보기",h:"키를 누르면 일어나는 일",legend:"키보드 번호 33은 예시예요.",
       b:`<p>키 하나를 누르면 짧은 여행이 시작돼요. 슬라이더로 한 단계씩 따라가 봐요.</p>`,
       c:S=>ctl(range("단계","ph",S.ph,0,5,1,S.ph+1+" / 6","눌림","돌아감"))+`<p>${STAGE[S.ph]}</p>`,
       r:`EOI를 보내기 전에는 컨트롤러가 비슷한 신호를 더 주지 않아요. 처리기가 꼭 보내야 해요.`,
       scene:S=>{ const p=S.ph, lap=part("laptop","lap",-320,0,{ui:p===5?"web":"blank",w:84,d:64,h:60,m:p===0?"sun":"navy"}), hb=part("hub","hb",-190,0,{icon:"split",w:80,d:70,m:p===1||p===4?"sun":"acc"}), cpu=part("chip","cpu",-60,0,{icon:"bolt",w:80,d:80,m:p===2?"sun":"off"}), g=part("kernel3Grid","idt",80,0,{w:110,d:110,sel:p>=2&&p<=4?33:-1}), h=part("server","hd",250,0,{w:64,d:56,h:70,n:3,m:p===3?"sun":"navy"}), fl=(a,b,on,rev,off=0)=>({...link(a,b,{off}),flow:on?{...go2(1.1,"sun",2),rev:rev?1:0}:null});
         return {B:[lap,hb,cpu,g,h],L:[above([lap,hb,cpu,g,h][[0,1,2,4,2,0][p]],["키 눌림","번호 붙임","IDT 찾기","키 값 읽기","EOI 보내기","돌아가요"][p],{tone:"sun"})],W:[fl(lap,hb,p===0),fl(hb,cpu,p===1||p===4,p===4),fl(cpu,g,p===2),fl(g,h,p===3),fl(h,cpu,p===5,0,75)]}; }},
      {n:"코어에 나누기",k:"직접 해보기",h:"한 코어만 받으면 힘들어요",legend:"초당 2만 번, 한 번 25µs는 예시예요. 나누기는 모의실험이에요.",
       b:`<p>초당 <b>2만 번</b>씩 오는 인터럽트를 코어에 나눠 줄 수 있어요. 어느 코어가 받을지 정하는 설정을 <b>affinity</b>라고 해요.</p>`,
       c:S=>{ const n=NCS[S.nc], a=share(n,S.sp), mx=Math.round(Math.max(...a)*50); return ctl(picks("코어 수","nc",NCS.map(v=>v+"개"),S.nc)+GAP+picks("받는 방식","sp",["한 코어가 다 받기","코어마다 나눠 받기"],S.sp))+`<p>가장 바쁜 코어는 인터럽트에 시간의 <b>${mx}%</b>를 써요. ${n>1&&!S.sp?"다른 코어는 놀고 있어요.":n>1?"고르게 나뉘어 한 코어의 짐이 줄었어요.":"코어가 하나뿐이라 나눌 수 없어요."}</p>`; },
       r:`네트워크 카드는 큐를 여러 개 만들어 코어마다 하나씩 맡기기도 해요. 캐시 때문에 같은 코어가 이어 받으면 좋아요.`,
       scene:S=>{ const n=NCS[S.nc], a=share(n,S.sp), hb=part("hub","hb",-310,0,{icon:"split",w:80,d:70}), B=chart(a.map(x=>x*50),{sp:56,w:40,d:50,unit:2.4,id:"cr",lag:30,x:-110+(8-n)*0,tone:i=>a[i]*50>40?"bad":"acc"}), mxi=a.indexOf(Math.max(...a));
         return {B:[hb,...B],L:[under(hb,"컨트롤러"),above(B[mxi],`코어 ${mxi}: ${Math.round(a[mxi]*50)}%`,{tone:"sun"}),...[0,n-1].filter((k,j,z)=>k!==mxi&&z.indexOf(k)===j).map(k=>under(B[k],"코어 "+k))],V:[[-110,0,150]]}; }},
      {n:"몰릴 때",k:"직접 해보기",h:"인터럽트가 시간을 다 먹어요",legend:"한 번에 10µs 걸린다고 보고 계산했어요.",
       b:`<p>인터럽트가 아주 많이 오면 코어가 처리기만 돌리다 끝나요. 프로그램이 달릴 틈이 없는 이 상태를 <b>인터럽트 폭풍</b>이라고 해요.</p>`,
       c:S=>{ const b=Math.min(1,S.rate/100); return ctl(range("초당 인터럽트","rate",S.rate,0,160,10,num(S.rate*1000)+"번","0","16만"))+`<p>${num(S.rate*1000)}번 × 10µs → 인터럽트가 시간의 <b>${Math.round(b*100)}%</b>를 써요. ${b>=1?"프로그램은 한 번도 못 달려요.":b>.6?"프로그램이 눈에 띄게 느려져요.":"아직은 여유가 있어요."}</p>`; },
       r:`네트워크는 몰리면 인터럽트를 끄고 장치를 직접 확인하는 방식(NAPI)으로 바꿔서 폭풍을 피해요.`,
       scene:S=>{ const b=Math.min(1,S.rate/100), sv=part("server","sv",-250,0,{h:100,st:b>=1?"bad":b>.6?"busy":"ok"}), i1=part("bar","bi",30,0,{w:60,d:60,h:6+b*150,m:b>.8?"bad":"sun",grow:1}), p1=part("bar","bp",190,0,{w:60,d:60,h:6+(1-b)*150,m:"acc",grow:1});
         return {B:[sv,i1,p1],L:[above(sv,b>=1?"멈춘 듯해요":"일하는 중",{tone:b>=1?"bad":"mute"}),above(i1,`인터럽트 ${Math.round(b*100)}%`,{tone:b>.8?"bad":"sun"}),above(p1,`프로그램 ${Math.round((1-b)*100)}%`,{tone:"ok"})],V:[[30,0,170]]}; }},
      {n:"빨리 끝내기",k:"직접 해보기",h:"처리기가 길면 다른 신호를 놓쳐요",legend:"1Gbps에 1500바이트 패킷은 12µs마다 와요. 버퍼 64개는 예시예요.",
       b:`<p>처리기가 도는 동안은 같은 코어에서 다른 인터럽트가 기다려요. 그동안 네트워크 카드는 <b>12µs마다</b> 패킷을 받아 버퍼에 넣어요.</p>`,
       c:S=>{ const L=LENS[S.len], q=Math.floor(L/12), d=Math.max(0,q-64); return ctl(range("처리기가 막은 시간","len",S.len,0,5,1,L+"µs","5µs","2ms"))+`<p>${L}µs 동안 패킷 <b>${q}개</b>가 쌓여요. 버퍼는 64개라서 ${d?`<b>${d}개를 놓쳐요</b>.`:"다 담을 수 있어요."}</p>`; },
       r:`그래서 윗부분은 짧게 끝내고 나머지는 미뤄요. 다음 레슨에서 그 방법을 배워요.`,
       scene:S=>{ const L=LENS[S.len], q=Math.floor(L/12), d=Math.max(0,q-64), nic=part("hub","nic",-260,0,{icon:"globe",w:90,d:76}), bk=part("bucket","bk",0,0,{n:Math.min(10,Math.ceil(q/64*10)),max:10}), sv=part("server","sv",230,0,{h:90,st:d?"bad":"busy"});
         return {B:[nic,bk,sv],L:[under(nic,"네트워크 카드"),above(bk,`쌓인 패킷 ${q}개`,{tone:d?"bad":"sun"}),under(bk,"버퍼 64개"),above(sv,"처리기가 도는 중",{tone:"mute"})],W:[{...link(nic,bk),flow:go2(.8,"sun",3)},{...link(bk,sv),tone:d?"bad":"road",flow:d?null:go2(1.4,"sun",1)}]}; }}
    ]};
})();

/* ───────── 4. 윗부분과 아랫부분 ───────── */
const BOTTOM=(()=>{
  const TASKS=[["‘받았어요’ 알리기",2,0,"급해서 바로 해요.","알리기"],["패킷 규칙 검사",40,1,"오래 걸려서 미뤄요.","검사"],["파일 정리와 기록",200,1,"한참 걸려서 미뤄요.","정리"],["값을 버퍼에 옮기기",5,0,"짧고 급해서 바로 해요.","옮기기"]];
  const TOOLS=[["softirq","인터럽트가 끝난 직후, 인터럽트 문맥","안 돼요","같은 종류가 여러 코어에서 동시에 돌 수 있어요","네트워크 받기, 타이머처럼 아주 자주 나는 일"],["tasklet","softirq 위에서, 인터럽트 문맥","안 돼요","같은 tasklet은 한 번에 한 코어에서만 돌아요","장치 처리기의 짧은 뒷정리(요즘은 새로 쓰기를 줄이는 추세)"],["workqueue","일꾼 커널 스레드, 프로세스 문맥","돼요","여러 일꾼이 동시에 돌 수 있어요","오래 걸리거나 잠잘 수 있는 일"]];
  const JOBS=[["락 기다림",1],["디스크 읽기",1],["카운터 +1",0],["메모리 기다림",1]], PLACE=["윗부분","softirq","일꾼"];
  const queue=memo(lam=>{ const r=rng(7+lam), out=[]; let q=0, drop=0; for(let t=0;t<40;t++){ q+=Math.max(0,Math.round(lam+(r()+r()+r()-1.5)*2*Math.sqrt(lam))); q-=Math.min(q,8); if(q>30){ drop+=q-30; q=30; } out.push({q,drop}); } return out; });
  const RATES=[50,100,150,200,300,400];
  const net=memo((i,cores)=>{ const r=rng(41), cap=150*cores, mean=RATES[i], a0=[0,0,0]; let q=0; for(let t=0;t<1000;t++){ const a=Math.max(0,Math.round(mean+(r()+r()+r()-1.5)*2*Math.sqrt(mean))); a0[0]+=a; q+=a; const s=Math.min(q,cap); q-=s; a0[1]+=s; if(q>1000){ a0[2]+=q-1000; q=1000; } } return {arr:a0[0],done:a0[1],drop:a0[2]}; });
  const SQ=["프로그램이 달리고 있어요.","장치 인터럽트가 왔어요. 윗부분이 <b>인터럽트를 끈 채</b> 급한 일만 해요.","윗부분이 ‘나머지는 나중에’ 하고 아랫부분 일을 표시해 둬요.","돌아가기 직전에 커널이 표시를 보고 아랫부분을 해요. 이때는 <b>인터럽트가 켜져</b> 있어요.","아랫부분이 끝나면 하던 프로그램으로 돌아가요."];
  return {id:"bottom",title:"윗부분과 아랫부분",sub:"급한 일은 바로, 나머지는 미뤄서 해요.",legend:EX,key:"top half bottom half softirq tasklet workqueue ksoftirqd 지연 처리 RSS",
    init:()=>({step:0,t:[-1,-1,-1,-1],ti:0,tool:0,lam:6,tk:39,jb:0,pl:0,pk:2,rc:0,sq:0,cn:4,md:0}),
    enter:S=>{ if(S.step===1){ S.t=[-1,-1,-1,-1]; S.ti=0; } },
    acts:{up:S=>{ S.t[S.ti]=0; }, down:S=>{ S.t[S.ti]=1; }},
    goals:[["처리를 둘로 나누는 까닭",0],["일 나누기",1],["softirq·tasklet·workqueue",2],["미룬 일 줄 서기",3],["잠자도 되는 곳",4],["패킷이 밀릴 때",5],["실행 순서",6],["코어 여럿에서 돌기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["윗부분","짧게",0],["아랫부분","나머지",0]];
      if(s===1){ const top=TASKS.reduce((a,t,i)=>a+(S.t[i]===0?t[1]:0),0); return [["윗부분 길이",top+"µs",1],["정한 일",S.t.filter(v=>v>=0).length+" / 4",0]]; }
      if(s===2) return [["도구",TOOLS[S.tool][0],1],["잠자기",TOOLS[S.tool][2],0]];
      if(s===3){ const a=queue(S.lam)[S.tk]; return [["기다리는 일",a.q+"개",1],["넘쳐 버린 일",a.drop+"개",a.drop?1:0]];}
      if(s===4) return [["하려는 일",JOBS[S.jb][0],0],["둔 곳",PLACE[S.pl],1]];
      if(s===5){ const a=net(S.pk,[1,2,4][S.rc]); return [["초당 들어온 패킷",big(a.arr)+"개",0],["버린 패킷",a.drop?big(a.drop)+"개":"없음",1]]; }
      if(s===6) return [["단계",S.sq+1+" / 5",0],["인터럽트",S.sq===1||S.sq===2?"꺼짐":"켜짐",1]];
      return [["들어온 일",S.cn*100+"개",0],["처리한 일",(S.md?100:S.cn*100)+"개",1]]; },
    steps:[
      {n:"둘로 나누기",k:"개념",h:"급한 일만 먼저 해요",
       b:`<p>택배가 오면 일단 문 앞에서 받아 두고, 뜯어서 정리하는 건 나중에 해요. 인터럽트도 <b>윗부분</b>은 짧게, <b>아랫부분</b>은 미뤄서 해요.</p>`,
       r:`윗부분은 인터럽트를 막은 채 돌아서 길면 다른 신호가 늦어져요. 그래서 나눠요.`,
       scene:()=>{ const dv=part("chip","dv",-300,0,{icon:"bolt",m:"bad"}), t=part("bar","top",-170,0,{w:60,d:60,h:40,m:"bad"}), bt=part("bar","bt",70,0,{w:200,d:60,h:40,m:"acc"}), lap=part("laptop","lap",290,0,{ui:"web",w:90,d:68,h:66});
         return {B:[dv,t,bt,lap],L:[under(dv,"장치 신호"),above(t,"윗부분: 급한 일",{tone:"bad"}),under(t,"인터럽트 꺼짐",{tone:"mute"}),above(bt,"아랫부분: 나머지",{tone:"sun"}),under(bt,"인터럽트 켜짐",{tone:"mute"}),above(lap,"원래 일로")],W:[{...link(dv,t),flow:go2(.9,"bad",2)},{...link(t,bt),flow:go2(1.4,"sun",2)},{...link(bt,lap),flow:go2(1.4,"green",2)}]}; }},
      {n:"일 나누기",k:"직접 해보기",h:"어느 일을 윗부분에 둘까요",legend:"걸리는 시간은 예시예요.",
       b:`<p>일을 골라 윗부분이나 아랫부분에 보내요. 윗부분이 짧을수록 인터럽트를 덜 막아요.</p>`,
       c:S=>{ const top=TASKS.reduce((a,t,i)=>a+(S.t[i]===0?t[1]:0),0), all=S.t.every(v=>v>=0), bad=TASKS.findIndex((t,i)=>S.t[i]>=0&&S.t[i]!==t[2]), ok=all&&S.t.every((v,i)=>v===TASKS[i][2]); return ctl(picks("일 고르기","ti",TASKS.map((t,i)=>`${t[4]} ${S.t[i]<0?"?":S.t[i]?"아래":"위"}`),S.ti)+GAP+act("up","윗부분에 두기")+act("down","아랫부분에 두기",1))+`<p>${ok?`잘 나눴어요. 막는 시간은 <b>${top}µs</b>뿐이에요.`:bad>=0?`‘${TASKS[bad][4]}’는 ${TASKS[bad][2]?"아랫":"윗"}부분이 좋아요. ${TASKS[bad][3]}`:"일을 골라 보내 보세요."}</p>`; },
       r:`‘짧고 급한 것만 윗부분’이라는 생각은 늘 같아요.`,
       scene:S=>{ const top=TASKS.reduce((a,t,i)=>a+(S.t[i]===0?t[1]:0),0), bot=TASKS.reduce((a,t,i)=>a+(S.t[i]===1?t[1]:0),0), a=part("bar","tp",0,-90,{w:6+top*1.1,d:50,h:40,m:top>10?"bad":"sun",grow:1}), b=part("bar","bm",0,90,{w:6+bot*1.1,d:50,h:40,m:"acc",grow:1}), sa={...a,x:-250}, sb={...b,x:20};
         return {B:[sa,sb],L:[above(sa,`윗부분 ${top}µs`,{tone:top>10?"bad":"sun"}),above(sb,`아랫부분 ${bot}µs`,{tone:"sun"}),{id:"ifl",x:-250,y:-90,z:0,dy:36,text:top?"이 시간 동안 인터럽트가 꺼져요":"아직 비었어요",tone:"mute"}],V:[[-250,-90,0],[250,90,0]]}; }},
      {n:"세 가지 도구",k:"직접 해보기",h:"softirq, tasklet, workqueue",
       b:`<p>아랫부분을 맡는 도구는 세 가지예요. 어디서 도는지, 잠들어도 되는지가 서로 달라요. 하나씩 눌러 비교해 봐요.</p>`,
       c:S=>{ const t=TOOLS[S.tool]; return ctl(picks("도구","tool",TOOLS.map(x=>x[0]),S.tool))+`<p>${t[1]}에서 돌아요. 잠자기는 <b>${t[2]}</b>. ${t[3]}.</p><p>${t[4]}에 어울려요.</p>`; },
       r:`tasklet은 softirq 위에 만들어졌어요. 버전에 따라 쓰임이 줄고 있어서 새 코드는 다른 도구를 많이 써요.`,
       scene:S=>{ const p1=part("pad","pc1",-75,0,{w:250,d:120,h:6,m:"white"}), p2=part("pad","pc2",190,0,{w:110,d:120,h:6,m:"steel"}), a=[{...part("chip","t0",-140,0,{icon:"bolt",m:S.tool===0?"sun":"off"}),z:6},{...part("chip","t1",0,0,{icon:"loop",m:S.tool===1?"sun":"off"}),z:6},{...part("person","t2",190,0,{m:S.tool===2?"sun":"off",h:60}),z:6}];
         return {B:[p1,p2,...a],L:[above(a[0],"softirq",{tone:S.tool===0?"sun":"mute"}),above(a[1],"tasklet",{tone:S.tool===1?"sun":"mute"}),above(a[2],"workqueue",{tone:S.tool===2?"sun":"mute"}),under(p1,"인터럽트 문맥(잠들면 안 돼요)"),under(p2,"프로세스 문맥")]}; }},
      {n:"줄 서기",k:"직접 해보기",h:"밀린 일이 줄을 서요",legend:"도착은 시드 있는 뽑기로 만든 모의실험이에요. 한 번에 8개 처리, 줄 한도 30개는 예시예요.",
       b:`<p>아랫부분 일은 줄을 서서 차례로 처리돼요. 한 번에 <b>8개</b>씩 해요. 도착하는 일의 평균을 바꾸고 시간을 흘려 보세요.</p>`,
       c:S=>{ const a=queue(S.lam)[S.tk]; return ctl(range("한 번에 도착하는 일(평균)","lam",S.lam,2,12,1,S.lam+"개","2개","12개")+range("지난 시간","tk",S.tk,0,39,1,S.tk+1+"번째","처음","마지막"))+`<p>${S.lam<8?"처리가 도착보다 빨라서 줄이 금방 사라져요.":S.lam===8?"딱 맞아요. 몰릴 때마다 조금 쌓여요.":`도착이 더 많아서 줄이 계속 길어져요. 지금까지 넘쳐 버린 일 <b>${a.drop}개</b>.`}</p>`; },
       r:`softirq는 한 번에 오래 돌지 못해요. 한도를 넘으면 ksoftirqd라는 스레드가 이어받아요.`,
       scene:S=>{ const a=queue(S.lam)[S.tk], src=part("hub","sr",-310,0,{icon:"bolt",w:80,d:70}), bl=part("belt","bl",-60,0,{w:260,d:56,h:34}), n=Math.min(10,a.q), pk=seq(n,i=>({...part("pack","q"+i,-170+i*24,0,{w:20,d:30,h:16,m:i===n-1?"sun":"card"}),z:34})), sv=part("server","sv",230,0,{h:84,st:a.q>=30?"bad":a.q>12?"busy":"ok"});
         return {B:[src,bl,...pk,sv],L:[under(src,"일이 도착"),above(bl,`줄 ${a.q}개${a.q>10?"(10개만 그렸어요)":""}`,{tone:a.q>=30?"bad":"sun"}),under(sv,"한 번에 8개")],W:[{...link(src,bl),flow:go2(1,"sun",2)},{...link(bl,sv),flow:go2(1.4,"green",2)}]}; }},
      {n:"잠자도 되나",k:"직접 해보기",h:"잠들 수 없는 곳이 있어요",
       b:`<p>잠든 일은 나중에 깨워 이어 가요. 그런데 인터럽트 안에는 <b>이어 갈 프로세스</b>가 없어서 잠들면 안 돼요.</p>`,
       c:S=>{ const j=JOBS[S.jb], bad=j[1]&&S.pl<2; return ctl(picks("하려는 일","jb",JOBS.map(x=>x[0]),S.jb)+GAP+picks("어디서 할까요?","pl",PLACE,S.pl))+`<p>${j[1]?"<b>잠들 수 있는</b> 일이에요.":"잠들 일이 없어요."} ${bad?"여기서는 오류가 나요. 일꾼으로 보내요.":"여기서 해도 돼요."}</p>`; },
       r:`락을 쥐고 잠들면 안 되는 것과 같은 까닭이에요.`,
       scene:S=>{ const j=JOBS[S.jb], bad=j[1]&&S.pl<2, ps=[part("chip","p0",-190,0,{icon:"bolt"}),part("chip","p1",0,0,{icon:"loop"}),part("person","p2",190,0,{h:60})], pk={...part("pack","jb",-190+S.pl*190,0,{m:bad?"bad":"green",w:70,d:50,h:30,text:j[1]?"잠자기":"바로",fs:14}),z:60};
         return {B:[...ps,pk],L:[under(ps[0],"윗부분"),under(ps[1],"softirq·tasklet"),under(ps[2],"일꾼 스레드"),above(pk,bad?"잠들 수 없어요!":"괜찮아요",{tone:bad?"bad":"ok"})]}; }},
      {n:"패킷이 밀려요",k:"직접 해보기",h:"너무 많이 오면 버려요",legend:"한 코어가 초당 15만 개를 처리한다는 숫자는 예시예요. 도착은 시드 있는 뽑기로 계산했어요.",
       b:`<p>네트워크 패킷은 윗부분이 받아 두고 아랫부분이 처리해요. 처리 속도보다 많이 오면 줄이 차고 넘친 패킷은 <b>버려져요</b>.</p>`,
       c:S=>{ const rc=[1,2,4][S.rc], a=net(S.pk,rc); return ctl(range("초당 들어오는 패킷","pk",S.pk,0,5,1,RATES[S.pk]+"천 개","5만","40만")+GAP+picks("받는 코어 수","rc",["1개","2개","4개"],S.rc))+`<p>코어 ${rc}개가 초당 ${15*rc}만 개까지 처리해요. ${a.drop?`<b>${big(a.drop)}개</b>(${(a.drop/a.arr*100).toFixed(1)}%)를 버렸어요.`:"하나도 안 버렸어요."}</p>`; },
       r:`대기 줄은 최대 1000개예요. 여러 코어로 나눠 받는 방법을 RSS라고 해요. 처리 한계를 넘는 몰림은 코어를 늘려야 풀려요.`,
       scene:S=>{ const rc=[1,2,4][S.rc], a=net(S.pk,rc), nic=part("hub","nic",-320,0,{icon:"globe",w:80,d:70}), bl=part("belt","bl",-160,0,{w:150,d:50,h:30}), cs=seq(rc,i=>part("chip","c"+i,40,(i-(rc-1)/2)*100,{w:64,d:64,icon:"bolt",m:a.drop?"bad":"sun"})), sv=part("server","sv",230,0,{h:84,w:60,d:54,n:3});
         return {B:[nic,bl,...cs,sv],L:[above(nic,"들어옴"),under(bl,"대기 줄",{tone:"mute"}),above(cs[0],`코어 ${rc}개`,{tone:"sun"}),above(sv,a.drop?`${big(a.drop)}개 버림`:"모두 처리",{tone:a.drop?"bad":"ok"})],W:[{...link(nic,bl),flow:go2(.9,"sun",3)},...cs.map(c=>({...link(bl,c,{at:-40}),flow:go2(1.2,a.drop?"bad":"sun",1)})),...cs.map(c=>link(c,sv,{at:140}))]}; }},
      {n:"실행 순서",k:"직접 해보기",h:"인터럽트에서 돌아올 때 해요",
       b:`<p>아랫부분은 언제 돌까요? 인터럽트에서 <b>돌아오기 직전</b>에 커널이 미뤄 둔 일이 있는지 보고 해요. 슬라이더로 따라가요.</p>`,
       c:S=>ctl(range("순서","sq",S.sq,0,4,1,S.sq+1+" / 5","시작","끝"))+`<p>${SQ[S.sq]}</p>`,
       r:`아랫부분은 인터럽트가 켜져 있어서, 도는 중에 새 인터럽트가 끼어들 수 있어요.`,
       scene:S=>{ const q=S.sq, X=[-270,-110,60,230], W=[100,40,110,100], M=["acc","bad","violet","acc"], act=[q===0,q===1||q===2,q===3,q===4], off=q===1||q===2, bs=X.map((x,i)=>part("bar","s"+i,x,0,{w:W[i],d:56,h:40,m:act[i]?"sun":M[i]})), br=part("breaker","br",-110,-130,{open:off?1:0});
         return {B:[...bs,br],L:[under(bs[0],"프로그램"),under(bs[1],"윗부분"),under(bs[2],"아랫부분"),under(bs[3],"프로그램"),above(br,off?"인터럽트 꺼짐":"인터럽트 켜짐",{tone:off?"bad":"ok"})],W:[{...link(bs[0],bs[1]),flow:q===1?go2(.8,"bad",1):null},{...link(bs[1],bs[2]),flow:q===2||q===3?go2(1,"sun",1):null},{...link(bs[2],bs[3]),flow:q===4?go2(1,"green",1):null}]}; }},
      {n:"코어 여럿",k:"직접 해보기",h:"같은 tasklet은 하나씩만 돌아요",legend:"코어마다 100개씩 오고 코어당 100개를 처리한다는 숫자는 예시예요.",
       b:`<p>코어마다 같은 종류의 일이 100개씩 와요. softirq는 코어마다 따로 돌 수 있지만, 같은 tasklet은 <b>한 번에 한 코어</b>에서만 돌아요.</p>`,
       c:S=>ctl(range("코어 수","cn",S.cn,1,8,1,S.cn+"개","1개","8개")+picks("도구","md",["softirq","같은 tasklet"],S.md))+`<p>${S.md?`한 코어만 일하고 나머지는 기다려요. 처리한 일은 <b>100개</b>예요.`:`${S.cn}개 코어가 동시에 일해요. 처리한 일은 <b>${S.cn*100}개</b>예요.`}</p>`,
       r:`그래서 아주 자주 나는 일은 코어마다 따로 도는 softirq로 만들고, 서로 건드리지 않게 코어별 자료를 써요.`,
       scene:S=>{ const n=S.cn, v=seq(n,i=>S.md&&i?0:100), B=chart(v,{sp:56,w:40,d:50,unit:1.4,id:"cc",lag:30,min:5,tone:i=>S.md&&i?"off":"acc"});
         return {B,L:[above(B[0],S.md?"한 코어만 처리":`${n*100}개 처리`,{tone:"sun"}),under(B[0],"코어 0"),...(n>1?[under(B[n-1],"코어 "+(n-1),{tone:S.md?"bad":"mute"})]:[])],V:[[0,0,140]]}; }}
    ]};
})();

/* ───────── 5. 시간을 재는 커널 ───────── */
const CLOCK=(()=>{
  const HZS=[100,250,300,1000], DELAYS=[10,100,500,2000,10000,60000,300000];
  const sec=v=>v<1?Math.round(v*1000)+"ms":v<100?v.toFixed(1)+"초":num(v)+"초";
  const wake=memo((hz,idle)=>{ const r=rng(5), blk=seq(100,()=>r()*100>=idle), busy=seq(hz,i=>blk[Math.floor(i*100/hz)]); let k=0; const dyn=busy.map(b=>{ if(b) return 1; k++; return k%(hz/5)===0?1:0; }); return {busy,dyn,wp:hz,wd:dyn.reduce((a,b)=>a+b,0)}; });
  const wheel=ms=>{ const t=Math.ceil(ms/4); let l=0; while(t>=64*8**l) l++; const g=8**l; return {t,l,g,late:g*4}; };
  const ADD=[["디스크 점검",700],["화면 깜빡임",50],["연결 시간 초과",3000],["키 반복",300],["캐시 정리",150],["로그 쓰기",900]];
  const PP=[3600,86400,604800], PL=["1시간","1일","1주"];
  const offset=S=>S.ppm*1e-6*PP[S.el];
  const calls=[1e4,1e5,1e6,1e7];
  return {id:"clock",title:"시간을 재는 커널",sub:"시계와 알람, 그리고 틱으로 시간을 다뤄요.",legend:EX,key:"클록 소스 클록 이벤트 틱 HZ dyntick 타이머 휠 NTP vDSO MONOTONIC jiffies",
    init:()=>({step:0,need:0,hz:1,idle:60,tm:[],now:0,ti:0,fired:[],dl:3,ppm:50,el:1,jump:0,cl:2}),
    enter:S=>{ if(S.step===3){ S.tm=[]; S.now=0; S.ti=0; S.fired=[]; } },
    acts:{add:S=>{ const a=ADD[S.ti%ADD.length]; if(S.tm.length<6){ S.tm.push({n:a[0],at:S.now+a[1]}); S.tm.sort((x,y)=>x.at-y.at); } S.ti++; }, adv:S=>{ S.now+=100; S.fired=S.tm.filter(t=>t.at<=S.now).map(t=>t.n); S.tm=S.tm.filter(t=>t.at>S.now); }, clr:S=>{ S.tm=[]; S.now=0; S.ti=0; S.fired=[]; }},
    goals:[["시계 부품과 알람 부품",0],["틱 주기",1],["한가하면 틱 끄기",2],["타이머 줄 세우기",3],["눈금이 거칠어지는 문제",4],["시계가 어긋날 때",5],["두 가지 시계",6],["시간을 읽는 값싼 길",7]],
    hud:S=>{ const s=S.step, hz=HZS[S.hz];
      if(s===0) return [["하려는 일",["지금 시각 읽기","알람 맞추기"][S.need],0],["쓰는 부품",["클록 소스","클록 이벤트"][S.need],1]];
      if(s===1) return [["HZ",hz,0],["1초에 틱",hz+"번",1],["틱 간격",num1(1000/hz)+"ms",1]];
      if(s===2){ const w=wake(hz,S.idle); return [["계속 울리면",w.wp+"번/초",0],["dyntick이면",w.wd+"번/초",1]]; }
      if(s===3) return [["지금 시각",S.now+"ms",0],["걸린 타이머",S.tm.length+"개",1]];
      if(s===4){ const w=wheel(DELAYS[S.dl]); return [["층",w.l+1,0],["눈금",w.late+"ms",1]]; }
      if(s===5){ const o=offset(S); return [["어긋난 시간",o<1?Math.round(o*1000)+"ms":o.toFixed(1)+"초",1],["기간",PL[S.el],0]]; }
      if(s===6) return [["벽시계 차이",S.jump*60+5+"초",1],["단조 시계 차이","5초",1]];
      return [["읽는 횟수",big(calls[S.cl])+"번",0]]; },
    steps:[
      {n:"시계와 알람",k:"직접 해보기",h:"세는 부품과 깨우는 부품",
       b:`<p>시간을 다루려면 부품이 둘 필요해요. 흘러간 시간을 세는 <b>클록 소스</b>(시계)와, 정해 둔 때에 CPU를 깨우는 <b>클록 이벤트</b>(알람)예요.</p>`,
       c:S=>ctl(picks("하고 싶은 일","need",["지금 몇 시지?","3초 뒤에 깨워 줘"],S.need))+`<p>${S.need?"<b>알람</b>에게 맡겨요. 때가 되면 알람이 인터럽트를 보내 CPU를 깨워요.":"<b>시계</b> 값을 읽어요. 시계는 쉬지 않고 숫자를 세기만 해요."}</p>`,
       r:`TSC나 HPET 같은 카운터가 시계로, 코어마다 있는 APIC 타이머가 알람으로 자주 쓰여요.`,
       scene:S=>{ const ck=part("clock","ck",-200,0,{t:.3,w:80,d:80,h:96}), al=part("chip","al",0,-120,{icon:"bell",m:S.need?"sun":"off"}), cpu=part("chip","cpu",200,0,{icon:"bolt"});
         return {B:[ck,al,cpu],L:[under(ck,"클록 소스",{tone:S.need?"mute":"sun"}),above(al,"클록 이벤트",{tone:S.need?"sun":"mute"}),under(cpu,"CPU")],W:S.need?[{...link(cpu,al,{turn:"y"}),flow:go2(1.4,"sun",1)},{...link(al,cpu,{turn:"x",off:14}),flow:go2(1.6,"bad",1)}]:[{...link(ck,cpu),flow:go2(1.2,"sun",3)}]}; }},
      {n:"틱 주기",k:"직접 해보기",h:"1초에 몇 번 깨울까요",legend:"HZ 값은 리눅스 설정에서 고를 수 있는 대표 값이에요.",
       b:`<p>커널은 일정한 간격으로 알람을 울려 <b>틱</b>을 만들어요. 틱마다 시간을 세고 시간 조각이 다 됐는지 봐요. 1초에 몇 번이냐가 <b>HZ</b>예요.</p>`,
       c:S=>{ const hz=HZS[S.hz]; return ctl(picks("틱 주기(HZ)","hz",HZS.map(v=>String(v)),S.hz))+`<p>틱 간격은 1000 ÷ ${hz} = <b>${num1(1000/hz)}ms</b>예요. 1초에 인터럽트가 ${hz}번 와요. ${hz>=1000?"반응은 빠르지만 자주 깨어나요.":hz<=100?"조용하지만 시간 눈금이 거칠어요.":"둘의 중간쯤이에요."}</p>`; },
       r:`틱이 하나 지날 때마다 jiffies라는 숫자가 하나 올라가요. 시간 눈금의 기본 단위예요.`,
       scene:S=>{ const B=chart(HZS,{sp:92,w:60,d:60,unit:.15,id:"hz",lag:50,tone:i=>i===S.hz?"sun":"acc"}), ck=part("clock","ck",-290,0,{t:.5,w:70,d:70,h:84});
         return {B:[ck,...B],L:[above(B[S.hz],`1초에 ${HZS[S.hz]}번`,{tone:"sun"}),above(ck,"틱 간격 "+num1(1000/HZS[S.hz])+"ms")],V:[[-100,0,150]]}; }},
      {n:"한가하면 끄기",k:"직접 해보기",h:"할 일 없으면 틱을 건너뛰어요",legend:"한가한 정도는 시드 있는 뽑기로 만들었어요. 꼭 일어나야 하는 타이머는 초당 5번이라고 해 봤어요.",
       b:`<p>한가한 코어가 틱마다 깨면 전기만 써요. <b>dyntick</b>은 할 일이 없을 때 틱을 끄고 꼭 필요한 알람만 맞춰요. 처음 40ms를 비교해요.</p>`,
       c:S=>{ const w=wake(HZS[S.hz],S.idle); return ctl(picks("틱 주기(HZ)","hz",HZS.map(String),S.hz)+GAP+range("한가한 때","idle",S.idle,0,100,10,S.idle+"%","늘 바쁨","늘 한가"))+`<p>1초 동안 계속 울리면 <b>${w.wp}번</b>, dyntick이면 <b>${w.wd}번</b> 깨어나요. ${S.idle===0?"쉴 틈이 없으면 둘이 같아요.":`한가한 틈을 건너뛰어 ${Math.round((1-w.wd/w.wp)*100)}% 줄었어요.`}</p>`; },
       r:`깨어나는 횟수가 줄면 CPU가 깊이 잠들 수 있어서 전기를 아껴요. 노트북과 서버 모두 좋아져요.`,
       scene:S=>{ const hz=HZS[S.hz], w=wake(hz,S.idle), n=Math.round(hz*.04), sp=Math.min(60,420/n), a=chart(seq(n,()=>40),{sp,w:sp*.6,d:50,unit:1,id:"pa",y:-80,lag:6,tone:()=>"acc"}), b=chart(seq(n,i=>w.dyn[i]?40:8),{sp,w:sp*.6,d:50,unit:1,id:"dy",y:80,lag:6,tone:i=>w.dyn[i]?"sun":"off"}), ca=a.length>>1;
         return {B:[...a,...b],L:[above(a[ca],`계속 울림: 초당 ${w.wp}번`,{tone:"mute"}),above(b[ca],`dyntick: 초당 ${w.wd}번`,{tone:"sun"})],V:[[-210,-80,60],[210,80,60]]}; }},
      {n:"타이머 줄",k:"직접 해보기",h:"일찍 울릴 것부터 줄을 세워요",legend:EX,
       b:`<p>여러 타이머가 걸려 있어도 알람은 하나만 맞추면 돼요. 커널은 타이머를 <b>울릴 시각 순서</b>로 줄 세우고, 가장 이른 것에 알람을 맞춰요.</p>`,
       c:S=>{ const f=S.tm[0], nx=ADD[S.ti%ADD.length]; return ctl(act("add",`걸기: ${nx[0]} ${nx[1]}ms`)+act("adv","100ms 흘리기",1)+act("clr","비우기",1))+`<p>${S.tm.length?`${S.tm.length}개가 걸려 있어요. 가장 이른 <b>${f.n}</b>(${f.at-S.now}ms 뒤)에 알람을 맞춰요.`:"걸린 타이머가 없어요."} ${S.fired.length?`방금 울린 것: ${S.fired.join(", ")}.`:""}</p>`; },
       r:`정밀한 타이머는 트리로, 느슨한 타이머는 바퀴 모양 표로 줄 세워요. 둘을 함께 써요.`,
       scene:S=>{ const ck=part("clock","ck",-310,40,{t:(S.now%1000)/1000,w:70,d:70,h:84}), bl=part("belt","bl",-60,40,{w:260,d:56,h:34}), pk=S.tm.map((t,i)=>({...part("pack","t"+t.n,-170+i*40,40,{w:30,d:34,h:18,m:i?"card":"sun",text:String(t.at-S.now),fs:11}),z:34})), al=part("chip","al",220,40,{icon:"bell",m:S.tm.length?"sun":"off"});
         return {B:[ck,bl,...pk,al],L:[under(ck,`지금 ${S.now}ms`),above(bl,"울릴 순서",{tone:"mute"}),above(al,S.tm.length?`${S.tm[0].at-S.now}ms 뒤`:"알람 없음",{tone:"sun"})],W:[{...link(bl,al),flow:S.tm.length?go2(1.5,"sun",1):null}]}; }},
      {n:"거친 눈금",k:"직접 해보기",h:"먼 타이머는 눈금이 거칠어요",legend:"틱 4ms(HZ=250)에 층마다 눈금이 8배 거칠어지는 단순한 모형으로 계산했어요. 실제는 버전마다 달라요.",
       b:`<p>가까운 타이머는 촘촘하게, 먼 타이머는 <b>성글게</b> 관리해요. 대신 먼 타이머는 정확한 때보다 조금 늦게 울릴 수 있어요.</p>`,
       c:S=>{ const d=DELAYS[S.dl], w=wheel(d); return ctl(range("몇 초 뒤에 울릴까요","dl",S.dl,0,6,1,ms(d),"10ms","5분"))+`<p>${w.l+1}번째 층에 들어가 눈금이 <b>${w.late}ms</b>예요. 최대 <b>${ms(w.late)}</b>쯤 늦게 울려요(${(w.late/d*100).toFixed(1)}%).</p>`; },
       r:`오래 걸리는 시간 제한(타임아웃)은 몇 %쯤 늦어도 괜찮아서, 이렇게 해도 큰 문제가 없어요.`,
       scene:S=>{ const v=DELAYS.map(d=>Math.log2(wheel(d).late)*14), B=chart(v,{sp:76,w:50,d:56,unit:1,id:"wh",lag:40,tone:i=>i===S.dl?"sun":"acc"}), w=wheel(DELAYS[S.dl]);
         return {B,L:[above(B[S.dl],`최대 ${ms(w.late)} 늦음`,{tone:"sun"}),under(B[0],"10ms 뒤"),under(B[6],"5분 뒤")]}; }},
      {n:"어긋남",k:"직접 해보기",h:"시계는 조금씩 어긋나요",legend:"어긋남은 오차율 × 시간으로 계산했어요. 그림에서는 크게 그렸어요.",
       b:`<p>컴퓨터 시계의 수정 진동자는 완벽하지 않아요. 백만 분의 몇(<b>ppm</b>)씩 빨라지거나 느려져요. 시간이 지날수록 차이가 쌓여요.</p>`,
       c:S=>{ const o=offset(S), fix=o/5e-4; return ctl(range("오차율","ppm",S.ppm,0,100,5,S.ppm+"ppm","정확","부정확")+GAP+picks("지난 시간","el",PL,S.el))+`<p>${PL[S.el]} 뒤 <b>${o<1?Math.round(o*1000)+"ms":o.toFixed(1)+"초"}</b> 어긋나요. 조금씩 당겨 맞추면 약 ${sec(fix)} 걸려요.</p>`; },
       r:`NTP 같은 서비스가 기준 시각에 맞춰요. 보통 속도를 조금씩 바꿔서요.`,
       scene:S=>{ const o=offset(S), a=part("clock","ca",-200,0,{t:.25,w:80,d:80,h:96}), b=part("clock","cb",200,0,{t:.25+Math.min(.2,o/12),w:80,d:80,h:96,st:o>2?"bad":"ok"}), br=part("bar","off",0,0,{w:46,d:46,h:6+Math.min(150,o*8),m:o>2?"bad":"sun",grow:1});
         return {B:[a,b,br],L:[under(a,"기준 시계"),under(b,"내 컴퓨터",{tone:o>2?"bad":"mute"}),above(br,`${o<1?Math.round(o*1000)+"ms":o.toFixed(1)+"초"} 차이`,{tone:o>2?"bad":"sun"})],V:[[0,0,170]]}; }},
      {n:"두 시계",k:"직접 해보기",h:"재는 일엔 줄지 않는 시계를 써요",
       b:`<p>리눅스에는 시계가 둘 있어요. 날짜와 시각을 알려 주는 <b>벽시계</b>(REALTIME)와, 켠 뒤 계속 늘기만 하는 <b>단조 시계</b>(MONOTONIC)예요.</p>`,
       c:S=>{ const v=S.jump*60+5; return ctl(range("작업 도중 누가 시계를 돌렸어요","jump",S.jump,-60,60,5,S.jump+"분","−60분","+60분"))+`<p>${S.jump?`5초 걸리는 일을 쟀더니 벽시계는 <b>${num(v)}초</b>${v<0?"(마이너스!)":""}, 단조 시계는 <b>5초</b>예요.`:"시계를 안 돌렸어요. 둘 다 5초예요."} 걸린 시간은 단조 시계로 재요.</p>`; },
       r:`단조 시계도 NTP가 속도를 조금씩 고치는 건 따라가요. 하지만 뒤로 점프하지는 않아요.`,
       scene:S=>{ const v=S.jump*60+5, h=a=>6+Math.sqrt(Math.abs(a))*2.4, w=part("bar","rt",-120,0,{w:60,d:60,h:h(v),m:v<0?"bad":S.jump?"sun":"acc",grow:1}), m=part("bar","mo",120,0,{w:60,d:60,h:h(5),m:"acc",grow:1}), c1=part("clock","c1",-120,-130,{t:.4,w:56,d:56,h:70}), c2=part("clock","c2",120,-130,{t:.4,w:56,d:56,h:70});
         return {B:[w,m,c1,c2],L:[above(w,`벽시계 ${num(v)}초`,{tone:v<0?"bad":"sun"}),above(m,"단조 시계 5초",{tone:"ok"}),under(w,"REALTIME"),under(m,"MONOTONIC")],V:[[-120,0,170]]}; }},
      {n:"값싼 길",k:"직접 해보기",h:"시간 읽기는 커널에 안 들어가요",legend:"200ns와 25ns는 예시예요. 실제 값은 CPU와 커널 설정에 따라 달라요.",
       b:`<p>시간은 자주 읽어요. 그래서 커널은 시간 값을 프로그램 메모리에 비춰 두는 <b>vDSO</b>를 줘요. 읽을 때 시스템 콜(4장)을 안 해요.</p>`,
       c:S=>{ const n=calls[S.cl]; return ctl(range("시간을 읽는 횟수","cl",S.cl,0,3,1,big(n)+"번","1만","1천만"))+`<p>${big(n)}번 읽으면 커널에 들어가서 <b>${ms(n*200e-6)}</b>, vDSO로 읽으면 <b>${ms(n*25e-6)}</b>예요.</p>`; },
       r:`시각 읽기처럼 읽기만 하는 일에만 쓸 수 있어요. 값을 바꾸는 일은 여전히 커널이 해야 해요.`,
       scene:S=>{ const n=calls[S.cl], lap=part("laptop","lap",-300,0,{ui:"web",w:90,d:68,h:66}), kd=part("safe","kd",-60,-100,{icon:"lock"}), ks=part("server","ks",190,-100,{h:84,m:"acc"}), dc=part("doc","vd",190,100,{w:44,d:20,h:56});
         return {B:[lap,kd,ks,dc],L:[above(lap,"프로그램"),above(kd,"커널의 문"),above(ks,`시스템 콜 ${ms(n*200e-6)}`,{tone:"bad"}),under(dc,`vDSO ${ms(n*25e-6)}`,{tone:"ok"})],W:[{...link(lap,kd,{turn:"y"}),flow:go2(1.8,"bad",1)},{...link(kd,ks),flow:go2(1.8,"bad",1)},{...link(lap,dc,{turn:"y"}),flow:go2(.7,"green",3)}]}; }}
    ]};
})();
