"use strict";
/* ═════════ 3장 컴퓨터 돌보기: 새 부품 3종 + KEEP["perm"] 확장 + JOBS, ENVVAR, DISKUSE, ARCHIVE, NETCMD ═════════ */

/* ───────── 3장 전용 그림 부품 (이름은 terminal3로 시작, 예약 키 p/axis/over/id/x/y/z/tone 미사용) ───────── */
ART.terminal3Proc=(w,d,h,o)=>{
  const m=mat(o,"acc"), st=o.st||"ok", cpu=Math.max(0,Math.min(100,o.cpu??0));
  let s=cube(0,0,0,w,d,h,m);
  // 윗면 패널과 프로세스 이름
  s+=onT(w*.1,d*.1,w*.8,d*.8,h,"rgba(255,255,255,.2)");
  if(o.label) s+=word(o.label,"T",w*.5,d*.5,h,o.fs||14,m===MAT.sun||m===MAT.off||m===MAT.white?"#1c2940":"#fff",1);
  else s+=ico("gear","T",w*.5,d*.5,h,Math.min(w,d)*.48,"#fff",2.2);
  // 앞면 계기판: 상태 LED, CPU 막대, 멈춤/뒤 표시
  s+=onF(w*.08,h*.14,w*.84,h*.72,d,st==="off"?"#7b8490":"#16203a",'class="k"');
  const ledCol=o.paused?LED.busy:LED[st]||LED.ok;
  s+=onF(w*.14,h*.6,w*.11,h*.14,d,ledCol,st==="off"?NOL:'class="n led l0"');
  if(o.paused){
    s+=onF(w*.34,h*.56,w*.08,h*.22,d,"#ffc94d")+onF(w*.47,h*.56,w*.08,h*.22,d,"#ffc94d");
  } else if(o.bg){
    s+=word("&","F",w*.46,d,h*.66,15,"#7cc4ff",1);
  }
  // CPU 사용률 막대
  s+=onF(w*.14,h*.24,w*.72,h*.2,d,"#2a3856");
  if(st!=="off"&&cpu>0){
    const barCol=cpu>70?"#ff6b57":cpu>35?"#ffc94d":"#5fe08a";
    s+=onF(w*.14,h*.24,w*.72*(cpu/100),h*.2,d,barCol);
  }
  // 오른쪽 면 통풍 홈
  for(let i=0;i<3;i++) s+=onR(d*.18,h*(.22+i*.22),d*.64,h*.1,w,"rgba(15,24,42,.35)");
  if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.6,40,"#ff6b57",4.2);
  return s;
};
SIZE.terminal3Proc=[86,74,72];

ART.terminal3Tank=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, x=w/2, y=d/2, fill=Math.max(0,Math.min(1,o.fill??0));
  const [a,b]=P(x,y,10), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1), innerH=h-18;
  const fCol=o.m||(fill>.8?"bad":fill>.55?"sun":"green");
  let s=cyl(x,y,0,r,10,MAT.steel);
  // 차오르는 내부 디스크 막대
  if(fill>0.01){
    const fh=Math.max(4,innerH*fill);
    s+=cyl(x,y,10,r*.82,fh,MAT[fCol]||MAT.acc);
  }
  // 바깥 투명 통 벽과 눈금선
  s+=`<path d="M${q(a-rx)} ${q(b-innerH)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-innerH)}" style="fill:rgba(155,195,235,.18)"/>`;
  for(const k of [.25,.5,.75]){
    const gy=b-innerH*k;
    s+=`<path class="i" d="M${q(a-rx*.92)} ${q(gy)}A${q(rx*.92)} ${q(ry*.92)} 0 0 0 ${q(a+rx*.92)} ${q(gy)}" style="fill:none;stroke:rgba(35,33,29,.35);stroke-width:1.4;stroke-dasharray:4 4"/>`;
  }
  s+=`<ellipse cx="${q(a)}" cy="${q(b-innerH)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.22)"/>`;
  s+=`<path class="i" d="M${q(a-rx*.72)} ${q(b-innerH*.85)}V${q(b-innerH*.12)}" style="fill:none;stroke:rgba(255,255,255,.65);stroke-width:3.5"/>`;
  if(o.tag) s+=word(o.tag,"S",x,y,h-4,o.fs||18,"#1c2940",1);
  return s;
};
SIZE.terminal3Tank=[100,100,124];

ART.terminal3Crate=(w,d,h,o)=>{
  const m=mat(o,"card"), tight=!!o.tight, open=!!o.open, packed=o.packed??0;
  let s=cube(0,0,0,w,d,h,m);
  if(open){
    s+=onT(w*.1,d*.1,w*.8,d*.8,h,"#24304a",'class="k"');
    const cols=["#8f95ec","#f8d493","#a8dcb6","#cbb9ee"];
    for(let i=0;i<Math.min(4,packed);i++){
      s+=cube(w*(.16+i*.16),d*.18,h-4,w*.12,d*.64,14,MAT[["acc","sun","green","violet"][i%4]]);
    }
  } else {
    s+=onT(w*.12,d*.12,w*.76,d*.76,h,"rgba(255,255,255,.16)");
  }
  if(tight){
    // 압축 띠와 잠금 버클
    s+=onT(w*.38,0,w*.24,d,h,"#35445f")+onF(w*.38,0,w*.24,h,d,"#24304a");
    s+=onT(0,d*.38,w,d*.24,h,"#35445f")+onR(d*.38,0,d*.24,h,w,"#16203a");
    s+=onF(w*.42,h*.42,w*.16,h*.18,d,"#eeb04a");
  } else {
    s+=onT(w*.44,0,w*.12,d,h,"rgba(255,255,255,.45)")+onF(w*.44,h*.6,w*.12,h*.4,d,"rgba(255,255,255,.35)");
  }
  if(o.tag) s+=word(o.tag,"F",w*.5,d,h*(tight?.24:.38),o.fs||15,tight?"#fff":"#23211d",1);
  return s;
};
SIZE.terminal3Crate=[104,88,84];

/* ───────── 기존 레슨 KEEP["perm"] 6단계 → 8단계로 이어 붙이기 ───────── */
{
  const WHO=["주인","그룹","나머지"], RWX=["r","w","x"];
  const bitsOf=m=>[6,3,0].map(s=>RWX.map((c,i)=>(m>>s)&(4>>i)?c:"-").join("")).join("");
  const octOf=m=>m.toString(8).padStart(3,"0");
  const UMASKS=[0o022,0o027,0o077,0o002];
  const UDESC=[
    "나만 고치고, 그룹과 나머지는 읽기만 해요. 가장 흔한 기본값이에요.",
    "그룹은 읽을 수 있고, 나머지 사람은 아예 못 봐요.",
    "나 혼자만 읽고 써요. 일기나 비밀 설정 파일에 써요.",
    "같은 그룹 직원도 함께 고칠 수 있어요."
  ];
  const ACTORS=[
    {name:"mina",role:"주인",slot:0,m:"acc"},
    {name:"me (bakers)",role:"그룹",slot:1,m:"sun"},
    {name:"guest",role:"나머지",slot:2,m:"off"}
  ];
  // recipe.txt: 주인 mina, 그룹 bakers, 권한 640 (rw-r-----)
  const checkGrp=(who,cmd)=>{
    if(cmd===0) return who<=1?{ok:true,why:who===0?"주인 칸에 r이 있어서 읽을 수 있어요.":"주인은 아니지만 bakers 그룹 칸에 r이 있어서 읽혀요."}:{ok:false,why:"나머지 칸이 ---이라서 권한 없음으로 막혀요."};
    if(cmd===1) return who===0?{ok:true,why:"주인 칸에 w가 있어서 내용을 고칠 수 있어요."}:{ok:false,why:who===1?"그룹 칸은 r--뿐이에요. 읽기는 되지만 쓰기는 막혀요.":"나머지 칸이 ---이라서 고칠 수 없어요."};
    if(cmd===2) return {ok:false,why:"파일 주인을 바꾸는 chown은 일반 계정으로 못 해요. 관리자 권한이 필요해요."};
    return who===2?{ok:false,why:"guest는 sudo 권한 목록에 없어서 거절돼요."}:{ok:true,warn:1,why:"sudo로 잠깐 관리자 힘을 빌려 주인을 바꿨어요. 꼭 필요한 한 명령에만 써야 안전해요."};
  };

  more(KEEP["perm"],{
    init:{grpWho:1,chownTry:0,umKind:0,umIdx:0},
    goals:[["그룹 칸과 주인 바꾸기",0],["새 파일의 처음 권한 계산",1]],
    steps:[
      {n:"그룹과 주인",k:"직접 해보기",h:"그룹 권한과 주인 바꾸기",
       b:`<p>같은 <b>bakers</b> 그룹이면 그룹 칸 권한으로 일해요. 파일 주인을 바꾸는 <b>chown</b>은 관리자만 써요.</p>`,
       c:S=>{
         const res=checkGrp(S.grpWho,S.chownTry);
         return ctl(
           picks("누구로 실행할까요?","grpWho",["mina(주인)","me(그룹)","guest(남)"],S.grpWho)+
           picks("무슨 명령을 칠까요?","chownTry",["cat 읽기",">> 쓰기","chown","sudo chown"],S.chownTry)
         )+`<p><b>${res.ok?"성공":"막힘"}:</b> ${res.why}</p>`;
       },
       r:`sudo는 꼭 필요한 한 명령에만 써요. 권한 검사 속 원리는 os 앱에 있어요.`,
       hud:S=>{
         const res=checkGrp(S.grpWho,S.chownTry);
         return [["recipe.txt","640 · mina:bakers",0],["결과",res.ok?(res.warn?"관리자 허용":"허용"):"권한 없음",1]];
       },
       scene:S=>{
         const a=ACTORS[S.grpWho], res=checkGrp(S.grpWho,S.chownTry), needRoot=S.chownTry>=2;
         const u={id:"gwho",x:-270,y:-40,z:0,w:132,d:80,h:58,face:a.name,fs:15,tone:"mono "+(S.chownTry===3&&res.ok?"dark":a.m==="sun"?"sun":a.m==="acc"?"acc":"")};
         const slots=[["주인 rw-",0],["그룹 r--",1],["나머지 ---",2]].map(([t,i])=>({
           id:"slot"+i,x:-45,y:-125+i*95,z:0,w:130,d:62,h:i===a.slot&&!needRoot?34:14,top:t,ts:15,
           tone:"mono "+(needRoot?"":i===a.slot?(res.ok?"acc":"bad"):"ghost")
         }));
         const gate=needRoot?[{id:"rgate",x:-45,y:-45,z:0,w:130,d:90,h:res.ok?26:94,top:res.ok?"sudo 통과":"",face:res.ok?"":"관리자 전용",ts:15,fs:15,tone:res.ok?"sun":"bad"}]:slots;
         const file={id:"rcp",x:175,y:-45,z:0,w:130,d:90,h:52,face:"recipe.txt",fs:18,tone:"mono "+(res.ok?"sun":"")};
         const midY=needRoot?0:-94+a.slot*95;
         return {
           B:[u,...gate,file],
           W:[
             {p:[[-134,0,2],[-52,midY,2]],tone:res.ok?"acc":"bad",arrow:1},
             {p:[[90,midY,2],[168,0,2]],tone:res.ok?"acc":"bad",arrow:res.ok?1:0}
           ],
           L:[
             above(u,a.role,{tone:"mute"}),
             above(file,S.chownTry===3&&res.ok?"주인 → me":"mina:bakers · 640",{tone:S.chownTry===3&&res.ok?"sun":"mute"})
           ]
         };
       }},
      {n:"처음 권한",k:"직접 해보기",h:"새 파일의 처음 권한 계산",
       b:`<p>새 파일은 <b>666</b>, 새 폴더는 <b>777</b>에서 <b>umask</b>에 켜진 칸을 빼서 처음 권한을 정해요.</p>`,
       c:S=>{
         const base=S.umKind?0o777:0o666, mask=UMASKS[S.umIdx], res=base&~mask;
         return ctl(
           picks("새로 만드는 것","umKind",["새 파일 (666)","새 폴더 (777)"],S.umKind)+
           picks("umask 값","umIdx",["022","027","077","002"],S.umIdx)
         )+`<p>기본 <b>${octOf(base)}</b>에서 <b>${octOf(mask)}</b>을 빼면 <b>${octOf(res)}</b> (${bitsOf(res)})예요. ${UDESC[S.umIdx]}</p>`;
       },
       r:`파일은 실수로 실행되지 않게 기본에 x가 없어요. 자세한 원리는 os 앱에 있어요.`,
       hud:S=>{
         const base=S.umKind?0o777:0o666, mask=UMASKS[S.umIdx], res=base&~mask;
         return [["umask",octOf(mask),0],["처음 권한",`${octOf(res)} (${bitsOf(res)})`,1]];
       },
       scene:S=>{
         const base=S.umKind?0o777:0o666, mask=UMASKS[S.umIdx], res=base&~mask, B=[], L=[];
         WHO.forEach((w,g)=>{
           const sh=6-g*3, x=-330+g*230;
           RWX.forEach((c,i)=>{
             const bit=(4>>i)<<sh, inBase=!!(base&bit), cut=!!(mask&bit), on=!!(res&bit);
             B.push({
               id:`um${g}${i}`,x:x+i*64,y:-32,z:0,w:56,d:64,h:on?28:8,top:c,ts:24,
               tone:"mono "+(on?"acc":inBase&&cut?"bad":"ghost")
             });
           });
           B.push({id:"ug"+g,x,y:56,z:0,w:184,d:50,h:8,top:w,ts:18,tone:"sun"});
           L.push({id:"uv"+g,x:x+92,y:0,z:28,dy:-72,text:`${(base>>sh)&7} - ${(mask>>sh)&7} → ${(res>>sh)&7}`,tone:((mask>>sh)&7)?"sun":"mute"});
         });
         return {B,L};
       }}
    ]
  });
}

/* ═════════ 레슨 2: JOBS · 뒤에서 돌리기 ═════════ */
const JOBS=(()=>{
  const LEGEND="가상 프로세스 연습장이에요. 내 컴퓨터의 프로그램은 바뀌지 않아요.";
  const prompt=()=>"~ $";
  const lab=(o)=>({
    k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt())}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });
  const pushLog=(S,cmd,lines)=>{
    S.sh.hist.push(cmd);
    S.log=[...S.log,{c:"cmd",t:cmd,p:prompt()},...lines].slice(-40);
  };
  const TOP_BASE=[
    {pid:934,user:"me",cmd:"mixer",cpu:94.2,mem:18.4,live:true},
    {pid:1042,user:"me",cmd:"oven-sync",cpu:14.6,mem:34.2,live:true},
    {pid:1100,user:"me",cmd:"radio",cpu:5.8,mem:12.1,live:true},
    {pid:1021,user:"me",cmd:"timer",cpu:1.4,mem:4.5,live:true}
  ];
  const makeJobs=(step)=>{
    if(step===0) return {fg:null,jobs:[],nextPid:1201};
    if(step===1) return {fg:null,jobs:[{jid:1,pid:1201,cmd:"bake-report",st:"Running",cpu:32},{jid:2,pid:1202,cmd:"oven-sync",st:"Running",cpu:18}],nextPid:1203};
    if(step===2) return {fg:{jid:1,pid:1201,cmd:"bake-report",st:"Running",cpu:64},jobs:[],nextPid:1202};
    if(step===3) return {fg:null,jobs:[{jid:1,pid:1201,cmd:"bake-report",st:"Stopped",cpu:0},{jid:2,pid:1202,cmd:"oven-sync",st:"Running",cpu:22}],nextPid:1203,didBg:false,didFg:false};
    if(step===5) return {procs:[
      {pid:934,cmd:"mixer",cpu:88,deaf:false,live:true,saved:false},
      {pid:1100,cmd:"radio",cpu:11,deaf:true,live:true,saved:false},
      {pid:1021,cmd:"timer",cpu:2,deaf:false,live:true,saved:false}
    ],lastSig:null};
    return {fg:null,jobs:[],nextPid:1201};
  };
  const stageScene=(fg,jobs,hint)=>{
    const fPad=part("pad","fpad",-185,0,{w:210,d:190,h:10,text:"앞 무대"});
    const bPad=part("pad","bpad",190,0,{w:250,d:230,h:10,text:"뒤 공간"});
    const B=[fPad,bPad], L=[under(fPad,"앞 (포그라운드)"),under(bPad,"뒤 (백그라운드)")], W=[];
    if(fg){
      const p=part("terminal3Proc","jp"+fg.pid,-185,0,{z:10,m:fg.st==="Stopped"?"sun":"acc",st:fg.st==="Stopped"?"busy":"ok",cpu:fg.cpu,paused:fg.st==="Stopped"?1:0,label:fg.cmd});
      B.push(p);
      L.push(above(p,`[${fg.jid}] ${fg.st==="Stopped"?"잠깐 멈춤":"앞에서 실행"}`,{tone:fg.st==="Stopped"?"sun":"ok"}));
    } else if(hint){
      L.push({id:"fempty",x:-185,y:0,z:16,dy:-12,text:hint,tone:"ok"});
    }
    const pos=jobs.length===1?[[190,0]]:jobs.length===2?[[145,-62],[235,62]]:[[120,-78],[250,-32],[140,74]];
    jobs.forEach((j,i)=>{
      const [jx,jy]=pos[i]||[190,0];
      const p=part("terminal3Proc","jp"+j.pid,jx,jy,{z:10,w:76,d:58,h:56,m:j.st==="Stopped"?"sun":"green",st:j.st==="Stopped"?"busy":"ok",cpu:j.cpu,paused:j.st==="Stopped"?1:0,bg:j.st==="Running"?1:0,label:j.cmd,fs:12});
      B.push(p);
      L.push(above(p,`[${j.jid}] ${j.st==="Stopped"?"멈춤":"뒤 실행"}`,{tone:j.st==="Stopped"?"sun":"mute",dy:-22}));
    });
    if(fg||jobs.length) W.push(link(fPad,bPad,{gap:14}));
    return {B,L,W,V:[[-290,-115,0],[315,115,90]]};
  };

  return {
    id:"jobs",title:"뒤에서 돌리기",sub:"오래 걸리는 일을 뒤에 맡기고, 앞뒤로 옮기며 관리해요.",legend:LEGEND,
    key:"jobs fg bg & Ctrl+Z top SIGTERM SIGKILL nohup",
    init:()=>({step:0,sh:{hist:[]},log:[],ok:false,st:makeJobs(0),top:TOP_BASE.map(p=>({...p})),tickN:0,sortBy:0,r:rng(31),nohup:0,closed:0}),
    enter:S=>{
      S.sh={hist:[]}; S.log=[]; S.ok=false; S.st=makeJobs(S.step);
      S.top=TOP_BASE.map(p=>({...p})); S.tickN=0; S.r=rng(31); S.closed=0;
      if(S.step===2) S.log=[{c:"cmd",t:"bake-report",p:prompt()},{c:"note",t:"bake-report가 앞에서 돌고 있어 입력이 막혀 있어요. 아래 Ctrl+Z로 잠깐 멈춰 보세요."}];
    },
    acts:{
      run:(S,raw)=>{
        const cmd=raw.trim(); if(!cmd) return;
        const step=S.step, out=[];
        if(step===0){
          if(cmd==="ls"){ out.push({c:"out",t:"menu.txt  orders.csv  recipes/"}); }
          else if(cmd==="bake-report"){ out.push({c:"out",t:"보고서 계산 중… (앞에서 끝나길 기다림)"},{"c":"note",t:"끝에 &를 붙이면 기다리지 않고 바로 다음 명령을 칠 수 있어요."}); S.st.fg={jid:1,pid:1201,cmd:"bake-report",st:"Running",cpu:52}; }
          else if(/^bake-report\s*&$/.test(cmd)){
            if(!S.st.jobs.some(j=>j.cmd==="bake-report")){
              const j={jid:S.st.jobs.length+1,pid:S.st.nextPid++,cmd:"bake-report",st:"Running",cpu:42};
              S.st.jobs.push(j); S.st.fg=null;
              out.push({c:"out",t:`[${j.jid}] ${j.pid}`},{c:"note",t:"뒤에서 돌기 시작했어요! 이제 ls 같은 다른 명령도 바로 칠 수 있어요."});
            } else out.push({c:"note",t:"이미 뒤에서 돌고 있어요."});
            S.ok=true;
          } else if(cmd==="jobs"){
            if(!S.st.jobs.length) out.push({c:"note",t:"뒤에서 도는 일이 아직 없어요."});
            else S.st.jobs.forEach(j=>out.push({c:"out",t:`[${j.jid}]+  ${j.st.padEnd(10)} ${j.cmd} &`}));
          } else out.push({c:"err",t:`bash: ${cmd.split(" ")[0]}: command not found`});
        } else if(step===1){
          if(cmd==="jobs"||cmd==="jobs -l"){
            const l=cmd.includes("-l");
            S.st.jobs.forEach((j,i)=>out.push({c:"out",t:`[${j.jid}]${i===S.st.jobs.length-1?"+":"-"} ${l?j.pid+" ":""}${j.st.padEnd(10)} ${j.cmd} &`}));
            if(l||S.st.jobs.length>=2) S.ok=true;
          } else if(/^backup-db\s*&$/.test(cmd)){
            if(!S.st.jobs.some(j=>j.cmd==="backup-db")){
              const j={jid:S.st.jobs.length+1,pid:S.st.nextPid++,cmd:"backup-db",st:"Running",cpu:28};
              S.st.jobs.push(j); out.push({c:"out",t:`[${j.jid}] ${j.pid}`});
            } else out.push({c:"note",t:"backup-db는 이미 목록에 있어요."});
          } else out.push({c:"note",t:"jobs, jobs -l, backup-db & 를 쳐 보세요."});
        } else if(step===3){
          if(cmd==="jobs"){
            S.st.jobs.forEach((j,i)=>out.push({c:"out",t:`[${j.jid}]${i===0?"+":"-"}  ${j.st.padEnd(10)} ${j.cmd}${j.st==="Running"?" &":""}`}));
          } else if(/^bg(\s+%?1)?$/.test(cmd)){
            const j=S.st.jobs.find(x=>x.jid===1);
            if(j){ j.st="Running"; j.cpu=38; S.st.fg=null; S.st.didBg=true; out.push({c:"out",t:`[1]+ ${j.cmd} &`},{c:"note",t:"멈췄던 1번이 뒤에서 다시 돌기 시작했어요."}); }
            else if(S.st.fg){ S.st.fg.st="Running"; S.st.jobs.unshift(S.st.fg); S.st.fg=null; S.st.didBg=true; out.push({c:"out",t:"[1]+ bake-report &"}); }
          } else if(/^fg(\s+%?1)?$/.test(cmd)){
            const idx=S.st.jobs.findIndex(x=>x.jid===1);
            if(idx>=0){ const [j]=S.st.jobs.splice(idx,1); j.st="Running"; j.cpu=62; S.st.fg=j; S.st.didFg=true; out.push({c:"out",t:`${j.cmd}`},{c:"note",t:"1번을 앞 무대로 불러왔어요."}); }
            else out.push({c:"note",t:"이미 앞 무대에 있어요."});
          } else out.push({c:"note",t:"jobs, bg %1, fg %1 을 쳐 보세요."});
          if(S.st.didBg&&S.st.didFg) S.ok=true;
        } else if(step===5){
          if(cmd==="ps"){
            out.push({c:"out",t:"  PID %CPU COMMAND"});
            S.st.procs.filter(p=>p.live).forEach(p=>out.push({c:"out",t:`${String(p.pid).padStart(5)} ${p.cpu.toFixed(1).padStart(4)} ${p.cmd}`}));
          } else {
            const m=cmd.match(/^kill(?:\s+-(\w+))?\s+(\d+)$/);
            if(!m){ out.push({c:"note",t:"예) kill -15 934 또는 kill -9 1100"}); }
            else {
              const sig=(m[1]||"15").replace(/^SIG/,""), pid=+m[2], p=S.st.procs.find(x=>x.pid===pid&&x.live);
              if(!p) out.push({c:"err",t:`kill: (${pid}) - No such process`});
              else if(sig==="15"||sig==="TERM"){
                S.st.lastSig={sig:15,pid,ok:!p.deaf};
                if(p.deaf) out.push({c:"note",t:`${p.cmd}(${pid})가 15번 신호를 무시했어요. 응답이 없으니 -9로 멈춰야 해요.`});
                else { p.live=false; p.saved=true; out.push({c:"out",t:`${p.cmd}(${pid}): 하던 일을 저장하고 안전하게 멈췄어요.`}); }
              } else if(sig==="9"||sig==="KILL"){
                S.st.lastSig={sig:9,pid,ok:true};
                p.live=false; p.saved=false;
                out.push({c:"out",t:`${p.cmd}(${pid}): Killed (즉시 강제 종료)`});
                if(!p.deaf) out.push({c:"note",t:"15번으로도 멈출 수 있었어요. -9는 저장할 틈을 주지 않아요."});
              } else out.push({c:"err",t:`이 연습장에서는 -15와 -9 신호를 써 보세요.`});
              const mx=S.st.procs.find(x=>x.pid===934), rd=S.st.procs.find(x=>x.pid===1100), tm=S.st.procs.find(x=>x.pid===1021);
              if(!mx.live&&!rd.live&&tm.live) S.ok=true;
            }
          }
        }
        pushLog(S,cmd,out);
      },
      ctrlz:S=>{
        if(S.st.fg){
          const j={...S.st.fg,st:"Stopped",cpu:0};
          S.st.fg=null; S.st.jobs=[j]; S.ok=true;
          S.log=[...S.log,{c:"out",t:"^Z"},{c:"out",t:`[1]+  Stopped                 ${j.cmd}`},{c:"note",t:"잠깐 멈춰 두고 프롬프트를 되찾았어요!"}].slice(-40);
        }
      },
      resetZ:S=>{ S.st=makeJobs(2); S.ok=false; S.log=[{c:"cmd",t:"bake-report",p:prompt()},{c:"note",t:"다시 앞에서 돌고 있어요."}]; },
      tick:S=>{
        S.tickN++;
        S.top.forEach(p=>{
          if(!p.live){ p.cpu=0; return; }
          const base=TOP_BASE.find(x=>x.pid===p.pid);
          p.cpu=Math.max(0.1,Math.min(99.5,+(base.cpu+(S.r()-.5)*6).toFixed(1)));
        });
        if(S.tickN>=20) return false;
      },
      killTop:S=>{
        const mx=S.top.find(p=>p.pid===934);
        if(mx){ mx.live=!mx.live; mx.cpu=mx.live?94.2:0; }
      },
      closeWin:S=>{ S.closed=S.closed?0:1; }
    },
    goals:[["뒤로 보내기(&)",0],["작업 목록 보기(jobs)",1],["잠깐 멈추기(Ctrl+Z)",2],["앞뒤로 옮기기(fg·bg)",3],["실시간 감시(top)",4],["신호 15와 9 견주기",5],["창을 닫아도 계속(nohup)",6]],
    hud:S=>{
      const s=S.step;
      if(s<=3) return [["앞 무대",S.st.fg?S.st.fg.cmd:"비어 있음",0],["뒤 작업",S.st.jobs.length+"개",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===4){ const mx=S.top.find(p=>p.pid===934); return [["전체 CPU",S.top.reduce((a,b)=>a+b.cpu,0).toFixed(1)+"%",1],["가장 바쁜 일",mx.live?"mixer (934)":"oven-sync (1042)",1]]; }
      if(s===5) return [["살아 있는 일",S.st.procs.filter(p=>p.live).length+"개",0],["목표",S.ok?"달성!":"도전 중",S.ok]];
      return [["터미널 창",S.closed?"닫힘":"열림",0],["bake-night",!S.closed||S.nohup?"도는 중":"멈춤 (SIGHUP)",1]];
    },
    steps:[
      lab({n:"뒤로 보내기",h:"끝에 &를 붙이면 뒤에서 돌아요",
       b:`<p>오래 걸리는 일을 그대로 켜면 끝날 때까지 터미널이 멈춰요. 명령 끝에 <b>&amp;</b>를 붙이면 <b>뒤(백그라운드)</b>로 보내고 바로 다음 일을 할 수 있어요.</p>`,
       goal:"bake-report를 뒤(&)로 보내서 실행해요.",yes:"[1] 번호가 붙으며 뒤로 갔어요. 앞 무대가 비어 다른 명령도 바로 칠 수 있어요.",
       chips:["bake-report","bake-report &","ls","jobs"],
       scene:S=>stageScene(S.st.fg,S.st.jobs,"명령 입력 가능!")}),
      lab({n:"작업 목록",h:"뒤에서 도는 일은 jobs로 봐요",
       b:`<p>뒤에 보낸 일마다 <b>[1], [2]</b> 같은 작업 번호가 붙어요. <b>jobs</b>로 상태를 보고, <b>-l</b>을 붙이면 프로세스 번호(PID)까지 나와요.</p>`,
       goal:"jobs -l로 뒤에서 도는 일의 번호와 PID를 확인해요.",yes:"작업 번호와 PID를 한눈에 확인했어요. 새 작업도 뒤에 더해 볼 수 있어요.",
       chips:["jobs","jobs -l","backup-db &"],
       scene:S=>stageScene(null,S.st.jobs,"프롬프트 여유")}),
      {n:"잠깐 멈춤",k:"직접 해보기",h:"Ctrl+Z는 일시 정지예요",
       b:`<p>앞에서 도는 일이 길다면 <b>Ctrl+Z</b>로 잠깐 멈춰(<b>SIGTSTP</b>) 두고 프롬프트를 되찾아요. Ctrl+C와 달리 끄지 않아요.</p>`,
       c:S=>`${S.ok?`<p class="ok-msg goal">✓ 잠깐 멈춰 뒀어요. 다시 이어 갈 수 있어요.</p>`:`<p class="goal"><b>목표:</b> bake-report를 Ctrl+Z로 멈춰요.</p>`}${term(S.log,"run",prompt())}${ctl(act("ctrlz","Ctrl+Z 보내기")+act("resetZ","다시 돌리기",1))}`,
       scene:S=>stageScene(S.st.fg,S.st.jobs,"프롬프트 되찾음")},
      lab({n:"앞과 뒤로",h:"bg로 뒤에서 이어 가고, fg로 앞으로 와요",
       b:`<p>잠깐 멈춘 1번 일을 <b>bg %1</b>로 뒤에서 다시 돌리거나, <b>fg %1</b>로 앞 무대로 끌어올 수 있어요. <b>%번호</b>는 jobs 번호예요.</p>`,
       goal:"bg %1로 뒤에서 깨운 뒤, fg %1로 앞으로 불러와요.",yes:"앞뒤를 자유롭게 오갔어요! %1을 빼면 최근 작업(+)을 골라요.",
       chips:["jobs","bg %1","fg %1"],
       scene:S=>stageScene(S.st.fg,S.st.jobs,"앞 무대 비어 있음")}),
      {n:"실시간 top",k:"직접 해보기",h:"top은 실시간 현황판이에요",legend:SIM,
       b:`<p><b>top</b>은 CPU나 메모리 순으로 프로세스를 실시간 정렬해요. 실제로는 <b>q</b>로 나가고, 보기 쉬운 htop도 써요.</p>`,
       c:S=>{
         const rows=[...S.top].sort((a,b)=>S.sortBy?b.mem-a.mem:b.cpu-a.cpu);
         return ctl(picks("줄 세우기","sortBy",["CPU 순","메모리 순"],S.sortBy)+`<div style="display:flex;gap:8px;margin-top:8px">${playBtn("tick","실시간 갱신",500)}${act("killTop",S.top[0].live?"mixer 멈추기":"mixer 켜기",1)}</div>`)+
           table(["PID","이름","%CPU","%MEM"],rows.map(p=>[p.pid,`<b>${p.cmd}</b>`,p.live?p.cpu.toFixed(1)+"%":"멈춤",p.live?p.mem.toFixed(1)+"%":"0%"]));
       },
       scene:S=>{
         const rows=[...S.top].sort((a,b)=>S.sortBy?b.mem-a.mem:b.cpu-a.cpu);
         const B=[], L=[];
         rows.forEach((p,i)=>{
           const x=-240+i*160, val=S.sortBy?p.mem:p.cpu;
           const b=part("terminal3Proc","tp"+p.pid,x,0,{h:p.live?48+val*1.1:26,m:p.live?(p.cpu>70?"bad":i===0?"sun":"acc"):"off",st:p.live?(p.cpu>70?"bad":"ok"):"off",cpu:p.live?p.cpu:0,label:p.cmd,fs:13});
           B.push(b);
           L.push((i%2?under:above)(b,p.live?`${p.pid} · ${S.sortBy?p.mem.toFixed(0):p.cpu.toFixed(0)}%`:"멈춤",{tone:p.live&&p.cpu>70?"bad":"mute"}));
         });
         return {B,L,V:[[-260,0,175],[260,0,0]]};
       }},
      lab({n:"신호 15와 9",h:"부드럽게 부탁하고, 안 들으면 강제로",
       b:`<p><b>kill -15</b>(SIGTERM)는 정리하고 끝내라는 부탁이에요. 응답이 없는 먹통에만 <b>kill -9</b>(SIGKILL)로 즉시 끊어요.</p>`,
       goal:"mixer(934)는 -15로, 먹통 radio(1100)는 -9로 멈춰요.",yes:"mixer는 안전하게 저장 후 끝났고, 먹통 radio는 -9로 멈췄어요.",
       chips:["ps","kill -15 934","kill -15 1100","kill -9 1100"],
       scene:S=>{
         const B=[], L=[], W=[];
         S.st.procs.forEach((p,i)=>{
           const x=-210+i*210;
           const b=part("terminal3Proc","sp"+p.pid,x,0,{m:p.live?(p.deaf?"sun":"acc"):"off",st:p.live?(p.cpu>50?"bad":"ok"):"off",cpu:p.live?p.cpu:0,label:p.cmd,fs:13});
           B.push(b);
           L.push(above(b,p.live?`${p.pid}번 · 도는 중`:p.saved?"15번: 저장 후 종료":"9번: 강제 종료",{tone:p.live?"mute":p.saved?"ok":"bad"}));
           if(p.saved){
             const d=part("doc","sv"+p.pid,x,108,{w:36,d:16,h:42,m:"white"});
             B.push(d); L.push(under(d,"저장됨",{tone:"ok"}));
           }
         });
         return {B,L,W,V:[[-260,0,120],[260,120,0]]};
       }}),
      {n:"창을 닫아도",k:"직접 해보기",h:"nohup은 창을 닫아도 돌아요",
       b:`<p>터미널 창을 닫으면 매달린 일들에 <b>SIGHUP</b> 신호가 날아가 함께 멈춰요. <b>nohup 명령 &amp;</b>로 켜면 창이 닫혀도 계속 돌아요.</p>`,
       c:S=>ctl(picks("실행 방법","nohup",["bake-night &","nohup bake-night &"],S.nohup)+GAP+act("closeWin",S.closed?"터미널 창 다시 열기":"터미널 창 닫기"))+
         `<p>${!S.closed?"지금은 창이 열려 있어 둘 다 잘 돌아요. 창을 닫아 보세요.":S.nohup?"창은 닫혔지만 <b>SIGHUP을 무시하고 계속 돌아요.</b> 화면에 나올 글은 <b>nohup.out</b>에 쌓여요.":"창을 닫는 순간 SIGHUP이 전달되어 <b>밤샘 작업이 중간에 멈췄어요.</b>"}</p>`,
       r:`긴 작업을 자주 맡기는 서버에서는 tmux나 screen, systemd 서비스도 널리 써요.`,
       scene:S=>{
         const alive=!S.closed||!!S.nohup;
         const lap=part("laptop","term",-240,0,{ui:S.closed?"blank":"web",st:S.closed?"off":"ok"});
         const pr=part("terminal3Proc","bn",20,0,{m:alive?"green":"off",st:alive?"ok":"off",cpu:alive?48:0,bg:alive?1:0,label:"bake-night",fs:11});
         const out=part("doc","nout",240,0,{w:48,d:20,h:56,m:S.nohup?"sun":"off"});
         return {
           B:[lap,pr,out],
           L:[under(lap,S.closed?"창 닫힘":"터미널 창"),above(pr,alive?"계속 도는 중":"SIGHUP으로 멈춤",{tone:alive?"ok":"bad"}),under(out,S.nohup?"nohup.out 저장":"출력 없음",{tone:S.nohup?"sun":"mute"})],
           W:[
             {...link(lap,pr),tone:S.closed?"cut":"road",flow:S.closed?null:go2(1.6,"sun",2)},
             {...link(pr,out),tone:S.nohup&&alive?"road":"mute",flow:S.nohup&&alive?go2(1.4,"green",2):null}
           ]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 3: ENVVAR · 환경 변수와 PATH ═════════ */
const ENVVAR=(()=>{
  const LEGEND="가상 셸 환경이에요. 내 컴퓨터 설정은 바뀌지 않아요.";
  const prompt=()=>"~ $";
  const lab=(o)=>({
    k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt())}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });
  const pushLog=(S,cmd,lines)=>{ S.sh.hist.push(cmd); S.log=[...S.log,{c:"cmd",t:cmd,p:prompt()},...lines].slice(-40); };
  const PATH_DIRS=[
    {dir:"/usr/local/bin",has:["bake"]},
    {dir:"/usr/bin",has:["ls","bake"]},
    {dir:"/home/me/bin",has:["oven","bake"]}
  ];
  const PATH_ORDERS=[[0,1,2],[1,0,2],[2,1,0]];

  return {
    id:"envvar",title:"환경 변수와 PATH",sub:"셸이 기억하는 값과, 명령어를 찾아내는 순서를 알아봐요.",legend:LEGEND,
    key:"환경 변수 export PATH which alias .bashrc history",
    init:()=>({
      step:0,sh:{hist:[]},log:[],ok:false,
      vars:{HOME:"/home/me",USER:"me"},exp:new Set(["HOME","USER"]),
      pOrd:0,pCmd:0,
      pathList:["/usr/bin","/home/me/bin"],
      aliases:{},
      inRc:0,reopened:0,
      leaked:false,envMode:"644",histLog:["ls","pwd"]
    }),
    enter:S=>{
      S.sh={hist:[]}; S.log=[]; S.ok=false;
      S.vars={HOME:"/home/me",USER:"me"}; S.exp=new Set(["HOME","USER"]);
      S.pathList=["/usr/bin","/home/me/bin"];
      S.aliases={}; S.reopened=0;
      S.leaked=false; S.envMode="644"; S.histLog=["ls","pwd"];
    },
    acts:{
      run:(S,raw)=>{
        const cmd=raw.trim(); if(!cmd) return;
        const step=S.step, out=[];
        if(step===0){
          if(/^[A-Za-z_]\w*\s+=\s+/.test(cmd)){
            out.push({c:"err",t:`bash: ${cmd.split(" ")[0]}: command not found`},{c:"note",t:"= 양옆에 띄어쓰기를 넣으면 명령어로 착각해요. SHOP=달빛빵집 처럼 붙여 써요."});
          } else if(/^([A-Za-z_]\w*)=(.+)$/.test(cmd)){
            const [,k,v]=cmd.match(/^([A-Za-z_]\w*)=(.+)$/);
            S.vars[k]=v.replace(/^["']|["']$/g,"");
            out.push({c:"note",t:`변수 ${k}에 '${S.vars[k]}'를 담았어요. echo $${k}로 꺼내 보세요.`});
          } else if(/^echo\s+\$([A-Za-z_]\w*)$/.test(cmd)){
            const k=cmd.match(/\$([A-Za-z_]\w*)/)[1], v=S.vars[k]??"";
            out.push({c:"out",t:v});
            if(k==="SHOP"&&v) S.ok=true;
          } else out.push({c:"note",t:"SHOP=달빛빵집 과 echo $SHOP 을 쳐 보세요."});
        } else if(step===1){
          if(/^export\s+([A-Za-z_]\w*)=(.+)$/.test(cmd)){
            const [,k,v]=cmd.match(/^export\s+([A-Za-z_]\w*)=(.+)$/);
            S.vars[k]=v.replace(/^["']|["']$/g,""); S.exp.add(k);
            out.push({c:"note",t:`${k}에 담고 아래 프로그램에도 물려주게(export) 했어요.`});
          } else if(/^export\s+([A-Za-z_]\w*)$/.test(cmd)){
            const k=cmd.split(/\s+/)[1];
            if(k in S.vars){ S.exp.add(k); out.push({c:"note",t:`${k}를 이제 아래 프로그램에도 물려줘요.`}); }
            else out.push({c:"note",t:`먼저 ${k}=값 으로 변수를 만들어 주세요.`});
          } else if(/^([A-Za-z_]\w*)=(.+)$/.test(cmd)){
            const [,k,v]=cmd.match(/^([A-Za-z_]\w*)=(.+)$/);
            S.vars[k]=v.replace(/^["']|["']$/g,"");
            out.push({c:"note",t:`${k}는 지금 셸에만 담겼어요. export는 아직 안 했어요.`});
          } else if(cmd==="./child.sh"){
            const g=S.exp.has("GREET")?S.vars.GREET:"", sh=S.exp.has("SHOP")?S.vars.SHOP:"";
            out.push({c:"out",t:`[child.sh] GREET=${g||"(비어 있음)"}`},{c:"out",t:`[child.sh] SHOP=${sh||"(비어 있음)"}`});
            if(sh) S.ok=true;
          } else out.push({c:"note",t:"GREET=안녕, export SHOP=달빛빵집, ./child.sh 를 쳐 보세요."});
        } else if(step===3){
          if(cmd==="which bake"){
            const first=S.pathList[0]+"/bake";
            out.push({c:"out",t:first});
            if(first==="/home/me/bin/bake") S.ok=true;
          } else if(cmd==="bake"){
            const v2=S.pathList[0]==="/home/me/bin";
            out.push({c:"out",t:v2?"달빛 오븐 도우미 v2.0 (내 새 버전)":"기본 오븐 도우미 v1.0 (옛 버전)"});
            if(v2) S.ok=true;
          } else if(cmd==="echo $PATH"){
            out.push({c:"out",t:S.pathList.join(":")});
          } else if(/^PATH=\/home\/me\/bin:\$PATH$/.test(cmd)){
            S.pathList=["/home/me/bin",...S.pathList.filter(x=>x!=="/home/me/bin")];
            out.push({c:"note",t:"/home/me/bin을 PATH 맨 앞으로 옮겼어요. which bake로 확인해 보세요."});
          } else out.push({c:"note",t:"which bake, bake, PATH=/home/me/bin:$PATH 를 쳐 보세요."});
        } else if(step===4){
          if(/^alias\s+(\w+)=(['"])(.+)\2$/.test(cmd)){
            const [,k,,v]=cmd.match(/^alias\s+(\w+)=(['"])(.+)\2$/);
            S.aliases[k]=v; out.push({c:"note",t:`별명 ${k} → '${v}' 를 등록했어요.`});
          } else if(cmd==="alias"){
            const ks=Object.keys(S.aliases);
            out.push({c:"out",t:ks.length?ks.map(k=>`alias ${k}='${S.aliases[k]}'`).join("\n"):"(등록된 별명 없음)"});
          } else if(/^unalias\s+(\w+)$/.test(cmd)){
            const k=cmd.split(/\s+/)[1]; delete S.aliases[k];
            out.push({c:"note",t:`별명 ${k}를 지웠어요.`});
          } else if(S.aliases[cmd]){
            out.push({c:"note",t:`→ ${S.aliases[cmd]} 로 펼쳐서 실행해요`},{c:"out",t:"-rw-r--r-- 1 me 128 .bashrc\n-rw-r--r-- 1 me 340 menu.txt\n-rw-r--r-- 1 me 920 orders.csv"});
            if(cmd==="ll") S.ok=true;
          } else out.push({c:"err",t:`bash: ${cmd}: command not found`},{c:"note",t:"먼저 alias ll='ls -la' 로 별명을 만들어 보세요."});
        } else if(step===6){
          S.histLog.push(cmd);
          if(/^login\s+--pass\s+\S+/.test(cmd)){
            S.leaked=true;
            out.push({c:"out",t:"로그인 성공 (경고: 비밀번호가 명령 줄에 그대로 노출됨!)"});
          } else if(cmd==="history"){
            S.histLog.forEach((l,i)=>out.push({c:"out",t:`${String(i+1).padStart(4)}  ${l}`}));
            if(S.leaked) out.push({c:"note",t:"방금 친 비밀번호가 기록에 그대로 남았어요!"});
          } else if(cmd==="chmod 600 .env"){
            S.envMode="600"; out.push({c:"note",t:".env 파일을 주인만 읽을 수 있게(600) 잠갔어요."});
          } else if(cmd==="login --from-env"){
            out.push({c:"out",t:"비밀 파일(.env)에서 읽어 안전하게 로그인했어요."});
          } else out.push({c:"note",t:"login --pass bread123, history, chmod 600 .env 를 쳐 보세요."});
          if(S.leaked&&S.histLog.includes("history")&&S.envMode==="600") S.ok=true;
        }
        pushLog(S,cmd,out);
      },
      reopen:S=>{ S.reopened++; }
    },
    goals:[["변수 만들고 읽기($)",0],["자식에 물려주기(export)",1],["PATH 검색 순서",2],["같은 이름 확인(which)",3],["별명 붙이기(alias)",4],["설정 파일(.bashrc)",5],["비밀번호 남기지 않기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["SHOP 변수",S.vars.SHOP||"(없음)",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===1) return [["export한 수",S.exp.size+"개",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===2){ const ord=PATH_ORDERS[S.pOrd], target=["ls","bake","oven"][S.pCmd], hit=ord.findIndex(idx=>PATH_DIRS[idx].has.includes(target)); return [["찾는 명령",target,0],["찾은 폴더",PATH_DIRS[ord[hit]].dir,1]]; }
      if(s===3) return [["which bake",S.pathList[0]+"/bake",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===4) return [["등록된 별명",Object.keys(S.aliases).length+"개",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===5) return [["저장한 곳",S.inRc?"~/.bashrc":"지금 창만",0],["다시 연 뒤",S.reopened?(S.inRc?"유지됨":"사라짐"):"아직 안 닫음",1]];
      return [["history 노출",S.leaked?"위험!":"안전",S.leaked?1:0],[".env 권한",S.envMode,1]];
    },
    steps:[
      lab({n:"변수 만들기",h:"이름표에 값을 담아 $로 꺼내요",
       b:`<p>자주 쓰는 글자를 <b>이름=값</b>으로 담아 두고, 꺼낼 때는 앞에 <b>$</b>를 붙여요. <b>= 양옆에는 칸을 띄우지 않아요.</b></p>`,
       goal:"SHOP=달빛빵집을 만들고 echo $SHOP으로 읽어요.",yes:"변수를 만들고 꺼냈어요. $HOME, $USER처럼 셸이 미리 담아 둔 변수도 있어요.",
       chips:["SHOP=달빛빵집","echo $SHOP","SHOP = 달빛빵집","echo $HOME"],
       scene:S=>{
         const dr=part("drawers","vars",-160,0,{r:3,c:2,open:S.vars.SHOP?0:-1,m:"card"});
         const ks=[["HOME",S.vars.HOME,0],["USER",S.vars.USER,0],...(S.vars.SHOP?[["SHOP",S.vars.SHOP,1]]:[])];
         const B=[dr], L=[under(dr,"셸 변수 서랍")], W=[];
         ks.forEach(([k,v,hi],i)=>{
           const b=part("pack","v"+k,140,-100+i*100,{w:110,d:44,h:34,m:hi?"sun":"acc",text:`${k}=${v}`,fs:13});
           B.push(b); W.push(link(dr,b,{at:-10}));
         });
         return {B,L,W,V:[[220,120,0]]};
       }}),
      lab({n:"물려주기",h:"export를 해야 아래 프로그램도 읽어요",
       b:`<p>그냥 만든 변수는 <b>지금 셸만</b> 알아요. <b>export</b>를 붙인 <b>환경 변수</b>만 내가 켠 아래 프로그램(자식 프로세스)에 물려줘요.</p>`,
       goal:"export SHOP=달빛빵집 뒤 ./child.sh에서 값을 확인해요.",yes:"export한 SHOP만 child.sh로 건너갔어요. 그냥 만든 GREET는 비어 있어요.",
       chips:["GREET=안녕","export SHOP=달빛빵집","./child.sh","export GREET"],
       scene:S=>{
         const par=part("server","psh",-200,0,{m:"acc",icon:"gear"});
         const chi=part("terminal3Proc","csh",190,0,{m:"green",cpu:24,label:"child.sh",fs:13});
         const hasExp=S.exp.has("SHOP")||S.exp.has("GREET");
         return {
           B:[par,chi],
           L:[under(par,"부모 셸"),above(par,S.vars.GREET&&!S.exp.has("GREET")?"GREET (나만 앎)":"셸 변수",{tone:"mute"}),above(chi,hasExp?"환경 변수 받음":"받은 변수 없음",{tone:hasExp?"ok":"mute"}),under(chi,"자식 프로그램")],
           W:[{...link(par,chi),tone:hasExp?"road":"cut",flow:hasExp?go2(1.4,"sun",2):null}]
         };
       }}),
      {n:"PATH 순서",k:"직접 해보기",h:"PATH 왼쪽부터 찾아요",
       b:`<p><b>PATH</b> 폴더를 왼쪽부터 뒤져 처음 찾은 명령을 실행해요.</p>`,
       c:S=>{
         const ord=PATH_ORDERS[S.pOrd], target=["ls","bake","oven"][S.pCmd], hit=ord.findIndex(idx=>PATH_DIRS[idx].has.includes(target));
         return ctl(
           picks("PATH 순서","pOrd",["local·usr·~/bin","usr·local·~/bin","~/bin·usr·local"],S.pOrd)+
           picks("찾을 명령","pCmd",["ls","bake","oven"],S.pCmd)
         )+`<p><b>${hit+1}번째</b> <b>${PATH_DIRS[ord[hit]].dir}</b>에서 찾았어요.${hit<2?" 뒤는 안 봐요.":""}</p>`;
       },
       r:`폴더 사이는 콜론(:)으로 이어 적어요.`,
       scene:S=>{
         const ord=PATH_ORDERS[S.pOrd], target=["ls","bake","oven"][S.pCmd], hit=ord.findIndex(idx=>PATH_DIRS[idx].has.includes(target));
         const B=[], L=[], W=[];
         ord.forEach((idx,pos)=>{
           const d=PATH_DIRS[idx], x=-220+pos*220;
           const b=part("drawers","pd"+idx,x,0,{w:116,d:58,h:96,r:2,c:2,open:pos===hit?0:-1,m:pos===hit?"sun":pos<hit?"steel":"off"});
           B.push(b);
           L.push(under(b,d.dir.replace("/home/me","~")),above(b,pos===hit?`${target} 찾음!`:pos<hit?"없어서 통과":"안 열어 봄",{tone:pos===hit?"ok":"mute"}));
           if(pos>0) W.push({...link(B[pos-1],b),tone:pos<=hit?"road":"mute",flow:pos<=hit?go2(1.2,"sun",1):null});
         });
         return {B,L,W};
       }},
      lab({n:"같은 이름",h:"같은 이름이면 which로 확인",
       b:`<p>같은 명령이 둘이면 <b>PATH 앞쪽</b>이 실행돼요. <b>which</b>로 확인해요.</p>`,
       goal:"~/bin의 bake가 먼저 선택되게 해요.",yes:"내 새 버전(v2.0)이 먼저 선택돼요!",
       chips:["which bake","PATH=/home/me/bin:$PATH","bake","echo $PATH"],
       scene:S=>{
         const v2=S.pathList[0]==="/home/me/bin";
         const a=part("drawers","dusr",v2?170:-170,0,{w:120,d:60,h:92,r:2,c:2,open:v2?-1:0,m:v2?"off":"sun"});
         const b=part("drawers","dme",v2?-170:170,0,{w:120,d:60,h:92,r:2,c:2,open:v2?0:-1,m:v2?"sun":"off"});
         return {
           B:[a,b],
           L:[above(a,v2?"뒤쪽 · v1.0":"먼저 선택 · v1.0",{tone:v2?"mute":"sun"}),under(a,"/usr/bin"),above(b,v2?"먼저 선택 · v2.0":"뒤쪽 · v2.0",{tone:v2?"ok":"mute"}),under(b,"~/bin")],
           W:[link(v2?b:a,v2?a:b,{arrow:1})]
         };
       }}),
      lab({n:"별명 alias",h:"자주 치는 긴 명령에 별명을 붙여요",
       b:`<p><b>ls -la</b>처럼 자주 치는 긴 명령은 <b>alias</b>로 짧은 별명을 붙일 수 있어요. 셸이 실행 전에 원래 명령으로 바꿔 쳐 줘요.</p>`,
       goal:"alias ll='ls -la'를 만들고 ll을 실행해 봐요.",yes:"두 글자만으로 ls -la가 실행됐어요. 없애려면 unalias ll을 써요.",
       chips:["alias ll='ls -la'","ll","alias","unalias ll"],
       scene:S=>{
         const has=!!S.aliases.ll;
         const sh=part("pack","al",-220,0,{w:74,d:54,h:44,m:has?"sun":"off",text:"ll",fs:20});
         const hb=part("hub","map",0,0,{m:has?"acc":"off",icon:"link"});
         const full=part("doc","orig",220,0,{w:64,d:24,h:76,m:has?"white":"off"});
         return {
           B:[sh,hb,full],
           L:[under(sh,"짧은 별명"),above(hb,has?"ll → ls -la":"별명 없음",{tone:has?"ok":"mute"}),under(full,"원래 명령")],
           W:[{...link(sh,hb),flow:has?go2(1.2,"sun",2):null},{...link(hb,full),flow:has?go2(1.2,"green",2):null}]
         };
       }}),
      {n:"설정 파일",k:"직접 해보기",h:"켤 때마다 읽는 .bashrc",
       b:`<p>창에서 만든 변수와 별명은 <b>창을 닫으면 사라져요.</b> 집 폴더의 숨은 파일 <b>~/.bashrc</b>에 적어 두면 셸을 열 때마다 자동으로 읽어요.</p>`,
       c:S=>ctl(picks("어디에 적어 둘까요?","inRc",["지금 창에만 입력","~/.bashrc 파일에 저장"],S.inRc)+GAP+act("reopen",`터미널 다시 열기 (${S.reopened}회)`))+
         `<p>${!S.reopened?"터미널 다시 열기 버튼을 눌러 차이를 확인해 보세요.":S.inRc?"새 창이 열리며 <b>~/.bashrc</b>를 읽어 별명과 PATH가 그대로 살아 있어요!":"메모리에만 있던 별명과 변수가 창을 닫으며 <b>모두 초기화됐어요.</b>"}</p>`,
       r:`~/.bashrc를 고친 뒤 창을 끄지 않고 바로 적용하려면 source ~/.bashrc를 쳐요. zsh는 ~/.zshrc를 써요.`,
       scene:S=>{
         const alive=!S.reopened||!!S.inRc;
         const rc=part("doc","rc",-230,0,{w:60,d:24,h:74,m:S.inRc?"sun":"off"});
         const lap=part("laptop","lp",10,0,{ui:alive?"web":"blank"});
         const ch=part("chip","env",240,0,{m:alive?"green":"off",text:alive?"OK":"빔",fs:18});
         return {
           B:[rc,lap,ch],
           L:[under(rc,"~/.bashrc"),above(lap,S.reopened?`새 터미널 #${S.reopened}`:"열린 터미널",{tone:"mute"}),above(ch,alive?"설정 유지":"초기화됨",{tone:alive?"ok":"bad"})],
           W:[{...link(rc,lap),tone:S.inRc?"road":"cut",flow:S.inRc?go2(1.3,"sun",2):null},{...link(lap,ch),flow:alive?go2(1.3,"green",2):null}]
         };
       }},
      lab({n:"비밀번호 주의",h:"비밀번호를 명령 줄에 적으면 기록에 남아요",
       b:`<p>명령 줄에 비밀번호를 바로 적으면 <b>history</b> 파일에 그대로 남아요. 비밀번호는 <b>권한 600</b> 파일에 두거나 따로 입력받는 습관을 들여요.</p>`,
       goal:"login --pass로 실행한 뒤 history를 확인하고, chmod 600 .env로 잠가요.",yes:"기록에 남는 위험을 직접 확인하고 .env를 600으로 잠갔어요!",
       chips:["login --pass bread123","history","chmod 600 .env","login --from-env"],
       scene:S=>{
         const lap=part("laptop","lp",-230,0,{ui:S.leaked?"err":"web"});
         const hist=part("doc","hst",10,-80,{w:62,d:24,h:74,m:S.leaked?"bad":"white"});
         const env=part("safe","env",210,60,{m:S.envMode==="600"?"green":"sun",icon:"lock"});
         return {
           B:[lap,hist,env],
           L:[under(lap,"터미널"),above(hist,S.leaked?"history에 비번 노출!":".bash_history",{tone:S.leaked?"bad":"mute"}),under(env,`.env (${S.envMode})`,{tone:S.envMode==="600"?"ok":"sun"})],
           W:[{...link(lap,hist,{at:-110}),tone:S.leaked?"bad":"road",flow:S.leaked?go2(1.1,"bad",2):null},{...link(lap,env,{at:-40}),flow:S.envMode==="600"?go2(1.6,"green",1):null}]
         };
       }})
    ]
  };
})();

/* ═════════ 레슨 4: DISKUSE · 자리 차지하는 파일 ═════════ */
const DISKUSE=(()=>{
  const LEGEND="가상 파일 크기로 직접 계산한 값이에요.";
  const prompt=()=>"~ $";
  const lab=(o)=>({
    k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt())}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });
  const pushLog=(S,cmd,lines)=>{ S.sh.hist.push(cmd); S.log=[...S.log,{c:"cmd",t:cmd,p:prompt()},...lines].slice(-40); };
  // 가상 디스크: 전체 100GB (시스템 24GB + 내 파일 59GB = 83GB 사용)
  const DISK_TOTAL_KB=100*1024*1024, SYS_KB=24*1024*1024;
  const FILES=[
    {path:"videos/promo.mp4",dir:"videos",kb:36*1024*1024,days:45},
    {path:"logs/oven-old.log",dir:"logs",kb:14.2*1024*1024,days:62},
    {path:"logs/today.log",dir:"logs",kb:800*1024,days:1},
    {path:"photos/cake-raw.png",dir:"photos",kb:6.4*1024*1024,days:20},
    {path:"photos/menu-pic.jpg",dir:"photos",kb:1.6*1024*1024,days:5},
    {path:"recipes/bread.txt",dir:"recipes",kb:8,days:10},
    {path:"recipes/menu.txt",dir:"recipes",kb:4,days:3}
  ];
  const fmtH=kb=>{
    if(kb>=1024*1024) return (kb/(1024*1024)).toFixed(1).replace(/\.0$/,"")+"G";
    if(kb>=1024) return Math.round(kb/1024)+"M";
    return Math.round(kb)+"K";
  };
  const DIRS=["videos","logs","photos","recipes"];
  const dirSum=d=>FILES.filter(f=>f.dir===d).reduce((a,f)=>a+f.kb,0);
  const usedKb=()=>SYS_KB+FILES.reduce((a,f)=>a+f.kb,0);
  const UNITS_KB=[512,4096,1048576,15728640];

  return {
    id:"diskuse",title:"자리 차지하는 파일",sub:"디스크가 얼마나 찼는지 재고, 큰 파일과 오래된 파일을 찾아요.",legend:LEGEND,
    key:"df du find -size sort -h find -mtime ln -s 심볼릭 링크",
    init:()=>({step:0,sh:{hist:[]},log:[],ok:false,sawDf:false,hiDir:null,uIdx:2,uBase:0,hiFiles:[],linked:false,srcState:0}),
    enter:S=>{ S.sh={hist:[]}; S.log=[]; S.ok=false; S.sawDf=false; S.hiDir=null; S.hiFiles=[]; S.linked=false; S.srcState=0; },
    acts:{
      run:(S,raw)=>{
        const cmd=raw.trim(); if(!cmd) return;
        const step=S.step, out=[], used=usedKb(), avail=DISK_TOTAL_KB-used, pctUse=Math.round(used/DISK_TOTAL_KB*100);
        if(step===0){
          if(cmd==="df"){
            out.push({c:"out",t:"Filesystem   1K-blocks     Used Available Use% Mounted"});
            out.push({c:"out",t:`/dev/sda1    ${DISK_TOTAL_KB} ${Math.round(used)}  ${Math.round(avail)}  ${pctUse}% /`});
            S.sawDf=true;
          } else if(/^df\s+-h(\s+\/home)?$/.test(cmd)){
            out.push({c:"out",t:"Filesystem   Size  Used Avail Use% Mounted"});
            out.push({c:"out",t:`/dev/sda1    100G   ${fmtH(used).padStart(4)}  ${fmtH(avail).padStart(4)}  ${pctUse}% ${cmd.includes("/home")?"/home":"/"}`});
            S.sawDf=true; S.ok=true;
          } else out.push({c:"note",t:"df 또는 df -h 를 쳐 보세요."});
        } else if(step===1){
          if(cmd==="du -sh *"||cmd==="du -sh * | sort -hr"){
            const list=DIRS.map(d=>[d,dirSum(d)]);
            if(cmd.includes("sort")) list.sort((a,b)=>b[1]-a[1]);
            list.forEach(([d,k])=>out.push({c:"out",t:`${fmtH(k).padStart(6)}\t${d}`}));
            S.hiDir="videos"; S.ok=true;
          } else if(cmd==="du -sh logs/*"){
            FILES.filter(f=>f.dir==="logs").forEach(f=>out.push({c:"out",t:`${fmtH(f.kb).padStart(6)}\t${f.path}`}));
            S.hiDir="logs";
          } else out.push({c:"note",t:"du -sh *, du -sh * | sort -hr, du -sh logs/* 를 쳐 보세요."});
        } else if(step===3){
          const fm=cmd.match(/^find\s+\.\s+-size\s+\+(\d+)([KMG])$/i);
          if(fm){
            const mul={K:1,M:1024,G:1024*1024}[fm[2].toUpperCase()], thr=+fm[1]*mul;
            const hits=FILES.filter(f=>f.kb>thr);
            hits.forEach(f=>out.push({c:"out",t:`./${f.path}  (${fmtH(f.kb)})`}));
            S.hiFiles=hits.map(f=>f.path);
            if(+fm[1]===10&&fm[2].toUpperCase()==="G") S.ok=true;
          } else if(cmd==="du -sh */* | sort -hr"||cmd==="du -sh */* | sort -h"){
            const rev=cmd.includes("-hr"), list=[...FILES].sort((a,b)=>rev?b.kb-a.kb:a.kb-b.kb);
            list.forEach(f=>out.push({c:"out",t:`${fmtH(f.kb).padStart(6)}\t${f.path}`}));
            S.hiFiles=FILES.filter(f=>f.kb>10*1024*1024).map(f=>f.path);
          } else out.push({c:"note",t:"find . -size +10G 나 du -sh */* | sort -hr 를 쳐 보세요."});
        } else if(step===4){
          const mm=cmd.match(/^find\s+(\S+)\s+-mtime\s+([+-])(\d+)$/);
          if(mm){
            const [,root,sgn,d]=mm, days=+d;
            const hits=FILES.filter(f=>(root==="."||f.dir===root)&&(sgn==="+"?f.days>days:f.days<days));
            hits.forEach(f=>out.push({c:"out",t:`./${f.path}  (${f.days}일 전)`}));
            S.hiFiles=hits.map(f=>f.path);
            if(root==="."&&sgn==="+"&&days===30) S.ok=true;
          } else out.push({c:"note",t:"find . -mtime +30 또는 find . -mtime -7 을 쳐 보세요."});
        } else if(step===5){
          if(cmd==="ln -s recipes/menu.txt today-menu"){
            S.linked=true; out.push({c:"note",t:"바로가기 today-menu → recipes/menu.txt 를 만들었어요."});
          } else if(cmd==="ls -l today-menu"){
            if(S.linked) out.push({c:"out",t:"lrwxrwxrwx 1 me 16 today-menu -> recipes/menu.txt"});
            else out.push({c:"err",t:"ls: cannot access 'today-menu': No such file or directory"});
          } else if(cmd==="cat today-menu"){
            if(S.linked){ out.push({c:"out",t:"크림빵 2500원\n소금빵 2000원"}); S.ok=true; }
            else out.push({c:"err",t:"cat: today-menu: No such file or directory"});
          } else out.push({c:"note",t:"ln -s recipes/menu.txt today-menu 뒤 cat today-menu를 쳐 보세요."});
        }
        pushLog(S,cmd,out);
      }
    },
    goals:[["남은 공간 보기(df -h)",0],["폴더 크기 합(du)",1],["K·M·G 단위 바꾸기",2],["큰 파일 찾기(find -size)",3],["오래된 파일(find -mtime)",4],["바로가기 만들기(ln -s)",5],["끊긴 바로가기 이해",6]],
    hud:S=>{
      const s=S.step, used=usedKb();
      if(s===0) return [["디스크 사용",`${fmtH(used)} / 100G (${Math.round(used/DISK_TOTAL_KB*100)}%)`,1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===1) return [["가장 큰 폴더",S.hiDir?`${S.hiDir} (${fmtH(dirSum(S.hiDir))})`:"아직 안 봄",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===2){
        const kb=UNITS_KB[S.uIdx], bytesVal=kb*1024, step=S.uBase?1000:1024, u=S.uBase?["KB","MB","GB"]:["KiB","MiB","GiB"];
        const out=bytesVal>=step**3?(bytesVal/step**3).toFixed(2)+u[2]:bytesVal>=step**2?(bytesVal/step**2).toFixed(1)+u[1]:(bytesVal/step).toFixed(0)+u[0];
        return [["기준",S.uBase?"1000배 (10진)":"1024배 (2진)",0],["바꾼 값",out,1]];
      }
      if(s===3||s===4) return [["걸린 파일",S.hiFiles.length+"개",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===5) return [["today-menu",S.linked?"연결됨 (16B)":"아직 없음",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      return [["원본 상태",["그대로","이름 바뀜","지워짐"][S.srcState],0],["바로가기",S.srcState?"끊김!":"정상",1]];
    },
    steps:[
      lab({n:"남은 공간",h:"디스크 통이 얼마나 찼는지 df로 봐요",
       b:`<p>저장 공간이 부족하면 파일이 안 써져요. <b>df</b>는 디스크 전체에서 쓴 양과 남은 양을 보여 줘요. <b>-h</b>를 붙이면 읽기 쉬운 단위로 나와요.</p>`,
       goal:"df -h를 쳐서 전체 사용률과 남은 공간을 확인해요.",yes:"100G 중 83G(83%)가 차고 17G만 남았어요. 범인 폴더를 찾아야 해요.",
       chips:["df","df -h","df -h /home"],
       scene:S=>{
         const ratio=usedKb()/DISK_TOTAL_KB;
         const tk=part("terminal3Tank","disk",-170,0,{w:116,d:116,h:150,fill:ratio,tag:Math.round(ratio*100)+"%"});
         const bs=[["시스템 24G",24,"steel"],["내 파일 59G",59,"bad"],["남음 17G",17,"green"]].map(([t,v,m],i)=>({
           ...part("bar","db"+i,40+i*115,0,{w:58,d:54,h:Math.max(12,v*2.1),m,grow:1}),t
         }));
         return {B:[tk,...bs],L:[under(tk,"100G 디스크 통"),...bs.map((b,i)=>(i%2?under:above)(b,b.t,{tone:i===1?"bad":"mute"}))],V:[[290,0,160]]};
       }}),
      lab({n:"폴더 크기",h:"어느 폴더가 큰지 du로 더해 봐요",
       b:`<p><b>du</b>는 폴더 안의 파일 크기를 모두 더해 알려 줘요. <b>-s</b>는 폴더 합계만, <b>-h</b>는 읽기 쉬운 단위로 보여 줘요.</p>`,
       goal:"du -sh *로 가장 큰 폴더를 찾아요.",yes:"videos가 36G, logs가 15G예요! sort -hr를 이으면 큰 순서로 줄 세워요.",
       chips:["du -sh *","du -sh * | sort -hr","du -sh logs/*"],
       scene:S=>{
         const vals=DIRS.map(d=>dirSum(d)/(1024*1024));
         const B=DIRS.map((d,i)=>part("bar","du"+i,-210+i*140,0,{w:68,d:62,h:Math.max(10,vals[i]*4.2),m:S.hiDir===d?"bad":i===0?"sun":"acc",grow:1,delay:i*45}));
         const L=B.map((b,i)=>(i%2?under:above)(b,`${DIRS[i]} ${fmtH(dirSum(DIRS[i]))}`,{tone:S.hiDir===DIRS[i]?"bad":"mute"}));
         return {B,L,V:[[0,0,175]]};
       }}),
      {n:"단위 바꾸기",k:"직접 해보기",h:"K·M·G 단위를 바꿔 봐요",legend:SIM,
       b:`<p>컴퓨터는 보통 <b>1024배</b>마다 단위를 올려요. 저장 장치 상자는 <b>1000배</b> 기준이라 숫자가 조금 달라요.</p>`,
       c:S=>{
         const kb=UNITS_KB[S.uIdx], bytesVal=kb*1024, b1024=bytesVal/(1024**3), b1000=bytesVal/(1000**3);
         const step=S.uBase?1000:1024, u=S.uBase?["KB","MB","GB"]:["KiB","MiB","GiB"];
         const out=bytesVal>=step**3?(bytesVal/step**3).toFixed(2)+u[2]:bytesVal>=step**2?(bytesVal/step**2).toFixed(1)+u[1]:(bytesVal/step).toFixed(0)+u[0];
         return ctl(
           picks("파일 크기(1K 블록)","uIdx",["512K","4,096K","1048576K","15728640K"],S.uIdx)+
           picks("계산 기준","uBase",["1024배 (df -h)","1000배 (df -H)"],S.uBase)
         )+`<p><b>${num(bytesVal)}B</b> = <b>${out}</b>.${S.uIdx>=2?` 1000배는 ${b1000.toFixed(2)}GB, 1024배는 ${b1024.toFixed(2)}GiB예요.`:""}</p>`;
       },
       r:`1TB SSD가 컴퓨터에서 약 931GiB로 보이는 까닭이 이 차이예요.`,
       scene:S=>{
         const kb=UNITS_KB[S.uIdx], bytesVal=kb*1024;
         const v1024=bytesVal/(1024**2), v1000=bytesVal/(1000**2), sc=Math.log10(Math.max(1,kb))/7.5;
         const tk=part("terminal3Tank","utk",-190,0,{fill:Math.min(1,.18+sc*.75),m:"acc",tag:fmtH(kb)});
         const b1=part("bar","b2",50,0,{w:72,d:64,h:Math.max(24,sc*150),m:S.uBase?"steel":"sun",grow:1});
         const b2=part("bar","b10",210,0,{w:72,d:64,h:Math.max(24,sc*150*(v1000/v1024)),m:S.uBase?"sun":"steel",grow:1});
         return {
           B:[tk,b1,b2],
           L:[under(tk,"실제 크기"),above(b1,"1024배 (GiB)",{tone:S.uBase?"mute":"sun"}),under(b2,"1000배 (GB)",{tone:S.uBase?"sun":"mute"})],
           V:[[210,0,170]]
         };
       }},
      lab({n:"큰 파일 찾기",h:"기준보다 큰 파일만 골라내요",
       b:`<p><b>find -size +10G</b>로 큰 파일을 찾고, <b>sort -h</b>로 크기순 정렬해요.</p>`,
       goal:"find . -size +10G로 큰 파일을 찾아요.",yes:"36G·14.2G 큰 파일 2개를 찾았어요!",
       chips:["find . -size +5G","find . -size +10G","du -sh */* | sort -hr"],
       scene:S=>{
         const top5=FILES.slice(0,5);
         const B=top5.map((f,i)=>{
           const hit=S.hiFiles.includes(f.path), h=Math.max(18,Math.sqrt(f.kb/(1024*1024))*24);
           return part("bar","sz"+i,-260+i*130,0,{w:58,d:54,h,m:hit?"bad":S.hiFiles.length?"off":"acc",grow:1,delay:i*35});
         });
         const L=B.map((b,i)=>{
           const nm=top5[i].path.split("/")[1].split(".")[0].replace("oven-old","oven"), txt=`${nm} ${fmtH(top5[i].kb)}`;
           return i%2?under(b,txt,{tone:S.hiFiles.includes(top5[i].path)?"bad":"mute",dy:(b.w+b.d)/4+28}):above(b,txt,{tone:S.hiFiles.includes(top5[i].path)?"bad":"mute",dy:-32});
         });
         return {B,L,V:[[0,0,175]]};
       }}),
      lab({n:"오래된 파일",h:"며칠 지난 파일인지 찾아요",
       b:`<p><b>-mtime +30</b>은 30일 넘은, <b>-7</b>은 최근 7일 파일이에요.</p>`,
       goal:"30일이 넘은 파일 2개를 찾아요.",yes:"45일·62일 지난 파일 2개를 찾았어요!",
       chips:["find . -mtime +30","find . -mtime -7","find logs -mtime +30"],
       scene:S=>{
         const ck=part("clock","clk",-270,0,{t:.72,w:76,d:76,h:88});
         const list=FILES.slice(0,5);
         const B=[ck], L=[under(ck,"기준: 30일")];
         list.forEach((f,i)=>{
           const hit=S.hiFiles.includes(f.path), x=-120+i*108;
           const d=part("doc","mt"+i,x,0,{w:46,d:20,h:54,m:hit?"sun":S.hiFiles.length?"off":"white"});
           B.push(d);
           L.push((i%2?under:above)(d,`${f.days}일 전`,{tone:hit?"sun":"mute"}));
         });
         return {B,L};
       }}),
      lab({n:"바로가기",h:"복사 대신 주소만 가리키는 ln -s",
       b:`<p>큰 파일을 복사하면 자리를 두 배 써요. <b>ln -s 원본 새이름</b>으로 <b>심볼릭 링크(바로가기)</b>를 만들면 주소 글자 몇 바이트만 써요.</p>`,
       goal:"recipes/menu.txt를 가리키는 today-menu를 만들고 읽어요.",yes:"원본을 복사하지 않고도 today-menu로 바로 읽었어요. ls -l에서 화살표(->)로 보여요.",
       chips:["ln -s recipes/menu.txt today-menu","ls -l today-menu","cat today-menu"],
       scene:S=>{
         const lnk=part("pack","ln",-190,0,{w:84,d:54,h:42,m:S.linked?"sun":"off",text:"today-menu",fs:11});
         const org=part("doc","org",190,0,{w:64,d:24,h:78,m:"white"});
         return {
           B:[lnk,org],
           L:[under(lnk,S.linked?"바로가기 (16B)":"아직 없음",{tone:S.linked?"sun":"mute"}),above(org,"recipes/menu.txt (4K)",{tone:"ok"})],
           W:[{...link(lnk,org),tone:S.linked?"road":"mute",arrow:S.linked?1:0,flow:S.linked?go2(1.4,"sun",2):null}]
         };
       }}),
      {n:"끊긴 링크",k:"직접 해보기",h:"원본이 사라지면 바로가기도 끊겨요",
       b:`<p>심볼릭 링크는 파일 몸통이 아니라 <b>이름 주소</b>를 적어 둔 푯말이에요. 원본 이름을 바꾸거나 지우면 푯말이 빈 곳을 가리켜요.</p>`,
       c:S=>ctl(picks("원본 recipes/menu.txt 상태","srcState",["그대로","이름 바꿈","지움"],S.srcState))+
         `<p>${S.srcState===0?"<b>cat today-menu</b> → 원본이 제자리에 있어 내용이 잘 열려요.":"<b>cat today-menu</b> → <b>No such file or directory!</b> 바로가기 파일은 남았지만 가리키던 주소가 비었어요."}</p>`,
       r:`원본 이름을 바꿔도 따라가는 ‘하드 링크’는 파일 몸통(아이노드)을 직접 가리켜요. 자세한 원리는 os 앱에 있어요.`,
       scene:S=>{
         const ok=S.srcState===0;
         const lnk=part("pack","ln",-190,0,{w:84,d:54,h:42,m:ok?"sun":"bad",text:"today-menu",fs:11});
         const org=part("doc","org",190,0,{w:64,d:24,h:78,m:ok?"white":"off",st:ok?"ok":"off"});
         return {
           B:[lnk,org],
           L:[under(lnk,ok?"정상 연결":"끊긴 링크",{tone:ok?"ok":"bad"}),above(org,["recipes/menu.txt","이름이 바뀜","삭제됨"][S.srcState],{tone:ok?"ok":"bad"})],
           W:[{...link(lnk,org),tone:ok?"road":"cut",arrow:ok?1:0,flow:ok?go2(1.4,"green",2):null}]
         };
       }}
    ]
  };
})();

/* ═════════ 레슨 5: ARCHIVE · 묶고 줄이기 ═════════ */
const ARCHIVE=(()=>{
  const LEGEND="가상 파일 크기로 계산한 묶기·압축 결과예요.";
  const prompt=()=>"~ $";
  const lab=(o)=>({
    k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt())}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });
  const pushLog=(S,cmd,lines)=>{ S.sh.hist.push(cmd); S.log=[...S.log,{c:"cmd",t:cmd,p:prompt()},...lines].slice(-40); };
  const FILES=[
    {name:"menu.txt",kb:12,ratio:.28,desc:"짧은 메뉴 글"},
    {name:"orders.csv",kb:180,ratio:.18,desc:"반복이 많은 주문표"},
    {name:"oven.log",kb:820,ratio:.11,desc:"같은 줄이 많은 기록"},
    {name:"cake.jpg",kb:600,ratio:.98,desc:"이미 압축된 사진"}
  ];
  const TAR3=FILES.slice(0,3);
  const rawSum=fs=>fs.reduce((a,f)=>a+f.kb,0);
  // 실제 POSIX tar 헤더(파일당 0.5KB) + 끝 1KB 계산
  const tarSize=fs=>Math.round(rawSum(fs)+fs.length*.5+1);
  const gzSize=fs=>Math.round(fs.reduce((a,f)=>a+f.kb*f.ratio,0)+1.5);
  const savePct=(before,after)=>((1-after/before)*100).toFixed(1);
  const CMP_TASKS=[
    ["글 파일 100개","tar.gz는 한 상자에 모아 함께 줄여서 파일 사이에 겹치는 글자까지 더 잘 줄여요.","zip은 파일마다 따로 줄여서 조금 더 클 수 있어요."],
    ["1개만 꺼내기","tar.gz는 앞부터 풀며 찾아야 해서 큰 묶음이면 느려요.","zip은 맨 끝 목차를 보고 필요한 1개만 바로 꺼내요."],
    ["윈도우에 보내기","리눅스·서버 백업 표준이지만 윈도우 옛 도구에서는 낯설 수 있어요.","어느 컴퓨터에서든 더블클릭으로 바로 열려요."]
  ];

  return {
    id:"archive",title:"묶고 줄이기",sub:"여러 파일을 상자 하나로 묶고, 크기를 줄여 안전하게 보관해요.",legend:LEGEND,
    key:"tar gzip tar.gz -c -z -t -x -C zip date 백업",
    init:()=>({step:0,sh:{hist:[]},log:[],ok:false,hasTar:false,hasGz:false,cmpIdx:2,peeked:false,hasDir:false,extracted:false,zipTask:0,dated:false}),
    enter:S=>{
      S.sh={hist:[]}; S.log=[]; S.ok=false;
      S.hasTar=S.step>=1; S.hasGz=S.step>=3;
      S.peeked=false; S.hasDir=false; S.extracted=false; S.dated=false;
    },
    acts:{
      run:(S,raw)=>{
        const cmd=raw.trim(); if(!cmd) return;
        const step=S.step, out=[];
        const tSz=tarSize(TAR3), gSz=gzSize(TAR3);
        if(step===0){
          if(cmd==="ls -lh"){
            TAR3.forEach(f=>out.push({c:"out",t:`-rw-r--r-- 1 me ${String(f.kb+"K").padStart(5)} ${f.name}`}));
            if(S.hasTar) out.push({c:"out",t:`-rw-r--r-- 1 me ${String(tSz+"K").padStart(5)} backup.tar`});
          } else if(/^tar\s+-cf\s+backup\.tar\b/.test(cmd)){
            S.hasTar=true;
            out.push({c:"note",t:`파일 3개(${rawSum(TAR3)}K)를 backup.tar(${tSz}K) 하나로 묶었어요.`});
          } else if(cmd==="ls -lh backup.tar"){
            if(S.hasTar){ out.push({c:"out",t:`-rw-r--r-- 1 me ${tSz}K backup.tar`}); S.ok=true; }
            else out.push({c:"err",t:"ls: cannot access 'backup.tar': No such file or directory"});
          } else out.push({c:"note",t:"tar -cf backup.tar menu.txt orders.csv oven.log 뒤 ls -lh backup.tar를 쳐 보세요."});
        } else if(step===1){
          if(cmd==="gzip backup.tar"){
            S.hasGz=true; S.hasTar=false;
            out.push({c:"note",t:`backup.tar(${tSz}K) → backup.tar.gz(${gSz}K), ${savePct(tSz,gSz)}% 줄었어요!`});
            S.ok=true;
          } else if(/^tar\s+-czf\s+backup\.tar\.gz\b/.test(cmd)){
            S.hasGz=true;
            out.push({c:"note",t:`묶기와 줄이기를 한 번에! ${rawSum(TAR3)}K → ${gSz}K (${savePct(rawSum(TAR3),gSz)}% 절약)`});
            S.ok=true;
          } else if(cmd==="ls -lh backup.tar.gz"){
            if(S.hasGz) out.push({c:"out",t:`-rw-r--r-- 1 me ${gSz}K backup.tar.gz`});
            else out.push({c:"err",t:"ls: cannot access 'backup.tar.gz': No such file or directory"});
          } else out.push({c:"note",t:"gzip backup.tar 또는 tar -czf backup.tar.gz menu.txt orders.csv oven.log 를 쳐 보세요."});
        } else if(step===3){
          if(cmd==="tar -tzf backup.tar.gz"){
            TAR3.forEach(f=>out.push({c:"out",t:f.name}));
            S.peeked=true; S.ok=true;
          } else if(cmd==="tar -tzvf backup.tar.gz"){
            TAR3.forEach(f=>out.push({c:"out",t:`-rw-r--r-- me/me ${String(f.kb+"K").padStart(5)} ${f.name}`}));
            S.peeked=true; S.ok=true;
          } else if(cmd==="ls"){
            out.push({c:"out",t:"backup.tar.gz  (아직 풀지 않아 폴더가 깨끗해요)"});
          } else out.push({c:"note",t:"tar -tzf backup.tar.gz 로 상자 속만 먼저 보세요."});
        } else if(step===4){
          if(cmd==="mkdir restore"){
            S.hasDir=true; out.push({c:"note",t:"restore 폴더를 만들었어요."});
          } else if(cmd==="tar -xzf backup.tar.gz -C restore"){
            if(!S.hasDir) out.push({c:"err",t:"tar: restore: Cannot open: No such file or directory"},{c:"note",t:"먼저 mkdir restore로 폴더를 만들어 주세요."});
            else { S.extracted=true; out.push({c:"note",t:"restore 폴더 안에 파일 3개를 깔끔하게 풀었어요."}); }
          } else if(cmd==="ls restore"){
            if(!S.hasDir) out.push({c:"err",t:"ls: cannot access 'restore': No such file or directory"});
            else if(S.extracted){ out.push({c:"out",t:"menu.txt  orders.csv  oven.log"}); S.ok=true; }
            else out.push({c:"note",t:"restore 폴더가 아직 비어 있어요."});
          } else out.push({c:"note",t:"mkdir restore → tar -xzf backup.tar.gz -C restore → ls restore 순으로 해 보세요."});
        } else if(step===6){
          if(cmd==="date +%F"){
            out.push({c:"out",t:"2026-12-22"});
          } else if(/^tar\s+-czf\s+backup-\$\(date \+%F\)\.tar\.gz\b/.test(cmd)){
            S.dated=true;
            out.push({c:"note",t:"$(date +%F)가 2026-12-22로 바뀌어 backup-2026-12-22.tar.gz가 만들어졌어요."});
            S.ok=true;
          } else if(cmd==="ls"){
            out.push({c:"out",t:`backup-2026-12-21.tar.gz${S.dated?"  backup-2026-12-22.tar.gz":""}  menu.txt  orders.csv`});
          } else out.push({c:"note",t:"date +%F 뒤 tar -czf backup-$(date +%F).tar.gz menu.txt orders.csv 를 쳐 보세요."});
        }
        pushLog(S,cmd,out);
      }
    },
    goals:[["하나로 묶기(tar -c)",0],["압축하고 비율 계산(gzip)",1],["반복과 압축률 관계",2],["풀기 전 속 보기(tar -t)",3],["폴더 지정해 풀기(-C)",4],["zip과 tar.gz 견주기",5],["날짜 이름 붙이기",6]],
    hud:S=>{
      const s=S.step, tSz=tarSize(TAR3), gSz=gzSize(TAR3);
      if(s===0) return [["원본 합",rawSum(TAR3)+"K",0],["backup.tar",S.hasTar?tSz+"K":"아직 없음",1]];
      if(s===1) return [["줄어든 크기",S.hasGz?`${tSz}K → ${gSz}K`:"아직 안 줄임",1],["절감 비율",S.hasGz?savePct(tSz,gSz)+"%":"0%",1]];
      if(s===2){ const f=FILES[S.cmpIdx], af=Math.round(f.kb*f.ratio); return [[f.name,`${f.kb}K → ${af}K`,1],["줄어든 비율",savePct(f.kb,af)+"%",1]]; }
      if(s===3) return [["상자 속 확인",S.peeked?"3개 확인":"아직 안 봄",1],["지금 폴더","깨끗함",0]];
      if(s===4) return [["restore 폴더",S.extracted?"파일 3개 풀림":S.hasDir?"비어 있음":"없음",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===5) return [["비교 상황",CMP_TASKS[S.zipTask][0],1]];
      return [["오늘 날짜","2026-12-22",0],["새 백업",S.dated?"backup-2026-12-22.tar.gz":"아직 없음",1]];
    },
    steps:[
      lab({n:"하나로 묶기",h:"tar -c로 여러 파일을 묶어요",
       b:`<p><b>tar -cf</b>로 파일을 묶어요. 압축은 안 돼 이름표만큼 살짝 늘어요.</p>`,
       goal:"backup.tar로 묶고 크기를 확인해요.",yes:"이름표를 더해 1,015K가 됐어요!",
       chips:["ls -lh","tar -cf backup.tar menu.txt orders.csv oven.log","ls -lh backup.tar"],
       scene:S=>{
         const docs=TAR3.map((f,i)=>part("doc","f"+i,-230,-110+i*110,{w:44,d:18,h:52,m:["white","sun","acc"][i]}));
         const cr=part("terminal3Crate","tar",140,0,{w:116,d:96,h:90,packed:S.hasTar?3:0,open:S.hasTar?0:1,tag:".tar",m:S.hasTar?"card":"off"});
         return {
           B:[...docs,cr],
           L:[...docs.map((d,i)=>under(d,TAR3[i].name,{tone:"mute"})),above(cr,S.hasTar?`backup.tar · ${tarSize(TAR3)}K`:"빈 묶음 상자",{tone:S.hasTar?"sun":"mute"})],
           W:docs.map(d=>({...link(d,cr,{at:-50}),flow:S.hasTar?go2(1.4,"sun",1):null}))
         };
       }}),
      lab({n:"줄이기",h:"gzip으로 크기를 확 줄여요",
       b:`<p><b>gzip</b>이나 <b>tar -czf</b>(z가 gzip)로 압축하면 크기가 확 줄어요.</p>`,
       goal:"gzip이나 tar -czf로 압축해요.",yes:"1,015K → 127K, 87.5% 줄었어요!",
       chips:["gzip backup.tar","tar -czf backup.tar.gz menu.txt orders.csv oven.log","ls -lh backup.tar.gz"],
       scene:S=>{
         const tSz=tarSize(TAR3), gSz=gzSize(TAR3);
         const cr=part("terminal3Crate","tar",-150,0,{w:S.hasGz?76:116,d:S.hasGz?64:96,h:S.hasGz?56:90,tight:S.hasGz?1:0,m:S.hasGz?"green":"card",tag:S.hasGz?"tar.gz":".tar"});
         const b1=part("bar","sz0",90,0,{w:58,d:54,h:150,m:"steel",grow:1});
         const b2=part("bar","sz1",230,0,{w:58,d:54,h:S.hasGz?Math.max(18,150*(gSz/tSz)):150,m:S.hasGz?"green":"sun",grow:1});
         return {
           B:[cr,b1,b2],
           L:[under(cr,S.hasGz?"작아진 상자":"묶기만 한 상자",{tone:S.hasGz?"ok":"mute"}),above(b1,`묶기 ${tSz}K`,{tone:"mute"}),above(b2,S.hasGz?`압축 ${gSz}K`:`아직 ${tSz}K`,{tone:S.hasGz?"ok":"sun"})],
           V:[[230,0,175]]
         };
       }}),
      {n:"줄어드는 까닭",k:"직접 해보기",h:"같은 글자가 많을수록 잘 줄어요",legend:SIM,
       b:`<p>압축은 <b>반복되는 글자</b>를 짧은 기호로 바꿔 적는 기술이에요. 이미 압축된 사진이나 영상은 더 줄어들 틈이 거의 없어요.</p>`,
       c:S=>{
         const f=FILES[S.cmpIdx], af=Math.round(f.kb*f.ratio);
         return ctl(picks("어떤 파일을 줄여 볼까요?","cmpIdx",FILES.map(x=>x.name),S.cmpIdx))+
           `<p><b>${f.name}</b>(${f.desc}): ${f.kb}K → <b>${af}K</b> (${savePct(f.kb,af)}% 줄어듦). ${f.ratio>.9?"JPEG 사진은 이미 압축된 상태라 거의 안 줄어요.":"반복되는 글이 많아 크기가 크게 줄었어요."}</p>`;
       },
       r:`이미 압축된 mp4·jpg·zip을 다시 gzip하면 시간만 쓰고 크기는 거의 그대로예요.`,
       scene:S=>{
         const f=FILES[S.cmpIdx], af=Math.round(f.kb*f.ratio);
         const src=f.name.endsWith(".jpg")?part("monitor","src",-250,0,{icon:"photo"}):part("doc","src",-250,0,{w:64,d:24,h:80,m:"white"});
         const cr=part("terminal3Crate","cr",0,0,{w:68+f.ratio*46,d:58+f.ratio*34,h:50+f.ratio*40,tight:1,m:f.ratio>.9?"bad":"green",tag:".gz"});
         const bar=part("bar","rb",250,0,{w:64,d:58,h:Math.max(16,150*f.ratio),m:f.ratio>.9?"bad":"green",grow:1});
         return {
           B:[src,cr,bar],
           L:[above(src,`${f.name} (${f.kb}K)`),under(cr,`-${savePct(f.kb,af)}%`,{tone:f.ratio>.9?"bad":"ok"}),above(bar,`결과 ${af}K`,{tone:f.ratio>.9?"bad":"ok"})],
           W:[{...link(src,cr),flow:go2(1.2,"sun",2)},{...link(cr,bar),arrow:1}],
           V:[[250,0,175]]
         };
       }},
      lab({n:"속 먼저 보기",h:"풀기 전에 tar -t로 속부터 봐요",
       b:`<p>남이 준 묶음 파일을 바로 풀었다가 파일 수백 개가 지금 폴더에 쏟아질 수 있어요. <b>tar -tzf</b>(<b>t</b>가 목록 보기)로 속만 먼저 확인해요.</p>`,
       goal:"풀지 않고 tar -tzf backup.tar.gz로 속을 확인해요.",yes:"폴더는 깨끗하게 지키면서 안에 든 파일 3개를 미리 확인했어요.",
       chips:["tar -tzf backup.tar.gz","tar -tzvf backup.tar.gz","ls"],
       scene:S=>{
         const cr=part("terminal3Crate","tar",-150,0,{open:S.peeked?1:0,packed:3,tight:S.peeked?0:1,m:S.peeked?"sun":"card",tag:"tar.gz"});
         const B=[cr], L=[under(cr,"backup.tar.gz")], W=[];
         if(S.peeked){
           TAR3.forEach((f,i)=>{
             const d=part("doc","pk"+i,150,-105+i*105,{w:44,d:18,h:48,m:"white"});
             B.push(d); L.push(under(d,f.name,{tone:"ok"})); W.push(link(cr,d,{at:-10}));
           });
         } else {
           const q=part("safe","qbox",150,0,{icon:"eye",m:"steel"});
           B.push(q); L.push(above(q,"안에 무엇이 들었을까?",{tone:"mute"})); W.push(link(cr,q));
         }
         return {B,L,W};
       }}),
      lab({n:"풀 곳 정하기",h:"-C로 지정 폴더에 풀어요",
       b:`<p><b>-x</b>는 풀기, <b>-C 폴더</b>는 그 안에만 풀어 지금 폴더를 지켜요.</p>`,
       goal:"restore 폴더를 만들고 안에 풀어요.",yes:"restore 안에 깔끔하게 풀렸어요!",
       chips:["mkdir restore","tar -xzf backup.tar.gz -C restore","ls restore"],
       scene:S=>{
         const cr=part("terminal3Crate","tar",-200,0,{tight:1,m:"green",tag:"tar.gz"});
         const pad=part("pad","rst",160,0,{w:220,d:180,h:10,m:S.hasDir?"pad":"off",text:"restore"});
         const B=[cr,pad], L=[under(cr,"backup.tar.gz"),under(pad,S.hasDir?"restore 폴더":"폴더 없음",{tone:S.hasDir?"ok":"mute"})], W=[];
         if(S.extracted){
           TAR3.forEach((f,i)=>{
             const d=part("doc","ex"+i,105+i*56,0,{z:10,w:38,d:18,h:46,m:["white","sun","acc"][i]});
             B.push(d);
           });
           L.push(above(pad,"3개 풀림!",{tone:"ok",dy:-52}));
         }
         W.push({...link(cr,pad),tone:S.hasDir?"road":"cut",flow:S.extracted?go2(1.2,"green",2):null});
         return {B,L,W};
       }}),
      {n:"zip과 비교",k:"직접 해보기",h:"tar.gz와 zip은 묶는 순서가 달라요",
       b:`<p><b>tar.gz</b>는 모두 묶고 한 번에 줄여요. <b>zip</b>은 파일마다 줄인 뒤 목차와 함께 담아요. 상황에 따라 알맞은 쪽을 골라요.</p>`,
       c:S=>ctl(picks("어떤 상황인가요?","zipTask",CMP_TASKS.map(x=>x[0]),S.zipTask))+
         `<p><b>tar.gz:</b> ${CMP_TASKS[S.zipTask][1]}<br><b>zip:</b> ${CMP_TASKS[S.zipTask][2]}</p>`,
       r:`리눅스에서는 권한 정보까지 잘 보존되는 tar.gz(또는 더 잘 줄이는 tar.xz, zstd)를 백업에 자주 써요.`,
       scene:S=>{
         const leftWin=S.zipTask===0;
         const tg=part("terminal3Crate","tg",-180,0,{tight:1,m:leftWin?"green":"card",tag:"tar.gz"});
         const zp=part("pad","zp",170,0,{w:210,d:160,h:10,text:"zip"});
         const ps=[0,1,2].map(i=>part("pack","zp"+i,112+i*58,0,{z:10,w:42,d:36,h:34,m:!leftWin?"sun":"card",text:String(i+1),fs:14}));
         return {
           B:[tg,zp,...ps],
           L:[above(tg,"통째로 한 번에 압축",{tone:leftWin?"ok":"mute"}),under(tg,"tar.gz"),above(zp,"파일마다 압축 + 목차",{tone:!leftWin?"ok":"mute",dy:-48}),under(zp,"zip")]
         };
       }},
      lab({n:"날짜 붙이기",h:"오늘 날짜를 이름에 붙여요",
       b:`<p><b>$(date +%F)</b>가 오늘 날짜로 바뀌어 어제 백업을 안 덮어써요.</p>`,
       goal:"오늘 날짜로 백업 파일을 만들어요.",yes:"어제 백업과 나란히 저장됐어요!",
       chips:["date +%F","tar -czf backup-$(date +%F).tar.gz menu.txt orders.csv","ls"],
       scene:S=>{
         const ck=part("clock","dck",-240,0,{t:.25,w:78,d:78,h:90});
         const oldB=part("terminal3Crate","old",20,-90,{w:86,d:72,h:64,tight:1,m:"steel",tag:"12-21"});
         const newB=part("terminal3Crate","nw",170,70,{w:86,d:72,h:64,tight:1,m:S.dated?"green":"off",tag:"12-22"});
         return {
           B:[ck,oldB,newB],
           L:[under(ck,"date +%F"),above(oldB,"어제 백업 유지",{tone:"mute"}),above(newB,S.dated?"오늘 백업 생성!":"아직 없음",{tone:S.dated?"ok":"mute"})],
           W:[{...link(ck,newB,{at:-50}),flow:S.dated?go2(1.3,"green",2):null}]
         };
       }})
    ]
  };
})();

/* ═════════ 레슨 6: NETCMD · 터미널로 인터넷 쓰기 ═════════ */
const NETCMD=(()=>{
  const LEGEND="진짜 통신 없이 미리 정해 둔 예시 주소(example.com, 192.0.2.x)로 연습해요.";
  const prompt=()=>"~ $";
  const lab=(o)=>({
    k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt())}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });
  const pushLog=(S,cmd,lines)=>{ S.sh.hist.push(cmd); S.log=[...S.log,{c:"cmd",t:cmd,p:prompt()},...lines].slice(-40); };
  const PINGS=[11.4,12.1,11.8];
  const MENU_BODY="=== 달빛 빵집 온라인 메뉴 ===\n소금빵 2000원\n크림빵 2500원";
  const SETUP_BODY="#!/bin/bash\necho '도구 설치 중...'\n# 수상한 줄 발견!\nrm -rf ~/recipes   # ← 내 레시피 폴더를 통째로 삭제!\n";

  return {
    id:"netcmd",title:"터미널로 인터넷 쓰기",sub:"통신 확인부터 페이지 받기, 안전한 원격 접속 습관까지 익혀요.",legend:LEGEND,
    key:"ping curl -I -o ssh ssh-keygen 공개키 비밀키 보안",
    init:()=>({step:0,sh:{hist:[]},log:[],ok:false,pingSt:0,curlGot:"",hdrCode:0,seen200:false,seen404:false,savedMenu:false,sendKey:0,pipeBlocked:false,gotSetup:false,readSetup:false}),
    enter:S=>{
      S.sh={hist:[]}; S.log=[]; S.ok=false;
      S.pingSt=0; S.curlGot=""; S.hdrCode=0; S.seen200=false; S.seen404=false;
      S.savedMenu=false; S.pipeBlocked=false; S.gotSetup=false; S.readSetup=false;
    },
    acts:{
      run:(S,raw)=>{
        const cmd=raw.trim(); if(!cmd) return;
        const step=S.step, out=[];
        if(step===0){
          if(/^ping\s+-c\s+3\s+(example\.com|192\.0\.2\.10)$/.test(cmd)){
            const avg=(PINGS.reduce((a,b)=>a+b,0)/PINGS.length).toFixed(1);
            out.push({c:"out",t:"PING example.com (192.0.2.10): 56 bytes"});
            PINGS.forEach((t,i)=>out.push({c:"out",t:`64 bytes from 192.0.2.10: seq=${i+1} time=${t} ms`}));
            out.push({c:"out",t:`3 sent, 3 received, 0% loss, avg ${avg} ms`});
            S.pingSt=1; S.ok=true;
          } else if(/^ping\s+-c\s+3\s+192\.0\.2\.99$/.test(cmd)){
            out.push({c:"out",t:"PING 192.0.2.99: 56 bytes\nRequest timeout (seq 1~3)\n3 sent, 0 received, 100% packet loss"});
            S.pingSt=2;
          } else out.push({c:"note",t:"ping -c 3 example.com 또는 ping -c 3 192.0.2.99 를 쳐 보세요."});
        } else if(step===1){
          if(cmd==="curl https://example.com/menu"){
            out.push({c:"out",t:MENU_BODY}); S.curlGot="menu"; S.ok=true;
          } else if(cmd==="curl https://example.com/status"){
            out.push({c:"out",t:'{"shop":"달빛빵집","open":true,"ovens":2}'}); S.curlGot="status";
          } else out.push({c:"note",t:"curl https://example.com/menu 를 쳐 보세요."});
        } else if(step===2){
          if(cmd==="curl -I https://example.com/menu"){
            out.push({c:"out",t:"HTTP/2 200 OK\ncontent-type: text/plain; charset=utf-8\ncontent-length: 68"});
            S.hdrCode=200; S.seen200=true;
          } else if(cmd==="curl -I https://example.com/old"){
            out.push({c:"out",t:"HTTP/2 301 Moved Permanently\nlocation: https://example.com/menu"});
            S.hdrCode=301;
          } else if(cmd==="curl -I https://example.com/none"){
            out.push({c:"out",t:"HTTP/2 404 Not Found\ncontent-type: text/plain"});
            S.hdrCode=404; S.seen404=true;
          } else out.push({c:"note",t:"curl -I 뒤에 example.com/menu, /old, /none 을 붙여 보세요."});
          if(S.seen200&&S.seen404) S.ok=true;
        } else if(step===3){
          if(cmd==="curl -o menu.txt https://example.com/menu"){
            S.savedMenu=true; out.push({c:"out",t:"100%  68 bytes  → menu.txt 저장 완료"});
          } else if(cmd==="ls -l menu.txt"){
            if(S.savedMenu) out.push({c:"out",t:"-rw-r--r-- 1 me 68 menu.txt"});
            else out.push({c:"err",t:"ls: cannot access 'menu.txt': No such file or directory"});
          } else if(cmd==="cat menu.txt"){
            if(S.savedMenu){ out.push({c:"out",t:MENU_BODY}); S.ok=true; }
            else out.push({c:"err",t:"cat: menu.txt: No such file or directory"});
          } else out.push({c:"note",t:"curl -o menu.txt https://example.com/menu 뒤 cat menu.txt를 쳐 보세요."});
        } else if(step===6){
          if(/curl.*\|\s*(bash|sh)/.test(cmd)){
            S.pipeBlocked=true;
            out.push({c:"err",t:"[차단] 확인하지 않은 인터넷 스크립트를 바로 실행할 수 없어요!"});
            out.push({c:"note",t:"먼저 -o setup.sh로 받아서 cat setup.sh로 내용을 꼭 읽어 보세요."});
          } else if(cmd==="curl -o setup.sh https://example.com/setup.sh"){
            S.gotSetup=true; out.push({c:"out",t:"100%  124 bytes  → setup.sh 저장 완료 (아직 실행 전)"});
          } else if(cmd==="cat setup.sh"){
            if(S.gotSetup){
              S.readSetup=true; S.ok=true;
              out.push({c:"out",t:SETUP_BODY},{c:"note",t:"위험한 rm -rf 줄을 실행 전에 잡아냈어요! 출처가 불분명한 스크립트는 지워요."});
            } else out.push({c:"err",t:"cat: setup.sh: No such file or directory"});
          } else out.push({c:"note",t:"curl -o setup.sh https://example.com/setup.sh 뒤 cat setup.sh로 확인해 보세요."});
        }
        pushLog(S,cmd,out);
      }
    },
    goals:[["닿는지 확인(ping)",0],["페이지 받아 보기(curl)",1],["답 번호만 보기(curl -I)",2],["파일로 저장(-o)",3],["원격 접속(ssh 개념)",4],["열쇠 한 쌍(공개·비밀)",5],["스크립트는 먼저 읽기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["응답",["대기","성공 (평균 11.8ms)","시간 초과 (100% 손실)"][S.pingSt],1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===1) return [["받은 내용",S.curlGot||"없음",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===2) return [["상태 번호",S.hdrCode?String(S.hdrCode):"–",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===3) return [["menu.txt",S.savedMenu?"저장됨 (68B)":"아직 없음",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
      if(s===4) return [["접속 주소","baker@192.0.2.20",0],["통신 상태","암호화됨 (SSH)",1]];
      if(s===5) return [["건넨 열쇠",["없음","공개 열쇠 (.pub)","비밀 열쇠 (위험!)"][S.sendKey],1],["안전 여부",S.sendKey===1?"안전해요":S.sendKey===2?"절대 금지!":"대기",1]];
      return [["setup.sh",S.readSetup?"위험 줄 발견!":S.gotSetup?"받음 (읽기 전)":"없음",1],["목표",S.ok?"달성!":"도전 중",S.ok]];
    },
    steps:[
      lab({n:"닿는지 확인",h:"상대가 응답하는지 ping으로 물어요",
       b:`<p><b>ping</b>은 상대 컴퓨터에 작은 인사를 보내 닿는지, 왕복에 몇 ms 걸리는지 확인해요. <b>-c 3</b>은 3번만 보내고 멈추라는 옵션이에요.</p>`,
       goal:"example.com에 ping -c 3을 보내 응답을 확인해요.",yes:"192.0.2.10에서 평균 11.8ms로 답이 왔어요. 핑과 길 찾기 속 원리는 net 앱에 있어요.",
       chips:["ping -c 3 example.com","ping -c 3 192.0.2.99"],
       scene:S=>{
         const lap=part("laptop","me",-240,0,{ui:S.pingSt===2?"err":"web"});
         const gl=part("globe","net",0,0,{w:84,d:84,h:110});
         const sv=part("server","srv",240,0,{m:"acc",st:S.pingSt===2?"off":"ok"});
         return {
           B:[lap,gl,sv],
           L:[under(lap,"내 컴퓨터"),above(gl,S.pingSt===1?"평균 11.8ms":S.pingSt===2?"응답 없음":"인터넷",{tone:S.pingSt===1?"ok":S.pingSt===2?"bad":"mute"}),under(sv,S.pingSt===2?"192.0.2.99":"example.com")],
           W:[
             {...link(lap,gl),flow:S.pingSt?go2(1.1,S.pingSt===1?"green":"bad",2):null},
             {...link(gl,sv),tone:S.pingSt===2?"cut":"road",flow:S.pingSt===1?go2(1.1,"green",2):null}
           ]
         };
       }}),
      lab({n:"페이지 받기",h:"브라우저 없이 curl로 내용을 받아 와요",
       b:`<p><b>curl 주소</b>는 웹 서버에 요청을 보내 받은 글자를 터미널에 바로 보여 줘요. 서버가 잘 답하는지 빠르게 확인할 때 많이 써요.</p>`,
       goal:"curl https://example.com/menu로 메뉴를 받아 봐요.",yes:"메뉴 글자를 그대로 받아 왔어요. JSON 같은 데이터도 바로 확인할 수 있어요.",
       chips:["curl https://example.com/menu","curl https://example.com/status"],
       scene:S=>{
         const lap=part("laptop","me",-220,0,{ui:"web"});
         const doc=part("doc","res",0,0,{w:54,d:22,h:66,m:S.curlGot?"sun":"off"});
         const sv=part("server","srv",220,0,{m:"acc",icon:"globe"});
         return {
           B:[lap,doc,sv],
           L:[under(lap,"내 터미널"),above(doc,S.curlGot?`받은 글 (${S.curlGot})`:"요청 대기",{tone:S.curlGot?"ok":"mute"}),under(sv,"example.com")],
           W:[{...link(sv,doc,{back:false}),flow:S.curlGot?go2(1.2,"sun",2):null},{...link(doc,lap,{back:false}),flow:S.curlGot?go2(1.2,"green",2):null}]
         };
       }}),
      lab({n:"머리말 보기",h:"curl -I로 상태 번호만 봐요",
       b:`<p><b>-I</b>는 머리말만 받아요. <b>200</b> 성공, <b>301</b> 이동, <b>404</b> 없음이에요.</p>`,
       goal:"curl -I로 200과 404를 확인해요.",yes:"본문 없이도 상태를 바로 확인했어요!",
       chips:["curl -I https://example.com/menu","curl -I https://example.com/old","curl -I https://example.com/none"],
       scene:S=>{
         const lap=part("laptop","me",-230,0,{ui:S.hdrCode===404?"err":"web"});
         const mCol=S.hdrCode===200?"green":S.hdrCode===301?"sun":S.hdrCode===404?"bad":"white";
         const hd=part("mail","hdr",0,0,{w:72,d:28,h:50,m:mCol});
         const sv=part("server","srv",230,0,{m:"acc"});
         const label=S.hdrCode===200?"200 OK":S.hdrCode===301?"301 이사함":S.hdrCode===404?"404 없음":"머리말만 요청";
         return {
           B:[lap,hd,sv],
           L:[under(lap,"내 터미널"),above(hd,label,{tone:S.hdrCode===200?"ok":S.hdrCode===404?"bad":S.hdrCode===301?"sun":"mute"}),under(sv,"example.com")],
           W:[{...link(sv,hd),flow:S.hdrCode?go2(1.2,"sun",1):null},{...link(hd,lap),flow:S.hdrCode?go2(1.2,"sun",1):null}]
         };
       }}),
      lab({n:"파일로 저장",h:"-o를 붙이면 화면 대신 파일에 담아요",
       b:`<p>받은 내용을 파일로 남기려면 <b>curl -o 파일이름 주소</b>를 써요. 저장한 뒤 ls나 cat으로 잘 받아졌는지 확인해요.</p>`,
       goal:"menu.txt로 내려받고 cat으로 내용을 확인해요.",yes:"menu.txt로 깔끔하게 저장하고 내용까지 확인했어요.",
       chips:["curl -o menu.txt https://example.com/menu","ls -l menu.txt","cat menu.txt"],
       scene:S=>{
         const sv=part("server","srv",-230,0,{m:"acc"});
         const lap=part("laptop","me",0,0,{ui:"web"});
         const f=part("doc","mf",230,0,{w:58,d:22,h:70,m:S.savedMenu?"sun":"off"});
         return {
           B:[sv,lap,f],
           L:[under(sv,"example.com"),above(lap,"curl -o",{tone:"mute"}),under(f,S.savedMenu?"menu.txt (68B)":"아직 없음",{tone:S.savedMenu?"ok":"mute"})],
           W:[{...link(sv,lap),flow:S.savedMenu?go2(1.2,"sun",2):null},{...link(lap,f),flow:S.savedMenu?go2(1.2,"green",2):null}]
         };
       }}),
      {n:"원격 접속 ssh",k:"개념",h:"멀리 있는 컴퓨터의 터미널을 암호로 열어요",
       b:`<p><b>ssh</b>는 멀리 떨어진 서버의 터미널을 내 화면에서 쓰는 명령이에요. <b>ssh baker@192.0.2.20</b>처럼 계정과 주소를 적어요.</p><p>내가 치는 명령과 화면 답이 모두 <b>암호로 감싸여</b> 오가기 때문에 중간에서 누가 엿봐도 읽을 수 없어요.</p>`,
       r:`데이터센터 서버는 보통 모니터가 없어서 ssh로 관리해요. 기본 문 번호(포트)는 22번이에요.`,
       scene:()=>{
         const lap=part("laptop","me",-240,0,{ui:"lock"});
         const tun=part("safe","tun",0,0,{m:"green",icon:"lock"});
         const sv=part("server","srv",240,0,{m:"acc"});
         return {
           B:[lap,tun,sv],
           L:[under(lap,"내 컴퓨터"),above(tun,"암호화 통로 (SSH)",{tone:"ok"}),under(sv,"192.0.2.20")],
           W:[{...link(lap,tun),flow:go2(1.3,"green",2)},{...link(tun,sv),flow:go2(1.3,"green",2)}]
         };
       }},
      {n:"열쇠 한 쌍",k:"직접 해보기",h:"공개 열쇠만 서버에 건네요",
       b:`<p><b>ssh-keygen</b>으로 짝이 맞는 열쇠 둘을 만들어요. 자물쇠 역할인 <b>공개 열쇠(.pub)</b>만 서버에 두고, <b>비밀 열쇠</b>는 내 컴에만 지켜요.</p>`,
       c:S=>ctl(picks("서버(192.0.2.20)에 무엇을 보낼까요?","sendKey",["안 보냄","공개 열쇠(.pub)","비밀 열쇠"],S.sendKey))+
         `<p>${["공개 열쇠를 아직 안 보내서 열쇠 로그인을 쓸 수 없어요.","<b>정답이에요!</b> 공개 열쇠는 서버에 둬도 안전하고, 내 비밀 열쇠로만 짝을 맞혀 들어갈 수 있어요.","<b>절대 안 돼요!</b> 비밀 열쇠는 내 집 열쇠 원본이에요. 남에게 주거나 인터넷에 올리면 내 계정이 뚫려요."][S.sendKey]}</p>`,
       r:`공개 열쇠는 서버의 ~/.ssh/authorized_keys에 적고, 비밀 열쇠 파일 권한은 꼭 600으로 잠가 둬요.`,
       scene:S=>{
         const keep=part("safe","priv",-250,0,{m:S.sendKey===2?"bad":"green",icon:"key"});
         const sent=part("doc","pub",0,0,{w:60,d:22,h:72,m:S.sendKey===1?"sun":S.sendKey===2?"bad":"off"});
         const sv=part("server","srv",250,0,{m:"acc",st:S.sendKey===2?"bad":"ok",icon:S.sendKey===1?"lock":undefined});
         return {
           B:[keep,sent,sv],
           L:[
             above(keep,"내 컴 · 비밀 열쇠",{tone:S.sendKey===2?"bad":"ok"}),
             under(sent,["보낼 파일 선택","공개 열쇠 (.pub)","비밀 열쇠 유출!"][S.sendKey],{tone:S.sendKey===1?"ok":S.sendKey===2?"bad":"mute"}),
             above(sv,"192.0.2.20",{tone:"mute"})
           ],
           W:[
             {...link(keep,sent),tone:S.sendKey===2?"bad":"road",flow:S.sendKey?go2(1.3,S.sendKey===1?"sun":"bad",2):null},
             {...link(sent,sv),tone:S.sendKey===2?"cut":"road",flow:S.sendKey===1?go2(1.3,"green",2):null}
           ]
         };
       }},
      lab({n:"먼저 읽기",h:"받은 스크립트는 먼저 읽어요",
       b:`<p><b>curl | bash</b>는 바로 실행돼 위험해요. <b>-o</b>로 받아 먼저 읽어요.</p>`,
       goal:"setup.sh를 받아 먼저 읽어요.",yes:"위험한 rm -rf를 미리 잡았어요!",
       chips:["curl https://example.com/setup.sh | bash","curl -o setup.sh https://example.com/setup.sh","cat setup.sh"],
       scene:S=>{
         const sv=part("server","srv",-230,0,{m:"acc"});
         const sc=part("doc","sh",0,0,{w:60,d:24,h:74,m:S.readSetup?"bad":S.gotSetup?"sun":"white"});
         const br=part("breaker","brk",230,0,{open:S.pipeBlocked||S.readSetup?1:0});
         return {
           B:[sv,sc,br],
           L:[
             under(sv,"example.com"),
             above(sc,S.readSetup?"rm -rf 발견!":S.gotSetup?"setup.sh 저장됨":"내용 모름 (?)",{tone:S.readSetup?"bad":S.gotSetup?"sun":"mute"}),
             under(br,S.pipeBlocked||S.readSetup?"실행 차단됨":"실행 전 확인",{tone:S.pipeBlocked||S.readSetup?"bad":"ok"})
           ],
           W:[
             {...link(sv,sc),flow:S.gotSetup||S.pipeBlocked?go2(1.2,"sun",2):null},
             {...link(sc,br),tone:S.pipeBlocked||S.readSetup?"cut":"mute"}
           ]
         };
       }})
    ]
  };
})();
