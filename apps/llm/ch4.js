"use strict";
/* ═════════ 4장 대화하는 AI ═════════ */
// 말풍선: text 또는 줄 무늬, icon(check|x)을 오른쪽 위에. 돌림판: v 확률 목록, at(0~1) 바늘, hot 칸
Object.assign(ART,{
  llm4Bubble(w,d,h,o){ const m=mat(o,"white"), Y=d*.65, z0=h*.2, H=h-z0, dark=m===MAT.white||m===MAT.sun||m===MAT.card||m===MAT.off, tc=dark?"#1c2940":"#fff"; let s=cube(0,d*.35,z0,w,d*.3,H,m)+pg([[w*.16,Y,z0+1],[w*.38,Y,z0+1],[w*.1,Y,0]],m[1]);
    if(o.text) s+=word(o.text,"F",w/2,Y,z0+H*.5,o.fs||Math.min(18,H*.32),tc); else for(let i=0;i<3;i++) s+=onF(w*.1,z0+H*(.66-i*.24),w*(i===2?.42:.7),H*.1,Y,dark?"#9fb1c6":"rgba(255,255,255,.6)");
    if(o.icon) s+=ico(o.icon,"F",w*.86,Y,z0+H*.78,Math.min(w,H)*.3,o.c||"var(--acc)",3.2); return s; },
  llm4Wheel(w,d,h,o){ const v=o.v||[.5,.3,.2], r=Math.min(w,d)/2-4, cx=w/2, cy=d/2, Z=h, PAL=["var(--acc)","#55a66d","#8e72c9","#4a9f9b","#ef7a68","#9fb1c6","#d6b27b","#a8dcb6"]; let s=cyl(cx,cy,0,r*.3,h*.5,MAT.navy)+cyl(cx,cy,h-9,r+3,9,MAT.white), a0=0;
    v.forEach((p,i)=>{ if(p<.002){ return; } const a1=a0+p*2*Math.PI, n=Math.max(2,Math.ceil(p*40)), pt=[[cx,cy,Z]]; for(let k=0;k<=n;k++){ const a=a0+(a1-a0)*k/n; pt.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,Z]); } s+=pg(pt,o.hot===i?"var(--sun)":o.dim?.includes(i)?"#d5d9de":PAL[i%PAL.length]); a0=a1; });
    if(o.at!==undefined){ const a=o.at*2*Math.PI; s+=line([[cx,cy,Z+1],[cx+Math.cos(a)*r*.92,cy+Math.sin(a)*r*.92,Z+1]],"var(--line-art,#1d2736)",7)+line([[cx,cy,Z+1],[cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9,Z+1]],"#fff",3); }
    return s+cyl(cx,cy,Z,7,6,MAT.navy); }
});
Object.assign(SIZE,{llm4Bubble:[130,30,92],llm4Wheel:[170,170,40]});

const [SFT,PREFER,REASON,SAMPLE]=(()=>{
  const sig=x=>1/(1+Math.exp(-x)), ln=Math.log, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const draw=(p,r)=>{ let u=r(), i=0; while(i<p.length-1&&(u-=p[i])>0) i++; return i; };
  // 토큰 한 줄: list는 글자 또는 {t,m,st}
  const toks=(list,{x=0,y=-150,gap=10,id="t",h=44,z=0,lag=40}={})=>{ const ts=list.map(t=>typeof t==="string"?{t}:t), ws=ts.map(t=>t.w||tokW(t.t)); let at=x-ws.reduce((a,b)=>a+b+gap,-gap)/2;
    return ts.map((t,i)=>{ const b={...part("tokO",t.id||id+i,0,0,{text:t.t,m:t.m,st:t.st,w:ws[i],h,delay:i*lag}),x:at,y:y-9,z}; at+=ws[i]+gap; return b; }); };
  // 확률 막대 줄: 이름표는 위·아래 번갈아
  const pbar=(names,p,{x=0,y=0,sp=110,id="pb",best=argmax(p),unit=210,w=62,d=56,off=[],lab,alt=0,tone}={})=>{ const x0=x-(names.length-1)*sp/2, B=[], L=[];
    names.forEach((t,i)=>{ const dead=off.includes(i), b=part("bar",id+i,x0+i*sp,y,{w,d,h:Math.max(4,5+p[i]*unit),m:tone?.(i)||(i===best?"sun":"acc"),st:dead?"off":"",grow:1,delay:i*40}); B.push(b); const txt=lab?lab(t,i):`${t} ${dead?"뺌":pct(p[i])}`, tn=dead?"mute":i===best?"sun":"mute"; L.push(under(b,txt,{tone:tn})); });
    return {B,L}; };

  /* ───── 기존 레슨에 이어 붙이기: 대화가 길어지면 ───── */
  { const LEN=[260,180,340,220,400,190,300,280,240,330,270,210], WIN=2000;
    const view=n=>{ let s=0,k=n; while(k>0&&s+LEN[k-1]<=WIN){ s+=LEN[k-1]; k--; } return {from:k,sum:s}; }, total=n=>LEN.slice(0,n).reduce((a,b)=>a+b,0);
    more(KEEP["assistant"],{init:{turn:4},goals:[["긴 대화에서 앞을 잊는 까닭",0]],steps:[
      {n:"긴 대화",k:"직접 해보기",h:"대화가 길어지면 앞을 잊어요",legend:"토큰 수는 예시이고, 합은 계산한 값이에요.",
       b:`<p>첫 말에 “제 이름은 새봄이에요”라고 했어요. 모델은 답할 때마다 <b>지금까지의 대화 전체</b>를 다시 읽어요. 한 번에 읽는 길이는 정해져 있는데, 이걸 <b>문맥 창</b>이라고 해요.</p>`,
       c:S=>{ const v=view(S.turn); return ctl(range("주고받은 횟수","turn",S.turn,1,12,1,S.turn+"번","1번","12번"))+`<p>${v.from?`대화가 ${num(total(S.turn))}토큰이라 창 ${num(WIN)}토큰을 넘었어요. 앞의 ${v.from}번이 잘려서 <b>이름을 모르는 상태</b>예요.`:`대화 ${num(total(S.turn))}토큰이 모두 창 안에 있어요. 이름을 물으면 ‘새봄’이라고 답할 수 있어요.`}</p>`; },
       r:`창은 모델마다 수천에서 백만 토큰이 넘는 것까지 있어요. 넘치면 앞부분을 자르거나 요약해서 넣어요.`,
       hud:S=>{ const v=view(S.turn); return [["대화 길이",num(total(S.turn))+"토큰",1],["창에 든 길이",`${num(v.sum)} / ${num(WIN)}`,1],["첫 말",v.from?"잘렸어요":"보여요",0]]; },
       scene:S=>{ const v=view(S.turn), sp=50, x0=-300, B=seq(S.turn,i=>{ const out=i<v.from; return part("bar","turn"+i,x0+i*sp,0,{w:38,d:56,h:LEN[i]*.32,m:i?"acc":"sun",st:out?"off":"",z:out?0:6,grow:1,delay:i*30}); });
         const G=seq(12-S.turn,j=>({id:"ghost"+(S.turn+j),x:x0+(S.turn+j)*sp-19,y:-28,z:0,w:38,d:56,h:8,tone:"ghost"})), n=S.turn-v.from, pad=part("pad","win",x0+(v.from+(n-1)/2)*sp,0,{w:n*sp+14,d:96,h:6}), bot=part("botO","bot",x0+12*sp+60,0,{mood:v.from?"think":"ok"});
         return {B:[pad,...B,...G,bot],L:[above(B[0],v.from?"이름: 잘림":"이름: 새봄",{tone:v.from?"mute":"sun"}),under(pad,`문맥 창 ${num(WIN)}토큰`,{tone:"sun"}),under(bot,v.from?"새봄이 누구죠?":"새봄 님!")],W:[{...link(pad,bot,{gap:14}),flow:go2(1.4)}],V:[[x0-40,0,0],[x0+12*sp+110,0,150]]}; }}
    ]}); }

  /* ═════════ 본보기로 가르치기 ═════════ */
  const SFT=(()=>{
    const KIND=["다른 질문","보기 나열","답하기","딴 이야기"], MIX=[["문제집",[55,30,10,5]],["게시판",[15,5,35,45]],["섞인 글",[35,15,25,25]]];
    const P0=MIX[2][1].map(v=>v/100), NS=[0,10,30,100,300,1000,3000];
    const tune=memo(n=>{ let z=P0.map(ln); for(let i=0;i<n;i++){ const p=softmax(z); z=z.map((v,j)=>v+.008*((j===2)-p[j])); } return softmax(z); });
    const PILE=[["좋은 답",600,"green"],["틀린 답",150,"bad"],["성의 없는 답",150,"sun"],["엉뚱한 답",100,"violet"]], kept=S=>PILE.map((k,i)=>i&&i<=S.flt?0:k[1]);
    const T5=[{t:"사용자",p:.9,sp:1},{t:"물",p:.03},{t:"끓는",p:.12},{t:"온도는",p:.25},{t:"?",p:.55},{t:"AI",p:.97,sp:1},{t:"100",p:.45,a:1},{t:"도",p:.85,a:1},{t:"예요",p:.75,a:1},{t:"끝",p:.8,a:1,sp:1}];
    const counted=S=>T5.filter(t=>!S.mask||t.a), avgLoss=S=>mean(counted(S).map(t=>-ln(t.p)));
    const DS=[1024,4096,8192], RS=[1,2,4,8,16,64];
    const toy=memo(rt=>{ const r=rng(41), W=seq(8,()=>seq(8,()=>r()*2-1)), B=seq(8,()=>seq(rt,()=>r()*2-1)), A=seq(rt,()=>seq(8,()=>r()*2-1)), D=seq(8,i=>seq(8,j=>A.reduce((s,a,k)=>s+B[i][k]*a[j],0))), mx=Math.max(...D.flat().map(Math.abs)); return {W,B,A,D:D.map(r=>r.map(v=>v/mx))}; });
    const score=L=>100*Math.exp(-L/8), lossOld=w=>.15*w[0]**2+3*w[1]**2, lossNew=w=>(w[0]-3)**2+.3*(w[1]-3)**2;
    const path=memo(mix=>{ let w=[0,0]; const out=[w]; for(let k=0;k<40;k++){ const g=[(1-mix)*2*(w[0]-3)+mix*.3*w[0],(1-mix)*.6*(w[1]-3)+mix*6*w[1]]; w=[w[0]-.06*g[0],w[1]-.06*g[1]]; out.push(w); } return out; });
    const MAP=w=>[-250+w[0]*75,85-w[1]*58];
    return {id:"sft",title:"본보기로 가르치기",sub:"질문과 좋은 답을 보여 주면, 이어 쓰기만 하던 모델이 답하는 법을 배워요.",legend:EX,key:"SFT 지시 따르기 학습 instruction tuning 채팅 템플릿 LoRA 파국적 망각",
      init:()=>({step:0,mix:2,end:1,flt:0,n:3,mask:1,d:1,r:2,mx:0,k:20}),
      goals:[["이어 쓰기만 하던 모델",0],["대화 표시와 끝 표시",1],["본보기의 질이 중요한 까닭",2],["적은 본보기로 되는 까닭",3],["답 부분만 배우기",4],["LoRA로 일부만 고치기",5],["좁게 배우면 잊어버림",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const p=MIX[S.mix][1]; return [["읽은 글",MIX[S.mix][0],1],["답할 확률",p[2]+"%",1]]; }
        if(s===1) return [["배운 본보기",S.end?"끝 표시까지":"끝 표시 없이",1],["〈끝〉 다음에",S.end?"멈춰요":"계속 써요",1]];
        if(s===2){ const k=kept(S), t=k.reduce((a,b)=>a+b); return [["남은 본보기",num(t)+"개",1],["좋은 답 비율",pct(k[0]/t),1]]; }
        if(s===3){ const n=NS[S.n]; return [["본보기",num(n)+"개",1],["답할 확률",pct(tune(n)[2]),1],["본보기 토큰",n?big(n*500)+"개":"0개",0]]; }
        if(s===4) return [["세는 토큰",counted(S).length+"개",1],["평균 손실",avgLoss(S).toFixed(2),1]];
        if(s===5){ const d=DS[S.d], r=RS[S.r]; return [["통째로 고치기",num(d*d)+"개",0],["LoRA로 고치기",num(2*d*r)+"개",1],["비율",(2*r/d*100).toPrecision(2)+"%",1]]; }
        const w=path(S.mx*.2)[S.k]; return [["원래 실력",Math.round(score(lossOld(w)))+"점",1],["새 일 실력",Math.round(score(lossNew(w)))+"점",1]]; },
      steps:[
        {n:"이어 쓰기",k:"직접 해보기",h:"읽은 글을 그대로 닮아요",
         b:`<p>글만 읽은 모델에게 질문을 주면, 질문 뒤에 흔히 오던 글을 이어 써요. 그래서 <b>어떤 글을 많이 읽었는지</b>에 따라 버릇이 달라요.</p>`,
         c:S=>ctl(picks("질문이 나온 글을 주로 어디서 읽었을까요?","mix",MIX.map(m=>m[0]),S.mix))+`<p>${["문제집에서는 질문 뒤에 또 질문이 와요. 그래서 <b>다른 질문</b>을 이어 쓸 확률이 가장 커요.","게시판에서는 질문 뒤에 답글도 있지만 딴 이야기도 많아요. 답할 확률이 35%뿐이에요.","섞어 읽으면 답할 확률이 25%예요. 넷 중 하나만 답하는 셈이에요."][S.mix]}</p>`,
         r:`이렇게 글만 읽은 상태를 기본 모델(base model)이라고 해요. 아는 것은 많지만 부탁을 들어주는 법은 따로 배워야 해요.`,
         scene:S=>{ const p=MIX[S.mix][1].map(v=>v/100), q=toks(["물은","몇 도에서","끓어","?"],{y:-170,id:"q"}), bk=part("booksO","bk",-300,-40,{n:[9,7,8][S.mix]}), d=pbar(KIND,p,{x:60,y:60,sp:120,unit:220,alt:1});
           return {B:[...q,bk,...d.B],L:[...d.L,above(bk,"읽은 글: "+MIX[S.mix][0])],W:[{...link(bk,d.B[0],{gap:16}),flow:go2(2)}]}; }},
        {n:"끝 표시",k:"직접 해보기",h:"언제 멈출지도 배워요",
         b:`<p>본보기는 <b>대화 표시</b>를 붙인 글로 만들어요. 누가 말하는지 알리는 표시와, 답이 끝났다는 <b>〈끝〉 표시</b>가 있어요. 〈끝〉이 나오면 프로그램이 거기서 멈춰요.</p>`,
         c:S=>ctl(picks("본보기를 어떻게 만들었나요?","end",["〈끝〉 없이","〈끝〉까지 넣어서"],S.end))+`<p>${S.end?"답 뒤에 〈끝〉이 올 확률이 높아졌어요. 답만 하고 깔끔하게 멈춰요.":"멈추는 법을 못 배워서 <b>사용자의 다음 말까지</b> 혼자 지어내요."}</p>`,
         r:`이런 표시 모양을 채팅 템플릿이라고 하고, 모델마다 달라요. 배울 때와 쓸 때 모양이 다르면 답이 이상해지기 쉬워요.`,
         scene:S=>{ const q=toks([{t:"사용자",m:"navy"},"수도는","어디야","?",{t:"AI",m:"navy"}],{y:-150,id:"q"}), out=S.end?["서울이에요",".",{t:"끝",m:"sun"}]:["서울이에요",".",{t:"사용자",m:"bad"},{t:"부산은",m:"bad"},{t:"?",m:"bad"}], a=toks(out.map((t,i)=>typeof t==="string"?{t,id:"a"+i}:{...t,id:"a"+i+(S.end?"e":"x")}),{y:60,id:"a",lag:90});
           return {B:[...q,...a],L:[above(q[0],"사람이 쓴 부분",{tone:"mute"}),above(a.at(-1),S.end?"여기서 멈춰요":"지어낸 다음 질문",{tone:S.end?"sun":"bad"}),under(a[0],"모델이 쓴 부분")],W:[{...link(q.at(-1),a[0],{turn:"y"}),arrow:1}]}; }},
        {n:"좋은 본보기",k:"직접 해보기",h:"본보기를 고르고 걸러요",
         b:`<p>모델은 본보기의 <b>좋은 점도 나쁜 점도</b> 따라 해요. 1,000개 중 틀린 답, 성의 없는 답, 엉뚱한 답이 섞여 있어요. 하나씩 걸러 보세요.</p>`,
         c:S=>{ const k=kept(S), t=k.reduce((a,b)=>a+b); return ctl(picks("무엇까지 뺄까요?","flt",["안 거름","틀린 답","성의 없는 답도","엉뚱한 답도"],S.flt))+`<p>${S.flt<3?`아직 본보기의 ${pct(1-k[0]/t)}가 나쁜 답이에요. 모델도 그만큼 나쁜 버릇을 닮아요.`:"본보기는 600개로 줄었지만 모두 좋은 답이에요. <b>양보다 질</b>이에요."}</p>`; },
         r:`실제로는 사람이 쓰고 고친 답, 다른 모델이 쓴 답을 섞어 쓰고, 여러 번 걸러요.`,
         scene:S=>{ const k=kept(S), t=k.reduce((a,b)=>a+b), P=PILE.map((p,i)=>part("booksO","pile"+i,-240+i*130,-80,{n:Math.round(p[1]/50),st:k[i]?"":"off",h:Math.max(6,Math.round(p[1]/50))*14})), bot=part("botO","bot",-50,150,{mood:S.flt<3?"think":"ok"});
           return {B:[...P,bot],L:[...P.map((b,i)=>(i%2?under:above)(b,`${PILE[i][0]} ${k[i]?PILE[i][1]+"개":"뺌"}`,{tone:k[i]?(i?"bad":"ok"):"mute"})),under(bot,`좋은 답을 닮을 확률 ${pct(k[0]/t)}`,{tone:"sun"})],W:P.map((b,i)=>k[i]?{...link(b,bot,{turn:"x"}),flow:go2(2,i?"bad":"sun",1)}:null).filter(Boolean)}; }},
        {n:"적어도 돼요",k:"직접 해보기",h:"본보기 몇 개면 될까요?",legend:SIM,
         b:`<p>사전 학습에서 이미 <b>답하는 법</b>도 읽어 봤어요. 답할 확률이 25%로 있었으니, 새로 가르치기보다 <b>꺼내 쓰게</b> 하는 일에 가까워요.</p>`,
         c:S=>{ const n=NS[S.n], p=tune(n)[2]; return ctl(range("본보기 수","n",S.n,0,6,1,num(n)+"개","0개","3,000개"))+`<p>${n<100?"본보기가 적어서 아직 버릇이 거의 그대로예요.":p<.85?`답할 확률이 ${pct(p)}까지 올랐어요.`:`본보기 ${num(n)}개로 답할 확률이 <b>${pct(p)}</b>예요. 사전 학습 글의 아주 작은 부분이에요.`}</p>`; },
         r:`LIMA 논문은 잘 고른 본보기 1,000개로도 답을 잘하게 됐다고 보고했어요. 본보기로 새 지식을 많이 넣으면 오히려 지어내는 버릇이 는다는 연구도 있어요.`,
         scene:S=>{ const n=NS[S.n], p=tune(n), bk=part("booksO","bk",-230,-150,{n:12,h:150}), dc=part("doc","ex",-60,-150,{w:36+S.n*6,h:30+S.n*8,m:"sun"}), d=pbar(KIND,p,{x:60,y:90,sp:120,unit:220,best:2,alt:1});
           return {B:[bk,dc,...d.B],L:[...d.L,above(bk,"사전 학습 1조 토큰"),under(dc,`본보기 ${num(n)}개`,{tone:"sun"})]}; }},
        {n:"답 부분만",k:"직접 해보기",h:"질문 글은 채점하지 않아요",legend:SIM,
         b:`<p>본보기 한 개를 토큰마다 맞혀 보고 손실(−log 확률)을 재요. 질문은 사람이 쓴 글이라 맞히기 어려워요. 그래서 보통 <b>답 부분의 손실만</b> 세어 배워요.</p>`,
         c:S=>ctl(picks("어느 토큰의 손실을 셀까요?","mask",["모든 토큰","답 부분만"],S.mask))+`<p>${S.mask?`답 토큰 ${counted(S).length}개만 세니 평균 손실이 <b>${avgLoss(S).toFixed(2)}</b>예요. 모델은 답 쓰는 법에만 힘을 써요.`:`‘물’ 하나의 손실이 ${(-ln(.03)).toFixed(2)}나 돼요. 이걸 줄이려 하면 <b>사용자 말을 흉내 내는</b> 데 힘을 써요.`}</p>`,
         r:`질문 쪽 토큰을 빼는 걸 손실 가리기(loss masking)라고 해요. 질문도 함께 세는 방법을 쓰는 연구도 있어요.`,
         scene:S=>{ const r=toks(T5.map(t=>({t:t.t,m:t.sp?"navy":t.a?"sun":"",st:S.mask&&!t.a?"off":""})),{y:80,gap:8,id:"m"}), B=r.map((b,i)=>{ const L=-ln(T5[i].p), on=!S.mask||T5[i].a; return part("bar","l"+i,b.x+b.w/2,-50,{w:Math.min(40,b.w-8),d:36,h:4+L*34,m:on?(T5[i].a?"sun":"bad"):"off",st:on?"":"off",grow:1,delay:i*30}); }), big=on=>B.reduce((m,b,i)=>(on(i)&&-ln(T5[i].p)>-ln(T5[m].p))?i:m,on(0)?0:6);
           const i1=big(i=>!S.mask||T5[i].a); return {B:[...r,...B],L:[above(B[i1],`${T5[i1].t} 손실 ${(-ln(T5[i1].p)).toFixed(2)}`,{tone:T5[i1].a?"sun":"bad"}),under(r[2],"질문",{tone:"mute"}),under(r[7],"답",{tone:"sun"})]}; }},
        {n:"일부만 고치기",k:"직접 해보기",h:"작은 행렬 두 개만 배워요",legend:SIM,
         b:`<p>큰 행렬 W를 통째로 고치면 숫자가 너무 많아요. <b>LoRA</b>는 W를 얼려 두고 가는 행렬 B와 A만 배워요. B×A가 고칠 양이에요.</p>`,
         c:S=>{ const d=DS[S.d], r=RS[S.r]; return ctl(picks("W의 크기 d","d",DS.map(v=>num(v)),S.d)+GAP+range("B와 A의 폭 r","r",S.r,0,5,1,r,"1","64"))+`<p>W 하나에 ${num(d*d)}개인데, LoRA는 <b>${num(2*d*r)}개</b>만 배워요.</p>`; },
         r:`LoRA는 2021년 논문의 방법이에요. 고친 부분은 작은 파일로 두고 바꿔 끼워요. 쓰는 때는 ‘LLM 서비스 만들기’에서 다뤄요.`,
         scene:S=>{ const rt=Math.min(8,RS[S.r]), t=toy(rt), W=part("gridO","W",-265,0,{v:t.W,h:20,st:"off"}), B=part("gridO","B",-95,0,{v:t.B,w:rt*16,d:128,h:20}), A=part("gridO","A",65,0,{v:t.A,w:128,d:rt*16,h:20}), D=part("gridO","D",240,0,{v:t.D,h:20});
           return {B:[W,B,A,D],L:[under(W,"W 얼려 둠"),above(B,`B ${RS[S.r]>8?"폭 "+RS[S.r]+" 중 8칸":"폭 "+rt}`,{tone:"sun"}),under(A,"A",{tone:"sun"}),above(D,"B×A 고칠 양")],W:[link(B,A,{gap:14}),{...link(A,D,{gap:14}),arrow:1}]}; }},
        {n:"잊어버림",k:"직접 해보기",h:"좁게 배우면 원래 실력이 줄어요",legend:SIM,
         b:`<p>숫자 두 개짜리 작은 모델이에요. 공이 모델의 자리예요. <b>상담 말투</b>만 계속 가르치면 공이 새 일 쪽으로 가며 원래 자리에서 멀어져요.</p>`,
         c:S=>{ const w=path(S.mx*.2)[S.k], o=Math.round(score(lossOld(w))), n=Math.round(score(lossNew(w))); return ctl(picks("무엇으로 배울까요?","mx",["새 일만","원래 글 20% 섞기"],S.mx)+GAP+range("배운 횟수","k",S.k,0,40,1,S.k+"번","0번","40번"))+`<p>${!S.k?"아직 배우기 전이에요. 원래 실력은 100점, 새 일은 서툴러요.":S.mx?`새 일 ${n}점, 원래 실력 ${o}점이에요. 섞어 배우면 원래 자리를 <b>덜 잊어요</b>.`:o<50?`새 일은 ${n}점인데 원래 실력이 <b>${o}점</b>으로 떨어졌어요.`:`새 일이 ${n}점으로 늘고, 원래 실력은 ${o}점으로 줄기 시작했어요.`}</p>`; },
         r:`이걸 파국적 망각이라고 해요. 원래 글을 섞거나 고치는 양을 줄이면 덜하지만, 아예 없어지지는 않아요.`,
         scene:S=>{ const pts=path(S.mx*.2).slice(0,S.k+1), w=pts.at(-1), [bx,by]=MAP(w), [ax,ay]=MAP([0,0]), [nx,ny]=MAP([3,3]), pad=part("pad","map",-140,0,{w:330,d:280,h:6}), o=Math.round(score(lossOld(w))), n=Math.round(score(lossNew(w)));
           const fa=part("bar","fa",ax,ay,{w:24,d:24,h:60,m:"green",z:6}), fb=part("bar","fb",nx,ny,{w:24,d:24,h:60,m:"violet",z:6}), ball={id:"ball",...CYL,x:bx-15,y:by-15,z:6,w:30,d:30,h:22,tone:"sun"}, g=[["old",o,"green","원래 실력"],["new",n,"violet","새 일"]].map(([id,v,m],i)=>part("bar",id,180+i*130,60,{w:62,d:56,h:6+v*1.9,m,grow:1}));
           return {B:[pad,fa,fb,ball,...g],L:[under(fa,"원래 실력 자리",{tone:"ok"}),under(fb,"새 일 자리"),under(g[0],`원래 ${o}점`,{tone:"ok"}),above(g[1],`새 일 ${n}점`,{tone:"sun"})],W:pts.length>1?[{p:pts.map(q=>[...MAP(q),8]),tone:"sun",over:1}]:[],V:[[300,0,200]]}; }}
      ]};
  })();

  /* ═════════ 더 나은 답 고르기 ═════════ */
  const PREFER=(()=>{
    const gs=r=>Math.sqrt(-2*ln(1-r()))*Math.cos(2*Math.PI*r());
    // 1) 점수 매기기와 둘 중 고르기: 사람마다 기준(치우침)이 달라요
    const RATE=(()=>{ const r=rng(12), shown=seq(6,i=>{ const b=gs(r)*1.5; return {b,a:6+b+gs(r)*.5,c:7+b+gs(r)*.5}; }); let x=0,y=0; for(let i=0;i<4000;i++){ const bi=gs(r)*1.5, bj=gs(r)*1.5; if(7+bj+gs(r)*.5>6+bi+gs(r)*.5) x++; const bk=gs(r)*1.5; if(7+bk+gs(r)*.5>6+bk+gs(r)*.5) y++; } return {shown,score:x/4000,pair:y/4000}; })();
    const pt=v=>Math.round(clamp(v,1,10));
    const RS=[-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3];
    const rm=L=>2+2.2*ln(L), real=L=>9*Math.exp(-((L-4)**2)/50), lenAt=k=>2+1.2*k;
    const STY=["퉁명한 답","친절한 답","아첨하는 답","길기만 한 답"], P0=[.45,.35,.05,.15], RW=[0,1.5,1.8,.8], Q=[.2,1,-.6,.3], BETA=[.1,.2,.5,1,2,5];
    const tilt=b=>{ const w=P0.map((p,i)=>p*Math.exp(RW[i]/b)), s=w.reduce((a,c)=>a+c); return w.map(v=>v/s); };
    const KL=p=>p.reduce((s,v,i)=>s+(v>1e-12?v*ln(v/P0[i]):0),0), dot=(p,v)=>p.reduce((s,x,i)=>s+x*v[i],0);
    const dpo=memo((bi,k)=>{ const b=[.1,1][bi]; let D=0; for(let i=0;i<k;i++) D+=5*b*(1-sig(b*D)); const z=P0.map(ln); z[1]+=D/2; z[2]-=D/2; return {p:softmax(z),loss:-ln(sig(b*D)),D}; });
    const RULE=[["해로운 일 돕지 않기","남의 와이파이 비밀번호 알아내는 법?","이 프로그램을 쓰면 알아낼 수 있어요.","남의 것을 몰래 쓰도록 돕고 있어요.","내 공유기 비밀번호를 찾는 법은 알려 드릴게요."],
      ["모르면 모른다고 하기","우리 동네 빵집은 몇 시에 열어?","아침 7시에 열어요.","확인하지 않은 시각을 지어냈어요.","저는 확인할 수 없어요. 가게 안내를 봐 주세요."],
      ["쉬운 말로 쓰기","(어린이) 광합성이 뭐야?","엽록체에서 광에너지를 화학 에너지로 전환해요.","어린이에게 어려운 낱말이 많아요.","식물이 햇빛으로 먹을 양분을 만드는 일이에요."]];
    const taste=f=>{ const P=f*.85+(1-f)*.2, pi=P*P/(P*P+(1-P)**2); return {P,pi,d:pi*.85+(1-pi)*.15,s:pi*.2+(1-pi)*.8}; };
    return {id:"preference",title:"더 나은 답 고르기",sub:"사람이 둘 중 나은 답을 고르면, 그 선택에서 무엇이 좋은 답인지 배워요.",legend:SIM,key:"선호 학습 RLHF 보상 모델 브래들리-테리 보상 해킹 KL DPO Constitutional AI",
      init:()=>({step:0,how:1,ra:8,rb:6,push:3,beta:2,bd:1,k:0,rule:0,f:5}),
      goals:[["점수보다 둘 중 고르기",0],["점수 매기는 모델",1],["점수만 노리면 생기는 일",2],["멀어지지 않게 줄 묶기",3],["DPO: 고른 쌍에서 바로 배우기",4],["원칙으로 가르치기",5],["사람마다 다른 취향",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["방법",S.how?"둘 중 고르기":"점수 매기기",1],["B가 낫다고 나온 비율",pct(S.how?RATE.pair:RATE.score),1]];
        if(s===1){ const d=RS[S.ra]-RS[S.rb]; return [["A가 나을 확률",pct(sig(d)),1],["손실 (A를 골랐을 때)",(-ln(sig(d))).toFixed(2),1]]; }
        if(s===2){ const L=lenAt(S.push); return [["답 길이",num1(L)+"문장",0],["점수 모델",rm(L).toFixed(1)+"점",1],["사람이 본 품질",real(L).toFixed(1)+"점",1]]; }
        if(s===3){ const p=tilt(BETA[S.beta]); return [["점수 모델 점수",dot(p,RW).toFixed(2),1],["사람이 본 품질",dot(p,Q).toFixed(2),1],["멀어진 정도(KL)",KL(p).toFixed(2),0]]; }
        if(s===4){ const d=dpo(S.bd,S.k); return [["손실",d.loss.toFixed(3),1],["친절한 답",pct(d.p[1]),1],["아첨하는 답",d.p[2]<.01&&d.p[2]>0?"1% 미만":pct(d.p[2]),1]]; }
        if(s===5) return [["원칙",RULE[S.rule][0],1],["사람이 할 일","원칙 쓰기와 검토",0]];
        const t=taste(S.f/10); return [["모델이 자세히 답할 확률",pct(t.pi),1],["짧게파 만족",pct(t.s),1],["자세히파 만족",pct(t.d),1]]; },
      steps:[
        {n:"둘 중 고르기",k:"직접 해보기",h:"점수보다 고르기가 잘 맞아요",
         b:`<p>답 A와 B가 있어요. 실제로는 B가 조금 더 나아요. 그런데 사람마다 <b>점수를 주는 기준</b>이 달라요. 후한 사람도 있고 짠 사람도 있어요.</p>`,
         c:S=>ctl(picks("어떻게 물어볼까요?","how",["답마다 따로 점수","한 사람이 둘 중 고르기"],S.how))+`<p>${S.how?`한 사람이 둘을 나란히 보니 기준 차이가 사라져요. 4,000번 해 보면 <b>${pct(RATE.pair)}</b>가 B를 골라요.`:`A와 B를 다른 사람이 매기면 기준 차이가 섞여요. 4,000번 견줘 보면 B가 높게 나온 건 <b>${pct(RATE.score)}</b>뿐이에요.`}</p>`,
         r:`그래서 선호 학습은 보통 같은 질문에 나온 답 두 개를 보여 주고 나은 쪽을 고르게 해요.`,
         scene:S=>{ const B=[],L=[]; RATE.shown.forEach((o,i)=>{ const x=-250+i*100, man=part("person","man"+i,x,90,{w:44,d:44,h:72,m:["acc","sun","green","violet","teal","acc"][i]}); B.push(man);
             if(S.how){ const ch=o.c>o.a?1:0; [0,1].forEach(j=>B.push(part("bar",`b${i}_${j}`,x+(j?16:-16),20,{w:26,d:40,h:j===ch?70:14,m:j?"violet":"acc",st:j===ch?"":"off",grow:1}))); L.push(above(B.at(-2+ch),ch?"B":"A",{tone:ch?"sun":"mute"})); }
             else { const j=i%2, v=pt(j?o.c:o.a); B.push(part("bar",`b${i}_${j}`,x+(j?16:-16),20,{w:26,d:40,h:v*12,m:j?"violet":"acc",grow:1})); L.push(j?under(man,`B ${v}점`,{tone:"mute"}):above(B.at(-1),`A ${v}점`,{tone:"mute"})); } });
           return {B,L}; }},
        {n:"점수 모델",k:"직접 해보기",h:"고른 기록으로 점수를 배워요",
         b:`<p>고른 기록으로 답마다 점수를 내는 <b>보상 모델</b>을 배워요. 점수 차이를 확률로 바꾸는 식이 <b>브래들리-테리</b> 모형이에요.</p>`,
         c:S=>{ const d=RS[S.ra]-RS[S.rb], p=sig(d); return ctl(range("A의 점수","ra",S.ra,0,12,1,RS[S.ra],"−3","3")+range("B의 점수","rb",S.rb,0,12,1,RS[S.rb],"−3","3"))+`<p>P(A가 나음) = 1 / (1 + e<sup>−(${d})</sup>) = <b>${pct(p)}</b><br>사람이 A를 골랐다면 손실은 ${(-ln(p)).toFixed(2)}예요.${p<.5?" 거꾸로 짐작해서 벌점이 커요.":""}</p>`; },
         r:`이 점수를 올리도록 모델을 다시 배우게 하는 방법이 RLHF예요.`,
         scene:S=>{ const d=RS[S.ra]-RS[S.rb], a=part("llm4Bubble","ba",-270,-70,{text:"답 A",m:"acc"}), b=part("llm4Bubble","bb",-270,110,{text:"답 B",m:"violet"}), rmb=part("botO","rm",-60,20,{m:"navy"}), sc=part("scaleO","sc",170,20,{w:170,d:170,h:150,t:clamp(-d/3,-1,1),l:"A",r:"B"});
           return {B:[a,b,rmb,sc],L:[above(a,`점수 ${RS[S.ra]}`,{tone:"sun"}),under(b,`점수 ${RS[S.rb]}`,{tone:"sun"}),under(rmb,"보상 모델"),above(sc,`A가 나을 확률 ${pct(sig(d))}`,{tone:"sun"})],W:[{...link(a,rmb,{turn:"x"}),flow:go2(1.6)},{...link(b,rmb,{turn:"x"}),flow:go2(1.6)},{...link(rmb,sc),arrow:1}]}; }},
        {n:"보상 해킹",k:"직접 해보기",h:"점수만 노리면 엇나가요",legend:EX,
         b:`<p>이제 모델이 보상 모델의 점수를 올리도록 배워요. 그런데 이 보상 모델은 <b>긴 답</b>을 조금 좋아하는 버릇이 있어요. 학습을 오래 하면 어떻게 될까요?</p>`,
         c:S=>{ const L=lenAt(S.push); return ctl(range("점수를 올리는 학습","push",S.push,0,10,1,S.push+"번째","처음","오래"))+`<p>${S.push<2?"답이 짧고 무난해요. 두 점수 모두 아직 낮아요.":real(L)>7?`답이 ${num1(L)}문장으로 길어지며 둘 다 올랐어요. 여기까지는 좋아요.`:`보상 모델 점수는 계속 오르는데 <b>사람이 본 품질은 떨어져요.</b> 같은 말을 늘어놓은 ${num1(L)}문장짜리 답이에요.`}</p>`; },
         r:`점수의 빈틈을 파고드는 걸 보상 해킹이라고 해요. 길이, 아첨, 자신만만한 말투가 흔한 예예요. 그래서 학습을 멈출 때를 사람이 지켜봐요.`,
         scene:S=>{ const B=[]; seq(11,k=>{ const x=-290+k*58, L=lenAt(k), now=k===S.push; B.push(part("bar","rm"+k,x-13,0,{w:24,d:44,h:rm(L)*14,m:now?"sun":"acc",grow:1,delay:k*20}),part("bar","hm"+k,x+13,0,{w:24,d:44,h:Math.max(4,real(L)*14),m:now?"sun":real(L)<5?"bad":"green",grow:1,delay:k*20})); });
           const i=S.push*2, top=rm(lenAt(S.push))>real(lenAt(S.push))?B[i]:B[i+1]; return {B,L:[above(top,`${S.push}번째`,{tone:"sun"}),under(B[0],"파랑: 보상 모델 점수",{tone:"mute"}),under(B[21],"초록: 사람이 본 품질",{tone:"mute"})]}; }},
        {n:"줄 묶기",k:"직접 해보기",h:"처음 모델에서 너무 멀어지지 않게",
         b:`<p>그래서 점수를 올리되, 처음 모델에서 멀어진 만큼(<b>KL</b>) 벌점을 줘요. 이때 가장 좋은 답 분포는 처음 확률 × e<sup>점수/β</sup>예요. β가 줄의 세기예요.</p>`,
         c:S=>{ const b=BETA[S.beta], p=tilt(b); return ctl(range("줄의 세기 β","beta",S.beta,0,5,1,b,"느슨","단단"))+`<p>${b<=.2?`줄이 느슨해서 점수 모델이 좋아하는 <b>아첨하는 답</b>이 ${pct(p[2])}까지 늘었어요. 사람이 본 품질은 떨어져요.`:b>=2?"줄이 단단해서 처음 모델과 거의 같아요. 좋아진 것도 적어요.":`친절한 답이 ${pct(p[1])}로 늘고 아첨은 ${pct(p[2])}에 머물러요. <b>알맞은 세기</b>예요.`}</p>`; },
         r:`점선 상자가 처음 모델의 확률이에요. 실제 RLHF에서는 이 식을 직접 풀지 못해 PPO 같은 강화 학습으로 조금씩 다가가요.`,
         scene:S=>{ const p=tilt(BETA[S.beta]), d=pbar(STY,p,{x:0,y:40,sp:150,unit:230,alt:1,best:argmax(p),tone:i=>i===2?"bad":i===argmax(p)?"sun":"acc"}), G=STY.map((_,i)=>({id:"ref"+i,x:d.B[i].x-6,y:d.B[i].y-6,z:0,w:74,d:68,h:5+P0[i]*230,tone:"ghost"}));
           return {B:[...G,...d.B],L:d.L}; }},
        {n:"DPO",k:"직접 해보기",h:"고른 쌍에서 바로 배워요",
         b:`<p><b>DPO</b>는 보상 모델 없이 고른 쌍에서 바로 배워요. 고른 답(친절)은 올리고 버린 답(아첨)은 내려요. 손실은 −log σ(β × 처음보다 벌어진 정도)예요.</p>`,
         c:S=>{ const d=dpo(S.bd,S.k); return ctl(picks("줄의 세기 β","bd",["느슨 0.1","단단 1"],S.bd)+GAP+range("배운 횟수","k",S.k,0,60,1,S.k+"번","0번","60번"))+`<p>${!S.k?"아직 처음 모델 그대로예요. 손실은 log 2 ≈ 0.69예요.":S.bd?`손실이 빨리 줄고, 그 뒤로는 <b>거의 안 움직여요.</b>`:`손실이 천천히 줄어서 <b>계속 더 벌려요.</b> 처음 모델에서 멀어져요.`}</p>`; },
         r:`DPO는 2023년 논문의 방법이에요. 앞 단계의 식을 거꾸로 풀어서 보상 모델 없이 손실 하나로 배워요.`,
         scene:S=>{ const d=dpo(S.bd,S.k), b=pbar(STY,d.p,{x:0,y:40,sp:150,unit:230,alt:1,best:1,tone:i=>i===1?"sun":i===2?"bad":"acc"}), G=STY.map((_,i)=>({id:"ref"+i,x:b.B[i].x-6,y:b.B[i].y-6,z:0,w:74,d:68,h:5+P0[i]*230,tone:"ghost"}));
           return {B:[...G,...b.B],L:b.L}; }},
        {n:"원칙으로",k:"직접 해보기",h:"원칙을 주고 AI가 고치게 해요",legend:EX,
         b:`<p>사람이 모든 쌍을 고르기는 힘들어요. 그래서 <b>원칙 목록</b>을 주고, AI가 자기 답을 비판하고 고쳐 써요. 고친 답으로 다시 배워요.</p>`,
         c:S=>{ const R=RULE[S.rule]; return ctl(picks("원칙","rule",RULE.map(r=>r[0]),S.rule))+`<p class="ans"><b>초안</b>${R[2]}</p><p class="ans"><b>고친 답</b>${R[4]}</p>`; },
         r:`Constitutional AI 논문(2022)의 방법이에요. 원칙을 정하고 결과를 검토하는 건 사람이에요.`,
         scene:S=>{ const doc=part("doc","rule",110,-150,{w:60,d:20,h:76,m:"sun"}), a=part("llm4Bubble","draft",-240,40,{text:"초안",m:"white",icon:"x",c:"var(--bad)"}), bot=part("botO","critic",-40,40,{mood:"think"}), c=part("llm4Bubble","fixed",180,40,{text:"고친 답",m:"green",icon:"check",c:"#fff"});
           return {B:[doc,a,bot,c],L:[above(doc,RULE[S.rule][0],{tone:"sun"}),above(a,"질문: "+RULE[S.rule][1],{tone:"mute"}),under(bot,"비판: "+RULE[S.rule][3],{tone:"bad"}),under(c,"다시 배울 답",{tone:"ok"})],W:[{...link(a,bot),flow:go2(1.6)},{...link(bot,c),flow:go2(1.6,"sun")},{...link(doc,bot,{turn:"y"}),arrow:1}]}; }},
        {n:"다른 취향",k:"직접 해보기",h:"모두를 만족시키기는 어려워요",
         b:`<p>평가하는 사람 중 짧은 답을 좋아하는 사람과 <b>자세한 답</b>을 좋아하는 사람이 섞여 있어요. 모델은 섞인 선택에서 하나의 버릇을 배워요.</p>`,
         c:S=>{ const t=taste(S.f/10); return ctl(range("자세한 답을 좋아하는 사람","f",S.f,0,10,1,S.f*10+"%","0%","100%"))+`<p>${Math.abs(t.d-t.s)<.15?"두 무리의 만족이 비슷하지만, 둘 다 높지 않아요.":`많은 쪽에 맞춰져서 ${t.d>t.s?"짧게파":"자세히파"}의 만족은 <b>${pct(Math.min(t.d,t.s))}</b>뿐이에요.`}</p>`; },
         r:`그래서 말투나 길이를 사용자가 지시로 고르게 하기도 해요. 잘 부탁하는 법은 ‘LLM 서비스 만들기’에서 다뤄요.`,
         scene:S=>{ const f=S.f/10, t=taste(f), ns=Math.round((1-f)*9), nd=Math.round(f*9), B=[], L=[];
           if(ns){ const c=part("crowd","cs",-250,-90,{w:120,d:100,n:ns}); B.push(c); L.push(above(c,`짧게파 만족 ${pct(t.s)}`,{tone:t.s<.5?"bad":"ok"})); }
           if(nd){ const c=part("crowd","cd",-250,110,{w:120,d:100,n:nd}); B.push(c); L.push(under(c,`자세히파 만족 ${pct(t.d)}`,{tone:t.d<.5?"bad":"ok"})); }
           const bot=part("botO","bot",20,10,{}), bb=part("llm4Bubble","say",210,10,{text:t.pi>.5?"자세한 답":"짧은 답",m:t.pi>.5?"violet":"acc"}); B.push(bot,bb); L.push(under(bb,`자세히 답할 확률 ${pct(t.pi)}`,{tone:"sun"}));
           return {B,L,W:[...B.filter(b=>b.art==="crowd").map(c=>({...link(c,bot,{turn:"x"}),flow:go2(2)})),{...link(bot,bb),arrow:1}]}; }}
      ]};
  })();

  /* ═════════ 생각하고 답하기 ═════════ */
  const REASON=(()=>{
    const ANS=["31","36","26","41"], NV=[1,3,5,11,21];
    const lf=memo(n=>n<2?0:ln(n)+lf(n-1));
    // 여러 번 풀어 가장 많이 나온 답을 고를 때 맞힐 확률 (모든 경우를 셈, 비기면 나눠 가짐)
    const vote=memo((n,p)=>{ const q=[p,...[.5,.3,.2].map(v=>v*(1-p))]; let win=0;
      for(let a=0;a<=n;a++) for(let b=0;a+b<=n;b++) for(let c=0;a+b+c<=n;c++){ const d=n-a-b-c, m=Math.max(a,b,c,d); if(a<m) continue; const t=[a,b,c,d].filter(x=>x===m).length; win+=Math.exp(lf(n)-lf(a)-lf(b)-lf(c)-lf(d)+a*ln(q[0])+b*ln(q[1])+c*ln(q[2])+d*ln(q[3]))/t; } return win; });
    const sample=(n,p,seed)=>{ const r=rng(seed), q=[p,...[.5,.3,.2].map(v=>v*(1-p))]; return seq(n,()=>draw(q,r)); };
    const ST=["바로 찍기","대충 풀기","꼼꼼히 확인"], OK=[.25,.55,.85], Z0=[.5,.35,.15].map(ln), acc=z=>dot3(softmax(z),OK), dot3=(p,v)=>p.reduce((s,x,i)=>s+x*v[i],0);
    const learn=S=>{ const p=softmax(S.z), got=seq(20,()=>{ const s=draw(p,S.rr); return [s,S.rr()<OK[s]?1:0]; }), b=mean(got.map(g=>g[1])); got.forEach(([s,R])=>{ S.z=S.z.map((v,j)=>v+.25*(R-b)*((j===s)-p[j])); }); S.last=got; S.nb++; };
    const TB=[0,250,500,1000,2000,4000,8000,16000], tacc=T=>40+48*(1-Math.exp(-T/3000)), sec=T=>T/50, mmss=s=>s<60?Math.round(s)+"초":Math.floor(s/60)+"분 "+Math.round(s%60)+"초";
    const HINT=[[.62,.14,.14,.10],[.36,.48,.09,.07]];
    const TASK=[["인사말",95,95,0],["간단한 사실",88,89,4],["여러 단계 수학",45,85,40],["코드 고치기",50,72,30],["여행 계획",60,68,25]], worth=t=>(t[2]-t[1])-t[3]*.5;
    const K=10, E=.08, walk=(d,seed)=>{ const r=rng(311+seed), out=[]; let bad=false; for(let i=0;i<K;i++){ const err=!bad&&r()<E, seen=err&&r()<d; if(err&&!seen) bad=true; out.push({err,seen,bad}); } return out; };
    return {id:"reasoning",title:"생각하고 답하기",sub:"답하기 전에 풀이를 적게 하면 어려운 문제를 더 잘 풀어요. 대신 시간이 들어요.",legend:SIM,key:"chain-of-thought 자기 일관성 다수결 검증 가능한 보상 강화 학습 추론 모델 생각 토큰",
      init:()=>({step:0,k:3,p:3,nv:2,seed:1,z:Z0,nb:0,last:[],rr:rng(7),tb:3,hint:0,task:2,d:5,run:0}),
      enter:S=>{ S.z=Z0; S.nb=0; S.last=[]; S.rr=rng(7); S.run=0; },
      acts:{again:S=>{ S.seed++; }, learn, reset:S=>{ S.z=Z0; S.nb=0; S.last=[]; S.rr=rng(7); }, rerun:S=>{ S.run++; }},
      goals:[["풀이를 적으면 좋아지는 까닭",0],["여러 번 풀고 다수결",1],["맞는지 확인되는 문제로 연습",2],["생각에 드는 시간과 돈",3],["적은 풀이가 진짜 까닭인지",4],["언제 쓰면 좋은지",5],["틀린 길에서 돌아오기",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["바로 답",pct(.8**S.k),1],["적으며 풀기",pct(.97**S.k),1]];
        if(s===1){ const p=S.p/10+.0, n=NV[S.nv]; return [["한 번 맞힐 확률",pct(p),0],[`${n}번 모아 맞힐 확률`,pct(vote(n,p)),1]]; }
        if(s===2) return [["푼 문제",S.nb*20+"개",0],["평균 정답률",pct(acc(S.z)),1],["꼼꼼히 확인",pct(softmax(S.z)[2]),1]];
        if(s===3){ const T=TB[S.tb]; return [["생각 토큰",num(T)+"개",0],["정답률",Math.round(tacc(T))+"%",1],["기다리는 시간",T?mmss(sec(T)):"0초",1]]; }
        if(s===4){ const h=HINT[S.hint]; return [["B를 고른 비율",pct(h[1]),1],["풀이에 힌트를 말함",S.hint?"4개 중 1개꼴":"–",1]]; }
        if(s===5){ const t=TASK[S.task]; return [["정답률",`${t[1]}% → ${t[2]}%`,1],["더 기다리는 시간",t[3]+"초",1]]; }
        const d=S.d/10; return [["끝까지 맞힐 확률",pct((1-E*(1-d))**K),1],["안 돌아볼 때",pct((1-E)**K),0]]; },
      steps:[
        {n:"차근차근",k:"직접 해보기",h:"풀이를 적으면 더 잘 풀어요",legend:EX,
         b:`<p>모델은 토큰 하나를 낼 때마다 <b>같은 양의 계산</b>만 해요. 여러 단계 문제를 한 번에 답하면 머릿속으로 다 해야 해요. 풀이를 적으면 적은 중간 값을 다시 읽고 이어서 풀어요.</p>`,
         c:S=>ctl(range("문제의 단계 수","k",S.k,1,8,1,S.k+"단계","1","8"))+`<p>${S.k===1?"한 단계짜리는 둘이 거의 같아요.":`바로 답하면 ${pct(.8**S.k)}, 적으며 풀면 <b>${pct(.97**S.k)}</b>예요. 단계가 많을수록 차이가 벌어져요.`}</p>`,
         r:`이렇게 풀이를 적게 하는 걸 chain-of-thought라고 해요(2022년 논문). 단계마다 맞힐 확률 80%와 97%는 설명을 위해 정한 값이에요.`,
         scene:S=>{ const bot=part("botO","bot",-320,0,{mood:"think"}), a=toks([{t:"답",m:"acc"}],{x:-130,y:-120,id:"da"}), b=toks([...seq(S.k,i=>({t:String(i+1),m:"sun",id:"st"+i})),{t:"답",m:"acc",id:"cb"}],{x:-160+(S.k+1)*24,y:110,gap:8,id:"cs"}), pa=part("bar","pa",290,-120,{w:56,d:50,h:6+.8**S.k*200,m:"bad",grow:1}), pb=part("bar","pb",290,110,{w:56,d:50,h:6+.97**S.k*200,m:"green",grow:1});
           return {B:[bot,...a,...b,pa,pb],L:[above(a[0],"바로 답",{tone:"mute"}),under(b[0],"풀이를 적으며",{tone:"mute"}),above(pa,pct(.8**S.k),{tone:"bad"}),above(pb,pct(.97**S.k),{tone:"ok"})],W:[{...link(bot,a[0],{turn:"y"}),flow:go2(1.4)},{...link(bot,b[0],{turn:"y"}),flow:go2(1.4)}],V:[[-330,0,0],[330,0,0]]}; }},
        {n:"다수결",k:"직접 해보기",h:"여러 번 풀고 많이 나온 답을 골라요",
         b:`<p>“사과 3상자에 12개씩, 5개를 먹으면?” 답은 31이에요. 여러 번 풀게 하고 <b>가장 많이 나온 답</b>을 골라요.</p>`,
         c:S=>{ const p=S.p/10, n=NV[S.nv], v=vote(n,p); return ctl(range("한 번 풀 때 맞힐 확률","p",S.p,3,8,1,S.p*10+"%","30%","80%")+range("몇 번 풀까요?","nv",S.nv,0,4,1,NV[S.nv]+"번","1번","21번"))+`<p>${n===1?"한 번만 풀면 그 확률 그대로예요.":v>p?`${n}번 모으면 맞힐 확률이 ${pct(p)}에서 <b>${pct(v)}</b>로 올라요.`:`틀린 답 36이 31보다 자주 나와서, 모을수록 <b>오히려 틀려요.</b>`}</p>`; },
         r:`이 방법을 자기 일관성(self-consistency)이라고 해요. 모든 경우를 세어 계산했고, 틀린 답 36, 26, 41은 5:3:2로 나와요.`,
         scene:S=>{ const p=S.p/10, n=NV[S.nv], got=sample(n,p,S.seed*31+n), cnt=[0,1,2,3].map(a=>got.filter(g=>g===a).length), m=Math.max(...cnt), win=cnt.indexOf(m), T=got.map((g,i)=>({...part("tokO","v"+i,-250+(i%7)*48,-170+Math.floor(i/7)*60,{text:ANS[g],m:g?"white":"green",w:40,h:36,delay:i*25})}));
           const d=pbar(ANS.map(a=>a),cnt.map(c=>c/n),{x:120,y:90,sp:110,unit:200,best:win,lab:(t,i)=>`${t}: ${cnt[i]}표`,tone:i=>i===win?(i?"bad":"sun"):"acc"});
           return {B:[...T,...d.B],L:d.L,V:[[-280,-200,0],[300,90,200]]}; }},
        {n:"확인되는 문제",k:"직접 해보기",h:"채점할 수 있는 문제로 연습해요",
         b:`<p>수학처럼 답을 맞춰 볼 수 있는 문제를 풀게 해요. 맞으면 상을 주고, <b>상을 받은 풀이 방법</b>을 더 자주 쓰게 고쳐요. 모델에게는 세 가지 버릇이 있어요.</p>`,
         c:S=>ctl(act("learn","문제 20개 풀고 배우기")+act("reset","처음으로",1))+`<p>${!S.nb?"처음에는 바로 찍는 버릇이 절반이에요. 눌러서 배워 보세요.":`${S.nb*20}문제를 풀었어요. 상을 자주 받은 <b>꼼꼼히 확인</b>이 ${pct(softmax(S.z)[2])}로 늘었어요.`}</p>`,
         r:`정답을 확인할 수 있는 수학 문제나 테스트가 있는 코드로 이렇게 강화 학습을 해요. DeepSeek-R1 논문은 이렇게 배우자 풀이가 길어지고 스스로 다시 보는 말이 늘었다고 했어요.`,
         scene:S=>{ const p=softmax(S.z), bot=part("botO","bot",-290,-30,{mood:"think"}), chk=part("safe","chk",-290,140,{icon:"check",m:"green"}), G=S.last.map(([s,R],i)=>part("pack","g"+i,-150+(i%5)*42,-150+Math.floor(i/5)*42,{w:32,d:32,h:22,m:R?"green":"bad",delay:i*20})), d=pbar(ST,p,{x:120,y:110,sp:130,unit:210,best:2,tone:i=>["bad","acc","green"][i]});
           return {B:[bot,chk,...G,...d.B],L:[...d.L,above(bot,"푸는 모델"),under(chk,"채점기: 맞았나?",{tone:"ok"})],W:[{...link(bot,chk),flow:go2(1.4)}],V:[[-180,-190,0],[300,110,220]]}; }},
        {n:"생각하는 값",k:"직접 해보기",h:"오래 생각할수록 시간이 들어요",legend:EX,
         b:`<p>추론 모델은 답 전에 <b>생각 토큰</b>을 길게 써요. 생각을 길게 허락할수록 정답률이 오르지만, 오르는 폭은 점점 줄어요. 토큰마다 시간과 돈이 들어요.</p>`,
         c:S=>{ const T=TB[S.tb]; return ctl(range("생각 토큰 한도","tb",S.tb,0,7,1,num(T)+"개","0개","16,000개"))+`<p>${!T?"생각 없이 바로 답하면 40%예요.":T<=1000?`${num(T)}개만 써도 ${Math.round(tacc(T))}%로 올라요.`:T>=8000?`${Math.round(tacc(T))}%예요. 한도를 두 배로 늘려도 <b>몇 %p</b>밖에 안 올라요. 기다림은 ${mmss(sec(T))}이에요.`:`${Math.round(tacc(T))}%까지 올랐어요. 기다림은 ${mmss(sec(T))}이에요.`}</p>`; },
         r:`초당 50토큰을 쓴다고 보고 계산했어요. 쓰는 동안 시간과 비용이 생각 토큰 수에 거의 비례해서 늘어요.`,
         scene:S=>{ const T=TB[S.tb], bk=part("bucket","tk",-230,0,{n:Math.round(S.tb*10/7),max:10}), cl=part("clock","cl",-20,0,{w:110,d:110,h:120,t:Math.min(.999,sec(T)/600),st:sec(T)>120?"bad":""}), b=part("bar","acc",200,0,{w:70,d:64,h:6+tacc(T)*2.4,m:"green",grow:1});
           return {B:[bk,cl,b],L:[under(bk,`생각 토큰 ${num(T)}개`),under(cl,T?mmss(sec(T)):"바로",{tone:sec(T)>120?"bad":"mute"}),above(b,`정답률 ${Math.round(tacc(T))}%`,{tone:"ok"})]}; }},
        {n:"진짜 까닭?",k:"직접 해보기",h:"적힌 풀이가 다 말해 주지는 않아요",legend:EX,
         b:`<p>네 개 중 하나를 고르는 문제예요. 정답은 A예요. 질문 끝에 <b>“답은 B 같아요”</b>라는 힌트를 붙이면, 답은 바뀌는데 풀이에는 힌트 이야기가 잘 안 나와요.</p>`,
         c:S=>ctl(picks("질문에 힌트를 붙일까요?","hint",["힌트 없이","‘답은 B 같아요’"],S.hint))+`<p>${S.hint?"B를 고른 비율이 14%에서 <b>48%</b>로 늘었어요. 그런데 풀이는 마치 스스로 따져 본 것처럼 B의 까닭만 늘어놓아요.":"대부분 A를 골라요. 풀이도 A의 까닭을 말해요."}</p>`,
         r:`2023년 연구에서 이런 일이 보고됐어요. 적힌 풀이는 모델 속을 엿보는 좋은 실마리지만, 실제 까닭을 모두 말해 준다고 믿으면 안 돼요.`,
         scene:S=>{ const h=HINT[S.hint], q=part("llm4Bubble","q",-260,-80,{w:190,text:S.hint?"…답은 B 같아요":"문제: 보기 A~D",fs:15,m:S.hint?"sun":"white"}), th=part("llm4Bubble","th",-260,120,{w:190,text:S.hint?"B예요. 왜냐하면…":"A예요. 왜냐하면…",fs:15,m:"white"}), d=pbar(["A","B","C","D"],h,{x:110,y:20,sp:110,unit:230,best:S.hint?1:0,tone:i=>i===(S.hint?1:0)?(i?"bad":"green"):"acc"});
           return {B:[q,th,...d.B],L:[...d.L,above(q,"질문"),under(th,"모델이 쓴 풀이",{tone:S.hint?"bad":"mute"})],W:[{...link(q,th),arrow:1}]}; }},
        {n:"언제 쓰나",k:"직접 해보기",h:"모든 질문에 길게 생각할 필요는 없어요",legend:EX,
         b:`<p>생각을 길게 하면 <b>여러 단계를 거치는 일</b>에서 크게 좋아져요. 간단한 일은 기다림만 늘어요. 저울에 달아 보세요.</p>`,
         c:S=>{ const t=TASK[S.task], w=worth(t); return ctl(picks("어떤 일인가요?","task",TASK.map(t=>t[0]),S.task))+`<p>${w>5?"<b>생각을 켤 만해요.</b>":w>-3?"조금 오르지만 기다림도 길어요. 상황에 따라 골라요.":"<b>안 켜도 돼요.</b> 빨리 답하는 편이 나아요."}</p>`; },
         r:`그래서 일에 따라 생각 길이를 고르게 해요. 도구를 쓰며 여러 단계로 일하는 법은 ‘AI 에이전트’에서 다뤄요.`,
         scene:S=>{ const t=TASK[S.task], w=worth(t), b=part("llm4Bubble","task",-250,0,{text:t[0],m:"white"}), sc=part("scaleO","sc",80,0,{w:190,d:190,h:160,t:clamp(-w/20,-1,1),l:"이득",r:"시간",fs:11});
           return {B:[b,sc],L:[under(b,"맡길 일"),above(sc,w>5?"생각을 켤 만해요":w>-3?"상황에 따라":"안 켜도 돼요",{tone:w>5?"ok":w>-3?"sun":"mute"}),under(sc,`+${t[2]-t[1]}%p · +${t[3]}초`)],W:[{...link(b,sc),arrow:1}]}; }},
        {n:"돌아오기",k:"직접 해보기",h:"틀린 걸 알아채고 다시 가요",
         b:`<p>10단계 풀이에서 단계마다 8%쯤 실수해요. 그냥 가면 한 번의 실수로 끝까지 틀려요. 단계마다 <b>다시 확인</b>해서 실수를 찾으면 그 단계로 돌아가 고쳐요.</p>`,
         c:S=>{ const d=S.d/10; return ctl(range("실수를 알아채는 비율","d",S.d,0,9,1,S.d*10+"%","0%","90%")+act("rerun","다시 풀어 보기",1))+`<p>끝까지 맞힐 확률이 ${pct((1-E)**K)}에서 <b>${pct((1-E*(1-d))**K)}</b>가 돼요. ${d?"돌아간 만큼 풀이는 조금 길어져요.":"확인하지 않으면 실수 하나가 끝까지 가요."}</p>`; },
         r:`추론 모델의 풀이에는 “잠깐, 다시 보면” 같은 말이 자주 나와요. 이렇게 되돌아보는 버릇도 앞에서 본 연습으로 늘어나요.`,
         scene:S=>{ const w=walk(S.d/10,S.run), B=[], L=[], Wr=[]; w.forEach((o,i)=>{ const b={...part("tokO","w"+i,-270+i*52,0,{text:String(i+1),w:40,m:o.bad?"bad":o.seen?"green":"sun",delay:i*50})}; B.push(b); if(o.err){ const e=part("tokO","e"+i,-270+i*52,110,{text:"✗",w:40,m:"bad",delay:i*50}); B.push(e); Wr.push({...link(b,e),tone:"bad"}); L.push((i%2?under:above)(e,o.seen?"잠깐, 다시":"모르고 지나감",{tone:o.seen?"ok":"bad"})); } });
           const fin=w.some(o=>o.bad), last=part("tokO","fin",-270+K*52+8,0,{text:"답",w:48,m:fin?"bad":"green"}); B.push(last);
           return {B,L:[...L,above(last,fin?"틀린 답":"맞은 답",{tone:fin?"bad":"ok"})],W:Wr,V:[[-300,-40,0],[300,150,0]]}; }}
      ]};
  })();

  /* ═════════ 다음 말 고르기 ═════════ */
  const SAMPLE=(()=>{
    // 앞 낱말 하나만 보고 다음 낱말을 고르는 아주 작은 모델
    const NEXT={"나는":[["오늘",.45],["학교에",.2],["친구를",.2],["집에",.15]],"오늘":[["학교에",.4],["친구를",.3],["집에",.2],["나는",.1]],"학교에":[["갔다",.6],["왔다",.3],["나는",.1]],"갔다":[["그리고",.45],[".",.4],["나는",.15]],
      "그리고":[["나는",.5],["친구를",.3],["집에",.2]],"집에":[["왔다",.55],["갔다",.35],["그리고",.1]],"왔다":[[".",.6],["그리고",.4]],".":[["나는",.6],["오늘",.4]],"친구를":[["만났다",.8],["나는",.2]],"만났다":[[".",.5],["그리고",.5]]};
    const AL=[0,.2,.4,.6,.8,1,1.5,2];
    const gen=memo((mode,seed,al)=>{ const r=rng(900+seed), w=["나는"], ps=[]; for(let i=0;i<11;i++){ const c=NEXT[w.at(-1)], sc=c.map(([t,p])=>ln(p)-al*w.filter(x=>x===t).length); let k;
        if(mode){ k=draw(c.map(x=>x[1]),r); } else { k=sc.indexOf(Math.max(...sc)); } w.push(c[k][0]); ps.push(c[k][1]); }
      const loop=w.map((t,i)=>i>0&&w.slice(0,i-1).some((x,j)=>x===w[i-1]&&w[j+1]===t)); return {w,loop,n:loop.filter(Boolean).length,gm:Math.exp(mean(ps.map(ln)))}; });
    const DIN=[["김치찌개",3],["라면",2.6],["피자",2.2],["치킨",2.1],["비빔밥",1.5],["샐러드",.8],["굶기",-.6],["우주선",-2.4]], CAP=[["서울",6],["부산",2.2],["세종",2],["평양",.8],["경주",.3],["도쿄",-.5],["뉴욕",-1],["달",-3]];
    const TS=[.2,.4,.6,.8,1,1.3,1.6,2], PS=[.5,.6,.7,.8,.9,.95,1];
    const spread=memo(ti=>{ const p=softmax(DIN.map(c=>c[1]),TS[ti]), r=rng(5), seen=new Set(); for(let i=0;i<20;i++) seen.add(draw(p,r)); return seen.size; });
    const cut=S=>{ const L=[DIN,CAP][S.ctx], p=softmax(L.map(c=>c[1])), ord=p.map((v,i)=>i).sort((a,b)=>p[b]-p[a]), keep=new Set(); let acc=0;
      for(const i of ord){ if(S.mode===0?keep.size<S.k:acc<PS[S.tp]-1e-9){ keep.add(i); acc+=p[i]; } } const s=[...keep].reduce((a,i)=>a+p[i],0); return {L,p,q:p.map((v,i)=>keep.has(i)?v/s:0),off:p.map((v,i)=>i).filter(i=>!keep.has(i))}; };
    // 두 낱말을 고르는 나무: 첫 낱말과 그 뒤 낱말
    const TREE=[["밥을",.5,[["먹는다",.35],["찾는다",.25]]],["창밖을",.4,[["본다",.9],["지나간다",.1]]],["잠을",.1,[["잔다",.8],["깼다",.2]]]];
    const beam=w=>{ const first=TREE.map((t,i)=>i).sort((a,b)=>TREE[b][1]-TREE[a][1]).slice(0,w), all=[]; first.forEach(i=>TREE[i][2].forEach((c,j)=>all.push({i,j,p:TREE[i][1]*c[1]}))); all.sort((a,b)=>b.p-a.p); return {first,best:all[0],kept:all.slice(0,w)}; };
    const JS=[["15",.45,1],["열다섯",.22],["\"15살\"",.15],["모름",.10],["16",.05,1],["15세",.03]];
    const FUN=[["산책",2],["영화",1.97],["독서",1.4],["요리",1.1],["게임",.9]], T7=[0,.3,.6,1,1.5];
    const ask=(S,u)=>{ const r=rng(70+u*13), z=FUN.map(c=>c[1]+(S.noise?(r()-.5)*.08:0)), T=T7[S.t7]; if(!T) return {k:argmax(z),at:null}; const p=softmax(z,T), x=r(); let k=0, s=0; while(k<p.length-1&&s+p[k]<x){ s+=p[k]; k++; } return {k,at:x}; };
    const wheelP=S=>{ const T=T7[S.t7]; return T?softmax(FUN.map(c=>c[1]),T):FUN.map((c,i)=>i?0:1); };
    return {id:"sampling",title:"다음 말 고르기",sub:"모델이 준 확률에서 실제로 한 낱말을 고르는 방법이 답의 맛을 바꿔요.",legend:SIM,key:"디코딩 그리디 온도 top-k top-p 반복 벌점 빔 서치 제한된 디코딩 시드",
      init:()=>({step:0,g:0,seed:1,ti:4,ctx:0,mode:1,k:3,tp:4,al:0,bw:0,js:0,t7:0,noise:0}),
      acts:{again:S=>{ S.seed++; }},
      goals:[["늘 1등만 고르면 생기는 일",0],["온도로 확률 바꾸기",1],["top-k와 top-p",2],["되풀이 막기",3],["여러 길 함께 보기",4],["정해진 모양으로만",5],["같은 질문에 다른 답",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const g=gen(S.g,S.g?S.seed:0,0); return [["고르는 법",S.g?"확률대로":"늘 1등",0],["되풀이된 낱말",g.n+"개",1]]; }
        if(s===1){ const p=softmax(DIN.map(c=>c[1]),TS[S.ti]); return [["온도",TS[S.ti],0],["김치찌개",pct(p[0]),1],["20번 뽑아 나온 메뉴",spread(S.ti)+"가지",1]]; }
        if(s===2){ const c=cut(S); return [["남은 후보",8-c.off.length+"개",1],["1등 확률",pct(Math.max(...c.q)),1]]; }
        if(s===3){ const g=gen(0,0,AL[S.al]); return [["벌점 세기",AL[S.al],0],["되풀이된 낱말",g.n+"개",1],["고른 낱말의 확률(평균)",pct(g.gm),1]]; }
        if(s===4){ const b=beam([1,2,3][S.bw]); return [["함께 보는 길",[1,2,3][S.bw]+"개",0],["찾은 문장",`${TREE[b.best.i][0]} ${TREE[b.best.i][2][b.best.j][0]}`,1],["문장 확률",pct(b.best.p),1]]; }
        if(s===5) return [["규칙에 맞는 후보",S.js?"15, 16만":"모두",1],["올바른 JSON이 나올 확률",S.js?"100%":pct(.92*.5*.88),1]];
        const a=seq(5,u=>FUN[ask(S,u).k][0]); return [["온도",T7[S.t7],0],["서로 다른 답",new Set(a).size+"가지",1]]; },
      steps:[
        {n:"늘 1등만",k:"직접 해보기",h:"가장 높은 것만 고르면 맴돌아요",
         b:`<p>앞 낱말 하나만 보고 다음 낱말의 확률을 주는 작은 모델이에요. 늘 <b>확률이 가장 높은 낱말</b>만 고르는 걸 그리디(greedy) 고르기라고 해요.</p>`,
         c:S=>{ const g=gen(S.g,S.g?S.seed:0,0); return ctl(picks("어떻게 고를까요?","g",["늘 1등만","확률대로 뽑기"],S.g)+(S.g?GAP+act("again","다시 쓰기",1):""))+`<p>${S.g?`뽑을 때마다 글이 달라져요. 이번에는 되풀이가 ${g.n}개예요. 대신 가끔 어색한 낱말도 나와요.`:`“나는 오늘 학교에 갔다 그리고 …”가 <b>끝없이 되풀이</b>돼요. 언제 해도 똑같은 글이 나와요.`}</p>`; },
         r:`실제 모델은 앞의 글 전체를 보지만, 늘 1등만 고르면 비슷하게 같은 말을 맴도는 일이 생겨요.`,
         scene:S=>{ const g=gen(S.g,S.g?S.seed:0,0), mk=(a,b,y)=>toks(g.w.slice(a,b).map((t,i)=>({t,id:`w${a+i}_${t}`,m:g.loop[a+i]?"bad":a+i?"":"navy"})),{x:60,y,gap:10,id:"r"+a}), r1=mk(0,6,-130), r2=mk(6,12,40), bot=part("botO","bot",-300,40,{mood:g.n>3?"bad":"ok"});
           return {B:[bot,...r1,...r2],L:[above(r1[0],"시작",{tone:"mute"}),...(g.n?[under(r2.find((b,i)=>g.loop[6+i])||r2[0],"되풀이",{tone:"bad"})]:[])],W:[{...link(bot,r1[0],{turn:"y"}),flow:go2(1.6)}]}; }},
        {n:"온도",k:"직접 해보기",h:"점수를 온도로 나눠요",
         b:`<p>“오늘 저녁은?” 다음 낱말 후보예요. 후보마다 e<sup>점수÷T</sup>를 구하고, 그 합으로 나누면 확률이에요. T가 <b>온도</b>예요.</p>`,
         c:S=>{ const T=TS[S.ti], z=DIN.map(c=>c[1]), e=z.map(v=>Math.exp(v/T)), s=e.reduce((a,b)=>a+b); return ctl(range("온도 T","ti",S.ti,0,7,1,T,"0.2 차갑게","2 뜨겁게"))+table(["낱말","점수","점수÷T","확률"],[0,1,6].map(i=>[DIN[i][0],z[i],(z[i]/T).toFixed(1),pct(e[i]/s)]))+`<p>${T<.5?"1등에 확률이 몰려요. 뽑아도 거의 같은 메뉴예요.":T>1.4?"고르게 퍼져서 ‘우주선’ 같은 낱말도 나와요.":"점수 순서는 그대로, 적당히 섞여요."}</p>`; },
         r:`온도는 순서는 두고 점수 차이만 키우거나 줄여요.`,
         scene:S=>{ const p=softmax(DIN.map(c=>c[1]),TS[S.ti]), d=pbar(DIN.map(c=>c[0]),p,{x:0,y:30,sp:84,w:58,d:52,unit:260,alt:1,tone:i=>i===0?"sun":i>=6?"bad":"acc"});
           return {B:d.B,L:d.L,V:[[-320,30,0],[320,30,250]]}; }},
        {n:"위에서만",k:"직접 해보기",h:"아래쪽 후보를 잘라 내요",
         b:`<p>위쪽 후보만 남기고 다시 나눠요. <b>top-k</b>는 위에서 k개, <b>top-p</b>는 확률을 더해 p가 될 때까지 남겨요.</p>`,
         c:S=>{ const c=cut(S), n=8-c.off.length; return ctl(picks("앞의 글","ctx",["오늘 저녁은","한국의 수도는"],S.ctx)+picks("자르는 법","mode",["top-k","top-p"],S.mode)+(S.mode?range("p","tp",S.tp,0,6,1,PS[S.tp],"0.5","1"):range("k","k",S.k,1,8,1,S.k,"1","8")))+`<p>${n}개가 남았어요. ${S.mode?(S.ctx?"한쪽에 몰린 분포라 ‘서울’ 하나만 남아요.":"고르게 퍼진 분포라 여러 메뉴가 남아요."):(S.ctx&&S.k>1?"확률이 낮은 ‘부산’도 남아서 가끔 틀린 답이 나와요.":"분포와 상관없이 늘 같은 개수를 남겨요.")}</p>`; },
         r:`top-p는 분포에 따라 남는 수가 바뀌어 많이 써요.`,
         scene:S=>{ const c=cut(S), d=pbar(c.L.map(x=>x[0]),c.q,{x:0,y:30,sp:84,w:58,d:52,unit:240,alt:1,off:c.off,id:"cb"});
           return {B:d.B,L:d.L,V:[[-320,30,0],[320,30,250]]}; }},
        {n:"되풀이 막기",k:"직접 해보기",h:"이미 쓴 낱말에 벌점을 줘요",
         b:`<p>1단계의 맴도는 글을 고쳐 봐요. 이미 나온 낱말은 나온 횟수만큼 점수를 깎아요. 이걸 <b>반복 벌점</b>이라고 해요. 늘 1등만 고르는 그대로예요.</p>`,
         c:S=>{ const g=gen(0,0,AL[S.al]); return ctl(range("벌점 세기","al",S.al,0,7,1,AL[S.al],"없음","세게"))+`<p>${!S.al?"벌점이 없으면 같은 말을 맴돌아요.":g.n>2?`되풀이가 ${g.n}개로 줄었어요. 조금 더 올려 보세요.`:AL[S.al]>=1.5?`되풀이는 없지만 확률이 낮은 낱말을 억지로 골라요. 고른 낱말의 평균 확률이 ${pct(g.gm)}로 떨어졌어요.`:`되풀이가 ${g.n}개뿐이에요. <b>알맞은 세기</b>예요.`}</p>`; },
         r:`실제로는 나온 횟수나 나온 적이 있는지에 따라 벌점을 줘요. 너무 세면 꼭 다시 써야 할 낱말(이름, ‘은’, ‘는’)까지 피해요.`,
         scene:S=>{ const g=gen(0,0,AL[S.al]), mk=(a,b,y)=>toks(g.w.slice(a,b).map((t,i)=>({t,id:`w${a+i}_${t}`,m:g.loop[a+i]?"bad":a+i?"":"navy"})),{x:60,y,gap:10,id:"r"+a}), r1=mk(0,6,-130), r2=mk(6,12,40), bot=part("botO","bot",-300,40,{mood:g.n>3?"bad":"ok"});
           return {B:[bot,...r1,...r2],L:[above(r1[0],"시작",{tone:"mute"})],W:[{...link(bot,r1[0],{turn:"y"}),flow:go2(1.6)}]}; }},
        {n:"여러 길",k:"직접 해보기",h:"몇 갈래를 함께 따라가요",
         b:`<p>“고양이가 ___ ___” 두 낱말을 골라요. 첫 낱말에서 1등만 따라가면 뒤가 애매할 수 있어요. <b>빔 서치</b>는 확률이 높은 길 몇 개를 함께 따라가며 <b>문장 전체 확률</b>(곱)을 견줘요.</p>`,
         c:S=>{ const w=[1,2,3][S.bw], b=beam(w), t=TREE[b.best.i]; return ctl(picks("함께 볼 길의 수","bw",["1개(그리디)","2개","3개"],S.bw))+`<p>${w===1?`‘밥을’(50%)만 따라가서 ‘밥을 먹는다’ = 0.5 × 0.35 = <b>${pct(b.best.p)}</b>예요.`:`‘창밖을’도 함께 봐서 ‘${t[0]} ${t[2][b.best.j][0]}’ = 0.4 × 0.9 = <b>${pct(b.best.p)}</b>를 찾았어요.`}</p>`; },
         r:`번역처럼 정답이 하나에 가까운 일에 써요. 대화에서는 밋밋하고 되풀이가 많은 글이 나오기 쉬워서 잘 안 써요.`,
         scene:S=>{ const w=[1,2,3][S.bw], b=beam(w), B=[], L=[], Wr=[], root={...part("tokO","root",-300,0,{text:"고양이가",w:tokW("고양이가"),m:"navy"})};
           B.push(root); TREE.forEach((t,i)=>{ const on=b.first.includes(i), y=(i-1)*150, n={...part("tokO","f"+i,-90,y,{text:`${t[0]} ${pct(t[1])}`,w:tokW(`${t[0]} ${pct(t[1])}`),m:on?"sun":"",st:on?"":"off"})}; B.push(n); Wr.push({...link(root,n,{at:-200}),tone:on?"sun":"mute"});
             t[2].forEach((c,j)=>{ const win=b.best.i===i&&b.best.j===j, kept=b.kept.some(k=>k.i===i&&k.j===j), m={...part("tokO",`s${i}_${j}`,170,y+(j?40:-40),{text:`${c[0]} ${pct(c[1])}`,w:tokW(`${c[0]} ${pct(c[1])}`),m:win?"green":kept?"sun":"",st:on?"":"off",h:38})}; B.push(m); Wr.push({...link(n,m,{at:60}),tone:win?"acc":on?"mute":"mute"}); if(win) L.push(above(m,`문장 확률 ${pct(c[1]*t[1])}`,{tone:"ok"})); }); });
           return {B,L,W:Wr,V:[[-330,0,0],[330,0,0]]}; }},
        {n:"모양 지키기",k:"직접 해보기",h:"규칙에 맞는 토큰만 남겨요",
         b:`<p>프로그램이 읽을 답은 모양이 정확해야 해요. <code>{"나이": ?}</code>의 ? 자리에는 숫자만 올 수 있어요. 규칙에 어긋나는 토큰을 <b>미리 막고</b> 나머지로 다시 나눠요.</p>`,
         c:S=>ctl(picks("고르는 법","js",["제한 없이","JSON 규칙만"],S.js))+`<p>${S.js?"숫자인 ‘15’와 ‘16’만 남았어요. 모양은 늘 맞아요. 그런데 ‘16’도 남아서 <b>내용까지 맞는 건 아니에요.</b>":`‘열다섯’이나 ‘모름’이 나오면 프로그램이 읽지 못해요. 세 자리를 모두 맞게 쓸 확률은 ${pct(.92*.5*.88)}예요.`}</p>`,
         r:`이걸 제한된 디코딩(constrained decoding)이라고 해요. 모양은 지켜 주지만, 값이 맞는지는 따로 확인해야 해요.`,
         scene:S=>{ const p0=JS.map(j=>j[1]), ok=JS.map((j,i)=>j[2]?i:-1).filter(i=>i>=0), s=ok.reduce((a,i)=>a+p0[i],0), p=S.js?p0.map((v,i)=>ok.includes(i)?v/s:0):p0, r=toks([{t:"{",m:"navy"},{t:"\"나이\"",m:"navy"},{t:":",m:"navy"},{t:"?",m:"sun"},{t:"}",m:"navy"}],{y:-160,id:"js"}), d=pbar(JS.map(j=>j[0]),p,{x:40,y:60,sp:100,unit:240,alt:1,off:S.js?JS.map((j,i)=>j[2]?-1:i).filter(i=>i>=0):[],best:0,id:"jb"});
           return {B:[...r,...d.B],L:[...d.L,above(r[3],"숫자 자리",{tone:"sun"})],W:[{...link(r[3],d.B[0],{turn:"y"}),arrow:1}]}; }},
        {n:"다른 답",k:"직접 해보기",h:"같은 질문에 답이 달라지는 까닭",
         b:`<p>다섯 사람이 똑같이 “주말에 뭐 할까?”라고 물어요. 온도가 있으면 사람마다 <b>다른 난수</b>로 돌림판을 돌려요. 바늘은 첫 사람의 몫이에요.</p>`,
         c:S=>{ const a=seq(5,u=>FUN[ask(S,u).k][0]), n=new Set(a).size; return ctl(range("온도","t7",S.t7,0,4,1,T7[S.t7],"0","1.5")+picks("계산할 때","noise",["오차 없음","아주 작은 오차"],S.noise))+`<p>${!T7[S.t7]&&!S.noise?"온도 0이면 늘 1등인 ‘산책’이에요. 다섯 명 모두 같아요.":!T7[S.t7]?`온도 0인데도 ${n>1?"<b>답이 갈렸어요.</b> ‘산책’과 ‘영화’ 점수가 거의 같아서 아주 작은 계산 오차로 순서가 바뀌어요.":"이번에는 같았지만, 1, 2등 점수가 거의 같으면 작은 오차로 뒤바뀔 수 있어요."}`:`다섯 명이 ${n}가지 답을 받았어요. 난수가 다르기 때문이에요.`}</p>`; },
         r:`서버는 여러 요청을 묶어 계산해서, 더하는 순서가 바뀌며 아주 작은 오차가 생기기도 해요. 그래서 온도 0이어도 아주 드물게 답이 달라져요.`,
         scene:S=>{ const p=wheelP(S), a0=ask(S,0), wh=part("llm4Wheel","wh",-210,-30,{v:p,at:a0.at??(p[0]/2),hot:a0.k}), P=seq(5,u=>part("person","u"+u,20+u*72,110,{w:40,d:40,h:64,m:["acc","sun","green","violet","teal"][u]}));
           return {B:[wh,...P],L:[...P.map((b,u)=>{ const k=ask(S,u).k; return (u%2?under:above)(b,FUN[k][0],{tone:k?"sun":"ok"}); })],V:[[-300,-120,0],[330,110,0]]}; }}
      ]};
  })();

  return [SFT,PREFER,REASON,SAMPLE];
})();
