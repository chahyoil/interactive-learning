"use strict";
/* ═════════ 5장 조절하기 ═════════ */

/* ───── 이 장의 부품 ───── */
// 척수 자른 면: go "in"(뒤뿌리로 들어옴) | "out"(앞뿌리로 나감) | "all", gate(0~1) 관문 세포, hl 회색 부분 밝히기
ART.body5Cord=(w,d,h,o)=>{ const g=o.go||"", cin=g==="in"||g==="all", cout=g==="out"||g==="all", LA="var(--line-art,#23211d)", SU="var(--sun)", IN=cin?SU:"#7fa3df", OUT=cout?SU:"#e0806f";
  const dr="M9-70C18-80 28-78 34-70C40-62 44-58 50-56", vr="M14-38C24-34 36-42 44-52C47-55 48-56 50-56", nv="M50-56L64-56";
  const side=s=>`<g transform="scale(${s} 1)">`+ln(dr,LA,7)+ln(dr,IN,4)+el2(31,-72,7,5,IN)+ln(vr,LA,7)+ln(vr,OUT,4)+ln(nv,LA,8)+ln(nv,"#c9b3e6",5)+"</g>";
  const fly="M0-58C-4-62-8-70-14-74C-18-74-19-68-15-62C-12-57-14-52-20-46C-23-38-16-34-10-38C-6-42-2-46 0-46C2-46 6-42 10-38C16-34 23-38 20-46C14-52 12-57 15-62C19-68 18-74 14-74C8-70 4-62 0-58Z";
  return bb(w,d,h,side(-1)+side(1)+el2(0,-54,31,25,"#f7ecdf")+pa(fly,o.hl?"var(--sun-l)":"#d9a6ae")+ci(0,-54,1.8,"#7d5b5b",NN)
    +(o.gate?ci(-11,-66,9,"var(--sun)",`class="n" style="opacity:${(.25+.4*o.gate).toFixed(2)}"`)+ci(-11,-66,4.5,"#8e72c9"):"")
    +`<text class="w" x="0" y="-86" font-size="8" style="fill:#8d6e64">뒤</text><text class="w" x="0" y="-22" font-size="8" style="fill:#8d6e64">앞</text>`); };
// 호르몬 샘: form "thyroid"(갑상샘) | "adrenal"(부신과 콩팥) | "pit"(뇌하수체), lit 0~1 만큼 빛나요
ART.body5Gland=(w,d,h,o)=>{ const f=o.form||"thyroid", lit=o.lit||0, glow=(x,y,r)=>lit?ci(x,y,r,"var(--sun)",`class="n" style="opacity:${(.18+.42*lit).toFixed(2)}"`):""; let s="";
  if(f==="thyroid") s=glow(0,-50,34)+pa("M-9-100H9V-4H-9Z","#f3e3d6")+[0,1,2,3,4,5,6,7,8,9,10].map(i=>ln(`M-9 ${-94+i*8.6}H9`,"#cfb6a4",1.6)).join("")+el2(-17,-50,12,22,o.off?"#c9b3ae":"#c8645a")+el2(17,-50,12,22,o.off?"#c9b3ae":"#c8645a")+pa("M-9-52H9V-42H-9Z",o.off?"#c9b3ae":"#b9574e")+ln("M-20-64C-22-54-20-44-16-36M20-64C22-54 20-44 16-36","rgba(255,255,255,.45)",2);
  else if(f==="adrenal") s=glow(-4,-80,26)+pa("M10-70C-18-74-32-52-28-32C-24-10-2-4 14-12C24-18 20-30 10-34C4-38 4-48 10-52C22-58 26-68 10-70Z","#b4584e")+pa("M-22-66C-18-88 0-98 14-84C20-78 18-70 10-68C-2-74-12-70-22-66Z","#e8b84a")+pa("M-12-72C-8-82 2-86 8-80C4-76-4-74-12-72Z","#c98a2e",NN);
  else s=glow(0,-40,24)+pa("M-42-80C-38-100 38-100 42-80C30-70-30-70-42-80Z","#e9a9b4")+ln("M-30-84C-20-90-10-84 0-88S20-84 30-88","#b13d33",2)+ln("M0-72V-50","#d58c9a",6)+el2(-6,-40,11,11,"#d98a96")+el2(7,-40,9,10,"#c97080");
  return bb(w,d,h,s); };
// 창자 한 토막(옆에서 본 관): sq 조이는 곳(0~1), fb 음식 자리(0~1), on 장 신경 밝히기, len 길이
ART.body5Tube=(w,d,h,o)=>{ const L=o.len||420, x0=-L/2, Y=-42, r0=17, xs=x0+(o.sq??-1)*L, xf=x0+(o.fb??-1)*L, R=x=>r0*(1-.55*Math.exp(-(((x-xs)/16)**2)))+9*Math.exp(-(((x-xf)/18)**2)), n=60, X=i=>x0+i*L/n, f=v=>v.toFixed(1);
  const top=seq(n+1,i=>`${f(X(i))} ${f(Y-R(X(i)))}`), bot=seq(n+1,i=>`${f(X(n-i))} ${f(Y+R(X(n-i)))}`);
  let s=pa(`M${top.join("L")}L${bot.join("L")}Z`,"#f2b7a3")+ln(`M${seq(n+1,i=>`${f(X(i))} ${f(Y+R(X(i))*.25)}`).join("L")}`,"rgba(177,61,51,.35)",2);
  for(let i=1;i<14;i++){ const x=x0+i*L/14; s+=ln(`M${f(x)} ${f(Y-R(x)+2)}V${f(Y+R(x)-2)}`,"rgba(177,61,51,.22)",1.4); }
  if(o.fb>=0) s+=el2(f(xf),Y,13,10,"#e9c65f");
  if(o.sq>=0) s+=ln(`M${f(xs)} ${f(Y-R(xs)-3)}V${f(Y+R(xs)+3)}`,"var(--bad)",3.4);
  s+=ln(`M${seq(n+1,i=>`${f(X(i))} ${f(Y-R(X(i))*.62+Math.sin(i*1.3)*1.6)}`).join("L")}`,o.on?"var(--sun)":"#8e72c9",1.6)+seq(12,i=>{ const x=x0+(i+.5)*L/12; return ci(f(x),f(Y-R(x)*.62),2.8,o.on?"var(--sun)":"#8e72c9",NN); }).join("");
  return bb(w,d,h,s); };
Object.assign(SIZE,{body5Cord:[110,60,120],body5Gland:[80,56,100],body5Tube:[300,60,70]});

/* ═════════ 잠자는 동안의 뇌 (이어 붙이기) ═════════ */
{
  const NEED=8, DAY=["월","화","수","목","금","토","일"], hrs=S=>DAY.map((_,i)=>i<5?S.nh:S.nh+(S.wk?2:0));
  const debt=S=>{ let d=0; return hrs(S).map(s=>d=Math.max(0,d+NEED-s)); }, h1=v=>(Math.round(v*10)/10)+"시간";
  const RATE=[1,1.5], days=S=>Math.ceil(S.zn/RATE[S.dir]), left=(S,d)=>Math.max(0,S.zn-RATE[S.dir]*d);
  more(KEEP["sleep"],{init:{nh:6.5,wk:0,zn:7,dir:0},goals:[["모자란 잠이 쌓이는 빚",0],["몸 시계를 옮기는 시차",1]],steps:[
    {n:"잠 빚",k:"직접 해보기",h:"모자란 잠은 빚처럼 쌓여요",legend:"하루에 8시간이 필요하다고 보고 계산한 예시예요.",
     b:`<p>하룻밤에 1시간씩만 덜 자도 닷새면 5시간이 모자라요. 이렇게 쌓인 것을 <b>잠 빚</b>이라고 해요. 빚이 많으면 낮에 졸리고 집중이 흐려져요.</p>`,
     c:S=>{ const d=debt(S); return ctl(range("평일 밤에 자는 시간","nh",S.nh,4,9,.5,h1(S.nh),"4시간","9시간")+picks("주말에는","wk",["평일과 같이","2시간씩 더"],S.wk))+`<p>${d[4]?`금요일 밤에 빚이 <b>${h1(d[4])}</b>이에요. ${S.wk?(d[6]?`주말에 더 자도 ${h1(d[6])}이 남아요.`:"주말에 더 자서 셈으로는 다 갚았어요."):"주말에도 그대로면 계속 늘어요."}`:"필요한 만큼 자서 빚이 없어요."}</p>`; },
     r:`필요한 잠은 사람마다 달라요. 청소년은 8~10시간이 권장돼요. 주말에 몰아 자도 집중력은 다 돌아오지 않는다는 연구가 있어요.`,
     hud:S=>{ const d=debt(S); return [["평일 잠",h1(S.nh),0],["금요일 빚",h1(d[4]),1],["일요일 빚",h1(d[6]),1]]; },
     scene:S=>{ const v=hrs(S), d=debt(S), U=15, B=chart(v,{sp:62,w:40,d:50,unit:U,id:"sn",lag:30,tone:i=>v[i]<NEED?"bad":i>4?"green":"acc"}), x0=B[0].x-8, x1=B[6].x+B[6].w+8;
       return {B:[...B,{id:"need",x:x0,y:B[0].y,z:NEED*U,w:x1-x0,d:60,h:3,tone:"ghost thin"}],L:[above(B[4],`금 · 빚 ${h1(d[4])}`,{tone:d[4]?"bad":"ok",dy:-30}),under(B[6],`일 · 빚 ${h1(d[6])}`,{tone:d[6]?"bad":"ok"}),{id:"nl",x:x0-20,y:0,z:NEED*U,dy:-22,text:"필요 8시간",tone:"mute"}],V:[[-200,0,180],[200,0,0]]}; }},
    {n:"시차",k:"직접 해보기",h:"멀리 날아가면 몸 시계가 어긋나요",legend:"하루에 맞춰지는 시간을 어림해 계산한 예시예요.",
     b:`<p>비행기로 시간대를 건너면 해는 바로 바뀌지만 <b>몸 시계</b>는 그대로예요. 그래서 밤에 말똥말똥한 <b>시차</b>가 생겨요.</p>`,
     c:S=>ctl(range("시간 차이","zn",S.zn,1,10,1,S.zn+"시간","1시간","10시간")+picks("날아가는 쪽","dir",["동쪽","서쪽"],S.dir))+`<p>하루에 ${RATE[S.dir]}시간쯤 따라간다고 보면 약 <b>${days(S)}일</b> 걸려요. ${S.dir?"서쪽은 늦게 자면 돼서 조금 쉬운 편이에요.":"동쪽은 일찍 자야 해서 더 힘든 편이에요."}</p>`,
     r:`도착한 곳의 아침 햇빛은 몸 시계를 맞추는 데 도움이 된다고 알려져 있어요.`,
     hud:S=>[["시간 차이",S.zn+"시간",0],["다 맞추기까지","약 "+days(S)+"일",1]],
     scene:S=>{ const n=days(S), v=seq(n+1,d=>left(S,d)), sh=S.dir?-S.zn:S.zn, lt=(((23+sh)%24)+24)%24, g=part("globe","gl",-290,80,{w:80,d:80,h:104}), c1=part("clock","ck1",-200,-140,{t:11/12,w:66,d:66,h:80}), c2=part("clock","ck2",-30,-170,{t:(lt%12)/12,w:66,d:66,h:80,st:"bad"}), sp=Math.min(30,260/Math.max(1,n)), B=chart(v,{x:60,y:60,sp,w:sp*.72,d:50,unit:14,id:"jd",lag:40,min:3,tone:i=>v[i]?"sun":"green"});
       return {B:[g,c1,c2,...B],L:[above(c1,"몸 시계 23시"),above(c2,`현지 ${lt}시`,{tone:"bad"}),above(B[0],`첫날 ${S.zn}시간 어긋남`,{tone:"sun",dy:-28}),under(B[n],`${n}일째 맞춤`,{tone:"ok"})],W:[{...link(c1,c2),flow:go2(1.6)}]}; }}
  ]});
}

/* ═════════ 몸을 다스리는 신경 ═════════ */
const NERVE=(()=>{
  const SPD=[["가는 신경",1],["중간 신경",15],["굵은 신경",60]], one=S=>.33*S.ht/100, rfx=S=>2*one(S)/SPD[S.v][1]*1000+1;
  const hr=S=>Math.round(100*(1+.9*S.ac/100)*(1-.45*S.br/100));
  const SEG=[["목",8,[["neck",1],["arm",1]],"팔과 손, 목"],["가슴",12,[["chest",1],["belly",.7]],"가슴과 배"],["허리",5,[["leg",1]],"다리 앞쪽"],["엉치",5,[["foot",1]],"발과 다리 뒤쪽"]];
  const EXR=(()=>{ const r=rng(23); return seq(5,()=>Math.round(225+r()*70)); })(), REF=20;
  // 뜨거운 냄비: 손→척수 0.9m, 척수→뇌 0.4m, 척수→팔 근육 0.5m (어림)
  const FAST=20, SLOW=1, MOT=60, T_CORD=900/FAST, T_MOVE=T_CORD+3+500/MOT+30, T_KNOW=1300/FAST+150, T_BURN=1300/SLOW+150;
  const EV=[[0,"냄비에 손이 닿았어요."],[T_CORD,"빠른 신호가 척수에 닿았어요."],[T_MOVE,"근육이 당겨 손을 떼기 시작해요."],[T_KNOW,"‘앗, 뜨거!’ 뇌가 이제 알아채요."],[T_BURN,"화끈한 아픔이 뒤늦게 와요."]];
  const sec=v=>(v/1000).toFixed(v<1000?2:1)+"초";
  const fig=(o={})=>part("figure","fig",-250,10,o), cord=(o={})=>part("body5Cord","cord",0,0,o), brain=(x,y,o={})=>part("brainO","brain",x,y,o);
  const along=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,k)));
  const dot=(id,q,t)=>({id,x:q[0]-9,y:q[1]-9,z:q[2],w:18,d:18,h:16,...CYL,tone:t});
  return {id:"reflex",title:"몸을 다스리는 신경",sub:"생각하기 전에 움직이는 반사부터 배 속의 신경까지, 신호가 지나는 길을 따라가요.",legend:SIM,key:"반사 척수 자율 신경 교감 신경 부교감 신경 반응 시간 장 신경계 통증 관문",
    init:()=>({step:0,v:2,ht:165,ac:10,br:70,seg:0,dir:0,rs:"idle",rts:[],last:0,rr:rng(17),tt:0,gp:.2,cut:0,hurt:6,rub:0}),
    enter:S=>{ if(S.rs==="wait"||S.rs==="go") S.rs="idle"; S.armed=0; },
    acts:{
      // 시작을 누르면 1.2~3초 뒤 화면이 바뀌어요. 누를 때까지의 시간을 performance.now()로 재요.
      rt:S=>{ const now=performance.now(); if(S.rs==="wait"){ if(now>=S.tg){ S.rs="go"; S.t0=now; } return; } if(S.rs==="go"){ if(now-S.t0>2000){ S.rs="miss"; S.armed=0; return false; } return; }
        if(S.armed){ S.armed=0; return false; } S.rs="wait"; S.tg=now+1200+S.rr()*1800; S.armed=1; },
      hit:S=>{ const now=performance.now(); if(S.rs==="go"){ S.last=Math.round(now-S.t0); S.rts=[...S.rts,S.last].slice(-5); S.rs="done"; } else if(S.rs==="wait") S.rs="early"; },
      push:(S,dt)=>{ S.gp+=dt*.22; if(S.gp>=.95){ S.gp=.05; return false; } }
    },
    goals:[["반사가 빠른 까닭",0],["저절로 도는 두 짝 신경",1],["척수의 생김새",2],["내 반응 시간 재기",3],["알기 전에 손을 떼요",4],["배 속의 신경",5],["아픔이 하는 일",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["한쪽 길이",one(S).toFixed(2)+"m",0],["신경 속도",`초속 ${SPD[S.v][1]}m`,0],["반사 시간",ms(rfx(S)),1]];
      if(s===1) return [["가속 신경",S.ac+"%",0],["브레이크 신경",S.br+"%",0],["심장 박동",`분당 ${hr(S)}번`,1]];
      if(s===2) return [["마디",SEG[S.seg][0],0],["척수 신경",SEG[S.seg][1]+"쌍",1],["모두","31쌍",0]];
      if(s===3){ const a=S.rts.length?S.rts:EXR; return [["마지막",S.rts.length?S.last+"ms":"–",1],[S.rts.length?"평균":"예시 평균",Math.round(mean(a))+"ms",1],["무릎 반사","약 "+REF+"ms",0]]; }
      if(s===4) return [["지난 시간",sec(S.tt),0],["손 떼기 시작",sec(T_MOVE),1],["화끈한 아픔",sec(T_BURN),1]];
      if(s===5) return [["장의 신경 세포","수억 개",0],["뇌와",S.cut?"끊김":"이어짐",1]];
      const f=S.hurt*(S.rub?.6:1); return [["다친 정도",S.hurt+" / 10",0],["뇌가 느끼는 아픔",num1(f)+" / 10",1]]; },
    steps:[
      {n:"반사",k:"직접 해보기",h:"생각보다 먼저 움직이는 길",
       b:`<p>무릎 아래를 톡 치면 다리가 저절로 튀어요. 신호가 뇌까지 가지 않고 <b>척수</b>에서 바로 돌아오는 <b>반사</b>예요.</p>`,
       c:S=>ctl(range("키","ht",S.ht,120,190,5,S.ht+"cm","120cm","190cm")+picks("신경의 굵기","v",SPD.map(s=>s[0]),S.v))+`<p>2 × ${one(S).toFixed(2)}m ÷ 초속 ${SPD[S.v][1]}m + 이음매 1ms = <b>${ms(rfx(S))}</b>. ${S.v?S.v>1?"눈 깜짝할 새보다 훨씬 빨라요.":"굵은 신경이 더 빨라요.":"1초를 넘겨요. 반사에는 굵은 신경을 써요."}</p>`,
       r:`굵은 신경은 말이집에 싸여 신호가 건너뛰듯 빨리 달려요. 신호가 생기는 원리는 뇌·감각 앱에서 다뤄요.`,
       scene:S=>{ const k=S.v, f=fig({at:[["leg",1]]}), c=cord({go:"all",w:130,d:66,h:160}), m=part("muscleO","mus",240,0,{s:.8}), dur=Math.min(5,.45+3/Math.sqrt(SPD[k][1])); return {B:[f,c,m],L:[under(f,"무릎을 톡"),above(c,"척수에서 바로 돌아와요",{tone:"sun"}),under(m,"허벅지 근육")],W:[{...link(f,c),flow:go2(dur,"sun")},{...link(c,m),flow:go2(dur,"acc")}]}; }},
      {n:"두 짝 신경",k:"직접 해보기",h:"가속 페달과 브레이크",
       b:`<p>심장이나 땀샘은 마음대로 못 움직여요. 이를 맡은 <b>자율 신경</b>은 서두르게 하는 <b>교감 신경</b>과 쉬게 하는 <b>부교감 신경</b>, 두 짝이에요.</p>`,
       c:S=>ctl(range("가속 (교감)","ac",S.ac,0,100,5,S.ac+"%","0%","100%")+range("브레이크 (부교감)","br",S.br,0,100,5,S.br+"%","0%","100%"))+`<p>심장 박동 분당 <b>${hr(S)}번</b>. ${S.ac>=60?"뛰거나 놀랐을 때예요.":S.br<20&&S.ac<20?"둘 다 꺼지면 심장은 제 박자로 뛰어요.":S.br>=50?"쉬는 때예요. 브레이크가 늦추고 있어요.":"두 신경이 밀고 당겨요."}</p>`,
       r:`신경을 모두 끊은 심장은 분당 100번 안팎으로 뛰어요. 쉴 때 더 느린 건 부교감 신경이 늘 살짝 늦추기 때문이에요.`,
       legend:"단순하게 만든 식이에요. 숫자는 사람마다 달라요.",
       scene:S=>{ const h=part("heartO","heart",60,0,{beat:Math.min(1,Math.max(0,(hr(S)-50)/140)),w:90,d:70,h:150}), b=brain(-210,-120), c=cord({w:100,d:56,h:110}), cc={...c,x:-260,y:90}; return {B:[b,cc,h],L:[above(b,`브레이크 ${S.br}%`,{tone:"ok"}),under(cc,`가속 ${S.ac}%`,{tone:"bad"}),above(h,`분당 ${hr(S)}번`,{tone:"sun"})],W:[{...link(b,h),flow:S.br?go2(3.2-S.br/50,"green"):null},{...link(cc,h),flow:S.ac?go2(3.2-S.ac/50,"bad"):null}]}; }},
      {n:"척수의 층",k:"직접 해보기",h:"마디마다 맡은 곳이 있어요",
       b:`<p>척수는 등뼈 속을 지나는 굵은 신경 다발이에요. 마디마다 좌우로 <b>척수 신경</b>이 나와요. 꼬리 쪽 1쌍까지 모두 31쌍이에요. 자른 면은 나비 모양 <b>회색 부분</b>을 흰 부분이 감싸요.</p>`,
       c:S=>{ const g=SEG[S.seg]; return ctl(picks("척수의 마디","seg",SEG.map(s=>s[0]),S.seg)+picks("신호의 방향","dir",["들어오는 감각","나가는 명령"],S.dir))+`<p>${g[0]} 마디의 ${g[1]}쌍이 대략 <b>${g[3]}</b>을 맡아요. ${S.dir?"명령은 <b>앞뿌리</b>로 나가 근육을 움직여요.":"감각은 <b>뒤뿌리</b>로 들어와 회색 부분에서 이어져요."}</p>`; },
       r:`흰 부분은 신호가 위아래로 오가는 길이고, 회색 부분은 신경끼리 잇는 곳이에요. 척수를 다치면 그 아래쪽 신호가 끊길 수 있어요.`,
       legend:"맡은 곳은 대략으로 나타냈어요. 실제로는 서로 겹쳐요.",
       scene:S=>{ const f=fig({at:SEG[S.seg][2]}), c=cord({go:S.dir?"out":"in",hl:1,w:150,d:70,h:180}), cc={...c,x:120-c.w/2}; return {B:[f,cc],L:[under(f,SEG[S.seg][3]),above(cc,"척수를 자른 면"),under(cc,S.dir?"앞뿌리로 나가요":"뒤뿌리로 들어와요",{tone:"sun"})],W:[{...link(f,cc,{back:S.dir}),flow:go2(1.6,S.dir?"acc":"sun")}]}; }},
      {n:"반응 시간",k:"직접 해보기",h:"보고 누르기까지 재 봐요",
       b:`<p>보고 누르려면 신호가 <b>뇌</b>를 거쳐야 해요. 보고, 알아채고, 정하고, 명령하느라 반사보다 오래 걸려요. 화면이 초록 번개로 바뀌면 곧바로 눌러 보세요.</p>`,
       c:S=>{ const run=S.rs==="wait"||S.rs==="go", a=S.rts.length?S.rts:EXR; return ctl(playBtn("rt","시작",30)+act("hit","지금 누르기!",1))+`<p>${S.rs==="wait"?"기다려요. 아직 누르면 안 돼요.":S.rs==="go"?"<b>지금!</b>":S.rs==="done"?`<b>${S.last}ms</b> 걸렸어요. 무릎 반사(약 ${REF}ms)의 ${Math.round(S.last/REF)}배쯤이에요.`:S.rs==="early"?"너무 일렀어요. 보고 누른 게 아니라 짐작한 거예요.":S.rs==="miss"?"2초가 지났어요. 다시 해 봐요.":S.rts.length?"다시 재 보세요. 다섯 번까지 기록해요.":`아직 기록이 없어 예시 기록(평균 ${Math.round(mean(a))}ms)을 보여 줘요.`}</p>`; },
       r:`화면과 마우스도 몇십 ms를 보태요. 소리를 듣고 누르면 조금 더 빠른 편이에요. 사람마다, 그날 컨디션마다 달라요.`,
       legend:"기록이 없을 때는 예시 기록을 보여 줘요.",
       scene:S=>{ const st=S.rs, m=part("monitor","scr",-230,0,{icon:st==="go"?"bolt":st==="wait"?"clock":st==="done"?"check":st==="early"||st==="miss"?"x":"eye",c:st==="go"?"#5fe08a":st==="wait"?"#ff6b57":st==="early"||st==="miss"?"#ff6b57":"#7cc4ff"}), a=S.rts.length?S.rts:EXR, v=[REF,...a], B=chart(v,{x:-30,y:0,sp:56,w:32,d:44,unit:.45,id:"rt",lag:30,tone:i=>i?(S.rts.length?(i===v.length-1?"sun":"acc"):"steel"):"green"});
         return {B:[m,...B],L:[above(m,st==="go"?"지금!":st==="wait"?"기다려요":"화면",{tone:st==="go"?"ok":st==="wait"?"bad":"mute"}),under(B[0],"반사 20ms",{tone:"ok"}),above(B[v.length-1],(S.rts.length?"":"예시 ")+v.at(-1)+"ms",{tone:"sun"})],V:[[290,0,160]]}; }},
      {n:"뜨거울 때",k:"직접 해보기",h:"아픈 줄 알기 전에 손을 떼요",
       b:`<p>뜨거운 냄비를 만지면 손은 <b>아픈 줄 알기 전에</b> 먼저 떨어져요. 손을 떼는 명령은 척수에서 돌아오지만, 아는 것은 뇌까지 가야 하니까요.</p>`,
       c:S=>{ const k=EV.filter(e=>S.tt>=e[0]).length-1, nx=EV[k+1]; return ctl(range("닿은 뒤 지난 시간","tt",S.tt,0,1600,20,sec(S.tt),"0초","1.6초"))+`<p><b>${EV[k][1]}</b>${nx?` 다음 일은 ${sec(nx[0])}쯤이에요.`:""}</p>`; },
       r:`아픔을 나르는 신경에는 초속 수십 m인 빠른 것과 1m 안팎인 느린 것이 있어요. 그래서 찌릿한 아픔 뒤에 화끈한 아픔이 와요.`,
       legend:"길이와 빠르기를 어림해 계산한 모형이에요.",
       scene:S=>{ const t=S.tt, off=t>=T_MOVE?Math.min(1,(t-T_MOVE)/200):0, f=part("figure","fig",-250,10-off*60,{at:[["arm",1]],h:200}), pot=part("bowl","pot",-250,150,{c:"var(--bad)",f:"#ffd9b8"}), c=cord({go:t>=T_CORD?"all":"in",w:100,d:56,h:110}), b=brain(220,-90,{w:76,h:100});
         const A=[-250,10,80], Cc=[0,0,60], Bb=[220,-90,60], fast=t<T_CORD?along(A,Cc,t/T_CORD):along(Cc,Bb,(t-T_CORD)/(T_KNOW-150-T_CORD)), slow=t<900?along(A,Cc,t/900):along(Cc,Bb,(t-900)/400), mot=along(Cc,A,(t-T_CORD-3)/(500/MOT+30));
         const D=[]; if(t>0&&t<T_KNOW-150) D.push(dot("fs",fast,"sun")); if(t>0&&t<T_BURN-150) D.push(dot("sl",slow,"bad")); if(t>T_CORD&&t<T_MOVE) D.push(dot("mo",mot,"acc"));
         return {B:[pot,f,c,b,...D],L:[under(pot,"뜨거운 냄비",{tone:"bad"}),above(c,"척수"),above(b,t>=T_BURN?"화끈화끈!":t>=T_KNOW?"앗, 뜨거!":"아직 몰라요",{tone:t>=T_KNOW?"bad":"mute"}),under(f,off>0?"손을 뗐어요":"손이 닿음",{tone:off>0?"ok":"mute"})],W:[link(f,c),link(c,b,{turn:"y"})],V:[[-330,220,0],[260,-160,140]]}; }},
      {n:"배 속 신경",k:"직접 해보기",h:"창자에도 신경 그물이 있어요",
       b:`<p>창자 벽에는 <b>수억 개</b>의 신경 세포가 그물처럼 퍼져 있어요. 이 <b>장 신경계</b>는 음식이 닿으면 뒤쪽을 조이고 앞쪽을 풀어서 스스로 밀어 보내요.</p>`,
       c:S=>ctl(playBtn("push","음식 밀어 보내기",16)+GAP+picks("뇌와 잇는 신경","cut",["이어 둠","끊어 봄"],S.cut))+`<p>${S.cut?"뇌와 끊어도 창자는 <b>스스로</b> 음식을 밀어요. 뇌는 빠르기를 조절할 뿐이에요.":"뇌는 미주 신경으로 ‘천천히’, ‘빨리’를 알려 줘요. 긴장할 때 배가 살살 아픈 것도 이 길과 관련이 있어요."}</p>`,
       r:`장 신경계는 ‘두 번째 뇌’라고도 불려요. 신경 세포 수가 척수에 견줄 만큼 많다고 알려져 있어요.`,
       legend:"움직임을 단순하게 그린 그림이에요.",
       scene:S=>{ const b=brain(-250,-130), t=part("body5Tube","tube",60,60,{w:320,sq:Math.max(0,S.gp-.07),fb:S.gp,on:1}); return {B:[b,t],L:[above(b,"뇌"),under(t,"작은창자 한 토막"),above(t,"뒤를 조이고 앞을 풀어요",{tone:"sun",dy:-34})],W:[{...link(b,t,{turn:"y"}),tone:S.cut?"cut":"road",flow:S.cut?null:go2(2.2,"green",2)}]}; }},
      {n:"아픔",k:"직접 해보기",h:"아픔은 몸의 경보예요",
       b:`<p>아픔은 다친 곳을 쓰지 말라는 <b>경보</b>예요. 주변을 문지르면 덜 아픈데, 척수의 <b>관문</b>에서 촉감 신호가 아픔 신호를 조금 막기 때문이라고 설명해요.</p>`,
       c:S=>{ const f=S.hurt*(S.rub?.6:1); return ctl(range("다친 정도","hurt",S.hurt,1,10,1,S.hurt+" / 10","살짝","몹시")+picks("어떻게 할까요?","rub",["가만히 두기","주변 문지르기"],S.rub))+`<p>뇌에 닿는 아픔 <b>${num1(f)}</b> / 10. ${S.rub?"관문이 조금 닫혔어요. 다친 곳이 나은 건 아니에요.":S.hurt>=8?"아주 아프면 다친 곳을 쉬게 하고 어른에게 알려요.":"아픔 신호가 관문을 그대로 지나가요."}</p>`; },
       r:`아픔을 거의 못 느끼는 드문 사람은 다친 줄 몰라 더 크게 다치기 쉬워요. 아픔이 오래가거나 심하면 병원에서 살펴봐요.`,
       legend:"관문 생각을 단순하게 나타낸 모형이에요.",
       scene:S=>{ const fe=S.hurt*(S.rub?.6:1), f=fig({at:[["arm",S.hurt/10]]}), c=cord({go:"in",gate:S.rub,w:110,d:60,h:130}), b=brain(230,-80); return {B:[f,c,b],L:[under(f,"부딪힌 팔"),above(c,S.rub?"관문이 조금 닫힘":"관문이 열림",{tone:S.rub?"ok":"mute"}),above(b,`아픔 ${num1(fe)}`,{tone:fe>=6?"bad":"sun"})],W:[{...link(f,c,{off:S.rub?-16:0}),flow:go2(2.4-S.hurt*.15,"bad",Math.max(1,Math.round(S.hurt/3)))},...(S.rub?[{...link(f,c,{off:16}),flow:go2(1,"green",3)}]:[]),{...link(c,b),flow:go2(2.4-fe*.15,"bad",Math.max(1,Math.round(fe/3)))}]}; }}
    ]};
})();

/* ═════════ 핏속을 도는 편지 ═════════ */
const HORMONE=(()=>{
  const lap=S=>Math.round(300/S.co);
  const CELLS=["갑상샘","심장","간","근육"];
  const HM=[{n:"TSH",src:"pit",from:"뇌하수체",on:[1,0,0,0],how:"세포 <b>겉</b>의 자리에 붙어요",w:"받는 자리가 갑상샘에만 있어서 갑상샘만 일을 늘려요."},
    {n:"갑상샘 호르몬",src:"thyroid",from:"갑상샘",on:[1,1,1,1],how:"세포 <b>안</b>으로 들어가 안쪽 자리에서 읽혀요",w:"거의 모든 세포가 받아서 온몸이 일하는 빠르기를 정해요."},
    {n:"아드레날린",src:"adrenal",from:"부신",on:[0,1,1,1],how:"세포 <b>겉</b>의 자리에 붙어요",w:"심장, 간, 근육이 받아서 서두를 준비를 해요."}];
  // 되먹임: 명령 C는 모자란 만큼 늘고 넘친 만큼 줄어요. 양 L은 한 박자 늦게 명령을 따라가요.
  const loop=memo((gn,sh)=>{ const g=gn/10; let L=[.4,.4], C=.4; const out=[]; for(let t=0;t<24;t++){ const i=L.length-1; C=Math.max(0,C+g*(1-L[i-1])); let n=L[i]+.45*(C-L[i]); if(sh&&t===10) n+=.8; L.push(n); out.push(n); } return {L:out,C}; });
  const near=a=>{ for(let i=0;i<a.length;i++) if(a.slice(i,i+14).every(v=>Math.abs(v-1)<.08)&&i<=a.length-4) return i; return -1; };
  const swing=a=>Math.max(...a.slice(14))-Math.min(...a.slice(14));
  const cort=h=>{ const d=((h-3)%24+24)%24; return d<=4.75?.1+.9*(d/4.75)**2:.1+.9*Math.exp(-(d-4.75)/4.5); };
  const mel=h=>{ const x=((h-3+36)%24)-12; return .03+.97*Math.exp(-x*x/(2*2.2*2.2)); };
  const GHP=[[0,1],[3,.45],[6,.25],[10,.14],[14,.2],[17,.12],[21,.16]], gh=h=>Math.min(1,.04+GHP.reduce((s,[c,a])=>{ const x=((h-c+36)%24)-12; return s+a*Math.exp(-x*x/(2*.45*.45)); },0));
  const IGF=(()=>{ let v=.3; const o=[]; for(let k=0;k<72*4;k++){ const h=(k/4)%24; v+=(gh(h)-v)*(.25/14); if(k>=48*4) o.push(v); } const top=Math.max(...o); return h=>o[Math.round(h*4)%96]/top; })();
  const lvl=S=>1/(1+Math.exp(-(S.age-(S.sex?11.5:10.5)-1.2)/1));
  const PUB=[["아직 어린이 몸이에요. 뇌의 신호는 조용해요.","아직 어린이 몸이에요. 뇌의 신호는 조용해요."],["뇌가 밤마다 조금씩 신호를 보내기 시작해요. 겉으로는 아직 별 변화가 없어요.","뇌가 밤마다 조금씩 신호를 보내기 시작해요. 겉으로는 아직 별 변화가 없어요."],["가슴이 나오기 시작하고 키가 부쩍 커요.","몸에 털이 나기 시작하고 곧 키가 부쩍 커요."],["생리를 시작하는 때가 많아요. 땀 냄새나 여드름이 생기기도 해요.","목소리가 낮아지고 어깨가 넓어져요. 여드름이 생기기도 해요."],["키 크기가 거의 끝나 가요. 어른 몸에 가까워졌어요.","키 크기가 거의 끝나 가요. 어른 몸에 가까워졌어요."]];
  const pstage=v=>v<.1?0:v<.35?1:v<.65?2:v<.9?3:4;
  const th=S=>S.th/100, bpm=S=>Math.round(72*(.6+.4*th(S))), use=S=>Math.round(60+40*th(S));
  const gland=(form,id,x,y,o={})=>part("body5Gland",id,x,y,{form,...o});
  return {id:"hormone",title:"핏속을 도는 편지",sub:"샘에서 나온 호르몬이 피를 타고 돌며 온몸의 빠르기와 자람을 맞춰요.",legend:SIM,key:"호르몬 수용체 되먹임 갑상샘 뇌하수체 코르티솔 멜라토닌 성장 호르몬 사춘기",
    init:()=>({step:0,co:5,hm:0,gn:3,sh:0,hr:8,gh:0,age:12,sex:0,th:100}),
    goals:[["신경과 호르몬의 차이",0],["받는 자리가 있어야 읽어요",1],["되먹임으로 양 맞추기",2],["하루 동안 오르내리는 호르몬",3],["성장 호르몬의 물결",4],["사춘기의 시작",5],["너무 많거나 적으면",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["피가 한 바퀴",`약 ${lap(S)}초`,1],["신경 신호","약 0.02초",0]];
      if(s===1){ const h=HM[S.hm]; return [["편지",h.n,0],["읽는 세포",h.on.filter(Boolean).length+" / 4",1]]; }
      if(s===2){ const r=loop(S.gn,S.sh), k=near(r.L); return [["고치는 세기",(S.gn/10).toFixed(1),0],["목표 근처에 머묾",k<0?"못 해요":(k+1)+"번째부터",1],["가장 많을 때",num1(Math.max(...r.L))+"배",0]]; }
      if(s===3) return [["시각",S.hr+"시",0],["코르티솔",pct(cort(S.hr)),1],["멜라토닌",pct(mel(S.hr)),1]];
      if(s===4) return [["시각",S.gh+"시",0],["성장 호르몬",pct(gh(S.gh)),1],["IGF-1",pct(IGF(S.gh)),1]];
      if(s===5) return [["나이",S.age+"살",0],["성호르몬",pct(lvl(S))+" (어른 기준)",1]];
      return [["갑상샘 호르몬",S.th+"%",0],["심장 박동",`분당 ${bpm(S)}번`,1],["몸이 쓰는 에너지",use(S)+"%",1]]; },
    steps:[
      {n:"편지",k:"직접 해보기",h:"신경이 전화라면 호르몬은 편지예요",legend:"피를 5L로 보고 계산했어요. 사람마다 달라요.",
       b:`<p><b>호르몬</b>은 샘에서 피로 흘려보내는 편지예요. 온몸을 돌다가 받을 자리가 있는 세포만 읽어요. 신경보다 느리지만 넓게, 오래 일해요.</p>`,
       c:S=>ctl(range("심장이 1분에 보내는 피","co",S.co,4,25,1,S.co+"L","쉴 때","힘껏 운동"))+`<p>피 5L가 한 바퀴 도는 데 5 ÷ ${S.co} × 60 = 약 <b>${lap(S)}초</b>. 신경 신호는 0.02초면 닿아요. ${S.co>=15?"운동할 때는 편지도 빨리 돌아요.":"쉴 때는 1분쯤 걸려요."}</p>`,
       r:`호르몬의 효과는 몇 분에서 며칠까지 가요. 신경은 한 곳을 빠르게, 호르몬은 여러 곳을 천천히 오래 움직여요.`,
       scene:S=>{ const d=Math.max(.8,lap(S)/18), g=gland("thyroid","g0",-260,-60,{lit:1}), h=part("heartO","heart",-40,60,{w:80,d:64,h:130}), c1=part("cellO","c1",220,-110,{m:"#fff0c4",lock:1,open:1}), c2=part("cellO","c2",240,110,{m:"#fff0c4",lock:1,open:1}); return {B:[g,h,c1,c2],L:[under(g,"갑상샘에서 출발"),above(h,`한 바퀴 ${lap(S)}초`,{tone:"sun"}),above(c1,"받는 세포"),under(c2,"멀리 있는 세포")],W:[{...link(g,h,{turn:"y"}),flow:go2(d,"sun",2)},{...link(h,c1,{at:100}),flow:go2(d,"sun",2)},{...link(h,c2,{at:100}),flow:go2(d,"sun",2)}]}; }},
      {n:"받는 자리",k:"직접 해보기",h:"자리가 맞아야 편지를 읽어요",legend:"세포 넷만 골라 단순하게 그렸어요.",
       b:`<p>편지를 읽으려면 세포에 꼭 맞는 <b>받는 자리</b>(수용체)가 있어야 해요. 같은 피를 맞아도 자리가 없는 세포는 그냥 지나쳐요.</p>`,
       c:S=>{ const h=HM[S.hm]; return ctl(picks("어떤 편지를 보낼까요?","hm",HM.map(x=>x.n),S.hm))+`<p>${h.from}에서 나와요. ${h.how}. ${h.w}</p>`; },
       r:`자리가 세포 안에 있으면 유전자를 켜고 끄는 일에 바로 닿아서, 효과가 느리게 나타나지만 오래가는 편이에요.`,
       scene:S=>{ const h=HM[S.hm], g=gland(h.src,"g0",-250,0,{lit:1}), C=CELLS.map((t,i)=>part("cellO","c"+i,i%2?230:60,i<2?-110:110,{m:h.on[i]?"#ffe7a3":"#ece4e0",lock:h.on[i],open:h.on[i]})); return {B:[g,...C],L:[above(g,h.n,{tone:"sun"}),...C.map((c,i)=>(i<2?above:under)(c,CELLS[i]+(h.on[i]?" · 읽어요":""),{tone:h.on[i]?"ok":"mute"}))],W:C.map((c,i)=>({...link(g,c,{at:-60}),flow:h.on[i]?go2(1.6,"sun",2):null}))}; }},
      {n:"되먹임",k:"직접 해보기",h:"모자라면 더, 넘치면 덜",legend:"단순한 모형으로 계산했어요. 목표를 1로 둔 값이에요.",
       b:`<p>몸은 호르몬 양을 <b>되먹임</b>으로 맞춰요. 모자라면 뇌하수체가 ‘더 만들어’ 하고, 넘치면 명령을 줄여요. 방 온도를 맞추는 온도 조절기와 같아요.</p>`,
       c:S=>{ const r=loop(S.gn,S.sh), k=near(r.L); return ctl(range("모자란 만큼 고치는 세기","gn",S.gn,0,9,1,(S.gn/10).toFixed(1),"안 고침","세게")+picks("중간에 흔들기","sh",["없음","갑자기 늘기"],S.sh))+`<p>${!S.gn?"고치지 않으니 모자란 채로 머물러요.":swing(r.L)>.3?"너무 세게 고치면 넘치고 모자라기를 되풀이해요. 편지가 늦게 닿기 때문이에요.":k>=0?`${k+1}번째부터 목표 근처에 머물러요. ${S.sh?"흔들려도 다시 돌아와요.":"알맞은 세기예요."}`:"천천히 목표로 다가가요."}</p>`; },
       r:`갑상샘 호르몬, 코르티솔처럼 많은 호르몬이 이렇게 맞춰져요. 실제로는 목표도 하루 동안 조금씩 오르내려요.`,
       scene:S=>{ const r=loop(S.gn,S.sh), U=95, B=chart(r.L,{y:70,sp:22,w:13,d:40,unit:U,id:"fb",lag:20,tone:i=>Math.abs(r.L[i]-1)<.08?"green":r.L[i]>1?"bad":"steel"}), x0=B[0].x-6, x1=B[23].x+B[23].w+6, p=gland("pit","pit",-200,-190,{lit:Math.min(1,r.C/1.5)}), t=gland("thyroid","thy",120,-190,{lit:Math.min(1,r.L[23])});
         return {B:[p,t,...B,{id:"goal",x:x0,y:B[0].y,z:U,w:x1-x0,d:40,h:3,tone:"ghost thin"}],L:[above(p,"뇌하수체 (명령)"),above(t,"갑상샘"),{id:"gl",x:x1+24,y:70,z:U,dy:-18,text:"목표",tone:"mute"}],W:[{...link(p,t,{off:-12}),flow:S.gn?go2(1.6,"sun",2):null},{...link(t,p,{off:12}),tone:"road",flow:S.gn?go2(1.6,"green",1):null}]}; }},
      {n:"하루 물결",k:"직접 해보기",h:"호르몬도 하루 시계를 따라요",legend:"밤 11시에 자고 아침 7시에 일어나는 사람을 단순하게 그린 모형이에요.",
       b:`<p><b>코르티솔</b>은 아침에 일어난 뒤 가장 높아 하루를 시작하게 돕고, <b>멜라토닌</b>은 밤에 높아 잠들 때라고 알려요. 시각을 옮기며 그래프를 그려 봐요.</p>`,
       c:S=>ctl(range("시각","hr",S.hr,0,24,1,S.hr+"시","0시","24시"))+`<p>가장 높을 때를 100%로 보면 코르티솔 <b>${pct(cort(S.hr))}</b>, 멜라토닌 <b>${pct(mel(S.hr))}</b>. ${S.hr>=6&&S.hr<=10?"일어나고 30분쯤 뒤 코르티솔이 가장 높아요.":S.hr>=11&&S.hr<=19?"코르티솔이 천천히 내려가요. 멜라토닌은 낮에 거의 없어요.":S.hr>=20?"저녁이 되면 멜라토닌이 오르기 시작해요.":"멜라토닌은 새벽 2~4시쯤 가장 높아요."}</p>`,
       r:`오르내리는 시각은 사람마다 몇 시간씩 달라요. 밤에 밝은 빛을 오래 보면 멜라토닌이 늦게 오를 수 있어요.`,
       scene:S=>{ const pts=k=>seq(Math.max(2,S.hr*2+1),i=>k(i/2)), a=part("monitor","mc",-180,-10,{data:pts(cort),st:"busy"}), b=part("monitor","mm",160,-10,{data:pts(mel),st:"ok"}), c=part("clock","ck",-10,170,{t:(S.hr%12)/12||.001,w:70,d:70,h:84}); return {B:[a,b,c],L:[above(a,`코르티솔 ${pct(cort(S.hr))}`,{tone:"sun"}),above(b,`멜라토닌 ${pct(mel(S.hr))}`,{tone:"ok"}),under(c,`${S.hr}시`)]}; }},
      {n:"키 크는 때",k:"직접 해보기",h:"성장 호르몬은 물결치듯 나와요",legend:"모양을 단순하게 그린 모형이에요. 물결의 크기는 사람마다 달라요.",
       b:`<p><b>성장 호르몬</b>은 고르게 나오지 않고 몇 시간마다 뿜어져요. 가장 큰 물결은 잠든 뒤에 와요. 간은 이를 받아 <b>IGF-1</b>을 만들어 뼈끝에 전해요.</p>`,
       c:S=>ctl(range("시각","gh",S.gh,0,23,1,S.gh+"시","0시","23시"))+`<p>성장 호르몬 <b>${pct(gh(S.gh))}</b>, IGF-1 <b>${pct(IGF(S.gh))}</b>. ${gh(S.gh)>.5?"큰 물결이에요. 지금은 잠든 시간이에요.":"성장 호르몬은 들쭉날쭉해도 IGF-1은 하루 내내 고르게 유지돼요."}</p>`,
       r:`IGF-1은 핏속에서 오래 머물러서 고르게 유지돼요. 그래서 자라라는 신호가 하루 내내 이어져요.`,
       scene:S=>{ const v=seq(24,gh), B=chart(v,{y:110,sp:21,w:15,d:50,unit:150,id:"gh",lag:15,min:3,tone:i=>i===S.gh?"sun":"violet"}), p=gland("pit","pit",-210,-150,{lit:gh(S.gh)}), l=part("liverO","liv",20,-150), b=part("boneO","bone",230,-150,{cut:1}); return {B:[p,l,b,...B],L:[above(p,"뇌하수체"),above(l,"간 (IGF-1)"),above(b,"뼈끝",{dy:-24}),above(B[S.gh],`${S.gh}시`,{tone:"sun"})],W:[{...link(p,l),flow:gh(S.gh)>.2?go2(1.4,"sun",2):go2(3,"sun",1)},{...link(l,b),flow:go2(1.8,"green",2)}]}; }},
      {n:"사춘기",k:"직접 해보기",h:"뇌가 시작 신호를 보내요",legend:"평균에 맞춘 단순한 모형이에요. 사람마다 몇 년씩 달라요.",
       b:`<p>사춘기는 뇌가 <b>시작 신호</b>를 보내면서 열려요. 뇌하수체의 편지를 받은 난소나 고환이 <b>성호르몬</b>을 만들고, 몸이 어른 몸으로 바뀌어요.</p>`,
       c:S=>ctl(picks("누구일까요?","sex",["여자","남자"],S.sex)+range("나이","age",S.age,6,18,1,S.age+"살","6살","18살"))+`<p>${PUB[pstage(lvl(S))][S.sex]}</p>`,
       r:`여자는 8~13살, 남자는 9~14살 사이에 시작하는 경우가 많아요. 너무 이르거나 늦어 걱정되면 보호자와 병원에 물어볼 수 있어요.`,
       scene:S=>{ const v=lvl(S), p=gland("pit","pit",-240,-90,{lit:v}), f=part("figure","fig",10,40,{h:150+70*(S.age-6)/12,at:v>.35?[["chest",Math.min(1,v)],["leg",v>.5?v:.4]]:[]}), b=part("bar","sx",230,20,{h:6+v*170,m:"violet",grow:1}); return {B:[p,f,b],L:[above(p,"뇌하수체"),under(f,`${S.age}살`),above(b,`성호르몬 ${pct(v)}`,{tone:"sun"})],W:[{...link(p,f,{turn:"x"}),flow:v>.05?go2(2.6-1.6*v,"sun",Math.max(1,Math.round(v*3))):null}]}; }},
      {n:"많거나 적으면",k:"직접 해보기",h:"알맞은 양이어야 해요",legend:"모양을 보여 주려고 단순하게 만든 예시예요.",
       b:`<p><b>갑상샘 호르몬</b>은 몸이 일하는 빠르기를 정해요. 너무 많으면 몸이 과속하고, 너무 적으면 느려져요. 그래서 되먹임으로 알맞게 맞춰요.</p>`,
       c:S=>ctl(range("갑상샘 호르몬 양","th",S.th,20,200,10,S.th+"%","적음","많음"))+`<p>${S.th<70?"몸이 느려져요. 쉽게 지치고, 추위를 많이 타고, 마음도 처질 수 있어요.":S.th>140?"몸이 과속해요. 심장이 빨리 뛰고, 더위를 타고, 잘 먹어도 살이 빠질 수 있어요.":"알맞은 범위예요. 몸이 제 빠르기로 일해요."}</p>`,
       r:`이런 느낌은 다른 까닭으로도 생겨요. 오래가면 짐작하지 말고 병원에서 피검사로 확인해요.`,
       scene:S=>{ const k=th(S), g=gland("thyroid","g0",-260,-20,{lit:Math.min(1,k/2)}), h=part("heartO","heart",-30,-160,{beat:Math.min(1,k/2),w:80,d:64,h:130}), f=part("figure","fig",180,120,{h:200,at:[["chest",Math.min(1,k/2)]]}); return {B:[g,h,f],L:[under(g,"갑상샘"),above(h,`분당 ${bpm(S)}번`,{tone:k>1.4?"bad":k<.7?"mute":"ok"}),under(f,S.th<70?"추워요, 지쳐요":S.th>140?"더워요, 두근두근":"편안해요",{tone:S.th<70||S.th>140?"bad":"ok"})],W:[{...link(g,h,{turn:"x"}),flow:go2(2.6/Math.max(.4,k),"sun",2)},{...link(g,f),flow:go2(2.6/Math.max(.4,k),"sun",2)}]}; }}
    ]};
})();

/* ═════════ 놀랐을 때 ═════════ */
const STRESS=(()=>{
  const adr=t=>t<=0?0:Math.min(1,(1-Math.exp(-t/1.5))*Math.exp(-t/50)/.873), hr1=S=>Math.round(72+48*adr(S.tt));
  const ORG=[["심장","chest","분당 70번쯤 뛰어요.","분당 110번쯤 빠르고 세게 뛰어요.","근육에 피를 더 보내요."],["눈","head","동공이 보통 크기예요.","동공이 커져요.","빛을 더 받아 잘 보려고 해요."],["허파","chest","1분에 15번쯤 숨 쉬어요.","숨이 빨라지고 기관지가 넓어져요.","산소를 더 들이려고 해요."],["소화","belly","위와 창자가 꿈틀꿈틀 일해요.","침이 줄고 소화가 잠시 쉬어요.","급하지 않은 일은 미뤄요."]];
  const ad2=m=>Math.exp(-m/4), co2=m=>(m/20)*Math.exp(1-m/20);
  const PAT=[["가끔 오고 금방 쉼",d=>d===2||d===9?1.2:0,.6],["날마다 오고 밤에 쉼",()=>.6,.6],["날마다 오고 못 쉼",()=>.6,.15]], LINE=2;
  const load=memo(k=>{ let v=0; return seq(14,d=>v=v*(1-PAT[k][2])+PAT[k][1](d)); });
  const cyc=S=>60/S.bpm, inh=S=>cyc(S)*(S.ex?1/3:1/2), amp=S=>Math.round(4+10*Math.exp(-(((S.bpm-6)/3.5)**2)));
  const wave=S=>seq(61,i=>{ const t=i/2, c=cyc(S), u=t%c, a=amp(S), up=inh(S); return 70+(u<up?a*u/up:a*(1-(u-up)/(c-up)))-a/2; });
  const perf=x=>Math.round(100*Math.exp(-(((x-45)/30)**2)));
  const s1=v=>(Math.round(v*10)/10)+"초";
  return {id:"stress",title:"놀랐을 때",sub:"몸이 비상 준비를 하는 두 물결과, 다시 쉬는 법을 알아봐요.",legend:SIM,key:"스트레스 교감 신경 아드레날린 코르티솔 부신 숨 쉬기 휴식",
    init:()=>({step:0,tt:0,org:0,on:1,mm:0,pat:1,bpm:12,ex:0,tn:50}),
    goals:[["싸우거나 달아날 준비",0],["비상일 때 몸의 변화",1],["천천히 오는 두 번째 물결",2],["오래 이어질 때",3],["숨과 심장의 물결",4],["긴장과 기억",5],["쉬는 것도 몸의 일",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["지난 시간",S.tt+"초",0],["심장 박동",`분당 ${hr1(S)}번`,1],["아드레날린",pct(adr(S.tt)),1]];
      if(s===1) return [["살펴본 곳",ORG[S.org][0],0],["상태",S.on?"비상":"평소",1]];
      if(s===2) return [["지난 시간",S.mm+"분",0],["아드레날린",pct(S.mm?ad2(S.mm):1),1],["코르티솔",pct(co2(S.mm)),1]];
      if(s===3){ const v=load(S.pat); return [["14일째 쌓인 양",num1(v[13]),1],["선을 넘은 날",v.filter(x=>x>LINE).length+"일",1]]; }
      if(s===4) return [["숨 한 번",s1(cyc(S)),0],["날숨",s1(cyc(S)-inh(S)),1],["심장의 물결",`±${num1(amp(S)/2)}번`,1]];
      if(s===5) return [["긴장",S.tn,0],["해내는 정도",perf(S.tn)+"점",1]];
      return [["쉬는 신경","부교감 신경",1]]; },
    steps:[
      {n:"비상",k:"직접 해보기",h:"싸우거나 달아날 준비",legend:"모양을 단순하게 그린 모형이에요.",
       b:`<p>갑자기 발표 차례가 됐어요. 뇌가 비상이라고 느끼면 몸은 <b>싸우거나 달아날</b> 준비를 해요. 신경이 먼저 심장을 재촉하고, <b>부신</b>이 <b>아드레날린</b>을 뿜어요.</p>`,
       c:S=>ctl(range("놀란 뒤 지난 시간","tt",S.tt,0,60,2,S.tt+"초","0초","1분"))+`<p>심장 박동 분당 <b>${hr1(S)}번</b>. ${S.tt<1?"놀라기 바로 전이에요.":S.tt<=6?"몇 초 만에 확 올라가요. 신경은 빠르니까요.":S.tt<=30?"아드레날린이 피를 타고 돌며 높은 박동이 이어져요.":"비상이 지나가면 천천히 가라앉아요."}</p>`,
       r:`부신은 콩팥 위에 붙은 작은 샘이에요. 같은 일을 겪어도 얼마나 놀라는지는 사람마다 달라요.`,
       scene:S=>{ const a=adr(S.tt), c=part("crowd","aud",-300,-50,{n:9,w:120,d:110}), f=part("figure","fig",-40,50,{h:200,at:[["chest",a]]}), h=part("heartO","heart",170,-100,{beat:a,w:80,d:64,h:130}), g=part("body5Gland","adr",190,110,{form:"adrenal",lit:a}); return {B:[c,f,h,g],L:[under(c,"보는 사람들"),under(f,"나"),above(h,`분당 ${hr1(S)}번`,{tone:a>.5?"bad":"sun"}),under(g,"부신",{tone:a>.3?"sun":"mute"})],W:[{...link(f,h),flow:S.tt?go2(.9,"bad",2):null},{...link(f,g),flow:S.tt?go2(1.4,"sun",1):null},{...link(g,h),flow:a>.1?go2(1.2,"sun",2):null}]}; }},
      {n:"몸의 변화",k:"직접 해보기",h:"급한 곳에 힘을 몰아요",legend:"숫자는 흔한 어림값이에요. 사람마다 달라요.",
       b:`<p>비상이 되면 <b>교감 신경</b>이 온몸에 알려요. 당장 필요한 곳에는 힘을 몰고, 급하지 않은 일은 잠시 멈춰요. 곳곳을 골라 견줘 보세요.</p>`,
       c:S=>{ const o=ORG[S.org]; return ctl(picks("어디를 볼까요?","org",ORG.map(x=>x[0]),S.org)+picks("상태","on",["평소","비상"],S.on))+`<p>${S.on?`${o[3]} ${o[4]}`:o[2]}</p>`; },
       r:`발표 전에 입이 마르고 배가 살살 아픈 것도 이 때문일 수 있어요. 비상이 끝나면 부교감 신경이 되돌려 놓아요.`,
       scene:S=>{ const o=ORG[S.org], f=part("figure","fig",-230,10,{h:210,at:[[o[1],S.on?1:.4]]}); let B;
         if(S.org===0) B=[part("heartO","heart",120,0,{beat:S.on,w:100,d:76,h:170})];
         else if(S.org===2) B=[part("lungO","lung",120,0,{s:S.on?1:.3,w:120,d:76,h:170})];
         else if(S.org===3) B=[part("stomachO","sto",120,0,{off:S.on,v:1,w:100,d:70,h:160})];
         else { const p=S.on?52:26; B=[{id:"ew",x:55,y:-6,z:20,w:130,d:6,h:130,...WHEEL,tone:""},{id:"ei",x:85,y:-10,z:50,w:70,d:4,h:70,...WHEEL,tone:"acc"},{id:"ep",x:120-p/2,y:-13,z:85-p/2,w:p,d:4,h:p,...WHEEL,tone:"dark"}]; }
         return {B:[f,...B],L:[under(f,S.on?"비상!":"평소",{tone:S.on?"bad":"ok"}),{id:"ol",x:120,y:0,z:0,dy:40,text:o[0]+(S.org===1?(S.on?" · 동공이 커졌어요":" · 동공 보통"):""),tone:"sun"}],W:[{...link(f,B[0],{at:-60}),flow:S.on?go2(1,"bad",2):go2(2.4,"green",1)}]}; }},
      {n:"두 번째 물결",k:"직접 해보기",h:"몇 분 뒤에 오는 코르티솔",legend:"모양을 단순하게 그린 모형이에요. 오르내리는 때는 사람마다 달라요.",
       b:`<p>몇 분 뒤에는 두 번째 물결이 와요. 뇌 → 뇌하수체 → 부신으로 편지가 이어져 <b>코르티솔</b>이 나와요. 핏속 당을 올려 오래 버틸 힘을 줘요.</p>`,
       c:S=>ctl(range("놀란 뒤 지난 시간","mm",S.mm,0,120,5,S.mm+"분","0분","2시간"))+`<p>가장 높을 때를 100%로 보면 아드레날린 ${pct(ad2(S.mm))}, 코르티솔 <b>${pct(co2(S.mm))}</b>. ${S.mm<5?"아드레날린이 먼저 치솟아요. 코르티솔은 아직이에요.":S.mm<=35?"아드레날린은 벌써 많이 줄었어요. 코르티솔은 20분쯤에 가장 높아요.":"코르티솔도 한두 시간에 걸쳐 내려가요. 되먹임이 명령을 줄여요."}</p>`,
       r:`앞 레슨에서 본 되먹임이 여기서도 일해요. 코르티솔이 넉넉해지면 뇌가 명령을 줄여 물결이 가라앉아요.`,
       scene:S=>{ const a=ad2(S.mm), c=co2(S.mm), b=part("brainO","brain",-250,-150,{w:76,h:100}), p=part("body5Gland","pit",-60,-150,{form:"pit",lit:c}), g=part("body5Gland","adr",130,-150,{form:"adrenal",lit:Math.max(a,c)}), ba=part("bar","ba",-190,130,{h:6+a*170,m:"sun",grow:1}), bc=part("bar","bc",60,130,{h:6+c*170,m:"violet",grow:1});
         return {B:[b,p,g,ba,bc],L:[above(b,"뇌"),above(p,"뇌하수체"),above(g,"부신"),above(ba,`아드레날린 ${pct(a)}`,{tone:"sun"}),above(bc,`코르티솔 ${pct(c)}`,{tone:"ok"})],W:[{...link(b,p),flow:c>.15?go2(1.6,"sun",1):null},{...link(p,g),flow:c>.15?go2(1.6,"sun",2):null}]}; }},
      {n:"오래가면",k:"직접 해보기",h:"쉬지 못하면 차곡차곡 쌓여요",legend:"쌓이는 모습만 보여 주는 단순한 모형이에요.",
       b:`<p>짧은 스트레스는 몸이 잘 견뎌요. 문제는 쉬지 못하고 <b>오래 이어질 때</b>예요. 피로가 다 풀리기 전에 다음 일이 오면 차곡차곡 쌓여요.</p>`,
       c:S=>{ const v=load(S.pat), d=v.findIndex(x=>x>LINE); return ctl(picks("2주 동안","pat",PAT.map(p=>p[0]),S.pat))+`<p>${S.pat===0?"올라갔다가 금방 내려와요. 이런 스트레스는 힘을 내게 돕기도 해요.":S.pat===1?"날마다 와도 밤에 쉬면 일정한 높이에서 멈춰요.":`<b>${d+1}일째</b>부터 선을 넘어요. 잠이 얕아지고 감기에 잘 걸리고 집중이 어려워질 수 있어요.`}</p>`; },
       r:`오래가는 스트레스는 잠, 소화, 면역, 혈압에 두루 영향을 줄 수 있다고 알려져 있어요. 힘들면 믿을 만한 어른에게 이야기해요.`,
       scene:S=>{ const v=load(S.pat), U=40, B=chart(v,{y:40,sp:36,w:26,d:54,unit:U,id:"ld",lag:25,tone:i=>v[i]>LINE?"bad":"teal"}), x0=B[0].x-8, x1=B[13].x+B[13].w+8; return {B:[...B,{id:"lim",x:x0,y:B[0].y,z:LINE*U,w:x1-x0,d:54,h:3,tone:"ghost thin"}],L:[{id:"lmt",x:x0-30,y:40,z:LINE*U,dy:-20,text:"무리가 가는 선",tone:"bad"},under(B[0],"1일"),under(B[13],"14일")],V:[[0,0,170]]}; }},
      {n:"긴 날숨",k:"직접 해보기",h:"숨을 내쉬면 심장이 느려져요",legend:"모양을 보여 주려고 단순하게 만든 모형이에요. 사람마다 달라요.",
       b:`<p>숨을 들이쉬면 심장이 조금 빨라지고, 내쉬면 조금 느려지는 물결이 있어요. 날숨을 길게 하면 <b>느려지는 시간</b>이 길어져요.</p>`,
       c:S=>ctl(range("1분에 쉬는 숨","bpm",S.bpm,4,16,1,S.bpm+"번","천천히","빨리")+picks("숨 모양","ex",["들숨과 날숨 같게","날숨을 두 배로"],S.ex))+`<p>들숨 ${s1(inh(S))}, 날숨 <b>${s1(cyc(S)-inh(S))}</b>. ${S.bpm<=7?"이렇게 천천히 쉬면 심장의 물결이 커지는 사람이 많아요.":"천천히 쉴수록 물결이 커져요."}</p>`,
       r:`천천히 길게 내쉬는 숨은 마음을 가라앉히는 데 도움이 된다고 알려진 방법이에요. 어지러우면 멈추고 편하게 숨 쉬어요.`,
       scene:S=>{ const l=part("lungO","lung",-250,30,{s:.7}), h=part("heartO","heart",-40,-90,{w:76,d:60,h:120}), m=part("monitor","hm",180,40,{data:wave(S).map(v=>(v-58)/24),st:"ok"}); return {B:[l,h,m],L:[under(l,`날숨 ${s1(cyc(S)-inh(S))}`),above(h,`물결 ±${num1(amp(S)/2)}번`,{tone:"sun"}),under(m,"30초 동안의 심장 박동")],W:[{...link(l,h,{turn:"y"}),flow:go2(cyc(S)/2,"green",1)},{...link(h,m,{turn:"x"}),flow:go2(1.4,"sun",2)}]}; }},
      {n:"기억",k:"직접 해보기",h:"알맞은 긴장이 가장 좋아요",legend:"뒤집힌 U자 모양을 보여 주는 단순한 모형이에요.",
       b:`<p>조금 긴장하면 정신이 또렷해져 더 잘해요. 하지만 너무 긴장하면 머리가 하얘져요. 긴장과 해내는 정도는 <b>뒤집힌 U자</b> 모양이라고들 해요.</p>`,
       c:S=>ctl(range("긴장한 정도","tn",S.tn,0,100,10,S.tn+"","느긋","아주 긴장"))+`<p>해내는 정도 <b>${perf(S.tn)}점</b>. ${S.tn<30?"너무 느긋하면 집중이 덜 돼요.":S.tn<=60?"알맞게 긴장했어요. 가장 잘 해내는 구간이에요.":"너무 긴장하면 아는 것도 떠올리기 어려워져요."}</p>`,
       r:`놀라거나 감동한 일은 오래 기억되는 편이에요. 감정을 맡는 편도체가 기억을 새기는 해마를 거들기 때문이에요.`,
       scene:S=>{ const v=seq(11,i=>perf(i*10)), k=S.tn/10, B=chart(v,{x:-200,y:60,sp:46,w:32,d:50,unit:1.5,id:"pf",lag:30,tone:i=>i===k?"sun":i>=3&&i<=6?"green":"steel"}), b=part("brainO","brain",-150,-160,{w:80,h:104}); return {B:[b,...B],L:[above(b,"편도체와 해마"),above(B[k],`${perf(S.tn)}점`,{tone:"sun"}),under(B[0],"느긋"),under(B[10],"아주 긴장")],V:[[300,60,0]]}; }},
      {n:"쉬기",k:"개념",h:"쉬는 것도 몸의 일이에요",legend:"도움이 된다고 알려진 방법을 모아 그렸어요.",
       b:`<p>쉬는 동안 <b>부교감 신경</b>이 일해요. 심장을 늦추고, 소화를 돕고, 다친 곳을 고쳐요. 잠, 몸 움직이기, 믿는 사람과 이야기하기가 몸을 되돌리는 데 도움이 된다고 알려져 있어요.</p>`,
       r:`힘든 마음이 오래가거나 잠을 못 이루면 보호자나 선생님, 상담 선생님에게 알려요. 도움을 청하는 것도 몸을 돌보는 일이에요.`,
       scene:()=>{ const c=part("clock","ck",-250,-40,{t:.33,w:70,d:70,h:84}), p=part("person","run",-60,130,{h:70,w:44,d:44,m:"green"}), g=part("crowd","talk",60,-150,{n:3,w:110,d:90}), l=part("lungO","lung",240,40,{s:.6,w:80,d:56,h:110}); return {B:[c,p,g,l],L:[above(c,"충분한 잠",{tone:"sun"}),under(p,"몸 움직이기",{tone:"ok"}),above(g,"이야기 나누기",{tone:"sun"}),under(l,"천천히 숨 쉬기",{tone:"ok"})]}; }}
    ]};
})();
