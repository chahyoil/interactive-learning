"use strict";
/* ═════════ 4장 시스템 콜과 프로그램 실행 ═════════ */

{ // ───── 4장 전용 그림 부품 (kernel4 접두어)
  const ROW_CLR={
    sun:["#f8d493","#23211d","#23211d"],
    acc:["var(--acc)","#fff","#fff"],
    green:["#55a66d","#fff","#fff"],
    bad:["#d95843","#fff","#fff"],
    off:["#495264","#b8c2d1","#b8c2d1"],
    navy:["#1b2744","#9bc4ff","#eef4ff"]
  };

  // 커널 경계문(검문소 게이트): open(0|1), tag(상단 글자), st(ok|busy|bad|off), m
  ART.kernel4Gate=(w,d,h,o)=>{
    const m=mat(o,"navy"), st=o.st||"ok", op=o.open!==0, pw=w*.56, px=(w-pw)/2, py=18, bh=h-30;
    let s=cube(0,0,0,w,d,6,MAT.steel);
    s+=onT(w*.12,py+2,w*.76,d-py*2-4,6,op?"#8fd6a4":"#d97a6c");
    s+=cube(px,2,6,pw,py-2,bh,m);
    if(!op){
      s+=cube(px+pw*.22,py,6,pw*.56,d-py*2,bh-4,st==="bad"?MAT.bad:MAT.off);
      for(let i=0;i<3;i++) s+=onR(py+6+i*(d-py*2-12)/3,14,4,bh-20,px+pw*.78,"rgba(255,255,255,.35)");
    } else {
      s+=onR(py+6,10,d-py*2-12,4,px+pw*.5,"#5fe08a");
    }
    s+=cube(px,d-py,6,pw,py-2,bh,m);
    s+=cube(px-4,0,h-24,pw+8,d,24,st==="bad"?MAT.bad:m);
    s+=onR(8,h-19,10,10,px+pw+4,LED[st],`class="n led"`);
    if(o.tag) s+=word(o.tag,"R",px+pw+4,d*.56,h-12,13,"#fff");
    if(st==="bad"&&!op) s+=ico("x","R",px+pw*.78,d/2,6+bh*.46,28,"#fff",3.6);
    return s;
  };
  SIZE.kernel4Gate=[70,96,108];

  // 레지스터·표 칸 보드: items=[{k,v,clr,mono}], hi(강조 인덱스), m
  ART.kernel4Regs=(w,d,h,o)=>{
    const m=mat(o,"navy"), items=o.items||[{k:"RAX",v:"0"}], n=Math.max(1,items.length);
    const pad=8, rowH=(h-pad*2)/n;
    let s=cube(0,0,0,w,d,h,m);
    for(let i=0;i<4;i++) s+=onT(w*.14+i*w*.2,d*.22,w*.1,d*.56,h,"rgba(10,18,34,.3)");
    s+=onR(d*.16,h*.12,d*.68,h*.76,w,"rgba(255,255,255,.08)");
    items.forEach((it,i)=>{
      const rz=h-pad-(i+1)*rowH+2, rh=Math.max(12,rowH-4);
      const ck=o.hi===i?"sun":(it.clr||"navy"), [bg,kc,vc]=ROW_CLR[ck]||ROW_CLR.navy;
      const fs=Math.min(13.5,Math.max(10,rh*.54));
      s+=onF(w*.05,rz,w*.9,rh,d,bg,'class="k"');
      s+=onF(w*.05,rz,w*.31,rh,d,"rgba(0,0,0,.16)",NOL);
      s+=word(it.k,"F",w*.205,d,rz+rh*.5,fs*.92,kc,true);
      s+=word(it.v,"F",w*.65,d,rz+rh*.5,fs,vc,it.mono);
    });
    return s;
  };
  SIZE.kernel4Regs=[148,56,126];

  // 자원 격리 울타리(cgroup·메모리 공간): ratio(0~1.2), procs(개수), oom(0|1), m
  ART.kernel4Cage=(w,d,h,o)=>{
    const fm=o.oom?MAT.bad:mat(o,"navy"), im=o.oom?MAT.bad:mat(o,"acc"), pw=8, bh=h-18;
    const rat=Math.max(.06,Math.min(1.06,o.ratio??.5)), fh=Math.max(8,Math.round(rat*(bh-8)));
    let s=cube(0,0,0,w,d,10,MAT.steel);
    s+=cube(3,3,10,pw,pw,bh,MAT.steel)+cube(w-3-pw,3,10,pw,pw,bh,MAT.steel)+cube(3,d-3-pw,10,pw,pw,bh,MAT.steel);
    s+=cube(15,15,10,w-30,d-30,fh,im);
    const pn=Math.min(6,o.procs||0);
    if(pn>0){
      const cols=Math.min(3,pn);
      for(let i=0;i<pn;i++){
        const cx=24+(i%cols)*((w-48)/Math.max(1,cols)), cy=24+Math.floor(i/cols)*26;
        s+=cube(cx,cy,10+fh,14,14,12,i%2?MAT.sun:MAT.white);
      }
    }
    const lz=10+bh-6;
    s+=line([[4,d-2,lz],[w-4,d-2,lz]],o.oom?"#ff6b57":"#f8d493",2.2);
    s+=line([[w-2,4,lz],[w-2,d-4,lz]],o.oom?"#ff6b57":"#f8d493",2.2);
    s+=cube(w-3-pw,d-3-pw,10,pw,pw,bh,MAT.steel);
    s+=cube(2,2,h-8,w-4,8,8,fm)+cube(2,2,h-8,8,d-4,8,fm)+cube(w-10,2,h-8,8,d-4,8,fm)+cube(2,d-10,h-8,w-4,8,8,fm);
    if(o.oom) s+=ico("x","S",w/2,d/2,h*.56,40,"#ff6b57",4.5);
    return s;
  };
  SIZE.kernel4Cage=[124,108,108];
}

/* ───────── 1. syscall 명령으로 커널 들어가기 ───────── */
const SYSCALL=(()=>{
  const CHUNKS=[1,16,256,1024,4096], TOTAL=102400, NS_CALL=150;
  const calls=i=>Math.ceil(TOTAL/CHUNKS[i]);
  const fmtNs=v=>v>=1e6?(v/1e6).toFixed(1)+"ms":v>=1e3?(v/1e3).toFixed(1)+"us":num(v)+"ns";
  return {
    id:"syscall",title:"syscall 명령으로 커널 들어가기",sub:"사용자 프로그램이 커널의 문턱을 넘고 안전하게 돌아오는 길이에요.",
    legend:EX,key:"시스템 콜 syscall sysret 링0 링3 커널 스택 인라인 어셈블리 경계 검사",
    init:()=>({step:0,scItem:0,asm:0,stk:1,ret:0,chk:0,chunk:0}),
    enter:S=>{ S.ret=0; },
    acts:{
      retStep:S=>{ S.ret=(S.ret+1)%4; },
      retReset:S=>{ S.ret=0; }
    },
    goals:[["커널에 부탁하는 공식 문",0],["syscall 한 줄이 바꾸는 것",1],["인라인 어셈블리 읽기",2],["커널 스택으로 갈아타기",3],["돌아올 때 되돌리기",4],["밖에서 온 값 검사하기",5],["한 번 부르는 비용 셈하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["프로그램 권한","링 3",0],["부탁받는 곳","커널(링 0)",1]];
      if(s===1) return [["명령","syscall",0],["바뀌는 곳",["RCX 저장","권한 링 0","입구 점프"][S.scItem],1]];
      if(s===2) return [["선택한 줄",["mov rax,1","mov rdi,1","syscall"][S.asm],1],["CPU 상태",S.asm===2?"링 0 진입":"링 3 준비",0]];
      if(s===3) return [["쓰는 스택",S.stk?"커널 스택":"사용자 스택",1],["안전 상태",S.stk?"안전해요":"위험해요",S.stk?0:1]];
      if(s===4) return [["복귀 단계",`${S.ret+1} / 4`,1],["권한",S.ret===3?"링 3 복귀":"링 0 정리",0]];
      if(s===5) return [["검사 결과",S.chk?"거절(오류)":"통과",1],["커널 보호","안전해요",0]];
      const n=calls(S.chunk); return [["호출 횟수",num(n)+"번",1],["예시 시간",fmtNs(n*NS_CALL),1]];
    },
    steps:[
      {n:"공식 문",k:"개념",h:"프로그램이 커널에 부탁하는 문",
       b:`<p>은행 금고에 손님이 직접 못 들어가듯, 파일이나 장치를 다루려면 <b>시스템 콜</b>이라는 공식 창구로 커널에 부탁해요.</p><p>시스템 콜의 큰 뜻은 운영체제(os) 앱에 있어요. 여기서는 x86_64 CPU 안쪽을 따라가요.</p>`,
       r:`평소 프로그램은 권한이 낮은 링 3에서 돌고, 커널은 하드웨어를 다루는 링 0에서 돌아요.`,
       scene:()=>{
         const u=part("laptop","usr",-240,0,{w:102,d:76,h:78}), g=part("kernel4Gate","gt",0,0,{open:1,tag:"창구",m:"acc"}), k=part("server","krn",240,0,{h:104,m:"acc"});
         return {B:[u,g,k],L:[under(u,"사용자(링 3)"),above(g,"시스템 콜 문",{tone:"sun"}),under(k,"커널(링 0)")],W:[{...link(u,g),flow:go2(1.4,"sun",2)},{...link(g,k),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"한 줄의 일",k:"직접 해보기",h:"syscall 명령 한 줄이 하는 일",
       b:`<p>CPU가 <b>syscall</b>을 만나면 권한을 올리고 돌아올 자리까지 한 번에 챙겨요. 항목을 눌러 보세요.</p>`,
       c:S=>ctl(picks("바뀌는 항목","scItem",["돌아올 주소","권한과 상태","커널 입구 점프"],S.scItem))+`<p>${[
         "다음 명령 주소(RIP)를 <b>RCX</b>에 적어 둬요. 일이 끝난 뒤 원래 줄로 돌아오려고요.",
         "상태(RFLAGS)를 <b>R11</b>에 담아 두고 권한을 링 3에서 <b>링 0</b>으로 올려요.",
         "미리 적어 둔 커널 입구 주소로 곧장 점프해요. 엉뚱한 주소로는 뛸 수 없어요."
       ][S.scItem]}</p>`,
       r:`x86_64 커널은 부팅할 때 LSTAR 레지스터에 입구 주소를 미리 적어 둬요.`,
       scene:S=>{
         const c=part("chip","cpu",-230,0,{text:"CPU",m:"sun"}), r=part("kernel4Regs","reg",0,0,{hi:S.scItem,items:[{k:"RCX",v:"복귀 RIP",mono:1},{k:"R11",v:"RFLAGS",mono:1},{k:"RIP",v:"커널 입구"}]}), g=part("kernel4Gate","gt",235,0,{open:1,tag:"링 0",m:"acc"});
         return {B:[c,r,g],L:[under(c,"syscall 실행"),above(r,["RCX에 복귀 주소","R11 저장·링 0","커널 입구로 이동"][S.scItem],{tone:"sun"}),under(g,"커널 진입")],W:[{...link(c,r),flow:go2(1.2,"sun",2)},{...link(r,g),flow:go2(1.2,"acc",2)}]};
       }},
      {n:"코드 보기",k:"직접 해보기",h:"인라인 어셈블리로 부르는 모습",
       b:`<p>보통은 라이브러리가 대신 부르지만, 코드 안에 어셈블리를 넣어 직접 부를 수도 있어요.</p>`,
       c:S=>ctl(picks("어셈블리 줄","asm",["mov rax, 1","mov rdi, 1","syscall"],S.asm))+`<p>${[
         "<b>RAX</b>에 예시 부탁 번호 1번(쓰기)을 담아요.",
         "<b>RDI</b>에 첫 번째 재료(1번=화면 출력)를 담아요.",
         "재료가 모이면 <b>syscall</b>을 실행해 커널로 넘어가요."
       ][S.asm]}</p>`,
       r:`C 코드 안에 어셈블리를 섞는 걸 인라인 어셈블리라고 해요. 평소엔 libc가 대신해 줘요.`,
       scene:S=>{
         const d=part("doc","src",-230,0,{w:60,d:24,h:78,m:"white"}), r=part("kernel4Regs","reg",0,0,{hi:S.asm,items:[{k:"RAX",v:"1 (쓰기)",clr:S.asm>=0?"acc":"navy"},{k:"RDI",v:"1 (화면)",clr:S.asm>=1?"acc":"navy"},{k:"CMD",v:"syscall",clr:S.asm===2?"green":"off",mono:1}]}), c=part("chip","cpu",235,0,{text:S.asm===2?"링 0":"링 3",m:S.asm===2?"green":"sun"});
         return {B:[d,r,c],L:[under(d,"인라인 코드"),above(r,["번호 준비","인자 준비","커널 호출!"][S.asm],{tone:"sun"}),under(c,S.asm===2?"커널 모드":"사용자 모드")],W:[{...link(d,r),flow:go2(1.3,"sun",2)},{...link(r,c),flow:S.asm===2?go2(1.1,"green",2):null}]};
       }},
      {n:"스택 교체",k:"직접 해보기",h:"들어갈 때 커널 스택으로 갈아타요",
       b:`<p><b>syscall</b>은 스택 포인터(RSP)를 안 바꿔요. 커널이 들어가자마자 자기 <b>커널 스택</b>으로 갈아타야 안전해요.</p>`,
       c:S=>ctl(picks("어느 스택을 쓸까요?","stk",["사용자 스택 그대로","커널 스택으로 교체"],S.stk))+`<p>${S.stk?"사용자 RSP를 보관하고 커널 전용 스택으로 바꿔요. 이제 안심하고 일해요.":"사용자 스택은 잘못됐거나 꽉 찼을 수 있어 <b>커널 전체가 멎을 수 있어요.</b>"}</p>`,
       r:`x86_64 커널은 swapgs로 코어별 자료를 찾은 뒤 커널 스택 주소로 RSP를 바꿔요.`,
       scene:S=>{
         const g=part("kernel4Gate","gt",-220,0,{open:1,tag:"진입",m:"acc"});
         const us=part("kernel4Regs","ustk",120,-110,{w:152,h:94,m:S.stk?"off":"bad",items:[{k:"RSP",v:"사용자 스택",clr:S.stk?"off":"bad"},{k:"상태",v:S.stk?"보관됨":"위험!",clr:S.stk?"off":"bad"}]});
         const ks=part("kernel4Regs","kstk",120,110,{w:152,h:94,m:S.stk?"green":"navy",items:[{k:"RSP",v:"커널 스택",clr:S.stk?"green":"navy"},{k:"상태",v:S.stk?"안전 격리":"미사용",clr:S.stk?"green":"off"}]});
         return {B:[g,us,ks],L:[under(g,"커널 입구"),above(us,S.stk?"잠깐 보관":"위험한 선택",{tone:S.stk?"mute":"bad"}),under(ks,S.stk?"커널 전용 스택":"커널 스택",{tone:S.stk?"ok":"mute"})],W:[{...link(g,us,{at:-60}),tone:S.stk?"mute":"bad",flow:S.stk?null:go2(1.2,"bad",2)},{...link(g,ks,{at:-60}),tone:S.stk?"acc":"mute",flow:S.stk?go2(1.2,"green",2):null}]};
       }},
      {n:"돌아오기",k:"직접 해보기",h:"돌아올 때 되돌리는 순서예요",
       b:`<p>커널이 부탁을 마치면 프로그램이 <b>멈췄던 다음 줄</b>로 돌아가야 해요. 눌러서 따라가 보세요.</p>`,
       c:S=>ctl(act("retStep",S.ret===3?"처음부터":"다음 단계"))+`<p>${[
         "1) 커널이 일을 마치고 결과값을 <b>RAX</b>에 적었어요.",
         "2) 아껴 둔 레지스터와 <b>사용자 스택(RSP)</b>을 되돌려요.",
         "3) <b>sysret</b>으로 RCX의 복귀 주소와 R11 상태를 꺼내요.",
         "4) 권한이 <b>링 3</b>으로 내려가고 프로그램이 이어 달려요!"
       ][S.ret]}</p>`,
       r:`커널이 쓰던 임시 값을 레지스터에서 지우고 돌려줘야 비밀이 새지 않아요.`,
       scene:S=>{
         const k=part("server","krn",-240,0,{h:104,m:"acc",st:S.ret===3?"off":"ok"});
         const r=part("kernel4Regs","reg",0,0,{hi:S.ret<3?S.ret:-1,items:[
           {k:"RAX",v:"결과값 기록",clr:S.ret>=0?"green":"navy"},
           {k:"RSP",v:"사용자 스택",clr:S.ret>=1?"green":"navy"},
           {k:"RET",v:"sysret 복귀",clr:S.ret>=2?"green":"navy"}
         ]});
         const u=part("laptop","usr",240,0,{w:102,d:76,h:78,ui:S.ret===3?"web":"wait"});
         return {B:[k,r,u],L:[under(k,"커널 작업 끝"),above(r,["결과 적기","스택 복원","sysret 실행","복귀 완료!"][S.ret],{tone:S.ret===3?"ok":"sun"}),under(u,S.ret===3?"링 3 이어 실행":"기다리는 중")],W:[{...link(k,r),flow:go2(1.3,"sun",2)},{...link(r,u),flow:S.ret>=2?go2(1.1,"green",2):null}]};
       }},
      {n:"값 검사",k:"직접 해보기",h:"밖에서 온 값은 믿지 않고 검사해요",
       b:`<p>사용자가 넘긴 주소나 길이는 실수일 수도, 속임수일 수도 있어요. 커널은 쓰기 전에 <b>경계 검사</b>를 거쳐요.</p>`,
       c:S=>ctl(picks("사용자가 넘긴 값","chk",["내 버퍼 (정상)","커널 주소 (금지)","길이 -1 (잘못됨)"],S.chk))+`<p>${[
         "사용자 영역 안의 주소이고 길이도 알맞아요. 안전하게 복사해 처리해요.",
         "커널 주소를 몰래 넣었어요. 검문소에서 바로 막고 <b>오류</b>를 돌려줘요.",
         "길이가 음수이거나 범위를 넘었어요. 메모리가 깨지지 않게 미리 거절해요."
       ][S.chk]}</p>`,
       r:`커널은 사용자 메모리를 직접 읽지 않고, 경계를 확인하는 전용 복사 함수를 거쳐요.`,
       scene:S=>{
         const ok=S.chk===0, u=part("laptop","usr",-240,0,{w:102,d:76,h:78,ui:ok?"web":"err"});
         const g=part("kernel4Gate","gt",0,0,{open:ok?1:0,st:ok?"ok":"bad",tag:"검사",m:"acc"});
         const k=part("server","krn",240,0,{h:104,m:"acc",st:ok?"ok":"off"});
         return {B:[u,g,k],L:[under(u,["정상 버퍼","커널 주소","잘못된 길이"][S.chk]),above(g,ok?"검사 통과":"문 앞에서 차단",{tone:ok?"ok":"bad"}),under(k,"커널 메모리")],W:[{...link(u,g),flow:go2(1.3,ok?"sun":"bad",2)},{...link(g,k),tone:ok?"road":"cut",flow:ok?go2(1.3,"green",2):null}]};
       }},
      {n:"부르는 비용",k:"직접 해보기",h:"한 번 부르는 값은 얼마나 될까요?",
       legend:"예시 시간(시스템 콜 1회 150ns)으로 100KB 쓰기를 계산했어요.",
       b:`<p>시스템 콜은 권한 전환과 검사 때문에 일반 함수보다 비싸요. <b>100KB</b>를 나눠 쓸 때 시간을 견줘 봐요.</p>`,
       c:S=>{
         const n=calls(S.chunk), t=n*NS_CALL;
         return ctl(range("한 번에 쓰는 크기","chunk",S.chunk,0,4,1,CHUNKS[S.chunk]+"B","1B씩","4096B씩"))+`<p><b>${num(n)}번</b> 불러 예시 시간 <b>${fmtNs(t)}</b>예요. ${S.chunk<2?"조금씩 자주 부르면 문턱 비용이 커요.":"모아 넘기면 호출 수가 뚝 줄어요."}</p>`;
       },
       r:`그래서 C 라이브러리(stdio)는 버퍼에 모아 한꺼번에 써요. 실제 시간은 CPU마다 달라요.`,
       scene:S=>{
         const vals=CHUNKS.map((_,i)=>Math.log10(calls(i)*NS_CALL)-2.5);
         const B=chart(vals,{sp:115,w:68,d:68,unit:42,id:"sc",lag:30,tone:i=>i===S.chunk?"sun":i<2?"bad":"acc"});
         return {B,L:[above(B[S.chunk],`${CHUNKS[S.chunk]}B씩 · ${fmtNs(calls(S.chunk)*NS_CALL)}`,{tone:"sun"}),under(B[0],"1B씩"),under(B[4],"4KB씩")],V:[[0,0,220]]};
       }}
    ]
  };
})();

/* ───────── 2. 시스템 콜 번호표와 인자 ───────── */
const SYSTAB=(()=>{
  const TAB=[
    {n:0,name:"read",desc:"파일에서 읽기",args:["fd","buf","len"]},
    {n:1,name:"write",desc:"파일·화면에 쓰기",args:["fd","buf","len"]},
    {n:2,name:"openat",desc:"파일 열기",args:["dirfd","path","flags"]},
    {n:3,name:"close",desc:"열린 파일 닫기",args:["fd"]},
    {n:4,name:"getpid",desc:"내 PID 묻기",args:[]}
  ];
  const CALLS=[
    {label:"write",no:"1 (예시)",vals:["1 (화면)","msg 주소","5 바이트"]},
    {label:"read",no:"0 (예시)",vals:["3 (파일)","buf 주소","64 바이트"]},
    {label:"close",no:"3 (예시)",vals:["3 (파일)"]}
  ];
  const RETV=[{v:12,t:"12 (12B 읽음)",ok:1},{v:0,t:"0 (파일 끝)",ok:1},{v:-2,t:"-2 (파일 없음)",ok:0},{v:-13,t:"-13 (권한 없음)",ok:0}];
  const QPS=[1e4,1e5,5e5,1e6,5e6];
  const fmtMs=v=>v>=1000?(v/1000).toFixed(2)+"초":v>=10?Math.round(v)+"ms":v.toFixed(1)+"ms";
  return {
    id:"systab",title:"시스템 콜 번호표와 인자",sub:"커널은 이름 대신 번호로 부탁을 알아듣고, 정해진 레지스터에서 재료를 꺼내요.",
    legend:EX,key:"시스템 콜 번호표 RAX RDI RSI RDX R10 errno 음수 vDSO ENOSYS",
    init:()=>({step:0,sno:1,call:0,fill:3,idx:2,retv:0,vdso:0,qps:3,badno:5}),
    goals:[["번호를 담는 약속 자리",0],["예시 번호표에서 이름 찾기",1],["인자를 레지스터 칸에 채우기",2],["번호로 처리기 표 찾기",3],["반환값과 음수 오류 규칙",4],["vDSO로 커널 안 들어가기",5],["없는 번호를 넣었을 때",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["번호 담는 곳","RAX",1],["표 기준","예시 번호표",0]];
      if(s===1) return [["예시 번호",S.sno+"번",0],["찾은 이름",TAB[S.sno].name,1]];
      if(s===2){ const nd=CALLS[S.call].vals.length; return [["필요 인자",nd+"개",0],["채운 칸",`${Math.min(S.fill,nd)} / ${nd}개`,1]]; }
      if(s===3) return [["표 칸 위치",`+${S.idx*8}B`,1],["처리기",TAB[S.idx].name,1]];
      if(s===4){ const r=RETV[S.retv]; return [["RAX 값",String(r.v),1],["판정",r.ok?"성공":`오류(errno ${-r.v})`,1]]; }
      if(s===5){ const t=QPS[S.qps]*(S.vdso?15:150)/1e6; return [["방식",S.vdso?"vDSO(링 3)":"시스템 콜(링 0)",0],["1초 쓴 시간",fmtMs(t),1]]; }
      const ok=S.badno<=4; return [["예시 범위","0 ~ 4번",0],["결과",ok?TAB[S.badno].name:"-ENOSYS 오류",1]];
    },
    steps:[
      {n:"번호 약속",k:"개념",h:"번호를 CPU 레지스터 한 곳에 담아요",
       b:`<p>식당에서 메뉴 이름 대신 <b>“1번이요!”</b> 하고 외치는 것과 같아요. 커널도 글자 대신 숫자 번호를 받아야 빠르게 알아들어요.</p><p>x86_64 리눅스는 이 번호를 늘 <b>RAX</b> 레지스터에 담기로 약속했어요.</p>`,
       r:`진짜 시스템 콜 번호는 CPU 구조(x86_64, ARM64 등)와 커널 버전에 따라 달라요. 이 레슨에서는 이해를 돕는 예시 번호표를 써요.`,
       scene:()=>{
         const u=part("laptop","usr",-240,0,{w:102,d:76,h:78}), r=part("kernel4Regs","reg",0,0,{hi:0,items:[{k:"RAX",v:"부탁 번호"},{k:"RDI",v:"인자 1",clr:"off"},{k:"RSI",v:"인자 2",clr:"off"}]}), k=part("server","krn",240,0,{h:104,m:"acc"});
         return {B:[u,r,k],L:[under(u,"프로그램"),above(r,"RAX에 번호 담기",{tone:"sun"}),under(k,"커널")],W:[{...link(u,r),flow:go2(1.4,"sun",2)},{...link(r,k),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"번호표 찾기",k:"직접 해보기",h:"예시 번호표에서 이름을 찾아요",
       b:`<p>0~4번으로 만든 <b>예시 번호표</b>에서 번호를 골라 보세요. 번호 하나가 커널의 기능 하나와 짝지어요.</p>`,
       c:S=>{ const it=TAB[S.sno]; return ctl(pickN("RAX에 넣을 예시 번호","sno",[0,1,2,3,4],S.sno,"번"))+`<p>예시 <b>${it.n}번</b>은 <b>${it.name}</b>(${it.desc})이에요. 필요한 인자는 ${it.args.length}개예요.</p>`; },
       r:`실제 리눅스 커널에는 수백 개의 시스템 콜이 있어요. 진짜 번호는 CPU 구조마다 다르므로 표를 보고 확인해요.`,
       scene:S=>{
         const it=TAB[S.sno], r=part("kernel4Regs","reg",-190,0,{hi:0,items:[{k:"RAX",v:`${it.n} (예시)`},{k:"이름",v:it.name,clr:"acc",mono:1},{k:"인자",v:it.args.length+"개",clr:"navy"}]});
         const d=part("drawers","tab",170,0,{r:5,c:1,open:S.sno,m:"card"});
         return {B:[r,d],L:[under(r,"RAX 레지스터"),above(d,`${it.n}번 → ${it.name}`,{tone:"sun"}),under(d,"예시 번호표(0~4)")],W:[{...link(r,d),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"인자 채우기",k:"직접 해보기",h:"인자를 레지스터에 순서대로 담아요",
       b:`<p>재료(인자)는 <b>RDI → RSI → RDX → R10 → R8 → R9</b> 순으로 채워요.</p>`,
       c:S=>{
         const c=CALLS[S.call], nd=c.vals.length, filled=Math.min(S.fill,nd);
         return ctl(picks("예시 부탁","call",CALLS.map(x=>x.label),S.call)+range("채울 인자 칸 수","fill",S.fill,0,3,1,S.fill+"칸","0칸","3칸"))+`<p>필요한 ${nd}칸 중 <b>${filled}칸</b>을 채웠어요. ${filled<nd?"빈 칸을 더 채워 보세요.":S.fill>nd?"남는 칸은 안 써요.":"준비 끝!"}</p>`;
       },
       r:`syscall이 RCX에 복귀 주소를 써서, 4번째 인자는 RCX 대신 R10에 담아요.`,
       scene:S=>{
         const c=CALLS[S.call], nd=c.vals.length, ok=S.fill>=nd;
         const ks=["RDI","RSI","RDX"], rows=[{k:"RAX",v:c.no,clr:"acc"}];
         ks.forEach((k,i)=>{
           if(i>=nd) rows.push({k,v:"(안 씀)",clr:"off"});
           else if(i<S.fill) rows.push({k,v:c.vals[i],clr:"green"});
           else rows.push({k,v:"비어 있음",clr:"bad"});
         });
         const r=part("kernel4Regs","reg",90,0,{w:168,h:142,items:rows});
         const p=part("pack","arg",-210,0,{w:68,d:58,h:48,m:ok?"green":"sun",text:`${Math.min(S.fill,nd)}/${nd}`});
         return {B:[p,r],L:[under(p,"부탁 재료"),above(r,ok?"준비 완료!":"재료를 더 채워요",{tone:ok?"ok":"sun"})],W:[{...link(p,r),flow:S.fill?go2(1.2,ok?"green":"sun",2):null}]};
       }},
      {n:"표 칸 찾기",k:"직접 해보기",h:"커널이 번호로 처리기 표를 찾아요",
       legend:"64비트 주소 한 칸(8바이트) 기준으로 칸 위치를 계산했어요.",
       b:`<p>커널의 <b>시스템 콜 표</b>에는 처리기 주소가 줄지어 있어요. RAX 번호에 8B를 곱해 바로 찾아가요.</p>`,
       c:S=>{ const it=TAB[S.idx]; return ctl(range("예시 번호 (RAX)","idx",S.idx,0,4,1,S.idx+"번","0번","4번"))+`<p>표 시작 + (${S.idx} × 8B) = <b>+${S.idx*8}B</b>에서 <b>${it.name} 처리기</b>를 꺼내요.</p>`; },
       r:`배열에서 바로 꺼내기 때문에 시스템 콜이 수백 개여도 찾는 시간은 거의 같아요.`,
       scene:S=>{
         const it=TAB[S.idx];
         const r=part("kernel4Regs","reg",-240,0,{w:130,h:106,hi:0,items:[{k:"RAX",v:`${S.idx}번`},{k:"위치",v:`+${S.idx*8}B`,clr:"acc",mono:1}]});
         const d=part("drawers","tab",0,0,{r:5,c:1,open:S.idx,m:"card"});
         const k=part("server","krn",240,0,{h:100,m:"acc",icon:"gear"});
         return {B:[r,d,k],L:[under(r,"번호 계산"),above(d,`+${S.idx*8}B 칸`,{tone:"sun"}),under(k,`${it.name} 처리기`)],W:[{...link(r,d),flow:go2(1.2,"sun",2)},{...link(d,k),flow:go2(1.2,"acc",2)}]};
       }},
      {n:"결과와 오류",k:"직접 해보기",h:"반환값과 음수 오류 규칙",
       b:`<p>커널은 결과를 다시 <b>RAX</b>에 담아 돌려줘요. 0 이상이면 성공, <b>음수</b>면 오류 번호예요.</p>`,
       c:S=>{
         const r=RETV[S.retv];
         return ctl(picks("커널이 돌려준 RAX 값","retv",RETV.map(x=>x.t),S.retv))+`<p>${r.ok?"0 이상이라 <b>성공</b>이에요. C 라이브러리도 이 숫자를 그대로 돌려줘요.":`음수라 <b>오류</b>예요. 라이브러리가 부호를 뒤집어 <code>errno = ${-r.v}</code>에 적고 <b>-1</b>을 돌려줘요.`}</p>`;
       },
       r:`커널은 -ENOENT(-2), -EACCES(-13) 같은 음수로 알리고, 라이브러리가 errno로 바꿔요.`,
       scene:S=>{
         const r=RETV[S.retv], k=part("server","krn",-240,0,{h:100,m:"acc"});
         const rg=part("kernel4Regs","reg",0,0,{w:146,h:106,items:[{k:"RAX",v:String(r.v),clr:r.ok?"green":"bad",mono:1},{k:"errno",v:r.ok?"0 (정상)":String(-r.v),clr:r.ok?"off":"sun",mono:1}]});
         const u=part("laptop","usr",240,0,{w:102,d:76,h:78,ui:r.ok?"web":"err"});
         return {B:[k,rg,u],L:[under(k,"커널 반환"),above(rg,r.ok?"0 이상 = 성공":"음수 = 오류",{tone:r.ok?"ok":"bad"}),under(u,r.ok?"결과 사용":"-1과 errno")],W:[{...link(k,rg),flow:go2(1.3,r.ok?"green":"bad",2)},{...link(rg,u),flow:go2(1.3,r.ok?"green":"bad",2)}]};
       }},
      {n:"vDSO 지름길",k:"직접 해보기",h:"읽기만 하는 일은 커널 안 들어가요",
       legend:"예시 시간(시스템 콜 150ns, vDSO 15ns)으로 1초간 비용을 계산했어요.",
       b:`<p>시각 읽기처럼 자주 부르는 읽기 작업은 커널이 메모리를 나눠 써요. 이걸 <b>vDSO</b>라고 해요.</p>`,
       c:S=>{
         const n=QPS[S.qps], t=n*(S.vdso?15:150)/1e6;
         return ctl(picks("시각 묻는 방식","vdso",["일반 시스템 콜","vDSO 지름길"],S.vdso)+range("1초에 묻는 횟수","qps",S.qps,0,4,1,big(n)+"번","1만","500만"))+`<p>1초에 <b>${fmtMs(t)}</b>예요. ${S.vdso?"링 3에서 바로 읽어 문턱 비용을 아껴요.":"매번 권한을 바꿔 호출이 많을수록 느려져요."}</p>`;
       },
       r:`3장에서 본 시계 읽기(clock_gettime)가 대표적이에요. 커널이 공유 페이지에 시각을 적어 둬요.`,
       scene:S=>{
         const u=part("laptop","usr",-240,0,{w:100,d:74,h:76});
         const g=part("kernel4Gate","gt",0,-105,{open:S.vdso?0:1,st:S.vdso?"off":"ok",tag:"링 0",m:"acc"});
         const v=part("chip","vdso",0,105,{text:"vDSO",m:S.vdso?"sun":"off",st:S.vdso?"ok":"off"});
         const ck=part("clock","clk",240,0,{t:S.vdso?.25:.75});
         return {B:[u,g,v,ck],L:[under(u,"프로그램"),above(g,S.vdso?"건너뜀":"커널 경유",{tone:S.vdso?"mute":"sun"}),under(v,S.vdso?"공유 페이지(링 3)":"미사용",{tone:S.vdso?"ok":"mute"}),above(ck,"지금 시각")],W:[
           {...link(u,g,{at:-120}),tone:S.vdso?"mute":"road",flow:S.vdso?null:go2(1.8,"bad",2)},
           {...link(g,ck,{at:120}),tone:S.vdso?"mute":"road",flow:S.vdso?null:go2(1.8,"bad",2)},
           {...link(u,v,{at:-120}),tone:S.vdso?"acc":"mute",flow:S.vdso?go2(.9,"green",3):null},
           {...link(v,ck,{at:120}),tone:S.vdso?"acc":"mute",flow:S.vdso?go2(.9,"green",3):null}
         ]};
       }},
      {n:"없는 번호",k:"직접 해보기",h:"잘못된 번호를 넣으면 막아 줘요",
       b:`<p>예시 표는 0~4번뿐이에요. 범위를 넘는 번호를 넣으면 표 바깥을 읽지 않게 문 앞에서 막아요.</p>`,
       c:S=>{
         const ok=S.badno<=4;
         return ctl(pickN("RAX에 넣을 번호","badno",[1,4,5,999],S.badno,"번"))+`<p>${ok?`범위 안이에요. <b>${TAB[S.badno].name}</b> 처리기로 이동해요.`:"표 끝을 넘었어요! <b>-ENOSYS</b>(기능 없음) 오류를 돌려줘요."}</p>`;
       },
       r:`새 기능을 옛 커널에서 부를 때도 -ENOSYS가 나와요. 프로그램은 대체 길로 돌아가요.`,
       scene:S=>{
         const ok=S.badno<=4;
         const r=part("kernel4Regs","reg",-240,0,{w:132,h:104,items:[{k:"RAX",v:S.badno+"번",clr:ok?"green":"bad"},{k:"범위",v:"0 ~ 4",clr:"navy"}]});
         const g=part("kernel4Gate","gt",0,0,{open:ok?1:0,st:ok?"ok":"bad",tag:"범위"});
         const d=part("drawers","tab",240,0,{r:5,c:1,open:ok?S.badno:-1,st:ok?"ok":"off",m:"card"});
         return {B:[r,g,d],L:[under(r,"입력 번호"),above(g,ok?"범위 안 통과":"-ENOSYS 거절",{tone:ok?"ok":"bad"}),under(d,"예시 번호표")],W:[{...link(r,g),flow:go2(1.2,ok?"green":"bad",2)},{...link(g,d),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",2):null}]};
       }}
    ]
  };
})();

/* ───────── 3. 프로그램 실행의 순간 ───────── */
const EXECVE=(()=>{
  const HDR=[
    {k:"0B (4B)",nm:"매직 번호",v:"7f 45 4c 46",t:"파일 맨 앞 4바이트가 <b>\\x7fELF</b>여야 해요. 틀리면 ELF 파일이 아니라고 거절해요."},
    {k:"18B (2B)",nm:"CPU 종류",v:"x86_64",t:"어느 CPU용 기계어인지 적혀 있어요. 지금 CPU와 다르면 실행을 막아요."},
    {k:"24B (8B)",nm:"시작 주소",v:"0x401000",t:"<b>진입점(entry)</b> 주소예요. 준비를 마치면 CPU가 이 주소로 점프해요."},
    {k:"32B (8B)",nm:"구역 표",v:"+64B 위치",t:"코드·데이터 구역 목록(프로그램 헤더)이 파일 몇 바이트 뒤에 있는지 알려 줘요."}
  ];
  const SEGS=[
    {nm:".text",p:"R-X",m:"acc",t:"기계어 명령이 들어 있어요. <b>읽기·실행</b>만 허용하고 쓰기를 막아 변조를 예방해요."},
    {nm:".rodata",p:"R--",m:"sun",t:"고정 글자와 상수가 들어 있어요. <b>읽기 전용</b>이라 실수로 고치면 바로 막혀요."},
    {nm:".data",p:"RW-",m:"green",t:"바뀌는 변수가 들어 있어요. <b>읽기·쓰기</b>는 되지만 실행은 막아 공격 코드를 차단해요."}
  ];
  const stkCalc=S=>{
    const ptr=(1+S.argc+1+S.envc+1)*8, str=S.argc*16+S.envc*24, tot=Math.ceil((ptr+str)/16)*16;
    return {ptr,str,tot};
  };
  return {
    id:"execve",title:"프로그램 실행의 순간",sub:"디스크의 실행 파일이 메모리와 스택을 갖추고 첫 명령을 시작하기까지예요.",
    legend:EX,key:"execve ELF 헤더 세그먼트 스택 argc argv envp 진입점 요구 페이징 실행 권한",
    init:()=>({step:0,hdr:0,seg:0,argc:2,envc:2,ex:0,pgs:8,perm:0}),
    enter:S=>{ S.ex=0; },
    acts:{
      exStep:S=>{ S.ex=(S.ex+1)%4; },
      exReset:S=>{ S.ex=0; }
    },
    goals:[["옛 모습을 지우고 새로 입히기",0],["ELF 머리 칸 읽기",1],["구역을 주소에 싣기",2],["스택에 인자·환경 쌓기",3],["시작 주소로 점프",4],["필요할 때만 읽어 오기",5],["실행 권한 검사",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["프로세스 번호","PID 42 (유지)",0],["바뀌는 것","코드·데이터·스택",1]];
      if(s===1) return [["머리 칸",HDR[S.hdr].k,1],["뜻",HDR[S.hdr].nm,1]];
      if(s===2) return [["구역",SEGS[S.seg].nm,0],["허용 권한",SEGS[S.seg].p,1]];
      if(s===3){ const k=stkCalc(S); return [["포인터 칸",k.ptr+"B",0],["초기 스택",k.tot+"B",1]]; }
      if(s===4) return [["실행 준비",`${S.ex+1} / 4`,1],["상태",S.ex===3?"진입점 실행 중":"커널 준비 중",1]];
      if(s===5) return [["올린 메모리",`${S.pgs*4} KiB`,1],["아낀 비율",`${Math.round((1-S.pgs/64)*100)}%`,0]];
      return [["검사 결과",["통과","-EACCES","-ENOEXEC"][S.perm],1],["실행",S.perm?"막힘":"시작됨",0]];
    },
    steps:[
      {n:"새로 입히기",k:"개념",h:"옛 프로그램 모습을 지우고 새로 입혀요",
       b:`<p><b>execve</b>는 새 프로세스를 만들지 않아요. 번호(PID)는 그대로 두고, 안의 코드와 메모리만 새 파일로 <b>통째로 갈아입혀요.</b></p><p>셸에서 명령을 입력하는 법은 터미널 모험(terminal) 앱에 있어요. 셸도 명령을 실행할 때 뒤에서 execve를 불러요.</p>`,
       r:`보통 셸은 fork로 복제본을 먼저 만든 뒤, 자식 쪽에서 execve를 불러 새 프로그램으로 바꿔요.`,
       scene:()=>{
         const f=part("doc","elf",-240,0,{w:62,d:24,h:82,m:"sun"}), c=part("kernel4Cage","proc",0,0,{m:"acc",ratio:.65,procs:3}), k=part("server","krn",240,0,{h:104,m:"navy"});
         return {B:[f,c,k],L:[under(f,"새 실행 파일"),above(c,"PID 42 유지 · 내용 교체",{tone:"sun"}),under(k,"커널 execve")],W:[{...link(f,c),flow:go2(1.4,"sun",2)},{...link(k,c),flow:go2(1.4,"acc",2)}]};
       }},
      {n:"ELF 머리",k:"직접 해보기",h:"ELF 파일 머리의 칸을 읽어 봐요",
       legend:"64비트 ELF 헤더의 표준 오프셋과 예시 값이에요.",
       b:`<p>리눅스 실행 파일은 <b>ELF</b> 형식이에요. 맨 앞 머리 칸을 읽어야 실행할 수 있는지 알아요.</p>`,
       c:S=>ctl(picks("머리 칸","hdr",HDR.map(h=>h.nm),S.hdr))+`<p><b>${HDR[S.hdr].k}</b>, 예시 <code>${HDR[S.hdr].v}</code>. ${HDR[S.hdr].t}</p>`,
       r:`앞이 #!이면 커널이 첫 줄의 스크립트 해석기(예: /bin/sh)를 대신 실행해요.`,
       scene:S=>{
         const r=part("kernel4Regs","hdr",-130,0,{w:176,h:146,hi:S.hdr,items:HDR.map(h=>({k:h.k.split(" ")[0],v:h.v,mono:1}))});
         const k=part("server","krn",195,0,{h:104,m:"acc",icon:"search"});
         return {B:[r,k],L:[under(r,"ELF 헤더 (64B)"),above(k,HDR[S.hdr].nm+" 확인",{tone:"sun"})],W:[{...link(r,k),flow:go2(1.2,"sun",2)}]};
       }},
      {n:"구역 싣기",k:"직접 해보기",h:"구역(세그먼트)을 주소 공간에 실어요",
       b:`<p>ELF 안에는 성격이 다른 <b>세그먼트</b>가 나뉘어 있어요. 구역마다 권한을 따로 걸어 지켜요.</p>`,
       c:S=>ctl(picks("구역 고르기","seg",SEGS.map(x=>`${x.nm} (${x.p})`),S.seg))+`<p>${SEGS[S.seg].t}</p>`,
       r:`쓰기와 실행을 함께 막는 원칙(W^X)으로 데이터 속 공격 코드 실행을 막아요.`,
       scene:S=>{
         const f=part("doc","elf",-240,0,{w:62,d:24,h:82,m:"white"});
         const bs=SEGS.map((x,i)=>part("bar","sg"+i,120,(i-1)*115,{w:136,d:58,h:44,m:i===S.seg?"sun":x.m}));
         return {B:[f,...bs],L:[under(f,"ELF 파일"),...bs.map((b,i)=>above(b,`${SEGS[i].nm} · ${SEGS[i].p}`,{tone:i===S.seg?"sun":"mute"}))],W:bs.map((b,i)=>({...link(f,b,{at:-75}),tone:i===S.seg?"sun":"road",flow:i===S.seg?go2(1.1,"sun",2):null}))};
       }},
      {n:"스택 쌓기",k:"직접 해보기",h:"스택에 인자와 환경 값을 쌓아요",
       legend:"64비트 포인터 8B, 인자 16B·환경 24B 예시 길이로 16B 맞춤 계산했어요.",
       b:`<p>시작 전에 사용자 <b>스택</b> 꼭대기에 <b>argc</b>, <b>argv</b>, <b>envp</b>를 쌓아요.</p>`,
       c:S=>{
         const k=stkCalc(S);
         return ctl(range("인자 수 (argc)","argc",S.argc,1,5,1,S.argc+"개","1개","5개")+range("환경 변수 수 (envp)","envc",S.envc,1,6,1,S.envc+"개","1개","6개"))+`<p>포인터 ${k.ptr}B + 글자 ${k.str}B, 정렬까지 총 <b>${k.tot}B</b>예요. RSP는 <code>argc</code>를 가리켜요.</p>`;
       },
       r:`x86_64 규약에 따라 시작 시 RSP는 16바이트 배수로 맞춘 뒤 넘겨요.`,
       scene:S=>{
         const k=stkCalc(S);
         const r=part("kernel4Regs","stk",-140,0,{w:168,h:146,hi:0,items:[
           {k:"argc",v:`${S.argc} (8B)`,mono:1},
           {k:"argv",v:`${S.argc}칸+NULL`,clr:"acc"},
           {k:"envp",v:`${S.envc}칸+NULL`,clr:"green"},
           {k:"글자",v:`${k.str}B`,clr:"navy",mono:1}
         ]});
         const c=part("kernel4Cage","mem",175,0,{m:"acc",ratio:Math.min(1,k.tot/320),procs:Math.min(6,Math.ceil((S.argc+S.envc)/2))});
         return {B:[r,c],L:[under(r,"RSP → argc"),above(c,`초기 스택 ${k.tot}B`,{tone:"sun"})],W:[{...link(r,c),flow:go2(1.3,"sun",2)}]};
       }},
      {n:"시작점 점프",k:"직접 해보기",h:"프로그램 시작 주소로 점프해요",
       b:`<p>준비가 끝나면 커널이 <b>진입점</b>으로 돌아가며 드디어 첫 명령이 돌아요.</p>`,
       c:S=>ctl(act("exStep",S.ex===3?"처음부터":"다음 단계"))+`<p>${[
         "1) 옛 메모리 지도를 비우고 새 ELF 구역을 배치했어요.",
         "2) 새 스택 꼭대기에 argc·argv·envp를 쌓고 RSP를 맞췄어요.",
         "3) 복귀 주소(RIP)를 ELF 머리의 <b>진입점</b>으로 바꿔 적었어요.",
         "4) 링 3으로 돌아오며 첫 명령이 실행돼요!"
       ][S.ex]}</p>`,
       r:`C 프로그램의 실제 진입점은 보통 main() 앞의 _start예요. 준비 후 main()을 불러요.`,
       scene:S=>{
         const f=part("doc","elf",-240,0,{w:60,d:24,h:78,m:"sun"});
         const r=part("kernel4Regs","reg",0,0,{hi:S.ex<3?S.ex:-1,items:[
           {k:"MAP",v:"새 구역 배치",clr:S.ex>=0?"green":"navy"},
           {k:"RSP",v:"새 스택 끝",clr:S.ex>=1?"green":"navy"},
           {k:"RIP",v:"0x401000",clr:S.ex>=2?"green":"navy",mono:1}
         ]});
         const c=part("chip","cpu",240,0,{text:S.ex===3?"RUN":"WAIT",m:S.ex===3?"green":"off",st:S.ex===3?"ok":"off"});
         return {B:[f,r,c],L:[under(f,"ELF"),above(r,["구역 배치","스택 준비","진입점 설정","실행 시작!"][S.ex],{tone:S.ex===3?"ok":"sun"}),under(c,S.ex===3?"링 3 실행 중":"대기 중")],W:[{...link(f,r),flow:go2(1.2,"sun",2)},{...link(r,c),flow:S.ex>=2?go2(1.1,"green",2):null}]};
       }},
      {n:"필요할 때만",k:"직접 해보기",h:"실행 파일을 한꺼번에 다 읽지 않아요",
       legend:"총 64페이지(256 KiB, 1쪽=4 KiB) 예시 파일로 계산했어요.",
       b:`<p>큰 파일도 처음에 다 읽지 않아요. 지도만 긋고 <b>실제로 닿은 페이지</b>만 읽어 와요.</p>`,
       c:S=>{
         const kb=S.pgs*4, sv=Math.round((1-S.pgs/64)*100);
         return ctl(range("닿은 페이지 수","pgs",S.pgs,1,64,1,`${S.pgs} / 64쪽`,"시작 직후","전체"))+`<p>256 KiB 중 <b>${kb} KiB</b>만 올렸어요(${sv}% 아낌). ${S.pgs<=12?"꼭 필요한 몇 쪽만 읽어 빨리 켜져요.":"안 쓴 페이지는 디스크에 남아요."}</p>`;
       },
       r:`요구 페이징이라고 해요. 안 올린 주소에 처음 닿으면 페이지 폴트로 채워요.`,
       scene:S=>{
         const d=part("db","dsk",-210,0,{m:"navy",n:4}), c=part("kernel4Cage","mem",130,0,{m:"acc",ratio:S.pgs/64,procs:Math.min(6,Math.ceil(S.pgs/10))});
         return {B:[d,c],L:[under(d,"디스크 64쪽"),above(c,`${S.pgs}쪽 올림 (${S.pgs*4} KiB)`,{tone:"sun"}),under(c,"프로세스 메모리")],W:[{...link(d,c),flow:go2(Math.max(.7,2.4-S.pgs/32),"sun",Math.min(4,Math.ceil(S.pgs/16)))}]};
       }},
      {n:"실행 권한",k:"직접 해보기",h:"실행 권한이 없으면 문 앞에서 막혀요",
       b:`<p>파일이 있어도 <b>실행 권한(x)</b>이 없거나 형식이 깨지면 커널이 막아요. 조건을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("파일 상태","perm",["정상 ELF + x","x권한 없음","형식 깨짐"],S.perm))+`<p>${[
         "실행 권한과 ELF 머리가 모두 맞아요. 새 프로그램이 무사히 시작돼요.",
         "실행(x) 비트가 꺼져 있어요. <b>-EACCES</b>(권한 없음) 오류로 막아요.",
         "ELF 매직 번호가 틀려요. <b>-ENOEXEC</b>(실행 형식 오류)로 거절해요."
       ][S.perm]}</p>`,
       r:`chmod 권한 설정은 터미널 모험(terminal) 앱에서 해 볼 수 있어요.`,
       scene:S=>{
         const ok=S.perm===0, f=part("doc","elf",-240,0,{w:62,d:24,h:82,m:S.perm===2?"bad":"white"});
         const g=part("kernel4Gate","gt",0,0,{open:ok?1:0,st:ok?"ok":"bad",tag:"x·ELF",m:"acc"});
         const c=part("chip","cpu",240,0,{text:ok?"RUN":"STOP",m:ok?"green":"off",st:ok?"ok":"off"});
         return {B:[f,g,c],L:[under(f,["정상 ELF","x권한 없음","깨진 파일"][S.perm]),above(g,ok?"검사 통과":["","-EACCES","-ENOEXEC"][S.perm],{tone:ok?"ok":"bad"}),under(c,ok?"실행 시작":"실행 막힘")],W:[{...link(f,g),flow:go2(1.2,ok?"sun":"bad",2)},{...link(g,c),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",2):null}]};
       }}
    ]
  };
})();

/* ───────── 4. open 한 번의 길 ───────── */
const OPENPATH=(()=>{
  const INIT_FDS=[1,1,1,1,1,1,0,0];
  const nextFree=a=>a.indexOf(0);
  const WALK=["/","home","bob","note.txt"];
  return {
    id:"openpath",title:"open 한 번의 길",sub:"파일 경로 글자가 숫자 번호표(파일 서술자)로 바뀌고 한도를 지키는 과정이에요.",
    legend:EX,key:"open openat 파일 서술자 fd 경로 탐색 dcache VFS 한도 ulimit EMFILE 누수",
    init:()=>({step:0,wstep:0,fs:0,fds:[...INIT_FDS],lastFd:-1,lim:32,opened:12,ov:0,fixLeak:0,lused:3}),
    enter:S=>{ S.wstep=0; S.fds=[...INIT_FDS]; S.lastFd=-1; S.lused=3; },
    changed:(S,k)=>{ if(k==="fixLeak") S.lused=3; },
    acts:{
      walkNext:S=>{ S.wstep=(S.wstep+1)%4; },
      fdOpen:S=>{ const i=nextFree(S.fds); if(i>=0){ S.fds[i]=1; S.lastFd=i; } else { S.fds=[...INIT_FDS]; S.lastFd=-1; } },
      fdClose4:S=>{ if(S.fds[4]){ S.fds[4]=0; S.lastFd=-2; } else if(S.fds[3]){ S.fds[3]=0; S.lastFd=-3; } else { S.fds=[...INIT_FDS]; S.lastFd=-1; } },
      leakStep:S=>{
        if(S.fixLeak){ S.lused=S.lused===3?4:3; return; }
        if(S.lused>=32){ S.lused=3; return; }
        S.lused=Math.min(32,S.lused+3);
        if(S.lused>=32) return false;
      }
    },
    goals:[["이름이 숫자 번호표로 바뀌기",0],["경로를 조각씩 나눠 찾기",1],["권한 검사와 저장소 갈림길",2],["가장 작은 빈 번호 배정",3],["프로세스별 열기 한도",4],["한도를 넘으면 받는 오류",5],["닫기를 잊으면 생기는 누수",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["넣은 이름","/etc/hosts",0],["받은 번호표","FD 3",1]];
      if(s===1) return [["지금 위치",["/","/home","/home/bob","note.txt"][S.wstep],1],["걸음",`${S.wstep+1} / 4`,0]];
      if(s===2) return [["권한 검사",S.fs===2?"거절":"통과",1],["담당 저장소",["디스크(ext4)","가상(procfs)","막힘"][S.fs],1]];
      if(s===3){ const nf=nextFree(S.fds); return [["열린 수",S.fds.filter(Boolean).length+"개",0],["다음 배정",nf>=0?`FD ${nf}`:"가득 참",1]]; }
      if(s===4){ const left=S.lim-S.opened; return [["열린 / 한도",`${S.opened} / ${S.lim}개`,1],["남은 칸",left>=0?left+"칸":"한도 초과!",left<=0?1:0]]; }
      if(s===5) return [["번호표 상태",S.ov===2?"여유 생김":"꽉 참",0],["결과",S.ov===2?"성공":"-EMFILE 오류",1]];
      return [["열린 번호표",`${S.lused} / 32개`,1],["상태",S.lused>=32?"EMFILE 멈춤!":S.fixLeak?"안정적":"쌓이는 중",S.lused>=32?1:0]];
    },
    steps:[
      {n:"숫자 번호표",k:"개념",h:"파일 이름이 숫자 번호표로 바뀌어요",
       b:`<p>도서관에서 긴 책 제목 대신 짧은 <b>대출 번호</b>를 쓰듯, 커널은 파일을 열면 정수 번호인 <b>파일 서술자(FD)</b>를 줘요.</p><p>그다음 읽기·쓰기·닫기는 모두 이 번호표 하나로 부탁해요.</p>`,
       r:`0번은 표준 입력(키보드), 1번은 표준 출력(화면), 2번은 표준 오류로 보통 미리 열려 있어요.`,
       scene:()=>{
         const d=part("doc","fn",-240,0,{w:62,d:24,h:82,m:"sun"}), g=part("kernel4Gate","gt",0,0,{open:1,tag:"open",m:"acc"});
         const r=part("kernel4Regs","fd",240,0,{hi:3,items:[{k:"FD 0",v:"stdin",clr:"off",mono:1},{k:"FD 1",v:"stdout",clr:"off",mono:1},{k:"FD 2",v:"stderr",clr:"off",mono:1},{k:"FD 3",v:"hosts",mono:1}]});
         return {B:[d,g,r],L:[under(d,"/etc/hosts"),above(g,"번호표 발급",{tone:"sun"}),under(r,"열린 파일 표")],W:[{...link(d,g),flow:go2(1.4,"sun",2)},{...link(g,r),flow:go2(1.4,"green",2)}]};
       }},
      {n:"경로 걷기",k:"직접 해보기",h:"경로를 한 조각씩 나눠 찾아요",
       b:`<p><code>/home/bob/note.txt</code>를 슬래시(/)로 나눠 루트부터 한 칸씩 내려가요.</p>`,
       c:S=>ctl(act("walkNext",S.wstep===3?"처음부터":"다음 조각"))+`<p>${[
         "1) 맨 앞 <b>/</b>(루트 폴더)에서 출발해요.",
         "2) 루트 안에서 <b>home</b>을 찾아요. 캐시(dcache)에 있으면 바로 넘어가요.",
         "3) <b>bob</b>으로 들어가요. 폴더마다 통과 권한(x)을 확인해요.",
         "4) <b>note.txt</b>의 파일 정보(inode)에 도착했어요!"
       ][S.wstep]}</p>`,
       r:`리눅스는 자주 본 경로 조각을 메모리의 dcache에 기억해 디스크 읽기를 줄여요.`,
       scene:S=>{
         const xs=[-260,-88,88,260];
         const bs=WALK.map((nm,i)=>i<3?part("drawers","w"+i,xs[i],0,{w:84,d:54,h:76,r:3,c:2,open:i===S.wstep?1:-1,m:i<=S.wstep?"sun":"card"}):part("doc","w3",xs[3],0,{w:58,d:24,h:78,m:S.wstep===3?"green":"white"}));
         return {B:bs,L:bs.map((b,i)=>(i%2?above:under)(b,WALK[i],{tone:i===S.wstep?"sun":i<S.wstep?"ok":"mute"})),W:[0,1,2].map(i=>({...link(bs[i],bs[i+1]),tone:i<S.wstep?"acc":"road",flow:i===S.wstep-1?go2(1,"sun",2):null}))};
       }},
      {n:"권한과 VFS",k:"직접 해보기",h:"권한 검사와 저장소 갈림길을 지나요",
       b:`<p>파일을 찾으면 <b>권한 검사</b>를 거친 뒤, <b>VFS</b>가 저장소 담당자에게 일을 넘겨요.</p>`,
       c:S=>ctl(picks("열려는 파일","fs",["/home/a.txt (디스크)","/proc/cpuinfo (가상)","/etc/shadow (금지)"],S.fs))+`<p>${[
         "권한 통과! <b>ext4 같은 디스크 파일시스템</b>이 저장 장치에서 읽어요.",
         "권한 통과! 가상 파일이라 <b>procfs</b>가 커널 정보를 글자로 만들어 줘요.",
         "읽기 권한이 없어요. 저장소에 가기 전에 <b>-EACCES</b>로 막혀요."
       ][S.fs]}</p>`,
       r:`VFS 덕분에 디스크 파일이든 가상 파일이든 똑같이 open과 read로 다뤄요.`,
       scene:S=>{
         const g=part("kernel4Gate","gt",-200,0,{open:S.fs===2?0:1,st:S.fs===2?"bad":"ok",tag:"VFS",m:"acc"});
         const d=part("db","ext",175,-105,{m:S.fs===0?"sun":"navy",st:S.fs===0?"ok":"off"});
         const p=part("chip","prc",175,105,{text:"proc",m:S.fs===1?"sun":"off",st:S.fs===1?"ok":"off"});
         return {B:[g,d,p],L:[under(g,S.fs===2?"권한 거절":"권한 통과 · VFS",{tone:S.fs===2?"bad":"ok"}),above(d,"디스크(ext4)",{tone:S.fs===0?"sun":"mute"}),under(p,"가상(procfs)",{tone:S.fs===1?"sun":"mute"})],W:[
           {...link(g,d,{at:-15}),tone:S.fs===0?"sun":S.fs===2?"cut":"mute",flow:S.fs===0?go2(1.2,"sun",2):null},
           {...link(g,p,{at:-15}),tone:S.fs===1?"sun":S.fs===2?"cut":"mute",flow:S.fs===1?go2(1.2,"sun",2):null}
         ]};
       }},
      {n:"빈 번호 찾기",k:"직접 해보기",h:"가장 작은 빈 번호를 배정해요",
       legend:"실제 리눅스의 최소 빈 FD 배정 규칙대로 계산했어요.",
       b:`<p>새 파일을 열면 0번부터 살펴 <b>가장 작은 빈 번호</b>를 줘요. 4번을 닫고 새 파일을 열어 보세요.</p>`,
       c:S=>{
         const nf=nextFree(S.fds);
         return ctl(act("fdOpen",nf>=0?"새 파일 열기":"처음으로")+act("fdClose4",S.fds[4]?"4번 닫기":S.fds[3]?"3번 닫기":"처음으로",1))+`<p>다음 배정은 <b>${nf>=0?nf+"번":"꽉 참"}</b>이에요. ${S.lastFd>=0?`방금 <b>FD ${S.lastFd}</b>를 줬어요!`:S.lastFd<-1?"빈 칸이 생겼어요. 새 파일을 열어 보세요.":"지금은 0~5번이 차 있어요."}</p>`;
       },
       r:`POSIX 규칙상 open은 사용 중이지 않은 가장 작은 0 이상의 정수를 줘요.`,
       scene:S=>{
         const nf=nextFree(S.fds);
         const mk=(i)=>({k:`FD ${i}`,v:i<3?["stdin","stdout","stderr"][i]:S.fds[i]?(i===S.lastFd?"방금 배정":"열림"):"비어 있음",clr:i===S.lastFd?"sun":S.fds[i]?(i<3?"off":"acc"):"green",mono:i<3});
         const r1=part("kernel4Regs","fd0",-150,0,{w:156,h:144,items:[0,1,2,3].map(mk)});
         const r2=part("kernel4Regs","fd1",150,0,{w:156,h:144,items:[4,5,6,7].map(mk)});
         return {B:[r1,r2],L:[under(r1,"0 ~ 3번 칸"),under(r2,"4 ~ 7번 칸"),{id:"nx",x:0,y:-125,z:90,dy:0,text:nf>=0?`다음 배정: FD ${nf}`:"표가 가득 찼어요",tone:nf>=0?"sun":"bad"}]};
       }},
      {n:"열기 한도",k:"직접 해보기",h:"프로세스마다 열 수 있는 한도가 있어요",
       legend:"예시 한도(8~64개)와 열린 파일 수를 비교해 계산했어요.",
       b:`<p>열린 파일마다 커널 메모리를 써요. 한 프로세스의 <b>열기 한도</b>를 조절해 보세요.</p>`,
       c:S=>{
         const left=S.lim-S.opened, p=Math.min(100,Math.round(S.opened/S.lim*100));
         return ctl(range("열기 한도 (예시)","lim",S.lim,8,64,8,S.lim+"개","8개","64개")+range("연 파일 수","opened",S.opened,3,64,1,S.opened+"개","3개","64개"))+`<p>${left>0?`${S.opened}/${S.lim}개(${p}%), <b>${left}칸</b> 남았어요.`:left===0?`한도 ${S.lim}개를 <b>딱 채웠어요.</b>`:`한도를 <b>${-left}개</b> 넘겼어요! 새 open이 막혀요.`}</p>`;
       },
       r:`터미널의 ulimit -n으로 확인해요. 연결이 많은 서버는 한도를 넉넉히 늘려요.`,
       scene:S=>{
         const ov=S.opened>S.lim, c=part("kernel4Cage","cg",-130,0,{m:ov?"bad":"acc",ratio:S.opened/S.lim,oom:ov?1:0,procs:Math.min(6,Math.ceil(S.opened/10))});
         const b=part("bar","lvl",170,0,{h:12+Math.min(1.15,S.opened/S.lim)*135,m:ov?"bad":S.opened>=S.lim*.85?"sun":"green",grow:1});
         return {B:[c,b],L:[under(c,`한도 ${S.lim}개`),above(b,ov?`${S.opened - S.lim}개 초과!`:`${S.opened} / ${S.lim}`,{tone:ov?"bad":"sun"})],V:[[170,0,180]]};
       }},
      {n:"한도 초과",k:"직접 해보기",h:"한도를 넘으면 EMFILE 오류를 받아요",
       b:`<p>소켓과 파이프도 같은 번호표를 써요. 한도가 꽉 찬 상태에서 새 요청이 오면 어떨까요?</p>`,
       c:S=>ctl(picks("한도가 꽉 찼을 때","ov",["로그 열기","소켓 연결","파일 닫기"],S.ov))+`<p>${[
         "빈 번호표가 없어 open이 <b>-EMFILE</b>(열린 파일 너무 많음)로 실패해요.",
         "소켓도 번호표를 써서 새 손님 연결(accept)도 <b>-EMFILE</b>로 막혀요.",
         "<b>close()</b>로 반납하면 빈 칸이 생겨 다시 열 수 있어요."
       ][S.ov]}</p>`,
       r:`프로세스 한도는 EMFILE, 시스템 전체 한도는 ENFILE 오류가 돌아와요.`,
       scene:S=>{
         const ok=S.ov===2, u=part("laptop","usr",-240,0,{w:100,d:74,h:76,ui:ok?"web":"err"});
         const g=part("kernel4Gate","gt",0,0,{open:ok?1:0,st:ok?"ok":"bad",tag:"한도",m:"acc"});
         const c=part("kernel4Cage","cg",240,0,{m:ok?"green":"bad",ratio:ok?.65:1.05,oom:ok?0:1,procs:ok?3:6});
         return {B:[u,g,c],L:[under(u,["로그 열기","소켓 연결","close() 반납"][S.ov]),above(g,ok?"빈 칸 생김":"-EMFILE 거절",{tone:ok?"ok":"bad"}),under(c,ok?"여유 있음":"한도 꽉 참")],W:[{...link(u,g),flow:go2(1.2,ok?"green":"bad",2)},{...link(g,c),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",2):null}]};
       }},
      {n:"닫기 잊으면",k:"직접 해보기",h:"닫기를 잊으면 번호표가 쌓여요",
       legend:"예시 한도 32개에서 요청마다 번호표 변화를 모의실험했어요.",
       b:`<p>파일을 열고 <b>close()</b>를 잊는 실수를 <b>파일 서술자 누수</b>라고 해요. 재생해 비교해 봐요.</p>`,
       c:S=>ctl(picks("코드 습관","fixLeak",["close() 잊음","꼭 close()"],S.fixLeak)+GAP+playBtn("leakStep",S.lused>=32?"다시 보내기":"요청 보내기",360))+`<p>${S.lused>=32?"32칸이 차서 <b>EMFILE로 멈췄어요!</b>":S.fixLeak?"바로 닫아서 늘 3~4개로 안정적이에요.":`<b>${S.lused} / 32칸</b>이 찼어요. 닫지 않으면 결국 막혀요.`}</p>`,
       r:`프로세스가 끝나면 커널이 거두지만, 오래 켜 두는 서버에선 작은 누수도 치명적이에요.`,
       scene:S=>{
         const bad=S.lused>=32, sv=part("server","sv",-210,0,{h:104,m:"acc",st:bad?"bad":S.lused>20?"busy":"ok"});
         const cg=part("kernel4Cage","cg",150,0,{m:bad?"bad":S.fixLeak?"green":"sun",ratio:S.lused/32,oom:bad?1:0,procs:Math.min(6,Math.ceil(S.lused/5))});
         return {B:[sv,cg],L:[under(sv,bad?"요청 실패":"일하는 서버"),above(cg,bad?"32/32 한도 초과!":`${S.lused} / 32칸`,{tone:bad?"bad":S.fixLeak?"ok":"sun"})],W:[{...link(sv,cg),tone:bad?"cut":"road",flow:bad?null:go2(1.1,S.fixLeak?"green":"sun",2)}]};
       }}
    ]
  };
})();

/* ───────── 5. 그룹으로 묶어 자원 나누기 ───────── */
const CGROUP=(()=>{
  const JOBS=[
    {nm:"중요한 웹 API",cpu:"높은 가중치",mem:"넉넉한 상한",pid:"적당히",m:"green",r:.5,pr:5,t:"CPU 가중치는 <b>높게</b>, 메모리는 여유 있게 줘요. 갑자기 죽지 않게 지키는 게 우선이에요."},
    {nm:"밤에 도는 배치",cpu:"낮은 가중치",mem:"엄격한 상한",pid:"적당히",m:"acc",r:.42,pr:3,t:"CPU 가중치는 <b>낮게</b>, 메모리 상한은 꼭 걸어요. 바쁜 서비스에 양보하고 폭주는 막아요."},
    {nm:"외부 코드 실행",cpu:"엄격한 상한",mem:"작은 상한",pid:"pids.max 제한",m:"sun",r:.82,pr:2,t:"CPU·메모리·프로세스 수까지 <b>모두 빡빡하게</b> 막아 무한 반복과 무한 복제를 차단해요."}
  ];
  return {
    id:"cgroup",title:"그룹으로 묶어 자원 나누기",sub:"프로세스를 그룹으로 묶어 CPU와 메모리 몫을 나누고 서로를 지켜 줘요.",
    legend:SIM,key:"cgroup 제어 그룹 CPU 몫 메모리 한도 OOM 트리 계층 컨테이너 네임스페이스",
    init:()=>({step:0,wA:700,wB:300,mlim:256,muse:192,plim:400,clim:600,iso:1,mat:2,job:0}),
    goals:[["프로세스를 묶음으로 만들기",0],["CPU·메모리 몫 나누기",1],["메모리 한도를 넘으면",2],["묶음 안의 묶음(트리)",3],["시끄러운 이웃 막기",4],["컨테이너의 두 재료",5],["상황에 맞는 한도 정하기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["그룹 수","2개 묶음",0],["관리 자원","CPU · 메모리",1]];
      if(s===1){ const pA=Math.round(S.wA/(S.wA+S.wB)*100); return [["웹 CPU 몫",pA+"%",1],["백업 CPU 몫",(100-pA)+"%",1]]; }
      if(s===2) return [["사용 / 한도",`${S.muse} / ${S.mlim} MiB`,1],["커널 대응",S.muse>S.mlim?"OOM 종료!":S.muse>S.mlim*.8?"캐시 회수":"정상",S.muse>S.mlim?1:0]];
      if(s===3){ const eff=Math.min(S.plim,S.clim); return [["자식 설정",S.clim+" MiB",0],["실제 상한",eff+" MiB",1]]; }
      if(s===4) return [["웹 응답",S.iso?"정상 (12ms)":"느려짐 (900ms)",1],["폭주 영향",S.iso?"차단됨":"번짐!",1]];
      if(s===5) return [["선택 재료",["네임스페이스","cgroup","둘 다 결합"][S.mat],1],["역할",["시야 분리","자원 제한","컨테이너 완성"][S.mat],1]];
      return [["CPU 설정",JOBS[S.job].cpu,1],["메모리",JOBS[S.job].mem,1]];
    },
    steps:[
      {n:"묶음 만들기",k:"개념",h:"프로세스를 그룹으로 묶어 관리해요",legend:EX,
       b:`<p>한 서버에서 웹과 백업이 같이 돌면 자원을 두고 다퉈요. 리눅스는 프로세스를 <b>제어 그룹(cgroup)</b>으로 묶어 자원을 따로 관리해요.</p><p>묶음에 규칙을 걸면 안에 든 프로세스 전체에 한꺼번에 적용돼요.</p>`,
       r:`리눅스에서는 /sys/fs/cgroup 아래 폴더를 만들고 파일에 숫자를 적어 그룹과 한도를 정해요.`,
       scene:()=>{
         const k=part("server","krn",0,-145,{w:72,d:60,h:84,m:"navy"});
         const a=part("kernel4Cage","gA",-195,55,{m:"acc",ratio:.6,procs:4});
         const b=part("kernel4Cage","gB",195,55,{m:"sun",ratio:.35,procs:2});
         return {B:[k,a,b],L:[above(k,"커널 cgroup"),under(a,"웹 그룹"),under(b,"백업 그룹")],W:[{...link(k,a,{turn:"x"}),flow:go2(1.4,"acc",2)},{...link(k,b,{turn:"x"}),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"몫 나누기",k:"직접 해보기",h:"묶음에 CPU 몫을 비율로 나눠 줘요",
       legend:"두 그룹이 동시에 바쁠 때 가중치 비율대로 CPU 몫을 계산했어요.",
       b:`<p>두 그룹이 동시에 CPU를 쓰려 할 때, 정해 둔 <b>가중치</b> 비율대로 시간을 나눠요.</p>`,
       c:S=>{
         const pA=Math.round(S.wA/(S.wA+S.wB)*100), pB=100-pA;
         return ctl(range("웹 가중치","wA",S.wA,100,900,100,String(S.wA),"100","900")+range("백업 가중치","wB",S.wB,100,900,100,String(S.wB),"100","900"))+`<p>웹 <b>${pA}%</b>, 백업 <b>${pB}%</b>예요. ${pA>=65?"웹 서버가 넉넉히 확보해요.":pB>=65?"백업 비중이 커서 웹이 밀려요.":"비슷한 몫을 나눠 써요."}</p>`;
       },
       r:`가중치는 서로 다툴 때만 작동해요. 한쪽이 쉬면 남는 CPU를 다 써요.`,
       scene:S=>{
         const pA=Math.round(S.wA/(S.wA+S.wB)*100), pB=100-pA;
         const c=part("chip","cpu",0,-145,{text:"CPU",m:"sun"});
         const a=part("kernel4Cage","gA",-195,60,{m:"acc",ratio:pA/100,procs:Math.max(1,Math.round(pA/18))});
         const b=part("kernel4Cage","gB",195,60,{m:"green",ratio:pB/100,procs:Math.max(1,Math.round(pB/18))});
         return {B:[c,a,b],L:[above(c,"CPU 100%"),under(a,`웹 ${pA}%`,{tone:"sun"}),under(b,`백업 ${pB}%`,{tone:"ok"})],W:[
           {...link(c,a,{turn:"x"}),flow:go2(Math.max(.7,2.5-pA/50),"acc",Math.max(1,Math.round(pA/25)))},
           {...link(c,b,{turn:"x"}),flow:go2(Math.max(.7,2.5-pB/50),"green",Math.max(1,Math.round(pB/25)))}
         ]};
       }},
      {n:"메모리 한도",k:"직접 해보기",h:"메모리 한도를 넘으면 생기는 일",
       legend:"예시 그룹 메모리 사용량과 한도(memory.max)를 비교했어요.",
       b:`<p>그룹의 <b>메모리 한도</b>를 넘기면 커널이 메모리를 회수하거나 안의 프로세스를 끝내요.</p>`,
       c:S=>{
         const ov=S.muse>S.mlim, hi=S.muse>S.mlim*.8, p=Math.round(S.muse/S.mlim*100);
         return ctl(range("메모리 한도","mlim",S.mlim,128,512,64,S.mlim+" MiB","128","512")+range("사용량","muse",S.muse,64,512,32,S.muse+" MiB","64","512"))+`<p>${ov?`한도 초과! <b>OOM 킬러</b>가 이 그룹을 끝내 남을 지켜요.`:hi?`한도의 ${p}%예요. 안 쓰는 캐시를 비워요.`:`한도의 ${p}%로 여유 있어요.`}</p>`;
       },
       r:`cgroup v2에서는 부드러운 memory.high와 단호한 memory.max를 함께 써요.`,
       scene:S=>{
         const ov=S.muse>S.mlim, hi=S.muse>S.mlim*.8;
         const cg=part("kernel4Cage","cg",-135,0,{m:ov?"bad":hi?"sun":"acc",ratio:S.muse/S.mlim,oom:ov?1:0,procs:ov?1:4});
         const br=part("breaker","bk",175,0,{open:ov?1:hi?2:0});
         return {B:[cg,br],L:[under(cg,`${S.muse} / ${S.mlim} MiB`,{tone:ov?"bad":"sun"}),above(br,ov?"OOM 차단!":hi?"캐시 회수":"정상",{tone:ov?"bad":hi?"sun":"ok"})],W:[{...link(cg,br),tone:ov?"cut":"road",flow:ov?null:go2(1.3,hi?"sun":"green",2)}]};
       }},
      {n:"트리 구조",k:"직접 해보기",h:"묶음 안에 또 묶음을 넣어요",
       legend:"부모와 자식 한도 중 더 작은 값이 실제 상한으로 계산돼요.",
       b:`<p>cgroup은 폴더처럼 <b>트리</b>로 겹쳐요. 자식 한도를 크게 적어도 <b>부모 한도</b>를 못 넘어요.</p>`,
       c:S=>{
         const eff=Math.min(S.plim,S.clim);
         return ctl(range("부모(서비스) 한도","plim",S.plim,200,800,100,S.plim+" MiB","200","800")+range("자식(결제) 한도","clim",S.clim,100,800,100,S.clim+" MiB","100","800"))+`<p>실제 상한은 <b>${eff} MiB</b>예요. ${S.clim>S.plim?"부모 울타리가 자식을 막아요.":"자식 규칙이 그대로 적용돼요."}</p>`;
       },
       r:`cgroup v2는 모든 자원을 하나의 트리(통합 계층)로 묶어 관리해요.`,
       scene:S=>{
         const eff=Math.min(S.plim,S.clim), cap=S.clim>S.plim;
         const rt=part("hub","root",-240,0,{m:"navy",icon:"split",w:88,d:78,h:34});
         const pa=part("kernel4Cage","par",-15,0,{w:112,d:96,h:96,m:"acc",ratio:S.plim/800,procs:3});
         const c1=part("kernel4Cage","ch1",230,-105,{w:98,d:84,h:88,m:cap?"sun":"green",ratio:eff/800,procs:2});
         const c2=part("kernel4Cage","ch2",230,105,{w:98,d:84,h:88,m:"steel",ratio:.28,procs:1});
         return {B:[rt,pa,c1,c2],L:[under(rt,"루트"),under(pa,`부모 ${S.plim} MiB`),above(c1,`결제 실제 ${eff} MiB`,{tone:cap?"sun":"ok"}),under(c2,"검색 그룹")],W:[link(rt,pa),{...link(pa,c1,{at:105}),flow:go2(1.3,cap?"sun":"green",2)},link(pa,c2,{at:105})]};
       }},
      {n:"이웃 지키기",k:"직접 해보기",h:"한 묶음이 다른 묶음을 못 괴롭히게요",legend:EX,
       b:`<p>폭주한 프로그램 하나가 자원을 다 먹으면 옆도 멈춰요. <b>시끄러운 이웃</b> 문제를 막아 봐요.</p>`,
       c:S=>ctl(picks("cgroup 격리","iso",["격리 없음","cgroup 한도 적용"],S.iso))+`<p>${S.iso?"폭주한 백업이 자기 한도 안에 갇혀요. <b>웹 서비스는 끄떡없어요.</b>":"폭주한 백업이 CPU와 메모리를 싹 가져가서 <b>웹 서비스까지 느려져요.</b>"}</p>`,
       r:`여러 팀의 프로그램을 한 서버에 올리는 클라우드 환경에서는 cgroup 격리가 필수예요.`,
       scene:S=>{
         const a=part("kernel4Cage","web",-210,0,{m:S.iso?"green":"bad",ratio:S.iso?.52:.98,oom:S.iso?0:1,procs:4});
         const g=part("kernel4Gate","wall",0,0,{open:S.iso?0:1,st:S.iso?"ok":"bad",tag:"격리",m:S.iso?"green":"bad"});
         const b=part("kernel4Cage","bak",210,0,{m:"bad",ratio:S.iso?.85:1.05,oom:1,procs:6});
         return {B:[a,g,b],L:[under(a,S.iso?"웹 정상":"웹도 느려짐",{tone:S.iso?"ok":"bad"}),above(g,S.iso?"영향 차단":"울타리 없음",{tone:S.iso?"ok":"bad"}),under(b,"폭주한 백업",{tone:"bad"})],W:[{...link(b,g),tone:S.iso?"road":"bad",flow:go2(1,"bad",2)},{...link(g,a),tone:S.iso?"cut":"bad",flow:S.iso?null:go2(1,"bad",3)}]};
       }},
      {n:"컨테이너 재료",k:"직접 해보기",h:"컨테이너는 커널의 두 재료로 만들어요",legend:EX,
       b:`<p>컨테이너는 리눅스 커널의 두 기능을 합쳐 만들어요. 가상화의 큰 그림은 운영체제(os) 앱에 있어요.</p>`,
       c:S=>ctl(picks("재료 보기","mat",["네임스페이스","cgroup","둘 다 결합"],S.mat))+`<p>${[
         "<b>네임스페이스</b>는 방처럼 시야를 가려 PID·폴더·네트워크를 따로 보여 줘요.",
         "<b>cgroup</b>은 각 방이 쓸 CPU·메모리·디스크 속도의 한도를 정해요.",
         "시야 분리와 자원 제한이 만나 가볍고 안전한 <b>컨테이너</b>가 돼요."
       ][S.mat]}</p>`,
       r:`도커(Docker)나 쿠버네티스도 결국 커널에 네임스페이스와 cgroup 설정을 부탁해요.`,
       scene:S=>{
         const ns=part("safe","ns",-225,0,{w:76,d:64,h:76,icon:"eye",m:S.mat===1?"off":"acc",st:S.mat===1?"off":"ok"});
         const cg=part("kernel4Cage","cg",0,0,{w:116,d:98,h:98,m:S.mat===0?"off":"sun",ratio:.65,procs:3});
         const ct=part("server","ct",230,0,{h:104,m:S.mat===2?"green":"navy",st:S.mat===2?"ok":"off",icon:S.mat===2?"check":undefined});
         return {B:[ns,cg,ct],L:[under(ns,"네임스페이스"),above(cg,"cgroup 한도",{tone:S.mat===0?"mute":"sun"}),under(ct,S.mat===2?"컨테이너 완성!":"컨테이너")],W:[{...link(ns,cg),tone:S.mat===1?"mute":"road",flow:S.mat!==1?go2(1.3,"acc",2):null},{...link(cg,ct),tone:S.mat===2?"acc":"mute",flow:S.mat===2?go2(1.2,"green",2):null}]};
       }},
      {n:"한도 정하기",k:"직접 해보기",h:"상황에 맞는 한도 값을 골라 봐요",legend:EX,
       b:`<p>한도가 너무 좁으면 멀쩡한 일도 죽고, 넓으면 폭주를 못 막아요. 상황마다 골라 보세요.</p>`,
       c:S=>ctl(picks("프로그램 종류","job",JOBS.map(j=>j.nm),S.job))+`<p>${JOBS[S.job].t}</p>`,
       r:`cgroup은 CPU·메모리뿐 아니라 프로세스 수(pids)와 디스크 속도(io)도 제한해요.`,
       scene:S=>{
         const j=JOBS[S.job];
         const cg=part("kernel4Cage","cg",-165,0,{m:j.m,ratio:j.r,procs:j.pr});
         const rg=part("kernel4Regs","pol",165,0,{w:166,h:132,hi:S.job,items:[{k:"CPU",v:j.cpu,clr:"acc"},{k:"MEM",v:j.mem,clr:"green"},{k:"PIDS",v:j.pid,clr:"navy"}]});
         return {B:[cg,rg],L:[under(cg,j.nm),above(rg,"추천 cgroup 정책",{tone:"sun"})],W:[{...link(rg,cg),flow:go2(1.3,"sun",2)}]};
       }}
    ]
  };
})();
