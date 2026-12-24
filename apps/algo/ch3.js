"use strict";
/* ═════════ 3장 나무: 트리 더하기, 기울지 않는 나무, 글자 나무, 뚱뚱한 나무, 같은 무리 ═════════
   모든 그림은 자료 구조를 실제로 돌려 남긴 걸음(기록)의 한 장면이에요. 걸음은 슬라이더와 재생 단추로 앞뒤로 봐요. */
const [BALANCE_,TRIE,BTREE,UNION]=(()=>{
  // 글자 뒤 조사(따옴표 없이)
  const jw=(w,a,b)=>{ const s=String(w), c=s.charCodeAt(s.length-1)-0xAC00; return s+(c>=0&&c<11172&&c%28?a:b); };
  // 걸음 기록 보기: S[k]번째 장면, 슬라이더와 재생 단추
  const at=(S,k,T)=>T[Math.min(S[k],T.length-1)];
  const stepper=(k,T)=>S=>{ const n=T(S).length; if(S[k]>=n-1){ S[k]=0; return; } S[k]++; if(S[k]>=n-1) return false; };
  const walk=(S,k,T,ms=750,lab="걸음")=>{ const n=T(S).length, i=Math.min(S[k],n-1); return range(lab,k,i,0,n-1,1,`${i+1} / ${n}`,"처음","끝")+playBtn(k+"Go","재생",ms); };

  /* ───── 두 갈래 나무 그리기: 뿌리가 위, 왼쪽 가지는 화면 왼쪽 ───── */
  const M=36, DD=70;
  const lay=root=>{ const o=[]; let i=0; const go=(n,d,p)=>{ if(!n) return; go(n.l,d+1,n); o.push({n,d,p,i:i++}); go(n.r,d+1,n); }; go(root,0,null); o.forEach(e=>e.u=e.i-(o.length-1)/2); return o; };
  const ht=n=>n?1+Math.max(ht(n.l),ht(n.r)):0, cl=n=>n&&{k:n.k,l:cl(n.l),r:cl(n.r),red:n.red};
  const tree=(root,pre,look=()=>({}),o={})=>{ const B=[], W=[]; for(const e of lay(root)){ const {edge,...s}=look(e.n,e)||{}; B.push(part("nodeO",pre+e.n.k,e.d*DD+e.u*M+(o.ox||0),e.d*DD-e.u*M+(o.oy||0),{w:50,d:50,h:14,text:e.n.k,...s})); if(e.p) W.push({from:pre+e.p.k,to:pre+e.n.k,z:7,tone:edge||"solid"}); } return {B,W}; };
  // 그냥 이진 탐색 나무에 넣기. c.c는 비교 횟수
  const bstAdd=(root,k,c)=>{ const n={k,l:null,r:null}; if(!root) return n; let p=root; for(;;){ c.c++; const s=k<p.k?"l":"r"; if(!p[s]){ p[s]=n; return root; } p=p[s]; } };
  const grow=keys=>{ const c={c:0}; let r=null; for(const k of keys) r=bstAdd(r,k,c); return {r,c:c.c,h:ht(r)}; };
  const shuffled=(n,seed)=>{ const r=rng(seed), a=seq(n,i=>i+1); for(let i=n-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

  /* ───── AVL: 넣고 올라가며 기울면 돌려요. rec(뿌리, 설명, 노란 마디, 빨간 마디) ───── */
  const H=n=>n?n.h:0, up=n=>(n.h=1+Math.max(H(n.l),H(n.r)),n), bal=n=>H(n.l)-H(n.r);
  const rR=y=>{ const x=y.l; y.l=x.r; x.r=y; up(y); return up(x); }, rL=x=>{ const y=x.r; x.r=y.l; y.l=x; up(x); return up(y); };
  function avlAdd(root,k,c,rec){
    const path=[]; let n=root; while(n){ c.c++; path.push(n); n=k<n.k?n.l:n.r; }
    const nn={k,l:null,r:null,h:1}; if(!root){ rec?.(nn,`${k} 넣기`,[k]); return nn; }
    const p=path.at(-1); p[k<p.k?"l":"r"]=nn; rec?.(root,`${k} 넣기`,[k]);
    for(let i=path.length-1;i>=0;i--){ const z=path[i]; up(z); const b=bal(z); if(b<2&&b>-2) continue;
      rec?.(root,`${z.k}에서 한쪽이 두 층 더 높아요`,[],[z.k]); let s;
      const put=v=>{ const q=path[i-1]; if(!q) root=v; else q[q.l===z?"l":"r"]=v; };
      if(b>1){ if(bal(z.l)<0){ const a=z.l.k; z.l=rL(z.l); c.r++; rec?.(root,`안으로 꺾여 있어서 ${a}에서 먼저 왼쪽으로 돌렸어요`,[z.l.k],[z.k]); } s=rR(z); c.r++; put(s); rec?.(root,`${z.k}에서 오른쪽으로 돌렸어요`,[s.k]); }
      else { if(bal(z.r)>0){ const a=z.r.k; z.r=rR(z.r); c.r++; rec?.(root,`안으로 꺾여 있어서 ${a}에서 먼저 오른쪽으로 돌렸어요`,[z.r.k],[z.k]); } s=rL(z); c.r++; put(s); rec?.(root,`${z.k}에서 왼쪽으로 돌렸어요`,[s.k]); }
      path[i]=s; }
    return root; }
  const avlFilm=keys=>{ const T=[], c={c:0,r:0}; let root=null; keys.forEach((k,i)=>{ root=avlAdd(root,k,c,(t,note,sun=[],bad=[])=>T.push({t:cl(t),note,sun,bad,c:c.c,r:c.r,n:i+1})); }); return T; };
  const avlOf=keys=>{ const c={c:0,r:0}; let r=null; for(const k of keys) r=avlAdd(r,k,c); return {r,c:c.c,rot:c.r,h:ht(r)}; };
  /* ───── 레드-블랙(왼쪽으로 기우는 방식) ───── */
  const isR=n=>!!n&&n.red;
  function rbAdd(root,k,c){ const go=h=>{ if(!h) return {k,l:null,r:null,red:true}; c.c++; if(k<h.k) h.l=go(h.l); else h.r=go(h.r);
      if(isR(h.r)&&!isR(h.l)){ const x=h.r; h.r=x.l; x.l=h; x.red=h.red; h.red=true; h=x; c.r++; }
      if(isR(h.l)&&isR(h.l.l)){ const x=h.l; h.l=x.r; x.r=h; x.red=h.red; h.red=true; h=x; c.r++; }
      if(isR(h.l)&&isR(h.r)){ h.red=true; h.l.red=false; h.r.red=false; c.f++; } return h; };
    const r=go(root); r.red=false; return r; }
  const rbOf=memo(n=>{ const c={c:0,r:0,f:0}; let r=null; for(let k=1;k<=n;k++) r=rbAdd(r,k,c); let b=0; for(let x=r;x;x=x.l) if(!x.red) b++; return {r:cl(r),h:ht(r),b,rot:c.r,flip:c.f}; });

  /* ═════════ 트리와 힙: 지우기와 순서대로 읽기 ═════════ */
  { const L=KEEP["tree"], KD=[42,20,61,11,31,53,70,25,36,58], K9=KD.slice(0,9), DEL=[11,53,20,42];
    const node=(id,u,dep,text,o={})=>({id,x:dep*66+u*33-26,y:dep*66-u*33-26,z:0,w:52,d:52,h:16,...CYL,top:String(text),ts:21,delay:dep*60,...o});
    const draw=(root,f=()=>({}),edge=()=>"solid")=>{ const o=lay(root); return {B:o.map(e=>node("n"+e.n.k,e.u,e.d,e.n.k,f(e.n))),W:o.filter(e=>e.p).map(e=>({from:"n"+e.p.k,to:"n"+e.n.k,z:6,tone:edge(e.n,e.p)})),L:[]}; };
    const delFilm=memo(i=>{ const x=DEL[i], root=grow(KD).r, T=[]; let c=0, p=null, n=root; const path=[];
      while(n.k!==x){ c++; path.push(n.k); p=n; n=x<n.k?n.l:n.r; } c++; path.push(x);
      T.push({t:cl(root),sun:path,note:`${x}까지 ${c}번 비교해서 찾았어요.`,c});
      const put=v=>{ if(!p) return v; p[p.l===n?"l":"r"]=v; return root; };
      if(!n.l&&!n.r){ T.push({t:cl(put(null)),sun:[],note:"자식이 없는 잎이라 그냥 떼어 내요. 다른 마디는 그대로예요.",c}); }
      else if(!n.l||!n.r){ const ch=n.l||n.r; T.push({t:cl(root),sun:[x],acc:[ch.k],note:`자식이 ${ch.k} 하나뿐이에요. 그 자식을 빈자리로 올려요.`,c}); T.push({t:cl(put(ch)),sun:[ch.k],note:`${ch.k}가 올라왔어요. 그 아래 가지도 함께 따라와요.`,c}); }
      else { let sp=n, s=n.r; const sp2=[s.k]; c++; while(s.l){ sp=s; s=s.l; sp2.push(s.k); c++; }
        T.push({t:cl(root),sun:[x],acc:sp2,note:`자식이 둘이에요. 오른쪽으로 한 번, 왼쪽 끝까지 내려가면 ${s.k}예요.`,c});
        if(sp===n) n.r=s.r; else sp.l=s.r; s.l=n.l; s.r=n.r; const r2=put(s);
        T.push({t:cl(r2),sun:[s.k],note:`${s.k}를 ${x} 자리로 옮겼어요.${sp!==n&&sp.l?` ${sp.l.k}는 ${sp.k} 왼쪽에 붙었어요.`:""}`,c}); }
      return T; });
    const inFilm=memo(()=>{ const root=grow(K9).r, T=[{cur:null,out:[],st:[]}], st=[]; let n=root; while(st.length||n){ while(n){ st.push(n); n=n.l; } n=st.pop(); T.push({cur:n.k,out:[...T.at(-1).out,n.k],st:st.map(x=>x.k)}); n=n.r; } return T; });
    const DT=S=>delFilm(S.dk), WT=()=>inFilm();
    const e0=L.enter, c0=L.changed; L.enter=S=>{ e0?.(S); S.dt=0; S.wt=0; }; L.changed=(S,k)=>{ c0?.(S,k); if(k==="dk") S.dt=0; };
    more(L,{init:{dk:2,dt:0,wt:0},acts:{dtGo:stepper("dt",DT),wtGo:stepper("wt",WT)},goals:[["지울 때의 세 가지 경우",0],["작은 순서대로 읽기",1]],steps:[
      {n:"지우기",k:"직접 해보기",h:"빈자리는 누가 메울까요?",
       b:`<p>자식 수에 따라 할 일이 달라요. 자식이 둘이면 <b>오른쪽 가지에서 가장 작은 값</b>을 데려와 빈자리를 메워요.</p>`,
       c:S=>{ const s=at(S,"dt",DT(S)); return ctl(picks("지울 값","dk",["11","53","20","42"],S.dk)+walk(S,"dt",DT,1100))+`<p>${s.note}</p>`; },
       r:`그 값은 지운 값의 바로 다음 수라서, 그 자리에 놓아도 크기 순서가 그대로예요.`,
       hud:S=>{ const s=at(S,"dt",DT(S)); return [["지울 값",DEL[S.dk],0],["비교",s.c+"번",1],["층",ht(s.t)+"층",0]]; },
       scene:S=>{ const s=at(S,"dt",DT(S)); return draw(s.t,n=>({tone:s.sun.includes(n.k)?"sun":s.acc?.includes(n.k)?"acc":""}),(n,p)=>s.sun.includes(n.k)&&s.sun.includes(p.k)?"sun":s.acc?.includes(n.k)&&(s.acc.includes(p.k)||s.sun.includes(p.k))?"acc":"solid"); }},
      {n:"순서대로 읽기",k:"직접 해보기",h:"왼쪽, 나, 오른쪽 순서로 읽어요",
       b:`<p>왼쪽 가지를 먼저 다 읽고, 나를 읽고, 그다음 오른쪽 가지를 읽어요. 이걸 <b>중위 순회</b>라고 해요. 그러면 수가 <b>작은 순서대로</b> 나와요.</p>`,
       c:S=>{ const T=WT(), s=at(S,"wt",T); return ctl(walk(S,"wt",WT,650))+`<p>${!s.cur?"뿌리에서 왼쪽 끝까지 내려가며, 지나온 마디는 잠깐 기다리게 해요.":S.wt>=T.length-1?"9개를 한 번씩만 들러서 <b>정렬된 줄</b>을 얻었어요. 따로 정렬하지 않아도 돼요.":`<b>${s.cur}</b>를 적었어요. 보라 마디는 왼쪽 가지를 다 읽기를 기다려요.`}</p>`; },
       r:`이 성질 덕분에 이진 탐색 나무는 ‘다음으로 큰 값’이나 ‘범위 안의 모든 값’을 잘 찾아요. 다음 레슨들에서 이어서 써요.`,
       hud:S=>{ const s=at(S,"wt",WT()); return [["읽은 수",s.out.length+" / 9",1],["기다리는 마디",s.st.length+"개",0]]; },
       scene:S=>{ const s=at(S,"wt",WT()), r=draw(grow(K9).r,n=>({tone:n.k===s.cur?"sun":s.out.includes(n.k)?"dark":s.st.includes(n.k)?"acc":""})); s.out.forEach((k,i)=>{ const u=i-4; r.B.push({id:"o"+k,x:330+u*38-17,y:330-u*38-17,z:0,w:34,d:34,h:12,top:String(k),ts:17,tone:k===s.cur?"sun":""}); }); r.L.push({id:"ol",x:330-5*38,y:330+5*38,z:0,dy:30,text:"읽은 순서",tone:"mute"}); return {...r,V:[[330-4*38,330+4*38,0],[330+4*38,330-4*38,0]]}; }}
    ]});
  }

  /* ═════════ 기울지 않는 나무 ═════════ */
  const BAL=(()=>{
    const PERM=shuffled(12,31), order=S=>{ const a=PERM.slice(0,S.n); return S.ord?a:[...a].sort((x,y)=>x-y); };
    const THOU=memo(o=>{ const g=grow(o?shuffled(1000,7):seq(1000,i=>i+1)); return {c:g.c,h:g.h}; });
    const K2=[50,30,70,20,40,80,10,25,90,95], T2=grow(K2).r, at2=(n,k)=>n.k===k?n:at2(k<n.k?n.l:n.r,k);
    const ROT=[[10,5,20,15,30,40],[20,10,30,5,15,40]];
    const CS=[[30,20,10],[10,20,30],[30,10,20],[10,30,20]], CN=["30, 20, 10","10, 20, 30","30, 10, 20","10, 30, 20"];
    const F4=memo(i=>avlFilm(CS[i])), T4=S=>F4(S.cs), F5=memo(()=>avlFilm(seq(15,i=>i+1))), T5=()=>F5();
    const avlMax=n=>{ let a=1,b=2,h=2; if(n<2) return 1; while(true){ const c=a+b+1; if(c>n) return h; a=b; b=c; h++; } };
    const fl=n=>n>=1e4?big(n)+" 층":num(n)+"층", BIGN=[1e3,1e6,1e9], NN=["1,000개","100만 개","10억 개"], lim=n=>[Math.ceil(Math.log2(n+1)),avlMax(n),Math.floor(2*Math.log2(n+1)),n];
    // 수 1,000개: 나무와 해시가 하는 일
    const RACE=memo(()=>{ const r=rng(77), set=new Set(); while(set.size<1000) set.add(1+Math.floor(r()*100000)); const keys=[...set], A=avlOf(keys).r, srt=[...keys].sort((a,b)=>a-b);
      let find=0; for(const k of keys){ let n=A; while(n){ find++; if(n.k===k) break; n=k<n.k?n.l:n.r; } }
      const bk=seq(1024,()=>[]); for(const k of keys) bk[hash(String(k))%1024].push(k); let hf=0; for(const b of bk) b.forEach((_,i)=>hf+=i+1);
      let mn=0; for(let n=A;n;n=n.l) mn++;
      const lo=srt[400], hi=srt[449]; let rv=0; const rq=n=>{ if(!n) return; rv++; if(lo<n.k) rq(n.l); if(n.k<hi) rq(n.r); }; rq(A);
      let sc=0; const ms=a=>{ if(a.length<2) return a; const m=a.length>>1, x=ms(a.slice(0,m)), y=ms(a.slice(m)), o=[]; let i=0,j=0; while(i<x.length&&j<y.length){ sc++; o.push(x[i]<y[j]?x[i++]:y[j++]); } return o.concat(x.slice(i),y.slice(j)); }; ms(keys);
      return [[find/1000,hf/1000],[mn,1000],[rv,1000],[1000,1000+sc]].map(([t,h])=>({t,h})).concat([{lo,hi}]); });
    const JOB=["하나 찾기","가장 작은 값","범위 찾기","순서대로 모두"];
    return {id:"balance",title:"기울지 않는 나무",sub:"넣을 때마다 살짝 돌려 두면, 어떤 순서로 넣어도 나무가 낮게 유지돼요.",legend:SIM,key:"균형 이진 탐색 트리 AVL 레드-블랙 회전 높이",
      init:()=>({step:0,ord:0,n:10,sel:5,rot:0,cs:0,f4:0,f5:0,n6:7,big:2,job:2}),
      enter:S=>{ S.f4=0; S.f5=0; }, changed:(S,k)=>{ if(k==="cs") S.f4=0; },
      acts:{rot:S=>{ S.rot=S.rot?0:1; }, f4Go:stepper("f4",T4), f5Go:stepper("f5",T5), n6Go:S=>{ if(S.n6>=15){ S.n6=1; return; } S.n6++; if(S.n6>=15) return false; }},
      goals:[["순서대로 넣으면 생기는 일",0],["높이와 균형값",1],["회전 한 번",2],["기운 모양 네 가지",3],["빨강과 검정의 약속",5],["높이의 한계와 쓰임",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const g=grow(order(S)); return [["넣은 수",S.n+"개",0],["높이",g.h+"층",1],["넣으며 비교",g.c+"번",1]]; }
        if(s===1){ const n=at2(T2,K2[S.sel]); return [["마디",n.k,0],["왼쪽 높이",ht(n.l)+"층",0],["오른쪽 높이",ht(n.r)+"층",0],["균형값",ht(n.l)-ht(n.r),1]]; }
        if(s===2) return [["높이",S.rot?"3층":"4층",1],["바꾼 가지","3개",0]];
        if(s===3||s===4){ const T=s===3?T4(S):T5(), f=at(S,s===3?"f4":"f5",T); return [["넣은 수",f.n+"개",0],["높이",ht(f.t)+"층",1],["돌린 횟수",f.r+"번",1]]; }
        if(s===5){ const a=rbOf(S.n6); return [["넣은 수",S.n6+"개",0],["높이",a.h+"층",1],["검정 마디",`길마다 ${a.b}개`,0]]; }
        if(s===6){ const v=lim(BIGN[S.big]); return [["꽉 찬 나무",v[0]+"층",0],["AVL 최악",v[1]+"층",1],["레드-블랙 최악",v[2]+"층",1]]; }
        const v=RACE()[S.job]; return [["나무",num1(v.t)+"번",1],["해시",num1(v.h)+"번",1]]; },
      steps:[
        {n:"한 줄 나무",k:"직접 해보기",h:"넣는 순서가 모양을 정해요",
         b:`<p>넣는 순서에 따라 나무 모양이 달라요. 작은 것부터 넣으면 늘 오른쪽에만 매달려 <b>한 줄</b>이 돼요.</p>`,
         c:S=>{ const g=grow(order(S)), t=THOU(S.ord); return ctl(picks("넣는 순서","ord",["작은 것부터","섞어서"],S.ord)+range("넣은 개수","n",S.n,3,12,1,S.n+"개","3개","12개"))+`<p>${S.n}개를 넣으며 <b>${g.c}번</b> 비교했고 높이는 ${g.h}층이에요. 1,000개면 비교 ${num(t.c)}번, 높이 <b>${num(t.h)}층</b>이에요.</p>`; },
         r:`실제 데이터는 가입 순서, 시간 순서처럼 차례로 들어오는 일이 많아요.`,
         scene:S=>tree(grow(order(S)).r,"a",()=>({m:S.ord?"white":"sun"}))},
        {n:"높이 재기",k:"직접 해보기",h:"양쪽 높이의 차이를 재요",legend:"빨간 마디는 양쪽 높이가 둘 이상 차이 나요.",
         b:`<p>마디의 <b>높이</b>는 그 아래로 가장 긴 줄의 마디 수예요. 왼쪽 높이에서 오른쪽 높이를 뺀 값을 <b>균형값</b>이라고 해요. 마디를 눌러 보세요.</p>`,
         c:S=>{ const n=at2(T2,K2[S.sel]), b=ht(n.l)-ht(n.r); return ctl(picks("마디","sel",K2.map(String),S.sel))+`<p>${n.k}의 왼쪽은 ${ht(n.l)}층, 오른쪽은 ${ht(n.r)}층이라 균형값은 <b>${b}</b>이에요. ${Math.abs(b)>1?"둘 이상 차이 나서 <b>기울었어요.</b>":"−1, 0, 1이면 괜찮다고 봐요."}</p>`; },
         r:`균형값을 늘 −1에서 1 사이로 지키는 나무가 AVL 트리예요. 1962년에 이 방법을 낸 두 사람의 이름 글자를 땄어요.`,
         scene:S=>tree(T2,"a",n=>{ const b=Math.abs(ht(n.l)-ht(n.r)); return {m:b>1?"bad":b?"sun":"white",ring:n.k===K2[S.sel]?1:0,hit:["sel",K2.indexOf(n.k)]}; })},
        {n:"돌리기",k:"직접 해보기",h:"한 번 돌려서 높이를 줄여요",
         b:`<p>10의 오른쪽이 두 층 더 높아요. 오른쪽 자식 20을 위로 올리고 10을 왼쪽 아래로 내려요. 이걸 <b>회전</b>이라고 해요. 15는 10의 오른쪽으로 옮겨요.</p>`,
         c:S=>ctl(act("rot",S.rot?"되돌리기":"10에서 왼쪽으로 돌리기"))+`<p>${S.rot?"높이가 4층에서 <b>3층</b>이 됐어요. 왼쪽부터 읽으면 5, 10, 15, 20, 30, 40으로 순서는 그대로예요.":"가지 세 개만 바꿔 달면 돼요. 마디가 아무리 많아도 일의 양은 같아요."}</p>`,
         r:`회전은 부모와 자식의 위아래만 바꿔요. 그래서 크기 순서를 깨지 않고 높이만 고칠 수 있어요.`,
         scene:S=>tree(grow(ROT[S.rot]).r,"a",n=>({m:n.k===15?"sun":n.k===10||n.k===20?"acc":"white"}))},
        {n:"네 경우",k:"직접 해보기",h:"기운 모양은 네 가지뿐이에요",legend:"빨간 마디가 기운 곳, 노란 마디가 방금 움직인 곳이에요.",
         b:`<p>넣은 뒤 위로 올라가며 균형값을 봐요. 곧게 기울면 <b>한 번</b>, 안으로 꺾여 기울면 <b>두 번</b> 돌려요.</p>`,
         c:S=>{ const f=at(S,"f4",T4(S)); return ctl(picks("넣는 순서","cs",CN,S.cs)+walk(S,"f4",T4,1000))+`<p>${f.note}${S.f4>=T4(S).length-1?`. 모두 ${f.r}번 돌렸어요.`:"."}</p>`; },
         r:`넷을 LL, RR, LR, RL이라고 불러요.`,
         scene:S=>{ const f=at(S,"f4",T4(S)); return {...tree(f.t,"a",n=>({m:f.bad.includes(n.k)?"bad":f.sun.includes(n.k)?"sun":"white"})),V:[[-80,80,0],[220,220,0],[80,-80,0]]}; }},
        {n:"차례로 넣기",k:"직접 해보기",h:"1부터 15까지 넣어도 4층이에요",legend:"빨간 마디가 기운 곳, 노란 마디가 방금 움직인 곳이에요.",
         b:`<p>한 줄이 됐던 그 순서 그대로, 1부터 15까지 차례로 넣어요. 기울 때마다 돌려서 <b>높이를 낮게</b> 지켜요.</p>`,
         c:S=>{ const T=T5(), f=at(S,"f5",T); return ctl(walk(S,"f5",T5,550))+`<p>${f.note}. ${S.f5>=T.length-1?`<b>${f.r}번</b> 돌려서 높이 4층이 됐어요. 그냥 넣었다면 15층이에요.`:`지금까지 ${f.r}번 돌렸어요.`}</p>`; },
         scene:S=>{ const f=at(S,"f5",T5()); return {...tree(f.t,"a",n=>({m:f.bad.includes(n.k)?"bad":f.sun.includes(n.k)?"sun":"white"})),V:[[-252,252,0],[462,462,0],[252,-252,0]]}; }},
        {n:"빨강과 검정",k:"직접 해보기",h:"약속을 조금 느슨하게 해요",legend:"왼쪽으로 기우는 레드-블랙 방식으로 실제로 넣었어요.",
         b:`<p><b>레드-블랙 트리</b>는 마디에 빨강, 검정을 칠해요. 빨강은 두 번 잇따라 올 수 없고, 뿌리에서 바닥까지 <b>검정의 수</b>는 어느 길이든 같아요.</p>`,
         c:S=>{ const a=rbOf(S.n6), v=avlOf(seq(S.n6,i=>i+1)); return ctl(range("1부터 넣은 수","n6",S.n6,1,15,1,S.n6+"개","1개","15개")+playBtn("n6Go","하나씩 넣기",650))+`<p>높이 ${a.h}층, 같은 순서로 AVL은 ${v.h}층이에요. ${a.h>v.h?"조금 더 높아도":"어떤 순서로 넣어도"} 가장 긴 길이 가장 짧은 길의 <b>두 배</b>를 넘지 않아요.</p>`; },
         r:`자바의 TreeMap과 C++의 map이 흔히 레드-블랙 트리로 만들어져 있어요. AVL보다 덜 꼼꼼해서 고칠 때 할 일이 적은 편이에요.`,
         scene:S=>{ const a=rbOf(S.n6); return {...tree(a.r,"a",n=>({m:n.red?"bad":"navy"})),V:[[-252,252,0],[400,400,0],[252,-252,0]]}; }},
        {n:"높이의 한계",k:"직접 해보기",h:"10억 개라도 몇 층일까요?",
         b:`<p>균형 나무는 가장 나쁠 때도 높이에 한계가 있어요. 개수가 두 배가 되면 높이는 <b>한 층쯤</b>만 늘어요.</p>`,
         c:S=>{ const v=lim(BIGN[S.big]); return ctl(picks("넣은 개수","big",NN,S.big))+`<p>꽉 찬 나무는 ${v[0]}층, AVL은 많아야 <b>${v[1]}층</b>, 레드-블랙은 많아야 <b>${v[2]}층</b>이에요. 한 줄이면 ${fl(v[3])}이에요.</p>`; },
         r:`AVL은 꽉 찬 나무의 1.44배쯤, 레드-블랙은 2배를 넘지 않아요. AVL이 더 낮아서 찾기는 조금 빠른 편이에요.`,
         scene:S=>{ const v=lim(BIGN[S.big]), B=v.map((x,i)=>part("bar","lm"+i,(i-1.5)*87,-(i-1.5)*87,{w:64,d:64,h:i<3?x*3:215,m:i===3?"bad":i===0?"green":"acc",grow:1,delay:i*60})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,i<3?["꽉 찬","AVL","레드-블랙"][i]+` ${v[i]}층`:`한 줄 ${fl(v[3])} (잘림)`,{tone:i===3?"bad":i===0?"ok":""})),V:[[0,0,230]]}; }},
        {n:"해시와 견주기",k:"직접 해보기",h:"언제 나무가 이길까요?",
         b:`<p>1장 ‘이름으로 바로 찾기’의 해시는 하나를 찾을 때 가장 빨라요. 하지만 해시는 <b>순서</b>를 모르고 나무는 알아요. 수 1,000개로 겨뤄 봐요.</p>`,
         c:S=>{ const v=RACE()[S.job], q=RACE()[4]; return ctl(picks("할 일","job",JOB,S.job))+`<p>나무는 ${S.job?"":"평균 "}<b>${num1(v.t)}번</b>, 해시는 <b>${num1(v.h)}번</b> 봐요. ${["하나만 찾을 때는 해시가 이겨요.","해시는 가장 작은 값이 어디 있는지 몰라서 모두 봐요.",`${num(q.lo)}부터 ${num(q.hi)}까지 50개를 찾아요. 나무는 그 근처만 봐요.`,"해시는 모두 꺼낸 뒤 따로 정렬해야 해요."][S.job]}</p>`; },
         r:`그래서 ‘이 값이 있나’만 묻는 곳에는 해시를, 순서나 범위가 필요한 곳에는 균형 나무를 써요.`,
         scene:S=>{ const v=RACE()[S.job], f=x=>8+Math.sqrt(x)*5.2, a=part("bar","bt",-110,110,{w:76,d:76,h:f(v.t),m:v.t<=v.h?"acc":"steel",grow:1}), b=part("bar","bh",110,-110,{w:76,d:76,h:f(v.h),m:v.h<v.t?"acc":"steel",grow:1}),
           tr=[[0,0,"50"],[-1,1,"20"],[1,1,"80"]].map(([u,d,t],i)=>part("nodeO","tn"+i,10+d*52+u*40,210+d*52-u*40,{w:42,d:42,h:12,text:t,fs:14})), hb=part("rowO","hb",270,40,{w:240,d:40,h:12,v:[null,31,null,null,7,null,58,null],fs:14}); return {B:[a,b,...tr,hb],L:[above(a,`나무 ${num1(v.t)}번`,{tone:v.t<=v.h?"":"mute"}),above(b,`해시 ${num1(v.h)}번`,{tone:v.h<v.t?"":"mute"}),under(tr[0],"균형 나무",{dy:96}),under(hb,"해시 표",{dy:50})],W:[{from:"tn0",to:"tn1",z:6,tone:"solid"},{from:"tn0",to:"tn2",z:6,tone:"solid"}],V:[[0,0,175]]}; }}

      ]};
  })();

  /* ───── 여러 갈래 나무 그리기: 잎을 차례로 놓고 부모는 자식들 가운데 ───── */
  const nlay=(roots,kids)=>{ const o=[]; let leaf=0; const go=(n,d,p)=>{ const ks=kids(n); let u; if(!ks.length) u=leaf++; else { const us=ks.map(k=>go(k,d+1,n)); u=(us[0]+us.at(-1))/2; } o.push({n,d,p,u}); return u; }; roots.forEach((r,i)=>{ if(i) leaf+=.5; go(r,0,null); }); const m=(leaf-1)/2; o.forEach(e=>e.u-=m); return o; };

  /* ═════════ 글자 나무 ═════════ */
  const TR=(()=>{
    const W8=["사과","사람","사랑","사자","사다리","바다","바람","바나나"], M2=50;
    const make=ws=>{ const root={ch:"",pre:"",kids:new Map(),end:false}; let nodes=1; for(const w of ws){ let n=root; for(const c of w){ if(!n.kids.has(c)){ n.kids.set(c,{ch:c,pre:n.pre+c,kids:new Map(),end:false}); nodes++; } n=n.kids.get(c); } n.end=true; } return {root,nodes}; };
    const kids=n=>[...n.kids.values()].sort((a,b)=>a.ch.localeCompare(b.ch,"ko"));
    const FULL=make(W8), ALL=[]; (function go(n){ ALL.push(n); kids(n).forEach(go); })(FULL.root);
    const draw=(root,look=()=>({}))=>{ const B=[], W=[]; for(const e of nlay([root],kids)){ const {edge,...s}=look(e.n)||{}, id="t:"+e.n.pre; B.push(part("nodeO",id,e.d*DD+e.u*M2,e.d*DD-e.u*M2,{w:46,d:46,h:14,text:e.n.ch||"·",fs:e.n.ch.length>1?14:18,ring:e.n.end?1:0,...s})); if(e.p) W.push({from:"t:"+e.p.pre,to:id,z:7,tone:edge||"solid"}); } return {B,W}; };
    const find=(root,w)=>{ let n=root; for(const c of w){ n=n.kids.get(c); if(!n) return null; } return n; };
    // 1. 낱말을 하나씩 넣어요
    const F1=memo(()=>W8.map((w,i)=>{ const before=make(W8.slice(0,i)), t=make(W8.slice(0,i+1)), share=[...w].filter((_,j)=>find(before.root,w.slice(0,j+1))).length; return {t:t.root,w,share,made:w.length-share,nodes:t.nodes,chars:W8.slice(0,i+1).join("").length}; }));
    // 2. 찾기: 한 글자씩 내려가요
    const Q2=["사랑","사다","바보","사람들"];
    const F2=memo(q=>{ const w=Q2[q], T=[{path:[],note:"뿌리에서 시작해요",c:0}]; let n=FULL.root; const path=[];
      for(const ch of w){ const k=n.kids.get(ch); if(!k){ T.push({path:[...path],miss:ch,note:`‘${ch}’ 가지가 없어요. 없는 낱말이에요`,c:path.length+1,end:1}); return T; } n=k; path.push(n.pre); T.push({path:[...path],note:`‘${ch}’ 가지로 내려가요`,c:path.length}); }
      T.push({path:[...path],ok:n.end,note:n.end?`끝 표시가 있어요. ‘${w}’${jw(w,"을","를").slice(w.length)} 찾았어요`:`글자는 다 따라왔지만 끝 표시가 없어요. ‘${w}’${jw(w,"은","는").slice(w.length)} 없는 낱말이에요`,c:path.length,end:1}); return T; });
    const T2=S=>F2(S.q2);
    // 3. 자동 완성
    const auto=p=>{ const n=find(FULL.root,p); if(!n) return {n:null,list:[],seen:p.length}; const list=[], sub=[]; (function go(x){ sub.push(x.pre); if(x.end) list.push(x.pre); kids(x).forEach(go); })(n); return {n,list,sub,seen:p.length+sub.length-1}; };
    const clean=S=>String(S.pre||"").replace(/\s/g,"").slice(0,4);
    // 4. 메모리: 마디마다 자식 칸을 어떻게 둘까
    const SL=[11172,26], MEM=(()=>{ const N=FULL.nodes; let scan=0; for(const w of W8){ let n=FULL.root; for(const c of w){ const ks=kids(n); scan+=ks.findIndex(k=>k.ch===c)+1; n=n.kids.get(c); } } return {N,full:N*SL[0]*8,eng:N*SL[1]*8,list:(N-1)*12,scan:scan/W8.join("").length}; })();
    // 5. 한 줄로 이어진 가지 합치기
    const squeeze=n=>{ const out={ch:n.ch,pre:n.pre,end:n.end,kids:new Map()}; for(const k0 of kids(n)){ let k=k0, ch=k.ch; while(k.kids.size===1&&!k.end){ k=[...k.kids.values()][0]; ch+=k.ch; } const s=squeeze(k); s.ch=ch; out.kids.set(ch,s); } return out; };
    const SQ=squeeze(FULL.root), cnt=n=>1+kids(n).reduce((a,k)=>a+cnt(k),0);
    // 6. 한 글자 틀려도 찾기
    const Q6=["사릉","바담","사다래","비다"];
    const fuzzy=memo(q=>{ const w=Q6[q], seen=[], got=[]; const go=(n,i,used)=>{ seen.push(n.pre); if(i===w.length){ if(n.end) got.push(n.pre); return; } for(const k of kids(n)){ if(k.ch===w[i]) go(k,i+1,used); else if(!used) go(k,i+1,1); } }; go(FULL.root,0,0);
      let brute=0; for(const x of W8){ if(x.length!==w.length) { brute++; continue; } let bad=0; for(let i=0;i<w.length;i++){ brute++; if(x[i]!==w[i]&&++bad>1) break; } } return {seen:[...new Set(seen)],got,brute}; });
    // 7. 주소 찾기: 가장 길게 맞는 줄
    const RT=[["",0,"기본"],["10",8,"가"],["10.1",16,"나"],["10.1.2",24,"다"],["192.168",16,"라"]], DST=["10.1.2.7","10.1.9.9","10.200.0.1","8.8.8.8"];
    const RTREE=(()=>{ const root={ch:"*",pre:"",kids:new Map(),end:true,via:"기본"}; for(const [p,,v] of RT.slice(1)){ let n=root, pre=""; for(const o of p.split(".")){ pre+=(pre?".":"")+o; if(!n.kids.has(o)) n.kids.set(o,{ch:o,pre,kids:new Map(),end:false}); n=n.kids.get(o); } n.end=true; n.via=v; } return root; })();
    const F7=memo(q=>{ const ip=DST[q].split("."); let n=RTREE, best=RTREE; const path=[""], T=[{path:[...path],best:"",note:`뿌리 ‘*’는 어떤 주소에나 맞아요. 지금 고른 길은 ‘기본’`,c:0}];
      for(const o of ip){ const k=n.kids.get(o); if(!k){ T.push({path:[...path],best:best.pre,note:`‘${o}’ 가지가 없어요. 마지막으로 맞은 ‘${best.via}’ 길로 보내요`,c:path.length-1,end:1}); return T; } n=k; path.push(n.pre); if(n.end) best=n; T.push({path:[...path],best:best.pre,note:n.end?`‘${n.pre}…’ 줄도 맞아요. 더 길게 맞았으니 ‘${n.via}’ 길로 바꿔요`:`‘${o}’까지 맞아요. 아직 길은 ‘${best.via}’ 그대로예요`,c:path.length-1}); }
      T.push({path:[...path],best:best.pre,note:`끝까지 왔어요. ‘${best.via}’ 길로 보내요`,c:path.length-1,end:1}); return T; });
    const T7=S=>F7(S.ip);
    const via=pre=>{ let n=RTREE; if(pre) for(const o of pre.split(".")) n=n.kids.get(o); return n.via; };
    const rdraw=(look)=>{ const B=[], W=[], L=[]; for(const e of nlay([RTREE],n=>[...n.kids.values()])){ const s=look(e.n)||{}, id="r:"+e.n.pre, b=part("nodeO",id,e.d*DD+e.u*60,e.d*DD-e.u*60,{w:50,d:50,h:14,text:e.n.ch,fs:e.n.ch.length>2?14:17,ring:e.n.end?1:0,...s}); B.push(b); if(e.n.end) L.push({id:"rv"+e.n.pre,x:b.x+b.w/2+(e.u<0?-1:1)*52,y:b.y+b.d/2-(e.u<0?-1:1)*52,z:14,dy:0,text:"→ "+e.n.via,tone:s.m==="green"?"ok":s.m==="sun"?"sun":"mute"}); if(e.p) W.push({from:"r:"+e.p.pre,to:id,z:7,tone:s.m==="sun"||s.m==="acc"?"sun":"solid"}); } return {B,W,L}; };
    return {id:"trie",title:"글자 나무",sub:"앞 글자가 같은 낱말끼리 가지를 나눠 쓰면, 찾는 시간은 낱말 길이에만 달려요.",legend:SIM,key:"트라이 trie 접두사 자동 완성 래딕스 트리 가장 긴 접두사",
      init:()=>({step:0,w1:7,q2:0,f2:0,pre:"사",mem:0,sq:0,q6:0,ip:0,f7:0}),
      enter:S=>{ S.f2=0; S.f7=0; if(S.step===0) S.w1=0; }, changed:(S,k)=>{ if(k==="q2") S.f2=0; if(k==="ip") S.f7=0; },
      acts:{w1Go:stepper("w1",()=>W8), f2Go:stepper("f2",T2), f7Go:stepper("f7",T7), pick:(S,t)=>{ S.pre=t; }},
      goals:[["앞 글자를 함께 쓰기",0],["길이만큼만 내려가 찾기",1],["앞 글자로 모두 찾기",2],["메모리와 빠르기 맞바꾸기",3],["한 줄 가지 합치기",4],["틀린 글자 봐주기",5],["인터넷 주소 고르기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const f=F1()[S.w1]; return [["넣은 낱말",S.w1+1+"개",0],["글자 수 합",f.chars+"자",0],["마디",f.nodes-1+"개",1]]; }
        if(s===1){ const f=at(S,"f2",T2(S)); return [["찾는 낱말",Q2[S.q2],0],["내려간 횟수",f.c+"번",1],["결과",!f.end?"찾는 중":f.ok?"있어요":"없어요",1]]; }
        if(s===2){ const a=auto(clean(S)); return [["앞 글자",clean(S)||"–",0],["찾은 낱말",a.list.length+"개",1],["들른 마디",a.seen+"개",0]]; }
        if(s===3) return [["마디",MEM.N+"개",0],["메모리",S.mem?MEM.list+"B":bytes(MEM.full),1],["한 글자에 보는 칸",S.mem?num1(MEM.scan)+"칸":"1칸",1]];
        if(s===4) return [["마디",(S.sq?cnt(SQ):FULL.nodes)-1+"개",1],["낱말","8개",0]];
        if(s===5){ const f=fuzzy(S.q6); return [["들른 마디",f.seen.length+"개",1],["모두와 견주면",f.brute+"번",0],["고칠 낱말",f.got.length+"개",1]]; }
        const f=at(S,"f7",T7(S)); return [["주소",DST[S.ip],0],["맞은 칸",f.c+" / 4",0],["고른 길",via(f.best),1]]; },
      steps:[
        {n:"나눠 쓰기",k:"직접 해보기",h:"앞 글자가 같으면 가지를 함께 써요",legend:"동그라미에 노란 테가 있으면 낱말이 거기서 끝나요.",
         b:`<p>사전처럼 낱말을 한 글자씩 나눠 가지에 매달아요. ‘사과’와 ‘사람’은 ‘사’를 <b>함께</b> 써요. 이런 나무를 <b>트라이</b>라고 해요.</p>`,
         c:S=>{ const f=F1()[S.w1]; return ctl(walk(S,"w1",()=>W8,900,"넣은 낱말"))+`<p>‘${f.w}’${jw(f.w,"은","는").slice(f.w.length)} ${f.share?`앞 ${f.share}글자를 함께 쓰고 <b>${f.made}개</b>만 새로 만들었어요.`:`함께 쓸 글자가 없어서 <b>${f.made}개</b>를 모두 새로 만들었어요.`} 글자는 모두 ${f.chars}자인데 마디는 ${f.nodes-1}개예요.</p>`; },
         r:`트라이(trie)는 ‘꺼내다’라는 뜻의 retrieval에서 따온 이름이에요.`,
         scene:S=>{ const f=F1()[S.w1], path=seq(f.w.length,j=>f.w.slice(0,j+1)); return {...draw(f.t,n=>({m:path.includes(n.pre)?(path.indexOf(n.pre)<f.share?"acc":"sun"):"white",edge:path.includes(n.pre)?"sun":"solid"})),V:[[-60,60,0],[300,300,0],[60,-60,0]]}; }},
        {n:"찾기",k:"직접 해보기",h:"글자 수만큼만 내려가요",
         b:`<p>글자를 하나씩 따라 내려가요. 마지막 마디에 <b>끝 표시</b>가 있어야 들어 있는 낱말이에요. 낱말이 몇만 개여도 내려가는 횟수는 글자 수예요.</p>`,
         c:S=>{ const f=at(S,"f2",T2(S)); return ctl(picks("찾을 낱말","q2",Q2,S.q2)+walk(S,"f2",T2,800))+`<p>${f.note}.</p>`; },
         r:`이진 탐색 나무라면 낱말 전체를 여러 번 견줘야 해요.`,
         scene:S=>{ const f=at(S,"f2",T2(S)), last=f.path.at(-1); return draw(FULL.root,n=>({m:f.end&&n.pre===last?(f.ok?"green":"bad"):f.path.includes(n.pre)?"sun":n.pre===""?"acc":"white",edge:f.path.includes(n.pre)?"sun":"solid"})); }},
        {n:"자동 완성",k:"직접 해보기",h:"앞 글자만 쳐도 낱말이 나와요",
         b:`<p>검색창에 몇 글자만 쳐도 낱말이 떠요. 앞 글자를 따라 내려간 뒤, 그 아래 가지에 있는 <b>끝 표시를 모두</b> 모으면 돼요. 직접 쳐 보세요.</p>`,
         c:S=>{ const p=clean(S), a=auto(p); return ctl(editor("앞 글자 (4자까지)","pre",S.pre,1)+chips("눌러서 넣기","pick",["사","사라","바","나"]))+`<p>${!p?"글자를 하나 이상 넣어 보세요.":!a.n?`‘${p}’ 가지가 없어서 나올 낱말이 없어요.`:`<b>${a.list.join(", ")}</b>. 낱말 8개를 다 보지 않고 마디 ${a.seen}개만 들렀어요.`}</p>`; },
         r:`실제 검색창은 많이 찾은 순서까지 마디에 적어 두고 위에서 몇 개만 보여 줘요.`,
         scene:S=>{ const a=auto(clean(S)), p=clean(S), path=seq(p.length,j=>p.slice(0,j+1)); return draw(FULL.root,n=>({m:a.n&&a.list.includes(n.pre)?"green":path.includes(n.pre)&&a.n?"sun":a.sub?.includes(n.pre)?"acc":"white",edge:a.sub?.includes(n.pre)||path.includes(n.pre)&&a.n?"sun":"solid"})); }},
        {n:"메모리",k:"직접 해보기",h:"칸을 다 만들까, 있는 것만 적을까",legend:"주소 8바이트, 글자 4바이트로 어림해 계산했어요.",
         b:`<p>마디마다 자식을 찾을 칸이 필요해요. <b>모든 글자</b>에 칸을 만들면 바로 찾아가지만, 한글 음절은 11,172가지나 돼요.</p>`,
         c:S=>ctl(picks("자식 칸","mem",["모든 글자에 칸","있는 글자만 적기"],S.mem))+`<p>${S.mem?`마디 ${MEM.N}개에 <b>${MEM.list}바이트</b>면 돼요. 대신 자식 목록을 훑느라 한 글자에 평균 ${num1(MEM.scan)}칸을 봐요.`:`마디 ${MEM.N}개 × 11,172칸 × 8바이트 = <b>${bytes(MEM.full)}</b>. 쓰는 칸은 ${MEM.N-1}개뿐이에요. 영어 소문자라면 ${num(MEM.eng)}바이트예요.`}</p>`,
         r:`그래서 글자 종류가 적으면 칸을 다 만들고, 많으면 작은 해시나 정렬된 목록을 마디마다 둬요.`,
         scene:S=>{ const s=find(FULL.root,"사"), ks=kids(s), nd=part("nodeO","t:사",-230,0,{w:56,d:56,h:16,text:"사",fs:20,m:"sun"}), row=S.mem?part("rowO","tab",30,0,{w:ks.length*48,d:46,h:14,v:ks.map(k=>k.ch),fs:18}):part("rowO","tab",90,0,{w:16*28,d:46,h:14,v:seq(16,i=>[1,5,8,9,12].includes(i)?ks[[1,5,8,9,12].indexOf(i)].ch:null),fs:13}); return {B:[nd,row],L:[above(nd,"‘사’ 마디"),{id:"tl",x:row.x+row.w/2,y:row.y+row.d+40,z:0,dy:30,text:S.mem?`있는 글자 ${ks.length}개만 적어요`:`11,172칸 중 ${ks.length}칸만 써요 (16칸만 그림)`,tone:S.mem?"ok":"bad"}],W:[{p:[[-190,0,3],[row.x-10,0,3]],tone:"sun",arrow:1}]}; }},
        {n:"합치기",k:"직접 해보기",h:"갈래 없는 줄은 한 마디로",
         b:`<p>‘다리’의 ‘다’처럼 자식이 하나뿐이고 낱말도 끝나지 않는 마디는 아래와 <b>합칠</b> 수 있어요. 이렇게 줄인 나무를 <b>래딕스 트리</b>라고 해요.</p>`,
         c:S=>ctl(picks("마디","sq",["한 글자씩","한 줄 합치기"],S.sq))+`<p>${S.sq?`마디가 ${FULL.nodes-1}개에서 <b>${cnt(SQ)-1}개</b>로 줄었어요. 찾을 때는 마디 안의 글자를 차례로 견줘요.`:"‘사다리’의 ‘다’, ‘바나나’의 첫 ‘나’는 갈래가 하나뿐이에요."}</p>`,
         r:`긴 낱말이 많고 갈래가 적을수록 많이 줄어요. 아주 긴 주소나 파일 경로를 다룰 때 특히 쓸모가 있어요.`,
         scene:S=>draw(S.sq?SQ:FULL.root,n=>({m:n.ch.length>1?"sun":(!S.sq&&(n.pre==="사다"||n.pre==="바나"))?"acc":"white"}))},
        {n:"틀린 글자",k:"직접 해보기",h:"한 글자 틀려도 찾아 줘요",
         b:`<p>내려가다 글자가 다르면 <b>한 번만</b> 봐주고 계속 가요. 두 번째로 틀리면 그 가지는 바로 버려요. 그래서 들를 곳이 크게 줄어요.</p>`,
         c:S=>{ const f=fuzzy(S.q6); return ctl(picks("잘못 친 낱말","q6",Q6,S.q6))+`<p>${f.got.length?`혹시 <b>${f.got.join(", ")}</b>${f.got.length>1?" 가운데 하나":""}인가요?`:"한 글자만 고쳐서 될 낱말이 없어요."} 마디 ${f.seen.length}개를 들렀어요. 낱말마다 견주면 글자를 ${f.brute}번 봐요.</p>`; },
         r:`검색창의 ‘이것을 찾으셨나요?’는 훨씬 정교하지만, 가망 없는 가지를 일찍 버리는 생각은 같아요.`,
         scene:S=>{ const f=fuzzy(S.q6), on=new Set(f.got.flatMap(g=>seq(g.length,j=>g.slice(0,j+1)))); return draw(FULL.root,n=>({m:f.got.includes(n.pre)?"green":on.has(n.pre)?"sun":f.seen.includes(n.pre)?"acc":"white",edge:on.has(n.pre)?"sun":"solid"})); }},
        {n:"주소 찾기",k:"직접 해보기",h:"가장 길게 맞는 길을 골라요",legend:"주소를 점으로 나눈 칸마다 내려가게 줄여 그렸어요.",
         b:`<p>라우터는 주소 <b>앞부분</b>으로 길을 골라요. 여러 줄이 맞으면 <b>가장 길게 맞는 줄</b>을 따라요.</p>`,
         c:S=>{ const f=at(S,"f7",T7(S)); return ctl(picks("받는 주소","ip",DST,S.ip)+walk(S,"f7",T7,900))+`<p>${f.note}.</p>`; },
         r:`실제 라우터는 비트 단위 나무나 전용 칩을 써요.`,
         scene:S=>{ const f=at(S,"f7",T7(S)); return {...rdraw(n=>({m:n.pre===f.best&&f.end?"green":n.pre===f.best?"sun":f.path.includes(n.pre)?"acc":"white"})),V:[[-150,150,0],[260,260,0]]}; }}
      ]};
  })();

  /* ═════════ 뚱뚱한 나무 (B-트리) ═════════
     마디 {id,k:[값…],c:[자식…]}. 뿌리가 맨 뒤, 층마다 앞으로 한 줄씩 */
  const BT=(()=>{
    const CW=34, ZG=130, bclone=n=>({id:n.id,k:[...n.k],c:n.c.map(bclone)}), bh=n=>n.c.length?1+bh(n.c[0]):1;
    const fresh=cap=>({root:{id:1,k:[],c:[]},uid:1,cap,splits:0});
    // 넣기: 잎을 찾아 넣고, 넘치면 가운데를 부모로 올려요
    function bAdd(T,k,rec){ let n=T.root; const path=[];
      for(;;){ path.push(n); let i=0; while(i<n.k.length&&n.k[i]<k) i++; if(n.k[i]===k) return false; if(!n.c.length){ n.k.splice(i,0,k); break; } n=n.c[i]; }
      rec?.(`${k}가 들어갈 잎까지 마디 ${path.length}개를 읽고 넣었어요`,{read:path.map(x=>x.id),hot:{[n.id]:[n.k.indexOf(k)]}});
      for(let j=path.length-1;j>=0;j--){ const x=path[j]; if(x.k.length<=T.cap) break; rec?.(`칸이 ${x.k.length}개라 넘쳤어요`,{bad:[x.id]});
        const m=Math.floor(x.k.length/2), mid=x.k[m], r={id:++T.uid,k:x.k.slice(m+1),c:x.c.slice(m+1)}; x.k=x.k.slice(0,m); x.c=x.c.slice(0,m+1); T.splits++;
        let par=path[j-1], grew=0; if(!par){ par=T.root={id:++T.uid,k:[mid],c:[x,r]}; grew=1; } else { const i=par.c.indexOf(x); par.k.splice(i,0,mid); par.c.splice(i+1,0,r); }
        rec?.(grew?`둘로 갈라지고 ${mid}가 새 뿌리가 됐어요. 한 층 높아졌어요`:`둘로 갈라지고 가운데 ${mid}가 위로 올라갔어요`,{ok:[x.id,r.id],hot:{[par.id]:[par.k.indexOf(mid)]}}); }
      return true; }
    // 층층이 그리기. mk={read:[id], hot:{id:[칸]}, bad:[id], ok:[id]}, links: 잎끼리 잇기
    const bdraw=(root,cap,mk={},o={})=>{ let leaf=0, H=0; const rows=[], cw=o.cw||CW, lw=cap*cw+(o.gap||30);
      const go=(n,d)=>{ H=Math.max(H,d+1); let cx; if(!n.c.length) cx=leaf++*lw; else { const xs=n.c.map(c=>go(c,d+1)); cx=(xs[0]+xs.at(-1))/2; } rows.push({n,d,cx}); return cx; }; go(root,0);
      const mid=(leaf-1)*lw/2, B=[], W=[], at={}, all=n=>seq(n.k.length,i=>i);
      for(const e of rows){ const n=e.n, len=Math.max(cap,n.k.length), b=part("rowO","bn"+n.id,e.cx-mid,e.d*ZG,{w:len*cw,d:44,h:14,v:[...n.k,...Array(len-n.k.length).fill(null)],fs:15,on:mk.hot?.[n.id]||(mk.read?.includes(n.id)?all(n):[]),bad:mk.bad?.includes(n.id)?all(n):[],ok:mk.ok?.includes(n.id)?all(n):(mk.got?.[n.id]||[])}); B.push(b); at[n.id]=b; }
      for(const e of rows) e.n.c.forEach((c,i)=>{ const a=at[e.n.id], b=at[c.id], g=a.w/Math.max(cap,e.n.k.length); W.push({p:[[a.x+i*g,a.y+a.d+6,5],[b.x+b.w/2,b.y-6,5]],tone:mk.read?.includes(c.id)&&mk.read.includes(e.n.id)?"sun":"solid"}); });
      if(o.links){ const lv=rows.filter(e=>!e.n.c.length).sort((a,b)=>a.cx-b.cx); lv.slice(1).forEach((e,i)=>{ const a=at[lv[i].n.id], b=at[e.n.id]; W.push({p:[[a.x+a.w+7,a.y+a.d/2,7],[b.x-7,b.y+b.d/2,7]],tone:mk.walk?.includes(e.n.id)?"sun":"mute",arrow:1}); }); }
      return {B,W,H}; };
    // 1. 디스크 한 번 읽기
    const DEV=[["메모리",1e-4,"chip"],["SSD",.1,"chip"],["하드디스크",10,"db"]], tm=v=>v<1?(v*1000<1?(v*1e6).toFixed(0)+"ns":(v*1000).toFixed(v*1000<10?1:0)+"µs"):ms(v);
    // 2. 칸 수가 다른 B-트리에서 찾기
    const K2=shuffled(20,5).map(v=>v*5), CAPS=[2,4,8];
    const tree2=memo(ci=>{ const T=fresh(CAPS[ci]); K2.forEach(k=>bAdd(T,k)); return T.root; });
    const F2=memo((ci,k)=>{ const root=tree2(ci), T=[]; let n=root, reads=0, cmp=0; const read=[];
      for(;;){ reads++; read.push(n.id); let i=0; while(i<n.k.length&&n.k[i]<k){ i++; cmp++; } if(i<n.k.length) cmp++;
        if(n.k[i]===k){ T.push({read:[...read],hot:{[n.id]:[i]},reads,cmp,note:`${reads}번째로 읽은 마디에서 찾았어요`,end:1}); return T; }
        T.push({read:[...read],hot:{[n.id]:seq(Math.min(i+1,n.k.length),j=>j)},reads,cmp,note:`마디를 읽고 칸 ${Math.min(i+1,n.k.length)}개를 견줘 ${i}번째 가지로 내려가요`}); n=n.c[i]; } });
    const T2=S=>F2(S.cap,K2.slice().sort((a,b)=>a-b)[S.sk]);
    // 3. 직접 넣기 (칸 3개)
    const BK0=[50,20,80], P99=shuffled(99,13), cand=S=>P99.filter(x=>!S.bk.includes(x)).slice(0,4);
    const F3=memo(js=>{ const ks=js.split(",").map(Number), T=fresh(3); ks.slice(0,-1).forEach(k=>bAdd(T,k)); const F=[]; bAdd(T,ks.at(-1),(note,mk)=>F.push({t:bclone(T.root),note,mk,splits:T.splits})); F.push({t:bclone(T.root),note:`다 됐어요. 높이 ${bh(T.root)}층이에요`,mk:{},splits:T.splits}); return F; });
    const T3=S=>F3(S.bk.join(","));
    // 4. 높이 계산
    const FAN=[3,100,500], NS=[1e3,1e6,1e9,1e12], lv=(n,m)=>Math.ceil(Math.log(n+1)/Math.log(m+1)-1e-9), worst=(n,m)=>{ const t=Math.ceil((m+1)/2); return 1+Math.floor(Math.log((n+1)/2)/Math.log(t)+1e-9); };
    // 5. B+트리: 값은 모두 잎에, 잎끼리 이어 둬요
    const PLUS=(()=>{ const ks=seq(24,i=>(i+1)*5); let id=0, level=seq(8,i=>({id:++id,k:ks.slice(i*3,i*3+3),c:[]})); const low=n=>n.c.length?low(n.c[0]):n.k[0];
      while(level.length>1){ const up=[]; for(let i=0;i<level.length;i+=4){ const g=level.slice(i,i+4); up.push({id:++id,k:g.slice(1).map(low),c:g}); } level=up; } return level[0]; })();
    const RG=[[20,35],[40,95],[56,61]];
    const F5=memo(q=>{ const [lo,hi]=RG[q], T=[], read=[]; let n=PLUS;
      while(n.c.length){ read.push(n.id); T.push({read:[...read],note:`${lo}가 있을 가지를 골라 내려가요`,n:read.length,got:0}); let i=0; while(i<n.k.length&&lo>=n.k[i]) i++; n=n.c[i]; }
      const leaves=[]; let got=0; const g={}; (function all(x){ if(!x.c.length) leaves.push(x); x.c.forEach(all); })(PLUS); let li=leaves.indexOf(n); const walk=[];
      for(;;){ const lf=leaves[li]; read.push(lf.id); walk.push(lf.id); g[lf.id]=seq(lf.k.length,i=>i).filter(i=>lf.k[i]>=lo&&lf.k[i]<=hi); got+=g[lf.id].length; const more=lf.k.at(-1)<hi&&li<leaves.length-1;
        T.push({read:[...read],walk:[...walk],got,g:{...g},n:read.length,note:more?`잎에서 ${g[lf.id].length}개를 담고 옆 잎으로 건너가요`:`${hi}보다 큰 값이 나왔거나 끝이라 멈춰요`,end:!more}); if(!more) return T; li++; } });
    const T5=S=>F5(S.rg);
    // 6. 지우기 (칸 4개, 적어도 2개)
    const MIN=2, D0=()=>({root:{id:9,k:[20,30,50],c:[{id:1,k:[5,10,15],c:[]},{id:2,k:[20,25],c:[]},{id:3,k:[30,35,40,45],c:[]},{id:4,k:[50,55],c:[]}]},borrow:0,merge:0});
    function bDel(T,k,rec){ const r=T.root; if(!r.c.length){ r.k=r.k.filter(x=>x!==k); rec?.(`${k}를 지웠어요`,{ok:[r.id]}); return; }
      let i=0; while(i<r.k.length&&k>=r.k[i]) i++; const lf=r.c[i]; rec?.(`${k}가 든 잎을 찾았어요`,{read:[r.id,lf.id],hot:{[lf.id]:[lf.k.indexOf(k)]}});
      lf.k=lf.k.filter(x=>x!==k); if(lf.k.length>=MIN){ rec?.(`지웠어요. 아직 ${lf.k.length}개라 그대로 둬요`,{ok:[lf.id]}); return; }
      rec?.(`지웠더니 ${lf.k.length}개만 남아 모자라요`,{bad:[lf.id]}); const L=r.c[i-1], R=r.c[i+1];
      if(L&&L.k.length>MIN){ const v=L.k.pop(); lf.k.unshift(v); r.k[i-1]=lf.k[0]; T.borrow++; rec?.(`왼쪽 이웃이 넉넉해서 ${v}를 빌려 왔어요. 부모의 경계도 고쳐요`,{ok:[lf.id,L.id],hot:{[r.id]:[i-1]}}); return; }
      if(R&&R.k.length>MIN){ const v=R.k.shift(); lf.k.push(v); r.k[i]=R.k[0]; T.borrow++; rec?.(`오른쪽 이웃이 넉넉해서 ${v}를 빌려 왔어요. 부모의 경계도 고쳐요`,{ok:[lf.id,R.id],hot:{[r.id]:[i]}}); return; }
      if(L){ L.k.push(...lf.k); r.c.splice(i,1); r.k.splice(i-1,1); rec?.(`이웃도 빠듯해서 왼쪽 이웃과 합쳤어요. 부모 칸도 하나 줄어요`,{ok:[L.id]}); } else { lf.k.push(...R.k); r.c.splice(i+1,1); r.k.splice(i,1); rec?.(`이웃도 빠듯해서 오른쪽 이웃과 합쳤어요. 부모 칸도 하나 줄어요`,{ok:[lf.id]}); } T.merge++;
      if(r.c.length===1){ T.root=r.c[0]; rec?.(`뿌리에 가지가 하나만 남아 뿌리를 없앴어요. 한 층 낮아졌어요`,{ok:[T.root.id]}); } }
    const left=gone=>{ const T=D0(); gone.forEach(k=>bDel(T,k)); const out=[]; (function all(x){ if(!x.c.length) out.push(...x.k); x.c.forEach(all); })(T.root); return {T,keys:out}; };
    const F6=memo(js=>{ const g=js?js.split(",").map(Number):[], T=D0(); g.slice(0,-1).forEach(k=>bDel(T,k)); const F=[]; const snap=(note,mk)=>F.push({t:bclone(T.root),note,mk,b:T.borrow,m:T.merge}); if(!g.length) snap("지울 값을 골라 보세요",{}); else bDel(T,g.at(-1),snap); return F; });
    const T6=S=>F6(S.gone.join(",")), pickDel=S=>{ const k=left(S.gone).keys; return k[Math.min(S.dk,k.length-1)]; };
    // 7. 데이터베이스 색인: 100만 줄, 한 쪽에 100줄 → 10,000쪽. 색인 잎 한 쪽에 400개
    const ROWS=1e6, PAGES=1e4, HIT=[1,100,1000,10000,50000,300000], idx=k=>3+Math.ceil(k/400)-1+PAGES*(1-Math.pow(1-1/PAGES,k));
    return {id:"btree",title:"뚱뚱한 나무",sub:"디스크에서 한 번 읽기는 비싸요. 한 마디에 값을 수백 개 담아 층을 줄여요.",legend:SIM,key:"B-트리 B+트리 디스크 페이지 색인 index 범위 검색",
      init:()=>({step:0,dev:2,cap:1,sk:9,f2:0,bk:[...BK0],xi:0,bt:0,putB:0,fan:2,rg:1,f5:0,gone:[],dk:1,dt:0,delB:0,hit:2,useI:1}),
      enter:S=>{ S.f2=0; S.f5=0; S.putB=0; S.delB=0; S.bt=Math.max(0,T3(S).length-1); S.dt=Math.max(0,T6(S).length-1); }, changed:(S,k)=>{ if(k==="cap"||k==="sk") S.f2=0; if(k==="rg") S.f5=0; },
      acts:{f2Go:stepper("f2",T2), f5Go:stepper("f5",T5),
        put:S=>{ if(!S.putB){ if(S.bk.length>=18) return false; S.bk=[...S.bk,cand(S)[S.xi]]; S.bt=0; S.putB=1; return; } S.bt++; if(S.bt>=T3(S).length-1){ S.putB=0; S.xi=0; return false; } },
        fresh3:S=>{ S.putB=0; S.bk=[...BK0]; S.xi=0; S.bt=T3(S).length-1; },
        del:S=>{ if(!S.delB){ if(left(S.gone).keys.length<2) return false; S.gone=[...S.gone,pickDel(S)]; S.dt=0; S.delB=1; return; } S.dt++; if(S.dt>=T6(S).length-1){ S.delB=0; S.dk=Math.min(S.dk,left(S.gone).keys.length-1); return false; } },
        fresh6:S=>{ S.delB=0; S.gone=[]; S.dt=0; S.dk=1; }},
      goals:[["디스크 읽기가 비싼 까닭",0],["한 마디에 여러 칸",1],["넘치면 갈라지기",2],["10억 개의 높이",3],["잎끼리 이어 범위 찾기",4],["지우고 빌리고 합치기",5],["데이터베이스 색인",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["두 갈래 나무",`20번 · ${tm(20*DEV[S.dev][1])}`,0],["B-트리",`3번 · ${tm(3*DEV[S.dev][1])}`,1]];
        if(s===1){ const f=at(S,"f2",T2(S)); return [["한 마디 칸",CAPS[S.cap]+"개",0],["높이",bh(tree2(S.cap))+"층",0],["디스크 읽기",f.reads+"번",1],["칸 견주기",f.cmp+"번",1]]; }
        if(s===2){ const f=at(S,"bt",T3(S)); return [["넣은 수",S.bk.length+"개",0],["높이",bh(f.t)+"층",1],["갈라진 횟수",f.splits+"번",1]]; }
        if(s===3) return [["10억 개",lv(1e9,FAN[S.fan])+"층",1],["반만 차도",worst(1e9,FAN[S.fan])+"층",0]];
        if(s===4){ const f=at(S,"f5",T5(S)); return [["범위",RG[S.rg].join("~"),0],["읽은 마디",f.n+"개",1],["찾은 값",f.got+"개",1]]; }
        if(s===5){ const f=at(S,"dt",T6(S)); return [["남은 값",left(S.gone).keys.length+"개",0],["빌린 횟수",f.b+"번",1],["합친 횟수",f.m+"번",1]]; }
        const k=HIT[S.hit]; return [["다 훑기",num(PAGES)+"쪽",S.useI?0:1],["색인 타기",num(idx(k))+"쪽",S.useI?1:0]]; },
      steps:[
        {n:"비싼 읽기",k:"직접 해보기",h:"디스크는 한 번 읽기가 비싸요",legend:"읽는 시간은 흔히 쓰는 어림값이에요.",
         b:`<p>나무가 메모리에 다 안 들어가면 마디를 <b>디스크</b>에서 읽어요. 하드디스크는 한 번 읽는 데 10ms쯤, 메모리보다 <b>10만 배</b>쯤 느려요.</p>`,
         c:S=>ctl(picks("마디가 있는 곳","dev",DEV.map(d=>d[0]),S.dev))+`<p>값 100만 개를 두 갈래 나무에 담으면 20층, 마디마다 500칸이면 3층이에요. ${DEV[S.dev][0]}에서 ${tm(20*DEV[S.dev][1])} 대 <b>${tm(3*DEV[S.dev][1])}</b>예요.</p>`,
         r:`그래서 디스크용 나무는 마디 하나를 디스크가 한 번에 읽는 크기(몇 KB)에 맞춰 크게 만들어요.`,
         scene:S=>{ const d=DEV[S.dev], st=(n,x,y,id,m)=>seq(n,i=>part("pack",id+i,x,y,{w:54,d:46,h:10,z:i*11,m,delay:i*25})), a=st(20,-150,150,"pa","card"), b=st(3,150,-150,"pb","sun"), dv=part(d[2],"dev",-150,-150,d[2]==="db"?{w:100,d:100,h:84}:{w:90,d:90,m:S.dev?"steel":"sun",icon:S.dev?"save":"bolt"}); return {B:[dv,...a,...b],L:[above(a[19],`두 갈래 나무 20번 · ${tm(20*d[1])}`,{tone:"mute"}),above(b[2],`B-트리 3번 · ${tm(3*d[1])}`),under(dv,d[0])],V:[[0,0,240]]}; }},
        {n:"칸에 여러 개",k:"직접 해보기",h:"한 마디에 값을 여러 개 담아요",
         b:`<p>한 마디에 값을 여러 개 담고, 값 사이마다 가지를 달아요. 이게 <b>B-트리</b>예요. 마디를 한 번 읽으면 그 안의 견주기는 메모리에서 빨리 해요.</p>`,
         c:S=>{ const T=T2(S), f=at(S,"f2",T), k=K2.slice().sort((a,b)=>a-b)[S.sk]; return ctl(picks("한 마디의 칸","cap",CAPS.map(c=>c+"개"),S.cap)+range("찾을 값","sk",S.sk,0,19,1,k,"5","100")+playBtn("f2Go","찾기",800))+`<p>${f.note}. ${f.end?`읽기 ${f.reads}번, 견주기 ${f.cmp}번이에요.`:""}</p>`; },
         r:`칸이 많을수록 읽기는 줄고 마디 안 견주기는 늘어요. 견주기는 메모리 일이라 거의 공짜예요.`,
         scene:S=>{ const f=at(S,"f2",T2(S)); return bdraw(tree2(S.cap),CAPS[S.cap],{read:f.read,hot:f.hot},{cw:30,gap:24}); }},
        {n:"갈라지기",k:"직접 해보기",h:"넘치면 둘로 가르고 가운데를 올려요",legend:"마디마다 칸은 3개까지예요. 빨강은 넘친 마디, 초록은 갈라진 마디예요.",
         b:`<p>잎에 넣다가 칸이 <b>넘치면</b> 둘로 가르고 가운데 값을 부모로 올려요. 뿌리가 넘치면 새 뿌리가 생겨 <b>위로</b> 한 층 자라요.</p>`,
         c:S=>{ const T=T3(S), f=at(S,"bt",T); return ctl(picks("넣을 값","xi",cand(S),S.xi)+playBtn("put",S.bk.length>=18?"가득 찼어요":`${cand(S)[S.xi]} 넣기`,900)+range("걸음","bt",S.bt,0,T.length-1,1,`${Math.min(S.bt,T.length-1)+1} / ${T.length}`,"넣기 전","끝")+act("fresh3","처음으로",1))+`<p>${f.note}.${f.note.startsWith("다 됐")?" 모든 잎이 늘 같은 층에 있어요.":""}</p>`; },
         scene:S=>{ const f=at(S,"bt",T3(S)); return bdraw(f.t,3,f.mk); }},
        {n:"높이 계산",k:"직접 해보기",h:"10억 개도 몇 층이면 돼요",legend:"꽉 찬 나무로 계산한 층 수예요.",
         b:`<p>마디에 칸이 m개면 한 층 내려갈 때마다 가지가 <b>m+1배</b>로 늘어요. 그래서 높이는 아주 천천히 자라요.</p>`,
         c:S=>{ const m=FAN[S.fan], h=lv(1e9,m); return ctl(picks("한 마디의 칸","fan",FAN.map(f=>f+"칸"),S.fan))+`<p>10억 개도 <b>${h}층</b>이에요. ${m>=100?`위 두 층은 마디가 ${num(m+2)}개뿐이라 메모리에 두면, 디스크는 <b>${h-2}번</b>만 읽어요.`:"칸이 적으면 두 갈래 나무와 별 차이가 없어요."}</p>`; },
         r:`데이터베이스는 마디 하나를 8KB나 16KB로 잡는 일이 많아요. 값이 작으면 수백 개가 들어가요.`,
         scene:S=>{ const m=FAN[S.fan], v=NS.map(n=>lv(n,m)), B=v.map((h,i)=>part("bar","hv"+i,(i-1.5)*87,-(i-1.5)*87,{w:64,d:64,h:8+h*10,m:i===2?"sun":"acc",grow:1,delay:i*50})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${["천","100만","10억","1조"][i]} 개 → ${v[i]}층`,{tone:i===2?"sun":"mute"})),V:[[0,0,215]]}; }},
        {n:"범위 찾기",k:"직접 해보기",h:"잎끼리 이어 두면 옆으로 걸어가요",
         b:`<p><b>B+트리</b>는 값을 모두 잎에 두고 잎끼리 <b>이어</b> 둬요. 범위를 찾을 땐 시작점까지 한 번 내려간 뒤 옆으로만 가요.</p>`,
         c:S=>{ const f=at(S,"f5",T5(S)); return ctl(picks("찾을 범위","rg",RG.map(r=>r.join("~")),S.rg)+walk(S,"f5",T5,800))+`<p>${f.note}.${f.end?` 마디 ${f.n}개로 ${f.got}개를 찾았어요.`:""}</p>`; },
         r:`‘나이가 20부터 29까지’ 같은 질문에 강해요. 데이터베이스 색인이 흔히 이 모양이에요.`,
         scene:S=>{ const f=at(S,"f5",T5(S)); return bdraw(PLUS,3,{read:f.read.filter(id=>!f.walk?.includes(id)),walk:f.walk,got:f.g},{links:1,cw:30,gap:34}); }},
        {n:"지우고 합치기",k:"직접 해보기",h:"모자라면 빌리고, 안 되면 합쳐요",legend:"칸은 4개까지, 적어도 2개는 채워야 해요.",
         b:`<p>잎이 2개보다 적어지면 먼저 <b>이웃에게 빌려요</b>. 이웃도 빠듯하면 <b>합쳐요</b>. 그래서 마디가 늘 절반쯤은 차 있어요.</p>`,
         c:S=>{ const ks=left(S.gone).keys, f=at(S,"dt",T6(S)), k=pickDel(S); return ctl(range("지울 값","dk",Math.min(S.dk,ks.length-1),0,ks.length-1,1,k,"작은 값","큰 값")+playBtn("del",`${k} 지우기`,1000)+act("fresh6","처음으로",1)+range("걸음","dt",S.dt,0,T6(S).length-1,1,`${Math.min(S.dt,T6(S).length-1)+1} / ${T6(S).length}`,"처음","끝"))+`<p>${f.note}.</p>`; },
         scene:S=>{ const f=at(S,"dt",T6(S)); return {...bdraw(f.t,4,f.mk),V:[[-300,0,0],[300,260,0]]}; }},
        {n:"색인",k:"직접 해보기",h:"표를 다 훑을까, 색인을 탈까?",legend:"100만 줄, 한 쪽에 100줄, 색인 잎 한 쪽에 400개로 계산했어요.",
         b:`<p>SQL 앱에서 쓴 <b>색인</b>의 속이 바로 B+트리예요. 조건에 맞는 줄이 몇 개냐에 따라 표를 <b>다 훑는 게</b> 나을 때도 있어요.</p>`,
         c:S=>{ const k=HIT[S.hit], a=idx(k); return ctl(range("조건에 맞는 줄","hit",S.hit,0,5,1,num(k)+"줄","적게","많이")+picks("읽는 방법","useI",["표를 다 훑기","색인 타기"],S.useI))+`<p>${S.useI?`색인으로 <b>${num(a)}쪽</b>을 읽어요. ${a<PAGES?"다 훑는 1만 쪽보다 적어요.":"맞는 줄이 여기저기 흩어져 있어서 <b>다 훑기보다 많이</b> 읽어요."}`:`맞는 줄이 몇 개든 <b>1만 쪽</b>을 모두 읽어요.`}</p>`; },
         r:`실제 데이터베이스는 이어 읽기가 더 싸다는 것까지 따져서, 맞는 줄이 많으면 색인을 쓰지 않기도 해요.`,
         scene:S=>{ const k=HIT[S.hit], a=idx(k), f=x=>8+Math.sqrt(x)*1.9, d=part("db","tbl",250,-300,{w:110,d:110,h:96}), x=part("bar","sx",-90,90,{w:76,d:76,h:f(PAGES),m:S.useI?"steel":"acc",grow:1}), y=part("bar","ix",90,-90,{w:76,d:76,h:f(a),m:S.useI?"acc":"steel",grow:1}); return {B:[d,x,y],L:[above(x,`다 훑기 ${num(PAGES)}쪽`,{tone:S.useI?"mute":""}),above(y,`색인 ${num(a)}쪽`,{tone:S.useI?"":"mute"}),under(d,"100만 줄 표")],V:[[0,0,205]]}; }}
      ]};
  })();

  /* ═════════ 같은 무리일까 (유니온-파인드) ═════════
     par[i]는 i가 가리키는 사람. 자기를 가리키면 그 무리의 대표예요. */
  const UF=(()=>{
    const COL=["sun","green","violet","teal","card","bad","acc","navy"], M3=46;
    const root=(par,i)=>{ while(par[i]!==i) i=par[i]; return i; }, depth=(par,i)=>{ let d=0; while(par[i]!==i){ i=par[i]; d++; } return d; };
    const deep=par=>Math.max(...par.map((_,i)=>depth(par,i)))+1, groups=par=>par.filter((p,i)=>p===i).length;
    // 숲 그리기: 대표가 맨 위, 화살표는 내가 가리키는 사람 쪽
    const fdraw=(par,look=()=>({}),o={})=>{ const kids=par.map(()=>[]), roots=[]; par.forEach((p,i)=>p===i?roots.push(i):kids[p].push(i)); const B=[], W=[];
      for(const e of nlay(roots,i=>kids[i])){ const s=look(e.n)||{}; B.push(part("nodeO","u"+e.n,e.d*DD+e.u*M3+(o.ox||0),e.d*DD-e.u*M3+(o.oy||0),{w:46,d:46,h:14,text:e.n+1,fs:18,m:COL[root(par,e.n)%COL.length],ring:e.p===null?1:0,...s})); if(e.p!==null) W.push({from:"u"+e.n,to:"u"+e.p,z:7,tone:s.edge||"solid",arrow:1}); }
      return {B,W}; };
    // 합치기 기록. rule 0: 앞 대표를 뒤 대표 밑에, 1: 작은 무리를 큰 무리 밑에
    const film=(n,pairs,rule)=>{ const par=seq(n,i=>i), size=par.map(()=>1), T=[{par:[...par],note:"모두 혼자예요. 저마다 자기가 대표예요",on:[]}];
      for(const [a,b] of pairs){ const x=root(par,a-1), y=root(par,b-1); if(x===y){ T.push({par:[...par],note:`${a}와 ${b}는 이미 같은 무리예요`,on:[a-1,b-1]}); continue; }
        let [lo,hi]=rule&&size[x]>size[y]?[y,x]:[x,y]; par[lo]=hi; size[hi]+=size[lo]; T.push({par:[...par],note:`${a}와 ${b}가 친구예요. 대표 ${lo+1}를 대표 ${hi+1} 밑에 붙였어요`,on:[a-1,b-1],mv:lo}); }
      return T; };
    const P1=[[1,2],[3,4],[2,3],[5,6],[7,8],[6,8]], F1=memo(()=>film(8,P1,0)), T1=()=>F1();
    const CHAIN=seq(7,i=>[i+1,i+2]), CH=film(8,CHAIN,0).at(-1).par;
    const F2=memo(s=>{ const par=CH, T=[]; let i=s, d=0; const path=[i]; T.push({path:[...path],d,note:`${s+1}에서 출발해요`}); while(par[i]!==i){ i=par[i]; d++; path.push(i); T.push({path:[...path],d,note:par[i]===i?`${i+1}는 자기를 가리켜요. 대표예요`:`${i+1}로 올라가요`}); } return T; }), T2=S=>F2([0,2,4,6][S.who]);
    const F3=memo(r=>film(8,CHAIN,r)), T3=S=>F3(S.rule);
    const BIG=memo(r=>{ const T=film(1000,seq(999,i=>[i+1,i+2]),r); return deep(T.at(-1).par); });
    // 길 줄이기
    const F4=memo(c=>{ const par=[...CH], T=[], path=[0]; let i=0; T.push({par:[...par],path:[0],hop:0,note:"1의 대표를 찾아요"}); while(par[i]!==i){ i=par[i]; path.push(i); T.push({par:[...par],path:[...path],hop:path.length-1,note:`${i+1}로 올라가요`}); }
      if(c){ for(const j of path.slice(0,-2)){ par[j]=i; T.push({par:[...par],path:[...path],hop:path.length-1,mv:j,note:`${j+1}가 대표 ${i+1}를 바로 가리키게 고쳐요`}); } }
      T.push({par:[...par],path:[0,par[0]],hop:path.length-1,again:par[0]===i?1:path.length-1,note:c?"다시 찾으면 한 걸음이면 돼요":"다시 찾아도 또 7걸음이에요",end:1}); return T; }), T4=S=>F4(S.comp);
    // 1,000명, 연산 10,000번에서 따라간 걸음 수
    const RACE=memo(()=>{ const run=(bySize,comp)=>{ const r=rng(17), par=seq(1000,i=>i), size=par.map(()=>1); let hops=0;
        const find=i=>{ let x=i; while(par[x]!==x){ x=par[x]; hops++; } if(comp) while(par[i]!==x){ const nx=par[i]; par[i]=x; i=nx; } return x; };
        for(let k=0;k<10000;k++){ const a=k<999?k:Math.floor(r()*1000), b=k<999?k+1:0; if(k<999){ let x=find(a), y=find(b); if(x!==y){ if(bySize&&size[x]>size[y]) [x,y]=[y,x]; par[x]=y; size[y]+=size[x]; } } else find(a); } return hops; };
      return [run(0,0),run(0,1)]; });
    // 섬 세기
    const MAP0=["##..#...","#...##..","..#....#",".###..##","......#.","##.#..#."];
    const isle=memo(seed=>{ const r=rng(seed), m=seed?seq(6,()=>seq(8,()=>r()<.42?"#":".").join("")):MAP0, C=8, R=6, par=seq(C*R,i=>i), land=i=>m[Math.floor(i/C)][i%C]==="#", T=[{par:[...par],cur:-1,joins:0,seen:0,note:"왼쪽 위부터 한 칸씩 봐요"}]; let joins=0, seen=0;
      for(let i=0;i<C*R;i++){ if(!land(i)) continue; seen++; const nb=[]; if(i%C&&land(i-1)) nb.push(i-1); if(i>=C&&land(i-C)) nb.push(i-C); let j=0; for(const k of nb){ const x=root(par,i), y=root(par,k); if(x!==y){ par[x]=y; joins++; j++; } }
        T.push({par:[...par],cur:i,joins,seen,note:nb.length?(j?`옆이나 위의 땅과 이어서 ${j}번 합쳤어요`:"닿은 땅이 이미 같은 섬이에요"):"닿은 땅이 없어요. 새 섬일 수 있어요"}); }
      return {m,T,C,R,land}; });
    const T5=S=>isle(S.seed).T;
    // 미로: 6×5칸, 벽을 섞어 하나씩 봐요
    const MC=6, MR=5, CS=58, WALLS=[...seq(MR*(MC-1),i=>({v:1,a:Math.floor(i/(MC-1))*MC+i%(MC-1)})),...seq((MR-1)*MC,i=>({v:0,a:i}))].map(w=>({...w,b:w.v?w.a+1:w.a+MC}));
    const maze=memo(seed=>{ const r=rng(seed), ws=WALLS.map((w,i)=>({...w,i})); for(let i=ws.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [ws[i],ws[j]]=[ws[j],ws[i]]; } const par=seq(MC*MR,i=>i), gone=[], T=[{gone:[],cur:null,par:[...par],kept:0,note:"벽 49개를 아무렇게나 섞어 두었어요"}]; let kept=0;
      for(const w of ws){ const x=root(par,w.a), y=root(par,w.b); if(x!==y){ par[x]=y; gone.push(w.i); T.push({gone:[...gone],cur:w,par:[...par],kept,cut:1,note:"양쪽이 아직 다른 무리라 벽을 허물었어요"}); } else { kept++; T.push({gone:[...gone],cur:w,par:[...par],kept,note:"이미 이어진 칸이라 벽을 남겨요. 허물면 고리가 생겨요"}); } }
      return T; }), T6=S=>maze(S.ms);
    // 크루스칼: 마을 7곳
    const TOWN=[["A",-260,-40],["B",-120,-200],["C",-60,30],["D",110,-170],["E",160,60],["F",300,-80],["G",-170,190]], ix=t=>"ABCDEFG".indexOf(t);
    const ROAD=[["AB",4],["AC",3],["AG",6],["BC",5],["BD",7],["CD",6],["CE",8],["CG",4],["DE",3],["DF",5],["EF",6],["EG",9]].map(([t,w])=>({a:ix(t[0]),b:ix(t[1]),w,t}));
    const KR=memo(()=>{ const es=[...ROAD].sort((x,y)=>x.w-y.w||x.t.localeCompare(y.t)), par=seq(7,i=>i), take=[], skip=[], T=[{par:[...par],take:[],skip:[],cur:null,cost:0,note:"길을 값이 싼 순서로 세워 두었어요"}]; let cost=0;
      for(const e of es){ if(take.length===6) break; const x=root(par,e.a), y=root(par,e.b); if(x!==y){ par[x]=y; take.push(e.t); cost+=e.w; T.push({par:[...par],take:[...take],skip:[...skip],cur:e.t,cost,note:`${e.t[0]}–${e.t[1]} (${e.w}): 다른 무리끼리라 골라요`}); } else { skip.push(e.t); T.push({par:[...par],take:[...take],skip:[...skip],cur:e.t,cost,note:`${e.t[0]}–${e.t[1]} (${e.w}): 이미 이어져 있어서 건너뛰어요`}); } }
      T.push({...T.at(-1),cur:null,note:`길 ${take.length}개로 모두 이었어요. 합은 ${cost}이에요`,end:1}); return T; }), T7=()=>KR();
    return {id:"unionfind",title:"같은 무리일까",sub:"누가 누구와 이어졌는지, 대표 하나만 물어보면 바로 알 수 있어요.",legend:SIM,key:"유니온 파인드 union-find 서로소 집합 경로 압축 크루스칼 최소 신장 트리",
      init:()=>({step:0,f1:0,who:0,f2:0,rule:0,f3:0,comp:1,f4:0,seed:0,f5:0,ms:3,f6:0,f7:0}),
      enter:S=>{ for(const k of ["f1","f2","f3","f4","f5","f6","f7"]) S[k]=0; }, changed:(S,k)=>{ const m={who:"f2",rule:"f3",comp:"f4"}; if(m[k]) S[m[k]]=0; },
      acts:{f1Go:stepper("f1",T1),f2Go:stepper("f2",T2),f3Go:stepper("f3",T3),f4Go:stepper("f4",T4),f5Go:stepper("f5",T5),f6Go:stepper("f6",T6),f7Go:stepper("f7",T7),
        newMap:S=>{ S.seed=S.seed>=9?1:S.seed+1; S.f5=0; }, newMaze:S=>{ S.ms=S.ms>=12?1:S.ms+1; S.f6=0; }},
      goals:[["무리를 합치는 법",0],["대표를 찾아 견주기",1],["작은 무리를 큰 무리에",2],["찾으면서 길 줄이기",3],["섬 세기",4],["고리 없는 미로",5],["가장 싸게 모두 잇기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const f=at(S,"f1",T1()); return [["무리",groups(f.par)+"개",1],["친구 쌍",Math.min(S.f1,P1.length)+" / "+P1.length,0]]; }
        if(s===1){ const f=at(S,"f2",T2(S)); return [["출발",[1,3,5,7][S.who],0],["올라간 걸음",f.d+"번",1]]; }
        if(s===2){ const f=at(S,"f3",T3(S)); return [["가장 깊은 층",deep(f.par)+"층",1],["1,000명이면",num(BIG(S.rule))+"층",1]]; }
        if(s===3){ const f=at(S,"f4",T4(S)), r=RACE(); return [["찾은 걸음",f.hop+"번",1],["다시 찾으면",f.end?f.again+"번":"–",1],["1만 번 해 보면",num(r[S.comp])+"걸음",0]]; }
        if(s===4){ const f=at(S,"f5",T5(S)); return [["본 땅",f.seen+"칸",0],["합친 횟수",f.joins+"번",0],["섬",f.seen-f.joins+"개",1]]; }
        if(s===5){ const f=at(S,"f6",T6(S)); return [["허문 벽",f.gone.length+"개",1],["남긴 벽",f.kept+"개",0],["무리",groups(f.par)+"개",1]]; }
        const f=at(S,"f7",T7()); return [["고른 길",f.take.length+"개",1],["건너뛴 길",f.skip.length+"개",0],["길값의 합",f.cost,1]]; },
      steps:[
        {n:"합치기",k:"직접 해보기",h:"친구의 친구도 같은 무리예요",legend:"노란 테는 무리의 대표예요. 화살표는 내가 가리키는 사람이에요.",
         b:`<p>무리마다 <b>대표</b>를 하나 정해요. 두 사람이 친구가 되면 한쪽 대표가 다른 대표를 가리키게 해요. 이렇게 무리를 다루는 방법이 <b>유니온-파인드</b>예요.</p>`,
         c:S=>{ const f=at(S,"f1",T1()); return ctl(walk(S,"f1",T1,900))+`<p>${f.note}.${S.f1>=T1().length-1?" 무리가 2개 남았어요.":""}</p>`; },
         scene:S=>{ const f=at(S,"f1",T1()); return {...fdraw(f.par,i=>f.on.includes(i)?{m:"sun",edge:"sun"}:{}),V:[[-150,150,0],[150,-150,0],[140,140,0]]}; }},
        {n:"대표 찾기",k:"직접 해보기",h:"화살표를 따라 맨 위까지",
         b:`<p>같은 무리인지 알려면 두 사람의 <b>대표</b>를 찾아 견줘요. 화살표를 따라 자기를 가리키는 사람까지 올라가요.</p>`,
         c:S=>{ const f=at(S,"f2",T2(S)); return ctl(picks("누구의 대표를 찾을까요?","who",["1","3","5","7"],S.who)+walk(S,"f2",T2,700))+`<p>${f.note}. ${f.d}걸음 올라갔어요.</p>`; },
         r:`앞 사람을 늘 뒤 사람 밑에 붙였더니 한 줄이 됐어요. 사람이 많으면 아주 느려져요.`,
         scene:S=>{ const f=at(S,"f2",T2(S)); return fdraw(CH,i=>f.path.includes(i)?{m:i===f.path.at(-1)?"sun":"acc",edge:"sun"}:{m:"white"}); }},
        {n:"작은 쪽 붙이기",k:"직접 해보기",h:"작은 무리를 큰 무리 밑에 붙여요",
         b:`<p>합칠 때 <b>작은 무리</b>의 대표를 큰 무리의 대표 밑에 붙여요. 그러면 줄이 길게 늘어지지 않아요.</p>`,
         c:S=>{ const f=at(S,"f3",T3(S)); return ctl(picks("붙이는 규칙","rule",["앞을 뒤 밑에","작은 쪽을 밑에"],S.rule)+walk(S,"f3",T3,700))+`<p>${f.note}.</p>`; },
         r:`한 층 깊어질 때마다 무리가 두 배 넘게 커져요. 그래서 1,000명도 10층을 넘지 않아요.`,
         scene:S=>{ const f=at(S,"f3",T3(S)); return {...fdraw(f.par,i=>i===f.mv?{m:"sun"}:{}),V:[[-180,180,0],[180,-180,0],[420,420,0]]}; }},
        {n:"길 줄이기",k:"직접 해보기",h:"찾으면서 지름길을 내요",
         b:`<p>대표를 찾은 김에, 지나온 사람이 <b>대표를 바로 가리키게</b> 고쳐요. 이걸 <b>경로 압축</b>이라고 해요.</p>`,
         c:S=>{ const f=at(S,"f4",T4(S)), r=RACE(); return ctl(picks("찾는 방법","comp",["그냥 찾기","길 줄이며 찾기"],S.comp)+walk(S,"f4",T4,650))+`<p>${f.note}. 1,000명으로 1만 번 해 보면 ${num(r[0])}걸음이 <b>${num(r[1])}걸음</b>으로 줄어요.</p>`; },
         r:`작은 쪽 붙이기와 함께 쓰면, 사람이 아무리 많아도 몇 걸음이면 돼요.`,
         scene:S=>{ const f=at(S,"f4",T4(S)); return {...fdraw(f.par,i=>i===f.mv?{m:"sun",edge:"sun"}:f.path.includes(i)?{m:"acc",edge:"sun"}:{m:"white"}),V:[[-60,60,0],[520,520,0],[200,-200,0]]}; }},
        {n:"섬 세기",k:"직접 해보기",h:"이어진 땅을 한 무리로 묶어요",legend:"색이 같은 땅은 같은 섬이에요.",
         b:`<p>지도를 한 칸씩 보며, 땅이 왼쪽이나 위의 땅과 닿으면 <b>합쳐요</b>. 다 보고 나면 <b>땅 칸 수 − 합친 횟수</b>가 섬의 수예요.</p>`,
         c:S=>{ const f=at(S,"f5",T5(S)); return ctl(walk(S,"f5",T5,300)+act("newMap","다른 지도",1))+`<p>${f.note}.${S.f5>=T5(S).length-1?` 섬은 <b>${f.seen-f.joins}개</b>예요.`:""}</p>`; },
         r:`사진에서 이어진 같은 색 덩어리를 찾을 때도 이렇게 해요.`,
         scene:S=>{ const I=isle(S.seed), f=at(S,"f5",T5(S)), B=[]; for(let i=0;i<I.C*I.R;i++){ const L=I.land(i), on=i<=f.cur; B.push(part("bar","is"+i,(i%I.C-3.5)*46,(Math.floor(i/I.C)-2.5)*46,{w:42,d:42,h:L?(i===f.cur?30:16):4,m:L?(on?COL[root(f.par,i)%COL.length]:"white"):"steel"})); } return {B,L:f.cur>=0?[above(B[f.cur],"지금",{tone:"sun"})]:[],V:[[0,0,60]]}; }},
        {n:"미로",k:"직접 해보기",h:"다른 무리 사이의 벽만 허물어요",
         b:`<p>벽을 아무렇게나 하나씩 골라, 양쪽 칸이 <b>다른 무리</b>일 때만 허물어요. 그러면 모든 칸이 이어지고 빙 도는 길이 없어요.</p>`,
         c:S=>{ const T=T6(S), f=at(S,"f6",T); return ctl(walk(S,"f6",T6,260)+act("newMaze","다른 미로",1))+`<p>${f.note}.${S.f6>=T.length-1?` 30칸을 잇는 데 벽 <b>${f.gone.length}개</b>를 허물었어요.`:""}</p>`; },
         r:`칸이 n개면 허무는 벽은 언제나 n−1개예요.`,
         scene:S=>{ const f=at(S,"f6",T6(S)), B=[], X=c=>(c-MC/2)*CS, Y=r=>(r-MR/2)*CS, cur=f.cur, g=cur?[root(f.par,cur.a)]:[];
           for(let i=0;i<MC*MR;i++){ const c=i%MC, r=Math.floor(i/MC); B.push(part("bar","mc"+i,X(c)+CS/2,Y(r)+CS/2,{w:CS-4,d:CS-4,h:4,m:cur&&(i===cur.a||i===cur.b)?"sun":g.includes(root(f.par,i))?"green":"white"})); }
           WALLS.forEach((w,i)=>{ if(f.gone.includes(i)) return; const c=w.a%MC, r=Math.floor(w.a/MC), on=cur&&cur.i===i; B.push(w.v?part("bar","mw"+i,X(c+1),Y(r)+CS/2,{w:8,d:CS,h:30,m:on?"bad":"navy"}):part("bar","mw"+i,X(c)+CS/2,Y(r+1),{w:CS,d:8,h:30,m:on?"bad":"navy"})); });
           [[X(0),0,8,MR*CS+8],[X(MC),0,8,MR*CS+8],[0,Y(0),MC*CS+8,8],[0,Y(MR),MC*CS+8,8]].forEach(([x,y,w,d],i)=>B.push(part("bar","mb"+i,x,y,{w,d,h:30,m:"navy"})));
           return {B,L:[],V:[[0,0,40]]}; }},
        {n:"크루스칼",k:"직접 해보기",h:"가장 싸게 모든 마을을 이어요",legend:"길 위의 숫자는 길을 놓는 값이에요.",
         b:`<p>마을을 모두 이으면서 길값의 합을 가장 작게 하고 싶어요. <b>싼 길부터</b> 보며, 이미 같은 무리끼리 잇는 길은 건너뛰어요. 이게 <b>크루스칼 알고리즘</b>이에요.</p>`,
         c:S=>{ const f=at(S,"f7",T7()); return ctl(walk(S,"f7",T7,900))+`<p>${f.note}.</p>`; },
         r:`전깃줄이나 통신망을 가장 싸게 까는 문제가 이 모양이에요. 4장의 길찾기는 두 곳 사이를, 이건 모두를 잇는 그물을 찾아요.`,
         scene:S=>{ const f=at(S,"f7",T7()), B=TOWN.map(([t,x,y],i)=>part("nodeO","k"+t,x,y,{w:52,d:52,h:16,text:t,fs:20,m:f.take.length||f.cur?COL[root(f.par,i)%COL.length]:"white"})), W=ROAD.map(e=>{ const [,x1,y1]=TOWN[e.a], [,x2,y2]=TOWN[e.b]; return {p:[[x1,y1,3],[x2,y2,3]],tone:e.t===f.cur?(f.take.includes(e.t)?"sun":"bad"):f.take.includes(e.t)?"thick":f.skip.includes(e.t)?"mute":"road"}; }), L=ROAD.map(e=>{ const [,x1,y1]=TOWN[e.a], [,x2,y2]=TOWN[e.b]; return {id:"w"+e.t,x:(x1+x2)/2,y:(y1+y2)/2,z:4,dy:0,text:String(e.w),tone:f.take.includes(e.t)?"sun":e.t===f.cur?"bad":"mute"}; }); return {B,W,L}; }}
      ]};
  })();

  return [BAL,TR,BT,UF];
})();
