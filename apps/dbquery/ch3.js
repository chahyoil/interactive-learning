"use strict";
/* ═════════ 3장 인덱스 설계와 정렬 ═════════ */

/* 새 부품 1: 정렬된 목록 판(인덱스, 표, 결과). rows=[[글자, 표시 0~4]] */
ART.dbquery3List=(w,d,h,o)=>{
  const rows=o.rows||[], rh=o.rh||19, fill=["#eef2f7","var(--sun-l)","var(--bad-l)","#a8dcb6","#cbb9ee"];
  let s=cube(0,0,0,w,d,h,MAT[o.m||"white"])+onF(3,h-20,w-6,17,d,"#35445f")+word(o.head||"","F",w/2,d,h-11.500,11.500,"#fff");
  rows.forEach(([t,k],i)=>{ const z=h-22-(i+1)*rh; s+=onF(5,z+1,w-10,rh-2,d,fill[k||0])+word(t,"F",w/2,d,z+rh/2,o.fs||12,"#1c2940"); });
  return s;
};
SIZE.dbquery3List=[150,14,200];
/* 새 부품 2: 표 페이지 바닥 타일. cells=[0 안 읽음,1 읽음,2 헛읽음,3 쓰기] */
ART.dbquery3Pages=(w,d,h,o)=>{
  const c=o.cells||[], cols=o.cols||6, rows=Math.ceil(c.length/cols), cw=w/cols, cd=d/rows, ms=[MAT.white,MAT.sun,MAT.bad,MAT.green];
  return c.map((k,i)=>{ const x=(i%cols)*cw, y=Math.floor(i/cols)*cd; return cube(x+2,y+2,0,cw-4,cd-4,k?h:h*.5,ms[k])+onT(x+cw*.2,y+cd*.3,cw*.55,cd*.08,k?h:h*.5,"rgba(30,45,70,.3)")+onT(x+cw*.2,y+cd*.55,cw*.55,cd*.08,k?h:h*.5,"rgba(30,45,70,.3)"); }).join("");
};
SIZE.dbquery3Pages=[180,140,12];

const [COMPIDX,COVERIDX,PARTFUNC,SORTMEM,TOPN]=(()=>{
  const list=(id,cx,cy,head,rows,o={})=>{ const rh=o.rh||19; return part("dbquery3List",id,cx,cy,{head,rows,h:24+rows.length*rh,...o}); };
  const pages=(id,cx,cy,cells,o={})=>part("dbquery3Pages",id,cx,cy,{cells,...o});
  const bar=(id,cx,cy,v,unit,m,o={})=>part("bar",id,cx,cy,{h:Math.max(4,v*unit),m,grow:1,...o});
  // 화면에서 가로 t, 아래로 dp만큼 떨어진 자리
  const at=(t,dp=0)=>[t+dp,dp-t];
  const cnt=v=>num(v)+"줄";

  /* ───── 복합 인덱스 ───── */
  const comp=(()=>{
    const PB=[["강","서준"],["김","민수"],["김","서연"],["김","지우"],["김","하늘"],["박","민수"],["박","지우"],["이","서연"],["이","지우"],["이","하늘"],["정","민수"],["최","지우"]];
    const Q2=[["성 = 김",r=>r[0]==="김",true],["김 + 지우",r=>r[0]==="김"&&r[1]==="지우",true],["이름 = 지우",r=>r[1]==="지우",false]];
    const Q3=[["성",1],["성, 나이",1],["이름, 나이",0],["나이, 성, 이름",3],["성, 이름",2]];
    const Q3W=["‘성’ 한 열로 좁혀요.","‘성’까지만 좁혀요. 이름이 빠져서 나이는 읽은 뒤 거르기만 해요.","맨 앞 ‘성’이 없어서 좁힐 수 없어요.","WHERE에 적는 순서는 상관없어요. 세 열을 다 써요.","앞에서부터 ‘성, 이름’ 두 열을 써요."];
    const O=[["부산",1],["부산",3],["부산",5],["부산",8],["서울",1],["서울",2],["서울",4],["서울",6],["서울",7],["서울",9],["인천",2],["인천",5]];
    const byPrice=[...O].sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0],"ko"));
    const oText=(r,rev)=>rev?`${r[1]}만 · ${r[0]}`:`${r[0]} · ${r[1]}만`;
    const scan5=S=>{ const lo=S.lo, hi=lo+3, rev=S.ord, src=rev?byPrice:O; const rows=src.map(r=>{ const inP=r[1]>=lo&&r[1]<=hi, hit=inP&&r[0]==="서울", read=rev?inP:hit; return [oText(r,rev),hit?1:read?2:0]; }); return {rows,read:rows.filter(r=>r[1]).length,hit:rows.filter(r=>r[1]===1).length}; };
    const N=1e6, Q7=["회원 = , 상태 =","회원 =","회원 1,000명 + 상태"];
    const read7=(q,o)=>q===0?N/1e5/3:q===1?(o?N:N/1e5):(o?N/100/3:N/100);
    const W8=[["지역",[1,0,0]],["지역·상태",[1,1,0]],["셋 다",[1,1,1]],["지역·날짜",[1,0,1]],["상태·날짜",[0,1,1]]];
    const used8=S=>{ const c=W8[S.w][1], v=[20,5,100]; let read=N, match=N, pre=0, open=true; c.forEach((on,i)=>{ if(on) match/=v[i]; if(on&&open){ read/=v[i]; pre++; } else open=false; }); return {read,match,pre}; };
    return {id:"composite-index",title:"복합 인덱스: 열 순서가 전부예요",sub:"열을 여러 개 묶은 인덱스는 적은 순서대로 정렬돼요.",legend:EX,key:"복합 인덱스 결합 인덱스 가장 왼쪽 접두어 leftmost prefix 열 순서 skip scan",
      init:()=>({step:0,q:0,q3:0,g:-1,min:4,ord:0,lo:2,set:0,q7:0,o7:0,w:1}), enter:S=>{ S.g=-1; }, changed:(S,k)=>{ if(k==="q3") S.g=-1; },
      goals:[["전화번호부 순서 알기",0],["가장 왼쪽 열 규칙",1],["범위 조건의 자리",3],["질문에 맞춰 순서 고르기",5],["읽은 줄 수 계산",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["정렬 순서","성 → 이름",1]];
        if(s===1){ const q=Q2[S.q]; return [["읽은 줄",cnt(q[2]?PB.filter(q[1]).length:PB.length),1],["찾은 줄",cnt(PB.filter(q[1]).length),0]]; }
        if(s===2) return [["인덱스","(성, 이름, 나이)",0],["내 답",S.g<0?"아직":S.g===Q3[S.q3][1]?"맞아요":"다시",1]];
        if(s===3){ const n=O.filter(r=>r[0]==="서울"&&r[1]>=S.min).length; return [["읽은 줄",cnt(n),1],["찾은 줄",cnt(n),0]]; }
        if(s===4){ const a=scan5(S); return [["읽은 줄",cnt(a.read),1],["찾은 줄",cnt(a.hit),0]]; }
        if(s===5) return [["인덱스 수",(S.set===2?2:1)+"개",0],["잘 좁히는 질문",[2,1,3][S.set]+" / 3",1]];
        if(s===6) return [["(회원, 상태)",big(read7(S.q7,0))+"줄",S.o7===0],["(상태, 회원)",big(read7(S.q7,1))+"줄",S.o7===1]];
        const a=used8(S); return [["좁히는 열",a.pre+"개",0],["읽는 줄",big(a.read)+"줄",1],["결과 줄",big(a.match)+"줄",0]]; },
      steps:[
        {n:"전화번호부",k:"개념",h:"성으로 먼저, 이름은 그다음",
         b:`<p>전화번호부는 <b>성</b> 순서로 적고, 성이 같으면 <b>이름</b> 순서로 적어요.</p><p>열을 여러 개 묶은 <b>복합 인덱스</b>도 똑같이 앞 열부터 차례로 정렬해요.</p>`,
         r:`만들 때 <b class="nb">(성, 이름)</b>이라고 적은 순서가 곧 정렬 순서예요.`,
         scene:()=>{ const a=list("pb",0,0,"인덱스 (성, 이름)",PB.map(r=>[r.join(" · "),r[0]==="김"?4:0]),{w:180,rh:18}); return {B:[a],L:[above(a,"같은 성끼리 모여 있어요")]}; }},
        {n:"왼쪽부터",k:"직접 해보기",h:"앞 열이 있어야 바로 찾아요",
         b:`<p>색칠한 줄이 읽는 줄이에요. 조건을 바꿔 보세요.</p>`,
         c:S=>{ const q=Q2[S.q], n=PB.filter(q[1]).length; return ctl(picks("WHERE 조건","q",Q2.map(x=>x[0]),S.q))+`<p>${q[2]?`필요한 <b>${n}줄</b>이 한 덩어리로 붙어 있어 거기만 읽어요.`:`지우는 여기저기 흩어져 있어요. <b>12줄을 다 읽고</b> ${n}줄만 남겨요.`}</p>`; },
         r:`이걸 <b class="nb">가장 왼쪽 열 규칙</b>이라고 해요. 이럴 때 플래너는 보통 표를 통째로 읽기도 해요.`,
         scene:S=>{ const q=Q2[S.q], a=list("pb",0,0,"인덱스 (성, 이름)",PB.map(r=>[r.join(" · "),q[1](r)?1:q[2]?0:2]),{w:180,rh:18}); return {B:[a],L:[above(a,q[2]?"한 덩어리만 읽어요":"처음부터 끝까지",{tone:q[2]?"ok":"bad"})]}; }},
        {n:"판정",k:"직접 해보기",h:"몇 열까지 좁혀 줄까요?",
         b:`<p>인덱스는 <b>(성, 이름, 나이)</b>예요. 조건은 모두 <b>=</b>예요.</p>`,
         c:S=>ctl(picks("WHERE에 적은 열","q3",Q3.map(x=>x[0]),S.q3)+picks("좁히는 데 쓰는 열","g",["0개","1개","2개","3개"],S.g))+`<p>${S.g<0?"먼저 골라 보세요.":(S.g===Q3[S.q3][1]?"<b>맞아요.</b> ":`<b>${Q3[S.q3][1]}개</b>예요. `)+Q3W[S.q3]}</p>`,
         scene:S=>{ const n=S.g<0?-1:Q3[S.q3][1], B=["성","이름","나이"].map((t,i)=>part("drawers","c"+i,-180+i*180,0,{w:104,d:56,h:112-i*16,r:3,c:2,m:n<0?"card":i<n?"sun":"off",open:i<n?0:-1})); return {B,L:B.map((b,i)=>above(b,`${i+1}째: ${["성","이름","나이"][i]}`,{tone:i<n?"sun":"mute"})),W:[{...link(B[0],B[1]),arrow:1},{...link(B[1],B[2]),arrow:1}]}; }},
        {n:"= 다음 범위",k:"직접 해보기",h:"앞은 =, 뒤는 범위",
         b:`<p><b class="nb">(지역, 금액)</b> 인덱스로 <b>지역 = 서울</b>이고 금액이 얼마 이상인 주문을 찾아요.</p>`,
         c:S=>{ const n=O.filter(r=>r[0]==="서울"&&r[1]>=S.min).length; return ctl(range("금액 (이상)","min",S.min,1,9,1,S.min+"만","1만","9만"))+`<p>서울 덩어리 안은 금액 순이에요. 시작점을 찾아 <b>${n}줄</b>만 죽 읽어요. 헛읽는 줄이 없어요.</p>`; },
         r:`=로 덩어리를 고르고, 그 안에서 범위를 읽는 모양이 가장 알뜰해요.`,
         scene:S=>{ const a=list("od",0,0,"(지역, 금액)",O.map(r=>[oText(r),r[0]==="서울"&&r[1]>=S.min?1:0]),{w:180,rh:18}); return {B:[a],L:[above(a,`서울 · ${S.min}만 이상`,{tone:"sun"})]}; }},
        {n:"범위가 앞",k:"직접 해보기",h:"순서를 바꾸면 헛읽어요",
         b:`<p><b class="nb">서울</b>이고 금액이 4만 원 폭 안인 주문이에요. 빨간 줄은 읽고 버린 줄이에요.</p>`,
         c:S=>{ const a=scan5(S); return ctl(picks("인덱스 순서","ord",["(지역, 금액)","(금액, 지역)"],S.ord)+range("금액 범위","lo",S.lo,1,6,1,`${S.lo}~${S.lo+3}만`,"싼 쪽","비싼 쪽"))+`<p>${a.read} 줄을 읽어 ${a.hit}줄을 찾았어요. ${S.ord?"금액이 여러 값이라 그 안의 지역은 흩어져요.":"헛읽은 줄이 없어요."}</p>`; },
         r:`보통 <b class="nb">= 조건 열을 앞에</b>, 범위 조건 열을 뒤에 둬요.`,
         scene:S=>{ const a=scan5(S), b=list("od",0,0,S.ord?"(금액, 지역)":"(지역, 금액)",a.rows,{w:180,rh:18}); return {B:[b],L:[above(b,`버린 줄 ${a.read-a.hit}개`,{tone:a.read>a.hit?"bad":"ok"})]}; }},
        {n:"순서 고르기",k:"직접 해보기",h:"어떤 질문이 오나요?",
         b:`<p>순서마다 도울 수 있는 질문이 달라요. 인덱스를 골라 보세요.</p>`,
         c:S=>{ const t=[["✓ 좁힘","✓ 좁힘","✗"],["✗","△ 금액만","✓ 좁힘"],["✓ 좁힘","✓ 좁힘","✓ 좁힘"]][S.set]; return ctl(picks("만들 인덱스","set",["(지역,금액)","(금액,지역)","둘 다"],S.set))+table(["질문","결과"],["지역 = ?","지역 = ? 금액 > ?","금액 > ?"].map((q,i)=>[q,t[i]])); },
         r:`앞 열을 건너뛰며 찾는 skip scan도 있어요. 지원과 효과는 버전마다 달라요.`,
         scene:S=>{ const ks=S.set===2?[0,1]:[S.set], B=ks.map(k=>list("ix"+k,ks.length>1?(k?120:-120):0,0,k?"(금액, 지역)":"(지역, 금액)",(k?byPrice:O).map(r=>[oText(r,k),r[0]==="서울"?4:0]),{w:150,rh:17})); return {B,L:B.map((b,i)=>above(b,ks[i]?"금액부터 정렬":"지역부터 정렬"))}; }},
        {n:"고유값",k:"직접 해보기",h:"값이 다양한 열이 늘 앞?",legend:"100만 줄, 값이 고르게 퍼졌다고 보고 계산했어요.",
         b:`<p>회원은 10만 가지, 상태는 3가지예요. “다양한 열을 앞에”가 늘 맞을까요?</p>`,
         c:S=>ctl(picks("질문","q7",Q7,S.q7)+picks("인덱스 순서","o7",["(회원, 상태)","(상태, 회원)"],S.o7))+`<p>${["둘 다 =이면 <b>순서가 달라도 읽는 양이 같아요.</b>","회원만 물으면 <b>(회원, 상태)</b>가 훨씬 유리해요.","회원이 범위면 <b>(상태, 회원)</b>이 3분의 1만 읽어요."][S.q7]}</p>`,
         r:`고유값 수만 보지 말고, 실제로 어떤 조건이 =인지부터 살펴요.`,
         scene:S=>{ const v=[read7(S.q7,0),read7(S.q7,1)], B=v.map((n,i)=>bar("r"+i,i?110:-110,0,Math.log10(n+1),32,i===S.o7?"sun":"steel",{w:80,d:70})); return {B,L:B.map((b,i)=>above(b,`${i?"(상태, 회원)":"(회원, 상태)"} ${big(v[i])}줄`,{tone:i===S.o7?"sun":"mute"})),V:[[0,0,220]]}; }},
        {n:"줄 수 계산",k:"직접 해보기",h:"얼마나 읽을지 세어 봐요",legend:"100만 줄, 값이 고르게 퍼졌다고 보고 계산했어요.",
         b:`<p>인덱스 <b class="nb">(지역 20, 상태 5, 날짜 100)</b>. 숫자는 값의 가짓수예요. 조건은 =예요.</p>`,
         c:S=>{ const a=used8(S); return ctl(picks("WHERE에 있는 열","w",W8.map(x=>x[0]),S.w))+`<p>100만${a.pre?" ÷ "+[20,5,100].slice(0,a.pre).join(" ÷ "):""} = <b>${big(a.read)}줄</b>을 읽어요. ${["","","","날짜는 상태가 빠져서 좁히지 못해요.","지역이 없어 좁히지 못해요."][S.w]}</p>`; },
         scene:S=>{ const a=used8(S), v=[N,a.read,a.match], B=v.map((n,i)=>bar("s"+i,-170+i*170,0,Math.log10(n),30,["steel","sun","green"][i],{w:80,d:70})); return {B,L:B.map((b,i)=>above(b,`${["전체","읽기","결과"][i]} ${big(v[i])}`,{tone:i===1?"sun":"mute"})),W:[{...link(B[0],B[1]),arrow:1},{...link(B[1],B[2]),arrow:1}],V:[[0,0,220]]}; }}
      ]};
  })();

  /* ───── 커버링 인덱스 ───── */
  const cover=(()=>{
    const COLS=["회원","날짜","금액","메모"], WID=[8,8,8,100], HP=20000;
    const SETS=[["회원",1],["+날짜",2],["+금액",3],["+메모",4]];
    const KS=[10,100,1000,10000,100000];
    const covered=S=>SETS[S.k0][1]>=3;
    const cost=k=>{ const heap=Math.round(HP*(1-Math.pow(1-1/HP,k))); return {idx:Math.ceil(k/200),heap,no:Math.ceil(k/200)+heap,yes:Math.ceil(k/150)}; };
    const ROWS=10e6, size=S=>ROWS*(12+WID.slice(0,SETS[S.s0][1]).reduce((a,w)=>a+w,0));
    const IDX=[["(회원, 날짜)",["회원","날짜"]],["(상태)",["상태"]],["(회원) + 금액, 상태",["회원","금액","상태"]]], UC=["메모","금액","상태","회원"];
    const RS=[0,.5,1,5,50,95], work=(r,yes)=>{ const reads=r*10, writes=1000-reads; return reads*(yes?1:101)+writes*(yes?3:2); };
    const DATA=[[7,"03-02","5만"],[7,"05-11","2만"],[3,"01-07","9만"],[7,"08-30","7만"]];
    return {id:"covering-index",title:"커버링 인덱스",sub:"질문에 필요한 열이 인덱스에 다 있으면 표에 덜 가요.",legend:EX,key:"커버링 인덱스 INCLUDE 인덱스 온리 쓰기 비용 인덱스 크기 UPDATE",
      init:()=>({step:0,k0:1,k:2,inc:1,s0:1,n:2,u:0,r:3}),
      goals:[["두 번 걸음 알기",0],["필요한 열 담아 보기",1],["키 열과 실은 열",3],["크기와 쓰기 값",4],["만들지 말지 따지기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["다녀오는 곳","인덱스 + 표",1]]; if(s===1) return [["표에 가나",covered(S)?"안 가요":"가요",1]];
        if(s===2){ const a=cost(KS[S.k]); return [["덮지 않음",num(a.no)+"쪽",0],["덮음",num(a.yes)+"쪽",1]]; }
        if(s===3) return [["금액의 자리",S.inc?"INCLUDE":"키 열",1]]; if(s===4) return [["인덱스 크기",bytes(size(S)),1],["줄 수","1,000만",0]];
        if(s===5) return [["INSERT 한 번",(1+S.n)+"곳 쓰기",1]]; if(s===6) return [["고칠 인덱스",IDX.filter(x=>x[1].includes(UC[S.u])).length+"개",1]];
        return [["없을 때",num(work(RS[S.r],0))+"쪽",0],["있을 때",num(work(RS[S.r],1))+"쪽",1]]; },
      steps:[
        {n:"두 번 걸음",k:"개념",h:"목차만 보고는 모자라요",
         b:`<p>보통 인덱스에는 찾는 열과 <b>줄의 위치</b>만 있어요. 다른 열이 필요하면 표의 페이지로 다시 가야 해요.</p><p>필요한 열을 인덱스가 다 덮으면 <b>커버링 인덱스</b>예요.</p>`,
         r:`PostgreSQL은 덮어도 보이는 줄인지 확인하러 표에 갈 때가 있어요.`,
         scene:()=>{ const q=part("laptop","q",-260,0), i=part("drawers","ix",-30,0,{open:5}), t=pages("tb",220,0,seq(20,k=>[3,9,16].includes(k)?1:0),{cols:5}); return {B:[q,i,t],L:[under(q,"질문"),above(i,"인덱스"),above(t,"표 페이지")],W:[{...link(q,i),flow:go2(1.6)},{...link(i,t),flow:go2(1.6,"bad",3)}]}; }},
        {n:"직접 담기",k:"직접 해보기",h:"어떤 열을 담아야 할까요?",
         b:`<p><b class="nb">SELECT 날짜, 금액</b> … <b class="nb">WHERE 회원 = 7</b> 질문이에요. 인덱스에 담을 열을 골라요.</p>`,
         c:S=>ctl(picks("인덱스에 담을 열","k",SETS.map(x=>x[0]),S.k0))+`<p>${["날짜와 금액이 없어 표에 다녀와야 해요.","금액이 없어 표에 다녀와야 해요.","<b>딱 맞게 덮었어요.</b> 표에 안 가요.","표에 안 가요. 다만 ‘메모’는 쓰지도 않으면서 자리만 차지해요."][S.k0]}</p>`,
         scene:S=>{ const use=seq(SETS[S.k0][1],i=>i), a=list("ix",-130,0,"인덱스: "+use.map(i=>COLS[i]).join("·"),DATA.map(r=>[use.map(i=>[r[0],r[1],r[2],"…"][i]).join(" · "),r[0]===7?1:0]),{w:180}), c=covered(S), t=pages("tb",150,0,seq(12,k=>!c&&[2,5,10].includes(k)?1:0),{cols:4,w:150,d:110}); return {B:[a,t],L:[above(a,"인덱스"),above(t,c?"안 가요":"다녀와요",{tone:c?"ok":"bad"})],W:[{...link(a,t),flow:c?null:go2(1.4,"bad")}]}; }},
        {n:"읽는 양",k:"직접 해보기",h:"아끼는 페이지를 세어 봐요",legend:"표 2만 쪽, 인덱스 잎 한 쪽에 200줄(덮는 쪽은 150줄)인 예시예요.",
         b:`<p>표는 100만 줄이에요. 찾는 줄 수를 늘려 보세요. 위쪽 가지 페이지는 셈에서 뺐어요.</p>`,
         c:S=>{ const a=cost(KS[S.k]); return ctl(range("찾는 줄 수","k",S.k,0,4,1,big(KS[S.k])+"줄","10줄","10만 줄"))+table(["","인덱스","표"],[["덮지 않음",num(a.idx),num(a.heap)],["덮음",num(a.yes),"0"]]); },
         r:`덮는 인덱스는 항목이 커서 인덱스 쪽은 조금 더 읽어요.`,
         scene:S=>{ const a=cost(KS[S.k]), B=[bar("no",-120,0,Math.log10(a.no+1),42,"bad",{w:80,d:70}),bar("yes",120,0,Math.log10(a.yes+1),42,"green",{w:80,d:70})]; return {B,L:[above(B[0],`덮지 않음 ${num(a.no)}쪽`,{tone:"bad"}),above(B[1],`덮음 ${num(a.yes)}쪽`,{tone:"ok"})],V:[[0,0,200]]}; }},
        {n:"INCLUDE",k:"직접 해보기",h:"실어만 가는 열도 있어요",
         b:`<p>PostgreSQL은 정렬에 안 쓰고 <b>실어만 가는 열</b>을 <b class="nb">INCLUDE</b>로 적을 수 있어요.</p>`,
         c:S=>ctl(picks("금액을 어디에 둘까요?","inc",["키 열","INCLUDE"],S.inc))+`<p>${S.inc?"같은 회원·날짜 안에서 금액 순서는 정해지지 않아요. 표에 안 가고 금액을 읽을 수는 있어요.":"금액까지 순서대로 정렬돼요. 금액으로 좁히거나 정렬할 때도 쓸 수 있어요."}</p>`,
         r:`고유 인덱스에서 INCLUDE 열은 중복 검사에서 빠져요. MySQL 지원은 버전마다 달라요.`,
         scene:S=>{ const v=S.inc?[[1,"7만"],[1,"2만"],[1,"5만"],[2,"9만"],[2,"3만"]]:[[1,"2만"],[1,"5만"],[1,"7만"],[2,"3만"],[2,"9만"]]; const a=list("ix",0,0,S.inc?"(회원, 날짜) + 금액":"(회원, 날짜, 금액)",v.map(([d,m])=>[`7 · 05-0${d} · ${m}`,S.inc?4:1]),{w:200,rh:24,fs:13}); return {B:[a],L:[above(a,S.inc?"금액은 순서 없이 실려요":"금액까지 순서대로")]}; }},
        {n:"크기",k:"직접 해보기",h:"열을 더하면 커져요",legend:"항목마다 덧붙는 12바이트를 더해 어림했어요. 실제 크기는 달라요.",
         b:`<p>1,000만 줄짜리 표예요. 열 너비는 회원·날짜·금액 8바이트, 메모 100바이트로 잡았어요.</p>`,
         c:S=>ctl(picks("인덱스에 담을 열","s0",SETS.map(x=>x[0]),S.s0))+`<p>약 <b>${bytes(size(S))}</b>예요. ${S.s0===3?"긴 ‘메모’ 하나가 크기를 확 키워요.":"짧은 열만 담으면 부담이 작아요."}</p>`,
         scene:S=>{ const v=size(S), k=v/(ROWS*136), a=part("db","ix",-80,0,{h:30+k*190,n:Math.max(1,Math.round(1+k*5)),m:S.s0===3?"sun":"violet"}), b=part("db","base",130,0,{h:30+(ROWS*20/(ROWS*136))*190,n:1,m:"off"}); return {B:[a,b],L:[above(a,bytes(v),{tone:"sun"}),above(b,"회원만 "+bytes(ROWS*20),{tone:"mute"}),under(a,"지금 고른 것")],V:[[0,0,240]]}; }},
        {n:"INSERT",k:"직접 해보기",h:"인덱스마다 또 써야 해요",
         b:`<p>새 줄을 넣으면 표에 한 번, <b>인덱스마다 한 번씩</b> 더 써요.</p>`,
         c:S=>ctl(range("인덱스 수","n",S.n,0,8,1,S.n+"개","없음","8개"))+`<p>줄 1,000개를 넣으면 적어 넣는 자리가 <b>${num(1000*(1+S.n))}곳</b>이에요.</p>`,
         r:`dbengine 앱에서 본 B+트리처럼, 자리가 차면 페이지를 쪼개는 일도 생겨요.`,
         scene:S=>{ const t=pages("tb",-230,0,[3,0,0,0],{cols:2,w:100,d:90}), B=seq(S.n,i=>part("drawers","i"+i,20+(i%4)*105,(Math.floor(i/4)-(S.n>4?.5:0))*140,{w:74,d:40,h:66,r:3,c:2,m:"sun",open:1})), q=part("pack","new",-370,0,{text:"새 줄",m:"card",w:56}); return {B:[q,t,...B],L:[under(t,"표"),...(S.n?[above(B[0],`인덱스 ${S.n}개`)]:[])],W:[{...link(q,t),flow:go2(1.2)},...(S.n?[{...link(t,B[0]),flow:go2(1.4,"sun",3)}]:[])],V:[[340,-90,0],[340,90,80]]}; }},
        {n:"UPDATE",k:"직접 해보기",h:"어느 열을 바꾸나요?",
         b:`<p>값을 바꾸면 그 열을 담은 인덱스도 고쳐야 해요.</p>`,
         c:S=>ctl(picks("바꾸는 열","u",UC,S.u))+`<p>${["어느 인덱스에도 없어요. 인덱스를 안 고치고 끝날 수 있어요.","금액을 실은 <b>1개</b>에 금액이 들어 있어요.","상태를 담은 <b>2개</b>를 고쳐야 해요.","회원을 담은 <b>2개</b>를 고쳐야 해요."][S.u]}</p>`,
         r:`PostgreSQL은 새 줄 버전을 만들어서, 경우에 따라 다른 인덱스에도 써요.`,
         scene:S=>{ const B=IDX.map(([t,c],i)=>{ const hit=c.includes(UC[S.u]); return part("drawers","i"+i,-190+i*190,0,{w:104,d:50,h:100,r:3,c:2,m:hit?"sun":"card",open:hit?2:-1}); }); return {B,L:B.map((b,i)=>above(b,IDX[i][0],{tone:IDX[i][1].includes(UC[S.u])?"sun":"mute"}))}; }},
        {n:"저울질",k:"직접 해보기",h:"만들까요, 말까요?",legend:"조회는 100줄, 덮으면 1쪽, 아니면 101쪽으로 단순화했어요.",
         b:`<p>작업 1,000번 가운데 조회의 비율을 바꿔 보세요. 커버링 인덱스를 <b>하나 더</b> 만들지 따져요.</p>`,
         c:S=>{ const a=work(RS[S.r],0), b=work(RS[S.r],1); return ctl(range("조회 비율","r",S.r,0,5,1,RS[S.r]+"%","쓰기만","거의 조회"))+`<p>${b<a?`만드는 쪽이 <b>${num(a-b)}쪽</b> 덜 일해요.`:`만들면 <b>${num(b-a)}쪽</b> 더 일해요. 얻는 것보다 잃는 게 커요.`}</p>`; },
         r:`실제로는 메모리 캐시와 디스크 공간도 함께 봐요. 안 쓰는 인덱스는 지워요.`,
         scene:S=>{ const v=[work(RS[S.r],0),work(RS[S.r],1)], mx=work(95,0), B=v.map((n,i)=>bar("w"+i,i?120:-120,0,n/mx,200,i?"sun":"steel",{w:80,d:70})); return {B,L:B.map((b,i)=>above(b,`${i?"있을 때":"없을 때"} ${num(v[i])}쪽`,{tone:i?"sun":"mute"})),V:[[0,0,220]]}; }}
      ]};
  })();

  /* ───── 부분 인덱스와 함수 인덱스 ───── */
  const partial=(()=>{
    const ROWS=10e6, B=20;
    const Q3=[["진행 중 + 회원 7",2,"조건이 인덱스의 조건을 담고 있어요. 회원 7을 바로 찾아요."],["회원 7",0,"끝난 주문도 필요한데 인덱스에는 없어요."],["완료 + 회원 7",0,"완료 주문은 인덱스에 한 줄도 없어요."],["진행 중 전부",1,"회원으로 좁히지는 못해도, 작은 인덱스를 통째로 읽을 수 있어요."]];
    const MAILS=["Bora@a.kr","JUNO@a.kr","Mina@a.kr","bora2@a.kr","haru@a.kr","sol@a.kr"];
    const low=[...MAILS].map(s=>s.toLowerCase()).sort(), raw=[...MAILS].sort();
    const Q5=[["lower(email)",1],["upper(email)",0],["email",0],["lower(trim(email))",0]];
    const NEW=["Yuna@A.KR","DAN@a.kr","rio@a.kr"];
    const SC=[["진행 중 주문 1%만 늘 찾아요",0,"부분 인덱스면 작고 빨라요."],["대소문자 없이 이메일을 찾아요",1,"lower(email)에 함수 인덱스를 걸어요."],["여러 상태를 골고루 회원별로 찾아요",2,"일부만 담을 이유가 없어요."],["안 지워진 줄에서만 이름이 겹치면 안 돼요",0,"조건 붙은 고유 인덱스가 딱이에요."]];
    const reset=S=>{ S.open=[1,3,4,6]; S.all=8; S.nid=9; };
    return {id:"partial-func-index",title:"부분 인덱스와 함수 인덱스",sub:"일부 줄만 담거나, 계산한 값을 담는 인덱스예요.",legend:EX,key:"부분 인덱스 partial index 함수 인덱스 표현식 인덱스 생성 열 generated column lower",
      init:()=>({step:0,rate:2,q:0,ix:0,q5:0,m:0,sc:0,pick:-1,open:[1,3,4,6],all:8,nid:9}), changed:(S,k)=>{ if(k==="sc") S.pick=-1; },
      acts:{done:S=>{ S.open.shift(); }, add:S=>{ if(S.open.length<8){ S.open.push(S.nid++); S.all++; } }, again:reset},
      goals:[["일부만 담는 인덱스",0],["언제 쓸 수 있나 판정",2],["함수 씌운 조건",3],["생성 열 알기",5],["상황에 맞게 고르기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["진행 중","100줄 중 2줄",1]]; if(s===1) return [["전체 인덱스",bytes(ROWS*B),0],["부분 인덱스",bytes(ROWS*B*S.rate/100),1]];
        if(s===2) return [["부분 인덱스",Q3[S.q][1]?"쓸 수 있어요":"못 써요",1]]; if(s===3) return [["읽는 줄",cnt(S.ix===2?1:MAILS.length),1]];
        if(s===4) return [["함수 인덱스",Q5[S.q5][1]?"써요":"못 써요",1]]; if(s===5) return [["채우는 쪽","데이터베이스",1]];
        if(s===6) return [["전체 인덱스",cnt(S.all),0],["부분 인덱스",cnt(S.open.length),1]]; return [["내 답",S.pick<0?"아직":S.pick===SC[S.sc][1]?"맞아요":"다시",1]]; },
      steps:[
        {n:"일부만",k:"개념",h:"자주 찾는 줄만 담아요",
         b:`<p>주문 대부분은 끝났고, 늘 찾는 건 <b>진행 중</b>인 몇 건이에요.</p><p>그 줄만 담은 목차를 <b>부분 인덱스</b>라고 해요. 인덱스에 <b>WHERE</b>를 붙여 만들어요.</p>`,
         r:`PostgreSQL에 있어요. MySQL은 보통 없어요. 버전마다 달라요.`,
         scene:()=>{ const t=pages("tb",-130,0,seq(50,k=>k===17?1:0),{cols:10,w:250,d:130}), i=part("drawers","ix",170,0,{w:80,d:40,h:62,r:2,c:2,m:"sun",open:1}); return {B:[t,i],L:[above(t,"주문 50줄 중 1줄이 진행 중",{tone:"mute"}),above(i,"부분 인덱스",{tone:"sun"})],W:[{...link(t,i),arrow:1}]}; }},
        {n:"크기",k:"직접 해보기",h:"얼마나 작아질까요?",legend:"1,000만 줄, 항목 하나를 20바이트로 잡은 어림이에요.",
         b:`<p>진행 중인 주문의 비율을 바꿔 크기를 비교해요.</p>`,
         c:S=>ctl(range("진행 중 비율","rate",S.rate,1,100,1,S.rate+"%","1%","100%"))+`<p>${S.rate===100?"전부 담으면 전체 인덱스와 같아서 얻는 게 없어요.":S.rate>50?"절반 넘게 담으면 아끼는 게 크지 않아요.":`전체의 <b>${S.rate}%</b> 크기예요. 끝난 주문을 고칠 때 손댈 일도 줄어요.`}</p>`,
         scene:S=>{ const a=bar("full",-110,0,1,180,"steel",{w:90,d:80}), b=bar("part",110,0,S.rate/100,180,"sun",{w:90,d:80}); return {B:[a,b],L:[above(a,"전체 "+bytes(ROWS*B),{tone:"mute"}),above(b,"부분 "+bytes(ROWS*B*S.rate/100),{tone:"sun"})],V:[[0,0,210]]}; }},
        {n:"쓰나요?",k:"직접 해보기",h:"조건이 안에 들어와야 해요",
         b:`<p><b>(회원)</b> 인덱스에 <b class="nb">WHERE 상태 = '진행 중'</b>을 붙였어요.</p>`,
         c:S=>ctl(picks("질문의 조건","q",Q3.map(x=>x[0]),S.q))+`<p><b>${["못 써요.","쓸 수는 있어요.","써요."][Q3[S.q][1]]}</b> ${Q3[S.q][2]}</p>`,
         r:`플래너가 “질문의 줄은 모두 인덱스 안에 있다”고 확신해야 써요.`,
         scene:S=>{ const k=Q3[S.q][1], a=list("tb",-140,0,"표 (회원, 상태)",[["3 · 완료",0],["7 · 완료",[0,2,1,0][S.q]?1:0],["7 · 진행 중",[1,1,0,1][S.q]?1:0],["9 · 완료",0],["9 · 진행 중",S.q===3?1:0]],{w:150,rh:24}), b=list("ix",130,0,"부분 인덱스",[["7 · 진행 중",k?1:0],["9 · 진행 중",S.q===3?1:0]],{w:140,rh:24}); return {B:[a,b],L:[above(a,"노란 줄이 답"),above(b,k?"씀":"못 씀",{tone:k?"ok":"bad"})]}; }},
        {n:"함수 씌움",k:"직접 해보기",h:"lower(email)로 찾으면?",
         b:`<p><b class="nb">lower(email) = 'mina@a.kr'</b> 질문이에요. lower는 소문자로 바꾸는 함수예요.</p>`,
         c:S=>ctl(picks("인덱스","ix",["없음","(email)","lower(email)"],S.ix))+`<p>${["인덱스가 없으니 6줄을 다 바꿔 보며 비교해요.","원래 글자 순으로 정렬돼 있어, 바꾼 값의 자리는 알 수 없어요. 보통 <b>못 써요</b>.","소문자로 바꾼 값이 정렬돼 있어 <b>바로 찾아요</b>."][S.ix]}</p>`,
         r:`이게 <b class="nb">함수 인덱스</b>예요. 글자 비교 규칙이 대소문자를 안 가리면 lower가 필요 없어요.`,
         scene:S=>{ const rows=S.ix===2?low:S.ix?raw:MAILS, a=list("ix",0,0,["표","(email)","lower(email)"][S.ix],rows.map(s=>[s,s.toLowerCase()==="mina@a.kr"?1:S.ix===2?0:2]),{w:180,rh:24,fs:13}); return {B:[a],L:[above(a,S.ix===2?"한 줄만 읽어요":"6줄을 다 봐요",{tone:S.ix===2?"ok":"bad"})]}; }},
        {n:"똑같이",k:"직접 해보기",h:"식이 같아야 알아봐요",
         b:`<p>인덱스는 <b>lower(email)</b>에 만들었어요. 질문의 왼쪽을 바꿔 보세요.</p>`,
         c:S=>ctl(picks("질문의 식","q5",Q5.map(x=>x[0]),S.q5))+`<p>${["인덱스를 만든 식과 같아요. <b>써요.</b>","upper는 다른 값을 만들어요. 이 인덱스로는 못 찾아요.","원래 글자를 묻는데 인덱스에는 소문자만 있어요.","trim이 더 붙어서 다른 식이에요."][S.q5]}</p>`,
         r:`데이터베이스는 수학처럼 식을 알아서 바꿔 주지 않을 때가 많아요. 만든 식 그대로 물어요.`,
         scene:S=>{ const ok=Q5[S.q5][1], q=part("doc","q",-200,0,{w:70,d:24,h:90,m:"white"}), i=part("drawers","ix",150,0,{m:ok?"sun":"off",open:ok?6:-1}); return {B:[q,i],L:[above(q,Q5[S.q5][0],{tone:ok?"sun":"bad"}),above(i,"lower(email)"),under(q,"질문")],W:[{...link(q,i),tone:ok?"sun":"bad",flow:ok?go2(1.2):null}]}; }},
        {n:"생성 열",k:"직접 해보기",h:"계산한 값을 열로 둘 수도",
         b:`<p>다른 열로 저절로 계산되는 열을 <b>생성 열</b>이라고 해요. 여기에 보통 인덱스를 걸어요.</p>`,
         c:S=>ctl(picks("새 이메일 넣기","m",NEW,S.m))+`<p><b>email_low</b>에는 <b>${NEW[S.m].toLowerCase()}</b>가 저절로 들어가요. 질문은 email_low를 물어요.</p>`,
         r:`MySQL은 생성 열을 쓰거나 식에 바로 인덱스를 걸어요. 지원은 버전마다 달라요.`,
         scene:S=>{ const a=list("src",-170,0,"email",[[NEW[S.m],4]],{w:140,rh:30,fs:13}), b=list("gen",20,0,"email_low",[[NEW[S.m].toLowerCase(),1]],{w:140,rh:30,fs:13}), i=part("drawers","ix",210,0,{w:100,h:96,open:3}); return {B:[a,b,i],L:[above(a,"내가 넣음"),above(b,"자동 계산",{tone:"sun"}),above(i,"인덱스")],W:[{...link(a,b),flow:go2(1.2)},{...link(b,i),flow:go2(1.2)}]}; }},
        {n:"드나들기",k:"직접 해보기",h:"상태가 바뀌면 빠져요",
         b:`<p>주문이 끝나면 부분 인덱스에서 <b>빠지고</b>, 새 주문은 들어와요.</p>`,
         c:S=>ctl(act("done","가장 오래된 주문 끝내기")+act("add","새 주문 받기",1)+act("again","처음부터",1))+`<p>전체 ${S.all}줄 중 부분 인덱스에는 <b>${S.open.length}줄</b>만 있어요.</p>`,
         r:`끝난 주문이 아무리 쌓여도 부분 인덱스는 거의 그대로예요.`,
         scene:S=>{ const a=list("ix",130,0,"부분 인덱스",S.open.length?S.open.map(n=>[`주문 ${n}`,1]):[["비었어요",0]],{w:140,rh:20}), h=part("db","all",-130,0,{h:30+S.all*8,n:3}); return {B:[h,a],L:[under(h,`표 ${S.all}줄`),above(a,`${S.open.length}줄`,{tone:"sun"})],W:[{...link(h,a),flow:go2(1.6)}],V:[[0,0,230]]}; }},
        {n:"고르기",k:"직접 해보기",h:"어떤 인덱스가 맞을까요?",
         b:`<p>상황을 고르고, 어울리는 인덱스를 맞혀 보세요.</p>`,
         c:S=>ctl(picks("상황","sc",["1번","2번","3번","4번"],S.sc)+`<p class="sentence" style="margin:8px 0">${SC[S.sc][0]}</p>`+picks("알맞은 것","pick",["부분","함수","일반"],S.pick))+`<p>${S.pick<0?"골라 보세요.":S.pick===SC[S.sc][1]?"<b>맞아요.</b> "+SC[S.sc][2]:"다시 생각해 봐요. 담을 줄과 담을 값을 따져요."}</p>`,
         scene:S=>{ const ok=S.pick===SC[S.sc][1], B=["부분","함수","일반"].map((t,i)=>part("drawers","k"+i,-190+i*190,0,{w:100,d:50,h:[60,90,120][i],r:i+2,c:2,m:S.pick===i?(ok?"sun":"off"):"card",open:S.pick===i&&ok?1:-1})); return {B,L:B.map((b,i)=>above(b,["부분","함수","일반"][i]+" 인덱스",{tone:S.pick===i?(ok?"sun":"bad"):"mute"}))}; }}
      ]};
  })();

  /* ───── 정렬과 메모리 ───── */
  const sort=(()=>{
    const V=[5,2,7,1,8,3,6,4];
    const passes=(()=>{ const out=[{a:V,c:0}]; let a=V, c=0; for(let w=1;w<V.length;w*=2){ const n=[]; for(let i=0;i<a.length;i+=w*2){ const l=a.slice(i,i+w), r=a.slice(i+w,i+w*2); let x=0,y=0; while(x<l.length&&y<r.length){ c++; n.push(l[x]<=r[y]?l[x++]:r[y++]); } n.push(...l.slice(x),...r.slice(y)); } a=n; out.push({a,c}); } return out; })();
    const RW=[1000,1e4,1e5,1e6], MEM=[4,16,64,256];
    const BM=[3,4,6,8,24], D=24;
    const ext=m=>{ if(m>=D) return {runs:[],stages:[[D]],passes:0,io:0}; let r=seq(Math.ceil(D/m),i=>Math.min(m,D-i*m)); const stages=[r]; while(r.length>1){ const n=[]; for(let i=0;i<r.length;i+=m-1) n.push(r.slice(i,i+m-1).reduce((a,b)=>a+b)); r=n; stages.push(r); } const p=stages.length-1; return {stages,passes:p,io:2*D*p}; };
    const OQ=[["회원=7, 날짜순",1,"회원 7 덩어리 안이 이미 날짜순이에요."],["날짜순 (전체)",0,"회원별로 나뉘어 있어 전체 날짜순은 아니에요."],["회원순, 날짜순",1,"인덱스 순서 그대로예요."],["회원=7, 날짜 거꾸로",1,"인덱스는 뒤에서부터도 읽을 수 있어요."],["회원↑ 날짜↓",0,"방향이 섞이면 이 인덱스로는 순서가 안 맞아요."]];
    const IX=[["1 · 03-01",1,1],["1 · 05-09",1,5],["7 · 02-11",7,2],["7 · 04-20",7,4],["9 · 01-30",9,0],["9 · 06-02",9,6]];
    const G=["빵","차","빵","꿀","차","빵","차","빵","꿀","빵","차","빵"];
    const counts=Object.entries(G.reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{}));
    const COL=[["SELECT *",1024],["필요한 3열",24]];
    return {id:"sort-memory",title:"정렬과 메모리",sub:"순서대로 달라는 질문은 누군가 줄을 세워야 해요.",legend:EX,key:"ORDER BY 정렬 work_mem sort buffer 외부 정렬 디스크 임시 파일 GROUP BY 해시",
      init:()=>({step:0,pass:0,rw:2,mem:1,bm:1,t:0,q:0,gm:0,gk:1,pm:1,per:0,users:100,col:0}), enter:S=>{ S.t=0; S.pass=0; }, changed:(S,k)=>{ if(k==="bm") S.t=0; },
      acts:{run:S=>{ const n=ext(BM[S.bm]).stages.length; if(S.t>=n) S.t=0; S.t++; return S.t<n; }},
      goals:[["정렬은 일이에요",0],["메모리와 디스크",2],["인덱스로 정렬 없애기",3],["묶기의 두 방법",4],["메모리를 곱해 보기",5]],
      hud:S=>{ const s=S.step; if(s===0) return [["비교한 횟수",passes[S.pass].c+"번",1]];
        if(s===1){ const d=RW[S.rw]*200; return [["정렬할 양",bytes(d),0],["메모리",MEM[S.mem]+"MB",0],["곳",d<=MEM[S.mem]*1e6?"메모리":"디스크",1]]; }
        if(s===2){ const a=ext(BM[S.bm]); return [["합치기",a.passes+"번",0],["임시 파일 읽고 쓰기",a.io+"칸",1]]; }
        if(s===3) return [["따로 정렬",OQ[S.q][1]?"필요 없어요":"해야 해요",1]];
        if(s===4) return [["메모리에 든 것",S.gm?S.gk+"묶음 표":"12줄 전부",1]];
        if(s===5){ const t=MEM[S.pm]*[1,2,4][S.per]*S.users/1000; return [["최대 사용",num1(t)+"GB",1],["서버 메모리","16GB",0]]; }
        if(s===6){ const d=1e6*COL[S.col][1]; return [["정렬할 양",bytes(d),1],["메모리","64MB",0]]; }
        return [["먼저 볼 것","정렬을 없애기",1]]; },
      steps:[
        {n:"줄 세우기",k:"직접 해보기",h:"ORDER BY는 정렬이에요",legend:"여덟 개를 병합 정렬로 실제로 세었어요.",
         b:`<p>섞인 카드는 비교해야 순서가 잡혀요. 둘씩, 넷씩 <b>합쳐 가며</b> 정렬해 봐요.</p>`,
         c:S=>ctl(picks("합치기 단계","pass",["처음","2개씩","4개씩","8개"],S.pass))+`<p>지금까지 <b>${passes[S.pass].c}번</b> 비교했어요. 줄이 100만 개면 약 2,000만 번이에요.</p>`,
         r:`비교 횟수는 대략 줄 수 × log₂(줄 수)예요. 줄이 10배면 10배보다 조금 더 늘어요.`,
         scene:S=>{ const a=passes[S.pass].a, g=1<<S.pass, B=a.map((v,i)=>part("bar","v"+v,-210+i*54+Math.floor(i/g)*16,0,{w:40,d:50,h:v*20,m:Math.floor(i/g)%2?"sun":"acc"})); return {B,L:B.map((b,i)=>({id:"t"+a[i],x:b.x+20,y:b.y+25,z:b.h,dy:-20,text:String(a[i])})),V:[[0,0,200]]}; }},
        {n:"메모리 안",k:"직접 해보기",h:"책상에 다 펼 수 있나요?",legend:"한 줄 200바이트로 어림했어요. 메모리에 담으면 실제로는 더 커질 수 있어요.",
         b:`<p>정렬에 쓰라고 정해 둔 메모리가 책상이에요. 다 올라가면 <b>메모리 안에서</b> 끝나 빨라요.</p>`,
         c:S=>ctl(range("줄 수","rw",S.rw,0,3,1,big(RW[S.rw])+"줄","1천","100만")+picks("정렬 메모리","mem",MEM.map(m=>m+"MB"),S.mem))+`<p>${RW[S.rw]*200<=MEM[S.mem]*1e6?"<b>다 들어가요.</b> 임시 파일이 필요 없어요.":"<b>넘쳐요.</b> 디스크에 나눠 적어야 해요."}</p>`,
         r:`PostgreSQL의 work_mem, MySQL의 sort buffer 같은 설정이에요. 이름은 설명용이에요.`,
         scene:S=>{ const d=RW[S.rw]*200/1e6, m=MEM[S.mem], over=d>m, a=bar("data",-110,0,Math.log10(d*10),48,over?"bad":"green",{w:80,d:70}), b=bar("mem",110,0,Math.log10(m*10),48,"steel",{w:110,d:90}); return {B:[a,b],L:[above(a,"데이터 "+bytes(d*1e6),{tone:over?"bad":"ok"}),above(b,`메모리 ${m}MB`,{tone:"mute"})],V:[[0,0,200]]}; }},
        {n:"나눠 정렬",k:"직접 해보기",h:"넘치면 조각내서 합쳐요",legend:"데이터 24칸, 합칠 때 메모리 한 칸은 결과용이에요. 처음 표를 읽는 양은 뺐어요.",
         b:`<p>메모리만큼 정렬해 <b>파일로 적고</b>, 그 파일들을 합쳐요. 이걸 <b>외부 정렬</b>이라 해요.</p>`,
         c:S=>{ const a=ext(BM[S.bm]), t=Math.min(S.t,a.stages.length); return ctl(picks("메모리 (칸)","bm",BM.map(String),S.bm)+playBtn("run","한 단계씩 보기",1100))+`<p>${!a.passes?"24칸이 다 들어가서 파일을 안 만들어요.":!t?"눌러서 조각이 합쳐지는 걸 보세요.":t===1?`정렬한 조각 파일 <b>${a.stages[0].length}개</b>를 적었어요.`:`${t-1}번 합쳐 ${a.stages[t-1].length}개가 됐어요.`}</p>`; },
         r:`메모리가 작을수록 조각이 많아지고, 합치기가 여러 번이 되기도 해요.`,
         scene:S=>{ const a=ext(BM[S.bm]), t=Math.min(S.t,a.stages.length), cur=t?a.stages[t-1]:[D], B=[]; const L=[]; const n=cur.length; cur.forEach((v,i)=>{ const b=part("bar","f"+i,(i-(n-1)/2)*(n>5?62:90),0,{w:n>5?44:60,d:56,h:v*9,m:!t?"steel":t===a.stages.length?"green":"sun"}); B.push(b); L.push(above(b,v+"칸",{tone:"mute"})); }); L.push({id:"cap",x:0,y:0,z:0,dy:96,text:!t?"정렬 전 24칸":!a.passes?"메모리에서 끝":t===a.stages.length?"정렬 끝":`조각 파일 ${n}개`}); return {B,L,V:[[-260,0,0],[260,0,0],[0,0,240]]}; }},
        {n:"공짜 정렬",k:"직접 해보기",h:"인덱스 순서가 곧 정렬",
         b:`<p>인덱스 <b class="nb">(회원, 날짜)</b>는 이미 줄을 서 있어요. 순서가 같으면 정렬을 건너뛰어요.</p>`,
         c:S=>ctl(picks("ORDER BY","q",OQ.map(x=>x[0]),S.q))+`<p><b>${OQ[S.q][1]?"공짜예요.":"정렬해야 해요."}</b> ${OQ[S.q][2]}</p>`,
         r:`방향을 섞은 인덱스를 따로 만들 수 있는 제품도 있어요. 버전마다 달라요.`,
         scene:S=>{ const q=S.q, only=q===0||q===3; let out=IX.filter(r=>!only||r[1]===7); if(q===1) out=[...IX].sort((a,b)=>a[2]-b[2]); if(q===3) out=[...out].reverse(); if(q===4) out=[...IX].sort((a,b)=>a[1]-b[1]||b[2]-a[2]); const ok=OQ[q][1], a=list("ix",-120,0,"인덱스 (회원, 날짜)",IX.map(r=>[r[0],!only||r[1]===7?1:0]),{w:150,rh:24}), b=list("out",120,0,"원하는 결과",out.map(r=>[r[0],ok?3:4]),{w:150,rh:24}); return {B:[a,b],L:[above(a,"인덱스"),above(b,ok?"그대로 읽기":"다시 정렬",{tone:ok?"ok":"bad"})],W:[{...link(a,b),arrow:1}]}; }},
        {n:"GROUP BY",k:"직접 해보기",h:"묶기는 정렬이나 해시로",
         b:`<p>같은 값끼리 세려면 <b>정렬</b>해 붙여 놓거나, <b>해시 표</b> 칸에 모아요.</p>`,
         c:S=>ctl(picks("방법","gm",["정렬","해시"],S.gm)+picks("읽은 줄","gk",["4줄","8줄","12줄"],S.gk))+`<p>${S.gm?"칸에는 값마다 한 줄만 남아 있어요. 묶음이 적으면 메모리를 덜 써요.":"같은 값이 붙어 있어 차례로 세면 돼요. 결과도 순서대로 나와요."}</p>`,
         r:`묶음이 아주 많으면 해시 표도 넘칠 수 있어요. 인덱스 순서면 정렬도 해시도 안 필요해요.`,         scene:S=>{ const n=[4,8,12][S.gk], g=G.slice(0,n), src=S.gm?g:[...g].sort((a,b)=>a.localeCompare(b,"ko")), col={빵:1,차:3,꿀:4}, a=list("in",-130,0,S.gm?"들어온 순서":"정렬한 뒤",src.map(k=>[k,col[k]]),{w:100,rh:18}), res=counts.map(([k])=>[k,g.filter(x=>x===k).length]).filter(x=>x[1]); const B=res.map(([k,c],i)=>part("bar","c"+i,40+i*100,0,{w:64,d:60,h:c*18,m:["sun","green","violet"][["빵","차","꿀"].indexOf(k)],grow:1})); return {B:[a,...B],L:[above(a,S.gm?"해시":"정렬"),...B.map((b,i)=>above(b,`${res[i][0]} ${res[i][1]}`))],W:[{...link(a,B[0]),arrow:1}],V:[[240,0,150]]}; }},
        {n:"곱하기",k:"직접 해보기",h:"메모리를 크게 주면요?",
         b:`<p>정렬 메모리는 모두가 나눠 쓰는 값이 아니에요. <b>정렬마다</b> 따로 잡힐 수 있어요.</p>`,
         c:S=>{ const t=MEM[S.pm]*[1,2,4][S.per]*S.users/1000; return ctl(picks("한 번에","pm",MEM.map(m=>m+"MB"),S.pm)+picks("질문당 정렬","per",["1번","2번","4번"],S.per)+range("동시 질문","users",S.users,10,500,10,S.users+"개","10","500"))+`<p>최대 <b>${num1(t)}GB</b>${t>16?"라서 16GB 서버가 <b>못 버텨요.</b>":"예요."}</p>`; },
         r:`필요한 만큼만 쓰기도 하지만, 최악을 계산해 두고 필요한 작업에만 크게 줘요.`,
         scene:S=>{ const t=MEM[S.pm]*[1,2,4][S.per]*S.users/1000, over=t>16, s=part("server","srv",110,0,{h:130,st:over?"bad":t>8?"busy":"ok",m:"acc"}), c=part("crowd","cr",-180,0,{n:Math.max(1,Math.round(S.users/40))}); return {B:[c,s],L:[under(c,`질문 ${S.users}개`),above(s,over?"메모리 부족":num1(t)+"GB",{tone:over?"bad":"ok"})],W:[{...link(c,s),flow:go2(1.4,over?"bad":"sun",3)}]}; }},
        {n:"짐 줄이기",k:"직접 해보기",h:"필요한 열만 정렬해요",legend:"100만 줄, * 는 한 줄 1KB, 3열은 24바이트로 어림했어요.",
         b:`<p>정렬할 때는 결과에 낼 열도 함께 들고 다닐 수 있어요. 무거우면 더 빨리 넘쳐요.</p>`,
         c:S=>ctl(picks("고르는 열","col",COL.map(x=>x[0]),S.col))+`<p>${S.col?"약 <b>24MB</b>라 64MB 안에서 끝나요.":"약 <b>1GB</b>라 64MB를 훌쩍 넘어 디스크를 써요."}</p>`,
         r:`제품과 상황에 따라 위치만 정렬하고 나중에 줄을 가져오기도 해요.`,
         scene:S=>{ const B=seq(8,i=>part("pack","r"+i,-245+i*70,0,{w:S.col?34:54,d:S.col?30:54,h:S.col?22:96,m:S.col?"sun":"card"})); return {B,L:[{id:"lb",x:0,y:0,z:110,dy:-20,text:S.col?"가벼운 짐":"무거운 짐",tone:S.col?"ok":"bad"}],V:[[0,0,130]]}; }},
        {n:"고치는 순서",k:"개념",h:"느린 정렬, 이렇게 봐요",
         b:`<table class="calc">${["정렬이 꼭 필요한지 보기","인덱스 순서로 없앨 수 있는지","줄 수와 열 줄이기","그래도 넘치면 메모리 늘리기"].map((t,i)=>`<tr><td>${i+1}</td><td>${t}</td></tr>`).join("")}</table><p>메모리는 마지막에, 곱셈을 해 보고 늘려요.</p>`,
         r:`실행 계획에 디스크를 썼다는 표시가 있는지 보면 실마리가 돼요.`,
         scene:()=>{ const B=[part("laptop","a",-270,0),part("drawers","b",-90,0,{w:100,h:100,open:2}),part("pack","c",90,0,{w:50,h:38,m:"sun"}),part("chip","d",260,0,{text:"MB"})]; return {B,L:B.map((b,i)=>above(b,`${i+1}. ${["필요?","인덱스","줄이기","메모리"][i]}`)),W:[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1}))}; }}
      ]};
  })();
  /* ───── 상위 몇 개 ───── */
  const topn=(()=>{
    const r0=rng(17), VALS=seq(40,()=>Math.floor(r0()*1000));
    // 작은 값이 맨 위인 힙. 비교 횟수를 함께 세요.
    const push=(h,v,k)=>{ let c=0, i; if(h.length<k){ h.push(v); i=h.length-1; while(i){ const p=(i-1)>>1; c++; if(h[p]<=h[i]) break; [h[p],h[i]]=[h[i],h[p]]; i=p; } return c; } c++; if(v<=h[0]) return c; h[0]=v; i=0; for(;;){ let l=i*2+1; if(l>=k) break; if(l+1<k){ c++; if(h[l+1]<h[l]) l++; } c++; if(h[i]<=h[l]) break; [h[i],h[l]]=[h[l],h[i]]; i=l; } return c; };
    const feed=memo(t=>{ const h=[]; let c=0; for(let i=0;i<t;i++) c+=push(h,VALS[i],10); return {h:[...h],c}; });
    const data=memo(n=>{ const r=rng(23); return seq(n,()=>r()); });
    const heapCost=memo((n,k)=>{ const h=[]; let c=0; for(const v of data(n)) c+=push(h,v,k); return c; });
    const sortCost=memo(n=>{ let c=0; [...data(n)].sort((a,b)=>(c++,a-b)); return c; });
    const NS=[1000,1e4,1e5], KS=[10,100];
    const P5=[.2,.01,.0001], N5=1e6;
    const walk=memo(i=>{ const r=rng(41), p=P5[i]; let match=0, read=0; for(let j=0;j<N5;j++){ if(r()<p){ match++; if(match===10) read=j+1; } } return {match,read:read||N5}; });
    const read5=(S,ix)=>{ const a=walk(S.p); return ix===0?a.match:ix===1?a.read:Math.min(10,a.match); };
    const TIE=[["1번 지수",90],["2번 민호",95],["3번 소라",90],["4번 태오",90],["5번 유리",80]], ORDERS=[[0,1,2,3,4],[3,4,2,1,0],[2,0,4,3,1]];
    const tie=S=>ORDERS[S.run].map(i=>TIE[i]).sort((a,b)=>b[1]-a[1]||(S.tb?a[0].localeCompare(b[0],"ko"):0)).slice(0,3);
    const R7=[[1,90,7],[2,95,3],[3,90,9],[4,90,3],[5,80,8],[6,95,5]];
    const KEY=[["점수",(a,b)=>b[1]-a[1],"(점수)"],["점수, 날짜",(a,b)=>b[1]-a[1]||b[2]-a[2],"(점수, 날짜)"],["점수, 날짜, 번호",(a,b)=>b[1]-a[1]||b[2]-a[2]||b[0]-a[0],"(점수, 날짜, 번호)"],["날짜, 점수",(a,b)=>b[2]-a[2]||b[1]-a[1],"(날짜, 점수)"]];
    const REV=[["회원=? 의 최신 글 10개",["(날짜)","(회원, 날짜)","(날짜, 회원)"],1,"= 열 다음에 정렬 열을 두면 10개만 읽어요."],["SELECT 금액 WHERE 회원=?",["(회원, 금액)","(금액, 회원)","(금액)"],0,"앞 열로 좁히고, 금액까지 덮어요."],["lower(이메일)=? 로 찾기",["(이메일)","(이름)","lower(이메일)"],2,"식과 똑같은 인덱스가 필요해요."],["대기 중인 0.1% 작업만 조회",["전체 (상태)","부분 (날짜) 대기만","(번호)"],1,"작은 부분 인덱스면 충분해요."]];
    return {id:"top-n",title:"상위 몇 개만 뽑기",sub:"10등까지만 필요하면 끝까지 줄 세우지 않아도 돼요.",legend:SIM,key:"LIMIT ORDER BY top-N 힙 heap 동점 정렬 인덱스",
      init:()=>({step:0,t:0,ni:1,ki:0,lim:10,p:1,ix:2,run:0,tb:0,key:0,rv:0,pick:-1}), enter:S=>{ S.t=0; S.pick=-1; }, changed:(S,k)=>{ if(k==="rv") S.pick=-1; },
      acts:{one:S=>{ if(S.t<40) S.t++; }, many:S=>{ if(S.t<40) S.t++; return S.t<40; }, again:S=>{ S.t=0; }},
      goals:[["다 정렬하지 않아도 돼요",0],["10칸 힙 돌리기",1],["인덱스로 앞부분만",3],["동점의 함정",5],["3장 되짚기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["필요한 것","상위 10개",1]]; if(s===1) return [["본 값",S.t+" / 40",0],["비교",feed(S.t).c+"번",1]];
        if(s===2) return [["전부 정렬",big(sortCost(NS[S.ni]))+"번",0],["힙",big(heapCost(NS[S.ni],KS[S.ki]))+"번",1]];
        if(s===3) return [["인덱스 있음",S.lim+"줄",1],["없음","100만 줄",0]]; if(s===4) return [["읽는 줄",big(read5(S,S.ix))+"줄",1]];
        if(s===5) return [["3등",tie(S)[2][0],1]]; if(s===6) return [["1등 번호",[...R7].sort(KEY[S.key][1])[0][0]+"번",1]]; return [["내 답",S.pick<0?"아직":S.pick===REV[S.rv][2]?"맞아요":"다시",1]]; },
      steps:[
        {n:"1등만",k:"개념",h:"상위 몇 개만 필요해요",
         b:`<p>달리기에서 10등까지 상을 줘요. 나머지 사람의 순서는 몰라도 돼요.</p><p><b class="nb">ORDER BY … LIMIT 10</b>도 그래요. <b>10칸</b>만 들고 훑으면 돼요.</p>`,
         r:`이 방식을 <b class="nb">Top-N 정렬</b>이라고 해요. 메모리도 몇 줄 분량이면 돼요.`,
         scene:()=>{ const t=pages("tb",-160,0,seq(36,i=>[4,13,27].includes(i)?1:0),{cols:6,w:180,d:150}), a=list("top",170,0,"상위 10칸",seq(10,i=>[`${i+1}등`,i<3?1:0]),{w:110,rh:18}); return {B:[t,a],L:[above(t,"100만 줄",{tone:"mute"}),above(a,"10줄만 기억")],W:[{...link(t,a),flow:go2(1.4)}]}; }},
        {n:"10칸 힙",k:"직접 해보기",h:"가장 약한 값을 맨 위에",
         b:`<p>10칸 중 <b>가장 작은 값</b>이 꼭대기예요. 새 값이 그보다 크면 바꿔 넣어요. 이 모양이 <b>힙</b>이에요.</p>`,
         c:S=>ctl(act("one","값 하나 보기")+playBtn("many","끝까지 보기",260)+act("again","처음부터",1))+`<p>${!S.t?"눌러서 값을 넣어 보세요.":S.t<=10?`${VALS[S.t-1]}: 아직 칸이 남아 그냥 넣어요.`:VALS[S.t-1]>feed(S.t-1).h[0]?`<b>${VALS[S.t-1]}</b>이 꼭대기 ${feed(S.t-1).h[0]}보다 커서 바꿨어요.`:`${VALS[S.t-1]}은 꼭대기보다 작아 바로 버려요.`}</p>`,
         scene:S=>{ const h=feed(S.t).h, POS=[[0,-110],[-150,-35],[150,-35],[-225,40],[-75,40],[75,40],[225,40],[-262,115],[-188,115],[-112,115]]; const B=POS.map(([t,d],i)=>part("pack","h"+i,...at(t/2,d),{w:40,d:34,h:30,text:h[i]===undefined?"":String(h[i]),m:h[i]===undefined?"off":i?"card":"sun",fs:15})); const L=[{id:"top",x:B[0].x+20,y:B[0].y+17,z:30,dy:-22,text:"꼭대기(가장 작음)",tone:"sun"}]; if(S.t){ const [x,y]=at(170,-100), n=part("pack","in",x,y,{w:52,d:40,h:36,text:String(VALS[S.t-1]),m:"acc",fs:16}); B.push(n); L.push(above(n,"새 값")); } return {B,L,W:POS.slice(1).map((_,i)=>({p:[i+1,(i)>>1].map(k=>[B[k].x+20,B[k].y+17,2])})),V:[[...at(-160,0),0],[...at(200,-100),60],[...at(0,150),0]]}; }},
        {n:"비교 횟수",k:"직접 해보기",h:"얼마나 덜 일할까요?",
         b:`<p>같은 값들을 전부 정렬할 때와 힙을 쓸 때의 비교 횟수를 실제로 세었어요.</p>`,
         c:S=>{ const a=sortCost(NS[S.ni]), b=heapCost(NS[S.ni],KS[S.ki]); return ctl(picks("줄 수","ni",["1천","1만","10만"],S.ni)+picks("LIMIT","ki",["10","100"],S.ki))+`<p>힙이 약 <b>${(a/b).toFixed(1)}배</b> 적게 비교해요.</p>`; },
         r:`줄이 많고 LIMIT이 작을수록 차이가 커져요. 그래도 모든 줄은 한 번씩 읽어요.`,
         scene:S=>{ const a=sortCost(NS[S.ni]), b=heapCost(NS[S.ni],KS[S.ki]), B=[bar("a",-110,0,1,190,"steel",{w:80,d:70}),bar("b",110,0,b/a,190,"sun",{w:80,d:70})]; return {B,L:[above(B[0],"전부 "+big(a)+"번",{tone:"mute"}),above(B[1],"힙 "+big(b)+"번",{tone:"sun"})],V:[[0,0,220]]}; }},
        {n:"앞에서 10개",k:"직접 해보기",h:"인덱스 순서면 더 적게",legend:"점수에 인덱스가 있고 조건이 없는 경우예요.",
         b:`<p>점수 순 인덱스가 있으면 <b>맨 앞에서 LIMIT만큼</b> 읽고 멈춰요.</p>`,
         c:S=>ctl(range("LIMIT","lim",S.lim,1,100,1,S.lim+"개","1","100"))+`<p>100만 줄 가운데 <b>${S.lim}줄</b>만 읽어요. 힙도 필요 없어요.</p>`,
         r:`표에 다른 열을 가지러 가더라도 몇 줄뿐이라 부담이 작아요.`,
         scene:S=>{ const n=Math.min(10,Math.ceil(S.lim/10)), a=list("ix",0,0,"점수 순 인덱스",seq(12,i=>[i===11?"… 100만 줄":`${i*10+1}~${i*10+10}번째`,i<n?1:0]),{w:180,rh:18}); return {B:[a],L:[above(a,`앞의 ${S.lim}줄에서 멈춤`,{tone:"sun"})]}; }},
        {n:"조건+정렬",k:"직접 해보기",h:"조건 열이 따로 있으면?",legend:"100만 줄에서 지역과 날짜가 무관하다고 보고 만든 모의 자료예요.",
         b:`<p><b class="nb">WHERE 지역=?</b> 인 것 중 <b>최신 10개</b>예요. 인덱스를 골라 보세요.</p>`,
         c:S=>{ const n=read5(S,S.ix); return ctl(picks("그 지역의 비율","p",["20%","1%","0.01%"],S.p)+picks("인덱스","ix",["(지역)","(날짜)","(지역, 날짜)"],S.ix))+`<p>${[`그 지역 ${big(n)}줄을 다 읽고 10개를 골라요.`,`최신부터 읽으며 10개가 찰 때까지 <b>${big(n)}줄</b>을 봐요.`,"그 지역 안이 날짜순이라 <b>10줄</b>이면 끝나요."][S.ix]}</p>`; },
         r:`(날짜)만 있으면 드문 지역일수록 오래 헤매요.`,
         scene:S=>{ const v=[0,1,2].map(i=>read5(S,i)), B=v.map((n,i)=>bar("p"+i,-170+i*170,0,Math.log10(n),32,i===S.ix?"sun":"steel",{w:74,d:66})); return {B,L:B.map((b,i)=>above(b,`${["(지역)","(날짜)","(지역,날짜)"][i]} ${big(v[i])}`,{tone:i===S.ix?"sun":"mute"})),V:[[0,0,220]]}; }},
        {n:"동점",k:"직접 해보기",h:"점수가 같으면 누가 3등?",legend:EX,
         b:`<p>점수만으로 정렬하면 <b>동점의 순서는 약속되지 않아요</b>. 실행을 바꿔 보세요.</p>`,
         c:S=>ctl(picks("실행","run",["첫 번째","두 번째","세 번째"],S.run)+picks("ORDER BY","tb",["점수","점수, 번호"],S.tb))+`<p>${S.tb?"번호까지 정하니 <b>몇 번을 해도 같아요.</b>":"같은 90점 중 누가 뽑히는지 달라질 수 있어요."}</p>`,
         r:`쪽을 나눠 보여 줄 때는 마지막 기준으로 고유한 열을 붙여요.`,
         scene:S=>{ const t=tie(S), a=list("all",-120,0,"표에서 읽은 순서",ORDERS[S.run].map(i=>[`${TIE[i][0]} ${TIE[i][1]}`,TIE[i][1]===90?4:0]),{w:150,rh:24}), b=list("res",120,0,"LIMIT 3 결과",t.map(r=>[`${r[0]} ${r[1]}`,r[1]===90?4:1]),{w:150,rh:24}); return {B:[a,b],L:[above(a,"보라색은 동점"),above(b,"결과")],W:[{...link(a,b),arrow:1}]}; }},
        {n:"정렬 열",k:"직접 해보기",h:"기준을 더하면 달라져요",legend:EX,
         b:`<p>모두 큰 값부터예요. 정렬 열을 골라 결과와 맞는 인덱스를 봐요.</p>`,
         c:S=>ctl(picks("ORDER BY (모두 DESC)","key",KEY.map(x=>x[0]),S.key))+`<p>맞춰 만들 인덱스는 <b class="nb">${KEY[S.key][2]}</b>예요. 적은 순서가 같아야 정렬이 없어져요.</p>`,
         r:`방향이 모두 같으면 인덱스를 거꾸로 읽어 DESC를 맞출 수 있어요.`,
         scene:S=>{ const v=[...R7].sort(KEY[S.key][1]), a=list("res",0,0,"번호 · 점수 · 날짜",v.map((r,i)=>[`${r[0]}번 · ${r[1]} · ${r[2]}일`,i<3?1:0]),{w:180,rh:24,fs:13}); return {B:[a],L:[above(a,"노란 줄이 LIMIT 3")]}; }},
        {n:"되짚기",k:"직접 해보기",h:"3장에서 배운 걸 골라요",legend:EX,
         b:`<p>질문에 가장 잘 맞는 인덱스를 골라 보세요.</p>`,
         c:S=>{ const q=REV[S.rv]; return ctl(picks("문제","rv",["1번","2번","3번","4번"],S.rv)+`<p class="sentence" style="margin:8px 0">${q[0]}</p>`+picks("인덱스","pick",q[1],S.pick))+`<p>${S.pick<0?"골라 보세요.":S.pick===q[2]?"<b>맞아요.</b> "+q[3]:"다시 생각해 봐요. 어디부터 좁힐지 따져요."}</p>`; },
         scene:S=>{ const q=REV[S.rv], ok=S.pick===q[2], B=q[1].map((t,i)=>part("drawers","d"+i,-200+i*200,0,{w:100,d:50,h:96,r:3,c:2,m:S.pick===i?(ok?"sun":"off"):"card",open:S.pick===i&&ok?2:-1})); return {B,L:B.map((b,i)=>above(b,q[1][i],{tone:S.pick===i?(ok?"sun":"bad"):"mute"}))}; }}
      ]};
  })();

  return [comp,cover,partial,sort,topn];
})();
