"use strict";
/* ═════════ 1장 원자 속으로: 새 부품 세 개 ═════════
   chem1Pic   {kind:"cloud"(orb "1s|2p|3d", n 점 수, sc 크기, c 색) | "pudding" | "ruth" | "lewis"(el, v 바깥 전자, pair) | "wave"(lam nm) | "spec"(lines:[nm], hi nm) | "tip"}
   chem1Field 축구장 바닥
   chem1Plot  세워 둔 그래프 판 {lines:[{pts:[[u,v]…],c,w,dash}], dots:[[u,v,c,r]], mark:[u,v], tx:[[u,v,글,색,크기]], gy:[v…]} u, v는 0~1 */
(()=>{
  const f=v=>v.toFixed(1);
  // 빛의 파장(nm)을 눈에 보이는 색으로
  const wl=n=>{ let r=0,g=0,b=0; if(n<440){ r=(440-n)/60; b=1; } else if(n<490){ g=(n-440)/50; b=1; } else if(n<510){ g=1; b=(510-n)/20; } else if(n<580){ r=(n-510)/70; g=1; } else if(n<645){ r=1; g=(645-n)/65; } else r=1; const k=n<420?.3+.7*(n-380)/40:n>700?.3+.7*(780-n)/80:1; return `rgb(${[r,g,b].map(v=>Math.round(255*Math.pow(Math.max(0,v)*k,.8))).join(",")})`; };
  // 수소 원자 오비탈에서 전자를 찾은 자리: 확률 밀도에서 직접 뽑아요(반지름은 감마 분포, 방향은 버리기 방식)
  const gam=(r,k,s)=>{ let t=0; for(let i=0;i<k;i++) t-=Math.log(1-r()); return t*s; };
  const MX={"1s":3.2,"2p":10,"3d":19};
  const cloud=memo(orb=>{ const r=rng({"1s":11,"2p":23,"3d":37}[orb]), out=[]; while(out.length<1500){ const R=orb==="1s"?gam(r,3,.5):orb==="2p"?gam(r,5,1):gam(r,7,1.5), u=2*r()-1, ph=2*Math.PI*r(), s=Math.sqrt(1-u*u), ang=orb==="1s"?1:orb==="2p"?u*u:Math.pow(2*s*u*Math.cos(ph),2); if(r()>ang) continue; out.push([R*s*Math.cos(ph),R*s*Math.sin(ph),R*u,R]); } return out; });
  Object.assign(ART,{
    chem1Pic(w,d,h,o){ const [x,y]=mid(w,d,h), R=h*.46, k=o.kind; let s="";
      if(k==="cloud"){ const orb=o.orb||"1s", pts=cloud(orb), n=Math.min(o.n??600,pts.length), sc=R*(o.sc??1)/MX[orb]; s+=`<circle class="n" cx="${f(x)}" cy="${f(y)}" r="${f(R*(o.sc??1))}" style="fill:${o.c||"var(--acc)"};opacity:.06"/>`;
        for(let i=0;i<n;i++){ const [X,Y,Z]=pts[i]; s+=`<circle class="n" cx="${f(x+(X-Y)*C*sc)}" cy="${f(y+((X+Y)/2-Z)*sc)}" r="1.7" style="fill:${o.c||"var(--acc)"};opacity:.55"/>`; }
        return s+`<circle cx="${f(x)}" cy="${f(y)}" r="4.5" style="fill:#e8735f"/>`; }
      if(k==="pudding"){ s+=ball(x,y,R*.9,"",{c:"#f2b49c",text:""}); for(let i=0;i<14;i++){ const a=i*2.39996, q=R*.72*Math.sqrt((i+.5)/14), ex=x+Math.cos(a)*q, ey=y+Math.sin(a)*q*.9; s+=i%2?`<text class="w" x="${f(ex)}" y="${f(ey)}" font-size="${f(R*.2)}" style="fill:#b0472e">+</text>`:`<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(R*.1)}" style="fill:var(--acc)"/><text class="w" x="${f(ex)}" y="${f(ey)}" font-size="${f(R*.16)}" style="fill:#fff">−</text>`; } return s; }
      if(k==="ruth"){ s+=`<circle class="dash" cx="${f(x)}" cy="${f(y)}" r="${f(R*.9)}" style="fill:none"/>`+`<circle cx="${f(x)}" cy="${f(y)}" r="5" style="fill:#e8735f"/>`; [[.6,.3],[2.2,.75],[3.6,.55],[5,.85],[4.3,.35]].forEach(([a,q])=>{ s+=`<circle cx="${f(x+Math.cos(a)*R*q*.9)}" cy="${f(y+Math.sin(a)*R*q*.9)}" r="${f(R*.07)}" style="fill:var(--acc)"/>`; }); return s; }
      if(k==="lewis"){ const r=R*.5, v=o.v||0; s+=ball(x,y,r,o.el||"C",{}); const side=[[0,-1],[1,0],[0,1],[-1,0]], cnt=[0,0,0,0]; for(let i=0;i<v;i++) cnt[o.pair?0:i%4]++;
        cnt.forEach((c,j)=>{ const [ux,uy]=side[j]; for(let t=0;t<c;t++){ const g=c>1?(t?1:-1)*R*.13:0; s+=`<circle cx="${f(x+ux*r*1.42-uy*g)}" cy="${f(y+uy*r*1.42+ux*g)}" r="${f(R*.075)}" style="fill:var(--sun)"/>`; } }); return s; }
      if(k==="wave"){ const lam=Math.max(14,(o.lam||550)/11), q=[]; for(let i=0;i<=80;i++){ const t=i/80*w*.86; q.push([t,d/2,h/2+Math.sin(t/lam*2*Math.PI)*h*.28]); } const c=wl(o.lam||550), e=P(w*.86,d/2,h/2), e2=P(w,d/2,h/2), g=Math.atan2(e2[1]-e[1],e2[0]-e[0]);
        return line(q,"var(--line-art,#1d2736)",7)+line(q,c,4)+`<path d="M${f(e2[0])} ${f(e2[1])}L${f(e2[0]-Math.cos(g-.5)*16)} ${f(e2[1]-Math.sin(g-.5)*16)}L${f(e2[0]-Math.cos(g+.5)*16)} ${f(e2[1]-Math.sin(g+.5)*16)}Z" style="fill:${c}"/>`; }
      if(k==="spec"){ const Y=d, X0=w*.04, W=w*.92, at=n=>X0+(n-380)/(750-380)*W; s+=cube(0,0,0,w,d,h,MAT.navy); for(let i=0;i<46;i++){ const n=380+i*8; s+=onF(at(n),h*.56,W/46+.6,h*.32,Y,wl(n+4)); } s+=onF(X0,h*.1,W,h*.38,Y,"#0c1220");
        for(const n of o.lines||[]) s+=onF(at(n)-2,h*.1,4,h*.38,Y,wl(n),n===o.hi?NOL:`class="n" style="opacity:.35"`); return s+word("400","F",at(400),Y,h*.03,11,"#fff")+word("700 nm","F",at(690),Y,h*.03,11,"#fff"); }
      if(k==="tip"){ return pg([[w*.3,d/2,h*.55],[w*.7,d/2,h*.55],[w/2,d/2,0]],"#b7c3d1")+pg([[w/2,d*.3,h*.55],[w/2,d*.7,h*.55],[w/2,d/2,0]],"#93a3b6")+cube(w*.2,d*.2,h*.55,w*.6,d*.6,h*.45,MAT.navy); }
      return s; },
    chem1Field(w,d,h,o){ const G=["#86cc85","#5aa95e","#3f8a45"], Z=4, L=a=>line(a.map(([u,v])=>[u*w,v*d,Z]),"#fff",Math.max(1.2,w/150)); let s=cube(0,0,0,w,d,Z,G); for(let i=1;i<8;i+=2) s+=onT(i*w/8,0,w/8,d,Z,"rgba(255,255,255,.12)");
      s+=L([[.03,.04],[.97,.04],[.97,.96],[.03,.96],[.03,.04]])+L([[.5,.04],[.5,.96]])+L(Array.from({length:33},(_,i)=>[.5+Math.cos(i/32*2*Math.PI)*.087,.5+Math.sin(i/32*2*Math.PI)*.135]))+L([[.03,.2],[.187,.2],[.187,.8],[.03,.8]])+L([[.97,.2],[.813,.2],[.813,.8],[.97,.8]]);
      return s+cube(0,d*.45,Z,Math.max(2,w*.012),d*.1,Math.max(5,h-Z),MAT.white)+cube(w-Math.max(2,w*.012),d*.45,Z,Math.max(2,w*.012),d*.1,Math.max(5,h-Z),MAT.white); },
    chem1Plot(w,d,h,o){ const Y=d, X=u=>w*(.13+.82*u), Zv=v=>h*(.14+.78*Math.max(-.02,Math.min(1.02,v))), q=(u,v)=>[X(u),Y,Zv(v)]; let s=cube(0,0,0,w,d,h,MAT.white)+onF(w*.03,h*.04,w*.94,h*.92,Y,"#fbfdff");
      for(const g of o.gy||[]) s+=line([q(0,g),q(1,g)],"rgba(60,90,100,.18)",1.2);
      s+=line([q(0,1),q(0,0),q(1,0)],"#33414f",2);
      for(const l of o.lines||[]) s+=line(l.pts.map(([u,v])=>q(u,v)),l.c||"var(--acc)",l.w||3,l.dash?'style="stroke-dasharray:6 6"':"");
      for(const [u,v,c,r] of o.dots||[]){ const [a,b]=P(...q(u,v)); s+=`<circle cx="${f(a)}" cy="${f(b)}" r="${r||4}" style="fill:${c||"var(--acc)"}"/>`; }
      if(o.mark){ const [a,b]=P(...q(...o.mark)); s+=`<circle cx="${f(a)}" cy="${f(b)}" r="8" style="fill:var(--sun)"/>`; }
      for(const [u,v,t,c,z] of o.tx||[]) s+=word(t,"F",X(u),Y,Zv(v),z||13,c||"#33414f");
      return s; }
  });
  ART.chem1Pic.pts=cloud;
  Object.assign(SIZE,{chem1Pic:[110,90,160],chem1Field:[300,194,16],chem1Plot:[320,14,200]});
})();

const [ATOM,SHELL,ISOTOPE,TREND]=(()=>{
  /* ───────── 함께 쓰는 표 ───────── */
  const SYM=["H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca","Sc","Ti","V","Cr","Mn","Fe","Co","Ni","Cu","Zn"];
  const KO=["수소","헬륨","리튬","베릴륨","붕소","탄소","질소","산소","플루오린","네온","나트륨","마그네슘","알루미늄","규소","인","황","염소","아르곤","칼륨","칼슘","스칸듐","타이타늄","바나듐","크로뮴","망가니즈","철","코발트","니켈","구리","아연"];
  const NEU=[0,2,4,5,6,6,7,8,10,10,12,12,14,14,16,16,18,22,20,20]; // 가장 흔한 동위원소의 중성자 수
  const SUPC={"+":"⁺","-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"}, sup=s=>String(s).replace(/[-+0-9]/g,c=>SUPC[c]);
  const cfg=e=>[2,8,8,2].map((c,i)=>Math.max(0,Math.min(c,e-[0,2,10,18][i]))).filter(k=>k>0);
  const ion=(sym,q)=>q===0?sym:sym+sup((Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":"-"));
  const nm=Z=>`${KO[Z-1]} ${SYM[Z-1]}`;
  const ring=(r,z=3,n=48,cx=0,cy=0)=>Array.from({length:n+1},(_,i)=>[cx+r*Math.cos(i/n*2*Math.PI),cy+r*Math.sin(i/n*2*Math.PI),z]);
  const dot=(id,x,y,z,r,tone="sun")=>({id,...CYL,x:x-r,y:y-r,z,w:2*r,d:2*r,h:r*1.2,tone});
  const sec=t=>t>=3.156e7?num(t/3.156e7)+"년":t>=86400?num1(t/86400)+"일":t>=3600?num1(t/3600)+"시간":t>=60?num1(t/60)+"분":(t<1?t.toFixed(2):num1(t))+"초";

  /* ═════════ 가장 작은 알갱이 ═════════ */
  const atom=(()=>{
    const CUT=[[0,"손톱만 한 조각"],[4,"모래알쯤"],[7,"머리카락 굵기쯤"],[10,"적혈구쯤"],[13,"세균쯤"],[17,"바이러스쯤"],[21,"단백질 분자쯤"],[25,"금 원자 하나"]];
    const cutSize=n=>.01/2**n, cutName=n=>CUT.filter(c=>c[0]<=n).at(-1)[1];
    const len=m=>m>=1e3?num1(m/1e3)+" km":m>=1?num1(m)+" m":m>=1e-2?num1(m*100)+" cm":m>=1e-3?num1(m*1e3)+" mm":m>=1e-6?num1(m*1e6)+" μm":num1(m*1e9)+" nm";
    // 원자 반지름(pm, 이웃과 닿을 때), 원자핵 반지름(fm). 수소는 양성자 크기, 나머지는 1.2×질량수^(1/3)
    const AT=[["수소",120,.84],["탄소",170,2.75],["금",166,6.98]], OB=[["모래알","1 mm",1e-3],["구슬","1.5 cm",1.5e-2],["탁구공","4 cm",4e-2]];
    const ratio=i=>AT[i][1]*1000/AT[i][2], atomD=S=>ratio(S.ae)*OB[S.ob][2];
    const PT=[["양성자","+1",1.00728,"#e8735f","+"],["중성자","0",1.00866,"#8d9aab","0"],["전자","−1",.000549,"var(--acc)","−"]];
    const eShare=6*PT[2][2]/(6*(PT[0][2]+PT[1][2]+PT[2][2]));
    const FACT=["물과 별을 이루는 가장 가벼운 원소","풍선을 띄우는 가벼운 기체","휴대폰 배터리 속 금속","가볍고 단단해 우주 망원경 거울에 써요","내열 유리에 들어가요","연필심과 다이아몬드","공기의 약 78%","공기의 약 21%, 숨 쉴 때 필요해요","충치 예방 치약에 들어가요","붉게 빛나는 간판 속 기체","소금(염화 나트륨)의 반쪽","가벼운 합금, 엽록소의 가운데","음료 캔과 포일","모래와 컴퓨터 칩","성냥갑, 뼈와 DNA","화산 둘레의 노란 가루","수돗물 소독, 소금의 반쪽","공기의 약 1%, 전구 속 기체","바나나에 많은 무기질","뼈와 조개껍데기"];
    const CH=[3,8,9,11,12,17], COMMON={3:-1,8:2,9:1,11:-1,12:-2,17:1};
    const MOD=[["돌턴",1803,"더 쪼갤 수 없는 단단한 공이에요.","물질이 늘 일정한 무게비로 반응한다는 실험에서 나왔어요."],["톰슨",1904,"+ 반죽에 − 전자가 박힌 푸딩이에요.","음극선 실험에서 원자보다 훨씬 작은 전자를 찾았어요(1897)."],["러더퍼드",1911,"가운데 작고 무거운 핵, 둘레는 거의 빈 공간이에요.","금박에 쏜 알갱이 몇 개가 튕겨 나왔어요."],["보어",1913,"전자는 정해진 층에서만 돌아요.","수소가 띄엄띄엄한 색의 빛만 낸다는 데서 나왔어요."],["오늘날",1926,"전자는 확률 구름처럼 퍼져 있어요.","전자도 물결처럼 행동한다는 실험이 뒷받침했어요."]];
    const NF=100, AL=memo(()=>{ const r=rng(9); return seq(NF,()=>2*r()-1); });
    const th=(b,fm)=>fm?2*Math.atan(.03/(2*Math.abs(b)+1e-9)):.025*Math.abs(Math.sin(b*37));
    const tally=S=>{ const t=[0,0,0]; for(let i=0;i<S.shot;i++){ const a=th(AL()[i],S.fm); t[a<Math.PI/18?0:a<Math.PI/2?1:2]++; } return t; };
    const RN=12, HOME=memo(()=>seq(RN,i=>[-195+(i%6)*78+(i<6?0:39),i<6?-138:138])), SPOT=i=>[Math.cos(i/RN*2*Math.PI)*105,Math.sin(i/RN*2*Math.PI)*105];
    return {id:"atom",title:"가장 작은 알갱이",sub:"모든 물질은 원자라는 아주 작은 알갱이로 되어 있어요.",legend:"크기와 거리는 실제 비율이 아닌 그림이에요.",key:"원자 양성자 중성자 전자 원자 번호 이온 원자 모형 러더퍼드 STM",
      init:()=>({step:0,cut:0,ae:1,ob:1,pt:0,z:6,ce:3,cd:0,md:0,fm:0,shot:0,mv:0}),
      enter:S=>{ S.shot=0; S.mv=0; },
      changed:(S,k)=>{ if(k==="fm") S.shot=0; if(k==="ce") S.cd=0; },
      acts:{plus:S=>{ S.z=Math.min(20,S.z+1); }, minus:S=>{ S.z=Math.max(1,S.z-1); }, fire:S=>{ if(S.shot>=NF) return false; S.shot++; return S.shot<NF; }, again:S=>{ S.shot=0; }, move:S=>{ if(S.mv>=RN) return false; S.mv++; return S.mv<RN; }, back:S=>{ S.mv=0; }},
      goals:[["쪼개고 쪼개면 원자",0],["원자의 크기 감각",1],["양성자, 중성자, 전자",2],["원자 번호와 원소",3],["이온이 되는 법",4],["원자 모형이 바뀐 역사",5],["원자를 직접 보기",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["자른 횟수",S.cut+"번",0],["조각 크기",len(cutSize(S.cut)),1]];
        if(s===1) return [["지름 비율","약 "+big(ratio(S.ae))+"배",0],["원자 지름",len(atomD(S)),1]];
        if(s===2) return [["양성자 질량","전자의 1,836배",0],["탄소에서 전자의 몫",(eShare*100).toFixed(2)+"%",1]];
        if(s===3) return [["원자 번호",S.z+"번",1],["원소",nm(S.z),1],["중성자",NEU[S.z-1]+"개",0]];
        if(s===4){ const Z=CH[S.ce], e=Z+S.cd; return [["양성자",Z+"개",0],["전자",e+"개",1],["전하",(Z-e>0?"+":Z-e<0?"−":"")+Math.abs(Z-e),1]]; }
        if(s===5) return [["모형",MOD[S.md][0],1],["나온 해",MOD[S.md][1]+"년",0]];
        if(s===6){ const t=tally(S); return [["쏜 알갱이",S.shot+"개",0],["곧장 지남",t[0]+"개",0],["휨",t[1]+"개",1],["튕김",t[2]+"개",1]]; }
        return [["옮긴 철 원자",S.mv+" / "+RN+"개",1]]; },
      steps:[
        {n:"쪼개기",k:"직접 해보기",h:"반으로, 또 반으로 잘라 봐요",
         b:`<p>금 조각을 반으로 자르고, 또 반으로 잘라요. 언제까지 금일까요? 계속 자르면 금의 성질을 가진 가장 작은 알갱이, <b>원자</b>에 닿아요.</p>`,
         c:S=>ctl(range("자른 횟수","cut",S.cut,0,25,1,S.cut+"번","0번","25번"))+`<p>${S.cut<25?`크기 <b>${len(cutSize(S.cut))}</b>, ${cutName(S.cut)}이에요. 아직 금이에요.`:`<b>${len(cutSize(25))}</b>. 금 원자 하나 크기예요. 겨우 25번 만에 닿았어요.`}</p>`,
         r:`1 cm 금 조각에는 원자가 약 6×10²²개 들어 있어요. 원자를 더 쪼개면 양성자, 중성자, 전자가 나오지만, 그건 더는 금이 아니에요.`,
         scene:S=>{ const n=S.cut, sz=150*Math.pow(.93,n), pc=n>=25?part("atomO","pc",-170,0,{el:"Au",w:56,d:56,h:84}):part("ingotO","pc",-170,0,{el:"Au",w:sz,d:sz*.55,h:Math.max(10,sz*.36)}), B=seq(26,i=>part("bar","sc"+i,-10+i*13,30,{w:10,d:40,h:8+(25-i)*6,m:i===n?"sun":i<n?"acc":"steel",grow:1,delay:i*8}));
           return {B:[pc,...B],L:[under(pc,len(cutSize(n)),{tone:"sun"}),above(B[n],cutName(n),{tone:n>=25?"sun":"mute"})],V:[[-280,-90,0],[330,90,170]]}; }},
        {n:"크기 감각",k:"직접 해보기",h:"원자핵이 구슬이라면 원자는?",legend:"원자핵과 전자는 보이게 크게 그렸어요. 원자 크기는 이웃 원자와 닿을 때의 반지름으로 잡았어요.",
         b:`<p>원자 한가운데의 <b>원자핵</b>을 손에 잡히는 크기로 키우면, 원자는 얼마나 커질까요?</p>`,
         c:S=>{ const D=atomD(S), k=D/105; return ctl(picks("어떤 원자?","ae",AT.map(a=>a[0]),S.ae)+GAP+picks("핵을 키우면","ob",OB.map(o=>`${o[0]} ${o[1]}`),S.ob))+`<p>원자 지름 <b>${len(D)}</b>, 축구장 길이의 ${k>=1?num1(k)+"배":num1(k*100)+"%"}예요.</p>`; },
         r:`원자핵은 원자 질량의 99.9% 이상을 가졌지만 지름은 원자의 수만분의 1이라, 원자는 거의 비어 있어요.`,
         scene:S=>{ const D=atomD(S), bigA=D>=105, rr=bigA?190:D/105*150, fl=bigA?105/D*380:300, fd=part("chem1Field","fd",0,0,{w:fl,d:fl*68/105,h:Math.max(5,fl*.06)}), nu=part("atomO","nu",0,0,{el:"",text:"",c:"#e8735f",w:12,d:12,h:16,z:5});
           return {B:[fd,nu,dot("e0",rr*Math.cos(.4),rr*Math.sin(.4),3,5,"acc"),dot("e1",rr*Math.cos(3.6),rr*Math.sin(3.6),3,5,"acc")],L:[under(fd,fl<40?"가운데 초록 점이 축구장":"축구장 105 m"),{id:"nl",x:0,y:0,z:12,dy:-30,text:"원자핵",tone:"sun"},{id:"rl",x:(rr<80?1:-1)*rr*.707,y:(rr<80?1:-1)*rr*.707,z:3,dy:rr<80?26:-24,text:`원자 지름 ${len(D)}`}],W:[{p:ring(rr),tone:"acc"}],V:[[-200,-200,0],[200,200,0]]}; }},
        {n:"세 알갱이",k:"직접 해보기",h:"원자는 세 가지 알갱이로 돼요",
         b:`<p>원자핵에는 +전기를 띤 <b>양성자</b>와 전기가 없는 <b>중성자</b>가 있어요. 둘레에는 −전기를 띤 <b>전자</b>가 있어요.</p>`,
         c:S=>ctl(picks("알갱이를 골라 보세요","pt",PT.map(p=>p[0]),S.pt))+`<p>${["양성자는 원자핵 속에 있고, 그 수가 원소를 정해요.","중성자는 양성자보다 0.14% 무거워요. 원자핵을 단단히 묶는 데 힘을 보태요.",`전자는 아주 가벼워요. 전자 <b>1,836개</b>를 모아야 양성자 하나 무게예요.`][S.pt]}</p>`,
         r:`탄소 원자의 질량 가운데 전자의 몫은 ${(eShare*100).toFixed(2)}%뿐이에요. 무게는 거의 다 원자핵에 있고, 화학 반응은 전자가 맡아요.`,
         scene:S=>{ const B=[], L=[]; PT.forEach(([t,q,m,c,s],i)=>{ const x=-200+i*200, b=part("bar","pm"+i,x,40,{w:70,d:60,h:Math.max(3,m*150),m:i===S.pt?"sun":"steel",grow:1}), a=part("atomO","pa"+i,x,40,{el:"",text:s,c,w:i===2?34:60,d:i===2?34:60,h:i===2?40:84,z:b.h}); B.push(b,a); L.push(above(a,`${t} ${q}`,{tone:i===S.pt?"sun":"mute"}),under(b,i===2?"질량 1/1836":"질량 약 1")); }); return {B,L,V:[[-260,40,240]]}; }},
        {n:"번호",k:"직접 해보기",h:"양성자 수가 원소를 정해요",
         b:`<p>양성자 수를 그 원소의 <b>원자 번호</b>라고 해요. 양성자가 하나만 늘어도 완전히 다른 원소가 돼요.</p>`,
         c:S=>ctl(act("minus","− 양성자 빼기",1)+act("plus","+ 양성자 더하기"))+`<p>${S.z}번 <b>${KO[S.z-1]}</b>: ${FACT[S.z-1]}.</p><p>${S.z<20?`양성자 하나를 더하면 ${KO[S.z]}이 돼요.`:"20번 칼슘까지 왔어요. 원소는 지금까지 118가지가 알려져 있어요."}</p>`,
         r:`실제로 원자핵에 양성자를 더하는 일은 아주 큰 에너지가 필요해요. 별 속이나 특별한 가속기에서 일어나요.`,
         scene:S=>{ const n=part("nucleusO","nz",-140,0,{pr:S.z,nn:NEU[S.z-1],w:150,d:130,h:200}), t=part("tileO","tz",150,0,{no:S.z,el:SYM[S.z-1],name:KO[S.z-1],w:120,d:22,h:150}); return {B:[n,t],L:[under(n,`양성자 ${S.z}개`,{tone:"sun"}),under(t,"주기율표 칸")],W:[{...link(n,t),arrow:1,tone:"mute"}]}; }},
        {n:"전하 맞추기",k:"직접 해보기",h:"전자 수가 바뀌면 이온이 돼요",
         b:`<p>양성자 수와 전자 수가 같으면 +와 −가 맞아 전기가 0이에요. 전자를 잃거나 얻으면 전기를 띤 <b>이온</b>이 돼요.</p>`,
         c:S=>{ const Z=CH[S.ce], e=Z+S.cd, q=Z-e; return ctl(picks("원소","ce",CH.map(z=>SYM[z-1]),S.ce)+range("전자 더하기·빼기","cd",S.cd,-2,3,1,`전자 ${e}개`,"2개 빼기","3개 더하기"))+`<p>(+${Z}) + (−${e}) = <b>${q>0?"+":q<0?"−":""}${Math.abs(q)}</b>. ${q===0?"중성 원자예요.":q>0?`전자를 잃은 <b>양이온 ${ion(SYM[Z-1],q)}</b>예요.`:`전자를 얻은 <b>음이온 ${ion(SYM[Z-1],q)}</b>예요.`} ${q===0?"":S.cd===COMMON[Z]?"자연에서 흔히 만나는 이온이에요.":"이런 이온은 실제로는 잘 생기지 않아요."}</p>`; },
         r:`어떤 이온이 잘 생기는지는 전자 껍질을 보면 알 수 있어요. 다음 레슨에서 봐요. 이온끼리 붙는 이야기는 2장에서 이어져요.`,
         scene:S=>{ const Z=CH[S.ce], e=Z+S.cd, q=Z-e, a=part("shellO","ion",-130,0,{n:cfg(e),el:SYM[Z-1],text:ion(SYM[Z-1],q),w:190,d:150,h:240}), bp=part("bar","bp",110,20,{w:60,d:60,h:Z*8,m:"bad",grow:1}), be=part("bar","be",250,20,{w:60,d:60,h:e*8,m:"acc",grow:1});
           return {B:[a,bp,be],L:[under(a,q===0?"중성 원자":q>0?"양이온":"음이온",{tone:q?"sun":""}),above(bp,`양성자 +${Z}`,{tone:"mute"}),above(be,`전자 −${e}`,{tone:"mute"})],V:[[250,20,180]]}; }},
        {n:"모형의 역사",k:"직접 해보기",h:"실험이 원자 그림을 바꿨어요",
         b:`<p>아무도 원자를 직접 본 적이 없던 때, 과학자들은 실험 결과에 맞게 <b>원자 모형</b>을 그렸어요. 새 실험이 맞지 않으면 그림을 고쳤어요.</p>`,
         c:S=>ctl(picks("누구의 모형?","md",MOD.map(m=>m[0]),S.md))+`<p><b>${MOD[S.md][1]}년 ${MOD[S.md][0]}</b>: ${MOD[S.md][2]} ${MOD[S.md][3]}</p>`,
         r:`전자가 왜 구름처럼 퍼지는지는 양자역학 앱의 ‘전자 물결’에서 이어서 볼 수 있어요.`,
         scene:S=>{ const B=MOD.map((m,i)=>{ const on=i===S.md, H=on?170:100, x=-300+i*150, o={w:H*.75,d:H*.6,h:H}; return [part("atomO","m0",x,0,{el:"",text:"",c:"#9aa6b4",...o,w:H*.6,d:H*.6}),part("chem1Pic","m1",x,0,{kind:"pudding",...o}),part("chem1Pic","m2",x,0,{kind:"ruth",...o}),part("shellO","m3",x,0,{n:[2,4],el:"C",...o}),part("chem1Pic","m4",x,0,{kind:"cloud",orb:"1s",n:500,...o})][i]; });
           return {B,L:B.map((b,i)=>(i%2?above:under)(b,`${MOD[i][1]} ${MOD[i][0]}`,{tone:i===S.md?"sun":"mute"})),V:[[-330,0,180],[330,0,180]]}; }},
        {n:"금박 실험",k:"직접 해보기",h:"얇은 금박에 알갱이를 쏴요",legend:"원자핵을 실제보다 훨씬 크게 잡은 모의실험이에요.",
         b:`<p>러더퍼드 팀은 +전기를 띤 <b>알파 입자</b>를 얇은 금박에 쐈어요. 톰슨 모형이 맞다면 모두 거의 곧장 지나가야 해요.</p>`,
         c:S=>{ const t=tally(S); return ctl(picks("금 원자가 어떻다면?","fm",["톰슨 모형","작은 핵이 있다면"],S.fm)+GAP+playBtn("fire","알파 입자 쏘기",90)+act("again","처음부터",1))+`<p>${!S.shot?"쏘기를 눌러 보세요.":S.fm?(t[2]?`대부분 지나갔는데 <b>${t[2]}개</b>가 튕겨 나왔어요. 작고 무거운 +덩어리에 부딪힌 거예요.`:"대부분 그냥 지나가요. 더 쏴 보세요."):"+전기가 고루 퍼져 있으면 세게 밀 곳이 없어서 모두 거의 곧장 지나가요."}</p>`; },
         r:`실제로는 약 8,000개 가운데 1개꼴로 크게 튕겼어요. 러더퍼드는 “휴지에 대포를 쐈는데 튕겨 나온 것 같다”며 놀랐다고 해요.`,
         scene:S=>{ const src={id:"src",x:-320,y:-22,z:20,w:44,d:44,h:52,tone:"dark"}, foil={id:"foil",x:-4,y:-170,z:0,w:8,d:340,h:120,tone:"sun"}, W=[]; for(let i=Math.max(0,S.shot-14);i<S.shot;i++){ const b=AL()[i], y0=b*150, a=th(b,S.fm), sg=b<0?-1:1, L=a>Math.PI/2?180:230;
             W.push({p:[[-270,0,60],[-4,y0,60],[-4+L*Math.cos(a),y0+sg*L*Math.sin(a),60]].map(([x,y,z])=>[x,Math.max(-200,Math.min(200,y)),z]),tone:a>Math.PI/2?"bad":a>Math.PI/18?"sun":"mute"}); }
           return {B:[src,foil],L:[above(src,"알파 입자",{tone:"mute"}),under(foil,"금박")],W,V:[[-330,-200,0],[260,200,130]]}; }},
        {n:"원자 보기",k:"직접 해보기",h:"바늘로 원자를 더듬고 옮겨요",
         b:`<p><b>주사 터널링 현미경</b>은 아주 뾰족한 바늘을 표면 가까이 대고, 흐르는 아주 작은 전류로 높낮이를 읽어요. 원자를 하나씩 옮길 수도 있어요.</p>`,
         c:S=>ctl(playBtn("move","원자 옮기기",450)+act("back","처음부터",1))+`<p>${S.mv>=RN?"철 원자 12개로 동그란 <b>울타리</b>를 만들었어요!":S.mv?`${S.mv}개 옮겼어요. 바늘이 원자를 살짝 끌어당겨 옮겨요.`:"구리 표면에 흩어진 철 원자를 고리 모양으로 모아 봐요."}</p>`,
         r:`1989년 IBM 연구진은 제논 원자 35개로 회사 이름을 썼어요. 1993년에는 철 원자 48개로 고리를 만들었어요. 원자가 흔들리지 않게 아주 차갑게 해요.`,
         scene:S=>{ const pad=part("pad","cu",0,0,{w:470,d:330,h:10,m:"card"}), B=[pad], H=HOME();
           for(let i=0;i<RN;i++){ const [x,y]=i<S.mv?SPOT(i):H[i]; B.push(part("atomO","fe"+i,x,y,{el:"Fe",text:"",w:26,d:26,h:34,z:10,delay:i*20})); }
           const k=Math.min(S.mv,RN-1), [tx,ty]=S.mv>=RN?[0,0]:S.mv?SPOT(k):H[0], tip=part("chem1Pic","tip",tx,ty,{kind:"tip",w:40,d:40,h:110,z:52});
           return {B:[...B,tip],L:[under(pad,"구리 표면"),above(tip,"바늘 끝",{tone:"sun"})],V:[[-240,-170,0],[240,170,170]]}; }}
      ]};
  })();

  /* ═════════ 전자가 앉는 자리 ═════════ */
  const shell=(()=>{
    const CAP=[2,8,18,32];
    // 부껍질(계단): 이름, 껍질, 자리 수. 칸(오비탈) 수와 그림 높이
    const SUB=[["1s",1,2],["2s",2,2],["2p",2,6],["3s",3,2],["3p",3,6],["4s",4,2],["3d",3,10],["4p",4,6]], ORB=[1,1,3,1,3,1,5,3], ZL=[0,40,62,100,122,150,166,192];
    const OX=(()=>{ const o=[]; let x=-297; ORB.forEach(m=>{ o.push(x); x+=m*26+18; }); return o; })();
    const fill=Z=>{ let left=Z; const a=SUB.map(s=>{ const k=Math.min(s[2],left); left-=k; return k; }); if(Z===24||Z===29){ a[5]=1; a[6]++; } return a; };
    const shellsOf=a=>[a[0],a[1]+a[2],a[3]+a[4]+a[6],a[5]+a[7]].filter(v=>v>0);
    const curSub=a=>a.reduce((m,v,i)=>v?i:m,0);
    const note=a=>SUB.map((s,i)=>a[i]?s[0]+sup(a[i]):"").filter(Boolean).join(" ");
    const ORBS=[["1s","공 모양","어느 방향으로나 똑같이 퍼져요."],["2p","아령 모양","가운데를 비우고 양쪽으로 퍼져요. x, y, z 세 방향에 하나씩 있어요."],["3d","네 잎 모양","잎이 넷인 모양이 많고, 다섯 개가 한 묶음이에요."]];
    const peak=(orb,n)=>{ const pts=ART.chem1Pic.pts(orb).slice(0,n), bw={"1s":.25,"2p":.8,"3d":1.5}[orb], h=[]; for(const p of pts){ const k=Math.floor(p[3]/bw); h[k]=(h[k]||0)+1; } let m=0; h.forEach((v,k)=>{ if(v>(h[m]||0)) m=k; }); return (m+.5)*bw*.0529; };
    const RH=1.09678e-2, lam=n=>1/(RH*(1/4-1/(n*n))), eV=n=>13.6*(1/4-1/(n*n)), CN={3:"빨간색",4:"청록색",5:"파란색",6:"보라색"};
    const NB=[3,11,12,13,8,9,17,10,18], near=Z=>[2,10,18].reduce((a,b)=>Math.abs(b-Z)<Math.abs(a-Z)?b:a);
    const E=r=>13.6/(r*r)-27.2/r, eu=r=>(r-.2)/2.8, ev=e=>(e+30)/60;
    return {id:"shell",title:"전자가 앉는 자리",sub:"전자는 아무 데나 있지 않고, 정해진 층과 계단에 앉아요.",legend:"전자 껍질 그림은 크기와 거리를 맞추지 않은 모형이에요.",key:"전자 껍질 전자 배치 점 전자식 오비탈 쌓음 원리 옥텟 스펙트럼",
      init:()=>({step:0,sh:[0,0,0,0],lay:0,last:-1,z2:6,z3:19,orb:1,nd:600,lv:3,nb:1,rr:10}),
      enter:S=>{ if(S.step===0){ S.sh=[0,0,0,0]; S.last=-1; } },
      acts:{put:S=>{ const l=S.lay; if(S.sh[l]<CAP[l]){ S.sh=S.sh.map((v,i)=>i===l?v+1:v); S.last=l; } else S.last=9; }, empty:S=>{ S.sh=[0,0,0,0]; S.last=-1; }},
      goals:[["껍질마다 자리 수",0],["바깥 전자와 점 전자식",1],["전자가 채워지는 순서",2],["오비탈의 모양",3],["빛을 내는 까닭",4],["꽉 찬 껍질이 안정한 까닭",5],["전자가 핵에 떨어지지 않는 까닭",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["넣은 전자",S.sh.reduce((a,b)=>a+b)+"개",0],["층마다",S.sh.map((v,i)=>`${v}/${CAP[i]}`).join(" · "),1]];
        if(s===1){ const c=cfg(S.z2); return [["원소",nm(S.z2),0],["전자 배치",c.join("·"),0],["바깥 전자",c.at(-1)+"개",1]]; }
        if(s===2){ const a=fill(S.z3); return [["원소",nm(S.z3),0],["껍질마다",shellsOf(a).join("·"),1],["채우는 곳",SUB[curSub(a)][0],1]]; }
        if(s===3) return [["오비탈",ORBS[S.orb][0],0],["찍은 점",num(S.nd)+"개",0],["가장 자주 찍힌 거리","약 "+peak(ORBS[S.orb][0],S.nd).toFixed(2)+" nm",1]];
        if(s===4) return [["내려오는 층",`${S.lv} → 2`,0],["빛의 파장",Math.round(lam(S.lv))+" nm",1],["에너지 차",eV(S.lv).toFixed(2)+" eV",0]];
        if(s===5){ const Z=NB[S.nb], g=near(Z)-Z; return [["원소",nm(Z),0],["전자",g>0?`${g}개 얻기`:g<0?`${-g}개 내주기`:"그대로",1],["닮게 되는 원소",KO[near(Z)-1],1]]; }
        const r=S.rr/10; return [["반지름",(r*.0529).toFixed(3)+" nm",0],["전체 에너지",E(r).toFixed(1)+" eV",1]]; },
      steps:[
        {n:"층마다 자리",k:"직접 해보기",h:"껍질마다 앉을 자리가 정해져 있어요",
         b:`<p>전자는 원자핵 둘레의 <b>전자 껍질</b>에 앉아요. 안쪽부터 1층, 2층…이고, n층에는 <b>2n²개</b>까지 앉아요.</p>`,
         c:S=>{ const l=S.last, inner=l>=0&&l<4&&S.sh.slice(0,l).some((v,i)=>v<CAP[i]); return ctl(picks("어느 층에 넣을까요?","lay",["1층","2층","3층","4층"],S.lay)+GAP+act("put","전자 넣기")+act("empty","비우기",1))+`<p>${l<0?"층을 고르고 전자를 넣어 보세요.":l===9?`${S.lay+1}층은 ${CAP[S.lay]}자리가 꽉 찼어요.`:inner?"안쪽에 빈자리가 있어요. 이 전자는 곧 안쪽으로 내려가요.":`${l+1}층: ${S.sh[l]} / ${CAP[l]}자리.`}</p>`; },
         r:`2, 8, 18, 32는 층마다 앉을 수 있는 가장 많은 수예요. 실제 채우는 순서는 3단계에서 봐요.`,
         scene:S=>{ const a=part("shellO","sh",-120,0,{n:S.sh,text:"핵",el:"",w:300,d:220,h:380}), B=[a]; CAP.forEach((c,i)=>{ const x=160+i*62; B.push({id:"cap"+i,x:x-22,y:-122,z:0,w:44,d:44,h:c*6,tone:"ghost",face:String(c),fs:c<8?10:15},{id:"fil"+i,x:x-17,y:-117,z:0,w:34,d:34,h:Math.max(1,S.sh[i]*6),tone:S.sh[i]>=c?"acc":"sun"}); });
           return {B,L:[under(a,"전자 껍질",{dy:150}),{id:"ct",x:253,y:-100,z:0,dy:34,text:"1층~4층 자리 수",tone:"mute"}],V:[[360,-130,200]]}; }},
        {n:"점 전자식",k:"직접 해보기",h:"바깥 전자만 점으로 찍어요",
         b:`<p>반응에 쓰이는 건 맨 바깥 껍질의 전자예요. 원소 기호 둘레에 바깥 전자만 점으로 찍은 것을 <b>점 전자식</b>이라고 해요. 네 방향에 하나씩 놓고, 다섯 번째부터 짝을 지어요.</p>`,
         c:S=>{ const c=cfg(S.z2); return ctl(range("원자 번호","z2",S.z2,1,20,1,`${S.z2} ${SYM[S.z2-1]}`,"1 수소","20 칼슘"))+`<p>${KO[S.z2-1]}의 배치 ${c.join("·")}에서 바깥 껍질에 <b>${c.at(-1)}개</b>. ${S.z2===2?"헬륨은 첫 껍질 2자리가 꽉 차서 짝을 지어 찍어요.":[10,18].includes(S.z2)?"점 8개로 네 방향이 모두 짝을 이뤘어요.":""}</p>`; },
         scene:S=>{ const c=cfg(S.z2), a=part("shellO","sh",-150,0,{n:c,el:SYM[S.z2-1],on:c.length,w:220,d:170,h:280}), l=part("chem1Pic","lw",160,0,{kind:"lewis",el:SYM[S.z2-1],v:c.at(-1),pair:S.z2===2,w:150,d:120,h:200});
           return {B:[a,l],L:[under(a,"전자 껍질"),under(l,"점 전자식",{tone:"sun"})],W:[{...link(a,l),arrow:1,tone:"mute"}]}; }},
        {n:"채우는 순서",k:"직접 해보기",h:"낮은 계단부터 앉아요",legend:"계단 높이는 에너지 순서만 맞춘 그림이에요. 칸 하나에 전자가 2개까지 앉아요.",
         b:`<p>껍질은 다시 s, p, d 같은 작은 계단(<b>부껍질</b>)으로 나뉘어요. 전자는 낮은 계단부터 앉고, 같은 계단에서는 한 칸씩 먼저 앉은 뒤 짝을 지어요.</p>`,
         c:S=>{ const a=fill(S.z3), Z=S.z3; return ctl(range("원자 번호","z3",Z,1,30,1,`${Z} ${SYM[Z-1]}`,"1 수소","30 아연"))+`<p class="mono">${note(a)}</p><p>${Z===24||Z===29?"반쯤 차거나 꽉 찬 3d가 더 안정해서, 4s의 전자 하나가 3d로 옮겨 가요.":Z>=19&&Z<=20?"3층에 빈자리가 남았는데 <b>4s</b>에 먼저 앉아요. 4s 계단이 3d보다 조금 낮아서예요.":Z>20?"이제 3d를 채워요. 껍질로 세면 3층이 18개까지 늘어나요.":"아래 계단부터 차례로 채워요."}</p>`; },
         scene:S=>{ const a=fill(S.z3), cu=curSub(a), B=[]; SUB.forEach((s,i)=>{ const m=ORB[i], k=a[i]; for(let j=0;j<m;j++){ const x=OX[i]+j*26, n=(j<k?1:0)+(j<k-m?1:0); B.push({id:`ob${i}_${j}`,x,y:-13,z:ZL[i],w:22,d:26,h:6,tone:k?(i===cu?"sun":""):"ghost"}); for(let t=0;t<n;t++) B.push(dot(`ev${i}_${j}_${t}`,x+6+t*10,0,ZL[i]+6,4,t?"acc":"sun")); } });
           return {B,L:[{id:"cur",x:OX[cu]+ORB[cu]*13-2,y:0,z:ZL[cu]+6,dy:-30,text:`${SUB[cu][0]}에 앉는 중`,tone:"sun"},{id:"lo",x:OX[0]+11,y:0,z:0,dy:26,text:"1s",tone:"mute"},...(cu<6?[{id:"d3",x:OX[6]+65,y:0,z:ZL[6]+6,dy:30,text:"3d",tone:"mute"}]:[])],V:[[-300,-20,0],[300,20,230]]}; }},
        {n:"오비탈",k:"직접 해보기",h:"전자를 찾은 자리를 점으로 찍어요",
         b:`<p>전자가 있을 만한 구역을 <b>오비탈</b>이라고 해요. 전자를 잴 때마다 점을 찍으면, 점이 쌓여 모양이 드러나요.</p>`,
         c:S=>{ const o=ORBS[S.orb]; return ctl(picks("오비탈","orb",ORBS.map(q=>q[0]),S.orb)+range("찍은 점","nd",S.nd,50,1500,50,num(S.nd)+"개","50","1,500"))+`<p><b>${o[0]}</b>는 ${o[1]}이에요. ${o[2]}${S.nd<200?" 점이 적으면 모양이 흐릿해요.":""}</p>`; },
         r:`점은 수소 원자의 확률 분포에서 뽑았어요. 왜 이런 모양인지는 양자역학 앱의 ‘전자 물결’에서 다뤄요.`,
         scene:S=>{ const o=ORBS[S.orb][0], c=part("chem1Pic","cl",0,0,{kind:"cloud",orb:o,n:S.nd,c:["var(--acc)","var(--bad)","#8e72c9"][S.orb],w:260,d:260,h:300});
           return {B:[c],L:[under(c,`${o} 오비탈`,{tone:"sun",dy:120}),{id:"az",x:0,y:0,z:310,dy:-16,text:"z",tone:"mute"},{id:"ax",x:190,y:0,z:150,dy:0,text:"x",tone:"mute"}],W:[{p:[[-180,0,150],[180,0,150]],tone:"mute"},{p:[[0,-180,150],[0,180,150]],tone:"mute"},{p:[[0,0,0],[0,0,300]],tone:"mute"}]}; }},
        {n:"빛과 계단",k:"직접 해보기",h:"내려올 때 정해진 색의 빛을 내요",
         b:`<p>빛을 받은 전자는 바깥 층으로 올라갔다가, 곧 아래 층으로 내려오며 그 <b>에너지 차이</b>만큼 빛을 내요. 층 사이가 정해져 있어서 빛의 색도 정해져 있어요.</p>`,
         c:S=>ctl(range("어느 층에서 2층으로 내려올까요?","lv",S.lv,3,6,1,`${S.lv}층`,"3층","6층"))+`<p>에너지 차 ${eV(S.lv).toFixed(2)} eV → 파장 <b>${Math.round(lam(S.lv))} nm</b>, ${CN[S.lv]} 빛이에요. ${S.lv===3?"가장 가까운 층이라 에너지가 가장 작아요.":S.lv===6?"멀리서 내려올수록 에너지가 커지고 파장이 짧아져요.":""}</p>`,
         r:`수소의 이 띄엄띄엄한 빛이 보어 모형의 근거였어요. 원소마다 계단이 달라서 내는 빛의 색도 달라요. 불꽃색도 같은 원리예요.`,
         scene:S=>{ const n=[0,0,0,0,0,0]; n[S.lv-1]=1; const a=part("shellO","hy",-170,0,{n,el:"H",on:2,w:220,d:170,h:280}), wv=part("chem1Pic","wv",110,0,{kind:"wave",lam:lam(S.lv),w:220,d:20,h:70,z:110}), sp=part("chem1Pic","sp",60,200,{kind:"spec",lines:[3,4,5,6].map(lam),hi:lam(S.lv),w:320,d:14,h:70});
           return {B:[a,wv,sp],L:[above(a,`${S.lv}층 → 2층`),above(wv,`${Math.round(lam(S.lv))} nm`,{tone:"sun"}),under(sp,"수소가 내는 빛의 줄",{tone:"mute"})]}; }},
        {n:"꽉 찬 껍질",k:"직접 해보기",h:"바깥 껍질을 꽉 채우고 싶어 해요",
         b:`<p>헬륨, 네온, 아르곤은 바깥 껍질이 <b>꽉 차서</b> 거의 반응하지 않아요. 다른 원자는 전자를 주거나 받아서 이들과 같은 배치가 되려는 경향이 있어요.</p>`,
         c:S=>{ const Z=NB[S.nb], t=near(Z), g=t-Z; return ctl(picks("원소","nb",NB.map(z=>SYM[z-1]),S.nb))+`<p>${g===0?`${KO[Z-1]}은 이미 꽉 찼어요. 주고받을 게 없어요.`:`${KO[Z-1]}은 전자 ${Math.abs(g)}개를 ${g>0?"얻어":"내주어"} <b>${ion(SYM[Z-1],-g)}</b>가 되면 ${KO[t-1]}과 같은 배치예요.`} ${Math.abs(g)<=1&&g?"한 개만 움직이면 돼서 특히 잘 반응해요.":""}</p>`; },
         r:`바깥 껍질 8개를 맞추려는 이 경향을 옥텟 규칙이라고 해요. 2~3주기에서 잘 맞는 어림이고, 제논 같은 비활성 기체도 드물게 화합물을 만들어요.`,
         scene:S=>{ const Z=NB[S.nb], t=near(Z), g=t-Z, a=part("shellO","na",-160,0,{n:cfg(Z),el:SYM[Z-1],on:cfg(Z).length,w:200,d:150,h:250}), b=part("shellO","nb",160,0,{n:cfg(t),el:SYM[Z-1],text:ion(SYM[Z-1],-g),w:200,d:150,h:250});
           return {B:[a,b],L:[under(a,nm(Z)),under(b,g?`${KO[t-1]}과 같은 배치`:"그대로 꽉 참",{tone:"sun"}),{id:"mv",x:0,y:0,z:130,dy:-30,text:g>0?`전자 ${g}개 얻기`:g<0?`전자 ${-g}개 내주기`:"변화 없음",tone:g?"":"mute"}],W:[{...link(a,b),arrow:1,flow:g?go2(1.4,"sun",1):null,tone:"mute"}]}; }},
        {n:"안 떨어져요",k:"직접 해보기",h:"전자는 왜 핵으로 떨어지지 않을까요?",legend:"수소 원자를 반지름 하나로 어림한 계산이에요.",
         b:`<p>+핵과 −전자는 서로 당기니 붙어 버릴 것 같아요. 그런데 전자를 좁은 곳에 가둘수록 더 세차게 움직여서 <b>움직임 에너지</b>가 커져요. 두 힘이 맞서요.</p>`,
         c:S=>{ const r=S.rr/10; return ctl(range("전자를 가두는 반지름","rr",S.rr,2,30,1,(r*.0529).toFixed(3)+" nm","좁게","넓게"))+`<p>${r<.75?"너무 좁게 가두면 움직임 에너지가 확 커져서 전체 에너지가 오히려 높아요.":r>1.35?"너무 멀면 핵이 당겨 주는 몫이 작아져요.":"여기쯤이 가장 낮아요. 실제 수소 원자의 크기(약 0.053 nm)와 같아요."}</p>`; },
         r:`옛 물리대로라면 전자는 빛을 내며 1초의 100억분의 1도 안 돼 핵에 떨어져야 했어요. 이 수수께끼를 푼 것이 양자역학이에요.`,
         scene:S=>{ const r=S.rr/10, rs=seq(29,i=>.2+i*.1), cl=part("chem1Pic","cl",-210,0,{kind:"cloud",orb:"1s",n:400,sc:r/3,w:190,d:190,h:230}), pl=part("chem1Plot","pl",110,0,{w:330,d:14,h:220,gy:[.5],
             lines:[{pts:rs.map(x=>[eu(x),ev(13.6/(x*x))]),c:"var(--sun)",w:2,dash:1},{pts:rs.map(x=>[eu(x),ev(-27.2/x)]),c:"var(--bad)",w:2,dash:1},{pts:rs.map(x=>[eu(x),ev(E(x))]),c:"var(--acc)",w:3.5}],mark:[eu(r),ev(E(r))],
             tx:[[.97,.04,"반지름 →"],[.2,.97,"에너지"],[.62,.68,"움직임","#b07a00"],[.62,.24,"당김","#b0472e"],[.97,.5,"0"]]});
           return {B:[cl,pl],L:[under(cl,`반지름 ${(r*.0529).toFixed(3)} nm`),above(pl,`전체 ${E(r).toFixed(1)} eV`,{tone:"sun"})]}; }}
      ]};
  })();

  /* ═════════ 주기율표 읽기: 이어 붙이는 단계 ═════════ */
  if(typeof KEEP!=="undefined"&&KEEP["periodic"]){
    const ALL=seq(20,i=>i+1), pos=Z=>Z===1?[0,0]:Z===2?[7,0]:Z<=10?[Z-3,1]:Z<=18?[Z-11,2]:[Z-19,3], cell=Z=>{ const [c,p]=pos(Z); return [-217+c*62,-93+p*62]; };
    const GN=[1,2,13,14,15,16,17,18], Q=[13,9,20,15,4,17,12,7], zAt=(p,c)=>ALL.find(Z=>{ const q=pos(Z); return q[0]===c&&q[1]===p; });
    const SY="H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
    const per=Z=>Z<=2?1:Z<=10?2:Z<=18?3:Z<=36?4:Z<=54?5:Z<=86?6:7, ST=[0,1,3,11,19,37,55,87];
    // 18칸 표의 [열, 줄]. 6·7주기의 f 블록은 아래 두 줄로 떼어 놓아요
    const place=Z=>{ if(Z===1) return [1,1]; if(Z===2) return [18,1]; const p=per(Z), i=Z-ST[p]; if(p<=3) return [i<2?i+1:i+11,p]; if(p<=5) return [i+1,p]; return i<2?[i+1,p]:i<17?[i+1,p+2.6]:[i-13,p]; };
    const blk=Z=>{ const [c,r]=place(Z); return r>7?"f":c<=2||Z===2?"s":c>=13?"p":"d"; }, BT={s:"acc",p:"sun",d:"dark",f:"bad"};
    const TK=[-270,-255,-200,-100,-50,25,100,500,1000,1500,2000,3000];
    // 1기압의 녹는점·끓는점(°C). 헬륨은 보통 압력에서 얼지 않고, 탄소는 녹지 않고 바로 기체가 돼요(승화). 인은 흰인 값
    const MP=[-259.2,null,180.5,1287,2076,3642,-210,-218.8,-219.7,-248.6,97.8,650,660.3,1414,44.2,115.2,-101.5,-189.3,63.5,842];
    const BP=[-252.9,-268.9,1342,2469,3927,3642,-195.8,-183,-188.1,-246,883,1091,2470,3265,280.5,444.6,-34,-185.8,759,1484];
    const phase=(Z,t)=>MP[Z-1]!==null&&t<MP[Z-1]?0:t<BP[Z-1]?1:2, cnt=t=>[0,1,2].map(k=>ALL.filter(Z=>phase(Z,t)===k).length);
    const PN=["고체","액체","기체"];
    more(KEEP["periodic"],{init:{pq:0,pp:-1,pg:-1,per:4,tk:5},acts:{nextQ:S=>{ S.pq=(S.pq+1)%Q.length; S.pp=S.pg=-1; }},
      goals:[["전자 배치로 자리 찾기",0],["주기마다 원소 수가 다른 까닭",1],["온도에 따라 바뀌는 상태",2]],steps:[
      {n:"자리 찾기",k:"직접 해보기",h:"전자 배치만 보고 자리를 찾아요",legend:"뒷줄이 1주기, 앞으로 올수록 다음 주기예요.",
       b:`<p>원소의 자리는 전자 배치가 알려 줘요. <b>껍질 수가 주기</b>, <b>바깥 전자 수가 족</b>이에요. 바깥 전자가 3개 이상이면 13족부터 세요.</p>`,
       c:S=>{ const Z=Q[S.pq], c=cfg(Z), g=S.pp>=0&&S.pg>=0?zAt(S.pp,S.pg):undefined; return ctl(`<p>이 배치의 원소는 어디 있을까요? <b>${c.join("·")}</b></p>`+picks("몇 주기?","pp",["1","2","3","4"],S.pp)+picks("몇 족?","pg",GN.map(String),S.pg)+GAP+act("nextQ","다른 문제",1))+`<p>${S.pp<0||S.pg<0?"주기와 족을 하나씩 골라 보세요.":g===Z?`맞아요! 껍질 ${c.length}개라 ${c.length}주기, 바깥 전자 ${c.at(-1)}개라 ${GN[S.pg]}족, <b>${nm(Z)}</b>이에요.`:`그 자리는 ${g?nm(g):"빈칸"}이에요. 껍질 수와 바깥 전자 수를 다시 세어 보세요.`}</p>`; },
       hud:S=>{ const c=cfg(Q[S.pq]); return [["전자 배치",c.join("·"),1],["껍질 수",c.length+"개",0],["바깥 전자",c.at(-1)+"개",0]]; },
       scene:S=>{ const Z0=Q[S.pq], c=cfg(Z0), g=S.pp>=0&&S.pg>=0?zAt(S.pp,S.pg):undefined, B=ALL.map(Z=>{ const [x,y]=cell(Z), on=Z===g; return {id:"el"+Z,x:x-25,y:y-25,z:0,w:50,d:50,h:on?(g===Z0?34:22):12,top:on?SYM[Z-1]:"",ts:20,tone:on?(g===Z0?"acc":"sun"):""}; }), m=part("shellO","mys",300,-90,{n:c,text:"?",el:"",on:c.length,w:170,d:130,h:210}), L=[under(m,"이 원소는?",{tone:"sun"})];
         if(S.pp>=0&&S.pg>=0){ const x=-217+S.pg*62, y=-93+S.pp*62; L.push({id:"gl",x,y,z:g?(g===Z0?34:22):0,dy:-44,text:g===Z0?"정답!":g?"아니에요":"빈칸",tone:g===Z0?"ok":"bad"}); }
         return {B:[...B,m],L,V:[[-260,-130,0],[260,130,0]]}; }},
      {n:"긴 표",k:"직접 해보기",h:"118개 원소를 모두 놓으면",legend:"청록은 s, 노랑은 p, 짙은 색은 d, 빨강은 f 블록이에요. 아래 두 줄은 6·7주기에서 떼어 놓은 f 블록이에요.",
       b:`<p>여기까지는 20번까지 봤어요. 118번까지 놓으면 줄마다 길이가 2, 8, 8, 18, 18, 32, 32로 달라요. 계단마다 자리가 <b>s 2, p 6, d 10, f 14</b>칸이라서예요.</p>`,
       c:S=>{ const z=SY.map((_,i)=>i+1).filter(Z=>per(Z)===S.per), b=["s","f","d","p"].map(k=>[k,z.filter(Z=>blk(Z)===k).length]).filter(x=>x[1]); return ctl(picks("몇 주기를 볼까요?","per",["1","2","3","4","5","6","7"],S.per-1))+`<p>${S.per}주기는 ${b.map(([k,n])=>`${k} ${n}칸`).join(" + ")} = <b>${z.length}개</b>예요. ${S.per>=6?"f 블록 14칸이 더해져 32개가 됐어요.":S.per>=4?"4주기부터 d 블록 10칸이 끼어들어요.":""}</p>`; },
       r:`f 블록은 표가 너무 길어지지 않게 아래로 떼어 놓았어요. 118번 오가네손까지 모두 이름이 붙어 있어요.`,
       hud:S=>{ const n=SY.filter((_,i)=>per(i+1)===S.per).length; return [["주기",S.per+"주기",0],["원소 수",n+"개",1],["전체","118개",0]]; },
       scene:S=>{ const B=SY.map((s,i)=>{ const Z=i+1, [c,r]=place(Z), on=per(Z)===S.per; return {id:"pt"+Z,x:-252+(c-1)*28.2,y:-107+(r-1)*28,z:0,w:24,d:24,h:on?18:5,top:on?s:"",ts:11,tone:on?BT[blk(Z)]:""}; }), f=SY.findIndex((_,i)=>per(i+1)===S.per)+1, [c,r]=place(f);
         return {B,L:[{id:"pl",x:-240+(c-1)*28.2,y:-95+(r-1)*28,z:18,dy:-30,text:`${S.per}주기`,tone:"sun"}],V:[[-260,-120,0],[260,175,0]]}; }},
      {n:"상태 지도",k:"직접 해보기",h:"온도를 바꾸면 표의 모습이 바뀌어요",legend:"높은 블록은 고체, 청록 블록은 액체, 점선은 기체예요. 1기압 기준이에요.",
       b:`<p>원소마다 녹는 온도(<b>녹는점</b>)와 끓는 온도(<b>끓는점</b>)가 달라요. 온도를 바꾸며 1~20번이 고체, 액체, 기체 가운데 무엇인지 보세요.</p>`,
       c:S=>{ const t=TK[S.tk], n=cnt(t); return ctl(range("온도","tk",S.tk,0,TK.length-1,1,num(t)+" °C","−270 °C","3,000 °C"))+`<p>고체 ${n[0]}개, 액체 ${n[1]}개, 기체 ${n[2]}개예요. ${t===-270?"헬륨만 아직 액체예요. 보통 압력에서는 아무리 식혀도 얼지 않아요.":t===25?"1~20번에는 실온에서 액체인 원소가 없어요.":t===100?"물이 끓는 온도에서 나트륨, 칼륨, 인은 벌써 녹았어요.":t===3000?"탄소는 녹지 않고 약 3,600 °C에서 바로 기체가 돼요.":""}</p>`; },
       r:`녹는점과 끓는점은 압력에 따라 달라져요. 실온에서 액체인 원소는 브로민과 수은이고, 갈륨과 세슘은 체온보다 낮은 온도에서 녹아요.`,
       hud:S=>{ const n=cnt(TK[S.tk]); return [["온도",num(TK[S.tk])+" °C",1],...PN.map((p,k)=>[p,n[k]+"개",0])]; },
       scene:S=>{ const t=TK[S.tk], B=ALL.map(Z=>{ const [x,y]=cell(Z), k=phase(Z,t); return {id:"el"+Z,x:x-25,y:y-25,z:0,w:50,d:50,h:[30,15,5][k],top:SYM[Z-1],ts:20,tone:["","acc","ghost"][k]}; }), th=part("thermoO","th",300,-150,{v:S.tk/(TK.length-1),h:160,c:t>200?"var(--bad)":"var(--acc)"});
         return {B:[...B,th],L:[above(th,num(t)+" °C",{tone:"sun"})],V:[[-260,-130,0],[260,130,0]]}; }}
    ]});
  }

  /* ═════════ 무게가 다른 쌍둥이 ═════════ */
  const iso=(()=>{
    const IS=[["수소-1",1,0,"보통 수소","99.98%",0],["수소-2",1,1,"중수소","약 0.015%",0],["수소-3",1,2,"삼중수소","아주 조금",12.3],["탄소-12",6,6,"","98.9%",0],["탄소-13",6,7,"","1.1%",0],["탄소-14",6,8,"","아주 조금",5730]];
    const AV=[["염소","Cl",17,[[35,34.969,75.76],[37,36.966,24.24]]],["구리","Cu",29,[[63,62.930,69.15],[65,64.928,30.85]]],["붕소","B",5,[[10,10.013,19.9],[11,11.009,80.1]]]];
    const avg=S=>{ const [a,b]=AV[S.ai][3]; return a[1]*S.af/100+b[1]*(1-S.af/100); }, natural=i=>AV[i][3].reduce((s,q)=>s+q[1]*q[2]/100,0);
    const HL=5730, age=p=>HL*Math.log2(100/p);
    const MED=[["테크네튬-99m","Tc-99m",6.01,"뼈나 심장 사진을 찍어요."],["플루오린-18","F-18",1.83,"포도당에 붙여 PET로 암을 찾아요."],["아이오딘-131","I-131",192.5,"갑상샘에 모여 갑상샘 병을 치료해요."],["코발트-60","Co-60",46200,"감마선으로 암을 치료하고 기구를 멸균해요."]];
    const left=(i,h)=>Math.pow(.5,h/MED[i][2]), pc=v=>v<.001?"0.1% 미만":(v*100).toFixed(1)+"%";
    const ICE=.917, DICE=ICE*20.03/18.02;
    const CI=[[9,.1265],[10,19.29],[11,1221.8],[12,0],[13,0],[14,1.808e11],[15,2.449],[16,.747]], barH=t=>t?14*(Math.log10(t)+2):215;
    const HON=-2.55, CORN=-1.10, mix=f=>HON*(1-f/100)+CORN*f/100;
    const reset=S=>{ S.al=seq(64,()=>1); S.hist=[64]; S.dr=rng(31); };
    return {id:"isotope",title:"무게가 다른 쌍둥이",sub:"양성자는 같고 중성자만 다른 원자, 동위원소를 알아봐요.",legend:SIM,key:"동위원소 질량수 평균 원자량 반감기 방사성 탄소 연대 측정 중수소 무거운 물",
      init:()=>{ const S={step:0,ii:3,ai:0,af:76,cp:50,md:0,mh:6,hw:0,ci:3,sy:0}; reset(S); return S; },
      enter:S=>{ if(S.step===2) reset(S); },
      changed:(S,k)=>{ if(k==="ai") S.af=Math.round(AV[S.ai][3][0][2]); },
      acts:{half:S=>{ if(S.hist.length>6) return false; S.al=S.al.map(a=>a&&S.dr()<.5?1:0); S.hist.push(S.al.reduce((a,b)=>a+b)); return S.hist.length<=6; }, redo:S=>reset(S)},
      goals:[["동위원소란",0],["평균 원자량 계산",1],["반감기",2],["탄소로 나이 재기",3],["의료에 쓰는 동위원소",4],["무거운 물",5],["안정한 핵과 불안정한 핵",6],["산지와 가짜 찾기",7]],
      hud:S=>{ const s=S.step;
        if(s===0){ const [n,p,q]=IS[S.ii]; return [["동위원소",n,0],["양성자",p+"개",0],["중성자",q+"개",1],["질량수",p+q,1]]; }
        if(s===1) return [["가벼운 쪽",S.af+"%",0],["평균",avg(S).toFixed(2),1],["주기율표 값",natural(S.ai).toFixed(2),0]];
        if(s===2){ const k=S.hist.length-1; return [["지난 반감기",k+"번",0],["남은 탄소-14",S.hist[k]+"개",1],["계산대로라면",num1(64/2**k)+"개",0]]; }
        if(s===3) return [["남은 탄소-14",S.cp+"%",0],["지난 시간",num(age(S.cp))+"년",1]];
        if(s===4) return [["지난 시간",S.mh+"시간",0],[MED[S.md][1]+" 남은 양",pc(left(S.md,S.mh)),1]];
        if(s===5) return [["얼음 밀도",(S.hw?DICE:ICE).toFixed(3)+" g/cm³",1],["물 밀도","1.000 g/cm³",0]];
        if(s===6){ const [A,t]=CI[S.ci]; return [["원자핵",`탄소-${A}`,0],["중성자",A-6+"개",0],["반감기",t?sec(t):"안정",1]]; }
        const d=mix(S.sy)-HON; return [["섞은 시럽",S.sy+"%",0],["단백질과 당의 차이",d.toFixed(2)+"%p",1],["판정",d>.1?"섞였어요":"꿀 그대로",1]]; },
      steps:[
        {n:"중성자만",k:"직접 해보기",h:"양성자는 같고 중성자만 달라요",legend:"청록 알갱이는 양성자, 회색은 중성자예요.",
         b:`<p>같은 원소라도 중성자 수가 다른 원자가 있어요. 이들을 <b>동위원소</b>라고 해요. 양성자와 중성자를 더한 수(<b>질량수</b>)를 이름 뒤에 붙여요.</p>`,
         c:S=>{ const [n,p,q,a,ab,t]=IS[S.ii]; return ctl(picks("동위원소","ii",IS.map(i=>i[0]),S.ii))+`<p>${n}${a?`(${a})`:""}: 양성자 ${p}, 중성자 ${q}, 질량수 <b>${p+q}</b>. 자연에서 ${ab}, ${t?`방사성이고 반감기는 ${num1(t)}년이에요.`:"안정해요."}</p>`; },
         r:`전자 수가 같아서 화학 반응은 거의 똑같아요. 그래서 동위원소는 섞인 채로 자연에 있어요.`,
         scene:S=>{ const [n,p,q]=IS[S.ii], a=part("nucleusO","nc",-150,0,{pr:p,nn:q,w:140,d:120,h:180}), b=part("shellO","es",150,0,{n:cfg(p),el:SYM[p-1],w:180,d:140,h:220});
           return {B:[a,b],L:[under(a,`${sup(p+q)}${SYM[p-1]} 원자핵`,{tone:"sun"}),under(b,"전자는 똑같이 "+p+"개")]}; }},
        {n:"평균 원자량",k:"직접 해보기",h:"주기율표의 35.45는 평균이에요",
         b:`<p>염소 원자는 무게가 35인 것과 37인 것이 섞여 있어요. 주기율표에는 섞인 비율대로 낸 <b>평균 원자량</b>을 적어요.</p>`,
         c:S=>{ const [k,s,,iz]=AV[S.ai], [a,b]=iz; return ctl(picks("원소","ai",AV.map(v=>v[0]),S.ai)+range(`${k}-${a[0]}의 비율`,"af",S.af,0,100,1,S.af+"%","0%","100%"))+`<p>${a[1]} × ${S.af}% + ${b[1]} × ${100-S.af}% = <b>${avg(S).toFixed(2)}</b>. ${Math.abs(avg(S)-natural(S.ai))<.02?"자연의 비율과 같아서 주기율표 값과 맞아요.":`자연에서는 ${k}-${a[0]}가 ${a[2]}%예요.`}</p>`; },
         r:`원자량에 소수가 붙는 까닭이에요. 비율은 산지에 따라 아주 조금 달라서 일부 원소는 범위로 적기도 해요.`,
         scene:S=>{ const [k,s,Z,iz]=AV[S.ai], n=Math.round(S.af/5), B=seq(20,i=>part("atomO","av"+i,-120+(i%5-2)*56,(Math.floor(i/5)-1.5)*56,{el:s,text:String(i<n?iz[0][0]:iz[1][0]),c:i<n?"#3f8f87":"#b0472e",w:42,d:42,h:50,k:1/(EL[s]?.[3]||1),delay:i*15})), t=part("tileO","tv",190,0,{no:Z,el:s,name:avg(S).toFixed(2),w:120,d:22,h:150});
           return {B:[...B,t],L:[under(B[17],`${k}-${iz[0][0]} ${n}개 · ${k}-${iz[1][0]} ${20-n}개`,{dy:60}),under(t,"평균 원자량",{tone:"sun"})]}; }},
        {n:"반감기",k:"직접 해보기",h:"하나는 몰라도 모이면 반씩 줄어요",
         b:`<p>방사성 원자는 언젠가 저절로 다른 원자로 바뀌어요. 하나하나는 언제 바뀔지 모르지만, 많이 모이면 일정한 시간마다 <b>반씩</b> 줄어요. 이 시간이 <b>반감기</b>예요.</p>`,
         c:S=>{ const k=S.hist.length-1; return ctl(playBtn("half","반감기 지나가기",900)+act("redo","처음부터",1))+`<p>${k?`남은 탄소-14는 <b>${S.hist[k]}개</b>, 계산대로라면 ${num1(64/2**k)}개예요. 어느 원자가 바뀔지는 아무도 몰라요.`:"64개의 탄소-14로 시작해요. 눌러서 반감기를 보내 보세요."}</p>`; },
         r:`탄소-14는 전자 하나를 내보내며 질소-14로 바뀌어요. 원자 수가 아주 많으면 반씩 줄어드는 모양이 거의 정확히 맞아요.`,
         scene:S=>{ const B=S.al.map((a,i)=>part("atomO","dc"+i,-120+(i%8-3.5)*40,(Math.floor(i/8)-3.5)*40,{el:a?"C":"N",w:28,d:28,h:34,k:a?1:1/.95})), H=chart(S.hist,{x:180,sp:26,w:20,d:40,unit:2.4,id:"hb",tone:i=>i===S.hist.length-1?"sun":"acc"});
           return {B:[...B,...H],L:[under(B[60],"탄소-14 → 질소-14",{dy:40}),above(H.at(-1),S.hist.at(-1)+"개",{tone:"sun"})],V:[[340,0,160]]}; }},
        {n:"나이 재기",k:"직접 해보기",h:"남은 탄소-14로 나이를 재요",
         b:`<p>살아 있는 생물은 공기와 같은 비율로 탄소-14를 지녀요. 죽으면 새로 받지 못하고 줄기만 해요. 얼마나 남았는지 재면 죽은 지 몇 년인지 알 수 있어요.</p>`,
         c:S=>ctl(range("처음보다 남은 탄소-14","cp",S.cp,1,100,1,S.cp+"%","1%","100%"))+`<p>${HL} × log₂(100 ÷ ${S.cp}) = <b>${num(age(S.cp))}년</b> 전이에요. ${S.cp===50?"반감기 한 번이 지났어요.":S.cp===25?"반감기 두 번이 지났어요.":""}</p>`,
         r:`5만 년쯤 지나면 남은 양이 너무 적어 재기 어려워요. 더 오래된 암석은 우라늄처럼 반감기가 긴 원소로 재요.`,
         scene:S=>{ const a=age(S.cp), u=Math.min(1,a/40000), v=S.cp/100, ts=seq(41,i=>i*1000), ch=part("powderO","coal",-250,0,{c:"#3b3a38",w:90,d:90,h:40}), pl=part("chem1Plot","pl",90,0,{w:340,d:14,h:220,gy:[.25,.5],
             lines:[{pts:ts.map(t=>[t/40000,Math.pow(.5,t/HL)]),c:"var(--acc)",w:3.5},{pts:[[u,0],[u,v],[0,v]],c:"var(--sun-d)",w:2,dash:1}],mark:[u,v],tx:[[.03,.06,"0"],[.5,.06,"2만 년"],[.92,.06,"4만 년"],[.3,.97,"남은 비율"]]});
           return {B:[ch,pl],L:[under(ch,"숯 조각"),above(pl,num(a)+"년 전",{tone:"sun"})]}; }},
        {n:"병원에서",k:"직접 해보기",h:"알맞은 반감기를 골라 써요",
         b:`<p>몸에 아주 조금 넣은 방사성 원자는 몸 밖에서 잴 수 있는 감마선을 내요. 쓰임에 맞는 <b>반감기</b>를 골라요.</p>`,
         c:S=>ctl(picks("동위원소","md",MED.map(m=>m[1]),S.md)+range("만든 뒤 지난 시간","mh",S.mh,0,48,1,S.mh+"시간","0","48시간"))+`<p><b>${MED[S.md][0]}</b>: ${MED[S.md][3]} ${S.mh}시간 뒤 ${pc(left(S.md,S.mh))} 남아요.</p>`,
         r:`검사에는 금방 사라지는 것이 좋아요. F-18은 2시간이 안 돼 반으로 줄어서 병원 가까이에서 만들어 바로 써요.`,
         scene:S=>{ const v=MED.map((_,i)=>left(i,S.mh)), B=chart(v,{sp:125,w:72,d:72,unit:200,id:"md",tone:i=>i===S.md?"sun":"acc"}); return {B,L:B.map((b,i)=>(i===3?under:above)(b,`${MED[i][1]} ${pc(v[i])}`,{tone:i===S.md?"sun":"mute"})),V:[[0,0,215]]}; }},
        {n:"무거운 물",k:"직접 해보기",h:"중수소로 만든 얼음은 가라앉아요",legend:"분자 크기는 같다고 보고 밀도를 질량 비율로 계산했어요.",
         b:`<p>중수소로 만든 물을 <b>무거운 물</b>(D₂O)이라고 해요. 분자 크기는 거의 같은데 질량이 20.03으로, 보통 물 18.02보다 약 11% 무거워요.</p>`,
         c:S=>{ const d=S.hw?DICE:ICE; return ctl(picks("보통 물에 넣을 얼음","hw",["보통 얼음 H₂O","무거운 얼음 D₂O"],S.hw))+`<p>얼음 밀도 ${d.toFixed(3)} ${d<1?"<":">"} 물 1.000이라서 <b>${d<1?"떠요":"가라앉아요"}</b>. ${S.hw?"0.917 × 20.03 ÷ 18.02로 계산했어요.":""}</p>`; },
         r:`무거운 물은 일부 원자로에서 중성자를 느리게 만드는 데 써요. 원자로 이야기는 다른 앱에서 다뤄요.`,
         scene:S=>{ const d=S.hw?DICE:ICE, bk=part("beakerO","bk",-90,0,{w:170,d:170,h:190,v:.7}), top=.7*190*.86, ice={id:"ice",x:-114,y:-24,z:d<1?top-42*d:4,w:48,d:48,h:42,tone:S.hw?"acc thin":"thin"}, m=part("molO","mo",190,0,{w:110,d:90,h:150,...(S.hw?{mol:{a:[["O",0,.25,0],["D",-.76,-.34,0],["D",.76,-.34,0]],b:[[0,1],[0,2]]}}:{f:"H2O"})});
           return {B:[bk,ice,m],L:[under(bk,"보통 물"),above(ice,d<1?"떠요":"가라앉아요",{tone:"sun",dy:-40}),under(m,S.hw?"D₂O 20.03":"H₂O 18.02")]}; }},
        {n:"안정과 불안정",k:"직접 해보기",h:"중성자가 알맞아야 오래 버텨요",legend:"막대는 반감기가 10배 늘 때마다 한 칸씩 올린 눈금이에요. 초록은 안정한 원자핵이에요.",
         b:`<p>원자핵은 양성자와 중성자의 비율이 알맞아야 오래 버텨요. 중성자가 너무 적거나 많으면 <b>불안정</b>해서 다른 원자핵으로 바뀌어요.</p>`,
         c:S=>{ const [A,t]=CI[S.ci]; return ctl(range("탄소의 중성자 수","ci",S.ci,0,7,1,`${A-6}개`,"3개","10개"))+`<p>탄소-${A}: ${t?`반감기 <b>${sec(t)}</b>.`:"<b>안정</b>해서 그대로 있어요."} ${A<12?"중성자가 모자라서 양성자 하나가 중성자로 바뀌어요.":A>13?"중성자가 많아서 중성자 하나가 양성자로 바뀌어요.":""}</p>`; },
         r:`가벼운 원소는 두 수가 비슷할 때 안정해요. 무거운 원소는 중성자가 더 많아야 해요. 납-208은 양성자 82개, 중성자 126개예요.`,
         scene:S=>{ const [A]=CI[S.ci], B=chart(CI.map(c=>barH(c[1])),{y:40,sp:58,w:42,d:50,unit:1,id:"ci",tone:i=>i===S.ci?"sun":CI[i][1]?"acc":"green"}), n=part("nucleusO","cn",-320,-120,{pr:6,nn:A-6,w:110,d:90,h:140});
           return {B:[...B,n],L:[above(B[S.ci],`탄소-${A} ${CI[S.ci][1]?sec(CI[S.ci][1]):"안정"}`,{tone:"sun"}),above(n,`양성자 6 · 중성자 ${A-6}`,{tone:"mute"})]}; }},
        {n:"산지 찾기",k:"직접 해보기",h:"동위원소 비율이 가짜를 알려 줘요",legend:"탄소-13 비율은 국제 기준 물질과 견준 값이에요. 대표값으로 계산했어요.",
         b:`<p>옥수수와 사탕수수는 다른 식물보다 탄소-13을 조금 더 받아들여요. 그래서 꽃꿀로 만든 꿀에 옥수수 시럽을 섞으면 <b>탄소-13 비율</b>이 달라져요.</p>`,
         c:S=>{ const m=mix(S.sy), d=m-HON; return ctl(range("꿀에 섞은 옥수수 시럽","sy",S.sy,0,50,1,S.sy+"%","0%","50%"))+`<p>꿀 속 단백질은 기준보다 ${-HON}%, 당은 ${(-m).toFixed(2)}% 적어요. 차이가 ${d.toFixed(2)}%p라서 ${d>.1?"<b>시럽을 섞었다</b>고 봐요.":"꿀 그대로로 봐요."}</p>`; },
         r:`물 속 산소-18 비율은 바다에서 멀고 추운 곳일수록 낮아요. 그래서 쌀, 고기, 와인의 산지를 가리는 데도 써요.`,
         scene:S=>{ const m=mix(S.sy), d=m-HON, cs=part("beakerO","cs",-260,0,{w:80,d:80,h:96,v:.6,c:["#fff3c4","#f3dc8a","#d8bb5a"]}), hn=part("beakerO","hn",-60,0,{w:110,d:110,h:130,v:.7,c:["#f6cf6b","#e0a22a","#b97d12"]}), bp=part("bar","pr",150,0,{w:56,d:56,h:-HON*60,m:"steel",grow:1}), bs=part("bar","su",245,0,{w:56,d:56,h:-m*60,m:d>.1?"bad":"acc",grow:1});
           return {B:[cs,hn,bp,bs],L:[under(cs,"옥수수 시럽"),under(hn,"꿀"),under(bp,`단백질 −${-HON}%`),above(bs,`당 −${(-m).toFixed(2)}%`,{tone:d>.1?"bad":"sun"})],W:[{...link(cs,hn),flow:S.sy?go2(1.4,"sun",2):null}]}; }}
      ]};
  })();

  /* ═════════ 줄을 따라 바뀌는 성질 ═════════ */
  const trend=(()=>{
    // 공유 결합 반지름(pm, Cordero 2008). 비활성 기체는 0으로 비워요
    const RAD=[31,0,128,96,84,76,71,66,57,0,166,141,121,111,107,105,102,0,203,176];
    const IE=[1312,2372,520,900,801,1086,1402,1314,1681,2081,496,738,578,787,1012,1000,1251,1521,419,590]; // 첫 이온화 에너지 kJ/mol
    const SE=[[11,[496,4562,6910,9543],1],[12,[738,1451,7733,10543],2],[13,[578,1817,2745,11577],3]];
    const EN=[2.20,0,.98,1.57,2.04,2.55,3.04,3.44,3.98,0,.93,1.31,1.61,1.90,2.19,2.58,3.16,0,.82,1.00]; // 폴링 전기음성도
    const NOBLE=[2,10,18], pos=Z=>Z===1?[0,0]:Z===2?[7,0]:Z<=10?[Z-3,1]:Z<=18?[Z-11,2]:[Z-19,3], cell=Z=>{ const [c,p]=pos(Z); return [-217+c*62,-93+p*62]; };
    const HX=[["플루오린","F","연노란 기체",-188.1,"원소 가운데 가장 세게 반응해요."],["염소","Cl","황록색 기체",-34,"물을 소독하는 데 써요."],["브로민","Br","적갈색 액체",58.8,"실온에서 액체인 드문 원소예요."],["아이오딘","I","검보라색 고체",184.3,"데우면 보라색 기체가 돼요."]];
    const P3=[["금속","칼로 썰릴 만큼 무르고, 자른 면이 반짝여요. 전기가 잘 통해요."],["금속","가볍고 반짝여요. 전기가 잘 통해요."],["금속","가볍고 잘 펴져요. 전기가 잘 통해요."],["준금속","금속처럼 반짝이지만 잘 부서져요. 전기는 조금만 통해요."],["비금속","부서지기 쉬운 고체예요. 전기가 거의 통하지 않아요."],["비금속","노란 고체예요. 전기가 통하지 않아요."],["비금속","황록색 기체예요."],["비금속","색 없는 기체로, 거의 반응하지 않아요."]];
    const MD=[["Si",28.09,2.33,0,-1],["Sn",118.71,7.29,0,1],["Ga",69.72,5.91,-1,0],["As",74.92,5.73,1,0]], GE=[72.63,5.32];
    const est=k=>k===2?[72,5.5]:(k?MD:MD.slice(0,2)).reduce((s,m,_,a)=>[s[0]+m[1]/a.length,s[1]+m[2]/a.length],[0,0]);
    const IO=[["Na",11,166,102,1],["Mg",12,141,72,2],["Al",13,121,53.5,3],["O",8,66,140,-2],["F",9,57,133,-1],["Cl",17,102,181,-1]], ISO=[3,4,0,1,2];
    const qs=q=>(Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":"−");
    const ballP=(id,s,x,y,pm,o={})=>part("atomO",id,x,y,{el:s,w:pm*.8,d:pm*.8,h:pm,k:1/(EL[s]?.[3]||1),...o});
    return {id:"trend",title:"줄을 따라 바뀌는 성질",sub:"주기율표의 자리를 알면 크기와 성질을 미리 어림할 수 있어요.",legend:"값은 널리 쓰이는 표의 값이에요.",key:"주기성 원자 반지름 이온화 에너지 전기음성도 할로젠 준금속 멘델레예프 이온 반지름",
      init:()=>({step:0,tz:11,iz:11,se:0,sk:1,ez:9,hx:1,p3:0,mg:0,io:0}),
      goals:[["원자 크기의 톱니 모양",0],["전자를 떼는 데 드는 에너지",1],["바깥 전자 수 알아내기",2],["전기음성도",3],["같은 족이 닮은 까닭",4],["금속과 비금속의 경계",5],["주기율표로 맞힌 원소",6],["이온이 되면 바뀌는 크기",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["원소",nm(S.tz),0],["반지름",RAD[S.tz-1]?RAD[S.tz-1]+" pm":"재지 않아요",1]];
        if(s===1) return [["원소",nm(S.iz),0],["이온화 에너지",num(IE[S.iz-1])+" kJ/mol",1]];
        if(s===2){ const [Z,v,n]=SE[S.se]; return [["원소",nm(Z),0],[S.sk+"번째 전자",num(v[S.sk-1])+" kJ/mol",1],["바깥 전자",n+"개",0]]; }
        if(s===3) return [["원소",nm(S.ez),0],["전기음성도",EN[S.ez-1]?EN[S.ez-1].toFixed(2):"매기지 않아요",1]];
        if(s===4){ const h=HX[S.hx]; return [["원소",`${h[0]} ${h[1]}`,0],["실온에서",h[2],1],["끓는점",h[3]+" °C",0]]; }
        if(s===5) return [["원소",nm(11+S.p3),0],["분류",P3[S.p3][0],1],["1~20번","금속 7 · 준금속 2 · 비금속 11",0]];
        if(s===6){ const e=est(S.mg); return [["어림 원자량",e[0].toFixed(1),1],["어림 밀도",e[1].toFixed(2)+" g/cm³",1],["실제 저마늄","72.63 · 5.32",0]]; }
        if(S.io===6) return [["전자 수","모두 10개",0],["가장 큰 이온","O²⁻ 140 pm",1],["가장 작은 이온","Al³⁺ 53.5 pm",1]];
        const [s0,,a,b,q]=IO[S.io]; return [["원자",`${s0} ${a} pm`,0],["이온",`${s0}${sup(qs(q).replace("−","-"))} ${b} pm`,1]]; },
      steps:[
        {n:"크기 그래프",k:"직접 해보기",h:"원자 크기는 톱니 모양으로 바뀌어요",legend:"공유 결합 반지름이에요. 비활성 기체는 재는 방법이 달라 회색으로 비웠어요.",
         b:`<p>1번부터 20번까지 원자 반지름을 막대로 세웠어요. 줄이 바뀔 때마다 확 커졌다가 다시 작아지는 <b>톱니 모양</b>이에요.</p>`,
         c:S=>{ const Z=S.tz, r=RAD[Z-1]; return ctl(range("원자 번호","tz",Z,1,20,1,`${Z} ${SYM[Z-1]}`,"1 수소","20 칼슘"))+`<p>${!r?"비활성 기체는 결합을 거의 하지 않아서 이 방법으로는 재지 않아요.":[3,11,19].includes(Z)?`<b>${KO[Z-1]} ${r} pm</b>. 새 껍질이 시작돼서 확 커졌어요.`:`<b>${KO[Z-1]} ${r} pm</b>. 같은 줄에서 오른쪽으로 갈수록 양성자가 늘어 더 세게 당겨서 작아져요.`}</p>`; },
         r:`같은 원자 두 개가 결합했을 때 거리의 절반으로 재요. 원자는 경계가 흐릿해서 재는 방법마다 값이 조금씩 달라요.`,
         scene:S=>{ const B=chart(RAD.map(r=>r||4),{sp:27,w:20,d:44,unit:.9,id:"ra",lag:12,tone:i=>i===S.tz-1?"sun":RAD[i]?"acc":"off"}); return {B,L:[above(B[S.tz-1],RAD[S.tz-1]?`${SYM[S.tz-1]} ${RAD[S.tz-1]} pm`:`${SYM[S.tz-1]} 비움`,{tone:"sun"}),under(B[0],"1번",{tone:"mute"}),under(B[19],"20번",{tone:"mute"})],V:[[0,0,200]]}; }},
        {n:"떼는 힘",k:"직접 해보기",h:"전자 하나를 떼는 데 드는 에너지",
         b:`<p>원자에서 전자 하나를 떼어 내는 데 드는 에너지를 <b>이온화 에너지</b>라고 해요. 클수록 전자를 꽉 붙잡고 있다는 뜻이에요.</p>`,
         c:S=>{ const Z=S.iz; return ctl(range("원자 번호","iz",Z,1,20,1,`${Z} ${SYM[Z-1]}`,"1 수소","20 칼슘"))+`<p><b>${KO[Z-1]} ${num(IE[Z-1])} kJ/mol</b>. ${NOBLE.includes(Z)?"꽉 찬 껍질이라 떼기가 아주 어려워요.":[3,11,19].includes(Z)?"바깥 전자가 하나뿐이고 멀리 있어서 쉽게 떨어져요.":[5,13].includes(Z)?"앞 원소보다 조금 낮아요. 새 p 계단의 전자라 떼기 조금 쉬워요.":[8,16].includes(Z)?"앞 원소보다 조금 낮아요. 짝을 지은 전자끼리 밀어내서예요.":"오른쪽으로 갈수록 대체로 커져요."}</p>`; },
         r:`크기 그래프를 거꾸로 뒤집은 것과 닮았어요. 핵에서 멀고 클수록 전자를 떼기 쉬워요.`,
         scene:S=>{ const B=chart(IE,{sp:27,w:20,d:44,unit:.08,id:"ie",lag:12,tone:i=>i===S.iz-1?"sun":NOBLE.includes(i+1)?"bad":"acc"}); return {B,L:[above(B[S.iz-1],`${SYM[S.iz-1]} ${num(IE[S.iz-1])}`,{tone:"sun"}),under(B[0],"1번",{tone:"mute"}),under(B[19],"20번",{tone:"mute"})],V:[[0,0,200]]}; }},
        {n:"차례로 떼기",k:"직접 해보기",h:"몇 번째에서 확 뛸까요?",
         b:`<p>전자를 하나 떼고, 또 하나 떼요. 에너지가 <b>확 뛰는</b> 곳을 보면 바깥 전자가 몇 개인지 알 수 있어요.</p>`,
         c:S=>{ const [Z,v,n]=SE[S.se], k=S.sk; return ctl(picks("원소","se",SE.map(e=>SYM[e[0]-1]),S.se)+range("몇 번째 전자","sk",k,1,4,1,k+"번째","1","4"))+`<p>${k}번째 전자: <b>${num(v[k-1])} kJ/mol</b>. ${k<=n?"아직 바깥 껍질의 전자예요.":`바깥 전자 ${n}개를 다 떼고 꽉 찬 안쪽 껍질을 건드려서 앞보다 약 ${num1(v[n]/v[n-1])}배로 뛰었어요.`}</p>`; },
         r:`그래서 나트륨은 Na⁺, 마그네슘은 Mg²⁺, 알루미늄은 Al³⁺ 이온을 잘 만들어요.`,
         scene:S=>{ const [Z,v,n]=SE[S.se], k=S.sk, e=Z-(k-1), a=part("shellO","sh",-170,0,{n:cfg(e),el:SYM[Z-1],text:ion(SYM[Z-1],k-1),on:cfg(e).length,w:200,d:150,h:250}), B=chart(v,{x:70,sp:80,w:56,d:56,unit:.016,id:"se",tone:i=>i===k-1?"sun":i>=n?"bad":"acc"});
           return {B:[a,...B],L:[under(a,`다음에 뗄 전자: ${k}번째`),above(B[k-1],`${k}번째 ${num(v[k-1])}`,{tone:"sun"})],V:[[330,0,200]]}; }},
        {n:"당기는 힘",k:"직접 해보기",h:"전자쌍을 끌어당기는 힘, 전기음성도",legend:"블록을 눌러도 골라져요. 비활성 기체는 결합을 거의 안 해서 점선으로 비웠어요.",
         b:`<p>결합한 원자가 함께 쓰는 전자쌍을 자기 쪽으로 끌어당기는 힘을 <b>전기음성도</b>라고 해요. 기둥이 높을수록 세게 당겨요.</p>`,
         c:S=>{ const Z=S.ez; return ctl(range("원자 번호","ez",Z,1,20,1,`${Z} ${SYM[Z-1]}`,"1 수소","20 칼슘"))+`<p>${EN[Z-1]?`<b>${KO[Z-1]} ${EN[Z-1].toFixed(2)}</b>. ${Z===9?"모든 원소 가운데 가장 커요.":Z===19?"이 표에서 가장 작아요.":"오른쪽 위로 갈수록 크고, 왼쪽 아래로 갈수록 작아요."}`:`${KO[Z-1]}은 결합을 거의 하지 않아 값을 매기지 않아요.`}</p>`; },
         r:`폴링이 만든 눈금이라 단위가 없어요. 두 원자의 차이로 결합의 성격을 어림하는데, 2장에서 이어서 봐요.`,
         scene:S=>{ const B=seq(20,i=>{ const Z=i+1, [x,y]=cell(Z), e=EN[i]; return {id:"en"+Z,x:x-24,y:y-24,z:0,w:48,d:48,h:e?e*45:4,top:SYM[i],ts:18,tone:!e?"ghost":Z===S.ez?"sun":"acc",hit:["ez",Z],grow:1,delay:i*15}; }); return {B,L:[{id:"enl",x:200,y:170,z:0,dy:10,text:EN[S.ez-1]?`${KO[S.ez-1]} ${EN[S.ez-1].toFixed(2)}`:`${KO[S.ez-1]}: 값 없음`,tone:"sun"}],V:[[-250,-120,0],[250,120,190]]}; }},
        {n:"닮은 가족",k:"직접 해보기",h:"17족 할로젠은 닮았지만 조금씩 달라요",
         b:`<p>17족 <b>할로젠</b>은 바깥 전자가 모두 7개예요. 그래서 전자 하나를 받아 −1 이온이 되기 쉽고, 금속과 만나면 소금 같은 화합물을 만들어요.</p>`,
         c:S=>{ const h=HX[S.hx]; return ctl(picks("원소","hx",HX.map(x=>x[1]),S.hx))+`<p><b>${h[0]}</b>: ${h[2]}, 끓는점 ${h[3]} °C. ${h[4]}</p><p>아래로 갈수록 분자가 크고 무거워서 기체 → 액체 → 고체가 돼요.</p>`; },
         r:`반응성은 거꾸로 위로 갈수록 세요. 전자를 받을 자리가 핵에 가까워서 더 세게 당겨요. 분자끼리 당기는 힘은 3장에서 봐요.`,
         scene:S=>{ const C=[["rgba(245,238,160,.55)","rgba(235,225,120,.5)"],["rgba(200,230,120,.7)","rgba(165,205,80,.65)"],["#d0643a","#8f2f14"]], B=HX.map((h,i)=>{ const x=-240+i*160, on=i===S.hx, k=on?1.25:.9; return i===3?part("powderO","hx3",x,0,{c:"#4a2f5e",w:84*k,d:84*k,h:36*k}):part("flaskO","hx"+i,x,0,{c:C[i],v:i===2?.3:.97,w:80*k,d:70*k,h:110*k}); });
           return {B,L:[...B.map((b,i)=>under(b,`${HX[i][1]} ${HX[i][0]}`,{tone:i===S.hx?"sun":"mute"})),above(B[S.hx],HX[S.hx][2],{tone:"sun"})]}; }},
        {n:"금속의 경계",k:"직접 해보기",h:"3주기를 따라 금속에서 비금속으로",
         b:`<p>주기율표 왼쪽은 <b>금속</b>, 오른쪽 위는 <b>비금속</b>이에요. 그 경계에는 둘의 성질을 섞어 가진 <b>준금속</b>이 있어요. 3주기를 따라가 봐요.</p>`,
         c:S=>ctl(range("3주기 원소","p3",S.p3,0,7,1,SYM[10+S.p3],"Na","Ar"))+`<p><b>${KO[10+S.p3]}</b>(${P3[S.p3][0]}): ${P3[S.p3][1]}</p>`,
         r:`규소 같은 준금속은 전기가 통하는 정도를 조절하기 쉬워서 반도체 칩을 만들어요. 금속이 전기를 잘 통하는 까닭은 2장에서 봐요.`,
         scene:S=>{ const X=i=>-287+i*82, pads=[["metal",X(1),246,"steel","금속"],["semi",X(3),78,"sun","준금속"],["non",(X(4)+X(7))/2,328,"pad","비금속"]].map(([id,x,w,m,t])=>({...part("pad","pd"+id,x,0,{w,d:120,h:8,m}),t}));
           const O=[["ingotO",{el:"Al"}],["ingotO",{el:"Al"}],["ingotO",{el:"Al"}],["ingotO",{el:"Fe"}],["powderO",{c:"#c9442f"}],["powderO",{c:"#f0cf2e"}],["flaskO",{c:["rgba(200,230,120,.7)","rgba(165,205,80,.65)"],v:.97}],["flaskO",{c:["rgba(255,255,255,.25)","rgba(225,238,246,.3)"],v:.97}]];
           const B=O.map(([a,o],i)=>part(a,"p3"+i,X(i),0,{...o,w:66,d:a==="ingotO"?40:60,h:a==="flaskO"?96:a==="ingotO"?24:30,z:8}));
           return {B:[...pads,...B],L:[...pads.map(p=>under(p,p.t,{tone:"mute"})),above(B[S.p3],`${SYM[10+S.p3]} ${KO[10+S.p3]}`,{tone:"sun"})]}; }},
        {n:"빈칸 맞히기",k:"직접 해보기",h:"멘델레예프는 빈칸의 원소를 맞혔어요",
         b:`<p>멘델레예프는 1869년 주기율표에 <b>빈칸</b>을 남기고, 아직 못 찾은 원소의 성질을 이웃으로 미리 맞혔어요. 규소 아래 빈칸을 어림해 봐요.</p>`,
         c:S=>{ const e=est(S.mg); return ctl(picks("어떻게 어림할까요?","mg",["위아래 평균","네 이웃 평균","멘델레예프(1871)"],S.mg))+`<p>원자량 ${e[0].toFixed(1)}, 밀도 ${e[1].toFixed(2)} g/cm³로 어림했어요. 실제 저마늄은 <b>72.63, 5.32</b>예요. 원자량 차이는 ${(Math.abs(e[0]-GE[0])/GE[0]*100).toFixed(1)}%예요.</p>`; },
         r:`멘델레예프가 내놓은 값은 원자량 72, 밀도 5.5였어요. 15년 뒤 찾은 저마늄이 거의 그대로여서 사람들이 주기율표를 믿게 됐어요.`,
         scene:S=>{ const e=est(S.mg), used=S.mg===2?[]:S.mg?[0,1,2,3]:[0,1], B=MD.map(([s,m,,dx,dy],i)=>({id:"md"+s,x:dx*125-45,y:dy*125-45,z:0,w:90,d:90,h:30,top:`${s} ${m}`,ts:15,tone:used.includes(i)?"acc":""}));
           return {B:[...B,{id:"mdGe",x:-45,y:-45,z:0,w:90,d:90,h:44,top:"?",ts:26,face:e[0].toFixed(1),fs:14,tone:"sun"}],L:[],V:[[-180,-180,0],[180,180,0]]}; }},
        {n:"이온의 크기",k:"직접 해보기",h:"이온이 되면 크기가 달라져요",legend:"원자는 공유 결합 반지름, 이온은 결정 속 이온 반지름이에요. 공 크기는 반지름에 비례해요.",
         b:`<p>원자가 이온이 되면 크기가 바뀌어요. 전자를 잃은 <b>양이온</b>은 작아지고, 전자를 얻은 <b>음이온</b>은 커져요.</p>`,
         c:S=>{ if(S.io===6) return ctl(picks("원소","io",[...IO.map(i=>i[0]),"전자 10개 줄"],S.io))+`<p>다섯 이온 모두 전자가 <b>10개</b>예요. 양성자가 많을수록 같은 전자를 더 세게 당겨서 작아져요.</p>`;
           const [s,,a,b,q]=IO[S.io]; return ctl(picks("원소","io",[...IO.map(i=>i[0]),"전자 10개 줄"],S.io))+`<p>${a} pm → <b>${b} pm</b>. ${q>0?`바깥 껍질이 통째로 비어서 ${pct(1-b/a)} 작아졌어요.`:`전자가 늘어 서로 밀어내서 ${num1(b/a)}배로 커졌어요.`}</p>`; },
         r:`소금 결정 속에서 Cl⁻가 Na⁺보다 훨씬 큰 까닭이에요. 이온끼리 붙는 이야기는 2장에서 이어져요.`,
         scene:S=>{ if(S.io===6){ const B=ISO.map((j,i)=>{ const [s,,,b,q]=IO[j]; return ballP("ib"+i,s,-260+i*130,0,b,{q:qs(q)}); }); return {B,L:B.map((b,i)=>{ const [s,,,r]=IO[ISO[i]]; return (i%2?above:under)(b,`${s} ${r} pm`,{tone:"mute"}); })}; }
           const [s,,a,b,q]=IO[S.io], A=ballP("ia",s,-120,0,a), I=ballP("ib",s,120,0,b,{q:qs(q)}); return {B:[A,I],L:[under(A,`${s} 원자 ${a} pm`),under(I,`${s} 이온 ${b} pm`,{tone:"sun"})],W:[{...link(A,I),arrow:1,tone:"mute"}]}; }}
      ]};
  })();

  return [atom,shell,iso,trend];
})();
