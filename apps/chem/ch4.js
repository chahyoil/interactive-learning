"use strict";
/* ═════════ 4장 세고 재기 ═════════ */
const [FORMULA,SOLUTION,GAS]=(()=>{
  // 원자량(IUPAC 표준값을 소수 셋째 자리 안팎으로), 기체 상수
  const NA=6.02214076e23, RG=0.082057, RJ=8.314;
  const AW={H:1.008,He:4.0026,C:12.011,N:14.007,O:15.999,Na:22.990,Mg:24.305,Al:26.982,S:32.06,Cl:35.45,Ca:40.078,Fe:55.845,Cu:63.546,Au:196.97};
  const SUPC={"-":"⁻","+":"⁺","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"}, sup=s=>String(s).replace(/[-+0-9]/g,c=>SUPC[c]);
  const SUBC="₀₁₂₃₄₅₆₇₈₉", sub=n=>n===1?"":String(n).replace(/[0-9]/g,c=>SUBC[c]);
  const sci=(x,d=2)=>{ if(!x) return "0"; let e=Math.floor(Math.log10(Math.abs(x))), m=x/10**e; if(+m.toFixed(d)>=10){ m/=10; e++; } return `${m.toFixed(d)}×10${sup(e)}`; };
  const gcd=(a,b)=>b?gcd(b,a%b):a, mm=f=>f.reduce((a,[e,k])=>a+AW[e]*k,0), fmt=f=>f.map(([e,k])=>e+sub(k)).join("");
  const kor=v=>{ for(const [u,k] of [["경",1e16],["조",1e12],["억",1e8],["만",1e4]]) if(v>=k){ const x=v/k; return (x>=100?num(x):String(Math.round(x*10)/10))+u; } return num(v); };
  const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mixc=(a,b,t)=>"#"+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t).toString(16).padStart(2,"0")).join("");
  // 황산 구리 용액의 색: t=0 맹물, t=1 진한 파랑
  const blue=t=>{ t=Math.max(0,Math.min(1,t)); return [mixc("#e8f4fb","#6aaeea",t),mixc("#c4e2f5","#2a78cc",t),mixc("#a3cbe9","#1a5aa3",t)]; };
  const bounce=u=>{ const m=((u%2)+2)%2; return m>1?2-m:m; };
  const fx=v=>v.toFixed(1);

  /* ───── 새 부품 ───── */
  Object.assign(ART,{
    // 전자저울: text 눈금, n 접시 위 원자 수(el, r), pile 0~1 가루 더미(pc 색)
    chem4Scale(w,d,h,o){ const bh=h*.36, x=w/2, y=d/2, Rp=Math.min(w,d)*.4, pz=bh+h*.12, top=pz+4;
      let s=cube(0,0,0,w,d,bh,MAT.white)+onT(w*.07,d*.07,w*.86,d*.86,bh,"rgba(120,140,165,.16)");
      s+=onF(w*.1,bh*.2,w*.64,bh*.56,d,"#1f2a24",'class="k"')+word(o.text||"0.0000 g","F",w*.42,d,bh*.48,Math.min(bh*.4,w*.09),"#7dffa8",1);
      for(let i=0;i<2;i++) s+=onF(w*(.79+i*.09),bh*.36,w*.06,bh*.24,d,i?"#e8735f":"#93a3b6");
      s+=cyl(x,y,bh,Rp*.14,pz-bh,MAT.steel)+cyl(x,y,pz,Rp,4,MAT.steel);
      if(o.pile>0){ const [a,b]=P(x,y,top), r=Rp*.72, hh=5+o.pile*h*.34; s+=`<path d="M${fx(a-r*RX)} ${fx(b)}Q${fx(a-r*.5)} ${fx(b-hh*.75)} ${fx(a)} ${fx(b-hh)}Q${fx(a+r*.5)} ${fx(b-hh*.75)} ${fx(a+r*RX)} ${fx(b)}A${fx(r*RX)} ${fx(r*RY)} 0 0 1 ${fx(a-r*RX)} ${fx(b)}Z" style="fill:${o.pc||"#fff"}"/>`; }
      if(o.n){ const br=o.r||8, L=[]; let k=0, lay=0, i=0; while(i<o.n&&lay<9){ const lim=Math.max(br*1.3,Rp*.9-br-lay*br*1.15), rad=br*1.2*Math.sqrt(k); if(k>0&&rad>lim){ lay++; k=0; continue; } const t=k*2.39996+lay, px=x+Math.cos(t)*rad, py=y+Math.sin(t)*rad; L.push([lay*1e4+px+py,P(px,py,top+br*.9+lay*br*1.45)]); k++; i++; }
        L.sort((a,b)=>a[0]-b[0]).forEach(([,q])=>s+=ball(q[0],q[1],br,o.el||"C",{text:""})); }
      return s; },
    // 피스톤 달린 유리 통: v 0~1 기체 높이, n 알갱이(mix:[[원소,개수]]), t 시간, sp 빠르기, kg 추 수, lid 뚜껑, ghost 점선 높이(0~1)
    chem4Piston(w,d,h,o){ const x=w/2, y=d/2, Rr=w*.42, top=h*.64, gh=Math.max(22,top*Math.min(1,o.v??.5)), br=o.r||6.5, gl=o.lid?gh:h*.72;
      let s=cyl(x,y,0,Rr+7,6,MAT.navy);
      const kinds=[]; (o.mix||[[o.el||"N",o.n||0]]).forEach(([e,c])=>{ for(let i=0;i<c;i++) kinds.push(e); });
      const r=rng(o.seed||5), L=[], tt=(o.t||0)*(o.sp??1);
      kinds.forEach(e=>{ const p0=[r(),r(),r()], dv=[r()-.5,r()-.5,r()-.5], f=.6+r()*.8, u=p0.map((q,i)=>bounce(q+dv[i]*tt*f*1.6)), px=x+(u[0]*2-1)*Rr*.58, py=y+(u[1]*2-1)*Rr*.58, pz=6+br+u[2]*Math.max(0,gh-6-br*2); L.push([px+py,P(px,py,pz),e]); });
      L.sort((a,b)=>a[0]-b[0]).forEach(([,q,e])=>s+=ball(q[0],q[1],br,e,{text:""}));
      if(o.lid) s+=cyl(x,y,gh,Rr+3,8,MAT.navy);
      else { s+=cyl(x,y,gh,Rr-2,10,MAT.navy); const kg=o.kg||0; for(let i=0;i<kg;i++) s+=cyl(x,y,gh+10+i*12,Rr*.55,10,MAT.steel); if(!kg) s+=cyl(x,y,gh+10,Rr*.09,h*.1,MAT.steel); }
      if(o.ghost){ const [a,b]=P(x,y,top*o.ghost); s+=`<ellipse class="i" cx="${fx(a)}" cy="${fx(b)}" rx="${fx(Rr*RX)}" ry="${fx(Rr*RY)}" style="fill:none;stroke:var(--bad);stroke-width:2.6;stroke-dasharray:7 6"/>`; }
      return s+cyl(x,y,6,Rr,gl-6,["rgba(255,255,255,.14)","rgba(255,255,255,.12)","rgba(255,255,255,.14)"]); },
    // 유리 기구: kind "vol" 부피 플라스크(v 0~1, 1이 눈금, c 색, cap 마개) | "u" U자관(hl, hr 높이, cl, cr 색, n 녹은 알갱이, flow 화살표, tl, tr 글자)
    chem4Glass(w,d,h,o){ const [a,b]=P(w/2,d/2,0), ln='style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:2.2"', glass="rgba(255,255,255,.38)";
      if(o.kind==="u"){ const sp=w*.32, tw=24, top=b-h*.86, bot=b-tw-6, yl=bot-(bot-top-8)*(o.hl??.6), yr=bot-(bot-top-8)*(o.hr??.6);
        const half=(k,yy)=>{ const X0=a+k*sp-tw/2, X1=a+k*sp+tw/2; return k<0?`M${fx(X0)} ${fx(yy)}V${fx(bot+tw)}H${fx(a)}V${fx(bot)}H${fx(X1)}V${fx(yy)}Z`:`M${fx(X1)} ${fx(yy)}V${fx(bot+tw)}H${fx(a)}V${fx(bot)}H${fx(X0)}V${fx(yy)}Z`; };
        let s=`<path class="n" d="${half(-1,top)}" style="fill:${glass}"/><path class="n" d="${half(1,top)}" style="fill:${glass}"/><path class="n" d="${half(-1,yl)}" style="fill:${o.cl||"#bfe0f5"}"/><path class="n" d="${half(1,yr)}" style="fill:${o.cr||o.cl||"#bfe0f5"}"/>`;
        for(let i=0;i<(o.n||0);i++){ const u=((i*37+11)%100)/100, v=((i*61+7)%100)/100, low=i%3===2, px=low?a+9+u*(sp-tw/2-12):a+sp-tw/2+5+u*(tw-10), py=low?bot+5+v*(tw-10):yr+6+v*Math.max(2,bot-yr-4); s+=`<circle class="n" cx="${fx(px)}" cy="${fx(py)}" r="3.6" style="fill:var(--sun)"/>`; }
        s+=`<path class="i" d="M${fx(a-sp-tw/2)} ${fx(top)}V${fx(bot+tw)}H${fx(a+sp+tw/2)}V${fx(top)}M${fx(a-sp+tw/2)} ${fx(top)}V${fx(bot)}H${fx(a+sp-tw/2)}V${fx(top)}" ${ln}/><path class="i" d="M${fx(a)} ${fx(bot-6)}V${fx(bot+tw+6)}" style="stroke:#c96f3b;stroke-width:3.6;stroke-dasharray:4 3"/>`;
        if(o.flow) s+=`<path class="i" d="M${fx(a-30)} ${fx(bot+tw/2)}H${fx(a-8)}M${fx(a-15)} ${fx(bot+tw/2-6)}L${fx(a-7)} ${fx(bot+tw/2)}L${fx(a-15)} ${fx(bot+tw/2+6)}" style="fill:none;stroke:var(--acc-d);stroke-width:2.8"/>`;
        for(const [t,k] of [[o.tl,-1],[o.tr,1]]) if(t) s+=`<text class="w" x="${fx(a+k*sp)}" y="${fx(top-14)}" font-size="15" style="fill:#33414f">${esc(t)}</text>`;
        return s; }
      const Rb=w*.42, cy=b-Rb, nw=w*.1, nt=b-h, mk=b-h*.74, yj=cy-Math.sqrt(Rb*Rb-nw*nw), v=Math.max(0,Math.min(1,o.v||0)), c=o.c||blue(0), shape=`M${fx(a-nw)} ${fx(nt)}V${fx(yj)}A${fx(Rb)} ${fx(Rb)} 0 1 0 ${fx(a+nw)} ${fx(yj)}V${fx(nt)}`;
      let s=`<path d="${shape}Z" style="fill:${glass}"/>`;
      if(v>0){ if(v<=.8){ const yl=b-2*Rb*(v/.8), dy=yl-cy, hw=Math.sqrt(Math.max(0,Rb*Rb-dy*dy))-1.5; s+=`<path class="n" d="M${fx(a-hw)} ${fx(yl)}A${fx(Rb-1.5)} ${fx(Rb-1.5)} 0 ${yl<cy?1:0} 0 ${fx(a+hw)} ${fx(yl)}Z" style="fill:${c[1]}"/>`; }
        else { const yl=yj-(yj-mk)*((v-.8)/.2); s+=`<circle class="n" cx="${fx(a)}" cy="${fx(cy)}" r="${fx(Rb-1.5)}" style="fill:${c[1]}"/><rect class="n" x="${fx(a-nw+1.5)}" y="${fx(yl)}" width="${fx(2*nw-3)}" height="${fx(yj-yl+8)}" style="fill:${c[1]}"/><ellipse class="n" cx="${fx(a)}" cy="${fx(yl)}" rx="${fx(nw-1.5)}" ry="2.5" style="fill:${c[0]}"/>`; } }
      s+=`<path class="i" d="${shape}" ${ln}/><path class="i" d="M${fx(a-nw-5)} ${fx(mk)}H${fx(a+nw+5)}" style="stroke:var(--bad);stroke-width:2.4"/><ellipse cx="${fx(a)}" cy="${fx(nt)}" rx="${fx(nw+3)}" ry="${fx((nw+3)*.42)}" style="fill:rgba(255,255,255,.7)"/>`;
      if(o.cap) s+=`<rect x="${fx(a-nw-3)}" y="${fx(nt-16)}" width="${fx(2*nw+6)}" height="18" rx="4" style="fill:#5b6c8a"/>`;
      return s; }
  });
  Object.assign(SIZE,{chem4Scale:[160,130,100],chem4Piston:[150,150,250],chem4Glass:[100,90,190]});

  /* ═════ 알갱이를 세는 몰 (기존 레슨에 두 단계 더하기) ═════ */
  { const ONE=[["탄소","C"],["금","Au"]], reading=m=>m<1e-4?"0.0000 g":m<100?m.toFixed(4)+" g":m.toFixed(1)+" g";
    const PPL=[1,1e3,1e6,1e9,8e9], PN=["1명","1천 명","100만 명","10억 명","80억 명"], YR=365.25*86400, UNI=1.38e10, yrs=S=>NA/PPL[S.ppl]/YR;
    const need=M=>Math.ceil(Math.log10(1e-4*NA/M));
    more(KEEP["mole"],{init:{ae:0,pw:12,ppl:0},goals:[["원자 하나의 질량",0],["아보가드로 수의 크기",1]],steps:[
      {n:"원자 하나",k:"직접 해보기",h:"원자 하나는 얼마나 가벼울까요?",legend:"저울은 0.1 mg까지 읽는 실험실 저울이라고 봤어요. 접시 위 공은 개수를 줄여 그렸어요.",
       b:`<p>원자 하나의 질량은 <b>몰 질량 ÷ 6.022×10²³</b>이에요. 저울에 원자를 10배씩 더 올려 보세요.</p>`,
       c:S=>{ const [k,e]=ONE[S.ae], M=AW[e], m=10**S.pw*M/NA; return ctl(picks("원자","ae",ONE.map(o=>o[0]),S.ae)+range("올린 원자 수","pw",S.pw,0,24,1,`10${sup(S.pw)}개`,"1개","10²⁴개"))+`<p>원자 1개는 <b>${sci(M/NA)} g</b>, 10${sup(S.pw)}개면 ${sci(m)} g이에요. ${m<1e-4?`0.1 mg보다 가벼워서 저울은 아직 0이에요. 10${sup(need(M))}개쯤 모여야 숫자가 떠요.`:"이제야 저울이 읽어요."}</p>`; },
       r:`그래서 원자는 6.022×10²³개씩 묶어 g으로 세요.`,
       hud:S=>{ const M=AW[ONE[S.ae][1]], m=10**S.pw*M/NA; return [["원자 1개",sci(M/NA)+" g",0],["올린 원자",`10${sup(S.pw)}개`,0],["저울 눈금",reading(m),1]]; },
       scene:S=>{ const [k,e]=ONE[S.ae], M=AW[e], m=10**S.pw*M/NA, a=part("atomO","m7a",-210,0,{el:e,w:90,d:90,h:130}), sc=part("chem4Scale","m7s",100,0,{w:170,d:140,h:110,text:reading(m),n:1+Math.round(S.pw*1.4),el:e,r:8});
         return {B:[a,sc],L:[above(a,`1개 ${sci(M/NA)} g`,{tone:"mute"}),under(a,k+" 원자 하나"),above(sc,`10${sup(S.pw)}개`,{tone:"sun",dy:-64}),under(sc,"0.1 mg까지 재는 저울")]}; }},
      {n:"세어 보기",k:"직접 해보기",h:"1몰을 하나씩 세면 얼마나 걸릴까요?",legend:"막대 높이는 10배마다 한 칸씩 커지는 눈금이에요.",
       b:`<p>6.022×10²³이 얼마나 큰지 느껴 봐요. 사람들이 쉬지 않고 <b>1초에 하나씩</b> 원자를 센다고 해 봐요.</p>`,
       c:S=>{ const y=yrs(S); return ctl(range("함께 세는 사람","ppl",S.ppl,0,4,1,PN[S.ppl],"1명","80억 명"))+`<p>6.022×10²³ ÷ ${num(PPL[S.ppl])} = ${sci(NA/PPL[S.ppl])}초, 약 <b>${kor(y)} 년</b>이에요.</p><p>${y>UNI?`우주의 나이(약 138억 년)의 <b>${y/UNI>=100?kor(y/UNI):num1(y/UNI)}배</b>예요.`:`지구의 모든 사람이 함께 세어도 ${kor(y)} 년이 걸려요. 그래서 원자는 저울로 세요.`}</p>`; },
       r:`80억은 지금 세계 인구의 어림값이에요. 1몰은 사람이 셀 수 있는 수가 아니라, 무게로만 다룰 수 있는 수예요.`,
       hud:S=>[["세는 사람",PN[S.ppl],0],["걸리는 시간",kor(yrs(S))+" 년",1]],
       scene:S=>{ const y=yrs(S), c=part("crowd","m8c",-220,30,{n:[1,3,6,9,12][S.ppl],w:150,d:120}), b1=part("bar","m8a",60,0,{w:80,d:70,h:Math.log10(y)*10,m:"sun",grow:1}), b2=part("bar","m8b",210,0,{w:80,d:70,h:Math.log10(UNI)*10,m:"navy",grow:1,delay:80});
         return {B:[c,b1,b2],L:[under(c,PN[S.ppl]+"이 세기"),above(b1,kor(y)+" 년",{tone:"sun"}),above(b2,"우주 나이",{tone:"mute"})],V:[[60,0,170]]}; }}
    ]});
  }

  /* ═════ 식으로 쓰기 ═════ */
  const FORMULA=(()=>{
    const FM=[["H₂O","H2O",[["H",2],["O",1]]],["CO₂","CO2",[["C",1],["O",2]]],["NH₃","NH3",[["N",1],["H",3]]],["CH₄","CH4",[["C",1],["H",4]]],["C₂H₅OH","C2H5OH",[["C",2],["H",6],["O",1]]]];
    const CAT=[["Na⁺","Na",1,"나트륨"],["Mg²⁺","Mg",2,"마그네슘"],["Ca²⁺","Ca",2,"칼슘"],["Al³⁺","Al",3,"알루미늄"]], AN=[["Cl⁻","Cl",1],["O²⁻","O",2],["S²⁻","S",2],["N³⁻","N",3]];
    const pair=S=>{ const a=CAT[S.ca][2], c=AN[S.an][2], l=a*c/gcd(a,c), nc=l/a, na=l/c; return {a,c,nc,na,f:CAT[S.ca][1]+sub(nc)+AN[S.an][1]+sub(na)}; };
    const qs=n=>n===1?"+":n+"+", qa=n=>n===1?"−":n+"−";
    const SO3={a:[["S",0,0,0],["O",0,1.05,0],["O",.91,-.52,0],["O",-.91,-.52,0]],b:[[0,1,2],[0,2,2],[0,3,2]]};
    // [식, 이름, 0 이온 결정 / 1 분자, 풀이, 그림]
    const NM=[["NaCl","염화 나트륨",0,"Cl을 ‘염화’로 바꿔 먼저 읽고, Na를 ‘나트륨’으로 읽어요.",[["Cl","−","염화"],["Na","+","나트륨"]]],["CaCl₂","염화 칼슘",0,"이온 결정은 짝이 정해져 있어서 ‘이염화’라고 하지 않아요.",[["Cl","−","염화"],["Ca","2+","칼슘"],["Cl","−",""]]],["MgO","산화 마그네슘",0,"O는 ‘산화’로 바꿔 먼저 읽어요.",[["O","2−","산화"],["Mg","2+","마그네슘"]]],
      ["CO","일산화 탄소",1,"분자는 개수를 붙여요. 산소가 하나라 ‘일산화’예요.","CO"],["CO₂","이산화 탄소",1,"산소가 둘이라 ‘이산화’예요. CO와는 전혀 다른 물질이에요.","CO2"],["SO₃","삼산화 황",1,"산소 셋에 황 하나라 ‘삼산화 황’이에요.",SO3]];
    const PC=[["물",[["H",2],["O",1]]],["이산화 탄소",[["C",1],["O",2]]],["산화 철",[["Fe",2],["O",3]]],["포도당",[["C",6],["H",12],["O",6]]]], CM={H:"white",C:"navy",O:"bad",Fe:"card"};
    const share=f=>{ const M=mm(f), p=f.map(([e,k])=>AW[e]*k/M*100), c=p.map(Math.floor); let left=100-c.reduce((a,b)=>a+b,0); p.map((v,i)=>[v-c[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{ if(left>0){ c[i]++; left--; } }); return {M,p,c}; };
    const EMP=[["태운 마그네슘",[["Mg",60.3],["O",39.7]]],["붉은 녹",[["Fe",69.9],["O",30.1]]],["기름 성분",[["C",85.6],["H",14.4]]],["단 가루",[["C",40.0],["H",6.7],["O",53.3]]]];
    const emp=S=>{ const d=EMP[S.sm5][1], mol=d.map(([e,g])=>g/AW[e]), lo=Math.min(...mol), r=mol.map(v=>v/lo), x=r.map(v=>v*S.mul), ok=x.every(v=>Math.abs(v-Math.round(v))<.1), n=x.map(Math.round), g=n.reduce((a,b)=>gcd(a,b)); return {d,mol,r,x,ok,n,red:ok&&g>1,f:ok?fmt(d.map(([e],i)=>[e,n[i]/g])):""}; };
    const MF=[[30.03,"CH₂O","폼알데하이드"],[60.05,"C₂H₄O₂","아세트산"],[90.08,"C₃H₆O₃","젖산"],[180.16,"C₆H₁₂O₆","포도당"]], UNIT=mm([["C",1],["H",2],["O",1]]);
    const HY=[[5,"가열 전","#2f7fd8"],[3,"조금 가열","#86b8e6"],[1,"더 가열","#cfe2f2"],[0,"충분히 가열","#f2f4f6"]], CUS=mm([["Cu",1],["S",1],["O",4]]), W=mm([["H",2],["O",1]]), M0=2.50, NCU=M0/(CUS+5*W), hyd=S=>NCU*(CUS+HY[S.ht][0]*W);
    const row=(n,sp)=>seq(n,i=>(i-(n-1)/2)*sp);
    return {id:"formula",title:"식으로 쓰기",sub:"원소 기호와 작은 숫자로, 물질이 무엇으로 몇 개씩 이루어졌는지 적어요.",legend:"원자량은 IUPAC 표준값을 어림해 썼어요.",key:"화학식 분자식 실험식 이온 명명법 성분비 질량 백분율 수화물 황산 구리",
      init:()=>({step:0,fm:0,co:1,ca:0,an:0,nm:0,pc:0,sg4:100,sm5:0,mul:1,mf:0,ht:0}),
      goals:[["화학식 읽기",0],["이온 짝 맞추기",1],["이름 붙이는 규칙",2],["질량 백분율",3],["실험식 찾기",4],["분자식 찾기",5],["물을 품은 결정",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const f=FM[S.fm][2]; return [["분자",S.co+"개",0],["원자 모두",f.reduce((a,[,k])=>a+k,0)*S.co+"개",1]]; }
        if(s===1){ const p=pair(S); return [["양이온 전하",`+${p.a*p.nc}`,0],["음이온 전하",`−${p.c*p.na}`,0],["화학식",p.f,1]]; }
        if(s===2) return [["종류",NM[S.nm][2]?"분자":"이온 결정",0],["이름",NM[S.nm][1],1]];
        if(s===3){ const {M}=share(PC[S.pc][1]); return [["몰 질량",M.toFixed(2)+" g/몰",0],["시료",S.sg4+" g",1]]; }
        if(s===4){ const e=emp(S); return [["몰수 비",e.r.map(v=>v.toFixed(2)).join(" : "),0],["실험식",e.ok?e.f:"아직 몰라요",1]]; }
        if(s===5){ const [M,f]=MF[S.mf]; return [["잰 몰 질량",Math.round(M)+" g/몰",0],["CH₂O 묶음",Math.round(M/UNIT)+"개",0],["분자식",f,1]]; }
        const m=hyd(S); return [["남은 질량",m.toFixed(2)+" g",1],["빠진 물",(M0-m).toFixed(2)+" g",0]]; },
      steps:[
        {n:"식 읽기",k:"직접 해보기",h:"작은 숫자는 원자 수예요",
         b:`<p>H₂O의 작은 숫자 2는 <b>수소 원자 2개</b>예요. 숫자가 없으면 1개, 식 앞의 큰 숫자는 <b>분자 수</b>예요.</p>`,
         c:S=>{ const [t,,f]=FM[S.fm], tot=f.reduce((a,[,k])=>a+k,0)*S.co; return ctl(picks("분자","fm",FM.map(m=>m[0]),S.fm)+range("식 앞의 숫자","co",S.co,1,3,1,S.co+"",  "1","3"))+`<p><b>${S.co>1?S.co:""}${t}</b>: 분자 ${S.co}개, ${f.map(([e,k])=>`${e} ${k*S.co}개`).join(" · ")}, 모두 <b>${tot}개</b>예요.${S.fm===4?" (OH의 H까지 6개)":""}</p>`; },
         r:`원소 기호는 라틴어 이름에서 온 것이 많아 나트륨이 Na예요.`,
         scene:S=>{ const big=S.fm===4, xs=row(S.co,big?215:170), B=xs.map((x,i)=>part("molO","f1m"+i,x,0,{f:FM[S.fm][1],w:big?160:110,d:90,h:big?110:120,k:big?1.25:1.8,a:25,delay:i*80})); return {B,L:[above(B[0],`원자 ${FM[S.fm][2].reduce((a,[,k])=>a+k,0)*S.co}개`,{tone:"sun"}),under(B[B.length-1],(S.co>1?S.co:"")+FM[S.fm][0])],V:[[-260,0,0],[260,0,0]]}; }},
        {n:"이온 짝",k:"직접 해보기",h:"전하의 합이 0이 되게 짝지어요",
         b:`<p>소금 같은 이온 결정은 <b>양이온과 음이온의 전하 합이 0</b>이 되는 비율로 모여요. 두 이온을 골라 짝을 맞춰 보세요.</p>`,
         c:S=>{ const p=pair(S); return ctl(picks("양이온","ca",CAT.map(c=>c[0]),S.ca)+picks("음이온","an",AN.map(c=>c[0]),S.an))+`<p>(+${p.a}) × ${p.nc} + (−${p.c}) × ${p.na} = 0<br>그래서 화학식은 <b>${p.f}</b>예요. ${p.nc===1&&p.na===1?"전하 크기가 같아 하나씩 짝지어요.":"개수로 전하를 맞춰요."}</p>`; },
         r:`화학식은 개수의 비율만 알려 줘요. 실제 결정 속에는 이온이 셀 수 없이 많이 이 비율로 쌓여 있어요.`,
         scene:S=>{ const p=pair(S), cx=row(p.nc,120), ax=row(p.na,120), cs=cx.map((x,i)=>part("atomO","f2c"+i,x,-80,{el:CAT[S.ca][1],q:qs(p.a),delay:i*60})), as=ax.map((x,i)=>part("atomO","f2a"+i,x,80,{el:AN[S.an][1],q:qa(p.c),delay:i*60}));
           return {B:[...cs,...as],L:[above(cs[0],`양이온 +${p.a*p.nc}`,{tone:"sun",dy:-30}),under(as[as.length-1],`음이온 −${p.c*p.na}`)],V:[[-200,-120,0],[200,120,0]]}; }},
        {n:"이름 짓기",k:"직접 해보기",h:"우리말 이름은 뒤에서부터 읽어요",
         b:`<p>우리말 이름은 식의 <b>뒤쪽부터</b> 읽어요. NaCl은 ‘염화’ 나트륨이에요. 비금속끼리 만든 분자는 개수를 <b>일, 이, 삼</b>으로 붙여요.</p>`,
         c:S=>ctl(picks("화학식","nm",NM.map(n=>n[0]),S.nm))+`<p><b>${NM[S.nm][0]} → ${NM[S.nm][1]}</b></p><p>${NM[S.nm][3]}</p>`,
         r:`염소가 들어간 이온 화합물은 ‘염화’, 산소는 ‘산화’, 황은 ‘황화’로 시작해요. 이름만 봐도 무엇이 들었는지 알 수 있어요.`,
         scene:S=>{ const [,name,k,,g]=NM[S.nm]; let B, L;
           if(k){ const m=part("molO","f3m",0,0,{...(typeof g==="string"?{f:g}:{mol:g}),w:150,d:110,h:150,a:20}); B=[m]; L=[above(m,["산소 1개 → 일산화","산소 2개 → 이산화","산소 3개 → 삼산화"][S.nm-3],{tone:"sun"})]; }
           else { const xs=row(g.length,150); B=g.map(([e,q],i)=>part("atomO","f3a"+i,xs[i],0,{el:e,q,w:70,d:70,h:104})); L=g.map(([,,t],i)=>t&&above(B[i],t,{tone:i?"":"sun"})).filter(Boolean); }
           return {B,L:[...L,{id:"f3n",x:0,y:160,z:0,dy:0,text:name}],V:[[-220,0,0],[220,0,0]]}; }},
        {n:"성분비",k:"직접 해보기",h:"질량의 몇 %가 어느 원소일까요?",legend:"한 칸은 질량의 1%예요.",
         b:`<p>원자량 × 개수를 몰 질량으로 나누면 그 원소가 질량의 몇 %인지 나와요. 이것이 <b>질량 백분율</b>이에요.</p>`,
         c:S=>{ const f=PC[S.pc][1], {M,p}=share(f); return ctl(picks("물질","pc",PC.map(c=>c[0]),S.pc)+range("시료의 질량","sg4",S.sg4,10,200,10,S.sg4+" g","10 g","200 g"))+`<p>${f.map(([e,k],i)=>`${e} ${AW[e]}×${k} → <b>${p[i].toFixed(1)}%</b>`).join(" · ")} (÷ ${M.toFixed(2)})</p>`; },
         r:`물은 원자 수로는 수소가 많지만, 질량은 산소가 약 89%예요.`,
         scene:S=>{ const f=PC[S.pc][1], {p,c}=share(f), cells=[]; c.forEach((n,i)=>{ for(let j=0;j<n;j++) cells.push(f[i][0]); });
           const B=cells.map((e,i)=>part("bar","f4g"+i,-290+(i%10)*26,-120+Math.floor(i/10)*26,{w:21,d:21,h:10,m:CM[e]})), A=f.map(([e],i)=>part("atomO","f4e"+i,40+i*125,160,{el:e,w:56,d:56,h:84}));
           return {B:[...B,...A],L:A.map((a,i)=>under(a,`${f[i][0]} ${p[i].toFixed(1)}% · ${(S.sg4*p[i]/100).toFixed(1)} g`,{tone:i?"mute":"sun"})),V:[[-300,-130,0],[300,190,0]]}; }},
        {n:"실험식",k:"직접 해보기",h:"가장 간단한 정수비를 찾아요",
         b:`<p>시료 100 g 속 원소별 질량을 원자량으로 나눠 <b>몰수의 비</b>를 구해요. 정수비로 만들면 <b>실험식</b>이에요.</p>`,
         c:S=>{ const e=emp(S); return ctl(picks("시료","sm5",EMP.map(x=>x[0]),S.sm5)+range("곱할 수","mul",S.mul,1,4,1,"× "+S.mul,"× 1","× 4"))+`<p>${e.d.map(([el,g],i)=>`${el} ${g}÷${AW[el]} = ${e.mol[i].toFixed(2)} → <b>${e.x[i].toFixed(2)}</b>`).join("<br>")}<br>${!e.ok?"정수가 아닌 값이 있어요. 더 곱해 보세요.":e.red?`더 줄일 수 있어요. 가장 간단한 비는 <b>${e.f}</b>예요.`:`모두 정수예요. 실험식은 <b>${e.f}</b>예요.`}</p>`; },
         scene:S=>{ const e=emp(S), ys=row(e.d.length,120), B=[], L=[];
           e.d.forEach(([el],i)=>{ const v=e.x[i], full=Math.floor(v+.1), frac=v+.1-full>.2, n=Math.min(9,full+(frac?1:0)); seq(n,j=>B.push(part("atomO",`f5${el}${j}`,-240+j*62,ys[i],{el,w:50,d:50,h:70,dim:j>=full?[0]:undefined,delay:j*30}))); const last=B[B.length-1]; if(last) L.push(above(last,`${el} ${v.toFixed(2)}`,{tone:e.ok?"sun":"mute"})); });
           return {B,L,V:[[-280,-140,0],[300,140,0]]}; }},
        {n:"분자식",k:"직접 해보기",h:"실험식이 몇 번 들어 있을까요?",
         b:`<p>실험식이 CH₂O인 물질은 여럿이에요. 분자 하나의 몰 질량을 재면 실험식이 <b>몇 번 들어 있는지</b> 알 수 있어요. 그게 실제 <b>분자식</b>이에요.</p>`,
         c:S=>{ const [M,f,nm]=MF[S.mf], n=M/UNIT; return ctl(picks("재어 본 몰 질량","mf",MF.map(m=>Math.round(m[0])+" g/몰"),S.mf))+`<p>${M} ÷ ${UNIT.toFixed(2)} = <b>${n.toFixed(2)}</b><br>CH₂O × ${Math.round(n)} = <b>${f}</b> (${nm})</p>`; },
         r:`비율이 같아도 원자 수와 이어진 모양이 달라서 성질이 전혀 달라요. 식초의 신맛을 내는 것이 아세트산이에요.`,
         scene:S=>{ const n=Math.round(MF[S.mf][0]/UNIT), B=[], cols=Math.min(3,n), rows=Math.ceil(n/3);
           for(let j=0;j<n;j++){ const cx=(j%3-(cols-1)/2)*170, cy=(Math.floor(j/3)-(rows-1)/2)*150; [["C",0,0],["O",46,0],["H",-30,-36],["H",-30,36]].forEach(([e,dx,dy],i)=>B.push(part("atomO",`f6_${j}_${i}`,cx+dx,cy+dy,{el:e,w:38,d:38,h:56,delay:j*60}))); }
           return {B,L:[above(B[0],"CH₂O 묶음",{tone:"mute",dy:-34}),under(B[B.length-3],`× ${n} = ${MF[S.mf][1]}`,{tone:"sun"})],V:[[-240,-120,0],[240,120,0]]}; }},
        {n:"수화물",k:"직접 해보기",h:"결정 속에 물이 숨어 있어요",
         b:`<p>파란 황산 구리 결정은 <b>CuSO₄·5H₂O</b>로 써요. 결정 속에 물 분자가 끼어 있다는 뜻이에요. 2.50 g을 가열해서 물을 빼 보세요.</p>`,
         c:S=>{ const m=hyd(S), lost=M0-m; return ctl(range("가열한 정도","ht",S.ht,0,3,1,HY[S.ht][1],"가열 전","충분히"))+`<p>${M0.toFixed(2)} g → <b>${m.toFixed(2)} g</b>, 빠진 물 ${lost.toFixed(2)} g</p><p>${S.ht<3?"아직 물이 남았어요. 무게가 더 줄지 않을 때까지 가열해요.":`물 ${lost.toFixed(2)} ÷ ${W.toFixed(2)} = ${(lost/W).toFixed(4)}몰, CuSO₄ ${m.toFixed(2)} ÷ ${CUS.toFixed(1)} = ${(m/CUS).toFixed(4)}몰<br>→ <b>1 : ${((lost/W)/(m/CUS)).toFixed(1)}</b>`}</p>`; },
         r:`물이 빠진 하얀 가루는 물을 만나면 다시 파래져요. 그래서 물이 있는지 알아보는 데 써요.`,
         scene:S=>{ const m=hyd(S), [,nm,col]=HY[S.ht], bn=part("burnerO","f7b",-200,0,{off:!S.ht}), pw=part("powderO","f7p",-200,0,{z:130,c:col}), sc=part("chem4Scale","f7s",120,0,{w:170,d:140,h:110,text:m.toFixed(2)+" g",pile:.4,pc:col});
           return {B:[bn,pw,sc],L:[above(pw,nm,{tone:"sun"}),under(bn,"가열하기"),under(sc,"식힌 뒤 무게 재기")]}; }}
      ]};
  })();

  /* ═════ 진하기 ═════ */
  const SOLUTION=(()=>{
    const CU=mm([["Cu",1],["S",1],["O",4]])+5*mm([["H",2],["O",1]]), STOCK=.5;
    const STG=[["달기","저울에 황산 구리 6.24 g을 정확히 달아요. 0.100 mol/L 250 mL에 필요한 양이에요."],["녹이기","비커에 물을 조금 붓고 가루를 모두 녹여요."],["옮기기","부피 플라스크로 옮기고, 비커를 물로 헹궈 그 물도 함께 부어요."],["눈금까지","눈금선 가까이에서는 한 방울씩 채워요. 눈높이를 눈금에 맞춰요."],["섞기","마개를 닫고 여러 번 뒤집어 고르게 섞어요. 이제 정확히 0.100 mol/L예요."]];
    const SALT=[["설탕",1,342.30],["소금",2,58.44],["염화 칼슘",3,110.98]], fz=S=>{ const [,i,M]=SALT[S.salt], p=i*S.sg5/M; return {p,fp:-1.86*p,bp:100+.512*p}; };
    const osm=S=>2*S.os*RG*298.15;
    const IT=[["바닷물","소금",.6],["식초","아세트산",.8],["링거액","소금",.154],["피","포도당",.005]];
    return {id:"solution",title:"진하기",sub:"녹인 양과 부피로 진하기를 재고, 묽히고, 진하기가 바꾸는 일을 봐요.",legend:"원자량과 식으로 계산한 값이에요.",key:"몰 농도 퍼센트 ppm 묽히기 부피 플라스크 어는점 내림 끓는점 오름 삼투 용액",
      init:()=>({step:0,sc:.1,sv:500,wa:0,cube:5,dv:50,fv:250,ord:0,salt:1,sg5:50,air:-5,os:.15,it:0}),
      enter:S=>{ if(S.step===3) S.ord=0; },
      acts:{ord:S=>{ S.ord=(S.ord+1)%5; }},
      goals:[["필요한 양 셈하기",0],["%와 ppm",1],["묽히기",2],["정확히 만드는 순서",3],["어는점과 끓는점",4],["삼투",5],["진하기 감각",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const n=S.sc*S.sv/1000; return [["필요한 몰",n.toFixed(3)+"몰",0],["달 질량",(n*CU).toFixed(2)+" g",1]]; }
        if(s===1){ const g=3*S.cube, t=(S.wa?1e6:1e3)+g; return [["%",(g/t*100).toPrecision(2)+"%",0],["ppm",num(g/t*1e6)+" ppm",1]]; }
        if(s===2){ const n=STOCK*S.dv/1000; return [["옮긴 몰",n.toFixed(3)+"몰",0],["새 진하기",(n/(S.fv/1000)).toFixed(3)+" mol/L",1]]; }
        if(s===3) return [["순서",`${S.ord+1} / 5`,0],["지금",STG[S.ord][0],1]];
        if(s===4){ const z=fz(S); return [["어는점",z.fp.toFixed(1)+" °C",1],["끓는점",z.bp.toFixed(1)+" °C",0]]; }
        if(s===5) return [["삼투압",osm(S).toFixed(1)+"기압",1],["물기둥",num(osm(S)*10.33)+" m",0]];
        const [,,c]=IT[S.it]; return [["진하기",c+" mol/L",0],["물 분자",`${num(55.5/c)}개에 1개`,1]]; },
      steps:[
        {n:"몰 농도",k:"직접 해보기",h:"만들 진하기에서 거꾸로 셈해요",
         b:`<p>파란 황산 구리 용액을 만들어요. <b>진하기 × 부피</b>로 몰수를 셈하고, 몰 질량을 곱해 달 g을 구해요. 결정 속 물까지 쳐서 CuSO₄·5H₂O의 몰 질량을 써요.</p>`,
         c:S=>{ const n=S.sc*S.sv/1000; return ctl(range("만들 진하기","sc",S.sc,.05,.5,.05,S.sc.toFixed(2)+" mol/L","0.05","0.50")+range("만들 부피","sv",S.sv,100,1000,100,S.sv+" mL","100 mL","1 L"))+`<p>${S.sc.toFixed(2)} × ${(S.sv/1000).toFixed(1)} L = <b>${n.toFixed(3)}몰</b><br>× ${CU.toFixed(1)} g/몰 = <b>${(n*CU).toFixed(2)} g</b>을 달아요.</p>`; },
         r:`황산 구리는 먹거나 눈에 들어가면 해로워요. 실험실에서는 장갑과 보안경을 쓰고 다뤄요.`,
         scene:S=>{ const n=S.sc*S.sv/1000, g=n*CU, sc=part("chem4Scale","s1s",-170,0,{w:170,d:140,h:110,text:g.toFixed(2)+" g",pile:Math.min(1,g/125)*.9+.05,pc:"#2f7fd8"}), bk=part("beakerO","s1b",150,0,{w:130,d:130,h:150,v:S.sv/1000*.85,c:blue(S.sc/.5)});
           return {B:[sc,bk],L:[under(sc,"저울"),above(bk,`${S.sc.toFixed(2)} mol/L`,{tone:"sun"}),under(bk,`${S.sv} mL`)],W:[{...link(sc,bk),flow:go2(1.8,"acc",2)}]}; }},
        {n:"%와 ppm",k:"직접 해보기",h:"아주 적으면 ppm으로 세요",legend:"각설탕 하나를 3 g으로 쳤어요.",
         b:`<p>%는 100 g 속에 몇 g이 들었는지예요. 아주 적은 양은 100만 g 속 몇 g인지, <b>ppm</b>으로 적어요.</p>`,
         c:S=>{ const g=3*S.cube, t=(S.wa?1e6:1e3)+g; return ctl(picks("물","wa",["물 1 kg","물 1톤"],S.wa)+range("녹인 각설탕","cube",S.cube,1,20,1,S.cube+"개","1개","20개"))+`<p>${g} g ÷ ${num(t)} g<br>= <b>${(g/t*100).toPrecision(2)}%</b> = <b>${num(g/t*1e6)} ppm</b></p><p>${S.wa?"%로 적으면 0이 줄줄이 붙어요. ppm이 읽기 편해요.":"이 정도면 %로 적어도 읽기 편해요."}</p>`; },
         r:`바닷물 속 소금은 약 3.5%, 곧 35,000 ppm이에요.`,
         scene:S=>{ const t=S.wa?part("beakerO","s2t",-150,0,{w:230,d:230,h:190,v:.8}):part("beakerO","s2t",-150,0,{w:110,d:110,h:120,v:.75}), B=seq(S.cube,i=>part("bar","s2c"+i,130+(i%5)*30,-60+Math.floor(i/5)*30,{w:22,d:22,h:22,m:"white",delay:i*20}));
           return {B:[t,...B],L:[under(t,S.wa?"물 1톤":"물 1 kg"),under(B[B.length-1],`각설탕 ${S.cube}개 = ${3*S.cube} g`,{tone:"sun"})],V:[[-270,-120,0],[260,120,0]]}; }},
        {n:"묽히기",k:"직접 해보기",h:"물을 더해도 몰수는 그대로예요",
         b:`<p>진한 용액을 조금 덜어 물을 더하면 묽어져요. 들어 있는 <b>몰수는 그대로</b>라서 진하기 × 부피가 앞뒤로 같아요. C₁V₁ = C₂V₂예요.</p>`,
         c:S=>{ const c2=STOCK*S.dv/S.fv; return ctl(range("덜어 낼 0.50 mol/L 용액","dv",S.dv,10,100,10,S.dv+" mL","10 mL","100 mL")+range("물을 더해 만든 부피","fv",S.fv,100,500,50,S.fv+" mL","100 mL","500 mL"))+`<p>0.50 × ${S.dv} = ${c2.toFixed(3)} × ${S.fv}<br>새 진하기는 <b>${c2.toFixed(3)} mol/L</b>, ${num1(S.fv/S.dv)}배로 묽어졌어요.</p>`; },
         r:`실험실에서는 피펫으로 정확한 부피를 덜어 내요. 눈대중으로 부으면 진하기가 어긋나요.`,
         scene:S=>{ const c2=STOCK*S.dv/S.fv, a=part("beakerO","s3a",-200,0,{w:100,d:100,h:120,v:.7,c:blue(1)}), b=part("beakerO","s3b",140,0,{w:140,d:140,h:160,v:S.fv/500*.85,c:blue(c2/STOCK)});
           return {B:[a,b],L:[above(a,"0.50 mol/L",{tone:"mute"}),under(a,`${S.dv} mL 덜어 내기`),above(b,`${c2.toFixed(3)} mol/L`,{tone:"sun"}),under(b,`물을 더해 ${S.fv} mL`)],W:[{...link(a,b),flow:go2(1.6,"acc",2)}]}; }},
        {n:"만드는 순서",k:"직접 해보기",h:"부피 플라스크로 눈금까지 채워요",
         b:`<p>정확한 몰 농도를 만들 때는 <b>부피 플라스크</b>를 써요. 목에 그은 눈금선까지 채우면 정해진 부피가 돼요. 순서대로 눌러 보세요.</p>`,
         c:S=>ctl(act("ord",S.ord<4?`다음: ${STG[S.ord+1][0]}`:"처음부터"))+`<p><b>${S.ord+1}. ${STG[S.ord][0]}</b><br>${STG[S.ord][1]}</p>`,
         r:`가루를 물 250 mL에 그냥 녹이면 용액이 250 mL에서 조금 벗어나요. 그래서 다 녹인 뒤 눈금까지 채워요.`,
         scene:S=>{ const o=S.ord, sc=part("chem4Scale","s4s",-270,0,{w:150,d:120,h:100,text:o?"0.00 g":"6.24 g",pile:o?0:.35,pc:"#2f7fd8"}), bk=part("beakerO","s4b",-30,0,{w:100,d:100,h:110,v:o===1?.35:o>1?.04:0,c:blue(.8)}), fl=part("chem4Glass","s4f",200,0,{kind:"vol",w:110,d:100,h:210,v:[0,0,.55,1,1][o],c:blue(.2),cap:o===4});
           const on=[sc,bk,fl,fl,fl][o]; return {B:[sc,bk,fl],L:[above(on,STG[o][0],{tone:"sun",dy:-30}),under(sc,"저울"),under(bk,"비커"),under(fl,"250 mL 부피 플라스크")],W:[{...link(sc,bk),flow:o===1?go2(1.4,"acc",2):null},{...link(bk,fl),flow:o===2?go2(1.4,"acc",2):null}]}; }},
        {n:"어는점",k:"직접 해보기",h:"소금 뿌린 길이 덜 어는 까닭",legend:"묽은 용액에서 맞는 식으로 어림했어요. 진할수록 실제와 조금 달라져요.",
         b:`<p>물에 무언가 녹으면 얼기 어려워져요. 물 1 kg에 녹은 <b>알갱이 몰수 × 1.86 °C</b>만큼 어는점이 내려가요.</p>`,
         c:S=>{ const [,i,M]=SALT[S.salt], z=fz(S), cold=S.air<=z.fp; return ctl(picks("뿌릴 것","salt",SALT.map(s=>s[0]),S.salt)+range("물 1 kg에 녹인 양","sg5",S.sg5,0,100,5,S.sg5+" g","0 g","100 g")+range("바깥 온도","air",S.air,-10,0,1,S.air+" °C","−10 °C","0 °C"))+`<p>${S.sg5} ÷ ${M} × ${i}${S.salt?`(이온 ${i}개)`:""} = 알갱이 ${z.p.toFixed(2)}몰<br>어는점 <b>${z.fp.toFixed(1)} °C</b>. ${cold?"바깥이 어는점 이하라서 얼어요.":"바깥이 어는점보다 따뜻해서 녹아요."}</p>`; },
         scene:S=>{ const z=fz(S), cold=S.air<=z.fp, rd=part("pad","s5r",-60,0,{w:320,d:200,h:10,m:"navy"}), ice=[-1,0,1].map(i=>part("bar","s5i"+i,-60+i*95,i*30,{z:10,w:70,d:56,h:cold?14:3,m:cold?"white":"acc"})), pw=S.sg5?[part("powderO","s5p",-150,70,{z:10,w:30+S.sg5*.4,d:30+S.sg5*.4,h:10+S.sg5*.12})]:[], th=part("thermoO","s5t",240,0,{v:(S.air+20)/30,c:"var(--acc)"});
           return {B:[rd,...ice,...pw,th],L:[above(ice[1],cold?"얼음":"녹은 물",{tone:cold?"mute":"sun"}),under(rd,`어는점 ${z.fp.toFixed(1)} °C`,{tone:"sun"}),under(th,`바깥 ${S.air} °C`)]}; }},
        {n:"삼투",k:"직접 해보기",h:"물은 진한 쪽으로 건너가요",legend:"π = iCRT로 25 °C에서 계산했어요. 그림의 높이 차는 줄여서 그렸어요.",
         b:`<p>물만 지나가는 얇은 막을 사이에 두면, 물이 <b>진한 쪽으로</b> 옮겨 가요. 이걸 <b>삼투</b>라고 해요. 오른쪽 소금물을 진하게 해 보세요.</p>`,
         c:S=>{ const p=osm(S); return ctl(range("오른쪽 소금물 진하기","os",S.os,0,.3,.05,S.os.toFixed(2)+" mol/L","맹물","0.30"))+(S.os?`<p>2 × ${S.os.toFixed(2)} × 0.0821 × 298 K = <b>${p.toFixed(1)}기압</b><br>이 압력을 물기둥으로 막으려면 약 ${num(p*10.33)} m가 필요해요.</p>`:"<p>양쪽이 같아서 막을 건너는 물의 양이 서로 같아요. 높이 차가 없어요.</p>"); },
         r:`배추를 소금에 절이면 세포 속 물이 빠져나와 숨이 죽어요. 링거액을 피와 진하기가 비슷한 0.9% 소금물로 만드는 것도 이 때문이에요.`,
         scene:S=>{ const k=S.os/.3*.32, u=part("chem4Glass","s6u",-20,0,{kind:"u",w:280,d:60,h:200,hl:.55-k/2,hr:.55+k/2,cl:"#cfe8f7",cr:blue(.25)[1],n:Math.round(S.os*80),flow:S.os>0,tl:"맹물",tr:"소금물"});
           return {B:[u],L:[under(u,"가운데 막은 물만 지나가요"),{id:"s6p",x:230,y:-60,z:120,dy:0,text:`${osm(S).toFixed(1)}기압`,tone:"sun"}]}; }},
        {n:"진하기 감각",k:"직접 해보기",h:"물 분자 몇 개에 하나꼴일까요?",legend:"흔히 알려진 값을 어림해 쓴 숫자예요. 막대 높이는 10배마다 한 칸씩 커져요.",
         b:`<p>물 1 L에는 물 분자가 약 <b>55.5몰</b> 있어요. 그래서 몰 농도로 ‘물 분자 몇 개에 하나꼴’인지 셈할 수 있어요.</p>`,
         c:S=>{ const [nm,so,c]=IT[S.it]; return ctl(picks("무엇을 볼까요?","it",IT.map(x=>x[0]),S.it))+`<p>${nm}의 ${so}: 약 ${c} mol/L<br>55.5 ÷ ${c} = 물 분자 약 <b>${num(55.5/c)}개</b>에 1개꼴이에요.</p>`; },
         r:`진해 보이는 바닷물도 알갱이 수로는 거의 물이에요. 진하기를 말할 때는 무엇에 견준 값인지 꼭 확인해요.`,
         scene:S=>{ const B=IT.map(([,,c],i)=>part("bar","s7b"+i,-225+i*150,0,{w:80,d:70,h:(Math.log10(c)+3)*55,m:i===S.it?"sun":"acc",grow:1,delay:i*50}));
           return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${IT[i][0]} ${IT[i][2]}`,{tone:i===S.it?"sun":"mute"})),V:[[0,0,170]]}; }}
      ]};
  })();

  /* ═════ 기체 세기 ═════ */
  const GAS=(()=>{
    const G=[["수소","H₂","H",2.016,"#8fa3b8"],["헬륨","He","He",4.003,"#93dbe8"],["질소","N₂","N",28.014,"#4a72dd"],["산소","O₂","O",31.998,"#e0493a"],["이산화 탄소","CO₂","C",44.009,"#58616d"]], AIR=28.96, V25=RG*298.15;
    const spd=M=>Math.sqrt(3*RJ*298.15/(M/1000)), vol2=S=>RG*(S.gt2+273.15)/S.pp, ball2=S=>2*(S.bt+273.15)/298.15;
    const VDW=[["헬륨","He",.0341,.0238],["질소","N",1.35,.0387],["이산화 탄소","C",3.59,.0427]], PS=[1,10,50,100,200,300], T7=323.15;
    const z7=memo((g,P)=>{ const [,,a,b]=VDW[g], RT=RG*T7, fn=V=>(P+a/(V*V))*(V-b)-RT; let lo=b*1.0001, hi=4*RT/P+4*b; for(let i=0;i<200;i++){ const m=(lo+hi)/2; if(fn(m)>0) hi=m; else lo=m; } return P*(lo+hi)/2/RT; });
    const lv=v=>v<1?Math.round(v*1000)+" mL":v.toFixed(1)+" L";
    const feel=M=>M<20?"공기보다 훨씬 가벼워서 풍선에 넣으면 떠올라요.":M<35?"공기와 무게가 비슷해서 잘 섞여요.":"공기보다 무거워서 낮은 곳에 고이기 쉬워요.";
    const play=()=>playBtn("move","알갱이 움직이기",16);
    return {id:"gas",title:"기체 세기",sub:"기체는 알갱이 사이가 멀어서, 종류가 달라도 같은 식으로 셀 수 있어요.",legend:"PV = nRT로 계산한 값이에요. 알갱이 움직임은 설명용 그림이에요.",key:"아보가드로 법칙 이상 기체 PV=nRT 샤를 법칙 보일 법칙 부분 압력 기체 분자 운동 판데르발스",
      init:()=>({step:0,ga:0,pp:1,gt2:25,bt:25,nN:.8,nO:.2,br:.5,g6:0,g7:2,p7:3,gt:0}),
      enter:S=>{ S.gt=0; },
      acts:{move:(S,dt=.016)=>{ S.gt+=dt; return true; }},
      goals:[["같은 부피, 같은 수",0],["이상 기체 식",1],["온도와 부피",2],["부분 압력",3],["숨 속 분자 수",4],["가벼운 기체가 빨라요",5],["실제 기체",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const M=G[S.ga][3]; return [["1몰의 부피","24.5 L",0],["1몰의 질량",M+" g",1],["1 L의 질량",(M/V25).toFixed(2)+" g",0]]; }
        if(s===1) return [["압력",S.pp+"기압",0],["온도",(S.gt2+273.15).toFixed(0)+" K",0],["부피",vol2(S).toFixed(1)+" L",1]];
        if(s===2) return [["온도",(S.bt+273.15).toFixed(0)+" K",0],["부피",ball2(S).toFixed(2)+" L",1]];
        if(s===3){ const k=V25/24.5; return [["질소 몫",(S.nN*k).toFixed(2)+"기압",0],["산소 몫",(S.nO*k).toFixed(2)+"기압",0],["전체",((S.nN+S.nO)*k).toFixed(2)+"기압",1]]; }
        if(s===4){ const n=S.br/(RG*310.15); return [["몰수",n.toFixed(3)+"몰",0],["분자 수",sci(n*NA)+"개",1]]; }
        if(s===5) return [["평균 빠르기",num(spd(G[S.g6][3]))+" m/s",1],["질소",num(spd(28.014))+" m/s",0]];
        return [["압력",PS[S.p7]+"기압",0],["Z = PV/nRT",z7(S.g7,PS[S.p7]).toFixed(2),1]]; },
      steps:[
        {n:"같은 부피",k:"직접 해보기",h:"같은 부피에는 같은 수의 알갱이",legend:"25 °C, 1기압에서 1몰을 24.5 L로 계산했어요.",
         b:`<p>온도와 압력이 같으면 같은 부피의 기체에는 종류와 상관없이 <b>같은 수의 알갱이</b>가 들어 있어요. 25 °C, 1기압에서 1몰은 약 24.5 L예요.</p>`,
         c:S=>{ const [nm,f,,M]=G[S.ga], d=M/V25; return ctl(picks("기체","ga",G.map(g=>g[0]),S.ga))+`<p>24.5 L 풍선 속 ${nm} 알갱이는 6.022×10²³개, 무게는 <b>${M} g</b>이에요.</p><p>1 L에 ${d.toFixed(2)} g이라 공기(${(AIR/V25).toFixed(2)} g)보다 ${d<AIR/V25?"가벼워요":"무거워요"}.</p>`; },
         r:`아보가드로가 1811년에 처음 이렇게 생각했어요. 덕분에 기체는 부피만 재도 알갱이 수의 비를 알 수 있어요.`,
         scene:S=>{ const [nm,f,,M,col]=G[S.ga], a=part("balloonO","g1a",-150,0,{w:110,d:90,h:200,c:"#a9b4c0",text:"공기"}), b=part("balloonO","g1b",140,0,{w:110,d:90,h:200,c:col,text:f});
           return {B:[a,b],L:[above(a,`${AIR} g`,{tone:"mute"}),under(a,"공기 24.5 L"),above(b,`${M} g`,{tone:"sun"}),under(b,`${nm} 24.5 L`)]}; }},
        {n:"PV = nRT",k:"직접 해보기",h:"압력, 부피, 온도를 한 식에",legend:"기체 1몰이에요. 추 하나를 1기압으로 쳤어요.",
         b:`<p>압력 P, 부피 V, 몰수 n, 절대 온도 T는 <b>PV = nRT</b> 한 식으로 이어져요. R은 0.0821이에요.</p>`,
         c:S=>ctl(range("누르는 압력","pp",S.pp,1,4,1,S.pp+"기압","1기압","4기압")+range("온도","gt2",S.gt2,0,200,25,S.gt2+" °C","0 °C","200 °C")+play())+`<p>V = 1 × 0.0821 × ${(S.gt2+273.15).toFixed(0)} ÷ ${S.pp} = <b>${vol2(S).toFixed(1)} L</b></p><p>압력이 2배면 부피는 반이 돼요.</p>`,
         r:`온도는 꼭 절대 온도(K)로 넣어요. °C에 273을 더하면 돼요.`,
         scene:S=>{ const V=vol2(S), pi=part("chem4Piston","g2p",-60,0,{v:V/39,n:24,t:S.gt,sp:Math.sqrt((S.gt2+273.15)/298),kg:S.pp,mix:[["N",24]]}), th=part("thermoO","g2t",190,0,{v:S.gt2/200});
           return {B:[pi,th],L:[above(pi,`${V.toFixed(1)} L`,{tone:"sun",dy:-20}),under(pi,`추 ${S.pp}개 = ${S.pp}기압`),under(th,`${S.gt2} °C`)],V:[[-60,0,260]]}; }},
        {n:"풍선과 온도",k:"직접 해보기",h:"식히면 줄고 데우면 커져요",legend:"압력이 1기압으로 같다고 보고 계산했어요.",
         b:`<p>압력이 같을 때 기체의 부피는 <b>절대 온도</b>(K)에 비례해요. 0 °C는 273 K예요. 25 °C에서 2 L인 풍선을 데우거나 식혀 보세요.</p>`,
         c:S=>ctl(range("온도","bt",S.bt,-100,100,25,S.bt+" °C","−100 °C","100 °C"))+`<p>2 L × ${(S.bt+273.15).toFixed(0)} ÷ 298 = <b>${ball2(S).toFixed(2)} L</b></p><p>막대를 왼쪽으로 이어 가면 −273 °C에서 부피가 0이 돼요. 그래서 이 온도를 <b>0 K</b>로 정했어요.</p>`,
         r:`겨울에 밖에 둔 공이 말랑해지는 것도 같은 까닭이에요. 아주 차가워지면 실제 기체는 액체가 되어 이 직선을 벗어나요.`,
         scene:S=>{ const V=ball2(S), th=part("thermoO","g3t",-260,0,{v:(S.bt+100)/200}), bl=part("balloonO","g3b",-90,0,{w:110,d:90,h:200,s:V/2,c:"var(--acc)"}), TS=[-100,-50,0,50,100], k=TS.reduce((a,t,i)=>Math.abs(t-S.bt)<Math.abs(TS[a]-S.bt)?i:a,0), B=TS.map((t,i)=>part("bar","g3c"+i,110+i*50,0,{w:36,d:40,h:2*(t+273.15)/298.15*60,m:i===k?"sun":"steel",grow:1,delay:i*40}));
           return {B:[th,bl,...B],L:[under(th,`${S.bt} °C`),above(bl,`${V.toFixed(2)} L`,{tone:"sun",dy:-10}),above(B[k],`${TS[k]} °C`,{tone:"sun"}),under(B[2],"온도별 부피")],V:[[300,0,0]]}; }},
        {n:"섞인 기체",k:"직접 해보기",h:"압력도 몰수만큼 나눠 가져요",legend:"24.5 L 통, 25 °C에서 PV = nRT로 계산했어요.",
         b:`<p>섞인 기체는 저마다 혼자 있을 때처럼 압력을 내요. 이 몫이 <b>부분 압력</b>이고, 몰수의 비와 같아요.</p>`,
         c:S=>{ const k=V25/24.5, t=S.nN+S.nO; return ctl(range("질소","nN",S.nN,.1,1,.1,S.nN.toFixed(1)+"몰","0.1몰","1몰")+range("산소","nO",S.nO,.1,1,.1,S.nO.toFixed(1)+"몰","0.1몰","1몰")+play())+`<p>질소 ${(S.nN*k).toFixed(2)} + 산소 ${(S.nO*k).toFixed(2)} = 전체 <b>${(t*k).toFixed(2)}기압</b><br>산소의 몫은 ${S.nO.toFixed(1)} ÷ ${t.toFixed(1)} = <b>${Math.round(S.nO/t*100)}%</b>예요.</p>`; },
         r:`잠수할 때는 깊을수록 들이쉬는 공기의 압력이 커져서, 산소의 부분 압력도 함께 커져요.`,
         scene:S=>{ const k=V25/24.5, a=Math.round(S.nN*16), b=Math.round(S.nO*16), pi=part("chem4Piston","g4p",-150,0,{v:.95,lid:1,mix:[["N",a],["O",b]],t:S.gt,seed:9}), bN=part("bar","g4n",100,0,{w:70,d:60,h:8+S.nN*k*130,m:"acc",grow:1}), bO=part("bar","g4o",240,0,{w:70,d:60,h:8+S.nO*k*130,m:"bad",grow:1,delay:60});
           return {B:[pi,bN,bO],L:[under(pi,`전체 ${((S.nN+S.nO)*k).toFixed(2)}기압`),above(bN,`질소 ${(S.nN*k).toFixed(2)}`,{tone:"mute"}),above(bO,`산소 ${(S.nO*k).toFixed(2)}`,{tone:"sun"})],V:[[240,0,150]]}; }},
        {n:"숨 한 번",k:"직접 해보기",h:"한 번 들이쉰 숨에 분자가 몇 개?",legend:"몸속 37 °C, 1기압으로 계산했어요.",
         b:`<p>조용히 쉬는 숨 한 번은 약 0.5 L예요. 몸속 온도와 압력을 넣어 <b>n = PV ÷ RT</b>로 몰수를 구하고, 6.022×10²³을 곱해요.</p>`,
         c:S=>{ const n=S.br/(RG*310.15); return ctl(range("숨의 양","br",S.br,.5,3,.5,S.br.toFixed(1)+" L","0.5 L","3 L"))+`<p>${S.br.toFixed(1)} ÷ (0.0821 × 310) = ${n.toFixed(4)}몰<br>× 6.022×10²³ = <b>${sci(n*NA)}개</b></p>`; },
         r:`대기 전체의 분자는 약 1×10⁴⁴개예요. 고르게 섞였다고 보면, 오래전 누군가 내쉰 숨의 분자가 지금 내 숨에도 한 개쯤 들어 있어요.`,
         scene:S=>{ const n=S.br/(RG*310.15), me=part("person","g5m",-230,0,{w:56,d:56,h:120,m:"acc"}), bl=part("balloonO","g5b",-30,0,{w:110,d:90,h:190,s:S.br/1.5,c:"#bfe0f5",text:S.br.toFixed(1)+" L",fs:15}), m1=part("molO","g5n",170,-80,{f:"N2",w:80,d:60,h:100}), m2=part("molO","g5o",230,80,{f:"O2",w:80,d:60,h:100});
           return {B:[me,bl,m1,m2],L:[under(me,"숨 한 번"),above(bl,`${sci(n*NA)}개`,{tone:"sun",dy:-10}),above(m1,"질소 N₂",{tone:"mute"}),under(m2,"산소 O₂")]}; }},
        {n:"빠르기",k:"직접 해보기",h:"가벼운 알갱이일수록 빨라요",legend:"25 °C에서 √(3RT/M)로 계산한 평균 빠르기예요. 알갱이 움직임은 빠르기 비율만 맞춘 그림이에요.",
         b:`<p>같은 온도에서는 알갱이의 평균 운동 에너지가 같아요. 그래서 <b>가벼운 알갱이가 더 빨리</b> 움직여요.</p>`,
         c:S=>{ const [nm,,,M]=G[S.g6]; return ctl(picks("기체","g6",G.map(g=>g[1]),S.g6)+GAP+play())+`<p>√(3 × 8.314 × 298 ÷ ${(M/1000).toFixed(4)}) ≈ <b>${num(spd(M))} m/s</b></p><p>${nm}: ${feel(M)}</p>`; },
         r:`그래도 냄새는 천천히 퍼져요. 공기 알갱이와 1초에 수십억 번 부딪히며 지그재그로 가요.`,
         scene:S=>{ const [nm,f,e,M]=G[S.g6], a=part("chem4Piston","g6a",-150,0,{v:.8,lid:1,n:14,el:e,t:S.gt,sp:spd(M)/500,seed:3}), b=part("chem4Piston","g6b",150,0,{v:.8,lid:1,n:14,el:"N",t:S.gt,sp:spd(28.014)/500,seed:3});
           return {B:[a,b],L:[above(a,`${num(spd(M))} m/s`,{tone:"sun"}),under(a,`${nm} ${f}`),above(b,`${num(spd(28.014))} m/s`,{tone:"mute"}),under(b,"견줄 질소 N₂")]}; }},
        {n:"실제 기체",k:"직접 해보기",h:"세게 누르면 식에서 벗어나요",legend:"50 °C, 1몰에서 판데르발스 식으로 어림했어요. 점선은 이상 기체의 부피예요.",
         b:`<p>이상 기체 식은 알갱이의 크기와 당기는 힘을 무시해요. 세게 눌러 알갱이가 가까워지면 <b>실제 부피가 식과 달라져요</b>.</p>`,
         c:S=>{ const P=PS[S.p7], Z=z7(S.g7,P), Vi=RG*T7/P; return ctl(picks("기체","g7",VDW.map(g=>g[0]),S.g7)+range("압력","p7",S.p7,0,5,1,P+"기압","1기압","300기압"))+`<p>이상 기체라면 ${lv(Vi)}, 실제로는 약 <b>${lv(Vi*Z)}</b>, Z = ${Z.toFixed(2)}<br>${Z<.95?"서로 당기는 힘 때문에 식보다 작아졌어요.":Z>1.05?"알갱이 자체의 크기 때문에 식보다 커졌어요.":"거의 식대로예요."}</p>`; },
         r:`이산화 탄소 소화기 속에는 세게 눌러 액체가 된 이산화 탄소가 들어 있어요.`,
         scene:S=>{ const Z=z7(S.g7,PS[S.p7]), [nm,e]=VDW[S.g7], pi=part("chem4Piston","g7p",-170,0,{v:.55*Z,ghost:.55,n:20,el:e,t:S.gt,sp:.6,seed:7}), B=PS.map((P,i)=>part("bar","g7z"+i,60+i*48,0,{w:34,d:40,h:z7(S.g7,P)*100,m:i===S.p7?"sun":Math.abs(z7(S.g7,P)-1)<.05?"steel":"acc",grow:1,delay:i*40}));
           return {B:[pi,...B],L:[above(pi,`Z = ${Z.toFixed(2)}`,{tone:"sun",dy:-20}),under(pi,`${nm} ${PS[S.p7]}기압`),above(B[S.p7],`${PS[S.p7]}기압`,{tone:"sun"}),under(B[0],"압력별 Z")],V:[[320,0,0]]}; }}
      ]};
  })();

  return [FORMULA,SOLUTION,GAS];
})();
