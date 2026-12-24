"use strict";
/* ═════════ 3장 추론: KV 캐시와 묶음 처리 ═════════ */
/* 새 부품: GPU 보드, 층층이 차는 메모리 통, K·V 보관 선반 */
ART.aiaccel3Gpu=(w,d,h,o)=>{ let s=cube(0,0,0,w,d,8,o.st==="off"?MAT.off:MAT.teal);
  for(const x of [w*.05,w*.73]) for(const y of [d*.12,d*.57]) for(let i=0;i<3;i++) s+=cube(x,y,8+i*7,w*.22,d*.3,5,o.st==="bad"?MAT.bad:MAT.sun);
  s+=cube(w*.31,d*.22,8,w*.38,d*.56,h-8,mat(o,"navy"))+onT(w*.36,d*.3,w*.28,d*.4,h,"rgba(255,255,255,.18)")+ico("bolt","T",w/2,d/2,h,Math.min(w,d)*.3,"#fff",2.2,"#fff");
  for(let i=0;i<9;i++) s+=onF(w*.1+i*w*.09,1.5,w*.05,5,d,"#e9c46a"); return s; };
SIZE.aiaccel3Gpu=[130,110,30];
// seg=[[전체에서 차지하는 비율, 재질],…] 아래부터 쌓아요
ART.aiaccel3Tank=(w,d,h,o)=>{ let z=8, s=cube(0,0,0,w,d,8,MAT.steel); const H=h-8;
  for(const [f,m] of o.seg||[]){ const k=Math.min(f*H,h-z); if(k>.6){ s+=cube(3,3,z,w-6,d-6,k,MAT[m]); z+=k; } }
  const rest=h-z; if(rest>1) s+=onF(3,z,w-6,rest,d-3,"rgba(150,185,225,.16)",'class="k"')+onR(3,z,d-6,rest,w-3,"rgba(150,185,225,.1)",'class="k"');
  return s+line([[0,d,h],[w,d,h],[w,0,h],[0,0,h],[0,d,h]],"var(--outline)",1.6)+line([[0,d,8],[0,d,h]])+line([[w,d,8],[w,d,h]])+line([[w,0,8],[w,0,h]])+(o.st==="bad"?ico("x","F",w/2,d,h*.55,40,"#fff",4.5):""); };
SIZE.aiaccel3Tank=[76,70,180];
// 뒤 줄은 K, 앞 줄은 V. cnt개가 차 있고 hot번째가 방금 넣은 것
ART.aiaccel3Shelf=(w,d,h,o)=>{ const mx=o.mx||10, cnt=o.cnt||0, g=(w-12)/mx; let s=cube(0,0,0,w,d,8,MAT.steel);
  for(let r=0;r<2;r++) for(let i=0;i<mx;i++){ const x=6+i*g, y=r?d*.56:d*.08; s+=i<cnt?cube(x+2,y,8,g-5,d*.34,r?h-14:h-8,i===o.hot?MAT.acc:r?MAT.violet:MAT.sun):onT(x+2,y,g-5,d*.34,8,"rgba(20,30,50,.14)"); }
  return s+word("K","F",w*.04,d,4,8,"#24304a")+word("V","F",w*.96,d,4,8,"#24304a"); };
SIZE.aiaccel3Shelf=[300,76,40];

const KVCACHE=(()=>{
  const P0=4, MAXG=6, KINDS=[["긴 질문 1,000토큰을 처음 읽기",0],["답의 다음 토큰 하나 내기",1],["붙여 넣은 문서를 한 번에 읽기",0],["방금 낸 토큰을 넣고 또 하나 내기",1]];
  const noC=(p,g)=>g*p+g*(g-1)/2, yesC=(p,g)=>p+g-1;
  const LEN=[10,100,1000,4000], STEP=.1;
  const tokens=(n,{y=0,x0=-220,sp=50,id="t",hot=-1,m="card"}={})=>seq(n,i=>part("pack",id+i,x0+i*sp,y,{text:String(i+1),fs:15,m:i===hot?"sun":m}));
  return {id:"kv-cache",title:"KV 캐시가 왜 필요할까",sub:"앞에서 한 계산을 버리지 않고 모아 두면, 다음 토큰이 훨씬 싸져요.",legend:"토큰 수와 시간은 예시이고, 계산 횟수는 식 그대로 셌어요.",key:"KV cache 프리필 prefill 디코딩 decode 키 밸류 어텐션",
    init:()=>({step:0,a:0,b:0,len:1,g:2,ask:0,pick:-1,n:3}),
    enter:S=>{ S.a=S.b=0; S.pick=-1; }, changed:(S,k)=>{ if(k==="ask") S.pick=-1; },
    acts:{more:S=>{ if(S.a<MAXG) S.a++; }, keep:S=>{ if(S.b<MAXG) S.b++; }, reset:S=>{ S.a=S.b=0; }},
    goals:[["어텐션이 앞 토큰에서 쓰는 것",0],["캐시가 없을 때의 낭비",1],["K·V 저장하기",2],["프리필과 디코딩",4],["아낀 계산과 치르는 값",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["앞 토큰",S.n+"개",0],["새 토큰이 살펴보는 곳",S.n+1+"곳",1]];
      if(s===1) return [["낸 토큰",S.a+"개",0],["K·V 계산",num(S.a?noC(P0,S.a):0)+"번",1]];
      if(s===2) return [["낸 토큰",S.b+"개",0],["K·V 계산",num(S.b?yesC(P0,S.b):0)+"번",1]];
      if(s===3){ const p=LEN[S.len], g=500; return [["캐시 없이",big(noC(p,g))+"번",0],["캐시 쓰면",big(yesC(p,g))+"번",1]]; }
      if(s===4) return [["판정",S.pick<0?"골라 보세요":S.pick===KINDS[S.ask][1]?"맞아요":"아니에요",1]];
      if(s===5){ const g=[1,10,100,500,1000][S.g], p=1000; return [["캐시 없이",ms(noC(p,g)*STEP),0],["캐시 쓰면",ms(yesC(p,g)*STEP),1]]; }
      return [["저장한 토큰",num(LEN[S.len])+"개",1]]; },
    steps:[
      {n:"앞을 봐요",k:"직접 해보기",h:"새 토큰은 앞 토큰을 살펴봐요",
       b:`<p>어텐션에서 새 토큰은 질문표 <b>Q</b>를 들고 앞 토큰의 이름표 <b>K</b>와 내용 <b>V</b>를 살펴봐요.</p><p>llm 앱의 ‘한 글자씩 빨리’에서 본 저장을 이번에는 숫자로 따져요.</p>`,
       c:S=>ctl(range("앞에 있는 토큰","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>새 토큰의 Q 하나가 K·V ${S.n+1}쌍(자기 것 포함)을 살펴봐요.</p>`,
       scene:S=>{ const old=tokens(S.n,{y:70,x0:-270,sp:70}), nw=part("pack","new",210,-90,{text:"Q",m:"acc",w:56,d:50,h:44}); return {B:[...old,nw],L:[above(nw,"새 토큰",{tone:""}),under(old[0],"앞 토큰 (K·V)")],W:old.map(b=>({p:[[210,-60,4],[b.x+b.w/2,-60,4],[b.x+b.w/2,45,4]],tone:"road",flow:go2(1.8,"sun",1)}))}; }},
      {n:"또 계산?",k:"직접 해보기",h:"저장하지 않으면 매번 다시 해요",
       b:`<p>질문 토큰은 4개예요. 캐시가 없으면 토큰을 낼 때마다 <b>처음부터</b> 모든 토큰의 K·V를 다시 만들어요.</p>`,
       c:S=>ctl(act("more","토큰 하나 내기")+act("reset","처음부터",1))+`<p>${!S.a?"눌러서 계산 횟수가 어떻게 느는지 보세요.":`이번에 ${P0+S.a-1}개를 계산해 모두 <b>${noC(P0,S.a)}번</b>이에요.${S.a>1?" 앞의 것은 이미 했던 계산이에요.":""}`}</p>`,
       r:`앞 토큰은 뒤를 못 보게 막혀 있어요. 그래서 다시 계산해도 같은 값이 나와요.`,
       scene:S=>{ const n=S.a?P0+S.a-1:0, chip=part("aiaccel3Gpu","gpu",0,-120,{st:S.a?"busy":"ok"}), t=tokens(P0+Math.max(0,S.a-1),{y:80,x0:-240,sp:56,m:"card"}); return {B:[chip,...t],L:[above(chip,S.a?`이번에 ${n}개 다시`:"대기"),under(t[0],"토큰들")],W:S.a?t.filter((_,i)=>i<n).map(b=>({p:[[b.x+b.w/2,55,3],[b.x+b.w/2,-30,3],[0,-30,3],[0,-62,3]],tone:"road"})):[],V:[[-240,80,0],[270,80,0]]}; }},
      {n:"저장하기",k:"직접 해보기",h:"한 번 만든 K·V는 모아 둬요",
       b:`<p>한 번 만든 K·V는 값이 안 바뀌니 선반에 올려 둬요. 이걸 <b>KV 캐시</b>라고 해요. 새 토큰의 것만 더해요.</p>`,
       c:S=>ctl(act("keep","토큰 하나 내기")+act("reset","처음부터",1))+`<p>${!S.b?"첫 토큰을 내려고 질문 4개의 K·V를 한 번에 만들어요.":S.b===1?`질문 4개를 계산해 선반에 올렸어요. 모두 <b>4번</b>이에요.`:`새로 1개만 계산해 모두 <b>${yesC(P0,S.b)}번</b>이에요. 없었다면 ${noC(P0,S.b)}번이에요.`}</p>`,
       r:`층마다 선반이 따로 있어요. 새 토큰의 Q는 이 선반의 K를 훑고 V를 가져와요.`,
       scene:S=>{ const n=S.b?yesC(P0,S.b):0, chip=part("aiaccel3Gpu","gpu",-200,-90), sh=part("aiaccel3Shelf","shelf",80,60,{mx:9,cnt:n,hot:S.b>1?n-1:-1}); return {B:[chip,sh],L:[above(chip,S.b>1?"새 토큰 1개만":S.b?"질문 4개":"대기"),under(sh,`KV 캐시 ${n}칸 참`)],W:[{...link(chip,sh,{turn:"x"}),flow:S.b?go2(1.2,"sun",S.b>1?1:4):null}]}; }},
      {n:"길어지면",k:"직접 해보기",h:"길수록 차이가 벌어져요",
       b:`<p>답을 500토큰 낸다고 해요. 질문 길이를 바꿔 가며 K·V를 만드는 횟수를 견줘 보세요.</p>`,
       c:S=>{ const p=LEN[S.len]; return ctl(picks("질문 길이","len",LEN.map(v=>num(v)+"토큰"),S.len))+`<p>캐시 없이: 500×${num(p)} + 500×499÷2 = <b>${num(noC(p,500))}번</b><br>캐시: ${num(p)} + 499 = <b>${num(yesC(p,500))}번</b>, 약 ${num(noC(p,500)/yesC(p,500))}분의 1이에요.</p>`; },
       r:`이 횟수는 층 하나 기준이에요. 층이 여러 개면 양쪽 모두 층 수만큼 곱해져요.`,
       scene:S=>{ const p=LEN[S.len], a=noC(p,500), b=yesC(p,500), top=noC(LEN.at(-1),500), u=v=>Math.max(4,Math.sqrt(v/top)*230), A=part("bar","no",-110,0,{h:u(a),m:"bad",grow:1}), B=part("bar","yes",110,0,{h:u(b),m:"green",grow:1}); return {B:[A,B],L:[above(A,"캐시 없이 "+big(a)),above(B,"캐시 "+big(b),{tone:"ok"}),under(A,"높이는 제곱근 눈금")],V:[[-110,0,240]]}; }},
      {n:"두 단계",k:"직접 해보기",h:"처음 읽기와 하나씩 내기",
       b:`<p>질문을 한꺼번에 읽어 선반을 채우는 일이 <b>프리필</b>, 토큰을 하나씩 내는 일이 <b>디코딩</b>이에요.</p>`,
       c:S=>ctl(picks("어떤 일인가요?","ask",["일 1","일 2","일 3","일 4"],S.ask)+`<p><b>${KINDS[S.ask][0]}</b></p>`+picks("어느 단계일까요?","pick",["프리필","디코딩"],S.pick))+`<p>${S.pick<0?"단계를 골라 보세요.":S.pick!==KINDS[S.ask][1]?"다시 골라 봐요. 한꺼번에 읽는지, 하나를 내는지 보세요.":KINDS[S.ask][1]?"맞아요. 토큰 하나를 내는 디코딩이에요. 앞 토큰이 나와야 다음을 시작해요.":"맞아요. 여러 토큰을 동시에 계산할 수 있는 프리필이에요."}</p>`,
       scene:S=>{ const dec=KINDS[S.ask][1], n=dec?1:8, chip=part("aiaccel3Gpu","gpu",120,0,{st:dec?"ok":"busy"}), t=seq(n,i=>part("pack","q"+i,-230+(i%4)*56,-42+Math.floor(i/4)*84*(dec?0:1)+(dec?42:0),{m:dec?"sun":"acc"})), sh=part("aiaccel3Shelf","shelf",120,150,{mx:10,cnt:dec?9:8,hot:dec?8:-1}); return {B:[...t,chip,sh],L:[above(chip,dec?"디코딩":"프리필",{tone:""}),under(t.at(-1),dec?"토큰 1개":"토큰 여러 개"),under(sh,"KV 캐시")],W:[{...link(t[dec?0:3],chip,{turn:"x"}),flow:go2(dec?2:1,"sun",dec?1:4)},{...link(chip,sh),flow:go2(1.4,"acc",1)}],V:[[-260,-60,0]]}; }},
      {n:"시간",k:"직접 해보기",h:"캐시가 없으면 얼마나 걸릴까",
       b:`<p>질문 1,000토큰이에요. 토큰 하나 분량의 계산에 <b>0.1ms</b>가 든다고 어림해요. 답 길이를 바꿔 보세요.</p>`,
       c:S=>{ const G=[1,10,100,500,1000], g=G[S.g], a=noC(1000,g)*STEP, b=yesC(1000,g)*STEP; return ctl(range("답 길이","g",S.g,0,4,1,num(g)+"토큰","짧게","길게"))+`<p>${g===1?"토큰 하나만 내면 다시 계산할 것이 없어 <b>똑같아요.</b>":`캐시 없이 <b>${ms(a)}</b>, 캐시를 쓰면 <b>${ms(b)}</b>예요. 답이 길수록 차이가 커요.`}</p>`; },
       r:`계산 횟수만 따진 어림이에요. 실제 디코딩은 메모리 읽기 때문에 더 걸려요.`,
       scene:S=>{ const g=[1,10,100,500,1000][S.g], a=noC(1000,g)*STEP, b=yesC(1000,g)*STEP, mx=noC(1000,1000)*STEP, ck=(id,x,v,st)=>part("clock",id,x,0,{t:Math.max(.02,Math.sqrt(v/mx)*.98),w:110,d:100,h:130,st}), A=ck("c1",-130,a,a>b?"bad":"ok"), B=ck("c2",130,b,"ok"); return {B:[A,B],L:[above(A,"캐시 없이 "+ms(a),{tone:a>b?"bad":"mute"}),above(B,"캐시 "+ms(b),{tone:"ok"})]}; }},
      {n:"치르는 값",k:"직접 해보기",h:"계산을 아끼고 메모리를 써요",
       b:`<p>공짜는 아니에요. 토큰이 늘 때마다 선반에 K·V가 쌓여서 <b>메모리</b>를 차지해요.</p>`,
       c:S=>ctl(picks("지금까지 토큰","len",LEN.map(v=>num(v)+"토큰"),S.len))+`<p>${num(LEN[S.len])}토큰이면 선반도 <b>${num(LEN[S.len])}쌍</b>이에요. 길이에 그대로 비례해 늘어요. 얼마나 큰지는 다음 레슨에서 계산해요.</p>`,
       r:`대화가 끝나면 선반을 비워 다음 사람에게 내줘요. 긴 대화는 그만큼 자리를 오래 써요.`,
       scene:S=>{ const k=S.len, sh=part("aiaccel3Shelf","shelf",-80,0,{mx:16,cnt:[2,4,9,16][k],w:340}), t=part("aiaccel3Tank","mem",210,0,{seg:[[[.02,.06,.3,.95][k],"sun"]]}); return {B:[sh,t],L:[under(sh,"KV 캐시"),above(t,"메모리 사용"),under(t,num(LEN[k])+"토큰")],W:[{...link(sh,t),flow:go2(1.6)}]}; }}
    ]};
})();

const KVSIZE=(()=>{
  const LS=[16,32,64], HS=[16,32,64], DS=[64,128], KH=[32,8,1], FMT=["FP16","FP8","INT4"], BY=[2,1,.5], TL=[1024,4096,16384,65536], NS=[1,4,16,64], CHIP=[24,48,80,160];
  const per=(L=32,H=32,d=128,b=2)=>2*L*H*d*b, W=16e9, room=m=>m*1e9-W-4e9;
  const fit=(m,T,p=per())=>Math.max(0,Math.floor(room(m)/(p*T)));
  const lens=memo(()=>{ const r=rng(11); return seq(16,()=>200+Math.floor(r()*r()*7800)); });
  const tank=(o)=>part("aiaccel3Tank","mem",o.x??0,0,o);
  return {id:"kv-size",title:"KV 캐시 크기 계산",sub:"식 하나로, 대화 몇 개가 칩 메모리에 들어갈지 미리 알 수 있어요.",legend:"파라미터 80억 개 예시 모델(가중치 16GB)로 식을 계산했어요.",key:"KV 캐시 크기 헤드 층 GQA 헤드 공유 메모리 양자화 페이지",
    init:()=>({step:0,li:1,hi:1,di:1,t:1,n:2,mem:2,kh:0,f:0,how:0}),
    goals:[["크기 식의 여섯 칸",0],["길이와 사람 수의 곱",2],["가중치와 나눠 쓰는 메모리",3],["몇 명까지 받을까",4],["크기를 줄이는 방법",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["곱하는 값","6개",1]];
      if(s===1) return [["토큰 하나",bytes(per(LS[S.li],HS[S.hi],DS[S.di])),1]];
      if(s===2) return [["대화 하나",bytes(per()*TL[S.t]),0],["모두",bytes(per()*TL[S.t]*NS[S.n]),1]];
      if(s===3){ const kv=per()*4096*NS[S.n]/1e9; return [["가중치","16GB",0],["KV 캐시",bytes(kv*1e9),1],["80GB 중",16+kv>80?"넘쳐요":`${Math.round((16+kv)/80*100)}%`,16+kv>80]]; }
      if(s===4) return [["대화 하나",bytes(per()*TL[S.t]),0],["동시에",fit(CHIP[S.mem],TL[S.t])+"개",1]];
      if(s===5) return [["K·V 헤드",KH[S.kh]+"개",0],["대화 하나",bytes(per(32,KH[S.kh])*4096),1]];
      if(s===6) return [["숫자 하나",BY[S.f]+"바이트",0],["대화 하나",bytes(per(32,32,128,BY[S.f])*4096),1]];
      const u=lens().reduce((a,b)=>a+b,0), r=S.how?lens().reduce((a,b)=>a+Math.ceil(b/256)*256,0):16*8192; return [["잡아 둔 자리",bytes(per()*r),0],["실제로 쓰는 비율",pct(u/r),1]]; },
    steps:[
      {n:"식",k:"개념",h:"상자 여섯 개를 곱해요",
       b:`<p>KV 캐시 크기 = <b>2 × 층 수 × 헤드 수 × 헤드 크기 × 길이 × 바이트</b></p>`+`<table class="calc"><tr><td><b>2</b></td><td>K와 V, 두 벌</td></tr><tr><td><b>층, 헤드</b></td><td>선반이 몇 개인지</td></tr><tr><td><b>헤드 크기</b></td><td>한 칸에 든 숫자 수</td></tr><tr><td><b>길이, 바이트</b></td><td>토큰 수, 숫자 하나의 크기</td></tr></table>`,
       r:`대화가 여러 개면 여기에 동시 대화 수를 한 번 더 곱해요.`,
       scene:()=>{ const s=seq(3,i=>part("aiaccel3Shelf","sh"+i,-40+i*40,-130+i*130,{mx:8,cnt:6})); return {B:s,L:[under(s[2],"층마다 K와 V 선반"),above(s[0],"헤드마다 칸이 나뉘어요")]}; }},
      {n:"값 넣기",k:"직접 해보기",h:"토큰 하나가 차지하는 크기",
       b:`<p>길이를 1, 형식을 FP16(2바이트)으로 두면 토큰 하나의 크기예요. 값을 바꿔 보세요.</p>`,
       c:S=>{ const L=LS[S.li],H=HS[S.hi],d=DS[S.di]; return ctl(picks("층 수","li",LS.map(v=>v+"층"),S.li)+picks("헤드 수","hi",HS.map(v=>v+"개"),S.hi)+picks("헤드 크기","di",DS.map(String),S.di))+`<p>2×${L}×${H}×${d}×2 = <b>${num(per(L,H,d))}바이트</b></p>`; },
       scene:S=>{ const k=per(LS[S.li],HS[S.hi],DS[S.di])/per(64,64,128), t=part("pack","tk",-190,0,{text:"토큰 1",w:90,d:70,h:50,m:"sun"}), b=part("bar","sz",120,0,{w:100,d:90,h:6+k*220,m:"acc",grow:1}); return {B:[t,b],L:[under(t,"토큰 하나"),above(b,bytes(per(LS[S.li],HS[S.hi],DS[S.di])))],W:[{...link(t,b),flow:go2(1.6)}],V:[[120,0,240]]}; }},
      {n:"곱해져요",k:"직접 해보기",h:"길이와 대화 수가 곱해져요",
       b:`<p>토큰 하나는 524KB예요. 대화 길이와 <b>동시에 받는 대화 수</b>를 함께 늘려 보세요.</p>`,
       c:S=>ctl(range("대화 길이","t",S.t,0,3,1,num(TL[S.t])+"토큰","짧게","길게")+range("동시 대화","n",S.n,0,3,1,NS[S.n]+"개","1개","64개"))+`<p>524KB × ${num(TL[S.t])} × ${NS[S.n]} = <b>${bytes(per()*TL[S.t]*NS[S.n])}</b></p>`,
       r:`둘 다 4배면 16배가 돼요. 긴 대화를 많이 받는 서비스가 메모리를 많이 써요.`,
       scene:S=>{ const n=NS[S.n], v=seq(n>16?16:n,i=>part("bar","b"+i,-105+(i%4)*70,-105+Math.floor(i/4)*70,{w:48,d:48,h:[14,42,100,200][S.t],m:"sun",grow:1})); return {B:v,L:[above(v[0],`대화당 ${bytes(per()*TL[S.t])}`),under(v.at(-1),n>16?"기둥 하나가 대화 4개":`대화 ${n}개`)],V:[[-105,-105,220],[105,105,0]]}; }},
      {n:"나눠 써요",k:"직접 해보기",h:"가중치와 같은 메모리를 써요",
       b:`<p>칩 메모리 80GB에 가중치 16GB가 먼저 자리를 잡아요. 남는 곳에 KV 캐시가 들어가요. 대화는 4,096토큰이에요.</p>`,
       c:S=>{ const kv=per()*4096*NS[S.n]/1e9; return ctl(range("동시 대화","n",S.n,0,3,1,NS[S.n]+"개","1개","64개"))+`<p>16GB + ${bytes(kv*1e9)} ${16+kv>80?`= 80GB를 <b>넘어요.</b> 이대로는 다 받을 수 없어요.`:`= <b>${num1(16+kv)}GB</b>, 80GB 안에 들어가요.`}</p>`; },
       r:`실제로는 중간 계산에 쓸 자리도 남겨 둬야 해서 빠듯하게 채우지 않아요.`,
       scene:S=>{ const kv=per()*4096*NS[S.n]/1e9, over=16+kv>80, t=tank({w:120,d:110,h:220,seg:[[16/80,"violet"],[Math.min(kv,64)/80,over?"bad":"sun"]],st:over?"bad":"ok"}), g=part("aiaccel3Gpu","gpu",-230,60); return {B:[g,t],L:[under(g,"칩"),above(t,over?"80GB 넘침":"80GB",{tone:over?"bad":"mute"}),{id:"a",x:110,y:-20,z:24,dy:0,text:"가중치 16GB"},{id:"b",x:110,y:-20,z:100,dy:0,text:"KV "+bytes(kv*1e9),tone:over?"bad":"sun"}],W:[{...link(g,t),flow:go2(1.6)}],V:[[200,0,100]]}; }},
      {n:"몇 명",k:"직접 해보기",h:"한 칩에 대화 몇 개가 들어갈까",
       b:`<p>(칩 메모리 − 가중치 16GB − 여유 4GB) ÷ 대화 하나의 크기를 구해 <b>내림</b>해요.</p>`,
       c:S=>{ const m=CHIP[S.mem], T=TL[S.t], n=fit(m,T); return ctl(picks("칩 메모리","mem",CHIP.map(v=>v+"GB"),S.mem)+range("대화 길이","t",S.t,0,3,1,num(T)+"토큰","짧게","길게"))+`<p>(${m}−16−4)GB ÷ ${bytes(per()*T)} → <b>${n}개</b>${n?"예요.":". 하나도 다 못 담아요."}</p>`; },
       r:`칩 메모리를 두 배로 하면 빼는 몫은 그대로라 받는 대화는 두 배보다 더 늘어요.`,
       scene:S=>{ const n=fit(CHIP[S.mem],TL[S.t]), show=Math.min(n,24), p=seq(show,i=>part("person","u"+i,-40+(i%6)*52,-80+Math.floor(i/6)*54,{m:["acc","sun","violet","green"][i%4],h:46})), g=part("aiaccel3Gpu","gpu",-230,0,{st:n?"ok":"bad"}); return {B:[g,...p],L:[under(g,`${CHIP[S.mem]}GB 칩`),{id:"c",x:90,y:-80,z:50,dy:-40,text:n>24?`${n}개 중 24개만 그렸어요`:`동시에 ${n}개`,tone:n?"ok":"bad"}],W:n?[{...link(g,p[0],{turn:"x"}),flow:go2(1.6)}]:[],V:[[-40,-80,0],[220,82,0],[90,-80,110]]}; }},
      {n:"헤드 공유",k:"직접 해보기",h:"K·V 선반을 함께 써요",
       b:`<p>Q 헤드 32개는 그대로 두고, 여러 Q 헤드가 <b>K·V 헤드 하나를 같이</b> 보게 만든 모델이 있어요.</p>`,
       c:S=>{ const k=KH[S.kh]; return ctl(picks("K·V 헤드 수","kh",KH.map(v=>v+"개"),S.kh))+`<p>대화 하나(4,096토큰)가 <b>${bytes(per(32,k)*4096)}</b>예요. ${k===32?"Q 헤드마다 자기 선반이 있어요.":`처음의 <b>${32/k}분의 1</b>이에요.${k===1?" 그만큼 품질이 떨어지기 쉬워요.":""}`}</p>`; },
       r:`몇 개씩 묶는 방식을 GQA라고 해요. 모델을 만들 때 정하는 구조라 나중에 바꾸기 어려워요.`,
       scene:S=>{ const k=KH[S.kh], n=k===32?8:k===8?2:1, q=seq(8,i=>part("pack","q"+i,-260+i*75,-110,{text:"Q",m:"acc",fs:15})), s=seq(n,i=>part("aiaccel3Shelf","kv"+i,-260+(i+.5)*600/n-37,90,{w:n===8?58:150,mx:n===8?1:3,cnt:n===8?1:3})); return {B:[...q,...s],L:[above(q[0],"Q 헤드 32개 (8개만)"),under(s[0],`K·V 헤드 ${k}개`,{tone:"sun"})],W:q.map((b,i)=>link(b,s[Math.floor(i*n/8)],{turn:"y"})).map((l,i)=>{ const b=q[i], t=s[Math.floor(i*n/8)], bx=b.x+b.w/2, tx=t.x+t.w/2; return {p:[[bx,-84,3],[bx,-10,3],[tx,-10,3],[tx,48,3]],tone:"road"}; })}; }},
      {n:"형식 낮추기",k:"직접 해보기",h:"숫자를 작게 적어 담아요",
       b:`<p>K·V를 FP16보다 <b>작은 형식</b>으로 저장할 수도 있어요. 대화는 4,096토큰이에요.</p>`,
       c:S=>ctl(picks("저장 형식","f",FMT,S.f))+`<p>바이트가 ${BY[S.f]}라서 대화 하나가 <b>${bytes(per(32,32,128,BY[S.f])*4096)}</b>예요. ${["기준이 되는 크기예요.","절반이 돼요. 반올림 오차는 생겨요.","4분의 1이에요. 오차가 커서 답 품질을 확인해야 해요."][S.f]}</p>`,
       r:`INT4는 값 여러 개가 함께 쓰는 배율도 저장해서 실제로는 조금 더 커요.`,
       scene:S=>{ const b=seq(3,i=>part("bar","f"+i,-150+i*150,0,{w:80,d:70,h:200*BY[i]/2,m:i===S.f?"sun":"steel",grow:1})); return {B:b,L:b.map((x,i)=>above(x,`${FMT[i]} ${bytes(per(32,32,128,BY[i])*4096)}`,{tone:i===S.f?"sun":"mute"}))}; }},
      {n:"조각 잡기",k:"직접 해보기",h:"자리는 쓰는 만큼만 잡아요",
       b:`<p>대화 16개의 실제 길이는 제각각이에요. <b>최대 8,192토큰</b>을 미리 잡는 것과 256토큰 조각으로 늘리는 것을 견줘요.</p>`,
       c:S=>{ const a=lens(), u=a.reduce((x,y)=>x+y,0); return ctl(picks("잡는 방법","how",["최대 길이 미리","256토큰 조각"],S.how))+`<p>${S.how?"조각마다 남는 자리는 <b>많아야 255토큰</b>이에요. 남긴 자리로 대화를 더 받아요.":`쓰는 건 평균 ${num(u/16)}토큰인데 8,192토큰씩 잡아서 <b>빈 자리가 커요.</b>`}</p>`; },
       r:`메모리를 쪽처럼 나눠 관리한다고 해서 페이지 방식이라고 불러요.`,
       scene:S=>{ const a=lens(), B=[], L=[]; a.forEach((n,i)=>{ const x=-275+i*37, r=S.how?Math.ceil(n/256)*256:8192; B.push({id:"u"+i,x,y:-20,z:0,w:24,d:40,h:Math.max(3,n/8192*190),tone:"acc"}); if(r-n>40) B.push({id:"e"+i,x,y:-20,z:n/8192*190,w:24,d:40,h:(r-n)/8192*190,tone:"ghost"}); }); L.push({id:"m",x:-260,y:0,z:200,dy:-20,text:S.how?"조각만큼":"8,192토큰씩",tone:S.how?"ok":"sun"},{id:"n",x:0,y:40,z:0,dy:46,text:"대화 16개 (진한 부분이 실제 사용)",tone:"mute"}); return {B,L,V:[[-275,0,200],[300,0,0]]}; }}
    ]};
})();

const DECODEBW=(()=>{
  const PS=[1,8,30,70,200], BW=[100,500,1000,2000,4000], FMT=["FP16","INT8","INT4"], BY=[2,1,.5];
  const CELL=[[8,0],[8,2],[70,0],[70,1]], rate=(p,b,bw=1000)=>bw/(p*b), r1=v=>v>=100?num(v):String(Math.round(v*10)/10);
  const PEAK=100, ORDER=[1,0,2,3];
  const NS=[1,2,4,8,16], comm=n=>n>1?32*.01:0, multi=n=>140/n+comm(n);
  const KVL=[0,4096,16384,65536], kvGB=t=>t*524288/1e9;
  return {id:"decode-bandwidth",title:"디코딩은 대역폭이 한계",sub:"토큰 하나를 낼 때마다 가중치를 통째로 읽어요. 그 속도가 말 속도를 정해요.",legend:"칩과 모델의 숫자는 예시이고, 속도는 대역폭 ÷ 읽는 바이트로 계산한 상한이에요.",key:"대역폭 토큰 속도 tokens per second 루프라인 연산 강도 HBM",
    init:()=>({step:0,p:1,bw:2,cell:0,guess:-1,got:0,f:0,n:0,len:2,kv:0}),
    enter:S=>{ S.guess=-1; S.got=0; S.cell=0; }, changed:(S,k)=>{ if(k==="cell") S.guess=-1; if(k==="guess"&&S.guess===0) S.got|=1<<S.cell; },
    goals:[["토큰 하나에 읽는 양",0],["속도의 상한 구하기",1],["모델과 형식에 따른 속도",2],["루프라인에서의 위치",3],["칩을 나누는 효과",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["파라미터",PS[S.p]*10+"억 개",0],["읽는 양",num(PS[S.p]*2)+"GB",1]];
      if(s===1) return [["대역폭",num(BW[S.bw])+"GB/s",0],["초당 토큰",r1(rate(8,2,BW[S.bw])),1]];
      if(s===2) return [["맞힌 칸",[0,1,2,3].filter(i=>S.got>>i&1).length+" / 4",1]];
      if(s===3) return [["연산 강도",num1(2/BY[S.f])+"FLOP/B",0],["낼 수 있는 속도",2/BY[S.f]+"TFLOP/s",1],["최대의",(2/BY[S.f])+"%",0]];
      if(s===4) return [["읽는 양",num1(16+kvGB(KVL[S.kv]))+"GB",0],["초당 토큰",r1(1000/(16+kvGB(KVL[S.kv]))),1]];
      if(s===5) return [["토큰 하나",ms(multi(NS[S.n])),0],["초당 토큰",NS[S.n]*80<140?"안 들어가요":r1(1000/multi(NS[S.n])),1]];
      if(s===6){ const g=[50,200,1000,4000][S.len]; return [["읽은 총량",bytes(g*16e9),0],["걸리는 시간",ms(g*16),1]]; }
      return [["초당 토큰 상한","62.5",1]]; },
    steps:[
      {n:"전부 읽기",k:"직접 해보기",h:"토큰 하나에 가중치를 다 읽어요",
       b:`<p>디코딩 한 번은 모든 층을 지나요. 그래서 가중치를 <b>처음부터 끝까지</b> 메모리에서 읽어 와야 해요. FP16이에요.</p>`,
       c:S=>ctl(picks("파라미터 수","p",PS.map(v=>v*10+"억"),S.p))+`<p>${PS[S.p]*10}억 개 × 2바이트 = <b>${num(PS[S.p]*2)}GB</b>를 토큰 하나마다 읽어요.</p>`,
       r:`전문가 섞기(MoE) 같은 구조는 일부 가중치만 읽어요. 여기서는 다 읽는 모델이에요.`,
       scene:S=>{ const k=[.3,.55,.9,1.3,1.9][S.p], db=part("db","w",-180,0,{w:70+k*50,d:70+k*50,h:40+k*90,n:4}), g=part("aiaccel3Gpu","gpu",80,0), t=part("pack","out",260,0,{text:"토큰",m:"sun",w:56}); return {B:[db,g,t],L:[above(db,`가중치 ${num(PS[S.p]*2)}GB`),above(g,"칩"),under(t,"1개")],W:[{...link(db,g),flow:go2(1.4,"sun",4)},{...link(g,t),flow:go2(1.4,"acc",1)}],V:[[-180,0,220]]}; }},
      {n:"속도 상한",k:"직접 해보기",h:"대역폭 ÷ 읽는 바이트",
       b:`<p>1초에 옮길 수 있는 양이 <b>대역폭</b>이에요. 16GB 모델이면 <b>초당 토큰 = 대역폭 ÷ 16GB</b>가 상한이에요.</p>`,
       c:S=>ctl(range("대역폭","bw",S.bw,0,4,1,num(BW[S.bw])+"GB/s","느림","빠름"))+`<p>${num(BW[S.bw])} ÷ 16 = <b>초당 ${r1(rate(8,2,BW[S.bw]))}토큰</b><br>토큰 하나에 적어도 ${ms(16000/BW[S.bw])}예요.</p>`,
       r:`계산 장치가 아무리 빨라도 가중치가 도착하기 전에는 끝낼 수 없어요.`,
       scene:S=>{ const k=S.bw/4, db=part("db","w",-200,0,{n:4}), g=part("aiaccel3Gpu","gpu",180,0), road=part("belt","pipe",-10,0,{w:200,d:20+k*90,h:14}); return {B:[db,road,g],L:[under(db,"16GB"),above(road,num(BW[S.bw])+"GB/s",{tone:"sun"}),under(g,`초당 ${r1(rate(8,2,BW[S.bw]))}토큰`)],W:[{p:[[-145,0,18],[112,0,18]],tone:"road",flow:{n:2+S.bw,dur:2.6-k*1.8,tone:"sun"}}],V:[[0,80,0],[0,-80,0]]}; }},
      {n:"표 채우기",k:"직접 해보기",h:"모델과 형식마다 달라요",
       b:`<p>대역폭 1,000GB/s예요. 칸을 고르고 <b>초당 토큰 상한</b>을 맞혀 보세요. 모델 크기 × 바이트로 나눠요.</p>`,
       c:S=>{ const [p,f]=CELL[S.cell], v=rate(p,BY[f]), o=[v,v*2,v/2]; return ctl(picks("칸","cell",CELL.map(([p,f])=>`${p*10}억 ${FMT[f]}`),S.cell)+`<div class="lb">1,000 ÷ (${p*10}억 × ${BY[f]}바이트) = ?</div><div class="picks">${mixed("c"+S.cell,o).map(i=>`<button type="button" data-set="guess" data-val="${i}" aria-pressed="${S.guess===i}">${r1(o[i])}</button>`).join("")}</div>`)+`<p>${S.guess<0?"하나를 골라 보세요.":S.guess?"아니에요. 읽는 GB를 먼저 구해 보세요.":`맞아요. ${num1(p*BY[f])}GB를 읽으니 초당 ${r1(v)}토큰이에요.`}</p>`; },
       scene:S=>{ const B=CELL.map(([p,f],i)=>part("bar","c"+i,-210+i*140,0,{w:70,d:64,h:S.got>>i&1?10+rate(p,BY[f])*1.6:10,m:i===S.cell?"sun":S.got>>i&1?"acc":"steel",grow:1})); return {B,L:B.map((b,i)=>above(b,S.got>>i&1?r1(rate(CELL[i][0],BY[CELL[i][1]]))+"/초":"?",{tone:i===S.cell?"sun":"mute"})).concat(under(B[S.cell],`${CELL[S.cell][0]*10}억 ${FMT[CELL[S.cell][1]]}`)),V:[[-210,0,220]]}; }},
      {n:"루프라인",k:"직접 해보기",h:"지붕 아래 낮은 곳에 있어요",
       b:`<p>한 사람 디코딩은 가중치 하나를 읽어 곱셈·덧셈 <b>2번</b>만 해요. 연산 강도 = 계산 ÷ 바이트라서 아주 낮아요.</p>`,
       c:S=>ctl(picks("가중치 형식","f",FMT,S.f))+`<p>2 ÷ ${BY[S.f]}바이트 = <b>${2/BY[S.f]}FLOP/B</b><br>1,000GB/s × ${2/BY[S.f]} = <b>${2/BY[S.f]}TFLOP/s</b>. 최대 ${PEAK}TFLOP/s의 ${2/BY[S.f]}%예요.</p>`,
       r:`2장의 루프라인에서 연산 강도가 낮은 왼쪽 비탈, 곧 대역폭이 정하는 구간이에요.`,
       scene:S=>{ const v=2/BY[S.f], a=part("bar","peak",-110,0,{w:90,d:80,h:210,m:"steel"}), b=part("bar","got",110,0,{w:90,d:80,h:Math.max(4,v*2.1),m:"sun",grow:1}); return {B:[a,b],L:[above(a,`최대 ${PEAK}TFLOP/s`),above(b,`지금 ${v}TFLOP/s`,{tone:"sun"}),under(a,"칩의 계산 능력"),under(b,"실제로 쓰는 만큼")],V:[[110,0,230]]}; }},
      {n:"KV도 읽기",k:"직접 해보기",h:"대화가 길면 읽을 것이 늘어요",
       b:`<p>가중치 말고 <b>KV 캐시</b>도 토큰마다 읽어요. 토큰 하나당 524KB, 대역폭 1,000GB/s로 계산해요.</p>`,
       c:S=>{ const t=KVL[S.kv], v=kvGB(t); return ctl(picks("지금까지 토큰","kv",KVL.map(v=>v?num(v):"거의 0"),S.kv))+`<p>16GB + ${num1(v)}GB → <b>초당 ${r1(1000/(16+v))}토큰</b>${t?`. 처음보다 ${Math.round((1-16/(16+v))*100)}% 느려요.`:"이에요."}</p>`; },
       r:`그래서 긴 대화에서는 헤드 공유나 작은 형식이 속도에도 도움이 돼요.`,
       scene:S=>{ const v=kvGB(KVL[S.kv]), db=part("db","w",-200,-80,{n:4}), sh=part("aiaccel3Shelf","kv",-200,110,{w:180,mx:8,cnt:[0,2,4,8][S.kv]}), g=part("aiaccel3Gpu","gpu",150,0); return {B:[db,sh,g],L:[above(db,"가중치 16GB"),under(sh,`KV ${num1(v)}GB`,{tone:"sun"}),above(g,"칩")],W:[{...link(db,g,{at:0}),flow:go2(1.4,"sun",3)},{...link(sh,g,{at:30}),flow:S.kv?go2(1.4,"acc",S.kv):null}]}; }},
      {n:"칩 나누기",k:"직접 해보기",h:"여러 칩이 동시에 읽어요",
       b:`<p>700억 개 모델(FP16, 140GB)을 칩에 나눠 담아요. 칩마다 80GB, 1,000GB/s예요. 칩 사이 통신은 0.32ms로 잡아요.</p>`,
       c:S=>{ const n=NS[S.n]; return ctl(range("칩 수","n",S.n,0,4,1,n+"개","1개","16개"))+`<p>${n*80<140?"140GB가 80GB 칩 하나에 <b>들어가지 않아요.</b>":`140 ÷ ${n} = ${num1(140/n)}ms, 통신을 더해 <b>${num1(multi(n))}ms</b>예요. 빨라진 배수는 ${n}보다 <b>조금 작아요.</b>`}</p>`; },
       r:`통신 0.32ms는 층 32개마다 0.01ms씩 든다고 둔 예시예요. 나누는 법은 4장에서 봐요.`,
       scene:S=>{ const n=NS[S.n], g=seq(n,i=>part("aiaccel3Gpu","g"+i,-180+(i%4)*(150),(Math.floor(i/4)-(Math.ceil(n/4)-1)/2)*140,{st:n<2?"bad":"ok"})); return {B:g,L:[above(g[0],n<2?"다 못 담아요":`칩마다 ${num1(140/n)}GB`,{tone:n<2?"bad":"sun"}),under(g.at(-1),`칩 ${n}개`)],W:g.slice(1).filter((_,i)=>(i+1)%4).map(b=>{ const i=g.indexOf(b); return {...link(g[i-1],b),flow:go2(1.2,"acc",1)}; }),V:[[-250,0,0],[340,0,0]]}; }},
      {n:"긴 답",k:"직접 해보기",h:"말이 길수록 그만큼 더 읽어요",
       b:`<p>16GB 모델, 1,000GB/s라면 토큰 하나에 16ms예요. 답 길이를 바꿔 보세요.</p>`,
       c:S=>{ const G=[50,200,1000,4000], g=G[S.len]; return ctl(range("답 길이","len",S.len,0,3,1,num(g)+"토큰","짧게","길게"))+`<p>16GB × ${num(g)} = <b>${bytes(g*16e9)}</b>를 읽어요. 적어도 <b>${ms(g*16)}</b> 걸려요.</p>`; },
       r:`그래서 짧게 답하라고 하면 기다림과 비용이 함께 줄어드는 경우가 많아요.`,
       scene:S=>{ const n=[2,4,8,14][S.len], t=seq(n,i=>part("pack","a"+i,-80+(i%7)*56,-30+Math.floor(i/7)*70,{m:"sun"})), db=part("db","w",-250,0,{n:4}), ck=part("clock","ck",-80,-150,{t:[.08,.2,.55,.98][S.len]}); return {B:[db,ck,...t],L:[under(db,"매번 16GB"),above(ck,ms([50,200,1000,4000][S.len]*16),{tone:"sun"}),under(t.at(-1),"낸 토큰")],W:[{...link(db,t[0]),flow:go2([2,1.5,1,.6][S.len])}],V:[[280,40,0]]}; }},
      {n:"상한일 뿐",k:"개념",h:"실제 속도는 이보다 낮아요",
       b:`<p>이 계산은 <b>넘을 수 없는 선</b>이에요. KV 읽기, 준비 시간, 덜 찬 대역폭 때문에 실제는 더 느려요.</p><p>그럼 읽은 가중치를 <b>여러 사람이 같이</b> 쓰면 어떨까요? 다음 레슨이에요.</p>`,
       r:`잰 속도가 상한의 절반이라면, 먼저 대역폭을 얼마나 채우는지부터 살펴봐요.`,
       scene:()=>{ const db=part("db","w",-220,0,{n:4}), g=part("aiaccel3Gpu","gpu",0,0), u=seq(4,i=>part("person","u"+i,230,-120+i*80,{m:["acc","sun","violet","green"][i]})); return {B:[db,g,...u],L:[under(db,"가중치 한 번"),above(g,"함께 계산"),under(u[3],"여러 사람")],W:[{...link(db,g),flow:go2(1.4)},...u.map(b=>({...link(g,b,{at:130}),flow:go2(1.4,"acc",1)}))]}; }}
    ]};
})();

const BATCHTRADE=(()=>{
  const PICKB=[1,2,4,8,16,32,64,128], KVR=.524, READ=16;
  const step=b=>READ+KVR*b, thr=b=>b/step(b)*1000;
  const memCap=(m,T)=>Math.max(0,Math.floor((m-16-4)*1e9/(524288*T)));
  const CH=[40,80,160], TT=[1000,4096,16384], RATE=[10,50,200];
  const SVC=[["채팅",30],["코드 자동완성",22],["밤새 문서 요약",70]];
  const best=ms_=>Math.floor((ms_-READ)/KVR);
  const r1=v=>v>=100?num(v):String(Math.round(v*10)/10);
  const users=(n,x=200,id="u")=>seq(n,i=>part("person",id+i,x+Math.floor(i/4)*48,(i%4-1.5)*56,{m:["acc","sun","violet","green"][i%4],h:46}));
  return {id:"batching",title:"묶어서 한꺼번에",sub:"읽은 가중치를 여러 사람이 같이 쓰면 처리량이 늘어요. 대신 치를 값이 있어요.",legend:"예시 칩(1,000GB/s, 100TFLOP/s)과 80억 개 모델(16GB)로 계산했어요.",key:"배치 batch 처리량 지연 throughput latency 연산 강도",
    init:()=>({step:0,b:8,g:3,view:0,mem:1,t:1,rate:1,w:8,svc:0,pb:16}),
    goals:[["가중치 함께 쓰기",0],["배치와 연산 강도",1],["계산 한계가 되는 곳",2],["처리량과 기다림",3],["메모리가 막는 배치",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["배치",S.b+"명",0],["한 사람 몫",num1(16/S.b)+"GB",1]];
      if(s===1) return [["연산 강도",S.b+"FLOP/B",1],["낼 수 있는 속도",Math.min(100,S.b)+"TFLOP/s",0]];
      if(s===2){ const c=.16*S.pb; return [["읽기","16ms",0],["계산",num1(c)+"ms",0],["한계",S.pb<100?"대역폭":S.pb>100?"계산":"둘 다",1]]; }
      if(s===3){ const b=PICKB[S.g]; return [["초당 토큰(모두)",r1(thr(b)),1],["토큰 간격",ms(step(b)),0]]; }
      if(s===4){ return [["최대 배치",memCap(CH[S.mem],TT[S.t])+"명",1],["계산 한계 배치","100명",0]]; }
      if(s===5){ return [["모이길 기다림",ms((S.w-1)/(2*RATE[S.rate])*1000),1]]; }
      if(s===6){ return [["토큰 간격",ms(step(S.pb)),0],["목표",SVC[S.svc][1]+"ms 이하",0],["초당 토큰",r1(thr(S.pb)),1]]; }
      return [["배치 32","초당 "+r1(thr(32)),1]]; },
    steps:[
      {n:"같이 읽기",k:"직접 해보기",h:"한 번 읽어 여러 명을 처리해요",
       b:`<p>16GB를 읽는 동안 여러 사람의 다음 토큰을 <b>함께</b> 계산할 수 있어요. 이렇게 묶는 것이 <b>배치</b>예요.</p>`,
       c:S=>ctl(range("함께 처리하는 사람","b",S.b,1,64,1,S.b+"명","1명","64명"))+`<p>한 번 읽은 16GB를 ${S.b}명이 나눠 쓰니 한 사람 몫은 <b>${num1(16/S.b)}GB</b>예요.</p>`,
       r:`버스와 같아요. 한 번 움직이는 비용은 비슷한데 태운 사람이 많을수록 한 사람 몫이 싸져요.`,
       scene:S=>{ const db=part("db","w",-260,0,{n:4}), g=part("aiaccel3Gpu","gpu",-50,0), u=users(Math.min(16,Math.ceil(S.b/4)),130); return {B:[db,g,...u],L:[under(db,"16GB 한 번"),above(g,`배치 ${S.b}`),under(u.at(-1),S.b>16?"사람 하나가 4명":"사람")],W:[{...link(db,g),flow:go2(1.6,"sun",3)},{...link(g,u[0],{at:70}),flow:go2(1.2,"acc",2)}],V:[[290,0,0],[130,100,0]]}; }},
      {n:"강도 오름",k:"직접 해보기",h:"배치가 크면 연산 강도가 올라요",
       b:`<p>읽는 양은 16GB 그대로인데 계산은 사람 수만큼 늘어요. FP16이면 <b>연산 강도 = 배치 수</b>예요. 잠시 KV 읽기는 빼요.</p>`,
       c:S=>ctl(range("배치","b",S.b,1,128,1,S.b+"명","1명","128명"))+`<p>2 × 80억 × ${S.b} ÷ 16GB = <b>${S.b}FLOP/B</b><br>${S.b<100?`대역폭이 정해서 ${S.b}TFLOP/s예요.`:`계산 능력 100TFLOP/s에 닿았어요.`}</p>`,
       r:`꺾이는 점은 100TFLOP/s ÷ 1,000GB/s = 100FLOP/B예요.`,
       scene:S=>{ const xs=[1,25,50,75,100,128], B=chart(xs.map(x=>Math.min(100,x)),{sp:100,w:56,d:56,unit:2,id:"rf",tone:i=>xs[i]>=100?"sun":"acc"}), v=Math.min(100,S.b), m=part("bar","now",130,150,{w:80,d:70,h:Math.max(4,v*2),m:"violet",grow:1}); return {B:[...B,m],L:[above(m,`지금 ${v}TFLOP/s`),above(B[5],"지붕 100",{tone:"sun"}),under(B[0],"배치 1"),under(B[4],"100")],V:[[0,0,240]]}; }},
      {n:"꺾이는 곳",k:"직접 해보기",h:"어디부터 계산이 한계일까",
       b:`<p>한 걸음 시간은 <b>읽기 16ms</b>와 <b>계산 0.16ms × 배치</b> 중 긴 쪽이에요. 둘이 같아지는 배치를 찾아보세요.</p>`,
       c:S=>ctl(range("배치","pb",S.pb,4,200,4,S.pb+"명","4명","200명"))+`<p>${S.pb<100?`계산(${num1(.16*S.pb)}ms)이 더 짧아 <b>대역폭이 한계</b>예요. 더 태워도 16ms예요.`:S.pb>100?`계산이 ${num1(.16*S.pb)}ms로 더 길어졌어요. <b>계산이 한계</b>예요.`:"찾았어요. <b>100명</b>에서 읽기와 계산이 똑같이 16ms예요."}</p>`,
       r:`KV 캐시 읽기까지 넣으면 이 예시에서는 계산이 한계가 되지 않아요. 조건에 따라 달라요.`,
       scene:S=>{ const a=part("bar","rd",-110,0,{w:90,d:80,h:128,m:"violet"}), c=part("bar","cp",110,0,{w:90,d:80,h:Math.max(4,.16*S.pb*8),m:S.pb>100?"bad":S.pb===100?"sun":"acc",grow:1}); return {B:[a,c],L:[above(a,"읽기 16ms"),above(c,`계산 ${num1(.16*S.pb)}ms`,{tone:S.pb>100?"bad":""}),under(a,"메모리"),under(c,"연산")],V:[[110,0,270]]}; }},
      {n:"맞바꾸기",k:"직접 해보기",h:"처리량은 늘고 간격은 벌어져요",
       b:`<p>이제 KV 읽기(사람당 0.52ms)를 더해요. 한 걸음 = <b>16 + 0.52 × 배치</b> ms이고, 그 사이에 모두 한 토큰씩 받아요.</p>`,
       c:S=>{ const b=PICKB[S.g]; return ctl(range("배치","g",S.g,0,7,1,b+"명","1명","128명")+picks("그래프","view",["처리량","토큰 간격"],S.view))+`<p>배치 ${b}: 모두 합쳐 초당 <b>${r1(thr(b))}토큰</b>, 한 사람은 <b>${ms(step(b))}</b>마다 한 토큰이에요.</p>`; },
       r:`배치를 끝없이 키워도 처리량은 초당 약 1,900토큰(1÷0.524ms)을 넘지 못해요.`,
       scene:S=>{ const v=PICKB.map(S.view?step:thr), B=chart(v,{sp:80,w:50,d:60,unit:200/Math.max(...v),id:"tr",lag:20,tone:i=>i===S.g?"sun":S.view?"violet":"acc"}); return {B,L:[above(B[S.g],S.view?ms(v[S.g]):`초당 ${r1(v[S.g])}`,{tone:"sun"}),under(B[0],"배치 1"),under(B[7],"128")],V:[[0,0,240]]}; }},
      {n:"메모리 벽",k:"직접 해보기",h:"KV 캐시가 배치를 막아요",
       b:`<p>묶은 사람마다 선반이 필요해요. 가중치 16GB와 여유 4GB를 뺀 곳에 <b>다 들어가야</b> 해요.</p>`,
       c:S=>{ const n=memCap(CH[S.mem],TT[S.t]); return ctl(picks("칩 메모리","mem",CH.map(v=>v+"GB"),S.mem)+picks("대화 길이","t",TT.map(v=>num(v)+"토큰"),S.t))+`<p>최대 <b>${n}명</b>이에요. ${n<100?"계산 한계(100명)에 닿기 전에 메모리가 먼저 차요.":"이 조건에서는 메모리보다 다른 것을 먼저 따져요."}</p>`; },
       r:`길이가 긴 대화가 섞이면 받을 수 있는 인원이 줄어요. 서버는 남은 자리를 보고 받아요.`,
       scene:S=>{ const n=memCap(CH[S.mem],TT[S.t]), m=CH[S.mem], kv=n*524288*TT[S.t]/1e9, t=part("aiaccel3Tank","mem",-160,0,{w:110,d:100,h:220,seg:[[16/m,"violet"],[kv/m,"sun"]]}), show=Math.min(16,n), u=users(show,60); return {B:[t,...u],L:[above(t,`${m}GB`),under(t,"보라 가중치, 노랑 KV"),{id:"n",x:130,y:-84,z:46,dy:-30,text:n>16?`${n}명 중 16명만`:`${n}명`,tone:n?"ok":"bad"}],W:show?[{...link(t,u[0],{at:0}),flow:go2(1.6)}]:[],V:[[210,100,0],[60,-100,100]]}; }},
      {n:"모으기",k:"직접 해보기",h:"태울 사람을 기다리는 시간",
       b:`<p>정해진 인원이 다 모일 때까지 출발을 미루면, 먼저 온 사람은 <b>기다려야</b> 해요. 평균 (배치−1) ÷ (2×도착 속도)예요.</p>`,
       c:S=>ctl(range("배치","w",S.w,1,64,1,S.w+"명","1명","64명")+picks("초당 도착","rate",RATE.map(v=>v+"명"),S.rate))+`<p>${S.w===1?"혼자면 바로 출발해서 모으는 시간이 <b>0</b>이에요.":`평균 <b>${ms((S.w-1)/(2*RATE[S.rate])*1000)}</b> 기다려요. 손님이 뜸할수록 길어져요.`}</p>`,
       r:`그래서 보통 가장 오래 기다릴 시간을 정하고, 덜 찼어도 출발해요.`,
       scene:S=>{ const q=seq(Math.min(12,S.w),i=>part("person","q"+i,120-i*40,0,{m:["acc","sun","violet","green"][i%4]})), g=part("aiaccel3Gpu","gpu",260,0), ck=part("clock","ck",-30,-140,{t:Math.min(.98,(S.w-1)/(2*RATE[S.rate])/1.2+.02)}); return {B:[...q,ck,g],L:[above(ck,ms((S.w-1)/(2*RATE[S.rate])*1000),{tone:"sun"}),under(g,"가득 차면 출발"),under(q.at(-1),S.w>12?"12명만 그림":"줄")],W:[link(q[0],g)],V:[[-330,0,0]]}; }},
      {n:"고르기",k:"직접 해보기",h:"서비스에 맞는 배치를 골라요",
       b:`<p>서비스마다 참을 수 있는 <b>토큰 간격</b>이 달라요. 목표를 지키면서 처리량이 가장 큰 배치를 찾아보세요.</p>`,
       c:S=>{ const [nm,lim]=SVC[S.svc], over=step(S.pb)>lim, top=best(lim); return ctl(picks("서비스","svc",SVC.map(s=>s[0]),S.svc)+range("배치","pb",S.pb,1,200,1,S.pb+"명","1명","200명"))+`<p>${over?`간격 ${ms(step(S.pb))}로 목표 <b>${lim}ms를 넘어요.</b> 줄여 보세요.`:S.pb===top?`딱 좋아요. <b>${top}명</b>이 목표 안에서 가장 커요.`:`목표 안이에요. 더 늘리면 처리량이 <b>더 커져요.</b>`}</p>`; },       scene:S=>{ const lim=SVC[S.svc][1], v=step(S.pb), a=part("bar","lim",-110,0,{w:110,d:100,h:lim*1.8,m:"steel"}), b=part("bar","now",110,0,{w:90,d:80,h:v*1.8,m:v>lim?"bad":"green",grow:1}); return {B:[a,b],L:[above(a,`목표 ${lim}ms`),above(b,ms(v),{tone:v>lim?"bad":"ok"}),under(b,`배치 ${S.pb}명`)],V:[[0,0,240]]}; }},
      {n:"정리",k:"개념",h:"배치는 손잡이 하나예요",
       b:`<p>키우면 <b>처리량과 비용</b>이 좋아지고, <b>기다림과 메모리</b>가 나빠져요.</p>`+`<table class="calc"><tr><th>배치</th><th>초당 토큰</th><th>간격</th></tr>${[1,8,32].map(b=>`<tr><td>${b}</td><td>${r1(thr(b))}</td><td>${ms(step(b))}</td></tr>`).join("")}</table>`,
       r:`그런데 답 길이가 제각각이면 묶음 안에서 빈자리가 생겨요. 다음 레슨에서 채워요.`,
       scene:()=>{ const s=part("server","srv",0,0,{w:110,d:90,h:140,m:"acc",st:"busy"}), a=part("crowd","in",-240,0,{n:12}), c=part("aiaccel3Tank","mem",210,0,{seg:[[.2,"violet"],[.6,"sun"]]}); return {B:[a,s,c],L:[under(a,"여러 요청"),above(s,"배치"),above(c,"메모리")],W:[{...link(a,s),flow:go2(1.4,"sun",3)},link(s,c)]}; }}
    ]};
})();

const CONTBATCH=(()=>{
  const SL=4, LG=92, LENS=memo(()=>{ const r=rng(21); return seq(12,i=>i%5===2?14+Math.floor(r()*5):2+Math.floor(r()*5)); });
  const EVEN=memo(()=>{ const r=rng(4); return seq(12,()=>5+Math.floor(r()*3)); });
  // 요청을 칸에 배치해요. cont=0이면 네 개씩 한꺼번에, 1이면 빈 칸에 바로.
  const plan=(lens,cont)=>{ const seg=[]; if(cont){ const free=Array(SL).fill(0); lens.forEach((n,i)=>{ const k=free.indexOf(Math.min(...free)); seg.push({i,k,s:free[k],n}); free[k]+=n; }); }
    else{ let t=0; for(let g=0;g<lens.length;g+=SL){ const part_=lens.slice(g,g+SL); part_.forEach((n,k)=>seg.push({i:g+k,k,s:t,n})); t+=Math.max(...part_); } }
    const T=Math.max(...seg.map(x=>x.s+x.n)), used=lens.reduce((a,b)=>a+b,0); return {seg,T,used,idle:1-used/(SL*T)}; };
  const UNIT=()=>560/plan(LENS(),0).T, COL=["acc","sun","violet","green"];
  const gantt=(seg,now,unit,id="r",x0=-280)=>seg.filter(x=>x.s<now).map(x=>({id:id+x.i,x:x0+x.s*unit,y:(x.k-1.5)*LG-24,z:0,w:Math.max(3,Math.min(x.n,now-x.s)*unit-4),d:48,h:24,tone:x.i%3===0?"acc":x.i%3===1?"sun":""}));
  const lanes=(x=-300)=>seq(SL,k=>({id:"ln"+k,x,y:(k-1.5)*LG,z:10,dy:0,text:"칸 "+(k+1),tone:"mute"}));
  const tail=(seg,now,unit,x0=-280)=>[[x0,-180,0],[x0+seg*unit,180,0]];
  const idleB=(seg,T,unit,now)=>{ const B=[]; seq(SL,k=>{ const s=seg.filter(x=>x.k===k).sort((a,b)=>a.s-b.s); let at=0; const gap=(a,b)=>{ const e=Math.min(b,now); if(e>a) B.push({id:"g"+k+"_"+a,x:-280+a*unit,y:(k-1.5)*LG-24,z:0,w:Math.max(3,(e-a)*unit-4),d:48,h:5,tone:"ghost"}); }; for(const x of s){ gap(at,x.s); at=x.s+x.n; } gap(at,T); }); return B; };
  const sim=memo((rate,cont)=>{ const r=rng(3), N=600, SLOTS=8, req=[]; let t=0; for(let i=0;i<N;i++){ t+=expo(r,100/rate); req.push({at:t,n:r()<.2?20+Math.floor(r()*11):3+Math.floor(r()*6)}); }
    let now=0, next=0, head=0; const slot=Array(SLOTS).fill(null), waits=[], done=[];
    while(done.length<N){ while(next<N&&req[next].at<=now) next++; const empty=slot.every(x=>!x); if(cont||empty) for(let k=0;k<SLOTS;k++) if(!slot[k]&&head<next){ const q=req[head++]; waits.push(now-q.at); slot[k]={q,left:q.n}; } now++; for(let k=0;k<SLOTS;k++) if(slot[k]&&--slot[k].left===0){ done.push(now-slot[k].q.at); slot[k]=null; } }
    return {wait:mean(waits),lat:mean(done)}; });
  const STEPMS=20, PRE=[1000,4000,16000], CHUNK=[0,1000,500];
  const pre=(P,c)=>{ const size=c?Math.min(c,P):P, n=Math.ceil(P/size), gap=STEPMS+size*.1; return {n,gap,first:STEPMS*n+P*.1}; };
  const CASE=[["답이 길수록 토큰마다 앞을 다시 계산해요",["KV 캐시","연속 묶기","조각 프리필"],0,"앞의 K·V를 저장하면 다시 계산하지 않아요."],["짧은 답이 긴 답이 끝나길 기다려요",["KV 캐시","연속 묶기","작은 형식"],1,"끝난 칸에 바로 새 요청을 넣어요."],["긴 문서가 올 때마다 다른 답이 멈칫해요",["배치 키우기","KV 캐시","조각 프리필"],2,"프리필을 조각내 디코딩 사이에 끼워요."],["KV 캐시 때문에 사람을 더 못 받아요",["작은 형식·헤드 공유","조각 프리필","배치 키우기"],0,"대화 하나의 크기를 줄여야 해요."]];
  return {id:"continuous-batching",title:"끝난 자리에 바로 채우기",sub:"답 길이가 제각각이라도 칸이 놀지 않게, 한 토큰마다 자리를 다시 채워요.",legend:"한 박자에 토큰 하나를 낸다고 둔 작은 모의실험이에요.",key:"연속 배치 continuous batching 동적 배치 프리필 대기 줄 지연",
    init:()=>({step:0,long:12,now:0,now2:0,mix:0,mode:0,pl:1,ch:0,rate:2,q:0,ans:-1}),
    enter:S=>{ S.now=S.now2=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="q") S.ans=-1; },
    acts:{runA:S=>{ if(S.now>=plan(LENS(),0).T) S.now=0; S.now++; return S.now<plan(LENS(),0).T; }, runB:S=>{ if(S.now2>=plan(LENS(),1).T) S.now2=0; S.now2++; return S.now2<plan(LENS(),1).T; }},
    goals:[["한꺼번에 묶을 때의 기다림",0],["빈 칸에 바로 넣기",2],["노는 칸 비율",3],["프리필이 끼어들 때",4],["대기 줄과 지연",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=[3,S.long,4,5], m=Math.max(...a); return [["묶음이 끝나는 때",m+"박자",0],["노는 칸",a.reduce((x,v)=>x+m-v,0)+"칸·박자",1]]; }
      if(s===1){ const P=plan(LENS(),0); return [["지난 박자",`${S.now} / ${P.T}`,0],["끝난 요청",P.seg.filter(x=>x.s+x.n<=S.now).length+"개",1]]; }
      if(s===2){ const P=plan(LENS(),1); return [["지난 박자",`${S.now2} / ${P.T}`,0],["끝난 요청",P.seg.filter(x=>x.s+x.n<=S.now2).length+"개",1]]; }
      if(s===3){ const P=plan(S.mix?EVEN():LENS(),S.mode); return [["걸린 박자",P.T+"",0],["노는 칸",pct(P.idle),1]]; }
      if(s===4){ const p=pre(PRE[S.pl],CHUNK[S.ch]); return [["기존 사람 간격",ms(p.gap),1],["새 사람 첫 토큰",ms(p.first),0]]; }
      if(s===5){ const R=[10,20,30,50,70][S.rate], a=sim(R,0), b=sim(R,1); return [["한꺼번에",ms(a.lat*STEPMS),0],["연속",ms(b.lat*STEPMS),1]]; }
      return [["판정",S.ans<0?"골라 보세요":S.ans===CASE[S.q][2]?"맞아요":"아니에요",1]]; },
    steps:[
      {n:"기다림",k:"직접 해보기",h:"긴 요청 하나에 발이 묶여요",
       b:`<p>네 요청을 묶어 <b>함께 시작하고 함께 끝내요.</b> 한 박자마다 요청마다 토큰 하나가 나와요. 둘째 요청을 늘려 보세요.</p>`,
       c:S=>{ const a=[3,S.long,4,5], m=Math.max(...a); return ctl(range("둘째 요청 길이","long",S.long,3,20,1,S.long+"토큰","짧게","길게"))+`<p>묶음은 <b>${m}박자</b>에 끝나요. 다 쓴 칸은 ${a.reduce((x,v)=>x+m-v,0)}칸·박자 동안 놀고, 새 요청도 못 들어와요.</p>`; },
       r:`이렇게 묶음을 통째로 바꾸는 방식을 정적 묶기라고 해요.`,
       scene:S=>{ const a=[3,S.long,4,5], m=Math.max(...a), u=26, seg=a.map((n,k)=>({i:k,k,s:0,n})); return {B:[...gantt(seg,m,u),...idleB(seg,m,u,m)],L:[...lanes(-320),{id:"end",x:-280+m*u,y:-180,z:30,dy:-36,text:`${m}박자에 끝`,tone:"sun"}],V:[[-340,-180,0],[260,180,0]]}; }},
      {n:"한꺼번에",k:"직접 해보기",h:"요청 12개를 네 개씩 처리해요",
       b:`<p>짧은 요청과 긴 요청이 섞여 있어요. 눌러서 <b>한 묶음이 다 끝나야</b> 다음 묶음이 들어가는 걸 보세요.</p>`,
       c:S=>{ const P=plan(LENS(),0); return ctl(playBtn("runA","돌려 보기",160))+`<p>${S.now>=P.T?`모두 <b>${P.T}박자</b> 걸렸어요. 점선은 칸이 논 시간이에요.`:"점선이 생기는 곳이 칸이 놀고 있는 시간이에요."}</p>`; },
       r:`답이 얼마나 길지는 시작할 때 알기 어려워서, 길이를 맞춰 묶기도 쉽지 않아요.`,
       scene:S=>{ const P=plan(LENS(),0), u=UNIT(); return {B:[...gantt(P.seg,S.now,u),...idleB(P.seg,P.T,u,S.now)],L:[...lanes(-320),{id:"now",x:-280+S.now*u,y:-180,z:30,dy:-36,text:S.now+"박자",tone:"sun"}],V:[[-340,-180,0],...tail(P.T,0,u)]}; }},
      {n:"바로 넣기",k:"직접 해보기",h:"빈 칸에 다음 요청을 넣어요",
       b:`<p>이번에는 한 요청이 끝나면 <b>바로 다음 박자에</b> 새 요청을 넣어요. 이것이 <b>연속 묶기</b>예요.</p>`,
       c:S=>{ const P=plan(LENS(),1), Q=plan(LENS(),0); return ctl(playBtn("runB","돌려 보기",160))+`<p>${S.now2>=P.T?`같은 12개가 <b>${P.T}박자</b>에 끝났어요. 한꺼번에는 ${Q.T}박자였어요.`:"같은 요청 12개예요. 빈 칸이 어떻게 채워지는지 보세요."}</p>`; },
       r:`묶음이 토큰 하나 단위로 새로 짜여요. 반복 단위 스케줄링이라고도 해요.`,
       scene:S=>{ const P=plan(LENS(),1), u=UNIT(); return {B:[...gantt(P.seg,S.now2,u),...idleB(P.seg,P.T,u,S.now2)],L:[...lanes(-320),{id:"now",x:-280+S.now2*u,y:-180,z:30,dy:-36,text:S.now2+"박자",tone:"sun"}],V:[[-340,-180,0],...tail(plan(LENS(),0).T,0,u)]}; }},
      {n:"노는 칸",k:"직접 해보기",h:"노는 비율을 계산해요",
       b:`<p>노는 칸 비율 = 1 − <b>낸 토큰 수 ÷ (칸 수 × 걸린 박자)</b></p>`,
       c:S=>{ const lens=S.mix?EVEN():LENS(), P=plan(lens,S.mode); return ctl(picks("요청 길이","mix",["들쭉날쭉","비슷함"],S.mix)+picks("방식","mode",["한꺼번에","연속"],S.mode))+`<p>1 − ${P.used} ÷ (4 × ${P.T}) = <b>${pct(P.idle)}</b><br>${S.mix?"길이가 비슷하면 두 방식의 차이가 작아요.":S.mode?"남은 빈칸은 주로 마지막에 요청이 떨어져 생겨요.":"긴 요청에 맞춰 기다리느라 빈칸이 많아요."}</p>`; },
       r:`실제 서버는 요청이 계속 들어와서, 마지막에 비는 몫은 더 작아져요.`,
       scene:S=>{ const P=plan(S.mix?EVEN():LENS(),S.mode), u=UNIT(); return {B:[...gantt(P.seg,P.T,u),...idleB(P.seg,P.T,u,P.T)],L:[...lanes(-320),{id:"end",x:-280+P.T*u,y:-180,z:30,dy:-36,text:`${P.T}박자`,tone:"sun"}],V:[[-340,-180,0],...tail(plan(LENS(),0).T,0,u)]}; }},
      {n:"프리필",k:"직접 해보기",h:"새 요청의 긴 읽기가 끼어들어요",
       b:`<p>새로 온 요청은 먼저 <b>프리필</b>이 필요해요. 디코딩 20ms, 프리필은 토큰당 0.1ms라고 해요.</p>`,
       c:S=>{ const P=PRE[S.pl], c=CHUNK[S.ch], p=pre(P,c); return ctl(picks("새 질문 길이","pl",PRE.map(v=>num(v)),S.pl)+picks("프리필 방법","ch",["통째로","1,000씩","500씩"],S.ch))+`<p>${p.n===1?`한 번에 읽어서 기존 사람이 <b>${ms(p.gap)}</b> 동안 다음 토큰을 못 받아요.`:`${p.n}번에 나눠 간격이 <b>${ms(p.gap)}</b>로 줄어요. 대신 새 사람의 첫 토큰은 ${ms(p.first)}로 늦어져요.`}</p>`; },
       scene:S=>{ const p=pre(PRE[S.pl],CHUNK[S.ch]), n=Math.min(16,p.n), dw=Math.min(90,520/n), B=seq(n,i=>({id:"ck"+i,x:-260+i*dw,y:-30,z:0,w:dw-8,d:60,h:Math.min(220,p.gap*.14),tone:"sun"})), base=seq(n,i=>({id:"de"+i,x:-260+i*dw,y:60,z:0,w:dw-8,d:40,h:STEPMS*.14+4,tone:"acc"})); return {B:[...B,...base],L:[above(B[0],`한 번에 ${ms(p.gap)}`,{tone:"sun"}),under(base[0],"평소 20ms"),...(p.n>1?[{id:"cnt",x:-220+n*dw,y:-30,z:0,dy:-30,text:p.n>16?`${p.n}번 중 16번`:`${p.n}번`,tone:"mute"}]:[])],V:[[-260,0,230],[300,60,0]]}; }},
      {n:"대기 줄",k:"직접 해보기",h:"손님이 몰리면 줄이 달라져요",
       b:`<p>칸 8개에 요청 600개를 흘려 보냈어요. 답은 대부분 3~8토큰, 가끔 20~30토큰이에요. 한 박자는 20ms예요.</p>`,
       c:S=>{ const R=[10,20,30,50,70][S.rate], a=sim(R,0), b=sim(R,1); return ctl(range("100박자당 도착","rate",S.rate,0,4,1,R+"개","뜸함","몰림"))+`<p>평균 완료 시간: 한꺼번에 <b>${ms(a.lat*STEPMS)}</b>, 연속 <b>${ms(b.lat*STEPMS)}</b><br>${a.lat>b.lat*5?"한꺼번에는 처리보다 도착이 빨라 줄이 쌓여요.":"연속이 빈칸을 기다리는 시간을 줄여요."}</p>`; },
       r:`처리할 수 있는 양보다 많이 오면 어떤 방식이든 줄은 끝없이 길어져요.`,
       scene:S=>{ const R=[10,20,30,50,70][S.rate], a=sim(R,0).lat, b=sim(R,1).lat, mx=Math.max(a,b), A=part("bar","qa",-110,0,{w:90,d:80,h:Math.max(6,a/mx*220),m:"bad",grow:1}), B=part("bar","qb",110,0,{w:90,d:80,h:Math.max(6,b/mx*220),m:"green",grow:1}); return {B:[A,B],L:[above(A,"한꺼번에 "+ms(a*STEPMS)),above(B,"연속 "+ms(b*STEPMS),{tone:"ok"}),under(A,"평균 완료 시간")],V:[[0,0,250]]}; }},
      {n:"되짚기",k:"직접 해보기",h:"3장 되짚기: 무엇을 쓸까요?",
       b:`<p>증상을 읽고 가장 먼저 쓸 방법을 골라 보세요.</p>`,
       c:S=>{ const [q,o,right,why]=CASE[S.q]; return ctl(picks("상황","q",["1","2","3","4"],S.q)+`<p><b>${q}</b></p>`+picks("방법","ans",o,S.ans))+`<p>${S.ans<0?"하나를 골라 보세요.":S.ans===right?"맞아요. "+why:"다시 생각해 봐요. 무엇이 모자라거나 놀고 있나요?"}</p>`; },
       scene:S=>{ const [,,right]=CASE[S.q], ok=S.ans===right, g=part("aiaccel3Gpu","gpu",0,0,{st:ok?"ok":S.ans<0?"ok":"bad"}), item=S.q===0?part("aiaccel3Shelf","it",-240,0,{w:180,mx:6,cnt:ok?6:0}):S.q===1?part("belt","it",-240,0,{w:180}):S.q===2?part("doc","it",-240,0,{w:70,d:30,h:90}):part("aiaccel3Tank","it",-240,0,{seg:[[.2,"violet"],[ok?.4:.8,ok?"sun":"bad"]]}), u=seq(3,i=>part("person","u"+i,220,(i-1)*80,{m:ok?"green":["acc","sun","violet"][i]})); return {B:[item,g,...u],L:[above(g,ok?"해결":S.ans<0?"?":"그대로",{tone:ok?"ok":"sun"}),under(item,["다시 계산","긴 답 대기","긴 문서","메모리 부족"][S.q])],W:[{...link(item,g),flow:go2(ok?1:2.4)},...u.map(b=>({...link(g,b,{at:120}),flow:ok?go2(1,"green",1):null}))]}; }}
    ]};
})();
