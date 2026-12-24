"use strict";
/* ═════════ 1장 지킬 것과 기본 습관 ═════════ */

/* ───────── 1장 전용 부품 (자물쇠·열쇠·금고) ───────── */
{
  // 자물쇠: open(열림), m(재질), st(ok|busy|bad|off), text(앞면 글자)
  ART.sec1Lock=(w,d,h,o)=>{
    const m=mat(o,"sun"), bh=h*.6, open=!!o.open, dz=open?h*.16:0, rx=open?w*.1:0;
    const arch=[[w*.24,d*.5,bh+dz],[w*.24,d*.5,h*.82+dz],[w*.34,d*.5,h*.98+dz],[w*.66+rx,d*.5,h*.98+dz],[w*.76+rx,d*.5,h*.82+dz],[w*.76+rx,d*.5,open?bh+dz*.3:bh]];
    let s=line(arch,"var(--outline)",10.5)+line(arch,"#cfd8e3",6.2)+line(arch.slice(1,4),"#ffffff",1.6);
    s+=cube(0,0,0,w,d,bh,m)+onF(w*.09,bh*.1,w*.82,bh*.8,d,"rgba(255,255,255,.22)",'class="k"')+onR(d*.14,bh*.14,d*.72,bh*.72,w,"rgba(0,0,0,.1)");
    if(o.text) s+=word(o.text,"F",w/2,d,bh*.5,o.fs||15,m===MAT.sun||m===MAT.off||m===MAT.white?"#1c2940":"#fff");
    else{
      const [kx,ky]=P(w*.5,d,bh*.58);
      s+=`<circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="${(w*.09).toFixed(1)}" style="fill:#1c2940"/>`+onF(w*.45,bh*.24,w*.1,bh*.3,d,"#1c2940");
    }
    if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,bh*.55,36,"#ff6b57",4.2);
    return s;
  };
  SIZE.sec1Lock=[72,46,94];

  // 열쇠 / 보안 키: usb(1이면 USB 보안 키), teeth(이빨 수 1~4), m(재질), st(상태)
  ART.sec1Key=(w,d,h,o)=>{
    if(o.usb){
      const m=mat(o,"navy");
      let s=cube(0,d*.14,h*.12,w*.66,d*.72,h*.72,m)+cube(w*.66,d*.26,h*.24,w*.32,d*.48,h*.46,MAT.steel);
      s+=onT(w*.72,d*.34,w*.18,d*.1,h*.7,"#eeb04a")+onT(w*.72,d*.54,w*.18,d*.1,h*.7,"#eeb04a");
      s+=disc(w*.34,d*.5,h*.84,w*.13,o.st==="bad"?LED.bad:o.st==="ok"?LED.ok:"#eeb04a");
      s+=onF(w*.1,h*.36,w*.14,h*.22,d*.86,LED[o.st||"ok"]);
      if(o.text) s+=word(o.text,"F",w*.44,d*.86,h*.48,o.fs||13,"#fff");
      return s;
    }
    const m=mat(o,"sun"), n=Math.max(1,Math.min(4,o.teeth||3));
    let s=cube(0,d*.22,h*.08,w*.36,d*.56,h*.84,m)+onF(w*.09,h*.32,w*.14,h*.34,d*.78,"#24304a");
    s+=cube(w*.36,d*.36,h*.42,w*.62,d*.28,h*.24,m);
    for(let i=0;i<n;i++) s+=cube(w*(.48+i*.13),d*.36,h*(i%2?.14:.2),w*.09,d*.28,h*(i%2?.28:.22),m);
    if(o.text) s+=word(o.text,"T",w*.18,d*.5,h*.92,o.fs||12,"#1c2940");
    return s;
  };
  SIZE.sec1Key=[96,36,44];

  // 금고: open(문 열림), dial(다이얼 각도 0~6), m(재질), st(ok|busy|bad|off), text(라벨)
  ART.sec1Vault=(w,d,h,o)=>{
    const m=mat(o,"navy"), open=!!o.open, st=o.st||"ok";
    let s=cube(0,0,0,w,d,h,m)+onT(w*.09,d*.09,w*.82,d*.82,h,"rgba(255,255,255,.16)");
    s+=onF(w*.09,h*.1,w*.82,h*.8,d,"#192338",'class="k"');
    if(open){
      s+=onF(w*.14,h*.14,w*.72,h*.72,d,"#0f172a");
      s+=onF(w*.18,h*.48,w*.64,h*.05,d,"#475569")+onF(w*.22,h*.55,w*.22,h*.16,d,"#eeb04a")+onF(w*.48,h*.55,w*.24,h*.16,d,"#7cc4ff")+onF(w*.24,h*.22,w*.48,h*.18,d,"#a8dcb6");
      s+=cube(0,d,h*.1,9,32,h*.8,MAT.steel);
    }else{
      s+=onF(w*.14,h*.14,w*.72,h*.72,d,st==="bad"?"#6a2b25":st==="off"?"#9ca3af":"#cfd8e3");
      s+=cube(w*.06,d,h*.22,w*.08,6,h*.14,MAT.steel)+cube(w*.06,d,h*.64,w*.08,6,h*.14,MAT.steel);
      const [cx,cy]=P(w*.52,d,h*.48), r=Math.min(w,h)*.18, a0=o.dial||0;
      s+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" style="fill:#24304a;stroke:#fff;stroke-width:2"/>`;
      for(let i=0;i<3;i++){ const a=a0+i*2.094; s+=`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx+Math.cos(a)*r*.82).toFixed(1)}" y2="${(cy+Math.sin(a)*r*.82).toFixed(1)}" style="stroke:#eeb04a;stroke-width:2.6;stroke-linecap:round"/>`; }
      const [lx,ly]=P(w*.78,d,h*.76);
      s+=`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.6" style="fill:${LED[st]}"/>`;
    }
    if(o.text) s+=word(o.text,"T",w/2,d/2,h,o.fs||14,m===MAT.sun||m===MAT.white||m===MAT.off?"#1c2940":"#fff");
    if(st==="bad") s+=ico("x","S",w*.5,d*.55,h*.52,40,"#ff6b57",4.3);
    return s;
  };
  SIZE.sec1Vault=[94,82,104];
}

/* ───────── 기존 KEEP["password"]에 2단계 이어 붙이기 (총 8단계) ───────── */
{
  const WORDS=["파랑","구름","주전자","자전거","단추"], BASE=4000, RATE=1e6;
  const comb=n=>Math.pow(BASE,n);
  const fmtC=v=>{ const f=(x,u)=>(x>=100?num(x):String(Math.round(x*10)/10))+u; return v>=1e16?f(v/1e16,"경"):big(v); };
  const fmtT=sec=>sec<1?Math.round(sec*1000)+"밀리초":sec<60?num1(sec)+"초":sec<3600?num1(sec/60)+"분":sec<86400?num1(sec/3600)+"시간":sec<365*86400?num1(sec/86400)+"일":sec<1e4*365*86400?num(sec/(365*86400))+"년":big(sec/(365*86400))+"년";
  const SITES=["별빛메일","하늘장터","파란은행","구름단추"];
  more(KEEP["password"],{
    init:{pwW:3,reuse:0,leak:1},
    goals:[["긴 문장형 비밀번호",0],["같은 비밀번호 재사용의 위험",1]],
    steps:[
      {n:"문장형",k:"직접 해보기",h:"짧고 복잡한 것보다 긴 문장이 세요",legend:"단어 4,000개 목록에서 고르고, 초당 100만 번 시도하는 계산이에요.",
       b:`<p>기억하기 어려운 짧은 기호 조합보다, 상관없는 단어 몇 개를 이은 <b>문장형 비밀번호</b>가 외우기도 쉽고 훨씬 단단해요.</p>`,
       c:S=>{ const c=comb(S.pwW), t=c/RATE; return ctl(range("이어 붙일 단어 수","pwW",S.pwW,2,5,1,S.pwW+"단어","2단어","5단어"))+`<p>${WORDS.slice(0,S.pwW).join("-")} · 경우의 수 <b>${fmtC(c)}</b>가지. ${S.pwW<3?"두 단어는 몇십 초면 뚫려요.":S.pwW===3?"세 단어는 하루 가까이 걸려요.":"단어 하나만 더해도 시간이 4,000배로 뛰어요."}</p>`; },
       r:`흔한 속담이나 내 이름 대신, 서로 상관없는 단어 네다섯 개를 고르는 게 좋아요.`,
       hud:S=>[["단어 수",S.pwW+"개",0],["경우의 수",fmtC(comb(S.pwW)),1],["시도 시간",fmtT(comb(S.pwW)/RATE),1]],
       scene:S=>{
         const ts=WORDS.slice(0,S.pwW), W=row(ts.map(t=>({t,tone:S.pwW>=4?"acc":"sun"})),{x:-90,y:-15,gap:10,id:"pw"});
         const lk=part("sec1Lock","pwlk",235,0,{m:["bad","sun","acc","green"][S.pwW-2],st:S.pwW===2?"bad":"ok",open:S.pwW===2?1:0});
         return {B:[...W,lk],L:[under(lk,fmtT(comb(S.pwW)/RATE),{tone:S.pwW===2?"bad":"ok"})],W:[{p:[[W.at(-1).x+W.at(-1).w+10,12,2],[lk.x-10,0,2]],tone:"road",arrow:1}]};
       }},
      {n:"재사용",k:"직접 해보기",h:"같은 비밀번호를 여러 곳에 쓰면요?",legend:"회사와 서비스 이름은 만든 예시예요.",
       b:`<p>한 사이트의 회원 정보가 새면, 그 비밀번호로 다른 곳에도 로그인해 볼 수 있어요. 그래서 <b>사이트마다 다르게</b> 써야 해요.</p>`,
       c:S=>ctl(picks("비밀번호 방식","reuse",["모두 같은 비밀번호","사이트마다 다르게"],S.reuse)+picks("정보가 샌 곳","leak",["하늘장터","구름단추"],S.leak))+`<p>${S.reuse?`${SITES[S.leak?3:1]}만 위험하고 나머지 <b>3곳은 안전</b>해요.`:"같은 비밀번호를 쓴 <b>4곳 모두</b> 위험해져요."}</p>`,
       r:`한 곳에서 유출된 정보를 다른 곳에 대입해 보는 일을 크리덴셜 스터핑이라고 해요.`,
       hud:S=>[["위험해진 계정",S.reuse?"1 / 4곳":"4 / 4곳",1],["안전한 계정",S.reuse?"3곳":"0곳",0]],
       scene:S=>{
         const li=S.leak?3:1, xs=[-230,-75,80,235];
         const vs=SITES.map((nm,i)=>{ const bad=!S.reuse||i===li; return part("sec1Vault","rv"+i,xs[i],40,{w:76,d:66,h:84,m:bad?"bad":"green",st:bad?"bad":"ok",open:bad?1:0}); });
         const ks=S.reuse?SITES.map((_,i)=>part("sec1Key","rk"+i,xs[i],-120,{w:68,d:28,h:32,teeth:(i%3)+1,m:i===li?"bad":["acc","sun","green","violet"][i]})):[part("sec1Key","rk0",0,-125,{w:92,d:34,h:40,teeth:3,m:"bad"})];
         const W=S.reuse?vs.map((v,i)=>({...link(ks[i],v),flow:i===li?go2(1.4,"bad",1):null})):vs.map(v=>({...link(ks[0],v,{turn:"y"}),flow:go2(1.4,"bad",1)}));
         return {B:[...ks,...vs],L:[...vs.map((v,i)=>(i%2?under:above)(v,SITES[i]+(i===li?" (유출)":""),{tone:!S.reuse||i===li?"bad":"ok"})),...(S.reuse?[]:[above(ks[0],"같은 열쇠 1개",{tone:"bad"})])],W};
       }}
    ]
  });
}

/* ═════════ 레슨 2: 무엇을 누구에게서 지킬까 (THREAT) ═════════ */
const THREAT=(()=>{
  const ASSETS=[
    {n:"결제 계좌",art:"sec1Vault",o:{w:76,d:66,h:82,m:"sun"},sc:[5,5,4],desc:"돈이 오가는 계좌예요. 남에게 노출되거나 바뀌면 피해가 아주 커요."},
    {n:"대표 이메일",art:"mail",o:{w:66,d:28,h:48,m:"acc"},sc:[5,4,4],desc:"다른 계정의 비밀번호 재설정이 모두 오는 핵심 열쇠예요."},
    {n:"가족 사진",art:"phone",o:{w:50,d:28,h:86,icon:"photo"},sc:[3,3,5],desc:"돈으로 살 수 없어요. 사라져 못 쓰게 되면 되돌리기 어려워요."},
    {n:"공개 메모",art:"doc",o:{w:48,d:22,h:60,m:"white"},sc:[1,2,2],desc:"이미 공개된 일정이에요. 잃어도 피해가 작은 편이에요."}
  ];
  const LOSS=["남에게 보임","내용이 바뀜","사라져 못 씀"];
  const RISKS=[
    {n:"약한 비밀번호",lik:4,imp:5,art:"sec1Lock",m:"bad"},
    {n:"휴대폰 분실",lik:3,imp:4,art:"phone",m:"sun"},
    {n:"우연한 정전",lik:1,imp:2,art:"breaker",m:"navy"}
  ];
  const RISK_SUM=RISKS.reduce((a,r)=>a+r.lik*r.imp,0);
  const BAL=[
    {n:"잠금 없음",risk:90,cost:5,txt:"편하지만 누구나 바로 열 수 있어요. 소중한 것에는 위험해요."},
    {n:"적당한 잠금",risk:20,cost:30,txt:"위험을 크게 줄이면서도 매일 부담 없이 지킬 수 있어요."},
    {n:"매번 5단계 확인",risk:8,cost:92,txt:"너무 불편해서 결국 잠금을 끄거나 쉬운 길을 찾게 돼요."}
  ];
  const PLACES=[
    {n:"우리 가족",keep:"가족 사진·금융 계좌",warn:"사칭 문자·계정 탈취",first:"대표 이메일 2단계 인증과 사진 백업"},
    {n:"달빛학교 동아리",keep:"공유 문서·행사 계정",warn:"졸업생 권한 남음·비번 공유",first:"개인 계정 분리와 학기별 권한 정리"},
    {n:"햇살카페 가게",keep:"결제 단말·고객 예약",warn:"공용 와이파이·화면 방치",first:"자동 잠금과 손님용 와이파이 분리"}
  ];
  const maskCnt=m=>[0,1,2,3].filter(i=>m&(1<<i)).length;
  return {
    id:"threat",title:"무엇을 누구에게서 지킬까",sub:"지킬 것을 먼저 적고, 크고 잦은 위험부터 막아요.",legend:EX,
    key:"위협 모델 자산 영향도 위험도 약한 고리 보안 균형",
    init:()=>({step:0,mask:3,asset:0,loss:0,blk:0,locks:[3,1,1],pts:4,bal:1,place:0}),
    enter:S=>{ if(S.step===3){ S.locks=[3,1,1]; S.pts=4; } },
    acts:{
      t0:S=>{ S.mask^=1; }, t1:S=>{ S.mask^=2; }, t2:S=>{ S.mask^=4; }, t3:S=>{ S.mask^=8; },
      inc0:S=>{ if(S.pts>0&&S.locks[0]<5){ S.locks[0]++; S.pts--; } },
      inc1:S=>{ if(S.pts>0&&S.locks[1]<5){ S.locks[1]++; S.pts--; } },
      inc2:S=>{ if(S.pts>0&&S.locks[2]<5){ S.locks[2]++; S.pts--; } },
      rstL:S=>{ S.locks=[1,1,1]; S.pts=6; }
    },
    goals:[["지킬 자산 목록 만들기",0],["가능성과 피해로 순서 정하기",2],["가장 약한 고리 찾기",3],["비용과 보안의 균형",4]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["고른 자산",maskCnt(S.mask)+" / 4개",1]];
      if(s===1){ const v=ASSETS[S.asset].sc[S.loss]; return [["영향도",v+" / 5점",1],["우선도",v>=4?"최우선":v>=3?"중요":"보통",0]]; }
      if(s===2){ const cut=RISKS[S.blk].lik*RISKS[S.blk].imp; return [["남은 위험",(RISK_SUM-cut)+" / "+RISK_SUM,1],["줄인 비율",pct(cut/RISK_SUM),1]]; }
      if(s===3) return [["전체 단단함",Math.min(...S.locks)+" / 5",1],["남은 점수",S.pts+"점",0]];
      if(s===4) return [["남은 위험",["높음","낮음","아주 낮음"][S.bal],1],["매일 수고",["0초","10초","3분"][S.bal],0]];
      if(s===5) return [["장소",PLACES[S.place].n,0],["먼저 지킬 것",PLACES[S.place].keep,1]];
      return [["출발 순서","4단계",1],["첫걸음","지킬 것 적기",0]];
    },
    steps:[
      {n:"자산 목록",k:"직접 해보기",h:"먼저 내 소중한 것부터 적어요",
       b:`<p>집 문단속을 하려면 무엇이 귀한지부터 알아야 해요. 보안에서 지켜야 할 대상을 <b>자산</b>이라고 해요. 지킬 항목을 눌러 담아 보세요.</p>`,
       c:S=>ctl(`<div class="lb">지킬 자산 고르기</div><div class="picks">${ASSETS.map((a,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!(S.mask&(1<<i))}">${a.n}</button>`).join("")}</div>`)+`<p>${maskCnt(S.mask)===0?"하나 이상 골라 금고 구역에 담아 보세요.":maskCnt(S.mask)===4?"모두 골랐어요. 다음 단계에서 어느 것이 더 아픈지 점수를 매겨 봐요.":`${maskCnt(S.mask)}개를 담았어요. 돈과 계정은 물론, 추억이 담긴 사진도 자산이에요.`}</p>`,
       r:`무엇을 지킬지 적지 않으면 정작 중요한 계정은 비워 두고 엉뚱한 곳만 꾸미기 쉬워요.`,
       scene:S=>{
         const pad=part("pad","zone",115,0,{w:270,d:210,h:10,text:"지킬 자산"});
         const B=[pad], L=[];
         ASSETS.forEach((a,i)=>{
           const on=!!(S.mask&(1<<i));
           const cx=on?(i%2?180:50):-220+(i%2)*105, cy=on?(i<2?-55:55):(i<2?-75:75);
           const b=part(a.art,"as"+i,cx,cy,{...a.o,z:on?10:0,m:on?(a.o.m||"sun"):"off",st:on?"ok":"off"});
           B.push(b); L.push((i<2?above:under)(b,a.n,{tone:on?"sun":"mute"}));
         });
         return {B,L,V:[[-260,-120,0],[260,130,0]]};
       }},
      {n:"피해 점수",k:"직접 해보기",h:"잃으면 얼마나 아플까요?",
       b:`<p>같은 자산이라도 남에게 보일 때, 바뀔 때, 사라질 때 아픈 정도가 달라요. 점수를 비교해 봐요.</p>`,
       c:S=>{ const a=ASSETS[S.asset], v=a.sc[S.loss]; return ctl(picks("자산","asset",ASSETS.map(x=>x.n),S.asset)+picks("생긴 일","loss",LOSS,S.loss))+`<p>${a.desc} 지금 피해는 <b>${v}점</b>이에요.</p>`; },
       r:`비밀 유지(기밀성)·바뀌지 않음(무결성)·계속 씀(가용성) 세 축으로 피해를 살펴요.`,
       scene:S=>{
         const a=ASSETS[S.asset], it=part(a.art,"it",-230,0,{...a.o,m:"acc"});
         const B=a.sc.map((v,i)=>part("bar","sb"+i,-20+i*140,0,{w:64,d:58,h:16+v*32,m:i===S.loss?(v>=4?"bad":"sun"):"navy",grow:1,delay:i*40}));
         return {B:[it,...B],L:[under(it,a.n),...B.map((b,i)=>(i===1?under:above)(b,`${["보임","바뀜","못 씀"][i]} ${a.sc[i]}점`,{tone:i===S.loss?(a.sc[i]>=4?"bad":"sun"):"mute"}))],V:[[260,0,190]]};
       }},
      {n:"먼저 막기",k:"직접 해보기",h:"일어날 만한 큰 위험부터 막아요",legend:SIM,
       b:`<p><b>위험 점수 = 일어날 가능성 × 아픈 정도</b>예요. 시간은 한정돼 있으니, 하나만 먼저 막는다면 어느 쪽이 효과가 클까요?</p>`,
       c:S=>{ const r=RISKS[S.blk], cut=r.lik*r.imp; return ctl(picks("먼저 막을 위험","blk",RISKS.map(x=>x.n),S.blk))+`<p>${r.n}: ${r.lik} × ${r.imp} = <b>${cut}점</b>. ${S.blk===0?"가장 크고 잦은 위험이라 절반 넘게 줄었어요.":S.blk===1?"중요하지만 비밀번호 위험이 크게 남아 있어요.":"드문 일부터 막아 전체 위험은 거의 그대로예요."}</p>`; },
       r:`가능성과 피해를 곱해 순서를 정하면, 막연한 불안 대신 효과 큰 일부터 막을 수 있어요.`,
       scene:S=>{
         const xs=[-215,0,215], B=[], L=[];
         RISKS.forEach((r,i)=>{
           const sc=r.lik*r.imp, off=i===S.blk;
           const b=part("bar","rb"+i,xs[i],-45,{w:68,d:58,h:off?12:12+sc*8.5,m:off?"green":r.m,grow:1});
           const p=part(r.art,"rp"+i,xs[i],85,{w:62,d:44,h:70,m:off?"green":r.m,st:off?"ok":"busy"});
           B.push(b,p); L.push(above(b,off?"막음!":`${sc}점 (${r.lik}×${r.imp})`,{tone:off?"ok":i===0?"bad":"sun"}),under(p,r.n,{tone:off?"ok":"mute"}));
         });
         return {B,L,V:[[0,-45,195]]};
       }},
      {n:"약한 고리",k:"직접 해보기",h:"가장 약한 문으로 뚫려요",legend:SIM,
       b:`<p>현관 자물쇠를 아무리 키워도 복구 이메일이 허술하면 그쪽으로 뚫려요. 남은 점수를 나눠 <b>가장 낮은 단계</b>를 끌어올려 보세요.</p>`,
       c:S=>{ const mn=Math.min(...S.locks); return ctl(`<div class="lb">단단함 높이기 (남은 점수 ${S.pts}점)</div><div class="picks">${["비밀번호","복구 메일","기기 잠금"].map((t,i)=>`<button type="button" data-act="inc${i}">${t} +1</button>`).join("")}<button type="button" data-act="rstL">다시</button></div>`)+`<p>지금 전체 단단함은 가장 약한 고리인 <b>${mn}단계</b>예요. ${mn>=3?"세 문을 고르게 3단계 이상으로 맞췄어요!":"높은 곳만 더 올려도 전체 점수는 오르지 않아요."}</p>`; },
       r:`보안은 곱셈이나 덧셈이 아니라 가장 약한 고리 하나의 힘으로 정해지는 경우가 많아요.`,
       scene:S=>{
         const nm=["비밀번호","복구 메일","기기 잠금"], mn=Math.min(...S.locks), xs=[-220,-50,120];
         const B=S.locks.map((v,i)=>part("sec1Lock","wl"+i,xs[i],0,{w:68,d:44,h:64+v*16,m:v===mn&&mn<3?"bad":v>=3?"green":"sun",st:v===mn&&mn<3?"bad":"ok",open:v<=1?1:0,text:v+"단계"}));
         const tot=part("bar","wtot",270,0,{w:58,d:54,h:18+mn*34,m:mn>=3?"green":"bad",grow:1});
         return {B:[...B,tot],L:[...B.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:S.locks[i]===mn&&mn<3?"bad":"mute"})),above(tot,`전체 ${mn}단계`,{tone:mn>=3?"ok":"bad"})],W:[link(B[0],B[1]),link(B[1],B[2])],V:[[270,0,195]]};
       }},
      {n:"비용과 균형",k:"직접 해보기",h:"지키는 불편함과 위험의 균형",
       b:`<p>보안이 너무 불편하면 사람들이 몰래 피해 가게 돼요. 자산의 값어치에 맞춰 <b>적당한 수준</b>을 고르는 게 중요해요.</p>`,
       c:S=>ctl(picks("잠금 수준","bal",BAL.map(b=>b.n),S.bal))+table(["구분","남은 위험","매일 수고","계속 쓰기"],[["잠금 없음","높음","0초","위험"],["적당한 잠금","낮음","10초","좋음"],["5단계 확인","아주 낮음","3분","포기 쉬움"]])+`<p>${BAL[S.bal].txt}</p>`,
       scene:S=>{
         const b=BAL[S.bal], v=part("sec1Vault","bv",0,0,{m:S.bal===0?"bad":S.bal===1?"green":"acc",open:S.bal===0?1:0,st:S.bal===0?"bad":"ok"});
         const r=part("bar","br",-200,0,{w:68,d:58,h:10+b.risk*1.7,m:"bad",grow:1}), c=part("bar","bc",200,0,{w:68,d:58,h:10+b.cost*1.7,m:"sun",grow:1});
         return {B:[r,v,c],L:[above(r,`위험 ${b.risk}%`,{tone:"bad"}),under(v,b.n,{tone:S.bal===1?"ok":"sun"}),above(c,`불편 ${b.cost}%`,{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"우리 주변",k:"직접 해보기",h:"가족·학교·가게는 지킬 게 달라요",legend:"학교와 가게 이름은 만든 예시예요.",
       b:`<p>누구인지에 따라 지킬 자산과 조심할 일이 달라요. 이걸 정리한 것이 <b>위협 모델</b>이에요.</p>`,
       c:S=>{ const p=PLACES[S.place]; return ctl(picks("어디의 보안인가요?","place",PLACES.map(x=>x.n),S.place))+table(["항목","내용"],[["지킬 것",p.keep],["조심할 일",p.warn],["첫 습관",`<b>${p.first}</b>`]]); },
       r:`거창한 장비보다 내 상황에 맞는 첫 습관 하나를 지키는 게 훨씬 효과적이에요.`,
       scene:S=>{
         if(S.place===0){
           const p=part("phone","pl0",-190,0,{icon:"photo"}), l=part("laptop","pl1",0,0,{ui:"lock"}), k=part("sec1Lock","pl2",195,0,{m:"green"});
           return {B:[p,l,k],L:[under(p,"가족 사진"),above(l,"은행·이메일"),under(k,"2단계 확인")],W:[link(p,l),link(l,k)]};
         }
         if(S.place===1){
           const d=part("drawers","pl0",-185,0,{open:1}), c=part("crowd","pl1",15,0,{w:125,d:105,n:6}), k=part("sec1Key","pl2",215,0,{m:"acc",teeth:3});
           return {B:[d,c,k],L:[under(d,"동아리 자료"),above(c,"부원 계정"),under(k,"권한 정리")],W:[link(d,c),link(c,k)]};
         }
         const t=part("tower","pl0",-190,0,{w:86,d:76,h:112,m:"sun"}), v=part("sec1Vault","pl1",15,0,{m:"green"}), m=part("monitor","pl2",215,0,{icon:"lock"});
         return {B:[t,v,m],L:[under(t,"햇살카페"),above(v,"결제·예약"),under(m,"화면 자동 잠금")],W:[link(t,v),link(v,m)]};
       }},
      {n:"점검표",k:"개념",h:"한 장으로 정리하는 보안 출발선",
       b:`<p>보안은 <b>순서대로 살피는 습관</b>에서 시작해요. 오늘 바로 적어 볼 네 줄이에요.</p>`+table(["순서","스스로 묻기"],[["1. 자산","잃으면 제일 아픈 계정·파일 3개는?"],["2. 위험","가장 자주 일어날 만한 일은?"],["3. 약한 고리","그중 제일 허술한 문은 어디?"],["4. 균형","매일 지킬 수 있는 습관 하나는?"]]),
       r:`다음 레슨부터 비밀번호 보관, 두 번째 확인, 권한 나누기를 깊이 배워요.`,
       scene:()=>{
         const names=["1. 자산","2. 위험","3. 약한 고리","4. 균형"], xs=[-240,-95,50,205];
         const B=names.map((_,i)=>part("bar","ck"+i,xs[i],20,{w:68,d:58,h:34+i*32,m:i===3?"green":"acc",grow:1,delay:i*50}));
         const v=part("sec1Vault","ckv",205,20,{w:68,d:58,h:76,z:130,m:"sun"});
         return {B:[...B,v],L:B.map((b,i)=>(i%2?under:above)(b,names[i],{tone:i===3?"ok":"mute"})),V:[[205,20,215]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 비밀번호를 안전하게 보관하는 법 (HASHSTORE) ═════════ */
const HASHSTORE=(()=>{
  const toy=s=>hash("sec1|"+s).toString(16).padStart(8,"0").slice(0,6);
  const PWS=["cloud7","cloud8","Cloud7","star99"];
  const SALTS=[["k4","m9"],["p2","t7"],["r8","b3"],["w5","n1"]];
  const SPEEDS=[
    {ms:.01,lbl:"0.01ms",txt:"너무 빨라요. 100만 번 대조하는 데 <b>10초</b>밖에 안 걸려요."},
    {ms:1,lbl:"1ms",txt:"아직 빨라요. 100만 번 대조해도 <b>17분</b>이면 끝나요."},
    {ms:50,lbl:"50ms",txt:"사람은 눈치채지 못하지만, 100만 번에는 <b>14시간</b>이 걸려요."},
    {ms:200,lbl:"200ms",txt:"로그인은 0.2초로 거뜬하고, 100만 번 대조에는 <b>2.3일</b>이 걸려요."},
    {ms:500,lbl:"500ms",txt:"로그인은 반 초, 100만 번 대조에는 <b>5.8일</b>이 걸려요."}
  ];
  const fmtT=sec=>sec<60?num1(sec)+"초":sec<3600?num1(sec/60)+"분":sec<86400?num1(sec/3600)+"시간":num1(sec/86400)+"일";
  const RULES=[
    {n:"로그에 안 남기기",bad:"오류 기록에 비밀번호가 적힘",ok:"기록 전에 비밀번호를 가림",risk:"내부 노출"},
    {n:"소금+느린 해시",bad:"원문이나 빠른 해시만 저장",ok:"회원별 소금과 느린 해시 사용",risk:"대량 대조"},
    {n:"실패 횟수 제한",bad:"무한정 틀려도 계속 허용",ok:"여러 번 틀리면 잠깐 멈춤",risk:"무한 시도"},
    {n:"재설정 링크",bad:"원래 비밀번호를 메일로 보냄",ok:"짧은 기한의 새 설정 링크 발송",risk:"원문 보관"}
  ];
  return {
    id:"hashstore",title:"비밀번호를 안전하게 보관하는 법",sub:"서비스가 비밀번호를 원문 없이 안전하게 확인하는 원리예요.",legend:"설명을 위한 아주 작은 예시 해시예요. 실제 암호 알고리즘이 아니에요.",
    key:"해시 소금 솔트 느린 해시 레인보우 표 원문 저장 비밀번호 보관",
    init:()=>({step:0,plain:0,pw:0,same:0,saltMode:1,si:0,slow:3,rule:0}),
    acts:{newSalt:S=>{ S.si=(S.si+1)%SALTS.length; }},
    goals:[["원문 저장이 위험한 까닭",0],["한 방향 해시와 소금",3],["일부러 느리게 계산하기",4],["안전한 서비스의 신호",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["장부에 적힌 값",S.plain?toy("sun1234"):"sun1234",1],["원문 노출",S.plain?"막음":"그대로 보임",1]];
      if(s===1) return [["입력",PWS[S.pw],0],["예시 해시",toy(PWS[S.pw]),1]];
      if(s===2) return [["보라",toy("cloud7"),0],["민수",toy(S.same?"mint42":"cloud7"),1]];
      if(s===3){ const [a,b]=S.saltMode?SALTS[S.si]:["",""]; return [["보라 해시",toy("cloud7"+a),1],["민수 해시",toy("cloud7"+b),1]]; }
      if(s===4){ const sp=SPEEDS[S.slow]; return [["내 로그인 1회",sp.lbl,0],["100만 번 시도",fmtT(sp.ms*1e3),1]]; }
      if(s===5) return [["규칙",(S.rule+1)+" / 4",0],["막는 위험",RULES[S.rule].risk,1]];
      return [["가장 큰 경고","원래 비번 발송",1]];
    },
    steps:[
      {n:"원문 저장",k:"직접 해보기",h:"비밀번호를 그대로 적으면 안 돼요",legend:EX,
       b:`<p>회원 장부에 비밀번호를 글자 그대로 적어 두면, 장부가 새거나 안의 직원이 볼 때 <b>원래 비밀번호가 바로 들통</b>나요.</p>`,
       c:S=>ctl(picks("저장 방식","plain",["원문 그대로 저장","해시로 바꿔 저장"],S.plain))+`<p>${S.plain?`장부에는 <b>${toy("sun1234")}</b>처럼 알아볼 수 없는 값만 남아요. 장부가 새도 원문은 안 보여요.`:"장부에 <b>sun1234</b>가 그대로 적혀 있어요. 다른 사이트 비밀번호까지 위험해져요."}</p>`,
       r:`로그인할 때는 방금 입력한 값을 같은 방식으로 바꿔서 장부의 값과 같은지만 비교해요.`,
       scene:S=>{
         const u=part("laptop","hu",-230,0,{text:"sun1234",fs:15}), s=part("server","hs",0,0,{m:"acc",st:S.plain?"ok":"bad"}), d=part("db","hd",230,0,{m:S.plain?"green":"bad",text:S.plain?toy("sun1234"):"sun1234",fs:14});
         return {B:[u,s,d],L:[under(u,"입력: sun1234"),above(s,S.plain?"바꿔서 저장":"그대로 저장",{tone:S.plain?"ok":"bad"}),under(d,S.plain?"안전한 장부":"원문 노출!",{tone:S.plain?"ok":"bad"})],W:[{...link(u,s),flow:go2(1.4)},{...link(s,d),flow:go2(1.4,S.plain?"green":"bad")}]};
       }},
      {n:"작은 해시",k:"직접 해보기",h:"글자를 한 방향 지문으로 바꿔요",
       b:`<p><b>해시</b>는 입력을 정해진 길이의 엉뚱한 값으로 바꾸는 믹서기예요. 과일로 주스를 만들 수는 있어도 주스로 과일을 되돌릴 수 없어요.</p>`,
       c:S=>ctl(picks("비밀번호 고르기","pw",PWS,S.pw))+`<p><b>${PWS[S.pw]}</b> → <b>${toy(PWS[S.pw])}</b>. cloud7과 cloud8처럼 한 글자나 대소문자만 달라도 결과가 완전히 달라져요.</p>`,
       r:`실제 서비스는 한 글자만 바뀌어도 완전히 달라지고 거꾸로 되돌리기 어려운 검증된 해시를 써요.`,
       scene:S=>{
         const p=part("pack","hp",-230,0,{w:84,d:58,h:46,m:"sun",text:PWS[S.pw],fs:15}), c=part("chip","hc",0,0,{w:98,d:98,icon:"hash",m:"acc"}), d=part("doc","hd",230,0,{w:76,d:28,h:84,m:"green"});
         return {B:[p,c,d],L:[under(p,"입력 글자"),above(c,"예시 해시",{tone:"sun"}),above(d,toy(PWS[S.pw]),{tone:"ok"}),{id:"rev",x:115,y:85,z:0,dy:22,text:"거꾸로는 불가",tone:"bad"}],W:[{...link(p,c),flow:go2(1.2)},{...link(c,d),arrow:1,flow:go2(1.2,"green")},{p:[[185,68,2],[55,68,2]],tone:"cut"}]};
       }},
      {n:"같은 해시",k:"직접 해보기",h:"같은 비밀번호는 같은 값이 나와요",
       b:`<p>보라와 민수가 같은 비밀번호를 쓰면 해시도 똑같아요. 장부만 봐도 둘이 같은 걸 쓰는지 알 수 있고, 미리 만든 해시 표와 대조하기도 쉬워요.</p>`,
       c:S=>ctl(picks("민수의 비밀번호","same",["보라와 같음 (cloud7)","다른 값 (mint42)"],S.same))+`<p>${S.same?"비밀번호가 다르니 해시도 달라요. 하지만 회원이 수만 명이면 같은 비밀번호를 쓰는 사람이 꼭 생겨요.":"둘의 해시가 <b>"+toy("cloud7")+"</b>로 똑같아요! 흔한 비밀번호는 장부에서 바로 눈에 띄어요."}</p>`,
       r:`흔한 비밀번호의 해시를 미리 모아 둔 표를 막으려면 다음 단계의 소금이 꼭 필요해요.`,
       scene:S=>{
         const p1=part("person","pa",-240,-105,{m:"acc"}), p2=part("person","pb",-240,105,{m:"violet"});
         const c=part("chip","hc",-25,0,{icon:"hash",m:"navy"});
         const d1=part("doc","da",210,-105,{w:64,d:24,h:70,m:S.same?"green":"bad"}), d2=part("doc","db",210,105,{w:64,d:24,h:70,m:S.same?"green":"bad"});
         return {B:[p1,p2,c,d1,d2],L:[under(p1,"보라: cloud7"),under(p2,S.same?"민수: mint42":"민수: cloud7"),above(d1,toy("cloud7"),{tone:S.same?"ok":"bad"}),above(d2,toy(S.same?"mint42":"cloud7"),{tone:S.same?"ok":"bad"})],W:[link(p1,c,{at:-135}),link(p2,c,{at:-135}),{...link(c,d1,{at:95}),flow:go2(1.4,S.same?"green":"bad",1)},{...link(c,d2,{at:95}),flow:go2(1.4,S.same?"green":"bad",1)}]};
       }},
      {n:"소금 섞기",k:"직접 해보기",h:"회원마다 다른 소금을 한 꼬집 섞어요",
       b:`<p>둘 다 cloud7을 써도 회원마다 무작위로 만든 값인 <b>소금(솔트)</b>을 붙여 해시해요. 소금은 장부에 함께 적어 둬요.</p>`,
       c:S=>{ const [a,b]=S.saltMode?SALTS[S.si]:["",""]; return ctl(picks("소금 넣기","saltMode",["소금 없이","회원마다 다른 소금"],S.saltMode)+(S.saltMode?GAP+act("newSalt","다른 소금 뽑기",1):""))+`<p>${S.saltMode?`보라(+${a})는 <b>${toy("cloud7"+a)}</b>, 민수(+${b})는 <b>${toy("cloud7"+b)}</b>. 같은 비밀번호인데 결과가 완전히 달라졌어요!`:"소금이 없어서 둘의 해시가 여전히 똑같아요."}</p>`; },
       r:`소금은 비밀이 아니라서 장부에 같이 저장해요. 덕분에 미리 만들어 둔 해시 표가 통하지 않아요.`,
       scene:S=>{
         const [a,b]=S.saltMode?SALTS[S.si]:["",""], h1=toy("cloud7"+a), h2=toy("cloud7"+b);
         const s1=part("pack","sa",-215,-105,{w:84,d:50,h:38,m:S.saltMode?"sun":"off",text:S.saltMode?"+"+a:"없음",fs:15});
         const s2=part("pack","sb",-215,105,{w:84,d:50,h:38,m:S.saltMode?"sun":"off",text:S.saltMode?"+"+b:"없음",fs:15});
         const c=part("chip","hc",-15,0,{icon:"hash",m:"acc"});
         const d1=part("doc","da",215,-105,{w:64,d:24,h:70,m:S.saltMode?"green":"bad"}), d2=part("doc","db",215,105,{w:64,d:24,h:70,m:S.saltMode?"green":"bad"});
         return {B:[s1,s2,c,d1,d2],L:[above(s1,"보라 cloud7",{tone:"mute"}),under(s2,"민수 cloud7",{tone:"mute"}),above(d1,h1,{tone:S.saltMode?"ok":"bad"}),under(d2,h2,{tone:S.saltMode?"ok":"bad"})],W:[link(s1,c,{at:-115}),link(s2,c,{at:-115}),{...link(c,d1,{at:100}),flow:go2(1.4,S.saltMode?"green":"bad",1)},{...link(c,d2,{at:100}),flow:go2(1.4,S.saltMode?"green":"bad",1)}]};
       }},
      {n:"느리게 하기",k:"직접 해보기",h:"일부러 느리게 계산해 시간을 벌어요",legend:SIM,
       b:`<p>장부가 새면 누군가 비밀번호를 수백만 번씩 넣어 볼 수 있어요. 해시를 <b>일부러 느리게</b> 만들면 사람은 편한데 대량 시도는 아주 느려져요.</p>`,
       c:S=>{ const sp=SPEEDS[S.slow]; return ctl(range("한 번 계산 시간","slow",S.slow,0,4,1,sp.lbl,"0.01ms","500ms"))+`<p>${sp.txt}</p>`; },
       r:`비밀번호 전용 해시는 계산을 수만 번 반복하거나 메모리를 많이 쓰게 해 대량 대조를 늦춰요.`,
       scene:S=>{
         const sp=SPEEDS[S.slow], ck=part("clock","hck",-210,0,{t:(S.slow+1)/5.4,w:88,d:88,h:104,st:S.slow<2?"bad":"ok"});
         const b1=part("bar","hb1",0,0,{w:68,d:58,h:12+S.slow*6,m:"acc",grow:1});
         const b2=part("bar","hb2",210,0,{w:74,d:60,h:16+Math.log10(sp.ms*1e3)*38,m:S.slow>=3?"green":S.slow===2?"sun":"bad",grow:1});
         return {B:[ck,b1,b2],L:[under(ck,"해시 1회 "+sp.lbl),under(b1,"내 로그인 1회",{tone:"mute"}),under(b2,`100만 회: ${fmtT(sp.ms*1e3)}`,{tone:S.slow>=3?"ok":"bad"})],V:[[210,0,235]]};
       }},
      {n:"서비스의 일",k:"직접 해보기",h:"서비스 쪽이 지킬 네 가지 약속",legend:EX,
       b:`<p>비밀번호를 안전하게 지키는 일은 사용자만의 몫이 아니에요. 서비스를 만드는 쪽도 네 가지를 함께 지켜야 해요.</p>`,
       c:S=>{ const r=RULES[S.rule]; return ctl(picks("지킬 약속","rule",RULES.map(x=>x.n),S.rule))+`<p><b>나쁜 예:</b> ${r.bad}<br><b>좋은 예:</b> ${r.ok}</p>`; },
       r:`만드는 쪽의 구체적인 입력 검사와 비밀 관리 습관은 4장 ‘만드는 쪽의 방어’에서 더 다뤄요.`,
       scene:S=>{
         const s=part("server","rs",-180,0,{m:S.rule===0?"sun":"acc"}), v=part("sec1Vault","rv",30,-95,{w:82,d:70,h:88,m:S.rule===1?"green":"navy"});
         const br=part("breaker","rbr",30,105,{open:S.rule===2?2:0}), ml=part("mail","rml",235,0,{w:62,d:26,h:46,m:S.rule===3?"sun":"white"});
         return {B:[s,v,br,ml],L:[under(s,"기록 가리기",{tone:S.rule===0?"sun":"mute"}),above(v,"소금+느린 해시",{tone:S.rule===1?"ok":"mute"}),under(br,"실패 제한",{tone:S.rule===2?"sun":"mute"}),above(ml,"재설정 링크",{tone:S.rule===3?"sun":"mute"})],W:[link(s,v,{at:-75}),link(s,br,{at:-75}),link(v,ml,{at:140})]};
       }},
      {n:"확인 신호",k:"개념",h:"내가 겉에서 확인할 수 있는 신호",legend:EX,
       b:`<p>서버 안 코드는 볼 수 없지만, 서비스가 행동하는 모습을 보면 보관 수준을 짐작할 수 있어요.</p>`+table(["살펴볼 곳","좋은 신호","조심할 신호"],[["비번 찾기","<b>새로 설정</b> 링크","원래 비번을 알려 줌"],["길이 규칙","긴 문장 허용","8자 이하로 막음"],["추가 보호","2단계 인증 지원","지원 없음"]]),
       r:`원래 비밀번호를 그대로 메일로 보내 주는 곳은 원문을 저장하고 있을 가능성이 커요. 다른 곳과 다른 비밀번호를 쓰세요.`,
       scene:()=>{
         const l=part("laptop","cl",-210,0,{ui:"lock"}), ok=part("sec1Lock","cok",20,-85,{m:"green",text:"재설정"}), bd=part("mail","cbd",20,95,{w:64,d:28,h:46,m:"bad"}), v=part("sec1Vault","cv",225,0,{m:"acc"});
         return {B:[l,ok,bd,v],L:[under(l,"비밀번호 찾기"),above(ok,"새로 정하기 (안전)",{tone:"ok"}),under(bd,"원문 발송 (위험!)",{tone:"bad"}),above(v,"안전한 서비스")],W:[{...link(l,ok,{at:-95}),flow:go2(1.4,"green",1)},{...link(l,bd,{at:-95}),tone:"cut"},link(ok,v,{at:125})]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 두 번째 확인 (MFA) ═════════ */
const MFA=(()=>{
  const COMBOS=[
    {n:"비밀번호만",f:[1,0,0],txt:"하나뿐이라 비밀번호가 새면 바로 열려요."},
    {n:"비밀번호 + 보안 질문",f:[2,0,0],txt:"둘 다 ‘알고 있는 것’이에요. 종류가 같아 두 겹 인증이 아니에요."},
    {n:"비밀번호 + 인증 앱",f:[1,1,0],txt:"알고 있는 것과 가진 것을 묶었어요. 진짜 <b>2단계 인증</b>이에요!"},
    {n:"비밀번호 + 지문",f:[1,0,1],txt:"알고 있는 것과 나인 것을 묶었어요. 서로 다른 두 종류예요."}
  ];
  const M2=[
    {n:"없음",p:1,mul:1},
    {n:"문자(SMS)",p:.1,mul:10},
    {n:"인증 앱",p:.01,mul:100},
    {n:"보안 키",p:.001,mul:1000}
  ];
  const METHS=[
    {n:"문자(SMS)",easy:"쉬움",phish:"약함",txt:"따로 깔지 않아도 돼 편해요. 하지만 문자 가로채기나 가짜 사이트 입력에 약해요."},
    {n:"인증 앱(OTP)",easy:"보통",phish:"보통",txt:"통신망 없이 기기에서 30초마다 숫자를 만들어요. 문자보다 훨씬 안전해요."},
    {n:"보안 키",easy:"약간 번거로움",phish:"아주 강함",txt:"등록한 공식 사이트 주소가 맞을 때만 답해요. 가짜 사이트에 가장 강해요."}
  ];
  const SPOTS=[
    {n:"휴대폰 사진첩",ok:0,txt:"휴대폰을 잃어버리면 복구 코드도 함께 사라져요."},
    {n:"이메일 임시함",ok:0,txt:"메일 계정이 잠기면 꺼낼 수 없고, 메일이 뚫리면 코드도 보여요."},
    {n:"종이에 적어 집 서랍",ok:1,txt:"기기와 떨어져 있어 안전해요. 잃어버렸을 때 바로 꺼내 쓸 수 있어요."}
  ];
  const fmtP=p=>p>=1?p.toFixed(0)+"%":p>=.1?p.toFixed(1)+"%":p>=.01?p.toFixed(2)+"%":p.toFixed(3)+"%";
  return {
    id:"mfa",title:"두 번째 확인",sub:"비밀번호가 새도 두 번째 자물쇠가 계정을 지켜 줘요.",legend:EX,
    key:"2단계 인증 다중 인증 MFA OTP 보안 키 생체 인증 복구 코드",
    init:()=>({step:0,combo:2,p1:20,m2:2,meth:1,bio:1,bk:1,spot:2}),
    goals:[["세 가지 본인 확인 재료",0],["두 겹이 만드는 안전 차이",1],["문자·앱·보안 키 비교",2],["분실 대비와 먼저 켤 계정",4]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const k=COMBOS[S.combo].f.filter(Boolean).length; return [["서로 다른 종류",k+"종",1],["2단계 인증",k>=2?"맞아요":"부족해요",1]]; }
      if(s===1){ const c=S.p1*M2[S.m2].p; return [["한 겹 위험",S.p1+"%",0],["두 겹 위험",fmtP(c),1],["안전해짐",M2[S.m2].mul+"배",1]]; }
      if(s===2) return [["수단",METHS[S.meth].n,0],["가짜 사이트 방어",METHS[S.meth].phish,1]];
      if(s===3) return [["생체 정보 위치",S.bio?"내 기기 안":"외부 서버",1],["변경 가능","평생 불가",0]];
      if(s===4) return [["휴대폰 상태","분실",0],["계정 복구",S.bk?"가능해요":"막혔어요",1]];
      if(s===5) return [["보관 점수",SPOTS[S.spot].ok?"좋아요":"위험해요",1]];
      return [["1순위 계정","대표 이메일",1]];
    },
    steps:[
      {n:"세 가지 열쇠",k:"직접 해보기",h:"나를 증명하는 세 가지 재료",
       b:`<p>본인 확인은 <b>알고 있는 것</b>(비밀번호), <b>가진 것</b>(기기·키), <b>나인 것</b>(지문·얼굴) 셋으로 나눠요. 서로 다른 둘을 묶으면 <b>다중 인증(MFA)</b>이에요.</p>`,
       c:S=>{ const c=COMBOS[S.combo]; return ctl(picks("확인 조합","combo",COMBOS.map(x=>x.n),S.combo))+`<p>${c.txt}</p>`; },
       r:`질문 두 개를 묻는 건 둘 다 ‘알고 있는 것’이라 한 종류만 확인하는 셈이에요.`,
       scene:S=>{
         const f=COMBOS[S.combo].f, k=f.filter(Boolean).length;
         const a=part("chip","fa",-220,-115,{w:76,d:76,icon:"key",m:f[0]?"sun":"off",st:f[0]?"ok":"off"});
         const b=part("phone","fb",-220,0,{icon:"lock",m:f[1]?"acc":"off",st:f[1]?"ok":"off"});
         const c=part("person","fc",-220,115,{h:56,m:f[2]?"green":"off"});
         const lk=part("sec1Lock","flk",175,0,{w:86,d:54,h:106,m:k>=2?"green":"sun",text:k>=2?"2종 통과":"1종만"});
         return {B:[a,b,c,lk],L:[above(a,"알고 있는 것",{tone:f[0]?"sun":"mute"}),under(b,"가진 것",{tone:f[1]?"sun":"mute"}),under(c,"나인 것",{tone:f[2]?"ok":"mute"}),above(lk,k>=2?"진짜 2단계 인증":"한 종류뿐",{tone:k>=2?"ok":"bad"})],W:[a,b,c].map((x,i)=>({...link(x,lk,{at:-20}),tone:f[i]?"road":"cut",flow:f[i]?go2(1.4,k>=2?"green":"sun",1):null}))};
       }},
      {n:"두 겹의 힘",k:"직접 해보기",h:"한 겹이 뚫려도 두 번째가 막아요",legend:"두 겹의 효과를 곱셈으로 보여 주는 예시 계산이에요.",
       b:`<p>비밀번호가 뚫려도 두 번째 확인까지 함께 넘어야 열려요. 두 위험을 곱하면 전체 위험이 크게 줄어요.</p>`,
       c:S=>{ const m=M2[S.m2], c=S.p1*m.p; return ctl(range("비밀번호가 뚫릴 위험","p1",S.p1,5,50,5,S.p1+"%","5%","50%")+picks("두 번째 확인","m2",M2.map(x=>x.n),S.m2))+`<p>한 겹이면 <b>${S.p1}%</b>, 두 겹이면 <b>${fmtP(c)}</b>. ${S.m2?`위험이 <b>${m.mul}배</b> 줄었어요.`:"두 번째 문을 켜서 차이를 보세요."}</p>`; },
       r:`완벽한 자물쇠 하나를 찾기보다, 성격이 다른 자물쇠 두 개를 거는 쪽이 훨씬 현실적이에요.`,
       scene:S=>{
         const m=M2[S.m2], c=S.p1*m.p;
         const l1=part("sec1Lock","ml1",-230,0,{m:"sun",open:1,text:"1겹"});
         const l2=part("sec1Lock","ml2",-60,0,{m:S.m2?"green":"off",st:S.m2?"ok":"off",open:!S.m2,text:"2겹"});
         const b1=part("bar","mb1",115,0,{w:60,d:54,h:12+S.p1*3,m:"bad",grow:1});
         const b2=part("bar","mb2",245,0,{w:60,d:54,h:Math.max(6,c*3),m:S.m2?"green":"bad",grow:1});
         return {B:[l1,l2,b1,b2],L:[under(l1,"비밀번호"),under(l2,m.n),above(b1,`한 겹 ${S.p1}%`,{tone:"bad"}),above(b2,`두 겹 ${fmtP(c)}`,{tone:S.m2?"ok":"bad"})],W:[link(l1,l2)],V:[[245,0,185]]};
       }},
      {n:"수단 비교",k:"직접 해보기",h:"문자·인증 앱·보안 키 비교하기",
       b:`<p>두 번째 확인에도 여러 방법이 있어요. 쓰기 편한 정도와 가짜 사이트를 막는 힘이 서로 달라요.</p>`,
       c:S=>{ const m=METHS[S.meth]; return ctl(picks("방법 고르기","meth",METHS.map(x=>x.n),S.meth))+`<p>${m.txt}</p>`; },
       r:`문자만 지원하면 문자라도 켜는 게 안 켜는 것보다 낫지만, 가능하면 인증 앱이나 보안 키·패스키를 써요.`,
       scene:S=>{
         const dev=S.meth===0?part("phone","mdv",-190,0,{icon:"mail",c:"#ef7a68"}):S.meth===1?part("phone","mdv",-190,0,{text:"482910",fs:13}):part("sec1Key","mdv",-190,0,{usb:1,st:"ok",m:"acc"});
         const lp=part("laptop","mlp",30,0,{ui:S.meth===2?"lock":"web"});
         const lk=part("sec1Lock","mlk",230,0,{m:S.meth===2?"green":S.meth===1?"acc":"sun",text:METHS[S.meth].phish});
         return {B:[dev,lp,lk],L:[under(dev,METHS[S.meth].n),above(lp,S.meth===2?"사이트 주소 자동 확인":"코드 입력"),under(lk,"가짜 방어: "+METHS[S.meth].phish,{tone:S.meth===2?"ok":"sun"})],W:[{...link(dev,lp),flow:go2(1.3)},{...link(lp,lk),flow:go2(1.3,S.meth===2?"green":"sun")}]};
       }},
      {n:"생체 정보",k:"직접 해보기",h:"지문과 얼굴은 편하지만 못 바꿔요",
       b:`<p><b>생체 인증</b>은 외울 게 없어 편하지만, 한 번 새면 비밀번호처럼 새로 바꿀 수 없어요. 그래서 보관 방식이 아주 중요해요.</p>`,
       c:S=>ctl(picks("지문 보관 방식","bio",["외부 서버에 저장","내 기기 안전 칩에만"],S.bio))+`<p>${S.bio?"지문은 내 휴대폰 안 안전 칩을 떠나지 않아요. 서버에는 ‘본인이 맞음’이라는 서명만 보내요.":"서버가 뚫리면 바꿀 수 없는 내 지문 정보까지 그대로 노출될 위험이 있어요."}</p>`,
       r:`요즘 스마트폰의 지문·얼굴 로그인과 패스키는 생체 정보를 기기 안에만 두고 밖으로 보내지 않아요.`,
       scene:S=>{
         const p=part("phone","bp",-200,0,{icon:"lock",st:S.bio?"ok":"bad"}), ch=part("chip","bch",-200,-125,{w:64,d:64,m:S.bio?"green":"off",text:"지문",fs:14});
         const s=part("server","bs",185,0,{m:S.bio?"acc":"bad",st:S.bio?"ok":"bad",icon:S.bio?"check":"eye"});
         return {B:[ch,p,s],L:[above(ch,S.bio?"기기 안에 보관":"밖으로 전송!",{tone:S.bio?"ok":"bad"}),under(p,"내 휴대폰"),under(s,S.bio?"서명만 받음":"지문 저장 위험",{tone:S.bio?"ok":"bad"})],W:[{...link(p,s),flow:go2(1.4,S.bio?"green":"bad",2)}]};
       }},
      {n:"기기 분실",k:"직접 해보기",h:"휴대폰을 잃어버리면 어떻게 들어가죠?",
       b:`<p>두 번째 확인을 켰는데 휴대폰을 잃어버리면 나도 못 들어갈 수 있어요. 그래서 <b>예비 열쇠</b>를 미리 챙겨 둬요.</p>`,
       c:S=>ctl(picks("미리 챙긴 예비 수단","bk",["아무것도 없음","복구 코드 저장","예비 보안 키 등록"],S.bk))+`<p>${["휴대폰이 사라져 계정이 잠겼어요. 복잡한 본인 확인을 거쳐야 해요.","미리 적어 둔 <b>일회용 복구 코드</b>로 들어가 새 기기를 등록해요.","서랍에 둔 <b>예비 보안 키</b>로 바로 로그인해 잃어버린 기기를 해제해요."][S.bk]}</p>`,
       r:`2단계 인증을 켜는 날, 복구 수단까지 함께 챙겨 두면 기기를 잃어도 당황하지 않아요.`,
       scene:S=>{
         const ph=part("phone","lp",-215,-95,{st:"off",icon:"x",c:"#ef7a68"});
         const bk=S.bk===0?part("pack","lbk",-215,105,{w:60,d:46,h:34,m:"off",text:"없음",fs:14}):S.bk===1?part("doc","lbk",-215,105,{w:64,d:24,h:74,m:"sun"}):part("sec1Key","lbk",-215,105,{usb:1,m:"green",st:"ok"});
         const v=part("sec1Vault","lv",175,0,{m:S.bk?"green":"bad",open:S.bk?1:0,st:S.bk?"ok":"bad"});
         return {B:[ph,bk,v],L:[above(ph,"분실한 휴대폰",{tone:"bad"}),under(bk,["예비 없음","복구 코드","예비 보안 키"][S.bk],{tone:S.bk?"ok":"mute"}),above(v,S.bk?"무사히 복구!":"계정 잠김",{tone:S.bk?"ok":"bad"})],W:[{...link(ph,v,{at:-30}),tone:"cut"},{...link(bk,v,{at:-30}),tone:S.bk?"road":"cut",flow:S.bk?go2(1.4,"green",1):null}]};
       }},
      {n:"복구 코드",k:"직접 해보기",h:"복구 코드는 어디에 보관할까요?",
       b:`<p><b>복구 코드</b>는 집 예비 열쇠와 같아요. 기기를 잃어버렸을 때 꺼내야 하니, 그 기기 밖의 안전한 곳에 둬요.</p>`,
       c:S=>{ const sp=SPOTS[S.spot]; return ctl(picks("보관 장소","spot",SPOTS.map(x=>x.n),S.spot))+`<p>${sp.txt}</p>`; },
       r:`복구 코드는 한 번 쓰면 효력이 사라져요. 다 쓰고 나면 새 코드를 다시 발급받아 적어 둬요.`,
       scene:S=>{
         const d=part("doc","cd",-220,0,{w:68,d:26,h:80,m:"sun"});
         const tg=S.spot===0?part("phone","ctg",150,0,{st:"bad",icon:"photo"}):S.spot===1?part("mail","ctg",150,0,{w:72,d:30,h:52,m:"bad"}):part("drawers","ctg",150,0,{open:2,m:"card"});
         const lk=S.spot===2?[part("sec1Lock","clk",275,0,{w:58,d:38,h:74,m:"green"})]:[];
         return {B:[d,tg,...lk],L:[under(d,"복구 코드"),above(tg,SPOTS[S.spot].n,{tone:S.spot===2?"ok":"bad"})],W:[{...link(d,tg),flow:go2(1.4,S.spot===2?"green":"bad",1)}]};
       }},
      {n:"먼저 켤 계정",k:"개념",h:"가장 중요한 세 곳부터 켜요",legend:"계정 이름은 만든 예시예요.",
       b:`<p>모든 사이트에 한꺼번에 켜려다 지치기 쉬워요. 다른 계정의 열쇠 역할을 하는 <b>핵심 세 곳</b>부터 켜요.</p>`+table(["순위","계정","먼저 켜는 까닭"],[["1순위","<b>대표 이메일</b>","비밀번호 재설정 메일이 다 여기로 와요"],["2순위","<b>은행·결제</b>","돈과 바로 이어져 피해가 커요"],["3순위","<b>클라우드·관리자</b>","사진과 다른 비밀번호가 모여 있어요"]]),
       scene:()=>{
         const m=part("mail","pm",-195,0,{w:74,d:32,h:54,m:"sun"}), lk=part("sec1Lock","plk",-195,-110,{w:58,d:38,h:74,m:"green"});
         const b=part("sec1Vault","pb",165,-95,{w:84,d:72,h:90,m:"acc"}), c=part("drawers","pc",165,105,{w:104,d:54,h:96,m:"card"});
         return {B:[lk,m,b,c],L:[above(lk,"1순위: 대표 이메일",{tone:"ok"}),above(b,"2순위: 은행·결제"),under(c,"3순위: 클라우드·관리자")],W:[link(m,b,{at:-15}),link(m,c,{at:-15})]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 비밀번호 관리하기 (MANAGER) ═════════ */
const MANAGER=(()=>{
  const ACCTS=[
    {n:"대표 이메일",w:40,h:106},
    {n:"파란은행",w:35,h:98},
    {n:"하늘장터",w:15,h:72},
    {n:"동네 게시판",w:10,h:60}
  ];
  const ALPH62="abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const SYM="!@#$%&*?-_+=";
  const genPw=(len,sym,seed)=>{ const r=rng(101+seed*37+len*13+(sym?7:0)), pool=sym?ALPH62+SYM:ALPH62; let s=""; for(let i=0;i<len;i++) s+=pool[Math.floor(r()*pool.length)]; return s; };
  const powLbl=(base,len)=>{ const e=Math.floor(len*Math.log10(base)); return `약 10<sup>${e}</sup>가지`; };
  const SHARES=[
    {n:"채팅방 전송",m:"bad",txt:"대화방 기록과 백업에 비밀번호가 그대로 남아요. 바꿔도 다시 보내야 해요."},
    {n:"공유 금고",m:"sun",txt:"허락한 가족만 암호화된 금고에서 같이 써요. 바꾸면 모두에게 바로 반영돼요."},
    {n:"계정 따로 쓰기",m:"green",txt:"가족 요금제나 초대 기능이 있다면 각자 계정을 쓰는 게 가장 안전해요."}
  ];
  const MK=[
    {n:"생일+이름",ex:"2010minsu",m:"bad",txt:"SNS나 주변 정보로 쉽게 짐작할 수 있어요. 마스터 키로는 아주 위험해요."},
    {n:"유명한 속담",ex:"가는말이고와야",m:"sun",txt:"길어 보여도 사전에 다 있는 문장이라 대조 목록에 걸리기 쉬워요."},
    {n:"엉뚱한 4단어",ex:"망고-고래-빗자루-우산",m:"green",txt:"서로 상관없는 단어 네 개를 이으면 머릿속 그림으로 외우기 쉽고 아주 단단해요."}
  ];
  const scoreOf=mask=>ACCTS.reduce((a,x,i)=>a+(mask&(1<<i)?x.w:0),0);
  const cntOf=mask=>[0,1,2,3].filter(i=>mask&(1<<i)).length;
  return {
    id:"manager",title:"비밀번호 관리하기",sub:"수십 개 비밀번호를 머리가 아니라 잠긴 금고에 맡겨요.",legend:EX,
    key:"비밀번호 관리자 마스터 비밀번호 비밀번호 생성기 공유 금고 비상 복구",
    init:()=>({step:0,sites:30,openV:1,glen:14,sym:1,seed:0,chg:0,share:1,mk:2}),
    acts:{
      gen:S=>{ S.seed++; },
      c0:S=>{ S.chg^=1; }, c1:S=>{ S.chg^=2; }, c2:S=>{ S.chg^=4; }, c3:S=>{ S.chg^=8; }
    },
    goals:[["기억의 한계와 금고 원리",1],["무작위 비밀번호 만들기",2],["중요한 계정부터 바꾸기",3],["마스터 문장과 비상 대비",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["가입한 사이트",S.sites+"곳",0],["외우기 버거운 곳",Math.max(0,S.sites-5)+"곳",1]];
      if(s===1) return [["외울 비밀번호","1개",1],["금고 상태",S.openV?"열림":"잠김",0]];
      if(s===2) return [["길이",S.glen+"자",0],["경우의 수",powLbl(S.sym?80:62,S.glen),1]];
      if(s===3) return [["바꾼 계정",cntOf(S.chg)+" / 4곳",0],["줄인 위험",scoreOf(S.chg)+"%",1]];
      if(s===4) return [["방식",SHARES[S.share].n,0],["노출 위험",["높음","낮음","없음"][S.share],1]];
      if(s===5) return [["짐작 위험",["매우 높음","높음","매우 낮음"][S.mk],1]];
      return [["회사 복구","불가",1],["대비","비상 종이·가족",0]];
    },
    steps:[
      {n:"기억의 한계",k:"직접 해보기",h:"사람 머리로 몇 개나 외울까요?",
       b:`<p>가입한 사이트가 늘어나면 서로 다른 긴 비밀번호를 머리로 다 외울 수 없어요. 보통 5개쯤 넘으면 같은 걸 돌려쓰게 돼요.</p>`,
       c:S=>ctl(range("가입한 사이트 수","sites",S.sites,5,80,5,S.sites+"곳","5곳","80곳"))+`<p>${S.sites<=5?"5곳 정도는 서로 다른 문장으로 외워 볼 만해요.":`외우기 벅찬 <b>${S.sites-5}곳</b>에 같은 비밀번호를 쓰거나 쉬운 번호를 붙이게 돼요.`}</p>`,
       r:`기억력이 나빠서 재사용하는 게 아니에요. 사람 뇌가 수십 개의 무작위 문자열을 외우도록 만들어지지 않았어요.`,
       scene:S=>{
         const p=part("person","mp",-260,0,{h:60,m:"acc"}), showN=Math.min(16,Math.ceil(S.sites/5));
         const B=seq(showN,i=>part("sec1Lock","ml"+i,-100+(i%4)*100,-120+Math.floor(i/4)*90,{w:52,d:34,h:64,m:i===0?"green":"bad",st:i===0?"ok":"bad",delay:i*18}));
         return {B:[p,...B],L:[under(p,"내 기억"),{id:"mt",x:50,y:-125,z:64,dy:-34,text:S.sites<=5?"5곳은 기억 가능":`총 ${S.sites}곳 (대부분 재사용 위험)`,tone:S.sites<=5?"ok":"bad"}],V:[[-120,-150,0],[240,170,0]]};
       }},
      {n:"금고 원리",k:"직접 해보기",h:"큰 열쇠 하나로 금고를 열어요",
       b:`<p><b>비밀번호 관리자</b>는 잠긴 금고예요. 사이트마다 제각각인 긴 비밀번호를 넣어 두고, 나는 <b>마스터 비밀번호</b> 하나만 외워요.</p>`,
       c:S=>ctl(picks("금고 상태","openV",["잠긴 상태","마스터 키로 열기"],S.openV))+`<p>${S.openV?"금고가 열렸어요. 사이트 주소를 보고 맞는 비밀번호를 자동으로 채워 줘요. 가짜 사이트에는 안 채워 줘요.":"평소엔 암호화돼 잠겨 있어요. 마스터 키 없이는 안을 볼 수 없어요."}</p>`,
       r:`운영체제나 브라우저에 기본으로 들어 있는 관리자나 전용 앱을 쓸 수 있어요.`,
       scene:S=>{
         const k=part("sec1Key","mk",-240,0,{m:"sun",teeth:4}), v=part("sec1Vault","mv",-15,0,{m:S.openV?"green":"navy",open:S.openV});
         const docs=S.openV?["별빛메일","파란은행","하늘장터"].map((nm,i)=>part("doc","md"+i,220,(i-1)*105,{w:62,d:24,h:64,m:["acc","sun","green"][i]})):[];
         return {B:[k,v,...docs],L:[under(k,"마스터 키 1개"),above(v,S.openV?"금고 열림":"암호화 잠금",{tone:S.openV?"ok":"sun"}),...docs.map((d,i)=>above(d,["별빛메일","파란은행","하늘장터"][i],{tone:"mute"}))],W:[{...link(k,v),flow:S.openV?go2(1.2,"sun",1):null},...docs.map(d=>({...link(v,d,{at:105}),flow:go2(1.4,"green",1)}))]};
       }},
      {n:"새로 만들기",k:"직접 해보기",h:"관리자가 무작위로 만들어 줘요",legend:SIM,
       b:`<p>사람이 직접 지으면 뻔한 규칙이 생겨요. 관리자의 <b>비밀번호 생성기</b>가 길고 제멋대로인 글자를 뽑아 저장해요.</p>`,
       c:S=>{ const pw=genPw(S.glen,S.sym,S.seed); return ctl(range("길이","glen",S.glen,8,20,2,S.glen+"자","8자","20자")+picks("문자 종류","sym",["영문+숫자","기호 포함"],S.sym)+GAP+act("gen","새 비밀번호 뽑기",1))+`<p>만든 값: <b>${esc(pw)}</b> (${powLbl(S.sym?80:62,S.glen)}). 외울 필요 없이 금고에 바로 저장해요.</p>`; },
       scene:S=>{
         const pw=genPw(S.glen,S.sym,S.seed), ch=part("chip","gc",-210,0,{icon:"gear",m:"sun"});
         const lp=part("laptop","gl",15,0,{text:pw.slice(0,10)+(pw.length>10?"…":""),fs:13});
         const lk=part("sec1Lock","glk",225,0,{m:S.glen>=14?"green":S.glen>=10?"acc":"sun",text:S.glen+"자"});
         return {B:[ch,lp,lk],L:[under(ch,"무작위 생성기"),above(lp,"바로 금고에 저장",{tone:"ok"}),under(lk,S.glen>=14?"아주 단단함":"더 길게 권장",{tone:S.glen>=14?"ok":"sun"})],W:[{...link(ch,lp),flow:go2(1.2)},{...link(lp,lk),flow:go2(1.2,"green")}]};
       }},
      {n:"바꾸는 순서",k:"직접 해보기",h:"중요한 계정부터 천천히 바꿔요",
       b:`<p>가입한 모든 사이트를 하루에 다 바꾸려다 포기하기 쉬워요. 피해가 큰 계정부터 눌러 바꿔 보세요.</p>`,
       c:S=>{ const sc=scoreOf(S.chg); return ctl(`<div class="lb">바꾼 계정 표시하기</div><div class="picks">${ACCTS.map((a,i)=>`<button type="button" data-act="c${i}" aria-pressed="${!!(S.chg&(1<<i))}">${a.n}</button>`).join("")}</div>`)+`<p>${sc===0?"대표 이메일과 은행부터 눌러 보세요.":sc>=75?`핵심 계정만 바꿔도 전체 위험의 <b>${sc}%</b>를 줄였어요! 나머지는 로그인할 때마다 천천히 바꾸면 돼요.`:`지금까지 위험의 <b>${sc}%</b>를 줄였어요. 크기가 큰 계정부터 바꾸면 효과가 빨라요.`}</p>`; },
       r:`평소 로그인하는 김에 한두 곳씩 새 비밀번호로 갈아타면 부담 없이 끝낼 수 있어요.`,
       scene:S=>{
         const xs=[-245,-105,35,175];
         const vs=ACCTS.map((a,i)=>{ const ok=!!(S.chg&(1<<i)); return part("sec1Vault","cv"+i,xs[i],20,{w:72,d:62,h:a.h,m:ok?"green":"bad",st:ok?"ok":"bad",open:!ok}); });
         const br=part("bar","cbr",310,20,{w:50,d:48,h:10+scoreOf(S.chg)*1.6,m:"acc",grow:1});
         return {B:[...vs,br],L:[...vs.map((v,i)=>(i%2?above:under)(v,ACCTS[i].n,{tone:S.chg&(1<<i)?"ok":"bad"})),under(br,`안전 ${scoreOf(S.chg)}%`,{tone:"sun"})],V:[[310,20,190]]};
       }},
      {n:"가족과 공유",k:"직접 해보기",h:"같이 쓰는 계정은 안전하게 나눠요",
       b:`<p>가족과 집 와이파이나 구독 계정을 함께 쓸 때, 채팅방에 비밀번호를 그대로 올리면 기록에 오래 남아요.</p>`,
       c:S=>ctl(picks("나누는 방법","share",SHARES.map(x=>x.n),S.share))+`<p>${SHARES[S.share].txt}</p>`,
       r:`비밀번호를 바꿨을 때도 공유 금고를 쓰면 가족 모두에게 자동으로 새 비밀번호가 채워져요.`,
       scene:S=>{
         const p1=part("person","sp1",-230,-80,{m:"acc"}), p2=part("person","sp2",-230,90,{m:"violet"});
         if(S.share===0){
           const ph=part("phone","sph",80,0,{st:"bad",icon:"chat",c:"#ef7a68"});
           return {B:[p1,p2,ph],L:[above(p1,"나"),under(p2,"가족"),above(ph,"채팅 기록에 평생 남음",{tone:"bad"})],W:[{...link(p1,ph,{at:-70}),flow:go2(1.4,"bad",1)},{...link(p2,ph,{at:-70}),flow:go2(1.4,"bad",1)}]};
         }
         if(S.share===1){
           const v=part("sec1Vault","sv",100,0,{m:"sun",open:1});
           return {B:[p1,p2,v],L:[above(p1,"나"),under(p2,"가족"),above(v,"암호화 공유 금고",{tone:"ok"})],W:[{...link(p1,v,{at:-60}),flow:go2(1.4,"green",1)},{...link(p2,v,{at:-60}),flow:go2(1.4,"green",1)}]};
         }
         const v1=part("sec1Vault","sv1",110,-80,{w:82,d:70,h:88,m:"green"}), v2=part("sec1Vault","sv2",110,90,{w:82,d:70,h:88,m:"green"});
         return {B:[p1,p2,v1,v2],L:[above(p1,"나"),under(p2,"가족"),above(v1,"내 계정",{tone:"ok"}),under(v2,"가족 계정",{tone:"ok"})],W:[link(p1,v1),link(p2,v2)]};
       }},
      {n:"마스터 문장",k:"직접 해보기",h:"딱 하나만 외울 문장을 만들어요",
       b:`<p>마스터 비밀번호는 내가 외우면서도 남이 못 맞혀야 해요. 서로 상관없는 단어 네 개를 이어 <b>나만의 문장</b>으로 만들어요.</p>`,
       c:S=>{ const k=MK[S.mk]; return ctl(picks("문장 예시","mk",MK.map(x=>x.n),S.mk))+`<p>예시: <b>${k.ex}</b><br>${k.txt}</p>`; },
       r:`다른 어떤 사이트에서도 쓰지 않는, 오직 금고 전용 문장으로 정해야 해요.`,
       scene:S=>{
         const k=MK[S.mk], t=row([{t:k.ex,w:Math.max(160,Math.ceil(textW(k.ex))+44),tone:k.m==="green"?"acc":k.m==="sun"?"sun":"bad"}],{x:-115,y:-20,id:"mk"});
         const key=part("sec1Key","mkey",175,0,{m:k.m,teeth:S.mk+1}), lk=part("sec1Lock","mlk",290,0,{w:62,d:40,h:78,m:k.m,st:S.mk===0?"bad":"ok",open:S.mk===0?1:0});
         return {B:[...t,key,lk],L:[under(key,"마스터 키",{tone:S.mk===2?"ok":S.mk===1?"sun":"bad"}),above(lk,["금방 들킴","아쉬움","아주 튼튼"][S.mk],{tone:S.mk===2?"ok":"bad"})],W:[{p:[[t[0].x+t[0].w+10,8,2],[key.x-10,0,2]],tone:"road",arrow:1},link(key,lk)]};
       }},
      {n:"잊어버리면",k:"개념",h:"마스터 비밀번호를 잊으면 못 열어요",
       b:`<p>안전한 비밀번호 관리자는 <b>회사도 내 마스터 비밀번호를 몰라요.</b> 그래서 잊어버리면 고객센터도 열어 줄 수 없어요.</p>`+table(["대비 방법","어떻게 해 둘까요?"],[["<b>비상 종이</b>","종이에 적어 집의 안전한 서랍에 보관해요"],["<b>비상 가족</b>","믿는 가족에게 비상 열기 권한을 미리 둬요"],["<b>가끔 입력</b>","자동 로그인만 믿지 말고 종종 손으로 쳐요"]]),
       scene:()=>{
         const v=part("sec1Vault","fv",-10,0,{m:"acc"}), s=part("server","fs",-225,0,{st:"off",icon:"x"}), d=part("drawers","fd",225,0,{open:1,m:"card"});
         return {B:[s,v,d],L:[under(s,"회사 서버 (열쇠 모름)",{tone:"mute"}),above(v,"내 암호화 금고",{tone:"sun"}),under(d,"집 서랍 비상 종이",{tone:"ok"})],W:[{...link(s,v),tone:"cut"},{...link(d,v),arrow:1,flow:go2(1.5,"green",1)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 6: 꼭 필요한 만큼만 열어 주기 (LEAST) ═════════ */
const LEAST=(()=>{
  const APPS=[
    {n:"계산기 앱",need:[0,0,0],why:["계산에 위치는 필요 없어요.","사진첩을 볼 일이 없어요.","연락처는 전혀 필요 없어요."]},
    {n:"길찾기 앱",need:[1,0,0],why:["현재 위치를 알아야 길을 안내해요. <b>앱을 쓸 때만</b> 허용해요.","길찾기에 사진첩은 필요 없어요.","연락처는 필요 없어요."]},
    {n:"사진 편집 앱",need:[0,1,0],why:["사진을 꾸미는 데 위치는 필요 없어요.","편집할 사진이 필요해요. <b>고른 사진만</b> 허용하면 더 좋아요.","연락처는 필요 없어요."]}
  ];
  const REQS=["위치 정보","사진첩","연락처"];
  const docRisk=(who,perm)=>!who&&perm===0?["안전","ok","팀원만 읽기 전용으로 봐요. 실수로 지울 일도 없어요."]:!who&&perm===1?["안전","ok","팀원만 보고 댓글로 의견을 남길 수 있어요."]:!who?["보통","sun","팀원끼리 함께 고쳐요. 작업이 끝나면 편집 권한을 줄여요."]:perm===0?["주의","sun","링크가 퍼지면 외부 사람도 읽을 수 있어요. 비밀 내용은 빼세요."]:perm===1?["주의","bad","링크를 아는 누구나 댓글을 달 수 있어요. 공개 문서만 이렇게 둬요."]:["위험","bad","링크가 퍼지면 모르는 사람이 문서를 고치거나 지울 수 있어요!"];
  const unusedAt=(m,rev)=>rev?m%3:m;
  return {
    id:"least",title:"꼭 필요한 만큼만 열어 주기",sub:"권한을 필요한 만큼만 주면 실수와 사고의 피해가 작아져요.",legend:EX,
    key:"최소 권한 권한 분리 공유 문서 앱 권한 퇴사자 정리 관리자 계정 점검 주기",
    init:()=>({step:0,rooms:4,kmode:1,who:0,perm:0,app:0,req:0,left:0,rot:0,adm:1,mos:9,rev:0}),
    goals:[["최소 권한과 열쇠 나누기",1],["공유 문서와 앱 권한 살피기",2],["떠난 사람과 관리자 계정 분리",4],["정기적인 권한 점검",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["열린 문","1 / 3곳",1],["원칙","필요한 만큼만",0]];
      if(s===1){ const b=S.kmode?1:S.rooms; return [["위험한 방",`${b} / ${S.rooms}곳`,1],["피해 비율",pct(b/S.rooms),1]]; }
      if(s===2){ const [lv]=docRisk(S.who,S.perm); return [["접근 대상",S.who?"누구나":"팀원만",0],["위험도",lv,1]]; }
      if(s===3){ const ok=APPS[S.app].need[S.req]; return [["앱",APPS[S.app].n,0],["이 권한은?",ok?"필요해요":"거절해요",1]]; }
      if(s===4) return [["남은 외부 접근",S.left?"0명":"2명",1],["공용 비번",S.rot?"교체됨":"그대로",1]];
      if(s===5) return [["사고 번짐 범위",S.adm?"문서 칸만":"기기 전체",1]];
      return [["불필요한 권한",unusedAt(S.mos,S.rev)+"개",1],["정리 주기",S.rev?"3개월마다":"안 함",0]];
    },
    steps:[
      {n:"최소 권한",k:"개념",h:"손님에게 금고 열쇠까지 주지 않아요",
       b:`<p>집에 손님이 오면 거실은 쓰게 해 주지만, 금고 열쇠까지 건네지는 않아요. 일에 꼭 필요한 만큼만 허용하는 원칙이 <b>최소 권한</b>이에요.</p><p>나쁜 사람을 막을 뿐 아니라, 내가 실수로 중요한 파일을 지우는 사고도 줄여 줘요.</p>`,
       r:`권한은 처음에 좁게 주고, 정말 필요할 때만 조금씩 넓히는 게 안전해요.`,
       scene:()=>{
         const p=part("person","lp",-245,0,{m:"acc",h:58});
         const v1=part("sec1Vault","lv1",115,-125,{w:76,d:66,h:80,m:"green",open:1});
         const v2=part("sec1Vault","lv2",115,0,{w:76,d:66,h:80,m:"navy"});
         const v3=part("sec1Vault","lv3",115,125,{w:76,d:66,h:80,m:"sun"});
         return {B:[p,v1,v2,v3],L:[under(p,"손님"),above(v1,"거실·보기 (허용)",{tone:"ok"}),above(v2,"서랍·수정 (잠금)",{tone:"mute"}),under(v3,"금고·관리 (잠금)",{tone:"sun"})],W:[{...link(p,v1,{at:-75}),flow:go2(1.4,"green",1)},{...link(p,v2,{at:-75}),tone:"cut"},{...link(p,v3,{at:-75}),tone:"cut"}]};
       }},
      {n:"열쇠 나누기",k:"직접 해보기",h:"만능 열쇠 하나 vs 방마다 열쇠",legend:SIM,
       b:`<p>열쇠 하나를 잃어버렸다고 가정해 봐요. 모든 방을 여는 만능 열쇠와 방마다 다른 열쇠는 피해 크기가 달라요.</p>`,
       c:S=>{ const b=S.kmode?1:S.rooms; return ctl(range("방(서비스) 수","rooms",S.rooms,2,6,1,S.rooms+"곳","2곳","6곳")+picks("열쇠 방식","kmode",["만능 열쇠 1개","방마다 따로"],S.kmode))+`<p>열쇠 하나를 잃으면 <b>${b}곳(${pct(b/S.rooms)})</b>이 위험해요. ${S.kmode?"나머지 방은 안전하고, 잃은 방 자물쇠 하나만 바꾸면 끝나요.":"모든 방이 한꺼번에 열리고 자물쇠도 모두 갈아야 해요."}</p>`; },
       r:`업무용·개인용 계정이나 서비스별 권한을 나눠 두는 것도 열쇠를 나누는 습관이에요.`,
       scene:S=>{
         const xs=seq(S.rooms,i=>-(S.rooms-1)*55+i*110);
         const vs=xs.map((x,i)=>{ const bad=!S.kmode||i===0; return part("sec1Vault","kv"+i,x,55,{w:64,d:56,h:74,m:bad?"bad":"green",st:bad?"bad":"ok",open:bad?1:0}); });
         const ks=S.kmode?xs.map((x,i)=>part("sec1Key","kk"+i,x,-105,{w:58,d:24,h:28,teeth:(i%3)+1,m:i===0?"bad":"green"})):[part("sec1Key","kk0",0,-110,{w:92,d:34,h:40,m:"bad",teeth:4})];
         return {B:[...ks,...vs],L:[...(S.kmode?[above(ks[0],"분실된 1번 열쇠",{tone:"bad"})]:[above(ks[0],"분실된 만능 열쇠",{tone:"bad"})]),{id:"kmsg",x:0,y:105,z:0,dy:34,text:S.kmode?`1곳만 위험 · ${S.rooms-1}곳 안전`:`${S.rooms}곳 모두 위험!`,tone:S.kmode?"ok":"bad"}],W:S.kmode?vs.map((v,i)=>({...link(ks[i],v),flow:i===0?go2(1.4,"bad",1):null})):vs.map(v=>({...link(ks[0],v,{turn:"y"}),flow:go2(1.4,"bad",1)}))};
       }},
      {n:"공유 문서",k:"직접 해보기",h:"공유 링크 설정을 확인해요",
       b:`<p>발표 자료를 나눌 때 ‘링크 아는 누구나’로 열어 두면, 주소가 퍼졌을 때 누구나 들어올 수 있어요.</p>`,
       c:S=>{ const [lv,,txt]=docRisk(S.who,S.perm); return ctl(picks("볼 수 있는 사람","who",["지정한 팀원만","링크 아는 누구나"],S.who)+picks("허용할 일","perm",["보기만","댓글","편집까지"],S.perm))+`<p>상태: <b>${lv}</b>. ${txt}</p>`; },
       r:`처음엔 ‘지정한 사람 · 보기만’으로 두고 필요할 때만 넓혀요.`,
       scene:S=>{
         const [,tn]=docRisk(S.who,S.perm), tm=part("person","dt",-220,-85,{m:"acc"}), cr=part("crowd","dc",-220,95,{w:115,d:95,n:6,m:S.who?"bad":"off"});
         const d=part("doc","dd",75,0,{w:74,d:28,h:88,m:tn==="bad"?"bad":tn==="sun"?"sun":"white"}), lk=part("sec1Lock","dlk",230,0,{w:64,d:40,h:80,m:tn==="ok"?"green":tn==="sun"?"sun":"bad",open:S.who&&S.perm===2?1:0});
         return {B:[tm,cr,d,lk],L:[above(tm,"팀원"),under(cr,S.who?"외부인 접근 가능":"외부인 차단",{tone:S.who?"bad":"mute"}),above(d,["보기만","댓글","편집까지"][S.perm],{tone:tn}),under(lk,docRisk(S.who,S.perm)[0],{tone:tn})],W:[{...link(tm,d,{at:-75}),flow:go2(1.4,"green",1)},{...link(cr,d,{at:-75}),tone:S.who?"road":"cut",flow:S.who?go2(1.4,"bad",2):null},link(d,lk)]};
       }},
      {n:"앱 권한",k:"직접 해보기",h:"앱이 요청하는 권한을 읽어요",
       b:`<p>앱을 처음 켤 때 위치·사진·연락처 권한을 물어봐요. 그 앱의 본래 일과 상관없는 권한은 <b>거절</b>해도 돼요.</p>`,
       c:S=>{ const a=APPS[S.app], ok=a.need[S.req]; return ctl(picks("설치한 앱","app",APPS.map(x=>x.n),S.app)+picks("요청한 권한","req",REQS,S.req))+`<p>${ok?"<b>필요한 권한이에요.</b> ":"<b>불필요한 권한이에요.</b> "}${a.why[S.req]}</p>`; },
       r:`설정 메뉴에서 이미 허용해 둔 앱 권한도 언제든 다시 끄거나 ‘앱 사용 중에만’으로 바꿀 수 있어요.`,
       scene:S=>{
         const a=APPS[S.app], ph=part("phone","ap",-195,0,{text:a.n.split(" ")[0],fs:14});
         const ps=REQS.map((nm,i)=>{ const on=i===S.req, ok=a.need[i]; return part("pack","ar"+i,145,(i-1)*115,{w:92,d:54,h:42,m:on?(ok?"green":"bad"):"navy",text:nm,fs:14}); });
         return {B:[ph,...ps],L:[under(ph,a.n),...ps.map((p,i)=>above(p,i===S.req?(a.need[i]?"필요 (제한 허용)":"거절 권장"):a.need[i]?"필요":"불필요",{tone:i===S.req?(a.need[i]?"ok":"bad"):"mute"}))],W:ps.map((p,i)=>({...link(ph,p,{at:-30}),tone:i===S.req&&!a.need[i]?"cut":"road",flow:i===S.req&&a.need[i]?go2(1.3,"green",1):null}))};
       }},
      {n:"떠난 사람",k:"직접 해보기",h:"팀을 떠나면 열쇠도 회수해요",
       b:`<p>동아리를 떠난 사람의 권한이 남으면, 그 계정이 뚫릴 때 우리 자료까지 함께 위험해져요.</p>`,
       c:S=>ctl(picks("떠난 2명 권한","left",["그대로 둠","권한 회수"],S.left)+picks("공용 비밀번호","rot",["옛 그대로","새로 변경"],S.rot))+`<p>${S.left&&S.rot?"개인 권한도 빼고 공용 비번도 바꿨어요. 깔끔해요!":S.left?"개인 권한은 뺐지만 공용 비번이 아직 남았어요.":S.rot?"공용 비번은 바꿨지만 떠난 2명의 권한이 열려 있어요.":"떠난 2명이 여전히 동아리 자료에 들어올 수 있어요."}</p>`,
       r:`사람이 떠날 때 ‘공유 빼기 → 계정 정리 → 공용 비번 교체’를 함께 해요.`,
       scene:S=>{
         const v=part("sec1Vault","lv",155,0,{m:S.left&&S.rot?"green":S.left||S.rot?"sun":"bad",st:S.left&&S.rot?"ok":"busy"});
         const ps=[["현 팀원 A",1,-135],["현 팀원 B",1,-45],["졸업 선배",0,45],["옛 알바",0,135]].map(([nm,stay,y],i)=>{
           const off=!stay&&S.left; return {b:part("person","lp"+i,-195,y,{m:stay?"acc":off?"off":"bad",h:50}),nm,stay,off};
         });
         return {B:[...ps.map(x=>x.b),v],L:[...ps.map((x,i)=>({id:"pn"+i,x:-195,y:[-135,-45,45,135][i],z:50,dy:-26,text:x.nm+(x.off?" (회수)":""),tone:x.stay?"mute":x.off?"ok":"bad"})),above(v,S.rot?"공용 비번 교체됨":"옛 비번 남음",{tone:S.rot?"ok":"bad"}),under(v,"동아리 자료")],W:ps.map(x=>({...link(x.b,v,{at:-20}),tone:x.off?"cut":"road",flow:!x.off?go2(1.5,x.stay?"green":"bad",1):null}))};
       }},
      {n:"관리자 따로",k:"직접 해보기",h:"평소에는 일반 계정으로 써요",
       b:`<p>설정을 바꾸고 프로그램을 까는 <b>관리자 계정</b>으로 평소 웹 서핑까지 하면, 실수 한 번이 기기 전체로 번져요.</p>`,
       c:S=>ctl(picks("평소 쓰는 계정","adm",["늘 관리자 계정","평소는 일반, 필요할 때만 관리자"],S.adm))+`<p>${S.adm?"평소 실수가 나도 내 문서 칸에서 멈춰요. 중요한 설정을 바꿀 때만 관리자 확인을 거쳐요.":"평소 쓰는 화면에서 생긴 실수가 프로그램 설치와 시스템 설정까지 그대로 닿아요."}</p>`,
       r:`공용 PC나 서버에서도 관리자 계정은 평소 잠가 두고, 꼭 필요한 작업에만 잠깐 써요.`,
       scene:S=>{
         const lp=part("laptop","al",-245,0,{ui:S.adm?"lock":"err"});
         const l1=part("doc","ad",-45,0,{w:64,d:24,h:76,m:"sun"});
         const lk=part("sec1Lock","alk",95,0,{w:62,d:40,h:78,m:S.adm?"green":"bad",open:!S.adm});
         const sv=part("server","asv",245,0,{m:S.adm?"acc":"bad",st:S.adm?"ok":"bad",icon:"gear"});
         return {B:[lp,l1,lk,sv],L:[under(lp,S.adm?"일반 계정":"관리자 계정",{tone:S.adm?"ok":"bad"}),above(l1,"문서 작업"),above(lk,S.adm?"설정 보호됨":"그대로 통과",{tone:S.adm?"ok":"bad"}),under(sv,"시스템 설정")],W:[{...link(lp,l1),flow:go2(1.3,"sun",1)},link(l1,lk),{...link(lk,sv),tone:S.adm?"cut":"road",flow:!S.adm?go2(1.3,"bad",2):null}]};
       }},
      {n:"점검 주기",k:"직접 해보기",h:"권한은 두면 저절로 쌓여요",legend:"매달 새 권한이 2개 생기고 그중 1개는 쓰지 않게 되는 예시예요.",
       b:`<p>새 모임이나 앱이 생길 때마다 권한을 열기만 하고 닫지 않으면, 1년 뒤엔 안 쓰는 권한이 잔뜩 쌓여요.</p>`,
       c:S=>{ const u=unusedAt(S.mos,S.rev); return ctl(range("지난 시간","mos",S.mos,1,12,1,S.mos+"개월","1개월","12개월")+picks("정기 점검","rev",["점검 안 함","3개월마다 정리"],S.rev))+`<p>${S.mos}개월째에 남은 불필요한 권한은 <b>${u}개</b>예요. ${S.rev?"분기마다 한 번씩 비우니 많아야 2개 아래로 유지돼요.":"한 번도 안 비우면 안 쓰는 문이 계속 늘어나요."}</p>`; },
       r:`계절이 바뀔 때마다 안 쓰는 앱 권한, 공유 폴더, 옛 로그인 기기를 5분만 점검해 보세요.`,
       scene:S=>{
         const vals=seq(12,i=>unusedAt(i+1,S.rev)), B=chart(vals,{sp:46,w:34,d:58,unit:14,id:"pm",lag:15,tone:i=>i+1===S.mos?"sun":vals[i]>=6?"bad":vals[i]>=3?"acc":"green"});
         return {B,L:[above(B[S.mos-1],`${S.mos}개월 · ${vals[S.mos-1]}개`,{tone:vals[S.mos-1]>=6?"bad":"sun"})],V:[[0,0,185]]};
       }}
    ]
  };
})();
