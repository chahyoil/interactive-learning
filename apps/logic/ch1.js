"use strict";
/* ═════════ 1장 0과 1과 게이트 ═════════ */

/* ───── 새 부품 ───── */
// 다리 14개짜리 칩(7400처럼 NAND 네 개가 든 칩). lit: 노랗게 칠할 다리 번호(1~14), text: 윗면 글자
ART.logic1Chip=(w,d,h,o)=>{ const n=7, lit=o.lit||[], g=(w-24)/n, B=["#4a505d","#2d323d","#1e222a"], leg=(x,y,on)=>cube(x,y,0,9,12,h*.55,on?MAT.sun:MAT.steel); let s="";
  for(let i=0;i<n;i++) s+=leg(12+g*(i+.5)-4.5,2,lit.includes(14-i));
  s+=cube(0,10,h*.22,w,d-20,h*.78,B)+disc(16,d/2,h,8,"#15181e",NOL)+disc(12+g*.5,d-24,h,3.5,"#c9d2dc",NOL);
  if(o.text) s+=word(o.text,"T",w/2+8,d/2,h,o.fs||20,"#eef2f6");
  for(let i=0;i<n;i++) s+=leg(12+g*(i+.5)-4.5,d-14,lit.includes(i+1));
  return s; };
SIZE.logic1Chip=[420,110,34];
// 화면의 점 하나. rgb=[빨강,초록,파랑](0~255). sub면 작은 불 세 개로 나눠 보여요
ART.logic1Pixel=(w,d,h,o)=>{ const [r,g,b]=o.rgb||[0,0,0], sh=(q,k)=>`rgb(${q.map(v=>Math.round(v*k)).join(",")})`, face=q=>[sh(q,1),sh(q,.8),sh(q,.64)]; let s=cube(0,0,0,w,d,h*.45,MAT.navy);
  if(o.sub){ const k=w*.84/3; [[r,0,0],[0,g,0],[0,0,b]].forEach((q,i)=>s+=cube(w*.08+i*k+3,d*.08,h*.45,k-6,d*.84,h*.55,face(q))); }
  else s+=cube(w*.08,d*.08,h*.45,w*.84,d*.84,h*.55,face([r,g,b]));
  return s; };
SIZE.logic1Pixel=[160,160,34];
// 신호 그래프 판. rows: 줄마다 0/1 목록, names: 줄 이름, hot: 1인 부분을 빨갛게 칠할 줄, mark: 세로 표시선 자리
ART.logic1Wave=(w,d,h,o)=>{ const Y=d*.6, rows=o.rows||[], n=Math.max(1,rows[0]?.length||1), x0=w*.2, x1=w*.96, X=i=>x0+(x1-x0)*i/n, lane=h*.88/Math.max(1,rows.length), cols=["#ffc94d","#7cc4ff","#5fe08a"];
  let s=cube(0,d*.4,0,w,d*.2,h,MAT.navy)+onF(w*.03,h*.04,w*.94,h*.92,Y,"#101a30");
  for(let i=0;i<=n;i++) s+=line([[X(i),Y,h*.07],[X(i),Y,h*.93]],"rgba(255,255,255,.08)",1);
  rows.forEach((r,j)=>{ const zb=h*.94-lane*(j+1)+lane*.22, zt=zb+lane*.52, pt=[]; r.forEach((v,i)=>pt.push([X(i),Y,v?zt:zb],[X(i+1),Y,v?zt:zb])); s+=line(pt,cols[j%3],2.8);
    if(o.hot===j) r.forEach((v,i)=>{ if(v) s+=line([[X(i),Y,zt],[X(i+1),Y,zt]],"#ff6b57",4.2); });
    if(o.names) s+=word(o.names[j],"F",w*.11,Y,(zb+zt)/2,o.fs||17,"#fff"); });
  if(o.mark!=null) s+=line([[X(o.mark),Y,h*.06],[X(o.mark),Y,h*.94]],"rgba(255,255,255,.5)",1.6);
  return s; };
SIZE.logic1Wave=[440,40,210];

const [BITS,TRUTH,SIMPLIFY,DELAY]=(()=>{
  /* ───── NAND 하나에서 모든 값을 계산해요 (lessons.js와 같은 식) ───── */
  const nand=(a,b)=>a&b?0:1;
  const not=a=>nand(a,a), and=(a,b)=>not(nand(a,b)), or=(a,b)=>nand(not(a),not(b));
  const xor=(a,b)=>{ const n=nand(a,b); return nand(nand(a,n),nand(n,b)); }, nor=(a,b)=>not(or(a,b));
  const COST={NOT:1,AND:2,OR:3,XOR:4};
  // 게이트 하나에 NAND가 몇 층 들어 있는지: 같은 식을 '층 수'로 계산해요
  const dn=(x,y)=>Math.max(x,y)+1, notD=a=>dn(a,a), andD=(a,b)=>notD(dn(a,b)), orD=(a,b)=>dn(notD(a),notD(b)), xorD=(a,b)=>{ const n=dn(a,b); return dn(dn(a,n),dn(n,b)); };
  const DEP={NOT:notD(0),NAND:dn(0,0),AND:andD(0,0),OR:orD(0,0),XOR:xorD(0,0)};

  /* ───── 그리기 (lessons.js의 블록과 같은 모양) ───── */
  const bin=(n,w)=>n.toString(2).padStart(w,"0"), pop=n=>{ let c=0; for(;n;n&=n-1) c++; return c; };
  const sun=on=>on?"sun":"solid";
  const swBox=(id,name,x,y,v,hit)=>({id:"sw_"+id,x:x-28,y:y-28,z:0,w:56,d:56,h:32,face:name,top:String(v),tone:v?"sun":"",hit});
  const gateBox=(id,name,x,y,v,w=90)=>({id:"g_"+id,x:x-w/2,y:y-30,z:0,w,d:60,h:36,face:name,top:v===undefined?"":String(v),tone:v?"acc":""});
  const lamp=(id,name,x,y,v)=>({id:"o_"+id,x:x-31,y:y-31,z:0,w:62,d:62,h:30,...CYL,face:name,fs:name.length>2?17:20,top:String(v),tone:v?"sun":"dark"});
  const path=(on,...p)=>({p:p.map(([x,y])=>[x,y,2]),tone:sun(on)});
  const lit=W=>W.sort((a,b)=>(a.tone==="sun")-(b.tone==="sun"));
  const sws=(label,list)=>`<div class="lb">${label}</div><div class="picks">${list.map(([key,name,v])=>`<button type="button" data-set="${key}" data-val="${v?0:1}" aria-pressed="${!!v}">${name} = ${v?1:0}</button>`).join("")}</div>`;
  // 누를 때마다 값이 바뀌는 단추는 data-act로 만들어요(data-val이 바뀌면 점검 도구가 길을 잃어요)
  const toggles=(label,key,cur,names)=>`<div class="lb">${label}</div><div class="picks">${names.map((t,i)=>`<button type="button" data-act="f_${key}${i}" aria-pressed="${!!(cur>>i&1)}">${t}</button>`).join("")}</div>`;
  const flipAct=(key,n)=>Object.fromEntries(seq(n,i=>["f_"+key+i,S=>{ S[key]^=1<<i; }]));
  function truth(names,outs,fn,cur){ const n=names.length, rows=[];
    for(let k=0;k<1<<n;k++){ const i=names.map((_,j)=>k>>(n-1-j)&1), r=[...i,...[].concat(fn(...i))], me=i.every((x,j)=>x===cur[j]); rows.push(r.map((x,j)=>me?`<b>${j===0?"▸ ":""}${x}</b>`:x)); }
    return table([...names,...outs],rows); }
  const pill=(id,x,y,text,o={})=>({id,x,y,z:0,dy:0,text,tone:"mute",...o});

  /* ───── 세 입력(A B C) 표와 식 ───── */
  const V3=["A","B","C"], abc=S=>S.a<<2|S.b<<1|S.c, row3=k=>[k>>2&1,k>>1&1,k&1];
  const covers=(q,k)=>(k&q.care)===(q.val&q.care);
  const termS=q=>{ const t=[]; for(let j=0;j<3;j++){ const b=4>>j; if(q.care&b) t.push(V3[j]+(q.val&b?"":"′")); } return t.join("·")||"1"; };
  const expr=T=>T.length?T.map(termS).join(" + "):"0";
  const mint=on=>on.map(k=>({care:7,val:k}));
  const ones=mask=>seq(8,k=>k).filter(k=>mask>>k&1);
  // 모든 1(과 상관없는 칸)을 덮는 가장 큰 묶음들
  function primes(on,dc=[]){ const ok=new Set([...on,...dc]), all=[];
    for(let care=0;care<8;care++) for(let val=0;val<8;val++){ if(val&~care) continue; const rows=seq(8,k=>k).filter(k=>covers({care,val},k)); if(rows.every(k=>ok.has(k))) all.push({care,val,rows}); }
    return all.filter(q=>!all.some(o=>o.care!==q.care&&(o.care&q.care)===o.care&&covers(o,q.val))).filter(q=>q.rows.some(k=>on.includes(k))); }
  // 1을 모두 덮는 가장 적은 묶음 (묶음 수, 그다음 글자 수가 적은 것)
  function best(on,dc=[]){ if(!on.length) return []; const P=primes(on,dc); let pick=null;
    for(let m=1;m<1<<P.length;m++){ const s=P.filter((_,i)=>m>>i&1); if(!on.every(k=>s.some(q=>covers(q,k)))) continue; const sc=s.length*100+s.reduce((a,q)=>a+pop(q.care),0); if(!pick||sc<pick.sc) pick={s,sc}; }
    return pick.s; }
  // AND·OR로 지을 때 게이트 수 (NOT 1, AND 2, OR 3 NAND)
  const cost=T=>{ const neg=new Set(); let an=0; T.forEach(q=>{ an+=Math.max(0,pop(q.care)-1); for(let j=0;j<3;j++){ const b=4>>j; if(q.care&b&&!(q.val&b)) neg.add(j); } }); const orN=Math.max(0,T.length-1); return {not:neg.size,and:an,or:orN,n:neg.size+an*COST.AND+orN*COST.OR}; };
  // 같은 식을 NAND만으로 실제로 이어 붙여요. 같은 연결은 한 번만, 두 번 뒤집기는 지워요.
  function nandNet(T){ const g=[], inv={}, seen={}; const N=(a,b)=>{ const key=a<b?a+","+b:b+","+a; if(seen[key]) return seen[key]; g.push([a,b]); const s="g"+(g.length-1); seen[key]=s; if(a===b) inv[s]=a; return s; };
    const NOT=x=>inv[x]??N(x,x), AND=(x,y)=>NOT(N(x,y)), OR=(x,y)=>N(NOT(x),NOT(y));
    const out=T.length?T.map(q=>{ const L=[]; for(let j=0;j<3;j++){ const b=4>>j; if(q.care&b) L.push(q.val&b?V3[j]:NOT(V3[j])); } return L.length?L.reduce(AND):"1"; }).reduce(OR):"0";
    const run=k=>{ const v={A:k>>2&1,B:k>>1&1,C:k&1,"0":0,"1":1}; g.forEach(([a,b],i)=>v["g"+i]=nand(v[a],v[b])); return v[out]; };
    return {n:g.length,run}; }
  // 상자 여러 개로 개수를 쌓아 보여요
  const pile=(id,n,cx,cy,tone,sp=25)=>{ const r=Math.ceil(n/8); return seq(n,i=>({id:id+i,x:cx+((i%8)-3.5)*sp-10,y:cy+(Math.floor(i/8)-(r-1)/2)*sp-10,z:0,w:20,d:20,h:14,tone,delay:i*10})); };

  /* ═════════ 0과 1로 세기 ═════════ */
  const BITS=(()=>{
    const LV=[2,10], GOALS=[5,37,100,200,255];
    // 0~5V 사이를 LV칸으로 나눠 보내고, 잡음이 섞인 값을 가장 가까운 칸으로 읽어요
    const noisy=memo((lv,nz)=>{ const r=rng(17+lv), L=LV[lv], st=5/(L-1), q=[]; let bad=0;
      for(let i=0;i<2000;i++){ const want=Math.floor(r()*L), v=want*st+(r()*2-1)*nz/10, got=Math.max(0,Math.min(L-1,Math.round(v/st))); if(got!==want) bad++; if(i<12) q.push({want,v,got}); }
      return {q,bad:bad/2000}; });
    const sum=v=>{ const p=[128,64,32,16,8,4,2,1].filter(k=>v&k); return p.length?p.join(" + ")+" = ":""; };
    const HEX="0123456789ABCDEF", hx=(v,n=2)=>seq(n,i=>HEX[v>>4*(n-1-i)&15]).join("");
    const chr=v=>v===32?"빈칸":v>32&&v<127?String.fromCharCode(v):"";
    const ITEMS=[["영어 글자 하나",1,"ASCII 글자는 1바이트예요"],["한글 글자 하나",3,"UTF-8로 적으면 3바이트예요"],["한글 문자 100자",300,"100자 × 3바이트"],["노래 3분",44100*2*2*180,"1초에 44,100번 × 2바이트 × 2채널 × 180초"],["사진 한 장",12e6*3,"점 1,200만 개 × 3바이트(빨강·초록·파랑)"]];
    const unit=b=>b>=1e6?num1(b/1e6)+"MB":b>=1e3?num1(b/1e3)+"KB":num(b)+"바이트";
    const row8=(S,y,sp=90)=>seq(8,i=>{ const k=7-i; return swBox("b"+k,String(1<<k),(i-3.5)*sp,y,S.v>>k&1,["v",S.v^(1<<k)]); });
    const bitBtns=S=>toggles("스위치 (자리값)","v",S.v,[1,2,4,8,16,32,64,128]).replace(/<div class="picks">([\s\S]*)<\/div>$/,(m,b)=>`<div class="picks">${b.split("</button>").filter(Boolean).reverse().map(x=>x+"</button>").join("")}</div>`);
    return {id:"bits",title:"0과 1로 세기",sub:"켜짐과 꺼짐 두 가지만으로 숫자, 글자, 색까지 적어요.",legend:"블록이나 오른쪽 단추를 눌러 0과 1을 바꿔 보세요.",key:"비트 바이트 이진수 16진수 ASCII RGB 잡음",
      init:()=>({step:0,lv:0,nz:6,v:0,gi:1,n:3,cnt:0,r:255,g:140,b:0,it:1}),
      changed:(S,k)=>{ if(k==="n") S.cnt%=2**S.n; },
      acts:{...flipAct("v",8),goal:S=>{ S.gi=(S.gi+1)%GOALS.length; }, count:S=>{ S.cnt=(S.cnt+1)%(2**S.n); if(S.cnt===0) return false; }},
      goals:[["두 가지만 쓰는 까닭",0],["자리마다 두 배",1],["비트 수와 가짓수",2],["16진수로 짧게",3],["글자와 색도 숫자",4],["비트에서 메가바이트까지",6]],
      hud:S=>{ const s=S.step; if(s===0){ const a=noisy(S.lv,S.nz); return [["읽는 칸",LV[S.lv]+"가지",0],["잘못 읽음",pct(a.bad),1]]; }
        if(s===1) return [["이진수",bin(S.v,8),0],["십진수",S.v,1],["목표",GOALS[S.gi],0]]; if(s===2) return [["비트",S.n+"개",0],["가짓수",num(2**S.n)+"가지",1]];
        if(s===3) return [["이진수",bin(S.v>>4,4)+" "+bin(S.v&15,4),0],["16진수",hx(S.v),1]]; if(s===4) return [["번호",S.v,0],["글자",chr(S.v)||"–",1]];
        if(s===5) return [["색",`#${hx(S.r)}${hx(S.g)}${hx(S.b)}`,1],["가짓수",num(2**24)+"가지",0]]; const b=ITEMS[S.it][1]; return [["바이트",num(b),0],["비트",num(b*8),0],["크기",unit(b),1]]; },
      steps:[
        {n:"두 가지만",k:"직접 해보기",h:"왜 두 가지만 쓸까요?",legend:SIM,
         b:`<p>전선 속 전기는 늘 조금씩 흔들려요. 이걸 <b>잡음</b>이라고 해요. 높고 낮음 두 가지만 읽으면 꽤 흔들려도 틀리지 않아요.</p>`,
         c:S=>{ const a=noisy(S.lv,S.nz); return ctl(picks("몇 가지로 나눠 읽을까요?","lv",["두 가지 (0과 1)","열 가지 (0~9)"],S.lv)+GAP+range("잡음 크기","nz",S.nz,0,20,1,`±${(S.nz/10).toFixed(1)}V`,"없음","±2V"))+`<p>0~5V로 2,000번 보내서 <b>${pct(a.bad)}</b>를 잘못 읽었어요. ${S.lv?(a.bad?"칸 사이가 좁아서 조금만 흔들려도 옆 칸으로 넘어가요.":"잡음이 작아서 아직은 괜찮아요. 잡음을 키워 보세요."):"칸 사이가 넓어서 웬만한 잡음은 견뎌요."}</p>`; },
         r:`실제 칩도 전압이 어느 선보다 높으면 1, 낮으면 0으로 읽어요. 이 0이나 1 하나를 비트라고 해요.`,
         scene:S=>{ const a=noisy(S.lv,S.nz), B=chart(a.q.map(o=>Math.max(.15,o.v)),{sp:50,w:38,d:50,unit:34,id:"nv",lag:20,tone:i=>a.q[i].got!==a.q[i].want?"bad":S.lv?"violet":"acc"}), bad=a.q.filter(o=>o.got!==o.want).length; return {B,L:[pill("nl",0,95,bad?`보낸 값 12개 중 ${bad}개를 잘못 읽었어요`:"보낸 값 12개를 모두 바르게 읽었어요",{tone:bad?"bad":"ok"})],V:[[0,0,250]]}; }},
        {n:"자리값",k:"직접 해보기",h:"자리마다 값이 두 배예요",
         b:`<p>스위치 8개를 한 줄로 놓았어요. 오른쪽부터 <b>1, 2, 4, 8 … 128</b>자리예요. 켜진 자리의 값을 모두 더하면 숫자가 돼요.</p>`,
         c:S=>{ const g=GOALS[S.gi]; return ctl(bitBtns(S)+GAP+act("goal","다른 목표",1))+`<p>목표는 <b>${g}</b>예요. 지금은 ${sum(S.v)}<b>${S.v}</b>${S.v===g?". 맞았어요!":"."}</p>`; },
         r:`8칸이면 0부터 255까지 적어요. 이 8비트 묶음을 바이트라고 불러요.`,
         scene:S=>{ const g=GOALS[S.gi], s={id:"sum",x:-90,y:80,z:0,w:180,d:90,h:40,face:"십진수",top:String(S.v),ts:34,tone:S.v===g?"acc":"sun"}; return {B:[...row8(S,-70),s],L:[pill("gl",0,-160,`목표 ${g}`,{tone:S.v===g?"ok":"sun"})]}; }},
        {n:"가짓수",k:"직접 해보기",h:"비트가 하나 늘면 두 배",legend:"칸 하나가 0과 1을 늘어놓는 한 가지 방법이에요.",
         b:`<p>비트 1개는 0과 1, 두 가지예요. 2개면 00, 01, 10, 11로 네 가지. 하나 늘 때마다 가짓수가 <b>두 배</b>가 돼요.</p>`,
         c:S=>ctl(range("비트 수","n",S.n,1,16,1,S.n+"개","1개","16개")+GAP+playBtn("count","하나씩 세기",300))+`<p>2를 ${S.n}번 곱해서 <b>${num(2**S.n)}가지</b>예요. ${S.n<=6?"모든 경우를 칸으로 그렸어요.":"그림에는 64칸만 그렸어요."}</p>`,
         r:`32비트면 약 43억 가지예요. 8비트 늘 때마다 256배가 되니, 비트가 조금만 늘어도 가짓수는 아주 빨리 커져요.`,
         scene:S=>{ const n=S.n, c=Math.min(64,2**n), cols=Math.min(8,2**Math.ceil(n/2)), rows=Math.ceil(c/cols), B=seq(n,i=>{ const k=n-1-i, v=S.cnt>>k&1; return {id:"cb"+k,x:(i-(n-1)/2)*36-15,y:-175,z:0,w:30,d:30,h:18,top:String(v),ts:16,tone:v?"sun":""}; });
           seq(c,i=>B.push({id:"gc"+i,x:((i%cols)-(cols-1)/2)*44-18,y:30+(Math.floor(i/cols)-(rows-1)/2)*44-18,z:0,w:36,d:36,h:i===S.cnt?22:8,tone:i===S.cnt?"sun":"",delay:i*6})); return {B,L:[]}; }},
        {n:"16진수",k:"직접 해보기",h:"네 칸씩 묶어 짧게 읽어요",
         b:`<p>0과 1이 길면 읽기 힘들어요. 네 칸을 묶으면 0~15라서 한 글자로 적어요. 10부터는 <b>A~F</b>를 써요. 이게 <b>16진수</b>예요.</p>`,
         c:S=>ctl(range("숫자","v",S.v,0,255,1,S.v,"0","255"))+`<p>${bin(S.v>>4,4)} ${bin(S.v&15,4)} → <b>${hx(S.v)}</b><br>${S.v>>4} × 16 + ${S.v&15} = ${S.v}</p><p>블록을 눌러 한 칸씩 바꿔도 돼요.</p>`,
         r:`웹의 색 #FF8800이나 메모리 주소처럼, 0과 1을 사람이 읽을 때 16진수를 많이 써요.`,
         scene:S=>{ const B=seq(8,i=>{ const k=7-i, x=(i<4?-245:95)+(i%4)*66; return swBox("b"+k,String(1<<(k%4)),x,-40,S.v>>k&1,["v",S.v^(1<<k)]); }); [1,0].forEach((h,j)=>B.push({id:"hx"+h,x:(j?95:-245)+99-60,y:70,z:0,w:120,d:100,h:40,top:HEX[S.v>>4*h&15],ts:46,tone:"acc"})); return {B,L:[pill("hl1",-146,-130,"윗 네 칸"),pill("hl0",194,-130,"아랫 네 칸")]}; }},
        {n:"글자 번호",k:"직접 해보기",h:"글자도 번호로 적어요",
         b:`<p>글자마다 번호를 정한 약속이 <b>ASCII</b>예요. A는 65, a는 97, 숫자 0은 48이에요. 스위치를 눌러 <b>A</b>를 만들어 보세요.</p>`,
         c:S=>{ const t=chr(S.v); return ctl(bitBtns(S))+`<p>${S.v}번은 ${t?`<b>${t}</b>예요.`:S.v<32||S.v===127?"줄바꿈 같은 <b>보이지 않는 글자</b>예요.":"ASCII 밖이에요. ASCII는 0~127만 써요."} ${S.v===65?"찾았어요! 이제 32자리를 켜 보세요.":S.v===97?"대문자와 소문자는 <b>32자리 하나</b>만 달라요.":""}</p>`; },
         r:`한글은 글자가 아주 많아서 더 큰 약속인 유니코드를 써요. ‘가’는 44032번이에요.`,
         scene:S=>{ const t=chr(S.v); return {B:[...row8(S,-90),{id:"chr",x:-80,y:40,z:0,w:160,d:130,h:44,face:String(S.v),top:t||"?",ts:t.length>1?30:60,tone:t?"acc":""}],L:[]}; }},
        {n:"색도 숫자",k:"직접 해보기",h:"빨강, 초록, 파랑을 섞어요",
         b:`<p>점 하나는 빨강, 초록, 파랑 불 셋이에요. 불마다 <b>8비트(0~255)</b>로 밝기를 정해요.</p>`,
         c:S=>ctl(range("빨강","r",S.r,0,255,5,S.r,"0","255")+range("초록","g",S.g,0,255,5,S.g,"0","255")+range("파랑","b",S.b,0,255,5,S.b,"0","255"))+`<p>24비트라서 <b>${num(2**24)}가지</b> 색이에요.</p>`,
         r:`셋 다 255면 흰색, 0이면 검은색이에요.`,
         scene:S=>{ const a=part("logic1Pixel","px",-150,0,{rgb:[S.r,S.g,S.b]}), b=part("logic1Pixel","sp",150,0,{rgb:[S.r,S.g,S.b],sub:1}); return {B:[a,b],L:[under(a,`#${hx(S.r)}${hx(S.g)}${hx(S.b)}`,{tone:"sun"}),under(b,`빨강 ${S.r} · 초록 ${S.g} · 파랑 ${S.b}`)],W:[{p:[[-60,0,20],[60,0,20]],tone:"mute",arrow:1}]}; }},
        {n:"크기 단위",k:"직접 해보기",h:"비트, 바이트, 킬로, 메가",legend:"압축하기 전 크기를 계산했어요.",
         b:`<p>8비트가 1<b>바이트</b>예요. 1,000바이트가 1KB, 1,000KB가 1MB예요. 물건마다 몇 바이트인지 계산해 봐요.</p>`,
         c:S=>{ const [t,b,how]=ITEMS[S.it]; return ctl(picks("무엇을 담을까요?","it",ITEMS.map(x=>x[0]),S.it))+`<p>${how}. 모두 <b>${unit(b)}</b>, 비트로는 ${big(b*8)}개예요.</p>`; },
         r:`사진과 노래는 보통 압축해서 몇 분의 1로 줄여 담아요. 1KB를 1,024바이트로 세기도 해요.`,
         scene:S=>{ const B=chart(ITEMS.map(x=>Math.log10(x[1])+1),{sp:120,w:80,d:80,unit:24,id:"sz",lag:40,tone:i=>i===S.it?"sun":"steel"}); return {B,L:B.map((b,i)=>i===S.it?above(b,unit(ITEMS[i][1]),{tone:"sun"}):under(b,ITEMS[i][0].split(" ")[0],{tone:"mute"}))}; }}
      ]};
  })();

  /* ═════════ 표에서 회로로 ═════════ */
  const SY=[-130,0,130], BX=[-262,-237,-212];
  const inputs=(S,x=-320)=>V3.map((t,j)=>swBox(t,t,x,SY[j],[S.a,S.b,S.c][j],["abc"[j],1-[S.a,S.b,S.c][j]]));
  // 세 입력을 세로 묶음선으로 나눠 주고, 게이트마다 짧은 선을 이어요. st=[{j,y,x}]
  const bus=(S,st)=>{ const v=[S.a,S.b,S.c], W=[]; for(let j=0;j<3;j++){ const ys=[SY[j],...st.filter(s=>s.j===j).map(s=>s.y)]; W.push(path(v[j],[-292,SY[j]],[BX[j],SY[j]])); if(ys.length>1) W.push(path(v[j],[BX[j],Math.min(...ys)],[BX[j],Math.max(...ys)])); } st.forEach(s=>W.push(path(v[s.j],[BX[s.j],s.y],[s.x,s.y]))); return W; };
  const TRUTH=(()=>{
    const GOAL=1<<3|1<<5|1<<7, TT=S=>S.tt||GOAL, MAJ=1<<3|1<<5|1<<6|1<<7;
    const TERMS=[[0,1],[0,2],[1,2],[0,1,2]], tname=t=>t.map(j=>V3[j]).join("·"), tval=(S,t)=>t.map(j=>[S.a,S.b,S.c][j]).reduce(and);
    const vote=(m,k)=>{ const v=row3(k); return TERMS.filter((_,i)=>m>>i&1).map(t=>t.map(j=>v[j]).reduce(and)).reduce(or,0); };
    const TABLES=[["1단계 표",null],["다수결",MAJ],["셋 다 1",1<<7],["홀수 개가 1",1<<1|1<<2|1<<4|1<<7]];
    const GATES=["AND","OR","XOR","NAND"], gf=k=>[and,or,xor,nand][k];
    const minterm=(row,k)=>{ const v=row3(k), r=row3(row); return v.map((x,j)=>r[j]?x:not(x)).reduce(and); };
    // 다수결 회로: 고른 AND를 OR로 모아요. nn이면 모두 NAND
    function vot(S,m,nn){ const B=inputs(S), st=[], W=[], used=[], v=[S.a,S.b,S.c];
      TERMS.forEach((t,i)=>{ const y=-150+i*100, on=m>>i&1, a=tval(S,t), val=nn?not(a):a; if(on){ used.push({y,val}); t.forEach((j,q)=>st.push({j,y:y+(t.length===2?(q?12:-12):(q-1)*16),x:-90})); } B.push({...gateBox("t"+i,nn?"NAND":tname(t),-40,y,on?val:undefined,100),tone:on?(val?"acc":""):"ghost",hit:nn?undefined:["mj",m^(1<<i)]}); });
      const out=used.length?(nn?used.map(u=>u.val).reduce(nand):used.map(u=>u.val).reduce(or)):0, ys=used.map(u=>u.y);
      if(used.length){ const y0=Math.min(...ys,-20), y1=Math.max(...ys,20); B.push({id:"g_or",x:95,y:y0-24,z:0,w:90,d:y1-y0+48,h:36,face:nn?"NAND":"OR",top:String(out),tone:out?"acc":""}); used.forEach(u=>W.push(path(u.val,[10,u.y],[95,u.y]))); W.push(path(out,[185,0],[259,0])); }
      B.push(lamp("out","통과",290,0,out)); return {B,W:lit([...bus(S,st),...W]),L:[],out}; }
    return {id:"truthtable",title:"표에서 회로로",sub:"원하는 동작을 표로 적으면, 그 표대로 회로를 짤 수 있어요.",legend:"굵은 노란 선에 1이 흐르고, 가는 선은 0이에요.",key:"진리표 곱의 합 최소항 다수결 NAND 계단 스위치",
      init:()=>({step:0,tt:0,a:0,b:1,c:1,row:3,mj:0,nn:0,pk:0,sg:0}),
      acts:{...flipAct("tt",8),...flipAct("mj",4),clear:S=>{ S.tt=0; }, load:S=>{ S.tt=GOAL; }},
      goals:[["원하는 동작을 표로",0],["한 줄만 잡는 AND",1],["OR로 모아 회로 완성",2],["다수결 회로 만들기",3],["NAND 두 층으로",4],["게이트 수 세기",5],["두 곳에서 켜는 전등",6]],
      hud:S=>{ const s=S.step, k=abc(S); if(s===0) return [["1인 줄",pop(S.tt)+"개",0],["목표와 다른 줄",pop(S.tt^GOAL)+"개",1]];
        if(s===1) return [["잡은 줄",bin(S.row,3),0],["지금 입력",bin(k,3),0],["출력",minterm(S.row,k),1]];
        if(s===2) return [["AND",pop(TT(S))+"개",0],["표",TT(S)>>k&1,0],["회로",ones(TT(S)).map(r=>minterm(r,k)).reduce(or,0),1]];
        if(s===3){ const bad=seq(8,i=>vote(S.mj,i)!==(MAJ>>i&1)).filter(Boolean).length; return [["틀린 경우",bad+" / 8",1]]; }
        if(s===4) return [["지금 입력",bin(k,3),0],["출력",MAJ>>k&1,1]];
        if(s===5){ const m=TABLES[S.pk][1]??TT(S), T=mint(ones(m)); return [["AND·OR로",cost(T).n+"개",0],["NAND로 바로",nandNet(T).n+"개",1]]; }
        return [["아래층",S.a,0],["위층",S.b,0],["전등",gf(S.sg)(S.a,S.b)?"켜짐":"꺼짐",1]]; },
      steps:[
        {n:"표로 적기",k:"직접 해보기",h:"먼저 원하는 동작을 표로 적어요",
         b:`<p>회로보다 먼저 입력마다 출력을 표로 적어요. 목표: <b>C가 1이고, A나 B 중 하나라도 1</b>일 때만 켜져요.</p>`,
         c:S=>{ const d=pop(S.tt^GOAL); return ctl(`<div class="lb">출력 칸 바꾸기 (A B C)</div><div class="picks">${seq(8,k=>`<button type="button" data-act="f_tt${k}" aria-pressed="${!!(S.tt>>k&1)}">${bin(k,3)}</button>`).join("")}</div>`+GAP+act("clear","모두 0으로",1))+`<p>${d?`목표와 다른 줄이 <b>${d}개</b> 있어요. 그림의 칸을 눌러도 돼요.`:"<b>맞았어요!</b> 1인 줄은 011, 101, 111이에요."}</p>`; },
         r:`회로를 설계할 때도 먼저 원하는 동작을 표나 글로 정해 두고, 다 만든 뒤 그 표와 견줘 봐요.`,
         scene:S=>{ const B=["A","B","C","출력"].map((t,j)=>({id:"th"+j,x:-170+j*90,y:-205,z:0,w:78,d:36,h:8,top:t,ts:18,tone:"dark"})); seq(8,k=>[...row3(k),S.tt>>k&1].forEach((v,j)=>B.push({id:`tr${k}_${j}`,x:-170+j*90,y:-160+k*44,z:0,w:78,d:38,h:j===3&&v?18:8,top:String(v),ts:20,tone:j===3?(v?"sun":""):"",hit:j===3?["tt",S.tt^(1<<k)]:undefined,delay:k*30}))); return {B,L:[]}; }},
        {n:"한 줄 잡기",k:"직접 해보기",h:"딱 한 줄에서만 켜는 AND",
         b:`<p>0이어야 하는 입력은 NOT으로 뒤집어 AND에 넣어요. 그러면 AND는 <b>그 줄에서만</b> 1이 돼요.</p>`,
         c:S=>{ const k=abc(S), o=minterm(S.row,k); return ctl(picks("잡을 줄 (A B C)","row",seq(8,k=>bin(k,3)),S.row)+GAP+sws("입력",[["a","A",S.a],["b","B",S.b],["c","C",S.c]]))+`<p>이 AND는 <b>${termS({care:7,val:S.row})}</b>예요. ${o?"지금 입력이 그 줄이라 켜졌어요.":`입력을 ${bin(S.row,3)}으로 맞춰 보세요.`}</p>`; },
         r:`′는 뒤집었다는 표시예요. A′는 ‘A가 0일 때 1’이라고 읽어요.`,
         scene:S=>{ const r=row3(S.row), v=[S.a,S.b,S.c], k=abc(S), o=minterm(S.row,k), B=inputs(S), W=[];
           v.forEach((x,j)=>{ const y=[-16,0,16][j], q=r[j]?x:not(x); if(!r[j]){ B.push(gateBox("n"+j,"NOT",-150,SY[j],q,70)); W.push(path(x,[-292,SY[j]],[-185,SY[j]])); W.push(path(q,[-115,SY[j]],[-20,SY[j]],[-20,y],[15,y])); } else W.push(path(x,[-292,SY[j]],[-20,SY[j]],[-20,y],[15,y])); });
           B.push(gateBox("and","AND",60,0,o),lamp("out","출력",220,0,o)); W.push(path(o,[105,0],[189,0])); return {B,W:lit(W),L:[pill("rl",60,-110,`${bin(S.row,3)} 줄만 1`,{tone:o?"sun":"mute"})]}; }},
        {n:"OR로 모으기",k:"직접 해보기",h:"1인 줄을 모두 OR로 모아요",
         b:`<p>1단계 표에서 1인 줄마다 AND를 하나씩 두고, 결과를 <b>OR</b>로 모아요. 입력이 어느 한 줄에 맞으면 출력이 1이에요.</p>`,
         c:S=>{ const k=abc(S), m=ones(TT(S)), o=m.map(r=>minterm(r,k)).reduce(or,0); return ctl(sws("입력",[["a","A",S.a],["b","B",S.b],["c","C",S.c]])+(m.length?"":GAP+act("load","목표 표 불러오기")))+`<p>${m.length?`1인 줄 ${m.length}개 → AND ${m.length}개. 입력 ${bin(k,3)}에서 표는 ${TT(S)>>k&1}, 회로도 <b>${o}</b>예요.`:"표에 1이 없어서 출력은 늘 0이에요. 1단계 표를 채우거나 불러와요."}</p>`; },
         r:`이렇게 만든 식을 ‘곱의 합’이라고 해요. 표만 있으면 어떤 동작이든 이 방법으로 회로가 돼요.`,
         scene:S=>{ const m=ones(TT(S)), k=abc(S), n=m.length, sp=n?Math.min(86,360/n):0, dd=Math.min(58,sp-24), B=inputs(S), st=[], W=[], vals=[];
           m.forEach((r,i)=>{ const y=(i-(n-1)/2)*sp, q=minterm(r,k); vals.push(q); B.push({id:"mt"+r,x:-125,y:y-dd/2,z:0,w:130,d:dd,h:30,face:termS({care:7,val:r}),fs:16,top:String(q),ts:16,tone:q?"acc":"",delay:i*40}); [0,1,2].forEach(j=>st.push({j,y:y+(j-1)*dd*.27,x:-125})); W.push(path(q,[5,y],[90,y])); });
           const o=vals.reduce(or,0); if(n){ const y0=-(n-1)/2*sp-dd/2-8, y1=-y0; B.push({id:"g_or",x:90,y:y0,z:0,w:90,d:y1-y0,h:36,face:"OR",top:String(o),tone:o?"acc":""}); W.push(path(o,[180,0],[249,0])); }
           B.push(lamp("out","출력",280,0,o)); return {B,W:lit([...bus(S,st),...W]),L:n?[]:[pill("none",0,0,"1인 줄이 없어요",{tone:"bad"})]}; }},
        {n:"다수결",k:"직접 해보기",h:"셋 중 둘이 찬성하면 통과",
         b:`<p>세 사람이 단추로 투표해요. <b>둘 이상</b> 누르면 통과예요. 어떤 AND를 OR로 모으면 될까요? 골라서 만들어 보세요.</p>`,
         c:S=>{ const bad=seq(8,i=>i).filter(i=>vote(S.mj,i)!==(MAJ>>i&1)); return ctl(toggles("모을 AND","mj",S.mj,TERMS.map(tname))+GAP+sws("투표",[["a","A",S.a],["b","B",S.b],["c","C",S.c]]))+`<p>${bad.length?`8가지 투표 중 <b>${bad.length}가지</b>가 틀려요. 예: ${bin(bad[0],3)}`:`8가지 모두 맞아요! ${S.mj>>3&1?"A·B·C는 없어도 돼요. 다른 셋이 이미 잡아요.":"A·B, A·C, B·C 세 개면 충분해요."}`}</p>`; },
         r:`표대로 하면 AND가 4개지만, 이렇게 짝만 보면 3개로 줄어요. 다음 레슨에서 줄이는 방법을 배워요.`,
         scene:S=>vot(S,S.mj,0)},
        {n:"NAND만으로",k:"직접 해보기",h:"AND와 OR을 NAND로 바꿔요",
         b:`<p>AND 끝의 뒤집기와 OR 앞의 뒤집기는 서로 지워져요. 그래서 AND·OR 두 층은 <b>NAND 두 층</b>과 똑같아요.</p>`,
         c:S=>ctl(picks("다수결 회로를","nn",["AND와 OR로","NAND만으로"],S.nn))+(()=>{ const cur=abc(S), f=[k=>vote(7,k),k=>{ const [a,b,c]=row3(k); return [[a,b],[a,c],[b,c]].map(([x,y])=>nand(x,y)).reduce(nand); }], cell=(g,k)=>`<td>${k===cur?`<b>${g(k)}</b>`:g(k)}</td>`; return `<table class="calc"><tr><th>ABC</th>${seq(8,k=>`<th>${bin(k,3)}</th>`).join("")}</tr><tr><th>AND·OR</th>${seq(8,k=>cell(f[0],k)).join("")}</tr><tr><th>NAND</th>${seq(8,k=>cell(f[1],k)).join("")}</tr></table>`; })()+`<p>여덟 줄 모두 같아요. 그림의 A, B, C를 눌러 보세요.</p>`,
         r:`그래서 NAND 한 가지로 어떤 표든 만들 수 있어요. 가운데 선의 값만 서로 뒤집혀 있어요.`,
         scene:S=>vot(S,7,S.nn)},
        {n:"게이트 세기",k:"직접 해보기",h:"NAND가 몇 개 들까요?",legend:"상자 하나가 NAND 하나예요. 실제로 이어 붙여 센 값이에요.",
         b:`<p>세 입력 AND는 AND 두 개, 곧 <b>NAND 4개</b>예요. 1인 줄이 많을수록 회로가 커져요. 표를 바꿔 가며 세어 봐요.</p>`,
         c:S=>{ const m=TABLES[S.pk][1]??TT(S), T=mint(ones(m)), c=cost(T), net=nandNet(T), ok=seq(8,k=>net.run(k)===(m>>k&1)).every(Boolean); return ctl(picks("어떤 표를 셀까요?","pk",TABLES.map(t=>t[0]),S.pk))+(T.length?table(["부품","NAND"],[[`NOT ${c.not}개`,c.not],[`세 입력 AND ${T.length}개`,c.and*COST.AND],[`OR ${c.or}개`,c.or*COST.OR],["<b>합</b>",`<b>${c.n}</b>`]])+`<p>NAND로 바로 이으면 겹친 뒤집기가 빠져 <b>${net.n}개</b>예요.${ok?" 여덟 줄 모두 표와 같아요.":""}</p>`:`<p>1인 줄이 없어서 게이트가 필요 없어요. 출력을 0에 이으면 돼요.</p>`); },
         scene:S=>{ const m=TABLES[S.pk][1]??TT(S), T=mint(ones(m)), a=cost(T).n, b=nandNet(T).n, A=pile("pa",a,-150,0,"dark"), P=pile("pb",b,150,0,"acc"); return {B:[...A,...P],L:[pill("la",-150,-150,`AND·OR로 ${a}개`),pill("lb",150,-150,`NAND로 바로 ${b}개`,{tone:"sun"})],V:[[-260,-120,0],[260,120,0]]}; }},
        {n:"계단 전등",k:"직접 해보기",h:"두 곳에서 켜고 끄는 전등",
         b:`<p>계단 아래와 위에 스위치가 하나씩 있어요. <b>어느 쪽을 눌러도</b> 전등이 바뀌어야 해요. 어떤 게이트를 넣을까요?</p>`,
         c:S=>{ const f=gf(S.sg); let flip=0; for(let k=0;k<4;k++) for(const t of [2,1]){ const a=k>>1, b=k&1, j=k^t; if(f(a,b)!==f(j>>1,j&1)) flip++; } return ctl(picks("넣을 게이트","sg",GATES,S.sg)+GAP+sws("스위치",[["a","아래층",S.a],["b","위층",S.b]]))+`<p>스위치 하나만 누르는 경우 8가지 중 <b>${flip}가지</b>에서 전등이 바뀌어요. ${flip===8?"어느 쪽을 눌러도 바뀌어요. 정답이에요!":"바뀌지 않는 경우가 있어요. 다른 게이트를 넣어 보세요."}</p>`; },
         r:`실제 계단 전등은 게이트 대신 두 갈래 스위치 두 개를 엇갈려 이어서 같은 규칙을 만들어요.`,
         scene:S=>{ const o=gf(S.sg)(S.a,S.b), B=seq(5,i=>({id:"st"+i,x:-230+i*70,y:80,z:0,w:70,d:110,h:22+i*24,tone:"",delay:i*30})); B.push({id:"land",x:120,y:80,z:0,w:120,d:110,h:142,tone:""},{...swBox("A","아래",-300,135,S.a,["a",1-S.a])},{...swBox("B","위",180,135,S.b,["b",1-S.b]),z:142},gateBox("g",GATES[S.sg],-10,-120,o),lamp("out","전등",200,-120,o));
           return {B,W:lit([path(S.a,[-300,107],[-300,-120],[-55,-120]),{p:[[180,107,144],[180,80,144],[180,80,2],[180,-30,2],[-10,-30,2],[-10,-90,2]],tone:sun(S.b)},path(o,[35,-120],[169,-120])]),L:[]}; }}
      ]};
  })();

  /* ═════════ 회로 줄이기 ═════════ */
  const SIMPLIFY=(()=>{
    const PAIRS=[{a:"A·B + A·B′",b:"A",f:(a,b)=>or(and(a,b),and(a,not(b))),g:a=>a,ca:["AND","AND","NOT","OR"],cb:[],ua:[0,1],ub:[0]},
      {a:"(A+B)·(A+C)",b:"A + B·C",f:(a,b,c)=>and(or(a,b),or(a,c)),g:(a,b,c)=>or(a,and(b,c)),ca:["OR","OR","AND"],cb:["AND","OR"],ua:[0,1,2],ub:[0,1,2]},
      {a:"A·B + C",b:"A·(B+C)",f:(a,b,c)=>or(and(a,b),c),g:(a,b,c)=>and(a,or(b,c)),ca:["AND","OR"],cb:["OR","AND"],ua:[0,1,2],ub:[0,1,2]}];
    const nC=l=>l.reduce((s,k)=>s+COST[k],0);
    const MT=[2,3,6,7], GRAY=[0,1,3,2], cx=c=>-195+c*130, cy=r=>-45+r*130;
    const FNS=[{n:"다수결",on:[3,5,6,7],dc:[]},{n:"C 아니면 A·B",on:[1,3,5,6,7],dc:[]},{n:"고리 모양",on:[0,1,2,5,6,7],dc:[]}], DICE={n:"주사위 4 이상",on:[4,5,6],dc:[0,7]};
    const CMP=[...FNS,DICE];
    // 카르노 지도 칸과 묶음 테두리
    function kmap(S,o){ const B=[], W=[], L=[]; const cov=new Set((o.groups||[]).flatMap(q=>q.rows));
      for(let k=0;k<8;k++){ const c=GRAY.indexOf(k&3), r=k>>2, v=o.on?o.on.includes(k)?"1":o.dc?.includes(k)?"X":"0":"", t=o.tone?o.tone(k):v==="1"?(cov.has(k)?"acc":"sun"):v==="X"?(cov.has(k)?"acc thin":"ghost"):"";
        B.push({id:"km"+k,x:cx(c)-55,y:cy(r)-42,z:0,w:110,d:84,h:o.hi?.(k)?30:v==="1"?24:16,face:bin(k,3),fs:15,top:v,ts:28,tone:t,hit:o.hit?.(k),delay:k*20}); }
      GRAY.forEach((g,c)=>L.push(pill("kc"+c,cx(c),-150,"BC "+bin(g,2))));
      L.push(pill("kr0",-330,cy(0),"A=0"),pill("kr1",-330,cy(1),"A=1"));
      (o.groups||[]).forEach((q,gi)=>{ const cs=[...new Set(q.rows.map(k=>GRAY.indexOf(k&3)))].sort(), rs=[...new Set(q.rows.map(k=>k>>2))].sort(), runs=cs.length===2&&cs[0]===0&&cs[1]===3?[[0,0],[3,3]]:[[cs[0],cs.at(-1)]], e=-4-gi*7, z=30;
        runs.forEach(([c0,c1])=>{ const x0=cx(c0)-55+e, x1=cx(c1)+55-e, y0=cy(rs[0])-50+e, y1=cy(rs.at(-1))+50-e; W.push({p:[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[x0,y0,z]],tone:["sun","acc","bad","solid"][gi%4]}); }); });
      return {B,W,L}; }
    // 작게 만든 회로와 빠르게 만든 회로 (출력 둘: A·B·C·D, A·B·C·E)
    const DES=[{g:[["x1",["A","B"]],["x2",["x1","C"]],["f1",["x2","D"]],["f2",["x2","E"]]]},{g:[["x1",["A","B"]],["y1",["C","D"]],["y2",["C","E"]],["f1",["x1","y1"]],["f2",["x1","y2"]]]}];
    const lev=memo(d=>{ const L={A:0,B:0,C:0,D:0,E:0}; DES[d].g.forEach(([id,i])=>L[id]=andD(L[i[0]],L[i[1]])); Object.keys(L).forEach(k=>L[k]/=DEP.AND); return L; });
    const deep=d=>Math.max(...DES[d].g.map(([id])=>lev(d)[id]));
    const POS={A:-170,B:-85,C:0,D:85,E:170};
    const gpos=(d,id)=>{ const L=lev(d)[id]; const ys={0:{x1:-70,x2:-70,f1:0,f2:115},1:{x1:-115,y1:0,y2:115,f1:-55,f2:60}}[d]; return [-230+L*155,ys[id]]; };
    function race(S){ const d=S.sm, B=[], W=[], val={}; Object.keys(POS).forEach(k=>{ val[k]=1; B.push({...swBox(k,k,-340,POS[k],1),hit:undefined}); });
      DES[d].g.forEach(([id,i])=>{ const [x,y]=gpos(d,id), L=lev(d)[id], on=L<=S.t; val[id]=and(val[i[0]],val[i[1]]); B.push({...gateBox(id,"AND",x,y,on?val[id]:undefined,80),top:on?"1":"",tone:on?"acc":""});
        i.forEach((s,q)=>{ const src=POS[s]!==undefined?[-312,POS[s]]:[gpos(d,s)[0]+40,gpos(d,s)[1]], ok=POS[s]!==undefined||lev(d)[s]<=S.t, mx=x-60-q*14; W.push(path(ok,src,[mx,src[1]],[mx,y+(q?12:-12)],[x-40,y+(q?12:-12)])); }); });
      ["f1","f2"].forEach((f,i)=>{ const [x,y]=gpos(d,f), on=lev(d)[f]<=S.t; B.push(lamp(f,"F"+(i+1),330,y,on?1:0)); W.push(path(on,[x+40,y],[299,y])); });
      return {B,W:lit(W),L:[]}; }
    return {id:"simplify",title:"회로 줄이기",sub:"같은 일을 하는 더 작은 회로를 찾아요.",legend:"굵은 노란 선에 1이 흐르고, 가는 선은 0이에요.",key:"부울 대수 카르노 지도 간소화 don't care 게이트 수",
      init:()=>({step:0,a:1,b:0,c:1,pr:0,p1:0,p2:1,kk:5,fn:0,gp:0,dc:0,pk:0,sm:0,t:0}),
      changed:(S,k)=>{ if(k==="fn") S.gp=0; if(k==="sm") S.t=0; },
      acts:{...flipAct("gp",8),flow:S=>{ if(S.t>=deep(S.sm)) return false; S.t++; if(S.t>=deep(S.sm)) return false; }, reset:S=>{ S.t=0; }},
      goals:[["같은 일을 하는 회로",0],["짝 지어 한 칸 없애기",1],["카르노 지도",2],["묶어서 식 얻기",3],["상관없는 칸",4],["얼마나 줄었나",5],["작게와 빠르게",6]],
      hud:S=>{ const s=S.step; if(s===0){ const p=PAIRS[S.pr], same=seq(8,k=>{ const [a,b,c]=row3(k); return p.f(a,b,c)===p.g(a,b,c); }).filter(Boolean).length; return [["같은 줄",same+" / 8",1],["NAND",`${nC(p.ca)}개 → ${nC(p.cb)}개`,0]]; }
        if(s===1){ const d=MT[S.p1]^MT[S.p2]; return [["다른 칸",pop(d)+"칸",1]]; } if(s===2) return [["고른 칸",bin(S.kk,3),0],["이웃",seq(3,j=>bin(S.kk^(4>>j),3)).join(" "),1]];
        if(s===3){ const F=FNS[S.fn], P=primes(F.on), G=P.filter((_,i)=>S.gp>>i&1), c=F.on.filter(k=>G.some(q=>covers(q,k))).length; return [["덮은 1",c+" / "+F.on.length,1],["묶음",G.length+"개",0]]; }
        if(s===4){ const T=best(DICE.on,S.dc?DICE.dc:[]); return [["식",expr(T),1],["NAND",cost(T).n+"개",0]]; }
        if(s===5){ const F=CMP[S.pk]; return [["표 그대로",cost(mint(F.on)).n+"개",0],["줄인 뒤",cost(best(F.on,F.dc)).n+"개",1]]; }
        return [["AND",DES[S.sm].g.length+"개",0],["가장 긴 길",`AND ${deep(S.sm)}층`,1],["지금",`${S.t}층까지`,0]]; },
      steps:[
        {n:"같은 일",k:"직접 해보기",h:"모양은 달라도 하는 일은 같아요",
         b:`<p>두 회로가 모든 입력에서 같은 값을 내면 <b>같은 회로</b>예요. 표로 견주고, 같다면 작은 쪽을 써요.</p>`,
         c:S=>{ const p=PAIRS[S.pr], cur=abc(S), bad=seq(8,k=>k).filter(k=>p.f(...row3(k))!==p.g(...row3(k))), cell=(k,f)=>{ const v=f(...row3(k)), x=k===cur?`<b>${v}</b>`:v; return `<td${bad.includes(k)&&f===p.g?' style="color:var(--bad)"':""}>${x}</td>`; }, T=`<table class="calc"><tr><th>ABC</th>${seq(8,k=>`<th>${bin(k,3)}</th>`).join("")}</tr><tr><th>①</th>${seq(8,k=>cell(k,p.f)).join("")}</tr><tr><th>②</th>${seq(8,k=>cell(k,p.g)).join("")}</tr></table>`; return ctl(picks("견줄 두 회로","pr",PAIRS.map((q,i)=>["첫째","둘째","셋째"][i]+" 짝"),S.pr)+GAP+sws("입력",[["a","A",S.a],["b","B",S.b],["c","C",S.c]]))+`<p>① ${p.a} &nbsp; ② ${p.b}</p>`+T+`<p>${bad.length?`<b>${bad.length}줄</b>이 달라요. 이 둘은 다른 회로예요.`:`여덟 줄 모두 같아요. NAND ${nC(p.ca)}개를 <b>${nC(p.cb)}개</b>로 줄여요.`}</p>`; },
         scene:S=>{ const p=PAIRS[S.pr], v=[S.a,S.b,S.c], x=p.f(...v), y=p.g(...v), B=[...inputs(S),{id:"ca",x:-110,y:-110,z:0,w:200,d:70,h:36,face:p.a,fs:19,top:String(x),tone:x?"acc":""},{id:"cb",x:-110,y:60,z:0,w:200,d:70,h:36,face:p.b,fs:19,top:String(y),tone:y?"acc":""},lamp("a","①",230,-75,x),lamp("b","②",230,95,y)], st=[...p.ua.map((j,i)=>({j,y:-75+(i-(p.ua.length-1)/2)*18,x:-110})),...p.ub.map((j,i)=>({j,y:95+(i-(p.ub.length-1)/2)*18,x:-110}))];
           return {B,W:lit([...bus(S,st),path(x,[90,-75],[199,-75]),path(y,[90,95],[199,95])]),L:[]}; }},
        {n:"짝 없애기",k:"직접 해보기",h:"한 칸만 다른 두 줄은 합쳐요",
         b:`<p>A·B + A·B′에서 B는 1이든 0이든 상관없어서 <b>A</b>만 남아요. 아래 1인 네 줄에서 두 줄을 골라 합쳐 보세요.</p>`,
         c:S=>{ const a=MT[S.p1], b=MT[S.p2], d=a^b; return ctl(picks("첫째 줄","p1",MT.map(k=>termS({care:7,val:k})),S.p1)+picks("둘째 줄","p2",MT.map(k=>termS({care:7,val:k})),S.p2))+`<p>${!d?"같은 줄을 골랐어요. 다른 줄을 골라 보세요.":pop(d)===1?`${V3[2-Math.log2(d)]}만 달라요. 둘을 합치면 <b>${termS({care:7&~d,val:a})}</b>예요.`:`${pop(d)}칸이 달라서 한 번에 못 합쳐요.`}</p>`; },
         r:`네 줄을 둘씩 합치고, 그 둘을 또 합치면 B 하나만 남아요. 이 표는 사실 ‘B가 1이면 1’이었어요.`,
         scene:S=>{ const a=MT[S.p1], b=MT[S.p2], d=a^b, ok=pop(d)===1, B=MT.map((k,i)=>({id:"mt"+k,x:-310+i*160,y:-150,z:0,w:140,d:70,h:i===S.p1||i===S.p2?34:22,face:termS({care:7,val:k}),fs:16,tone:i===S.p1||i===S.p2?"sun":"",hit:["p2",i]})), R={id:"mg",x:-110,y:60,z:0,w:220,d:90,h:36,face:ok?termS({care:7&~d,val:a}):d?"못 합쳐요":"같은 줄",fs:22,tone:ok?"acc":d?"bad":""};
           return {B:[...B,R],W:[S.p1,S.p2].filter((v,i,s)=>s.indexOf(v)===i).map(i=>({p:[[-240+i*160,-80,2],[-240+i*160,-10,2],[0,-10,2],[0,52,2]],tone:ok?"sun":"bad",arrow:1})),L:[]}; }},
        {n:"카르노 지도",k:"직접 해보기",h:"이웃이 한 칸만 다르게 놓아요",
         b:`<p>표를 지도처럼 펼쳐요. 가로를 00, 01, <b>11</b>, 10 차례로 놓으면 옆 칸끼리 늘 한 글자만 달라요. 이게 <b>카르노 지도</b>예요.</p>`,
         c:S=>ctl(picks("칸 고르기 (A B C)","kk",seq(8,k=>bin(k,3)),S.kk))+`<p>${bin(S.kk,3)}의 이웃은 ${seq(3,j=>`<b>${bin(S.kk^(4>>j),3)}</b>`).join(", ")}이에요. 모두 한 글자만 달라요. ${(S.kk&3)===0||(S.kk&3)===2?"맨 왼쪽과 맨 오른쪽 칸도 이웃이에요.":""}</p>`,
         r:`01 다음에 10을 두면 두 글자가 한꺼번에 바뀌어요. 그래서 11을 먼저 둬요. 이런 차례를 그레이 코드라고 해요.`,
         scene:S=>kmap(S,{tone:k=>k===S.kk?"sun":pop(k^S.kk)===1?"acc":"",hi:k=>k===S.kk,hit:k=>["kk",k]})},
        {n:"묶기",k:"직접 해보기",h:"이웃한 1을 크게 묶어요",
         b:`<p>1끼리 2칸, 4칸씩 묶으면 묶음마다 AND 하나예요. 클수록 글자가 줄어요. 모든 1을 덮도록 묶음을 골라 보세요.</p>`,
         c:S=>{ const F=FNS[S.fn], P=primes(F.on), G=P.filter((_,i)=>S.gp>>i&1), left=F.on.filter(k=>!G.some(q=>covers(q,k))), m=best(F.on).length; return ctl(picks("표","fn",FNS.map(f=>f.n),S.fn)+GAP+toggles("묶음 고르기","gp",S.gp,P.map(termS)))+`<p>${left.length?`아직 1이 <b>${left.length}칸</b> 남았어요.`:`다 덮었어요! F = <b>${expr(G)}</b>${G.length>m?`. 묶음 ${m}개로도 돼요.`:""}`}</p>`; },
         r:`표 그대로라면 1인 줄마다 AND가 하나씩 필요해요. 묶으면 AND 수와 AND마다 들어가는 글자가 함께 줄어요.`,
         scene:S=>{ const F=FNS[S.fn], P=primes(F.on); return kmap(S,{on:F.on,groups:P.filter((_,i)=>S.gp>>i&1)}); }},
        {n:"상관없는 칸",k:"직접 해보기",h:"오지 않는 입력은 마음대로",
         b:`<p>주사위 눈 1~6을 3비트로 보내요. 0과 7은 오지 않으니 <b>상관없는 칸</b>(X)이에요. 눈이 4 이상이면 켜지게 해요.</p>`,
         c:S=>{ const T=best(DICE.on,S.dc?DICE.dc:[]); return ctl(picks("X 칸을","dc",["0으로 보기","마음대로 쓰기"],S.dc))+`<p>F = <b>${expr(T)}</b>, NAND ${cost(T).n}개예요. ${S.dc?"7을 1로 치니 아래 줄 네 칸이 한 묶음이 됐어요.":"X를 0으로 두면 묶음이 둘로 나뉘어요."}</p>`; },
         r:`숫자 0~9만 오는 4비트 회로에서 10~15도 상관없는 칸이에요. 이런 칸을 잘 쓰면 회로가 크게 줄어요.`,
         scene:S=>kmap(S,{on:DICE.on,dc:DICE.dc,groups:best(DICE.on,S.dc?DICE.dc:[])})},
        {n:"전과 뒤",k:"직접 해보기",h:"줄이면 NAND가 얼마나 줄까요?",legend:"상자 하나가 NAND 하나예요.",
         b:`<p>표 그대로 만든 회로와 지도로 줄인 회로의 NAND를 세어 봐요. 둘이 모든 입력에서 같은 값을 내는지도 확인해요.</p>`,
         c:S=>{ const F=CMP[S.pk], A=mint(F.on), T=best(F.on,F.dc), a=cost(A), b=cost(T), net=nandNet(T), ok=F.on.every(k=>net.run(k))&&seq(8,k=>k).filter(k=>!F.on.includes(k)&&!F.dc.includes(k)).every(k=>!net.run(k)); return ctl(picks("표","pk",CMP.map(f=>f.n),S.pk))+table(["","식","NAND"],[["표 그대로",`1인 줄 ${A.length}개`,a.n],["줄인 뒤",expr(T),`<b>${b.n}</b>`]])+`<p>${Math.round((1-b.n/a.n)*100)}% 줄었어요. ${ok?"줄인 회로를 NAND로 이어 돌려 봐도 표와 똑같아요.":""}</p>`; },
         scene:S=>{ const F=CMP[S.pk], a=cost(mint(F.on)).n, b=cost(best(F.on,F.dc)).n; return {B:[...pile("pa",a,-150,0,"dark"),...pile("pb",b,150,0,"acc")],L:[pill("la",-150,-150,`표 그대로 ${a}개`),pill("lb",150,-150,`줄인 뒤 ${b}개`,{tone:"sun"})],V:[[-260,-120,0],[260,120,0]]}; }},
        {n:"작게, 빠르게",k:"직접 해보기",h:"가장 작은 회로가 가장 빠르진 않아요",
         b:`<p>출력 둘은 A·B·C·D와 A·B·C·E예요. 앞부분을 함께 쓰면 작지만 신호가 <b>여러 층</b>을 거쳐요. 흘려 보세요.</p>`,
         c:S=>ctl(picks("어떻게 지을까요?","sm",["작게","빠르게"],S.sm)+GAP+playBtn("flow","신호 흘리기",650)+act("reset","처음부터",1))+`<p>AND ${DES[S.sm].g.length}개, 가장 긴 길은 AND <b>${deep(S.sm)}층</b>(NAND ${deep(S.sm)*DEP.AND}층)이에요. ${S.sm?"하나 더 쓰고 한 층을 줄였어요.":"AND를 아꼈지만 한 층 더 기다려요."}</p>`,
         r:`실제 설계 도구도 ‘가장 작게’와 ‘가장 빠르게’ 사이에서 목표에 맞게 골라요.`,
         scene:race}
      ]};
  })();

  /* ═════════ 신호가 늦게 도착하면 ═════════ */
  const DELAY=(()=>{
    const NS=1, FO=.25, dly=n=>NS+FO*n, buf=n=>{ const k=Math.max(1,Math.round(Math.sqrt(n))); return {k,t:dly(k)+dly(Math.ceil(n/k))}; };
    // 가장 긴 길 찾기 회로: n1=NOT(A), x1=XOR(n1,B), a1=AND(C,D), o1=OR(x1,a1)
    const G2={n1:{k:"NOT",x:-170,y:-150,in:["A"]},x1:{k:"XOR",x:-10,y:-100,in:["n1","B"]},a1:{k:"AND",x:-10,y:110,in:["C","D"]},o1:{k:"OR",x:160,y:0,in:["x1","a1"]}}, IN2={A:-150,B:-50,C:60,D:160};
    const ROUTE={A:["n1","x1","o1"],B:["x1","o1"],C:["a1","o1"],D:["a1","o1"]}, rsum=s=>ROUTE[s].reduce((t,g)=>t+DEP[G2[g].k],0), LONG=Math.max(...Object.keys(ROUTE).map(rsum));
    // 잠깐 튐: Y = A AND (NOT을 n번 거친 A). 1ns마다 한 칸씩 계산해요
    const glitch=memo((n,up)=>{ const T=16, A=seq(T,t=>t<4?1-up:up); let N=A; for(let i=0;i<n;i++){ const p=N; N=seq(T,t=>not(p[Math.max(0,t-1)])); } const d=DEP.AND, Y=seq(T,t=>and(A[Math.max(0,t-d)],N[Math.max(0,t-d)])); return {A,N,Y,w:Y.filter(Boolean).length}; });
    const code=(i,g)=>g?seq(4,j=>xor(i>>j&1,i>>(j+1)&1)).reduce((s,b,j)=>s|b<<j,0):i%16;
    const flips=(c,g)=>seq(c,i=>seq(4,j=>xor(code(i,g)>>j&1,code(i+1,g)>>j&1)).reduce((a,b)=>a+b,0)).reduce((a,b)=>a+b,0);
    const ACT=[.05,.1,.2], HZ=[.5,1,2], watt=S=>1e9*HZ[S.hz]*1e9*ACT[S.act]*1e-15;
    const FAN=[1,4,16], RC=S=>FO*FAN[S.fan]/(S.thick?2:1);
    return {id:"delay",title:"신호가 늦게 도착하면",sub:"게이트는 바로 답하지 않아요. 늦음이 쌓이면 속도와 열이 정해져요.",legend:"지연 시간은 게이트 하나에 1ns처럼 설명용으로 정한 값이에요.",key:"전파 지연 임계 경로 글리치 팬아웃 스위칭 전력 발열",
      init:()=>({step:0,a:0,t:3,pt:1,nn:1,up:1,fo:8,way:0,ord:0,ct:0,act:1,hz:1,fan:1,thick:0,ft:0}),
      enter:S=>{ S.ct=0; S.ft=0; S.t=3; },
      changed:(S,k)=>{ if(k==="ord") S.ct=0; if(k==="fan"||k==="thick") S.ft=0; },
      acts:{run:S=>{ if(S.t>=3){ S.a^=1; S.t=0; return; } S.t++; if(S.t>=3) return false; }, step:S=>{ if(S.t>=3){ S.a^=1; S.t=0; } else S.t++; },
        flip:S=>{ S.up^=1; }, count:S=>{ if(S.ct>=16) S.ct=0; S.ct++; if(S.ct>=16) return false; }, again:S=>{ S.ct=0; },
        fill:S=>{ if(S.ft>=RC(S)*3.5) S.ft=0; S.ft+=RC(S)/6; if(S.ft>=RC(S)*3.5) return false; }},
      goals:[["게이트마다 걸리는 시간",0],["가장 긴 길 찾기",1],["잠깐 튀는 값",2],["여럿을 끌면 느려져요",3],["바뀔 때 드는 전기",4],["열이 나는 까닭",5],["늦어지는 까닭",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["A가 바뀐 뒤",S.t+"ns",1],["출력",S.t>=3?"바뀜":"아직",0]];
        if(s===1) return [["고른 길",rsum("ABCD"[S.pt])+"ns",1],["가장 긴 길",rsum("ABCD"[S.pt])===LONG?LONG+"ns":"?",0]];
        if(s===2) return [["NOT",S.nn+"개",0],["튄 시간",glitch(S.nn,S.up).w+"ns",1]];
        if(s===3) return [["바로 잇기",num1(dly(S.fo))+"ns",S.way?0:1],["나눠 주기",num1(buf(S.fo).t)+"ns",S.way?1:0]];
        if(s===4) return [["센 횟수",S.ct+" / 16",0],["바뀐 횟수",flips(S.ct,S.ord)+"번",1]];
        if(s===5) return [["1초에 바뀌는 횟수",big(1e9*HZ[S.hz]*1e9*ACT[S.act])+"번",0],["열",num(watt(S))+"W",1]];
        const lv=1-Math.exp(-S.ft/RC(S)); return [["차오른 양",Math.round(lv*100)+"%",0],["반까지",num1(RC(S)*Math.LN2)+"ns",1]]; },
      steps:[
        {n:"잠깐 걸려요",k:"직접 해보기",h:"게이트도 답하는 데 시간이 걸려요",
         b:`<p>입력이 바뀌어도 출력은 <b>조금 뒤에</b> 바뀌어요. 여기서는 게이트 하나에 1ns(10억 분의 1초)가 걸린다고 할게요.</p>`,
         c:S=>ctl(playBtn("run","A 바꾸고 지켜보기",700)+act("step","1ns씩 넘기기",1))+`<p>${S.t>=3?`NOT을 세 번 거쳐 출력이 <b>${not(S.a)}</b>로 자리 잡았어요. A를 바꿔 보세요.`:`A가 바뀐 지 <b>${S.t}ns</b>. 신호가 ${S.t}번째 게이트까지 왔어요. 출력은 아직 예전 값이에요.`}</p>`,
         r:`1ns는 설명용 값이에요. 실제 지연은 칩마다 다르고, 요즘 칩의 게이트는 이보다 훨씬 빨라요.`,
         scene:S=>{ const old=1-S.a, val=i=>(i<=S.t?S.a:old)^(i&1), B=[swBox("A","A",-310,0,S.a)], W=[path(S.a,[-282,0],[-195,0])];
           [1,2,3].forEach(i=>{ const x=-160+(i-1)*150, v=val(i); B.push({...gateBox("n"+i,"NOT",x,0,v,70),tone:i===S.t+1&&S.t<3?"sun":v?"acc":""}); if(i<3) W.push(path(v,[x+35,0],[x+115,0])); });
           B.push(lamp("out","출력",290,0,val(3))); W.push(path(val(3),[175,0],[259,0])); return {B,W:lit(W),L:[1,2,3].map(i=>pill("tl"+i,-160+(i-1)*150,85,`${i}ns 뒤`,{tone:i<=S.t?"sun":"mute"}))}; }},
        {n:"가장 긴 길",k:"직접 해보기",h:"가장 늦게 오는 길이 답을 정해요",
         b:`<p>게이트의 지연은 속에 든 <b>NAND 층 수</b>예요(NOT 1, AND·OR 2, XOR 3층). 입력마다 출력까지 가는 길을 더해 보고 가장 긴 길을 찾아요.</p>`,
         c:S=>{ const s="ABCD"[S.pt], t=rsum(s); return ctl(picks("어디서 출발할까요?","pt",["A","B","C","D"].map(x=>x+"에서"),S.pt))+`<p>${ROUTE[s].map(g=>`${G2[g].k} ${DEP[G2[g].k]}`).join(" + ")} = <b>${t}ns</b>. ${t===LONG?"이 길이 가장 길어요. 출력은 이만큼 기다려야 믿을 수 있어요.":"더 긴 길이 있어요. 다른 입력도 짚어 보세요."}</p>`; },
         r:`가장 긴 길을 임계 경로라고 해요. 3장에서 박자 빠르기를 정할 때 이 값을 써요.`,
         scene:S=>{ const s="ABCD"[S.pt], on=new Set([s,...ROUTE[s]]), pos={}, B=[], W=[];
           Object.entries(IN2).forEach(([k,y])=>{ pos[k]=[-292,y]; B.push({...swBox(k,k,-320,y,0,["pt","ABCD".indexOf(k)]),top:"",tone:k===s?"sun":""}); });
           Object.entries(G2).forEach(([id,g])=>{ pos[id]=[g.x+45,g.y]; B.push({...gateBox(id,g.k,g.x,g.y,undefined),top:DEP[g.k]+"ns",ts:18,tone:on.has(id)?"acc":""}); });
           Object.entries(G2).forEach(([id,g])=>g.in.forEach((src,q)=>{ const [sx,sy]=pos[src], y=g.y+(q?15:-15), mx=g.x-75-q*18; W.push(path(on.has(src)&&on.has(id),[sx,sy],[mx,sy],[mx,y],[g.x-45,y])); }));
           B.push(lamp("out","출력",310,0,0)); W.push(path(1,[205,0],[279,0])); return {B,W:lit(W),L:[pill("sum",310,-90,`${rsum(s)}ns`,{tone:rsum(s)===LONG?"sun":"mute"})]}; }},
        {n:"잠깐 튐",k:"직접 해보기",h:"늘 0이어야 하는데 1이 튀어요",legend:"그래프 한 칸이 1ns예요. 1ns마다 계산했어요.",
         b:`<p>A와 ‘뒤집은 A’를 AND하면 늘 0이어야 해요. 그런데 NOT이 늦게 바뀌는 동안 둘 다 1인 순간이 생겨요. 이걸 <b>글리치</b>라고 해요.</p>`,
         c:S=>{ const g=glitch(S.nn,S.up); return ctl(picks("NOT 수","nn",["1개","3개","5개"],[1,3,5].indexOf(S.nn)).replace(/data-val="(\d)"/g,(m,i)=>`data-val="${[1,3,5][i]}"`)+GAP+picks("A를","up",["1에서 0으로","0에서 1로"],S.up))+`<p>${g.w?`출력이 <b>${g.w}ns</b> 동안 1로 튀었어요. NOT이 많을수록 길어져요.`:"A가 내려갈 때는 튀지 않아요. A가 먼저 0이 되니까요."}</p>`; },
         r:`그래서 값이 다 자리 잡은 뒤에 읽어요. 3장에서 배울 박자(클록)가 그 때를 정해 줘요.`,
         scene:S=>{ const g=glitch(S.nn,S.up), y=-185, B=[swBox("A","A",-300,y,g.A.at(-1)),gateBox("nt",`NOT ×${S.nn}`,-130,y,g.N.at(-1),100),gateBox("and","AND",50,y,g.Y.at(-1)),lamp("out","출력",210,y,g.Y.at(-1))], w=part("logic1Wave","wv",-210,110,{rows:[g.A,g.N,g.Y],names:["A","뒤집은 A","출력"],hot:2,mark:4});
           return {B:[...B,w],W:lit([path(g.A.at(-1),[-272,y],[-180,y]),path(g.A.at(-1),[-235,y],[-235,y-55],[-20,y-55],[-20,y-15],[5,y-15]),path(g.N.at(-1),[-80,y],[-40,y],[-40,y+15],[5,y+15]),path(g.Y.at(-1),[95,y],[179,y])]),L:[]}; }},
        {n:"여럿을 끌면",k:"직접 해보기",h:"한 출력에 많이 이으면 느려요",
         b:`<p>출력 하나가 다음 입력을 여러 개 채워야 하면 늦어져요. 게이트 1ns에, 이은 입력 하나마다 <b>0.25ns</b>가 더 든다고 해 볼게요.</p>`,
         c:S=>{ const d=dly(S.fo), b=buf(S.fo); return ctl(range("이을 입력 수","fo",S.fo,1,16,1,S.fo+"개","1개","16개")+picks("잇는 방법","way",["바로 잇기",`중간에 ${b.k}개로 나누기`],S.way))+`<p>바로 이으면 <b>${num1(d)}ns</b>, 나눠 주면 ${num1(dly(b.k))} + ${num1(dly(Math.ceil(S.fo/b.k)))} = <b>${num1(b.t)}ns</b>. ${b.t<d?"많이 이을 때는 나눠 주는 편이 빨라요.":"적게 이을 때는 한 단계 더 거치는 게 손해예요."}</p>`; },
         r:`한 출력이 끄는 입력 수를 팬아웃이라고 해요. 칩을 설계할 때 너무 커지지 않게 중간 게이트를 넣어요.`,
         scene:S=>{ const n=S.fo, b=buf(n), sp=Math.min(44,360/n), ry=i=>(i-(n-1)/2)*sp, B=[gateBox("drv","NAND",-280,0,1)], W=[];
           seq(n,i=>B.push({id:"rc"+i,x:200,y:ry(i)-Math.min(16,sp*.38),z:0,w:66,d:Math.min(32,sp*.76),h:16,tone:"",delay:i*15}));
           if(!S.way){ W.push(path(1,[-235,0],[60,0]),path(1,[60,ry(0)],[60,ry(n-1)])); seq(n,i=>W.push(path(1,[60,ry(i)],[200,ry(i)]))); }
           else{ const per=Math.ceil(n/b.k); W.push(path(1,[-235,0],[-160,0])); const ys=[]; seq(b.k,j=>{ const g=seq(n,i=>i).filter(i=>Math.floor(i/per)===j); if(!g.length) return; const y=(ry(g[0])+ry(g.at(-1)))/2; ys.push(y); B.push(gateBox("bf"+j,"",-60,y,1,70)); W.push(path(1,[-160,y],[-95,y]),path(1,[-25,y],[100,y]),path(1,[100,ry(g[0])],[100,ry(g.at(-1))])); g.forEach(i=>W.push(path(1,[100,ry(i)],[200,ry(i)]))); }); W.push(path(1,[-160,Math.min(...ys,0)],[-160,Math.max(...ys,0)])); }
           return {B,W,L:[pill("fd",-280,-90,`${num1(S.way?b.t:dly(n))}ns`,{tone:"sun"}),pill("fr",233,-195,`입력 ${n}개`)],V:[[230,-200,0],[230,200,0]]}; }},
        {n:"바꿀 때 전기",k:"직접 해보기",h:"0과 1이 바뀔 때 전기를 써요",legend:"바뀐 횟수는 실제로 센 값이에요.",
         b:`<p>선이 0↔1로 바뀔 때마다 전기를 채우고 비워요. <b>덜 바뀌면</b> 덜 써요. 4비트로 16번 세어 봐요.</p>`,
         c:S=>ctl(picks("세는 순서","ord",["0, 1, 2, 3 …","한 칸씩만 바뀌게"],S.ord)+GAP+playBtn("count","16번 세기",380)+act("again","처음부터",1))+`<p>${S.ct}번 세는 동안 선이 <b>${flips(S.ct,S.ord)}번</b> 바뀌었어요. 한 바퀴를 돌면 ${S.ord?`${flips(16,1)}번이에요. 보통 순서(${flips(16,0)}번)의 절반쯤이에요.`:`${flips(16,0)}번이에요. 7에서 8로 갈 때는 네 칸이 한꺼번에 바뀌어요.`}</p>`,
         r:`칩이 쓰는 전기의 큰 몫은 값을 바꿀 때 들어요. 값이 그대로인 선은 그 몫을 거의 쓰지 않아요.`,
         scene:S=>{ const c=code(S.ct,S.ord), p=S.ct?code(S.ct-1,S.ord):c, B=seq(4,i=>{ const j=3-i, v=c>>j&1; return {...lamp("q"+j,String(1<<j),-210+i*140,-70,v),h:(v^(p>>j&1))&&S.ct?46:30}; }), f=flips(S.ct,S.ord), bar=part("bar","tg",0,120,{w:90,d:70,h:4+f*5,m:S.ord?"green":"sun",grow:1});
           return {B:[...B,bar],L:[above(bar,`바뀐 횟수 ${f}번`,{tone:"sun"}),pill("cv",-280,-170,`지금 ${bin(c,4)}`)],V:[[0,120,160]]}; }},
        {n:"열",k:"직접 해보기",h:"쓴 전기는 결국 열이 돼요",legend:"선 10억 개, 한 번 바뀔 때 1fJ은 설명용 어림값이에요.",
         b:`<p>바뀔 때 쓴 전기는 결국 <b>열</b>로 나와요. 선 10억 개가 있고, 한 번 바뀔 때 1fJ(1000조 분의 1J)이 든다고 어림해 봐요.</p>`,
         c:S=>ctl(picks("박자마다 바뀌는 선","act",ACT.map(a=>a*100+"%"),S.act)+picks("1초에 박자","hz",["5억 번","10억 번","20억 번"],S.hz))+`<p>1초에 ${big(1e9*HZ[S.hz]*1e9*ACT[S.act])}번 바뀌어요. × 1fJ = <b>${num(watt(S))}W</b>. ${watt(S)>=150?"손톱만 한 칩에 이만큼 열이 몰리면 식히기가 아주 어려워요.":"작은 판에 모이는 열이라 그냥 두면 금세 뜨거워져요."}</p>`,
         r:`실제 칩은 값이 안 바뀔 때도 조금씩 새는 전기가 있어요. 여기서는 바뀔 때 드는 몫만 셌어요.`,
         scene:S=>{ const w=watt(S), c=part("chip","cpu",-130,0,{w:170,d:170,h:40,m:w>=150?"bad":w>=50?"sun":"green",icon:"bolt"}), b=part("bar","heat",150,0,{w:90,d:80,h:6+w*.8,m:w>=150?"bad":"sun",grow:1}); return {B:[c,b],L:[under(c,"칩"),above(b,`${num(w)}W`,{tone:w>=150?"bad":"sun"})],V:[[150,0,330]]}; }},
        {n:"채우는 시간",k:"직접 해보기",h:"왜 늦을까요? 물통으로 봐요",legend:"시간은 설명용 값으로 계산했어요.",
         b:`<p>다음 입력은 작은 물통 같아요. <b>반쯤 차야</b> 1로 읽어요. 이은 입력이 많으면 통이 커지고, 트랜지스터가 굵으면 물줄기가 세져요.</p>`,
         c:S=>ctl(picks("이은 입력","fan",FAN.map(n=>n+"개"),S.fan)+picks("트랜지스터","thick",["보통","두 배 굵게"],S.thick)+GAP+playBtn("fill","물 채우기",160))+`<p>반까지 <b>${num1(RC(S)*Math.LN2)}ns</b> 걸려요. ${S.thick?"굵으면 빨라지지만 그만큼 자리와 전기를 더 써요.":"통이 클수록 오래 걸려요. 4단계의 늦음이 이것이에요."}</p>`,
         r:`트랜지스터가 전기를 어떻게 흘리고 막는지는 ‘반도체와 전자회로’ 앱에서 자세히 봐요.`,
         scene:S=>{ const lv=1-Math.exp(-S.ft/RC(S)), g=gateBox("drv","NOT",-260,0,1), k=.7+FAN[S.fan]/16*.6, bk=part("bucket","bk",60,0,{w:120*k,d:120*k,h:170,n:Math.round(lv*10),max:10});
           return {B:[g,bk],W:[{p:[[-215,0,2],[60-60*k-8,0,2]],tone:S.ft?"sun":"solid",flow:S.ft&&lv<.95?go2(S.thick?.6:1.2):null}],L:[above(bk,lv>=.5?"1로 읽어요":"아직 0",{tone:lv>=.5?"sun":"mute",dy:-30}),under(bk,`${Math.round(lv*100)}% 찼어요`)]}; }}
      ]};
  })();

  /* ═════════ 기존 레슨에 이어 붙이기 ═════════ */
  { // ───── 스위치와 NAND
    const door=(id,x,y,open)=>({id:"t_"+id,x:x-40,y:y-30,z:0,w:80,d:60,h:open?16:44,top:open?"열림":"닫힘",ts:18,tone:open?"acc":"dark",face:open?"":"문"});
    const power={id:"pw",x:-370,y:-30,z:0,w:72,d:60,h:40,face:"전원",tone:"sun"};
    const guess=S=>`<table class="calc"><tr><th>A</th><th>B</th><th>출력은?</th></tr>${seq(4,i=>`<tr><td>${i>>1}</td><td>${i&1}</td><td><div class="picks">${[0,1].map(v=>`<button type="button" data-set="q${i}" data-val="${v}" aria-pressed="${S["q"+i]===v}">${v}</button>`).join("")}</div></td></tr>`).join("")}</table>`;
    const right=S=>seq(4,i=>S["q"+i]===nor(i>>1,i&1)).filter(Boolean).length, done=S=>seq(4,i=>S["q"+i]>=0).filter(Boolean).length;
    const PIN=["0에 이음","1에 이음","아무 데도 안 이음"], bval=S=>S.pin<2?S.pin:rng(S.rd*7919+3)()<.5?0:1;
    more(KEEP["nand"],{init:{q0:-1,q1:-1,q2:-1,q3:-1,pin:0,rd:0},acts:{read:S=>{ S.rd++; }},goals:[["문을 나란히 놓으면 NOR",0],["칩 하나에 NAND 네 개",1]],steps:[
      {n:"NOR",k:"직접 해보기",h:"두 문을 나란히 세우면요?",
       b:`<p>이번엔 두 문을 <b>나란히</b> 이었어요. 하나만 열려도 전기가 땅으로 빠져요. 표를 채우고 스위치로 확인해요.</p>`,
       c:S=>{ const r=right(S), d=done(S); return ctl(sws("스위치",[["a","A",S.a],["b","B",S.b]]))+guess(S)+`<p>${d<4?`${d}줄을 채웠어요.`:r===4?"모두 맞았어요! 둘 다 0일 때만 1인 <b>NOR</b>예요.":`${4-r}줄이 틀렸어요. 스위치로 확인해 보세요.`}</p>`; },
       hud:S=>[["A",S.a,0],["B",S.b,0],["출력",nor(S.a,S.b),1],["맞힌 줄",right(S)+" / 4",0]],
       scene:S=>{ const o=nor(S.a,S.b), any=S.a|S.b; return {B:[power,{id:"res",x:-240,y:-24,z:0,w:76,d:48,h:30,face:"저항",tone:""},door("A",100,-70,S.a),door("B",100,70,S.b),{id:"gnd",x:230,y:-110,z:0,w:72,d:220,h:20,top:"땅",tone:"dark"},swBox("A","A",100,-185,S.a,["a",1-S.a]),swBox("B","B",100,185,S.b,["b",1-S.b]),lamp("out","출력",-100,-150,o)],
         W:lit([path(1,[-298,0],[-240,0]),path(1,[-164,0],[-100,0]),path(o,[-100,0],[-100,-119]),path(any,[-100,0],[-20,0]),path(S.a,[-20,0],[-20,-70],[60,-70]),path(S.b,[-20,0],[-20,70],[60,70]),path(S.a,[140,-70],[230,-70]),path(S.b,[140,70],[230,70]),path(S.a,[100,-157],[100,-100]),path(S.b,[100,157],[100,100])]),L:[]}; }},
      {n:"칩 하나",k:"직접 해보기",h:"칩 하나에 NAND가 네 개",
       b:`<p>7400 칩 하나에 NAND가 <b>네 개</b> 들어 있어요. 1~3번 다리로 첫 게이트를 써 봐요.</p>`,
       c:S=>{ const b=bval(S), o=nand(S.a,b); return ctl(sws("A (1번 다리)",[["a","A",S.a]])+picks("B (2번 다리)","pin",PIN,S.pin)+(S.pin===2?GAP+act("read","다시 재기"):""))+`<p>${S.pin<2?`출력(3번 다리)은 <b>${o}</b>예요.`:`떠 있는 입력은 <b>0도 1도</b> 돼요. 이번엔 ${b}로 읽혀 출력이 ${o}이에요.`}</p>`; },
       r:`안 쓰는 입력은 저항을 거쳐 0이나 1에 묶어 둬요.`,
       hud:S=>[["칩 속 NAND","4개",0],["다리","14개",0],["B 입력",S.pin<2?String(S.pin):"떠 있음",1]],
       scene:S=>{ const b=bval(S), o=nand(S.a,b), ch=part("logic1Chip","chip",0,-40,{text:"7400  NAND × 4",lit:[1,2,3]}), px=i=>-210+12+(396/7)*(i+.5);
         const B=[ch,swBox("A","A",-300,110,S.a,["a",1-S.a]),{id:"pinB",x:px(1)-28,y:130-28,z:0,w:56,d:56,h:32,face:"B",top:S.pin<2?String(S.pin):String(b),tone:S.pin===2?"ghost":b?"sun":"",hit:["pin",(S.pin+1)%3]},lamp("out","출력",110,130,o)];
         return {B,W:lit([path(S.a,[px(0),15],[px(0),110],[-272,110]),path(b,[px(1),15],[px(1),102]),path(o,[px(2),15],[px(2),130],[79,130])]),L:[pill("vcc",px(0),-150,"14번: 전원"),pill("gnd",px(6),70,"7번: 땅"),...(S.pin===2?[pill("fl",px(1)+5,215,"떠 있음?",{tone:"bad"})]:[])]}; }}
    ]});
  }
  { // ───── 게이트 조립하기
    more(KEEP["gates"],{init:{di:0,dn:0},goals:[["드모르간: 뒤집어 바꾸기",0]],steps:[
      {n:"드모르간",k:"직접 해보기",h:"OR로 AND를 만들 수 있을까요?",
       b:`<p>뒤집기를 켜고 꺼 가며 표가 <b>AND</b>와 같아지는 때를 찾아요.</p>`,
       c:S=>{ const f=(a,b)=>{ const x=S.di?not(a):a, y=S.di?not(b):b, o=or(x,y); return S.dn?not(o):o; }, same=seq(4,i=>f(i>>1,i&1)===and(i>>1,i&1)).filter(Boolean).length; return ctl(picks("입력","di",["그대로","뒤집기"],S.di)+picks("출력","dn",["그대로","뒤집기"],S.dn))+truth(["A","B"],["AND","내 회로"],(a,b)=>[and(a,b),f(a,b)],[S.a,S.b])+`<p>${same===4?"<b>똑같아요!</b> A·B = (A′ + B′)′. <b>드모르간 법칙</b>이에요.":S.di&&!S.dn?"입력만 뒤집으면 <b>NAND</b>예요.":`${same}줄만 같아요.`}</p>`; },
       hud:S=>{ const f=(a,b)=>{ const o=or(S.di?not(a):a,S.di?not(b):b); return S.dn?not(o):o; }; return [["같은 줄",seq(4,i=>f(i>>1,i&1)===and(i>>1,i&1)).filter(Boolean).length+" / 4",1],["출력",f(S.a,S.b),0]]; },
       scene:S=>{ const x=S.di?not(S.a):S.a, y=S.di?not(S.b):S.b, o=or(x,y), out=S.dn?not(o):o, B=[swBox("A","A",-310,-70,S.a,["a",1-S.a]),swBox("B","B",-310,70,S.b,["b",1-S.b]),{...gateBox("ia","NOT",-160,-70,S.di?x:undefined,70),tone:S.di?(x?"acc":""):"ghost",hit:["di",1-S.di]},{...gateBox("ib","NOT",-160,70,S.di?y:undefined,70),tone:S.di?(y?"acc":""):"ghost",hit:["di",1-S.di]},gateBox("or","OR",20,0,o),{...gateBox("io","NOT",170,0,S.dn?out:undefined,70),tone:S.dn?(out?"acc":""):"ghost",hit:["dn",1-S.dn]},lamp("out","출력",310,0,out)];
         return {B,W:lit([path(S.a,[-282,-70],[-195,-70]),path(S.b,[-282,70],[-195,70]),path(x,[-125,-70],[-60,-70],[-60,-15],[-25,-15]),path(y,[-125,70],[-60,70],[-60,15],[-25,15]),path(o,[65,0],[135,0]),path(out,[205,0],[279,0])]),L:[pill("dl",20,150,"점선 상자를 눌러도 돼요")]}; }}
    ]});
  }

  return [BITS,TRUTH,SIMPLIFY,DELAY];
})();
