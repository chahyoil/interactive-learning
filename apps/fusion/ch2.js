"use strict";
/* ═════════ 2장 핵이 합쳐지는 조건 ═════════ */

// 새 부품 1: 핵. zn 양성자 수, nn 중성자 수, el 이면 전자 하나
ART.fusion2Nucleus=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,h/2), q=v=>v.toFixed(1), zn=o.zn??1, nn=o.nn||0, N=o.el?1:zn+nn, R=Math.min(w,h)*.5, r=o.el?R*.55:N<2?R*.78:R*.98/Math.sqrt(N+.6);
  const ball=(x,y,c,sign)=>`<circle cx="${q(x)}" cy="${q(y)}" r="${q(r)}" style="fill:${c};stroke:#24304a;stroke-width:1.4"/><circle class="n" cx="${q(x-r*.3)}" cy="${q(y-r*.34)}" r="${q(r*.24)}" style="fill:rgba(255,255,255,.55)"/>`+(sign?`<path class="i" d="M${q(x-r*.45)} ${q(y)}h${q(r*.9)}${sign>0?`M${q(x)} ${q(y-r*.45)}v${q(r*.9)}`:""}" style="fill:none;stroke:#fff;stroke-width:${q(Math.max(1.6,r*.17))}"/>`:"");
  if(o.el) return ball(a,b,"var(--acc)",-1);
  let s="", left=zn; for(let i=0;i<N;i++){ const g=i*2.4, k=N<2?0:r*1.12*Math.sqrt(i+.35), isP=left>0&&(Math.floor((i+1)*zn/N)>Math.floor(i*zn/N)); if(isP) left--; s+=ball(a+Math.cos(g)*k,b+Math.sin(g)*k*.9,isP?"var(--bad)":"#aab6c6",isP?1:0); }
  return s; };
SIZE.fusion2Nucleus=[70,70,70];

// 새 부품 2: 쿨롱 장벽 언덕. hp 언덕 높이, lv 입자 에너지(언덕 높이의 몇 배), wave 벽을 스며 나간 물결의 크기(0~1)
ART.fusion2Hill=(w,d,h,o)=>{ const H=o.hp??h, up=.74, r0=.13, F=8, at=u=>Math.max(F,H*r0/(r0+up-u)), us=seq(25,i=>up*(1-Math.pow(1-i/24,1.7)));
  let s=cube(0,0,0,w,d,F,MAT.steel);
  for(let i=0;i<us.length-1;i++){ const a=us[i], b=us[i+1]; s+=pg([[a*w,0,at(a)],[b*w,0,at(b)],[b*w,d,at(b)],[a*w,d,at(a)]],"var(--acc-l)",'class="n"'); }
  s+=pg([[up*w,0,H],[up*w,d,H],[up*w,d,F],[up*w,0,F]],"var(--acc-d)")+onT(up*w,0,(1-up)*w,d,F,"var(--sun-l)");
  s+=pg([[0,d,0],...us.map(u=>[u*w,d,at(u)]),[up*w,d,0]],"var(--acc)")+line([[0,d,at(0)],...us.map(u=>[u*w,d,at(u)])],"var(--outline)",2)+line([[0,0,at(0)],...us.map(u=>[u*w,0,at(u)])],"var(--outline)",1.2);
  if(o.lv>0){ const E=Math.min(o.lv,1.08)*H, over=o.lv>=1, ut=over?up+.13:Math.max(.03,up-(r0*H/Math.max(E,1)-r0)), L=over?E:Math.max(E,at(ut)), Y=d+5;
    s+=line([[0,Y,L],[ut*w,Y,L]],"var(--sun-d)",3,'stroke-dasharray="7 6"');
    if(o.wave>0&&!over) s+=line(seq(60,i=>{ const t=i/59, u=ut+(.98-ut)*t, A=u<up?13*Math.pow(o.wave,(u-ut)/Math.max(.01,up-ut)):13*o.wave; return [u*w,Y,L+A*Math.sin(t*34)]; }),"var(--bad)",2.6);
    const [a,b]=P(ut*w,Y,L); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="11" style="fill:var(--bad);stroke:#24304a;stroke-width:1.6"/><path class="i" d="M${(a-5).toFixed(1)} ${b.toFixed(1)}h10M${a.toFixed(1)} ${(b-5).toFixed(1)}v10" style="stroke:#fff;stroke-width:2.2"/>`; }
  return s; };
SIZE.fusion2Hill=[380,70,190];

// 새 부품 3: 둥근 그릇. 도넛 모양 플라스마(gl 달아오른 정도) 또는 겨냥 판(aim 과녁 반지름, dots 맞힌 자리)
ART.fusion2Ring=(w,d,h,o)=>{ const x=w/2, y=d/2, R=Math.min(w,d)/2-3;
  if(o.aim) return cube(0,0,0,w,d,h,MAT.steel)+onT(8,8,w-16,d-16,h,"#fbfdff")+disc(x,y,h,o.aim*(x-12),"var(--sun-l)")+disc(x,y,h,3,"var(--sun-d)")+(o.dots||[]).map(([u,v,k])=>disc(x+u*(x-12),y+v*(y-12),h,4.5,k?"var(--bad)":"#7f91a8")).join("");
  const g=o.gl??.5, c=g>=1?"var(--bad-l)":g>=.6?"var(--sun)":g>=.25?"var(--sun-l)":"var(--acc-l)";
  return cyl(x,y,0,R,h*.6,MAT.steel)+disc(x,y,h*.6,R*.84,c)+disc(x,y,h*.6,R*.66,"rgba(255,255,255,.35)",NOL)+disc(x,y,h*.6,R*.56,c,NOL)+cyl(x,y,h*.6,R*.38,h*.4,MAT.navy)+seq(14,i=>disc(x+Math.cos(i*.449)*R*.68,y+Math.sin(i*.449)*R*.68,h*.6,3.6,g>=.6?"var(--bad)":"var(--acc)")).join(""); };
SIZE.fusion2Ring=[220,220,50];

const [COULOMB,GAMOW,KEVTEMP,REACTRATE,FUELCHOICE,LAWSON]=(()=>{
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", sup=n=>(n<0?"⁻":"")+[...String(Math.abs(n))].map(c=>SUP[+c]).join("");
  const sci=v=>{ if(!v) return "0"; let e=Math.floor(Math.log10(v)), m=(v/10**e).toFixed(1); if(m==="10.0"){ m="1.0"; e++; } return `${m}×10${sup(e)}`; };
  const fix=v=>v>=100?num(v):v>=10?v.toFixed(0):v>=1?v.toFixed(1):v.toFixed(2);
  const KE2=1440;                       // keV·fm (1.44 MeV·fm)
  const KPEV=11604;                     // 1 eV = 약 11,600 K
  const K=keV=>keV*1000*KPEV;
  // Bosch–Hale 근사식: <σv> (m³/s), T는 keV
  const BH={DT:[34.3827,1124656,[1.17302e-9,1.51361e-2,7.51886e-2,4.60643e-3,1.35e-2,-1.0675e-4,1.366e-5]],
    DDp:[31.397,937814,[5.65718e-12,3.41267e-3,1.99167e-3,0,1.0506e-5,0,0]], DDn:[31.397,937814,[5.4336e-12,5.85778e-3,7.68222e-3,0,-2.964e-6,0,0]],
    DHe:[68.7508,1124572,[5.51036e-10,6.41918e-3,-2.02896e-3,-1.9108e-5,1.35776e-4,0,0]]};
  const sv1=(k,T)=>{ const [bg,mc,[c1,c2,c3,c4,c5,c6,c7]]=BH[k], th=T/(1-T*(c2+T*(c4+T*c6))/(1+T*(c3+T*(c5+T*c7)))), xi=Math.cbrt(bg*bg/(4*th)); return c1*th*Math.sqrt(xi/(mc*T*T*T))*Math.exp(-3*xi)*1e-6; };
  const sv=(f,T)=>f==="DD"?sv1("DDp",T)+sv1("DDn",T):sv1(f,T);
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const nuc=(id,x,y,zn,nn,s=70,o={})=>part("fusion2Nucleus",id,x,y,{zn,nn,w:s,d:s,h:s,...o});
  const push=(id,x1,x2,y=0,z=36,tone="bad")=>({p:[[x1,y,z],[x2,y,z]],tone,arrow:1});
  // 막대 곡선: 고른 칸은 위에, 양끝 값은 아래에 이름표
  const curve=(v,sel,text,ends,o={})=>{ const B=chart(v,{sp:36,w:28,d:58,id:"cv",lag:14,tone:i=>i===sel?"sun":o.tone?.(i)||"acc",...o.ch}); return {B,L:[above(B[sel],text,{tone:"sun"}),under(B[0],ends[0]),under(B.at(-1),ends[1])],V:[[0,0,210]]}; };
  const mk=o=>({...o,hud:S=>o.steps[S.step].hud(S),goals:o.goals});

  /* ───── 1. 쿨롱 장벽 ───── */
  const Rc=(a,b)=>1.2*(Math.cbrt(a)+Math.cbrt(b));     // 두 핵이 닿는 거리(fm), 어림
  const DIST=[50000,1000,100,20,10,5,3,2,1];
  const force=r=>230.7/(r*r);                          // N
  const kg=f=>f/9.8;
  const bar=r=>KE2/r;                                  // keV
  const PAIR=[["수소 + 수소",1,0,1,0],["D + T",1,1,1,2],["헬륨 + 헬륨",2,2,2,2],["탄소 + 탄소",6,6,6,6]].map(([t,z1,n1,z2,n2])=>({t,z1,n1,z2,n2,E:KE2*z1*z2/Rc(z1+n1,z2+n2)}));
  const PE=[1,2,10,50,200,600,800];
  const TK=[1.5e7,1e8,1e9,3e9,4.6e9,6e9];
  const ek=T=>1.5*T/KPEV/1000;                         // 평균 운동 에너지 keV
  const hill=(o={})=>part("fusion2Hill","hill",0,0,o);
  const hx=u=>-190+u*380;

  const coulomb=mk({id:"coulomb-wall",title:"양성자끼리 밀어내는 벽",sub:"핵은 모두 +전기라서, 가까이 갈수록 세게 밀어내요.",legend:SIM,key:"쿨롱 장벽 전기력 핵력 fm keV",
    init:()=>({step:0,who:0,r:4,r2:6,d:2,pair:0,e:1,t:0}),
    goals:[["같은 전하의 밀어내기",0],["가까울수록 센 힘",1],["장벽 에너지 계산",2],["핵력이 이기는 거리",3],["전하가 크면 높은 벽",4],["별 중심의 수수께끼",6]],
    steps:[
      {n:"밀어내기",k:"직접 해보기",h:"같은 전기는 서로 밀어내요",
       b:`<p>양성자는 <b>+전기</b>를 띠어요. 자석의 같은 극처럼 +와 +는 서로 밀어요(전기의 힘은 em 앱에서 다뤄요). 짝을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("양성자 옆에 무엇을 둘까요?","who",["양성자","전자","중성자"],S.who))+`<p>${["<b>서로 밀어내요.</b> 핵을 합치려면 이 힘을 이겨야 해요.","<b>서로 끌어당겨요.</b> 전자가 핵 곁에 머무는 까닭이에요.","중성자는 전기가 없어서 <b>밀지도 당기지도 않아요.</b>"][S.who]}</p>`,
       hud:S=>[["전기의 힘",["밀어내요","끌어당겨요","없어요"][S.who],1]],
       scene:S=>{ const a=nuc("a",-130,0,1,0,80), b=S.who===1?nuc("b",130,0,0,0,80,{el:1}):nuc("b",130,0,S.who?0:1,S.who?1:0,80); return {B:[a,b],L:[under(a,"양성자"),under(b,["양성자","전자","중성자"][S.who])],W:S.who===0?[push("f1",-185,-270),push("f2",185,270)]:S.who===1?[push("f1",-80,-20,0,36,"acc"),push("f2",80,20,0,36,"acc")]:[],V:[[-280,0,0],[280,0,0]]}; }},
      {n:"가까울수록",k:"직접 해보기",h:"가까워지면 힘이 확 세져요",
       b:`<p>거리가 절반이면 미는 힘은 <b>네 배</b>예요. 핵의 거리는 <b>fm</b>(1000조분의 1 m)로 재요.</p>`,
       c:S=>{ const r=DIST[S.r]; return ctl(range("두 양성자 사이 거리","r",S.r,0,8,1,num(r)+" fm","원자만큼","핵만큼"))+`<p>미는 힘은 <b>${force(r)>=.01?fix(force(r))+" N":sci(force(r))+" N"}</b>. ${r<=3?`작은 알갱이 하나에 <b>${fix(kg(force(r)))}kg</b>짜리 무게만 한 힘이 걸려요.`:r>=50000?"원자 크기만큼 떨어지면 아주 약해요.":"더 다가가면 훨씬 세져요."}</p>`; },
       r:`원자 크기는 약 10만 fm예요. 핵은 원자보다 몇만 배 작아요.`,
       hud:S=>[["거리",num(DIST[S.r])+" fm",0],["미는 힘",DIST[S.r]<=100?fix(force(DIST[S.r]))+" N":sci(force(DIST[S.r]))+" N",1]],
       scene:S=>{ const g=[220,190,150,115,90,70,52,44,36][S.r], a=nuc("a",-g,0,1,0,64), b=nuc("b",g,0,1,0,64), L=[40,44,50,60,72,90,110,135,165][S.r]; return {B:[a,b],L:[under(a,"양성자"),lab("dist",0,0,110,num(DIST[S.r])+" fm","sun")],W:[push("f1",-g-38,-g-38-L*.8),push("f2",g+38,g+38+L*.8),{p:[[-g,0,96],[g,0,96]],tone:"road"}],V:[[-340,0,0],[340,0,0]]}; }},
      {n:"장벽 높이",k:"직접 해보기",h:"다가가는 데 드는 에너지",
       b:`<p>밀어내는 벽을 오르는 언덕으로 그려요. 거리 r까지 가려면 <b>E = 1.44 MeV·fm ÷ r</b> 만큼의 에너지가 필요해요.</p>`,
       c:S=>{ const r=DIST[S.r2]; return ctl(range("어디까지 다가갈까요?","r2",S.r2,2,8,1,r+" fm","100 fm","1 fm"))+`<p>1,440 keV ÷ ${r} = <b>${fix(bar(r))} keV</b>예요. ${r<=3?"<b>수백 keV가 넘는</b> 높은 벽이에요.":"아직 언덕 아래쪽이에요."}</p>`; },
       r:`keV는 아주 작은 에너지 단위예요. 온도와 바꾸는 법은 조금 뒤에 배워요.`,
       hud:S=>[["거리",DIST[S.r2]+" fm",0],["필요한 에너지",fix(bar(DIST[S.r2]))+" keV",1]],
       scene:S=>{ const E=bar(DIST[S.r2]), lv=Math.min(.99,E/1440), b=hill({lv}); return {B:[b],L:[lab("e",hx(.3),0,Math.max(60,lv*190)+40,fix(E)+" keV","sun"),lab("n",hx(.9),0,40,"상대 핵"),lab("s",hx(.05),35,0,"멀리서 출발","mute",40)],V:[[0,0,240]]}; }},
      {n:"핵력",k:"직접 해보기",h:"아주 가까우면 끌어당겨요",
       b:`<p>핵 알갱이 사이에는 <b>핵력</b>도 있어요. 전기보다 훨씬 세지만 <b>몇 fm 안</b>에서만 일해요(네 가지 힘은 particle 앱에 있어요).</p>`,
       c:S=>{ return ctl(picks("두 양성자의 거리","d",["20 fm","8 fm","2 fm"],S.d))+`<p>${["핵력은 닿지 않아요. <b>밀어내는 힘만</b> 남아요.","아직도 거의 밀어내기만 해요. 조금 더 가야 해요.","핵력이 이겨요. 두 알갱이가 <b>찰싹 붙어요.</b>"][S.d]}</p>`; },
       r:`언덕 꼭대기 너머의 깊은 골짜기가 핵력이 잡아 주는 자리예요.`,
       hud:S=>[["이기는 힘",S.d===2?"핵력":"전기력",1]],
       scene:S=>{ const g=[170,100,34][S.d], a=nuc("a",-g,0,1,0,70), b=nuc("b",g,0,1,0,70); return {B:[a,b],L:[lab("two",0,0,0,"양성자 둘","mute",60),lab("t",0,0,130,["멀어요","조금 가까워요","붙었어요!"][S.d],S.d===2?"ok":"mute")],W:S.d===2?[push("f1",-130,-76,0,36,"acc"),push("f2",130,76,0,36,"acc")]:[push("f1",-g-40,-g-100),push("f2",g+40,g+100)],V:[[-280,0,0],[280,0,0]]}; }},
      {n:"전하 비교",k:"직접 해보기",h:"전하가 크면 벽도 높아요",
       b:`<p>벽 높이는 <b>두 핵의 양성자 수를 곱한 만큼</b> 커져요. 닿는 거리는 큰 핵일수록 조금 길어요.</p>`,
       c:S=>{ const q=PAIR[S.pair]; return ctl(picks("합칠 두 핵","pair",PAIR.map(p=>p.t),S.pair))+`<p>${q.z1} × ${q.z2} = <b>${q.z1*q.z2}</b>배의 전하. 벽은 약 <b>${q.E>=1000?fix(q.E/1000)+" MeV":num(Math.round(q.E/10)*10)+" keV"}</b>예요.</p>`; },
       r:`D는 중수소, T는 삼중수소예요. 양성자가 하나뿐이라 벽이 낮은 편이에요.`,
       hud:S=>[["양성자 수의 곱",String(PAIR[S.pair].z1*PAIR[S.pair].z2),0],["벽 높이(어림)",PAIR[S.pair].E>=1000?fix(PAIR[S.pair].E/1000)+" MeV":num(Math.round(PAIR[S.pair].E/10)*10)+" keV",1]],
       scene:S=>{ const q=PAIR[S.pair], B=PAIR.map((p,i)=>part("bar","pb"+i,-150+i*100,60,{h:Math.max(8,p.E/9400*220),m:i===S.pair?"sun":"acc",grow:1,w:56,d:50})), a=nuc("a",-130,-130,q.z1,q.n1,80), b=nuc("b",30,-130,q.z2,q.n2,80); return {B:[a,b,...B],L:[above(B[S.pair],q.t,{tone:"sun"}),...(S.pair===1?[]:[under(B[0],"낮은 벽")]),under(B[3],"높은 벽")],V:[[0,60,240]]}; }},
      {n:"별 중심",k:"직접 해보기",h:"태양 중심에서는 어떨까요?",
       b:`<p>태양 중심은 약 <b>1500만 K</b>예요. 알갱이 하나의 평균 에너지는 약 <b>2 keV</b>뿐이에요. 에너지를 바꿔 얼마나 다가가는지 보세요.</p>`,
       c:S=>{ const E=PE[S.e], r=KE2/E; return ctl(range("날아오는 에너지","e",S.e,0,6,1,E+" keV","1 keV","800 keV"))+`<p>${E>=600?"벽 꼭대기(약 600 keV)를 <b>넘었어요!</b> 핵력이 붙잡아요.":`<b>${num(r)} fm</b>에서 되돌아가요. 닿는 거리 2.4 fm의 <b>${num(r/2.4)}배</b>나 멀어요.`}</p>`; },
       r:`벽 높이는 양성자 둘이 닿는 거리를 2.4 fm로 어림한 값이에요.`,
       hud:S=>[["에너지",PE[S.e]+" keV",0],["가장 가까운 거리",PE[S.e]>=600?"닿았어요":num(KE2/PE[S.e])+" fm",1]],
       scene:S=>{ const E=PE[S.e], lv=E/600, b=hill({lv}); return {B:[b],L:[lab("e",hx(Math.max(.1,lv>=1?.87:.74-(.13/Math.max(lv,.02)-.13))),0,Math.min(1,lv)*190+44,E>=600?"넘었어요":"여기서 되돌아가요",E>=600?"ok":"sun"),lab("s",hx(.95),35,0,"벽 600 keV","mute",44)],V:[[0,0,250]]}; }},
      {n:"수수께끼",k:"직접 해보기",h:"온도를 얼마나 올려야 넘을까요?",
       b:`<p>평균 알갱이가 600 keV 벽을 그냥 넘으려면 몇 도여야 할까요? 온도를 올려 보세요.</p>`,
       c:S=>{ const T=TK[S.t]; return ctl(range("온도","t",S.t,0,5,1,big(T)+" K","태양 중심","60억 K"))+`<p>평균 에너지 <b>${fix(ek(T))} keV</b>. ${ek(T)>=590?"이제야 벽 높이쯤이에요.":`벽의 <b>${fix(600/ek(T))}분의 1</b>이에요.`}</p><p>태양은 1500만 K인데 어떻게 빛날까요?</p>`; },
       r:`빠른 알갱이가 몇 있어도 이 차이는 메우기 어려워요. 다음 레슨에서 풀려요.`,
       hud:S=>[["평균 에너지",fix(ek(TK[S.t]))+" keV",1],["벽 높이","약 600 keV",0]],
       scene:S=>{ const lv=Math.min(1,ek(TK[S.t])/600), a=part("bar","me",-90,0,{h:Math.max(4,lv*220),m:"sun",w:90,d:80,grow:1}), b=part("bar","wall",90,0,{h:220,m:"acc",w:90,d:80,grow:1}); return {B:[a,b],L:[above(a,"평균 에너지",{tone:"sun",dy:-30}),above(b,"장벽")],V:[[0,0,270]]}; }}
    ]});

  /* ───── 2. 가모프 봉우리 ───── */
  const EG=493, KT=1.29;                                // pp 가모프 에너지(keV), 태양 중심 kT
  const tun=E=>Math.exp(-Math.sqrt(EG/E));
  const EN=[.5,1,2,4,8,16,32];
  const maxw=(E,kt)=>Math.sqrt(E)*Math.exp(-E/kt);
  const gam=(E,kt=KT)=>Math.exp(-E/kt-Math.sqrt(EG/E));
  const gmax=Math.max(...seq(16,i=>gam(i+1)));
  const rate=memo(f=>{ const kt=KT*f; let s=0; for(let E=.05;E<60;E+=.05) s+=gam(E,kt)*.05; return s*Math.pow(kt,-1.5); });
  const TF=[-20,-10,0,10,20,30];
  const TAU=9e9*3.156e7;                                // 태양 중심 양성자 하나의 평균 기다림(초), 어림
  const NP=[["1개",1],["100만 개",1e6],["수소 1 g",6e23],["태양 중심",1e56]];
  const oneIn=p=>p>.01?`100번 중 약 ${Math.round(p*100)}번`:`약 ${big(1/p)} 번 중 1번`;
  const span=s=>s<1?"1초도 안 걸려요":s<3.156e7?num(s/86400)+"일":big(s/3.156e7)+"년";

  const gamow=mk({id:"gamow",title:"그래도 합쳐지는 까닭",sub:"벽을 못 넘어도, 아주 가끔은 스며 지나가요.",legend:SIM,key:"터널 효과 가모프 봉우리 맥스웰 분포",
    init:()=>({step:0,e:2,bin:0,pe:1,tf:2,n:0,tried:0}),
    goals:[["벽을 스며 넘기",0],["에너지와 확률",1],["가모프 봉우리 찾기",3],["온도에 민감한 반응",4],["드문 일도 많으면",6]],
    steps:[
      {n:"스며들기",k:"개념",h:"벽을 넘지 않고 스며 지나가요",
       b:`<p>아주 작은 알갱이는 <b>물결</b>처럼도 행동해요. 물결은 벽에서 뚝 끊기지 않고 조금 새어 나가요. 이것이 <b>터널 효과</b>예요(quantum 앱에 더 있어요).</p><p>빨간 물결이 벽 안쪽에 남은 만큼이 합쳐질 기회예요.</p>`,
       r:`그림의 물결은 보기 쉽게 크게 그렸어요. 실제 확률은 훨씬 작아요.`,
       hud:()=>[["벽 높이","약 600 keV",0],["알갱이 에너지","몇 keV",1]],
       scene:()=>({B:[part("fusion2Hill","hill",0,0,{lv:.3,wave:.45})],L:[lab("a",-150,0,110,"날아온 물결","sun"),lab("b",175,0,130,"새어 나온 물결","bad")],V:[[0,0,240]]})},
      {n:"확률",k:"직접 해보기",h:"빠를수록 훨씬 잘 스며요",
       b:`<p>에너지가 높으면 되돌아가는 곳이 안쪽이라 <b>지나야 할 벽이 얇아요.</b> 에너지를 바꿔 보세요.</p>`,
       c:S=>{ const E=EN[S.e], p=tun(E); return ctl(range("알갱이 에너지","e",S.e,0,6,1,E+" keV","느리게","빠르게"))+`<p>스며들 확률은 <b>${oneIn(p)}</b>꼴이에요. ${S.e<6?`에너지를 두 배로 하면 <b>${tun(E*2)/p>=100?big(tun(E*2)/p):fix(tun(E*2)/p)}배</b>가 돼요.`:"그래도 100번 중 몇 번뿐이에요."}</p>`; },
       r:`양성자 둘의 어림식 e^(−√(493 keV ÷ E))로 계산했어요. 스며든다고 다 합쳐지진 않아요.`,
       hud:S=>[["에너지",EN[S.e]+" keV",0],["스며들 확률",sci(tun(EN[S.e])),1]],
       scene:S=>{ const E=EN[S.e], lv=.12+S.e*.11, w=.06+S.e*.13, b=part("fusion2Hill","hill",0,0,{lv,wave:w}); return {B:[b],L:[lab("a",-140,0,lv*190+46,E+" keV","sun"),lab("b",175,0,lv*190+60,"새어 나온 만큼","bad")],V:[[0,0,250]]}; }},
      {n:"입자 수",k:"직접 해보기",h:"그런데 빠른 알갱이는 드물어요",
       b:`<p>같은 온도에서도 빠르기는 제각각이에요. 막대는 태양 중심에서 <b>그 에너지를 가진 알갱이 수</b>예요.</p>`,
       c:S=>{ const E=S.bin+1, m=maxw(E,KT)/maxw(1,KT); return ctl(range("어느 에너지를 볼까요?","bin",S.bin,0,15,1,E+" keV","1 keV","16 keV"))+`<p>${E===1?"1 keV 근처에 알갱이가 많아요.":`1 keV에 비해 <b>${m>=.01?pct(m):sci(m)}</b>${m>=.01?"":"배"}만 있어요.`} 빠를수록 뚝뚝 줄어요.</p>`; },
       r:`이런 흩어짐을 맥스웰 분포라고 해요. 기체 분자도 같은 모양이에요.`,
       hud:S=>[["에너지",S.bin+1+" keV",0],["1 keV와 비교",maxw(S.bin+1,KT)/maxw(1,KT)>=.01?pct(maxw(S.bin+1,KT)/maxw(1,KT)):sci(maxw(S.bin+1,KT)/maxw(1,KT))+"배",1]],
       scene:S=>curve(seq(16,i=>maxw(i+1,KT)/maxw(1,KT)),S.bin,`${S.bin+1} keV`,["1 keV","16 keV"],{ch:{unit:200}})},
      {n:"봉우리",k:"직접 해보기",h:"가운데 어딘가가 가장 잘 돼요",
       b:`<p>막대는 <b>알갱이 수 × 스며들 확률</b> 같은 셈이에요. 반응에 가장 많이 이바지하는 에너지를 찾아보세요.</p>`,
       c:S=>{ const E=S.pe+1, v=gam(E)/gmax; return ctl(range("에너지","pe",S.pe,0,15,1,E+" keV","1 keV","16 keV"))+`<p>${E===6?"<b>찾았어요!</b> 6 keV 근처가 봉우리예요. 평균(약 2 keV)보다 빨라요.":E<6?`봉우리의 <b>${pct(v)}</b>예요. 너무 느려서 벽을 못 지나요. 올려 보세요.`:`봉우리의 <b>${pct(v)}</b>예요. 이런 빠른 알갱이는 너무 적어요.`}</p>`; },
       r:`이 솟은 곳을 가모프 봉우리라고 해요. 별 속 반응은 대부분 여기서 일어나요.`,
       hud:S=>[["에너지",S.pe+1+" keV",0],["봉우리와 비교",pct(gam(S.pe+1)/gmax),1]],
       scene:S=>curve(seq(16,i=>gam(i+1)/gmax),S.pe,S.pe===5?"가모프 봉우리":`${S.pe+1} keV`,["느림","빠름"],{ch:{unit:200}})},
      {n:"온도 10%",k:"직접 해보기",h:"조금 뜨거워지면 훨씬 빨라져요",
       b:`<p>온도를 조금 올리면 빠른 알갱이가 늘어요. 태양 중심 온도를 기준으로 <b>양성자끼리의 반응 속도</b>를 계산했어요.</p>`,
       c:S=>{ const p=TF[S.tf], k=rate(1+p/100)/rate(1); return ctl(range("중심 온도 바꾸기","tf",S.tf,0,5,1,(p>0?"+":"")+p+"%","−20%","+30%"))+`<p>반응 속도는 <b>${k.toFixed(2)}배</b>예요. ${p>0?"온도보다 훨씬 크게 뛰어요.":p<0?"조금 식었는데 반응이 뚝 떨어져요.":"지금이 기준이에요."}</p>`; },
       r:`전하가 큰 핵끼리는 온도에 훨씬 더 민감해요.`,
       hud:S=>[["온도",big(1.5e7*(1+TF[S.tf]/100))+" K",0],["반응 속도",(rate(1+TF[S.tf]/100)/rate(1)).toFixed(2)+"배",1]],
       scene:S=>{ const k=rate(1+TF[S.tf]/100)/rate(1), a=part("bar","t",-90,0,{h:80*(1+TF[S.tf]/100),m:"sun",w:80,d:70,grow:1}), b=part("bar","rr",90,0,{h:80*k,m:"bad",w:80,d:70,grow:1}); return {B:[a,b],L:[above(a,"온도"),above(b,"반응 속도",{tone:"sun"})],V:[[0,0,230]]}; }},
      {n:"긴 기다림",k:"직접 해보기",h:"양성자 하나는 아주 오래 기다려요",
       b:`<p>태양 중심의 양성자 하나가 반응하기까지 평균 <b>수십억 년</b>이 걸려요. 해마다 기회를 따져 보면 얼마일까요?</p>`,
       c:S=>ctl(act("wait","10억 년 지나가기")+act("zero","처음부터",1))+`<p>${S.n?`${S.n*10}억 년 뒤, 양성자 100개 중 약 <b>${Math.round(100*Math.exp(-S.n/9))}개</b>가 아직 남아 있어요.`:"눌러서 양성자 100개를 지켜보세요."}</p>`,
       r:`평균을 약 90억 년으로 잡았어요. 반응 중에 양성자가 중성자로 바뀌어야 해서 더 드물어요.`,
       hud:S=>[["지난 시간",S.n*10+"억 년",0],["남은 양성자",Math.round(100*Math.exp(-S.n/9))+" / 100",1]],
       scene:S=>{ const left=Math.round(100*Math.exp(-S.n/9)), c=part("crowd","pp",0,0,{n:100,w:320,d:280,h:40,gray:left}); return {B:[c],L:[lab("t",0,0,80,`남은 것 ${left} · 반응한 것 ${100-left}`,"sun",-40)]}; }},
      {n:"많으니까",k:"직접 해보기",h:"드문 일도 수가 많으면 일어나요",
       b:`<p>하나하나는 느려도 모으면 달라요. 양성자를 몇 개 모아 볼까요?</p>`,
       c:S=>{ const n=NP[S.tried][1], r=n/TAU; return ctl(picks("양성자를 몇 개?","tried",NP.map(a=>a[0]),S.tried))+`<p>${r<1?`반응 한 번을 보려면 평균 <b>${span(1/r)}</b>을 기다려요.`:`1초에 약 <b>${r<1e12?big(r):sci(r)}번</b> 반응해요.`}${S.tried===3?" 그래서 태양이 빛나요.":""}</p>`; },
       r:`태양 중심의 양성자 수는 약 10⁵⁶개로 크게 어림한 값이에요.`,
       hud:S=>[["양성자",NP[S.tried][0],0],["1초에 반응",NP[S.tried][1]/TAU<1?"거의 0번":sci(NP[S.tried][1]/TAU)+"번",1]],
       scene:S=>{ const i=S.tried, s=part("fusion2Nucleus","p",-170,0,{zn:1,w:70,d:70,h:70}), n=[1,5,12,30][i], B=seq(n,k=>nuc("m"+k,20+(k%6)*52,-100+Math.floor(k/6)*52,1,0,38,{delay:k*18})); return {B:[s,...B,...(i===3?[part("bar","glow",20,170,{h:50,w:120,d:60,m:"sun",grow:1})]:[])],L:[under(s,"하나"),lab("n",150,-100,70,NP[i][0],"sun")],V:[[-200,0,0],[280,190,0]]}; }}
    ],
    });
  gamow.acts={wait:S=>{ S.n=Math.min(12,S.n+1); },zero:S=>{ S.n=0; }};

  /* ───── 3. keV 온도 ───── */
  const EV=[[.026,"방 안 공기"],[1,"전자를 1볼트로"],[100,"100 eV"],[1000,"1 keV"],[10000,"10 keV"]];
  const KV=[1,1.3,5,10,20];
  const PL=[["방 안",300],["태양 표면",5800],["태양 중심",1.5e7],["핵융합 장치",1.5e8]];
  const TV=[1.3,10,20,50,100,300];
  const XS=[1,3,5,10,20];
  const tail=memo(x=>{ let s=0; const h=.002; for(let t=x+h/2;t<x+40;t+=h) s+=Math.sqrt(t)*Math.exp(-t)*h; return s*2/Math.sqrt(Math.PI); });
  const DEV=[10,15,20];
  const NN=[[2.5e25,"공기"],[1e22,"2,500분의 1"],[1e20,"장치 속 플라스마"]];
  const toK=k=>k<1e4?num(k)+" K":big(k)+" K";
  const eVs=v=>v>=1000?num(v/1000*10)/10+" keV":fix(v)+" eV";

  const kev=mk({id:"kev-temp",title:"온도를 keV로 말해요",sub:"핵융합에서는 온도를 알갱이 하나의 에너지로 말해요.",legend:SIM,key:"eV keV 켈빈 온도 환산 플라스마 밀도",
    init:()=>({step:0,ev:1,kv:3,pl:2,tv:1,xs:1,dev:0,nn:2}),
    goals:[["eV를 K로 바꾸기",0],["10 keV의 뜻",1],["K를 거꾸로 바꾸기",2],["빠른 꼬리 알갱이",4],["장치에 필요한 온도",5],["벽이 버티는 까닭",6]],
    steps:[
      {n:"eV와 K",k:"직접 해보기",h:"1 eV는 약 1만 1600 K",
       b:`<p><b>eV</b>는 전자 하나가 1볼트를 지날 때 얻는 에너지예요. 온도 T의 알갱이는 kT쯤의 에너지를 가져요. 그래서 둘을 바꿔 쓸 수 있어요.</p>`,
       c:S=>{ const v=EV[S.ev][0]; return ctl(picks("어떤 에너지?","ev",EV.map(e=>e[0]<1?"0.026 eV":eVs(e[0])),S.ev))+`<p>${v} × 11,600 = <b>${v<1?"약 300 K":toK(v*KPEV)}</b>${S.ev===0?". 우리가 사는 방 온도예요.":""}</p>`; },
       r:`여기서 k는 볼츠만 상수예요. kT = 1 eV가 되는 온도가 약 11,600 K예요.`,
       hud:S=>[["에너지",EV[S.ev][0]<1?"0.026 eV":eVs(EV[S.ev][0]),0],["온도",EV[S.ev][0]<1?"약 300 K":toK(EV[S.ev][0]*KPEV),1]],
       scene:S=>{ const v=chart(EV.map(e=>Math.log10(e[0])+2.3),{sp:80,w:52,d:60,unit:32,id:"ev",tone:i=>i===S.ev?"sun":"acc"}); return {B:v,L:[above(v[S.ev],EV[S.ev][1],{tone:"sun"}),under(v[0],"낮음"),under(v[4],"높음")],V:[[0,0,240]]}; },legend:"막대 눈금은 한 칸에 10배씩이에요."},
      {n:"10 keV",k:"직접 해보기",h:"keV로 말하면 숫자가 짧아져요",
       b:`<p><b>keV</b>는 eV의 1,000배예요. 1억 K 같은 긴 숫자 대신 ‘10 keV쯤’이라고 말해요.</p>`,
       c:S=>{ const v=KV[S.kv]; return ctl(range("온도 (keV)","kv",S.kv,0,4,1,v+" keV","1 keV","20 keV"))+`<p>${v} × 1,000 × 11,600 = <b>${big(K(v))} K</b>${v===10?". 약 1억 1600만 K예요.":""}</p>`; },
       r:`핵융합 연구에서는 온도를 말할 때 keV를 흔히 써요.`,
       hud:S=>[["keV",String(KV[S.kv]),0],["켈빈",big(K(KV[S.kv]))+" K",1]],
       scene:S=>{ const v=KV[S.kv], a=part("fusion2Ring","ring",-110,0,{gl:v/20}), b=part("bar","th",130,0,{h:Math.max(8,v*9),w:50,d:50,m:"bad",grow:1}); return {B:[a,b],L:[under(a,`${v} keV`,{tone:"sun"}),above(b,big(K(v))+" K",{tone:"sun"})],V:[[130,0,230]]}; }},
      {n:"거꾸로",k:"직접 해보기",h:"K를 eV로 바꿔 봐요",
       b:`<p>거꾸로 갈 때는 <b>11,600으로 나눠요.</b> 여러 곳의 온도를 에너지로 바꿔 보세요.</p>`,
       c:S=>{ const [n,t]=PL[S.pl]; return ctl(picks("어디의 온도?","pl",PL.map(p=>p[0]),S.pl))+`<p>${toK(t)} ÷ 11,600 = <b>${S.pl===0?"약 0.026 eV":S.pl===1?"약 0.5 eV":"약 "+eVs(t/KPEV)}</b>${S.pl===2?". 태양 중심은 약 1.3 keV예요.":""}</p>`; },
       r:`핵융합 장치 칸의 온도는 1.5억 K를 예로 든 값이에요.`,
       hud:S=>[["온도",toK(PL[S.pl][1]),0],["에너지",S.pl===0?"0.026 eV":S.pl===1?"0.50 eV":eVs(PL[S.pl][1]/KPEV),1]],
       scene:S=>{ const B=[part("tower","p0",-270,0,{w:80,d:70,h:80}),part("bar","p1",-90,0,{h:70,m:"sun"}),part("bar","p2",90,0,{h:120,m:"bad"}),part("fusion2Ring","p3",290,0,{gl:.8,w:130,d:130,h:36})]; return {B,L:B.map((b,i)=>i===S.pl?above(b,PL[i][0],{tone:"sun"}):under(b,PL[i][0]))}; }},
      {n:"장벽 비교",k:"직접 해보기",h:"평균 에너지와 벽을 견줘요",
       b:`<p>알갱이의 평균 움직임 에너지는 <b>1.5 kT</b>예요. D-T의 벽은 약 440 keV예요. 온도를 올려 보세요.</p>`,
       c:S=>{ const t=TV[S.tv], e=1.5*t; return ctl(range("온도","tv",S.tv,0,5,1,t+" keV","태양 중심","300 keV"))+`<p>1.5 × ${t} = <b>${fix(e)} keV</b>. ${e>=444?"드디어 벽 높이를 넘어요.":`벽은 이보다 <b>${fix(444/e)}배</b> 높아요.`}</p>`; },
       r:`그래도 10~20 keV면 충분해요. 터널 효과와 빠른 알갱이 덕분이에요.`,
       hud:S=>[["평균 에너지",fix(1.5*TV[S.tv])+" keV",1],["D-T 벽","약 440 keV",0]],
       scene:S=>{ const lv=1.5*TV[S.tv]/444, b=part("fusion2Hill","hill",0,0,{lv:Math.min(1.02,lv),wave:lv<1?Math.min(.7,lv*3):0}); return {B:[b],L:[lab("a",-140,0,Math.min(1,lv)*190+46,fix(1.5*TV[S.tv])+" keV","sun"),lab("w",170,35,0,"벽 440 keV","mute",46)],V:[[0,0,250]]}; }},
      {n:"빠른 꼬리",k:"직접 해보기",h:"평균보다 훨씬 빠른 알갱이",
       b:`<p>분자 속력처럼(thermo 앱) 핵의 에너지도 흩어져 있어요. 빨간 막대가 <b>꼬리</b>예요.</p>`,
       c:S=>{ const x=XS[S.xs], f=tail(x); return ctl(picks("kT의 몇 배보다 빠른 것?","xs",XS.map(v=>v+"배"),S.xs))+`<p>${x} kT보다 빠른 알갱이는 <b>${f>=.01?(f*100).toFixed(1)+"%":`${big(1/f)} 개 중 1개`}</b>예요.</p>`; },
       r:`적어 보여도 알갱이가 어마어마하게 많아서, 이 꼬리가 반응을 이끌어요.`,
       hud:S=>[["기준",XS[S.xs]+" kT",0],["더 빠른 비율",tail(XS[S.xs])>=.01?(tail(XS[S.xs])*100).toFixed(1)+"%":sci(tail(XS[S.xs])),1]],
       scene:S=>{ const x=XS[S.xs], v=seq(22,i=>maxw(i+.5,1)/.43), B=chart(v,{sp:28,w:22,d:60,unit:170,id:"mx",lag:10,tone:i=>i>=x?"bad":"acc"}), i=Math.min(x,21); return {B,L:[above(B[i],`${x} kT부터 꼬리`,{tone:"sun",dy:-60}),under(B[0],"느림"),under(B[21],"빠름")],V:[[0,0,230]]}; }},
      {n:"장치 온도",k:"직접 해보기",h:"땅에서는 태양보다 뜨겁게",
       b:`<p>태양은 크고 무거워서 느린 반응으로도 버텨요. 장치는 작으니 <b>10~20 keV</b>가 필요해요.</p>`,
       c:S=>{ const v=DEV[S.dev]; return ctl(picks("목표 온도","dev",DEV.map(d=>d+" keV"),S.dev))+`<p><b>약 ${big(K(v))} K</b>예요. 태양 중심(1500만 K)의 <b>${num(K(v)/1.5e7)}배</b>쯤이에요.</p>`; },
       r:`장치에 따라 다르지만 이온 온도 1억~2억 K를 목표로 삼아요.`,
       hud:S=>[["장치",big(K(DEV[S.dev]))+" K",1],["태양 중심","1500만 K",0]],
       scene:S=>{ const k=K(DEV[S.dev]), a=part("bar","sunT",-190,0,{h:15,m:"sun",w:70,d:60}), b=part("bar","devT",-30,0,{h:k/1e6,m:"bad",w:70,d:60,grow:1}), r=part("fusion2Ring","ring",200,0,{gl:DEV[S.dev]/20}); return {B:[a,b,r],L:[under(a,"태양 중심"),above(b,big(k)+" K",{tone:"sun"}),under(r,"핵융합 장치")],V:[[0,0,260]]}; }},
      {n:"안 녹는 벽",k:"직접 해보기",h:"1억 K인데 벽은 왜 안 녹을까요?",
       b:`<p>온도는 알갱이 <b>하나의</b> 빠르기예요. 담긴 열은 알갱이 <b>수</b>에도 달려요. 1 m³를 10 keV로 만든다고 해요.</p>`,
       c:S=>{ const n=NN[S.nn][0], J=3*n*1e4*1.602e-19, L=J/335e3; return ctl(picks("1 m³ 속 알갱이 밀도","nn",["공기만큼","10²²개","10²⁰개"],S.nn))+`<p>담긴 열은 <b>${J>=1e9?big(J/1e8)+"억 J":num(J/1000)+" kJ"}</b>. 물 <b>${L>=100?big(L):fix(L)} L</b>를 끓일 만큼이에요.</p>`; },
       r:`플라스마는 자기장으로 벽에서 띄워 둬요. 세게 닿으면 벽이 상할 수 있어요.`,
       hud:S=>[["밀도",["2.5×10²⁵","10²²","10²⁰"][S.nn]+" /m³",0],["공기와 비교",["같아요","2,500분의 1","25만분의 1"][S.nn],1]],
       scene:S=>{ const n=[48,16,4][S.nn], box=part("pad","cell",0,0,{w:300,d:240,h:10}), B=seq(n,i=>({...nuc("g"+i,-120+(i%8)*34+((i*7)%3)*3,-90+Math.floor(i/8)*34+((i*5)%3)*3,1,0,24),z:10})); if(n===4) B.forEach((b,i)=>{ b.x=[-90,40,-20,90][i]; b.y=[-60,-40,50,40][i]; }); return {B:[box,...B],L:[lab("t",0,0,90,["빽빽해요","성겨요","아주 희박해요"][S.nn],"sun",-20)]}; },legend:"그림의 알갱이 수는 비율을 줄여 그렸어요."}
    ]});

  /* ───── 4. 반응률 ───── */
  const RAD=[.2,.4,.7], SHOTS=(()=>{ const r=rng(7); return seq(400,()=>[r()*2-1,r()*2-1]); })();
  const hits=S=>SHOTS.slice(0,S.shots).filter(([u,v])=>Math.hypot(u,v)<RAD[S.size]).length;
  const TS=[2,5,10,15,20,30,50,70,100], CT=[5,10,20,50,100], NS=[.5,1,2,3], RT=[5,10,15,20,30];
  const react=(n,T)=>(n/2)*(n/2)*sv("DT",T);           // /m³/s
  const OPT=seq(19,i=>4+i*2);                           // 4~40 keV
  const atP=T=>sv("DT",T)/(T*T), pmax=Math.max(...OPT.map(atP));

  const rr=mk({id:"reaction-rate",title:"연료마다 쉬운 정도가 달라요",sub:"얼마나 잘 맞는지, 몇 번 만나는지를 계산해요.",legend:SIM,key:"반응 단면적 반응률 sigma v D-T D-D 최적 온도",
    init:()=>({step:0,size:1,shots:0,t:2,ct:1,n:1,rt:2,m:0,tp:2,op:1,pf:0}),
    goals:[["반응 단면적",0],["D-T의 반응률 곡선",1],["연료별 비교",2],["반응 횟수 계산",3],["밀도의 제곱",4],["가장 좋은 온도 찾기",6],["p-p를 못 쓰는 까닭",7]],
    steps:[
      {n:"겨냥하기",k:"직접 해보기",h:"과녁이 크면 잘 맞아요",
       b:`<p>핵끼리 반응할 가능성을 <b>과녁의 넓이</b>처럼 말해요. 이것이 <b>반응 단면적</b>이에요. 눈 감고 쏘아 보세요.</p>`,
       c:S=>ctl(picks("과녁 크기","size",["작게","중간","크게"],S.size)+GAP+act("fire","50발 쏘기")+act("wipe","지우기",1))+`<p>${S.shots?`${S.shots}발 중 <b>${hits(S)}발</b>이 맞았어요(${Math.round(100*hits(S)/S.shots)}%).`:"쏘아 보면 넓은 과녁일수록 많이 맞아요."}</p>`,
       r:`진짜 단면적은 핵의 크기와 다르고, 에너지에 따라 크게 달라져요.`,
       hud:S=>[["쏜 수",S.shots+"발",0],["맞힌 수",hits(S)+"발",1]],
       scene:S=>{ const b=part("fusion2Ring","board",0,0,{aim:RAD[S.size],w:300,d:300,h:12,dots:SHOTS.slice(0,S.shots).map(([u,v])=>[u,v,Math.hypot(u,v)<RAD[S.size]?1:0])}); return {B:[b],L:[lab("t",-150,150,0,"과녁 = 단면적","sun",36)]}; }},
      {n:"D-T 곡선",k:"직접 해보기",h:"온도에 따라 반응률이 달라요",
       b:`<p><b>반응률 ⟨σv⟩</b>는 여러 빠르기의 알갱이를 모두 합친 ‘잘 만나 합쳐지는 정도’예요. D-T의 곡선이에요.</p>`,
       c:S=>{ const T=TS[S.t]; return ctl(range("온도","t",S.t,0,8,1,T+" keV","2 keV","100 keV"))+`<p>⟨σv⟩ = <b>${sci(sv("DT",T))} m³/s</b>. ${T<10?"온도를 올리면 가파르게 늘어요.":T<=30?"10 keV를 넘으면 쓸 만해져요.":"70 keV 근처까지 늘다가 다시 줄어요."}</p>`; },
       r:`널리 쓰는 근사식(보슈-헤일)으로 계산했어요.`,
       hud:S=>[["온도",TS[S.t]+" keV",0],["⟨σv⟩ (m³/s)",sci(sv("DT",TS[S.t])),1]],
       scene:S=>{ const mx=sv("DT",70); return curve(TS.map(T=>sv("DT",T)/mx),S.t,`${TS[S.t]} keV`,["2 keV","100 keV"],{ch:{unit:200,sp:48,w:36}}); }},
      {n:"연료 비교",k:"직접 해보기",h:"D-D는 훨씬 뜨거워야 해요",
       b:`<p>같은 온도에서 세 연료를 견줘요. 막대 눈금은 <b>한 칸에 10배</b>예요.</p>`,
       c:S=>{ const T=CT[S.ct], k=sv("DT",T)/sv("DD",T); return ctl(range("온도","ct",S.ct,0,4,1,T+" keV","5 keV","100 keV"))+`<p>이 온도에서 D-T는 D-D의 약 <b>${num(k)}배</b>예요. D-D가 10 keV의 D-T만큼 되려면 <b>수백 keV</b>가 필요해요.</p>`; },
       r:`D-D는 두 갈래 반응을 합친 값이에요. D-He3은 중수소와 헬륨-3이에요.`,
       hud:S=>[["D-T",sci(sv("DT",CT[S.ct])),1],["D-D",sci(sv("DD",CT[S.ct])),0],["D-He3",sci(sv("DHe",CT[S.ct])),0]],
       scene:S=>{ const T=CT[S.ct], B=["DT","DD","DHe"].map((f,i)=>part("bar","f"+i,-150+i*150,0,{h:Math.max(4,(Math.log10(sv(f,T))+27.5)*34),m:["sun","acc","violet"][i],w:76,d:64,grow:1})); return {B,L:B.map((b,i)=>above(b,["D-T","D-D","D-He3"][i],{tone:i?"mute":"sun"})),V:[[0,0,240]]}; }},
      {n:"반응 횟수",k:"직접 해보기",h:"몇 번 일어나는지 세어 봐요",
       b:`<p>1 m³에서 1초에 일어나는 수는 <b>n₁ × n₂ × ⟨σv⟩</b>예요. D와 T를 반반 섞어요.</p>`,
       c:S=>{ const n=NS[S.n]*1e20, T=RT[S.rt], R=react(n,T), MW=R*2.82e-12/1e6; return ctl(range("전체 밀도 (/m³)","n",S.n,0,3,1,NS[S.n]+"×10²⁰","묽게","빽빽하게")+range("온도","rt",S.rt,0,4,1,T+" keV","5","30"))+`<p>1초에 <b>${sci(R)}번</b>, 열로는 m³마다 <b>${MW<.1?MW.toFixed(3):fix(MW)} MW</b>예요.</p>`; },
       hud:S=>[["1초·1 m³ 반응",sci(react(NS[S.n]*1e20,RT[S.rt])),1],["n₁ = n₂",(NS[S.n]/2)+"×10²⁰",0]],
       scene:S=>{ const n=NS[S.n], T=RT[S.rt], c=Math.max(1,Math.round(n*3)), B=[]; seq(c,i=>{ B.push(nuc("d"+i,-230+(i%3)*56,-90+Math.floor(i/3)*56,1,1,42), nuc("t"+i,-10+(i%3)*56,-90+Math.floor(i/3)*56,1,2,46)); }); const R=react(n*1e20,T), bar=part("bar","out",250,0,{h:Math.max(4,R/react(3e20,30)*220),m:"sun",w:60,d:60,grow:1}); return {B:[...B,bar],L:[lab("ld",-174,-90,70,"D","mute",-20),lab("lt",46,-90,70,"T","mute",-20),above(bar,"반응 수",{tone:"sun"})],V:[[250,0,240],[-230,110,0]]}; }},
      {n:"밀도 두 배",k:"직접 해보기",h:"밀도가 두 배면 네 배예요",
       b:`<p>D도 두 배, T도 두 배면 <b>만날 수 있는 짝</b>은 네 배가 돼요. 선 하나가 짝 하나예요.</p>`,
       c:S=>{ const m=S.m+1; return ctl(picks("밀도","m",["1배","2배","3배","4배"],S.m))+`<p>D ${2*m}개 × T ${2*m}개 = 짝 <b>${4*m*m}개</b>. 처음의 <b>${m*m}배</b>예요.</p>`; },
       r:`그래서 반응률은 밀도의 제곱에 비례해요. 온도가 같을 때의 이야기예요.`,
       hud:S=>[["밀도",S.m+1+"배",0],["반응 횟수",(S.m+1)**2+"배",1]],
       scene:S=>{ const k=2*(S.m+1), X=i=>(i-(k-1)/2)*62, D=seq(k,i=>nuc("d"+i,X(i),-120,1,1,44)), T=seq(k,i=>nuc("t"+i,X(i),120,1,2,48)); return {B:[...D,...T],W:D.flatMap((_,i)=>T.map((__,j)=>({p:[[X(i),-96,22],[X(j),96,22]],tone:"road"}))),L:[lab("ld",X(0)-70,-120,30,"D"),lab("lt",X(0)-70,120,30,"T")],V:[[-290,-130,0],[230,130,0]]}; }},
      {n:"같은 압력",k:"직접 해보기",h:"뜨거우면 덜 빽빽해져요",
       b:`<p>장치가 버티는 <b>압력</b>에는 한계가 있어요. 압력은 밀도 × 온도라서, 온도를 두 배로 하면 밀도는 절반이 돼요.</p>`,
       c:S=>{ const T=RT[S.tp], n=10/T; return ctl(range("온도 (압력은 고정)","tp",S.tp,0,4,1,T+" keV","5","30"))+`<p>밀도는 10 keV 때의 <b>${fix(n)}배</b>, ⟨σv⟩는 <b>${fix(sv("DT",T)/sv("DT",10))}배</b>. 곱하면 반응은 <b>${fix(n*n*sv("DT",T)/sv("DT",10))}배</b>예요.</p>`; },
       r:`밀도는 제곱으로 들어가요. 그래서 무작정 뜨겁게 하면 손해예요.`,
       hud:S=>[["밀도",fix(10/RT[S.tp])+"배",0],["반응",fix(atP(RT[S.tp])/atP(10))+"배",1]],
       scene:S=>{ const T=RT[S.tp], c=Math.round(120/T), box=part("pad","cell",-100,0,{w:270,d:220,h:10}), B=seq(c,i=>({...nuc("g"+i,-190+(i%6)*38,-70+Math.floor(i/6)*42,1,i%2+1,30),z:10})), bar=part("bar","rb",170,0,{h:atP(T)/pmax*170,m:"sun",w:60,d:60,grow:1}); return {B:[box,...B,bar],L:[lab("t",-100,0,80,T+" keV","sun",-30),above(bar,"반응 수")],V:[[170,0,230]]}; }},
      {n:"좋은 온도",k:"직접 해보기",h:"가장 좋은 온도를 찾아보세요",
       b:`<p>같은 압력에서의 D-T 반응 수를 막대로 그렸어요. 가장 높은 곳을 골라 보세요.</p>`,
       c:S=>{ const T=OPT[S.op], v=atP(T)/pmax; return ctl(range("온도","op",S.op,0,18,1,T+" keV","4 keV","40 keV"))+`<p>${v>.995?`<b>찾았어요!</b> ${T} keV예요. 10~20 keV가 넓게 좋아요.`:v>.9?`최고의 <b>${pct(v)}</b>. 거의 다 왔어요.`:`최고의 <b>${pct(v)}</b>. ${T<14?"더 뜨겁게 해 보세요.":"조금 식혀 보세요."}`}</p>`; },
       r:`⟨σv⟩만 보면 70 keV 근처가 최고예요. 압력 한계를 넣으면 달라져요.`,
       hud:S=>[["온도",OPT[S.op]+" keV",0],["최고와 비교",pct(atP(OPT[S.op])/pmax),1]],
       scene:S=>curve(OPT.map(T=>atP(T)/pmax),S.op,`${OPT[S.op]} keV`,["4 keV","40 keV"],{ch:{unit:190,sp:30,w:24}})},
      {n:"p-p는?",k:"직접 해보기",h:"태양의 반응은 땅에서 못 써요",
       b:`<p>태양이 쓰는 <b>p-p 반응</b>(양성자끼리)은 반응 중에 양성자가 중성자로 바뀌어야 해요. 이 일은 지독하게 드물어요.</p>`,
       c:S=>ctl(picks("10 keV, 같은 밀도에서","pf",["D-T","p-p"],S.pf))+`<p>${S.pf?"p-p는 D-T보다 <b>10²⁰배 넘게</b> 느려요. 태양만큼 크고 오래 가둬야 쓸모가 있어요.":`D-T의 ⟨σv⟩는 <b>${sci(sv("DT",10))} m³/s</b>. 지금 장치가 노리는 연료예요.`}</p>`,
       r:`태양 중심은 부피당 내는 열이 적어요. 덩치가 커서 밝은 거예요.`,
       hud:S=>[["연료",S.pf?"p-p":"D-T",0],["반응 속도",S.pf?"10²⁰분의 1 미만":"기준",1]],
       scene:S=>{ const a=nuc("a",-190,0,1,S.pf?0:1,80), b=nuc("b",-50,0,1,S.pf?0:2,80), c=part("bar","dt",110,0,{h:200,m:S.pf?"acc":"sun",w:70,d:60,grow:1}), d=part("bar","pp",240,0,{h:4,m:S.pf?"sun":"acc",w:70,d:60}); return {B:[a,b,c,d],L:[under(a,S.pf?"p":"D"),under(b,S.pf?"p":"T"),above(c,"D-T",{tone:S.pf?"mute":"sun"}),above(d,"p-p",{tone:S.pf?"sun":"mute"})],V:[[0,0,240]]}; }}
    ]});
  rr.acts={fire:S=>{ S.shots=Math.min(400,S.shots+50); },wipe:S=>{ S.shots=0; }};

  /* ───── 5. 연료 고르기 ───── */
  const QDT=17.6, HE=[0,1.5,3.5,6,9,12,15];
  const GR=[.001,.01,.1,1,10];
  const EPG=2.82e-12*6.022e23/5.03;                     // D-T 1g이 다 탈 때 J
  const EPD=2.82e-12*6.022e23/2.014;                    // D 1g(+T)이 다 탈 때 J
  const COAL=2.9e7;                                     // J/kg
  const WA=[["물 1 L",1],["욕조 (200 L)",200],["수영장 (250만 L)",2.5e6]];
  const HL=12.3, YR=[0,6,12.3,24.6,36.9,49.2];
  const left=y=>Math.pow(.5,y/HL);
  const FU=[
    {t:"D-T",a:[1,1],b:[1,2],Q:"17.6",n:80,temp:"10~20 keV",say:"벽이 낮고 반응이 가장 잘 돼요. 대신 삼중수소를 만들어야 하고 중성자가 세요."},
    {t:"D-D",a:[1,1],b:[1,1],Q:"약 3~4",n:34,temp:"수십 keV",say:"중수소만 있으면 돼요. 하지만 반응이 D-T의 수십분의 1이에요."},
    {t:"D-He3",a:[1,1],b:[2,1],Q:"18.3",n:0,temp:"수십~100 keV",say:"중성자가 적게 나와요. 하지만 헬륨-3이 땅에 아주 드물어요."},
    {t:"p-B11",a:[1,0],b:[5,6],Q:"8.7",n:0,temp:"수백 keV",say:"중성자가 거의 없어요. 하지만 벽이 높아 훨씬 뜨거워야 해요."}];
  const ROWS=[["가장 낮은 온도로 잘 되는 것",0,"q1"],["바닷물 원료만 넣는 것",1,"q2"],["양성자와 붕소를 쓰는 것",3,"q3"]];
  const energy=J=>J>=1e12?big(J/1e12)+"조 J":J>=1e8?big(J/1e8)+"억 J":big(J)+" J";
  const coal=J=>{ const kgc=J/COAL; return kgc>=1000?big(kgc/1000)+"톤":big(kgc)+"kg"; };

  const fuel=mk({id:"fuel-choice",title:"어떤 연료를 쓸까",sub:"에너지, 원료, 온도, 중성자를 함께 따져 골라요.",legend:SIM,key:"중수소 삼중수소 반감기 중성자 방사화 p-B11 헬륨-3",
    init:()=>({step:0,he:1,g:3,w:0,y:0,f:0,nf:0,q1:-1,q2:-1,q3:-1}),
    goals:[["17.6 MeV 나누기",0],["1 g의 힘",1],["바다의 중수소",2],["사라지는 삼중수소",3],["다른 연료들",4],["중성자의 숙제",5],["선택표 채우기",6]],
    steps:[
      {n:"에너지 몫",k:"직접 해보기",h:"17.6 MeV를 둘이 나눠요",
       b:`<p>D + T → 헬륨 + 중성자 + <b>17.6 MeV</b>. 둘은 <b>같은 운동량</b>으로 반대로 튀어요. 두 운동량 막대가 같아지게 나눠 보세요.</p>`,
       c:S=>{ const e=HE[S.he]; return ctl(range("헬륨의 몫","he",S.he,0,6,1,e+" MeV","0","15 MeV"))+`<p>${S.he===2?"<b>딱 맞아요!</b> 헬륨 3.5, 중성자 14.1 MeV. 가벼운 쪽이 더 많이 가져가요.":`중성자 몫은 ${(QDT-e).toFixed(1)} MeV. ${S.he<2?"헬륨 운동량이 모자라요.":"헬륨 운동량이 너무 커요."}`}</p>`; },
       r:`헬륨이 중성자보다 약 4배 무거워서 에너지는 1 : 4로 나뉘어요.`,
       hud:S=>[["헬륨",HE[S.he]+" MeV",S.he===2?1:0],["중성자",(QDT-HE[S.he]).toFixed(1)+" MeV",S.he===2?1:0]],
       scene:S=>{ const e=HE[S.he], p1=Math.sqrt(4*e), p2=Math.sqrt(QDT-e), a=nuc("he",-170,-40,2,2,90), b=nuc("n",170,-40,0,1,56), c=part("bar","m1",-90,110,{h:4+p1*18,m:"violet",w:60,d:50,grow:1}), d=part("bar","m2",90,110,{h:4+p2*18,m:"sun",w:60,d:50,grow:1}); return {B:[a,b,c,d],L:[above(a,"헬륨",{tone:"sun"}),above(b,"중성자",{tone:"sun"}),under(c,"헬륨 운동량"),under(d,"중성자 운동량")],W:[push("v1",-225,-225-p1*18,-40),push("v2",205,205+p2*18,-40,30,"acc")],V:[[-340,-40,0],[340,-40,0]]}; }},
      {n:"1 g의 힘",k:"직접 해보기",h:"연료 1 g은 석탄 몇 톤일까요?",
       b:`<p>D-T 연료 1 g에는 반응할 짝이 약 1.2×10²³개 있어요. 모두 탄다면 얼마일까요?</p>`,
       c:S=>{ const g=GR[S.g], J=g*EPG; return ctl(range("D-T 연료","g",S.g,0,4,1,g+" g","1 mg","10 g"))+`<p><b>${energy(J)}</b>. 석탄 약 <b>${coal(J)}</b>을 태운 열과 같아요.</p>`; },
       r:`석탄 1 kg을 약 2,900만 J로 잡았어요. 실제로는 연료가 다 타지 않아요.`,
       hud:S=>[["D-T",GR[S.g]+" g",0],["같은 열의 석탄",coal(GR[S.g]*EPG),1]],
       scene:S=>{ const n=[1,2,4,10,24][S.g], a=part("pack","fu",-220,0,{w:34,d:34,h:26,m:"sun"}), B=seq(n,i=>part("pack","c"+i,(i%6)*50-20,-75+Math.floor(i/6)*50,{w:42,d:42,h:36,m:"card",delay:i*20})); return {B:[a,...B],L:[under(a,`D-T ${GR[S.g]} g`,{tone:"sun"}),lab("c",100,-75,60,`석탄 ${coal(GR[S.g]*EPG)}`)],V:[[-240,0,0],[280,100,0]]}; },legend:"석탄 상자 수는 크기를 견주려고 줄여 그렸어요."},
      {n:"바다에서",k:"직접 해보기",h:"중수소는 바닷물에 있어요",
       b:`<p>바닷물 1 L에는 중수소가 <b>약 33 mg</b> 들어 있어요. 물을 고르면 열을 계산해 줘요.</p>`,
       c:S=>{ const L=WA[S.w][1], g=.033*L, J=g*EPD; return ctl(picks("바닷물","w",WA.map(w=>w[0]),S.w))+`<p>중수소 <b>${g<1?Math.round(g*1000)+" mg":g<1000?fix(g)+" g":big(g/1000)+" kg"}</b>. 삼중수소와 짝지어 다 태우면 석탄 <b>${coal(J)}</b>만큼이에요.</p>`; },
       r:`바닷물에서 중수소를 뽑는 기술은 이미 쓰고 있어요.`,
       hud:S=>[["중수소",S.w===0?"약 33 mg":S.w===1?"약 6.6 g":"약 83 kg",0],["석탄으로",coal(.033*WA[S.w][1]*EPD),1]],
       scene:S=>{ const i=S.w, a=part("db","sea",-150,0,{m:"teal",w:[70,110,160][i],d:[70,110,160][i],h:[60,80,100][i],n:1}), b=nuc("d",110,0,1,1,[60,80,110][i]); return {B:[a,b],L:[under(a,WA[i][0]),under(b,"중수소",{tone:"sun"})],W:[{...link(a,b),arrow:1,flow:go2(1.6,"acc")}]}; }},
      {n:"삼중수소",k:"직접 해보기",h:"삼중수소는 저절로 줄어요",
       b:`<p>삼중수소는 <b>반감기 약 12.3년</b>이에요. 그만큼 지나면 절반이 헬륨-3으로 바뀌어요(붕괴는 particle 앱에 있어요).</p>`,
       c:S=>{ const y=YR[S.y]; return ctl(range("지난 시간","y",S.y,0,5,1,y+"년","지금","49.2년"))+`<p>남은 삼중수소는 <b>${Math.round(left(y)*100)}%</b>예요. 자연에 거의 없어서 <b>직접 만들어야</b> 해요.</p>`; },
       r:`핵융합 장치에서는 리튬에 중성자를 맞혀 만드는 방법을 연구해요.`,
       hud:S=>[["지난 시간",YR[S.y]+"년",0],["남은 삼중수소",Math.round(left(YR[S.y])*100)+"%",1]],
       scene:S=>{ const k=Math.round(16*left(YR[S.y])), B=seq(16,i=>{ const on=(i*7)%16<k; return nuc("a"+i,-135+(i%4)*90,-135+Math.floor(i/4)*90,on?1:2,on?2:1,54); }); return {B,L:[lab("t",-180,180,0,`삼중수소 ${k}개`,"sun",30),lab("h",180,-180,0,`헬륨-3 ${16-k}개`,"mute",-30)],V:[[-200,200,0],[200,-200,0]]}; }},
      {n:"다른 연료",k:"직접 해보기",h:"더 편해 보이는 연료도 있어요",
       b:`<p>연료마다 나오는 에너지와 필요한 온도가 달라요. 하나씩 눌러 견줘 보세요.</p>`,
       c:S=>ctl(picks("연료","f",FU.map(f=>f.t),S.f))+`<p>${FU[S.f].say}</p>`,
       r:`D-T보다 쉬운 것은 없다고 봐도 돼요. 그래서 첫 목표가 D-T예요. 온도는 어림값이에요.`,
       hud:S=>[["한 번에",FU[S.f].Q+" MeV",0],["필요한 온도",FU[S.f].temp,1]],
       scene:S=>{ const f=FU[S.f], a=nuc("a",-190,-60,f.a[0],f.a[1],f.a[0]+f.a[1]>2?100:70), b=nuc("b",-50,-60,f.b[0],f.b[1],f.b[0]+f.b[1]>3?120:74), h=[50,100,160,230][S.f], c=part("bar","temp",170,-20,{h,m:"bad",w:60,d:60,grow:1}); return {B:[a,b,c],L:[lab("f",-120,-60,130,f.t,"sun",-20),above(c,"필요한 온도")],V:[[170,0,260]]}; },legend:"온도 막대는 높고 낮음만 보여 줘요."},
      {n:"중성자",k:"직접 해보기",h:"중성자는 벽을 바꿔 놓아요",
       b:`<p>중성자는 전기가 없어 자기장에 안 잡히고 <b>벽에 박혀요.</b> 벽 원자가 바뀌어 방사선을 내게 돼요. 이를 <b>방사화</b>라고 해요.</p>`,
       c:S=>{ const f=FU[S.nf]; return ctl(picks("연료","nf",FU.map(f=>f.t),S.nf))+`<p>${f.n?`열의 약 <b>${f.n}%</b>를 중성자가 가져가요.`:S.nf===2?"주된 반응엔 중성자가 없어요. 곁다리 D-D 반응에서는 나와요.":"중성자가 아주 적게 나와요."}</p>`; },
       r:`그래서 방사화가 적은 재료를 고르는 연구를 해요. 중성자 몫은 주된 반응 기준이에요.`,
       hud:S=>[["중성자 몫",FU[S.nf].n?"약 "+FU[S.nf].n+"%":"거의 0%",1]],
       scene:S=>{ const k=Math.round(FU[S.nf].n/13), src=part("fusion2Ring","ring",-150,0,{gl:.8,w:170,d:170}), wall=part("pad","wall",150,0,{w:40,d:260,h:130,m:k>3?"bad":k?"sun":"steel"}), B=seq(k,i=>nuc("n"+i,20,(i-(k-1)/2)*44,0,1,30)); return {B:[src,...B,wall],L:[under(src,"플라스마"),lab("w",150,0,170,k?"방사화되는 벽":"중성자 걱정이 적어요",k>3?"bad":k?"sun":"ok")],W:B.map((b,i)=>({p:[[-50,(i-(k-1)/2)*30,20],[125,(i-(k-1)/2)*44,20]],tone:"road",flow:go2(1.4,"bad",1)})),V:[[150,0,200]]}; }},
      {n:"선택표",k:"직접 해보기",h:"선택표를 직접 채워 봐요",
       b:`<p>조건에 맞는 연료를 골라 세 칸을 채워 보세요.</p>`,
       c:S=>ctl(ROWS.map(([t,,k])=>picks(t,k,FU.map(f=>f.t),S[k])).join(GAP))+`<p>${ROWS.every(([,a,k])=>S[k]===a)?"<b>모두 맞았어요!</b> 정답 연료는 조건마다 달라요.":`맞은 칸 <b>${ROWS.filter(([,a,k])=>S[k]===a).length} / 3</b>`}</p>`,
       hud:S=>[["맞은 칸",ROWS.filter(([,a,k])=>S[k]===a).length+" / 3",1]],
       scene:S=>{ const B=ROWS.map(([,a,k],i)=>{ const ok=S[k]===a; return part("bar","row"+i,-150+i*150,0,{h:S[k]<0?14:ok?110:50,m:S[k]<0?"steel":ok?"green":"bad",w:90,d:80,grow:1}); }); return {B,L:ROWS.map(([,a,k],i)=>above(B[i],S[k]<0?`${i+1}번 빈칸`:FU[S[k]].t,{tone:S[k]<0?"mute":S[k]===a?"ok":"bad"})),V:[[0,0,170]]}; }}
    ]});

  /* ───── 6. 로슨 조건 ───── */
  const LN=[.3,.5,1,2,3], LT=[5,8,10,15,20,30], LTAU=[.1,.3,1,3,5];
  const need=T=>12*T*T/(sv("DT",T)*3500);              // 점화에 필요한 nTτ (keV·s/m³)
  const trip=S=>LN[S.n]*1e20*LT[S.t]*LTAU[S.tau];
  const Qf=f=>f>=1?Infinity:5*f/(1-f);
  const FR=[.05,.1,1/6,.3,.5,2/3,.8,.9,1];
  const QS=[1,4,10,30];
  const WAY=[{t:"자기장 (토카막 등)",n:1e20,tau:3,ns:"10²⁰",ts:"약 3초"},{t:"레이저 (관성)",n:1e31,tau:3e-11,ns:"10³¹",ts:"약 0.00000000003초"}];
  const SW=[.5,.8,1.2];
  const temp=(f,t)=>{ let w=1; for(let i=0;i<t*100;i++){ w+=.01*w*(f*w-1); w=Math.min(2,Math.max(0,w)); } return w; };
  const fx=f=>f>=1?"점화":fix(Qf(f));

  const lawson=mk({id:"lawson",title:"로슨 조건",sub:"뜨겁고, 빽빽하고, 오래. 셋을 곱해서 판정해요.",legend:SIM,key:"Lawson 삼중곱 가둠 시간 Q 점화 손익분기",
    init:()=>({step:0,tl:2,n:1,t:2,tau:2,jn:2,jt:0,jtau:2,fr:1,q:0,sw:0,time:0,way:0}),
    enter:S=>{ S.time=0; }, changed:(S,k)=>{ if(k==="sw") S.time=0; },
    goals:[["새는 열과 나는 열",0],["삼중곱 만들기",1],["로슨 조건 판정",2],["Q 계산하기",3],["손익분기의 뜻",4],["점화",5],["두 가지 길",6]],
    steps:[
      {n:"들고 남",k:"직접 해보기",h:"새는 열보다 많이 만들어야 해요",
       b:`<p>모닥불처럼 열은 자꾸 새요. 열이 오래 남을수록 덜 데워도 돼요. 이 시간을 <b>가둠 시간 τ</b>라고 해요.</p>`,
       c:S=>{ const tau=LTAU[S.tl], out=3*1e20*15*1.602e-16/tau/1e6, a=react(1e20,15)*3500*1.602e-16/1e6; return ctl(range("가둠 시간 τ","tl",S.tl,0,4,1,tau+"초","금방 새요","오래 가둬요"))+`<p>m³마다 새는 열 <b>${fix(out)} MW</b>, 헬륨이 데우는 열 <b>${fix(a)} MW</b>. ${a>=out?"스스로 버텨요!":"모자란 만큼 밖에서 데워요."}</p>`; },
       r:`밀도 10²⁰/m³, 15 keV의 D-T로 셈했어요. 중성자는 빠져나가고 헬륨만 남아 데워요.`,
       hud:S=>[["새는 열",fix(3*1e20*15*1.602e-16/LTAU[S.tl]/1e6)+" MW",0],["헬륨의 열",fix(react(1e20,15)*3500*1.602e-16/1e6)+" MW",1]],
       scene:S=>{ const out=3*1e20*15*1.602e-16/LTAU[S.tl]/1e6, a=react(1e20,15)*3500*1.602e-16/1e6, r=part("fusion2Ring","ring",-120,0,{gl:Math.min(1,a/out)}), b=part("bar","in",100,0,{h:Math.max(4,Math.min(220,a*60)),m:"sun",w:56,d:56,grow:1}), c=part("bar","out",220,0,{h:Math.max(4,Math.min(220,out*30)),m:"bad",w:56,d:56,grow:1}); return {B:[r,b,c],L:[under(r,"플라스마"),above(b,"데우는 열",{tone:"sun"}),under(c,"새는 열",{tone:"bad"})],V:[[220,0,250]]}; }},
      {n:"삼중곱",k:"직접 해보기",h:"세 가지를 곱해요",
       b:`<p><b>밀도 n × 온도 T × 가둠 시간 τ</b>, 이것이 <b>삼중곱</b>이에요.</p>`,
       c:S=>ctl(range("밀도 n (/m³)","n",S.n,0,4,1,LN[S.n]+"×10²⁰","묽게","빽빽")+range("온도 T","t",S.t,0,5,1,LT[S.t]+" keV","5","30")+range("가둠 시간 τ","tau",S.tau,0,4,1,LTAU[S.tau]+"초","짧게","길게"))+`<p>곱 = <b>${sci(trip(S))}</b> keV·s/m³</p>`,
       hud:S=>[["삼중곱",sci(trip(S)),1]],
       scene:S=>{ const h=[LN[S.n]/3, LT[S.t]/30, LTAU[S.tau]/5], B=h.map((v,i)=>part("bar","k"+i,-170+i*130,0,{h:Math.max(6,v*170),m:["acc","bad","violet"][i],w:66,d:60,grow:1})); return {B,L:B.map((b,i)=>above(b,["밀도","온도","시간"][i])),V:[[0,0,230]]}; }},
      {n:"판정",k:"직접 해보기",h:"D-T는 3×10²¹쯤을 넘어야 해요",
       b:`<p>밖에서 안 데워도 타려면 삼중곱이 <b>약 3×10²¹</b> 이상이어야 해요. 이 기준이 <b>로슨 조건</b>이에요. 조건을 맞춰 보세요.</p>`,
       c:S=>{ const T=LT[S.jt+1], v=LN[S.jn]*1e20*T*LTAU[S.jtau], R=need(T); return ctl(range("밀도 (/m³)","jn",S.jn,0,4,1,LN[S.jn]+"×10²⁰","묽게","빽빽")+range("온도","jt",S.jt,0,4,1,T+" keV","8","30")+range("가둠 시간","jtau",S.jtau,0,4,1,LTAU[S.jtau]+"초","짧게","길게"))+`<p>${sci(v)} / 필요 ${sci(R)} → <b>${v>=R?"통과!":"모자라요"}</b></p>`; },
       hud:S=>{ const T=LT[S.jt+1], v=LN[S.jn]*1e20*T*LTAU[S.jtau]; return [["필요한 값",sci(need(T)),0],["판정",v>=need(T)?"통과":pct(v/need(T))+"만 채움",1]]; },
       scene:S=>{ const T=LT[S.jt+1], f=LN[S.jn]*1e20*T*LTAU[S.jtau]/need(T), a=part("bar","me",-40,0,{h:Math.max(4,Math.min(2,f)*110),m:f>=1?"green":"sun",w:80,d:70,grow:1}), b=part("bar","goal",120,0,{h:110,m:"steel",w:80,d:70}), r=part("fusion2Ring","ring",-240,0,{gl:f,w:160,d:160}); return {B:[r,a,b],L:[above(a,f>2?"2배 넘음":"내 값",{tone:f>=1?"ok":"sun"}),under(b,"기준"),under(r,f>=1?"스스로 타요":"더 데워야 해요")],V:[[0,0,250]]}; },legend:"필요한 값은 온도마다 달라요. 열 손실만 따진 어림이에요."},
      {n:"Q",k:"직접 해보기",h:"낸 에너지 ÷ 넣은 에너지",
       b:`<p><b>Q</b>는 핵융합이 낸 에너지를 데우는 데 넣은 에너지로 나눈 값이에요. 기준에 가까울수록 Q가 커져요.</p>`,
       c:S=>{ const f=FR[S.fr]; return ctl(range("삼중곱을 기준의 얼마나?","fr",S.fr,0,8,1,Math.round(f*100)+"%","5%","100%"))+`<p>${f>=1?"밖에서 넣는 열이 0이어도 돼요. Q가 <b>끝없이 커져요.</b>":`새는 열 100 중 헬륨이 ${Math.round(f*100)}, 밖에서 ${Math.round(100-f*100)}. 핵융합은 ${Math.round(f*500)}이라 <b>Q = ${fix(Qf(f))}</b>`}</p>`; },
       r:`핵융합 에너지는 헬륨 몫의 5배예요. 온도를 유지하는 상태를 셈했어요.`,
       hud:S=>[["기준의",Math.round(FR[S.fr]*100)+"%",0],["Q",fx(FR[S.fr]),1]],
       scene:S=>{ const f=FR[S.fr], a=part("bar","in",-130,0,{h:Math.max(3,(1-f)*44),m:"acc",w:80,d:70,grow:1}), b=part("bar","out",50,0,{h:Math.max(3,f*220),m:"sun",w:80,d:70,grow:1}); return {B:[a,b],L:[under(a,"넣은 열"),above(b,"핵융합 에너지",{tone:"sun"}),lab("q",-40,0,260,f>=1?"점화":"Q = "+fix(Qf(f)),"ok")],V:[[0,0,280]]}; }},
      {n:"손익분기",k:"직접 해보기",h:"Q = 1이면 전기가 남을까요?",
       b:`<p>Q = 1은 <b>손익 분기</b>예요. 하지만 열을 전기로 바꾸고, 그 전기로 다시 데워야 해요.</p>`,
       c:S=>{ const q=QS[S.q], made=(q+1)*.4, used=2; return ctl(picks("Q","q",QS.map(String),S.q))+`<p>넣은 열 1을 만들려면 전기 2, 나오는 열 ${q+1}로는 전기 <b>${fix(made)}</b>. ${made<used-.01?"전기가 <b>모자라요.</b>":made<=used+.01?"겨우 본전이에요.":`전기 <b>${fix(made-used)}</b>이 남아요.`}</p>`; },
       r:`가열 효율 50%, 발전 효율 40%로 놓은 예시예요. 펌프 같은 다른 전기는 뺐어요.`,
       hud:S=>[["Q",String(QS[S.q]),0],["남는 전기",fix(Math.max(0,(QS[S.q]+1)*.4-2)),1]],
       scene:S=>{ const q=QS[S.q], made=(q+1)*.4, h=v=>Math.max(3,v*18), a=part("bar","use",-160,0,{h:h(2),m:"bad",w:70,d:64,grow:1}), b=part("fusion2Ring","ring",20,0,{gl:Math.min(1,q/10),w:150,d:150}), c=part("bar","made",200,0,{h:h(made),m:made>2?"green":"sun",w:70,d:64,grow:1}); return {B:[a,b,c],L:[under(a,"쓰는 전기 2"),above(c,"만든 전기 "+fix(made),{tone:made>2?"ok":"sun"})],W:[{...link(a,b),flow:go2(1.6,"bad")},{...link(b,c),flow:go2(1.6)}],V:[[200,0,240]]}; },legend:EX},
      {n:"점화",k:"직접 해보기",h:"불씨를 빼도 탈까요?",
       b:`<p>헬륨이 남긴 열만으로 계속 타면 <b>점화</b>예요. 밖에서 데우기를 끄고 지켜보세요.</p>`,
       c:S=>ctl(picks("삼중곱","sw",["기준의 50%","80%","120%"],S.sw)+GAP+playBtn("burn","데우기 끄고 보기",250)+act("reheat","처음부터",1))+`<p>${!S.time?"재생을 누르면 열이 어떻게 되는지 보여요.":SW[S.sw]>1?"식지 않고 <b>더 뜨거워져요.</b> 점화예요.":temp(SW[S.sw],S.time)<.05?"<b>꺼졌어요.</b> 기준에 못 미치면 식어요.":"점점 식고 있어요."}</p>`,
       r:`반응 열이 온도의 제곱쯤으로 는다고 단순하게 본 모형이에요. 실제로는 연료도 줄어요.`,
       hud:S=>[["가둠 시간의",S.time.toFixed(1)+"배 지남",0],["남은 열",Math.round(temp(SW[S.sw],S.time)*100)+"%",1]],
       scene:S=>{ const w=temp(SW[S.sw],S.time), r=part("fusion2Ring","ring",-80,0,{gl:w>=1.05?1.1:w*.9}), b=part("bar","heat",150,0,{h:Math.max(3,w*100),m:w>=1.05?"bad":w>.5?"sun":"acc",w:60,d:60,grow:1}); return {B:[r,b],L:[under(r,w>=1.05?"스스로 타요":w<.05?"꺼졌어요":"데우기 꺼짐",{tone:w>=1.05?"ok":"mute"}),above(b,"남은 열")],V:[[150,0,260]]}; }},
      {n:"두 가지 길",k:"직접 해보기",h:"같은 곱, 정반대의 방법",
       b:`<p>10 keV에서 삼중곱 3×10²¹을 만드는 길은 여럿이에요. <b>묽게 오래</b>, 아니면 <b>아주 빽빽하게 잠깐</b>.</p>`,
       c:S=>{ const w=WAY[S.way]; return ctl(picks("어떤 길?","way",["묽게 오래","빽빽하게 잠깐"],S.way))+`<p>${w.ns}/m³ × 10 keV × ${w.ts} = <b>3×10²¹</b>. ${S.way?"4장의 레이저 핵융합이 가는 길이에요.":"3장의 자기장 장치가 가는 길이에요."}</p>`; },
       r:`어느 길이든 핵융합 발전은 아직 연구 중이에요. 시기는 장담하기 어려워요.`,
       hud:S=>[["밀도",WAY[S.way].ns+" /m³",0],["가두는 시간",S.way?"3×10⁻¹¹초":"약 3초",0],["삼중곱","3×10²¹",1]],
       scene:S=>{ const r=part("fusion2Ring","ring",-150,0,{gl:S.way?.2:.9}), c=part("fusion2Nucleus","pel",170,0,{zn:18,nn:18,w:S.way?70:120,d:S.way?70:120,h:S.way?70:120,st:"ok"}), v=S.way?[[60,0],[280,0],[170,-110],[170,110]]:[]; return {B:[r,c],L:[under(r,"자기장: 묽게 오래",{tone:S.way?"mute":"sun"}),under(c,"레이저: 빽빽하게 잠깐",{tone:S.way?"sun":"mute"})],W:v.map(([x,y],i)=>({p:[[x,y,35],[170+(x-170)*.4,y*.4,35]],tone:"bad",arrow:1})),V:[[170,-120,0],[170,130,0],[300,0,0]]}; }}
    ]});
  lawson.acts={burn:S=>{ if(S.time>=8) return false; S.time+=.4; return S.time<8; },reheat:S=>{ S.time=0; }};

  return [coulomb,gamow,kev,rr,fuel,lawson];
})();
