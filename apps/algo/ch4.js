"use strict";
/* ═════════ 4장 길과 그물 ═════════ */
// 물탱크: lv(0~1)만큼 물이 차 있어요. text는 뚜껑 위 글자
ART.algo4Tank=(w,d,h,o)=>{ const x=w/2, y=d/2, r=Math.min(w,d)*.44, lv=Math.max(0,Math.min(1,o.lv??.6)); let s=cyl(x,y,0,r+4,7,MAT.navy); if(lv>0) s+=cyl(x,y,7,r-3,Math.max(2,(h-16)*lv),MAT.acc); s+=cyl(x,y,7,r,h-7,["rgba(225,238,252,.35)","rgba(200,222,245,.32)","rgba(150,180,215,.3)"]); for(const z of [h*.35,h*.7]) s+=disc(x,y,z,r,"none",`style="fill:none;stroke:var(--outline);stroke-width:1.4;opacity:.35"`); if(o.text) s+=word(o.text,"S",x,y,h+12,o.fs||Math.min(18,r*.7),"var(--ink)"); return s; };
// 택배 트럭: m 짐칸 색
ART.algo4Truck=(w,d,h,o)=>{ const m=MAT[o.m||"acc"], wh=a=>{ const q=P(a,d,8); return `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="6.5" ry="8" style="fill:#24304a"/>`; }; let s=cube(2,2,6,w-4,d-4,5,MAT.navy)+cube(0,0,10,w*.66,d,h-10,m)+cube(w*.68,d*.06,10,w*.32,d*.88,h*.6,MAT.white)+onF(w*.73,10+h*.26,w*.22,h*.22,d*.94,"#7fb8e8")+onR(d*.2,10+h*.26,d*.6,h*.22,w,"#7fb8e8"); for(const a of [w*.16,w*.5,w*.84]) s+=wh(a); return s; };
// 할 일 카드: 앞면에 text, 윗면 동그란 표에 n(기다리는 일 수나 날수), up(0~1) 들어 올림
ART.algo4Job=(w,d,h,o)=>{ const m=MAT[o.m||"white"], z=(o.up||0)*30, fs=o.fs||18; let s=(z?onT(w*.1,d*.1,w*.8,d*.8,0,"rgba(20,30,50,.16)"):"")+cube(0,0,z,w,d,h,m)+word(String(o.text??""),"F",w/2,d,z+Math.min(h-12,h*.5+fs*.3),fs,dark(o.m)); if(o.n!==undefined) s+=cyl(w*.5,d*.45,z+h,15,5,MAT[o.nm||"navy"])+word(String(o.n),"S",w*.5,d*.45,z+h+5,19,"#fff"); return s; };
SIZE.algo4Tank=[70,70,88]; SIZE.algo4Job=[88,48,34]; SIZE.algo4Truck=[78,40,46];

const [ASTAR,TOPO,FLOW,TOUR]=(()=>{
  // 걸음 슬라이더와 재생 단추. S.ka가 지금 걸음이에요.
  const walk=(S,N,ms=60,lab="걸음")=>{ const k=Math.min(S.ka,N); return range(lab,"ka",k,0,N,1,`${k} / ${N}`,"처음","끝")+playBtn("go","재생",ms); };
  const stepUp=(S,N,inc=1)=>{ if(S.ka>=N){ S.ka=0; return; } S.ka=Math.min(N,S.ka+inc); if(S.ka>=N) return false; };
  // 받침에 맞는 조사
  const jong=w=>(w.charCodeAt(w.length-1)-0xAC00)%28>0, eul=w=>w+(jong(w)?"을":"를"), andList=a=>a.map((w,i)=>i<a.length-1?w+(a.length===2?(jong(w)?"과":"와"):","):w+(jong(w)?"이":"가")).join(" ");
  const at=(S,N)=>Math.min(S.ka,N);
  const f1=v=>Number.isInteger(Math.round(v*10)/10)?String(Math.round(v)):(Math.round(v*10)/10).toFixed(1);
  // 두 점 사이를 양 끝에서 r1, r2만큼 비켜 긋기
  const seg=(a,b,r1,r2,z=6)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1; return [[a[0]+dx/L*r1,a[1]+dy/L*r1,z],[b[0]-dx/L*r2,b[1]-dy/L*r2,z]]; };
  const tag=(id,x,y,text,o={})=>({id,x,y,z:0,dy:0,text,...o});

  /* ───────── 기존 레슨에 이어 붙이기: 그래프 돌아다니기 ───────── */
  if(KEEP["graph"]){ const L=KEEP["graph"];
    const NM=["집","공원","학교","도서관","시장","역","바다","병원","서점"];
    const E=[["집","공원"],["공원","학교"],["학교","도서관"],["도서관","바다"],["집","시장"],["공원","역"],["시장","역"],["시장","병원"],["병원","서점"],["역","서점"],["서점","바다"]];
    const nb=NM.map(n=>E.filter(e=>e.includes(n)).map(e=>NM.indexOf(e[0]===n?e[1]:e[0])).sort((a,b)=>a-b));
    const SZ=[9,100,1e4,1e6,1e8], links=nb.flat().length;
    const soc=memo(k=>{ const r=rng(50+k), N=2000, adj=Array.from({length:N},()=>[]); for(let i=0;i<N;i++) for(let j=0;j<k;j++){ let v=Math.floor(r()*N); if(v===i) v=(v+1)%N; adj[i].push(v); adj[v].push(i); }
      const dist=new Int32Array(N).fill(-1), q=[0]; dist[0]=0; for(let h=0;h<q.length;h++){ const u=q[h]; for(const v of adj[u]) if(dist[v]<0){ dist[v]=dist[u]+1; q.push(v); } }
      const lv=[]; for(const d of dist) if(d>0) lv[d-1]=(lv[d-1]||0)+1; return {lv,un:N-q.length,N}; });
    const reach=(s,k)=>1+s.lv.slice(0,k).reduce((a,b)=>a+b,0);
    const en=L.enter, ch=L.changed; L.enter=S=>{ en?.(S); if(S.step>=6) S.ka=1e9; }; L.changed=(S,k)=>{ ch?.(S,k); if(k==="fk") S.ka=1e9; };
    more(L,{init:{gv:0,gz:0,fk:2,ka:1e9},acts:{go:S=>stepUp(S,soc(S.fk).lv.length)},goals:[["표와 목록으로 적기",0],["몇 다리 건너면 닿을까",1]],steps:[
      {n:"적는 법",k:"직접 해보기",h:"컴퓨터에는 표나 목록으로 적어요",
       b:`<p>두 곳마다 칸을 두고 이어졌으면 1을 적는 <b>표(인접 행렬)</b>, 곳마다 이웃만 적는 <b>목록(인접 리스트)</b>이 있어요.</p>`,
       c:S=>{ const n=SZ[S.gz]; return ctl(picks("보기","gv",["표","목록"],S.gv)+range("동네 크기","gz",S.gz,0,4,1,big(n)+"곳","9곳","1억 곳"))+`<p>${S.gz?`곳마다 이웃이 4곳쯤이면 표는 <b>${big(n*n)}칸</b>, 목록은 <b>${big(n*4)}칸</b>이에요.`:`표는 81칸인데 1은 ${links}칸뿐이에요. 목록은 <b>${links}칸</b>이면 돼요.`} 대신 ‘둘이 이어졌나?’는 표가 한 번에 알아요.</p>`; },
       r:`이웃이 적은 그래프는 대개 목록으로 적어요. 표는 곳이 적고 선이 빽빽할 때 써요.`,
       hud:S=>{ const n=SZ[S.gz]; return [["표",big(S.gz?n*n:81)+"칸",S.gv===0],["목록",big(S.gz?n*4:links)+"칸",S.gv===1]]; },
       scene:S=>{ const B=[], list=S.gv===1; NM.forEach((n,i)=>{ B.push({id:"gh"+i,x:-300,y:-200+i*44,z:0,w:80,d:40,h:12,top:n,ts:14,tone:"dark"});
           if(!list){ B.push({id:"gc"+i,x:-200+i*44,y:-270,z:0,w:40,d:56,h:12,top:n[0],ts:16,tone:"dark"}); NM.forEach((_,j)=>{ const a=nb[i].includes(j); B.push({id:`gm${i}_${j}`,x:-200+j*44,y:-200+i*44,z:0,w:40,d:40,h:a?14:4,top:a?"1":"0",ts:a?17:12,tone:a?"acc":"",delay:(i+j)*12}); }); }
           else nb[i].forEach((j,q)=>B.push({id:`gm${i}_${j}`,x:-200+q*56,y:-200+i*44,z:0,w:50,d:40,h:14,top:NM[j],ts:12,tone:"acc",delay:q*30})); });
         return {B,L:[],V:[[200,200,0]]}; }},
      {n:"몇 다리",k:"직접 해보기",h:"몇 다리 건너면 모두에게 닿을까요?",legend:"2,000명이 무작위로 친구를 맺은 모형이에요. 실제로 계산했어요.",
       b:`<p>2,000명이 친구를 맺었어요. 나에게서 BFS를 하면 <b>몇 다리 건너</b> 닿는지 층마다 셀 수 있어요.</p>`,
       c:S=>{ const s=soc(S.fk), N=s.lv.length, k=at(S,N), got=reach(s,k); return ctl(range("평균 친구 수","fk",S.fk,2,6,1,S.fk*2+"명","4명","12명")+walk(S,N,700,"다리"))+`<p>${k?`${k}다리 안에 <b>${num(got)}명</b>(${pct(got/s.N)})에게 닿았어요.`:"아직 나 혼자예요."} ${k===N?(s.un?`${num(s.un)}명은 어떤 친구로도 이어지지 않아서 끝내 못 닿아요.`:`가장 먼 사람도 ${N}다리예요.`):""}</p>`; },
       r:`층마다 몇 배씩 불어나서, 사람이 아주 많아도 몇 다리면 거의 모두에게 닿아요.`,
       hud:S=>{ const s=soc(S.fk), k=at(S,s.lv.length); return [["닿은 사람",num(reach(s,k))+"명",1],["지금",k+"다리",0]]; },
       scene:S=>{ const s=soc(S.fk), N=s.lv.length, k=at(S,N), sp=Math.min(56,520/N), me=part("person","me",-320,0,{h:60,m:"sun"}), B=[me], Lb=[under(me,"나")];
         s.lv.forEach((c,i)=>{ if(i>=k) return; const b=part("bar","lv"+i,-230+i*sp+sp/2,0,{w:sp*.78,d:60,h:Math.max(4,c/s.N*300),m:i===k-1?"sun":"acc",grow:1}); B.push(b); if(i===k-1) Lb.push(above(b,`${i+1}다리 ${num(c)}명`,{tone:"sun"})); });
         return {B,L:Lb,V:[[-230+N*sp,0,0],[0,0,240]]}; }}
    ]});
  }

  /* ───────── 기존 레슨에 이어 붙이기: 가장 싼 길 찾기 ───────── */
  if(KEEP["path"]){ const L=KEEP["path"];
    const POS={집:[-280,-40],공원:[-110,-150],시장:[-110,80],역:[90,-150],서점:[90,80],바다:[280,-40]}, NM=Object.keys(POS), ID=n=>"w"+NM.indexOf(n);
    const NE=v=>[["공원","바다",3],["시장","공원",v],["집","시장",5],["집","공원",2],["시장","바다",7]], N4=["집","공원","시장","바다"];
    // 다익스트라: 한 번 확정하면 다시 고치지 않아요
    const dij=memo(v=>{ const E=NE(v), D={집:0}, shut=[], T=[{D:{...D},shut:[]}]; for(;;){ let u=null; for(const k in D) if(!shut.includes(k)&&(u===null||D[k]<D[u])) u=k; if(u===null) break; shut.push(u); for(const [a,b,w] of E) if(a===u&&!shut.includes(b)&&(!(b in D)||D[u]+w<D[b])) D[b]=D[u]+w; T.push({D:{...D},shut:[...shut],cur:u}); } return T; });
    // 벨만-포드: 길을 모두 한 바퀴씩 살피고, 더 고칠 게 없으면 멈춰요
    const bf=memo(v=>{ const E=NE(v), D={집:0}, T=[{D:{...D},e:-1,round:0}]; for(let r=1;r<=4;r++){ let ch=0; E.forEach(([a,b,w],i)=>{ const ok=a in D&&(!(b in D)||D[a]+w<D[b]); if(ok){ D[b]=D[a]+w; ch++; } T.push({D:{...D},e:i,round:r,ok}); }); if(!ch) break; } return T; });
    const W6=S=>[["집","공원",4],["집","시장",2],["시장","공원",1],["공원","역",5],["시장","서점",8],["서점","역",2],["역","바다",S.w],["서점","바다",6]];
    const fw=memo(w=>{ const E=W6({w}), n=6, D=NM.map((a,i)=>NM.map((b,j)=>i===j?0:Infinity)); for(const [a,b,c] of E){ const i=NM.indexOf(a), j=NM.indexOf(b); D[i][j]=D[j][i]=c; } const T=[{D:D.map(r=>[...r]),ch:[]}]; for(let k=0;k<n;k++){ const ch=[]; for(let i=0;i<n;i++) for(let j=0;j<n;j++) if(D[i][k]+D[k][j]<D[i][j]){ D[i][j]=D[i][k]+D[k][j]; ch.push(i*n+j); } T.push({D:D.map(r=>[...r]),ch}); } return T; });
    const run=S=>S.nh?bf(S.nv):dij(S.nv), real=v=>bf(v).at(-1).D.바다, mm=v=>v<0?"−"+(-v):String(v);
    const en=L.enter, ch=L.changed; L.enter=S=>{ en?.(S); if(S.step>=6) S.ka=1e9; }; L.changed=(S,k)=>{ ch?.(S,k); if(k==="nv"||k==="nh") S.ka=1e9; };
    more(L,{init:{nv:-4,nh:0,ka:1e9},acts:{go:S=>stepUp(S,S.step===6?run(S).length-1:6)},goals:[["값이 음수인 길",0],["모든 두 곳 사이를 한 표에",1]],steps:[
      {n:"빼 주는 길",k:"직접 해보기",h:"값이 음수인 길이 있으면요?",
       b:`<p>시장 → 공원은 <b>한 방향 길</b>이고, 지나면 쿠폰을 받아 값이 음수예요. 다익스트라도 맞힐까요?</p>`,
       c:S=>{ const T=run(S), N=T.length-1, k=at(S,N), s=T[k], ans=T[N].D.바다, ok=ans===real(S.nv); return ctl(`<div class="lb">시장 → 공원 길의 값</div><div class="picks">${[-5,-4,-2,0,3].map(v=>`<button type="button" data-set="nv" data-val="${v}" aria-pressed="${v===S.nv}">${mm(v)}</button>`).join("")}</div>`+picks("방법","nh",["다익스트라","벨만-포드"],S.nh)+walk(S,N,S.nh?500:900))+`<p>${k<N?(S.nh?(s.e<0?"길 5개를 차례로 한 바퀴씩 살펴요.":`${s.round}바퀴째: ${NE(S.nv)[s.e][0]} → ${NE(S.nv)[s.e][1]} 길${s.ok?"로 값을 고쳤어요.":"은 고칠 게 없어요."}`):(s.cur?`<b>${s.cur}</b>${eul(s.cur).slice(s.cur.length)} 확정했어요.`:"집에서 시작해요.")):S.nh?`${T[N].round}바퀴째에 고칠 게 없어 멈췄어요. 바다까지 <b>${ans}</b>예요. 값이 계속 주는 고리가 있어도 찾아내요.`:ok?`바다까지 <b>${ans}</b>, 맞았어요.`:`바다까지 ${ans}라고 했지만 실제로는 <b>${real(S.nv)}</b>예요. 공원을 먼저 확정해서 못 고쳤어요.`}</p>`; },
       hud:S=>{ const T=run(S), N=T.length-1, s=T[at(S,N)]; return [["바다까지",s.D.바다??"–",1],[S.nh?"살펴본 길":"확정한 곳",S.nh?Math.max(0,at(S,N))+"번":s.shut.length+" / 4",0]]; },
       scene:S=>{ const T=run(S), N=T.length-1, k=at(S,N), s=T[k], E=NE(S.nv), cur=S.nh&&s.e>=0?E[s.e]:null, bad=!S.nh&&k===N&&s.D.바다!==real(S.nv);
         const B=N4.map(n=>{ const [x,y]=POS[n]; return {id:ID(n),x:x-36,y:y-30,z:0,w:72,d:60,h:34,face:n,fs:20,top:n in s.D?mm(s.D[n]):"?",ts:24,tone:n==="바다"&&bad?"bad":n===s.cur||cur&&cur[1]===n&&s.ok?"sun":s.shut?.includes(n)?"acc":""}; });
         return {B,W:E.map(([a,b,w])=>({from:ID(a),to:ID(b),arrow:1,tone:cur&&cur[0]===a&&cur[1]===b?"sun":w<0?"bad":"solid"})),L:E.map(([a,b,w])=>{ const p=POS[a], q=POS[b]; return tag(`n${a}${b}`,p[0]+(q[0]-p[0])*.36,p[1]+(q[1]-p[1])*.36,mm(w),{tone:w<0?"bad":cur&&cur[0]===a&&cur[1]===b?"sun":""}); })}; }},
      {n:"모든 곳끼리",k:"직접 해보기",h:"모든 두 곳 사이를 한 표에 채워요",
       b:`<p>처음엔 바로 이어진 길의 값만 적어요. 그다음 한 곳씩 골라 모든 칸에 <b>‘여기를 거쳐 가면 더 싼가?’</b>를 물어요. 플로이드-워셜 방법이에요.</p>`,
       c:S=>{ const T=fw(S.w), k=at(S,6); return ctl(walk(S,6,1100,"거쳐 가 본 곳"))+`<p>${k?`<b>${NM[k-1]}</b>${eul(NM[k-1]).slice(NM[k-1].length)} 거쳐 가 보니 ${T[k].ch.length?`${T[k].ch.length/2}쌍이 더 싸졌어요.`:"더 싸진 칸이 없어요."}`:"‘–’는 아직 길을 모르는 칸이에요."} ${k===6?"이제 모든 칸이 가장 싼 값이에요.":""}</p>`; },
       r:`곳이 n개면 n × n × n번 견줘요. 곳이 수백만인 지도에는 무겁지만, 작은 표를 한 번에 채울 때는 짧고 편해요.`,
       hud:S=>{ const k=at(S,6); return [["견준 횟수",36*k+"번",0],["더 싸진 칸",fw(S.w)[k].ch.length+"칸",1]]; },
       scene:S=>{ const T=fw(S.w), k=at(S,6), s=T[k], B=[], x0=-150, y0=-150;
         NM.forEach((n,i)=>{ const via=k&&i===k-1; B.push({id:"fr"+i,x:x0-90,y:y0+i*56,z:0,w:80,d:50,h:12,top:n,ts:15,tone:via?"sun":"dark"},{id:"fc"+i,x:x0+i*56,y:y0-76,z:0,w:50,d:66,h:12,top:n[0],ts:17,tone:via?"sun":"dark"});
           NM.forEach((_,j)=>{ const v=s.D[i][j], hot=s.ch.includes(i*6+j); B.push({id:`fd${i}_${j}`,x:x0+j*56,y:y0+i*56,z:0,w:50,d:50,h:i===j?4:hot?22:10,top:v===Infinity?"–":String(v),ts:18,tone:hot?"sun":i===j?"ghost":v===Infinity?"":(via&&(i===k-1||j===k-1))?"acc":""}); }); });
         return {B,L:[]}; }}
    ]});
  }

  /* ═════════ A*: 목표를 보며 찾기 ═════════ */
  const astar=(()=>{
    const W=16, H=10, MAPS={
      open:["................","................","................",".............G..","................","..S.............","................","................","................","................"],
      wall:["................","........#.......","........#.......","........#....G..","........#.......","..S.....#.......","........#.......","........#.......","........#.......","................"],
      cup:["................","................","......#####.....","..........#..G..","..........#.....","..S.......#.....","..........#.....","......#####.....","................","................"],
      swamp:["................","................","......~~~~......","......~~~~...G..","......~~~~......","..S...~~~~......","......~~~~......","......~~~~......","................","................"]};
    const D4=[[0,1],[-1,0],[1,0],[0,-1]], D8=[...D4,[-1,1],[1,1],[1,-1],[-1,-1]];
    const est=(h,dx,dy)=>h==="man"?dx+dy:h==="euc"?Math.hypot(dx,dy):h==="oct"?Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy):0;
    // f = 온 값 + wt × 어림이 가장 작은 칸부터 확정해요. 같으면 목표에 가까운 칸, 그다음 늦게 들어온 칸
    const run=memo((mk,h,wt,dg,sw)=>{
      const M=MAPS[mk], ch=i=>M[Math.floor(i/W)][i%W], N=W*H; let s=0, g=0; for(let i=0;i<N;i++){ if(ch(i)==="S") s=i; if(ch(i)==="G") g=i; }
      const cost=i=>ch(i)==="#"?Infinity:ch(i)==="~"?sw:1, hv=i=>wt*est(h,Math.abs(i%W-g%W),Math.abs(Math.floor(i/W)-Math.floor(g/W)));
      const G={[s]:0}, par={}, openT={[s]:0}, closeT={}, order=[], open=[{i:s,f:hv(s),h:hv(s),o:0}]; let o=0;
      while(open.length){
        let b=0; for(let j=1;j<open.length;j++){ const e=open[j], c=open[b]; if(e.f<c.f-1e-9||Math.abs(e.f-c.f)<1e-9&&(e.h<c.h-1e-9||Math.abs(e.h-c.h)<1e-9&&e.o>c.o)) b=j; }
        const u=open.splice(b,1)[0].i; if(u in closeT) continue; closeT[u]=order.length; order.push(u); if(u===g) break;
        const r=Math.floor(u/W), c=u%W;
        for(const [dr,dc] of dg?D8:D4){ const R=r+dr, C=c+dc; if(R<0||R>=H||C<0||C>=W) continue; const v=R*W+C; if(cost(v)===Infinity||v in closeT) continue; if(dr&&dc&&(cost(r*W+C)===Infinity||cost(R*W+c)===Infinity)) continue;
          const d=G[u]+cost(v)*(dr&&dc?Math.SQRT2:1); if(!(v in G)||d<G[v]-1e-9){ G[v]=d; par[v]=u; if(!(v in openT)) openT[v]=order.length; open.push({i:v,f:d+hv(v),h:hv(v),o:++o}); } }
      }
      const path=[]; if(g in closeT) for(let x=g;x!==undefined;x=par[x]) path.unshift(x);
      return {s,g,order,openT,closeT,path,cost:G[g],n:order.length,swamp:path.filter(i=>ch(i)==="~").length};
    });
    const view=(r,k,mk)=>{ const on=new Set(k>=r.n?r.path:[]); return MAPS[mk].map((row,y)=>[...row].map((c,x)=>{ const i=y*W+x; if("SG#".includes(c)) return c; if(on.has(i)) return "*"; if(c==="~") return "~"; if(r.closeT[i]<k) return "o"; return r.openT[i]!==undefined&&r.openT[i]<=k?"+":"."; }).join("")); };
    const stat=(r,k)=>{ let seen=0, wait=0; for(const i in r.openT){ if(r.closeT[i]<k) seen++; else if(r.openT[i]<=k) wait++; } return {seen,wait}; };
    const board=(id,cx,cy,r,k,mk,cw=26)=>part("boardO",id,cx,cy,{w:W*cw,d:H*cw,h:20,v:view(r,k,mk)});
    // 늪(가로 6~9칸, 세로 2~7줄) 가운데에 붙이는 이름표
    const swampTag=t=>({id:"swl",x:-W*13+8*26,y:-H*13+5*26,z:30,dy:0,text:t,tone:"sun"});
    const far=(r,i)=>Math.abs(i%W-r.g%W)+Math.abs(Math.floor(i/W)-Math.floor(r.g/W));
    const MK=["open","wall","cup"], WT=[1,1.5,2,5];
    const LEG="파란 칸은 들른 칸, 보라 칸은 줄 서서 기다리는 칸, 노란 칸은 찾은 길이에요. 실제로 계산했어요.";
    const runs=[S=>run("open","zero",1,0,3),null,S=>{ const a=run(MK[S.mp],"zero",1,0,3), b=run(MK[S.mp],"man",1,0,3); return {n:Math.max(a.n,b.n)}; },S=>run("swamp","man",WT[S.wt],0,3),S=>run("wall",S.hk2?"oct":"man",1,S.dg,3),S=>run("swamp","man",1,0,S.sw)];
    const one=(S,i)=>{ const r=runs[i](S), k=at(S,r.n); return {r,k,...stat(r,k)}; };
    const L={id:"astar",title:"목표를 보며 찾기",sub:"남은 거리를 어림하면 길찾기가 덜 헤매요.",legend:LEG,key:"A* 에이스타 휴리스틱 어림 맨해튼 거리 다익스트라 길찾기 가중 A*",
      init:()=>({step:0,ka:1e9,hk:2,mp:1,wt:0,dh:2,dg:1,hk2:0,sw:3}),
      enter:S=>{ S.ka=1e9; }, changed:(S,k)=>{ if(k==="dh"){ S.dg=S.dh>>1; S.hk2=S.dh&1; } if(k!=="ka") S.ka=1e9; },
      acts:{go:S=>{ const f=runs[S.step]; return f?stepUp(S,f(S).n):false; }},
      goals:[["다익스트라는 사방으로 퍼져요",0],["남은 거리 어림하기",1],["다익스트라와 A* 겨루기",2],["어림을 부풀리면",3],["대각선으로 움직이기",4],["땅마다 다른 값",5],["어디에 쓰일까",6]],
      hud:S=>{ const s=S.step;
        if(s===1){ const r=run("wall","zero",1,0,3); return [["출발의 어림",f1(est(["zero","euc","man"][S.hk],11,2))+"칸",1],["실제 거리",r.cost+"칸",0]]; }
        if(s===2){ const a=run(MK[S.mp],"zero",1,0,3), b=run(MK[S.mp],"man",1,0,3), k=at(S,Math.max(a.n,b.n)); return [["다익스트라",Math.min(k,a.n)+"칸",0],["A*",Math.min(k,b.n)+"칸",1]]; }
        if(s===6) return [["길의 길이",run("cup","man",1,0,3).cost+"칸",0]];
        const o=one(S,s); if(s===0){ const back=o.r.order.slice(0,o.k).filter(i=>far(o.r,i)>far(o.r,o.r.s)).length; return [["들른 칸",o.seen+"칸",1],["줄 선 칸",o.wait+"칸",0],["헛걸음",back+"칸",0]]; }
        return [["들른 칸",o.seen+"칸",1],["길의 값",o.k>=o.r.n?f1(o.r.cost):"–",0]]; },
      steps:[
        {n:"넓게 퍼짐",k:"직접 해보기",h:"다익스트라는 사방으로 퍼져요",
         b:`<p>다익스트라는 도착이 어느 쪽인지 몰라요. 그래서 물결처럼 <b>모든 방향으로 똑같이</b> 퍼지다가, 도착에 닿아야 멈춰요.</p>`,
         c:S=>{ const o=one(S,0), back=o.r.order.slice(0,o.k).filter(i=>far(o.r,i)>far(o.r,o.r.s)).length; return ctl(walk(S,o.r.n,40))+`<p>${o.k?`${o.seen}칸을 들렀어요. 그중 <b>${back}칸</b>은 출발보다도 도착에서 먼 칸이에요.`:"출발 칸 하나만 줄에 서 있어요."} ${o.k>=o.r.n?`길은 ${o.r.cost}칸이면 되는데 말이에요.`:""}</p>`; },
         r:`지도가 넓을수록 헛걸음이 크게 늘어요. 서울에서 부산 가는 길을 찾는데 강원도까지 뒤지는 셈이에요.`,
         scene:S=>{ const o=one(S,0), b=board("bd",0,0,o.r,o.k,"open"); return {B:[b],L:[under(b,"다익스트라")]}; }},
        {n:"어림 계산",k:"직접 해보기",h:"남은 거리를 미리 셀 수 있어요",legend:"기둥 높이가 그 칸에서 도착까지의 어림이에요. 실제로 계산했어요.",
         b:`<p>벽을 몰라도 <b>남은 거리의 어림</b>은 바로 셀 수 있어요. 가로·세로 칸 수를 더하거나, 곧은 줄의 길이를 재요. 이 어림을 <b>휴리스틱</b>이라고 해요.</p>`,
         c:S=>{ const H3=["zero","euc","man"], rows=H3.map((h,i)=>{ const t=[["안 셈","곧은 줄","가로 + 세로"][i],f1(est(h,11,2))+"칸",run("wall",h,1,0,3).n+"칸"]; return i===S.hk?t.map(x=>`<b>${x}</b>`):t; }); return ctl(picks("세는 법","hk",["안 셈","곧은 줄","가로 + 세로"],S.hk))+table(["세는 법","출발의 어림","A*가 들른 칸"],rows)+`<p>실제 거리는 벽을 돌아 ${run("wall","zero",1,0,3).cost}칸이에요. 어림이 실제를 넘지 않으면서 <b>가까울수록</b> 덜 들러요.</p>`; },
         scene:S=>{ const h=["zero","euc","man"][S.hk], M=MAPS.wall, B=[], cw=26; let sb, gb; M.forEach((row,y)=>[...row].forEach((c,x)=>{ const v=est(h,Math.abs(x-13),Math.abs(y-3)), b={id:"e"+(y*W+x),x:-W*cw/2+x*cw,y:-H*cw/2+y*cw,z:0,w:cw-3,d:cw-3,h:c==="#"?30:3+v*3.4,tone:c==="#"?"dark":"SG".includes(c)?"sun":v<5?"acc":"",delay:(x+y)*10}; B.push(b); if(c==="S") sb=b; if(c==="G") gb=b; })); return {B,L:[above(sb,"출발"),above(gb,"도착",{tone:"sun"})]}; }},
        {n:"겨루기",k:"직접 해보기",h:"같은 지도, 다른 길찾기",
         b:`<p>왼쪽은 다익스트라, 오른쪽은 <b>A*</b>예요. A*는 ‘온 값 + 남은 어림’이 가장 작은 칸부터 들러요.</p>`,
         c:S=>{ const mk=MK[S.mp], a=run(mk,"zero",1,0,3), b=run(mk,"man",1,0,3), N=Math.max(a.n,b.n), k=at(S,N); return ctl(picks("지도","mp",["빈 땅","벽","ㄷ자 벽"],S.mp)+GAP+walk(S,N,40))+`<p>${k>=N?`다익스트라 ${a.n}칸, A* <b>${b.n}칸</b>(길이는 둘 다 ${b.cost}칸). ${S.mp===2?"A*도 ㄷ자 안에 갇혔다 나오느라 헤맸어요.":`A*가 ${pct(1-b.n/a.n)} 덜 들렀어요.`}`:k>=b.n?"A*는 벌써 도착했어요.":"둘이 한 칸씩 함께 들러요."}</p>`; },
         r:`어림이 실제를 넘지 않으면 A*의 길도 가장 짧아요. 덜 들를 뿐이에요.`,
         scene:S=>{ const mk=MK[S.mp], a=run(mk,"zero",1,0,3), b=run(mk,"man",1,0,3), k=at(S,Math.max(a.n,b.n)), x=board("bx",-150,150,a,k,mk,20), y=board("by",150,-150,b,k,mk,20); return {B:[x,y],L:[under(x,`다익스트라 ${Math.min(k,a.n)}칸`),under(y,`A* ${Math.min(k,b.n)}칸`,{tone:k>=b.n?"sun":"mute"})]}; }},
        {n:"너무 크면",k:"직접 해보기",h:"어림을 부풀리면 빨라지지만",
         b:`<p>어림에 2나 5를 곱하면 A*는 목표 쪽으로 더 서둘러요. 가운데 <b>늪</b>은 한 칸에 3이 들어요.</p>`,
         c:S=>{ const o=one(S,3), opt=run("swamp","man",1,0,3).cost; return ctl(picks("어림에 곱하는 수","wt",["×1","×1.5","×2","×5"],S.wt)+GAP+walk(S,o.r.n,50))+`<p>${o.k>=o.r.n?`들른 칸 ${o.r.n}, 길의 값 ${f1(o.r.cost)}. ${o.r.cost>opt?`가장 싼 길보다 <b>${f1(o.r.cost-opt)} 비싸요.</b> 서두르다 늪으로 곧장 들어갔어요.`:"가장 싼 길 그대로예요."}`:"끝까지 움직여 보세요."}</p>`; },
         r:`그럭저럭 좋은 길을 빨리 원할 때 일부러 부풀리기도 해요(가중 A*).`,
         scene:S=>{ const o=one(S,3), b=board("bd",0,0,o.r,o.k,"swamp"); return {B:[b],L:[under(b,`어림 ×${WT[S.wt]}`),swampTag("늪 한 칸 = 3")]}; }},
        {n:"대각선",k:"직접 해보기",h:"비스듬히 가면 어림도 바꿔야 해요",
         b:`<p>대각선 한 칸은 약 <b>1.4</b>예요. 8방향이면 ‘가로 + 세로’ 어림이 실제보다 커질 수 있어요. <b>대각 거리</b>는 긴 쪽 + 0.4 × 짧은 쪽이에요.</p>`,
         c:S=>{ const o=one(S,4), opt=run("wall","zero",1,S.dg,3).cost, bad=o.r.cost>opt+1e-6; return ctl(picks("움직임 · 어림","dh",["4방향 · 가로+세로","4방향 · 대각 거리","8방향 · 가로+세로","8방향 · 대각 거리"],S.dh)+walk(S,o.r.n,50))+`<p>들른 칸 ${o.r.n}, 길의 값 ${f1(o.r.cost)}${bad?`(가장 싼 값 ${f1(opt)})`:""}. ${S.dg?(S.hk2?"8방향에 딱 맞는 어림이에요.":bad?"어림이 실제보다 커서 놓쳤어요.":"이번엔 맞혔지만 실제보다 큰 어림이에요."):(S.hk2?"실제보다 작은 어림이라 더 들러요.":"4방향에 딱 맞는 어림이에요.")}</p>`; },
         scene:S=>{ const o=one(S,4), b=board("bd",0,0,o.r,o.k,"wall"); return {B:[b],L:[under(b,`${S.dg?"8":"4"}방향 · 길의 값 ${o.k>=o.r.n?f1(o.r.cost):"?"}`)]}; }},
        {n:"다른 땅",k:"직접 해보기",h:"늪이 비싸면 돌아가요",
         b:`<p>늪 한 칸의 값을 바꿔 보세요. A*는 값을 더해 가며 견주니까 땅마다 값이 달라도 돼요.</p>`,
         c:S=>{ const o=one(S,5); return ctl(range("늪 한 칸의 값","sw",S.sw,1,6,1,S.sw,"들판과 같음","아주 비쌈")+walk(S,o.r.n,50))+`<p>${o.r.swamp?`늪 ${o.r.swamp}칸을 지나요`:"늪을 돌아가요"}. 길의 값 <b>${o.r.cost}</b>, 들른 칸 ${o.r.n}.${S.sw===2?" 지나든 돌든 같아요.":""}</p>`; },
         r:`어림은 가장 싼 땅(1)을 기준으로 세요. 고속도로처럼 더 싼 칸이 있으면 어림도 줄여요.`,
         scene:S=>{ const o=one(S,5), b=board("bd",0,0,o.r,o.k,"swamp"); return {B:[b],L:[under(b,o.r.swamp?"늪을 지나요":"늪을 돌아가요"),swampTag(`늪 한 칸 = ${S.sw}`)]}; }},
        {n:"게임과 지도",k:"개념",h:"어디에 쓰일까요?",legend:"ㄷ자 벽을 돌아가는 A*의 길이에요.",
         b:`<p>게임 캐릭터가 벽을 돌아 목표로 걸어가는 길을 이렇게 찾아요. 지도를 칸 대신 <b>걸을 수 있는 면</b>으로 나눠 두기도 해요.</p><p>도로가 수백만 개인 지도 앱은 A*에 더해 <b>미리 계산해 둔 정보</b>를 함께 써서 훨씬 빨리 찾아요.</p>`,
         r:`캐릭터가 아주 많으면 칸을 크게 묶어서 먼저 찾고, 가까운 데만 자세히 다듬기도 해요.`,
         scene:()=>{ const r=run("cup","man",1,0,3), b=board("bd",0,0,r,1e9,"cup"), cw=26, hero=part("person","hero",-W*cw/2+2*cw+cw/2,-H*cw/2+5*cw+cw/2,{z:12,h:48,m:"sun"}), ph=part("phone","ph",300,-60,{icon:"globe",h:96,w:50}); return {B:[b,hero,ph],L:[above(hero,"캐릭터",{dy:-30}),under(ph,"지도 앱")]}; }}
      ]};
    return L;
  })();

  /* ═════════ 위상 정렬: 먼저 할 일부터 ═════════ */
  const topo=(()=>{
    const T=["기획","이야기","그림","코드","소리","맵","시험","출시"], D0=[2,2,4,5,3,3,2,1];
    const E0=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,5],[3,6],[4,6],[5,6],[6,7]], BACK=[6,3];
    const XY=[[-300,0],[-150,-140],[-150,0],[-150,140],[0,-140],[0,0],[150,0],[300,0]];
    const edges=cy=>cy?[...E0,BACK]:E0;
    const kahn=memo((cy,rl)=>{ const E=edges(cy), deg=T.map((_,i)=>E.filter(e=>e[1]===i).length), out=[]; let ready=T.map((_,i)=>i).filter(i=>!deg[i]); const rec=[{deg:[...deg],out:[],ready:[...ready]}];
      while(ready.length){ let j=0; ready.forEach((v,q)=>{ const u=ready[j]; if(rl===1&&T[v].localeCompare(T[u],"ko")<0||rl===2&&D0[v]<D0[u]) j=q; }); const u=ready.splice(j,1)[0]; out.push(u); for(const [a,b] of E) if(a===u){ deg[b]--; if(!deg[b]) ready.push(b); } rec.push({deg:[...deg],out:[...out],ready:[...ready],pick:u}); }
      return rec; });
    const ways=memo(cy=>{ const pre=T.map((_,i)=>edges(cy).filter(e=>e[1]===i).reduce((m,e)=>m|1<<e[0],0)), memo2=new Map(), go=m=>{ if(m===255) return 1; if(memo2.has(m)) return memo2.get(m); let s=0; for(let i=0;i<8;i++) if(!(m>>i&1)&&(pre[i]&m)===pre[i]) s+=go(m|1<<i); memo2.set(m,s); return s; }; return go(0); });
    // 고리 위의 일: 남은 일 가운데 자기에게 되돌아오는 일
    const loop=left=>{ const E=edges(1).filter(([a,b])=>left.includes(a)&&left.includes(b)); return left.filter(s=>{ const seen=new Set(), st=[s]; while(st.length){ const u=st.pop(); for(const [a,b] of E) if(a===u){ if(b===s) return true; if(!seen.has(b)){ seen.add(b); st.push(b); } } } return false; }); };
    const ord=kahn(0,0).at(-1).out;
    const cpm=memo(cd=>{ const d=[...D0]; d[3]=cd; const ES=Array(8).fill(0), EF=Array(8).fill(0); for(const u of ord){ EF[u]=ES[u]+d[u]; for(const [a,b] of E0) if(a===u) ES[b]=Math.max(ES[b],EF[u]); } const total=Math.max(...EF), LF=Array(8).fill(total); for(const u of [...ord].reverse()) for(const [a,b] of E0) if(a===u) LF[u]=Math.min(LF[u],LF[b]-d[b]); const slack=T.map((_,i)=>LF[i]-EF[i]), crit=[ord[0]]; for(;;){ const u=crit.at(-1), v=E0.find(([a,b])=>a===u&&!slack[b]&&ES[b]===EF[u]); if(!v) break; crit.push(v[1]); } return {d,ES,EF,slack,crit,total}; });
    const tail=memo(i=>D0[i]+Math.max(0,...E0.filter(e=>e[0]===i).map(e=>tail(e[1]))));
    const sched=memo(wk=>{ const fin=Array(8).fill(Infinity), st=Array(8).fill(-1), who=Array(8).fill(-1), busy=Array(wk).fill(0); for(let t=0;t<60&&fin.some(f=>f===Infinity);t++){ const ready=T.map((_,i)=>i).filter(i=>st[i]<0&&E0.every(([a,b])=>b!==i||fin[a]<=t)).sort((a,b)=>tail(b)-tail(a)); for(let w=0;w<wk;w++) if(busy[w]<=t&&ready.length){ const u=ready.shift(); st[u]=t; fin[u]=t+D0[u]; who[u]=w; busy[w]=fin[u]; } } return {st,fin,who,end:Math.max(...fin)}; });
    const card=(i,x,y,o={})=>part("algo4Job","t"+i,x,y,{text:T[i],...o});
    const arrow=(a,b,o={})=>({p:seg(a,b,46,50,4),arrow:1,tone:"road",...o});
    // 위상 정렬 장면: 꺼낸 일은 아래 줄로 내려가요
    const kScene=(S,rec,cy)=>{ const N=rec.length-1, k=at(S,N), st=rec[k], E=edges(cy), left=T.map((_,i)=>i).filter(i=>!st.out.includes(i)), stuck=k===N&&left.length?loop(left):[];
      const B=T.map((_,i)=>{ const j=st.out.indexOf(i); if(j>=0) return card(i,-273+j*78,240,{w:72,m:"acc",n:j+1,nm:"sun",h:26,fs:17}); const rd=st.ready.includes(i); return card(i,...XY[i],{m:rd?"sun":stuck.includes(i)?"bad":k===N&&left.length?"steel":"white",n:st.deg[i],nm:st.deg[i]?"navy":"green",up:rd?.6:0}); });
      const W=E.filter(([a,b])=>left.includes(a)&&left.includes(b)).map(([a,b])=>arrow(XY[a],XY[b],{tone:a===6&&b===3?"bad":"road"}));
      const pad=part("pad","row",0,240,{w:660,d:66,h:4}); return {B:[pad,...B],W,L:[under(pad,"일하는 순서")]}; };
    const cnt=["","",""];
    const L={id:"topo",title:"먼저 할 일부터",sub:"앞서야 할 일이 있을 때 순서를 정해요.",legend:"카드 위 동그라미는 아직 기다리는 일의 수예요. 실제로 계산했어요.",key:"위상 정렬 DAG 선후 관계 진입 차수 칸 알고리즘 주공정 크리티컬 패스 빌드",
      init:()=>({step:0,ka:1e9,tp:5,cy:1,rl:0,cd:5,wk:2,sc:0,b0:0,b1:0,b2:0}),
      enter:S=>{ S.ka=S.step===1?0:1e9; }, changed:(S,k)=>{ if(k!=="ka") S.ka=S.step===5?0:1e9; },
      acts:{go:S=>stepUp(S,S.step===5?sched(S.wk).end:kahn(S.step===2?S.cy:0,S.step===3?S.rl:0).length-1), bump:S=>{ S["b"+S.sc]=(S["b"+S.sc]+1)%6; }},
      goals:[["먼저 끝내야 할 일",0],["하나씩 빼는 위상 정렬",1],["서로 기다리는 고리",2],["맞는 순서는 여럿",3],["가장 긴 줄이 기간을 정해요",4],["여럿이 나눠 하기",5],["표 계산과 빌드",6]],
      hud:S=>{ const s=S.step; if(s===0){ return [["고른 일",T[S.tp],1]]; }
        if(s<=3){ const rec=kahn(s===2?S.cy:0,s===3?S.rl:0), N=rec.length-1, st=rec[at(S,N)]; return s===3?[["꺼낸 일",st.out.length+" / 8",0],["맞는 순서",num(ways(0))+"가지",1]]:[["꺼낸 일",st.out.length+" / 8",1],["할 수 있는 일",st.ready.length+"개",0]]; }
        if(s===4){ const c=cpm(S.cd); return [["전체",c.total+"일",1],["코드의 여유",c.slack[3]+"일",0]]; }
        if(s===5){ const r=sched(S.wk); return [["끝나는 날",r.end+"일",1],["오늘",at(S,r.end)+"일째",0]]; }
        return [["다시 계산할 칸",SHEET.down[S.sc].length+"칸",1]]; },
      steps:[
        {n:"앞서야 할 일",k:"직접 해보기",h:"순서가 정해진 일이 있어요",legend:"화살표는 ‘먼저 끝내야 하는 일 → 그다음 일’이에요.",
         b:`<p>작은 게임을 만들어요. 그림이 있어야 맵을 만들고, 코드가 있어야 시험해요. 화살표는 <b>먼저 끝내야 하는 순서</b>예요. 일을 하나 골라 보세요.</p>`,
         c:S=>{ const up=[], dn=[], walkE=(s,f,o)=>{ for(const [a,b] of E0){ const [x,y]=f?[a,b]:[b,a]; if(x===s&&!o.includes(y)){ o.push(y); walkE(y,f,o); } } }; walkE(S.tp,0,up); walkE(S.tp,1,dn); up.sort((a,b)=>a-b); dn.sort((a,b)=>a-b); return ctl(picks("일","tp",T,S.tp))+`<p><b>${T[S.tp]}</b> 전에 끝내야 할 일: ${up.length?up.map(i=>T[i]).join(", "):"없어요"}.<br>이 일을 기다리는 일: ${dn.length?dn.map(i=>T[i]).join(", "):"없어요"}.</p>`; },
         scene:S=>{ const up=[], dn=[], walkE=(s,f,o)=>{ for(const [a,b] of E0){ const [x,y]=f?[a,b]:[b,a]; if(x===s&&!o.includes(y)){ o.push(y); walkE(y,f,o); } } }; walkE(S.tp,0,up); walkE(S.tp,1,dn); const near=[S.tp,...up];
           return {B:T.map((_,i)=>card(i,...XY[i],{m:i===S.tp?"sun":up.includes(i)?"acc":dn.includes(i)?"green":"white",hit:["tp",i]})),W:E0.map(([a,b])=>arrow(XY[a],XY[b],near.includes(a)&&near.includes(b)?{tone:"sun",flow:go2(1.6)}:{})),L:[]}; }},
        {n:"하나씩 빼기",k:"직접 해보기",h:"기다릴 일이 없는 것부터 꺼내요",
         b:`<p>동그라미가 <b>0</b>인 일을 꺼내고, 그 일에서 나가는 화살표를 지워요. 그러면 새로 0이 되는 일이 생겨요. 이걸 <b>위상 정렬</b>이라고 해요.</p>`,
         c:S=>{ const rec=kahn(0,0), N=rec.length-1, k=at(S,N), st=rec[k]; return ctl(walk(S,N,900))+`<p>${k?`${josa(T[st.pick],"을","를")} 꺼냈어요. ${k<N?`지금 할 수 있는 일: <b>${st.ready.map(i=>T[i]).join(", ")}</b>`:"모두 꺼냈어요. 아래 줄이 일하는 순서예요."}`:"기다리는 일이 0개인 건 기획뿐이라 기획부터 해요."}</p>`; },
         scene:S=>kScene(S,kahn(0,0),0)},
        {n:"돌고 돌면",k:"직접 해보기",h:"서로 기다리면 끝나지 않아요",
         b:`<p>시험에서 문제를 찾으면 코드를 다시 고치고 싶어요. 그렇다고 <b>시험 → 코드</b> 화살표를 그리면 둘이 서로를 기다려요.</p>`,
         c:S=>{ const rec=kahn(S.cy,0), N=rec.length-1, k=at(S,N), left=8-rec[k].out.length, lp=loop(T.map((_,i)=>i).filter(i=>!rec[N].out.includes(i))); return ctl(picks("화살표","cy",["그리지 않기","시험 → 코드 더하기"],S.cy)+walk(S,N,800))+`<p>${k<N?(k?`${k}개를 꺼냈어요.`:"기획부터 꺼내 보세요."):left?`꺼낼 일이 없는데 ${left}개가 남았어요. <b>${andList(lp.map(i=>T[i]))}</b> 서로를 기다리는 <b>고리</b>예요.`:"고리가 없어서 모두 꺼냈어요."}</p>`; },
         r:`위상 정렬은 고리가 없는 방향 그래프(DAG)에서만 돼요. 그래서 고리 찾기에도 써요.`,
         scene:S=>kScene(S,kahn(S.cy,0),S.cy)},
        {n:"여러 답",k:"직접 해보기",h:"맞는 순서는 하나가 아니에요",
         b:`<p>할 수 있는 일이 여럿이면 무엇부터 꺼내도 돼요. 고르는 규칙을 바꾸면 순서도 바뀌지만, 모두 <b>화살표를 어기지 않는</b> 순서예요.</p>`,
         c:S=>{ const rec=kahn(0,S.rl), N=rec.length-1; return ctl(picks("고르는 규칙","rl",["먼저 된 것","가나다순","짧은 일부터"],S.rl)+GAP+walk(S,N,700))+`<p>이 일들로 만들 수 있는 맞는 순서는 모두 <b>${num(ways(0))}가지</b>예요. 8개를 아무렇게나 세우는 ${num(40320)}가지 가운데 일부예요.</p>`; },
         scene:S=>kScene(S,kahn(0,S.rl),0)},
        {n:"가장 긴 줄",k:"직접 해보기",h:"전체 기간은 가장 긴 줄이 정해요",legend:"카드 위 동그라미는 그 일에 걸리는 날이에요. 실제로 계산했어요.",
         b:`<p>일손이 넉넉해서 여러 일을 함께 해도, <b>이어진 일의 가장 긴 줄</b>보다 빨리 끝낼 수는 없어요. 코드에 걸리는 날을 바꿔 보세요.</p>`,
         c:S=>{ const c=cpm(S.cd); return ctl(range("코드에 걸리는 날","cd",S.cd,2,9,1,S.cd+"일","2일","9일"))+`<p>가장 긴 줄은 ${c.crit.map(i=>T[i]).join(" → ")}, <b>${c.total}일</b>이에요. ${c.slack[3]?`코드는 ${c.slack[3]}일 늦어져도 전체 날짜는 그대로예요.`:"이제 코드가 하루 늦으면 전체도 하루 늦어요."}</p>`; },
         r:`이 줄을 주공정(크리티컬 패스)이라고 해요. 일정을 당기려면 이 줄 위의 일을 줄여야 해요.`,
         scene:S=>{ const c=cpm(S.cd), on=(a,b)=>c.crit.includes(a)&&c.crit.includes(b)&&c.crit.indexOf(b)===c.crit.indexOf(a)+1, B=T.map((_,i)=>card(i,...XY[i],{m:c.crit.includes(i)?"sun":"white",n:c.d[i],nm:c.crit.includes(i)?"bad":"navy",h:18+c.d[i]*6})); return {B,W:E0.map(([a,b])=>arrow(XY[a],XY[b],on(a,b)?{tone:"sun",flow:go2(1.4)}:{})),L:[above(B[7],`${c.total}일째 끝`,{tone:"sun"}),above(B[3],c.slack[3]?`여유 ${c.slack[3]}일`:"여유 없음",{tone:c.slack[3]?"ok":"bad"})]}; }},
        {n:"나눠 하기",k:"직접 해보기",h:"사람이 늘면 얼마나 빨라질까요?",legend:"막대 하나가 일 하나, 가로 한 칸이 하루예요. 실제로 계산했어요.",
         b:`<p>한 사람은 한 번에 한 일만 해요. 할 수 있는 일 가운데 <b>뒤에 남은 줄이 긴 일</b>부터 맡겨요.</p>`,
         c:S=>{ const r=sched(S.wk); return ctl(range("일하는 사람","wk",S.wk,1,4,1,S.wk+"명","1명","4명")+walk(S,r.end,260,"날짜"))+`<p>${S.wk}명이면 <b>${r.end}일</b>이 걸려요. ${S.wk===1?"모든 일을 더한 날수예요.":r.end===cpm(5).total?`가장 긴 줄(${cpm(5).total}일)보다 빨라질 수는 없어요.`:"아직 사람이 모자라 기다리는 일이 있어요."}</p>`; },
         r:`사람이 두 배여도 두 배 빨라지지 않아요. 앞 일을 기다리는 일이 있어서예요.`,
         scene:S=>{ const r=sched(S.wk), k=at(S,r.end), U=26, x0=-290, B=[], Lb=[];
           T.forEach((_,i)=>{ const y=(r.who[i]-(S.wk-1)/2)*90, done=r.fin[i]<=k, now=r.st[i]<k&&!done; B.push(card(i,x0+(r.st[i]+D0[i]/2)*U,y,{w:D0[i]*U-4,d:56,h:done?30:now?40:16,fs:Math.min(17,D0[i]*U*.34),m:done?"acc":now?"sun":"white"})); });
           for(let w=0;w<S.wk;w++) Lb.push(tag("wk"+w,x0-70,(w-(S.wk-1)/2)*90,`${w+1}번 사람`,{tone:"mute"}));
           const bar=part("bar","now",x0+k*U,0,{w:5,d:S.wk*90+40,h:3,m:"bad"}); Lb.push(tag("nowl",x0+k*U,-(S.wk*90+40)/2-30,`${k}일째`,{tone:"bad"}));
           return {B:[...B,bar],L:Lb,V:[[x0+22*U,0,0]]}; }},
        {n:"표 계산",k:"직접 해보기",h:"컴퓨터도 이 순서로 다시 계산해요",legend:"칸 안의 수는 실제로 계산한 값이에요.",
         b:`<p>표 계산 프로그램은 칸 하나를 고치면 <b>그 칸을 쓰는 칸만</b> 위상 정렬 순서로 다시 계산해요. 칸을 골라 값을 올려 보세요.</p>`,
         c:S=>{ const d=SHEET.down[S.sc]; return ctl(picks("고칠 칸","sc",["가격","개수","할인"],S.sc)+GAP+act("bump","값 올리기"))+`<p>다시 계산할 칸: <b>${d.map(i=>SHEET.name[i]).join(" → ")}</b>. 나머지 ${5-d.length}칸은 그대로 둬요.</p>`; },
         r:`프로그램을 만드는 빌드 도구도 같아요. 바뀐 파일에 기대는 것만 순서대로 다시 만들어요.`,
         scene:S=>{ const v=SHEET.val(S), d=SHEET.down[S.sc], src=SHEET.src[S.sc], B=SHEET.xy.map(([x,y],i)=>part("cardO","sh"+i,x,y,{w:104,d:52,h:30,text:num(v[i]),fs:16,m:i===src?"sun":d.includes(i)?"acc":"white",sub:SHEET.cell[i]}));
           return {B,W:SHEET.dep.map(([a,b])=>({p:seg(SHEET.xy[a],SHEET.xy[b],58,62,4),arrow:1,tone:a===src||d.includes(a)&&d.includes(b)?"sun":"road",flow:a===src||d.includes(a)&&d.includes(b)?go2(1.2):null})),L:B.map((b,i)=>(i%2?under:above)(b,d.includes(i)?`${d.indexOf(i)+1}. ${SHEET.name[i]}`:SHEET.name[i],{tone:d.includes(i)?"sun":"mute"}))}; }}
      ]};
    // 작은 계산표: 가격, 개수 → 합계 → 세금 → 낼 돈 (할인도 낼 돈에)
    const SHEET={name:["가격","개수","합계","할인","세금","낼 돈"],cell:["A1","A2","A3","A4","A5","A6"],xy:[[-270,-150],[-270,0],[-50,-75],[-270,150],[160,-160],[250,60]],
      dep:[[0,2],[1,2],[2,4],[2,5],[3,5],[4,5]],src:[0,1,3],
      val:S=>{ const p=3000+1000*S.b0, c=4+S.b1, dc=2000+500*S.b2, s=p*c, t=s/10; return [p,c,s,dc,t,s-dc+t]; }};
    SHEET.down=SHEET.src.map(s=>{ const o=[]; for(const i of [2,4,5]) if(SHEET.dep.some(([a,b])=>b===i&&(a===s||o.includes(a)))) o.push(i); return o; });
    return L;
  })();

  /* ═════════ 최대 흐름: 얼마나 흘려보낼까 ═════════ */
  const flow=(()=>{
    const NM=["샘","가","나","다","라","마을"], XY=[[-300,0],[-110,-130],[-110,130],[110,-130],[110,130],[300,0]];
    const E0=[[0,1,7],[0,2,8],[1,4,4],[1,3,6],[2,4,6],[3,5,8],[4,5,6],[4,3,3]];
    // 남은 관으로 이어진 길을 찾아 가장 좁은 만큼 흘려요. mode: dfs 먼저 보이는 길, bfs 가장 짧은 길, long 지나는 관이 가장 많은 길
    const ff=(E,s,t,mode,rev,cap=1e5)=>{ const f=E.map(()=>0), rec=[{f:[...f],tot:0}]; let tot=0;
      const res=(i,fw)=>fw?E[i][2]-f[i]:f[i];
      const nbrs=u=>{ const o=[]; E.forEach((e,i)=>{ if(e[0]===u&&res(i,1)>0) o.push([e[1],i,1]); }); if(rev) E.forEach((e,i)=>{ if(e[1]===u&&res(i,0)>0) o.push([e[0],i,0]); }); return o; };
      const dfs=()=>{ const seen=new Set([s]), go=u=>{ if(u===t) return []; for(const [v,i,fw] of nbrs(u)){ if(seen.has(v)) continue; seen.add(v); const p=go(v); if(p) return [[i,fw],...p]; } return null; }; return go(s); };
      const bfs=()=>{ const par={[s]:null}, q=[s]; while(q.length){ const u=q.shift(); if(u===t) break; for(const [v,i,fw] of nbrs(u)) if(!(v in par)){ par[v]=[u,i,fw]; q.push(v); } } if(!(t in par)) return null; const p=[]; for(let v=t;par[v];v=par[v][0]) p.unshift([par[v][1],par[v][2]]); return p; };
      const long=()=>{ let best=null; const seen=new Set([s]), acc=[], go=u=>{ if(u===t){ if(!best||acc.length>best.length) best=[...acc]; return; } for(const [v,i,fw] of nbrs(u)){ if(seen.has(v)) continue; seen.add(v); acc.push([i,fw]); go(v); acc.pop(); seen.delete(v); } }; go(s); return best; };
      for(let it=0;it<cap;it++){ const p=mode==="bfs"?bfs():mode==="long"?long():dfs(); if(!p) break; const amt=Math.min(...p.map(([i,fw])=>res(i,fw))); p.forEach(([i,fw])=>{ f[i]+=fw?amt:-amt; }); tot+=amt; rec.push({f:[...f],tot,path:p,amt}); }
      const side=new Set([s]), st=[s]; while(st.length){ const u=st.pop(); for(const [v] of nbrs(u)) if(!side.has(v)){ side.add(v); st.push(v); } } rec.side=side; rec.cut=E.map((e,i)=>i).filter(i=>side.has(E[i][0])&&!side.has(E[i][1]));
      return rec; };
    const nodes=(E,p)=>{ const o=[0]; for(const [i,fw] of p) o.push(fw?E[i][1]:E[i][0]); return o; };
    const greedy=memo(rev=>ff(E0,0,5,"dfs",!!rev)), wide=memo(k=>{ const E=E0.map((e,i)=>i===k-1?[e[0],e[1],e[2]+4]:e); return {E,rec:ff(E,0,5,"bfs",true)}; });
    const tankLv=v=>v/16;
    // 그물 그리기. o.path 이번에 흘린 길, o.cut 자른 관, o.side 샘 쪽 마디
    const net=(E,f,o={})=>{ const tot=E.reduce((a,e,i)=>a+(e[0]===0?f[i]:0),0), rad=i=>i===0||i===5?40:32;
      const B=NM.map((n,i)=>i===0||i===5?part("algo4Tank","f"+i,...XY[i],{h:66,lv:i===0?1-tankLv(tot):tankLv(tot)+.05,text:n}):part("nodeO","f"+i,...XY[i],{text:n,m:o.side?.has(i)?"acc":"white"}));
      const W=E.map((e,i)=>{ const on=o.path?.find(q=>q[0]===i); return {p:seg(XY[e[0]],XY[e[1]],rad(e[0]),rad(e[1]),8),arrow:1,tone:o.cut?.includes(i)?"bad":on?(on[1]?"sun":"bad"):"road",flow:f[i]>0?{n:Math.min(5,1+Math.floor(f[i]/2)),dur:2.4,tone:on&&!on[1]?"bad":"acc"}:null}; });
      const L=E.map((e,i)=>{ const a=XY[e[0]], b=XY[e[1]], t=e[1]===5?.32:e[0]===0?.6:.5; return tag("fl"+i,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,`${f[i]}/${e[2]}`,{tone:o.cut?.includes(i)?"bad":f[i]===e[2]?"sun":""}); });
      return {B,W,L:[...L,under(B[5],`받은 물 1초에 ${tot}톤`,{tone:"mute"})]}; };
    const pname=(E,p)=>nodes(E,p).map(i=>NM[i]).join(" → ");
    const revTxt=(E,p)=>{ const b=p.find(q=>!q[1]); return b?` <b>${NM[E[b[0]][0]]} → ${NM[E[b[0]][1]]}</b> 관을 거꾸로 써서, 거기 흐르던 물을 다른 쪽으로 돌렸어요.`:""; };
    // 짝짓기: 사람 4명, 가게 4곳
    const PP=[[1,2],[1],[2,3],[3,4]], SHOP=["빵집","꽃집","책방","약국"];
    const ME=(()=>{ const E=[]; for(let i=0;i<4;i++) E.push([0,1+i,1]); PP.forEach((js,i)=>js.forEach(j=>E.push([1+i,4+j,1]))); for(let j=1;j<=4;j++) E.push([4+j,9,1]); return E; })();
    // 화면에서 왼쪽 줄(사람)과 오른쪽 줄(가게)로 보이게 놓아요
    const MXY=[[-231,231],...[-135,-45,45,135].map(v=>[-98+v,98+v]),...[-135,-45,45,135].map(v=>[98+v,v-98]),[231,-231]];
    const match=memo(()=>ff(ME,0,9,"dfs",true));
    // 되풀이 수: 가운데만 1인 그물
    const CAPS=[5,50,500,5000], BXY=[[-280,0],[0,-130],[0,130],[280,0]];
    const big4=memo((m,c)=>{ const C=CAPS[c], E=[[0,1,C],[0,2,C],[1,2,1],[1,3,C],[2,3,C]]; return {E,rec:ff(E,0,3,m?"bfs":"long",true,3*C)}; });
    const legT="‘흐름/한도’는 1초에 흐르는 물과 관의 한도(톤)예요. 실제로 계산했어요.";
    const L={id:"maxflow",title:"얼마나 흘려보낼까",sub:"관마다 한도가 있을 때, 한 번에 가장 많이 보내는 법을 찾아요.",legend:legT,key:"최대 흐름 최소 컷 포드-풀커슨 에드먼즈-카프 증가 경로 잔여 그래프 이분 매칭",
      init:()=>({step:0,ka:1e9,fa:6,wd:0,fm:0,fc:1}),
      enter:S=>{ S.ka=1e9; }, changed:(S,k)=>{ if(k!=="ka") S.ka=1e9; },
      acts:{go:S=>{ const s=S.step, N=s===1?greedy(0).length-1:s===2?greedy(1).length-1:s===4?match().length-1:s===5?big4(S.fm,S.fc).rec.length-1:0; return N?stepUp(S,N,s===5?Math.max(1,Math.round(N/120)):1):false; }},
      goals:[["관의 한도",0],["빈 길 찾아 흘리기",1],["거꾸로 쓰는 길",2],["가장 좁은 목",3],["짝짓기를 흐름으로",4],["길 고르는 법과 되풀이 수",5],["어디에 쓰일까",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["보내려는 물",S.fa+"톤",0],["마을에 닿는 물",Math.min(S.fa,4)+"톤",1]];
        if(s===1||s===2){ const r=greedy(s-1), k=at(S,r.length-1); return [["찾은 길",k+"개",0],["흐름",r[k].tot+"톤",1]]; }
        if(s===3){ const w=wide(S.wd); return [["최대 흐름",w.rec.at(-1).tot+"톤",1],["가장 좁은 자르기",w.rec.cut.reduce((a,i)=>a+w.E[i][2],0)+"톤",0]]; }
        if(s===4){ const r=match(), k=at(S,r.length-1); return [["짝지은 사람",r[k].tot+" / 4",1]]; }
        if(s===5){ const b=big4(S.fm,S.fc), k=at(S,b.rec.length-1); return [["되풀이",num(k)+"번",1],["흐름",num(b.rec[k].tot)+"톤",0]]; }
        return [["최대 흐름",greedy(1).at(-1).tot+"톤",1]]; },
      steps:[
        {n:"관의 한도",k:"직접 해보기",h:"관마다 흘릴 수 있는 양이 달라요",
         b:`<p>샘에서 마을까지 물을 보내요. 관마다 1초에 보낼 수 있는 <b>한도</b>가 있어요. 가운데 마디에 들어온 물은 고스란히 나가야 해요.</p>`,
         c:S=>ctl(range("1초에 보내려는 물","fa",S.fa,0,9,1,S.fa+"톤","0","9"))+`<p>${S.fa<=4?"모든 관이 견뎌요.":`${S.fa>7?"첫 관도, ":""}<b>가운데 관(4톤)</b>이 넘쳐요. 이 줄로는 아무리 밀어도 마을에 4톤까지만 가요.`}</p>`,
         r:`줄이 하나면 가장 좁은 관이 전체를 정해요. 그물처럼 갈래가 많으면 셈이 어려워져요.`,
         scene:S=>{ const P4=[[-300,0],[-100,0],[100,0],[300,0]], C=[7,4,9], ids=["f0","f1","f2","f5"], go=Math.min(S.fa,4), B=P4.map((p,i)=>i===0||i===3?part("algo4Tank",ids[i],...p,{lv:i?go/16+.05:1-go/16,text:i?"마을":"샘"}):part("nodeO",ids[i],...p,{text:NM[i]}));
           return {B,W:C.map((c,i)=>{ const f=i<2?S.fa:go; return {p:seg(P4[i],P4[i+1],i?32:40,i===2?40:32,8),arrow:1,tone:f>c?"bad":"road",flow:f>0?{n:Math.min(5,1+Math.floor(f/2)),dur:2.4,tone:f>c?"bad":"acc"}:null}; }),L:C.map((c,i)=>{ const f=i<2?S.fa:go; return tag("fl"+i,(P4[i][0]+P4[i+1][0])/2,0,`${f}/${c}`,{tone:f>c?"bad":f===c?"sun":""}); })}; }},
        {n:"길 찾아 흘리기",k:"직접 해보기",h:"빈 길을 찾아 흘려 보내요",
         b:`<p>샘에서 마을까지 <b>아직 남는 관</b>으로 이어진 길을 하나 찾아요. 그 길의 가장 좁은 관만큼 흘리고, 길이 없을 때까지 되풀이해요.</p>`,
         c:S=>{ const r=greedy(0), N=r.length-1, k=at(S,N), s=r[k]; return ctl(walk(S,N,1100))+`<p>${k?`${pname(E0,s.path)}로 <b>${s.amt}톤</b>을 더 흘렸어요.`:"아직 아무것도 안 흘렀어요."} ${k===N?`더 찾을 길이 없어요. 모두 ${s.tot}톤인데, 정말 이게 가장 많을까요?`:""}</p>`; },
         scene:S=>{ const r=greedy(0), s=r[at(S,r.length-1)]; return net(E0,s.f,{path:s.path}); }},
        {n:"되돌리는 길",k:"직접 해보기",h:"흘린 물을 물려도 돼요",
         b:`<p>이번에는 이미 흐르는 관을 <b>거꾸로 지나는 길</b>도 허락해요. 거꾸로 지나면 그 관의 물을 줄여 다른 쪽으로 돌린다는 뜻이에요.</p>`,
         c:S=>{ const r=greedy(1), N=r.length-1, k=at(S,N), s=r[k]; return ctl(walk(S,N,1100))+`<p>${k?`${pname(E0,s.path)}로 ${s.amt}톤.${revTxt(E0,s.path)}`:"앞 단계와 같은 순서로 길을 찾아요."} ${k===N?`이제 <b>${s.tot}톤</b>이 가장 많은 양이에요.`:""}</p>`; },
         r:`이렇게 빈 길을 되풀이해 찾는 방법을 포드-풀커슨이라고 해요. 거꾸로 쓰는 길 덕분에 처음 고른 길이 나빠도 바로잡아요.`,
         scene:S=>{ const r=greedy(1), s=r[at(S,r.length-1)]; return net(E0,s.f,{path:s.path}); }},
        {n:"가장 좁은 목",k:"직접 해보기",h:"최대 흐름 = 가장 좁은 자르기",
         b:`<p>샘 쪽과 마을 쪽을 가르는 관들의 한도를 더한 값이 <b>자르기</b>예요. 가장 작은 자르기가 곧 최대 흐름이에요. 관 하나를 4톤 넓혀 보세요.</p>`,
         c:S=>{ const w=wide(S.wd), r=w.rec, cut=r.cut.reduce((a,i)=>a+w.E[i][2],0), old=greedy(1).cut, hit=S.wd&&old.includes(S.wd-1); return ctl(picks("넓힐 관","wd",["안 넓힘",...E0.map(e=>`${NM[e[0]]}→${NM[e[1]]}`)],S.wd))+`<p>빨간 관 ${r.cut.map(i=>`${NM[w.E[i][0]]}→${NM[w.E[i][1]]}`).join(", ")}의 한도를 더하면 <b>${cut}톤</b>, 최대 흐름도 ${r.at(-1).tot}톤이에요. ${!S.wd?"이 관들이 병목이에요.":hit?"병목을 넓혀서 늘었어요. 이제 다른 곳이 막아요.":"병목이 아닌 관은 넓혀도 그대로예요."}</p>`; },
         r:`최대 흐름 = 최소 자르기예요. 그래서 그물에서 가장 약한 곳, 먼저 손봐야 할 곳을 찾을 때도 써요.`,
         scene:S=>{ const w=wide(S.wd); return net(w.E,w.rec.at(-1).f,{cut:w.rec.cut,side:w.rec.side}); }},
        {n:"짝짓기",k:"직접 해보기",h:"사람과 가게를 짝지어요",legend:"선은 ‘이 사람이 이 가게에서 일할 수 있어요’예요. 실제로 계산했어요.",
         b:`<p>네 사람이 일할 수 있는 가게를 선으로 이었어요. 앞에 샘, 뒤에 마을을 붙이고 모든 관을 <b>1</b>로 하면, 최대 흐름이 곧 <b>가장 많은 짝</b>이에요.</p>`,
         c:S=>{ const r=match(), N=r.length-1, k=at(S,N), s=r[k], mv=s.path?.find(q=>!q[1]); return ctl(walk(S,N,1300))+`<p>${k?mv?`${ME[mv[0]][0]}번이 ${SHOP[ME[mv[0]][1]-5]}을 내주고 다른 가게로 옮겼어요. 그래서 한 명이 더 일해요.`:`${k}번째 짝을 찾았어요.`:"아직 짝이 없어요."} ${k===N?`<b>${s.tot}명</b> 모두 짝을 찾았어요.`:""}</p>`; },
         r:`먼저 온 사람부터 아무 가게나 주면 3명에서 막혀요. 자리를 바꿔 주는 길이 바로 거꾸로 쓰는 관이에요.`,
         scene:S=>{ const r=match(), s=r[at(S,r.length-1)], on=s.path||[], B=MXY.map((p,i)=>i===0||i===9?part("algo4Tank","m"+i,...p,{w:60,d:60,h:70,text:i?"마을":"샘",lv:i?s.tot/5+.05:1-s.tot/5}):i<=4?part("person","m"+i,...p,{h:54,m:["acc","sun","violet","green"][i-1]}):part("nodeO","m"+i,...p,{w:64,d:64,text:SHOP[i-5],fs:17,m:ME.some((e,j)=>e[1]===i&&e[0]>0&&s.f[j])?"acc":"white"}));
           const W=ME.map((e,i)=>{ const q=on.find(x=>x[0]===i), mid=e[0]>0&&e[1]<9; return {p:seg(MXY[e[0]],MXY[e[1]],e[0]===0?34:28,e[1]===9?34:34,6),arrow:mid?0:1,tone:q?(q[1]?"sun":"bad"):mid&&s.f[i]?"acc":mid?"mute":"road",flow:s.f[i]?{n:1,dur:2,tone:q&&!q[1]?"bad":"acc"}:null}; });
           return {B,W,L:[1,2,3,4].map(i=>({...under(B[i],`${i}번`),dy:0,x:B[i].x+B[i].w/2-34,y:B[i].y+B[i].d/2+34}))}; }},
        {n:"몇 번 되풀이",k:"직접 해보기",h:"길을 고르는 법이 중요해요",legend:"가운데 관만 한도가 1이에요. 실제로 계산했어요.",
         b:`<p><b>관이 많은 길</b>부터 고르면 가운데 관을 오가며 1톤씩만 흘러요. 짧은 길부터 고르면요?</p>`,
         c:S=>{ const b=big4(S.fm,S.fc), N=b.rec.length-1, k=at(S,N); return ctl(picks("길 고르는 법","fm",["긴 길부터","짧은 길부터"],S.fm)+`<div class="lb">큰 관의 한도</div><div class="picks">${CAPS.map((v,i)=>`<button type="button" data-set="fc" data-val="${i}" aria-pressed="${i===S.fc}">${num(v)}톤</button>`).join("")}</div>`+walk(S,N,S.fm?900:60,"되풀이"))+`<p>${num(b.rec[N].tot)}톤을 보내려고 <b>${num(N)}번</b> 되풀이해요. ${S.fm?"한도가 커도 2번이면 끝나요. 이 방법이 <b>에드먼즈-카프</b>예요.":"한도가 열 배면 되풀이도 열 배예요."}</p>`; },
         scene:S=>{ const b=big4(S.fm,S.fc), N=b.rec.length-1, s=b.rec[at(S,N)], ids=["f0","f1","f2","f5"], B=BXY.map((p,i)=>i===0||i===3?part("algo4Tank",ids[i],...p,{text:i?"마을":"샘",lv:i?s.tot/(2*CAPS[S.fc])*.9+.05:1-s.tot/(2*CAPS[S.fc])*.9}):part("nodeO",ids[i],...p,{text:["","가","나"][i]}));
           const W=b.E.map((e,i)=>{ const q=s.path?.find(x=>x[0]===i), r=i===2?28:e[0]===0?40:32; return {p:seg(BXY[e[0]],BXY[e[1]],r,e[1]===3?40:32,8),arrow:1,tone:q?(q[1]?"sun":"bad"):"road",flow:s.f[i]?{n:i===2?1:4,dur:2.2,tone:q&&!q[1]?"bad":"acc"}:null}; });
           return {B,W,L:b.E.map((e,i)=>{ const a=BXY[e[0]], c=BXY[e[1]]; return tag("fl"+i,(a[0]+c[0])/2+(i===2?44:0),(a[1]+c[1])/2,`${num(s.f[i])}/${num(e[2])}`,{tone:s.f[i]===e[2]?"sun":""}); })}; }},
        {n:"쓰임새",k:"개념",h:"흐름으로 푸는 문제들",
         b:`<p>도로나 통신망이 한 번에 나를 수 있는 양을 잴 때 써요. 사람과 일, 학생과 수업을 짝짓는 문제도 흐름으로 바꿔 풀어요.</p><p>사진에서 물건과 배경을 가르는 문제도 <b>가장 작은 자르기</b>로 풀 수 있어요. 비슷한 점끼리는 자르기 비싸게 관을 놓는 식이에요.</p>`,
         r:`문제를 그물로 바꾸는 게 어려운 부분이에요. 바꾸고 나면 이미 있는 최대 흐름 방법을 그대로 써요.`,
         scene:()=>{ const r=greedy(1); return net(E0,r.at(-1).f,{cut:r.cut,side:r.side}); }}
      ]};
    return L;
  })();

  /* ═════════ 외판원 문제: 모두 들르는 길 ═════════ */
  const tour=(()=>{
    const gen=(seed,n,minD,away=0,X=290,Y=175)=>{ const r=rng(seed), p=[]; for(let t=0;t<40000&&p.length<n;t++){ const q=[-X+r()*2*X,-Y+r()*2*Y]; if(Math.hypot(...q)<away) continue; if(p.every(a=>Math.hypot(a[0]-q[0],a[1]-q[1])>=minD)) p.push(q); } return p; };
    const PT=gen(7,25,66), km=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])/20;
    const len=(P,t)=>t.reduce((s,v,i)=>s+km(P[v],P[t[(i+1)%t.length]]),0);
    const nn=(P,ids)=>{ const t=[ids[0]], left=new Set(ids.slice(1)); while(left.size){ const u=t.at(-1); let b=null; for(const v of left) if(b===null||km(P[u],P[v])<km(P[u],P[b])) b=v; t.push(b); left.delete(b); } return t; };
    const opt2=(P,t0)=>{ const t=[...t0], n=t.length, rec=[{t:[...t]}]; let cnt=0; for(let more=true;more;){ more=false; out: for(let i=0;i<n-1;i++) for(let j=i+2;j<n;j++){ if(i===0&&j===n-1) continue; const a=t[i], b=t[i+1], c=t[j], d=t[(j+1)%n]; cnt++; const dl=km(P[a],P[c])+km(P[b],P[d])-km(P[a],P[b])-km(P[c],P[d]); if(dl<-1e-9){ const mid=t.slice(i+1,j+1).reverse(); t.splice(i+1,mid.length,...mid); rec.push({t:[...t],cut:[a,b,c,d],saved:-dl}); more=true; break out; } } } rec.cnt=cnt; return rec; };
    const hk=(P,n)=>{ const N=1<<(n-1), dp=new Float64Array(N*n).fill(Infinity), par=new Int8Array(N*n).fill(-1); let ops=0; for(let j=1;j<n;j++) dp[(1<<(j-1))*n+j]=km(P[0],P[j]);
      for(let m=1;m<N;m++) for(let j=1;j<n;j++){ if(!(m>>(j-1)&1)) continue; const v=dp[m*n+j]; if(v===Infinity) continue; for(let k=1;k<n;k++){ if(m>>(k-1)&1) continue; ops++; const m2=m|1<<(k-1), w=v+km(P[j],P[k]); if(w<dp[m2*n+k]){ dp[m2*n+k]=w; par[m2*n+k]=j; } } }
      let best=Infinity, bj=-1; for(let j=1;j<n;j++){ const w=dp[(N-1)*n+j]+km(P[j],P[0]); if(w<best){ best=w; bj=j; } } const t=[]; let m=N-1, j=bj; while(j>0){ t.unshift(j); const pj=par[m*n+j]; m&=~(1<<(j-1)); j=pj; } t.unshift(0); return {len:best,t,ops}; };
    const fact2=n=>{ let v=1; for(let i=2;i<n;i++) v*=i; return v/2; };
    const sci=v=>v<1e12?big(v):(()=>{ const e=Math.floor(Math.log10(v)); return `약 ${(v/10**e).toFixed(1)}×10<sup>${e}</sup>`; })();
    const when=s=>s<1?"1초도 안 걸려요":s<60?`${Math.round(s)}초 걸려요`:s<3600?`${Math.round(s/60)}분 걸려요`:s<86400?`${Math.round(s/3600)}시간 걸려요`:s<31536000?`${Math.round(s/86400)}일 걸려요`:`${big(s/31536000)} 년 걸려요`;
    const ID12=seq(12,i=>i), NN12=nn(PT,ID12), O12=opt2(PT,NN12);
    const exact=memo(n=>{ const ids=seq(n,i=>i), h=hk(PT,n), a=nn(PT,ids), o=opt2(PT,a); return {h,nn:len(PT,a),two:o.at(-1).t,twoLen:len(PT,o.at(-1).t),cnt:o.cnt}; });
    const bench=memo(()=>seq(40,i=>{ const P=gen(100+i,10,60), ids=seq(10,j=>j), a=nn(P,ids), o=opt2(P,a).at(-1).t, h=hk(P,10).len; return [len(P,a)/h-1,len(P,o)/h-1]; }));
    // 택배: 창고는 가운데, 집 16곳을 방향별로 나눠요
    const HOME=gen(11,16,72,100), DEPOT=[0,0];
    const trucks=memo(k=>{ const P=[DEPOT,...HOME], ang=HOME.map((p,i)=>[Math.atan2(p[1],p[0]),i+1]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]), per=Math.ceil(16/k); return seq(k,g=>{ const grp=ang.slice(g*per,(g+1)*per), t=opt2(P,nn(P,[0,...grp])).at(-1).t; return {t,len:len(P,t),grp}; }); });
    const dot=(i,p,o={})=>part("nodeO","c"+i,p[0],p[1],{w:30,d:30,h:10,text:"",...o});
    const ring=(P,t,o={})=>({p:[...t,t[0]].map(i=>[P[i][0],P[i][1],3]),tone:"sun",flow:go2(9,"sun",Math.max(3,Math.round(t.length/2))),...o});
    const TN=["sun","acc","bad","green"], TW=["sun","acc","bad","solid"];
    const L={id:"tour",title:"모두 들르는 길",sub:"모든 곳을 한 번씩 들르고 돌아오는 가장 짧은 길을 찾아요.",legend:SIM,key:"외판원 문제 TSP 2-opt 최근접 이웃 근사 NP P와 NP 동적 계획법 배송 경로",
      init:()=>({step:0,ka:1e9,tn:8,en:9,gm:0,tk:2}),
      enter:S=>{ S.ka=S.step===1?0:1e9; }, changed:(S,k)=>{ if(k!=="ka") S.ka=1e9; },
      acts:{go:S=>stepUp(S,S.step===1?12:S.step===2?O12.length-1:0)},
      goals:[["가짓수가 폭발해요",0],["가까운 데부터",1],["엇갈린 길 풀기",2],["정확한 답의 값",3],["얼마나 좋은 답일까",4],["어려운 문제란",5],["트럭 여러 대로",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["들를 곳",S.tn+"곳",0],["가능한 길",sci(fact2(S.tn))+"가지",1]];
        if(s===1){ const k=at(S,12), t=NN12.slice(0,k+1); return [["들른 곳",Math.min(k+1,12)+" / 12",0],["간 거리",f1(len(PT,t)-(k<12?km(PT[t.at(-1)],PT[t[0]]):0))+"km",1]]; }
        if(s===2){ const k=at(S,O12.length-1); return [["고친 횟수",k+"번",0],["한 바퀴",f1(len(PT,O12[k].t))+"km",1]]; }
        if(s===3){ const e=exact(S.en); return [["가장 짧은 길",f1(e.h.len)+"km",1],["2-opt",f1(e.twoLen)+"km",0]]; }
        if(s===4){ const b=bench(), g=b.map(x=>x[S.gm]); return [["평균",`${f1(mean(g)*100)}% 더 길어요`,1],["가장 나쁠 때",`${f1(Math.max(...g)*100)}%`,0]]; }
        if(s===5) return [["확인","12번 더하기",1],["모두 재 보기",big(fact2(12))+"가지",0]];
        const r=trucks(S.tk); return [["모두",f1(r.reduce((a,x)=>a+x.len,0))+"km",0],["가장 긴 트럭",f1(Math.max(...r.map(x=>x.len)))+"km",1]]; },
      steps:[
        {n:"가짓수",k:"직접 해보기",h:"들를 곳이 늘면 길의 수가 폭발해요",
         b:`<p>택배 기사가 모든 곳을 한 번씩 들르고 처음 자리로 돌아와요. 가장 짧은 길을 찾으려고 <b>모든 순서</b>를 다 재 보면 어떨까요?</p>`,
         c:S=>{ const v=fact2(S.tn); return ctl(range("들를 곳","tn",S.tn,4,25,1,S.tn+"곳","4곳","25곳"))+`<p>가능한 길은 (${S.tn}−1)! ÷ 2 = <b>${sci(v)}가지</b>예요. 1초에 10억 개씩 재도 ${when(v/1e9)}.</p>`; },
         r:`거꾸로 도는 길은 길이가 같아서 2로 나눠요. 이렇게 모든 곳을 한 번씩 도는 문제를 외판원 문제라고 해요.`,
         scene:S=>{ const ids=seq(S.tn,i=>i); return {B:ids.map(i=>dot(i,PT[i],{m:i?"white":"sun"})),W:[ring(PT,nn(PT,ids),{tone:"mute",flow:null})],L:[]}; }},
        {n:"가까운 데부터",k:"직접 해보기",h:"가장 가까운 곳으로 먼저 가요",
         b:`<p>지금 자리에서 <b>아직 안 간 곳 가운데 가장 가까운 곳</b>으로 가요. 생각하기 쉽고 빨라요. 걸음을 움직여 보세요.</p>`,
         c:S=>{ const k=at(S,12), last=km(PT[NN12[11]],PT[0]); return ctl(walk(S,12,700))+`<p>${k===0?"노란 곳에서 출발해요.":k<12?`${k}번째로 들른 곳까지 왔어요.`:`한 바퀴 ${f1(len(PT,NN12))}km예요. 마지막에 출발로 돌아오는 길이 <b>${f1(last)}km</b>나 돼요.`}</p>`; },
         r:`이 방법을 가장 가까운 이웃 찾기라고 해요. 앞에서 가까운 곳을 다 써 버리면, 끝에 먼 길이 남기 쉬워요.`,
         scene:S=>{ const k=at(S,12), t=NN12.slice(0,k+1); return {B:ID12.map(i=>dot(i,PT[i],{m:i===t.at(-1)&&k<12?"sun":t.includes(i)?"acc":"white"})),W:t.length>1?[k===12?ring(PT,NN12):{p:t.map(i=>[PT[i][0],PT[i][1],3]),tone:"sun",flow:go2(5,"sun",3)}]:[],L:[]}; }},
        {n:"엇갈린 길 풀기",k:"직접 해보기",h:"꼬인 두 길을 풀면 짧아져요",
         b:`<p>길 두 개가 엇갈리면 <b>그 사이 구간을 거꾸로</b> 돌아서 풀 수 있어요. 그러면 짧아져요. 더 줄일 곳이 없을 때까지 되풀이하는 방법이 <b>2-opt</b>예요.</p>`,
         c:S=>{ const N=O12.length-1, k=at(S,N), s=O12[k]; return ctl(walk(S,N,1200))+`<p>${k?`엇갈린 두 길을 바꿔 <b>${f1(s.saved)}km</b> 줄였어요. 점선이 버린 길, 파란 선이 새 길이에요.`:"가까운 데부터 찾은 길에서 시작해요."} ${k===N?`${f1(len(PT,NN12))}km → <b>${f1(len(PT,s.t))}km</b>. 더 줄일 짝이 없어요.`:""}</p>`; },
         r:`두 길을 바꿀 때마다 앞에서부터 다시 살펴요. 이렇게 고친 길도 가장 짧다는 보장은 없지만, 실제로는 꽤 가까워요.`,
         scene:S=>{ const k=at(S,O12.length-1), s=O12[k], W=[ring(PT,s.t)]; if(s.cut){ const [a,b,c,d]=s.cut; W.push({p:[[...PT[a],3],[...PT[b],3]],tone:""},{p:[[...PT[c],3],[...PT[d],3]],tone:""},{p:[[...PT[a],5],[...PT[c],5]],tone:"acc thick"},{p:[[...PT[b],5],[...PT[d],5]],tone:"acc thick"}); } return {B:ID12.map(i=>dot(i,PT[i],{m:s.cut?.includes(i)?"acc":i?"white":"sun"})),W,L:[]}; }},
        {n:"정확한 답",k:"직접 해보기",h:"가장 짧은 길은 비싸게 얻어요",
         b:`<p>앞부분의 결과를 <b>적어 두고 다시 쓰면</b>(5장 동적 계획법) 모두 재지 않고도 정확한 답을 찾아요. 그래도 곳이 하나 늘면 일이 두 배 넘게 늘어요.</p>`,legend:"노란 길이 가장 짧은 길, 점선이 2-opt 길이에요. 실제로 계산했어요.",
         c:S=>{ const e=exact(S.en); return ctl(range("들를 곳","en",S.en,5,13,1,S.en+"곳","5곳","13곳"))+table(["방법","길이","셈 횟수"],[["모두 재 보기",f1(e.h.len)+"km",big(fact2(S.en))+"가지"],["적어 두기",f1(e.h.len)+"km",big(e.h.ops)+"번"],["2-opt",f1(e.twoLen)+"km",big(e.cnt)+"번"]])+`<p>${e.twoLen-e.h.len<.05?"이번에는 2-opt도 가장 짧은 길을 찾았어요.":`2-opt는 ${f1((e.twoLen/e.h.len-1)*100)}% 더 길지만 훨씬 적게 셌어요.`}</p>`; },
         scene:S=>{ const e=exact(S.en), ids=seq(S.en,i=>i); return {B:ids.map(i=>dot(i,PT[i],{m:i?"white":"sun"})),W:[ring(PT,e.two,{tone:"",flow:null,p:[...e.two,e.two[0]].map(i=>[PT[i][0]+5,PT[i][1]+5,3])}),ring(PT,e.h.t)],L:[]}; }},
        {n:"좋은 답",k:"직접 해보기",h:"정답과 얼마나 차이 날까요?",legend:"곳이 10개인 지도 40장을 만들어 실제로 계산했어요.",
         b:`<p>곳이 10개인 지도 40장에서 정확한 답과 견줘요. 막대 하나가 지도 한 장이고, 높이는 <b>정답보다 몇 % 긴지</b>예요.</p>`,
         c:S=>{ const g=bench().map(x=>x[S.gm]); return ctl(picks("방법","gm",["가까운 데부터","+ 2-opt"],S.gm))+`<p>평균 <b>${f1(mean(g)*100)}%</b> 길고, 가장 나쁠 때 ${f1(Math.max(...g)*100)}% 길어요. 정답과 똑같은 지도는 ${g.filter(v=>v<1e-6).length}장이에요.</p>`; },
         r:`실제 배송에서는 몇 % 차이보다 빨리 답을 내는 게 더 중요할 때가 많아요. 그래서 이런 ‘충분히 좋은 답’을 많이 써요.`,
         scene:S=>{ const g=bench().map(x=>x[S.gm]), B=chart(g,{sp:14,w:11,d:40,unit:520,id:"g",lag:8,min:2,tone:i=>g[i]<1e-6?"green":g[i]>.15?"bad":"acc"}), mx=g.indexOf(Math.max(...g)); return {B,L:[above(B[mx],`가장 나쁨 ${f1(g[mx]*100)}%`,{tone:"bad"})],V:[[0,0,170]]}; }},
        {n:"어려운 문제",k:"개념",h:"확인은 쉽고, 찾기는 어려워요",
         b:`<p>누가 “이 길은 100km 안이에요”라고 주면 길이를 더해 보기만 하면 돼요. <b>확인은 빨라요.</b> 그런데 그런 길을 <b>빠르게 찾는</b> 방법은 아직 아무도 몰라요.</p><p>확인이 빠른 문제는 찾기도 빠르게 할 수 있을까요? 이게 <b>P와 NP 문제</b>이고, 아직 풀리지 않았어요.</p>`,
         r:`외판원 문제는 NP 가운데서도 가장 어려운 무리에 들어요. 이 무리의 문제 하나를 빨리 풀면 무리 전체를 빨리 풀 수 있어요.`,
         scene:()=>{ const sc=.62, Q=PT.slice(0,12).map(p=>[p[0]*sc-110,p[1]*sc]), b=part("bar","all",260,0,{w:70,d:70,h:250,m:"bad",grow:1}), ok=part("safe","ok",-270,250,{icon:"check",m:"green",w:60,d:52,h:56});
           return {B:[...ID12.map(i=>dot(i,Q[i],{w:24,d:24,h:8,m:i?"white":"sun"})),b,ok],W:[ring(Q,O12.at(-1).t)],L:[above(b,`찾기: ${big(fact2(12))}가지`,{tone:"bad"}),under(ok,"확인: 12번 더하기",{tone:"ok"})]}; }},
        {n:"택배에서는",k:"직접 해보기",h:"트럭이 여러 대면 나눠서 돌아요",
         b:`<p>창고에서 트럭 여러 대가 나가요. 창고를 가운데 두고 <b>방향별로 집을 나눈 뒤</b>, 트럭마다 가까운 데부터 길을 잡고 2-opt로 다듬어요.</p>`,
         c:S=>{ const r=trucks(S.tk), tot=r.reduce((a,x)=>a+x.len,0), mx=Math.max(...r.map(x=>x.len)); return ctl(range("트럭","tk",S.tk,1,4,1,S.tk+"대","1대","4대"))+`<p>모두 ${f1(tot)}km를 달리고, 가장 오래 걸리는 트럭은 <b>${f1(mx)}km</b>예요. ${S.tk>1?"트럭이 늘면 다 합친 거리는 늘지만, 배달은 일찍 끝나요.":"한 대가 모든 집을 돌아요."}</p>`; },
         r:`실제 택배는 트럭에 실을 수 있는 양, 약속한 시간, 막히는 길까지 따져요. 그래서 여러 방법을 섞어서 그럴듯한 답을 빨리 찾아요.`,
         scene:S=>{ const r=trucks(S.tk), P=[DEPOT,...HOME], dep=part("tower","depot",0,0,{w:64,d:56,h:64,m:"white"}), B=[dep], W=[], Lb=[under(dep,"창고")];
           r.forEach((x,g)=>{ x.grp.forEach(i=>B.push(dot(i,P[i],{m:TN[g]}))); W.push(ring(P,x.t,{tone:TW[g],flow:go2(9,TN[g],3)})); const tr=part("algo4Truck","tr"+g,-240+g*160,280,{m:TN[g]}); B.push(tr); Lb.push((g%2?under:above)(tr,`${g+1}호 ${f1(x.len)}km`,{tone:g===0?"sun":"mute"})); });
           return {B,W,L:Lb}; }}
      ]};
    return L;
  })();
  return [astar,topo,flow,tour];
})();
