"use strict";
/* ═════════ 3장 차갑게 지키는 길: 콜드 체인 ═════════ */

/* ───────── 새 부품 세 개 ───────── */
// 단열 상자: wall(벽 두께, 그림 픽셀) · open이면 뚜껑 없이 속이 보이고 ice개의 냉매팩이 들어 있어요 · lid 뚜껑 색 · text 앞면 글자
ART.logistics3Cooler=(w,d,h,o)=>{ const m=MAT[o.m||"white"], lm=MAT[o.lid||"acc"], bh=h*.78, wl=Math.min(o.wall||8,Math.min(w,d)*.3); let s=cube(0,0,0,w,d,bh,m)+onF(0,bh*.28,w,bh*.1,d,"rgba(36,48,74,.22)");
  if(o.open){ s+=onT(wl,wl,w-wl*2,d-wl*2,bh,"#b9d3e6")+onT(wl+3,wl+3,w-wl*2-6,d-wl*2-6,bh,"#d7e8f4"); const n=o.ice||0, cw=(w-wl*2-10)/3, cd=(d-wl*2-10)/2; for(let i=0;i<n;i++) s+=cube(wl+5+(i%3)*cw,wl+5+Math.floor(i/3)*cd,bh-9,cw-3,cd-3,9,MAT.white); }
  else s+=cube(-3,-3,bh,w+6,d+6,h-bh,lm)+cube(w*.36,d*.4,h,w*.28,d*.2,5,MAT.steel);
  if(o.text) s+=word(o.text,"F",w/2,d,bh*.5,o.fs||17,o.tc||"#1c2940");
  if(o.st) s+=onF(w*.84,bh*.72,w*.08,bh*.1,d,LED[o.st],'class="n led l0"');
  return s; };
SIZE.logistics3Cooler=[96,80,86];
// 온도 기록 장치: data(0~1 배열)가 작은 화면에 꺾은선으로 보이고, 옆으로 탐침이 나와요
ART.logistics3Logger=(w,d,h,o)=>{ const c={ok:"#2a8f55",busy:"#d9921a",bad:"#d6463a",off:"#6b7280"}[o.st||"ok"], a=o.data; let s=cube(0,0,0,w,d,h,MAT[o.m||"navy"])+onF(w*.1,h*.34,w*.8,h*.54,d,"#d8ecff",'class="k"');
  if(a&&a.length>1) s+=line(a.map((v,i)=>[w*(.16+.68*i/(a.length-1)),d,h*(.4+.4*Math.max(0,Math.min(1,v)))]),c,2.2);
  s+=onF(w*.12,h*.12,w*.14,h*.1,d,LED[o.st||"ok"],'class="n led l0"')+line([[w,d*.4,h*.35],[w+14,d*.4,h*.12],[w+24,d*.8,3]],"var(--outline)",2)+cube(w+21,d*.7,0,6,6,6,MAT.steel);
  return s; };
SIZE.logistics3Logger=[60,40,50];
// 냉장 트럭: open이면 옆문이 열려 어두운 안쪽이 보여요 · m 줄무늬 색 · warm이면 안쪽이 주황빛
ART.logistics3Truck=(w,d,h,o)=>{ const cw=w*.26, bw=w-cw-4, zb=h*.2, th=h*.74, st=MAT[o.m||"acc"][1]; let s=cube(0,0,zb,bw,d,th,MAT.white)+onF(0,zb+th*.55,bw,th*.1,d,st)+cube(bw-18,d*.2,zb+th,14,d*.6,9,MAT.steel);
  s+=cube(bw+4,0,zb,cw,d,th*.72,MAT[o.cab||"sun"])+onR(d*.12,zb+th*.36,d*.76,th*.26,w,"#cfe8ff")+onF(bw+4+cw*.15,zb+th*.38,cw*.5,th*.24,d,"#cfe8ff");
  const x1=bw*.26, x2=bw*.74, z1=zb+th*.1, z2=zb+th*.82;
  if(o.open) s+=onF(x1,z1,x2-x1,z2-z1,d,"#16203a")+(o.warm?onF(x1,z1,x2-x1,z2-z1,d,"rgba(255,150,50,.38)"):"")+pg([[x2,d,z2],[x2+bw*.16,d+20,z2],[x2+bw*.16,d+20,z1],[x2,d,z1]],"#e6ecf3");
  else s+=onF(x1,z1,x2-x1,z2-z1,d,"rgba(36,48,74,.12)",'class="k"')+line([[(x1+x2)/2,d,z1],[(x1+x2)/2,d,z2]],"rgba(36,48,74,.45)",1.4);
  for(const wx of [bw*.2,bw*.8,bw+4+cw*.5]) s+=pg(Array.from({length:14},(_,i)=>[wx+Math.cos(i/14*6.2832)*zb*.95,d,zb*.9+Math.sin(i/14*6.2832)*zb*.95]),"#24304a");
  if(o.text&&!o.open) s+=word(o.text,"F",bw*.5,d,zb+th*.28,o.fs||15,"#1c2940");
  return s; };
SIZE.logistics3Truck=[180,66,92];

/* ───────── 1. 냉동, 냉장, 상온 ───────── */
const COLDZONE=(()=>{
  const ZN=["냉동","냉장","상온"], ZR=["−18℃ 이하","0~10℃","15~25℃"], ZM=["violet","acc","sun"], ZX=[-230,0,230];
  const ITEMS=[["아이스크림","아이스",0,"꽁꽁 얼려 둬야 해요."],["우유","우유",1,"차게 두어야 천천히 상해요."],["쌀","쌀",2,"서늘하고 마른 곳이면 돼요."],["신선한 생선","생선",1,"얼음 가까이 아주 차갑게 둬요."],["백신","백신",1,"보통 냉장 범위예요. 제품 설명서가 먼저예요."],["초콜릿","초콜",2,"서늘한 상온이에요. 더우면 녹아요."]];
  const sp=T=>Math.pow(2.5,(T-5)/10), TS=seq(11,i=>-20+i*5);
  const CH=["산지 냉각","냉장 창고","냉장 트럭","가게 진열대","집 냉장고"], MIX=["집 냉장고","냉장 트럭","산지 냉각","가게 진열대","냉장 창고"];
  const zone=(i,o={})=>part("logistics3Cooler","z"+i,ZX[i],70,{m:ZM[i],lid:ZM[i],text:ZN[i],...o});
  const nodes=f=>[
    part("logistics3Cooler","n0",-320,0,{w:84,d:68,h:72,m:"teal",lid:"teal",open:1,ice:3,...f(0)}),
    part("tower","n1",-160,0,{w:80,d:70,h:100,m:"white",...f(1)}),
    part("logistics3Truck","n2",0,0,{w:140,d:56,h:80,...f(2)}),
    part("logistics3Cooler","n3",160,0,{w:92,d:74,h:80,m:"white",lid:"acc",text:"진열",...f(3)}),
    part("logistics3Cooler","n4",320,0,{w:84,d:70,h:84,m:"white",lid:"acc",text:"냉장고",...f(4)})];
  const right=S=>S.ans.filter((a,i)=>a===ITEMS[i][2]).length;
  return {id:"cold-zones",title:"냉동, 냉장, 상온",sub:"물건마다 지켜 줘야 하는 온도가 달라요.",legend:EX,key:"콜드 체인 냉동 냉장 상온 온도대 세균 예냉",
    init:()=>({step:0,item:0,zone:-1,ans:[-1,-1,-1,-1,-1,-1],t:5,m:0,brk:0,ord:[],err:0}), enter:S=>{ S.ord=[]; S.err=0; },
    changed:(S,k)=>{ if(k==="item") S.zone=S.ans[S.item]; if(k==="zone") S.ans[S.item]=S.zone; },
    acts:{pick:(S,t)=>{ if(t===CH[S.ord.length]) S.ord.push(t); else S.err++; }, reset:S=>{ S.ord=[]; S.err=0; }},
    goals:[["세 온도대",0],["물건을 온도대에",1],["온도와 상하는 속도",2],["녹았다 다시 얼리면",3],["끊기면 뒤도 소용없어요",4],["고리 순서",5],["기준은 달라요",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["온도대","3가지",0]]; if(s===1) return [["맞힌 물건",right(S)+" / 6",1]]; if(s===2) return [["5℃ 대비 속도",S.t<0?"거의 0":sp(S.t).toFixed(1)+"배",1]];
      if(s===3) return [["세균 수",["적어요","늘었어요","늘어난 채"][S.m],S.m?1:0]]; if(s===4) return [["끊긴 고리",S.brk?CH[S.brk-1]:"없음",S.brk?1:0]]; if(s===5) return [["이은 고리",S.ord.length+" / 5",1],["틀린 횟수",S.err+"번",0]]; return [["기준","포장 표시가 먼저",0]]; },
    steps:[
      {n:"세 온도대",k:"개념",h:"차갑기에 따라 세 칸이에요",
       b:`<p>창고는 보통 세 칸으로 나뉘어요. <b>냉동</b>은 꽁꽁 얼리는 칸, <b>냉장</b>은 차갑게만 하는 칸, <b>상온</b>은 방 안 온도예요.</p><p>숫자는 예시예요. 나라와 물건마다 기준이 달라요.</p>`,
       scene:()=>{ const c=[0,1,2].map(i=>zone(i)), p=["아이스크림","우유","쌀"].map((t,i)=>part("pack","e"+i,ZX[i],-60,{w:56,d:40,h:30,m:["white","white","card"][i],text:t,fs:11})); return {B:[...c,...p],L:c.map((b,i)=>under(b,ZR[i],{tone:"sun"}))}; }},
      {n:"짝짓기",k:"직접 해보기",h:"물건을 알맞은 칸에 둬요",
       b:`<p>물건을 하나 고르고 어느 칸에 둘지 눌러 보세요. 맞으면 초록, 틀리면 붉은 상자가 돼요.</p>`,
       c:S=>{ const it=ITEMS[S.item], z=S.zone; return ctl(picks("물건","item",ITEMS.map(i=>i[0]),S.item)+GAP+picks("어느 칸에 둘까요?","zone",ZN,z))+`<p>${z<0?"칸을 눌러 보세요.":z===it[2]?`맞아요. ${it[3]}`:`${josa(it[0],"은","는")} <b>${ZN[it[2]]}</b>이 맞아요. ${it[3]}`}</p>`; },
       r:`백신은 제품마다 보관 범위가 달라요. 여기서는 일반적인 냉장 예시로만 다뤄요.`,
       scene:S=>{ const c=[0,1,2].map(i=>zone(i)), cnt=[0,0,0], B=[], L=[]; ITEMS.forEach((it,i)=>{ const a=S.ans[i]; if(a<0) return; const k=cnt[a]++; B.push(part("pack","it"+i,ZX[a]-46+(k%3)*46,-50-Math.floor(k/3)*50,{w:42,d:40,h:30,m:a===it[2]?"green":"bad",text:it[1],fs:12})); });
         if(S.ans[S.item]<0){ const p=part("pack","it"+S.item,0,-170,{w:56,d:44,h:34,m:"sun",text:ITEMS[S.item][1],fs:13}); B.push(p); L.push(above(p,ITEMS[S.item][0],{tone:"sun"})); }
         return {B:[...c,...B],L:[...c.map((b,i)=>under(b,ZR[i],{tone:"mute"})),...L],V:[[0,-170,40]]}; }},
      {n:"상하는 속도",k:"직접 해보기",h:"차가울수록 천천히 상해요",legend:"곡선은 설명을 위해 만든 예시예요. 10℃ 오를 때 약 2.5배로 잡았어요.",
       b:`<p>세균은 따뜻할수록 빨리 늘어요. 이 예시에서는 <b>10℃가 오르면 약 2.5배</b>예요. 5℃일 때를 1로 놓았어요.</p>`,
       c:S=>ctl(range("보관 온도","t",S.t,-20,30,5,S.t+"℃","−20℃","30℃"))+`<p>${S.t<=-18?"−18℃ 이하에서는 세균이 사실상 늘지 못해요. 그래도 죽은 것은 아니에요.":S.t<0?"얼어붙어 아주 느려져요.":`5℃의 약 <b>${sp(S.t).toFixed(1)}배</b> 빠르게 늘어요. ${S.t<=10?"냉장 범위라 느린 편이에요.":"상온에서는 훨씬 빨라요."}`}</p>`,
       r:`냉동은 세균을 죽이는 것이 아니라 잠재우는 거예요. 녹으면 다시 늘기 시작해요.`,
       scene:S=>{ const B=chart(TS.map(t=>t<0?.1:sp(t)),{sp:54,w:42,d:56,unit:6,id:"g",lag:30,tone:i=>TS[i]===S.t?(S.t>10?"bad":"sun"):TS[i]<=-18?"violet":TS[i]<=10?"acc":"steel"}), k=TS.indexOf(S.t); return {B,L:[above(B[k],S.t<0?`${S.t}℃ 거의 0`:`${S.t}℃ ${sp(S.t).toFixed(1)}배`,{tone:"sun"}),...(k>3?[under(B[0],"−20℃",{tone:"mute"})]:[]),...(k<7?[under(B[10],"30℃",{tone:"mute"})]:[])]}; }},
      {n:"녹았다 얼리면",k:"직접 해보기",h:"다시 얼려도 되돌릴 수 없어요",
       b:`<p>아이스크림이 녹았다가 다시 얼었어요. 겉은 비슷해도 같은 물건일까요? 단계를 눌러 보세요.</p>`,
       c:S=>ctl(picks("무슨 일이 있었나요?","m",["처음 상태","녹았어요","다시 얼렸어요"],S.m))+`<p>${["꽁꽁 얼어 있어요. 세균은 거의 늘지 못해요.","녹는 동안 세균이 늘어요. 시간이 길수록 더 늘어요.","다시 얼려도 늘어난 세균은 그대로예요. 맛과 질감도 달라져요."][S.m]}</p>`,
       r:`상한 정도는 눈으로 알 수 없어요. 개인이 어림으로 판단하지 말고 기준과 절차를 따라요.`,
       scene:S=>{ const m=S.m, c=part("logistics3Cooler","c",-170,30,{m:m===1?"sun":"violet",lid:m===1?"sun":"violet",text:m===1?"상온":"냉동"}), ic=part("pack","ic",-170,-90,m===1?{w:76,d:56,h:10,m:"sun"}:m===2?{w:64,d:48,h:20,m:"steel"}:{w:46,d:40,h:34,m:"white"}), g=part("bar","bac",120,0,{w:60,d:60,h:[6,70,70][m],m:"bad",grow:1}); return {B:[c,ic,g],L:[above(ic,["얼어 있어요","녹았어요","다시 얼었어요"][m],{tone:["ok","sun","bad"][m]}),under(c,["냉동","상온 방치","다시 냉동"][m],{tone:"mute"}),under(g,"세균 수(예시)",{tone:"bad"})]}; }},
      {n:"끊긴 고리",k:"직접 해보기",h:"한 곳이 끊기면 뒤도 소용없어요",
       b:`<p>생산부터 식탁까지 온도를 끊김 없이 지키는 일이 <b>콜드 체인</b>이에요. 고리 하나를 골라 끊어 보세요.</p>`,
       c:S=>ctl(picks("어디서 끊길까요?","brk",["끊김 없음",...CH.slice(0,4)],S.brk))+`<p>${S.brk?`${CH[S.brk-1]}에서 끊겼어요. 지나간 시간은 뒤 고리가 다시 식혀도 되돌릴 수 없어요.`:"다섯 고리가 이어져 온도가 지켜져요."}</p>`,
       scene:S=>{ const k=S.brk?S.brk-1:9, N=nodes(i=>i>=k?{m:"bad",lid:"bad",st:"bad"}:{}); return {B:N,L:N.map((b,i)=>(i%2?above:under)(b,i===k?"여기서 끊김":CH[i],{tone:i>=k?"bad":"mute"})),W:N.slice(0,4).map((b,i)=>({...link(b,N[i+1]),tone:i>=k?"cut":"road",flow:i<k?go2(1.6,"acc",2):null}))}; }},
      {n:"고리 순서",k:"직접 해보기",h:"산지에서 집까지 순서대로",
       b:`<p>물건이 지나가는 순서대로 고리를 눌러요. 첫 고리는 수확하자마자 식히는 곳이에요.</p>`,
       c:S=>{ const left=MIX.filter(t=>!S.ord.includes(t)); return ctl((left.length?`<div class="lb">다음 고리는?</div><div class="picks">${left.map(t=>`<button class="btn pick" type="button" data-run="pick" data-text="${t}">${t}</button>`).join("")}</div>`:"")+act("reset","처음부터",1))+`<p>${S.ord.length===5?"모두 이었어요. 고리가 하나라도 빠지면 체인이 아니에요.":S.err?`순서가 달라요. 지금까지 ${S.err}번 틀렸어요. 다시 생각해 봐요.`:"차가운 길이 이어지는 순서를 떠올려 봐요."}</p>`; },
       scene:S=>{ const N=nodes(i=>i<S.ord.length?{}:{m:"off",lid:"off",st:"off"}); return {B:N,L:N.map((b,i)=>(i%2?above:under)(b,i<S.ord.length?CH[i]:"?",{tone:i<S.ord.length?"sun":"mute"})),W:N.slice(0,4).map((b,i)=>({...link(b,N[i+1]),tone:i<S.ord.length-1?"road":"cut",flow:i<S.ord.length-1?go2(1.6,"acc",2):null}))}; }},
      {n:"기준은 달라요",k:"개념",h:"숫자보다 포장 표시가 먼저예요",
       b:`${table(["물건","예시 보관"],[["냉동 만두","냉동 −18℃ 이하"],["우유","냉장 0~10℃"],["쌀","서늘한 상온"]])}<p>냉장 범위는 나라와 제품마다 달라요. <b>포장 표시</b>를 먼저 따라요.</p>`,
       scene:()=>{ const a=part("logistics3Cooler","k1",-130,40,{text:"냉장",m:"acc",lid:"acc"}), b=part("logistics3Cooler","k2",130,40,{text:"냉장",m:"teal",lid:"teal"}), d=part("doc","dc",0,-90,{w:56,d:22,h:70}); return {B:[a,b,d],L:[under(a,"기준 가: 0~10℃",{tone:"sun"}),under(b,"기준 나: 2~8℃",{tone:"sun"}),above(d,"포장 표시가 먼저",{tone:"ok"})],W:[{...link(d,a),arrow:1},{...link(d,b),arrow:1}]}; }}
    ]};
})();

/* ───────── 2. 온도를 적어 두는 기계 ───────── */
const LOGGER=(()=>{
  const X=t=>-290+t*.4, Z=T=>T*13, LIM=8, DAY=1440, IV=[10,15,30,60,120,240], GS=[120,600];
  const f1=t=>4+.3*Math.sin(t/120)+7*Math.exp(-(((t-625)/18)**2));
  const f2=t=>4.5+5*Math.exp(-(((t-300)/35)**2))+3*Math.exp(-(((t-900)/90)**2));
  const pl=(f,iv=5)=>seq(DAY/iv+1,i=>[X(i*iv),0,Z(f(i*iv))]);
  const smp=(f,iv)=>seq(Math.floor(DAY/iv)+1,i=>[i*iv,f(i*iv)]);
  const axis=()=>({p:[[X(0),0,0],[X(DAY),0,0]],tone:"mute"}), lim=l=>({p:[[X(0),0,Z(l)],[X(DAY),0,Z(l)]],tone:"bad"});
  const hrs=()=>[0,6,12,18,24].map(h=>({id:"h"+h,x:X(h*60),y:0,z:0,dy:24,text:h+"시",tone:"mute"}));
  const over=(f,l)=>{ let n=0, k=0, on=false; for(let t=0;t<=DAY;t++){ const o=f(t)>l; if(o){ n++; if(!on) k++; } on=o; } return [n,k]; };
  const bars=(a,l,id="s")=>a.map(([t,T],i)=>({id:id+i,x:X(t)-2.5,y:-2.5,z:0,w:5,d:5,h:Z(T),tone:(T>l?"bad":"sun")+" thin"}));
  const POS=[["문 쪽",7.6,"문이 열릴 때 가장 먼저 따뜻해져요. 위험을 일찍 알려 줘요."],["가운데",4.5,"평균에 가까워 좋은 기준이지만 문 쪽의 위험은 못 봐요."],["안쪽",3.8,"가장 안정적이라 문제를 가장 늦게 알려 줘요."],["냉기 앞",1.2,"너무 차가워서 물건이 얼 수도 있어요. 물건 있는 곳과 달라요."]];
  const sim6=(al,resp)=>{ const fix=al?100+resp:600; let T=4, peak=4, n=0; const out=[]; for(let t=0;t<=600;t++){ T=t<fix?Math.min(25,4+.04*t):Math.max(4,T-.1); if(T>LIM) n++; peak=Math.max(peak,T); out.push(T); } return {out,peak,n,fix}; };
  const REC=[4.2,4.5,5.1,11.2,9.4,5.3,4.6,4.4], recs=S=>S.ed?REC.map((v,i)=>i===3?6:v):REC, seal=r=>hash(r.join(",")).toString(16).padStart(8,"0");
  const hm=m=>m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:`${m}분`;
  return {id:"temp-logger",title:"온도를 적어 두는 기계",sub:"기록이 있어야 나중에 괜찮았는지 알 수 있어요.",legend:EX,key:"온도 기록 장치 데이터 로거 알림 허용 범위",
    init:()=>({step:0,iv:3,dur:3,when:1,pos:0,lim:8,al:0,resp:30,ed:0}),
    goals:[["온도 기록 장치",0],["기록 간격",1],["끊긴 기록",2],["어디에 달까",3],["그래프로 읽기",4],["알림과 사후 확인",5],["고칠 수 없게 지키기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["적는 것","시간과 온도",0]]; if(s===1){ const a=smp(f1,IV[S.iv]), m=Math.max(...a.map(p=>p[1])); return [["기록 개수",a.length+"개",0],["기록 최고",m.toFixed(1)+"℃",m>LIM?0:1]]; }
      if(s===2) return [["끊긴 시간",S.dur+"시간",1],["기록 개수",smp(f1,30).filter(([t])=>!(S.dur&&t>=GS[S.when]&&t<=GS[S.when]+S.dur*60)).length+"개",0]]; if(s===3) return [["고른 곳",POS[S.pos][0],0],["그곳 온도",POS[S.pos][1]+"℃",1]];
      if(s===4){ const [n,k]=over(f2,S.lim); return [["넘은 시간",n+"분",1],["넘은 구간",k+"번",0]]; } if(s===5){ const a=sim6(S.al,S.resp); return [["가장 높은 온도",a.peak.toFixed(1)+"℃",1],["8℃ 넘은 시간",a.n+"분",0]]; }
      const o=seal(REC), n=seal(recs(S)); return [["확인 번호",n,1],["기록",o===n?"원본":"고쳐짐",o===n?0:1]]; },
    steps:[
      {n:"적는 기계",k:"개념",h:"일정한 간격으로 온도를 적어요",
       b:`<p>온도 <b>기록 장치</b>는 몇 분마다 온도를 재서 시간과 함께 적어 둬요. 상자나 트럭 안에 넣고 나중에 읽어요.</p><p>이 기록이 “그동안 괜찮았다”는 증거가 돼요.</p>`,
       scene:()=>{ const c=part("logistics3Cooler","c",-230,0,{open:1,ice:3,m:"white",wall:9}), g=part("logistics3Logger","lg",-60,0,{data:[.3,.32,.3,.36,.7,.45,.3]}), m=part("monitor","mo",140,0,{data:[.3,.32,.3,.36,.7,.45,.3,.3],st:"busy"}); return {B:[c,g,m],L:[above(c,"냉장 상자"),under(g,"기록 장치"),above(m,"기록 읽기")],W:[link(c,g),{...link(g,m),flow:go2(1.6,"acc",2)}]}; }},
      {n:"간격",k:"직접 해보기",h:"듬성듬성 재면 놓쳐요",
       b:`<p>하루 중 상자가 잠깐 11℃까지 올랐어요. 기록 간격을 바꾸면 이 순간이 <b>기록에 잡힐까요?</b></p>`,
       c:S=>{ const iv=IV[S.iv], a=smp(f1,iv), m=Math.max(...a.map(p=>p[1])), real=over(f1,LIM)[0], est=a.filter(p=>p[1]>LIM).length*iv; return ctl(range("기록 간격","iv",S.iv,0,5,1,iv+"분","촘촘히","듬성듬성"))+`<p>${m>LIM?`선(8℃)을 넘은 것을 <b>잡았어요.</b> 기록으로 어림한 넘은 시간은 ${est}분, 실제는 약 ${real}분이에요.`:`가장 높은 기록이 ${m.toFixed(1)}℃예요. 11℃까지 올랐던 순간이 기록 사이로 <b>빠져나갔어요.</b>`}</p>`; },
       r:`간격이 짧으면 기록이 많아져서 배터리와 저장 공간을 더 써요. 물건이 얼마나 빨리 변하는지에 맞춰 정해요.`,
       scene:S=>{ const a=smp(f1,IV[S.iv]), top=a.reduce((m,p)=>p[1]>m[1]?p:m,a[0]); return {B:bars(a,LIM),W:[axis(),lim(LIM),{p:pl(f1,10),tone:"mute"},{p:a.map(([t,T])=>[X(t),0,Z(T)]),tone:"sun"}],L:[...hrs(),{id:"rk",x:X(top[0]),y:0,z:Z(top[1]),dy:-26,text:`기록 최고 ${top[1].toFixed(1)}℃`,tone:top[1]>LIM?"bad":"ok"},{id:"tr",x:X(625),y:0,z:Z(11),dy:-58,text:"실제 최고 11.0℃",tone:"mute"}]}; }},
      {n:"끊김",k:"직접 해보기",h:"기록이 빈 시간은 알 수 없어요",
       b:`<p>기계가 꺼지거나 신호가 끊기면 그 시간의 기록이 없어요. 빈 구간은 <b>알 수 없는 시간</b>이에요.</p>`,
       c:S=>{ const st=GS[S.when], hit=S.dur>0&&625>=st&&625<=st+S.dur*60; return ctl(range("끊긴 시간","dur",S.dur,0,8,1,S.dur+"시간","없음","8시간")+picks("끊긴 때","when",["한밤중 2시부터","낮 10시부터"],S.when))+`<p>${!S.dur?"끊김 없이 기록됐어요.":hit?"이 끊김 안에는 <b>실제로 11℃까지 오른 순간</b>이 있었어요. 기록만 봐서는 몰라요.":"이 시간은 다행히 멀쩡했지만, 기록이 없으면 확신할 수 없어요. 보통 ‘확인 필요’로 봐요."}</p>`; },
       scene:S=>{ const st=GS[S.when], en=st+S.dur*60, a=smp(f1,30).filter(([t])=>!(S.dur&&t>=st&&t<=en)), seg=S.dur?[a.filter(p=>p[0]<st),a.filter(p=>p[0]>en)]:[a], W=[axis(),lim(LIM),...seg.filter(s=>s.length>1).map(s=>({p:s.map(([t,T])=>[X(t),0,Z(T)]),tone:"sun"}))], B=bars(a,LIM);
         if(S.dur) B.push({id:"gx",x:X(st),y:-12,z:0,w:S.dur*60*.4,d:24,h:Z(12),tone:"ghost"}); return {B,W,L:[...hrs(),...(S.dur?[{id:"gp",x:X(st+S.dur*30),y:0,z:Z(13),dy:-14,text:`기록 없음 ${S.dur}시간`,tone:"bad"}]:[])]}; }},
      {n:"붙일 곳",k:"직접 해보기",h:"상자 안 어디에 달까요?",
       b:`<p>같은 상자 안에서도 온도가 달라요. 문 쪽은 따뜻하고, 냉기가 나오는 곳 앞은 차가워요. 기록 장치를 <b>어디에</b> 달까요?</p>`,
       c:S=>ctl(picks("붙이는 곳","pos",POS.map(p=>p[0]),S.pos))+`<p>${POS[S.pos][0]}: <b>${POS[S.pos][1]}℃</b>. ${POS[S.pos][2]}</p>`,
       r:`가장 따뜻한 곳과 가장 차가운 곳에 함께 달거나, 여러 개를 달아 비교해요.`,
       scene:S=>{ const t=part("logistics3Truck","tk",-270,0,{w:150,d:56,h:80,open:1}), bs=POS.map((p,i)=>part("bar","b"+i,-90+i*110,0,{w:50,d:50,h:p[1]*14+6,m:p[1]>LIM?"bad":p[1]<2?"violet":"acc",grow:1})), g=part("logistics3Logger","lg",-90+S.pos*110,0,{z:POS[S.pos][1]*14+6,data:[.4,.45,.4,.5,.45]}); return {B:[t,...bs,g],L:[...bs.map((b,i)=>under(b,POS[i][0],{tone:i===S.pos?"sun":"mute"})),...bs.map((b,i)=>above(b,POS[i][1]+"℃",{tone:POS[i][1]>LIM||POS[i][1]<2?"bad":"mute",dy:i===S.pos?-70:-26}))],W:[{p:[[-130,0,Z(LIM)*14/13],[170,0,Z(LIM)*14/13]],tone:"bad"}]}; }},
      {n:"그래프 읽기",k:"직접 해보기",h:"선을 넘은 시간을 읽어요",
       b:`<p>그래프에서 허용 범위 선을 넘은 시간을 읽어요. 선의 높이를 바꾸면 넘은 시간과 구간 수가 달라져요.</p>`,
       c:S=>{ const [n,k]=over(f2,S.lim); return ctl(range("허용 범위 선","lim",S.lim,6,10,.5,S.lim+"℃","낮게","높게"))+`<p>${n?`${S.lim}℃를 넘은 시간은 모두 <b>${hm(n)}</b>이고, 넘은 구간은 <b>${k}번</b>이에요.`:`${S.lim}℃를 넘은 적이 없어요. 그래도 기록이 이어졌는지는 따로 봐요.`}</p>`; },
       r:`허용 범위는 물건과 기준마다 달라요. 같은 그래프도 선이 바뀌면 판정이 바뀔 수 있어요.`,
       scene:S=>{ const a=smp(f2,15); return {B:bars(a,S.lim,"c"),W:[axis(),lim(S.lim),{p:pl(f2,15),tone:"sun"}],L:hrs()}; }},
      {n:"알림",k:"직접 해보기",h:"선을 넘는 순간 알려 줘요",
       b:`<p>나중에 기록을 보면 이미 늦어요. <b>알림</b>은 선을 넘는 즉시 알려 줘요. 밤 10시에 냉각기가 멈췄다고 해 봐요.</p>`,
       c:S=>{ const a=sim6(S.al,S.resp); return ctl(picks("확인 방법","al",["아침 점검","알림 있음"],S.al)+range("알림 뒤 도착까지","resp",S.resp,10,120,10,S.resp+"분","빨리","늦게"))+`<p>${S.al?`100분째 선을 넘어 알림이 울리고, ${S.resp}분 뒤 사람이 와요.`:"아침 8시 점검 때 처음 알았어요."} 가장 높은 온도는 <b>${a.peak.toFixed(1)}℃</b>, 넘은 시간은 <b>${hm(a.n)}</b>이에요.</p>`; },
       scene:S=>{ const a=sim6(S.al,S.resp), v=seq(31,i=>a.out[i*20]), B=chart(v,{sp:19,w:14,d:30,unit:6,id:"al",lag:15,tone:i=>v[i]>LIM?"bad":"acc"}), ph=S.al?[part("phone","ph",-340,-100,{icon:"bell"})]:[]; return {B:[...B,...ph],W:[{p:[[-290,30,LIM*6],[290,30,LIM*6]],tone:"bad"}],L:[under(B[0],"밤 10시",{tone:"mute"}),under(B[15],"새벽 3시",{tone:"mute"}),under(B[30],"아침 8시",{tone:"mute"}),above(B[Math.min(30,Math.round(a.fix/20))],S.al?"사람 도착":"점검",{tone:"sun"})]}; }},
      {n:"바꿀 수 없게",k:"직접 해보기",h:"기록을 고치면 들켜야 해요",legend:"확인 번호는 글자를 숫자로 섞은 예시 계산이에요.",
       b:`<p>기록은 나중에 괜찮았다는 증거라서 <b>바꿀 수 없게</b> 지켜요. 값이 하나만 달라져도 확인 번호가 크게 달라져요.</p>`,
       c:S=>{ const o=seal(REC), n=seal(recs(S)); return ctl(picks("기록을 고친다면?","ed",["그대로 둠","11.2℃를 6.0℃로 고침"],S.ed))+`<p>찍힌 번호 <b>${o}</b><br>지금 계산한 번호 <b>${n}</b></p><p>${o===n?"번호가 같아요. 기록이 그대로예요.":"번호가 달라요. 누군가 고친 흔적이라 이 기록은 믿을 수 없어요."}</p>`; },
       r:`고치는 일이 꼭 필요하면 지우지 않고 ‘누가, 언제, 왜’를 함께 남겨요.`,
       scene:S=>{ const r=recs(S), ok=seal(r)===seal(REC), B=chart(r,{x:-100,sp:62,w:46,d:56,unit:13,id:"rc",lag:25,tone:i=>S.ed&&i===3?"sun":r[i]>LIM?"bad":"acc"}), sf=part("safe","sf",-310,0,{icon:ok?"lock":"x",m:ok?"steel":"bad"}); return {B:[sf,...B],L:[above(sf,ok?"원본 그대로":"번호가 달라요",{tone:ok?"ok":"bad"}),under(sf,"기록 보관"),above(B[3],r[3].toFixed(1)+"℃",{tone:S.ed?"sun":"bad"})]}; }}
    ]};
})();

/* ───────── 3. 단열 상자와 냉매팩으로 버티기 ───────── */
const INSULATE=(()=>{
  const K=.035, LAT=334, DRY=571, IN=4, OUT=30;
  const leak=(s,t,dT)=>K*6*(s/100)**2*dT/(t/100);
  const hours=(kg,lat,w)=>kg*lat*1000/w/3600;
  const KG=[.5,1,1.5,2,2.5,3,3.5,4], TO=seq(11,i=>-10+i*5), L0=leak(40,4,OUT-IN), GOAL=[12,24];
  const hh=h=>h>=48?"48시간 넘게":h.toFixed(1)+"시간";
  const SF=[["뚜껑 꽉 닫은 병","기체가 되며 부풀어 <b>터질 수 있어요.</b> 절대 밀폐하지 않아요."],["틈 있는 스티로폼 상자","기체가 밖으로 <b>빠져나가서</b> 안전해요. 이렇게 포장해요."],["문 닫은 좁은 차 안","이산화탄소가 쌓여 <b>숨쉬기 위험</b>해요. 환기되는 곳에서 다뤄요."]];
  const hot=(y,z=50)=>({p:[[-250,y,z],[-40,y,z]],tone:"bad",arrow:1,flow:go2(1.4,"bad",2)});
  return {id:"insulate",title:"단열 상자와 냉매팩으로 버티기",sub:"새어 들어오는 열보다 냉매가 먹는 열이 많으면 차갑게 버텨요.",legend:EX,key:"단열 냉매팩 드라이아이스 새는 열 보냉 상자 승화",
    init:()=>({step:0,s:40,t:4,kg:2,ref:0,k2:2,sf:0,out:30,t7:4,kg7:2,goal:0}),
    goals:[["열이 새는 길",0],["크기와 두께",1],["얼음이 열을 먹어요",2],["드라이아이스",3],["안전하게 다루기",4],["여름과 겨울",5],["목표 시간 맞추기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["바깥","30℃",0],["상자 안","4℃",0]]; if(s===1) return [["새는 열",leak(S.s,S.t,OUT-IN).toFixed(1)+"W",1]]; if(s===2) return [["열 흡수량",S.kg*LAT+"kJ",0],["버티는 시간",hh(hours(S.kg,LAT,L0)),1]];
      if(s===3) return [["버티는 시간",hh(S.ref?hours(S.k2,DRY,leak(40,4,OUT+78)):hours(S.k2,LAT,L0)),1]]; if(s===4) return [["안전한가요?",S.sf===1?"네":"아니요",S.sf===1?0:1]];
      if(s===5) return [["바깥",S.out+"℃",0],["버티는 시간",S.out<=IN?"얼 수 있어요":hh(Math.min(99,hours(2,LAT,leak(40,4,S.out-IN)))),1]]; const h=hours(S.kg7,LAT,leak(40,S.t7,OUT-IN)); return [["버티는 시간",hh(h),1],["목표",GOAL[S.goal]+"시간",h>=GOAL[S.goal]?0:1]]; },
    steps:[
      {n:"새는 열",k:"개념",h:"열은 따뜻한 곳에서 새어 들어와요",
       b:`<p>열은 따뜻한 곳에서 차가운 곳으로 <b>저절로 새어 들어와요</b>(원리는 열과 냉난방 앱에서 봐요).</p><p>단열 상자는 이 속도를 늦추고, 냉매팩은 들어온 열을 먹어요.</p>`,
       scene:()=>{ const c=part("logistics3Cooler","bx",20,0,{m:"white",open:1,ice:3,wall:9,w:110,d:90,h:96}); return {B:[c],W:[hot(-20),hot(20)],L:[{id:"o",x:-270,y:0,z:50,dy:-20,text:"바깥 30℃",tone:"sun"},above(c,"안 4℃",{tone:"ok"}),under(c,"냉매팩",{tone:"mute"})]}; }},
      {n:"크기와 두께",k:"직접 해보기",h:"크면 더 새고, 두꺼우면 덜 새요",
       b:`<p>새는 열은 <b>겉넓이와 온도 차</b>에 비례하고 단열재가 두꺼울수록 줄어요. 단위는 W(와트)예요.</p>`,
       c:S=>{ const A=6*(S.s/100)**2; return ctl(range("상자 한 변","s",S.s,20,60,10,S.s+"cm","작게","크게")+range("단열재 두께","t",S.t,1,8,1,S.t+"cm","얇게","두껍게"))+`<p>0.035 × ${A.toFixed(2)}㎡ × ${OUT-IN}℃ ÷ ${S.t/100}m = <b>${leak(S.s,S.t,OUT-IN).toFixed(1)}W</b></p>`; },
       r:`0.035는 스티로폼 같은 단열재가 열을 전하는 정도의 예시 값이에요. 물건 자체를 식히는 열은 빼고 계산했어요.`,
       scene:S=>{ const w=40+S.s, c=part("logistics3Cooler","bx",-190,0,{w,d:w*.8,h:w*.85,m:"white",open:1,wall:S.t*2.4}), l=leak(S.s,S.t,OUT-IN), b=part("bar","lk",170,0,{w:60,d:60,h:4+l*.7,m:"bad",grow:1}); return {B:[c,b],L:[under(c,`한 변 ${S.s}cm · 두께 ${S.t}cm`),above(b,`새는 열 ${l.toFixed(1)}W`,{tone:"bad"})]}; }},
      {n:"냉매의 힘",k:"직접 해보기",h:"얼음이 녹으며 열을 먹어요",
       b:`<p>얼음 1kg이 녹을 때 약 <b>334kJ</b>의 열을 먹어요. 버티는 시간은 <b>흡수하는 열 ÷ 새는 열</b>이에요. 상자는 한 변 40cm, 두께 4cm예요.</p>`,
       c:S=>ctl(range("물 얼음 냉매","kg",S.kg,.5,4,.5,S.kg+"kg","0.5kg","4kg"))+`<p>${S.kg}kg × 334kJ = ${S.kg*LAT}kJ. 새는 열 ${L0.toFixed(1)}W로 나누면 <b>약 ${hours(S.kg,LAT,L0).toFixed(1)}시간</b>이에요.</p>`,
       r:`상자를 여닫는 일과 물건 자체의 열은 빼고 단순하게 계산했어요. 실제로는 이보다 짧아요.`,
       scene:S=>{ const c=part("logistics3Cooler","bx",-240,0,{m:"white",open:1,wall:9,ice:Math.min(6,Math.ceil(S.kg*2))}), B=chart(KG.map(k=>hours(k,LAT,L0)),{x:-40,sp:46,w:36,d:50,unit:6,id:"kg",lag:30,tone:i=>KG[i]===S.kg?"sun":"acc"}); return {B:[c,...B],W:[{p:[[-65,0,72],[300,0,72]],tone:"sun"}],L:[above(B[KG.indexOf(S.kg)],hours(S.kg,LAT,L0).toFixed(1)+"시간",{tone:"sun"}),under(B[0],"0.5kg",{tone:"mute"}),under(B[7],"4kg",{tone:"mute"}),{id:"g12",x:310,y:0,z:72,dy:-4,text:"12시간",tone:"sun"}]}; }},
      {n:"드라이아이스",k:"직접 해보기",h:"더 차갑지만 빨리 없어져요",
       b:`<p><b>드라이아이스</b>는 약 −78℃의 고체 이산화탄소예요. 물이 되지 않고 곧바로 기체가 되어 사라져요. 1kg이 약 571kJ을 먹어요.</p>`,
       c:S=>{ const h=S.ref?hours(S.k2,DRY,leak(40,4,OUT+78)):hours(S.k2,LAT,L0); return ctl(picks("냉매","ref",["물 얼음","드라이아이스"],S.ref)+range("양","k2",S.k2,1,5,1,S.k2+"kg","1kg","5kg"))+`<p>${S.ref?"드라이아이스":"물 얼음"} ${S.k2}kg는 약 <b>${h.toFixed(1)}시간</b> 버텨요. ${S.ref?"상자 안이 아주 낮은 온도라 냉동 물건에 맞아요.":"상자 안이 0℃ 안팎이라 냉장 물건에 맞아요."}</p>`; },
       r:`더 차가운 만큼 열도 더 빨리 새 들어와서 같은 양이면 더 빨리 없어져요. 숫자는 예시예요.`,
       scene:S=>{ const hi=hours(S.k2,LAT,L0), hd=hours(S.k2,DRY,leak(40,4,OUT+78)), c=part("logistics3Cooler","bx",-200,0,{m:S.ref?"violet":"white",lid:S.ref?"violet":"acc",text:S.ref?"−78℃":"0℃",w:100,d:82,h:90}), a=part("bar","ba",60,0,{w:56,d:56,h:4+hi*7,m:"acc",grow:1}), b=part("bar","bb",190,0,{w:56,d:56,h:4+hd*7,m:"violet",grow:1}); return {B:[c,a,b],L:[above(a,hi.toFixed(1)+"시간",{tone:S.ref?"mute":"sun"}),above(b,hd.toFixed(1)+"시간",{tone:S.ref?"sun":"mute"}),under(a,"물 얼음"),under(b,"드라이아이스")]}; }},
      {n:"안전하게",k:"직접 해보기",h:"드라이아이스는 환기가 먼저예요",
       b:`<p>드라이아이스가 기체가 되면 부피가 크게 늘어요. 이산화탄소가 쌓이면 숨쉬기 어려워져요. 어디에 두면 안전할까요?</p>`,
       c:S=>ctl(picks("어디에 둘까요?","sf",SF.map(x=>x[0]),S.sf))+`<p>${SF[S.sf][1]}</p><p>맨손으로 만지면 동상을 입어요. 장갑을 껴요.</p>`,
       scene:S=>{ const k=S.sf, B=k===2?[part("logistics3Truck","t2",0,0,{w:150,d:56,h:80,m:"bad"})]:[part("logistics3Cooler","c2",0,0,{w:110,d:90,h:96,lid:k?"green":"bad",text:k?"틈":"꽉",st:k?"ok":"bad"})], top=k===2?[[-20,0,100],[-20,0,150]]:[[0,0,115],[0,0,175]]; return {B,W:[k===1?{p:top,tone:"road",arrow:1,flow:go2(1.4,"green",2)}:{p:top,tone:"cut",arrow:1}],L:[above(B[0],SF[k][0],{tone:k===1?"ok":"bad",dy:-70}),under(B[0],"장갑을 껴요",{tone:"sun"})]}; }},
      {n:"계절",k:"직접 해보기",h:"여름에는 훨씬 빨리 녹아요",legend:"한 변 40cm, 두께 4cm, 냉매 2kg일 때 계산했어요.",
       b:`<p>같은 상자도 계절에 따라 버티는 시간이 달라요. 바깥이 더울수록 온도 차가 커져 열이 빨리 새요.</p>`,
       c:S=>{ const w=S.out>IN?leak(40,4,S.out-IN):0; return ctl(range("바깥 온도","out",S.out,-10,40,5,S.out+"℃","겨울","여름"))+`<p>${S.out<=IN?`바깥이 상자 안(4℃)보다 차가워서 열이 들어오지 않아요. 오히려 <b>얼 수 있어요.</b>`:`새는 열 ${w.toFixed(1)}W. 냉매 2kg은 <b>${hh(hours(2,LAT,w))}</b> 버텨요.`}</p>`; },
       scene:S=>{ const v=TO.map(o=>o<=IN?.1:Math.min(48,hours(2,LAT,leak(40,4,o-IN)))), B=chart(v,{sp:50,w:40,d:50,unit:3,id:"se",lag:30,tone:i=>TO[i]===S.out?"sun":TO[i]<=IN?"steel":"acc"}), k=TO.indexOf(S.out); return {B,L:[above(B[k],S.out<=IN?"얼 수 있어요":hh(v[k]),{tone:S.out<=IN?"bad":"sun"}),under(B[0],"겨울 −10℃",{tone:"mute"}),under(B[10],"여름 40℃",{tone:"mute"})]}; }},
      {n:"목표 맞추기",k:"직접 해보기",h:"목표 시간을 채워 봐요",
       b:`<p>단열재와 냉매로 목표 시간을 채워 봐요. 한 변 40cm, 바깥 30℃예요.</p>`,
       c:S=>{ const h=hours(S.kg7,LAT,leak(40,S.t7,OUT-IN)), g=GOAL[S.goal]; return ctl(picks("목표","goal",["12시간","24시간"],S.goal)+range("단열재 두께","t7",S.t7,2,8,1,S.t7+"cm","얇게","두껍게")+range("냉매","kg7",S.kg7,1,8,.5,S.kg7+"kg","적게","많이"))+`<p><b>${h.toFixed(1)}시간</b>. ${h>=g?"목표를 채웠어요!":`${(g-h).toFixed(1)}시간 모자라요.`} 무게 약 ${(S.t7*.3+S.kg7).toFixed(1)}kg(예시)</p>`; },
       scene:S=>{ const h=hours(S.kg7,LAT,leak(40,S.t7,OUT-IN)), g=GOAL[S.goal], c=part("logistics3Cooler","bx",-210,0,{w:100,d:80,h:86,m:"white",open:1,wall:S.t7*3,ice:Math.min(6,Math.ceil(S.kg7))}), b=part("bar","ht",90,0,{w:70,d:60,h:4+Math.min(40,h)*4,m:h>=g?"green":"bad",grow:1}); return {B:[c,b],W:[{p:[[20,0,g*4+4],[225,0,g*4+4]],tone:"sun"}],L:[above(b,h.toFixed(1)+"시간",{tone:h>=g?"ok":"bad"}),{id:"gl",x:260,y:0,z:g*4+4,dy:-4,text:"목표 "+g+"시간",tone:"sun"},under(c,"두께 "+S.t7+"cm · 냉매 "+S.kg7+"kg",{tone:"mute"})]}; }}
    ]};
})();

/* ───────── 4. 문을 열면 올라가요 ───────── */
const DOORSIM=(()=>{
  const LIM=8, OUT=30, SET=4, MIN=120;
  // 분 단위 모의실험: 냉각기가 매분 10%씩 4℃로 끌어당기고, 문이 열려 있으면 바깥 공기가 5%×막는 정도만큼 섞여요. 난수는 없어요.
  const sim=memo((dur,cnt,f)=>{ let T=SET; const out=[], st=seq(cnt,i=>Math.round(10+i*100/cnt)); for(let t=0;t<MIN;t++){ const op=st.some(s=>t>=s&&t<s+Math.ceil(dur)); T+=(SET-T)*.1+(op?(OUT-T)*.05*f:0); out.push(T); } return {out,peak:Math.max(...out),n:out.filter(v=>v>LIM).length}; });
  const G=(m,tau)=>25-21*Math.exp(-m/tau), TAU=[45,300], t8=tau=>Math.round(tau*Math.log(21/17));
  const MEAS=[["아무것도 없음","없음",1,"문이 열린 만큼 더운 공기가 그대로 들어와요."],["비닐 커튼","커튼",.6,"비닐 커튼은 문 앞을 가려 더운 공기가 덜 들어와요. 값이 싸요."],["출입 대기 공간","대기 공간",.4,"바깥과 안 사이에 한 칸을 둬서 공기가 바로 섞이지 않게 해요."],["차를 바로 붙이는 장치","밀착 장치",.2,"차와 창고 문을 틈 없이 붙이면 바깥 공기가 거의 안 들어와요."]];
  const EFF=[1,1.9,2.5,2.7], PAL=12, TRIP=1.2, openT=k=>PAL*TRIP/EFF[k-1];
  const LIST=["짐을 문 앞에 미리 모아 둬요","차를 대고 틈을 막아요","문을 열고 빠르게 옮겨요","문을 닫고 온도를 확인해요"], MIXD=[LIST[2],LIST[0],LIST[3],LIST[1]];
  const cost=(r,n)=>r*(6*200+1500)+n*300;
  return {id:"door-sim",title:"문을 열면 올라가요",sub:"문 하나 여는 짧은 시간이 온도 곡선을 바꿔요.",legend:"예시 값으로 분 단위 계산을 했어요. 난수는 쓰지 않았어요.",key:"문 열림 도크 비닐 커튼 온도 상승 하역 모의실험",
    init:()=>({step:0,dur:5,cnt:2,kind:0,min:30,me:0,fk:1,ord:[],err:0,rt:1}), enter:S=>{ S.ord=[]; S.err=0; },
    acts:{pick:(S,t)=>{ if(t===LIST[S.ord.length]) S.ord.push(t); else S.err++; }, reset:S=>{ S.ord=[]; S.err=0; }},
    goals:[["더운 공기가 들어와요",0],["온도 곡선 보기",1],["짐은 천천히 데워져요",2],["문 앞을 막는 방법",3],["동선과 일손",4],["옮기는 순서",5],["두 번 일하는 비용",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["바깥","30℃",0],["안","4℃",0]]; if(s===1){ const a=sim(S.dur,S.cnt,1); return [["가장 높은 온도",a.peak.toFixed(1)+"℃",1],["8℃ 넘은 시간",a.n+"분",a.n?1:0]]; } if(s===2) return [["짐 속 온도",G(S.min,TAU[S.kind]).toFixed(1)+"℃",1]];
      if(s===3) return [["가장 높은 온도",sim(5,2,MEAS[S.me][2]).peak.toFixed(1)+"℃",1]]; if(s===4) return [["문 열린 시간",openT(S.fk).toFixed(1)+"분",1],["최고 온도",sim(openT(S.fk),1,1).peak.toFixed(1)+"℃",0]];
      if(s===5) return [["이은 순서",S.ord.length+" / 4",0],["문 열린 시간",(4+S.err)+"분",S.err?1:0]]; const a=sim(6,S.rt,1); return [["열린 횟수",S.rt+"번",0],["비용(예시)",num(cost(S.rt,a.n))+"원",1]]; },
    steps:[
      {n:"더운 공기",k:"개념",h:"문이 열리면 바깥 공기가 들어와요",
       b:`<p>냉장 창고나 트럭의 문을 열면 안의 찬 공기가 나가고 <b>더운 공기가 들어와요</b>. 냉각기가 다시 식히지만 시간이 걸려요.</p>`,
       scene:()=>{ const t=part("logistics3Truck","tk",0,0,{w:180,d:66,h:92,open:1,warm:1}), p=part("person","pr",-90,120,{m:"sun"}); return {B:[t,p],W:[-24,0].map(x=>({p:[[x,130,60],[x,45,60]],tone:"bad",arrow:1,flow:go2(1.2,"bad",2)})),L:[above(t,"안 4℃",{tone:"ok"}),{id:"o",x:-24,y:140,z:60,dy:-18,text:"바깥 30℃",tone:"sun"}]}; }},
      {n:"온도 곡선",k:"직접 해보기",h:"열린 시간과 횟수를 바꿔 봐요",
       b:`<p>2시간 동안의 창고 안 온도예요. 문을 여는 시간과 횟수를 바꿔 <b>가장 높은 온도</b>를 보세요.</p>`,
       c:S=>{ const a=sim(S.dur,S.cnt,1); return ctl(range("한 번 열어 두는 시간","dur",S.dur,1,15,1,S.dur+"분","짧게","길게")+range("2시간 동안 여는 횟수","cnt",S.cnt,1,6,1,S.cnt+"번","적게","많이"))+`<p>가장 높은 온도 <b>${a.peak.toFixed(1)}℃</b>, 8℃를 넘은 시간 <b>${a.n}분</b>. ${a.n?"한 번 오르면 다시 식는 데도 시간이 걸려요.":"짧게 열면 금방 돌아와요."}</p>`; },
       r:`열린 시간이 길어질수록 올라가는 속도가 점점 느려져 한계에 가까워져요. 횟수는 그 곡선이 몇 번 생기는지를 정해요.`,
       scene:S=>{ const a=sim(S.dur,S.cnt,1), v=seq(60,i=>a.out[i*2]), B=chart(v,{sp:9,w:7,d:40,unit:12,id:"m",lag:3,tone:i=>v[i]>LIM?"bad":"acc"}), k=v.indexOf(Math.max(...v)); return {B,W:[{p:[[-280,30,LIM*12],[280,30,LIM*12]],tone:"bad"}],L:[above(B[k],a.peak.toFixed(1)+"℃",{tone:a.peak>LIM?"bad":"ok"}),under(B[0],"0분",{tone:"mute"}),under(B[30],"60분",{tone:"mute"}),under(B[59],"120분",{tone:"mute"})]}; }},
      {n:"짐은 천천히",k:"직접 해보기",h:"짐 속은 천천히 데워져요",
       b:`<p>짐은 겉부터 데워져요. 큰 짐일수록 속은 천천히 올라가요. 25℃ 하역장에 내려놓았어요.</p>`,
       c:S=>{ const g=G(S.min,TAU[S.kind]); return ctl(picks("짐 종류","kind",["소포 상자","팔레트 한 판"],S.kind)+range("밖에 둔 시간","min",S.min,0,120,5,S.min+"분","0분","120분"))+`<p>${S.min}분 뒤 짐 속은 <b>${g.toFixed(1)}℃</b>예요. 8℃를 넘기까지 약 ${t8(TAU[S.kind])}분 걸려요.</p>`; },
       r:`속은 천천히 올라도 겉은 먼저 데워져요. 오래 밖에 두지 않는 게 가장 좋아요.`,
       scene:S=>{ const g=G(S.min,TAU[S.kind]), m=g>LIM?"bad":g>6?"sun":"acc", d=part("pad","dk",0,0,{w:300,d:150,h:8,text:"하역장 25℃"}), p=S.kind?part("pack","pk",0,0,{w:110,d:90,h:90,z:8,m}):part("pack","pk",0,0,{w:60,d:50,h:50,z:8,m}), th=part("bar","th",200,0,{w:30,d:30,h:g*7+4,m,grow:1}), c=part("clock","ck",-230,0,{t:Math.max(.02,S.min/120)}); return {B:[d,p,th,c],L:[above(p,S.kind?"팔레트":"소포 상자",{tone:"mute",dy:S.kind?-50:-26}),above(th,g.toFixed(1)+"℃",{tone:g>LIM?"bad":"ok"}),under(c,S.min+"분",{tone:"mute"})]}; }},
      {n:"문 앞 막기",k:"직접 해보기",h:"더운 공기가 덜 들어오게 막아요",
       b:`<p>문 앞에서 바깥 공기가 덜 들어오게 막는 방법이 있어요. 문을 5분씩 두 번 열었을 때 가장 높은 온도를 비교해요.</p>`,
       c:S=>ctl(picks("방법","me",MEAS.map(m=>m[0]),S.me))+`<p>${MEAS[S.me][3]} 최고 <b>${sim(5,2,MEAS[S.me][2]).peak.toFixed(1)}℃</b>예요.</p>`,
       r:`막는 정도는 예시 값이에요. 실제로는 장치, 날씨, 작업 방식에 따라 달라요.`,
       scene:S=>{ const v=MEAS.map(m=>sim(5,2,m[2]).peak), B=chart(v,{sp:130,w:60,d:60,unit:16,id:"me",lag:60,tone:i=>i===S.me?"sun":v[i]>LIM?"bad":"acc"}); return {B,W:[{p:[[-200,45,LIM*16],[200,45,LIM*16]],tone:"bad"}],L:[...B.map((b,i)=>under(b,MEAS[i][1],{tone:i===S.me?"sun":"mute"})),...B.map((b,i)=>above(b,v[i].toFixed(1)+"℃",{tone:v[i]>LIM?"bad":"ok"}))]}; }},
      {n:"일손",k:"직접 해보기",h:"일손을 늘리면 문이 덜 열려요",
       b:`<p>짐 ${PAL}판을 내려요. 한 판에 ${TRIP}분이에요. 일하는 사람을 늘리면 문이 열린 시간이 줄어요.</p>`,
       c:S=>{ const t=openT(S.fk); return ctl(range("일하는 사람","fk",S.fk,1,4,1,S.fk+"명","1명","4명"))+`<p>문이 <b>${t.toFixed(1)}분</b> 열려 있고 최고 <b>${sim(t,1,1).peak.toFixed(1)}℃</b>예요. ${S.fk>=3?"셋부터는 길이 겹쳐서 늘린 만큼 빨라지지 않아요.":"사람이 늘면 거의 그만큼 빨라져요."}</p>`; },
       r:`사람과 지게차가 오가는 길이 겹치면 서로 기다려요. 길을 나누어 일방통행으로 만들어요.`,
       scene:S=>{ const pad=part("pad","pd",-250,0,{w:100,d:120,h:8}), pk=seq(4,i=>part("pack","q"+i,-270+(i%2)*40,-30+Math.floor(i/2)*60,{w:34,d:34,h:30,z:8})), t=part("logistics3Truck","tk",100,0,{w:150,d:56,h:80,open:1}), ps=seq(S.fk,i=>part("person","w"+i,-100+i*45,110,{h:54,m:["acc","sun","violet","green"][i]})); return {B:[pad,...pk,t,...ps],W:[{...link(pad,t),flow:go2(Math.max(.5,2.6-S.fk*.5),"acc",S.fk+1)}],L:[above(pad,`짐 ${PAL}판`,{tone:"mute"}),under(ps[0],`작업자 ${S.fk}명`,{tone:"sun",dy:40}),above(t,`열린 ${openT(S.fk).toFixed(1)}분`,{tone:"sun"})]}; }},
      {n:"옮기는 순서",k:"직접 해보기",h:"문 열기 전에 준비를 끝내요",
       b:`<p>문이 열린 시간을 줄이려면 순서가 중요해요. 올바른 순서대로 눌러 보세요. 헤매면 문이 그만큼 더 열려 있어요.</p>`,
       c:S=>{ const left=MIXD.filter(t=>!S.ord.includes(t)); return ctl((left.length?`<div class="lb">다음에 할 일은?</div><div class="picks">${left.map(t=>`<button class="btn pick" type="button" data-run="pick" data-text="${t}">${t}</button>`).join("")}</div>`:"")+act("reset","처음부터",1))+`<p>문이 <b>${4+S.err}분</b> 열려 있고 최고 <b>${sim(4+S.err,1,1).peak.toFixed(1)}℃</b>예요. ${S.err?`${S.err}번 헤맸어요.`:S.ord.length===4?"헤매지 않고 끝냈어요!":"문은 마지막까지 닫아 두는 쪽이 좋아요."}</p>`; },
       scene:S=>{ const n=S.ord.length, t=part("logistics3Truck","tk",60,0,{w:150,d:56,h:80,open:n===3?1:0,warm:1}), ps=seq(3,i=>part("pack","q"+i,n>=3?-10+i*34:-210,n>=3?100:i*40-40,{w:32,d:32,h:30,m:"card"})); return {B:[t,...(n>=1?ps:[])],L:[above(t,n===3?"문이 열려 있어요":n===4?"닫고 확인했어요":"문 닫힘",{tone:n===3?"bad":"ok"}),...(n>=1?[under(ps[1],n>=3?"옮기는 중":"문 앞에 모음",{tone:"mute"})]:[])]}; }},
      {n:"두 번 일",k:"직접 해보기",h:"다시 열면 비용이 또 들어요",legend:"비용은 설명을 위한 예시 값이에요.",
       b:`<p>짐이 안 맞아 문을 <b>다시 열면</b> 같은 일을 두 번 하는 거예요. 열 때마다 6분씩 더운 공기가 들어와요.</p>`,
       c:S=>{ const a=sim(6,S.rt,1); return ctl(range("문을 여는 횟수","rt",S.rt,1,4,1,S.rt+"번","한 번에","네 번"))+`<p>열린 ${S.rt*6}분 × 200원 + 다시 식히는 전기 ${S.rt}번 × 1,500원 + 8℃ 넘은 ${a.n}분 × 300원 = <b>${num(cost(S.rt,a.n))}원</b></p>`; },
       r:`비용에는 버려지는 물건값이 빠져 있어요. 실제로는 한 번의 실수가 훨씬 더 클 수 있어요.`,
       scene:S=>{ const v=[1,2,3,4].map(r=>cost(r,sim(6,r,1).n)), B=chart(v,{sp:120,w:60,d:60,unit:.008,id:"rt",lag:60,tone:i=>i+1===S.rt?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,`${i+1}번`,{tone:"mute"})),above(B[S.rt-1],num(v[S.rt-1])+"원",{tone:"sun"})]}; }}
    ]};
})();

/* ───────── 5. 유통기한과 온도 ───────── */
const FRESH=(()=>{
  const Q=2.5, days=(T,f=Q)=>10*Math.pow(f,(5-T)/10), TS=[0,5,10,15,20,25], RISE=[5,10,20], FAC=[2,3], r=T=>Math.pow(Q,(T-5)/10);
  const FR=[["바나나",1,"서늘한 실온에서는 천천히 익어요.","냉장고에 바로 넣으면 껍질이 검게 변하는 냉해를 입기 쉬워요."],["사과",0,"냉장고에서 오래가요.","실온에서는 더 빨리 무르고 시들어요."],["딸기",0,"냉장고에서 천천히 물러져요.","실온에서는 금방 무르고 곰팡이가 생기기 쉬워요."]];
  const RG=[["생선",0,2],["고기",0,4],["우유",0,5],["채소",3,8]];
  const SH=[["우유",3.5],["요거",4.5],["두부",9.0],["햄",5.0],["주스",2.0],["고기",6.5]], SL=5;
  const KEEP=[["표시대로 냉장",5],["여름 차 안에 방치",30]];
  return {id:"fresh",title:"유통기한과 온도",sub:"같은 우유도 온도에 따라 상하는 속도가 달라져요.",legend:EX,key:"유통기한 소비기한 냉해 예냉 진열대 온도",
    init:()=>({step:0,t:5,rise:1,fac:0,keep:0,fr:0,pl:0,room:4,way:0,wait:6,fl:[0,0,0,0,0,0],sel:0}),
    changed:(S,k)=>{ if(k==="sel") S.fl[S.sel]=S.fl[S.sel]?0:1; }, acts:{clr:S=>{ S.fl=[0,0,0,0,0,0]; }},
    goals:[["온도와 기한",0],["10℃마다 두세 배",1],["기한 표시의 조건",2],["과일마다 달라요",3],["물건마다 알맞은 온도",4],["빨리 식히기",5],["진열대 점검",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["보관 온도",S.t+"℃",0],["상하기까지",days(S.t).toFixed(1)+"일",1]]; if(s===1) return [["5℃에서","10일",0],["올린 뒤",(10/Math.pow(FAC[S.fac]+0,RISE[S.rise]/10)).toFixed(1)+"일",1]]; if(s===2) return [["표시된 기한","10일",0],["실제로 버티는 날",days(KEEP[S.keep][1]).toFixed(1)+"일",1]];
      if(s===3) return [["고른 과일",FR[S.fr][0],0],["알맞은 곳",FR[S.fr][1]?"서늘한 실온":"냉장고",1]]; if(s===4) return [["창고 온도",S.room+"℃",0],["알맞은 물건",RG.filter(g=>S.room>=g[1]&&S.room<=g[2]).length+" / 4",1]];
      if(s===5) return [["남은 기한",left(S).toFixed(1)+"일",1]]; const bad=SH.filter(x=>x[1]>SL).length, hit=SH.filter((x,i)=>S.fl[i]&&x[1]>SL).length; return [["표시한 칸",S.fl.filter(Boolean).length+" / 6",0],["맞게 찾음",hit+" / "+bad,1]]; },
    steps:[
      {n:"온도와 기한",k:"직접 해보기",h:"온도가 낮을수록 기한이 길어져요",
       b:`<p>같은 우유도 보관 온도에 따라 상하는 속도가 달라요. 5℃에서 기한이 10일인 우유를 예로 들어요.</p>`,
       c:S=>ctl(range("보관 온도","t",S.t,0,25,5,S.t+"℃","0℃","25℃"))+`<p>${S.t}℃에서는 약 <b>${days(S.t).toFixed(1)}일</b>이에요. 5℃일 때의 ${(days(S.t)/10).toFixed(1)}배예요.</p>`,
       r:`기한은 나라와 제품, 포장 방식마다 달라요. 실제 기한은 제품 표시를 따라요.`,
       scene:S=>{ const c=part("logistics3Cooler","bx",-250,0,{m:S.t<=10?"acc":"sun",lid:S.t<=10?"acc":"sun",text:S.t+"℃"}), B=chart(TS.map(t=>days(t)),{x:-60,sp:62,w:46,d:56,unit:9,id:"fd",lag:40,tone:i=>TS[i]===S.t?"sun":"acc"}), k=TS.indexOf(S.t); return {B:[c,...B],L:[above(B[k],days(S.t).toFixed(1)+"일",{tone:"sun"}),under(B[0],"0℃",{tone:"mute"}),under(B[5],"25℃",{tone:"mute"}),under(c,"우유 보관",{tone:"mute"})]}; }},
      {n:"두세 배",k:"직접 해보기",h:"10℃ 오르면 두세 배 빨라져요",legend:"배수는 어림이에요. 5℃에서 10일인 우유를 기준으로 계산했어요.",
       b:`<p>온도가 <b>10℃ 오를 때마다</b> 상하는 속도가 대략 두세 배가 된다는 어림이 있어요. 몇 도 차이도 무시하면 안 돼요.</p>`,
       c:S=>{ const d=10/Math.pow(FAC[S.fac],RISE[S.rise]/10); return ctl(picks("올라가는 온도","rise",RISE.map(v=>"+"+v+"℃"),S.rise)+picks("10℃마다","fac",["두 배","세 배"],S.fac))+`<p>5℃에서 10일이던 우유가 <b>${5+RISE[S.rise]}℃</b>에서는 약 <b>${d.toFixed(1)}일</b>이에요.</p>`; },
       r:`실제 배수는 식품과 세균에 따라 달라요. 이 어림은 감을 잡는 데만 써요.`,
       scene:S=>{ const d=10/Math.pow(FAC[S.fac],RISE[S.rise]/10), a=part("bar","a",-90,0,{w:70,d:60,h:120,m:"acc",grow:1}), b=part("bar","b",90,0,{w:70,d:60,h:Math.max(6,d*12),m:"sun",grow:1}); return {B:[a,b],W:[{...link(a,b),tone:"sun",arrow:1,z:60}],L:[above(a,"5℃ · 10일",{tone:"mute"}),above(b,`${5+RISE[S.rise]}℃ · ${d.toFixed(1)}일`,{tone:"sun"}),under(b,FAC[S.fac]+"배씩 빨라요",{tone:"mute"})]}; }},
      {n:"기한 표시",k:"직접 해보기",h:"기한은 보관 조건을 지킬 때 맞아요",
       b:`<p><b>유통기한</b>은 가게가 팔 수 있는 기한, <b>소비기한</b>은 보관 조건을 지킬 때 먹어도 안전한 기한이에요. 표시하는 방식은 나라와 제품마다 달라요.</p>`,
       c:S=>ctl(picks("우유를 어떻게 두었나요?","keep",KEEP.map(k=>k[0]),S.keep))+`<p>${S.keep?`30℃에 두면 속도가 빨라져 약 <b>${days(30).toFixed(1)}일</b>이 한계예요. 표시 날짜가 남아 있어도 소용없어요.`:"표시한 10일까지 괜찮을 거라 기대해요. 이 기한은 <b>표시된 온도를 지킬 때만</b> 맞아요."}</p>`,
       r:`보관 조건이 깨졌다면 날짜가 남아도 개인이 어림으로 판단하지 말고 기준과 절차를 따라요.`,
       scene:S=>{ const d=part("doc","dc",-200,0,{w:70,d:24,h:96}), c=part("logistics3Cooler","bx",0,0,{m:S.keep?"bad":"acc",lid:S.keep?"bad":"acc",text:KEEP[S.keep][1]+"℃",st:S.keep?"bad":"ok"}), b=part("bar","dy",200,0,{w:56,d:56,h:4+days(KEEP[S.keep][1])*9,m:S.keep?"bad":"acc",grow:1}); return {B:[d,c,b],L:[above(d,"기한 10일 표시",{tone:"mute"}),under(c,KEEP[S.keep][0],{tone:S.keep?"bad":"ok"}),above(b,days(KEEP[S.keep][1]).toFixed(1)+"일",{tone:S.keep?"bad":"ok"})],W:[link(d,c),link(c,b)]}; }},
      {n:"과일마다",k:"직접 해보기",h:"차가울수록 좋은 건 아니에요",
       b:`<p>과일마다 알맞은 곳이 달라요. 열대 과일 중에는 너무 차면 상하는 것이 있어요. 과일과 보관 장소를 골라 봐요.</p>`,
       c:S=>{ const f=FR[S.fr], ok=S.pl===f[1]; return ctl(picks("과일","fr",FR.map(x=>x[0]),S.fr)+picks("둘 곳","pl",["냉장고","서늘한 실온"],S.pl))+`<p>${ok?"좋아요. ":"아쉬워요. "}${ok?f[2]:f[3]}</p>`; },
       r:`일반적인 설명이에요. 같은 과일도 익은 정도와 품종에 따라 달라질 수 있어요.`,
       scene:S=>{ const f=FR[S.fr], ok=S.pl===f[1], c0=part("logistics3Cooler","c0",-150,60,{m:"acc",lid:"acc",text:"냉장고"}), c1=part("logistics3Cooler","c1",150,60,{m:"sun",lid:"sun",text:"실온"}), p=part("pack","fp",S.pl?150:-150,-70,{w:60,d:46,h:34,m:ok?"green":"bad",text:f[0],fs:13}); return {B:[c0,c1,p],L:[above(p,ok?"잘 보관돼요":"상하기 쉬워요",{tone:ok?"ok":"bad"}),under(c0,"약 4℃",{tone:"mute"}),under(c1,"서늘한 곳",{tone:"mute"})]}; }},
      {n:"적정 온도",k:"직접 해보기",h:"한 창고에 다 맞는 온도는 없어요",
       b:`<p>물건마다 알맞은 냉장 온도 범위가 조금씩 달라요(예시). 창고 온도를 바꿔 몇 가지가 맞는지 보세요.</p>`,
       c:S=>{ const n=RG.filter(g=>S.room>=g[1]&&S.room<=g[2]).length; return ctl(range("창고 온도","room",S.room,0,10,.5,S.room+"℃","0℃","10℃"))+`<p>${S.room}℃에서 알맞은 물건은 <b>${n}가지</b>예요. ${n<4?"네 가지가 한꺼번에 맞는 온도는 없어요.":""}</p>`; },
       r:`그래서 구역이나 칸을 나눠요. 식품이 안전한지는 개인이 어림으로 판단하지 말고 기준과 절차를 따라요.`,
       scene:S=>{ const pad=part("pad","sh",0,0,{w:520,d:90,h:8}), B=RG.map((g,i)=>part("pack","g"+i,-195+i*130,0,{w:62,d:46,h:40,z:8,m:S.room>=g[1]&&S.room<=g[2]?"green":"bad",text:g[0],fs:14})), th=part("bar","th",-335,0,{w:34,d:34,h:S.room*12+4,m:"acc",grow:1}); return {B:[pad,...B,th],L:[...B.map((b,i)=>(i%2?above:under)(b,`${RG[i][1]}~${RG[i][2]}℃`,{tone:"mute"})),above(th,S.room+"℃",{tone:"sun"})]}; }},
      {n:"예냉",k:"직접 해보기",h:"수확하고 빨리 식힐수록 오래가요",legend:"기한이 10일인 딸기를 예로, 보관 기한이 줄어드는 양을 계산했어요.",
       b:`<p>수확한 과일은 밭에서부터 기한이 줄어요. 딸기는 5℃에서 10일이에요. <b>예냉</b>은 수확 직후 빨리 식히는 일이에요.</p>`,
       c:S=>{ const T=S.way?35:25, used=S.wait/24*r(T); return ctl(picks("기다리는 곳","way",["그늘 25℃","햇볕 35℃"],S.way)+range("식히기 전 기다린 시간","wait",S.wait,0,12,1,S.wait+"시간","바로","12시간"))+`<p>${T}℃에서 ${S.wait}시간 기다리면 기한이 <b>${used.toFixed(1)}일</b>어치 줄어요. 남은 기한은 <b>${Math.max(0,10-used).toFixed(1)}일</b>이에요.</p>`; },
       scene:S=>{ const rem=left(S), a=part("bar","ra",-10,0,{w:60,d:60,h:140,m:"green",grow:1}), b=part("bar","rb",120,0,{w:60,d:60,h:4+rem*14,m:rem<5?"bad":"sun",grow:1}), c=part("clock","ck",-190,0,{t:Math.max(.02,S.wait/12)}); return {B:[c,a,b],L:[under(c,S.wait+"시간 기다림",{tone:"mute"}),above(a,"바로 식힘 10일",{tone:"ok"}),above(b,`기다린 뒤 ${rem.toFixed(1)}일`,{tone:rem<5?"bad":"sun"})]}; }},
      {n:"진열대 점검",k:"직접 해보기",h:"벗어난 칸을 찾아 눌러요",
       b:`<p>냉장 진열대의 칸마다 온도를 쟀어요(예시). 기준은 <b>${SL}℃ 이하</b>예요. 기준을 넘은 칸을 그림에서 눌러 표시해 봐요.</p>`,
       c:S=>{ const bad=SH.filter(x=>x[1]>SL).length, hit=SH.filter((x,i)=>S.fl[i]&&x[1]>SL).length, fa=S.fl.filter((f,i)=>f&&SH[i][1]<=SL).length; return ctl(act("clr","표시 지우기",1))+`<p>기준을 넘은 칸은 ${bad}칸이에요. 지금 <b>${hit}칸</b>을 찾았고 ${fa?`잘못 표시한 칸이 ${fa}칸 있어요.`:"잘못 표시한 칸은 없어요."}</p>`; },
       r:`점검도 정해진 기준과 점검표에 따라 해요. 벗어난 칸은 담당자에게 알려요.`,
       scene:S=>{ const pad=part("pad","sh",0,0,{w:430,d:270,h:8}), B=SH.map((x,i)=>part("pack","s"+i,-130+(i%3)*130,i<3?-65:65,{w:70,d:50,h:46,z:8,m:S.fl[i]?"sun":"white",text:x[0],fs:14,hit:["sel",i]})); return {B:[pad,...B],L:B.map((b,i)=>(i<3?above:under)(b,SH[i][1]+"℃",{tone:S.fl[i]?"sun":"mute"}))}; }}
    ]};
  function left(S){ const T=S.way?35:25; return Math.max(0,10-S.wait/24*r(T)); }
})();

/* ───────── 6. 약과 백신의 콜드 체인 ───────── */
const PHARMA=(()=>{
  const r=T=>Math.pow(2.5,(T-5)/10), pot=(T,d)=>100*Math.exp(-d*r(T)/500);
  const CL=[["냉장 약","2~8℃ 안팎",2,8,"acc"],["냉동 약","−25~−15℃ 안팎",-25,-15,"violet"],["초저온 약","−70℃ 안팎",-80,-60,"navy"]];
  const leak=o=>30*(o+78)/98, hrs=(kg,o)=>kg*571000/leak(o)/3600;
  const CAR=[["작은 보냉 가방",6,"몇 시간 안에 닿는 가까운 곳에 맞아요."],["냉매팩 운반 상자",48,"며칠 걸리는 길도 버텨요. 냉매팩을 미리 준비해요."],["태양광 냉장고",0,"전기가 없는 마을에서 낮 동안 햇볕으로 냉각해 계속 보관해요."]];
  const E=S=>(S.pk-8)*S.dm/60, ST=e=>e<10?0:e<25?1:2;
  const CK=["온도 기록","스티커 색","포장 상태","수량·이름표"];
  const SC=[["상자 A",[0,0,0,0],"모두 정상이에요. 정해진 곳에 보관해요."],["상자 B",[0,1,0,0],"스티커 색이 변했어요. 따로 두고 담당자와 제조사 기준을 확인해요."],["상자 C",[1,0,0,0],"기록에 범위를 벗어난 구간이 있어요. 따로 두고 담당자와 제조사 기준을 확인해요."]];
  return {id:"pharma-cold",title:"약과 백신의 콜드 체인",sub:"효과가 떨어진 약은 겉으로 보이지 않아서 더 조심해요.",legend:EX,key:"약 백신 초저온 드라이아이스 보냉 상자 태양광 냉장고 온도 표시",
    init:()=>({step:0,pt:5,pd:15,cl:0,tp:5,dk:10,ot:0,car:1,trip:24,pk:12,dm:60,sc:0,ck:[0,0,0,0]}), enter:S=>{ S.ck=[0,0,0,0]; },
    acts:{tg:(S,t)=>{ S.ck[+t]=S.ck[+t]?0:1; }},
    goals:[["겉은 같아도 효과는 달라요",0],["보관 온도대",1],["초저온 운송",2],["마지막 구간",3],["온도 표시 스티커",4],["왜 중요할까",5],["받을 때 점검",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["남은 효과",pot(S.pt,S.pd).toFixed(0)+"%",1],["겉모습","같아요",0]]; if(s===1){ const c=CL[S.cl]; return [["고른 약",c[0],0],["지금 온도",S.tp+"℃",S.tp>=c[2]&&S.tp<=c[3]?0:1]]; } if(s===2) return [["버티는 시간",hrs(S.dk,[20,35][S.ot]).toFixed(0)+"시간",1]];
      if(s===3) return [["이동 시간",S.trip+"시간",0],["고른 장비",CAR[S.car][0],0]]; if(s===4) return [["열 노출량",E(S).toFixed(0)+" ℃·시간",1],["스티커",["그대로","변하는 중","변했어요"][ST(E(S))],ST(E(S))?1:0]]; if(s===5) return [["효과","겉으로 안 보여요",1]]; return [["확인한 항목",S.ck.filter(Boolean).length+" / 4",1]]; },
    steps:[
      {n:"겉은 그대로",k:"직접 해보기",h:"효과가 줄어도 겉은 똑같아요",legend:"효과가 줄어드는 곡선은 설명을 위해 만든 예시예요.",
       b:`<p>어떤 약은 따뜻한 곳에 오래 있으면 <b>힘이 점점 약해져요</b>. 그런데 겉모습은 처음과 똑같아요(특정 제품 이야기가 아니에요).</p>`,
       c:S=>ctl(range("보관 온도","pt",S.pt,0,40,5,S.pt+"℃","0℃","40℃")+range("지난 날","pd",S.pd,0,30,5,S.pd+"일","0일","30일"))+`<p>${S.pt}℃에서 ${S.pd}일 두면 효과가 약 <b>${pot(S.pt,S.pd).toFixed(0)}%</b> 남는 모형이에요. 눈으로는 알 수 없어요.</p>`,
       scene:S=>{ const p=pot(S.pt,S.pd), a=part("pack","a",-150,0,{w:60,d:46,h:44,m:"white",text:"약",fs:18}), b=part("pack","b",0,0,{w:60,d:46,h:44,m:"white",text:"약",fs:18}), g=part("bar","pw",150,0,{w:50,d:50,h:4+p*1.4,m:p>80?"green":p>50?"sun":"bad",grow:1}); return {B:[a,b,g],L:[above(a,"처음",{tone:"mute"}),above(b,"지금 · 겉은 같아요",{tone:"sun"}),above(g,Math.round(p)+"%",{tone:p>80?"ok":p>50?"sun":"bad"}),under(g,"남은 효과",{tone:"mute"})]}; }},
      {n:"온도대",k:"직접 해보기",h:"약마다 알맞은 범위가 달라요",
       b:`<p>약은 냉장, 냉동, 초저온으로 나뉘어요. 범위는 제품 설명서가 정해요(숫자는 예시). 약을 고르고 온도를 맞춰 봐요.</p>`,
       c:S=>{ const c=CL[S.cl], ok=S.tp>=c[2]&&S.tp<=c[3]; return ctl(picks("약 종류","cl",CL.map(x=>x[0]),S.cl)+range("지금 온도","tp",S.tp,-90,10,1,S.tp+"℃","−90℃","10℃"))+`<p>${c[0]}은 ${c[1]}예요. 지금 ${S.tp}℃는 <b>${ok?"범위 안":"범위 밖"}</b>이에요.</p>`; },
       r:`범위 밖에 놓였다면 쓸 수 있는지는 제품 설명서와 제조사 기준으로 확인해요.`,
       scene:S=>{ const c=CL[S.cl], ok=S.tp>=c[2]&&S.tp<=c[3], k=1.6, b=part("bar","tb",110,0,{w:40,d:40,h:(S.tp+90)*k+2,m:ok?"green":"bad",grow:1}), cl=part("logistics3Cooler","bx",-120,0,{m:c[4]==="navy"?"navy":c[4],lid:c[4],text:c[0].slice(0,2),tc:"#fff",w:110,d:90,h:96}); return {B:[cl,b],W:[{p:[[70,0,(c[2]+90)*k],[150,0,(c[2]+90)*k]],tone:"acc"},{p:[[70,0,(c[3]+90)*k],[150,0,(c[3]+90)*k]],tone:"acc"}],L:[above(b,S.tp+"℃",{tone:ok?"ok":"bad"}),under(cl,c[1],{tone:"sun"}),under(b,"범위는 두 선 사이",{tone:"mute"})]}; }},
      {n:"초저온 운송",k:"직접 해보기",h:"드라이아이스로 며칠을 버텨요",
       b:`<p>초저온 약은 드라이아이스를 채운 전용 상자로 보내요. 드라이아이스가 다 사라지기 전에 도착해야 해요.</p>`,
       c:S=>{ const o=[20,35][S.ot], h=hrs(S.dk,o), need=120*3600*leak(o)/571000; return ctl(range("드라이아이스","dk",S.dk,5,30,5,S.dk+"kg","5kg","30kg")+picks("바깥 온도","ot",["20℃","35℃"],S.ot))+`<p>약 <b>${h.toFixed(0)}시간</b>(${(h/24).toFixed(1)}일) 버텨요. 5일을 가려면 약 <b>${Math.ceil(need)}kg</b>이 필요해요.</p>`; },
       r:`드라이아이스는 기체가 되니 상자를 밀폐하지 않고, 다루는 곳은 환기해요. 숫자는 예시예요.`,
       scene:S=>{ const o=[20,35][S.ot], h=hrs(S.dk,o), c=part("logistics3Cooler","bx",-130,0,{m:"navy",lid:"violet",open:1,ice:Math.min(6,Math.ceil(S.dk/5)),wall:12,w:110,d:90,h:96}), b=part("bar","ht",110,0,{w:56,d:56,h:4+Math.min(160,h*1.2),m:h>=120?"green":"sun",grow:1}); return {B:[c,b],W:[{p:[[70,0,148],[200,0,148]],tone:"sun"}],L:[above(b,h.toFixed(0)+"시간",{tone:h>=120?"ok":"sun"}),{id:"g5",x:235,y:0,z:148,dy:-4,text:"5일",tone:"sun"},under(c,"약 −70℃ 보관",{tone:"mute"})]}; }},
      {n:"마지막 구간",k:"직접 해보기",h:"전기 없는 곳까지 어떻게 보낼까요",
       b:`<p>도로가 멀고 전기가 없는 곳까지 가는 마지막 구간이 가장 어려워요. 이동 시간에 맞는 장비를 골라 봐요.</p>`,
       c:S=>{ const c=CAR[S.car], ok=S.car===2?null:S.trip<=c[1]; return ctl(picks("장비","car",CAR.map(x=>x[0]),S.car)+range("이동 시간","trip",S.trip,2,72,2,S.trip+"시간","2시간","72시간"))+`<p>${c[2]} ${ok===null?"오는 길에는 운반 상자를 써요.":ok?`${S.trip}시간은 <b>버텨요</b>.`:`${S.trip}시간은 <b>모자라요</b>(약 ${c[1]}시간).`}</p>`; },
       r:`버티는 시간은 예시예요. 실제로는 제품 설명과 보냉 시험 기록을 따라요.`,
       scene:S=>{ const c=CAR[S.car], ok=S.car===2||S.trip<=c[1], a=part("logistics3Cooler","bx",-250,0,{m:S.car===2?"off":"white",lid:ok?"acc":"bad",text:S.car===2?"":"약",w:90,d:74,h:80}), t=part("tower","vl",30,0,{w:70,d:60,h:80,m:"white"}), B=[a,t]; if(S.car===2) B.push(part("bar","pole",190,0,{w:10,d:10,h:46,m:"steel"}),{id:"pn",x:150,y:-28,z:46,w:90,d:56,h:6,tone:"dark"}); return {B,W:[{...link(a,t),flow:go2(Math.max(.8,S.trip/12),ok?"acc":"bad",2)}],L:[above(a,CAR[S.car][0],{tone:"mute"}),above(t,"마을 보건소",{tone:"mute"}),{id:"tr",x:-110,y:0,z:6,dy:30,text:`이동 ${S.trip}시간`,tone:ok?"ok":"bad"}]}; }},
      {n:"표시 스티커",k:"직접 해보기",h:"열에 닿은 양을 색으로 알려 줘요",legend:"기준(10, 25)은 설명을 위해 만든 예시예요.",
       b:`<p>약 상자에 붙이는 <b>온도 표시 스티커</b>는 더운 곳에 있었던 시간이 쌓이면 색이 변하고 되돌아오지 않아요. 열에 닿은 양 = (최고 온도 − 8℃) × 시간이에요.</p>`,
       c:S=>{ const e=E(S), s=ST(e); return ctl(range("최고 온도","pk",S.pk,8,30,1,S.pk+"℃","8℃","30℃")+range("더운 시간","dm",S.dm,0,240,10,S.dm+"분","0분","4시간"))+`<p>(${S.pk}−8)℃ × ${S.dm/60}시간 = <b>${e.toFixed(1)}℃·시간</b>. 스티커는 <b>${["그대로예요","변하는 중이에요","변했어요"][s]}</b>.</p>`; },
       scene:S=>{ const e=E(S), s=ST(e), p=part("pack","pp",-60,0,{w:110,d:70,h:70,m:"white"}), st={id:"stk",x:-95,y:35,z:30,w:40,d:3,h:28,tone:["acc","sun","bad"][s]}, b=part("bar","eb",150,0,{w:36,d:36,h:4+Math.min(150,e*3),m:["green","sun","bad"][s],grow:1}); return {B:[p,st,b],W:[{p:[[120,0,30],[180,0,30]],tone:"sun"},{p:[[120,0,75],[180,0,75]],tone:"bad"}],L:[above(p,"온도 표시 스티커",{tone:"mute"}),above(b,e.toFixed(0)+" ℃·시간",{tone:["ok","sun","bad"][s]})]}; }},
      {n:"왜 중요할까",k:"개념",h:"눈에 안 보여서 기록으로 지켜요",
       b:`<p>백신은 몸이 병을 미리 알아보게 돕는 약이에요(원리는 감염병 앱에서 봐요). 열에 약한 종류가 많아서 콜드 체인이 중요해요.</p><p>효과가 떨어진 약은 <b>겉으로 안 보여요</b>. 그래서 기록과 표시로 확인해요.</p>`,
       r:`약 상자에 적힌 보관 방법을 먼저 따르고, 궁금하면 약사나 담당자에게 물어요.`,
       scene:()=>{ const a=part("pack","a",-150,0,{w:60,d:46,h:44,m:"white",text:"백신",fs:15}), b=part("pack","b",0,0,{w:60,d:46,h:44,m:"white",text:"백신",fs:15}), g=part("logistics3Logger","lg",150,0,{st:"bad",data:[.3,.3,.8,.9,.4]}); return {B:[a,b,g],L:[above(a,"효과 그대로",{tone:"ok"}),above(b,"효과는? 겉은 같아요",{tone:"bad"}),under(g,"기록이 답을 알아요",{tone:"sun"})],W:[link(b,g)]}; }},
      {n:"받을 때 점검",k:"직접 해보기",h:"받는 곳에서도 꼼꼼히 확인해요",
       b:`<p>상자를 고르고 항목을 하나씩 눌러 확인해요.</p>`,
       c:S=>{ const sc=SC[S.sc], all=S.ck.every(Boolean); return ctl(picks("받은 상자","sc",SC.map(x=>x[0]),S.sc)+`<div class="lb">확인할 항목</div><div class="picks">${CK.map((t,i)=>`<button class="btn pick${S.ck[i]?"":" plain"}" type="button" data-run="tg" data-text="${i}">${S.ck[i]?"✓ ":""}${t}</button>`).join("")}</div>`)+`<p>${all?sc[2]:"네 항목을 모두 확인한 뒤에 판단해요."}</p>`; },
       scene:S=>{ const sc=SC[S.sc], bad=sc[1][1]?"bad":"acc", p=part("pack","pp",-80,0,{w:100,d:66,h:64,m:"white",text:"약 상자",fs:15}), st={id:"stk",x:-110,y:33,z:26,w:34,d:3,h:24,tone:bad}, g=part("logistics3Logger","lg",90,0,{st:sc[1][0]?"bad":"ok",data:sc[1][0]?[.3,.3,.9,.8,.3]:[.3,.32,.3,.34,.3]}), L=CK.map((_,i)=>({id:"ck"+i,x:-150+i*70,y:-90,z:0,w:44,d:30,h:S.ck[i]?30:8,tone:S.ck[i]?"acc":"ghost"})); return {B:[p,st,g,...L],L:[above(p,sc[0],{tone:"mute"}),under(g,"온도 기록",{tone:"mute"})]}; }}
    ]};
})();

/* ───────── 7. 온도가 벗어났다면 ───────── */
const EXCURSION=(()=>{
  const LIM=8, BASE=5;
  const ev=(pk,dur)=>t=>t<60?BASE:t<75?BASE+(pk-BASE)*(t-60)/15:t<75+dur?pk:t<90+dur?pk-(pk-BASE)*(t-75-dur)/15:BASE;
  const wave=f=>seq(37,i=>f(i*10)), mins=f=>{ let n=0; for(let t=0;t<360;t++) if(f(t)>LIM) n++; return n; };
  const judge=(pk,m)=>m<=30&&pk<=10?0:(m>240||pk>15)?2:1, VD=["괜찮음","확인 필요","폐기"];
  const CS=[[9.5,15],[12,40],[18,30],[10,260],[9,10],[13,120]], LET="ABCDEF";
  const PR=[["생선",2,"부패가 빠른 신선 식품은 이 정도면 기준을 넘기기 쉬워요. 기준에 따라 폐기해요."],["통조림",0,"밀봉해 상온에 두는 제품은 냉장이 필요 없어요. 이 온도는 기준 밖이 아니에요."],["약",1,"온도에 약한 정도는 제품마다 달라요. 제조사 자료로 확인하기 전까지 따로 두고 쓰지 않아요."]];
  const cost=c=>[Math.max(0,60-c)*10,Math.max(0,c-60)*25], CUTS=seq(15,i=>20+i*5);
  const LIST=["문제 물건을 따로 두고 표시해요","온도 기록을 그대로 보존해요","담당자와 제조사 기준을 확인해요","판정 결과를 기록해요","기준대로 쓰거나 폐기해요"], MIXE=[LIST[3],LIST[0],LIST[4],LIST[2],LIST[1]];
  const SHAPE=[t=>BASE+5*[60,150,240,330].reduce((m,c)=>Math.max(m,Math.exp(-(((t-c)/7)**2))),0),t=>BASE+6*Math.exp(-(((t-200)/80)**2)),t=>t<100?BASE:t<140?BASE+(t-100)*.325:18];
  const CZ=["문을 자주 열었어요","단열이나 냉매가 모자랐어요","냉각기가 고장 났어요"], PV=["문 열기를 줄이고 비닐 커튼과 문 열림 알림을 써요.","단열재를 두껍게 하고 냉매를 늘리고 햇볕을 피해요.","정기 점검을 하고 예비 냉각기와 온도 알림을 둬요."];
  const SIT=[["냉동 아이스크림을 상온 칸에 뒀어요","온도대"],["새벽에 온도가 올랐는데 기록이 없어요","기록 장치"],["여름 배달에서 냉매가 6시간 만에 녹았어요","단열과 냉매"],["하역 때 문을 오래 열어 창고가 8℃를 넘었어요","문 열린 시간"],["같은 우유가 여름 차 안에서 빨리 상했어요","기한과 온도"],["백신 상자의 표시 스티커 색이 변했어요","약과 백신"],["범위를 벗어난 물건을 버릴지 정해야 해요","이탈 판정"]], TOOL=SIT.map(x=>x[1]);
  const bars=(f,id,x0=0)=>{ const v=wave(f); return {v,B:chart(v,{x:x0-252,sp:14,w:11,d:40,unit:8,id,lag:6,tone:i=>v[i]>LIM?"bad":"acc"})}; };
  const hrsL=B=>[under(B[0],"0시간",{tone:"mute"}),under(B[18],"3시간",{tone:"mute"}),under(B[36],"6시간",{tone:"mute"})];
  const limW=[{p:[[-262,30,LIM*8],[262,30,LIM*8]],tone:"bad"}];
  return {id:"excursion",title:"온도가 벗어났다면",sub:"벗어난 정도와 시간을 읽고, 기준과 절차로 판단해요.",legend:EX,key:"온도 이탈 판정 폐기 확인 필요 기준 절차 원인",
    init:()=>({step:0,pk:12,dur:60,cs:0,j:-1,ans:[-1,-1,-1,-1,-1,-1],pd:0,v:-1,pa:[-1,-1,-1],cut:40,ord:[],err:0,sh:0,cz:-1,ca:[-1,-1,-1],q:0,tk:-1,ta:[-1,-1,-1,-1,-1,-1,-1]}),
    enter:S=>{ S.ord=[]; S.err=0; },
    changed:(S,k)=>{ if(k==="cs") S.j=S.ans[S.cs]; if(k==="j") S.ans[S.cs]=S.j; if(k==="pd") S.v=S.pa[S.pd]; if(k==="v") S.pa[S.pd]=S.v; if(k==="sh") S.cz=S.ca[S.sh]; if(k==="cz") S.ca[S.sh]=S.cz; if(k==="tk") S.ta[S.q]=S.tk; },
    acts:{pick:(S,t)=>{ if(t===LIST[S.ord.length]) S.ord.push(t); else S.err++; }, reset:S=>{ S.ord=[]; S.err=0; }, nx:S=>{ S.q=(S.q+1)%7; S.tk=S.ta[S.q]; }},
    goals:[["얼마나, 얼마나 오래",0],["판정하기",1],["물건마다 달라요",2],["버리는 기준과 비용",3],["기준과 절차",4],["원인 찾기",5],["3장 되짚기",6]],
    hud:S=>{ const s=S.step; if(s===0){ const f=ev(S.pk,S.dur); return [["벗어난 정도","+"+(S.pk-LIM)+"℃",0],["넘은 시간",mins(f)+"분",1]]; } if(s===1) return [["맞힌 사례",S.ans.filter((a,i)=>a===judge(CS[i][0],mins(ev(...CS[i])))).length+" / 6",1]]; if(s===2) return [["맞힌 물건",S.pa.filter((a,i)=>a===PR[i][1]).length+" / 3",1]];
      if(s===3){ const [a,b]=cost(S.cut); return [["버린 손해",a,0],["쓴 손해",b,0],["합계",a+b,1]]; } if(s===4) return [["이은 절차",S.ord.length+" / 5",1],["헤맨 횟수",S.err+"번",0]]; if(s===5) return [["맞힌 원인",S.ca.filter((a,i)=>a===i).length+" / 3",1]]; return [["맞힌 상황",S.ta.filter((a,i)=>a===i).length+" / 7",1]]; },
    steps:[
      {n:"이탈",k:"직접 해보기",h:"얼마나 높고, 얼마나 오래였나",
       b:`<p>허용 범위를 벗어난 일을 <b>온도 이탈</b>이라고 해요. 높이와 시간을 함께 봐요. 둘 중 하나만 보면 판단이 틀려요.</p>`,
       c:S=>{ const f=ev(S.pk,S.dur), m=mins(f); return ctl(range("가장 높은 온도","pk",S.pk,9,20,1,S.pk+"℃","9℃","20℃")+range("높은 채 머문 시간","dur",S.dur,10,240,10,S.dur+"분","짧게","길게"))+`<p>기준 8℃보다 <b>${S.pk-LIM}℃</b> 높았고, 8℃를 넘은 시간은 <b>${m}분</b>이에요. ${m>=120?"오래 머물렀어요.":"비교적 짧았어요."}</p>`; },
       scene:S=>{ const f=ev(S.pk,S.dur), {v,B}=bars(f,"e"), k=v.indexOf(Math.max(...v)); return {B,W:limW,L:[above(B[k],S.pk+"℃",{tone:"bad"}),...hrsL(B)]}; }},
      {n:"판정",k:"직접 해보기",h:"괜찮음, 확인 필요, 폐기를 골라요",
       b:`<p>예시 기준: 넘은 시간 30분 이하에 최고 10℃ 이하는 <b>괜찮음</b>, 4시간 초과 또는 15℃ 초과는 <b>폐기</b>, 나머지는 <b>확인 필요</b>예요.</p>`,
       c:S=>{ const [pk,dur]=CS[S.cs], m=mins(ev(pk,dur)), a=judge(pk,m); return ctl(picks("사례","cs",[..."ABCDEF"],S.cs)+picks("판정","j",VD,S.j))+`<p>최고 <b>${pk}℃</b>, 넘은 시간 <b>${m}분</b>. ${S.j<0?"판정을 골라 보세요.":S.j===a?`맞아요. <b>${VD[a]}</b>이에요.`:`기준으로는 <b>${VD[a]}</b>이에요. 다시 봐요.`}</p>`; },
       r:`이 기준은 예시예요. 실제 기준은 물건과 제조사 자료에 따라 정해요.`,
       scene:S=>{ const [pk,dur]=CS[S.cs], f=ev(pk,dur), {v,B}=bars(f,"e"), k=v.indexOf(Math.max(...v)); return {B,W:limW,L:[above(B[k],`사례 ${LET[S.cs]} · ${pk}℃`,{tone:"sun"}),...hrsL(B)]}; }},
      {n:"물건마다",k:"직접 해보기",h:"같은 이탈도 물건에 따라 달라요",
       b:`<p>12℃까지 올라 2시간 머문 같은 이탈이에요. 생선, 통조림, 약은 같은 판정일까요? 물건을 고르고 판정해 봐요.</p>`,
       c:S=>{ const p=PR[S.pd]; return ctl(picks("물건","pd",PR.map(x=>x[0]),S.pd)+picks("판정","v",VD,S.v))+`<p>${S.v<0?"판정을 골라 보세요.":S.v===p[1]?`맞아요. <b>${VD[p[1]]}</b>. `:`<b>${VD[p[1]]}</b>이에요. `}${S.v<0?"":p[2]}</p>`; },
       r:`물건마다 정해진 기준이 달라요. 개인이 어림으로 먹거나 쓰지 않고 기준과 절차를 따라요.`,
       scene:S=>{ const f=ev(12,120), {v,B}=bars(f,"e",60), p=[part("pack","pr",-300,0,{w:70,d:54,h:50,m:"acc",text:"생선",fs:15}),part("pack","pr",-300,0,{w:70,d:54,h:50,m:"steel",text:"통조림",fs:13}),part("pack","pr",-300,0,{w:70,d:54,h:50,m:"white",text:"약",fs:17})][S.pd]; return {B:[p,...B],W:limW.map(w=>({p:w.p.map(([x,y,z])=>[x+60,y,z]),tone:"bad"})),L:[above(p,PR[S.pd][0],{tone:"sun"}),above(B[18],"12℃ · 2시간",{tone:"bad"})]}; }},
      {n:"비용",k:"직접 해보기",h:"버리는 것도 쓰는 것도 손해예요",legend:"손해 숫자는 설명을 위해 만든 예시예요.",
       b:`<p>위험도 0~100의 사건 100개가 있고, 60이 넘으면 정말 나빠요. <b>버릴 기준선</b>을 낮추면 멀쩡한 걸 버리고, 높이면 나쁜 걸 써요.</p>`,
       c:S=>{ const [a,b]=cost(S.cut); return ctl(range("이 위험도부터 버려요","cut",S.cut,20,90,5,S.cut,"엄격","느슨"))+`<p>멀쩡한 걸 버린 손해 ${a} + 나쁜 걸 쓴 손해 ${b} = <b>${a+b}</b>이에요.</p>`; },
       r:`실제로는 정답선을 몰라요. 그래서 제조사 자료와 시험으로 기준을 정하고, 감으로 정하지 않아요.`,
       scene:S=>{ const v=CUTS.map(c=>cost(c)[0]+cost(c)[1]), B=chart(v,{sp:36,w:28,d:50,unit:.2,id:"co",lag:20,tone:i=>CUTS[i]===S.cut?"sun":CUTS[i]<60?"violet":"bad"}), k=CUTS.indexOf(S.cut); return {B,L:[above(B[k],"합계 "+v[k],{tone:"sun"}),under(B[0],"엄격 20",{tone:"mute"}),under(B[14],"느슨 90",{tone:"mute"})]}; }},
      {n:"절차",k:"직접 해보기",h:"기준과 절차대로 움직여요",
       b:`<p>이탈이 생기면 개인이 어림으로 판단하지 않아요. 정해진 절차를 순서대로 눌러 보세요.</p>`,
       c:S=>{ const left=MIXE.filter(t=>!S.ord.includes(t)); return ctl((left.length?`<div class="lb">다음 절차는?</div><div class="picks">${left.map(t=>`<button class="btn pick" type="button" data-run="pick" data-text="${t}">${t}</button>`).join("")}</div>`:"")+act("reset","처음부터",1))+`<p>${S.ord.length===5?"모두 이었어요. 마지막 결정까지 기록이 남아요.":S.err?`순서가 달라요. ${S.err}번 헤맸어요. 먼저 더 나빠지지 않게 하는 일부터예요.`:"가장 먼저 할 일은 더 퍼지지 않게 막는 일이에요."}</p>`; },
       scene:S=>{ const n=S.ord.length, f=i=>i<n?{}:{m:"off",st:"off"}, N=[part("pack","n0",-280,0,{w:56,d:44,h:40,m:n>0?"sun":"off"}),part("logistics3Logger","n1",-140,0,f(1)),part("person","n2",0,0,{h:56,m:n>2?"acc":"off"}),part("doc","n3",140,0,{w:46,d:20,h:56,m:n>3?"white":"off"}),part("safe","n4",280,0,{m:n>4?"steel":"off",icon:"check"})], nm=["격리","기록 보존","확인","판정 기록","처리"]; return {B:N,L:N.map((b,i)=>(i%2?above:under)(b,i<n?nm[i]:"?",{tone:i<n?"sun":"mute"})),W:N.slice(0,4).map((b,i)=>({...link(b,N[i+1]),tone:i<n-1?"road":"cut"}))}; }},
      {n:"원인",k:"직접 해보기",h:"그래프 모양이 원인을 알려 줘요",
       b:`<p>그래프의 <b>모양</b>을 보면 원인을 짐작할 수 있어요. 모양을 고르고 원인을 맞혀 보세요.</p>`,
       c:S=>{ const ok=S.cz===S.sh; return ctl(picks("그래프","sh",["가","나","다"],S.sh)+picks("원인","cz",CZ,S.cz))+`<p>${S.cz<0?"원인을 골라 보세요.":ok?`맞아요. 다음에는 ${PV[S.sh]}`:"이 모양은 다른 원인에 더 가까워요. 다시 봐요."}</p>`; },
       scene:S=>{ const {v,B}=bars(SHAPE[S.sh],"e"), k=v.indexOf(Math.max(...v)); return {B,W:limW,L:[above(B[k],`그래프 ${"가나다"[S.sh]}`,{tone:"sun"}),...hrsL(B)]}; }},
      {n:"되짚기",k:"직접 해보기",h:"3장의 도구를 상황에 맞게 골라요",
       b:`<p>이 장에서 쓴 도구를 모았어요. 상황을 읽고 가장 먼저 떠올릴 도구를 골라 보세요.</p>`,
       c:S=>{ const q=SIT[S.q], ok=S.tk===S.q; return ctl(picks("도구","tk",TOOL,S.tk)+act("nx","다음 상황",1))+`<p><b>${S.q+1}. ${q[0]}</b><br>${S.tk<0?"어떤 도구가 먼저일까요?":ok?"맞아요.":`${TOOL[S.q]}이 먼저예요.`}</p>`; },
       r:`콜드 체인은 한 고리가 아니라 모든 고리가 이어져야 지켜져요.`,
       scene:S=>{ const B=SIT.map((_,i)=>part("pack","t"+i,-270+i*90,0,{w:56,d:44,h:i===S.q?50:34,m:S.ta[i]===i?"green":S.ta[i]>=0?"bad":i===S.q?"sun":"card",text:String(i+1),fs:18})); return {B,L:[above(B[S.q],"지금 상황",{tone:"sun"})]}; }}
    ]};
})();
