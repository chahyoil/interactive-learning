"use strict";
/* ═════════ 4장 막고 지키기 ═════════ */

/* ───── 새 부품 ───── */
// 사람(또는 세균·조각)을 판 위에 늘어놓아요. who: 글자마다 한 명. S 걸리기 쉬움, I 걸림, R 나음, V 접종, H 약함, X 죽음, . 빈칸. look: man | germ | bit
ART.epidemic4Folk=(w,d,h,o)=>{ const who=[...(o.who||"S")], n=who.length, c=o.cols||Math.ceil(Math.sqrt(n*w/d)), r=Math.ceil(n/c), look=o.look||"man", col={S:"acc",I:"bad",R:"green",V:"violet",H:"sun",X:"off"}, hh=Math.min(34,h-8);
  let s=cube(0,0,0,w,d,6,mat(o,"steel")); const L=[]; who.forEach((ch,i)=>{ if(ch!==".") L.push([(i%c+.5)*w/c,(Math.floor(i/c)+.5)*d/r,ch]); });
  L.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,ch])=>{ const k=col[ch]||"acc", m=MAT[k];
    if(look==="man") s+=man(x,y,6,hh,k);
    else if(look==="bit") s+=cube(x-4,y-4,6,8,8,8,m)+onT(x-2,y-2,4,4,14,"rgba(255,255,255,.45)");
    else if(ch==="V"){ const [a,b]=P(x,y,13); s+=disc(x,y,6,6,"rgba(20,30,50,.2)",NOL)+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="7" style="fill:${m[1]}"/>`+[0,1,2,3,4,5].map(i=>`<path class="i" d="M${(a+Math.cos(i*1.047)*7).toFixed(1)} ${(b+Math.sin(i*1.047)*7).toFixed(1)}L${(a+Math.cos(i*1.047)*11).toFixed(1)} ${(b+Math.sin(i*1.047)*11).toFixed(1)}" style="stroke:${m[2]};stroke-width:2"/>`).join("")+`<circle cx="${(a-2).toFixed(1)}" cy="${(b-2).toFixed(1)}" r="2.200" style="fill:rgba(255,255,255,.6)"/>`; }
    else s+=disc(x,y,6,7,"rgba(20,30,50,.2)",NOL)+cyl(x,y,6,5.500,11,m); });
  return s; };
SIZE.epidemic4Folk=[150,120,44];
// 약병: m 색, fill 채운 정도, icon 라벨 그림
ART.epidemic4Vial=(w,d,h,o)=>{ const r=Math.min(w,d)/2-3, x=w/2, y=d/2, bh=h*.7, lv=Math.max(.05,Math.min(1,o.fill??.7)), m=MAT[o.m||"acc"];
  return cyl(x,y,0,r*.86,bh*lv,m)+cyl(x,y,0,r,bh,["rgba(238,246,255,.5)","rgba(205,225,244,.42)","rgba(170,200,230,.42)"])+cyl(x,y,bh,r*.62,h*.08,MAT.steel)+cyl(x,y,bh+h*.08,r*.74,h*.2,m)+(o.icon?ico(o.icon,"F",x,y+r*.9,bh*.46,r*1.1,"#23211d",2.400):""); };
SIZE.epidemic4Vial=[56,56,88];
// 세면대: on 물이 나와요, foam 비누 거품
ART.epidemic4Sink=(w,d,h,o)=>{ const bz=h*.42, m=MAT[o.m||"white"]; let s=cube(0,0,0,w,d,bz,m)+onT(w*.12,d*.28,w*.76,d*.62,bz,o.on?"#7fb8e8":"#a9c4de");
  s+=cyl(w*.5,d*.14,0,4.500,bz+h*.46,MAT.steel)+line([[w*.5,d*.14,bz+h*.46],[w*.5,d*.42,bz+h*.46],[w*.5,d*.42,bz+h*.38]],"var(--outline)",6)+line([[w*.5,d*.14,bz+h*.46],[w*.5,d*.42,bz+h*.46],[w*.5,d*.42,bz+h*.38]],"#b7c3d1",3);
  if(o.on) s+=line([[w*.5,d*.42,bz+h*.38],[w*.5,d*.42,bz+3]],"#5aa9e6",4);
  if(o.foam) for(let i=0;i<5;i++) s+=disc(w*(.3+i*.1),d*(.5+(i%2)*.18),bz+1,6+i%3*2,"rgba(255,255,255,.95)",NOL);
  return s; };
SIZE.epidemic4Sink=[110,80,96];

const VACCINE2=(()=>{
  const TYPES=[["죽인 것","병원체를 죽여서 넣어요. 늘어나지 못해서 안전한 편이지만, 여러 번 맞아야 기억이 굳기도 해요."],["약하게 만든 것","살아 있지만 병을 일으키지 못하게 약하게 했어요. 몸속에서 조금 불어나서 기억이 오래가는 편이에요."],["조각만 쓰기","병원체의 일부분만 골라 넣어요. 병원체 전체가 아니라서 병을 일으킬 수 없어요."],["유전 정보","조각을 만드는 설명서를 넣어요. 몸이 조각을 잠깐 만들어 보고, 설명서는 곧 사라져요."]];
  const KEY=["병원체를 죽여서 늘어나지 못하는 것","살아 있지만 약하게 만든 것","병원체의 일부분만 쓴 것","조각을 만드는 설명서를 쓴 것"];
  const Q=[["몸이 조각을 잠깐 직접 만들게 하는 설명서",3],["살아 있지만 병을 일으키지 못하게 약하게 한 것",1],["병원체를 죽여서 늘어나지 못하게 한 것",0],["병원체의 일부분만 골라 넣은 것",2]];
  const DOSES=["1회","2회","2회 + 추가 접종"], PLAN=[[[0,55]],[[0,55],[1,80]],[[0,55],[1,80],[7,80]]], FADE=[.75,.88,.92], LINE=50;
  // 12달 동안의 예시 수준: 맞은 달에 올라가고 달마다 줄어요
  const level=k=>{ let L=0, n=0; return seq(12,m=>{ if(m) L*=FADE[Math.max(0,n-1)]; for(const [t,g] of PLAN[k]) if(t===m){ L+=g; n++; } return L; }); };
  const fig=c=>Math.max(c>0?1:0,Math.round(c/25));
  const ILL=.5, CUT=.5, SEV=.2, SEVV=.04, hit=c=>1000*((1-c)*ILL+c*ILL*CUT), sev=c=>1000*((1-c)*ILL*SEV+c*ILL*CUT*SEVV);
  const STORY=[["우두 이야기","우유 짜는 사람들 사이에 ‘소의 병인 우두를 앓은 사람은 천연두에 잘 안 걸린다’는 이야기가 전해졌어요."],["1796년","영국 의사 제너가 우두 물집의 액을 한 소년에게 접종했고, 그 소년은 뒤에 천연두에 걸리지 않았다고 전해져요. 지금은 이렇게 시험하지 않아요."],["그 뒤","소를 뜻하는 라틴어에서 ‘백신’이라는 이름이 나왔어요. 접종이 퍼졌고 1980년 세계보건기구는 천연두가 사라졌다고 선언했어요."]];
  return {id:"vaccine-types",title:"백신은 어떻게 미리 알려 줄까",sub:"병을 앓지 않고도 몸이 병원체를 알아보게 하는 연습이에요.",legend:EX,key:"백신 접종 불활화 약독화 mRNA 추가 접종 효과 중증 제너 우두 천연두",
    init:()=>({step:0,first:1,ty:0,mq:0,ma:[-1,-1,-1,-1],pk:-1,dose:1,u:160,v:40,cov:5,ch:0}), enter:S=>{ S.ma=[-1,-1,-1,-1]; S.mq=0; S.pk=-1; },
    changed:(S,k)=>{ if(k==="pk") S.ma[S.mq]=S.pk; },
    goals:[["본보기로 연습하기",0],["네 가지 종류",1],["종류 짝짓기",2],["여러 번 맞는 까닭",3],["효과 읽는 법",4],["중증을 줄이는 가치",5],["제너와 우두",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["처음 만난 것",S.first?"본보기":"진짜 병원체",0],["아플 수 있나요",S.first?"아니요":"그럴 수 있어요",1]]; if(s===1) return [["종류",TYPES[S.ty][0],0],["병을 일으킬까요",S.ty===1?"일으키지 못하게 약해요":"일으키지 못해요",1]];
      if(s===2){ const ok=S.ma.filter((a,i)=>a===Q[i][1]).length; return [["맞힌 짝",ok+" / 4",1]]; }
      if(s===3){ const L=level(S.dose), n=L.filter(v=>v>=LINE).length; return [["맞은 횟수",DOSES[S.dose],0],["지켜 주는 달",n+"달 / 12달",1]]; }
      if(s===4) return [["접종 안 한 쪽",S.u/10+"%",0],["접종한 쪽",S.v/10+"%",0],["효과",Math.round((1-S.v/S.u)*100)+"%",1]];
      if(s===5) return [["접종률",S.cov*10+"%",0],["걸린 사람",Math.round(hit(S.cov/10))+"명 / 1,000명",1],["중증",Math.round(sev(S.cov/10))+"명",1]];
      return [["연도",["1700년대 말","1796년","1980년"][S.ch],0]]; },
    steps:[
      {n:"본보기",k:"직접 해보기",h:"아프지 않고 기억만 남겨요",
       b:`<p>소방 훈련은 불이 나지 않아도 길을 외우게 해요. 백신도 몸에게 병원체의 <b>본보기</b>를 보여 줘서 미리 연습시켜요.</p>`,
       c:S=>ctl(picks("몸이 처음 만나는 것","first",["진짜 병원체","백신(본보기)"],S.first))+`<p>${S.first?"병을 일으킬 수 없는 본보기라서 아프지 않아도 <b>기억</b>은 남아요. 진짜가 오면 알아보고 빨리 맞서요.":"처음 만난 진짜 병원체와 싸우는 동안은 아플 수 있어요. 이긴 뒤에야 기억이 남아요."}</p>`,
       r:`몸속에서 일어나는 일은 몸속 탐험 앱의 ‘미리 연습하기’에서 자세히 봐요.`,
       scene:S=>{ const me=part("person","me",-260,0,{m:S.first?"acc":"bad"}), src=S.first?part("epidemic4Vial","src",-40,0,{m:"sun",icon:"shield"}):part("epidemic4Folk","src",-40,0,{who:"IIII",look:"germ",cols:2,w:90,d:70}), mem=part("drawers","mem",210,0,{open:5,m:"card",r:3,c:3,w:110,d:60,h:100});
         return {B:[me,src,mem],L:[above(me,S.first?"아프지 않아요":"아플 수 있어요",{tone:S.first?"ok":"bad"}),under(src,S.first?"본보기":"진짜 병원체"),above(mem,"기억이 남아요",{tone:"ok"}),under(mem,"기억 서랍")],W:[{...link(src,me),flow:go2(1.8,S.first?"sun":"bad",2)},{...link(me,mem),flow:go2(1.8,"green",2)}]}; }},
      {n:"네 가지",k:"직접 해보기",h:"병원체를 얼마나 쓰느냐가 달라요",
       b:`<p>본보기를 만드는 방법은 크게 <b>네 가지</b>예요. 병원체를 통째로, 약하게, 일부만, 설명서로 알려 줘요.</p>`,
       c:S=>ctl(picks("백신의 종류","ty",TYPES.map(t=>t[0]),S.ty))+`<p>${TYPES[S.ty][1]}</p>`,
       r:`종류마다 장단점이 있어서 병과 사람에 맞춰 골라요. 여기서는 원리만 봐요.`,
       scene:S=>{ const t=S.ty, v=part("epidemic4Vial","vial",-250,0,{m:["navy","sun","violet","green"][t],icon:["x","loop","link","doc"][t]}), c=t===3?part("doc","ct",-30,0,{m:"white",w:60,d:24,h:70}):part("epidemic4Folk","ct",-30,0,{who:["XXXXXX","HHHHHH","IIII"][t],look:t===2?"bit":"germ",cols:t===2?2:3,w:t===2?80:120,d:t===2?70:80}), me=part("person","me",230,0,{m:"acc"});
         return {B:[v,c,me],L:[under(v,"백신"),above(c,["죽은 병원체","약한 병원체","병원체 조각","조각 설명서"][t],{tone:"sun"}),under(me,"몸")],W:[{...link(v,c),flow:go2(1.8,"sun",2)},{...link(c,me),flow:go2(1.8,"green",2)}]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"설명에 맞는 종류를 골라요",
       b:`<p>네 가지의 차이를 알아봤는지 확인해요. 설명을 읽고 어떤 종류인지 짝지어 보세요.</p>`,
       c:S=>{ const a=S.ma[S.mq], q=Q[S.mq]; return ctl(picks("설명 번호","mq",Q.map((_,i)=>`${i+1}번${S.ma[i]<0?"":S.ma[i]===Q[i][1]?" ✓":" ✗"}`),S.mq)+`<p><b>${q[0]}</b>은 어떤 종류일까요?</p>`+picks("종류","pk",TYPES.map(t=>t[0]),a))+(a<0?"":`<p>${a===q[1]?"맞아요!":"아니에요."} “${KEY[a]}”은 ‘${TYPES[a][0]}’ 쪽이에요.</p>`); },
       scene:S=>{ const q=Q[S.mq], a=S.ma[S.mq], B=TYPES.map((t,i)=>{ const done=S.ma.some((x,j)=>x===i&&Q[j][1]===i), m=done?"green":a>=0&&i===q[1]?"sun":a===i&&a!==q[1]?"bad":"navy"; return part("epidemic4Vial","v"+i,-225+i*150,0,{m,icon:["x","loop","link","doc"][i]}); }); return {B,L:B.map((b,i)=>above(b,TYPES[i][0],{tone:"mute"})),V:[[-300,0,100],[300,0,100]]}; }},
      {n:"여러 번",k:"직접 해보기",h:"한 번으로 모자라면 또 맞아요",legend:EX,
       b:`<p>처음 맞으면 몸이 기억을 만들지만 금방 흐려져요. 두 번째가 기억을 크게 키워요. 막대는 12달 동안 지켜 주는 정도예요.</p>`,
       c:S=>{ const n=level(S.dose).filter(v=>v>=LINE).length; return ctl(picks("맞는 횟수","dose",DOSES,S.dose))+`<p>초록 막대는 지켜 주는 수준이에요. ${S.dose===0?"한 번만 맞으면 첫 달 안에 수준 아래로 내려가요.":S.dose===1?"두 번 맞으니 오래가지만 결국 흐려져요.":"한참 뒤 추가 접종이 기억을 다시 끌어올려요."} <b>${n}달</b> 동안 지켜 줘요.</p>`; },
       r:`독감처럼 병원체가 해마다 조금씩 변하는 병은 새 모양에 맞춰 다시 맞아요.`,
       scene:S=>{ const v=level(S.dose), mx=Math.max(...v), B=chart(v,{sp:44,w:34,d:60,unit:1.15,id:"lv",lag:30,tone:i=>v[i]>=LINE?"green":"sun"}); return {B,L:[above(B[v.indexOf(mx)],"지켜 줘요",{tone:"ok"}),under(B[0],"맞은 달"),under(B[11],"1년 뒤")]}; }},
      {n:"효과 읽기",k:"직접 해보기",h:"접종한 쪽과 안 한 쪽을 견줘요",legend:"그림 한 명은 25명을 뜻해요. 숫자는 설명을 위해 만든 예시예요.",
       b:`<p>각각 1,000명에게 시험했어요. 걸린 비율을 견주면 <b>효과 = 1 − (접종한 쪽 ÷ 안 한 쪽)</b>이에요.</p>`,
       c:S=>ctl(range("접종 안 한 쪽에서 걸린 사람","u",S.u,100,300,20,S.u+"명","100명","300명")+range("접종한 쪽에서 걸린 사람","v",S.v,0,100,5,S.v+"명","0명","100명"))+`<p>1 − (${S.v} ÷ ${S.u}) = <b>${Math.round((1-S.v/S.u)*100)}%</b>. 접종한 쪽에서 걸린 사람이 그만큼 줄었다는 뜻이에요.</p>`,
       r:`효과는 시험에 참여한 집단의 평균이에요. 한 사람이 걸릴지 아닐지를 알려 주지는 않아요.`,
       scene:S=>{ const a=fig(S.u), b=fig(S.v), L=part("epidemic4Folk","g0",-165,0,{who:"I".repeat(a)+"S".repeat(40-a),cols:8,w:190,d:130}), R=part("epidemic4Folk","g1",165,0,{who:"I".repeat(b)+"V".repeat(40-b),cols:8,w:190,d:130}); return {B:[L,R],L:[above(L,`접종 안 함 ${S.u}명 걸림`,{tone:"bad",dy:-34}),above(R,`접종함 ${S.v}명 걸림`,{tone:"ok",dy:-34}),under(L,"1,000명"),under(R,"1,000명")]}; }},
      {n:"중증 줄이기",k:"직접 해보기",h:"100% 막지 못해도 가치가 있어요",legend:EX,
       b:`<p>맞아도 걸리는 사람은 있어요. 하지만 걸려도 <b>중증</b>(심하게 앓는 일)은 훨씬 줄어요. 1,000명이 모두 병원체를 만난다고 해 봐요.</p>`,
       c:S=>{ const c=S.cov/10, h0=hit(0), s0=sev(0); return ctl(range("접종률","cov",S.cov,0,10,1,S.cov*10+"%","0%","100%"))+`<p>걸린 사람 ${Math.round(h0)}명 → <b>${Math.round(hit(c))}명</b>, 중증 ${Math.round(s0)}명 → <b>${Math.round(sev(c))}명</b>이에요. ${S.cov===0?"아무도 안 맞은 때예요.":`중증은 ${Math.round((1-sev(c)/s0)*100)}% 줄었어요.`}</p>`; },
       r:`걸림을 절반만 막아도 중증은 크게 줄 수 있어요. 병원의 자리와 사람의 목숨을 함께 지켜요.`,
       scene:S=>{ const c=S.cov/10, v=[hit(0),hit(c),sev(0),sev(c)], B=v.map((x,i)=>part("bar","p"+i,-195+i*130,0,{h:Math.max(4,x*.34),m:["steel",c?"sun":"steel","steel",c?"bad":"steel"][i],grow:1,delay:i*40})); return {B,L:[...B.map((b,i)=>above(b,Math.round(v[i])+"명",{tone:i===1?"sun":i===3?"bad":"mute",dy:i%2?-50:-26})),under(B[1],"걸린 사람"),under(B[3],"중증")]}; }},
      {n:"제너",k:"개념",h:"소의 병이 실마리가 됐어요",
       b:`<p>백신의 시작은 약 230년 전 이야기예요. 에드워드 <b>제너</b>와 <b>우두</b>를 따라가 봐요.</p>`,
       c:S=>ctl(picks("이야기 순서","ch",STORY.map(t=>t[0]),S.ch))+`<p>${STORY[S.ch][1]}</p>`,
       r:`천연두는 지금까지 사람에게서 완전히 사라졌다고 선언된 유일한 병이에요.`,
       scene:S=>{ const c=S.ch; if(c===0){ const p=part("person","wk",-210,0,{m:"sun"}), m=part("pack","milk",-10,0,{m:"white",text:"우유",w:56,d:48,h:40}), g=part("epidemic4Folk","cow",190,0,{who:"HH",look:"germ",cols:2,w:70,d:60}); return {B:[p,m,g],L:[under(p,"우유 짜는 사람"),under(m,"우유"),above(g,"우두",{tone:"sun"})],W:[link(p,m),link(m,g)]}; }
         if(c===1){ const d=part("person","dr",-230,0,{m:"navy"}), v=part("epidemic4Vial","vial",-30,0,{m:"sun",icon:"shield",fill:.6}), b=part("person","boy",170,0,{m:"acc",h:40}); return {B:[d,v,b],L:[under(d,"의사 제너"),under(v,"우두 액"),under(b,"소년")],W:[{...link(d,v),flow:go2(2,"sun",2)},{...link(v,b),flow:go2(2,"sun",2)}]}; }
         const g=part("globe","gl",-10,-10,{}), f=part("epidemic4Folk","ppl",-250,60,{who:"VVVVVVVV",cols:4,w:150,d:80}), f2=part("epidemic4Folk","ppl2",230,60,{who:"VVVVVVVV",cols:4,w:150,d:80}); return {B:[g,f,f2],L:[above(g,"1980년 선언",{tone:"ok"}),under(f,"접종한 사람들"),under(f2,"접종한 사람들")],W:[]}; }}
    ]};
})();

const TRIAL=(()=>{
  const PH=[["1상","소수(수십 명)에게 처음 써 보며 안전한지, 어느 정도 양이 알맞은지 봐요.","수십 명",3,70,60],["2상","수백 명에게 써 보며 효과가 있는지, 양과 방법이 알맞은지 찾아요.","수백 명",8,100,70],["3상","수천~수만 명을 나눠 비교해서 효과와 안전을 확인해요. 허가 판단의 핵심 자료예요.","수천~수만 명",20,130,90],["4상","허가 뒤 많은 사람이 쓰는 동안 드문 부작용과 효과를 계속 지켜봐요.","수많은 사람",40,150,110]];
  const IT=[["수천 명을 나눠 비교해요",2],["처음 사람에게 써 보며 안전을 봐요",0],["허가 뒤에도 계속 지켜봐요",3],["적당한 양과 효과를 알아봐요",1]], SH=["안전 확인","양 찾기","크게 비교","계속 관찰"];
  // 40명 가운데 약한 사람(노랑)은 정해진 자리에
  const POP=(()=>{ const r=rng(11); return seq(40,()=>r()<.3?1:0); })();
  const split=(how,sd)=>{ let a; if(!how){ const ok=POP.map((v,i)=>v?-1:i).filter(i=>i>=0); a=ok.slice(0,20); if(a.length<20) a.push(...POP.map((v,i)=>v?i:-1).filter(i=>i>=0).slice(0,20-a.length)); } else { const r=rng(sd*31+5), o=seq(40,i=>i); for(let i=39;i>0;i--){ const j=Math.floor(r()*(i+1)); [o[i],o[j]]=[o[j],o[i]]; } a=o.slice(0,20); }
    const A=new Set(a), g=[[],[]]; POP.forEach((v,i)=>g[A.has(i)?0:1].push(v)); return g; };
  const D=[["가짜 약, 모두 몰라요",0,0],["가짜 약, 평가자는 알아요",0,1],["아무것도 안 줌, 모두 알아요",1,1]], REAL=40, CTRL=30;
  const seen=d=>[REAL+15*D[d][1]+4*D[d][2],CTRL-5*D[d][1]-4*D[d][2]];
  const NS=[200,2000,20000];
  const trial=memo((N,sd)=>{ const r=rng(sd*97+N); return seq(8,()=>{ let c=0,v=0; for(let i=0;i<N;i++){ if(r()<.05) c++; if(r()<.025) v++; } return c?Math.max(0,1-v/c):0; }); });
  const RN=[100,1000,3000,10000,30000,100000], RS=["100","1천","3천","1만","3만","10만"], PR=1/10000, seenP=n=>1-Math.pow(1-PR,n);
  const fp=p=>p>=.995?"99% 넘게":p<.1?(p*100).toFixed(1)+"%":Math.round(p*100)+"%";
  const MODES=[["효과가 뚜렷해요",1.5,4.5,"걸린 사람"],["해로운 일이 많아요",3,1,"심각한 이상"],["잘 모르겠어요",2.5,2,"걸린 사람"]], CHECK=[3,6,9], GAPN=15;
  const mon=(k,m)=>[Math.round(MODES[k][1]*m),Math.round(MODES[k][2]*m)], stopAt=k=>CHECK.find(c=>Math.abs(mon(k,c)[0]-mon(k,c)[1])>=GAPN)??0;
  return {id:"trial",title:"새 백신과 약을 믿을 수 있을까",sub:"사람에게 쓰기 전에 단계를 밟아 가며 확인해요.",legend:EX,key:"임상시험 1상 2상 3상 4상 무작위 위약 눈가림 효과 부작용 중간 점검",
    init:()=>({step:0,ph:2,seq:[],bad:-1,pick:-1,how:1,sd:1,dsn:0,ni:0,sdt:1,rare:3,mo:6,md:0}), enter:S=>{ S.seq=[]; S.bad=-1; },
    changed:(S,k)=>{ if(k==="pick"){ const i=S.pick; if(!S.seq.includes(i)){ if(IT[i][1]===S.seq.length){ S.seq.push(i); S.bad=-1; } else S.bad=i; } } },
    acts:{clear:S=>{ S.seq=[]; S.bad=-1; }, again:S=>{ S.sd++; }, again2:S=>{ S.sdt++; }},
    goals:[["임상시험 네 단계",0],["순서 맞추기",1],["무작위로 나누기",2],["가짜 약과 눈가림",3],["사람 수가 늘어나는 까닭",4],["드문 부작용",5],["중간 점검과 멈추는 규칙",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["단계",PH[S.ph][0],0],["참여하는 사람",PH[S.ph][2],1]]; if(s===1) return [["놓은 칸",S.seq.length+" / 4",1]];
      if(s===2){ const g=split(S.how,S.sd), a=g[0].filter(v=>v).length, b=g[1].filter(v=>v).length; return [["약한 사람 수",`약 쪽 ${a}명 · 비교 쪽 ${b}명`,1]]; }
      if(s===3){ const [a,b]=seen(S.dsn); return [["보이는 차이",(a-b)+"점",1],["진짜 차이",(REAL-CTRL)+"점",0]]; }
      if(s===4){ const t=trial(NS[S.ni],S.sdt); return [["한 쪽 사람 수",num(NS[S.ni])+"명",0],["결과 범위",Math.round(Math.min(...t)*100)+"~"+Math.round(Math.max(...t)*100)+"%",1]]; }
      if(s===5) return [["쓰는 사람",num(RN[S.rare])+"명",0],["한 번이라도 볼 확률",fp(seenP(RN[S.rare])),1]];
      const [a,b]=mon(S.md,S.mo), st=stopAt(S.md); return [["지난 달",S.mo+"달",0],["약 쪽 · 비교 쪽",a+" · "+b,1],["위원회",st&&S.mo>=st?"알려요":"계속해요",1]]; },
    steps:[
      {n:"네 단계",k:"직접 해보기",h:"조금씩 사람을 늘려 가요",
       b:`<p>새 백신이나 약은 한꺼번에 많은 사람에게 쓰지 않아요. 네 번의 <b>임상시험</b> 단계를 밟으며 사람을 늘려요.</p>`,
       c:S=>ctl(picks("단계","ph",PH.map(p=>p[0]),S.ph))+`<p>${PH[S.ph][1]}</p>`,
       r:`앞 단계에서 문제가 보이면 거기서 멈추거나 고쳐요. 사람이 늘수록 더 많은 것을 확인해요.`,
       scene:S=>{ const B=PH.map((p,i)=>part("epidemic4Folk","f"+i,-270+i*180,0,{who:(i===S.ph?"S":"X").repeat(p[3]),cols:Math.ceil(Math.sqrt(p[3]*p[4]/p[5])),w:p[4],d:p[5]})); return {B,L:[...B.map((b,i)=>above(b,PH[i][0],{tone:i===S.ph?"sun":"mute"})),...B.map((b,i)=>under(b,PH[i][2]))],V:[[-330,0,60],[330,0,60]]}; }},
      {n:"순서",k:"직접 해보기",h:"1상부터 차례로 놓아 봐요",
       b:`<p>네 가지 일을 단계 순서대로 놓아 보세요. 틀리면 알려 줘요.</p>`,
       c:S=>ctl(`<div class="lb">${S.seq.length<4?`${S.seq.length+1}상 칸에 놓을 것`:"모두 놓았어요"}</div><div class="picks">${IT.map((t,i)=>`<button type="button" data-set="pick" data-val="${i}" aria-pressed="${S.seq.includes(i)}">${t[0]}</button>`).join("")}</div>`+act("clear","다시 놓기",1))+`<p>${S.seq.length===4?"<b>모두 맞췄어요!</b> 안전, 양, 큰 비교, 계속 관찰 순서예요.":S.bad>=0?`그건 ${IT[S.bad][1]+1}상 이야기예요. 지금은 ${S.seq.length+1}상 차례예요.`:"하나씩 눌러서 칸을 채워요."}</p>`,
       scene:S=>{ const B=[], L=[]; PH.forEach((p,i)=>{ const x=-240+i*160, f=S.seq.length>i, sl=part("pad","sl"+i,x,0,{w:110,d:90,h:6,m:f?"green":"pad"}); B.push(sl); if(f){ const dc=part("doc","dc"+i,x,0,{w:50,d:20,h:62,z:6,m:"white"}); B.push(dc); L.push(above(dc,p[0],{tone:"ok"}),under(sl,SH[i],{tone:"ok"})); } else L.push(above(sl,p[0],{tone:"mute"})); }); return {B,L,V:[[-300,0,80],[300,0,80]]}; }},
      {n:"무작위",k:"직접 해보기",h:"누가 약을 받을지 추첨해요",
       b:`<p>의사가 마음대로 나누면 건강한 사람이 약 쪽에 몰릴 수 있어요. <b>무작위</b>로 나누면 두 쪽이 비슷해져요. 노란 사람은 몸이 약한 사람이에요.</p>`,
       c:S=>{ const g=split(S.how,S.sd), a=g[0].filter(v=>v).length, b=g[1].filter(v=>v).length; return ctl(picks("나누는 방법","how",["의사가 고르기","무작위로 뽑기"],S.how)+(S.how?act("again","다시 뽑기",1):""))+`<p>${S.how?`추첨으로 나눴더니 약한 사람이 ${a}명과 ${b}명이에요. 다시 뽑으면 조금씩 달라요.`:`건강한 사람을 약 쪽에 모았어요. 약한 사람이 ${a}명과 <b>${b}명</b>이라 결과가 달라도 약 때문인지 몸 때문인지 몰라요.`}</p>`; },
       r:`이렇게 무작위로 나눠 비교하는 시험을 무작위 대조 시험이라고 해요.`,
       scene:S=>{ const g=split(S.how,S.sd), mk=(v,i)=>part("epidemic4Folk","g"+i,i?170:-170,0,{who:v.map(x=>x?"H":"S").join(""),cols:5,w:150,d:110}), A=mk(g[0],0), B=mk(g[1],1); return {B:[A,B],L:[above(A,"약 쪽 20명",{tone:"ok"}),above(B,"비교 쪽 20명",{tone:"mute"}),under(A,`약한 사람 ${g[0].filter(v=>v).length}명`),under(B,`약한 사람 ${g[1].filter(v=>v).length}명`)]}; }},
      {n:"가짜 약",k:"직접 해보기",h:"알면 마음이 결과를 바꿔요",
       b:`<p>비교 쪽에는 겉모습이 같은 <b>가짜 약</b>(위약)을 줘요. 누가 진짜인지 모르게 하는 것이 <b>눈가림</b>이에요. 진짜 좋아진 차이는 10점이에요.</p>`,
       c:S=>{ const [a,b]=seen(S.dsn); return ctl(picks("시험 방법","dsn",D.map(d=>d[0]),S.dsn))+`<p>약 쪽 ${a}점, 비교 쪽 ${b}점으로 보여서 차이가 <b>${a-b}점</b>이에요. ${S.dsn?"기대와 실망이 점수에 섞여서 약이 더 좋아 보여요.":"아무도 몰라서 진짜 차이만 남아요."}</p>`; },
       r:`공정하게 비교하는 방법은 약과 의학 앱의 ‘공정하게 비교하는 법’에서 더 봐요.`,
       scene:S=>{ const [a,b]=seen(S.dsn), v1=part("epidemic4Vial","v1",-290,-70,{m:"sun",icon:"shield"}), B=[v1], bars=[a,b,REAL-CTRL].map((v,i)=>part("bar","r"+i,-110+i*150,0,{h:Math.max(4,v*2.4),m:["acc","steel","green"][i],grow:1,delay:i*50})); if(S.dsn<2) B.push(part("epidemic4Vial","v2",-290,70,{m:"sun",icon:"shield"})); return {B:[...B,...bars],L:[above(v1,"진짜 약",{tone:"mute"}),...(S.dsn<2?[under(B[1],"가짜 약",{tone:"mute"})]:[]),above(bars[0],a+"점"),above(bars[1],b+"점"),above(bars[2],(REAL-CTRL)+"점",{tone:"ok"}),under(bars[0],"약 쪽"),under(bars[1],"비교 쪽"),under(bars[2],"진짜 차이",{tone:"ok"})]}; }},
      {n:"사람 수",k:"직접 해보기",h:"적은 사람은 우연에 흔들려요",legend:SIM,
       b:`<p>진짜 효과가 50%인 백신을 8번 시험했어요. 한 쪽에 몇 명을 넣느냐에 따라 <b>결과가 얼마나 흔들리는지</b> 봐요.</p>`,
       c:S=>{ const t=trial(NS[S.ni],S.sdt), lo=Math.round(Math.min(...t)*100), hi=Math.round(Math.max(...t)*100); return ctl(picks("한 쪽 사람 수","ni",NS.map(n=>num(n)+"명"),S.ni)+act("again2","다시 시험하기",1))+`<p>결과가 <b>${lo}%~${hi}%</b>로 나왔어요. ${S.ni===2?"사람이 많으면 진짜 값 50% 가까이 모여요.":"사람이 적으면 우연히 크게 흔들려서 믿기 어려워요."}</p>`; },
       r:`그래서 효과를 확인하는 3상은 수천~수만 명을 모아요. 걸리는 사람이 드물수록 더 많이 필요해요.`,
       scene:S=>{ const t=trial(NS[S.ni],S.sdt), B=chart(t.map(v=>v),{sp:66,w:48,d:64,unit:170,id:"t",lag:30,tone:i=>Math.abs(t[i]-.5)<=.1?"acc":"sun"}), lo=t.indexOf(Math.min(...t)), hi=t.indexOf(Math.max(...t)), yl=33*lo-t[lo]*170, yh=33*hi-t[hi]*170, dl=-26+(yl<yh?Math.min(0,yh-40-yl):0), dh=-26+(yh<=yl?Math.min(0,yl-40-yh):0); return {B,L:[above(B[lo],Math.round(t[lo]*100)+"%",{tone:"mute",dy:dl}),...(hi!==lo?[above(B[hi],Math.round(t[hi]*100)+"%",{tone:"mute",dy:dh})]:[]),under(B[0],"1번째 시험"),under(B[7],"8번째")]}; }},
      {n:"드문 부작용",k:"직접 해보기",h:"드문 일은 많이 써 봐야 보여요",legend:EX,
       b:`<p>1만 명에 1명꼴로 생기는 드문 부작용이 있다고 해 봐요. 쓰는 사람이 적으면 한 번도 못 볼 수 있어요.</p>`,
       c:S=>{ const n=RN[S.rare], p=seenP(n); return ctl(picks("쓰는 사람","rare",RN.map(x=>num(x)+"명"),S.rare))+`<p>${num(n)}명이 쓰면 한 번이라도 볼 확률이 <b>${fp(p)}</b>예요. ${n<=1000?"시험이 끝나도 이 부작용은 모르고 지나가기 쉬워요.":n<=10000?"절반을 넘었지만 아직 놓칠 수 있어요.":"이만큼 쓰면 거의 틀림없이 보여요."}</p>`; },
       r:`그래서 허가 뒤에도 4상처럼 계속 지켜봐요. 이상 반응 신고를 모으고 살펴요.`,
       scene:S=>{ const v=RN.map(seenP), B=chart(v,{sp:78,w:56,d:64,unit:170,id:"rr",lag:40,tone:i=>i===S.rare?"sun":"acc"}); return {B,L:[above(B[S.rare],fp(v[S.rare]),{tone:"sun"}),...B.map((b,i)=>under(b,RS[i]))]}; }},
      {n:"중간 점검",k:"직접 해보기",h:"독립된 위원회가 지켜봐요",
       b:`<p>시험 중에 독립된 <b>위원회</b>가 숫자를 살펴요. 3, 6, 9달에 점검해서 두 쪽 차이가 15명 이상이면 알려요.</p>`,
       c:S=>{ const [a,b]=mon(S.md,S.mo), st=stopAt(S.md); return ctl(picks("시험에서 보이는 일","md",MODES.map(m=>m[0]),S.md)+range("지난 달","mo",S.mo,1,12,1,S.mo+"달","1달","12달"))+`<p>${MODES[S.md][3]}이 약 쪽 ${a}명, 비교 쪽 ${b}명이에요. ${st&&S.mo>=st?`<b>${st}달 점검</b>에서 알렸어요. ${S.md===1?"해로움이 보이면 멈춰요.":"비교 쪽도 보호해요."}`:"아직은 계속 지켜봐요."}</p>`; },
       r:`멈출 규칙은 미리 정해 둬요. 숫자는 예시예요.`,
       scene:S=>{ const [a,b]=mon(S.md,S.mo), st=stopAt(S.md), ck=part("clock","ck",-250,0,{t:S.mo/12,w:80,d:80,h:96}), A=part("bar","A",-20,0,{h:Math.max(4,a*3.2),m:"acc",grow:1}), B=part("bar","B",130,0,{h:Math.max(4,b*3.2),m:S.md===1?"bad":"steel",grow:1}); return {B:[ck,A,B],L:[above(ck,S.mo+"달째",{tone:"mute"}),above(A,a+"명"),above(B,b+"명"),under(A,"약 쪽"),under(B,"비교 쪽"),...(st&&S.mo>=st?[under(ck,`${st}달 점검: 알려요`,{tone:"sun"})]:[])],V:[[250,0,150]]}; }}
    ]};
})();

const WASHWATER=(()=>{
  const SRC=[["섞인 도시","하수가 마시는 물에 섞이면 병원체가 물을 타고 많은 사람에게 건너가요. 스노가 본 콜레라가 이런 길이에요.",7],["관이 새는 도시","관이 낡아 새면 일부가 섞여요. 한 곳만 새도 그 물을 같이 쓰는 사람들이 위험해져요.",3],["나눈 도시","마시는 물과 하수를 따로 흘려보내고 하수는 처리해요. 병이 건너가는 길이 끊겨요.",0]];
  const ST=[["처음 물",100000,"10만","강이나 우물에서 막 길어 온 물이에요."],["가라앉히기",10000,"1만","흙과 큰 알갱이가 가라앉으면서 병원체도 함께 줄어요."],["거르기",1000,"1천","모래 같은 거름층을 지나며 더 작은 것까지 걸러져요."],["소독하기",1,"1","소독약이나 빛으로 남은 병원체를 못 쓰게 만들어요."]];
  const HW=[["흐르는 물에 헹궈요",3],["물에 손을 적셔요",0],["깨끗한 수건이나 바람으로 말려요",4],["구석구석 20~30초 문질러요",2],["비누를 묻혀 거품을 내요",1]], STATE=["손이 더러워요","손이 젖었어요","거품이 났어요","구석구석 문질렀어요","물에 헹궜어요","깨끗해요"], NAMES=["적시기","비누칠","문지름","헹굼","말림"];
  const keep=(soap,t)=>Math.exp(-t*(soap?.15:.03)), perm=(()=>{ const r=rng(3), o=seq(24,i=>i); for(let i=23;i>0;i--){ const j=Math.floor(r()*(i+1)); [o[i],o[j]]=[o[j],o[i]]; } return o; })();
  const KIDS=50, BASE=.2, CUT=.3, sick=w=>{ const nw=Math.round(KIDS*w), nn=KIDS-nw, cn=Math.round(nn*BASE), cw=Math.round(nw*BASE*(1-CUT)); return {nw,nn,cn,cw,tot:cn+cw}; };
  const rate=(a,t)=>.02+.06*(1-a)+.04*(1-t), reach=d=>90/(1+d/25);
  return {id:"washwater",title:"깨끗한 물과 손 씻기",sub:"물길을 나누고 손을 씻는 것이 가장 오래된 방패예요.",legend:EX,key:"상하수도 정수 손 씻기 비누 위생 화장실 설사 콜레라",
    init:()=>({step:0,src:0,stage:0,seq:[],bad:-1,pick:-1,soap:1,t:15,w:5,a:4,tl:3,dist:6}), enter:S=>{ S.seq=[]; S.bad=-1; },
    changed:(S,k)=>{ if(k==="pick"){ const i=S.pick; if(!S.seq.includes(i)){ if(HW[i][1]===S.seq.length){ S.seq.push(i); S.bad=-1; } else S.bad=i; } } },
    acts:{clear:S=>{ S.seq=[]; S.bad=-1; }},
    goals:[["물길을 나눈 도시",0],["물이 깨끗해지는 과정",1],["손 씻는 순서",2],["비누가 하는 일",3],["손 씻기 연구가 말하는 것",4],["물과 화장실이 없을 때",5],["손 씻을 곳을 가까이",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["아픈 마을 사람",SRC[S.src][2]+"명 / 12명",1]]; if(s===1) return [["1리터의 병원체",num(ST[S.stage][1])+"마리",1]];
      if(s===2) return [["손 상태",STATE[S.seq.length],1],["놓은 칸",S.seq.length+" / 5",0]]; if(s===3) return [["남은 병원체",Math.round(keep(S.soap,S.t)*100)+"%",1],["문지른 시간",S.t+"초",0]];
      if(s===4){ const k=sick(S.w/10); return [["손 씻는 아이",k.nw+"명 / 50명",0],["아픈 아이",k.tot+"명",1]]; }
      if(s===5) return [["천 명 중 한 달에",Math.round(rate(S.a/10,S.tl/10)*1000)+"명",1]]; return [["손 씻는 곳까지",S.dist*10+"m",0],["씻는 사람",Math.round(reach(S.dist*10))+"%",1]]; },
    steps:[
      {n:"물길",k:"직접 해보기",h:"마시는 물과 하수를 나눠요",
       b:`<p>스노가 손잡이를 뺀 뒤에도 도시는 오래 앓았어요. 런던은 1850년대 말부터 큰 <b>하수도</b>를 짓기 시작해 물길을 나눴어요.</p>`,
       c:S=>ctl(picks("도시의 모습","src",SRC.map(s=>s[0]),S.src))+`<p>${SRC[S.src][1]}</p>`,
       r:`물에서 퍼지는 병 이야기는 앞 장의 ‘존 스노와 콜레라 지도’에서 이어져요.`,
       scene:S=>{ const k=SRC[S.src][2], sw=part("epidemic4Folk","sw",-270,-70,{who:"IIIIII",look:"germ",cols:3,w:100,d:70}), hb=part("hub","tr",-270,110,{icon:"gear",m:"green"}), well=part("bucket","well",-20,-70,{n:3,max:6}), ppl=part("epidemic4Folk","ppl",230,-70,{who:"I".repeat(k)+"S".repeat(12-k),cols:4,w:130,d:100}), bad=S.src<2;
         return {B:[sw,hb,well,ppl],L:[above(sw,"하수",{tone:"mute"}),under(hb,"하수 처리"),above(well,"마시는 물",{tone:bad?"bad":"ok"}),above(ppl,`아픈 사람 ${k}명`,{tone:k?"bad":"ok"}),under(ppl,"마을 사람 12명")],W:[{...link(sw,well),tone:bad?"road":"cut",flow:bad?go2(S.src?3:1.6,"bad",S.src?1:3):null},{...link(well,ppl),flow:go2(1.8,bad?"bad":"green",2)},{...link(sw,hb,{turn:"y"}),flow:S.src===2?go2(1.8,"sun",2):null}]}; }},
      {n:"정수",k:"직접 해보기",h:"물이 한 단계씩 깨끗해져요",legend:"병원체 수는 설명을 위해 만든 예시예요. 막대는 10배마다 한 칸씩 올라가는 눈금이에요.",
       b:`<p>강물이 수돗물이 되기까지 세 단계를 거쳐요. 단계마다 병원체가 몇 분의 1로 줄어요. 슬라이더로 단계를 옮겨 봐요.</p>`,
       c:S=>ctl(range("거친 단계","stage",S.stage,0,3,1,ST[S.stage][0],"처음 물","소독 뒤"))+`<p>${ST[S.stage][3]} 물 1리터에 병원체가 <b>${num(ST[S.stage][1])}마리</b>쯤 남았어요.</p>`,
       r:`하수를 깨끗이 처리하는 이야기는 도시 앱의 ‘하수 처리’에서 한 번 더 봐요. 정수장마다 방법은 달라요.`,
       scene:S=>{ const B=chart(ST.map(x=>Math.log10(x[1])+.3),{sp:120,w:76,d:64,unit:32,id:"st",lag:40,tone:i=>i===S.stage?"sun":i>S.stage?"steel":"acc"}); return {B,L:[...B.map((b,i)=>above(b,ST[i][2]+"마리",{tone:i===S.stage?"sun":"mute"})),...B.map((b,i)=>under(b,ST[i][0]))]}; }},
      {n:"손 순서",k:"직접 해보기",h:"손 씻기 순서를 맞춰 봐요",
       b:`<p>손 씻기에도 순서가 있어요. 다섯 가지 일을 순서대로 눌러 보세요. 틀리면 알려 줘요.</p>`,
       c:S=>ctl(`<div class="lb">${S.seq.length<5?`${S.seq.length+1}번째로 할 일`:"모두 놓았어요"}</div><div class="picks">${HW.map((t,i)=>`<button type="button" data-set="pick" data-val="${i}" aria-pressed="${S.seq.includes(i)}">${t[0]}</button>`).join("")}</div>`+act("clear","다시 하기",1))+`<p>${S.seq.length===5?"<b>모두 맞췄어요!</b> 비누칠은 구석구석, 20~30초가 목표예요.":S.bad>=0?`그건 ${HW[S.bad][1]+1}번째 일이에요. 지금은 ${S.seq.length+1}번째 차례예요.`:"하나씩 눌러서 순서를 채워요."}</p>`,
       scene:S=>{ const n=S.seq.length, sk=part("epidemic4Sink","sk",-230,0,{on:n===1||n===4,foam:n>=2&&n<4}), B=chart(seq(5,i=>i<n?1:.25),{x:0,sp:86,w:46,d:56,unit:90,id:"hw",lag:20,tone:i=>i<n?"green":"steel"}); return {B:[sk,...B],L:[above(sk,STATE[n],{tone:n===5?"ok":"sun"}),...B.map((b,i)=>under(b,NAMES[i],{tone:i<n?"ok":"mute"}))]}; }},
      {n:"비누",k:"직접 해보기",h:"비누는 기름막을 떼어 내요",legend:"남는 비율은 설명을 위해 만든 예시 계산이에요.",
       b:`<p>손에는 얇은 기름막이 있고 병원체가 거기에 붙어요. <b>비누</b>는 한쪽 끝은 기름에, 다른 끝은 물에 붙어서 기름막을 떼어 내요.</p>`,
       c:S=>{ const k=keep(S.soap,S.t); return ctl(picks("씻는 방법","soap",["물만","비누와 물"],S.soap)+range("문지르는 시간","t",S.t,0,30,5,S.t+"초","0초","30초"))+`<p>${S.t}초 뒤에 병원체가 <b>${Math.round(k*100)}%</b> 남았어요. ${S.soap?"비누가 있으면 같은 시간에 훨씬 많이 씻겨 가요.":"물만으로는 기름막에 붙은 것이 잘 안 떨어져요."}</p>`; },
       r:`비누는 병원체를 죽이기보다 떼어 내 흘려보내요. 그래서 문지르는 시간이 중요해요.`,
       scene:S=>{ const k=keep(S.soap,S.t), left=Math.round(24*k), gone=new Set(perm.slice(0,24-left)), who=seq(24,i=>gone.has(i)?".":"I").join(""), hand=part("epidemic4Folk","hand",-130,0,{who,look:"germ",cols:6,w:170,d:110}), sk=part("epidemic4Sink","sk",200,0,{on:S.t>0,foam:S.soap&&S.t>0}); return {B:[hand,sk],L:[above(hand,`남은 병원체 ${left}개`,{tone:left>6?"bad":"ok"}),under(hand,"손 (24개에서 시작)"),under(sk,S.soap?"비누와 물":"물만")],W:[{...link(hand,sk),flow:S.t>0?go2(2,"sun",2):null}]}; }},
      {n:"연구",k:"직접 해보기",h:"씻는 사람이 많을수록 줄어요",legend:"아이 수와 비율은 설명을 위해 만든 예시예요.",
       b:`<p>여러 연구를 모아 보면 손 씻기는 설사 질환과 호흡기 질환의 위험을 줄이는 쪽이에요. 예시 마을 아이 50명으로 계산해 봐요.</p>`,
       c:S=>{ const k=sick(S.w/10), z=sick(0); return ctl(range("손을 잘 씻는 아이","w",S.w,0,10,1,S.w*10+"%","없음","모두"))+`<p>한 달에 아픈 아이가 <b>${z.tot}명</b>에서 <b>${k.tot}명</b>이 됐어요. 빨강은 아픈 아이, 초록은 씻는 아이, 파랑은 안 씻는 아이예요.</p>`; },
       r:`줄어드는 정도는 연구와 지역마다 달라요. 여기서는 씻는 아이의 위험이 30% 낮다고 가정했어요.`,
       scene:S=>{ const k=sick(S.w/10), z=sick(0), who="I".repeat(k.cn)+"S".repeat(k.nn-k.cn)+"I".repeat(k.cw)+"R".repeat(k.nw-k.cw), f=part("epidemic4Folk","kids",-110,0,{who,cols:10,w:250,d:140}), b0=part("bar","b0",120,0,{h:Math.max(4,z.tot*14),m:"steel",grow:1}), b1=part("bar","b1",230,0,{h:Math.max(4,k.tot*14),m:"acc",grow:1}); return {B:[f,b0,b1],L:[above(f,`손 씻는 아이 ${k.nw}명`,{tone:"ok"}),above(b0,z.tot+"명",{tone:"mute"}),above(b1,k.tot+"명",{tone:"sun"}),under(b0,"아무도 안 씻음"),under(b1,"지금")]}; }},
      {n:"물과 화장실",k:"직접 해보기",h:"없으면 어떤 일이 생길까요?",legend:"그림 한 명은 25명이에요. 걸리는 비율은 설명을 위해 만든 예시예요.",
       b:`<p>마을에 깨끗한 물과 화장실이 얼마나 있느냐에 따라 병이 건너가는 길이 달라져요. 두 슬라이더를 움직여 봐요.</p>`,
       c:S=>{ const r=rate(S.a/10,S.tl/10), n=Math.round(r*1000); return ctl(range("깨끗한 물을 쓰는 사람","a",S.a,0,10,1,S.a*10+"%","없음","모두")+range("화장실을 쓰는 사람","tl",S.tl,0,10,1,S.tl*10+"%","없음","모두"))+`<p>천 명 중 한 달에 설사병에 걸리는 사람이 약 <b>${n}명</b>이에요. 둘 다 갖추면 ${Math.round(rate(1,1)*1000)}명이에요.</p>`; },
       r:`물과 화장실이 부족하면 물 길으러 가는 시간도 들고, 아이들이 아파서 학교에 못 가기도 해요.`,
       scene:S=>{ const r=rate(S.a/10,S.tl/10), k=Math.max(1,Math.round(r*40)), sk=part("epidemic4Sink","sk",-270,0,{on:S.a>=5}), f=part("epidemic4Folk","ppl",10,0,{who:"I".repeat(Math.min(40,k))+"S".repeat(40-Math.min(40,k)),cols:8,w:170,d:120}), wc=part("tower","wc",250,0,{w:60,d:50,h:64,st:S.tl>=5?"ok":"off"}); return {B:[sk,f,wc],L:[under(sk,S.a>=5?"깨끗한 물":"물이 부족해요",{tone:S.a>=5?"ok":"bad"}),above(f,`아픈 사람 ${Math.round(r*1000)}명 / 1,000명`,{tone:r>.07?"bad":"sun"}),under(wc,S.tl>=5?"화장실":"화장실이 부족해요",{tone:S.tl>=5?"ok":"bad"})],W:[{...link(sk,f),flow:go2(2,S.a>=5?"green":"bad",2)},{...link(f,wc),flow:go2(2,S.tl>=5?"green":"bad",1)}]}; }},
      {n:"가까이",k:"직접 해보기",h:"손 씻는 곳은 가까울수록 써요",legend:"씻는 비율은 설명을 위해 만든 예시 식(90 ÷ (1 + 거리 ÷ 25))이에요.",
       b:`<p>알아도 귀찮으면 안 씻게 돼요. 그래서 <b>손 씻는 곳</b>을 어디에 두느냐도 공중보건이에요. 거리를 바꿔 봐요.</p>`,
       c:S=>{ const d=S.dist*10; return ctl(range("손 씻는 곳까지 거리","dist",S.dist,0,10,1,d+"m","바로 옆","100m"))+`<p>${d}m 떨어지면 약 <b>${Math.round(reach(d))}%</b>가 씻어요. ${d<=20?"가까이 있으니 쉽게 씻어요.":d<=50?"조금 멀어지니 건너뛰는 사람이 늘어요.":"너무 멀어서 대부분 그냥 지나쳐요."}</p>`; },
       r:`학교와 식당에서는 손 씻는 곳을 입구 가까이에 두고 비누가 떨어지지 않게 챙겨요.`,
       scene:S=>{ const d=S.dist*10, n=Math.round(20*reach(d)/100), sk=part("epidemic4Sink","sk",20-(d/100)*280,0,{on:1,foam:1}), f=part("epidemic4Folk","ppl",230,0,{who:"R".repeat(n)+"S".repeat(20-n),cols:5,w:130,d:100}); return {B:[sk,f],L:[above(sk,"손 씻는 곳",{tone:"sun"}),above(f,`씻는 사람 ${n}명 / 20명`,{tone:n>12?"ok":"bad"}),under(f,"초록은 씻는 사람")],W:[{...link(f,sk),flow:go2(2.4-d/80,"green",Math.max(1,Math.round(n/6)))}],V:[[-270,0,100],[300,0,100]]}; }}
    ]};
})();

const AIRSHARE=(()=>{
  // 위험 = 1 − e^(−x), x = 감염된 1명 × 5 × 시간 ÷ 갈아 주는 공기 양(㎥/시간). 숨 쉬는 양과 내쉬는 알갱이 양을 어림해 합친 값이에요.
  const risk=(Q,t,k=1)=>1-Math.exp(-5*t*k/Q), fp=p=>p<.001?"0.1% 미만":p<.1?(p*100).toFixed(1)+"%":Math.round(p*100)+"%";
  const ACH=[.5,1,2,4,6,12], ROOMS=[["작은 방",30],["큰 방",90]];
  const COMBO=[["아무것도 안 함",0,0,0,"없음"],["창문 열기",1,0,0,"창문"],["공기 청정기",0,1,0,"청정기"],["모두 마스크",0,0,1,"마스크"],["창문 + 마스크",1,0,1,"창문+마스크"],["모두 함께",1,1,1,"모두"]];
  const comboRisk=c=>{ const [,w,p,m]=COMBO[c]; return risk((1+3*w+2*p)*100,1,m?.36:1); };
  const MASK=[["천 마스크",.4],["수술용 마스크",.6],["고성능 필터 마스크",.95]];
  const PLACE=[["작은 교실",60,130,100],["환기 잘 되는 큰 방",900,220,160],["야외",3000,300,200]];
  const co2=(n,a)=>Math.round(420+n*.018/(ACH[a]*150)*1e6);
  const TOOL=[["열린 창","바깥 공기가 덥거나 춥거나 시끄러우면 열기 어려워요. 바람이 안 통하는 방도 있어요."],["공기 청정기","방 크기에 맞아야 하고 필터를 갈아야 해요. 이산화탄소는 줄이지 못해요."],["마스크","틈이 있으면 효과가 줄고, 쓰기 어려운 사람도 있어요."],["거리 두기","작은 알갱이는 멀리 떠다녀서 오래 같이 있으면 거리만으로는 모자라요."]];
  return {id:"airshare",title:"같은 공기를 나누는 방",sub:"방 안의 공기는 모두의 것이라서, 공기를 다루는 일이 곧 방패예요.",legend:"예시 계산이에요. 감염된 사람 1명이 있는 방을 가정했어요.",key:"환기 공기 청정기 마스크 필터 이산화탄소 비말 에어로졸 밀폐",
    init:()=>({step:0,room:0,tt:6,ai:1,combo:0,mt:1,leak:1,place:0,pt:4,n:10,ci:1,tool:0}),
    goals:[["알갱이가 쌓이는 모습",0],["환기가 위험을 줄이는 법",1],["도구를 겹쳐 쓰기",2],["마스크가 맞는 정도",3],["닫힌 곳과 트인 곳",4],["이산화탄소 신호",5],["도구마다 한계",6]],
    hud:S=>{ const s=S.step; if(s===0){ const i=Math.round(S.tt*10/60*100*30/ROOMS[S.room][1]); return [["지난 시간",S.tt*10+"분",0],["알갱이 농도",i+" (상대값)",1]]; }
      if(s===1){ const a=ACH[S.ai]; return [["공기를 가는 횟수",a+"번 / 시간",0],["한 시간 위험",fp(risk(a*100,1)),1]]; } if(s===2) return [["고른 것",COMBO[S.combo][0],0],["한 시간 위험",fp(comboRisk(S.combo)),1]];
      if(s===3){ const p=Math.round(MASK[S.mt][1]*(1-S.leak/10)*100); return [["필터 성능",Math.round(MASK[S.mt][1]*100)+"%",0],["실제로 막는 정도",p+"%",1]]; }
      if(s===4){ const t=S.pt*15, r=risk(PLACE[S.place][1],t/60); return [["함께 있는 시간",t+"분",0],["옆 사람 위험",fp(r),1]]; }
      if(s===5){ const p=co2(S.n,S.ci); return [["이산화탄소",num(p)+"ppm",1],["환기 상태",p<1000?"괜찮은 편":p<1500?"모자라요":"많이 모자라요",0]]; } return [["도구",TOOL[S.tool][0],1]]; },
    steps:[
      {n:"쌓이는 알갱이",k:"직접 해보기",h:"닫힌 방에서는 쌓이기만 해요",legend:"농도는 작은 방에서 1시간 뒤를 100으로 둔 상대값이에요(환기 없음).",
       b:`<p>숨 쉬고 말할 때 나오는 작은 알갱이는 한동안 공기 중에 떠 있어요. 창을 닫은 방에서는 <b>쌓이기만</b> 해요.</p>`,
       c:S=>{ const i=Math.round(S.tt*10/60*100*30/ROOMS[S.room][1]); return ctl(picks("방 크기","room",ROOMS.map(r=>r[0]),S.room)+range("지난 시간","tt",S.tt,0,12,1,S.tt*10+"분","0분","120분"))+`<p>${S.tt*10}분 뒤 알갱이 농도가 <b>${i}</b>예요. ${S.room?"같은 양도 큰 방은 3배 넓게 퍼져서 천천히 쌓여요.":"환기가 없으니 시간이 갈수록 계속 올라가요."}</p>`; },
       r:`방이 클수록 같은 양이 더 넓게 퍼져 농도가 낮아져요. 그래서 방 크기와 사람 수가 중요해요.`,
       scene:S=>{ const i=S.tt*10/60*100*30/ROOMS[S.room][1], n=Math.min(40,Math.round(i/5)), big=S.room, me=part("person","me",-290,0,{m:"bad"}), rm=part("epidemic4Folk","air",-30,0,{who:"I".repeat(n)||".",look:"germ",cols:big?8:6,w:big?200:140,d:big?150:100}), nb=part("person","nb",230,0,{m:"acc"}); return {B:[me,rm,nb],L:[under(me,"감염된 사람"),above(rm,`알갱이 농도 ${Math.round(i)}`,{tone:i>100?"bad":"sun"}),under(nb,"옆 사람")],W:[{...link(me,rm),flow:S.tt?go2(1.8,"bad",2):null},{...link(rm,nb),flow:n>8?go2(2,"bad",Math.min(3,Math.ceil(n/12))):null}],V:[[-300,0,100],[300,0,100]]}; }},
      {n:"갈아 주기",k:"직접 해보기",h:"새 공기가 위험을 낮춰요",legend:"100㎥ 방, 감염된 사람 1명, 1시간 기준의 예시 계산이에요.",
       b:`<p><b>환기</b>는 방의 공기를 한 시간에 몇 번 새 공기로 바꾸는지로 말해요. 위험은 대략 만드는 알갱이 ÷ 갈아 주는 공기예요.</p>`,
       c:S=>{ const a=ACH[S.ai], r=risk(a*100,1); return ctl(range("공기를 가는 횟수","ai",S.ai,0,5,1,a+"번 / 시간","0.5번","12번"))+`<p>시간당 ${a}번 갈면 한 시간 동안 옆 사람이 걸릴 위험이 약 <b>${fp(r)}</b>예요. 횟수를 두 배로 하면 위험은 대략 절반이에요.</p>`; },
       r:`환기 계산은 열과 냉난방 앱의 ‘환기’에서 자세히 봐요. 여기 숫자는 어림값이에요.`,
       scene:S=>{ const a=ACH[S.ai], g=part("globe","out",-300,0,{}), k=Math.max(1,Math.round(24/(a/.5))), rm=part("epidemic4Folk","air",-20,0,{who:"I".repeat(k),look:"germ",cols:6,w:150,d:100}), fan=part("hub","fan",270,0,{icon:"loop",m:"teal"}), d=3/Math.sqrt(a), n=Math.min(4,Math.ceil(a/2)); return {B:[g,rm,fan],L:[under(g,"바깥 공기"),above(rm,`알갱이 ${k}개`,{tone:a>=4?"ok":"sun"}),under(fan,"내보내요")],W:[{...link(g,rm),flow:go2(d,"green",n)},{...link(rm,fan),flow:go2(d,"bad",n)}]}; }},
      {n:"겹쳐 쓰기",k:"직접 해보기",h:"창문, 청정기, 마스크를 합쳐요",legend:"환기량과 마스크 효과는 설명을 위해 정한 예시예요.",
       b:`<p>도구 하나로 모자라면 <b>겹쳐서</b> 써요. 창문은 환기를 늘리고, 청정기는 알갱이를 걸러 내고, 마스크는 나오고 들어가는 양을 줄여요.</p>`,
       c:S=>{ const r=comboRisk(S.combo), r0=comboRisk(0); return ctl(picks("고르기","combo",COMBO.map(c=>c[0]),S.combo))+`<p>${COMBO[S.combo][0]}: 한 시간 위험이 약 <b>${fp(r)}</b>예요. ${S.combo?`아무것도 안 할 때(${fp(r0)})의 ${Math.round(r/r0*100)}%예요.`:"가장 기준이 되는 값이에요."}</p>`; },
       r:`도구를 겹치면 위험이 곱해져서 줄어요. 하나가 놓친 것을 다른 하나가 막아 줘요.`,
       scene:S=>{ const v=COMBO.map((_,i)=>comboRisk(i)), B=chart(v,{sp:92,w:60,d:64,unit:3300,id:"cb",lag:40,tone:i=>i===S.combo?"sun":"acc"}); return {B,L:[above(B[S.combo],fp(v[S.combo]),{tone:"sun"}),...B.map((b,i)=>under(b,COMBO[i][4],{dy:50}))]}; }},
      {n:"마스크",k:"직접 해보기",h:"맞게 써야 막아 줘요",legend:"필터 성능은 설명을 위해 정한 예시예요.",
       b:`<p>마스크는 <b>필터</b>가 알갱이를 거르고, 옆 틈으로는 그냥 지나가요. 막는 정도 = 필터 성능 × 틈 없이 맞는 정도예요.</p>`,
       c:S=>{ const f=MASK[S.mt][1], p=Math.round(f*(1-S.leak/10)*100); return ctl(picks("마스크","mt",MASK.map(m=>m[0]),S.mt)+range("옆 틈","leak",S.leak,0,5,1,S.leak*10+"%","꼭 맞음","많이 벌어짐"))+`<p>필터가 ${Math.round(f*100)}%라도 틈이 ${S.leak*10}%면 실제로는 <b>${p}%</b>만 막아요. 코와 턱에 맞춰 쓰는 일이 중요해요.</p>`; },
       r:`필터 성능은 마스크마다 달라요. 같은 마스크도 틈이 크면 효과가 크게 줄어요.`,
       scene:S=>{ const p=MASK[S.mt][1]*(1-S.leak/10), k=Math.round(20*p), f=part("epidemic4Folk","in",-150,0,{who:"X".repeat(k)+"I".repeat(20-k),look:"germ",cols:5,w:130,d:100}), me=part("person","me",200,0,{m:"acc"}); return {B:[f,me],L:[above(f,`막힌 알갱이 ${k}개 / 20개`,{tone:k>14?"ok":"sun"}),under(me,MASK[S.mt][0])],W:[{...link(f,me),flow:go2(1.8,"bad",20-k>8?3:2)}]}; }},
      {n:"닫힌 곳",k:"직접 해보기",h:"어디에 있느냐도 달라요",legend:"방 크기와 환기량은 설명을 위해 정한 예시예요.",
       b:`<p>같은 사람이 같은 시간을 보내도, <b>어디에서</b> 보내느냐에 따라 위험이 달라요. 감염된 사람 1명과 20명이 함께 있어요.</p>`,
       c:S=>{ const [nm,Q]=PLACE[S.place], t=S.pt*15, r=risk(Q,t/60); return ctl(picks("장소","place",PLACE.map(p=>p[0]),S.place)+range("함께 있는 시간","pt",S.pt,1,12,1,t+"분","15분","180분"))+`<p>${nm}에서 ${t}분 함께 있으면 옆 사람이 걸릴 위험이 약 <b>${fp(r)}</b>이고, 20명이면 평균 <b>${(r*20).toFixed(1)}명</b>이에요.</p>`; },
       r:`트인 곳도 위험이 0은 아니에요. 오래, 가까이, 마스크 없이 있으면 올라가요.`,
       scene:S=>{ const [nm,Q,w,d]=PLACE[S.place], t=S.pt*15, r=risk(Q,t/60), k=Math.round(20*r), f=part("epidemic4Folk","ppl",0,0,{who:"I".repeat(k)+"S".repeat(20-k),cols:5,w,d}); return {B:[f],L:[above(f,`평균 ${(r*20).toFixed(1)}명이 걸려요`,{tone:r>.03?"bad":"ok"}),under(f,nm)]}; }},
      {n:"CO2 신호",k:"직접 해보기",h:"공기가 탁한지 숫자로 봐요",legend:"150㎥ 방에서 어림한 값이에요. 기준은 나라와 기관마다 달라요.",
       b:`<p>사람은 숨을 쉴 때 <b>이산화탄소</b>도 내보내요. 환기가 모자란 방은 이 값이 올라서, 병원체가 있는지는 몰라도 공기가 얼마나 갈렸는지는 알려 줘요.</p>`,
       c:S=>{ const p=co2(S.n,S.ci); return ctl(range("방에 있는 사람","n",S.n,2,30,2,S.n+"명","2명","30명")+picks("공기를 가는 횟수","ci",ACH.slice(0,4).map(a=>a+"번"),S.ci))+`<p>이산화탄소가 <b>${num(p)}ppm</b>이에요. 보통 1,000ppm 아래면 환기가 괜찮은 편이라고 봐요. 바깥 공기는 약 420ppm이에요.</p>`; },
       r:`이산화탄소 값은 환기가 잘 되는지 알려 주는 신호예요. 공기 청정기는 이 값을 줄이지 못해요.`,
       scene:S=>{ const p=co2(S.n,S.ci), mo=part("monitor","co2",-250,0,{text:num(p),fs:19,st:p>=1500?"bad":p>=1000?"busy":"ok"}), f=part("epidemic4Folk","ppl",10,0,{who:"S".repeat(S.n),cols:Math.ceil(S.n/3),w:150,d:110}), fan=part("hub","fan",260,0,{icon:"loop",m:"teal"}); return {B:[mo,f,fan],L:[above(mo,"이산화탄소 ppm",{tone:p>=1000?"bad":"ok"}),under(f,S.n+"명"),under(fan,`시간당 ${ACH[S.ci]}번`)],W:[{...link(f,fan),flow:go2(3/Math.sqrt(ACH[S.ci]),"sun",2)}]}; }},
      {n:"한계",k:"직접 해보기",h:"도구마다 구멍이 있어요",
       b:`<p>어떤 도구도 완벽하지 않아요. 도구를 하나씩 눌러서 <b>한계</b>가 무엇인지 알아봐요.</p>`,
       c:S=>ctl(picks("도구","tool",TOOL.map(t=>t[0]),S.tool))+`<p>${TOOL[S.tool][1]}</p>`,
       r:`도구마다 구멍이 있어서, 여러 겹을 함께 쓰면 구멍이 서로 가려 줘요.`,
       scene:S=>{ const t=S.tool; if(t===0){ const g=part("globe","g",-230,0,{}), tw=part("tower","tw",120,0,{icon:"loop"}); return {B:[g,tw],L:[under(g,"바깥 공기"),under(tw,"창문을 열어요")],W:[{...link(g,tw),flow:go2(2,"green",2)}]}; }
         if(t===1){ const p=part("hub","pu",-150,0,{icon:"shield",m:"teal"}), f=part("epidemic4Folk","air",130,0,{who:"IIII",look:"germ",cols:2,w:100,d:80}); return {B:[p,f],L:[under(p,"공기 청정기"),above(f,"이산화탄소는 그대로",{tone:"sun"})],W:[{...link(f,p),flow:go2(2,"bad",2)}]}; }
         if(t===2){ const a=part("person","a",-260,0,{m:"bad"}), f=part("epidemic4Folk","air",-10,0,{who:"III",look:"germ",cols:3,w:90,d:60}), b=part("person","b",240,0,{m:"acc"}); return {B:[a,f,b],L:[under(a,"마스크 쓴 사람"),above(f,"틈으로 새요",{tone:"bad"}),under(b,"옆 사람")],W:[{...link(a,f),flow:go2(2,"bad",1)},{...link(f,b),flow:go2(2,"bad",1)}]}; }
         const a=part("person","a",-280,0,{m:"bad"}), b=part("person","b",-60,0,{m:"acc"}), ck=part("clock","ck",190,0,{t:.8,w:80,d:80,h:96}); return {B:[a,b,ck],L:[under(a,"감염된 사람"),under(b,"2m 떨어진 사람"),above(ck,"오래 있으면",{tone:"sun"})],W:[{...link(a,b),flow:go2(3.4,"bad",1)}]}; }}
    ]};
})();

const AMR=(()=>{
  // 세균 1,000마리 가운데 견디는 세균이 1%. 세대마다 약한 세균은 2배(약이 있으면 2 × 0.05 = 0.1배), 견디는 세균은 약이 있어도 1.8배. 가득 차면(1,000마리) 비율대로 줄여요.
  const step1=(s,r,drug)=>{ s*=drug?.1:2; r*=1.8; const t=s+r; if(t>1000){ s*=1000/t; r*=1000/t; } return {s,r}; };
  const dyn=memo((k,len)=>{ let o={s:990,r:10}; const out=[o]; for(let g=0;g<len;g++){ o=step1(o.s,o.r,g<k); out.push(o); } return out; });
  const frac=o=>o.r/(o.s+o.r), fp=p=>p<.1?(p*100).toFixed(1)+"%":Math.round(p*100)+"%";
  const WHERE=[["병원","아주 아픈 사람이 모이고 약을 많이 써서, 견디는 세균이 생기고 퍼지기 쉬워요. 손 씻기와 소독이 중요해요."],["농장","동물에게 쓰는 항생제도 견디는 세균을 키워요. 고기, 물, 흙을 거쳐 사람에게 올 수 있어요. 나라마다 규칙이 달라요."],["마을","병원 밖에서도 약을 잘못 쓰거나 위생이 나쁘면 견디는 세균이 퍼져요. 손과 음식, 물이 길이 돼요."]];
  const SIT=[["감기에 항생제를 달라고 해요","감기는 바이러스가 일으켜서 항생제가 듣지 않아요. 부작용 위험만 생기고 견디는 세균만 남을 수 있어요.","VVVVII"+"XXXX","바이러스는 그대로예요"],["남은 약을 다른 사람에게 줘요","다른 사람의 병이나 몸에 맞는 약이 아닐 수 있어요. 필요 없이 쓴 약은 견디는 세균을 키워요.","IIIIII"+"XX","약이 안 맞아 세균이 남아요"],["검사로 세균을 확인해 약을 골라요","원인 세균과 잘 듣는 약을 확인하면 꼭 필요한 약만 정확히 쓸 수 있어요.","XXXXXXXXXI","정확히 맞는 약만 써요"]];
  const STG=["후보","동물시험","1상","2상","3상","허가"], left=(n,p,k)=>n*Math.pow(p/100,k), fn=v=>v>=10?num(v):v.toFixed(1);
  const PV=[0,25,50,75];
  return {id:"amr",title:"항생제가 안 듣는 세균",sub:"약을 쓸수록 약이 듣지 않는 세균이 살아남아 늘어나요.",legend:SIM,key:"항생제 내성 세균 바이러스 처방 농장 병원 신약 예방 선택",
    init:()=>({step:0,kind:0,dg:0,hist:[{s:990,r:10}],drug:1,k:3,where:0,sit:0,p:4,pv:2}), enter:S=>{ S.hist=[{s:990,r:10}]; },
    acts:{next:S=>{ if(S.hist.length<14){ const o=S.hist.at(-1); S.hist.push({...step1(o.s,o.r,S.drug),d:S.drug}); } }, reset:S=>{ S.hist=[{s:990,r:10}]; }},
    goals:[["세균에만 듣는 약",0],["견디는 세균이 늘어요",1],["약을 쓰는 양과 속도",2],["병원과 농장과 마을",3],["일반 원칙",4],["새 약이 드문 까닭",5],["예방이 가장 좋아요",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["병을 일으킨 것",S.kind?"바이러스":"세균",0],["항생제",S.dg?"넣었어요":"없어요",1]];
      if(s===1){ const o=S.hist.at(-1); return [["세대",(S.hist.length-1)+"번째",0],["세균",num(o.s+o.r)+"마리",0],["견디는 세균",fp(frac(o)),1]]; }
      if(s===2){ const d=dyn(S.k,10); return [["약을 쓴 세대",S.k+" / 10",0],["10세대 뒤 견디는 세균",fp(frac(d[10])),1]]; }
      if(s===3) return [["살펴보는 곳",WHERE[S.where][0],1]]; if(s===4) return [["상황",SIT[S.sit][0],1]];
      if(s===5) return [["허가까지 남는 후보",fn(left(1000,S.p*10,5))+"개",1]]; return [["감염이 줄어든 정도",PV[S.pv]+"%",0],["10세대 뒤 견디는 세균",fp(frac(dyn(4-S.pv,10)[10])),1]]; },
    steps:[
      {n:"세균에만",k:"직접 해보기",h:"바이러스에는 듣지 않아요",legend:"그림은 이해를 돕기 위한 모습이에요. 실제 세균은 눈에 보이지 않아요.",
       b:`<p><b>항생제</b>는 세균을 없애거나 못 늘게 하는 약이에요. 바이러스는 세균과 전혀 다른 것이라서 항생제가 듣지 않아요.</p>`,
       c:S=>ctl(picks("병을 일으킨 것","kind",["세균","바이러스"],S.kind)+picks("약","dg",["넣지 않음","항생제 넣기"],S.dg))+`<p>${S.kind?(S.dg?"항생제를 넣어도 바이러스는 <b>그대로</b>예요. 바이러스는 세균과 다른 방식으로 살아요.":"아직 약을 넣지 않았어요. 항생제를 넣어 봐요."):(S.dg?"항생제가 세균을 쓰러뜨렸어요. 세균이 일으킨 병에서 의료진이 필요하다고 판단할 때 써요.":"약이 없으면 세균은 그대로 있어요.")}</p>`,
       r:`감기와 독감은 바이러스가 일으켜서 항생제로 낫지 않아요. 약은 의료진의 판단에 따라 써요.`,
       scene:S=>{ const alive=S.kind||!S.dg, v=part("epidemic4Vial","vial",-250,0,{m:S.dg?"sun":"off",icon:"shield"}), g=part("epidemic4Folk","gm",0,0,{who:S.kind?"V".repeat(12):(S.dg?"X":"I").repeat(12),look:"germ",cols:4,w:140,d:100}), me=part("person","me",230,0,{m:alive?"bad":"green"}); return {B:[v,g,me],L:[under(v,S.dg?"항생제":"약 없음"),above(g,S.kind?"바이러스":"세균",{tone:alive?"bad":"ok"}),above(me,alive?"병원체가 남아요":"세균이 쓰러졌어요",{tone:alive?"bad":"ok"})],W:[{...link(v,g),flow:S.dg?go2(1.6,"sun",2):null},{...link(g,me),flow:alive?go2(2,"bad",1):null}]}; }},
      {n:"살아남기",k:"직접 해보기",h:"견디는 세균만 남아 불어나요",
       b:`<p>세균 1,000마리 중 10마리는 우연히 약을 <b>견뎌요</b>. 약을 넣고 세대를 보내 봐요. 빨강이 견디는 세균이에요.</p>`,
       c:S=>{ const o=S.hist.at(-1), g=S.hist.length-1, d=S.hist.at(-1).d; return ctl(picks("다음 세대에","drug",["약 없음","항생제"],S.drug)+act("next","한 세대 보내기")+act("reset","처음부터",1))+`<p>${g?`${g}세대째예요. 견디는 세균이 <b>${fp(frac(o))}</b>예요. ${d?"약이 약한 세균을 쓸어 가고 견디는 세균만 남아 불어나요.":"약이 없으면 약한 세균도 다시 늘어요."}`:"처음에는 견디는 세균이 100마리 중 1마리뿐이에요. 눌러서 세대를 보내 봐요."}</p>`; },
       r:`이것이 자연선택이에요. 세균은 20분쯤이면 한 번 나뉘기도 해서 세대가 아주 빨리 바뀌어요.`,
       scene:S=>{ const o=S.hist.at(-1), t=o.s+o.r, cells=Math.max(1,Math.ceil(t/1000*60)), rc=Math.round(cells*frac(o)), v=part("epidemic4Vial","vial",-250,0,{m:S.drug?"sun":"off",icon:"shield"}), f=part("epidemic4Folk","pop",30,0,{who:"I".repeat(rc)+"S".repeat(cells-rc),look:"germ",cols:10,w:220,d:150}); return {B:[v,f],L:[under(v,S.drug?"항생제":"약 없음"),above(f,`세균 ${num(t)}마리`,{tone:"mute"}),under(f,`견디는 세균 ${fp(frac(o))}`,{tone:frac(o)>.5?"bad":"sun"})],W:[{...link(v,f),flow:S.drug?go2(1.8,"sun",2):null}]}; }},
      {n:"쓰는 양",k:"직접 해보기",h:"자주 쓸수록 빨리 늘어요",
       b:`<p>10세대 동안 항생제를 몇 세대나 썼는지에 따라 달라져요. 약을 쓰는 동안은 견디는 세균에게 <b>유리한 시간</b>이에요.</p>`,
       c:S=>{ const d=dyn(S.k,10); return ctl(range("약을 쓴 세대","k",S.k,0,10,1,S.k+"세대","안 씀","10세대"))+`<p>10세대 뒤 견디는 세균이 <b>${fp(frac(d[10]))}</b>예요. 약을 안 쓰면 ${fp(frac(dyn(0,10)[10]))}예요. ${S.k>=3?"조금만 써도 견디는 세균이 크게 늘어요.":"짧게 쓰면 약한 세균이 다시 불어나 비율이 낮아져요."} 노랑 막대는 약을 쓴 세대예요.</p>`; },
       r:`사용량이 많을수록 내성이 많다는 경향은 여러 나라 자료에서 보고돼요. 숫자는 모형 값이에요.`,
       scene:S=>{ const d=dyn(S.k,10), v=d.map(frac), B=chart(v,{sp:54,w:40,d:60,unit:170,id:"dy",lag:25,tone:i=>i>0&&i<=S.k?"sun":v[i]>.5?"bad":"acc"}); return {B,L:[above(B[10],fp(v[10]),{tone:v[10]>.5?"bad":"ok"}),under(B[0],"처음"),under(B[10],"10세대 뒤")]}; }},
      {n:"세 곳",k:"직접 해보기",h:"병원과 농장과 마을이 이어져요",legend:"그림은 이해를 돕기 위한 모습이에요.",
       b:`<p>항생제는 사람뿐 아니라 동물에게도 쓰여요. 견디는 세균은 병원, 농장, 마을 사이를 오가며 퍼져요. 한 곳씩 살펴봐요.</p>`,
       c:S=>ctl(picks("살펴볼 곳","where",WHERE.map(w=>w[0]),S.where))+`<p>${WHERE[S.where][1]}</p>`,
       r:`세 곳이 이어져 있어서 한 곳만 아껴서는 모자라요. 모두 함께 줄여야 해요.`,
       scene:S=>{ const w=S.where, th=part("tower","hos",-250,0,{m:w===0?"sun":"white",icon:"heart"}), fm=part("pad","farm",0,-100,{w:130,d:90,h:8,text:"농장",m:w===1?"sun":"pad"}), tn=part("epidemic4Folk","town",250,0,{who:"SSSSSSSS",cols:4,w:120,d:80}); return {B:[th,fm,tn],L:[under(th,"병원",{tone:w===0?"sun":"mute"}),above(fm,"농장",{tone:w===1?"sun":"mute"}),under(tn,"마을",{tone:w===2?"sun":"mute"})],W:[{...link(th,tn),flow:w!==1?go2(2,"bad",2):null},{...link(fm,tn),flow:w===1?go2(2,"bad",2):null}].map((x,i)=>w===2&&i===0?{...x,flow:{...x.flow,rev:1}}:x)}; }},
      {n:"일반 원칙",k:"직접 해보기",h:"필요할 때, 정해진 대로만",legend:"그림은 이해를 돕기 위한 모습이에요. 약 복용은 의료진과 상의해요.",
       b:`<p>항생제는 필요할 때만 정해진 대로 쓰는 것이 <b>일반 원칙</b>이에요. 어떤 약이 필요한지는 의료진이 판단해요. 상황을 눌러 봐요.</p>`,
       c:S=>ctl(picks("상황","sit",SIT.map(s=>s[0]),S.sit))+`<p>${SIT[S.sit][1]}</p>`,
       r:`개인의 약 복용은 꼭 의사나 약사와 상의해요. 여기서는 공중보건의 일반 원칙만 다뤄요.`,
       scene:S=>{ const t=SIT[S.sit], me=part("person","me",-260,0,{m:S.sit===2?"acc":"bad"}), v=part("epidemic4Vial","vial",-70,0,{m:S.sit===2?"green":"sun",icon:S.sit===2?"check":"shield"}), g=part("epidemic4Folk","gm",170,0,{who:t[2],look:"germ",cols:5,w:130,d:80}); return {B:[me,v,g],L:[under(me,S.sit===0?"감기에 걸린 사람":S.sit===1?"약을 받은 사람":"검사한 사람"),under(v,"항생제"),above(g,t[3],{tone:S.sit===2?"ok":"bad"})],W:[{...link(me,v,{back:1}),flow:go2(2,"sun",1)},{...link(v,g),flow:go2(2,"sun",2)}]}; }},
      {n:"새 약",k:"직접 해보기",h:"새 항생제는 왜 드물까요?",legend:"후보 수와 통과 비율은 설명을 위해 만든 예시예요.",
       b:`<p>새 약을 만드는 일은 <b>깔때기</b>와 같아요. 후보 물질이 단계마다 떨어져 나가고, 끝까지 가는 것은 아주 적어요.</p>`,
       c:S=>{ const p=S.p*10, e=left(1000,p,5); return ctl(range("단계마다 통과하는 비율","p",S.p,2,8,1,p+"%","20%","80%"))+`<p>후보 1,000개로 시작해 다섯 단계를 ${p}%씩 통과하면 허가까지 <b>${fn(e)}개</b>가 남아요. ${e<1?"한 개도 못 남는 경우가 더 많아요.":e<10?"몇 개뿐이에요.":"그래도 크게 줄어요."}</p>`; },
       r:`새 항생제는 아껴 써야 해서 많이 팔기 어려워요. 그래서 개발에 뛰어드는 곳이 적어요.`,
       scene:S=>{ const p=S.p*10, v=seq(6,k=>left(1000,p,k)), B=v.map((x,i)=>part("bar","fn"+i,-250+i*100,0,{h:Math.max(4,(Math.log10(x)+1)*45),m:i===5?"green":"acc",grow:1,delay:i*40,w:60,d:60})); return {B,L:[...B.map((b,i)=>above(b,fn(v[i]),{tone:i===5?"ok":"mute"})),...B.map((b,i)=>under(b,STG[i]))]}; }},
      {n:"예방",k:"직접 해보기",h:"걸리지 않는 것이 최고의 대책이에요",legend:SIM,
       b:`<p>가장 좋은 대책은 <b>걸리지 않는 것</b>이에요. 감염이 줄면 약을 쓸 일이 줄고, 견디는 세균이 늘 기회도 줄어요.</p>`,
       c:S=>{ const f0=frac(dyn(4,10)[10]), f1=frac(dyn(4-S.pv,10)[10]); return ctl(range("감염이 줄어든 정도","pv",S.pv,0,3,1,PV[S.pv]+"%","그대로","4분의 3 줄임"))+`<p>약을 쓸 일이 4세대에서 ${4-S.pv}세대로 줄면, 10세대 뒤 견디는 세균이 <b>${fp(f1)}</b>예요. 그대로면 ${fp(f0)}예요.</p>`; },
       r:`백신, 깨끗한 물, 손 씻기로 감염 자체를 줄이는 것이 약을 아끼는 가장 좋은 방법이에요.`,
       scene:S=>{ const f0=frac(dyn(4,10)[10]), f1=frac(dyn(4-S.pv,10)[10]), n=Math.round(20*f1), g=part("epidemic4Folk","gm",-240,0,{who:"I".repeat(n)+"S".repeat(20-n),look:"germ",cols:5,w:120,d:90}), B=chart([f0,f1],{x:30,sp:140,w:70,d:64,unit:170,id:"pv",lag:50,tone:i=>i?"acc":"bad"}); return {B:[g,...B],L:[above(g,"10세대 뒤 세균",{tone:"mute"}),above(B[0],fp(f0),{tone:"bad"}),above(B[1],fp(f1),{tone:"ok"}),under(B[0],"감염 그대로"),under(B[1],"감염을 줄임")]}; }}
    ]};
})();

const SURV=(()=>{
  const TESTED=.6, SENT=.9, rep=hv=>Math.round(100*hv*TESTED*SENT);
  const SIG=[["약 판매",3,"열이나 기침을 가라앉히는 약이 갑자기 많이 팔려요. 병원에 가기 전에 약국에 먼저 들르는 사람이 많아요."],["학교 결석",2,"학교에 오지 못한 학생 수가 늘어요. 반별로 모아 보면 어디서 시작됐는지도 보여요."],["하수",4,"하수에는 사람들 몸에서 나온 병원체가 섞여 있어요. 병원에 가지 않는 사람까지 한꺼번에 살필 수 있어요."]];
  const f=d=>5*Math.exp(.25*d), LINE=30, alert=l=>seq(10,d=>f(d+l)).findIndex(v=>v>=LINE);
  const WF=[1,1,1,1,1,.6,.5], RAW=(()=>{ const r=rng(5); return seq(28,d=>Math.round(20*Math.exp(.05*d)*WF[d%7]*(.9+.2*r()))); })(), WN=[1,3,7];
  const avg=(d,w)=>{ const a=RAW.slice(Math.max(0,d-w+1),d+1); return mean(a); }, val=(d,w)=>w===1?RAW[d]:avg(d,w);
  const DEF=[["A와 같은 기준",120,"같은 기준"],["확진 + 가능성 높음",200,"가능성 포함"],["의심까지 모두",350,"의심 포함"]];
  const TD=[3,5,7], grow=(d,t)=>20*Math.pow(2,d/t);
  const ARR=[0,3,6,9];
  const TL=[["감시와 신고","가장 먼저 알아채요"],["검사·접촉자 추적","걸린 사람을 찾아 끊어요"],["거리 두기·환기","만나는 기회를 줄여요"],["손 씻기·깨끗한 물","손과 물을 거치는 길을 막아요"],["백신","면역을 미리 만들어 줘요"],["항생제 나눠 주기","세균에만 듣는 약이에요"]];
  const R0=2.5, calc=p=>R0*(p.includes(1)?(p.includes(0)?.65:.9):1)*(p.includes(2)?.7:1)*(p.includes(3)?.9:1)*(p.includes(4)?.5:1);
  const fp1=v=>Math.round(v*10)/10;
  return {id:"surveillance",title:"나라가 지켜보는 눈",sub:"병이 번지기 전에 신호를 알아채고, 한 나라를 넘어 함께 대응해요.",legend:EX,key:"감시 신고 법정 감염병 하수 7일 평균 사례 정의 국제 보건 규칙",
    init:()=>({step:0,hv:6,sg:0,aw:2,day:27,db:1,dl:3,td:1,ad:4,plan:[],tp:-1}), enter:S=>{ S.plan=[]; S.tp=-1; },
    changed:(S,k)=>{ if(k==="tp"){ const i=S.tp, at=S.plan.indexOf(i); if(at>=0) S.plan.splice(at,1); else if(S.plan.length<3) S.plan.push(i); } },
    acts:{clear:S=>{ S.plan=[]; }},
    goals:[["신고와 놓치는 환자",0],["다른 눈들",1],["7일 평균",2],["같은 기준으로 세기",3],["빨리 알려야 하는 까닭",4],["국제 협력",5],["우리 마을 대응 계획",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["실제로 아픈 사람","100명",0],["신고된 사람",rep(S.hv/10)+"명",1]];
      if(s===1){ const l=SIG[S.sg][1]; return [["확진 신고가 기준을 넘는 날",alert(0)+1+"일째",0],[SIG[S.sg][0]+"이 넘는 날",alert(l)+1+"일째",1]]; }
      if(s===2){ const w=WN[S.aw], a=val(S.day,w), b=val(S.day-1,w); return [["보는 날",S.day+1+"일째",0],["어제보다",(a>=b?"+":"")+Math.round((a/b-1)*100)+"%",1]]; }
      if(s===3) return [["A 마을 신고","120명",0],["B 마을 신고",DEF[S.db][1]+"명",1]];
      if(s===4) return [["늦어진 날",S.dl+"일",0],["실제 ÷ 보이는 값",fp1(Math.pow(2,S.dl/TD[S.td]))+"배",1]];
      if(s===5){ const n=ARR.filter(a=>a>S.ad).length; return [["알림이 나간 날",S.ad+"일째",0],["미리 준비한 곳",n+" / 4곳",1]]; }
      const R=calc(S.plan); return [["고른 도구",S.plan.length+" / 3개",0],["R",R.toFixed(2),1]]; },
    steps:[
      {n:"신고",k:"직접 해보기",h:"아픈 사람이 모두 세어지진 않아요",
       b:`<p>의사와 검사실은 정해진 병이 확인되면 보건 당국에 <b>신고</b>해요. 그런데 아픈 사람이 모두 병원에 가고 검사받지는 않아요.</p>`,
       c:S=>{ const v=S.hv*10; return ctl(range("병원에 가는 사람","hv",S.hv,2,10,1,v+"%","20%","100%"))+`<p>100명이 아파도 ${v}%만 병원에 가고, 그중 60%가 검사받아 신고까지 가면 <b>${rep(S.hv/10)}명</b>이에요.</p>`; },
       r:`신고 숫자는 실제보다 적어요. 그래도 같은 방식으로 세면 늘고 주는 모양은 알 수 있어요.`,
       scene:S=>{ const hv=S.hv/10, v=Math.round(100*hv), t=Math.round(v*TESTED), r=rep(hv), sk=part("epidemic4Folk","sick",-300,0,{who:"I".repeat(20),cols:5,w:100,d:80}), th=part("tower","hos",-100,0,{icon:"heart"}), lab=part("db","lab",100,0), mo=part("monitor","mon",300,0,{text:String(r),fs:22}); return {B:[sk,th,lab,mo],L:[under(sk,"실제 100명"),above(th,`병원 ${v}명`),under(lab,`검사 ${t}명`),above(mo,`신고 ${r}명`,{tone:"sun"})],W:[{...link(sk,th),flow:go2(1.8,"bad",Math.max(1,Math.round(hv*3)))},{...link(th,lab),flow:go2(1.8,"sun",2)},{...link(lab,mo),flow:go2(1.8,"green",1)}],V:[[-330,0,60],[340,0,120]]}; }},
      {n:"다른 눈",k:"직접 해보기",h:"병원 밖의 신호가 먼저 올라요",legend:EX,
       b:`<p>신고를 기다리면 늦을 수 있어요. 그래서 <b>증상을 모아 보는</b> 방법도 함께 써요. 신호가 기준 30을 넘는 날을 견줘 봐요.</p>`,
       c:S=>{ const l=SIG[S.sg][1]; return ctl(picks("살펴볼 신호","sg",SIG.map(s=>s[0]),S.sg))+`<p>${SIG[S.sg][2]} 확진 신고보다 <b>${l}일</b> 먼저 기준을 넘어요.</p>`; },
       r:`신호마다 앞서는 정도와 정확도가 달라요. 여기 숫자는 예시예요.`,
       scene:S=>{ const l=SIG[S.sg][1], a=seq(10,d=>f(d)), b=seq(10,d=>f(d+l)), ia=alert(0), ib=alert(l), A=chart(a,{x:-300,sp:30,w:22,d:50,unit:1.2,id:"a",lag:15,tone:i=>a[i]>=LINE?"bad":"acc"}), B=chart(b,{x:60,sp:30,w:22,d:50,unit:1.2,id:"b",lag:15,tone:i=>b[i]>=LINE?"bad":"acc"}); return {B:[...A,...B],L:[above(A[ia],"경보",{tone:"sun"}),above(B[ib],"경보",{tone:"sun"}),under(A[4],"확진 신고"),under(B[4],SIG[S.sg][0])],V:[[-330,0,60],[350,0,160]]}; }},
      {n:"7일 평균",k:"직접 해보기",h:"하루 값은 출렁여서 속아요",legend:SIM,
       b:`<p>신고 숫자는 주말에 줄어드는 등 요일에 따라 출렁여요. 며칠을 묶어 <b>평균</b>을 내면 흐름이 보여요. 이 병은 실제로 꾸준히 늘고 있어요.</p>`,
       c:S=>{ const w=WN[S.aw], a=val(S.day,w), b=val(S.day-1,w), ch=Math.round((a/b-1)*100); return ctl(picks("평균 내는 날 수","aw",WN.map(n=>n===1?"하루 값":n+"일 평균"),S.aw)+range("보는 날","day",S.day,8,27,1,S.day+1+"일째","9일째","28일째"))+`<p>${S.day+1}일째 값은 ${Math.round(a)}, 전날은 ${Math.round(b)}이라 <b>${ch>=0?"+":""}${ch}%</b>예요. ${w===1&&ch<-10?"실제로는 늘고 있는데 줄어든 것처럼 보여요.":w===7?"요일의 출렁임이 사라져 늘어나는 흐름이 보여요.":"조금 나아졌지만 아직 출렁여요."}</p>`; },
       r:`실제 감시에서도 요일 효과와 신고 지연 때문에 7일 평균을 많이 써요.`,
       scene:S=>{ const w=WN[S.aw], v=seq(28,d=>val(d,w)), B=chart(v,{sp:20,w:14,d:50,unit:1.7,id:"rw",lag:8,tone:i=>i===S.day?"sun":(w===1&&i%7>=5)?"steel":"acc"}); return {B,L:[above(B[S.day],Math.round(v[S.day])+"",{tone:"sun"}),under(B[0],"1일"),under(B[27],"28일")]}; }},
      {n:"같은 기준",k:"직접 해보기",h:"세는 방법이 다르면 비교가 안 돼요",
       b:`<p>두 마을의 아픈 사람은 같은데 <b>어디까지 병으로 세느냐</b>(사례 정의)가 달라요. B 마을의 기준을 바꿔 봐요.</p>`,
       c:S=>ctl(picks("B 마을의 기준","db",DEF.map(d=>d[0]),S.db))+`<p>A 마을은 검사로 확인된 경우만 세서 120명이에요. B 마을은 <b>${DEF[S.db][1]}명</b>이라 ${S.db?`<b>${fp1(DEF[S.db][1]/120)}배</b>나 많아 보여요.`:"같은 기준이라 비교할 수 있어요."}</p>`,
       r:`나라끼리 비교하려면 같은 기준(사례 정의)을 쓰고, 기준이 바뀌면 그 사실도 함께 알려야 해요.`,
       scene:S=>{ const who="I".repeat(7)+"S".repeat(13), fa=part("epidemic4Folk","fa",-250,-80,{who,cols:5,w:130,d:90}), fb=part("epidemic4Folk","fb",-250,80,{who,cols:5,w:130,d:90}), ma=part("monitor","ma",60,-80,{text:"120",fs:22}), mb=part("monitor","mb",60,80,{text:String(DEF[S.db][1]),fs:22,st:S.db?"bad":"ok"}); return {B:[fa,fb,ma,mb],L:[under(fa,"A 마을"),under(fb,"B 마을"),above(ma,"확진만"),above(mb,DEF[S.db][2],{tone:S.db?"bad":"ok"})],W:[{...link(fa,ma),flow:go2(2,"sun",1)},{...link(fb,mb),flow:go2(2,"sun",Math.max(1,Math.round(DEF[S.db][1]/120)))}]}; }},
      {n:"늦으면",k:"직접 해보기",h:"보고가 늦으면 지난 모습만 봐요",legend:EX,
       b:`<p>보고가 늦으면 우리는 <b>며칠 전의 모습</b>을 보는 거예요. 병이 빨리 늘수록 하루의 늦음이 크게 벌어져요.</p>`,
       c:S=>{ const t=TD[S.td], v=grow(13-S.dl,t), a=grow(13,t); return ctl(picks("두 배가 되는 데 걸리는 날","td",TD.map(x=>x+"일"),S.td)+range("보고가 늦어진 날","dl",S.dl,0,10,1,S.dl+"일","바로","10일"))+`<p>눈에 보이는 하루 환자는 ${num(v)}명인데 실제 오늘은 <b>${num(a)}명</b>으로 ${fp1(a/v)}배예요.</p>`; },
       r:`그래서 감시는 정확한 것만큼 빠른 것도 중요해요. 완벽한 숫자를 기다리지 않고 먼저 알려요.`,
       scene:S=>{ const t=TD[S.td], a=grow(13,t), v=seq(14,d=>grow(d,t)), B=chart(v,{sp:38,w:26,d:56,unit:170/a,id:"dl",lag:15,tone:i=>i<=13-S.dl?"acc":"steel"}), j=13-S.dl; const far=S.dl>=5; return {B,L:[...(far?[above(B[j],`보이는 ${num(v[j])}명`,{tone:"sun"}),above(B[13],`실제 ${num(a)}명`,{tone:"bad"}),under(B[13],"오늘")]:S.dl?[above(B[13],`실제 ${num(a)}명`,{tone:"bad"}),under(B[13],`보이는 ${num(v[j])}명`,{tone:"sun"})]:[above(B[13],`오늘 ${num(a)}명`,{tone:"sun"})]),under(B[0],"13일 전")]}; }},
      {n:"국제 협력",k:"직접 해보기",h:"알림이 병보다 먼저 가면 좋아요",legend:EX,
       b:`<p>병은 국경을 가리지 않아요. 나라들은 <b>국제 보건 규칙</b>에 따라 큰 위험을 서로 알려요. 알림이 빠를수록 먼 나라가 준비할 시간이 생겨요.</p>`,
       c:S=>{ const n=ARR.filter(a=>a>S.ad).length; return ctl(range("알림이 나가는 날","ad",S.ad,0,10,1,S.ad+"일째","0일째","10일째"))+`<p>${S.ad}일째에 알리면 ${n?`병이 오기 전에 <b>${n}곳</b>이 준비할 수 있어요.`:"모든 곳에 이미 병이 들어와 있어요."}</p>`; },
       r:`세계보건기구가 정보를 모아 알리고, 나라들은 정해진 규칙에 따라 큰 일을 서로 알리기로 약속했어요.`,
       scene:S=>{ const T=ARR.map((a,i)=>{ const ok=a>S.ad; return part("tower","c"+i,-270+i*180,50,{m:ok?"green":"bad",w:80,d:70,h:90}); }), g=part("globe","gl",0,-130,{}); return {B:[g,...T],L:[above(g,`국제 알림 ${S.ad}일째`,{tone:"sun"}),...T.map((t,i)=>under(t,`병 도착 ${ARR[i]}일째`)),...T.map((t,i)=>above(t,ARR[i]>S.ad?"준비했어요":"이미 퍼졌어요",{tone:ARR[i]>S.ad?"ok":"bad"}))],W:T.slice(1).map((t,i)=>({...link(T[i],t),flow:go2(2,"bad",1)}))}; }},
      {n:"계획",k:"직접 해보기",h:"우리 마을 대응 계획을 짜요",legend:"R0 2.5와 도구별 효과는 설명을 위해 정한 예시예요.",
       b:`<p>숨으로 퍼지는 새 병이 마을에 왔어요(R0 2.5, 백신이 있어요). 도구를 <b>세 개</b>까지 골라 R을 1 아래로 내려 봐요.</p>`,
       c:S=>{ const R=calc(S.plan); return ctl(`<div class="lb">고른 도구 ${S.plan.length} / 3개</div><div class="picks">${TL.map((t,i)=>`<button type="button" data-set="tp" data-val="${i}" aria-pressed="${S.plan.includes(i)}">${t[0]}</button>`).join("")}</div>`+act("clear","비우기",1))+`<p>R = <b>${R.toFixed(2)}</b>. ${R<1?"1보다 작아서 퍼짐이 줄어요.":"아직 1보다 커서 계속 퍼져요."} ${S.plan.includes(5)?"항생제는 바이러스에 듣지 않아요.":S.plan.includes(1)&&!S.plan.includes(0)?"감시 없이 추적하면 늦어서 효과가 줄어요.":""}</p>`; },
       r:`실제 대응은 상황에 따라 달라요. 1~4장의 도구를 조합으로 생각해 보는 연습이에요.`,
       scene:S=>{ const R=calc(S.plan), n=Math.min(30,Math.round(10*R)), a=part("epidemic4Folk","now",-230,0,{who:"I".repeat(10),cols:5,w:120,d:80}), b=part("epidemic4Folk","next",160,0,{who:"I".repeat(n)+"S".repeat(30-n),cols:6,w:200,d:120}); return {B:[a,b],L:[above(a,"지금 10명",{tone:"bad"}),above(b,`다음 세대 ${Math.round(10*R)}명`,{tone:R<1?"ok":"bad"}),under(b,`R = ${R.toFixed(2)}`,{tone:R<1?"ok":"bad"})],W:[{...link(a,b),flow:go2(2,"bad",Math.max(1,Math.min(4,Math.round(R*1.5))))}]}; }}
    ]};
})();
