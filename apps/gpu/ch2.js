"use strict";
/* ═════════ 2장 워프와 실행 방식 ═════════ */
/* 새 부품 세 가지: 스레드 한 칸, 워프(32칸 막대), 자원 통 */
{
  // 스레드: 낮은 칸. 쉬는 칸(st:"off")은 납작한 회색이에요.
  ART.gpu2Thr=(w,d,h,o)=>{ const off=o.st==="off", m=mat(o,"acc"), H=off?Math.min(h,7):h;
    const dark=off||o.m==="sun"||o.m==="white";
    let s=cube(0,0,0,w,d,H,m)+onT(w*.1,d*.1,w*.8,d*.8,H,"rgba(255,255,255,.2)");
    if(o.text!==undefined&&o.text!=="") s+=word(o.text,"T",w/2,d/2,H,o.fs||Math.min(20,w*.46),dark?"#1c2940":"#fff");
    else s+=line([[w*.24,d*.62,H],[w*.4,d*.34,H],[w*.6,d*.66,H],[w*.76,d*.38,H]],off?"#6b7280":dark?"#1c2940":"#fff",2.2);
    return s; };
  // 워프: 판 위에 불 32개. cells의 글자: a 파랑, s 노랑, g 초록, b 빨강, 0 빈 자리
  ART.gpu2Warp=(w,d,h,o)=>{ const n=32, cw=(w-12)/n, col={a:"#6ea8ff",s:"#ffc94d",g:"#5fe08a",b:"#ff6b57","0":"#56627a"};
    let s=cube(0,0,0,w,d,h,o.st==="off"?MAT.off:o.st==="run"?MAT.acc:MAT.navy);
    const cells=o.cells||"a".repeat(n);
    for(let i=0;i<n;i++) s+=onT(6+i*cw+cw*.12,d*.2,cw*.76,d*.6,h,col[cells[i]||"0"]);
    if(o.sel>=0) s+=cube(6+o.sel*cw,d*.1,h,cw,d*.8,14,MAT.sun);
    return s; };
  // 자원 통: fill(0~1)만큼 차 있는 유리 통
  ART.gpu2Tank=(w,d,h,o)=>{ const f=Math.max(0,Math.min(1,o.fill||0)), H=f*(h-4);
    let s=cube(0,0,0,w,d,4,MAT.steel);
    if(H>0) s+=cube(3,3,4,w-6,d-6,H,MAT[o.m||"acc"]);
    s+=onF(0,4,w,h-4,d,"rgba(150,190,235,.18)")+onR(0,4,d,h-4,w,"rgba(150,190,235,.28)");
    for(const q of [[0,d],[w,d],[w,0]]) s+=line([[q[0],q[1],4],[q[0],q[1],h]],"var(--outline)",1.6);
    s+=line([[0,0,h],[w,0,h],[w,d,h],[0,d,h],[0,0,h]],"var(--outline)",1.6);
    for(const k of [.25,.5,.75]) s+=line([[w*.06,d,4+k*(h-4)],[w*.22,d,4+k*(h-4)]],"var(--outline)",1.4);
    return s; };
  SIZE.gpu2Thr=[34,34,18]; SIZE.gpu2Warp=[270,40,14]; SIZE.gpu2Tank=[90,90,150];
}

/* ───────── 워프 ───────── */
const WARPUNIT=(()=>{
  const W=n=>Math.ceil(n/32), cellsOf=n=>"a".repeat(n)+"0".repeat(32-n);
  const thr=(id,x,y,o={})=>part("gpu2Thr",id,x,y,o);
  const A=[3,1,4,1,5,9,2,6], B=[2,7,1,8,2,8,1,8];
  const CODE=["x = a[i];","y = b[i];","z = x + y;","c[i] = z;"];
  const PICK=[100,128,200,256];
  return {id:"warp",title:"워프: 32명이 한 몸처럼",sub:"GPU는 스레드를 32개씩 묶어 함께 움직여요.",legend:SIM,key:"warp SIMT SIMD lane 레인 블록 크기",
    init:()=>({step:0,t:40,size:256,few:48,pc:0,pick:0}), enter:S=>{ S.pc=0; },
    acts:{run:S=>{ S.pc=(S.pc+1)%5; }},
    goals:[["32개씩 묶기",0],["번호로 워프 찾기",1],["워프 수 계산",2],["빈 자리의 낭비",3],["같은 명령을 함께",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["블록 크기","64개",0],["워프","2개",1]];
      if(s===1) return [["워프 번호",Math.floor(S.t/32)+"번",1],["워프 안 자리",S.t%32+"번",1]];
      if(s===2) return [["블록 크기",S.size+"개",0],["워프",W(S.size)+"개",1]];
      if(s===3) return [["일하는 자리",S.few+" / "+W(S.few)*32,0],["자리 사용률",pct(S.few/(W(S.few)*32)),1]];
      if(s===4) return [["실행한 명령",S.pc+" / 4",0],["함께 움직인 레인","8개",1]];
      if(s===5) return [["명령","하나",0],["데이터","여러 개",1]];
      const n=PICK[S.pick]; return [["블록당 빈 자리",W(n)*32-n+"개",1],["자리 사용률",pct(n/(W(n)*32)),0]]; },
    steps:[
      {n:"32명",k:"개념",h:"스레드는 32개씩 한 팀이에요",
       b:`<p>줄넘기 팀처럼 32명이 같은 박자에 움직여요. 이 팀이 <b>워프</b>예요.</p><p>블록의 스레드는 번호 순서대로 32개씩 워프가 돼요.</p>`,
       r:`32는 NVIDIA GPU의 값이에요. 다른 회사는 묶음 크기가 다를 수 있어요.`,
       scene:()=>{ const Bx=[], L=[]; [0,1].forEach(k=>{ seq(32,i=>Bx.push(thr("t"+(k*32+i),(i%8-3.5)*38,(k?95:-95)+(Math.floor(i/8)-1.5)*38,{m:k?"sun":"acc",text:String(k*32+i),delay:i*8}))); L.push({id:"w"+k,x:205,y:k?95:-95,z:0,dy:0,text:`워프 ${k}`,tone:k?"sun":""}); }); return {B:Bx,L}; }},
      {n:"번호 묶기",k:"직접 해보기",h:"내 번호는 몇 번 워프일까요?",
       b:`<p>번호를 32로 <b>나눈 몫</b>이 워프 번호, <b>나머지</b>가 워프 안의 자리예요. 이 자리를 <b>레인</b>이라고 해요.</p>`,
       c:S=>ctl(range("스레드 번호","t",S.t,0,127,1,S.t+"번","0","127"))+`<p>${S.t} ÷ 32는 몫 <b>${Math.floor(S.t/32)}</b>, 나머지 <b>${S.t%32}</b>. 워프 ${Math.floor(S.t/32)}의 레인 ${S.t%32}예요.</p>`,
       r:`2차원 블록은 x + y × 너비로 한 줄 번호를 만든 뒤 32개씩 끊어요.`,
       scene:S=>{ const k=Math.floor(S.t/32), v=seq(4,i=>part("gpu2Warp","wp"+i,0,(i-1.5)*85,{cells:(i===k?"a":"0").repeat(32),sel:i===k?S.t%32:-1})); return {B:v,L:v.map((b,i)=>({id:"n"+i,x:200,y:(i-1.5)*85,z:0,dy:0,text:`워프 ${i} · ${i*32}~${i*32+31}`,tone:i===k?"sun":"mute"})),V:[[0,0,60]]}; }},
      {n:"워프 수",k:"직접 해보기",h:"블록 하나에 워프가 몇 개?",
       b:`<p>워프 수는 <b>블록 크기 ÷ 32를 올림</b>한 값이에요. 남는 스레드가 1개뿐이어도 워프 하나를 통째로 써요.</p>`,
       c:S=>ctl(range("블록 크기","size",S.size,16,512,16,S.size+"개","16","512"))+`<p>${S.size} ÷ 32를 올림하면 <b>${W(S.size)}개</b>예요. ${S.size%32?`마지막 워프에는 ${S.size%32}개만 들어 있어요.`:"모든 워프가 꽉 찼어요."}</p>`,
       r:`블록 하나의 크기에는 한계가 있어요. 보통 1024개까지예요.`,
       scene:S=>{ const n=W(S.size), v=seq(n,i=>part("gpu2Warp","wp"+i,(i<8?-150:150),(i%8-3.5)*54,{cells:cellsOf(Math.min(32,S.size-i*32))})); return {B:v,L:[{id:"sum",x:-150,y:-260,z:0,dy:0,text:`워프 ${n}개`,tone:"sun"}],V:[[-285,-216,0],[285,216,0],[-285,216,0],[285,-216,0]]}; }},
      {n:"반쪽 워프",k:"직접 해보기",h:"빈 자리도 자리를 차지해요",
       b:`<p>덜 찬 워프의 빈 레인은 아무 일도 안 해요. 그래도 명령은 32자리 몫으로 실행돼요.</p>`,
       c:S=>{ const n=W(S.few), e=n*32-S.few; return ctl(range("블록 크기","few",S.few,1,96,1,S.few+"개","1","96"))+`<p>워프 ${n}개의 자리 ${n*32}개 중 <b>${e}개</b>가 비었어요.${e?"":" 낭비가 없어요."}</p>`; },
       r:`그래서 블록 크기는 보통 32의 배수로 정해요.`,
       scene:S=>{ const n=W(S.few), Bx=[], L=[]; seq(n,k=>{ const y=(k-(n-1)/2)*105; seq(32,i=>{ const on=k*32+i<S.few; Bx.push(thr(`f${k}_${i}`,(i%16-7.5)*29,y+(Math.floor(i/16)-.5)*29,{w:25,d:25,h:16,st:on?"ok":"off",fs:11,text:on?String(k*32+i):""})); }); L.push({id:"w"+k,x:290,y,z:0,dy:0,text:`워프 ${k} · ${Math.min(32,S.few-k*32)}명`,tone:S.few-k*32<32?"bad":"ok"}); }); return {B:Bx,L,V:[[-240,-140,0],[240,140,0],[340,-105,0]]}; }},
      {n:"같은 줄",k:"직접 해보기",h:"같은 명령, 다른 데이터",
       b:`<p>워프는 코드의 <b>같은 줄</b>을 함께 가요. 값은 각자 달라요. 이 방식이 <b>SIMT</b>예요. (32개 중 8개만 그렸어요)</p>`,
       c:S=>ctl(act("run",S.pc===4?"처음부터":"다음 명령 실행"))+`<p>${CODE.map((c,i)=>i===S.pc-1?`<b>▶ <code>${c}</code></b>`:`<code>${c}</code>`).join("<br>")}</p>`,
       r:`스레드마다 자기 레지스터가 있어서 같은 이름 x에 다른 값이 담겨요.`,
       scene:S=>{ const chip=part("chip","dec",0,-150,{text:"명령",fs:22,m:"sun"}), v=seq(8,i=>{ const val=[i,A[i],B[i],A[i]+B[i],A[i]+B[i]][S.pc]; return thr("l"+i,(i-3.5)*66,40,{w:50,d:50,h:S.pc===4?30:20,m:S.pc===4?"green":"acc",text:String(val),fs:22}); });
         return {B:[chip,...v],W:v.map((b,i)=>({p:[[0,-100,2],[(i-3.5)*66,-60,2],[(i-3.5)*66,10,2]],tone:S.pc?"sun":"road",flow:S.pc?go2(1.2,"sun",1):null})),L:[above(chip,S.pc?CODE[S.pc-1]:"시작 전",{tone:"sun"}),{id:"v",x:0,y:105,z:0,dy:20,text:["칸 위 숫자는 i","숫자는 x","숫자는 y","숫자는 z","c에 저장했어요"][S.pc],tone:"mute"}]}; }},
      {n:"SIMD",k:"개념",h:"SIMD와 닮았지만 짜는 법이 달라요",
       b:`<p>parallel 앱의 <b>SIMD</b>는 긴 값 한 줄을 한 명령으로 다뤄요. SIMT는 <b>스레드 하나의 일</b>만 쓰면 GPU가 묶어 줘요.</p>`,
       r:`그래서 커널에는 보통 '32개 한꺼번에'라는 말이 없어요. 번호 하나를 맡는 코드만 써요.`,
       scene:()=>{ const me=part("person","one",-290,60,{h:70,w:44,d:44}), pk=seq(8,i=>part("pack","v"+i,-310+i*36,-60,{w:36,d:48,h:34,m:"card",text:String(A[i])})), v=seq(8,i=>thr("l"+i,130+(i%4)*55,-20+Math.floor(i/4)*95,{w:40,d:40,h:16,text:""})), men=seq(8,i=>({...part("person","m"+i,130+(i%4)*55,-20+Math.floor(i/4)*95,{w:20,d:20,h:36,m:"sun"}),z:16}));
         return {B:[me,...pk,...v,...men],L:[under(me,"SIMD: 긴 줄을 한 번에"),{id:"simt",x:215,y:75,z:0,dy:80,text:"SIMT: 각자 제 몫",tone:"sun"}]}; }},
      {n:"크기 고르기",k:"직접 해보기",h:"블록 크기를 골라 봐요",
       b:`<p>블록 크기 네 가지를 견줘요. 막대는 워프 자리 중 <b>실제로 일하는 비율</b>이에요.</p>`,
       c:S=>{ const n=PICK[S.pick], e=W(n)*32-n; return ctl(picks("블록 크기","pick",PICK.map(v=>v+"개"),S.pick))+`<p>워프 ${W(n)}개, 빈 자리 ${e}개. ${e?"32의 배수가 아니라서 마지막 워프가 덜 찼어요.":"32의 배수라서 꽉 찼어요."}</p>`; },
       r:`보통 128이나 256부터 시작해서 재 보며 바꿔요. 가장 좋은 크기는 커널마다 달라요.`,
       scene:S=>{ const u=PICK.map(n=>n/(W(n)*32)), v=u.map((r,i)=>part("gpu2Tank","k"+i,(i-1.5)*145,0,{fill:r,m:i===S.pick?"sun":"acc",w:76,d:76,h:170,hit:["pick",i]})); return {B:v,L:v.map((b,i)=>above(b,`${PICK[i]} → ${pct(u[i])}`,{tone:i===S.pick?"sun":"mute"}))}; }}
    ]};
})();

/* ───────── 분기 갈라짐 ───────── */
const DIVERGE=(()=>{
  const X=[5,-2,7,-1,-4,3,8,-6], TRUE=X.reduce((m,v,i)=>v>0?m|1<<i:m,0);
  const thr=(id,x,y,o={})=>part("gpu2Thr",id,x,y,o);
  const bits=m=>seq(8,i=>m>>i&1).reduce((a,b)=>a+b,0);
  const COND=["tid % 2 == 0","(tid / 32) % 2 == 0"];
  // 128개 자료: A의 비율을 정하고 섞거나 종류별로 모아요
  const data=memo((ratio,sorted)=>{ const na=Math.round(128*ratio/100), a=seq(128,i=>i<na?"a":"s"); if(!sorted){ const r=rng(3); for(let i=127;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } } return seq(4,k=>a.slice(k*32,k*32+32).join("")); });
  const mixedW=c=>c.includes("a")&&c.includes("s");
  const LOOP=[[3,9,2,7,12,4,6,5],[7,8,7,6,8,7,7,8],[3,3,3,3,24,3,3,3]];
  const sum=a=>a.reduce((x,y)=>x+y,0);
  // 2048 스레드(워프 64개)가 p% 확률로 A 길을 가요
  const sim=memo(p=>{ const r=rng(11); return seq(64,()=>{ let k=0; for(let i=0;i<32;i++) if(r()*100<p) k++; return k===32?0:k===0?1:2; }); });
  return {id:"divergence",title:"분기가 갈라지면",sub:"같은 워프에서 if가 갈리면 두 길을 차례로 가요.",legend:SIM,key:"divergence 분기 마스크 활성 레인 if 반복문",
    init:()=>({step:0,pick:0,mask:0,show:0,ph:0,ta:8,tb:12,k:16,cond:0,sorted:0,ratio:50,loop:0,prob:50}),
    enter:S=>{ S.mask=S.show=S.ph=0; },
    changed:(S,k)=>{ if(k==="pick"){ S.mask^=1<<S.pick; S.show=0; } },
    acts:{answer:S=>{ S.mask=TRUE; S.show=1; }, clear:S=>{ S.mask=0; S.show=0; }},
    goals:[["마스크 칠하기",0],["두 길을 차례로",1],["실행 시간 계산",2],["갈라지지 않는 조건",3],["데이터 정리하기",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["칠한 레인",bits(S.mask)+"개",0],["맞게 판단한 레인",8-bits(S.mask^TRUE)+" / 8",1]];
      if(s===1) return [["지금",["조건 검사","if 길","else 길","다시 합침"][S.ph],1],["일하는 레인",[8,4,4,8][S.ph]+" / 8",0]];
      if(s===2) return [["워프 실행 시간",(S.k?S.ta:0)+(S.k<32?S.tb:0)+"사이클",1]];
      if(s===3) return [["워프 하나의 시간",S.cond?"길 하나":"두 길의 합",1],["갈라진 워프",S.cond?"0개":"2개",0]];
      if(s===4){ const n=data(S.ratio,S.sorted).filter(mixedW).length; return [["갈라진 워프",n+" / 4",1],["전체 시간",(4+n)*10+"사이클",0]]; }
      if(s===5){ const a=LOOP[S.loop]; return [["워프가 도는 횟수",Math.max(...a)+"번",1],["일한 비율",pct(sum(a)/(8*Math.max(...a))),0]]; }
      const v=sim(S.prob), m=v.filter(x=>x===2).length; return [["갈라진 워프",m+" / 64",1],["갈라짐 없을 때의",num1((64+m)/64)+"배 시간",0]]; },
    steps:[
      {n:"마스크",k:"직접 해보기",h:"if 안으로 들어갈 레인을 칠해요",
       b:`<p>코드는 <code>if (x[i] &gt; 0)</code>이에요. 참인 레인만 눌러 칠하세요. 이 참·거짓 표가 <b>마스크</b>예요.</p>`,
       c:S=>ctl(`<div class="lb">레인 번호 (그림의 칸을 눌러도 돼요)</div><div class="picks">${seq(8,i=>`<button type="button" data-set="pick" data-val="${i}" aria-pressed="${!!(S.mask>>i&1)}">${i}</button>`).join("")}</div>`+act("answer","정답 보기",1))+`<p>${S.mask===TRUE?"<b>맞아요!</b> x가 0보다 큰 레인만 켜졌어요.":bits(S.mask)?"칸 위의 x 값을 다시 살펴보세요.":"칸 위 숫자가 그 레인의 x 값이에요."}</p>`,
       r:`GPU는 이런 마스크로 이번 명령을 실행할 레인을 골라요. (32개 중 8개만 그렸어요)`,
       scene:S=>{ const v=X.map((x,i)=>{ const on=S.mask>>i&1; return thr("l"+i,(i-3.5)*68,0,{w:52,d:52,h:on?46:20,m:on?"sun":"white",text:String(x),fs:22,hit:["pick",i]}); }); return {B:v,L:v.map((b,i)=>({id:"n"+i,x:(i-3.5)*68,y:70,z:0,dy:12,text:String(i),tone:"mute"})),V:[[0,0,90]]}; }},
      {n:"차례로",k:"직접 해보기",h:"두 길은 동시에 못 가요",
       b:`<p>워프는 한 번에 한 명령만 받아요. 갈리면 <b>if 길을 먼저</b>, <b>else 길을 나중에</b> 가요. 그동안 나머지는 쉬어요.</p>`,
       c:S=>ctl(range("진행","ph",S.ph,0,3,1,["조건 검사","if 길","else 길","합침"][S.ph],"처음","끝"))+`<p>${["8개 레인이 x[i] &gt; 0을 함께 검사해요.","참인 4개만 일해요. 거짓인 4개는 <b>기다려요.</b>","이번엔 거짓인 4개가 일해요. 참이던 4개가 기다려요.","두 길이 끝나고 다시 8개가 함께 가요."][S.ph]}</p>`,
       r:`실제 순서는 다를 수 있고, 아주 짧은 if는 컴파일러가 분기 없이 바꾸기도 해요.`,
       scene:S=>{ const belts=[part("belt","ba",0,-115,{w:540,d:70,h:18}),part("belt","bb",0,115,{w:540,d:70,h:18})], v=X.map((x,i)=>{ const yes=x>0, go=S.ph===1&&yes||S.ph===2&&!yes, wait=S.ph===1&&!yes||S.ph===2&&yes; return {...thr("l"+i,(i-3.5)*66,go?(yes?-115:115):0,{w:44,d:44,h:22,m:S.ph===0||S.ph===3?"acc":"sun",st:wait?"off":"ok",text:String(i),fs:19}),z:go?18:0}; });
         return {B:[...belts,...v],L:[{id:"la",x:-330,y:-115,z:0,dy:0,text:"if 길",tone:S.ph===1?"sun":"mute"},{id:"lb",x:-330,y:115,z:0,dy:0,text:"else 길",tone:S.ph===2?"sun":"mute"}]}; }},
      {n:"시간은 합",k:"직접 해보기",h:"갈리면 두 길의 시간을 더해요",
       b:`<p>한 레인만 달라도 그 길은 실행해야 해요. 갈라진 워프의 시간은 <b>두 길의 합</b>이에요.</p>`,
       c:S=>{ const t=(S.k?S.ta:0)+(S.k<32?S.tb:0); return ctl(range("if로 가는 레인","k",S.k,0,32,1,S.k+"개","0","32")+range("if 길 길이","ta",S.ta,2,20,1,S.ta+"사이클","짧게","길게")+range("else 길 길이","tb",S.tb,2,20,1,S.tb+"사이클","짧게","길게"))+`<p>${S.k&&S.k<32?`갈라져서 ${S.ta} + ${S.tb} = <b>${t}사이클</b>이에요.`:`모두 같은 길이라 <b>${t}사이클</b>이면 끝나요.`}</p>`; },
       scene:S=>{ const B=[], L=[]; let x=-280; if(S.k){ const w=S.ta*14, b=part("pack","pa",x+w/2,0,{w,d:80,h:44,m:"sun"}); B.push(b); L.push(above(b,`if ${S.ta}`,{tone:"sun"})); x+=w+4; } if(S.k<32){ const w=S.tb*14, b=part("pack","pb",x+w/2,0,{w,d:80,h:44,m:"violet"}); B.push(b); L.push(under(b,`else ${S.tb}`)); }
         const lanes=part("gpu2Warp","wp",0,-130,{cells:"s".repeat(S.k)+"a".repeat(32-S.k)}); return {B:[lanes,...B],L:[above(lanes,`if ${S.k}개 · else ${32-S.k}개`,{tone:"mute"}),...L],V:[[-290,0,0],[300,0,0]]}; }},
      {n:"홀짝",k:"직접 해보기",h:"어떻게 갈리느냐가 중요해요",
       b:`<p>두 조건 모두 스레드의 절반이 if로 가요. 그런데 <b>워프 안에서</b> 갈리는지는 달라요.</p>`,
       c:S=>ctl(picks("조건","cond",COND,S.cond))+`<p>${S.cond?"워프 0은 모두 if, 워프 1은 모두 else예요. <b>워프마다 한 길</b>만 가요.":"워프마다 홀짝이 섞여요. <b>두 워프 모두 두 길</b>을 차례로 가요."}</p>`,
       r:`워프끼리는 서로 다른 길을 가도 괜찮아요. 갈라짐 비용은 한 워프 안에서 생겨요.`,
       scene:S=>{ const v=[0,1].map(k=>part("gpu2Warp","wp"+k,0,(k-.5)*150,{w:360,d:60,cells:seq(32,i=>(S.cond?k===0:i%2===0)?"s":"a").join("")})); return {B:v,L:[above(v[0],`워프 0 · ${S.cond?"if만":"if 다음 else"}`,{tone:S.cond?"ok":"bad"}),under(v[1],`워프 1 · ${S.cond?"else만":"if 다음 else"}`,{tone:S.cond?"ok":"bad"})]}; }},
      {n:"자료 정리",k:"직접 해보기",h:"같은 종류끼리 모아 둬요",
       b:`<p>자료 128개에 두 종류가 있고, 종류마다 다른 길(각 10사이클)을 가요. 순서를 바꿔 보세요.</p>`,
       c:S=>{ const n=data(S.ratio,S.sorted).filter(mixedW).length; return ctl(picks("자료 순서","sorted",["섞인 그대로","종류별로 모음"],S.sorted)+GAP+range("파랑 종류의 비율","ratio",S.ratio,10,90,5,S.ratio+"%","적게","많이"))+`<p>${n?`워프 ${n}개에서 두 종류가 섞여 갈라져요.`:"경계가 워프 끝과 맞아서 <b>갈라진 워프가 없어요.</b>"}</p>`; },
       r:`정렬에도 시간이 들어요. 커널을 여러 번 돌릴 때처럼 이득이 더 클 때 해요.`,
       scene:S=>{ const c=data(S.ratio,S.sorted), v=c.map((s,k)=>part("gpu2Warp","wp"+k,0,(k-1.5)*85,{cells:s})); return {B:v,L:c.map((s,k)=>({id:"n"+k,x:210,y:(k-1.5)*85,z:0,dy:0,text:mixedW(s)?"갈라짐":"한 길",tone:mixedW(s)?"bad":"ok"}))}; }},
      {n:"반복 횟수",k:"직접 해보기",h:"가장 오래 도는 레인을 기다려요",
       b:`<p>반복 횟수가 레인마다 다르면, 워프는 <b>가장 큰 횟수</b>만큼 돌아요. 먼저 끝난 레인은 쉬어요.</p>`,
       c:S=>{ const a=LOOP[S.loop], m=Math.max(...a); return ctl(picks("횟수 모양","loop",["제각각","비슷함","한 명만 큼"],S.loop))+`<p>일한 횟수 ${sum(a)}번 ÷ 잡아 둔 자리 ${8*m}번 = <b>${pct(sum(a)/(8*m))}</b>예요.</p>`; },
       r:`일감 크기가 비슷한 것끼리 같은 워프에 두면 쉬는 시간이 줄어요.`,
       scene:S=>{ const a=LOOP[S.loop], m=Math.max(...a), v=a.map((n,i)=>part("bar","it"+i,(i-3.5)*96,0,{w:42,d:50,h:n*9,m:n===m?"sun":"acc"})); return {B:v,L:v.map((b,i)=>above(b,a[i]+"번",{tone:a[i]===m?"sun":"mute",dy:-22})),W:[{p:[[-365,-30,m*9],[365,-30,m*9]],tone:"bad"}],V:[[0,0,250]]}; }},
      {n:"모의실험",k:"직접 해보기",h:"조금만 달라도 많이 갈라져요",
       b:`<p>스레드 2,048개가 정해진 확률로 if에 들어가요. 칸 하나가 워프 하나예요. 두 길의 길이는 같아요.</p>`,
       c:S=>{ const v=sim(S.prob), m=v.filter(x=>x===2).length; return ctl(range("if에 들어갈 확률","prob",S.prob,0,100,1,S.prob+"%","0%","100%"))+`<p>갈라진 워프 <b>${m}개</b>. ${S.prob===0||S.prob===100?"모두 같은 길이라 갈라짐이 없어요.":S.prob<10||S.prob>90?"드문 경우라도 32명 중 하나면 그 워프는 갈라져요.":"확률이 가운데쯤이면 거의 모든 워프가 갈라져요."}</p>`; },
       r:`빨강은 갈라진 워프, 노랑은 모두 if, 파랑은 모두 else예요.`,
       scene:S=>({B:sim(S.prob).map((k,i)=>part("bar","sq"+i,(i%8-3.5)*48,(Math.floor(i/8)-3.5)*48,{w:38,d:38,h:k===2?30:10,m:["sun","acc","bad"][k]})),V:[[0,0,60]]})}
    ]};
})();

/* ───────── SM과 스케줄러 ───────── */
const SMSCHED=(()=>{
  // 워프 n개, 계산 c사이클 뒤 lat사이클 기다림. 한 사이클에 명령 하나를 내요.
  const run=(n,c,lat,T,from=0)=>{ const left=Array(n).fill(c), at=Array(n).fill(0), log=[]; let busy=0, cur=0; for(let t=0;t<T;t++){ let pick=-1; for(let k=0;k<n;k++){ const i=(cur+k)%n; if(at[i]<=t){ pick=i; break; } } log.push(pick); if(pick<0) continue; if(t>=from) busy++; if(--left[pick]===0){ left[pick]=c; at[pick]=t+1+lat; cur=(pick+1)%n; } else cur=pick; } return {log,use:busy/(T-from)}; };
  const use=memo((n,c)=>run(n,c,400,24000,4000).use), need=c=>Math.ceil((c+400)/c);
  const gantt=memo(n=>run(n,2,8,30));
  const KER=[["목록 따라가기",5],["보통 커널",20],["계산만 잔뜩",100]];
  const smPad=(i,o={})=>part("pad","sm"+i,(i-1.5)*150,30,{w:116,d:116,h:10,...o});
  return {id:"sm-scheduler",title:"SM과 지연 숨기기",sub:"기다리는 워프는 두고, 준비된 워프를 골라 일해요.",legend:SIM,key:"SM streaming multiprocessor 스케줄러 지연 latency 컨텍스트 전환",
    init:()=>({step:0,sm:[[],[],[],[]],nx:0,t:0,last:2,run:-1,busy:0,ready:[0,0,0],n:2,calc:10,w:8,cpu:0,who:0,sw:0,ker:0,say:-1}),
    enter:S=>{ S.sm=[[],[],[],[]]; S.nx=S.t=S.busy=S.who=S.sw=0; S.last=2; S.run=S.say=-1; S.ready=[0,0,0]; },
    changed:(S,k)=>{ if(k==="cpu"){ S.sw=S.who=0; } if(k==="ker") S.say=-1; },
    acts:{
      give:S=>{ const n=S.sm.map(a=>a.length), m=Math.min(...n); if(S.nx<12&&m<2) S.sm[n.indexOf(m)].push(S.nx++); },
      end:S=>{ const first=S.sm.map(a=>a.length?Math.min(...a):99), m=Math.min(...first); if(m<99){ const i=first.indexOf(m); S.sm[i]=S.sm[i].filter(b=>b!==m); } },
      tick:S=>{ const r=[0,1,2].map(k=>(S.last+1+k)%3).find(i=>S.ready[i]<=S.t); S.run=r??-1; if(r!==undefined){ S.busy++; S.ready[r]=S.t+4; S.last=r; } S.t++; },
      swap:S=>{ S.who=(S.who+1)%4; S.sw++; }},
    goals:[["SM 여러 개",0],["블록 배정하기",1],["워프 바꿔 타기",2],["필요한 워프 수",4],["전환이 가벼운 이유",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["SM (예시)","16개",0]];
      if(s===1) return [["기다리는 블록",12-S.nx+"개",0],["올라간 블록",S.sm.flat().length+"개",1]];
      if(s===2) return [["지난 박자",S.t+"번",0],["SM이 일한 박자",S.busy+"번",1]];
      if(s===3) return [["워프",S.n+"개",0],["SM이 바쁜 비율",pct(gantt(S.n).use),1]];
      if(s===4) return [["필요한 워프",need(S.calc)+"개",1],["SM이 바쁜 비율",pct(use(S.w,S.calc)),0]];
      if(s===5) return [["바꾼 횟수",S.sw+"번",0],["옮긴 레지스터 값",num(S.cpu?S.sw*64:0)+"개",1]];
      return [["올라온 워프","32개",0],["필요한 워프",need(KER[S.ker][1])+"개",1]]; },
    steps:[
      {n:"SM",k:"개념",h:"GPU 칩은 작은 공장 여러 채예요",
       b:`<p>공장 한 채가 <b>SM</b>이에요. SM마다 계산기, 레지스터, 공유 메모리, 워프를 고르는 <b>스케줄러</b>가 있어요.</p>`,
       r:`SM 수는 GPU마다 달라요. 여기 16개는 예시예요. 수십 개에서 백 개 넘는 것도 있어요.`,
       scene:()=>{ const base=part("pad","die",0,0,{w:360,d:360,h:12,m:"steel"}), v=seq(16,i=>({...part("chip","c"+i,(i%4-1.5)*84,(Math.floor(i/4)-1.5)*84,{w:66,d:66,h:24,m:i===0?"sun":"acc",icon:"gear",c:"#fff",delay:i*30}),z:12})); return {B:[base,...v],L:[above(v[0],"SM 하나",{tone:"sun"}),{id:"die",x:180,y:180,z:0,dy:30,text:"GPU 칩",tone:"mute"}]}; }},
      {n:"블록 배정",k:"직접 해보기",h:"블록은 SM 하나에 눌러앉아요",
       b:`<p>블록은 빈 곳이 있는 SM에 배정돼요. 끝날 때까지 <b>옮기지 않아요.</b> 여기 SM은 블록 2개씩 받아요.</p>`,
       c:S=>{ const full=S.sm.every(a=>a.length===2); return ctl(act("give","블록 하나 보내기")+act("end","오래된 블록 끝내기",1))+`<p>${S.nx===12?"12개를 모두 보냈어요.":full?"모든 SM이 찼어요. 남은 블록은 <b>자리가 날 때까지</b> 기다려요.":S.nx?"덜 바쁜 SM부터 채웠어요.":"눌러서 블록을 SM에 보내 보세요."}</p>`; },
       r:`블록이 어느 순서로 실행될지는 정해져 있지 않아요. 블록끼리 순서를 기대하면 안 돼요.`,
       scene:S=>{ const pads=seq(4,i=>smPad(i)), v=[]; S.sm.forEach((a,i)=>a.forEach((b,j)=>v.push({...part("pack","bk"+b,(i-1.5)*150+(j-.5)*48,30,{w:44,d:70,h:34,m:"sun",text:String(b)}),z:10}))); const q=seq(12-S.nx,i=>part("pack","bk"+(S.nx+i),-280+i*50,-160,{w:40,d:40,h:30,text:String(S.nx+i)}));
         return {B:[...pads,...v,...q],L:pads.map((p,i)=>under(p,"SM "+i)),V:[[-300,-160,0],[300,-160,0]]}; }},
      {n:"바꿔 타기",k:"직접 해보기",h:"기다리는 동안 다른 워프가 일해요",
       b:`<p>메모리를 읽은 워프는 값이 올 때까지 기다려요. 스케줄러는 <b>준비된 워프</b>를 대신 골라요.</p>`,
       c:S=>ctl(act("tick","한 박자 보내기"))+`<p>${!S.t?"워프 하나는 한 박자 일하고 세 박자를 기다려요.":S.run<0?"세 워프가 모두 기다려요. <b>SM이 쉬어요.</b> 워프가 모자라요.":`워프 ${S.run}이 일하고 메모리를 읽으러 갔어요.`}</p>`,
       r:`기다림을 없애지는 못해요. 그 시간을 다른 일로 덮는 것을 <b>지연 숨기기</b>라고 해요.`,
       scene:S=>{ const sch=part("hub","sch",-250,0,{icon:"clock",m:"sun"}), v=[0,1,2].map(i=>part("gpu2Warp","wp"+i,60,(i-1)*110,{st:S.run===i?"run":"ok",cells:(S.run===i?"g":S.ready[i]>S.t?"0":"s").repeat(32)})); return {B:[sch,...v],W:v.map((b,i)=>({...link(sch,b,{at:-110}),tone:S.run===i?"sun":"road",flow:S.run===i?go2(1):null})),L:[above(sch,"스케줄러",{tone:"mute"}),...v.map((b,i)=>({id:"s"+i,x:280,y:(i-1)*110,z:0,dy:0,text:`워프 ${i} ${S.run===i?"일함":S.ready[i]>S.t?`${S.ready[i]-S.t}박자 뒤`:"준비"}`,tone:S.run===i?"ok":S.ready[i]>S.t?"mute":"sun"}))]}; }},
      {n:"빈틈 메우기",k:"직접 해보기",h:"워프가 늘면 빈틈이 메워져요",
       b:`<p>워프마다 2사이클 일하고 8사이클 기다려요. 막대 한 칸은 SM이 그 워프의 일을 한 1사이클이에요.</p>`,
       c:S=>ctl(range("워프 수","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>${S.n<5?`기다리는 8사이클을 다 못 메워요. SM은 <b>${pct(gantt(S.n).use)}</b>만 바빠요.`:`2 × 5 = 10사이클이 한 바퀴(2 + 8)를 덮어요. <b>빈틈이 없어요.</b>`}</p>`,
       r:`처음 30사이클을 그대로 흉내 낸 그림이에요.`,
       scene:S=>{ const g=gantt(S.n), B=[], L=[]; seq(S.n,i=>{ const y=(i-(S.n-1)/2)*64; B.push(part("pad","row"+i,0,y,{w:480,d:34,h:4})); L.push({id:"r"+i,x:i%2?290:-290,y,z:0,dy:0,text:"워프 "+i,tone:"mute"}); }); g.log.forEach((w,t)=>{ if(w>=0) B.push({...part("bar","cy"+t,-232+t*16,(w-(S.n-1)/2)*64,{w:14,d:30,h:22,m:["acc","sun","violet","green","teal","card"][w]}),z:4}); }); return {B,L,V:[[-320,-160,0],[320,160,0]]}; }},
      {n:"400사이클",k:"직접 해보기",h:"400사이클을 덮으려면 몇 개?",
       b:`<p>메모리 대기가 400사이클(예시)이에요. 필요한 워프는 <b>(계산 + 400) ÷ 계산</b>을 올림한 수예요.</p>`,
       c:S=>ctl(range("읽기 사이의 계산","calc",S.calc,2,40,1,S.calc+"사이클","적게","많게")+range("SM에 올라온 워프","w",S.w,1,64,1,S.w+"개","1개","64개"))+`<p>필요한 워프 <b>${need(S.calc)}개</b>. ${S.w>=need(S.calc)?"지금은 충분해요.":need(S.calc)>64?"64개를 다 올려도 모자라요.":`지금은 ${need(S.calc)-S.w}개가 모자라요.`}</p>`,
       r:`계산이 많은 커널은 워프가 적어도 SM이 바빠요. 읽기가 잦을수록 더 많이 필요해요.`,
       scene:S=>{ const v=seq(S.w,i=>part("gpu2Thr","wt"+i,-270+(i%8)*36,(Math.floor(i/8)-3.5)*36,{w:30,d:30,h:14,m:"acc",text:""})), u=use(S.w,S.calc), tank=part("gpu2Tank","use",200,0,{fill:u,m:u>.98?"green":"sun"}); return {B:[...v,tank],L:[above(tank,`바쁨 ${pct(u)}`,{tone:u>.98?"ok":"sun"}),{id:"w",x:-144,y:170,z:0,dy:20,text:`워프 ${S.w}개`,tone:"mute"}],V:[[-285,-145,0],[-285,145,0],[0,145,0]]}; }},
      {n:"가벼운 전환",k:"직접 해보기",h:"왜 바꾸는 데 돈이 안 들까요?",
       b:`<p>GPU는 올라온 워프의 <b>레지스터를 모두 따로</b> 갖고 있어요. 바꿀 때 값을 옮길 필요가 없어요.</p>`,
       c:S=>ctl(picks("누가 바꾸나요?","cpu",["GPU 워프","CPU 스레드"],S.cpu)+act("swap","다음 것으로 바꾸기"))+`<p>${S.cpu?"CPU는 레지스터가 한 벌이라 <b>저장하고 다시 불러와요.</b> (os 앱의 스레드 전환, 여기선 32개씩)":"고르는 번호만 바뀌어요. 값은 <b>제자리에</b> 있어요."}</p>`,
       r:`대신 레지스터를 나눠 가져야 해서, 올라올 수 있는 워프 수에 한계가 생겨요.`,
       scene:S=>{ const who=S.who; if(!S.cpu){ const v=seq(4,i=>part("gpu2Tank","rf"+i,(i-1.5)*125,30,{fill:.75,m:i===who?"sun":"acc",w:90,d:90,h:90})), sch=part("hub","sch",(who-1.5)*125,-150,{icon:"clock",m:"sun"}); return {B:[...v,sch],W:[{p:[[(who-1.5)*125,-95,2],[(who-1.5)*125,-22,2]],tone:"sun",arrow:1}],L:v.map((b,i)=>under(b,"워프 "+i,{tone:i===who?"sun":"mute"}))}; }
         const reg=part("gpu2Tank","rf0",-100,0,{fill:.75,m:"sun",w:110,d:110,h:100}), mem=part("db","mem",170,0,{m:"violet"}); return {B:[reg,mem],W:[{p:[[-35,-25,2],[115,-25,2]],tone:"sun",arrow:1,flow:S.sw?go2(1.4):null},{p:[[115,30,2],[-35,30,2]],tone:"acc",arrow:1,flow:S.sw?go2(1.4,"acc"):null}],L:[above(reg,`지금 스레드 ${who}`,{tone:"sun"}),under(reg,"레지스터 한 벌"),above(mem,"저장해 둔 값")]}; }},
      {n:"모자람 판정",k:"직접 해보기",h:"이 커널은 워프가 충분할까요?",
       b:`<p>SM에 워프 32개가 올라와 있고 메모리 대기는 400사이클이에요. 커널을 고르고 맞혀 보세요.</p>`,
       c:S=>{ const [,c]=KER[S.ker], ok=32>=need(c); return ctl(picks("커널","ker",KER.map(k=>k[0]),S.ker)+GAP+picks("워프 32개면?","say",["충분해요","모자라요"],S.say))+`<p>읽기 사이 계산 ${c}사이클. ${S.say<0?"식에 넣어 보세요.":`<b>${(S.say===0)===ok?"맞아요!":"아니에요."}</b> (${c} + 400) ÷ ${c}를 올려 ${need(c)}개가 필요해요.`}</p>`; },
       scene:S=>{ const c=KER[S.ker][1], n=need(c), shown=S.say<0?0:Math.min(n,81), have=part("gpu2Tank","have",-170,0,{fill:32/81,m:"acc"}), want=part("gpu2Tank","want",30,0,{fill:shown/81,m:n>32?"bad":"green"}), k=part("monitor","mon",230,0,{text:`계산 ${c}`,fs:19}); return {B:[have,want,k],L:[above(have,"있는 워프 32",{}),above(want,S.say<0?"필요한 워프 ?":`필요한 워프 ${n}`,{tone:S.say<0?"mute":n>32?"bad":"ok"}),under(k,KER[S.ker][0])]}; }}
    ]};
})();

/* ───────── 점유율과 레지스터가 함께 쓰는 계산 ───────── */
const OCCUP=(()=>{
  // 예시 SM: 레지스터 65,536개, 공유 메모리 96KB, 블록 32개, 워프 64개까지
  const occ=(bs,reg,shm)=>{ const w=Math.ceil(bs/32), r=Math.floor(65536/(reg*32*w)), m=shm?Math.floor(96/shm):Infinity, s=Math.min(32,Math.floor(64/w)), b=Math.min(r,m,s); return {w,r,m,s,b,warps:b*w,occ:b*w/64}; };
  const GPUEX="SM의 레지스터·공유 메모리·한도는 예시 숫자예요. GPU마다 달라요.";
  const SHM=[0,4,8,16,32,48], NAMES=["레지스터","공유 메모리","자리 한도"], SIZES=[32,64,128,256,512];
  const blocks=o=>{ const sm=part("pad","sm",120,0,{w:310,d:170,h:10}); return [sm,...seq(o.b,i=>({...part("pack","bk"+i,0+(i%8)*35,-57+Math.floor(i/8)*38,{w:30,d:32,h:26,m:"sun"}),z:10}))]; };
  const tank=(id,x,y,used,total,m)=>part("gpu2Tank",id,x,y,{fill:used/total,m});
  const limiter=o=>{ const v=[o.r,o.m,o.s]; return v.indexOf(Math.min(...v)); };
  const speed=(w,c)=>Math.min(1,w*c/(c+400));
  return {id:"occupancy",title:"점유율",sub:"SM에 워프를 얼마나 채웠는지, 무엇이 막는지 알아봐요.",legend:GPUEX,key:"occupancy 점유율 레지스터 공유 메모리 블록 한도",
    init:()=>({step:0,w:32,bs:256,reg:40,shm:0,say:-1,bs3:128,reg3:32,shm3:3,reg5:32,w6:32,ker:1,fa:0,fb:0}),
    enter:S=>{ S.say=-1; S.fa=S.fb=0; }, changed:(S,k)=>{ if(/3$/.test(k)) S.say=-1; },
    goals:[["점유율 계산",0],["레지스터 한계",1],["공유 메모리 한계",2],["가장 작은 값이 정함",3],["점유율과 속도",5]],
    hud:S=>{ const s=S.step, two=o=>[["올라온 블록",o.b+"개",0],["점유율",pct(o.occ),1]];
      if(s===0) return [["올라온 워프",S.w+" / 64",0],["점유율",pct(S.w/64),1]];
      if(s===1) return two(occ(S.bs,S.reg,0));
      if(s===2) return two(occ(S.bs,32,SHM[S.shm]));
      if(s===3) return two(occ(S.bs3,S.reg3,SHM[S.shm3]));
      if(s===4) return [["스레드당 레지스터",S.reg5+"개",0],["가장 높은 점유율",pct(Math.max(...SIZES.map(n=>occ(n,S.reg5,0).occ))),1]];
      if(s===5) return [["점유율",pct(S.w6/64),0],["SM이 바쁜 비율",pct(speed(S.w6,[40,8][S.ker])),1]];
      return two(occ(256,S.fa?40:64,S.fb?16:32)); },
    steps:[
      {n:"점유율",k:"직접 해보기",h:"자리를 얼마나 채웠나요?",
       b:`<p>SM에는 워프 자리가 정해져 있어요. <b>점유율</b>은 올라온 워프 수 ÷ 최대 워프 수예요.</p>`,
       c:S=>ctl(range("올라온 워프","w",S.w,0,64,1,S.w+"개","0개","64개"))+`<p>${S.w} ÷ 64 = <b>${pct(S.w/64)}</b>. 극장의 좌석 점유율처럼 세면 돼요.</p>`,
       r:`여기서는 SM 하나에 최대 64개(예시)로 잡았어요. GPU마다 달라요.`,
       scene:S=>({B:seq(64,i=>part("gpu2Thr","slot"+i,(i%8-3.5)*42,(Math.floor(i/8)-3.5)*42,{w:34,d:34,h:18,m:"sun",st:i<S.w?"ok":"off",text:""})),L:[{id:"sm",x:170,y:170,z:0,dy:28,text:`워프 ${S.w}개`,tone:"sun"}],V:[[0,0,50]]})},
      {n:"레지스터",k:"직접 해보기",h:"첫째 벽: 레지스터",
       b:`<p>SM의 레지스터 65,536개(예시)를 스레드들이 나눠 써요. 블록은 <b>통째로</b> 들어가야 해요.</p>`,
       c:S=>{ const o=occ(S.bs,S.reg,0); return ctl(range("블록 크기","bs",S.bs,32,512,32,S.bs+"개","32","512")+range("스레드당 레지스터","reg",S.reg,16,128,8,S.reg+"개","16","128"))+`<p>블록 하나에 ${num(S.reg*32*o.w)}개. ${o.r<=o.s?`65,536개에는 <b>${o.r}블록</b>이 들어가요.`:`레지스터는 ${o.r}블록까지 되지만 <b>자리 한도 ${o.s}블록</b>에 먼저 걸려요.`}</p>`; },
       scene:S=>{ const o=occ(S.bs,S.reg,0), used=o.b*S.reg*32*o.w, t=tank("rf",-150,0,used,65536,"acc"), B=blocks(o); return {B:[t,...B],L:[above(t,`레지스터 ${pct(used/65536)}`),under(B[0],`블록 ${o.b}개`,{tone:"sun"})]}; }},
      {n:"공유 메모리",k:"직접 해보기",h:"둘째 벽: 공유 메모리",
       b:`<p>블록이 <b>공유 메모리</b>를 쓰면 그만큼 자리를 잡아요. SM에 96KB(예시)가 있어요. 레지스터는 32개로 뒀어요.</p>`,
       c:S=>{ const o=occ(S.bs,32,SHM[S.shm]); return ctl(range("블록당 공유 메모리","shm",S.shm,0,5,1,SHM[S.shm]+"KB","0","48KB")+range("블록 크기","bs",S.bs,32,512,32,S.bs+"개","32","512"))+`<p>${!SHM[S.shm]?"안 쓰면 이 벽은 없어요.":`96 ÷ ${SHM[S.shm]} = <b>${o.m}블록</b>까지예요. ${o.m<=Math.min(o.r,o.s)?"지금 가장 좁은 벽이에요.":"다른 벽이 더 좁아요."}`}</p>`; },
       scene:S=>{ const o=occ(S.bs,32,SHM[S.shm]), used=o.b*SHM[S.shm], t=tank("sh",-150,0,used,96,"green"), B=blocks(o); return {B:[t,...B],L:[above(t,`공유 ${used} / 96KB`),under(B[0],`블록 ${o.b}개`,{tone:"sun"})]}; }},
      {n:"가장 좁은 벽",k:"직접 해보기",h:"셋 중 가장 작은 값이 정해요",
       b:`<p>셋째 벽은 <b>자리 한도</b>(블록 32, 워프 64)예요. 가장 좁은 벽이 정해요.</p>`,
       c:S=>{ const o=occ(S.bs3,S.reg3,SHM[S.shm3]), k=limiter(o); return ctl(range("블록 크기","bs3",S.bs3,32,512,32,S.bs3+"개","32","512")+range("레지스터","reg3",S.reg3,16,128,8,S.reg3+"개","16","128")+range("공유 메모리","shm3",S.shm3,0,5,1,SHM[S.shm3]+"KB","0","48KB")+picks("무엇이 막을까요?","say",NAMES,S.say))+`<p>${S.say<0?"막대를 보기 전에 골라 보세요.":`<b>${[o.r,o.m,o.s][S.say]===o.b?"맞아요!":"아니에요."}</b> ${NAMES[k]}의 ${o.b}블록이 가장 작아요.`}</p>`; },
       scene:S=>{ const o=occ(S.bs3,S.reg3,SHM[S.shm3]), v=[o.r,o.m,o.s], B=v.map((n,i)=>part("bar","lim"+i,(i-1)*160,0,{w:80,d:70,h:6+Math.min(n,40)*5,m:S.say<0?"navy":n===o.b?"sun":"acc"})); return {B,L:B.map((b,i)=>above(b,S.say<0?NAMES[i]+" ?":`${NAMES[i]} ${v[i]===Infinity?"제한 없음":v[i]}`,{tone:S.say>=0&&v[i]===o.b?"sun":"mute"})),V:[[0,0,240]]}; }},
      {n:"크기별 표",k:"직접 해보기",h:"블록 크기마다 점유율이 달라요",
       b:`<p>블록 크기를 바꿔 계산했어요. 딱 나누어떨어지지 않으면 <b>남는 자리</b>가 생겨요. 공유 메모리는 안 써요.</p>`,
       c:S=>ctl(range("스레드당 레지스터","reg5",S.reg5,16,128,8,S.reg5+"개","16","128"))+table(["크기",...SIZES],[["블록",...SIZES.map(n=>occ(n,S.reg5,0).b)],["점유율",...SIZES.map(n=>Math.round(occ(n,S.reg5,0).occ*100)+"%")]]),
       r:`예를 들어 레지스터 96개, 크기 512면 블록 하나만 들어가 큰 빈틈이 남아요.`,
       scene:S=>{ const v=SIZES.map(n=>occ(n,S.reg5,0).occ), B=v.map((r,i)=>part("gpu2Tank","sz"+i,(i-2)*120,0,{fill:r,w:66,d:66,h:160,m:r===Math.max(...v)?"sun":"acc"})); return {B,L:B.map((b,i)=>above(b,`${SIZES[i]} → ${pct(v[i])}`,{tone:v[i]===Math.max(...v)?"sun":"mute",dy:-24}))}; }},
      {n:"높으면 빠를까",k:"직접 해보기",h:"점유율이 높다고 늘 빠르진 않아요",
       b:`<p>워프는 <b>기다림을 덮을 만큼</b>만 있으면 돼요. 메모리 대기 400사이클(예시)로 계산했어요.</p>`,
       c:S=>{ const c=[40,8][S.ker], n=Math.ceil((c+400)/c); return ctl(picks("커널","ker",["계산이 많음","읽기가 잦음"],S.ker)+GAP+range("올라온 워프","w6",S.w6,8,64,1,S.w6+"개","8개","64개"))+`<p>${S.w6>=n?`${n}개면 이미 SM이 꽉 바빠요. <b>더 올려도 그대로</b>예요.`:`${n}개가 필요해요. 지금은 늘리는 만큼 빨라져요.`}</p>`; },
       r:`메모리 통로가 꽉 찬 커널도 워프를 늘려서는 빨라지지 않아요. 재 보고 정해요.`,
       scene:S=>{ const a=tank("oc",-110,0,S.w6,64,"acc"), b=tank("sp",110,0,speed(S.w6,[40,8][S.ker]),1,"green"); return {B:[a,b],L:[above(a,`점유율 ${pct(S.w6/64)}`),above(b,`바쁨 ${pct(speed(S.w6,[40,8][S.ker]))}`,{tone:"ok"})]}; }},
      {n:"올리는 법",k:"직접 해보기",h:"점유율이 낮으면 벽을 넓혀요",
       b:`<p>블록 크기 256, 레지스터 64개, 공유 메모리 32KB인 커널이에요. 고칠 것을 골라 켜 보세요.</p>`,
       c:S=>{ const o=occ(256,S.fa?40:64,S.fb?16:32); return ctl(picks("레지스터","fa",["64개 그대로","40개로 줄임"],S.fa)+GAP+picks("공유 메모리","fb",["32KB 그대로","16KB로 줄임"],S.fb))+`<p>${S.fa&&S.fb?"두 벽을 함께 넓혀서 <b>6블록</b>이 올라왔어요.":S.fb?"이제 레지스터가 새 벽이에요. 4블록이에요.":S.fa?"그대로 3블록이에요. <b>가장 좁은 벽이 아니었어요.</b>":`지금은 공유 메모리 때문에 ${o.b}블록뿐이에요.`}</p>`; },
       r:`가장 좁은 벽부터 고쳐요. 블록 크기를 바꾸는 것도 방법이에요.`,
       scene:S=>{ const o=occ(256,S.fa?40:64,S.fb?16:32), a=tank("rf",-240,0,o.b*(S.fa?40:64)*256,65536,"acc"), b=tank("sh",-110,0,o.b*(S.fb?16:32),96,"green"), B=blocks(o); return {B:[a,b,...B],L:[above(a,"레지스터"),above(b,"공유",{dy:-58}),under(B[0],`블록 ${o.b}개`,{tone:"sun"})]}; }}
    ]};
})();

/* ───────── 레지스터가 모자라면 ───────── */
const REGLIMIT=(()=>{
  const GPUEX="레지스터 수와 SM 크기는 예시 숫자예요. GPU마다 달라요.";
  const thr=(id,x,y,o={})=>part("gpu2Thr",id,x,y,o);
  const blk=reg=>Math.min(8,Math.floor(65536/(reg*256)));
  // 값 8개: 100번 도는 반복문에서 한 바퀴에 몇 번 쓰는지
  const USE=[5,4,3,2,1,1,0,0];
  const trips=(keep,hot)=>{ const order=seq(8,i=>i).sort((a,b)=>hot?USE[a]-USE[b]:USE[b]-USE[a]||a-b), out=order.slice(keep); return {out,n:out.reduce((s,i)=>s+USE[i],0)*100}; };
  // 값 80개가 필요한 커널. 블록 128, 읽기 사이 계산 10, 대기 400. 넘친 값 하나에 드는 명령: 드물게 0.25, 자주 3
  const model=(r,hot)=>{ const sp=80-r, w=Math.min(64,Math.floor(65536/(r*128))*4), c=10+sp*(hot?3:.25); return {sp,w,v:Math.min(1/c,w/(c+400))}; };
  const rel=(r,hot)=>model(r,hot).v/model(80,hot).v;
  const SYM=[["블록 크기 100",0,"워프의 빈 자리","32의 배수로 바꿔요"],["if (tid % 2)",1,"분기 갈라짐","같은 길끼리 모아요"],["워프 8개, 읽기 잦음",2,"워프 모자람","점유율을 올려요"],["레지스터 100개",3,"낮은 점유율","레지스터를 줄여 봐요"]];
  return {id:"register-pressure",title:"레지스터가 모자라면",sub:"레지스터를 많이 쓰면 워프가 줄고, 아끼면 값이 넘쳐요.",legend:GPUEX,key:"register spill 로컬 메모리 maxrregcount 2장 되짚기",
    init:()=>({step:0,reg:32,r2:64,lim:32,keep:5,hot:0,r5:64,h5:0,h6:0,say:-1,sym:0}),
    enter:S=>{ S.say=-1; }, changed:(S,k)=>{ if(k==="h6") S.say=-1; },
    goals:[["스레드의 레지스터",0],["블록 수와 맞바꿈",1],["값이 넘치면",2],["제한의 맞바꿈",4],["어느 쪽이 빠른지",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["스레드당",S.reg+"개",0],["워프 하나에",num(S.reg*32)+"개",1]];
      if(s===1) return [["올라온 블록",blk(S.r2)+"개",0],["점유율",pct(blk(S.r2)/8),1]];
      if(s===2) return [["넘친 값",Math.max(0,48-S.lim)+"개",1],["블록당 넘친 양",num1(Math.max(0,48-S.lim)*4*256/1024)+"KB",0]];
      if(s===3) return [["넘친 값",8-S.keep+"개",0],["느린 메모리 왕복",num(trips(S.keep,S.hot).n)+"번",1]];
      if(s===4) return [["올라온 워프",model(S.r5,S.h5).w+"개",0],["80개일 때의",num1(rel(S.r5,S.h5))+"배 속도",1]];
      if(s===5) return [["A (80개)","워프 24개",0],["B (64개)","워프 32개",0]];
      return [["2장","5개 레슨",0],["지금 증상",SYM[S.sym][2],1]]; },
    steps:[
      {n:"개수",k:"직접 해보기",h:"변수는 레지스터에 살아요",
       b:`<p>레지스터는 스레드의 <b>손 안 주머니</b>예요. 동시에 들고 있을 값이 많을수록 더 많이 써요.</p>`,
       c:S=>ctl(range("스레드당 레지스터","reg",S.reg,8,64,8,S.reg+"개","8","64"))+`<p>워프는 32개 스레드라서 ${S.reg} × 32 = <b>${num(S.reg*32)}개</b>가 필요해요. (그림은 8개 레인, 한 칸이 8개)</p>`,
       r:`개수는 컴파일러가 정해요. nvcc에 -Xptxas -v를 주면 커널마다 알려 줘요.`,
       scene:S=>{ const B=[]; seq(8,i=>seq(S.reg/8,j=>B.push({...part("bar",`r${i}_${j}`,(i-3.5)*64,0,{w:40,d:40,h:18,m:j%2?"acc":"sun",delay:j*30}),z:j*20}))); return {B,L:[{id:"one",x:-224,y:0,z:S.reg/8*20,dy:-22,text:`레인 하나 ${S.reg}개`,tone:"sun"}],V:[[0,0,190]]}; }},
      {n:"블록 감소",k:"직접 해보기",h:"많이 쓰면 올라올 블록이 줄어요",
       b:`<p>레지스터 65,536개(예시), 블록 크기 256이에요. 들어가는 블록은 65,536 ÷ (256 × 개수)의 몫이에요.</p>`,
       c:S=>ctl(range("스레드당 레지스터","r2",S.r2,32,128,8,S.r2+"개","32","128"))+`<p>블록 하나가 ${num(256*S.r2)}개를 써서 <b>${blk(S.r2)}블록</b>이 올라와요. 최대는 8블록(워프 64개)이에요.</p>`,
       r:`그래서 몇 개 차이로 블록 하나가 더 들어가기도, 빠지기도 해요.`,
       scene:S=>{ const v=seq(13,i=>blk(32+i*8)), cur=(S.r2-32)/8, B=chart(v,{sp:40,w:30,d:56,unit:24,id:"b",lag:15,tone:i=>i===cur?"sun":"acc"}); return {B,L:[above(B[cur],`${S.r2}개 → ${v[cur]}블록`,{tone:"sun"}),under(B[0],"32개"),under(B[12],"128개")],V:[[0,0,220]]}; }},
      {n:"넘침",k:"직접 해보기",h:"주머니가 차면 바닥에 내려놔요",
       b:`<p>값 48개가 필요한데 한도가 모자라면, 남는 값은 메모리에 두고 다시 읽어 와요. 이게 <b>spill</b>(넘침)이에요.</p>`,
       c:S=>{ const s=Math.max(0,48-S.lim); return ctl(range("레지스터 한도","lim",S.lim,16,64,4,S.lim+"개","16","64"))+`<p>${s?`값 <b>${s}개</b>가 넘쳐요. 쓸 때마다 저장하고 다시 읽어야 해요.`:"48개가 모두 들어가서 넘침이 없어요."}</p>`; },
       r:`넘친 값은 로컬 메모리에 가요. 이름과 달리 장치 메모리 쪽이라, 캐시에 없으면 느려요.`,
       scene:S=>{ const s=Math.max(0,48-S.lim), reg=part("pad","rf",-160,0,{w:210,d:190,h:10}), mem=part("pad","mem",170,0,{w:190,d:190,h:10,m:"violet"}), B=seq(48,i=>{ const inReg=i<S.lim, j=inReg?i:i-S.lim; return {...part("bar","v"+i,(inReg?-245:100)+(j%(inReg?7:6))*28,-78+Math.floor(j/(inReg?7:6))*26,{w:22,d:20,h:14,m:inReg?"sun":"violet"}),z:10}; });
         return {B:[reg,mem,...B],W:s?[{p:[[-48,0,8],[68,0,8]],tone:"sun",flow:go2(1.2,"violet",3)}]:[],L:[under(reg,"레지스터"),under(mem,"로컬 메모리",{tone:s?"bad":"mute"})]}; }},
      {n:"무엇을 뺄까",k:"직접 해보기",h:"자주 쓰는 값은 남겨야 해요",
       b:`<p>값 8개를 쓰는 반복문을 100번 돌아요. 그림의 높이는 <b>한 바퀴에 쓰는 횟수</b>예요.</p>`,
       c:S=>ctl(range("레지스터에 남길 값","keep",S.keep,2,8,1,S.keep+"개","2개","8개")+picks("무엇부터 내보낼까요?","hot",["덜 쓰는 값","자주 쓰는 값"],S.hot))+`<p>메모리 왕복 <b>${num(trips(S.keep,S.hot).n)}번</b>. ${S.keep===8?"모두 남아서 왕복이 없어요.":S.hot?"자주 쓰는 값이 나가서 손해가 커요.":"덜 쓰는 값부터 나가서 손해가 작아요."}</p>`,
       r:`컴파일러도 덜 아쉬운 값을 고르려고 해요. 모든 선택이 최선은 아니에요.`,
       scene:S=>{ const out=trips(S.keep,S.hot).out, v=USE.map((u,i)=>part("bar","u"+i,(i-3.5)*84,out.includes(i)?110:-60,{w:40,d:44,h:12+u*24,m:out.includes(i)?"violet":"sun"})); return {B:v,L:[{id:"in",x:380,y:-60,z:0,dy:0,text:"레지스터",tone:"sun"},{id:"out",x:380,y:110,z:0,dy:0,text:"메모리",tone:out.length?"bad":"mute"},...v.map((b,i)=>above(b,USE[i]+"번",{tone:"mute",dy:-22}))],V:[[0,0,200]]}; }},
      {n:"제한 걸기",k:"직접 해보기",h:"일부러 덜 쓰게 하면 어떨까요?",
       b:`<p>값 80개가 필요한 커널이에요. 한도를 낮추면 워프가 늘지만 값이 넘쳐요. 작은 모형으로 속도를 재요.</p>`,
       c:S=>{ const m=model(S.r5,S.h5), x=rel(S.r5,S.h5); return ctl(range("레지스터 한도","r5",S.r5,48,80,8,S.r5+"개","48","80")+picks("넘치는 값은","h5",["드물게 씀","자주 씀"],S.h5))+`<p>넘친 값 ${m.sp}개, 워프 ${m.w}개. ${S.r5===80?"기준이에요.":x>1?`80개 때보다 <b>빨라요</b>(${num1(x)}배).`:x===1?"80개 때와 같아요.":`80개 때보다 <b>느려요</b>(${num1(x)}배).`}</p>`; },
       r:`CUDA에서는 컴파일 옵션 maxrregcount나 __launch_bounds__로 한도에 영향을 줘요.`,
       legend:"블록 128, 읽기 사이 계산 10, 대기 400사이클로 둔 단순한 모형이에요. GPU마다 달라요.",
       scene:S=>{ const R=[48,56,64,72,80], v=R.map(r=>rel(r,S.h5)), B=chart(v,{sp:150,w:66,d:66,unit:130,id:"sp",tone:i=>R[i]===S.r5?"sun":v[i]>1?"green":"acc"}); return {B,L:B.flatMap((b,i)=>[above(b,`${num1(v[i])}배`,{tone:R[i]===S.r5?"sun":"mute",dy:-24}),under(b,`${R[i]}개`,{tone:R[i]===S.r5?"sun":"mute"})]),V:[[0,0,210]]}; }},
      {n:"어느 쪽",k:"직접 해보기",h:"A와 B, 어느 쪽이 빠를까요?",
       b:`<p>A는 80개를 다 써요(워프 24개). B는 64개로 제한해 16개가 넘쳐요(워프 32개). 읽기 사이 계산은 10사이클이에요.</p>`,
       c:S=>{ const x=rel(64,S.h6); return ctl(picks("넘치는 값은","h6",["드물게 씀","자주 씀"],S.h6)+GAP+picks("더 빠른 쪽은?","say",["A","B"],S.say))+`<p>${S.say<0?"골라 보면 계산해 드려요.":`<b>${S.say===(x>1?1:0)?"맞아요!":"아니에요."}</b> B는 A의 ${num1(x)}배 속도예요. ${x>1?"늘어난 워프의 이득이 커요.":"넘친 값을 옮기는 일이 더 커요."}`}</p>`; },
       legend:"값 하나에 드는 추가 명령을 드물게 0.25, 자주 3으로 둔 모형이에요.",
       scene:S=>{ const shown=S.say>=0, x=rel(64,S.h6), t=(id,xx,w,m)=>seq(w,i=>thr(id+i,xx+(i%4)*36,-90+Math.floor(i/4)*36,{w:30,d:30,h:14,m,text:""})), a=t("a",-230,24,"acc"), b=t("b",120,32,"sun"); return {B:[...a,...b],L:[{id:"A",x:-176,y:200,z:0,dy:0,text:shown?"A · 1배":"A · 워프 24",tone:shown&&x<=1?"ok":"mute"},{id:"B",x:174,y:200,z:0,dy:0,text:shown?`B · ${num1(x)}배`:"B · 워프 32",tone:shown&&x>1?"ok":"mute"}]}; }},
      {n:"되짚기",k:"직접 해보기",h:"2장 되짚기: 증상을 골라요",
       b:`<p>워프, 갈라짐, 지연 숨기기, 점유율, 레지스터를 배웠어요. 증상을 고르고 처방을 확인해요.</p>`,
       c:S=>ctl(picks("증상","sym",SYM.map(s=>s[0]),S.sym))+`<p>원인은 <b>${SYM[S.sym][2]}</b>이에요. 처방: ${SYM[S.sym][3]}.</p>`,
       r:`처방은 후보일 뿐이에요. 고친 뒤에는 꼭 다시 재 봐요.`,
       scene:S=>{ const k=SYM[S.sym][1], N=["워프","갈라짐","지연 숨기기","점유율"], I=["hash","split","clock","gear"], v=N.map((_,i)=>part("chip","st"+i,(i-1.5)*150,0,{m:i===k?"sun":"steel",icon:I[i],h:i===k?54:26})), me=part("person","me",(k-1.5)*150,-140,{h:64,w:40,d:40}); return {B:[...v,me],L:v.map((b,i)=>under(b,N[i],{tone:i===k?"sun":"mute"})),W:v.slice(1).map((b,i)=>link(v[i],b))}; }}
    ]};
})();
