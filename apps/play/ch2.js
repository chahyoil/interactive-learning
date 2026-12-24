"use strict";
/* ═════════ 2장 수와 퍼즐: 전용 부품 3개 ═════════ */
ART.play2Coin=(w,d,h,o)=>{
  const m=mat(o,"sun"), r=Math.min(w,d)/2-2, cx=w/2, cy=d/2;
  const dark=m===MAT.acc||m===MAT.bad||m===MAT.navy||m===MAT.violet||m===MAT.green||m===MAT.teal;
  let s=o.sel?disc(cx,cy,.5,r*1.18,"var(--sun)",NOL):"";
  s+=cyl(cx,cy,0,r,h,m)+disc(cx,cy,h,r*.78,"rgba(255,255,255,.22)");
  if(o.ring) s+=disc(cx,cy,h,r*.64,"none",'class="i" style="fill:none;stroke:rgba(35,33,29,.25);stroke-width:1.4"');
  if(o.icon) s+=ico(o.icon,"T",cx,cy,h,r*.92,dark?"#fff":"#23211d",2.4);
  if(o.lbl!==undefined&&o.lbl!=="") s+=word(String(o.lbl),"T",cx,cy,h,o.fs||Math.min(w,d)*.36,dark?"#fff":"#23211d");
  return s;
};
SIZE.play2Coin=[64,64,16];

ART.play2Tile=(w,d,h,o)=>{
  const m=mat(o,"white"), dark=m===MAT.acc||m===MAT.bad||m===MAT.navy||m===MAT.violet||m===MAT.green||m===MAT.teal;
  let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.08,w*.84,d*.84,h,dark?"rgba(255,255,255,.14)":"rgba(255,255,255,.45)");
  if(o.sel) s+=onT(w*.05,d*.05,w*.9,d*.9,h,"none",'class="i" style="fill:none;stroke:var(--outline);stroke-width:2.6"');
  if(o.mark==="lock") s+=disc(w*.84,d*.18,h,3.2,dark?"rgba(255,255,255,.55)":"rgba(35,33,29,.28)",NOL);
  if(o.mark==="x") s+=ico("x","T",w/2,d/2,h,Math.min(w,d)*.52,dark?"#fff":"var(--bad)",3);
  if(o.lbl!==undefined&&o.lbl!=="") s+=word(String(o.lbl),"T",w/2,d/2,h,o.fs||Math.min(w,d)*.46,dark?"#fff":"#23211d");
  else if(o.cand){
    const pos=[[w*.28,d*.28],[w*.72,d*.28],[w*.28,d*.72],[w*.72,d*.72]];
    o.cand.forEach((v,i)=>{ if(v) s+=word(String(v),"T",pos[i][0],pos[i][1],h,Math.min(w,d)*.21,o.hi&&o.hi.includes(v)?"var(--bad)":"#526074"); });
  }
  return s;
};
SIZE.play2Tile=[74,74,16];

ART.play2Ring=(w,d,h,o)=>{
  const m=mat(o,"acc"), r=Math.min(w,d)/2-2, cx=w/2, cy=d/2;
  const dark=m===MAT.acc||m===MAT.bad||m===MAT.navy||m===MAT.violet||m===MAT.green||m===MAT.teal;
  let s=cyl(cx,cy,0,r,h,m)+disc(cx,cy,h,r*.84,"rgba(255,255,255,.2)",NOL);
  s+=disc(cx,cy,h,Math.max(8,r*.24),"#2c2925");
  if(o.peg) s+=cyl(cx,cy,h-2,Math.max(5,r*.14),7,MAT.card);
  if(o.lbl!==undefined&&o.lbl!=="") s+=word(String(o.lbl),"S",cx+r*.56,cy+r*.56,h*.46,o.fs||13,dark?"#fff":"#23211d");
  return s;
};
SIZE.play2Ring=[110,110,20];

/* ═════════ 기존 레슨 확장: KEEP["magic"] (6 → 8단계) ═════════ */
{
  const SETS=[
    {name:"1, 2, 4, 8",w:[1,2,4,8]},
    {name:"1, 2, 3, 8",w:[1,2,3,8]},
    {name:"1, 2, 5, 8",w:[1,2,5,8]},
    {name:"1, 2, 4, 7",w:[1,2,4,7]}
  ];
  const analyze=memo(k=>{
    const w=SETS[k].w, cnt=seq(16,()=>0);
    for(let mask=1;mask<16;mask++){
      let s=0; for(let i=0;i<4;i++) if(mask&(1<<i)) s+=w[i];
      if(s>=1&&s<=15) cnt[s]++;
    }
    const vals=cnt.slice(1);
    return {cnt:vals,ok:vals.filter(v=>v===1).length,dup:vals.filter(v=>v>1).length,miss:vals.filter(v=>v===0).length};
  });
  const calDate=idx=>Math.floor(idx/6)*7+(idx%6)+1;
  const calBox=idx=>{ const d=calDate(idx); return [d,d+1,d+7,d+8]; };
  more(KEEP["magic"],{
    init:{cal:8,cset:0},
    goals:[["달력 합으로 날짜 맞히기",0],["마술이 성립하는 조건",1]],
    steps:[
      {n:"달력 마술",k:"직접 해보기",h:"네 칸의 합만 듣고 날짜를 맞혀요",legend:"노란 네 칸은 2×2로 묶은 날짜예요. 칸을 눌러 옮겨 보세요.",
       b:`<p>달력에서 2×2 네 칸을 골라 합만 알려 주세요. 가로로 1, 세로로 7씩 커지니 네 칸의 합은 늘 <b>4 × (첫 날짜) + 16</b>이에요.</p>`,
       c:S=>{ const d=calDate(S.cal), b=calBox(S.cal), sum=b.reduce((a,v)=>a+v,0);
         return ctl(range("왼쪽 위 날짜 옮기기","cal",S.cal,0,17,1,`${d}일`,"1일","20일"))+`<p>${b.join(" + ")} = <b>${sum}</b>. 합에서 4를 나누고 4를 빼면 ${sum} ÷ 4 − 4 = <b>${d}일</b>이 나와요.</p>`; },
       r:`3×3 아홉 칸을 고르면 합이 가운데 날짜의 9배예요. 달력의 일정한 간격 덕분에 합 하나로 위치를 되찾아요.`,
       hud:S=>{ const d=calDate(S.cal), sum=calBox(S.cal).reduce((a,v)=>a+v,0); return [["네 칸의 합",sum,0],["맞힌 첫 날짜",d+"일",1]]; },
       scene:S=>{
         const box=calBox(S.cal), B=seq(28,i=>{
           const day=i+1, r=Math.floor(i/7), c=i%7, inB=box.includes(day);
           const can=r<3&&c<6;
           return {id:"cal"+i,x:c*64-224,y:r*64-128,z:0,w:56,d:56,h:inB?18:7,top:String(day),ts:22,tone:(inB?(day===box[0]?"acc":"sun"):"")+" thin",hit:can?["cal",r*6+c]:null};
         });
         return {B,L:[{id:"cl",x:0,y:150,z:0,dy:24,text:`합 ${box.reduce((a,v)=>a+v,0)} → 첫 날짜 ${box[0]}일`,tone:"sun"}],V:[[-230,-130,0],[230,170,0]]};
       }},
      {n:"마술의 조건",k:"직접 해보기",h:"카드 숫자를 바꾸면 마술이 깨져요",legend:"초록은 딱 한 가지, 노랑은 겹침, 빨강은 못 만드는 수예요.",
       b:`<p>1~15 카드는 <b>1, 2, 4, 8</b> 네 장으로 만들어요. 카드 값을 바꾸면 마술이 어떻게 되는지 확인해 봐요.</p>`,
       c:S=>{ const a=analyze(S.cset);
         return ctl(picks("카드 네 장의 값","cset",SETS.map(x=>x.name),S.cset))+`<p>${a.ok===15?"1~15가 <b>빠짐없이 딱 한 가지씩</b> 나와 마술이 100% 맞아요.":`<b>${a.miss}개</b>는 못 만들고, <b>${a.dup}개</b>는 겹쳐서 답을 확신할 수 없어요.`}</p>`; },
       r:`이진수 자릿값(1, 2, 4, 8)만이 중복과 빈칸 없이 모든 수를 덮어요. 자세한 원리는 수와 암호(number) 앱에서도 다뤄요.`,
       hud:S=>{ const a=analyze(S.cset); return [["딱 한 가지",`${a.ok} / 15`,1],["겹침 · 빈칸",`${a.dup} · ${a.miss}`,a.ok===15?0:1]]; },
       scene:S=>{
         const w=SETS[S.cset].w, a=analyze(S.cset);
         const top=w.map((v,i)=>part("play2Tile","cw"+i,-135+i*90,-130,{w:72,d:64,h:22,m:"sun",lbl:v,fs:28}));
         const nums=a.cnt.map((c,i)=>part("play2Tile","cn"+i,-160+(i%5)*80,-20+Math.floor(i/5)*76,{w:66,d:62,h:c===1?16:c>1?24:8,m:c===1?"green":c>1?"sun":"bad",lbl:i+1,fs:24}));
         return {B:[...top,...nums],L:[{id:"cl2",x:0,y:-170,z:24,dy:-30,text:"카드 값: "+w.join(", "),tone:"sun"},{id:"cl3",x:0,y:175,z:0,dy:24,text:a.ok===15?"1~15 모두 유일하게 표현":"빈칸이나 겹침이 생겨요",tone:a.ok===15?"ok":"bad"}],V:[[-210,-180,0],[210,190,0]]};
       }}
    ]
  });
}

/* ═════════ 새 레슨 1: PARITY (짝수와 홀수 퍼즐) ═════════ */
const PARITY=(()=>{
  const PRESET=[[1,2],[3,7],[4,8],[5,6],[9,10],[13,14]];
  const FULL7=[[1,2],[4,5],[6,7],[8,9],[10,11],[12,13],[14,15]];
  const DATA7=[1,0,1,1,0,1,0];
  const adj=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
  const init=()=>({step:0,dom:[],sel:-1,cut:0,paint:1,cMode:1,coins:[0,1,0,1,0],csel:-1,flips:0,boxes:5,tgt:0,wPos:0,wMoves:0,wGoal:5,wPath:[0],bits:[...DATA7,0],pMsg:""});
  const resetCoins=(S,m)=>{ S.cMode=m; S.coins=m?[0,1,0,1,0]:[1,0,1,0,1]; S.csel=-1; S.flips=0; };
  const resetWalk=S=>{ S.wPos=0; S.wMoves=0; S.wPath=[0]; };
  const flipPair=(S,a,b)=>{ S.coins[a]^=1; S.coins[b]^=1; S.flips++; S.csel=-1; };
  const tails=S=>S.coins.filter(v=>v===0).length;
  const oddBoxes=n=>seq(n,i=>i===0?3:i===1?3:5);
  return {id:"parity",title:"짝수와 홀수 퍼즐",sub:"끝까지 해 보지 않고도 풀 수 있는지 가려내는 홀짝의 힘을 배워요.",legend:"색과 높이로 짝수와 홀수 상태를 구분했어요.",key:"짝수 홀수 패리티 불변량 도미노 체스판 동전 뒤집기",
    init,
    enter:S=>{ S.sel=-1; S.csel=-1; S.pMsg=""; if(S.step===5) resetWalk(S); },
    changed:(S,k)=>{
      if(k==="cMode") resetCoins(S,S.cMode);
      if(k==="wGoal") resetWalk(S);
      if(k==="hitDom"){
        const i=S.hitDom;
        if(i===0||i===15) return;
        const found=S.dom.findIndex(p=>p[0]===i||p[1]===i);
        if(found>=0){ S.dom.splice(found,1); S.sel=-1; S.pMsg=""; return; }
        if(S.sel<0){ S.sel=i; S.pMsg=""; return; }
        if(S.sel===i){ S.sel=-1; return; }
        if(adj(S.sel,i)){ S.dom.push([S.sel,i]); S.sel=-1; S.pMsg=""; }
        else { S.sel=i; S.pMsg="이웃한 두 칸만 도미노로 덮을 수 있어요."; }
      }
      if(k==="hitCoin"){
        const i=S.hitCoin;
        if(S.csel<0){ S.csel=i; return; }
        if(S.csel===i){ S.csel=-1; return; }
        flipPair(S,S.csel,i);
      }
      if(k==="hitWalk"){
        const i=S.hitWalk;
        if(S.wMoves>=S.wGoal) return;
        if(adj(S.wPos,i)){ S.wPos=i; S.wMoves++; S.wPath.push(i); }
      }
      if(k==="hitBit"){ S.bits[S.hitBit]^=1; }
    },
    acts:{
      fill6:S=>{ S.dom=PRESET.map(p=>[...p]); S.sel=-1; S.pMsg=""; },
      clearDom:S=>{ S.dom=[]; S.sel=-1; S.pMsg=""; },
      fp0:S=>flipPair(S,0,1), fp1:S=>flipPair(S,1,2), fp2:S=>flipPair(S,2,3), fp3:S=>flipPair(S,3,4),
      resetC:S=>resetCoins(S,S.cMode),
      stepW:S=>{ if(S.wMoves>=S.wGoal) return; const r=Math.floor(S.wPos/4), c=S.wPos%4, nxt=r===0&&c===0?1:r===0&&c===1?5:r===1&&c===1?4:0; S.wPos=nxt; S.wMoves++; S.wPath.push(nxt); },
      resetW:resetWalk,
      resetBits:S=>{ S.bits=[...DATA7,0]; }
    },
    goals:[["짝수와 홀수의 규칙",0],["도미노 덮기 체험",1],["체스판 색칠 증명",2],["동전 뒤집기와 불변량",3],["홀수 합의 규칙",4],["걸음 수로 불가능 보이기",5],["일상 속 패리티 검사",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["짝수 예","6개 (남음 0)",0],["홀수 예","7개 (남음 1)",1]];
      if(s===1) return [["놓은 도미노",`${S.dom.length} / 7개`,1],["남은 칸",(14-S.dom.length*2)+"칸",0]];
      if(s===2){ const w=S.cut?7:6, b=S.cut?7:8; return [["흰 칸 · 색칠 칸",`${w} · ${b}`,0],["덮기",S.cut?"가능":"불가능",1]]; }
      if(s===3) return [["뒤집은 횟수",S.flips+"번",0],["뒷면 동전",`${tails(S)}개 (${tails(S)%2?"홀수":"짝수"})`,1]];
      if(s===4){ const tg=S.tgt?21:20, ok=(S.boxes%2)===(tg%2); return [["상자 수",S.boxes+"개",0],["만들기",ok?"가능":"불가능",1]]; }
      if(s===5){ const col=(Math.floor(S.wPos/4)+S.wPos%4)%2; return [["걸음",`${S.wMoves} / ${S.wGoal}`,0],["지금 칸",col?"색칠 칸":"흰 칸",1]]; }
      const ones=S.bits.reduce((a,v)=>a+v,0); return [["1의 개수",ones+"개",0],["검사 결과",ones%2?"오류 발견!":"이상 없음",1]];
    },
    steps:[
      {n:"짝과 홀",k:"개념",h:"둘씩 짝지으면 남는지 알아요",legend:"노란 동전은 짝을 못 찾고 하나 남은 홀수예요.",
       b:`<p>양말을 둘씩 짝짓듯, 수를 둘씩 묶어 남지 않으면 <b>짝수</b>, 하나 남으면 <b>홀수</b>예요.</p><p>홀수 둘을 더하면 남은 하나끼리 짝이 되어 짝수가 돼요. 이 작은 규칙이 퍼즐의 가능과 불가능을 갈라요.</p>`,
       r:`짝+짝=짝, 홀+홀=짝, 짝+홀=홀이에요. 아주 큰 수도 끝자리만 보면 짝홀을 바로 알 수 있어요.`,
       scene:()=>{
         const A=seq(6,i=>part("play2Coin","ea"+i,-230+(i%3)*72,-36+Math.floor(i/3)*72,{w:54,d:54,h:14,m:"acc",lbl:i+1,fs:18}));
         const B=seq(7,i=>part("play2Coin","ob"+i,80+(i%3)*72,-36+Math.floor(i/3)*72+(i===6?4:0),{w:54,d:54,h:14,m:i===6?"sun":"violet",lbl:i+1,fs:18}));
         return {B:[...A,...B],L:[{id:"la",x:-160,y:-100,z:14,dy:-26,text:"6개 · 짝수",tone:"ok"},{id:"lb",x:150,y:-100,z:14,dy:-26,text:"7개 · 홀수 (1 남음)",tone:"sun"}]};
       }},
      {n:"도미노 덮기",k:"직접 해보기",h:"두 귀퉁이를 뺀 판을 덮어 봐요",legend:"이웃한 두 빈칸을 차례로 누르면 도미노가 놓여요.",
       b:`<p>4×4 판에서 대각선 두 귀퉁이를 잘라 <b>14칸</b>이 남았어요. 두 칸짜리 도미노 7개로 모두 덮을 수 있을까요?</p>`,
       c:S=>ctl(act("fill6","6개까지 채워 보기")+act("clearDom","판 비우기",1))+`<p>${S.pMsg||(S.dom.length===6?"도미노 6개를 놓았지만 남은 두 칸이 떨어져 있어요. 어떻게 놓아도 7개째는 못 놓아요.":S.sel>=0?"이웃한 빈칸을 하나 더 눌러 도미노를 놓아 보세요.":"빈칸 두 개를 눌러 직접 덮어 보거나 단추를 눌러 보세요.")}</p>`,
       r:`아무리 여러 번 시도해도 늘 두 칸이 따로 남아요. 우연이 아니라 절대 안 되는 이유가 있어요.`,
       scene:S=>{
         const used=new Map(); S.dom.forEach((p,k)=>{ used.set(p[0],k); used.set(p[1],k); });
         const cols=["acc","green","violet","teal","sun","card"];
         const B=seq(16,i=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*76, y=(r-1.5)*76;
           if(i===0||i===15) return part("play2Tile","dm"+i,x,y,{w:64,d:64,h:6,m:"off",mark:"x"});
           const k=used.get(i), isSel=S.sel===i;
           return part("play2Tile","dm"+i,x,y,{w:64,d:64,h:k!==undefined?22:12,m:k!==undefined?cols[k%cols.length]:isSel?"sun":"white",sel:isSel,lbl:k!==undefined?k+1:"",fs:20,hit:["hitDom",i]});
         });
         const W=S.dom.map(([a,b])=>({p:[[(a%4-1.5)*76,(Math.floor(a/4)-1.5)*76,24],[(b%4-1.5)*76,(Math.floor(b/4)-1.5)*76,24]],tone:"solid"}));
         return {B,W,L:[{id:"dl",x:0,y:175,z:0,dy:22,text:S.dom.length===6?"남은 2칸은 절대 안 붙어요":`도미노 ${S.dom.length} / 7개`,tone:S.dom.length===6?"bad":"sun"}],V:[[-170,-170,0],[170,190,0]]};
       }},
      {n:"색칠 증명",k:"직접 해보기",h:"체스판처럼 칠하면 이유가 보여요",legend:"도미노 하나는 꼭 흰 칸 1개와 색칠 칸 1개를 덮어요.",
       b:`<p>판을 체스판처럼 번갈아 칠해 봐요. 도미노 하나는 언제나 <b>흰 칸 1개와 색칠 칸 1개</b>를 같이 덮어요.</p>`,
       c:S=>ctl(picks("잘라 낼 두 칸","cut",["대각선 두 귀퉁이","같은 변 두 귀퉁이"],S.cut)+GAP+picks("체스판 색칠","paint",["끄기","켜기"],S.paint))+`<p>${S.cut?"흰 칸 <b>7개</b>와 색칠 칸 <b>7개</b>가 똑같아요. 실제로 도미노 7개로 빈틈없이 덮여요.":"잘라 낸 두 귀퉁이가 둘 다 흰 칸이에요. 흰 칸 <b>6개</b>, 색칠 칸 <b>8개</b>라 짝이 안 맞아요."}</p>`,
       r:`8×8 체스판(64칸)에서도 똑같아요. 대각선 귀퉁이를 빼면 30칸과 32칸이 남아 절대 덮을 수 없어요.`,
       scene:S=>{
         const cutSet=S.cut?[0,3]:[0,15];
         const B=seq(16,i=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*70-80, y=(r-1.5)*70;
           if(cutSet.includes(i)) return part("play2Tile","cp"+i,x,y,{w:60,d:60,h:6,m:"bad",mark:"x"});
           const dark=(r+c)%2===1;
           return part("play2Tile","cp"+i,x,y,{w:60,d:60,h:S.cut?18:12,m:S.paint?(dark?"navy":"white"):"steel"});
         });
         const W=S.cut?FULL7.map(([a,b])=>({p:[[(a%4-1.5)*70-80,(Math.floor(a/4)-1.5)*70,20],[(b%4-1.5)*70-80,(Math.floor(b/4)-1.5)*70,20]],tone:"sun"})):[];
         const bw=part("bar","bw",185,-55,{w:46,d:46,h:(S.cut?7:6)*16,m:"white",grow:1});
         const bb=part("bar","bb",255,30,{w:46,d:46,h:(S.cut?7:8)*16,m:"navy",grow:1});
         return {B:[...B,bw,bb],W,L:[above(bw,`흰 칸 ${S.cut?7:6}`,{tone:"mute"}),above(bb,`색칠 ${S.cut?7:8}`,{tone:S.cut?"ok":"bad"})],V:[[280,50,150],[-230,-140,0]]};
       }},
      {n:"동전 뒤집기",k:"직접 해보기",h:"한 번에 꼭 두 개씩 뒤집어요",legend:"노랑은 앞면, 회색은 뒷면이에요. 동전 두 개를 차례로 눌러 보세요.",
       b:`<p>동전 5개를 한 번에 <b>두 개씩</b> 뒤집어 모두 앞면으로 만들 수 있을까요? 동전을 눌러 직접 시험해 봐요.</p>`,
       c:S=>{ const t=tails(S);
         return ctl(picks("시작 모양","cMode",["뒷면 2개 (짝수)","뒷면 3개 (홀수)"],S.cMode)+GAP+'<div class="lb">두 개씩 뒤집기</div><div class="picks"><button type="button" data-act="fp0">1·2</button><button type="button" data-act="fp1">2·3</button><button type="button" data-act="fp2">3·4</button><button type="button" data-act="fp3">4·5</button><button type="button" data-act="resetC">처음</button></div>')+`<p>${t===0?"<b>모두 앞면 성공!</b> 뒷면이 짝수 개라 0개에 닿을 수 있어요.":S.cMode?"한 번 뒤집을 때 뒷면은 +2, 0, −2만 바뀌어요. 홀수에서 시작하면 영원히 홀수라 0개가 안 돼요.":"뒷면 두 개를 골라 누르면 한 번에 모두 앞면이 돼요."}</p>`; },
       r:`조작을 해도 변하지 않는 성질을 <b>불변량</b>이라고 해요. 여기서는 ‘뒷면 개수의 홀짝’이 불변량이에요.`,
       scene:S=>{
         const B=S.coins.map((up,i)=>part("play2Coin","co"+i,-180+i*90,0,{w:66,d:66,h:16,m:up?"sun":"steel",ring:1,sel:S.csel===i,lbl:up?"앞":"뒤",fs:22,hit:["hitCoin",i]}));
         const t=tails(S);
         return {B,L:[{id:"ct",x:0,y:-110,z:18,dy:-26,text:t===0?"모두 앞면! (뒷면 0개)":`뒷면 ${t}개 (${t%2?"홀수 · 0 불가능":"짝수 · 0 가능"})`,tone:t===0?"ok":t%2?"bad":"sun"}],V:[[-220,-120,0],[220,90,0]]};
       }},
      {n:"합의 홀짝",k:"직접 해보기",h:"홀수 개씩 담아 목표를 만들까요?",legend:"모든 상자에는 홀수 개의 사탕이 들어 있어요.",
       b:`<p>사탕을 상자 여러 개에 <b>모두 홀수 개씩</b> 나누어 담아요. 상자 수에 따라 전체 합이 짝수일 수도, 홀수일 수도 있어요.</p>`,
       c:S=>{ const tg=S.tgt?21:20, ok=(S.boxes%2)===(tg%2);
         return ctl(range("상자 수","boxes",S.boxes,2,6,1,S.boxes+"개","2개","6개")+picks("목표 사탕 수","tgt",["20개 (짝수)","21개 (홀수)"],S.tgt))+`<p>홀수를 <b>${S.boxes}번</b> 더하면 합은 무조건 <b>${S.boxes%2?"홀수":"짝수"}</b>예요. ${ok?`목표 ${tg}개도 ${tg%2?"홀수":"짝수"}라 나눌 수 있어요.`:`목표 ${tg}개는 ${tg%2?"홀수":"짝수"}라 절대 만들 수 없어요.`}</p>`; },
       r:`사탕 수를 아무리 바꿔 끼워도 홀수를 홀수 번 더하면 늘 홀수예요. 경우를 다 따져 볼 필요가 없어요.`,
       scene:S=>{
         const tg=S.tgt?21:20, ok=(S.boxes%2)===(tg%2);
         const vals=ok?(S.boxes===2?[9,11]:S.boxes===3?[5,7,9]:S.boxes===4?[3,5,5,7]:S.boxes===5?[3,3,5,5,5]:[1,3,3,3,5,5]):oddBoxes(S.boxes);
         const B=vals.map((v,i)=>part("pack","pk"+i,-(S.boxes-1)*55+i*110,0,{w:62,d:54,h:34+v*4,m:ok?"green":"bad",text:String(v),fs:20}));
         const sum=vals.reduce((a,v)=>a+v,0);
         return {B,L:[{id:"sl",x:0,y:-100,z:70,dy:-26,text:ok?`합 ${sum}개 = 목표 ${tg}개!`:`홀수 ${S.boxes}개의 합은 늘 ${S.boxes%2?"홀수":"짝수"}`,tone:ok?"ok":"bad"}],V:[[-280,-110,0],[280,100,0]]};
       }},
      {n:"걸음 홀짝",k:"직접 해보기",h:"홀수 걸음으로 제자리에 올까요?",legend:"이웃한 칸을 눌러 한 걸음씩 걸어 보세요. 출발은 왼쪽 위 흰 칸이에요.",
       b:`<p>체스판에서 한 걸음마다 <b>흰 칸과 색칠 칸</b>이 번갈아 바뀌어요. 정한 걸음 수에 출발 칸으로 돌아올 수 있을까요?</p>`,
       c:S=>{ const done=S.wMoves===S.wGoal, home=S.wPos===0;
         return ctl(pickN("목표 걸음","wGoal",[4,5,6,7],S.wGoal,"걸음")+GAP+'<div class="picks"><button type="button" data-act="stepW">한 걸음 걷기</button><button type="button" data-act="resetW">처음으로</button></div>')+`<p>${done?(home?"<b>출발 칸에 도착!</b> 짝수 걸음이라 제자리로 돌아올 수 있어요.":"출발 칸이 아니에요. "+(S.wGoal%2?"홀수 걸음 뒤엔 늘 색칠 칸이라 못 돌아와요.":"짝수 걸음이니 경로를 다시 짜 보세요.")):S.wGoal%2?"홀수 걸음째엔 늘 색칠 칸에 서게 돼요. 직접 걸어 확인해 보세요.":"짝수 걸음이면 출발했던 흰 칸으로 돌아올 수 있어요."}</p>`; },
       r:`가능함을 보일 땐 방법 하나면 충분하지만, 불가능을 보일 땐 모든 경로를 막는 홀짝 규칙이 필요해요.`,
       scene:S=>{
         const B=seq(16,i=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*72, y=(r-1.5)*72, dark=(r+c)%2===1;
           return part("play2Tile","wk"+i,x,y,{w:62,d:62,h:12,m:i===0?"sun":dark?"navy":"white",sel:i===S.wPos,lbl:i===0?"출발":"",fs:15,hit:["hitWalk",i]});
         });
         const wr=Math.floor(S.wPos/4), wc=S.wPos%4;
         const p=part("person","walker",(wc-1.5)*72,(wr-1.5)*72,{z:12,w:32,d:32,h:48,m:"acc"});
         const W=S.wPath.length>1?[{p:S.wPath.map(i=>[(i%4-1.5)*72,(Math.floor(i/4)-1.5)*72,16]),tone:"sun"}]:[];
         return {B:[...B,p],W,L:[above(p,`${S.wMoves}걸음 · ${(wr+wc)%2?"색칠 칸":"흰 칸"}`,{tone:S.wMoves===S.wGoal&&S.wPos===0?"ok":S.wGoal%2?"bad":"sun"})],V:[[-170,-170,0],[170,180,80]]};
       }},
      {n:"오류 잡기",k:"직접 해보기",h:"컴퓨터도 홀짝으로 오류를 잡아요",legend:"숫자 조각을 눌러 0과 1을 바꿔 보세요. 맨 오른쪽이 검사 자리예요.",
       b:`<p>데이터를 보낼 때 1의 개수가 늘 <b>짝수</b>가 되도록 끝에 0이나 1을 하나 붙여요. 이게 <b>패리티 비트</b>예요.</p>`,
       c:S=>{ const ones=S.bits.reduce((a,v)=>a+v,0), err=ones%2===1;
         return ctl(act("resetBits","원래대로 돌리기",1))+`<p>지금 1이 <b>${ones}개</b>예요. ${err?"홀수가 됐어요! 받는 쪽에서 <b>전송 오류를 바로 알아채요.</b>":"짝수예요. 아무 비트나 하나 눌러 잡음이 낀 상황을 만들어 보세요."}</p>`; },
       r:`1비트 오류는 100% 잡아내요. 다만 동시에 2비트가 바뀌면 짝수가 유지돼 놓칠 수 있어, 실제 통신엔 더 강한 검사를 써요.`,
       scene:S=>{
         const ones=S.bits.reduce((a,v)=>a+v,0), err=ones%2===1;
         const B=S.bits.map((v,i)=>part("play2Tile","bt"+i,-238+i*68,0,{w:58,d:58,h:v?24:12,m:i===7?(err?"bad":"sun"):v?"acc":"white",lbl:v,fs:24,hit:["hitBit",i]}));
         return {B,L:[above(B[3],"데이터 7비트",{tone:"mute"}),above(B[7],"패리티",{tone:err?"bad":"sun"}),{id:"pe",x:0,y:90,z:0,dy:24,text:err?`1이 ${ones}개(홀수) · 오류 발견!`:`1이 ${ones}개(짝수) · 정상`,tone:err?"bad":"ok"}],V:[[-270,-90,0],[270,120,0]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 2: SUDOKU (스도쿠와 라틴 방진) ═════════ */
const SUDOKU=(()=>{
  const SOL=[1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1];
  const PUZ=[1,0,3,4, 3,4,0,2, 2,0,4,0, 0,3,2,0];
  // 4x4 스도쿠 유일해 확인용 백트래킹 해법
  function valid(g,i,v){
    const r=Math.floor(i/4), c=i%4, br=Math.floor(r/2)*2, bc=Math.floor(c/2)*2;
    for(let k=0;k<4;k++){ if(k!==c&&g[r*4+k]===v) return false; if(k!==r&&g[k*4+c]===v) return false; }
    for(let dr=0;dr<2;dr++) for(let dc=0;dc<2;dc++){ const j=(br+dr)*4+bc+dc; if(j!==i&&g[j]===v) return false; }
    return true;
  }
  const cands=(g,i)=>g[i]?[]:[1,2,3,4].map(v=>valid(g,i,v)?v:0);
  function solve4(g,lim=6){
    for(let i=0;i<16;i++) if(g[i]&&!valid(g,i,g[i])) return {count:0,sols:[]};
    const sols=[], a=[...g];
    (function dfs(pos){
      if(sols.length>=lim) return;
      while(pos<16&&a[pos]) pos++;
      if(pos===16){ sols.push([...a]); return; }
      for(let v=1;v<=4;v++) if(valid(a,pos,v)){ a[pos]=v; dfs(pos+1); a[pos]=0; }
    })(0);
    return {count:sols.length,sols};
  }
  // 4x4 라틴 방진(576)과 4x4 스도쿠(288)를 실제로 세기
  const COUNTS=memo(()=>{
    const a=seq(16,()=>0); let lat=0, sud=0;
    const okLat=(i,v)=>{ const r=Math.floor(i/4), c=i%4; for(let k=0;k<c;k++) if(a[r*4+k]===v) return false; for(let k=0;k<r;k++) if(a[k*4+c]===v) return false; return true; };
    const isSud=()=>{ for(let br=0;br<4;br+=2) for(let bc=0;bc<4;bc+=2){ const s=new Set([a[br*4+bc],a[br*4+bc+1],a[(br+1)*4+bc],a[(br+1)*4+bc+1]]); if(s.size<4) return false; } return true; };
    (function go(i){ if(i===16){ lat++; if(isSud()) sud++; return; } for(let v=1;v<=4;v++) if(okLat(i,v)){ a[i]=v; go(i+1); a[i]=0; } })(0);
    return {lat,sud};
  });
  // 최소 4개 힌트(유일해 검증됨): (0,0)=1, (0,3)=4, (3,1)=3, (3,2)=2
  const UNI_ORDER=[0,3,13,14,5,10];
  const makeByHints=n=>{ const g=seq(16,()=>0); for(let i=0;i<n;i++) g[UNI_ORDER[i]]=SOL[UNI_ORDER[i]]; return g; };
  const LATIN_EX=[1,2,3,4, 2,1,4,3, 3,4,1,2, 4,3,2,1]; // 라틴 방진이지만 2x2 박스에 1,2가 두 번씩!
  const PAIR_G=[0,0,0,4, 3,0,0,0, 0,0,0,0, 0,0,0,0];
  const BAD_CASES=[
    {name:"같은 줄에 겹침",g:[1,1,3,4, 3,4,0,2, 2,0,4,0, 0,3,2,0],bad:[0,1],msg:"첫째 줄에 1이 두 번 들어가 바로 규칙이 깨졌어요."},
    {name:"빈칸 후보 0개",g:[1,0,3,0, 0,2,0,0, 0,0,0,0, 0,4,0,0],bad:[1],msg:"겹치는 수는 없지만, 빨간 빈칸에 1·2·3·4 어느 것도 못 들어가요."},
    {name:"정상 문제",g:makeByHints(4),bad:[],msg:"규칙에 맞고, 전체를 채우는 답이 딱 한 가지 존재해요."}
  ];
  const init=()=>({step:0,rule:3,board:[...PUZ],sel:1,pair:0,cmp:0,hints:4,alt:0,make:[...SOL],badk:1});
  const conflict=(g,i)=>g[i]>0&&!valid(g,i,g[i]);
  const boardFull=g=>g.every((v,i)=>v>0&&valid(g,i,v));
  return {id:"sudoku",title:"스도쿠와 라틴 방진",sub:"후보를 줄여 나가며 하나뿐인 답을 찾는 논리 퍼즐을 풀어 봐요.",legend:"빈칸의 작은 숫자는 들어갈 수 있는 후보예요.",key:"스도쿠 라틴 방진 후보 지우기 쌍 지우기 유일해 모순",
    init,
    enter:S=>{ if(S.step===1&&PUZ[S.sel]) S.sel=1; S.alt=0; },
    changed:(S,k)=>{
      if(k==="hitPlay"){ if(!PUZ[S.hitPlay]) S.sel=S.hitPlay; }
      if(k==="hitMake"){ S.make[S.hitMake]=S.make[S.hitMake]?0:SOL[S.hitMake]; }
      if(k==="hints") S.alt=0;
    },
    acts:{
      p1:S=>{ if(!PUZ[S.sel]) S.board[S.sel]=1; },
      p2:S=>{ if(!PUZ[S.sel]) S.board[S.sel]=2; },
      p3:S=>{ if(!PUZ[S.sel]) S.board[S.sel]=3; },
      p4:S=>{ if(!PUZ[S.sel]) S.board[S.sel]=4; },
      p0:S=>{ if(!PUZ[S.sel]) S.board[S.sel]=0; },
      hint1:S=>{ const i=S.board.findIndex((v,idx)=>v!==SOL[idx]); if(i>=0){ S.board[i]=SOL[i]; S.sel=i; } },
      resetPlay:S=>{ S.board=[...PUZ]; S.sel=1; },
      nextAlt:S=>{ const r=solve4(makeByHints(S.hints),6); if(r.count>1) S.alt=(S.alt+1)%r.count; },
      makeMin:S=>{ S.make=makeByHints(4); },
      makeFull:S=>{ S.make=[...SOL]; }
    },
    goals:[["행·열·칸에서 후보 지우기",0],["4×4 스도쿠 직접 풀기",1],["쌍 지우기로 후보 좁히기",2],["라틴 방진과 스도쿠 개수",3],["유일한 답의 조건",4],["나만의 4×4 문제 만들기",5],["풀 수 없는 모순 찾기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const left=[[1,2,3,4],[1,2,4],[1,4],[1]][S.rule]; return [["남은 후보",left.join(", "),1],["확정 여부",left.length===1?"1로 확정!":"아직 여러 개",0]]; }
      if(s===1){ const filled=S.board.filter((v,i)=>v>0&&valid(S.board,i,v)).length; return [["채운 칸",`${filled} / 16`,1],["상태",boardFull(S.board)?"완성!":"푸는 중",0]]; }
      if(s===2) return [["(1,3) 후보",S.pair?"3 (확정!)":"1, 2, 3",1],["쌍을 이룬 수","1과 2",0]];
      if(s===3){ const c=COUNTS(); return [["4×4 라틴 방진",num(c.lat)+"개",0],["4×4 스도쿠",num(c.sud)+"개",1]]; }
      if(s===4){ const r=solve4(makeByHints(S.hints),6); return [["힌트",S.hints+"개",0],["가능한 답",r.count>=6?"6개 이상":r.count+"개",1]]; }
      if(s===5){ const h=S.make.filter(Boolean).length, r=solve4(S.make,3); return [["남긴 힌트",h+"개",0],["답의 개수",r.count===1?"딱 1개 (좋음)":"여러 개",1]]; }
      const r=solve4(BAD_CASES[S.badk].g,2); return [["가능한 답",r.count+"개",1],["풀이 여부",r.count?"풀 수 있어요":"불가능",0]];
    },
    steps:[
      {n:"후보 지우기",k:"직접 해보기",h:"같은 행·열·네모의 수를 빼요",legend:"노란 칸에 들어갈 수 있는 후보가 차례로 줄어요.",
       b:`<p>4×4 스도쿠는 가로줄(행), 세로줄(열), 2×2 작은 네모마다 <b>1~4가 한 번씩</b> 들어가요. 이미 있는 수를 빼며 후보를 좁혀 봐요.</p>`,
       c:S=>ctl(picks("어디까지 살펴볼까요?","rule",["처음","같은 행","행 + 열","행 + 열 + 네모"],S.rule))+`<p>${["아직 아무것도 안 빼서 1, 2, 3, 4 모두 후보예요.","같은 행에 <b>3</b>이 있어서 3을 지웠어요.","같은 열의 <b>2</b>까지 빼니 1과 4만 남았어요.","같은 2×2 네모의 <b>4</b>까지 빼니 <b>1 하나만</b> 남아요!"][S.rule]}</p>`,
       r:`9×9 스도쿠도 규칙은 똑같아요. 가로·세로·3×3 네모에서 이미 나온 숫자를 지워 나가요.`,
       scene:S=>{
         const g=seq(16,()=>0); g[2]=3; g[8]=2; g[5]=4;
         const cand=[[1,2,3,4],[1,2,0,4],[1,0,0,4],[1,0,0,0]][S.rule];
         const B=g.map((v,i)=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*76+(c>1?10:0), y=(r-1.5)*76+(r>1?10:0);
           const hi=(S.rule>=1&&i===2)||(S.rule>=2&&i===8)||(S.rule>=3&&i===5);
           return part("play2Tile","sr"+i,x,y,{w:64,d:64,h:i===0?20:hi?18:10,m:i===0?"sun":hi?"acc":"white",lbl:v||"",cand:i===0?cand:null,mark:v?"lock":null,fs:28});
         });
         return {B,L:[above(B[0],S.rule===3?"후보: 1 확정!":"후보: "+cand.filter(Boolean).join(", "),{tone:S.rule===3?"ok":"sun"})],V:[[-180,-180,0],[180,180,0]]};
       }},
      {n:"직접 풀기",k:"직접 해보기",h:"하나뿐인 자리부터 채워 보세요",legend:"빈칸을 눌러 고른 뒤 아래 숫자를 눌러 채워요.",
       b:`<p>후보가 <b>하나만 남은 칸</b>을 찾으면 찍지 않고도 풀려요. 빈칸을 누르고 알맞은 숫자를 넣어 4×4 판을 완성해 봐요.</p>`,
       c:S=>{ const ok=boardFull(S.board), bad=conflict(S.board,S.sel);
         return ctl('<div class="picks">'+[1,2,3,4].map(n=>`<button type="button" data-act="p${n}">${n}</button>`).join("")+'<button type="button" data-act="p0">지움</button></div>'+GAP+act("hint1","한 칸 힌트",1)+act("resetPlay","처음으로",1))+`<p>${ok?"<b>완성했어요!</b> 모든 행·열·네모에 1~4가 한 번씩 들어갔어요.":bad?"같은 줄이나 2×2 네모에 같은 숫자가 겹쳤어요. 다른 수를 넣어 보세요.":"고른 빈칸의 작은 숫자를 보면 넣을 수가 바로 보여요."}</p>`; },
       r:`한 칸을 채우면 이웃 칸의 후보가 또 줄어들어요. 이렇게 연쇄적으로 풀리는 게 스도쿠의 재미예요.`,
       scene:S=>{
         const B=S.board.map((v,i)=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*76+(c>1?10:0), y=(r-1.5)*76+(r>1?10:0);
           const fixed=PUZ[i]>0, bad=conflict(S.board,i), sel=S.sel===i;
           return part("play2Tile","sp"+i,x,y,{w:64,d:64,h:v?18:10,m:bad?"bad":fixed?"steel":sel?"sun":v?"green":"white",sel,lbl:v||"",cand:v?null:cands(S.board,i),mark:fixed?"lock":null,fs:28,hit:fixed?null:["hitPlay",i]});
         });
         return {B,L:[{id:"spl",x:0,y:185,z:0,dy:22,text:boardFull(S.board)?"4×4 스도쿠 완성!":`고른 칸: ${Math.floor(S.sel/4)+1}행 ${S.sel%4+1}열`,tone:boardFull(S.board)?"ok":"sun"}],V:[[-180,-180,0],[180,200,0]]};
       }},
      {n:"쌍 지우기",k:"직접 해보기",h:"두 칸이 두 수를 나눠 가지면 빼요",legend:"노란 두 칸에는 1과 2만 들어갈 수 있어요.",
       b:`<p>하나뿐인 칸이 없을 때도 있어요. 첫째 줄 왼쪽 두 칸에 <b>1과 2만</b> 후보로 남았다면, 같은 줄 다른 칸에선 1과 2를 뺄 수 있어요.</p>`,
       c:S=>ctl(picks("쌍 지우기","pair",["적용 전","적용 후"],S.pair))+`<p>${S.pair?"왼쪽 두 칸이 1과 2를 나눠 가지니, 셋째 칸에서 1과 2가 빠져 <b>3으로 확정</b>돼요.":"셋째 칸 후보가 1, 2, 3이라 아직 못 정해요. ‘적용 후’를 눌러 보세요."}</p>`,
       r:`어느 칸에 1이 갈지 아직 몰라도 괜찮아요. 두 칸이 두 숫자를 묶어 둔다는 사실만으로 다른 칸을 좁혀요.`,
       scene:S=>{
         const B=PAIR_G.map((v,i)=>{
           const r=Math.floor(i/4), c=i%4, x=(c-1.5)*76+(c>1?10:0), y=(r-1.5)*76+(r>1?10:0);
           const isPair=i===0||i===1, isTgt=i===2;
           const cd=isPair?[1,2,0,0]:isTgt?(S.pair?[0,0,3,0]:[1,2,3,0]):null;
           return part("play2Tile","nk"+i,x,y,{w:64,d:64,h:isPair||isTgt?20:10,m:isPair?"sun":isTgt?(S.pair?"green":"acc"):v?"steel":"white",lbl:v||"",cand:cd,hi:isTgt&&!S.pair?[1,2]:null,fs:26});
         });
         return {B,L:[above(B[0],"1·2 쌍",{tone:"sun"}),above(B[2],S.pair?"3 확정!":"1, 2, 3",{tone:S.pair?"ok":"mute"})],V:[[-180,-180,0],[180,180,0]]};
       }},
      {n:"라틴 방진",k:"개념",h:"규칙이 늘면 가짓수가 줄어요",legend:SIM,
       b:`<p>가로줄과 세로줄만 겹치지 않게 채운 판을 <b>라틴 방진</b>이라고 해요. 여기에 2×2 네모 규칙까지 더한 게 스도쿠예요.</p><p>실제로 모두 세어 보면 4×4 라틴 방진은 <b>576개</b>, 스도쿠는 그 절반인 <b>288개</b>예요.</p>`,
       r:`9×9 스도쿠의 완성된 판은 약 6.67 × 10²¹가지예요. 규칙이 세 개뿐인데도 엄청나게 많은 판이 나와요.`,
       scene:()=>{
         const c=COUNTS();
         const L1=LATIN_EX.map((v,i)=>part("play2Tile","lt"+i,-230+(i%4)*48,-72+Math.floor(i/4)*48,{w:42,d:42,h:12,m:i<2||i===4||i===5?"bad":"white",lbl:v,fs:18}));
         const S1=SOL.map((v,i)=>part("play2Tile","sd"+i,80+(i%4)*48,-72+Math.floor(i/4)*48,{w:42,d:42,h:12,m:i<2||i===4||i===5?"green":"white",lbl:v,fs:18}));
         return {B:[...L1,...S1],L:[{id:"l1",x:-155,y:-125,z:16,dy:-26,text:`라틴 방진 ${c.lat}개 (2×2 겹침)`,tone:"bad"},{id:"l2",x:155,y:-125,z:16,dy:-26,text:`스도쿠 ${c.sud}개 (2×2도 통과)`,tone:"ok"}],V:[[-260,-140,0],[260,130,0]]};
       }},
      {n:"유일한 답",k:"직접 해보기",h:"힌트가 적으면 답이 여러 개예요",legend:"색칠된 칸은 처음 준 힌트예요. 나머지는 답 중 하나예요.",
       b:`<p>좋은 스도쿠 문제는 <b>답이 딱 하나</b>뿐이어야 해요. 4×4 판에서 힌트 수를 줄이며 가능한 답이 몇 개인지 계산해 봐요.</p>`,
       c:S=>{ const r=solve4(makeByHints(S.hints),6);
         return ctl(range("처음 주는 힌트","hints",S.hints,2,6,1,S.hints+"개","2개","6개")+(r.count>1?GAP+act("nextAlt",`다른 답 보기 (${S.alt+1}/${r.count})`):""))+`<p>${r.count===1?`힌트 <b>${S.hints}개</b>로 답이 딱 하나로 정해져요.`:`답이 <b>${r.count>=6?"6개 이상":r.count+"개"}</b>나 돼요! ‘다른 답 보기’를 눌러 달라지는 칸을 보세요.`}</p>`; },
       r:`4×4 스도쿠는 힌트가 최소 4개, 9×9 스도쿠는 최소 17개는 있어야 답이 하나로 정해져요.`,
       scene:S=>{
         const base=makeByHints(S.hints), r=solve4(base,6), shown=r.sols[S.alt%Math.max(1,r.count)]||SOL;
         const diff=r.count>1?shown.map((v,i)=>r.sols.some(o=>o[i]!==v)):seq(16,()=>false);
         const B=shown.map((v,i)=>{
           const r0=Math.floor(i/4), c0=i%4, x=(c0-1.5)*76+(c0>1?10:0), y=(r0-1.5)*76+(r0>1?10:0);
           return part("play2Tile","un"+i,x,y,{w:64,d:64,h:base[i]?22:12,m:base[i]?"acc":diff[i]?"sun":"white",lbl:v,mark:base[i]?"lock":null,fs:28});
         });
         return {B,L:[{id:"ul",x:0,y:180,z:0,dy:22,text:r.count===1?"답이 딱 1개!":`노란 칸은 답마다 달라요 (${r.count>=6?"6개 이상":r.count+"개"})`,tone:r.count===1?"ok":"sun"}],V:[[-180,-180,0],[180,200,0]]};
       }},
      {n:"문제 만들기",k:"직접 해보기",h:"힌트를 지우며 퍼즐을 만들어요",legend:"칸을 눌러 힌트를 지우거나 되살려 보세요.",
       b:`<p>완성된 판에서 숫자를 하나씩 지워 문제를 만들어요. 지울 때마다 <b>답이 여전히 하나인지</b> 확인하는 게 핵심이에요.</p>`,
       c:S=>{ const h=S.make.filter(Boolean).length, r=solve4(S.make,3);
         return ctl(act("makeMin","최소 4개 예시 보기")+act("makeFull","모두 채우기",1))+`<p>지금 힌트 <b>${h}개</b>. ${r.count===1?(h<=4?"<b>최소 4개짜리</b> 깔끔한 문제를 만들었어요!":"답이 딱 하나예요. 한 칸 더 지워 봐도 돼요."):"답이 두 개 이상으로 늘어났어요! 방금 지운 칸을 다시 눌러 살리세요."}</p>`; },
       r:`실제 스도쿠 제작 프로그램도 완성된 판에서 칸을 지우며 유일해 검사를 반복해요.`,
       scene:S=>{
         const r=solve4(S.make,3), ok=r.count===1;
         const B=S.make.map((v,i)=>{
           const r0=Math.floor(i/4), c0=i%4, x=(c0-1.5)*76+(c0>1?10:0), y=(r0-1.5)*76+(r0>1?10:0);
           return part("play2Tile","mk"+i,x,y,{w:64,d:64,h:v?20:8,m:v?(ok?"acc":"sun"):ok?"white":"bad",lbl:v||"",fs:28,hit:["hitMake",i]});
         });
         return {B,L:[{id:"ml",x:0,y:180,z:0,dy:22,text:ok?`유일한 답! (힌트 ${S.make.filter(Boolean).length}개)`:"힌트가 부족해 답이 여러 개예요",tone:ok?"ok":"bad"}],V:[[-180,-180,0],[180,200,0]]};
       }},
      {n:"모순 찾기",k:"직접 해보기",h:"겹치는 수가 없어도 못 풀 수 있어요",legend:"빨간 칸은 모순이 드러난 자리예요.",
       b:`<p>같은 줄에 겹치는 수가 없어 보여도 <b>아예 답이 0개</b>인 판이 있어요. 세 가지 판을 비교해 봐요.</p>`,
       c:S=>ctl(picks("판 고르기","badk",BAD_CASES.map(x=>x.name),S.badk))+`<p>${BAD_CASES[S.badk].msg}</p>`,
       r:`퍼즐을 풀다 빈칸의 후보가 0개가 되면, 앞에서 잘못된 수를 놓았다는 확실한 신호예요.`,
       scene:S=>{
         const cs=BAD_CASES[S.badk];
         const B=cs.g.map((v,i)=>{
           const r0=Math.floor(i/4), c0=i%4, x=(c0-1.5)*76+(c0>1?10:0), y=(r0-1.5)*76+(r0>1?10:0);
           const isBad=cs.bad.includes(i);
           return part("play2Tile","bd"+i,x,y,{w:64,d:64,h:isBad?22:v?16:10,m:isBad?"bad":v?"acc":"white",lbl:v||"",mark:isBad&&!v?"x":null,fs:28});
         });
         return {B,L:[{id:"bl",x:0,y:180,z:0,dy:22,text:S.badk===2?"답 1개 · 정상 문제":"답 0개 · 풀 수 없어요",tone:S.badk===2?"ok":"bad"}],V:[[-180,-180,0],[180,200,0]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 3: MAGICSQ (마방진) ═════════ */
const MAGICSQ=(()=>{
  const BASE=[2,7,6, 9,5,1, 4,3,8];
  const LINES=[
    {name:"가로 1줄",idx:[0,1,2]},{name:"가로 2줄",idx:[3,4,5]},{name:"가로 3줄",idx:[6,7,8]},
    {name:"세로 1줄",idx:[0,3,6]},{name:"세로 2줄",idx:[1,4,7]},{name:"세로 3줄",idx:[2,5,8]},
    {name:"대각선 ↘",idx:[0,4,8]},{name:"대각선 ↙",idx:[2,4,6]}
  ];
  // 홀수 3x3 시암 방법 경로: (r,c) 순서
  const SIAM=[[0,1,"위 가운데에 1"],[2,2,"오른쪽 위(반대편으로)"],[1,0,"오른쪽 위(반대편으로)"],[2,0,"막혀서 바로 아래로"],[1,1,"오른쪽 위로"],[0,2,"오른쪽 위로"],[1,2,"막혀서 바로 아래로"],[0,0,"오른쪽 위(반대편으로)"],[2,1,"오른쪽 위(반대편으로)"]];
  const transform=(rot,flip)=>{
    const out=seq(9,()=>0);
    for(let r=0;r<3;r++) for(let c=0;c<3;c++){
      let rr=r, cc=flip?2-c:c;
      for(let k=0;k<rot;k++){ const nr=cc, nc=2-rr; rr=nr; cc=nc; }
      out[rr*3+cc]=BASE[r*3+c];
    }
    return out;
  };
  const D4_DIAG=[0,3,5,6,9,10,12,15];
  const magicSum=n=>n*(n*n+1)/2;
  const MULT=[2,9,12, 36,6,1, 3,4,18];
  const init=()=>({step:0,line:0,mid:5,siam:1,rot:0,flip:0,seen:1,d4:0,sz:3,vr:0});
  const markSeen=S=>{ S.seen|=1<<(S.flip*4+S.rot); };
  const popcnt=x=>{ let c=0; while(x){ c+=x&1; x>>=1; } return c; };
  return {id:"magicsq",title:"마방진",sub:"가로·세로·대각선 합이 모두 같은 숫자판의 숨은 규칙을 계산해 봐요.",legend:"노란 칸은 지금 합을 확인하는 줄이에요.",key:"마방진 15 가운데 5 시암 방법 대칭 4x4 마법 상수",
    init,
    acts:{
      siamNext:S=>{ if(S.siam<9) S.siam++; return S.siam<9; },
      siamReset:S=>{ S.siam=1; },
      rot90:S=>{ S.rot=(S.rot+1)%4; markSeen(S); },
      flipH:S=>{ S.flip^=1; markSeen(S); },
      d4Next:S=>{ S.d4=(S.d4+1)%3; }
    },
    goals:[["3×3 마방진의 합 15",0],["가운데 수가 5인 까닭",1],["홀수 마방진 채우기",2],["대칭으로 만드는 8가지",3],["4×4 마방진 만들기",4],["크기별 한 줄 합 공식",5],["변형 마방진 살펴보기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const a=LINES[S.line].idx.map(i=>BASE[i]); return [["고른 줄",LINES[S.line].name,0],["합",`${a.join("+")} = 15`,1]]; }
      if(s===1){ const v=45+3*S.mid; return [["45 + 3×가운데",v,1],["목표 (15×4)",60,0]]; }
      if(s===2) return [["놓은 숫자",`${S.siam} / 9`,1],["규칙",SIAM[S.siam-1][2].split("(")[0],0]];
      if(s===3) return [["돌림 · 뒤집기",`${S.rot*90}° · ${S.flip?"뒤집음":"그대로"}`,0],["발견한 모양",`${popcnt(S.seen)} / 8`,1]];
      if(s===4) return [["단계",["순서대로","대각선 표시","대각선 뒤집기"][S.d4],0],["한 줄 합",S.d4===2?"모두 34!":"아직 다름",1]];
      if(s===5) return [["크기",`${S.sz}×${S.sz}`,0],["한 줄 합",num(magicSum(S.sz)),1]];
      return [["변형",["2×2 도전","모든 칸 +10","곱셈 마방진"][S.vr],0],["결과",S.vr===0?"불가능":S.vr===1?"한 줄 합 45":"한 줄 곱 216",1]];
    },
    steps:[
      {n:"합이 15",k:"직접 해보기",h:"어느 줄을 더해도 15가 나와요",
       b:`<p>1부터 9를 한 번씩 써서 가로, 세로, 대각선 합이 모두 같게 만든 판을 <b>마방진</b>이라고 해요. 줄을 골라 합을 확인해 봐요.</p>`,
       c:S=>{ const ln=LINES[S.line], a=ln.idx.map(i=>BASE[i]);
         return ctl(picks("확인할 줄","line",LINES.map(x=>x.name),S.line))+`<p>${a.join(" + ")} = <b>15</b>예요. 1~9의 전체 합 45를 세 줄이 똑같이 나누니 한 줄은 늘 15예요.</p>`; },
       r:`옛 중국 신화에서 거북 등껍질 무늬로 전해진 ‘낙서(洛書)’가 바로 이 3×3 마방진이에요.`,
       scene:S=>{
         const hi=LINES[S.line].idx;
         const B=BASE.map((v,i)=>part("play2Tile","ms"+i,(i%3-1)*92,(Math.floor(i/3)-1)*92,{w:76,d:76,h:hi.includes(i)?24:12,m:hi.includes(i)?"sun":"white",lbl:v,fs:32}));
         return {B,L:[{id:"m1",x:0,y:170,z:0,dy:22,text:`${LINES[S.line].name} 합 = 15`,tone:"sun"}],V:[[-170,-170,0],[170,190,0]]};
       }},
      {n:"가운데 비밀",k:"직접 해보기",h:"왜 가운데는 꼭 5여야 할까요?",legend:"가운데를 지나는 네 줄을 모두 더하면 60이에요.",
       b:`<p>가운데를 지나는 가로, 세로, 두 대각선 <b>네 줄</b>을 다 더하면 15 × 4 = 60이에요. 이때 가운데 칸만 세 번 더 세어져요.</p>`,
       c:S=>{ const tot=45+3*S.mid;
         return ctl(range("가운데 숫자","mid",S.mid,1,9,1,S.mid,"1","9"))+`<p>45 + 3 × ${S.mid} = <b>${tot}</b>. ${tot===60?"<b>딱 60이에요!</b> 그래서 가운데는 5밖에 될 수 없어요.":tot<60?"60보다 작아요. 가운데를 더 키워 보세요.":"60보다 커요. 가운데를 더 줄여 보세요."}</p>`; },
       r:`가운데가 5로 정해지면 마주 보는 두 수의 합은 늘 10이 돼요. 짝수 2, 4, 6, 8은 꼭 네 귀퉁이에 와요.`,
       scene:S=>{
         const tot=45+3*S.mid, ok=tot===60;
         const B=seq(9,i=>part("play2Tile","md"+i,(i%3-1)*74-100,(Math.floor(i/3)-1)*74,{w:62,d:62,h:i===4?24:12,m:i===4?(ok?"green":"bad"):"sun",lbl:i===4?S.mid:"",fs:28}));
         const b1=part("bar","mb1",160,-40,{w:52,d:52,h:tot*2.2,m:ok?"green":"bad",grow:1});
         const b2=part("bar","mb2",240,40,{w:52,d:52,h:60*2.2,m:"acc",grow:1});
         return {B:[...B,b1,b2],L:[above(b1,`계산 ${tot}`,{tone:ok?"ok":"bad"}),above(b2,"목표 60",{tone:"mute"})],V:[[-220,-130,0],[280,100,170]]};
       }},
      {n:"직접 채우기",k:"직접 해보기",h:"오른쪽 위로 올라가며 채워요",legend:"노란 화살표는 직전 숫자에서 옮겨 온 방향이에요.",
       b:`<p>맨 위 가운데에 1을 놓고 <b>오른쪽 위</b>로 한 칸씩 가요. 판을 벗어나면 반대편으로, 이미 칸이 찼으면 <b>바로 아래</b>로 가요.</p>`,
       c:S=>ctl(playBtn("siamNext","자동 채우기",650)+GAP+'<div class="picks"><button type="button" data-act="siamNext">'+(S.siam<9?`${S.siam+1} 놓기`:"모두 놓음")+'</button><button type="button" data-act="siamReset">처음으로</button></div>')+`<p><b>${S.siam}</b>: ${SIAM[S.siam-1][2]}.${S.siam===9?" 모든 줄의 합이 <b>15</b>가 됐어요!":""}</p>`,
       r:`시암 방법이라고 해요. 3×3뿐 아니라 5×5, 7×7처럼 모든 홀수 크기 마방진을 이 규칙으로 만들 수 있어요.`,
       scene:S=>{
         const g=seq(9,()=>0); for(let k=0;k<S.siam;k++){ const [r,c]=SIAM[k]; g[r*3+c]=k+1; }
         const [lr,lc]=SIAM[S.siam-1], lastIdx=lr*3+lc;
         const B=g.map((v,i)=>part("play2Tile","sm"+i,(i%3-1)*92,(Math.floor(i/3)-1)*92,{w:76,d:76,h:i===lastIdx?24:v?16:8,m:i===lastIdx?"sun":v?"acc":"white",lbl:v||"",fs:30}));
         const W=S.siam>1?[{p:[[(SIAM[S.siam-2][1]-1)*92,(SIAM[S.siam-2][0]-1)*92,26],[(lc-1)*92,(lr-1)*92,26]],tone:"sun",arrow:1}]:[];
         return {B,W,L:[{id:"sml",x:0,y:170,z:0,dy:22,text:S.siam===9?"완성! 모든 줄 합 15":SIAM[S.siam-1][2],tone:S.siam===9?"ok":"sun"}],V:[[-170,-170,0],[170,190,0]]};
       }},
      {n:"모두 몇 개?",k:"직접 해보기",h:"돌리고 뒤집으면 사실 하나예요",legend:"어떻게 돌려도 가로·세로·대각선 합은 여전히 15예요.",
       b:`<p>3×3 마방진은 모두 <b>8가지</b>예요. 하지만 돌리거나 뒤집어 보면 사실 똑같은 판 하나에서 나온 거예요.</p>`,
       c:S=>ctl(act("rot90","90° 돌리기")+act("flipH","좌우 뒤집기",1))+`<p>지금까지 8가지 중 <b>${popcnt(S.seen)}가지</b>를 찾았어요. ${popcnt(S.seen)===8?"여덟 가지를 모두 찾았어요!":"돌리기와 뒤집기를 섞어 8가지를 모두 만들어 보세요."}</p>`,
       r:`돌리거나 뒤집어 같은 것을 하나로 치면 3×3은 1가지, 4×4는 880가지, 5×5는 약 2억 7천만 가지가 있어요.`,
       scene:S=>{
         const g=transform(S.rot,S.flip);
         const B=g.map((v,i)=>part("play2Tile","tr"+i,(i%3-1)*92,(Math.floor(i/3)-1)*92,{w:76,d:76,h:v===2?24:14,m:v===2?"sun":v===5?"acc":"white",lbl:v,fs:30}));
         return {B,L:[{id:"trl",x:0,y:170,z:0,dy:22,text:`숫자 2의 위치를 따라가 보세요 (${popcnt(S.seen)}/8)`,tone:"sun"}],V:[[-170,-170,0],[170,190,0]]};
       }},
      {n:"4×4 마방진",k:"직접 해보기",h:"대각선만 뒤집어 4×4를 만들어요",legend:"노란 칸은 두 대각선에 놓인 여덟 숫자예요.",
       b:`<p>4×4 판은 1부터 16을 차례로 적은 뒤, <b>두 대각선의 숫자만</b> 반대편과 맞바꾸면(17에서 빼면) 한 줄 합이 34인 마방진이 돼요.</p>`,
       c:S=>ctl(picks("만드는 단계","d4",["1~16 순서대로","대각선 고르기","대각선 뒤집기"],S.d4))+`<p>${["첫 줄 합은 10, 마지막 줄 합은 58로 들쭉날쭉해요.","두 대각선에 있는 1·4·6·7·10·11·13·16 여덟 칸만 골라요.","1↔16, 4↔13처럼 마주 보게 바꾸니 <b>모든 줄 합이 34</b>로 딱 맞았어요!"][S.d4]}</p>`,
       r:`화가 뒤러의 1514년 판화 ‘멜랑콜리아’에도 4×4 마방진이 있어요. 맨 아랫줄 가운데에 15와 14가 나란히 놓여 있어요.`,
       scene:S=>{
         const B=seq(16,i=>{
           const diag=D4_DIAG.includes(i), val=S.d4===2&&diag?17-(i+1):i+1;
           return part("play2Tile","d4_"+i,(i%4-1.5)*76,(Math.floor(i/4)-1.5)*76,{w:64,d:64,h:S.d4>0&&diag?22:12,m:S.d4===2?(diag?"green":"acc"):S.d4===1&&diag?"sun":"white",lbl:val,fs:25});
         });
         return {B,L:[{id:"d4l",x:0,y:180,z:0,dy:22,text:S.d4===2?"모든 가로·세로·대각선 합 = 34!":"1줄 합: "+(S.d4===2?34:10),tone:S.d4===2?"ok":"sun"}],V:[[-170,-170,0],[170,200,0]]};
       }},
      {n:"한 줄의 합",k:"직접 해보기",h:"크기가 n이면 한 줄 합은 얼마일까요?",legend:SIM,
       b:`<p>n×n 마방진에는 1부터 n²까지 들어가요. 전체 합을 n줄로 나누면 한 줄 합은 늘 <b>n(n² + 1) ÷ 2</b>예요.</p>`,
       c:S=>{ const n=S.sz, tot=n*n*(n*n+1)/2, m=magicSum(n);
         return ctl(range("마방진 크기 n","sz",S.sz,3,8,1,`${n}×${n}`,"3×3","8×8"))+`<p>1부터 ${n*n}까지의 합은 <b>${num(tot)}</b>. 이를 ${n}줄로 나누면 한 줄 합은 <b>${num(m)}</b>이에요.</p>`; },
       r:`한 줄 합은 크기 n의 세제곱에 비례해 빠르게 커져요. 3×3은 15지만 8×8은 260이나 돼요.`,
       scene:S=>{
         const vals=seq(6,i=>magicSum(i+3)), B=chart(vals,{sp:76,w:54,d:64,unit:.68,id:"mg",tone:i=>i+3===S.sz?"sun":"acc"});
         return {B,L:B.map((b,i)=>i+3===S.sz?above(b,`${S.sz}×${S.sz} → ${vals[i]}`,{tone:"sun"}):under(b,`${i+3}×${i+3}`)),V:[[0,0,200]]};
       }},
      {n:"변형 퍼즐",k:"직접 해보기",h:"2×2와 곱셈 마방진도 살펴봐요",legend:"판 위의 숫자를 직접 더하거나 곱해 보세요.",
       b:`<p>마방진의 성질을 조금 바꾸면 어떻게 될까요? 2×2 크기와, 합 대신 <b>곱</b>이 같은 판을 비교해 봐요.</p>`,
       c:S=>ctl(picks("변형 고르기","vr",["2×2는 안 돼요","모든 칸에 +10","곱셈 마방진"],S.vr))+`<p>${["1~4의 전체 합이 10이라 한 줄 합이 5여야 해요. 1과 4를 놓으면 남은 칸에 같은 수를 또 써야 해서 불가능해요.","3×3의 모든 칸에 10을 더하면(11~19) 모든 줄 합이 15 + 30 = <b>45</b>로 똑같이 유지돼요.","어느 가로·세로·대각선을 골라 세 수를 곱해도 모두 <b>216</b>(= 6³)이 나와요!"][S.vr]}</p>`,
       r:`더하기 마방진의 모든 칸에 같은 수를 더하거나 곱해도 마방진이 유지돼요. 지수로 올리면 곱셈 마방진이 돼요.`,
       scene:S=>{
         if(S.vr===0){
           const B=[1,4,4,1].map((v,i)=>part("play2Tile","v2_"+i,(i%2-.5)*96,(Math.floor(i/2)-.5)*96,{w:76,d:76,h:18,m:i>1?"bad":"sun",lbl:v,fs:32}));
           return {B,L:[{id:"vl",x:0,y:130,z:0,dy:22,text:"같은 수 1·4가 또 필요해 불가능!",tone:"bad"}],V:[[-130,-130,0],[130,150,0]]};
         }
         const arr=S.vr===1?BASE.map(v=>v+10):MULT;
         const B=arr.map((v,i)=>part("play2Tile","v3_"+i,(i%3-1)*92,(Math.floor(i/3)-1)*92,{w:76,d:76,h:16,m:S.vr===1?"acc":"violet",lbl:v,fs:28}));
         return {B,L:[{id:"vl",x:0,y:170,z:0,dy:22,text:S.vr===1?"모든 줄 합 = 45":"모든 줄 곱 = 216",tone:"ok"}],V:[[-170,-170,0],[170,190,0]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 4: HANOI (하노이 탑) ═════════ */
const HANOI=(()=>{
  const PEGS=[-180,0,180], PN=["A","B","C"], COLS=["sun","acc","green","violet","bad","teal"];
  const solveSeq=memo(n=>{
    const out=[];
    (function go(k,f,t,a){ if(!k) return; go(k-1,f,a,t); out.push([f,t,k]); go(k-1,a,t,f); })(n,0,2,1);
    return out;
  });
  const stateAt=(n,m)=>{
    const pegs=[seq(n,i=>n-i),[],[]], seqM=solveSeq(n);
    for(let i=0;i<m&&i<seqM.length;i++){ const [f,t]=seqM[i]; pegs[t].push(pegs[f].pop()); }
    return pegs;
  };
  const YEARS_N=[10,20,30,40,50,64];
  const timeTxt=n=>{
    const sec=Number((1n<<BigInt(n))-1n);
    if(sec<3600) return `${Math.round(sec/60)}분`;
    if(sec<86400*365) return `약 ${Math.round(sec/86400)}일`;
    const yr=sec/(86400*365.25);
    return yr>=1e4?`약 ${big(yr)} 년`:`약 ${num(yr)}년`;
  };
  const drawTower=(pegs,selPeg=-1,hitKey=null,badDisk=false)=>{
    const B=[part("pad","hBase",0,0,{w:490,d:150,h:10,m:"card"})];
    for(let p=0;p<3;p++){
      B.push({...CYL,id:"hRod"+p,x:PEGS[p]-8,y:-8,z:10,w:16,d:16,h:132,tone:selPeg===p?"sun thin":"dark thin",hit:hitKey?[hitKey,p]:null});
      B.push(part("pad","hPad"+p,PEGS[p],0,{w:136,d:120,h:4,z:10,m:selPeg===p?"sun":"pad",hit:hitKey?[hitKey,p]:null}));
      pegs[p].forEach((disk,lv)=>{
        const sz=46+disk*17, lift=selPeg===p&&lv===pegs[p].length-1?26:0;
        B.push(part("play2Ring","hd"+disk,PEGS[p],0,{w:sz,d:sz,h:18,z:14+lv*19+lift,m:badDisk&&p===2&&lv===1?"bad":COLS[(disk-1)%COLS.length],peg:lift===0?1:0,lbl:disk,fs:13,hit:hitKey?[hitKey,p]:null}));
      });
    }
    const L=PN.map((t,p)=>({id:"hp"+p,x:PEGS[p],y:88,z:0,dy:20,text:t+" 막대",tone:selPeg===p?"sun":"mute"}));
    return {B,L,V:[[-260,-85,0],[260,115,175]]};
  };
  const init=()=>({step:0,pegs:[[3,2,1],[],[]],sel:-1,moves:0,msg:"",n:3,rec:0,cmpN:0,cmpStep:0,yrIdx:5,binStep:1});
  const resetPlay=S=>{ S.pegs=[[3,2,1],[],[]]; S.sel=-1; S.moves=0; S.msg=""; };
  const clickPeg=(S,p)=>{
    if(S.pegs[2].length===3) return;
    if(S.sel<0){
      if(!S.pegs[p].length){ S.msg=`${PN[p]} 막대가 비어 있어요.`; return; }
      S.sel=p; S.msg=`${PN[p]} 막대의 ${S.pegs[p].at(-1)}번 원반을 들었어요. 놓을 막대를 고르세요.`; return;
    }
    if(S.sel===p){ S.sel=-1; S.msg=""; return; }
    const d=S.pegs[S.sel].at(-1), top=S.pegs[p].at(-1);
    if(top&&d>top){ S.msg=`규칙 위반! ${d}번 원반을 더 작은 ${top}번 위에 못 올려요.`; S.sel=-1; return; }
    S.pegs[p].push(S.pegs[S.sel].pop()); S.moves++; S.sel=-1;
    S.msg=S.pegs[2].length===3?(S.moves===7?"완벽해요! 최소 7번 만에 모두 옮겼어요!":`${S.moves}번 만에 성공! 최소 7번에도 도전해 보세요.`):"";
  };
  return {id:"hanoi",title:"하노이 탑",sub:"규칙 두 개짜리 탑을 옮기며 거듭제곱과 재귀, 이진수의 비밀을 만나요.",legend:"숫자가 작을수록 작은 원반이에요.",key:"하노이 탑 재귀 2의 거듭제곱 최소 이동 이진수",
    init,
    enter:S=>{ if(S.step===1) S.sel=-1; if(S.step===4) S.cmpStep=0; },
    changed:(S,k)=>{
      if(k==="hitPeg") clickPeg(S,S.hitPeg);
      if(k==="cmpN") S.cmpStep=0;
    },
    acts:{
      peg0:S=>clickPeg(S,0), peg1:S=>clickPeg(S,1), peg2:S=>clickPeg(S,2),
      resetH:resetPlay,
      cmpNext:S=>{ const mx=(1<<(S.cmpN?4:3))-1; if(S.cmpStep<mx) S.cmpStep++; return S.cmpStep<mx; },
      cmpReset:S=>{ S.cmpStep=0; }
    },
    goals:[["하노이 탑의 두 규칙",0],["원반 3개 직접 옮기기",1],["최소 횟수 2ⁿ − 1",2],["재귀로 쪼개 생각하기",3],["원반 3개와 4개 비교",4],["원반 64개의 시간",5],["이진수와의 숨은 관계",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["한 번에","원반 1개",0],["금지","큰 원반 위→아래 불가",1]];
      if(s===1) return [["이동 횟수",S.moves+"번",1],["최소 기록","7번",0]];
      if(s===2) return [["원반 수",S.n+"개",0],["최소 이동",`${(1<<S.n)-1}번`,1]];
      if(s===3) return [["지금 단계",`${S.rec} / 3`,0],["누적 이동",[0,7,8,15][S.rec]+" / 15번",1]];
      if(s===4){ const n=S.cmpN?4:3, mx=(1<<n)-1, mv=S.cmpStep?solveSeq(n)[S.cmpStep-1]:null; return [["진행",`${S.cmpStep} / ${mx}번`,1],["방금 옮긴 원반",mv?mv[2]+"번":"–",0]]; }
      if(s===5){ const n=YEARS_N[S.yrIdx]; return [["원반 수",n+"개",0],["1초에 1번이면",timeTxt(n),1]]; }
      const d=solveSeq(4)[S.binStep-1][2]; return [["이동 번호",`${S.binStep} (${S.binStep.toString(2).padStart(4,"0")})`,0],["움직인 원반",d+"번",1]];
    },
    steps:[
      {n:"규칙 알기",k:"개념",h:"큰 원반을 작은 원반 위에 못 올려요",legend:"왼쪽 A는 바른 쌓기, 오른쪽 C는 규칙을 어긴 빨간 원반이에요.",
       b:`<p>하노이 탑은 세 막대 사이로 원반을 옮기는 퍼즐이에요. 한 번에 맨 위 <b>원반 하나만</b> 옮기고, <b>큰 원반을 작은 원반 위</b>에 못 올려요.</p>`,
       r:`1883년 프랑스 수학자 에두아르 뤼카가 만든 퍼즐이에요. 규칙은 두 줄뿐이지만 수학의 큰 아이디어가 담겨 있어요.`,
       scene:()=>{ const sc=drawTower([[3,2,1],[],[1,3]],-1,null,true); sc.L.push({id:"hr",x:180,y:-15,z:65,dy:-30,text:"큰 원반 위 금지!",tone:"bad"}); return sc; }},
      {n:"직접 옮기기",k:"직접 해보기",h:"원반 3개를 C 막대로 옮겨 보세요",legend:"막대를 눌러 원반을 들고, 놓을 막대를 한 번 더 눌러요.",
       b:`<p>A 막대의 원반 3개를 모두 <b>C 막대</b>로 옮겨 보세요. 막대를 직접 누르거나 아래 단추를 쓰면 돼요.</p>`,
       c:S=>ctl('<div class="picks"><button type="button" data-act="peg0">A 막대</button><button type="button" data-act="peg1">B 막대</button><button type="button" data-act="peg2">C 막대</button></div>'+GAP+act("resetH","처음으로",1))+`<p>${S.msg||"먼저 1번 원반을 C 막대에 놓아 보면 길이 열려요."}</p>`,
       r:`가장 큰 3번 원반을 C에 놓으려면, 먼저 위쪽 두 원반을 B에 쌓아 길을 비워야 해요.`,
       scene:S=>drawTower(S.pegs,S.sel,"hitPeg")},
      {n:"최소 횟수",k:"직접 해보기",h:"원반이 하나 늘면 두 배 더하기 1",legend:SIM,
       b:`<p>원반 n개를 옮기려면 위 (n−1)개를 치우고, 바닥 1개를 옮긴 뒤, 다시 (n−1)개를 덮어요. 그래서 최소 횟수는 <b>2ⁿ − 1</b>이에요.</p>`,
       c:S=>{ const m=(1<<S.n)-1, prev=(1<<(S.n-1))-1;
         return ctl(range("원반 개수","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>${S.n===1?"원반 1개는 바로 <b>1번</b>에 옮겨요.":`${prev} + 1 + ${prev} = <b>${m}번</b>이에요. 원반이 하나 늘 때마다 횟수가 두 배로 뛰고 1이 더해져요.`}</p>`; },
       r:`1, 3, 7, 15, 31, 63… 모두 2의 거듭제곱에서 1을 뺀 수예요. 이보다 적게는 절대 옮길 수 없어요.`,
       scene:S=>{
         const vals=seq(6,i=>(1<<(i+1))-1), B=chart(vals,{sp:76,w:52,d:64,unit:2.7,id:"hn",tone:i=>i+1===S.n?"sun":"acc"});
         return {B,L:B.map((b,i)=>i+1===S.n?above(b,`${S.n}개 → ${vals[i]}번`,{tone:"sun"}):under(b,`${i+1}개`)),V:[[0,0,200]]};
       }},
      {n:"재귀 생각",k:"직접 해보기",h:"큰 문제를 작은 문제 셋으로 쪼개요",legend:"4개 문제를 ‘3개 옮기기’ 두 번과 ‘4번 옮기기’ 한 번으로 나눠요.",
       b:`<p>원반 4개를 일일이 외울 필요가 없어요. 위 3개를 한 덩어리로 보면 <b>작은 하노이 탑 두 번</b>으로 끝나요.</p>`,
       c:S=>ctl(picks("단계 보기","rec",["처음","위 3개 → B (7번)","4번 → C (1번)","위 3개 → C (7번)"],S.rec))+`<p>${["A에 원반 4개가 쌓여 있어요.","먼저 위 3개를 B로 옮겨 4번을 꺼낼 길을 열어요 (7번).","가장 큰 4번 원반을 C 바닥에 놓아요 (1번).","B의 3개를 C로 덮어 완성해요 (7번). 합쳐서 <b>15번</b>이에요."][S.rec]}</p>`,
       r:`자기 자신을 작게 불러 푸는 이 방법을 <b>재귀</b>라고 해요. 자세한 원리는 알고리즘(algo) 앱에서도 다뤄요.`,
       scene:S=>{
         const states=[[[4,3,2,1],[],[]],[[4],[3,2,1],[]],[[],[3,2,1],[4]],[[],[],[4,3,2,1]]];
         return drawTower(states[S.rec]);
       }},
      {n:"3개와 4개",k:"직접 해보기",h:"최소 해법의 움직임을 따라가 봐요",legend:"자동 재생으로 어느 원반이 몇 번째에 움직이는지 살펴보세요.",
       b:`<p>원반 3개(7번)와 4개(15번)의 최소 이동을 한 걸음씩 비교해 봐요. <b>1번 원반</b>이 언제 움직이는지 눈여겨보세요.</p>`,
       c:S=>{ const n=S.cmpN?4:3, mx=(1<<n)-1, mv=S.cmpStep?solveSeq(n)[S.cmpStep-1]:null;
         return ctl(picks("원반 수","cmpN",["원반 3개 (7번)","원반 4개 (15번)"],S.cmpN)+GAP+playBtn("cmpNext","자동 재생",520)+GAP+'<div class="picks"><button type="button" data-act="cmpNext">한 번 옮기기</button><button type="button" data-act="cmpReset">처음으로</button></div>')+`<p>${mv?`${S.cmpStep}번째: <b>${mv[2]}번 원반</b>이 ${PN[mv[0]]} → ${PN[mv[1]]}로 갔어요.`:"재생을 눌러 1번 원반이 매 홀수 번째마다 움직이는 패턴을 보세요."}</p>`; },
       r:`1번 원반은 1, 3, 5, 7번째처럼 한 번 걸러 꼭 움직여요. 3개면 A→C→B, 4개면 A→B→C 방향으로 돌아요.`,
       scene:S=>drawTower(stateAt(S.cmpN?4:3,S.cmpStep))},
      {n:"64개 전설",k:"직접 해보기",h:"원반 64개면 우주의 나이보다 길어요",legend:"막대 높이는 10배씩 커지는 로그 눈금이에요.",
       b:`<p>1초에 한 번씩 쉬지 않고 원반을 옮긴다고 해 봐요. 원반이 64개라면 <b>2⁶⁴ − 1초</b>가 걸려요.</p>`,
       c:S=>{ const n=YEARS_N[S.yrIdx];
         return ctl(range("원반 개수","yrIdx",S.yrIdx,0,5,1,n+"개","10개","64개"))+`<p>원반 <b>${n}개</b>는 ${timeTxt(n)} 걸려요. ${n===64?"우주 나이(약 138억 년)의 <b>40배가 넘는</b> 시간이에요!":n>=40?"이미 사람 한평생을 훨씬 넘겼어요.":"원반을 조금만 더 늘려 보세요. 시간이 폭발해요."}</p>`; },
       r:`단계마다 두 배씩 늘어나는 지수 증가의 위력을 보여 주는 유명한 예예요. 64개 이동 횟수는 약 1,844경 번이에요.`,
       scene:S=>{
         const ck=part("clock","hck",-230,0,{t:(S.yrIdx+1)/6.5,w:80,d:80,h:96,st:S.yrIdx>=4?"bad":"ok"});
         const vals=YEARS_N.map(n=>n*Math.log10(2));
         const B=chart(vals,{x:-90,sp:66,w:46,d:58,unit:9.5,id:"hy",tone:i=>i===S.yrIdx?"sun":i>=4?"bad":"acc"});
         return {B:[ck,...B],L:[under(ck,timeTxt(YEARS_N[S.yrIdx]),{tone:S.yrIdx>=4?"bad":"sun"}),above(B[S.yrIdx],`${YEARS_N[S.yrIdx]}개`,{tone:"sun"})],V:[[260,0,200]]};
       }},
      {n:"이진수 비밀",k:"직접 해보기",h:"이진수의 맨 오른쪽 1이 원반 번호예요",legend:"노란 비트가 맨 오른쪽 1이에요. 그 자리가 방금 움직인 원반이에요.",
       b:`<p>이동 번호 1~15를 <b>이진수</b>로 적고, 오른쪽에서 처음으로 <b>1이 나온 자리</b>를 보세요. 신기하게도 방금 움직인 원반 번호와 같아요!</p>`,
       c:S=>{ const m=S.binStep, bits=m.toString(2).padStart(4,"0"), d=solveSeq(4)[m-1][2];
         return ctl(range("몇 번째 이동","binStep",S.binStep,1,15,1,`${m}번째`,"1","15"))+`<p>${m} = 이진수 <b>${bits}</b>. 오른쪽에서 <b>${d}번째 자리</b>가 첫 1이고, 실제로 <b>${d}번 원반</b>이 움직였어요.</p>`; },
       r:`이진수에서 1을 더할 때 자리올림이 멈추는 위치가, 하노이 탑에서 작은 원반들을 치우고 다음 원반을 옮기는 때와 정확히 같아요.`,
       scene:S=>{
         const m=S.binStep, d=solveSeq(4)[m-1][2], bits=m.toString(2).padStart(4,"0");
         const sc=drawTower(stateAt(4,m));
         const C=seq(4,i=>{ const place=4-i; return part("play2Tile","hb"+i,-105+i*70,-165,{w:58,d:54,h:place===d?22:12,m:place===d?"sun":bits[i]==="1"?"acc":"white",lbl:bits[i],fs:24}); });
         return {B:[...sc.B,...C],L:[...sc.L,{id:"hbl",x:0,y:-215,z:24,dy:-24,text:`${m} = ${bits} → ${d}번 원반 이동`,tone:"sun"}],V:[[-260,-220,0],[260,115,175]]};
       }}
    ]};
})();

/* ═════════ 새 레슨 5: BRIDGES (한붓그리기) ═════════ */
const BRIDGES=(()=>{
  // 쾨니히스베르크: 0 북쪽, 1 가운데 섬, 2 남쪽, 3 동쪽
  const K_POS=[[0,-135],[0,0],[0,135],[200,0]], K_NM=["북쪽","섬","남쪽","동쪽"];
  const K_ED=[[0,1,-32],[0,1,32],[1,2,-32],[1,2,32],[0,3,0],[1,3,0],[2,3,0]];
  const kPath=(u,v,off)=>{ const [x1,y1]=K_POS[u],[x2,y2]=K_POS[v]; return off?[[x1+off,y1,14],[(x1+x2)/2+off*1.3,(y1+y2)/2,18],[x2+off,y2,14]]:[[x1,y1,14],[x2,y2,14]]; };
  // 4가지 그래프 비교
  const GRAPHS=[
    {name:"집 모양",pts:[[0,-145],[-115,-25],[115,-25],[-115,115],[115,115]],ed:[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[1,4],[2,3]]},
    {name:"나비 고리",pts:[[0,0],[-150,-95],[-150,95],[150,-95],[150,95]],ed:[[0,1],[0,2],[1,2],[0,3],[0,4],[3,4]]},
    {name:"X자 사각형",pts:[[-115,-105],[115,-105],[-115,105],[115,105]],ed:[[0,1],[1,3],[3,2],[2,0],[0,3],[1,2]]},
    {name:"일곱 다리",pts:[[-100,-125],[-100,0],[-100,125],[125,0]],ed:[[0,1,-28],[0,1,28],[1,2,-28],[1,2,28],[0,3,0],[1,3,0],[2,3,0]]}
  ];
  const degs=g=>{ const d=g.pts.map(()=>0); g.ed.forEach(e=>{ d[e[0]]++; d[e[1]]++; }); return d; };
  // 집 모양(8선) 정답 순서: 3->1->0->2->1->4->2->3->4
  const H_SOL=[3,1,0,2,1,4,2,3,4];
  // 청소차 4교차로: A(차고), B, C, D + 대각선 B-D
  const SW_POS=[[-130,-100],[130,-100],[130,100],[-130,100]], SW_NM=["A(차고)","B","C","D"];
  const SW_BASE=[[0,1,200],[1,2,200],[2,3,200],[3,0,200],[1,3,300]];
  const SW_OPTS=[
    {name:"추가 안 함",add:[],msg:"B와 D가 홀수 점(3개)이라 차고 A로 되돌아올 수 없어요."},
    {name:"B–D 한 번 더 (+300m)",add:[[1,3,300]],msg:"B와 D가 모두 짝수(4개)가 돼요! 총 1,400m로 차고까지 왕복해요."},
    {name:"A–B·A–D 한 번 더 (+400m)",add:[[0,1,200],[3,0,200]],msg:"모두 짝수가 돼 왕복할 수 있지만, 1,500m로 100m 더 길어요."},
    {name:"A–B만 한 번 더 (+200m)",add:[[0,1,200]],msg:"A가 홀수(3개)로 바뀌어 여전히 홀수 점이 둘(A, D)이라 못 돌아와요."}
  ];
  const init=()=>({step:0,kCur:0,kUsed:[],kHist:[0],view:0,kPick:1,gIdx:0,hCur:-1,hUsed:[],hHist:[],sw:1});
  const kNexts=S=>K_ED.map((e,i)=>({i,to:e[0]===S.kCur?e[1]:e[1]===S.kCur?e[0]:-1})).filter(x=>x.to>=0&&!S.kUsed.includes(x.i));
  const hEdges=GRAPHS[0].ed;
  const hFind=(u,v,used)=>hEdges.findIndex((e,i)=>!used.includes(i)&&((e[0]===u&&e[1]===v)||(e[0]===v&&e[1]===u)));
  const hNexts=S=>S.hCur<0?[]:hEdges.filter((e,i)=>!S.hUsed.includes(i)&&(e[0]===S.hCur||e[1]===S.hCur));
  return {id:"bridges",title:"한붓그리기",sub:"펜을 떼지 않고 모든 선을 한 번씩 지나는 조건을 점과 선으로 밝혀 봐요.",legend:"색과 숫자로 각 점에 모인 선의 개수(차수)를 표시했어요.",key:"한붓그리기 오일러 쾨니히스베르크 일곱 다리 그래프 차수 홀수 점",
    init,
    enter:S=>{ if(S.step===0){ S.kCur=0; S.kUsed=[]; S.kHist=[0]; } if(S.step===4){ S.hCur=-1; S.hUsed=[]; S.hHist=[]; } },
    changed:(S,k)=>{
      if(k==="hitK"){
        const nxt=kNexts(S).find(x=>x.to===S.hitK);
        if(nxt){ S.kUsed.push(nxt.i); S.kCur=nxt.to; S.kHist.push(nxt.to); }
      }
      if(k==="hitH"){
        const u=S.hitH;
        if(S.hCur<0){ S.hCur=u; S.hHist=[u]; return; }
        const ei=hFind(S.hCur,u,S.hUsed);
        if(ei>=0){ S.hUsed.push(ei); S.hCur=u; S.hHist.push(u); }
      }
    },
    acts:{
      kUndo:S=>{ if(S.kUsed.length){ S.kUsed.pop(); S.kHist.pop(); S.kCur=S.kHist.at(-1); } },
      kReset:S=>{ S.kCur=0; S.kUsed=[]; S.kHist=[0]; },
      kStart1:S=>{ S.kCur=1; S.kUsed=[]; S.kHist=[1]; },
      hUndo:S=>{ if(S.hUsed.length){ S.hUsed.pop(); S.hHist.pop(); S.hCur=S.hHist.at(-1); } else { S.hCur=-1; S.hHist=[]; } },
      hReset:S=>{ S.hCur=-1; S.hUsed=[]; S.hHist=[]; },
      hSolve:S=>{ S.hHist=[...H_SOL]; S.hCur=H_SOL.at(-1); S.hUsed=seq(8,i=>i); }
    },
    goals:[["일곱 다리 문제 체험",0],["지도를 점과 선으로",1],["홀수 점과 차수 세기",2],["가능한 도형과 불가능한 도형",3],["집 모양 한붓그리기",4],["길 청소차 경로 짜기",5],["그래프라는 생각",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["건넌 다리",`${S.kUsed.length} / 7개`,1],["지금 위치",K_NM[S.kCur],0]];
      if(s===1) return [["땅 → 점","4개",0],["다리 → 선","7개",1]];
      if(s===2){ const d=[3,5,3,3][S.kPick]; return [["고른 점",K_NM[S.kPick],0],["모인 선(차수)",`${d}개 (홀수)`,1]]; }
      if(s===3){ const ds=degs(GRAPHS[S.gIdx]), odd=ds.filter(v=>v%2).length; return [["홀수 점",odd+"개",1],["한붓그리기",odd===0||odd===2?"가능":"불가능",0]]; }
      if(s===4) return [["그린 선",`${S.hUsed.length} / 8개`,1],["남은 길",S.hCur<0?"출발점 선택":hNexts(S).length+"갈래",0]];
      if(s===5){ const opt=SW_OPTS[S.sw], ds=[2,3,2,3]; opt.add.forEach(([u,v])=>{ ds[u]++; ds[v]++; }); const odd=ds.filter(v=>v%2).length, len=1100+opt.add.reduce((a,e)=>a+e[2],0); return [["총 거리",num(len)+"m",0],["차고 왕복",odd===0?"가능!":"불가능",1]]; }
      return [["그래프 구성","점 + 선",1]];
    },
    steps:[
      {n:"일곱 다리",k:"직접 해보기",h:"다리 일곱 개를 한 번씩만 건너 봐요",legend:"이어진 다음 땅을 눌러 다리를 건너세요. 건넌 다리는 노란색이에요.",
       b:`<p>강 가운데 섬과 땅을 잇는 <b>다리 7개</b>가 있어요. 모든 다리를 <b>딱 한 번씩만</b> 건너는 길이 있을까요? 땅을 눌러 걸어 보세요.</p>`,
       c:S=>{ const nx=kNexts(S);
         return ctl('<div class="picks"><button type="button" data-act="kUndo">한 칸 뒤로</button><button type="button" data-act="kStart1">섬에서 출발</button><button type="button" data-act="kReset">처음으로</button></div>')+`<p>${nx.length?`지금 <b>${K_NM[S.kCur]}</b>에 있어요. 이어진 다음 땅을 눌러 다리를 건너 보세요.`:`<b>${S.kUsed.length}개</b>에서 길이 막혔어요! 어디서 시작해도 7개를 다 못 건너요.`}</p>`; },
       r:`1736년 수학자 오일러가 이 문제를 풀었어요. 지도를 직접 헤매지 않고, 꼭 필요한 정보만 남겨 답을 찾았어요.`,
       scene:S=>{
         const river=part("pad","riv",40,0,{w:450,d:330,h:4,m:"teal"});
         const lands=K_POS.map(([x,y],i)=>part("pad","ld"+i,x,y,{w:i===1?124:116,d:74,h:12,z:4,m:S.kCur===i?"sun":"green",hit:["hitK",i]}));
         const town=part("tower","tw",K_POS[1][0]-26,K_POS[1][1]-8,{z:16,w:34,d:32,h:42,m:"white",hit:["hitK",1]});
         const walk=part("person","kw",K_POS[S.kCur][0]+18,K_POS[S.kCur][1],{z:16,w:28,d:28,h:42,m:"acc"});
         const W=K_ED.map(([u,v,off],i)=>({p:kPath(u,v,off),tone:S.kUsed.includes(i)?"sun":"road"}));
         return {B:[river,...lands,town,walk],W,L:lands.map((b,i)=>under(b,K_NM[i],{tone:S.kCur===i?"sun":"mute"})),V:[[-190,-190,0],[270,190,65]]};
       }},
      {n:"점과 선",k:"직접 해보기",h:"땅은 점으로, 다리는 선으로 바꿔요",legend:"모양을 단순하게 줄여도 이어진 관계는 똑같아요.",
       b:`<p>오일러는 땅의 넓이와 다리 길이를 다 지웠어요. 땅은 <b>점</b>으로, 다리는 <b>선</b>으로 바꾸니 문제가 한눈에 들어와요.</p>`,
       c:S=>ctl(picks("보는 모습","view",["강과 다리 지도","점과 선 (그래프)"],S.view))+`<p>${S.view?"점 4개와 선 7개만 남았어요. 이렇게 점과 선으로 나타낸 그림을 <b>그래프</b>라고 해요.":"‘점과 선’으로 바꿔 보세요. 겉모습은 사라지고 연결만 남아요."}</p>`,
       r:`문제 풀이에 쓸모없는 정보(땅 크기, 강 폭)를 덜어 내는 것을 추상화라고 해요.`,
       scene:S=>{
         const W=K_ED.map(([u,v,off])=>({p:kPath(u,v,off),tone:S.view?"acc":"road"}));
         if(!S.view){
           const river=part("pad","riv",40,0,{w:450,d:330,h:4,m:"teal"});
           const lands=K_POS.map(([x,y],i)=>part("pad","ld"+i,x,y,{w:i===1?124:116,d:74,h:12,z:4,m:"green"}));
           return {B:[river,...lands],W,L:lands.map((b,i)=>under(b,K_NM[i])),V:[[-190,-190,0],[270,190,50]]};
         }
         const B=K_POS.map(([x,y],i)=>part("play2Coin","kn"+i,x,y,{w:62,d:62,h:16,m:"acc",lbl:"ABCD"[i],fs:24}));
         return {B,W,L:B.map((b,i)=>under(b,`${"ABCD"[i]} (${K_NM[i]})`)),V:[[-190,-190,0],[270,190,50]]};
       }},
      {n:"홀수 점",k:"직접 해보기",h:"점에 모인 선의 개수를 세어 봐요",legend:"점을 눌러 그 점에 이어진 노란 선을 세어 보세요.",
       b:`<p>지나가는 점은 <b>들어오는 선과 나가는 선</b>이 둘씩 짝을 이뤄요. 그래서 시작점과 끝점을 빼면 모두 <b>짝수 개</b>여야 해요.</p>`,
       c:S=>{ const d=[3,5,3,3][S.kPick];
         return ctl(picks("살펴볼 점","kPick",["A (북쪽)","B (섬)","C (남쪽)","D (동쪽)"],S.kPick))+`<p><b>${"ABCD"[S.kPick]}</b>에 모인 선은 <b>${d}개(홀수)</b>예요. 네 점 모두 홀수 점이라 한붓그리기가 절대 안 돼요.</p>`; },
       r:`한 점에 모인 선의 개수를 <b>차수</b>라고 해요. 오일러는 차수가 홀수인 점의 개수만으로 가능 여부를 가렸어요.`,
       scene:S=>{
         const W=K_ED.map(([u,v,off])=>({p:kPath(u,v,off),tone:u===S.kPick||v===S.kPick?"sun":"mute"}));
         const B=K_POS.map(([x,y],i)=>part("play2Coin","kd"+i,x,y,{w:64,d:64,h:16,m:i===S.kPick?"sun":"bad",sel:i===S.kPick,lbl:[3,5,3,3][i],fs:26,hit:["kPick",i]}));
         return {B,W,L:B.map((b,i)=>under(b,`${"ABCD"[i]} · ${[3,5,3,3][i]}개`,{tone:i===S.kPick?"sun":"bad"})),V:[[-190,-190,0],[270,190,50]]};
       }},
      {n:"가능과 불가",k:"직접 해보기",h:"홀수 점이 0개나 2개일 때만 돼요",legend:"파란 점은 짝수 점, 노랑·빨간 점은 홀수 점이에요.",
       b:`<p>네 가지 도형의 차수를 계산해 봐요. 홀수 점이 <b>0개 또는 2개</b>면 한붓그리기가 되고, 4개 이상이면 안 돼요.</p>`,
       c:S=>{ const ds=degs(GRAPHS[S.gIdx]), odd=ds.filter(v=>v%2).length;
         return ctl(picks("도형 고르기","gIdx",GRAPHS.map(g=>g.name),S.gIdx))+`<p>홀수 점이 <b>${odd}개</b>예요. ${odd===0?"모두 짝수 점이라 <b>어디서 출발해도</b> 제자리로 돌아와요!":odd===2?"홀수 점 둘 중 <b>하나에서 출발해 다른 하나에서</b> 끝나요!":"홀수 점이 4개라 펜을 한 번은 꼭 떼어야 해요."}</p>`; },
       r:`모든 선은 양끝이 둘이라 차수의 합은 늘 짝수예요. 그래서 홀수 점의 개수는 언제나 0, 2, 4…처럼 짝수 개만 나와요.`,
       scene:S=>{
         const g=GRAPHS[S.gIdx], ds=degs(g), odd=ds.filter(v=>v%2).length;
         const B=g.pts.map(([x,y],i)=>part("play2Coin","gn"+i,x,y,{w:58,d:58,h:16,m:ds[i]%2?(odd<=2?"sun":"bad"):"acc",lbl:ds[i],fs:24}));
         const W=g.ed.map(e=>{ const [x1,y1]=g.pts[e[0]], [x2,y2]=g.pts[e[1]], off=e[2]||0; return {p:off?[[x1+off,y1,14],[(x1+x2)/2+off*1.3,(y1+y2)/2,18],[x2+off,y2,14]]:[[x1,y1,14],[x2,y2,14]],tone:"solid"}; });
         return {B,W,L:[{id:"gl",x:0,y:170,z:0,dy:22,text:odd===0?"홀수 점 0개 · 제자리 왕복 가능":odd===2?"홀수 점 2개 · 한붓그리기 가능":`홀수 점 ${odd}개 · 불가능`,tone:odd<=2?"ok":"bad"}],V:[[-190,-170,0],[190,190,50]]};
       }},
      {n:"시작과 끝",k:"직접 해보기",h:"집 모양을 한 번에 그려 보세요",legend:"점을 차례로 눌러 선 8개를 한 번씩만 지나가 보세요.",
       b:`<p>집 모양 도형은 아래쪽 <b>4번·5번 두 점만 홀수 점</b>(차수 3)이에요. 점을 눌러 8개의 선을 한 번에 그려 보세요.</p>`,
       c:S=>{ const ok=S.hUsed.length===8, stuck=S.hCur>=0&&!ok&&!hNexts(S).length;
         return ctl('<div class="picks"><button type="button" data-act="hUndo">되돌리기</button><button type="button" data-act="hSolve">완성 보기</button><button type="button" data-act="hReset">처음으로</button></div>')+`<p>${ok?"<b>8개의 선을 한 번에 완성했어요!</b> 한 홀수 점에서 시작해 다른 홀수 점에서 끝나요.":stuck?"길이 막혔어요! 짝수 점에서 시작하면 마지막 선이 남아요. 노란 홀수 점(4번이나 5번)에서 시작해 보세요.":S.hCur<0?"출발할 점을 그림에서 눌러 보세요. 노란 점이 홀수 점이에요.":"이어진 다음 점을 눌러 선을 계속 그어 보세요."}</p>`; },
       r:`홀수 점이 2개일 때는 반드시 그 둘이 시작점과 끝점이 돼요. 반대로 짝수 점에서 시작하면 중간에 막혀요.`,
       scene:S=>{
         const pts=GRAPHS[0].pts, ds=degs(GRAPHS[0]);
         const B=pts.map(([x,y],i)=>part("play2Coin","hn"+i,x,y,{w:60,d:60,h:16,m:S.hCur===i?"green":ds[i]%2?"sun":"acc",sel:S.hCur===i,lbl:i+1,fs:24,hit:["hitH",i]}));
         const W=hEdges.map(([u,v],i)=>({p:[[pts[u][0],pts[u][1],14],[pts[v][0],pts[v][1],14]],tone:S.hUsed.includes(i)?"sun":"mute"}));
         return {B,W,L:[{id:"hl",x:0,y:170,z:0,dy:22,text:S.hUsed.length===8?"한붓그리기 성공!":`그린 선 ${S.hUsed.length} / 8개`,tone:S.hUsed.length===8?"ok":"sun"}],V:[[-170,-175,0],[170,195,50]]};
       }},
      {n:"청소차 경로",k:"직접 해보기",h:"중복 길을 최소로 넣어 왕복해요",legend:"초록 점은 짝수, 빨간 점은 홀수 교차로예요.",
       b:`<p>길 청소차가 5개 골목을 모두 쓸고 <b>차고 A로 돌아오려면</b> 모든 교차로가 짝수 점이 돼야 해요. 어느 길을 한 번 더 지날까요?</p>`,
       c:S=>ctl(picks("한 번 더 지날 길","sw",SW_OPTS.map(x=>x.name),S.sw))+`<p>${SW_OPTS[S.sw].msg}</p>`,
       r:`모든 길을 빠짐없이 돌고 제자리로 돌아오는 최단 경로 찾기를 ‘중국인 우편배달부 문제’라고 불러요.`,
       scene:S=>{
         const opt=SW_OPTS[S.sw], ds=[2,3,2,3]; opt.add.forEach(([u,v])=>{ ds[u]++; ds[v]++; });
         const ok=ds.every(v=>v%2===0);
         const B=SW_POS.map(([x,y],i)=>part("play2Coin","sw"+i,x,y,{w:66,d:66,h:16,m:ds[i]%2?"bad":i===0?"sun":"green",lbl:ds[i],fs:24}));
         const W=SW_BASE.map(([u,v])=>({p:[[SW_POS[u][0],SW_POS[u][1],14],[SW_POS[v][0],SW_POS[v][1],14]],tone:"road",flow:ok?go2(1.8,"green",1):null}));
         opt.add.forEach(([u,v])=>{ const [x1,y1]=SW_POS[u],[x2,y2]=SW_POS[v]; W.push({p:[[x1,y1,18],[(x1+x2)/2+18,(y1+y2)/2-18,22],[x2,y2,18]],tone:"sun",flow:ok?go2(1.6,"sun",1):null}); });
         return {B,W,L:B.map((b,i)=>under(b,SW_NM[i],{tone:ds[i]%2?"bad":"mute"})),V:[[-190,-150,0],[190,170,50]]};
       }},
      {n:"그래프 생각",k:"개념",h:"세상의 많은 문제가 점과 선이에요",legend:"지하철, 친구 관계, 컴퓨터 연결 모두 같은 그래프로 풀어요.",
       b:`<p>오일러의 일곱 다리에서 시작된 <b>그래프</b>는 현대 수학의 핵심 도구예요. 사물을 점으로, 관계를 선으로 바꾸면 같은 방법으로 풀 수 있어요.</p>`,
       r:`지하철 노선도가 실제 지리보다 연결 순서를 반듯하게 그리는 이유도, 길 찾기에선 그래프 구조가 핵심이기 때문이에요.`,
       scene:()=>{
         const n1=[[-250,-70],[-250,70],[-150,0]].map(([x,y],i)=>part("play2Coin","g1_"+i,x,y,{w:44,d:44,h:14,m:"sun",lbl:i+1,fs:18}));
         const n2=[[0,-75],[-55,55],[55,55]].map(([x,y],i)=>part("person","g2_"+i,x,y,{w:32,d:32,h:46,m:["acc","green","violet"][i]}));
         const n3=[[170,-70],[270,-70],[220,65]].map(([x,y],i)=>part("server","g3_"+i,x,y,{w:50,d:44,h:58,n:2,m:"acc"}));
         const W=[
           {p:[[-250,-70,12],[-250,70,12],[-150,0,12],[-250,-70,12]],tone:"sun"},
           {p:[[0,-75,12],[-55,55,12],[55,55,12],[0,-75,12]],tone:"acc"},
           {p:[[170,-70,12],[270,-70,12],[220,65,12],[170,-70,12]],tone:"road",flow:go2(2,"sun",1)}
         ];
         return {B:[...n1,...n2,...n3],W,L:[{id:"t1",x:-215,y:125,z:0,dy:20,text:"지하철 노선",tone:"sun"},{id:"t2",x:0,y:125,z:0,dy:20,text:"친구 관계",tone:"ok"},{id:"t3",x:220,y:125,z:0,dy:20,text:"컴퓨터 망",tone:"mute"}],V:[[-290,-120,0],[310,150,70]]};
       }}
    ]};
})();
