/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 모든 값은 nand() 하나에서 계산해요. 아래 함수들은 NAND를 이어 붙인 회로를 그대로 옮긴 거예요. */
// 숫자 뒤에 붙는 조사: 읽었을 때 받침이 있으면 a, 없으면 b
const jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a;
const nand=(a,b)=>a&b?0:1;
const not=a=>nand(a,a), and=(a,b)=>not(nand(a,b)), or=(a,b)=>nand(not(a),not(b));
const xor=(a,b)=>{ const n=nand(a,b); return nand(nand(a,n),nand(n,b)); };
const mux=(a,b,s)=>nand(nand(a,not(s)),nand(s,b));
const halfAdd=(a,b)=>[xor(a,b),and(a,b)];
const fullAdd=(a,b,c)=>{ const [s1,c1]=halfAdd(a,b), [s,c2]=halfAdd(s1,c); return [s,or(c2,c1)]; };
function addBits(a,b,n,cin=0){ let out=0; const carry=[cin]; for(let i=0;i<n;i++){ const [s,c]=fullAdd(a>>i&1,b>>i&1,carry[i]); out|=s<<i; carry.push(c); } return {out,carry}; }
// 뺄셈: B의 모든 칸을 뒤집고 1을 더해서 더해요
const invBits=(b,n,on=1)=>{ let o=0; for(let i=0;i<n;i++) o|=xor(b>>i&1,on)<<i; return o; };
const subBits=(a,b,n)=>addBits(a,invBits(b,n),n,1);
// 되먹임 회로는 값이 멈출 때까지 다시 계산해요
function srLatch(sn,rn,q,nq){ for(let i=0;i<4;i++){ q=nand(sn,nq); nq=nand(rn,q); } return [q,nq]; }
const dLatch=(d,e,q)=>{ const n1=nand(d,e), n2=nand(n1,e); return srLatch(n1,n2,q,not(q))[0]; };
const flip=(d,clk,st)=>{ const m=dLatch(d,not(clk),st.m), q=dLatch(m,clk,st.q); return {m,q}; };
const KIND={NAND:nand,NOT:not,AND:and,OR:or,XOR:xor}, COST={NAND:1,NOT:1,AND:2,OR:3,XOR:4};

/* ───────── 회로 그리기 ───────── */
const bin=(n,w)=>n.toString(2).padStart(w,"0");
const sun=on=>on?"sun":"solid";
const swBox=(id,name,x,y,v,hit)=>({id:"sw_"+id,x:x-28,y:y-28,z:0,w:56,d:56,h:32,face:name,top:String(v),tone:v?"sun":"",hit});
const gateBox=(id,name,x,y,v,w=90)=>({id:"g_"+id,x:x-w/2,y:y-30,z:0,w,d:60,h:36,face:name,top:v===undefined?"":String(v),tone:v?"acc":""});
const lamp=(id,name,x,y,v)=>({id:"o_"+id,x:x-31,y:y-31,z:0,w:62,d:62,h:30,...CYL,face:name,fs:name.length>2?17:20,top:String(v),tone:v?"sun":"dark"});
const path=(on,...p)=>({p:p.map(([x,y])=>[x,y,2]),tone:sun(on)});
const lit=W=>W.sort((a,b)=>(a.tone==="sun")-(b.tone==="sun"));
// net: in [{id,name,key,x,y}], gates [{id,k,x,y,in:["A",["B",꺾는 x]]}], out [{id,name,from,x,y}]
function runNet(net,inp){ const v={...inp}; for(const g of net.gates) v[g.id]=KIND[g.k](...g.in.map(s=>v[[].concat(s)[0]])); return v; }
function drawNet(net,v,extra=[]){
  const pos={}, B=[], W=[...extra];
  for(const i of net.in){ pos[i.id]=[i.x+28,i.y]; B.push(swBox(i.id,i.name||i.id,i.x,i.y,v[i.id],i.key&&[i.key,1-v[i.id]])); }
  for(const g of net.gates){ pos[g.id]=[g.x+45,g.y]; B.push({...gateBox(g.id,g.name||g.k,g.x,g.y,v[g.id]),delay:120}); }
  const link=(src,x,y,mx)=>{ const [sx,sy]=pos[src]; W.push(path(v[src],[sx,sy],[mx,sy],[mx,y],[x,y])); };
  for(const g of net.gates) g.in.forEach((s,i)=>{ const [src,mx]=[].concat(s); if(mx===null) return; const n=g.in.length; link(src,g.x-45,g.y+(n===1?0:i?15:-15),mx??g.x-45-(i?34:20)); });
  for(const o of net.out||[]){ B.push({...lamp(o.id,o.name,o.x,o.y,v[o.from]),delay:200}); link(o.from,o.x-31,o.y,(pos[o.from][0]+o.x-31)/2); }
  return {B,W:lit(W),L:[]};
}
const sws=(label,list)=>`<div class="lb">${label}</div><div class="picks">${list.map(([key,name,v])=>`<button type="button" data-set="${key}" data-val="${v?0:1}" aria-pressed="${!!v}">${name} = ${v?1:0}</button>`).join("")}</div>`;
// 진리표: 지금 입력과 같은 줄을 굵게
function truth(names,outs,fn,cur){
  const n=names.length, rows=[];
  for(let k=0;k<1<<n;k++){ const i=names.map((_,j)=>k>>(n-1-j)&1), r=[...i,...[].concat(fn(...i))], me=i.every((x,j)=>x===cur[j]); rows.push(r.map((x,j)=>me?`<b>${j===0?"▸ ":""}${x}</b>`:x)); }
  return table([...names,...outs],rows);
}
const AB=S=>({A:S.a,B:S.b});

/* ═════════ 1. 스위치와 NAND ═════════ */
const L1=(()=>{
  const door=(id,x,open)=>({id:"t_"+id,x:x-40,y:-30,z:0,w:80,d:60,h:open?16:44,top:open?"열림":"닫힘",ts:18,tone:open?"acc":"dark",face:open?"":"문"});
  const power={id:"pw",y:-30,z:0,w:72,d:60,h:40,face:"전원",tone:"sun"};
  const NET={in:[{id:"A",key:"a",x:-190,y:-60},{id:"B",key:"b",x:-190,y:60}],gates:[{id:"n1",k:"NAND",x:0,y:0,in:["A","B"]}],out:[{id:"out",name:"램프",from:"n1",x:170,y:0}]};
  const out=S=>S.step===0||S.step===1?S.a:S.step===2?and(S.a,S.b):S.step===4?nand(S.row>>1,S.row&1):nand(S.a,S.b);
  return {id:"nand",title:"스위치와 NAND",sub:"전기로 여닫는 스위치 두 개로 첫 번째 부품을 만들어요.",legend:"블록이나 오른쪽 단추를 눌러 0과 1을 바꿔 보세요.",
    init:()=>({step:0,a:0,b:0,row:3}), acts:{},
    goals:[["0과 1이 뜻하는 것",0],["트랜지스터: 전기로 여닫는 문",1],["두 문을 줄 세우면",2],["NAND가 만들어지는 원리",3],["NAND의 규칙 외우기",5]],
    hud:S=>S.step<2?[["A",S.a,1],["램프",out(S)?"켜짐":"꺼짐",0]]:S.step===4?[["A",S.row>>1,0],["B",S.row&1,0],["출력",out(S),1]]:[["A",S.a,0],["B",S.b,0],[S.step===2?"램프":"출력",out(S),1]],
    steps:[
      {n:"0과 1",k:"직접 해보기",h:"컴퓨터는 켜짐과 꺼짐만 알아요",
       b:`<p>스위치를 켜면 전기가 흐르고, 끄면 끊겨요. 여기서는 <b>램프가 켜지면 1, 꺼지면 0</b>이라고 할게요.</p><p>컴퓨터는 숫자도 글도 사진도 모두 이 두 가지로 적어요.</p>`,
       r:`실제 칩은 보통 전압이 높으면 1, 낮으면 0으로 읽어요.`,
       c:S=>ctl(sws("스위치를 눌러 보세요",[["a","A",S.a]]))+`<p>${S.a?"길이 이어져서 램프까지 전기가 흘러요. 지금은 <b>1</b>이에요.":"길이 끊겨 있어요. 지금은 <b>0</b>이에요."}</p>`,
       scene:S=>({B:[{...power,x:-226},swBox("A","A",0,0,S.a,["a",1-S.a]),lamp("out","램프",170,0,S.a)],W:lit([path(1,[-154,0],[-28,0]),path(S.a,[28,0],[139,0])]),L:[]})},
      {n:"트랜지스터",k:"직접 해보기",h:"손 대신 전기로 문을 열어요",
       b:`<p><b>트랜지스터</b>는 전기로 움직이는 문이에요. A에 전기를 넣으면 문이 열려서 다른 전기가 지나가요.</p><p>한 전기가 다른 전기를 조종하니까, 문의 결과로 또 다른 문을 열 수 있어요.</p>`,
       c:S=>ctl(sws("A에 전기를 넣어 보세요",[["a","A",S.a]])),
       r:`요즘 칩 하나에는 트랜지스터가 수십억 개 넘게 들어 있어요.`,
       scene:S=>({B:[{...power,x:-226},door("A",0,S.a),swBox("A","A",0,130,S.a,["a",1-S.a]),lamp("out","램프",170,0,S.a)],W:lit([path(1,[-154,0],[-40,0]),path(S.a,[40,0],[139,0]),path(S.a,[0,102],[0,30])]),L:[]})},
      {n:"줄 세우기",k:"직접 해보기",h:"문 두 개를 한 줄로 세워요",
       b:`<p>전기가 램프까지 가려면 문 두 개를 모두 지나야 해요. 그래서 <b>A와 B가 둘 다 1일 때만</b> 램프가 켜져요.</p>`,
       c:S=>ctl(sws("램프를 켜 보세요",[["a","A",S.a],["b","B",S.b]]))+`<p>${S.a&S.b?"두 문이 모두 열렸어요!":S.a|S.b?"문 하나가 아직 닫혀 있어요.":"두 문이 모두 닫혀 있어요."}</p>`,
       scene:S=>({B:[{...power,x:-330},door("A",-110,S.a),door("B",50,S.b),swBox("A","A",-110,130,S.a,["a",1-S.a]),swBox("B","B",50,130,S.b,["b",1-S.b]),lamp("out","램프",210,0,S.a&S.b)],W:lit([path(1,[-258,0],[-150,0]),path(S.a,[-70,0],[10,0]),path(S.a&S.b,[90,0],[179,0]),path(S.a,[-110,102],[-110,30]),path(S.b,[50,102],[50,30])]),L:[]})},
      {n:"NAND 만들기",k:"직접 해보기",h:"램프를 문 앞으로 옮겨요",
       b:`<p>이번에는 문 너머가 <b>땅</b>이에요. 두 문이 모두 열리면 전기는 땅으로 빠져나가고 램프는 꺼져요. 하나라도 닫히면 땅으로 가는 길이 끊겨서 램프로 흘러요.</p>`,
       c:S=>ctl(sws("램프를 꺼 보세요",[["a","A",S.a],["b","B",S.b]]))+`<p>${S.a&S.b?"전기가 땅으로 빠져서 출력이 <b>0</b>이에요.":"땅으로 가는 길이 막혀서 출력이 <b>1</b>이에요."}</p>`,
       r:`요즘 칩은 저항 대신 반대로 움직이는 트랜지스터를 써서, NAND 하나에 트랜지스터 4개가 들어요.`,
       scene:S=>{ const o=nand(S.a,S.b); return {B:[{...power,x:-370},{id:"res",x:-240,y:-24,z:0,w:76,d:48,h:30,face:"저항",tone:""},door("A",10,S.a),door("B",160,S.b),{id:"gnd",x:260,y:-30,z:0,w:72,d:60,h:20,top:"땅",tone:"dark"},swBox("A","A",10,130,S.a,["a",1-S.a]),swBox("B","B",160,130,S.b,["b",1-S.b]),lamp("out","출력",-100,-150,o)],
         W:lit([path(1,[-298,0],[-240,0]),path(1,[-164,0],[-100,0]),path(o,[-100,0],[-100,-119]),path(!o,[-100,0],[-30,0]),path(!o,[50,0],[120,0]),path(!o,[200,0],[260,0]),path(S.a,[10,102],[10,30]),path(S.b,[160,102],[160,30])]),L:[]}; }},
      {n:"규칙 정리",k:"직접 해보기",h:"네 가지 경우를 모두 적어요",
       b:`<p>입력이 두 개면 경우는 네 가지뿐이에요. 이렇게 적은 표를 <b>진리표</b>라고 해요.</p><p>NAND는 <b>둘 다 1일 때만 0</b>이고, 나머지는 모두 1이에요.</p>`,
       c:S=>ctl(picks("A와 B를 골라 보세요","row",["0 0","0 1","1 0","1 1"],S.row))+`<p>${S.row===3?"딱 하나, 0이 나오는 줄이에요.":"하나라도 0이면 출력은 1이에요."}</p>`,
       scene:S=>{ const B=["A","B","출력"].map((t,j)=>({id:"th"+j,x:-130+j*90,y:-190,z:0,w:78,d:50,h:8,top:t,tone:"dark"})); for(let i=0;i<4;i++) [i>>1,i&1,nand(i>>1,i&1)].forEach((v,j)=>B.push({id:`tr${i}_${j}`,x:-130+j*90,y:-120+i*62,z:0,w:78,d:50,h:i===S.row?20:8,top:String(v),ts:24,tone:i===S.row?(j===2?"acc":"sun"):"",hit:["row",i],delay:i*50})); return {B,L:[]}; }},
      {n:"상자에 담기",k:"직접 해보기",h:"속은 잊고 규칙만 기억해요",
       b:`<p>이제 문과 저항을 상자 하나에 넣고 <b>NAND</b>라고 써 둘게요. 앞으로는 속을 몰라도 규칙만 알면 쓸 수 있어요.</p><p>놀랍게도 이 상자만 있으면 <b>컴퓨터의 모든 계산 회로</b>를 만들 수 있어요.</p>`,
       c:S=>ctl(sws("입력",[["a","A",S.a],["b","B",S.b]]))+truth(["A","B"],["출력"],nand,[S.a,S.b]),
       scene:S=>drawNet(NET,runNet(NET,AB(S)))}
    ]};
})();

/* ═════════ 2. 게이트 조립하기 ═════════ */
const L2=(()=>{
  const A={id:"A",key:"a"}, B={id:"B",key:"b"}, o=(from,x,y=0)=>[{id:"out",name:"출력",from,x,y}];
  const NET={
    NOT:{in:[{...A,x:-180,y:0}],gates:[{id:"n1",k:"NAND",x:0,y:0,in:["A","A"]}],out:o("n1",170)},
    AND:{in:[{...A,x:-260,y:-60},{...B,x:-260,y:60}],gates:[{id:"n1",k:"NAND",x:-90,y:0,in:["A","B"]},{id:"n2",k:"NAND",x:80,y:0,in:["n1","n1"]}],out:o("n2",230)},
    OR:{in:[{...A,x:-270,y:-80},{...B,x:-270,y:80}],gates:[{id:"n1",k:"NAND",x:-100,y:-80,in:["A","A"]},{id:"n2",k:"NAND",x:-100,y:80,in:["B","B"]},{id:"n3",k:"NAND",x:80,y:0,in:["n1","n2"]}],out:o("n3",230)},
    XOR:{in:[{...A,x:-320,y:-95},{...B,x:-320,y:95}],gates:[{id:"n1",k:"NAND",x:-160,y:0,in:["A","B"]},{id:"n2",k:"NAND",x:20,y:-95,in:["A","n1"]},{id:"n3",k:"NAND",x:20,y:95,in:["n1","B"]},{id:"n4",k:"NAND",x:190,y:0,in:["n2","n3"]}],out:o("n4",330)},
    MUX:{in:[{...A,x:-320,y:-115},{id:"S",name:"고름",key:"s",x:-320,y:0},{...B,x:-320,y:115}],gates:[{id:"n1",k:"NAND",x:-140,y:0,in:["S","S"]},{id:"n2",k:"NAND",x:40,y:-85,in:["A","n1"]},{id:"n3",k:"NAND",x:40,y:85,in:[["S",-250],"B"]},{id:"n4",k:"NAND",x:200,y:0,in:["n2","n3"]}],out:o("n4",340)}};
  const FN={NOT:a=>not(a),AND:and,OR:or,XOR:xor,NAND:nand}, WRAP=["NOT","AND","OR","XOR"], QUIZ=["XOR","OR","NAND","AND"];
  const name=S=>["NOT","AND","OR","XOR",WRAP[S.w],"MUX"][S.step];
  const outV=S=>S.step===5?mux(S.a,S.b,S.s):S.step===6?FN[QUIZ[S.q]](S.a,S.b):FN[name(S)](S.a,S.b);
  const build=k=>S=>drawNet(NET[k],runNet(NET[k],{...AB(S),S:S.s}));
  const in2=(S,t="입력을 바꿔 보세요")=>ctl(sws(t,[["a","A",S.a],["b","B",S.b]]));
  const one=(S,label,single)=>{ const v=outV(S), B=[swBox("A","A",-190,single?0:-60,S.a,["a",1-S.a]),{...gateBox("n1",label,0,0,v,110)},lamp("out","출력",180,0,v)], W=[path(v,[55,0],[149,0])];
    if(single) W.push(path(S.a,[-162,0],[-55,0])); else{ B.push(swBox("B","B",-190,60,S.b,["b",1-S.b])); W.push(path(S.a,[-162,-60],[-85,-60],[-85,-15],[-55,-15]),path(S.b,[-162,60],[-85,60],[-85,15],[-55,15])); } return {B,W:lit(W),L:[]}; };
  return {id:"gates",title:"게이트 조립하기",sub:"NAND만 이어 붙여서 여러 가지 규칙을 만들어요.",legend:"굵은 노란 선에 1이 흐르고, 가는 선은 0이에요.",
    init:()=>({step:0,a:0,b:0,s:0,w:1,q:0,g:-1}), enter:S=>{ S.g=-1; },
    acts:{newq:S=>{ S.q=(S.q+1)%QUIZ.length; S.g=-1; S.a=S.b=0; }},
    goals:[["NOT: 뒤집기",0],["AND와 OR",2],["XOR: 다를 때만 1",3],["작은 상자를 쌓아 큰 상자로",4],["고르는 회로",5]],
    hud:S=>[["만든 것",S.step===6?"?":S.step===5?"고르개":name(S),1],["출력",outV(S),0],["쓴 NAND",S.step===6?"?":S.step===5?"4개":COST[name(S)]+"개",0]],
    steps:[
      {n:"NOT",k:"직접 해보기",h:"NOT: 0과 1을 뒤집어요",
       b:`<p>NAND의 두 입력에 <b>같은 값</b>을 넣어 볼게요. 둘 다 0이면 1, 둘 다 1이면 0이 나와요. 값을 뒤집는 <b>NOT</b>이 됐어요.</p>`,
       c:S=>ctl(sws("입력을 바꿔 보세요",[["a","A",S.a]]))+truth(["A"],["출력"],not,[S.a]),
       scene:build("NOT")},
      {n:"AND",k:"직접 해보기",h:"AND: 둘 다 1일 때만 1",
       b:`<p>NAND의 결과를 한 번 더 뒤집으면 <b>AND</b>예요. ‘A 그리고 B’를 뜻해요.</p>`,
       c:S=>in2(S)+truth(["A","B"],["출력"],and,[S.a,S.b]), scene:build("AND")},
      {n:"OR",k:"직접 해보기",h:"OR: 하나라도 1이면 1",
       b:`<p>두 입력을 먼저 뒤집어서 NAND에 넣으면 <b>OR</b>가 돼요. ‘A 또는 B’를 뜻해요.</p>`,
       c:S=>in2(S)+truth(["A","B"],["출력"],or,[S.a,S.b]), scene:build("OR")},
      {n:"XOR",k:"직접 해보기",h:"XOR: 서로 다를 때만 1",
       b:`<p>NAND 네 개를 엮으면 <b>둘이 다를 때만</b> 1이 되는 XOR가 나와요. 복도 양쪽 스위치로 켜고 끄는 전등과 같은 규칙이에요.</p>`,
       c:S=>in2(S)+truth(["A","B"],["출력"],xor,[S.a,S.b]), scene:build("XOR")},
      {n:"상자로 감싸기",k:"직접 해보기",h:"만든 회로를 새 부품으로 써요",
       b:`<p>속의 NAND는 잊고 이름표만 붙여요. 이렇게 <b>작은 것을 감싸 큰 부품으로</b> 쓰는 걸 추상화라고 해요. 컴퓨터는 이 일을 여러 층 되풀이해서 만들어요.</p>`,
       c:S=>ctl(picks("어떤 상자를 볼까요?","w",WRAP,S.w)+(WRAP[S.w]==="NOT"?"":`<div style="height:10px"></div>`+sws("입력",[["a","A",S.a],["b","B",S.b]])))+`<p>앞쪽에 놓인 블록이 이 상자 안에 든 NAND <b>${COST[WRAP[S.w]]}개</b>예요.</p>`,
       scene:S=>{ const k=WRAP[S.w], s=one(S,k,k==="NOT"), n=COST[k]; for(let i=0;i<n;i++) s.B.push({id:"cost"+i,x:(i-n/2)*92,y:165,z:0,w:82,d:54,h:12,top:"NAND",ts:18,tone:"dark",delay:i*80}); return s; }},
      {n:"고르개",k:"직접 해보기",h:"둘 중 하나를 골라 보내요",
       b:`<p>‘고름’이 0이면 A가, 1이면 B가 출력으로 나가요. <b>멀티플렉서</b>라고 불러요. CPU가 여러 값 중 하나를 고를 때 써요.</p>`,
       c:S=>ctl(sws("입력",[["a","A",S.a],["b","B",S.b],["s","고름",S.s]]))+`<p>지금은 <b>${S.s?"B":"A"}</b>의 값 ${S.s?S.b:S.a}이 나가요. ${S.s?"A":"B"}는 바꿔도 출력이 그대로예요.</p>`,
       scene:build("MUX")},
      {n:"정체 맞히기",k:"직접 해보기",h:"이 상자는 무엇일까요?",
       b:`<p>속을 볼 수 없는 상자예요. 입력을 바꿔 가며 규칙을 찾아보세요.</p>`,
       c:S=>ctl(sws("입력",[["a","A",S.a],["b","B",S.b]])+`<div style="height:10px"></div>`+picks("내 생각에는","g",["AND","OR","XOR","NAND"],S.g))+(S.g<0?`<p>네 가지 입력을 모두 넣어 보면 확실해요.</p>`:["AND","OR","XOR","NAND"][S.g]===QUIZ[S.q]?`<p class="ok-msg">맞았어요! <b>${QUIZ[S.q]}</b>예요.</p>${act("newq","다른 상자 풀기")}`:`<p>규칙이 달라요. 0 0, 0 1, 1 0, 1 1을 차례로 넣어 보세요.</p>`),
       scene:S=>one(S,"?")}
    ]};
})();

/* ═════════ 3. 더하는 회로 ═════════ */
const L3=(()=>{
  const HALF={in:[{id:"A",key:"a",x:-250,y:-80},{id:"B",key:"b",x:-250,y:80}],gates:[{id:"x1",k:"XOR",x:0,y:-80,in:["A","B"]},{id:"a1",k:"AND",x:0,y:80,in:["A","B"]}],out:[{id:"sum",name:"합",from:"x1",x:170,y:-80},{id:"car",name:"올림",from:"a1",x:170,y:80}]};
  const FULL={in:[{id:"A",key:"a",x:-350,y:-160},{id:"B",key:"b",x:-350,y:-55},{id:"C",name:"올림",key:"c",x:-350,y:70}],
    gates:[{id:"x1",k:"XOR",x:-150,y:-105,in:["A","B"]},{id:"x2",k:"XOR",x:60,y:-105,in:["x1","C"]},{id:"a2",k:"AND",x:60,y:15,in:["x1","C"]},{id:"a1",k:"AND",x:60,y:135,in:[["A",-270],["B",-290]]},{id:"o1",k:"OR",x:220,y:75,in:["a2","a1"]}],
    out:[{id:"sum",name:"합",from:"x2",x:220,y:-105},{id:"car",name:"올림",from:"o1",x:360,y:75}]};
  const X=i=>-255+(3-i)*170;
  // 네 자리 더하기. sub이면 B를 XOR로 뒤집고 처음 올림을 1로
  function adder(a,b,sub,showInv){
    const bb=invBits(b,4,sub), {out,carry}=addBits(a,bb,4,sub), B=[], W=[], y0=showInv?-190:-110;
    for(let i=3;i>=0;i--){ const x=X(i), ai=a>>i&1, bi=b>>i&1, bx=bb>>i&1, s=out>>i&1;
      const bit=(id,name,xx,v,key,val)=>({id:id+i,x:xx-26,y:y0-26,z:0,w:52,d:52,h:30,face:name,top:String(v),tone:v?"sun":"",hit:[key,val]});
      B.push(bit("ba","A",x-34,ai,"x",a^(1<<i)),bit("bb","B",x+34,bi,"y",b^(1<<i)),{id:"fa"+i,x:x-52,y:-24,z:0,w:104,d:56,h:34,face:"더하기",fs:20,tone:s|carry[i+1]?"acc":""},{...lamp("s"+i,String(1<<i),x,120,s)});
      if(showInv){ B.push({id:"iv"+i,x:x+34-30,y:-115,z:0,w:60,d:42,h:12,top:bx?"1":"0",ts:20,tone:bx?"acc":""}); W.push(path(bi,[x+34,y0+26],[x+34,-115]),path(bx,[x+34,-73],[x+34,-24])); } else W.push(path(bi,[x+34,y0+26],[x+34,-24]));
      W.push(path(ai,[x-34,y0+26],[x-34,-24]),path(s,[x,32],[x,89]));
      if(i<3) W.push(path(carry[i+1],[x-52,4],[X(i+1)+52,4]));
    }
    B.push(lamp("c4","16",X(3)-125,4,carry[4])); W.push(path(carry[4],[X(3)-52,4],[X(3)-94,4]));
    if(showInv){ B.push({id:"cin",x:X(0)+90,y:-22,z:0,w:52,d:52,h:30,face:"+1",top:String(sub),tone:sub?"sun":"",hit:["sub",1-sub]}); W.push(path(sub,[X(0)+90,4],[X(0)+52,4])); }
    return {B,W:lit(W),L:[],out,carry};
  }
  const signed=n=>n>7?n-16:n;
  return {id:"adder",title:"더하는 회로",sub:"0과 1만 아는 게이트가 숫자를 더하게 만들어요.",legend:"회로를 실제로 계산한 값이에요.",
    init:()=>({step:0,n:5,a:1,b:1,c:0,x:5,y:3,sub:1}),
    acts:{},
    goals:[["이진수로 숫자 적기",0],["합과 올림",1],["반가산기와 전가산기",3],["여러 자리 더하기",4],["더하기로 빼기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["이진수",bin(S.n,4),1],["십진수",S.n,1]]; if(s<3){ const [h,c]=halfAdd(S.a,S.b); return [["A + B",S.a+S.b,0],["올림",c,1],["합",h,1]]; } if(s===3){ const [h,c]=fullAdd(S.a,S.b,S.c); return [["셋의 합",S.a+S.b+S.c,0],["올림",c,1],["합",h,1]]; }
      const r=s===4?addBits(S.x,S.y,4):S.sub?subBits(S.x,S.y,4):addBits(S.x,S.y,4); return s===4?[["A",S.x,0],["B",S.y,0],["결과",r.out+16*r.carry[4],1]]:[["A",S.x,0],["B",S.y,0],["결과 네 칸",bin(r.out,4),1]]; },
    steps:[
      {n:"이진수",k:"직접 해보기",h:"자리마다 값이 두 배예요",
       b:`<p>0과 1만으로 숫자를 적으려면 자리를 늘려요. 오른쪽부터 <b>1, 2, 4, 8</b>자리예요. 켜진 자리의 값을 모두 더하면 숫자가 돼요.</p>`,
       c:S=>ctl(range("만들 숫자","n",S.n,0,15,1,S.n,"0","15"))+`<p>${S.n?[8,4,2,1].filter(v=>S.n&v).join(" + ")+` = <b>${S.n}</b>`:"모두 꺼져서 <b>0</b>이에요."}</p><p>블록을 눌러 한 자리씩 바꿔도 돼요.</p>`,
       scene:S=>{ const B=[], L=[]; for(let i=3;i>=0;i--){ const v=S.n>>i&1, x=-165+(3-i)*110; B.push({id:"bt"+i,x:x-34,y:40,z:0,w:68,d:68,h:32,face:String(1<<i)+"자리",fs:19,top:String(v),ts:26,tone:v?"sun":"",hit:["n",S.n^(1<<i)]}); const b={id:"wt"+i,x:x-34,y:-90,z:0,w:68,d:60,h:v?(1<<i)*14:4,tone:v?"acc":"ghost",grow:1}; B.push(b); if(v) L.push(above(b,"+"+(1<<i))); } return {B,L}; }},
      {n:"한 자리",k:"직접 해보기",h:"1 + 1은 두 칸이 필요해요",
       b:`<p>한 칸에는 0이나 1만 적을 수 있어요. 1 + 1 = 2는 이진수로 <b>10</b>이라서, 2자리 칸으로 하나를 올려야 해요. 이걸 <b>올림</b>이라고 해요.</p>`,
       c:S=>ctl(sws("더할 값",[["a","A",S.a],["b","B",S.b]]))+truth(["A","B"],["올림","합"],(a,b)=>{const[h,c]=halfAdd(a,b);return[c,h]},[S.a,S.b]),
       scene:S=>{ const [h,c]=halfAdd(S.a,S.b); return {B:[swBox("A","A",-190,-60,S.a,["a",1-S.a]),swBox("B","B",-190,60,S.b,["b",1-S.b]),{id:"g_add",x:-60,y:-60,z:0,w:120,d:120,h:44,face:"더하기",fs:24,tone:"dark"},lamp("sum","합",180,-60,h),lamp("car","올림",180,60,c)],W:lit([path(S.a,[-162,-60],[-110,-60],[-110,-30],[-60,-30]),path(S.b,[-162,60],[-110,60],[-110,30],[-60,30]),path(h,[60,-30],[105,-30],[105,-60],[149,-60]),path(c,[60,30],[105,30],[105,60],[149,60])]),L:[]}; }},
      {n:"반가산기",k:"직접 해보기",h:"XOR와 AND면 충분해요",
       b:`<p>표를 다시 보면 <b>합은 XOR</b>, <b>올림은 AND</b>와 똑같아요. 지난 레슨에서 만든 두 상자를 나란히 놓기만 하면 돼요.</p><p>이 회로를 <b>반가산기</b>라고 해요.</p>`,
       c:S=>ctl(sws("더할 값",[["a","A",S.a],["b","B",S.b]]))+`<p>${S.a} + ${S.b} = ${S.a+S.b} → 이진수 <b>${bin(S.a+S.b,2)}</b></p>`,
       scene:S=>drawNet(HALF,runNet(HALF,AB(S)))},
      {n:"전가산기",k:"직접 해보기",h:"아래 자리의 올림까지 더해요",
       b:`<p>여러 자리를 더하려면 오른쪽 자리에서 넘어온 올림도 더해야 해요. 반가산기 두 개에 OR를 하나 붙이면 <b>세 값을 더하는 전가산기</b>가 돼요.</p>`,
       c:S=>ctl(sws("더할 값",[["a","A",S.a],["b","B",S.b],["c","올림",S.c]]))+`<p>${S.a} + ${S.b} + ${S.c} = ${S.a+S.b+S.c} → 이진수 <b>${bin(S.a+S.b+S.c,2)}</b></p>`,
       scene:S=>drawNet(FULL,runNet(FULL,{...AB(S),C:S.c}))},
      {n:"네 자리 더하기",k:"직접 해보기",h:"전가산기를 줄줄이 이어요",
       b:`<p>자리마다 전가산기를 하나씩 놓고 <b>올림을 왼쪽으로 넘겨요.</b> 손으로 세로셈을 하는 것과 같아요.</p>`,
       c:S=>{ const r=addBits(S.x,S.y,4); return ctl(range("A","x",S.x,0,15,1,`${S.x} (${bin(S.x,4)})`,"0","15")+range("B","y",S.y,0,15,1,`${S.y} (${bin(S.y,4)})`,"0","15"))+`<p>${S.x} + ${S.y} = <b>${r.out+16*r.carry[4]}</b>${r.carry[4]?". 네 칸을 넘어서 16자리 램프가 켜졌어요.":""}</p>`; },
       r:`요즘 CPU는 보통 64자리를 한 번에 더해요. 올림을 하나씩 기다리지 않도록 미리 계산하는 회로도 함께 써요.`,
       scene:S=>adder(S.x,S.y,0,0)},
      {n:"빼기",k:"직접 해보기",h:"뒤집고 1을 더하면 빼기예요",
       b:`<p>빼는 회로를 따로 만들지 않아요. B의 <b>0과 1을 모두 뒤집고 1을 더한 뒤</b> A에 더하면 A − B가 돼요. 16자리 램프는 버려요.</p>`,
       c:S=>{ const r=S.sub?subBits(S.x,S.y,4):addBits(S.x,S.y,4), neg=S.sub&&S.x<S.y; return ctl(picks("할 일","sub",["더하기","빼기"],S.sub)+`<div style="height:10px"></div>`+range("A","x",S.x,0,15,1,S.x,"0","15")+range("B","y",S.y,0,15,1,S.y,"0","15"))+`<p>${S.x} ${S.sub?"−":"+"} ${S.y} = <b>${S.sub?S.x-S.y:S.x+S.y}</b>${neg?`. 네 칸에는 16을 더한 ${bin(r.out,4)}이 남아요. ${r.out}${jo(r.out,"과","와")} 똑같아서, 음수로 읽을지는 따로 정해요.`:!S.sub&&r.carry[4]?`. 네 칸에는 ${r.out}만 남아요.`:`, 네 칸은 ${bin(r.out,4)}이에요.`}</p>`; },
       scene:S=>adder(S.x,S.y,S.sub,1)}
    ]};
})();

/* ═════════ 4. 기억하는 회로 ═════════ */
const L4=(()=>{
  // 되먹임 상태를 지금 입력으로 다시 맞춰요. 여러 번 불러도 결과가 같아요.
  function settle(S){
    if(S.step===1) [S.q,S.nq]=srLatch(S.press===1?0:1,S.press===2?0:1,S.q,S.nq);
    if(S.step===2){ S.q=dLatch(S.d,S.e,S.q); S.nq=not(S.q); }
    if(S.step===3){ const r=flip(S.d,S.clk,{m:S.m,q:S.q}); S.m=r.m; S.q=r.q; }
    return S;
  }
  const loadReg=(old,v,n)=>{ let o=0; for(let i=0;i<n;i++){ let st={m:old>>i&1,q:old>>i&1}; st=flip(v>>i&1,0,st); st=flip(v>>i&1,1,st); o|=st.q<<i; } return o; };
  // 서로의 출력을 입력으로 물리는 두 선
  const cross=(x,y,q,nq)=>[path(q,[x+45,-y],[x+82,-y],[x+82,-20],[x-82,20],[x-82,y-15],[x-45,y-15]),path(nq,[x+45,y],[x+68,y],[x+68,20],[x-68,-20],[x-68,-y+15],[x-45,-y+15])];
  const bitRow=(id,v,y,o={})=>[3,2,1,0].map((i,j)=>({id:id+i,x:-190+j*96,y,z:0,w:78,d:56,h:30,top:String(v>>i&1),ts:24,tone:v>>i&1?(o.on||"acc"):"",...o.more}));
  return {id:"memory",title:"기억하는 회로",sub:"출력을 다시 입력에 물려서 값을 붙잡아 둬요.",legend:"회로를 실제로 계산한 값이에요.",
    init:()=>({step:0,q:0,nq:1,press:0,d:1,e:0,clk:0,m:0,v:9,reg:0,cnt:0,ad:1,w:6,mem:[3,12,0,9]}),
    enter:S=>{ S.press=0; S.q=0; S.nq=1; S.e=0; S.clk=0; S.m=0; S.reg=0; S.cnt=0; S.d=1; S.mem=[3,12,0,9]; },
    acts:{clock:S=>{ settle(S); S.clk=1-S.clk; settle(S); }, load:S=>{ S.reg=loadReg(S.reg,S.v,4); }, tick:S=>{ S.cnt=loadReg(S.cnt,addBits(S.cnt,1,4).out,4); }, write:S=>{ S.mem=S.mem.map((x,i)=>i===S.ad?loadReg(x,S.w,4):x); }},
    goals:[["되먹임이 값을 붙잡는 원리",0],["래치: 켜고 끄고 유지하기",1],["시계에 맞춰 저장하기",3],["레지스터와 카운터",5],["주소로 찾는 메모리",6]],
    hud:S=>{ settle(S); const s=S.step; return s===0?[["붙잡은 값",S.q,1]]:s===1?[["누른 단추",["없음","켜기","끄기"][S.press],0],["기억",S.q,1]]:s===2?[["D",S.d,0],["문",S.e?"열림":"닫힘",0],["기억",S.q,1]]:s===3?[["시계",S.clk,0],["D",S.d,0],["기억",S.q,1]]:s===4?[["들어온 값",S.v,0],["저장한 값",S.reg,1]]:s===5?[["지금 값",S.cnt,1],["이진수",bin(S.cnt,4),0]]:[["주소",S.ad+"번",0],["읽은 값",S.mem[S.ad],1]]; },
    steps:[
      {n:"되먹임",k:"직접 해보기",h:"꼬리를 물면 값이 남아요",
       b:`<p>지금까지의 회로는 입력을 바꾸면 이전 값을 잊어요. 그런데 NOT 두 개를 <b>고리로 이으면</b> 서로가 서로를 지켜 줘서 값이 그대로 남아요.</p>`,
       c:S=>ctl(picks("고리에 밀어 넣을 값","q",["0","1"],S.q))+`<p>두 번 뒤집으면 제자리예요. 그래서 ${S.q}은 전기가 있는 동안 계속 <b>${S.q}</b>${S.q?"":"으"}로 돌아와요.</p>`,
       scene:S=>{ const q=S.q, n=not(q); return {B:[gateBox("n1","NOT",-95,0,n),gateBox("n2","NOT",95,0,not(n))],W:lit([path(n,[-50,0],[50,0]),path(q,[140,0],[200,0],[200,110],[-200,110],[-200,0],[-140,0])]),L:[{id:"lp",x:0,y:110,z:0,dy:0,text:`되돌아오는 값 ${q}`,tone:q?"sun":""}]}; }},
      {n:"래치",k:"직접 해보기",h:"단추로 켜고, 손을 떼도 그대로",
       b:`<p>NOT 대신 NAND를 쓰면 밖에서 값을 바꿀 수 있어요. 평소에는 두 단추가 1이고, <b>누르는 동안만 0</b>이 돼요. 이 회로가 <b>래치</b>예요.</p>`,
       c:S=>{ settle(S); return ctl(picks("단추","press",["손 떼기","켜기 누르기","끄기 누르기"],S.press))+`<p>${S.press===1?"위쪽 NAND에 0이 들어가서 기억이 1이 됐어요. 이제 손을 떼 보세요.":S.press===2?"아래쪽 NAND에 0이 들어가서 기억이 0이 됐어요. 이제 손을 떼 보세요.":`단추를 안 눌러도 <b>${S.q}</b>을 기억하고 있어요.`}</p>`; },
       scene:S=>{ settle(S); const sn=S.press===1?0:1, rn=S.press===2?0:1, b=(id,t,y,v,k)=>({...swBox(id,t,-220,y,v,["press",S.press===k?0:k]),tone:v?"":"sun"}); return {B:[b("S","켜기",-85,sn,1),b("R","끄기",85,rn,2),gateBox("n1","NAND",0,-85,S.q),gateBox("n2","NAND",0,85,S.nq),lamp("out","기억",170,-85,S.q)],W:lit([path(sn,[-192,-85],[-110,-85],[-110,-100],[-45,-100]),path(rn,[-192,85],[-110,85],[-110,100],[-45,100]),...cross(0,85,S.q,S.nq),path(S.q,[45,-85],[139,-85])]),L:[]}; }},
      {n:"문 달기",k:"직접 해보기",h:"문이 열렸을 때만 받아 적어요",
       b:`<p>단추 두 개는 번거로워요. 앞에 NAND 두 개를 붙이면 <b>문이 1일 때만 저장할 값 D를 따라가고</b>, 0이면 마지막 값을 붙잡아요.</p>`,
       c:S=>{ settle(S); return ctl(sws("입력",[["d","D",S.d],["e","문",S.e]]))+`<p>${S.e?"문이 열려 있어서 D를 바꾸면 기억도 바로 바뀌어요.":"문이 닫혀 있어요. D를 바꿔도 기억은 그대로예요."}</p>`; },
       scene:S=>{ settle(S); const n1=nand(S.d,S.e), n2=nand(n1,S.e); return {B:[swBox("D","D",-340,-85,S.d,["d",1-S.d]),swBox("E","문",-340,40,S.e,["e",1-S.e]),gateBox("f1","NAND",-160,-85,n1),gateBox("f2","NAND",-160,85,n2),gateBox("n1","NAND",70,-85,S.q),gateBox("n2","NAND",70,85,S.nq),lamp("out","기억",235,-85,S.q)],
         W:lit([path(S.d,[-312,-85],[-240,-85],[-240,-100],[-205,-100]),path(S.e,[-312,40],[-260,40],[-260,-70],[-205,-70]),path(S.e,[-312,40],[-260,40],[-260,100],[-205,100]),path(n1,[-115,-85],[-95,-85],[-95,0],[-230,0],[-230,70],[-205,70]),path(n1,[-115,-85],[-60,-85],[-60,-100],[25,-100]),path(n2,[-115,85],[-60,85],[-60,100],[25,100]),...cross(70,85,S.q,S.nq),path(S.q,[115,-85],[204,-85])]),L:[]}; }},
      {n:"시계",k:"직접 해보기",h:"시계가 0에서 1이 되는 순간만",
       b:`<p>문이 열린 동안 값이 계속 흔들리면 곤란해요. 래치 두 개를 잇고 한쪽 시계만 뒤집어 <b>번갈아 열면</b>, 시계가 0→1로 바뀌는 <b>순간의 값</b>만 넘어가요. 이게 <b>플립플롭</b>이에요.</p>`,
       c:S=>{ settle(S); return ctl(sws("입력",[["d","D",S.d]])+`<div style="height:10px"></div>`+act("clock",`시계 ${S.clk} → ${1-S.clk}`))+`<p>${S.clk?"뒤 칸이 열려 앞 칸의 값을 받았어요. 지금 D를 바꿔도 기억은 안 바뀌어요.":"앞 칸이 D를 따라다니며 기다려요. 시계가 1이 되는 순간 뒤 칸으로 넘어가요."}</p>`; },
       scene:S=>{ settle(S); const b=(id,t,x,v,open)=>({id:"ff"+id,x:x-55,y:-95,z:0,w:110,d:70,h:40,face:t,fs:22,top:String(v),ts:26,tone:v?"acc":"",open}); const m=b("m","앞 칸",-60,S.m), s=b("s","뒤 칸",120,S.q); return {B:[swBox("D","D",-230,-60,S.d,["d",1-S.d]),{...lamp("clk","시계",-230,95,S.clk),hit:["clk",1-S.clk]},m,s,{...gateBox("inv","NOT",-60,95,not(S.clk),64),h:24,fs:18},lamp("out","기억",280,-60,S.q)],
         W:lit([path(S.d,[-202,-60],[-115,-60]),path(S.m,[-5,-60],[65,-60]),path(S.q,[175,-60],[249,-60]),path(S.clk,[-199,95],[-92,95]),path(not(S.clk),[-60,65],[-60,-25]),path(S.clk,[-199,95],[-145,95],[-145,165],[120,165],[120,-25])]),L:[{id:"pm",x:-60,y:12,z:0,dy:0,text:S.clk?"닫힘":"열림",tone:S.clk?"mute":"sun"},{id:"ps",x:120,y:12,z:0,dy:0,text:S.clk?"열림":"닫힘",tone:S.clk?"sun":"mute"}]}; }},
      {n:"레지스터",k:"직접 해보기",h:"네 개를 묶으면 숫자를 담아요",
       b:`<p>플립플롭 네 개에 같은 시계를 이으면 0부터 15까지의 숫자를 한꺼번에 저장해요. 이 묶음이 <b>레지스터</b>예요.</p>`,
       c:S=>ctl(range("들어오는 값","v",S.v,0,15,1,S.v,"0","15")+`<div style="height:8px"></div>`+act("load","시계 한 번"))+`<p>${S.v===S.reg?"들어온 값과 저장한 값이 같아요. 값을 바꿔도 시계를 누르기 전에는 저장한 값이 그대로예요.":"값은 문 앞에서 기다려요. 시계를 눌러야 저장돼요."}</p>`,
       scene:S=>{ const a=bitRow("in",S.v,-100,{on:"sun"}), b=bitRow("rg",S.reg,40).map(x=>({...x,h:44,face:"저장",fs:20})); return {B:[...a,...b],W:lit(a.map((x,j)=>path(S.v>>(3-j)&1,[x.x+39,-44],[x.x+39,40]))),L:[{id:"li",x:-250,y:-72,z:10,dy:0,text:`들어온 값 ${S.v}`,tone:"sun"},{id:"lr",x:-250,y:68,z:10,dy:0,text:`저장한 값 ${S.reg}`}]}; }},
      {n:"카운터",k:"직접 해보기",h:"더하기와 기억을 이으면 세요",
       b:`<p>레지스터의 값에 1을 더해서 <b>다시 레지스터로</b> 보내요. 시계가 뛸 때마다 하나씩 커지는 카운터가 돼요.</p>`,
       c:S=>ctl(playBtn("tick","시계 돌리기",650)+act("tick","한 번만",1))+`<p>${S.cnt===15?"네 칸이 모두 1이에요. 다음에는 0으로 돌아가요.":`다음 값은 ${S.cnt} + 1 = <b>${S.cnt+1}</b>${jo(S.cnt+1,"이에요","예요")}.`}</p>`,
       r:`CPU의 속도 3GHz는 이런 시계가 1초에 30억 번 뛴다는 뜻이에요.`,
       scene:S=>{ const b=bitRow("rg",S.cnt,60).map(x=>({...x,h:44,face:"저장",fs:20})), nx=addBits(S.cnt,1,4).out; return {B:[{id:"plus",x:-190,y:-90,z:0,w:366,d:60,h:34,face:"+ 1 더하는 회로",fs:22,tone:"dark"},...b],W:lit(b.flatMap((x,j)=>[path(nx>>(3-j)&1,[x.x+24,-30],[x.x+24,60]),path(S.cnt>>(3-j)&1,[x.x+54,60],[x.x+54,-30])])),L:[{id:"lr",x:-260,y:88,z:10,dy:0,text:`지금 ${S.cnt}`,tone:"sun"}]}; }},
      {n:"메모리",k:"직접 해보기",h:"번호표를 붙여 여러 개를 저장해요",
       b:`<p>레지스터를 여러 줄 쌓고 줄마다 <b>주소</b>를 붙여요. 주소를 주면 고르는 회로가 그 줄만 열어 줘요.</p>`,
       c:S=>ctl(picks("주소","ad",["0번","1번","2번","3번"],S.ad)+`<div style="height:10px"></div>`+range("쓸 값","w",S.w,0,15,1,S.w,"0","15")+`<div style="height:6px"></div>`+act("write",`${S.ad}번에 ${S.w} 쓰기`))+`<p>${S.ad}번을 읽으면 <b>${S.mem[S.ad]}</b>${jo(S.mem[S.ad],"이","가")} 나와요.</p>`,
       r:`CPU 안의 캐시는 이런 되먹임 회로로, 메인 메모리는 아주 작은 전하를 담아서 값을 기억해요.`,
       scene:S=>{ const B=[], L=[]; S.mem.forEach((v,r)=>{ const y=-130+r*66, on=r===S.ad; B.push({id:"ad"+r,x:-250,y,z:0,w:78,d:52,h:10,top:r+"번",tone:on?"sun":"dark",hit:["ad",r]}); for(let i=3;i>=0;i--) B.push({id:`mm${r}_${i}`,x:-160+(3-i)*80,y,z:0,w:70,d:52,h:on?18:10,top:String(v>>i&1),ts:24,tone:v>>i&1?(on?"sun":"acc"):"",hit:["ad",r]}); }); L.push({id:"rd",x:225,y:-104+S.ad*66,z:8,dy:0,text:`= ${S.mem[S.ad]}`,tone:"sun"}); return {B,L}; }}
    ]};
})();

/* ═════════ 5. CPU 한 바퀴 ═════════ */
const OPS=["멈춤","불러오기","더하기","빼기","저장","이동","0이면"], PHASE=["가져오기","알아보기","실행하기"];
const PROG={add:[[1,0],[2,1],[4,2],[0,0]], mul:[[1,0],[6,8],[3,3],[4,0],[1,2],[2,1],[4,2],[5,0],[0,0]]};
const enc=([o,a])=>o<<4|a;
// 명령 하나를 세 박자로 나눠 기록해요. 덧셈과 뺄셈은 앞에서 만든 8자리 회로로 계산해요.
function runCPU(prog,ram,max=400){
  let s={pc:0,ir:null,a:0,ram:[...ram],ph:-1,at:-1,n:0,hit:-1}; const T=[s];
  while(T.length<max){
    const at=s.pc, ir=prog[at]; if(!ir) break;
    s={...s,ir,ph:0,at,hit:-1}; T.push(s); s={...s,ph:1}; T.push(s);
    const [o,x]=[enc(ir)>>4,enc(ir)&15]; let {a,ram:m,pc}=s; pc=addBits(pc,1,4).out; let hit=-1;
    if(o===1){a=m[x];hit=x;} if(o===2){a=addBits(a,m[x],8).out;hit=x;} if(o===3){a=subBits(a,m[x],8).out;hit=x;} if(o===4){m=m.map((v,i)=>i===x?a:v);hit=x;} if(o===5)pc=x; if(o===6&&a===0)pc=x; if(o===0)pc=at;
    s={...s,a,ram:m,pc,ph:2,n:s.n+1,hit}; T.push(s); if(o===0) break;
  }
  return T;
}
const L5=(()=>{
  const ins=([o,a])=>o===0?"멈춤":o===6?`0이면 ${a}`:`${OPS[o]} ${a}`;
  const say=([o,a])=>[`프로그램을 끝내요.`,`메모리 ${a}번 값을 A에 가져와요.`,`A에 메모리 ${a}번 값을 더해요.`,`A에서 메모리 ${a}번 값을 빼요.`,`A의 값을 메모리 ${a}번에 적어요.`,`${a}번 명령으로 돌아가요.`,`A가 0이면 ${a}번 명령으로 건너뛰어요.`][o];
  const trace=S=>S.step===4?runCPU(PROG.mul,[S.x,S.y,0,1]):S.step===2?runCPU(PROG.add,[3,4,0]).slice(4,7):runCPU(PROG.add,[S.x,S.y,0]);
  const prog=S=>S.step===4?PROG.mul:PROG.add, at=S=>{ const T=trace(S); return T[S.step===2?S.ph:Math.min(S.t,T.length-1)]; };
  const NAMES=["반복","결과","합계","상수 1"];
  function board(S,s,quiet){
    const p=prog(S), B=[], L=[], on=k=>!quiet&&k, o=s.ir?s.ir[0]:-1, y0=-p.length*23, ry=i=>y0+i*46+19, ram=s.ram, my=i=>-95+i*62;
    p.forEach((c,i)=>B.push({id:"pg"+i,x:-400,y:y0+i*46,z:0,w:126,d:38,h:on(i===s.at)?16:8,top:`${i}: ${ins(c)}`,ts:16,tone:on(i===s.at)?"sun":""}));
    B.push({id:"pc",x:-215,y:-165,z:0,w:80,d:60,h:36,face:"PC",top:String(s.pc),ts:26,tone:on(s.ph===0||s.ph===2&&(o===5||o===6))?"sun":""},{id:"ir",x:-225,y:20,z:0,w:100,d:64,h:36,face:"명령",top:s.ir?ins(s.ir):"–",ts:15,tone:on(s.ph===0||s.ph===1)?"sun":""},
      {id:"alu",x:-35,y:-105,z:0,w:110,d:90,h:50,face:"계산기",fs:22,tone:on(s.ph===2&&(o===2||o===3))?"acc":"dark"},{id:"acc",x:-30,y:85,z:0,w:100,d:64,h:40,face:"A",top:String(s.a),ts:28,tone:on(s.ph===2&&o>=1&&o<=3)?"acc":""});
    ram.forEach((v,i)=>B.push({id:"ra"+i,x:190,y:my(i)-25,z:0,w:104,d:50,h:on(s.hit===i)?20:9,top:`${i}번 = ${v}`,ts:17,tone:on(s.hit===i)?"sun":""}));
    const f=on(s.ph===0), d=on(s.ph===1), x=k=>on(s.ph===2&&k), r=my(s.hit<0?0:s.hit), yr=ry(Math.max(0,s.at));
    const w=(k,...q)=>({...path(k,...q),arrow:k?1:0});
    const W=[w(f,[-274,yr],[-250,yr],[-250,52],[-225,52]),w(x(o===5||o===6&&s.a===0),[-175,20],[-175,-105]),w(d||x(o===2||o===3),[-125,52],[-80,52],[-80,-60],[-35,-60]),w(x(o===1||o===2||o===3),[190,r],[130,r],[130,-60],[75,-60]),w(x(o>=1&&o<=3),[45,-15],[45,85]),w(x(o===2||o===3),[-5,85],[-5,-15]),w(x(o===4),[70,117],[150,117],[150,r],[190,r])];
    L.push({id:"lg",x:-337,y:y0-72,z:0,dy:0,text:"프로그램",tone:"mute"},{id:"lm",x:242,y:my(0)-84,z:0,dy:0,text:"메모리",tone:"mute"});
    return {B,W:lit(W),L};
  }
  const step=(S)=>{ const n=trace(S).length; if(S.t>=n-1){ S.t=0; return; } S.t++; if(S.t>=n-1){ S.t=1e9; return false; } };
  const now=(S)=>{ const s=at(S); return s.ph<0?`<p>시계를 누르면 0번 명령부터 시작해요.</p>`:`<p><b>${PHASE[s.ph]}</b>: ${s.ph===0?`PC가 가리키는 ${s.at}번 명령을 꺼내요.`:s.ph===1?`‘${ins(s.ir)}’이 무슨 뜻인지 풀어요.`:say(s.ir)}</p>`; };
  const LAYER=[["프로그램","사람이 적은 할 일 목록"],["CPU","명령을 꺼내 하나씩 처리"],["계산기","8자리를 한 번에 더하고 빼기"],["게이트","AND, OR, XOR 같은 규칙"],["NAND","둘 다 1일 때만 0"],["트랜지스터","전기로 여닫는 문"]];
  return {id:"cpu",title:"CPU 한 바퀴",sub:"지금까지 만든 부품을 모아 스스로 일하는 기계를 완성해요.",legend:"설명을 위해 만든 작은 CPU를 실제로 돌린 값이에요.",
    init:()=>({step:0,i:1,ph:0,x:3,y:4,t:0,la:4}), enter:S=>{ S.t=0; S.ph=0; if(S.step===4) S.x=Math.min(S.x,5); },
    changed:(S,k)=>{ if(k==="x"||k==="y") S.t=0; },
    acts:{next:step, again:S=>{ S.t=0; }},
    goals:[["CPU를 이루는 부품",0],["명령도 숫자라는 점",1],["가져오고, 알아보고, 실행하기",2],["프로그램이 도는 모습",3],["반복과 조건",4],["NAND에서 프로그램까지",5]],
    hud:S=>{ if(S.step===1) return [["명령",ins(PROG.add[S.i]),0],["이진수",bin(enc(PROG.add[S.i]),8),1]]; if(S.step===5){ const n=8*(2*COST.XOR+2*COST.AND+COST.OR); return [["8자리 더하기",`NAND ${n}개`,1]]; } if(S.step===0) return [["부품","5가지",1]];
      const s=at(S); return [["PC",s.pc,s.ph===0],["A",s.a,s.ph===2],...(S.step===2?[["박자",PHASE[s.ph],1]]:[["실행한 명령",s.n+"개",0]])]; },
    steps:[
      {n:"부품",k:"개념",h:"기억하는 곳과 계산하는 곳",
       b:`<p><b>프로그램</b>은 할 일 목록, <b>메모리</b>는 숫자 보관함이에요. <b>PC</b>는 다음에 할 명령의 번호를 세는 카운터예요.</p><p><b>계산기</b>는 더하고 빼는 회로, <b>A</b>는 지금 다루는 숫자를 잠깐 두는 레지스터예요.</p>`,
       r:`계산기는 ALU, A 같은 자리는 레지스터라고 불러요. 실제 CPU에는 레지스터가 수십 개 넘게 있어요.`,
       scene:S=>board(S,runCPU(PROG.add,[3,4,0])[0],true)},
      {n:"명령은 숫자",k:"직접 해보기",h:"명령도 0과 1로 적혀 있어요",
       b:`<p>이 CPU의 명령은 여덟 칸이에요. 앞 네 칸은 <b>무슨 일</b>인지, 뒤 네 칸은 <b>몇 번</b>인지 알려 줘요.</p>`,
       c:S=>ctl(picks("명령을 골라 보세요","i",PROG.add.map(ins),S.i))+`<p>${say(PROG.add[S.i])}</p>`,
       r:`이런 숫자를 기계어라고 해요. 컴파일러는 사람이 쓴 코드를 이 숫자로 바꿔 줘요.`,
       scene:S=>{ const c=PROG.add[S.i], v=enc(c), B=[]; for(let j=0;j<8;j++){ const b=v>>(7-j)&1; B.push({id:"ob"+j,x:-260+j*62+(j>3?30:0),y:-20,z:0,w:54,d:60,h:30,top:String(b),ts:26,tone:j<4?"acc":"sun"}); } return {B:[...B,{id:"o1",x:-260,y:80,z:0,w:240,d:50,h:26,face:OPS[c[0]],tone:""},{id:"o2",x:18,y:80,z:0,w:240,d:50,h:26,face:c[0]?`${c[1]}번`:"안 씀",tone:""}],L:[{id:"oa",x:-140,y:-70,z:10,dy:-10,text:"무슨 일"},{id:"ob",x:138,y:-70,z:10,dy:-10,text:"몇 번",tone:"sun"}]}; }},
      {n:"세 박자",k:"직접 해보기",h:"가져오고, 알아보고, 실행해요",
       b:`<p>CPU는 명령 하나를 세 박자로 처리해요. ‘더하기 1’을 처리하는 모습을 박자마다 나눠 볼게요.</p>`,
       c:S=>ctl(picks("박자","ph",PHASE,S.ph))+`<p>${["PC가 1번을 가리켜서 1번 명령을 꺼내 와요.","숫자를 풀어 보니 ‘더하기’와 ‘1번’이에요. 계산기에 일을 맡길 준비를 해요.","메모리 1번의 4를 A의 3에 더해서 <b>7</b>을 A에 넣어요. PC는 다음 번호로 넘어가요."][S.ph]}</p>`,
       scene:S=>board(S,at(S))},
      {n:"돌려 보기",k:"직접 해보기",h:"두 숫자를 더하는 프로그램",
       b:`<p>0번 숫자를 불러와 1번 숫자를 더하고, 결과를 2번에 적어요. 명령은 네 줄뿐이에요.</p>`,
       c:S=>ctl(range("0번 숫자","x",S.x,0,9,1,S.x,"0","9")+range("1번 숫자","y",S.y,0,9,1,S.y,"0","9")+playBtn("next","시계 돌리기",800)+act("next","한 박자",1))+now(S),
       scene:S=>board(S,at(S))},
      {n:"되돌아가기",k:"직접 해보기",h:"돌아가면 곱하기도 할 수 있어요",
       b:`<p>이 CPU는 곱하기를 몰라요. 대신 <b>여러 번 더해요.</b> 0번을 하나씩 줄이며 1번을 2번에 더하고, 0이 되면 멈춰요.</p>`,
       c:S=>ctl(range("반복할 횟수","x",S.x,0,5,1,S.x,"0","5")+range("더할 숫자","y",S.y,0,9,1,S.y,"0","9")+playBtn("next","시계 돌리기",350)+act("next","한 박자",1))+(S.t>=trace(S).length-1?`<p class="ok-msg">2번에 <b>${at(S).ram[2]}</b>${jo(at(S).ram[2],"이","가")} 남았어요. ${S.x} × ${S.y}${jo(S.y,"이에요","예요")}!</p>`:now(S)),
       scene:S=>board(S,at(S))},
      {n:"한눈에 보기",k:"직접 해보기",h:"NAND에서 프로그램까지",
       b:`<p>아래층이 하는 일을 위층은 <b>이름만 알고</b> 써요. 그래서 프로그램을 짤 때 트랜지스터를 떠올리지 않아도 돼요.</p>`,
       c:S=>ctl(picks("어느 층을 볼까요?","la",LAYER.map(l=>l[0]),S.la))+`<p><b>${LAYER[S.la][0]}</b>: ${LAYER[S.la][1]}</p>`,
       r:`우리가 만든 대로면 8자리를 더하는 데 NAND ${8*(2*COST.XOR+2*COST.AND+COST.OR)}개가 들어요. 실제 칩은 겹치는 부분을 줄여서 더 적게 써요.`,
       scene:S=>({B:LAYER.map(([t],i)=>{ const k=5-i, w=380-k*36, d=230-k*24; return {id:"ly"+i,x:-190+k*30-k*12,y:-115+k*24,z:k*40,w,d,h:34,face:t,fs:21,tone:i===S.la?"sun":i===4?"acc":"",hit:["la",i],delay:k*90}; }),L:[]})}
    ]};
})();

startApp("logic",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
