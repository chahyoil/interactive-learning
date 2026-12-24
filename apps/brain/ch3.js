"use strict";
/* ═════════ 3장 배우고 기억하기 ═════════ */

/* ───── 새 부품 세 가지: 신경세포, 뇌, 냄새 수용체 ───── */
SIZE.brain3Neuron=[120,80,46]; SIZE.brain3Brain=[150,110,64]; SIZE.brain3Rec=[70,70,56];
// 신경세포: 왼쪽에 나뭇가지(수상돌기), 가운데 세포체, 오른쪽으로 긴 축삭. lit이면 켜진 세포예요.
ART.brain3Neuron=(w,d,h,o)=>{
  const m=o.lit?MAT.sun:mat(o,"violet"), k="var(--outline)", z=7, cx=w*.44, cy=d/2, r=Math.min(w,d)*.2;
  const br=(a,t)=>line(a,k,t+3)+line(a,m[1],t);
  let s=disc(cx+4,cy+4,0,r*1.6,"rgba(20,30,50,.16)",NOL);
  if(o.lit) s+=disc(cx,cy,0,r*2.2,"rgba(255,206,90,.45)",NOL);
  for(const a of [-1,0,1]){ const y1=cy+a*d*.22, y2=cy+a*d*.46; s+=br([[cx,cy,z],[w*.22,y1,z],[w*.03,y2,z]],4)+br([[w*.22,y1,z],[w*.12,y1+(a||1)*d*.16,z]],3); }
  s+=br([[cx,cy,z],[w*.95,cy,z]],4)+disc(w*.95,cy,z,6,m[0]);
  return s+cyl(cx,cy,z-3,r,h*.6,m)+disc(cx,cy,z-3+h*.6,r*.42,m[2],NOL);
};
// 뇌: 앞(0) 가운데(1) 뒤(2) 덩어리, 깊은 곳 표시(3), 작은 뇌(4). lit은 노랑, bad는 빨강으로 칠해요.
ART.brain3Brain=(w,d,h,o)=>{
  const pk=["#f6cfd8","#e9a8b7","#cd7f93"], lit=o.lit||[], bad=o.bad||[], col=i=>bad.includes(i)?MAT.bad:lit.includes(i)?MAT.sun:pk, R=d*.3, cy=d/2;
  let s=cyl(w*.1,cy,0,d*.17,26,col(4));
  for(const [i,fx,hh] of [[2,.3,38],[1,.52,44],[0,.74,38]]){ s+=cyl(w*fx,cy,6,R,hh,col(i)); const t=6+hh; s+=line([[w*fx-R*.55,cy-R*.3,t],[w*fx-R*.1,cy+R*.15,t],[w*fx+R*.5,cy-R*.25,t]],"rgba(140,60,80,.55)",2); }
  return s+cyl(w*.52,cy,50,d*.1,12,bad.includes(3)?MAT.bad:lit.includes(3)?MAT.sun:MAT.violet);
};
// 냄새 수용체: k(0~3)에 따라 홈 모양이 달라요. lv는 켜진 세기(기둥), mol은 홈에 앉은 분자 색이에요.
ART.brain3Rec=(w,d,h,o)=>{
  const m=mat(o,"teal"), k=o.k||0, lv=o.lv||0, T=h*.7, slot=[[[.4,.12,.2,.76]],[[.12,.4,.76,.2]],[[.14,.14,.46,.22],[.14,.14,.22,.7]],[[.16,.16,.26,.26],[.58,.58,.26,.26]]][k];
  let s=cube(0,0,0,w,d,T,m);
  for(const [a,b,c,e] of slot) s+=onT(w*a,d*b,w*c,d*e,T,"#16203a",'class="k"');
  if(o.mol) s+=cyl(w*.5,d*.5,T,Math.min(w,d)*.13,h*.2,MAT[o.mol]);
  if(lv) s+=cube(w*.84,d*.06,0,w*.12,d*.12,T+lv*h*.16,MAT.sun);
  return s;
};

/* ───── 기억이 남는 이유 (기존 레슨에 3단계 이어 붙이기) ───── */
{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const DAYS=[1,2,3,4,6,8,10], WAYS=[["그냥 읽기",1],["소리 내어 읽기",1.5],["이야기로 엮기",2.5],["스스로 설명하기",4]];
  const iv=(v,lo,hi,d)=>{ const n=parseFloat(String(v).replace(/[^\d.\-]/g,"")); return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d; };
  const numIn=(label,key,v,unit)=>`<label for="r_${key}">${label} <output>${unit}</output></label><input id="r_${key}" data-key="${key}" type="text" inputmode="numeric" autocomplete="off" value="${esc(v)}" style="width:100%;box-sizing:border-box;font:inherit;padding:5px 9px;border:1.5px solid var(--line2);border-radius:8px;background:var(--panel);color:inherit">`;
  const tog=(label,name,items)=>`<div class="lb">${label}</div><div class="picks">${items.map(([t,on,v])=>`<button type="button" data-run="${name}" data-text="${v}" aria-pressed="${!!on}">${t}</button>`).join("")}</div>`;
  // 복습한 날마다 기억이 100%로 돌아가고, 복습 사이가 길수록(최대 4일) 다음 절반 시간이 더 늘어나는 모형
  const ret=(t,rv,h0)=>{ let last=0, h=h0; for(const d of rv){ if(d>t) break; h*=1+.3*Math.min(4,d-last); last=d; } return Math.pow(.5,(t-last)/h); };
  const OFF=(()=>{ const r=rng(8); return seq(10,()=>Math.round((r()-.5)*60)); })();
  const stren=S=>OFF.map(o=>Math.max(2,Math.min(100,S.rm+o))), RECOG=25, RECALL=50;
  const h0=S=>iv(S.h0,1,10,2), curve=S=>seq(15,t=>ret(t,S.rv,h0(S))), left=(dd,k)=>Math.pow(.5,dd/(2*WAYS[k][1]));
  more(KEEP["memory"],{init:{rv:[],h0:"2",way:1,dd:7,rm:50},
    acts:{rv:(S,t)=>{ const d=+t; S.rv=S.rv.includes(d)?S.rv.filter(x=>x!==d):[...S.rv,d].sort((a,b)=>a-b); }},
    goals:[["복습할 날 직접 정하기",0],["외우는 방식의 차이",1],["알아보기와 떠올리기",2]],
    steps:[
      {n:"일정 짜기",k:"직접 해보기",h:"복습할 날을 직접 골라요",legend:MODEL+" 노란 기둥이 복습한 날이에요.",
       b:`<p>배운 날이 0일이에요. <b>복습한 날</b>에는 기억이 100%로 돌아가고, 더 천천히 흐려져요.</p>`,
       c:S=>{ const v=curve(S), n=S.rv.length; return ctl(numIn("처음 절반이 되는 날 (1~10)","h0",S.h0,"일")+tog("복습할 날(일)","rv",DAYS.map(d=>[d,S.rv.includes(d),d])))+`<p>복습 ${n}번, 14일째 기억은 <b>${pct(v[14])}</b>예요. ${n?"복습 사이가 길수록 오래 가요.":"복습이 없으면 거의 남지 않아요."}</p>`; },
       r:`알맞은 복습 날짜는 내용과 사람마다 달라요.`,
       hud:S=>[["복습",S.rv.length+"번",0],["14일째 남은 기억",pct(curve(S)[14]),1]],
       scene:S=>{ const v=curve(S), B=chart(v,{sp:24,w:18,d:56,unit:150,id:"rt",lag:12,tone:i=>S.rv.includes(i)?"sun":"acc"}); return {B,L:[above(B[14],`14일째 ${pct(v[14])}`,{tone:"sun"}),under(B[0],"배운 날"),under(B[14],"14일째")],V:[[0,0,170]]}; }},
      {n:"외우는 법",k:"직접 해보기",h:"어떻게 외웠느냐가 달라요",legend:MODEL,
       b:`<p>같은 내용도 겉으로 읽을 때와 <b>뜻을 붙여 생각할 때</b> 남는 정도가 달라요. 방식마다 기억이 절반이 되는 날이 달라지는 모형이에요.</p>`,
       c:S=>ctl(picks("외우는 방식","way",WAYS.map(w=>w[0]),S.way)+range("며칠 뒤","dd",S.dd,1,14,1,S.dd+"일","1일","14일"))+`<p>${S.dd}일 뒤 ‘${WAYS[S.way][0]}’로 외운 것은 <b>${pct(left(S.dd,S.way))}</b> 남아요. ${S.way>1?"깊이 생각하며 외울수록 오래 가요.":"겉으로만 읽으면 빨리 흐려져요."}</p>`,
       r:`뜻을 붙이고, 이미 아는 것과 잇고, 스스로 설명해 보는 방법이 오래 남는 경향이 있어요.`,
       hud:S=>[["방식",WAYS[S.way][0],0],[S.dd+"일 뒤",pct(left(S.dd,S.way)),1]],
       scene:S=>{ const B=chart(WAYS.map((_,i)=>left(S.dd,i)),{sp:130,w:80,d:80,unit:170,id:"wy",lag:50,tone:i=>i===S.way?"sun":"steel"}); return {B,L:B.map((b,i)=>above(b,pct(left(S.dd,i)),{tone:i===S.way?"sun":"mute"})).concat(B.map((b,i)=>under(b,WAYS[i][0],{tone:i===S.way?"":"mute"})))}; }},
      {n:"알아보기",k:"직접 해보기",h:"보기에서 고르기는 더 쉬워요",legend:SIM+" 단어 10개의 기억 세기를 모형으로 만들었어요.",
       b:`<p>기억을 시험하는 길이 둘이에요. 보기에서 고르는 <b>알아보기</b>와, 빈칸에 쓰는 <b>떠올리기</b>예요. 단서가 있는 알아보기는 기억이 약해도 통해요.</p>`,
       c:S=>{ const a=stren(S).filter(x=>x>=RECOG).length, c=stren(S).filter(x=>x>=RECALL).length; return ctl(range("기억의 세기","rm",S.rm,0,100,5,S.rm+"점","약해요","강해요"))+`<p>알아보기는 ${a}개, 떠올리기는 ${c}개 맞혔어요. ${a>c?"알아볼 수는 있지만 떠올리지는 못한 단어가 <b>"+(a-c)+"개</b>예요.":a===10?"모두 쉽게 맞혀요.":"기억이 너무 약해서 둘 다 어려워요."}</p>`; },
       r:`“어디서 본 것 같은데…” 하는 느낌이 바로 알아보기예요. 공부할 때는 떠올리기로 스스로 확인해요.`,
       hud:S=>[["알아보기",stren(S).filter(x=>x>=RECOG).length+" / 10",1],["떠올리기",stren(S).filter(x=>x>=RECALL).length+" / 10",1]],
       scene:S=>{ const v=stren(S), B=chart(v,{sp:42,w:30,d:56,unit:1.3,id:"wd",lag:20,tone:i=>v[i]>=RECALL?"green":v[i]>=RECOG?"sun":"steel"}); return {B:[...B,{id:"thA",x:-215,y:-45,z:RECALL*1.3,w:430,d:90,h:2,tone:"ghost"},{id:"thB",x:-215,y:-45,z:RECOG*1.3,w:430,d:90,h:2,tone:"ghost"}],L:[{id:"la",x:215,y:0,z:RECALL*1.3,dy:-16,text:"떠올리기 선",tone:"mute"},{id:"lb",x:215,y:0,z:RECOG*1.3,dy:16,text:"알아보기 선",tone:"mute"}],V:[[0,0,150]]}; }}
    ]});
}

/* ═════════ 같이 켜지면 이어져요 ═════════ */
const HEBB=(()=>{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const SIG=20, FIRE=15, LR=.2, TH=75;
  const iv=(v,lo,hi,d)=>{ const n=parseFloat(String(v).replace(/[^\d.\-]/g,"")); return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d; };
  const numIn=(label,key,v,unit)=>`<label for="r_${key}">${label} <output>${unit}</output></label><input id="r_${key}" data-key="${key}" type="text" inputmode="numeric" autocomplete="off" value="${esc(v)}" style="width:100%;box-sizing:border-box;font:inherit;padding:5px 9px;border:1.5px solid var(--line2);border-radius:8px;background:var(--panel);color:inherit">`;
  const mV=w=>(SIG*w/100).toFixed(1);
  const pair=(S,o={})=>({a:part("brain3Neuron","a",-200,0,{lit:S.fa,...o.a}),b:part("brain3Neuron","b",100,0,{lit:S.fb,...o.b})});
  const bridge=(a,b,t,o={})=>({id:"br",x:a.x+a.w,y:-t/2,z:2,w:b.x-a.x-a.w,d:t,h:Math.max(3,t*.8),tone:"acc",...o});
  // 2단계: 시간이 지나며 굵어지는 정도(%)
  const STAGES=[["처음",15],["곧바로",50],["몇 시간 뒤",80],["오래 이어지면",95]], STX=["이제 막 같이 켜졌어요. 받는 쪽 문이 몇 개뿐이에요.","있던 문이 더 열려서 신호가 커져요.","새 부품이 만들어져 문이 더 늘어요. 문턱을 넘어요.","접점의 모양이 커져서 오래 가요. 신호가 문턱을 훌쩍 넘어요."];
  // 3단계: 쓰지 않은 날의 굵기. 90%에서 시작해 하루마다 바닥(20%)으로 내려가고, 같이 켜면 LR만큼 올라요
  const fade=memo((off,mode)=>{ let w=90; for(let d=1;d<=off;d++){ w=20+(w-20)*Math.pow(.5,.1); if(mode&&d%5===0) w+=LR*(100-w); } return Math.round(w); });
  // 5단계: 기억 세 개를 세포 여섯 개에 나누어 담았어요
  const PAT=[[1,0,2],[3,2,4],[5,4,0]], MEM=["고양이","비 오는 날","할머니 댁"];
  const WT=(()=>{ const w=seq(6,()=>Array(6).fill(0)); PAT.forEach(p=>p.forEach(i=>p.forEach(j=>{ if(i!==j) w[i][j]++; }))); return w; })();
  const recall=(m,k)=>{ const cue=PAT[m].slice(0,k); return {cue,all:seq(6,i=>i).filter(i=>cue.includes(i)||cue.reduce((s,j)=>s+WT[i][j],0)>=2)}; };
  const pos=i=>[(i%3-1)*190,(Math.floor(i/3)-.5)*190];
  // 6단계: 반복할수록 굵기 = 1-(1-비율)^횟수
  const grow=(n,r)=>1-Math.pow(1-r/100,n), need=r=>Math.ceil(Math.log(1-TH/100)/Math.log(1-r/100));
  const steps=[
    {n:"짝꿍",k:"직접 해보기",h:"같이 켜면 굵어져요",
     b:`<p>같이 켜진 세포끼리는 연결이 굵어져요. 이를 <b>헵의 규칙</b>이라 해요.</p>`,
     c:S=>ctl(act("a","A만")+act("b","B만")+act("ab","둘 다")+range("연결 굵기","w",S.w,0,100,1,S.w+"%","없음","굵음"))+`<p>${({"":"둘을 켜 보세요. 75%를 넘으면 A만 켜도 B가 켜져요.",a:S.fb?"B도 켜졌어요.":"B는 가만히 있어요.",b:"연결은 그대로예요.",ab:"같이 켜져 굵어졌어요."})[S.last]}</p>`,
     r:`실제 시냅스는 더 복잡해요.`,
     hud:S=>[["연결 굵기",S.w+"%",1],["B가 받는 신호",mV(S.w)+" / "+FIRE+" mV",0]],
     scene:S=>{ const {a,b}=pair(S), t=3+S.w*.27; return {B:[a,b,bridge(a,b,t,{tone:S.w>=TH?"sun":"acc"})],L:[under(a,"세포 A"),under(b,"세포 B"),{id:"wl",x:(a.x+a.w+b.x)/2,y:0,z:t+30,dy:-6,text:`연결 ${S.w}%`,tone:"sun"}],W:S.fa?[{...link(a,b,{z:t+4}),over:1,flow:go2(1.1,"sun",Math.max(1,Math.round(S.w/25)))}]:[]}; }},
    {n:"세지는 법",k:"직접 해보기",h:"굵어지는 데도 순서가 있어요",
     b:`<p>연결은 한 번에 굵어지지 않아요. 먼저 있던 문이 더 열리고, 시간이 지나면 새 문과 가지가 늘어요.</p><p>시간을 골라 B가 받는 신호를 비교해요.</p>`,
     c:S=>{ const w=STAGES[S.ph][1], ok=w>=TH; return ctl(picks("얼마나 지났나요?","ph",STAGES.map(s=>s[0]),S.ph))+`<p>${STX[S.ph]} 받는 신호 <b>${mV(w)} mV</b>로 문턱 ${FIRE} mV를 ${ok?"넘어요":"못 넘어요"}.</p>`; },
     r:`이런 강화를 장기 강화(LTP)라고 해요. 새 단백질을 만들어야 오래 가요.`,
     hud:S=>[["굵기",STAGES[S.ph][1]+"%",1],["B가 받는 신호",mV(STAGES[S.ph][1])+" mV",1]],
     scene:S=>{ const v=STAGES.map(s=>s[1]), B=chart(v,{sp:120,w:76,d:76,unit:1.8,id:"st",lag:50,tone:i=>i===S.ph?(v[i]>=TH?"green":"acc"):"steel"}); return {B:[...B,{id:"thp",x:-245,y:-45,z:TH*1.8,w:490,d:90,h:2,tone:"ghost"}],L:[...B.map((b,i)=>above(b,String(+mV(v[i])),{tone:i===S.ph?"sun":"mute"})),...B.map((b,i)=>under(b,STAGES[i][0],{tone:i===S.ph?"":"mute"})),{id:"thl",x:245,y:0,z:TH*1.8,dy:-16,text:"문턱선(mV)",tone:"mute"}],V:[[0,0,190]]}; }},
    {n:"약해짐",k:"직접 해보기",h:"안 쓰면 약해져요",
     b:`<p>안 다니는 오솔길에는 풀이 자라요. 함께 켜지지 않으면 연결도 서서히 약해져요.</p><p>날짜를 늘려 보고, 가끔 같이 켜 주면 어떻게 되는지 비교해요.</p>`,
     c:S=>ctl(range("함께 켜지지 않은 날","off",S.off,0,30,1,S.off+"일","0일","30일")+picks("그동안","mode",["그냥 두기","5일마다 같이 켜기"],S.mode))+`<p>${S.off}일 뒤 굵기는 그냥 두면 <b>${fade(S.off,0)}%</b>, 5일마다 같이 켜면 <b>${fade(S.off,1)}%</b>예요.</p>`,
     r:`쓰지 않는 연결이 정리되는 일은 뇌가 자라는 동안 늘 있어요. 숫자는 모형일 뿐이에요.`,
     hud:S=>[["지금 굵기",fade(S.off,S.mode)+"%",1],["그냥 두면",fade(S.off,0)+"%",0]],
     scene:S=>{ const v=seq(16,i=>fade(i*2,S.mode)), sel=Math.min(15,Math.round(S.off/2)), B=chart(v,{sp:24,w:18,d:56,unit:1.6,id:"fd",lag:12,tone:i=>i===sel?"sun":"acc"}); return {B,L:[above(B[sel],fade(S.off,S.mode)+"%",{tone:"sun"}),under(B[0],"0일"),under(B[15],"30일")],V:[[0,0,170]]}; }},
    {n:"개와 종",k:"직접 해보기",h:"종소리만으로 침이 나와요",
     b:`<p>파블로프는 개가 종소리에 침을 흘리게 되는 걸 관찰했어요. 종소리와 먹이를 자꾸 짝지었기 때문이에요.</p>`,
     c:S=>ctl(act("pair","종+먹이")+act("bell","종소리만")+act("again","처음부터",1))+`<p>${({"":"짝지어 보세요.",p:"종 연결이 굵어졌어요.",b:S.dw>.05?"침이 나와요. 먹이가 없어 조금 약해졌어요.":"침이 나오지 않아요."})[S.last2]} 종소리만의 반응은 <b>${Math.round(S.dw*10)} / 10</b>이에요.</p>`,
     r:`종소리만 계속 들려주면 반응이 줄어요.`,
     hud:S=>[["짝지은 횟수",S.dn+"번",0],["종소리만의 반응",Math.round(S.dw*10)+" / 10",1]],
     scene:S=>{ const bell=part("chip","bell",-250,-70,{icon:"bell",m:"sun"}), food=part("pack","food",-250,100,{w:70,d:56,h:40,m:"card",text:"먹이",fs:18}), nr=part("brain3Neuron","sal",-20,15,{lit:S.last2==="p"||(S.last2==="b"&&S.dw>.3)}), bk=part("bucket","sal_b",240,15,{n:Math.round(S.dw*10),max:10}), on=S.last2==="p"; return {B:[bell,food,nr,bk],L:[above(bell,"종소리"),under(food,"먹이"),under(nr,"침 세포"),under(bk,"종소리만의 반응")],W:[{...link(bell,nr,{turn:"x"}),flow:S.last2?go2(1.2,"sun",1+Math.round(S.dw*3)):null},{...link(food,nr,{turn:"x"}),flow:on?go2(1.2,"green",3):null},{...link(nr,bk),flow:S.dw>.05&&S.last2?go2(1.4,"acc",Math.max(1,Math.round(S.dw*3))):null}]}; }},
    {n:"그물",k:"직접 해보기",h:"조각 하나로 전체가 떠올라요",legend:SIM+" 세포 6개의 작은 모형이에요.",
     b:`<p>기억은 한 칸에 담긴 물건이 아니라 <b>세포들의 연결 무늬</b>예요. 한 세포가 여러 기억에 끼어 있어요.</p><p>단서로 세포를 하나나 둘 켜 보세요.</p>`,
     c:S=>{ const r=recall(S.mem,S.cue+1), full=r.all.length===3&&PAT[S.mem].every(i=>r.all.includes(i)); return ctl(picks("떠올릴 기억","mem",MEM,S.mem)+picks("단서","cue",["세포 하나","세포 둘"],S.cue))+`<p>${full?`단서만 켰는데 ‘${MEM[S.mem]}’ 기억의 세포 3개가 모두 켜졌어요. 이웃이 보내는 신호가 둘이 모였기 때문이에요.`:"신호를 보내는 이웃이 하나뿐이라 문턱(둘)을 못 넘어요. 더 켜지는 세포가 없어요."}</p>`; },
     r:`연결 무늬 덕분에 일부만 보고도 전체를 떠올려요. 대신 비슷한 기억이 섞이기도 해요.`,
     hud:S=>[["켜진 세포",recall(S.mem,S.cue+1).all.length+" / 6",1],["이 기억의 세포","3개",0]],
     scene:S=>{ const r=recall(S.mem,S.cue+1), N=seq(6,i=>part("brain3Neuron","n"+i,...pos(i),{lit:r.all.includes(i)})), line1=PAT[S.mem].map(i=>[...pos(i),8]); return {B:N,L:r.all.map(i=>above(N[i],r.cue.includes(i)?"단서":"떠올랐어요",{tone:r.cue.includes(i)?"sun":"ok"})),W:[{p:line1,tone:"sun"}],V:[[-250,-150,0],[250,150,0]]}; }},
    {n:"반복",k:"직접 해보기",h:"몇 번이면 문턱을 넘을까요?",legend:SIM,
     b:`<p>한 번에 세지는 정도가 작아도 되풀이하면 쌓여요. 한 번마다 남은 몫의 일부가 더해져요.</p>`,
     c:S=>{ const n=Math.round(iv(S.n,0,99,3)), v=grow(n,S.rate); return ctl(numIn("되풀이한 횟수 (0~99)","n",S.n,"번")+range("한 번에 세지는 정도","rate",S.rate,5,40,5,S.rate+"%","조금","많이"))+`<p>${n}번 뒤 굵기는 <b>${pct(v)}</b>예요. 문턱 ${TH}%는 <b>${need(S.rate)}번</b> 뒤에 넘어요.</p>`; },
     r:`나누어 되풀이하면 오래 남는다는 이야기와 이어져요.`,
     hud:S=>[["되풀이",Math.round(iv(S.n,0,99,3))+"번",0],["굵기",pct(grow(Math.round(iv(S.n,0,99,3)),S.rate)),1]],
     scene:S=>{ const n=Math.round(iv(S.n,0,99,3)), sel=Math.min(15,n), v=seq(16,i=>grow(i,S.rate)), B=chart(v,{sp:24,w:18,d:56,unit:170,id:"gr",lag:12,tone:i=>i===sel?"sun":"acc"}); return {B:[...B,{id:"thr",x:-205,y:-45,z:TH/100*170,w:410,d:90,h:2,tone:"ghost"}],L:[above(B[sel],pct(grow(n,S.rate))+(n>15?" (그래프 끝)":""),{tone:"sun"}),{id:"thl",x:205,y:0,z:TH/100*170,dy:-16,text:"문턱 75%",tone:"mute"},under(B[0],"0번"),under(B[15],"15번")],V:[[0,0,190]]}; }},
    {n:"인공 신경망",k:"직접 해보기",h:"닮았지만 고치는 길이 달라요",legend:"입력 1, 켜진 출력 1, 정답 0인 한 가지 상황의 모형이에요.",
     b:`<p>인공 신경망도 연결의 세기(가중치)를 바꿔 배워요. 하지만 보통은 정답과의 <b>오차</b>를 보고 고쳐요.</p>`,
     c:S=>ctl(picks("고치는 규칙","rule",["헵의 규칙","오차로 고치기"],S.rule)+act("learn","한 번 배우기")+act("zero2","처음으로",1))+`<p>${S.rule?"출력(1)이 정답(0)보다 커서 연결을 <b>약하게</b> 해요.":"같이 켜졌으니 정답과 상관없이 <b>굵게</b> 해요."} 굵기는 ${S.w2}%예요.</p>`,
     r:`인공 신경망의 학습은 dl 앱에서 더 봐요.`,
     hud:S=>[["규칙",S.rule?"오차로 고치기":"헵의 규칙",0],["연결 굵기",S.w2+"%",1]],
     scene:S=>{ const x=part("chip","x",-200,0,{text:"입력 1",fs:22,m:"acc"}), y=part("chip","y",100,0,{text:"출력 1",fs:22,m:"bad"}), t=3+S.w2*.27; return {B:[x,y,bridge(x,y,t,{id:"br2",tone:S.rule?"bad":"acc"})],L:[under(x,"입력"),under(y,"정답은 0이에요",{tone:"bad"}),{id:"wl2",x:(x.x+x.w+y.x)/2,y:0,z:t+30,dy:-6,text:`굵기 ${S.w2}%`,tone:"sun"}]}; }}
  ];
  return {id:"hebb",title:"같이 켜지면 이어져요",sub:"함께 쓰는 신경세포끼리 연결이 굵어지는 모습을 따라가요.",legend:MODEL,key:"헵 규칙 시냅스 장기 강화 LTP 파블로프 연합 인공 신경망 가중치",
    init:()=>({step:0,w:15,fa:0,fb:0,last:"",ph:0,off:10,mode:0,dw:0,dn:0,last2:"",mem:0,cue:0,n:"3",rate:20,rule:0,w2:50}),
    enter:S=>{ S.fa=S.fb=0; S.last=S.last2=""; },
    changed:(S,k)=>{ if(k==="w"){ S.fa=S.fb=0; S.last=""; } },
    acts:{
      a:S=>{ S.fa=1; S.fb=SIG*S.w/100>=FIRE?1:0; S.last="a"; if(S.fb) S.w=Math.min(100,Math.round(S.w+LR*(100-S.w))); },
      b:S=>{ S.fa=0; S.fb=1; S.last="b"; },
      ab:S=>{ S.fa=S.fb=1; S.last="ab"; S.w=Math.min(100,Math.round(S.w+LR*(100-S.w))); },
      zero:S=>{ S.w=15; S.fa=S.fb=0; S.last=""; },
      pair:S=>{ S.dw+=.3*(1-S.dw); S.dn++; S.last2="p"; },
      bell:S=>{ S.dw*=.75; S.last2="b"; },
      again:S=>{ S.dw=0; S.dn=0; S.last2=""; },
      learn:S=>{ S.w2=S.rule?Math.max(0,S.w2-20):Math.min(100,S.w2+20); },
      zero2:S=>{ S.w2=50; }},
    goals:[["같이 켜면 굵어지는 규칙",0],["굵어지는 순서와 약해짐",2],["개 이야기와 연합",3],["연결 무늬로 된 기억",4],["횟수와 굵기 계산",5]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 머릿속 작업대 ═════════ */
const WORKING=(()=>{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const CAPS=[4,5,7], D="31415926535";
  const iv=(v,lo,hi,d)=>{ const n=parseFloat(String(v).replace(/[^\d.\-]/g,"")); return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d; };
  const numIn=(label,key,v,unit)=>`<label for="r_${key}">${label} <output>${unit}</output></label><input id="r_${key}" data-key="${key}" type="text" inputmode="numeric" autocomplete="off" value="${esc(v)}" style="width:100%;box-sizing:border-box;font:inherit;padding:5px 9px;border:1.5px solid var(--line2);border-radius:8px;background:var(--panel);color:inherit">`;
  const digs=S=>{ const r=rng(S.seed*131+7); return seq(S.len,()=>Math.floor(r()*10)); }, typed=S=>String(S.ans).replace(/\D/g,"");
  const hit=S=>digs(S).filter((x,i)=>typed(S)[i]===String(x)).length;
  const chunks=cs=>seq(Math.ceil(D.length/cs),i=>D.slice(i*cs,i*cs+cs));
  const ITEMS=["고양이","우산","시계"], left=sec=>Math.pow(.5,sec/10);
  const TASKS=[["8 + 5",["8","5"]],["47 + 38",["47","38","5","올림"]],["47 × 38",["47","38","376","1410","합"]]];
  const TASKX=["8과 5만 올려 두면 돼요.","두 수와, 일의 자리 5, 올림 1을 올려 둬요.","두 수와, 47×8=376, 47×30=1410, 더하는 중간값을 올려 둬요."];
  const WAYS=[["되풀이만",.08],["뜻을 붙여서",.2],["아는 것과 이어서",.35]], move=(n,k)=>1-Math.exp(-k*n);
  const JOBS=[["음악",1],["걷기",1],["대화",3],["독서",3],["암산",4]];
  const desk=(o={})=>part("pad","desk",0,40,{w:640,d:110,h:8,...o});
  const steps=[
    {n:"작업대",k:"개념",h:"지금 쓰는 기억이에요",legend:MODEL,
     b:`<p>머릿속에는 지금 쓰는 것을 잠깐 올려 두는 <b>작업대</b>가 있어요. 번호를 누르는 동안 기억해 두는 것이 이 덕분이에요.</p><p>작업대는 작아서 한꺼번에 많이 올리기 어려워요.</p>`,
     r:`이마 쪽 뇌(앞이마엽)가 작업 기억에 큰 몫을 해요. 머리 위와 옆쪽도 함께 일해요.`,
     hud:()=>[["하는 일","지금 쓰는 기억",1],["머무는 시간","잠깐",0]],
     scene:()=>{ const br=part("brain3Brain","br",-215,0,{lit:[0]}), pd=part("pad","bench",115,0,{w:250,d:140,h:10}), it=[["전화번호",70,-32],["할 일",160,-32],["길",70,34],["이름",160,34]].map(([t,x,y],i)=>part("pack","it"+i,x,y,{z:10,w:62,d:48,h:38,m:["sun","acc","green","violet"][i],text:t,fs:14,delay:i*60})); return {B:[br,pd,...it],L:[above(br,"이마 쪽이 큰 몫이에요",{tone:"sun"}),under(pd,"작업대"),under(br,"뇌")],V:[[115,0,70]]}; }},
    {n:"숫자 읽기",k:"직접 해보기",h:"몇 개까지 기억할까요?",legend:"숫자는 시드가 정해진 난수예요. 사람마다 달라요.",
     b:`<p>숫자를 보고 가린 뒤 기억나는 대로 써 보세요. 개수를 늘려 어디서 막히는지 봐요.</p>`,
     c:S=>{ const m=hit(S); return ctl(range("숫자 개수","len",S.len,3,10,1,S.len+"개","3개","10개")+(S.hid?numIn("기억나는 숫자","ans",S.ans,"")+act("check","확인")+act("next","새 숫자",1):act("hide","숫자 가리기")+act("next","새 숫자",1)))+`<p>${S.chk?(m===S.len?"모두 맞혔어요. 개수를 늘려 보세요.":`${m} / ${S.len}자리가 맞았어요.`):S.hid?"기억나는 숫자를 써 보세요.":"다 외웠으면 ‘숫자 가리기’를 눌러요."}</p>`; },
     r:`많은 사람이 일곱 개 안팎에서 힘들어해요.`,
     hud:S=>[["숫자 개수",S.len+"개",0],[S.chk?"맞힌 자리":"상태",S.chk?`${hit(S)} / ${S.len}`:S.hid?"가렸어요":"보는 중",1]],
     scene:S=>{ const d=digs(S), t=typed(S), br=part("brain3Brain","br",0,-135,{lit:[0]}), items=d.map((x,i)=>S.chk?{t:String(x),w:48,tone:t[i]===String(x)?"acc":"bad"}:S.hid?{t:"?",w:48,tone:"dark"}:{t:String(x),w:48,tone:"acc"}); return {B:[br,desk(),...row(items,{gap:12,y:13,z:8,id:"dg"})],L:[above(br,"작업 기억",{tone:"mute"})]}; }},
    {n:"덩어리",k:"직접 해보기",h:"묶으면 더 많이 담아요",
     b:`<p>숫자 11개를 하나씩 외우면 11개를 올려야 해요. 3자리씩 묶으면 4덩어리뿐이에요. 이걸 <b>덩어리 짓기</b>라고 해요.</p>`,
     c:S=>{ const ch=chunks(S.cs), cap=CAPS[S.cap]; return ctl(range("한 덩어리의 자릿수","cs",S.cs,1,6,1,S.cs+"자리","1자리","6자리")+picks("작업대 칸 수(어림)","cap",CAPS.map(c=>c+"칸"),S.cap))+`<p>${ch.length}덩어리를 올려야 해요. 작업대는 ${cap}칸이라 ${ch.length<=cap?"모두 올라가요.":`<b>${ch.length-cap}덩어리</b>가 넘쳐요.`}</p>`; },
     r:`덩어리는 이미 아는 묶음일 때 힘이 있어요. 칸 수는 사람과 연구마다 달라서 4~7칸쯤으로 어림해요.`,
     hud:S=>[["덩어리",chunks(S.cs).length+"개",1],["작업대",CAPS[S.cap]+"칸",0]],
     scene:S=>{ const ch=chunks(S.cs), cap=CAPS[S.cap]; return {B:[desk({w:700}),...row(ch.map((t,i)=>({t,w:S.cs===1?48:Math.max(60,S.cs*26+24),tone:i<cap?"acc":"bad"})),{gap:12,y:13,z:8,id:"ck"})],L:[{id:"cs",x:0,y:-60,z:0,dy:0,text:`${Math.min(cap,ch.length)} / ${cap}칸 사용`,tone:ch.length<=cap?"ok":"bad"}],V:[[0,-60,60]]}; }},
    {n:"방해",k:"직접 해보기",h:"딴 일을 하면 사라져요",legend:MODEL+" 10초마다 절반씩 사라져요.",
     b:`<p>세 가지를 외운 뒤 다른 일(거꾸로 세기)을 하면, 되풀이하지 못해 작업대에서 빨리 사라져요.</p><p>방해하는 시간을 늘려 보세요.</p>`,
     c:S=>{ const n=Math.round(3*(S.rh?1:left(S.sec))); return ctl(range("방해하는 시간","sec",S.sec,0,30,1,S.sec+"초","바로","30초")+picks("그동안","rh",["다른 일만 하기","속으로 되풀이"],S.rh))+`<p>${S.sec}초 뒤에는 3개 중 <b>${n}개</b>가 남아요. ${S.rh?"속으로 되풀이하면 작업대에 계속 올려 둘 수 있어요.":S.sec?"되풀이하지 못해서 흐려져요.":"바로 떠올리면 모두 있어요."}</p>`; },
     r:`말을 걸면 외우던 번호를 잊는 것과 같아요. 바로 메모해 두면 잃지 않아요.`,
     hud:S=>[["방해",S.sec+"초",0],["남은 기억",Math.round(3*(S.rh?1:left(S.sec)))+" / 3",1]],
     scene:S=>{ const n=Math.round(3*(S.rh?1:left(S.sec))), ck=part("clock","ck",-250,0,{t:Math.max(.02,S.sec/30)}), pd=part("pad","bench",70,0,{w:430,d:110,h:8}), it=ITEMS.map((t,i)=>part("pack","w"+i,-60+i*130,0,{z:8,w:84,d:56,h:46,m:i<n?"card":"off",text:t,fs:17})); return {B:[ck,pd,...it],L:[under(ck,"딴 일 "+S.sec+"초"),under(pd,"작업대")],V:[[70,0,70]]}; }},
    {n:"암산",k:"직접 해보기",h:"계산하면 작업대가 차요",
     b:`<p>암산은 숫자를 <b>올려 두고 굴리는</b> 일이에요. 계산이 어려울수록 중간 결과가 늘어서 작업대가 금방 차요.</p>`,
     c:S=>{ const it=TASKS[S.task][1], cap=CAPS[S.cap], held=S.paper?Math.min(it.length,2):it.length; return ctl(picks("계산","task",TASKS.map(t=>t[0]),S.task)+picks("어디에 둘까요?","paper",["머리로만","종이에 적기"],S.paper))+`<p>${TASKX[S.task]} 머릿속에는 <b>${held}개</b>예요. 작업대는 ${cap}칸이라 ${held<=cap?"충분해요.":`${held-cap}개를 놓쳐요.`}${S.paper&&it.length>2?" 종이가 대신 들어 줘요.":""}</p>`; },
     r:`종이에 쓰는 건 작업대를 넓히는 좋은 방법이에요. 적어 두면 머리는 다음 단계에 써요.`,
     hud:S=>{ const it=TASKS[S.task][1]; return [["머릿속에 올릴 것",(S.paper?Math.min(it.length,2):it.length)+"개",1],["작업대",CAPS[S.cap]+"칸",0]]; },
     scene:S=>{ const it=TASKS[S.task][1], cap=CAPS[S.cap], off=S.paper?Math.max(0,it.length-2):0, items=it.map((t,i)=>({t,w:t.length>3?76:56,tone:S.paper&&i<off?"ghost":(i-off)<cap?"acc":"bad"})); return {B:[desk({w:600}),...row(items,{gap:12,x:S.paper?-40:0,y:13,z:8,id:"tk"}),...(S.paper?[part("doc","pp",260,40,{z:0,w:60,d:22,h:78})]:[])],L:[{id:"tl",x:0,y:-60,z:0,dy:0,text:TASKS[S.task][0],tone:"sun"},...(S.paper?[under(part("doc","pp",260,40,{z:0,w:60,d:22,h:78}),"종이",{tone:"sun"})]:[])],V:[[0,-60,60]]}; }},
    {n:"긴 기억으로",k:"직접 해보기",h:"옮겨 담는 방법이 있어요",legend:MODEL,
     b:`<p>작업대에 올린 것 중 일부만 <b>긴 기억</b>으로 옮겨져요. 이때 해마가 크게 도와요.</p><p>되풀이한 횟수를 바꿔 방법마다 비교해요.</p>`,
     c:S=>{ const p=WAYS.map(w=>move(S.rep,w[1])); return ctl(range("되풀이한 횟수","rep",S.rep,0,10,1,S.rep+"번","0번","10번"))+`<p>${S.rep}번 뒤에 긴 기억으로 남을 가능성은 되풀이만 <b>${pct(p[0])}</b>, 뜻을 붙이면 <b>${pct(p[1])}</b>, 아는 것과 이으면 <b>${pct(p[2])}</b>이에요.</p>`; },
     r:`자는 동안에도 기억이 굳어져요. 이 장 끝의 ‘뇌는 바뀌어요’에서 이어 봐요.`,
     hud:S=>[["되풀이",S.rep+"번",0],["이었을 때",pct(move(S.rep,WAYS[2][1])),1]],
     scene:S=>{ const p=WAYS.map(w=>move(S.rep,w[1])), br=part("brain3Brain","br",-250,0,{lit:[3]}), B=chart(p,{x:-40,sp:130,w:80,d:80,unit:170,id:"mv",lag:50,tone:i=>["steel","acc","sun"][i]}); return {B:[br,...B],L:[under(br,"해마가 도와요",{tone:"sun"}),...B.map((b,i)=>above(b,pct(p[i]),{tone:i===2?"sun":"mute"})),...B.map((b,i)=>under(b,WAYS[i][0],{tone:"mute"}))],V:[[0,0,190]]}; }},
    {n:"동시에",k:"직접 해보기",h:"한꺼번에 하면 느려져요",legend:EX,
     b:`<p>두 가지 일을 함께 하면 작업대 칸을 나눠 써요. 칸이 모자라면 느려지거나 실수가 늘어요.</p>`,
     c:S=>{ const [A,la]=JOBS[S.ta], [B2,lb]=JOBS[S.tb], sum=la+lb, cap=CAPS[S.cap]; return ctl(picks("첫째","ta",JOBS.map(j=>j[0]),S.ta)+picks("둘째","tb",JOBS.map(j=>j[0]),S.tb))+`<p>${la}칸 + ${lb}칸 = <b>${sum}칸</b>. 작업대는 ${cap}칸이라 ${sum<=cap?"둘 다 돼요.":"넘쳐요."}</p>`; },
     r:`익숙한 일은 칸을 거의 안 써요. 운전하며 다른 일은 하지 않아요.`,
     hud:S=>[["필요한 칸",JOBS[S.ta][1]+JOBS[S.tb][1]+"칸",1],["작업대",CAPS[S.cap]+"칸",0]],
     scene:S=>{ const la=JOBS[S.ta][1], lb=JOBS[S.tb][1], cap=CAPS[S.cap], tok=[...seq(la,()=>"A"),...seq(lb,()=>"B")], items=tok.map((t,i)=>({t:"",w:48,tone:i>=cap?"bad":t==="A"?"acc":"sun"})), slots=seq(cap,()=>({t:"",w:48,tone:"ghost"})); return {B:[desk({w:600}),...row(slots,{gap:12,y:-60,z:0,id:"sl"}),...row(items,{gap:12,y:13,z:8,id:"tn"})],L:[{id:"jl",x:0,y:-95,z:0,dy:-18,text:`작업대 ${cap}칸`,tone:"mute"},{id:"jn",x:0,y:90,z:8,dy:34,text:`${JOBS[S.ta][0]} + ${JOBS[S.tb][0]}`,tone:la+lb<=cap?"ok":"bad"}]}; }}
  ];
  return {id:"working",title:"머릿속 작업대",sub:"지금 쓰는 기억에는 몇 개나 올라가고, 어떻게 오래 남길 수 있을까요?",legend:MODEL,key:"작업 기억 덩어리 짓기 방해 암산 긴 기억 해마 동시에",
    init:()=>({step:0,len:5,seed:0,hid:0,ans:"",chk:0,cap:0,cs:3,sec:0,rh:0,task:1,paper:0,rep:3,ta:0,tb:3}),
    enter:S=>{ S.hid=0; S.chk=0; S.ans=""; },
    changed:(S,k)=>{ if(k==="len"){ S.hid=0; S.chk=0; S.ans=""; } },
    acts:{hide:S=>{ S.hid=1; S.chk=0; S.ans=""; }, check:S=>{ S.chk=1; }, next:S=>{ S.seed++; S.hid=0; S.chk=0; S.ans=""; }},
    goals:[["지금 쓰는 기억",0],["숫자를 따라 읽기",1],["덩어리로 묶기",2],["방해와 암산",4],["긴 기억으로 옮기기",5],["동시에 하기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 감정과 기억 ═════════ */
const EMOTION=(()=>{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const tog=(label,name,items)=>`<div class="lb">${label}</div><div class="picks">${items.map(([t,on,v])=>`<button type="button" data-run="${name}" data-text="${v}" aria-pressed="${!!on}">${t}</button>`).join("")}</div>`;
  // 1단계: 감정이 클수록 또렷해지다가, 너무 크면 다시 흐려지는 모양으로 만든 모형
  const str=e=>Math.round(100-70*Math.pow((e-65)/65,2));
  // 2단계: 떠올릴 때마다 한 칸이 바뀔 몫이 10%
  const DET=[["빨간 자전거","초록 자전거"],["파란 모자","검은 모자"],["강아지","고양이"],["비","눈"],["노란 우산","보라 우산"],["3시","4시"]];
  const DRIFT=(()=>{ const r=rng(21), out=[]; let cur=Array(6).fill(0); for(let k=0;k<=12;k++){ if(k) cur=cur.map(x=>(x||r()<.1)?1:0); out.push(cur); } return out; })();
  // 3단계
  const PIECES=["평상","수박","모기향","라디오","강아지","매미"], CUES=[["단서 없음",[],"단서가 없으면 어느 조각도 선뜻 떠오르지 않아요."],["그때 맡은 냄새",[1,2],"그때 맡은 냄새가 모기향과 수박 조각을 한꺼번에 깨워요."],["그때 있던 장소",[0,4,5],"그곳을 떠올리면 평상, 강아지, 매미 조각이 따라와요."],["그때 들은 노래",[3,0],"그때 들은 노래가 라디오와 평상 조각을 깨워요."],["처음 듣는 노래",[],"그때 없던 단서라서 열쇠가 맞지 않아요."]];
  // 4단계
  const resp=S=>Math.max(0,S.f-S.s);
  // 5단계
  const cyc=S=>4+S.ex, lvl=S=>{ const p=S.t%cyc(S); return p<4?p/4:1-(p-4)/S.ex; };
  // 6단계
  const WORDS=["살짝 닿았을 때","부딪혔을 때","세게 박았을 때"];
  // 7단계
  const STUDY=["침대","베개","꿈","밤","이불","졸음"], CAND=[["꿈",1],["잠",0],["자동차",0]];
  const steps=[
    {n:"또렷함",k:"직접 해보기",h:"놀란 일은 또렷해요",legend:MODEL,
     b:`<p>놀라거나 크게 기뻤던 일은 오래 또렷해요. 뇌 깊은 곳의 <b>편도체</b>가 해마를 거들어 기억을 단단하게 해요.</p><p>감정의 세기를 바꿔 기억이 얼마나 남는지 봐요.</p>`,
     c:S=>ctl(range("그날의 감정 세기","em",S.em,0,100,5,S.em+"점","잔잔함","아주 큼"))+`<p>기억 세기는 <b>${str(S.em)}점</b>이에요(평범한 일은 30점). ${S.em<25?"감정이 잔잔하면 평범한 일처럼 흐릿해요.":S.em<=85?"편도체가 해마를 거들어 또렷해요.":"너무 큰 감정은 오히려 기억을 흐리게 할 수 있어요."}</p>`,
     r:`큰 스트레스 속에서는 기억이 오히려 흐려지기도 해요. 이 모형도 일부러 그렇게 만들었어요.`,
     hud:S=>[["감정 세기",S.em+"점",0],["기억 세기",str(S.em)+"점",1]],
     scene:S=>{ const br=part("brain3Brain","br",-215,0,{lit:S.em>=50?[3]:[]}), B=chart([30,str(S.em)],{x:60,sp:130,w:80,d:80,unit:1.7,id:"em",lag:60,tone:i=>i?"sun":"steel"}); return {B:[br,...B],L:[under(br,"편도체가 해마를 거들어요",{tone:S.em>=50?"sun":"mute"}),above(B[0],"30점",{tone:"mute"}),above(B[1],str(S.em)+"점",{tone:"sun"}),under(B[0],"평범한 일",{tone:"mute"}),under(B[1],"이날의 일")],V:[[60,0,190]]}; }},
    {n:"다시 쓰기",k:"직접 해보기",h:"떠올릴 때마다 조금씩 바뀌어요",legend:SIM+" 강조색 칸은 처음 그대로, 노란 칸은 바뀐 기억이에요.",
     b:`<p>기억은 사진첩이 아니라 <b>떠올릴 때마다 다시 짜 맞추는 이야기</b>에 가까워요. 그래서 조금씩 바뀔 수 있어요.</p><p>한 장면을 여러 번 떠올려 봐요.</p>`,
     c:S=>{ const k=DRIFT[S.n].filter(Boolean).length; return ctl(range("떠올린 횟수","n",S.n,0,12,1,S.n+"번","처음","12번"))+`<p>${S.n?`${S.n}번 떠올린 뒤 6곳 중 <b>${k}곳</b>이 바뀌었어요. 바뀐 줄 모르고 또렷하게 믿을 수 있어요.`:"아직은 처음 그대로예요. 횟수를 늘려 보세요."}</p>`; },
     r:`떠올릴 때 기억이 잠깐 말랑해져서 새 정보가 섞일 수 있다고 봐요. 그래서 사진 같은 기록이 도움이 돼요.`,
     hud:S=>[["떠올린 횟수",S.n+"번",0],["바뀐 곳",DRIFT[S.n].filter(Boolean).length+" / 6",1]],
     scene:S=>({B:DET.map(([a,b2],i)=>({id:"dt"+i,x:(i%3-1)*165-70,y:(Math.floor(i/3)-.5)*100-27,z:0,w:140,d:54,h:40,face:DRIFT[S.n][i]?b2:a,fs:19,tone:DRIFT[S.n][i]?"sun":"acc"})),L:[{id:"dtl",x:0,y:-110,z:0,dy:-20,text:"작년 비 오는 날의 기억",tone:"mute"}]})},
    {n:"단서",k:"직접 해보기",h:"그때의 단서가 열쇠예요",legend:EX,
     b:`<p>할머니 댁의 여름 기억은 조각들로 흩어져 있어요. 그때 함께 있던 <b>단서</b>가 열쇠처럼 조각을 깨워요.</p><p>단서를 바꿔 어떤 조각이 켜지는지 봐요.</p>`,
     c:S=>ctl(picks("단서","cue",CUES.map(c=>c[0]),S.cue))+`<p>${CUES[S.cue][2]} 켜진 조각은 <b>${CUES[S.cue][1].length}개</b>예요.</p>`,
     r:`그때 함께 있던 단서일수록 기억을 잘 불러내요. 냄새는 감정과 가깝게 이어져 있어요.`,
     hud:S=>[["단서",CUES[S.cue][0],0],["켜진 조각",CUES[S.cue][1].length+" / 6",1]],
     scene:S=>{ const lit=CUES[S.cue][1], ck=part("chip","key",0,-130,{icon:"key",m:S.cue&&!lit.length?"off":"sun"}), pk=PIECES.map((t,i)=>part("pack","pc"+i,-262+i*105,40,{w:70,d:56,h:44,m:lit.includes(i)?"sun":"off",text:t,fs:14})); return {B:[ck,...pk],L:[above(ck,CUES[S.cue][0],{tone:"sun"})],W:lit.map(i=>({p:[[0,-130,18],[-262+i*105,40,44]],tone:"sun"})),V:[[0,60,60]]}; }},
    {n:"무서움",k:"직접 해보기",h:"무서움도 배워요",legend:MODEL,
     b:`<p>작은 소리 뒤에 큰 소리가 따라오면 작은 소리에도 놀라요. 소리만 들으면 ‘괜찮아요’가 쌓여요.</p>`,
     c:S=>ctl(act("pair","소리+큰 소리")+act("quiet","소리만")+act("wait","시간 흐름",1)+act("reset","처음으로",1))+`<p>${({"":"짝지어 보세요.",p:"소리만 들어도 놀라요.",q:"‘괜찮아요’가 쌓여 줄었어요.",w:"‘괜찮아요’가 흐려져 되돌아와요."})[S.fl]} 놀람 반응은 <b>${Math.round(resp(S)*100)}%</b>예요.</p>`,
     r:`기억이 지워지지 않고 ‘괜찮아요’가 덧붙는 모형이에요.`,
     hud:S=>[["놀람 반응",Math.round(resp(S)*100)+"%",1],["무서움 기억",Math.round(S.f*100)+"%",0]],
     scene:S=>{ const ch=part("chip","snd",-270,0,{icon:"bell",m:"sun"}), br=part("brain3Brain","br",-40,0,{lit:resp(S)>.4?[3]:[]}), B=chart([S.f,S.s],{x:170,sp:90,w:60,d:60,unit:150,id:"fr",lag:40,tone:i=>i?"green":"bad"}); return {B:[ch,br,...B],L:[under(ch,"작은 소리"),under(br,"놀람 반응 "+Math.round(resp(S)*100)+"%",{tone:resp(S)>.4?"bad":"mute"}),above(B[0],"무서움 "+Math.round(S.f*100)+"%",{tone:"bad"}),above(B[1],"괜찮아요 "+Math.round(S.s*100)+"%",{tone:"ok"})],W:[{...link(ch,br),flow:S.fl?go2(1.3,"sun",2):null}],V:[[170,0,170]]}; }},
    {n:"숨 쉬기",k:"직접 해보기",h:"숨으로 몸을 가라앉혀요",legend:EX+" 4초와 6초는 예시예요.",
     b:`<p>마음이 쿵쾅거릴 때는 숨을 천천히 쉬어 몸부터 가라앉힐 수 있어요. 내쉬는 숨을 길게 해 보세요.</p>`,
     c:S=>ctl(playBtn("breath","숨 쉬기 따라하기",16)+range("내쉬는 시간","ex",S.ex,2,8,1,S.ex+"초","짧게","길게"))+`<p>들이쉬는 4초, 내쉬는 ${S.ex}초라서 1분에 약 <b>${(60/cyc(S)).toFixed(1)}번</b> 쉬어요. ${S.ex>4?"길게 내쉬면 편안해지기 쉬워요.":"더 길게 내쉬어 보세요."}</p>`,
     r:`어지러우면 멈추고 평소처럼 쉬어요. 힘든 마음이 계속되면 믿는 어른과 이야기해요.`,
     hud:S=>[["1분에 숨",(60/cyc(S)).toFixed(1)+"번",1],["지금",S.t%cyc(S)<4?"들이쉬어요":"내쉬어요",0]],
     scene:S=>{ const p=S.t%cyc(S), me=part("person","me",-210,0,{m:"sun",h:70}), lg=part("bar","lung",20,0,{w:110,d:110,h:24+lvl(S)*120,m:p<4?"acc":"sun"}), ck=part("clock","ck",240,0,{t:Math.max(.02,p/cyc(S))}); return {B:[me,lg,ck],L:[under(me,"나"),above(lg,p<4?"들이쉬어요":"내쉬어요",{tone:p<4?"":"sun"}),under(ck,"한 번 쉬는 데 "+cyc(S)+"초")],V:[[20,0,190]]}; }},
    {n:"거짓 기억",k:"직접 해보기",h:"말 한 마디가 기억을 바꿔요",legend:EX+" 장면은 단순하게 만든 그림이에요.",
     b:`<p>질문하는 말이 기억에 끼어들기도 해요. 사고 장면을 본 뒤 어떤 말로 묻느냐에 따라 없던 조각이 생길 수 있어요.</p><p>말을 바꿔 보세요.</p>`,
     c:S=>ctl(picks("자동차와 자전거가 ___ 속도는?","wd",WORDS,S.wd))+`<p>${["‘닿았을 때’라고 물으면 장면이 거의 그대로 기억나요.","‘부딪혔을 때’는 더 큰 사고처럼 느껴져서 없던 조각이 희미하게 생길 수 있어요.","‘세게 박았을 때’는 깨진 유리처럼 없던 조각을 있었다고 떠올릴 수 있어요."][S.wd]}</p>`,
     r:`이런 현상을 오정보 효과라고 해요. 실제 연구에서 질문의 말이 기억을 바꾼다고 보고됐어요.`,
     hud:S=>[["질문의 말",WORDS[S.wd],0],["없던 조각",["없어요","희미해요","또렷해요"][S.wd],1]],
     scene:S=>{ const pa=part("pad","pa",-205,-40,{w:220,d:100,h:8}), pb=part("pad","pb",150,0,{w:250,d:160,h:8}), it=[["bk",-255,-40,"자전거"],["cr",-155,-40,"자동차"],["bk2",100,-40,"자전거"],["cr2",200,-40,"자동차"]].map(([id,x,y,t],i)=>part("pack",id,x,y,{z:8,w:76,d:56,h:44,m:i%2?"acc":"sun",text:t,fs:14})); return {B:[pa,pb,...it,...(S.wd?[part("pack","gl",150,40,{z:8,w:44,d:36,h:S.wd===2?30:14,m:S.wd===2?"bad":"off"})]:[])],L:[under(pa,"실제로 본 장면"),under(pb,"나중에 떠올린 장면"),...(S.wd?[above(part("pack","gl",150,40,{z:8,w:44,d:36,h:S.wd===2?30:14}),"깨진 유리?",{tone:"bad"})]:[])],V:[[0,100,0]]}; }},
    {n:"진짜일까",k:"직접 해보기",h:"없던 말도 있었던 것 같아요",legend:EX,
     b:`<p>비슷한 말이 모이면 없던 말도 있었던 것처럼 느껴져요. 여섯 낱말을 잘 본 뒤, 목록에 있던 말을 골라 봐요.</p>`,
     c:S=>ctl(!S.hid?act("hide","목록 가리기"):S.rev?act("again","다시 해 보기"):tog("목록에 있었다고 기억하는 말","tg",CAND.map(([t],i)=>[t,S.sel[i],i]))+act("rev","정답 보기"))+`<p>${!S.hid?"낱말 여섯 개를 잘 보고 ‘목록 가리기’를 눌러요.":!S.rev?"목록에 있었다고 기억하는 말을 눌러 켜 보세요.":S.sel[1]?"‘잠’은 목록에 없었어요. 비슷한 말이 많으면 이렇게 느끼는 일이 흔해요.":"‘잠’은 목록에 없었어요. 안 고르셨군요! 비슷한 말이 많으면 있었다고 느끼는 사람이 많아요."}</p>`,
     r:`지금 이 단계는 많은 기억 연구에서 쓰는 방법을 단순하게 옮긴 거예요. 속았다고 해서 기억이 나쁜 게 아니에요.`,
     hud:S=>[["목록",S.hid?"가렸어요":"보는 중",0],["고른 말",S.sel.filter(Boolean).length+"개",1]],
     scene:S=>{ const st=row(STUDY.map(t=>({t:S.hid?"?":t,w:76,tone:S.hid?"ghost":"acc"})),{gap:12,y:-70,id:"sd"}), cd=row(CAND.map(([t,real],i)=>({t,w:92,tone:S.rev?(real?"acc":S.sel[i]?"bad":"dark"):S.sel[i]?"sun":""})),{gap:30,y:40,id:"cd"}); return {B:[...st,...(S.hid?cd:[])],L:[...(S.hid&&S.rev?cd.map((b,i)=>above(b,CAND[i][1]?"있었어요":"없었어요",{tone:CAND[i][1]?"ok":"bad"})):[]),{id:"sdl",x:0,y:-70,z:0,dy:-42,text:S.hid?"가린 목록":"목록",tone:"mute"}]}; }}
  ];
  return {id:"emotion",title:"감정과 기억",sub:"감정이 기억을 더 또렷하게도, 다르게도 만드는 까닭을 살펴봐요.",legend:MODEL,key:"편도체 해마 재구성 단서 무서움 소거 숨 쉬기 거짓 기억 오정보",
    init:()=>({step:0,em:30,n:4,cue:1,f:0,s:0,fl:"",ex:6,t:0,wd:1,hid:0,sel:[0,0,0],rev:0}),
    enter:S=>{ S.fl=""; S.t=0; S.hid=0; S.rev=0; S.sel=[0,0,0]; },
    acts:{
      pair:S=>{ S.f+=.3*(1-S.f); S.fl="p"; }, quiet:S=>{ S.s+=.3*(1-S.s); S.fl="q"; }, wait:S=>{ S.s*=.5; S.fl="w"; }, reset:S=>{ S.f=S.s=0; S.fl=""; },
      breath:(S,dt)=>{ S.t=(S.t+dt)%1000; },
      hide:S=>{ S.hid=1; }, tg:(S,i)=>{ S.sel=S.sel.map((v,j)=>j===+i?1-v:v); }, rev:S=>{ S.rev=1; }, again:S=>{ S.hid=0; S.rev=0; S.sel=[0,0,0]; }},
    goals:[["편도체와 또렷한 기억",0],["떠올릴 때 바뀌는 기억",1],["단서가 불러내는 기억",2],["무서움 배우기",3],["숨으로 가라앉히기",4],["거짓 기억",5]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 냄새와 맛 ═════════ */
const SMELL=(()=>{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const NAMES="ABCD";
  // 2단계: 냄새마다 수용체 네 개가 켜지는 세기(0~3). 예시예요.
  const ODORS=[["귤",[3,1,0,0]],["커피",[0,2,3,1]],["장미",[1,0,2,3]],["박하",[0,3,0,2]]];
  const mix=S=>[0,1,2,3].map(r=>Math.min(3,(S.o1<4?ODORS[S.o1][1][r]:0)+(S.o2<4?ODORS[S.o2][1][r]:0)));
  // 3단계
  const TASTES=["단맛","짠맛","신맛","쓴맛","감칠맛"], REG=["혀끝","혀 가운데","혀 뒤쪽"], OLD=[0,0,1,2,-1], TMAT=["sun","white","green","violet","card"];
  // 4단계: [이름, 혀가 느끼는 맛, 코가 더하는 향] 예시 점수
  const FOODS=[["사과",35,65],["커피",25,75],["소금 과자",70,30]], nose=S=>Math.round(FOODS[S.food][2]*(1-S.bl/100));
  // 5단계
  const SENSES=[["소리",["귀","시상","소리 겉질","해마·편도체"]],["모양",["눈","시상","시각 겉질","해마·편도체"]],["냄새",["코","후각망울","해마·편도체"]]];
  // 6단계: 같은 냄새는 30초마다 반응이 줄어 바닥(15%)에 가까워지는 모형
  const ad=t=>.15+.85*Math.exp(-t/30), resp=(t,m)=>m&&t>=60?ad(t-60):ad(t);
  // 7단계
  const HAZ=[["상한 우유","우유","냄새와 신맛",1,"냄새나 맛이 이상하면 먹지 않고 버려요."],["타는 냄새","연기","코",1,"연기 냄새가 나면 어른에게 알리고 안전하게 밖으로 나가요."],["새는 가스","가스","코(일부러 더한 냄새)",1,"불꽃과 스위치를 건드리지 않고 창문을 열고 나가 어른에게 알려요."],["쓴 야생 열매","열매","혀(쓴맛)",1,"모르는 열매는 맛보지 않아요. 쓴맛은 위험 신호일 때가 많지만 늘 그렇지는 않아요."],["일산화탄소","공기","없어요(냄새도 맛도 없음)",0,"냄새가 없어서 경보기가 필요해요. 몸이 이상하면 바람 통하는 곳에서 도움을 청해요."]];
  const steps=[
    {n:"수용체",k:"개념",h:"냄새 분자가 홈에 앉아요",legend:EX,
     b:`<p>코 안쪽에는 냄새 분자를 붙잡는 <b>수용체</b>가 있어요. 사람에게는 수백 종(약 400가지쯤)이 있어요.</p><p>수용체마다 홈 모양이 달라서, 맞는 분자가 앉으면 켜져요.</p>`,
     r:`한 분자가 여러 수용체에 걸치고, 한 수용체도 여러 분자를 받아요. 그래서 조합이 중요해요.`,
     hud:()=>[["사람의 수용체","수백 종",1],["한 번에 켜지는","여러 개",0]],
     scene:()=>{ const X=[-210,-70,70,210], R=[{mol:"sun",lv:3},{mol:"sun",lv:1},{mol:"violet",lv:2},{}].map((o,i)=>part("brain3Rec","r"+i,X[i],30,{k:i,...o,delay:i*60})); return {B:R,L:[above(R[0],"귤 분자가 꼭 맞아요",{tone:"ok"}),above(R[1],"조금만 맞아요",{tone:"sun"}),above(R[2],"장미 분자가 앉았어요",{tone:"mute"}),above(R[3],"아무도 없어요",{tone:"mute"}),...R.map((b,i)=>under(b,"수용체 "+NAMES[i]))],V:[[0,30,100]]}; }},
    {n:"조합",k:"직접 해보기",h:"켜진 모양이 냄새가 돼요",legend:EX,
     b:`<p>냄새 하나는 수용체 하나가 아니라 <b>여러 수용체가 켜진 모양</b>이에요. 두 냄새를 섞으면 겹치는 수용체가 더 세게 켜져요.</p>`,
     c:S=>{ const m=mix(S); return ctl(picks("첫째 냄새","o1",[...ODORS.map(o=>o[0]),"없음"],S.o1)+picks("둘째 냄새","o2",[...ODORS.map(o=>o[0]),"없음"],S.o2))+`<p>${S.o1===4&&S.o2===4?"냄새를 골라 보세요.":`켜진 모양은 <b>${m.join(" · ")}</b>이에요. 수용체 4개에 세기 0~3이면 모양이 4×4×4×4=${4**4}가지예요. 사람은 수백 종이라 헤아릴 수 없이 많아요.`}</p>`; },
     r:`실제 세기는 연속으로 달라지고, 뇌는 켜진 모양을 보고 냄새를 알아내요.`,
     hud:S=>[["켜진 수용체",mix(S).filter(Boolean).length+" / 4",1],["모양",mix(S).join("-"),0]],
     scene:S=>{ const m=mix(S), R=m.map((v,i)=>part("brain3Rec","m"+i,[-210,-70,70,210][i],20,{k:i,lv:v})); return {B:R,L:[...R.map((b,i)=>under(b,"수용체 "+NAMES[i])),...R.map((b,i)=>above(b,m[i]?"세기 "+m[i]:"꺼짐",{tone:m[i]?"sun":"mute"}))],V:[[0,20,100]]}; }},
    {n:"맛 지도",k:"직접 해보기",h:"혀 지도는 틀렸어요",legend:"옛 지도는 지금은 틀렸다고 보는 그림이에요.",
     b:`<p>혀는 <b>단맛, 짠맛, 신맛, 쓴맛, 감칠맛</b> 다섯 가지를 느껴요. 예전 책에는 맛마다 정해진 자리가 있다고 그렸어요.</p>`,
     c:S=>{ const t=TASTES[S.tp], o=OLD[S.tp]; return ctl(picks("맛","tp",TASTES,S.tp)+picks("보는 그림","tm",["진짜 혀","옛 지도"],S.tm))+`<p>${S.tm?(o<0?`옛 지도에는 ‘${t}’이 아예 없었어요.`:`옛 지도는 ‘${t}’을 <b>${REG[o]}</b>에서만 느낀다고 그렸어요. 지금은 틀렸다고 봐요.`):`‘${t}’은 혀 어디에서나 느껴요.`}</p>`; },
     r:`잘못된 해석이 퍼진 거예요. 요즘은 혀 어디서나 다섯 맛을 느낀다고 봐요.`,
     hud:S=>[["느끼는 곳",(S.tm?(OLD[S.tp]<0?0:1):3)+" / 3",1],["맛",TASTES[S.tp],0]],
     scene:S=>{ const o=OLD[S.tp], P=REG.map((t,i)=>{ const on=!S.tm||o===i; return part("pad","tg"+i,-170+i*170,0,{w:130,d:110,h:14,m:on?"sun":"off",text:t,fs:16}); }), pk=part("pack","tp",0,-120,{w:70,d:50,h:40,m:TMAT[S.tp],text:TASTES[S.tp],fs:15}); return {B:[...P,pk],L:[...P.map((b,i)=>under(b,!S.tm||o===i?"느껴요":"안 느껴요",{tone:!S.tm||o===i?"ok":"mute"})),above(pk,S.tm?"옛 지도":"진짜 혀",{tone:S.tm?"bad":"ok"})],V:[[0,-120,60]]}; }},
    {n:"코 막힘",k:"직접 해보기",h:"코가 막히면 밍밍해요",legend:EX+" 점수는 음식마다 달라요.",
     b:`<p>‘맛’이라고 느끼는 것은 혀가 느끼는 맛에 <b>코가 맡는 향</b>이 더해진 거예요. 입안의 향은 목 뒤로 코에 닿아요.</p>`,
     c:S=>{ const [nm,t]=FOODS[S.food], v=nose(S); return ctl(picks("음식","food",FOODS.map(f=>f[0]),S.food)+range("코 막힘","bl",S.bl,0,100,10,S.bl+"%","뚫림","꽉 막힘"))+`<p>${nm}: 혀 ${t}점 + 향 ${v}점 = <b>${t+v}점</b>이에요. ${S.bl>=70?"향이 거의 사라져서 밍밍하게 느껴져요.":S.bl>=30?"향이 줄어서 맛이 흐려져요.":"향이 맛을 풍성하게 해 줘요."}</p>`; },
     r:`감기로 코가 막히면 음식이 밍밍해져요. 짠맛과 단맛은 혀가 그대로 느끼니 맛이 아예 없는 건 아니에요.`,
     hud:S=>[["풍미 전체",FOODS[S.food][1]+nose(S)+"점",1],["코가 더한 향",nose(S)+"점",0]],
     scene:S=>{ const me=part("person","me",-240,0,{m:S.bl>=50?"off":"sun",h:70}), B=chart([FOODS[S.food][1],nose(S)],{x:-20,sp:140,w:80,d:80,unit:2,id:"fl",lag:60,tone:i=>i?"sun":"steel"}); return {B:[me,...B],L:[under(me,S.bl>=50?"코가 막혔어요":"코가 뚫렸어요"),above(B[0],FOODS[S.food][1]+"점",{tone:"mute"}),above(B[1],nose(S)+"점",{tone:"sun"}),under(B[0],"혀가 느끼는 맛",{tone:"mute"}),under(B[1],"코가 더한 향")],V:[[-20,0,170]]}; }},
    {n:"기억의 길",k:"직접 해보기",h:"냄새는 기억과 가까워요",legend:"길은 단순하게 줄여 그렸어요.",
     b:`<p>소리와 모양은 중계소(<b>시상</b>)를 거쳐 겉질로 가요. 냄새는 감정과 기억을 맡은 곳으로 가는 가까운 길이 있어요.</p><p>감각을 바꿔 길을 견줘 봐요.</p>`,
     c:S=>{ const st=SENSES[S.sn][1]; return ctl(picks("어떤 감각","sn",SENSES.map(s=>s[0]),S.sn))+`<p>${st.join(" → ")}. 정류장 <b>${st.length}개</b>예요. ${S.sn===2?"시상 중계소를 거치지 않는 가까운 길이 있어요.":"시상이라는 중계소를 거쳐서 가요."}</p>`; },
     r:`실제 길은 훨씬 복잡해요. 냄새가 기억과 감정을 잘 불러오는 까닭 중 하나로 이 가까운 길을 들어요.`,
     hud:S=>[["정류장",SENSES[S.sn][1].length+"개",1],["시상을 거침",S.sn===2?"아니요":"네",0]],
     scene:S=>{ const st=SENSES[S.sn][1], r=row(st.map(t=>({t,tone:t==="시상"?"dark":t.includes("해마")?"sun":"acc"})),{gap:44,y:-90,id:"sp"}), br=part("brain3Brain","br",0,110,{lit:[3]}); return {B:[...r,br],L:[{id:"spl",x:0,y:-90,z:0,dy:-42,text:SENSES[S.sn][0]+"의 길",tone:"mute"},under(br,"기억과 감정이 모이는 곳",{tone:"sun"})],W:r.slice(1).map((b,i)=>({...link(r[i],b),flow:go2(1.2,"sun",2)}))}; }},
    {n:"적응",k:"직접 해보기",h:"금방 익숙해져요",legend:MODEL+" 숫자는 30초마다 줄어드는 모형이에요.",
     b:`<p>같은 냄새를 계속 맡으면 금방 둔해져요. 냄새가 사라진 게 아니라 코와 뇌가 ‘이미 아는 소식’으로 보고 반응을 줄여요.</p>`,
     c:S=>ctl(range("시간","tt",S.tt,0,120,5,S.tt+"초","처음","2분")+picks("냄새","am",["같은 냄새 계속","60초에 다른 냄새로"],S.am))+`<p>${S.tt}초 뒤 반응은 <b>${pct(resp(S.tt,S.am))}</b>예요. ${S.am&&S.tt>=60?"다른 냄새가 오니 반응이 다시 살아나요.":"같은 냄새라서 반응이 점점 줄어요."}</p>`,
     r:`그래서 방 안의 냄새를 나만 못 맡는 일이 생겨요. 잠깐 밖에 나갔다 오면 다시 맡아요.`,
     hud:S=>[["지금 반응",pct(resp(S.tt,S.am)),1],["시간",S.tt+"초",0]],
     scene:S=>{ const v=seq(13,i=>resp(i*10,S.am)), sel=Math.min(12,Math.round(S.tt/10)), B=chart(v,{sp:26,w:20,d:56,unit:170,id:"ad",lag:12,tone:i=>i===sel?"sun":"acc"}); return {B,L:[above(B[sel],pct(resp(S.tt,S.am)),{tone:"sun"}),under(B[0],"0초"),under(B[12],"2분"),...(S.am?[under(B[6],"여기서 바뀜",{tone:"mute"})]:[])],V:[[0,0,190]]}; }},
    {n:"위험 신호",k:"직접 해보기",h:"코와 혀는 경보기예요",legend:EX,
     b:`<p>냄새와 맛은 위험을 알리는 경보이기도 해요. 상한 음식은 냄새로, 쓴 열매는 쓴맛으로 알아챌 때가 많아요.</p><p>하나씩 눌러 코와 혀가 알려 주는지 봐요.</p>`,
     c:S=>{ const h=HAZ[S.hz]; return ctl(picks("무엇일까요?","hz",HAZ.map(x=>x[0]),S.hz))+`<p>알려 주는 감각: <b>${h[2]}</b>. ${h[4]}</p>`; },
     r:`냄새로 알 수 없는 위험도 있어요. 일부러 맛보며 확인하지 말고, 경보기와 어른의 도움을 써요.`,
     hud:S=>[["코·혀가 알려 줘요",HAZ[S.hz][3]?"네":"아니요",1],["위험",HAZ[S.hz][0],0]],
     scene:S=>{ const h=HAZ[S.hz], hz=part("pack","hz",-240,0,{w:84,d:60,h:50,m:["white","bad","steel","violet","off"][S.hz],text:h[1],fs:17}), me=part("person","me",0,-60,{m:"sun",h:70}), al=part("chip","al",230,60,{icon:"bell",m:h[3]?"off":"sun"}); return {B:[hz,me,al],L:[under(hz,h[0]),under(me,h[3]?"코와 혀가 알려요":"알려 주지 못해요",{tone:h[3]?"ok":"bad"}),under(al,h[3]?"경보기(있으면 더 안전)":"경보기가 알려 줘요",{tone:h[3]?"mute":"sun"})],W:[h[3]?{...link(hz,me),flow:go2(1.3,"sun",2)}:{...link(hz,me),tone:"cut"},...(h[3]?[]:[{...link(hz,al,{turn:"x"}),flow:go2(1.3,"sun",2)}])]}; }}
  ];
  return {id:"smell",title:"냄새와 맛",sub:"코와 혀가 분자를 알아보는 법과, 냄새가 기억을 부르는 까닭을 살펴봐요.",legend:EX,key:"후각 수용체 조합 미각 맛 지도 풍미 후각망울 적응 위험 신호",
    init:()=>({step:0,o1:0,o2:4,tp:0,tm:0,food:0,bl:0,sn:2,tt:0,am:0,hz:2}),
    enter:()=>{},
    acts:{},
    goals:[["냄새 분자와 수용체",0],["조합이 만드는 냄새",1],["맛 지도의 진실",2],["코와 맛의 관계",3],["냄새와 기억의 길",4],["냄새에 익숙해지기",5],["위험을 알리는 감각",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 뇌는 바뀌어요 ═════════ */
const PLASTIC=(()=>{
  const MODEL="설명을 위해 만든 모형이에요. 실험으로 잰 값이 아니에요.";
  const iv=(v,lo,hi,d)=>{ const n=parseFloat(String(v).replace(/[^\d.\-]/g,"")); return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):d; };
  const numIn=(label,key,v,unit)=>`<label for="r_${key}">${label} <output>${unit}</output></label><input id="r_${key}" data-key="${key}" type="text" inputmode="numeric" autocomplete="off" value="${esc(v)}" style="width:100%;box-sizing:border-box;font:inherit;padding:5px 9px;border:1.5px solid var(--line2);border-radius:8px;background:var(--panel);color:inherit">`;
  // 1단계: 연습한 손가락의 지도 넓이 = 1 + 0.8 × (1 − e^(−시간/300))
  const FING=["엄지","검지","중지","약지","새끼"], area=h=>1+.8*(1-Math.exp(-h/300));
  // 2단계: [이름, 줄어드는 속도(살), 어른이 되어도 남는 몫(점)]
  const SK=[["소리 구별·발음",14,35],["새 낱말 늘리기",20,70],["규칙 이해하기",40,60]], AGES=[0,5,10,15,20,30,40,50,60], ease=(k,a)=>SK[k][2]+(100-SK[k][2])*Math.exp(-a/SK[k][1]);
  // 3단계: [이름, 잃은 몫, 이웃이 도울 수 있는 최대 몫]
  const DMG=[["작게",.3,.9],["중간",.5,.7],["크게",.8,.4]], func=(i,w)=>{ const [,L,m]=DMG[i]; return Math.round(100*((1-L)+L*m*(1-Math.exp(-w/8)))); };
  // 4단계: 잠 한 바퀴는 90분, 5바퀴까지 기억이 늘어요
  const cyc=h=>Math.floor(h/1.5), rec=h=>30+10*Math.min(5,cyc(h));
  // 5단계
  const INT=[["가벼운 걷기",.6],["숨이 찰 만큼",1]], base=(m,f)=>Math.round(100*(1-Math.exp(-m*f/120)));
  // 6단계
  const speed=(a,p)=>Math.round(100*Math.exp(-(a-20)/(p?140:80))), know=(a,p)=>Math.min(100,Math.round(30+70*(1-Math.exp(-(a-20)/30))+(p?8:0)));
  // 7단계
  const BRAIN=1.4, SHARE=.2, kg=S=>iv(S.kg,20,150,50), kcal=S=>S.rest*SHARE, watt=S=>kcal(S)*4184/86400;
  const steps=[
    {n:"넓어지는 지도",k:"직접 해보기",h:"연습하면 지도가 넓어져요",legend:MODEL,
     b:`<p>손가락마다 뇌 겉질에 맡은 땅이 있어요. 한 손가락을 많이 쓰면 그 땅이 넓어질 수 있어요.</p>`,
     c:S=>ctl(picks("연습하는 손가락","fg",FING,S.fg)+range("연습한 시간","hr",S.hr,0,1000,50,S.hr+"시간","0시간","1,000시간"))+`<p>${FING[S.fg]} 손가락이 맡은 땅은 처음의 <b>${area(S.hr).toFixed(2)}배</b>예요. ${S.hr?"땅이 넓어져요.":"모두 같아요."}</p>`,
     r:`연주자의 손가락 지도가 넓다는 연구가 있어요. 숫자는 어림이에요.`,
     hud:S=>[["손가락",FING[S.fg],0],["맡은 땅",area(S.hr).toFixed(2)+"배",1]],
     scene:S=>{ const P=FING.map((_,i)=>{ const a=i===S.fg?area(S.hr):1, s=Math.round(70*Math.sqrt(a)); return part("pad","fg"+i,-260+i*130,0,{w:s,d:s,h:12,m:i===S.fg?"acc":"card"}); }); return {B:P,L:[...P.map((b,i)=>under(b,FING[i],{tone:i===S.fg?"":"mute"})),above(P[S.fg],area(S.hr).toFixed(2)+"배",{tone:"sun"})],V:[[0,0,60]]}; }},
    {n:"어릴 때",k:"직접 해보기",h:"어릴 때 더 쉬워요",legend:MODEL,
     b:`<p>어릴 때는 뇌가 새 소리와 규칙에 더 쉽게 맞춰져요. 문이 뚝 닫히기보다 언덕이 서서히 낮아져요.</p>`,
     c:S=>ctl(picks("배우는 것","sk",SK.map(s=>s[0]),S.sk)+range("시작하는 나이","ag",S.ag,0,60,1,S.ag+"살","0살","60살"))+`<p>${S.ag}살에 시작하면 ‘${SK[S.sk][0]}’은 <b>${Math.round(ease(S.sk,S.ag))}점</b>이에요(0살은 100점). 어른도 연습하면 늘어요.</p>`,
     r:`말소리 구별은 어릴 때 더 쉽다고 알려져 있어요. 낱말과 규칙은 어른도 잘 늘려요.`,
     hud:S=>[["시작하는 나이",S.ag+"살",0],["쉬운 정도",Math.round(ease(S.sk,S.ag))+"점",1]],
     scene:S=>{ const v=AGES.map(a=>ease(S.sk,a)), sel=AGES.reduce((b,a,i)=>Math.abs(a-S.ag)<Math.abs(AGES[b]-S.ag)?i:b,0), B=chart(v,{sp:58,w:42,d:56,unit:1.7,id:"ag",lag:30,tone:i=>i===sel?"sun":"acc"}); return {B,L:[above(B[sel],S.ag+"살 "+Math.round(ease(S.sk,S.ag))+"점",{tone:"sun"}),...B.map((b,i)=>i%2?null:under(b,AGES[i]+"살",{tone:"mute"})).filter(Boolean)],V:[[0,0,190]]}; }},
    {n:"이웃의 도움",k:"직접 해보기",h:"한 곳이 쉬면 이웃이 도와요",legend:"원리를 보여 주려는 모형이에요. 실제 회복은 사람마다 매우 달라요.",
     b:`<p>한 곳이 제 일을 못 하면 이웃한 곳이 일을 나눠 맡기도 해요. 연습할수록 이웃의 도움이 커지는 모형이에요.</p><p>다친 크기와 연습한 주 수를 바꿔 봐요.</p>`,
     c:S=>ctl(picks("한 곳이 쉬는 크기","dm",DMG.map(d=>d[0]),S.dm)+range("연습한 주","wk",S.wk,0,24,1,S.wk+"주","0주","24주"))+`<p>${S.wk}주 뒤 이 일을 해내는 정도는 <b>${func(S.dm,S.wk)}%</b>예요. ${S.wk?"이웃이 조금씩 일을 나눠 맡아요.":"이웃은 아직 돕지 못해요."}</p>`,
     r:`다친 정도와 나이, 연습에 따라 회복은 크게 달라요. 치료는 늘 전문가와 의논해요.`,
     hud:S=>[["해내는 정도",func(S.dm,S.wk)+"%",1],["연습한 주",S.wk+"주",0]],
     scene:S=>{ const br=part("brain3Brain","br",-250,0,{bad:[1],lit:S.wk>=2?[0,2]:[]}), v=seq(7,i=>func(S.dm,i*4)), sel=Math.min(6,Math.round(S.wk/4)), B=chart(v,{x:-70,sp:60,w:44,d:56,unit:1.7,id:"rc",lag:30,tone:i=>i===sel?"sun":"acc"}); return {B:[br,...B],L:[under(br,S.wk>=2?"이웃이 도와요":"한 곳이 쉬어요",{tone:S.wk>=2?"sun":"bad"}),above(B[sel],func(S.dm,S.wk)+"%",{tone:"sun"}),under(B[0],"0주",{tone:"mute"}),under(B[6],"24주",{tone:"mute"})],V:[[-70,0,190]]}; }},
    {n:"잠",k:"직접 해보기",h:"자는 동안 굳어져요",legend:MODEL,
     b:`<p>자는 동안 뇌는 낮에 배운 것을 다시 돌려 보며 굳혀요. 잠은 약 90분짜리 한 바퀴를 여러 번 돌아요.</p><p>잔 시간에 따라 다음 날 떠올리는 양을 봐요.</p>`,
     c:S=>ctl(range("잔 시간","sl",S.sl,0,10,1,S.sl+"시간","0시간","10시간"))+`<p>${S.sl}시간이면 잠 한 바퀴를 <b>${cyc(S.sl)}번</b> 돌아요. 낮에 배운 20개 중 다음 날 떠올리는 건 모형에서 <b>${Math.round(rec(S.sl)/5)}개</b>예요.</p>`,
     r:`잠이 모자라면 새로 배우는 힘도 떨어지는 경향이 있어요. 잠의 단계는 body 앱에서 더 봐요.`,
     hud:S=>[["잠 한 바퀴",cyc(S.sl)+"번",0],["다음 날 떠올림",Math.round(rec(S.sl)/5)+" / 20개",1]],
     scene:S=>{ const ck=part("clock","ck",-260,0,{t:Math.max(.02,S.sl/12)}), bk=part("bucket","cy",-100,0,{n:cyc(S.sl),max:6}), bar=part("bar","rc",60,0,{w:70,d:70,h:Math.max(4,rec(S.sl)*1.7),m:"sun",grow:1}), br=part("brain3Brain","br",235,0,{lit:[3]}); return {B:[ck,bk,bar,br],L:[under(ck,"잔 시간 "+S.sl+"시간"),under(bk,"잠 한 바퀴 "+cyc(S.sl)+"번"),above(bar,Math.round(rec(S.sl)/5)+"개",{tone:"sun"}),under(bar,"다음 날"),under(br,"해마가 다시 돌려 봐요",{tone:"mute"})],V:[[60,0,190]]}; }},
    {n:"운동",k:"직접 해보기",h:"몸을 움직이면 뇌도 돕는 셈이에요",legend:MODEL+" 지수는 100점이 최대인 모형이에요.",
     b:`<p>운동하면 뇌로 가는 피가 늘고, 새 연결을 돕는 물질이 늘 수 있다고 알려져 있어요.</p><p>운동 시간과 세기를 바꿔 모형의 지수를 봐요.</p>`,
     c:S=>ctl(range("일주일 운동 시간","mn",S.mn,0,300,30,S.mn+"분","0분","300분")+picks("세기","ix",INT.map(i=>i[0]),S.ix))+`<p>${S.mn}분 ${INT[S.ix][0]}이면 배우기 좋은 바탕 지수가 <b>${base(S.mn,INT[S.ix][1])}점</b>이에요. 늘수록 오르지만 점점 완만해져요.</p>`,
     r:`몸에 무리가 가지 않는 만큼만 해요. 건강이 걱정되면 의사 선생님과 먼저 이야기해요.`,
     hud:S=>[["운동",S.mn+"분",0],["바탕 지수",base(S.mn,INT[S.ix][1])+"점",1]],
     scene:S=>{ const v=seq(11,i=>base(i*30,INT[S.ix][1])), sel=Math.round(S.mn/30), ht=part("chip","ht",-290,0,{icon:"heart",c:"#fff",m:"bad"}), B=chart(v,{x:-150,sp:36,w:26,d:56,unit:1.7,id:"ex",lag:20,tone:i=>i===sel?"sun":"acc"}); return {B:[ht,...B],L:[above(B[sel],base(S.mn,INT[S.ix][1])+"점",{tone:"sun"}),under(B[0],"0분",{tone:"mute"}),under(B[10],"300분",{tone:"mute"}),under(ht,"심장")],V:[[0,0,190]]}; }},
    {n:"나이",k:"직접 해보기",h:"나이 들어도 배울 수 있어요",legend:MODEL+" 경향을 그린 것이고 사람마다 크게 달라요.",
     b:`<p>새 정보를 빨리 처리하는 힘은 서서히 느려지는 경향이 있어요. 하지만 쌓은 지식은 늘어나는 경향이 있어요.</p>`,
     c:S=>ctl(range("나이","age",S.age,20,80,5,S.age+"살","20살","80살")+picks("생활","pr",["그냥 지내기","꾸준히 배우기"],S.pr))+`<p>${S.age}살에는 처리 속도 <b>${speed(S.age,S.pr)}점</b>, 쌓은 지식 <b>${know(S.age,S.pr)}점</b>이에요. 속도는 느려져도 지식이 늘어서 배움은 이어져요.</p>`,
     r:`꾸준히 새로운 것을 배우면 느려지는 정도가 줄어드는 경향이 있어요. 사람마다 크게 달라요.`,
     hud:S=>[["처리 속도",speed(S.age,S.pr)+"점",0],["쌓은 지식",know(S.age,S.pr)+"점",1]],
     scene:S=>{ const me=part("person","me",-250,0,{m:S.age>=60?"violet":S.age>=40?"green":"sun",h:70}), B=chart([speed(S.age,S.pr),know(S.age,S.pr)],{x:-40,sp:150,w:84,d:84,unit:1.7,id:"ag2",lag:50,tone:i=>i?"acc":"sun"}); return {B:[me,...B],L:[under(me,S.age+"살"),above(B[0],speed(S.age,S.pr)+"점",{tone:"sun"}),above(B[1],know(S.age,S.pr)+"점",{tone:"sun"}),under(B[0],"처리 속도",{tone:"mute"}),under(B[1],"쌓은 지식",{tone:"mute"})],V:[[-40,0,190]]}; }},
    {n:"에너지",k:"직접 해보기",h:"뇌는 에너지를 많이 써요",legend:SIM+" 뇌 무게 1.4kg과 에너지 20%는 어림이에요.",
     b:`<p>뇌는 몸무게의 2~3%쯤인데 쉴 때 몸이 쓰는 에너지의 약 20%를 써요. 일하는 세포가 아주 많아요.</p>`,
     c:S=>ctl(numIn("몸무게 (20~150)","kg",S.kg,"kg")+range("쉴 때 쓰는 에너지","rest",S.rest,1000,2200,100,num(S.rest)+" kcal","적게","많이"))+`<p>뇌는 ${BRAIN}kg으로 몸무게의 <b>${(BRAIN/kg(S)*100).toFixed(1)}%</b>인데, 에너지는 약 20%인 <b>${num(kcal(S))}kcal</b>를 써요. 전구로는 약 ${watt(S).toFixed(0)}와트예요.</p>`,
     r:`어린이는 이 비율이 더 높다고 알려져 있어요. 1kcal는 약 4,184줄이에요.`,
     hud:S=>[["뇌가 쓰는 에너지",num(kcal(S))+" kcal",1],["전구로 치면",watt(S).toFixed(0)+" W",0]],
     scene:S=>{ const br=part("brain3Brain","br",-250,0,{}), w=BRAIN/kg(S)*100, B=chart([w,SHARE*100],{x:-40,sp:140,w:80,d:80,unit:7,id:"en",lag:60,tone:i=>i?"sun":"steel"}); return {B:[br,...B],L:[under(br,"뇌 "+BRAIN+"kg"),above(B[0],w.toFixed(1)+"%",{tone:"mute"}),above(B[1],"20%",{tone:"sun"}),under(B[0],"몸무게 중",{tone:"mute"}),under(B[1],"쉴 때 에너지 중")],V:[[-40,0,170]]}; }}
  ];
  return {id:"plastic",title:"뇌는 바뀌어요",sub:"연습과 잠과 운동으로 뇌가 어떻게 바뀌는지 살펴봐요.",legend:MODEL,key:"가소성 지도 민감기 회복 잠 운동 나이 에너지 포도당",
    init:()=>({step:0,fg:1,hr:300,sk:0,ag:10,dm:1,wk:8,sl:6,mn:90,ix:0,age:40,pr:0,kg:"50",rest:1400}),
    enter:()=>{},
    acts:{},
    goals:[["연습으로 넓어지는 지도",0],["어릴 때와 어른",1],["이웃이 돕는 일",2],["잠과 운동의 몫",4],["나이와 배움",5],["뇌가 쓰는 에너지",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();
