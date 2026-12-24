"use strict";
/* ═════════ 2장 트랜스포머 속 ═════════ */

const HEADS=(()=>{
  const T=["어제","개가","뼈를","먹고","잤다"], N=T.length, SUBJ=[0,1,0,0,0], VERB=[0,0,0,1,1], TIME=[1,0,0,0,0];
  // 넷째 머리: 아무렇게나 배운 Q, K (2칸)
  const FZ=(()=>{ const r=rng(21), g=()=>(r()*2-1)*1.1; return {q:seq(N,()=>[g(),g()]),k:seq(N,()=>[g(),g()])}; })();
  // 머리마다 점수 = Q·K. 첫째는 자리를 각도로 적은 숫자를 한 칸 돌려서 맞춰요.
  const HD=[
    ["바로 앞 보기",(i,j)=>5*Math.cos(1.2*(i-1-j)),"바로 앞 토큰을 가장 많이 봐요."],
    ["누가 했나",(i,j)=>(VERB[i]?3.5:.4)*SUBJ[j],"움직임을 나타내는 말이 그 일을 한 ‘개가’를 찾아요."],
    ["언제인가",(i,j)=>3*TIME[j],"어느 자리에서든 때를 알려 주는 ‘어제’를 봐요."],
    ["알 수 없음",(i,j)=>FZ.q[i][0]*FZ.k[j][0]+FZ.q[i][1]*FZ.k[j][1],"뚜렷한 규칙이 잘 안 보여요."]];
  const att=(h,i)=>softmax(seq(N,j=>j>i?-1e9:HD[h][1](i,j)));
  const ent=h=>mean(seq(N-1,k=>{ const i=k+1, w=att(h,i).slice(0,i+1); return -w.reduce((a,p)=>a+(p>0?p*Math.log(p):0),0)/Math.log(i+1); }));
  const tk=(i,x,y,o={})=>part("tokO","t"+i,x,y,{w:tokW(T[i]),text:T[i],...o});
  // 2단계: 숫자 16칸(실제로는 512개)을 머리 수만큼 나눠요
  const NH=[1,2,4,8], VIN=(()=>{ const r=rng(7); return seq(16,()=>Math.round((r()*2-1)*10)/10); })();
  const HOUT=memo(nh=>{ const r=rng(30+nh), per=16/nh; return seq(nh,g=>{ const x=VIN.slice(g*per,g*per+per); return x.map(()=>Math.tanh(x.reduce((s,v)=>s+v*(r()*2-1),0))); }).flat(); });
  // 3단계: 바로 다음 토큰을 좋아하는 머리
  const nxt=(i,mk)=>softmax(seq(N,j=>mk&&j>i?-1e9:5*Math.cos(1.2*(i+1-j))));
  // 4단계: 층 32개, 머리 32개, 머리 크기 128, 16비트
  const KV=[["머리마다 따로 (MHA)",32],["몇 머리씩 함께 (GQA)",8],["모두 하나 (MQA)",1]], perTok=k=>2*32*KV[k][1]*128*2;
  // 5단계: 폭 4,096인 모델. 다른 계산은 토큰당 24×폭², 주의는 가리개를 쳐서 토큰당 평균 2×길이×폭
  const D=4096, LEN=seq(8,i=>1024*2**i), share=n=>n/(n+12*D);
  // 6단계: 토큰 10개짜리 글
  const W10=["옛날","어느","깊은","산","속에","큰","범","한","마리가","살았다"], XS=(()=>{ const w=W10.map(tokW), tot=w.reduce((a,b)=>a+b)+9*12; let at=-tot/2; return w.map(v=>{ const c=at+v/2; at+=v+12; return c; }); })();
  const reach=S=>Math.min(10,S.lay*(S.win-1)+1), cells=w=>seq(10,i=>Math.min(i+1,w)).reduce((a,b)=>a+b);
  return {id:"heads",title:"여러 눈으로 보기",sub:"주의 머리 여러 개가 같은 문장을 저마다 다르게 봐요. 그 값과 비용을 셈해요.",legend:SIM,key:"multi-head attention 머리 MQA GQA 가리개 슬라이딩 윈도",
    init:()=>({step:0,hd:0,who:3,nh:3,mk:1,rw:2,kv:0,len:2,win:3,lay:1,h7:0}),
    goals:[["머리마다 다른 곳 보기",0],["나눠 맡고 이어 붙이기",1],["가리개가 하는 일",2],["열쇠와 내용 나눠 쓰기",3],["길이의 제곱으로 느는 계산",4],["가까운 곳만 보는 창",5],["머리가 하는 일 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const i=S.who+1, w=att(S.hd,i), b=argmax(w); return [["머리",HD[S.hd][0],1],["가장 많이 본 토큰",`${T[b]} ${pct(w[b])}`,0]]; }
      if(s===1) return [["머리",NH[S.nh]+"개",1],["머리 하나가 맡는 숫자",512/NH[S.nh]+"개",1],["Q·K·V·섞기 표",num(4*512*512)+"칸",0]];
      if(s===2){ const w=nxt(S.rw,S.mk); return [["가리개",S.mk?"켬":"끔",0],["뒤를 본 비율",pct(w.slice(S.rw+1).reduce((a,b)=>a+b,0)),1]]; }
      if(s===3) return [["K·V 머리",KV[S.kv][1]+"개",1],["토큰 하나에",bytes(perTok(S.kv)),1],["4,096토큰이면",bytes(perTok(S.kv)*4096),0]];
      if(s===4){ const n=LEN[S.len]; return [["글 길이",big(n)+"토큰",0],["점수 칸",big(n*n)+"개",1],["주의의 몫",pct(share(n)),1]]; }
      if(s===5) return [["한 층에서 보는 토큰",S.win+"개",0],["닿는 토큰",reach(S)+"개",1],["점수 칸",`${cells(S.win)} / 55`,1]];
      return [["머리",HD[S.h7][0],1],["흩어진 정도",pct(ent(S.h7)),1]]; },
    steps:[
      {n:"머리마다",k:"직접 해보기",h:"같은 문장, 다른 눈",
       b:`<p>주의 <b>머리</b>는 저마다 Q와 K를 만드는 표가 달라요. 그래서 같은 문장을 넣어도 점수가 달라지고, 보는 곳도 달라져요.</p>`,
       c:S=>{ const i=S.who+1, w=att(S.hd,i), b=argmax(w); return ctl(picks("머리","hd",HD.slice(0,3).map(h=>h[0]),S.hd)+GAP+picks("보는 토큰","who",T.slice(1),S.who))+`<p>${josa(T[i],"은","는")} ${josa(T[b],"을","를")} 가장 많이 봐요(<b>${pct(w[b])}</b>). ${HD[S.hd][2]}</p>`; },
       r:`머리마다 점수를 실제로 계산했어요. 진짜 모델의 머리는 이렇게 사람이 정하지 않고, 배우면서 저절로 생겨요.`,
       scene:S=>{ const i=S.who+1, w=att(S.hd,i), b=argmax(w), B=T.map((t,j)=>tk(j,(j-2)*140,0,{m:j===i?"sun":undefined,st:j>i?"off":undefined}));
         return {B,A:seq(i,j=>({id:"a"+j,from:"t"+i,to:"t"+j,w:w[j]})),L:[...B.slice(0,i+1).map((x,j)=>above(x,pct(w[j]),{tone:j===b?"sun":"mute"})),under(B[i],"보는 토큰",{tone:"sun"})]}; }},
      {n:"나눠 맡기",k:"직접 해보기",h:"나눠서 보고 다시 이어 붙여요",
       b:`<p>숫자 512개를 머리 여럿이 <b>나눠 맡아요</b>. 머리마다 따로 주의를 계산한 뒤, 결과를 이어 붙이고 한 번 섞어요.</p>`,
       c:S=>{ const nh=NH[S.nh]; return ctl(picks("머리 수","nh",NH.map(n=>n+"개"),S.nh))+`<p>머리 하나가 <b>${512/nh}개</b>씩 맡아요. 머리 수를 바꿔도 Q, K, V, 섞기 표는 4 × 512 × 512 = ${num(4*512*512)}칸 그대로예요. 대신 점수표가 <b>${nh}장</b> 생겨요.</p>`; },
       r:`Transformer 논문의 기본 모델은 512개를 머리 8개가 64개씩 나눠 맡았어요. 그림은 16칸으로 줄여 그렸어요.`,
       scene:S=>{ const nh=NH[S.nh], per=16/nh, sp=Math.min(130,400/nh), vin=part("vecO","vin",-280,0,{v:VIN,h:210}), out=HOUT(nh), cat=part("vecO","vcat",130,0,{v:out,h:210}), wo=part("chip","wo",275,0,{w:76,d:76,h:24,text:"섞기",fs:18}), B=[vin,cat,wo], W=[];
         seq(nh,g=>{ const y=(g-(nh-1)/2)*sp, pc=part("vecO","pc"+g,-145,y,{v:VIN.slice(g*per,g*per+per),h:Math.max(30,240/nh)}), ln=part("lensO","ln"+g,-10,y,{w:44,d:26,h:Math.min(100,34+260/nh)}); B.push(pc,ln); W.push(link(vin,pc,{at:-215}),{...link(pc,ln),flow:go2(1.4,"sun",1)},link(ln,cat,{at:65})); });
         W.push({...link(cat,wo),flow:go2(1.2)});
         return {B,W,L:[under(vin,"숫자 512개"),above(B[3],`머리마다 ${512/nh}개`,{tone:"sun"}),under(cat,"이어 붙이기")],V:[[-10,-210,0],[-10,210,0]]}; }},
      {n:"가리개 속",k:"직접 해보기",h:"뒤쪽 점수를 −∞로 바꿔요",
       b:`<p>가리개는 소프트맥스 <b>전에</b> 뒤쪽 점수를 −∞로 바꿔요. e<sup>−∞</sup>는 0이라 비율이 0%가 돼요. 이 머리는 바로 다음 토큰을 좋아해요.</p>`,
       c:S=>{ const i=S.rw, w=nxt(i,S.mk), f=w.slice(i+1).reduce((a,b)=>a+b,0); return ctl(picks("가리개","mk",["끄기","켜기"],S.mk)+GAP+picks("보는 토큰","rw",T,S.rw))+`<p>${i===N-1?`${josa(T[i],"은","는")} 마지막이라 뒤에 볼 토큰이 없어요.`:S.mk?`뒤쪽은 모두 0%예요. ${josa(T[i],"은","는")} 앞쪽만 보고 다음 말을 맞혀야 해요.`:`${josa(T[i],"은","는")} 다음 토큰 ${josa(T[i+1],"을","를")} <b>${pct(w[i+1])}</b> 봐요. 맞힐 답을 <b>미리 본 셈</b>이에요.`}</p>`; },
       r:`가리개 덕분에 5토큰 문장 하나로 ‘다음 말 맞히기’ 5문제를 한꺼번에 배워요.`,
       scene:S=>{ const G=300, c=G/N, o=-G/2, M=seq(N,i=>nxt(i,S.mk).map((x,j)=>S.mk&&j>i?null:x)), g=part("gridO","map",0,0,{w:G,d:G,h:70,up:1,num:1,dp:2,v:M}),
           rows=T.map((t,i)=>tk(i,G/2+52,o+(i+.5)*c,{m:i===S.rw?"sun":undefined,hit:["rw",i]})), cols=T.map((t,j)=>part("tokO","c"+j,o+(j+.5)*c,G/2+40,{w:tokW(t),text:t,h:34,m:!S.mk&&j===S.rw+1?"bad":undefined}));
           return {B:[g,...rows,...cols],L:[{id:"rowh",x:G/2+52,y:o-48,z:0,dy:0,text:"보는 토큰",tone:"mute"},{id:"colh",x:o-56,y:G/2+40,z:0,dy:0,text:"보이는 토큰",tone:"mute"}]}; }},
      {n:"나눠 쓰기",k:"직접 해보기",h:"열쇠와 내용은 함께 써도 돼요",legend:"층 32개, 질문 머리 32개, 머리 크기 128, 16비트인 예시 모델로 계산했어요.",
       b:`<p>질문(Q)은 머리마다 두고, <b>열쇠(K)와 내용(V)은 여러 머리가 나눠 쓸</b> 수 있어요. 글을 만들 때 K와 V를 적어 두는데, 이게 메모리를 많이 먹어요.</p>`,
       c:S=>{ const k=KV[S.kv][1]; return ctl(picks("K와 V를","kv",KV.map(x=>x[0]),S.kv))+`<p>토큰 하나마다 2 × 32층 × ${k}개 × 128칸 × 2바이트 = <b>${bytes(perTok(S.kv))}</b>를 적어 둬요. ${S.kv?`따로 둘 때의 <b>${32/k}분의 1</b>이에요.`:"질문 머리마다 열쇠와 내용을 따로 가져요."}</p>`; },
       r:`GQA 논문에서는 몇 머리씩 나눠 쓰면 품질은 따로 둘 때와 비슷하고 글 만드는 속도는 크게 빨랐다고 해요.`,
       scene:S=>{ const g=[8,2,1][S.kv], Q=seq(8,i=>part("tokO","q"+i,-280+i*80,-120,{w:44,text:"Q"+(i+1),m:"sun",h:40})), K=seq(g,k=>{ const m=Q.slice(k*8/g,(k+1)*8/g), x=mean(m.map(b=>b.x+b.w/2)); return part("db","k"+k,x,110,{w:58,d:58,h:56,m:"violet"}); });
         const W=Q.map((q,i)=>{ const k=K[Math.floor(i*g/8)], qx=q.x+q.w/2, kx=k.x+k.w/2; return {p:[[qx,-120+q.d/2+8,2],[qx,10,2],[kx,10,2],[kx,k.y-8,2]],tone:"road",flow:go2(1.8,"acc",1)}; });
         return {B:[...Q,...K],W,L:[{id:"lq",x:-280,y:-120,z:40,dy:-40,text:"질문 머리 32개 (8개만 그림)",tone:"mute"},under(K[Math.floor((g-1)/2)],`K·V ${KV[S.kv][1]}벌`,{tone:"sun",x:0,y:110})],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"제곱",k:"직접 해보기",h:"글이 2배면 점수 칸은 4배",legend:"폭 4,096인 예시 모델로 어림한 몫이에요.",
       b:`<p>주의는 토큰마다 앞의 모든 토큰과 점수를 내요. 그래서 점수 칸이 <b>길이의 제곱</b>으로 늘어요. 막대는 전체 계산 중 주의가 차지하는 몫이에요.</p>`,
       c:S=>{ const n=LEN[S.len]; return ctl(range("글 길이","len",S.len,0,7,1,big(n)+"토큰","1,024","13.1만"))+`<p>${big(n)}토큰이면 머리 하나, 층 하나에 칸이 <b>${big(n*n)}개</b>예요.${S.len?" 절반 길이일 때의 4배예요.":""} 주의가 계산의 <b>${pct(share(n))}</b>를 차지해요.</p>`; },
       r:`FlashAttention은 큰 점수표를 통째로 저장하지 않고 조각조각 계산해서 메모리를 아껴요. 곱하는 횟수는 그대로라 제곱 문제는 남아요.`,
       scene:S=>{ const k=S.len+2, sz=80+S.len*17, g=part("gridO","map",-215,0,{w:sz,d:sz,h:30,v:seq(k,r=>seq(k,c=>c<=r?.55:null))}), B=chart(LEN.map(share),{x:-15,sp:46,w:34,d:56,unit:230,id:"sh",lag:30,tone:i=>i===S.len?"sun":"acc"});
         return {B:[g,...B],L:[under(g,`칸 ${big(LEN[S.len]**2)}개`),above(B[S.len],`${big(LEN[S.len])} → ${pct(share(LEN[S.len]))}`,{tone:"sun"})],V:[[-15,0,240],[307,0,0]]}; }},
      {n:"좁은 창",k:"직접 해보기",h:"가까운 토큰만 봐요",
       b:`<p>모든 앞 토큰 대신 <b>가까운 몇 개만</b> 보게 해요. 대신 층을 거칠 때마다 정보가 이웃으로 건너 전해져요.</p>`,
       c:S=>{ const rc=reach(S), c=cells(S.win); return ctl(range("창 크기","win",S.win,1,10,1,S.win+"토큰","1","10")+range("층 수","lay",S.lay,1,4,1,S.lay+"층","1층","4층"))+`<p>‘살았다’는 한 층에서 ${S.win}개를 보고, ${S.lay}층을 거치면 <b>${rc}개</b>까지 닿아요. 점수 칸은 모두 볼 때의 <b>${pct(c/55)}</b>예요.</p>`; },
       r:`Longformer, Mistral 7B 같은 공개 모델이 이런 창(슬라이딩 윈도)을 썼어요. 먼 곳의 낱말을 콕 집어 찾기는 약해질 수 있어요.`,
       scene:S=>{ const rc=reach(S), B=W10.map((t,j)=>part("tokO","w"+j,XS[j],0,{w:tokW(t),text:t,m:j===9?"sun":j>=10-S.win?"green":j>=10-rc?"acc":undefined})), one=rc===S.win;
         return {B,A:seq(S.win-1,k=>({id:"a"+k,from:"w9",to:"w"+(8-k),w:1/S.win})),L:[under(B[9],"보는 토큰",{tone:"sun"}),...(S.win<10?[under(B[10-S.win],one?"여기까지 닿아요":"한 층에서 보는 곳",{tone:"ok"})]:[]),...(!one?[above(B[10-rc],`${S.lay}층이면 여기까지`,{tone:"mute",dy:-30})]:[])]}; }},
      {n:"무슨 일?",k:"직접 해보기",h:"머리가 하는 일은 늘 분명하지 않아요",
       b:`<p>머리 넷의 주의 지도예요. ‘바로 앞 보기’처럼 이름 붙이기 쉬운 머리도 있지만, 배운 모델에는 무엇을 하는지 <b>잘 모르는</b> 머리도 많아요.</p>`,
       c:S=>{ const e=ent(S.h7); return ctl(picks("머리","h7",HD.map(h=>h[0]),S.h7))+`<p>${HD[S.h7][2]} 흩어진 정도는 <b>${pct(e)}</b>예요. ${e>.8?"여러 곳을 고루 봐요.":e<.4?"한두 곳에 모아서 봐요.":"어떤 토큰에서는 모아 보고, 어떤 토큰에서는 흩어 봐요."}</p>`; },
       r:`머리 일부를 빼도 성능이 거의 그대로였다는 연구(2019)도 있어요. 머리 속 회로를 찾는 일은 ‘속을 들여다보기’ 레슨에서 이어져요.`,
       scene:S=>{ const X=[-240,-80,80,240], B=X.map((x,h)=>({...part("gridO","hm"+h,x,0,{w:120,d:120,h:44,up:1,v:seq(N,i=>att(h,i).map((v,j)=>j>i?null:v))}),z:4})), pad=part("pad","sel",X[S.h7],0,{w:150,d:150,h:4,m:"sun"});
         return {B:[pad,...B],L:B.map((b,h)=>(h%2?under:above)(b,HD[h][0],{tone:h===S.h7?"sun":"mute"}))}; }}
    ]};
})();

const FFN=(()=>{
  const TK=["사과","파리","달리다"], X=[[.9,.1,-.4,.2],[-.2,.8,.5,-.3],[.1,-.6,.3,.9]];
  const R=rng(41), W1=seq(16,()=>seq(4,()=>R()*2-1)), B1=seq(16,()=>(R()-.5)*.4), W2=seq(4,()=>seq(16,()=>(R()*2-1)*.5)), KN=seq(4,()=>R());
  const relu=v=>Math.max(0,v), gelu=v=>.5*v*(1+Math.tanh(Math.sqrt(2/Math.PI)*(v+.044715*v**3))), silu=v=>v/(1+Math.exp(-v));
  const run=x=>{ const h=W1.map((w,i)=>relu(w.reduce((s,a,k)=>s+a*x[k],B1[i]))), o=W2.map(w=>w.reduce((s,a,k)=>s+a*h[k],0)); return {h,o}; };
  const FN=[["ReLU",relu],["GELU",gelu],["SiLU",silu]], f2=v=>(Math.abs(v)<.005?0:v).toFixed(2).replace("-","−"), f1=v=>v.toFixed(1).replace("-","−");
  const MUL=[2,4,8], DM=[768,4096,12288];
  // 4단계: 열쇠 16개 가운데 셋은 사실 하나씩을 알아봐요
  const FACT=[["에펠탑은 ○에 있어요","파리",5],["김치는 ○ 음식이에요","한국",10],["물은 ○도에서 끓어요","100",13]];
  const mem=memo(f=>{ const r=rng(90+f), x=seq(8,()=>r()*2-1), K=seq(16,k=>k===FACT[f][2]?x.map(v=>v*1.2):seq(8,()=>(r()*2-1)*.45)), m=K.map(k=>relu(k.reduce((s,a,i)=>s+a*x[i],0))); return {m,top:argmax(m)}; });
  // 5단계: 토큰마다 고르는 곳의 점수
  const TK2=["사과","3+4","def","안녕"], TJ=["는","는","는","은"], LOG=TK2.map((_,t)=>{ const r=rng(61+t*7); return seq(8,()=>(r()*2-1)*2); });
  const route=S=>{ const p=softmax(LOG[S.tk2]), o=p.map((v,i)=>i).sort((a,b)=>p[b]-p[a]).slice(0,S.top+1), w=softmax(o.map(i=>LOG[S.tk2][i])); return {o,w}; };
  // 6단계: 토큰 800개를 전문가 8명에게 하나씩
  const CAP=125, load=memo((sk,bal)=>{ const r=rng(5), n=Array(8).fill(0), b=[1,.5,0,0,0,0,0,0].map(v=>v*sk*(bal?.1:1)); for(let t=0;t<800;t++){ const l=seq(8,e=>(r()+r()+r())*1.5+b[e]); n[argmax(l)]++; } return n; });
  const drop=n=>n.reduce((a,v)=>a+Math.max(0,v-CAP),0);
  const EX8=[1,4,8,16,64], tot=S=>4+8*EX8[S.ne], act=S=>4+8*Math.min(EX8[S.ne],S.kk+1);
  return {id:"ffn",title:"지식이 쌓이는 층",sub:"토큰마다 혼자 생각하는 앞먹임 층. 모델 숫자의 대부분이 여기 있어요.",legend:SIM,key:"FFN MLP 앞먹임 ReLU GELU SwiGLU MoE 전문가 라우터",
    init:()=>({step:0,tk:0,fn:1,x:-1,mul:1,dm:1,fact:0,tk2:1,top:1,sk:1,bal:0,ne:2,kk:1}),
    goals:[["넓혔다 좁히는 모양",0],["켜지는 조건, 활성 함수",1],["숫자가 가장 많은 곳",2],["지식을 담는 서랍",3],["전문가 골라 쓰기(MoE)",4],["쏠림 막기",5],["메모리와 계산의 몫",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["토큰",TK[S.tk],0],["켜진 칸",run(X[S.tk]).h.filter(v=>v>0).length+" / 16",1]];
      if(s===1) return [["함수",FN[S.fn][0],0],["들어온 값",f1(S.x),0],["나간 값",f2(FN[S.fn][1](S.x)),1]];
      if(s===2){ const d=DM[S.dm], m=MUL[S.mul], a=4*d*d, f=2*m*d*d; return [["주의",big(a),0],["앞먹임",big(f),1],["앞먹임 몫",pct(f/(a+f)),1]]; }
      if(s===3){ const t=mem(S.fact).top; return [["열린 서랍",t+1+"번",1],["밀어 주는 낱말",FACT[S.fact][1],1]]; }
      if(s===4){ const {o}=route(S); return [["고른 전문가",o.map(i=>i+1+"번").join(", "),1],["쉬는 전문가",8-o.length+"명",0]]; }
      if(s===5){ const n=load(S.sk,S.bal); return [["가장 바쁜 전문가",Math.max(...n)+"개",1],["건너뛴 토큰",drop(n)+"개",1]]; }
      return [["전체 숫자",tot(S)+"칸",0],["한 토큰 계산",act(S)+"칸",1],["앞먹임 몫",pct(8*EX8[S.ne]/tot(S)),1]]; },
    steps:[
      {n:"넓혔다 좁히기",k:"직접 해보기",h:"4배로 넓혔다가 다시 좁혀요",legend:EX,
       b:`<p>주의가 토큰끼리 이야기를 나눴다면, <b>앞먹임 층</b>(FFN)은 토큰마다 혼자 생각해요. 숫자를 4배로 넓혔다가 다시 좁혀요.</p>`,
       c:S=>{ const h=run(X[S.tk]).h; return ctl(picks("넣을 토큰","tk",TK,S.tk))+`<p>${josa(TK[S.tk],"을","를")} 넣으니 넓은 곳 16칸 중 <b>${h.filter(v=>v>0).length}칸</b>이 켜졌어요. 토큰마다 켜지는 칸이 달라요.</p>`; },
       r:`실제 모델은 수천 개의 숫자를 네 배쯤으로 넓혀요. 모든 토큰이 같은 표를 쓰지만, 자리마다 따로 계산해요.`,
       scene:S=>{ const {h,o}=run(X[S.tk]), a=part("vecO","in",-280,0,{v:X[S.tk],h:96,w:46,num:1}), k1=part("knobsO","k1",-145,0,{w:76,h:84,k:2,v:KN}), m=part("vecO","mid",0,0,{v:h.map(v=>Math.min(1,v)),h:250,w:44}), k2=part("knobsO","k2",145,0,{w:76,h:84,k:2,v:KN.slice().reverse()}), b=part("vecO","out",280,0,{v:o,h:96,w:46,num:1});
         return {B:[a,k1,m,k2,b],W:[[a,k1],[k1,m],[m,k2],[k2,b]].map(([p,q],i)=>({...link(p,q),flow:go2(1.4,i<2?"sun":"acc",1)})),L:[above(a,TK[S.tk],{tone:"sun"}),under(a,"숫자 4개"),under(k1,"넓히는 표"),above(m,`16칸 중 ${h.filter(v=>v>0).length}칸 켜짐`,{tone:"sun"}),under(k2,"좁히는 표"),under(b,"다시 4개")]}; }},
      {n:"켜지는 조건",k:"직접 해보기",h:"활성 함수가 꺾어 줘요",legend:"함수 값은 공식으로 계산했어요.",
       b:`<p>넓은 칸은 들어온 값이 <b>활성 함수</b>를 지나야 켜져요. 함수가 꺾여 있어서, 층을 쌓아도 곱셈 하나로 줄어들지 않아요.</p>`,
       c:S=>{ const [nm,f]=FN[S.fn], y=f(S.x); return ctl(picks("함수","fn",FN.map(v=>v[0]),S.fn)+GAP+range("들어온 값","x",S.x,-3,3,.5,f1(S.x),"−3","3"))+`<p>${nm}(${f1(S.x)}) = <b>${f2(y)}</b>. ${S.x===0?"0은 0으로 나가요.":S.x<0?(S.fn?"음수는 0 가까이로 작아져서 나가요.":"0보다 작으면 꺼져서 0이 돼요."):(S.fn&&S.x<2?"0 근처에서는 조금 줄어서 나가요.":"0보다 크면 거의 그대로 지나가요.")}</p>`; },
       r:`GPT-2와 BERT는 GELU를 썼어요. PaLM과 LLaMA 논문은 SiLU에 문을 하나 더 단 SwiGLU를 썼어요.`,
       scene:S=>{ const f=FN[S.fn][1], y=f(S.x), mo=part("monitor","mon",-150,0,{w:210,h:170,d:60,data:seq(25,i=>(f(-3+i*.25)+.5)/3.5)}), bi=part("bar","bx",100,0,{w:56,d:56,h:4+Math.abs(S.x)*42,m:S.x<0?"bad":"acc",grow:1}), bo=part("bar","by",230,0,{w:56,d:56,h:4+Math.abs(y)*42,m:y<-.005?"bad":"sun",grow:1});
         return {B:[mo,bi,bo],W:[{...link(bi,bo),flow:go2(1.2)}],L:[above(mo,FN[S.fn][0]+" 모양",{tone:"sun"}),above(bi,"들어온 값 "+f1(S.x)),under(bo,"나간 값 "+f2(y),{tone:"sun"})],V:[[230,0,140]]}; }},
      {n:"대부분 여기",k:"직접 해보기",h:"숫자는 어디에 가장 많을까요?",
       b:`<p>모델의 숫자(파라미터)는 어디에 많을까요? 앞먹임 층은 <b>넓히는 표와 좁히는 표</b>가 모두 커요.</p>`,
       c:S=>{ const d=DM[S.dm], m=MUL[S.mul], a=4*d*d, f=2*m*d*d; return ctl(picks("폭","dm",DM.map(num),S.dm)+GAP+picks("넓히는 배수","mul",MUL.map(v=>v+"배"),S.mul))+`<p>층 하나에 주의는 4 × 폭² = ${big(a)}개, 앞먹임은 2 × ${m} × 폭² = ${big(f)}개예요. 앞먹임이 <b>${pct(f/(a+f))}</b>를 차지해요.</p>`; },
       r:`넓히는 배수는 4를 가장 많이 써요. SwiGLU는 표가 세 장이라 배수를 8/3쯤으로 줄여서 크기를 맞춰요.`,
       scene:S=>{ const m=MUL[S.mul], u=13, l=part("layersO","stk",-230,0,{n:6,h:180,on:3}), a=part("bar","pa",-20,0,{w:80,d:80,h:4*u,m:"acc"}), f=part("bar","pf",160,0,{w:80,d:80,h:2*m*u,m:"sun"});
         return {B:[l,a,f],L:[under(l,"층 하나 = 주의 + 앞먹임"),above(a,"주의 4칸"),above(f,`앞먹임 ${2*m}칸`,{tone:"sun"}),under(f,"칸 하나 = 폭 × 폭",{tone:"mute"})],V:[[160,0,215]]}; }},
      {n:"지식 서랍",k:"직접 해보기",h:"열쇠가 맞으면 서랍이 열려요",legend:EX,
       b:`<p>앞먹임 층을 <b>열쇠와 내용</b>이 짝지은 서랍으로 볼 수 있어요. 첫째 표가 ‘이런 글이네’ 알아보면, 둘째 표가 맞는 낱말을 밀어줘요.</p>`,
       c:S=>{ const {m,top}=mem(S.fact); return ctl(picks("넣을 글","fact",["에펠탑","김치","물이 끓는 온도"],S.fact))+`<p>${top+1}번 서랍의 열쇠가 가장 잘 맞아서(${m[top].toFixed(1)}) 열렸어요. 그 내용이 <b>‘${FACT[S.fact][1]}’ 쪽으로</b> 숫자를 밀어요.</p>`; },
       r:`이렇게 보는 연구도, 사실 하나를 직접 고쳐 본 실험도 있어요. 하지만 지식이 여러 칸과 층에 흩어져 있어 깔끔히 고치기는 어려워요.`,
       scene:S=>{ const {top}=mem(S.fact), t=part("tokO","q",-190,150,{w:tokW(FACT[S.fact][0])-30,text:FACT[S.fact][0],fs:16}), d=part("drawers","dr",0,40,{w:150,d:70,h:140,r:4,c:4,open:top}), o=part("tokO","ans",230,40,{w:tokW(FACT[S.fact][1]),text:FACT[S.fact][1],m:"sun",h:50});
         return {B:[t,d,o],W:[{...link(t,d,{turn:"x"}),flow:go2(1.3,"acc",1)},{...link(d,o),flow:go2(1.3)}],L:[under(d,`${top+1}번 서랍`,{tone:"sun"}),above(o,"밀어 주는 낱말",{tone:"mute"})]}; }},
      {n:"전문가",k:"직접 해보기",h:"여러 전문가 중 몇만 골라 써요",legend:EX,
       b:`<p>앞먹임 층을 여러 개(<b>전문가</b>) 두고 토큰마다 몇 개만 골라 쓰는 방식이 <b>MoE</b>예요. 고르는 곳(라우터)이 점수를 매겨 위에서부터 골라요.</p>`,
       c:S=>{ const {o,w}=route(S); return ctl(picks("토큰","tk2",TK2,S.tk2)+GAP+picks("몇 명을 고를까요?","top",["1명","2명"],S.top))+`<p>‘${TK2[S.tk2]}’${TJ[S.tk2]} ${o.map(i=>i+1+"번").join(", ")} 전문가로 가요. ${o.length>1?`두 답을 <b>${pct(w[0])} : ${pct(w[1])}</b>로 섞어요.`:"그 전문가의 답만 써요."} 나머지 ${8-o.length}명은 쉬어요.</p>`; },
       r:`Switch Transformer는 하나만, Mixtral 논문은 8개 중 2개를 골랐어요. 전문가가 과목처럼 깔끔하게 나뉘지는 않았다고 해요.`,
       scene:S=>{ const {o,w}=route(S), t=part("tokO","tk",-310,0,{w:tokW(TK2[S.tk2]),text:TK2[S.tk2],m:"sun"}), h=part("hub","rt",-175,0,{w:86,d:80,h:30}), E=seq(8,e=>{ const k=o.indexOf(e); return part("chip","e"+e,-10+(e%4)*105,e<4?-85:85,{w:68,d:68,h:22,text:String(e+1),fs:20,...(k<0?{st:"off"}:{})}); });
         return {B:[t,h,...E],W:[link(t,h),...E.map((b,e)=>{ const k=o.indexOf(e); return {...link(h,b,{at:-95}),tone:k<0?"road":"sun",flow:k<0?null:go2(1.3,"sun",1+Math.round(w[k]*3))}; })],L:[above(h,"고르는 곳",{tone:"mute"}),...o.map((e,k)=>(e<4?above:under)(E[e],pct(w[k]),{tone:"sun"}))],V:[[300,-120,0],[300,120,0]]}; }},
      {n:"쏠림",k:"직접 해보기",h:"한 전문가에게 몰리면요?",legend:"균형 손실을 켜면 쏠림이 10분의 1로 준다고 보고 모의실험했어요.",
       b:`<p>토큰 800개를 전문가 8명에게 하나씩 보내요. 한 명이 받을 자리는 평균의 1.25배인 <b>125개</b>예요.</p>`,
       c:S=>{ const n=load(S.sk,S.bal), d=drop(n); return ctl(range("1번 쪽으로 쏠린 정도","sk",S.sk,0,2,.25,S.sk.toFixed(2),"고름","많이")+picks("균형 손실","bal",["끄기","켜기"],S.bal))+`<p>${d?`가장 바쁜 전문가에 <b>${Math.max(...n)}개</b>가 몰렸어요. 자리를 넘친 <b>${d}개</b>는 이 층의 전문가를 건너뛰어요.`:`넘친 토큰이 없어요. 가장 바쁜 전문가도 ${Math.max(...n)}개예요.`}</p>`; },
       r:`그래서 학습할 때 고르게 나눌수록 벌점이 줄어드는 ‘균형 손실’을 더해요. 넘친 토큰은 더하기 길로만 지나가요.`,
       scene:S=>{ const n=load(S.sk,S.bal), u=.36, B=chart(n,{sp:72,w:52,d:60,unit:u,id:"ld",lag:30,tone:i=>n[i]>CAP?"bad":"acc"}), z=CAP*u, x0=B[0].x-14, x1=B[7].x+B[7].w+14, mx=argmax(n);
         return {B,W:[{p:[[x0,-38,z],[x1,-38,z]],tone:"bad"}],L:[above(B[mx],`${n[mx]}개`,{tone:n[mx]>CAP?"bad":"sun"}),{id:"capl",x:x1+40,y:-38,z,dy:0,text:"자리 125개",tone:"bad"},under(B[0],"1번"),under(B[7],"8번")]}; }},
      {n:"전체 몫",k:"직접 해보기",h:"메모리에는 다, 계산은 조금",
       b:`<p>앞에서 본 크기로 셈해요. 층마다 주의는 <b>4칸</b>, 전문가 하나는 <b>8칸</b>이에요. 칸 하나는 폭 × 폭 개의 숫자예요.</p>`,
       c:S=>{ const E=EX8[S.ne], t=tot(S), a=act(S); return ctl(picks("전문가 수","ne",EX8.map(v=>v+"명"),S.ne)+GAP+picks("토큰마다 고르는 수","kk",["1명","2명"],S.kk))+`<p>${E===1?`전문가가 하나면 보통 모델이에요. 앞먹임이 <b>${pct(8/12)}</b>예요.`:`앞먹임이 전체 숫자의 <b>${pct(8*E/t)}</b>예요. 그런데 토큰 하나는 그중 <b>${pct(a/t)}</b>만 계산해요.`}</p>`; },
       r:`그래서 MoE는 계산은 적게 들지만 모든 전문가를 메모리에 올려 둬야 해요. 전문가를 여러 GPU에 나눠 두기도 해요.`,
       scene:S=>{ const E=EX8[S.ne], t=tot(S), a=act(S), H=240, u=H/t, k=Math.min(E,S.kk+1);
         const m1=part("bar","ma",-120,0,{w:90,d:90,h:4*u,m:"acc"}), m2=part("bar","mf",-120,0,{w:90,d:90,h:8*E*u,z:4*u,m:"violet"}), c1=part("bar","ca",110,0,{w:90,d:90,h:Math.max(2,4*u),m:"acc"}), c2=part("bar","cf",110,0,{w:90,d:90,h:Math.max(2,8*k*u),z:Math.max(2,4*u),m:"sun"});
         return {B:[m1,m2,c1,c2],L:[above(m2,`${t}칸 모두`,{tone:"mute"}),under(m1,"메모리에 둘 것"),above(c2,`${a}칸 (${pct(a/t)})`,{tone:"sun"}),under(c1,"한 토큰 계산")],V:[[0,0,250]]}; }}
    ]};
})();

const BLOCK=(()=>{
  const fmt=v=>v>=.01?v.toFixed(2):v>=1e-4?v.toFixed(4):"0.0001 미만", f=v=>Math.abs(v)>=100?num(v):v.toFixed(2);
  // 2단계: 숫자 넷에 배수를 곱해요
  const BASE=[2,-1,.5,3.5], SC=[.1,1,10,100], NM=["그대로","LayerNorm","RMSNorm"], rmsOf=x=>Math.sqrt(mean(x.map(v=>v*v)));
  const norm=(x,k)=>{ const m=mean(x), sd=Math.sqrt(mean(x.map(v=>(v-m)**2))); return k===1?x.map(v=>(v-m)/sd):k===2?x.map(v=>v/rmsOf(x)):x; };
  // 3단계: 층마다 곧은길에 더하는 조각을 낱말 점수로 적었어요
  const C4=["서울","부산","한국","어디"], ADD=seq(13,t=>t===0?[0,0,.8,.6]:t<=3?[.1,.05,.35,.25]:t<=7?[.45,.35,-.1,-.15]:[.7,-.2,-.15,-.15]);
  const upto=l=>softmax(ADD.slice(0,l+1).reduce((a,c)=>a.map((v,i)=>v+c[i]),[0,0,0,0]));
  // 4단계: 공개 논문의 숫자 (층, 폭)
  const MD=[["GPT-2 작은 것",12,768],["GPT-2 중간",24,1024],["GPT-2 가장 큰 것",48,1600],["GPT-3",96,12288]];
  const DW=[768,1600,4096,12288], V=50257;
  // 6단계: 한 토큰이 지나는 길
  const STG=[["토큰","‘하늘’의 번호 하나가 들어와요."],["임베딩","표에서 그 번호의 숫자 묶음을 꺼내요. 이 숫자가 가운데 곧은길을 따라 흘러요."],["주의","옆길로 나가 크기를 맞추고(정규화), 앞의 토큰들을 봐요."],["더하기","주의가 찾은 것을 곧은길의 숫자에 더해요."],["앞먹임","다시 옆길로 나가 크기를 맞추고, 앞먹임 층에서 혼자 생각해요."],["더하기","생각한 것을 또 더해요. 여기까지가 층 하나예요."],["남은 층","같은 모양의 층을 몇십 번 더 지나요."],["확률","마지막으로 크기를 맞추고 낱말마다 점수를 내서, 소프트맥스로 확률을 만들어요."]];
  const OUT=softmax([2,1.5,1.1]), OW=["파래요","맑아요","높아요"];
  // 7단계: 층들의 숫자(12×12×768², 약 8,500만 개)는 그대로, 모양만 바꿔요
  const PL=12*12*768*768, LS=[3,6,12,24,48,96], wid=L=>Math.sqrt(PL/(12*L));
  return {id:"block",title:"층을 쌓는 비결",sub:"더하기 길과 정규화 덕분에 층을 수십 개 쌓아도 배울 수 있어요.",legend:SIM,key:"잔차 연결 residual LayerNorm RMSNorm Pre-LN 깊이 폭 파라미터 수",
    init:()=>({step:0,L:24,a:.8,res:0,sc:1,nm:0,ly:6,md:0,dw:0,LL:12,at:0,dl:2}),
    enter:S=>{ S.at=0; },
    acts:{go:S=>{ S.at=(S.at+1)%8; }, walk:S=>{ S.at=S.at>=7?0:S.at+1; if(S.at>=7) return false; }},
    goals:[["더하기 길이 신호를 지켜요",0],["숫자 크기 맞추기",1],["층마다 다듬어지는 답",2],["층 수와 차례",3],["모델 크기 셈하기",4],["한 토큰이 지나는 길",5],["깊게와 넓게",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["층",S.L+"개",0],["맨 아래까지 오는 신호",S.res?"1 (곧은길)":fmt(Math.pow(S.a,S.L)),1]];
      if(s===1){ const x=BASE.map(v=>v*SC[S.sc]); return [["들어온 크기",f(rmsOf(x)),0],["나간 크기",f(rmsOf(norm(x,S.nm))),1]]; }
      if(s===2){ const p=upto(S.ly), b=argmax(p); return [["읽은 곳",S.ly?S.ly+"층까지":"임베딩",0],["1등",`${C4[b]} ${pct(p[b])}`,1]]; }
      if(s===3){ const [,L,d]=MD[S.md]; return [["층",L+"개",1],["폭",num(d),0],["차례로 지나는 곳",2*L+"번",1]]; }
      if(s===4){ const d=DW[S.dw], lay=12*S.LL*d*d, emb=V*d; return [["층들",big(lay),0],["낱말 표",big(emb),0],["모두",big(lay+emb),1]]; }
      if(s===5) return [["지금",STG[S.at][0],1],["단계",`${S.at+1} / 8`,0]];
      const L=LS[S.dl]; return [["층",L+"개",1],["폭",num(wid(L)),1],["층들의 숫자","약 8,500만 개",0]]; },
    steps:[
      {n:"더하기 길",k:"직접 해보기",h:"층을 건너뛰는 지름길",legend:"층마다 남는 비율이 똑같다고 본 단순한 계산이에요.",
       b:`<p>층을 지날 때마다 신호가 0.8배로 준다고 해 봐요. 배울 때 거꾸로 전하는 신호도 같아요. 그래서 층을 건너뛰는 <b>더하기 길</b>을 둬요.</p>`,
       c:S=>{ const v=Math.pow(S.a,S.L); return ctl(range("층 수","L",S.L,4,48,4,S.L+"층","4층","48층")+picks("더하기 길","res",["없음","있음"],S.res))+`<p>${S.res?`더하기 길은 곱하지 않고 지나가서 신호가 <b>1 그대로</b> 와요. 옆길로 가는 신호가 ${fmt(v)}로 줄어도 괜찮아요.`:`${S.L}층을 지나 남는 신호는 ${S.a.toFixed(2)}<sup>${S.L}</sup> = <b>${fmt(v)}</b>. ${v<.05?"맨 아래층은 무엇을 고칠지 거의 못 들어요.":v<.3?"맨 아래층에는 희미하게 들려요.":"아직은 잘 들려요. 층을 늘려 보세요."}`}</p>`; },
       r:`이 길을 잔차 연결이라고 해요. 층은 원래 값에 고칠 만큼만 더해요.`,
       scene:S=>{ const v=seq(12,i=>S.res?1:Math.pow(S.a,Math.round(S.L*(i+1)/12))), st=part("layersO","stk",-250,0,{n:6,h:200,w:96,d:76}), B=chart(v,{x:-110,sp:36,w:26,d:50,unit:190,id:"sg",lag:20,min:2,tone:()=>S.res?"sun":"acc"});
         return {B:[st,...B],W:S.res?[{p:[[-318,0,0],[-318,0,215]],tone:"sun",flow:go2(1.4,"sun",2)}]:[],L:[under(st,`${S.L}층`),above(B[11],S.res?"곧은길 1":fmt(v[11]),{tone:"sun"}),under(B[0],"층을 지날수록 →",{tone:"mute"})],V:[[-110,0,200]]}; }},
      {n:"크기 맞추기",k:"직접 해보기",h:"숫자들의 크기를 맞춰요",
       b:`<p>더하기를 거듭하면 숫자가 점점 커질 수 있어요. 그래서 층에 넣기 전에 숫자들의 크기를 맞춰요. 이걸 <b>정규화</b>라고 해요.</p>`,
       c:S=>{ const x=BASE.map(v=>v*SC[S.sc]), m=mean(x), sd=Math.sqrt(mean(x.map(v=>(v-m)**2))); return ctl(picks("곱한 배수","sc",SC.map(v=>"× "+v),S.sc)+picks("정규화","nm",NM,S.nm))+`<p>${[`정규화가 없으면 층마다 숫자가 커지거나 작아져서 다음 층이 헷갈려요.`,`평균 ${f(m)}을 빼고 퍼진 정도 ${f(sd)}로 나눠요. 배수를 바꿔도 나간 숫자는 <b>그대로</b>예요.`,`평균은 두고 크기 ${f(rmsOf(x))}로만 나눠서 조금 가벼워요. 나간 숫자는 <b>그대로</b>예요.`][S.nm]}</p>`; },
       r:`원래 Transformer는 더한 뒤에, 요즘 공개 모델은 대개 넣기 전에 맞춰요.`,
       scene:S=>{ const x=BASE.map(v=>v*SC[S.sc]), y=norm(x,S.nm), a=part("vecO","nin",-210,0,{v:x,h:170,w:72,num:1,dp:[2,1,0,0][S.sc]}), c=part("chip","nrm",0,0,{w:90,d:90,h:26,text:["–","LN","RMS"][S.nm],fs:20,...(S.nm?{}:{st:"off"})}), b=part("vecO","nout",210,0,{v:y,h:170,w:72,num:1,dp:2});
         return {B:[a,c,b],W:[{...link(a,c),flow:go2(1.3)},{...link(c,b),flow:go2(1.3,"acc")}],L:[under(a,"들어온 숫자"),above(c,NM[S.nm],{tone:S.nm?"sun":"mute"}),under(b,"나간 숫자")]}; }},
      {n:"다듬기",k:"직접 해보기",h:"층마다 조금씩 고쳐 더해요",legend:EX,
       b:`<p>층은 숫자를 처음부터 새로 만들지 않고, 곧은길의 숫자에 <b>조금씩 고쳐 더해요</b>. 그래서 중간에 멈추고 낱말로 읽어 봐도 뜻이 통해요. ‘대한민국의 수도는’ 다음 말을 읽어 봐요.</p>`,
       c:S=>{ const p=upto(S.ly), b=argmax(p); return ctl(range("몇 층까지 더해서 읽을까요?","ly",S.ly,0,12,1,S.ly?S.ly+"층":"임베딩만","0","12층"))+`<p>${S.ly?`${S.ly}층까지 더한 값을 읽으면`:"임베딩만 읽으면"} ${josa(C4[b],"이","가")} <b>${pct(p[b])}</b>로 1등이에요. ${S.ly<4?"처음에는 겉으로 이어지기 쉬운 말이 앞서요.":S.ly<8?"중간 층에서 도시 이름들이 올라와요.":"뒤쪽 층이 ‘서울’로 다듬어요."}</p>`; },
       r:`이렇게 중간 층을 바로 낱말로 읽어 보는 방법은 ‘속을 들여다보기’ 레슨에서 더 자세히 다뤄요.`,
       scene:S=>{ const p=upto(S.ly), b=argmax(p), st=part("layersO","stk",-290,0,{n:12,h:220,w:100,d:80,upto:S.ly}), B=chart(p,{x:-60,sp:150,w:72,d:72,unit:200,id:"pr",lag:40,tone:i=>i===b?"sun":"acc"});
         return {B:[st,...B],W:[{...link(st,B[0]),flow:go2(1.4)}],L:[under(st,S.ly?`${S.ly}층까지 더함`:"임베딩만"),...B.map((x,i)=>(i%2?under:above)(x,i===b?`${C4[i]} ${pct(p[i])}`:C4[i],{tone:i===b?"sun":"mute"}))],V:[[0,0,210]]}; }},
      {n:"몇 층",k:"직접 해보기",h:"층은 차례로 지나요",
       b:`<p>블록 하나(주의 + 앞먹임)를 여러 번 쌓아요. 앞 층이 끝나야 다음 층을 할 수 있어서, 층 수만큼 <b>차례로</b> 계산해요.</p>`,
       c:S=>{ const [nm,L,d]=MD[S.md]; return ctl(picks("모델","md",MD.map(m=>m[0]),S.md))+`<p>${josa(nm,"은","는")} ${L}층, 폭 ${num(d)}이에요. 한 토큰이 주의와 앞먹임을 번갈아 <b>${2*L}번</b> 차례로 지나요.</p>`; },
       r:`모두 공개 논문에 적힌 숫자예요. 층이 많을수록 토큰 하나를 만드는 시간도 길어져요.`,
       scene:S=>{ const [nm,L,d]=MD[S.md], k=Math.log2(d/768), st=part("layersO","stk",-180,0,{n:Math.min(L,24),h:50+L*2.1,w:54+k*17,d:44+k*13}), B=chart(MD.map(m=>m[1]),{x:40,sp:85,w:56,d:60,unit:2.1,id:"ml",lag:40,tone:i=>i===S.md?"sun":"acc"});
         return {B:[st,...B],L:[under(st,nm,{tone:"sun"}),above(B[S.md],`${MD[S.md][1]}층`,{tone:"sun"})],V:[[0,0,260]]}; }},
      {n:"크기 셈",k:"직접 해보기",h:"모델 크기를 직접 셈해요",
       b:`<p>층 하나는 주의 4 × 폭², 앞먹임 8 × 폭²로 <b>12 × 폭²</b>개예요. 낱말 표(낱말 수 × 폭)를 더하면 모델 크기예요.</p>`,
       c:S=>{ const d=DW[S.dw], lay=12*S.LL*d*d, emb=V*d; return ctl(picks("폭","dw",DW.map(num),S.dw)+range("층 수","LL",S.LL,6,96,6,S.LL+"층","6층","96층"))+`<p>층들 12 × ${num(d)}² × ${S.LL} = ${big(lay)}, 낱말 표 ${num(V)} × ${num(d)} = ${big(emb)}. 모두 <b>${big(lay+emb)}개</b>예요.</p>`; },
       r:`폭 768·12층이면 약 1.2억 개(GPT-2 작은 것), 폭 12,288·96층이면 약 1,750억 개(GPT-3)예요.`,
       scene:S=>{ const d=DW[S.dw], lay=12*S.LL*d*d, emb=V*d, t=lay+emb, st=part("layersO","stk",-230,0,{n:Math.min(S.LL,24),h:40+S.LL*2,w:100,d:80}), bk=part("bookO","emb",-30,0,{w:110,d:80,h:40}), b1=part("bar","be",120,0,{w:70,d:70,h:4+emb/t*220,m:"sun"}), b2=part("bar","bl",240,0,{w:70,d:70,h:4+lay/t*220,m:"acc"});
         return {B:[st,bk,b1,b2],L:[under(st,`층 ${S.LL}개`),under(b1,`낱말 표 ${pct(emb/t)}`,{tone:"sun"}),above(b2,`층들 ${pct(lay/t)}`)],V:[[230,0,230]]}; }},
      {n:"지나는 길",k:"직접 해보기",h:"토큰 하나를 따라가요",
       b:`<p>토큰 하나가 모델을 지나는 길이에요. 가운데 곧은길이 <b>더하기 길</b>이고, 주의와 앞먹임은 옆길로 나갔다가 돌아와서 더해요.</p>`,
       c:S=>ctl(act("go","다음 칸으로")+playBtn("walk","처음부터 따라가기",1100,1))+`<p><b>${S.at+1}. ${STG[S.at][0]}</b> ${STG[S.at][1]}</p>`,
       r:`요즘 공개 모델은 대개 이렇게 옆길에 들어가기 전에 정규화하고, 마지막에 한 번 더 정규화한 뒤 낱말 점수를 내요.`,
       scene:S=>{ const tk=part("tokO","tk",-310,0,{w:tokW("하늘"),text:"하늘"}), em=part("vecO","em",-205,0,{h:110,w:34,v:[.6,-.3,.8,.1,-.5]}), at=part("lensO","at",-95,-135,{w:50,d:30,h:100}), p1=part("chip","p1",-20,0,{w:56,d:56,h:22,text:"+",fs:26}), ff=part("knobsO","ff",95,-135,{w:80,h:80,k:2,v:[.3,.8,.5,.2]}), p2=part("chip","p2",165,0,{w:56,d:56,h:22,text:"+",fs:26}), ly=part("layersO","ly",265,0,{w:80,d:64,h:120,n:5}), O=chart(OUT,{x:70,y:165,sp:85,w:44,d:50,unit:120,id:"o",lag:30,tone:i=>i?"acc":"sun"});
         const P=[tk,em,at,p1,ff,p2,ly,O[0]], cur=P[S.at], top=cur.z+cur.h, mk=part("pack","mk",cur.x+cur.w/2,cur.y+cur.d/2,{w:24,d:22,h:18,m:"sun",z:top+10}), on=i=>S.at>=i?"sun":"road";
         const W=[[[-310+tk.w/2+9,0,2],[-205-17-9,0,2]],[[-205+17+9,0,2],[-20-28-9,0,2]],[[-150,0,2],[-150,-135,2],[-95-25-9,-135,2]],[[-95+25+9,-135,2],[-20,-135,2],[-20,-37,2]],[[-20+28+9,0,2],[165-28-9,0,2]],[[40,0,2],[40,-135,2],[95-40-9,-135,2]],[[95+40+9,-135,2],[165,-135,2],[165,-37,2]],[[165+28+9,0,2],[265-40-9,0,2]],[[265,32+9,2],[265,165,2],[70+2*85+22+9,165,2]]].map((p,i)=>({p,tone:S.at>=[1,3,2,3,5,4,5,6,7][i]?"sun":"road",arrow:1}));
         return {B:[tk,em,at,p1,ff,p2,ly,...O,mk],W,L:[under(tk,"토큰",{tone:S.at===0?"sun":"mute"}),under(em,"임베딩",{tone:S.at===1?"sun":"mute"}),above(at,"주의",{tone:S.at===2?"sun":"mute"}),above(p1,"더하기",{tone:S.at===3?"sun":"mute"}),above(ff,"앞먹임",{tone:S.at===4?"sun":"mute"}),above(p2,"더하기",{tone:S.at===5?"sun":"mute"}),under(ly,"남은 층",{tone:S.at===6?"sun":"mute"}),...O.map((b,i)=>(i===1?under:above)(b,`${OW[i]} ${pct(OUT[i])}`,{tone:S.at===7?"sun":"mute"}))],V:[[-310,0,0],[265,0,150]]}; }},
      {n:"깊게 넓게",k:"직접 해보기",h:"깊게 쌓을까, 넓게 펼칠까",
       b:`<p>층들의 숫자 개수(약 8,500만 개)는 그대로 두고 모양만 바꿔 봐요. 층을 늘리면 그만큼 폭이 줄어요.</p>`,
       c:S=>{ const L=LS[S.dl], d=wid(L); return ctl(range("층 수","dl",S.dl,0,5,1,L+"층","3층","96층"))+`<p>${L}층이면 폭은 약 <b>${num(d)}</b>이에요. ${L<=6?"얕고 넓으면 한 층에서 많이 하지만, 차례로 거치는 단계가 적어요.":L===12?"GPT-2 작은 것과 같은 모양이에요.":L===24?"깊이와 폭이 고루 섞인 모양이에요.":"깊고 좁으면 단계는 많지만 한 층에 담는 숫자가 적고, 차례로 하느라 느려져요."}</p>`; },
       r:`같은 크기라면 모양은 성능에 생각보다 덜 중요하다는 연구(2020)가 있어요. 다만 너무 얕거나 너무 좁으면 나빠졌어요.`,
       scene:S=>{ const L=LS[S.dl], d=wid(L), st=part("layersO","stk",-150,0,{n:Math.min(L,24),h:30+L*2.2,w:40+d/1536*130,d:30+d/1536*100}), b1=part("bar","sq",110,0,{w:70,d:70,h:4+L*2,m:"sun"}), b2=part("bar","wd",230,0,{w:70,d:70,h:4+d/1536*200,m:"acc"});
         return {B:[st,b1,b2],L:[under(st,`${L}층 × 폭 ${num(d)}`),above(b1,`차례로 ${2*L}번`,{tone:"sun"}),under(b2,`폭 ${num(d)}`)],V:[[0,0,260]]}; }}
    ]};
})();

const KVCACHE=(()=>{
  const TOK=["옛날","옛날","범","한","마리","살았","다"], PER=2*32*8*128*2, WB=14e9, GPU=80e9, ROOM=GPU-WB, BWD=2e12, FL=3e14, NP=7e9;
  // 단계 k(0부터)는 토큰 0~k+1을 읽어요. 적어 두면 새 토큰 것만 계산해요.
  const grid=(n,cache)=>seq(5,k=>seq(7,c=>k>=n||c>k+1?0:cache&&k>0&&c<=k?.25:.85)), tot=n=>n*(n+3)/2;
  const NS=[10,100,1000,10000], CTX=[1024,4096,16384,32768,131072], US=[1,4,16,64], PL=[100,1000,10000], BS=[1,2,4,8,16,32,64];
  const pf=n=>Math.max(2*NP*n/FL,WB/BWD)*1000, DEC=WB/BWD*1000, stepT=B=>Math.max((WB+B*PER*1000)/BWD,2*NP*B/FL), tps=B=>B/stepT(B);
  const AL=[.6,.7,.8,.9], KK=[2,4,6,8], SPEC=["오늘","날씨","가","정말","맑고","바람","도","좋다"], CD=.05, expT=(a,k)=>(1-a**(k+1))/(1-a), spd=(a,k)=>expT(a,k)/(1+k*CD);
  const tokens=(n,dx=0,y=-215)=>seq(Math.min(7,n+2),c=>part("tokO","t"+c,dx-180+c*60,y,{w:tokW(TOK[c]),text:TOK[c],h:40,m:n>0&&c===n+1?"sun":undefined}));
  return {id:"kvcache",title:"한 글자씩 빨리",sub:"글을 만들 때 되풀이되는 계산을 적어 두고, 함께 태우고, 미리 짐작해요.",legend:SIM,key:"KV 캐시 프리필 디코드 배치 투기적 디코딩 speculative decoding 프리픽스 캐시",
    init:()=>({step:0,n:0,kc:1,gn:1,ctx:1,us:1,pl:1,bs:3,al:2,kk:1,tr:null,sr:rng(77),pre:2000,pc:1}),
    enter:S=>{ S.tr=null; }, changed:(S,k)=>{ if(k==="al"||k==="kk") S.tr=null; },
    acts:{more:S=>{ S.n=Math.min(5,S.n+1); }, again:S=>{ S.n=0; }, try:S=>{ const k=KK[S.kk]; let a=0; while(a<k&&S.sr()<AL[S.al]) a++; S.tr={acc:a,k}; }},
    goals:[["되풀이되는 계산",0],["K·V 적어 두기",1],["캐시가 먹는 메모리",2],["첫 토큰과 다음 토큰",3],["여럿을 함께 태우기",4],["작은 모델의 짐작",5],["앞부분 다시 쓰기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["만든 토큰",S.n+"개",0],["K·V 계산",tot(S.n)+"번",1]];
      if(s===1){ const N=NS[S.gn]; return [["적지 않으면",big(tot(N))+"번",S.kc?0:1],["적어 두면",big(N+1)+"번",S.kc]]; }
      if(s===2){ const c=PER*CTX[S.ctx]*US[S.us]; return [["캐시",bytes(c),1],["모델","14GB",0],["남은 자리",c<=ROOM?bytes(ROOM-c):"없어요",1]]; }
      if(s===3) return [["첫 토큰까지",ms(pf(PL[S.pl])),1],["다음 토큰마다",ms(DEC),0]];
      if(s===4){ const B=BS[S.bs]; return [["함께 탄 사람",B+"명",0],["모두 합쳐",num(tps(B))+"토큰/초",1],["한 사람",num(1/stepT(B))+"토큰/초",0]]; }
      if(s===5){ const a=AL[S.al], k=KK[S.kk]; return [["한 번에 얻는 토큰",expT(a,k).toFixed(1)+"개",1],["빨라짐",spd(a,k).toFixed(1)+"배",1],["방금 받은 토큰",S.tr?S.tr.acc+" / "+S.tr.k:"–",0]]; }
      const N=100, cnt=S.pc?S.pre+N*100:N*(S.pre+100); return [["계산할 토큰",big(cnt),1],["아낀 몫",pct(1-cnt/(N*(S.pre+100))),1]]; },
    steps:[
      {n:"되풀이",k:"직접 해보기",h:"앞 글을 또 계산해요",
       b:`<p>모델은 토큰을 하나 만들 때마다 앞의 글 전체를 다시 읽어요. 그런데 앞 토큰들의 <b>K와 V</b>는 지난번과 똑같아요. 줄 하나가 토큰 하나를 만드는 단계예요.</p>`,
       c:S=>ctl(act("more",S.n<5?"다음 토큰 만들기":"다 만들었어요")+act("again","처음부터",1))+`<p>${!S.n?"앞의 두 토큰에서 시작해요. 눌러서 한 토큰씩 만들어 보세요.":S.n===1?"처음이라 두 토큰의 K와 V를 계산했어요.":`토큰 ${S.n}개를 만드는 동안 K와 V를 모두 <b>${tot(S.n)}번</b> 계산했어요. 방금은 앞에서 이미 계산한 ${S.n}개를 또 계산했어요.`}</p>`,
       r:`앞 토큰의 K와 V가 바뀌지 않는 건 가리개 덕분이에요. 뒤에 새 토큰이 와도 앞 토큰은 그걸 보지 않거든요.`,
       scene:S=>{ const g=part("gridO","g",0,0,{w:420,d:300,h:50,up:1,v:grid(S.n,0)}); return {B:[g,...tokens(S.n)],L:[...(S.n?[{id:"rl",x:262,y:-150+(S.n-.5)*60,z:0,dy:0,text:`${S.n+1}개 계산`,tone:"sun"}]:[])],V:[[230,-150,0],[230,150,0]]}; }},
      {n:"적어 두기",k:"직접 해보기",h:"K와 V를 적어 두면요?",
       b:`<p>한 번 계산한 K와 V를 <b>적어 두면</b>(KV 캐시) 새 토큰 것만 계산해요. 주황 칸은 새로 계산, 옅은 칸은 꺼내 쓴 곳이에요.</p>`,
       c:S=>{ const N=NS[S.gn], a=tot(N), b=N+1; return ctl(picks("K·V 적어 두기","kc",["안 함","함"],S.kc)+range("만들 토큰 수","gn",S.gn,0,3,1,num(N)+"개","10개","1만 개"))+`<p>토큰 ${num(N)}개를 만들면 적지 않을 때 <b>${big(a)}번</b>, 적어 두면 <b>${big(b)}번</b>이에요. 약 ${big(a/b)}배 차이예요.</p>`; },
       r:`적어 둬도 새 Q는 적어 둔 K 전부와 점수를 내야 해서, 글이 길면 조금씩 느려져요.`,
       scene:S=>{ const g=part("gridO","g",-60,0,{w:420,d:300,h:50,up:1,v:grid(5,S.kc)}), d=part("drawers","kv",270,0,{w:110,d:60,h:120,r:3,c:3,m:S.kc?"sun":"off",open:S.kc?4:-1}); return {B:[g,d,...tokens(5,-60)],W:[{...link(g,d),tone:S.kc?"sun":"road",flow:S.kc?go2(1.3,"sun",2):null}],L:[under(g,S.kc?"새로 1개씩만":"매번 처음부터",{tone:S.kc?"sun":"mute"}),above(d,S.kc?"K·V 캐시":"적어 두지 않음",{tone:S.kc?"sun":"mute"})]}; }},
      {n:"메모리 몫",k:"직접 해보기",h:"캐시가 메모리를 얼마나 먹을까요?",legend:"층 32개, K·V 머리 8개, 머리 크기 128인 예시 모델과 80GB GPU로 계산했어요.",
       b:`<p>예시 모델(숫자 70억 개, 16비트)은 숫자만 <b>14GB</b>예요. KV 캐시는 토큰 하나에 약 131KB인데, 글 길이와 사람 수에 비례해 늘어요.</p>`,
       c:S=>{ const L=CTX[S.ctx], u=US[S.us], c=PER*L*u, mx=Math.floor(ROOM/(PER*L)); return ctl(range("글 길이","ctx",S.ctx,0,4,1,big(L)+"토큰","1,024","13.1만")+picks("함께 쓰는 사람","us",US.map(v=>v+"명"),S.us))+`<p>${u}명이 ${big(L)}토큰씩이면 캐시가 <b>${bytes(c)}</b>예요. ${c<=ROOM?`이 길이라면 <b>${num(mx)}명</b>까지 들어가요.`:`<b>${bytes(c-ROOM)}</b> 넘쳐요. 이 길이면 ${mx?num(mx)+"명까지만":"한 명도 못"} 받아요.`}</p>`; },
       r:`긴 글을 여럿이 쓰면 캐시가 모델보다 메모리를 더 먹기도 해요. 캐시를 8비트로 줄여 담기도 해요.`,
       scene:S=>{ const c=PER*CTX[S.ctx]*US[S.us], H=240, wh=WB/GPU*H, ch=Math.max(3,Math.min(c,ROOM*1.25)/GPU*H), ok=c<=ROOM, cr=part("crowd","cr",-230,0,{n:Math.min(16,US[S.us]),w:150,d:120}), cap={id:"cap",x:60,y:-40,z:0,w:80,d:80,h:H,tone:"ghost"}, w=part("bar","wt",100,0,{w:80,d:80,h:wh,m:"violet"}), k=part("bar","kc",100,0,{w:80,d:80,h:ch,z:wh,m:ok?"sun":"bad"});
         return {B:[cr,cap,w,k],W:[{...link(cr,w),flow:go2(1.4,ok?"sun":"bad",2)}],L:[under(cr,US[S.us]+"명"),above(k,"캐시 "+bytes(c),{tone:ok?"sun":"bad"}),under(w,"모델 14GB, 전체 80GB",{tone:"mute"})],V:[[100,0,H*1.3]]}; }},
      {n:"첫 토큰",k:"직접 해보기",h:"첫 토큰은 한꺼번에, 다음은 하나씩",legend:"1초에 2TB를 읽고 300조 번 계산하는 GPU에 70억 개짜리 모델이라고 보고 어림했어요.",
       b:`<p>질문은 토큰 여러 개를 <b>한꺼번에</b> 계산해요(프리필). 답은 한 토큰씩 만드는데, 그때마다 숫자 14GB를 메모리에서 다 읽어야 해요(디코드).</p>`,
       c:S=>{ const n=PL[S.pl]; return ctl(picks("질문 길이","pl",PL.map(v=>num(v)+"토큰"),S.pl))+`<p>질문 ${num(n)}토큰을 읽는 데 <b>${ms(pf(n))}</b>, 그 뒤로는 한 토큰에 <b>${ms(DEC)}</b>씩이에요. 1초에 약 ${Math.round(1000/DEC)}토큰이에요.</p>`; },
       r:`프리필은 계산이, 디코드는 메모리에서 읽는 속도가 발목을 잡아요. 그래서 둘을 따로 재요. 비용 이야기는 ‘LLM 서비스 만들기’ 앱에서 이어져요.`,
       scene:S=>{ const n=PL[S.pl], a=pf(n), d=DEC*100, u=.3, bo=part("botO","bot",-240,0,{mood:"think"}), b1=part("bar","pf",-10,0,{w:80,d:80,h:Math.max(4,a*u),m:"sun"}), b2=part("bar","dc",190,0,{w:80,d:80,h:d*u,m:"acc"});
         return {B:[bo,b1,b2],L:[under(bo,"모델"),above(b1,`첫 토큰까지 ${ms(a)}`,{tone:"sun"}),under(b1,"프리필",{tone:"mute"}),under(b2,`디코드: 답 100토큰 ${ms(d)}`)],V:[[190,0,220]]}; }},
      {n:"함께 태우기",k:"직접 해보기",h:"읽는 김에 여럿을 함께",legend:"앞 단계의 GPU에서 사람마다 캐시 1,000토큰을 함께 읽는다고 보고 어림했어요.",
       b:`<p>디코드는 숫자를 읽느라 바빠요. 어차피 읽는 김에 <b>여러 사람의 토큰을 함께</b> 만들면, 같은 시간에 훨씬 많이 만들어요.</p>`,
       c:S=>{ const B=BS[S.bs]; return ctl(range("함께 태우는 사람","bs",S.bs,0,6,1,B+"명","1명","64명"))+`<p>${B===1?"혼자 타면 14GB를 읽어서 토큰 하나만 만들어요.":`${B}명을 함께 태우면 한 번 읽을 때 ${B}명의 토큰을 같이 만들어요.`} 모두 합쳐 1초에 <b>${num(tps(B))}토큰</b>, 한 사람은 ${num(1/stepT(B))}토큰을 받아요.</p>`; },
       r:`끝난 사람 자리에 바로 다음 사람을 태우는 연속 배치와, 캐시를 작은 쪽으로 나눠 담는 PagedAttention이 공개 논문으로 나와 있어요.`,
       scene:S=>{ const B=BS[S.bs], v=BS.map(tps), mx=Math.max(...v), cr=part("crowd","cr",-270,0,{n:Math.min(16,B),w:140,d:120}), C=chart(v,{x:-110,sp:64,w:46,d:60,unit:220/mx,id:"tp",lag:30,tone:i=>i===S.bs?"sun":"acc"});
         return {B:[cr,...C],L:[under(cr,B+"명"),above(C[S.bs],`초당 ${num(v[S.bs])}토큰`,{tone:"sun"})],V:[[274,0,230]]}; }},
      {n:"짐작하기",k:"직접 해보기",h:"작은 모델이 먼저 짐작해요",legend:"작은 모델은 큰 모델 시간의 5%가 든다고 보고 공식으로 계산했어요.",
       b:`<p>작은 모델이 토큰 몇 개를 먼저 짐작하면 큰 모델이 <b>한 번에</b> 확인해서 맞는 데까지 받아요.</p>`,
       c:S=>{ const a=AL[S.al], k=KK[S.kk]; return ctl(picks("맞을 확률","al",AL.map(pct),S.al)+picks("짐작할 토큰","kk",KK.map(v=>v+"개"),S.kk)+act("try","한 번 해보기"))+`<p>평균 <b>${expT(a,k).toFixed(1)}토큰</b>씩 얻어 <b>${spd(a,k).toFixed(1)}배</b> 빨라요.</p>`; },
       r:`투기적 디코딩이에요. 결과는 큰 모델 혼자 만들 때와 같은 확률을 따라요.`,
       scene:S=>{ const t=S.tr, k=KK[S.kk], sm=part("botO","sm",-300,-100,{w:60,d:40,h:86,m:"violet"}), bg=part("botO","bg",-300,95,{w:86,d:56,h:124,mood:t?"ok":"think"}), T=seq(k,i=>part("tokO","s"+i,-190+i*62,0,{w:tokW(SPEC[i]),text:SPEC[i],...(!t?{}:i<t.acc?{m:"green"}:i===t.acc?{m:"bad"}:{st:"off"})})), at=t?t.acc+(t.acc<t.k?1:0):k, ex=part("tokO","ex",-190+Math.max(at,k)*62,0,{w:44,text:"+1",m:"sun",h:40});
         return {B:[sm,bg,...T,ex],W:[{...link(sm,T[0],{turn:"x"}),flow:go2(1.4,"sun",1)},{...link(bg,T[0],{turn:"x"}),flow:go2(1.8,"acc",1)}],L:[above(sm,"작은 모델",{tone:"mute"}),under(bg,"큰 모델",{tone:"mute"}),above(ex,!t?"큰 모델 몫":t.acc<t.k?"고친 토큰":"덤 토큰",{tone:"sun"}),...(t?[under(T[0],`${t.acc}개 받음`,{tone:t.acc?"ok":"bad"})]:[])],V:[[310,0,0]]}; }},
      {n:"앞부분",k:"직접 해보기",h:"같은 앞부분은 다시 쓰기",
       b:`<p>많은 질문이 같은 안내문(시스템 지시문)으로 시작해요. 앞부분이 <b>글자 하나까지 똑같으면</b> 그 K와 V를 다시 쓸 수 있어요. 질문 100개가 와요.</p>`,
       c:S=>{ const N=100, all=N*(S.pre+100), cnt=S.pc?S.pre+N*100:all; return ctl(range("같은 앞부분","pre",S.pre,0,4000,500,num(S.pre)+"토큰","0","4,000")+picks("앞부분 다시 쓰기","pc",["안 함","함"],S.pc))+`<p>질문 ${N}개에 프리필로 <b>${big(cnt)}토큰</b>을 계산해요. ${!S.pre?"같은 앞부분이 없으면 아낄 것도 없어요.":S.pc?`앞부분은 한 번만 계산하니 <b>${pct(1-cnt/all)}</b>를 아꼈어요.`:"앞부분이 같아도 질문마다 다시 계산해요."}</p>`; },
       r:`가리개 덕분에 앞부분의 K와 V는 뒤에 무엇이 오든 같아요. 그래서 늘 같은 내용은 맨 앞에 둬요.`,
       scene:S=>{ const ws=S.pre*.07, x0=-200, db=part("db","pc",-300,0,{w:80,d:80,h:72,...(S.pc?{}:{m:"off"})}), B=[db], L=[under(db,S.pc?"적어 둔 앞부분":"다시 쓰지 않음",{tone:S.pc?"sun":"mute"})], W=[];
         seq(5,r=>{ const y=(r-2)*68, o=part("pack","o"+r,x0+ws+(ws?10:0)+20,y,{w:40,d:40,h:30,m:"acc"}); if(ws){ const s=part("pack","s"+r,x0+ws/2,y,{w:ws,d:40,h:30,m:r&&S.pc?"off":"sun"}); B.push(s); if(S.pc&&r) W.push({...link(db,s,{at:-245}),flow:go2(1.6,"sun",1)}); if(!r) L.push(above(s,`같은 앞부분 ${num(S.pre)}토큰`,{tone:"sun"})); } B.push(o); });
         L.push(under(B.at(-1),"질문마다 100토큰",{tone:"mute"})); return {B,W,L,V:[[100,-170,0],[100,170,0]]}; }}
    ]};
})();
