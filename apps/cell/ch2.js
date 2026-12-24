"use strict";
/* ═════════ 2장 DNA 읽고 베끼기 ═════════
   새 부품 셋: cell2Helix(이중나선) · cell2Nuc(히스톤에 감긴 DNA) · cell2Chrom(염색체) */
// 이중나선: n쌍, tw는 꼬임(0이면 곧은 사다리), ph는 처음 각도, sq는 글자 순서
ART.cell2Helix=(w,d,h,o)=>{
  const n=o.n||14, tw=o.tw??1, ph=o.ph||0, R=Math.min(w,d)/2-10, cx=w/2, cy=d/2, sq=o.sq||"GATTACAGCATGCA", dz=(h-18)/Math.max(1,n-1), K=34.3*Math.PI/180;
  const COL={A:"var(--acc)",T:"#eef2f7",G:"var(--sun)",C:"#35445f"}, PR={A:"T",T:"A",G:"C",C:"G"}, it=[];
  const at=(i,s)=>{ const a=ph+i*K*tw+s*Math.PI; return [cx+R*Math.cos(a),cy-R*Math.sin(a),9+i*dz]; };
  for(let i=0;i<n;i++){ const c=sq[i%sq.length];
    for(const s of [0,1]){ const q=at(i,s), l=s?PR[c]:c, ax=[cx,cy,q[2]];
      it.push([q[0]+q[1],line([ax,q],"var(--outline)",8.5)+line([ax,q],COL[l],5.5)]);
      it.push([q[0]+q[1]+.1,disc(q[0],q[1],q[2],7.5,s?"#5b6c8a":"#93a3b6")]);
      if(i<n-1){ const r=at(i+1,s); it.push([(q[0]+r[0]+q[1]+r[1])/2,line([q,r],"var(--outline)",6.5)+line([q,r],s?"#5b6c8a":"#93a3b6",3.6)]); } } }
  return it.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("");
};
SIZE.cell2Helix=[120,120,240];
// 뉴클레오솜: 히스톤 덩어리에 DNA가 turns바퀴 감겨요
ART.cell2Nuc=(w,d,h,o)=>{
  const T=o.turns??1.65, cx=w/2, cy=d/2, rc=Math.min(w,d)*.27, hh=h*.62, z0=h*.12, r=rc+5, N=Math.max(2,Math.round(T*18));
  let s="", back="", front="";
  if(T>0){
    const th=k=>-.6+k/N*T*2*Math.PI, pt=k=>[cx+r*Math.cos(th(k)),cy-r*Math.sin(th(k)),z0+hh*.1+k/N*hh*.8], p=[];
    for(let k=0;k<=N;k++) p.push(pt(k));
    const tg=k=>[-Math.sin(th(k)),-Math.cos(th(k))], a=tg(0), b=tg(N), L=w*.42;
    p.unshift([p[0][0]-a[0]*L,p[0][1]-a[1]*L,p[0][2]]); p.push([p.at(-1)[0]+b[0]*L,p.at(-1)[1]+b[1]*L,p.at(-1)[2]]);
    for(let k=0;k<p.length-1;k++){ const g=line([p[k],p[k+1]],"var(--outline)",7)+line([p[k],p[k+1]],"var(--sun)",4.2); (p[k][0]+p[k+1][0]+p[k][1]+p[k+1][1]-2*(cx+cy)<0?back+=g:front+=g); }
  }
  s=back+cyl(cx,cy,z0,rc,hh,MAT[o.m||"violet"])+disc(cx,cy,z0+hh,rc*.7,"rgba(255,255,255,.25)",NOL)+front;
  return s;
};
SIZE.cell2Nuc=[110,110,130];
// 염색체: pair=1이면 복제 뒤의 X 모양(자매 염색분체 둘), 0이면 막대 하나. cen은 잘록한 곳의 위치(0~1)
ART.cell2Chrom=(w,d,h,o)=>{
  const pair=o.pair??1, cx=w/2, y0=8, y1=d-8, yc=y0+(y1-y0)*(o.cen??.4), g=pair?Math.min(15,w*.24):0, m=MAT[o.m||"acc"];
  const arms=pair?[[[cx-g,y0,3],[cx,yc,3],[cx+g,y1,3]],[[cx+g,y0,3],[cx,yc,3],[cx-g,y1,3]]]:[[[cx,y0,3],[cx,yc,3],[cx,y1,3]]], ww=pair?11:15;
  return arms.map(a=>line(a,"var(--outline)",ww+5)).join("")+arms.map(a=>line(a,m[1],ww)).join("")+arms.map(a=>line(a,"rgba(255,255,255,.4)",3)).join("")+disc(cx,yc,4,pair?7:8,"#35445f");
};
SIZE.cell2Chrom=[56,150,6];

/* ═════════ 이중나선의 모양 ═════════ */
const DNASTRUCT=(()=>{
  const ORD=["A","T","G","C"], LT={A:"acc",T:"",G:"sun",C:"dark"}, MT={A:"acc",T:"steel",G:"sun",C:"navy"}, PR={A:"T",T:"A",G:"C",C:"G"}, BOND={A:2,T:2,G:3,C:3}, BIG={A:1,T:0,G:1,C:0}, NAME={A:"아데닌",T:"타이민",G:"구아닌",C:"사이토신"};
  const tile=(id,t,x,y,tone,w=44,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.62),tone,...o});
  const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const says=t=>`<p>${t}</p>`, comp=s=>[...s].map(c=>PR[c]).join(""), rcomp=s=>[...comp(s)].reverse().join(""), f1=v=>String(Math.round(v*10)/10);
  // 코드 표: 생물마다 G와 C가 차지하는 비율(%), 어림값
  const SPEC=[["말라리아 원충",19],["효모",38],["사람",41],["대장균",51],["결핵균",65]];
  const GAUGE=108, SZ=t=>BIG[t]?70:38, TOP="ATGCCGTA", SEQ6=["ATGCCG","GGATCA","TTAGCG"];
  const CLUE=[["X 모양 무늬","X 모양으로 퍼진 점은 둘레를 빙 도는 <b>나선</b>일 때 나타나요."],["점의 간격","점이 같은 간격으로 늘어서면 <b>같은 모양이 되풀이</b>돼요. 한 바퀴가 약 3.5 nm, 글자 한 쌍은 약 0.34 nm 간격이에요."],["글자 비율 표","A와 T, G와 C의 양이 같아요. 이 둘이 <b>짝</b>이라는 단서예요."],["굵기","폭이 어디서나 약 2 nm로 같으니 <b>큰 글자와 작은 글자</b>가 짝을 이룬다고 볼 수 있어요."]];
  const start=()=>({b:0,top:0,mate:2,tw:40,w:[],miss:0,last:null,sp:2,sq:0,wr:0,cl:0});
  const gcOf=S=>SPEC[S.sp][1], aOf=S=>(100-gcOf(S))/2, gOf=S=>gcOf(S)/2;
  return {id:"dnahelix",title:"이중나선의 모양",sub:"네 글자가 어떻게 짝을 짓고, 왜 꼬여 있는지 만져 봐요.",legend:"실제 크기는 아주 작아서 크게 키워 그렸어요.",key:"DNA 염기 A T G C 이중나선 상보 샤가프 5′ 3′ 프랭클린 왓슨 크릭 수소 결합",
    init:()=>start(), enter:S=>Object.assign(S,start()),
    acts:{put:(S,t)=>{ const i=S.w.length; if(i>=TOP.length) return; if(PR[TOP[i]]===t){ S.w.push(t); S.last=null; } else{ S.miss++; S.last={t}; } }, clear:S=>{ S.w=[]; S.miss=0; S.last=null; }},
    goals:[["DNA 한 조각의 세 덩어리",0],["큰 글자와 작은 글자의 짝",1],["왜 꼬여 있을까",2],["한 가닥으로 다른 가닥 쓰기",3],["글자 비율의 규칙",4],["거꾸로 읽는 방향",5],["사진에서 알아낸 모양",6]],
    hud:S=>{ const s=S.step, t=ORD[S.b];
      if(s===0) return [["글자",t+" "+NAME[t],1],["고리",(BIG[t]?2:1)+"개",0]];
      if(s===1){ const a=ORD[S.top], m=ORD[S.mate]; return [["위 가닥",a+(BIG[a]?" 큰 글자":" 작은 글자"),0],["맞은편",m,1],["결합",PR[a]===m?BOND[a]+"개":"안 맞아요",1]]; }
      if(s===2) return [["꼬임",S.tw+"%",1],["20쌍이 감긴 바퀴",f1(20*S.tw/100/10.5)+"바퀴",0]];
      if(s===3) return [["쓴 글자",S.w.length+" / "+TOP.length,1],["틀린 횟수",S.miss+"번",0]];
      if(s===4) return [["A = T",f1(aOf(S))+"%",1],["G = C",f1(gOf(S))+"%",1],["A + G",f1(aOf(S)+gOf(S))+"%",0]];
      if(s===5) return [["처음 가닥","5′-"+SEQ6[S.sq]+"-3′",0],["맞은편(5′→3′)","5′-"+rcomp(SEQ6[S.sq])+"-3′",1]];
      return [["단서",CLUE[S.cl][0],1],["모형 발표","1953년",0]]; },
    steps:[
      {n:"한 조각",k:"개념",h:"인산, 당, 글자가 한 조각이에요",
       b:`<p>DNA는 같은 모양의 작은 조각이 줄줄이 이어진 기차예요. 조각 하나는 <b>인산</b>, <b>당</b>, 글자 노릇을 하는 <b>염기</b>로 되어 있어요.</p><p>염기는 A, T, G, C 네 가지예요.</p>`,
       c:S=>{ const t=ORD[S.b]; return ctl(picks("염기 하나 골라 보기","b",ORD,S.b))+says(`<b>${t} ${NAME[t]}</b>은 고리가 ${BIG[t]?2:1}개인 ${BIG[t]?"큰":"작은"} 글자예요. A와 G는 크고, T와 C는 작아요.`); },
       r:`염기 A와 G를 퓨린, T와 C를 피리미딘이라고 불러요. 크기 차이가 다음 단계의 열쇠예요.`,
       scene:S=>{ const t=ORD[S.b], B=[{id:"ph",x:-300,y:-62,z:0,w:44,d:44,h:30,tone:"bad",...CYL},{id:"sg",x:-196,y:-64,z:0,w:48,d:48,h:22,tone:"thin"},{id:"r1",x:-92,y:-64,z:0,w:48,d:48,h:14,top:t,ts:22,tone:LT[t],...CYL},{id:"r2",x:-44,y:-64,z:0,w:48,d:48,h:BIG[t]?14:2,tone:BIG[t]?LT[t]:"ghost",...CYL}];
         [["A",-236,92],["T",-124,48],["G",-56,92],["C",56,48]].forEach(([c,x,w])=>B.push(tile("k"+c,c,x,70,LT[c],w,{h:c===t?26:12,hit:["b",ORD.indexOf(c)]})));
         return {B,W:[{p:[[-256,-40,12],[-196,-40,12]],tone:"solid"},{p:[[-148,-40,12],[-92,-40,12]],tone:"solid"}],L:[tag("lp",-278,-40,30,"인산",{dy:-22}),tag("ls",-172,-40,22,"당"),tag("lb",-60,-40,18,`${t} ${NAME[t]}`),tag("lr",-20,230,0,"큰 글자 둘, 작은 글자 둘",{tone:"mute",dy:0})],V:[[-310,-80,0],[130,230,0]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"큰 글자는 작은 글자와 짝이에요",
       b:`<p>두 뼈대 사이의 폭은 어디서나 똑같아요. 그래서 <b>큰 글자 하나와 작은 글자 하나</b>가 짝을 지어요. A는 T와, G는 C와만 손잡이(수소 결합)가 맞아요.</p>`,
       c:S=>{ const a=ORD[S.top], m=ORD[S.mate], ok=PR[a]===m, w=SZ(a)+SZ(m); return ctl(picks("위 가닥 글자","top",ORD,S.top)+GAP+picks("맞은편에 붙일 글자","mate",ORD,S.mate))+says(ok?`<b>${a}와 ${m}</b>는 폭이 딱 맞고, 수소 결합 ${BOND[a]}개가 맞물려요.`:w>GAUGE?"큰 글자 둘은 너무 넓어서 사다리가 부풀어요.":w<GAUGE?"작은 글자 둘은 폭이 남아서 서로 손이 닿지 않아요.":"폭은 맞아도 손잡이 모양이 달라서 단단히 붙지 못해요."); },
       r:`수소 결합은 약한 힘이라 효소가 쉽게 풀 수 있어요. 그래서 복제할 때 두 가닥을 풀 수 있어요.`,
       scene:S=>{ const a=ORD[S.top], m=ORD[S.mate], ok=PR[a]===m, sa=SZ(a), sm=SZ(m), w=sa+sm, y1=-72, y2g=y1+GAUGE, y2=Math.max(y2g,y1+w), B=[{id:"r1",x:-210,y:y1-16,z:0,w:420,d:16,h:14,tone:"dark"},{id:"r2",x:-210,y:y2,z:0,w:420,d:16,h:14,tone:"dark"},
           tile("ga","G",-150,y1,"ghost",60,{d:70}),tile("gc","C",-150,y2g-38,"ghost",60,{d:38}),tile("gt","T",120,y1,"ghost",60,{d:38}),tile("gb","A",120,y2g-70,"ghost",60,{d:70}),
           tile("ta",a,-30,y1,LT[a],60,{d:sa}),tile("tm",m,-30,y2-sm,ok?LT[m]:"bad",60,{d:sm})];
         if(ok) seq(BOND[a],i=>B.push({id:"bd"+i,x:-6+(i-(BOND[a]-1)/2)*20,y:y1+sa-4,z:12,w:12,d:8,h:6,tone:"thin",...CYL}));
         const msg=ok?"딱 맞아요":w>GAUGE?"너무 넓어요":w<GAUGE?"너무 좁아요":"손잡이가 안 맞아요";
         return {B,L:[tag("res",0,y1,24,msg,{tone:ok?"ok":"bad",dy:-34}),tag("gg",150,y1-10,0,"뼈대 사이 폭은 늘 같아요",{tone:"mute",dy:-22})],V:[[-220,-140,0],[220,100,0]]}; }},
      {n:"꼬임",k:"직접 해보기",h:"사다리가 꼬이면 글자가 숨어요",legend:"20쌍만 그렸어요. 실제 DNA는 아주 길어요.",
       b:`<p>사다리를 비틀면 <b>이중나선</b>이 돼요. 한 바퀴에 약 10.5쌍이에요. 물을 좋아하는 뼈대는 바깥으로, 물을 싫어하는 글자는 안쪽으로 가요.</p>`,
       c:S=>{ const tw=S.tw/100; return ctl(range("꼬는 정도","tw",S.tw,0,100,5,S.tw+"%","곧은 사다리","꼬인 나선"))+says(S.tw<20?"곧게 서 있으면 글자가 물에 그대로 드러나요.":S.tw<95?`20쌍이 <b>${f1(20*tw/10.5)}바퀴</b> 감겼어요. 꼬일수록 글자가 안쪽으로 숨어요.`:`20쌍이 <b>${f1(20/10.5)}바퀴</b>예요. 글자는 안쪽에 숨고 뼈대가 물과 만나요.`); },
       scene:S=>{ const tw=S.tw/100, a=part("cell2Helix","h0",-150,0,{n:20,tw:0,ph:.6,sq:"GATTACAGCATGCATTAGCA"}), b=part("cell2Helix","h1",110,0,{n:20,tw,ph:.6,sq:"GATTACAGCATGCATTAGCA"}); return {B:[a,b],L:[under(a,"곧은 사다리",{tone:"mute"}),under(b,`꼬임 ${S.tw}%`,{tone:"sun"}),...(S.tw>=95?[above(b,"글자가 안쪽에 숨었어요",{tone:"ok"})]:S.tw<=10?[above(b,"글자가 물에 드러나요",{tone:"bad"})]:[])],V:[[-150,0,270]]}; }},
      {n:"가닥 쓰기",k:"직접 해보기",h:"한 가닥만 알면 나머지가 정해져요",
       b:`<p>위 가닥이 <b>${TOP}</b>예요. 맞은편 글자를 차례로 눌러서 새 가닥을 써 보세요. 틀리면 그 자리가 붉게 변해요.</p>`,
       c:S=>{ const i=S.w.length, done=i>=TOP.length; return ctl((done?"":chips("다음 글자","put",ORD))+act("clear","처음부터",1))+says(done?`<b>${comp(TOP)}</b> 완성! 한 가닥으로 다른 가닥이 저절로 정해져요. 복제 때 이 성질을 써요.`:S.last?`${S.last.t}는 안 맞아요. ${TOP[i]}의 짝을 떠올려 봐요.`:i?`${i}개를 맞게 썼어요. 틀린 횟수는 ${S.miss}번이에요.`:"왼쪽 글자부터 하나씩 써 봐요."); },
       scene:S=>{ const i=S.w.length, B=[], W=[]; [...TOP].forEach((c,k)=>{ const x=-216+k*54; B.push(tile("u"+k,c,x,-54,LT[c],44,{h:k===i?24:12})); if(k<i){ B.push(tile("d"+k,S.w[k],x,10,LT[S.w[k]],44)); W.push({p:[[x+22,-8,4],[x+22,8,4]],tone:"solid"}); } else if(k===i) B.push(tile("d"+k,S.last?S.last.t:"?",x,10,S.last?"bad":"ghost",44)); else B.push(tile("d"+k,"",x,10,"ghost",44)); });
         return {B,W,L:[tag("o1",-340,-54,0,"원래 가닥",{tone:"mute",dy:-12}),tag("o2",-340,10,0,"새로 쓸 가닥",{tone:"mute",dy:10})],V:[[-370,-90,0],[230,60,0]]}; }},
      {n:"글자 비율",k:"직접 해보기",h:"A와 T는 같은 양이에요",legend:"비율은 어림값이에요. 두 가닥 DNA 전체에서 센 값이에요.",
       b:`<p>생물 종마다 글자 비율이 달라도 <b>A의 양은 T와, G의 양은 C와 같아요</b>. 이 규칙을 알아낸 사람의 이름을 따서 샤가프 규칙이라고 해요.</p>`,
       c:S=>{ const a=aOf(S), g=gOf(S); return ctl(picks("어느 생물의 DNA일까요?","sp",SPEC.map(s=>s[0]),S.sp))+says(`G와 C가 ${gcOf(S)}%이면 A=T=(100−${gcOf(S)})÷2=<b>${f1(a)}%</b>, G=C=<b>${f1(g)}%</b>예요. A+G는 늘 ${f1(a+g)}%예요.`); },
       r:`한 가닥뿐인 일부 바이러스 DNA는 짝이 없어서 이 규칙이 맞지 않아요.`,
       scene:S=>{ const v=[aOf(S),aOf(S),gOf(S),gOf(S)], B=chart(v,{sp:100,w:62,d:70,unit:4.6,id:"cb",lag:50,tone:i=>MT[ORD[i]]}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${ORD[i]} ${f1(v[i])}%`,{tone:i%2?"mute":""})),V:[[0,0,250]]}; }},
      {n:"읽는 방향",k:"직접 해보기",h:"가닥에는 방향이 있어요",
       b:`<p>두 가닥은 <b>반대 방향</b>으로 달려요. 한쪽 끝은 5′, 반대쪽 끝은 3′예요. 글로는 5′에서 3′ 순서로 써요.</p>`,
       c:S=>{ const q=SEQ6[S.sq]; return ctl(picks("처음 가닥","sq",SEQ6.map(s=>"5′-"+s+"-3′"),S.sq)+picks("맞은편 쓰기","wr",["그림 그대로","약속대로 5′→3′"],S.wr))+says(S.wr?`뒤집어 읽으면 <b>5′-${rcomp(q)}-3′</b>이에요.`:`그림 순서로는 <b>3′-${comp(q)}-5′</b>이에요.`); },
       r:`거꾸로 읽고 글자마다 짝을 바꾸는 것을 ‘역상보’라고 해요.`,
       scene:S=>{ const q=[...SEQ6[S.sq]], n=q.length, B=[], res=S.wr?rcomp(SEQ6[S.sq]):comp(SEQ6[S.sq]), x0=-(n*54-10)/2, xe=x0+n*54-10;
         q.forEach((c,i)=>{ const x=x0+i*54; B.push(tile("u"+i,c,x,-100,LT[c],44),tile("d"+i,PR[c],x,-30,LT[PR[c]],44),tile("w"+i,res[i],x,140,LT[res[i]],44)); });
         const ends=(id,y,l,r)=>[tile(id+"l",l,x0-58,y,"ghost",40),tile(id+"r",r,xe+14,y,"ghost",40)];
         B.push(...ends("e1",-100,"5′","3′"),...ends("e2",-30,"3′","5′"),...ends("e3",140,S.wr?"5′":"3′",S.wr?"3′":"5′"));
         return {B,W:[{p:[[x0,-130,4],[xe,-130,4]],tone:"solid",arrow:1},{p:[[xe,18,4],[x0,18,4]],tone:"solid",arrow:1}],L:[tag("o1",(x0+xe)/2,-140,0,"위 가닥 5′→3′",{dy:-26,tone:"mute"}),tag("o2",(x0+xe)/2,18,0,"맞은편 5′→3′",{dy:38,tone:"mute"}),tag("o3",x0-110,140,0,"글로 옮기면",{tone:"sun",dy:0})],V:[[x0-130,-160,0],[xe+70,170,0]]}; }},
      {n:"사진 단서",k:"직접 해보기",h:"사진 한 장에서 모양을 알아냈어요",legend:"사진 무늬는 단순하게 줄여 그린 그림이에요.",
       b:`<p>1953년 왓슨과 크릭이 이중나선 모형을 발표했어요. 로절린드 프랭클린이 이끈 <b>X선 사진</b>이 큰 단서였어요. 단서를 하나씩 골라 보세요.</p>`,
       c:S=>ctl(picks("무슨 단서일까요?","cl",CLUE.map(c=>c[0]),S.cl))+says(CLUE[S.cl][1]),
       r:`DNA에 X선을 쏘면 점 무늬가 생겨요. 무늬의 모양과 간격을 계산하면 분자의 모양을 짐작할 수 있어요.`,
       scene:S=>{ const c=S.cl, B=[];
         if(c<2){ B.push({id:"plate",x:-300,y:-100,z:0,w:200,d:200,h:8,tone:"dark"});
           [1,2,3].forEach(k=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],j)=>B.push({id:`sx${k}${j}`,x:-200+a*k*26-6,y:b*k*26-6,z:8,w:12,d:12,h:5,tone:c===0?"sun":"thin",...CYL})));
           [-1,1].forEach((s,j)=>[-45,0,45].forEach((x,i)=>B.push({id:`sr${j}${i}`,x:-200+x-6,y:s*80-6,z:8,w:12,d:12,h:5,tone:c===1?"sun":"thin",...CYL}))); }
         else if(c===2) B.push(...chart([30,30,20,20],{x:-260,sp:62,w:48,d:60,unit:5,id:"sb",tone:i=>MT[ORD[i]]}));
         else B.push({id:"rail1",x:-300,y:-40,z:0,w:200,d:14,h:12,tone:"dark"},{id:"rail2",x:-300,y:26,z:0,w:200,d:14,h:12,tone:"dark"},{id:"gauge",x:-300,y:-26,z:0,w:200,d:52,h:2,tone:"ghost"});
         const hx=part("cell2Helix","hx",120,0,{n:16,ph:.4,sq:"GATTACAGCATGCATT"});
         return {B:[...B,hx],L:[tag("pl",-200,0,c===2?160:40,["X 모양의 점들","같은 간격의 점 줄","A=T, G=C","폭 약 2 nm"][c],{tone:"sun"}),under(hx,"이중나선 모형",{tone:"mute"})],W:[{p:[[-90,0,6],[40,0,6]],tone:"solid",arrow:1}],V:[[-300,-120,0],[180,120,250]]}; }}
    ]};
})();

/* ═════════ 긴 실을 작은 방에 ═════════ */
const PACK=(()=>{
  const tile=(id,t,x,y,tone,w=44,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.62),tone,...o});
  const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const says=t=>`<p>${t}</p>`, f1=v=>String(Math.round(v*10)/10);
  // 코드 표: 글자 쌍 한 개의 높이(m), 생물별 글자 쌍 수와 DNA가 담긴 곳의 지름(µm), 어림값
  const NM=.34e-9, ORG=[["대장균",4.6e6,2],["효모",12e6,2],["사람",6.4e9,6]], HUMAN=ORG[2][1]*NM;
  const fl=m=>m>=1?`${f1(m)} m`:m>=1e-3?`${Math.round(m*1e4)/10} mm`:`${f1(m*1e6)} µm`;
  // 실이 굵어지는 단계: 이름, 폭(nm), 처음보다 짧아진 배수(어림)
  const LV=[["맨 DNA",2,1],["구슬 꿴 실",11,6],["굵은 실",30,40],["고리 묶음",300,400],["더 말아 올림",700,2000],["염색체",1400,10000]], CH1=248.96e6*NM;
  // 염색체: 이름, 글자 쌍 수(100만 쌍), 잘록한 곳의 위치(0~1, 어림)
  const CHR=[["1번",248.96,.48],["7번",159.35,.39],["21번",46.71,.27],["X",156.04,.38],["Y",57.23,.2]];
  const CELL=[["분열 직전의 세포","가장 촘촘해요","DNA를 나눠 가지려고 염색체로 가장 촘촘히 말려요. 이때는 유전자를 거의 읽지 않아요."],["평소의 몸 세포","대부분 풀려 있어요","대부분 풀려 있고 쓰지 않는 부분만 촘촘해요. 세포 종류마다 촘촘한 곳이 달라요."],["정자","아주 촘촘해요","히스톤 대신 프로타민이라는 단백질이 DNA를 더 촘촘히 감아서 핵이 아주 작아요."],["성숙한 적혈구","DNA가 없어요","사람의 성숙한 적혈구는 핵을 내보내요. 그래서 DNA가 없어요."]];
  const start=()=>({o:2,d:6,tn:1.65,lv:0,ch:0,cp:0,lo:0,ty:1});
  const ratio=d=>HUMAN/(d*1e-6), km=d=>HUMAN*(.065/(d*1e-6))/1000;
  const wrap=S=>Math.round(147*S.tn/1.65);
  const solenoid=(id,x,y,n,w,tone)=>seq(n,i=>({id:id+i,x:x-w/2,y:y-w/2,z:i*15,w,d:w,h:13,tone,...CYL}));
  return {id:"pack",title:"긴 실을 작은 방에",sub:"2 m짜리 실이 6 µm의 핵 안에 어떻게 들어갈까요?",legend:SIM,key:"DNA 길이 핵 히스톤 뉴클레오솜 염색체 염색질 접힘 프로타민",
    init:()=>start(), enter:S=>Object.assign(S,start()),
    goals:[["한 세포 DNA의 길이",0],["핵과 견주어 보기",1],["히스톤에 감기",2],["실이 굵어지는 단계",3],["염색체의 모양",4],["풀어야 읽을 수 있어요",5],["세포마다 다른 접힘",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const o=ORG[S.o]; return [["글자 쌍",big(o[1])+"쌍",0],["늘어놓은 길이",fl(o[1]*NM),1]]; }
      if(s===1) return [["핵 지름",S.d+" µm",0],["DNA ÷ 핵 지름","약 "+big(ratio(S.d))+"배",1]];
      if(s===2) return [["감긴 DNA",wrap(S)+"쌍",1],["그 길이",Math.round(wrap(S)*.34)+" nm",0]];
      if(s===3) return [["단계",LV[S.lv][0],1],["폭","약 "+num(LV[S.lv][1])+" nm",0],["1번 염색체 DNA",fl(CH1/LV[S.lv][2]),1]];
      if(s===4) return [["DNA 길이",fl(CHR[S.ch][1]*1e6*NM),1],["DNA 분자 수",(S.cp?2:1)+"개",0]];
      if(s===5) return [["읽는 효소",S.lo?"닿아요":"못 닿아요",1],["유전자 읽기",S.lo?"가능":"어려워요",0]];
      return [["세포",CELL[S.ty][0],0],["DNA",CELL[S.ty][1],1]]; },
    steps:[
      {n:"길이",k:"직접 해보기",h:"DNA를 쭉 펴면 얼마나 길까요?",legend:"높이는 한 칸에 10배씩 커지는 눈금이에요.",
       b:`<p>글자 한 쌍의 높이는 약 <b>0.34 nm</b>예요. 글자 쌍 수를 곱하면 DNA를 쭉 폈을 때의 길이가 나와요. 생물을 골라 보세요.</p>`,
       c:S=>{ const o=ORG[S.o]; return ctl(picks("생물","o",ORG.map(x=>x[0]),S.o))+says(`${big(o[1])}쌍 × 0.34 nm = <b>${fl(o[1]*NM)}</b>예요. ${S.o===2?"사람은 두 세트라 64억 쌍으로 셌고, 약 2 m나 돼요.":"세포 하나보다 훨씬 길어요."}`); },
       r:`사람의 글자 쌍은 한 세트가 약 32억 쌍이고, 몸의 세포는 두 세트를 가져요.`,
       scene:S=>{ const v=ORG.map(o=>(Math.log10(o[1]*NM*1e6)-1)*36), B=chart(v,{sp:160,w:70,d:70,unit:1,id:"lg",lag:60,min:6,tone:i=>i===S.o?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${ORG[i][0]} ${fl(ORG[i][1]*NM)}`,{tone:i===S.o?"sun":"mute"})),V:[[0,0,260]]}; }},
      {n:"핵과 견주기",k:"직접 해보기",h:"핵은 DNA보다 몇 배 작을까요?",legend:"실의 길이는 줄여서 그렸어요.",
       b:`<p>사람 세포의 핵은 지름이 약 <b>6 µm</b>이에요. 핵을 <b>테니스공</b>(6.5 cm)으로 키우면 DNA 실은 얼마나 길어질까요? 핵의 지름을 바꿔 보세요.</p>`,
       c:S=>ctl(range("핵의 지름","d",S.d,4,10,1,S.d+" µm","4 µm","10 µm"))+says(`${fl(HUMAN)} ÷ ${S.d} µm = 약 <b>${big(ratio(S.d))} 배</b>예요. 핵이 테니스공이면 실은 약 <b>${f1(km(S.d))} km</b>예요.`),
       r:`핵의 크기는 세포 종류마다 달라서 보통 5~10 µm쯤이에요.`,
       scene:S=>{ const k=km(S.d), w=Math.min(380,k*11), n={id:"nuc",x:-300,y:-40,z:0,w:80,d:80,h:60,tone:"dark",...CYL}, t={id:"th",x:-200,y:-10,z:0,w,d:12,h:12,tone:"sun"}; return {B:[n,t],L:[tag("ln",-260,0,60,"핵 = 테니스공",{dy:-24}),tag("lt",-200+w,-4,12,`실 약 ${f1(k)} km`,{tone:"sun",dy:-24})],W:[{p:[[-200+w+8,-4,6],[-200+w+60,-4,6]],tone:"mute"}],V:[[-310,-60,0],[200,40,0]]}; }},
      {n:"히스톤",k:"직접 해보기",h:"실을 실패에 감아요",
       b:`<p>DNA는 <b>히스톤</b>이라는 단백질 덩어리에 감겨요. 히스톤 8개가 한 덩어리가 돼 실패가 되고, DNA가 약 1.65바퀴 감겨요. 이 구슬을 <b>뉴클레오솜</b>이라고 해요.</p>`,
       c:S=>ctl(range("감은 바퀴","tn",S.tn,0,1.65,.05,S.tn.toFixed(2)+"바퀴","0바퀴","1.65바퀴"))+says(`감긴 DNA는 <b>${wrap(S)}쌍</b>, 길이 약 ${Math.round(wrap(S)*.34)} nm예요. ${S.tn>=1.65?"이 정도가 지름 약 11 nm 구슬 하나에 들어가요.":"더 감아 보세요."}`),
       r:`이음줄까지 치면 구슬 하나가 약 200쌍을 맡아요. 사람 세포에는 구슬이 약 3,200만 개 있어요.`,
       scene:S=>{ const nuc=part("cell2Nuc","nuc",20,0,{turns:S.tn,w:160,d:160,h:180}), b=part("bar","wb",-230,0,{w:44,d:44,h:Math.max(4,wrap(S)*1.1),m:"sun",grow:1}); return {B:[nuc,b],L:[tag("lh",20,0,128,"히스톤 8개",{dy:-20,tone:"mute"}),above(b,`감긴 DNA ${wrap(S)}쌍`,{tone:"sun"})],V:[[-250,-80,0],[220,80,190]]}; }},
      {n:"접기",k:"직접 해보기",h:"단계마다 굵어지고 짧아져요",legend:"배수는 교과서에서 쓰는 어림값이에요.",
       b:`<p>구슬 꿴 실은 다시 굵은 실로 말리고, 고리로 묶이고, 또 말려서 <b>염색체</b>가 돼요. 단계를 올려 보세요.</p>`,
       c:S=>{ const [nm,w,f]=LV[S.lv]; return ctl(range("접은 단계","lv",S.lv,0,5,1,nm,"맨 DNA","염색체"))+says(S.lv?`폭 약 ${num(w)} nm. 1번 염색체의 DNA(${fl(CH1)})가 약 <b>${fl(CH1/f)}</b>로 줄어요.`:`폭 약 2 nm. 1번 염색체 하나의 DNA만 <b>${fl(CH1)}</b>나 돼요.`); },
       r:`살아 있는 세포에서는 30 nm 굵은 실이 늘 반듯하지는 않다고 봐요. 불규칙하게 접히는 곳도 있어요.`,
       scene:S=>{ const lv=S.lv, sq="GATTACAGCATGCATTAGCA", B=[];
         if(lv===0) B.push(part("cell2Helix","f",-20,0,{n:20,tw:1,ph:.4,sq}));
         else if(lv===1) [-1,0,1].forEach(i=>B.push(part("cell2Nuc","f"+i,-20+i*100,0,{w:92,d:92,h:110,turns:1.65})));
         else if(lv===2) B.push(...solenoid("s",-20,0,8,96,"acc thin"));
         else if(lv===3){ B.push({id:"sp",x:-32,y:-12,z:0,w:24,d:24,h:190,tone:"dark"}); seq(6,i=>{ const z=i*32; B.push(prism("lL"+i,[[-32,z+4],[-98,z+20],[-32,z+36]],{axis:"y",y:-8,t:16,tone:"sun thin"}),prism("lR"+i,[[-8,z+4],[58,z+20],[-8,z+36]],{axis:"y",y:-8,t:16,tone:"sun thin"})); }); }
         else if(lv===4) B.push(...solenoid("s",-20,0,10,150,"sun thin"));
         else B.push(part("cell2Chrom","f",-20,0,{w:80,d:180,pair:1,cen:.45}));
         const len=part("bar","bl",190,0,{w:44,d:44,h:190-lv*30,m:"sun"}), thick=part("bar","bw",290,0,{w:44,d:44,h:20+lv*28,m:"acc"});
         return {B:[...B,len,thick],L:[tag("lv",-20,0,235,`${LV[lv][0]} · 폭 ${num(LV[lv][1])} nm`,{tone:"sun",dy:-6}),under(len,"길이",{tone:"mute"}),under(thick,"굵기",{tone:"mute"})],V:[[-170,-110,0],[320,110,240]]}; }},
      {n:"염색체",k:"직접 해보기",h:"복제하면 X 모양이 돼요",legend:"크기와 잘록한 곳의 위치는 어림이에요.",
       b:`<p>사람 세포에는 염색체가 <b>46개</b>(23쌍)예요. 복제 전에는 DNA 하나짜리 막대예요. 복제하면 똑같은 둘이 가운데에서 붙은 <b>X 모양</b>이 돼요.</p>`,
       c:S=>{ const c=CHR[S.ch]; return ctl(picks("염색체","ch",CHR.map(x=>x[0]),S.ch)+GAP+picks("때","cp",["복제 전","복제 뒤"],S.cp))+says(`${c[0]}의 DNA는 약 <b>${fl(c[1]*1e6*NM)}</b>예요. ${S.cp?"똑같은 DNA 둘(자매 염색분체)이 붙어 있어요.":"DNA 분자가 하나예요."}`); },
       r:`46개는 어머니와 아버지에게서 하나씩 받은 23쌍이에요. 그중 X와 Y는 성별과 관련이 있어요.`,
       scene:S=>{ const B=CHR.map((c,i)=>part("bar","cb"+i,-290+i*70,0,{w:36,d:36,h:Math.max(6,c[1]*.62),m:i===S.ch?"sun":"acc"})), c=CHR[S.ch], ch=part("cell2Chrom","chr",190,0,{w:70,d:Math.round(40+c[1]*.5),pair:S.cp,cen:c[2]}); return {B:[...B,ch],L:[...B.map((b,i)=>(i%2?under:above)(b,CHR[i][0],{tone:i===S.ch?"sun":"mute"})),tag("cl",190,Math.round(20+c[1]*.25),0,S.cp?"X 모양(복제 뒤)":"막대(복제 전)",{dy:Math.round(24+c[1]*.12),tone:"sun"})],V:[[-300,-30,0],[240,110,170]]}; }},
      {n:"풀어 읽기",k:"직접 해보기",h:"풀려야 유전자를 읽을 수 있어요",legend:"구슬 수는 줄여 그렸어요.",
       b:`<p>유전자를 읽는 효소는 DNA에 닿아야 일해요. 촘촘히 감긴 곳은 닿을 수 없어서 읽기 어려워요. 상태를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("이 부분은","lo",["촘촘히 감김","느슨하게 풀림"],S.lo))+says(S.lo?"구슬이 띄엄띄엄 풀려 있어서 효소가 닿고, <b>mRNA</b>를 만들 수 있어요.":"구슬이 빽빽이 쌓여서 효소가 닿지 못해요. 이 유전자는 쉬고 있어요."),
       r:`사람 유전자는 약 2만 개예요. 세포는 그중 필요한 것만 풀어서 읽어요.`,
       scene:S=>{ const lo=S.lo, B=[], rd=part("chip","rd",250,0,{icon:"gear",m:"sun",w:70,d:70,h:34});
         if(lo) [-240,-130,-20,90].forEach((x,i)=>B.push(part("cell2Nuc","bd"+i,x,0,{w:80,d:80,h:96,turns:1.65})));
         else B.push(...solenoid("s",90,0,7,96,"acc thin"));
         seq(5,i=>B.push(tile("m"+i,lo?["U","G","A","C","U"][i]:"",130+i*44,110,lo?"sun":"ghost",38)));
         return {B:[...B,rd],L:[tag("rr",250,0,40,lo?"읽어요":"닿지 못해요",{tone:lo?"ok":"bad"}),...(lo?[tag("mr",50,110,0,"mRNA",{tone:"sun",dy:0})]:[])],W:[lo?{p:[[205,0,2],[140,0,2]],tone:"road",flow:go2(1.2,"green",2)}:{p:[[205,0,2],[150,0,2]],tone:"cut"}],V:[[-290,-60,0],[300,150,110]]}; }},
      {n:"세포마다",k:"개념",h:"접는 법은 세포마다 달라요",legend:"그림은 단순하게 그렸어요.",
       b:`<p>같은 DNA도 세포의 상황에 따라 접힘이 달라요. 세포를 골라 DNA가 어떻게 놓여 있는지 보세요.</p>`,
       c:S=>ctl(picks("어떤 세포일까요?","ty",CELL.map(x=>x[0]),S.ty))+says(CELL[S.ty][2]),
       r:`같은 사람의 세포라도 DNA 글자는 같고, 접힌 모양과 읽는 곳이 달라서 하는 일이 달라져요.`,
       scene:S=>{ const t=S.ty, B=[], L=[];
         if(t===0){ [[-150,150],[-50,120],[50,100],[150,80]].forEach(([x,d],i)=>B.push(part("cell2Chrom","k"+i,x,0,{w:56,d,pair:1,cen:.4+i*.04,m:i%2?"sun":"acc"}))); L.push(tag("n0",0,-100,0,"핵막이 사라졌어요",{tone:"mute"})); }
         else if(t===1){ B.push({id:"nc",x:-130,y:-130,z:0,w:260,d:260,h:8,tone:"acc thin",...CYL}); [[-70,-40],[10,-60],[60,10],[-30,40],[-80,60]].forEach(([x,y],i)=>B.push(part("cell2Nuc","k"+i,x,y,{w:60,d:60,h:70,turns:1.65}))); B.push({id:"dk",x:30,y:50,z:8,w:50,d:50,h:30,tone:"dark"}); L.push(tag("n0",30,75,38,"쓰지 않는 곳은 촘촘",{tone:"mute"})); }
         else if(t===2){ B.push({id:"hd",x:-120,y:-45,z:0,w:100,d:90,h:30,tone:"dark",...CYL},{id:"tl",x:-30,y:-6,z:0,w:230,d:12,h:8,tone:"thin"}); L.push(tag("n0",-70,0,30,"아주 작은 핵",{tone:"mute"})); }
         else { B.push({id:"rb",x:-95,y:-95,z:0,w:190,d:190,h:16,tone:"bad",...CYL},{id:"dn",x:-35,y:-35,z:16,w:70,d:70,h:2,tone:"bad thin",...CYL}); L.push(tag("n0",0,0,24,"핵이 없어요",{tone:"bad"})); }
         return {B,L,V:[[-190,-140,0],[260,140,60]]}; }}
    ]};
})();

/* ═════════ 베끼다 틀리면 ═════════ */
const REPAIR=(()=>{
  const LT={A:"acc",T:"",G:"sun",C:"dark"}, PR={A:"T",T:"A",G:"C",C:"G"};
  const tile=(id,t,x,y,tone,w=44,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.62),tone,...o});
  const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const says=t=>`<p>${t}</p>`, f1=v=>String(Math.round(v*10)/10);
  // 1단계: 위 가닥과 아래 가닥. 아래 가닥의 2, 5, 8번째 자리가 틀렸어요(0부터 셈)
  const UP="GATTACAGCA", DOWN="CTGATATCCT", WRONG=[2,5,8], ALL=WRONG.reduce((a,i)=>a|(1<<i),0), N1=UP.length;
  const bit=(S,i)=>(S.m>>i)&1, found=S=>WRONG.filter(i=>bit(S,i)).length, miss=S=>seq(N1,i=>i).filter(i=>bit(S,i)&&!WRONG.includes(i)).length;
  // 2단계: 복제 효소의 교정. 넷째 자리(3번)가 틀리게 붙었다가 고쳐져요
  const T2="ATGCGT", N2="TACGCA", STG=["붙이기","알아채기","되돌아가기","떼어 내기","다시 붙이기"];
  const SAY2=["효소가 새 글자를 하나씩 붙여요. 넷째 자리에 A를 붙였어요.","C의 짝은 G인데 A가 붙었어요. 모양이 어긋나서 효소가 멈춰요.","효소가 한 칸 뒤로 물러나요.","틀린 글자를 떼어 내요. 자리가 비었어요.","G를 제대로 붙이고 다시 앞으로 나아가요."];
  // 3단계: 코드 표. 글자 쌍 수(새 글자는 두 가닥이라 2배), 단계별 틀림률(어림)
  const ORG=[["대장균",4.6e6],["효모",12e6],["사람",6.4e9]], LAY=[["붙이기만",1e-5],["교정까지",1e-7],["틀린 짝 고치기까지",1e-9]];
  const errs=S=>ORG[S.org][1]*2*LAY[S.lay][1];
  const errTxt=v=>v<.5?`약 ${num(1/v)}번에 1개`:v<10?`약 ${f1(v)}개`:`약 ${num(v)}개`;
  // 4단계: 햇빛 상처. 이웃한 T·C 자리마다 난수를 정해 두고, 쬐는 양이 늘수록 더 많이 붙어요.
  const UV="GATTCCGATTAGCTTC", SITES=seq(UV.length-1,i=>i).filter(i=>"TC".includes(UV[i])&&"TC".includes(UV[i+1])), UR=(()=>{ const r=rng(21); return SITES.map(()=>r()); })();
  const dimers=S=>{ const p=1-Math.exp(-S.dose*.22*(S.sh?.2:1)); return SITES.filter((_,k)=>UR[k]<p); };
  // 5단계: 자르고 붙이기
  const Q5=["상처 발견","둘레를 잘라요","낡은 조각을 빼요","새로 채워요","이어 붙여요"], D5="ACGTTGCAGT", FIX="CGTTGC";
  const SAY5=["이웃한 T 둘이 붙어 DNA가 불룩해요. 고치는 단백질이 이 모양을 알아채요.","상처 둘레의 짧은 조각을 양쪽에서 잘라요.","잘라 낸 조각을 빼내요. 맞은편 가닥은 그대로 있어요.","맞은편 가닥을 본보기로 새 글자를 채워요.","마지막 틈을 이음 효소가 이어서 한 가닥으로 돌려놓아요."];
  // 6단계: 설명용 예시 숫자. 하루 동안 생긴 상처와 못 고친 수
  const NU=[6,30], NR=12, FAIL=[["모두 정상",0,0],["틀린 짝 고치기 고장",0,1],["자외선 상처 고치기 고장",1,0]];
  const left=S=>{ const [,nu,mm]=FAIL[S.br]; return {u:NU[S.env]*(nu?.8:.03),r:NR*(mm?.7:.03)}; };
  // 7단계: 복제 한 번에 남는 틀림 약 13개, 유전자 부분은 DNA의 약 1.5%
  const PER=13, CODE=.015, DIV=[0,8,16,24,32,40];
  const start=()=>({m:0,k:0,org:2,lay:2,dose:4,sh:0,q:0,br:0,env:0,dv:20});
  return {id:"repair",title:"베끼다 틀리면",sub:"틀린 글자는 어떻게 찾고, 고치고, 얼마나 남을까요?",legend:EX,key:"복제 오류 교정 틀린 짝 수선 자외선 티민 이합체 돌연변이 색소성 건피증 린치 증후군",
    init:()=>start(), enter:S=>Object.assign(S,start()),
    acts:{next:S=>{ S.q=Math.min(4,S.q+1); }, again:S=>{ S.q=0; }, show:S=>{ S.m=ALL; }, reset:S=>{ S.m=0; }},
    goals:[["틀린 짝 찾아내기",0],["복제 효소의 교정",1],["틀림 확률 계산",2],["햇빛이 만드는 상처",3],["자르고 다시 붙이기",4],["고치는 단백질이 고장 나면",5],["쌓이는 차이",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["찾은 틀린 짝",found(S)+" / 3",1],["잘못 짚음",miss(S)+"번",miss(S)?1:0]];
      if(s===1) return [["단계",STG[S.k],1],["틀린 글자",S.k===3?"떼어 냄":S.k===4?"0개":"1개",0]];
      if(s===2){ const v=errs(S); return [["새로 쓰는 글자",big(ORG[S.org][1]*2)+"개",0],["틀린 글자",errTxt(v),1],["하나도 안 틀릴 확률",pct(Math.exp(-v)),1]]; }
      if(s===3) return [["붙은 자리",dimers(S).length+" / "+SITES.length+"곳",1],["쬔 양",S.dose+" / 10",0]];
      if(s===4) return [["수선 단계",(S.q+1)+" / 5",1],["상처",S.q<3?"남아 있음":"고쳐짐",S.q<3?0:1]];
      if(s===5){ const a=left(S); return [["남은 자외선 상처",f1(a.u)+"개",1],["남은 복제 틀림",f1(a.r)+"개",1]]; }
      return [["나뉜 횟수",S.dv+"번",0],["서로 다른 글자","약 "+num(2*S.dv*PER)+"개",1],["유전자 부분","약 "+f1(2*S.dv*PER*CODE)+"개",1]]; },
    steps:[
      {n:"틀린 짝",k:"직접 해보기",h:"짝이 안 맞는 자리를 찾아요",legend:"아래 글자를 누르면 표시돼요.",
       b:`<p>복제가 막 끝난 두 가닥이에요. 이 중 <b>세 곳</b>은 짝이 틀렸어요. A는 T와, G는 C와 짝이라는 규칙으로 틀린 자리를 눌러 표시해 보세요.</p>`,
       c:S=>{ const f=found(S), x=miss(S); return ctl(act("show","정답 보기")+act("reset","표시 지우기",1))+says(S.m===0?"짝이 맞는지 보고, 아래 글자를 눌러 표시해요.":f===3&&!x?"<b>모두 찾았어요!</b> 틀린 짝은 모양이 어긋나서 효소가 알아챌 수 있어요.":`찾은 것 ${f}개${x?`, 맞는 짝인데 잘못 짚은 것 ${x}개`:""}예요.`); },
       r:`큰 글자끼리, 또는 작은 글자끼리 만나면 폭이 안 맞아서 불룩하거나 헐거워요.`,
       scene:S=>{ const B=[], W=[]; [...UP].forEach((c,i)=>{ const x=-243+i*54, on=bit(S,i), wr=WRONG.includes(i), d=DOWN[i]; B.push(tile("u"+i,c,x,-60,LT[c],44),tile("d"+i,d,x,10,on?(wr?"sun":"bad"):LT[d],44,{hit:["m",S.m^(1<<i)],h:on?24:12})); W.push({p:[[x+22,-14,4],[x+22,6,4]],tone:"solid"}); });
         return {B,W,L:[tag("o1",-340,-60,0,"위 가닥",{tone:"mute",dy:-10}),tag("o2",-340,10,0,"아래 가닥",{tone:"mute",dy:10})],V:[[-370,-100,0],[270,70,0]]}; }},
      {n:"교정",k:"직접 해보기",h:"효소가 물러나서 고쳐 써요",legend:"글자 여섯 개만 그렸어요. 교정은 틀림을 약 100배 줄여요.",
       b:`<p>복제 효소는 글자를 붙이면서 바로 <b>검사</b>도 해요. 틀린 글자를 알아채면 한 칸 물러나 떼어 내고 다시 써요. 단계를 옮겨 보세요.</p>`,
       c:S=>ctl(range("진행","k",S.k,0,4,1,STG[S.k],"붙이기","다시 붙이기"))+says(SAY2[S.k]),
       r:`복제 효소 안에 ‘붙이는 손’과 ‘떼는 손’이 함께 있어서 바로 고칠 수 있어요.`,
       scene:S=>{ const k=S.k, B=[], n=k>=4?6:4; [...T2].forEach((c,i)=>B.push(tile("u"+i,c,-162+i*54,-50,LT[c],44)));
         for(let i=0;i<n;i++){ let c=N2[i], tone=LT[c], y=14, h=12; if(i===3&&k<4){ c="A"; tone=k===0?"sun":"bad"; if(k===1||k===2) h=30; if(k===3){ y=-130; tone="ghost"; } } B.push(tile("d"+i,c,-162+i*54,y,tone,44,{h})); }
         if(k===3) B.push(tile("hole","?",-162+3*54,14,"ghost",44));
         const px=(k>=4?-162+6*54:k===2||k===3?-162+3*54:-162+4*54)+22, pol=part("chip","pol",px,112,{icon:"gear",m:k===1?"bad":"sun",w:56,d:56,h:26});
         return {B:[...B,pol],L:[tag("lt",-190,-28,0,"원래 가닥",{tone:"mute"}),under(pol,["붙였어요","모양이 어긋나요!","한 칸 뒤로","떼어 냈어요","다시 붙였어요"][k],{tone:k===1?"bad":k>=4?"ok":"sun"})],V:[[-200,-150,0],[240,170,40]]}; }},
      {n:"틀림 확률",k:"직접 해보기",h:"글자 수 × 틀림률이에요",legend:"틀림률은 어림값이에요. 막대는 한 칸에 10배씩 커져요.",
       b:`<p>새로 쓰는 글자 수에 <b>틀림률</b>을 곱하면 틀린 글자 수가 나와요. 생물과 살피는 단계를 골라 보세요.</p>`,
       c:S=>{ const v=errs(S); return ctl(picks("생물","org",ORG.map(o=>o[0]),S.org)+GAP+picks("어디까지 고칠까요?","lay",LAY.map(l=>l[0]),S.lay))+says(`${big(ORG[S.org][1]*2)}개 × ${big(1/LAY[S.lay][1])}분의 1 = <b>${errTxt(v)}</b>예요. 하나도 안 틀릴 확률은 ${pct(Math.exp(-v))}예요.`); },
       r:`사람은 세포가 한 번 나뉠 때 수십 개쯤 남는다고 보는 값이에요. 대부분은 몸에 티가 안 나요.`,
       scene:S=>{ const vs=LAY.map(l=>ORG[S.org][1]*2*l[1]), h=vs.map(v=>Math.max(8,(Math.log10(v)+3)*30)), B=chart(h,{sp:170,w:80,d:80,unit:1,id:"er",lag:60,tone:i=>i===S.lay?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,errTxt(vs[i]),{tone:i===S.lay?"sun":"mute"})),V:[[0,0,280]]}; }},
      {n:"햇빛",k:"직접 해보기",h:"햇빛이 DNA에 상처를 내요",legend:SIM,
       b:`<p>자외선이 DNA를 때리면 나란히 붙은 <b>T나 C</b> 사이에 상처가 생겨요. 서로 달라붙어 불룩해져요. 쬐는 양을 바꿔 보세요. 쌓이면 피부 노화와도 이어져요.</p>`,
       c:S=>{ const n=dimers(S).length; return ctl(range("자외선 양","dose",S.dose,0,10,1,S.dose+" / 10","없음","아주 많이")+picks("막아 주는 것","sh",["없음","모자와 차단제"],S.sh))+says(`이웃한 T와 C ${SITES.length}곳 가운데 <b>${n}곳</b>이 붙었어요. ${n?"붙은 곳은 복제 효소가 그냥 지나가지 못해요.":"아직 상처가 없어요."}`); },
       r:`사람 몸은 이런 상처를 고치는 단백질이 있어서 대부분 다시 원래대로 돌아와요.`,
       scene:S=>{ const hit=dimers(S), on=new Set(hit.flatMap(i=>[i,i+1])), B=[], W=[]; [...UV].forEach((c,i)=>{ const x=-216+i*28; B.push(tile("u"+i,c,x,-30,on.has(i)?"bad":LT[c],24,{h:on.has(i)?22:12,ts:15}),tile("d"+i,PR[c],x,22,"thin",24,{ts:15,h:8})); W.push({p:[[x+12,-4,4],[x+12,18,4]],tone:"solid"}); });
         const sw=40+S.dose*6, sun={id:"sun",x:-sw/2,y:-170-sw/2,z:60,w:sw,d:sw,h:6,tone:"sun",...CYL};
         return {B:[...B,sun],W,L:[tag("ls",0,-170,66,"자외선",{tone:"sun",dy:-6}),tag("lu",0,-120,0,hit.length?`${hit.length}곳이 붙었어요`:"상처 없음",{tone:hit.length?"bad":"ok",dy:-10})],V:[[-250,-200,0],[220,60,80]]}; }},
      {n:"자르고 붙이기",k:"직접 해보기",h:"상처 둘레를 잘라 내고 채워요",legend:"조각 길이는 크게 줄여 그렸어요.",
       b:`<p>고치는 단백질은 상처 둘레를 잘라 내고, 맞은편 가닥을 보고 새로 채워요. 이걸 <b>자르고 붙이기 수선</b>이라고 해요.</p>`,
       c:S=>ctl((S.q<4?act("next","다음 단계"):"")+act("again","처음으로",1))+says(`<b>${S.q+1}. ${Q5[S.q]}</b> ${SAY5[S.q]}`),
       r:`사람 몸에서는 상처 둘레의 약 30글자쯤을 잘라 내요. 이 일을 하는 단백질이 고장 나면 자외선에 매우 약해져요.`,
       scene:S=>{ const q=S.q, B=[], W=[]; [...D5].forEach((c,i)=>{ const x=-243+i*54, cut=i>=1&&i<=6, dim=(i===3||i===4)&&q===0, away=cut&&q>=2, tone=away?"ghost":cut&&q===1?"sun":dim?"bad":LT[c];
           if(!(cut&&q>=3)) B.push(tile("o"+i,c,x,away?-130:-40,tone,44,{h:dim?24:12}));
           if(cut&&q>=3){ const nc=FIX[i-1]; B.push(tile("n"+i,nc,x,-40,q===3?"sun":LT[nc],44)); }
           B.push(tile("m"+i,PR[c],x,22,LT[PR[c]],44)); if(!(cut&&q===2)) W.push({p:[[x+22,-4,4],[x+22,18,4]],tone:"solid"}); });
         if(q===1) [-194,131].forEach(x=>W.push({p:[[x,-70,8],[x,60,8]],tone:"bad"}));
         const L=[tag("l1",-285,-18,0,"상처 있는 가닥",{tone:"mute"})]; if(q===2) L.push(tag("l2",200,-130,0,"잘라 낸 조각",{tone:"mute"})); if(q===4) L.push(tag("l3",150,-40,0,"이음 효소가 이어요",{tone:"ok",dy:-90}));
         return {B,W,L,V:[[-300,-160,0],[300,70,0]]}; }},
      {n:"고장 나면",k:"직접 해보기",h:"고치는 단백질이 고장 나면",legend:EX,
       b:`<p>하루에 쌓인 상처와 복제 틀림 가운데 못 고친 것이 얼마나 남는지 봐요. 고치는 단백질 하나가 고장 나면 어떻게 될까요?</p>`,
       c:S=>{ const a=left(S); return ctl(picks("고장 난 곳","br",FAIL.map(f=>f[0]),S.br)+GAP+picks("자외선","env",["보통","많이 쬠"],S.env))+says(S.br===0?`정상이면 못 고친 것이 거의 없어요. 남은 건 자외선 ${f1(a.u)}개, 복제 ${f1(a.r)}개예요.`:S.br===1?`복제 틀림이 <b>${f1(a.r)}개</b>나 남아요. 유전성 대장암(린치 증후군)이 이런 경우예요.`:`자외선 상처가 <b>${f1(a.u)}개</b> 남아요. 색소성 건피증이 이런 경우예요.`); },
       r:`알려진 병이 실제로 있지만, 위 숫자는 설명을 위한 예시예요.`,
       scene:S=>{ const a=left(S), v=[NU[S.env],a.u,NR,a.r], B=chart(v,{x:-210,sp:140,w:70,d:70,unit:6,id:"bk",lag:60,tone:i=>i%2?"bad":"steel"}); return {B,L:[above(B[0],`상처 ${f1(v[0])}`,{tone:"mute"}),under(B[1],`못 고침 ${f1(v[1])}`,{tone:"bad"}),above(B[2],`복제 틀림 ${f1(v[2])}`,{tone:"mute"}),under(B[3],`못 고침 ${f1(v[3])}`,{tone:"bad"})],V:[[0,0,230]]}; }},
      {n:"쌓이는 차이",k:"개념",h:"작은 틀림이 쌓여 차이가 돼요",legend:"틀림 개수는 어림값이에요.",
       b:`<p>고친 뒤에도 한 번 베낄 때마다 평균 <b>${PER}개</b>쯤은 남아요. 같은 세포에서 갈라진 두 세포는 나뉠수록 서로 달라져요. 나뉜 횟수를 바꿔 보세요.</p>`,
       c:S=>{ const d=2*S.dv*PER; return ctl(range("나뉜 횟수","dv",S.dv,0,40,2,S.dv+"번","0번","40번"))+says(`두 갈래가 서로 다른 글자는 약 <b>${num(d)}개</b>예요. 유전자 부분은 DNA의 약 1.5%라서 그중 <b>${f1(d*CODE)}개</b>쯤만 걸려요.`); },
       r:`이 변화가 3장 ‘글자가 바뀌면’으로 이어져요. 생식세포에서 생기면 자손에게 전해져 변이가 돼요(evo 앱).`,
       scene:S=>{ const v=DIV.map(n=>2*n*PER), cur=2*S.dv*PER, B=chart([...v,cur],{sp:62,w:44,d:60,unit:.2,id:"ac",lag:30,min:4,tone:i=>i===v.length?"sun":"acc"}); return {B,L:[above(B.at(-1),`${num(cur)}개`,{tone:"sun"}),above(B[0],"0번",{tone:"mute"}),above(B[3],`${DIV[3]}번`,{tone:"mute"})],V:[[0,0,230]]}; }}
    ]};
})();

/* ═════════ DNA 복사기 ═════════ */
const PCR=(()=>{
  const LT={A:"acc",T:"",G:"sun",C:"dark"}, PR={A:"T",T:"A",G:"C",C:"G"};
  const tile=(id,t,x,y,tone,w=44,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.62),tone,...o});
  const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
  const says=t=>`<p>${t}</p>`, f1=v=>String(Math.round(v*10)/10);
  // 코드 표: 설명용 어림값
  const GEN=3.1e9, TARGET=[100,500,2000], TOP="ATGCCGTA";   // 사람 DNA 한 세트의 글자 쌍 수, 늘릴 도막 길이(쌍)
  const TH=1e10, MIN=2, HALF=40, HOT=.5;                  // 눈에 보일 양(개), 한 바퀴 시간(분), 95℃에서 효소가 반으로 줄기까지(분), 95℃에 머무는 시간(분)
  const EF=[1,.9,.8], copies=(n,e)=>Math.pow(1+e,n), logh=c=>Math.max(4,Math.log10(Math.max(1,c))*17);
  const band=T=>T>=90?0:T>=76?1:T>=66?2:T>=50?3:4;
  const BNAME=["풀기","너무 뜨거움","늘리기","붙이기","너무 식음"];
  const BSAY=["<b>풀기</b>: 뜨거워서 두 가닥이 떨어져 한 가닥씩 돼요.","아직 너무 뜨거워서 길잡이가 붙지 못해요. 조금 더 식혀요.","<b>늘리기</b>: 길잡이 뒤로 효소가 새 글자를 이어요.","<b>붙이기</b>: 식으면 짧은 길잡이가 짝을 찾아 붙어요.","너무 식었어요. 떨어졌던 두 가닥이 도로 붙어 버려요."];
  const USE=[["감염 검사","sample","면봉에 묻은 아주 적은 병원체의 유전물질도 늘려서 있는지 확인해요. RNA 바이러스는 먼저 DNA로 바꿔서 늘려요."],["친자 확인","family","사람마다 길이가 다른 짧은 반복 자리 여러 곳을 늘려서 비교해요. 자녀는 각 자리에서 한쪽씩 부모와 같아요."],["사건 증거(일반)","trace","아주 작은 흔적에서도 DNA를 늘려 비교할 수 있어요. 그래서 증거를 다루는 규칙과 전문가의 해석이 중요해요. 이 수업은 절차를 다루지 않아요."],["연구와 옛 뼈","study","유전자 한 토막을 늘려 읽거나, 오래된 뼈에 남은 DNA 조각을 연구하는 데 써요."]];
  const STRAY=[0,1,10,1000], XS=[-260,-215,-170,-125,-80,30,75,120,165,210,255,300];
  const start=()=>({tg:1,T:95,cy:30,n:20,ef:0,pl:20,us:0,c0:1,n7:36,ct:0,st:1,e8:0,n8:10});
  const STS=[10,1000,100000], need=(s,e)=>Math.ceil(Math.log(TH/s)/Math.log(1+e));
  const taq=cy=>Math.pow(.5,cy*HOT/HALF), rnd=L=>2*GEN/Math.pow(4,L);
  const rndTxt=v=>v>=10?`약 ${num(v)}곳`:v>=1?`약 ${f1(v)}곳`:`거의 없어요(약 ${num(1/v)}번에 1곳)`;
  return {id:"pcr",title:"DNA 복사기",sub:"아주 적은 DNA를 한 도막만 골라 수십억 개로 늘려요.",legend:SIM,key:"PCR 중합효소 연쇄 반응 프라이머 길잡이 Taq 증폭 오염 검사",
    init:()=>start(), enter:S=>Object.assign(S,start()),
    goals:[["도막 하나만 골라 늘리기",0],["풀고 붙이고 늘리는 세 걸음",1],["열에 강한 효소",2],["2배씩 늘어나는 계산",3],["길잡이가 도막을 고르는 법",4],["어디에 쓰일까",5],["섞이면 안 되는 까닭",6],["몇 번 돌려야 보일까",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["고른 도막",num(TARGET[S.tg])+"쌍",0],["전체의 비율","약 "+big(GEN/TARGET[S.tg])+"분의 1",1]];
      if(s===1) return [["온도",S.T+"℃",0],["하는 일",BNAME[band(S.T)],1]];
      if(s===2) return [["95℃에 담근 횟수",S.cy+"번",0],["열에 강한 효소",pct(taq(S.cy)),1],["보통 효소",S.cy?"거의 0%":"100%",1]];
      if(s===3) return [["돌린 횟수",S.n+"번",0],["DNA 양",big(copies(S.n,EF[S.ef]))+"배",1],["걸린 시간","약 "+num(S.n*MIN)+"분",0]];
      if(s===4) return [["길잡이",S.pl+"글자",0],["엉뚱하게 붙을 곳",rndTxt(rnd(S.pl)).replace(/\(.*\)/,""),1]];
      if(s===5) return [["쓰임",USE[S.us][0],1]];
      if(s===6){ const c=STRAY[S.c0]*Math.pow(2,S.n7); return [["들어온 오염 DNA",STRAY[S.c0]+"개",0],["늘어난 뒤",big(c)+"개",1],["결과",c>=TH?"양성처럼 보임":"안 보임",c>=TH?1:0]]; }
      const c=copies(S.n8,EF[S.e8]*1)*STS[S.st]; return [["처음 DNA",num(STS[S.st])+"개",0],["필요한 횟수",need(STS[S.st],EF[S.e8])+"번",1],["지금",big(c)+"개",c>=TH?1:0]]; },
    steps:[
      {n:"고르기",k:"직접 해보기",h:"긴 DNA에서 한 도막만 늘려요",legend:"도막은 보이도록 크게 그렸어요.",
       b:`<p>사람 DNA는 글자가 약 31억 쌍이에요. <b>PCR</b>은 그중 내가 고른 짧은 도막 하나만 수없이 복사하는 기술이에요. 도막의 길이를 골라 보세요.</p>`,
       c:S=>{ const L=TARGET[S.tg]; return ctl(picks("늘릴 도막의 길이","tg",TARGET.map(l=>num(l)+"쌍"),S.tg))+says(`<b>${num(L)}쌍</b> 도막은 전체의 약 <b>${big(GEN/L)}분의 1</b>이에요. 이렇게 작은 도막만 골라서 늘려요.`); },
       r:`PCR은 ‘중합효소 연쇄 반응’의 영어 첫 글자예요. 1980년대에 개발되어 지금은 연구실과 병원에서 흔히 써요.`,
       scene:S=>{ const L=TARGET[S.tg], w=Math.round(60+(Math.log10(L)-2)*110), B=[{id:"g",x:-290,y:-8,z:0,w:480,d:16,h:10,tone:"thin"},{id:"mk",x:-120,y:-8,z:10,w:8,d:16,h:6,tone:"sun"},{id:"zm",x:-120-w/2,y:-110,z:0,w,d:24,h:16,tone:"sun"}];
         seq(6,i=>B.push(tile("cp"+i,"",-290+i*54,90,"sun",44)));
         return {B,W:[{p:[[-116,-12,10],[-120-w/2+w*.1,-86,6]],tone:"mute"},{p:[[-116,-12,10],[-120+w/2-w*.1,-86,6]],tone:"mute"}],L:[tag("lg",-190,0,10,"긴 DNA 전체",{tone:"mute",dy:34}),tag("lz",-120,-110,16,`늘릴 도막 ${num(L)}쌍`,{tone:"sun",dy:-24}),tag("lc",-150,90,12,"같은 도막이 수없이 늘어나요",{tone:"mute",dy:34})],V:[[-300,-150,0],[230,120,40]]}; }},
      {n:"세 걸음",k:"직접 해보기",h:"뜨겁게, 식히고, 덥혀요",
       b:`<p>PCR은 온도를 오르내리며 <b>풀기, 붙이기, 늘리기</b> 세 걸음을 되풀이해요. 이 세 걸음이 한 바퀴예요. 온도를 바꿔 보세요.</p>`,
       c:S=>ctl(range("온도","T",S.T,30,98,1,S.T+"℃","30℃","98℃"))+says(BSAY[band(S.T)]),
       r:`보통 풀기는 94~98℃, 붙이기는 50~65℃, 늘리기는 72℃쯤이에요.`,
       scene:S=>{ const b=band(S.T), apart=b<4, ay=-95, by=95, x0=-216, B=[], W=[];
         [...TOP].forEach((c,i)=>{ const x=x0+i*54; B.push(tile("t"+i,c,x,apart?ay:-24,LT[c],44),tile("b"+i,PR[c],x,apart?by:22,LT[PR[c]],44)); if(!apart) W.push({p:[[x+22,-6,4],[x+22,4,4]],tone:"solid"});
           if(b===2||(b===3&&i<2)) B.push(tile("n"+i,PR[c],x,ay+52,"sun",44)); if(b===2||(b===3&&i>=6)) B.push(tile("m"+i,c,x,by-52,"sun",44)); });
         const heat=part("bar","hb",-290,0,{w:44,d:44,h:Math.max(6,(S.T-20)*2),m:b===0?"bad":b===2?"sun":b===3?"acc":"steel"});
         const L=[under(heat,S.T+"℃",{tone:b===0?"bad":"mute"}),above(heat,BNAME[b]+(b===2||b===3?(b===3?" · 길잡이가 붙어요":" · 새 가닥이 이어져요"):""),{tone:b===0?"bad":b===2?"sun":b===3?"ok":"mute"})];
         return {B:[...B,heat],W,L,V:[[-320,-130,0],[240,130,160]]}; }},
      {n:"열에 강한 효소",k:"개념",h:"온천 세균에게서 효소를 빌려요",legend:"사람 몸의 효소는 설명용으로 단순하게 그렸어요.",
       b:`<p>95℃에 담그면 보통 효소는 달걀처럼 익어서 망가져요. 그래서 온천에 사는 세균의 효소(<b>Taq 중합효소</b>)를 써요. 담그는 횟수를 바꿔 보세요.</p>`,
       c:S=>ctl(range("95℃에 담근 횟수","cy",S.cy,0,40,1,S.cy+"번","0번","40번"))+says(`온천 세균의 효소는 <b>${pct(taq(S.cy))}</b> 남아 있어요. 보통 효소는 ${S.cy?"거의 다 망가졌어요":"아직 멀쩡해요"}.`),
       r:`Taq는 95℃에서 반으로 줄기까지 40분쯤 걸린다고 알려져 있어요. 한 번에 30초씩 담근다고 보고 계산했어요.`,
       scene:S=>{ const a=part("chip","hu",-230,-80,{icon:"gear",m:S.cy?"off":"acc",st:S.cy?"off":"ok"}), b=part("chip","tq",-230,80,{icon:"gear",m:"sun"}), r1=S.cy?0:1, r2=taq(S.cy), bh=part("bar","bh",20,0,{w:60,d:60,h:Math.max(4,r1*160),m:"acc",grow:1}), bt=part("bar","bt",150,0,{w:60,d:60,h:Math.max(4,r2*160),m:"sun",grow:1});
         return {B:[a,b,bh,bt],L:[under(a,"보통 효소",{tone:"mute"}),under(b,"온천 세균의 효소",{tone:"sun"}),above(bh,pct(r1),{tone:"mute"}),above(bt,pct(r2),{tone:"sun"})],V:[[-280,-130,0],[200,100,180]]}; }},
      {n:"몇 배",k:"직접 해보기",h:"한 바퀴마다 두 배가 돼요",legend:"높이는 한 칸에 10배씩 커지는 눈금이에요.",
       b:`<p>한 바퀴를 돌면 도막이 <b>2배</b>가 돼요. 1개가 n번 뒤에 2<sup>n</sup>개예요. 돌린 횟수와 효율을 바꿔 보세요.</p>`,
       c:S=>{ const e=EF[S.ef], c=copies(S.n,e); return ctl(range("돌린 횟수","n",S.n,0,40,1,S.n+"번","0번","40번")+picks("한 바퀴의 효율","ef",["100% (2배)","90%","80%"],S.ef))+says(`${e===1?`2<sup>${S.n}</sup>`:`${1+e}<sup>${S.n}</sup>`} = <b>${big(c)}배</b>예요. 한 바퀴 ${MIN}분이면 약 ${num(S.n*MIN)}분이에요.`); },
       r:`효율이 100%에서 90%로 떨어지면 30번 뒤의 양은 약 5분의 1이 돼요. 그래서 효율이 중요해요.`,
       scene:S=>{ const e=EF[S.ef], ns=seq(9,i=>i*5), v=ns.map(n=>logh(copies(n,e))), k=Math.floor(S.n/5), B=chart(v,{sp:58,w:40,d:56,unit:1,id:"mu",lag:20,min:4,tone:i=>i<=k?"sun":"acc"}); return {B,L:[above(B[k],`${S.n}번 → ${big(copies(S.n,e))}배`,{tone:"sun"}),...(k>=3?[above(B[0],"1개",{tone:"mute"})]:[]),...(k<=5?[above(B[8],"40번",{tone:"mute"})]:[])],V:[[0,0,250]]}; }},
      {n:"길잡이",k:"직접 해보기",h:"짧은 도막이 늘릴 자리를 정해요",
       b:`<p>늘릴 도막의 양 끝에 맞는 짧은 DNA <b>길잡이</b>(프라이머)를 넣어요. 길잡이가 붙은 자리에서만 복사가 시작돼요. 길이를 바꿔 보세요.</p>`,
       c:S=>{ const v=rnd(S.pl); return ctl(range("길잡이 길이","pl",S.pl,8,24,2,S.pl+"글자","8글자","24글자"))+says(`4<sup>${S.pl}</sup> = 약 ${big(Math.pow(4,S.pl))}가지 중 하나라서, 사람 DNA에서 엉뚱하게 붙을 곳은 ${rndTxt(v)}이에요.`); },
       r:`보통 18~25글자로 만들어요. 너무 짧으면 엉뚱한 곳에 붙고, 너무 길면 붙는 힘이 약해질 수 있어요.`,
       scene:S=>{ const v=rnd(S.pl), n=Math.min(12,Math.round(v)), B=[{id:"g",x:-290,y:30,z:0,w:480,d:22,h:10,tone:"thin"},{id:"tg",x:-40,y:30,z:10,w:20,d:22,h:6,tone:"acc"},{id:"pm",x:-40,y:-30,z:0,w:S.pl*9,d:22,h:12,tone:"sun"}];
         seq(n,i=>B.push({id:"w"+i,x:XS[i],y:30,z:10,w:14,d:22,h:6,tone:"bad"}));
         return {B,W:[{p:[[-30,-6,8],[-30,28,8]],tone:"solid",arrow:1}],L:[tag("lp",-40+S.pl*4.5,-30,12,`길잡이 ${S.pl}글자`,{tone:"sun",dy:-24}),tag("lt",-30,41,10,"목표 자리",{dy:34}),...(n?[tag("lw",XS[0]+7,30,16,"엉뚱한 자리",{tone:"bad",dy:-26})]:[]),tag("lr",-250,120,0,v<1?"엉뚱한 자리가 거의 없어요":"엉뚱한 곳에도 붙어요",{tone:v<1?"ok":"bad",dy:0})],V:[[-300,-80,0],[300,90,30]]}; }},
      {n:"쓰임",k:"개념",h:"아주 적은 양을 보이게 해요",legend:"일반적인 원리만 그렸어요.",
       b:`<p>PCR은 눈에 안 보일 만큼 적은 DNA를 <b>검사할 수 있는 양</b>으로 늘려 줘요. 어디에 쓰이는지 골라 보세요.</p>`,
       c:S=>ctl(picks("어디에 쓸까요?","us",USE.map(u=>u[0]),S.us))+says(USE[S.us][2]),
       r:`결과는 하나의 증거일 뿐이에요. 다른 정보와 함께 전문가가 해석해요.`,
       scene:S=>{ const k=USE[S.us][1], sm=k==="family"?part("crowd","sm",-280,0,{n:3,w:90,d:80,h:46}):k==="trace"?part("pack","sm",-280,0,{w:70,d:56,h:40,m:"card",text:"흔적",fs:15}):k==="study"?part("globe","sm",-280,0):part("person","sm",-280,0,{m:"acc",h:70}), hub=part("hub","pm",-70,0,{icon:"loop",m:"acc"}), mon=part("monitor","rs",150,0,{data:[.05,.06,.1,.25,.6,.95,1],st:"ok"});
         return {B:[sm,hub,mon],W:[{...link(sm,hub),flow:go2(1.4)},{...link(hub,mon),flow:go2(1.2,"green")}],L:[under(sm,["면봉의 시료","가족의 시료","현장의 흔적","오래된 뼈 조각"][S.us]),above(hub,"PCR 기계"),under(mon,"늘어난 양",{tone:"sun"})],V:[[-330,-70,0],[230,70,120]]}; }},
      {n:"섞이면",k:"직접 해보기",h:"한 분자만 섞여도 늘어나요",legend:"눈에 보이는 기준은 설명을 위한 어림값이에요.",
       b:`<p>PCR은 남의 DNA도 2배씩 늘려요. 한 분자만 섞여도 늘어나요.</p>`,
       c:S=>{ const c0=STRAY[S.c0], c=c0*Math.pow(2,S.n7), vis=c>=TH; return ctl(picks("오염 DNA","c0",STRAY.map(v=>v+"개"),S.c0)+range("돌린 횟수","n7",S.n7,20,40,1,S.n7+"번","20번","40번")+picks("빈 시료","ct",["안 돌림","같이 돌림"],S.ct))+says(`<b>${big(c)}개</b>. ${vis?"양성처럼 보여요!":"아직 안 보여요."}${S.ct?(vis?" 빈 시료도 떠서 <b>오염이에요</b>.":" 빈 시료는 깨끗해요."):""}`); },
       r:`작업 공간을 나누고 빈 시료도 같이 돌려요.`,
       scene:S=>{ const c0=STRAY[S.c0], c=c0*Math.pow(2,S.n7), n=Math.min(8,c0), sm=part("pack","sm",-230,0,{w:110,d:90,h:44,m:"white",text:"빈 시료",fs:16}), bar=part("bar","amt",60,0,{w:70,d:70,h:logh(c),m:c>=TH?"bad":"acc",grow:1}), B=[sm,bar,{id:"thr",x:15,y:-45,z:0,w:90,d:90,h:logh(TH),tone:"ghost"}];
         seq(n,i=>B.push({id:"st"+i,x:-270+(i%4)*24,y:-24+Math.floor(i/4)*24,z:44,w:14,d:14,h:8,tone:"bad",...CYL}));
         return {B,L:[under(sm,"오염 "+c0+"개",{tone:c0?"bad":"ok"}),above(bar,big(c)+"개",{tone:c>=TH?"bad":"mute"}),tag("lth",60,60,0,"점선 높이가 보이는 기준",{tone:"mute",dy:34})],W:[{...link(sm,bar),flow:c0?go2(1.4,"bad",2):null}],V:[[-300,-70,0],[200,70,200]]}; }},
      {n:"몇 번",k:"직접 해보기",h:"몇 번이면 보일까요?",legend:"기준은 100억 개로 두었어요. 어림값이에요.",
       b:`<p>처음 DNA가 적을수록 더 돌려야 해요. 기준선을 넘는 때를 찾아요.</p>`,
       c:S=>{ const s=STS[S.st], e=EF[S.e8], c=s*copies(S.n8,e); return ctl(picks("처음 DNA","st",STS.map(v=>num(v)+"개"),S.st)+picks("효율","e8",["100%","90%"],S.e8)+range("돌린 횟수","n8",S.n8,0,45,1,S.n8+"번","0번","45번"))+says(`<b>${need(s,e)}번</b>이면 넘어요. 지금 ${big(c)}개라서${c>=TH?"<b>보여요!</b>":"아직 안 보여요."}`); },
       r:`처음 양이 1,000배 적으면 약 10번 더 돌려요.`,
       scene:S=>{ const s=STS[S.st], e=EF[S.e8], ns=seq(10,i=>i*5), cur=s*copies(S.n8,e), v=[...ns.map(n=>logh(s*copies(n,e))),logh(cur)], B=chart(v,{sp:54,w:38,d:56,unit:1,id:"nm",lag:20,min:4,tone:i=>i===10?(cur>=TH?"bad":"sun"):s*copies(ns[i],e)>=TH?"green":"acc"});
         B.push({id:"line",x:-300,y:-40,z:logh(TH),w:600,d:80,h:2,tone:"ghost"});
         return {B,L:[above(B[10],`지금 ${S.n8}번`,{tone:cur>=TH?"bad":"sun"}),above(B[0],num(s)+"개",{tone:"mute"}),tag("lg",-310,0,logh(TH),"눈에 보이는 기준",{tone:"mute",dy:-6})],V:[[-330,-60,0],[310,60,250]]}; }}
    ]};
})();

/* ═════════ DNA 베껴 쓰기 (기존 레슨에 두 단계를 더해요) ═════════ */
{
  // 복제 일꾼: 이름, 하는 일, 없으면, 짧은 이름
  const WK=[["헬리케이스","두 가닥의 짝을 지퍼처럼 열어서 갈라지는 곳(복제 분기점)을 만들어요.","없으면 두 가닥이 안 풀려서 복제를 시작할 수 없어요.","풀기"],
    ["위상 효소","풀리는 앞쪽이 점점 꼬여요. 줄을 잠깐 자르고 꼬임을 푼 뒤 다시 이어요.","없으면 앞쪽이 너무 꼬여서 복제가 멈춰요.","꼬임 풀기"],
    ["프라이메이스","중합효소는 맨 처음 글자를 못 붙여요. 짧은 시작 조각(RNA)을 먼저 만들어 줘요.","없으면 중합효소가 시작할 자리가 없어요.","시작 조각"],
    ["중합효소","시작 조각 뒤에 새 글자를 5′에서 3′ 방향으로 하나씩 이어요.","없으면 새 가닥이 만들어지지 않아요.","새 글자 잇기"],
    ["이음 효소","뒤처진 가닥의 조각 사이 틈을 이어서 한 가닥으로 만들어요.","없으면 조각들이 끊어진 채로 남아요.","틈 잇기"]];
  const XY=[[140,0],[250,0],[110,100],[80,-100],[-10,100]], ICON=["split","loop","star","gear","link"], PIECE=[[10,90],[-130,100],[-300,130]];
  more(KEEP["copy"],{init:{wk:0,gen:2},goals:[["복제를 이끄는 일꾼들",0],["세대가 지나면 옛 가닥은",1]],steps:[
    {n:"일꾼들",k:"직접 해보기",h:"복제는 여러 효소가 나눠서 해요",legend:"효소는 그림에서 칩 모양으로 줄여 그렸어요.",
     b:`<p>복제는 효소 하나가 아니라 <b>여러 일꾼</b>이 나눠서 해요. 일꾼을 골라 어디서 무슨 일을 하는지 봐요.</p>`,
     c:S=>ctl(picks("일꾼 고르기","wk",WK.map(w=>w[0]),S.wk))+`<p>${WK[S.wk][1]}</p><p>${WK[S.wk][2]}</p>`,
     r:`사람의 복제 기계에는 이 밖에도 단백질이 많이 붙어 있어요. 여기서는 가장 중요한 다섯만 그렸어요.`,
     hud:S=>[["일꾼",WK[S.wk][0],1],["하는 일",WK[S.wk][3],0]],
     scene:S=>{ const B=[{id:"pa",x:150,y:-12,z:0,w:180,d:24,h:14,tone:"dark"},{id:"up",x:-300,y:-112,z:0,w:400,d:20,h:12,tone:"acc"}],
         chips=XY.map(([x,y],i)=>part("chip","wk"+i,x,y,{icon:ICON[i],m:i===S.wk?"sun":"steel",w:54,d:54,h:i===S.wk?40:26}));
       PIECE.forEach(([x,w],i)=>B.push({id:"lp"+i,x,y:90,z:0,w,d:20,h:12,tone:"sun"}));
       return {B:[...B,...chips],W:[{p:[[148,0,6],[104,-102,6]],tone:"solid"},{p:[[148,0,6],[104,102,6]],tone:"solid"},{p:[[-250,-135,4],[90,-135,4]],tone:"solid",arrow:1}],
         L:[above(chips[S.wk],WK[S.wk][0],{tone:"sun",dy:-20}),{id:"l1",x:-120,y:-112,z:12,dy:-26,text:"앞선 가닥",tone:"mute"},{id:"l2",x:-200,y:100,z:12,dy:34,text:"뒤처진 가닥(조각)",tone:"mute"},{id:"l3",x:240,y:12,z:14,dy:34,text:"아직 안 풀린 DNA",tone:"mute"}],V:[[-310,-150,0],[340,150,60]]}; }},
    {n:"세대",k:"직접 해보기",h:"몇 번 베껴도 옛 가닥은 둘뿐이에요",legend:"어두운 가닥이 처음의 옛 가닥, 노란 가닥이 새 가닥이에요.",
     b:`<p>한 번 베낄 때마다 DNA 묶음은 2배가 되지만, 처음의 <b>옛 가닥 둘</b>은 그대로 둘뿐이에요. 복제 횟수를 바꿔 보세요.</p>`,
     c:S=>{ const n=Math.pow(2,S.gen); return ctl(range("복제한 횟수","gen",S.gen,0,5,1,S.gen+"번","0번","5번"))+`<p>${S.gen===0?"처음에는 옛 가닥뿐이에요.":S.gen===1?"모두 옛 가닥 하나와 새 가닥 하나로 이루어져요.":`DNA <b>${n}개</b> 가운데 옛 가닥이 든 것은 <b>2개</b>뿐이에요. 나머지는 모두 새 가닥이에요.`}</p>`; },
     r:`1958년 메셀슨과 스탈은 무거운 질소로 옛 가닥에 표시해서, 이 예측이 맞는다는 것을 보였어요.`,
     hud:S=>[["복제 횟수",S.gen+"번",0],["DNA(두 가닥 묶음)",Math.pow(2,S.gen)+"개",1],["옛 가닥이 든 것",(S.gen?2:1)+"개",1]],
     scene:S=>{ const n=Math.pow(2,S.gen), cols=Math.min(8,n), rows=Math.ceil(n/cols), B=[];
       seq(n,i=>{ const x=-(cols-1)*27+(i%cols)*54-22, y=-(rows-1)*30+Math.floor(i/cols)*60-15, old=S.gen===0||i<2;
         B.push({id:"a"+i,x,y,z:0,w:44,d:14,h:12,tone:old?"dark":"sun"},{id:"b"+i,x,y:y+16,z:0,w:44,d:14,h:12,tone:S.gen===0?"dark":"sun"}); });
       return {B,L:[{id:"t1",x:0,y:-(rows-1)*30-70,z:0,dy:-20,text:`DNA ${n}개`,tone:"mute"},{id:"t2",x:0,y:(rows-1)*30+70,z:0,dy:34,text:`옛 가닥이 든 것 ${S.gen?2:1}개`,tone:"sun"}],V:[[-250,-150,0],[250,150,40]]}; }}
  ]});
}
