"use strict";
/* ═════════ 4장 나뉘고, 바뀌고, 고쳐 쓰기 ═════════
   새 부품: cell4Chrom(염색체), cell4Cell(동물 세포), cell4Wall(식물 세포) */

// 염색체: dup 1이면 X 모양(베낀 뒤), 0이면 막대 하나
ART.cell4Chrom=(w,d,h,o)=>{ const m=mat(o,"acc"), dup=o.dup===undefined?1:o.dup, t=w*(dup?.15:.22), a=w*.28, c=h*.5, cx=w/2, sd=dup?[-1,1]:[0];
  const arm=(s,Y,f)=>pg([[cx+s*a-t,Y,h],[cx+s*a+t,Y,h],[cx+s*a*.18+t*.8,Y,c],[cx+s*a+t,Y,0],[cx+s*a-t,Y,0],[cx+s*a*.18-t*.8,Y,c]],f);
  let s=""; for(const q of sd) s+=arm(q,d*.3,m[2]); for(const q of sd) s+=arm(q,d*.8,m[0]);
  return s+pg([[cx-t*1.1,d*.85,c+t*.9],[cx+t*1.1,d*.85,c+t*.9],[cx+t*1.1,d*.85,c-t*.9],[cx-t*1.1,d*.85,c-t*.9]],m[1]); };
SIZE.cell4Chrom=[44,26,84];

// 동물 세포: 둥근 몸, 핵, pat("0101")이면 핵 위에 염색체를 색으로 그려요. icon은 윗면 그림
ART.cell4Cell=(w,d,h,o)=>{ const m=mat(o,"white"), r=Math.min(w,d)/2-1, x=w/2, y=d/2, bh=Math.max(3,h*.5); let s=cyl(x,y,0,r,bh,m)+disc(x,y,bh,r*.92,"rgba(255,255,255,.3)",NOL);
  if(o.nuc!==0){ const nz=Math.max(2,h*.14); s+=cyl(x,y,bh,r*.5,nz,MAT[o.nm||"navy"]); const p=o.pat||""; for(let i=0;i<p.length;i++) s+=cyl(x+(i-(p.length-1)/2)*r*.2,y,bh+nz,r*.07,Math.max(6,h*.5),MAT[p[i]==="1"?"sun":"acc"]); }
  if(o.icon) s+=ico(o.icon,"T",x,y,bh+(o.nuc===0?0:Math.max(2,h*.14))+(o.pat?Math.max(6,h*.5):0),r*.8,o.c||"#23211d",2.6); return s; };
SIZE.cell4Cell=[100,100,40];

// 식물 세포: 네모난 세포벽. plate(0~1)는 가운데에 자라는 새 벽
ART.cell4Wall=(w,d,h,o)=>{ const m=mat(o,"green"), k=Math.min(w,d)*.1; let s=cube(0,0,0,w,d,h,m)+onT(k,k,w-2*k,d-2*k,h,"rgba(255,255,255,.55)");
  s+=cyl(w/2-(o.plate?w*.2:0),d/2,h,Math.min(w,d)*.16,3,MAT.navy); if(o.plate) s+=cyl(w/2+w*.2,d/2,h,Math.min(w,d)*.16,3,MAT.navy);
  if(o.plate) s+=cube(w/2-3,k,0,6,(d-2*k)*o.plate,h+1,MAT.sun); return s; };
SIZE.cell4Wall=[160,110,46];

const [CYCLE,MEIOSIS,STEM_,SEQ]=(()=>{
const dsc=(id,x,y,r,z=0,h=8,tone="",o={})=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h,tone,...CYL,...o});
const ltr=(id,t,x,y,tone="",w=40,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.55),tone,...o});
const tg=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
const chr=(id,x,y,o={})=>part("cell4Chrom",id,x,y,o), cel=(id,x,y,o={})=>part("cell4Cell",id,x,y,o);
const fx1=v=>(Math.round(v*10)/10).toString();

/* ───────── 1. 나눌까 말까 정하기 ───────── */
const L1=(()=>{
  const PH=[["G1기",11,"자라면서 제 일을 해요."],["S기",8,"DNA를 두 배로 베껴요."],["G2기",4,"베낀 것을 살피고 준비해요."],["M기",1,"염색체를 나눠 둘로 갈라요."]];
  const phase=h=>{ let a=0; for(let i=0;i<4;i++){ a+=PH[i][1]; if(h<a) return i; } return 3; };
  const dna=h=>h<11?1:h<19?1+(h-11)/8:2;
  const SEG=(()=>{ let x=-300; return PH.map(([,hr])=>{ const w=Math.max(30,hr*13), o={x,w}; x+=w+6; return o; }); })();
  const xAt=h=>{ let a=0; for(let i=0;i<4;i++){ const e=a+PH[i][1]; if(h<e||i===3) return SEG[i].x+SEG[i].w*Math.min(1,(h-a)/PH[i][1]); a=e; } };
  const TY=["피부 바닥 세포","간세포","신경 세포"], TXT=["빠르게 나뉘어 닳는 피부를 채워요.","평소엔 G0에서 쉬어요. 간이 다치면 깨어나 나뉘어요.","다 자란 뒤에는 거의 나뉘지 않고 G0에 머물러요."];
  const PR=["문제 없음","DNA에 상처","DNA를 덜 베낌","염색체가 덜 붙음"], GATE=[["G1/S","DNA가 멀쩡한지 봐요"],["G2/M","DNA를 다 베꼈는지 봐요"],["M기 중간","염색체가 모두 붙었는지 봐요"]], GX=[-130,10,150];
  const COLS=14, heal=S=>{ const g=S.gp, d=S.dy, l0=Math.floor((COLS-g)/2), left=Math.min(d,Math.ceil(g/2)), right=Math.min(d,Math.floor(g/2)); return {l0,left,right,rest:Math.max(0,g-left-right)}; };
  const GR=[[.3,.3],[.45,.3],[.3,.18],[.45,.18]], BK=["모두 멀쩡","가속이 눌림","브레이크 고장","둘 다 고장"];
  const sim=memo(k=>{ const r=rng(21+k), [b,q]=GR[k]; let c=30; const out=[c]; for(let i=0;i<12;i++){ let n=0; for(let j=0;j<c;j++){ const u=r(); n+=u<q?0:u<q+b?2:1; } c=n; out.push(c); } return out; });
  const CT=[["적혈구",120,"bad"],["소장 안쪽 세포",5,"sun"],["피부 겉 세포",28,"acc"],["간세포",400,"green"],["신경 세포",0,"violet"]];
  const AP=["아주 작은 상처","크게 망가짐","배아의 손가락 사이"];
  const start=()=>({ty:0,h1:5,pr:1,fx:0,go:6,bk:2,gp:5,dy:0,bro:1,lp:12,ct:0,ne:12,ap:1,t7:0});
  const L={id:"cellcycle",title:"나눌까 말까 정하기",sub:"세포는 아무 때나 나뉘지 않아요. 신호와 검문소가 때를 정해요.",legend:EX,key:"세포 주기 G0 검문소 상처 아물기 암 세포자멸사 아폽토시스",
    init:()=>({step:0,...start()}),enter:S=>{ },acts:{},
    goals:[["네 구간과 쉬는 방",0],["검문소 세 곳",1],["가는 신호와 멈추는 신호",2],["상처가 아물 때",3],["브레이크가 고장 나면",4],["하루에 새로 생기는 세포",5],["스스로 물러나는 세포",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"네 구간",k:"직접 해보기",h:"나뉘는 세포와 쉬는 세포",legend:"구간의 시간은 설명을 위한 예시예요.",
       b:`<p>나뉘는 세포는 <b>G1, S, G2, M</b> 네 구간을 차례로 돌아요. 나뉘지 않는 세포는 옆방 <b>G0</b>에서 쉬어요.</p>`,
       c:S=>ctl(picks("세포 종류","ty",TY,S.ty)+(S.ty?"":GAP+range("시각","h1",S.h1,0,24,.5,fx1(S.h1)+"시간","0","24")))+`<p>${S.ty?TXT[S.ty]:`<b>${PH[phase(S.h1)][0]}</b>: ${PH[phase(S.h1)][2]}`}</p>`,
       r:`한 바퀴 시간은 세포마다 크게 달라요. 위의 숫자는 빨리 나뉘는 세포를 예로 든 값이에요.`,
       hud:S=>S.ty?[["지금","G0 (쉬는 방)",1],["DNA 양","1배"]]:[["지금",PH[phase(S.h1)][0],1],["DNA 양",fx1(dna(S.h1))+"배"]],
       scene:S=>{ const t=S.ty, p=phase(S.h1), B=[], L=[];
         PH.forEach(([n,hr],i)=>{ const b={id:"sg"+i,x:SEG[i].x,y:60,z:0,w:SEG[i].w,d:44,h:14,tone:t?"ghost":i===p?"sun":i===3?"dark":""}; B.push(b); L.push((i%2?under:above)(b,`${n} ${hr}시간`,{tone:t?"mute":i===p?"sun":"mute"})); });
         const room={id:"g0",x:120,y:50,z:0,w:140,d:64,h:14,tone:t?"sun":"ghost"}; B.push(room); L.push(under(room,"G0 (쉬는 방)",{tone:t?"sun":"mute"}));
         B.push(t?cel("c",190,82,{w:56,d:56,h:30,z:14,m:"steel"}):cel("c",xAt(S.h1),-40,{w:96,d:96,h:34}));
         seq(4,i=>{ const dp=!t&&(p>=2||(p===1&&(S.h1-11)/8>=(i+1)/4)); B.push(chr("k"+i,-165+i*110,-165,{h:i<2?84:56,m:i%2?"sun":"acc",dup:dp?1:0})); });
         L.push(tg("kl",0,-165,96,"염색체 4개짜리 세포예요",{tone:"mute"}));
         return {B,L,V:[[-300,-190,0],[260,130,60]]}; }},
      {n:"검문소",k:"직접 해보기",h:"문제가 있으면 멈춰 세워요",
       b:`<p>주기 중간에 <b>검문소</b>가 세 곳 있어요. 문제를 찾으면 멈춰 세우고, 고친 뒤에야 보내 줘요.</p>`,
       c:S=>{ const g=S.pr-1; return ctl(picks("무슨 문제가 있나요?","pr",PR,S.pr)+(S.pr?GAP+picks("고칠 수 있나요?","fx",["고칠 수 있어요","고칠 수 없어요"],S.fx):""))+`<p>${!S.pr?"문제가 없어서 검문소 세 곳을 모두 지나 둘로 나뉘어요.":`<b>${GATE[g][0]}</b> 검문소가 멈춰 세워요. ${GATE[g][1]}. ${S.fx?"못 고치면 스스로 물러나요.":"고치면 다시 나아가요."}`}</p>`; },
       r:`검문소는 세 곳만이 아니에요. 실제로는 여러 단백질이 서로 신호를 주고받으며 살펴요.`,
       hud:S=>[["문제",PR[S.pr]],["멈춘 곳",S.pr?GATE[S.pr-1][0]:"없음",S.pr?1:0]],
       scene:S=>{ const g=S.pr-1, bt=part("belt","bt",0,0,{w:620,d:60,h:20}), B=[bt], L=[], gone=S.pr&&S.fx;
         GX.forEach((x,i)=>{ const stop=i===g; B.push({id:"pa"+i,x:x-7,y:-50,z:0,w:14,d:14,h:84,tone:"dark"},{id:"pb"+i,x:x-7,y:36,z:0,w:14,d:14,h:84,tone:"dark"},{id:"bm"+i,x:x-5,y:-50,z:stop?40:92,w:10,d:100,h:10,tone:stop?"bad":"sun"}); L.push(tg("gl"+i,x,-50,104,GATE[i][0],{tone:stop?"bad":"mute"})); });
         const c=cel("c",g>=0?GX[g]-80:250,0,{w:56,d:56,h:34,z:20,m:gone?"off":g>=0?"bad":"white",icon:gone?"x":undefined,c:"#fff"}); B.push(c);
         L.push(under(c,gone?"물러나요":g>=0?"멈춰서 기다려요":"나뉘러 가요",{tone:gone||g>=0?"bad":"ok",dy:46}));
         return {B,L,V:[[-310,-70,0],[310,60,100]]}; }},
      {n:"가는 신호",k:"직접 해보기",h:"액셀과 브레이크가 겨뤄요",legend:"신호의 세기와 기준은 설명을 위한 예시예요.",
       b:`<p>세포는 이웃이 보낸 <b>가는 신호</b>와 <b>멈추는 신호</b>를 함께 읽어요. 가는 신호가 충분히 더 셀 때만 나뉘어요.</p>`,
       c:S=>ctl(range("가는 신호 (액셀)","go",S.go,0,10,1,S.go,"약함","강함")+range("멈추는 신호 (브레이크)","bk",S.bk,0,10,1,S.bk,"약함","강함"))+`<p>${S.go} − ${S.bk} = <b>${S.go-S.bk}</b>. ${S.go-S.bk>=5?"5 이상이라서 세포가 나뉘어요.":S.go-S.bk>0?"5가 안 돼서 아직 쉬어요.":"브레이크가 더 세서 꼼짝 않고 쉬어요."}</p>`,
       r:`브레이크 역할을 하는 단백질 가운데 하나가 p53이에요. 상처가 심하면 이 단백질이 세포를 멈춰 세워요.`,
       hud:S=>[["가는 신호",S.go],["멈추는 신호",S.bk],["결과",S.go-S.bk>=5?"나뉘어요":"쉬어요",1]],
       scene:S=>{ const net=Math.max(0,S.go-S.bk), div=net>=5, a=part("bar","bg",-290,0,{h:Math.max(4,S.go*14),m:"sun",grow:1}), b=part("bar","bb",-170,0,{h:Math.max(4,S.bk*14),m:"bad",grow:1}), n=part("bar","bn",-50,0,{h:Math.max(4,net*14),m:div?"green":"steel",grow:1});
         const c=div?[cel("c",110,0,{w:84,d:84,h:36,pat:"0101"}),cel("c2",230,0,{w:84,d:84,h:36,pat:"0101"})]:[cel("c",150,0,{w:84,d:84,h:36,m:"steel",pat:"0101"})];
         return {B:[{id:"th",x:-90,y:-36,z:0,w:80,d:72,h:70,tone:"ghost thin"},a,b,n,...c],L:[under(a,"가는 신호"),under(b,"멈추는 신호"),under(n,"차이"),above(c[0],div?"둘로 나뉘어요":"쉬어요",{tone:div?"ok":"mute"})],W:[{...link(n,c[0],{at:30}),tone:div?"road":"cut",flow:div?go2(1.2,"green"):null}],V:[[-300,-60,0],[270,60,90]]}; }},
      {n:"상처가 나면",k:"직접 해보기",h:"빈틈이 메워지면 멈춰요",legend:"하루에 한 줄씩 메운다고 본 작은 모형이에요.",
       b:`<p>살갗이 긁히면 가장자리 세포가 <b>가는 신호</b>를 받아 나뉘어요. 빈틈이 메워져 이웃과 닿으면 다시 멈춰요.</p>`,
       c:S=>{ const h=heal(S); return ctl(range("상처 폭","gp",S.gp,1,8,1,S.gp+"칸","좁게","넓게")+range("지난 날","dy",S.dy,0,5,1,S.dy+"일","0일","5일"))+`<p>${!h.rest?`상처가 <b>${S.gp}칸</b>이라 ${Math.ceil(S.gp/2)}일이면 다 메워져요. 빈틈이 없어지니 더 나뉘지 않아요.`:S.dy?`아직 <b>${h.rest}칸</b>이 비어 있어요. 노란 세포가 새로 생긴 세포예요.`:`상처가 <b>${S.gp}칸</b>이에요. 날을 보내 보세요.`}</p>`; },
       r:`실제 상처는 피가 굳고, 염증이 일어나고, 새 살이 차오르는 순서로 아물어요. 며칠에서 몇 주가 걸려요.`,
       hud:S=>{ const h=heal(S); return [["빈 칸",h.rest+"칸",h.rest?0:1],["다 메우는 날",Math.ceil(S.gp/2)+"일"]]; },
       scene:S=>{ const h=heal(S), B=[]; for(let c=0;c<COLS;c++) for(let r=0;r<3;r++){ const gap=c>=h.l0&&c<h.l0+S.gp, nw=gap&&(c<h.l0+h.left||c>=h.l0+S.gp-h.right), emp=gap&&!nw; B.push(dsc(`w${c}_${r}`,-260+c*40,(r-1)*44,17,0,emp?3:14,emp?"ghost thin":nw?"sun":"acc")); }
         return {B,L:h.rest?[tg("wd",-260+(h.l0+(S.gp-h.right+h.left-1)/2)*40,0,12,"상처",{tone:"bad",dy:-30})]:[tg("ok",0,0,18,"다 아물었어요",{tone:"ok",dy:-34})],V:[[-290,-80,0],[290,80,0]]}; }},
      {n:"브레이크 고장",k:"직접 해보기",h:"고장이 쌓이면 자꾸 늘어요",legend:SIM,
       b:`<p>가속이 눌리거나 브레이크가 고장 나면 세포가 불어요. 30개로 시작해 12바퀴를 돌려 봐요.</p>`,
       c:S=>{ const a=sim(S.bro); return ctl(picks("고장 난 곳","bro",BK,S.bro)+GAP+range("지난 바퀴","lp",S.lp,0,12,1,S.lp+"바퀴","0","12"))+`<p>${["나뉘는 수와 물러나는 수가 비슷해 거의 그대로예요.","신호 없이 나뉘는 세포가 있어 천천히 늘어요.","망가진 세포도 멈추지 않고 남아서 늘어요.","둘 다 고장 나서 가장 빨리 늘어요."][S.bro]} ${S.lp}바퀴 뒤 <b>${num(a[S.lp])}개</b>예요.</p>`; },
       r:`암은 고장이 여러 번 겹쳐야 생겨요. 면역이 막아 내기도 해요.`,
       hud:S=>[["고장",BK[S.bro]],["지금 세포",num(sim(S.bro)[S.lp])+"개",1]],
       scene:S=>{ const a=sim(S.bro), top=Math.max(...sim(3)), B=chart(a,{sp:42,w:30,d:50,unit:170/top,id:"g",lag:10,tone:i=>i===S.lp?"sun":S.bro?"bad":"acc"}), br=part("chip","pe",-250,-120,{icon:"bolt",m:S.bro===1||S.bro===3?"bad":"green",w:70,d:70,h:26}), bk=part("chip","br",-120,-120,{icon:"x",m:S.bro>=2?"bad":"green",w:70,d:70,h:26});
         return {B:[...B,br,bk],L:[tg("cn",60,-160,0,num(a[S.lp])+"개",{tone:"sun",dy:0}),under(br,S.bro===1||S.bro===3?"눌린 채":"가속",{tone:S.bro===1||S.bro===3?"bad":"mute"}),under(bk,S.bro>=2?"고장":"브레이크",{tone:S.bro>=2?"bad":"mute"})],V:[[-300,-160,0],[270,60,170]]}; }},
      {n:"하루 교체",k:"직접 해보기",h:"몸은 하루에도 세포를 갈아 끼워요",legend:"수명은 대략의 값이고, 세포 수는 직접 고른 가정이에요.",
       b:`<p>세포는 닳거나 죽어서 계속 새로 만들어요. <b>세포 수 ÷ 수명</b>으로 하루에 만드는 수를 어림해요.</p>`,
       c:S=>{ const [nm,life]=CT[S.ct], N=10**S.ne, per=life?N/life:0; return ctl(picks("세포 종류","ct",CT.map(c=>c[0]),S.ct)+GAP+range("그 세포의 수","ne",S.ne,9,13,1,big(N)+"개","10억","10조"))+`<p>${life?`${big(N)} ÷ ${life}일 = 하루에 약 <b>${big(per)}개</b>, 1초에 약 ${big(per/86400)}개예요.`:`${nm}는 한번 생기면 거의 평생 살아서 이 식으로 셀 수 없어요.`}</p>`; },
       r:`몸 전체로는 하루에 수천억 개를 새로 만든다고 어림해요.`,
       hud:S=>{ const [nm,life]=CT[S.ct], N=10**S.ne; return [["세포",nm],["하루에 새로 생김",life?big(N/life)+"개":"거의 없음",1]]; },
       scene:S=>{ const [nm,life,m]=CT[S.ct], N=10**S.ne, per=life?N/life:0, h=v=>Math.max(6,(Math.log10(Math.max(v,1))-6)*24), a=part("bar","bn",-40,0,{h:h(N),m:"steel",grow:1}), b=part("bar","bp",120,0,{h:life?h(per):6,m,grow:1}), c=cel("c",-250,0,{w:96,d:96,h:36,m});
         return {B:[c,a,b],L:[under(c,nm),above(a,big(N)+"개",{tone:"mute"}),under(a,"전체"),above(b,life?big(per)+"개":"거의 없음",{tone:"sun"}),under(b,"하루에 새로")],W:[{...link(a,b),arrow:1,tone:"road"}],V:[[-250,-80,0],[190,60,190]]}; }},
      {n:"스스로 물러남",k:"직접 해보기",h:"필요 없는 세포는 조용히 사라져요",legend:"그림은 단순하게 그렸어요.",
       b:`<p>고칠 수 없을 만큼 망가진 세포는 스스로 물러나요. 이것이 <b>세포자멸사</b>예요.</p>`,
       c:S=>ctl(picks("상황","ap",AP,S.ap)+GAP+range("지난 시간","t7",S.t7,0,3,1,["처음","조금 뒤","더 뒤","끝"][S.t7],"처음","끝"))+`<p>${[["작은 상처는 고치는 단백질이 일해요.","고치는 중이에요.","다 고쳤어요. 세포가 멀쩡해요.","물러날 일이 없었어요."],["고칠 수 없을 만큼 망가졌어요.","세포가 쪼그라들어요.","조각으로 나뉘어요.","이웃이 조각을 삼켜 치웠어요. 염증 없이 끝나요."],["배아의 손에는 처음에 손가락 사이가 막혀 있어요.","사이 세포가 물러나기 시작해요.","물러나는 세포가 늘어요.","손가락이 갈라졌어요."]][S.ap][S.t7]}</p>`,
       r:`몸이 모양을 다듬을 때도 쓰여요. 너무 적어도 많아도 병이 생겨요.`,
       hud:S=>[["상황",AP[S.ap]],["세포의 운명",S.ap===0?(S.t7?"고쳐서 삼":"살펴봄"):S.ap===1?["손상","쪼그라듦","조각남","치워짐"][S.t7]:["막힘","줄어듦","더 줄어듦","갈라짐"][S.t7],1]],
       scene:S=>{ const t=S.t7, B=[], L=[];
         if(S.ap<2){ const nb=[-140,140].map((x,i)=>cel("n"+i,x,0,{w:84,d:84,h:34,m:S.ap===1&&t===3?"sun":"white"}));
           B.push(...nb);
           if(S.ap===0) B.push(cel("c",0,0,{w:100,d:100,h:40,m:t===1?"sun":"white",icon:t===1?"gear":undefined,c:"#23211d"}));
           else if(t<2) B.push(cel("c",0,0,{w:t?66:100,d:t?66:100,h:t?30:40,m:"bad",icon:t?"x":undefined,c:"#fff"}));
           else if(t===2) seq(5,i=>B.push(dsc("pc"+i,Math.cos(i*1.26)*38,Math.sin(i*1.26)*38,11,0,14,"bad")));
           L.push(S.ap===0?under(B.at(-1),["작은 손상","고치는 중","고쳤어요","멀쩡해요"][t],{tone:t===1?"sun":"ok"}):tg("pl",0,0,40,["망가졌어요","물러나는 중","조각이 되었어요","이웃이 치웠어요"][t],{dy:-30,tone:t===3?"ok":"bad"}));
         } else { seq(4,i=>B.push({id:"fg"+i,x:-215+i*140-20,y:-20,z:0,w:40,d:40,h:96,tone:"sun"})); seq(3,i=>B.push({id:"wb"+i,x:-145+i*140-35,y:-20,z:0,w:70,d:40,h:Math.max(3,72*(1-t/3)),tone:"acc"})); L.push(tg("wl",-5,0,Math.max(10,72*(1-t/3)),["사이가 막혀 있어요","사이 세포가 줄어요","거의 사라졌어요","손가락이 갈라졌어요"][t],{tone:t===3?"ok":"mute",dy:-70})); }
         return {B,L,V:[[-250,-80,0],[250,80,100]]}; }}
    ]};
  return L;
})();

/* ───────── 2. 반으로 나누기 ───────── */
const L2=(()=>{
  const CP=[["b1",-145,"acc",90],["b2",-55,"sun",90],["s1",55,"acc",58],["s2",145,"sun",58]];
  const SEGA=["A","B","C","D","E"], SEGB=["a","b","c","d","e"];
  const SP=["정자","난자"];
  const COUNT=[[1,1,1,1],[2,2,0,0]];
  const SAMP=[8,16,32,64,128,256,512,1024];
  const mix=memo(n=>{ const r=rng(5), c=[0,0,0,0]; for(let i=0;i<n;i++) c[(r()<.5?0:2)+(r()<.5?0:1)]++; return c; });
  const TY=["AB","Ab","aB","ab"];
  const start=()=>({pr:0,wh:0,ms:0,cx:2,np:2,gm:0,er:1,pk:0,sm:3});
  const L={id:"meiosis",title:"반으로 나누기",sub:"정자와 난자는 염색체를 절반만 가져요. 만들 때마다 조합이 달라져요.",legend:"염색체 4개짜리 세포로 줄여 그렸어요.",key:"감수 분열 상동 염색체 교차 정자 난자 다운 증후군 독립",
    init:()=>({step:0,...start()}),enter:S=>{ },acts:{},
    goals:[["염색체는 짝으로 있어요",0],["두 번 나누기",1],["섞어 주는 교차",2],["만들어지는 조합 수",3],["난자와 정자의 차이",4],["염색체 수가 틀리면",5],["유전자가 따로 움직이는 까닭",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"짝으로",k:"직접 해보기",h:"염색체는 둘씩 짝이에요",legend:"한쪽은 엄마에게서, 다른 쪽은 아빠에게서 받은 염색체예요. 색은 구별하려고 칠했어요.",
       b:`<p>우리 세포의 염색체는 <b>짝</b>으로 있어요. 같은 번호끼리는 크기가 같고 같은 종류의 유전자를 담아요.</p>`,
       c:S=>ctl(picks("어느 쌍을 볼까요?","pr",["둘 다","긴 쌍","짧은 쌍"],S.pr)+GAP+picks("누구에게서 받았나요?","wh",["둘 다","엄마","아빠"],S.wh))+`<p>${S.wh?`${["","엄마","아빠"][S.wh]}에게서 하나씩 받았어요. 세포 하나에 <b>${S.pr?1:2}개</b>가 보여요.`:`${S.pr?"이 쌍은":"두 쌍 모두"} 엄마에게서 하나, 아빠에게서 하나를 받았어요. 사람은 <b>23쌍, 46개</b>예요.`}</p>`,
       r:`엄마 쪽과 아빠 쪽 짝은 같은 자리에 같은 종류의 유전자를 가져요. 하지만 내용은 서로 조금씩 달라요.`,
       hud:S=>[["이 세포","염색체 4개 (2쌍)"],["사람이라면","46개 (23쌍)",1]],
       scene:S=>{ const B=[cel("cell",0,0,{w:380,d:230,h:12,nuc:0})], L=[];
         CP.forEach(([id,x,m,h],i)=>{ const on=(!S.pr||S.pr===1+(i>1))&&(!S.wh||S.wh===(m==="acc"?1:2)); B.push(chr(id,x,0,{h,m,dup:0,z:6,st:on?undefined:"off"})); });
         L.push(above(B[1],"엄마 쪽",{tone:S.wh===2?"mute":"sun"}),above(B[2],"아빠 쪽",{tone:S.wh===1?"mute":"sun"}),tg("p1",-100,70,0,"긴 쌍",{dy:16,tone:"mute"}),tg("p2",100,70,0,"짧은 쌍",{dy:16,tone:"mute"})); return {B,L,V:[[-190,-115,0],[190,115,60]]}; }},
      {n:"두 번 나누기",k:"직접 해보기",h:"베끼고, 두 번 나눠요",
       b:`<p>감수 분열은 DNA를 한 번 베낀 뒤 <b>두 번</b> 나눠요. 1차에서는 짝끼리, 2차에서는 X의 두 가닥이 갈라져요.</p>`,
       c:S=>ctl(picks("단계","ms",["처음","DNA 베낀 뒤","1차 분열 뒤","2차 분열 뒤"],S.ms))+`<p>${["세포 하나에 염색체 4개예요. 아직 베끼기 전이에요.","DNA를 베껴서 염색체가 X 모양이 됐어요. 짝끼리 마주 서요.","<b>짝끼리</b> 갈라져 세포가 2개가 됐어요. 각각 X 모양 2개를 가져요.","X의 두 가닥이 갈라져 세포가 <b>4개</b>가 됐어요. 각각 염색체 2개, 처음의 절반이에요."][S.ms]}</p>`,
       r:`사람은 46개로 시작해 베낀 뒤 두 번 나눠서, 정자나 난자 하나에 염색체가 23개 들어가요.`,
       hud:S=>[["세포",[1,1,2,4][S.ms]+"개"],["세포 하나의 염색체",["4개","4개 (X 모양)","2개 (X 모양)","2개"][S.ms],1],["사람이라면",["46개","46개","46개 → 23개","23개"][S.ms]]],
       scene:S=>{ const m=S.ms, B=[], X=m>0&&m<3;
         if(m<2) B.push(cel("c0",0,0,{w:380,d:230,h:20,nuc:0})); else if(m===2) B.push(cel("c0",-140,0,{w:250,d:230,h:20,nuc:0}),cel("c1",140,0,{w:250,d:230,h:20,nuc:0})); else B.push(cel("c0",-125,-100,{w:190,d:170,h:20,nuc:0}),cel("c1",-125,100,{w:190,d:170,h:20,nuc:0}),cel("c2",125,-100,{w:190,d:170,h:20,nuc:0}),cel("c3",125,100,{w:190,d:170,h:20,nuc:0}));
         if(m<3) CP.forEach(([id,,c,h],i)=>{ const q=m<2?[CP[i][1],0]:[[-175,0],[105,0],[175,0],[-105,0]][i]; B.push(chr(id,q[0],q[1],{h,m:c,dup:X?1:0,z:10})); });
         else [[-150,-100,"b1a","acc",90],[-100,-100,"s2a","sun",58],[-150,100,"b1b","acc",90],[-100,100,"s2b","sun",58],[100,-100,"b2a","sun",90],[150,-100,"s1a","acc",58],[100,100,"b2b","sun",90],[150,100,"s1b","acc",58]].forEach(([x,y,id,c,h])=>B.push(chr(id,x,y,{h:h*.8,m:c,dup:0,z:10})));
         return {B,L:m>1?[tg("lb",0,0,60,["","","1차: 짝이 갈라져요","2차: 가닥이 갈라져요"][m],{tone:"sun"})]:[],V:[[-260,-210,0],[260,210,60]]}; }},
      {n:"교차",k:"직접 해보기",h:"엄마 것과 아빠 것을 섞어요",legend:"염색체 한 쌍을 다섯 칸으로 줄여 그렸어요. 칸마다 유전자 하나예요.",
       b:`<p>짝끼리 붙어 있을 때 서로 조각을 바꾸는 일이 있어요. 이것이 <b>교차</b>예요. 몇 번째 칸 뒤에서 바꿀지 골라 봐요.</p>`,
       c:S=>ctl(range("바꾸는 자리","cx",S.cx,0,4,1,S.cx?S.cx+"번째 칸 뒤":"바꾸지 않음","안 바꿈","끝 가까이"))+`<p>${S.cx?`${S.cx}번째 칸 뒤를 서로 바꿨어요. 새 염색체는 앞은 엄마 것, 뒤는 <b>아빠 것</b>이에요. 엄마·아빠 유전자가 섞였어요.`:"바꾸지 않으면 엄마 것과 아빠 것이 그대로 내려가요."}</p>`,
       r:`사람은 염색체 한 쌍마다 보통 한두 번쯤 교차가 일어나요. 그래서 같은 부모의 자식도 서로 달라요.`,
       hud:S=>[["바꾼 자리",S.cx?S.cx+"번째 뒤":"없음"],["섞인 염색체",S.cx?"2개":"0개",1]],
       scene:S=>{ const k=S.cx, B=[], W=[], x0=-200, row=(y,id,first,tone1,tone2,arr1,arr2)=>seq(5,i=>B.push(ltr(`${id}${i}`,i<first?arr1[i]:arr2[i],x0+i*70,y,i<first?tone1:tone2,66,{d:40}))), K=k||5;
         row(-130,"m",5,"acc","acc",SEGA,SEGA); row(-80,"f",5,"sun","sun",SEGB,SEGB);
         row(60,"r",K,"acc","sun",SEGA,SEGB); row(110,"s",K,"sun","acc",SEGB,SEGA);
         if(k) B.push({id:"cut",x:x0+k*70-7,y:-148,z:0,w:8,d:110,h:26,tone:"bad thin"});
         W.push({p:[[0,-20,4],[0,30,4]],tone:"sun",arrow:1});
         return {B,W,L:[tg("l1",190,-105,0,"받은 그대로",{dy:0,tone:"mute"}),tg("l2",190,85,0,k?"교차한 뒤":"그대로",{dy:0,tone:k?"sun":"mute"})],V:[[-215,-150,0],[250,130,30]]}; }},
      {n:"경우의 수",k:"직접 해보기",h:"조합은 2를 거듭 곱해요",legend:"교차는 빼고 센 값이에요. 그림은 16가지까지만 그렸어요.",
       b:`<p>짝마다 엄마 쪽과 아빠 쪽 중 하나만 정자나 난자에 들어가요. 쌍이 늘 때마다 가짓수가 <b>2배</b>가 돼요.</p>`,
       c:S=>ctl(range("염색체 쌍의 수","np",S.np,1,23,1,S.np+"쌍","1쌍","23쌍"))+`<p>2를 ${S.np}번 곱하면 <b>${num(2**S.np)}가지</b>${S.np===23?" (약 840만)":""}예요.${S.np===23?` 부모 둘의 조합은 ${big(2**46)}가지를 넘어요.`:S.np>4?" 그림에는 16가지만 그렸어요.":""}</p>`,
       r:`2의 23제곱은 8,388,608, 약 840만이에요. 교차까지 더하면 가짓수는 훨씬 많아져서 같은 정자나 난자는 사실상 없어요.`,
       hud:S=>[["염색체 쌍",S.np+"쌍"],["만들 수 있는 세포",big(2**S.np)+"가지",1],["부모 둘의 조합",big(2**(2*S.np))+"가지"]],
       scene:S=>{ const n=Math.min(16,2**S.np), nb=Math.min(4,S.np), B=seq(n,i=>cel("g"+i,-260+(i%4)*86,-130+Math.floor(i/4)*86,{w:66,d:66,h:30,pat:seq(nb,j=>(i>>j)&1?"1":"0").join("")})), a=part("bar","ba",100,0,{h:Math.max(6,S.np*5),m:"sun",grow:1}), b=part("bar","bb",270,0,{h:Math.max(6,S.np*10),m:"acc",grow:1});
         return {B:[...B,a,b],L:[above(a,big(2**S.np)+"가지",{tone:"sun"}),under(a,"한 사람"),above(b,big(2**(2*S.np))+"가지",{tone:"mute",dy:-58}),under(b,"부모 둘",{dy:30})],V:[[-290,-170,0],[300,150,260]]}; }},
      {n:"난자와 정자",k:"직접 해보기",h:"같은 방법, 다른 결과예요",
       b:`<p>정자와 난자도 같은 감수 분열로 만들어요. 그런데 나뉘는 방식이 달라서 <b>쓸 수 있는 세포 수</b>가 달라요.</p>`,
       c:S=>ctl(picks("무엇을 만드나요?","gm",SP,S.gm))+`<p>${S.gm?"한 세포에서 <b>큰 난자 1개</b>만 자라고, 나머지는 작은 세포(극체)가 돼요. 난자에는 첫 성장에 쓸 양분이 가득해요.":"한 세포에서 같은 크기의 <b>정자 4개</b>가 나와요. 정자는 작고 빨리 헤엄치도록 가벼워요."}</p>`,
       r:`사람 난자는 지름이 약 0.1 mm로 몸에서 가장 큰 세포예요. 정자 머리는 그보다 훨씬 작아요.`,
       hud:S=>[["만든 세포",S.gm?"난자 1 + 극체":"정자 4개"],["쓸 수 있는 세포",S.gm?"1개":"4개",1]],
       scene:S=>{ const B=[cel("c0",-240,0,{w:150,d:150,h:40,pat:"0101"})], L=[], W=[{p:[[-150,0,20],[-40,0,20]],tone:"sun",arrow:1}];
         if(S.gm){ const e=cel("e",60,0,{w:150,d:150,h:40,pat:"01"}); B.push(e,...[-70,0,70].map((y,i)=>cel("po"+i,210,y,{w:46,d:46,h:20,m:"off",nuc:0}))); L.push(above(e,"난자 1개",{tone:"sun"}),tg("pl",210,0,24,"극체",{tone:"mute",dy:-26})); }
         else { const s=[-135,-45,45,135].map((y,i)=>cel("sp"+i,100,y,{w:62,d:62,h:30,pat:"01"})); B.push(...s); L.push(above(s[0],"정자 4개",{tone:"sun"})); }
         return {B,W,L:[...L,under(B[0],"감수 분열을 하는 세포")],V:[[-300,-190,0],[260,190,60]]}; }},
      {n:"수가 틀리면",k:"직접 해보기",h:"갈라지지 않으면 하나가 더 생겨요",legend:"한 쌍(21번이라고 했어요)만 그렸어요. 상황을 설명하려고 단순하게 그렸어요.",
       b:`<p>짝이 제대로 갈라지지 않으면 어떤 세포는 이 염색체를 <b>2개</b>, 어떤 세포는 <b>0개</b> 가져요. 정상인 세포와 만나면요?</p>`,
       c:S=>{ const n=COUNT[S.er][S.pk]+1; return ctl(picks("갈라질 때","er",["제대로 갈라짐","안 갈라짐"],S.er)+GAP+picks("만나는 세포","pk",["첫째","둘째","셋째","넷째"],S.pk))+`<p>${S.er?n===3?"염색체가 <b>3개</b>가 됐어요. 21번이 3개이면 <b>다운 증후군</b>이에요. 전체는 47개예요.":"염색체가 <b>1개</b>뿐이에요. 21번이 하나뿐이면 대부분 끝까지 자라지 못해요. 전체는 45개예요.":"어느 세포가 만나도 이 번호는 <b>2개</b>, 전체 46개예요."}</p>`; },
       r:`갈라지지 못하는 일은 우연히 생겨요. 누구의 잘못도 아니에요. 다운 증후군이 있는 사람도 저마다 다르게 살아가요.`,
       hud:S=>{ const n=COUNT[S.er][S.pk]+1; return [["이 쌍의 염색체",n+"개",n!==2?1:0],["전체 염색체",44+n+"개"]]; },
       scene:S=>{ const n=COUNT[S.er][S.pk]+1, xs=[-195,-65,65,195], B=[], L=[];
         xs.forEach((x,i)=>{ const c=COUNT[S.er][i], cell=cel("g"+i,x,-120,{w:80,d:80,h:30,nuc:0,m:S.er&&c!==1?"bad":"white"}); B.push(cell); seq(c,j=>B.push(chr(`gc${i}_${j}`,x+(j-(c-1)/2)*22,-120,{h:44,m:j?"sun":"acc",dup:0,z:16,w:30}))); L.push((i===S.pk?above:under)(cell,i===S.pk?"이 세포가 만나요":c+"개",{tone:i===S.pk?"sun":"mute"})); });
         const z=cel("z",-60,80,{w:150,d:150,h:36,nuc:0,m:n===2?"white":"bad"}), partner=cel("pn",220,80,{w:70,d:70,h:30,nuc:0}); B.push(z,partner,chr("pc",220,80,{h:44,m:"sun",dup:0,z:16,w:30}));
         seq(n,j=>B.push(chr(`zc${j}`,-60+(j-(n-1)/2)*34,80,{h:60,m:j%2?"sun":"acc",dup:0,z:18,w:34})));
         L.push(above(z,n===3?"3개 (다운 증후군)":n===2?"2개 (정상)":"1개",{tone:n===2?"ok":"bad"}),under(partner,"정상 세포 (1개)",{tone:"mute"}));
         return {B,L,W:[{p:[[xs[S.pk],-65,3],[-60,15,3]],tone:"sun",arrow:1},{p:[[185,80,3],[40,80,3]],tone:"sun",arrow:1}],V:[[-250,-190,0],[260,170,70]]}; }},
      {n:"따로 움직여요",k:"직접 해보기",h:"쌍마다 따로 갈라져요",legend:SIM,
       b:`<p>서로 다른 쌍은 서로 상관없이 갈라져요. 두 쌍 <b>A/a</b>, <b>B/b</b>를 가진 세포가 만드는 네 종류를 세어 봐요.</p>`,
       c:S=>{ const n=SAMP[S.sm], c=mix(n); return ctl(range("만든 세포 수","sm",S.sm,0,7,1,num(n)+"개","8개","1,024개"))+`<p>${TY.map((t,i)=>`${t} ${c[i]}`).join(", ")}. 이상적인 값은 네 종류 모두 ${num(n/4)}개예요. ${n<64?"적게 만들면 들쭉날쭉해요.":"많이 만들수록 거의 같아져요."}</p>`; },
       r:`이 규칙이 멘델이 본 ‘따로 유전’의 바탕이에요. 같은 염색체 위에서 가까운 유전자는 함께 다니는 때도 있어요. 집단 이야기는 evo 앱에서 이어져요.`,
       hud:S=>{ const n=SAMP[S.sm], c=mix(n); return [["세포",num(n)+"개"],["가장 많은 종류",TY[argmax(c)]+" "+num(Math.max(...c))+"개",1],["가장 적은 종류",num(Math.min(...c))+"개"]]; },
       scene:S=>{ const n=SAMP[S.sm], c=mix(n), B=[], L=[], xs=[-195,-65,65,195];
         xs.forEach((x,i)=>{ const b=part("bar","mb"+i,x,0,{h:Math.max(4,c[i]/n*4*100),m:["acc","sun","green","violet"][i],grow:1}), g=cel("mg"+i,x,130,{w:66,d:66,h:28,pat:(i<2?"0":"1")+(i%2?"1":"0")}); B.push(b,g); L.push(above(b,c[i]+"개",{tone:"mute"}),under(g,TY[i])); });
         return {B,L,W:[{p:[[-262,40,100],[262,40,100]],tone:"mute"}],V:[[-290,-20,0],[290,200,160]]}; }}
    ]};
  return L;
})();

/* ───────── 3. 줄기세포와 분화 ───────── */
const L3=(()=>{
  const MID=["혈액 줄기세포","피부 줄기세포","신경 줄기세포"], LEAF=[["적혈구","백혈구"],["겉 피부 세포","털 세포"],["신경 세포","지지 세포"]], WORK=[["산소를 날라요.","병균과 싸워요."],["몸 겉을 덮어요.","털을 만들어요."],["신호를 전해요.","신경 세포를 돕고 먹여요."]];
  const VAL=["혈액","피부","신경"], MODE=["줄기 1, 일꾼 1","둘 다 줄기","둘 다 일꾼"];
  const NX=9, NY=7, hb=(i,j)=>{ const u=i/(NX-1), y=-156+j*52, r=Math.min(1,Math.min(...[-104,0,104].map(v=>Math.abs(y-v)))/52); return 14+(1-u)*110+u*76*r; };
  const stem=(md,nd)=>{ let s=1, w=0; for(let i=0;i<nd;i++){ if(md===0) w+=s; else if(md===1) s*=2; else { w+=2*s; s=0; } } return [s,w]; };
  const FAC=["O","S","K","M"], USE=["약 시험","병 연구","이식 치료"];
  const CASE=[["승인된 임상시험 치료",[1,1,1],"안전을 확인 중이고, 설명을 듣고 동의했어요."],["광고만 보고 주사 맞기",[0,0,0],"효과가 증명되지 않았고 감염 위험이 있어요. 심사도 안 거쳤어요."],["배아를 기간 넘게 키우기",[1,1,0],"나라마다 배아를 키울 수 있는 기간이 정해져 있어요."],["동의 없이 세포 연구",[1,0,0],"세포를 준 사람은 어디에 쓰일지 알고 허락할 권리가 있어요."]];
  const GATES=["안전","동의","허가"];
  const start=()=>({nc:0,p1:0,p2:0,tt:0,vl:0,md:0,nd:3,ip:0,us:0,cs:0});
  const cellXY=(n,i)=>{ if(n===1) return [0,0]; if(n===2) return [(i?1:-1)*(230/Math.sqrt(2)/2),0]; if(n===4){ const w=115/2; return [(i%2?1:-1)*w,(i<2?-1:1)*w]; } const R=135, r=R*Math.sqrt((i+.5)/n), a=i*2.39996; return [r*Math.cos(a),r*Math.sin(a)]; };
  const L={id:"stem",title:"줄기세포와 분화",sub:"세포 하나가 어떻게 수백 종류의 세포가 되고, 그 길을 어떻게 쓸 수 있을까요?",legend:"세포 모양은 이해를 돕도록 단순하게 그렸어요.",key:"줄기세포 분화 수정란 iPS 유도만능 오가노이드 윤리",
    init:()=>({step:0,...start()}),enter:S=>{ },acts:{},
    goals:[["수정란 하나에서 시작",0],["갈라지는 길",1],["한 번 정해지면",2],["몸속의 줄기세포",3],["다시 어리게 만들기",4],["장기를 길러 쓰기",5],["지켜야 할 선",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"수정란",k:"직접 해보기",h:"세포 하나가 둘, 넷으로 나뉘어요",
       b:`<p>정자와 난자가 만난 <b>수정란</b>은 세포 하나예요. 처음 며칠은 자라지 않고 나뉘기만 해서 세포가 점점 작아져요.</p>`,
       c:S=>{ const n=2**S.nc; return ctl(range("나눈 횟수","nc",S.nc,0,6,1,S.nc+"번","0","6"))+`<p>${S.nc?`2를 ${S.nc}번 곱해 세포 <b>${n}개</b>예요. 하나의 부피는 처음의 ${n}분의 1쯤이에요.`:"세포 1개예요. 아직 나뉘지 않았어요."}</p>`; },
       r:`사람은 5일쯤 지나면 속이 빈 공 모양(배반포)이 돼요. 이때까지도 전체 크기는 거의 그대로예요.`,
       hud:S=>[["나눈 횟수",S.nc+"번"],["세포 수",num(2**S.nc)+"개",1],["세포 하나의 부피","처음의 1/"+2**S.nc]],
       scene:S=>{ const n=2**S.nc, w=Math.round(230/Math.sqrt(n)), B=[cel("zona",0,0,{w:340,d:340,h:8,nuc:0,m:"steel"})]; seq(n,i=>{ const [x,y]=cellXY(n,i); B.push(cel("z"+i,x,y,{w,d:w,h:Math.max(14,w*.4),z:5,m:"white"})); });
         return {B,L:[tg("zl",0,150,0,n===1?"수정란 (세포 1개)":`세포 ${n}개`,{dy:20,tone:"sun"})],V:[[-190,-190,0],[190,190,50]]}; }},
      {n:"갈라지는 길",k:"직접 해보기",h:"길을 따라 점점 한 가지 일만 해요",
       b:`<p>줄기세포는 나뉘면서 길을 하나씩 골라요. 갈래마다 더 정해진 세포가 되는 과정이 <b>분화</b>예요. 길을 골라 봐요.</p>`,
       c:S=>ctl(picks("첫째 갈래","p1",MID,S.p1)+GAP+picks("둘째 갈래","p2",LEAF[S.p1],S.p2))+`<p><b>${LEAF[S.p1][S.p2]}</b>: ${WORK[S.p1][S.p2]} 한 길을 고를수록 하는 일이 한 가지로 정해져요.</p>`,
       r:`그림은 이해를 돕는 단순한 나뭇가지예요. 실제 갈래는 훨씬 많고, 중간 단계도 여러 개예요.`,
       hud:S=>[["고른 길",MID[S.p1]+" → "+LEAF[S.p1][S.p2]],["하는 일",WORK[S.p1][S.p2],1]],
       scene:S=>{ const root=cel("r",-290,0,{w:96,d:96,h:36,m:"sun"}), mids=MID.map((t,i)=>cel("m"+i,-80,-140+i*140,{w:66,d:66,h:30,m:i===S.p1?"sun":"white"})), leaves=[], W=[], L=[tg("rl",-290,0,52,"수정란에서 온 줄기세포",{tone:"sun",dy:-16})];
         mids.forEach((m,i)=>{ W.push({...link(root,m,{at:-185}),tone:i===S.p1?"sun":"road"}); [0,1].forEach(k=>{ const lf=cel(`l${i}${k}`,150,-170+i*140+k*60,{w:48,d:48,h:24,m:i===S.p1&&k===S.p2?"sun":"white"}); leaves.push(lf); W.push({...link(m,lf,{at:40}),tone:i===S.p1&&k===S.p2?"sun":"road"}); if(i===S.p1) L.push(tg(`ll${k}`,174,-146+i*140+k*60,24,LEAF[i][k],{dy:k?34:-24,tone:k===S.p2?"sun":"mute"})); }); L.push((i%2?under:above)(m,MID[i],{tone:i===S.p1?"sun":"mute"})); });
         return {B:[root,...mids,...leaves],W,L,V:[[-340,-200,0],[240,200,40]]}; }},
      {n:"골짜기",k:"직접 해보기",h:"한 번 내려가면 올라오기 어려워요",legend:"분화를 언덕을 굴러 내려가는 공에 빗댄 그림이에요.",
       b:`<p>분화는 언덕을 굴러 내려가는 공 같아요. 한 골짜기로 내려가면 옆 골짜기로 건너가기가 어려워요. 길을 고르고 굴려 봐요.</p>`,
       c:S=>ctl(picks("어느 골짜기로?","vl",VAL,S.vl)+GAP+range("굴러간 거리","tt",S.tt,0,10,1,S.tt*10+"%","꼭대기","바닥"))+`<p>${S.tt<3?"아직 어느 쪽으로 갈지 정해지지 않았어요.":S.tt<10?`<b>${VAL[S.vl]}</b> 쪽으로 내려가고 있어요. 되돌아가려면 올라야 해요.`:`<b>${VAL[S.vl]}</b> 골짜기 바닥이에요. 옆 골짜기로 가려면 높은 언덕을 넘어야 해서 저절로는 안 돌아가요.`}</p>`,
       r:`세포는 보통 한번 분화하면 그 모습을 지켜요. 아주 특별한 처치를 하면 되돌릴 수 있어요. 다음 단계에서 봐요.`,
       hud:S=>[["고른 골짜기",VAL[S.vl]],["굴러간 거리",S.tt*10+"%",1]],
       scene:S=>{ const B=[], u=S.tt/10, fi=u*(NX-1), ly=-104+104*S.vl, by=ly*Math.min(1,u*1.8), jn=Math.round((by+156)/52), i0=Math.floor(fi), i1=Math.min(NX-1,Math.ceil(fi)), bz=Math.max(hb(i0,jn),hb(i1,jn));
         for(let i=0;i<NX;i++) for(let j=0;j<NY;j++) B.push({id:`t${i}_${j}`,x:-300+i*66,y:-182+j*52,z:0,w:62,d:48,h:hb(i,j),tone:j===1+2*S.vl?"acc":""});
         B.push(dsc("ball",-300+fi*66+31,by,15,bz,16,"sun"));
         return {B,L:[...VAL.map((v,j)=>tg("v"+j,259,-104+j*104,24,v,{tone:j===S.vl?"sun":"mute",dy:-18})),...(S.tt<9?[tg("bl",-300+fi*66+31,by,bz+30,"줄기세포",{tone:"sun"})]:[])],V:[[-310,-190,0],[310,190,150]]}; }},
      {n:"몸속 줄기",k:"직접 해보기",h:"줄기세포는 자기도 남겨요",legend:"줄기세포만 나뉜다고 보고 단순하게 센 값이에요. 그림은 일부만 그렸어요.",
       b:`<p>어른의 몸에도 <b>줄기세포</b>가 있어요. 뼈 속에서는 피를, 피부 바닥에서는 피부를 채워요.</p>`,
       c:S=>{ const [s,w]=stem(S.md,S.nd); return ctl(picks("줄기세포가 나뉠 때","md",MODE,S.md)+GAP+range("나눈 횟수","nd",S.nd,0,5,1,S.nd+"번","0","5"))+`<p>${[`줄기세포는 <b>1개</b>로 남고 일꾼만 늘어요.`,`줄기세포만 불어나고 일꾼은 안 생겨요.`,`일꾼만 만들고 줄기세포는 <b>사라져요</b>.`][S.md]} 줄기세포 ${num(s)}개, 일꾼 ${num(w)}개예요.</p>`; },
       r:`실제 몸은 두 방식을 섞어 균형을 맞춰요. 깨지면 줄기세포가 모자라거나 넘쳐요.`,
       hud:S=>{ const [s,w]=stem(S.md,S.nd); return [["줄기세포",num(s)+"개"],["일꾼 세포",num(w)+"개",1]]; },
       scene:S=>{ const [s,w]=stem(S.md,S.nd), B=[], L=[]; seq(Math.min(20,s),i=>B.push(cel("s"+i,-290+(i%5)*54,-90+Math.floor(i/5)*54,{w:44,d:44,h:24,m:"sun"}))); seq(Math.min(24,w),i=>B.push(cel("w"+i,40+(i%6)*52,-90+Math.floor(i/6)*54,{w:44,d:44,h:24,m:"acc"})));
         L.push(tg("sl",-218,-135,0,`줄기세포 ${num(s)}개`,{dy:0,tone:"sun"}),tg("wl",150,-135,0,`일꾼 ${num(w)}개`,{dy:0,tone:"mute"}));
         return {B,L,W:[{p:[[-60,-20,4],[10,-20,4]],tone:"sun",arrow:1}],V:[[-300,-150,0],[300,100,40]]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"다 큰 세포를 어린 세포로 되돌려요",legend:"넣은 네 가지 유전자를 O, S, K, M으로 줄여 적었어요.",
       b:`<p>2006년 야마나카 교수팀은 피부 세포에 <b>유전자 네 가지</b>를 넣어 어린 줄기세포(<b>iPS 세포</b>)로 되돌렸어요.</p>`,
       c:S=>ctl(range("넣은 유전자","ip",S.ip,0,4,1,S.ip+"가지","0","4"))+`<p>${S.ip===0?"피부 세포예요. 아직 아무것도 넣지 않았어요.":S.ip<4?`${S.ip}가지를 넣었어요. 아직 어린 세포로 돌아가지 못했어요.`:"네 가지를 모두 넣자 피부 세포가 <b>어린 세포</b>로 돌아갔어요. 여러 종류의 세포가 될 수 있어요."}</p>`,
       r:`이 연구는 2012년 노벨상을 받았어요. 몇 주가 걸리고 되돌아가는 세포는 일부예요. 암 위험을 줄이는 연구가 계속돼요.`,
       hud:S=>[["넣은 유전자",S.ip+" / 4"],["세포 상태",S.ip<4?"피부 세포":"어린 세포 (iPS)",S.ip===4?1:0]],
       scene:S=>{ const skin=cel("sk",-250,0,{w:96,d:96,h:36,m:"violet"}), res=cel("ips",190,0,{w:70+S.ip*14,d:70+S.ip*14,h:36,m:S.ip===4?"sun":S.ip?"teal":"violet",icon:S.ip===4?"star":undefined,c:"#23211d"}), pk=FAC.map((t,i)=>part("pack","f"+i,-60,-90+i*60,{w:44,d:34,h:26,m:i<S.ip?"sun":"off",text:t,fs:16}));
         return {B:[skin,res,...pk],L:[under(skin,"피부 세포"),under(res,S.ip===4?"어린 세포 (iPS)":"변하는 중"),tg("fl",-60,-90,30,"넣는 유전자",{tone:"mute",dy:-40})],W:[{p:[[-190,0,4],[-110,0,4]],tone:"road",arrow:1},{...link(pk[1],res,{at:90}),tone:"sun",flow:S.ip===4?go2(1.4,"sun"):null}],V:[[-300,-130,0],[250,130,60]]}; }},
      {n:"길러 쓰기",k:"직접 해보기",h:"접시 위에서 작은 장기 모형을 키워요",legend:"작은 장기 모형(오가노이드)은 보통 몇 mm 이하예요.",
       b:`<p>줄기세포를 접시에서 키우면 장기를 닮은 <b>작은 모형</b>이 생겨요. 어디에 쓰는지 골라 봐요.</p>`,
       c:S=>ctl(picks("쓰임","us",USE,S.us))+`<p>${["약이 듣는지 사람 몸에 쓰기 전에 모형에서 먼저 살펴봐요.","환자의 세포로 모형을 만들어 병이 어떻게 생기는지 들여다봐요.","환자에게 옮겨 심어 망가진 곳을 대신해요. 피를 만드는 줄기세포 이식처럼 쓰이는 것도 있지만, 대부분은 아직 연구 중이에요."][S.us]}</p>`,
       r:`모형은 진짜 장기만큼 크지도 복잡하지도 않아요. 피가 흐르는 길이 없어서 크게 자라기 어려워요.`,
       hud:S=>[["쓰임",USE[S.us]],["지금 수준",["연구와 약 개발에 쓰여요","연구에 널리 쓰여요","일부만 쓰이고 대부분 연구 중"][S.us],1]],
       scene:S=>{ const dish=part("pad","dish",-250,0,{w:130,d:130,h:8,m:"steel"}), st=[[-275,-15],[-225,-15],[-250,25]].map(([x,y],i)=>cel("ds"+i,x,y,{w:40,d:40,h:20,z:8,m:"sun"})), og=[[0,0,0],[-26,-6,0],[26,-6,0],[0,26,0],[0,-26,0],[-13,10,20],[13,-10,20]].map(([x,y,z],i)=>cel("og"+i,-20+x,y,{w:44,d:44,h:26,z,m:"white"})), out=[part("pack","o",200,0,{w:70,d:50,h:46,m:"sun",text:"약",fs:22}),part("monitor","o",200,0,{icon:"search",c:"#fff"}),part("person","o",200,0,{w:50,d:50,h:84})][S.us];
         return {B:[dish,...st,...og,out],L:[under(dish,"접시의 줄기세포"),tg("ol",-20,0,60,"작은 장기 모형",{tone:"sun"}),under(out,USE[S.us])],W:[{p:[[-170,0,4],[-90,0,4]],tone:"road",arrow:1},{p:[[50,0,4],[135,0,4]],tone:"road",arrow:1}],V:[[-330,-90,0],[260,90,100]]}; }},
      {n:"지켜야 할 선",k:"직접 해보기",h:"세 칸이 모두 맞아야 해요",legend:"나라마다 규칙이 달라요. 일반적인 원칙만 보여 줘요.",
       b:`<p>치료는 <b>안전</b>이 확인되고, <b>동의</b>를 받고, <b>허가</b>를 거쳐야 해요. 세 칸을 봐요.</p>`,
       c:S=>ctl(picks("어떤 일일까요?","cs",CASE.map(c=>c[0]),S.cs))+`<p><b>${CASE[S.cs][1].every(Boolean)?"세 칸이 모두 맞아요.":"지켜야 할 선을 넘어요."}</b> ${CASE[S.cs][2]}</p>`,
       r:`허가 없는 줄기세포 시술은 피해가 보고됐어요. 승인된 임상시험인지 확인해요.`,
       hud:S=>[["확인한 칸",CASE[S.cs][1].filter(Boolean).length+" / 3"],["결과",CASE[S.cs][1].every(Boolean)?"괜찮아요":"안 돼요",CASE[S.cs][1].every(Boolean)?0:1]],
       scene:S=>{ const ok=CASE[S.cs][1], all=ok.every(Boolean), cs=ok.map((o,i)=>part("chip","g"+i,-80,-130+i*130,{w:80,d:80,h:26,m:o?"green":"bad",icon:o?"check":"x",c:"#fff"})), gate=part("safe","gate",230,0,{icon:all?"check":"lock",m:all?"green":"bad"});
         return {B:[...cs,gate],L:[...cs.map((c,i)=>under(c,GATES[i],{tone:ok[i]?"ok":"bad"})),under(gate,all?"열려요":"닫혀요",{tone:all?"ok":"bad"})],W:cs.map((c,i)=>({...link(c,gate),tone:ok[i]?"road":"cut"})),V:[[-150,-190,0],[290,190,90]]}; }}
    ]};
  return L;
})();

/* ───────── 4. DNA 읽기 ───────── */
const L4=(()=>{
  const T="GATTACAGCA", CMP={A:"T",T:"A",G:"C",C:"G"}, TONE={A:"acc",T:"sun",G:"dark",C:""}, CHIP={A:"acc",T:"sun",G:"steel",C:"white"};
  const TARGET="GATTACAGTCCGATT", READS=[0,1,2,3].map(k=>TARGET.slice(3*k,3*k+6)), SHUF=[2,0,3,1];
  const MC=[["손으로 읽기",1e3],["초기 기계 1대",1e6],["요즘 기계 1대",1e11]], G=3.1e9;
  const dur=d=>{ const s=d*86400; return s<60?Math.round(s)+"초":s<3600?Math.round(s/60)+"분":s<86400?"약 "+fx1(s/3600)+"시간":d<365?"약 "+fx1(d)+"일":d<3650?"약 "+fx1(d/365)+"년":"약 "+big(d/365)+"년"; };
  const PE=[[.01,"99%"],[.001,"99.9%"],[.0001,"99.99%"]];
  const wrong=(n,p)=>{ let s=0, c=1; for(let k=0;k<=n;k++){ if(k>0) c=c*(n-k+1)/k; if(k>=Math.floor(n/2)+1) s+=c*p**k*(1-p)**(n-k); } return s; };
  const fmtP=P=>P>=.01?pct(P):P<1e-12?"1조 분의 1보다 작아요":`약 ${big(1/P)}분의 1`;
  const LEN=[1e3,1e4,1e5,1e6,1e8,G], RATE=[.001,.012], PAIR=["모르는 두 사람","사람과 침팬지"];
  const ticks=(()=>{ const r=rng(9); return seq(12,()=>r()).sort((a,b)=>a-b); })();
  const CARD=[["혈액형 (ABO)",3,"한 유전자의 종류로 거의 정해져서 DNA를 읽으면 알 수 있어요."],["겸상 적혈구 글자가 있나요?",3,"그 글자가 있는지는 확실히 알 수 있어요. 병의 심한 정도는 사람마다 달라요."],["키",2,"유전의 영향이 크지만 여러 유전자와 영양이 섞여서 DNA만으로 정확히 맞히진 못해요."],["나중에 당뇨병에 걸릴까?",2,"유전자는 확률만 알려 줘요. 식사와 운동 같은 생활도 크게 영향을 줘요."],["성격과 재능",1,"DNA의 영향이 있다고 알려졌지만, 읽어서 한 사람의 성격을 알 수는 없어요."]], LV=["거의 못 알려 줘요","확률만 알려 줘요","확실히 알려 줘요"];
  const REL=[["부모",1/2],["형제 자매",1/2],["조부모",1/4],["사촌",1/8]], RC=[["병원 (진료)","check","green","치료에 쓰고 비밀을 지켜요."],["연구 (동의 후)","key","sun","동의서에 적힌 목적에만 써요."],["보험·회사","lock","bad","차별에 쓰면 안 돼요."]];
  const start=()=>({rd:0,asm:[],msg:"",nx:-1,mc:2,cv:30,pe:0,nr:5,pr:0,lv:3,cd:0,rl:0,rc:0});
  const L={id:"seq",title:"DNA 읽기",sub:"글자를 어떻게 읽고, 읽은 정보로 무엇을 알 수 있고, 어떤 선을 지켜야 할까요?",legend:EX,key:"유전체 해독 염기서열 차세대 시퀀싱 개인 정보 유전 정보",
    init:()=>({step:0,...start()}),enter:S=>{ },acts:{rs:S=>{ S.asm=[]; S.msg=""; S.nx=-1; }},
    changed:(S,k)=>{ if(k!=="nx") return; const i=SHUF[S.nx], a=S.asm; S.nx=-1; if(a.includes(i)) S.msg="이미 붙인 조각이에요."; else if(!a.length&&i!==0) S.msg="그 조각 앞에 이어질 조각이 있어요. 맨 앞 조각부터 찾아봐요."; else if(a.length&&i!==a.at(-1)+1) S.msg=`뒤쪽 세 글자 ${READS[a.at(-1)].slice(3)}와 앞쪽 세 글자가 겹치는 조각이 아니에요.`; else { a.push(i); S.msg=a.length===4?"":"맞아요! 겹치는 세 글자를 한 번만 적어요."; } },
    goals:[["한 글자씩 읽는 원리",0],["조각을 이어 붙이기",1],["읽는 데 걸리는 시간",2],["겹쳐 읽어 정확하게",3],["두 사람의 차이",4],["알려 주는 것과 못 알려 주는 것",5],["개인 정보로서의 유전 정보",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"한 글자씩",k:"직접 해보기",h:"붙을 때마다 불빛이 번쩍해요",legend:"원리를 설명하려고 열 글자로 줄여 그렸어요.",
       b:`<p>읽는 기계는 가닥에 새 글자를 하나씩 붙여요. 글자마다 <b>다른 색 불빛</b>이 번쩍하고, 카메라가 색으로 글자를 알아봐요.</p>`,
       c:S=>ctl(range("읽은 글자 수","rd",S.rd,0,10,1,S.rd+"개","0","10"))+`<p>${S.rd?`${S.rd}번째 틀 글자 ${T[S.rd-1]}에 <b>${CMP[T[S.rd-1]]}</b>가 붙었어요. 불빛 색을 보고 글자를 읽어요.`:"아직 아무것도 붙지 않았어요. 오른쪽으로 밀어 보세요."}</p>`,
       r:`글자마다 다른 색 표지를 단 재료를 한 번에 하나씩 붙이는 방식이 널리 쓰여요. 이 방식을 합성하며 읽기라고 해요.`,
       hud:S=>[["읽은 글자",S.rd+" / 10"],["읽어 낸 글자",S.rd?[...T].slice(0,S.rd).map(c=>CMP[c]).join(""):"–",1]],
       scene:S=>{ const B=[], c=S.rd?CMP[T[S.rd-1]]:null; [...T].forEach((ch,i)=>{ B.push(ltr("t"+i,ch,-250+i*46,-60,"dark",40)); if(i<S.rd) B.push(ltr("n"+i,CMP[ch],-250+i*46,-14,TONE[CMP[ch]],40,{grow:1})); });
         const cam=part("chip","cam",250,-37,{w:76,d:76,h:26,m:c?CHIP[c]:"off",text:c||"?",fs:30});
         return {B:[...B,cam],L:[tg("tl",-310,-60,12,"읽을 가닥",{dy:-4,tone:"mute"}),under(cam,c?"방금 번쩍한 색":"기다리는 중",{tone:c?"sun":"mute"})],W:S.rd?[{p:[[-250+(S.rd-1)*46+20,30,4],[192,-37,4]],tone:"sun",arrow:1}]:[],V:[[-320,-100,0],[300,40,60]]}; }},
      {n:"조각 맞추기",k:"직접 해보기",h:"겹치는 글자를 찾아 이어 붙여요",legend:"열다섯 글자를 여섯 글자 조각 넷으로 줄여 그렸어요.",
       b:`<p>기계는 긴 DNA를 짧은 <b>조각</b>으로 읽어요. 앞 조각 끝과 <b>겹치는</b> 조각을 찾아 이어 붙이면 긴 서열이 돼요.</p>`,
       c:S=>ctl(picks("다음에 붙일 조각","nx",SHUF.map(i=>READS[i]),S.nx)+GAP+act("rs","처음부터",1))+`<p>${S.asm.length===4?`다 맞췄어요! 겹치는 곳을 한 번씩만 적으면 <b>${TARGET}</b>이에요.`:S.msg||"맨 앞 조각부터 골라 보세요. 이어질 조각은 앞 조각의 뒤쪽 세 글자와 겹쳐요."}</p>`,
       r:`같은 글자가 되풀이되는 곳에서는 겹침이 여러 곳에 맞아서 퍼즐이 어려워요. 사람 DNA에는 되풀이가 많아요.`,
       hud:S=>[["붙인 조각",S.asm.length+" / 4"],["이어 붙인 서열",S.asm.length?TARGET.slice(0,3*S.asm.at(-1)+6):"–",1]],
       scene:S=>{ const B=[], used=new Set(S.asm); SHUF.forEach((ri,row)=>[...READS[ri]].forEach((ch,i)=>B.push(ltr(`p${ri}_${i}`,ch,-100+i*34,-185+row*44,used.has(ri)?"ghost":TONE[ch]||"acc",30))));
         seq(15,c=>{ const done=S.asm.length&&c<3*S.asm.at(-1)+6; B.push(done?ltr("a"+c,TARGET[c],-225+c*30,60,S.asm.some((r,q)=>q&&c>=3*r&&c<3*r+3)?"sun":"acc",28):ltr("a"+c,"",-225+c*30,60,"ghost thin",28,{h:4})); });
         return {B,L:[tg("al",-60,140,0,"이어 붙인 DNA",{dy:0,tone:"mute"})],V:[[-250,-200,0],[240,170,40]]}; }},
      {n:"걸리는 시간",k:"직접 해보기",h:"읽는 데 얼마나 걸릴까요?",legend:"기계의 읽는 속도는 설명을 위한 예시예요.",
       b:`<p>사람 DNA는 한 벌이 약 <b>31억 글자</b>예요. 정확히 읽으려고 한 글자를 여러 번 겹쳐 읽어요.</p>`,
       c:S=>{ const N=G*S.cv, d=N/MC[S.mc][1]; return ctl(picks("읽는 방법","mc",MC.map(m=>m[0]),S.mc)+GAP+range("겹쳐 읽는 횟수","cv",S.cv,1,60,1,S.cv+"번","1번","60번"))+`<p>${big(N)}글자 ÷ 하루 ${big(MC[S.mc][1])}글자 = <b>${dur(d)}</b>이에요.</p>`; },
       r:`인간 유전체 사업은 1990년에 시작해 2003년에 끝났어요. 지금은 하루쯤 걸려요.`,
       hud:S=>[["읽을 글자",big(G*S.cv)+"개"],["걸리는 시간",dur(G*S.cv/MC[S.mc][1]),1]],
       scene:S=>{ const N=G*S.cv, B=MC.map((m,i)=>part("bar","m"+i,-170+i*150,0,{h:Math.max(10,(Math.log10(N/m[1])+3)*17),m:i===S.mc?"sun":"steel",grow:1})), db=part("db","gen",-310,0,{w:70,d:70,h:70,m:"violet"});
         return {B:[db,...B],L:[under(db,"사람 DNA 31억 글자"),...B.map((b,i)=>above(b,dur(N/MC[i][1]),{tone:i===S.mc?"sun":"mute"})),...B.map((b,i)=>under(b,["손으로","초기 기계","요즘 기계"][i]))],V:[[-330,-60,0],[300,60,220]]}; }},
      {n:"정확도",k:"직접 해보기",h:"겹쳐 읽으면 한두 번 틀려도 괜찮아요",legend:"틀린 읽기는 눈에 띄도록 일부러 넣어 그렸어요. 확률은 실제 계산이에요.",
       b:`<p>읽기는 가끔 틀려요. 같은 자리를 여러 번 읽어 <b>다수결</b>로 정하면 틀릴 확률이 확 줄어요.</p>`,
       c:S=>{ const P=wrong(S.nr,PE[S.pe][0]); return ctl(picks("한 번 읽을 때 정확도","pe",PE.map(p=>p[1]),S.pe)+GAP+range("겹쳐 읽은 수","nr",S.nr,1,31,1,S.nr+"번","1번","31번"))+`<p>${S.nr===1?"한 번만 읽으면 그대로 믿어야 해요.":`절반보다 많이 틀려야 결과가 틀려요.`} 한 글자가 틀릴 확률은 <b>${fmtP(P)}</b>, 31억 글자 중 틀린 글자는 ${3.1e9*P<.01?"<b>거의 없어요</b>":`약 <b>${big(3.1e9*P)}개</b>예요`}.</p>`; },
       r:`실제 읽기 오류는 아무 글자로나 퍼지지 않고 같은 틀린 글자로 몰리는 일이 드물어서, 이 계산은 넉넉하게 잡은 값이에요.`,
       hud:S=>{ const P=wrong(S.nr,PE[S.pe][0]); return [["겹쳐 읽음",S.nr+"번"],["한 글자가 틀릴 확률",fmtP(P)],["전체에서 틀린 글자",3.1e9*P<.01?"거의 없음":"약 "+big(3.1e9*P)+"개",1]]; },
       scene:S=>{ const n=S.nr, w=Math.min(Math.floor((n-1)/2),Math.ceil(n/10)), r=rng(40+n), B=[]; seq(n,i=>{ const bad=i<w; B.push(ltr("r"+i,bad?"GCT"[Math.floor(r()*3)]:"A",-250+(i%8)*38,-80+Math.floor(i/8)*38,bad?"bad":"acc",32)); });
         const con=ltr("con","A",150,-40,"sun",72); return {B:[...B,con],L:[tg("rl",-120,-110,12,`읽기 ${n}개`,{tone:"mute",dy:-30}),above(con,"다수결 결과",{tone:"sun"})],W:[{p:[[40,-30,4],[130,-30,4]],tone:"sun",arrow:1}],V:[[-270,-110,0],[240,100,50]]}; }},
      {n:"두 사람 비교",k:"직접 해보기",h:"사람끼리는 1,000글자에 한 글자쯤 달라요",legend:"글자 하나씩 바뀐 곳만 센 어림값이에요. 위 막대는 1,000글자예요.",
       b:`<p>두 사람의 DNA를 나란히 놓고 읽으면 <b>99.9%</b>가 같아요. 달라진 곳은 아주 작은 비율이지만 글자 수가 많아 개수는 커요.</p>`,
       c:S=>{ const d=LEN[S.lv]*RATE[S.pr]; return ctl(picks("누구와 비교하나요?","pr",PAIR,S.pr)+GAP+range("비교하는 글자 수","lv",S.lv,0,5,1,big(LEN[S.lv])+"글자","1천","31억"))+`<p>${big(LEN[S.lv])}글자 × ${fx1(RATE[S.pr]*100)}% = <b>${d<1?"1곳도 안 돼요":big(d)+"곳"}</b>이 달라요.</p>`; },
       r:`침팬지와 달라지는 곳은 끼거나 빠진 곳까지 세면 4% 안팎이에요. 두 사람 사이의 차이가 약 0.1%라는 값도 연구마다 조금씩 달라요.`,
       hud:S=>[["다른 글자의 비율","약 "+fx1(RATE[S.pr]*100)+"%"],[big(LEN[S.lv])+"글자 중",big(LEN[S.lv]*RATE[S.pr])+"곳",1]],
       scene:S=>{ const k=S.pr?12:1, bar={id:"bar",x:-240,y:-20,z:0,w:540,d:40,h:14,tone:""}, tk=seq(k,i=>({id:"tk"+i,x:-240+ticks[i]*530,y:-20,z:14,w:6,d:40,h:26,tone:"bad"})), me=part("person","me",-290,-60,{w:40,d:40,h:70}), ot=part("person","ot",-290,60,{w:40,d:40,h:70,m:S.pr?"green":"sun"});
         return {B:[bar,...tk,me,ot],L:[tg("ml",-290,-60,76,"나",{dy:-6,tone:"mute"}),tg("ol",-290,60,76,S.pr?"침팬지":"다른 사람",{dy:-6,tone:"mute"}),above({...bar,id:"bar2"},`1,000글자 중 ${k}곳이 달라요`,{tone:"bad",dy:-60})],V:[[-330,-90,0],[310,90,90]]}; }},
      {n:"알 수 있는 것",k:"직접 해보기",h:"읽는다고 모든 것을 알지는 못해요",legend:"DNA가 알려 주는 정도를 세 칸으로만 나누어 보여 줘요.",
       b:`<p>DNA에는 <b>설계도의 글자</b>가 적혀 있어요. 하지만 몸은 환경과 생활에도 영향을 받아서, 알 수 있는 정도가 서로 달라요.</p>`,
       c:S=>ctl(picks("무엇이 궁금한가요?","cd",CARD.map(c=>c[0]),S.cd))+`<p><b>${LV[CARD[S.cd][1]-1]}.</b> ${CARD[S.cd][2]}</p>`,
       r:`‘확률만’ 아는 것도 쓸모가 있어요. 생활을 바꿔 위험을 줄일 수 있는 병이 많아요. 다만 결과는 해석이 필요해요.`,
       hud:S=>[["궁금한 것",CARD[S.cd][0]],["DNA로 알 수 있는 정도",LV[CARD[S.cd][1]-1],1]],
       scene:S=>{ const lv=CARD[S.cd][1], doc=part("doc","rs",-260,0,{w:60,d:26,h:90}), B=[1,2,3].map((v,i)=>part("bar","lv"+i,-70+i*130,0,{h:30+i*55,m:v===lv?"sun":"steel",w:80,d:70,grow:1}));
         return {B:[doc,...B],L:[under(doc,"DNA 검사 결과지"),...B.map((b,i)=>under(b,LV[i],{tone:i+1===lv?"sun":"mute",dy:52}))],W:[{...link(doc,B[lv-1],{at:-150}),flow:go2(1.4,"sun")}],V:[[-300,-80,0],[270,80,160]]}; }},
      {n:"개인 정보",k:"직접 해보기",h:"내 DNA는 가족의 정보이기도 해요",legend:"가족과 같은 글자를 나누는 평균 비율이에요.",
       b:`<p>유전 정보는 가족과 <b>나눠 가진</b> 정보예요. 내 결과가 나가면 가족의 정보도 일부 짐작돼요.</p>`,
       c:S=>ctl(picks("가족","rl",REL.map(r=>r[0]),S.rl)+GAP+picks("내 정보를 받는 곳","rc",RC.map(r=>r[0]),S.rc))+`<p>${REL[S.rl][0]}과는 평균 <b>${pct(REL[S.rl][1])}</b>를 나눠 가져요. ${RC[S.rc][0].split(" ")[0]}: ${RC[S.rc][3]}</p>`,
       r:`검사 전에 정보가 어디에 쓰이고 얼마나 보관되는지 확인해요. 차별을 법으로 막는 나라도 있어요.`,
       hud:S=>[[REL[S.rl][0]+"과 나눔",pct(REL[S.rl][1]),1],["받는 곳",RC[S.rc][0]]],
       scene:S=>{ const me=part("person","me",-260,-60,{w:44,d:44,h:76}), rl=part("person","rl",-260,70,{w:44,d:44,h:76,m:"violet"}), bar=part("bar","sh",-60,70,{h:Math.max(6,REL[S.rl][1]*180),m:"violet",grow:1,w:60,d:50}), [,ic,m]=RC[S.rc], door=part("safe","dr",220,-20,{icon:ic,m});
         return {B:[me,rl,bar,door],L:[above(me,"나"),under(rl,REL[S.rl][0]),above(bar,pct(REL[S.rl][1]),{tone:"sun"}),under(bar,"같은 글자"),under(door,RC[S.rc][0],{tone:S.rc===2?"bad":"mute"})],W:[{...link(me,door,{at:80}),tone:S.rc===2?"cut":"road",flow:S.rc===2?null:go2(1.5,S.rc?"sun":"green")}],V:[[-300,-120,0],[270,130,100]]}; }}
    ]};
  return L;
})();

/* ───────── 기존 레슨에 이어 붙이는 단계: 세포가 둘로 ───────── */
{
  const YS=[-105,-35,35,105], col=i=>i%2?"sun":"acc", NM=["동물 세포","식물 세포"];
  more(KEEP["divide"],{init:{sp:0,pu:0,pk2:0,dv:5},goals:[["방추사가 당기는 힘",0],["동물과 식물의 나누기",1]],steps:[
    {n:"방추사",k:"직접 해보기",h:"실이 당기는 쪽으로 염색체가 가요",legend:"염색체 4개짜리 세포예요. 방추사는 몇 가닥만 그렸어요.",
     b:`<p>가운데에 줄 선 염색체에는 양쪽에서 <b>방추사</b>가 붙어요. 방추사가 짧아지면서 베낀 두 가닥을 반대쪽으로 끌고 가요.</p>`,
     c:S=>ctl(range("당긴 정도","pu",S.pu,0,10,1,S.pu*10+"%","줄 선 때","다 갈라짐")+GAP+picks("방추사","sp",["모두 붙었어요","하나가 끊겼어요"],S.sp))+`<p>${S.sp?(S.pu<10?"방추사 하나가 끊겨서 그 염색체는 가운데에서 움직이지 못해요.":"끊긴 염색체가 한쪽으로만 끌려가면 한 세포는 <b>5개</b>, 다른 세포는 <b>3개</b>를 받아요."):S.pu?`방추사가 짧아지며 두 가닥을 양쪽으로 당겨요. ${S.pu*10}% 갔어요.`:"염색체가 한 줄로 서고, 양쪽에서 방추사가 하나씩 붙었어요."}</p>`,
     r:`원래는 M기 검문소가 염색체가 모두 붙었는지 확인한 뒤에야 당기기 시작해요. 확인을 못 하면 수가 틀린 세포가 생겨요.`,
     hud:S=>[["당긴 정도",S.pu*10+"%"],["두 세포가 받는 염색체",S.pu<10?"가는 중":S.sp?"5개와 3개":"4개씩",1]],
     scene:S=>{ const p=S.pu, B=[cel("dv",0,0,{w:400,d:290,h:20,nuc:0}),dsc("pl",-185,0,12,0,16,"dark"),dsc("pr",185,0,12,0,16,"dark")], W=[], L=[];
       YS.forEach((y,i)=>{ const stuck=S.sp&&i===2;
         if(!p||stuck){ B.push(chr("k"+i,0,y,{h:50,m:stuck?"bad":col(i),dup:1,z:10})); W.push({p:[[-185,0,14],[-8,y,24]],tone:"mute"},stuck?{p:[[185,0,14],[185+(0-185)*.4,y*.4,16]],tone:"bad"}:{p:[[185,0,14],[8,y,24]],tone:"mute"}); }
         else { const d=8+p*15; B.push(chr(`k${i}a`,-d,y,{h:50,m:col(i),dup:0,z:10}),chr(`k${i}b`,d,y,{h:50,m:col(i),dup:0,z:10})); W.push({p:[[-185,0,14],[-d-4,y,24]],tone:"mute"},{p:[[185,0,14],[d+4,y,24]],tone:"mute"}); } });
       L.push(tg("ls",-185,0,34,"방추사의 한쪽 끝",{dy:-14,tone:"mute"}),tg("lr",185,0,34,"반대쪽 끝",{dy:-14,tone:"mute"})); if(S.sp) L.push(tg("lc",0,35,70,"끊긴 방추사",{tone:"bad",dy:-20}));
       return {B,W,L,V:[[-210,-150,0],[210,150,60]]}; }},
    {n:"식물 세포",k:"직접 해보기",h:"조여서 가르기와 벽 쌓아 가르기",legend:"세포 안 구조는 줄여서 그렸어요.",
     b:`<p>동물 세포는 가운데를 <b>조여서</b> 둘로 가르고, 단단한 벽이 있는 식물 세포는 가운데에 <b>새 벽</b>을 쌓아 둘로 가르요.</p>`,
     c:S=>ctl(picks("어떤 세포?","pk2",NM,S.pk2)+GAP+range("진행","dv",S.dv,0,10,1,S.dv*10+"%","시작","끝"))+`<p>${S.pk2?(S.dv===0?"핵이 둘로 나뉘기 전이에요.":S.dv<10?"가운데에 새 벽의 재료가 모여 <b>안쪽에서 바깥쪽으로</b> 벽이 자라요.":"새 벽이 옆 벽에 닿아 방이 둘로 나뉘었어요."):(S.dv===0?"아직 한 세포예요.":S.dv<10?"세포막 둘레가 조여서 허리가 잘록해져요.":"조임이 끝나 두 세포로 갈라졌어요.")}</p>`,
     r:`동물 세포는 단백질 고리가 조여 들어요. 식물은 벽이 단단해서 조일 수가 없어서 안에서 벽을 만들어요.`,
     hud:S=>[["방식",S.pk2?"새 벽 쌓기":"조이기"],["진행",S.dv*10+"%",1]],
     scene:S=>{ const p=S.dv/10;
       if(S.pk2){ const w=part("cell4Wall","pw",0,0,{w:320,d:210,h:46,plate:p||undefined}); return {B:[w],L:[above(w,S.dv===10?"새 벽 완성":S.dv?"자라는 새 벽":"식물 세포",{tone:"sun"})],V:[[-170,-110,0],[170,110,60]]}; }
       const a=cel("pa",-p*72,0,{w:250-p*50,d:210-p*30,h:44,pat:"0101"}), b=cel("pb",p*72,0,{w:250-p*50,d:210-p*30,h:44,pat:"0101"});
       return {B:S.dv?[a,b]:[cel("pa",0,0,{w:250,d:210,h:44,pat:"0101"})],L:[tg("pl",0,0,60,S.dv===10?"두 세포":S.dv?"허리가 조여요":"동물 세포",{tone:"sun",dy:-30})],V:[[-170,-130,0],[170,130,60]]}; }}
  ]});
}

/* ───────── 기존 레슨에 이어 붙이는 단계: 유전자 고쳐 쓰기 ───────── */
{
  const EXT=[["몸 밖에서 고치기","꺼낸 혈액 줄기세포를 접시에서 고쳐요."],["몸속에서 고치기","도구를 꺼내기 어려운 목표 장기로 보내요."]];
  const EXTXT=[["점검 없이 돌려주면 잘못 고쳐진 세포도 들어가요.","잘못 자른 곳이 없는지 읽어 보고 잘된 세포만 돌려줘요."],["도구가 엉뚱한 곳에서 일할 수 있고, 한번 들어가면 거두기 어려워요.","적은 양으로 시작해 부작용을 살피며 늘려요."]];
  const RULE=[["환자 세포 치료",0,"그 사람 몸에만 남고, 승인받은 치료예요."],["접시 속 연구",0,"사람에게 쓰지 않고 연구 규칙을 지켜요."],["키 키우기",1,"병 치료와 달라요. 먼저 사회가 논의해요."],["배아 고쳐 출산",2,"후손은 동의할 수 없어요. 많은 나라가 막아요."],["허가 없는 사용",2,"안전이 증명되지 않았어요."]], VD=["허용","조심","금지"];
  more(KEEP["edit"],{init:{ex:0,ck:1,ru:0},goals:[["몸 밖과 몸속에서 고치기",0],["하지 말아야 할 일과 규칙",1]],steps:[
    {n:"몸 안과 밖",k:"직접 해보기",h:"어디서 고치느냐에 따라 달라요",legend:"그림은 이해를 돕도록 단순하게 그렸어요.",
     b:`<p>세포를 꺼내 <b>몸 밖</b>에서 고치거나, 도구를 <b>몸속</b>으로 보내요. 점검 여부도 골라 봐요.</p>`,
     c:S=>ctl(picks("어디서 고치나요?","ex",EXT.map(e=>e[0]),S.ex)+GAP+picks("점검","ck",["안 해요","해요"],S.ck))+`<p>${EXT[S.ex][1]} ${EXTXT[S.ex][S.ck]}</p>`,
     r:`허가된 겸상 적혈구병 치료는 몸 밖에서 고치는 방식이에요. 몸속 방식은 시험 단계가 많아요.`,
     hud:S=>[["방법",EXT[S.ex][0]],["점검",S.ck?"함":"안 함",S.ck?1:0]],
     scene:S=>{ const me=part("person","me",-290,0,{w:44,d:44,h:76}), B=[me], W=[], L=[under(me,"환자")];
       if(!S.ex){ const dish=part("pad","dish",-110,0,{w:110,d:110,h:8,m:"steel"}), cs=[[-130,-18],[-90,-18],[-110,20]].map(([x,y],i)=>cel("ec"+i,x,y,{w:36,d:36,h:20,z:8,m:i===1&&!S.ck?"bad":"sun"})), mon=part("monitor","mn",80,0,{icon:S.ck?"check":"search",c:S.ck?"#5fe08a":"#7cc4ff",st:S.ck?"ok":"busy"});
         B.push(dish,...cs,mon); L.push(under(dish,"몸 밖에서 고쳐요"),under(mon,S.ck?"점검 통과":"점검 없음",{tone:S.ck?"ok":"bad"})); W.push({...link(me,dish),flow:go2(1.4,"sun")},{...link(dish,mon),tone:"road"},{...link(mon,me,{off:56}),flow:go2(1.4,S.ck?"green":"bad")}); }
       else { const tool=part("pack","tl",-110,0,{w:60,d:46,h:44,m:"sun",text:"도구",fs:18}), organ=part("db","og",90,-60,{w:84,d:84,h:80,m:"violet"}), other=part("chip","ot",90,100,{w:70,d:70,h:24,m:S.ck?"off":"bad",icon:"x",c:"#fff"});
         B.push(tool,organ,other); L.push(under(tool,"보내는 도구"),above(organ,"목표 장기",{tone:"sun"}),under(other,S.ck?"조금씩 살펴요":"엉뚱한 곳 위험",{tone:S.ck?"mute":"bad"})); W.push({...link(me,tool),flow:go2(1.4,"sun")},{...link(tool,organ,{at:-20}),flow:go2(1.4,"green")},{...link(tool,other,{at:-20}),tone:S.ck?"cut":"road",flow:S.ck?null:go2(1.6,"bad",1)}); }
       return {B,W,L,V:[[-320,-140,0],[170,150,90]]}; }},
    {n:"규칙",k:"직접 해보기",h:"어디까지 해도 될까요?",b:`<p>할 수 있어도 다 해선 안 돼요. 사례가 <b>허용, 조심, 금지</b> 중 어디인지 봐요.</p>`,
     c:S=>ctl(picks("사례","ru",RULE.map(r=>r[0]),S.ru))+`<p><b>${VD[RULE[S.ru][1]]}.</b> ${RULE[S.ru][2]}</p>`,
     r:`2018년 배아를 고쳐 아기가 태어난 일은 크게 비판받았어요.`,
     hud:S=>[["사례",RULE[S.ru][0]],["판단",VD[RULE[S.ru][1]],1]],
     scene:S=>{ const v=RULE[S.ru][1], B=[0,1,2].map(i=>part("breaker","br"+i,-170+i*170,0,{open:[undefined,2,1][i],w:70,d:44,h:96})), tok=part("pack","tk",-170+v*170,0,{w:44,d:40,h:30,z:110,m:"sun"});
       return {B:[...B,tok],L:[...B.map((b,i)=>under(b,VD[i],{tone:i===v?["ok","sun","bad"][v]:"mute"})),above(tok,"이 사례",{tone:"sun"})],V:[[-250,-60,0],[250,60,150]]}; }}
  ]});
}

return [L1,L2,L3,L4];
})();
