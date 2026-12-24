"use strict";
/* ═════════ 1장 숫자 더미 읽기 ═════════
   새 부품 3개: stats1Ruler(눈금자), stats1Box(상자 그림), stats1Flag(깃발) */
// 눈금자: n칸, 처음 눈금 t0, 간격 dt. 눈금 글자는 윗면에 써요.
ART.stats1Ruler=(w,d,h,o)=>{ const n=o.n||5, t0=o.t0||0, dt=o.dt||1; let s=cube(0,0,0,w,d,h,MAT.white);
  for(let i=0;i<=n;i++){ const x=20+i*(w-40)/n; s+=onT(x-1.2,d*.1,2.4,d*.3,h,"#6a7890")+word(String(Math.round((t0+i*dt)*100)/100).replace("-","−"),"T",x,d*.7,h,o.fs||15,"#35445f"); } return s; };
SIZE.stats1Ruler=[640,40,8];
// 상자 그림: v=[최소 수염, Q1, 중앙값, Q3, 최대 수염] (부품 안 x 좌표), out=튀는 값들
ART.stats1Box=(w,d,h,o)=>{ const [a,b,c,e,f]=o.v, m=MAT[o.m||"acc"]; let s=cube(a,d*.42,h*.3,Math.max(2,f-a),d*.16,h*.16,MAT.steel)+cube(a-2,d*.18,0,4,d*.64,h,MAT.navy)+cube(f-2,d*.18,0,4,d*.64,h,MAT.navy);
  s+=cube(b,0,0,Math.max(3,e-b),d,h,m)+cube(c-3,-2,0,6,d+4,h+2,MAT.navy); for(const x of o.out||[]) s+=cyl(x,d/2,0,8,10,MAT.bad); return s; };
SIZE.stats1Box=[640,36,22];
// 깃발: 깃대와 삼각 깃발
ART.stats1Flag=(w,d,h,o)=>{ const m=MAT[o.m||"bad"], x=w/2, y=d/2, pw=o.pw||34, ph=o.ph||24;
  return cyl(x,y,0,w*.3,5,MAT.steel)+cube(x-1.5,y-1.5,5,3,3,h-5,MAT.steel)+pg([[x+1.5,y,h],[x+1.5+pw,y,h-ph/2],[x+1.5,y,h-ph]],m[1],'class="k"'); };
SIZE.stats1Flag=[26,26,100];

const [HIST,QUARTILE,ZSCORE,GRAPHTRICK]=(()=>{
  /* ───── 계산과 그림 도우미 ───── */
  const sum=a=>a.reduce((x,y)=>x+y,0), av=a=>sum(a)/a.length, srt=a=>a.slice().sort((x,y)=>x-y);
  const med=a=>{ const s=srt(a), n=s.length; return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2; };
  const sdv=a=>{ const m=av(a); return Math.sqrt(av(a.map(v=>(v-m)**2))); };
  const modes=a=>{ const c={}; a.forEach(v=>c[v]=(c[v]||0)+1); const mx=Math.max(...Object.values(c)); return mx<2?[]:Object.keys(c).filter(k=>c[k]===mx).map(Number); };
  // 사분위수: 가운데 값을 뺀 앞쪽 절반과 뒤쪽 절반의 중앙값. 울타리는 상자 길이의 1.5배
  const five=a=>{ const s=srt(a), h=Math.floor(s.length/2), q1=med(s.slice(0,h)), q3=med(s.slice(-h)), r=(q3-q1)*1.5, ok=s.filter(v=>v>=q1-r&&v<=q3+r); return {s,q1,m:med(s),q3,lo:ok[0],hi:ok.at(-1),out:s.filter(v=>v<q1-r||v>q3+r),f1:q1-r,f2:q3+r}; };
  const fx=(x,k=1)=>{ const r=Math.round(x*10**k)/10**k; return (r===0?0:r).toLocaleString("ko-KR",{maximumFractionDigits:k}).replace("-","−"); };
  const shuf=(a,seed)=>{ const r=rng(seed), b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };
  const DOT={axis:"z",p:circleP(14)};
  const sc=(lo,hi)=>v=>-300+(v-lo)/(hi-lo)*600, lx=(lo,hi)=>v=>20+(v-lo)/(hi-lo)*600;
  const rl=(lo,hi,dt,y=0,id="rl")=>part("stats1Ruler",id,0,y,{n:Math.round((hi-lo)/dt),t0:lo,dt});
  // 점 그림: 같은 자리에 겹치면 위로 쌓아요
  const dots=(vals,lo,hi,y,o={})=>{ const X=sc(lo,hi), dw=o.dw||18, st={}; return vals.map((v,i)=>{ const c=Math.round(X(v)/dw), k=st[c]=(st[c]||0)+1; return {id:(o.id||"d")+i,x:c*dw-dw*.45,y:y-dw*.45,z:8+(k-1)*dw*.8,w:dw*.9,d:dw*.9,h:dw*.7,tone:(o.tone?o.tone(v,i):"acc")+" thin",...DOT}; }); };
  // 히스토그램: 첫 칸의 왼쪽 끝 a0, 칸 폭 wd. 한 명(값)이 블록 하나예요.
  const hist=(vals,lo,hi,a0,wd,y,o={})=>{ const X=sc(lo,hi), n=Math.ceil(((o.end??hi)-a0)/wd-1e-9), cnt=Array(n).fill(0), bi=vals.map(v=>Math.min(n-1,Math.max(0,Math.floor((v-a0)/wd+1e-9))));
    bi.forEach(b=>cnt[b]++); const mx=Math.max(...cnt), ch=Math.min(o.ch||14,(o.hmax||150)/mx), seen=Array(n).fill(0), dd=o.d||40, top=[];
    const B=seq(n,k=>{ const x0=X(a0+k*wd), x1=X(a0+(k+1)*wd); return {id:(o.id||"s")+"t"+k,x:x0+1,y:y-dd/2,z:0,w:x1-x0-2,d:dd,h:8,tone:o.sel===k?"sun":"",...(o.hit?{hit:[o.hit,k]}:{})}; });
    vals.forEach((v,i)=>{ const b=bi[i], k=seen[b]++, x0=X(a0+b*wd), x1=X(a0+(b+1)*wd), blk={id:(o.id||"s")+i,x:x0+2,y:y-dd/2,z:8+k*ch,w:x1-x0-4,d:dd,h:ch-1.5,tone:(o.tone?o.tone(b,i):o.sel===b?"sun":"acc")+" thin"}; B.push(blk); top[b]=blk; });
    return {B,cnt,n,bi,mx,top,peak:cnt.indexOf(mx),edge:k=>a0+k*wd}; };
  const MT={bad:"bad",sun:"sun",acc:"",green:"ok",violet:"",steel:"mute"};
  const flag=(id,x,y,h,m,text,o={})=>{ const b={...part("stats1Flag",id,x,y,{h,m,...o})}; return [b,above(b,text,{tone:MT[m]??""})]; };
  const lab=(id,x,y,z,text,tone="mute",dy=-26)=>({id,x,y,z,dy,text,tone});
  const box5=(id,q,y,lo,hi,m="acc",d=36)=>{ const L=lx(lo,hi); return part("stats1Box",id,0,y,{w:640,d,h:22,m,v:[L(q.lo),L(q.q1),L(q.m),L(q.q3),L(q.hi)],out:q.out.map(L)}); };
  const rowLab=(id,y,text)=>lab(id,-345,y,8,text,"mute",-24);

  /* ═════ 기존 레슨에 이어 붙이기: 평균과 중앙값 ═════ */
  { const NM=["평균","중앙값","최빈값"];
    const SIT=[
      {q:"반을 대표하는 키는?",n:"반 키",u:"cm",v:[150,153,155,157,158,158,161,163,166],lo:145,hi:170,dt:5,best:0,why:"키는 고르게 퍼져서 평균과 중앙값이 거의 같아요.",bad:["","","우연히 같은 키일 뿐이라 대표하긴 약해요."]},
      {q:"보통 월급은 얼마?",n:"월급",u:"만 원",v:[230,250,250,260,270,280,300,350,1200],lo:200,hi:1250,dt:150,best:1,why:"큰 월급 하나가 평균을 끌어올려요. ‘보통’은 중앙값이 잘 말해요.",bad:["여덟 명이 이보다 적게 받아요. 보통이 아니에요.","","두 명뿐인 값이에요. 가운데 사람은 더 받아요."]},
      {q:"어떤 크기를 많이 들일까?",n:"신발 크기",u:"mm",v:[240,245,250,250,255,255,255,260,270],lo:235,hi:275,dt:5,best:2,why:"가장 많이 팔린 크기는 최빈값이 알려 줘요.",bad:["이 크기의 신발은 없어요.","가운데 크기예요. ‘가장 많이’는 최빈값이 답해요.",""]}];
    const rep3=v=>[av(v),med(v),modes(v)[0]];
    Object.assign(KEEP["average"],{changed:(S,k)=>{ if(k==="sit") S.rep=-1; }});
    more(KEEP["average"],{init:{sit:0,rep:-1},goals:[["상황에 맞는 대표값 고르기",0]],steps:[
      {n:"어느 값?",k:"직접 해보기",h:"상황마다 알맞은 값이 달라요",
       b:`<p>세 값은 모두 ‘대표 숫자’예요. 망치와 드라이버처럼 <b>하는 일에 따라</b> 알맞은 것이 달라요.</p>`,
       c:S=>{ const t=SIT[S.sit], v=rep3(t.v), ok=S.rep>=0&&(S.sit?S.rep===t.best:S.rep<2); return ctl(picks("자료","sit",SIT.map(s=>s.n),S.sit)+picks(t.q,"rep",NM,S.rep))+`<p>${S.rep<0?"알맞은 숫자를 골라 보세요.":ok?`<b>맞아요.</b> ${t.why}`:`<b>${NM[S.rep]} ${fx(v[S.rep])}${t.u}.</b> ${t.bad[S.rep]}`}</p>`; },
       r:`셋을 함께 보면 더 안전해요.`,
       hud:S=>{ const t=SIT[S.sit], v=rep3(t.v); return NM.map((n,i)=>[n,fx(v[i])+t.u,S.rep===i?1:0]); },
       scene:S=>{ const t=SIT[S.sit], v=t.v, X=sc(t.lo,t.hi), m=rep3(v), md=modes(v), B=[rl(t.lo,t.hi,t.dt,40),...dots(v,t.lo,t.hi,40,{dw:20,tone:x=>md.includes(x)?"sun":"acc"})], L=[];
         [["평균","bad",70],["중앙값","acc",105],["최빈값","sun",140]].forEach(([n,c,h],i)=>{ const [b,l]=flag("f"+i,X(m[i]),-30-i*34,h,c,`${n} ${fx(m[i])}`); B.push(b); L.push(l); });
         return {B,L,V:[[-320,-130,150],[320,70,0]]}; }}
    ]});
  }

  /* ═════ 기존 레슨에 이어 붙이기: 흩어진 정도 ═════ */
  { const DS=[[40,70,70,70,70,70,70,70,70,100],[40,50,60,60,70,70,80,80,90,100],[40,40,40,40,40,100,100,100,100,100]], BA=[2,4,5,5,5,6,6,7], BB=[0,1,3,4,6,7,9,10];
    const miss=(a,t)=>a.filter(x=>x<t).length, SSQ=a=>{ const m=av(a); return sum(a.map(v=>(v-m)**2)); };
    more(KEEP["spread"],{init:{sp:0,tb:5},goals:[["범위만으로는 모자란 까닭",0],["흩어짐이 바꾸는 선택",1]],steps:[
      {n:"범위와 비교",k:"직접 해보기",h:"범위는 같아도 흩어짐은 달라요",legend:EX,
       b:`<p>가장 큰 값과 작은 값의 차이를 <b>범위</b>라고 해요. 쉽지만 양 끝 두 값만 봐서 가운데 모습은 몰라요.</p>`,
       c:S=>{ const a=DS[S.sp]; return ctl(picks("시험 점수 열 개","sp",["가","나","다"],S.sp))+`<p>범위는 셋 다 <b>60점</b>이에요. 편차 제곱의 합 ${num(SSQ(a))} ÷ 10 = ${fx(SSQ(a)/10)} → 표준편차 <b>${fx(sdv(a))}점</b></p><p>${["대부분 70점 근처라 흩어짐이 작아요.","고르게 퍼져서 중간쯤이에요.","모두 양 끝에 몰려서 가장 흩어졌어요."][S.sp]}</p>`; },
       r:`범위는 튀는 값 하나에 크게 흔들려요. 그래서 표준편차나 사분위수도 함께 봐요.`,
       hud:S=>{ const a=DS[S.sp]; return [["평균",fx(av(a))+"점",0],["범위",(Math.max(...a)-Math.min(...a))+"점",0],["표준편차",fx(sdv(a))+"점",1]]; },
       scene:S=>{ const a=DS[S.sp], X=sc(30,110), m=av(a), s=sdv(a), mn=Math.min(...a), mx=Math.max(...a), [f,fl]=flag("mean",X(m),-120,70,"bad","평균 "+fx(m)), B=[rl(30,110,10,50),...dots(a,30,110,50,{dw:20}),f,
           {id:"rg",x:X(mn),y:-22,z:0,w:X(mx)-X(mn),d:22,h:10,tone:"acc"},{id:"sd",x:X(m-s),y:-72,z:0,w:Math.max(2,X(m+s)-X(m-s)),d:22,h:10,tone:"sun"}];
         return {B,L:[fl,lab("lr",X(mn),-11,10,"범위 "+(mx-mn),"mute"),lab("ls",X(m+s),-61,10,"±"+fx(s),"sun")],V:[[-320,-140,80],[320,70,0]]}; }},
      {n:"버스 시각",k:"직접 해보기",h:"평균이 같아도 놓치는 날이 달라요",legend:EX,
       b:`<p>가 버스와 나 버스가 8일 동안 정류장에 온 시각이에요. 평균은 둘 다 <b>8시 5분</b>이에요. 몇 분에 서야 놓치지 않을까요?</p>`,
       c:S=>{ const a=miss(BA,S.tb), b=miss(BB,S.tb); return ctl(range("정류장에 서는 시각","tb",S.tb,0,10,1,`8시 ${S.tb}분`,"8시 0분","8시 10분"))+`<p>가 버스는 8일 중 <b>${a}일</b>, 나 버스는 <b>${b}일</b> 놓쳐요.</p><p>${a===b?(a?"이 시각에는 둘이 똑같이 놓쳐요.":"이 시각에는 둘 다 놓치지 않아요. 늦게 서 보세요."):b>a?"흩어진 나 버스를 놓치는 날이 더 많아요. 그만큼 일찍 나가야 해요.":"평균보다 늦게 서면 이번엔 가 버스가 더 많이 지나가요."}</p>`; },
       r:`시간을 맞춰야 할 때는 평균에 흩어진 정도를 더해 여유를 정해요.`,
       hud:S=>[["가 버스",`평균 ${fx(av(BA))}분 · 표준편차 ${fx(sdv(BA))}`,0],["나 버스",`평균 ${fx(av(BB))}분 · 표준편차 ${fx(sdv(BB))}`,0],["놓친 날",`가 ${miss(BA,S.tb)} · 나 ${miss(BB,S.tb)}`,1]],
       scene:S=>{ const X=sc(0,10), T=S.tb, B=[rl(0,10,1,0),{id:"la",x:-320,y:-142,z:0,w:640,d:46,h:6,tone:""},{id:"lb",x:-320,y:98,z:0,w:640,d:46,h:6,tone:""},{...part("person","me",X(T),0,{m:"sun"}),z:8}];
         [[BA,-119],[BB,121]].forEach(([arr,y],r)=>{ const seen={}; arr.forEach((t,i)=>{ const k=seen[t]=(seen[t]||0)+1; B.push({id:`b${r}_${i}`,x:X(t)-14,y:y-12,z:6+(k-1)*20,w:28,d:24,h:18,tone:t<T?"bad":"acc"}); }); });
         return {B,L:[rowLab("na",-119,"가 버스"),rowLab("nb",121,"나 버스"),lab("me",X(T),0,0,`8시 ${T}분`,"sun",34)],W:[{p:[[X(T),-150,3],[X(T),150,3]],tone:"sun",over:1}],V:[[-330,-150,40],[330,150,0]]}; }}
    ]});
  }

  /* ═════ 새 레슨: 모양으로 보기 ═════ */
  const HIST=(()=>{
    const SC=[38,45,52,55,58,60,61,63,64,65,66,67,68,69,70,71,72,73,74,75,76,78,79,80,82,84,86,88,91,95], W=[5,10,20,40], LO=10, HI=110;
    const ALW=[1,1,2,2,2,2,3,3,3,3,3,4,4,4,5,5,5,6,6,7,7,8,8,9,10,11,12,14,17,20];
    const SYM=[4,6,7,8,8,9,9,9,10,10,10,11,11,11,11,11,12,12,12,12,13,13,13,14,14,15,15,16,17,18];
    const SHAPE=[{n:"오른쪽 꼬리",nm:"아주 어려운 시험",v:ALW,ex:"대부분 낮은 점수이고 몇 명만 높아서, 꼬리가 큰 값 쪽인 <b>오른쪽</b>으로 길어요."},
      {n:"왼쪽 꼬리",nm:"아주 쉬운 시험",v:ALW.map(v=>24-v).sort((a,b)=>a-b),ex:"대부분 높은 점수이고 몇 명만 낮아서, 꼬리가 작은 값 쪽인 <b>왼쪽</b>으로 길어요."},
      {n:"좌우 대칭",nm:"보통 시험",v:SYM,ex:"가운데가 가장 많고 양쪽이 비슷하게 줄어요. <b>좌우 대칭</b>이에요."}];
    const CA=[42,45,47,48,50,51,52,53,54,55,56,58,59,60,62], CB=[72,75,77,78,79,80,81,82,83,84,85,87,88,90,93];
    const GRP=[{n:"A반만",v:CA,t:()=>"acc"},{n:"B반만",v:CB,t:()=>"sun"},{n:"합친 학급",v:[...CA,...CB],t:(b,i)=>i<15?"acc":"sun"}];
    const NN=[10,20,30], ORD=shuf(SC,7);
    const lead=h=>`${h.edge(h.peak)}~${h.edge(h.peak+1)}점`;
    return {id:"hist",title:"모양으로 보기",sub:"숫자 더미를 칸에 쌓아 모양을 보면, 숫자만 볼 때 놓치는 이야기가 보여요.",legend:EX,key:"히스토그램 분포 칸 폭 봉우리 꼬리 비대칭 도수분포 점 그림",
      init:()=>({step:0,w:1,sel:3,st:20,shape:0,grp:2,t:0,nn:2}),
      goals:[["숫자를 칸에 나눠 담기",0],["높이는 사람 수예요",1],["칸을 나누는 선과 모양",2],["한쪽으로 긴 꼬리",3],["봉우리가 둘인 자료",4],["모양과 평균의 관계",5],["점 그림과 막대 그림 견주기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const h=hist(SC,LO,HI,20,W[S.w],0,{end:100}); return [["칸 폭",W[S.w]+"점",1],["칸 수",h.n+"개",0],["가장 높은 칸",h.mx+"명",0]]; }
        if(s===1){ const h=hist(SC,LO,HI,20,10,0,{end:100}); return [["고른 칸",`${20+S.sel*10}~${30+S.sel*10}점`,0],["그 칸의 사람",h.cnt[S.sel]+"명",1],["모든 칸의 합","30명",0]]; }
        if(s===2){ const h=hist(SC,LO,HI,S.st,10,0,{end:100}); return [["첫 칸 시작",S.st+"점",0],["가장 높은 칸",lead(h),1],["그 칸의 사람",h.mx+"명",0]]; }
        if(s===3) return [["모양",SHAPE[S.shape].n,1],["평균",fx(av(SHAPE[S.shape].v))+"점",0],["중앙값",fx(med(SHAPE[S.shape].v))+"점",0]];
        if(s===4){ const v=GRP[S.grp].v; return [["학생",v.length+"명",0],["평균",fx(av(v))+"점",1],["중앙값",fx(med(v))+"점",0]]; }
        if(s===5){ const v=ALW.map((x,i)=>i>=25?x+S.t:x); return [["평균",fx(av(v))+"점",1],["중앙값",fx(med(v))+"점",0],["차이",fx(av(v)-med(v))+"점",0]]; }
        const v=ORD.slice(0,NN[S.nn]); return [["사람 수",NN[S.nn]+"명",1],["가장 낮은 점수",Math.min(...v)+"점",0],["가장 높은 점수",Math.max(...v)+"점",0]]; },
      steps:[
        {n:"칸에 담기",k:"직접 해보기",h:"점수를 칸에 나눠 담아요",
         b:`<p>점수 서른 개가 한 줄로 늘어서 있으면 읽기 어려워요. 같은 폭의 <b>칸</b>에 나눠 담고 쌓으면 <b>히스토그램</b>이 돼요.</p>`,
         c:S=>{ const wd=W[S.w], h=hist(SC,LO,HI,20,wd,0,{end:100}); return ctl(picks("칸 폭","w",W.map(x=>x+"점"),S.w))+`<p>칸이 <b>${h.n}개</b>예요. 가장 높은 칸은 ${lead(h)}으로 <b>${h.mx}명</b>이에요.</p><p>${["칸이 좁아서 들쭉날쭉해요.","칸이 알맞아 가운데가 높은 모양이 보여요.","모양이 뭉툭해졌어요.","칸이 너무 넓어서 모양이 사라졌어요."][S.w]}</p>`; },
         r:`칸 수에 정답은 없어요. 자료가 서른 개쯤이면 대개 5~8칸을 써요.`,
         scene:S=>{ const h=hist(SC,LO,HI,20,W[S.w],0,{end:100,d:44}); return {B:[...h.B,rl(LO,HI,10,52)],L:[above(h.top[h.peak],`${h.mx}명`,{tone:"sun"})],V:[[-320,-40,175],[320,75,0]]}; }},
        {n:"높이의 뜻",k:"직접 해보기",h:"막대 높이는 사람 수예요",
         b:`<p>막대 높이는 그 칸에 든 <b>사람 수</b>예요. 점수가 높다는 뜻이 아니에요. 칸을 눌러 몇 명인지 세어 보세요.</p>`,
         c:S=>{ const h=hist(SC,LO,HI,20,10,0,{end:100}), a=20+S.sel*10, c=h.cnt[S.sel], list=SC.filter((v,i)=>h.bi[i]===S.sel); return ctl(picks("칸 고르기","sel",seq(h.n,k=>`${20+k*10}~${30+k*10}`),S.sel))+`<p><b>${a}~${a+10}점</b>에 <b>${c}명</b>(${pct(c/30)})이 있어요.</p><p>${c?`그 점수는 ${list.join(", ")}점이에요.`:"이 칸에는 아무도 없어요."}</p>`; },
         r:`칸 폭이 같을 때만 높이로 견줘요. 모든 칸의 높이를 더하면 전체 30명이에요.`,
         scene:S=>{ const h=hist(SC,LO,HI,20,10,0,{end:100,d:44,sel:S.sel,hit:"sel"}), t=h.top[S.sel]; return {B:[...h.B,rl(LO,HI,10,52)],L:t?[above(t,`${h.cnt[S.sel]}명`,{tone:"sun"})]:[lab("none",-300+(20+S.sel*10+5-LO)/(HI-LO)*600,0,10,"0명","mute")],V:[[-320,-40,175],[320,75,0]]}; }},
        {n:"칸 나누는 선",k:"직접 해보기",h:"선을 옮기면 모양이 달라 보여요",
         b:`<p>칸 폭은 10점으로 두고, 칸을 나누는 선의 <b>출발점</b>만 옮겨 봐요. 같은 서른 명인데 모양이 어떻게 달라질까요?</p>`,
         c:S=>{ const h=hist(SC,LO,HI,S.st,10,0,{end:100}), tie=h.cnt.filter(c=>c===h.mx).length>1; return ctl(range("첫 칸이 시작하는 점수","st",S.st,11,20,1,S.st+"점","11점","20점"))+`<p>가장 높은 칸은 ${lead(h)}의 <b>${h.mx}명</b>이에요.${tie?" 같은 높이의 칸이 더 있어요.":""}</p><p>선을 어디에 긋느냐에 따라 봉우리의 자리가 옮겨 가요.</p>`; },
         r:`그래서 칸 폭과 시작점을 밝혀 두고, 조금 바꿔도 모양이 크게 안 변하는지 확인해요.`,
         scene:S=>{ const h=hist(SC,LO,HI,S.st,10,0,{end:100,d:44}); return {B:[...h.B,rl(LO,HI,10,52)],L:[above(h.top[h.peak],`${h.mx}명`,{tone:"sun"})],V:[[-320,-40,175],[320,75,0]]}; }},
        {n:"긴 꼬리",k:"직접 해보기",h:"한쪽으로 길게 늘어진 모양",legend:"24점 만점 시험의 점수예요. 숫자는 설명을 위해 만든 예시예요.",
         b:`<p>점수가 한쪽에 몰리고 반대쪽으로 길게 늘어진 부분을 <b>꼬리</b>라고 해요. 꼬리가 어느 쪽인지로 모양의 이름을 붙여요.</p>`,
         c:S=>{ const t=SHAPE[S.shape]; return ctl(picks("어떤 시험일까요?","shape",SHAPE.map(s=>s.nm),S.shape))+`<p>${t.ex}</p>`; },
         r:`소득, 집값, 기다린 시간처럼 현실에는 오른쪽으로 꼬리가 긴 자료가 많아요.`,
         scene:S=>{ const t=SHAPE[S.shape], h=hist(t.v,0,24,0,2,0,{end:24,d:44}), mxv=Math.max(...t.v), mnv=Math.min(...t.v), tail=S.shape===0?h.top[h.bi[t.v.indexOf(mxv)]]:S.shape===1?h.top[h.bi[t.v.indexOf(mnv)]]:null;
           return {B:[...h.B,rl(0,24,4,52)],L:[lab("nm",-300,-30,0,t.nm,"sun",-30),...(tail?[above(tail,"꼬리",{tone:"bad"})]:[])],V:[[-320,-40,175],[320,75,0]]}; }},
        {n:"봉우리 둘",k:"직접 해보기",h:"두 무리가 섞이면 봉우리가 둘이에요",
         b:`<p>두 반을 합쳤더니 <b>봉우리가 둘</b>이 됐어요. 반을 하나씩 볼 때와 합쳐서 볼 때를 비교해 보세요.</p>`,
         c:S=>{ const g=GRP[S.grp], m=av(g.v), near=g.v.filter(x=>Math.abs(x-m)<=5).length; return ctl(picks("누구를 볼까요?","grp",GRP.map(x=>x.n),S.grp))+`<p>평균은 <b>${fx(m)}점</b>이에요. 평균에서 위아래 5점 안에 학생이 <b>${near}명</b> 있어요.</p><p>${S.grp===2?"평균이 학생이 거의 없는 곳을 가리켜요. 봉우리 둘의 한가운데예요.":"한 무리만 보면 평균 근처에 학생이 많아요."}</p>`; },
         r:`봉우리가 둘이면 서로 다른 무리가 섞였을 수 있어요. 무리를 나눠 보면 이야기가 또렷해져요.`,
         scene:S=>{ const g=GRP[S.grp], m=av(g.v), h=hist(g.v,30,100,40,5,0,{end:100,d:44,tone:(b,i)=>g.t(b,i)}), X=sc(30,100), [f,fl]=flag("mean",X(m),-80,90,"bad","평균 "+fx(m)); return {B:[...h.B,rl(30,100,10,52),f],L:[fl],V:[[-320,-90,150],[320,75,0]]}; }},
        {n:"평균과 모양",k:"직접 해보기",h:"꼬리가 길어지면 평균이 끌려가요",
         b:`<p>가장 높은 점수 다섯 명의 점수를 올리면 꼬리가 더 길어져요. <b>평균</b>과 <b>중앙값</b> 중 누가 따라갈까요?</p>`,
         c:S=>{ const v=ALW.map((x,i)=>i>=25?x+S.t:x), m=av(v), d=med(v); return ctl(range("다섯 명의 점수 올리기","t",S.t,0,12,1,S.t?"+"+S.t+"점":"그대로","그대로","+12점"))+`<p>평균 <b>${fx(m)}점</b>, 중앙값 <b>${fx(d)}점</b>이에요.</p><p>${S.t?"평균만 꼬리 쪽으로 끌려갔어요. 가운데 사람의 값은 그대로예요.":"꼬리가 있어서 평균이 이미 중앙값보다 조금 커요."}</p>`; },
         r:`꼬리가 오른쪽이면 평균이 중앙값보다 큰 경우가 많아요. 늘 그런 건 아니에요.`,
         scene:S=>{ const v=ALW.map((x,i)=>i>=25?x+S.t:x), X=sc(0,36), h=hist(v,0,36,0,3,0,{end:36,d:44,tone:(b,i)=>i>=25?"sun":"acc"}), [f1,l1]=flag("mean",X(av(v)),-70,70,"bad","평균 "+fx(av(v))), [f2,l2]=flag("med",X(med(v)),-104,108,"acc","중앙값 "+fx(med(v))); return {B:[...h.B,rl(0,36,6,52),f1,f2],L:[l1,l2],V:[[-320,-110,150],[320,75,0]]}; }},
        {n:"점 그림",k:"직접 해보기",h:"점 그림과 막대 그림을 견줘요",
         b:`<p>점 그림은 <b>값 하나하나</b>를 읽을 수 있고, 막대 그림은 <b>모양</b>이 먼저 보여요. 사람 수를 바꿔 견줘 보세요.</p>`,
         c:S=>{ const n=NN[S.nn]; return ctl(picks("사람 수","nn",NN.map(x=>x+"명"),S.nn))+`<p>${n<20?"열 명이면 점이 또렷해요. 막대는 칸 안의 값이 숨어요.":n<30?"스무 명쯤부터 점이 겹치기 시작해요.":"서른 명이면 막대가 모양을 한눈에 보여 줘요."}</p>`; },
         r:`자료가 적으면 점으로, 많으면 막대로 그리는 경우가 많아요.`,
         scene:S=>{ const v=ORD.slice(0,NN[S.nn]), h=hist(v,LO,HI,20,10,50,{end:100,d:40,hmax:110,id:"h"}); return {B:[rl(LO,HI,10,-100,"r1"),...dots(v,LO,HI,-100,{dw:14,id:"p"}),...h.B,rl(LO,HI,10,100,"r2")],L:[lab("l1",-345,-100,8,"점 그림","mute",-24),lab("l2",-345,50,8,"막대 그림","mute",-24)],V:[[-330,-130,120],[330,130,0]]}; }}
      ]};
  })();

  /* ═════ 새 레슨: 순서로 나누기 ═════ */
  const QUARTILE=(()=>{
    const HTS=[161,148,167,153,172,159,151,164,158,170,156,163], HS=srt(HTS), SCORES=[38,45,52,55,58,60,61,63,64,65,66,67,68,69,70,71,72,73,74,75,76,78,79,80,82,84,86,88,91,95];
    const CA=[52,58,61,63,65,66,68,70,71,74,77,83], CB=[55,60,64,67,69,70,71,72,74,76,79,85], MB=med(CB), SK=[.5,1,1.5,2];
    const AGES=[6,9,12,15], GM=[116,133,152,166], GA=[3.5,4,5,5.5], BAND=["10% 선보다 아래","10%와 25% 선 사이","25%와 50% 선 사이","50%와 75% 선 사이","75%와 90% 선 사이","90% 선보다 위"];
    const gl=i=>[GM[i]-1.9*GA[i],GM[i]-GA[i],GM[i],GM[i]+GA[i],GM[i]+1.9*GA[i]], band=(i,h)=>gl(i).filter(p=>h>=p).length;
    const hv=S=>{ const a=HS.slice(); a[2]=S.x3; return S.n?a:a.slice(0,11); }, bv=S=>CB.map(v=>Math.round(MB+(v-MB)*SK[S.sk]+S.sh));
    const tv=S=>{ const a=HS.slice(); a[11]=S.tall; return a; }, X1=sc(140,180), PX=14;
    const GN=["맨 아래 25%","아래쪽 25%","위쪽 25%","맨 위 25%"];
    return {id:"quartile",title:"순서로 나누기",sub:"줄을 세워 똑같이 나누면, 튀는 값에 흔들리지 않는 요약이 돼요.",legend:EX,key:"사분위수 중앙값 상자 그림 백분위 이상치 IQR 성장 곡선",
      init:()=>({step:0,so:0,cut:0,n:1,x3:153,seg:0,ps:70,sh:0,sk:1,tall:172,ag:1,kid:135}),
      goals:[["키 순서로 세워 자르기",0],["사분위수 계산하기",1],["상자 그림 읽기",2],["백분위와 상위 퍼센트",3],["두 자료의 상자 견주기",4],["튀는 값을 가리는 울타리",5],["성장 곡선 읽기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["가장 작은 키",HS[0]+"cm",0],["중앙값",fx(med(HS))+"cm",S.so?1:0],["가장 큰 키",HS.at(-1)+"cm",0]];
        if(s===1){ const q=five(hv(S)); return [["Q1",fx(q.q1)+"cm",0],["중앙값",fx(q.m)+"cm",1],["Q3",fx(q.q3)+"cm",0]]; }
        if(s===2){ const q=five(HS); return [["최소~최대",`${q.lo}~${q.hi}cm`,0],["상자 Q1~Q3",`${fx(q.q1)}~${fx(q.q3)}`,1],["중앙값",fx(q.m)+"cm",0]]; }
        if(s===3){ const b=SCORES.filter(v=>v<S.ps).length, P=Math.round(b/30*100); return [["내 점수",S.ps+"점",0],["낮은 사람",b+"명",0],["백분위",P+"",1]]; }
        if(s===4){ const a=five(CA), b=five(bv(S)); return [["A반 중앙값",fx(a.m)+"점",0],["B반 중앙값",fx(b.m)+"점",1],["상자",Math.max(a.q1,b.q1)<Math.min(a.q3,b.q3)?"겹쳐요":"떨어져요",0]]; }
        if(s===5){ const q=five(tv(S)); return [["상자 길이",fx(q.q3-q.q1)+"cm",0],["울타리",`${fx(q.f1)}~${fx(q.f2)}`,1],["튀는 값",q.out.length?q.out.length+"개":"없음",0]]; }
        return [["또래 중앙값",GM[S.ag]+"cm",0],["아이의 키",S.kid+"cm",0],["위치",BAND[band(S.ag,S.kid)].replace(" 선보다","").replace(" 선 사이"," 사이"),1]]; },
      steps:[
        {n:"줄 세우기",k:"직접 해보기",h:"키 순서로 세우고 똑같이 잘라요",legend:"그림 속 사람의 키 차이는 보기 좋게 키웠어요. "+EX,
         b:`<p>키가 제각각인 열두 명을 키 순서로 세우면 어디서 자를지 정할 수 있어요. 반으로 자르면 <b>중앙값</b>, 네 덩이로 자르면 <b>사분위수</b>예요.</p>`,
         c:S=>ctl(picks("줄","so",["선 대로","키 순서로"],S.so)+picks("자르기","cut",["자르지 않기","반으로","네 덩이로"],S.cut))+`<p>${!S.so?"키 순서로 세워야 자를 수 있어요. 줄을 먼저 세워 보세요.":!S.cut?"줄을 세웠어요. 이제 자를 곳을 골라 보세요.":S.cut===1?"6명씩 두 덩이예요. 자르는 자리의 값이 중앙값 <b>160cm</b>이에요. 159와 161의 평균이에요.":"3명씩 네 덩이예요. 자르는 자리가 <b>Q1, 중앙값, Q3</b>이고, 덩이마다 25%씩 들어요."}</p>`,
         scene:S=>{ const ord=S.so?HS.map(v=>HTS.indexOf(v)):seq(12,i=>i), cx=i=>-272+i*49.5, g=S.so&&S.cut?(i=>Math.floor(i/(S.cut===1?6:3))):()=>-1, MC=["acc","sun","violet","green"],
             B=[{...part("pad","fl",0,0,{w:640,d:76,h:6}),tone:"art"},...ord.map((k,i)=>part("person","p"+k,cx(i),0,{h:(HTS[k]-110)*1.6,m:g(i)<0?(S.so?"acc":"steel"):MC[S.cut===1?g(i)*2:g(i)]})).map(b=>({...b,z:6}))],
             W=[],L=[]; if(S.so&&S.cut){ const per=S.cut===1?6:3; for(let k=per;k<12;k+=per){ const x=cx(k-1)+24.75; W.push({p:[[x,-46,8],[x,46,8]],tone:"sun",over:1}); }
               seq(12/per,j=>L.push(lab("g"+j,cx(j*per+(per-1)/2),38,0,S.cut===1?["아래쪽 절반","위쪽 절반"][j]:GN[j],"mute",30))); }
           return {B,L,W,V:[[-320,-60,120],[320,60,0]]}; }},
        {n:"사분위수",k:"직접 해보기",h:"앞 절반과 뒤 절반의 가운데를 찾아요",
         b:`<p>앞 절반의 중앙값이 <b>Q1</b>, 뒤 절반의 중앙값이 <b>Q3</b>예요. 가운데 한 사람은 어느 쪽에도 넣지 않아요.</p>`,
         c:S=>{ const a=hv(S), s=srt(a), n=s.length, h=Math.floor(n/2), lo=s.slice(0,h), hi=s.slice(-h), q=five(a); return ctl(picks("사람 수","n",["11명","12명"],S.n)+range("셋째로 작은 사람의 키","x3",S.x3,152,156,1,S.x3+"cm","152","156"))+`<p>앞 ${h}명 ${lo.join(", ")} → ${h%2?`가운데 <b>${fx(q.q1)}</b>`:`${lo[h/2-1]}, ${lo[h/2]}의 평균 <b>${fx(q.q1)}</b>`}</p><p>뒤 ${h}명은 가운데 <b>${fx(q.q3)}</b>${n%2?`(${s[h]}cm 뺌)`:""}, 중앙값 <b>${fx(q.m)}</b></p>`; },
         r:`세는 방법이 프로그램마다 조금 달라요.`,
         scene:S=>{ const a=hv(S), s=srt(a), n=s.length, h=Math.floor(n/2), q=five(a), B=[rl(140,180,5,40),...dots(s,140,180,40,{dw:16,tone:(v,i)=>i<h?"acc":i>=n-h?"sun":"dark"})], L=[];
           [["q1",q.q1,"acc",60,"Q1"],["md",q.m,"bad",150,"중앙값"],["q3",q.q3,"sun",60,"Q3"]].forEach(([id,v,c,hh,nm])=>{ const [b,l]=flag(id,X1(v),-60,hh,c,`${nm} ${fx(v)}`); B.push(b); L.push(l); });
           return {B,L,V:[[-320,-90,150],[320,70,0]]}; }},
        {n:"상자 그림",k:"직접 해보기",h:"다섯 숫자로 그리는 상자",
         b:`<p>가장 작은 값, Q1, 중앙값, Q3, 가장 큰 값. 이 <b>다섯 숫자</b>로 <b>상자 그림</b>을 그려요. 덩이를 골라 상자 어디인지 찾아보세요.</p>`,
         c:S=>{ const q=five(HS); return ctl(picks("덩이 고르기","seg",["전체",...GN],S.seg))+`<p>${S.seg?`<b>${GN[S.seg-1]}</b>에는 ${HS[(S.seg-1)*3]}~${HS[S.seg*3-1]}cm의 3명이 있어요.`:`상자는 가운데 절반(${fx(q.q1)}~${fx(q.q3)}cm)이고, 검은 줄이 중앙값 ${fx(q.m)}이에요.`}</p><p>수염이 긴 쪽 덩이는 키가 더 넓게 퍼져 있어요.</p>`; },
         r:`상자 그림은 숫자 다섯 개로 자료의 가운데와 퍼진 정도를 한 번에 보여 줘요.`,
         scene:S=>{ const q=five(HS), g=i=>S.seg&&Math.floor(i/3)===S.seg-1, B=[rl(140,180,5,40),...dots(HS,140,180,40,{dw:16,tone:(v,i)=>g(i)?"sun":"acc"}),box5("bx",q,-70,140,180,"acc")];
           return {B,L:[lab("bl",(X1(q.q1)+X1(q.q3))/2,-70,22,`가운데 절반 ${fx(q.q1)}~${fx(q.q3)}`,"sun")],V:[[-320,-100,80],[320,70,0]]}; }},
        {n:"백분위",k:"직접 해보기",h:"나보다 낮은 사람이 몇 %일까요",legend:"서른 명의 시험 점수예요. "+EX,
         b:`<p>점수가 나보다 낮은 사람이 전체의 몇 %인지가 <b>백분위</b>예요. 백분위 90이면 상위 10%쯤이에요. 내 점수를 옮겨 보세요.</p>`,
         c:S=>{ const b=SCORES.filter(v=>v<S.ps).length, P=Math.round(b/30*100); return ctl(range("내 점수","ps",S.ps,30,100,1,S.ps+"점","30점","100점"))+`<p>나보다 낮은 사람 <b>${b}명</b> ÷ 30 = ${P}% → 백분위 <b>${P}</b></p><p>같거나 높은 사람은 ${30-b}명이라 <b>상위 약 ${100-P}%</b>예요.</p>`; },
         r:`백분위를 세는 방법은 몇 가지예요. 같은 점수가 많을수록 시험마다 조금씩 달라요.`,
         scene:S=>{ const X=sc(30,100), [f,fl]=flag("me",X(S.ps),-60,90,"violet","내 점수 "+S.ps); return {B:[rl(30,100,10,40),...dots(SCORES,30,100,40,{dw:14,tone:v=>v<S.ps?"sun":"acc"}),f],L:[fl],V:[[-320,-90,130],[320,70,0]]}; }},
        {n:"상자 둘",k:"직접 해보기",h:"두 반의 상자를 나란히 놓아요",
         b:`<p>두 반의 상자 그림을 나란히 놓으면 한눈에 견줄 수 있어요. B반 점수를 움직여 보세요.</p>`,
         c:S=>{ const a=five(CA), b=five(bv(S)), ov=Math.max(a.q1,b.q1)<Math.min(a.q3,b.q3); return ctl(range("B반 점수 모두 올리기","sh",S.sh,-15,15,1,(S.sh>0?"+":"")+S.sh+"점","−15","+15")+picks("B반이 흩어진 정도","sk",["절반","그대로","1.5배","2배"],S.sk))+`<p>A반 중앙값 <b>${fx(a.m)}</b>, B반 중앙값 <b>${fx(b.m)}</b>. 두 상자는 <b>${ov?"겹쳐요":"겹치지 않아요"}</b>.</p><p>${ov?"상자가 겹치면 차이를 단정하기 어려워요.":"상자가 떨어져 있으면 차이가 뚜렷해요."}</p>`; },
         r:`진짜 차이인지는 4장에서 계산으로 따져요.`,
         scene:S=>{ const a=five(CA), b=five(bv(S)); return {B:[rl(20,120,10,60),box5("ba",a,-100,20,120,"acc"),box5("bb",b,-10,20,120,"sun")],L:[rowLab("ra",-100,"A반"),rowLab("rb",-10,"B반")],V:[[-330,-130,40],[330,90,0]]}; }},
        {n:"울타리",k:"직접 해보기",h:"너무 튀는 값은 점으로 따로 그려요",
         b:`<p>상자 길이의 <b>1.5배</b>만큼 상자에서 더 떨어지면 너무 멀리 있는 값으로 봐요. 가장 큰 사람의 키를 올려 보세요.</p>`,
         c:S=>{ const q=five(tv(S)), iq=q.q3-q.q1; return ctl(range("가장 큰 사람의 키","tall",S.tall,172,205,1,S.tall+"cm","172","205"))+`<p>상자 길이 ${fx(iq)} × 1.5 = ${fx(iq*1.5)} → 울타리는 ${fx(q.f1)}~${fx(q.f2)}cm</p><p>${q.out.length?`${S.tall}cm는 울타리 밖이라 <b>점으로 따로</b> 그려요. 수염은 ${q.hi}cm까지예요.`:`${S.tall}cm는 울타리 안이라 수염의 끝이에요.`}</p>`; },
         r:`1.5배는 널리 쓰는 약속이에요. 튀는 값이라고 바로 버리지 말고 왜 튀는지 먼저 살펴요.`,
         scene:S=>{ const q=five(tv(S)), X=sc(130,210), a=tv(S), B=[rl(130,210,10,40),...dots(a,130,210,40,{dw:16,tone:v=>v>q.f2||v<q.f1?"bad":"acc"}),box5("bx",q,-60,130,210,"acc")], L=[];
           [["f1",q.f1,"fa"],["f2",q.f2,"fb"]].forEach(([id,v])=>{ const [b,l]=flag(id,X(v),-120,70,"bad","울타리 "+fx(v)); B.push(b); L.push(l); }); return {B,L,V:[[-320,-140,100],[320,70,0]]}; }},
        {n:"성장 곡선",k:"직접 해보기",h:"성장 곡선은 나이별 순서 줄이에요",legend:"만든 예시 숫자예요. 실제 성장 도표와 달라요.",
         b:`<p>성장 도표의 선들은 나이마다 또래 100명을 키 순서로 세웠을 때 10번째, 25번째, 50번째… 자리의 키를 이은 거예요.</p>`,
         c:S=>{ const p=gl(S.ag), bd=band(S.ag,S.kid); return ctl(picks("나이","ag",AGES.map(a=>a+"세"),S.ag)+range("아이의 키","kid",S.kid,100,180,1,S.kid+"cm","100cm","180cm"))+`<p>${AGES[S.ag]}세 또래의 가운데 키는 <b>${GM[S.ag]}cm</b>예요. ${S.kid}cm는 <b>${BAND[bd]}</b>에 있어요.</p>`; },
         r:`한 번의 숫자보다 해마다 비슷한 선을 따라 자라는지를 봐요. 선 위의 자리가 곧 좋고 나쁨은 아니에요.`,
         scene:S=>{ const X=sc(100,180), Y=i=>-170+i*96, B=[rl(100,180,10,190),...AGES.map((a,i)=>{ const p=gl(i), L=lx(100,180); return part("stats1Box","g"+i,0,Y(i),{w:640,d:30,h:20,m:i===S.ag?"acc":"steel",v:p.map(L),out:[]}); }),{...part("person","kid",X(S.kid),Y(S.ag)+36,{h:56,m:"sun"}),z:0}], L=[lab("kd",Math.max(X(S.kid),X(100)+130),Y(S.ag)+36,56,`${S.kid}cm`,"sun")];
           AGES.forEach((a,i)=>L.push(rowLab("ra"+i,Y(i),a+"세")));
           return {B,L,W:[{p:GM.map((m,i)=>[X(m),Y(i),22]),tone:"sun",over:1}],V:[[-330,-200,40],[330,215,0]]}; }}
      ]};
  })();

  /* ═════ 새 레슨: 서로 다른 잣대 맞추기 ═════ */
  const ZSCORE=(()=>{
    const r2=x=>Math.round(x*100)/100, M2=a=>r2(av(a)), S2=a=>r2(sdv(a)), zf=(x,a)=>(x-M2(a))/S2(a);
    const KO=[72,75,78,80,82,84,85,86,88,90,92,96], MA=[32,40,45,50,54,58,62,66,70,74,81,88], SK=[1,1,2,2,2,3,3,4,4,6,9,20];
    const EXM=[{n:"1차",m:60,s:10,c:"acc"},{n:"2차",m:75,s:8,c:"sun"},{n:"3차",m:50,s:15,c:"violet"}];
    const APPS=[{n:"시험 점수",u:"점",m:70,s:8,min:40,max:100,st:1,v0:78,note:"표준점수는 시험마다 방식이 달라요."},
      {n:"부품 길이",u:"mm",m:50,s:.2,min:49.2,max:50.8,st:.1,v0:50.7,note:"공장은 z가 3을 넘는 부품을 살피기도 해요."},
      {n:"하루 최고기온",u:"℃",m:28,s:2,min:20,max:36,st:1,v0:33,note:"평소보다 얼마나 더운지도 z로 말해요."},
      {n:"아이의 키",u:"cm",m:128,s:5.5,min:110,max:146,st:1,v0:138,note:"성장 도표에서도 z를 쓰기도 해요."}];
    const sk=S=>[...SK.slice(0,11),S.tl], kw=S=>[...MA.slice(0,11),S.top];
    const zz=(x,m,s)=>(x-m)/s, zs=z=>(z>0?"+":"")+fx(z,2);
    return {id:"zscore",title:"서로 다른 잣대 맞추기",sub:"국어 80점과 수학 70점은 누가 더 잘 본 걸까요? 같은 눈금으로 바꿔 견줘요.",legend:EX,key:"z 점수 표준점수 표준화 평균 표준편차 등수 정규분포 T점수",
      init:()=>({step:0,show:0,sub:0,sx:75,ma:80,mb:70,sc3:70,tl:20,top:88,app:0,ax:78}),
      changed:(S,k)=>{ if(k==="app") S.ax=APPS[S.app].v0; },
      goals:[["점수만 보면 속기 쉬워요",0],["z 점수 계산하기",1],["서로 다른 점수를 한 눈금에",2],["시험마다 달라도 견주기",3],["비뚤어진 자료의 한계",4],["등수와 z의 차이",5],["z가 쓰이는 곳",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["국어","80점",0],["수학","70점",0],["등수",S.show?`${KO.filter(v=>v>80).length+1}등 · ${MA.filter(v=>v>70).length+1}등`:"아직 몰라요",1]];
        if(s===1){ const a=S.sub?MA:KO; return [["평균",fx(M2(a))+"점",0],["표준편차",fx(S2(a),2)+"점",0],["z 점수",zs(zf(S.sx,a)),1]]; }
        if(s===2) return [["국어 z",zs(zf(S.ma,KO)),1],["수학 z",zs(zf(S.mb,MA)),1],["표준점수(국·수)",`${fx(50+10*zf(S.ma,KO),0)} · ${fx(50+10*zf(S.mb,MA),0)}`,0]];
        if(s===3) return EXM.map(e=>[e.n+" z",zs(zz(S.sc3,e.m,e.s)),1]);
        if(s===4){ const a=sk(S), m=M2(a), d=S2(a); return [["평균",fx(m,2),0],["표준편차",fx(d,2),0],["1 표준편차 안",pct(a.filter(v=>Math.abs(v-m)<=d).length/12),1]]; }
        if(s===5){ const a=kw(S); return [["1등 점수",S.top+"점",0],["1등의 등수","1등",0],["1등의 z",zs(zf(S.top,a)),1]]; }
        const t=APPS[S.app], z=zz(S.ax,t.m,t.s); return [["평균",fx(t.m,1)+t.u,0],["표준편차",fx(t.s,1)+t.u,0],["z 점수",zs(z),1]]; },
      steps:[
        {n:"점수 vs 자리",k:"직접 해보기",h:"국어 80점, 수학 70점. 누가 앞일까요?",
         b:`<p>국어는 80점, 수학은 70점이에요. 점수만 보면 국어가 앞서요. 그런데 반 친구 열두 명의 점수를 함께 놓으면 어떨까요?</p>`,
         c:S=>{ const rk=KO.filter(v=>v>80).length+1, rm=MA.filter(v=>v>70).length+1; return ctl(picks("반 점수","show",["내 점수만","반 점수까지"],S.show))+`<p>${S.show?`국어는 12명 중 <b>${rk}등</b>, 수학은 <b>${rm}등</b>이에요. 노란 점이 나보다 높은 친구예요.`:"국어가 10점 높아요. 하지만 시험마다 어려운 정도가 달라요. 반 점수까지 볼까요?"}</p>`; },
         r:`같은 점수라도 시험이 어렵고 쉬운 정도에 따라 뜻이 달라져요.`,
         scene:S=>{ const X=sc(30,100), B=[rl(30,100,10,-95,"r1"),rl(30,100,10,60,"r2"),{...part("person","pk",X(80),-141,{m:"violet"}),z:0},{...part("person","pm",X(70),14,{m:"violet"}),z:0}];
           if(S.show) B.push(...dots(KO,30,100,-95,{id:"k",dw:14,tone:v=>v>80?"sun":"acc"}),...dots(MA,30,100,60,{id:"m",dw:14,tone:v=>v>70?"sun":"acc"}));
           return {B,L:[rowLab("ra",-95,"국어"),rowLab("rb",60,"수학"),lab("pk",X(80),-141,52,S.show?`국어 80점 · ${KO.filter(v=>v>80).length+1}등`:"국어 80점","sun"),lab("pm",X(70),14,52,S.show?`수학 70점 · ${MA.filter(v=>v>70).length+1}등`:"수학 70점","sun")],V:[[-330,-190,70],[330,90,0]]}; }},
        {n:"z 점수",k:"직접 해보기",h:"평균에서 표준편차 몇 칸 떨어졌을까요",
         b:`<p>키를 ‘몇 걸음 떨어졌나’로 재듯, 점수를 <b>표준편차 몇 칸</b> 떨어졌는지로 바꿔요. 이 값이 <b>z 점수</b>예요. z = (점수 − 평균) ÷ 표준편차</p>`,
         c:S=>{ const a=S.sub?MA:KO, m=M2(a), d=S2(a), z=zf(S.sx,a); return ctl(picks("과목","sub",["국어","수학"],S.sub)+range("내 점수","sx",S.sx,30,100,1,S.sx+"점","30점","100점"))+`<p>(${S.sx} − ${fx(m)}) ÷ ${fx(d,2)} = <b>${zs(z)}</b></p><p>평균보다 표준편차 ${fx(Math.abs(z),2)}칸 ${z>=0?"위":"아래"}예요.</p>`; },
         r:`이 반은 열두 명 전체라서 표준편차를 구할 때 12로 나눴어요.`,
         scene:S=>{ const a=S.sub?MA:KO, m=M2(a), d=S2(a), X=sc(30,100), z=zf(S.sx,a), B=[rl(30,100,10,50),...dots(a,30,100,50,{dw:14}),{...part("person","me",X(S.sx),-90,{m:"violet"}),z:0}];
           seq(6,k=>{ const x0=Math.max(-320,X(m+(k-3)*d)), x1=Math.min(320,X(m+(k-2)*d)); if(x1-x0>2) B.push({id:"bd"+k,x:x0,y:-45,z:0,w:x1-x0,d:46,h:5,tone:k%2?"sun":"acc"}); });
           return {B,L:[lab("me",X(S.sx),-90,52,`z ${zs(z)}`,"sun"),lab("bn",300,-45,5,"띠 하나 = 표준편차 한 칸","mute",-20)],V:[[-330,-120,70],[330,70,0]]}; }},
        {n:"같은 눈금",k:"직접 해보기",h:"두 점수를 같은 눈금에 올려요",
         b:`<p>국어와 수학의 z 점수를 같은 눈금에 올려요. 점수를 움직여 어느 쪽이 더 높은지 견줘 봐요.</p>`,
         c:S=>{ const zk=zf(S.ma,KO), zm=zf(S.mb,MA); return ctl(range("국어 점수","ma",S.ma,65,100,1,S.ma+"점","65점","100점")+range("수학 점수","mb",S.mb,30,100,1,S.mb+"점","30점","100점"))+`<p>국어 (${S.ma}−84)÷${fx(S2(KO),2)} = <b>${zs(zk)}</b>, 수학 (${S.mb}−60)÷${fx(S2(MA),2)} = <b>${zs(zm)}</b></p><p>${Math.abs(zk-zm)<.005?"자리가 같아요.":`<b>${zk>zm?"국어":"수학"}</b>가 더 높은 자리예요.`}</p>`; },
         r:`z에 10을 곱하고 50을 더하면 평균 50, 편차 10인 표준점수(T 점수)가 돼요.`,
         scene:S=>{ const zk=zf(S.ma,KO), zm=zf(S.mb,MA), X=sc(30,100), Z=sc(-3,3), B=[rl(30,100,10,-110,"r1"),rl(-3,3,1,70,"r2")], L=[];
           [["a",S.ma,X,-160,60,"acc","국어 "+S.ma,"국어 "+zs(zk),zk],["b",S.mb,X,-195,190,"sun","수학 "+S.mb,"수학 "+zs(zm),zm]].forEach(([id,v,f,y,h,c,t1,t2,z])=>{ const [b1,l1]=flag("r"+id,f(v),y,h,c,t1), [b2,l2]=flag("z"+id,Z(Math.max(-3.2,Math.min(3.2,z))),y+180,h,c,t2); B.push(b1,b2); L.push(l1,id==="b"?{...l2,dy:-70}:l2); });
           return {B,L,V:[[-330,-230,180],[330,100,0]]}; }},
        {n:"시험마다",k:"직접 해보기",h:"평균이 달라도 같은 눈금이에요",
         b:`<p>세 시험은 평균과 편차가 달라요. 똑같은 점수를 받으면 z는 얼마씩일까요?</p>`,
         c:S=>ctl(range("세 시험 모두 같은 점수","sc3",S.sc3,40,100,1,S.sc3+"점","40점","100점"))+table(["시험","평균","편차","z"],EXM.map(e=>[e.n,e.m,e.s,`<b>${zs(zz(S.sc3,e.m,e.s))}</b>`]))+`<p>같은 점수인데 z가 달라요.</p>`,
         r:`2차는 평균이 높고 편차가 작아서 같은 점수의 자리가 가장 낮아요.`,
         scene:S=>{ const Z=sc(-3,3), B=[rl(-3,3,1,40)], L=[]; EXM.forEach((e,i)=>{ const z=zz(S.sc3,e.m,e.s), [b,l]=flag("e"+i,Z(Math.max(-3.2,Math.min(3.2,z))),-50-i*40,40+i*90,e.c,`${e.n} ${zs(z)}`); B.push(b); L.push(l); }); return {B,L,V:[[-330,-130,230],[330,70,0]]}; }},
        {n:"비뚤어진 자료",k:"직접 해보기",h:"한쪽으로 길면 z가 어긋나요",legend:"열두 개의 만든 숫자예요. 가장 큰 값 하나만 움직여요.",
         b:`<p>z와 68·95 규칙은 종 모양일 때 가장 잘 맞아요. 한쪽으로 늘어진 자료에서는요? 가장 큰 값을 움직여 보세요.</p>`,
         c:S=>{ const a=sk(S), m=M2(a), d=S2(a), k=a.filter(v=>Math.abs(v-m)<=d).length, mn=Math.min(...a); return ctl(range("가장 큰 값","tl",S.tl,10,40,1,String(S.tl),"10","40"))+`<p>1 표준편차 안(${fx(m-d,1)}~${fx(m+d,1)})에 12개 중 <b>${k}개</b>(${pct(k/12)})예요. 종 모양이라면 약 68%예요.</p><p>가장 작은 값 ${mn}의 z는 <b>${zs((mn-m)/d)}</b>뿐이에요. 한쪽으로만 멀리 나가요.</p>`; },
         r:`이런 자료는 로그를 취하거나 중앙값, 사분위수로 읽는 방법도 있어요.`,
         scene:S=>{ const a=sk(S), m=M2(a), d=S2(a), X=sc(0,40), c=v=>Math.max(-320,Math.min(320,X(v))), [f,fl]=flag("mean",X(m),-120,70,"bad","평균 "+fx(m,2)); return {B:[rl(0,40,5,50),...dots(a,0,40,50,{dw:16,tone:v=>Math.abs(v-m)<=d?"acc":"sun"}),f,{id:"s1",x:c(m-d),y:-40,z:0,w:c(m+d)-c(m-d),d:24,h:8,tone:"sun"},{id:"s2",x:c(m-2*d),y:-72,z:0,w:c(m+2*d)-c(m-2*d),d:24,h:8,tone:"acc"}],L:[fl,lab("l1",c(m+d),-28,8,"±1 표준편차","sun"),lab("l2",c(m-2*d),-60,8,"±2 표준편차","mute")],V:[[-330,-150,100],[330,70,0]]}; }},
        {n:"등수와 z",k:"직접 해보기",h:"등수는 얼마나 앞섰는지 말하지 않아요",
         b:`<p>등수는 줄 순서만 말해요. 1등의 점수를 올려도 등수는 그대로예요. z는 어떻게 달라질까요?</p>`,
         c:S=>{ const a=kw(S), z=zf(S.top,a); return ctl(range("1등의 수학 점수","top",S.top,88,100,1,S.top+"점","88점","100점"))+`<p>등수는 계속 <b>1등</b>이에요. 하지만 z는 <b>${zs(z)}</b>이고, 2등(81점)과의 점수 차는 ${S.top-81}점이에요.</p><p>${S.top===88?"점수를 올려 보세요. 등수는 안 변해요.":"등수는 앞선 정도를 알려 주지 않아요."}</p>`; },
         r:`등수는 쉽게 말할 수 있어서 좋지만, 점수 차이가 커 보이는지는 z나 점수 자체로 봐요.`,
         scene:S=>{ const a=srt(kw(S)), B=chart(a,{sp:50,w:36,d:50,unit:1.6,id:"c",tone:i=>i===11?"sun":i===10?"green":"acc"}); return {B,L:[above(B[11],"1등 z "+zs(zf(S.top,a)),{tone:"sun"}),above(B[10],"2등 z "+zs(zf(81,a)),{tone:"ok",dy:-110})],V:[[-290,0,200],[290,0,0]]}; }},
        {n:"쓰이는 곳",k:"직접 해보기",h:"z는 여러 곳에서 쓰여요",legend:"모든 숫자는 설명을 위해 만든 예시예요.",
         b:`<p>z는 다른 잣대를 한 눈금에 맞춰요. 쓰이는 곳을 골라 값을 움직여 보세요.</p>`,
         c:S=>{ const t=APPS[S.app], z=zz(S.ax,t.m,t.s), a=Math.abs(z); return ctl(picks("어디에 쓸까요?","app",["점수","부품","기온","키"],S.app)+range("측정값","ax",S.ax,t.min,t.max,t.st,fx(S.ax,1)+t.u,fx(t.min,1),fx(t.max,1)))+`<p>(${fx(S.ax,1)} − ${fx(t.m,1)}) ÷ ${fx(t.s,1)} = <b>${zs(z)}</b>. ${a>=3?"종 모양이면 1,000번에 3번쯤 나오는 아주 드문 값이에요.":a>=2?"종 모양이면 20번에 1번쯤 나오는 드문 편이에요.":"흔히 나오는 범위예요."} ${t.note}</p>`; },
         r:`쓰는 곳은 달라도 계산은 같아요.`,
         scene:S=>{ const t=APPS[S.app], z=zz(S.ax,t.m,t.s), a=Math.abs(z), Z=sc(-4,4), c=a>=3?"bad":a>=2?"sun":"acc", [f,fl]=flag("me",Z(Math.max(-3.9,Math.min(3.9,z))),-70,90,c,"z "+zs(z)); return {B:[rl(-4,4,1,40),{id:"r1",x:Z(-4),y:-10,z:0,w:Z(-2)-Z(-4),d:40,h:5,tone:"bad"},{id:"r2",x:Z(2),y:-10,z:0,w:Z(4)-Z(2),d:40,h:5,tone:"bad"},f],L:[fl,lab("n1",Z(-3),-10,5,"드문 쪽","mute"),lab("n2",Z(3),-10,5,"드문 쪽","mute")],V:[[-330,-110,120],[330,70,0]]}; }}
      ]};
  })();

  /* ═════ 새 레슨: 그래프가 속이는 법 ═════ */
  const GRAPHTRICK=(()=>{
    const QV=[50,51,52,54], SER=[60,64,70,76,72,66,58,52,50,49,51,55], KIND=["높이","넓이","부피"], PW=[1,2,3];
    const QS=[{n:"축",q:"막대가 90부터 시작해요",a:0,why:"막대는 0에서 시작해야 길이로 견줄 수 있어요."},{n:"색",q:"두 막대의 색이 서로 달라요",a:1,why:"색은 제품을 구분하려는 것이라 괜찮아요."},{n:"제목",q:"‘B가 두 배!’인데 숫자는 95, 100",a:0,why:"100은 95의 약 1.05배예요. 두 배가 아니에요."}];
    const sgn=x=>(x>0?"+":x<0?"−":"")+fx(Math.abs(x),1), ch=(a,b)=>(b/a-1)*100;
    const growth=S=>{ const r=[20,15,10,5,S.r5], L=[100]; r.forEach(x=>L.push(L.at(-1)*(1+x/100))); return {r,L}; };
    const fixed=S=>({base:S.nf>=1?0:90, ttl:S.nf>=3?"가게 한 곳당으로는 A가 더 팔렸어요":S.nf>=2?"B가 5% 더 팔렸어요 (가게 수는 달라요)":"B가 두 배!", v:S.nf>=3?[19,12.5]:[95,100]});
    const barPair=(f,id)=>{ const [a,b]=f.v, mx=Math.max(a,b), h=v=>Math.max(6,(v-f.base)/(mx-f.base)*120); return {a:part("bar",id+"a",-90,0,{w:70,d:60,h:h(a),m:"acc",grow:1}),b:part("bar",id+"b",90,0,{w:70,d:60,h:h(b),m:"sun",grow:1}),ha:h(a),hb:h(b)}; };
    return {id:"graphtrick",title:"그래프가 속이는 법",sub:"숫자는 그대로인데 그림이 달라 보이는 까닭과, 정직하게 읽는 방법을 익혀요.",legend:EX,key:"그래프 왜곡 축 자르기 면적 기간 선택 비율 분모 증가율 체크리스트",
      init:()=>({step:0,base:40,k:2,mode:0,win:3,pb:100,r5:5,last:-1,q0:-1,q1:-1,q2:-1,nf:0}),
      changed:(S,k)=>{ if(/^q\d$/.test(k)) S.last=+k[1]; },
      goals:[["축을 잘라 낸 그래프",0],["그림의 크기로 속이기",1],["기간을 골라 이야기 바꾸기",2],["나누는 기준 살피기",3],["증가율과 값의 차이",4],["그래프 읽는 체크리스트",5],["정직하게 고쳐 그리기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["축이 시작하는 값",S.base+"명",0],["그림 속 4분기÷1분기",fx((54-S.base)/(50-S.base),2)+"배",1],["실제",fx(54/50,2)+"배",0]];
        if(s===1) return [["실제로 늘어난 정도",fx(S.k,1)+"배",0],["그림이 커진 정도",fx(S.k**PW[S.mode],1)+"배",1],["커진 것",KIND[S.mode],0]];
        if(s===2){ const v=SER.slice(-S.win); return [["보여 주는 기간",S.win+"개월",0],["그 사이 변화",sgn(ch(v[0],v.at(-1)))+"%",1],["12개월 전체",sgn(ch(SER[0],SER[11]))+"%",0]]; }
        if(s===3){ const r=30/(S.pb/10); return [["A시",`10만 명당 12건`,0],["B시",`10만 명당 ${fx(r,1)}건`,1]]; }
        if(s===4){ const g=growth(S); return [["다섯째 해 값",fx(g.L[5],1),0],["마지막 증가율",(S.r5>0?"+":"")+S.r5+"%",1],["5년 동안",sgn(ch(100,g.L[5]))+"%",0]]; }
        if(s===5) return [["찾아낸 것",`${[0,1,2].filter(i=>S["q"+i]>=0&&S["q"+i]===QS[i].a).length} / 3`,1],["막대 길이의 비","2배",0],["숫자의 비","1.05배",0]];
        const f=fixed(S), {ha,hb}=barPair(f,"h"); return [["고친 곳",S.nf+" / 3",0],["그림의 B÷A",fx(hb/ha,2)+"배",1],["숫자의 B÷A",S.nf>=3?"0.66배":"1.05배",0]]; },
      steps:[
        {n:"축 자르기",k:"직접 해보기",h:"축을 자르면 작은 차이가 커 보여요",
         b:`<p>축을 어디서 자르느냐에 따라 같은 숫자가 달라 보여요. 동아리 가입자 수를 두 축으로 그렸어요.</p>`,
         c:S=>ctl(range("축이 시작하는 값","base",S.base,0,49,1,S.base+"명","0","49"))+table(["","1분기","2분기","3분기","4분기"],[["가입자",...QV]])+`<p>축이 ${S.base}에서 시작하면 길이의 비는 (54−${S.base}) ÷ (50−${S.base}) = <b>${fx((54-S.base)/(50-S.base),2)}배</b>예요. 실제는 1.08배예요.</p>`,
         r:`막대는 0에서 시작해야 해요. 선그래프는 자르기도 하는데, 그땐 축을 밝혀요.`,
         scene:S=>{ const X=i=>-165+i*110, H=v=>(v-S.base)/(54-S.base)*120, B=[], L=[];
           QV.forEach((v,i)=>{ B.push(part("bar","a"+i,X(i),-90,{w:50,d:50,h:Math.max(4,v/54*120),m:"acc",grow:1}),part("bar","b"+i,X(i),70,{w:50,d:50,h:Math.max(4,H(v)),m:"sun",grow:1})); });
           L.push(above(B[6],`1분기의 ${fx(54/50,2)}배`,{tone:"mute"}),above(B[7],`1분기의 ${fx((54-S.base)/(50-S.base),2)}배`,{tone:"bad"}),rowLab("ra",-90,"0부터"),rowLab("rb",70,"잘라 낸 그림"));
           return {B,L,V:[[-330,-130,140],[330,110,0]]}; }},
        {n:"그림 크기",k:"직접 해보기",h:"그림을 크게 키우면 눈이 속아요",
         b:`<p>몇 배가 됐다면 <b>길이 하나</b>만 그 배로 늘려야 해요. 가로와 깊이까지 키우면 훨씬 많이 늘어 보여요.</p>`,
         c:S=>ctl(picks("올해의 그림","mode",["높이만","높이·가로","가로·세로·높이"],S.mode)+range("실제로 늘어난 정도","k",S.k,1,3,.5,fx(S.k,1)+"배","1배","3배"))+`<p>실제는 ${fx(S.k,1)}배인데 ${KIND[S.mode]}는 <b>${fx(S.k**PW[S.mode],1)}배</b>로 커져요. ${S.mode?"눈은 넓이와 부피에 끌려요.":"실제 비와 같아서 정직해요."}</p>`,
         r:`아이콘을 쓸 때도 크기를 정하는 길이는 하나예요.`,
         scene:S=>{ const k=S.k, a=50, w=S.mode?a*k:a, d=S.mode===2?a*k:a, h=a*k; return {B:[{id:"old",x:-160,y:-a/2,z:0,w:a,d:a,h:a,tone:"acc"},{id:"new",x:20,y:-d/2,z:0,w,d,h,tone:"sun"}],L:[lab("l1",-135,0,a,"작년 1","mute"),lab("l2",20+w/2,0,h,`올해 ${fx(k,1)}배`,"sun")],V:[[-170,0,160],[200,60,0]]}; }},
        {n:"기간 고르기",k:"직접 해보기",h:"기간에 따라 이야기가 바뀌어요",
         b:`<p>같은 자료도 <b>어느 기간만 보여 주느냐</b>에 따라 늘었다 줄었다 해요. 보여 주는 기간을 바꿔 보세요.</p>`,
         c:S=>{ const v=SER.slice(-S.win), c=ch(v[0],v.at(-1)); return ctl(range("보여 주는 기간","win",S.win,3,12,1,S.win+"개월","최근 3개월","12개월"))+`<p><b>최근 ${S.win}개월</b>만 보면 ${v[0]}에서 ${v.at(-1)}로 <b>${sgn(c)}%</b> ${c>0?"늘었어요":"줄었어요"}.</p><p>12개월 전체로는 60에서 55로 ${sgn(ch(60,55))}%예요.</p>`; },
         r:`기간을 어디서 자르느냐가 이야기를 만들 수 있어요. 시작점을 왜 골랐는지 밝혀야 해요.`,
         scene:S=>{ const v=SER.slice(-S.win), c=ch(v[0],v.at(-1)), B=chart(SER,{sp:50,w:36,d:50,unit:2,id:"s",tone:i=>i>=12-S.win?(i===12-S.win||i===11?"sun":"acc"):"off"}); return {B,L:[above(B[12-S.win],"시작 "+v[0],{tone:"sun"}),above(B[11],"끝 "+v.at(-1),{tone:"sun"}),lab("hd",0,0,0,`최근 ${S.win}개월 ${sgn(c)}%`,c>0?"ok":"bad",70)],V:[[-290,0,210],[290,0,0]]}; }},
        {n:"같은 기준",k:"직접 해보기",h:"무엇으로 나눈 값인지 살펴요",
         b:`<p>건수만 보면 사람이 많은 도시가 불리해요. 그래서 <b>10만 명당</b>처럼 같은 기준으로 나눠 견줘요.</p>`,
         c:S=>{ const r=30/(S.pb/10); return ctl(range("B시의 인구","pb",S.pb,20,200,10,S.pb+"만 명","20만","200만"))+`<p>A시는 12건(인구 10만 명), B시는 30건이에요. B시는 10만 명당 30 ÷ ${fx(S.pb/10,1)} = <b>${fx(r,1)}건</b>이에요.</p><p>${r<12?"사람 수로 나누면 B시가 더 적어요.":r>12?"사람 수로 나눠도 B시가 더 많아요.":"사람 수로 나누면 둘이 같아요."}</p>`; },
         r:`‘많다’를 말할 땐 무엇으로 나눈 값인지 확인해요. %와 %p도 자주 헷갈려요.`,
         scene:S=>{ const r=30/(S.pb/10), ps=(id,x,y,h,m)=>part("bar",id,x,y,{w:60,d:60,h:Math.max(4,h),m,grow:1}), A=ps("ca",-90,-90,36,"acc"), Bc=ps("cb",90,-90,90,"sun"), A2=ps("ra",-90,70,12*5,"acc"), B2=ps("rb",90,70,r*5,"sun");
           return {B:[A,Bc,A2,B2],L:[above(A,"12건",{tone:"mute"}),above(Bc,"30건",{tone:"mute"}),above(A2,"10만 명당 12건",{tone:"sun"}),above(B2,`10만 명당 ${fx(r,1)}건`,{tone:"sun"}),under(A2,"A시"),under(B2,"B시"),rowLab("l1",-90,"건수"),rowLab("l2",70,"10만 명당")],V:[[-330,-130,110],[330,130,0]]}; }},
        {n:"증가율",k:"직접 해보기",h:"증가율이 줄어도 값은 늘어요",
         b:`<p>증가율은 ‘얼마나 빨리 늘어나나’이고, 값은 ‘얼마나 쌓였나’예요. 둘을 같은 말로 읽으면 헷갈려요.</p>`,
         c:S=>{ const g=growth(S); return ctl(range("다섯째 해의 증가율","r5",S.r5,-10,10,1,(S.r5>0?"+":"")+S.r5+"%","−10%","+10%"))+`<p>다섯째 해의 값은 <b>${fx(g.L[5],1)}</b>이에요. 처음 100보다 ${sgn(ch(100,g.L[5]))}%예요.</p><p>${S.r5>0?"증가율이 줄어도 값은 계속 늘어요. 줄어드는 건 늘어나는 속도예요.":S.r5===0?"증가율이 0%면 값이 멈춰요.":"증가율이 마이너스가 되어야 값이 줄어들어요."}</p>`; },
         r:`‘증가율이 줄었다’와 ‘줄어들었다’는 달라요. 속도가 느려진 것과 뒤로 간 것을 구별해요.`,
         scene:S=>{ const g=growth(S), X=i=>-200+i*80, B=[], L=[]; g.L.forEach((v,i)=>B.push(part("bar","l"+i,X(i),-80,{w:46,d:50,h:v*.9,m:"acc",grow:1}))); g.r.forEach((r,i)=>B.push(part("bar","r"+i,X(i+1),80,{w:46,d:50,h:Math.max(4,Math.abs(r)*4),m:r<0?"bad":"sun",grow:1})));
           L.push(above(B[5],"값 "+fx(g.L[5],1),{tone:"mute"}),above(B[10],`증가율 ${S.r5>0?"+":""}${S.r5}%`,{tone:S.r5<0?"bad":"sun"}),rowLab("l1",-80,"값"),rowLab("l2",80,"증가율")); return {B,L,V:[[-330,-120,150],[200,120,0]]}; }},
        {n:"체크리스트",k:"직접 해보기",h:"그래프를 읽을 때 물어볼 것들",legend:"신제품 A, B의 판매량이에요. A는 가게 5곳, B는 가게 8곳에서 팔았어요. "+EX,
         b:`<p>신제품 A와 B의 판매 그래프예요. 세 곳에 문제가 있는지 하나씩 판단해 보세요.</p>`,
         c:S=>{ const q=QS[Math.max(0,S.last)], a=S["q"+Math.max(0,S.last)]; return ctl(QS.map((x,i)=>picks(x.q,"q"+i,["문제예요","괜찮아요"],S["q"+i])).join(""))+`<p>${S.last<0||a<0?"세 가지를 하나씩 골라 보세요.":a===q.a?`<b>맞아요.</b> ${q.why}`:`<b>다시 생각해 봐요.</b> ${q.why}`}</p>`; },
         r:`축, 단위, 기간, 기준(분모), 제목과 숫자가 맞는지. 이 다섯 가지만 물어도 많이 걸러져요.`,
         scene:S=>{ const f={base:90,v:[95,100]}, p=barPair(f,"c"), ans=i=>S["q"+i]>=0, L=[above(p.b,"100",{tone:"mute"}),above(p.a,"95",{tone:"mute"}),ans(2)?lab("ttl",0,0,180,"실제 비 1.05배",S["q2"]===QS[2].a?"ok":"bad"):lab("ttl",0,0,180,"B가 두 배!","bad")];
           if(ans(0)) L.push(under(p.a,"축 시작 90",{tone:S["q0"]===QS[0].a?"ok":"bad"})); if(ans(1)) L.push(under(p.b,"색 다름",{tone:S["q1"]===QS[1].a?"ok":"bad"}));
           return {B:[p.a,p.b],L,V:[[-170,-60,200],[170,70,0]]}; }},
        {n:"고쳐 그리기",k:"직접 해보기",h:"정직한 그래프로 고쳐요",
         b:`<p>찾은 문제를 하나씩 고쳐 봐요. 고칠수록 그림이 숫자에 가까워져요. 몇 가지를 고칠지 정해 보세요.</p>`,
         c:S=>{ const f=fixed(S), {ha,hb}=barPair(f,"h"); return ctl(range("고친 곳","nf",S.nf,0,3,1,S.nf+"가지","그대로","모두"))+`<p>${["고치기 전이에요. 그림에서 B는 A의 두 배로 보여요.","축을 0부터 시작했어요. 막대 길이가 숫자와 맞아요.","제목도 숫자에 맞게 고쳤어요.","가게 수가 다른 것까지 맞춰 한 곳당 판매량으로 견줬어요."][S.nf]}</p><p>그림의 B÷A는 ${fx(hb/ha,2)}배, 숫자의 B÷A는 ${S.nf>=3?"0.66":"1.05"}배예요.</p>`; },
         r:`그래프를 만드는 사람은 모두 선택을 해요. 그 선택을 밝히고 숫자와 맞게 그리면 정직한 그래프예요.`,
         scene:S=>{ const f=fixed(S), p=barPair(f,"f"), [a,b]=f.v; return {B:[p.a,p.b],L:[above(p.a,fx(a,1)+(S.nf>=3?" /가게":""),{tone:"mute"}),above(p.b,fx(b,1)+(S.nf>=3?" /가게":""),{tone:"mute"}),lab("ttl",0,0,Math.max(p.ha,p.hb)+150,f.ttl,S.nf>=2?"ok":"bad"),under(p.a,"축 시작 "+f.base)],V:[[-170,-60,190],[170,70,0]]}; }}
      ]};
  })();

  return [HIST,QUARTILE,ZSCORE,GRAPHTRICK];
})();
