"use strict";
/* ═════════ 4장 짝짓기와 응용 ═════════ */
const [BIPARTITE,MATCHING,HALLTHM,STABLE,SCHEDULE,TOURNEY]=(()=>{
  /* ───── 새 부품: 그래프의 점, 우승컵 ───── */
  ART.discrete4Dot=(w,d,h,o)=>{ const x=w/2, y=d/2, r=w/2-3; return (o.ring?disc(x,y,0,r+10,"var(--sun)"):"")+cyl(x,y,0,r,h,MAT[o.m||"white"])+(o.text?word(o.text,"S",x,y,h,o.fs||20,"#1c2940"):""); };
  SIZE.discrete4Dot=[62,62,20];
  ART.discrete4Cup=(w,d,h,o)=>{ const x=w/2, y=d/2, m=MAT[o.m||"sun"]; return cyl(x,y,0,w*.34,h*.14,MAT.steel)+cyl(x,y,h*.14,w*.09,h*.3,m)+cyl(x,y,h*.44,w*.3,h*.2,m)+cyl(x,y,h*.64,w*.38,h*.36,m)+disc(x,y,h,w*.28,"rgba(80,50,0,.35)",NOL)+ico("star","S",x,y+w*.3,h*.78,w*.34,"#fff",2); };
  SIZE.discrete4Cup=[84,84,110];

  /* ───── 함께 쓰는 도우미 ───── */
  const dot=(id,x,y,o={})=>part("discrete4Dot",id,x,y,o);
  const mid=b=>[b.x+b.w/2,b.y+b.d/2];
  const seg=(a,b,tone="solid",o={})=>{ const [x1,y1]=mid(a); let [x2,y2]=mid(b); if(o.arrow){ const n=Math.hypot(x2-x1,y2-y1)||1; x2-=(x2-x1)/n*38; y2-=(y2-y1)/n*38; } return {p:[[x1,y1,3],[x2,y2,3]],tone,...o}; };
  // 두 편으로 놓기: 왼편 L, 오른편 R
  const two=(ln,rn,o={})=>{ const sp=o.sp||100, gx=o.gx||150, col=(names,x,key,st)=>names.map((t,i)=>dot(key+i,x,(i-(names.length-1)/2)*sp,{text:t,m:"white",...st?.(i)})); return {A:col(ln,-gx,"l",o.l),B:col(rn,gx,"r",o.r)}; };
  const ring=(n,r,f)=>seq(n,i=>{ const t=i/n*2*Math.PI-Math.PI*.75; return dot("c"+i,Math.cos(t)*r,Math.sin(t)*r,f(i)); });
  const tag=(id,x,y,text,tone="mute",z=0,dy=0)=>({id,x,y,z,dy,text,tone});
  const btns=(label,name,list,on)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-run="${name}" data-text="${i}" aria-pressed="${!!on?.(i)}">${t}</button>`).join("")}</div>`;
  const uniq=a=>[...new Set(a)];
  const mk=(n,k,h,b,rest)=>({n,k,h,b:`<p>${b}</p>`,...rest});
  const T="직접 해보기", G="개념";
  // 색칠: k가지 색, 한 색에 cap개까지. 되면 색 목록, 안 되면 null
  const colorable=(n,E,k,cap=99)=>{ const c=Array(n).fill(-1), used=Array(k).fill(0); const go=i=>{ if(i===n) return true; for(let v=0;v<k;v++){ if(used[v]>=cap||E.some(([a,b])=>(a===i&&c[b]===v)||(b===i&&c[a]===v))) continue; c[i]=v; used[v]++; if(go(i+1)) return true; c[i]=-1; used[v]--; } return false; }; return go(0)?c:null; };
  const minColor=(n,E,cap=99)=>{ let k=1; while(!colorable(n,E,k,cap)) k++; return k; };
  // 두 편 매칭: adj[i]는 왼쪽 i와 이어진 오른쪽 번호, m[i]는 지금 짝(-1은 없음). 짝을 늘리는 길 [왼,오,왼,오,…]
  const augPath=(adj,m)=>{ const owner={}; m.forEach((r,l)=>{ if(r>=0) owner[r]=l; }); const q=adj.map((_,l)=>l).filter(l=>m[l]<0).map(l=>[l]), seen=new Set();
    while(q.length){ const path=q.shift(), l=path.at(-1); for(const r of adj[l]){ if(seen.has(r)||m[l]===r) continue; seen.add(r); if(owner[r]===undefined) return [...path,r]; q.push([...path,r,owner[r]]); } } return null; };
  const flip=(m,path)=>{ const n=[...m]; for(let i=0;i<path.length;i+=2) n[path[i]]=path[i+1]; return n; };
  const maxMatch=adj=>{ let m=adj.map(()=>-1), p; while((p=augPath(adj,m))) m=flip(m,p); return m; };
  const count=m=>m.filter(r=>r>=0).length;
  const edgesOf=adj=>adj.flatMap((a,l)=>a.map(r=>[l,r]));

  /* ═════ 1. 두 편 그래프 ═════ */
  const bipartite=(()=>{
    const PT=[[-210,-100],[-70,-160],[70,-60],[-90,0],[60,110],[210,20],[-200,110],[220,-140]], E=[[0,1],[1,2],[2,3],[3,0],[2,5],[4,5],[3,4],[0,6],[6,4],[2,7]];
    const side=colorable(8,E,2);
    const COL=["white","acc","sun"], NAME="ABCDEFGHI";
    // 한 겹씩 번져 칠하기
    const depth=(()=>{ const d=Array(8).fill(-1); d[0]=0; for(let t=0;t<8;t++) E.forEach(([a,b])=>{ for(const [u,v] of [[a,b],[b,a]]) if(d[u]===t&&d[v]<0) d[v]=t+1; }); return d; })(), DEEP=Math.max(...depth);
    // 홀수 고리 찾기
    const FE2=[[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6],[6,3],[1,7],[7,8],[8,0]], FP2=[[-170,-80],[-30,-150],[40,-20],[-120,60],[190,-60],[140,100],[10,150],[-60,-280],[-220,-220]];
    const LOOP2=[[0,1,2,3],[2,4,5,6,3],[0,1,7,8],[0,1,2,4,5,6,3]];
    const SITU=["학생과 동아리","일꾼과 일","친구 관계","바둑판 이웃"];
    const QUIZG=[{n:6,E:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3]]},{n:6,E:[[0,1],[1,2],[2,3],[3,4],[4,0],[4,5],[5,2]]},{n:6,E:[[0,3],[0,4],[1,3],[1,5],[2,4],[2,5]]}];
    return {id:"bipartite",title:"두 편으로 나뉜 그래프",sub:"선이 언제나 다른 편 사이에만 있는 그래프를 알아보고 판정해요.",legend:"점과 선은 설명을 위해 만든 예시예요.",key:"이분 그래프 두 색 칠하기 홀수 고리",
      init:()=>({step:0,paint:Array(8).fill(0),tap:0,wave:0,n:4,loop:0,situ:0,g:0,ans:0,walk:1}),
      changed:(S,k)=>{ if(k==="tap") S.paint=S.paint.map((v,i)=>i===S.tap?(v+1)%3:v); if(k==="g") S.ans=0; },
      acts:{paint:(S,t)=>{ S.paint=S.paint.map((v,i)=>i===+t?(v+1)%3:v); }, wipeP:S=>{ S.paint=Array(8).fill(0); }, wave:S=>{ S.wave=S.wave>=DEEP+1?0:S.wave+1; }, judge:(S,t)=>{ S.ans=+t+1; }},
      goals:[["두 편 그래프의 뜻",0],["두 색으로 칠하기",2],["홀수 고리는 안 돼요",4],["상황을 그래프로 바꾸기",5],["판정하고 길 걷기",7]],
      hud:S=>{ const s=S.step, bad=E.filter(([a,b])=>S.paint[a]&&S.paint[a]===S.paint[b]).length;
        if(s===0) return [["편","2개",0],["같은 편끼리의 선","0개",1]];
        if(s===1) return [["칠한 점",S.paint.filter(Boolean).length+" / 8",0],["색이 같은 선",bad+"개",1]];
        if(s===2) return [["칠한 겹",S.wave+" / "+(DEEP+1),0],["칠한 점",depth.filter(d=>d<S.wave).length+"개",1]];
        if(s===3) return [["고리의 점",S.n+"개",0],["두 색으로",S.n%2?"안 돼요":"돼요",1]];
        if(s===4) return [["고른 고리의 선",LOOP2[S.loop].length+"개",1]];
        if(s===5) return [["장면",SITU[S.situ],0],["두 편 그래프",S.situ===2?"아닐 수 있어요":"맞아요",1]];
        if(s===6) return [["문제",S.g+1+" / 3",0],["내 판정",["아직","두 편","두 편 아님"][S.ans],1]];
        return [["걸은 수",S.walk+"걸음",0],["지금 있는 편",S.walk%2?"동아리 쪽":"학생 쪽",1]]; },
      steps:[
        mk("두 편",G,"선은 다른 편끼리만",`축구 경기의 청팀과 백팀처럼 점을 두 편으로 나눠요. 선이 <b>항상 다른 편 사이에만</b> 있으면 <b>두 편 그래프</b>(이분 그래프)예요.`,
          {r:`학생과 동아리, 승객과 좌석처럼 종류가 둘인 관계에 자주 나와요.`,
           scene:()=>{ const {A,B}=two(["민","서","준"],["축","미","과"],{l:()=>({m:"acc"}),r:()=>({m:"sun"})}); return {B:[...A,...B],W:[[0,0],[0,1],[1,1],[2,1],[2,2]].map(([a,b])=>seg(A[a],B[b])),L:[tag("tl",-150,-180,"학생","mute"),tag("tr",150,-180,"동아리","sun")]}; }}),
        mk("칠해 보기",T,"두 색으로 칠해 봐요",`점을 누를 때마다 색이 바뀌어요. 선의 양 끝이 <b>늘 다른 색</b>이 되게 8개를 모두 칠해 보세요.`,
          {c:S=>{ const bad=E.filter(([a,b])=>S.paint[a]&&S.paint[a]===S.paint[b]).length, all=S.paint.every(Boolean); return ctl(btns("점 누르기","paint",[...NAME.slice(0,8)],i=>S.paint[i])+GAP+act("wipeP","모두 지우기",1))+`<p>${bad?`빨간 선 ${bad}개는 양 끝 색이 같아요.`:all?"성공이에요! 두 색이 곧 두 편이라서 이 그래프는 <b>두 편 그래프</b>예요.":"아직 빨간 선은 없어요."}</p>`; },
           scene:S=>{ const v=PT.map(([x,y],i)=>dot("v"+i,x,y,{text:NAME[i],m:COL[S.paint[i]],hit:["tap",i]})); return {B:v,W:E.map(([a,b])=>seg(v[a],v[b],S.paint[a]&&S.paint[a]===S.paint[b]?"bad":"solid"))}; }}),
        mk("번져 칠하기",T,"한 겹씩 번져 칠해요",`A를 파랑으로 칠하면 이웃은 노랑일 수밖에 없어요. 그 이웃은 다시 파랑이에요. 한 겹씩 번지게 해 보세요.`,
          {c:S=>ctl(act("wave",S.wave>DEEP?"처음부터":"한 겹 칠하기"))+`<p>${!S.wave?"아직 아무 점도 안 칠했어요.":S.wave>DEEP?"모두 칠했는데 부딪힌 선이 없어요. 두 편 그래프예요.":`A에서 ${S.wave-1}걸음 안의 점까지 칠했어요.`}</p>`,
           r:`색을 고를 여지가 없으니, 부딪히면 그 덩어리는 두 색으로 칠할 수 없어요.`,
           scene:S=>{ const on=i=>depth[i]<S.wave, v=PT.map(([x,y],i)=>dot("v"+i,x,y,{text:NAME[i],m:on(i)?(depth[i]%2?"sun":"acc"):"white",ring:on(i)&&depth[i]===S.wave-1&&S.wave<=DEEP+1})); return {B:v,W:E.map(([a,b])=>seg(v[a],v[b],on(a)&&on(b)?"solid":"mute"))}; }}),
        mk("홀수 고리",T,"고리의 길이를 바꿔 봐요",`처음으로 돌아오는 길이 <b>고리</b>예요. 고리를 따라 두 색을 번갈아 칠하면 마지막 선은 어떻게 될까요?`,
          {c:S=>ctl(range("고리의 점 수","n",S.n,3,8,1,S.n+"개","3개","8개"))+`<p>${S.n%2?`점이 ${S.n}개(홀수)라서 마지막에 같은 색끼리 만나요.`:`점이 ${S.n}개(짝수)라서 딱 맞게 번갈아 칠해져요.`}</p>`,
           r:`<b style="display:inline">홀수 고리</b>가 하나라도 있으면 두 편 그래프가 아니에요. 하나도 없으면 두 편 그래프예요.`,
           scene:S=>{ const v=ring(S.n,170,i=>({text:String(i+1),m:i%2?"sun":"acc"})); return {B:v,W:v.map((a,i)=>seg(a,v[(i+1)%S.n],S.n%2&&i===S.n-1?"bad":"solid")),V:[[-210,-210,0],[210,210,20]]}; }}),
        mk("고리 찾기",T,"홀수 고리를 찾아내요",`이 그래프는 두 편이 아니에요. 증거가 되는 <b>홀수 고리</b>를 골라 보세요.`,
          {c:S=>{ const n=LOOP2[S.loop].length; return ctl(picks("어느 고리를 볼까요?","loop",LOOP2.map(l=>l.map(i=>NAME[i]).join("")),S.loop))+`<p>${n%2?`선이 <b>${n}개</b>로 홀수예요. 이 고리 하나가 증거예요.`:`선이 ${n}개로 짝수예요. 이 고리는 두 색으로 칠해져요.`}</p>`; },
           r:`‘안 돼요’를 보일 때는 홀수 고리 하나만 내밀면 충분해요.`,
           scene:S=>{ const l=LOOP2[S.loop], v=FP2.map(([x,y],i)=>dot("f"+i,x,y,{text:NAME[i],m:l.includes(i)?"sun":"white"})), inl=(a,b)=>l.some((u,k)=>{ const w=l[(k+1)%l.length]; return (u===a&&w===b)||(u===b&&w===a); }); return {B:v,W:FE2.map(([a,b])=>seg(v[a],v[b],inl(a,b)?(l.length%2?"bad":"acc"):"mute"))}; }}),
        mk("바꿔 그리기",T,"상황을 그래프로 바꿔요",`무엇을 점으로, 무엇을 선으로 할지 정해요. 장면을 바꿔 가며 두 편이 나오는지 보세요.`,
          {c:S=>ctl(picks("장면","situ",SITU,S.situ))+`<p>${["선은 ‘들고 싶다’예요. 학생끼리, 동아리끼리는 이을 일이 없어 두 편이에요.","선은 ‘할 수 있다’예요. 일꾼 편과 일 편으로 나뉘어요.","셋이 서로 친구면 삼각형, 곧 홀수 고리예요. 두 편이 아니에요.","칸이 점, 맞닿으면 선이에요. 흑백 무늬가 곧 두 편이에요."][S.situ]}</p>`,
           scene:S=>{ if(S.situ<2){ const {A,B}=two(S.situ?["민","서","준"]:["하","지","윤"],S.situ?["청","빨","요"]:["축","미","과"],{l:()=>({m:"acc"}),r:()=>({m:"sun"})}); return {B:[...A,...B],W:(S.situ?[[0,0],[0,2],[1,1],[2,1],[2,2]]:[[0,0],[1,0],[1,1],[2,2],[0,1]]).map(([a,b])=>seg(A[a],B[b])),L:[tag("tl",-150,-180,S.situ?"일꾼":"학생"),tag("tr",150,-180,S.situ?"일":"동아리","sun")]}; }
             if(S.situ===2){ const v=[["민",-150,60],["서",0,-110],["준",100,80],["하",230,-40]].map(([t,x,y],i)=>dot("s"+i,x,y,{text:t,m:i<3?"sun":"white"})); return {B:v,W:[[0,1],[1,2],[2,0],[2,3]].map(([a,b])=>seg(v[a],v[b],b===3?"solid":"bad")),L:[tag("tl",0,-110,"서로 친구 셋","bad",20,-34)]}; }
             const v=seq(9,i=>dot("g"+i,(i%3-1)*110,(Math.floor(i/3)-1)*110,{text:"",m:(i%3+Math.floor(i/3))%2?"sun":"acc"})), W=[]; seq(9,i=>{ if(i%3<2) W.push(seg(v[i],v[i+1])); if(i<6) W.push(seg(v[i],v[i+3])); }); return {B:v,W}; }}),
        mk("판정하기",T,"두 편일까요, 아닐까요?",`그림을 보고 먼저 판정해요. 고르면 점을 칠해서 까닭을 보여 줘요.`,
          {c:S=>{ const G0=QUIZG[S.g], ok=!!colorable(6,G0.E,2); return ctl(picks("문제","g",["1번","2번","3번"],S.g)+GAP+btns("내 판정","judge",["두 편이에요","아니에요"],i=>S.ans===i+1))+`<p>${!S.ans?"홀수 고리가 숨어 있는지 따라가 보세요.":(S.ans===1)===ok?`맞았어요. ${ok?"두 색으로 모두 칠해졌어요.":"빨간 선이 홀수 고리 때문에 생겨요."}`:`다시 봐요. ${ok?"두 색으로 빠짐없이 칠해져요.":"빨간 선처럼 색이 부딪혀요."}`}</p>`; },
           scene:S=>{ const G0=QUIZG[S.g]; let c=colorable(6,G0.E,2); const ok=!!c; if(!c) c=[0,1,0,1,0,1];
             const pos=S.g===2?[[-160,-130],[-160,0],[-160,130],[140,-130],[140,0],[140,130]]:seq(6,i=>{ const t=i/6*2*Math.PI-Math.PI*.75; return [Math.cos(t)*180,Math.sin(t)*180]; }), v=pos.map(([x,y],i)=>dot("q"+i,x,y,{text:String(i+1),m:S.ans?(c[i]?"sun":"acc"):"white"}));
             return {B:v,W:G0.E.map(([a,b])=>seg(v[a],v[b],S.ans&&!ok&&c[a]===c[b]?"bad":"solid")),V:[[-220,-220,0],[220,220,20]]}; }}),
        mk("번갈아 길",T,"길을 걸으면 편이 번갈아요",`두 편 그래프에서 선을 하나 건널 때마다 편이 바뀌어요. 걸음 수를 늘려 보세요.`,
          {c:S=>ctl(range("걸음 수","walk",S.walk,1,5,1,S.walk+"걸음","1","5"))+`<p>${S.walk}걸음은 ${S.walk%2?"홀수라서 <b>반대편</b>":"짝수라서 <b>출발한 편</b>"}에 도착해요.</p>`,
           r:`이렇게 번갈아 가는 길이 다음 레슨에서 짝을 늘리는 열쇠예요.`,
           scene:S=>{ const path=[["l",0],["r",0],["l",1],["r",1],["l",2],["r",2]], {A,B}=two(["1","2","3"],["가","나","다"],{sp:130}), at=([s,i])=>(s==="l"?A:B)[i]; path.forEach((q,k)=>{ const b=at(q); b.m=k<=S.walk?(k%2?"sun":"acc"):"white"; b.ring=k===S.walk; });
             return {B:[...A,...B],W:path.slice(1).map((q,k)=>seg(at(path[k]),at(q),k<S.walk?"acc":"mute")),L:[tag("tl",-150,-230,"학생 쪽"),tag("tr",150,-230,"동아리 쪽","sun")]}; }})
      ]};
  })();

  /* ═════ 2. 매칭 ═════ */
  const matching=(()=>{
    const WK=["민","서","준","하","지"], JB=["청","빨","요","장","화"];
    const A1=[[0,1],[0,2],[1,2]], A2=[[0,1],[0],[2,1],[2,3]];
    const A4=[[0,1],[0],[1,2],[2,3]], M4=[0,-1,1,2], PATH=augPath(A4,M4);
    const CASE=[{adj:A4,m:[0,-1,1,2],name:"가"},{adj:A4,m:[1,0,2,3],name:"나"},{adj:[[0],[0,1],[1],[2,3]],m:[0,1,-1,2],name:"다"}];
    const rand=seed=>{ const r=rng(seed*7+3); return WK.map(()=>{ const a=seq(5,j=>j).filter(()=>r()<.34); return a.length?a:[Math.floor(r()*5)]; }); };
    const toggle=(sel,l,r)=>{ if(sel.some(([a,b])=>a===l&&b===r)) return {sel:sel.filter(([a,b])=>!(a===l&&b===r)),msg:""}; if(sel.some(([a,b])=>a===l||b===r)) return {sel,msg:"이미 짝이 있는 점이에요. 먼저 그 선을 빼요."}; return {sel:[...sel,[l,r]],msg:""}; };
    const label=(l,r)=>`${WK[l]}·${JB[r]}`;
    const scn=(adj,onTone,o={})=>{ const n=adj.length, k=o.right||Math.max(...adj.flat())+1, {A,B}=two(WK.slice(0,n),JB.slice(0,k),{sp:n>4?96:110,l:i=>({m:o.lm?.(i)||"acc"}),r:j=>({m:o.rm?.(j)||"sun"})}); return {B:[...A,...B],W:edgesOf(adj).map(([l,r])=>seg(A[l],B[r],onTone(l,r))),L:[tag("tl",-150,-n*55-30,"일꾼"),tag("tr",150,-n*55-30,"일","sun")],V:[[-190,-280,0],[190,280,20]]}; };
    const picker=(adj,sel)=>btns("선 고르기 (다시 누르면 빼요)","pick",edgesOf(adj).map(([l,r])=>label(l,r)),i=>{ const [l,r]=edgesOf(adj)[i]; return sel.some(([a,b])=>a===l&&b===r); });
    const has=(sel,l,r)=>sel.some(([a,b])=>a===l&&b===r);
    return {id:"matching",title:"짝짓기: 매칭",sub:"점마다 선 하나만 골라 가장 많이 짝짓는 방법을 찾아요.",legend:"일꾼과 일은 예시이고, 짝의 수는 실제로 계산해요.",key:"matching 최대 매칭 증가 경로 유량",
      init:()=>({step:0,s1:[],s2:[],msg:"",walk:0,flipped:0,cs:0,say:0,seed:1,m:[-1,-1,-1,-1,-1],last:null}),
      enter:S=>{ S.msg=""; },
      changed:(S,k)=>{ if(k==="seed"){ S.m=[-1,-1,-1,-1,-1]; S.last=null; } if(k==="cs") S.say=0; },
      acts:{pick:(S,t)=>{ const adj=S.step===1?A1:A2, key=S.step===1?"s1":"s2", [l,r]=edgesOf(adj)[+t], o=toggle(S[key],l,r); S[key]=o.sel; S.msg=o.msg; },
        clearM:S=>{ S[S.step===1?"s1":"s2"]=[]; S.msg=""; }, walk:S=>{ S.walk=S.walk>=PATH.length-1?0:S.walk+1; }, judge:(S,t)=>{ S.say=+t+1; },
        grow:S=>{ const p=augPath(rand(S.seed),S.m); if(p){ S.m=flip(S.m,p); S.last=p; } }, again:S=>{ S.m=[-1,-1,-1,-1,-1]; S.last=null; }},
      goals:[["매칭의 뜻",0],["가장 큰 매칭",2],["번갈아 가는 길",4],["더 못 늘리는 때",5],["다섯 명 실험",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["짝","3쌍",0]]; if(s===1) return [["고른 짝",S.s1.length+"쌍",1]]; if(s===2) return [["고른 짝",S.s2.length+"쌍",1],["가장 많으면",count(maxMatch(A2))+"쌍",0]];
        if(s===3) return [["지금 짝","3쌍",0],["걸은 수",S.walk+" / "+(PATH.length-1),1]]; if(s===4) return [["짝",(S.flipped?4:3)+"쌍",1]];
        if(s===5) return [["지금 짝",count(CASE[S.cs].m)+"쌍",0]]; if(s===6) return [["짝",count(S.m)+"쌍",1],["가장 많으면",count(maxMatch(rand(S.seed)))+"쌍",0]]; return [["최대 흐름","= 최대 매칭",1]]; },
      steps:[
        mk("매칭",G,"한 사람에 일 하나",`일꾼마다 일 하나, 일마다 한 사람만 맡겨요. 이렇게 <b>점을 함께 쓰지 않는 선</b>을 고른 것이 <b>매칭</b>(짝짓기)이에요.`,
          {r:`파란 굵은 선이 고른 짝이에요. 흐린 선은 할 수는 있지만 안 고른 일이에요.`,
           scene:()=>scn([[0,1],[1,2],[2]],(l,r)=>[[0,0],[1,1],[2,2]].some(([a,b])=>a===l&&b===r)?"acc":"mute")}),
        mk("골라 보기",T,"선을 골라 짝을 지어요",`선은 ‘이 일을 할 수 있다’는 뜻이에요. 한 점에 선이 두 개 붙지 않게 골라 보세요.`,
          {c:S=>ctl(picker(A1,S.s1)+GAP+act("clearM","모두 빼기",1))+`<p>${S.msg||(S.s1.length===3?"세 명 모두 일을 얻었어요.":S.s1.length?`지금 ${S.s1.length}쌍이에요.`:"아직 고른 선이 없어요.")}</p>`,
           scene:S=>scn(A1,(l,r)=>has(S.s1,l,r)?"acc":"solid")}),
        mk("최대 찾기",T,"가장 많이 짝지어 봐요",`이번에는 네 명이에요. 아무렇게나 고르면 중간에 막힐 수 있어요. <b>4쌍</b>을 만들어 보세요.`,
          {c:S=>{ const n=S.s2.length, stuck=!edgesOf(A2).some(([l,r])=>!S.s2.some(([a,b])=>a===l||b===r)); return ctl(picker(A2,S.s2)+GAP+act("clearM","모두 빼기",1))+`<p>${S.msg||(n===4?"4쌍, <b>최대 매칭</b>이에요. 더 큰 것은 없어요.":stuck?`${n}쌍에서 막혔어요. 선을 더는 못 넣지만 최대는 아니에요.`:`지금 ${n}쌍이에요.`)}</p>`; },
           scene:S=>scn(A2,(l,r)=>has(S.s2,l,r)?"acc":"solid")}),
        mk("길 따라가기",T,"짝 없는 사람에서 출발해요",`서는 짝이 없어요. <b>안 고른 선 → 고른 선 → 안 고른 선</b> 순서로 번갈아 걸어 봐요.`,
          {c:S=>{ const w=S.walk; return ctl(act("walk",w>=PATH.length-1?"처음부터":"한 걸음"))+`<p>${!w?"서에서 출발해요.":w>=PATH.length-1?"짝 없는 일에 도착했어요. 이게 <b>짝을 늘리는 길</b>이에요.":w%2?"이 일은 이미 주인이 있어요. 그 짝을 따라가요.":"일을 빼앗길 사람에게 왔어요. 다른 일을 찾아요."}</p>`; },
           r:`어려운 말로 증가 경로라고 해요.`,
           scene:S=>{ const on=(l,r)=>seq(S.walk,k=>k%2?[PATH[k+1],PATH[k]]:[PATH[k],PATH[k+1]]).some(([a,b])=>a===l&&b===r), now=PATH[S.walk]; return scn(A4,(l,r)=>on(l,r)?(M4[l]===r?"acc":"sun"):M4[l]===r?"acc":"mute",{lm:i=>S.walk%2===0&&i===now?"green":"acc",rm:j=>S.walk%2===1&&j===now?"green":"sun"}); }}),
        mk("뒤집기",T,"길 위의 선을 뒤집어요",`길 위에서 고른 선은 빼고, 안 고른 선은 골라요. 짝이 몇 쌍이 될까요?`,
          {c:S=>ctl(picks("상태","flipped",["뒤집기 전","뒤집은 뒤"],S.flipped))+`<p>${S.flipped?"3쌍이 <b>4쌍</b>이 됐어요. 길 양 끝이 새로 짝을 얻고, 중간 사람은 상대만 바뀌어요.":"길에는 안 고른 선이 고른 선보다 하나 더 많아요."}</p>`,
           r:`그래서 뒤집을 때마다 짝이 꼭 하나 늘어요.`,
           scene:S=>{ const m=S.flipped?flip(M4,PATH):M4; return scn(A4,(l,r)=>m[l]===r?"acc":"mute",{lm:i=>m[i]<0?"white":"acc",rm:j=>m.includes(j)?"sun":"white"}); }}),
        mk("늘릴 수 있나",T,"더 늘릴 수 있는지 판정해요",`그런 길이 <b>하나도 없으면</b> 이미 최대예요. 흰 점이 짝 없는 점이에요.`,
          {c:S=>{ const {adj,m}=CASE[S.cs], p=augPath(adj,m); return ctl(picks("상황","cs",CASE.map(c=>c.name),S.cs)+GAP+btns("내 판정","judge",["늘릴 수 있어요","최대예요"],i=>S.say===i+1))+`<p>${!S.say?"짝 없는 일꾼에서 길을 찾아 보세요.":`${(S.say===1)===!!p?"맞았어요.":"아니에요."} ${p?`${p.map((v,i)=>i%2?JB[v]:WK[v]).join(" → ")} 길이 있어요.`:count(m)===4?"모두 짝이 있어 더 늘릴 수 없어요.":"짝 없는 일꾼에서 어떤 길로 가도 막혀요. 최대예요."}`}</p>`; },
           scene:S=>{ const {adj,m}=CASE[S.cs], p=S.say?augPath(adj,m):null, on=(l,r)=>p&&p.some((v,k)=>k%2===0&&v===l&&(p[k+1]===r||p[k-1]===r)); return scn(adj,(l,r)=>m[l]===r?"acc":on(l,r)?"sun":"solid",{right:4,lm:i=>m[i]<0?"white":"acc",rm:j=>m.includes(j)?"sun":"white"}); }}),
        mk("다섯 명 실험",T,"길 찾기를 되풀이해요",`일꾼 5명, 일 5개예요. 버튼을 누를 때마다 길 하나를 찾아 뒤집어요.`,
          {c:S=>{ const adj=rand(S.seed), p=augPath(adj,S.m), n=count(S.m); return ctl(range("문제 번호","seed",S.seed,1,9,1,S.seed+"번","1","9")+GAP+act("grow",p?"짝 하나 늘리기":"더 늘릴 길 없음")+act("again","처음부터",1))+`<p>${p?`지금 ${n}쌍이에요.`:n===5?"다섯 명 모두 짝을 얻었어요.":`${n}쌍이 최대예요. 누군가는 짝을 못 얻어요.`}</p>`; },
           scene:S=>scn(rand(S.seed),(l,r)=>S.m[l]===r?"acc":"mute",{right:5,lm:i=>S.m[i]<0?"white":"acc",rm:j=>S.m.includes(j)?"sun":"white"})}),
        mk("흐름과 연결",G,"물 흐름 문제로도 풀려요",`출발점에서 일꾼에게, 일에서 도착점으로 <b>1칸짜리 관</b>을 이어요. algo 앱의 유량 문제와 같아져요.`,
          {r:`흐를 수 있는 가장 큰 양이 가장 큰 짝의 수와 같아요.`,
           scene:()=>{ const s=part("hub","src",-300,0,{w:80,d:80,icon:"play"}), t=part("hub","snk",300,0,{w:80,d:80,icon:"check",m:"sun"}), {A,B}=two(["민","서","준"],["청","빨","요"],{sp:120,gx:100,l:()=>({m:"acc"}),r:()=>({m:"sun"})}), on=[[0,0],[1,1],[2,2]];
             return {B:[s,...A,...B,t],W:[...A.map(a=>seg(s,a,"road",{flow:go2(1.6)})),...B.map(b=>seg(b,t,"road",{flow:go2(1.6)})),...[[0,0],[0,1],[1,1],[2,1],[2,2]].map(([a,b])=>seg(A[a],B[b],on.some(([x,y])=>x===a&&y===b)?"acc":"mute"))],L:[under(s,"출발"),under(t,"도착")]}; }})
      ]};
  })();

  /* ═════ 3. 홀의 조건 ═════ */
  const hall=(()=>{
    const ST=["민","서","준","하"], CL=["축","미","과","음"];
    const G1=[[0,1],[0],[1,2],[2,3]], G2=[[0,1],[0,1],[0,1],[1,2,3]];
    const CHK=[[[0,1],[1,2],[2,3],[3,0]],[[0],[0,1],[0,1],[2,3]],[[0,1,2],[1],[1,2],[3]]];
    const FIX=[[0],[0],[0,1,2],[1,2,3]], ADD=[[0,1],[1,1],[2,3],[3,0]];
    const nb=(adj,set)=>uniq(set.flatMap(i=>adj[i]));
    const groups=n=>seq((1<<n)-1,k=>seq(n,i=>i).filter(i=>(k+1)>>i&1));
    const bad=adj=>groups(adj.length).filter(g=>nb(adj,g).length<g.length).sort((a,b)=>a.length-b.length)[0];
    const names=g=>g.map(i=>ST[i]).join("·");
    const scn=(adj,o={})=>{ const n=adj.length, {A,B}=two(ST.slice(0,n),CL.slice(0,o.right||4),{sp:105,l:i=>({m:"acc",...o.l?.(i)}),r:j=>({m:"sun",...o.r?.(j)})}); return {B:[...A,...B],W:edgesOf(adj).map(([a,b])=>seg(A[a],B[b],o.tone?.(a,b)||"solid")),L:[tag("tl",-150,-240,"학생"),tag("tr",150,-240,"동아리","sun")],V:[[-190,-260,0],[190,240,20]]}; };
    const assign=(S,key,adj)=>{ const got=S[key].map((k,i)=>k<0?-1:adj[i][k]), clash=j=>got.filter(x=>x===j).length>1; return {got,clash,ok:got.every((j,i)=>j>=0&&!clash(j))}; };
    const tryStep=(key,adj)=>({c:S=>{ const {got,clash,ok}=assign(S,key,adj), any=got.some(clash); return ctl(btns("누를 때마다 다음 동아리로","cycle",got.map((j,i)=>`${ST[i]} ${j<0?"?":CL[j]}`),i=>got[i]>=0)+GAP+act("reset","처음부터",1))+`<p>${ok?"모두 서로 다른 동아리에 들어갔어요!":any?"빨간 동아리에 두 명 이상이 몰렸어요.":"동아리 하나에는 한 명만 들어가요."}</p>`; },
      scene:S=>{ const {got,clash}=assign(S,key,adj); return scn(adj,{right:Math.max(...adj.flat())+1,tone:(a,b)=>got[a]===b?(clash(b)?"bad":"acc"):"mute",r:j=>({m:clash(j)?"bad":got.includes(j)?"sun":"white"})}); }});
    return {id:"hall",title:"결혼 정리: 짝이 가능한 조건",sub:"모두에게 짝을 줄 수 있는지, 무리의 이웃 수를 세어 알아내요.",legend:"학생과 동아리는 예시이고, 판정은 모든 무리를 실제로 세어요.",key:"홀의 정리 Hall 이웃 배정",
      init:()=>({step:0,a:[-1,-1,-1,-1],b:[-1,-1,-1,-1],set:[],g:0,say:0,add:-1,k:3,m:3}),
      changed:(S,k)=>{ if(k==="g") S.say=0; },
      acts:{cycle:(S,t)=>{ const key=S.step===0?"a":"b", adj=S.step===0?G1:G2, i=+t; S[key]=S[key].map((v,j)=>j===i?(v+1)%adj[i].length:v); }, reset:S=>{ S[S.step===0?"a":"b"]=[-1,-1,-1,-1]; },
        who:(S,t)=>{ const i=+t; S.set=S.set.includes(i)?S.set.filter(x=>x!==i):[...S.set,i].sort(); }, judge:(S,t)=>{ S.say=+t+1; }, addE:(S,t)=>{ S.add=+t; }},
      goals:[["배정 직접 해보기",0],["안 되는 까닭 찾기",2],["홀의 조건",3],["점검하고 고치기",5],["비둘기집과 잇기",6]],
      hud:S=>{ const s=S.step; if(s<2){ const adj=s?G2:G1, o=assign(S,s?"b":"a",adj), n=new Set(o.got.filter(x=>x>=0&&!o.clash(x))).size; return [["혼자 차지한 동아리",n+"곳",0],["모두 배정",o.ok?"성공":"아직",1]]; }
        if(s===2){ const n=nb(G2,S.set).length; return [["고른 학생",S.set.length+"명",0],["원하는 동아리",n+"곳",1]]; }
        if(s===3) return [["무리의 수","15가지",0],["모자란 무리",bad(G1)?"있어요":"없어요",1]];
        if(s===4) return [["문제",S.g+1+" / 3",0],["내 판정",["아직","돼요","안 돼요"][S.say],1]];
        if(s===5){ const adj=FIX.map((a,i)=>S.add>=0&&ADD[S.add][0]===i?uniq([...a,ADD[S.add][1]]):a); return [["모자란 무리",S.add<0||bad(adj)?"있어요":"없어요",1]]; }
        return [["학생",S.k+"명",0],["동아리",S.m+"곳",0],["모두 배정",S.k<=S.m?"돼요":"안 돼요",1]]; },
      steps:[
        mk("배정 해보기",T,"모두 동아리에 넣어 봐요",`선은 ‘들고 싶다’예요. 동아리마다 한 자리뿐이에요. 네 명 모두 원하는 곳에 넣어 보세요.`,tryStep("a",G1)),
        mk("막히는 경우",T,"아무리 해도 안 돼요",`이번에도 넣어 보세요. 민, 서, 준이 원하는 곳을 잘 살펴봐요.`,{...tryStep("b",G2),r:`세 사람이 축구와 미술 두 곳만 원해요. 두 자리에 세 명은 못 앉아요.`}),
        mk("무리 찾기",T,"모자란 무리를 골라내요",`학생 몇 명을 골라 <b>그들이 원하는 동아리</b>를 모두 모아요. 사람보다 동아리가 적은 무리를 찾아요.`,
          {c:S=>{ const n=nb(G2,S.set).length, k=S.set.length; return ctl(btns("학생 고르기","who",ST,i=>S.set.includes(i)))+`<p>${!k?"학생을 눌러 무리를 만들어요.":n<k?`${names(S.set)}: <b>${k}명</b>인데 동아리는 <b>${n}곳</b>뿐이에요. 배정할 수 없다는 증거예요.`:`${names(S.set)}: ${k}명에 동아리 ${n}곳. 이 무리는 괜찮아요.`}</p>`; },
           scene:S=>{ const n=nb(G2,S.set), short=S.set.length>n.length; return scn(G2,{l:i=>({ring:S.set.includes(i),m:S.set.includes(i)?(short?"bad":"acc"):"white"}),r:j=>({m:n.includes(j)?"sun":"white",ring:n.includes(j)}),tone:a=>S.set.includes(a)?(short?"bad":"acc"):"mute"}); }}),
        mk("홀의 조건",G,"이웃 수 ≥ 사람 수",`어떤 무리를 골라도 <b>원하는 곳의 수가 사람 수 이상</b>이면 모두 배정할 수 있어요. 거꾸로도 맞아요. <b>홀의 결혼 정리</b>예요.`,
          {c:()=>table(["무리 크기","가장 적은 이웃"],[1,2,3,4].map(k=>[k+"명",Math.min(...groups(4).filter(g=>g.length===k).map(g=>nb(G1,g).length))+"곳"])),
           r:`1935년 필립 홀이 증명했어요. 원래 짝짓기를 결혼에 빗대어 붙은 이름이에요.`,
           scene:()=>{ const m=maxMatch(G1); return scn(G1,{tone:(a,b)=>m[a]===b?"acc":"mute"}); }}),
        mk("점검하기",T,"조건이 맞는지 판정해요",`모두 배정할 수 있을까요? 모자란 무리가 있는지 살펴보고 고르세요.`,
          {c:S=>{ const adj=CHK[S.g], b=bad(adj); return ctl(picks("문제","g",["1번","2번","3번"],S.g)+GAP+btns("내 판정","judge",["모두 돼요","안 돼요"],i=>S.say===i+1))+`<p>${!S.say?"선이 적은 학생부터 살펴보면 빨라요.":`${(S.say===1)===!b?"맞았어요.":"아니에요."} ${b?`${names(b)}: ${b.length}명에 동아리 ${nb(adj,b).length}곳뿐이에요.`:"모자란 무리가 없어요. 파란 선처럼 배정돼요."}`}</p>`; },
           scene:S=>{ const adj=CHK[S.g], b=S.say?bad(adj):null, m=maxMatch(adj); return scn(adj,{l:i=>({m:b?.includes(i)?"bad":"acc"}),tone:(a,c)=>!S.say?"solid":b?(b.includes(a)?"bad":"mute"):m[a]===c?"acc":"mute"}); }}),
        mk("고치기",T,"선 하나를 더해 고쳐요",`민과 서는 둘 다 축구만 원해요. 누군가의 희망을 <b>하나만</b> 더해 모두 배정되게 해 보세요.`,
          {c:S=>{ const adj=FIX.map((a,i)=>S.add>=0&&ADD[S.add][0]===i?uniq([...a,ADD[S.add][1]]):a), b=bad(adj); return ctl(btns("무엇을 더할까요?","addE",ADD.map(([i,j])=>`${ST[i]}+${CL[j]}`),i=>S.add===i))+`<p>${S.add<0?"지금은 민·서 2명에 동아리 1곳이에요.":b?`아직 ${names(b)}: ${b.length}명에 ${nb(adj,b).length}곳이에요. 모자란 무리를 겨냥해야 해요.`:"고쳤어요! 모자란 무리의 이웃이 늘었어요."}</p>`; },
           scene:S=>{ const adj=FIX.map((a,i)=>S.add>=0&&ADD[S.add][0]===i?uniq([...a,ADD[S.add][1]]):a), b=bad(adj), m=maxMatch(adj); return scn(adj,{l:i=>({m:b?.includes(i)?"bad":"acc"}),tone:(a,c)=>S.add>=0&&ADD[S.add][0]===a&&ADD[S.add][1]===c?"sun":!b&&m[a]===c?"acc":b?.includes(a)?"bad":"mute"}); }}),
        mk("비둘기집",T,"비둘기집과 같은 이야기",`모든 학생이 같은 곳들만 원한다고 해요. 2장의 <b>비둘기집 원리</b>처럼, 사람이 자리보다 많으면 안 돼요.`,
          {c:S=>ctl(range("학생 수","k",S.k,1,4,1,S.k+"명","1명","4명")+range("원하는 동아리 수","m",S.m,1,4,1,S.m+"곳","1곳","4곳"))+`<p>${S.k<=S.m?`${S.k}명이 ${S.m}곳 중에서 하나씩 가져가면 돼요.`:`${S.k}명 > ${S.m}곳이라 적어도 ${S.k-S.m}명은 남아요.`}</p>`,
           scene:S=>{ const adj=seq(S.k,()=>seq(S.m,j=>j)); return scn(adj,{right:S.m,l:i=>({m:i<S.m?"acc":"bad"}),tone:(a,b)=>a===b?"acc":"mute"}); }})
      ]};
  })();

  /* ═════ 4. 안정 결혼 ═════ */
  const stable=(()=>{
    const JR=["민","서","준","하","지"], SR=["가","나","다","라","마"];
    const P4=[[0,1,2],[0,2,1],[0,1,2]], R4=[[1,0,2],[0,2,1],[2,0,1]];
    const P5=[[0,1,2],[1,2,0],[2,0,1]], R5=[[1,2,0],[2,0,1],[0,1,2]];
    const PERM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const inv=m=>{ const r=[]; m.forEach((j,i)=>{ if(j>=0) r[j]=i; }); return r; };
    const blocks=(m,P,R)=>{ const v=inv(m), out=[]; P.forEach((p,i)=>p.forEach(j=>{ if(p.indexOf(j)<p.indexOf(m[i])&&R[j].indexOf(i)<R[j].indexOf(v[j])) out.push([i,j]); })); return out; };
    // 제안 한 번. s={nx:다음에 물을 순번, hold:받는 쪽이 붙잡은 사람}
    const fresh=n=>({nx:Array(n).fill(0),hold:Array(n).fill(-1),ev:null,cnt:0});
    const one=(s,P,R)=>{ const i=P.findIndex((_,k)=>!s.hold.includes(k)); if(i<0) return s; const nx=[...s.nx], hold=[...s.hold], j=P[i][nx[i]++], h=hold[j]; let out=-1; if(h<0) hold[j]=i; else if(R[j].indexOf(i)<R[j].indexOf(h)){ hold[j]=i; out=h; } else out=i; return {nx,hold,ev:{i,j,out},cnt:s.cnt+1}; };
    const run=(P,R)=>{ let s=fresh(P.length); while(s.hold.includes(-1)) s=one(s,P,R); return s; };
    const matchOf=s=>{ const m=Array(s.hold.length).fill(-1); s.hold.forEach((i,j)=>{ if(i>=0) m[i]=j; }); return m; };
    const shuffled=(n,r)=>{ const a=seq(n,i=>i); for(let i=n-1;i>0;i--){ const k=Math.floor(r()*(i+1)); [a[i],a[k]]=[a[k],a[i]]; } return a; };
    const prefs=memo((n,seed)=>{ const r=rng(seed*31+n); return [seq(n,()=>shuffled(n,r)),seq(n,()=>shuffled(n,r))]; });
    const people=(n,o={})=>{ const sp=n>3?100:130, col=(names,x,key,m,f)=>seq(n,i=>part("person",key+i,x,(i-(n-1)/2)*sp,{w:44,d:44,h:76,m,...f?.(i)})); return {A:col(JR,-150,"j","acc",o.a),B:col(SR,150,"s","sun",o.b)}; };
    const names=(A,B)=>[...A.map((a,i)=>above(a,JR[i],{tone:""})),...B.map((b,i)=>above(b,SR[i],{tone:"sun"}))];
    const tbl=(P,R)=>table(["후배","좋은 순","선배","좋은 순"],P.map((p,i)=>[JR[i],p.map(j=>SR[j]).join(" "),SR[i],R[i].map(k=>JR[k]).join(" ")]));
    const pairScene=(n,m,o={})=>{ const {A,B}=people(n); return {B:[...A,...B],L:names(A,B),W:[...m.flatMap((j,i)=>j<0?[]:[seg(A[i],B[j],"acc")]),...(o.extra||[]).map(([i,j,t])=>seg(A[i],B[j],t))],V:[[-190,-230,0],[190,230,100]]}; };
    const rankAvg=(m,P,R)=>[mean(m.map((j,i)=>P[i].indexOf(j)+1)),mean(m.map((j,i)=>R[j].indexOf(i)+1))];
    return {id:"stable-match",title:"안정 결혼: 서로 갈아타지 않을 짝",sub:"순위표를 보고, 누구도 몰래 바꾸고 싶지 않은 짝을 만들어요.",legend:"순위표는 예시이고, 결과는 순서대로 실제 계산해요.",key:"안정 매칭 게일 섀플리 제안 거절",
      init:()=>({step:0,who:0,order:[0,1,2],try:1,perm:0,gs:fresh(3),side:0,n:4,seed:1,g2:fresh(4)}),
      changed:(S,k)=>{ if(k==="who") S.order=[0,1,2]; if(k==="n"||k==="seed") S.g2=fresh(S.n); },
      acts:{up:(S,t)=>{ const i=+t; if(!i) return; const o=[...S.order]; [o[i-1],o[i]]=[o[i],o[i-1]]; S.order=o; },
        next:S=>{ S.gs=S.gs.hold.includes(-1)?one(S.gs,P4,R4):fresh(3); },
        step2:S=>{ const [P,R]=prefs(S.n,S.seed); S.g2=S.g2.hold.includes(-1)?one(S.g2,P,R):fresh(S.n); }, all:S=>{ const [P,R]=prefs(S.n,S.seed); S.g2=run(P,R); }},
      goals:[["순위표 만들기",0],["불안정한 짝 찾기",2],["제안과 거절",3],["제안하는 쪽의 이점",4],["직접 돌려 보기",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["1순위",SR[S.order[0]],1]]; if(s===1){ const m=[0,1,2], b=blocks(m,P4,R4); return [["갈아탈 수 있는 둘",b.length+"쌍",1]]; } if(s===2) return [["갈아탈 수 있는 둘",blocks(PERM[S.perm],P4,R4).length+"쌍",1]];
        if(s===3) return [["제안",S.gs.cnt+"번",0],["붙잡은 짝",S.gs.hold.filter(x=>x>=0).length+"쌍",1]];
        if(s===4){ const m=matchOf(run(S.side?R5:P5,S.side?P5:R5)), a=S.side?inv(m):m, [x,y]=rankAvg(a,P5,R5); return [["후배가 받은 순위","평균 "+num1(x)+"위",0],["선배가 받은 순위","평균 "+num1(y)+"위",1]]; }
        if(s===5) return [["병원 자리","정원만큼",0],["방식","제안과 보류",1]];
        const [P,R]=prefs(S.n,S.seed), done=!S.g2.hold.includes(-1); return [["제안",S.g2.cnt+"번",0],["불안정한 둘",done?blocks(matchOf(S.g2),P,R).length+"쌍":"진행 중",1]]; },
      steps:[
        mk("순위표",T,"좋아하는 순서를 적어요",`후배와 선배를 1:1 도우미 짝으로 정해요. 먼저 각자 <b>순위표</b>를 써요. 후배 한 명의 순서를 바꿔 보세요.`,
          {c:S=>ctl(picks("누구의 순위표?","who",JR.slice(0,3),S.who)+GAP+btns("누르면 한 칸 위로","up",S.order.map((j,i)=>`${i+1}위 ${SR[j]}`)))+`<p>${JR[S.who]}의 1순위는 <b>${SR[S.order[0]]}</b> 선배예요. 막대가 높을수록 앞 순위예요.</p>`,
           scene:S=>{ const me=part("person","j"+S.who,-190,0,{w:54,d:54,h:92,m:"acc"}), bars=seq(3,j=>{ const r=S.order.indexOf(j); return part("bar","rk"+j,80,(j-1)*120,{h:120-r*44,m:r?"steel":"sun",grow:1}); }); return {B:[me,...bars],L:[under(me,JR[S.who]),...bars.map((b,j)=>above(b,`${SR[j]} ${S.order.indexOf(j)+1}위`,{tone:S.order[0]===j?"sun":"mute"}))],V:[[80,-160,140],[80,160,0]]}; }}),
        mk("갈아타기",T,"둘이 눈이 맞으면 깨져요",`지금 짝은 민–가, 서–나, 준–다예요. 짝이 아닌 두 사람이 <b>서로를 지금 짝보다 좋아하면</b> 불안정해요.`,
          {c:S=>{ const PAIR=[[0,1],[1,0],[2,0]], [i,j]=PAIR[S.try], a=P4[i].indexOf(j)<P4[i].indexOf(i), b=R4[j].indexOf(i)<R4[j].indexOf(j); return tbl(P4,R4)+ctl(picks("어느 둘을 볼까요?","try",PAIR.map(([x,y])=>`${JR[x]}·${SR[y]}`),S.try))+`<p>${a&&b?"둘 다 지금보다 좋아해요. <b>갈아탈 둘</b>이에요.":a?"후배만 원해요. 선배는 지금 짝이 더 좋아요.":"후배가 지금 짝을 더 좋아해요."}</p>`; },
           scene:S=>{ const [i,j]=[[0,1],[1,0],[2,0]][S.try], ok=blocks([0,1,2],P4,R4).some(([a,b])=>a===i&&b===j); return pairScene(3,[0,1,2],{extra:[[i,j,ok?"bad":"sun"]]}); }}),
        mk("안정 찾기",T,"갈아탈 둘이 없는 짝",`셋씩 짝짓는 방법은 6가지예요. 갈아탈 둘이 <b>0쌍</b>인 방법을 찾아보세요. 순위표는 앞 단계와 같아요.`,
          {c:S=>{ const m=PERM[S.perm], b=blocks(m,P4,R4); return ctl(picks("짝짓는 방법","perm",PERM.map((_,i)=>String(i+1)),S.perm))+`<p>${m.map((j,i)=>`${JR[i]}–${SR[j]}`).join(", ")}</p><p>${b.length?`${b.map(([i,j])=>`${JR[i]}·${SR[j]}`).join(", ")} 때문에 깨질 수 있어요.`:"아무도 함께 갈아탈 상대가 없어요. <b>안정 매칭</b>이에요."}</p>`; },
           scene:S=>pairScene(3,PERM[S.perm],{extra:blocks(PERM[S.perm],P4,R4).map(([i,j])=>[i,j,"bad"])})}),
        mk("제안과 거절",T,"한 번씩 제안해 봐요",`짝 없는 후배가 아직 안 물어본 곳 중 1순위에게 제안해요. 선배는 더 나은 쪽을 <b>잠시 붙잡고</b> 나머지를 거절해요.`,
          {c:S=>{ const e=S.gs.ev, done=!S.gs.hold.includes(-1); return tbl(P4,R4)+ctl(act("next",done?"처음부터":"다음 제안"))+`<p>${!e?"버튼을 눌러 시작해요.":`${JR[e.i]} → ${SR[e.j]}. ${e.out<0?"비어 있어서 붙잡아요.":e.out===e.i?"지금 짝이 더 좋아서 거절해요.":`더 좋아서 바꿔요. ${JR[e.out]}는 거절당해요.`}${done?" <b>끝!</b>":""}`}</p>`; },
           scene:S=>{ const e=S.gs.ev, m=matchOf(S.gs); return pairScene(3,m,{extra:e?(e.out===e.i?[[e.i,e.j,"bad"]]:e.out>=0?[[e.out,e.j,"bad"]]:[]):[]}); }}),
        mk("누가 유리",T,"먼저 제안하는 쪽을 바꿔요",`순위표는 그대로 두고 제안하는 쪽만 바꿔 볼게요. 결과가 같을까요?`,
          {c:S=>tbl(P5,R5)+ctl(picks("제안하는 쪽","side",["후배","선배"],S.side))+`<p>${S.side?"선배가 모두 1순위를 얻고, 후배는 3순위가 돼요.":"후배가 모두 1순위를 얻고, 선배는 3순위가 돼요."} 둘 다 안정해요.</p>`,
           r:`제안하는 쪽은 안정 매칭 중에서 가장 좋은 상대를 얻어요. 받는 쪽은 가장 나쁜 상대예요.`,
           scene:S=>{ const m=matchOf(run(S.side?R5:P5,S.side?P5:R5)); return pairScene(3,S.side?inv(m):m); }}),
        mk("병원 배정",G,"병원과 새내기 의사",`병원은 정원만큼 붙잡고 넘치면 거절해요. 방식은 같아요. 미국의 <b>수련의 배정</b>이 이 생각을 바탕으로 해요.`,
          {r:`섀플리와 로스는 이 분야의 연구로 2012년 노벨 경제학상을 받았어요.`,
           scene:()=>{ const h=[-1,1].map((s,i)=>part("tower","h"+i,130,s*110,{m:"white",icon:"heart",h:110})), d=seq(4,i=>part("person","d"+i,-160,(i-1.5)*100,{w:40,d:40,h:66,m:"acc"})); return {B:[...d,...h],W:d.map((p,i)=>({...link(p,h[i<2?0:1],{at:-20}),flow:go2(2,"sun",1)})),L:[above(h[0],"정원 2명",{tone:"sun"}),above(h[1],"정원 2명",{tone:"sun"}),under(d[3],"새내기 의사")]}; }}),
        mk("직접 돌리기",T,"순위표를 바꿔 돌려 봐요",`순위표를 섞어 가며 돌려 보세요. 끝나면 <b>갈아탈 둘</b>이 몇 쌍인지 확인해요.`,
          {c:S=>{ const [P,R]=prefs(S.n,S.seed), done=!S.g2.hold.includes(-1); return ctl(range("사람 수(한쪽)","n",S.n,3,5,1,S.n+"명","3","5")+range("순위표 번호","seed",S.seed,1,9,1,S.seed+"번","1","9")+GAP+act("step2",done?"처음부터":"한 번 제안")+act("all","끝까지",1))+`<p>${done?`제안 ${S.g2.cnt}번 만에 끝났고 갈아탈 둘은 ${blocks(matchOf(S.g2),P,R).length}쌍이에요.`:S.g2.cnt?`${JR[S.g2.ev.i]} → ${SR[S.g2.ev.j]} 제안까지 했어요.`:`제안은 많아야 ${S.n*S.n}번이에요.`}</p>`; },
           scene:S=>pairScene(S.n,matchOf(S.g2))})
      ]};
  })();

  /* ═════ 5. 시간표 색칠 ═════ */
  const schedule=(()=>{
    const SUB=["국","수","영","과","사"], SLOT=["white","acc","sun","green","violet","bad"], HOUR=["빈 칸","1교시","2교시","3교시","4교시","5교시"];
    const TAKE=[[0,1],[1,2],[0,2],[2,3],[3,4]], WHO=["민","서","준","하","지"];
    const POS=[[-160,-70],[0,-170],[20,20],[180,-70],[150,140]];
    const E=[[0,1],[1,2],[0,2],[2,3],[3,4],[1,3]];
    const CE=[[0,4],[0,5],[1,3],[1,5],[2,3],[2,4]], ORDER=[[0,3,1,4,2,5],[0,1,2,3,4,5]];
    const greedy=(n,ed,order)=>{ const c=Array(n).fill(-1); for(const i of order){ let v=0; while(ed.some(([a,b])=>(a===i&&c[b]===v)||(b===i&&c[a]===v))) v++; c[i]=v; } return c; };
    const ST=[[-230,-20],[-110,-120],[-70,60],[60,-30],[140,110],[220,-90]], far=R=>seq(6,i=>i).flatMap(i=>seq(6,j=>j).filter(j=>j>i&&Math.hypot(ST[i][0]-ST[j][0],ST[i][1]-ST[j][1])<=R*10).map(j=>[i,j]));
    const SCH=["국","수","영","과","사","음"], SE=[[0,1],[0,2],[1,2],[1,3],[3,4],[2,4],[4,5]];
    const nodes=(col,o={})=>POS.map(([x,y],i)=>dot("s"+i,x,y,{text:SUB[i],m:SLOT[col[i]],...o.f?.(i)}));
    return {id:"schedule-coloring",title:"시간표는 색칠이에요",sub:"겹치면 안 되는 과목을 선으로 잇고, 시간대를 색으로 칠해요.",legend:"과목과 수강표는 예시이고, 최소 수는 실제로 계산해요.",key:"시간표 그래프 색칠 욕심쟁이 주파수 배정",
      init:()=>({step:0,on:[0],col:[0,0,0,0,0],tap:0,k:3,ord:0,i:0,reach:15,rooms:3}),
      changed:(S,k)=>{ if(k==="tap") S.col=S.col.map((v,i)=>i===S.tap?(v+1)%4:v); if(k==="ord") S.i=0; },
      acts:{who:(S,t)=>{ const i=+t; S.on=S.on.includes(i)?S.on.filter(x=>x!==i):[...S.on,i]; }, paint:(S,t)=>{ S.col=S.col.map((v,i)=>i===+t?(v+1)%4:v); }, blank:S=>{ S.col=[0,0,0,0,0]; }, nextC:S=>{ S.i=S.i>=6?0:S.i+1; }},
      goals:[["겹치면 선",0],["색이 곧 시간대",1],["최소 시간대",2],["순서의 함정",3],["시간표 짜기",5]],
      hud:S=>{ const s=S.step; if(s===0) return [["켠 학생",S.on.length+"명",0],["선",uniq(S.on.map(i=>String(TAKE[i]))).length+"개",1]];
        if(s===1) return [["쓴 시간대",new Set(S.col.filter(Boolean)).size+"개",0],["겹치는 선",E.filter(([a,b])=>S.col[a]&&S.col[a]===S.col[b]).length+"개",1]];
        if(s===2) return [["시간대",S.k+"개",0],["가능",colorable(5,E,S.k)?"돼요":"안 돼요",1]];
        if(s===3){ const c=greedy(6,CE,ORDER[S.ord].slice(0,S.i)); return [["칠한 점",S.i+" / 6",0],["쓴 색",new Set(c.filter(v=>v>=0)).size+"개",1]]; }
        if(s===4) return [["간섭하는 쌍",far(S.reach).length+"쌍",0],["필요한 주파수",minColor(6,far(S.reach))+"개",1]];
        if(s===5) return [["교실",S.rooms+"개",0],["필요한 교시",minColor(6,SE,S.rooms)+"개",1]]; return [["점 5개의 색칠","방법을 다 해 볼 수 있음",0],["점이 많으면","아주 어려워요",1]]; },
      steps:[
        mk("겹치면 선",T,"같이 듣는 학생이 있으면 선",`과목이 점이에요. 두 과목을 다 듣는 학생이 있으면 같은 시간에 시험을 볼 수 없어요. 학생을 눌러 보세요.`,
          {c:S=>ctl(btns("학생의 수강 과목","who",TAKE.map((t,i)=>`${WHO[i]} ${SUB[t[0]]}${SUB[t[1]]}`),i=>S.on.includes(i)))+`<p>${S.on.length?`${S.on.length}명의 과목이 선 ${uniq(S.on.map(i=>String(TAKE[i]))).length}개로 이어졌어요.`:"선이 없으면 모든 시험을 한 시간에 볼 수 있어요."}</p>`,
           scene:S=>{ const v=nodes([0,0,0,0,0],{f:i=>({m:S.on.some(k=>TAKE[k].includes(i))?"sun":"white"})}); return {B:v,W:S.on.map(k=>seg(v[TAKE[k][0]],v[TAKE[k][1]],"acc"))}; }}),
        mk("칠하기",T,"색이 곧 시간대예요",`점을 누르면 1교시, 2교시 순서로 색이 바뀌어요. <b>선으로 이어진 과목은 다른 색</b>이어야 해요.`,
          {c:S=>{ const bad=E.filter(([a,b])=>S.col[a]&&S.col[a]===S.col[b]).length, used=new Set(S.col.filter(Boolean)).size; return ctl(btns("과목 누르기","paint",SUB.map((t,i)=>`${t} ${HOUR[S.col[i]]}`),i=>S.col[i])+GAP+act("blank","모두 비우기",1))+`<p>${bad?`겹치는 선이 ${bad}개 있어요.`:S.col.every(Boolean)?`시간표 완성! ${used}개 교시를 썼어요.`:"아직 겹치는 선은 없어요."}</p>`; },
           scene:S=>{ const v=nodes(S.col,{f:i=>({hit:["tap",i]})}); return {B:v,W:E.map(([a,b])=>seg(v[a],v[b],S.col[a]&&S.col[a]===S.col[b]?"bad":"solid")),L:v.map((b,i)=>above(b,HOUR[S.col[i]],{tone:"mute"}))}; }}),
        mk("최소 찾기",T,"시간대를 몇 개까지 줄일까요",`교시 수를 바꿔 보세요. 안 되면 삼각형을 찾아봐요.`,
          {c:S=>{ const c=colorable(5,E,S.k); return ctl(range("교시 수","k",S.k,1,4,1,S.k+"개","1개","4개"))+`<p>${!c?"삼각형 국·수·영은 서로 모두 겹쳐서 적어도 3개가 필요해요.":S.k===3?"3개면 돼요. 삼각형 때문에 2개로는 안 되니 <b>최소는 3</b>이에요.":"되지만 3개로도 충분해요."}</p>`; },
           r:`필요한 가장 적은 색의 수를 채색수라고 해요.`,
           scene:S=>{ const c=colorable(5,E,S.k), v=nodes((c||[-1,-1,-1,-1,-1]).map(x=>x+1),{f:i=>({ring:!c&&i<3})}); return {B:v,W:E.map(([a,b])=>seg(v[a],v[b],!c&&a<3&&b<3?"bad":"solid"))}; }}),
        mk("욕심쟁이",T,"순서가 결과를 바꿔요",`점을 차례로 보며 <b>쓸 수 있는 가장 앞 번호 색</b>을 칠해요. 두 순서를 견줘 보세요.`,
          {c:S=>ctl(picks("칠하는 순서","ord",["좌우 번갈아","왼쪽부터"],S.ord)+GAP+act("nextC",S.i>=6?"처음부터":"다음 점 칠하기"))+`<p>${S.i<6?`다음은 ${ORDER[S.ord][S.i]+1}번 점이에요.`:S.ord?"색 <b>2개</b>로 끝났어요. 이게 최소예요.":"색을 <b>3개</b>나 썼어요. 최소는 2개인데요."}</p>`,
           r:`이렇게 눈앞의 최선만 고르는 방법을 욕심쟁이(그리디) 방법이라고 해요. 빠르지만 최소를 놓칠 수 있어요.`,
           scene:S=>{ const c=greedy(6,CE,ORDER[S.ord].slice(0,S.i)), v=seq(6,i=>dot("w"+i,i<3?-150:150,(i%3-1)*130,{text:String(i+1),m:SLOT[c[i]+1],ring:S.i<6&&ORDER[S.ord][S.i]===i})); return {B:v,W:CE.map(([a,b])=>seg(v[a],v[b]))}; }}),
        mk("주파수",T,"가까운 방송국은 다른 주파수",`전파가 닿는 거리 안의 두 방송국은 같은 주파수를 쓰면 섞여요. 거리를 바꿔 보세요.`,
          {c:S=>ctl(range("간섭 거리","reach",S.reach,8,40,1,S.reach+"km","8km","40km"))+`<p>간섭하는 쌍이 ${far(S.reach).length}쌍이라 주파수가 <b>${minColor(6,far(S.reach))}개</b> 필요해요.</p>`,
           r:`방송국이 점, 간섭이 선, 주파수가 색이에요. 시간표와 똑같은 문제예요.`,
           scene:S=>{ const ed=far(S.reach), c=colorable(6,ed,minColor(6,ed)), v=ST.map(([x,y],i)=>part("edge","st"+i,x,y,{w:76,d:62,h:80,m:SLOT[c[i]+1]})); return {B:v,L:v.map((b,i)=>above(b,`${c[i]+1}번`,{tone:"mute"})),W:ed.map(([a,b])=>seg(v[a],v[b],"sun")),V:[[-260,-150,0],[250,150,100]]}; }}),
        mk("시간표 짜기",T,"교실 수까지 생각해요",`여섯 과목을 배치해요. 선은 함께 듣는 학생이 있다는 뜻이고, 한 교시에는 <b>교실 수만큼만</b> 열 수 있어요.`,
          {c:S=>{ const k=minColor(6,SE,S.rooms), c=colorable(6,SE,k,S.rooms); return ctl(range("교실 수","rooms",S.rooms,1,3,1,S.rooms+"개","1개","3개"))+table(["교시","과목"],seq(k,t=>[t+1+"교시",SCH.filter((_,i)=>c[i]===t).join(", ")])); },
           // 교시는 화면 가로(u), 같은 교시의 과목은 화면 세로(v)로 놓아야 서로 가리지 않아요
           scene:S=>{ const k=minColor(6,SE,S.rooms), c=colorable(6,SE,k,S.rooms), cnt=Array(k).fill(0), U=t=>(t-(k-1)/2)*82, at=(u,v)=>[u+v-40,v-u-35], B=SCH.map((t,i)=>{ const col=c[i], row=cnt[col]++, [x,y]=at(U(col),(row-1)*125); return {id:"tt"+i,x,y,z:0,w:80,d:70,h:40,face:t,fs:24,tone:["acc","sun","","dark","","bad"][col]}; });
             return {B,L:seq(k,t=>{ const [x,y]=at(U(t),-235); return tag("h"+t,x+40,y+35,`${t+1}교시`); })}; }}),
        mk("큰 문제",G,"점이 많으면 어려워져요",`점이 적으면 모든 색칠을 해 볼 수 있어요. 점이 많아지면 <b>최소 색 수</b>를 빠르게 찾는 방법은 알려져 있지 않아요.`,
          {c:()=>table(["과목 수","색 3개로 칠하는 경우"],[5,10,20,30].map(n=>[n+"개",big(3**n)+"가지"])),
           r:`그래서 큰 학교의 시험 시간표는 욕심쟁이 방법처럼 ‘꽤 좋은 답’을 찾는 방법을 많이 써요.`,
           scene:()=>{ const B=chart([5,10,15,20].map(n=>Math.log10(3**n)),{sp:100,w:66,d:66,unit:18,id:"ex",lag:80}); return {B,L:B.map((b,i)=>above(b,`${[5,10,15,20][i]}과목`,{tone:"mute"}))}; }, legend:"막대 한 눈금은 자릿수예요. 경우의 수는 실제 계산이에요."})
      ]};
  })();

  /* ═════ 6. 리그전과 토너먼트 ═════ */
  const tourney=(()=>{
    const TN=["A","B","C","D","E","F","G","H"], GM=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
    const winner=(w,g)=>GM[g][w[g]], loser=(w,g)=>GM[g][1-w[g]];
    const beats=(w,a,b)=>GM.some((_,g)=>winner(w,g)===a&&loser(w,g)===b);
    const tris=w=>[[0,1,2],[0,1,3],[0,2,3],[1,2,3]].filter(([a,b,c])=>(beats(w,a,b)&&beats(w,b,c)&&beats(w,c,a))||(beats(w,a,c)&&beats(w,c,b)&&beats(w,b,a)));
    // 원 돌리기 방식 대진: n이 홀수면 쉬는 자리(-1)를 하나 넣어요
    const rounds=n=>{ let a=seq(n,i=>i); if(n%2) a.push(-1); const m=a.length, out=[]; for(let r=0;r<m-1;r++){ out.push(seq(m/2,i=>[a[i],a[m-1-i]])); a=[a[0],a[m-1],...a.slice(1,m-1)]; } return out; };
    const TOOL=["세기","증명","그래프","매칭"];
    const ASK=[["옷 3벌과 모자 4개를 고르는 방법 수는?",0,"한 일 다음에 한 일이라 곱해요."],["두 홀수의 합은 늘 짝수일까요?",1,"모든 경우는 다 해 볼 수 없어 증명해요."],["다리를 한 번씩만 건너 산책할 수 있을까요?",2,"점의 차수를 보는 그래프 문제예요."],["지원자 5명을 원하는 부서에 한 명씩 보낼 수 있을까요?",3,"짝짓기와 홀의 조건이에요."],["서로 겹치는 시험을 몇 교시에 나눌까요?",2,"그래프 색칠이에요."],["사탕 7개를 3명에게 나누는 방법 수는?",0,"별과 막대로 세요."]];
    const league=(n,r=170)=>ring(n,r,i=>({text:TN[i],m:"sun"}));
    const all=v=>v.flatMap((a,i)=>v.slice(i+1).map(b=>[a,b]));
    const match4=(w,hi=[])=>{ const v=[[-150,-90],[90,-150],[150,100],[-90,150]].map(([x,y],i)=>dot("t"+i,x,y,{text:TN[i],m:hi.includes(i)?"bad":"sun"})); return {v,W:GM.map((_,g)=>{ const a=winner(w,g), b=loser(w,g), c=hi.includes(a)&&hi.includes(b); return seg(v[b],v[a],c?"bad":"solid",{arrow:1}); })}; };
    const flipBtns=S=>btns("경기를 누르면 승패가 바뀌어요","swap",GM.map((_,g)=>`${TN[winner(S.w,g)]}▸${TN[loser(S.w,g)]}`));
    return {id:"tournament-final",title:"리그전과 토너먼트: 마무리",sub:"경기 수를 선으로 세고, 배운 도구를 골라 쓰며 마무리해요.",legend:"팀과 승패는 예시이고, 경기 수는 실제로 계산해요.",key:"리그 토너먼트 라운드 부전승 순환 승패",
      init:()=>({step:0,n:5,m:6,r:1,t:8,w:[0,1,0,0,0,0],w2:[0,1,0,0,0,0],q:0,say:-1}),
      changed:(S,k)=>{ if(k==="m") S.r=1; if(k==="q") S.say=-1; },
      acts:{swap:(S,t)=>{ const key=S.step===3?"w":"w2"; S[key]=S[key].map((v,i)=>i===+t?1-v:v); }, tool:(S,t)=>{ S.say=+t; }},
      goals:[["리그전 경기 수",0],["하루치 대진 짜기",1],["토너먼트 경기 수",2],["순환 승패 찾기",4],["알맞은 도구 고르기",5]],
      hud:S=>{ const s=S.step; if(s===0) return [["팀",S.n+"팀",0],["경기",S.n*(S.n-1)/2+"경기",1]]; if(s===1){ const R=rounds(S.m); return [["라운드",Math.min(S.r,R.length)+" / "+R.length,0],["오늘 경기",Math.floor(S.m/2)+"경기",1]]; }
        if(s===2) return [["라운드",Math.ceil(Math.log2(S.t))+"번",0],["경기",S.t-1+"경기",1]];
        if(s===3||s===4){ const w=s===3?S.w:S.w2; return s===3?[["이긴 횟수",TN.slice(0,4).map((n,i)=>n+" "+GM.filter((_,g)=>winner(w,g)===i).length).join(" · "),1]]:[["돌고 도는 삼각형",tris(w).length+"개",1]]; }
        if(s===5) return [["문제",S.q+1+" / "+ASK.length,0],["정답",S.say<0?"골라 보세요":S.say===ASK[S.q][1]?"맞아요":"다시",1]]; return [["장","4개",0],["도구","골라 쓰기",1]]; },
      steps:[
        mk("리그전",T,"모두가 한 번씩 만나요",`팀이 점, 경기가 선이에요. 모든 두 점을 이으면 <b>경기 수 = 선 수</b>예요.`,
          {c:S=>ctl(range("팀 수","n",S.n,3,8,1,S.n+"팀","3팀","8팀"))+`<p>한 팀은 ${S.n-1}경기를 해요. 둘이 같은 경기를 두 번 세니 ${S.n} × ${S.n-1} ÷ 2 = <b>${S.n*(S.n-1)/2}</b>경기예요.</p>`,
           r:`1장의 조합, 3장의 악수 정리와 같은 계산이에요.`,
           scene:S=>{ const v=league(S.n,190); return {B:v,W:all(v).map(([a,b])=>seg(a,b)),V:[[-230,-230,0],[230,230,20]]}; }}),
        mk("대진 짜기",T,"하루 경기는 매칭이에요",`한 팀은 하루에 한 경기만 해요. 그래서 하루치 경기는 <b>매칭</b>이에요. 날짜를 넘겨 보세요.`,
          {c:S=>{ const R=rounds(S.m), r=Math.min(S.r,R.length), rest=R[r-1].find(p=>p.includes(-1)); return ctl(pickN("팀 수","m",[4,5,6],S.m,"팀")+range("날짜","r",r,1,R.length,1,r+"일째","첫날","마지막"))+`<p>${rest?`팀이 홀수라 오늘은 ${TN[Math.max(...rest)]}팀이 쉬어요.`:"오늘은 모든 팀이 한 경기씩 해요."}</p>`; },
           scene:S=>{ const R=rounds(S.m), r=Math.min(S.r,R.length)-1, v=league(S.m,180), today=(a,b)=>R[r].some(([x,y])=>(x===a&&y===b)||(x===b&&y===a)), past=(a,b)=>R.slice(0,r).some(d=>d.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a))), W=[]; v.forEach((a,i)=>v.forEach((b,j)=>{ if(j>i) W.push(seg(a,b,today(i,j)?"acc":past(i,j)?"solid":"mute")); })); return {B:v,W,V:[[-220,-220,0],[220,220,20]]}; }}),
        mk("토너먼트",T,"지면 바로 탈락해요",`이긴 팀만 올라가요. 경기 하나에 한 팀이 떨어지니, 우승 한 팀이 남으려면 몇 경기일까요?`,
          {c:S=>{ const k=Math.ceil(Math.log2(S.t)), bye=2**k-S.t; return ctl(range("팀 수","t",S.t,2,16,1,S.t+"팀","2팀","16팀"))+`<p>탈락 ${S.t-1}팀이니 <b>${S.t-1}경기</b>예요. 라운드는 ${k}번이에요.${bye?` 첫 라운드에 ${bye}팀은 부전승이에요.`:""}</p>`; },
           r:`부전승은 경기 없이 올라가는 거예요. 팀 수가 2의 거듭제곱이 아니면 생겨요.`,
           scene:S=>{ const left=[S.t]; while(left.at(-1)>1){ const n=left.at(-1), p=2**(Math.ceil(Math.log2(n))-1); left.push(p); } const B=chart(left,{sp:100,w:66,d:66,unit:12,id:"ko",lag:60}), cup=part("discrete4Cup","cup",(left.length-1)*50+140,0); return {B:[...B,cup],L:[...B.map((b,i)=>above(b,`${left[i]}팀`,{tone:i?"mute":"sun"})),under(cup,"우승")],V:[[-250,0,200],[350,0,0]]}; }}),
        mk("화살표",T,"화살표가 이긴 팀을 가리켜요",`선에 방향을 주면 누가 이겼는지도 담겨요. 화살표 끝이 <b>이긴 팀</b>이에요.`,
          {c:S=>ctl(flipBtns(S))+`<p>‘A▸B’는 A가 B를 이겼다는 뜻이에요. 네 팀의 이긴 횟수를 더하면 늘 6이에요.</p>`,
           r:`방향이 있는 그래프를 유향 그래프라고 해요.`,
           scene:S=>{ const {v,W}=match4(S.w); return {B:v,W}; }}),
        mk("돌고 도는",T,"가위바위보 같은 승패",`A가 B를, B가 C를, C가 A를 이기면 순위를 정할 수 없어요. 승패를 바꿔 <b>삼각형 0개</b>도 만들어 보세요.`,
          {c:S=>{ const t=tris(S.w2); return ctl(flipBtns({...S,w:S.w2}))+`<p>${t.length?`${t.map(x=>x.map(i=>TN[i]).join("")).join(", ")} 세 팀이 돌고 돌아요.`:"돌고 도는 셋이 없어요. 1등부터 4등까지 한 줄로 설 수 있어요."}</p>`; },
           r:`네 팀 리그에서 이런 삼각형은 많아야 2개예요.`,
           scene:S=>{ const t=tris(S.w2), {v,W}=match4(S.w2,t[0]||[]); return {B:v,W}; }}),
        mk("도구 고르기",T,"어떤 도구를 꺼낼까요?",`문제를 읽고 알맞은 도구를 골라요. 4장까지의 되짚기예요.`,
          {c:S=>{ const [q,a,why]=ASK[S.q]; return ctl(picks("문제","q",ASK.map((_,i)=>String(i+1)),S.q))+`<p class="sentence">${q}</p>`+btns("도구","tool",TOOL,i=>S.say===i)+`<p style="margin-top:10px">${S.say<0?"무엇을 묻는지 먼저 봐요.":S.say===a?`맞아요. ${why}`:"다시 골라 봐요. 수를 묻는지, 늘 참인지, 관계인지, 짝인지 따져 봐요."}</p>`; },
           scene:S=>{ const a=ASK[S.q][1], ic=["hash","check","link","heart"], B=TOOL.map((t,i)=>part("safe","tool"+i,(i-1.5)*140,0,{w:92,d:76,h:S.say===i?100:70,icon:ic[i],m:S.say===i?(i===a?"sun":"bad"):"steel"})); return {B,L:B.map((b,i)=>under(b,TOOL[i],{tone:S.say===i&&i===a?"sun":"mute"}))}; }}),
        mk("마무리",G,"점과 선으로 여기까지",`경우를 <b>세고</b>, 맞는 말을 <b>증명</b>하고, 관계를 <b>그래프</b>로 그려 <b>짝</b>까지 지었어요. 요약표에서 다시 훑어봐요.`,
          {r:`문제를 만나면 ‘무엇이 점이고 무엇이 선일까?’부터 물어보세요.`,
           scene:()=>{ const c=part("discrete4Cup","cup",0,0,{w:110,d:110,h:140}), d=[["세기",-190,0],["증명",0,-190],["그래프",190,0],["매칭",0,190]].map(([t,x,y],i)=>dot("end"+i,x,y,{text:t,w:86,d:86,fs:19,m:["acc","green","violet","sun"][i]})); return {B:[c,...d],W:d.map(a=>seg(a,c,"road",{flow:go2(2.2,"sun",1)}))}; }})
      ]};
  })();

  return [bipartite,matching,hall,stable,schedule,tourney];
})();
