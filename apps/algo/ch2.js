"use strict";
/* ═════════ 2장 줄 세우기 ═════════
   기존 sort에 두 단계를 잇고, MERGE·QUICK·HEAPS·COUNT를 새로 만들어요.
   걸음이 있는 단계는 실제로 정렬을 돌리며 장면을 하나씩 기록해 두고(T), 슬라이더 t로 그 장면을 골라 그려요.
   입력은 모두 calc.js의 rng(씨앗)로 만들어서 열 때마다 같아요. */
const [MERGE,QUICK,HEAPS,COUNT]=(()=>{
  /* ───────── 함께 쓰는 도우미 ───────── */
  const jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a; // 숫자 뒤 조사: 받침 있으면 a
  const shuf=(a,seed)=>{ const r=rng(seed), b=[...a]; for(let i=b.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };
  const rand=(n,seed,lo,hi)=>{ const r=rng(seed); return seq(n,()=>lo+Math.floor(r()*(hi-lo+1))); };
  const asc=a=>[...a].sort((x,y)=>x-y), X=(p,n,sp)=>(p-(n-1)/2)*sp, lg=Math.log2;
  const tt=(S,T)=>Math.max(0,Math.min(S.t,T.length-1)), at=(S,T)=>T[tt(S,T)], ended=(S,T)=>tt(S,T)===T.length-1;
  const walk=(S,T,ms=500)=>range("걸음","t",tt(S,T),0,T.length-1,1,`${tt(S,T)} / ${T.length-1}`,"처음","끝")+playBtn("run","재생",ms);
  const runner=F=>S=>{ const T=F(S); if(S.t>=T.length-1){ S.t=0; return; } S.t++; if(S.t>=T.length-1) return false; };
  const changed=(S,k)=>{ if(k!=="t") S.t=0; };
  // 숫자 카드(막대): 높이는 값만큼
  const card=(id,x,y,v,o={})=>{ const q={w:o.w??40,d:o.d??30,h:o.H??150,bar:Math.min(1,Math.max(.13,v/(o.max??30))),text:o.text??v,m:o.m??"white"}; for(const k of ["up","st","sub","hit","fs","z","delay"]) if(o[k]!==undefined) q[k]=o[k]; return part("cardO",id,x,y,q); };
  const lab=(b,text,o={})=>({id:"p_"+b.id,x:b.x+b.w/2,y:b.y+b.d/2,z:(b.z||0)+Math.max(20,b.h*(b.bar??1))+(b.up?b.up*36:0),dy:-26,text,...o});
  const logH=(v,base=1,k=42)=>Math.max(4,(Math.log10(Math.max(1,v))-base)*k);

  /* ───────── 횟수만 세는 정렬들 ───────── */
  const mergeCount=a=>{ let c=0, m=0; const lv=[]; const go=(x,d)=>{ if(x.length<2) return x; const h=x.length>>1, l=go(x.slice(0,h),d+1), r=go(x.slice(h),d+1), o=[]; let i=0, j=0; while(i<l.length&&j<r.length){ c++; lv[d]=(lv[d]||0)+1; o.push(r[j]<l[i]?r[j++]:l[i++]); } while(i<l.length) o.push(l[i++]); while(j<r.length) o.push(r[j++]); m+=o.length; return o; }; const out=go(a,0); return {out,c,m,lv}; };
  const invCount=a=>{ let inv=0; const go=x=>{ if(x.length<2) return x; const h=x.length>>1, l=go(x.slice(0,h)), r=go(x.slice(h)), o=[]; let i=0, j=0; while(i<l.length&&j<r.length){ if(r[j]<l[i]){ inv+=l.length-i; o.push(r[j++]); } else o.push(l[i++]); } return o.concat(l.slice(i),r.slice(j)); }; go(a); return inv; };
  // 삽입 정렬의 비교+옮기기. 길면 뒤바뀐 짝으로 바로 계산해요(비교 = 짝 + n-1 - 맨 앞까지 간 수, 옮기기 = 짝)
  const insWork=a=>{ if(a.length<=3000){ const b=[...a]; let c=0, m=0; for(let j=1;j<b.length;j++){ const v=b[j]; let i=j; while(i>0){ c++; if(b[i-1]>v){ b[i]=b[i-1]; m++; i--; } else break; } b[i]=v; } return c+m; }
    const inv=invCount(a); let mins=0, lo=a[0]; for(let k=1;k<a.length;k++) if(a[k]<lo){ lo=a[k]; mins++; } return 2*inv+a.length-1-mins; };
  // 퀵 정렬(맨 앞 기준, 양쪽에서 다가오기). rule 0 맨 앞, 1 셋 중 가운데, 2 아무거나. cut 이하 조각은 삽입 정렬
  const quickCount=(a0,rule=0,seed=1,cut=1)=>{ const a=[...a0], r=rng(seed); let c=0, m=0, calls=0, deep=0; const sw=(i,j)=>{ if(i===j) return; const t=a[i]; a[i]=a[j]; a[j]=t; m++; };
    const st=[[0,a.length-1,1]];
    while(st.length){ const [lo,hi,d]=st.pop(); if(hi-lo+1<=Math.max(1,cut)){ for(let k=lo+1;k<=hi;k++){ const v=a[k]; let i=k; while(i>lo){ c++; if(a[i-1]>v){ a[i]=a[i-1]; m++; i--; } else break; } a[i]=v; } continue; }
      calls++; deep=Math.max(deep,d);
      if(rule===1){ const mid=lo+hi>>1, t=[lo,mid,hi]; c+=3; t.sort((x,y)=>a[x]-a[y]); sw(lo,t[1]); } else if(rule===2) sw(lo,lo+Math.floor(r()*(hi-lo+1)));
      const p=a[lo]; let i=lo+1, j=hi;
      for(;;){ while(i<=hi){ c++; if(a[i]<p) i++; else break; } for(;;){ c++; if(p<a[j]) j--; else break; } if(i>=j) break; sw(i,j); i++; j--; }
      sw(lo,j); st.push([lo,j-1,d+1],[j+1,hi,d+1]); }
    return {c,m,calls,deep,out:a}; };
  const sink=(a,i,n,k)=>{ for(;;){ const l=2*i+1, r=l+1; if(l>=n) return; let c=l; if(r<n){ k.c++; if(a[r]>a[l]) c=r; } k.c++; if(a[i]>=a[c]) return; const t=a[i]; a[i]=a[c]; a[c]=t; k.s++; i=c; } };
  const heapCount=a0=>{ const a=[...a0], n=a.length, k={c:0,s:0}; for(let i=(n>>1)-1;i>=0;i--) sink(a,i,n,k); for(let e=n-1;e>0;e--){ const t=a[0]; a[0]=a[e]; a[e]=t; k.s++; sink(a,0,e,k); } return {c:k.c,s:k.s,out:a}; };

  /* ═════════ 기존 레슨 ‘줄 세우는 법’에 두 단계 ═════════ */
  { const L=KEEP["sort"], N=8, vals=S=>seq(N,i=>S["v"+i]);
    const block=(S,i,s,o)=>({id:"b"+i,x:-236+s*60,y:-27,z:0,w:50,d:54,h:28+S["v"+i]*9,face:String(S["v"+i]),fs:24,...o});
    // 선택 정렬 기록: {o 자리마다 블록 번호, cmp 비교 중, min 지금 가장 작은 것, done, n 비교, mv 바꾸기, note}
    const select=memo((...v)=>{ const o=seq(v.length,i=>i), T=[], done=[]; let n=0, mv=0; const snap=(cmp,min,note)=>T.push({o:[...o],cmp,min,done:[...done],n,mv,note});
      snap([],-1,"");
      for(let s=0;s<v.length-1;s++){ let m=s; snap([],o[m],`${s+1}번째 자리: 우선 ${v[o[m]]}${jo(v[o[m]],"이","가")} 가장 작다고 봐요`);
        for(let j=s+1;j<v.length;j++){ n++; const sm=v[o[j]]<v[o[m]]; snap([o[j]],o[m],`${v[o[j]]}${jo(v[o[j]],"과","와")} ${v[o[m]]} 비교${sm?`: ${v[o[j]]}${jo(v[o[j]],"이","가")} 더 작아요`:""}`); if(sm) m=j; }
        if(m!==s){ [o[s],o[m]]=[o[m],o[s]]; mv++; } done.push(o[s]); snap([],-1,m!==s?`가장 작은 ${v[o[s]]}${jo(v[o[s]],"을","를")} ${s+1}번째 자리와 바꿔요`:`${v[o[s]]}${jo(v[o[s]],"은","는")} 이미 제자리예요`); }
      done.push(o[v.length-1]); snap([],-1,"done"); return T; });
    const selT=S=>select(...vals(S));
    const KS=["버블","삽입","선택","병합"], HV=[1,2,5,10,20,50];
    const moves=(k,a0)=>{ const a=[...a0], n=a.length; let c=0, m=0;
      if(k===0) for(let e=n-1;e>0;e--){ let s=false; for(let i=0;i<e;i++){ c++; if(a[i+1]<a[i]){ [a[i],a[i+1]]=[a[i+1],a[i]]; m++; s=true; } } if(!s) break; }
      if(k===1) for(let j=1;j<n;j++){ const v=a[j]; let i=j; while(i>0){ c++; if(a[i-1]>v){ a[i]=a[i-1]; m++; i--; } else break; } a[i]=v; }
      if(k===2) for(let s=0;s<n-1;s++){ let mi=s; for(let j=s+1;j<n;j++){ c++; if(a[j]<a[mi]) mi=j; } if(mi!==s){ [a[s],a[mi]]=[a[mi],a[s]]; m++; } }
      if(k===3){ const r=mergeCount(a); c=r.c; m=r.m; }
      return {c,m}; };
    const work=memo(()=>{ const sum=KS.map(()=>({c:0,m:0})); for(let s=0;s<20;s++){ const a=shuf(seq(50,i=>i+1),300+s); KS.forEach((_,k)=>{ const r=moves(k,a); sum[k].c+=r.c/20; sum[k].m+=r.m/20; }); } return sum; });
    const cost=(S,k)=>work()[k].c+HV[S.hv]*work()[k].m, best=S=>{ const v=KS.map((_,k)=>cost(S,k)); return v.indexOf(Math.min(...v)); };
    const ch0=L.changed; L.changed=(S,k)=>{ ch0?.(S,k); if(S.step===6&&k!=="t") S.t=0; };
    more(L,{init:{sd:0,hv:0},acts:{run:runner(selT),mix:S=>{ S.sd++; shuf(vals(S),500+S.sd).forEach((x,i)=>S["v"+i]=x); S.t=0; }},
      goals:[["가장 작은 것을 고르는 선택 정렬",0],["옮기기가 비쌀 때",1]],
      steps:[
        {n:"선택",k:"직접 해보기",h:"가장 작은 것을 골라 앞에 둬요",legend:"비교와 바꾸기 횟수는 실제로 센 값이에요.",
         b:`<p>남은 블록을 끝까지 훑어 <b>가장 작은 것</b>을 찾고, 앞자리와 한 번 바꿔요. 이걸 <b>선택 정렬</b>이라고 해요.</p>`,
         c:S=>{ const T=selT(S), s=at(S,T); return ctl(walk(S,T,260)+act("mix","다시 섞기",1))+`<p>${ended(S,T)?`비교 ${s.n}번, 바꾸기 <b>${s.mv}번</b>이에요. 비교는 어떻게 섞여 있든 늘 28번이지만, 바꾸기는 7번을 넘지 않아요.`:s.note||"어두운 블록이 지금까지 찾은 가장 작은 것이에요."}</p>`; },
         hud:S=>{ const s=at(S,selT(S)); return [["비교",s.n+"번",1],["바꾸기",s.mv+"번",0],["자리 확정",s.done.length+" / 8",0]]; },
         scene:S=>{ const s=at(S,selT(S)), B=s.o.map((i,p)=>block(S,i,p,{tone:i===s.min?"dark":s.cmp.includes(i)?"sun":s.done.includes(i)?"acc":""})), m=s.o.indexOf(s.min); return {B,L:m<0?[]:[above(B[m],"가장 작은 후보",{tone:"sun"})],V:[[-236,-27,0],[234,27,110]]}; }},
        {n:"무거운 짐",k:"직접 해보기",h:"옮기기가 비싸면 승자가 바뀌어요",legend:"블록 50개를 20번 섞어 실제로 센 평균이에요.",
         b:`<p>블록이 아니라 무거운 상자라면 <b>옮기는 값</b>이 비교보다 훨씬 비싸요. 비교와 옮기기를 더해 일의 양을 견줘요.</p>`,
         c:S=>{ const w=work(), b=best(S); return ctl(range("옮기기 한 번의 값","hv",S.hv,0,5,1,`비교 ${HV[S.hv]}번만큼`,"비교와 같음","50배"))+`<p>가장 적게 일한 건 <b>${KS[b]} 정렬</b>이에요. ${b===2?`선택 정렬은 비교가 ${num(w[2].c)}번으로 많지만, 옮기기가 평균 ${num1(w[2].m)}번뿐이에요.`:`병합 정렬은 비교가 ${num(w[3].c)}번으로 적어요. 대신 층마다 모두 옮겨서 ${num(w[3].m)}번 옮겨요.`}</p>`; },
         r:`실제로는 무거운 짐 대신 짐을 가리키는 번호표만 줄 세우기도 해요. 그러면 옮기는 값이 다시 싸져요.`,
         hud:S=>[["옮기기 한 번",`비교 ${HV[S.hv]}번`,0],["가장 적은 일",KS[best(S)]+" 정렬",1]],
         scene:S=>{ const v=KS.map((_,k)=>cost(S,k)), mx=Math.max(...v), b=best(S), B=v.map((x,i)=>({id:"wc"+i,x:-280+i*160,y:-40,z:0,w:84,d:80,h:8+x/mx*190,tone:i===b?"acc":"",grow:1,delay:i*60})); return {B,L:B.map((bb,i)=>under(bb,`${KS[i]} ${num(v[i])}`,{tone:i===b?"sun":"mute"}))}; }}
      ]});
  }

  /* ═════════ 나눠서 합치기 ═════════ */
  const MERGE=(()=>{
    const A=shuf(seq(8,i=>3+i*3),7), MX=26;
    // 1단계: 층 lv(0~6). 0~3은 나누기, 4~6은 합치기
    const level=lv=>{ const s=lv<=3?8>>lv:1<<(lv-3), o=[]; for(let g=0;g<8;g+=s){ const piece=A.slice(g,g+s); o.push(...(lv>3?asc(piece):piece)); } return {s,o,G:8/s}; };
    // 두 줄 합치기 기록: at[값]=[줄,자리] 줄 0 위쪽(왼쪽 0~3, 오른쪽 4~7), 줄 1 아래쪽
    const SA=asc(A), ROWS=[[asc(A.slice(0,4)),asc(A.slice(4))],[SA.slice(0,4),SA.slice(4)]];
    const merge2=memo(k=>{ const [l,r]=ROWS[k], pos={}, T=[]; let i=0, j=0, n=0, mv=0, inv=0; l.forEach((v,p)=>pos[v]=[0,p]); r.forEach((v,p)=>pos[v]=[0,p+4]);
      const snap=(cmp,note,inote,add=0,took=-1)=>T.push({pos:JSON.parse(JSON.stringify(pos)),cmp,n,mv,inv,note,inote,add,took});
      snap([],"","");
      while(i<4||j<4){ let v, add=0, note, inote;
        if(i<4&&j<4){ n++; snap([l[i],r[j]],`왼쪽 맨 앞 ${l[i]}${jo(l[i],"과","와")} 오른쪽 맨 앞 ${r[j]}${jo(r[j],"을","를")} 비교해요`,`${l[i]}${jo(l[i],"과","와")} ${r[j]} 비교`);
          if(r[j]<l[i]){ v=r[j++]; add=4-i; inv+=add; note=`${v}${jo(v,"이","가")} 더 작아서 내려가요`; inote=`오른쪽 ${v}${jo(v,"이","가")} 먼저 내려가요. 왼쪽에 남은 ${add}개는 모두 ${v}보다 커서 <b>${add}쌍</b>을 한꺼번에 세요`; }
          else { v=l[i++]; note=`${v}${jo(v,"이","가")} 더 작아서 내려가요`; inote=`왼쪽 ${v}${jo(v,"이","가")} 내려가요. 뒤바뀐 짝은 없어요`; } }
        else { const left=i<4; v=left?l[i++]:r[j++]; note=`${left?"오른쪽":"왼쪽"} 줄이 비었어요. ${v}${jo(v,"은","는")} 비교 없이 내려가요`; inote=left?`${v}${jo(v,"은","는")} 오른쪽보다 늦게 나와서 짝이 생기지 않아요`:`${v}${jo(v,"은","는")} 왼쪽에 남은 게 없어서 짝이 생기지 않아요`; }
        pos[v]=[1,mv]; mv++; snap([],note,inote,add,v); }
      snap([],"done","done"); return T; });
    const rowX=([row,p])=>row?-140+p*48:-205+p*48+(p>=4?40:0), rowY=([row])=>row?95:-95;
    const twoRows=(S,s,extra=()=>({}))=>{ const B=SA.map(v=>card("c"+v,rowX(s.pos[v]),rowY(s.pos[v]),v,{max:MX,m:s.cmp.includes(v)?"sun":s.pos[v][0]?"green":"white",up:s.cmp.includes(v)?.5:0,...extra(v)})), pl=part("pad","pl",-133,-95,{w:190,d:52,h:4}), pr=part("pad","pr",99,-95,{w:190,d:52,h:4}), po=part("pad","po",28,95,{w:380,d:52,h:4});
      return {B:[pl,pr,po,...B],L:[under(pl,"왼쪽 줄"),under(pr,"오른쪽 줄"),under(po,"합친 줄",{tone:"ok"})],V:[[-205,-95,190],[200,95,0]]}; };
    const NS=[8,16,32,64,128,256,512,1024], lvRun=memo(n=>mergeCount(rand(n,40+n,1,9999)));
    const MEMN=[1e6,1e8,1e9], MEMT=["100만 개","1억 개","10억 개"];
    const NM=["가","나","다","라","마","바","사","아"], SC=[80,90,70,80,70,90,80,70], SCM={70:"green",80:"sun",90:"acc"};
    const stable=memo(k=>{ const idx=seq(8,i=>i);
      if(k===2){ for(let s=0;s<7;s++){ let m=s; for(let j=s+1;j<8;j++) if(SC[idx[j]]<SC[idx[m]]) m=j; [idx[s],idx[m]]=[idx[m],idx[s]]; } return idx; }
      const go=x=>{ if(x.length<2) return x; const h=x.length>>1, l=go(x.slice(0,h)), r=go(x.slice(h)), o=[]; let i=0, j=0; while(i<l.length&&j<r.length){ const right=k?SC[r[j]]<=SC[l[i]]:SC[r[j]]<SC[l[i]]; o.push(right?r[j++]:l[i++]); } return o.concat(l.slice(i),r.slice(j)); };
      return go(idx); });
    const flips=o=>{ let c=0; for(let i=0;i<8;i++) for(let j=i+1;j<8;j++) if(SC[o[i]]===SC[o[j]]&&o[i]>o[j]) c++; return c; };
    const MEM=[1,4,16], DATA=100, ext=S=>{ const runs=Math.ceil(DATA/MEM[S.em]), extra=S.ew?1:Math.ceil(lg(runs)), pass=1+extra; return {runs,more:extra,pass,min:Math.round(pass*DATA*2/.5/60)}; };
    const inv8=invCount(A), invL=invCount(A.slice(0,4)), invR=invCount(A.slice(4)), big1=memo(()=>mergeCount(rand(1e4,99,1,1e6)).c);
    return {id:"merge",title:"나눠서 합치기",sub:"반으로 나누고, 정렬된 두 줄을 합쳐요. 병합 정렬은 늘 n log n이에요.",legend:"실제로 정렬을 돌려 센 값이에요.",key:"병합 정렬 merge sort 분할 정복 안정 정렬 외부 정렬 역순 쌍",
      init:()=>({step:0,t:0,lv:0,mk:0,nk:3,mn:1,qm:0,sm:0,em:1,ew:0}),
      enter:S=>{ S.t=0; }, changed,
      acts:{run:runner(S=>merge2(S.step===6?0:S.mk))},
      goals:[["반씩 나누고 다시 합치기",0],["정렬된 두 줄을 하나로",1],["n log n이 나오는 까닭",2],["빈자리가 더 드는 값",3],["같은 값의 순서 지키기",4],["메모리보다 큰 파일",5],["합치며 뒤바뀐 짝 세기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const {s:z,G}=level(S.lv); return [["묶음",G+"개",0],["묶음 하나",z+"개",1],["지금",S.lv<3?"나누는 중":S.lv===3?"다 나눴어요":S.lv<6?"합치는 중":"다 합쳤어요",0]]; }
        if(s===1){ const x=at(S,merge2(S.mk)); return [["비교",x.n+"번",1],["내려간 블록",x.mv+" / 8",0]]; }
        if(s===2){ const n=NS[S.nk], r=lvRun(n); return [["층",lg(n)+"개",0],["실제 비교",num(r.c)+"번",1],["n × 층",num(n*lg(n))+"번",0]]; }
        if(s===3){ const n=MEMN[S.mn]; return [["원래 데이터",bytes(n*8),0],["더 필요한 칸",S.qm?Math.ceil(lg(n))+"칸쯤":bytes(n*8),1]]; }
        if(s===4){ const f=flips(stable(S.sm)); return [["뒤집힌 짝",f+"쌍",1],["안정 정렬",f?"아니에요":"맞아요",0]]; }
        if(s===5){ const e=ext(S); return [["덩어리",e.runs+"개",0],["파일 훑기",e.pass+"번",1],["걸리는 시간",`약 ${e.min}분`,1]]; }
        const x=at(S,merge2(0)); return [["건너 짝",x.inv+"쌍",1],["반쪽 안에서",invL+invR+"쌍",0],["모두",invL+invR+x.inv+"쌍",0]]; },
      steps:[
        {n:"반씩",k:"직접 해보기",h:"반으로, 또 반으로 나눠요",
         b:`<p>8개를 한꺼번에 세우기는 어려워요. 반으로 나누고, 또 반으로 나눠요. 그런 다음 <b>정렬된 묶음끼리 합쳐</b> 올라와요. 이게 <b>병합 정렬</b>이에요.</p>`,
         c:S=>{ const {s,G}=level(S.lv); return ctl(range("층","lv",S.lv,0,6,1,S.lv<=3?`나누기 ${S.lv}번`:`합치기 ${S.lv-3}번`,"처음","다 합침"))+`<p>${S.lv===0?"오른쪽으로 옮기며 나눠 보세요.":S.lv<3?`${G}묶음이 됐어요. 한 번 더 나눠요.`:S.lv===3?"한 개짜리 묶음은 <b>이미 정렬돼 있어요</b>. 8개는 세 번 나누면 끝나요.":S.lv<6?`정렬된 ${s}개짜리 묶음이 ${G}개예요. 합칠 때마다 두 배로 커져요.`:"다 합쳤어요. 나누기 3번, 합치기 3번이에요. 1,024개라도 10번씩이에요."}</p>`; },
         scene:S=>{ const {s,o,G}=level(S.lv), GAP=26, gx=g=>(g-(G-1)/2)*GAP, P=seq(G,g=>{ const a=X(g*s,8,54)+gx(g), b=X(g*s+s-1,8,54)+gx(g); return part("pad","g"+g,(a+b)/2,0,{w:b-a+48,d:52,h:4}); }), B=o.map((v,p)=>card("c"+v,X(p,8,54)+gx(Math.floor(p/s)),0,v,{max:MX,m:S.lv>3?"green":S.lv===3?"sun":"white",z:4})); return {B:[...P,...B],L:[],V:[[-300,0,0],[300,0,150]]}; }},
        {n:"합치기",k:"직접 해보기",h:"맨 앞끼리만 비교해서 합쳐요",
         b:`<p>두 줄은 이미 정렬돼 있어요. 그래서 <b>맨 앞끼리만</b> 비교해서 작은 쪽을 내려보내면 돼요. 맨 앞이 늘 그 줄에서 가장 작으니까요.</p>`,
         c:S=>{ const T=merge2(S.mk), s=at(S,T); return ctl(picks("두 줄의 모양","mk",["엇갈려 있어요","왼쪽이 모두 작아요"],S.mk)+walk(S,T,650))+`<p>${ended(S,T)?S.mk?`왼쪽이 먼저 비어서 비교는 <b>${s.n}번</b>뿐이에요. 가장 적을 때예요.`:`비교 <b>${s.n}번</b>으로 8개를 합쳤어요. 8개를 합칠 때 비교는 많아야 7번이에요.`:s.note||"재생을 눌러 보세요. 노란 블록이 비교하는 두 맨 앞이에요."}</p>`; },
         scene:S=>twoRows(S,at(S,merge2(S.mk)))},
        {n:"층마다",k:"직접 해보기",h:"층마다 n번, 층은 log n개",
         b:`<p>합치기는 층마다 모든 블록을 한 번씩 내려보내요. 층의 수는 반으로 나눈 횟수, <b>log₂ n</b>이에요. 그래서 일은 n × log n 안쪽이에요.</p>`,
         c:S=>{ const n=NS[S.nk], L=lg(n), r=lvRun(n); return ctl(range("블록 수","nk",S.nk,0,7,1,num(n)+"개","8","1,024"))+`<p>층 ${L}개, 층마다 비교는 많아야 ${num(n)}번이라 모두 ${num(n*L)}번 안쪽이에요. 실제로는 <b>${num(r.c)}번</b>이에요. 하나씩 고르는 선택 정렬은 ${num(n*(n-1)/2)}번이에요.</p>`; },
         r:`n이 두 배가 되면 병합 정렬의 일은 두 배보다 조금 더 늘어요. 선택 정렬은 네 배로 늘어요.`,
         scene:S=>{ const n=NS[S.nk], L=lg(n), r=lvRun(n), sel=n*(n-1)/2, mx=Math.max(sel,r.c), slabs=seq(L,k=>part("bar","sl"+k,-170,0,{w:150,d:110,h:13,z:k*17,m:k%2?"violet":"acc",delay:k*30})), a=part("bar","mb",80,0,{w:80,d:80,h:Math.max(4,r.c/mx*200),m:"acc",grow:1}), b=part("bar","sb",230,0,{w:80,d:80,h:Math.max(4,sel/mx*200),m:"steel",grow:1});
           return {B:[...slabs,a,b],L:[{id:"slt",x:-170,y:0,z:L*17,dy:-30,text:`${L}층 × 층마다 ${num(n)}개`,tone:"sun"},above(a,`병합 ${num(r.c)}`,{tone:"ok"}),above(b,`선택 ${num(sel)}`,{tone:"mute"})],V:[[-250,0,180],[280,0,210]]}; }},
        {n:"빈자리",k:"직접 해보기",h:"합칠 때 빈 줄이 하나 더 필요해요",legend:"숫자 하나를 8바이트로 보고 계산했어요.",
         b:`<p>두 줄을 합친 결과는 <b>새 줄</b>에 적어야 해요. 원래 자리에 바로 적으면 아직 안 본 블록을 덮어써요.</p>`,
         c:S=>{ const n=MEMN[S.mn]; return ctl(picks("블록 수","mn",MEMT,S.mn)+picks("방법","qm",["병합 정렬","퀵 정렬"],S.qm))+`<p>${S.qm?`퀵 정렬은 제자리에서 바꾸기만 해요. 되돌아갈 곳만 적으면 돼서, 잘 만들면 <b>${Math.ceil(lg(n))}칸쯤</b>이면 돼요.`:`${MEMT[S.mn]}면 원래 ${bytes(n*8)}에 빈 줄 <b>${bytes(n*8)}</b>가 더 들어요.`}</p>`; },
         r:`연결 리스트라면 화살표만 바꿔 이으면 돼서 빈 줄 없이도 합칠 수 있어요. 그래서 연결 리스트 정렬에는 병합을 많이 써요.`,
         scene:S=>{ const n=MEMN[S.mn], o=part("rowO","orig",0,-90,{v:A,w:360,d:50,h:16}), buf=S.qm?part("rowO","buf",-120,110,{v:[0,7],w:90,d:50,h:16,on:[1]}):part("rowO","buf",0,110,{v:[...SA.slice(0,3),null,null,null,null,null],w:360,d:50,h:16,ok:[0,1,2]}), side=(b,id,text,tone)=>({id,x:b.x+b.w+75,y:b.y+b.d/2,z:0,dy:-12,text,tone});
           return {B:[o,buf],L:[side(o,"lo",`원래 줄 ${bytes(n*8)}`,"mute"),side(buf,"lb",S.qm?"되돌아갈 곳만 적어요":`빈 줄 ${bytes(n*8)} 더`,S.qm?"ok":"bad")],V:[[-200,-90,0],[330,110,0]]}; }},
        {n:"같은 값",k:"직접 해보기",h:"점수가 같으면 원래 순서대로",legend:"이름과 점수는 설명을 위해 만든 예시예요.",
         b:`<p>이름 순으로 선 학생들을 점수 순으로 다시 세워요. 점수가 같은 학생끼리는 <b>이름 순서가 남아</b> 있을까요?</p>`,
         c:S=>{ const f=flips(stable(S.sm)); return ctl(picks("정렬 방법","sm",["병합: 같으면 왼쪽 먼저","병합: 같으면 오른쪽 먼저","선택 정렬"],S.sm))+`<p>${f?`점수가 같은 학생 사이에서 이름 순서가 <b>${f}쌍</b> 뒤집혔어요.`:"점수가 같으면 이름 순서 그대로예요. 이런 정렬을 <b>안정 정렬</b>이라고 해요."}</p>`; },
         r:`표에서 ‘이름 순’을 누른 다음 ‘점수 순’을 누르면, 같은 점수 안은 이름 순으로 남길 바라요. 그래서 표 정렬에는 안정 정렬을 써요.`,
         scene:S=>{ const o=stable(S.sm), gap=v=>v===70?-30:v===90?30:0, B=o.map((i,p)=>card("s"+i,X(p,8,56)+gap(SC[i]),0,SC[i],{max:100,text:NM[i],sub:SC[i],m:SCM[SC[i]]})), L=[70,80,90].map(v=>{ const g=o.filter(i=>SC[i]===v), ok=g.every((x,k)=>!k||g[k-1]<x), mid=B[o.indexOf(g[1])]; return under(mid,`${v}점 ${g.map(i=>NM[i]).join("·")} ${ok?"그대로":"뒤집힘"}`,{tone:ok?"ok":"bad",id:"gl"+v}); }); return {B,L,V:[[-280,0,150],[280,0,0]]}; }},
        {n:"큰 파일",k:"직접 해보기",h:"메모리보다 큰 파일을 정렬해요",legend:"디스크는 1초에 500MB를 읽거나 쓴다고 보고 계산했어요.",
         b:`<p>100GB 파일을 정렬해야 하는데 메모리가 작아요. 메모리만큼씩 정렬해 두고 합쳐요. 시간은 <b>파일을 몇 번 훑는지</b>가 정해요.</p>`,
         c:S=>{ const e=ext(S); return ctl(picks("메모리","em",MEM.map(m=>m+"GB"),S.em)+picks("합치는 방법","ew",["둘씩 여러 번","한꺼번에"],S.ew))+`<p>정렬된 덩어리가 <b>${e.runs}개</b> 생겨요. ${S.ew?`덩어리마다 맨 앞만 메모리에 두고 가장 작은 것을 꺼내요. 한 번 더 훑으면 끝이에요.`:`둘씩 합치면 ${e.more}번을 더 훑어서 모두 ${e.pass}번이에요.`}</p>`; },
         r:`여러 덩어리의 맨 앞에서 가장 작은 것은 힙(이 장 ‘가장 급한 것 먼저’)으로 빨리 골라요. 데이터베이스도 큰 정렬을 이렇게 해요.`,
         scene:S=>{ const e=ext(S), d=part("db","disk",-280,0,{w:100,d:100,h:96}), m=part("chip","mem",-100,0,{w:70+S.em*14,d:70+S.em*14,icon:"bolt"}), k=Math.min(12,e.runs), R=seq(k,i=>part("doc","r"+i,60+(i%4)*60,-70+Math.floor(i/4)*70,{w:34,d:14,h:42,m:i<e.runs?"white":"off",delay:i*20})), h=S.ew?[part("hub","heap",300,0,{w:70,d:64,h:26,icon:"split"})]:[];
           return {B:[d,m,...R,...h],L:[under(d,"100GB 파일"),above(m,`메모리 ${MEM[S.em]}GB`,{tone:"sun"}),{id:"rl",x:150,y:-70,z:42,dy:-40,text:e.runs>12?`덩어리 ${e.runs}개 (12개만 그렸어요)`:`덩어리 ${e.runs}개`,tone:"mute"},...(S.ew?[under(h[0],"한꺼번에 합치기",{tone:"ok"})]:[])],W:[{...link(d,m),flow:go2(1.4,"sun",2)}],V:[[-330,0,0],[330,70,0]]}; }},
        {n:"뒤바뀐 짝",k:"직접 해보기",h:"합치면서 뒤바뀐 짝을 세요",
         b:`<p>합칠 때 <b>오른쪽이 먼저 내려가면</b>, 왼쪽에 남은 블록은 모두 그보다 커요. 모두 뒤바뀐 짝이라 한꺼번에 셀 수 있어요.</p>`,
         c:S=>{ const T=merge2(0), s=at(S,T); return ctl(walk(S,T,650))+`<p>${ended(S,T)?`모두 <b>${invL+invR+s.inv}쌍</b>, 하나씩 견준 답 ${inv8}쌍과 같아요. 1만 개면 둘씩 견주기 ${big(1e4*9999/2)} 번, 병합 정렬 ${big(big1())} 번이에요.`:s.inote||`반쪽 안의 짝 ${invL+invR}쌍은 아래 층에서 이미 셌어요. 이제 건너 짝을 세요.`}</p>`; },
         r:`두 사람이 매긴 순위가 얼마나 다른지 잴 때 이 수를 써요. 추천 목록끼리 견줄 때도 쓰여요.`,
         scene:S=>{ const s=at(S,merge2(0)); return twoRows(S,s,v=>s.add&&(s.took===v||s.pos[v][0]===0&&s.pos[v][1]<4)?{m:"bad"}:{}); }}
      ]};
  })();

  /* ═════════ 기준 하나로 가르기 ═════════ */
  const QUICK=(()=>{
    const Q=shuf(seq(10,i=>2+i*3),24), MX=31, qx=p=>X(p,10,56);
    const split=k=>{ const p=Q[k]; return {p,lo:Q.filter(v=>v<p),hi:Q.filter(v=>v>p)}; };
    // 가르기 한 번: 왼손 i, 오른손 j
    const part1=memo(()=>{ const a=[...Q], T=[], hi=a.length-1, p=a[0]; let n=0, sw=0, i=1, j=hi;
      const snap=(note,o={})=>T.push({a:[...a],i,j,n,sw,note,on:-1,fix:-1,...o});
      snap(`맨 앞 ${p}${jo(p,"을","를")} 기준으로 잡아요`);
      for(;;){ while(i<=hi){ n++; if(a[i]<p){ snap(`왼손: ${a[i]}${jo(a[i],"은","는")} ${p}보다 작아서 지나가요`,{on:i}); i++; } else { snap(`왼손: ${a[i]}${jo(a[i],"은","는")} ${p}보다 커서 멈춰요`,{on:i}); break; } }
        for(;;){ n++; if(p<a[j]){ snap(`오른손: ${a[j]}${jo(a[j],"은","는")} ${p}보다 커서 지나가요`,{on:j}); j--; } else { snap(`오른손: ${a[j]}${jo(a[j],"은","는")} ${a[j]===p?"기준이라":`${p}보다 작아서`} 멈춰요`,{on:j}); break; } }
        if(i>=j){ snap("두 손이 엇갈렸어요. 가르기가 끝났어요"); break; }
        [a[i],a[j]]=[a[j],a[i]]; sw++; snap(`멈춘 두 블록 ${a[j]}${jo(a[j],"과","와")} ${a[i]}${jo(a[i],"을","를")} 바꿔요`); i++; j--; }
      [a[0],a[j]]=[a[j],a[0]]; sw++; snap(`기준 ${p}${jo(p,"을","를")} 오른손 자리로 보내요. ${p}의 자리는 이제 끝!`,{fix:j}); snap("done",{fix:j}); return T; });
    // 가르기를 되풀이: 가르기 한 번마다 한 장면
    const partition=(a,lo,hi,cnt)=>{ const p=a[lo]; let i=lo+1, j=hi; for(;;){ while(i<=hi){ cnt.n++; if(a[i]<p) i++; else break; } for(;;){ cnt.n++; if(p<a[j]) j--; else break; } if(i>=j) break; [a[i],a[j]]=[a[j],a[i]]; i++; j--; } [a[lo],a[j]]=[a[j],a[lo]]; return j; };
    const full=memo(()=>{ const a=[...Q], T=[], done=new Set(), cnt={n:0}; let deep=0;
      const snap=(lo,hi,pv,d,note)=>T.push({a:[...a],lo,hi,pv,d,deep,n:cnt.n,done:[...done],note});
      snap(-1,-1,-1,0,"");
      const go=(lo,hi,d)=>{ if(lo>hi) return; deep=Math.max(deep,d); if(lo===hi){ done.add(a[lo]); return; } const p=a[lo], j=partition(a,lo,hi,cnt); done.add(p); snap(lo,hi,j,d,`${p}${jo(p,"을","를")} 기준으로 ${hi-lo+1}개를 갈랐어요. 왼쪽 ${j-lo}개, 오른쪽 ${hi-j}개`); go(lo,j-1,d+1); go(j+1,hi,d+1); };
      go(0,a.length-1,1); snap(-1,-1,-1,0,"done"); return T; });
    const NB=[10,100,1000,10000], INP=["섞인 줄","정렬된 줄","거꾸로 된 줄"], input=(k,n)=>k===0?shuf(seq(n,i=>i+1),77):k===1?seq(n,i=>i+1):seq(n,i=>n-i);
    const bad=memo((k,n)=>quickCount(input(k,n)));
    const RULE=["맨 앞","셋 중 가운데","아무거나"], runs=memo((rule,inp)=>seq(30,s=>quickCount(inp?shuf(seq(1000,i=>i+1),900+s):seq(1000,i=>i+1),rule,50+s).c));
    // k번째 고르기
    const pick=memo(k=>{ const a=[...Q], T=[], off=new Set(), cnt={n:0}, want=k-1; let lo=0, hi=a.length-1;
      const snap=(note,pv=-1,found=-1)=>T.push({a:[...a],lo,hi,pv,found,n:cnt.n,off:[...off],note});
      snap(`${k}번째로 작은 값을 찾아요`);
      while(lo<=hi){ if(lo===hi){ snap(`남은 하나 ${a[lo]}${jo(a[lo],"이","가")} 답이에요`,-1,lo); break; }
        const p=a[lo], j=partition(a,lo,hi,cnt);
        if(j===want){ snap(`기준 ${p}${jo(p,"이","가")} 바로 ${k}번째 자리에 왔어요. 찾았어요!`,j,j); break; }
        if(j>want){ for(let x=j;x<=hi;x++) off.add(a[x]); snap(`기준 ${p}${jo(p,"은","는")} ${j+1}번째. 그 오른쪽은 볼 필요가 없어요`,j); hi=j-1; }
        else { for(let x=lo;x<=j;x++) off.add(a[x]); snap(`기준 ${p}${jo(p,"은","는")} ${j+1}번째. 그 왼쪽은 볼 필요가 없어요`,j); lo=j+1; } }
      return T; });
    const selectCount=(a0,k,seed)=>{ const a=[...a0], r=rng(seed), cnt={n:0}; let lo=0, hi=a.length-1; while(lo<hi){ const x=lo+Math.floor(r()*(hi-lo+1)); [a[lo],a[x]]=[a[x],a[lo]]; const j=partition(a,lo,hi,cnt); if(j===k) break; if(j>k) hi=j-1; else lo=j+1; } return cnt.n; };
    const BIG=memo(()=>{ const a=shuf(seq(10000,i=>i+1),404); return {sort:quickCount(a,2,7).c,sel:selectCount(a,4999,7)}; });
    const CUT=[1,4,8,16,32,64], mixRun=memo(c=>quickCount(shuf(seq(10000,i=>i+1),321),0,1,c));
    const row=(a,f)=>a.map((v,p)=>card("q"+v,qx(p),0,v,{max:MX,...f(v,p)}));
    const rangePad=(lo,hi)=>lo<0?[]:[part("pad","rg",(qx(lo)+qx(hi))/2,0,{w:qx(hi)-qx(lo)+50,d:50,h:4})];
    return {id:"quick",title:"기준 하나로 가르기",sub:"기준보다 작은 쪽과 큰 쪽으로 가르고, 양쪽에서 되풀이해요.",legend:"실제로 정렬을 돌려 센 값이에요.",key:"퀵 정렬 quick sort 피벗 분할 퀵 셀렉트 인트로 정렬",
      init:()=>({step:0,t:0,pv:0,nb:2,rule:0,inp:0,k:3,cut:0}),
      enter:S=>{ S.t=0; }, changed,
      acts:{run:runner(S=>S.step===1?part1():S.step===2?full():pick(S.k))},
      goals:[["기준 하나 고르기",0],["양쪽에서 다가와 가르기",1],["양쪽에서 되풀이하기",2],["나쁜 기준이면 n²",3],["아무거나 고르면 안전해요",4],["정렬하지 않고 k번째 찾기",5],["실제 라이브러리의 섞어 쓰기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const {p,lo,hi}=split(S.pv); return [["기준",p,1],["작은 쪽",lo.length+"개",0],["큰 쪽",hi.length+"개",0]]; }
        if(s===1){ const x=at(S,part1()); return [["비교",x.n+"번",1],["바꾸기",x.sw+"번",0]]; }
        if(s===2){ const T=full(), x=at(S,T); return [["가르기",Math.max(0,Math.min(tt(S,T),T.length-2))+"번",0],["지금 깊이",x.d?x.d+"층":"–",1],["비교",x.n+"번",0]]; }
        if(s===3){ const n=NB[S.nb]; return [["n log₂ n",num(n*lg(n)),0],["n² ÷ 2",num(n*n/2),0],["정렬된 줄 깊이",num(bad(1,n).deep)+"층",1]]; }
        if(s===4){ const v=runs(S.rule,S.inp); return [["평균 비교",num(mean(v))+"번",1],["가장 많을 때",num(Math.max(...v))+"번",0]]; }
        if(s===5){ const x=at(S,pick(S.k)); return [["비교",x.n+"번",1],["다 정렬하면",full().at(-1).n+"번",0]]; }
        const r=mixRun(CUT[S.cut]); return [["삽입 정렬로",CUT[S.cut]>1?CUT[S.cut]+"개 이하":"안 바꿔요",0],["비교",num(r.c)+"번",1],["가르기",num(r.calls)+"번",1]]; },
      steps:[
        {n:"기준",k:"직접 해보기",h:"하나를 골라 기준으로 삼아요",
         b:`<p>블록 하나를 <b>기준</b>으로 골라요. 기준보다 작은 것은 왼쪽, 큰 것은 오른쪽으로 보내요. 퀵 정렬의 첫걸음이에요. 블록을 눌러도 돼요.</p>`,
         c:S=>{ const {p,lo,hi}=split(S.pv), d=Math.abs(lo.length-hi.length); return ctl(range("기준으로 고를 블록","pv",S.pv,0,9,1,String(p),"왼쪽 끝","오른쪽 끝"))+`<p>${p}보다 작은 것 ${lo.length}개, 큰 것 ${hi.length}개예요. ${d<=1?"<b>반반</b>으로 갈라져서 가장 좋아요.":!lo.length||!hi.length?"한쪽이 <b>텅 비었어요</b>. 하나만 떼어 낸 셈이라 보람이 적어요.":"조금 기울었어요. 가운데 값에 가까울수록 좋아요."}</p>`; },
         scene:S=>{ const {p,lo,hi}=split(S.pv), o=[...lo,p,...hi], B=o.map((v,k)=>card("q"+v,qx(k)+(v<p?-26:v>p?26:0),0,v,{max:MX,m:v===p?"acc":v<p?"sun":"violet",up:v===p?.6:0,hit:["pv",Q.indexOf(v)]})), L=[]; const bp=B[lo.length]; L.push(lab(bp,`기준 ${p}`,{tone:"sun"})); if(lo.length) L.push(under(B[(lo.length-1)>>1],`작은 쪽 ${lo.length}개`,{id:"ll",dy:70})); if(hi.length) L.push(under(B[lo.length+1+((hi.length-1)>>1)],`큰 쪽 ${hi.length}개`,{id:"lh",dy:70})); return {B,L,V:[[-310,0,0],[310,0,150]]}; }},
        {n:"가르기",k:"직접 해보기",h:"양쪽 끝에서 다가와 바꿔요",
         b:`<p>왼손은 앞에서, 오른손은 뒤에서 다가와요. 왼손은 기준보다 <b>큰 것</b>에서, 오른손은 <b>작은 것</b>에서 멈추고 둘을 바꿔요.</p>`,
         c:S=>{ const T=part1(), s=at(S,T); return ctl(walk(S,T,650))+`<p>${ended(S,T)?`기준 ${Q[0]}보다 작은 것은 모두 왼쪽, 큰 것은 모두 오른쪽에 모였어요. 비교 <b>${s.n}번</b>, 바꾸기 ${s.sw}번이에요.`:s.note}</p>`; },
         r:`바꾸기가 적어서 빨라요. 이 방법은 퀵 정렬을 만든 토니 호어가 처음 쓴 가르기와 같은 생각이에요.`,
         scene:S=>{ const s=at(S,part1()), p=Q[0], fixed=s.fix>=0, B=row(s.a,(v,k)=>({m:v===p?"acc":k===s.on?"sun":fixed?(k<s.fix?"green":"violet"):k>0&&k<s.i?"green":k>s.j?"violet":"white",up:k===s.on?.5:0})), hands=fixed?[]:[part("pack","hl",qx(Math.min(s.i,10)),62,{w:34,d:30,h:20,m:"sun"}),part("pack","hr",qx(Math.max(s.j,0)),150,{w:34,d:30,h:20,m:"violet"})];
           return {B:[...B,...hands],L:[...(fixed?[lab(B[s.fix],`${p} 자리 확정`,{tone:"ok"})]:[under(hands[0],"왼손",{tone:"sun"}),under(hands[1],"오른손")])],V:[[-310,0,150],[320,160,0]]}; }},
        {n:"되풀이",k:"직접 해보기",h:"양쪽에서 똑같이 되풀이해요",
         b:`<p>기준 왼쪽과 오른쪽은 아직 뒤죽박죽이에요. 그래서 양쪽에서 <b>똑같은 일</b>을 되풀이해요. 한 개만 남으면 멈춰요.</p>`,
         c:S=>{ const T=full(), s=at(S,T); return ctl(walk(S,T,1000))+`<p>${ended(S,T)?`가르기 ${T.length-2}번, 가장 깊이 ${s.deep}층까지 내려갔어요. 비교는 모두 <b>${s.n}번</b>이에요.`:s.note||"재생하면 가르기 한 번이 한 걸음이에요. 초록 블록은 자리가 정해진 것이에요."}</p>`; },
         scene:S=>{ const s=at(S,full()), B=row(s.a,(v,k)=>({m:k===s.pv?"acc":s.done.includes(v)?"green":k>=s.lo&&k<=s.hi?"sun":"white"})); return {B:[...rangePad(s.lo,s.hi),...B],L:s.pv>=0?[lab(B[s.pv],`기준 ${s.a[s.pv]}`,{tone:"sun"})]:[],V:[[-310,0,150],[310,0,0]]}; }},
        {n:"나쁜 기준",k:"직접 해보기",h:"정렬된 줄에서 맨 앞을 고르면",
         b:`<p>맨 앞을 기준으로 잡는 퀵 정렬에 <b>이미 정렬된 줄</b>을 넣으면 어떻게 될까요? 비교 횟수를 실제로 세어 봐요.</p>`,
         c:S=>{ const n=NB[S.nb], a=bad(0,n).c, b=bad(1,n).c; return ctl(range("블록 수","nb",S.nb,0,3,1,num(n)+"개","10","1만"))+`<p>정렬된 줄은 <b>${num(b)}번</b>, 섞인 줄의 ${num1(b/a)}배예요. 기준이 늘 가장 작은 값이라 한 번에 하나씩만 떨어져 나가요. 거의 n²÷2번이에요.</p>`; },
         r:`되풀이가 수천 층까지 깊어지면 프로그램이 쓰는 메모리가 넘쳐 멈출 수도 있어요.`,
         scene:S=>{ const n=NB[S.nb], v=[0,1,2].map(k=>bad(k,n).c), mx=Math.max(...v), B=v.map((c,i)=>part("bar","bq"+i,-190+i*190,0,{w:90,d:90,h:Math.max(4,c/mx*210),m:i?"bad":"acc",grow:1,delay:i*60})); return {B,L:B.map((b,i)=>above(b,`${INP[i]} ${big(v[i])}`,{tone:i?"bad":"ok"}))}; }},
        {n:"아무거나",k:"직접 해보기",h:"기준을 아무거나 고르면 운에 덜 기대요",legend:"막대 하나가 블록 1,000개를 한 번 정렬한 비교 횟수예요. 높이는 10배마다 같은 만큼 커져요.",
         b:`<p>블록 1,000개를 30번 정렬해요. 기준을 고르는 방법과 넣는 줄을 바꿔 보세요. 막대가 고를수록 <b>믿을 만한</b> 방법이에요.</p>`,
         c:S=>{ const v=runs(S.rule,S.inp); return ctl(picks("기준 고르기","rule",RULE,S.rule)+picks("넣는 줄","inp",["정렬된 줄","섞인 줄 30가지"],S.inp))+`<p>${S.rule===2?"운이 나쁜 날도 있지만 30번 모두 평균 가까이에요. 누가 줄을 만들든 비슷해요.":S.inp?"섞인 줄에서는 어느 방법이든 비슷해요.":S.rule?"정렬된 줄에서는 딱 가운데 값을 잡아서 오히려 아주 빨라요.":`30번 모두 <b>${num(v[0])}번</b>으로 똑같이 나빠요. 정렬된 줄이 자주 온다면 큰일이에요.`}</p>`; },
         r:`셋 중 가운데도 일부러 만든 나쁜 줄에는 질 수 있어요. 아무거나 고르면 어떤 줄이 와도 평균이 n log n 근처예요.`,
         scene:S=>{ const v=runs(S.rule,S.inp), B=v.map((c,i)=>part("bar","r"+i,X(i,30,21),0,{w:16,d:44,h:logH(c,3.4,95),m:c>1e5?"bad":S.rule===2?"acc":"violet",grow:1,delay:i*12})); return {B,L:[above(B[14],`평균 ${num(mean(v))}번`,{tone:mean(v)>1e5?"bad":"ok"})],V:[[-330,0,0],[330,0,220]]}; }},
        {n:"k번째",k:"직접 해보기",h:"다 정렬하지 않고 k번째만 찾아요",
         b:`<p>가운데 값 하나만 필요하면 다 정렬하지 않아도 돼요. 가른 뒤 <b>찾는 자리가 있는 쪽만</b> 또 갈라요.</p>`,
         c:S=>{ const T=pick(S.k), s=at(S,T), B=BIG(); return ctl(range("몇 번째로 작은 값?","k",S.k,1,10,1,S.k+"번째","1","10")+walk(S,T,900))+`<p>${ended(S,T)?`비교 <b>${s.n}번</b>으로 찾았어요. 1만 개의 가운데 값도 정렬은 ${num(B.sort)}번, 고르기는 ${num(B.sel)}번이었어요.`:s.note}</p>`; },
         r:`이걸 퀵 셀렉트라고 해요. 기준을 아무거나 고르면 평균으로 n의 몇 배만 비교해요.`,
         scene:S=>{ const s=at(S,pick(S.k)), B=row(s.a,(v,k)=>({m:k===s.found?"acc":k===s.pv?"sun":"white",st:s.off.includes(v)&&k!==s.found?"off":undefined,up:k===s.found?.6:0})), L=s.found>=0?[lab(B[s.found],`${S.k}번째 = ${s.a[s.found]}`,{tone:"sun"})]:[]; return {B:[...rangePad(s.lo,s.hi),...B],L,V:[[-310,0,150],[310,0,0]]}; }},
        {n:"섞어 쓰기",k:"직접 해보기",h:"작은 조각은 삽입 정렬에 맡겨요",legend:"블록 1만 개를 실제로 정렬하며 센 값이에요. 두 막대는 각각 가장 큰 값에 맞춘 높이예요.",
         b:`<p>작은 조각까지 끝까지 가르면 가르기를 부르는 일이 아주 많아져요. 그래서 실제 라이브러리는 <b>조각이 작아지면 삽입 정렬</b>로 바꿔요.</p>`,
         c:S=>{ const r=mixRun(CUT[S.cut]), r0=mixRun(1); return ctl(range("이만큼 작아지면 삽입 정렬로","cut",S.cut,0,5,1,CUT[S.cut]>1?CUT[S.cut]+"개":"안 바꿈","안 바꿈","64개"))+`<p>${S.cut?`가르기가 ${num(r0.calls)}번에서 <b>${num(r.calls)}번</b>으로 줄었어요. 비교는 ${num(r0.c)}번에서 ${num(r.c)}번이 됐어요.`:`가르기를 <b>${num(r.calls)}번</b> 불러요. 대부분 블록 몇 개짜리 작은 조각이에요.`} ${S.cut>=4?"너무 크게 잡으면 삽입 정렬의 비교가 늘어나요.":""}</p>`; },
         r:`C++의 std::sort는 흔히 퀵 정렬에 힙 정렬과 삽입 정렬을 섞은 인트로 정렬로 만들어요. 너무 깊어지면 힙 정렬로 바꿔 n²을 피해요.`,
         scene:S=>{ const R=CUT.map(mixRun), mc=Math.max(...R.map(r=>r.c)), mk=Math.max(...R.map(r=>r.calls)), B=[]; CUT.forEach((c,i)=>{ const x=X(i,6,104), on=i===S.cut; B.push(part("bar","kc"+i,x-20,0,{w:34,d:60,h:Math.max(4,R[i].c/mc*190),m:on?"violet":"steel",grow:1,delay:i*40}),part("bar","kk"+i,x+20,0,{w:34,d:60,h:Math.max(4,R[i].calls/mk*190),m:on?"sun":"steel",grow:1,delay:i*40})); }); const a=B[S.cut*2], b=B[S.cut*2+1]; return {B,L:[under(a,`비교 ${big(R[S.cut].c)}`,{tone:"mute",dy:62}),above(b,`가르기 ${num(R[S.cut].calls)}`,{tone:"sun"})],V:[[-330,0,0],[330,0,240]]}; }}
      ]};
  })();

  /* ═════════ 가장 급한 것 먼저 ═════════ */
  const HEAPS=(()=>{
    const hpos=i=>{ const dep=Math.floor(lg(i+1)), k=i+1-(1<<dep), span=8>>dep; return [(k+.5)*span-4,dep]; };
    const TR={x:-110,y:-250,dd:62,m:38}, spot=i=>{ const [u,dep]=hpos(i); return {x:TR.x+dep*TR.dd+u*TR.m,y:TR.y+dep*TR.dd-u*TR.m}; };
    // 나무: items=[{id,v,m}] 힙 순서대로
    const tree=(items,hot=()=>false)=>({B:items.map((t,i)=>{ const p=spot(i); return part("nodeO",t.id,p.x,p.y,{text:t.v,m:t.m||"white",w:50,d:50,h:14}); }),W:items.slice(1).map((_,j)=>{ const i=j+1, a=spot((i-1)>>1), b=spot(i); return {p:[[a.x,a.y,4],[b.x,b.y,4]],tone:hot(i)?"sun":"solid"}; })});
    const CX=-80, CY=255, cells=items=>items.map((t,i)=>card(t.cid,CX+i*44,CY,10,{H:26,max:10,text:t.v,sub:i,m:t.m||"white",w:38,d:38,fs:16}));
    const heapify=a0=>{ const a=[...a0], k={c:0,s:0}; for(let i=(a.length>>1)-1;i>=0;i--) sink(a,i,a.length,k); return a; };
    const H=heapify(shuf(seq(10,i=>11+i*7),5)), height=n=>Math.floor(lg(n))+1;
    const ARR=[5,2,8,3,9,1,6,7,4,8,2,9,5,3,7], CAP=10;
    const sift=memo(op=>{ const a=[...H], T=[]; let n=0, s=0; const snap=(on,note,out)=>T.push({a:[...a],on,n,s,note,out});
      if(op===0){ a.push(90); let i=a.length-1; snap([i],"90을 맨 끝 빈칸에 넣어요");
        while(i>0){ const p=i-1>>1; n++; if(a[p]>=a[i]){ snap([i,p],`부모 ${a[p]}${jo(a[p],"이","가")} 더 커요. 여기서 멈춰요`); break; } snap([i,p],`부모 ${a[p]}보다 커서 자리를 바꿔요`); [a[p],a[i]]=[a[i],a[p]]; s++; i=p; snap([i],`한 층 올라왔어요`); }
        if(i===0) snap([0],"맨 위까지 올라왔어요"); }
      else { const out=a[0]; snap([0],`맨 위 ${out}${jo(out,"을","를")} 꺼내요`,out); a[0]=a.pop(); snap([0],`맨 끝 ${a[0]}${jo(a[0],"을","를")} 맨 위로 옮겨요`,out);
        let i=0; for(;;){ const l=2*i+1, r=l+1; if(l>=a.length) break; let c=l; if(r<a.length){ n++; if(a[r]>a[l]) c=r; } n++; if(a[i]>=a[c]){ snap([i,c],`아이보다 커서 멈춰요`,out); break; } snap([i,c],`더 큰 아이 ${a[c]}${jo(a[c],"과","와")} 바꿔요`,out); [a[i],a[c]]=[a[c],a[i]]; s++; i=c; snap([i],"한 층 내려왔어요",out); } }
      snap([],"done",op?H[0]:undefined); return T; });
    const HS=shuf(seq(8,i=>4+i*3),9);
    const hsort=memo(()=>{ const a=[...HS], T=[]; let size=a.length, n=0, s=0; const snap=(on,note)=>T.push({a:[...a],size,on,n,s,note});
      snap([],"");
      const sinkF=i=>{ for(;;){ const l=2*i+1, r=l+1; if(l>=size) return; let c=l; if(r<size){ n++; if(a[r]>a[l]) c=r; } n++; if(a[i]>=a[c]) return; snap([i,c],`${a[i]}${jo(a[i],"과","와")} 더 큰 아이 ${a[c]}${jo(a[c],"을","를")} 바꿔요`); [a[i],a[c]]=[a[c],a[i]]; s++; i=c; } };
      for(let i=(size>>1)-1;i>=0;i--) sinkF(i);
      snap([0],"힙이 됐어요. 맨 위가 가장 커요");
      while(size>1){ [a[0],a[size-1]]=[a[size-1],a[0]]; s++; size--; snap([size],`가장 큰 ${a[size]}${jo(a[size],"을","를")} 맨 끝 칸으로 보냈어요`); sinkF(0); }
      size=0; snap([],"done"); return T; });
    const STREAM=rand(10000,8,1,9999), RD=[10,100,1000,10000];
    const topk=memo((k,r)=>{ const h=[]; let c=0, kept=0; const up=i=>{ while(i>0){ const p=i-1>>1; c++; if(h[p]<=h[i]) break; [h[p],h[i]]=[h[i],h[p]]; i=p; } }, down=i=>{ for(;;){ const l=2*i+1, rr=l+1; if(l>=h.length) break; let m=l; if(rr<h.length){ c++; if(h[rr]<h[l]) m=rr; } c++; if(h[i]<=h[m]) break; [h[i],h[m]]=[h[m],h[i]]; i=m; } };
      for(let i=0;i<r;i++){ const v=STREAM[i]; if(h.length<k){ h.push(v); up(h.length-1); kept++; continue; } c++; if(v>h[0]){ h[0]=v; down(0); kept++; } }
      return {h:[...h].sort((x,y)=>y-x),c,kept,min:h[0]}; });
    const sortC=memo(r=>mergeCount(STREAM.slice(0,r)).c);
    const MS=[41,17,88,5,63,29,72,50,12,95,36,67,24,80,58];
    const med=memo(n=>{ const lo=[], hi=[]; let c=0; const push=(h,v,big)=>{ h.push(v); let i=h.length-1; while(i>0){ const p=i-1>>1; c++; if(big?h[p]>=h[i]:h[p]<=h[i]) break; [h[p],h[i]]=[h[i],h[p]]; i=p; } }, pop=(h,big)=>{ const t=h[0], e=h.pop(); if(h.length){ h[0]=e; let i=0; for(;;){ const l=2*i+1, r=l+1; if(l>=h.length) break; let m=l; if(r<h.length){ c++; if(big?h[r]>h[l]:h[r]<h[l]) m=r; } c++; if(big?h[i]>=h[m]:h[i]<=h[m]) break; [h[i],h[m]]=[h[m],h[i]]; i=m; } } return t; };
      for(let i=0;i<n;i++){ const v=MS[i]; if(!lo.length||v<=lo[0]) push(lo,v,1); else push(hi,v,0); if(lo.length>hi.length+1) push(hi,pop(lo,1),0); else if(hi.length>lo.length) push(lo,pop(hi,0),1); }
      return {lo:asc(lo),hi:asc(hi),m:lo.length>hi.length?lo[0]:(lo[0]+hi[0])/2,c,top:[lo[0],hi[0]]}; });
    const BN=[15,127,1023,16383,131071];
    const build=memo((k,mixd)=>{ const n=BN[k], a=mixd?shuf(seq(n,i=>i+1),60+k):seq(n,i=>i+1), H1=height(n), up=Array(H1).fill(0), dn=Array(H1).fill(0); let c1=0;
      const h=[]; for(const v of a){ h.push(v); let i=h.length-1; const d=Math.floor(lg(i+1)); while(i>0){ const p=i-1>>1; c1++; up[d]++; if(h[p]>=h[i]) break; [h[p],h[i]]=[h[i],h[p]]; i=p; } }
      const b=[...a]; let c2=0; for(let i=(n>>1)-1;i>=0;i--){ const k2={c:0,s:0}; sink(b,i,n,k2); c2+=k2.c; dn[Math.floor(lg(i+1))]+=k2.c; }
      return {n,c1,c2,up,dn}; });
    const most=q=>{ let m=0; q.forEach((t,i)=>{ if(t.v>q[m].v) m=i; }); return m; };
    return {id:"heap",title:"가장 급한 것 먼저",sub:"힙은 가장 큰 값을 늘 맨 위에 두는 나무예요. 넣고 꺼내기가 모두 빨라요.",legend:"실제로 힙을 돌려 센 값이에요.",key:"힙 heap 우선순위 큐 힙 정렬 상위 k 중앙값 heapify",
      init:()=>({step:0,t:0,q:ARR.slice(0,4).map((v,i)=>({id:i,v})),ai:4,out:null,hi:3,op:0,k:5,rd:2,mn:5,bn:2,bi:0}),
      enter:S=>{ S.t=0; }, changed,
      acts:{run:runner(S=>S.step===2?sift(S.op):hsort()),
        come:S=>{ if(S.q.length>=CAP) return; S.q.push({id:S.ai,v:ARR[S.ai%ARR.length]}); S.ai++; },
        treat:S=>{ if(!S.q.length) return; S.out=S.q.splice(most(S.q),1)[0]; },
        add:S=>{ S.mn=Math.min(MS.length,S.mn+1); }, again:S=>{ S.mn=1; }},
      goals:[["먼저 온 것보다 급한 것 먼저",0],["나무를 배열에 담기",1],["올리기와 내리기",2],["힙으로 정렬하기",3],["상위 k개만 남기기",4],["두 힙으로 가운데 값",5],["한꺼번에 만들기가 빠른 까닭",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["기다리는 사람",S.q.length+"명",0],["가장 급한 정도",S.q.length?S.q[most(S.q)].v:"–",1]];
        if(s===1){ const i=S.hi, k=[2*i+1,2*i+2].filter(c=>c<H.length); return [["칸",i+"번",0],["부모",i?(i-1>>1)+"번":"없음",1],["아이",k.length?k.join(", ")+"번":"없음",1]]; }
        if(s===2){ const x=at(S,sift(S.op)); return [["비교",x.n+"번",1],["바꾸기",x.s+"번",0],["나무 높이",height(x.a.length)+"층",0]]; }
        if(s===3){ const x=at(S,hsort()); return [["비교",x.n+"번",1],["바꾸기",x.s+"번",0],["정렬된 칸",8-x.size+" / 8",0]]; }
        if(s===4){ const r=RD[S.rd], x=topk(S.k,r); return [["읽은 점수",num(r)+"개",0],["힙 비교",num(x.c)+"번",1],["다 정렬하면",num(sortC(r))+"번",0]]; }
        if(s===5){ const x=med(S.mn); return [["넣은 수",S.mn+"개",0],["가운데 값",x.m,1],["두 힙",`${x.lo.length} / ${x.hi.length}개`,0]]; }
        const b=build(S.bn,S.bi); return [["하나씩 넣기",num(b.c1)+"번",0],["아래부터 내리기",num(b.c2)+"번",1],["블록",num(b.n)+"개",0]]; },
      steps:[
        {n:"급한 순서",k:"직접 해보기",h:"먼저 온 사람보다 급한 사람 먼저",legend:"급한 정도는 설명을 위해 만든 예시예요.",
         b:`<p>응급실은 먼저 온 사람보다 <b>더 급한 사람</b>을 먼저 봐요. 이렇게 꺼내는 줄을 <b>우선순위 큐</b>라고 해요. 막대가 높을수록 급해요.</p>`,
         c:S=>ctl(act("come","환자 오기")+act("treat","가장 급한 사람 진료",1))+`<p>${S.q.length>=CAP?"대기실이 꽉 찼어요. 먼저 진료해 주세요.":S.out?`급한 정도 <b>${S.out.v}</b>인 사람이 먼저 들어갔어요. 온 순서와 상관없어요.`:"오른쪽일수록 늦게 온 사람이에요. 진료를 눌러 보세요."}</p>`,
         r:`그냥 줄에 두면 꺼낼 때마다 모두 훑고, 늘 정렬해 두면 넣을 때마다 밀어야 해요. 힙은 넣기와 꺼내기 모두 log n번쯤이에요.`,
         scene:S=>{ const m=S.q.length?most(S.q):-1, B=S.q.map((t,i)=>card("e"+t.id,-260+i*52,0,t.v,{max:9,m:i===m?"bad":t.v>=7?"sun":"white",up:i===m?.5:0})), room=part("pad","room",230,-190,{w:120,d:110,h:6}), o=S.out?[card("e"+S.out.id,230,-190,S.out.v,{max:9,m:"green",z:6})]:[];
           return {B:[room,...B,...o],L:[...(m>=0?[lab(B[m],"다음 차례",{tone:"bad"})]:[]),under(room,"진료실",{tone:"ok"}),{id:"lq",x:-260,y:20,z:0,dy:40,text:"먼저 온 사람",tone:"mute"}],V:[[-290,0,150],[290,-190,0],[260,0,0]]}; }},
        {n:"배열에",k:"직접 해보기",h:"빈칸 없는 나무는 배열에 담겨요",
         b:`<p>힙은 위에서부터 <b>빈칸 없이</b> 채운 나무예요. 그래서 칸 번호만으로 부모와 아이를 찾아요. 화살표를 따로 적을 필요가 없어요.</p>`,
         c:S=>{ const i=S.hi, k=[2*i+1,2*i+2].filter(c=>c<H.length); return ctl(range("칸 번호 i","hi",i,0,9,1,i+"번","0번","9번"))+`<p>${i?`${i}번 칸의 부모는 (${i}−1)÷2 = <b>${i-1>>1}번</b>이에요.`:"0번은 맨 위라 부모가 없어요."} ${k.length?`아이는 ${i}×2+1 = <b>${k.join("번, ")}번</b>이에요.`:"아이 자리가 9번을 넘어서 아이가 없어요."}</p>`; },
         r:`부모는 늘 아이보다 커요. 그래서 가장 큰 값은 언제나 0번 칸에 있어요.`,
         scene:S=>{ const i=S.hi, p=i?i-1>>1:-1, kids=[2*i+1,2*i+2], col=j=>j===i?"sun":j===p?"acc":kids.includes(j)?"green":"white", t=tree(H.map((v,j)=>({id:"h"+v,v,m:col(j)})),j=>j===i&&p>=0||kids.includes(j)&&(j-1>>1)===i), c=cells(H.map((v,j)=>({cid:"a"+v,v,m:col(j)}))); return {B:[...t.B,...c],W:t.W,L:[{...lab(c[i],"i",{tone:"sun"}),id:"li"},...(p>=0?[{...lab(c[p],"부모"),id:"lp"}]:[])]}; }},
        {n:"올리고 내리기",k:"직접 해보기",h:"넣으면 올라가고, 꺼내면 내려가요",
         b:`<p>넣을 때는 맨 끝에 두고 <b>부모보다 크면 올려요</b>. 꺼낼 때는 맨 끝 값을 맨 위에 두고 <b>큰 아이와 바꾸며</b> 내려요.</p>`,
         c:S=>{ const T=sift(S.op), s=at(S,T); return ctl(picks("할 일","op",["90 넣기","맨 위 꺼내기"],S.op)+walk(S,T,750))+`<p>${ended(S,T)?`바꾸기 ${s.s}번이면 끝나요. 많아야 높이만큼이라 100만 개라도 20번쯤이에요.`:s.note}</p>`; },
         scene:S=>{ const s=at(S,sift(S.op)), t=tree(s.a.map((v,j)=>({id:"h"+v,v,m:s.on.includes(j)?"sun":"white"})),j=>s.on.includes(j)&&s.on.includes(j-1>>1)), c=cells(s.a.map((v,j)=>({cid:"a"+v,v,m:s.on.includes(j)?"sun":"white"}))), o=s.out!==undefined?[part("nodeO","h"+s.out,240,-260,{text:s.out,m:"acc",w:50,d:50,h:14})]:[];
           return {B:[...t.B,...c,...o],W:t.W,L:o.length?[under(o[0],"꺼낸 값",{tone:"sun"})]:[],V:[[240,-260,0],[-110,255,0]]}; }},
        {n:"힙 정렬",k:"직접 해보기",h:"맨 위를 끝으로 보내고 다시 내려요",
         b:`<p>먼저 힙을 만들면 가장 큰 값이 맨 위에 와요. 그걸 <b>맨 끝 칸과 바꾸고</b>, 남은 나무에서 다시 내려요. 끝 칸부터 차례로 채워져요.</p>`,
         c:S=>{ const T=hsort(), s=at(S,T); return ctl(walk(S,T,420))+`<p>${ended(S,T)?`비교 <b>${s.n}번</b>, 바꾸기 ${s.s}번이에요. 힙 정렬은 어떤 줄이 와도 n log n 안쪽이고, 빈 줄도 필요 없어요.`:s.note||"재생을 눌러요. 먼저 아래층부터 내려서 힙을 만들어요."}</p>`; },
         r:`멀리 떨어진 칸을 자주 오가서, 실제 컴퓨터에서는 같은 n log n인 퀵 정렬보다 보통 느려요.`,
         scene:S=>{ const s=at(S,hsort()), t=tree(s.a.slice(0,s.size).map((v,j)=>({id:"h"+v,v,m:s.on.includes(j)?"sun":"white"})),j=>s.on.includes(j)&&s.on.includes(j-1>>1)), c=cells(s.a.map((v,j)=>({cid:"a"+v,v,m:j>=s.size?"green":s.on.includes(j)?"sun":"white"})));
           return {B:[...t.B,...c],W:t.W,L:s.size<8?[{...lab(c[7],"정렬된 칸",{tone:"ok"}),id:"ls"}]:[],V:[[-110,255,0],[spot(7).x,spot(7).y,0],[spot(6).x,spot(6).y,0],[spot(0).x,spot(0).y,40]]}; }},
        {n:"상위 k개",k:"직접 해보기",h:"높은 k개만 남기는 문턱",legend:"점수 1만 개는 씨앗으로 만든 수예요. 횟수는 실제로 센 값이에요.",
         b:`<p>점수 1만 개에서 <b>가장 높은 k개</b>만 알고 싶어요. 남긴 것 중 가장 낮은 점수를 힙 맨 위에 두고 <b>문턱</b>으로 써요.</p>`,
         c:S=>{ const r=RD[S.rd], x=topk(S.k,r); return ctl(range("남길 개수 k","k",S.k,1,10,1,S.k+"개","1개","10개")+range("읽은 점수","rd",S.rd,0,3,1,num(r)+"개","10개","1만 개"))+`<p>새 점수가 문턱 ${num(x.min)}보다 낮으면 <b>보고 바로 버려요</b>. 다 정렬하면 비교 ${num(sortC(r))}번, 힙은 ${num(x.c)}번이에요.</p>`; },
         r:`메모리에 k개만 두면 돼서, 끝없이 들어오는 기록에서도 상위 10개를 늘 알 수 있어요.`,
         scene:S=>{ const x=topk(S.k,RD[S.rd]), B=x.h.map((v,i)=>card("t"+i,X(i,10,54),0,v,{max:1e4,fs:14,m:i===x.h.length-1?"sun":"acc",w:46})); return {B,L:[lab(B.at(-1),`문턱 ${num(x.min)}`,{tone:"sun"})],V:[[-270,0,150],[270,0,0]]}; }},
        {n:"가운데 값",k:"직접 해보기",h:"두 힙으로 가운데를 바로 알아요",legend:"그림은 보기 쉽게 크기 순으로 놓았어요. 실제로는 두 힙의 맨 위만 바로 보여요.",
         b:`<p>수가 하나씩 들어올 때 <b>가운데 값</b>을 늘 알고 싶어요. 작은 절반은 큰 값이 위로 오는 힙, 큰 절반은 작은 값이 위로 오는 힙에 둬요.</p>`,
         c:S=>{ const x=med(S.mn); return ctl(act("add",S.mn<MS.length?`${MS[S.mn]} 넣기`:"다 넣었어요")+act("again","처음부터",1))+`<p>${S.mn<2?"수를 더 넣어 보세요.":`두 힙의 맨 위가 ${x.top[0]}${jo(x.top[0],"과","와")} ${x.top[1]}이에요. 가운데 값은 <b>${x.m}</b>${jo(x.m,"이에요","예요")}.`} 개수가 둘 넘게 차이 나면 맨 위 하나를 건너보내요.</p>`; },
         r:`넣을 때마다 log n번쯤 일하고, 가운데 값은 바로 읽어요. 응답 시간의 가운데 값을 실시간으로 볼 때 이런 생각을 써요.`,
         scene:S=>{ const x=med(S.mn), L0=x.lo.length, B=[...x.lo.map((v,i)=>card("m"+v,-36-(L0-1-i)*40,0,v,{max:100,m:i===L0-1?"acc":"white",up:i===L0-1?.5:0,w:34})),...x.hi.map((v,i)=>card("m"+v,36+i*40,0,v,{max:100,m:i===0?"violet":"white",up:i===0?.5:0,w:34}))], pl=part("pad","pl",-36-(L0-1)*20,0,{w:Math.max(56,L0*40+14),d:50,h:3}), pr=part("pad","pr",36+(x.hi.length-1)*20,0,{w:Math.max(56,x.hi.length*40+14),d:50,h:3});
           return {B:[pl,...(x.hi.length?[pr]:[]),...B],L:[under(pl,"작은 절반",{tone:"mute"}),...(x.hi.length?[under(pr,"큰 절반",{tone:"mute"})]:[]),{id:"md",x:0,y:0,z:160,dy:-20,text:`가운데 ${x.m}`,tone:"sun"}],V:[[-300,0,0],[300,0,0],[0,0,170]]}; }},
        {n:"한꺼번에",k:"직접 해보기",h:"아래부터 내리면 n에 비례해요",legend:"층마다 실제로 센 비교 횟수예요. 막대는 가장 큰 값에 맞춘 높이예요.",
         b:`<p>절반이 넘는 칸은 잎이라 내려갈 곳이 없어요. 그래서 <b>아래층부터 내리면</b> 대부분 거의 일하지 않아요. 하나씩 넣기와 견줘요.</p>`,
         c:S=>{ const b=build(S.bn,S.bi); return ctl(range("블록 수","bn",S.bn,0,4,1,num(b.n)+"개","15개","13만 개")+picks("넣는 줄","bi",["작은 순서대로","섞인 줄"],S.bi))+`<p>하나씩 넣으면 ${num(b.c1)}번, 아래부터 내리면 <b>${num(b.c2)}번</b>이에요. 아래부터는 n의 ${num1(b.c2/b.n)}배라 n에 비례해요.</p>`; },
         r:`작은 순서로 넣으면 새 값이 매번 맨 위까지 올라가요. 가장 붐비는 아래층이 가장 멀리 가요.`,
         scene:S=>{ const b=build(S.bn,S.bi), L=b.up.length, mx=Math.max(...b.up,...b.dn), sp=Math.min(120,640/L), B=[]; for(let d=0;d<L;d++){ const x=X(d,L,sp); B.push(part("bar","bu"+d,x-sp*.2,0,{w:sp*.36,d:56,h:Math.max(3,b.up[d]/mx*200),m:"steel",grow:1,delay:d*25}),part("bar","bd"+d,x+sp*.2,0,{w:sp*.36,d:56,h:Math.max(3,b.dn[d]/mx*200),m:"acc",grow:1,delay:d*25})); }
           return {B,L:[above(B[2*L-2],"하나씩",{tone:"mute"}),{...above(B[2*L-1],"아래부터",{tone:"sun"}),dy:-56},{id:"lr",x:X(0,L,sp),y:30,z:0,dy:40,text:"맨 위층",tone:"mute"},{id:"lb",x:X(L-1,L,sp),y:30,z:0,dy:40,text:"맨 아래층",tone:"mute"}],V:[[-330,0,0],[330,0,230]]}; }}
      ]};
  })();

  /* ═════════ 견주지 않고 세우기 ═════════ */
  const COUNT=(()=>{
    const STAR=rand(14,15,1,5);
    const cnt=memo(()=>{ const T=[], bins=seq(5,()=>[]), out=[]; let w=0; const snap=(i,note,hot=-1)=>T.push({i,bins:bins.map(b=>[...b]),out:[...out],w,note,hot});
      snap(0,""); STAR.forEach((v,i)=>{ bins[v-1].push(i); w++; snap(i+1,`별 ${v}개예요. ${v}번 통에 하나 더`,v-1); });
      for(let k=0;k<5;k++){ const c=bins[k].length; out.push(...bins[k]); w+=c; bins[k]=[]; snap(14,c?`${k+1}번 통에서 ${c}개를 꺼내 줄 끝에 이어요`:`${k+1}번 통은 비었어요`,k); }
      snap(14,"done"); return T; });
    const R3=(()=>{ const r=rng(33), s=new Set(); while(s.size<10) s.add(100+Math.floor(r()*900)); return [...s]; })(), PL=["일","십","백"];
    const rad=memo(()=>{ let cur=[...R3]; const T=[]; let w=0; const snap=(d,row,bins,note,hot=-1)=>T.push({d,row:[...row],bins:bins.map(b=>[...b]),w,note,hot});
      snap(0,cur,seq(10,()=>[]),"");
      for(let d=0;d<3;d++){ const bins=seq(10,()=>[]), row=[...cur], p=10**d; while(row.length){ const v=row.shift(), k=Math.floor(v/p)%10; bins[k].push(v); w++; snap(d,row,bins,`${v}의 ${PL[d]}의 자리는 ${k}. ${k}번 통으로`,k); }
        cur=bins.flat(); w+=cur.length; snap(d,cur,seq(10,()=>[]),`0번 통부터 차례로 모았어요. ${PL[d]}의 자리 순서예요`); }
      snap(2,cur,seq(10,()=>[]),"done"); return T; });
    const buck=memo(sk=>{ const r=rng(sk?31:30), a=seq(24,()=>sk?Math.floor(Math.pow(r(),3)*100):Math.floor(r()*100)), bins=seq(10,()=>[]); a.forEach(v=>bins[Math.floor(v/10)].push(v)); let c=0;
      const ins=b=>{ for(let j=1;j<b.length;j++){ const v=b[j]; let i=j; while(i>0){ c++; if(b[i-1]>v){ b[i]=b[i-1]; i--; } else break; } b[i]=v; } };
      bins.forEach(ins); const cb=c; c=0; ins([...a]); return {bins,cb,ca:c,big:Math.max(...bins.map(b=>b.length))}; });
    const LN=[3,4,5,8,10,16,100,1000], l2f=n=>{ let s=0; for(let k=2;k<=n;k++) s+=lg(k); return s; }, mWorst=n=>{ const L=Math.ceil(lg(n)); return n*L-2**L+1; };
    const factT=n=>{ if(n<=16){ let f=1; for(let k=2;k<=n;k++) f*=k; return num(f); } const e=l2f(n)*Math.log10(2); return `약 10의 ${num(Math.floor(e))}제곱`; };
    const mReal=memo(n=>mergeCount(shuf(seq(n,i=>i+1),1000+n)).c);
    const USE=[["시험 점수","0~100점",101,3],["우편번호","5자리",1e5,5],["전화번호","11자리",1e11,11],["키","0.1cm까지",3001,4]], NP=1e6;
    const useW=k=>{ const [,,K,d]=USE[k]; return [2*NP+K,d*(2*NP+10),NP*lg(NP)]; };
    const WD=["바다","나무","가방","바람","나비","가지","사과","바늘","가게","나라"], HEAD=["가","나","바","사"];
    const wcmp=(a,b,k)=>{ for(let i=0;i<Math.max(a.length,b.length);i++){ k.c++; if(a[i]!==b[i]) return (a[i]||"")<(b[i]||"")?-1:1; } return 0; };
    const wordT=memo(()=>{ const T=[], bins=HEAD.map(()=>[]); let row=[...WD], look=0, c2=0; const snap=(note,hot=-1)=>T.push({row:[...row],bins:bins.map(b=>[...b]),look,c2,note,hot});
      snap("");
      while(row.length){ const w=row.shift(), k=HEAD.indexOf(w[0]); bins[k].push(w); look++; snap(`‘${w}’의 첫 글자는 ‘${w[0]}’. ${w[0]} 칸으로`,k); }
      bins.forEach((b,k)=>{ for(let j=1;j<b.length;j++){ const v=b[j]; let i=j; while(i>0){ c2++; if(b[i-1][1]>v[1]){ b[i]=b[i-1]; i--; } else break; } b[i]=v; } snap(b.length>1?`${HEAD[k]} 칸 안에서 둘째 글자로 세웠어요`:`${HEAD[k]} 칸은 하나뿐이라 그대로예요`,k); });
      row=bins.flat(); bins.forEach(b=>b.length=0); snap("done"); return T; });
    const wordMerge=memo(()=>{ const k={c:0,n:0}; const go=x=>{ if(x.length<2) return x; const h=x.length>>1, l=go(x.slice(0,h)), r=go(x.slice(h)), o=[]; let i=0, j=0; while(i<l.length&&j<r.length){ k.n++; o.push(wcmp(r[j],l[i],k)<0?r[j++]:l[i++]); } return o.concat(l.slice(i),r.slice(j)); }; go(WD); return k; });
    const RN=[10,100,1000,10000,100000], ALG=["삽입","병합","퀵","힙","세기","기수"];
    const race=memo((k,wide)=>{ const n=RN[k], K=wide?1000001:100, a=rand(n,70+k,0,K-1), m=mergeCount(a), q=quickCount(a,2,5), h=heapCount(a); return [insWork(a),m.c+m.m,q.c+q.m,h.c+h.s,2*n+K,String(K-1).length*(2*n+10)]; });
    const bins=(k0,n,sp,y,f)=>seq(n,k=>part("binO","bn"+k,X(k,n,sp),y,f(k)));
    return {id:"counting",title:"견주지 않고 세우기",sub:"값의 가짓수가 적으면 비교하지 않고 세기만 해도 줄을 세울 수 있어요.",legend:"실제로 정렬을 돌려 센 값이에요.",key:"계수 정렬 counting sort 기수 정렬 radix 버킷 정렬 비교 정렬의 하한",
      init:()=>({step:0,t:0,sk:0,ln:0,use:0,rn:2,rk:0}),
      enter:S=>{ S.t=0; }, changed,
      acts:{run:runner(S=>S.step===0?cnt():S.step===1?rad():wordT())},
      goals:[["세어서 줄 세우기",0],["자릿수마다 나눠 담기",1],["통에 나눠 담기",2],["비교 정렬의 한계",3],["세기를 쓸 수 있는 때",4],["글자를 사전 순으로",5],["크기별로 겨루기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const x=at(S,cnt()); return [["비교","0번",0],["세기와 쓰기",x.w+"번",1]]; }
        if(s===1){ const x=at(S,rad()); return [["지금 자리",PL[x.d]+"의 자리",1],["옮기기",x.w+"번",0],["비교","0번",0]]; }
        if(s===2){ const b=buck(S.sk); return [["통 안에서 비교",b.cb+"번",1],["통 없이 삽입 정렬",b.ca+"번",0]]; }
        if(s===3){ const n=LN[S.ln]; return [["늘어놓는 방법",factT(n)+"가지",0],["적어도",num(Math.ceil(l2f(n)))+"번",1]]; }
        if(s===4){ const K=USE[S.use][2]; return [["셀 칸",big(K)+"칸",0],["칸 메모리",K*4<1e3?K*4+"바이트":bytes(K*4),1]]; }
        if(s===5){ const x=at(S,wordT()); return [["첫 글자 보기",x.look+"번",0],["둘째 글자 비교",x.c2+"번",1],["비교로만 하면",`글자 ${wordMerge().c}번`,0]]; }
        const v=race(S.rn,S.rk), b=v.indexOf(Math.min(...v)); return [["블록",num(RN[S.rn])+"개",0],["가장 적게",ALG[b],1]]; },
      steps:[
        {n:"세어서",k:"직접 해보기",h:"별점마다 몇 개인지 세요",
         b:`<p>별점은 1부터 5까지뿐이에요. 별점마다 통을 두고 <b>몇 개인지 세면</b>, 통 순서대로 꺼내기만 하면 끝나요. 이걸 <b>세기 정렬</b>이라고 해요.</p>`,
         c:S=>{ const T=cnt(), s=at(S,T); return ctl(walk(S,T,420))+`<p>${ended(S,T)?"한 번도 비교하지 않았어요. 14개를 세고, 14개를 쓰고, 통 5개를 한 번 훑었어요.":s.note||"재생을 눌러요. 별점을 하나씩 보고 맞는 통에 넣어요."}</p>`; },
         r:`숫자만 줄 세운다면 통마다 개수만 적어도 돼요. 이름이 붙은 기록이라면 같은 통 안에서는 들어온 순서대로 꺼내요.`,
         scene:S=>{ const s=at(S,cnt()), rowB=s.i<14?STAR.map((v,i)=>i>=s.i?card("s"+i,X(i,14,42),-150,v,{max:5,H:90,w:34,d:28,m:"white"}):null).filter(Boolean):s.out.map((i,p)=>card("s"+i,X(p,14,42),-150,STAR[i],{max:5,H:90,w:34,d:28,m:"green"})), B=bins(0,5,110,70,k=>({v:s.bins[k].map(i=>STAR[i]),cap:6,h:126,w:70,d:70,no:k+1,hot:k===s.hot?s.bins[k].length-1:-1,m:"sun"}));
           return {B:[...rowB,...B],L:B.map((b,k)=>({id:"cn"+k,x:b.x+b.w/2,y:b.y+b.d/2,z:b.h,dy:-24,text:`${k+1}점 ${s.bins[k].length}개`,tone:k===s.hot?"sun":"mute"})),V:[[-310,-150,90],[300,-150,0],[-260,70,0],[260,70,130]]}; }},
        {n:"자릿수",k:"직접 해보기",h:"일의 자리부터 통에 나눠 담아요",
         b:`<p>세 자리 수를 <b>일의 자리</b>로 통에 나눠 담고, 0번 통부터 모아요. 이어서 십의 자리, 백의 자리로 되풀이해요. 이걸 <b>기수 정렬</b>이라고 해요.</p>`,
         c:S=>{ const T=rad(), s=at(S,T); return ctl(walk(S,T,380))+`<p>${ended(S,T)?"세 번 나눠 담았더니 줄이 섰어요. 같은 통 안에서는 <b>먼저 온 것이 먼저</b> 나와서, 앞에서 맞춘 순서가 지켜져요.":s.note||"재생을 눌러요. 통 번호는 지금 보는 자리의 숫자예요."}</p>`; },
         r:`자릿수가 d개면 d번만 훑어요. 컴퓨터는 흔히 한 번에 8비트씩, 통 256개로 나눠요.`,
         scene:S=>{ const s=at(S,rad()), R=s.row.map((v,p)=>card("r"+v,X(p,10,58),-150,v,{max:999,H:120,w:50,d:30,m:"white"})), B=bins(0,10,62,80,k=>({v:s.bins[k],cap:4,h:104,w:52,d:52,no:k,hot:k===s.hot?s.bins[k].length-1:-1}));
           return {B:[...R,...B],L:[{id:"pl",x:X(0,10,62),y:80,z:104,dy:-30,text:`${PL[s.d]}의 자리 통`,tone:"sun"}],V:[[-300,-150,120],[300,-150,0],[-310,80,0],[310,80,104]]}; }},
        {n:"통에 나눠",k:"직접 해보기",h:"고르게 퍼져 있으면 통마다 몇 개뿐",
         b:`<p>0~99점 24개를 십의 자리로 <b>10개 통</b>에 나눠 담고, 통마다 작게 정렬해서 이어 붙여요. 이걸 <b>버킷 정렬</b>이라고 해요.</p>`,
         c:S=>{ const b=buck(S.sk); return ctl(picks("점수 모양","sk",["고르게 퍼짐","낮은 쪽에 몰림"],S.sk))+`<p>${S.sk?`한 통에 ${b.big}개가 몰렸어요. 그 통 안에서 다시 오래 걸려요.`:"통마다 두세 개뿐이라 통 안 정렬이 금방 끝나요."} 통 안 비교는 모두 <b>${b.cb}번</b>, 통 없이 삽입 정렬하면 ${b.ca}번이에요.</p>`; },
         r:`값이 어떻게 퍼져 있는지 알 때 잘 맞아요. 몰릴 것 같으면 통의 경계를 실제 값에 맞춰 나눠요.`,
         scene:S=>{ const b=buck(S.sk), mx=Math.max(4,b.big), B=bins(0,10,64,0,k=>({v:b.bins[k].map(v=>mx<=6?v:""),cap:mx,h:150,w:52,d:52,no:k*10,m:b.bins[k].length>6?"bad":"white"}));
           const k0=b.bins.findIndex(x=>x.length===b.big), bb=B[k0]; return {B,L:[{id:"bc",x:bb.x+bb.w/2,y:bb.y+bb.d/2,z:150,dy:-26,text:`가장 많은 통 ${b.big}개`,tone:b.big>6?"bad":"sun"}],V:[[-320,0,200],[320,0,0]]}; }},
        {n:"견주기의 벽",k:"직접 해보기",h:"비교만 하면 넘을 수 없는 벽",
         b:`<p>비교는 ‘a가 b보다 작나요?’ 같은 <b>예, 아니오</b> 질문이에요. 질문 k번으로 가를 수 있는 경우는 많아야 2<sup>k</sup>가지예요.</p>`,
         c:S=>{ const n=LN[S.ln], q=Math.ceil(l2f(n)); return ctl(range("블록 수","ln",S.ln,0,7,1,num(n)+"개","3개","1,000개"))+`<p>${num(n)}개를 늘어놓는 방법은 ${factT(n)}가지예요. 질문 하나는 가짓수를 많아야 반으로 줄이니, 어떤 비교 정렬도 최악에는 <b>${num(q)}번</b>은 물어야 해요.</p>`; },
         r:`그래서 비교만 쓰는 정렬은 n log n보다 크게 빨라질 수 없어요. 세기와 기수 정렬은 비교를 안 해서 이 벽을 비켜 가요.`,
         scene:S=>{ const n=LN[S.ln], v=[Math.ceil(l2f(n)),mReal(n),mWorst(n)], mx=Math.max(...v), T=["꼭 필요한 질문","병합 정렬 실제","병합 정렬 최악"], B=v.map((c,i)=>part("bar","lb"+i,-190+i*190,0,{w:90,d:90,h:Math.max(4,c/mx*200),m:["sun","acc","steel"][i],grow:1,delay:i*60})); return {B,L:B.map((b,i)=>above(b,`${T[i]} ${num(v[i])}`,{tone:i?"mute":"sun"}))}; }},
        {n:"쓸 때",k:"직접 해보기",h:"값의 가짓수가 적을 때만 빨라요",legend:"100만 개를 줄 세울 때 세기, 쓰기, 비교를 모두 한 걸음으로 센 어림값이에요. 높이는 10배마다 같은 만큼 커져요.",
         b:`<p>100만 명을 줄 세워요. 세기 정렬은 <b>값의 가짓수만큼 칸</b>이 필요해요. 칸이 너무 많으면 자릿수로 나눠요.</p>`,
         c:S=>{ const w=useW(S.use); return ctl(picks("무엇을 줄 세울까요?","use",USE.map(u=>`${u[0]} (${u[1]})`),S.use))+`<p>${[`점수는 101가지뿐이라 세기 정렬이 <b>가장 빨라요</b>.`,`칸이 10만 개(${bytes(4e5)})라 세기 정렬도 괜찮아요.`,`칸이 1,000억 개, ${bytes(4e11)}나 필요해서 세기는 못 써요. <b>자릿수로 나누면</b> 돼요.`,`소수는 그대로 셀 수 없어요. 0.1cm 단위 정수로 바꾸면 <b>3,001칸</b>이면 돼요.`][S.use]} 비교 정렬은 약 ${big(w[2])} 걸음이에요.</p>`; },
         scene:S=>{ const w=useW(S.use), T=["세기","기수","비교 정렬"], mn=Math.min(...w), B=w.map((c,i)=>part("bar","ub"+i,-190+i*190,0,{w:90,d:90,h:logH(c,5.5,70),m:c===mn?"acc":c>1e9?"bad":"steel",grow:1,delay:i*60})); return {B,L:B.map((b,i)=>above(b,`${T[i]} ${big(w[i])}`,{tone:w[i]===mn?"ok":w[i]>1e9?"bad":"mute"}))}; }},
        {n:"글자",k:"직접 해보기",h:"사전 순서도 앞 글자부터 나눠요",
         b:`<p>사전은 <b>첫 글자</b>로 먼저 나누고, 같은 칸 안에서 둘째 글자를 봐요. 컴퓨터도 앞 글자부터 나눠서 줄을 세울 수 있어요.</p>`,
         c:S=>{ const T=wordT(), s=at(S,T); return ctl(walk(S,T,520))+`<p>${ended(S,T)?`첫 글자 보기 10번, 둘째 글자 비교 <b>${s.c2}번</b>으로 끝났어요. 낱말끼리 비교만 하면 글자를 ${wordMerge().c}번 견줘요.`:s.note||"재생을 눌러요. 첫 글자가 같은 낱말끼리 모여요."}</p>`; },
         r:`한글 글자에는 가나다 순서대로 번호가 매겨져 있어요. 그래서 컴퓨터는 글자 번호를 견줘 사전 순서를 정해요.`,
         scene:S=>{ const s=at(S,wordT()), R=s.row.map((w,p)=>card("w"+w,X(p,10,62),-150,1,{max:1,H:46,w:56,d:30,text:w,fs:17,m:ended(S,wordT())?"green":"white"})), B=bins(0,4,150,70,k=>({v:s.bins[k],cap:3,h:110,w:92,d:70,no:HEAD[k],hot:k===s.hot?s.bins[k].length-1:-1,m:"white"}));
           return {B:[...R,...B],L:[],V:[[-330,-150,46],[330,-150,0],[-300,70,0],[300,70,110]]}; }},
        {n:"겨루기",k:"직접 해보기",h:"개수를 늘리며 실제로 세어 봐요",legend:"비교, 옮기기, 세기를 모두 한 걸음으로 센 값이에요. 높이는 10배마다 같은 만큼 커져요.",
         b:`<p>여섯 방법을 같은 블록으로 돌려 <b>비교와 옮기기를 모두</b> 세어요. 블록 수와 값의 범위를 바꿔 보세요.</p>`,
         c:S=>{ const v=race(S.rn,S.rk), b=v.indexOf(Math.min(...v)); return ctl(range("블록 수","rn",S.rn,0,4,1,num(RN[S.rn])+"개","10개","10만 개")+picks("값의 범위","rk",["0~99","0~100만"],S.rk))+`<p>가장 적게 일한 건 <b>${ALG[b]} 정렬</b>이에요. ${S.rk&&S.rn<4?"값의 범위가 넓으면 세기 정렬은 칸 100만 개를 훑느라 손해예요.":S.rn>=3?`삽입 정렬은 ${big(v[0])} 걸음으로 가장 많아요.`:"블록이 적을 때는 방법 사이의 차이가 작아요."}</p>`; },
         r:`걸음 수가 같아도 실제 빠르기는 메모리를 읽는 모양에 따라 달라요. 그래서 라이브러리를 만들 때는 시간을 직접 재 보고 골라요.`,
         scene:S=>{ const v=race(S.rn,S.rk), mn=Math.min(...v), B=v.map((c,i)=>part("bar","rb"+i,X(i,6,108),0,{w:64,d:64,h:logH(c,0.6,30),m:c===mn?"acc":i>=4?"sun":"steel",grow:1,delay:i*50})); return {B,L:B.map((b,i)=>under(b,`${ALG[i]} ${big(v[i])}`,{tone:v[i]===mn?"ok":"mute"})),V:[[-330,0,0],[330,0,220]]}; }}
      ]};
  })();

  return [MERGE,QUICK,HEAPS,COUNT];
})();
