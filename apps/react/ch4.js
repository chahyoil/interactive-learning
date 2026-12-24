"use strict";
/* ═════════ 4장 산, 염기 그리고 전자 ═════════ */

{ // ───── 새 부품 세 가지: 비커와 플라스크, 뷰렛 받침대, 전지
  const q=v=>v.toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  const rgbA=(c,k=0,a=.82)=>`rgba(${c.map(v=>Math.round(k>=0?v+(255-v)*k:v*(1+k))).join(",")},${a})`;
  const sh=(c,k)=>`rgb(${hex(c).map(v=>Math.round(k>=0?v+(255-v)*k:v*(1+k))).join(",")})`;
  const MM=c=>[sh(c,.28),c,sh(c,-.22)];
  const METAL={Zn:"#a9b4c6",Cu:"#d2773d",Ag:"#dde2ea",Fe:"#68717e",Mg:"#c9cdd3",Ni:"#b2b9c3",C:"#3a3d45",Au:"#e4b53a"};
  // 보편 지시약 색: pH 0(빨강)에서 13(보라)까지
  const STOP=[[0,"#e8483f"],[2,"#ee6b3a"],[4,"#f3a53a"],[5.5,"#f3d94a"],[7,"#79c97e"],[8.5,"#4b9de0"],[10.5,"#5b6fd6"],[13,"#8452c8"]];
  const phRgb=p=>{ let i=0; while(i<STOP.length-2&&p>STOP[i+1][0]) i++; const [a,A]=STOP[i],[b,B]=STOP[i+1], t=clamp((p-a)/(b-a),0,1), x=hex(A), y=hex(B); return x.map((v,k)=>Math.round(v+(y[k]-v)*t)); };
  // 이온 알갱이: 0 H⁺, 1 OH⁻, 2 중성 분자, 3 A⁻, 4 Cu²⁺, 5 Zn²⁺, 6 Ag⁺, 7 양이온(Na⁺ K⁺), 8 음이온
  const DOT=["#e8574a","#3d7fe0","#a3adbb","#47a56a","#d9822b","#8d9bb4","#c8d0da","#e6b93a","#8a63c9"], SIGN=["+","-","","-","+","+","+","+","-"];
  // 윗면이 타원인 기둥(옆면 하나와 윗면)
  const fr=(x,y,z,r0,r1,hh,side,top,ex="")=>{ const [a,b]=P(x,y,z), x0=r0*RX, y0=r0*RY, x1=r1*RX, y1=r1*RY;
    return `<path d="M${q(a-x0)} ${q(b)}A${q(x0)} ${q(y0)} 0 0 0 ${q(a+x0)} ${q(b)}L${q(a+x1)} ${q(b-hh)}L${q(a-x1)} ${q(b-hh)}Z" style="fill:${side}" ${ex}/>`+(top?`<ellipse cx="${q(a)}" cy="${q(b-hh)}" rx="${q(x1)}" ry="${q(y1)}" style="fill:${top}" ${ex}/>`:""); };
  const dot=(x,y,z,k)=>{ const [a,b]=P(x,y,z); return `<circle class="k" cx="${q(a)}" cy="${q(b)}" r="4.4" style="fill:${DOT[k]}"/>`+(SIGN[k]?`<path class="i" d="M${q(a-2)} ${q(b)}h4${SIGN[k]==="+"?`M${q(a)} ${q(b-2)}v4`:""}" style="fill:none;stroke:#fff;stroke-width:1.3"/>`:""); };

  // 비커와 플라스크: lv 액체 높이(0~1), ph 또는 liq 액체 색, flask 삼각 플라스크, ions [[종류,개수]…], pls 전극 [{u,c,cc,k}], gas 위쪽 기체 비율
  ART.react4Beaker=(w,d,h,o)=>{
    const r=Math.min(w,d)/2-2, cx=w/2, cy=d/2, fl=!!o.flask, vh=o.pls?h*.8:h, hc=vh*.55, rn=r*.3, lv=clamp(o.lv??.6,0,1);
    const rad=z=>fl?(z<hc?r+(rn-r)*z/hc:rn):r, lz=fl?hc*.92*lv:(vh-4)*.92*lv;
    const col=o.ph!==undefined?phRgb(o.ph):o.liq?hex(o.liq):[158,205,240], side=rgbA(col,-.04), top=rgbA(col,.3,.9);
    const pls=(o.pls||[]).map(p=>({...p,x0:cx+p.u*r-2.5,y0:cy-r*.42,wp:5,dp:r*.84,z0:3,zt:vh*1.08}));
    let s="";
    for(const p of pls){ const t=Math.min(p.zt,lz)-p.z0; if(t>1){ s+=cube(p.x0,p.y0,p.z0,p.wp,p.dp,t,MM(METAL[p.c]||p.c)); if(p.k>0){ const e=p.k*5, cc=MM(METAL[p.cc]||p.cc); s+=cube(p.x0,p.y0+p.dp,p.z0,p.wp+e,e,t,cc)+cube(p.x0+p.wp,p.y0,p.z0,e,p.dp+e,t,cc); } } }
    if(lz>1) s+=fr(cx,cy,1,r,rad(lz),lz,side,top);
    if(o.gas>0) s+=fr(cx,cy,lz+1,r,r,Math.max(1,vh-lz-3),"rgba(238,243,250,.62)",null);
    for(const p of pls){ const a=Math.max(lz,p.z0); s+=cube(p.x0,p.y0,a,p.wp,p.dp,p.zt-a,MM(METAL[p.c]||p.c)); }
    const dots=[]; for(const [k,n] of o.ions||[]) for(let j=0;j<Math.min(n,10);j++){ const a=j*2.399+k*1.7, f=((j*.618+k*.31)%1)*.78+.1, z=f*Math.max(lz-8,2)+3, R=(rad(z)-6)*Math.sqrt((j+.5)/10)*.9; dots.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R,z,k]); }
    if(o.sed) for(let j=0;j<Math.min(o.sed[1],8);j++){ const a=j*2.399, R=r*.78*Math.sqrt((j+.5)/8); dots.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R,2,o.sed[0]]); }
    dots.sort((a,b)=>a[0]+a[1]-b[0]-b[1]); s+=dots.map(t=>dot(...t)).join("");
    const gl="rgba(214,230,248,.2)";
    if(fl){ const [a,b]=P(cx,cy,0), x0=r*RX, xn=rn*RX, yn=rn*RY;
      s+=`<path d="M${q(a-x0)} ${q(b)}A${q(x0)} ${q(r*RY)} 0 0 0 ${q(a+x0)} ${q(b)}L${q(a+xn)} ${q(b-hc)}V${q(b-vh)}H${q(a-xn)}V${q(b-hc)}Z" style="fill:${gl}"/><ellipse cx="${q(a)}" cy="${q(b-vh)}" rx="${q(xn)}" ry="${q(yn)}" style="fill:none"/>`; }
    else s+=fr(cx,cy,0,r,r,vh,gl,null)+(()=>{ const [a,b]=P(cx,cy,vh); return `<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(r*RX)}" ry="${q(r*RY)}" style="fill:none"/>`; })();
    if(!fl&&!o.noTick) for(let i=1;i<5;i++) s+=line([[cx+r*.62,cy+r*.78,vh*i/5.4],[cx+r*.9,cy+r*.44,vh*i/5.4]],"rgba(35,33,29,.55)",1.2);
    return s; };

  // 뷰렛 받침대: 아래 판 가운데(받침 위 8)에 플라스크를 놓아요. lv 눈금 위 액체(0~1), drop 방울
  ART.react4Burette=(w,d,h,o)=>{
    const cx=w*.5, cy=d*.5, rt=6.5, zt=o.tip??h*.4, zs=zt+16, ztop=h-4, lv=clamp(o.lv??1,0,1), lz=zs+3+lv*(ztop-zs-8), col=hex(o.liq||"#7fb2f0");
    let s=cube(0,0,0,w,d,8,MAT.steel)+cube(w*.08,cy-8,8,8,8,h-12,MAT.steel)+cube(w*.08,cy-2,h*.66,cx-w*.08,4,7,MAT.navy);
    s+=fr(cx,cy,zs,rt,rt,ztop-zs,"rgba(214,230,248,.3)",null);
    if(lz>zs+1) s+=fr(cx,cy,zs+1,rt-1.8,rt-1.8,lz-zs-1,rgbA(col,-.04),rgbA(col,.3,.9));
    for(let i=0;i<=10;i++) s+=line([[cx+rt*.95,cy+rt*.3,zs+8+i*(ztop-zs-14)/10],[cx+rt*(i%5?.6:.2),cy+rt*(i%5?.8:.98),zs+8+i*(ztop-zs-14)/10]],"rgba(35,33,29,.6)",1);
    const [a,b]=P(cx,cy,ztop); s+=`<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rt*RX)}" ry="${q(rt*RY)}" style="fill:none"/>`;
    s+=cube(cx-4,cy-4,zt+6,8,8,9,MAT.sun)+cube(cx+4,cy-2,zt+9,12,4,3,MAT.sun)+fr(cx,cy,zt,2,1.2,6,"#dfe6ee","#dfe6ee");
    if(o.drop){ const [e,f]=P(cx,cy,zt-7); s+=`<path class="n" d="M${q(e)} ${q(f-5)}q4 6 0 9q-4 -3 0 -9z" style="fill:${rgbA(col,0,.95)}"/>`; }
    return s; };

  // 전지: text는 앞면, 윗면 단자는 +
  ART.react4Battery=(w,d,h,o)=>{
    const r=Math.min(w,d)/2-3, cx=w/2, cy=d/2, m=MAT[o.m||"green"]; let s=fr(cx,cy,0,r,r,h*.84,m[1],m[0])+fr(cx,cy,h*.84,r*.42,r*.42,h*.14,"#b7c3d1","#dfe6ee");
    s+=fr(cx,cy,0,r+.5,r+.5,h*.1,"#93a3b6",null)+fr(cx,cy,h*.5,r+.3,r+.3,h*.16,sh("#e6b93a",0),null);
    if(o.text) s+=word(o.text,"F",cx+r*.2,cy+r*.8,h*.25,o.fs||15,"#fff"); return s; };

  SIZE.react4Beaker=[92,92,100]; SIZE.react4Burette=[170,120,260]; SIZE.react4Battery=[46,46,70];
}

{ // ───── 4장 앞부분: 산과 염기에 두 단계 더하기
  const IND=[["BTB","6.0~7.6",6,7.6],["페놀프탈레인","8.2~10",8.2,10],["메틸 오렌지","3.1~4.4",3.1,4.4]];
  const indCol=(k,p)=>k===0?(p<6?["#f2d34a","노란색"]:p<=7.6?["#6fc58b","초록색"]:["#4f86e0","파란색"]):k===1?(p<8.2?["#e4f0fa","무색"]:p<10?["#f6b6d3","연분홍색"]:["#d9439a","진분홍색"]):(p<3.1?["#e5483f","빨간색"]:p<4.4?["#f0903a","주황색"]:["#f5d34a","노란색"]);
  const ph8=S=>{ const H=Math.max(0,8-S.oh), ex=Math.max(0,S.oh-8); return H?-Math.log10(H*.01):ex?14+Math.log10(ex*.01):7; };
  more(KEEP["acid"],{init:{oh:0,ind:0,ip:3},goals:[["염기가 이온을 먹는 일",0],["지시약 색으로 pH 읽기",1]],steps:[
    {n:"이온 먹기",k:"직접 해보기",h:"OH⁻가 H⁺를 먹어요",legend:"점 하나를 0.01 mol/L로 어림했어요. 부피 변화는 무시해요.",
     b:`<p>염기가 내놓는 <b>OH⁻</b>는 산의 H⁺를 만나면 바로 짝을 이뤄 <b>물</b>(H₂O)이 돼요. 이온 하나가 이온 하나를 먹어요.</p><p>H⁺ 8개가 든 산에 OH⁻를 넣어 봐요.</p>`,
     c:S=>{ const H=Math.max(0,8-S.oh), ex=Math.max(0,S.oh-8), W=Math.min(S.oh,8); return ctl(range("넣은 OH⁻","oh",S.oh,0,12,1,S.oh+"개","0개","12개"))+`<p>H⁺ <b>${H}개</b>가 남고, 물이 <b>${W}개</b> 생겼어요.</p><p>${H?"아직 H⁺가 남아서 <b>산성</b>이에요.":ex?`OH⁻가 ${ex}개 남아서 <b>염기성</b>이에요.`:"<b>딱 맞아요.</b> 남는 이온이 없는 중성이에요."}</p>`; },
     r:`묽은 용액 한 방울에도 이온은 10¹⁸개쯤 들어 있어요. 그림은 몇 개로 줄여서 그렸어요.`,
     hud:S=>[["남은 H⁺",Math.max(0,8-S.oh)+"개",0],["생긴 물",Math.min(S.oh,8)+"개",1],["pH",ph8(S).toFixed(1),0]],
     scene:S=>{ const H=Math.max(0,8-S.oh), ex=Math.max(0,S.oh-8), W=Math.min(S.oh,8), bk=part("react4Beaker","bk",-210,0,{w:124,d:124,h:124,lv:.7,ph:ph8(S),ions:[[0,H],[1,ex],[2,W]]}), v=[["H⁺",H,"bad"],["OH⁻",ex,"acc"],["물",W,"green"]].map(([t,n,m],i)=>({...part("bar","c"+i,30+i*135,0,{w:52,d:52,h:Math.max(4,n*17),m,grow:1}),t,n})); return {B:[bk,...v],L:[under(bk,"산 용액",{tone:"mute"}),...v.map((b,i)=>(i===1?under:above)(b,`${b.t} ${b.n}개`,{tone:["bad","","ok"][i]}))],V:[[-210,0,150],[300,0,0]]}; }},
    {n:"지시약 색",k:"직접 해보기",h:"색으로 pH를 읽어요",legend:"색이 바뀌는 구간은 지시약마다 달라요. 색은 모형이에요.",
     b:`<p><b>지시약</b>은 pH에 따라 색이 변하는 물질이에요. 지시약마다 색이 바뀌는 pH 구간이 달라요.</p>`,
     c:S=>{ const [nm,range_]=IND[S.ind], [,cn]=indCol(S.ind,S.ip); return ctl(picks("지시약","ind",IND.map(t=>t[0]),S.ind)+range("용액의 pH","ip",S.ip,0,14,.5,S.ip.toFixed(1),"0 산성","14 염기성"))+`<p>${nm}의 색: <b>${cn}</b>. 색이 바뀌는 구간은 pH ${range_}예요.</p>`; },
     r:`붉은 양배추 즙도 산성에서는 붉게, 염기성에서는 푸르게 변해서 지시약으로 써요.`,
     hud:S=>[["pH",S.ip.toFixed(1),0],[IND[S.ind][0],indCol(S.ind,S.ip)[1],1]],
     scene:S=>{ const B=IND.map((t,i)=>part("react4Beaker","ib"+i,-190+i*190,0,{w:92,d:92,h:100,lv:.65,liq:indCol(i,S.ip)[0],noTick:1})); return {B,L:B.map((b,i)=>above(b,IND[i][0],{tone:i===S.ind?"sun":"mute"})),V:[[-190,0,130],[190,0,0]]}; }}
  ]});
}

{ // ───── 4장 뒷부분: 산화·환원에 세 단계 더하기
  const MT=[["Zn","Zn²⁺",-.76,2],["Fe","Fe²⁺",-.44,2],["Cu","Cu²⁺",.34,2],["Ag","Ag⁺",.8,1]], SOL=[0,2,3], DOTK=[5,5,4,6];
  const RX=[["아연과 구리","Zn + Cu²⁺ → Zn²⁺ + Cu",[["Zn",0,2],["Cu",2,0]]],["마그네슘 연소","2Mg + O₂ → 2MgO",[["Mg",0,2],["O",0,-2]]],["소금 만들기","2Na + Cl₂ → 2NaCl",[["Na",0,1],["Cl",0,-1]]],["메테인 연소","CH₄ + 2O₂ → CO₂ + 2H₂O",[["C",-4,4],["H",1,1],["O",0,-2]]],["산과 염기","HCl + NaOH → NaCl + H₂O",[["H",1,1],["Cl",-1,-1],["Na",1,1],["O",-2,-2]]]];
  const sg=n=>n>0?"+"+n:n<0?"−"+(-n):"0", gcd=(a,b)=>b?gcd(b,a%b):a;
  const rxn=S=>{ const [a,,ea,za]=MT[S.mt], [b,ib,eb,zb]=MT[SOL[S.sn]], ok=eb>ea; if(!ok) return {ok}; const g=gcd(za,zb), ns=zb/g, ni=za/g, c=n=>n>1?n:""; return {ok,eq:`${c(ns)}${a} + ${c(ni)}${ib} → ${c(ns)}${MT[S.mt][1]} + ${c(ni)}${b}`}; };
  more(KEEP["redox"],{init:{al:1,cu:1,rx:0,mt:0,sn:1},goals:[["전자 수를 맞춰 식 세우기",0],["산화수로 따라가기",1],["금속 줄 세우기",2]],steps:[
    {n:"짝 맞추기",k:"직접 해보기",h:"내놓은 전자와 받은 전자는 같아요",legend:EX,
     b:`<p>전자는 사라지지 않아요. 한쪽이 내놓은 만큼 다른 쪽이 받아야 해요. Al은 전자 3개를 내놓고, Cu²⁺는 2개를 받아요.</p>`,
     c:S=>{ const L=3*S.al, G=2*S.cu, ok=L===G; return ctl(range("Al 원자","al",S.al,1,4,1,S.al+"개","1개","4개")+range("Cu²⁺ 이온","cu",S.cu,1,6,1,S.cu+"개","1개","6개"))+`<p>내놓은 전자 <b>${L}개</b>, 받은 전자 <b>${G}개</b>.</p><p>${ok?`<b>똑같아요!</b> ${S.al}Al + ${S.cu}Cu²⁺ → ${S.al}Al³⁺ + ${S.cu}Cu`:L>G?`전자 ${L-G}개가 남아요. Cu²⁺가 더 필요해요.`:`전자가 ${G-L}개 모자라요. Al이 더 필요해요.`}</p>`; },
     r:`Al 2개와 Cu²⁺ 3개일 때 전자 6개가 딱 맞아요. 이렇게 전자 수를 맞춰 반응식의 계수를 정해요.`,
     hud:S=>[["내놓은 전자",3*S.al+"개",0],["받은 전자",2*S.cu+"개",1]],
     scene:S=>{ const L=3*S.al, G=2*S.cu, ok=L===G, al=seq(S.al,i=>({id:"al"+i,x:-250+(i%2)*60-23,y:-60+Math.floor(i/2)*60-23,z:0,w:46,d:46,h:20,...CYL,tone:"acc",top:"Al",ts:16})), cu=seq(S.cu,i=>({id:"cu"+i,x:210+(i%3)*58-23,y:-60+Math.floor(i/3)*60-23,z:0,w:46,d:46,h:20,...CYL,tone:"sun",top:"Cu",ts:16})), a=part("bar","lost",-60,0,{w:60,d:60,h:Math.max(4,L*13),m:ok?"green":"sun",grow:1}), b=part("bar","got",60,0,{w:60,d:60,h:Math.max(4,G*13),m:ok?"green":"acc",grow:1}); return {B:[...al,...cu,a,b],L:[{id:"la",x:-250,y:0,z:0,dy:70,text:`Al ${S.al}개`,tone:"mute"},{id:"lc",x:230,y:0,z:0,dy:70,text:`Cu²⁺ ${S.cu}개`,tone:"mute"},under(a,`내놓음 ${L}개`,{tone:ok?"ok":"sun"}),above(b,`받음 ${G}개`,{tone:ok?"ok":""})],V:[[0,0,3*13*4+60],[-250,-90,0],[260,90,0]]}; }},
    {n:"산화수",k:"직접 해보기",h:"번호가 오르면 산화, 내리면 환원",legend:"산화수는 전자 장부 번호예요. 홀로 있는 원자는 0이에요.",
     b:`<p>원자마다 <b>산화수</b>라는 번호를 붙여요. 번호가 오르면 산화, 내리면 환원이에요.</p>`,
     c:S=>{ const [,eq,pr]=RX[S.rx], ch=pr.filter(p=>p[1]!==p[2]); return ctl(picks("반응","rx",RX.map(t=>t[0]),S.rx))+`<p>${eq}<br>${ch.length?ch.map(p=>`${p[0]} ${sg(p[1])} → ${sg(p[2])}: <b>${p[2]>p[1]?"산화":"환원"}</b>`).join("<br>"):"번호가 안 바뀌어요. <b>산화·환원이 아니에요.</b>"}</p>`; },
     r:`중화처럼 번호가 안 바뀌는 반응도 많아요.`,
     hud:S=>{ const ch=RX[S.rx][2].filter(p=>p[1]!==p[2]); return [["번호가 바뀐 원자",ch.length+"가지",1],["산화·환원",ch.length?"맞아요":"아니에요",0]]; },
     scene:S=>{ const pr=RX[S.rx][2], n=pr.length, B=[], L=[], W=[]; pr.forEach(([e,a,c],i)=>{ const x=(i-(n-1)/2)*130, t=c>a?"sun":c<a?"acc":""; B.push({id:"b"+i,x:x-42,y:-120,z:0,w:84,d:52,h:30,face:`${e} ${sg(a)}`,tone:""},{id:"a"+i,x:x-42,y:70,z:0,w:84,d:52,h:30,face:`${e} ${sg(c)}`,tone:t}); W.push({p:[[x,-60,2],[x,60,2]],tone:t==="sun"?"sun":t==="acc"?"acc":"mute",arrow:1}); if(t) L.push({id:"c"+i,x,y:0,z:0,dy:-8,text:c>a?`산화 (+${c-a})`:`환원 (−${a-c})`,tone:t==="sun"?"sun":""}); }); L.push({id:"lb",x:-(n-1)*65-60,y:-120,z:30,dy:-30,text:"반응 전",tone:"mute"},{id:"la",x:-(n-1)*65-60,y:70,z:30,dy:-30,text:"반응 후",tone:"mute"}); return {B,L,W,V:[[-210,-150,0],[210,120,0]]}; }},
    {n:"금속 줄",k:"직접 해보기",h:"어떤 금속이 어떤 이온에 줄까요?",legend:"25 °C, 1 mol/L 용액의 표준 환원 전위로 줄을 세웠어요.",
     b:`<p>전자를 잘 내놓는 금속일수록 줄의 앞에 서요. 금속 조각을 다른 금속 이온 용액에 넣으면, <b>줄에서 앞선 금속</b>이 전자를 내줘요.</p>`,
     c:S=>{ const R=rxn(S), a=MT[S.mt], b=MT[SOL[S.sn]]; return ctl(picks("금속 조각","mt",MT.map(t=>t[0]),S.mt)+picks("이온 용액","sn",SOL.map(i=>MT[i][1]),S.sn))+`<p>${R.ok?`${a[0]}이 전자를 내놓고, ${b[1]}가 받아요. 용액 속 ${b[0]}이 조각에 붙어요.<br><b>${R.eq}</b>`:a[0]===b[0]?"같은 금속이라 바뀔 게 없어요.":`${a[0]}은 ${b[0]}보다 전자를 덜 내놓아서 <b>반응이 일어나지 않아요.</b>`}</p>`; },
     r:`아연과 구리의 줄 차이가 클수록 전지 전압도 커요. 줄 세우기는 다음 레슨의 전지 전압과 이어져요.`,
     hud:S=>[["조각",MT[S.mt][0],0],["반응",rxn(S).ok?"일어나요":"안 일어나요",1]],
     scene:S=>{ const R=rxn(S), a=MT[S.mt], b=MT[SOL[S.sn]], bars=MT.map((t,i)=>({...part("bar","m"+i,-270+i*80,0,{w:44,d:44,h:14+(.8-t[2])*70,m:["steel","navy","card","white"][i],grow:1}),t:t[0]})), cu=SOL[S.sn]===2, bk=part("react4Beaker","bk",190,0,{w:110,d:110,h:120,lv:.6,liq:cu?(R.ok?"#c4e2f5":"#7db8ee"):"#dcebf6",noTick:1,pls:[{u:0,c:a[0],cc:R.ok?b[0]:a[0],k:R.ok?1:0}],ions:[[DOTK[SOL[S.sn]],R.ok?3:8]]}); return {B:[...bars,bk],L:[...bars.map((x,i)=>(i%2?above:under)(x,x.t,{tone:i===S.mt||i===SOL[S.sn]?"sun":"mute"})),{id:"ord",x:-150,y:0,z:150,dy:-44,text:"전자를 잘 내놓는 순서",tone:"mute"},under(bk,`${b[1]} 용액`,{tone:"mute"})],V:[[-270,0,150],[190,0,150]]}; }}
  ]});
}
const PHCALC=(()=>{
  const KA=1.8e-5, KW=1e-14, LC=[0,.301,.699], CF=[1,2,5];
  const sup=n=>String(n).split("").map(c=>c==="-"?"⁻":"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const cs=v=>{ const [m,e]=v.toExponential(1).split("e"), t=m.replace(/\.0$/,""); return `${t==="1"?"":t+" × "}10${sup(+e)}`; };
  const weakH=(C,Ka)=>(-Ka+Math.sqrt(Ka*Ka+4*Ka*C))/2, lg=v=>-Math.log10(v);
  const ACIDS=[["염산 HCl",null],["포름산 HCOOH",1.77e-4],["아세트산 CH₃COOH",KA],["차아염소산 HOCl",3e-8]];
  const hOf=(C,Ka)=>Ka==null?C:weakH(C,Ka), pHc=(C,Ka)=>lg(hOf(C,Ka));
  const ex=S=>S.lx+LC[S.lc], val=S=>CF[S.lc]*10**S.lx, c2=S=>CF[S.pa]*10**-S.pn, c8=S=>CF[S.bc]*10**-S.bn;
  const pct1=a=>a<.01?(a*100).toFixed(2)+"%":a<.1?(a*100).toFixed(1)+"%":Math.round(a*100)+"%";
  return {id:"phcalc",title:"pH 계산하기",sub:"로그 한 번이면 농도와 pH를 서로 오갈 수 있어요.",legend:SIM,key:"pH 로그 수소 이온 농도 해리 상수 Ka 약산 강산 묽힘 이온곱 Kw",
    init:()=>({step:0,lx:2,lc:0,pa:0,pn:3,p3:3,pk:5,ac:2,dl:0,pw:7,bc:0,bn:2}),enter:()=>{},
    goals:[["로그가 하는 일",0],["농도에서 pH 구하기",1],["pH에서 농도 구하기",2],["약한 산은 일부만 쪼개져요",3],["센 산과 약한 산 견주기",4],["묽힐 때 pH 변화",5],["물의 이온곱",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["수",val(S).toLocaleString("ko-KR",{maximumFractionDigits:6}),0],["로그",ex(S).toFixed(2),1]]; if(s===1) return [["[H⁺]",cs(c2(S))+" mol/L",0],["pH",lg(c2(S)).toFixed(2),1]]; if(s===2) return [["pH",String(S.p3),0],["[H⁺]",cs(10**-S.p3)+" mol/L",1]];
      if(s===3){ const x=weakH(.1,10**-S.pk); return [["쪼개진 비율",pct1(x/.1),1],["pH",lg(x).toFixed(2),0]]; } if(s===4){ const [,k]=ACIDS[S.ac]; return [["pH",pHc(.1,k).toFixed(2),1],["쪼개진 비율",k==null?"100%":pct1(weakH(.1,k)/.1),0]]; }
      if(s===5){ const C=.1/10**S.dl; return [["강산 pH",pHc(C,null).toFixed(2),0],["약산 pH",pHc(C,KA).toFixed(2),1]]; } if(s===6) return [["[H⁺]",cs(10**-S.pw)+" mol/L",0],["[OH⁻]",cs(10**(S.pw-14))+" mol/L",1]];
      const pOH=lg(c8(S)); return [["pOH",pOH.toFixed(2),0],["pH",(14-pOH).toFixed(2),1]]; },
    steps:[
      {n:"로그 눈금",k:"직접 해보기",h:"로그는 10의 몇 제곱인지 알려 줘요",
       b:`<p>로그(log)는 “10을 몇 번 곱한 수일까?”를 묻는 계산이에요. <b>log 1000 = 3</b>이고, 10배 커질 때마다 1씩 늘어요.</p>`,
       c:S=>ctl(range("10의 제곱수","lx",S.lx,-3,3,1,"10"+sup(S.lx),"10⁻³","10³")+picks("앞에 곱할 수","lc",CF.map(String),S.lc))+`<p>수는 ${CF[S.lc]} × 10${sup(S.lx)} = ${val(S).toLocaleString("ko-KR",{maximumFractionDigits:6})}이고, <b>log = ${ex(S).toFixed(2)}</b>예요.</p><p>${S.lc?`${CF[S.lc]}의 로그 ${LC[S.lc].toFixed(2)}에 지수 ${S.lx}를 더해요.`:"10의 거듭제곱은 지수가 곧 로그예요."}</p>`,
       r:`곱셈은 로그에서 덧셈이 돼요. log 2 + log 5 = 0.30 + 0.70 = 1이에요.`,
       scene:S=>{ const pad=part("pad","rl",0,0,{w:560,d:80,h:10}), t=seq(9,i=>part("bar","t"+i,(i-4)*60,0,{w:10,d:60,h:8,m:i-4===S.lx?"sun":"steel",z:10})), mk=part("bar","mk",ex(S)*60,0,{w:18,d:18,h:52,m:"sun",z:18}); return {B:[pad,...t,mk],L:[{id:"e0",x:-240,y:0,z:10,dy:50,text:"0.0001",tone:"mute"},{id:"e1",x:0,y:0,z:10,dy:50,text:"1",tone:"mute"},{id:"e2",x:240,y:0,z:10,dy:50,text:"10,000",tone:"mute"},above(mk,`log ${ex(S).toFixed(2)}`,{tone:"sun"})],V:[[-290,0,0],[290,0,90]]}; }},
      {n:"농도에서 pH",k:"직접 해보기",h:"농도에 −log를 씌우면 pH예요",
       b:`<p>센 산은 거의 전부 쪼개져서 H⁺ 농도가 산의 농도와 같아요. 여기에 <b>pH = −log[H⁺]</b>를 계산해요.</p>`,
       c:S=>{ const C=c2(S), p=lg(C); return ctl(range("염산 농도","pn",S.pn,1,6,1,"10"+sup(-S.pn)+" mol/L","진하게","묽게")+picks("앞에 곱할 수","pa",CF.map(String),S.pa))+`<p>pH = −log(${CF[S.pa]} × 10${sup(-S.pn)}) = −(${LC[S.pa].toFixed(2)} − ${S.pn}) = <b>${p.toFixed(2)}</b></p>`; },
       r:`pH 값은 자릿수가 아니라 소수점 이하도 의미가 있어요. 2 × 10⁻³ mol/L는 pH 3이 아니라 2.70이에요.`,
       scene:S=>{ const C=c2(S), p=lg(C), bk=part("react4Beaker","bk",-140,0,{w:110,d:110,h:120,lv:.7,ph:p}), mon=part("monitor","mon",160,0,{text:"pH "+p.toFixed(2),fs:21}); return {B:[bk,mon],L:[under(bk,`염산 ${cs(C)} mol/L`,{tone:"mute"}),under(mon,"pH 측정기",{tone:"mute"})],W:[{...link(bk,mon),flow:go2(1.6,"sun",2)}],V:[[-140,0,140],[160,0,0]]}; }},
      {n:"pH에서 농도",k:"직접 해보기",h:"거꾸로 10의 −pH 제곱이에요",
       b:`<p>pH를 알면 H⁺ 농도는 <b>10의 −pH 제곱</b>이에요. pH가 3인 용액은 10⁻³ mol/L, pH가 6인 용액은 10⁻⁶ mol/L예요.</p>`,
       c:S=>{ const p=S.p3; return ctl(range("pH","p3",p,1,13,1,String(p),"1 산성","13 염기성"))+`<p>[H⁺] = 10${sup(-p)} = <b>${cs(10**-p)} mol/L</b></p><p>${p<7?`물(pH 7)보다 H⁺가 ${num(10**(7-p))}배 진해요.`:p>7?`물(pH 7)보다 H⁺가 ${num(10**(p-7))}분의 1이에요.`:"순수한 물이에요."}</p>`; },
       r:`계단 한 칸이 10배예요. pH 3과 pH 6은 숫자는 3 차이지만 농도는 1,000배 차이예요.`,
       scene:S=>{ const p=S.p3, bk=part("react4Beaker","bk",-270,0,{w:100,d:100,h:110,lv:.65,ph:p}), B=seq(13,i=>part("bar","s"+i,-120+i*36,0,{w:26,d:60,h:11*(13-i),m:i+1===p?"sun":"acc"})); return {B:[bk,...B],L:[under(bk,"용액",{tone:"mute"}),above(B[p-1],`pH ${p} · ${cs(10**-p)}`,{tone:"sun"}),under(B[0],"pH 1",{tone:"mute"}),under(B[12],"pH 13",{tone:"mute"})],V:[[-270,0,130],[330,0,0]]}; }},
      {n:"약한 산",k:"직접 해보기",h:"약한 산은 일부만 쪼개져요",legend:"그림의 알갱이 10개를 100%로 보고, 쪼개진 비율을 반올림해서 그렸어요.",
       b:`<p>약한 산(HA)은 물에 넣어도 일부만 H⁺와 A⁻로 <b>쪼개져요</b>(해리). 얼마나 쪼개질지는 산의 세기 <b>Ka</b>가 정해요.</p><p>농도는 0.10 mol/L로 같아요.</p>`,
       c:S=>{ const Ka=10**-S.pk, x=weakH(.1,Ka); return ctl(range("산의 세기 Ka","pk",S.pk,2,7,1,"10"+sup(-S.pk),"센 편 10⁻²","약한 편 10⁻⁷"))+`<p>[H⁺] = <b>${cs(x)} mol/L</b>, pH <b>${lg(x).toFixed(2)}</b></p><p>쪼개진 비율은 <b>${pct1(x/.1)}</b>예요.${Math.round(x/.1*10)===0?" 그림에서는 한 개도 안 보일 만큼 적어요.":""}</p>`; },
       r:`아세트산은 Ka가 약 1.8 × 10⁻⁵라서 0.1 mol/L에서 1.3%쯤만 쪼개져요. Ka가 작을수록 약한 산이에요.`,
       scene:S=>{ const x=weakH(.1,10**-S.pk), a=x/.1, n=Math.round(a*10), bk=part("react4Beaker","bk",-120,0,{w:120,d:120,h:120,lv:.7,ph:lg(x),ions:[[2,10-n],[0,n],[3,n]]}), b0=part("bar","r0",110,0,{w:56,d:56,h:Math.max(4,(1-a)*170),m:"steel",grow:1}), b1=part("bar","r1",210,0,{w:56,d:56,h:Math.max(4,a*170),m:"bad",grow:1}); return {B:[bk,b0,b1],L:[under(bk,"HA + H⁺ + A⁻",{tone:"mute"}),above(b0,`그대로 ${pct1(1-a)}`,{tone:"mute"}),above(b1,`쪼개짐 ${pct1(a)}`,{tone:"bad"})],V:[[-120,0,150],[210,0,0]]}; }},
      {n:"센 산과 비교",k:"직접 해보기",h:"같은 농도인데 pH가 달라요",legend:"모두 0.10 mol/L, 25 °C로 계산했어요. Ka는 어림값이에요.",
       b:`<p>네 가지 산을 같은 <b>0.10 mol/L</b>로 만들었어요. 많이 쪼개질수록 H⁺가 많아서 pH가 낮아요.</p>`,
       c:S=>{ const [nm,k]=ACIDS[S.ac], x=hOf(.1,k), C3=k==null?1e-3:1e-6/k+1e-3; return ctl(picks("산","ac",ACIDS.map(t=>t[0].split(" ")[0]),S.ac))+`<p>${nm.split(" ")[0]}: pH <b>${lg(x).toFixed(2)}</b>, 쪼개진 비율 <b>${k==null?"거의 100%":pct1(x/.1)}</b>.</p><p>pH 3이 되려면 ${C3>2?"너무 진해서 만들 수 없어요.":`<b>${cs(C3)} mol/L</b>${k==null?"":` (강산의 ${num(C3/1e-3)}배)`}가 필요해요.`}</p>`; },
       r:`차아염소산은 수영장 소독에 쓰이는 약한 산이에요.`,
       scene:S=>{ const B=ACIDS.map(([nm,k],i)=>part("react4Beaker","a"+i,-225+i*150,0,{w:92,d:92,h:100,lv:.65,ph:pHc(.1,k),noTick:1,hit:["ac",i]})); return {B,L:B.map((b,i)=>above(b,`pH ${pHc(.1,ACIDS[i][1]).toFixed(2)}`,{tone:i===S.ac?"sun":"mute"})).concat(B.map((b,i)=>under(b,ACIDS[i][0].split(" ")[0],{tone:i===S.ac?"sun":"mute"}))),V:[[-225,0,130],[225,0,0]]}; }},
      {n:"묽히기",k:"직접 해보기",h:"10배 묽히면 pH는 얼마나 변할까요?",legend:"0.10 mol/L에서 시작해 물을 더해요. 약산은 아세트산(Ka 1.8 × 10⁻⁵)이에요.",
       b:`<p>센 산은 10배 묽히면 H⁺도 10분의 1이라 pH가 <b>꼭 1</b> 올라요. 약한 산은 묽힐수록 더 많이 쪼개져서 덜 올라요.</p>`,
       c:S=>{ const C=.1/10**S.dl, a=pHc(C,null), b=pHc(C,KA); return ctl(range("묽힌 정도","dl",S.dl,0,4,1,S.dl?`${num(10**S.dl)}배`:"그대로","처음","10000배"))+`<p>강산 pH <b>${a.toFixed(2)}</b>, 약산 pH <b>${b.toFixed(2)}</b>.</p><p>${S.dl?`처음보다 강산은 ${(a-1).toFixed(2)}, 약산은 ${(b-pHc(.1,KA)).toFixed(2)}만큼 올랐어요.`:"묽히기 전이에요. 슬라이더를 움직여 보세요."}</p>`; },
       r:`아주 묽어지면 물에서 나오는 H⁺(10⁻⁷ mol/L)를 무시할 수 없어요. 강산 10⁻⁸ mol/L의 pH는 8이 아니라 약 6.98이에요.`,
       scene:S=>{ const B=[], L=[]; seq(5,i=>{ const C=.1/10**i, a=part("bar","g"+i,-200+i*100-22,0,{w:38,d:60,h:pHc(C,null)*22,m:"acc",grow:1}), b=part("bar","w"+i,-200+i*100+22,0,{w:38,d:60,h:pHc(C,KA)*22,m:"sun",grow:1}); B.push(a,b); L.push(under(a,"10"+sup(-1-i),{tone:i===S.dl?"sun":"mute",dy:50})); if(i===S.dl) L.push(above(pHc(C,KA)>=pHc(C,null)?b:a,`강산 ${pHc(C,null).toFixed(1)} / 약산 ${pHc(C,KA).toFixed(1)}`,{tone:"sun",dy:-30})); }); return {B,L,V:[[-250,0,0],[250,0,140]]}; }},
      {n:"물의 이온곱",k:"직접 해보기",h:"물도 아주 조금 쪼개져 있어요",
       b:`<p>순수한 물도 아주 조금은 <b>H⁺와 OH⁻</b>로 쪼개져 있어요. 25 °C에서 둘의 곱은 늘 10⁻¹⁴예요.</p><p>한쪽이 10배 늘면 다른 쪽은 10분의 1이 돼요.</p>`,
       c:S=>{ const p=S.pw; return ctl(range("용액의 pH","pw",p,0,14,1,String(p),"0","14"))+`<p>[H⁺] = ${cs(10**-p)}, [OH⁻] = ${cs(10**(p-14))}</p><p>${p===7?"물 분자 약 5.5억 개 가운데 1개꼴로 쪼개져 있어요. 그래서 H⁺와 OH⁻가 같고 중성이에요.":`pH ${p} + pOH ${14-p} = <b>14</b>예요.`}</p>`; },
       r:`pH + pOH = 14는 25 °C에서만 맞아요. 온도가 달라지면 물의 이온곱이 바뀌어 중성의 pH도 7이 아니게 돼요.`,
       scene:S=>{ const p=S.pw, bk=part("react4Beaker","bk",-250,0,{w:100,d:100,h:110,lv:.65,ph:p}), a=part("bar","h",-30,0,{w:70,d:70,h:Math.max(4,p*13),m:"acc",grow:1}), b=part("bar","o",110,0,{w:70,d:70,h:Math.max(4,(14-p)*13),m:"bad",grow:1}); return {B:[bk,a,b],L:[under(bk,"용액",{tone:"mute"}),above(a,`pH ${p}`,{tone:""}),above(b,`pOH ${14-p}`,{tone:"bad"}),{id:"sum",x:40,y:0,z:0,dy:78,text:"합은 늘 14",tone:"sun"}],V:[[-250,0,140],[140,0,0],[-30,0,190]]}; }},
      {n:"염기의 pH",k:"직접 해보기",h:"염기는 pOH부터 구해요",
       b:`<p>센 염기는 OH⁻ 농도가 염기의 농도와 같아요. 먼저 <b>pOH = −log[OH⁻]</b>를 구하고, 14에서 빼면 pH예요.</p>`,
       c:S=>{ const C=c8(S), o=lg(C); return ctl(range("수산화 나트륨 농도","bn",S.bn,1,6,1,"10"+sup(-S.bn)+" mol/L","진하게","묽게")+picks("앞에 곱할 수","bc",CF.map(String),S.bc))+`<p>pOH = −log(${CF[S.bc]} × 10${sup(-S.bn)}) = ${o.toFixed(2)}<br>pH = 14 − ${o.toFixed(2)} = <b>${(14-o).toFixed(2)}</b></p>`; },
       r:`묽은 수산화 나트륨 용액도 피부와 눈에 닿으면 위험해서, 비누처럼 미끈한 염기는 맨손으로 만지지 않아요.`,
       scene:S=>{ const C=c8(S), o=lg(C), bk=part("react4Beaker","bk",-210,0,{w:110,d:110,h:120,lv:.7,ph:14-o}), pk=part("pack","po",0,0,{w:70,d:50,h:46,m:"bad",text:"pOH "+o.toFixed(2),fs:14}), mon=part("monitor","mon",210,0,{text:"pH "+(14-o).toFixed(2),fs:21}); return {B:[bk,pk,mon],L:[under(bk,`NaOH ${cs(C)} mol/L`,{tone:"mute"}),under(pk,"먼저 pOH",{tone:"mute"}),under(mon,"그다음 pH",{tone:"mute"})],W:[{...link(bk,pk),flow:go2(1.6,"bad",2)},{...link(pk,mon),flow:go2(1.6,"sun",2)}],V:[[-210,0,140],[210,0,0]]}; }}
    ]};
})();

const TITR=(()=>{
  const KW=1e-14, KA=1.8e-5, CB=.1, VA=25, CA0=.08, VE=CA0*VA/CB, X=6, Z=16, PP=[4.9,10], ACID=[["강한 산",null,.1],["약한 산(아세트산)",KA,.1]];
  // 전하 균형 [Na⁺]+[H⁺]=[A⁻]+[OH⁻]을 풀어서 pH를 구해요. Ka가 없으면 강산이에요.
  const phAt=(Ca,Ka,vb)=>{ const V=VA+vb, a=Ca*VA/V, na=CB*vb/V; let lo=-2, hi=16; for(let i=0;i<60;i++){ const m=(lo+hi)/2, H=10**-m, A=Ka==null?a:a*Ka/(Ka+H); (na+H-A-KW/H>0?lo=m:hi=m); } return (lo+hi)/2; };
  const pcol=p=>p<8.2?"#e4f0fa":p<10?"#f6b6d3":"#d9439a", pname=p=>p<8.2?"무색":p<10?"연분홍색":"진분홍색";
  const curve=memo(k=>seq(101,i=>phAt(ACID[k][2],ACID[k][1],i/2)));
  const solve=(k,target)=>{ let lo=0, hi=50; for(let i=0;i<50;i++){ const m=(lo+hi)/2; phAt(ACID[k][2],ACID[k][1],m)<target?lo=m:hi=m; } return (lo+hi)/2; };
  const IND=[["메틸 오렌지",3.1,4.4],["BTB",6,7.6],["페놀프탈레인",8.2,10]];
  const verdict=d=>Math.abs(d)<=.1?["딱 맞아요","ok"]:Math.abs(d)<=.5?["조금 어긋나요","sun"]:["맞지 않아요","bad"];
  const kit=(S,o={})=>{ const bu=part("react4Burette","bu",o.x??0,0,{lv:1-(o.v??0)/50,drop:o.drop?1:0}), fk=part("react4Beaker","fk",o.x??0,0,{flask:1,z:8,w:84,d:84,h:90,lv:.6,liq:o.liq||"#e4f0fa",noTick:1}); return [bu,fk]; };
  const plot=(S,k,extra=[])=>{ const pts=curve(k).map((p,i)=>[(i/2-25)*X,0,p*Z]); return {W:[{p:[[-150,0,0],[150,0,0]],tone:"solid"},{p:[[-150,0,0],[-150,0,14*Z]],tone:"solid"},[[-150,0,7*Z],[150,0,7*Z]],{p:pts,tone:"acc thick"}],L:[0,25,50].map(v=>({id:"v"+v,x:(v-25)*X,y:0,z:0,dy:34,text:v+" mL",tone:"mute"})).concat([{id:"p7",x:-150,y:0,z:7*Z,dy:0,text:"pH 7",tone:"mute"}]),V:[[-170,0,0],[170,0,14*Z+30]]}; };
  const pin=(id,v,p,tone)=>({id,x:(v-25)*X-9,y:-9,z:p*Z-9,w:18,d:18,h:18,tone});
  const PT=["뷰렛","플라스크","지시약","꼭지"], PTX=["눈금이 있는 가는 관이에요. 농도를 아는 용액(여기서는 NaOH 0.100 mol/L)을 넣고 흘려 보낸 부피를 정확히 재요.","농도를 모르는 산을 일정한 부피(25.0 mL) 넣어요. 흔들어 섞기 쉬운 삼각 플라스크를 써요.","끝나는 때를 색으로 알려 줘요. 여기서는 페놀프탈레인으로, 산성에서는 무색이고 염기성에서는 분홍이 돼요.","열고 닫아서 용액을 흘려요. 끝점 가까이에서는 한 방울씩 조심조심 떨어뜨려요."];
  return {id:"titration",title:"방울방울 농도 알기",sub:"농도를 아는 용액으로, 모르는 용액의 농도를 재요.",legend:SIM,key:"적정 뷰렛 끝점 당량점 지시약 페놀프탈레인 식초 중화 적정 곡선",
    init:()=>({step:0,pt:0,vb:0,dp:0,ve:19.8,vq:20,ak:0,tk:0,vc:10,ta:0,ti:2,vv:18.5}),enter:S=>{ S.vb=0; S.dp=0; },
    acts:{drop:S=>{ S.vb=Math.min(50,+(S.vb+.05).toFixed(2)); S.dp=1; },ml1:S=>{ S.vb=Math.min(50,S.vb+1); S.dp=0; },ml5:S=>{ S.vb=Math.min(50,S.vb+5); S.dp=0; },reset:S=>{ S.vb=0; S.dp=0; }},
    goals:[["뷰렛과 플라스크",0],["한 방울씩 끝점 찾기",1],["부피로 농도 구하기",3],["적정 곡선 읽기",4],["지시약 고르기",5],["식초 속 산 재기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["뷰렛","NaOH 0.100 mol/L",0],["플라스크","산 25.0 mL",0]]; if(s===1) return [["넣은 양",S.vb.toFixed(2)+" mL",0],["플라스크 pH",phAt(CA0,null,S.vb).toFixed(1),1]]; if(s===2) return [["넣은 양",S.ve.toFixed(2)+" mL",0],["플라스크 pH",phAt(CA0,null,S.ve).toFixed(2),1]];
      if(s===3){ const n=S.ak?2:1; return [["넣은 OH⁻",(CB*S.vq).toFixed(2)+" mmol",0],["산의 농도",(CB*S.vq/(n*VA)).toFixed(3)+" mol/L",1]]; } if(s===4){ const p=phAt(ACID[S.tk][2],ACID[S.tk][1],S.vc); return [["넣은 양",S.vc.toFixed(1)+" mL",0],["pH",p.toFixed(2),1]]; }
      if(s===5){ const v=solve(S.ta,(IND[S.ti][1]+IND[S.ti][2])/2), d=v-VA; return [["색이 바뀌는 부피",v.toFixed(2)+" mL",0],["어긋남",(d>=0?"+":"")+d.toFixed(2)+" mL",1]]; }
      const nb=CB*S.vv, Co=nb/VA*10; return [["아세트산",Co.toFixed(2)+" mol/L",1],["100 mL당",(Co*6.005).toFixed(1)+" g",0]]; },
    steps:[
      {n:"도구",k:"직접 해보기",h:"뷰렛과 플라스크가 짝이에요",
       b:`<p><b>적정</b>은 농도를 아는 용액을 조금씩 넣어서, 농도를 모르는 용액이 딱 다 반응하는 양을 재는 방법이에요. 도구는 둘이에요.</p>`,
       c:S=>ctl(picks("살펴볼 곳","pt",PT,S.pt))+`<p>${PTX[S.pt]}</p>`,
       scene:S=>{ const [bu,fk]=kit(S,{v:0}); return {B:[bu,fk],L:[above(bu,"뷰렛",{tone:S.pt===0?"sun":"mute"}),under(fk,"플라스크",{tone:S.pt===1?"sun":"mute"}),{id:"li",x:-80,y:80,z:50,dy:0,text:"지시약",tone:S.pt===2?"sun":"mute"},{id:"lk",x:75,y:-75,z:112,dy:0,text:"꼭지",tone:S.pt===3?"sun":"mute"}],V:[[0,0,285],[-85,60,0],[85,-60,0]]}; }},
      {n:"한 방울씩",k:"직접 해보기",h:"조금씩 떨어뜨리며 색을 봐요",legend:"조건: 산 25.0 mL, NaOH 0.100 mol/L. 지시약은 페놀프탈레인이에요.",
       b:`<p>플라스크에 든 산의 농도는 몰라요. 뷰렛의 염기를 넣으며 지시약 색이 <b>바뀌는 순간</b>을 찾아요.</p>`,
       c:S=>{ const p=phAt(CA0,null,S.vb), v=S.vb; return ctl(act("drop","한 방울 떨어뜨리기 (0.05 mL)")+act("ml1","1 mL 넣기",1)+act("ml5","5 mL 넣기",1)+act("reset","처음부터",1))+`<p>${v<=VE-1?"플라스크는 아직 <b>무색</b>이에요. 산이 남아 있어요.":v<=VE+1e-9?"곧 끝점이에요. 이제는 한 방울씩 조심해요!":v<=VE+.3?"<b>연한 분홍</b>이 남았어요. 이 순간이 끝점이에요.":"너무 넣었어요. 진한 분홍은 염기가 남았다는 뜻이에요."}</p>`; },
       r:`뷰렛 눈금을 읽어 끝점까지 넣은 부피를 적어 둬요. 끝점을 넘기면 다시 해야 해요.`,
       scene:S=>{ const p=phAt(CA0,null,S.vb), [bu,fk]=kit(S,{v:S.vb,drop:S.dp&&S.vb<50,liq:pcol(p)}); return {B:[bu,fk],L:[above(bu,`넣은 양 ${S.vb.toFixed(2)} mL`,{tone:"sun"}),under(fk,pname(p),{tone:p<8.2?"mute":""})],V:[[0,0,285],[-85,60,0],[85,-60,0]]}; }},
      {n:"끝점 찾기",k:"직접 해보기",h:"한 방울이 색을 확 바꿔요",
       b:`<p>끝점 가까이에서는 pH가 <b>아주 가파르게</b> 변해요. 부피를 조금씩 옮겨 보세요.</p>`,
       c:S=>{ const p=phAt(CA0,null,S.ve), d=phAt(CA0,null,20.05)-phAt(CA0,null,19.95); return ctl(range("넣은 NaOH","ve",S.ve,19.8,20.2,.05,S.ve.toFixed(2)+" mL","19.80","20.20"))+`<p>pH <b>${p.toFixed(2)}</b>, 색은 <b>${pname(p)}</b>이에요.</p><p>19.95 mL와 20.05 mL는 한 방울 차이인데 pH는 <b>${d.toFixed(1)}</b>이나 달라요.</p>`; },
       r:`산과 염기가 딱 맞는 곳은 당량점, 색이 바뀌어 우리가 멈추는 곳은 끝점이에요. 둘은 거의 겹치도록 지시약을 골라요.`,
       scene:S=>{ const vs=seq(9,i=>19.8+i*.05), p=phAt(CA0,null,S.ve), fk=part("react4Beaker","fk",-260,0,{flask:1,w:88,d:88,h:96,lv:.6,liq:pcol(p),noTick:1}), B=vs.map((v,i)=>{ const q=phAt(CA0,null,v); return part("bar","c"+i,-110+i*50,0,{w:34,d:60,h:q*13,m:Math.abs(v-S.ve)<.01?"sun":q<8.2?"white":"bad",grow:1}); }); return {B:[fk,...B],L:[under(fk,pname(p),{tone:"mute"}),above(B[Math.round((S.ve-19.8)/.05)],`pH ${p.toFixed(1)}`,{tone:"sun"}),under(B[0],"19.80",{tone:"mute"}),under(B[8],"20.20",{tone:"mute"})],V:[[-260,0,130],[300,0,150]]}; }},
      {n:"농도 계산",k:"직접 해보기",h:"넣은 양에서 산의 농도가 나와요",
       b:`<p>끝점에서는 H⁺의 몰 수와 OH⁻의 몰 수가 같아요. <b>산 농도 × 산 부피 × H⁺ 수 = 염기 농도 × 염기 부피</b>로 구해요.</p>`,
       c:S=>{ const n=S.ak?2:1, nb=CB*S.vq, Ca=nb/(n*VA); return ctl(picks("산","ak",["염산 (H⁺ 1개)","황산 (H⁺ 2개)"],S.ak)+range("끝점까지 넣은 NaOH","vq",S.vq,10,40,1,S.vq+" mL","10","40"))+`<p>0.100 × ${S.vq} = ${nb.toFixed(2)} mmol, ${n} × Ca × 25.0 = ${nb.toFixed(2)}이므로 <b>Ca = ${Ca.toFixed(3)} mol/L</b>예요.</p>`; },
       r:`황산은 H⁺를 두 개 내놓아서, 같은 농도여도 염산보다 NaOH가 두 배 들어가요. 몇 개짜리 산인지 꼭 확인해요.`,
       scene:S=>{ const n=S.ak?2:1, nb=CB*S.vq, [bu,fk]=kit(S,{x:-190,v:S.vq}), a=part("bar","oh",70,0,{w:60,d:60,h:nb*40,m:"green",grow:1}), b=part("bar","hh",190,0,{w:60,d:60,h:nb*40,m:"green",grow:1}); return {B:[bu,fk,a,b],L:[above(a,`넣은 OH⁻ ${nb.toFixed(2)} mmol`,{tone:"ok"}),above(b,`산의 H⁺ ${nb.toFixed(2)} mmol`,{tone:"ok"}),under(a,"염기쪽",{tone:"mute"}),under(b,"산쪽",{tone:"mute"})],V:[[-190,0,285],[190,0,0]]}; }},
      {n:"적정 곡선",k:"직접 해보기",h:"곡선에는 산의 정보가 다 있어요",legend:"둘 다 0.100 mol/L 산 25.0 mL에 NaOH 0.100 mol/L를 넣어요.",
       b:`<p>부피와 pH를 이으면 <b>적정 곡선</b>이에요. 시작 pH는 산의 세기, 가파른 곳은 산의 양을 알려 줘요.</p>`,
       c:S=>{ const [nm,Ka,C]=ACID[S.tk], p=phAt(C,Ka,S.vc), pe=phAt(C,Ka,25); return ctl(picks("산","tk",ACID.map(t=>t[0]),S.tk)+range("넣은 NaOH","vc",S.vc,0,50,.5,S.vc.toFixed(1)+" mL","0","50"))+`<p>pH <b>${p.toFixed(2)}</b>. ${Math.abs(S.vc-25)<1?"당량점 가까이라 가파르게 올라요.":S.tk&&S.vc>8&&S.vc<17?"완충 구간이라 천천히 변해요.":S.vc<25?"산이 아직 남았어요.":"염기가 남았어요."} 당량점(25 mL)은 pH <b>${pe.toFixed(2)}</b>${S.tk?"로 7보다 높아요.":"예요."}</p>`; },
       r:`약산은 당량점에서 짝염기가 OH⁻를 내서 pH가 7보다 높아요. 반만 중화된 곳의 pH는 pKa예요.`,
       scene:S=>{ const p=plot(S,S.tk), q=phAt(ACID[S.tk][2],ACID[S.tk][1],S.vc), B=[pin("pin",S.vc,q,"sun")]; if(S.tk) B.push(pin("half",12.5,phAt(.1,KA,12.5),"acc")); const L=[...p.L,{id:"eq",x:0,y:0,z:phAt(ACID[S.tk][2],ACID[S.tk][1],25)*Z,dy:-30,text:"당량점 25 mL",tone:"mute"}]; if(S.tk) L.push({id:"hf",x:-10,y:0,z:phAt(.1,KA,12.5)*Z,dy:34,text:"pKa 4.74",tone:"mute"}); return {B,L,W:p.W,V:p.V}; }},
      {n:"지시약 고르기",k:"직접 해보기",h:"곡선의 가파른 곳에서 색이 바뀌어야 해요",legend:"색이 바뀌는 pH 구간의 한가운데에서 바뀐다고 보고 계산했어요.",
       b:`<p>지시약의 색이 바뀌는 구간이 곡선의 <b>가파른 곳</b>과 겹쳐야 끝점이 당량점과 가까워요.</p>`,
       c:S=>{ const [nm,lo,hi]=IND[S.ti], v=solve(S.ta,(lo+hi)/2), d=v-VA, [vd]=verdict(d); return ctl(picks("산","ta",ACID.map(t=>t[0]),S.ta)+picks("지시약","ti",IND.map(t=>t[0]),S.ti))+`<p>${nm}은 약 <b>${v.toFixed(2)} mL</b>에서 바뀌어요. 당량점과 <b>${(d>=0?"+":"")+d.toFixed(2)} mL</b> 차이라 <b>${vd}</b>.</p>`; },
       r:`약산은 당량점 pH가 높아서 페놀프탈레인이 알맞아요.`,
       scene:S=>{ const [nm,lo,hi]=IND[S.ti], mid=(lo+hi)/2, v=solve(S.ta,mid), pe=phAt(ACID[S.ta][2],ACID[S.ta][1],25), p=plot(S,S.ta), B=[{id:"band",x:-150,y:-16,z:lo*Z,w:300,d:32,h:(hi-lo)*Z,tone:"ghost"},pin("eq",25,pe,"acc"),pin("ind",v,mid,"sun")], [,vt]=verdict(v-VA), up=mid>=pe; return {B,L:[...p.L.filter(l=>S.ti||l.id!=="p7").map(l=>l.id==="p7"?{...l,x:S.ti===1?185:-185}:l),...(S.ti?[]:[{id:"p7",x:150,y:0,z:7*Z,dy:-14,text:"pH 7",tone:"mute"}]),{id:"ln",x:-150,y:0,z:hi*Z,dy:-30,text:`${nm} 구간`,tone:"mute"},{id:"pe",x:(25-25)*X+30,y:0,z:pe*Z,dy:up?34:-30,text:"당량점",tone:"ok"},{id:"pi",x:(v-25)*X,y:0,z:mid*Z,dy:up?-38:26,text:`끝점 ${v.toFixed(1)} mL`,tone:vt==="bad"?"bad":""}],W:p.W,V:p.V}; }},
      {n:"식초 재기",k:"직접 해보기",h:"식초 속 아세트산은 몇 %일까요?",legend:EX,
       b:`<p>식초는 진해서 <b>10배 묽혀서</b> 재요. 묽힌 식초 25.0 mL를 플라스크에 덜고, NaOH 0.100 mol/L를 끝점까지 넣어요.</p>`,
       c:S=>{ const nb=CB*S.vv, Cd=nb/VA, Co=Cd*10; return ctl(range("끝점까지 넣은 NaOH","vv",S.vv,10,30,.1,S.vv.toFixed(1)+" mL","10","30"))+`<p>NaOH ${nb.toFixed(2)} mmol = 아세트산 ${nb.toFixed(2)} mmol이라 묽힌 식초는 ${Cd.toFixed(3)} mol/L, 원래 식초는 <b>${Co.toFixed(2)} mol/L</b>예요.</p><p>100 mL에 아세트산 약 <b>${(Co*6.005).toFixed(1)} g</b>이 들어 있어요.</p>`; },
       r:`아세트산 1 mol은 약 60 g이에요. 제품마다 진하기가 달라서, 이렇게 재면 표시와 견줄 수 있어요.`,
       scene:S=>{ const b1=part("react4Beaker","b1",-290,40,{w:80,d:80,h:80,lv:.2,liq:"#f0e1b0",noTick:1}), b2=part("react4Beaker","b2",-150,40,{w:92,d:92,h:100,lv:.6,liq:"#f7efd0",noTick:1}), [bu,fk]=kit(S,{x:100,v:S.vv}); return {B:[b1,b2,bu,fk],L:[under(b1,"식초 10.0 mL",{tone:"mute"}),under(b2,"물로 100 mL",{tone:"mute"}),above(bu,"NaOH 0.100 mol/L",{tone:"sun"}),under(fk,"덜어 낸 25.0 mL",{tone:"mute"})],W:[{...link(b1,b2),flow:go2(1.6,"sun",2)},{...link(b2,bu,{gap:0}),flow:go2(1.8,"sun",2)}],V:[[-290,40,100],[100,0,285]]}; }}
    ]};
})();
const CELLV=(()=>{
  const M=[["Mg",-2.37,"Mg²⁺",5,"green"],["Zn",-.76,"Zn²⁺",5,"steel"],["Fe",-.44,"Fe²⁺",5,"navy"],["Cu",.34,"Cu²⁺",4,"card"],["Ag",.8,"Ag⁺",6,"white"]];
  const NAMES=M.map(m=>m[0]), TOP=104, DC=[1,3,5,8], QP=[[1,3],[4,2],[3,1],[2,4],[3,4],[1,2]], FARA=96485;
  const sup=n=>String(n).split("").map(c=>c==="-"?"⁻":"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const sg=v=>(v<0?"−":"")+Math.abs(v).toFixed(2), liqOf=i=>i===3?"#8dc2ee":"#dcebf6", volt=(a,b)=>Math.abs(M[a][1]-M[b][1]);
  const arch=(x1,y1,z1,x2,y2,z2,zu)=>[[x1,y1,z1],[x1,y1,zu],[x2,y2,zu],[x2,y2,z2]];
  const nern=S=>1.10-.0296*(S.cz-S.cc), zn=f=>6.54*(1-f), eOf=f=>f>=1?0:1.10-.0296*Math.log10((1+f)/(1-f));
  // 비커 둘, 가운데 측정기, 전자가 가는 도선, 소금다리
  const cell=o=>{ const L=M[o.l], R=M[o.r], bl=part("react4Beaker","bl",-170,0,{w:92,d:92,h:120,lv:.62,liq:liqOf(o.l),noTick:1,pls:[{u:0,c:L[0]}],ions:o.il??[[L[3],6]]}), br=part("react4Beaker","br",170,0,{w:92,d:92,h:120,lv:.62,liq:liqOf(o.r),noTick:1,pls:[{u:0,c:R[0]}],ions:o.ir??[[R[3],6]]}), mon=part("monitor","mon",0,0,o.icon?{icon:o.icon,c:o.c}:{text:o.text,fs:22}), d=o.dir||0, fl=rev=>d?{n:o.n??2,dur:o.dur??1.6,tone:"sun",rev}:null;
    const W=[{p:arch(-170,0,TOP,-70,0,72,150),tone:"solid",over:1,flow:fl(d<0?1:0)},{p:arch(170,0,TOP,70,0,72,150),tone:"solid",over:1,flow:fl(d>0?1:0)}];
    if(o.bridge) W.push({p:[[-145,-30,70],[-145,-30,138],[145,-30,138],[145,-30,70]],tone:"sun",over:1,flow:o.bflow&&d?{n:3,dur:2.2,tone:"green",rev:d<0?1:0}:null});
    return {B:[bl,br,mon],L:[under(bl,L[0],{tone:"mute"}),under(br,R[0],{tone:"mute"}),...(o.sign?[above(bl,o.sign[0],{tone:o.sign[0]==="(+)극"?"sun":""}),above(br,o.sign[1],{tone:o.sign[1]==="(+)극"?"sun":""})]:[]),...(o.L||[])],W,V:[[-220,0,200],[220,0,0]]}; };
  return {id:"cellvolt",title:"전지가 내는 힘",sub:"금속마다 전자를 내놓는 정도가 달라서, 두 금속을 이으면 전압이 생겨요.",legend:"25 °C, 1 mol/L 용액의 표준 환원 전위 값으로 계산했어요.",key:"전지 전압 표준 환원 전위 갈바니 전지 소금다리 네른스트 직렬 연결 건전지",
    init:()=>({step:0,m1:1,ma:1,mb:3,qa:0,qg:-1,sb:1,tt:0,cz:0,cc:0,pg:0,bt:0,nc:3,tv:1}),enter:S=>{ S.qg=-1; },
    acts:{next:S=>{ S.qa=(S.qa+1)%QP.length; S.qg=-1; }},
    goals:[["전자를 내놓는 순서",0],["두 금속의 차이가 전압",1],["+극과 −극 고르기",2],["소금다리가 하는 일",3],["농도가 달라지면",4],["전지가 다 닳을 때",5],["직렬로 전압 쌓기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["금속",M[S.m1][0],0],["E°",sg(M[S.m1][1])+" V",1]]; if(s===1) return [["전압",volt(S.ma,S.mb).toFixed(2)+" V",1]];
      if(s===2){ const [l,r]=QP[S.qa]; return [["문제",`${S.qa+1} / ${QP.length}`,0],["정답",S.qg<0?"–":(S.qg===(M[l][1]>M[r][1]?0:1))?"맞았어요":"다시 생각해요",1]]; }
      if(s===3) return [["소금다리",S.sb?"있어요":"없어요",0],["전류",S.sb?"계속 흘러요":S.tt<5?(S.tt?"점점 약해져요":"흐르기 시작"):"멈췄어요",1]];
      if(s===4) return [["Q",(10**(S.cz-S.cc)).toLocaleString("ko-KR",{maximumFractionDigits:3}),0],["전압",nern(S).toFixed(3)+" V",1]];
      if(s===5){ const f=S.pg/100; return [["아연 남음",zn(f).toFixed(2)+" g",0],["전압",eOf(f).toFixed(3)+" V",1]]; }
      const E=S.bt?1.10:1.5; return [["합친 전압",(S.nc*E).toFixed(1)+" V",1],["목표",[3,4.5,6,9][S.tv]+" V",0]]; },
    steps:[
      {n:"전자 내놓기",k:"직접 해보기",h:"금속마다 전자를 내놓는 정도가 달라요",legend:"25 °C, 1 mol/L, 수소 전극을 0 V로 잡은 값이에요. 왼쪽일수록 전자를 잘 내놓아요.",
       b:`<p>금속이 전자를 내놓으려는 정도를 숫자로 나타낸 것이 <b>표준 환원 전위</b>(E°)예요. 값이 작을수록 전자를 잘 내놓아요.</p>`,
       c:S=>{ const [nm,e,ion]=M[S.m1]; return ctl(picks("금속","m1",NAMES,S.m1))+`<p>${nm}의 E°는 <b>${sg(e)} V</b>예요. 다섯 금속 가운데 전자를 내놓기 쉬운 순서로 <b>${S.m1+1}번째</b>예요.</p><p>${ion}가 전자를 받아 금속이 되려는 힘이 ${e<0?"약해서 금속 쪽이 더 안정해요":"세서 금속이 되기 쉬워요"}.</p>`; },
       r:`마그네슘은 물과도 반응해서 물 용액 전지에는 잘 안 써요. 표의 값은 이론상의 순서로 봐요.`,
       scene:S=>{ const B=M.map((m,i)=>part("bar","m"+i,-200+i*100,0,{w:56,d:56,h:14+(.8-m[1])*40,m:m[4],grow:1})); return {B,L:[...B.map((b,i)=>under(b,M[i][0],{tone:i===S.m1?"sun":"mute"})),above(B[S.m1],`${sg(M[S.m1][1])} V`,{tone:"sun"})],V:[[-250,0,0],[250,0,170]]}; }},
      {n:"전압 계산",k:"직접 해보기",h:"두 E°의 차이가 전압이에요",
       b:`<p>두 금속을 도선으로 이으면 전압이 생겨요. <b>E°가 큰 쪽에서 작은 쪽을 빼요.</b> 차이가 클수록 센 전지예요.</p>`,
       c:S=>{ const a=M[S.ma], b=M[S.mb], hi=a[1]>=b[1]?a:b, lo=a[1]>=b[1]?b:a; return ctl(picks("왼쪽 금속","ma",NAMES,S.ma)+picks("오른쪽 금속","mb",NAMES,S.mb))+`<p>${S.ma===S.mb?"같은 금속끼리는 차이가 없어서 <b>0 V</b>예요.":`${sg(hi[1])} − (${sg(lo[1])}) = <b>${volt(S.ma,S.mb).toFixed(2)} V</b>`}</p>`; },
       r:`아연과 구리는 0.34 − (−0.76) = 1.10 V예요. 표 값은 1 mol/L 용액일 때 값이라, 농도가 달라지면 조금 변해요.`,
       scene:S=>{ const V=volt(S.ma,S.mb), d=V?(M[S.ma][1]<M[S.mb][1]?1:-1):0; return cell({l:S.ma,r:S.mb,text:V.toFixed(2)+" V",dir:d}); }},
      {n:"+극 고르기",k:"직접 해보기",h:"전자를 받는 쪽이 +극이에요",
       b:`<p>전자를 내놓는 쪽은 <b>(−)극</b>, 전자를 받는 쪽은 <b>(+)극</b>이에요. E°를 견주어 (+)극이 어느 쪽인지 맞혀 보세요.</p>`,
       c:S=>{ const [l,r]=QP[S.qa], pos=M[l][1]>M[r][1]?0:1, hi=M[pos?r:l][0], lo=M[pos?l:r][0]; return ctl(picks("(+)극은 어느 쪽일까요?","qg",["왼쪽","오른쪽"],S.qg)+act("next","다른 문제",1))+`<p>왼쪽 ${M[l][0]} (${sg(M[l][1])} V), 오른쪽 ${M[r][0]} (${sg(M[r][1])} V)</p><p>${S.qg<0?"E°가 더 큰 금속이 전자를 받아요.":S.qg===pos?`맞아요! ${hi}이 전자를 받아서 (+)극이에요.`:`${lo}이 전자를 더 잘 내놓아서 (−)극이고, ${hi}이 (+)극이에요.`}</p>`; },
       r:`전자는 (−)극에서 도선을 따라 (+)극으로 가요. 전류의 방향은 그 반대로 정했어요.`,
       scene:S=>{ const [l,r]=QP[S.qa], pos=M[l][1]>M[r][1]?0:1, ans=S.qg>=0; return cell({l,r,text:ans?volt(l,r).toFixed(2)+" V":"? V",dir:ans?(pos?1:-1):0,sign:ans?(pos?["(−)극","(+)극"]:["(+)극","(−)극"]):null}); }},
      {n:"소금다리",k:"직접 해보기",h:"이온이 오갈 길이 있어야 해요",legend:"흐른 시간에 따라 전하가 쌓이는 모습을 단순하게 그린 모형이에요.",
       b:`<p>아연 쪽은 Zn²⁺가 늘고 구리 쪽은 Cu²⁺가 줄어요. 이온이 오갈 길이 없으면 전하가 쌓여 전자가 못 가요. <b>소금다리</b>가 그 길이에요.</p>`,
       c:S=>ctl(picks("소금다리","sb",["없음","있음"],S.sb)+range("흐른 시간","tt",S.tt,0,5,1,S.tt?S.tt+" 단계":"처음","처음","오래"))+`<p>${S.sb?"K⁺는 (+)극 쪽, NO₃⁻는 (−)극 쪽으로 가서 전하를 맞춰요. 전류가 계속 흘러요.":S.tt===0?"연결한 직후라 아직은 흘러요.":S.tt<5?"전하가 쌓여서 전자가 점점 못 가요.":"전류가 <b>멈췄어요</b>."}</p>`,
       r:`소금다리 대신 얇은 막을 쓰기도 해요. 전지 반응에 끼지 않는 염을 넣어요.`,
       scene:S=>{ const on=S.sb||S.tt<5, t=S.tt; return cell({l:1,r:3,icon:on?"bolt":"x",c:on?"#ffd24d":"#ff6b57",dir:on?1:0,n:S.sb?3:Math.max(1,3-Math.floor(t/2)),dur:S.sb?1.6:1.6+t*.7,bridge:1,bflow:S.sb,il:S.sb?[[5,4],[8,4]]:[[5,3+t],[8,3]],ir:S.sb?[[4,4],[8,4]]:[[4,6-t],[8,6]],L:!S.sb&&t>=2?[{id:"pl",x:-170,y:60,z:60,dy:0,text:"(+) 전하가 쌓여요",tone:"bad"},{id:"pr",x:170,y:60,z:60,dy:0,text:"(−) 전하가 남아요",tone:"bad"}]:[]}); }},
      {n:"농도 바꾸기",k:"직접 해보기",h:"용액의 농도가 달라지면 전압도 달라져요",legend:"알갱이 수는 농도를 줄여서 나타냈어요. 25 °C 기준이에요.",
       b:`<p>농도가 달라지면 전압은 <b>E = 1.10 − 0.0296 × log Q</b>예요. Q는 [Zn²⁺] ÷ [Cu²⁺]이에요.</p>`,
       c:S=>{ const q=10**(S.cz-S.cc); return ctl(range("[Zn²⁺]","cz",S.cz,-3,0,1,"10"+sup(S.cz)+" mol/L","묽게","진하게")+range("[Cu²⁺]","cc",S.cc,-3,0,1,"10"+sup(S.cc)+" mol/L","묽게","진하게"))+`<p>Q = ${q.toLocaleString("ko-KR",{maximumFractionDigits:3})}, E = 1.10 − 0.0296 × ${S.cz-S.cc} = <b>${nern(S).toFixed(3)} V</b></p><p>${S.cz===S.cc?"Q가 1이라 표준 전압 그대로예요.":S.cz>S.cc?"Zn²⁺가 더 진해서 전압이 내려가요.":"Cu²⁺가 더 진해서 전압이 올라가요."}</p>`; },
       r:`농도를 1,000배 바꿔도 전압은 0.09 V쯤만 변해요.`,
       scene:S=>cell({l:1,r:3,text:nern(S).toFixed(3)+" V",dir:1,il:[[5,DC[S.cz+3]],[8,DC[S.cz+3]]],ir:[[4,DC[S.cc+3]],[8,DC[S.cc+3]]]})},
      {n:"다 닳을 때",k:"직접 해보기",h:"전압은 끝까지 버티다가 뚝 떨어져요",legend:"아연판 6.54 g(0.100 mol), 1 mol/L Cu²⁺ 100 mL로 이상적으로 계산한 값이에요.",
       b:`<p>전지가 일하는 동안 아연은 녹고 Cu²⁺는 줄어요. 재료를 쓴 만큼 전압은 얼마나 변할까요?</p>`,
       c:S=>{ const f=S.pg/100, E=eOf(f), Qc=2*.1*f*FARA; return ctl(range("재료를 쓴 비율","pg",S.pg,0,100,1,S.pg+"%","0%","100%"))+`<p>${S.pg>=100?"아연이 모두 녹아서 <b>전류가 멈췄어요</b>. 전압은 0 V예요.":`전압은 <b>${E.toFixed(3)} V</b>로 거의 그대로예요. 지금까지 ${num(Qc)} C의 전하가 흘렀어요.`}</p>`; },
       r:`이상적으로 계산하면 이렇게 평평하다가 뚝 떨어져요. 실제 전지는 안쪽 저항 때문에 서서히 내려가기도 해요.`,
       scene:S=>{ const f=S.pg/100, E=eOf(f), mon=part("monitor","mon",-285,0,{text:E.toFixed(2)+" V",fs:22}), a=part("bar","zn",-130,0,{w:60,d:60,h:Math.max(3,zn(f)*18),m:"steel",grow:1}), b=part("bar","cu",20,0,{w:60,d:60,h:Math.max(3,.1*(1-f)*1180),m:"card",grow:1}), c=part("bar","ev",170,0,{w:60,d:60,h:Math.max(3,E*100),m:"sun",grow:1}); return {B:[mon,a,b,c],L:[under(mon,"전압계",{tone:"mute"}),above(a,`아연 ${zn(f).toFixed(2)} g`,{tone:"mute"}),under(b,`Cu²⁺ ${(.1*(1-f)).toFixed(3)} mol`,{tone:"mute"}),above(c,`${E.toFixed(2)} V`,{tone:"sun",dy:-62})],V:[[-285,0,120],[170,0,150]]}; }},
      {n:"직렬로 쌓기",k:"직접 해보기",h:"전지를 이어 전압을 맞춰요",legend:"건전지 1.5 V는 알칼리 건전지의 표시 전압, 1.10 V는 아연-구리 전지예요.",
       b:`<p>전지를 한 줄로 이으면(<b>직렬</b>) 전압이 더해져요. 전지 하나가 E볼트면 n개는 n × E볼트예요.</p>`,
       c:S=>{ const E=S.bt?1.10:1.5, V=S.nc*E, T=[3,4.5,6,9][S.tv], d=V-T; return ctl(picks("전지 종류","bt",["건전지 1.5 V","아연-구리 1.10 V"],S.bt)+picks("목표 전압","tv",["3 V","4.5 V","6 V","9 V"],S.tv)+range("이은 개수","nc",S.nc,1,8,1,S.nc+"개","1개","8개"))+`<p>${S.nc} × ${E.toFixed(2)} = <b>${V.toFixed(2)} V</b>. ${Math.abs(d)<.05?"목표에 <b>딱 맞아요</b>!":d>0?`목표보다 ${d.toFixed(2)} V 높아요.`:`목표보다 ${(-d).toFixed(2)} V 낮아요.`}</p>`; },
       r:`자동차 납축전지는 셀 6개를 직렬로 이어 약 12 V를 내요. 배터리 공학은 ev 앱과 이어서 배워요.`,
       scene:S=>{ const E=S.bt?1.10:1.5, B=seq(S.nc,i=>part("react4Battery","bt"+i,(i-(S.nc-1)/2)*80,50,{w:46,d:46,h:70,m:S.bt?"sun":"green",text:E.toFixed(1)+"V",fs:13,delay:i*30})), mon=part("monitor","mon",0,-120,{text:(S.nc*E).toFixed(1)+" V",fs:22}); return {B:[...B,mon],L:[above(mon,`목표 ${[3,4.5,6,9][S.tv]} V`,{tone:"mute"})],V:[[-330,50,80],[330,-120,140]]}; }}
    ]};
})();

const ELYSIS=(()=>{
  const F=96485, VM=24.5, TOP=104, M2=[["은 Ag",107.87,1,"Ag"],["구리 Cu",63.55,2,"Cu"],["니켈 Ni",58.69,2,"Ni"],["아연 Zn",65.38,2,"Zn"]];
  const SALT=[["물에 황산을 조금","수소 H₂","산소 O₂","2H₂O → 2H₂ + O₂","물이 전기로 쪼개져요. 황산 같은 전해질을 조금 풀어 전기가 통하게 해요."],["황산 구리 용액","구리 Cu","산소 O₂","2CuSO₄ + 2H₂O → 2Cu + O₂ + 2H₂SO₄","Cu²⁺가 물보다 전자를 잘 받아서 음극에 구리가 붙어요."],["진한 소금물","수소 H₂","염소 Cl₂","2NaCl + 2H₂O → H₂ + Cl₂ + 2NaOH","Na⁺ 대신 물이 전자를 받아 H₂가 돼요. 양극에서는 Cl⁻가 염소가 돼요."]];
  const IMP=[["아연 Zn","녹아서 용액에 남아요","Zn은 Cu보다 전자를 잘 내놓아요. 양극에서 구리와 함께 이온이 되지만, 이 낮은 전압에서는 음극에 붙지 않고 용액에 남아요."],["철 Fe","녹아서 용액에 남아요","Fe도 Cu보다 전자를 잘 내놓아요. 이온이 되어 용액에 남고 음극 구리에는 섞이지 않아요."],["은 Ag","바닥에 가라앉아요","Ag은 Cu보다 전자를 덜 내놓아서 녹지 않아요. 구리가 녹아 나가면 알갱이로 떨어져 바닥에 쌓여요."],["금 Au","바닥에 가라앉아요","Au도 녹지 않고 떨어져요. 이 찌꺼기를 모아 다시 금속을 얻어요."]];
  const arch=(x1,y1,z1,x2,y2,z2,zu)=>[[x1,y1,z1],[x1,y1,zu],[x2,y2,zu],[x2,y2,z2]];
  const hm=s=>s<60?Math.round(s)+"초":Math.round(s/60)<60?Math.round(s/60)+"분":Math.floor(Math.round(s/60)/60)+"시간 "+(Math.round(s/60)%60)+"분";
  const gm=(I,t,M,z)=>I*t/F/z*M;
  const dirOf=S=>S.ev<1.05?1:S.ev>1.15?-1:0;
  const need=S=>{ const g=S.tg/2, I=S.tI/2, ne=g/63.55*2, Q=ne*F; return {g,I,ne,Q,t:Q/I}; };
  const bat=(x,y,o={})=>part("react4Battery","ps",x,y,{w:60,d:60,h:80,m:"green",...o});
  return {id:"electrolysis",title:"전기로 억지로 시키기",sub:"전원이 밀어 주면 저절로는 안 일어나는 반응도 시킬 수 있어요.",legend:SIM,key:"전기분해 패러데이 도금 정련 소금물 전기량 쿨롱 전해질 양극 음극",
    init:()=>({step:0,ev:.6,n2:2,ci:2,ct:30,pm:1,im:0,sl:0,tg:2,tI:2}),enter:()=>{},
    goals:[["전지와 반대로 가는 반응",0],["물의 분해와 부피비 2 : 1",1],["전기량으로 질량 구하기",2],["금속 입히기",3],["구리 정련",4],["전해질에 따라 달라지는 생성물",5],["시간과 전류 정하기",6]],
    hud:S=>{ const s=S.step; if(s===0){ const d=dirOf(S); return [["전원",S.ev.toFixed(1)+" V",0],["전자",d>0?"Zn → Cu":d<0?"Cu → Zn":"거의 멈춤",1]]; } if(s===1) return [["H₂",2*S.n2+"칸",1],["O₂",S.n2+"칸",0]];
      if(s===2){ const Q=S.ci/2*S.ct*60; return [["전하량",num(Q)+" C",0],["구리",gm(S.ci/2,S.ct*60,63.55,2).toFixed(2)+" g",1]]; } if(s===3){ const [,M,z]=M2[S.pm]; return [["같은 3,600 C로",gm(1,3600,M,z).toFixed(2)+" g",1]]; }
      if(s===4) return [["찌꺼기",S.im>1?"쌓여요":"없어요",0],["용액 속",S.im>1?"그대로":"이온이 남아요",1]]; if(s===5) return [["(−)극",SALT[S.sl][1],0],["(+)극",SALT[S.sl][2],1]];
      const a=need(S); return [["필요한 전하",num(a.Q)+" C",0],["걸리는 시간",hm(a.t),1]]; },
    steps:[
      {n:"거꾸로 가기",k:"직접 해보기",h:"전원이 이기면 반응이 거꾸로 가요",legend:"아연-구리 전지(1.10 V)에 바깥 전원을 거꾸로 걸었다고 보고 그렸어요.",
       b:`<p>전지는 저절로 일어나는 반응으로 전기를 내요. 바깥 전원이 그 전지의 전압(1.10 V)보다 세게 밀면 반응이 <b>거꾸로</b> 가요. 이게 <b>전기분해</b>예요.</p>`,
       c:S=>{ const d=dirOf(S); return ctl(range("전원 전압","ev",S.ev,0,2,.1,S.ev.toFixed(1)+" V","0 V","2 V"))+`<p>${d>0?"전지가 이겨요. 전자가 아연에서 구리로 가고, 전지는 전류를 내요.":d<0?"전원이 이겨요. 전자가 구리에서 아연으로 <b>거꾸로</b> 가요. 구리는 녹고 Zn²⁺는 아연으로 돌아가요.":"두 힘이 거의 같아서 전류가 거의 안 흘러요."}</p>`; },
       r:`충전하는 전지가 이 원리예요. 실제 물 용액에서는 물이 끼어들어서 아연이 잘 안 붙기도 해요.`,
       scene:S=>{ const d=dirOf(S), bl=part("react4Beaker","bl",-170,0,{w:92,d:92,h:120,lv:.62,liq:"#dcebf6",noTick:1,pls:[{u:0,c:"Zn"}],ions:[[5,5]]}), br=part("react4Beaker","br",170,0,{w:92,d:92,h:120,lv:.62,liq:"#8dc2ee",noTick:1,pls:[{u:0,c:"Cu"}],ions:[[4,5]]}), ps=bat(0,0,{text:S.ev.toFixed(1)+"V",fs:14}), fl=rev=>d?{n:2,dur:1.6,tone:"sun",rev}:null; return {B:[bl,br,ps],L:[under(bl,"아연",{tone:"mute"}),under(br,"구리",{tone:"mute"}),...(d?[above(bl,d>0?"산화 Zn → Zn²⁺":"환원 Zn²⁺ → Zn",{tone:d>0?"":"sun"}),above(br,d>0?"환원 Cu²⁺ → Cu":"산화 Cu → Cu²⁺",{tone:d>0?"sun":""})]:[])],W:[{p:arch(-170,0,TOP,-12,0,82,150),tone:"solid",over:1,flow:fl(d<0?1:0)},{p:arch(170,0,TOP,12,0,82,150),tone:"solid",over:1,flow:fl(d>0?1:0)},{p:[[-145,-30,70],[-145,-30,138],[145,-30,138],[145,-30,70]],tone:"sun",over:1}],V:[[-220,0,200],[220,0,0]]}; }},
      {n:"물 쪼개기",k:"직접 해보기",h:"수소가 산소의 두 배 모여요",legend:"같은 온도와 압력에서 기체 부피는 몰 수에 비례해요. 칸 수는 그림용이에요.",
       b:`<p>물에 전기를 흘리면 <b>2H₂O → 2H₂ + O₂</b>로 쪼개져요. (−)극에서는 수소가, (+)극에서는 산소가 나와요.</p>`,
       c:S=>ctl(range("모인 산소","n2",S.n2,1,5,1,S.n2+"칸","1칸","5칸"))+`<p>산소 ${S.n2}칸이 모이는 동안 수소는 <b>${2*S.n2}칸</b>이 모여요. 부피비는 계수비와 같은 <b>2 : 1</b>이에요.</p><p>물 분자 ${2*S.n2}개가 쪼개지고, 전자는 ${4*S.n2}개가 오갔어요.</p>`,
       r:`물만으로는 전기가 잘 안 통해서 황산이나 황산 나트륨을 조금 풀어요. 소금(NaCl)을 풀면 염소가 섞여 나와요.`,
       scene:S=>{ const gh=Math.min(.95,2*S.n2/11), go=Math.min(.95,S.n2/11), tube=(id,x,g)=>part("react4Beaker",id,x,0,{w:50,d:50,h:190,lv:Math.min(1,(1-g)/.92),gas:g,noTick:1,pls:[{u:0,c:"C"}]}), a=tube("th",-130,gh), b=tube("to",130,go), ps=bat(0,0,{text:"전원",fs:13}); return {B:[a,b,ps],L:[under(a,`수소 H₂ ${2*S.n2}칸`,{tone:"sun"}),under(b,`산소 O₂ ${S.n2}칸`,{tone:"mute"}),{id:"nm",x:-130,y:0,z:190,dy:-26,text:"(−)극",tone:"mute"},{id:"pp",x:130,y:0,z:190,dy:-26,text:"(+)극",tone:"mute"}],W:[{p:arch(-130,0,164,-12,0,82,225),tone:"solid",over:1,flow:{n:2,dur:1.6,tone:"sun",rev:1}},{p:arch(130,0,164,12,0,82,225),tone:"solid",over:1,flow:{n:2,dur:1.6,tone:"sun"}}],V:[[-180,0,270],[180,0,0]]}; }},
      {n:"전기량 계산",k:"직접 해보기",h:"흐른 전하로 붙은 구리의 양을 알아요",
       b:`<p>전하량은 <b>전류 × 시간</b>(C)이에요. 전자 1 mol의 전하는 약 96,485 C예요.</p>`,
       c:S=>{ const I=S.ci/2, t=S.ct*60, Q=I*t, ne=Q/F, mol=ne/2; return ctl(range("전류","ci",S.ci,1,10,1,I.toFixed(1)+" A","0.5 A","5 A")+range("시간","ct",S.ct,5,60,5,S.ct+"분","5분","60분"))+`<p>Q = ${I.toFixed(1)} × ${num(t)} = <b>${num(Q)} C</b> → 전자 ${ne.toFixed(4)} mol<br>구리 ${mol.toFixed(4)} mol(전자 2개씩) = <b>${(mol*63.55).toFixed(2)} g</b></p>`; },
       r:`구리는 1 mol이 약 63.55 g이에요. 실제로는 조금 덜 붙을 수 있어요.`,
       scene:S=>{ const I=S.ci/2, g=gm(I,S.ct*60,63.55,2), bx=-30, ps=bat(-230,0), bk=part("react4Beaker","bk",bx,0,{w:110,d:110,h:120,lv:.62,liq:"#8dc2ee",noTick:1,pls:[{u:-.45,c:"Cu"},{u:.45,c:"Cu",cc:"Cu",k:Math.min(1,g/6)}]}), bar=part("bar","mg",170,0,{w:60,d:60,h:Math.max(3,g*20),m:"card",grow:1}); return {B:[ps,bk,bar],L:[under(ps,"전원",{tone:"mute"}),under(bk,"황산 구리 용액",{tone:"mute"}),above(bar,`구리 ${g.toFixed(2)} g`,{tone:"sun"})],W:[{p:arch(-232,-8,80,bx-24,0,TOP,150),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun",rev:1}},{p:arch(-228,8,80,bx+24,0,TOP,178),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun"}}],V:[[-260,0,200],[200,0,0]]}; }},
      {n:"금속 입히기",k:"직접 해보기",h:"같은 전하라도 붙는 무게가 달라요",legend:"1 A로 1시간(3,600 C) 흘리고, 전류가 모두 도금에 쓰인다고 계산했어요.",
       b:`<p>물체를 음극에 걸고 입힐 금속 이온이 든 용액에 넣으면 표면에 금속 막이 생겨요. 이게 <b>도금</b>이에요. 전자 하나가 금속 이온 하나를 금속으로 바꿔요.</p>`,
       c:S=>{ const [nm,M,z]=M2[S.pm], g=gm(1,3600,M,z); return ctl(picks("입힐 금속","pm",M2.map(t=>t[0]),S.pm))+`<p>3,600 C는 전자 0.0373 mol이에요. ${nm.split(" ")[1]} 이온은 전자 ${z}개씩 받으니 <b>${g.toFixed(2)} g</b>이 붙어요.</p>`; },
       r:`도금에는 은, 구리, 니켈, 크롬, 금 같은 금속을 써요. 전류를 약하게 오래 흘리면 더 매끈하게 붙어요.`,
       scene:S=>{ const [,M,z,sym]=M2[S.pm], gs=M2.map(([,m,zz])=>gm(1,3600,m,zz)), g=gs[S.pm], bk=part("react4Beaker","bk",-210,0,{w:110,d:110,h:120,lv:.62,liq:sym==="Cu"?"#8dc2ee":"#dcebf6",noTick:1,pls:[{u:-.45,c:sym},{u:.45,c:"Fe",cc:sym,k:Math.min(1,g/4.1)}]}), B=gs.map((v,i)=>part("bar","g"+i,-30+i*100,0,{w:56,d:56,h:Math.max(3,v*30),m:["white","card","steel","navy"][i],grow:1})); return {B:[bk,...B],L:[under(bk,"입힐 물체(철)를 음극에",{tone:"mute"}),...B.map((b,i)=>above(b,`${gs[i].toFixed(2)} g`,{tone:i===S.pm?"sun":"mute"})),...B.map((b,i)=>under(b,M2[i][0].split(" ")[1],{tone:i===S.pm?"sun":"mute"}))],V:[[-210,0,150],[270,0,150]]}; }},
      {n:"구리 정련",k:"직접 해보기",h:"거친 구리를 깨끗한 구리로 바꿔요",legend:"양극은 불순물이 섞인 구리, 음극은 순수한 구리예요. 약한 전압으로 계산한 모형이에요.",
       b:`<p>불순물이 섞인 구리를 (+)극에, 순수한 구리판을 (−)극에 걸어요. 구리가 녹아 나가 음극에 순수하게 붙어요. 불순물은 어떻게 될까요?</p>`,
       c:S=>ctl(picks("섞여 있는 불순물","im",IMP.map(t=>t[0]),S.im))+`<p>${IMP[S.im][2]}</p><p>(+)극 Cu → Cu²⁺ + 2e⁻<br>(−)극 Cu²⁺ + 2e⁻ → Cu</p>`,
       r:`바닥에 쌓인 찌꺼기(양극 찌꺼기)에는 은과 금 같은 값진 금속이 있어요. 이 방법으로 구리는 순도 99.9% 이상이 돼요.`,
       scene:S=>{ const k=S.im>1, bx=60, ps=bat(-250,0), bk=part("react4Beaker","bk",bx,0,{w:150,d:150,h:130,lv:.62,liq:"#8dc2ee",noTick:1,pls:[{u:-.5,c:"Cu"},{u:.5,c:"Cu",cc:"Cu",k:.8}],ions:k?[[4,5]]:[[4,4],[5,4]],sed:k?[S.im===2?6:7,6]:null}), tp=130*.8*1.08, ax=bx-37, cx=bx+37; return {B:[ps,bk],L:[under(ps,"전원",{tone:"mute"}),under(bk,"황산 구리 용액",{tone:"mute"}),{id:"an",x:ax,y:0,z:tp,dy:-70,text:"(+) 거친 구리",tone:"sun"},{id:"ca",x:cx,y:0,z:tp,dy:-22,text:"(−) 순수한 구리",tone:"mute"},{id:"rs",x:bx,y:0,z:0,dy:145,text:IMP[S.im][1],tone:k?"sun":""}],W:[{p:arch(-252,-8,80,ax,0,tp,175),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun",rev:1}},{p:arch(-248,8,80,cx,0,tp,205),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun"}}],V:[[-280,0,230],[200,0,0]]}; }},
      {n:"전해질 고르기",k:"직접 해보기",h:"무엇을 녹였느냐에 따라 얻는 게 달라요",legend:"전극은 흑연이에요. 염소는 독성이라 교실에서는 하지 않아요.",
       b:`<p>같은 전기라도 용액에 든 물질에 따라 전극에서 나오는 것이 달라요. 물도 이온과 <b>겨뤄요</b>.</p>`,
       c:S=>{ const [nm,c,a,eq,why]=SALT[S.sl]; return ctl(picks("용액","sl",SALT.map(t=>t[0]),S.sl))+`<p>(−)극: <b>${c}</b>, (+)극: <b>${a}</b></p><p>${why}</p><p>${eq}</p>`; },
       r:`진한 소금물 전기분해는 공장에서 안전 설비를 갖추고 해요.`,
       scene:S=>{ const [,c,a]=SALT[S.sl], cu=S.sl===1, ps=bat(-250,0), bx=40, tp=130*.8*1.08, bk=part("react4Beaker","bk",bx,0,{w:140,d:140,h:130,lv:.62,liq:cu?"#8dc2ee":S.sl===2?"#e7f0d6":"#dcebf6",noTick:1,pls:[{u:-.5,c:"C"},{u:.5,c:"C",cc:"Cu",k:cu?.9:0}],ions:S.sl===2?[[7,3],[8,3]]:cu?[[4,5],[8,5]]:[[0,3],[8,3]]}); return {B:[ps,bk],L:[under(bk,SALT[S.sl][0],{tone:"mute"}),{id:"gc",x:bx+35,y:0,z:tp,dy:-26,text:cu?"Cu 붙음":c.split(" ")[1]+" ↑",tone:"sun"},{id:"ga",x:bx-35,y:0,z:tp,dy:-64,text:a.split(" ")[1]+" ↑",tone:""},under(ps,"전원",{tone:"mute"})],W:[{p:arch(-252,-8,80,bx-35,0,tp,175),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun"}},{p:arch(-248,8,80,bx+35,0,tp,205),tone:"solid",over:1,flow:{n:2,dur:1.8,tone:"sun",rev:1}}],V:[[-280,0,230],[190,0,0]]}; }},
      {n:"시간 정하기",k:"직접 해보기",h:"원하는 양을 입히려면 얼마나 오래?",legend:EX,
       b:`<p>거꾸로 풀어요. 구리의 양과 전류를 정하면 <b>시간 = (몰 수 × 2 × 96,485) ÷ 전류</b>예요.</p>`,
       c:S=>{ const {I,ne,Q,t}=need(S); return ctl(range("입힐 구리","tg",S.tg,1,10,1,(S.tg/2).toFixed(1)+" g","0.5 g","5 g")+range("전류","tI",S.tI,1,10,1,I.toFixed(1)+" A","0.5 A","5 A"))+`<p>구리 ${(S.tg/2/63.55).toFixed(4)} mol → 전자 ${ne.toFixed(4)} mol = ${num(Q)} C<br>${num(Q)} ÷ ${I.toFixed(1)} = ${num(t)}초, 약 <b>${hm(t)}</b>이에요.</p>`; },
       r:`전류가 너무 세면 구리가 거칠게 붙어서, 약하게 오래 입혀요.`,
       scene:S=>{ const {I,g,t}=need(S), ps=bat(-230,0,{text:I.toFixed(1)+"A",fs:14}), ck=part("clock","ck",0,0,{t:Math.min(.99,t/7200)}), bar=part("bar","mg",200,0,{w:60,d:60,h:Math.max(3,g*20),m:"card",grow:1}); return {B:[ps,ck,bar],L:[under(ps,"전류",{tone:"mute"}),under(ck,hm(t),{tone:"sun"}),above(bar,`구리 ${g.toFixed(1)} g`,{tone:"sun"})],W:[{...link(ps,ck),flow:go2(1.6,"sun",2)},{...link(ck,bar),flow:go2(1.6,"sun",2)}],V:[[-230,0,110],[200,0,0]]}; }}
    ]};
})();
