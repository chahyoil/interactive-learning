"use strict";
/* 1장 전원을 켜고 커널이 깨어나기까지: 커널을 메모리에 싣기, 모드, 압축 풀기, start_kernel, 1번 프로세스 */

// 새 부품: 메모리 막대(칩 n개 중 lit개가 쓰는 중), 디스크(원판과 팔이 있는 납작한 상자)
ART.kernel1Ram=(w,d,h,o)=>{ const n=o.n||6, lit=o.lit??n, m=o.st==="off"?MAT.off:MAT[o.m||"teal"], Y=d*.6, cw=w*.88/n; let s=cube(0,d*.4,0,w,d*.2,h,m)+onF(0,h*.16,w,h*.05,Y,"rgba(255,255,255,.25)");
  for(let i=0;i<n;i++){ const x=w*.06+i*cw; s+=onF(x,h*.3,cw*.78,h*.5,Y,i<lit?"#16203a":"#46536c",'class="k"'); if(i<lit) s+=onF(x+cw*.1,h*.62,cw*.58,h*.08,Y,"#7cc4ff"); }
  for(let i=0;i<14;i++) s+=onF(w*.03+i*w*.068,0,w*.04,h*.13,Y,"#e8c35a");
  return s; };
SIZE.kernel1Ram=[120,40,64];
ART.kernel1Disk=(w,d,h,o)=>{ const m=mat(o,"steel"), r=Math.min(w,d)*.34, cx=w*.4, cy=d*.5;
  return cube(0,0,0,w,d,h,m)+onT(w*.04,d*.06,w*.92,d*.88,h,"rgba(255,255,255,.18)")+disc(cx,cy,h,r,"#2a3550",NOL)+disc(cx,cy,h,r*.7,"#3b4a6e",NOL)+disc(cx,cy,h,r*.22,"#c3ccd8",NOL)+line([[w*.86,d*.16,h],[cx+w*.06,cy-d*.04,h]],"#5b6c8a",3)+onF(w*.08,h*.3,w*.07,h*.4,d,LED[o.st||"ok"],'class="n led l0"'); };
SIZE.kernel1Disk=[120,90,34];

const BOOTLOAD=(()=>{
  const KER=[["커널 A (새것)","A","새 커널을 메모리에 올려요. 평소에는 이 길로 켜요."],["커널 B (이전)","B","새 커널이 말썽이면 이전 커널로 켤 수 있어요. 둘 다 디스크에 있어서 돼요."],["복구용 커널","복구","작고 단순한 커널을 올려요. 고장 난 시스템을 살필 때 써요."]];
  // 구역: 이름, 권한, 설명, 예시 크기(MiB), 색
  const SEC=[["코드","r-x","CPU가 실행할 명령이 있는 곳이에요. 실행은 되고, 실수로 덮어쓰지 못하게 쓰기는 막아요.",9,"sun"],["읽기 전용 자료","r--","고정된 표나 글자가 있는 곳이에요. 읽기만 되고 바뀌지 않아요.",3,"green"],["일반 자료","rw-","실행 중에 바뀌는 값이 있는 곳이에요. 읽고 쓸 수는 있지만 실행은 막아요.",2,"violet"]];
  const LINK=16, BASES=[1,16,64], OFF=[0,9,12], hex=m=>"0x"+(m*1048576).toString(16);
  const DV=["기본","드라이버 필요","암호 걸림"];
  const rdOut=S=>S.dv===0?{ok:1,t:"드라이버가 커널 안에 있어서 바로 읽어요."}:!S.rd?{ok:0,t:"읽을 방법이 없어서 커널이 멈춰요."}:{ok:1,t:S.dv===1?"램디스크의 드라이버로 디스크를 읽어요.":"램디스크의 도구가 암호를 물어 디스크를 열어요."};
  const RT=["/dev/sda2","/dev/nvme0n1p2"], cmd=S=>`root=${RT[S.rt]} ro${S.op&1?" quiet":""}${S.op&2?" single":""}`;
  const OR=[["A","펌웨어 점검"],["B","부트로더 실행"],["C","커널 읽기"],["D","램디스크 읽기"],["E","명령줄 준비"],["F","커널로 점프"]], SHUF=[3,0,5,2,4,1], okAt=(i,j)=>i===j||(i>=2&&i<=3&&j>=2&&j<=3);
  const steps=[
    {n:"전원 직후",k:"개념",h:"램은 비고 펌웨어만 깨어 있어요",
     b:`<p>전원을 켜면 램은 텅 비어 있어요. 제일 먼저 깨어나는 건 메인보드에 든 <b>펌웨어</b>(UEFI나 BIOS)예요.</p><p>장치를 살펴본 뒤 디스크에서 <b>부트로더</b>를 찾아 불러요.</p>`,
     r:`부팅의 큰 흐름은 운영체제(os) 앱에서 배워요. 여기서는 그 안쪽을 따라가요.`,
     hud:()=>[["램","비어 있음",0],["깨어 있는 것","펌웨어",1]],
     scene:()=>{ const f=part("chip","fw",-250,0), d=part("kernel1Disk","dk",0,0), r=part("kernel1Ram","ram",230,0,{lit:0}); return {B:[f,d,r],L:[above(f,"장치 점검"),under(f,"펌웨어"),above(d,"부트로더 찾기"),under(d,"디스크"),under(r,"램 (비어 있어요)")],W:[{...link(f,d),flow:go2(1.6)},{...link(d,r),flow:go2(1.6,"green")}]}; }},
    {n:"커널 고르기",k:"직접 해보기",h:"부트 메뉴에서 커널을 골라요",
     b:`<p>부트로더는 디스크에서 커널 파일을 찾아 메모리에 올려요. 커널이 여러 개면 <b>부트 메뉴</b>에서 골라요.</p>`,
     c:S=>ctl(picks("어느 커널로 켤까요?","k",KER.map(x=>x[0]),S.k))+`<p>${KER[S.k][2]}</p>`,
     r:`GRUB 같은 부트로더가 대표적이에요. 메뉴가 어떻게 보이는지는 설정마다 달라요.`,
     hud:S=>[["고른 커널",KER[S.k][1],1],["램에 올림","커널 1개",0]],
     scene:S=>{ const d=part("kernel1Disk","dk",-250,0), ds=KER.map((_,i)=>part("doc","k"+i,-20,(i-1)*120,{m:i===S.k?"sun":"white",w:56,d:22,h:66})), r=part("kernel1Ram","ram",250,0,{lit:3}); return {B:[d,...ds,r],L:[...ds.map((x,i)=>above(x,KER[i][1],{tone:i===S.k?"sun":"mute"})),under(d,"디스크"),under(r,"램")],W:[...ds.map((x,i)=>link(d,x,{at:-130,tone:i===S.k?"sun":"road"})),{...link(ds[S.k],r,{at:140}),flow:go2(1.4)}]}; }},
    {n:"구역",k:"직접 해보기",h:"커널 파일은 구역으로 나뉘어요",legend:"구역 크기는 설명을 위한 예시예요.",
     b:`<p>커널 파일은 한 덩어리가 아니에요. <b>구역</b>으로 나뉘고, 구역마다 읽기·쓰기·실행 권한이 달라요.</p>`,
     c:S=>ctl(picks("구역을 눌러 보세요","sec",SEC.map(s=>s[0]),S.sec))+`<p>${SEC[S.sec][2]}</p>`,
     r:`권한을 나누면 실수나 공격으로 명령이 덮어쓰이기 어려워요. 실제 구역은 이보다 더 많아요.`,
     hud:S=>[["구역",SEC[S.sec][0],1],["권한",SEC[S.sec][1],1],["합계","14MiB",0]],
     scene:S=>{ const B=SEC.map((s,i)=>part("bar","s"+i,-170+i*170,0,{w:90,d:90,h:s[3]*10,m:i===S.sec?s[4]:"steel"})); return {B,L:[...B.map((b,i)=>above(b,`${SEC[i][0]} ${SEC[i][3]}MiB`,{tone:i===S.sec?"sun":"mute"})),under(B[S.sec],"권한 "+SEC[S.sec][1],{tone:"sun"})]}; }},
    {n:"주소",k:"직접 해보기",h:"링커가 주소를 미리 정해 둬요",legend:"주소와 크기는 설명을 위한 예시예요.",
     b:`<p>커널을 만들 때 <b>링커</b>가 “여기에 놓일 거야” 하고 주소를 정해 코드 안에 새겨 둬요. 다른 곳에 올리면 새긴 주소가 틀려요.</p>`,
     c:S=>{ const base=BASES[S.at], ok=base===LINK; return ctl(picks("실제로 올린 자리","at",BASES.map(v=>v+"MiB"),S.at))+`<p>링커가 정한 코드 주소는 <b>${hex(LINK)}</b>, 올린 곳은 <b>${hex(base)}</b>예요. ${ok?"서로 같아서 코드가 길을 잃지 않아요.":"달라서 코드가 엉뚱한 곳을 읽어요."}</p>`; },
     r:`그래서 다른 곳에 올릴 땐 새긴 주소를 고쳐 줘야 해요. 3장에서 다시 만나요.`,
     hud:S=>[["링커가 정한 자리",LINK+"MiB",0],["올린 자리",BASES[S.at]+"MiB",1]],
     scene:S=>{ const base=BASES[S.at], px=6, x0=-250, ok=base===LINK, B=[]; SEC.forEach((s,i)=>{ const w=s[3]*px-3; B.push({id:"g"+i,x:x0+(LINK+OFF[i])*px,y:-155,z:0,w,d:70,h:26,tone:"ghost"}); B.push(part("bar","a"+i,x0+(base+OFF[i])*px+w/2,70,{w,d:70,h:26,m:ok?s[4]:"bad"})); }); const cx=b=>x0+(b+7)*px; return {B,L:[{id:"lg",x:cx(LINK),y:-120,z:26,dy:-26,text:"링커가 정한 자리",tone:"mute"},{id:"la",x:cx(base),y:70,z:0,dy:36,text:ok?"올린 자리가 같아요":"올린 자리가 달라요",tone:ok?"ok":"bad"}]}; }},
    {n:"램디스크",k:"직접 해보기",h:"왜 작은 임시 디스크를 같이 싣나요?",legend:"디스크 종류는 설명을 위한 예시예요.",
     b:`<p>디스크를 읽으려면 <b>드라이버</b>가 필요해요. 다 넣으면 커널이 커지니 작은 임시 파일 모음 <b>initramfs</b>에 담아 같이 싣어요.</p>`,
     c:S=>ctl(picks("루트 디스크","dv",DV,S.dv)+GAP+picks("램디스크","rd",["없음","싣기"],S.rd))+`<p>${rdOut(S).t}</p>`,
     r:`배포판은 보통 램디스크를 같이 실어요. 담을 드라이버는 배포판이 정해요.`,
     hud:S=>[["램디스크",S.rd?"있음":"없음",1],["루트 디스크",rdOut(S).ok?"읽어요":"못 읽어요",1]],
     scene:S=>{ const o=rdOut(S), k=part("chip","kn",-250,0,{m:"sun",icon:"gear"}), rd=S.rd?[part("pack","rd",-90,-110,{w:64,d:48,h:40,m:"violet"})]:[], d=part("kernel1Disk","dk",160,0,{st:o.ok?"ok":"bad"}); return {B:[k,...rd,d],L:[under(k,"커널"),...rd.map(x=>under(x,"램디스크",{tone:"sun"})),above(d,o.ok?"읽어요":"못 읽어요",{tone:o.ok?"ok":"bad"}),under(d,"루트 디스크")],W:[{...link(k,d),tone:o.ok?"road":"cut",flow:o.ok?go2(1.6,"green"):null},...rd.map(x=>({...link(x,k,{turn:"x"}),flow:go2(1.4,"sun")}))]}; }},
    {n:"명령줄",k:"직접 해보기",h:"커널에 넘기는 쪽지를 써 봐요",legend:"디스크 이름은 설명을 위한 예시예요.",
     b:`<p>부트로더는 커널에 <b>명령줄</b>이라는 쪽지도 넘겨요. 루트 디스크가 어디인지 같은 부탁이 적혀 있어요.</p>`,
     c:S=>ctl(picks("루트 디스크","rt",RT,S.rt)+picks("덧붙일 글자","op",["없음","quiet","single","둘 다"],S.op))+`<p><code>${cmd(S)}</code></p><p>${S.op&1?"<b>quiet</b>는 로그를 줄여요. ":""}${S.op&2?"<b>single</b>은 복구용이에요. ":""}<b>root=</b>는 루트 디스크, <b>ro</b>는 읽기만 하라는 뜻이에요.</p>`,
     r:`커널이 모르는 글자는 나중에 1번 프로그램에 넘어가기도 해요.`,
     hud:S=>[["글자 수",cmd(S).length+"자",1],["항목",cmd(S).split(" ").length+"개",0]],
     scene:S=>{ const b=part("chip","bl",-250,0,{m:"acc",icon:"loop"}), n=part("doc","note",-20,0,{w:64,d:24,h:74,m:"sun"}), k=part("chip","kn",210,0,{m:"sun",icon:"gear"}); return {B:[b,n,k],L:[under(b,"부트로더"),above(n,`항목 ${cmd(S).split(" ").length}개`,{tone:"sun"}),under(n,"명령줄 쪽지"),under(k,"커널")],W:[{...link(b,n),flow:go2(1.4)},{...link(n,k),flow:go2(1.4)}]}; }},
    {n:"순서 맞추기",k:"직접 해보기",h:"싣기 순서대로 눌러 봐요",legend:"순서는 설명을 위해 단순하게 줄인 모형이에요.",
     b:`<p>지금까지 본 일을 순서대로 놓아 봐요. 왼쪽에서 오른쪽으로, 먼저 하는 일부터 눌러요.</p>`,
     c:S=>{ const left=SHUF.filter(i=>!S.o.includes(i)), full=S.o.length===6, good=S.o.filter((i,j)=>okAt(i,j)).length; return ctl(`<div class="lb">남은 일</div><div class="picks">${left.map(i=>`<button type="button" data-set="pk" data-val="${i}">${OR[i][0]} ${OR[i][1]}</button>`).join("")}</div>`+act("clr","처음부터",1))+`<p>${full?(good===6?"<b>모두 맞아요!</b> 램디스크와 커널은 부트로더에 따라 순서가 바뀌기도 해요.":`${good}칸이 맞아요. 빨간 칸을 다시 생각해 봐요. 점프할 곳이 먼저 있어야 해요.`):`${S.o.length} / 6칸을 채웠어요.`}</p>`; },
     r:`부트로더마다 세세한 순서는 달라요. 마지막에 커널로 점프하는 것은 같아요.`,
     hud:S=>[["채운 칸",S.o.length+" / 6",1],["맞은 칸",S.o.length<6?"–":S.o.filter((i,j)=>okAt(i,j)).length+"칸",0]],
     scene:S=>{ const full=S.o.length===6, B=seq(6,j=>{ const i=S.o[j], has=i!==undefined; return part("pack","sl"+j,-250+j*100,0,{w:70,d:46,h:has?44:18,text:has?OR[i][0]:"",fs:20,m:!has?"off":full?(okAt(i,j)?"green":"bad"):"sun"}); }); return {B,L:B.map((b,j)=>(j%2?under:above)(b,String(j+1),{tone:"mute"}))}; }}
  ];
  return {id:"bootload",title:"커널을 메모리에 싣기",sub:"전원을 켜면 펌웨어가 부트로더를 깨우고, 부트로더가 커널을 램에 올려요.",legend:EX,key:"펌웨어 부트로더 GRUB initramfs 명령줄 링커 커널 이미지",
    init:()=>({step:0,k:0,sec:0,at:1,dv:1,rd:1,rt:0,op:1,o:[],pk:0}), enter:S=>{ S.o=[]; },
    changed:(S,k)=>{ if(k==="pk"&&!S.o.includes(S.pk)&&S.o.length<6) S.o.push(S.pk); },
    acts:{undo:S=>{ S.o.pop(); }, clr:S=>{ S.o=[]; }},
    goals:[["펌웨어와 부트로더",0],["커널 고르기",1],["커널 파일의 구역",2],["링커가 정한 주소",3],["램디스크의 쓸모",4],["명령줄 쪽지",5],["싣기 순서",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const MODES=(()=>{
  const MD=[["리얼 모드",16,20,"AX"],["보호 모드",32,32,"EAX"],["롱 모드",64,48,"RAX"]];
  const U=["B","KiB","MiB","GiB","TiB","PiB"], fmt=b=>`${2**(b%10)}${U[Math.floor(b/10)]}`;
  const RAMB=[23,28,31,34,40];
  const PM=[["A","인터럽트 끄기"],["B","GDT 알리기"],["C","PE 켜기"],["D","먼 점프"],["E","자료 구역 채우기"]], SH=[2,4,0,3,1], okAt=(i,j)=>i===j||(i>=1&&i<=2&&j>=1&&j<=2);
  const SW=[["PAE","물리 주소를 넓게 쓰는 방식을 켜요."],["표","맨 위 페이지 표를 CPU에 알려요."],["LME","롱 모드를 쓰겠다고 알려요."],["PG","페이징을 켜요. 이때 롱 모드가 켜져요."],["점프","64비트 코드 구역으로 먼 점프를 해요."]];
  const level=S=>S.sw.slice(0,4).every(Boolean)?(S.sw[4]?2:1):0, LV=["보호 모드 (32비트)","롱 모드 (호환 상태)","롱 모드 (64비트 상태)"];
  const BYTES=[0x11,0x22,0x33,0x44,0x55,0x66,0x77,0x88], maxv=b=>(2n**BigInt(b)-1n).toLocaleString("ko-KR");
  const PRE=[
    {t:"올바른 순서",ev:["인터럽트 끄기","GDT 알리기","PE 켜기","먼 점프","자료 구역 채우기"],fail:-1,why:"모두 순서대로 끝나서 32비트 보호 모드로 잘 넘어왔어요."},
    {t:"GDT를 안 알림",ev:["인터럽트 끄기","PE 켜기","먼 점프","자료 구역 채우기"],fail:2,why:"점프할 구역의 설명표가 없어서 CPU가 오류를 내요. 받아 줄 곳도 없어서 CPU가 스스로 다시 켜져요."},
    {t:"점프를 먼저",ev:["인터럽트 끄기","GDT 알리기","먼 점프","PE 켜기","자료 구역 채우기"],fail:2,why:"아직 옛 모드라서 구역 번호를 옛 방식 주소로 읽어요. 엉뚱한 곳으로 가서 알 수 없는 명령이 돌아요."},
    {t:"인터럽트를 안 끔",ev:["GDT 알리기","PE 켜기","인터럽트 도착!","먼 점프","자료 구역 채우기"],fail:2,why:"전환 도중 인터럽트가 오면 CPU가 옛 표를 새 방식으로 읽다가 오류를 내요. 받아 줄 곳이 없어서 다시 켜져요."}
  ];
  const AD=[[0x00007fff12345678n,"아래쪽 예시"],[0xffff800012345678n,"위쪽 예시"],[0x0000800000000000n,"한 비트 어긋난 예시"],[0x1234567812345678n,"엉터리 예시"]];
  const canon=a=>{ const t=a>>47n; return t===0n||t===0x1ffffn; }, h16=a=>a.toString(16).padStart(16,"0");
  const steps=[
    {n:"리얼 모드",k:"개념",h:"처음엔 아주 옛날 방식이에요",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>전원을 켠 CPU는 아주 옛날 CPU처럼 움직여요. 이걸 <b>리얼 모드</b>라고 해요.</p><p>레지스터가 16비트라서 큰 수를 한 번에 못 다루고, 볼 수 있는 메모리도 1MiB쯤이에요.</p>`,
     r:`켜질 때는 이 모드로 시작하는 것이 x86 CPU의 약속이에요. 오래된 프로그램도 돌게 하려는 호환성 때문이에요.`,
     hud:()=>[["레지스터","16비트",1],["볼 수 있는 곳","1MiB쯤",1]],
     scene:()=>{ const c=part("chip","cpu",-190,0,{text:"16비트",fs:20}), r=part("kernel1Ram","ram",150,0,{n:8,lit:1,w:150}); return {B:[c,r],L:[above(c,"리얼 모드",{tone:"sun"}),under(c,"CPU"),above(r,"보이는 곳은 앞쪽 조금"),under(r,"램")],W:[{...link(c,r),flow:go2(1.6)}]}; }},
    {n:"주소 폭",k:"직접 해보기",h:"모드마다 볼 수 있는 곳이 달라요",legend:"주소 폭은 대표 값이고, 램 크기는 예시예요.",
     b:`<p>주소가 <b>n비트</b>면 2<sup>n</sup>칸을 가리킬 수 있어요. 비트가 하나 늘 때마다 볼 수 있는 곳은 두 배가 돼요.</p>`,
     c:S=>{ const bt=MD[S.m][2], rb=RAMB[S.rm], seen=Math.min(bt,rb); return ctl(picks("모드","m",MD.map(x=>x[0]),S.m)+range("램 크기","rm",S.rm,0,4,1,fmt(rb),"8MiB","1TiB"))+`<p>${MD[S.m][0]}는 주소 ${bt}비트라서 <b>${fmt(bt)}</b>까지 봐요. ${bt>=rb?"램을 모두 쓸 수 있어요.":`램 ${fmt(rb)} 가운데 <b>${pct(2**(bt-rb))}</b>만 보여요.`}</p>`; },
     r:`리얼 모드는 16비트 레지스터 두 개를 겹쳐 20비트 주소를 만들어요. 그래도 1MiB가 한계예요.`,
     hud:S=>[["주소 폭",MD[S.m][2]+"비트",1],["볼 수 있는 곳",fmt(MD[S.m][2]),1]],
     scene:S=>{ const v=[...MD.map(x=>x[2]),RAMB[S.rm]], nm=[...MD.map(x=>x[0]),"내 램"], B=v.map((b,i)=>part("bar","w"+i,-210+i*140,0,{w:70,d:70,h:b*3.6,m:i===3?"sun":i===S.m?"acc":"steel"})); return {B,L:B.map((b,i)=>above(b,fmt(v[i]),{tone:i===S.m?"sun":"mute"})).concat(B.map((b,i)=>under(b,nm[i],{tone:i===3?"sun":"mute"})))}; }},
    {n:"보호 모드",k:"직접 해보기",h:"보호 모드로 넘어가는 순서",legend:"순서는 설명을 위해 단순하게 줄인 모형이에요.",
     b:`<p><b>보호 모드</b>로 갈 땐 CPU 설정을 정해진 순서로 바꿔야 해요. 어긋나면 CPU가 길을 잃어요. 누르는 순서대로 놓아 봐요.</p>`,
     c:S=>{ const left=SH.filter(i=>!S.o.includes(i)), full=S.o.length===5, good=S.o.filter((i,j)=>okAt(i,j)).length; return ctl(`<div class="lb">남은 일</div><div class="picks">${left.map(i=>`<button type="button" data-set="pk" data-val="${i}">${PM[i][0]} ${PM[i][1]}</button>`).join("")}</div>`+act("clr","처음부터",1))+`<p>${full?(good===5?"<b>맞아요!</b> B와 C는 서로 바뀌어도 돼요. 먼 점프만 둘 뒤에 오면 돼요.":`${good}칸이 맞아요. 먼 점프는 설명표를 알리고 PE를 켠 뒤에 해야 해요.`):`${S.o.length} / 5칸을 채웠어요.`}</p>`; },
     r:`GDT는 구역 설명표예요. 2장에서 자세히 봐요. PE는 보호 모드를 켜는 CPU 비트예요.`,
     hud:S=>[["채운 칸",S.o.length+" / 5",1],["CPU",S.o.length===5&&S.o.every(okAt)?"32비트":"16비트",0]],
     scene:S=>{ const full=S.o.length===5, good=full&&S.o.every(okAt), B=seq(5,j=>{ const i=S.o[j], has=i!==undefined; return part("bar","st"+j,-250+j*100,0,{w:60,d:60,h:has?30+j*14:10,m:!has?"off":full?(okAt(i,j)?"green":"bad"):"sun"}); }), c=part("chip","cpu",270,0,{text:good?"32비트":"16비트",fs:20,m:good?"green":"sun"}); return {B:[...B,c],L:[...B.map((b,j)=>S.o[j]!==undefined?above(b,PM[S.o[j]][0],{tone:"sun"}):under(b,String(j+1),{tone:"mute"})),under(c,"CPU")],W:[{...link(B[4],c),flow:good?go2(1.2,"green"):null}]}; }},
    {n:"롱 모드",k:"직접 해보기",h:"스위치 다섯 개로 64비트에 가요",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>64비트로 가려면 먼저 페이징을 켜야 해요. 아래 스위치를 눌러 보세요. 네 개가 켜지면 <b>롱 모드</b>가 되고, 마지막 점프로 64비트 코드가 시작돼요.</p>`,
     c:S=>ctl(`<div class="lb">눌러서 켜고 끄기</div><div class="picks">${SW.map((s,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!S.sw[i]}">${s[0]}</button>`).join("")}</div>`)+`<p>지금은 <b>${LV[level(S)]}</b>이에요. ${level(S)===0?"PAE, 표, LME, PG가 모두 켜져야 해요.":level(S)===1?"롱 모드지만 코드 구역이 아직 32비트예요. 점프가 남았어요.":"이제 64비트 코드가 돌아요."}</p>`,
     r:`커널 부팅 코드는 이 일을 어셈블리로 해요. 5단계 표를 쓰는 CPU는 LA57이라는 설정이 더 있어요.`,
     hud:S=>[["켜진 스위치",S.sw.filter(Boolean).length+" / 5",1],["모드",LV[level(S)].split(" (")[0],0]],
     scene:S=>{ const lv=level(S), c=part("chip","cpu",0,-130,{text:lv===2?"64비트":"32비트",fs:20,m:lv===2?"green":lv===1?"sun":"acc"}), B=SW.map((s,i)=>part("breaker","sw"+i,-260+i*130,80,{open:S.sw[i]?0:1,hit:["tg",i]})); return {B:[c,...B],L:[above(c,LV[lv],{tone:lv?"ok":"mute"}),...B.map((b,i)=>under(b,SW[i][0],{tone:S.sw[i]?"sun":"mute"}))]}; }},
    {n:"레지스터",k:"직접 해보기",h:"모드마다 레지스터 폭이 달라요",legend:"레지스터에 든 값은 설명을 위한 예시예요.",
     b:`<p>레지스터는 CPU 안의 작은 칸이에요. 모드가 바뀌면 한 번에 쓰는 폭이 16, 32, 64비트로 넓어지고 이름도 AX, EAX, RAX로 바뀌어요.</p>`,
     c:S=>ctl(picks("모드","m",MD.map(x=>x[0]),S.m))+`<p>${MD[S.m][3]}는 ${MD[S.m][1]}비트라서 ${MD[S.m][1]/8}바이트를 써요. 담을 수 있는 가장 큰 수는 <b>${maxv(MD[S.m][1])}</b>이에요.</p>`,
     r:`롱 모드에서도 AX나 EAX 이름으로 아랫부분만 쓸 수 있어요. 옛 프로그램이 그대로 돌게 하려는 거예요.`,
     hud:S=>[["이름",MD[S.m][3],1],["폭",MD[S.m][1]+"비트",1]],
     scene:S=>{ const k=MD[S.m][1]/8, B=BYTES.map((v,i)=>part("pack","by"+i,-273+i*78,0,{w:60,d:46,h:40,text:v.toString(16),fs:19,m:i>=8-k?"sun":"off"})); return {B,L:[{id:"rg",x:-273+(8-k/2-.5)*78,y:0,z:40,dy:-34,text:`${MD[S.m][3]} 한 칸`,tone:"sun"},under(B[0],"큰 자리",{tone:"mute"}),under(B[7],"작은 자리",{tone:"mute"})]}; }},
    {n:"순서 어기기",k:"직접 해보기",h:"순서가 틀리면 CPU가 멈춰요",legend:"인터럽트가 하필 이때 온다고 가정한 모의실험이에요.",
     b:`<p>순서를 어기면 어떻게 될까요? 네 가지 경우를 골라 실행해 봐요.</p>`,
     c:S=>{ const p=PRE[S.pre], at=S.at, done=at>=p.ev.length||(p.fail>=0&&at>p.fail); return ctl(picks("경우","pre",PRE.map(x=>x.t),S.pre)+GAP+playBtn("run","실행",650))+`<p>${!at?"실행을 눌러 보세요.":done?p.why:`‘${p.ev[at-1]}’ 실행 중이에요.`}</p>`; },
     r:`CPU가 오류를 못 받으면 오류 위에 오류가 겹쳐요(트리플 폴트). 그러면 CPU는 스스로 다시 시작해요.`,
     hud:S=>{ const p=PRE[S.pre]; return [["진행",Math.min(S.at,p.ev.length)+" / "+p.ev.length,1],["결과",S.at>p.ev.length-1||(p.fail>=0&&S.at>p.fail)?(p.fail<0?"성공":"멈춤"):"–",0]]; },
     scene:S=>{ const p=PRE[S.pre], failed=p.fail>=0&&S.at>p.fail, ok=p.fail<0&&S.at>=p.ev.length, c=part("chip","cpu",-270,0,{text:failed?"멈춤":ok?"32비트":"16비트",fs:19,m:failed?"bad":ok?"green":"sun"}), B=p.ev.map((e,i)=>part("pack","e"+i,-130+i*100,0,{w:64,d:46,h:34,text:String(i+1),fs:20,m:i===p.fail&&failed?"bad":i<S.at&&!(failed&&i>p.fail)?"green":"card"})), cur=Math.min(S.at,p.ev.length)-1; return {B:[c,...B],L:[under(c,"CPU"),...(cur>=0?[above(B[Math.min(cur,p.ev.length-1)],p.ev[Math.min(cur,p.ev.length-1)],{tone:failed&&cur===p.fail?"bad":"sun"})]:[])]}; }},
    {n:"48비트",k:"직접 해보기",h:"64비트 주소 중 48비트만 써요",legend:"주소 값은 설명을 위한 예시예요.",
     b:`<p>롱 모드의 주소는 64비트지만 실제 주소는 48비트예요. 윗부분 16비트는 47번 비트를 그대로 복사해야 하고, 아니면 <b>비정규 주소</b>라서 CPU가 거부해요.</p>`,
     c:S=>{ const a=AD[S.ad][0], ok=canon(a), s=h16(a); return ctl(picks("주소 하나 고르기","ad",AD.map(x=>x[1]),S.ad))+`<p><code>0x${s.slice(0,4)} ${s.slice(4)}</code></p><p>${ok?(a>>47n?"윗부분이 모두 1이라 <b>위쪽 절반</b>(커널이 쓰는 쪽)이에요.":"윗부분이 모두 0이라 <b>아래쪽 절반</b>(프로그램이 쓰는 쪽)이에요."):"47번 비트와 윗부분이 달라요. <b>비정규 주소</b>라서 쓰면 CPU가 오류를 내요."}</p>`; },
     r:`주소를 더 넓게 쓰는 5단계 방식(57비트)도 있어요. 이 앱은 4단계(48비트)를 기준으로 해요.`,
     hud:S=>[["주소 폭","64 중 48비트",0],["이 주소",canon(AD[S.ad][0])?"쓸 수 있어요":"거부돼요",1]],
     scene:S=>{ const a=AD[S.ad][0], ok=canon(a), reg=!ok?1:(a>>47n?2:0), X=[-150,0,150], B=[part("bar","lo",-150,0,{w:200,d:90,h:40,m:"acc"}),part("bar","ho",0,0,{w:100,d:90,h:40,m:"off"}),part("bar","hi",150,0,{w:200,d:90,h:40,m:"sun"})], mk={...part("pack","mk",X[reg],0,{w:40,d:34,h:30,m:ok?"green":"bad"}),z:40}; return {B:[...B,mk],L:[under(B[0],"아래쪽 절반"),under(B[1],"가운데는 쓸 수 없어요",{tone:"bad"}),under(B[2],"위쪽 절반"),above(mk,ok?"쓸 수 있어요":"CPU가 거부해요",{tone:ok?"ok":"bad"})]}; }}
  ];
  return {id:"modes",title:"16비트에서 64비트까지",sub:"CPU는 옛날 방식으로 깨어나 몇 번의 스위치를 거쳐 64비트로 올라가요.",legend:EX,key:"리얼 모드 보호 모드 롱 모드 GDT PAE 페이징 비정규 주소",
    init:()=>({step:0,m:0,rm:2,o:[],pk:0,sw:[0,0,0,0,0],tg:0,pre:0,at:0,ad:0}), enter:S=>{ S.o=[]; S.sw=[0,0,0,0,0]; S.at=0; },
    changed:(S,k)=>{ if(k==="pk"&&!S.o.includes(S.pk)&&S.o.length<5) S.o.push(S.pk); if(k==="tg") S.sw[S.tg]=S.sw[S.tg]?0:1; if(k==="pre") S.at=0; },
    acts:{undo:S=>{ S.o.pop(); }, clr:S=>{ S.o=[]; }, rs:S=>{ S.at=0; }, t0:S=>{ S.sw[0]^=1; }, t1:S=>{ S.sw[1]^=1; }, t2:S=>{ S.sw[2]^=1; }, t3:S=>{ S.sw[3]^=1; }, t4:S=>{ S.sw[4]^=1; },
      run:S=>{ const p=PRE[S.pre]; if(S.at>=p.ev.length||(p.fail>=0&&S.at>p.fail)) S.at=0; S.at++; if(S.at>=p.ev.length||(p.fail>=0&&S.at>p.fail)) return false; }},
    goals:[["리얼 모드로 시작해요",0],["모드마다 다른 주소 폭",1],["보호 모드로 가는 순서",2],["롱 모드 스위치",3],["레지스터 폭",4],["순서를 어기면",5],["64비트 주소 중 48비트",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const DECOMP=(()=>{
  // 램 128MiB를 8MiB 칸 16개로 나눈 지도(예시). 풀린 커널은 3칸(24MiB)이에요.
  const CELLS=16, CW=38, cx=i=>-285+i*CW, SZ=24, CSZ=8;
  const OCC=[{from:0,len:1,t:"예약",m:"steel",why:"펌웨어가 쓰는 곳이라 건드리면 안 돼요."},{from:3,len:1,t:"압축 커널",m:"sun",why:"아직 읽는 중인 압축 데이터를 덮어써요."},{from:9,len:2,t:"램디스크",m:"violet",why:"램디스크를 덮어써서 나중에 쓸 도구가 사라져요."}];
  const occAt=i=>OCC.findIndex(o=>i>=o.from&&i<o.from+o.len), hitOf=pos=>{ for(let i=pos;i<pos+3;i++){ const k=occAt(i); if(k>=0) return k; } return -1; };
  const DS=[["느린 디스크",100],["보통 디스크",500],["아주 빠른 디스크",3000]], UNPACK=600;
  const times=S=>{ const sp=DS[S.ds][1], raw=SZ/sp*1000, rd=SZ*S.cr/100/sp*1000, un=SZ/UNPACK*1000; return {raw,rd,un,all:rd+un}; };
  const PH=["압축 커널이 램에 있어요. 푸는 코드가 일을 시작해요.","풀면서 풀린 커널을 램에 써요.","풀린 커널을 최종 자리에 맞춰 줘요.","압축 데이터 자리는 다른 용도로 돌려써요."];
  const FIN=11, TMP=6;
  const kpos=S=>S.ph===0?null:S.ph===1?(S.mv?TMP:FIN):FIN;
  const SLOT=8, KR=[["끔","링커가 정한 자리에 늘 같게 놓여요."],["켬","켤 때마다 후보 자리 중 하나를 뽑아요."]];
  const slotOf=S=>S.ka?Math.floor(rng(100+S.bt)()*SLOT):0;
  const NS=[4,16,64,256], RUNS=400, STEP=20;
  const JP=[["풀기 끝","압축 푸는 코드가 일을 마쳤어요. 풀린 커널이 램에 완성됐어요."],["정보 챙기기","커널에 넘길 정보(부팅 정보, 명령줄, 램디스크 위치)를 챙겨요."],["점프","풀린 커널의 시작 주소로 뛰어요. CPU가 읽는 명령이 커널 코드로 바뀌어요."],["커널 차례","이제부터 도는 코드는 커널이에요. 압축 푸는 코드는 다시 쓰이지 않아요."]];
  const steps=[
    {n:"왜 압축",k:"개념",h:"커널을 작게 접어 둬요",legend:"크기는 설명을 위한 예시예요.",
     b:`<p>커널 파일은 보통 <b>압축</b>돼 있어요. 작게 두면 디스크에서 읽을 양이 줄어요. 파일 맨 앞에는 압축을 푸는 작은 코드가 붙어 있어요.</p>`,
     r:`x86 리눅스의 bzImage가 이런 모양이에요. 압축 방식은 설정에 따라 달라요.`,
     hud:()=>[["압축 커널",CSZ+"MiB",0],["풀린 커널",SZ+"MiB",1]],
     scene:()=>{ const d=part("kernel1Disk","dk",-290,0), a=part("pack","cm",-140,0,{w:40,d:36,h:28,m:"card"}), c=part("chip","un",10,0,{icon:"loop",m:"acc"}), b=part("pack","bg",170,0,{w:96,d:78,h:60,m:"sun"}); return {B:[d,a,c,b],L:[under(d,"디스크"),above(a,CSZ+"MiB"),under(a,"압축 커널"),under(c,"압축 푸는 코드"),above(b,SZ+"MiB",{tone:"sun"}),under(b,"풀린 커널")],W:[{...link(d,a),flow:go2(1.5)},{...link(a,c),flow:go2(1.5)},{...link(c,b),flow:go2(1.5,"green")}]}; }},
    {n:"자리 만들기",k:"직접 해보기",h:"풀린 커널이 들어갈 빈 자리를 골라요",legend:"램 크기와 칸 크기는 설명을 위한 예시예요.",
     b:`<p>압축을 풀려면 풀린 커널이 들어갈 <b>빈 자리</b>가 필요해요. 이미 램에 있는 압축 데이터나 램디스크를 덮어쓰면 안 돼요. 칸은 8MiB예요.</p>`,
     c:S=>{ const k=hitOf(S.pos); return ctl(range("풀 자리","pos",S.pos,0,13,1,`${S.pos*8}MiB부터`,"앞쪽","뒤쪽"))+`<p>${k<0?"3칸(24MiB)이 모두 비어 있어요. <b>풀 수 있어요.</b>":`<b>${OCC[k].t}</b>과 겹쳐요. ${OCC[k].why}`}</p>`; },
     r:`실제 커널은 압축 푸는 코드가 자기 자리까지 계산해서 안전한 곳을 골라요.`,
     hud:S=>[["풀 자리",`${S.pos*8}~${S.pos*8+SZ}MiB`,1],["결과",hitOf(S.pos)<0?"겹치지 않아요":"겹쳐요",1]],
     scene:S=>{ const k=hitOf(S.pos), cells=seq(CELLS,i=>{ const o=occAt(i); return part("bar","c"+i,cx(i),50,{w:CW-4,d:70,h:22,m:o<0?"white":OCC[o].m,hit:["pos",Math.min(i,13)]}); }), t=seq(3,i=>part("bar","t"+i,cx(S.pos+i),-70,{w:CW-4,d:70,h:34,m:k<0?"acc":"bad"})); return {B:[...cells,...t],L:[under(cells[0],"예약"),under(cells[3],"압축 커널"),under(cells[9],"램디스크"),above(t[1],"풀린 커널 24MiB",{tone:k<0?"sun":"bad"})]}; }},
    {n:"압축률",k:"직접 해보기",h:"압축하면 정말 더 빨라질까요?",legend:"디스크와 압축 푸는 속도는 설명을 위한 예시예요.",
     b:`<p>압축한 파일은 덜 읽지만 <b>푸는 시간</b>이 들어요. 디스크 속도에 따라 이득이 달라져요.</p>`,
     c:S=>{ const t=times(S); return ctl(picks("디스크","ds",["느림","보통","아주 빠름"],S.ds)+range("압축 뒤 크기","cr",S.cr,20,70,5,S.cr+"%","작게","크게"))+`<p>그대로 <b>${ms(t.raw)}</b>, 압축본 ${ms(t.rd)} + 풀기 ${ms(t.un)} = <b>${ms(t.all)}</b>. ${t.all<t.raw?"압축한 쪽이 빨라요.":"푸는 시간이 더 커요."}</p>`; },
     r:`디스크가 빨라도 압축은 저장 공간을 아껴요. 느린 장치에서는 더 유리해요.`,
     hud:S=>{ const t=times(S); return [["그대로",ms(t.raw),0],["압축본",ms(t.all),1]]; },
     scene:S=>{ const t=times(S), k=150/Math.max(t.raw,t.all), a=part("bar","raw",-110,0,{w:90,d:90,h:Math.max(6,t.raw*k),m:"acc",grow:1}), r=part("bar","rd",110,0,{w:90,d:90,h:Math.max(6,t.rd*k),m:"sun",grow:1}), u={...part("bar","un",110,0,{w:90,d:90,h:Math.max(6,t.un*k),m:"violet",grow:1}),z:Math.max(6,t.rd*k)}; return {B:[a,r,u],L:[above(a,"그대로 "+ms(t.raw),{tone:t.raw<=t.all?"ok":"mute"}),under(a,"압축 안 하기"),above(u,"압축 "+ms(t.all),{tone:t.all<t.raw?"ok":"mute"}),under(r,"읽기 + 풀기")]}; }},
    {n:"제자리로",k:"직접 해보기",h:"풀린 커널을 제자리에 놓아요",legend:"자리와 크기는 설명을 위한 예시예요.",
     b:`<p>풀린 커널은 코드 속 주소가 기준으로 삼는 <b>최종 자리</b>에 있어야 해요. 풀기 방식과 단계를 골라 보세요.</p>`,
     c:S=>ctl(picks("풀기 방식","mv",["바로 최종 자리에","임시 자리에 풀고 옮김"],S.mv)+picks("단계","ph",["시작","풀기","맞추기","정리"],S.ph))+`<p>${PH[S.ph]}${S.ph===2?(S.mv?" <b>옮기고</b> 주소도 고쳐요.":" 옮길 필요가 없어요."):""}</p>`,
     r:`옮겨 놓는 일을 재배치라고 해요. 무작위 자리를 고르면 이 일이 꼭 필요해요.`,
     hud:S=>[["단계",["시작","풀기","맞추기","정리"][S.ph],1],["방식",S.mv?"풀고 옮기기":"바로 풀기",0]],
     scene:S=>{ const cells=seq(CELLS,i=>{ const o=occAt(i), gone=S.ph===3&&o===1; return part("bar","c"+i,cx(i),60,{w:CW-4,d:70,h:22,m:o<0||gone?"white":OCC[o].m}); }), kp=kpos(S), B=[...cells]; if(kp!==null) B.push({...part("bar","kp",cx(kp+1),-60,{w:CW*3-4,d:70,h:40,m:S.ph>=2?"green":"sun"}),z:0}); return {B,L:[under(cells[3],S.ph===3?"비워짐":"압축 커널",{tone:S.ph===3?"ok":"mute"}),...(kp===null?[]:[above(B.at(-1),S.ph===1&&S.mv?"임시 자리":"최종 자리",{tone:"sun"})]),under(cells[FIN+1],"최종 자리",{tone:"mute"})]}; }},
    {n:"KASLR",k:"직접 해보기",h:"부팅할 때마다 자리를 바꿔요",legend:"후보 자리 8개는 설명을 위한 예시예요.",
     b:`<p>공격자는 커널 속 함수의 주소를 알면 노리기 쉬워요. <b>KASLR</b>은 커널을 켤 때마다 다른 자리에 놓아 그 주소를 모르게 해요.</p>`,
     c:S=>{ const at=slotOf(S), hit=at===0; return ctl(picks("KASLR","ka",KR.map(x=>x[0]),S.ka)+GAP+act("rb","다시 켜기"))+`<p>${KR[S.ka][1]} ${S.bt+1}번째 부팅은 <b>${at+1}번 자리</b>예요. ${hit?"공격자가 노린 1번 자리와 같아요. 들켰어요.":"공격자가 노린 1번 자리가 아니에요."}</p>`; },
     r:`주소가 어디서 새어 나가면 소용이 없어요. 알아내기 어렵게 만들 뿐, 완전히 막지는 못해요.`,
     hud:S=>[["부팅",(S.bt+1)+"번째",0],["커널 자리",(slotOf(S)+1)+"번",1]],
     scene:S=>{ const at=slotOf(S), cells=seq(SLOT,i=>part("bar","s"+i,-245+i*70,40,{w:58,d:70,h:14,m:i===0?"bad":"white"})), kn={...part("pack","kn",-245+at*70,40,{w:50,d:56,h:44,m:"sun"}),z:14}; return {B:[...cells,kn],L:[above(cells[0],"공격자가 노린 자리",{tone:"bad",dy:-60}),under(kn,at===0?"여기예요":"커널은 여기",{tone:"sun"})]}; }},
    {n:"뽑기",k:"직접 해보기",h:"후보가 많을수록 맞히기 어려워요",legend:SIM,
     b:`<p>공격자가 늘 1번 자리를 노려요. 부팅을 400번 해 보며 몇 번이나 맞히는지 세어 봐요. 후보가 많을수록 무작위 비트가 늘어요.</p>`,
     c:S=>{ const n=NS[S.sl]; return ctl(picks("후보 자리 수","sl",NS.map(String),S.sl)+GAP+playBtn("boot","부팅 해 보기",120))+`<p>${S.bn}번 켜 보니 <b>${S.hit}번</b> 맞혔어요. 기대하는 값은 ${(S.bn/n).toFixed(1)}번쯤이에요. 후보 ${n}개는 무작위 <b>${Math.log2(n)}비트</b>예요.</p>`; },
     r:`틀린 시도는 시스템이 멈추거나 다시 켜지게 만들 수 있어서 공격이 눈에 띄어요.`,
     hud:S=>[["부팅",S.bn+" / "+RUNS+"번",0],["맞힘",S.hit+"번",1]],
     scene:S=>{ const miss=S.bn-S.hit, p=part("person","atk",-290,0,{m:"bad"}), a=part("bar","hit",-60,0,{w:80,d:80,h:Math.max(4,S.hit*.5),m:"green",grow:1}), b=part("bar","miss",110,0,{w:80,d:80,h:Math.max(4,miss*.4),m:"steel",grow:1}); return {B:[p,a,b],L:[under(p,"공격자"),above(a,`맞힘 ${S.hit}`,{tone:"ok"}),above(b,`틀림 ${miss}`,{tone:"mute"})],V:[[0,0,170]]}; }},
    {n:"점프",k:"직접 해보기",h:"풀린 커널에 제어를 넘겨요",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>압축 푸는 코드의 마지막 일은 풀린 커널의 시작 주소로 <b>점프</b>하는 거예요. 뛰기 전에 커널이 알아야 할 정보도 챙겨 줘요.</p>`,
     c:S=>ctl(picks("단계","jp",JP.map(x=>x[0]),S.jp))+`<p>${JP[S.jp][1]}</p>`,
     r:`한 번 점프하면 돌아오지 않아요. 이 뒤로는 커널이 램 전체의 주인이에요.`,
     hud:S=>[["도는 코드",S.jp>=2?"커널":"압축 푸는 코드",1],["정보 챙김",S.jp>=1?"끝":"아직",0]],
     scene:S=>{ const code=part("bar","code",-200,70,{w:110,d:80,h:30,m:S.jp>=3?"off":"card"}), k=part("bar","kern",150,70,{w:150,d:80,h:46,m:S.jp>=3?"green":"sun"}), at=S.jp>=2?150:-200, ip=part("chip","ip",at,-70,{icon:"bolt",m:S.jp>=2?"green":"acc"}), B=[code,k,ip]; if(S.jp>=1) B.push(part("pack","bi",at+(S.jp>=2?-80:80),-70,{w:44,d:36,h:30,m:"violet"})); return {B,L:[under(code,"압축 푸는 코드"),under(k,"풀린 커널",{tone:"sun"}),above(ip,"지금 읽는 명령"),...(S.jp>=1?[under(B.at(-1),"부팅 정보",{tone:"mute"})]:[])],W:S.jp===2?[{...link(code,k),flow:go2(1.2,"green",3)}]:[]}; }}
  ];
  return {id:"decomp",title:"압축 풀고 제자리 찾기",sub:"압축된 커널을 풀 자리를 만들고, 제자리에 놓은 뒤 제어를 넘겨요.",legend:EX,key:"압축 bzImage KASLR 재배치 메모리 지도 커널 이미지",
    init:()=>({step:0,pos:5,ds:1,cr:35,mv:0,ph:0,ka:1,bt:0,sl:1,bn:0,hit:0,r:rng(77),jp:0}), enter:S=>{ S.bn=0; S.hit=0; S.r=rng(77); S.bt=0; },
    changed:(S,k)=>{ if(k==="sl"){ S.bn=0; S.hit=0; S.r=rng(77); } },
    acts:{rb:S=>{ S.bt++; }, rb2:S=>{ S.bn=0; S.hit=0; S.r=rng(77); },
      boot:S=>{ const n=NS[S.sl]; if(S.bn>=RUNS){ S.bn=0; S.hit=0; S.r=rng(77); } for(let i=0;i<STEP&&S.bn<RUNS;i++){ S.bn++; if(Math.floor(S.r()*n)===0) S.hit++; } if(S.bn>=RUNS) return false; }},
    goals:[["커널을 압축하는 까닭",0],["풀 자리 만들기",1],["압축률과 속도",2],["제자리에 놓기",3],["KASLR이 막는 것",4],["무작위 후보 자리",5],["커널에 제어 넘기기",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const STARTK=(()=>{
  const FL=[["준비","명령줄을 읽고 CPU와 메모리 장부를 준비해요."],["메모리","페이지 단위로 메모리를 나눠 줄 관리자를 켜요."],["스케줄러","일할 차례를 정해 줄 담당과 인터럽트 표를 준비해요."],["시계","시간을 재는 부품을 깨워요."],["콘솔","글자를 내보낼 통로를 열어요. 이제 로그가 보여요."],["일꾼","첫 일꾼 둘을 만들고, 0번은 놀면서 기다려요."],["부품","남은 부품(드라이버, 파일 시스템)을 차례로 깨워요."]];
  const MC=["acc","green","sun","violet","teal","bad","navy"];
  // 의존 관계 모형: 이름, 먼저 필요한 것(번호), 그림 자리, 이름표 위치
  const DG=[["메모리 장부",[],[-300,0],1],["페이지 할당",[0],[-190,-90],1],["조각 할당",[1],[-80,-90],0],["인터럽트 표",[0],[-190,90],0],["스케줄러",[2],[30,-90],1],["인터럽트 켜기",[3,4],[140,0],0],["첫 프로세스",[5],[250,0],1]];
  const SH=[5,2,6,0,4,3,1];
  const LOG=[["Command line: root=/dev/sda2 ro quiet","명령줄","부트로더가 넘긴 쪽지를 커널이 읽었어요. 초기화의 첫 일이에요.",0],["e820: [mem 0x0-0x9ffff] usable","메모리 지도","펌웨어가 알려 준 메모리 지도예요. 쓸 수 있는 구간이 적혀 있어요.",0],["Memory: 7900M/8000M available","메모리","메모리 관리자가 켜진 뒤 쓸 수 있는 양을 알려 줘요.",1],["clocksource: tsc","시계","시계 부품이 정해졌어요. 이름은 CPU마다 달라요.",3],["Console: colour VGA+ 80x25","콘솔","글자를 내보낼 통로가 열렸어요. 장치마다 글자가 달라요.",4],["Run /sbin/init as init process","1번 프로세스","초기화가 끝나고 1번 프로그램을 실행해요.",6]];
  const IC=[["기본 틀","기본",0],["PCI 틀","PCI",1],["파일 시스템","파일",1],["키보드","키보드",2],["마무리","마무리",2]], GR=["먼저","중간","나중"];
  const FAIL=[["메모리 장부 준비 실패",0,1,"로그를 낼 길이 아직 없어서 글자 하나 없이 멈춰 보일 수 있어요."],["콘솔 켜기 실패",4,0,"화면에 글자가 안 보이지만 커널은 계속 돌아요. 로그는 안쪽에 쌓여요."],["키보드 드라이버 실패",6,0,"경고 한 줄을 남기고 계속해요. 그 장치만 못 쓰게 돼요."],["루트 파일 시스템을 못 찾음",6,1,"더 진행할 수 없어서 커널 패닉으로 멈추고, 이유를 화면에 써요."]];
  const tower=(n,cur)=>seq(n,i=>({...part("bar","ly"+i,0,0,{w:150,d:100,h:26,m:i===cur?"sun":MC[i]}),z:i*28}));
  const ready=(S,i)=>DG[i][1].every(d=>S.dn.includes(d));
  const steps=[
    {n:"첫 C 코드",k:"개념",h:"어셈블리에서 C로 넘어가요",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>부트 코드는 어셈블리어로 스택과 페이지 표 같은 기본 준비만 하고, 곧 <b>C 코드</b>의 <code>start_kernel</code> 함수를 불러요. 여기서부터 진짜 초기화예요.</p>`,
     r:`함수 이름과 하는 일은 버전마다 조금씩 달라요. 큰 흐름만 기억하면 돼요.`,
     hud:()=>[["도는 코드","어셈블리 → C",1]],
     scene:()=>{ const a=part("chip","asm",-250,0,{icon:"gear",m:"acc"}), s=part("pack","stk",-90,-100,{w:50,d:40,h:34,m:"card"}), t=part("pack","tbl",-90,100,{w:50,d:40,h:34,m:"card"}), m=part("monitor","c",170,0,{w:160,d:70,h:130,icon:"play"}); return {B:[a,s,t,m],L:[under(a,"어셈블리 준비",{tone:"mute"}),above(s,"스택"),under(t,"페이지 표"),above(m,"start_kernel()",{tone:"sun"})],W:[{...link(a,s,{at:-170}),flow:go2(1.4)},{...link(a,t,{at:-170}),flow:go2(1.4)},{...link(s,m,{at:30}),flow:go2(1.4,"green")},{...link(t,m,{at:30}),flow:go2(1.4,"green")}]}; }},
    {n:"큰 흐름",k:"직접 해보기",h:"초기화는 차곡차곡 쌓여요",legend:"단계는 설명을 위해 줄인 모형이에요.",
     b:`<p>초기화는 한 층씩 쌓는 일과 같아요. 단계를 눌러 어떤 층이 쌓이는지 따라가 봐요.</p>`,
     c:S=>ctl(picks("단계","fs",FL.map(x=>x[0]),S.fs))+`<p><b>${S.fs+1}층 ${FL[S.fs][0]}</b>: ${FL[S.fs][1]}</p>`,
     r:`실제 start_kernel은 훨씬 많은 단계를 지나요. 순서도 버전마다 달라요.`,
     hud:S=>[["쌓은 층",(S.fs+1)+" / 7",1],["지금",FL[S.fs][0],0]],
     scene:S=>{ const B=tower(S.fs+1,S.fs); return {B,L:[{id:"nw",x:75,y:0,z:S.fs*28+13,dy:0,text:FL[S.fs][0],tone:"sun"},above(B[S.fs],"start_kernel",{tone:"mute",dy:-52})]}; }},
    {n:"의존 순서",k:"직접 해보기",h:"앞 단계가 뒤 단계의 재료예요",legend:"의존 관계는 설명을 위해 단순하게 줄인 모형이에요.",
     b:`<p>뒤 단계는 앞 단계가 만든 것을 써요. 노란 칸은 지금 할 수 있는 일이에요. 눌러서 모두 끝내 봐요.</p>`,
     c:S=>{ const left=SH.filter(i=>!S.dn.includes(i)), e=S.er; return ctl(`<div class="lb">남은 일</div><div class="picks">${left.map(i=>`<button type="button" data-set="dp" data-val="${i}">${DG[i][0]}</button>`).join("")}</div>`+act("clr","처음부터",1))+`<p>${S.dn.length===7?"<b>모두 끝났어요!</b>":e>=0?`먼저 끝낼 일: <b>${DG[e][1].filter(d=>!S.dn.includes(d)).map(d=>DG[d][0]).join(", ")}</b>`:`${S.dn.length} / 7개를 끝냈어요.`}</p>`; },
     r:`앞 단계가 안 끝났는데 시작하면 없는 것을 쓰려다 커널이 망가져요.`,
     hud:S=>[["끝낸 일",S.dn.length+" / 7",1],["할 수 있는 일",DG.filter((_,i)=>!S.dn.includes(i)&&ready(S,i)).length+"개",0]],
     scene:S=>{ const N=DG.map((d,i)=>part("pack","dg"+i,d[2][0],d[2][1],{w:56,d:42,h:30,m:S.dn.includes(i)?"green":ready(S,i)?"sun":"off"})), W=[]; DG.forEach((d,i)=>d[1].forEach(p=>W.push({...link(N[p],N[i],{turn:"x"}),tone:S.dn.includes(p)?"sun":"road",flow:S.dn.includes(p)&&S.dn.includes(i)?go2(1.6,"green",1):null}))); return {B:N,L:N.map((b,i)=>(DG[i][3]?above:under)(b,DG[i][0],{tone:S.dn.includes(i)?"ok":"mute"})),W}; }},
    {n:"부팅 로그",k:"직접 해보기",h:"단계마다 글자를 남겨요",legend:"로그 글자는 설명을 위한 예시예요. 실제 글자는 다를 수 있어요.",
     b:`<p>커널은 단계마다 짧은 글자를 남겨요. 이게 <b>부팅 로그</b>예요. 줄을 눌러서 어느 단계의 글자인지 읽어 봐요.</p>`,
     c:S=>{ const l=LOG[S.lg]; return ctl(picks("로그 한 줄","lg",LOG.map(x=>x[1]),S.lg))+`<p><code>${l[0]}</code></p><p>${l[2]} 이 글자는 ‘<b>${FL[l[3]][0]}</b>’ 단계에서 나와요.</p>`; },
     r:`dmesg 명령으로 이 로그를 다시 볼 수 있어요. 셸 명령은 터미널 앱에서 배워요.`,
     hud:S=>[["고른 줄",LOG[S.lg][1],1],["단계",FL[LOG[S.lg][3]][0],0]],
     scene:S=>{ const m=part("monitor","mo",0,-110,{w:170,d:70,h:130,icon:"doc"}), D=LOG.map((l,i)=>part("doc","lg"+i,-250+i*100,90,{w:50,d:20,h:i===S.lg?86:56,m:i===S.lg?"sun":"white"})); return {B:[m,...D],L:[above(m,"부팅 로그"),...D.map((d,i)=>(i%2?under:above)(d,LOG[i][1],{tone:i===S.lg?"sun":"mute"}))]}; }},
    {n:"initcall",k:"직접 해보기",h:"부품을 묶음별로 깨워요",legend:"묶음 이름은 설명을 위해 단순하게 줄였어요.",
     b:`<p>부품은 <b>initcall</b> 묶음 차례로 깨어나요. 기본 틀이 먼저, 장치 드라이버는 나중이에요. 부품을 알맞은 묶음에 넣어 봐요.</p>`,
     c:S=>{ const n=S.as.filter(v=>v>=0).length, good=S.as.filter((v,i)=>v===IC[i][2]).length, cu=S.as[S.ic]; return ctl(picks("부품","ic",IC.map(x=>x[0]),S.ic)+picks("어느 묶음?","gp",GR,cu))+`<p>${cu<0?"묶음을 골라 보세요.":cu===IC[S.ic][2]?`<b>맞아요.</b> ${["다들 기대는 기본이라 먼저예요.","다른 부품이 올라설 줄기라 중간이에요.","그 위에서 일하는 장치라 나중이에요."][cu]}`:"<b>아니에요.</b> 기대는 것일수록 먼저 깨워요."} (맞은 것 ${good} / ${n})</p>`; },
     r:`실제 initcall은 core, subsys, fs, device, late처럼 더 잘게 나뉘어요.`,
     hud:S=>[["놓은 부품",S.as.filter(v=>v>=0).length+" / 5",1],["맞은 부품",S.as.filter((v,i)=>v===IC[i][2]).length+"개",0]],
     scene:S=>{ const pads=GR.map((g,i)=>part("pad","pd"+i,-200+i*200,-30,{w:170,d:150,h:8})), cnt=[0,0,0], B=IC.map((c,i)=>{ const g=S.as[i], x=g>=0?-200+g*200:-200+i*100, y=g>=0?-80+(cnt[g]++)*50:140; return {...part("pack","ic"+i,x,y,{w:54,d:40,h:30,text:c[1],fs:14,m:g<0?(i===S.ic?"sun":"card"):g===c[2]?"green":"bad"}),z:g>=0?8:0}; }); return {B:[...pads,...B],L:[...GR.map((g,i)=>({id:"pl"+i,x:-200+i*200,y:-120,z:8,dy:-20,text:g,tone:"sun"})),...(S.as[S.ic]<0?[above(B[S.ic],IC[S.ic][0],{tone:"sun"})]:[])]}; }},
    {n:"실패하면",k:"직접 해보기",h:"어디서 실패하느냐에 따라 달라요",legend:"결과는 설명을 위한 모의실험이에요.",
     b:`<p>초기화 중에 실패하면 어떻게 될까요? 실패하는 곳을 고르고 부팅해 봐요. 로그를 낼 길이 열리기 전인지가 중요해요.</p>`,
     c:S=>{ const f=FAIL[S.fl], at=S.sg; return ctl(picks("실패하는 곳","fl",FAIL.map(x=>x[0]),S.fl)+GAP+playBtn("go","부팅하기",600))+`<p>${!at?"부팅하기를 눌러 보세요.":at<=f[1]?`${at}단계 ‘${FL[at-1][0]}’까지 잘 왔어요.`:f[3]}</p>`; },
     r:`그래서 아주 이른 단계의 글자를 내보내는 early printk 같은 도구가 따로 있어요.`,
     hud:S=>{ const f=FAIL[S.fl], over=S.sg>f[1]; return [["진행",Math.min(S.sg,7)+" / 7",1],["상태",!over?"진행 중":f[2]?"멈춤":"계속",0]]; },
     scene:S=>{ const f=FAIL[S.fl], at=S.sg, over=at>f[1], bel=part("belt","bl",-60,0,{w:360}), P7=seq(7,i=>({...part("pack","st"+i,-195+i*50,0,{w:34,d:42,h:26,text:String(i+1),fs:15,m:over&&i===f[1]?(f[2]?"bad":"sun"):i<at&&!(f[2]&&over&&i>f[1])?"green":"card"}),z:34})), m=part("monitor","mn",250,0,{w:120,d:60,h:100,st:over&&f[2]?"bad":"ok",text:!over?"":f[2]?"멈춤":"계속",fs:22}); return {B:[bel,...P7,m],L:[under(bel,"초기화 일곱 단계"),...(at>0?[above(P7[Math.min(at,7)-1],FL[Math.min(at,7)-1][0],{tone:over&&Math.min(at,7)-1===f[1]?(f[2]?"bad":"sun"):"mute"})]:[]),under(m,"화면",{tone:"mute"})]}; }},
    {n:"끝난 뒤",k:"개념",h:"초기화가 끝나면 도구가 남아요",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>초기화가 끝나면 커널은 <b>메모리, 스케줄러, 인터럽트, 시계, 로그</b>라는 기본 도구를 갖춰요. 이 도구로 첫 프로세스를 만들 차례예요.</p>`,
     r:`다음 레슨에서 첫 프로세스가 어떻게 태어나는지 따라가요.`,
     hud:()=>[["갖춘 도구","5가지",1],["다음 일","첫 프로세스",0]],
     scene:()=>{ const A=[part("db","t0",-260,0,{w:62,d:62,h:60,m:"violet"}),part("chip","t1",-130,0,{icon:"gear",m:"acc",w:68,d:68}),part("hub","t2",0,0,{icon:"bell",w:76,d:68,h:34,m:"sun"}),part("clock","t3",130,0,{w:62,d:62,h:70,t:.3}),part("monitor","t4",260,0,{w:100,d:50,h:90,icon:"doc"})], N=["메모리","스케줄러","인터럽트","시계","로그"]; return {B:A,L:A.map((b,i)=>under(b,N[i],{tone:"sun"}))}; }}
  ];
  return {id:"startk",title:"start_kernel 초기화 흐름",sub:"커널의 C 코드가 처음 도는 곳에서, 기본 도구를 차례로 갖춰 가요.",legend:EX,key:"start_kernel 초기화 initcall 부팅 로그 dmesg 커널 패닉",
    init:()=>({step:0,fs:0,dn:[],er:-1,dp:0,lg:0,ic:0,as:[-1,-1,-1,-1,-1],gp:0,fl:0,sg:0}), enter:S=>{ S.dn=[]; S.er=-1; S.as=[-1,-1,-1,-1,-1]; S.sg=0; },
    changed:(S,k)=>{ if(k==="dp"){ if(!S.dn.includes(S.dp)){ if(ready(S,S.dp)){ S.dn.push(S.dp); S.er=-1; } else S.er=S.dp; } } if(k==="gp") S.as[S.ic]=S.gp; if(k==="fl") S.sg=0; },
    acts:{clr:S=>{ S.dn=[]; S.er=-1; }, rb3:S=>{ S.sg=0; },
      go:S=>{ const f=FAIL[S.fl]; if(S.sg>=7||(f[2]&&S.sg>f[1])) S.sg=0; S.sg++; if(S.sg>=7||(f[2]&&S.sg>f[1])) return false; }},
    goals:[["커널 C 코드의 시작",0],["초기화의 큰 흐름",1],["앞 단계가 재료",2],["부팅 로그 읽기",3],["부품 깨우는 순서",4],["실패하면 멈추는 곳",5],["초기화 끝에 남는 것",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const PID1=(()=>{
  const CL=[["kthreadd",0],["ksoftirqd",0],["kworker",0],["systemd",1],["bash",1],["sshd",1]], CN=["커널 스레드","사용자 프로세스"];
  const CAND=["init= 글자","/sbin/init","/bin/sh"];
  const IN=[["init 있음",[0,1,1],"/sbin/init을 실행해요. 서비스 관리자 같은 프로그램이 1번이 돼요."],["sh만 있음",[0,0,1],"init이 없어서 마지막 후보 /bin/sh를 실행해요. 셸이 1번이 돼요."],["아무것도 없음",[0,0,0],"실행할 프로그램이 없어요. 커널이 패닉으로 멈춰요."],["init= 넘김",[1,1,1],"명령줄의 init= 글자가 가장 먼저예요. 그 프로그램이 1번이 돼요."]];
  const win=S=>IN[S.fs][1].indexOf(1);
  const SW=["램디스크 루트","/init 실행","디스크 찾기","디스크 붙이기","갈아타기"], SWT=["커널이 램디스크를 루트(/)로 써요. 진짜 디스크는 아직 안 열렸어요.","램디스크 안의 /init이 1번 프로세스로 돌아요. 필요한 도구가 여기 있어요.","램디스크 안의 도구가 드라이버를 불러 진짜 디스크를 찾아요.","진짜 디스크를 임시 폴더에 붙여요. 루트는 아직 램디스크예요.","루트를 진짜 디스크로 갈아 끼우고 진짜 /sbin/init을 실행해요. 램디스크는 비워져요."];
  const KT=[["일반 프로그램","그 프로그램만 끝나요. 1번이 뒷정리를 하고 나머지는 그대로예요."],["서비스 하나","1번(서비스 관리자)이 설정대로 서비스를 다시 켜 줘요."],["1번 자신","1번이 없으면 고아를 거둘 곳이 없어요. 커널이 ‘Attempted to kill init!’ 패닉으로 멈춰요."]];
  const ND=[["init",1],["셸",100],["에디터",101],["컴파일러",102],["서버",200],["작업자",201]], PAR0=[-1,0,1,1,0,4];
  const kids=(S,i)=>[1,2,3,4,5].filter(j=>S.al[j]&&S.pa[j]===i);
  const lay=S=>{ const P={}; let leaf=0; const go=(i,dep)=>{ const k=kids(S,i); if(!k.length){ P[i]=[dep,leaf++]; return; } k.forEach(j=>go(j,dep+1)); P[i]=[dep,k.reduce((a,j)=>a+P[j][1],0)/k.length]; }; go(0,0); const mid=(leaf-1)/2; for(const i in P) P[i]=[-230+P[i][0]*190,(P[i][1]-mid)*105]; return P; };
  const PH=[["펌웨어",3,"steel"],["부트로더",1,"card"],["커널",1.5,"acc"],["서비스",4,"green"],["내 프로그램",6,"violet"]], DEF=[["1번 프로그램을 실행할 때",3],["로그인 화면이 뜰 때",4],["내 프로그램이 모두 뜰 때",5]];
  const cutT=S=>PH.slice(0,DEF[S.df][1]).reduce((a,p)=>a+p[1],0);
  const steps=[
    {n:"첫 일꾼",k:"개념",h:"커널 안에서 처음 태어나는 셋",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>커널 안에서 처음 태어나는 일꾼은 셋이에요. 0번은 할 일이 없을 때 쉬며 기다리는 <b>idle</b>, 1번은 곧 첫 사용자 프로그램이 될 일꾼이에요.</p><p>2번 <b>kthreadd</b>는 커널 일꾼을 낳아요.</p>`,
     r:`프로세스가 무엇인지는 운영체제(os) 앱에서 배워요. 번호는 만들어진 차례대로 붙어요.`,
     hud:()=>[["0번","idle",0],["1번","곧 첫 프로그램",1],["2번","kthreadd",0]],
     scene:()=>{ const k=part("chip","kn",0,-130,{icon:"gear",m:"sun"}), P=[part("person","p0",-200,60,{m:"steel"}),part("person","p1",0,60,{m:"acc"}),part("person","p2",200,60,{m:"violet"})]; return {B:[k,...P],L:[above(k,"커널",{tone:"sun"}),under(P[0],"0번 idle"),under(P[1],"1번",{tone:"sun"}),under(P[2],"2번 kthreadd")],W:P.map((p,i)=>({...link(k,p,{turn:"y"}),flow:go2(1.4+i*.3,"sun",1)}))}; }},
    {n:"분류",k:"직접 해보기",h:"커널 스레드와 사용자 프로세스",legend:"프로세스 이름은 예시예요. 시스템마다 달라요.",
     b:`<p>커널 안에서만 도는 일꾼이 <b>커널 스레드</b>예요. <code>ps</code>에서는 이름이 [대괄호]로 보여요. 이름을 눌러 알맞은 쪽에 넣어 봐요.</p>`,
     c:S=>{ const n=S.cs.filter(v=>v>=0).length, good=S.cs.filter((v,i)=>v===CL[i][1]).length, cu=S.cs[S.ci]; return ctl(picks("이름","ci",CL.map(x=>x[0]),S.ci)+picks("어느 쪽?","cg",CN,cu))+`<p>${cu<0?"어느 쪽인지 골라 보세요.":cu===CL[S.ci][1]?`<b>맞아요.</b> ${CL[S.ci][1]?"디스크의 프로그램 파일에서 시작한 사용자 프로세스예요.":"커널이 직접 만들어 커널 안에서만 도는 스레드예요."}`:"<b>아니에요.</b> 이름이 [대괄호]로 보이면 커널 스레드예요."} (${n} / 6 놓음, 맞은 것 ${good}개)</p>`; },
     r:`kworker와 ksoftirqd는 3장에서 다시 만나요. 둘 다 커널이 만든 일꾼이에요.`,
     hud:S=>[["놓은 이름",S.cs.filter(v=>v>=0).length+" / 6",1],["맞은 이름",S.cs.filter((v,i)=>v===CL[i][1]).length+"개",0]],
     scene:S=>{ const pads=[part("pad","pk",-170,-20,{w:250,d:170,h:8}),part("pad","pu",170,-20,{w:250,d:170,h:8})], cnt=[0,0], B=CL.map((c,i)=>{ const g=S.cs[i], x=g>=0?-170+g*340:-250+i*100, y=g>=0?-80+(cnt[g]++)*50:150; return {...part("pack","cl"+i,x,y,{w:86,d:44,h:30,text:c[0],fs:13,m:g<0?(i===S.ci?"sun":"card"):g===c[1]?"green":"bad"}),z:g>=0?8:0}; }); return {B:[...pads,...B],L:[{id:"lk",x:-170,y:-100,z:8,dy:-22,text:"커널 쪽",tone:"sun"},{id:"lu",x:170,y:-100,z:8,dy:-22,text:"사용자 쪽",tone:"sun"},...(S.cs[S.ci]<0?[above(B[S.ci],CL[S.ci][0],{tone:"sun"})]:[])]}; }},
    {n:"1번",k:"직접 해보기",h:"첫 사용자 프로그램은 왜 1번일까요?",legend:"램디스크가 없는 간단한 경우를 그렸어요.",
     b:`<p>커널이 만든 1번 일꾼은 마지막에 디스크에서 프로그램을 골라 실행해요. 그래서 첫 사용자 프로그램 번호가 <b>1번</b>이에요. 후보는 정해진 순서로 찾아요.</p>`,
     c:S=>ctl(picks("디스크 상태","fs",IN.map(x=>x[0]),S.fs))+`<p>${IN[S.fs][2]}</p>`,
     r:`실제로는 램디스크 안의 /init을 먼저 찾아요. 그 이야기는 다음 단계에서 이어져요.`,
     hud:S=>[["1번",win(S)<0?"없음":CAND[win(S)],1],["결과",win(S)<0?"패닉":"정상",0]],
     scene:S=>{ const w=win(S), ex=IN[S.fs][1], k=part("chip","kn",-280,0,{icon:"gear",m:"sun"}), D=CAND.map((c,i)=>part("doc","cd"+i,-20,(i-1)*115,{w:54,d:22,h:62,m:!ex[i]?"off":i===w?"sun":"white"})), r=w<0?part("server","p1",230,0,{w:60,d:50,h:84,st:"bad"}):part("person","p1",230,0,{m:"acc",h:64}); return {B:[k,...D,r],L:[under(k,"1번 일꾼"),...D.map((d,i)=>above(d,CAND[i],{tone:i===w?"sun":"mute"})),under(r,w<0?"패닉":"1번",{tone:w<0?"bad":"sun"})],W:[...D.map((d,i)=>link(k,d,{at:-150,tone:i===w?"sun":"road"})),...(w>=0?[{...link(D[w],r,{at:130}),flow:go2(1.3,"green")}]:[])]}; }},
    {n:"갈아타기",k:"직접 해보기",h:"램디스크에서 진짜 디스크로",legend:"그림은 설명을 위한 모형이에요.",
     b:`<p>부팅 초반엔 <b>램디스크</b>가 루트(/)예요. 진짜 디스크를 찾으면 루트를 <b>갈아 끼워요</b>. 단계를 눌러 따라가 봐요.</p>`,
     c:S=>ctl(picks("단계","sw",SW,S.sw))+`<p><b>${S.sw+1}단계</b>: ${SWT[S.sw]}</p>`,
     r:`이 일을 switch_root나 pivot_root라는 명령이 해요. 1번 프로세스는 번호가 그대로예요.`,
     hud:S=>[["루트(/)",S.sw>=4?"진짜 디스크":"램디스크",1],["1번",S.sw>=4?"진짜 init":S.sw>=1?"램디스크 init":"아직",0]],
     scene:S=>{ const ram=part("pack","rm",-200,0,{w:100,d:80,h:46,m:S.sw>=4?"off":"violet"}), d=part("kernel1Disk","dk",190,0,{st:S.sw>=2?"ok":"off"}), key=part("chip","root",S.sw>=4?190:-200,-110,{icon:"key",m:"sun",w:64,d:64}), B=[ram,d,key]; if(S.sw>=1) B.push(part("person","p1",S.sw>=4?290:-200,S.sw>=4?150:110,{m:"acc"})); return {B,L:[under(ram,"램디스크"),under(d,"진짜 디스크"),above(key,"루트(/)",{tone:"sun"}),...(S.sw>=1?[under(B.at(-1),"1번",{tone:"mute"})]:[])],W:[...(S.sw===2||S.sw===3?[{...link(ram,d),flow:go2(1.4,S.sw===3?"green":"sun")}]:[]),...(S.sw===4?[{...link(ram,d),tone:"cut"}]:[])]}; }},
    {n:"1번이 죽으면",k:"직접 해보기",h:"1번이 없으면 시스템이 멈춰요",legend:"결과는 설명을 위한 모의실험이에요.",
     b:`<p>1번은 모든 프로그램의 맨 위 부모예요. 누가 끝나면 어떻게 되는지 골라 봐요.</p>`,
     c:S=>ctl(picks("끝나는 쪽","kt",KT.map(x=>x[0]),S.kt))+`<p>${KT[S.kt][1]}</p>`,
     r:`그래서 1번 프로그램은 아주 단단하게 만들어요. 서비스 하나가 죽어도 1번은 살아야 해요.`,
     hud:S=>[["남은 프로세스",S.kt===2?"0개":"4개",1],["시스템",S.kt===2?"멈춤":"정상",0]],
     scene:S=>{ const dead=S.kt===2, root=part("person","p1",-170,0,{m:dead?"off":"acc",h:64}), C=[0,1,2].map(i=>part("person","c"+i,40,(i-1)*110,{m:dead||(i===0&&S.kt===0)?"off":i===1&&S.kt===1?"green":"violet"})), m=part("monitor","mn",250,0,{w:120,d:60,h:100,st:dead?"bad":"ok",text:dead?"패닉":"정상",fs:22}); const nm=["프로그램","서비스","프로그램"]; return {B:[root,...C,m],L:[under(root,"1번",{tone:dead?"bad":"sun"}),...C.map((c,i)=>(i%2?under:above)(c,i===0&&S.kt===0?"끝남":i===1&&S.kt===1?"다시 켜짐":nm[i],{tone:i===0&&S.kt===0?"bad":i===1&&S.kt===1?"ok":"mute"}))],W:C.map((c,i)=>({...link(root,c,{at:-60}),tone:dead||(i===0&&S.kt===0)?"cut":"road"}))}; }},
    {n:"고아",k:"직접 해보기",h:"부모가 끝나면 1번이 맡아요",legend:"프로세스 번호는 설명을 위한 예시예요.",
     b:`<p>부모가 먼저 끝나면 자식은 <b>고아</b>가 돼요. 1번이 새 부모가 돼서 거둬요. 하나를 골라 끝내 봐요.</p>`,
     c:S=>{ const n=S.sel+1, nm=ND[n][0]; return ctl(picks("끝낼 프로세스","sel",[1,2,3,4,5].map(i=>ND[i][0]),S.sel)+GAP+act("kill","끝내기")+act("rs","처음부터",1))+`<p>${S.msg||"하나 고르고 ‘끝내기’를 눌러 봐요."}</p>`; },
     r:`일부 시스템은 1번 대신 가까운 ‘대리 부모’(subreaper)가 고아를 맡기도 해요.`,
     hud:S=>[["살아 있는 프로세스",S.al.filter(Boolean).length+"개",1],["1번의 자식",kids(S,0).length+"개",0]],
     scene:S=>{ const P=lay(S), live=S.al.map((a,i)=>a?i:-1).filter(i=>i>=0), B=live.map(i=>part("person","pr"+i,P[i][0],P[i][1],{m:i===0?"acc":S.ad.includes(i)?"sun":"violet"})), at=Object.fromEntries(live.map((i,k)=>[i,B[k]])), W=[]; live.forEach(i=>{ if(i&&S.pa[i]>=0&&at[S.pa[i]]) W.push({...link(at[S.pa[i]],at[i],{at:P[S.pa[i]][0]+95}),tone:S.ad.includes(i)?"sun":"road"}); }); return {B,L:live.map((i,k)=>(k%2?under:above)(B[k],`${ND[i][1]} ${ND[i][0]}`,{tone:S.ad.includes(i)?"sun":"mute"})),W}; }},
    {n:"부팅 끝",k:"직접 해보기",h:"‘부팅이 끝났다’는 언제일까요?",legend:"시간은 설명을 위한 예시예요.",
     b:`<p>커널은 “부팅 끝!”이라고 외치지 않아요. 어디까지를 부팅으로 볼지는 <b>우리가 정하기 나름</b>이에요. 기준을 바꿔 보세요.</p>`,
     c:S=>ctl(picks("끝났다고 보는 때","df",DEF.map(x=>x[0]),S.df))+`<p>전원을 켠 뒤 <b>${cutT(S)}초</b>예요. 커널이 일한 시간은 ${PH[2][1]}초뿐이에요.</p>`,
     r:`부팅 시간을 줄이려면 어느 구간이 긴지부터 봐요. 보통은 사용자 공간 서비스가 가장 길어요.`,
     hud:S=>[["부팅 끝",cutT(S)+"초",1],["커널이 쓴 시간",PH[2][1]+"초",0]],
     scene:S=>{ let t=0; const px=34, x0=-263, cut=cutT(S), B=PH.map((p,i)=>{ const c=x0+(t+p[1]/2)*px; t+=p[1]; return part("bar","ph"+i,c,0,{w:p[1]*px-3,d:70,h:30,m:t<=cut+1e-9?p[2]:"off"}); }), mk=part("pack","cut",x0+cut*px,110,{w:30,d:30,h:44,m:"sun"}); return {B:[...B,mk],L:[...B.map((b,i)=>(i===1||i===3?under:above)(b,PH[i][0],{tone:"mute"})),under(mk,`${cut}초`,{tone:"sun",dy:40})]}; }}
  ];
  return {id:"pid1",title:"첫 프로세스 만들기",sub:"커널이 첫 일꾼을 만들고, 1번 프로그램이 시스템을 이어받아요.",legend:EX,key:"PID 1 init kthreadd idle 램디스크 switch_root 고아 프로세스",
    init:()=>({step:0,ci:0,cg:0,cs:[-1,-1,-1,-1,-1,-1],fs:0,sw:0,kt:0,sel:0,al:[1,1,1,1,1,1],pa:[...PAR0],ad:[],msg:"",df:1}),
    enter:S=>{ S.cs=[-1,-1,-1,-1,-1,-1]; S.al=[1,1,1,1,1,1]; S.pa=[...PAR0]; S.ad=[]; S.msg=""; },
    changed:(S,k)=>{ if(k==="cg") S.cs[S.ci]=S.cg; },
    acts:{rs:S=>{ S.al=[1,1,1,1,1,1]; S.pa=[...PAR0]; S.ad=[]; S.msg=""; },
      kill:S=>{ const n=S.sel+1; if(!S.al[n]){ S.msg=`‘${ND[n][0]}’은 이미 끝났어요.`; return; } const k=kids(S,n); S.al[n]=0; k.forEach(j=>{ S.pa[j]=0; if(!S.ad.includes(j)) S.ad.push(j); }); S.msg=k.length?`${ND[n][0]} 끝. 자식 ${k.map(j=>ND[j][0]).join(", ")}은 고아라서 <b>1번이 새 부모</b>예요.`:`${ND[n][0]} 끝. 자식이 없어 고아는 없어요.`; }},
    goals:[["커널 안의 첫 일꾼들",0],["커널 스레드와 사용자 프로세스",1],["1번이 된 까닭",2],["램디스크에서 갈아타기",3],["1번이 죽으면",4],["고아를 거두기",5],["부팅이 끝났다는 것",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();
