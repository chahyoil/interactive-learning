"use strict";
/* ═════════ 2장 서로 붙는 법 ═════════ */

/* ───── 새 부품 ───── */
// 두 원자 결합(화면에 가로로): ea·eb 원소, len 두 핵 사이(px), ra·rb 반지름(px), n 막대 수(0이면 이온), sh 전자쌍 쏠림(−1~1, +면 eb 쪽),
// ne 전자 점 수(0이면 없음), cloud 0이면 구름 없음, qa·qb 작은 표, spring 1이면 용수철, mv 가운데를 옮긴 거리, ta·tb 글자, ca·cb 색
ART.chem2Bond=(w,d,h,o)=>{ const f=v=>v.toFixed(1), [X0,Y]=mid(w,d,h), X=X0+(o.mv||0), ea=o.ea||"H", eb=o.eb||"Cl", L=o.len??w*.9, ra=o.ra??h*.3*(EL[ea]?.[3]||1), rb=o.rb??h*.3*(EL[eb]?.[3]||1), A=X-L/2, B=X+L/2, n=o.n??1, sh=Math.max(-1,Math.min(1,o.sh||0));
  const two=(q,w1,w2,c)=>`<path class="i" d="${q}" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:${w1};stroke-linecap:round;stroke-linejoin:round"/><path class="i" d="${q}" style="fill:none;stroke:${c};stroke-width:${w2};stroke-linecap:round;stroke-linejoin:round"/>`;
  let s="";
  if(o.cloud!==0){ const c=n?X+sh*L*.36:B, rx=n?Math.max(ra,rb)*.55+L*.5*(1-Math.abs(sh)*.35):rb*1.3, ry=n?Math.max(ra,rb)*1.05:rb*1.3; s+=`<ellipse class="n" cx="${f(c)}" cy="${f(Y)}" rx="${f(rx)}" ry="${f(ry)}" style="fill:var(--sun);opacity:.24"/>`; }
  if(o.spring){ const m=12, a0=A+ra*.85, b0=B-rb*.85, st=(b0-a0)/m; let q=`M${f(A)} ${f(Y)}L${f(a0)} ${f(Y)}`; for(let i=1;i<m;i++) q+=`L${f(a0+i*st)} ${f(Y+(i%2?-8:8))}`; s+=two(q+`L${f(b0)} ${f(Y)}L${f(B)} ${f(Y)}`,7,4,"#c9d2dc"); }
  else for(let c=0;c<n;c++){ const g=(c-(n-1)/2)*11; s+=two(`M${f(A)} ${f(Y+g)}L${f(B)} ${f(Y+g)}`,n>1?8:11,n>1?4.5:7,"#c9d2dc"); }
  s+=ball(A,Y,ra,ea,{c:o.ca,text:o.ta})+ball(B,Y,rb,eb,{c:o.cb,text:o.tb});
  const ne=o.ne??2*Math.max(1,n), dot=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="4.6" style="fill:var(--sun)"/>`;
  if(ne){ if(n){ const c=X+sh*L*.42; for(let i=0;i<ne/2;i++){ const g=(i-(ne/2-1)/2)*11; s+=dot(c-5.5,Y+g)+dot(c+5.5,Y+g); } } else for(let i=0;i<ne;i++) s+=dot(B+(i-(ne-1)/2)*11,Y-rb*.62); }
  const tag=(x,y,t)=>`<circle cx="${f(x)}" cy="${f(y)}" r="11" style="fill:${/\+/.test(t)?"var(--sun)":"var(--acc-l)"}"/><text class="w" x="${f(x)}" y="${f(y)}" font-size="${t.length>1?11:14}" style="fill:#1c2940">${esc(t)}</text>`;
  if(o.qa) s+=tag(A+ra*.75,Y-ra*.95,o.qa); if(o.qb) s+=tag(B+rb*.75,Y-rb*.95,o.qb);
  return s; };
// 가늘게 흐르는 액체: bend 0~1 휜 정도, rod 0 없음 · 1 + 막대 · 2 − 막대, c 액체 색
ART.chem2Stream=(w,d,h,o)=>{ const f=v=>v.toFixed(1), [a,b]=P(w*.3,d/2,h*.8), [,b0]=P(w*.3,d/2,6), H=b0-b, R=w*.8, bend=o.bend||0, ex=a+bend*R*.42, c=o.c||"#7fbce8";
  let s=disc(w*.3+bend*R*.2,d/2-bend*R*.2,0,w*.24,"rgba(120,160,200,.35)")+cyl(w*.3,d/2,h*.8,7,h*.2,MAT.steel);
  const q=`M${f(a)} ${f(b)}C${f(a)} ${f(b+H*.42)} ${f(a+bend*R*.4)} ${f(b+H*.55)} ${f(ex)} ${f(b0)}`;
  s+=`<path class="i" d="${q}" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:9;stroke-linecap:round"/><path class="i" d="${q}" style="fill:none;stroke:${c};stroke-width:5.5;stroke-linecap:round"/>`;
  if(o.rod){ const tx=a+R*.5, ty=b+H*.46, q2=`M${f(tx)} ${f(ty)}L${f(tx+R*.62)} ${f(ty-H*.34)}`, col=o.rod===1?"#d8eef8":"#8e72c9", t=o.rod===1?"+":"−";
    s+=`<path class="i" d="${q2}" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:17;stroke-linecap:round"/><path class="i" d="${q2}" style="fill:none;stroke:${col};stroke-width:12;stroke-linecap:round"/><circle cx="${f(tx)}" cy="${f(ty)}" r="11" style="fill:${o.rod===1?"var(--sun)":"var(--acc-l)"}"/><text class="w" x="${f(tx)}" y="${f(ty)}" font-size="15" style="fill:#1c2940">${t}</text>`; }
  return s; };
// 층이 있는 비커: lay=[[높이 0~1, [윗면, 옆, 그늘]],…] 아래층부터
ART.chem2Jar=(w,d,h,o)=>{ const x=w/2, y=d/2, r=w*.42, [a,b]=P(x,y,0), L=o.lay||[[.6,["#bfe1f8","#7fbce8","#5a9acb"]]]; let s=disc(x,y,2,r,"rgba(200,220,235,.5)"), z=2;
  for(const [v,c] of L){ const t=v*h*.86; if(t>1) s+=cyl(x,y,z,r*.95,t,c); z+=t; }
  return s+cyl(x,y,0,r,h,["rgba(255,255,255,.16)","rgba(255,255,255,.14)","rgba(255,255,255,.16)"])+[.25,.45,.65,.85].map(k=>`<path class="i" d="M${(a-r*RX*.5).toFixed(1)} ${(b+r*RY*.85-h*k).toFixed(1)}q8 3 16 4" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:1.6;opacity:.6"/>`).join(""); };
Object.assign(SIZE,{chem2Bond:[120,120,90],chem2Stream:[130,80,230],chem2Jar:[100,100,120]});

/* ───── 소금이 만들어지는 법: 에너지 계단, 세기 견주기 ───── */
{
  const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z], sg=v=>(v>0?"+":v<0?"−":"")+num(Math.abs(v));
  // 보른–하버 순환(kJ/mol): 승화 107, Cl₂ 결합의 절반 122, 이온화 496, 전자 친화 −349, 격자 −787
  const LAD=[["처음","Na 고체 + ½Cl₂",0],["Na 날리기","Na 기체",107],["Cl₂ 쪼개기","Cl 원자",122],["전자 떼기","Na⁺ + 전자",496],["전자 받기","Cl⁻ 이온",-349],["모여 쌓이기","NaCl 결정",-787]];
  const CUM=LAD.reduce((a,l,i)=>(a.push((i?a[i-1]:0)+l[2]),a),[]), U=i=>-300+i*120, ZL=i=>50+(CUM[i]+411)*.2;
  const stair=S=>{ const k=S.bh, B=[], L=[], W=[];
    LAD.forEach((l,i)=>{ const [cx,cy]=at(U(i),0), b=part("bar","lv"+i,cx,cy,{w:64,d:64,h:8,z:ZL(i),m:i===k?"sun":i<k?"acc":"off"}); B.push(b); L.push(above(b,i?sg(l[2]):"출발",{tone:i===k?"sun":i<k?"":"mute",dy:i===k?-74:-24})); });
    for(let i=0;i<k;i++){ const up=LAD[i+1][2]>0; W.push({p:[at(U(i)+50,0,ZL(i)+4),at(U(i)+62,0,ZL(i)+4),at(U(i)+62,0,ZL(i+1)+4),at(U(i+1)-50,0,ZL(i+1)+4)],tone:up?"bad":"acc",arrow:1}); }
    const z=ZL(k)+8, g=k===5?16:22, sx=k<2?-10:0, [nx,ny]=at(U(k)-g+sx,0), [lx,ly]=at(U(k)+g+sx,0);
    B.push(part("atomO","sna",nx,ny,{el:"Na",w:30,d:30,h:44,z,q:k>=3?"+":""}),part("atomO","scl",lx,ly,{el:"Cl",w:30,d:30,h:44,z,q:k>=4?"−":""}));
    if(k<2){ const [mx,my]=at(U(k)+g+sx+29,0); B.push(part("atomO","scl2",mx,my,{el:"Cl",w:30,d:30,h:44,z})); }
    if(k===3){ const [ex,ey]=at(U(k)+4,0); B.push(part("atomO","se",ex,ey,{el:"H",c:"var(--sun)",text:"",w:12,d:12,h:18,z:z+40})); }
    return {B,L,W,V:[at(-370,0,0),at(370,0,300)]}; };
  // 이온 반지름(pm), 격자 에너지(kJ/mol), 녹는점(°C)
  const CMP=[["NaF","Na","F",1,102,133,923,993],["NaCl","Na","Cl",1,102,181,787,801],["NaBr","Na","Br",1,102,196,747,747],["NaI","Na","I",1,102,220,704,661],["KCl","K","Cl",1,138,181,717,770],["MgO","Mg","O",2,72,140,3791,2852]];
  const rel=c=>c[3]*c[3]*283/(c[4]+c[5]);
  const pairs=S=>{ const c=CMP[S.ion], q=c[3], ZC=95, K=.3, sep=(c[4]+c[5])*K/1.2247, u0=-250, hp=c[4]*K/(.42*(EL[c[1]]?.[3]||1)), hn=c[5]*K/(.42*(EL[c[2]]?.[3]||1)), [ax,ay]=at(u0,0), [bx,by]=at(u0+sep,0);
    const ca=part("atomO","cat",ax,ay,{el:c[1],w:40,d:40,h:hp,z:ZC-hp/2,q:q>1?"2+":"+"}), an=part("atomO","ani",bx,by,{el:c[2],w:40,d:40,h:hn,z:ZC-hn/2,q:q>1?"2−":"−",...(c[2]==="Br"?{c:"#b5562f"}:{})});
    const B=CMP.map((d,i)=>{ const [x,y]=at(-20+i*66,-30); return part("bar","le"+i,x,y,{w:40,d:40,h:Math.max(6,d[6]*.045),m:i===S.ion?"sun":"steel",grow:1,delay:i*40}); });
    const r0=at(u0,80,0), r1=at(u0+sep,80,0), tk=p=>({p:[[p[0],p[1],0],[p[0],p[1],14]],tone:"solid"}), mm=at(u0+sep/2,80,0);
    return {B:[ca,an,...B],L:[...B.map((b,i)=>(i%2?under:above)(b,CMP[i][0],{tone:i===S.ion?"sun":"mute"})),{id:"rl",x:mm[0],y:mm[1],z:0,dy:28,text:`${c[4]+c[5]} pm`}],W:[{p:[r0,r1],tone:"solid"},tk(r0),tk(r1)],V:[at(-330,0,0),at(330,-30,190)]}; };
  more(KEEP["salt"],{init:{bh:0,ion:1},goals:[["에너지 계단으로 더하기",0],["이온 결합의 세기 견주기",1]],steps:[
    {n:"에너지 계단",k:"직접 해보기",h:"고체 나트륨에서 소금까지",legend:"널리 쓰는 측정값(kJ/mol)으로 더했어요. 판의 높이가 에너지예요.",
     b:`<p>실제로는 고체 나트륨과 염소 기체(Cl₂)에서 시작해요. 계단을 하나씩 밟으며 드는 에너지와 나오는 에너지를 더해 봐요.</p>`,
     c:S=>ctl(range("계단","bh",S.bh,0,5,1,LAD[S.bh][0],"처음","결정"))+`<p>${S.bh?`${LAD[S.bh][0]}: <b>${sg(LAD[S.bh][2])}</b>, 지금까지 합 <b>${sg(CUM[S.bh])}</b> kJ/mol.`:"오른쪽으로 밀어 계단을 밟아 보세요."}${S.bh===5?" 실험으로 잰 소금의 생성 에너지 −411과 같아요.":S.bh===3?" 가장 높은 계단이에요.":""}</p>`,
     r:`처음과 끝이 같으면 어느 길로 가도 에너지 합은 같아요. 이 생각으로 직접 재기 어려운 격자 에너지를 구해요.`,
     hud:S=>[["지금",LAD[S.bh][1],0],["이번 계단",S.bh?sg(LAD[S.bh][2]):"–",1],["지금까지 합",sg(CUM[S.bh])+" kJ/mol",1]],
     scene:stair},
    {n:"세기 견주기",k:"직접 해보기",h:"작고 전하가 클수록 단단해요",legend:"이온 반지름과 격자 에너지는 널리 쓰는 측정값이에요. 공 크기는 반지름 비율대로예요.",
     b:`<p>+와 −가 당기는 힘은 <b>전하의 곱</b>이 클수록, 두 이온이 <b>가까울수록</b> 세요. 결정을 모두 떼어 내는 데 드는 에너지로 견줘 봐요.</p>`,
     c:S=>{ const c=CMP[S.ion]; return ctl(picks("물질","ion",CMP.map(c=>c[0]),S.ion))+`<p>${c[3]}×${c[3]} ÷ ${c[4]+c[5]} pm로 어림하면 NaCl의 <b>${rel(c).toFixed(2)}배</b>, 실제로 잰 값은 <b>${(c[6]/787).toFixed(2)}배</b>예요. 녹는점은 ${num(c[7])}°C예요.</p>`; },
     r:`MgO는 전하가 2배씩이라 힘이 4배를 넘어요. 2,852°C에서야 녹아서 쇳물을 다루는 가마의 안쪽 벽돌로 써요.`,
     hud:S=>{ const c=CMP[S.ion]; return [["이온 사이",c[4]+c[5]+" pm",0],["격자 에너지",num(c[6])+" kJ/mol",1],["녹는점",num(c[7])+"°C",1]]; },
     scene:pairs}
  ]});
}

/* ───── 전자를 나눠 갖기: 손의 개수, 배위 결합 ───── */
{
  const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z];
  const VAL=[["F",7,"HF"],["O",6,"H₂O"],["N",5,"NH₃"],["C",4,"CH₄"]], MOL=[{a:[["F",-.3,0,0],["H",.62,0,0]],b:[[0,1]]},MOLS.H2O,MOLS.NH3,MOLS.CH4];
  const LOW=[["H",0,-.35,.99],["H",.86,-.35,-.5],["H",-.86,-.35,-.5]], NH3={a:[["N",0,0,0],...LOW],b:[[0,1],[0,2],[0,3]]}, NH4={a:[["N",0,0,0],["H",0,1.05,0],...LOW],b:[[0,1],[0,2],[0,3],[0,4]]};
  const hands=S=>{ const [e,v,nm]=VAL[S.el2], [sx,sy]=at(-170,0), [mx,my]=at(150,0), sh=part("shellO","sh",sx,sy,{el:e,n:[2,v],on:2,w:120,d:90,h:170}), mo=part("molO","mo",mx,my,{mol:MOL[S.el2],w:120,d:100,h:160});
    return {B:[sh,mo],L:[under(sh,`${e}: 바깥 전자 ${v}개`,{tone:"sun"}),under(mo,nm)],W:[{p:[at(-75,0,80),at(55,0,80)],tone:"solid",arrow:1}]}; };
  const ease=t=>t*t*(3-2*t);
  const dock=S=>{ const t=Math.min(1,S.cb), done=t>=1, [cx,cy]=at(-40,0), H=170, k=H*.27, zN=H/2, zT=zN+1.05*Math.cos(12*Math.PI/180)*k, e=ease(t);
    const mo=part("molO","nh",cx,cy,{w:130,d:110,h:H,mol:done?NH4:NH3}), B=[mo], L=[under(mo,done?"NH₄⁺ 암모늄 이온":"NH₃ 암모니아",{tone:done?"sun":""})];
    const zd=zN+.6*k+6; B.push(part("atomO","e0",cx+12.5,cy-.5,{el:"H",c:"var(--sun)",text:"",w:10,d:10,h:18,z:zd-9}),part("atomO","e1",cx-.5,cy+12.5,{el:"H",c:"var(--sun)",text:"",w:10,d:10,h:18,z:zd-9}));
    if(!done){ const p=[cx+130*(1-e),cy-130*(1-e),zT+80*(1-e)], hp=part("atomO","hp",p[0],p[1],{el:"H",w:30,d:30,h:50,z:p[2]-25,q:"+"}); B.push(hp); L.push(above(hp,"H⁺ 전자 0개",{tone:"mute"})); if(t<.35) L.push({id:"lpl",x:cx-80,y:cy+80,z:zd,dy:0,text:"혼자 가진 전자쌍",tone:"sun"}); }
    return {B,L,V:[at(-220,0,0),at(200,0,260)]}; };
  const cov=KEEP["covalent"];
  more(cov,{init:{el2:1,cb:0},acts:{dock:(S,dt=.016)=>{ S.cb=Math.min(1,S.cb+dt*.7); return S.cb<1; },undock:S=>{ S.cb=0; }},goals:[["원자마다 손의 개수",0],["한쪽이 내놓는 배위 결합",1]],steps:[
    {n:"손의 개수",k:"직접 해보기",h:"원자마다 잡는 손의 수가 달라요",legend:"원자는 공, 결합은 막대로 그렸어요. 모양은 실제 각도에 가까워요.",
     b:`<p>바깥 전자가 8개가 되려면 몇 개가 모자랄까요? 모자란 수만큼 전자쌍을 나눠요. 이 수가 결합하는 <b>손의 개수</b>예요.</p>`,
     c:S=>{ const [e,v,nm]=VAL[S.el2]; return ctl(picks("가운데 원자","el2",VAL.map(x=>x[0]),S.el2))+`<p>8 − ${v} = <b>${8-v}개</b>. 수소 ${8-v}개와 손을 잡아 <b>${nm}</b>가 돼요. ${v===4?"남는 전자쌍이 없어요.":`혼자 가진 전자쌍이 ${(2*v-8)/2}쌍 남아요.`}</p>`; },
     r:`손이 4개인 탄소는 다른 탄소와 사슬과 고리를 길게 이어요. 그래서 탄소가 든 물질은 셀 수 없이 많아요.`,
     hud:S=>{ const v=VAL[S.el2][1]; return [["바깥 전자",v+"개",0],["손",8-v+"개",1],["혼자 가진 전자쌍",v-4+"쌍",0]]; },
     scene:hands},
    {n:"한쪽이 내기",k:"직접 해보기",h:"전자쌍을 한쪽이 몽땅 내놓아요",legend:"전자는 작은 노란 점이에요. 모양은 실제 각도에 가까워요.",
     b:`<p>암모니아의 질소에는 혼자 가진 전자쌍이 있어요. 전자가 없는 수소 이온(H⁺)이 오면 이 쌍을 통째로 함께 써요. 이것이 <b>배위 결합</b>이에요.</p>`,
     c:S=>ctl(S.cb<1?playBtn("dock","H⁺ 다가가기",16):act("undock","처음으로",1))+`<p>${S.cb<=0?"질소 위의 두 점이 혼자 가진 전자쌍이에요.":S.cb<1?"H⁺가 전자쌍 쪽으로 끌려와요.":"<b>암모늄 이온</b>이 됐어요. 생기고 나면 네 결합은 서로 구별할 수 없어요."}</p>`,
     r:`물의 산소도 같은 방법으로 H⁺를 붙잡아 H₃O⁺가 돼요. 산과 염기는 다른 레슨에서 자세히 다뤄요.`,
     hud:S=>[["질소의 결합",S.cb>=1?"4개":"3개",1],["H⁺가 가져온 전자","0개",0],["전하",S.cb>=1?"+1 (이온 전체)":"NH₃ 0, H⁺ +1",0]],
     scene:dock}
  ]});
  const en0=cov.enter; cov.enter=S=>{ en0?.(S); if(S.step===6) S.cb=0; };
}

/* ═════════ 치우친 전자 ═════════ */
const POLAR=(()=>{
  const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z], f2=v=>v.toFixed(2);
  const EN={H:2.2,C:2.55,N:3.04,O:3.44,F:3.98,Na:.93,Mg:1.31,Cl:3.16,Br:2.96,I:2.66,Cs:.79}, CB={Br:"#b5562f",Cs:"#b48be0"};
  const bond=(id,u,o)=>{ const [x,y]=at(u,0); return part("chem2Bond",id,x,y,{w:120,d:120,h:90,...(CB[o.ea]?{ca:CB[o.ea]}:{}),...(CB[o.eb]?{cb:CB[o.eb]}:{}),...o}); };
  // 차이를 재는 띠: 0~3.3을 가로로
  const ZN=[[0,.4,"무극성","mute"],[.4,1.7,"극성","sun"],[1.7,3.3,"이온 쪽","bad"]], SU=d=>-200+d*121;
  const strip=d=>{ const W=ZN.map(([a,b,,t])=>({p:[at(SU(a)+2,150,0),at(SU(b)-2,150,0)],tone:t+" thick"})), [mx,my]=at(SU(Math.min(3.3,d)),150), mk=part("atomO","mk",mx,my,{el:"H",c:"var(--ink)",text:"",w:16,d:16,h:28,z:0});
    return {B:[mk],W,L:[...ZN.map(([a,b,t,tn],i)=>{ const p=at((SU(a)+SU(b))/2,150); return {id:"zn"+i,x:p[0],y:p[1],z:0,dy:30,text:t,tone:"mute"}; }),{id:"mkl",x:mx,y:my,z:28,dy:-22,text:`차이 ${f2(d)}`,tone:"sun"}]}; };
  const PA=["H","C","Na","Mg"], PB=["C","N","O","F","Cl"], ab=S=>{ const a=PA[S.pa], b=PB[S.pb]; return {a,b,d:Math.abs(EN[b]-EN[a])}; };
  const kind=d=>d<.4?["무극성 공유","고르게 나누는 <b>무극성 공유 결합</b>"]:d<1.7?["극성 공유","한쪽으로 치우친 <b>극성 공유 결합</b>"]:["이온 결합 쪽","전자를 거의 넘겨주는 <b>이온 결합</b> 쪽"];
  const bondOf=(a,b,d,ionic)=>ionic?{ea:a,eb:b,n:0,len:190,ra:90*.3*(EL[a]?.[3]||1)*.75,sh:1,qa:"+",qb:"−",ne:2}:{ea:a,eb:b,n:1,len:150,sh:Math.min(.8,d/2.2),qa:d<.4?"":"δ+",qb:d<.4?"":"δ−"};
  // 쌍극자 모멘트(D)와 결합 길이(pm)
  const HX=[["HF","F",1.82,92],["HCl","Cl",1.08,127],["HBr","Br",.82,141],["HI","I",.44,161]], dq=i=>HX[i][2]*3.336e-30/(1.602e-19*HX[i][3]*1e-12);
  // 분자 전체: 결합마다 전기음성도 차이를 화살표로 더해요
  const T1=Math.sqrt(8/9), T2=Math.sqrt(2/3), T3=Math.sqrt(2/9), TH=[[0,1,0],[0,-1/3,T1],[T2,-1/3,-T3],[-T2,-1/3,-T3]], sc=(v,k)=>v.map(x=>x*k);
  const CCL4={a:[["C",0,0,0],...TH.map(v=>["Cl",...sc(v,1.77)])],b:[[0,1],[0,2],[0,3],[0,4]]}, CHCL3={a:[["C",0,0,0],["H",...sc(TH[0],1.09)],...TH.slice(1).map(v=>["Cl",...sc(v,1.77)])],b:[[0,1],[0,2],[0,3],[0,4]]};
  const MO=[["CO₂",MOLS.CO2,0],["H₂O",MOLS.H2O,1.85],["CCl₄",CCL4,0],["CHCl₃",CHCL3,1.04]];
  const net=i=>{ const m=MO[i][1], [c,...r]=m.a, v=[0,0,0]; r.forEach(([e,...p])=>{ const q=p.map((x,j)=>x-c[j+1]), l=Math.hypot(...q), k=(EN[e]-EN[c[0]])/l; q.forEach((x,j)=>v[j]+=x*k); }); return v; };
  const nlen=i=>{ const v=net(i); return Math.hypot(...v)<1e-6?0:Math.hypot(...v); };
  const WO={a:[["O",.3,0,0],["H",-.3,.76,0],["H",-.3,-.76,0]],b:[[0,1],[0,2]]}, WH={a:[["O",-.3,0,0],["H",.3,.76,0],["H",.3,-.76,0]],b:[[0,1],[0,2]]};
  const OIL={a:[["C",-1.9,-.3,0],["C",-1.14,.3,0],["C",-.38,-.3,0],["C",.38,.3,0],["C",1.14,-.3,0],["C",1.9,.3,0]],b:[[0,1],[1,2],[2,3],[3,4],[4,5]]};
  const SB=[["Cl₂","Cl","Cl",0],["HCl","H","Cl",0],["HF","H","F",0],["NaCl","Na","Cl",1],["CsF","Cs","F",1]];
  const SBT=["똑같이 나눠요. 작은 분자라 −34°C에서 끓는 기체예요.","치우쳤지만 여전히 분자예요. −85°C에서 끓는 기체예요.","1.7을 넘지만 <b>분자</b>예요. 19.5°C에서 끓어요. 기준은 어림일 뿐이에요.","전자를 넘겨준 <b>이온 결정</b>이에요. 801°C에서 녹아요.","차이가 가장 커요. 682°C에서 녹는 <b>이온 결정</b>이에요."];
  const WATER=["#bfe1f8","#7fbce8","#5a9acb"], OILC=["#fbe9a6","#f0cf5a","#d6b23a"], SES=["#f3d79a","#e0b45a","#c4963c"], MIXC=["#d7ecf6","#a9d3ea","#80b4d3"];
  const MX=[["물","에탄올",1,"섞여요","둘 다 극성이라 서로 붙잡으며 고르게 섞여요."],["물","식용유",0,"두 층","물 분자끼리 꼭 붙잡아 기름을 밀어내요. 가벼운 기름이 위로 떠요."],["식용유","참기름",1,"섞여요","둘 다 무극성이라 서로 밀어낼 까닭이 없어서 잘 섞여요."],["물","소금",1,"녹아요","물 분자의 −쪽과 +쪽이 이온을 하나씩 둘러싸서 녹아요."]];
  const PIC={물:MOLS.H2O,에탄올:MOLS.C2H5OH,식용유:OIL,참기름:OIL}, POL={물:"극성",에탄올:"극성",식용유:"무극성",참기름:"무극성",소금:"이온"};
  return {id:"polar",title:"치우친 전자",sub:"전자쌍이 한쪽으로 쏠리면 분자에 +쪽과 −쪽이 생겨요.",legend:"전기음성도는 폴링 값이에요.",key:"극성 무극성 전기음성도 부분 전하 쌍극자 모멘트",
    init:()=>({step:0,pa:0,pb:4,hx:1,mo:1,liq:0,rod:1,sb:1,mix:0}),
    goals:[["전자쌍 줄다리기",0],["차이로 결합 어림하기",1],["부분 전하 계산",2],["분자 전체의 극성",3],["극성을 눈으로 보기",4],["공유와 이온의 이어짐",5],["끼리끼리 섞이기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["수소","2.20",0],["염소","3.16",0],["더 세게 당기는 쪽","염소",1]];
      if(s===1){ const e=ab(S); return [["차이",f2(e.d),1],["어림",kind(e.d)[0],1]]; }
      if(s===2) return [["쌍극자 모멘트",HX[S.hx][2]+" D",0],["결합 길이",HX[S.hx][3]+" pm",0],["부분 전하","±"+f2(dq(S.hx)),1]];
      if(s===3) return [["화살표 합",f2(nlen(S.mo)),1],["실제로 잰 값",MO[S.mo][2]+" D",0],["분자",nlen(S.mo)>.05?"극성":"무극성",1]];
      if(s===4) return [["액체",S.liq?"식용유 (무극성)":"물 (극성)",0],["휘는 정도",!S.rod?"없음":S.liq?"거의 없음":"크게",1]];
      if(s===5){ const [n,a,b,io]=SB[S.sb]; return [["차이",f2(Math.abs(EN[b]-EN[a])),1],["모습",io?"이온 결정":"분자",1]]; }
      const m=MX[S.mix]; return [[m[0],POL[m[0]],0],[m[1],POL[m[1]],0],["결과",m[3],1]]; },
    steps:[
      {n:"줄다리기",k:"개념",h:"전자쌍을 서로 당겨요",
       b:`<p>결합한 두 원자는 가운데 전자쌍을 두고 <b>줄다리기</b>를 해요. 염소가 수소보다 세게 당겨서 전자쌍이 염소 쪽으로 기울어요.</p><p>이렇게 치우친 결합이 <b>극성 공유 결합</b>이에요.</p>`,
       r:`당기는 힘을 숫자로 나타낸 것이 전기음성도예요. 플루오린이 3.98로 가장 커요.`,
       scene:()=>{ const b=bond("bd",0,{ea:"H",eb:"Cl",len:150,sh:.35,qa:"δ+",qb:"δ−"}), [px,py]=at(-280,0), [qx,qy]=at(280,0), pa=part("person","pa",px,py,{w:40,d:40,h:70,m:"sun"}), pb=part("person","pb",qx,qy,{w:40,d:40,h:70,m:"acc"});
         return {B:[pa,b,pb],W:[{p:[at(-262,0,38),at(-80,0,45)],tone:"solid"},{p:[at(92,0,45),at(262,0,38)],tone:"solid"}],L:[under(pa,"수소 2.20"),under(pb,"염소 3.16"),{id:"cap",x:0,y:0,z:45,dy:-62,text:"전자쌍이 염소 쪽으로",tone:"sun"}]}; }},
      {n:"어림하기",k:"직접 해보기",h:"차이로 결합의 종류를 어림해요",legend:"경계 0.4와 1.7은 흔히 쓰는 어림 기준이에요.",
       b:`<p>두 원자의 전기음성도 차이를 계산해 봐요. 작으면 고르게 나누고, 크면 치우치고, 아주 크면 전자를 거의 넘겨줘요.</p>`,
       c:S=>{ const e=ab(S); return ctl(picks("원자 A","pa",PA,S.pa)+picks("원자 B","pb",PB,S.pb))+`<p>${e.b} ${f2(EN[e.b])} − ${e.a} ${f2(EN[e.a])} = <b>${f2(e.d)}</b> → ${kind(e.d)[1]}이에요.</p>`; },
       scene:S=>{ const e=ab(S), st=strip(e.d), b=bond("bd",0,bondOf(e.a,e.b,e.d,e.d>=1.7)); return {B:[b,...st.B],W:st.W,L:[...st.L,{id:"cap",x:0,y:0,z:45,dy:-62,text:kind(e.d)[0],tone:e.d>=1.7?"bad":e.d>=.4?"sun":"mute"}],V:[at(-260,150,0),at(240,0,120)]}; }},
      {n:"부분 전하",k:"직접 해보기",h:"얼마나 치우쳤는지 재 봐요",legend:"쌍극자 모멘트와 결합 길이는 측정값이에요.",
       b:`<p>치우친 정도는 <b>쌍극자 모멘트</b>로 재요. 이 값을 결합 길이와 전자 하나의 전하로 나누면, 전자 몇 개만큼 옮겨 갔는지 나와요.</p>`,
       c:S=>{ const h=HX[S.hx]; return ctl(picks("분자","hx",HX.map(x=>x[0]),S.hx))+`<p>${h[2]} D ÷ (e × ${h[3]} pm) = <b>${f2(dq(S.hx))}</b>. 전자 ${f2(dq(S.hx))}개만큼 ${h[1]} 쪽으로 쏠렸어요. 완전한 이온이라면 1이에요.</p>`; },
       r:`D(디바이)는 쌍극자 모멘트의 단위로, 1 D는 3.34×10⁻³⁰ C·m예요. 아래로 갈수록 차이가 작아 덜 치우쳐요.`,
       scene:S=>{ const h=HX[S.hx], q=dq(S.hx), b=bond("bd",-170,{ea:"H",eb:h[1],len:h[3]*1.1,sh:q*1.6,qa:"δ+",qb:"δ−"}), B=HX.map((x,i)=>{ const [px,py]=at(40+i*75,40); return part("bar","dq"+i,px,py,{w:40,d:40,h:Math.max(6,dq(i)*300),m:i===S.hx?"sun":"steel",grow:1,delay:i*40}); });
         return {B:[b,...B],L:[...B.map((x,i)=>(i%2?under:above)(x,`${HX[i][0]} ${f2(dq(i))}`,{tone:i===S.hx?"sun":"mute"})),under(b,`${h[0]} ${h[3]} pm`)],V:[at(-300,0,0),at(300,40,150)]}; }},
      {n:"분자 전체",k:"직접 해보기",h:"쏠림 화살표를 모양대로 더해요",legend:"결합마다 전기음성도 차이를 화살표 길이로 삼아 실제 각도로 더했어요.",
       b:`<p>결합 하나하나가 치우쳐도 분자 전체는 아닐 수 있어요. 결합마다 전자가 쏠리는 쪽으로 화살표를 그리고 <b>모양대로 더해요</b>.</p>`,
       c:S=>{ const v=nlen(S.mo); return ctl(picks("분자","mo",MO.map(m=>m[0]),S.mo))+`<p>${[`두 화살표가 정반대라 합이 <b>0</b>이에요. 실제로 잰 값도 0 D예요.`,`굽은 모양이라 두 화살표가 산소 쪽으로 모여요. 합 <b>${f2(v)}</b>, 실제로 잰 값은 1.85 D예요.`,`네 화살표가 사방으로 고르게 퍼져서 합이 <b>0</b>이에요.`,`하나를 수소로 바꾸니 고르지 않아요. 합 <b>${f2(v)}</b>, 실제로 잰 값은 1.04 D예요.`][S.mo]}</p>`; },
       r:`물이 곧게 펴진 모양이었다면 극성이 없었을 거예요. 모양은 ‘분자의 모양’ 레슨에서 자세히 봐요.`,
       scene:S=>{ const [mx,my]=at(-70,0), m=part("molO","mo",mx,my,{mol:MO[S.mo][1],w:150,d:120,h:210}), v=net(S.mo), n=nlen(S.mo), up=v[1]>0, L0=n*60, zc=105, a=at(110,0,zc-(up?1:-1)*L0/2), e=at(110,0,zc+(up?1:-1)*L0/2);
         return {B:[m],W:n>.05?[{p:[a,e],tone:"bad",arrow:1}]:[],L:[under(m,MO[S.mo][0]),{id:"sum",x:e[0],y:e[1],z:n>.05?(up?e[2]:a[2]):zc,dy:n>.05?(up?-24:-24):0,text:n>.05?`합 ${f2(n)}`:"합 0",tone:n>.05?"bad":"mute"}],V:[at(-200,0,0),at(200,0,200)]}; }},
      {n:"물줄기",k:"직접 해보기",h:"문지른 막대에 물줄기가 휘어요",legend:"휘는 정도는 설명을 위해 그린 그림이에요.",
       b:`<p>빗을 머리에 문지르면 전기를 띠어요. 가늘게 흐르는 물에 가까이 대면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("흐르는 액체","liq",["물","식용유"],S.liq)+picks("가까이 대는 것","rod",["없음","+ 유리 막대","− 플라스틱 빗"],S.rod))+`<p>${!S.rod?"아무것도 없으면 곧게 떨어져요.":S.liq?"식용유 분자는 치우침이 거의 없어서 <b>거의 휘지 않아요</b>.":`물 분자가 돌아서 ${S.rod===1?"−쪽(산소)":"+쪽(수소)"}을 막대에 들이대요. 그래서 <b>+든 −든</b> 끌려와요.`}</p>`,
       r:`떨어지는 물방울이 전하를 조금 띠는 것도 함께 작용해요. 그래도 극성 액체가 훨씬 잘 휘어요.`,
       scene:S=>{ const [sx,sy]=at(-90,0), st=part("chem2Stream","st",sx,sy,{bend:S.rod?(S.liq?.06:1):0,rod:S.rod,c:S.liq?"#f0cf5a":"#7fbce8"}), [mx,my]=at(190,0), w=part("molO","wm",mx,my,{mol:S.liq?OIL:S.rod===1?WO:S.rod===2?WH:MOLS.H2O,w:110,d:90,h:S.liq?90:130,z:60,a:0,b:0});
         return {B:[st,w],L:[under(st,S.liq?"식용유":"물"),above(w,S.liq?"기름 분자 (일부)":S.rod?"물 분자가 돌아요":"물 분자",{tone:S.rod&&!S.liq?"sun":"mute"})],V:[at(-230,0,0),at(270,0,250)]}; }},
      {n:"이어진 띠",k:"직접 해보기",h:"공유와 이온 사이는 이어져 있어요",legend:"녹는점과 끓는점은 1기압에서 잰 값이에요.",
       b:`<p>차이가 커질수록 공유 결합은 조금씩 이온 결합을 닮아 가요. 칼로 자른 듯한 경계는 없어요.</p>`,
       c:S=>{ const [n,a,b]=SB[S.sb]; return ctl(picks("물질","sb",SB.map(x=>x[0]),S.sb))+`<p>차이 <b>${f2(Math.abs(EN[b]-EN[a]))}</b>. ${SBT[S.sb]}</p>`; },
       r:`이온 결정은 대개 실온에서 단단한 고체이고, 작은 분자는 기체나 액체인 경우가 많아요.`,
       scene:S=>{ const [n,a,b,io]=SB[S.sb], d=Math.abs(EN[b]-EN[a]), st=strip(d), bd=bond("bd",0,bondOf(a,b,d,io)); return {B:[bd,...st.B],W:st.W,L:[...st.L,{id:"cap",x:0,y:0,z:45,dy:-62,text:n,tone:io?"bad":"sun"}],V:[at(-260,150,0),at(240,0,120)]}; }},
      {n:"섞이는 짝",k:"직접 해보기",h:"끼리끼리 잘 섞여요",legend:"섞이는 모습을 간단히 그린 그림이에요.",
       b:`<p>극성 분자는 +쪽과 −쪽으로 서로 붙잡아요. 그래서 <b>극성은 극성끼리, 무극성은 무극성끼리</b> 잘 섞여요.</p>`,
       c:S=>ctl(picks("두 가지를 부어 봐요","mix",MX.map(m=>m[0]+" + "+m[1]),S.mix))+`<p>${MX[S.mix][4]}</p>`,
       r:`에탄올은 –OH 부분이 물과 붙잡아서 섞여요. 녹는 과정은 용해를 다루는 레슨에서 자세히 봐요.`,
       scene:S=>{ const [A,Bn]=MX[S.mix], [ax,ay]=at(-270,0), [bx,by]=at(-70,0), [jx,jy]=at(190,0), pa=part("molO","ma",ax,ay,{mol:PIC[A],w:110,d:90,h:A==="물"?120:90,a:A==="물"?25:0,b:A==="물"?12:0}), pb=Bn==="소금"?part("latticeO","mb",bx,by,{el:["Na","Cl"],n:2,w:70,d:70,h:70}):part("molO","mb",bx,by,{mol:PIC[Bn],w:110,d:90,h:90,a:Bn==="에탄올"?20:0,b:Bn==="에탄올"?10:0});
         const lay=[[[.62,MIXC]],[[.34,WATER],[.26,OILC]],[[.62,SES]],[[.62,WATER]]][S.mix], j=part("chem2Jar","jar",jx,jy,{lay});
         return {B:[pa,pb,j],L:[under(pa,`${A} (${POL[A]})`),under(pb,`${Bn} (${POL[Bn]})`),above(j,MX[S.mix][3],{tone:S.mix===1?"bad":"ok"}),{id:"plus",x:(ax+bx)/2,y:(ay+by)/2,z:45,dy:0,text:"+",tone:"mute"}],V:[at(-340,0,0),at(270,0,170)]}; }}
    ]};
})();

/* ═════════ 전자의 바다 ═════════ */
const METAL=(()=>{
  const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z], SUP={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
  const sci=v=>{ const e=Math.floor(Math.log10(v)); return `${(v/10**e).toFixed(1)}×10${String(e).replace(/[-0-9]/g,c=>SUP[c])}`; }, deg=v=>(v<0?"−":"")+num(Math.abs(v))+"°C";
  const NE=8.96/63.55*6.022e23;
  // 1. 덩어리 속 자유 전자
  const block=S=>{ const lat=part("latticeO","cu",0,0,{el:["Cu","Cu"],one:"Cu",n:3,w:150,d:150,h:150,r:.3}), B=[lat], L=[under(lat,"구리 덩어리")], W=[]; let i=0;
    for(const y of [-37,37]) for(const z of [37,112]){ W.push({p:[[-112,y,z],[112,y,z]],tone:"mute",over:1,flow:{n:3,dur:S.mdo===1?1.3:3+i*.5,tone:"sun",rev:S.mdo===1?0:i%2}}); i++; }
    for(const y of [-37,37]) for(const z of [37,112]) for(const x of [-40,38]){ const j=(y>0)+2*(z>50)+4*(x>0); B.push(part("atomO","fe"+j,x+(j%3)*6-6,y,{el:"H",c:"var(--sun)",text:"",w:10,d:10,h:16,z:z-8})); }
    if(S.mdo===1){ const a=part("bar","pn",-135,0,{w:14,d:150,h:150,m:"navy"}), b=part("bar","pp",135,0,{w:14,d:150,h:150,m:"sun"}); B.push(a,b); L.push(above(a,"−극",{tone:"mute"}),above(b,"+극",{tone:"sun"})); }
    if(S.mdo===2){ W.push({p:[[-250,50,330],[-20,-20,152]],tone:"sun",arrow:1,flow:go2(1.2,"sun",2)},{p:[[-20,-20,152],[210,-90,330]],tone:"sun",arrow:1,flow:go2(1.2,"sun",2)}); L.push({id:"lt",x:-250,y:50,z:330,dy:-20,text:"빛",tone:"sun"}); }
    return {B,L,W,V:[[-260,60,340],[220,-100,340],[150,150,0],[-150,-150,0]]}; };
  // 2. 층이 밀릴 때: 두 줄 이온 사이 위아래 힘(점전하)
  const SA=58, slabE=memo(s=>{ let e=0; for(let k=-14;k<=14;k++) for(let j=-14;j<=14;j++){ const ql=j%2?-1:1, qu=k%2?1:-1; e+=qu*ql/((k+s-j)**2+1)**1.5; } return e; }), F=s=>slabE(s)/Math.abs(slabE(0));
  const rows=S=>{ const salt=S.mat===1, f=salt?F(S.slip):-1, lift=salt?Math.max(0,f)*45:0, B=[], W=[];
    for(let j=-2;j<=2;j++){ const [x,y]=at(j*SA,0), el=salt?(j%2?"Cl":"Na"):"Cu"; B.push(part("atomO","lo"+j,x,y,{el,w:40,d:40,h:60,z:40,q:salt?(j%2?"−":"+"):"+"})); }
    for(let k=-2;k<=2;k++){ const [x,y]=at(k*SA+S.slip*SA,0), el=salt?(k%2?"Na":"Cl"):"Cu"; B.push(part("atomO","up"+k,x,y,{el,w:40,d:40,h:60,z:110+lift,q:salt?(k%2?"+":"−"):"+"})); }
    if(!salt) W.push({p:[at(-170,0,105),at(170+S.slip*SA,0,105)],tone:"mute",over:1,flow:go2(2.4,"sun",5)},{p:[at(-170,0,35),at(170,0,35)],tone:"mute",over:1,flow:{n:4,dur:3,tone:"sun",rev:1}});
    const cap=salt?(f<-.02?`끌림 ${pct(-f)}`:f>.02?"밀어내요! 쪼개져요":"힘이 거의 없어요"):"전자 바다가 붙잡아요";
    return {B,W,L:[{id:"cap",x:0,y:0,z:170+lift,dy:-30,text:cap,tone:salt&&f>.02?"bad":salt?"mute":"sun"},{id:"mt",x:0,y:0,z:40,dy:60,text:salt?"소금: Na⁺와 Cl⁻":"금속: Cu⁺와 자유 전자",tone:"mute"}],V:[at(-230,0,0),at(260,0,230)]}; };
  // 3. 금박: 금 1 g
  const TH=[100,10,1,.1], VOL=1/19.32, area=i=>VOL/(TH[i]*1e-4), lay=i=>TH[i]*1e3/.288, ar=a=>a>=1000?(a/1e4).toFixed(2)+" m²":(a<10?a.toFixed(1):num(a))+" cm²", tl=i=>TH[i]>=100?"0.1 mm":TH[i]+" µm";
  const CMPA=["우표 한 장쯤이에요.","명함 한 장쯤이에요.","A4 종이에 조금 못 미쳐요.","A4 종이 8장쯤이에요."];
  // 4. 쌓기
  const PK=[["바둑판","Ag",Math.PI/6,"공 1개 ÷ 상자 (2r)³"],["가운데 하나 더","Fe",Math.PI*Math.sqrt(3)/8,"공 2개 ÷ 상자 (4r/√3)³"],["면마다 하나 더","Cu",Math.PI/(3*Math.SQRT2),"공 4개 ÷ 상자 (2√2r)³"]];
  const PKT=["이렇게 성기게 쌓는 금속은 아주 드물어요.","철, 나트륨, 텅스텐이 이렇게 쌓여요.","구리, 알루미늄, 금, 은이 이렇게 쌓여요. 가장 촘촘한 방법이에요."];
  const cell=i=>{ const e=PK[i][1], r=.46*EL[e][3]*1.55, s=i===0?r:i===1?2*r/Math.sqrt(3):Math.SQRT2*r, a=[]; for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]) a.push([e,x*s,y*s,z*s]); if(i===1) a.push([e,0,0,0]); if(i===2) for(const v of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) a.push([e,...v.map(t=>t*s)]); return {a,b:[]}; };
  // 5. 합금: 24칸 중 금
  const KT=[24,18,14], ORD=(()=>{ const r=rng(11), a=seq(24,i=>i); for(let i=23;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  const layer=K=>{ const other=new Map(ORD.slice(0,24-K).map((p,i)=>[p,i%2?"Ag":"Cu"])); return {a:seq(24,p=>[other.get(p)||"Au",((p%6)-2.5)*1.62,(Math.floor(p/6)-1.5)*1.62,0]),b:[]}; };
  // 6. 녹는점(°C)과 금속 반지름(pm)
  const MP=[[["Li",181,152],["Na",98,186],["K",64,227],["Rb",39,248],["Cs",28,265]],[["Na",98,186,"+"],["Mg",650,160,"2+"],["Al",660,143,"3+"]],[["Hg",-39,151],["Ga",30,135],["Fe",1538,126],["W",3422,139]]];
  const MPT=["Li에서 Cs로 갈수록 원자가 커져서 붙잡는 힘이 약해져요. 녹는점이 181°C에서 28°C까지 내려가요.","Na, Mg, Al은 전자를 1, 2, 3개씩 바다에 내놓아요. 녹는점이 98°C에서 660°C로 올라가요.","수은은 실온에서 액체예요. 텅스텐은 3,422°C에서야 녹아서 전구 필라멘트로 썼어요."];
  const MC={Rb:"#b48be0",Cs:"#a678d8",Hg:"#7d8996",Ga:"#6f7b8c",W:"#55606e"};
  // 7. 숟가락: 열전도율(W/m·K)
  const SP=[["은",429],["구리",401],["알루미늄",237],["스테인리스",16],["나무",.15]], qW=k=>k*5e-5*60/.15, w2=v=>v>=1?v.toFixed(1):v>=.1?v.toFixed(2):v.toFixed(3);
  return {id:"metal",title:"전자의 바다",sub:"금속 원자는 바깥 전자를 내놓고 함께 써요. 그래서 금속다운 성질이 생겨요.",legend:"원자는 공, 자유 전자는 흐르는 노란 알갱이로 그렸어요.",key:"금속 결합 자유 전자 전성 연성 합금 열전도",
    init:()=>({step:0,mdo:1,mat:0,slip:0,th:2,pk:2,kt:1,grp:0,sp:1}),
    goals:[["자유 전자가 하는 일",0],["펴지는 금속, 깨지는 소금",1],["얇게 펴지는 금",2],["빈틈 적게 쌓기",3],["섞어서 단단하게",4],["제각각인 녹는점",5],["열을 나르는 전자",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["구리 1 cm³의 자유 전자",sci(NE)+"개",1],["전류",S.mdo===1?"흘러요":"없어요",0]];
      if(s===1){ const f=F(S.slip); return [["밀린 거리",S.slip+"칸",0],["두 층 사이",S.mat?(f<-.02?"끌림":f>.02?"밀림":"거의 0"):"끌림 그대로",1]]; }
      if(s===2) return [["두께",tl(S.th),0],["넓이",ar(area(S.th)),1],["원자 층","약 "+big(lay(S.th))+"겹",0]];
      if(s===3) return [["공이 차지한 몫",(PK[S.pk][2]*100).toFixed(1)+"%",1],["빈틈",(100-PK[S.pk][2]*100).toFixed(1)+"%",0]];
      if(s===4){ const K=KT[S.kt]; return [["금",K+" / 24",1],["다른 원자",24-K+"개",0]]; }
      if(s===5){ const g=MP[S.grp], hi=g.reduce((a,b)=>b[1]>a[1]?b:a), lo=g.reduce((a,b)=>b[1]<a[1]?b:a); return [["가장 높음",`${hi[0]} ${deg(hi[1])}`,1],["가장 낮음",`${lo[0]} ${deg(lo[1])}`,1]]; }
      const [n,k]=SP[S.sp]; return [["열전도율",(k<1?k:num(k))+" W/m·K",0],["1초에 오는 열",w2(qW(k))+" W",1]]; },
    steps:[
      {n:"반짝이고 통해요",k:"직접 해보기",h:"자유 전자가 하는 일",legend:"구리의 밀도 8.96 g/cm³, 1몰 63.55 g, 원자마다 전자 1개로 계산했어요.",
       b:`<p>금속 원자는 바깥 전자를 내놓고 <b>+이온</b>이 돼요. 내놓은 전자는 이온 사이를 자유롭게 돌아다니는 <b>자유 전자</b>가 되어 전기와 빛을 다뤄요.</p>`,
       c:S=>ctl(picks("해 볼 일","mdo",["그대로 두기","전지 잇기","빛 비추기"],S.mdo))+`<p>${["전자가 이리저리 돌아다녀도 한쪽으로 흐르지는 않아요.","전자들이 −극에서 +극 쪽으로 한꺼번에 흘러요. 이것이 <b>전류</b>예요.","표면의 자유 전자가 빛을 받아 흔들리며 거의 다 되돌려 보내요. 그래서 <b>반짝여요</b>."][S.mdo]} 구리 1 cm³에는 자유 전자가 약 <b>${sci(NE)}개</b>예요.</p>`,
       r:`소금은 녹여야 전기가 통했지만 금속은 고체 그대로 통해요. 구리는 원자 하나가 전자 하나를 바다에 내놓아요.`,
       scene:block},
      {n:"두드리면",k:"직접 해보기",h:"금속은 펴지고 소금은 깨져요",legend:"두 줄로 줄인 모형이에요. 소금의 힘은 이온을 점전하로 보고 계산했어요.",
       b:`<p>망치로 치면 위층이 옆으로 밀려요. 금속은 <b>전자 바다</b>가 어느 자리에서나 이온을 붙잡아 줘요. 소금은 어떨까요?</p>`,
       c:S=>{ const f=F(S.slip); return ctl(picks("재료","mat",["금속","소금"],S.mat)+range("위층 밀기","slip",S.slip,0,1,.25,S.slip+"칸","그대로","한 칸"))+`<p>${!S.mat?(S.slip?"밀려도 전자 바다가 그대로 붙잡아서 <b>얇게 펴져요</b>.":"위층을 밀어 보세요."):f<-.02?`+ 위에 −가 있어 서로 당겨요. 끌림이 처음의 ${pct(-f)}예요.`:f>.02?"같은 전하끼리 마주 봐서 밀어내요. 그래서 소금은 <b>쪼개져요</b>.":"끌림과 밀림이 비겨서 힘이 거의 없어요."}</p>`; },
       r:`금속이 얇게 펴지는 성질을 전성, 가늘게 늘어나는 성질을 연성이라고 해요. 그래서 전선과 알루미늄 포일을 만들어요.`,
       scene:rows},
      {n:"금박",k:"직접 해보기",h:"금 1 g을 얼마나 넓게 펼까요",legend:"금의 밀도 19.32 g/cm³, 원자 지름 약 0.29 nm로 계산했어요.",
       b:`<p>금은 가장 잘 펴지는 금속이에요. 금 1 g을 두드려 얇게 펴면 넓이는 <b>부피 ÷ 두께</b>예요.</p>`,
       c:S=>ctl(range("두께","th",S.th,0,3,1,tl(S.th),"0.1 mm","0.1 µm"))+`<p>0.0518 cm³ ÷ ${tl(S.th)} = <b>${ar(area(S.th))}</b>. ${CMPA[S.th]} 원자로는 약 ${big(lay(S.th))}겹 두께예요.</p>`,
       r:`금박은 0.1 µm쯤까지 얇게 만들어요. 이렇게 얇으면 빛이 살짝 비쳐 보여요.`,
       scene:S=>{ const a=area(S.th), side=6+Math.sqrt(a)*3.9, g=part("ingotO","gold",90,-30,{el:"Au",w:side,d:side,h:[26,14,7,3][S.th]}), p=part("pad","a4",-220,130,{w:82,d:116,h:3,m:"white"}); return {B:[p,g],L:[above(g,`금 1 g · ${tl(S.th)}`,{tone:"sun"}),under(p,"A4 종이 (같은 크기 비율)",{tone:"mute"})],V:[[-270,190,0],[240,120,0],[240,-180,0],[-60,-180,0]]}; }},
      {n:"쌓는 방법",k:"직접 해보기",h:"공을 빈틈 적게 쌓아요",legend:"원자를 단단한 공으로 보고 계산했어요.",
       b:`<p>금속 원자는 공처럼 촘촘히 쌓여요. 쌓는 방법에 따라 <b>빈틈</b>이 달라요. 상자 속 공의 부피를 상자 부피로 나눠 봐요.</p>`,
       c:S=>ctl(picks("쌓는 방법","pk",PK.map(p=>p[0]),S.pk))+`<p>${PK[S.pk][3]} = <b>${(PK[S.pk][2]*100).toFixed(1)}%</b>가 공이에요. ${PKT[S.pk]}</p>`,
       r:`과일 가게에서 귤을 쌓는 방법도 마지막 방법과 같아요. 74%보다 촘촘하게 쌓을 수 없다는 것이 증명됐어요.`,
       scene:S=>{ const [mx,my]=at(-130,0), m=part("molO","pkm",mx,my,{mol:cell(S.pk),fat:1,w:140,d:120,h:150,a:20,b:14}), B=PK.map((p,i)=>{ const [x,y]=at(100+i*80,0); return part("bar","pf"+i,x,y,{w:44,d:44,h:p[2]*220,m:i===S.pk?"sun":"steel",grow:1,delay:i*50}); });
         return {B:[m,...B],L:[under(m,PK[S.pk][0]),...B.map((b,i)=>above(b,(PK[i][2]*100).toFixed(0)+"%",{tone:i===S.pk?"sun":"mute"}))],V:[at(-260,0,0),at(300,0,180)]}; }},
      {n:"합금",k:"직접 해보기",h:"다른 원자를 섞으면 단단해져요",legend:"원자 24개짜리 한 층으로 줄인 그림이에요.",
       b:`<p>순금은 무르고 잘 긁혀요. 크기가 다른 원자를 섞으면 층이 미끄러지다 걸려서 <b>단단해져요</b>. 이렇게 섞은 금속이 <b>합금</b>이에요.</p>`,
       c:S=>{ const K=KT[S.kt]; return ctl(picks("금의 순도","kt",KT.map(k=>k+"K"),S.kt))+`<p>${K}K는 24칸 중 ${K}칸이 금이라는 뜻이에요. ${K} ÷ 24 = <b>${(K/24*100).toFixed(1).replace(".0","")}%</b>. ${["부드러워서 반지에 흠이 잘 나요.","구리와 은이 섞여 훨씬 단단해서 반지에 많이 써요.","더 단단하지만 금의 몫은 줄어요."][S.kt]}</p>`; },
       r:`철에 탄소를 2%보다 적게 섞은 강철, 구리에 주석을 섞은 청동도 합금이에요.`,
       scene:S=>{ const K=KT[S.kt], [mx,my]=at(-60,0), m=part("molO","lay",mx,my,{mol:layer(K),fat:1,w:150,d:100,h:100,a:0,b:0}), [ix,iy]=at(230,0), g=part("ingotO","bar",ix,iy,{el:"Au",text:K+"K",fs:18});
         return {B:[m,g],L:[under(m,`금 ${K}개 · 구리와 은 ${24-K}개`,{tone:"mute"}),above(g,K===24?"순금":`금 ${(K/24*100).toFixed(0)}%`,{tone:"sun"})],V:[at(-260,0,0),at(300,0,150)]}; }},
      {n:"녹는점",k:"직접 해보기",h:"금속마다 녹는점이 제각각이에요",legend:"1기압에서 잰 녹는점이에요. 막대 높이는 절대온도(K)에 비례하고, 공 크기는 원자 반지름 비율이에요.",
       b:`<p>녹는점은 전자 바다가 이온을 얼마나 세게 붙잡는지 보여 줘요. <b>이온이 작을수록, 내놓는 전자가 많을수록</b> 대체로 세게 붙잡아요.</p>`,
       c:S=>ctl(picks("어느 금속을 볼까요?","grp",["1족 위→아래","3주기 왼→오","극과 극"],S.grp))+`<p>${MPT[S.grp]}</p>`,
       r:`세슘은 28°C에서 녹아요. 더운 날에는 녹을 수 있지만 물과 아주 세게 반응해서 맨손으로 만지면 안 돼요.`,
       scene:S=>{ const g=MP[S.grp], n=g.length, mx=Math.max(...g.map(m=>m[1]+273)), B=[], L=[];
         g.forEach(([e,t,r,q],i)=>{ const u=(i-(n-1)/2)*125, [bx,by]=at(u,-45), b=part("bar","mb"+i,bx,by,{w:46,d:46,h:Math.max(6,(t+273)/mx*180),m:t>1000?"bad":t>300?"sun":"acc",grow:1,delay:i*50}), rr=r*.15, hh=rr/(.42*(EL[e]?.[3]||1)), [ax,ay]=at(u,80), o=part("atomO","ma"+i,ax,ay,{el:e,w:40,d:40,h:hh,z:0,...(q?{q}:{}),...(MC[e]?{c:MC[e]}:{})}); B.push(b,o); L.push(above(b,deg(t),{tone:"mute"})); });
         return {B,L,V:[at(-330,90,0),at(330,-45,190)]}; }},
      {n:"열 나르기",k:"직접 해보기",h:"뜨거운 차에 숟가락을 담가요",legend:"길이 15 cm, 단면 0.5 cm², 온도 차 60°C인 막대로 계산했어요.",
       b:`<p>자유 전자는 열도 빠르게 날라요. 막대를 지나는 열은 <b>열전도율 × 넓이 × 온도 차 ÷ 길이</b>예요.</p>`,
       c:S=>{ const [n,k]=SP[S.sp]; return ctl(picks("숟가락 재료","sp",SP.map(s=>s[0]),S.sp))+`<p>${k} × 0.00005 m² × 60 ÷ 0.15 m = <b>${w2(qW(k))} W</b>. ${k>100?"손잡이가 금세 뜨거워져요.":k>1?"금속이지만 섞인 원자가 전자의 길을 막아 열을 천천히 날라요.":"자유 전자가 없어서 열이 아주 느리게 와요."}</p>`; },
       r:`전기가 잘 통하는 금속이 열도 잘 날라요. 다이아몬드처럼 전기는 안 통해도 열을 잘 나르는 예외도 있어요.`,
       scene:S=>{ const [n,k]=SP[S.sp], q=qW(k), [jx,jy]=at(-200,0), j=part("chem2Jar","cup",jx,jy,{lay:[[.62,["#e8b98a","#b9773f","#8f5a2c"]]]}), [tx,ty]=at(190,0), th=part("thermoO","th",tx,ty,{v:.2+.7*Math.min(1,q/8.6)}), s0=at(-200,0,60), s1=at(120,0,190);
         return {B:[j,th],W:[{p:[s0,s1],tone:"road",flow:k>1?go2(Math.max(1.2,6/(Math.log10(k)+.5)),"bad",3):null}],L:[under(j,"뜨거운 차 80°C"),{id:"sp",x:s1[0],y:s1[1],z:s1[2],dy:-24,text:n+" 숟가락",tone:k>100?"bad":"mute"},under(th,"손잡이 쪽")],V:[at(-280,0,0),at(240,0,220)]}; }}
    ]};
})();

/* ═════════ 붙으면 편안해요 ═════════ */
const BONDE=(()=>{
  const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z], sg=v=>(v>0?"+":v<0?"−":"")+num(Math.abs(v)), f1=v=>(v<0?"−":"")+Math.abs(v).toFixed(1), f2=v=>(v<0?"−":"")+Math.abs(v).toFixed(2);
  // 1. 수소 분자 모스 모형을 끌림과 밀림으로 나눠요
  const DE=4.747, RE=74.1, AM=.01944, rep=r=>DE*Math.exp(-2*AM*(r-RE)), att=r=>-2*DE*Math.exp(-AM*(r-RE)), tot=r=>rep(r)+att(r), XR=r=>-280+r*1.9, ZE=v=>150+v*13, LO=-9.6, HI=6.6;
  const curve=fn=>{ const p=[]; for(let r=30;r<=250;r+=2.5){ const v=fn(r); if(v>=LO&&v<=HI) p.push(at(XR(r),0,ZE(v))); } return p; };
  // 2. 공유 반지름(pm)과 잰 결합 길이
  const RAD={H:31,C:76,O:66,Cl:102}, BL=[["C–H","C","H",109],["C–C","C","C",154],["O–H","O","H",96],["C–O","C","O",143],["C–Cl","C","Cl",177],["H–Cl","H","Cl",127],["Cl–Cl","Cl","Cl",199]], ENV={H:2.2,C:2.55,O:3.44,Cl:3.16};
  // 3. 결합 에너지(kJ/mol)와 길이(pm)
  const BD=[["H–F","H","F",567,92],["H–Cl","H","Cl",431,127],["H–Br","H","Br",366,141],["H–I","H","I",299,161],["Cl–Cl","Cl","Cl",243,199]], lam=E=>119627/E;
  // 4. 탄소–탄소
  const C2={a:[["C",-.77,0,0],["C",.77,0,0],["H",-1.15,1,0],["H",-1.15,-.5,.87],["H",-1.15,-.5,-.87],["H",1.15,-1,0],["H",1.15,.5,.87],["H",1.15,.5,-.87]],b:[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[1,7]]};
  const C2E={a:[["C",-.67,0,0],["C",.67,0,0],["H",-1.23,.93,0],["H",-1.23,-.93,0],["H",1.23,.93,0],["H",1.23,-.93,0]],b:[[0,1,2],[0,2],[0,3],[1,4],[1,5]]};
  const C2Y={a:[["C",-.6,0,0],["C",.6,0,0],["H",-1.66,0,0],["H",1.66,0,0]],b:[[0,1,3],[0,2],[1,3]]};
  const BO=[["단일","에테인",1,154,348,C2],["이중","에틸렌",2,134,614,C2E],["삼중","아세틸렌",3,120,839,C2Y]];
  // 5. 태우기: 결합 에너지 평균값
  const BE={"C–H":413,"C–C":348,"C–O":358,"O–H":463,"O=O":498,"C=O":799,"H–H":436}, sum=o=>Object.entries(o).reduce((s,[k,n])=>s+BE[k]*n,0);
  const grp=list=>{ const a=[], b=[]; list.forEach(([m,dx,dy=0])=>{ const n=a.length; m.a.forEach(([e,x,y,z])=>a.push([e,x+dx,y+dy,z])); m.b.forEach(([i,j,k=1])=>b.push([i+n,j+n,k])); }); return {a,b}; }, loose=m=>({a:m.a.map(([e,x,y,z])=>[e,x*1.45,y*1.6,z]),b:[]});
  const FU=[{n:"수소",pic:"2H₂ + O₂",br:{"H–H":2,"O=O":1},fm:{"O–H":4},M:4.032,real:-484,r:grp([[MOLS.H2,-1.6,.6],[MOLS.H2,-1.6,-.6],[MOLS.O2,.9]]),p:grp([[MOLS.H2O,-1.1],[MOLS.H2O,1.1]])},
    {n:"메테인",pic:"CH₄ + 2O₂",br:{"C–H":4,"O=O":2},fm:{"C=O":2,"O–H":4},M:16.04,real:-802,r:grp([[MOLS.CH4,-1.5],[MOLS.O2,1,.75],[MOLS.O2,1,-.75]]),p:grp([[MOLS.CO2,0,1.1],[MOLS.H2O,-1.4,-.9],[MOLS.H2O,1.4,-.9]])},
    {n:"에탄올",pic:"C₂H₅OH + 3O₂",br:{"C–H":5,"C–C":1,"C–O":1,"O–H":1,"O=O":3},fm:{"C=O":4,"O–H":6},M:46.07,real:-1278,r:grp([[MOLS.C2H5OH,-1.1,.2],[MOLS.O2,2.6,1.2],[MOLS.O2,2.6,0],[MOLS.O2,2.6,-1.2]]),p:grp([[MOLS.CO2,-1.5,1],[MOLS.CO2,1.5,1],[MOLS.H2O,-2.3,-.9],[MOLS.H2O,0,-.9],[MOLS.H2O,2.3,-.9]])}];
  // 6. 용수철: 세기(N/m)와 원자 질량(u)
  const VB=[["H₂","H","H",575,1.008,1.008],["HCl","H","Cl",516,1.008,34.97],["DCl","H","Cl",516,2.014,34.97],["CO","C","O",1902,12,15.995]];
  const nu=i=>{ const [, , ,k,m1,m2]=VB[i], mu=m1*m2/(m1+m2)*1.6605e-27; return Math.sqrt(k/mu)/(2*Math.PI); };
  // 7. 약한 결합
  const WK=[["C–C 공유",348,"acc"],["수소 결합",20,"sun"],["분자 사이 끌림",2,"violet"]], RT=t=>8.314*(t+273.15)/1000, lh=E=>Math.max(6,45*Math.log10(E*10));
  return {id:"bondenergy",title:"붙으면 편안해요",sub:"원자가 붙으면 에너지가 낮아져요. 그 에너지로 결합의 길이와 세기, 불의 열까지 계산해요.",legend:"결합 에너지는 널리 쓰는 평균값(kJ/mol)이에요.",key:"결합 에너지 결합 길이 공유 반지름 진동 수소 결합",
    init:()=>({step:0,r:150,bl:0,hb:1,bo:0,fu:1,bs:0,vm:1,vt:0,tc:37}), enter:S=>{ S.vt=0; },
    acts:{vib:(S,dt=.016)=>{ S.vt+=dt; return true; }},
    goals:[["끌림과 밀림의 합",0],["반지름으로 길이 어림",1],["결합을 끊는 빛",2],["단일·이중·삼중",3],["불이 내는 열 계산",4],["용수철처럼 떨기",5],["약한 결합의 쓸모",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["끌림",f1(att(S.r))+" eV",0],["밀림",f1(rep(S.r))+" eV",0],["합",f2(tot(S.r))+" eV",1]];
      if(s===1){ const [, a,b,L]=BL[S.bl], e=RAD[a]+RAD[b]; return [["반지름 합",e+" pm",1],["잰 길이",L+" pm",1],["차이",(e-L>0?"+":e-L<0?"−":"")+Math.abs(e-L)+" pm",0]]; }
      if(s===2){ const d=BD[S.hb]; return [["결합 에너지",d[3]+" kJ/mol",1],["결합 길이",d[4]+" pm",0],["끊는 빛",Math.round(lam(d[3]))+" nm 이하",1]]; }
      if(s===3){ const d=BO[S.bo]; return [["길이",d[3]+" pm",0],["세기",d[4]+" kJ/mol",1],["단일의",(d[4]/348).toFixed(2)+"배",1]]; }
      if(s===4){ const F=FU[S.fu], net=sum(F.br)-sum(F.fm); return [["계산한 합",S.bs===2?sg(net)+" kJ":S.bs?sg(sum(F.br))+" kJ":"–",1],["실제로 잰 값",sg(F.real)+" kJ",0],["1 g마다",S.bs===2?Math.round(-net/F.M)+" kJ":"–",1]]; }
      if(s===5){ const v=nu(S.vm); return [["용수철 세기",num(VB[S.vm][3])+" N/m",0],["1초에 떠는 횟수",Math.round(v/1e12)+"조 번",1],["흡수하는 적외선",num(v/2.998e10)+" cm⁻¹",0]]; }
      const rt=RT(S.tc); return [["열의 흔들림 RT",rt.toFixed(2)+" kJ/mol",1],["공유 결합 ÷ RT",Math.round(348/rt)+"배",0],["수소 결합 ÷ RT",(20/rt).toFixed(1)+"배",1]]; },
    steps:[
      {n:"끌림과 밀림",k:"직접 해보기",h:"두 힘이 맞서는 곳에 바닥이 있어요",legend:"수소 분자의 모스 모형을 끌림 부분과 밀림 부분으로 나눠 그렸어요. 높이는 에너지예요.",
       b:`<p>두 원자가 다가가면 전자쌍이 두 핵을 함께 당기는 <b>끌림</b>이 커져요. 너무 가까우면 핵끼리 <b>밀어내는 힘</b>이 더 빨리 커져요. 둘을 더한 것이 진짜 에너지예요.</p>`,
       c:S=>ctl(range("두 원자 사이","r",S.r,40,250,2,S.r+" pm","가깝게","멀리"))+`<p>끌림 ${f1(att(S.r))} + 밀림 ${f1(rep(S.r))} = <b>${f2(tot(S.r))} eV</b>. ${S.r<66?"밀림이 이겨서 에너지가 치솟아요.":S.r<=84?"둘이 맞서는 바닥, 74 pm 근처예요. 여기가 결합 길이예요.":S.r<180?"끌림이 이겨서 더 다가가려 해요.":"멀어서 둘 다 거의 0이에요."}</p>`,
       r:`끌림은 멀리까지 미치고 밀림은 아주 가까이서만 세요. 그래서 원자는 일정한 거리에서 멈춰요.`,
       scene:S=>{ const v=tot(S.r), inR=v>=LO&&v<=HI, [mx,my]=at(XR(S.r),0), [ax,ay]=at(XR(0),110), [bx,by]=at(XR(S.r),110), B=[part("atomO","ha",ax,ay,{el:"H",w:30,d:30,h:44}),part("atomO","hb",bx,by,{el:"H",w:30,d:30,h:44})];
         if(inR) B.push(part("atomO","mk",mx,my,{el:"H",c:"var(--sun)",text:"",w:16,d:16,h:28,z:ZE(v)-14}));
         const lb=(id,r,fn,t,tn,dy)=>{ const p=at(XR(r),0,ZE(fn(r))); return {id,x:p[0],y:p[1],z:p[2],dy,text:t,tone:tn}; };
         return {B,W:[{p:[at(XR(30),0,ZE(0)),at(XR(250),0,ZE(0))],tone:"mute"},{p:curve(rep),tone:"bad"},{p:curve(att),tone:"sun"},{p:curve(tot),tone:"acc"},{p:[at(XR(S.r),0,0),at(XR(S.r),0,ZE(Math.max(LO,Math.min(HI,v)))-14)]}],L:[lb("lr",70,rep,"밀림","bad",-20),lb("la",100,att,"끌림","sun",26),lb("lt",170,tot,"합","",-22),{id:"zr",x:at(XR(250),0)[0],y:at(XR(250),0)[1],z:ZE(0),dy:-18,text:"0 eV",tone:"mute"}],V:[at(XR(20),110,0),at(XR(260),0,ZE(HI)+10)]}; }},
      {n:"반지름 더하기",k:"직접 해보기",h:"두 반지름을 더하면 길이예요",legend:"공유 반지름은 널리 쓰는 표의 값(Cordero, 2008)이에요. 공 크기도 반지름 비율대로예요.",
       b:`<p>원자마다 결합할 때의 반지름이 거의 정해져 있어요. 그래서 두 원자의 <b>반지름을 더하면</b> 결합 길이를 어림할 수 있어요.</p>`,
       c:S=>{ const [n,a,b,L]=BL[S.bl], e=RAD[a]+RAD[b], d=Math.abs(e-L); return ctl(picks("결합","bl",BL.map(x=>x[0]),S.bl))+`<p>${RAD[a]} + ${RAD[b]} = <b>${e} pm</b>, 실제로 잰 값은 <b>${L} pm</b>이에요. ${d<=3?"거의 맞아요.":Math.abs(ENV[a]-ENV[b])>.5?"치우친 결합은 어림보다 조금 짧아져요.":"어림이라 몇 pm쯤은 어긋나요."}</p>`; },
       r:`반지름은 여러 분자에서 잰 길이로 거꾸로 정한 값이에요. 같은 C–C라도 분자마다 1~2 pm씩 달라요.`,
       scene:S=>{ const [n,a,b,L]=BL[S.bl], e=RAD[a]+RAD[b], H=90, bd=part("chem2Bond","bd",0,0,{w:120,d:120,h:H,ea:a,eb:b,ra:RAD[a],rb:RAD[b],len:L,ne:0,cloud:0}), u0=-L/2/1.2247, zt=H/2+Math.max(RAD[a],RAD[b])+26, zb=H/2-Math.max(RAD[a],RAD[b])-22;
         const rl=(id,z,len,t,tn)=>{ const p0=at(u0,0,z), p1=at(u0+len/1.2247,0,z), m=at(u0+len/2/1.2247,0,z); return {W:[{p:[p0,p1],tone:tn==="sun"?"sun":"solid"},{p:[at(u0,0,z-7),at(u0,0,z+7)],tone:"solid"},{p:[at(u0+len/1.2247,0,z-7),at(u0+len/1.2247,0,z+7)],tone:"solid"}],L:{id,x:m[0],y:m[1],z,dy:tn==="sun"?-18:20,text:t,tone:tn}}; };
         const r1=rl("est",zt,e,`어림 ${e} pm`,"sun"), r2=rl("real",Math.max(-30,zb),L,`잰 값 ${L} pm`,"");
         return {B:[bd],W:[...r1.W,...r2.W],L:[r1.L,r2.L],V:[at(-230,0,-60),at(230,0,230)]}; }},
      {n:"끊는 빛",k:"직접 해보기",h:"결합 하나를 끊는 에너지",legend:"결합 에너지는 기체 분자에서 잰 값이에요.",
       b:`<p><b>결합 에너지</b>는 결합 1몰을 끊는 데 드는 에너지예요. 결합 하나로 나누면, 그 결합을 끊을 수 있는 <b>빛의 색</b>까지 계산할 수 있어요.</p>`,
       c:S=>{ const d=BD[S.hb], l=lam(d[3]); return ctl(picks("결합","hb",BD.map(x=>x[0]),S.hb))+`<p>${d[3]} kJ ÷ 6.02×10²³ = 결합 하나에 <b>${(d[3]/96.485).toFixed(2)} eV</b>. 파장 <b>${Math.round(l)} nm</b>보다 짧은 빛이면 끊을 수 있어요. ${l<380?"눈에 안 보이는 자외선이 필요해요.":l<450?"보라색 빛부터 끊을 수 있어요.":"파란빛으로도 끊어져서 염소는 햇빛에 잘 쪼개져요."}</p>`; },
       r:`같은 족에서 아래 원자로 바꿀수록 결합이 길어지고 약해져요. 자외선이 해로운 까닭 하나도 결합을 끊을 만큼 세서예요.`,
       scene:S=>{ const d=BD[S.hb], l=lam(d[3]), bd=part("chem2Bond","bd",...at(-170,0).slice(0,2),{w:120,d:120,h:90,ea:d[1],eb:d[2],len:d[4]*.9,...(d[2]==="Br"?{cb:"#b5562f"}:{})}), B=BD.map((x,i)=>{ const [px,py]=at(30+i*72,40); return part("bar","be"+i,px,py,{w:40,d:40,h:x[3]*.3,m:i===S.hb?"sun":"steel",grow:1,delay:i*40}); });
         return {B:[bd,...B],W:[{p:[at(-330,0,260),at(-190,0,80)],tone:l<380?"acc":"sun",arrow:1,flow:go2(1,l<380?"acc":"sun",3)}],L:[...B.map((b,i)=>(i%2?under:above)(b,BD[i][0],{tone:i===S.hb?"sun":"mute"})),under(bd,`${d[0]} ${d[3]} kJ/mol`),{id:"lt",x:at(-330,0)[0],y:at(-330,0)[1],z:260,dy:-20,text:`${Math.round(l)} nm 빛`,tone:l<380?"":"sun"}],V:[at(-360,0,0),at(340,40,270)]}; }},
      {n:"겹수",k:"직접 해보기",h:"이중 결합은 단일의 두 배일까요?",legend:"에테인, 에틸렌, 아세틸렌의 탄소–탄소 결합 값이에요.",
       b:`<p>탄소끼리 전자쌍을 1, 2, 3쌍 나누면 결합이 짧아지고 세져요. 그런데 이중 결합은 단일 결합의 <b>딱 두 배</b>일까요?</p>`,
       c:S=>{ const d=BO[S.bo]; return ctl(picks("탄소–탄소 결합","bo",BO.map(x=>`${x[0]} (${x[1]})`),S.bo))+`<p>${d[4]} ÷ 348 = <b>${(d[4]/348).toFixed(2)}배</b>. ${d[2]>1?`${d[2]}배에 못 미쳐요. 두 번째부터 나누는 쌍은 첫 쌍보다 약하게 붙어요.`:"이것을 기준으로 견줘요."}</p>`; },
       r:`그래서 이중 결합은 한 줄이 잘 풀려 다른 원자가 달라붙어요. 플라스틱의 원료가 이런 분자예요.`,
       scene:S=>{ const d=BO[S.bo], [mx,my]=at(-140,0), m=part("molO","cm",mx,my,{mol:d[5],w:150,d:120,h:160}), [ax,ay]=at(110,0), [bx,by]=at(200,0), real=part("bar","er",ax,ay,{w:50,d:50,h:d[4]*.17,m:"acc",grow:1}), ideal=part("bar","ei",bx,by,{w:50,d:50,h:348*d[2]*.17,m:"off",grow:1});
         return {B:[m,real,ideal],L:[under(m,`${d[1]} · ${d[3]} pm`),above(real,`실제 ${d[4]}`,{tone:"sun"}),under(ideal,d[2]>1?`${d[2]}배라면 ${348*d[2]}`:"기준 348",{tone:"mute"})],V:[at(-280,0,0),at(260,0,200)]}; }},
      {n:"태우면 열",k:"직접 해보기",h:"끊고 붙이면 열이 남아요",legend:"결합 에너지 평균값으로 계산했어요. 물은 기체로 나온다고 봤어요.",
       b:`<p>불이 타면 연료와 산소의 결합을 <b>끊고</b>, 이산화탄소와 물의 결합을 새로 <b>붙여요</b>. 붙을 때 나오는 에너지가 더 크면 그 차이가 열로 나와요.</p>`,
       c:S=>{ const F=FU[S.fu], br=sum(F.br), fm=sum(F.fm); return ctl(picks("연료","fu",FU.map(f=>f.n),S.fu)+picks("단계","bs",["처음","모두 끊기","새로 붙이기"],S.bs))+`<p>${[`그림은 ${F.pic}예요. 단계를 넘겨 보세요.`,`결합을 모두 끊는 데 <b>+${num(br)} kJ</b>이 들어요.`,`+${num(br)} − ${num(fm)} = <b>${sg(br-fm)} kJ</b>. 실제로 잰 ${sg(F.real)} kJ에 가까워요.`][S.bs]}</p>`; },
       r:`반응식을 세우는 방법은 다른 레슨에서 자세히 다뤄요. 수소는 1 g당 열이 아주 많아서 로켓 연료로 써요.`,
       scene:S=>{ const F=FU[S.fu], br=sum(F.br), net=br-sum(F.fm), Z=[110,110+br*.03,110+net*.03], U=[-250,0,250], mols=[F.r,loose(F.r),F.p], nm=[F.pic,"흩어진 원자",F.n==="수소"?"2H₂O":F.n==="메테인"?"CO₂ + 2H₂O":"2CO₂ + 3H₂O"], B=[], L=[], W=[];
         U.forEach((u,i)=>{ const [x,y]=at(u,0), on=i<=S.bs, s=part("bar","sl"+i,x,y,{w:96,d:96,h:8,z:Z[i],m:i===S.bs?"sun":on?"acc":"off"}); B.push(s); if(on) B.push(part("molO","fm"+i,x,y,{mol:mols[i],w:110,d:90,h:100,z:Z[i]+8,a:12,b:10})); L.push((i===1?above:under)(s,`${nm[i]}${i===1?" "+sg(br):i===2?" "+sg(net):""}`,{tone:i===S.bs?"sun":on?"":"mute",...(i===1?{dy:-70}:{})})); });
         for(let i=0;i<S.bs;i++) W.push({p:[at(U[i]+70,0,Z[i]+4),at(U[i]+125,0,Z[i]+4),at(U[i]+125,0,Z[i+1]+4),at(U[i+1]-70,0,Z[i+1]+4)],tone:i?"acc":"bad",arrow:1});
         return {B,L,W,V:[at(-360,0,0),at(360,0,270)]}; }},
      {n:"떨리는 용수철",k:"직접 해보기",h:"결합은 늘 떨고 있어요",legend:"용수철 세기는 분광 측정에서 얻은 값이에요. 떨림은 아주 느리게 바꿔 보여 줘요.",
       b:`<p>결합은 단단한 막대가 아니라 <b>용수철</b>처럼 늘었다 줄었다 해요. 떨리는 빠르기는 용수철의 세기와 원자의 무게로 계산해요.</p>`,
       c:S=>{ const v=nu(S.vm); return ctl(picks("분자","vm",VB.map(x=>x[0]),S.vm)+GAP+playBtn("vib","떨게 하기",16))+`<p>√(세기 ÷ 무게) ÷ 2π = 1초에 <b>${Math.round(v/1e12)}조 번</b>. ${["가장 가벼운 두 원자라 가장 빨리 떨어요.","무거운 염소는 거의 가만히 있고 수소가 떨어요.","수소를 두 배 무거운 중수소로 바꾸니 느려졌어요.","삼중 결합이라 용수철이 세서 무거워도 빨리 떨어요."][S.vm]}</p>`; },
       r:`분자는 떨림과 빠르기가 같은 적외선을 흡수해요. 이것으로 어떤 분자인지 알아내는 기기도 있어요.`,
       scene:S=>{ const [n,a,b,k,m1,m2]=VB[S.vm], v=nu(S.vm), ext=13*Math.sin(S.vt*2*Math.PI*v/4e13), bd=part("chem2Bond","bd",...at(-150,0).slice(0,2),{w:120,d:120,h:90,ea:a,eb:b,len:130+ext,mv:ext*(m1-m2)/(2*(m1+m2)),spring:1,ne:0,cloud:0,...(S.vm===2?{ta:"D"}:{})}), B=VB.map((x,i)=>{ const [px,py]=at(60+i*72,40); return part("bar","vf"+i,px,py,{w:40,d:40,h:nu(i)/1e12*1.2,m:i===S.vm?"sun":"steel",grow:1,delay:i*40}); });
         return {B:[bd,...B],L:[under(bd,n),...B.map((x,i)=>(i%2?under:above)(x,`${VB[i][0]} ${Math.round(nu(i)/1e12)}조`,{tone:i===S.vm?"sun":"mute"}))],V:[at(-310,0,0),at(320,40,180)]}; }},
      {n:"약한 결합",k:"직접 해보기",h:"약해서 오히려 쓸모 있어요",legend:"막대 높이는 10배마다 같은 칸만큼 오르는 눈금이에요. 수소 결합과 분자 사이 끌림은 어림값이에요.",
       b:`<p>분자는 열 때문에 늘 흔들려요. 흔들림의 크기는 <b>RT</b>(기체 상수 × 절대온도)로 어림해요. 결합이 이보다 몇 배 센지 견줘 봐요.</p>`,
       c:S=>{ const rt=RT(S.tc); return ctl(range("온도","tc",S.tc,0,100,1,S.tc+"°C","0°C","100°C"))+`<p>RT = 8.314 × ${(S.tc+273.15).toFixed(0)} K = <b>${rt.toFixed(2)} kJ/mol</b>. 공유 결합은 그 ${Math.round(348/rt)}배라 끄떡없지만, 수소 결합은 ${(20/rt).toFixed(1)}배뿐이라 <b>끊겼다 붙었다</b> 해요.</p>`; },
       r:`그래서 DNA 두 가닥은 수소 결합으로 붙어 있다가 필요할 때 지퍼처럼 열려요. 물의 수소 결합은 ‘이상한 물’ 레슨에서 봐요.`,
       scene:S=>{ const rt=RT(S.tc), [tx,ty]=at(-270,0), th=part("thermoO","th",tx,ty,{v:S.tc/100}), all=[...WK,["열의 흔들림 RT",rt,"bad"]], B=all.map(([t,E,m],i)=>{ const [x,y]=at(-120+i*120,0); return part("bar","wk"+i,x,y,{w:56,d:56,h:lh(E),m,grow:1,delay:i*40}); });
         return {B:[th,...B],L:[under(th,S.tc+"°C"),...B.map((b,i)=>(i%2?under:above)(b,`${all[i][0]} ${all[i][1]<10?all[i][1].toFixed(1):num(all[i][1])}`,{tone:i===3?"bad":"mute"}))],V:[at(-330,0,0),at(300,0,180)]}; }}
    ]};
})();
