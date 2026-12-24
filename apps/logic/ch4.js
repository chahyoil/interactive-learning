"use strict";
/* ═════════ 4장 CPU 만들기 ═════════
   cpu 레슨에 두 단계를 잇고, 명령어·건너뛰기·장치·파이프라인·더 빠른 CPU 레슨을 더해요.
   계산은 모두 nand()를 이어 붙인 회로 함수로 해요. keep.js 안의 함수는 밖에서 부를 수 없어서 다시 적었어요. */

/* ───────── 새 부품 ───────── */
// 점 화면: px는 줄마다 8비트 값(맨 왼쪽 점이 큰 자리), rows는 쓸 수 있는 줄 수, row는 강조할 줄
ART.logic4Screen=(w,d,h,o)=>{ const px=o.px||[], R=o.rows??8, Y=d*.55, X0=w*.07, Z0=h*.21, W=w*.86, H=h*.72, cw=W/8, ch=H/8;
  let s=cube(w*.3,d*.25,0,w*.4,d*.6,5,MAT.steel)+cube(w*.45,d*.45,5,w*.1,6,h*.14,MAT.steel)+cube(0,d*.4,h*.16,w,d*.15,h*.84,MAT.navy)+onF(X0-3,Z0-3,W+6,H+6,Y,"#0d1528");
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const lit=r<R&&(px[r]>>(7-c)&1); s+=onF(X0+c*cw+cw*.14,Z0+(7-r)*ch+ch*.14,cw*.72,ch*.72,Y,r>=R?"#141a27":lit?"#ffd75e":o.row===r?"#53669a":"#27344f"); }
  return s; };
// 누름 단추: on이면 눌려서 노랗게
ART.logic4Button=(w,d,h,o)=>{ const r=Math.min(w,d)*.3, b=h*.42; return cube(0,0,0,w,d,b,MAT.navy)+onT(w*.08,d*.08,w*.84,d*.84,b,"rgba(255,255,255,.1)")+cyl(w/2,d/2,b,r*1.25,4,MAT.steel)+cyl(w/2,d/2,b+4,r,o.on?h*.1:h*.4,o.on?MAT.sun:MAT.bad); };
// 세탁기와 건조기: kind "dry"면 건조기, on이면 돌아가요
ART.logic4Washer=(w,d,h,o)=>{ const r=Math.min(w,h)*.3, q=P(w/2,d,h*.42), M=PLANE.F.map(v=>v.toFixed(4)).join(" "), f=o.kind==="dry"?"#f2bd55":"#7fb8e8", k=v=>v.toFixed(1);
  return cube(0,0,0,w,d,h,MAT.white)+onF(w*.06,h*.8,w*.88,h*.14,d,"#cbd5e1")+onF(w*.66,h*.83,w*.18,h*.08,d,o.on?"#5fe08a":"#8c949f")+`<g transform="matrix(${M} ${k(q[0])} ${k(q[1])})"><circle class="n" r="${k(r+5)}" style="fill:#93a3b6"/><circle class="n" r="${k(r)}" style="fill:${o.on?f:"#35445f"}"/>${o.on?`<path class="i" d="M${k(-r*.6)} ${k(r*.2)}q${k(r*.3)} ${k(-r*.35)} ${k(r*.6)} 0t${k(r*.6)} 0" style="fill:none;stroke:rgba(255,255,255,.75);stroke-width:2.500"/>`:""}</g>`; };
SIZE.logic4Screen=[150,50,150]; SIZE.logic4Button=[76,76,52]; SIZE.logic4Washer=[88,78,100];

const [ISA,JUMP,DEVICE,PIPELINE,FASTER]=(()=>{
/* ───────── NAND로 만든 회로 ───────── */
const nand=(a,b)=>a&b?0:1, not=a=>nand(a,a), and=(a,b)=>not(nand(a,b)), or=(a,b)=>nand(not(a),not(b));
const xor=(a,b)=>{ const n=nand(a,b); return nand(nand(a,n),nand(n,b)); };
const mux=(a,b,s)=>nand(nand(a,not(s)),nand(s,b));
const fullAdd=(a,b,c)=>{ const s1=xor(a,b); return [xor(s1,c),or(and(s1,c),and(a,b))]; };
function addBits(a,b,n,cin=0){ let out=0, c=cin; for(let i=0;i<n;i++){ const [s,co]=fullAdd(a>>i&1,b>>i&1,c); out|=s<<i; c=co; } return {out,c}; }
const invBits=(b,n)=>{ let o=0; for(let i=0;i<n;i++) o|=not(b>>i&1)<<i; return o; };
const subBits=(a,b,n)=>addBits(a,invBits(b,n),n,1);
const muxN=(a,b,s,n)=>{ let o=0; for(let i=0;i<n;i++) o|=mux(a>>i&1,b>>i&1,s)<<i; return o; };
const isZero=(v,n)=>{ let o=0; for(let i=0;i<n;i++) o=or(o,v>>i&1); return not(o); };
const bin=(n,w)=>n.toString(2).padStart(w,"0"), sgn=v=>v>127?v-256:v;
const jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a;
const lastJ=(t,a,b)=>{ const c=String(t).at(-1); if(/[0-9]/.test(c)) return jo(c,a,b); const k=c.charCodeAt(0)-0xAC00; return k>=0&&k<11172&&k%28===0?b:a; };
const lit=W=>W.sort((a,b)=>(a.tone==="sun")-(b.tone==="sun"));
const wire=(on,...p)=>({p:p.map(([x,y])=>[x,y,2]),tone:on?"sun":"solid",...(on?{arrow:1}:{})});
const bitInit=(key,v,n=8)=>Object.fromEntries(seq(n,i=>[key+i,v>>i&1]));
const bitSync=(S,k,key,n=8)=>{ if(k.length===key.length+1&&k.startsWith(key)&&/\d/.test(k.at(-1))) S[key]=seq(n,i=>S[key+i]<<i).reduce((x,y)=>x|y,0); };
const bitBtns=(label,key,v,n=8)=>`<div class="lb">${label}</div><div class="picks" style="gap:4px">${seq(n,j=>{ const i=n-1-j, b=v>>i&1; return `<button type="button" style="padding:4px 8px" data-set="${key}${i}" data-val="${b?0:1}" aria-pressed="${!!b}">${b}</button>`; }).join("")}</div>`;
const lamp=(id,t,x,y,v,fs=14)=>({id,x:x-26,y:y-26,z:0,w:52,d:52,h:22,...CYL,face:t,fs,top:String(v),ts:18,tone:v?"sun":"dark"});

/* ───────── 작은 CPU ─────────
   명령은 8칸: 앞 네 칸이 연산 번호, 뒤 네 칸이 칸 번호(또는 줄 번호, 숫자). A 하나로 계산해요. */
const OP=["멈춤","불러오기","더하기","빼기","저장","이동","0이면","음수면","숫자넣기","돌아가기"];
const ins=([o,a])=>o===0?"멈춤":o===9?"돌아가기":o>=5&&o<=7?`${OP[o]} →${a}`:o===8?`숫자넣기 ${a}`:`${OP[o]} ${a}번`;
const enc=([o,a])=>o<<4|a, PH=["가져오기","알아보기","실행하기","끼어들기"];
const start=m=>({pc:0,ir:null,at:-1,a:0,m:[...m],ph:-1,n:0,hit:-1,jmp:0,z:1,ng:0,ret:-1,sa:0,irq:0,halt:0,t:0});
// 한 박자 나아가요. io.rd(칸)이 값을 주면 메모리 대신 장치에서 읽어요. io.vec는 끼어들기 때 갈 줄이에요.
function tick(s,prog,io={}){
  if(s.halt) return s; const t=s.t+1;
  if(s.ph!==0&&s.ph!==1){
    if(s.ph===2&&s.irq&&s.ret<0&&io.vec!==undefined) return {...s,ph:3,ret:s.pc,sa:s.a,pc:io.vec,irq:0,hit:-1,jmp:1,t};
    const ir=prog[s.pc]; if(!ir) return s;
    return {...s,ir,at:s.pc,ph:0,hit:-1,jmp:0,t};
  }
  if(s.ph===0) return {...s,ph:1,t};
  const [op,x]=s.ir, rd=k=>io.rd?.(k)??s.m[k]; let {a,m,pc,ret,sa,z,ng}=s, hit=-1, jmp=0;
  pc=addBits(pc,1,4).out;
  if(op===1){ a=rd(x); hit=x; } else if(op===2){ a=addBits(a,rd(x),8).out; hit=x; } else if(op===3){ a=subBits(a,rd(x),8).out; hit=x; }
  else if(op===4){ m=m.map((v,i)=>i===x?a:v); hit=x; } else if(op===5){ pc=x; jmp=1; } else if(op===6&&z){ pc=x; jmp=1; } else if(op===7&&ng){ pc=x; jmp=1; }
  else if(op===8) a=x; else if(op===9){ pc=ret; a=sa; ret=-1; jmp=1; } else if(op===0) pc=s.at;
  if(op===1||op===2||op===3||op===8){ z=isZero(a,8); ng=a>>7&1; }
  return {...s,a,m,pc,ret,sa,z,ng,ph:2,n:s.n+1,hit,jmp,t,halt:op===0?1:0};
}
const run=(prog,m,max=600)=>{ let s=start(m); const T=[s]; while(T.length<max&&!s.halt){ const nx=tick(s,prog); if(nx.t===s.t) break; s=nx; T.push(s); } return T; };
const say=s=>{ const [o,x]=s.ir, a=sgn(s.a); return o===1?`${x}번 칸의 ${a}${jo(a,"을","를")} A에 가져와요.`:o===2?`A에 ${x}번 칸 값을 더해서 <b>${a}</b>${jo(a,"이","가")} 됐어요.`:o===3?`A에서 ${x}번 칸 값을 빼서 <b>${a}</b>${jo(a,"이","가")} 됐어요.`:o===4?`A의 ${a}${jo(a,"을","를")} ${x}번 칸에 적어요.`:o===5?`PC에 ${x}${jo(x,"을","를")} 넣어 ${x}번 줄로 건너뛰어요.`:o===6?(s.jmp?`0 깃발이 켜져서 ${x}번 줄로 건너뛰어요.`:`0이 아니라서 다음 줄로 가요.`):o===7?(s.jmp?`음수 깃발이 켜져서 ${x}번 줄로 건너뛰어요.`:`음수가 아니라서 다음 줄로 가요.`):o===8?`숫자 ${x}${jo(x,"을","를")} A에 바로 넣어요.`:o===9?`적어 둔 ${s.pc}번 줄로 돌아가요.`:`프로그램을 끝내요.`; };
const now=s=>s.ph<0?`<p>시계를 누르면 0번 줄부터 시작해요.</p>`:s.ph===3?`<p><b>끼어들기</b>: 돌아올 ${s.ret}번을 적어 두고 ${s.pc}번 줄로 가요.</p>`:`<p><b>${PH[s.ph]}</b>: ${s.ph===0?`PC가 가리키는 ${s.at}번 줄을 꺼내요.`:s.ph===1?`‘${ins(s.ir)}’${lastJ(ins(s.ir),"이","가")} 무슨 뜻인지 풀어요.`:say(s)}</p>`;
// 프로그램 목록, PC, 명령 칸, 계산기, A, 메모리를 그려요. 지금 박자에 쓰는 길이 노랗게 빛나요.
const PGX=-410, PGW=150;
function board(prog,s,o={}){
  const B=[], q=o.quiet, on=k=>!q&&!!k, op=s.ir?s.ir[0]:-1, n=prog.length, g=n>8?42:46, y0=-n*g/2, ry=i=>y0+i*g+18, ex=k=>on(s.ph===2&&k);
  prog.forEach((c,i)=>B.push({id:"pg"+i,x:PGX,y:y0+i*g,z:0,w:PGW,d:36,h:on(i===s.at)?16:8,top:`${i}: ${ins(c)}`,ts:15,tone:on(i===s.at)?"sun":o.hole===i?"acc":o.dim?.(i)?"ghost":""}));
  B.push({id:"pc",x:-215,y:-165,z:0,w:80,d:60,h:36,face:"PC",top:String(s.pc),ts:26,tone:on(s.ph===0||s.ph===3||ex(s.jmp))?"sun":""},
    {id:"ir",x:-225,y:20,z:0,w:104,d:64,h:36,face:"명령",top:s.ir?ins(s.ir):"–",ts:14,tone:on(s.ph===0||s.ph===1)?"sun":""},
    {id:"alu",x:-35,y:-105,z:0,w:110,d:90,h:50,face:"계산기",fs:22,tone:ex(op===2||op===3)?"acc":"dark"},
    {id:"acc",x:-30,y:85,z:0,w:100,d:64,h:40,face:"A",top:String(sgn(s.a)),ts:28,tone:ex(op===1||op===2||op===3||op===8||op===9)?"acc":""});
  if(o.flags) B.push(lamp("fz","0",-10,-200,s.z,16),lamp("fn","음수",70,-200,s.ng));
  const cells=o.cells||[0,1,2], sp=cells.length>4?54:62, my=i=>-95-(cells.length>4?40:0)+i*sp, hi=cells.indexOf(s.hit), r=my(hi<0?0:hi);
  cells.forEach((k,i)=>B.push({id:"ra"+k,x:180,y:my(i)-25,z:0,w:124,d:50,h:on(s.hit===k)?20:9,top:`${k}번 = ${o.raw?s.m[k]:sgn(s.m[k])}`,ts:16,tone:on(s.hit===k)?"sun":""}));
  const yr=ry(Math.max(0,s.at)), mem=op===1||op===2||op===3;
  const W=[wire(on(s.ph===0),[PGX+PGW,yr],[-245,yr],[-245,52],[-225,52]),wire(ex(s.jmp&&op===5),[-175,20],[-175,-105]),wire(on(s.ph===1)||ex(op===2||op===3||op===8),[-121,52],[-80,52],[-80,-60],[-35,-60]),
    wire(ex(mem),[180,r],[130,r],[130,-60],[75,-60]),wire(ex(mem||op===8),[45,-15],[45,85]),wire(ex(op===2||op===3),[-5,85],[-5,-15]),wire(ex(op===4),[70,117],[150,117],[150,r],[180,r])];
  if(o.flags) W.push(wire(ex(mem||op===8),[-10,-105],[-10,-174]),wire(ex(mem||op===8),[70,-105],[70,-174]),wire(ex(s.jmp&&(op===6||op===7)),[-36,-200],[-100,-200],[-100,-135],[-135,-135]));
  return {B,W:lit(W),L:[{id:"lg",x:PGX+75,y:y0-48,z:0,dy:-12,text:"프로그램",tone:"mute"},{id:"lm",x:242,y:my(0)-80,z:0,dy:-10,text:"메모리",tone:"mute"}]};
}
const traceHud=s=>[["PC",s.pc,s.ph===0],["A",sgn(s.a),s.ph===2],["박자",s.t+"번",1]];
// 같은 프로그램을 박자마다 넘기는 단추
const player=T=>({at:S=>{ const a=T(S); return a[Math.min(S.t,a.length-1)]; }, done:S=>S.t>=T(S).length-1,
  next:S=>{ const n=T(S).length; if(S.t>=n-1){ S.t=0; return; } S.t++; if(S.t>=n-1){ S.t=1e9; return false; } }, end:S=>{ S.t=1e9; }});
const runBtns=(ms=300,end)=>`<div class="picks">${playBtn("next","시계 돌리기",ms)}${act("next","한 박자",1)}${end?act("end","끝까지",1):""}</div>`;

/* ═════════ cpu 레슨에 잇는 두 단계 ═════════ */
{
  const KIND=[["더하기 1번",[2,1],0],["이동 →2",[5,2],0],["0이면 →2 (A가 0)",[6,2],0],["0이면 →2 (A가 3)",[6,2],3]];
  const nextPC=S=>{ const [,c,a]=KIND[S.kd], inc=addBits(S.npc,1,4).out, j=c[0]===5||c[0]===6&&isZero(a,8)?1:0; return {inc,j,next:muxN(inc,c[1],j,4)}; };
  const CTL=[[1,0],[2,1],[4,2],[5,0]], CT=run(CTL,[3,4,0],13), st=S=>CT.find(s=>s.at===S.ci&&s.ph===S.cph)||CT[0];
  const SIG=["명령 칸에 받기","메모리에서 읽기","메모리에 쓰기","계산기 더하기","A에 받기","PC 바꾸기","건너뛸 번호 고르기"];
  const sig=(op,ph)=>ph===0?[1,0,0,0,0,0,0]:ph===1?[0,0,0,0,0,0,0]:[0,op===1||op===2?1:0,op===4?1:0,op===2?1:0,op===1||op===2?1:0,1,op===5?1:0];
  const nAdd=run([[1,0],[2,1],[4,2],[0,0]],[3,4,0]).at(-1).n, nMul=run([[1,0],[6,8],[3,3],[4,0],[1,2],[2,1],[4,2],[5,0],[0,0]],[3,4,0,1]).at(-1).n;
  more(KEEP["cpu"],{init:{npc:5,kd:0,ci:1,cph:2},goals:[["다음 번호를 정하는 PC",0],["박자마다 켜지는 제어 신호",1]],steps:[
    {n:"PC 더하기 1",k:"직접 해보기",h:"다음 번호는 저절로 정해져요",
     b:`<p>PC는 명령을 실행할 때마다 <b>1을 더하는 회로</b>를 거쳐 다음 번호가 돼요. 건너뛰는 명령일 때만 고르개가 명령에 적힌 번호를 골라요.</p>`,
     c:S=>{ const {inc,j,next}=nextPC(S); return ctl(range("지금 PC","npc",S.npc,0,15,1,S.npc,"0","15")+picks("지금 실행하는 명령","kd",KIND.map(k=>k[0]),S.kd))+`<p>${S.npc} + 1 = ${inc}${S.npc===15?" (네 칸이라 16 대신 0)":""}. 고르개가 <b>${j?"명령에 적힌 2":"더한 값"}</b>${j?"를":"을"} 골라서 다음 PC는 <b>${next}</b>예요.</p>`; },
     r:`실제 CPU는 명령 하나의 길이만큼 더해요. 명령이 4바이트인 CPU라면 PC가 4씩 커져요.`,
     hud:S=>{ const {next}=nextPC(S); return [["지금 PC",S.npc,0],["다음 PC",next,1]]; },
     scene:S=>{ const {inc,j,next}=nextPC(S), c=KIND[S.kd][1], jump=c[0]!==2, B=[];
       for(let i=3;i>=0;i--){ const v=S.npc>>i&1; B.push({id:"pb"+i,x:-276+(3-i)*62,y:-86,z:0,w:54,d:52,h:28,top:String(v),ts:24,tone:v?"sun":""}); }
       B.push({id:"inc",x:20,y:-95,z:0,w:120,d:70,h:36,face:"+1 회로",fs:18,top:String(inc),ts:20,tone:j?"":"acc"},
         {id:"jt",x:20,y:60,z:0,w:120,d:60,h:30,face:"명령의 번호",fs:15,top:jump?String(c[1]):"–",ts:20,tone:jump?(j?"acc":""):"ghost"},
         {id:"mx",x:220,y:-45,z:0,w:96,d:160,h:40,face:"고르개",fs:18,tone:"dark"},
         {id:"cd",x:237,y:-180,z:0,w:62,d:62,h:28,...CYL,face:"건너뜀",fs:14,top:String(j),ts:18,tone:j?"sun":"dark"});
       const W=[wire(1,[-28,-60],[20,-60]),wire(!j,[140,-60],[180,-60],[180,-5],[220,-5]),wire(j,[140,90],[180,90],[180,75],[220,75]),wire(j,[268,-118],[268,-45]),wire(1,[316,35],[350,35],[350,175],[-150,175],[-150,-34])];
       return {B,W:lit(W),L:[{id:"lpc",x:-183,y:-34,z:0,dy:16,text:"PC"},{id:"lnx",x:100,y:175,z:0,dy:0,text:`다음 PC ${next}`,tone:"sun"}]}; }},
    {n:"제어 신호",k:"직접 해보기",h:"박자마다 켜지는 스위치가 달라요",
     b:`<p>알아보기에서 명령을 풀면 <b>제어 신호</b>가 정해져요. 칸과 계산기를 켜는 스위치예요.</p>`,
     c:S=>{ const v=sig(CTL[S.ci][0],S.cph), on=SIG.filter((_,i)=>v[i]), off=SIG.filter((_,i)=>!v[i]);
       return ctl(picks("명령","ci",CTL.map(ins),S.ci)+picks("박자","cph",PH.slice(0,3),S.cph))+`<p>켜진 신호 <b>${on.length}개</b>: ${on.join(", ")||"없어요"}</p><p>명령마다 3박자라 3 × 4는 <b>${3*nMul}박자</b>예요.</p>`; },
     r:`이 표를 회로로 만든 것이 제어 장치예요.`,
     hud:S=>[["박자",PH[S.cph],0],["켜진 신호",sig(CTL[S.ci][0],S.cph).filter(Boolean).length+"개",1]],
     scene:S=>board(CTL,st(S))}
  ]});
}

/* ═════════ 명령어 만들기 ═════════ */
const ISA=(()=>{
  const bitBox=(v,j,tone,hit)=>({id:"ob"+j,x:-260+j*62+(j>3?30:0),y:-50,z:0,w:54,d:60,h:30,top:String(v),ts:26,tone,hit});
  const field=([o,a])=>o===0?"안 써요":o>=1&&o<=4?`${a}번 칸`:o>=5&&o<=7?`${a}번 줄`:o===8?`숫자 ${a}`:"–";
  const kb=k=>Math.ceil(Math.log2(k)), ADD=[[1,0],[2,1],[4,2]];
  const MUL=[[1,0],[6,8],[3,3],[4,0],[1,2],[2,1],[4,2],[5,0],[0,0]], BIG=[[1,1],[10,0],[4,2],[0,0]];
  const cost=memo(b=>{ const T=run(MUL,[b,6,0,1],900), n=T.at(-1).n; return {small:{lines:9,n,t:3*n},big:{lines:4,n:4,t:3*4+8}}; });
  const bigIns=([o,a])=>o===10?`곱하기 ${a}번`:ins([o,a]);
  const LAY=[["사람이 쓴 코드","c = a + b 한 줄이에요. a는 0번, b는 1번, c는 2번 칸에 있다고 해요."],["명령","불러오기, 더하기, 저장 세 줄이 돼요. A를 거쳐야 해서 한 줄로는 안 돼요."],["0과 1","명령마다 연산 번호와 칸 번호를 붙여 여덟 칸 숫자가 돼요. CPU는 이것만 읽어요."]];
  return {id:"isa",title:"명령어 만들기",sub:"CPU가 알아듣는 명령을 몇 가지로, 어떤 칸으로 만들지 정해요.",legend:"설명을 위해 만든 작은 CPU의 명령이에요.",key:"명령어 집합 ISA 기계어 어셈블리 LOAD STORE 즉시값 RISC CISC 연산 코드",
    init:()=>({...bitInit("iv",0x21),step:0,iv:0x21,kinds:9,ls:0,lad:1,A:0,mem:[3,4,0,0],did:0,want:5,eo:2,ea:1,mb:4,isa:0,lay:1}),
    enter:S=>{ S.did=0; S.A=0; S.mem=[3,4,0,0]; },
    changed:(S,k)=>{ bitSync(S,k,"iv"); if(k==="ls"||k==="lad") S.did=0; },
    acts:{doLS:S=>{ const op=[1,2,4][S.ls]; if(op===1) S.A=S.mem[S.lad]; if(op===2) S.A=addBits(S.A,S.mem[S.lad],8).out; if(op===4) S.mem=S.mem.map((v,i)=>i===S.lad?S.A:v); S.did=1; }},
    goals:[["명령을 칸으로 나누기",0],["가짓수와 칸 수",1],["불러오기와 저장",2],["명령 안의 숫자",3],["글을 숫자로 바꾸기",4],["적은 명령, 많은 명령",5]],
    hud:S=>{ const s=S.step; if(s===0){ const c=[S.iv>>4,S.iv&15]; return [["숫자",S.iv,0],["뜻",c[0]<=8?ins(c):"없는 명령",1]]; }
      if(s===1){ const b=kb(S.kinds); return [["연산 칸",b+"칸",1],["가리킬 수 있는 칸",2**(8-b)+"칸",1]]; }
      if(s===2) return [["A",S.A,1],["메모리",S.mem.join(", "),0]];
      if(s===3) return [["명령",S.want>15?`불러오기 3번`:`숫자넣기 ${S.want}`,0],["메모리에 다녀오기",S.want>15?"1번":"안 해요",1]];
      if(s===4) return [["명령",ins([S.eo,S.ea]),0],["숫자",enc([S.eo,S.ea]),1]];
      if(s===5){ const c=cost(S.mb)[S.isa?"big":"small"]; return [["줄 수",c.lines+"줄",0],["박자",c.t+"번",1]]; }
      return [["층",LAY[S.lay][0],1]]; },
    steps:[
      {n:"칸 나누기",k:"직접 해보기",h:"여덟 칸을 둘로 나눠 읽어요",
       b:`<p>이 CPU의 명령은 0과 1 여덟 칸이에요. 앞 네 칸은 <b>연산 번호</b>, 뒤 네 칸은 <b>칸 번호나 숫자</b>예요. 칸을 눌러 바꾸고 뜻을 읽어 보세요.</p>`,
       c:S=>{ const o=S.iv>>4, a=S.iv&15; return ctl(bitBtns("명령의 여덟 칸","iv",S.iv))+`<p>${bin(o,4)}는 ${o}번 연산, <b>${o<=8?OP[o]:"없는 연산"}</b>이에요. ${o<=8?`그래서 이 숫자는 <b>${ins([o,a])}</b>${lastJ(ins([o,a]),"이에요","예요")}.`:"9번부터는 아직 정하지 않았어요."}</p>`; },
       r:`연산 번호를 opcode라고 불러요. 실제 CPU는 명령 길이가 16칸, 32칸처럼 길어서 칸을 더 잘게 나눠요.`,
       scene:S=>{ const o=S.iv>>4, a=S.iv&15, B=seq(8,j=>bitBox(S.iv>>(7-j)&1,j,j<4?"acc":"sun",["iv",S.iv^(1<<(7-j))]));
         B.push({id:"o1",x:-260,y:50,z:0,w:240,d:50,h:26,face:o<=8?OP[o]:"없는 연산",fs:20,tone:o<=8?"":"ghost"},{id:"o2",x:18,y:50,z:0,w:240,d:50,h:26,face:o<=8?field([o,a]):"–",fs:20,tone:""});
         seq(9,i=>B.push({id:"dc"+i,x:-280+i*64,y:170,z:0,w:54,d:40,h:i===o?18:6,top:String(i),ts:16,tone:i===o?"acc":""}));
         const L=[{id:"la",x:-140,y:-80,z:30,dy:-24,text:"연산 번호"},{id:"lb",x:138,y:-80,z:30,dy:-24,text:"칸 번호나 숫자",tone:"sun"}]; if(o<=8) L.push(above(B[8+o],"알아본 연산: "+OP[o],{tone:"acc"}));
         return {B,W:lit([wire(o<=8,[-140,-20],[-140,50]),wire(o<=8,[-140,100],[-140,135],[-280+o*64+27,135],[-280+o*64+27,170])]),L}; }},
      {n:"가짓수",k:"직접 해보기",h:"연산이 늘면 칸이 모자라요",
       b:`<p>연산 번호 칸이 2칸이면 4가지, 3칸이면 8가지, <b>한 칸 늘 때마다 두 배</b>예요. 명령은 여덟 칸뿐이라 남은 칸이 칸 번호가 돼요.</p>`,
       c:S=>{ const b=kb(S.kinds), r=8-b; return ctl(range("연산 가짓수","kinds",S.kinds,3,64,1,S.kinds+"가지","3가지","64가지"))+`<p>${S.kinds}가지를 적으려면 <b>${b}칸</b>(${2**b}가지까지)이 필요해요. 남은 ${r}칸으로는 메모리 <b>${2**r}칸</b>까지 가리켜요.${r<=2?" 칸이 너무 적어 쓸 데가 없어요.":""}</p>`; },
       r:`그래서 실제 CPU는 명령을 더 길게 만들거나, 명령마다 길이를 다르게 해요.`,
       scene:S=>{ const b=kb(S.kinds), n=2**(8-b), B=seq(8,j=>({...bitBox(j<b?"연":"칸",j,j<b?"acc":"sun"),y:-200,top:"",face:j<b?"연산":"칸",fs:15}));
         seq(64,i=>B.push({id:"g"+i,x:-80+(i%8)*30,y:-70+Math.floor(i/8)*30,z:0,w:24,d:24,h:i<n?10:2,tone:i<n?"sun":"ghost",delay:i*4}));
         return {B,L:[{id:"gl",x:40,y:180,z:0,dy:10,text:`메모리 ${n}칸을 가리켜요`,tone:"sun"},{id:"bl",x:-140,y:-220,z:30,dy:-24,text:`연산 ${b}칸`}]}; }},
      {n:"가져오고 넣기",k:"직접 해보기",h:"계산은 A에서, 보관은 메모리에",
       b:`<p>계산기는 메모리를 바로 만지지 못해요. <b>불러오기</b>로 메모리 값을 A에 가져오고, 다 쓴 값은 <b>저장</b>으로 메모리에 넣어요.</p>`,
       c:S=>{ const op=[1,2,4][S.ls]; return ctl(picks("명령","ls",["불러오기","더하기","저장"],S.ls)+picks("메모리 칸","lad",["0번","1번","2번","3번"],S.lad)+GAP+act("doLS",`‘${ins([op,S.lad])}’ 실행하기`))+`<p>${!S.did?"실행해 보세요. 저장한 값을 다시 불러와도 돼요.":op===4?`A의 ${S.A}${jo(S.A,"을","를")} ${S.lad}번 칸에 적었어요.`:`A가 <b>${S.A}</b>${jo(S.A,"이","가")} 됐어요.`}</p>`; },
       r:`메모리는 불러오기와 저장으로만 만지는 방식을 load-store 구조라고 해요. ARM 같은 CPU가 이렇게 해요.`,
       scene:S=>{ const op=[1,2,4][S.ls]; return board([[op,S.lad]],{...start(S.mem),pc:1,ir:[op,S.lad],at:0,ph:S.did?2:1,a:S.A,hit:S.did?S.lad:-1},{cells:[0,1,2,3]}); }},
      {n:"숫자 바로",k:"직접 해보기",h:"작은 수는 명령 안에 적어요",
       b:`<p>A에 5를 넣으려고 메모리에 5를 적어 두기는 번거로워요. <b>숫자넣기 5</b>처럼 뒤 네 칸에 숫자를 바로 적으면 메모리에 안 가도 돼요.</p>`,
       c:S=>ctl(range("A에 넣고 싶은 수","want",S.want,0,40,1,S.want,"0","40"))+`<p>${S.want>15?`${S.want}${jo(S.want,"은","는")} 이진수로 ${bin(S.want,6)}, 네 칸에 안 들어가요. 메모리 3번에 미리 적어 두고 <b>불러오기 3번</b>으로 가져와요.`:`뒤 네 칸 ${bin(S.want,4)}에 바로 적혀요. <b>숫자넣기 ${S.want}</b> 한 줄이면 돼요.`}</p>`,
       r:`명령 안에 적은 숫자를 즉시값이라고 해요. 명령이 긴 CPU는 더 큰 수도 바로 담아요.`,
       scene:S=>{ const big=S.want>15, c=big?[1,3]:[8,S.want], v=enc(c), B=seq(8,j=>bitBox(v>>(7-j)&1,j,j<4?"acc":big?"":"sun"));
         B.push({id:"acc",x:-90,y:110,z:0,w:110,d:64,h:40,face:"A",top:String(S.want),ts:28,tone:"acc"},{id:"ra3",x:180,y:85,z:0,w:124,d:50,h:big?20:6,top:big?`3번 = ${S.want}`:"3번 = 0",ts:16,tone:big?"sun":"ghost"});
         return {B,W:lit([wire(!big,[138,-20],[138,30],[-35,30],[-35,110]),wire(big,[242,85],[242,60],[20,60],[20,110]),wire(big,[138,-20],[138,20],[242,20],[242,85])]),L:[{id:"la",x:-140,y:-80,z:30,dy:-24,text:OP[c[0]]},{id:"lb",x:138,y:-80,z:30,dy:-24,text:big?"칸 번호 3":`숫자 ${S.want}`,tone:"sun"}]}; }},
      {n:"숫자로 바꾸기",k:"직접 해보기",h:"글로 쓴 명령을 0과 1로",
       b:`<p>사람은 ‘더하기 1번’이라고 쓰지만 CPU는 숫자만 읽어요. 연산 이름을 번호로, 칸 번호를 이진수로 바꿔 붙여요.</p>`,
       c:S=>{ const v=enc([S.eo,S.ea]); return ctl(range("연산 번호","eo",S.eo,0,8,1,`${S.eo} · ${OP[S.eo]}`,"0","8")+range("뒤 네 칸","ea",S.ea,0,15,1,S.ea,"0","15"))+`<p>${bin(S.eo,4)} ${bin(S.ea,4)} = <b>${v}</b>. ${S.eo===0?"멈춤은 뒤 칸을 안 써요. ":""}메모리에 ${v}${jo(v,"이","가")} 있으면 명령인지 그냥 수인지 모양으로는 몰라요.</p>`; },
       r:`이 일을 해 주는 프로그램을 어셈블러라고 해요.`,
       scene:S=>{ const v=enc([S.eo,S.ea]), B=seq(8,j=>bitBox(v>>(7-j)&1,j,j<4?"acc":"sun")); B.push({id:"o1",x:-260,y:-190,z:0,w:240,d:50,h:26,face:OP[S.eo],fs:20,tone:""},{id:"o2",x:18,y:-190,z:0,w:240,d:50,h:26,face:S.eo?String(S.ea):"안 씀",fs:20,tone:""},{id:"mc",x:-110,y:90,z:0,w:220,d:64,h:34,face:"메모리에 적힌 수",fs:17,top:String(v),ts:30,tone:"sun"});
         return {B,W:lit([wire(1,[-140,-140],[-140,-50]),wire(1,[138,-140],[138,-50]),wire(1,[0,10],[0,90])]),L:[]}; }},
      {n:"적게, 많이",k:"직접 해보기",h:"명령을 늘리면 프로그램은 짧아져요",legend:"곱하기 명령은 8박자를 더 쓴다고 본 설명용 값이에요.",
       b:`<p>6 × b를 구해요. 곱하기 명령이 없으면 더하기를 되풀이해요. 곱하기를 넣으면 프로그램은 짧지만 회로가 커지고 그 명령은 오래 걸려요.</p>`,
       c:S=>{ const c=cost(S.mb), m=c[S.isa?"big":"small"]; return ctl(picks("명령어","isa",["지금 9가지","곱하기 넣은 10가지"],S.isa)+range("곱할 수 b","mb",S.mb,1,9,1,S.mb,"1","9"))+`<p>${m.lines}줄짜리 프로그램이 명령 <b>${m.n}개</b>를 실행해서 <b>${m.t}박자</b> 걸려요. ${S.isa?"곱하기 하나가 여러 박자를 먹어요.":"b가 커질수록 되풀이가 늘어요."}</p>`; },
       r:`명령을 적고 단순하게 두는 쪽을 RISC, 많이 두는 쪽을 CISC라고 불러요. 요즘 CPU는 두 생각을 섞어 써요.`,
       scene:S=>{ const c=cost(S.mb), tm=Math.max(c.small.t,c.big.t), B=[];
         MUL.forEach((p,i)=>B.push({id:"pa"+i,x:-400,y:-190+i*42,z:0,w:150,d:34,h:S.isa?4:10,top:`${i}: ${ins(p)}`,ts:14,tone:S.isa?"ghost":""}));
         BIG.forEach((p,i)=>B.push({id:"pb"+i,x:-190,y:-190+i*42,z:0,w:150,d:34,h:S.isa?10:4,top:`${i}: ${bigIns(p)}`,ts:14,tone:S.isa?(i===1?"acc":""):"ghost"}));
         const b1=part("bar","ta",130,-60,{h:6+c.small.t/tm*170,m:S.isa?"steel":"sun",grow:1}), b2=part("bar","tb",260,-60,{h:6+c.big.t/tm*170,m:S.isa?"sun":"steel",grow:1});
         return {B:[...B,b1,b2],L:[above(b1,`${c.small.t}박자`,{tone:S.isa?"mute":"sun"}),above(b2,`${c.big.t}박자`,{tone:S.isa?"sun":"mute"}),under(b1,"9가지"),under(b2,"10가지")]}; }},
      {n:"사람 말에서",k:"개념",h:"코드 한 줄이 명령 여러 개로",
       b:`<p><b>c = a + b</b> 한 줄도 CPU에게는 명령 세 개예요. 사람이 쓴 코드를 이렇게 바꿔 주는 <b>컴파일러</b> 이야기는 lang 앱에서 자세히 다뤄요.</p>`,
       c:S=>ctl(picks("어느 층을 볼까요?","lay",LAY.map(l=>l[0]),S.lay))+`<p>${LAY[S.lay][1]}</p>`,
       scene:S=>{ const B=[{id:"cd",x:-150,y:-200,z:0,w:300,d:56,h:24,face:"c = a + b",fs:22,tone:S.lay===0?"sun":"mono"}];
         ADD.forEach((c,i)=>{ B.push({id:"li"+i,x:-280+i*200,y:-40,z:0,w:170,d:50,h:S.lay===1?22:10,top:ins(c),ts:17,tone:S.lay===1?"sun":""},{id:"lb"+i,x:-280+i*200,y:110,z:0,w:170,d:50,h:S.lay===2?22:10,top:bin(enc(c),8),ts:18,tone:S.lay===2?"sun":"mono"}); });
         return {B,W:lit([wire(S.lay>=1,[0,-144],[0,-100],[-195,-100],[-195,-40]),wire(S.lay>=1,[0,-100],[205,-100],[205,-40]),wire(S.lay>=1,[0,-100],[5,-40]),...ADD.map((_,i)=>wire(S.lay===2,[-195+i*200,10],[-195+i*200,110]))]),L:[]}; }}
    ]};
})();

/* ═════════ 건너뛰고 되풀이하기 ═════════ */
const JUMP=(()=>{
  const J1=jt=>[[8,0],[2,0],[4,1],[5,jt]], SUM=[[1,0],[6,8],[2,1],[4,1],[1,0],[3,2],[4,0],[5,0],[0,0]], MAX=[[1,0],[3,1],[7,6],[1,0],[4,2],[0,0],[1,1],[4,2],[0,0]];
  const HOLE=[[2,1],[2,3],[3,1],[4,1]], MULP=h=>[[1,0],[6,8],[3,3],[4,0],[1,2],HOLE[h],[4,2],[5,0],[0,0]];
  const FIX=[[4,2],[4,0],[4,1]], CNT=f=>[[1,0],[6,5],[3,1],FIX[f],[5,0],[0,0]], CD=c=>[[1,0],[c?7:6,5],[3,1],[4,0],[5,1],[0,0]];
  const prog=S=>[J1(S.jt),[],SUM,MAX,MULP(S.hole),CNT(S.fx),CD(S.cc)][S.step];
  const tr=memo((st,a,b,c)=>st===0?run(J1(a),[1,0,0],61):st===2?run(SUM,[a,0,1],400):st===3?run(MAX,[a,b,0],80):st===4?run(MULP(a),[3,4,0,1],400):st===5?run(CNT(a),[5,1,0],1000):run(CD(a),[7,b?2:1],400));
  const T=S=>tr(S.step,...[[S.jt],[],[S.sn],[S.ma,S.mb],[S.hole],[S.fx],[S.cc,S.cs]][S.step]), pl=player(T);
  const JT=["0번으로 가면 A가 다시 0이 돼요. 1보다 커지지 못해요.","1번으로 가면 더하기를 되풀이해서 A가 1씩 커져요.","2번으로 가면 저장만 되풀이해요. A는 그대로예요.","제자리로 가면 아무 일도 안 하고 맴돌아요."];
  const fin=S=>pl.at(S).halt;
  return {id:"jump",title:"건너뛰고 되풀이하기",sub:"PC를 바꾸는 명령 하나로 되풀이와 조건을 만들어요.",legend:"설명을 위해 만든 작은 CPU를 실제로 돌린 값이에요.",key:"점프 분기 조건 반복 루프 깃발 플래그 무한 루프 jump branch",
    init:()=>({step:0,t:0,jt:1,fa:3,fb:5,sn:10,ma:3,mb:7,hole:1,fx:0,cc:0,cs:1,cm:1}), enter:S=>{ S.t=0; },
    changed:(S,k)=>{ if(k==="cm"){ S.cc=S.cm>>1; S.cs=S.cm&1; } if(["jt","sn","ma","mb","hole","fx","cc","cs","cm"].includes(k)) S.t=0; },
    acts:{next:pl.next,end:pl.end},
    goals:[["PC를 바꾸는 이동",0],["깃발 보고 건너뛰기",1],["되풀이로 더하기",2],["조건이 맞을 때만",3],["빈 줄 채우기",4],["끝나지 않는 되풀이",5]],
    hud:S=>{ if(S.step===1){ const r=subBits(S.fa,S.fb,8).out; return [["A − B",sgn(r),0],["0 깃발",isZero(r,8),1],["음수 깃발",r>>7&1,1]]; } return traceHud(pl.at(S)); },
    steps:[
      {n:"건너뛰기",k:"직접 해보기",h:"PC를 바꾸면 순서가 바뀌어요",
       b:`<p>PC는 보통 1씩 커져요. <b>이동</b> 명령은 PC에 새 번호를 넣어 그 줄로 건너뛰어요. 뒤로 건너뛰면 같은 줄을 <b>되풀이</b>해요.</p>`,
       c:S=>ctl(picks("3번 줄이 이동할 곳","jt",["→0","→1","→2","→3"],S.jt)+runBtns(250))+(pl.done(S)?`<p>${JT[S.jt]} 끝이 없어서 60박자에서 멈춰 세웠어요.</p>`:now(pl.at(S))),
       r:`프로그램의 while 문과 for 문도 CPU에게는 뒤로 건너뛰는 이동 명령이에요.`,
       scene:S=>board(J1(S.jt),pl.at(S),{cells:[0,1]})},
      {n:"깃발",k:"직접 해보기",h:"빼 보고 깃발을 봐요",
       b:`<p>계산기는 결과와 함께 <b>깃발</b>을 내요. 결과가 0이면 0 깃발, 맨 앞 칸이 1이면 음수 깃발이 켜져요. <b>0이면</b>과 <b>음수면</b> 명령이 이 깃발을 봐요.</p>`,
       c:S=>{ const r=subBits(S.fa,S.fb,8).out, z=isZero(r,8), n=r>>7&1; return ctl(range("A","fa",S.fa,0,9,1,S.fa,"0","9")+range("빼는 수 B","fb",S.fb,0,9,1,S.fb,"0","9"))+`<p>${S.fa} − ${S.fb} = ${sgn(r)}. ‘0이면’은 <b>${z?"건너뛰고":"다음 줄로 가고"}</b>, ‘음수면’은 <b>${n?"건너뛰어요":"다음 줄로 가요"}</b>.</p>`; },
       r:`2장에서 만든 깃발 그대로예요. 올림 깃발과 넘침 깃발까지 보면 ‘더 크면’, ‘더 작으면’도 가려요.`,
       scene:S=>{ const r=subBits(S.fa,S.fb,8).out, z=isZero(r,8), n=r>>7&1, B=[{id:"acc",x:-370,y:-130,z:0,w:100,d:64,h:40,face:"A",top:String(S.fa),ts:28,tone:""},{id:"ra1",x:-370,y:40,z:0,w:100,d:64,h:40,face:"B",top:String(S.fb),ts:28,tone:""},{id:"alu",x:-210,y:-80,z:0,w:110,d:110,h:50,face:"빼기",fs:22,tone:"acc"}];
         seq(8,j=>B.push({id:"rb"+j,x:-40+j*42,y:-50,z:0,w:36,d:50,h:24,top:String(r>>(7-j)&1),ts:20,tone:r>>(7-j)&1?(j===0?"acc":"sun"):""}));
         B.push(lamp("fz","0",90,130,z,16),lamp("fn","음수",-22,130,n));
         return {B,W:lit([wire(1,[-270,-98],[-240,-98],[-240,-40],[-210,-40]),wire(1,[-270,72],[-240,72],[-240,0],[-210,0]),wire(1,[-100,-25],[-40,-25]),wire(n,[-22,0],[-22,104]),wire(z,[150,0],[150,40],[90,40],[90,104])]),L:[{id:"ls",x:-22,y:-50,z:24,dy:-30,text:"부호 칸",tone:"acc"},{id:"lr",x:250,y:-50,z:24,dy:-30,text:`결과 ${sgn(r)}`}]}; }},
      {n:"1부터 10까지",k:"직접 해보기",h:"되풀이로 더하고 박자를 세요",
       b:`<p>n을 하나씩 줄이며 1번 칸에 더해요. 0이 되면 멈춰요. 되풀이 한 번은 명령 8개, 24박자예요.</p>`,
       c:S=>{ const s=pl.at(S); return ctl(range("n","sn",S.sn,1,10,1,S.sn,"1","10")+runBtns(60,1))+(pl.done(S)?`<p class="ok-msg">1부터 ${S.sn}까지 더해 <b>${s.m[1]}</b>. 명령 ${s.n}개, <b>${s.t}박자</b> 걸렸어요.</p>`:now(s)); },
       r:`1GHz CPU라면 한 박자가 1ns예요. 실제 CPU는 줄지어 일해서 더 적게 걸려요.`,
       scene:S=>board(SUM,pl.at(S))},
      {n:"조건",k:"직접 해보기",h:"맞는 쪽 줄만 실행해요",
       b:`<p>큰 수를 2번 칸에 적어요. 0번에서 1번을 빼서 <b>음수면</b> 1번이 더 커요. 한쪽 줄만 실행돼요.</p>`,
       c:S=>{ const s=pl.at(S); return ctl(range("0번 칸","ma",S.ma,0,9,1,S.ma,"0","9")+range("1번 칸","mb",S.mb,0,9,1,S.mb,"0","9")+runBtns(250))+(pl.done(S)?`<p class="ok-msg">2번 칸에 <b>${s.m[2]}</b>. ${S.ma<S.mb?"6~7번":"3~4번"} 줄만 실행했어요.</p>`:now(s)); },
       r:`프로그램의 if 문이 이 모양이에요. 빼 보고, 깃발을 보고, 건너뛰어요.`,
       scene:S=>{ const done=pl.done(S), used=new Set(T(S).map(s=>s.at)); return board(MAX,pl.at(S),{flags:1,dim:i=>done&&!used.has(i)}); }},
      {n:"곱하기 짜기",k:"직접 해보기",h:"빈 줄을 채워 완성해요",
       b:`<p>3 × 4를 더하기 되풀이로 구해요. 0번은 횟수, 1번은 더할 수, 2번은 결과예요.</p>`,
       c:S=>{ const s=pl.at(S), v=sgn(s.m[2]); return ctl(picks("5번 줄","hole",HOLE.map(ins),S.hole)+runBtns(120,1))+(pl.done(S)?(v===12?`<p class="ok-msg">2번 칸에 <b>12</b>. 맞았어요!</p>`:`<p>2번 칸이 <b>${v}</b>이에요. 12가 아니에요.</p>`):now(s)); },
       r:`한 번에 곱하는 CPU도 많아요. 되풀이로 바꿔 보는 연습도 쓸모 있어요.`,
       scene:S=>board(MULP(S.hole),pl.at(S),{hole:5,cells:[0,1,2,3]})},
      {n:"끝없는 되풀이",k:"직접 해보기",h:"멈추지 않는 프로그램을 고쳐요",
       b:`<p>5에서 0까지 거꾸로 세는데 안 끝나요. 3번 줄을 고쳐 보세요.</p>`,
       c:S=>{ const s=pl.at(S); return ctl(picks("3번 줄","fx",FIX.map(ins),S.fx)+runBtns(120,1))+(pl.done(S)?(s.halt?`<p class="ok-msg">${s.t}박자 만에 끝났어요. 줄인 값을 저장해서예요.</p>`:`<p>1,000박자에도 안 끝나요. ${S.fx===0?"0번의 5가 줄지 않아요.":"1번 칸이 바뀌어 엉켰어요."}</p>`):now(s)); },
       r:`실제 프로그램도 이런 실수로 안 끝날 때가 있어요. 운영체제가 밖에서 끝내 줘요.`,
       scene:S=>board(CNT(S.fx),pl.at(S),{hole:3})},
      {n:"0에서 멈추기",k:"직접 해보기",h:"2씩 세면 0을 건너뛰어요",
       b:`<p>2씩 빼면 7, 5, 3, 1 다음이 −1이라 0을 밟지 않아요. 어떤 조건이 안전할까요?</p>`,
       c:S=>{ const s=pl.at(S), v=sgn(s.m[0]); return ctl(picks("1번 줄의 조건 · 빼는 수","cm",["0이면 · 1씩","0이면 · 2씩","음수면 · 1씩","음수면 · 2씩"],S.cm)+runBtns(120,1))+(pl.done(S)?(s.halt?`<p class="ok-msg">0번 칸이 <b>${v}</b>에서 멈췄어요.</p>`:`<p>0을 밟지 않아 끝없이 돌아요.</p>`):now(s)); },
       r:`‘같아지면’보다 ‘넘어서면’ 멈추는 쪽이 안전해요.`,
       scene:S=>board(CD(S.cc),pl.at(S),{flags:1,cells:[0,1]})}
    ]};
})();

/* ═════════ 단추와 화면 잇기 ═════════ */
const DEVICE=(()=>{
  const ZERO=Array(16).fill(0), WAIT=[[1,7],[6,0],[8,15],[4,8],[0,0]], IRQP=[[1,0],[2,1],[4,0],[5,0],[1,2],[2,1],[4,2],[9,0]];
  const RES=[[8,8],[320,240],[1920,1080],[3840,2160]], BPP=[1,8,24];
  const sizeB=v=>v<1000?num(v)+"바이트":bytes(v);
  const POLL=[1,2,5,10,20,50,100];
  const poll=memo(k=>{ const ms=POLL[k], r=rng(7), T=10000, pr=[]; let t=0; while((t+=expo(r,500))<T) pr.push(t); const checks=Math.floor(T/ms); return {checks,n:pr.length,late:mean(pr.map(p=>Math.ceil(p/ms)*ms-p))}; });
  // CPU와 장치들: 메모리(0~6번), 단추(7번), 화면(8~15번)
  function devs(s,o={}){
    const cpu=part("chip","cpu",-140,0,{w:120,d:120,text:"CPU",fs:24,m:o.busy?"sun":"steel"}), mem=part("chip","mem",160,-170,{w:92,d:92,text:"메모리",fs:17,m:o.mem?"sun":"steel"}), btn=part("logic4Button","btn",160,0,{on:o.btn}), scr=part("logic4Screen","scr",170,175,{px:s.m.slice(8,16),rows:o.rows,row:o.row});
    const k=s.ph===2?s.hit:-1, read=s.ir&&s.ir[0]!==4, f=on=>on?go2(1.1,"sun",2):null, W=[{...link(cpu,mem,{at:30}),flow:k>=0&&k<7?{...f(1),rev:read?1:0}:null},{...link(cpu,btn,{at:30}),flow:k===7?{...f(1),rev:1}:null},{...link(cpu,scr,{at:30}),flow:k>=8?f(1):null}];
    return {B:[cpu,mem,btn,scr],W,L:[above(cpu,`A = ${o.a??sgn(s.a)}`,{tone:"sun"}),under(mem,"0~6번 메모리"),under(btn,"7번 단추"),above(scr,"8~15번 화면",{dy:-18})]};
  }
  function withProg(prog,s,o={}){ const d=devs(s,{...o,busy:s.ph>=0,mem:s.ph===2&&s.hit>=0&&s.hit<7}), n=prog.length, g=44, y0=-n*g/2;
    prog.forEach((c,i)=>d.B.push({id:"pg"+i,x:PGX,y:y0+i*g,z:0,w:PGW,d:36,h:i===s.at?16:8,top:`${i}: ${ins(c)}`,ts:15,tone:i===s.at?"sun":o.hand&&i>=4?"mono":""})); d.L.push({id:"lg",x:PGX+75,y:y0-48,z:0,dy:-12,text:"프로그램",tone:"mute"}); return d; }
  return {id:"device",title:"단추와 화면 잇기",sub:"주소 몇 개를 장치에 내주면 CPU가 단추를 읽고 화면에 그려요.",legend:"설명을 위해 만든 작은 CPU와 장치예요.",key:"입출력 메모리 맵 폴링 인터럽트 끼어들기 버스 프레임 버퍼 장치",
    init:()=>({...bitInit("px",24),step:0,scr:8,btn:0,w:start(ZERO),pl:0,px:24,row:3,sc:[0,0,0,0,0,0,0,0],res:2,bpp:2,pk:3,q:start([0,1,0,...ZERO.slice(3)]),bus:0,bd:0}),
    enter:S=>{ S.btn=0; S.w=start(ZERO); S.pl=0; S.q=start([0,1,0,...ZERO.slice(3)]); S.sc=[0,0,0,0,0,0,0,0]; },
    changed:(S,k)=>bitSync(S,k,"px"),
    acts:{wt:S=>{ S.w=tick(S.w,WAIT,{rd:k=>k===7?S.btn:undefined}); if(S.w.ph===2&&S.w.at===0) S.pl++; if(S.w.halt) return false; }, btn:S=>{ S.btn=1-S.btn; }, wreset:S=>{ S.w=start(ZERO); S.pl=0; S.btn=0; },
      put:S=>{ S.sc=S.sc.map((v,i)=>i===S.row?S.px:v); }, clr:S=>{ S.sc=[0,0,0,0,0,0,0,0]; },
      qt:S=>{ S.q=tick(S.q,IRQP,{vec:4}); }, qbtn:S=>{ S.q={...S.q,irq:1}; }, qreset:S=>{ S.q=start([0,1,0,...ZERO.slice(3)]); }},
    goals:[["주소를 나눠 주는 메모리 지도",0],["단추 읽기",1],["화면에 쓰기",2],["화면에 드는 메모리",3],["계속 묻기와 끼어들기",4],["버스 나눠 쓰기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["메모리",15-S.scr+"칸",0],["화면",`8 × ${S.scr}점`,1]]; if(s===1) return [["7번 읽은 횟수",S.pl+"번",1],["단추",S.btn?"눌림":"뗌",0]]; if(s===2) return [["쓸 값",S.px,1],["주소",8+S.row+"번",0]];
      if(s===3){ const [w,h]=RES[S.res]; return [["화면 메모리",sizeB(w*h*BPP[S.bpp]/8),1],["1초에 60번 그리면",sizeB(w*h*BPP[S.bpp]/8*60)+"/초",0]]; }
      if(s===4){ const p=poll(S.pk); return [["10초 동안 확인",num(p.checks)+"번",0],["헛걸음",pct(1-p.n/p.checks),1]]; }
      if(s===5) return [["PC",S.q.pc,0],["0번 칸 (평소 일)",S.q.m[0],0],["2번 칸 (눌린 수)",S.q.m[2],1]];
      return [["읽은 값",S.bd?"엉킴":S.bus?"1":"5",1]]; },
    steps:[
      {n:"메모리 지도",k:"직접 해보기",h:"주소 16개를 나눠 써요",
       b:`<p>주소가 16개뿐인 이 CPU는 몇 개를 장치에 내줘요. 그 주소에 쓰면 <b>화면</b>으로, 읽으면 <b>단추</b>에서 값이 와요. 이 나눔표가 <b>메모리 지도</b>예요.</p>`,
       c:S=>ctl(range("화면에 줄 주소","scr",S.scr,0,8,1,S.scr+"개","0개","8개"))+`<p>메모리 <b>${15-S.scr}칸</b>, 단추 1칸, 화면 ${S.scr}칸이에요. 화면 한 칸이 점 8개라 8 × ${S.scr} 점을 그려요.${S.scr===0?" 화면이 없어요.":S.scr===8?" 이 레슨은 이렇게 나눠 쓸게요.":""}</p>`,
       r:`실제 컴퓨터도 주소의 일부를 장치에 내줘요. 주소가 64칸쯤이라 남는 자리가 아주 넉넉해요.`,
       scene:S=>{ const ram=15-S.scr, own=i=>i<ram?0:i===ram?1:2, B=seq(16,i=>({id:"ad"+i,x:-360+(i%4)*56,y:-110+Math.floor(i/4)*56,z:0,w:48,d:48,h:own(i)?16:8,top:String(i),ts:18,tone:["","acc","sun"][own(i)]}));
         const cpu=part("chip","mem",120,-170,{w:92,d:92,text:"메모리",fs:17,m:"steel"}), btn=part("logic4Button","btn",120,0,{on:0}), scr=part("logic4Screen","scr",140,175,{px:[0x3c,0x42,0xa5,0x81,0xa5,0x99,0x42,0x3c],rows:S.scr});
         return {B:[...B,cpu,btn,scr],L:[under(cpu,`메모리 ${ram}칸`),under(btn,`단추 ${ram}번`,{tone:"acc"}),above(scr,S.scr?`화면 ${ram+1}~15번`:"화면 없음",{tone:"sun",dy:-18}),{id:"lad",x:-276,y:-110,z:0,dy:-66,text:"주소 0~15",tone:"mute"}]}; }},
      {n:"단추 읽기",k:"직접 해보기",h:"누를 때까지 다시 읽어요",
       b:`<p>프로그램은 7번 주소를 읽고, 0이면 다시 읽어요. 단추를 누르면 7번에서 1이 와서 다음 줄로 넘어가 화면에 점을 찍어요.</p>`,
       c:S=>ctl(`<div class="picks">${act("btn",S.btn?"단추에서 손 떼기":"단추 누르기")}${playBtn("wt","시계 돌리기",220)}${act("wreset","처음부터",1)}</div>`)+`<p>${S.w.halt?`단추 값 1을 읽고 화면 첫 줄에 점 4개를 찍었어요. 그때까지 7번을 <b>${S.pl}번</b> 읽었어요.`:S.w.ph<0?"시계를 돌리고 단추를 눌러 보세요.":S.btn?"단추가 눌려 있어요. 다음에 7번을 읽으면 1이 와요.":`아직 0이라 다시 읽어요. 지금까지 <b>${S.pl}번</b>.`}</p>`,
       r:`키보드의 키도 처음에는 이렇게 ‘눌렸나?’를 읽는 데서 시작해요.`,
       scene:S=>withProg(WAIT,S.w,{btn:S.btn})},
      {n:"화면에 쓰기",k:"직접 해보기",h:"8~15번이 화면 여덟 줄이에요",
       b:`<p>한 줄은 점 8개로, 한 칸의 여덟 비트와 짝이에요. <b>1인 비트</b>의 점이 켜져요.</p>`,
       c:S=>ctl(bitBtns("A의 여덟 칸","px",S.px)+range("저장할 주소","row",S.row,0,7,1,8+S.row+"번","8번","15번")+`<div class="picks">${act("put",`저장 ${8+S.row}번`)}${act("clr","화면 지우기",1)}</div>`)+`<p>${bin(S.px,8)} = <b>${S.px}</b>. 점이 ${seq(8,i=>S.px>>i&1).filter(Boolean).length}개 켜져요.</p>`,
       r:`점마다 메모리를 짝지은 곳이 프레임 버퍼예요.`,
       scene:S=>{ const d=devs({...start(ZERO),m:[...ZERO.slice(0,8),...S.sc]},{row:S.row,busy:1,a:S.px}); d.W[2].flow=go2(1.1,"sun",2); return d; }},
      {n:"화면 메모리",k:"직접 해보기",h:"점이 많으면 메모리도 많이",legend:"점마다 정한 비트 수만큼 메모리를 쓴다고 보고 계산했어요.",
       b:`<p>화면의 모든 점은 메모리에 적혀 있어요. 필요한 양은 <b>가로 × 세로 × 점 하나의 비트</b>예요. 8비트가 1바이트예요.</p>`,
       c:S=>{ const [w,h]=RES[S.res], v=w*h*BPP[S.bpp]/8; return ctl(picks("화면","res",RES.map(r=>r.join(" × ")),S.res)+picks("점 하나","bpp",["1비트","8비트 (256색)","24비트"],S.bpp))+`<p>${num(w)} × ${num(h)} × ${BPP[S.bpp]} ÷ 8 = <b>${sizeB(v)}</b>. 1초에 60번 새로 그리면 초당 ${sizeB(v*60)}를 옮겨요.</p>`; },
       r:`24비트는 빨강, 초록, 파랑을 8비트씩 섞어요. 큰 화면은 그래픽 칩이 맡을 때가 많아요.`,
       scene:S=>{ const v=RES.map(([w,h])=>w*h*BPP[S.bpp]/8), B=chart(v.map(x=>Math.log10(x)+1),{sp:150,w:80,d:70,unit:22,id:"fb",tone:i=>i===S.res?"sun":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${RES[i].join("×")} ${sizeB(v[i])}`,{tone:i===S.res?"sun":"mute"}))}; }},
      {n:"계속 묻기",k:"직접 해보기",h:"자꾸 물으면 헛걸음이 많아요",legend:"1초에 두 번쯤 제멋대로 누른다고 보고 10초 동안 계산했어요.",
       b:`<p>단추가 눌렸는지 계속 읽는 방법을 <b>폴링</b>이라고 해요. 자주 볼수록 빨리 알지만, 거의 다 ‘안 눌림’을 확인하는 헛걸음이에요.</p>`,
       c:S=>{ const p=poll(S.pk); return ctl(range("몇 ms마다 볼까요?","pk",S.pk,0,6,1,POLL[S.pk]+"ms","1ms","100ms"))+`<p>10초에 ${num(p.checks)}번 봤는데 눌린 건 ${p.n}번이라 <b>${pct(1-p.n/p.checks)}</b>가 헛걸음이에요. 알아채기까지 평균 ${p.late.toFixed(1)}ms 늦어요.</p>`; },
       r:`할 일이 없는 CPU라면 폴링도 괜찮아요. 아주 빠른 장치는 일부러 폴링을 쓰기도 해요.`,
       scene:S=>{ const p=poll(S.pk), btn=part("logic4Button","btn",-250,-60,{on:1}), b1=part("bar","w1",40,0,{h:8+Math.log10(p.checks-p.n)*40,m:"steel",grow:1}), b2=part("bar","w2",190,0,{h:8+Math.log10(p.n)*40,m:"sun",grow:1});
         return {B:[btn,b1,b2],L:[under(btn,"7번 단추"),above(b1,`헛걸음 ${num(p.checks-p.n)}번`,{tone:"mute"}),above(b2,`찾음 ${p.n}번`,{tone:"sun"}),under(b1,"높이는 10배씩 커지는 눈금"),{id:"pk",x:-250,y:-60,z:52,dy:-30,text:`${POLL[S.pk]}ms마다 확인`,tone:"sun"}],W:[{...link(btn,b1,{at:-100}),flow:go2(Math.max(.4,POLL[S.pk]/40),"sun",3)}]}; }},
      {n:"끼어들기",k:"직접 해보기",h:"장치가 먼저 손을 들어요",
       b:`<p>단추가 눌리면 장치가 CPU에 <b>끼어들기</b> 신호를 보내요. CPU는 하던 명령을 마치고, 돌아올 번호를 적어 둔 뒤 4번 줄로 가요.</p>`,
       c:S=>ctl(`<div class="picks">${playBtn("qt","시계 돌리기",260)}${act("qt","한 박자",1)}${act("qbtn","단추 누르기")}${act("qreset","처음부터",1)}</div>`)+(S.q.irq?`<p>신호가 왔어요. 명령을 마치면 4번 줄로 가요.</p>`:S.q.ret>=0&&S.q.ph!==3?`<p>처리 프로그램을 도는 중이에요. 돌아가기를 만나면 ${S.q.ret}번 줄로 돌아가요.</p>`:now(S.q)),
       r:`실제 컴퓨터는 장치마다 끼어들기 번호가 있고 운영체제가 처리해요. 자세한 건 os 앱에서 다뤄요.`,
       scene:S=>{ const d=withProg(IRQP,S.q,{btn:S.q.irq,hand:1}), cpu=d.B[0], btn=d.B[2]; d.B.push({id:"ret",x:-200,y:110,z:0,w:120,d:50,h:20,face:"돌아올 곳",fs:14,top:S.q.ret<0?"–":String(S.q.ret),ts:22,tone:S.q.ret>=0?"acc":""});
         d.W.push({p:[[btn.x,btn.y+btn.d/2,40],[cpu.x+cpu.w,cpu.y+cpu.d/2,40]],tone:S.q.irq?"bad":"mute",arrow:S.q.irq?1:0}); return d; }},
      {n:"선 나눠 쓰기",k:"직접 해보기",h:"한 줄에 둘이 말하면 엉켜요",
       b:`<p>CPU와 장치들은 데이터 선 한 묶음(<b>버스</b>)을 같이 써요. 주소를 보고 디코더가 <b>한 장치만</b> 선에 값을 올리게 해요.</p>`,
       c:S=>ctl(picks("읽을 주소","bus",["3번 (메모리)","7번 (단추)"],S.bus)+picks("디코더","bd",["제대로","고장: 둘 다 켬"],S.bd))+`<p>${S.bd?"메모리는 5를, 단추는 1을 올려서 선끼리 싸워요. 값을 믿을 수 없고 전기도 새요.":S.bus?"단추 쪽 문만 열려서 버스에 <b>1</b>이 실려요.":"메모리 쪽 문만 열려서 버스에 <b>5</b>가 실려요."}</p>`,
       r:`값을 올리지 않는 장치는 선에서 아예 손을 떼는 회로를 써요. 자세한 건 circuit 앱의 버스 레슨에서 봐요.`,
       scene:S=>{ const om=S.bd||!S.bus, ob=S.bd||S.bus, cpu=part("chip","cpu",-280,60,{w:110,d:110,text:"CPU",fs:22,m:"steel"}), mem=part("chip","mem",-20,-150,{w:92,d:92,text:"메모리",fs:17,m:om?"sun":"steel"}), btn=part("logic4Button","btn",170,-150,{on:ob});
         const g=(id,x,o)=>({id,x:x-36,y:-50,z:0,w:72,d:50,h:24,face:"문",fs:16,top:o?"열림":"닫힘",ts:14,tone:o?"acc":"dark"}), dec={id:"dec",x:20,y:150,z:0,w:160,d:60,h:30,face:"주소 디코더",fs:17,tone:"dark"};
         const bt=S.bd?"bad":"sun", W=[{p:[[-215,60,2],[260,60,2]],tone:bt,arrow:0},wire(om,[-20,-104],[-20,-50]),wire(om,[-20,0],[-20,60]),wire(ob,[170,-112],[170,-50]),wire(ob,[170,0],[170,60]),wire(om,[60,150],[60,120],[-20,120],[-20,0]),wire(ob,[140,150],[140,120],[170,120],[170,0])];
         return {B:[cpu,mem,btn,g("gm",-20,om),g("gb",170,ob),dec],W:lit(W),L:[under(mem,"3번 = 5"),under(btn,"7번 단추"),{id:"lbus",x:280,y:60,z:0,dy:16,text:S.bd?"값이 엉켰어요":`버스 = ${S.bus?1:5}`,tone:S.bd?"bad":"sun"}]}; }}
    ]};
})();

/* ═════════ 줄지어 일하기 ═════════ */
const PIPELINE=(()=>{
  const SG=["가","알","계","메","적"], SN=["가져오기","알아보기","계산","메모리","적기"], NUM="①②③④⑤⑥";
  // 명령마다 [가져오기 시작, 알아보기 시작, 계산 박자]. dep는 앞 명령 번호, ld는 메모리에서 불러오는 명령
  function sched(list,fw){ const R=[]; list.forEach((c,k)=>{ const p=R[k-1], f=c.f??(p?p.id:0); let id=Math.max(f+1,p?p.ex:0), ex=id+1;
    if(c.dep!==undefined){ const q=R[c.dep]; ex=Math.max(ex,fw?q.ex+(list[c.dep].ld?2:1):q.ex+3); } R.push({f,id,ex,mem:ex+1,wb:ex+2,cut:c.cut}); }); return R; }
  const cells=R=>R.map(r=>{ const c=[]; for(let t=r.f;t<r.id&&(!r.cut||t<=r.cut);t++) c.push([t,t===r.f?"가":"–",r.cut?"bad":t===r.f?"":"ghost"]); if(r.cut){ if(r.id<=r.cut) c.push([r.id,"알","bad"]); return c; }
    for(let t=r.id;t<r.ex;t++) c.push([t,t===r.id?"알":"–",t===r.id?"":"ghost"]); c.push([r.ex,"계","acc"],[r.mem,"메",""],[r.wb,"적","sun"]); return c; });
  const X=c=>-200+c*48, Y=k=>-95+k*48;
  function grid(R,names,o={}){ const B=[], rows=cells(R), n=o.cols??Math.max(...rows.flat().map(x=>x[0]))+1;
    names.forEach((t,k)=>B.push({id:"nm"+k,x:-360,y:Y(k)-18,z:0,w:126,d:36,h:12,top:t,ts:14,tone:R[k].cut?"ghost":""}));
    rows.forEach((cs,k)=>cs.forEach(([c,t,tone])=>{ if(c<(o.upto??99)) B.push({id:`c${k}_${c}`,x:X(c)-21,y:Y(k)-18,z:0,w:42,d:36,h:tone==="ghost"?2:8,top:t,ts:16,tone,delay:c*20}); }));
    for(let c=0;c<n;c++) B.push({id:"hd"+c,x:X(c)-21,y:Y(-1)-12,z:0,w:42,d:26,h:4,top:String(c+1),ts:13,tone:c<(o.upto??99)?"dark":"ghost"});
    return B; }
  const arrow=(a,b,on=1)=>({p:[[X(a[0]),Y(a[1]),12],[X(b[0]),Y(b[1]),12]],tone:on?"sun":"mute",arrow:1});
  const FIVE=sched(seq(5,()=>({})),1), TOT=FIVE.at(-1).wb+1;
  const stageAt=(r,c)=>c<r.f?-1:c<r.id?0:c<r.ex?1:c===r.ex?2:c===r.mem?3:c===r.wb?4:5;
  const hz=g=>sched(seq(5,k=>k===1+g?{dep:0}:{}),0), fwd=S=>sched(seq(5,k=>k===1?{dep:0}:k===0&&S.dk?{ld:1}:{}),S.fw);
  const br=tk=>tk?sched([{},{},{cut:3},{cut:3},{f:4}],1):FIVE, LOOPS=[10,100,1000];
  const BR=memo(w=>{ const r=rng(5); return seq(1000,i=>w?(r()<.5?1:0):(i%10===9?0:1)); });
  const guess=memo((w,k)=>{ let last=1, ctr=2, hit=0; const out=[]; for(const t of BR(w)){ const p=k===0?0:k===1?1:k===2?last:(ctr>=2?1:0); if(p===t) hit++; out.push(p); last=t; ctr=t?Math.min(3,ctr+1):Math.max(0,ctr-1); } return {hit,out}; });
  const KS=[1,2,3,4,5,6,8,10,12,15,18,22,26,30], per=k=>5/k+.3, tpi=k=>per(k)*(1+.05*(k-1)), best=KS.reduce((a,k)=>tpi(k)<tpi(a)?k:a,1);
  const LAUNDRY=[30,40,20], lt=(n,ov)=>ov?90+40*(n-1):90*n;
  return {id:"pipeline",title:"줄지어 일하기",sub:"명령 하나를 다섯 칸으로 나눠 여러 명령을 겹쳐서 처리해요.",legend:"칸마다 한 박자씩 걸린다고 본 작은 모형이에요.",key:"파이프라인 해저드 스톨 포워딩 분기 예측 플러시 단계",
    init:()=>({step:0,ln:4,ov:1,cy:0,gap:0,fw:1,dk:0,tk:1,lp:1,pw:0,pr:2,kk:6}), enter:S=>{ S.cy=0; },
    acts:{cy:S=>{ if(S.cy>=TOT){ S.cy=0; return; } S.cy++; if(S.cy>=TOT) return false; }, cy0:S=>{ S.cy=0; }},
    goals:[["겹쳐서 일하기",0],["다섯 칸 줄",1],["기다리는 빈 박자",2],["지름길로 넘기기",3],["건너뛰기와 짐작",4],["알맞은 칸 수",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["하나씩",lt(S.ln,0)+"분",0],["겹쳐서",lt(S.ln,1)+"분",1]]; if(s===1) return [["박자",S.cy+"번",1],["끝난 명령",FIVE.filter(r=>r.wb<S.cy).length+"개",0]];
      if(s===2){ const R=hz(S.gap); return [["빈 박자",R[1+S.gap].ex-(3+S.gap)+"개",1],["모두",R.at(-1).wb+1+"박자",0]]; } if(s===3){ const R=fwd(S); return [["빈 박자",R[1].ex-3+"개",1],["모두",R.at(-1).wb+1+"박자",0]]; }
      if(s===4) return [["버린 칸",S.tk?"2개":"0개",1],["되풀이 동안 버린 박자",S.tk?num(2*LOOPS[S.lp])+"개":"0개",0]];
      if(s===5){ const g=guess(S.pw,S.pr); return [["맞힌 비율",pct(g.hit/1000),1],["버린 박자",num((1000-g.hit)*2)+"개",0]]; }
      return [["한 박자",per(KS[S.kk]).toFixed(2)+"ns",0],["명령 하나 평균",tpi(KS[S.kk]).toFixed(2)+"ns",1]]; },
    steps:[
      {n:"빨래",k:"직접 해보기",h:"세 단계를 겹치면 빨라요",legend:"세탁 30분, 건조 40분, 개기 20분이라고 본 예시예요.",
       b:`<p>빨래는 세탁, 건조, 개기 세 단계예요. 첫 바구니가 건조기에 들어가면 세탁기가 놀아요. 그때 <b>다음 바구니를 돌리면</b> 어떨까요?</p>`,
       c:S=>ctl(range("빨래 바구니","ln",S.ln,1,6,1,S.ln+"개","1개","6개")+picks("방법","ov",["하나씩 끝내기","겹쳐서 하기"],S.ov))+`<p>하나씩 하면 ${lt(S.ln,0)}분, 겹치면 <b>${lt(S.ln,1)}분</b>이에요. ${S.ov?"가장 느린 건조기(40분)가 박자를 정해요.":"기계 둘은 늘 놀고 있어요."}</p>`,
       r:`이렇게 단계를 겹치는 것을 파이프라인이라고 해요. 바구니 하나가 끝나는 시간은 그대로고, 같은 시간에 끝내는 양이 늘어요.`,
       scene:S=>{ const tot=lt(S.ln,S.ov), k=520/Math.max(tot,1), B=[part("logic4Washer","wa",-250,-200,{on:1}),part("logic4Washer","dr",-110,-200,{on:1,kind:"dry"}),part("pad","fo",40,-200,{w:110,d:80,h:10})];
         B.push(part("pack","fo1",40,-200,{w:50,d:40,h:18,m:"acc"}));
         seq(S.ln,i=>{ let t=S.ov?i*40:i*90; LAUNDRY.forEach((d,j)=>{ if(S.ov&&j===0) t=i*40+(i?10:0)*0; const st=S.ov?(j===0?i*40:j===1?30+i*40:70+i*40):i*90+[0,30,70][j]; B.push({id:`l${i}_${j}`,x:-290+st*k,y:-90+i*42,z:0,w:Math.max(6,d*k-4),d:30,h:8,tone:["acc","sun",""][j],delay:i*40}); }); });
         return {B,L:[under(B[0],"세탁 30분"),under(B[1],"건조 40분"),under(B[2],"개기 20분"),{id:"lt",x:-290+tot*k,y:-90+(S.ln-1)*42,z:8,dy:-28,text:`${tot}분`,tone:"sun"}]}; }},
      {n:"다섯 칸",k:"직접 해보기",h:"박자마다 한 칸씩 나아가요",
       b:`<p>명령 처리를 <b>가져오기, 알아보기, 계산, 메모리, 적기</b> 다섯 칸으로 나눠요. 박자마다 모든 명령이 한 칸씩 나아가요.</p>`,
       c:S=>{ const inF=FIVE.filter(r=>{ const a=stageAt(r,S.cy-1); return a>=0&&a<5; }).length; return ctl(`<div class="picks">${playBtn("cy","시계 돌리기",700)}${act("cy","한 박자",1)}${act("cy0","처음부터",1)}</div>`)+`<p>${S.cy===0?"한 박자를 눌러 보세요.":S.cy>=TOT?`명령 5개를 <b>${TOT}박자</b>에 끝냈어요. 칸을 나누지 않고 하나씩 했다면 ${5*5}박자예요.`:`${S.cy}박자째: 명령 <b>${inF}개</b>가 동시에 칸을 하나씩 차지하고 있어요.`}</p>`; },
       r:`칸이 다섯이면 박자를 다섯 배쯤 빠르게 할 수 있어요. 실제 CPU는 이 줄을 더 잘게, 여러 줄로 둬요.`,
       scene:S=>{ const B=grid(FIVE,seq(5,k=>`${NUM[k]} 명령`),{upto:S.cy,cols:TOT}), sx=j=>-200+j*100;
         SN.forEach((t,j)=>B.push({id:"sl"+j,x:sx(j)-44,y:-222,z:0,w:88,d:44,h:24,face:t,fs:13,tone:"dark"}));
         FIVE.forEach((r,k)=>{ const a=stageAt(r,S.cy-1); if(a>=0&&a<5) B.push(part("pack","ib"+k,sx(a),-290,{w:56,d:44,h:36,m:["acc","sun","violet","green","bad"][k],text:NUM[k],fs:18})); });
         return {B,L:[]}; }},
      {n:"기다리기",k:"직접 해보기",h:"앞 결과가 없으면 멈춰 서요",
       b:`<p>뒤 명령이 ① 명령의 결과를 쓴다면? ①이 <b>적기</b>를 마쳐야 값이 생겨요. 그동안 뒤 명령은 알아보기 칸에서 멈춰 서고, 빈 박자가 생겨요.</p>`,
       c:S=>{ const R=hz(S.gap), b=R[1+S.gap].ex-(3+S.gap); return ctl(picks("①의 결과를 쓰는 명령","gap",["②","③","④","⑤"],S.gap))+`<p>빈 박자 <b>${b}개</b>, 모두 ${R.at(-1).wb+1}박자예요. ${b?"사이가 벌어질수록 덜 기다려요.":"사이가 넉넉해서 기다리지 않아요."}</p>`; },
       r:`이렇게 앞 결과를 기다려야 하는 상황을 데이터 해저드라고 해요.`,
       scene:S=>{ const R=hz(S.gap), u=1+S.gap, B=grid(R,seq(5,k=>`${NUM[k]} ${k===0?"값 만들기":k===u?"그 값 쓰기":"다른 일"}`)); return {B,W:[arrow([R[0].wb,0],[R[u].ex,u])],L:[]}; }},
      {n:"지름길",k:"직접 해보기",h:"결과를 바로 옆으로 넘겨요",
       b:`<p>계산 칸의 값을 적기까지 기다리지 않고 <b>지름길 선</b>으로 다음 명령에 넘겨요. 메모리에서 불러온 값은 한 번 기다려요.</p>`,
       c:S=>{ const R=fwd(S), b=R[1].ex-3; return ctl(picks("지름길","fw",["없음","있음"],S.fw)+picks("① 명령","dk",["더하기","불러오기"],S.dk))+`<p>빈 박자 <b>${b}개</b>예요. ${S.fw?(S.dk?"불러온 값은 한 박자 늦게 나와요.":"계산이 끝나자마자 넘겨받아요."):"적기를 마칠 때까지 기다려요."}</p>`; },
       r:`이 지름길을 포워딩이라고 해요.`,
       scene:S=>{ const R=fwd(S), B=grid(R,seq(5,k=>`${NUM[k]} ${k===0?(S.dk?"불러오기":"더하기"):k===1?"그 값 쓰기":"다른 일"}`)), from=S.fw?(S.dk?R[0].mem:R[0].ex):R[0].wb; return {B,W:[arrow([from,0],[R[1].ex,1])],L:[]}; }},
      {n:"버리는 일",k:"직접 해보기",h:"건너뛰면 줄 선 명령을 버려요",
       b:`<p>② 건너뛰기 명령은 <b>계산</b> 칸에 가서야 갈지 말지 알아요. 그사이 뒤 두 명령을 벌써 가져왔어요. 건너뛰면 둘을 버리고 새로 가져와요.</p>`,
       c:S=>ctl(picks("② 명령이","tk",["안 건너뜀","건너뜀"],S.tk)+range("되풀이 횟수","lp",S.lp,0,2,1,num(LOOPS[S.lp])+"번","10번","1,000번"))+`<p>${S.tk?`칸 2개를 버려서 두 박자 손해예요. 되풀이마다 이렇게 건너뛰면 <b>${num(2*LOOPS[S.lp])}박자</b>를 버려요.`:"줄 선 명령을 그대로 써서 손해가 없어요."}</p>`,
       r:`버린 명령은 결과를 적기 전에 지워서 답은 틀리지 않아요. 시간만 손해예요.`,
       scene:S=>{ const R=br(S.tk), B=grid(R,S.tk?["① 더하기","② 건너뛰기","③ 버림","④ 버림","⑤ 건너뛴 곳"]:["① 더하기","② 건너뛰기","③ 다음 줄","④ 그다음","⑤ 그 뒤"],{cols:9}); return {B,W:S.tk?[arrow([R[1].ex,1],[R[4].f,4])]:[],L:[]}; }},
      {n:"짐작하기",k:"직접 해보기",h:"갈지 말지 미리 짐작해요",legend:"건너뛰기 1,000번을 흉내 내 계산했어요. 틀리면 2박자를 버려요.",
       b:`<p>기다리지 않고 <b>짐작해서</b> 미리 가져와요. 맞히면 손해가 없고 틀리면 버려요.</p>`,
       c:S=>{ const g=guess(S.pw,S.pr); return ctl(picks("건너뛰기 모양","pw",["10번 도는 되풀이","동전 던지기"],S.pw)+picks("짐작하는 법","pr",["늘 안 건너뜀","늘 건너뜀","지난번처럼","두 번 틀려야 바꿈"],S.pr))+`<p>1,000번 중 ${g.hit}번 맞혀서 <b>${pct(g.hit/1000)}</b>. ${S.pw?"제멋대로면 어떤 방법도 반쯤만 맞혀요.":S.pr===2?"되풀이를 나갈 때와 다시 들어올 때 두 번 틀려요.":S.pr===3?"한 번 틀려도 바로 바꾸지 않아서 다시 들어올 때 맞혀요.":""}</p>`; },
       r:`요즘 CPU는 지난 여러 번의 모양까지 기억해서 되풀이를 아주 잘 맞혀요.`,
       scene:S=>{ const a=BR(S.pw), g=guess(S.pw,S.pr), B=[]; for(let i=0;i<20;i++){ B.push({id:"ac"+i,x:-290+i*30,y:-60,z:0,w:24,d:30,h:a[i]?16:4,tone:a[i]?"acc":"",delay:i*15},{id:"pd"+i,x:-290+i*30,y:40,z:0,w:24,d:30,h:g.out[i]?16:4,tone:g.out[i]===a[i]?"sun":"bad",delay:i*15}); }
         return {B,L:[{id:"la",x:-320,y:-45,z:0,dy:-6,text:"실제",tone:"acc"},{id:"lp",x:-320,y:55,z:0,dy:-6,text:"짐작",tone:"sun"},{id:"lk",x:0,y:150,z:0,dy:0,text:"높은 칸은 건너뜀, 빨간 칸은 틀린 짐작",tone:"mute"}]}; }},
      {n:"너무 잘게",k:"직접 해보기",h:"칸을 늘리면 늘 빨라질까요?",legend:"회로 5ns, 칸 사이 0.3ns, 명령의 5%에서 짐작이 틀린다고 본 설명용 계산이에요.",
       b:`<p>칸을 잘게 나누면 박자는 빨라져요. 하지만 칸 사이마다 값을 붙잡는 시간이 더해지고, 짐작이 틀리면 <b>버리는 칸</b>도 많아져요.</p>`,
       c:S=>ctl(range("칸 수","kk",S.kk,0,KS.length-1,1,KS[S.kk]+"칸","1칸","30칸"))+`<p>한 박자 ${per(KS[S.kk]).toFixed(2)}ns, 버리는 칸까지 치면 명령 하나에 평균 <b>${tpi(KS[S.kk]).toFixed(2)}ns</b>예요. ${KS[S.kk]===best?"이 모형에서 가장 빨라요.":KS[S.kk]<best?"더 나눠도 좋아요.":"너무 잘게 나눠서 오히려 손해예요."}</p>`,
       r:`그래서 실제 CPU는 칸 수를 무작정 늘리지 않고, 박자와 버리는 일 사이에서 알맞은 수를 골라요.`,
       hud:null,
       scene:S=>{ const B=chart(KS.map(k=>1/tpi(k)),{sp:40,w:30,d:56,unit:110,id:"kk",tone:i=>i===S.kk?"sun":KS[i]===best?"green":"acc"}); return {B,L:[above(B[S.kk],`${KS[S.kk]}칸`,{tone:"sun"}),...(KS[S.kk]!==best?[under(B[KS.indexOf(best)],`가장 빠름 ${best}칸`,{tone:"ok"})]:[]),{id:"ly",x:-300,y:0,z:0,dy:40,text:"막대가 높을수록 빨라요",tone:"mute"}]}; }}
    ]};
})();

/* ═════════ 더 빠른 CPU ═════════ */
const FASTER=(()=>{
  const GH=[1,1.5,2,2.5,3,3.5,4,4.5,5], watt=f=>20*(f/2)**3;
  const avg=h=>h/100*1+(1-h/100)*101;
  const PAIRS=[[120,30],[200,50],[7,8],[90,90]];
  const DEP=[["서로 상관없음",seq(8,()=>-1)],["둘씩 이어짐",seq(8,i=>i%2?i-1:-1)],["줄줄이 이어짐",seq(8,i=>i-1)]], ALUS=[1,2,4];
  function issue(dep,k){ const at=[]; let c=0, used=0; dep.forEach(d=>{ const t=Math.max(c,d>=0?at[d]+1:0); if(t>c){ c=t; used=0; } if(used>=k){ c++; used=0; } at.push(c); used++; }); return at; }
  const EF=[.5,1,1.5,2,2.5,3,3.5,4], pw=f=>.6+.4*f**3, ej=f=>pw(f)*4/f, eBest=EF.reduce((a,f)=>ej(f)<ej(a)?f:a,EF[0]);
  // 우리가 만든 방식대로 센 NAND 수 (NOT 1, AND 2, OR 3, XOR 4, 전가산기 15, 플립플롭 9, 고르개 4)
  const FF=9, FA=2*4+2*2+3, HA=4+2, MX=4;
  const PARTS=[["계산기",8*FA+8*4,`전가산기 8개 × ${FA} + 뒤집개 8개 × 4`],["A 레지스터",8*FF,`플립플롭 8개 × ${FF}`],["명령 칸",8*FF,`플립플롭 8개 × ${FF}`],["PC와 +1",4*FF+4*HA+4*MX,`플립플롭 4개 × ${FF} + 반가산기 4개 × ${HA} + 고르개 4개 × ${MX}`],["메모리 16칸",128*(FF+MX)+(4+16*6)+8*15*MX,`칸 128개 × ${FF+MX} + 디코더 100 + 고르개 120개 × ${MX}`]];
  const TOTAL=PARTS.reduce((a,p)=>a+p[1],0);
  return {id:"faster",title:"더 빠른 CPU",sub:"박자만 올리지 않고 CPU를 빠르게 만드는 방법들을 살펴봐요.",legend:EX,key:"클럭 발열 전력 캐시 SIMD 슈퍼스칼라 무어의 법칙 트랜지스터 전압",
    init:()=>({step:0,gi:2,hit:90,simd:0,sd:0,sc:0,dp:0,al:1,yr:20,ei:2,pt:4}), enter:S=>{ S.sd=0; S.sc=0; },
    changed:(S,k)=>{ if(k==="simd"){ S.sd=0; S.sc=0; } },
    acts:{sgo:S=>{ if(S.sd>=4){ S.sd=0; S.sc=0; } if(S.simd){ S.sd=4; S.sc++; } else { S.sd++; S.sc++; } }, srs:S=>{ S.sd=0; S.sc=0; }},
    goals:[["박자를 올리면 생기는 열",0],["가까운 작은 메모리",1],["한 명령으로 여러 수",2],["계산 상자 여러 개",3],["두 해쯤마다 두 배라는 관찰",4],["빠르기와 전기 맞바꾸기",5],["NAND에서 CPU까지",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["박자",GH[S.gi]+"GHz",0],["전기",Math.round(watt(GH[S.gi]))+"W",1]]; if(s===1) return [["찾는 비율",S.hit+"%",0],["평균",avg(S.hit).toFixed(1)+"ns",1]];
      if(s===2) return [["실행한 명령",S.sc+"개",1],["더한 쌍",S.sd+"쌍",0]]; if(s===3){ const at=issue(DEP[S.dp][1],ALUS[S.al]); return [["계산기",ALUS[S.al]+"개",0],["걸린 박자",Math.max(...at)+1+"번",1]]; }
      if(s===4) return [["지난 해",S.yr+"년",0],["늘어난 배수",big(2**(S.yr/2))+"배",1]]; if(s===5){ const f=EF[S.ei]; return [["걸린 시간",(4/f).toFixed(1)+"초",0],["쓴 전기",ej(f).toFixed(1)+"J",1]]; }
      return [["모두",`NAND ${num(TOTAL)}개`,1]]; },
    steps:[
      {n:"열의 벽",k:"직접 해보기",h:"박자만 올리면 뜨거워져요",legend:"2GHz에서 20W라고 놓고, 전기가 빠르기의 세제곱으로 는다고 어림했어요.",
       b:`<p>박자를 빠르게 하려면 보통 전압도 올려야 해요. 바꿀 때 드는 전기는 <b>박자 × 전압²</b>에 비례해서, 어림하면 빠르기의 <b>세제곱</b>쯤으로 늘어요.</p>`,
       c:S=>{ const f=GH[S.gi], w=watt(f); return ctl(range("박자","gi",S.gi,0,GH.length-1,1,f+"GHz","1GHz","5GHz"))+`<p>2GHz의 ${num1(f/2)}배 빠르기에 전기는 <b>${num1((f/2)**3)}배</b>, 약 ${Math.round(w)}W예요. ${w>150?"손톱만 한 곳에서 이만큼 열이 나면 식히기가 아주 어려워요.":w>40?"큰 방열판과 팬이 필요해요.":"아직 식히기 쉬워요."}</p>`; },
       r:`2000년대 중반부터 박자를 올리는 속도가 느려지고, 대신 코어를 늘리는 쪽으로 바뀌었어요.`,
       scene:S=>{ const w=watt(GH[S.gi]), c=part("chip","cpu",-250,0,{w:120,d:120,text:"CPU",fs:24,m:w>150?"bad":w>40?"sun":"steel"}), B=chart(GH.map(watt),{x:-90,sp:46,w:34,d:56,unit:.55,id:"wt",tone:i=>i===S.gi?"sun":watt(GH[i])>150?"bad":"acc"}); return {B:[c,...B],L:[under(c,"CPU"),above(B[S.gi],`${GH[S.gi]}GHz ${Math.round(w)}W`,{tone:"sun"})]}; }},
      {n:"가까운 메모리",k:"직접 해보기",h:"자주 쓰는 값은 가까이 둬요",legend:"캐시 1ns, 메모리 100ns라고 본 설명용 값이에요.",
       b:`<p>메모리까지 다녀오는 데 박자 수백 번이 걸릴 수 있어요. CPU 바로 옆에 작고 빠른 <b>캐시</b>를 두고 자주 쓰는 값을 담아요.</p>`,
       c:S=>ctl(range("캐시에서 찾는 비율","hit",S.hit,50,99,1,S.hit+"%","50%","99%"))+`<p>${S.hit}번은 1ns, ${100-S.hit}번은 캐시를 보고 메모리까지 가서 101ns. 평균 <b>${avg(S.hit).toFixed(1)}ns</b>예요. ${S.hit>=90?"비율이 조금만 올라도 크게 빨라져요.":"메모리 쪽 시간이 평균을 끌어올려요."}</p>`,
       r:`캐시를 여러 층으로 두는 이야기와 실제 시간 차이는 os 앱에서 자세히 다뤄요.`,
       scene:S=>{ const c=part("chip","cpu",-260,0,{w:120,d:120,text:"CPU",fs:24,m:"steel"}), k=part("chip","cache",-80,0,{w:76,d:76,text:"캐시",fs:16,m:"sun"}), m=part("drawers","mem",210,0,{w:150,d:80,h:130,r:4,c:5}); return {B:[c,k,m],L:[above(c,`평균 ${avg(S.hit).toFixed(1)}ns`,{tone:"sun"}),under(k,`캐시 1ns · ${S.hit}%`,{tone:"sun"}),under(m,`메모리 100ns · ${100-S.hit}%`,{tone:"bad"})],W:[{...link(c,k),flow:go2(.7,"sun",4)},{...link(k,m),flow:go2(2.6,"bad",S.hit>=95?1:S.hit>=80?2:4)}]}; }},
      {n:"넷 한꺼번에",k:"직접 해보기",h:"한 명령으로 네 쌍을 더해요",
       b:`<p>사진의 점처럼 같은 계산을 많이 할 때는, 넓은 칸에 수 네 개를 나란히 담고 <b>한 명령으로 네 쌍을 함께</b> 더해요.</p>`,
       c:S=>ctl(picks("방식","simd",["하나씩","넷 한꺼번에"],S.simd)+GAP+act("sgo",S.sd>=4?"처음부터":"명령 하나 실행"))+`<p>명령 <b>${S.sc}개</b>로 ${S.sd}쌍을 더했어요. ${S.sd>=4?(S.simd?"한 명령으로 끝났어요!":"네 쌍에 명령 네 개가 들었어요."):"눌러서 실행해 보세요."}</p>`,
       r:`이런 명령을 SIMD라고 해요. 사진, 소리, 인공지능 계산에 많이 써요.`,
       scene:S=>{ const B=[], lx=i=>-210+i*130; PAIRS.forEach(([a,b],i)=>{ const r=addBits(a,b,8).out, on=S.simd?S.sd>=4:i===S.sd-1, dn=i<S.sd; B.push({id:"va"+i,x:lx(i)-45,y:-190,z:0,w:90,d:46,h:22,top:String(a),ts:20,tone:""},{id:"vb"+i,x:lx(i)-45,y:-120,z:0,w:90,d:46,h:22,top:String(b),ts:20,tone:""},{id:"vr"+i,x:lx(i)-45,y:110,z:0,w:90,d:46,h:dn?24:4,top:dn?String(r):"",ts:20,tone:dn?"sun":"ghost"}); if(!S.simd) B.push({id:"ad"+i,x:lx(i)-45,y:-20,z:0,w:90,d:70,h:34,face:"더하기",fs:16,tone:on?"acc":"dark"}); });
         if(S.simd) B.push({id:"ad0",x:lx(0)-45,y:-20,z:0,w:480,d:70,h:34,face:"넓은 계산기",fs:20,tone:S.sd>=4?"acc":"dark"});
         return {B,W:lit(PAIRS.flatMap((_,i)=>[wire(i<S.sd,[lx(i),-74],[lx(i),-20]),wire(i<S.sd,[lx(i),50],[lx(i),110])])),L:[]}; }},
      {n:"계산기 여럿",k:"직접 해보기",h:"상관없는 일은 함께 해요",
       b:`<p>계산기를 여러 개 두면 상관없는 명령을 한 박자에 함께 해요. 앞 결과가 필요하면 <b>기다려야</b> 해요.</p>`,
       c:S=>{ const at=issue(DEP[S.dp][1],ALUS[S.al]), n=Math.max(...at)+1; return ctl(picks("명령 8개의 관계","dp",DEP.map(d=>d[0]),S.dp)+picks("계산기 수","al",["1개","2개","4개"],S.al))+`<p><b>${n}박자</b>에 끝나요. ${S.dp===2?"줄줄이 이어진 일은 계산기를 늘려도 그대로예요.":n===8?"계산기가 하나라 한 박자에 하나씩이에요.":"계산기를 늘린 만큼 빨라졌어요."}</p>`; },
       r:`실제 CPU는 순서를 바꿔서라도 할 수 있는 명령을 먼저 해요. 코어 이야기는 os 앱에서 해요.`,
       scene:S=>{ const at=issue(DEP[S.dp][1],ALUS[S.al]), slot={}, B=[]; seq(4,r=>B.push({id:"al"+r,x:-330,y:-150+r*76,z:0,w:90,d:56,h:r<ALUS[S.al]?20:4,face:r<ALUS[S.al]?"계산기":"",fs:14,tone:r<ALUS[S.al]?"dark":"ghost"}));
         at.forEach((c,i)=>{ const r=slot[c]=(slot[c]??-1)+1; B.push(part("pack","q"+i,-170+c*62,-122+r*76,{w:48,d:44,h:30,m:DEP[S.dp][1][i]>=0?"sun":"acc",text:String(i+1),fs:16})); });
         return {B,L:[{id:"lt",x:-170+Math.max(...at)*62,y:-150,z:0,dy:-40,text:`${Math.max(...at)+1}박자`,tone:"sun"}]}; }},
      {n:"늘어 온 흐름",k:"직접 해보기",h:"두 해쯤마다 두 배라는 관찰",legend:"처음을 1로 놓고 두 해마다 두 배로 계산했어요. 막대 높이는 한 칸에 두 배씩 커지는 눈금이에요.",
       b:`<p>칩 하나에 넣는 트랜지스터 수가 <b>두 해쯤마다 두 배</b>로 는다는 <b>관찰</b>이 있어요. 무어의 법칙이라 부르지만 자연법칙은 아니고, 오래 이어져 온 흐름이에요.</p>`,
       c:S=>ctl(range("지난 햇수","yr",S.yr,0,40,2,S.yr+"년","0년","40년"))+`<p>${S.yr}년이면 2를 ${S.yr/2}번 곱해서 <b>${big(2**(S.yr/2))}배</b>예요. ${S.yr>=20?"작은 차이도 오래 쌓이면 엄청나게 커져요.":"아직은 천천히 커지는 것처럼 보여요."}</p>`,
       r:`요즘은 두 배가 되기까지 더 오래 걸린다는 말이 많아요. 그래서 칩을 쌓거나 여러 조각을 잇는 방법도 써요.`,
       scene:S=>{ const B=chart(seq(21,i=>i),{sp:28,w:22,d:50,unit:8,min:6,id:"my",lag:15,tone:i=>i*2===S.yr?"sun":i*2<S.yr?"acc":"steel"}); return {B,L:[above(B[S.yr/2],`${big(2**(S.yr/2))}배`,{tone:"sun"}),under(B[0],"처음"),under(B[20],"40년 뒤",{dy:40})]}; }},
      {n:"빠르기와 전기",k:"직접 해보기",h:"빨리 끝낼까, 천천히 할까",legend:"새는 전기 0.6W에 박자에 따른 전기를 세제곱으로 어림한 설명용 값이에요.",
       b:`<p>같은 일을 박자를 낮춰 천천히 하면 전기를 덜 써요. 하지만 너무 느리면 켜져 있는 동안 <b>새는 전기</b>가 쌓여서 오히려 손해예요.</p>`,
       c:S=>{ const f=EF[S.ei]; return ctl(range("박자","ei",S.ei,0,EF.length-1,1,f+"GHz","0.5GHz","4GHz"))+`<p>${(4/f).toFixed(1)}초 걸리고 <b>${ej(f).toFixed(1)}J</b>을 써요. ${f===eBest?"이 일에는 가장 알뜰해요.":f>eBest?"빨리 끝나지만 전기를 많이 써요.":"느려서 새는 전기가 쌓였어요."}</p>`; },
       r:`휴대폰은 일의 양에 따라 박자와 전압을 수시로 바꾸고, 큰 코어와 작은 코어를 섞어 쓰기도 해요.`,
       scene:S=>{ const B=chart(EF.map(ej),{sp:64,w:46,d:60,unit:6,id:"ej",tone:i=>i===S.ei?"sun":EF[i]===eBest?"green":"acc"}); return {B,L:[above(B[S.ei],`${EF[S.ei]}GHz ${ej(EF[S.ei]).toFixed(1)}J`,{tone:"sun"}),...(EF[S.ei]!==eBest?[under(B[EF.indexOf(eBest)],"가장 알뜰",{tone:"ok"})]:[])]}; }},
      {n:"다시 보기",k:"직접 해보기",h:"NAND 몇 개면 이 CPU가 될까요?",legend:"이 앱에서 만든 방식대로 센 값이에요. 제어 회로와 프로그램 칸은 뺐어요.",
       b:`<p>NAND 하나에서 게이트, 더하기, 기억, CPU까지 왔어요. 우리가 만든 방식대로 이 작은 CPU에 드는 <b>NAND 수</b>를 세어 볼게요.</p>`,
       c:S=>ctl(picks("부품","pt",PARTS.map(p=>p[0]),S.pt))+`<p><b>${PARTS[S.pt][0]}</b>: ${PARTS[S.pt][2]} = NAND ${num(PARTS[S.pt][1])}개</p><p>모두 NAND ${num(TOTAL)}개, 트랜지스터로는 ${num(TOTAL*4)}개쯤이에요.</p>`,
       r:`작은 CPU에서도 NAND 대부분이 기억하는 칸이에요. 실제 칩도 넓은 자리를 캐시가 차지해요.`,
       scene:S=>{ const B=PARTS.map(([t,n],i)=>({...part("bar","np"+i,-240+i*120,0,{w:80,d:70,h:6+Math.sqrt(n)*3.6,m:i===S.pt?"sun":i===4?"violet":"acc",grow:1,delay:i*60}),hit:["pt",i]})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${PARTS[i][0]} ${num(PARTS[i][1])}`,{tone:i===S.pt?"sun":"mute"}))}; }}
    ]};
})();

return [ISA,JUMP,DEVICE,PIPELINE,FASTER];
})();
