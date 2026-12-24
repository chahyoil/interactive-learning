/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
const EXAMPLE="숫자와 확률은 설명을 위해 만든 예시예요.";

/* ═════════ 1. 다음 단어가 정해지기까지 ═════════ */
const L1=(()=>{
  const TOK=[{t:"오늘",id:4821,w:78},{t:"아침",id:9377,w:78,sp:1},{t:"하늘",id:2650,w:78,sp:1},{t:"이",id:113,w:50},{t:"정말",id:7042,w:78,sp:1}];
  // 어텐션: 각 토큰이 앞쪽 토큰과 자기 자신을 얼마나 보는지 (행의 합 = 1)
  const ATT=[[1],[.55,.45],[.2,.45,.35],[.05,.1,.7,.15],[.08,.17,.45,.1,.2]];
  const CAND=[[["맑다",2.2],["파랗다",1.7],["예쁘다",1.3],["흐리다",.4],["높다",.2]],[[".",2.4],["!",1.3],["…",.3]]];
  const LAYERS=6, DIMS=4;
  const val=(i,j,k)=>{ const v=Math.sin((k+1)*127.1+i*311.7+j*74.7)*43758.5453; return 10+50*(v-Math.floor(v)); };
  const tokens=S=>[...TOK,...S.out.map(t=>({t,w:t.length>2?96:t.length>1?78:46,tone:"sun"}))];
  const sentence=S=>TOK.map(t=>(t.sp?" ":"")+t.t).join("")+S.out.map(t=>(t.length>1?" ":"")+`<mark>${t}</mark>`).join("");
  const round=S=>Math.min(S.out.length,2);
  const line=(S,o)=>row(tokens(S),o);
  const vec=(r,k,unit=1)=>r.flatMap((b,i)=>bars(b,Array.from({length:DIMS},(_,j)=>val(i,j,k)),{unit,delay:i*50}));
  const probs=(S,n)=>softmax(CAND[n].map(c=>c[1]),S.temp);
  function choose(S,n){
    const r=line(S,{gap:12,y:-185,h:40}), e=r.at(-1); if(S.step===6) e.tone="sun";
    const p=podium(CAND[n].map(c=>c[0]),probs(S,n),{right:e.x+e.w/2,id:"c"+n});
    return {B:[...r,...p.B],L:p.L,W:[[[e.x+e.w/2,e.y+e.d+6,2],[e.x+e.w/2,44,2]]]};
  }
  return {id:"next-word",title:"다음 단어가 정해지기까지",sub:"문장 하나가 LLM에 들어가 다음 단어로 나오는 길을 따라가요.",legend:EXAMPLE,
    init:()=>({step:0,sel:4,layer:3,temp:1,out:[],last:null}),
    enter:S=>{ if(S.step<7){ S.out=[]; S.last=null; } },
    acts:{pick:S=>{ const p=probs(S,round(S)), i=pickBy(p), t=CAND[round(S)][i][0]; S.last={t,p:p[i]}; S.out.push(t); }, reset:S=>{ S.out=[]; S.last=null; }},
    goals:[["LLM이 한 번에 하는 일",0],["토큰과 토큰 번호",2],["임베딩: 뜻을 담은 숫자",3],["어텐션과 층",5],["온도에 따라 답이 달라지는 이유",7]],
    hud:S=>{ const s=S.step, n=s===7?round(S):0, c=s>5&&CAND[n], p=c&&probs(S,n), i=p&&argmax(p);
      return [["토큰",s>0?(s<6?TOK.length:tokens(S).length)+"개":"–",s===1],["토큰당 숫자",s>2?DIMS+"개":"–",s===3],["지나온 층",s>5?`${LAYERS}층`:s===5?`${S.layer}층`:"–",s===5],["1등 후보",s>5?(c?`${show(c[i][0])} ${pct(p[i])}`:"끝"):"–",s===6]]; },
    steps:[
      {n:"문장 넣기",k:"개념",h:"LLM이 하는 일은 하나예요",
       b:`<p>LLM은 글을 받으면 <b>바로 다음에 올 조각 하나</b>를 맞혀요. 긴 답변도 이 일을 수백 번 되풀이해서 만들어요.</p><p>‘오늘 아침 하늘이 정말’을 넣고, 상자 안에서 무슨 일이 벌어지는지 따라가 봐요.</p>`,
       scene:S=>{ const r=line(S,{gap:0,x:-150}), e=r.at(-1), m=e.x+e.w+70;
         return {B:[...r,{id:"llm",x:m,y:-65,z:0,w:130,d:130,h:120,tone:"dark",face:"LLM",fs:34},{id:"q",x:m+200,y:-27,z:0,w:78,d:54,h:46,tone:"ghost",face:"?",fs:26}],
           W:[[[e.x+e.w+8,0,4],[m-6,0,4]],[[m+138,0,4],[m+192,0,4]]],L:[{id:"in",x:r[2].x+20,y:0,z:46,dy:-60,text:"들어가는 문장"},{id:"outp",x:m+239,y:0,z:46,dy:-44,text:"다음 단어는?",tone:"sun"}]}; }},
      {n:"쪼개기",k:"원리",h:"문장을 토큰으로 쪼개요",
       b:`<p>모델은 글을 통째로 읽지 않고 <b>토큰</b>이라는 조각으로 나눠요. 단어 하나가 토큰 하나일 때도 있고, 더 잘게 나뉠 때도 있어요.</p><p>여기서는 ‘하늘이’가 ‘하늘’과 ‘이’로 나뉘었어요.</p>`,
       r:`어디서 나뉘는지는 모델마다 달라요. 자주 쓰는 조각일수록 한 덩어리로 남아요.`,
       scene:S=>{ const r=line(S,{gap:22}); return {B:r,L:r.map((b,i)=>above(b,`토큰 ${i+1}`,{tone:"mute"}))}; }},
      {n:"번호 붙이기",k:"원리",h:"토큰마다 번호가 있어요",
       b:`<p>컴퓨터는 글자 대신 숫자를 다뤄요. 모델은 <b>토큰 사전</b>을 갖고 있어서, 조각마다 정해진 번호로 바꿔요.</p><p>번호는 사전의 쪽수 같은 거예요. 크다고 더 중요하다는 뜻은 아니에요.</p>`,
       r:`GPT-2의 사전에는 토큰이 50,257개 들어 있어요.`,
       scene:S=>{ const r=line(S,{gap:22}); return {B:[...r,...r.map((b,i)=>({id:"num"+i,x:b.x,y:62,z:0,w:b.w,d:50,h:9,tone:"sun",top:String(TOK[i].id),delay:i*80}))],W:r.map(b=>[[b.x+b.w/2,30,2],[b.x+b.w/2,58,2]])}; }},
      {n:"의미 담기",k:"개념",h:"번호를 숫자 묶음으로 바꿔요",
       b:`<p>번호만으로는 뜻을 알 수 없어요. 그래서 토큰마다 여러 숫자로 된 묶음, <b>임베딩</b>을 꺼내 와요. 그림에서는 막대 높이가 숫자예요.</p><p>뜻이 비슷한 토큰은 막대 모양도 비슷해지도록 학습돼 있어요.</p>`,
       r:`그림은 숫자 4개지만, 가장 작은 GPT-2도 토큰 하나에 768개를 써요.`,
       scene:S=>{ const r=line(S,{gap:22}); return {B:[...r,...vec(r,0)],L:[{id:"vec",x:r[2].x+39,y:0,z:130,dy:-34,text:"막대 4개 = 숫자 4개"}]}; }},
      {n:"서로 보기",k:"직접 해보기",h:"앞의 토큰을 돌아봐요",
       b:`<p>토큰은 혼자서는 문맥을 몰라요. <b>어텐션</b>은 각 토큰이 앞의 어떤 토큰을 얼마나 참고할지 정해요. 선이 굵을수록 많이 봐요.</p>`,
       c:S=>ctl(picks("누가 돌아볼까요?","sel",TOK.map(t=>t.t),S.sel))+`<p>${["첫 토큰이라 볼 수 있는 게 자기뿐이에요. 뒤쪽 토큰은 아직 볼 수 없어요.","앞에 있는 ‘오늘’과 자기 자신만 볼 수 있어요.","어떤 하늘인지 알려 주는 ‘아침’을 많이 봐요.","무엇에 붙은 ‘이’인지 알아야 해서 ‘하늘’을 가장 많이 봐요.","무엇이 ‘정말’ 어떻다는 건지 알려면 ‘하늘’이 중요해요."][S.sel]}</p>`,
       scene:S=>{ const r=line(S,{gap:22}); r.forEach((b,i)=>{ b.hit=["sel",i]; b.tone=i===S.sel?"sun":""; });
         return {B:[...r,...vec(r,0,.45)],A:ATT[S.sel].map((w,i)=>({id:"a"+i,from:"tok"+S.sel,to:"tok"+i,w})).filter((_,i)=>i!==S.sel),L:ATT[S.sel].map((w,i)=>above(r[i],pct(w),{z:r[i].h+30,dy:-24,tone:i===S.sel?"sun":""}))}; }},
      {n:"층 쌓기",k:"직접 해보기",h:"같은 과정을 층층이 반복해요",
       b:`<p>어텐션으로 정보를 모으고 다듬는 과정이 <b>층</b> 하나예요. 한 층을 지날 때마다 숫자 묶음이 바뀌면서 문맥이 더 담겨요.</p>`,
       c:S=>ctl(range("지나온 층","layer",S.layer,1,LAYERS,1,`${S.layer} / ${LAYERS}`,"처음","마지막"))+`<p>층을 옮기며 막대 높이가 바뀌는 걸 보세요. 토큰은 그대로인데 담긴 숫자가 달라져요.</p>`,
       r:`가장 작은 GPT-2는 12층이에요. 큰 모델은 수십 층이 넘어요.`,
       scene:S=>{ const top=S.layer*30, r=line(S,{gap:22,z:top,h:34}), x=r[0].x-22, w=r.at(-1).x+r.at(-1).w+22-x;
         return {B:[...Array.from({length:S.layer},(_,k)=>({id:"layer"+k,x,y:-60,z:k*30,w,d:120,h:13,tone:k===S.layer-1?"acc":"dark",delay:k*70})),...r,...vec(r,S.layer,.7)],L:[{id:"lay",x:x+w,y:60,z:top-18,dy:30,text:`${S.layer}번째 층`}]}; }},
      {n:"확률 매기기",k:"직접 해보기",h:"다음 후보에 확률을 매겨요",
       b:`<p>마지막 토큰 ‘정말’에 모인 숫자로 사전의 <b>모든 토큰</b>에 점수를 주고, 합이 100%인 확률로 바꿔요. 여기서는 후보 5개만 볼게요.</p>`,
       c:S=>ctl(range("온도 (temperature)","temp",S.temp,.2,2,.1,S.temp.toFixed(1),"뻔하게","다양하게"))+`<p>${S.temp<.6?"온도가 낮을수록 1등에게 확률이 몰려서 같은 단어가 더 자주 나와요.":S.temp>1.4?"온도가 높으면 확률이 고르게 퍼져서 뜻밖의 단어도 나와요.":"온도를 양쪽 끝으로 움직여 보세요. 점수는 그대로인데 확률의 차이가 달라져요."}</p>`,
       scene:S=>choose(S,0)},
      {n:"뽑아 붙이기",k:"직접 해보기",h:"하나 뽑아 붙이고, 또 반복해요",
       b:`<p>확률에 따라 토큰 하나를 뽑아 문장 끝에 붙여요. 그리고 <b>길어진 문장을 바탕으로</b> 다음 토큰을 또 맞혀요.</p>`,
       c:S=>ctl(`<p class="sentence">${sentence(S)}</p>${round(S)<2?act("pick","다음 토큰 뽑기"):act("reset","처음부터 다시 뽑기")}`)+(S.last?`<p>‘${S.last.t}’ 토큰이 <b>${pct(S.last.p)}</b> 확률로 뽑혔어요. ${round(S)<2?"이제 문장이 길어져서 후보도 새로 바뀌었어요.":"문장 하나가 끝났으니 여기서 멈출게요."}</p>`:`<p>여러 번 뽑아 보세요. 1등이 아닌 단어가 나올 때도 있어요. 같은 질문에 답이 매번 조금씩 다른 이유예요.</p>`),
       r:`앞부분의 계산 결과는 저장해 두고 새 토큰만 더 계산해요. 답을 다 쓰면 ‘끝’을 뜻하는 특별한 토큰을 내고 멈춰요.`,
       scene:S=>{ if(round(S)<2) return choose(S,round(S)); const r=line(S,{gap:12,y:-185,h:40}); return {B:r,L:[above(r.at(-1),"끝! 여기서 멈춰요",{tone:"sun",dy:-40})]}; }}
    ]};
})();

/* ═════════ 2. 토큰 사전 만들기 (BPE를 실제로 계산) ═════════ */
const L2=(()=>{
  const CORPUS=[["하늘이",5],["하늘은",4],["마늘은",2],["마늘이",1],["바늘이",1]], MERGES=[];
  const split=(word,m)=>{ let a=[...word]; for(const [l,r] of MERGES.slice(0,m)) for(let i=0;i<a.length-1;i++) if(a[i]===l&&a[i+1]===r) a.splice(i,2,l+r); return a; };
  const pairs=m=>{ const n=new Map(); for(const [w,c] of CORPUS){ const a=split(w,m); for(let i=0;i<a.length-1;i++){ const k=a[i]+"+"+a[i+1]; n.set(k,(n.get(k)||0)+c); } } return [...n].sort((a,b)=>b[1]-a[1]); };
  for(let i=0;i<5;i++) MERGES.push(pairs(i)[0][0].split("+"));
  const MAX=MERGES.length, CHARS=[...new Set(CORPUS.flatMap(([w])=>[...w]))], DICT=[...CHARS,...MERGES.map(m=>m.join(""))];
  const pieces=m=>CORPUS.reduce((a,[w,c])=>a+split(w,m).length*c,0);
  const TRY=["하늘이","마늘은","바늘은","하마"];
  function corpus(m,y0){
    const B=[], L=[];
    CORPUS.forEach(([w,c],r)=>{ const a=split(w,m), total=3*54+(a.length-1)*16; let x=-total/2, k=0, y=y0+r*64;
      B.push({id:"n"+r,x:-190,y,z:0,w:54,d:44,h:6,top:`${c}번`,ts:17,tone:"ghost",delay:r*60});
      a.forEach((t,i)=>{ for(const ch of t){ B.push({id:`s${r}_${k++}`,x,y,z:0,w:54,d:44,h:20,top:ch,ts:24,tone:t.length>1?(m&&t===MERGES[m-1].join("")?"acc":"sun"):"",delay:r*60+k*20}); x+=54; } x+=16; }); });
    return {B,L};
  }
  function count(m){
    const c=corpus(m,-210), top=pairs(m).slice(0,4);
    top.forEach(([k,n],i)=>{ const b={id:"pr_"+k,x:-210+i*112,y:192,z:0,w:78,d:58,h:8+n*8,tone:i===0?"acc":"",grow:1,delay:i*60}; c.B.push(b); c.L.push(above(b,`${k} ${n}번`,{tone:i===0?"":"mute"})); });
    return c;
  }
  const at=S=>S.step<3?0:S.step===3?S.m:MAX;
  return {id:"tokenizer",title:"토큰 사전 만들기",sub:"자주 붙어 나오는 글자를 합치면서 토큰 사전을 직접 만들어 봐요.",legend:"작은 예시 글로 실제 계산한 값이에요.",
    init:()=>({step:0,m:0,w:2}), enter:S=>{ if(S.step<3) S.m=0; },
    acts:{merge:S=>{ S.m++; }, reset:S=>{ S.m=0; }},
    goals:[["글자와 단어 사이의 조각",0],["자주 붙는 짝 찾기",2],["합치며 사전 키우기",3],["처음 본 단어도 읽는 이유",5]],
    hud:S=>S.step===0?[["글자로 나누면","5조각",0],["띄어쓰기로 나누면","2조각",0]]:S.step===5?[["사전 크기",DICT.length+"개",0],["나뉜 조각",split(TRY[S.w],MAX).length+"개",1]]:[["사전 크기",CHARS.length+at(S)+"개",S.step>=3],["합친 횟수",at(S)+"번",S.step===3],["글 전체 조각",pieces(at(S))+"개",S.step===3]],
    steps:[
      {n:"왜 필요할까",k:"개념",h:"글자는 너무 잘고, 단어는 너무 많아요",
       b:`<p>글자 하나씩 나누면 사전은 작지만 조각이 많아져서 느려요. 띄어 쓴 단어째로 나누면 조각은 적지만 사전이 끝없이 커지고, <b>처음 본 단어는 읽을 수 없어요.</b></p><p>그래서 둘 사이의 조각을 써요. 어떤 조각을 사전에 넣을지는 글을 보고 정해요.</p>`,
       scene:()=>{ const a=row([..."하늘이맑다"],{gap:14,y:-105,id:"ch"}), b=row(["하늘이","맑다"],{gap:14,y:55,id:"wd"}); b.forEach(t=>t.tone="sun"); return {B:[...a,...b],L:[{id:"la",x:a[0].x-100,y:-78,z:20,dy:0,text:"글자로 나누기"},{id:"lb",x:b[0].x-100,y:82,z:20,dy:0,text:"띄어쓰기로 나누기"}]}; }},
      {n:"글자로 시작",k:"원리",h:"먼저 글자로 모두 쪼개요",
       b:`<p>연습용 글에 단어 5개가 나와요. 앞의 숫자는 <b>글에 나온 횟수</b>예요. ‘하늘이’는 5번 나왔어요.</p><p>처음 사전에는 글자 ${CHARS.length}개만 있어요: ${CHARS.join(", ")}</p>`,
       r:`글자보다 더 작은 ‘바이트’에서 시작하는 모델이 많아요. 그러면 어떤 언어나 이모지도 읽을 수 있어요.`,
       scene:()=>corpus(0,-150)},
      {n:"짝 세기",k:"원리",h:"나란히 붙은 짝을 세요",
       b:`<p>옆에 붙어 나오는 두 조각을 모두 세요. ‘하+늘’은 ‘하늘이’ 5번과 ‘하늘은’ 4번을 더해서 <b>9번</b>이에요.</p><p>막대가 가장 높은 짝이 합칠 차례예요.</p>`,
       scene:()=>count(0)},
      {n:"합치기",k:"직접 해보기",h:"가장 잦은 짝을 합쳐요",
       b:`<p>1등 짝을 하나로 붙여 사전에 새 토큰으로 넣어요. 그리고 <b>다시 세고, 다시 합쳐요.</b> 이 방법이 BPE예요.</p>`,
       c:S=>ctl(S.m<MAX?act("merge",`‘${pairs(S.m)[0][0]}’ 합치기`):act("reset","처음부터 다시 합치기"))+`<p>새로 생긴 토큰: ${S.m?MERGES.slice(0,S.m).map(m=>`<b>${m.join("")}</b>`).join(", "):"아직 없어요"}</p><p>${S.m===0?"버튼을 눌러 보세요. 글 전체의 조각 수가 줄어들어요.":S.m<MAX?`조각이 ${pieces(0)}개에서 ${pieces(S.m)}개로 줄었어요.`:`자주 나온 ‘하늘이’는 한 조각이 됐고, 드문 ‘바늘이’는 아직 글자 그대로예요.`}</p>`,
       r:`GPT-2는 합치기를 5만 번 했어요. 바이트 256개와 특별한 토큰 1개를 더하면 50,257개가 돼요.`,
       scene:S=>count(S.m)},
      {n:"사전 완성",k:"개념",h:"사전이 완성됐어요",
       b:`<p>글자 ${CHARS.length}개에 합친 조각 ${MAX}개를 더해 모두 <b>${DICT.length}개</b>예요. 앞면의 숫자가 토큰 번호예요.</p><p>사전은 한 번 정하면 보통 바꾸지 않아요. 모델은 이 번호로만 글을 읽고 써요.</p>`,
       scene:()=>({B:DICT.map((t,i)=>({id:"dic"+i,x:-230+(i%4)*118,y:-150+Math.floor(i/4)*110,z:0,w:100,d:76,h:28,top:t,ts:22,face:String(i+1),fs:16,tone:i<CHARS.length?"":"sun",delay:i*50}))})},
      {n:"새 단어 읽기",k:"직접 해보기",h:"사전으로 단어를 쪼개 봐요",
       b:`<p>이 사전에 있는 글자로 된 말이면 처음 봐도 나눌 수 있어요. 글자로 쪼갠 뒤 <b>합쳤던 순서대로</b> 다시 합치면 돼요.</p>`,
       c:S=>ctl(picks("어떤 단어를 읽을까요?","w",TRY,S.w))+`<p>${["연습용 글에 자주 나와서 한 조각으로 읽어요.","마지막에 합친 조각이라 한 번에 읽어요.","연습용 글에 <b>한 번도 없던 단어</b>예요. 그래도 글자 조각으로 나눠서 읽을 수 있어요.","이것도 처음 본 단어예요. ‘하’와 ‘마’가 붙은 적이 없어서 둘로 나뉘어요."][S.w]}</p>`,
       r:`그래서 자주 쓰는 말은 토큰이 적게 들고, 드문 말이나 이름은 여러 토큰으로 나뉘어요.`,
       scene:S=>{ const t=split(TRY[S.w],MAX), r=row(t.map(x=>({t:x,tone:x.length>1?"sun":""})),{gap:30,y:-60,h:50,id:"new"+S.w+"_"}); return {B:[...r,...r.map((b,i)=>({id:"nn"+S.w+"_"+i,x:b.x,y:36,z:0,w:b.w,d:50,h:9,tone:"acc",top:String(DICT.indexOf(t[i])+1),delay:120+i*80}))],W:r.map(b=>[[b.x+b.w/2,0,2],[b.x+b.w/2,32,2]]),L:[above(r[0],"토큰",{tone:"mute"})]}; }}
    ]};
})();

/* ═════════ 3. 어텐션 자세히 (Q·K·V를 실제로 계산) ═════════ */
const L3=(()=>{
  // 숫자 두 칸의 뜻: [물, 음식]
  const SENT=[{t:["바다","위","배"],K:[[2,.1],[.2,.1],[.6,.6]],V:[[3,0],[.5,.5],[1,1]],mean:"물에 뜨는 배"},{t:["과일","가게","배"],K:[[.1,2],[.2,.8],[.6,.6]],V:[[0,3],[0,1.5],[1,1]],mean:"먹는 배"}];
  const T5=["오늘","아침","하늘","이","정말"], MASK=[[1],[.55,.45],[.2,.45,.35],[.05,.1,.7,.15],[.08,.17,.45,.1,.2]];
  const HEADS=[["바로 앞 보기",[.02,.05,.08,.65,.2],"바로 앞 토큰을 주로 봐요."],["주인공 찾기",[.05,.1,.7,.05,.1],"무엇에 대한 말인지 찾아서 ‘하늘’을 봐요."],["때 찾기",[.45,.38,.07,.03,.07],"언제인지 알려 주는 ‘오늘’과 ‘아침’을 봐요."]];
  const f=x=>x.toFixed(2).replace(/0$/,"");
  const calc=S=>{ const s=SENT[S.s], q=[S.q0,S.q1], raw=s.K.map(k=>k[0]*q[0]+k[1]*q[1]), sc=raw.map(v=>v/Math.SQRT2), w=softmax(sc), out=[0,1].map(d=>s.V.reduce((a,v,i)=>a+v[d]*w[i],0)); return {s,q,raw,sc,w,out}; };
  const two={tones:["acc","sun"],d:20};
  const DIM="파란 막대는 ‘물’, 노란 막대는 ‘음식’과 얼마나 가까운지예요.";
  const words=(S,o)=>{ const r=row(SENT[S.s].t,{gap:64,...o}); r.forEach((b,i)=>b.id=`w${i===2?"":S.s}_${i}`); r[2].tone="sun"; return r; };
  function mix(S){
    const c=calc(S), r=words(S,{y:-120,h:38}), n={id:"new",x:r[1].x+r[1].w/2-60,y:80,z:0,w:120,d:66,h:38,face:"새 ‘배’",tone:"dark"};
    return {B:[...r,...r.flatMap((b,i)=>bars(b,c.s.V[i],{unit:20,...two})),n,...bars(n,c.out,{unit:20,...two,d:26})],
      L:[...r.map((b,i)=>above(b,pct(c.w[i]),{z:b.h+Math.max(...c.s.V[i])*20,dy:-22})),{id:"nv",x:n.x+60,y:n.y+n.d,z:0,dy:34,text:`물 ${f(c.out[0])} · 음식 ${f(c.out[1])}`,tone:"sun"}],
      W:r.map((b,i)=>[[b.x+b.w/2,b.y+b.d+6,2],[b.x+b.w/2,0,2],[n.x+25+i*35,0,2],[n.x+25+i*35,76,2]])};
  }
  return {id:"attention",title:"어텐션 자세히",sub:"토큰이 문맥에서 뜻을 찾는 계산을 숫자로 하나씩 따라가요.",legend:"작은 예시 숫자로 실제 계산한 값이에요.",
    init:()=>({step:0,s:0,q0:1.5,q1:1.5,r:4,hd:0}), enter:S=>{ if(S.step<5){ S.q0=S.q1=1.5; } }, acts:{},
    goals:[["문맥이 필요한 이유",0],["Q, K, V의 역할",1],["점수를 비율로 바꾸기",3],["내용을 섞어 새 뜻 만들기",5],["가리개와 여러 머리",7]],
    hud:S=>{ const c=calc(S), s=S.step, i=argmax(c.w); if(s===6) return [["고른 토큰",T5[S.r],1],["볼 수 있는 토큰",S.r+1+"개",1]]; if(s===7) return [["머리",HEADS[S.hd][0],1],["가장 많이 본 토큰",T5[argmax(HEADS[S.hd][1])],0]];
      return [["문장",c.s.t.join(" "),s===0],["가장 많이 본 토큰",s>2?`${c.s.t.filter((_,j)=>c.w[i]-c.w[j]<1e-9).join("·")} ${pct(c.w[i])}`:"–",s===3],["새 ‘배’",s>3?`물 ${f(c.out[0])} · 음식 ${f(c.out[1])}`:"–",s>3]]; },
    steps:[
      {n:"문맥",k:"직접 해보기",h:"‘배’만 봐서는 뜻을 몰라요",
       b:`<p>같은 ‘배’라도 앞말에 따라 뜻이 달라요. 모델은 앞의 토큰에서 힌트를 모아 ‘배’의 숫자를 고쳐요. 이 일을 하는 게 <b>어텐션</b>이에요.</p>`,
       c:S=>ctl(picks("문장을 바꿔 보세요","s",SENT.map(s=>s.t.join(" ")),S.s))+`<p>${S.s===0?"‘바다’를 많이 보니 <b>물에 뜨는 배</b>로 읽혀요.":"‘과일’을 많이 보니 <b>먹는 배</b>로 읽혀요."}</p>`,
       scene:S=>{ const c=calc(S), r=words(S,{h:50}); return {B:r,A:[0,1].map(i=>({id:"m"+i,from:r[2].id,to:r[i].id,w:c.w[i]})),L:[...[0,1].map(i=>above(r[i],pct(c.w[i]),{z:r[i].h+26,dy:-24})),{id:"mean",x:r[2].x+r[2].w/2,y:r[2].y+r[2].d,z:0,dy:40,text:c.s.mean,tone:"sun"}]}; }},
      {n:"세 가지 역할",k:"개념",h:"토큰마다 카드 세 장을 만들어요",
       b:`<p><b>Q(질문)</b>는 ‘나는 이런 걸 찾아요’, <b>K(이름표)</b>는 ‘나는 이런 토큰이에요’, <b>V(내용)</b>는 ‘나를 고르면 이걸 드려요’예요.</p><p>도서관에서 찾는 주제(Q)를 책등의 제목(K)과 맞춰 보고, 맞는 책의 내용(V)을 읽는 것과 같아요.</p>`,
       r:`Q, K, V는 토큰의 숫자 묶음에 학습된 행렬 세 개를 각각 곱해서 만들어요.`,
       scene:S=>{ const r=words(S,{y:-140,h:44}), e=r[2]; return {B:[...r,...r.flatMap((b,i)=>["Q","K","V"].map((t,j)=>({id:`${t}${i}`,x:b.x,y:-56+j*90,z:0,w:b.w,d:60,h:10,top:t,ts:26,tone:["sun","acc",""][j],delay:j*140+i*50})))],L:["질문: 찾는 것","이름표: 나는 누구","내용: 줄 정보"].map((t,j)=>({id:"role"+j,x:e.x+e.w+78,y:-26+j*90,z:5,dy:0,text:t,tone:"mute"}))}; }},
      {n:"점수",k:"원리",h:"질문과 이름표를 맞춰 봐요",legend:DIM,
       b:`<p>‘배’의 질문(Q)은 ‘물이나 음식에 관한 토큰 있나요?’예요. 각 토큰의 이름표(K)와 <b>같은 칸끼리 곱해서 더하면</b> 점수가 나와요.</p>`,
       c:S=>{ const c=calc(S); return table(["토큰","계산","점수"],c.s.t.map((t,i)=>[t,`${f(c.q[0])}×${f(c.s.K[i][0])} + ${f(c.q[1])}×${f(c.s.K[i][1])}`,`<b>${f(c.raw[i])}</b>`]))+`<p>Q와 방향이 비슷하고 숫자가 클수록 점수가 높아요.</p>`; },
       scene:S=>{ const c=calc(S), r=words(S,{y:-120,h:38}), q={id:"query",x:r[1].x+r[1].w/2-65,y:90,z:0,w:130,d:60,h:38,face:"‘배’의 Q",tone:"sun"};
         return {B:[...r,...r.flatMap((b,i)=>bars(b,c.s.K[i],{unit:30,...two})),q,...bars(q,c.q,{unit:30,...two,d:24})],L:r.map((b,i)=>above(b,`점수 ${f(c.raw[i])}`,{z:b.h+Math.max(...c.s.K[i])*30,dy:-22})),
           W:r.map((b,i)=>[[q.x+30+i*35,86,2],[q.x+30+i*35,10,2],[b.x+b.w/2,10,2],[b.x+b.w/2,b.y+b.d+6,2]])}; }},
      {n:"비율",k:"원리",h:"점수를 비율로 바꿔요",
       b:`<p>점수를 조금 줄인 뒤 <b>소프트맥스</b>로 합이 100%인 비율로 바꿔요. 이 비율이 ‘얼마나 볼지’예요.</p>`,
       c:S=>{ const c=calc(S); return table(["토큰","점수","÷√2","비율"],c.s.t.map((t,i)=>[t,f(c.raw[i]),f(c.sc[i]),`<b>${pct(c.w[i])}</b>`]))+`<p>√2로 나누는 건 숫자가 2칸이기 때문이에요. 칸이 많아지면 점수가 너무 커져서 한쪽으로 쏠리는 걸 막아 줘요.</p>`; },
       scene:S=>{ const c=calc(S), r=words(S,{y:-120,h:38}), B=r.map((b,i)=>({id:"rt"+i,x:b.x,y:40,z:0,w:b.w,d:60,h:8+c.w[i]*200,tone:i===argmax(c.w)?"acc":"",grow:1,delay:i*80})); return {B:[...r,...B],L:B.map((b,i)=>above(b,`${c.s.t[i]} ${pct(c.w[i])}`))}; }},
      {n:"섞기",k:"원리",h:"비율만큼 내용을 가져와요",legend:DIM,
       b:`<p>각 토큰의 내용(V)을 비율만큼 덜어 와서 더해요. 그 결과가 문맥을 담은 <b>새 ‘배’</b>예요.</p>`,
       c:S=>{ const c=calc(S); return table(["토큰","비율","물","음식"],[...c.s.t.map((t,i)=>[t,pct(c.w[i]),f(c.s.V[i][0]),f(c.s.V[i][1])]),["<b>새 배</b>","",`<b>${f(c.out[0])}</b>`,`<b>${f(c.out[1])}</b>`]])+`<p>원래 ‘배’는 물 1, 음식 1로 반반이었는데, 이제 한쪽으로 기울었어요.</p>`; },
       scene:mix},
      {n:"바꿔 보기",k:"직접 해보기",h:"질문을 바꾸면 결과도 바뀌어요",legend:DIM,
       b:`<p>‘배’의 질문(Q)을 직접 움직여 보세요. 비율과 새 ‘배’가 바로 다시 계산돼요.</p>`,
       c:S=>ctl(picks("문장","s",SENT.map(s=>s.t.join(" ")),S.s)+`<div style="height:10px"></div>`+range("‘물’을 찾는 정도","q0",S.q0,0,3,.1,S.q0.toFixed(1),"관심 없음","많이")+range("‘음식’을 찾는 정도","q1",S.q1,0,3,.1,S.q1.toFixed(1),"관심 없음","많이"))+`<p>${S.q0+S.q1<.3?"질문이 0에 가까우면 모두 비슷한 비율로 봐요.":"둘 다 0으로 내리면 모든 토큰을 똑같이 보게 돼요."}</p>`,
       scene:mix},
      {n:"가리개",k:"직접 해보기",h:"뒤쪽 토큰은 가려요",legend:EXAMPLE,
       b:`<p>다음 단어를 맞히는 중이니 뒤를 미리 보면 안 돼요. 그래서 자기보다 <b>뒤에 있는 칸은 0</b>으로 가려요. 어두운 바닥이 가려진 칸이에요.</p>`,
       c:S=>ctl(picks("어느 토큰의 줄을 볼까요?","r",T5,S.r))+`<p>‘${T5[S.r]}’ 줄에서는 ${S.r?`앞의 ${S.r}개와 자기 자신만`:"자기 자신만"} 볼 수 있어요. 한 줄의 합은 늘 100%예요.</p>`,
       scene:S=>{ const B=[], g=60, o=-120; T5.forEach((t,i)=>{ B.push({id:"mc"+i,x:o+i*g,y:o+5*g+6,z:0,w:52,d:52,h:8,top:t,ts:18},{id:"mr"+i,x:o+5*g+6,y:o+i*g,z:0,w:52,d:52,h:8,top:t,ts:18,tone:i===S.r?"sun":"",hit:["r",i]});
         T5.forEach((_,j)=>{ const w=MASK[i][j]; B.push({id:`m${i}_${j}`,x:o+j*g,y:o+i*g,z:0,w:52,d:52,h:w?4+w*26:3,top:w&&i===S.r?pct(w):"",ts:17,tone:w?(i===S.r?"sun":"acc"):"dark",grow:1,delay:(i+j)*35}); }); });
         return {B,L:[{id:"colh",x:o+2*g+26,y:o+6*g+20,z:0,dy:16,text:"보이는 토큰",tone:"mute"},{id:"rowh",x:o+6*g+20,y:o+2*g+26,z:0,dy:16,text:"보는 토큰",tone:"mute"}]}; }},
      {n:"여러 머리",k:"직접 해보기",h:"여러 눈으로 동시에 봐요",legend:EXAMPLE,
       b:`<p>한 층에는 어텐션이 여러 개 있고, 하나를 <b>머리(head)</b>라고 불러요. 보통 머리마다 Q, K, V가 따로라서 서로 다른 것을 봐요.</p>`,
       c:S=>ctl(picks("머리를 골라 보세요","hd",HEADS.map(h=>h[0]),S.hd))+`<p>${HEADS[S.hd][2]}</p>`,
       r:`가장 작은 GPT-2는 층마다 머리가 12개예요. 맡은 일은 사람이 정하지 않고 학습하면서 생겨요. 그림처럼 뚜렷하지 않은 머리도 많아요.`,
       scene:S=>{ const r=row(T5.map((t,i)=>({t,w:t.length>1?78:50,tone:i===4?"sun":""})),{gap:22}), w=HEADS[S.hd][1]; return {B:r,A:[0,1,2,3].map(i=>({id:"h"+i,from:"tok4",to:"tok"+i,w:w[i]})),L:r.map((b,i)=>above(b,pct(w[i]),{z:b.h+30,dy:-24,tone:i===4?"sun":""}))}; }}
    ]};
})();

/* ═════════ 4. 모델은 어떻게 배우나 (손실과 학습을 실제로 계산) ═════════ */
const L4=(()=>{
  const N=["맑다","파랗다","예쁘다","흐리다","높다"], ANS=0, MIX=[6,3,0,1,0], RATES=[["작게",.04],["알맞게",.25],["너무 크게",1.04]], EDGE=7;
  const learn=(z,y,lr)=>{ const p=softmax(z); return z.map((v,i)=>v+lr*(y[i]-p[i])); };
  const one=N.map((_,i)=>i===ANS?1:0), zero=()=>N.map(()=>0), loss=p=>-Math.log(p), mixAt=n=>{ let z=zero(); for(let i=0;i<n;i++) z=learn(z,MIX.map(v=>v/10),2); return softmax(z); };
  const ctx=["오늘","아침","하늘","이","정말"].map(t=>({t,w:t.length>1?78:50}));
  const colH=x=>8+x*x*2.5;
  const bars5=(p,o={})=>{ const r=row(ctx,{y:-185,h:40}), e=r.at(-1), d=podium(N,p,{right:e.x+e.w/2,best:ANS,...o}); return {B:[...r,...d.B],L:d.L,W:[[[e.x+e.w/2,e.y+e.d+6,2],[e.x+e.w/2,44,2]]]}; };
  return {id:"training",title:"모델은 어떻게 배우나",sub:"틀린 만큼 숫자를 조금씩 고치는 일을 직접 해봐요.",legend:"작은 예시로 실제 계산한 값이에요.",
    init:()=>({step:0,hide:1,p:20,z:zero(),n:0,lr:1,rate:1,x:-5,moves:0,seen:0}),
    enter:S=>{ S.z=zero(); S.n=0; S.x=-5; S.moves=0; },
    changed:(S,k)=>{ if(k==="rate"){ S.x=-5; S.moves=0; } },
    acts:{learn:S=>{ S.z=learn(S.z,one,S.lr); S.n++; }, reset:S=>{ S.z=zero(); S.n=0; },
      move:S=>{ S.x-=RATES[S.rate][1]*2*S.x; S.moves++; }, back:S=>{ S.x=-5; S.moves=0; }},
    goals:[["문제와 정답은 글에서 나와요",1],["손실: 틀린 정도",2],["조금씩 고치는 방법",4],["학습률이 중요한 이유",5],["확률이 글을 닮아가는 과정",6]],
    hud:S=>{ const s=S.step; if(s===5) return [["손실",(S.x*S.x).toFixed(2),1],["움직인 횟수",S.moves+"번",0]]; if(s===6){ const p=mixAt(S.seen); return [["학습 횟수",S.seen+"번",1],["맑다 확률",pct(p[0]),0]]; }
      const p=s===2?S.p/100:softmax(S.z)[ANS]; return [["정답 확률",s===1?"–":pct(p),s===2||s===4],["손실",s>1?loss(p).toFixed(2):"–",s===2||s===4],["학습 횟수",S.n+"번",s===4]]; },
    steps:[
      {n:"처음 상태",k:"개념",h:"처음에는 아무것도 몰라요",
       b:`<p>갓 만든 모델의 숫자는 아무렇게나 채워져 있어요. 그래서 다음 단어를 물으면 <b>거의 찍는 수준</b>이에요. 후보 5개면 모두 20%쯤이에요.</p>`,
       r:`이 숫자를 파라미터라고 해요. 가장 작은 GPT-2에는 약 1억 2,400만 개가 있어요.`,
       scene:()=>bars5(softmax(zero()),{best:-1})},
      {n:"문제 만들기",k:"직접 해보기",h:"글에서 한 단어를 가리면 문제가 돼요",
       b:`<p>아무 글이나 가져와서 다음 단어를 가리면 <b>문제와 정답이 저절로</b> 생겨요. 사람이 일일이 답을 적을 필요가 없어요.</p>`,
       c:S=>ctl(picks("글을 문제로 바꿔 보세요","hide",["원래 글","문제로 바꾸기"],S.hide))+`<p>${S.hide?"모델은 앞부분만 보고 ‘?’를 맞혀야 해요. 정답은 원래 글에 있어요.":"인터넷 글이나 책에서 가져온 평범한 문장이에요."}</p>`,
       scene:S=>{ const r=row([...ctx,{t:S.hide?"?":"맑다",w:78,tone:S.hide?"ghost":"sun"}],{gap:14}); return {B:r,L:[above(r[5],S.hide?"정답: 맑다":"원래 글",{tone:S.hide?"sun":"mute",dy:-34})]}; }},
      {n:"손실",k:"직접 해보기",h:"틀린 정도를 숫자로 재요",
       b:`<p>정답에 준 확률이 낮을수록 벌점이 커요. 이 벌점이 <b>손실(loss)</b>이에요. 학습은 손실을 줄이는 일이에요.</p>`,
       c:S=>ctl(range("정답에 준 확률","p",S.p,1,99,1,S.p+"%","틀림","맞음"))+`<p>${S.p<10?"정답을 거의 믿지 않아서 벌점이 아주 커요.":S.p>80?"정답을 잘 맞혀서 벌점이 거의 없어요.":"확률을 1% 쪽으로 내려 보세요. 벌점이 갑자기 커져요."}</p>`,
       r:`손실은 −log(정답 확률)로 계산해요. 그래서 자신 있게 틀릴수록 크게 혼나요.`,
       scene:S=>{ const b=[{id:"pa",x:-120,y:-45,z:0,w:90,d:90,h:8+S.p*1.8,tone:"acc",grow:1},{id:"lo",x:50,y:-45,z:0,w:90,d:90,h:8+loss(S.p/100)*42,tone:"dark",grow:1}]; return {B:b,L:[above(b[0],`정답 확률 ${S.p}%`),above(b[1],`손실 ${loss(S.p/100).toFixed(2)}`,{tone:"sun"})]}; }},
      {n:"고칠 방향",k:"원리",h:"올릴 것과 내릴 것을 정해요",
       b:`<p>정답 ‘맑다’의 점수는 올리고 나머지는 내려요. 얼마나 바꿀지는 <b>목표에서 지금 확률을 뺀 값</b>을 보고 정해요.</p><p>맑다: 1 − 0.2 = +0.8<br>나머지: 0 − 0.2 = −0.2</p><p>이 값에 ‘한 번에 고치는 정도’를 곱한 만큼 점수를 바꿔요.</p>`,
       r:`점수를 직접 고치지 않고, 점수를 만든 파라미터를 고쳐요. 어느 파라미터를 얼마나 바꿀지 뒤에서 앞으로 계산하는 방법이 역전파예요.`,
       scene:()=>{ const p=softmax(zero()); return bars5(p,{label:(t,i)=>`${t} ${i===ANS?"↑ +":"↓ −"}${Math.abs(one[i]-p[i]).toFixed(1)}`}); }},
      {n:"한 걸음씩",k:"직접 해보기",h:"조금 고치고, 다시 풀어요",
       b:`<p>버튼을 누를 때마다 같은 문제를 풀고 점수를 한 번 고쳐요. 정답 확률이 오르고 손실이 내려가는 걸 보세요.</p>`,
       c:S=>ctl(range("한 번에 고치는 정도","lr",S.lr,.2,3,.1,S.lr.toFixed(1),"조금","많이")+`<div style="height:8px"></div>`+act("learn","한 번 학습하기")+act("reset","처음으로",1))+`<p>${S.n===0?"먼저 몇 번 눌러 보세요.":`${S.n}번 만에 정답 확률이 20%에서 <b>${pct(softmax(S.z)[ANS])}</b>가 됐어요.${S.n>5?" 정답에 가까워질수록 고칠 양도 줄어요.":""}`}</p>`,
       scene:S=>bars5(softmax(S.z))},
      {n:"학습률",k:"직접 해보기",h:"학습률이 너무 크면 튕겨 나가요",
       b:`<p>손실을 골짜기라고 생각해 봐요. 바닥이 손실이 가장 작은 곳이에요. 얼마나 크게 움직일지 조절하는 값이 <b>학습률</b>이에요. 학습률이 같아도 비탈이 가파르면 더 멀리 가요.</p>`,
       c:S=>ctl(picks("학습률","rate",RATES.map(r=>r[0]),S.rate)+`<div style="height:10px"></div>`+act("move","한 걸음 움직이기")+act("back","처음 자리로",1))+`<p>${S.moves===0?"학습률을 바꿔 가며 몇 걸음씩 움직여 보세요.":S.rate===0?"바닥 쪽으로 가지만 아주 느려요. 시간이 오래 걸려요.":S.rate===1?(Math.abs(S.x)<.5?"바닥에 거의 닿았어요!":"성큼성큼 바닥에 가까워져요."):Math.abs(S.x)>EDGE?"그림 밖으로 나가 버렸어요. 손실이 끝없이 커져서 학습이 망가진 상태예요.":"바닥을 지나쳐 반대편으로 튀고, 점점 더 멀어져요."}</p>`,
       scene:S=>{ const E=EDGE+.5, line=Array.from({length:61},(_,i)=>(i/30-1)*E), valley=prism("valley",[[-E*38,0],...line.map(v=>[v*38,colH(v)]),[E*38,0]],{y:-30,t:60});
         // 공은 골짜기 면에 딱 닿게: 닿는 점에서 면과 직각으로 반지름만큼 떨어진 곳이 공의 가운데
         const out=Math.abs(S.x)>EDGE, x=Math.max(-EDGE,Math.min(EDGE,S.x)), a=Math.atan(5*x/38), R=14, b={id:"ball",...WHEEL,x:x*38-R*Math.sin(a)-R,y:-30,z:colH(x)+R*Math.cos(a)-R,w:R*2,d:66,h:R*2,tone:"sun"};
         return {B:[valley,b],L:[above(b,`${out?"그림 밖! ":""}손실 ${(S.x*S.x).toFixed(1)}`,{tone:"sun"}),{id:"low",x:0,y:30,z:0,dy:26,text:"바닥: 손실 0",tone:"mute"}]}; }},
      {n:"많은 글",k:"직접 해보기",h:"확률이 글을 닮아가요",
       b:`<p>같은 앞부분 뒤에 늘 같은 단어가 오지는 않아요. 글 10개 중 6개는 ‘맑다’, 3개는 ‘파랗다’, 1개는 ‘흐리다’였다고 해봐요.</p>`,
       c:S=>ctl(range("학습 횟수","seen",S.seen,0,60,1,S.seen+"번","처음","많이"))+`<p>${S.seen<3?"오른쪽으로 끌어 보세요. 뒤쪽에 쌓인 게 글의 수예요.":S.seen<25?"자주 본 단어부터 확률이 올라가요.":"확률이 60%, 30%, 10%에 가까워졌어요. 모델은 정답 하나가 아니라 <b>글 속의 비율</b>을 배워요."}</p>`,
       r:`문장 하나가 아니라 수천억 개의 토큰으로 이 일을 되풀이해요. GPT-3는 약 3,000억 개로 배웠고, 요즘 모델은 훨씬 더 많이 써요.`,
       scene:S=>{ const p=mixAt(S.seen), d=podium(N,p,{right:250,y:60,sp:128}); d.B.slice().forEach((b,i)=>{ for(let k=0;k<MIX[i];k++) d.B.push({id:`t${i}_${k}`,x:b.x,y:-130,z:k*15,w:78,d:64,h:9,tone:"sun thin",delay:k*50}); }); return d; }}
    ]};
})();

/* ═════════ 5. 대화하는 AI가 되기까지 ═════════ */
const L5=(()=>{
  const Q=["한국의","수도는","?"], MODES=[["일본의","수도는","?"],["서울","이에요","."]];
  const TOOLS=[["검색","오늘 서울 날씨 어때?","맑음, 3도"],["계산기","345 × 678은?",(345*678).toLocaleString("ko-KR")],["문서","우리 회사 휴가 규정은?","연차 15일"]];
  const FACT=[{n:["6시","7시","9시","모르겠어요"],p:[.34,.29,.22,.15]},{n:["8시","6시","9시","모르겠어요"],p:[.95,.02,.01,.02]}];
  const sig=x=>1/(1+Math.exp(-x));
  const slab=(k,face,tone)=>({id:"slab"+k,x:-190+k*25,y:-120+k*15,z:k*46,w:380-k*50,d:240-k*30,h:42,face,fs:22,tone});
  return {id:"assistant",title:"대화하는 AI가 되기까지",sub:"이어 쓰기만 하던 모델이 질문에 답하게 되는 과정이에요.",legend:EXAMPLE,
    init:()=>({step:0,mode:0,d:0,votes:0,last:-1,tool:0,doc:0}), enter:S=>{ S.d=0; S.votes=0; S.last=-1; },
    acts:{short:S=>vote(S,1),long:S=>vote(S,-1),reset:S=>{ S.d=0; S.votes=0; S.last=-1; }},
    goals:[["이어 쓰기와 답하기의 차이",0],["대화도 이어 쓰기라는 점",3],["세 단계 학습",4],["도구가 필요한 이유",5],["그럴듯해도 틀릴 수 있는 이유",6]],
    hud:S=>{ const s=S.step; if(s===4) return [["고른 횟수",S.votes+"번",1],["짧은 답이 나올 확률",pct(sig(S.d)),1]]; if(s===5) return [["쓴 도구",TOOLS[S.tool][0],1],["가져온 결과",TOOLS[S.tool][2],1]]; if(s===6){ const f=FACT[S.doc], i=argmax(f.p); return [["붙인 자료",S.doc?"있음":"없음",1],["1등 후보",`${f.n[i]} ${pct(f.p[i])}`,0]]; }
      return [["학습 단계",["–","사전 학습","모범 답안","모범 답안"][s],s===1||s===2],["하는 일","다음 토큰 맞히기",0]]; },
    steps:[
      {n:"이어 쓰기",k:"직접 해보기",h:"질문을 받아도 꼭 답하지는 않아요",
       b:`<p>글을 많이 읽기만 한 모델은 <b>그럴듯하게 이어 쓸</b> 뿐이에요. 질문 뒤에 질문이 이어지는 문제집도 많이 읽었으니까요.</p>`,
       c:S=>ctl(picks("어떤 모델에게 물어볼까요?","mode",["글만 읽은 모델","대화를 배운 모델"],S.mode))+`<p>${S.mode?"대화까지 배운 모델은 질문에 답해요. 무엇을 더 배웠는지 이제부터 볼게요.":"‘일본의 수도는?’ 하고 문제집처럼 이어 썼어요. 틀린 건 아니지만 원하는 답도 아니에요."}</p>`,
       scene:S=>{ const r=row([...Q,...MODES[S.mode].map(t=>({t,tone:S.mode?"acc":"sun"}))],{gap:12}); r.slice(3).forEach((b,i)=>{ b.id=`o${S.mode}_${i}`; b.delay=i*140; }); return {B:r,L:[above(r[0],"질문",{tone:"mute"}),above(r[3],"모델이 쓴 글",{tone:"sun",dy:-44})]}; }},
      {n:"사전 학습",k:"개념",h:"1단계: 글을 아주 많이 읽어요",
       b:`<p>책, 웹, 코드 같은 글로 다음 단어 맞히기를 되풀이해요. 앞 레슨에서 본 그 학습이에요.</p><p>말하는 법과 상식은 대부분 여기서 배워요. 보통 <b>시간과 돈도 여기에 가장 많이</b> 들어요.</p>`,
       scene:()=>{ const s=slab(0,"1 사전 학습","dark"); return {B:[s,...["책","웹 글","코드","논문"].map((t,i)=>({id:"src"+i,x:-140+(i%2)*150,y:-100+Math.floor(i/2)*108,z:42,w:120,d:66,h:38,face:t,delay:200+i*130}))]}; }},
      {n:"모범 답안",k:"개념",h:"2단계: 좋은 대화를 보고 배워요",
       b:`<p>사람이 쓰거나 고른 <b>질문과 모범 답안</b>을 보여 주고 똑같이 다음 단어를 맞히게 해요. 그러면 질문 뒤에는 답이 온다는 걸 배워요.</p>`,
       r:`양은 훨씬 적어요. 초기 대화 모델인 InstructGPT는 이 단계에 약 1만 3천 개의 질문을 썼어요.`,
       scene:()=>({B:[slab(0,"1 사전 학습","dark"),slab(1,"2 모범 답안","acc"),{id:"pq",x:-130,y:-50,z:88,w:110,d:80,h:40,face:"질문",delay:250},{id:"pa2",x:20,y:-50,z:88,w:110,d:80,h:40,face:"좋은 답",tone:"sun",delay:420}]})},
      {n:"대화 양식",k:"원리",h:"대화도 결국 이어 쓰기예요",
       b:`<p>채팅은 누가 말했는지 표시하는 <b>특별한 토큰</b>을 넣어 긴 글 하나로 만들어요. 모델은 〈AI〉 뒤에 올 다음 토큰을 맞힐 뿐이에요.</p><p>어두운 블록이 특별한 토큰이에요. 화면에는 보이지 않아요.</p>`,
       r:`대화가 길어지면 이전 말까지 모두 이 글에 들어가요. 넣을 수 있는 길이에는 한계가 있어요.`,
       scene:()=>{ const r=row([{t:"사용자",tone:"dark"},"수도는","어디야","?",{t:"AI",tone:"dark"},{t:"?",tone:"ghost",w:70}],{gap:12}); r.forEach((b,i)=>b.id="chat"+i); return {B:r,L:[above(r[0],"누가 말했는지",{tone:"mute"}),above(r[5],"여기부터 이어 써요",{tone:"sun",dy:-40})]}; }},
      {n:"선호 학습",k:"직접 해보기",h:"3단계: 더 나은 답을 골라 줘요",
       b:`<p>같은 질문에 답을 두 개 만들고 사람이 나은 쪽을 골라요. 고른 쪽과 비슷한 답이 <b>더 자주 나오도록</b> 고쳐요.</p>`,
       c:S=>ctl(`<div class="lb">물은 몇 도에서 끓어?</div><p class="ans"><b>짧은 답</b> 100도예요.</p><p class="ans"><b>자세한 답</b> 1기압에서 100도예요. 높은 산에서는 더 낮은 온도에서 끓어요.</p>${act("short","짧은 답이 좋아요")}${act("long","자세한 답이 좋아요",1)}`)+`<p>${S.votes?`${S.votes}번 골랐어요. 여러 사람의 선택이 쌓여 모델의 말투와 태도가 정해져요.`:"마음에 드는 쪽을 여러 번 골라 보세요."}</p>`,
       scene:S=>{ const p=[sig(S.d),1-sig(S.d)], b=p.map((v,i)=>({id:"pf"+i,x:-135+i*160,y:-45,z:0,w:110,d:90,h:30+v*160,face:["짧은 답","자세한 답"][i],fs:20,tone:S.last===i?"sun":"",grow:1})); return {B:b,L:b.map((x,i)=>above(x,`나올 확률 ${pct(p[i])}`))}; }},
      {n:"도구 쓰기",k:"직접 해보기",h:"모르는 건 도구로 찾아요",
       b:`<p>모델은 학습이 끝난 뒤의 일이나 회사 안 문서를 몰라요. 그래서 <b>도구를 불러 결과를 받고, 그 글을 이어서</b> 답을 써요.</p>`,
       c:S=>ctl(picks("질문을 골라 보세요","tool",TOOLS.map(t=>t[1]),S.tool))+`<p>‘${TOOLS[S.tool][0]}’에서 받은 결과(<b>${TOOLS[S.tool][2]}</b>)가 질문 옆에 붙고, 모델은 그걸 읽고 답해요.</p>`,
       r:`관련 문서를 찾아 붙이는 방식을 RAG라고 해요. 다음에 할 일과 쓸 도구를 모델이 그때그때 정하며 일하면 에이전트라고 불러요.`,
       scene:S=>{ const ty=i=>-185+i*130, B=[{id:"llm",x:-60,y:-60,z:0,w:120,d:120,h:100,tone:"dark",face:"LLM",fs:32},{id:"ask",x:-300,y:-84,z:0,w:110,d:62,h:36,face:"질문"},{id:"res"+S.tool,x:-300,y:20,z:0,w:110,d:62,h:36,face:"결과",tone:"sun",delay:500},...TOOLS.map((t,i)=>({id:"tool"+i,x:190,y:ty(i),z:0,w:110,d:80,h:44,face:t[0],tone:i===S.tool?"sun":"",hit:["tool",i]}))], yc=ty(S.tool)+40;
         return {B,W:[[[-186,-53,2],[-66,-53,2]],[[66,0,2],[125,0,2],[125,yc,2],[184,yc,2]],[[-186,51,2],[-66,51,2]]],L:[{id:"rt",x:-245,y:86,z:0,dy:44,text:TOOLS[S.tool][2],tone:"sun"}]}; }},
      {n:"한계",k:"직접 해보기",h:"그럴듯함과 사실은 달라요",
       b:`<p>‘우리 동네 도서관은 몇 시에 닫아?’ 모델은 모르는 것도 <b>그럴듯한 단어를 골라</b> 답해요. 이렇게 지어낸 답을 환각이라고 해요.</p>`,
       c:S=>ctl(picks("도서관 안내문을 함께 넣을까요?","doc",["안 넣기","넣기"],S.doc))+`<p>${S.doc?"안내문에 적힌 ‘8시’로 확률이 몰렸어요. 근거가 되는 글을 함께 주면 틀릴 일이 줄어요.":"세 시각 모두 그럴듯하지만 근거가 없어요. 그런데도 하나를 골라 자신 있게 말할 수 있어요."}</p><p>중요한 사실은 출처를 확인하세요.</p>`,
       scene:S=>{ const f=FACT[S.doc], r=row(["도서관","은","몇 시","에","닫아","?"],{gap:10,y:-185,h:40}), e=r.at(-1), d=podium(f.n,f.p,{right:e.x+e.w/2,id:"f"+S.doc}); const B=[...r,...d.B]; if(S.doc) B.push({id:"docu",x:r[2].x,y:-325,z:0,w:120,d:80,h:34,face:"안내문",tone:"sun"}); return {B,L:d.L,W:[[[e.x+e.w/2,e.y+e.d+6,2],[e.x+e.w/2,44,2]]]}; }}
    ]};
  function vote(S,dir){ const p=dir>0?sig(S.d):1-sig(S.d); S.d+=dir*1.1*(1-p); S.votes++; S.last=dir>0?0:1; }
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
