"use strict";
/* ═════════ 2장 함께 일하기 ═════════ */
/* 이 장에서 더한 부품 셋: 자물쇠, 속이 보이는 관, 빵 진열대 */
// 자물쇠: open이면 고리가 열려요
ART.osLock=(w,d,h,o)=>{ const m=mat(o,"sun"), H=h*.56, r=w*.3, Y=d/2, up=o.open?h*.12:0, z=H+up+h*.12, a=[[w/2-r,Y,o.open?z-h*.02:H-2]];
  for(let i=0;i<=14;i++){ const t=Math.PI*(1-i/14); a.push([w/2+Math.cos(t)*r,Y,z+Math.sin(t)*r]); } a.push([w/2+r,Y,H-2]);
  const [x,y]=P(w/2,d,H*.56), k=H*.13;
  return line(a,"var(--line-art,#23211d)",w*.17)+line(a,o.st==="off"?"#c6ccd4":"#cbd5e1",w*.17-3.6)+cube(0,0,0,w,d,H,m)+onF(w*.08,H*.1,w*.84,H*.8,d,"rgba(255,255,255,.2)")+`<path class="n" d="M${(x-k*.55).toFixed(1)} ${(y+k*2.4).toFixed(1)}L${(x-k*.4).toFixed(1)} ${y.toFixed(1)}H${(x+k*.4).toFixed(1)}L${(x+k*.55).toFixed(1)} ${(y+k*2.4).toFixed(1)}Z" style="fill:#24304a"/><circle class="n" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k.toFixed(1)}" style="fill:#24304a"/>`; };
SIZE.osLock=[64,34,86];
// 관: max칸 가운데 n칸이 차 있어요. 나가는 쪽(+x)부터 채워 그려요
ART.osPipe=(w,d,h,o)=>{ const r=h/2, cy=d/2, n=o.n??0, mx=o.max||6, col=mat(o,"sun"), at=(x,t,k=1)=>[x,cy+Math.cos(t)*r*k,r+Math.sin(t)*r*k], T=i=>(-.25+i/10)*Math.PI; let s="";
  const strip=(x0,x1,f,k)=>{ for(let i=0;i<10;i++) s+=pg([at(x0,T(i),k),at(x1,T(i),k),at(x1,T(i+1),k),at(x0,T(i+1),k)],f(i),NOL); };
  strip(0,w,i=>["#9fb0c2","#b3c1d0","#c8d4df","#dbe4ec","#e9eff5","#f3f7fa","#e9eff5","#dbe4ec","#c8d4df","#b3c1d0"][i],1);
  for(let j=0;j<mx;j++){ const a=w*(.05+.9*j/mx), b=w*(.05+.9*(j+.8)/mx), full=j>=mx-n; for(let i=2;i<7;i++) s+=pg([at(a,T(i)),at(b,T(i)),at(b,T(i+1)),at(a,T(i+1))],full?col[i<4?1:0]:"#3f4f69",NOL); }
  for(const x of [0,w*.95]) { strip(x,x+w*.05,i=>i<4?"#7d90a8":"#a9b8c9",1.12); s+=line(seq(11,i=>at(x,T(i),1.12)),"var(--line-art,#23211d)",1.6); }
  for(const t of [T(0),T(10)]) s+=line([at(0,t,1.12),at(w,t,1.12)],"var(--line-art,#23211d)",1.6);
  return s+pg(seq(24,i=>at(w,i/12*Math.PI,1.12)),"#93a3b6")+pg(seq(24,i=>at(w,i/12*Math.PI,.8)),n?col[1]:"#24304a",'class="k"'); };
SIZE.osPipe=[190,44,44];
// 빵 진열대: max칸 가운데 n칸에 빵이 있어요
ART.osShelf=(w,d,h,o)=>{ const n=o.n??0, mx=o.max||4, H=h*.4, q=v=>v.toFixed(1), pole=(x,y)=>line([[x,y,H],[x,y,h*.8]],"var(--line-art,#23211d)",5)+line([[x,y,H],[x,y,h*.8]],"#cbd5e1",2.4);
  let s=cube(0,0,0,w,d,H,MAT.card)+onF(w*.05,H*.14,w*.9,H*.62,d,"rgba(255,255,255,.3)",'class="k"')+onT(w*.04,d*.12,w*.92,d*.76,H,"#fbf3e2")+pole(6,4)+pole(w-6,4)+pole(6,d*.4)+pole(w-6,d*.4);
  const K=6, D=d*.5, z0=h*.8, z1=h*.98; for(let i=0;i<K;i++){ const a=-6+(w+12)*i/K, b=-6+(w+12)*(i+1)/K, c=i%2?"#fff":"var(--bad)"; s+=pg([[a,-6,z1],[b,-6,z1],[b,D,z0],[a,D,z0]],c)+pg([[a,D,z0],[b,D,z0],[b,D,z0-9],[a,D,z0-9]],i%2?"#dfe5ec":"var(--bad-d)"); }
  s+=pg([[w+6,-6,z1],[w+6,D,z0],[w+6,D,z0-9],[w+6,-6,z1-9]],"#b7c3d1");
  for(let i=0;i<mx;i++){ const x=w*(.04+.92*(i+.5)/mx), [a,b]=P(x,d*.66,H+1), R=Math.min(w*.92/mx,d)*.4; s+=i<n?`<path d="M${q(a-R)} ${q(b)}A${q(R)} ${q(R*1.05)} 0 0 1 ${q(a+R)} ${q(b)}A${q(R)} ${q(R*.5)} 0 0 1 ${q(a-R)} ${q(b)}Z" style="fill:#d99a4e"/><path class="i" d="M${q(a-R*.4)} ${q(b-R*.62)}l${q(R*.22)} ${q(R*.42)}M${q(a+R*.05)} ${q(b-R*.76)}l${q(R*.22)} ${q(R*.42)}" style="fill:none;stroke:#fbe3bd;stroke-width:2.4"/>`:`<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(R*.8)}" ry="${q(R*.42)}" style="fill:none;stroke:#cbb48a;stroke-width:1.4;stroke-dasharray:3 4"/>`; }
  return s; };
SIZE.osShelf=[190,70,130];

const RACE=(()=>{
  const OP=["읽기","더하기","쓰기"], N=["A","B","C"], M=["acc","sun","violet"];
  // q: 누가 움직였는지 차례로. 한 사람은 읽기, 더하기, 쓰기를 되풀이해요
  const exec=(q,k=2)=>{ const own=Array(k).fill(null), pc=Array(k).fill(0); let v=0, last=null; for(const w of q){ const op=pc[w]++%3; if(op===0) own[w]=v; else if(op===1) own[w]++; else v=own[w]; last=[w,op]; } return {v,own,pc,last}; };
  // 가능한 모든 순서
  const orders=memo((...left)=>{ const out=[], go=(l,q)=>{ if(l.every(x=>!x)) return out.push(q); l.forEach((x,i)=>{ if(x) go(l.map((y,j)=>y-(i===j)),[...q,i]); }); }; go(left,[]); return out; });
  const KIND=[["둘이 1번씩",[3,3],2],["둘이 2번씩",[6,6],4],["셋이 1번씩",[3,3,3],3]];
  const dist=memo(k=>{ const [,l]=KIND[k], all=orders(...l), c={}; for(const q of all){ const v=exec(q,l.length).v; c[v]=(c[v]||0)+1; } return {all:all.length,c}; });
  // 1,000번씩 더하기: 한 동작마다 아무나 움직여요
  const lost=memo((k,atom)=>{ if(atom) return k*1000; const r=rng(21), own=Array(k).fill(0), pc=Array(k).fill(0); let v=0, alive=seq(k,i=>i); while(alive.length){ const i=alive[Math.floor(r()*alive.length)], op=pc[i]++%3; if(op===0) own[i]=v; else if(op===1) own[i]++; else v=own[i]; if(pc[i]>=3000) alive=alive.filter(x=>x!==i); } return v; });
  const DAY=[1e2,1e3,1e4,1e5,1e6,1e7,1e8], ODD=1e-6, bad=S=>1-Math.exp(-DAY[S.day]*ODD);
  const GAPS=[1,5,20,50,100,300,1000], RATE=5, twice=S=>S.once?0:1-Math.exp(-RATE*GAPS[S.gap]/1000);
  const board=(t,o={})=>part("monitor","board",0,-125,{w:170,d:60,h:132,text:t,fs:38,...o}), who=(i,x,y,o={})=>part("person","w"+i,x,y,{w:48,d:48,h:78,m:M[i],...o}), note=(i,x,y,t)=>({id:"n"+i,x:x-32,y:y-25,z:0,w:64,d:50,h:7,top:t,tone:""});
  const duo=S=>{ const r=exec(S.q), b=board(String(r.v),{st:"ok"}), a=[who(0,-190,95),who(1,90,95)], n=[note(0,-110,95,r.own[0]===null?"–":String(r.own[0])),note(1,170,95,r.own[1]===null?"–":String(r.own[1]))], W=a.map((p,i)=>{ const on=r.last&&r.last[0]===i&&r.last[1]!==1; return {...link(b,p,{turn:"x"}),flow:on?{...go2(1,r.last[1]?"bad":"green",1),rev:r.last[1]===2}:null}; });
    return {B:[b,...a,...n],L:[above(b,"함께 쓰는 전광판",{tone:"mute"}),...a.map((p,i)=>above(p,r.pc[i]>2?`${N[i]} 끝`:`${N[i]} 다음은 ${OP[r.pc[i]]}`,{tone:r.pc[i]>2?"ok":i?"sun":""})),...n.map((p,i)=>under(p,N[i]+"의 쪽지"))],W}; };
  return {id:"race",title:"동시에 고치면",sub:"둘이 한 전광판을 고치면, 분명히 더했는데 사라지는 숫자가 생겨요.",legend:SIM,key:"경쟁 상태 race condition 원자적 atomic TOCTOU 메모리 순서 배리어",
    init:()=>({step:0,q:[],o:3,kind:0,day:3,k:4,atom:0,gap:3,once:0,fence:0,t:1}), enter:S=>{ S.q=[]; },
    acts:{a:S=>{ if(S.q.filter(x=>x===0).length<3) S.q.push(0); }, b:S=>{ if(S.q.filter(x=>x===1).length<3) S.q.push(1); }, wipe:S=>{ S.q=[]; }},
    goals:[["더하기는 사실 세 동작",0],["덧셈이 사라지는 순서",1],["모든 순서 세어 보기",2],["결과가 여러 가지",3],["드물어서 더 무서운 까닭",4],["한 번에 끝내는 명령",5],["확인과 쓰기 사이의 틈",6],["순서가 뒤바뀌어 보일 때",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["동작","3개",1]]; if(s===1){ const r=exec(S.q); return [["전광판",r.v,1],["남은 동작",6-S.q.length+"개",0]]; }
      if(s===2) return [["모든 순서","20가지",0],["전광판에 남는 값",exec(orders(3,3)[S.o]).v,1]]; if(s===3){ const d=dist(S.kind), w=KIND[S.kind][2]; return [["모든 순서",num(d.all)+"가지",0],["맞는 답이 나올 비율",pct((d.c[w]||0)/d.all),1]]; }
      if(s===4) return [["하루에 더하는 횟수",big(DAY[S.day])+"번",0],["오늘 사고가 날 확률",pct(bad(S)),1]]; if(s===5) return [["맞는 답",num(S.k*1000),0],["나온 답",num(lost(S.k,S.atom)),1]]; if(s===6) return [["두 번 팔릴 확률",pct(twice(S)),1]];
      return [["깃발",S.t?"올라감":"내려감",0],["B가 읽은 소식",S.t?(S.fence||S.t===2?"새 소식":"옛 소식"):"아직 안 읽음",1]]; },
    steps:[
      {n:"세 동작",k:"개념",h:"1 더하기는 사실 세 동작이에요",legend:EX,
       b:`<p>전광판에 숫자가 떠 있어요. 1을 더하려면 숫자를 <b>읽고</b>, 내 쪽지에서 <b>더하고</b>, 전광판에 새 값을 <b>써요</b>.</p><p>컴퓨터의 덧셈 한 줄도 대개 이렇게 나뉘어요. 혼자 하면 아무 문제가 없어요.</p>`,
       r:`전광판은 메모리, 쪽지는 CPU 안의 작은 저장 칸(레지스터)이에요.`,
       scene:()=>{ const b=board("0",{x:-85}), c=OP.map((t,i)=>part("chip","op"+i,-190+i*190,90,{m:M[i]==="violet"?"green":M[i],icon:["eye","gear","save"][i],c:"#fff"})); return {B:[b,...c],L:[above(b,"전광판",{tone:"mute"}),...c.map((p,i)=>under(p,`${i+1}. ${OP[i]}`,{tone:"sun"}))],W:[{...link(b,c[0],{turn:"x"}),flow:go2(1.8,"green",1)},{...link(c[0],c[1]),flow:go2(1.8,"sun",1)},{...link(c[1],c[2]),flow:go2(1.8,"sun",1)},{...link(b,c[2],{turn:"x"}),flow:{...go2(1.8,"bad",1),rev:1}}]}; }},
      {n:"순서 정하기",k:"직접 해보기",h:"누가 먼저 움직일지 정해 봐요",
       b:`<p>A와 B가 <b>1씩</b> 더해요. 단추를 눌러 한 동작씩 움직여요. 둘 다 세 번씩 움직였을 때 1이 남게 해 보세요.</p>`,
       c:S=>{ const r=exec(S.q); return ctl(act("a","A 한 동작")+act("b","B 한 동작")+act("wipe","처음부터",1))+`<p>${S.q.length===6?(r.v===2?"2가 나왔어요. 한 명이 끝낸 뒤에 다음 사람이 읽었거든요.":"두 번 더했는데 <b>1</b>이에요. 늦게 쓴 사람이 앞사람의 덧셈을 덮어썼어요."):S.q.length?`${N[r.last[0]]}: ${["전광판을 읽어 쪽지에 적었어요.","쪽지에서 1을 더했어요.","쪽지의 값을 전광판에 썼어요."][r.last[1]]}`:"둘 다 0을 읽게 하면 어떻게 될까요?"}</p>`; },
       r:`순서에 따라 결과가 달라지는 이런 문제를 경쟁 상태(race condition)라고 해요.`,scene:duo},
      {n:"20가지",k:"직접 해보기",h:"가능한 순서를 모두 해 봤어요",
       b:`<p>세 동작씩 섞는 방법은 모두 <b>20가지</b>예요. 기둥 하나가 한 가지 순서예요. 초록은 2, 빨강은 1이 남은 순서예요.</p>`,
       c:S=>{ const q=orders(3,3)[S.o], v=exec(q).v, pc=[0,0]; return ctl(range("몇 번째 순서를 볼까요?","o",S.o,0,19,1,S.o+1+"번째","1번째","20번째"))+`<p>${q.map(w=>`${N[w]} ${OP[pc[w]++]}`).join(", ")}</p><p>${v===2?"한 명이 끝내고 다음 사람이 했어요. <b>맞는 답</b>이에요.":"둘 다 같은 0을 읽었어요. 덧셈 하나가 <b>사라졌어요.</b>"}</p>`; },
       r:`맞는 순서는 20가지 중 2가지뿐이에요. 다만 실제로 모든 순서가 똑같이 자주 나오지는 않아요.`,
       scene:S=>{ const all=orders(3,3), q=all[S.o], B=all.map((x,i)=>{ const v=exec(x).v; return part("bar","g"+i,-243+(i%10)*54,-130+Math.floor(i/10)*70,{w:36,d:40,h:v===2?76:34,m:v===2?"green":"bad",st:i===S.o?"ok":undefined,hit:["o",i],grow:1,delay:i*20}); }), p=q.map((w,i)=>part("pack","s"+i,-190+i*76,110,{w:58,d:46,h:42,text:N[w],fs:20,m:M[w]})); return {B:[...B,...p],L:[above(B[S.o],`${S.o+1}번째 → ${exec(q).v}`,{tone:exec(q).v===2?"ok":"sun"}),{id:"ord",x:-60,y:150,z:0,dy:62,text:"움직인 순서 (왼쪽부터)",tone:"mute"}]}; }},
      {n:"결과 분포",k:"직접 해보기",h:"사람이 늘면 답도 여러 가지예요",
       b:`<p>더 많이 겹치면 어떨까요? 가능한 순서를 <b>하나도 빼지 않고</b> 돌려서, 마지막 숫자별로 모았어요. 초록이 맞는 답이에요.</p>`,
       c:S=>{ const d=dist(S.kind), w=KIND[S.kind][2], ks=Object.keys(d.c).map(Number); return ctl(picks("누가 몇 번 더할까요?","kind",KIND.map(k=>k[0]),S.kind))+`<p>${num(d.all)}가지 가운데 맞는 답 ${w}가 나온 건 <b>${num(d.c[w])}가지</b>예요. 가장 많이 잃으면 ${Math.min(...ks)}만 남아요.</p>`; },
       r:`같은 프로그램인데 돌릴 때마다 답이 다르면, 먼저 경쟁 상태를 의심해요.`,
       scene:S=>{ const d=dist(S.kind), w=KIND[S.kind][2], v=seq(w,i=>(d.c[i+1]||0)/d.all), B=chart(v,{sp:125,w:80,d:80,unit:200,id:"d",lag:60,tone:i=>i+1===w?"green":"bad"}); return {B:B.map((b,i)=>v[i]?b:{...b,m:"steel"}),L:B.map((b,i)=>above(b,`${i+1}이 남음 ${pct(v[i])}`.replace(/^([24])이/,"$1가"),{tone:!v[i]?"mute":i+1===w?"ok":"bad"})),V:[[0,0,190]]}; }},
      {n:"드문 사고",k:"직접 해보기",h:"가끔 생겨서 더 무서워요",legend:"한 번 더할 때 사고가 날 확률을 100만분의 1로 본 계산이에요.",
       b:`<p>동작이 아주 짧아서 겹치는 일은 드물어요. 한 번 더할 때 <b>100만분의 1</b>만 어긋난다고 해봐요. 칸 하나가 하루예요.</p>`,
       c:S=>{ const n=DAY[S.day], d=1/(n*ODD); return ctl(range("하루에 더하는 횟수","day",S.day,0,6,1,big(n)+"번","시험할 때","큰 서비스"))+`<p>${d>=100?`평균 <b>${num(d)}일</b>에 한 번이에요. 시험할 때는 멀쩡해 보여요.`:d>=5?`평균 ${num(d)}일에 한 번이에요. 다시 해 보면 또 멀쩡해서 원인을 찾기 어려워요.`:d>=1?"거의 하루에 한 번꼴로 생겨요.":`하루에 평균 <b>${num(1/d)}번</b> 어긋나요. 매일 숫자가 틀려요.`}</p>`; },
       r:`이런 문제는 운 좋게 안 걸리기를 바라면 안 돼요. 처음부터 겹치지 않게 만들어요.`,
       scene:S=>{ const r=rng(5), p=bad(S), B=seq(30,i=>{ const x=r()<p; return part("bar","c"+i,-243+(i%10)*54,-80+Math.floor(i/10)*66,{w:40,d:46,h:x?46:10,m:x?"bad":"pad",grow:1,delay:i*12}); }), n=B.filter(b=>b.m==="bad").length; return {B,L:[{id:"t",x:0,y:-80,z:46,dy:-52,text:n?`30일 중 ${n}일에 사고`:"30일 동안 멀쩡해 보여요",tone:n?"bad":"ok"},{id:"a1",x:-243,y:52,z:0,dy:48,text:"첫날",tone:"mute"},{id:"a2",x:243,y:52,z:0,dy:48,text:"30일째",tone:"mute"}]}; }},
      {n:"한 번에",k:"직접 해보기",h:"세 동작을 하나로 묶은 명령",
       b:`<p>CPU에는 읽고 더하고 쓰기를 <b>끊기지 않게</b> 하는 명령이 있어요. <b>원자적 명령</b>이라고 해요. 한 사람이 1,000번씩 더해요.</p>`,
       c:S=>{ const v=lost(S.k,S.atom), w=S.k*1000; return ctl(range("함께 더하는 사람","k",S.k,1,6,1,S.k+"명","1명","6명")+picks("더하는 방법","atom",["세 동작으로","한 번에"],S.atom))+`<p>${S.atom?`몇 명이 섞여도 <b>${num(w)}</b> 그대로예요.`:S.k===1?"혼자라서 맞아요. 사람을 늘려 보세요.":`${num(w)}이어야 하는데 <b>${num(v)}</b>만 남았어요. ${num(w-v)}번이 사라졌어요.`}</p>`; },
       r:`여러 코어가 한 값에 몰리면 이 명령도 서로 차례를 기다려요. 그래서 보통 덧셈보다 느릴 수 있어요.`,
       scene:S=>{ const v=lost(S.k,S.atom), w=S.k*1000, k=170/6000, a=part("bar","ok",-190,-60,{w:80,d:70,h:w*k,m:"steel",grow:1}), b=part("bar","got",-60,-60,{w:80,d:70,h:v*k,m:v===w?"green":"bad",grow:1}), c=part("chip","cpu",150,-60,{w:110,d:110,m:S.atom?"green":"sun",icon:S.atom?"lock":"split"}), p=seq(S.k,i=>part("person","p"+i,-190+i*72,110,{w:42,d:42,h:64,m:["acc","sun","violet","green","teal","navy"][i],delay:i*40})); return {B:[a,b,c,...p],L:[above(a,`맞는 답 ${num(w)}`,{tone:"mute",dy:v===w?-40:-26}),above(b,`나온 답 ${num(v)}`,{tone:v===w?"ok":"bad"}),under(c,S.atom?"한 명씩 통째로":"동작이 뒤섞여요",{tone:"sun"})],V:[[-190,-60,185],[250,110,0]]}; }},
      {n:"틈",k:"직접 해보기",h:"확인하고 나서 바꾸는 사이",legend:"다른 손님이 1초에 5명꼴로 온다고 보고 계산했어요.",
       b:`<p>마지막 한 자리예요. “남았네” 하고 <b>확인</b>한 뒤 결제가 끝날 때까지 틈이 있어요. 그사이 다른 손님도 “남았네” 해요.</p>`,
       c:S=>{ const p=twice(S); return ctl(picks("파는 방법","once",["확인하고 나서 팔기","남았을 때만 줄이기 (한 번에)"],S.once)+(S.once?"":GAP+range("확인과 결제 사이","gap",S.gap,0,6,1,ms(GAPS[S.gap]),"0.001초","1초")))+`<p>${S.once?"확인과 줄이기를 한 동작으로 묶었어요. 두 번째 손님은 <b>“방금 팔렸어요”</b>를 봐요.":p<.05?`같은 자리가 두 번 팔릴 확률은 <b>${pct(p)}</b>예요. 작아도 표가 많으면 꼭 만나요.`:`같은 자리가 두 번 팔릴 확률은 <b>${pct(p)}</b>예요.`}</p>`; },
       r:`파일도 똑같아요. “없으면 만들기”를 두 번에 나누지 말고, 없을 때만 만들어 달라고 한 번에 부탁해요.`,
       scene:S=>{ const two=!S.once&&twice(S)>=.05, b=board("1석",{fs:32}), a=part("laptop","lp0",-190,95,{ui:"web"}), c=part("laptop","lp1",110,95,{ui:S.once?"err":"web"}), t=part("mail","tk0",-190,190,{m:"sun",w:56,h:36}), u=part("mail","tk1",110,190,{m:"bad",w:56,h:36}); return {B:[b,a,c,t,...(two?[u]:[])],L:[above(b,"남은 자리",{tone:"mute"}),above(a,"손님 A",{tone:""}),above(c,S.once?"방금 팔렸어요":"손님 B",{tone:S.once?"mute":"sun"}),under(t,"12번 자리",{tone:"ok"}),...(two?[under(u,"또 12번 자리",{tone:"bad"})]:[])],W:[{...link(b,a,{turn:"x"}),flow:go2(1.6,"green",1)},{...link(b,c,{turn:"x"}),flow:S.once?null:go2(1.6,"green",1)}],V:[[110,200,0]]}; }},
      {n:"뒤바뀐 순서",k:"직접 해보기",h:"적은 순서와 보이는 순서가 달라요",legend:EX,
       b:`<p>A는 전광판에 새 소식을 쓰고, 다 됐다고 <b>깃발</b>을 올려요. CPU와 컴파일러는 빨라지려고 둘의 순서를 바꾸기도 해요.</p>`,
       c:S=>ctl(picks("순서를 지키라고 할까요?","fence",["그냥 두기","울타리 치기"],S.fence)+GAP+range("B에게 보이는 순간","t",S.t,0,2,1,["시작","하나만 끝남","둘 다 끝남"][S.t],"시작","끝"))+`<p>${S.t===0?"아직 깃발이 내려가 있어서 B는 기다려요.":S.t===2?"소식도 깃발도 새것이에요. 순서가 어떻든 여기서는 괜찮아요.":S.fence?"소식을 다 쓴 다음에 깃발이 올라가요. 지금 읽어도 <b>새 소식</b>이에요.":"깃발이 <b>먼저</b> 올라간 것처럼 보였어요. B는 옛 소식을 가져가요."}</p>`,
       r:`이 울타리를 메모리 배리어라고 해요. 잠금에는 이미 들어 있어서, 잠금을 잘 쓰면 걱정을 덜어요.`,
       scene:S=>{ const up=S.t>0, fresh=S.t===2||S.t===1&&S.fence, b=board(fresh?"새 소식":"옛 소식",{fs:25,x:-155}), a=who(0,-190,95), c=who(1,190,95), wall=part("bar","wall",30,-125,{w:14,d:110,h:46,m:"green"}), z=up?92:26; return {B:[b,a,c,{id:"pole",x:112,y:-128,z:0,w:8,d:8,h:140,tone:"dark"},prism("flag",[[120,z],[184,z+22],[120,z+44]],{y:-127,t:6,tone:up?"sun":""}),...(S.fence?[wall]:[])],L:[above(b,"전광판",{tone:"mute"}),above(a,"A가 써요"),under(c,!up?"B는 기다려요":fresh?"B: 새 소식이네!":"B: 옛 소식인데?",{tone:!up?"mute":fresh?"ok":"bad"}),{id:"fl",x:116,y:-124,z:140,dy:-24,text:up?"다 됐어요":"아직이에요",tone:up?"sun":"mute"},...(S.fence?[under(wall,"울타리",{tone:"ok"})]:[])],W:[link(b,a,{turn:"x",back:1}),{p:[[116,-110,2],[116,95,2],[156,95,2]],tone:"road",flow:up?go2(1.5,fresh?"green":"bad",1):null}]}; }}
    ]};
})();

const LOCK=(()=>{
  const COST=5, WT=[.5,1,2,5,10,50,200,1000], us=v=>v>=1000?v/1000+"ms":v+"µs", spin=w=>w, nap=()=>COST, mix=w=>w<=COST?w:COST*2;
  const TRAY=[10,25,15,10,30,15,20,10,15,25,10,15], bake=memo(n=>{ const f=Array(n).fill(0); for(const t of TRAY){ const k=f.indexOf(Math.min(...f)); f[k]+=t; } return {end:Math.max(...f),idle:n*Math.max(...f)-TRAY.reduce((a,b)=>a+b)}; });
  // 100번 가운데 w%가 고치기. 잇따른 읽기는 8명까지 함께
  const rw=memo((w,both)=>{ if(!both) return 100; const r=rng(12), q=seq(100,i=>i<w), a=q.map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); let t=0, run=0; for(const v of a){ if(v){ t++; run=0; } else { if(run%8===0) t++; run++; } } return t; });
  const KS=[1,2,4,8,16], CREW=8, par=memo(k=>{ const r=rng(31); let s=0; for(let i=0;i<20000;i++) s+=new Set(seq(CREW,()=>Math.floor(r()*k))).size; return s/20000; });
  const sample=k=>{ const r=rng(8); return seq(CREW,()=>Math.floor(r()*k)); };
  const man1=(id,x,y,m="acc",o={})=>part("person",id,x,y,{w:46,d:46,h:76,m,...o}), lk=(id,x,y,open,o={})=>part("osLock",id,x,y,{open:open?1:0,m:open?"green":"sun",...o}), oven=(i,x,y,o={})=>part("safe","ov"+i,x,y,{w:84,d:64,h:70,m:"steel",icon:"bolt",...o});
  const reset=S=>{ S.bread=2; S.nap=0; S.sold=0; S.vain=0; S.msg=0; S.ok=0; S.fail=0; };
  const PICK=[["숫자 하나 더하기","원자적 명령","잠금 없이 CPU 명령 하나로 끝나요."],["여러 값 고치기","보통 잠금","모두 고칠 때까지 아무도 못 들어오게 해요."],["거의 읽기만","읽기·쓰기 잠금","읽는 사람끼리는 막지 않아요."],["연결은 5개까지","세마포어","자리 수만큼만 들여보내요."],["일감 기다리기","조건 변수","자고 있다가 일감이 오면 깨워 줘요."]];
  return {id:"lock",title:"자물쇠의 종류",sub:"빵집 주방 하나로, 기다리고 들여보내고 깨우는 방법을 모두 배워요.",legend:SIM,key:"잠금 lock 뮤텍스 mutex 임계 구역 스핀락 spinlock 세마포어 semaphore 조건 변수 condition variable CAS lock-free",
    init:()=>({step:0,w:3,n:2,wr:10,both:1,g:0,all:0,crew:4,pick:0,bread:2,nap:0,sold:0,vain:0,msg:0,ok:0,fail:0}), enter:reset, changed:(S,k)=>{ if(k==="crew"||k==="all") reset(S); },
    acts:{bake:S=>{ if(S.bread>=4){ S.msg=1; return; } S.msg=2; if(S.nap){ if(S.all) S.vain+=S.nap-1; S.nap--; S.sold++; S.msg=3; } else S.bread++; }, come:S=>{ if(S.bread){ S.bread--; S.sold++; S.msg=4; } else if(S.nap<5){ S.nap++; S.msg=5; } else S.msg=6; },
      cas:S=>{ if(S.ok>=S.crew){ S.ok=S.fail=0; return; } S.ok++; S.fail+=S.crew-S.ok; if(S.ok>=S.crew) return false; }},
    goals:[["열쇠와 임계 구역",0],["돌며 기다리기, 자며 기다리기",1],["자리가 여러 개일 때",2],["읽는 사람끼리는 함께",3],["크게 잠글까, 잘게 잠글까",4],["잤다가 깨우기",5],["잠금 없이 고치기",6],["상황에 맞게 고르기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["주방 열쇠","1개",0],["안에 있는 사람","1명",1]]; if(s===1){ const w=WT[S.w]; return [["기다릴 시간",us(w),0],["덜 드는 쪽",w<COST?"돌며":w>COST?"자며":"비겨요",1]]; }
      if(s===2){ const a=bake(S.n); return [["다 굽는 데",a.end+"분",1],["오븐이 논 시간",a.idle+"분",0]]; } if(s===3) return [["100번 끝내는 데",rw(S.wr,S.both)+"분",1]]; if(s===4) return [["자물쇠",KS[S.g]+"개",0],["함께 일하는 사람",num1(+par(KS[S.g]).toFixed(1))+"명",1]];
      if(s===5) return [["판 빵",S.sold+"개",0],["자는 손님",S.nap+"명",0],["헛걸음",S.vain+"번",1]]; if(s===6) return [["성공",S.ok+"번",0],["다시 하기",S.fail+"번",1]]; return [["알맞은 도구",PICK[S.pick][1],1]]; },
    steps:[
      {n:"열쇠 하나",k:"개념",h:"주방에는 한 명씩만 들어가요",legend:EX,
       b:`<p>빵집 주방 열쇠가 <b>하나</b>예요. 들어가며 잠그고, 나오며 풀어요. 이 열쇠가 <b>잠금</b>(뮤텍스)이에요.</p><p>잠그고 하는 일을 <b>임계 구역</b>이라고 해요. 함께 쓰는 것을 고치는 부분만 넣고, 짧게 끝내야 줄이 안 생겨요.</p>`,
       r:`열쇠는 약속이에요. 한 곳이라도 열쇠 없이 고치면 앞 레슨의 사고가 다시 생겨요.`,
       scene:()=>{ const pad=part("pad","room",120,0,{w:250,d:230,h:10}), a=man1("in",60,40,"sun",{z:10}), t=oven(0,175,-35,{z:10}), l=lk("key",-60,0,0), q=seq(3,i=>man1("q"+i,-165-i*70,0,["acc","violet","green"][i])); return {B:[pad,a,t,l,...q],L:[above(t,"주방",{tone:"mute"}),above(a,"일하는 중",{tone:"sun"}),above(l,"잠김",{tone:"bad"}),above(q[1],"기다리는 줄",{tone:"mute"})]}; }},
      {n:"기다리는 법",k:"직접 해보기",h:"문 앞에서 계속 볼까, 잘까?",legend:"재우고 깨우는 데 드는 시간을 5µs로 보고 견줬어요. 아주 높은 막대는 잘랐어요.",
       b:`<p>문고리를 계속 당기며 <b>돌면</b> 바로 들어가지만 그동안 CPU를 써요. <b>자면</b> 쉬지만, 재우고 깨우는 데 5µs가 들어요.</p>`,
       c:S=>{ const w=WT[S.w]; return ctl(range("열쇠가 나올 때까지","w",S.w,0,7,1,us(w),"0.5µs","1ms"))+`<p>${w<COST?"금방 열리니 돌며 기다리는 쪽이 싸요.":w===COST?"둘이 똑같이 들어요. 여기가 갈림길이에요.":`돌면 CPU를 <b>${us(w)}</b>나 버려요. 자는 쪽이 싸요.`} ‘조금 돌다 자기’는 아무리 나빠도 싼 쪽의 두 배예요.</p>`; },
       r:`돌며 기다리는 잠금을 스핀락이라고 해요. 코어가 하나뿐이면 도는 동안 열쇠 쥔 쪽이 일을 못 해서 손해예요.`,
       scene:S=>{ const w=WT[S.w], v=[spin(w),nap(w),mix(w)], best=Math.min(...v), NM=["돌기","자기","조금 돌다 자기"], B=v.map((x,i)=>part("bar","b"+i,-200+i*190,-60,{h:Math.max(5,Math.min(x,24)*7),m:x===best?"green":x>COST*2?"bad":"steel",grow:1})), p=v.map((_,i)=>man1("m"+i,-200+i*190,60,["acc","violet","sun"][i])); return {B:[...B,...p],L:[...B.map((b,i)=>above(b,`CPU ${us(v[i])}`,{tone:v[i]===best?"ok":v[i]>COST*2?"bad":"mute"})),...p.map((b,i)=>under(b,NM[i]))],V:[[-200,-60,180]]}; }},
      {n:"자리 여러 개",k:"직접 해보기",h:"오븐 수만큼만 들여보내요",legend:"굽는 시간이 10~30분인 빵 12판을 빈 오븐에 차례로 넣어 계산했어요.",
       b:`<p>오븐이 3개면 세 명까지 써도 돼요. 빈자리 수를 세어 두고, 0이면 기다리게 해요. 이걸 <b>세마포어</b>라고 해요.</p>`,
       c:S=>{ const a=bake(S.n), o=bake(1); return ctl(range("오븐","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>12판을 다 굽는 데 <b>${a.end}분</b>이에요. ${S.n===1?"자리가 하나면 열쇠 하나와 거의 같아요.":`한 개일 때보다 ${(o.end/a.end).toFixed(1)}배 빨라요.${a.idle>40?" 이제 노는 오븐이 꽤 생겨요.":""}`}</p>`; },
       r:`데이터베이스 연결을 몇 개까지만 쓰게 할 때도 이 방법을 써요. 자리보다 많이 오면 줄을 서요.`,
       scene:S=>{ const v=seq(S.n,i=>oven(i,(i-(S.n-1)/2)*106,-70,{m:"sun",delay:i*40})), left=12-S.n, p=seq(left,i=>part("pack","t"+i,-150+(i%6)*62,80+Math.floor(i/6)*58,{w:46,d:40,h:20,delay:i*20})); return {B:[...v,...p],L:[...v.map((b,i)=>above(b,`${TRAY[i]}분`,{tone:"sun"})),{id:"wait",x:5,y:80+Math.floor((left-1)/6)*58,z:0,dy:62,text:`기다리는 ${left}판`,tone:"mute"}]}; }},
      {n:"함께 읽기",k:"직접 해보기",h:"보기만 할 때는 여럿이 봐요",legend:"한 번에 1분씩, 읽는 사람은 8명까지 함께 본다고 보고 계산했어요.",
       b:`<p>조리법 책을 <b>읽는</b> 사람끼리는 부딪히지 않아요. <b>고치는</b> 사람만 혼자 쓰면 돼요. 모두 100번 펼쳐요.</p>`,
       c:S=>{ const t=rw(S.wr,S.both); return ctl(picks("잠그는 방법","both",["늘 한 명만","읽기는 함께"],S.both)+GAP+range("고치는 비율","wr",S.wr,0,50,5,S.wr+"%","읽기만","절반은 고침"))+`<p>${!S.both?"읽는 사람도 줄을 서요. 누가 오든 <b>100분</b>이에요.":`<b>${t}분</b>이면 끝나요. ${S.wr<=5?"거의 읽기뿐이라 크게 빨라요.":S.wr<=20?"고치는 사람이 끼어들 때마다 흐름이 끊겨요.":"고치는 일이 잦으면 이득이 작아져요."}`}</p>`; },
       r:`이걸 읽기·쓰기 잠금이라고 해요. 관리할 것이 늘어서, 아주 짧게 읽을 때는 보통 잠금이 나을 때도 있어요.`,
       scene:S=>{ const b=part("doc","book",0,-40,{w:110,d:30,h:104,m:"sun"}), n=8, v=seq(n,i=>man1("r"+i,-245+i*70,100,S.both||!i?"acc":"steel",{w:40,d:40,h:64,delay:i*30})), w=man1("wr",200,-120,"bad"); return {B:[b,...v,w],L:[above(b,"조리법 책",{tone:"mute"}),{id:"rd",x:0,y:100,z:0,dy:54,text:S.both?"읽는 사람은 함께":"읽기만 해도 줄 서기",tone:S.both?"ok":"mute"},above(w,"고칠 때는 혼자",{tone:"bad"})],V:[[-245,100,0],[245,100,0]]}; }},
      {n:"잠금 크기",k:"직접 해보기",h:"창고를 통째로? 칸마다 따로?",legend:"8명이 아무 칸이나 고르는 장면을 2만 번 만들어 평균을 냈어요.",
       b:`<p>창고에 자물쇠를 <b>하나</b>만 달면 8명 중 한 명만 일해요. 칸을 나눠 따로 잠그면 다른 칸은 함께 쓸 수 있어요.</p>`,
       c:S=>{ const k=KS[S.g]; return ctl(range("자물쇠 수","g",S.g,0,4,1,k+"개","통째로","잘게"))+`<p>${k===1?"누가 어느 칸을 쓰든 나머지 7명은 기다려요.":`평균 <b>${par(k).toFixed(1)}명</b>이 함께 일해요. 같은 칸을 고른 사람만 기다려요.`} ${k>=8?`대신 창고 전체를 셀 때는 ${k}개를 모두 잠가야 해요.`:""}</p>`; },
       r:`처음에는 크게 잠가서 맞게 만들고, 줄이 길다는 게 보이면 나누는 편이 안전해요.`,
       scene:S=>{ const k=KS[S.g], use=sample(k), col=Math.min(k,4), rows=Math.ceil(k/4), sx=k===1?0:k===2?170:126, B=[], L=[]; let on=0; for(let i=0;i<k;i++){ const u=use.includes(i), x=(i%col-(col-1)/2)*sx, y=(Math.floor(i/4)-(rows-1)/2)*100-10, big1=k===1, d=part("drawers","dr"+i,x,y,{w:big1?190:84,d:big1?74:40,h:big1?120:58,r:big1?4:2,c:big1?6:2,open:u?0:-1,m:u?"card":"steel",delay:i*20}); on+=u; B.push(d,lk("lk"+i,x,y,!u,{z:d.h,w:big1?46:28,d:big1?24:14,h:big1?62:36,delay:i*20})); } return {B,L:[{id:"on",x:0,y:-((rows-1)/2)*100-10,z:k===1?182:94,dy:-34,text:`이번에는 ${on}칸에서 일해요`,tone:"sun"}],V:[[-220,150,0],[220,-150,0]]}; }},
      {n:"깨워 주기",k:"직접 해보기",h:"빵이 나오면 깨워 줄게요",legend:"진열대에는 빵을 4개까지 놓을 수 있어요.",
       b:`<p>빵이 없는데 열쇠를 쥐고 기다리면 빵장수도 못 들어와요. 그래서 손님은 <b>열쇠를 내려놓고</b> 자요. 빵이 나오면 깨워요.</p>`,
       c:S=>ctl(picks("누구를 깨울까요?","all",["한 명만","모두"],S.all)+GAP+act("bake","빵 하나 굽기")+act("come","손님 들어오기",1))+`<p>${["손님을 불러 빵을 다 팔고, 더 불러 보세요.","진열대가 꽉 찼어요. 이번에는 빵장수가 기다려요.","빵을 하나 놓았어요.",S.all&&S.nap?"모두 깨웠지만 빵은 하나예요. 나머지는 <b>다시 잠들어요.</b>":"자던 손님이 깨어나 빵을 가져갔어요.","빵이 있어서 바로 가져갔어요.","빵이 없어서 손님이 잠들었어요.","쉬는 자리가 꽉 찼어요. 빵을 구워 주세요."][S.msg]}</p>`,
       r:`이걸 조건 변수라고 해요. 깨어난 뒤에도 빵이 정말 있는지 꼭 다시 봐요. 그사이 남이 집어 갔을 수 있어요.`,
       scene:S=>{ const s=part("osShelf","shelf",0,-20,{n:S.bread,max:4,w:200,d:74,h:140}), b=man1("baker",-190,-20,"sun"), z=seq(S.nap,i=>man1("z"+i,-130+i*70,130,"violet",{h:62})); return {B:[s,b,...z],L:[above(s,`빵 ${S.bread}개`,{tone:S.bread?"sun":"bad",dy:-38}),above(b,S.bread>=4?"빵장수도 쉬어요":"빵장수",{tone:"mute"}),...(S.nap?[{id:"zz",x:-130+(S.nap-1)*35,y:130,z:0,dy:50,text:`자는 손님 ${S.nap}명`,tone:"mute"}]:[])],W:[{p:[[-158,-20,2],[-110,-20,2]],tone:"road"}],V:[[-150,150,0],[190,150,0]]}; }},
      {n:"잠금 없이",k:"직접 해보기",h:"그대로일 때만 바꿔 주세요",legend:"모두 같은 박자로 움직인다고 본 계산이에요. 한 박자에 한 명만 성공해요.",
       b:`<p>판매 숫자판을 읽고 새 값을 만든 뒤 “아직 <b>그대로면</b> 바꿔 주세요” 해요. 누가 먼저 바꿨으면 다시 읽고 또 해요.</p>`,
       c:S=>ctl(range("한꺼번에 온 사람","crew",S.crew,1,6,1,S.crew+"명","1명","6명")+playBtn("cas",S.ok>=S.crew?"처음부터":"한 박자씩",800))+`<p>${S.ok===0?"시작해 보세요. 다시 하는 횟수를 세어 볼게요.":S.ok<S.crew?`${S.ok}명이 성공했어요. 나머지 ${S.crew-S.ok}명은 숫자가 바뀌어서 다시 해요.`:`모두 끝났어요. ${S.fail?`${S.crew}명이 하려고 <b>${S.fail}번</b>을 더 했어요.`:"혼자라서 다시 할 일이 없었어요."}`}</p>`,
       r:`이 명령을 비교 후 교체(CAS)라고 해요. 재우고 깨울 일이 없지만, 몰릴수록 헛수고가 빨리 늘어요.`,
       scene:S=>{ const b=part("monitor","num",0,-110,{w:160,d:60,h:124,text:String(S.ok),fs:38}), v=seq(S.crew,i=>{ const d=i<S.ok; return man1("c"+i,-190+i*76+(6-S.crew)*38,100,d?"green":"acc",{h:70}); }); return {B:[b,...v],L:[above(b,"판매 숫자판",{tone:"mute"}),...v.map((p,i)=>i%2&&S.crew>4?under(p,i<S.ok?"성공":S.ok?"다시":"준비",{tone:i<S.ok?"ok":S.ok?"bad":"mute"}):above(p,i<S.ok?"성공":S.ok?"다시":"준비",{tone:i<S.ok?"ok":S.ok?"bad":"mute"}))],W:v.filter((_,i)=>i===S.ok-1).map(p=>({...link(p,b,{turn:"y"}),flow:go2(.9,"green",1)})),V:[[-200,110,0],[200,110,0]]}; }},
      {n:"고르기",k:"직접 해보기",h:"어떤 자물쇠가 어울릴까요?",legend:EX,
       b:`<p>가장 단순한 것부터 떠올려요. 값 하나면 명령 하나로, 여러 개면 잠금으로. 나머지는 <b>필요할 때만</b> 꺼내요.</p>`,
       c:S=>ctl(picks("어떤 일인가요?","pick",PICK.map(p=>p[0]),S.pick))+`<p>${josa(PICK[S.pick][1],"이","가")} 어울려요. ${PICK[S.pick][2]}</p>`,
       r:`자물쇠는 스스로 만들면 틀리기 쉬워요. 언어에 들어 있는 것을 써요.`,
       scene:S=>{ const s=S.pick, note=(b,t,o)=>({...above(b,t),tone:"sun",...o});
         if(s===0){ const c=part("chip","cpu",0,0,{w:130,d:130,h:40,m:"green",icon:"bolt",c:"#fff"}); return {B:[c],L:[note(c,"명령 하나",{dy:-60})],V:[[-150,0,0],[150,0,0]]}; }
         if(s===1){ const l=lk("key",-130,0,0,{w:90,d:48,h:120}), v=seq(3,i=>part("pack","v"+i,20+i*92,0,{w:70,d:60,h:50,text:["재고","판매","돈"][i],fs:17,m:["sun","violet","acc"][i]})); return {B:[l,...v],L:[note(l,"잠금"),{...above(v[1],"셋을 한꺼번에"),tone:"mute"}]}; }
         if(s===2){ const b=part("doc","book",0,-60,{w:110,d:30,h:104,m:"sun"}), v=seq(5,i=>man1("r"+i,-150+i*76,80,"acc",{h:64,w:40,d:40})); return {B:[b,...v],L:[note(b,"읽기는 함께")]}; }
         if(s===3){ const d=part("db","db",190,0,{h:100,w:110,d:110}), v=seq(5,i=>part("osPipe","pp"+i,10,(i-2)*58,{w:150,h:26,d:26,max:3,n:3})); return {B:[d,...v],L:[note(d,"자리 5개")]}; }
         const h=part("osShelf","shelf",0,-20,{n:1,max:4,w:200,d:74,h:140}), z=seq(3,i=>man1("z"+i,-90+i*76,110,"violet",{h:62})); return {B:[h,...z],L:[note(h,"왔어요, 일어나세요",{dy:-38}),{...under(z[1],"자는 일꾼"),tone:"mute"}]}; }}
    ]};
})();

const SYNC=(()=>{
  const cook=(i,x,y,o={})=>part("person","ck"+i,x,y,{w:50,d:50,h:82,m:["acc","sun","violet","green","teal"][i%5],...o});
  // 칼과 도마는 윤곽을 밀어내서 그려요
  const knife=(x,y,o={})=>[prism("kb"+(o.k||""),[[x-58,y-11],[x+18,y-11],[x+18,y+11],[x-36,y+11]],{axis:"z",z:o.z||0,t:6,tone:""}),{id:"kh"+(o.k||""),x:x+18,y:y-7,z:o.z||0,w:40,d:14,h:10,tone:"dark"}];
  const plate=(x,y,z=0)=>({id:"bd",x:x-56,y:y-36,z,w:112,d:72,h:10,tone:"sun",top:"도마"});
  const spot=(x,y,id="s")=>({id,x:x-60,y:y-36,z:0,w:120,d:72,h:10});
  // 네 모서리: A 왼쪽 위, 칼 오른쪽 위, B 오른쪽 아래, 도마 왼쪽 아래
  const X=155, Y=105, square=(o={})=>{ const a=cook(0,-X,-Y,o.a), b=cook(1,X,Y,o.b), kn=spot(X,-Y,"kn"), bo=spot(-X,Y,"bo"); return {a,b,kn,bo,B:[a,b,...knife(X,-Y),plate(-X,Y),...(o.B||[])]}; };
  const hold=(it,who)=>({...link(it,who),tone:"solid",arrow:1}), want=(who,it)=>({...link(who,it),tone:"bad",arrow:1});
  const LINE=["둘 다 빈손이에요.","A가 칼을 집었어요.","B가 도마를 집었어요.","A는 도마가 필요한데 B가 쥐고 있어요. 기다려요.","B는 칼이 필요한데 A가 쥐고 있어요. <b>둘 다 멈췄어요.</b>"];
  const BRK=[["그대로","네 가지가 모두 모여서 멈춰요.","없음"],["칼 한 자루 더","혼자만 쓰는 물건이 하나 줄었어요. 모든 물건을 이렇게 늘릴 수는 없어요.","혼자만 쓰기"],["둘 다 한꺼번에","둘 다 비었을 때만 함께 집어요. 쓰지 않는 물건까지 오래 쥐기 쉬워요.","쥔 채 기다리기"],["빼앗아 오기","B의 도마를 거둬 와요. B가 하던 일은 처음부터 다시 해야 해요.","빼앗지 못함"],["늘 칼부터","B도 칼부터 찾으니 빈손으로 기다려요. 품이 적게 들어서 <b>가장 많이 써요.</b>","고리로 기다리기"]];
  // 젓가락 i는 i번과 i+1번 자리 사이. 0번부터 한 번씩 두 바퀴
  const meal=memo(o=>{ const own=Array(5).fill(-1), n=o===2?4:5, pr=seq(5,i=>{ const p=[i,(i+4)%5]; if(o===1) p.sort((a,b)=>a-b); return p; }); for(let i=0;i<n;i++) if(own[pr[i][0]]<0) own[pr[i][0]]=i; for(let i=0;i<n;i++){ const [a,b]=pr[i]; if(own[a]===i&&own[b]<0) own[b]=i; } return {own,eat:pr.map(([a,b],i)=>own[a]===i&&own[b]===i),n}; });
  const NODE=[[-275,-85],[-105,-85],[95,-85],[95,105],[-105,105]], NM=["A","B","C","D","E"], EDGE=[[1,2,3,4,1],[1,2,3,4,-1]];
  const walk=S=>{ const e=EDGE[S.gr], path=[0]; let ring=null, end=false; for(let i=0;i<S.hop;i++){ const nx=e[path.at(-1)]; if(nx<0){ end=true; break; } if(path.includes(nx)){ ring=path.slice(path.indexOf(nx)); break; } path.push(nx); } return {path,ring,end}; };
  const TO=[.2,.5,1,2,5,10,30], sec=v=>v+"초", falseP=t=>Math.exp(-t);
  // 은행원: 그릇 12개. 필요한 수, 지금 쥔 수
  const NEED=[10,4,9], HELD=[5,2,2], bank=g=>{ const h=HELD.map((v,i)=>v+(i+1===g)); let av=12-h.reduce((a,b)=>a+b), left=[0,1,2], order=[]; const free=av; for(;;){ const i=left.find(k=>NEED[k]-h[k]<=av); if(i===undefined) break; av+=h[i]; order.push(i); left=left.filter(k=>k!==i); } return {h,free,order,safe:!left.length}; };
  // 화구 2개. 작은 냄비는 5분에 하나, 큰 냄비는 한꺼번에 둘
  const GAPM=[2,2.5,3,4,6,10], pots=memo((gap,fair)=>{ const r=rng(17), come=[]; for(let t=0;t<200;) come.push(t+=gap*(.5+r())); const f=[0,0], q=[], big=30; let cut=0, k=0;
    for(let t=0;t<=big+120;t+=.25){ while(come[k]<=t) q.push(come[k++]); const here=t>=big; if(here&&f[0]<=t&&f[1]<=t) return {wait:t-big,cut}; for(const i of [0,1]) if(f[i]<=t&&q.length&&!(here&&fair&&q[0]>big)){ if(q.shift()>big) cut++; f[i]=t+5; } }
    return {wait:120,cut,over:1}; });
  const again=S=>{ S.r=rng(41); S.hit=0; S.done=0; S.wa=S.wb=0; };
  return {id:"sync",title:"서로 기다리다 멈추면",sub:"칼 하나, 도마 하나인 부엌에서 아무도 못 움직이는 까닭을 찾아요.",legend:EX,key:"교착 상태 데드락 deadlock 라이브록 livelock 기아 starvation 은행원 알고리즘 철학자",
    init:()=>({step:0,n:0,brk:0,ord:0,gr:0,hop:0,kill:0,to:3,wide:1,give:0,gap:3,fair:0,r:rng(41),hit:0,done:0,wa:0,wb:0}),
    enter:S=>{ S.hop=S.kill=0; again(S); if(S.step===0) S.n=0; }, changed:(S,k)=>{ if(k==="gr") S.hop=S.kill=0; if(k==="wide") again(S); },
    acts:{tick:S=>{ S.n=S.n>=4?0:S.n+1; return S.n<4; }, hop:S=>{ const w=walk(S); if(!w.ring&&!w.end) S.hop++; }, kill:S=>{ S.kill=1; }, redo:S=>{ S.hop=S.kill=0; },
      meet:S=>{ if(S.done) again(S); S.wa=1+Math.floor(S.r()*S.wide); S.wb=1+Math.floor(S.r()*S.wide); if(S.wa===S.wb){ S.hit++; return S.hit<8; } S.done=1; return false; }},
    goals:[["둘 다 멈추는 순간",0],["교착의 네 조건",1],["식사하는 철학자",2],["기다림의 고리 찾기",3],["시간을 정해 물러나기",4],["움직이는데 못 나아갈 때",5],["미리 따져 보고 빌려주기",6],["끝없이 밀리는 일",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["움직일 수 있는 사람",S.n<4?"있어요":"없어요",1]]; if(s===1) return [["깨진 조건",BRK[S.brk][2],1],["교착",S.brk?"안 생겨요":"생길 수 있어요",0]];
      if(s===2){ const m=meal(S.ord); return [["지금 먹는 사람",m.eat.filter(Boolean).length+"명",1],["끝까지 먹는 사람",(S.ord?m.n:0)+"명",0]]; }
      if(s===3){ const w=walk(S); return [["따라간 칸",w.path.length-1+(w.ring?1:0)+"칸",0],["고리",S.kill?"풀렸어요":w.ring?"찾았어요":w.end?"없어요":"찾는 중",1]]; }
      if(s===4) return [["헛되이 물러날 확률",pct(falseP(TO[S.to])),0],["멈춰 있는 시간",sec(TO[S.to]),1]]; if(s===5) return [["부딪힌 횟수",S.hit+"번",1],["또 부딪힐 확률",S.wide===1?"100%":pct(1/S.wide),0]];
      if(s===6){ const b=bank(S.give); return [["남은 그릇",b.free+"개",0],["판정",b.safe?"안전해요":"위험해요",1]]; } const p=pots(GAPM[S.gap],S.fair); return [["큰 냄비가 기다린 시간",p.over?"2시간 넘게":Math.round(p.wait)+"분",1],["새치기",p.cut+"번",0]]; },
    steps:[
      {n:"교착",k:"직접 해보기",h:"서로 놓기만 기다려요",
       b:`<p>두 요리사 모두 <b>칼과 도마</b>가 필요해요. A는 칼부터, B는 도마부터 집어요. 0부터 한 동작씩 따라가 보세요.</p>`,
       c:S=>ctl(range("동작","n",S.n,0,4,1,S.n,"0","4")+playBtn("tick","순서대로 보기",1000))+`<p>${LINE[S.n]}</p>`,
       r:`쥔 채로 서로를 기다려 아무도 못 움직이는 상태를 교착 상태(데드락)라고 해요.`,legend:"검은 화살표는 쥐고 있는 것, 빨간 화살표는 기다리는 것이에요.",
       scene:S=>{ const n=S.n, q=square(), W=[]; if(n>0) W.push(hold(q.kn,q.a)); if(n>1) W.push(hold(q.bo,q.b)); if(n>2) W.push(want(q.a,q.bo)); if(n>3) W.push(want(q.b,q.kn)); return {B:q.B,L:[above(q.a,n>2?"도마 주세요":n?"칼을 쥐었어요":"A",{tone:n>2?"bad":""}),above(q.b,n>3?"칼 주세요":n>1?"도마를 쥐었어요":"B",{tone:n>3?"bad":"sun"})],W,V:[[-X,-Y,120]]}; }},
      {n:"네 조건",k:"직접 해보기",h:"하나만 깨도 멈추지 않아요",legend:"검은 화살표는 쥐고 있는 것, 빨간 화살표는 기다리는 것이에요.",
       b:`<p>네 가지가 <b>모두</b> 모여야 교착이 생겨요. 혼자만 쓰고, 쥔 채 기다리고, 빼앗지 못하고, 고리로 기다려요.</p>`,
       c:S=>ctl(picks("무엇을 바꿔 볼까요?","brk",BRK.map(b=>b[0]),S.brk))+`<p>${BRK[S.brk][1]}</p>`,
       r:`그래서 여러 잠금을 잡을 때는 순서를 정해 두고, 모든 코드가 똑같이 지켜요.`,
       scene:S=>{ const k=S.brk, q=square(), B=[...q.B], W=[], ok=k>0; let la="A: 도마 주세요", lb="B: 칼 주세요", ta="bad", tb="bad";
         if(k===0) W.push(hold(q.kn,q.a),hold(q.bo,q.b),want(q.a,q.bo),want(q.b,q.kn));
         if(k===1){ B.push(...knife(X+150,Y-10,{k:"2"})); W.push(hold(q.kn,q.a),hold(q.bo,q.b)); la="A: 곧 차례가 와요"; ta=""; lb="B: 요리 중"; tb="ok"; W.push(want(q.a,q.bo)); }
         if(k===2){ W.push(hold(q.kn,q.a),hold(q.bo,q.a)); la="A: 둘 다 집었어요"; ta="ok"; lb="B: 빈손으로 기다려요"; tb="mute"; }
         if(k===3){ W.push(hold(q.kn,q.a),hold(q.bo,q.a)); la="A: 요리 중"; ta="ok"; lb="B: 처음부터 다시"; tb="bad"; }
         if(k===4){ W.push(hold(q.kn,q.a),hold(q.bo,q.a),want(q.b,q.kn)); la="A: 요리 중"; ta="ok"; lb="B: 칼부터 기다려요"; tb="mute"; }
         return {B,L:[above(q.a,la,{tone:ta}),above(q.b,lb,{tone:tb})],W,V:[[-X,-Y,120],[X+(k===1?200:60),Y,0]]}; }},
      {n:"철학자",k:"직접 해보기",h:"다섯 명, 젓가락도 다섯 짝",legend:"0번 자리부터 한 짝씩, 두 바퀴를 돌며 집은 결과예요. 색칠한 접시가 먹는 사람이에요.",
       b:`<p>먹으려면 <b>양옆 두 짝</b>이 다 필요해요. 모두 같은 쪽부터 집으면 한 짝씩 쥐고 영원히 기다려요.</p>`,
       c:S=>ctl(picks("어떤 규칙으로 할까요?","ord",["같은 쪽부터","작은 번호부터","네 명만 앉기"],S.ord))+`<p>${["다섯 명이 한 짝씩 쥐었어요. 다섯 명짜리 <b>고리</b>예요.","4번은 3번 짝부터 찾아요. 그래서 4번 짝이 남아 0번이 먹고, 끝나면 이웃이 이어 먹어요.","다섯 짝을 네 명이 쓰니 누군가는 <b>꼭 두 짝</b>을 얻어요. 끝나면 이웃이 이어 먹어요."][S.ord]}</p>`,
       r:`물건이 많아도 규칙은 같아요. 번호를 붙이고 작은 번호부터 잡으면 고리가 생기지 않아요.`,
       scene:S=>{ const m=meal(S.ord), B=[{...CYL,id:"table",x:-170,y:-170,z:0,w:340,d:340,h:24,tone:"dark"}], pos=(i,r)=>[Math.cos(i*Math.PI*.4)*r,Math.sin(i*Math.PI*.4)*r], L=[]; for(let i=0;i<5;i++){ const on=i<m.n, [x,y]=pos(i,112), [px,py]=pos(i,222), own=m.own[i], slot=i+(own===i?.32:own<0?.5:.68), [a,b]=pos(slot,124); B.push({...CYL,id:"dish"+i,x:x-36,y:y-36,z:24,w:72,d:72,h:10,top:String(i),tone:m.eat[i]?"acc":""},{id:"stick"+i,x:a-38,y:b-5,z:24,w:76,d:10,h:8,p:[[-.5,-.28],[.5,-.5],[.5,.5],[-.5,.28]],axis:"z",rot:slot*Math.PI*.4,tone:"sun"}); if(on) B.push(cook(i,px,py,{w:42,d:42,h:62})); }
         const e=m.eat.indexOf(true); if(e>=0){ const [x,y]=pos(e,222); L.push({id:"eat",x,y,z:62,dy:-24,text:`${e}번이 먹어요`,tone:"ok"}); } else L.push({id:"eat",x:0,y:0,z:34,dy:0,text:"아무도 못 먹어요",tone:"bad"}); return {B,L,V:[[-240,-60,60],[240,60,0]]}; }},
      {n:"고리 찾기",k:"직접 해보기",h:"누가 누구를 기다리는지 따라가요",legend:"화살표는 ‘저 사람이 놓기를 기다려요’라는 뜻이에요.",
       b:`<p>사람이 많으면 눈으로 못 찾아요. 기다리는 쪽으로 화살표를 긋고 <b>계속 따라가요.</b> 갔던 곳에 다시 오면 교착이에요.</p>`,
       c:S=>{ const w=walk(S); return ctl(picks("어떤 부엌인가요?","gr",["첫째 부엌","둘째 부엌"],S.gr)+GAP+(S.kill||w.end?act("redo","처음부터",1):w.ring?act("kill","E에게 양보시키기"):act("hop","화살표 따라가기")))+`<p>${S.kill?"E가 하던 일을 물리고 내려놓았어요. D가 이어받고, 차례로 모두 풀려요.":w.ring?`${NM[w.ring[0]]}에게 다시 왔어요. <b>${w.ring.map(i=>NM[i]).join(", ")}</b>의 고리예요. 한 명이 물러나야 풀려요.`:w.end?"E는 아무도 안 기다려요. E가 끝나면 차례로 풀려요. <b>교착이 아니에요.</b>":S.hop?`지금은 ${NM[w.path.at(-1)]}예요. 더 따라가 보세요.`:"A부터 시작해요."}</p>`; },
       r:`데이터베이스는 이렇게 고리를 찾아 작업 하나를 취소하곤 해요. 보통의 운영체제는 앱의 교착까지 풀어 주지 않아요.`,
       scene:S=>{ const w=walk(S), e=EDGE[S.gr], at=w.path.at(-1), B=NODE.map(([x,y],i)=>cook(i,x,y,{m:S.kill?(i===4?"off":"green"):w.ring?.includes(i)?"bad":w.path.includes(i)&&S.hop||i===0?"sun":"steel"})), W=[]; e.forEach((t,i)=>{ if(t<0||S.kill&&(i===4||t===4)) return; const on=w.ring?.includes(i)&&!S.kill; W.push({...link(B[i],B[t]),tone:on?"bad":"solid",arrow:1}); }); return {B,L:B.map((b,i)=>{ const t=S.kill&&i===4?"E 물러남":!S.kill&&i===at&&!w.ring?`${NM[i]} 여기`:S.gr&&i===4&&w.end?"E 일하는 중":NM[i], o={tone:S.kill?(i===4?"mute":"ok"):w.ring?.includes(i)?"bad":i===at?"sun":"mute"}; return i>2?under(b,t,o):above(b,t,o); }),W}; }},
      {n:"시간 제한",k:"직접 해보기",h:"기다리다 안 되면 물러나요",legend:"평소 기다림은 평균 1초이고 들쭉날쭉하다고 본 계산이에요.",
       b:`<p>고리를 찾기 어려우면 <b>시간을 정해요.</b> 그때까지 못 얻으면 쥔 것도 내려놓고 나중에 다시 해요. 얼마로 할까요?</p>`,
       c:S=>{ const t=TO[S.to]; return ctl(range("기다려 줄 시간","to",S.to,0,6,1,sec(t),"0.2초","30초"))+`<p>${t<1?"너무 급해요. 곧 차례가 올 사람도 자꾸 물러나요.":t<5?"멀쩡한데 물러나는 일이 아직 있어요. 조금 더 기다려 볼까요?":t<=10?"멀쩡할 때는 거의 안 물러나고, 멈춰도 금방 풀려요.":`멀쩡할 때는 안 물러나요. 대신 교착이면 ${sec(t)} 동안 그대로 서 있어요.`}</p>`; },
       r:`물러난 일은 처음부터 다시 해도 괜찮아야 해요. 반쯤 고친 것은 되돌려 놓고 나와요.`,
       scene:S=>{ const t=TO[S.to], p=falseP(t), a=part("bar","fa",-40,-30,{w:86,d:76,h:Math.max(4,p*180),m:p>.2?"bad":"sun",grow:1}), b=part("bar","st",140,-30,{w:86,d:76,h:Math.max(4,t*6),m:t>10?"bad":"sun",grow:1}), c=part("clock","ck",-230,-30,{w:110,d:110,h:132,t:Math.min(.99,t/30),st:t>10?"bad":"ok"}); return {B:[c,a,b],L:[under(c,`${sec(t)} 뒤 물러나기`,{tone:"sun"}),above(a,pct(p),{tone:p>.2?"bad":"mute"}),under(a,"멀쩡한데 물러남"),above(b,sec(t),{tone:t>10?"bad":"mute"}),under(b,"교착이면 멈춤")],V:[[140,-30,190]]}; }},
      {n:"라이브록",k:"직접 해보기",h:"열심히 움직이는데 그대로예요",legend:SIM,
       b:`<p>둘이 동시에 내려놓고, <b>똑같이 1초</b> 쉬고, 동시에 다시 집으면 또 부딪혀요. 바쁘게 움직이지만 요리는 못 해요.</p>`,
       c:S=>ctl(range("쉬는 시간 고르기","wide",S.wide,1,8,1,S.wide===1?"둘 다 1초":`1~${S.wide}초 중 아무거나`,"똑같이","제각각")+playBtn("meet",S.done?"다시 해 보기":"집어 보기",900))+`<p>${S.done?`A는 ${S.wa}초, B는 ${S.wb}초 쉬었어요. ${S.wa<S.wb?"A":"B"}가 먼저 와서 <b>둘 다 집었어요!</b>`:S.hit?`둘 다 ${S.wa}초 쉬고 ${S.hit}번째 부딪혔어요. ${S.wide===1?"똑같이 쉬면 끝나지 않아요.":"우연히 같았어요. 다시 해요."}`:"쉬는 시간의 폭을 정하고 눌러 보세요."}</p>`,
       r:`이걸 라이브록이라고 해요. 무선 인터넷도 겹치지 않으려고 제각각 기다린 다음 보내요.`,
       scene:S=>{ const q=square({B:[]}), win=S.done?(S.wa<S.wb?q.a:q.b):null, bar=(id,x,y,v,m)=>part("bar",id,x,y,{w:40,d:40,h:Math.max(3,v*16),m,grow:1}), a=bar("wa",-X-75,-Y+20,S.wa,"acc"), b=bar("wb",X+75,Y-20,S.wb,"sun"); return {B:[...q.B,a,b],L:[above(q.a,S.done&&win===q.a?"A 요리 중":S.hit?"A 앗, 또!":"A",{tone:win===q.a?"ok":S.hit&&!S.done?"bad":""}),above(q.b,S.done&&win===q.b?"B 요리 중":S.hit?"B 앗, 또!":"B",{tone:win===q.b?"ok":S.hit&&!S.done?"bad":"sun"}),...(S.wa?[under(a,`${S.wa}초 쉼`),under(b,`${S.wb}초 쉼`)]:[])],W:win?[hold(q.kn,win),hold(q.bo,win)]:S.hit?[want(q.a,q.kn),want(q.b,q.bo)]:[],V:[[-X-75,-Y,140],[X+75,Y,0]]}; }},
      {n:"미리 따지기",k:"직접 해보기",h:"빌려주기 전에 끝을 그려 봐요",legend:"그릇은 모두 12개예요. 필요한 만큼 다 받아야 요리를 끝내고 돌려줘요.",
       b:`<p>필요한 그릇 수를 <b>미리</b> 알아 둬요. 하나 더 줘도 모두 끝낼 차례가 있을 때만 빌려줘요. 누구에게 줘 볼까요?</p>`,
       c:S=>{ const b=bank(S.give), t=b.order.map(i=>NM[i]).join(", "); return ctl(picks("그릇 하나를 더 줘요","give",["아직","A에게","B에게","C에게"],S.give))+`<p>${b.safe?`남은 ${b.free}개로 <b>${t}</b> 순서로 모두 끝낼 수 있어요. ${S.give?"빌려줘도 돼요.":""}`:`B는 끝낼 수 있지만, 그 뒤 4개로는 A(5개 모자람)도 C(6개 모자람)도 못 끝내요. <b>거절해요.</b>`}</p>`; },
       r:`은행원 알고리즘이라고 해요. 필요한 양을 미리 알기 어려워서 보통의 운영체제에서는 잘 쓰지 않아요.`,
       scene:S=>{ const b=bank(S.give), B=[], L=[]; NEED.forEach((n,i)=>{ const x=-240+i*150, p=cook(i,x,-95), k=part("bucket","bk"+i,x,45,{w:78,d:78,h:n*13,n:b.h[i],max:n,tone:""}), fin=b.order.indexOf(i); B.push(p,k); L.push(above(p,fin<0?`${NM[i]} 못 끝내요`:`${NM[i]} ${fin+1}번째로 끝`,{tone:fin<0?"bad":"ok"}),under(k,`${NM[i]} 그릇 ${b.h[i]} / ${n}개`,{tone:S.give===i+1?"sun":"mute"})); }); const f=part("bucket","free",235,45,{w:94,d:94,h:120,n:b.free,max:12}); return {B:[...B,f],L:[...L,under(f,`남은 그릇 ${b.free}개`,{tone:"sun"})],V:[[-240,-95,110]]}; }},
      {n:"굶주림",k:"직접 해보기",h:"멈춘 건 아닌데 차례가 안 와요",legend:SIM,
       b:`<p>큰 냄비는 화구 <b>2개</b>가 한꺼번에 비어야 해요. 작은 냄비는 하나만 비면 5분씩 끓여요. 작은 냄비가 자꾸 끼어들면요?</p>`,
       c:S=>{ const p=pots(GAPM[S.gap],S.fair); return ctl(picks("화구를 주는 규칙","fair",["되는 것부터","온 순서대로"],S.fair)+GAP+range("작은 냄비가 오는 간격","gap",S.gap,0,5,1,GAPM[S.gap]+"분쯤","자주","가끔"))+`<p>${S.fair?"큰 냄비가 줄을 서면 새 작은 냄비는 뒤에 서요. 화구 하나가 잠깐 놀아도 <b>기다림에 끝이 있어요.</b>":p.over?`작은 냄비 ${p.cut}개가 먼저 끓는 동안 <b>2시간이 넘도록</b> 못 올렸어요.`:p.wait>=10?`작은 냄비 ${p.cut}개가 먼저 끓었어요. 언제 빌지 몰라서 불안해요.`:"한가할 때는 금방 두 개가 비어요."}</p>`; },
       r:`이렇게 끝없이 밀리는 걸 굶주림(기아)이라고 해요. 5장 ‘급한 일 먼저’에서 푸는 법을 더 배워요.`,
       scene:S=>{ const p=pots(GAPM[S.gap],S.fair), long=!S.fair&&(p.over||p.wait>=10), st=(i,x)=>[part("chip","fire"+i,x,-20,{w:104,d:104,h:24,m:"bad",icon:"bolt",c:"#fff"}),{...CYL,id:"pot"+i,x:x-32,y:-52,z:24,w:64,d:64,h:42,tone:"acc"},{...CYL,id:"lid"+i,x:x-8,y:-28,z:66,w:16,d:16,h:9,tone:"dark"}], big1=[{...CYL,id:"bigpot",x:-268,y:-72,z:0,w:116,d:116,h:78,tone:"sun"},{...CYL,id:"biglid",x:-220,y:-24,z:78,w:20,d:20,h:12,tone:"dark"}], n=[5,4,3,3,2,1][S.gap], line=seq(n,i=>({...CYL,id:"q"+i,x:-40+i*70,y:104,z:0,w:52,d:52,h:34,tone:"acc",delay:i*40})); return {B:[...big1,...st(0,0),...st(1,130),...line],L:[{id:"bg",x:-210,y:-14,z:90,dy:-28,text:p.over?"큰 냄비 2시간 넘게":`큰 냄비 ${Math.round(p.wait)}분 기다림`,tone:long?"bad":"ok"},{id:"fr",x:65,y:-20,z:75,dy:-58,text:"화구 2개",tone:"mute"},{id:"sm",x:-14+(n-1)*35,y:130,z:0,dy:46,text:S.fair?"큰 냄비 뒤에 서요":"먼저 올라가는 작은 냄비",tone:S.fair?"mute":"sun"}],V:[[330,120,0]]}; }}
    ]};
})();

const IPC=(()=>{
  const home=(id,x,y,o={})=>part("tower",id,x,y,{w:96,d:88,h:96,...o});
  // 기록 다섯 줄을 실제로 거르고, 줄 세우고, 세어요
  const LOG=["로그인 새봄","오류 저장","로그인 하늘","오류 연결","오류 저장"], CMD=["cat 기록","grep 오류","sort","uniq -c"], WHAT=["모두 꺼내기","오류만 남기기","가나다로 줄 세우기","같은 줄 세기"];
  const flowed=memo(n=>{ let a=[...LOG]; if(n>1) a=a.filter(l=>l.includes("오류")); if(n>2) a.sort((x,y)=>x<y?-1:x>y?1:0); if(n>3){ const m=new Map(); a.forEach(l=>m.set(l,(m.get(l)||0)+1)); a=[...m].map(([l,c])=>c+" "+l); } return a; });
  const CAP=8, READ=2, fresh=S=>{ S.fill=0; S.beat=0; S.sent=0; S.got=0; S.stall=0; S.rang=0; S.pend=0; S.did=0; };
  const MSG=["안녕","밥 먹자","7시에"], cut=(t,n)=>seq(Math.ceil(t.length/n),i=>t.slice(i*n,(i+1)*n));
  const CALL=["아직 받을 곳이 없어요.","B가 번호를 정하고 전화를 기다려요.","A가 그 번호로 걸어요.","서로 말하고 들어요. <b>한 줄로 양쪽</b>이 돼요.","끊으면 그 줄은 사라져요. B는 다음 전화를 또 기다려요."];
  const SZ=[1e3,1e4,1e5,1e6,1e7,1e8], sz=v=>v>=1e6?v/1e6+"MB":v/1e3+"KB";
  // 어림: 1초에 10GB 옮기기, 부탁 한 번 1µs, 한 번에 64KB, 마당 여는 데 20µs, 소켓은 묶음마다 2µs 더
  const calls=v=>Math.ceil(v/65536)*2, cost=v=>[v/1e4*2+calls(v), v/1e4*2+calls(v)*2, 20], uS=v=>v>=1000?(v/1000).toFixed(v>=1e4?0:1)+"ms":v>=10?Math.round(v)+"µs":v.toFixed(1)+"µs";
  return {id:"ipc",title:"프로세스끼리 말하기",sub:"벽으로 나뉜 이웃집끼리 이야기하는 다섯 가지 방법이에요.",legend:EX,key:"IPC 파이프 pipe 공유 메모리 shared memory 메시지 큐 소켓 socket 시그널 signal",
    init:()=>({step:0,wall:1,boom:0,n:1,wr:4,fill:0,beat:0,sent:0,got:0,stall:0,p:1,lock:0,way:0,cut:3,call:0,far:0,rang:0,pend:0,did:0,sz:1}), enter:S=>{ fresh(S); S.boom=0; if(S.step===5) S.call=0; }, changed:(S,k)=>{ if(k==="wr") fresh(S); if(k==="wall") S.boom=0; },
    acts:{boom:S=>{ S.boom=S.boom?0:1; }, flow:S=>{ if(S.beat>=24) fresh(S); S.beat++; const r=Math.min(READ,S.fill); S.fill-=r; S.got+=r; const w=Math.min(S.wr,CAP-S.fill); S.fill+=w; S.sent+=w; if(w<S.wr) S.stall++; return S.beat<24; },
      ring:S=>{ S.rang++; S.pend=1; }, open:S=>{ if(S.pend){ S.pend=0; S.did++; } }},
    goals:[["벽이 있는 까닭",0],["명령을 잇는 파이프",1],["통이 차면 기다리기",2],["함께 쓰는 마당",3],["한 통씩 받는 우편함",4],["전화처럼 쓰는 소켓",5],["초인종 같은 신호",6],["옮기는 횟수로 고르기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["멀쩡한 앱",(S.boom?(S.wall?2:0):3)+" / 3개",1]]; if(s===1) return [["이은 명령",S.n+"개",0],["나온 줄",flowed(S.n).length+"줄",1]]; if(s===2) return [["관에 든 짐",`${S.fill} / ${CAP}개`,1],["받은 짐",S.got+"개",0],["다 못 넣은 때",S.stall+"번",0]];
      if(s===3) return [["받는 쪽이 읽은 말",S.p===1&&!S.lock?"내일 2시":S.p===2?"내일 5시":S.lock?"기다려요":"오늘 2시",1]]; if(s===4) return [["보낸 말","3개",0],["받은 덩어리",(S.way?3:cut(MSG.join(""),S.cut).length)+"개",1]]; if(s===5) return [["지금",["준비 전","기다림","거는 중","이야기 중","끊음"][S.call],1],["거리",S.far?"다른 컴퓨터":"같은 컴퓨터",0]];
      if(s===6) return [["누른 횟수",S.rang+"번",0],["나온 횟수",S.did+"번",1]]; const c=cost(SZ[S.sz]); return [["보낼 크기",sz(SZ[S.sz]),0],["가장 빠른 길",["파이프","소켓","함께 쓰는 메모리"][c.indexOf(Math.min(...c))],1]]; },
    steps:[
      {n:"벽",k:"직접 해보기",h:"앱마다 집이 따로 있어요",
       b:`<p>프로세스는 저마다 <b>자기 메모리</b>를 가져요. 운영체제가 벽을 세워서 옆집을 들여다보거나 고칠 수 없어요. 벽이 없다면 어떨까요?</p>`,
       c:S=>ctl(picks("집 사이의 벽","wall",["없음","있음"],S.wall)+GAP+act("boom",S.boom?"되돌리기":"가운데 앱 고장 내기"))+`<p>${!S.boom?"고장을 내서 벽이 있을 때와 없을 때를 견줘 보세요.":S.wall?"가운데 앱만 꺼졌어요. 양옆은 아무 일도 없어요.":"고장 난 앱이 옆집 메모리까지 망가뜨려서 <b>모두</b> 꺼졌어요."}</p>`,
       r:`벽 덕분에 안전하지만, 말을 하려면 운영체제가 마련한 길이 필요해요. 이 길들을 IPC라고 불러요.`,
       scene:S=>{ const NMS=["사진 앱","게임","음악 앱"], v=NMS.map((_,i)=>home("h"+i,-200+i*200,0,{m:["white","sun","white"][i],st:S.boom&&(i===1||!S.wall)?"off":"ok"})), w=S.wall?[-100,100].map((x,i)=>part("bar","wl"+i,x,0,{w:14,d:190,h:64,m:"steel",grow:1})):[]; return {B:[...v,...w],L:v.map((b,i)=>{ const off=b.st==="off"; return above(b,off?(i===1?"고장":"같이 꺼짐"):NMS[i],{tone:off?"bad":"mute"}); }),V:[[0,0,150]]}; }},
      {n:"파이프",k:"직접 해보기",h:"앞 명령의 답을 뒤 명령에 부어요",
       b:`<p>한쪽에서 부으면 다른 쪽으로 나오는 관이 <b>파이프</b>예요. 터미널에서는 세로줄로 이어요.</p>`,
       c:S=>ctl(range("이어 붙인 명령","n",S.n,1,4,1,S.n+"개","1개","4개"))+`<div class="term"><div class="log"><div class="cmd"><i>$</i> ${CMD.slice(0,S.n).join(" | ")}</div>${flowed(S.n).map(l=>`<div class="out">${l}</div>`).join("")}</div></div><p>방금 붙인 것: <b>${WHAT[S.n-1]}</b></p>`,
       r:`이어진 명령들은 함께 켜져서, 흘러오는 대로 일해요.`,
       scene:S=>{ const v=seq(4,i=>part("chip","cm"+i,-285+i*190,0,{w:88,d:88,h:30,m:i<S.n?["acc","sun","violet","green"][i]:"off",icon:["doc","search","hash","check"][i],c:i<S.n&&i!==1?"#fff":"#23211d"})), p=seq(S.n-1,i=>part("osPipe","pp"+i,-190+i*190,0,{w:84,d:34,h:34,max:3,n:3})), B=[...v,...p]; return {B,L:v.map((b,i)=>(i%2?under:above)(b,i<S.n?CMD[i]:"아직",{tone:i===S.n-1?"sun":"mute",...(i%2?{}:{dy:-46})})),W:[]}; }},
      {n:"꽉 찬 관",k:"직접 해보기",h:"관이 차면 붓는 쪽이 쉬어요",legend:"관에는 짐이 8개까지 들어가요. 받는 쪽은 한 박자에 2개씩 꺼내요.",
       b:`<p>관에 담을 수 있는 양은 <b>정해져</b> 있어요. 붓는 쪽이 더 빠르면 관이 차고, 운영체제가 붓는 쪽을 재워요.</p>`,
       c:S=>ctl(range("한 박자에 붓는 짐","wr",S.wr,1,6,1,S.wr+"개","1개","6개")+playBtn("flow",S.beat>=24?"처음부터":"흘려보내기",330))+`<p>${!S.beat?"눌러서 관이 차는지 보세요.":S.wr>READ?(S.fill>=CAP?`관이 꽉 찼어요. 이제 붓는 쪽도 받는 쪽 빠르기(<b>${READ}개</b>)에 맞춰져요.`:"관이 조금씩 차고 있어요."):S.wr===READ?"빠르기가 같아서 관이 차지 않아요.":"관이 비어서 이번에는 <b>받는 쪽</b>이 기다려요."}</p>`,
       r:`덕분에 앞이 아무리 빨라도 메모리가 넘치지 않아요. 리눅스에서는 이 통이 보통 64KB예요.`,
       scene:S=>{ const full=S.fill>=CAP, a=home("ha",-235,0,{m:"white",st:full?"off":"ok"}), b=home("hb",235,0,{m:"white"}), p=part("osPipe","pipe",0,0,{w:290,d:64,h:64,max:CAP,n:S.fill,m:full?"bad":"sun"}); return {B:[a,p,b],L:[above(a,full?"잠깐 자요":"붓는 쪽",{tone:full?"bad":"mute"}),above(p,full?"꽉 찼어요":`${S.fill}개 들었어요`,{tone:full?"bad":"sun",dy:-34}),above(b,S.beat&&S.wr<READ?"짐을 기다려요":"받는 쪽",{tone:"mute"})]}; }},
      {n:"함께 쓰기",k:"직접 해보기",h:"두 집이 같은 전광판을 봐요",
       b:`<p>메모리 한쪽을 <b>두 집이 함께</b> 쓰게 열어 둬요. 옮길 필요 없이 쓰면 바로 보여요. 대신 쓰는 도중에 읽으면 어떨까요?</p>`,
       c:S=>ctl(picks("약속","lock",["아무 때나 읽기","다 쓴 뒤에 읽기"],S.lock)+GAP+range("A가 고치는 중","p",S.p,0,2,1,["시작 전","반쯤 고침","다 고침"][S.p],"시작","끝"))+`<p>${S.p===0?"아직 옛 약속 ‘오늘 2시’예요.":S.p===2?"새 약속 ‘내일 5시’가 바로 보여요.":S.lock?"잠겨 있어서 B는 다 쓸 때까지 기다려요.":"B가 읽은 건 ‘내일 2시’예요. <b>아무도 한 적 없는 말</b>이에요."}</p>`,
       r:`공유 메모리라고 해요. 크게 주고받을 때 아주 빠르지만, 잠금 같은 약속은 앱이 직접 지켜야 해요.`,
       scene:S=>{ const bad=S.p===1&&!S.lock, pad=part("pad","yard",0,20,{w:210,d:200,h:10}), m=part("monitor","board",0,-10,{w:160,d:60,h:118,z:10,text:["오늘 2시","내일 2시","내일 5시"][S.p],fs:25}), a=home("ha",-240,20), b=home("hb",240,20), l=S.lock&&S.p===1?[part("osLock","lk",0,85,{z:10,w:42,d:22,h:56})]:[]; return {B:[pad,a,b,m,...l],L:[above(a,S.p===1?"A 고치는 중":"A",{tone:"mute"}),above(b,bad?"B: 내일 2시?":S.p===1?"B 기다려요":S.p?"B: 내일 5시!":"B",{tone:bad?"bad":S.p===2?"ok":"mute"}),above(m,"함께 쓰는 메모리",{tone:"sun"})],W:[{...link(a,pad),flow:S.p===1?go2(1.2,"sun",1):null},{...link(pad,b),flow:S.p===1&&S.lock?null:go2(1.2,bad?"bad":"green",1)}]}; }},
      {n:"우편함",k:"직접 해보기",h:"한 통씩 넣고 한 통씩 꺼내요",
       b:`<p>관에 부은 말은 <b>경계 없이</b> 이어져요. 받는 쪽이 정한 만큼씩 잘려 나와요. <b>메시지 큐</b>는 편지처럼 한 통씩 와요.</p>`,
       c:S=>{ const v=S.way?MSG:cut(MSG.join(""),S.cut); return ctl(picks("보내는 길","way",["파이프","메시지 큐"],S.way)+(S.way?"":GAP+range("한 번에 읽는 글자","cut",S.cut,1,9,1,S.cut+"글자","1글자","9글자")))+`<p>보낸 말: ${MSG.map(m=>`[${m}]`).join(" ")}</p><p>받은 말: <b>${v.map(m=>`[${m}]`).join(" ")}</b></p>`; },
       r:`파이프로 여러 말을 보낼 때는 줄바꿈이나 길이를 함께 적어 경계를 표시해요. 큐에는 급한 편지를 앞세우는 것도 있어요.`,
       scene:S=>{ const v=S.way?MSG:cut(MSG.join(""),S.cut), n=v.length, sp=n===1?190:Math.min(110,400/n), w=n===1?180:Math.min(84,sp-8), B=v.map((t,i)=>part(S.way?"mail":"pack","m"+i,(i-(n-1)/2)*sp,0,{z:34,w,d:S.way?26:40,h:S.way?46:38,m:["sun","card","violet"][i%3],delay:i*50,...(S.way?{}:{text:n>6?"":t.trim(),fs:Math.min(16,w/Math.max(2,t.length)*1)})})), b=part("belt","belt",0,0,{w:450,d:64}); return {B:[b,...B],L:[...(S.way?B.map((x,i)=>above(x,v[i],{tone:"sun"})):[{...above(B[Math.floor((n-1)/2)],`${n}덩어리로 잘렸어요`),tone:n===1?"mute":"bad",...(n===1?{text:"한 덩어리로 붙었어요"}:{})}]),{id:"bl",x:0,y:0,z:0,dy:150,text:S.way?"편지 한 통씩":"이어진 글자",tone:"mute"}]}; }},
      {n:"전화",k:"직접 해보기",h:"번호로 걸면 다른 컴퓨터도 돼요",
       b:`<p><b>소켓</b>은 전화 같아요. 한쪽이 번호를 열어 기다리고 다른 쪽이 걸어요. 같은 컴퓨터든 먼 컴퓨터든 쓰는 법이 거의 같아요.</p>`,
       c:S=>ctl(picks("B가 있는 곳","far",["같은 컴퓨터","다른 컴퓨터"],S.far)+GAP+range("전화 순서","call",S.call,0,4,1,["준비 전","열고 기다리기","걸기","이야기하기","끊기"][S.call],"처음","끝"))+`<p>${CALL[S.call]}</p>`,
       r:`웹 브라우저와 웹 서버도 소켓으로 말해요. 같은 컴퓨터 안에서는 인터넷을 거치지 않는 소켓도 써요.`,
       scene:S=>{ const k=S.call, a=S.far?part("laptop","ha",-260,0,{w:120,d:92,h:92}):home("ha",-170,0), b=S.far?part("server","hb",260,0,{h:120,m:"acc"}):home("hb",170,0,{m:"white"}), g=S.far?[part("globe","net",0,0,{w:104,d:104,h:136})]:[], on=k===2||k===3, mid=S.far?[link(a,g[0]),link(g[0],b)]:[link(a,b)], W=k===0||k===4?mid.map(w=>({...w,tone:"cut"})):mid.map(w=>({...w,flow:k===2?go2(1.1,"sun",1):k===3?go2(1.1,"green",3):null})); if(k===3) W.push(...mid.map(w=>({...w,p:w.p.map(([x,y,z])=>[x,y+22,z]),flow:{...go2(1.1,"acc",3),rev:1}}))); return {B:[a,...g,b],L:[above(a,["A","A","A: 여보세요?","A","A"][k],{tone:on?"sun":"mute"}),above(b,["B","B: 기다려요","B: 따르릉","B","B: 다음 전화?"][k],{tone:k===1||k===2?"ok":"mute"}),...(S.far?[under(g[0],"인터넷")]:[])],W:k===0?[]:W}; }},
      {n:"초인종",k:"직접 해보기",h:"번호 하나만 알리는 신호",
       b:`<p><b>신호</b>는 초인종이에요. “왔어요” 말고는 말을 못 전해요. 안에서 바쁠 때 여러 번 누르면 어떻게 될까요?</p>`,
       c:S=>ctl(act("ring","초인종 누르기")+act("open","하던 일 멈추고 나가기",1))+`<p>${!S.rang?"세 번 누르고 나서 나가 보세요.":S.pend?`불이 켜졌어요. ${S.rang-S.did>1?"여러 번 눌러도 켜진 불은 <b>하나</b>예요.":"아직 아무도 안 나왔어요."}`:S.rang>S.did?`${S.rang}번 눌렀는데 <b>${S.did}번</b>만 나왔어요. 몇 번 왔는지는 몰라요.`:"누를 때마다 나와서 놓치지 않았어요."}</p>`,
       r:`터미널의 Ctrl+C가 신호를 보내요. 보통 신호는 겹치면 하나로 합쳐져서, 횟수를 세는 데는 못 써요.`,
       scene:S=>{ const h=home("hb",120,0,{w:120,d:104,h:120}), b=part("chip","bell",-50,0,{w:84,d:84,m:S.pend?"sun":"steel",icon:"bell"}), p=part("person","me",-220,0,{w:50,d:50,h:82,m:"acc"}), q=seq(Math.min(S.rang,8),i=>part("pack","r"+i,-255+i*50,140,{w:34,d:34,h:26,m:"sun"})); return {B:[h,b,p,...q],L:[above(h,S.pend?"일하는 중":S.did?"나왔어요":"B의 집",{tone:S.pend?"mute":S.did?"ok":"mute"}),above(b,S.pend?"불 켜짐 (하나)":"꺼짐",{tone:S.pend?"sun":"mute",dy:-46}),above(p,"A"),...(S.rang?[{id:"rn",x:-255+(Math.min(S.rang,8)-1)*25,y:140,z:0,dy:48,text:`누른 횟수 ${S.rang}번`,tone:"mute"}]:[])],W:[{...link(p,b),flow:S.pend?go2(1,"sun",1):null},link(b,h)],V:[[-255,150,0],[110,150,0]]}; }},
      {n:"고르기",k:"직접 해보기",h:"몇 번 옮겨 적는지 세어 봐요",legend:"1초에 10GB를 옮기고, 부탁 한 번에 1µs, 마당 여는 데 20µs로 본 어림이에요. 높이는 한 칸에 10배씩이에요.",
       b:`<p>파이프와 소켓은 내 집에서 운영체제로, 다시 옆집으로 <b>두 번</b> 옮겨요. 마당은 옮기지 않지만 여는 데 품이 들어요.</p>`,
       c:S=>{ const c=cost(SZ[S.sz]); return ctl(range("한 번에 보낼 크기","sz",S.sz,0,5,1,sz(SZ[S.sz]),"1KB","100MB"))+`<p>${c[0]<c[2]?`작을 때는 파이프가 <b>${uS(c[0])}</b>면 돼요. 마당을 열 필요가 없어요.`:`파이프는 ${uS(c[0])}, 마당은 <b>${uS(c[2])}</b>예요. 클수록 차이가 벌어져요.`}</p>`; },
       r:`빠르기만 보지 않아요. 두 집이 한 방향이면 파이프, 다른 컴퓨터까지 가면 소켓, 아주 큰 자료면 함께 쓰는 메모리예요.`,
       scene:S=>{ const c=cost(SZ[S.sz]), best=Math.min(...c), T=["파이프","소켓","함께 쓰는 메모리"], ic=[part("osPipe","i0",-190,95,{w:110,d:36,h:36,max:4,n:4}),part("chip","i1",10,95,{w:80,d:80,m:"acc",icon:"link",c:"#fff"}),part("monitor","i2",200,95,{w:104,d:50,h:80,icon:"eye"})], B=c.map((v,i)=>part("bar","t"+i,-190+i*195,-60,{h:Math.max(5,Math.log10(v+1)*40),m:v===best?"green":"steel",grow:1})); return {B:[...B,...ic],L:[...B.map((b,i)=>above(b,uS(c[i]),{tone:c[i]===best?"ok":"mute"})),...ic.map((b,i)=>under(b,T[i]))],V:[[-190,-60,190]]}; }}
    ]};
})();
