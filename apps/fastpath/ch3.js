"use strict";
/* 3장 "여러 코어와 건너뛰기" 레슨 모음. 새 부품 3개: fastpath3Nic(NIC 카드), fastpath3Gate(차단기), fastpath3Ram(메모리 칸) */
// NIC 카드: q개의 받는 큐가 윗면에 줄로 보여요. lv[i](0~1)는 큐가 찬 정도.
ART.fastpath3Nic=(w,d,h,o)=>{ const n=o.q||4, lv=o.lv||[], st=o.st||"ok"; let s=cube(0,0,0,w,d,10,MAT.green);
  for(let k=0;k<Math.floor((w-14)/10);k++) s+=onF(10+k*10,0,6,6,d,"#d9b34a");
  s+=cube(w*.1,d*.3,10,w*.3,d*.4,8,MAT.navy)+onT(w*.14,d*.36,w*.22,d*.28,18,"rgba(255,255,255,.22)");
  const lx=w*.46, lw=w*.2, g=d*.8/n;
  for(let i=0;i<n;i++){ const y=d*.1+i*g+g*.14, t=g*.72, f=Math.max(0,Math.min(1,lv[i]??.15)); s+=onT(lx,y,lw,t,10,"#16203a")+onT(lx,y,Math.max(1,lw*f),t,10.3,f>.99?"var(--bad)":f>.6?"var(--sun)":"var(--acc)"); }
  s+=cube(w-30,d*.28,10,26,d*.44,16,MAT.steel)+onR(d*.34,13,d*.32,9,w-4,"#16203a")+cube(w-4,d*.06,0,4,d*.88,26,MAT.steel);
  return s+onT(w*.05,d*.06,8,8,10.4,st==="off"?"#6b7280":LED[st],st==="off"?NOL:'class="n led l0"'); };
SIZE.fastpath3Nic=[140,110,28];
// 차단기: open이면 막대가 올라가 길이 열리고, 아니면 가로로 막아요.
ART.fastpath3Gate=(w,d,h,o)=>{ const pw=w*.14, on=!!o.open, aw=w-2*pw; let s=cube(0,0,0,pw,d,h*.6,MAT.navy)+cube(w-pw,0,0,pw,d,h*.6,MAT.navy);
  if(on) s+=cube(pw*.2,d*.35,h*.6,pw*.6,d*.3,h*.4,MAT.green);
  else { s+=cube(pw,d*.32,h*.45,aw,d*.36,10,MAT.bad); for(let i=0;i<4;i++) s+=onF(pw+aw*(.06+i*.25),h*.45,aw*.12,10,d*.68,"#fff"); }
  return s+disc(w-pw/2,d/2,h*.6+1,6,on?LED.ok:LED.bad); };
SIZE.fastpath3Gate=[130,56,78];
// 메모리 칸: n칸, fill[i] 0 비어 있음 · 1 노랑 · 2 파랑 · 3 빨강 · 4 초록 · 5 보라
ART.fastpath3Ram=(w,d,h,o)=>{ const n=o.n||6, f=o.fill||[], ms=[MAT.navy,MAT.sun,MAT.acc,MAT.bad,MAT.green,MAT.violet], cw=(w-16)/n; let s=cube(0,0,0,w,d,8,MAT.teal);
  for(let i=0;i<n;i++) s+=cube(8+i*cw+1.5,d*.18,8,Math.max(4,cw-3),d*.64,h-8,ms[f[i]||0]);
  for(let k=0;k<14;k++) s+=onF(6+k*(w-12)/14,0,(w-12)/14*.6,5,d,"#d9b34a");
  return s; };
SIZE.fastpath3Ram=[150,56,34];

const RSSQ=(()=>{
  const CAP=3, TOT=12, QS=[1,2,4], CC=[1,4,8,16,32,64], NEED=Math.ceil(148.8/CAP), FN=[4,8,16,64,256,1024];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  const FL=[["영상 시청","10.0.0.7:50021>8.8.4.4:443"],["파일 받기","10.0.0.9:50077>9.9.1.2:443"],["메일 확인","10.0.0.7:50102>7.7.3.1:993"],["화상 통화","10.0.0.4:50340>5.5.8.8:3478"]];
  // 흐름 n개를 해시로 큐 8개에 나눴을 때 큐마다 받는 양(백만 개/초)
  const spread=memo(n=>{ const r=rng(21), c=Array(8).fill(0); for(let i=0;i<n;i++) c[hash(`${r()*256|0}.${r()*256|0}:${1024+r()*60000|0}`)%8]++; return c.map(k=>k*TOT/n); });
  const tone=x=>x>CAP+1e-9?"bad":x>CAP-1e-9?"sun":"acc";
  const nic=(q,lv,o={})=>part("fastpath3Nic","nic",-250,0,{q,lv,...o});
  const core=(i,n,o={})=>part("chip","c"+i,130,(i-(n-1)/2)*130,{w:72,d:72,text:String(i),fs:30,...o});
  const wire=(a,b,t="sun",n=2,o={})=>({...link(a,b,o),flow:go2(1.6,t,n)});
  return {id:"rss",title:"여러 코어에 나누기(RSS)",sub:"받는 큐를 여러 개로 나누면 코어마다 한 줄씩 맡을 수 있어요.",legend:EX,key:"RSS 수신 큐 코어 해시 인터럽트 분산 쏠림 나머지",
    init:()=>({step:0,r:12,q:1,pair:2,cc:1,f:0,hq:1,iq:1,fn:1}), enter:S=>{}, acts:{},
    goals:[["코어 하나의 한계",0],["큐를 나누고 짝짓기",2],["코어 수와 속도",3],["해시로 큐 정하기",4],["알림도 나뉘어요",5],["쏠리는 모습",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["들어오는 양",`초당 ${mp(S.r)}개`,0],["코어가 처리",`초당 ${mp(Math.min(S.r,CAP))}개`,1],["버려지는 양",S.r>CAP?`초당 ${mp(S.r-CAP)}개`:"없음",S.r>CAP?1:0]];
      if(s===1){ const per=TOT/QS[S.q]; return [["큐(코어) 수",QS[S.q]+"개",0],["코어 하나 몫",`초당 ${mp(per)}개`,1]]; }
      if(s===2){ const ld=[0,0,0,0]; [0,1,S.pair,3].forEach(k=>ld[k]+=CAP); return [["가장 바쁜 코어",`초당 ${mp(Math.max(...ld))}개`,1],["노는 코어",ld.filter(x=>!x).length+"개",0]]; }
      if(s===3){ const n=CC[S.cc]; return [["코어 수",n+"개",0],["합친 처리량",`초당 ${mp(n*CAP)}개`,1],["필요한 코어",NEED+"개",0]]; }
      if(s===4){ const h=hash(FL[S.f][1]), q=[2,4,8][S.hq]; return [["해시 값",num(h),0],["큐 번호",String(h%q),1]]; }
      if(s===5){ const q=QS[S.iq]; return [["코어 하나가 받는 알림",`초당 ${mp(TOT/q)}번`,1]]; }
      const v=spread(FN[S.fn]), mx=Math.max(...v); return [["흐름",FN[S.fn]+"개",0],["가장 바쁜 코어",`초당 ${mp(mx)}개`,1],["평균의",(mx/(TOT/8)).toFixed(1)+"배",0]]; },
    steps:[
      {n:"한 줄 한계",k:"직접 해보기",h:"코어 하나가 받는 양",
       b:`<p>NIC가 받은 패킷은 큐에 쌓이고, 코어가 하나씩 꺼내 처리해요. 큐가 하나면 <b>코어 하나</b>가 전부 맡아요.</p><p>예를 들어 코어 하나는 초당 300만 개까지 해요.</p>`,
       c:S=>ctl(range("들어오는 패킷","r",S.r,1,24,1,`초당 ${mp(S.r)}개`,"100만","2,400만"))+`<p>${S.r<=CAP?"코어 하나가 <b>모두 처리</b>해요.":`한계는 초당 300만 개예요. <b>초당 ${mp(S.r-CAP)}개</b>는 큐가 가득 차서 버려져요.`}</p>`,
       r:`커널 길은 패킷당 수백~수천 사이클이 들 수 있어서, 코어 하나로는 회선을 못 따라가는 일이 흔해요.`,
       scene:S=>{ const r=S.r, n=nic(1,[Math.min(1,r/CAP)],{st:r>CAP?"bad":"ok"}), c=core(0,1,{m:tone(r)}), B=[n,c], L=[above(n,"NIC 큐 1개"),above(c,`코어 0 · ${mp(Math.min(r,CAP))}`,{tone:r>CAP?"bad":""})], W=[wire(n,c,r>CAP?"bad":"sun",r>CAP?3:2)];
         if(r>CAP){ const x=part("pack","lost",-250,150,{m:"bad",text:"×",fs:20}); B.push(x); L.push(under(x,`버려요 ${mp(r-CAP)}`,{tone:"bad"})); W.push({...link(n,x),tone:"cut"}); }
         return {B,L,W,V:[[-250,170,0],[130,-60,60]]}; }},
      {n:"큐 나누기",k:"직접 해보기",h:"큐를 나누면 코어가 나눠 맡아요",
       b:`<p>NIC 안의 받는 큐를 여러 개로 나누고, 큐마다 코어를 하나씩 붙여요. 이 방법이 <b>RSS</b>예요.</p><p>들어오는 양은 초당 1,200만 개로 둘게요.</p>`,
       c:S=>{ const q=QS[S.q], per=TOT/q; return ctl(picks("큐(코어) 수","q",QS.map(v=>v+"개"),S.q))+`<p>코어 하나 몫은 <b>초당 ${mp(per)}개</b>예요. ${per>CAP?"아직 코어 하나의 한계를 넘어요.":per===CAP?"한계에 딱 맞아요. 여유는 없어요.":"한계 안이라 여유가 생겨요."}</p>`; },
       r:`큐 수의 최대치와 설정 방법은 NIC와 드라이버마다 달라요. 보통 설정으로 큐 수를 정해요.`,
       scene:S=>{ const q=QS[S.q], per=TOT/q, n=nic(q,Array(q).fill(Math.min(1,per/CAP)),{st:per>CAP?"bad":"ok"}), cs=seq(q,i=>core(i,q,{m:tone(per)}));
         return {B:[n,...cs],L:[under(n,`큐 ${q}개`),...cs.map((c,i)=>above(c,`코어 ${i} · ${mp(per)}`,{tone:per>CAP?"bad":""}))],W:cs.map(c=>wire(n,c,per>CAP?"bad":"sun",2)),V:[[-250,-60,0],[130,(q-1)*65+50,60]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"큐 하나에 코어 하나씩",
       b:`<p>큐 2를 어느 코어에 붙일까요? 큐 0, 1, 3은 번호가 같은 코어가 이미 맡고 있어요. 큐마다 몫은 초당 300만 개예요.</p>`,
       c:S=>{ const p=S.pair; return ctl(picks("큐 2를 맡을 코어","pair",["코어 0","코어 1","코어 2","코어 3"],p))+`<p>${p===2?"큐마다 코어가 하나씩이라 <b>모두 딱 맞아요.</b>":`코어 ${p}가 큐 두 개(<b>초당 600만 개</b>)를 맡아 넘쳐요. 코어 2는 놀아요.`}</p>`; },
       r:`한 큐를 코어 둘이 같이 읽으면 서로 기다려야 해서, 보통은 큐 하나에 코어 하나로 짝지어요.`,
       scene:S=>{ const tg=[0,1,S.pair,3], ld=[0,0,0,0]; tg.forEach(k=>ld[k]+=CAP); const n=nic(4,[.9,.9,.9,.9]), cs=seq(4,i=>core(i,4,{m:ld[i]?tone(ld[i]):"off"}));
         return {B:[n,...cs],L:[under(n,"큐 0~3"),...cs.map((c,i)=>above(c,ld[i]?`코어 ${i} · ${mp(ld[i])}`:`코어 ${i} · 놀아요`,{tone:ld[i]>CAP?"bad":ld[i]?"":"mute"}))],W:tg.map((k,i)=>({...link(n,cs[k],{at:-130+i*20}),tone:i===2?"sun":"road",flow:go2(1.6,i===2?"sun":"acc",1)})),V:[[-250,-60,0],[130,260,50]]}; }},
      {n:"코어 수",k:"직접 해보기",h:"코어를 늘려 속도를 따라가요",
       b:`<p>고르게 나뉜다면 처리량은 코어 수에 비례해요. 100G에서 64바이트 패킷은 초당 1억 4,880만 개가 와요.</p>`,
       c:S=>{ const n=CC[S.cc], cap=n*CAP; return ctl(picks("코어(큐) 수","cc",CC.map(v=>v+"개"),S.cc))+`<p>${n}개 × 300만 = <b>초당 ${mp(cap)}개</b>예요. ${cap>=148.8?"이 정도면 최악의 경우도 따라가요.":`<b>${NEED}개</b>는 있어야 따라가요.`}</p>`; },
       r:`고르게 나뉜다고 본 계산이에요. 실제로는 쏠림이 있어서 더 필요해요. 코어당 처리량도 일에 따라 달라요.`,
       scene:S=>{ const n=CC[S.cc], cap=n*CAP, ok=cap>=148.8, a=nic(Math.min(n,8),Array(Math.min(n,8)).fill(.5)), need=part("bar","need",20,0,{w:70,d:64,h:148.8*1.1,m:"sun",grow:1}), got=part("bar","got",170,0,{w:70,d:64,h:Math.max(4,cap*1.1),m:ok?"green":"acc",grow:1});
         return {B:[a,need,got],L:[under(a,`큐 ${n}개`),above(need,`필요 ${mp(148.8)}`,{tone:"sun"}),under(got,`${n}개 · ${mp(cap)}`,{tone:ok?"ok":""})],V:[[20,0,230]]}; }},
      {n:"해시로 정해요",k:"직접 해보기",h:"큐 번호는 해시의 나머지예요",
       b:`<p>NIC는 패킷 머리의 값들로 <b>해시</b>(뒤섞은 숫자)를 만들어요. 그 값을 큐 수로 나눈 <b>나머지</b>가 큐 번호예요.</p>`,
       c:S=>{ const h=hash(FL[S.f][1]), q=[2,4,8][S.hq]; return ctl(picks("패킷의 흐름","f",FL.map(f=>f[0]),S.f)+picks("큐 수","hq",["2개","4개","8개"],S.hq))+`<p>해시 ${num(h)} ÷ ${q}의 나머지는 ${h%q}이라서 <b>큐 ${h%q}</b>로 가요. 같은 값이면 해시도 같아요.</p>`; },
       r:`실제 NIC는 토플리츠(Toeplitz)라는 해시를 많이 써요. 여기서는 쉬운 해시로 보여 줘요.`,
       scene:S=>{ const f=FL[S.f], h=hash(f[1]), q=[2,4,8][S.hq], k=h%q, pk=part("pack","pk",-330,0,{w:56,d:44,h:30,m:"card",text:"패킷",fs:13}), hc=part("chip","hs",-190,0,{w:72,d:72,text:"해시",fs:22,m:"violet"}), n=part("fastpath3Nic","nic",40,0,{q,lv:seq(q,i=>i===k?1:.12),st:"ok"});
         return {B:[pk,hc,n],L:[above(pk,f[0]),under(hc,`해시 ${num(h)}`),above(n,`나머지 ${k} → 큐 ${k}`,{tone:"sun"})],W:[wire(pk,hc,"sun",2),wire(hc,n,"sun",2)]}; }},
      {n:"알림도 나눠요",k:"개념",h:"인터럽트도 코어마다 나뉘어요",
       b:`<p>패킷이 오면 NIC는 코어에 알림(<b>인터럽트</b>)을 보내요. 큐마다 알림 줄이 따로 있어서, 알림도 그 큐의 코어로 나뉘어 가요.</p>`,
       c:S=>{ const q=QS[S.iq]; return ctl(picks("큐 수","iq",QS.map(v=>v+"개"),S.iq))+`<p>패킷마다 알림을 보낸다면 코어 하나가 초당 <b>${mp(TOT/q)}번</b> 받아요. 큐가 늘수록 몫이 줄어요.</p>`; },
       r:`알림을 묶어 보내는 방법(2장)과 함께 쓰는 경우가 많아요. 어느 코어가 받을지는 설정으로 정해요.`,
       scene:S=>{ const q=QS[S.iq], n=nic(q,Array(q).fill(.4)), cs=seq(q,i=>core(i,q,{text:"",icon:"bell",m:q===1?"bad":"acc"}));
         return {B:[n,...cs],L:[under(n,"알림 줄 "+q+"개"),...cs.map((c,i)=>above(c,`초당 ${mp(TOT/q)}번`,{tone:q===1?"bad":""}))],W:cs.map(c=>wire(n,c,"sun",3)),V:[[-250,-60,0],[130,(q-1)*65+50,60]]}; }},
      {n:"쏠림",k:"직접 해보기",h:"고르지 않으면 한 코어만 바빠요",legend:SIM,
       b:`<p>흐름을 해시로 큐 8개에 나눠 봤어요. 흐름이 적으면 우연히 한 큐에 몰려요. 전체 양은 초당 1,200만 개예요.</p>`,
       c:S=>{ const v=spread(FN[S.fn]), mx=Math.max(...v); return ctl(range("흐름 수","fn",S.fn,0,5,1,FN[S.fn]+"개","4개","1,024개"))+`<p>가장 바쁜 코어는 평균의 <b>${(mx/(TOT/8)).toFixed(1)}배</b>, 초당 ${mp(mx)}개예요. ${mx>CAP+1e-9?"한계를 넘어 버려져요.":"한계 안에 들어와요."}</p>`; },
       r:`흐름이 많을수록 고르게 나뉘어요. 하지만 흐름 하나가 아주 크면 다음 레슨처럼 쏠려요.`,
       scene:S=>{ const v=spread(FN[S.fn]), mx=Math.max(...v), im=v.indexOf(mx), B=chart(v,{sp:70,w:50,d:56,unit:22,id:"q",lag:20,tone:i=>tone(v[i])});
         return {B,L:[above(B[im],`코어 ${im} · ${mp(mx)}`,{tone:mx>CAP+1e-9?"bad":"sun"}),{id:"cap",x:-340,y:50,z:CAP*22,dy:0,text:"한계 300만",tone:"bad"}],W:[{p:[[-300,40,CAP*22],[300,40,CAP*22]],tone:"bad"}],V:[[0,0,230]]}; }}
    ]};
})();

const FLOWHASH=(()=>{
  const CAP=3, TOT=12, NF=[2,4,8,16,32,64], DPORT=[80,443,53], QC=[2,1,4,5], MC=["acc","sun","green","violet"];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  // 쉬운 작은 해시: 네 값의 끝 1바이트를 XOR로 섞고, 3칸 밀어서 한 번 더 섞은 뒤 4로 나눈 나머지
  const toy=sp=>{ const c=(80+sp)&255, x=10^20^c^187, y=(x^(x<<3))&255; return {c,x,y,q:y%4}; };
  const FL=[["영상 시청","10.0.0.7:50021>8.8.4.4:443"],["파일 받기","10.0.0.9:50077>9.9.1.2:443"],["메일 확인","10.0.0.7:50102>7.7.3.1:993"],["화상 통화","10.0.0.4:50340>5.5.8.8:3478"]];
  const order=way=>{ const o=[]; for(let i=1;i<=6;i++) o.push({i,t:i+(way?1:(i-1)%2?3:1)}); return o.sort((a,b)=>a.t-b.t||a.i-b.i).map(x=>x.i); };
  const spread=memo(n=>{ const c=[0,0,0,0]; for(let i=0;i<n;i++) c[toy(i).q]++; return c; });
  const tone=x=>x>CAP+1e-9?"bad":x>CAP-1e-9?"sun":"acc";
  const nic=(q,lv,x=-250,o={})=>part("fastpath3Nic","nic",x,0,{q,lv,...o});
  const core=(i,n,o={})=>part("chip","c"+i,190,(i-(n-1)/2)*130,{w:72,d:72,text:String(i),fs:30,...o});
  const wire=(a,b,t="sun",n=2,o={})=>({...link(a,b,o),flow:go2(1.6,t,n)});
  const loads6=S=>{ const t=[0,1,2,3,0,1,2,3]; t[7]=S.t7; const l=[0,0,0,0]; t.forEach((q,i)=>l[q]+=TOT*.75/8+(i===3?TOT*.25:0)); return {t,l}; };
  return {id:"flow-hash",title:"흐름 해시",sub:"같은 흐름은 같은 큐로 가야 순서가 안 깨져요.",legend:EX,key:"흐름 해시 5-tuple 4-tuple 큐 쏠림 코끼리 흐름 간접 표 ECMP",
    init:()=>({step:0,way:0,sp:0,dp:1,nf:2,el:30,t7:3,f2:0}), enter:S=>{}, acts:{},
    goals:[["같은 큐로 가는 까닭",0],["해시에 넣는 네 값",1],["직접 해시 계산하기",2],["흐름 수와 쏠림",3],["코끼리 흐름",4],["간접 표로 고치기",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const o=order(S.way); return [["앱이 받은 순서",o.join(" "),1],["뒤바뀐 자리",o.filter((v,i)=>v!==i+1).length+"개",0]]; }
      if(s===1) return [["출발 포트",String(50000+S.sp),0],["도착 포트",String(DPORT[S.dp]),0],["원래 흐름과",S.sp===0&&S.dp===1?"같아요":"달라요",1]];
      if(s===2){ const t=toy(S.sp); return [["섞은 값",String(t.y),0],["큐 번호",String(t.q),1]]; }
      if(s===3){ const c=spread(NF[S.nf]), mx=Math.max(...c); return [["흐름",NF[S.nf]+"개",0],["일 못 받는 큐",c.filter(v=>!v).length+"개",c.some(v=>!v)?1:0],["가장 바쁜 큐",`평균의 ${(mx/(NF[S.nf]/4)).toFixed(1)}배`,1]]; }
      if(s===4){ const e=S.el/100, q0=TOT*e+TOT*(1-e)/4; return [["코끼리 몫",S.el+"%",0],["코어 0",`초당 ${mp(q0)}개`,1],["버려지는 양",q0>CAP?`초당 ${mp(q0-CAP)}개`:"없음",q0>CAP?1:0]]; }
      if(s===5){ const {l}=loads6(S); return [["가장 바쁜 큐",`초당 ${mp(Math.max(...l))}개`,1],["한계 넘는 큐",l.filter(v=>v>CAP+1e-9).length+"개",0]]; }
      const h=hash(FL[S.f2][1]); return [["해시 값",num(h),0],["고른 길",String(h%3),1]]; },
    steps:[
      {n:"순서",k:"직접 해보기",h:"같은 흐름이 갈라지면 순서가 깨져요",legend:EX,
       b:`<p>한 영상의 패킷 1~6번이 큐 둘로 갈라졌어요. 큐 1은 밀려서 느려요. 패킷을 어떻게 나눌까요?</p>`,
       c:S=>{ const o=order(S.way); return ctl(picks("나누는 방법","way",["패킷마다 번갈아","흐름별로 한 큐"],S.way))+`<p>앱이 받은 순서는 <b>${o.join(" ")}</b>예요. ${S.way?"한 큐만 쓰니 보낸 순서 그대로예요.":"느린 큐 때문에 순서가 뒤바뀌었어요."}</p>`; },
       r:`TCP는 순서가 바뀐 패킷을 다시 맞추느라 느려질 수 있어요. 그래서 흐름 하나는 한 큐로 보내요.`,
       scene:S=>{ const o=order(S.way), n=nic(2,[.5,.5],-270), c0=part("chip","c0",-50,-75,{w:72,d:72,text:"0",fs:30}), c1=part("chip","c1",-50,75,{w:72,d:72,text:"1",fs:30,m:S.way?"off":"sun"}), pk=o.map((v,k)=>part("pack","o"+k,90+k*46,0,{w:34,d:34,h:24,m:v===k+1?"green":"bad",text:String(v),fs:15,delay:k*40}));
         return {B:[n,c0,c1,...pk],L:[under(n,"NIC"),under(c0,"빨라요"),under(c1,S.way?"안 써요":"밀려 있어요"),above(pk[2],"앱이 받는 순서",{tone:"mute"})],W:[wire(n,c0,"acc",2),...(S.way?[]:[wire(n,c1,"sun",2)]),wire(c0,pk[0],"green",2)],V:[[330,0,40]]}; }},
      {n:"네 가지 값",k:"직접 해보기",h:"해시에 넣는 값은 보통 넷이에요",
       b:`<p>패킷 머리에서 <b>출발 주소, 도착 주소, 출발 포트, 도착 포트</b>를 꺼내 해시에 넣어요. 네 값이 모두 같아야 같은 흐름이에요.</p>`,
       c:S=>ctl(range("출발 포트 바꾸기","sp",S.sp,0,15,1,String(50000+S.sp),"50000","50015")+picks("도착 포트","dp",DPORT.map(String),S.dp))+`<p>${S.sp===0&&S.dp===1?"처음 흐름과 <b>같은 흐름</b>이에요.":"네 값 중 하나가 달라서 <b>다른 흐름</b>이에요. 해시도 달라져요."}</p>`,
       r:`IPv6 주소여도 방식은 같아요. 프로토콜 번호까지 넣으면 다섯 값(5-튜플)이 돼요.`,
       scene:S=>{ const vals=["10.0.0.7","8.8.4.4",String(50000+S.sp),String(DPORT[S.dp])], nm=["출발 주소","도착 주소","출발 포트","도착 포트"], ch=[0,0,S.sp!==0,S.dp!==1], B=vals.map((v,i)=>part("pack","f"+i,-225+i*150,0,{w:88,d:40,h:36,m:ch[i]?"sun":"card",text:v,fs:16}));
         return {B,L:B.map((b,i)=>under(b,nm[i],{tone:ch[i]?"":"mute"})),V:[[0,0,60]]}; }},
      {n:"작은 해시",k:"직접 해보기",h:"비트를 섞고 나머지를 구해요",
       b:`<p>직접 계산해 봐요. 네 값의 끝 숫자를 <b>XOR</b>(다르면 1)로 섞고, 3칸 밀어 한 번 더 섞은 뒤 4로 나눠요.</p>`,
       c:S=>{ const t=toy(S.sp); return ctl(range("출발 포트 바꾸기","sp",S.sp,0,15,1,String(50000+S.sp),"50000","50015"))+`<p>10 XOR 20 XOR ${t.c} XOR 187 = <b>${t.x}</b><br>${t.x} XOR (${t.x} 3칸 밀기) = <b>${t.y}</b><br>${t.y} ÷ 4의 나머지 = <b>${t.q}</b> → 큐 ${t.q}</p>`; },
       r:`포트 하나만 달라져도 결과가 크게 달라져요. 이웃한 포트가 같은 큐로 몰리지 않게 섞는 거예요.`,
       scene:S=>{ const t=toy(S.sp), pk=part("pack","pk",-330,0,{w:56,d:44,h:30,m:"card",text:"네 값",fs:13}), hc=part("chip","hs",-190,0,{w:72,d:72,text:"섞기",fs:22,m:"violet"}), n=nic(4,seq(4,i=>i===t.q?1:.12),40);
         return {B:[pk,hc,n],L:[above(pk,"머리의 네 값"),under(hc,`섞은 값 ${t.y}`),above(n,`큐 ${t.q}`,{tone:"sun"})],W:[wire(pk,hc,"sun",2),wire(hc,n,"sun",2)]}; }},
      {n:"흐름 수",k:"직접 해보기",h:"흐름이 적으면 큐가 놀아요",legend:SIM,
       b:`<p>한 사람이 포트를 바꿔 가며 흐름을 여러 개 열었어요. 앞에서 만든 해시로 큐 4개에 나눠 봐요. 전체는 초당 1,200만 개예요.</p>`,
       c:S=>{ const n=NF[S.nf], c=spread(n), mx=Math.max(...c), em=c.filter(v=>!v).length; return ctl(picks("흐름 수","nf",NF.map(v=>v+"개"),S.nf))+`<p>큐마다 <b>${c.join(", ")}개</b>씩 갔어요. ${em?`<b>큐 ${em}개</b>는 일을 못 받아요.`:"모든 큐가 일해요."} 가장 바쁜 큐는 평균의 ${(mx/(n/4)).toFixed(1)}배예요.</p>`; },
       r:`흐름이 수천 개면 거의 고르게 나뉘어요. 서버가 몇 대뿐인 연결처럼 흐름이 적을 때 쏠림이 두드러져요.`,
       scene:S=>{ const n=NF[S.nf], c=spread(n), ld=c.map(v=>v*TOT/n), B=chart(ld,{x:-100,sp:110,w:60,d:60,unit:14,id:"fq",lag:30,tone:i=>tone(ld[i])}), a=nic(4,ld.map(v=>Math.min(1,v/CAP)));
         return {B:[a,...B],L:[under(a,"큐 4개"),...B.map((b,i)=>above(b,`큐 ${i} · ${c[i]}개`,{tone:ld[i]>CAP+1e-9?"bad":ld[i]?"":"mute"}))],W:[{p:[[-150,45,CAP*14],[290,45,CAP*14]],tone:"bad"}],V:[[20,0,200]]}; }},
      {n:"코끼리",k:"직접 해보기",h:"큰 흐름 하나가 한 큐를 채워요",
       b:`<p>아주 큰 흐름 하나를 <b>코끼리 흐름</b>이라고 불러요. 흐름은 쪼갤 수 없어서 큐 하나에 다 들어가요. 나머지 흐름은 고르게 나뉜다고 해요.</p>`,
       c:S=>{ const e=S.el/100, q0=TOT*e+TOT*(1-e)/4; return ctl(range("코끼리의 몫","el",S.el,0,80,10,S.el+"%","없음","80%"))+`<p>코어 0은 초당 <b>${mp(q0)}개</b>를 받아요. ${q0>CAP+1e-9?`한계를 넘어 <b>초당 ${mp(q0-CAP)}개</b>가 버려져요. 다른 코어는 여유가 있는데도요.`:"아직은 한계 안이에요."}</p>`; },
       r:`코끼리 흐름은 영상 백업이나 큰 파일 전송에서 자주 나와요. 한 흐름이 코어 하나를 넘을 수는 없어요.`,
       scene:S=>{ const e=S.el/100, ld=[0,1,2,3].map(i=>TOT*(1-e)/4+(i===0?TOT*e:0)), n=nic(4,ld.map(v=>Math.min(1,v/CAP))), ele=part("pack","ele",-250,-170,{w:40+e*70,d:40+e*70,h:26+e*70,m:"bad",text:"코끼리",fs:14}), cs=seq(4,i=>core(i,4,{m:tone(ld[i])}));
         return {B:[ele,n,...cs],L:[above(ele,e?`전체의 ${S.el}%`:"코끼리 없음",{tone:e?"bad":"mute"}),...cs.map((c,i)=>above(c,`코어 ${i} · ${mp(ld[i])}`,{tone:ld[i]>CAP+1e-9?"bad":""}))],W:[{...link(ele,n),tone:"road",flow:go2(1.4,"bad",e?3:1)},...cs.map((c,i)=>wire(n,c,i===0&&ld[0]>CAP+1e-9?"bad":"sun",2))],V:[[-250,-230,60],[190,260,60]]}; }},
      {n:"간접 표",k:"직접 해보기",h:"해시는 그대로, 표만 고쳐요",
       b:`<p>해시의 끝 3비트로 칸 8개짜리 <b>간접 표</b>를 찾고, 칸에 적힌 큐로 보내요. 코끼리는 칸 3에 걸렸어요. 칸 7을 바꿔 봐요.</p>`,
       c:S=>{ const {l}=loads6(S), bad=l.map((v,i)=>v>CAP+1e-9?i:-1).filter(i=>i>=0); return ctl(picks("칸 7이 가리킬 큐","t7",["큐 0","큐 1","큐 2","큐 3"],S.t7))+`<p>${bad.length?`큐 ${bad.join(", ")}가 한계를 넘어요.`:"모든 큐가 한계 안이에요."} 해시는 그대로고 <b>표 한 칸</b>만 고쳤어요.</p>`; },
       r:`이 표를 보통 간접 표(indirection table)라고 해요. 쏠린 큐의 칸을 다른 큐로 옮겨서 균형을 잡아요.`,
       scene:S=>{ const {t,l}=loads6(S), hc=part("chip","hs",-320,0,{w:64,d:64,text:"해시",fs:20,m:"violet"}), ram=part("fastpath3Ram","tb",-105,0,{w:250,d:60,n:8,fill:t.map(q=>QC[q])}), cs=seq(4,i=>core(i,4,{m:MC[i]}));
         return {B:[hc,ram,...cs],L:[under(ram,"간접 표 (칸 0~7)",{tone:"mute"}),{id:"e3",x:-130,y:30,z:34,dy:-30,text:"코끼리",tone:"bad"},{id:"e7",x:-13,y:30,z:34,dy:-30,text:"칸 7",tone:"sun"},...cs.map((c,i)=>above(c,`큐 ${i} · ${mp(l[i])}`,{tone:l[i]>CAP+1e-9?"bad":""}))],W:[wire(hc,ram,"sun",2),...cs.map((c,i)=>wire(ram,c,"acc",1))],V:[[190,260,60]]}; }},
      {n:"장비 속 해시",k:"직접 해보기",h:"스위치도 흐름 해시로 길을 골라요",
       b:`<p>스위치와 라우터도 같은 방법으로 여러 길 중 하나를 골라요. 이걸 <b>ECMP</b>라고 해요. 자세한 건 netgear 앱에서 배워요.</p>`,
       c:S=>{ const f=FL[S.f2], h=hash(f[1]); return ctl(picks("패킷의 흐름","f2",FL.map(x=>x[0]),S.f2))+`<p>해시 ${num(h)} ÷ 3의 나머지는 ${h%3}이라서 <b>길 ${h%3}</b>로 가요. 같은 흐름은 같은 길을 가서 순서가 안 깨져요.</p>`; },
       r:`길마다 속도가 다르거나 길이 하나 끊기면 해시 결과가 바뀌어 흐름이 옮겨 갈 수 있어요.`,
       scene:S=>{ const f=FL[S.f2], k=hash(f[1])%3, rt=part("hub","rt",-230,0,{icon:"split"}), sv=seq(3,i=>part("server","p"+i,150,(i-1)*140,{h:72,m:i===k?"acc":"navy",st:i===k?"ok":"off",n:3}));
         return {B:[rt,...sv],L:[under(rt,f[0]),...sv.map((s,i)=>above(s,`길 ${i}`,{tone:i===k?"sun":"mute"}))],W:sv.map((s,i)=>i===k?wire(rt,s,"sun",3,{at:-60}):{...link(rt,s,{at:-60}),tone:"mute"}),V:[[150,-140,110],[150,140,0]]}; }}
    ]};
})();

const BATCH=(()=>{
  const W=40, O=200, GHZ=3000, LAM=30, M=240, BS=[1,2,4,8,16,32,64,128], FP=[8,16,32,48,64,96], RATE=[1,10,100];
  const SC=[["실시간 통화",30,.5],["대용량 복사",60,5],["일반 서버",10,2]];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  const us=v=>v<1?`${Math.round(v*1000)}ns`:v<100?`${v.toFixed(1)}µs`:`${Math.round(v)}µs`;
  const cyc=B=>W+O/B, cap=B=>GHZ/cyc(B), lat=B=>(B-1)/LAM+B*cyc(B)/GHZ, best=BS.find(b=>cap(b)>=LAM);
  const sc=.7;
  const stack=(id,x,B,m1="acc",m2="sun")=>[part("bar",id+"w",x,0,{w:90,d:80,h:W*sc,m:m1,grow:1}),{...part("bar",id+"o",x,0,{w:90,d:80,h:Math.max(3,O/B*sc),m:m2,grow:1}),z:W*sc}];
  const fp3=F=>({a:F>32?3:0,b:3/32});
  return {id:"batch",title:"패킷을 묶어 한꺼번에",sub:"준비 일을 묶음 하나에 한 번만 하면 패킷당 비용이 줄어요.",legend:EX,key:"배치 묶음 처리 명령 캐시 데이터 캐시 프리페치 처리량 지연",
    init:()=>({step:0,bi:3,fp:3,lam:1,pd:0,sc:0,b7:3}), enter:S=>{}, acts:{},
    goals:[["준비 일을 나눠 갖기",0],["묶음 크기와 사이클",1],["캐시에 유리한 까닭",2],["묶음이 크면 기다려요",3],["처리량과 지연의 균형",4],["앞서 읽기",5],["상황에 맞게 고르기",6]],
    hud:S=>{ const s=S.step, B=BS[S.bi];
      if(s===0) return [["패킷 일",W+"사이클",0],["준비 일",O+"사이클",1]];
      if(s===1) return [["묶음",B+"개",0],["패킷당",cyc(B).toFixed(1)+"사이클",1],["코어 하나",`초당 ${mp(cap(B))}개`,1]];
      if(s===2){ const r=fp3(FP[S.fp]); return [["코드 크기",FP[S.fp]+"KB",0],["새로 불러오기",`${r.a}번 대 ${r.b.toFixed(2)}번`,1]]; }
      if(s===3){ const l=RATE[S.lam]; return [["묶음",B+"개",0],["첫 패킷 기다림",us((B-1)/l),1]]; }
      if(s===4) return [["묶음",B+"개",0],["처리량",`초당 ${mp(cap(B))}개`,1],["첫 패킷 지연",us(lat(B)),1]];
      if(s===5){ const d=S.pd, per=d?Math.max(W,M/(d+1)):W+M; return [["앞서 읽기",d+"개",0],["패킷당",Math.round(per)+"사이클",1]]; }
      const [nm,l,lim]=SC[S.sc], b=BS[S.b7], w=(b-1)/l, ok=cap(b)>=l&&w<=lim; return [[nm,`초당 ${mp(l)}개`,0],["묶음",b+"개",0],["결과",ok?"맞아요":"안 맞아요",1]]; },
    steps:[
      {n:"준비 일",k:"개념",h:"패킷마다 하던 일을 묶어요",
       b:`<p>패킷마다 락을 잡고, 함수를 부르고, 캐시를 채우는 <b>준비 일</b>(노랑)이 붙어요. 묶음 하나에 한 번만 하면 어떨까요?</p><p>예를 들어 패킷 일은 40사이클, 준비는 200사이클이에요.</p>`,
       r:`택배 기사가 한 상자마다 트럭 시동을 거는 것보다, 한 번에 싣고 가는 쪽이 낫지요.`,
       scene:()=>{ const a=stack("a",-110,1), b=stack("b",110,32); return {B:[...a,...b],L:[above(a[1],`${cyc(1)}사이클`,{tone:"bad"}),above(b[1],`${cyc(32).toFixed(1)}사이클`,{tone:"ok"}),under(a[0],"하나씩"),under(b[0],"32개씩 묶음")],V:[[0,0,190]]}; }},
      {n:"나눈 몫",k:"직접 해보기",h:"묶음 크기로 나누면 줄어요",
       b:`<p>준비 일은 묶음 하나에 한 번이라 묶음 크기 B로 나눠져요. 패킷당 사이클은 40 + 200 ÷ B예요.</p>`,
       c:S=>{ const B=BS[S.bi]; return ctl(range("묶음 크기","bi",S.bi,0,7,1,B+"개","1개","128개"))+`<p>패킷당 40 + 200 ÷ ${B} = <b>${cyc(B).toFixed(1)}사이클</b>이라 코어 하나가 초당 <b>${mp(cap(B))}개</b>쯤 해요. 하나씩일 때의 ${(cap(B)/cap(1)).toFixed(1)}배예요.</p>`; },
       r:`묶음을 키울수록 이득은 점점 줄어요. 패킷 일 40사이클 밑으로는 못 내려가요.`,
       scene:S=>{ const B=BS[S.bi], a=stack("r",-110,1,"steel","steel"), b=stack("c",110,B); return {B:[...a,...b],L:[above(a[1],`하나씩 ${cyc(1)}`,{tone:"mute"}),above(b[1],`${B}개씩 ${cyc(B).toFixed(1)}`,{tone:"sun"}),under(a[0],"하나씩"),under(b[0],"묶음")],V:[[0,0,190]]}; }},
      {n:"캐시 이득",k:"직접 해보기",h:"같은 일을 이어서 하면 캐시가 도와요",
       b:`<p>패킷마다 단계 A, B, C를 돌면 코드가 캐시에서 밀려나기 쉬워요. 묶음으로 단계마다 B개를 이어서 하면 한 번 불러온 코드를 계속 써요.</p>`,
       c:S=>{ const F=FP[S.fp], r=fp3(F); return ctl(range("세 단계 코드의 크기","fp",S.fp,0,5,1,F+"KB","8KB","96KB"))+`<p>명령 캐시가 32KB라면, 패킷마다 돌 때 코드를 <b>${r.a}번</b> 새로 불러오고, 32개씩 묶으면 <b>${r.b.toFixed(2)}번</b>이에요.</p>`; },
       r:`데이터도 비슷해요. 같은 표를 연달아 찾으면 캐시에 남아 있어요. 32KB는 흔한 예일 뿐 CPU마다 달라요.`,
       scene:S=>{ const F=FP[S.fp], r=fp3(F), k=1.6, xs=[-240,-100,60,200], B=[part("bar","cs",xs[0],0,{w:70,d:64,h:F*k,m:F>32?"bad":"acc",grow:1}),part("bar","cc",xs[1],0,{w:70,d:64,h:32*k,m:"steel",grow:1}),part("bar","ma",xs[2],0,{w:70,d:64,h:Math.max(4,r.a*50),m:r.a?"bad":"green",grow:1}),part("bar","mb",xs[3],0,{w:70,d:64,h:Math.max(4,r.b*50),m:"green",grow:1})];
         return {B,L:[above(B[0],`코드 ${F}KB`,{tone:F>32?"bad":""}),above(B[1],"캐시 32KB",{tone:"mute"}),above(B[2],`${r.a}번`,{tone:r.a?"bad":"ok"}),above(B[3],`${r.b.toFixed(2)}번`,{tone:"ok"}),under(B[2],"하나씩",{tone:"mute"}),under(B[3],"32개 묶음",{tone:"mute"})],V:[[0,0,170]]}; }},
      {n:"기다림",k:"직접 해보기",h:"묶음이 크면 첫 패킷이 기다려요",
       b:`<p>묶음을 다 채우려면 뒤 패킷이 올 때까지 기다려야 해요. 첫 패킷은 가장 오래 기다려요.</p>`,
       c:S=>{ const B=BS[S.bi], l=RATE[S.lam]; return ctl(range("묶음 크기","bi",S.bi,0,7,1,B+"개","1개","128개")+picks("패킷이 오는 속도","lam",RATE.map(v=>`초당 ${mp(v)}개`),S.lam))+`<p>나머지 ${B-1}개가 올 때까지 첫 패킷은 <b>${us((B-1)/l)}</b> 기다려요.</p>`; },
       r:`실제 드라이버는 보통 이미 도착한 패킷만 가져와요. 다 찰 때까지 기다리면 한가할 때 지연이 커져요.`,
       scene:S=>{ const B=BS[S.bi], l=RATE[S.lam], w=(B-1)/l, n=Math.min(B,12), pk=seq(n,i=>part("pack","w"+i,-290+i*44,0,{w:34,d:34,h:24,m:i?"card":"sun",text:String(i+1),fs:14,delay:i*20})), ck=part("clock","ck",280,0,{t:Math.min(1,Math.sqrt(w/100))+.02,w:80,d:80,h:96});
         return {B:[...pk,ck],L:[above(pk[0],"첫 패킷",{tone:"sun"}),...(n>1?[under(pk[n-1],B>n?`… ${B}개째`:`${B}개째`,{tone:"mute"})]:[]),above(ck,`기다림 ${us(w)}`,{tone:w>3?"bad":""})],V:[[-290,0,40],[320,0,100]]}; }},
      {n:"맞바꿈",k:"직접 해보기",h:"처리량과 지연이 맞바뀌어요",legend:SIM,
       b:`<p>패킷이 초당 3,000만 개 온다고 해 봐요. 코어 하나가 이만큼 처리하면서 지연도 작은 묶음 크기를 찾아봐요.</p>`,
       c:S=>{ const B=BS[S.bi]; return ctl(range("묶음 크기","bi",S.bi,0,7,1,B+"개","1개","128개"))+`<p>${B}개씩: 초당 <b>${mp(cap(B))}개</b>, 첫 패킷 지연 <b>${us(lat(B))}</b>. ${cap(B)<LAM?"3,000만 개를 못 따라가요.":B===best?"따라가는 가장 작은 묶음이에요.":"따라가지만 더 오래 기다려요."}</p>`; },
       r:`지연은 첫 패킷이 기다린 시간과 묶음을 처리한 시간을 더한 값이에요. 목표를 맞추는 가장 작은 묶음이 보통 좋아요.`,
       scene:S=>{ const t=BS.map(cap), l=BS.map(lat), A=chart(t,{x:-318,sp:38,w:30,d:50,unit:2.2,id:"th",lag:15,tone:i=>i===S.bi?"sun":t[i]<LAM?"bad":"acc"}), Bq=chart(l,{x:52,sp:38,w:30,d:50,unit:12,id:"lt",lag:15,tone:i=>i===S.bi?"sun":"violet"});
         return {B:[...A,...Bq],L:[above(A[S.bi],mp(t[S.bi]),{tone:"sun"}),above(Bq[S.bi],us(l[S.bi]),{tone:"sun"}),{id:"g1",x:-250,y:30,z:0,dy:44,text:"처리량",tone:"mute"},{id:"g2",x:185,y:30,z:0,dy:44,text:"첫 패킷 지연",tone:"mute"},{id:"tg",x:-12,y:38,z:LAM*2.2,dy:-4,text:"목표 3,000만",tone:"sun"}],W:[{p:[[-325,38,LAM*2.2],[-45,38,LAM*2.2]],tone:"sun"}],V:[[0,0,175]]}; }},
      {n:"앞서 읽기",k:"직접 해보기",h:"다음 패킷을 미리 불러와요",
       b:`<p>메모리 읽기는 느려요. 지금 패킷을 처리하는 동안 다음 패킷 메모리를 <b>미리 읽어 두면</b> 기다림이 일에 가려져요.</p>`,
       c:S=>{ const d=S.pd, per=d?Math.max(W,M/(d+1)):W+M; return ctl(range("몇 개 앞서 읽을까요","pd",d,0,5,1,d+"개","안 함","5개"))+`<p>읽기 240사이클, 일 40사이클이라 하면 패킷당 <b>${Math.round(per)}사이클</b>이에요. ${d?per===W?"읽기가 일에 다 가려졌어요.":"기다림이 줄었어요.":"읽을 때마다 기다려요."}</p>`; },
       r:`CPU가 자동으로 미리 읽기도 하지만, 주소가 흩어진 패킷은 프로그램이 직접 알려 줘야 할 때가 많아요.`,
       scene:S=>{ const d=S.pd, per=d?Math.max(W,M/(d+1)):W+M, c=part("chip","core",-270,0,{w:72,d:72,text:"코어",fs:20}), pk=seq(6,i=>part("pack","pf"+i,-130+i*62,0,{w:40,d:36,h:26,m:i===0?"acc":i<=d?"sun":"card",text:String(i+1),fs:15})), a=part("bar","pw",270,0,{w:70,d:64,h:W*.55,m:"acc",grow:1}), b={...part("bar","po",270,0,{w:70,d:64,h:Math.max(3,(per-W)*.55),m:"bad",grow:1}),z:W*.55};
         return {B:[c,...pk,a,b],L:[above(pk[0],"처리 중",{tone:"sun"}),...(d?[under(pk[Math.ceil(d/2)],"미리 읽는 중",{tone:"mute"})]:[]),above(b,`${Math.round(per)}사이클`,{tone:per>W?"bad":"ok"})],V:[[270,0,170]]}; }},
      {n:"상황별",k:"직접 해보기",h:"상황에 맞는 묶음을 골라요",
       b:`<p>일마다 견딜 수 있는 기다림이 달라요. 상황과 묶음 크기를 골라 둘 다 맞춰 봐요.</p>`,
       c:S=>{ const [nm,l,lim]=SC[S.sc], b=BS[S.b7], w=(b-1)/l, c1=cap(b)>=l, c2=w<=lim; return ctl(picks("상황","sc",SC.map(x=>x[0]),S.sc)+range("묶음 크기","b7",S.b7,0,7,1,b+"개","1개","128개"))+`<p>초당 ${mp(l)}개, 기다림 ${us(lim)} 이하예요. ${c1&&c2?"<b>둘 다 맞아요.</b>":!c1?"처리가 모자라요. 묶음을 키워요.":"기다림이 길어요. 묶음을 줄여요."}</p>`; },
       r:`처리량이 모자라지 않는 가장 작은 묶음을 찾고, 지연 한도를 봐요.`,
       scene:S=>{ const [nm,l,lim]=SC[S.sc], b=BS[S.b7], w=(b-1)/l, c1=cap(b)>=l, c2=w<=lim, h2=v=>Math.max(4,Math.sqrt(v)*45), B=[part("bar","tc",-320,0,{w:60,d:60,h:Math.max(4,cap(b)*1.9),m:c1?"green":"bad",grow:1}),part("bar","tn",-210,0,{w:60,d:60,h:l*1.9,m:"steel",grow:1}),part("bar","wc",-50,0,{w:60,d:60,h:h2(w),m:c2?"green":"bad",grow:1}),part("bar","wl",60,0,{w:60,d:60,h:h2(lim),m:"steel",grow:1}),part("fastpath3Gate","gate",215,0,{open:c1&&c2})];
         return {B,L:[above(B[0],`처리 ${mp(cap(b))}`,{tone:c1?"ok":"bad"}),under(B[1],`필요 ${mp(l)}`,{tone:"mute"}),under(B[2],`기다림 ${us(w)}`,{tone:c2?"ok":"bad"}),above(B[3],`한도 ${us(lim)}`,{tone:"mute"}),above(B[4],c1&&c2?"맞아요":"안 맞아요",{tone:c1&&c2?"ok":"bad"})],V:[[0,0,170]]}; },legend:"기다림 막대는 제곱근 눈금 · 계산값이에요."}
    ]};
})();

const KBYPASS=(()=>{
  const GHZ=3000, KC=1000, UC=150, ITEMS=[["인터럽트 처리",150],["버퍼 만들기",150],["프로토콜 처리",250],["소켓과 시스템 콜",200],["복사",100]];
  const PG=[["4KB",4096],["2MB",2*1048576],["1GB",1073741824]], POOL=[["256MB",256*1048576],["1GB",1073741824],["4GB",4*1073741824]];
  const SP=[["10G",14.88],["25G",37.2],["100G",148.8]];
  const FT=[["방화벽","safe",{icon:"shield"},"커널의 방화벽 규칙이 걸러 줘요.","패킷이 커널을 안 지나서 그 규칙이 적용되지 않아요. 앱이 직접 걸러야 해요."],
    ["라우팅 표","hub",{icon:"split"},"커널의 라우팅 표가 길을 찾아 줘요.","앱이 자기만의 길 찾기 표를 가져야 해요."],
    ["TCP 연결","chip",{icon:"link",m:"acc"},"재전송과 혼잡 제어를 커널이 맡아 줘요.","앱이나 라이브러리가 직접 만들어야 해요."],
    ["관찰 도구","monitor",{icon:"eye"},"쓰던 패킷 관찰 도구로 볼 수 있어요.","커널이 못 보는 패킷이라 그 도구로는 안 보여요. 다른 도구가 필요해요."]];
  const JOB=[["소프트웨어 라우터",["hub",{icon:"split"}],1,"모든 패킷을 아주 빠르게 길만 찾아 보내는 일이라 알맞아요."],["일반 웹 서버",["server",{h:80}],0,"연결 관리는 커널의 TCP가 잘 해 줘요. 패킷이 아주 많지 않으면 얻는 게 적어요."],["거래 시세 처리",["monitor",{icon:"bolt"}],1,"지연과 흔들림을 줄이려고 쓰는 곳이 있어요. 대신 코어를 통째로 써요."],["내 블로그",["laptop",{}],0,"패킷이 적어서 코어를 통째로 쓸 까닭이 없어요."],["패킷 분석 장비",["monitor",{icon:"eye"}],1,"모든 패킷을 빠르게 읽어야 해서 알맞아요."],["가끔 쓰는 도구",["doc",{}],0,"대부분 놀고 있는데 폴링 코어는 100%라 낭비예요."]];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  const SH=["인터럽트","버퍼","프로토콜","소켓","복사"];
  const tog=(i,t,on)=>`<button class="btn pick${on?" plain":""}" type="button" data-act="t${i}">${on?"✕":"✓"} ${SH[i]}</button>`;
  const skipN=m=>ITEMS.filter((_,i)=>m>>i&1).length, total=m=>UC+ITEMS.reduce((a,x,i)=>a+(m>>i&1?0:x[1]),0);
  const flip=i=>S=>{ S.sk^=1<<i; };
  return {id:"kernel-bypass",title:"커널을 건너뛰기(DPDK 개념)",sub:"앱이 NIC의 링을 직접 읽으면 커널 길의 일을 건너뛸 수 있어요.",legend:EX,key:"커널 바이패스 DPDK 폴링 큰 페이지 TLB 사용자 영역",
    init:()=>({step:0,r:6,pg:0,pool:1,sk:0,ft:0,jb:0,sp:2}), enter:S=>{}, acts:{t0:flip(0),t1:flip(1),t2:flip(2),t3:flip(3),t4:flip(4)},
    goals:[["커널을 건너뛰는 길",0],["계속 도는 폴링",1],["큰 페이지로 표 줄이기",2],["건너뛰는 일들",3],["잃는 것",4],["어떤 일에 알맞나",5],["코어 수 견주기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["커널 길","5곳",0],["건너뛰는 길","2곳",1]];
      if(s===1){ const ku=Math.min(100,S.r/(GHZ/KC)*100); return [["커널 길 코어",Math.round(ku)+"%",0],["폴링 코어","100%",1],["진짜 일",Math.min(100,Math.round(S.r/(GHZ/UC)*100))+"%",1]]; }
      if(s===2){ const e=Math.ceil(POOL[S.pool][1]/PG[S.pg][1]); return [["메모리 풀",POOL[S.pool][0],0],["표 칸 수",num(e)+"칸",1]]; }
      if(s===3){ const t=total(S.sk); return [["건너뛴 일",skipN(S.sk)+"개",0],["패킷당",t+"사이클",1],["코어 하나",`초당 ${mp(GHZ/t)}개`,1]]; }
      if(s===4) return [["쓰려는 기능",FT[S.ft][0],0],["건너뛰는 길","앱이 직접",1]];
      if(s===5) return [[JOB[S.jb][0],JOB[S.jb][2]?"알맞아요":"보통 안 맞아요",1]];
      const p=SP[S.sp][1]; return [["최악의 양",`초당 ${mp(p)}개`,0],["커널 길 코어",Math.ceil(p/(GHZ/KC))+"개",0],["건너뛰기 코어",Math.ceil(p/(GHZ/UC))+"개",1]]; },
    steps:[
      {n:"직접 읽기",k:"개념",h:"앱이 NIC의 링을 직접 읽어요",
       b:`<p>커널 길은 링 → 버퍼 만들기 → 프로토콜 → 소켓 → 앱으로 5곳을 거쳐요. <b>커널 건너뛰기</b>는 앱이 NIC의 링을 직접 읽어서 2곳만 거쳐요.</p>`,
       r:`DPDK 같은 도구가 이 방식으로 알려져 있어요. 보통 NIC를 커널에서 떼어 내 앱이 맡아요.`,
       scene:()=>{ const n=part("fastpath3Nic","nic",-260,0,{q:4,lv:[.5,.5,.5,.5]}), k=part("server","kn",0,-125,{h:84,m:"navy",n:3}), rg=part("fastpath3Ram","rg",0,125,{w:130,n:6,fill:[1,1,0,0,0,0]}), a=part("chip","app",250,0,{w:72,d:72,text:"앱",fs:26,m:"sun"});
         return {B:[n,k,rg,a],L:[under(n,"NIC"),above(k,"커널 길 5곳",{tone:"bad"}),under(rg,"건너뛰는 길 2곳",{tone:"ok"}),above(a,"앱")],W:[{...link(n,k),flow:go2(3.2,"bad",2)},{...link(k,a),flow:go2(3.2,"bad",2)},{...link(n,rg),flow:go2(1.2,"sun",3)},{...link(rg,a),flow:go2(1.2,"sun",3)}],V:[[-260,0,60],[250,0,100]]}; }},
      {n:"계속 폴링",k:"직접 해보기",h:"한가해도 코어를 통째로 써요",
       b:`<p>건너뛰는 앱은 인터럽트를 기다리지 않고 링을 <b>계속 확인</b>(폴링)해요. 그래서 코어 하나를 통째로 써요.</p><p>예를 들어 커널 길은 패킷당 1,000사이클, 건너뛰기는 150사이클이에요.</p>`,
       c:S=>{ const r=S.r, ku=Math.min(100,r/3*100), uf=Math.min(100,r/20*100); return ctl(range("들어오는 패킷","r",r,0,20,1,`초당 ${mp(r)}개`,"없음","2,000만"))+`<p>${r===0?"아무것도 안 와도 폴링 코어는 <b>100%</b>예요.":`커널 길 코어는 <b>${Math.round(ku)}%</b>${r>3?`(초당 ${mp(r-3)}개는 못 받아요)`:""}, 폴링 코어는 늘 100%인데 진짜 일은 ${Math.round(uf)}%예요.`}</p>`; },
       r:`한가한 때의 전기와 코어를 내주는 대신 지연을 줄이는 선택이에요. 그래서 바쁜 일에 써요.`,
       scene:S=>{ const r=S.r, ku=Math.min(100,r/3*100), uf=Math.min(100,r/20*100), c1=part("chip","k1",-230,0,{w:72,d:72,text:"커널",fs:18,m:r>3?"bad":"acc"}), b1=part("bar","ku",-100,0,{w:60,d:60,h:Math.max(4,ku*1.6),m:r>3?"bad":"acc",grow:1}), c2=part("chip","k2",60,0,{w:72,d:72,text:"폴링",fs:18,m:"sun"}), g=part("bar","uf",190,0,{w:60,d:60,h:Math.max(4,uf*1.6),m:"green",grow:1}), w={...part("bar","uw",190,0,{w:60,d:60,h:Math.max(0.5,160-uf*1.6),m:"steel",grow:1}),z:Math.max(4,uf*1.6)};
         return {B:[c1,b1,c2,g,w],L:[above(b1,Math.round(ku)+"%",{tone:r>3?"bad":""}),above(w,"100%",{tone:"sun"}),under(c1,"커널 길 코어"),under(c2,"폴링 코어"),under(g,`진짜 일 ${Math.round(uf)}%`,{tone:"ok"})],V:[[0,0,190]]}; }},
      {n:"큰 페이지",k:"직접 해보기",h:"큰 페이지로 표 칸을 줄여요",legend:"막대는 10배마다 30씩 커지는 눈금이에요. 계산한 값이에요.",
       b:`<p>메모리 주소를 번역하는 표(<b>TLB</b>)는 칸이 적어요. 페이지를 크게 잡으면 같은 메모리를 적은 칸으로 덮어요.</p>`,
       c:S=>{ const e=Math.ceil(POOL[S.pool][1]/PG[S.pg][1]); return ctl(picks("페이지 크기","pg",PG.map(x=>x[0]),S.pg)+picks("패킷 메모리 풀","pool",POOL.map(x=>x[0]),S.pool))+`<p>${POOL[S.pool][0]} ÷ ${PG[S.pg][0]} = <b>${num(e)}칸</b>이에요. 번역 표에는 보통 수십~수천 칸만 들어가요.</p>`; },
       r:`x86에서는 보통 4KB, 2MB, 1GB 크기를 써요. 큰 페이지는 운영체제에서 미리 잡아 둬야 해요.`,
       scene:S=>{ const rm=part("fastpath3Ram","pool",-250,0,{w:130,n:8,fill:[1,1,1,1,1,1,1,1]}), B=PG.map((p,i)=>{ const e=Math.ceil(POOL[S.pool][1]/p[1]); return {...part("bar","pg"+i,-60+i*130,0,{w:70,d:64,h:Math.max(4,Math.log10(e)*30+4),m:i===S.pg?"sun":"steel",grow:1}),e,t:p[0]}; });
         return {B:[rm,...B],L:[under(rm,`풀 ${POOL[S.pool][0]}`),...B.map((b,i)=>above(b,`${b.t} · ${num(b.e)}칸`,{tone:i===S.pg?"sun":"mute"}))],V:[[70,0,200]]}; }},
      {n:"건너뛰는 일",k:"직접 해보기",h:"커널 길의 일을 하나씩 지워요",
       b:`<p>버튼으로 커널 길의 일을 건너뛰어 봐요. 초록은 앱의 일이에요.</p>`,
       c:S=>{ const t=total(S.sk); return ctl(`<div class="picks">${ITEMS.map((x,i)=>tog(i,x[0],S.sk>>i&1)).join("")}</div>`)+`<p><b>${t}사이클</b>, 코어 하나가 초당 ${mp(GHZ/t)}개예요.</p>`; },
       r:`건너뛴 일은 앱이 맡거나 포기해요. 사이클은 예시예요.`,
       scene:S=>{ const k=.3, B=[part("bar","sa",0,0,{w:90,d:70,h:UC*k,m:"green",grow:1})], L=[{id:"la",x:170,y:0,z:UC*k/2,dy:0,text:"앱 일 150",tone:"ok"}]; let z=UC*k;
         ITEMS.forEach((x,i)=>{ if(S.sk>>i&1) return; B.push({...part("bar","s"+i,0,0,{w:90,d:70,h:x[1]*k,m:i%2?"sun":"acc",grow:1}),z}); L.push({id:"l"+i,x:170,y:0,z:z+x[1]*k/2,dy:0,text:`${x[0]} ${x[1]}`,tone:"mute"}); z+=x[1]*k; });
         L.push({id:"lt",x:0,y:0,z,dy:-30,text:`${total(S.sk)}사이클`,tone:"sun"}); return {B,L,V:[[0,0,320]]}; }},
      {n:"잃는 것",k:"직접 해보기",h:"커널의 도움을 못 받아요",
       b:`<p>건너뛰면 커널이 해 주던 일도 같이 사라져요. 쓰려는 기능을 골라 두 길을 견줘 봐요.</p>`,
       c:S=>{ const f=FT[S.ft]; return ctl(picks("쓰려는 기능","ft",FT.map(x=>x[0]),S.ft))+`<p><b>커널 길</b>: ${f[3]}<br><b>건너뛰는 길</b>: ${f[4]}</p>`; },
       r:`그래서 건너뛰기는 필요한 기능을 직접 만들거나 라이브러리로 채울 수 있는 일에 써요.`,
       scene:S=>{ const f=FT[S.ft], kn=part("server","kn",-190,-100,{h:84,m:"navy",n:3}), ap=part("chip","app",-190,100,{w:72,d:72,text:"앱",fs:26,m:"sun"}), fk=part(f[1],"fk",110,-100,{...f[2]}), fb=part(f[1],"fb",110,100,{...f[2],st:"off"});
         return {B:[kn,ap,fk,fb],L:[above(kn,"커널 길"),above(ap,"건너뛰는 길"),above(fk,"커널이 해 줘요",{tone:"ok"}),above(fb,"앱이 직접",{tone:"bad"})],W:[{...link(kn,fk),flow:go2(1.6,"green",2)},{...link(ap,fb),tone:"cut"}]}; }},
      {n:"알맞은 일",k:"직접 해보기",h:"어떤 일에 알맞을까요?",
       b:`<p>코어를 통째로 쓰고 커널 도구를 포기하는 값을 치르려면, 그만큼 이득이 커야 해요. 일을 골라 봐요.</p>`,
       c:S=>{ const j=JOB[S.jb]; return ctl(picks("일의 종류","jb",JOB.map(x=>x[0]),S.jb))+`<p><b>${j[2]?"알맞아요.":"보통 안 맞아요."}</b> ${j[3]}</p>`; },
       r:`같은 일이라도 환경에 따라 달라요. 먼저 커널 길로 충분한지 재 보고 나서 고르는 게 좋아요.`,
       scene:S=>{ const j=JOB[S.jb], ob=part(j[1][0],"job",-170,0,{...j[1][1]}), g=part("fastpath3Gate","gate",150,0,{open:!!j[2]});
         return {B:[ob,g],L:[under(ob,j[0]),above(g,j[2]?"알맞아요":"보통 안 맞아요",{tone:j[2]?"ok":"bad"})],W:[{...link(ob,g),flow:go2(1.6,j[2]?"green":"bad",2)}]}; }},
      {n:"코어 수",k:"직접 해보기",h:"필요한 코어 수를 견줘요",
       b:`<p>회선 속도별로 가장 작은 패킷(64바이트)이 쏟아질 때 필요한 코어 수를 계산해요. 커널 길은 초당 300만 개, 건너뛰기는 2,000만 개를 코어당 한다고 해요.</p>`,
       c:S=>{ const [nm,p]=SP[S.sp], a=Math.ceil(p/3), b=Math.ceil(p/20); return ctl(picks("회선 속도","sp",SP.map(x=>x[0]),S.sp))+`<p>${nm}의 최악은 초당 ${mp(p)}개예요. 커널 길은 코어 <b>${a}개</b>, 건너뛰기는 <b>${b}개</b>쯤 필요해요.</p>`; },
       r:`보통 이 방식이 더 빠르다고 알려져 있어요. 실제 값은 NIC, 프로그램, 설정에 따라 크게 달라요.`,
       scene:S=>{ const [nm,p]=SP[S.sp], a=Math.ceil(p/3), b=Math.ceil(p/20), n=part("fastpath3Nic","nic",-250,0,{q:4,lv:[.9,.9,.9,.9]}), x=part("bar","ck",-40,0,{w:70,d:64,h:Math.max(4,a*4),m:"bad",grow:1}), y=part("bar","cb",110,0,{w:70,d:64,h:Math.max(4,b*4),m:"green",grow:1});
         return {B:[n,x,y],L:[under(n,`${nm} · ${mp(p)}`),above(x,`커널 길 ${a}개`,{tone:"bad"}),above(y,`건너뛰기 ${b}개`,{tone:"ok"})],V:[[-40,0,230]]}; }}
    ]};
})();

const XDPBPF=(()=>{
  const CAPK=4, GATEX=[-270,-30,60,230];
  const SRC=[["A",".5",.5,0],["B",".9",6,1],["C",".21",.8,0],["D",".33",9,1],["E",".40",1.2,0]];
  const ACT=[["버리기","패킷을 그 자리에서 버려요. 커널 길을 아예 안 타서 가벼워요."],["통과","아무 일 없었던 듯 커널 길로 보내요."],["되돌리기","받은 NIC로 곧장 다시 내보내요. 간단한 답장이나 중계에 써요."],["다른 곳으로","다른 NIC, 다른 코어, 앱 전용 통로로 넘겨요."]];
  const POS=[["NIC 칩 안","NIC 안에서 돌리는 방식도 있지만, 보통은 드라이버 바로 뒤에서 해요."],["드라이버 바로 뒤","맞아요! 드라이버가 패킷을 받자마자, 커널이 버퍼를 만들기 전이에요."],["커널 길 한가운데","이미 버퍼 만들기를 지나서 늦어요. 일찍 버리는 이득이 줄어요."],["앱 안","커널 길을 다 거친 뒤라서 너무 늦어요."]];
  const PROG=[["길이를 확인하고 읽기",1,"읽기 전에 길이를 확인해서 안전해요. <b>통과</b>해요."],["끝없이 돌기",0,"끝나지 않을 수 있어서 <b>거절</b>해요. 커널이 멈추면 안 돼요."],["끝을 넘어 읽기",0,"남의 메모리를 읽을 수 있어서 <b>거절</b>해요."]];
  const SCN=[["일부 패킷만 걸러 내고, 나머지는 커널이 평소처럼 처리하고 싶어요.",0,"걸러 내고 나머지는 커널 길로 보내는 일이 XDP의 장기예요."],["모든 패킷을 앱이 직접 받아 아주 빠르게 처리하고, 커널 도구는 포기해도 돼요.",1,"패킷 전체를 앱이 맡는 일은 커널 건너뛰기가 알맞아요."],["커널의 TCP 연결은 그대로 쓰면서 원치 않는 주소만 일찍 버리고 싶어요.",0,"커널 안에서 돌아서 TCP와 도구를 그대로 써요."]];
  const PK=[["평소 손님(주소 A)","앱까지 가요","표에 없는 주소라 <b>통과</b>해요. 커널 길을 지나 앱이 받아요."],["규칙에 걸린 주소(B)","맨 앞에서 버려요","표에 있는 주소라 <b>버려요</b>. 커널은 이 패킷이 왔는지도 몰라요."],["모양이 깨진 패킷","맨 앞에서 버려요","길이를 확인하는 단계에서 걸려 <b>버려요</b>. 깨진 패킷이 커널 길까지 가지 않아요."]];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  const tog=(i,on)=>`<button class="btn pick${on?"":" plain"}" type="button" data-act="m${i}">${SRC[i][0]} ${on?"막음":"통과"}</button>`;
  const flip=i=>S=>{ S.mk^=1<<i; };
  const nic=(x=-290,o={})=>part("fastpath3Nic","nic",x,0,{q:4,lv:[.4,.4,.4,.4],...o});
  const kern=(x,y,o={})=>part("server","kn",x,y,{h:84,m:"navy",n:3,...o});
  const wire=(a,b,t="sun",n=2,o={})=>({...link(a,b,o),flow:go2(1.6,t,n)});
  const passed=m=>SRC.reduce((a,x,i)=>a+(m>>i&1?0:x[2]),0);
  // 4, 5단계가 함께 쓰는 장면: 보내는 쪽 다섯 곳 → 프로그램 → 커널
  const table=(S,rates)=>{ const m=S.mk, ps=SRC.map((x,i)=>part("person","p"+i,-290,(i-2)*95,{m:m>>i&1?"bad":"acc"})), g=part("fastpath3Gate","gate",-60,0,{open:true}), db=part("db","map",-60,-170,{w:76,d:76,h:60,text:String(SRC.filter((_,i)=>m>>i&1).length),fs:24}), k=kern(190,0,{st:rates?(passed(m)>CAPK?"bad":passed(m)>CAPK*.75?"busy":"ok"):"ok"});
    return {B:[...ps,g,db,k],L:[...ps.map((p,i)=>under(p,rates?`${SRC[i][0]} ${mp(SRC[i][2])}`:`${SRC[i][0]} ${SRC[i][1]}`,{tone:m>>i&1?"bad":"mute"})),above(g,"프로그램",{tone:"sun"}),under(db,"표(맵)",{tone:"mute"}),above(k,rates?`받는 양 ${mp(passed(m))}`:"커널 길",{tone:rates&&passed(m)>CAPK?"bad":""})],
      W:[...ps.map((p,i)=>m>>i&1?{...link(p,g,{at:-200}),tone:"cut"}:wire(p,g,"acc",1,{at:-200})),{...link(db,g),flow:go2(2.4,"sun",1)},wire(g,k,"green",2)],V:[[-290,-200,0],[-290,200,0]]}; };
  return {id:"xdp-ebpf",title:"커널 안에서 맨 앞에서 처리(XDP/eBPF 개념)",sub:"드라이버 바로 뒤에서 패킷을 보고 일찍 결정해요.",legend:EX,key:"XDP eBPF 맵 검증기 드라이버 패킷 버리기 통과 리다이렉트",
    init:()=>({step:0,pos:1,ac:0,pg:0,mk:0,sc2:0,ans:-1,pk:0}), enter:S=>{ S.ans=-1; }, acts:{m0:flip(0),m1:flip(1),m2:flip(2),m3:flip(3),m4:flip(4),nx:S=>{ S.sc2=(S.sc2+1)%3; S.ans=-1; }},
    goals:[["XDP가 도는 자리",0],["결정 네 가지",1],["안전 검사",2],["표(맵)와 프로그램",3],["막는 쪽 예",4],["건너뛰기와 견주기",5],["한 번에 따라가기",6]],
    hud:S=>{ const s=S.step, n=SRC.filter((_,i)=>S.mk>>i&1).length;
      if(s===0) return [["고른 자리",POS[S.pos][0],0],["맞는 자리",S.pos===1?"맞아요":"아니에요",1]];
      if(s===1) return [["결정",ACT[S.ac][0],1]];
      if(s===2) return [["프로그램",PROG[S.pg][0],0],["검사",PROG[S.pg][1]?"통과":"거절",1]];
      if(s===3) return [["프로그램 버전","1 (그대로)",0],["표에 넣은 주소",n+"개",1]];
      if(s===4){ const p=passed(S.mk), wrong=SRC.filter((x,i)=>S.mk>>i&1&&!x[3]).length; return [["커널 길 받는 양",`초당 ${mp(p)}개`,1],["한계",`초당 ${mp(CAPK)}개`,0],["잘못 막은 주소",wrong+"개",wrong?1:0]]; }
      if(s===5) return [["상황",(S.sc2+1)+" / 3",0]];
      return [["패킷",PK[S.pk][0],0],["결과",PK[S.pk][1],1]]; },
    steps:[
      {n:"맨 앞",k:"직접 해보기",h:"드라이버 바로 뒤에서 봐요",
       b:`<p><b>XDP</b>는 패킷이 막 도착한 맨 앞에서 작은 프로그램으로 처리하는 방법이에요. 어느 자리에서 돌까요?</p>`,
       c:S=>ctl(picks("XDP가 도는 자리","pos",POS.map(x=>x[0]),S.pos))+`<p>${POS[S.pos][1]}</p>`,
       r:`XDP는 리눅스 커널 안에서 돌아요. 커널을 떠나는 게 아니라 커널 길의 맨 앞을 쓰는 거예요.`,
       scene:S=>{ const n=nic(-270), dr=part("pack","dr",-120,0,{w:90,d:40,h:30,m:"card",text:"드라이버",fs:15}), k=kern(60,0), a=part("chip","app",230,0,{w:72,d:72,text:"앱",fs:26,m:"sun"}), g=part("fastpath3Gate","gate",GATEX[S.pos],-125,{open:S.pos===1});
         return {B:[n,dr,k,a,g],L:[under(n,"NIC"),under(dr,"드라이버"),under(k,"커널 길"),under(a,"앱"),above(g,S.pos===1?"XDP 자리":"여긴 아니에요",{tone:S.pos===1?"ok":"bad"})],W:[wire(n,dr,"sun",2),wire(dr,k,"sun",2),wire(k,a,"sun",2)],V:[[-270,-190,60]]}; }},
      {n:"결정 넷",k:"직접 해보기",h:"프로그램이 내리는 결정은 넷이에요",
       b:`<p>프로그램은 패킷마다 하나를 정해요. <b>버리기, 통과, 되돌리기, 다른 곳으로</b>예요. 하나씩 골라 길을 따라가 봐요.</p>`,
       c:S=>ctl(picks("결정","ac",ACT.map(x=>x[0]),S.ac))+`<p>${ACT[S.ac][1]}</p>`,
       r:`한 패킷에 결정은 하나예요. 프로그램이 패킷 모양을 읽고 정해요.`,
       scene:S=>{ const a=S.ac, n=nic(-290), g=part("fastpath3Gate","gate",-100,0,{open:a!==0}), k=kern(160,-130), o=part("chip","oth",160,130,{w:72,d:72,text:"다른",fs:20,m:"violet"}), bn=part("bucket","bin",-100,150,{n:a===0?4:0});
         return {B:[n,g,bn,k,o],L:[under(n,"NIC"),above(g,"XDP "+ACT[a][0],{tone:"sun"}),under(bn,"버림",{tone:a===0?"bad":"mute"}),above(k,"커널 길",{tone:a===1?"ok":"mute"}),under(o,"다른 곳",{tone:a===3?"ok":"mute"})],W:[wire(n,g,"sun",2),a===0?wire(g,bn,"bad",2):{...link(g,bn),tone:"mute"},a===1?wire(g,k,"green",2):{...link(g,k),tone:"mute"},a===2?wire(g,n,"sun",2,{off:34}):{...link(g,n,{off:34}),tone:"mute"},a===3?wire(g,o,"acc",2):{...link(g,o),tone:"mute"}],V:[[-100,-130,100],[160,130,0]]}; }},
      {n:"안전 검사",k:"직접 해보기",h:"검사를 통과해야 올라가요",
       b:`<p>이 프로그램은 <b>eBPF</b>라고 해요. 커널에 올리기 전에 안전 검사(검증기)를 받아야 해요. 어느 프로그램이 통과할까요?</p>`,
       c:S=>ctl(picks("프로그램","pg",PROG.map(x=>x[0]),S.pg))+`<p>${PROG[S.pg][2]}</p>`,
       r:`통과한 프로그램은 커널이 빠른 기계어로 바꿔 돌려요. 검사는 올릴 때 한 번 해요.`,
       scene:S=>{ const ok=PROG[S.pg][1], d=part("doc","prog",ok?110:-280,0,{w:36,d:16,h:44,m:ok?"white":"bad"}), g=part("fastpath3Gate","gate",-80,0,{open:!!ok}), k=kern(210,0,{st:ok?"ok":"off"});
         return {B:[d,g,k],L:[under(d,"프로그램"),above(g,ok?"검사 통과":"검사 거절",{tone:ok?"ok":"bad"}),under(g,"안전 검사",{tone:"mute"}),above(k,ok?"커널이 돌려요":"올라가지 못해요",{tone:ok?"ok":"mute"})],W:[ok?wire(g,k,"green",2):wire(d,g,"bad",2)],V:[[-280,0,60],[210,0,100]]}; }},
      {n:"맵(표)",k:"직접 해보기",h:"표만 고치고 프로그램은 그대로예요",
       b:`<p>프로그램은 <b>맵</b>(표)을 읽어요. 주소를 넣고 빼도 프로그램은 그대로예요.</p>`,
       c:S=>{ const n=SRC.filter((_,i)=>S.mk>>i&1).length; return ctl(`<div class="picks">${SRC.map((x,i)=>tog(i,S.mk>>i&1)).join("")}</div>`)+`<p>표에 주소가 <b>${n}개</b>예요. 프로그램은 <b>1 그대로</b>예요.</p>`; },
       r:`표는 앱이 바깥에서 고쳐서, 멈추지 않고 규칙이 바뀌어요.`,
       scene:S=>table(S,false)},
      {n:"막는 쪽",k:"직접 해보기",h:"규칙에 걸린 주소를 일찍 버려요",legend:EX,
       b:`<p>커널 길은 초당 400만 개까지 받아요. B와 D를 막아요.</p>`,
       c:S=>{ const p=passed(S.mk), wrong=SRC.filter((x,i)=>S.mk>>i&1&&!x[3]).length; return ctl(`<div class="picks">${SRC.map((x,i)=>tog(i,S.mk>>i&1)).join("")}</div>`)+`<p><b>초당 ${mp(p)}개</b>. ${p>CAPK?"넘쳐요.":"감당해요."}${wrong?` 정상 ${wrong}개 막음.`:""}</p>`; },
       r:`맨 앞에서 버리면 커널 일이 줄어요.`,
       scene:S=>table(S,true)},
      {n:"견주기",k:"직접 해보기",h:"XDP와 건너뛰기를 견줘요",
       b:`<table class="calc"><tr><th></th><th>XDP</th><th>건너뛰기</th></tr><tr><td><b>도는 곳</b></td><td>커널 안</td><td>커널 밖 앱</td></tr><tr><td><b>커널 도구</b></td><td>그대로</td><td>못 써요</td></tr><tr><td><b>코어</b></td><td>패킷이 올 때</td><td>계속 폴링</td></tr></table>`,
       c:S=>{ const q=SCN[S.sc2], a=S.ans; return ctl(picks("어느 쪽이 알맞을까요?","ans",["XDP","커널 건너뛰기"],a)+act("nx","다음 상황",1))+`<p>${q[0]}</p><p>${a<0?"골라 보세요.":a===q[1]?`<b>맞아요.</b> ${q[2]}`:`<b>아쉬워요.</b> ${q[2]}`}</p>`; },
       scene:S=>{ const q=SCN[S.sc2], a=S.ans, n=nic(-290), g=part("fastpath3Gate","gate",-110,-125,{open:true}), k=kern(70,-125), r=part("fastpath3Ram","rg",-30,125,{w:130,n:6,fill:[1,1,0,0,0,0]}), ap=part("chip","app",260,0,{w:72,d:72,text:"앱",fs:26,m:"sun"}), good=a<0?"sun":a===q[1]?"green":"bad";
         return {B:[n,g,k,r,ap],L:[under(n,"NIC"),above(g,"XDP",{tone:a===0?(good==="bad"?"bad":"sun"):"mute"}),above(k,"커널 길",{tone:"mute"}),under(r,"건너뛰기",{tone:a===1?(good==="bad"?"bad":"sun"):"mute"}),above(ap,"앱")],W:[wire(n,g,a===0?good:"sun",2),wire(g,k,a===0?good:"sun",2),wire(k,ap,a===0?good:"sun",2),wire(n,r,a===1?good:"sun",2),wire(r,ap,a===1?good:"sun",2)],V:[[-290,0,60],[260,0,100]]}; }},
      {n:"따라가기",k:"직접 해보기",h:"세 패킷의 길을 따라가 봐요",
       b:`<p>표에는 B와 D의 주소가 들어 있고, 프로그램은 먼저 길이를 확인해요. 패킷 하나를 골라 어디까지 가는지 봐요.</p>`,
       c:S=>ctl(picks("패킷","pk",PK.map(x=>x[0]),S.pk))+`<p>${PK[S.pk][2]}</p>`,
       r:`이처럼 XDP는 원치 않는 패킷이 커널 길을 타기 전에 거르는 방어에 잘 맞아요.`,
       scene:S=>{ const drop=S.pk>0, n=nic(-290), g=part("fastpath3Gate","gate",-110,0,{open:!drop}), k=kern(90,0,{st:drop?"off":"ok"}), a=part("chip","app",250,0,{w:72,d:72,text:"앱",fs:26,m:drop?"off":"sun"}), bn=part("bucket","bin",-110,150,{n:drop?4:0});
         return {B:[n,g,k,a,bn],L:[under(n,"NIC"),above(g,drop?"XDP: 버려요":"XDP: 통과",{tone:drop?"bad":"ok"}),under(bn,"버림",{tone:drop?"bad":"mute"}),above(k,drop?"모르는 일":"커널 길",{tone:drop?"mute":""}),above(a,drop?"받지 못해요":"받아요",{tone:drop?"mute":"ok"})],W:[wire(n,g,"sun",2),drop?wire(g,bn,"bad",2):wire(g,k,"green",2),...(drop?[]:[wire(k,a,"green",2)])],V:[[-110,150,0],[250,0,100]]}; }}
    ]};
})();

const ZEROCOPY=(()=>{
  const BW=10, SZ=[64,512,1500,9000], WORK=600, GHZ=3000, FS=[["1MB",1],["10MB",10],["100MB",100],["1GB",1000]];
  const mp=v=>v>=100?`${Math.floor(v/100)}억 ${num(v%100*100)}만`:`${num(v*100)}만`;
  const budget=s=>(s+20)*8/100, cpy=s=>s/BW;
  const cyc=(s,c)=>WORK+c*s*.3;
  const PATHS=[["소켓으로 받기",[["nic","NIC"],["ram","커널 버퍼"],["ram","앱 버퍼"]],["DMA","CPU 복사"]],
    ["파일 읽어 보내기",[["db","디스크"],["ram","커널 캐시"],["ram","앱 버퍼"],["ram","소켓 버퍼"],["nic","NIC"]],["DMA","CPU 복사","CPU 복사","DMA"]],
    ["건너뛰는 길로 받기",[["nic","NIC"],["ram","앱 버퍼"]],["DMA"]]];
  const SY=[["코어 한 개만 100%","RSS","split","큐를 나눠 코어마다 맡겨요. 흐름이 쏠리면 간접 표를 고쳐요."],["패킷마다 준비 일이 커요","묶음","doc","묶어서 처리하면 준비 일을 나눠 가져요."],["커널 길 자체가 느려요","건너뛰기","bolt","XDP로 일찍 버리거나, 건너뛰기로 커널 길을 빼요."],["복사에 시간이 많이 가요","0 복사","link","복사 대신 주소만 넘기고 버퍼 주인을 정해요."]];
  const OWN_MSG=["버튼을 눌러 봐요.","NIC가 빈 칸에 써서 앱 몫이 됐어요.","빈 칸이 없어요. 앱이 칸을 돌려줘야 해요.","앱이 칸을 돌려줬어요. 이제 NIC 몫이에요.","돌려줄 칸이 없어요.","<b>NIC 몫인 칸에 앱이 써서 데이터가 깨졌어요!</b>","NIC 몫인 칸이 없어서 아무 일도 안 났어요."];
  const wire=(a,b,t="sun",n=2,o={})=>({...link(a,b,o),flow:go2(1.6,t,n)});
  const st=(i,n)=>n<3?[-150,150][i]:-270+i*(540/(n-1));
  const mk=(kind,id,x,o={})=>kind==="nic"?part("fastpath3Nic",id,x,0,{w:100,q:4,lv:[.4,.4,.4,.4],...o}):kind==="db"?part("db",id,x,0,{w:70,d:70,h:60,...o}):part("fastpath3Ram",id,x,0,{w:100,d:50,n:4,fill:[1,1,0,0],...o});
  return {id:"zero-copy",title:"복사 줄이기(0 복사)",sub:"메모리를 옮기지 않고 가리키기만 하면 시간이 줄어요.",legend:EX,key:"0 복사 zero copy DMA 포인터 대역폭 소유권 사이클",
    init:()=>({step:0,z:2,pth:0,md:0,fs:2,fm:0,own:[0,0,0,0],brk:[0,0,0,0],bad:0,msg:0,cp:2,z6:1,sy:0}), enter:S=>{ S.own=[0,0,0,0]; S.brk=[0,0,0,0]; S.bad=0; S.msg=0; },
    acts:{arrive:S=>{ const i=S.own.indexOf(0); if(i<0){ S.msg=2; return; } S.own[i]=1; S.msg=1; },
      give:S=>{ const i=S.own.indexOf(1); if(i<0){ S.msg=4; return; } S.own[i]=0; S.brk[i]=0; S.msg=3; },
      oops:S=>{ const i=S.own.indexOf(0); if(i<0){ S.msg=6; return; } S.brk[i]=1; S.bad++; S.msg=5; }},
    goals:[["복사가 먹는 시간",0],["복사 횟수 세기",1],["주소만 넘기기",2],["파일 보내기",3],["버퍼 주인 지키기",4],["줄인 사이클",5],["3장 되짚기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const z=SZ[S.z]; return [["복사 한 번",cpy(z).toFixed(1)+"ns",1],["시간 예산",budget(z).toFixed(1)+"ns",0]]; }
      if(s===1){ const p=PATHS[S.pth][2]; return [["CPU 복사",p.filter(x=>x==="CPU 복사").length+"번",1],["DMA",p.filter(x=>x==="DMA").length+"번",0]]; }
      if(s===2){ const z=SZ[S.z]; return [["넘기는 방식",S.md?"주소만":"복사",0],["걸리는 시간",(S.md?.8:cpy(z)).toFixed(1)+"ns",1]]; }
      if(s===3){ const ms=FS[S.fs][1]*.2; return [["파일",FS[S.fs][0],0],["CPU 복사 시간",S.fm?"0":ms>=1?Math.round(ms)+"ms":ms.toFixed(1)+"ms",1]]; }
      if(s===4) return [["앱 몫 칸",S.own.filter(x=>x).length+" / 4",0],["깨진 패킷",S.bad+"개",S.bad?1:0]];
      if(s===5){ const z=[64,1500,9000][S.z6], c=cyc(z,S.cp); return [["패킷당",Math.round(c)+"사이클",1],["코어 하나",`초당 ${mp(GHZ/c)}개`,1]]; }
      return [["증상",SY[S.sy][0],0],["처방",SY[S.sy][1],1]]; },
    steps:[
      {n:"복사의 값",k:"직접 해보기",h:"복사 한 번도 시간을 먹어요",
       b:`<p>메모리를 복사하는 시간은 <b>바이트 ÷ 메모리 대역폭</b>이에요. 예를 들어 코어 하나가 1나노초에 10바이트(초당 10GB)를 옮긴다고 해요.</p>`,
       c:S=>{ const z=SZ[S.z], c=cpy(z), bd=budget(z); return ctl(picks("패킷 크기","z",SZ.map(v=>v+"B"),S.z))+`<p>${z}바이트 복사는 <b>${c.toFixed(1)}ns</b>예요. 100G에서 이 크기의 시간 예산은 ${bd.toFixed(1)}ns라서 한 번에 <b>${Math.round(c/bd*100)}%</b>를 써요.</p>`; },
       r:`복사 속도는 CPU와 메모리에 따라 크게 달라요. 어느 쪽이든 복사를 줄이면 시간이 남아요.`,
       scene:S=>{ const z=SZ[S.z], c=cpy(z), bd=budget(z), rm=part("fastpath3Ram","ram",-250,0,{w:130,n:6,fill:[1,1,1,0,0,0]}), a=part("bar","bd",-40,0,{w:70,d:64,h:150,m:"sun",grow:1}), b=part("bar","cp",110,0,{w:70,d:64,h:Math.min(210,Math.max(4,150*c/bd)),m:c>bd?"bad":"acc",grow:1});
         return {B:[rm,a,b],L:[under(rm,"메모리"),above(a,`시간 예산 ${bd.toFixed(1)}ns`,{tone:"sun"}),above(b,`복사 ${c.toFixed(1)}ns`,{tone:c>bd?"bad":""})],V:[[0,0,230]]}; }},
      {n:"복사 횟수",k:"직접 해보기",h:"몇 번이나 옮겨 다닐까요?",
       b:`<p>패킷이나 파일이 지나가는 길을 골라 보세요. 메모리 사이를 <b>CPU가 옮기는 복사</b>가 몇 번인지 세어요. NIC나 디스크가 직접 쓰는 DMA는 따로 셈해요.</p>`,
       c:S=>{ const p=PATHS[S.pth][2]; return ctl(picks("길","pth",PATHS.map(x=>x[0]),S.pth))+`<p>CPU 복사 <b>${p.filter(x=>x==="CPU 복사").length}번</b>, DMA ${p.filter(x=>x==="DMA").length}번이에요.</p>`; },
       r:`CPU 복사는 코어의 시간을 먹지만 DMA는 코어가 쉬는 동안 일어나요. 그래서 CPU 복사를 줄이는 게 목표예요.`,
       scene:S=>{ const [nm,sts,hops]=PATHS[S.pth], n=sts.length, B=sts.map((s,i)=>mk(s[0],"st"+i,st(i,n),s[0]==="ram"?{fill:[1,1,i===n-1?1:0,0]}:{})), L=B.map((b,i)=>under(b,sts[i][1],{tone:"mute"})), W=[];
         hops.forEach((h,i)=>{ const cp=h==="CPU 복사"; W.push(wire(B[i],B[i+1],cp?"bad":"green",cp?3:2)); L.push(between("h"+i,B[i],B[i+1],h,{tone:cp?"bad":"ok",dy:n<4?-72:-30})); }); return {B,L,W,V:[[-300,0,60],[300,0,60]]}; }},
      {n:"가리키기",k:"직접 해보기",h:"옮기지 말고 주소만 넘겨요",
       b:`<p>패킷이 이미 메모리에 있다면, 복사하지 않고 <b>어디에 있는지 주소(포인터)</b>만 넘겨도 돼요. 주소는 8바이트뿐이에요.</p>`,
       c:S=>{ const z=SZ[S.z], c=cpy(z); return ctl(picks("넘기는 방식","md",["복사해서 넘기기","주소만 넘기기"],S.md)+picks("패킷 크기","z",SZ.map(v=>v+"B"),S.z))+`<p>${S.md?`주소 8바이트만 옮기니 약 <b>0.8ns</b>예요. 패킷이 커도 같아요.`:`${z}바이트를 통째로 옮겨 <b>${c.toFixed(1)}ns</b>가 걸려요.`}</p>`; },
       r:`주소를 넘기면 둘이 같은 메모리를 봐요. 그래서 누가 언제까지 쓰는지 약속이 꼭 필요해요.`,
       scene:S=>{ const a=part("fastpath3Ram","src",-230,0,{w:130,n:6,fill:[0,1,0,0,0,0]}), ap=part("chip","app",230,0,{w:72,d:72,text:"앱",fs:26,m:"sun"}), mid=S.md?part("pack","mid",0,0,{w:60,d:36,h:26,m:"sun",text:"주소",fs:15}):part("fastpath3Ram","mid",0,0,{w:130,n:6,fill:[0,0,1,0,0,0]});
         return {B:[a,mid,ap],L:[under(a,"NIC가 쓴 버퍼"),above(mid,S.md?"주소만":"복사본",{tone:S.md?"ok":"bad"}),above(ap,"앱")],W:[wire(a,mid,S.md?"sun":"bad",S.md?1:3),wire(mid,ap,S.md?"sun":"bad",S.md?1:3)],V:[[0,0,60]]}; }},
      {n:"파일 보내기",k:"직접 해보기",h:"파일은 복사 없이 보낼 수 있어요",legend:"막대는 10배마다 50씩 커지는 눈금이에요. 계산한 값이에요.",
       b:`<p>파일을 읽어서 소켓으로 쓰면 CPU가 두 번 복사해요. 커널에 <b>파일을 통째로 보내 달라고</b> 부탁하면 이 복사를 줄일 수 있어요.</p>`,
       c:S=>{ const [nm,mb]=FS[S.fs], ms=mb*.2; return ctl(picks("파일 크기","fs",FS.map(x=>x[0]),S.fs)+picks("보내는 방법","fm",["읽고 쓰기","커널에 부탁"],S.fm))+`<p>${S.fm?`CPU 복사는 <b>0번</b>이에요. NIC가 메모리에서 바로 가져가요.`:`${nm}를 두 번 복사하느라 CPU가 <b>${ms>=1?Math.round(ms)+"ms":ms.toFixed(1)+"ms"}</b>를 써요.`}</p>`; },
       r:`보통 이런 방법은 파일을 그대로 보낼 때 잘 맞아요. 암호화하거나 내용을 고쳐 보내면 복사가 다시 필요해요.`,
       scene:S=>{ const v=FS.map(x=>x[1]*.2), B=chart(v.map(x=>S.fm?0:(Math.log10(x)+1)*50),{x:-150,sp:100,w:60,d:60,id:"fz",lag:40,min:4,tone:i=>i===S.fs?"sun":S.fm?"green":"bad"});
         return {B,L:[...B.map((b,i)=>above(b,S.fm?"0":(v[i]>=1?Math.round(v[i])+"ms":v[i].toFixed(1)+"ms"),{tone:i===S.fs?"sun":"mute"})),...B.map((b,i)=>under(b,FS[i][0],{tone:"mute"}))],V:[[0,0,190]]}; }},
      {n:"주인 정하기",k:"직접 해보기",h:"버퍼는 한 번에 한 주인만 써요",
       b:`<p>복사 없이 같은 메모리를 쓰려면 칸마다 <b>지금 주인</b>이 누구인지 정해야 해요. 주인이 아닌 쪽은 만지면 안 돼요.</p>`,
       c:S=>ctl(act("arrive","패킷 도착")+act("give","앱이 돌려주기",1)+act("oops","NIC 몫 칸에 쓰기",1))+`<p>${OWN_MSG[S.msg]}</p>`,
       r:`NIC가 쓸 칸을 앱이 건드리면 방금 도착한 패킷과 섞여요. 그래서 돌려준 칸은 더 이상 만지지 않는 규칙을 지켜요.`,
       scene:S=>{ const n=part("fastpath3Nic","nic",-270,0,{w:100,q:4,lv:[.4,.4,.4,.4]}), rm=part("fastpath3Ram","ring",0,0,{w:200,d:60,n:4,fill:S.own.map((o,i)=>S.brk[i]?3:o?4:0)}), ap=part("chip","app",250,0,{w:72,d:72,text:"앱",fs:26,m:"sun"}), any=S.own.some(x=>x);
         return {B:[n,rm,ap],L:[under(n,"NIC"),above(rm,"남색은 NIC 몫, 초록은 앱 몫",{tone:"mute"}),above(ap,"앱")],W:[{...link(n,rm),flow:S.msg===1?go2(1,"sun",2):null},{...link(rm,ap),flow:any?go2(1.4,"green",2):null}],V:[[-270,0,60],[250,0,100]]}; }},
      {n:"줄인 사이클",k:"직접 해보기",h:"복사를 줄이면 사이클이 줄어요",legend:SIM,
       b:`<p>나머지 일이 600사이클이라고 해요. 패킷을 복사할 때마다 바이트 × 0.3사이클(3GHz에서 초당 10GB)이 더 들어요.</p>`,
       c:S=>{ const z=[64,1500,9000][S.z6], c=cyc(z,S.cp), c2=cyc(z,2); return ctl(picks("패킷 크기","z6",["64B","1,500B","9,000B"],S.z6)+picks("남은 복사 횟수","cp",["0번","1번","2번","3번"],S.cp))+`<p>패킷당 600 + ${S.cp} × ${Math.round(z*.3)} = <b>${Math.round(c)}사이클</b>, 초당 ${mp(GHZ/c)}개예요. ${S.cp===2?"기준이에요.":S.cp<2?`2번일 때보다 ${(c2/c).toFixed(1)}배 빨라요.`:`2번일 때보다 ${(c/c2).toFixed(1)}배 느려요.`}</p>`; },
       r:`작은 패킷은 복사가 싸서 이득이 작아요. 큰 패킷과 큰 파일일수록 복사를 줄이는 효과가 커요.`,
       scene:S=>{ const z=[64,1500,9000][S.z6], mx=cyc(z,3), k=170/mx, B=[], L=[]; [0,1,2,3].forEach(c=>{ const x=-180+c*120, w=part("bar","zw"+c,x,0,{w:70,d:64,h:WORK*k,m:c===S.cp?"sun":"acc",grow:1}); B.push(w); const h2=Math.max(.5,c*z*.3*k); B.push({...part("bar","zc"+c,x,0,{w:70,d:64,h:h2,m:"bad",grow:1}),z:WORK*k}); L.push(above({...w,h:WORK*k+h2},`${Math.round(cyc(z,c))}`,{tone:c===S.cp?"sun":"mute"}),under(w,`복사 ${c}번`,{tone:"mute"})); }); return {B,L,V:[[0,0,200]]}; }},
      {n:"3장 정리",k:"직접 해보기",h:"증상에 맞는 처방을 골라요",
       b:`<p>3장에서 배운 네 가지 도구예요. 겪는 증상을 고르면 어떤 도구가 먼저 어울리는지 보여 줘요.</p>`,
       c:S=>ctl(picks("증상","sy",SY.map(x=>x[0]),S.sy))+`<p><b>${SY[S.sy][1]}</b>: ${SY[S.sy][3]}</p>`,
       r:`고치면 병목이 다른 곳으로 옮겨 가요. 4장에서 병목을 찾는 법을 이어서 배워요.`,
       scene:S=>{ const y=SY[S.sy], sm=part("monitor","sym",0,-150,{icon:"x"}), T=SY.map((t,i)=>part("chip","t"+i,-225+i*150,70,{w:72,d:72,icon:t[2],text:"",m:i===S.sy?"sun":"acc",st:i===S.sy?"ok":"off"}));
         return {B:[sm,...T],L:[above(sm,y[0],{tone:"bad"}),...T.map((t,i)=>under(t,SY[i][1],{tone:i===S.sy?"sun":"mute"}))],W:[{...link(sm,T[S.sy],{turn:"y"}),flow:go2(1.6,"sun",2)}],V:[[0,-150,100],[0,200,0]]}; }}
    ]};
})();
