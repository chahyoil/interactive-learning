/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
/* ───────── 공통 도우미 ───────── */
const SUPC={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
const sup=s=>String(s).replace(/[-0-9]/g,c=>SUPC[c]);
function sci(x,d=2){ if(!x) return "0"; let e=Math.floor(Math.log10(Math.abs(x))), m=x/10**e; if(+m.toFixed(d)>=10){ m/=10; e++; } return `${m.toFixed(d)}×10${sup(e)}`; }
const NA=6.02214076e23;
const vadd=(a,b)=>a.map((x,i)=>x+b[i]), vsub=(a,b)=>a.map((x,i)=>x-b[i]), vmul=(a,k)=>a.map(x=>x*k), vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], vlen=a=>Math.hypot(a[0],a[1],a[2]), vunit=a=>vmul(a,1/(vlen(a)||1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), deg=r=>r*180/Math.PI, rad=d=>d*Math.PI/180, frac=x=>x-Math.floor(x);
const fdeg=x=>Math.abs(x-Math.round(x))<.05?`${Math.round(x)}°`:`${x.toFixed(1)}°`;
const f2=x=>(Math.abs(x)<.005?0:x).toFixed(2);
// 화면 기준 3차원 방향: u 오른쪽, v 위, w 보는 사람 쪽. 엔진은 (1,1,1) 방향에서 똑바로 비추므로
// 분자 좌표를 이 세 방향으로 옮기면 화면에 실제 3차원 모양 그대로 투영돼요.
const E1=[Math.SQRT1_2,-Math.SQRT1_2,0], E2=[-1,-1,2].map(v=>v/Math.sqrt(6)), E3=[1,1,1].map(v=>v/Math.sqrt(3));
const toW=([u,v,w],o=[0,0,0])=>[0,1,2].map(i=>o[i]+u*E1[i]+v*E2[i]+w*E3[i]);
// 바닥 위 좌표: u 화면 오른쪽, o 화면 아래(앞쪽)
const at=(u,o,z=0)=>[(u+o)*Math.SQRT1_2,(o-u)*Math.SQRT1_2,z];
const ring=(c,R,n=48)=>Array.from({length:n+1},(_,i)=>[c[0]+R*Math.cos(i/n*2*Math.PI),c[1]+R*Math.sin(i/n*2*Math.PI),c[2]]);
// 원자 하나: 가운데가 c인 납작한 원기둥
const ball=(id,c,r,face="",tone="",o={})=>({id,...CYL,x:c[0]-r,y:c[1]-r,z:c[2]-r*.6,w:2*r,d:2*r,h:r*1.2,face,fs:Math.max(10,Math.min(20,Math.round(r*.85))),tone,...o});
const TONE={H:"",C:"dark",N:"acc",O:"bad",F:"sun",Cl:"sun",Na:"acc",B:"acc"};
// 결합선: 뒤쪽 원자에 붙은 반쪽은 상자 위에, 앞쪽 원자에 붙은 반쪽은 상자 아래에 그려 앞뒤가 맞게 보여요.
function bond(a,b,ra,rb,{n=1,tone="solid thick",gap=10}={}){
  const u=vunit(vsub(b,a)), pa=vadd(a,vmul(u,ra*1.15)), pb=vsub(b,vmul(u,rb*1.15)), m=vmul(vadd(pa,pb),.5), da=a[0]+a[1]+a[2], db=b[0]+b[1]+b[2];
  let off=vcross(u,E3); off=vlen(off)<1e-6?E1:vunit(off);
  const W=[]; for(let k=0;k<n;k++){ const o=vmul(off,(k-(n-1)/2)*gap); W.push({p:[vadd(pa,o),vadd(m,o)],tone,over:da<db-1?1:0},{p:[vadd(m,o),vadd(pb,o)],tone,over:db<da-1?1:0}); }
  return W;
}
const SYM=["H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca"];
const KO=["수소","헬륨","리튬","베릴륨","붕소","탄소","질소","산소","플루오린","네온","나트륨","마그네슘","알루미늄","규소","인","황","염소","아르곤","칼륨","칼슘"];
const NEU=[0,2,4,5,6,6,7,8,10,10,12,12,14,14,16,16,18,22,20,20]; // 가장 흔한 동위원소의 중성자 수
const shellsOf=Z=>[2,8,8,2].map((cap,i)=>Math.max(0,Math.min(cap,Z-[0,2,10,18][i]))).filter(k=>k>0);
// 보어 모형: 원자핵 + 껍질 고리 + 전자
function bohr(pre,c,shells,{radii,nr,sym,er=8,ang}={}){
  const B=[{id:pre+"n",...CYL,x:c[0]-nr,y:c[1]-nr,z:c[2],w:2*nr,d:2*nr,h:nr*1.1,face:sym,fs:Math.round(nr*.75),tone:"acc"}], W=[];
  shells.forEach((k,s)=>{ const R=radii[s]; W.push({p:ring([c[0],c[1],c[2]+er],R),tone:"mute"});
    for(let i=0;i<k;i++){ const a=ang?ang(s,i,k):s*.5+i*2*Math.PI/k; B.push(ball(`${pre}e${s}_${i}`,[c[0]+R*Math.cos(a),c[1]+R*Math.sin(a),c[2]+er],er,"","sun")); } });
  return {B,W};
}

/* ═════════ 1. 주기율표 읽기 ═════════ */
const L1=(()=>{
  // 공유 결합 반지름(pm, Cordero 2008). 비활성 기체는 재는 방법이 달라 뺐어요.
  const RAD={1:31,3:128,4:96,5:84,6:76,7:71,8:66,9:57,11:166,12:141,13:121,14:111,15:107,16:105,17:102,19:203,20:176};
  const ALL=Array.from({length:20},(_,i)=>i+1), R=[70,115,160,205];
  const pos=Z=>Z===1?[0,0]:Z===2?[7,0]:Z<=10?[Z-3,1]:Z<=18?[Z-11,2]:[Z-19,3];
  const cell=Z=>{ const [c,p]=pos(Z); return [-217+c*62,-93+p*62]; };
  const GROUPS=[["1족",0],["2족",1],["17족",6],["18족",7]];
  const DESC=["Li, Na, K는 바깥 전자 1개를 쉽게 내줘서 물과 세게 반응해요. 수소는 같은 줄이지만 기체예요.","바깥 전자 2개를 내주고 +2 이온이 되기 쉬워요.","전자 1개만 더 받으면 꽉 차서 전자를 잘 빼앗아요.","껍질이 이미 꽉 차서 거의 반응하지 않아요. 헬륨은 2개로 꽉 차요."];
  const SETS=[["가로줄 (3주기)",[11,12,13,14,15,16,17]],["세로줄 (1족)",[1,3,11,19]]];
  const cfg=Z=>shellsOf(Z).join("·"), name=Z=>`${KO[Z-1]} ${SYM[Z-1]}`, members=g=>ALL.filter(Z=>pos(Z)[0]===GROUPS[g][1]);
  const zOf=S=>S.step===0?6:S.z, dia=Z=>20+RAD[Z]*.18;
  function atom(Z){ const sh=shellsOf(Z), a=bohr("a",[0,0,0],sh,{radii:R,nr:32,sym:SYM[Z-1],er:9}), Ro=R[sh.length-1];
    return {B:a.B,W:a.W,L:[{id:"nm",x:0,y:0,z:36,dy:-36,text:name(Z)},{id:"out",x:Ro*.707,y:Ro*.707,z:9,dy:34,text:`바깥 전자 ${sh.at(-1)}개`,tone:"sun"}],V:[[-215,-215,0],[215,215,40]]}; }
  function core(Z){ const A=Z+NEU[Z-1], B=[];
    for(let i=0;i<A;i++){ const r=13*Math.sqrt(i+.5), a=i*2.39996, p=Math.floor((i+1)*Z/A)>Math.floor(i*Z/A);
      B.push({id:"nc"+i,...CYL,x:r*Math.cos(a)-8,y:r*Math.sin(a)-8,z:0,w:16,d:16,h:12,tone:p?"acc":"dark",delay:i*10}); }
    return {B,L:[{id:"nm",x:0,y:0,z:12,dy:-104,text:name(Z)}],V:[[-95,-95,0],[95,95,12]]}; }
  function groups(S){ const mem=members(S.g), last=mem.at(-1), [lx,ly]=cell(last);
    const B=ALL.map(Z=>{ const [x,y]=cell(Z), on=mem.includes(Z), gi=GROUPS.findIndex(g=>g[1]===pos(Z)[0]); return {id:"el"+Z,x:x-25,y:y-25,z:0,w:50,d:50,h:on?26:12,top:SYM[Z-1],ts:20,tone:on?"acc":"",hit:gi>=0?["g",gi]:null}; });
    return {B,L:[{id:"gl",x:lx,y:ly+70,z:0,dy:20,text:GROUPS[S.g][1]===7?"껍질이 꽉 찼어요":`바깥 전자 ${shellsOf(last).at(-1)}개`}]}; }
  function sizes(S){ const set=SETS[S.t][1], sp=set.length>4?70:90, xi=i=>(i-(set.length-1)/2)*sp, B=[];
    ALL.forEach(Z=>{ const r=RAD[Z], D=r?dia(Z):22, i=set.indexOf(Z); let [x,y]=cell(Z); if(i>=0){ x=xi(i); y=180; }
      B.push({id:"el"+Z,...CYL,x:x-D/2,y:y-D/2,z:0,w:D,d:D,h:12,top:SYM[Z-1],ts:Math.min(18,Math.round(D*.45)),tone:i>=0?"acc":r?"":"ghost"}); });
    return {B,L:[0,set.length-1].map((i,k)=>({id:"rl"+k,x:xi(i),y:180+dia(set[i])/2,z:0,dy:46,text:`${SYM[set[i]-1]} ${RAD[set[i]]} pm`}))}; }
  return {id:"periodic",title:"주기율표 읽기",sub:"양성자와 전자 껍질로 주기율표의 자리를 읽어요.",real:"실제로는",
    legend:"전자 껍질 그림은 크기와 거리를 맞추지 않은 모형이에요.",
    init:()=>({step:0,z:6,g:0,t:0}),
    enter:S=>{ if(S.step===1) S.z=6; if(S.step===2) S.z=1; if(S.step===3) S.g=0; if(S.step===4) S.t=0; },
    changed:(S,k)=>{ if(k==="z") S.z=clamp(Math.round(S.z),1,20); },
    acts:{fill:S=>{ S.z=S.z>=20?1:S.z+1; return S.z<20; }},
    goals:[["원자의 구조",0],["원자 번호의 뜻",1],["전자 껍질 2·8·8",2],["족의 성질이 닮은 이유",3],["원자 크기의 경향",4]],
    hud:S=>{ const s=S.step;
      if(s===3){ const mem=members(S.g), col=GROUPS[S.g][1]; return [["고른 줄",GROUPS[S.g][0],1],["원소",mem.map(Z=>SYM[Z-1]).join(" "),0],["바깥 전자",col===7?"꽉 참":`${col+1}개`,1]]; }
      if(s===4){ const set=SETS[S.t][1]; return [["비교한 줄",SETS[S.t][0],1],["반지름",`${RAD[set[0]]} → ${RAD[set.at(-1)]} pm`,1],["껍질 수",`${shellsOf(set[0]).length} → ${shellsOf(set.at(-1)).length}개`,0]]; }
      const Z=zOf(S); return [["원소",name(Z),s===1],["양성자",Z+"개",s===1],["중성자",NEU[Z-1]+"개",0],["전자 배치",cfg(Z),s===2]]; },
    steps:[
      {n:"원자 속",k:"개념",h:"원자는 핵과 전자로 돼요",
       b:`<p>가운데 <b>원자핵</b>에는 +전기를 띤 양성자가 있고, 둘레에는 −전기를 띤 <b>전자</b>가 있어요.</p><p>탄소는 양성자와 전자가 6개씩이라 전체 전기는 0이에요.</p>`,
       r:`원자핵은 원자보다 수만~10만 배쯤 작아요. 전자도 궤도를 도는 게 아니라 구름처럼 퍼져 있어요.`,
       scene:()=>atom(6)},
      {n:"양성자 수",k:"직접 해보기",h:"양성자 수가 원소를 정해요",legend:"청록 알갱이는 양성자, 어두운 알갱이는 중성자예요. 가장 흔한 동위원소의 수예요.",
       b:`<p>원자핵 속 <b>양성자 수</b>가 곧 원자 번호예요. 하나만 달라져도 다른 원소가 돼요. 중성자 수는 무게와 핵의 안정성을 바꿔요.</p>`,
       c:S=>ctl(range("양성자 수","z",S.z,1,20,1,`${S.z}개`,"1 수소","20 칼슘"))+`<p>${S.z}번 <b>${KO[S.z-1]}</b>: 양성자 ${S.z}개, 중성자 ${NEU[S.z-1]}개라 질량수는 ${S.z+NEU[S.z-1]}이에요.</p>`,
       scene:S=>core(S.z)},
      {n:"껍질 채우기",k:"직접 해보기",h:"전자는 안쪽부터 채워요",
       b:`<p>전자는 안쪽 껍질부터 들어가요. 1~20번에서는 첫 껍질에 <b>2개</b>, 둘째와 셋째에 <b>8개</b>씩 채우고 19번부터 넷째 껍질을 써요.</p>`,
       c:S=>ctl(range("전자 수","z",S.z,1,20,1,`${S.z}개`,"1","20")+playBtn("fill","하나씩 채우기",500))+`<p>${KO[S.z-1]}: <b>${cfg(S.z)}</b>. ${[2,10,18].includes(S.z)?"비활성 기체의 안정한 배치예요.":[3,11,19].includes(S.z)?"새 껍질이 시작됐어요.":""}</p>`,
       r:`셋째 껍질에는 사실 18개까지 들어가요. 다만 칼륨과 칼슘은 넷째 껍질부터 먼저 채워요.`,
       scene:S=>atom(S.z)},
      {n:"세로줄",k:"직접 해보기",h:"세로줄 원소는 닮았어요",legend:"뒷줄이 1주기, 앞으로 올수록 다음 주기예요. 블록을 눌러도 골라져요.",
       b:`<p>같은 세로줄(족)은 헬륨만 빼면 <b>바깥 껍질의 전자 수</b>가 같아요. 반응할 때 쓰이는 게 바깥 전자라서 성질이 비슷해요.</p>`,
       c:S=>ctl(picks("족을 골라 보세요","g",GROUPS.map(g=>g[0]),S.g))+`<p>${members(S.g).map(Z=>`${SYM[Z-1]} ${cfg(Z)}`).join(" · ")}</p><p>${DESC[S.g]}</p>`,
       scene:groups},
      {n:"원자 크기",k:"직접 해보기",h:"크기에는 방향이 있어요",legend:"원판은 반지름이 클수록 크게 그렸지만 실제 비율은 아니에요(1 pm = 10⁻¹² m). 비활성 기체는 재는 방법이 달라 뺐어요.",
       b:`<p>가로줄은 오른쪽일수록 양성자가 늘어 같은 껍질을 세게 당겨서 <b>작아져요</b>. 세로줄은 아래일수록 껍질이 늘어 <b>커져요</b>.</p>`,
       c:S=>{ const set=SETS[S.t][1], a=set[0], z=set.at(-1); return ctl(picks("어느 줄을 볼까요?","t",SETS.map(s=>s[0]),S.t))+`<p>${SYM[a-1]}에서 ${SYM[z-1]}로 가며 양성자는 ${a} → ${z}개, 껍질은 ${shellsOf(a).length} → ${shellsOf(z).length}개예요. 반지름은 <b>${RAD[a]} → ${RAD[z]} pm</b>.</p>`; },
       scene:sizes}
    ]};
})();

/* ═════════ 2. 소금이 만들어지는 법 ═════════ */
const L2=(()=>{
  const RR=[46,72,98], NAC=at(-125,0), CLC=at(125,0), EA=at(-185,0), EB=at(185,0), IE=496, EAF=349, LAT=787;
  const clAng=(s,i,k)=>s===2?Math.PI*3/4+(i+1)*Math.PI/4:s*.5+i*2*Math.PI/k;
  function pair(t){ const done=t>=1, na=bohr("na",NAC,[2,8],{radii:RR,nr:22,sym:"Na"}), cl=bohr("cl",CLC,[2,8,7],{radii:RR,nr:22,sym:"Cl",ang:clAng});
    const a=at(-27,0,8), b=at(27,0,8), e=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,8+70*Math.sin(Math.PI*t)], fa=at(-125,98), fc=at(125,98);
    const B=[...na.B,...cl.B,ball("mv",e,8,"","sun")], W=[...na.W,...cl.W];
    if(!done){ W.push({p:ring([NAC[0],NAC[1],8],98),tone:"mute"}); B.push(ball("slot",b,8,"","ghost")); }
    return {B,W,L:[{id:"nan",x:NAC[0],y:NAC[1],z:24,dy:-40,text:done?"Na⁺ 이온":"나트륨 Na"},{id:"cln",x:CLC[0],y:CLC[1],z:24,dy:-40,text:done?"Cl⁻ 이온":"염소 Cl"},
      {id:"nao",x:fa[0],y:fa[1],z:8,dy:34,text:done?"껍질 2·8":"바깥 전자 1개",tone:"sun"},{id:"clo",x:fc[0],y:fc[1],z:8,dy:34,text:done?"껍질 2·8·8":"바깥 전자 7개",tone:"sun"}],V:[at(-240,-110),at(240,110,80)]}; }
  function lattice(n){ const s=64, h=(n-1)/2, P3=(i,j,k)=>[(i-h)*s,(j-h)*s,24+k*s], B=[], W=[]; let na=0, cl=0;
    // 바로 앞(대각선 앞)에 이온이 있으면 뒤 이온은 가려지니 부호는 앞면에 드러난 이온에만 써요.
    for(let i=0;i<n;i++) for(let j=0;j<n;j++) for(let k=0;k<n;k++){ const c=P3(i,j,k), id=`io${i}${j}${k}`, vis=i===n-1||j===n-1||k===n-1;
      if((i+j+k)%2===0){ cl++; B.push(ball(id,c,22,vis?"−":"","sun")); } else { na++; B.push(ball(id,c,12.5,vis?"+":"","acc")); }
      if(i<n-1) W.push({p:[c,P3(i+1,j,k)],tone:"mute"}); if(j<n-1) W.push({p:[c,P3(i,j+1,k)],tone:"mute"}); if(k<n-1) W.push({p:[c,P3(i,j,k+1)],tone:"mute"}); }
    const f=h*s+60; return {B,W,na,cl,L:[{id:"cnt",x:f,y:f,z:0,dy:20,text:`Na⁺ ${na}개 · Cl⁻ ${cl}개`}],V:[[-130,-130,0],[160,160,240]]}; }
  // 두 층이 서로 당기거나 미는 수직 방향 힘: 이온을 점전하로 보고 더해요(층 간격 = 이온 간격 = 1)
  const qb=j=>Math.abs(j)%2?1:-1;
  const slabN=s=>{ let e=0; for(let k=-12;k<=12;k++) for(let j=-12;j<=12;j++) e+=-qb(k)*qb(j)/Math.hypot(k+s-j,1)**3; return e; }, N0=Math.abs(slabN(0)), slabF=s=>slabN(s)/N0;
  // 두 층을 화면 가로로 놓아 위층과 아래층이 또렷이 보이게 해요(u는 화면 오른쪽).
  const disc=(id,u,z,neg)=>{ const r=neg?22:12.5, p=at(u,0); return {id,...WHEEL,x:p[0]-r,y:p[1]-12,z:z-r,w:2*r,d:24,h:2*r,face:neg?"−":"+",fs:neg?20:13,tone:neg?"sun":"acc"}; };
  function slab(S){ const s=S.sh, f=slabF(s), lift=Math.max(0,f)*40, a=56, B=[];
    for(let j=-3;j<=3;j++) B.push(disc("sb"+j,j*a,40,qb(j)<0));
    for(let k=-3;k<=3;k++) B.push(disc("st"+k,(k+s)*a,40+76+lift,qb(k)>0));
    return {B,L:[{id:"fl",x:0,y:0,z:210,dy:-10,text:Math.abs(f)<.02?"힘이 거의 없어요":f<0?`끌어당겨요 ${pct(-f)}`:`밀어내요 ${pct(f)}`,tone:f>.02?"sun":""}],V:[at(-200,0,0),at(250,0,230)]}; }
  // 녹은 소금: 이온이 반대 극으로 흘러가요. 고체는 4×3 바둑판, 액체는 부호마다 다른 줄로 지나가요.
  const GRID=Array.from({length:12},(_,i)=>{ const c=i%4, r=Math.floor(i/4); return {u:-90+c*60,o:-80+r*80,neg:(c+r)%2===0}; });
  const LANE=GRID.map((g,i)=>{ const k=GRID.slice(0,i).filter(h=>h.neg===g.neg).length; return {o:(g.neg?[-105,35]:[-35,105])[k%2],u:-115+Math.floor(k/2)*76.7+(k%2)*38}; });
  const wrap=x=>((x+115)%230+230)%230-115, arrived=raw=>Math.abs(Math.floor((raw+115)/230));
  function ions(S){ const liq=S.st===1; let arr=0;
    const B=GRID.map((g,i)=>{ let u=g.u, o=g.o; const z=8+(g.neg?11.4:7.2);
      if(liq){ const raw=LANE[i].u+(g.neg?-1:1)*40*S.time; u=wrap(raw); arr+=arrived(raw); o=LANE[i].o; } else u+=2*Math.sin(S.time*30+i);
      return g.neg?ball("ion"+i,at(u,o,z),19,"−","sun"):ball("ion"+i,at(u,o,z),12,"+","acc"); });
    B.unshift({id:"dish",...CYL,x:-205,y:-205,z:0,w:410,d:410,h:8,tone:liq?"sun thin":"thin"});
    return {B,arr}; }
  // 금속: 양이온은 제자리, 자유 전자는 이온 줄 사이로 흘러요.
  function metal(S){ let arr=0; const B=GRID.map((g,i)=>ball("ion"+i,at(g.u+1.5*Math.sin(S.time*30+i),g.o,9),15,"+","acc"));
    for(let k=0;k<14;k++){ const raw=-115+Math.floor(k/2)*32.9+(k%2)*16.4-40*S.time; arr+=arrived(raw); B.push(ball("fe"+k,at(wrap(raw),k%2?40:-40,6),6,"","sun")); }
    return {B,arr}; }
  function cell(B,on){ const z0=B[0].id==="dish"?8:0; return {B:[...B,{id:"ea",...CYL,x:EA[0]-14,y:EA[1]-14,z:z0,w:28,d:28,h:150-z0,face:"+",fs:20,tone:"sun"},{id:"eb",...CYL,x:EB[0]-14,y:EB[1]-14,z:z0,w:28,d:28,h:150-z0,face:"−",fs:20,tone:"dark"},{id:"lamp",...CYL,x:-22,y:-22,z:190,w:44,d:44,h:30,tone:on?"sun":""}],
    W:[{p:[[EA[0],EA[1],150],[EA[0],EA[1],205],[0,0,205]],tone:"solid"},{p:[[0,0,205],[EB[0],EB[1],205],[EB[0],EB[1],150]],tone:"solid"}],
    L:[{id:"lp",x:0,y:0,z:220,dy:-26,text:on?"전구 켜짐":"전구 꺼짐",tone:on?"sun":"mute"}],V:[[EA[0]-20,EA[1],0],[EB[0],EB[1]+20,240],at(0,130),at(0,-130)]}; }
  return {id:"salt",title:"소금이 만들어지는 법",sub:"전자 하나를 주고받아 단단한 소금 결정이 되기까지 따라가요.",real:"실제로는",
    legend:"전자 껍질 그림은 크기와 거리를 맞추지 않은 모형이에요.",
    init:()=>({step:0,t:0,n:3,sh:0,st:0,time:0}),
    enter:S=>{ S.time=0; if(S.step===1) S.t=0; if(S.step===2) S.n=3; if(S.step===3) S.sh=0; if(S.step===4) S.st=0; },
    changed:(S,k)=>{ if(k==="n") S.n=clamp(Math.round(S.n),2,4); if(k==="st") S.time=0; },
    acts:{give:(S,dt=.016)=>{ S.t=Math.min(1,S.t+dt*.9); return S.t<1; }, back:S=>{ S.t=0; }, run:(S,dt=.016)=>{ S.time+=dt; return true; }},
    goals:[["바깥 전자와 꽉 찬 껍질",0],["이온이 되는 과정",1],["이온 결합과 결정 격자",2],["단단하지만 깨지는 이유",3],["녹으면 전기가 통하는 이유",4],["금속 결합과의 차이",5]],
    hud:S=>{ const s=S.step;
      if(s<2){ const d=s===1&&S.t>=1; return [["Na 전하",d?"+1":"0",d],["Cl 전하",d?"−1":"0",d],["Na 껍질",d?"2·8":"2·8·1",0],["Cl 껍질",d?"2·8·8":"2·8·7",0]]; }
      if(s===2){ const l=lattice(S.n); return [["Na⁺",l.na+"개",1],["Cl⁻",l.cl+"개",1],["Cl⁻ ÷ Na⁺",(l.cl/l.na).toFixed(2),1]]; }
      if(s===3){ const f=slabF(S.sh); return [["밀어낸 거리",S.sh.toFixed(2)+"칸",1],["두 층 사이",Math.abs(f)<.02?"거의 0":f<0?"끌림":"밀림",1]]; }
      if(s===4) return [["상태",S.st?"녹은 액체":"고체",1],["움직이는 이온",S.st?"12개":"0개",0],["지나간 이온",ions(S).arr+"개",1]];
      return [["상태","고체 금속",0],["움직이는 것","자유 전자",1],["지나간 전자",metal(S).arr+"개",1]]; },
    steps:[
      {n:"두 원자",k:"개념",h:"나트륨과 염소를 만나요",
       b:`<p>나트륨은 바깥 껍질에 전자가 <b>1개</b>, 염소는 <b>7개</b> 있어요.</p><p>바깥 전자가 8개인 배치가 안정해요. 나트륨은 하나를 잃고, 염소는 하나를 얻으면 돼요.</p>`,
       scene:()=>pair(0)},
      {n:"넘겨주기",k:"직접 해보기",h:"전자 하나가 건너가요",
       b:`<p>나트륨이 바깥 전자를 염소에게 줘요. 잃은 쪽은 <b>+이온</b>, 얻은 쪽은 <b>−이온</b>이 되고 둘 다 바깥 전자가 8개인 배치가 돼요.</p>`,
       c:S=>ctl(S.t<1?playBtn("give","전자 넘겨주기",16):act("back","처음으로",1))+(S.t<1?`<p>단추를 눌러 전자를 옮겨 보세요.</p>`:`<p>떼는 데 <b>+${IE}</b>, 받을 때 <b>−${EAF}</b> kJ/mol이라 합은 <b>+${IE-EAF}</b>, 아직 손해예요. 그래도 소금이 되는 이유는 다음 단계에 있어요.</p>`),
       scene:S=>pair(S.t)},
      {n:"결정 격자",k:"직접 해보기",h:"+와 −가 번갈아 쌓여요",legend:"큰 노란 알이 Cl⁻, 작은 청록 알이 Na⁺예요. 크기 비율은 실제(181 : 102 pm)와 같아요.",
       b:`<p>+이온과 −이온은 서로 당겨서 사방으로 번갈아 쌓여요. 이 끌림이 <b>이온 결합</b>이고, 쌓인 모양이 <b>결정 격자</b>예요.</p>`,
       c:S=>ctl(range("한 변의 이온 수","n",S.n,2,4,1,`${S.n}개`,"작게","크게"))+`<p>결정이 되면 <b>${LAT}</b> kJ/mol이 나와요. 기체 원자에서 시작하면 ${IE-EAF} − ${LAT} = <b>${IE-EAF-LAT}</b>이라 크게 이득이에요.</p>`,
       r:`소금 결정은 전체 전하가 0이라 Na⁺와 Cl⁻가 1 : 1이에요. 그림처럼 일부만 잘라 보면 수가 조금 다를 수 있어요.`,
       scene:S=>lattice(S.n)},
      {n:"깨지는 이유",k:"직접 해보기",h:"단단한데 왜 깨질까요",legend:"이온을 점전하로 보고 두 층이 위아래로 당기거나 미는 힘을 더했어요.",
       b:`<p>층 사이가 서로 당겨서 단단해요. 그런데 한 층이 한 칸 밀리면 <b>같은 전하끼리 마주 보며</b> 밀어내서 툭 쪼개져요.</p>`,
       c:S=>{ const f=slabF(S.sh); return ctl(range("윗층 밀기","sh",S.sh,0,1,.05,`${S.sh.toFixed(2)}칸`,"그대로","한 칸"))+`<p>${f<-.02?`+ 위에 −가 있어 서로 당겨요. 끌림이 처음의 ${pct(-f)}예요.`:f>.02?`같은 전하가 마주 봐서 밀어내요. 그래서 소금은 망치로 치면 깨져요.`:"끌림과 밀림이 비겨서 힘이 거의 없어요."}</p>`; },
       scene:slab},
      {n:"녹이면",k:"직접 해보기",h:"녹으면 전기가 통해요",legend:"빠르기는 정한 값이에요. 끝까지 간 이온은 반대쪽에서 다시 나와요.",
       b:`<p>전기가 흐르려면 전하가 움직여야 해요. 고체 소금의 이온은 제자리에 묶여 있지만, <b>녹이면</b> 자유롭게 움직여요.</p>`,
       c:S=>ctl(picks("소금의 상태","st",["고체","녹인 액체"],S.st)+`<div style="height:8px"></div>`+playBtn("run","전기 걸기",16))+`<p>${S.st?`+이온은 −극으로, −이온은 +극으로 가요. 지금까지 <b>${ions(S).arr}개</b>가 지나갔어요.`:"이온이 제자리에서 떨기만 해서 전기가 흐르지 않아요."}</p>`,
       r:`소금은 801°C에서 녹아요. 물에 녹여도 이온이 풀려나서 소금물은 전기가 통해요.`,
       scene:S=>{ const r=ions(S), c=cell(r.B,S.st===1&&S.time>0); return c; }},
      {n:"금속 결합",k:"원리",h:"금속은 전자를 함께 써요",legend:"빠르기는 정한 값이에요. 끝까지 간 전자는 반대쪽에서 다시 나와요.",
       b:`<p>금속 원자는 바깥 전자를 내놓고 <b>전자 바다</b>를 함께 써요. 그래서 고체에서도 전기가 통하고, 층이 밀려도 전자가 이어 줘서 깨지지 않고 휘어요.</p>`,
       c:S=>ctl(playBtn("run","전기 걸기",16))+`<p>지금까지 전자 <b>${metal(S).arr}개</b>가 지나갔어요. 소금은 녹여야 통했지만 금속은 고체 그대로 통해요.</p>`,
       scene:S=>cell(metal(S).B,S.time>0)}
    ]};
})();

/* ═════════ 3. 전자를 나눠 갖기 ═════════ */
const L3=(()=>{
  // H₂ 모스 퍼텐셜: 깊이 4.747 eV, 바닥 74.1 pm, a = 1.944 Å⁻¹ (진동수 4401 cm⁻¹에서 계산)
  const DE=4.747, RE=74.1, AM=.01944, KJ=96.485;
  const VM=r=>DE*(1-Math.exp(-AM*(r-RE)))**2-DE, dV=r=>{ const e=Math.exp(-AM*(r-RE)); return 2*DE*AM*e*(1-e); };
  const X=r=>-250+r*1.6, ZV=v=>40+(v+DE)*24, CURVE=[]; for(let q=35;q<=250;q+=2.5) CURVE.push(at(X(q),0,ZV(VM(q))));
  function morse(r,lab){ const v=VM(r), x=X(r), e=at(x,0); // 가로축이 화면에서 수평이 되게 놓아요
    return {B:[ball("hA",at(-250,90,20),16,"H"),ball("hB",at(x,90,20),16,"H"),ball("mk",at(x,0,ZV(v)),9,"","sun")],
      W:[{p:CURVE,tone:"acc"},{p:[at(X(35),0,ZV(0)),at(X(250),0,ZV(0))],tone:"mute"},[at(x,90,34),at(x,0,ZV(v)-8)]],
      L:[{id:"ev",x:e[0],y:e[1],z:ZV(v)+6,dy:-26,text:lab||`${v.toFixed(2)} eV`}],V:[at(-270,110,0),at(X(250)+20,0,200)]}; }
  const MOL=[{n:"H₂",a:"H",b:1,L:74,E:436,lp:0,r:17},{n:"O₂",a:"O",b:2,L:121,E:498,lp:2,r:23},{n:"N₂",a:"N",b:3,L:110,E:945,lp:1,r:23}];
  function dia(S){ const m=MOL[S.m], hl=m.L*.8, c=[0,0,110], A=toW([-hl,0,0],c), Bq=toW([hl,0,0],c), B=[ball("dA",A,m.r,m.a,TONE[m.a]),ball("dB",Bq,m.r,m.a,TONE[m.a])], W=bond(A,Bq,m.r,m.r,{n:m.b,gap:11});
    [-1,1].forEach((sg,s)=>(m.lp===2?[[.5,.866],[.5,-.866]]:m.lp===1?[[1,0]]:[]).forEach(([du,dv],k)=>B.push(ball(`lp${s}${k}`,toW([sg*(hl+du*54),dv*54,0],c),11,"","ghost"))));
    const y0=-90, p=toW([0,y0,0],c), tick=u=>({p:[toW([u,y0-8,0],c),toW([u,y0+8,0],c)],tone:"solid"});
    W.push({p:[toW([-hl,y0,0],c),toW([hl,y0,0],c)],tone:"solid"},tick(-hl),tick(hl));
    return {B,W,L:[{id:"dl",x:p[0],y:p[1],z:p[2],dy:28,text:`${m.L} pm`}],V:[toW([-190,0,0],c),toW([190,0,0],c),toW([0,-135,0],c),toW([0,80,0],c)]}; }
  const ENV={H:2.20,C:2.55,O:3.44,Cl:3.16,F:3.98,Na:0.93};
  const PR=[["H–H","H","H"],["C–H","H","C"],["H–Cl","H","Cl"],["O–H","H","O"],["H–F","H","F"],["Na–Cl","Na","Cl"]];
  const en=S=>{ const [n,a,b]=PR[S.pr], d=ENV[b]-ENV[a]; return {n,a,b,d,ion:1-Math.exp(-d*d/4)}; };
  function polar(S){ const e=en(S), A=at(-100,0,30), Bq=at(100,0,30), off=66*e.d/2.23, B=[ball("pa",A,24,e.a,TONE[e.a]),ball("pb",Bq,24,e.b,TONE[e.b])], L=[];
    [[e.a,-100,"ca"],[e.b,100,"cb"]].forEach(([s,u,id])=>{ const p=at(u,-110), h=ENV[s]*35; B.push({id,...CYL,x:p[0]-20,y:p[1]-20,z:0,w:40,d:40,h,tone:id==="cb"&&e.d>.01?"acc":"",grow:1}); L.push({id:"l"+id,x:p[0],y:p[1],z:h,dy:-24,text:`${s} ${ENV[s].toFixed(2)}`}); });
    B.push(ball("e0",at(off,-12,30),7,"","sun"),ball("e1",at(off,12,30),7,"","sun"));
    const W=bond(A,Bq,24,24);
    if(e.d>.01){ W.push({p:[at(-50,0,80),at(50,0,80)],tone:"bad",arrow:1}); L.push({id:"da",x:A[0],y:A[1],z:0,dy:40,text:"δ+"},{id:"db",x:Bq[0],y:Bq[1],z:0,dy:40,text:"δ−",tone:"sun"}); }
    return {B,W,L,V:[at(-150,-130,150),at(150,40,0)]}; }
  return {id:"covalent",title:"전자를 나눠 갖기",sub:"전자를 나눠 가지며 생기는 결합의 길이와 세기, 쏠림을 계산해 봐요.",real:"실제로는",
    legend:"원자를 납작한 원판으로 그린 모형이에요.",
    init:()=>({step:0,r:150,m:0,pr:2}),
    enter:S=>{ if(S.step===1) S.r=150; if(S.step===3) S.m=0; if(S.step===4) S.pr=2; },
    changed:(S,k)=>{ if(k==="r") S.r=clamp(Math.round(S.r),35,250); },
    acts:{settle:S=>{ const st=clamp(150*dV(S.r),-40,40); S.r=clamp(S.r-st,35,250); return Math.abs(st)>.02; }},
    goals:[["전자쌍을 함께 쓰기",0],["거리에 따른 에너지",1],["결합 길이와 결합 에너지",2],["단일·이중·삼중 결합",3],["전기음성도와 극성",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["함께 쓰는 전자","2개 (1쌍)",1],["원자마다 쓰는 전자","2개",0]];
      if(s<3){ const r=s===1?S.r:RE, v=VM(r), g=dV(r); return [["거리",r.toFixed(0)+" pm",s===1],["에너지",v.toFixed(2)+" eV",1],["두 원자 사이",Math.abs(g)<.003?"평형":g>0?"당겨요":"밀어내요",s===1]]; }
      if(s===3){ const m=MOL[S.m]; return [["결합",["단일","이중","삼중"][m.b-1]+" 결합",1],["결합 길이",m.L+" pm",1],["결합 에너지",m.E+" kJ/mol",1]]; }
      const e=en(S); return [["전기음성도 차이",e.d.toFixed(2),1],["이온성",e.d<.01?"0%":pct(e.ion),1],["전자쌍",e.d<.01?"가운데":`${e.b} 쪽`,0]]; },
    steps:[
      {n:"함께 쓰기",k:"개념",h:"전자를 나눠 가져요",
       b:`<p>수소 원자는 전자가 1개뿐이에요. 두 원자가 하나씩 내놓아 <b>전자쌍</b>을 함께 쓰면, 둘 다 헬륨처럼 꽉 찬 2개를 가진 셈이에요.</p><p>이렇게 전자를 나누는 결합이 <b>공유 결합</b>이에요.</p>`,
       scene:()=>{ const x=X(RE), m=(-250+x)/2; return {B:[ball("hA",[-250,90,20],16,"H"),ball("hB",[x,90,20],16,"H"),ball("s0",[m,78,20],7,"","sun"),ball("s1",[m,102,20],7,"","sun")],W:[{p:ring([-250,90,20],65),tone:"mute"},{p:ring([x,90,20],65),tone:"mute"}],L:[{id:"sh",x:m,y:90,z:30,dy:-50,text:"전자쌍을 함께 써요",tone:"sun"}]}; }},
      {n:"거리와 에너지",k:"직접 해보기",h:"너무 멀지도 가깝지도 않게",legend:"모스 퍼텐셜로 실제 계산한 곡선이에요. 가로는 거리, 높이는 에너지예요.",
       b:`<p>두 원자를 가깝게 하면 전자쌍을 함께 당겨서 에너지가 내려가요. 너무 가까우면 원자핵끼리 밀어내 다시 올라가요.</p>`,
       c:S=>ctl(range("두 원자 사이 거리","r",S.r,35,250,1,`${S.r.toFixed(0)} pm`,"가깝게","멀리")+playBtn("settle","손 놓기",16))+`<p>${S.r<60?"너무 가까워서 서로 밀어내요. 에너지가 치솟아요.":S.r>150?"멀어질수록 끌림이 약해져서 에너지가 0에 가까워져요.":S.r>90?"바닥보다 멀어서 서로 당겨요. 손을 놓으면 바닥으로 굴러가요.":"골짜기 바닥 근처예요. 손을 놓으면 바닥으로 굴러가요."}</p>`,
       scene:S=>morse(S.r)},
      {n:"결합 길이",k:"원리",h:"바닥이 결합 길이예요",legend:"모스 퍼텐셜: 깊이 4.75 eV, 바닥 74.1 pm, a = 1.94 Å⁻¹로 계산했어요.",
       b:`<p>에너지가 가장 낮은 골짜기 바닥이 <b>결합 길이</b>예요. 수소 분자는 약 <b>74 pm</b>에서 가장 안정해요. 바닥의 깊이가 결합을 끊는 데 드는 에너지예요.</p>`,
       c:()=>`<p>깊이 ${DE.toFixed(2)} eV × ${KJ.toFixed(1)} = <b>${(DE*KJ).toFixed(0)} kJ/mol</b></p>`,
       r:`분자는 바닥에서도 조금 떨고 있어서 0 K에서 끊는 데는 약 432 kJ/mol이 들어요. 25°C에서는 약 436 kJ/mol이에요.`,
       scene:()=>{ const c=morse(RE,`바닥 ${(-DE).toFixed(2)} eV`), x=X(RE); const m=at((-250+x)/2,140); c.W.push({p:[at(-250,140,20),at(x,140,20)],tone:"solid"},{p:[at(-250,140,10),at(-250,140,30)],tone:"solid"},{p:[at(x,140,10),at(x,140,30)],tone:"solid"}); c.L.push({id:"bl",x:m[0],y:m[1],z:20,dy:60,text:"결합 길이 74 pm"}); return c; }},
      {n:"이중·삼중",k:"직접 해보기",h:"여러 쌍을 나누기도 해요",
       b:`<p>산소는 두 쌍, 질소는 세 쌍을 나눠야 바깥 껍질이 8개가 돼요. 같은 원자끼리라면 나누는 쌍이 많을수록 대체로 <b>짧고 강해요</b>.</p>`,
       c:S=>{ const m=MOL[S.m]; return ctl(picks("분자를 골라 보세요","m",["H₂ 수소","O₂ 산소","N₂ 질소"],S.m))+table(["원자","혼자 가진","함께 쓰는","합"],[[m.a,`${m.lp*2}개`,`${m.b*2}개`,`<b>${m.lp*2+m.b*2}개</b>`]]); },
       legend:"점선 원은 결합하지 않은 전자쌍이에요. 길이는 실제 비율대로 그렸어요.",
       r:`O₂에는 사실 짝 없는 전자가 2개 있어서 자석에 끌려요. 그림은 가장 간단한 모형이에요.`,
       scene:dia},
      {n:"전기음성도",k:"직접 해보기",h:"전자쌍이 한쪽으로 쏠려요",legend:"전기음성도는 폴링 값이에요. 이온성은 폴링의 어림식 1 − e^(−차이²/4)로 계산했어요.",
       b:`<p>원자마다 전자쌍을 당기는 힘, <b>전기음성도</b>가 달라요. 차이가 클수록 전자쌍이 쏠려 한쪽은 조금 +(δ+), 다른 쪽은 조금 −(δ−)를 띠어요.</p>`,
       c:S=>{ const e=en(S); return ctl(picks("결합을 골라 보세요","pr",PR.map(p=>p[0]),S.pr))+`<p>차이 ${e.d.toFixed(2)} → 이온성 약 <b>${e.d<.01?"0%":pct(e.ion)}</b>. ${e.d<.1?"전자쌍을 똑같이 나눠요.":e.d<1?"조금 쏠려 약한 극성이 생겨요.":e.d<2?"많이 쏠려 극성이 커요.":"전자를 거의 넘겨준 셈이라 이온 결합에 가까워요."}</p>`; },
       scene:polar}
    ]};
})();

/* ═════════ 4. 분자의 모양 ═════════ */
const L4=(()=>{
  const CEN=[0,0,130], S3=Math.sqrt(3)/2;
  const rotV0=(p,t)=>[p[0]*Math.cos(t)+p[2]*Math.sin(t),p[1],-p[0]*Math.sin(t)+p[2]*Math.cos(t)];
  // 조금 위에서 내려다보게 20° 기울여요. 앞뒤로 겹치는 원자가 아래위로 벌어져 모두 보여요.
  const TL=rad(20), tilt=p=>[p[0],p[1]*Math.cos(TL)-p[2]*Math.sin(TL),p[1]*Math.sin(TL)+p[2]*Math.cos(TL)], rotV=(p,t)=>tilt(rotV0(p,t));
  // 결합 방향(단위 벡터, u 오른쪽 · v 위 · w 앞). 표시한 각은 모두 이 좌표의 내적으로 다시 계산해요.
  const sT=Math.sqrt(8)/3, CH4=[[0,1,0],[sT,-1/3,0],[sT*Math.cos(2*Math.PI/3),-1/3,sT*Math.sin(2*Math.PI/3)],[sT*Math.cos(4*Math.PI/3),-1/3,sT*Math.sin(4*Math.PI/3)]];
  const NH3=(()=>{ const a=rad(107), s=Math.sin(a/2), c=Math.cos(a/2), y=-Math.cos(a)/c, b=[[s,-c,0],[-s,-c,0],[0,y,Math.sqrt(1-y*y)]]; return {b,lp:[vunit(vmul(vadd(vadd(b[0],b[1]),b[2]),-1))]}; })();
  const ha=rad(104.5/2), la=rad(57.5), H2O={b:[[Math.sin(ha),-Math.cos(ha),0],[-Math.sin(ha),-Math.cos(ha),0]],lp:[[0,Math.cos(la),Math.sin(la)],[0,Math.cos(la),-Math.sin(la)]]};
  const MOLS=[
    {n:"CO₂",k:"직선",c:"C",o:"O",L:116,ro:19,kb:2,b:[[1,0,0],[-1,0,0]],lp:[],en:[2.55,3.44]},
    {n:"BF₃",k:"평면 삼각형",c:"B",o:"F",L:131,ro:19,b:[[0,1,0],[-S3,-.5,0],[S3,-.5,0]],lp:[],en:[2.04,3.98]},
    {n:"CH₄",k:"정사면체",c:"C",o:"H",L:109,ro:14,b:CH4,lp:[],en:[2.55,2.20]},
    {n:"NH₃",k:"삼각뿔",c:"N",o:"H",L:101,ro:14,b:NH3.b,lp:NH3.lp,en:[3.04,2.20]},
    {n:"H₂O",k:"굽은 모양",c:"O",o:"H",L:96,ro:14,b:H2O.b,lp:H2O.lp,en:[3.44,2.20]}];
  const angOf=bs=>deg(Math.acos(clamp(vdot(bs[0],bs[1]),-1,1)));
  const scr=bs=>{ const a=[bs[0][0],bs[0][1]], b=[bs[1][0],bs[1][1]], la=Math.hypot(...a), lb=Math.hypot(...b); return la<.08||lb<.08?null:deg(Math.acos(clamp((a[0]*b[0]+a[1]*b[1])/(la*lb),-1,1))); };
  const bondsOf=(m,rot)=>MOLS[m].b.map(b=>rotV(b,rot));
  function mol(m,rot,{arc=true,lpl=false,dip=false}={}){
    const M=MOLS[m], c=CEN, cw=toW([0,0,0],c), bs=bondsOf(m,rot), B=[ball("mc",cw,22,M.c,TONE[M.c])], W=[], L=[];
    bs.forEach((b,i)=>{ const p=toW(vmul(b,M.L),c); B.push(ball("mo"+i,p,M.ro,M.o,TONE[M.o])); W.push(...bond(cw,p,22,M.ro,{n:M.kb||1})); });
    M.lp.forEach((b,i)=>B.push(ball("ml"+i,toW(vmul(rotV(b,rot),M.L*.68),c),12,"","ghost")));
    if(lpl&&M.lp.length){ const p=toW(vmul(rotV(M.lp[0],rot),M.L*.68),c); L.push({id:"lpl",x:p[0],y:p[1],z:p[2],dy:-34,text:"비공유 전자쌍",tone:"mute"}); }
    if(arc){ const a0=bs[0], a1=bs[1], d=clamp(vdot(a0,a1),-1,1), A=Math.acos(d); let e2=vsub(a1,vmul(a0,d)); e2=vlen(e2)<1e-6?[0,1,0]:vunit(e2);
      const dir=t=>vadd(vmul(a0,Math.cos(t*A)),vmul(e2,Math.sin(t*A))), p=[]; for(let i=0;i<=20;i++) p.push(toW(vmul(dir(i/20),M.L*.42),c));
      const sa=scr([a0,a1]), q=toW(vadd(vmul(dir(.5),M.L*.95),[sa==null||sa<60?M.L*.75:0,0,0]),c); W.push({p,tone:"acc",over:1}); L.push({id:"ang",x:q[0],y:q[1],z:q[2],dy:0,text:fdeg(deg(A))}); }
    if(dip){ const D=dipole(m), d=D.d;
      bs.forEach(b=>{ let off=vcross(b,[0,0,1]); off=vlen(off)<.1?[0,0,0]:vmul(vunit(off),14); const mid=vadd(vmul(b,M.L*.5),off), half=vmul(b,d*24);
        W.push({p:[toW(vsub(mid,half),c),toW(vadd(mid,half),c)],tone:"bad",arrow:1,over:1}); });
      const lb=toW([0,-M.L*1.3,0],c);
      if(D.n>.01){ const q=toW(vmul(vunit(tilt(D.s)),D.n*60),c); W.push({p:[cw,q],tone:"acc thick",arrow:1,over:1}); }
      L.push({id:"sum",x:lb[0],y:lb[1],z:lb[2],dy:0,text:`벡터 합 ${D.n>.01?D.n.toFixed(2):"0"}`,tone:"sun"}); }
    const R=M.L*1.25; return {B,W,L,V:[[R,0,0],[-R,0,0],[0,R,0],[0,-R,0],[0,0,R],[0,0,-R]].map(p=>toW(p,c))};
  }
  // 결합 극성을 전기음성도 차이로 잡고(바깥 원자 쪽이 +), 3차원 벡터로 더해요.
  function dipole(m){ const M=MOLS[m], d=M.en[1]-M.en[0]; let s=[0,0,0]; M.b.forEach(b=>{ s=vadd(s,vmul(b,d)); }); return {d,s,n:vlen(s)}; }
  // 전자쌍 밀어내기: 공 위의 점들이 1/r² 힘으로 서로 밀어내요.
  const crowd=n=>[[0,45],[100,40],[200,50],[290,45]].slice(0,n).map(([az,th])=>[Math.sin(rad(th))*Math.cos(rad(az)),Math.cos(rad(th)),Math.sin(rad(th))*Math.sin(rad(az))]);
  const minAng=p=>{ let m=180; p.forEach((a,i)=>p.forEach((b,j)=>{ if(j>i) m=Math.min(m,deg(Math.acos(clamp(vdot(a,b),-1,1)))); })); return m; };
  function balloons(S){ const c=CEN, cw=toW([0,0,0],c), B=[ball("mc",cw,22,"","dark")], W=[];
    S.pts.forEach((p,i)=>{ const q=toW(vmul(tilt(p),100),c); B.push(ball("mo"+i,q,15,"","acc")); W.push(...bond(cw,q,22,15)); });
    const lb=toW([0,-150,0],c); return {B,W,L:[{id:"ang",x:lb[0],y:lb[1],z:lb[2],dy:0,text:`가장 좁은 각 ${fdeg(minAng(S.pts))}`}],V:[[125,0,0],[-125,0,0],[0,125,0],[0,-160,0],[0,0,125],[0,0,-125]].map(p=>toW(p,c))}; }
  // 수소 결합: 물 4분자. O···O 280 pm, O–H 96 pm (그림 배율 0.7)
  function align(a,b){ const v=vcross(a,b), s=vlen(v), c=vdot(a,b); if(s<1e-9) return c>0?(p=>p):(p=>vmul(p,-1)); const k=vmul(v,1/s), t=Math.atan2(s,c);
    return p=>vadd(vadd(vmul(p,Math.cos(t)),vmul(vcross(k,p),Math.sin(t))),vmul(k,vdot(k,p)*(1-Math.cos(t)))); }
  const HB=(()=>{ const oh=96*.7, oo=280*.7, [b0,b1]=H2O.b, l0=H2O.lp[0], mols=[{o:[0,0,0],h:[vmul(b0,oh),vmul(b1,oh)]}];
    const put=(o,R)=>mols.push({o,h:H2O.b.map(b=>vadd(o,vmul(R(b),oh)))});
    put(vmul(b0,oo),align(l0,vmul(b0,-1))); put(vmul(l0,oo),align(b0,vmul(l0,-1))); put(vmul(b1,oo),align(l0,vmul(b1,-1)));
    return {mols,hb:[[mols[0].h[0],mols[1].o],[mols[2].h[0],mols[0].o],[mols[0].h[1],mols[3].o]]}; })();
  function water(){ const c=[0,0,170], B=[], W=[];
    HB.mols.forEach((m,i)=>{ const o=toW(m.o,c); B.push(ball("wo"+i,o,16,"O","bad")); m.h.forEach((h,j)=>{ const p=toW(h,c); B.push(ball(`wh${i}${j}`,p,10,"H")); W.push(...bond(o,p,16,10,{tone:"solid"})); }); });
    HB.hb.forEach(([h,o])=>{ const a=toW(h,c), b=toW(o,c), u=vunit(vsub(b,a)); W.push([vadd(a,vmul(u,13)),vsub(b,vmul(u,20))]); });
    const m=toW(vmul(vadd(HB.hb[0][0],HB.hb[0][1]),.5),c), o=toW([0,0,0],c);
    return {B,W,L:[{id:"hbl",x:m[0],y:m[1],z:m[2],dy:-6,text:"수소 결합",tone:"sun"},{id:"wml",x:o[0],y:o[1],z:o[2],dy:46,text:"물 분자"}]}; }
  // 얼음 띄우기: 잠기는 비율 = 얼음 밀도 ÷ 액체 밀도
  const LIQ=[["민물",1.000],["바닷물",1.025],["에탄올",0.789]], ICE=0.917;
  function ice(S){ const [nm,rho]=LIQ[S.liq], f=ICE/rho, s=110, WL=170, sink=f>1, zb=sink?0:WL-f*s, top=zb+s, B=[], W=[];
    [[-170,-170,115,340],[55,-170,115,340],[-55,-170,110,115],[-55,55,110,115]].forEach(([x,y,w,d],i)=>B.push({id:"wv"+i,x,y,z:WL-6,w,d,h:6,tone:"acc thin"}));
    if(sink) B.push({id:"wv4",x:-55,y:-55,z:WL-6,w:110,d:110,h:6,tone:"acc thin"});
    B.push({id:"iu",x:-55,y:-55,z:zb,w:s,d:s,h:Math.min(top,WL-6)-zb,tone:"ghost"}); if(!sink) B.push({id:"ia",x:-55,y:-55,z:WL,w:s,d:s,h:top-WL,top:"얼음",ts:20});
    const k=[[-170,-170],[170,-170],[170,170],[-170,170]]; W.push({p:[...k,k[0]].map(([x,y])=>[x,y,0]),tone:"mute"}); k.forEach(([x,y])=>W.push({p:[[x,y,0],[x,y,WL-6]],tone:"mute"}));
    return {B,W,L:[{id:"ab",x:0,y:0,z:sink?WL:top,dy:-50,text:sink?"가라앉았어요":`물 위로 ${((1-f)*100).toFixed(1)}%`,tone:sink?"":"sun"},{id:"lq",x:0,y:170,z:WL,dy:30,text:`${nm} ${rho.toFixed(3)} g/cm³`}],V:[[-170,-170,0],[170,170,200]]}; }
  const names=MOLS.map(m=>m.n);
  return {id:"shape",title:"분자의 모양",sub:"전자쌍이 서로 밀어내는 힘으로 분자의 입체 모양과 극성을 계산해요.",real:"실제로는",
    legend:"원자 위치는 실제 결합 길이(pm)와 각도로 계산한 3차원 좌표를 그대로 비춘 거예요. 점선 원은 비공유 전자쌍이에요.",
    init:()=>({step:0,dn:2,pts:crowd(4),it:0,done:false,m2:0,m:2,rot:0,m4:1,pm:4,liq:0}),
    enter:S=>{ if(S.step===0){ S.pts=crowd(S.dn+2); S.it=0; S.done=false; } if(S.step===1) S.m2=0; if(S.step===2){ S.m=2; S.rot=0; } if(S.step===3) S.m4=1; if(S.step===4) S.pm=4; if(S.step===6) S.liq=0; },
    changed:(S,k)=>{ if(k==="dn"){ S.pts=crowd(S.dn+2); S.it=0; S.done=false; } if(k==="rot") S.rot=clamp(Math.round(S.rot/5)*5,0,360); },
    acts:{
      relax:S=>{ const p=S.pts, F=p.map((a,i)=>{ let f=[0,0,0]; p.forEach((b,j)=>{ if(i!==j){ const d=vsub(a,b), r=Math.max(.05,vlen(d)); f=vadd(f,vmul(d,1/(r*r*r))); } }); return vsub(f,vmul(a,vdot(f,a))); });
        let mx=0; S.pts=p.map((a,i)=>{ let st=vmul(F[i],.06); const l=vlen(st); if(l>.08) st=vmul(st,.08/l); mx=Math.max(mx,Math.min(l,.08)); return vunit(vadd(a,st)); });
        S.it++; S.done=mx<1e-4; return !S.done; },
      mess:S=>{ const R=rng(S.mix=(S.mix||0)+1); let p=S.pts; for(let k=0;k<200;k++){ p=S.pts.map(()=>{ const az=R()*2*Math.PI, th=rad(25+R()*40); return [Math.sin(th)*Math.cos(az),Math.cos(th),Math.sin(th)*Math.sin(az)]; }); if(p.length<2||minAng(p)>=40) break; } S.pts=p; S.it=0; S.done=false; }},
    goals:[["전자쌍은 서로 밀어내요",0],["결합만 있을 때의 모양",1],["입체를 화면에 비추기",2],["비공유 전자쌍의 효과",3],["극성의 벡터 합",4],["수소 결합과 뜨는 얼음",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["전자쌍",S.pts.length+"개",0],["가장 좁은 각",fdeg(minAng(S.pts)),1],["계산 횟수",S.it+"번",0]];
      if(s<4){ const m=s===1?S.m2:s===2?S.m:2+S.m4, M=MOLS[m], bs=bondsOf(m,s===2?rad(S.rot):0), out=[["분자",M.n,0],["모양",M.k,s!==2],["결합각",fdeg(angOf(bs)),s!==2]]; if(s===2){ const p=scr(bs); out.push(["화면 속 각",p==null?"–":fdeg(p),1]); } return out; }
      if(s===4){ const D=dipole(S.pm); return [["분자",MOLS[S.pm].n,0],["결합 하나의 극성",Math.abs(D.d).toFixed(2),0],["벡터 합",D.n.toFixed(2),1]]; }
      if(s===5) return [["O–H 공유 결합","96 pm",0],["H···O 수소 결합",`약 ${280-96} pm`,1]];
      const [nm,rho]=LIQ[S.liq], f=ICE/rho; return [["얼음 밀도",ICE.toFixed(3)+" g/cm³",0],[nm+" 밀도",rho.toFixed(3)+" g/cm³",1],["잠기는 비율",f>1?"100% (가라앉음)":(f*100).toFixed(1)+"%",1]]; },
    steps:[
      {n:"밀어내기",k:"직접 해보기",h:"전자쌍은 서로 밀어내요",auto:["relax",16],legend:"전자쌍을 공 위의 점으로 두고, 거리 제곱에 반비례하는 힘으로 밀어내며 실제로 계산해요.",
       b:`<p>가운데 원자 둘레의 전자쌍은 모두 −전기라 서로 밀어내요. 그래서 <b>가장 멀리 떨어지는 자리</b>로 퍼지고, 이것이 분자 모양을 정해요.</p>`,
       c:S=>ctl(picks("전자쌍 수","dn",["2개","3개","4개"],S.dn)+`<div style="height:8px"></div>`+playBtn("relax","밀어내기",16)+act("mess","다시 뭉치기",1))+`<p>${S.done?`가장 좁은 각이 <b>${fdeg(minAng(S.pts))}</b>에서 멈췄어요.`:`지금 가장 좁은 각은 ${fdeg(minAng(S.pts))}예요. 밀어내기를 눌러 보세요.`}</p>`,
       scene:balloons},
      {n:"세 분자",k:"직접 해보기",h:"결합만 있으면 고르게 퍼져요",
       b:`<p>이중 결합도 한 방향을 차지하는 <b>전자쌍 한 무리</b>로 세요. 무리가 2개면 직선, 3개면 평면 삼각형, 4개면 정사면체예요.</p>`,
       c:S=>{ const a=fdeg(angOf(bondsOf(S.m2,0))); return ctl(picks("분자를 골라 보세요","m2",names.slice(0,3),S.m2))+`<p>${[`C 둘레에 무리가 2개라 정반대로 놓여 <b>${a}</b> 직선이에요.`,`무리가 3개라 한 평면에서 <b>${a}</b>씩 벌어져요.`,`4개는 평면(90°)보다 입체로 퍼질 때 더 멀어요. <b>${a}</b>예요.`][S.m2]}</p>`; },
       scene:S=>mol(S.m2,0)},
      {n:"돌려 보기",k:"직접 해보기",h:"입체는 돌려 봐야 보여요",
       b:`<p>그림은 실제 3차원 좌표를 화면에 비춘 거예요. 돌리면 화면 속 각은 달라져도 <b>실제 각은 그대로</b>예요.</p>`,
       c:S=>{ const bs=bondsOf(S.m,rad(S.rot)), p=scr(bs); return ctl(picks("분자","m",names,S.m)+range("돌리기","rot",S.rot,0,360,5,`${S.rot}°`,"0°","360°"))+`<p>실제 <b>${fdeg(angOf(bs))}</b>, ${p==null?"한 결합이 보는 방향과 나란해서 각이 안 보여요.":`화면에서는 <b>${fdeg(p)}</b>로 보여요.`}</p>`; },
       scene:S=>mol(S.m,rad(S.rot))},
      {n:"비공유 전자쌍",k:"원리",h:"혼자인 전자쌍이 더 세게 밀어요",
       b:`<p>NH₃와 H₂O도 전자쌍 무리는 4개예요. 그런데 결합하지 않은 <b>비공유 전자쌍</b>은 더 넓게 퍼져 결합을 밀어내서 각이 좁아져요.</p>`,
       c:S=>ctl(picks("분자를 골라 보세요","m4",names.slice(2),S.m4))+`<p>비공유 전자쌍 ${S.m4}개 → <b>${fdeg(angOf(bondsOf(2+S.m4,0)))}</b></p>`,
       r:`측정값은 NH₃ 106.7°, H₂O 104.5°예요. 간단한 규칙으로도 좁아지는 순서가 잘 맞아요.`,
       scene:S=>mol(2+S.m4,0,{lpl:true})},
      {n:"극성 더하기",k:"직접 해보기",h:"극성은 화살표처럼 더해요",legend:"빨간 화살표는 전자가 쏠리는 방향, 길이는 전기음성도 차이로 단순하게 잡은 예시예요.",
       b:`<p>결합마다 전자가 쏠린 쪽으로 화살표를 그리고 <b>벡터로 더해요</b>. 모두 상쇄돼 0이 되면 무극성, 물처럼 남으면 극성 분자예요.</p>`,
       c:S=>{ const D=dipole(S.pm); return ctl(picks("분자를 골라 보세요","pm",names,S.pm))+`<p>가로 ${f2(D.s[0])} · 세로 ${f2(D.s[1])} · 앞뒤 ${f2(D.s[2])}<br>합의 크기 <b>${D.n.toFixed(2)}</b> → ${D.n>.01?"극성 분자":"무극성 분자"}</p>`; },
       r:`실제 쌍극자 모멘트는 물 1.85 D, 암모니아 1.47 D이고 CO₂·BF₃·CH₄는 0이에요.`,
       scene:S=>mol(S.pm,0,{arc:false,dip:true})},
      {n:"수소 결합",k:"개념",h:"물 분자끼리 손을 잡아요",legend:"실선은 공유 결합, 움직이는 점선은 수소 결합이에요. 실제 거리(O···O 280 pm)로 계산했어요.",
       b:`<p>물의 H는 조금 +, O는 조금 −를 띠어요. 그래서 한 분자의 H가 옆 분자 O의 비공유 전자쌍 쪽에 끌려요. 이것이 <b>수소 결합</b>이에요.</p>`,
       r:`수소 결합 덕분에 물은 분자가 작은데도 1기압에서 100°C가 돼야 끓어요.`,
       scene:water},
      {n:"얼음이 뜨는 이유",k:"직접 해보기",h:"얼음은 물보다 가벼워요",legend:"얼음이 떠 있을 때 잠기는 비율은 얼음 밀도 ÷ 액체 밀도예요. 얼음이 더 무거우면 가라앉아요.",
       b:`<p>얼어붙으면 수소 결합이 육각형 틀을 만들어 틈이 많아져요. 같은 무게라도 부피가 약 <b>${((1/ICE-1)*100).toFixed(0)}%</b> 커서 물에 떠요.</p>`,
       c:S=>{ const [nm,rho]=LIQ[S.liq], f=ICE/rho; return ctl(picks("얼음을 어디에 넣을까요?","liq",LIQ.map(l=>l[0]),S.liq))+`<p>${f>1?`${nm}이 얼음보다 가벼워서 얼음이 가라앉아요.`:`잠기는 비율 = ${ICE} ÷ ${rho.toFixed(3)} = <b>${(f*100).toFixed(1)}%</b>`}</p>`; },
       scene:ice}
    ]};
})();

/* ═════════ 5. 알갱이를 세는 몰 ═════════ */
const L5=(()=>{
  const AW={H:1.008,C:12.011,O:15.999,Na:22.990,Cl:35.45,Fe:55.845,Au:196.97};
  const ELS=[["탄소","C"],["산소","O"],["나트륨","Na"],["철","Fe"],["금","Au"]];
  const CMP=[["물 H₂O",[["H",2],["O",1]]],["이산화 탄소 CO₂",[["C",1],["O",2]]],["소금 NaCl",[["Na",1],["Cl",1]]],["포도당 C₆H₁₂O₆",[["C",6],["H",12],["O",6]]]];
  const mm=f=>f.reduce((a,[e,k])=>a+AW[e]*k,0);
  const SOL=[["소금",mm([["Na",1],["Cl",1]]),5.4],["설탕",mm([["C",12],["H",22],["O",11]]),2.6]];
  const RG=0.082057, ONE=[["철","Fe"],["나트륨","Na"],["탄소","C"]];
  const col=(id,u,h,o={})=>{ const p=at(u,0); return {id,...CYL,x:p[0]-45,y:p[1]-45,z:0,w:90,d:90,h,...o}; };
  function weigh(S){ const [k,e]=ELS[S.el], M=AW[e], n=S.g/M, lp=at(-110,0), cp=at(110,0), B=[{id:"lump",...CYL,x:lp[0]-50,y:lp[1]-50,z:0,w:100,d:100,h:8+S.g*1.4,tone:"sun"}], L=[above(B[0],`${k} ${S.g} g`)];
    const full=Math.floor(n), cnt=Math.ceil(n-1e-9); for(let i=0;i<cnt;i++) B.push({id:"cr"+i,x:cp[0]-40,y:cp[1]-40,z:i*17,w:80,d:80,h:i<full?14:Math.max(2,14*(n-full)),tone:"acc thin",delay:i*40});
    L.push({id:"ml",x:cp[0],y:cp[1],z:cnt*17,dy:-26,text:`${n.toFixed(2)}몰`});
    return {B,L,V:[at(-170,-60,0),at(170,60,180)]}; }
  function compound(S){ const f=CMP[S.cp][1], M=mm(f), n=f.length+1, xs=i=>(i-(n-1)/2)*130, B=[], L=[];
    f.forEach(([e,k],i)=>{ const m=AW[e]*k, b=col("cm"+e,xs(i),10+m*.75,{top:`${e}×${k}`,ts:18,tone:TONE[e],delay:i*100,grow:1}); B.push(b); L.push(above(b,`${m.toFixed(2)} g`,{dy:-48})); });
    const t=col("cmT",xs(n-1),10+M*.75,{top:"합",ts:20,tone:"sun",grow:1,delay:300}); B.push(t); L.push(above(t,`${M.toFixed(2)} g`,{tone:"sun",dy:-48}));
    return {B,L,V:[at(-250,0,0),at(250,0,160)]}; }
  const glass=(R,H)=>{ const s=R*Math.SQRT1_2; return [{p:ring([0,0,0],R),tone:"solid"},{p:ring([0,0,H],R),tone:"solid"},{p:[[s,-s,0],[s,-s,H]],tone:"solid"},{p:[[-s,s,0],[-s,s,H]],tone:"solid"}]; };
  const conc=S=>{ const [nm,M,top]=SOL[S.so], V=S.ml/1000, n=Math.min(S.sg/M,top*V); return {nm,M,n,C:n/V,left:Math.max(0,S.sg-n*M)}; };
  function beaker(S){ const {n,C,left}=conc(S), R=90, H=200, hl=S.ml*.18, full=Math.floor(n/.05+1e-9), rest=n/.05-full, cnt=full+(rest>.02?1:0), B=[], W=glass(R,H);
    W.push({p:ring([0,0,hl],R-2),tone:"acc"});
    for(let k=0;k<cnt;k++){ const r=(R-16)*Math.sqrt(frac(k*.618+.1)), a=k*2.39996, z=8+(hl-16)*frac(k*.4142+.37); B.push(ball("dt"+k,[r*Math.cos(a),r*Math.sin(a),z],k<full?6:2.5+3*rest,"","sun")); }
    if(left>.5) B.push({id:"pile",...CYL,x:-50,y:-50,z:0,w:100,d:100,h:3+left*.08,tone:""});
    return {B,W,L:[{id:"cc",x:0,y:0,z:H,dy:-30,text:`${C.toFixed(2)} mol/L`,tone:"sun"}],V:[[-R,-R,0],[R,R,H]]}; }
  const gasV=S=>S.gn*RG*(S.tc+273.15);
  function gas(S){ const TK=S.tc+273.15, Vl=gasV(S), R=80, zp=Vl*2.5, sp=Math.sqrt(TK/273.15), B=[], W=glass(R,180);
    B.push({id:"pis",...CYL,x:-R+3,y:-R+3,z:zp,w:2*R-6,d:2*R-6,h:12,tone:"dark"},{id:"rod",...CYL,x:-7,y:-7,z:zp+12,w:14,d:14,h:Math.max(20,215-zp-12)});
    for(let k=0;k<Math.round(S.gn*12);k++){ const ph=frac(k*.618+S.time*.6*sp*(.7+.6*frac(k*.37))), tri=1-Math.abs(2*ph-1), r=12*Math.sqrt(k+.5), a=k*2.39996+S.time*.3*sp;
      B.push(ball("g"+k,[r*Math.cos(a),r*Math.sin(a),6+tri*Math.max(0,zp-16)],6,"","acc")); }
    return {B,W,L:[{id:"vl",x:R*.7,y:R*.7,z:zp+12,dy:-14,text:`${Vl.toFixed(1)} L`,tone:"sun"}],V:[[-R,-R,0],[R,R,230]]}; }
  return {id:"mole",title:"알갱이를 세는 몰",sub:"너무 작아 셀 수 없는 원자를 무게로 세는 법을 계산해 봐요.",real:"실제로는",
    legend:"원자량은 IUPAC 표준값을 소수 셋째 자리 안팎으로 썼어요.",
    init:()=>({step:0,el:0,g:24,cp:0,so:0,sg:29,ml:500,gn:1,tc:0,time:0}),
    enter:S=>{ if(S.step===2){ S.el=0; S.g=24; } if(S.step===3) S.cp=0; if(S.step===4){ S.so=0; S.sg=29; S.ml=500; } if(S.step===5){ S.gn=1; S.tc=0; S.time=0; } },
    changed:(S,k)=>{ if(k==="g"||k==="sg") S[k]=Math.round(S[k]); if(k==="ml") S.ml=Math.round(S.ml/50)*50; if(k==="tc") S.tc=Math.round(S.tc/5)*5; if(k==="gn") S.gn=Math.round(S.gn*10)/10; },
    acts:{gas:(S,dt=.016)=>{ S.time+=dt; return true; }},
    goals:[["몰은 개수의 묶음",0],["1몰의 질량",1],["질량과 개수 바꾸기",2],["화합물의 몰 질량",3],["몰 농도 만들기",4],["기체 1몰의 부피",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["1다스","12개",0],["1몰","6.022×10²³개",1]];
      if(s===1) return [["철 1몰",AW.Fe.toFixed(1)+" g",0],["탄소 1몰",AW.C.toFixed(1)+" g",0],["원자 수","모두 6.022×10²³개",1]];
      if(s===2){ const M=AW[ELS[S.el][1]], n=S.g/M; return [["몰 질량",M+" g/몰",0],["몰",n.toFixed(3)+"몰",1],["원자 수",sci(n*NA)+"개",1]]; }
      if(s===3){ const M=mm(CMP[S.cp][1]); return [["물질",CMP[S.cp][0],0],["몰 질량",M.toFixed(2)+" g/몰",1],[S.cp===2?"1 g 속 NaCl":"1 g 속 분자",sci(NA/M)+(S.cp===2?"벌":"개"),0]]; }
      if(s===4){ const c=conc(S); return [["녹인 물질",c.n.toFixed(3)+"몰",0],["부피",S.ml+" mL",0],["농도",c.C.toFixed(2)+" mol/L",1]]; }
      const V=gasV(S); return [["기체",S.gn.toFixed(1)+"몰",0],["온도",S.tc+"°C",0],["부피",V.toFixed(1)+" L",1],["1몰당",(V/S.gn).toFixed(1)+" L",0]]; },
    steps:[
      {n:"몰이란",k:"개념",h:"몰은 개수를 세는 묶음이에요",
       b:`<p>달걀 12개를 1다스라고 하듯, 알갱이 <b>6.022×10²³개</b>를 1몰이라고 해요.</p><p>원자는 너무 작아서 이만큼 모여야 손에 잡히는 양이 돼요.</p>`,
       r:`아보가드로 수는 2019년부터 정확히 6.02214076×10²³으로 정해졌어요.`,
       scene:()=>{ const t=at(-140,0), cr=at(130,0), B=[{id:"tray",x:t[0]-80,y:t[1]-65,z:0,w:160,d:130,h:10}];
         for(let i=0;i<4;i++) for(let j=0;j<3;j++) B.push({id:`egg${i}${j}`,...CYL,x:t[0]-68+i*36,y:t[1]-55+j*40,z:10,w:28,d:28,h:20,delay:(i*3+j)*40});
         B.push({id:"crate",x:cr[0]-80,y:cr[1]-80,z:0,w:160,d:160,h:110,face:"1몰",fs:34,tone:"dark"});
         return {B,L:[{id:"dz",x:t[0],y:t[1],z:30,dy:-56,text:"12개 = 1다스"},{id:"mo",x:cr[0],y:cr[1],z:110,dy:-32,text:"6.022×10²³개 = 1몰",tone:"sun"}]}; }},
      {n:"1몰의 무게",k:"원리",h:"1몰의 무게는 원자량 g이에요",legend:"세 기둥 모두 원자가 6.022×10²³개씩이에요. 높이는 무게예요.",
       b:`<p>원자마다 무게가 달라서 같은 1몰이라도 무게가 달라요. 원자 하나의 상대적인 무게인 <b>원자량</b>에 g을 붙이면 1몰의 무게예요.</p>`,
       r:`원자량은 탄소-12 원자 하나를 정확히 12로 둔 값이에요.`,
       scene:()=>{ const B=ONE.map(([k,e],i)=>col("one"+i,-150+i*150,AW[e]*2.6,{face:k,fs:20,tone:["dark","acc",""][i],delay:i*120,grow:1})); return {B,L:B.map((b,i)=>above(b,`${AW[ONE[i][1]].toFixed(1)} g`))}; }},
      {n:"g ↔ 개수",k:"직접 해보기",h:"무게로 개수를 세요",legend:"청록 상자 하나가 1몰이에요.",
       b:`<p>질량을 몰 질량(1몰의 질량)으로 나누면 몰, 몰에 6.022×10²³을 곱하면 개수예요. 저울만 있으면 원자를 셀 수 있어요.</p>`,
       c:S=>{ const M=AW[ELS[S.el][1]], n=S.g/M; return ctl(picks("원소","el",ELS.map(x=>x[0]),S.el)+range("질량","g",S.g,0,100,1,`${S.g} g`,"0 g","100 g"))+`<p>${S.g} ÷ ${M} = <b>${n.toFixed(3)}몰</b><br>× 6.022×10²³ = <b>${sci(n*NA)}개</b></p>`; },
       scene:weigh},
      {n:"분자의 무게",k:"직접 해보기",h:"화학식대로 원자량을 더해요",
       b:`<p>1몰의 무게는 화학식에 적힌 원자들의 원자량을 <b>개수만큼 더한</b> 값이에요. 소금은 분자가 아니라 이온이 이어진 결정이라 NaCl 한 벌을 세요.</p>`,
       c:S=>{ const f=CMP[S.cp][1], M=mm(f); return ctl(picks("물질","cp",CMP.map(c=>c[0]),S.cp))+table(["원소","개수 × 원자량","합"],[...f.map(([e,k])=>[e,`${k} × ${AW[e]}`,(AW[e]*k).toFixed(2)]),["<b>합</b>","",`<b>${M.toFixed(2)} g</b>`]]); },
       scene:compound},
      {n:"농도",k:"직접 해보기",h:"1 L에 몇 몰인지 세요",legend:"노란 점 하나가 0.05몰이고 작은 점은 나머지예요. 녹는 한계는 20°C 물에서의 어림값이에요.",
       b:`<p><b>몰 농도(mol/L)</b>는 용액 1 L에 녹은 몰수예요. 많이 녹이거나 부피를 줄이면 진해져요.</p>`,
       c:S=>{ const c=conc(S); return ctl(picks("녹일 물질","so",SOL.map(s=>s[0]),S.so)+range("넣은 양","sg",S.sg,0,120,1,`${S.sg} g`,"0 g","120 g")+range("용액 부피","ml",S.ml,100,1000,50,`${S.ml} mL`,"100 mL","1 L"))+`<p>${c.left>.5?(S.sg-c.left).toFixed(0):S.sg} ÷ ${c.M.toFixed(2)} ÷ ${(S.ml/1000).toFixed(2)} = <b>${c.C.toFixed(2)} mol/L</b></p>${c.left>.5?`<p>약 ${c.left.toFixed(0)} g은 녹지 못하고 바닥에 남아요.</p>`:""}`; },
       scene:beaker},
      {n:"기체 부피",k:"직접 해보기",h:"기체 1몰은 약 22.4 L예요",legend:"PV = nRT, 1기압으로 계산했어요(25°C면 1몰이 24.5 L). 알갱이 움직임은 설명용 그림이에요.",
       b:`<p>알갱이 사이가 멀어서 온도와 압력이 같으면 기체 1몰의 부피는 종류와 상관없이 거의 같아요. 0°C, 1기압에서 약 <b>${(RG*273.15).toFixed(1)} L</b>예요.</p>`,
       c:S=>{ const V=gasV(S); return ctl(range("기체의 양","gn",S.gn,.2,2,.1,`${S.gn.toFixed(1)}몰`,"0.2몰","2몰")+range("온도","tc",S.tc,0,100,5,`${S.tc}°C`,"0°C","100°C")+playBtn("gas","알갱이 움직이기",16))+`<p>${S.gn.toFixed(1)} × ${RG} × ${(S.tc+273.15).toFixed(2)} K ≈ <b>${V.toFixed(1)} L</b></p>`; },
       scene:gas}
    ]};
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
