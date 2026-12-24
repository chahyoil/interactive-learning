"use strict";
/* ═════════ 1장 세는 방법 더 깊이 ═════════ */

{ /* ───── 1장 전용 부품 (discrete1*) ───── */
  const arc=(cx,cy,r,a0,a1,z,n=18)=>seq(n+1,i=>{ const t=a0+(a1-a0)*i/n; return [cx+Math.cos(t)*r,cy+Math.sin(t)*r,z]; });
  const cX=(a,b,r)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy), h=Math.sqrt(Math.max(0,r*r-d*d/4));
    const mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, nx=-dy/d*h, ny=dx/d*h; return [[mx+nx,my+ny],[mx-nx,my-ny]]; };
  const segArc=(c,p1,p2,r,z,wantLong)=>{ let a1=Math.atan2(p1[1]-c[1],p1[0]-c[0]), a2=Math.atan2(p2[1]-c[1],p2[0]-c[0]);
    let da=a2-a1; while(da>Math.PI) da-=2*Math.PI; while(da<=-Math.PI) da+=2*Math.PI;
    if(wantLong) da=da>0?da-2*Math.PI:da+2*Math.PI; return arc(c[0],c[1],r,a1,a1+da,z,14); };
  const ring=(cx,cy,r,z,c="var(--outline)",sw=2.2)=>line(arc(cx,cy,r,0,Math.PI*2,z,36),c,sw);

  // 벤 그림 판: sets(2|3), mask(칠할 영역 비트), vals(영역별 글자), lbls(모임 이름), col(영역별 색)
  ART.discrete1Venn=(w,d,h,o)=>{
    let s=cube(0,0,0,w,d,h,MAT.pad);
    const z=h, sets=o.sets||2, mask=o.mask||0, vals=o.vals||[], lbls=o.lbls||[], cols=o.col||[];
    const defFill=(i,on)=>cols[i]||(on?["rgba(122,129,240,.55)","rgba(238,176,74,.6)","rgba(85,166,109,.55)","rgba(180,65,47,.62)","rgba(142,114,201,.55)","rgba(74,159,155,.55)","rgba(238,176,74,.72)"][i%7]:"rgba(255,255,255,.5)");
    if(sets===2){
      const cx=w/2, cy=d/2, r=Math.min(w*.3,d*.39), sep=r*.56;
      // 화면 가로(x-y)로 두 원 배치: 왼쪽 A(-sep,+sep), 오른쪽 B(+sep,-sep)
      const dx=sep*.707, dy=sep*.707, A=[cx-dx,cy+dy], B=[cx+dx,cy-dy];
      const [q1,q2]=cX(A,B,r);
      // q1,q2 순서에 따라 A만/B만이 뒤집히지 않도록 중점으로 판별
      const pick=(c,other,p1,p2,wantOut)=>{ const a1=Math.atan2(p1[1]-c[1],p1[0]-c[0]), a2=Math.atan2(p2[1]-c[1],p2[0]-c[0]);
        let da=a2-a1; while(da>Math.PI) da-=2*Math.PI; while(da<=-Math.PI) da+=2*Math.PI;
        const m=[c[0]+Math.cos(a1+da/2)*r,c[1]+Math.sin(a1+da/2)*r], out=Math.hypot(m[0]-other[0],m[1]-other[1])>r;
        return segArc(c,p1,p2,r,z,out!==wantOut); };
      const polys=[
        [...pick(A,B,q1,q2,1),...pick(B,A,q2,q1,0)],
        [...pick(B,A,q1,q2,1),...pick(A,B,q2,q1,0)],
        [...pick(A,B,q1,q2,0),...pick(B,A,q2,q1,0)]
      ];
      polys.forEach((pl,i)=>{ s+=pg(pl,defFill(i,mask&(1<<i)),NOL); });
      s+=ring(A[0],A[1],r,z,"var(--acc-d)",2.4)+ring(B[0],B[1],r,z,"var(--sun-d)",2.4);
      const pts2=[[A[0]-dx*.72,A[1]+dy*.72],[B[0]+dx*.72,B[1]-dy*.72],[cx,cy]];
      vals.forEach((v,i)=>{ if(v!==undefined&&v!=="") s+=word(String(v),"T",pts2[i][0],pts2[i][1],z,o.fs||22,"#1c2940"); });
      if(lbls[0]) s+=word(lbls[0],"T",A[0]-r*.8,A[1]-r*.8,z,16,"var(--acc-d)");
      if(lbls[1]) s+=word(lbls[1],"T",B[0]-r*.8,B[1]-r*.8,z,16,"var(--sun-d)");
    } else {
      const cx=w/2, cy=d/2+6, r=Math.min(w,d)*.285, D=r*.52;
      // A 위왼쪽, B 위오른쪽, C 아래
      const angs=[Math.PI*11/12,-Math.PI*5/12,Math.PI/4];
      const C3=angs.map(a=>[cx+Math.cos(a)*D,cy+Math.sin(a)*D]);
      const pair=(i,j)=>{ const k=3-i-j, [u,v]=cX(C3[i],C3[j],r);
        return Math.hypot(u[0]-C3[k][0],u[1]-C3[k][1])<r?[u,v]:[v,u]; };
      const [I01,O01]=pair(0,1), [I12,O12]=pair(1,2), [I20,O20]=pair(2,0);
      const sideArc=(ci,p1,p2,chk,wantIn)=>{ const c=C3[ci];
        let a1=Math.atan2(p1[1]-c[1],p1[0]-c[0]), a2=Math.atan2(p2[1]-c[1],p2[0]-c[0]);
        let da=a2-a1; while(da>Math.PI) da-=2*Math.PI; while(da<=-Math.PI) da+=2*Math.PI;
        const m=[c[0]+Math.cos(a1+da/2)*r,c[1]+Math.sin(a1+da/2)*r];
        const ok=chk.every(([cj,inC])=>(Math.hypot(m[0]-C3[cj][0],m[1]-C3[cj][1])<r)===inC);
        return segArc(c,p1,p2,r,z,!ok); };
      // 0:A만, 1:B만, 2:C만, 3:AB만, 4:BC만, 5:CA만, 6:ABC
      const polys=[
        [...sideArc(0,O01,O20,[[1,false],[2,false]]),...sideArc(2,O20,I12,[[0,true]]),...sideArc(1,I12,O01,[[0,true]])],
        [...sideArc(1,O12,O01,[[0,false],[2,false]]),...sideArc(0,O01,I20,[[1,true]]),...sideArc(2,I20,O12,[[1,true]])],
        [...sideArc(2,O20,O12,[[0,false],[1,false]]),...sideArc(1,O12,I01,[[2,true]]),...sideArc(0,I01,O20,[[2,true]])],
        [...sideArc(0,O01,I20,[[1,true]]),...sideArc(2,I20,I12,[[0,true],[1,true]]),...sideArc(1,I12,O01,[[0,true]])],
        [...sideArc(1,O12,I01,[[2,true]]),...sideArc(0,I01,I20,[[1,true],[2,true]]),...sideArc(2,I20,O12,[[1,true]])],
        [...sideArc(2,O20,I12,[[0,true]]),...sideArc(1,I12,I01,[[2,true],[0,true]]),...sideArc(0,I01,O20,[[2,true]])],
        [...sideArc(0,I01,I20,[[1,true],[2,true]]),...sideArc(2,I20,I12,[[0,true],[1,true]]),...sideArc(1,I12,I01,[[0,true],[2,true]])]
      ];
      polys.forEach((pl,i)=>{ s+=pg(pl,defFill(i,mask&(1<<i)),NOL); });
      s+=ring(C3[0][0],C3[0][1],r,z,"var(--acc-d)",2.2)+ring(C3[1][0],C3[1][1],r,z,"var(--sun-d)",2.2)+ring(C3[2][0],C3[2][1],r,z,"#3b8152",2.2);
      const pos=[
        [C3[0][0]+(C3[0][0]-cx)*1.05,C3[0][1]+(C3[0][1]-cy)*1.05],
        [C3[1][0]+(C3[1][0]-cx)*1.05,C3[1][1]+(C3[1][1]-cy)*1.05],
        [C3[2][0]+(C3[2][0]-cx)*1.05,C3[2][1]+(C3[2][1]-cy)*1.05],
        [cx+(cx-C3[2][0])*1.18,cy+(cy-C3[2][1])*1.18],
        [cx+(cx-C3[0][0])*1.18,cy+(cy-C3[0][1])*1.18],
        [cx+(cx-C3[1][0])*1.18,cy+(cy-C3[1][1])*1.18],
        [cx,cy]
      ];
      vals.forEach((v,i)=>{ if(v!==undefined&&v!=="") s+=word(String(v),"T",pos[i][0],pos[i][1],z,o.fs||17,"#1c2940"); });
      const lp=angs.map((a,i)=>[C3[i][0]+Math.cos(a)*(r+13),C3[i][1]+Math.sin(a)*(r+13)]);
      lbls.forEach((t,i)=>{ if(t) s+=word(t,"T",lp[i][0],lp[i][1],z,15,["var(--acc-d)","var(--sun-d)","#3b8152"][i]); });
    }
    return s;
  };
  SIZE.discrete1Venn=[330,270,12];

  // 조합 조각: form("star"|"bar"|"hat"|"shirt"|"pants"|"gift"), m(재질), txt(글자)
  ART.discrete1Piece=(w,d,h,o)=>{
    const f=o.form||"star", m=mat(o,f==="bar"?"card":f==="star"?"sun":"acc"), t=o.txt||"";
    if(f==="star"){
      let s=cyl(w/2,d/2,0,Math.min(w,d)*.42,h*.45,m);
      s+=disc(w/2,d/2,h*.45,Math.min(w,d)*.33,"rgba(255,255,255,.22)",NOL);
      s+=ico("star","T",w/2,d/2,h*.45,Math.min(w,d)*.52,"#fff",2.2,"#fff");
      if(t) s+=word(t,"F",w/2,d*.88,h*.22,14,"#23211d");
      return s;
    }
    if(f==="bar"){
      let s=cube(w*.34,d*.08,0,w*.32,d*.84,h,m);
      s+=onT(w*.38,d*.14,w*.24,d*.72,h,"rgba(255,255,255,.32)");
      for(let i=0;i<3;i++) s+=onF(w*.39,h*(.18+i*.26),w*.22,h*.08,d*.92,"rgba(35,33,29,.22)");
      return s;
    }
    if(f==="hat"){
      const cx=w/2, cy=d/2, r=Math.min(w,d)*.45;
      let s=cyl(cx,cy,0,r,h*.14,m);
      s+=cyl(cx,cy,h*.14,r*.64,h*.64,m);
      s+=cyl(cx,cy,h*.16,r*.66,h*.16,MAT.white);
      if(t) s+=word(t,"S",cx,cy,h*.56,o.fs||17,m===MAT.sun||m===MAT.white?"#23211d":"#fff");
      return s;
    }
    if(f==="shirt"){
      const y=d*.24, D=d*.52;
      let s=cube(w*.2,y,0,w*.6,D,h*.82,m);
      s+=cube(0,y+D*.12,h*.44,w*.2,D*.76,h*.36,m);
      s+=cube(w*.8,y+D*.12,h*.44,w*.2,D*.76,h*.36,m);
      s+=onT(w*.36,y+D*.18,w*.28,D*.64,h*.82,"rgba(255,255,255,.65)");
      if(t) s+=word(t,"F",w/2,y+D,h*.42,o.fs||16,m===MAT.sun||m===MAT.white?"#23211d":"#fff");
      return s;
    }
    if(f==="pants"){
      const y=d*.28, D=d*.44;
      let s=cube(w*.16,y,0,w*.28,D,h*.62,m)+cube(w*.56,y,0,w*.28,D,h*.62,m)+cube(w*.16,y,h*.58,w*.68,D,h*.32,m);
      s+=onF(w*.18,h*.78,w*.64,h*.08,y+D,"rgba(35,33,29,.28)");
      if(t) s+=word(t,"F",w/2,y+D,h*.74,o.fs||14,"#fff");
      return s;
    }
    // gift
    let s=cube(w*.08,d*.08,0,w*.84,d*.84,h*.78,m);
    s+=onF(w*.42,0,w*.16,h*.78,d*.92,"var(--sun-l)")+onR(d*.42,0,d*.16,h*.78,w*.92,"var(--sun)");
    s+=onT(w*.42,d*.08,w*.16,d*.84,h*.78,"var(--sun-l)")+onT(w*.08,d*.42,w*.84,d*.16,h*.78,"var(--sun-l)");
    s+=cyl(w*.4,d*.5,h*.78,w*.11,h*.12,MAT.sun)+cyl(w*.6,d*.5,h*.78,w*.11,h*.12,MAT.sun);
    if(t) s+=word(t,"F",w/2,d*.92,h*.38,o.fs||18,"#23211d");
    return s;
  };
  SIZE.discrete1Piece=[56,56,54];

  // 하노이 탑 기둥: disks(아래부터 원판 크기 배열), maxN(가장 큰 원판 번호), hl(맨 위 원판 강조), txt(기둥 이름)
  ART.discrete1Hanoi=(w,d,h,o)=>{
    const mx=o.maxN||4, ds=o.disks||[], cols=["sun","green","acc","violet","bad"];
    let s=cube(0,0,0,w,d,12,MAT.card)+cyl(w/2,d/2,12,6,h-18,MAT.steel);
    const dh=Math.min(20,(h-34)/Math.max(3,mx));
    ds.forEach((sz,i)=>{
      const lift=o.hl&&i===ds.length-1?10:0, r=14+(sz/mx)*(Math.min(w,d)*.43-14), z=13+i*dh+lift;
      const cm=MAT[cols[(sz-1)%cols.length]];
      s+=cyl(w/2,d/2,z,r,dh-2,cm)+disc(w/2,d/2,z+dh-2,7,"#5b4524",NOL);
    });
    if(o.txt) s+=word(o.txt,"F",w/2,d,6,13,"#23211d");
    return s;
  };
  SIZE.discrete1Hanoi=[110,110,126];
}

/* ═════════ 1. 곱하기와 더하기, 언제 무엇을 ═════════ */
const PRODSUM=(()=>{
  const fact=n=>n<=1?1:n*fact(n-1), perm=(n,r)=>r<0||r>n?0:fact(n)/fact(n-r), comb=(n,r)=>r<0||r>n?0:fact(n)/(fact(r)*fact(n-r));
  const TOPS=[["빨강","bad"],["파랑","acc"],["노랑","sun"],["초록","green"]];
  const BOTS=[["남색","navy"],["보라","violet"],["청록","teal"],["모래","card"]];
  const QUIZ_SC=[
    {t:"김밥 3종류 중 하나 또는 라면 2종류 중 하나를 고르기",op:0,a:3,b:2,ans:5,why:"한 끼로 둘 중 하나만 고르니 3 + 2 = 5가지예요."},
    {t:"김밥 3종류 중 하나와 음료 2종류 중 하나를 함께 고르기",op:1,a:3,b:2,ans:6,why:"김밥을 고른 뒤 음료도 이어 고르니 3 × 2 = 6가지예요."},
    {t:"1층 빈자리 2곳, 2층 빈자리 3곳 중 내 자리 하나 고르기",op:0,a:2,b:3,ans:5,why:"자리는 하나만 앉으니 겹치지 않는 갈래를 더해 2 + 3 = 5곳이에요."},
    {t:"모자 2개, 셔츠 3벌 중 하나씩 골라 함께 쓰기",op:1,a:2,b:3,ans:6,why:"모자와 셔츠를 둘 다 골라야 하니 2 × 3 = 6가지예요."}
  ];
  const CHARS=[["숫자만 (10종)",10],["소문자만 (26종)",26],["숫자+소문자 (36종)",36]];
  const timeStr=n=>{ const s=n/1e6; if(s<.01) return "0.01초 미만"; if(s<60) return s.toFixed(1)+"초"; if(s<3600) return (s/60).toFixed(1)+"분"; if(s<86400) return (s/3600).toFixed(1)+"시간"; return (s/86400).toFixed(1)+"일"; };
  return {id:"product-sum",title:"곱하기와 더하기, 언제 무엇을",sub:"이어서 고르면 곱하고, 둘 중 하나만 고르면 더해요.",legend:SIM,key:"곱셈 규칙 덧셈 규칙 순열 조합 팩토리얼 비밀번호",
    init:()=>({step:0,top:3,bot:2,selT:0,selB:0,bus:3,sub:2,both:0,sc:0,guess:-1,pn:4,pr:2,cn:4,cr:2,grp:1,g:2,way:0,ch:0,len:4}),
    enter:S=>{ S.guess=-1; },
    changed:(S,k)=>{ if(k==="top"&&S.selT>=S.top) S.selT=S.top-1; if(k==="bot"&&S.selB>=S.bot) S.selB=S.bot-1; if(k==="sc") S.guess=-1; if(k==="pn"&&S.pr>S.pn) S.pr=S.pn; if(k==="cn"&&S.cr>S.cn) S.cr=S.cn; },
    goals:[["이어서 고르면 곱해요",0],["하나만 고르면 더해요",1],["순서가 있으면 순열",3],["순서가 없으면 조합",4],["두 길로 확인하고 응용하기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["상의 × 하의",`${S.top} × ${S.bot}`,0],["전체 코디",`${S.top*S.bot}가지`,1]];
      if(s===1) return [["규칙",S.both?"곱셈 규칙":"덧셈 규칙",0],["갈 수 있는 방법",`${S.both?S.bus*S.sub:S.bus+S.sub}가지`,1]];
      if(s===2){ const q=QUIZ_SC[S.sc]; return [["문제",`${S.sc+1} / 4`,0],["판정",S.guess<0?"골라 보세요":S.guess===q.op?"맞아요!":"다시 봐요",1]]; }
      if(s===3) return [["순열 P(n, r)",`P(${S.pn}, ${S.pr})`,0],["가짓수",num(perm(S.pn,S.pr))+"가지",1]];
      if(s===4) return [["순열 → 조합",`${perm(S.cn,S.cr)} ÷ ${fact(S.cr)}`,0],["조합 C(n, r)",num(comb(S.cn,S.cr))+"가지",1]];
      if(s===5){ const ans=comb(3+S.g,2)-comb(3,2); return [["방법 1 (더하기)",`${comb(S.g,1)*3+comb(S.g,2)}가지`,0],["방법 2 (빼기)",`${ans}가지`,1]]; }
      const n=Math.pow(CHARS[S.ch][1],S.len); return [["가짓수",big(n)+"가지",1],["초당 100만 회 대입",timeStr(n),0]];
    },
    steps:[
      {n:"옷 고르기",k:"직접 해보기",h:"한 일 다음에 한 일이면 곱해요",
       b:`<p>상의 하나를 고르고, 이어서 하의를 골라요. 두 일을 차례로 다 해야 할 때는 가짓수를 곱하는 <b>곱셈 규칙</b>을 써요.</p>`,
       c:S=>ctl(range("상의","top",S.top,2,4,1,S.top+"벌","2벌","4벌")+range("하의","bot",S.bot,2,4,1,S.bot+"벌","2벌","4벌"))+`<p>상의 ${S.top}벌마다 하의 ${S.bot}벌씩 짝지어 <b>${S.top} × ${S.bot} = ${S.top*S.bot}가지</b>예요. 그림의 옷을 눌러 짝을 바꿔 보세요.</p>`,
       r:`number 앱에서 만난 경우의 수 세기를, 여기서는 왜 곱하고 더하는지 규칙으로 다져요.`,
       scene:S=>{
         const ts=seq(S.top,i=>part("discrete1Piece","t"+i,-250,(i-(S.top-1)/2)*88,{form:"shirt",m:TOPS[i][1],txt:String(i+1),hit:["selT",i]}));
         const bs=seq(S.bot,j=>part("discrete1Piece","b"+j,-80,(j-(S.bot-1)/2)*88,{form:"pants",m:BOTS[j][1],txt:String(j+1),hit:["selB",j]}));
         const grid=[]; for(let i=0;i<S.top;i++) for(let j=0;j<S.bot;j++) grid.push({id:`g${i}_${j}`,x:70+j*54,y:-((S.top-1)*50)/2+i*50-20,z:0,w:42,d:38,h:i===S.selT&&j===S.selB?34:14,face:`${i+1}-${j+1}`,fs:14,tone:i===S.selT&&j===S.selB?"sun":i===S.selT?"acc":""});
         return {B:[...ts,...bs,...grid],L:[under(ts[S.top-1],`상의 ${S.top}벌`),under(bs[S.bot-1],`하의 ${S.bot}벌`),{id:"tot",x:70+(S.bot-1)*27+21,y:-((S.top-1)*50)/2-20,z:34,dy:-34,text:`모두 ${S.top*S.bot}가지`,tone:"sun"}],W:[{...link(ts[S.selT],bs[S.selB],{at:-165}),flow:go2(1.4)}],V:[[-250,-160,0],[270,150,0]]};
       }},
      {n:"둘 중 하나",k:"직접 해보기",h:"겹치지 않는 갈래면 더해요",
       b:`<p>버스나 지하철 중 <b>하나만</b> 타요. 겹치지 않는 갈래는 가짓수를 더하는 <b>덧셈 규칙</b>을 써요.</p>`,
       c:S=>ctl(picks("이동 방식","both",["하나만 타기 (+)","환승 둘 다 (×)"],S.both)+GAP+range("버스 노선","bus",S.bus,1,4,1,S.bus+"개","1개","4개")+range("지하철 노선","sub",S.sub,1,4,1,S.sub+"개","1개","4개"))+`<p>${S.both?`버스를 타고 환승해 지하철로 갈아타니 <b>${S.bus} × ${S.sub} = ${S.bus*S.sub}가지</b>예요.`:`버스 ${S.bus}개와 지하철 ${S.sub}개 중 하나만 고르니 <b>${S.bus} + ${S.sub} = ${S.bus+S.sub}가지</b>예요.`}</p>`,
       scene:S=>{
         const h=part("tower","home",-270,0,{w:72,d:66,h:90,m:"white"}), sc=part("tower","sch",270,0,{w:72,d:66,h:96,m:"acc"});
         if(!S.both){
           const bs=seq(S.bus,i=>part("pack","bu"+i,-40+i*12,-140+i*42,{w:44,d:34,h:24,m:"sun",text:"B"+(i+1),fs:13}));
           const ss=seq(S.sub,i=>part("pack","su"+i,-40+i*12,60+i*42,{w:44,d:34,h:24,m:"green",text:"S"+(i+1),fs:13}));
           return {B:[h,sc,...bs,...ss],L:[under(h,"집"),under(sc,"학교"),above(bs[0],`버스 ${S.bus}개`,{tone:"sun"}),under(ss[S.sub-1],`지하철 ${S.sub}개`,{tone:"ok"})],W:[...bs.map(b=>link(h,b,{at:-155})),...bs.map(b=>link(b,sc,{at:155})),...ss.map(b=>link(h,b,{at:-155})),...ss.map(b=>link(b,sc,{at:155}))],V:[[-270,-160,0],[270,210,0]]};
         }
         const mid=part("hub","mid",0,0,{w:74,d:68,h:30,m:"sun",icon:"split"});
         const bs=seq(S.bus,i=>part("pack","bu"+i,-135,(i-(S.bus-1)/2)*58,{w:40,d:32,h:22,m:"sun",text:"B"+(i+1),fs:12}));
         const ss=seq(S.sub,i=>part("pack","su"+i,135,(i-(S.sub-1)/2)*58,{w:40,d:32,h:22,m:"green",text:"S"+(i+1),fs:12}));
         return {B:[h,mid,sc,...bs,...ss],L:[under(h,"집"),above(mid,"환승역",{tone:"sun"}),under(sc,"학교")],W:[...bs.map(b=>link(h,b,{at:-205})),...bs.map(b=>link(b,mid,{at:-68})),...ss.map(b=>link(mid,b,{at:68})),...ss.map(b=>link(b,sc,{at:205}))],V:[[-270,-150,0],[270,150,0]]};
       }},
      {n:"구분 연습",k:"직접 해보기",h:"이 상황은 곱할까요, 더할까요?",
       b:`<p>말 속에 <b>‘또는’</b>(둘 중 하나)이 숨었는지, <b>‘그리고’</b>(차례로 둘 다)가 숨었는지 따져 직접 골라 보세요.</p>`,
       c:S=>{ const q=QUIZ_SC[S.sc]; return ctl(picks("상황 고르기","sc",["1번","2번","3번","4번"],S.sc)+GAP+`<p class="ans"><b>문제 ${S.sc+1}</b>${q.t}</p>`+picks("어느 규칙일까요?","guess",["더하기 (+)","곱하기 (×)"],S.guess))+`<p>${S.guess<0?"먼저 더하기와 곱하기 중 하나를 골라 보세요.":S.guess===q.op?`<b>맞아요!</b> ${q.why}`:`아쉬워요. ${q.why}`}</p>`; },
       scene:S=>{
         const q=QUIZ_SC[S.sc], ok=S.guess===q.op, bad=S.guess>=0&&!ok;
         const A=seq(q.a,i=>part("pack","qa"+i,-160,(i-(q.a-1)/2)*66,{w:44,d:38,h:28,m:"acc",text:String(i+1),fs:14}));
         const B=seq(q.b,i=>part("pack","qb"+i,q.op?20:-160+(i)*0+180,(i-(q.b-1)/2)*66,{w:44,d:38,h:28,m:"sun",text:String(i+1),fs:14}));
         const res=part("bar","qr",200,0,{w:72,d:62,h:S.guess<0?36:14+q.ans*16,m:ok?"green":bad?"bad":"steel",grow:1});
         const W=q.op?A.map(a=>link(a,B[0],{at:-70})).concat(B.map(b=>link(b,res,{at:110}))):[...A.map(a=>link(a,res,{at:20})),...B.map(b=>link(b,res,{at:110}))];
         return {B:[...A,...B,res],L:[above(A[0],`첫 묶음 ${q.a}개`),under(B[q.b-1],`둘째 묶음 ${q.b}개`,{tone:"sun"}),above(res,S.guess<0?"?":`${q.ans}가지`,{tone:ok?"ok":bad?"bad":"mute"})],W,V:[[-180,-130,0],[230,130,0]]};
       }},
      {n:"순서가 있을 때",k:"직접 해보기",h:"줄 세우기는 순열이에요",
       b:`<p>달리기 선수 중 1등, 2등, 3등을 뽑아요. 한 번 뽑힌 선수는 다음 자리에 못 서니 숫자가 1씩 줄며 곱해지는 <b>순열</b>이에요.</p>`,
       c:S=>{ const facs=seq(S.pr,i=>S.pn-i).join(" × "); return ctl(pickN("전체 선수 n","pn",[3,4,5],S.pn,"명")+GAP+pickN("시상 자리 r","pr",[1,2,3].filter(v=>v<=S.pn),S.pr,"자리"))+`<p>P(${S.pn}, ${S.pr}) = ${facs} = <b>${num(perm(S.pn,S.pr))}가지</b>예요. 자리마다 남은 후보 수가 하나씩 줄어요.</p>`; },
       r:`n명 모두를 한 줄로 세우면 n × (n−1) × … × 1이 되고, 이것을 n! (계승)이라고 써요.`,
       scene:S=>{
         const ps=seq(S.pn,i=>part("person","p"+i,-240,(i-(S.pn-1)/2)*66,{h:52,m:["acc","sun","green","violet","bad"][i]}));
         const slots=seq(S.pr,j=>part("bar","sl"+j,30+j*105,0,{w:74,d:64,h:100-j*22,m:j===0?"sun":j===1?"steel":"card"}));
         return {B:[...ps,...slots],L:[under(ps[S.pn-1],`후보 ${S.pn}명`),...slots.map((b,j)=>above(b,`${j+1}등 · ${S.pn-j}명 중 1`,{tone:j===0?"sun":"mute"}))],W:slots.map((b,j)=>link(ps[Math.min(j,S.pn-1)],b,{at:-100})),V:[[-240,-160,0],[260,150,0]]};
       }},
      {n:"순서가 없을 때",k:"직접 해보기",h:"대표 뽑기는 겹친 순서를 나눠요",
       b:`<p>청소 당번처럼 순서가 상관없으면 같은 모둠이 r!번 겹쳐 세어져요. 순열을 r!로 나눈 것이 <b>조합</b> C(n, r)이에요.</p>`,
       c:S=>ctl(pickN("학생 수 n","cn",[3,4,5,6],S.cn,"명")+GAP+pickN("뽑을 수 r","cr",[2,3],S.cr,"명")+GAP+picks("보기","grp",["순서대로 다 세기 (순열)","같은 모둠 묶기 (조합)"],S.grp))+`<p>순열 ${perm(S.cn,S.cr)}가지를 한 모둠의 줄 세우기 수 <b>${S.cr}! = ${fact(S.cr)}</b>로 나누면 <b>C(${S.cn}, ${S.cr}) = ${comb(S.cn,S.cr)}가지</b>예요.</p>`,
       scene:S=>{
         const k=comb(S.cn,S.cr), gsz=fact(S.cr), showG=Math.min(6,k);
         const B=[], L=[];
         for(let i=0;i<showG;i++){
           const cx=-210+(i%3)*210, cy=-75+Math.floor(i/3)*155;
           if(S.grp){
             const pd=part("pad","pd"+i,cx,cy,{w:155,d:95,h:8});
             B.push(pd);
             const b=part("pack","cm"+i,cx,cy,{z:8,w:62,d:50,h:34,m:"acc",text:`모둠 ${i+1}`,fs:13});
             B.push(b);
           } else {
             const cols=Math.min(3,gsz);
             for(let j=0;j<gsz;j++) B.push(part("pack",`pm${i}_${j}`,cx-42+(j%cols)*42,cy-22+Math.floor(j/cols)*44,{w:32,d:32,h:24,m:["sun","acc","green","violet","teal","card"][j%6],text:String(j+1),fs:12}));
           }
         }
         L.push({id:"ct",x:0,y:-150,z:42,dy:-26,text:S.grp?`같은 모둠 ${k}가지${k>6?" (6개만 표시)":""}`:`순서까지 ${perm(S.cn,S.cr)}가지 (모둠당 ${gsz}개 겹침)`,tone:S.grp?"ok":"sun"});
         return {B,L,V:[[-280,-150,0],[280,150,0]]};
       }},
      {n:"두 방법 비교",k:"직접 해보기",h:"같은 문제를 두 길로 세어 확인해요",
       b:`<p>남학생 3명과 여학생 몇 명 중 2명을 뽑을 때, <b>여학생이 적어도 1명</b> 들어가게 뽑는 수를 두 방법으로 세어 봐요.</p>`,
       c:S=>{ const m1a=S.g*3, m1b=comb(S.g,2), tot=comb(3+S.g,2), bad=comb(3,2);
         return ctl(range("여학생 수","g",S.g,1,3,1,S.g+"명","1명","3명")+picks("세는 방법","way",["방법 1: 나누어 더하기","방법 2: 전체에서 빼기"],S.way))+`<p>${S.way?`전체 C(${3+S.g},2)=${tot}에서 남학생만 2명인 C(3,2)=${bad}를 빼면 <b>${tot-bad}가지</b>예요.`:`(여1·남1) ${m1a}가지 + (여2) ${m1b}가지 = <b>${m1a+m1b}가지</b>예요.`}</p>`; },
       r:`같은 답을 두 방법으로 얻어 일치하면, 빠뜨리거나 두 번 센 곳이 없다는 든든한 검산이 돼요.`,
       scene:S=>{
         const m1a=S.g*3, m1b=comb(S.g,2), tot=comb(3+S.g,2), bad=3, ans=tot-bad;
         if(!S.way){
           const b1=part("bar","w1",-170,0,{w:84,d:70,h:12+m1a*11,m:"acc",grow:1});
           const b2=part("bar","w2",-20,0,{w:84,d:70,h:Math.max(8,12+m1b*11),m:"sun",grow:1});
           const b3=part("bar","w3",170,0,{w:92,d:74,h:12+ans*11,m:"green",grow:1});
           return {B:[b1,b2,b3],L:[above(b1,`여1·남1 = ${m1a}`),under(b2,`여2 = ${m1b}`,{tone:"sun"}),above(b3,`합 ${ans}가지`,{tone:"ok"})],W:[link(b1,b3,{at:70})],V:[[170,0,180]]};
         }
         const b1=part("bar","w1",-170,0,{w:84,d:70,h:12+tot*11,m:"navy",grow:1});
         const b2=part("bar","w2",-20,0,{w:84,d:70,h:12+bad*11,m:"bad",grow:1});
         const b3=part("bar","w3",170,0,{w:92,d:74,h:12+ans*11,m:"green",grow:1});
         return {B:[b1,b2,b3],L:[above(b1,`전체 ${tot}`),under(b2,`남2 제외 −${bad}`,{tone:"bad"}),above(b3,`남은 ${ans}가지`,{tone:"ok"})],W:[link(b1,b3,{at:70})],V:[[170,0,180]]};
       }},
      {n:"비밀번호",k:"직접 해보기",h:"자리마다 곱하면 가짓수가 폭발해요",
       b:`<p>비밀번호는 같은 문자를 또 써도 돼요. 자리마다 선택지가 거듭 곱해져 <b>문자 수<sup>길이</sup></b>가 돼요.</p>`,
       c:S=>{ const base=CHARS[S.ch][1], n=Math.pow(base,S.len); return ctl(picks("쓸 수 있는 문자","ch",CHARS.map(c=>c[0]),S.ch)+GAP+range("비밀번호 길이","len",S.len,3,6,1,S.len+"자리","3자리","6자리"))+`<p>${base}<sup>${S.len}</sup> = <b>${big(n)}가지</b>예요. 1초에 100만 개를 대입하면 모두 확인하는 데 <b>${timeStr(n)}</b> 걸려요.</p>`; },
       r:`문자 종류를 늘리는 것보다 길이를 한 두 자리 늘리는 편이 가짓수를 훨씬 빠르게 키워 줘요.`,
       scene:S=>{
         const base=CHARS[S.ch][1], n=Math.pow(base,S.len), sf=part("safe","sf",-230,0,{w:84,d:74,h:88,m:"acc",icon:"lock"});
         const dials=seq(S.len,i=>({id:"dl"+i,x:-110+i*56,y:-24,z:0,w:44,d:48,h:46,face:String(base),fs:17,tone:i===S.len-1?"sun":"acc"}));
         const br=part("bar","pw",250,0,{w:74,d:66,h:Math.min(180,14+Math.log10(n)*18),m:n>1e8?"green":n>1e5?"sun":"bad",grow:1});
         return {B:[sf,...dials,br],L:[under(sf,"자물쇠"),above(br,big(n)+"가지",{tone:n>1e8?"ok":"sun"}),{id:"dm",x:-110+(S.len-1)*28+22,y:60,z:0,dy:44,text:`${base}을 ${S.len}번 곱해요`,tone:"mute"}],W:[link(sf,br,{at:180})],V:[[250,0,190]]};
       }}
    ]};
})();

/* ═════════ 2. 겹친 것은 한 번만: 포함과 배제 ═════════ */
const INCLEX=(()=>{
  const PAIRS=[[2,3],[3,5],[2,5]];
  const ERRS=[
    {t:"1~100 중 2의 배수(50개) + 4의 배수(25개) = 75개",bad:75,ok:50,why:"4의 배수 25개는 이미 2의 배수에 모두 들어 있어요. 겹침 25를 빼야 50개예요."},
    {t:"세 모임 합을 구할 때 둘씩 겹침만 빼고 끝냄",bad:0,ok:1,why:"가운데 3겹침이 세 번 더해지고 세 번 빠져 0번 남았어요. 마지막에 한 번 더해야 해요."},
    {t:"전체 18명 중 A가 12명, B가 10명인데 겹침을 0명이라 적음",bad:22,ok:4,why:"12 + 10 = 22가 전체 18명을 넘어요. 최소 4명은 A와 B에 둘 다 속해야 해요."}
  ];
  return {id:"inclusion-exclusion",title:"겹친 것은 한 번만: 포함과 배제",sub:"둘을 그냥 더하면 겹친 곳이 두 번 들어가요. 한 번 빼 줘야 맞아요.",legend:SIM,key:"포함 배제 벤 다이어그램 교집합 합집합 공배수",
    init:()=>({step:0,cA:1,cB:0,a:6,b:5,ab:2,st3:0,only:3,pair:2,abc:1,N:100,pr:0,ca:16,cb:14,cab:5,err:0,fix:0}),
    enter:S=>{ S.cA=1; S.cB=0; S.fix=0; },
    acts:{
      togA:S=>{ S.cA=S.cA?0:1; }, togB:S=>{ S.cB=S.cB?0:1; }, clr:S=>{ S.cA=0; S.cB=0; }
    },
    changed:(S,k)=>{
      if(k==="hitR"){ if(S.hitR===0) S.cA=S.cA?0:1; else if(S.hitR===1) S.cB=S.cB?0:1; else { S.cA=1; S.cB=1; } }
      if(k==="a"||k==="b") S.ab=Math.min(S.ab,S.a,S.b);
      if(k==="ca"||k==="cb"||k==="cab"){ S.cab=Math.min(S.cab,S.ca,S.cb); const minO=Math.max(0,S.ca+S.cb-30); if(S.cab<minO) S.cab=minO; }
      if(k==="err") S.fix=0;
    },
    goals:[["겹친 곳이 두 번 세어져요",0],["합에서 교집합 빼기",1],["세 모임은 더하고 빼고 더하기",2],["배수 세기에 쓰기",4],["동아리 문제와 흔한 실수",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const ov=S.cA+S.cB; return [["칠한 모임",`${S.cA?"축구 ":""}${S.cB?"농구":""}`||"없음",0],["겹친 칸 세어진 횟수",ov+"번",ov===2?1:0]]; }
      if(s===1) return [["그냥 더하면",`${S.a+S.b}명`,0],["진짜 합집합",`${S.a+S.b-S.ab}명`,1]];
      if(s===2) return [["가운데 3겹침 횟수",["3번","0번","1번"][S.st3]+"",1],["현재 상태",["겹침 과다","가운데 누락","모두 1번!"][S.st3],0]];
      if(s===3){ const A=S.only+2*S.pair+S.abc, AB=S.pair+S.abc, u=3*A-3*AB+S.abc; return [["공식 계산",`3×${A} − 3×${AB} + ${S.abc}`,0],["합집합 크기",u+"명",1]]; }
      if(s===4){ const [p,q]=PAIRS[S.pr], a=Math.floor(S.N/p), b=Math.floor(S.N/q), c=Math.floor(S.N/(p*q)); return [["배수 합 − 공배수",`${a} + ${b} − ${c}`,0],["결과",`${a+b-c}개`,1]]; }
      if(s===5){ const u=S.ca+S.cb-S.cab; return [["동아리 가입",u+"명",0],["미가입 학생",`${30-u}명`,1]]; }
      return [["상태",S.fix?"고쳤어요":"틀린 풀이",1]];
    },
    steps:[
      {n:"두 번 센 곳",k:"직접 해보기",h:"두 모임을 더하면 겹친 곳이 두 번 들어가요",
       b:`<p>축구부 5명, 농구부 4명, 둘 다 하는 학생 2명이 있어요. 그림의 칸이나 버튼을 눌러 모임을 칠해 보세요.</p>`,
       c:S=>ctl(act("togA",S.cA?"축구부 지우기":"축구부 칠하기")+act("togB",S.cB?"농구부 지우기":"농구부 칠하기",1))+`<p>${S.cA&&S.cB?"둘 다 칠하니 가운데 2명이 <b>2번</b> 세어졌어요. 5 + 4 = 9가 아니라 실제 인원은 7명이에요.":S.cA?"축구부 5명(3 + 2)을 칠했어요. 이제 농구부도 칠해 보세요.":S.cB?"농구부 4명(2 + 2)을 칠했어요. 이제 축구부도 칠해 보세요.":"모임을 하나씩 칠해 보며 가운데가 몇 번 겹치는지 확인해요."}</p>`,
       scene:S=>{
         const mask=(S.cA?1:0)|(S.cB?2:0)|((S.cA||S.cB)?4:0), ov=S.cA+S.cB;
         const col=[S.cA?"rgba(122,129,240,.55)":"rgba(255,255,255,.5)",S.cB?"rgba(238,176,74,.6)":"rgba(255,255,255,.5)",ov===2?"rgba(180,65,47,.72)":ov===1?"rgba(122,129,240,.5)":"rgba(255,255,255,.5)"];
         const v=part("discrete1Venn","vn",0,0,{sets:2,mask,col,vals:[S.cA?"3 (1번)":"3",S.cB?"2 (1번)":"2",ov===2?"2 (2번!)":ov===1?"2 (1번)":"2"],lbls:["축구 5","농구 4"],fs:16});
         // 클릭 가능한 3개의 투명 히트 패드
         const hA={id:"hA",x:-95,y:39,z:12,w:56,d:56,h:8,tone:"ghost",hit:["hitR",0]};
         const hB={id:"hB",x:39,y:-95,z:12,w:56,d:56,h:8,tone:"ghost",hit:["hitR",1]};
         const hM={id:"hM",x:-28,y:-28,z:12,w:56,d:56,h:8,tone:"ghost",hit:["hitR",2]};
         return {B:[v,hA,hB,hM],L:[above(v,ov===2?"가운데 2명이 두 번 세어졌어요!":"벤 그림 칸을 눌러 칠해 보세요",{tone:ov===2?"bad":"sun",dy:-86}),under(v,"축구 ∪ 농구 = 7명")]};
       }},
      {n:"합 − 교집합",k:"직접 해보기",h:"더한 뒤 겹친 만큼 한 번 빼요",
       b:`<p>두 모임의 전체 수는 <b>|A| + |B| − |A∩B|</b>예요. 이렇게 더하고 빼서 겹침을 바로잡는 법을 <b>포함 배제 원리</b>라고 해요.</p>`,
       c:S=>{ const mx=Math.min(S.a,S.b), u=S.a+S.b-S.ab; return ctl(range("모임 A","a",S.a,3,10,1,S.a+"명","3명","10명")+range("모임 B","b",S.b,3,10,1,S.b+"명","3명","10명")+range("겹친 수 A∩B","ab",S.ab,0,mx,1,S.ab+"명","0명",mx+"명"))+`<p>${S.a} + ${S.b} − ${S.ab} = <b>${u}명</b>이에요. ${S.ab===0?"겹침이 없으면 그냥 덧셈 규칙과 같아요.":S.ab===mx?"한 모임이 다른 모임 안에 쏙 들어갔어요.":"겹친 "+S.ab+"명을 딱 한 번만 뺐어요."}</p>`; },
       scene:S=>{
         const u=S.a+S.b-S.ab;
         const v=part("discrete1Venn","vn",-105,0,{w:280,d:230,sets:2,mask:7,col:["rgba(122,129,240,.5)","rgba(238,176,74,.55)","rgba(85,166,109,.6)"],vals:[S.a-S.ab,S.b-S.ab,S.ab],lbls:["A "+S.a,"B "+S.b]});
         const b1=part("bar","b1",130,-60,{w:58,d:50,h:10+(S.a+S.b)*8,m:"navy",grow:1});
         const b2=part("bar","b2",225,50,{w:58,d:50,h:10+u*8,m:"green",grow:1});
         return {B:[v,b1,b2],L:[under(v,`A=${S.a}, B=${S.b}, 겹침=${S.ab}`),above(b1,`합 ${S.a+S.b}`),above(b2,`진짜 ${u}`,{tone:"ok"})],V:[[240,50,180]]};
       }},
      {n:"세 모임 원리",k:"직접 해보기",h:"더하고, 빼고, 가운데를 다시 더해요",
       b:`<p>모임이 셋이면 둘씩 겹친 곳을 뺄 때 <b>셋 다 겹친 가운데</b>가 세 번 빠져 0번이 돼요. 그래서 마지막에 한 번 다시 더해요.</p>`,
       c:S=>ctl(picks("계산 단계","st3",["① 셋 다 더하기(+)","② 둘씩 겹침 빼기(−)","③ 셋 겹침 더하기(+)"],S.st3))+`<p>${["가운데 칸은 A, B, C에 다 들어 있어서 <b>3번</b> 세어졌어요. 둘만 겹친 칸은 2번이에요.","둘씩 겹침(A∩B, B∩C, C∩A)을 빼니 가운데 칸이 3 − 3 = <b>0번</b>으로 비어 버렸어요!","가운데(A∩B∩C)를 한 번 다시 더하면 <b>7칸 모두 딱 1번씩</b> 세어져요."][S.st3]}</p>`,
       scene:S=>{
         const cnts=[[1,1,1,2,2,2,3],[1,1,1,1,1,1,0],[1,1,1,1,1,1,1]][S.st3];
         const col=cnts.map(c=>c===1?"rgba(85,166,109,.58)":c===0?"rgba(255,255,255,.72)":c===2?"rgba(238,176,74,.68)":"rgba(180,65,47,.72)");
         const v=part("discrete1Venn","vn3",0,0,{w:330,d:280,sets:3,mask:127,col,vals:cnts.map(c=>c+"번"),lbls:["A","B","C"],fs:16});
         return {B:[v],L:[above(v,["+A +B +C (가운데 3번)","−AB −BC −CA (가운데 0번!)","+ABC (모든 칸 1번!)"][S.st3],{tone:["sun","bad","ok"][S.st3],dy:-96})]};
       }},
      {n:"세 모임 계산",k:"직접 해보기",h:"숫자를 바꿔 세 모임 식을 확인해요",
       b:`<p>한 모임만, 둘만 겹침, 셋 다 겹침의 인원을 바꿔 보세요. 포함 배제 공식이 <b>7칸의 합</b>과 늘 일치해요.</p>`,
       c:S=>{ const A=S.only+2*S.pair+S.abc, AB=S.pair+S.abc, tot=3*S.only+3*S.pair+S.abc;
         return ctl(range("한 모임만 (각 칸)","only",S.only,1,5,1,S.only+"명","1명","5명")+range("둘만 겹침 (각 칸)","pair",S.pair,0,3,1,S.pair+"명","0명","3명")+range("셋 다 겹침 (가운데)","abc",S.abc,0,4,1,S.abc+"명","0명","4명"))+`<p>각 모임 ${A}명, 둘씩 겹침 ${AB}명이에요. 3×${A} − 3×${AB} + ${S.abc} = <b>${tot}명</b>으로 7칸 합과 딱 같아요.</p>`; },
       scene:S=>{
         const tot=3*S.only+3*S.pair+S.abc;
         const v=part("discrete1Venn","vn3",-95,0,{w:300,d:255,sets:3,mask:127,col:["rgba(122,129,240,.45)","rgba(238,176,74,.5)","rgba(85,166,109,.45)","rgba(142,114,201,.55)","rgba(74,159,155,.55)","rgba(122,129,240,.6)","rgba(180,65,47,.6)"],vals:[S.only,S.only,S.only,S.pair,S.pair,S.pair,S.abc],lbls:["A","B","C"],fs:17});
         const br=part("bar","bt",195,0,{w:76,d:66,h:12+tot*5.5,m:"green",grow:1});
         return {B:[v,br],L:[under(v,"7개 칸의 실제 인원"),above(br,`전체 ${tot}명`,{tone:"ok"})],V:[[210,0,190]]};
       }},
      {n:"배수 세기",k:"직접 해보기",h:"1부터 N까지 두 수의 배수를 세어요",
       b:`<p>1부터 N까지 p의 배수 또는 q의 배수를 세어 봐요. 두 수의 <b>공배수</b>가 양쪽에 다 들어 있어서 한 번 빼 줘야 해요.</p>`,
       c:S=>{ const [p,q]=PAIRS[S.pr], a=Math.floor(S.N/p), b=Math.floor(S.N/q), c=Math.floor(S.N/(p*q));
         return ctl(picks("배수 고르기","pr",["2 또는 3","3 또는 5","2 또는 5"],S.pr)+GAP+range("끝 숫자 N","N",S.N,12,100,2,S.N+"까지","12","100"))+`<p>${p}의 배수 ${a}개 + ${q}의 배수 ${b}개 − ${p*q}의 배수 ${c}개 = <b>${a+b-c}개</b>예요. 그림은 앞의 1~24를 색칠했어요.</p>`; },
       r:`소수 개수를 세거나, 서로소인 수의 개수(오일러 파이 함수)를 구할 때도 같은 포함 배제를 써요.`,
       scene:S=>{
         const [p,q]=PAIRS[S.pr], lim=Math.min(24,S.N), B=[];
         for(let i=1;i<=lim;i++){
           const dp=i%p===0, dq=i%q===0, col=dp&&dq?"bad":dp?"acc":dq?"sun":"";
           B.push({id:"n"+i,x:-188+((i-1)%6)*66,y:-112+Math.floor((i-1)/6)*66,z:0,w:46,d:46,h:dp&&dq?26:dp||dq?18:10,top:String(i),ts:16,tone:col});
         }
         return {B,L:[{id:"lg",x:-140,y:-150,z:26,dy:-28,text:`파랑:${p}배수 · 노랑:${q}배수 · 빨강:${p*q}공배수`,tone:"sun"},{id:"rs",x:150,y:150,z:0,dy:28,text:`1~${S.N} 중 ${Math.floor(S.N/p)+Math.floor(S.N/q)-Math.floor(S.N/(p*q))}개`,tone:"ok"}],V:[[-200,-160,0],[200,170,0]]};
       }},
      {n:"동아리 조사",k:"직접 해보기",h:"아무 곳에도 안 든 학생을 구해요",
       b:`<p>학급 <b>30명</b> 중 코딩부와 미술부 인원을 조사했어요. 전체에서 합집합을 빼면 둘 다 안 든 학생 수가 나와요.</p>`,
       c:S=>{ const u=S.ca+S.cb-S.cab, out=30-u, mn=Math.max(0,S.ca+S.cb-30), mx=Math.min(S.ca,S.cb);
         return ctl(range("코딩부","ca",S.ca,8,20,1,S.ca+"명","8","20")+range("미술부","cb",S.cb,8,20,1,S.cb+"명","8","20")+range("둘 다 가입","cab",S.cab,mn,mx,1,S.cab+"명",mn+"",mx+""))+`<p>가입자는 ${S.ca} + ${S.cb} − ${S.cab} = <b>${u}명</b>이에요. 따라서 둘 다 안 든 학생은 30 − ${u} = <b>${out}명</b>이에요.</p>`; },
       scene:S=>{
         const u=S.ca+S.cb-S.cab, out=30-u;
         const v=part("discrete1Venn","vn",-85,0,{w:270,d:220,sets:2,mask:7,col:["rgba(122,129,240,.5)","rgba(238,176,74,.55)","rgba(85,166,109,.6)"],vals:[S.ca-S.cab,S.cb-S.cab,S.cab],lbls:["코딩","미술"]});
         const cr=out?part("crowd","out",200,0,{w:125,d:110,n:Math.min(12,out)}):part("pad","out",200,0,{w:110,d:90,h:10,text:"0명"});
         return {B:[v,cr],L:[under(v,`가입 ${u}명`),above(cr,out?`미가입 ${out}명`:"모두 가입!",{tone:out?"sun":"ok"})]};
       }},
      {n:"실수 고치기",k:"직접 해보기",h:"틀리기 쉬운 곳을 찾아 고쳐요",
       b:`<p>포함 배제를 쓸 때 자주 빠지는 함정 세 가지예요. 사례를 보고 올바르게 고쳐 보세요.</p>`,
       c:S=>{ const e=ERRS[S.err]; return ctl(picks("사례","err",["1번: 배수","2번: 세 모임","3번: 전체 초과"],S.err)+GAP+`<p class="ans"><b>틀린 풀이</b>${e.t}</p>`+picks("확인","fix",["틀린 상태 보기","고친 풀이 보기"],S.fix))+`<p>${S.fix?`<b>올바른 풀이:</b> ${e.why}`:"어디가 잘못되었는지 생각한 뒤 ‘고친 풀이 보기’를 눌러 보세요."}</p>`; },
       scene:S=>{
         const f=S.fix;
         if(S.err===0){
           const v=part("discrete1Venn","vn",0,0,{sets:2,mask:f?5:7,col:[f?"rgba(85,166,109,.55)":"rgba(180,65,47,.55)",f?"rgba(255,255,255,.4)":"rgba(180,65,47,.55)",f?"rgba(85,166,109,.7)":"rgba(180,65,47,.75)"],vals:["25",f?"0":"25?",25],lbls:["2의 배수","4의 배수"]});
           return {B:[v],L:[above(v,f?"4의 배수는 2의 배수에 포함 → 50개":"겹친 25개를 또 더함 → 75개(오답)",{tone:f?"ok":"bad",dy:-86})]};
         }
         if(S.err===1){
           const v=part("discrete1Venn","vn3",0,0,{w:320,d:270,sets:3,mask:127,col:[..."111111"].map(()=>"rgba(85,166,109,.5)").concat(f?"rgba(85,166,109,.7)":"rgba(180,65,47,.7)"),vals:["1","1","1","1","1","1",f?"1번":"0번!"],lbls:["A","B","C"]});
           return {B:[v],L:[above(v,f?"가운데를 +|A∩B∩C|로 복구!":"가운데가 0번 세어져 빠짐!",{tone:f?"ok":"bad",dy:-92})]};
         }
         const v=part("discrete1Venn","vn",0,0,{sets:2,mask:7,col:[f?"rgba(122,129,240,.5)":"rgba(180,65,47,.5)",f?"rgba(238,176,74,.55)":"rgba(180,65,47,.5)",f?"rgba(85,166,109,.65)":"rgba(255,255,255,.5)"],vals:[f?8:12,f?6:10,f?"4명↑":"0?"],lbls:["A 12","B 10"]});
         return {B:[v],L:[above(v,f?"12 + 10 − 18 = 최소 4명 겹침!":"합이 22명으로 전체 18명 초과!",{tone:f?"ok":"bad",dy:-86})]};
       }}
    ]};
})();

/* ═════════ 3. 파스칼 삼각형과 이항계수 ═════════ */
const BINOM=(()=>{
  const Cnk=(n,k)=>{ if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-i+1)/i; return Math.round(r); };
  const triPos=(r,c,u=46,v=60,rMid=2.5,ox=0,oy=0)=>{ const dc=c-r/2, dr=r-rMid; return [ox+dc*u+dr*v,oy-dc*u+dr*v]; };
  const termStr=(n,k)=>{ const c=Cnk(n,k), a=n-k, b=k; const pa=a===0?"":a===1?"a":`a<sup>${a}</sup>`, pb=b===0?"":b===1?"b":`b<sup>${b}</sup>`; return `${c===1&&(pa||pb)?"":c}${pa}${pb}`; };
  return {id:"pascal-binom",title:"파스칼 삼각형과 이항계수",sub:"위의 두 수를 더하면 다음 줄이 나와요. 그 안에 조합과 길 찾기가 숨어 있어요.",legend:SIM,key:"파스칼 삼각형 이항계수 조합 좌우 대칭 격자 길찾기 하키스틱",
    init:()=>({step:0,fill:[0,0,0],rn:4,ck:2,sn:5,sk:1,sumN:4,en:3,ek:1,gx:3,gy:2,hk:1,hl:3}),
    enter:S=>{ S.fill=[0,0,0]; },
    acts:{ fillAll:S=>{ S.fill=[1,1,1]; }, clearFill:S=>{ S.fill=[0,0,0]; } },
    changed:(S,k)=>{
      if(k==="hitF"){ S.fill[S.hitF]=S.fill[S.hitF]?0:1; }
      if(k==="hitC"){ S.rn=Math.floor(S.hitC/10); S.ck=S.hitC%10; }
      if(k==="rn"&&S.ck>S.rn) S.ck=S.rn;
      if(k==="sn"&&S.sk>S.sn) S.sk=S.sn;
      if(k==="en"&&S.ek>S.en) S.ek=S.en;
      if(k==="hitG"){ S.gx=Math.floor(S.hitG/10); S.gy=S.hitG%10; }
      if(k==="hk"&&S.hk+S.hl>5) S.hl=5-S.hk;
    },
    goals:[["위 두 칸 더해 줄 채우기",0],["한 칸은 이항계수 C(n, k)",1],["좌우 대칭과 한 줄의 합",2],["(a+b) 거듭제곱 전개",4],["격자 길 찾기와 하키스틱",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=S.fill.filter(Boolean).length; return [["채운 빈칸",`${d} / 3칸`,1],["4번째 줄",`1, ${S.fill[0]?4:"?"}, ${S.fill[1]?6:"?"}, ${S.fill[2]?4:"?"}, 1`,0]]; }
      if(s===1) return [["위치",`${S.rn}번째 줄 ${S.ck}번`,0],["이항계수",`C(${S.rn}, ${S.ck}) = ${Cnk(S.rn,S.ck)}`,1]];
      if(s===2) return [[`C(${S.sn}, ${S.sk})`,Cnk(S.sn,S.sk)+"",1],[`C(${S.sn}, ${S.sn-S.sk})`,Cnk(S.sn,S.sn-S.sk)+"",1]];
      if(s===3) return [[`${S.sumN}번째 줄 합`,num(1<<S.sumN),1],["거듭제곱",`2^${S.sumN}`,0]];
      if(s===4) return [["전개 차수",`(a+b)^${S.en}`,0],["선택한 계수",`C(${S.en}, ${S.ek}) = ${Cnk(S.en,S.ek)}`,1]];
      if(s===5) return [["도착 칸",`(${S.gx}, ${S.gy})`,0],["최단 길 수",`C(${S.gx+S.gy}, ${S.gx}) = ${Cnk(S.gx+S.gy,S.gx)}가지`,1]];
      const sum=seq(S.hl,i=>Cnk(S.hk+i,S.hk)).reduce((a,b)=>a+b,0);
      return [["대각선 합",sum+"",1],["꺾인 칸",`C(${S.hk+S.hl}, ${S.hk+1}) = ${Cnk(S.hk+S.hl,S.hk+1)}`,1]];
    },
    steps:[
      {n:"줄 채우기",k:"직접 해보기",h:"바로 위 두 칸을 더해 아래를 채워요",
       b:`<p>양쪽 끝은 언제나 1이고, 안쪽 칸은 <b>바로 위 두 칸의 합</b>이에요. 점선 빈칸을 직접 눌러 4번째 줄을 완성해 보세요.</p>`,
       c:S=>{ const d=S.fill.filter(Boolean).length; return ctl(act("fillAll","모두 채우기")+act("clearFill","다시 비우기",1))+`<p>${d===3?"<b>완성!</b> 1+3=4, 3+3=6, 3+1=4로 4번째 줄 1, 4, 6, 4, 1이 모두 채워졌어요.":`빈칸을 눌러 보세요 (${d}/3 완료). 위 두 칸의 합이 바로 내려와요.`}</p>`; },
       scene:S=>{
         const B=[], W=[], L=[];
         for(let r=0;r<=4;r++) for(let c=0;c<=r;c++){
           const [x,y]=triPos(r,c,46,62,2), blank=r===4&&c>0&&c<4, on=blank?S.fill[c-1]:1, v=Cnk(r,c);
           B.push({id:`p${r}_${c}`,x:x-20,y:y-20,z:0,w:40,d:40,h:on?24:14,top:on?String(v):"?",ts:17,tone:blank?(on?"sun":"ghost"):r===3?"acc":"",hit:blank?["hitF",c-1]:null});
           if(blank&&on){ const [x1,y1]=triPos(3,c-1,46,62,2), [x2,y2]=triPos(3,c,46,62,2); W.push({p:[[x1,y1,26],[x,y,26]],tone:"sun",over:1},{p:[[x2,y2,26],[x,y,26]],tone:"sun",over:1}); }
         }
         const [ax,ay]=triPos(0,0,46,62,2);
         L.push({id:"ti",x:ax,y:ay,z:24,dy:-48,text:S.fill.every(Boolean)?"4번째 줄 완성: 1, 4, 6, 4, 1":"점선 칸을 눌러 채워 보세요",tone:S.fill.every(Boolean)?"ok":"sun"});
         return {B,W,L};
       }},
      {n:"조합 읽기",k:"직접 해보기",h:"n번째 줄 k번째 칸은 C(n, k)예요",
       b:`<p>꼭대기를 0번째 줄로 세면, 각 칸은 n개 중 k개를 고르는 <b>이항계수</b> C(n, k)예요. 삼각형 칸을 눌러 확인해 보세요.</p>`,
       c:S=>{ const a=Cnk(S.rn-1,S.ck-1), b=Cnk(S.rn-1,S.ck), cur=Cnk(S.rn,S.ck);
         return ctl(range("줄 n","rn",S.rn,0,5,1,S.rn+"번째 줄","0","5")+range("칸 k","ck",S.ck,0,S.rn,1,S.ck+"번째 칸","0",S.rn+""))+`<p><b>C(${S.rn}, ${S.ck}) = ${cur}</b>예요.${S.rn>0&&S.ck>0&&S.ck<S.rn?` 바로 위 두 칸 C(${S.rn-1},${S.ck-1})=${a}와 C(${S.rn-1},${S.ck})=${b}의 합과 딱 같아요.`:` 가장자리 칸은 언제나 1이에요.`}</p>`; },
       r:`어떤 원소 하나를 ‘포함하거나 빼거나’로 나누면 C(n, k) = C(n−1, k−1) + C(n−1, k)가 자연스레 나와요.`,
       scene:S=>{
         const B=[], W=[];
         for(let r=0;r<=5;r++) for(let c=0;c<=r;c++){
           const [x,y]=triPos(r,c,46,60,2.5), me=r===S.rn&&c===S.ck, par=r===S.rn-1&&(c===S.ck-1||c===S.ck);
           B.push({id:`p${r}_${c}`,x:x-20,y:y-20,z:0,w:40,d:40,h:me?34:par?24:14,top:String(Cnk(r,c)),ts:16,tone:me?"sun":par?"acc":"",hit:["hitC",r*10+c]});
           if(par){ const [tx,ty]=triPos(S.rn,S.ck,46,60,2.5); W.push({p:[[x,y,26],[tx,ty,36]],tone:"sun",over:1}); }
         }
         const [ax,ay]=triPos(0,0,46,60,2.5);
         return {B,W,L:[{id:"lb",x:ax,y:ay,z:34,dy:-48,text:`C(${S.rn},${S.ck}) = ${Cnk(S.rn,S.ck)}`,tone:"sun"}]};
       }},
      {n:"좌우 대칭",k:"직접 해보기",h:"뽑을 k개와 남길 (n−k)개는 같은 수예요",
       b:`<p>삼각형은 언제나 좌우가 똑같아요. n개에서 k개를 뽑는 일은, <b>안 뽑을 (n−k)개</b>를 고르는 일과 일대일로 짝지어져요.</p>`,
       c:S=>ctl(range("전체 개수 n","sn",S.sn,4,6,1,S.sn+"개","4개","6개")+range("뽑을 개수 k","sk",S.sk,0,S.sn,1,S.sk+"개","0개",S.sn+"개"))+`<p>${S.sn}개 중 <b>${S.sk}개 뽑기</b>와 <b>${S.sn-S.sk}개 남기기</b>는 모두 <b>${Cnk(S.sn,S.sk)}가지</b>로 같아요. C(${S.sn}, ${S.sk}) = C(${S.sn}, ${S.sn-S.sk})!</p>`,
       scene:S=>{
         const items=seq(S.sn,i=>{ const d=i-(S.sn-1)/2; return part("pack","it"+i,-115+d*44,-115-d*44,{w:38,d:36,h:28,m:i<S.sk?"acc":"sun",text:String(i+1),fs:13}); });
         const rowB=seq(S.sn+1,c=>{ const d=c-S.sn/2; return {id:"sr"+c,x:75+d*46-21,y:75-d*46-21,z:0,w:42,d:42,h:c===S.sk||c===S.sn-S.sk?34:16,top:String(Cnk(S.sn,c)),ts:16,tone:c===S.sk?"acc":c===S.sn-S.sk?"sun":""}; });
         const A=S.sk!==S.sn-S.sk?[{id:"sym",from:"sr"+S.sk,to:"sr"+(S.sn-S.sk),w:.15}]:[];
         return {B:[...items,...rowB],A,L:[{id:"topL",x:-115,y:-115,z:28,dy:-54,text:`파랑 ${S.sk}개 뽑기 = 노랑 ${S.sn-S.sk}개 남기기`,tone:"sun"},above(rowB[S.sk],`C(${S.sn},${S.sk})`,{tone:"ok",dy:-36}),...(S.sk!==S.sn-S.sk?[under(rowB[S.sn-S.sk],`C(${S.sn},${S.sn-S.sk})`,{tone:"sun",dy:50})]:[])]};
       }},
      {n:"한 줄의 합",k:"직접 해보기",h:"한 줄을 다 더하면 2의 거듭제곱이에요",
       b:`<p>n번째 줄의 수를 모두 더하면 늘 <b>2<sup>n</sup></b>이에요. 물건 n개마다 ‘넣기’ 또는 ‘빼기’ 2가지씩 고른 전체 부분집합 수거든요.</p>`,
       c:S=>{ const terms=seq(S.sumN+1,k=>Cnk(S.sumN,k)).join(" + "); return ctl(range("줄 번호 n","sumN",S.sumN,0,6,1,S.sumN+"번째 줄","0줄","6줄"))+`<p>${terms} = <b>${1<<S.sumN}</b> = 2<sup>${S.sumN}</sup>이에요. 줄이 하나 내려갈 때마다 합이 딱 <b>2배</b>가 돼요.</p>`; },
       scene:S=>{
         const tri=[]; for(let r=0;r<=6;r++) for(let c=0;c<=r;c++){ const [x,y]=triPos(r,c,34,46,3,-110,110); tri.push({id:`t${r}_${c}`,x:x-15,y:y-15,z:0,w:30,d:30,h:r===S.sumN?22:10,top:String(Cnk(r,c)),ts:12,tone:r===S.sumN?"sun":""}); }
         const [ax,ay]=triPos(0,0,34,46,3,-110,110);
         const bars7=chart(seq(7,i=>1<<i),{x:120,y:-80,sp:36,w:26,d:40,unit:135/64,id:"pw",tone:i=>i===S.sumN?"sun":"acc"});
         return {B:[...tri,...bars7],L:[above(bars7[S.sumN],`2^${S.sumN} = ${1<<S.sumN}`,{tone:"sun"}),{id:"tl",x:ax,y:ay,z:22,dy:-40,text:`${S.sumN}번째 줄`,tone:"mute"}],V:[[340,-80,150]]};
       }},
      {n:"(a+b) 펼치기",k:"직접 해보기",h:"곱해서 펼친 계수가 바로 그 줄이에요",
       b:`<p>(a+b)<sup>n</sup>을 펼칠 때 괄호 n개 중 b를 k번 고르면 a<sup>n−k</sup>b<sup>k</sup>가 돼요. 그 가짓수가 바로 <b>C(n, k)</b>예요.</p>`,
       c:S=>{ const poly=seq(S.en+1,k=>k===S.ek?`<b>${termStr(S.en,k)}</b>`:termStr(S.en,k)).join(" + ");
         return ctl(range("거듭제곱 n","en",S.en,1,5,1,`(a+b)^${S.en}`,"1제곱","5제곱")+range("b를 고른 횟수 k","ek",S.ek,0,S.en,1,`k = ${S.ek}`,"0",S.en+""))+`<p>${poly}<br>b를 ${S.ek}번 고르는 계수는 <b>C(${S.en}, ${S.ek}) = ${Cnk(S.en,S.ek)}</b>예요.</p>`; },
       r:`이 식을 이항정리라고 해요. 그래서 C(n, k)를 이항계수라고 부르는 거예요.`,
       scene:S=>{
         const ps=seq(S.en,i=>{ const d=i-(S.en-1)/2; return {id:"br"+i,x:105+d*54-22,y:105-d*54-22,z:0,w:44,d:44,h:28,top:i<S.ek?"b":"a",ts:18,tone:i<S.ek?"sun":"acc"}; });
         const cs=seq(S.en+1,k=>Cnk(S.en,k)), mx=Math.max(...cs);
         const B=chart(cs,{y:-85,sp:64,w:46,d:50,unit:120/mx,id:"cf",tone:k=>k===S.ek?"sun":"acc"});
         return {B:[...B,...ps],L:[{id:"bl",x:105,y:105,z:0,dy:54,text:`괄호 ${S.en}개 중 b ${S.ek}개 선택`,tone:"mute"},above(B[S.ek],`계수 ${Cnk(S.en,S.ek)}`,{tone:"sun"})],V:[[0,-85,165],[105,105,0]]};
       }},
      {n:"격자 길 찾기",k:"직접 해보기",h:"오른쪽과 위로만 가는 길 수예요",
       b:`<p>출발점 (0, 0)에서 오른쪽(→)과 위(↑)로만 가요. 어느 칸에 오는 길 수는 <b>왼쪽 + 아래</b>라서 파스칼 삼각형이 그대로 누워 있어요.</p>`,
       c:S=>ctl(range("오른쪽 칸 수","gx",S.gx,1,4,1,S.gx+"칸","1칸","4칸")+range("위쪽 칸 수","gy",S.gy,1,3,1,S.gy+"칸","1칸","3칸"))+`<p>모두 ${S.gx+S.gy}걸음 중 오른쪽을 ${S.gx}번 고르니 <b>C(${S.gx+S.gy}, ${S.gx}) = ${Cnk(S.gx+S.gy,S.gx)}가지</b>예요. 그림의 칸을 눌러 도착점을 바꿀 수도 있어요.</p>`,
       scene:S=>{
         const B=[], W=[];
         for(let x=0;x<=4;x++) for(let y=0;y<=3;y++){
           const inBox=x<=S.gx&&y<=S.gy, goal=x===S.gx&&y===S.gy, start=x===0&&y===0;
           const px=-140+x*72, py=95-y*70, v=Cnk(x+y,x);
           B.push({id:`gr${x}_${y}`,x:px-24,y:py-24,z:0,w:48,d:48,h:goal?28:start?22:inBox?18:10,top:inBox?String(v):"",ts:16,tone:goal?"sun":start?"acc":inBox?"":"ghost",hit:x>0&&y>0?["hitG",x*10+y]:null});
         }
         // 예시 최단 경로 하나 표시
         const path=[[0,0],...seq(S.gx,i=>[i+1,0]),...seq(S.gy,j=>[S.gx,j+1])].map(([x,y])=>[-140+x*72,95-y*70,22]);
         W.push({p:path,tone:"sun",over:1,arrow:1});
         return {B,W,L:[{id:"st",x:-140,y:95,z:0,dy:50,text:"출발 (0,0)",tone:"mute"},{id:"gl",x:-140+S.gx*72+32,y:95-S.gy*70-32,z:28,dy:-28,text:`도착 · ${Cnk(S.gx+S.gy,S.gx)}가지`,tone:"sun"}]};
       }},
      {n:"하키스틱 규칙",k:"직접 해보기",h:"대각선을 더하면 꺾인 칸이 나와요",
       b:`<p>가장자리 1에서 대각선으로 쭉 더하면, 마지막 칸에서 <b>아래로 꺾인 칸</b>과 딱 같아요. 모양이 하키스틱을 닮았어요.</p>`,
       c:S=>{ const mxL=5-S.hk, terms=seq(S.hl,i=>Cnk(S.hk+i,S.hk)), sum=terms.reduce((a,b)=>a+b,0);
         return ctl(pickN("대각선 열 k","hk",[0,1,2],S.hk,"번 열")+GAP+range("더하는 칸 수","hl",S.hl,2,mxL,1,S.hl+"칸","2칸",mxL+"칸"))+`<p>${terms.join(" + ")} = <b>${sum}</b> = C(${S.hk+S.hl}, ${S.hk+1})이에요. 1+2+3+… 합도 여기서 바로 나와요.</p>`; },
       scene:S=>{
         const B=[], W=[];
         for(let r=0;r<=5;r++) for(let c=0;c<=r;c++){
           const [x,y]=triPos(r,c,46,60,2.5), onStick=c===S.hk&&r>=S.hk&&r<S.hk+S.hl, tip=r===S.hk+S.hl&&c===S.hk+1;
           B.push({id:`p${r}_${c}`,x:x-20,y:y-20,z:0,w:40,d:40,h:tip?34:onStick?24:14,top:String(Cnk(r,c)),ts:16,tone:tip?"sun":onStick?"acc":""});
         }
         const ptsS=seq(S.hl,i=>triPos(S.hk+i,S.hk,46,60,2.5)).concat([triPos(S.hk+S.hl,S.hk+1,46,60,2.5)]).map(([x,y])=>[x,y,28]);
         W.push({p:ptsS,tone:"sun",over:1,arrow:1});
         const [ax,ay]=triPos(0,0,46,60,2.5);
         return {B,W,L:[{id:"ht",x:ax,y:ay,z:34,dy:-48,text:`합 = ${Cnk(S.hk+S.hl,S.hk+1)}`,tone:"sun"}]};
       }}
    ]};
})();

/* ═════════ 4. 나눠 담기: 별과 막대 ═════════ */
const STARBARS=(()=>{
  const Cnk=(n,k)=>{ if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-i+1)/i; return Math.round(r); };
  const CLS=[
    {t:"똑같은 동전 5개를 저금통 3개에 나눠 넣기",sb:1,ans:Cnk(7,2),why:"동전이 서로 구별되지 않으니 별 5개와 막대 2개로 C(7, 2) = 21가지예요."},
    {t:"서로 다른 편지 5통을 우체통 3개에 나눠 넣기",sb:0,ans:Math.pow(3,5),why:"편지마다 받는 곳이 다르니 편지 1통당 3곳씩 골라 3⁵ = 243가지예요."},
    {t:"도넛 3종류에서 중복을 허용해 5개 사기",sb:1,ans:Cnk(7,2),why:"종류별 개수만 중요하니 똑같은 선택권 5개를 3종류에 나누는 C(7, 2) = 21가지예요."},
    {t:"학생 5명이 동아리 3곳 중 하나씩 고르기",sb:0,ans:Math.pow(3,5),why:"학생은 서로 다른 사람이라 학생마다 3곳씩 골라 3⁵ = 243가지예요."}
  ];
  return {id:"stars-bars",title:"나눠 담기: 별과 막대",sub:"똑같은 사탕을 나눠 담는 문제는, 별과 막대를 줄 세우는 문제로 바뀌어요.",legend:SIM,key:"별과 막대 중복조합 부정방정식 음이 아닌 정수 해",
    init:()=>({step:0,cA:2,cB:3,b1:2,b2:5,n:5,k:3,bars:[2,5],at1:1,eqN:4,cond:0,cn:5,ck:3,cls:0,pickC:-1}),
    enter:S=>{ S.pickC=-1; },
    acts:{
      nextSplit:S=>{ S.cB++; if(S.cA+S.cB>7){ S.cA=(S.cA+1)%8; S.cB=0; } }
    },
    changed:(S,k)=>{
      if(k==="cA"&&S.cA+S.cB>7) S.cB=7-S.cA;
      if(k==="b1"&&S.b2<S.b1) S.b2=S.b1;
      if(k==="b2"&&S.b1>S.b2) S.b1=S.b2;
      if(k==="hitSlot2"){
        const idx=S.hitSlot2; // 0..8 중 막대 2개 자리
        const cur=[S.b1,S.b2+1];
        if(!cur.includes(idx)){
          const d0=Math.abs(idx-cur[0]), d1=Math.abs(idx-cur[1]);
          const next=d0<=d1?[idx,cur[1]]:[cur[0],idx]; next.sort((a,b)=>a-b);
          S.b1=next[0]; S.b2=next[1]-1;
        }
      }
      if(k==="n"||k==="k"){ const tot=S.n+S.k-1; S.bars=seq(S.k-1,i=>Math.round((i+1)*tot/S.k)); }
      if(k==="hitSlot3"){
        const idx=S.hitSlot3;
        if(!S.bars.includes(idx)){
          let bi=0, best=99; S.bars.forEach((v,i)=>{ if(Math.abs(v-idx)<best){ best=Math.abs(v-idx); bi=i; } });
          S.bars[bi]=idx; S.bars.sort((a,b)=>a-b);
        }
      }
      if(k==="cls") S.pickC=-1;
    },
    goals:[["사탕을 직접 나눠 보기",0],["막대로 칸 나누기",1],["별과 막대 조합 공식",2],["적어도 하나씩 받을 때",3],["방정식 해와 물건 구분",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["A · B · C 몫",`${S.cA} · ${S.cB} · ${7-S.cA-S.cB}`,1],["전체 방법 수","36가지",0]];
      if(s===1) return [["A · B · C 몫",`${S.b1} · ${S.b2-S.b1} · ${7-S.b2}`,1],["자리 9칸 중 막대","2칸",0]];
      if(s===2) return [["전체 자리",`${S.n+S.k-1}칸`,0],["방법 수",`C(${S.n+S.k-1}, ${S.k-1}) = ${Cnk(S.n+S.k-1,S.k-1)}가지`,1]];
      if(s===3){ const r=S.at1?Cnk(S.n-1,S.k-1):Cnk(S.n+S.k-1,S.k-1); return [["조건",S.at1?"모두 1개 이상":"0개도 허용",0],["방법 수",`${r}가지`,1]]; }
      if(s===4){ const n=S.eqN, r=S.cond===0?Cnk(n+2,2):S.cond===1?Cnk(n-1,2):Cnk(n,2); return [["방정식",`x + y + z = ${n}`,0],["정수 해 개수",`${r}개`,1]]; }
      if(s===5) return [["공식",`C(${S.cn+S.ck-1}, ${S.ck-1})`,0],["가짓수",num(Cnk(S.cn+S.ck-1,S.ck-1))+"가지",1]];
      const c=CLS[S.cls]; return [["문제",`${S.cls+1} / 4`,0],["판정",S.pickC<0?"골라 보세요":S.pickC===c.sb?"맞아요!":"다시 봐요",1]];
    },
    steps:[
      {n:"사탕 나누기",k:"직접 해보기",h:"똑같은 사탕 7개를 아이 3명에게 나눠요",
       b:`<p>사탕은 모두 똑같고 아이 3명(A, B, C)은 서로 달라요. 못 받는 아이가 있어도 될 때, 몫을 바꿔 보며 감을 잡아 보세요.</p>`,
       c:S=>{ const cC=7-S.cA-S.cB; return ctl(range("아이 A 몫","cA",S.cA,0,7,1,S.cA+"개","0개","7개")+range("아이 B 몫","cB",S.cB,0,7-S.cA,1,S.cB+"개","0개",(7-S.cA)+"개")+act("nextSplit","다른 나누기 보기",1))+`<p>지금 배분은 <b>(${S.cA}, ${S.cB}, ${cC})</b>예요. 하나씩 다 세면 36가지나 되는데, 다음 단계에서 아주 쉽게 세는 법을 찾아요.</p>`; },
       scene:S=>{
         const cnt=[S.cA,S.cB,7-S.cA-S.cB], nm=["A","B","C"], B=[], L=[];
         for(let i=0;i<3;i++){
           const y=(i-1)*135, p=part("person","k"+i,-210,y,{h:54,m:["acc","sun","green"][i]});
           B.push(p); L.push(under(p,`${nm[i]} (${cnt[i]}개)`));
           for(let j=0;j<cnt[i];j++) B.push(part("discrete1Piece",`st${i}_${j}`,-110+j*54,y,{form:"star",w:42,d:42,h:38,m:"sun"}));
         }
         return {B,L,V:[[-220,-150,0],[240,150,0]]};
       }},
      {n:"막대 놓기",k:"직접 해보기",h:"사탕 사이에 막대 2개를 꽂아요",
       b:`<p>별 사탕 7개를 한 줄로 놓고 <b>막대 2개</b>로 3구간을 나눠요. 슬라이더를 끌거나 줄의 칸을 눌러 막대를 옮겨 보세요.</p>`,
       c:S=>ctl(range("첫째 막대 앞 사탕","b1",S.b1,0,7,1,S.b1+"개","0","7")+range("둘째 막대 앞 사탕","b2",S.b2,S.b1,7,1,S.b2+"개",S.b1+"","7"))+`<p>왼쪽 <b>${S.b1}개</b>는 A, 가운데 <b>${S.b2-S.b1}개</b>는 B, 오른쪽 <b>${7-S.b2}개</b>는 C의 몫이에요. 막대가 붙어 있으면 가운데 몫이 0개예요.</p>`,
       scene:S=>{
         const barAt=[S.b1,S.b2+1], B=[], sp=58, x0=-4*sp;
         for(let i=0;i<9;i++){
           const isB=barAt.includes(i);
           B.push(part("discrete1Piece","sl"+i,x0+i*sp,0,{form:isB?"bar":"star",w:44,d:44,h:isB?64:40,m:isB?"bad":"sun",hit:["hitSlot2",i]}));
         }
         return {B,L:[{id:"sp",x:0,y:-70,z:64,dy:-22,text:`A: ${S.b1}개  |  B: ${S.b2-S.b1}개  |  C: ${7-S.b2}개`,tone:"sun"},{id:"ht",x:0,y:70,z:0,dy:26,text:"칸을 눌러 막대를 옮겨 보세요",tone:"mute"}]};
       }},
      {n:"조합으로 세기",k:"직접 해보기",h:"전체 자리 중 막대 자리를 골라요",
       b:`<p>사탕 n개와 아이 k명이면 막대는 <b>k−1개</b>예요. 전체 n+k−1칸 중 막대 자리를 고르는 <b>C(n+k−1, k−1)</b>과 완전히 같아요.</p>`,
       c:S=>{ const tot=S.n+S.k-1; return ctl(pickN("사탕 n","n",[3,4,5,6,7],S.n,"개")+GAP+pickN("아이 k","k",[2,3,4],S.k,"명"))+`<p>별 ${S.n}개 + 막대 ${S.k-1}개 = <b>${tot}칸</b>이에요. 막대 ${S.k-1}개 자리를 고르면 <b>C(${tot}, ${S.k-1}) = ${Cnk(tot,S.k-1)}가지</b>예요.</p>`; },
       r:`이 방법을 별과 막대(중복조합 H(k, n))라고 해요. 같은 물건을 서로 다른 상자에 담을 때 늘 쓰여요.`,
       scene:S=>{
         const tot=S.n+S.k-1, sp=Math.min(58,520/tot), x0=-(tot-1)*sp/2, B=[];
         for(let i=0;i<tot;i++){
           const isB=S.bars.includes(i);
           B.push(part("discrete1Piece","c"+i,x0+i*sp,0,{form:isB?"bar":"star",w:Math.min(44,sp-10),d:42,h:isB?64:40,m:isB?"acc":"sun",hit:["hitSlot3",i]}));
         }
         const parts=[]; let prev=-1; S.bars.forEach(b=>{ parts.push(b-prev-1); prev=b; }); parts.push(tot-1-prev);
         return {B,L:[{id:"fm",x:0,y:-65,z:64,dy:-22,text:`C(${tot}, ${S.k-1}) = ${Cnk(tot,S.k-1)}가지`,tone:"ok"},{id:"ps",x:0,y:65,z:0,dy:26,text:`현재 몫: (${parts.join(", ")})`,tone:"mute"}]};
       }},
      {n:"적어도 하나씩",k:"직접 해보기",h:"하나씩 먼저 주고 나머지를 나눠요",
       b:`<p>아이마다 <b>최소 1개</b>씩 꼭 받아야 한다면요? 먼저 하나씩 나눠 주고, 남은 n−k개만 자유롭게 나누면 돼요.</p>`,
       c:S=>{ const rem=S.n-S.k, r0=Cnk(S.n+S.k-1,S.k-1), r1=Cnk(S.n-1,S.k-1);
         return ctl(picks("조건","at1",["0개도 허용","모두 1개 이상"],S.at1)+GAP+range("사탕 n","n",S.n,4,8,1,S.n+"개","4개","8개")+pickN("아이 k","k",[2,3,4],S.k,"명"))+`<p>${S.at1?`먼저 ${S.k}개를 하나씩 주고 남은 <b>${rem}개</b>를 나누니 C(${rem}+${S.k-1}, ${S.k-1}) = <b>C(${S.n-1}, ${S.k-1}) = ${r1}가지</b>예요.`:`0개를 허용하면 C(${S.n+S.k-1}, ${S.k-1}) = <b>${r0}가지</b>예요. 최소 1개 조건(${r1}가지)보다 훨씬 많아요.`}</p>`; },
       scene:S=>{
         const rem=S.n-S.k, B=[], L=[];
         for(let i=0;i<S.k;i++){
           const y=(i-(S.k-1)/2)*96, p=part("person","p"+i,-230,y,{h:48,m:["acc","sun","green","violet"][i]});
           B.push(p);
           if(S.at1) B.push(part("discrete1Piece","fx"+i,-150,y,{form:"star",w:38,d:38,h:34,m:"acc"}));
         }
         const free=S.at1?rem:S.n;
         for(let j=0;j<free;j++) B.push(part("discrete1Piece","fr"+j,-30+(j%4)*58,-45+Math.floor(j/4)*72,{form:"star",w:42,d:42,h:38,m:"sun"}));
         L.push({id:"l1",x:-190,y:-150,z:48,dy:-18,text:S.at1?`미리 1개씩 (${S.k}개 고정)`:"미리 주는 것 없음",tone:S.at1?"ok":"mute"});
         L.push({id:"l2",x:60,y:-115,z:38,dy:-18,text:`자유롭게 나눌 사탕 ${free}개`,tone:"sun"});
         return {B,L,V:[[-240,-160,0],[210,160,0]]};
       }},
      {n:"방정식의 해",k:"직접 해보기",h:"x + y + z = n의 정수 해를 세어요",
       b:`<p>사탕 나누기는 <b>x + y + z = n</b>의 정수 해 개수와 완전히 같아요. 조건이 붙어도 미리 빼 두면 똑같이 풀려요.</p>`,
       c:S=>{ const n=S.eqN, r=S.cond===0?Cnk(n+2,2):S.cond===1?Cnk(n-1,2):Cnk(n,2);
         const ex=S.cond===0?`(${n},0,0), (${n-1},1,0), …`:S.cond===1?`(${n-2},1,1), …`:`(2,${n-2},0), …`;
         return ctl(range("합 n","eqN",S.eqN,3,7,1,`x+y+z = ${S.eqN}`,"3","7")+picks("조건","cond",["모두 0 이상","모두 1 이상","x만 2 이상"],S.cond))+`<p>${[`남은 합 ${n} → C(${n}+2, 2) = <b>${r}개</b>`,`1씩 빼면 남은 합 ${n-3} → C(${n-1}, 2) = <b>${r}개</b>`,`x에 2를 미리 주면 남은 합 ${n-2} → C(${n}, 2) = <b>${r}개</b>`][S.cond]}예요. 예: ${ex}</p>`; },
       scene:S=>{
         const n=S.eqN, base=S.cond===0?[0,0,0]:S.cond===1?[1,1,1]:[2,0,0], rem=n-base[0]-base[1]-base[2];
         const sample=[base[0]+Math.ceil(rem/2),base[1]+Math.floor(rem/2),base[2]];
         const B=["x","y","z"].map((t,i)=>part("bar","v"+i,-170+i*170,0,{w:84,d:70,h:16+sample[i]*26,m:["acc","sun","green"][i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${"xyz"[i]} = ${sample[i]}${base[i]?` (최소 ${base[i]})`:""}`,{tone:base[i]?"sun":"mute"})),V:[[170,0,185]]};
       }},
      {n:"가짓수 비교",k:"직접 해보기",h:"사탕과 아이가 늘면 얼마나 커질까요?",
       b:`<p>아이 수 k를 고정하고 사탕 수 n을 늘려 보세요. 막대 수가 많을수록 가짓수가 훨씬 가파르게 올라가요.</p>`,
       c:S=>ctl(pickN("아이 수 k","ck",[2,3,4,5],S.ck,"명")+GAP+range("사탕 수 n","cn",S.cn,1,8,1,S.cn+"개","1개","8개"))+`<p>사탕 ${S.cn}개를 아이 ${S.ck}명에게 나누는 수는 C(${S.cn+S.ck-1}, ${S.ck-1}) = <b>${num(Cnk(S.cn+S.ck-1,S.ck-1))}가지</b>예요.</p>`,
       scene:S=>{
         const vals=seq(8,i=>Cnk(i+1+S.ck-1,S.ck-1)), mx=vals[7];
         const B=chart(vals,{sp:58,w:42,d:54,unit:165/mx,id:"sb",tone:i=>i+1===S.cn?"sun":"acc"});
         return {B,L:[above(B[S.cn-1],`n=${S.cn} → ${num(vals[S.cn-1])}가지`,{tone:"sun"}),{id:"sub",x:0,y:95,z:0,dy:24,text:`아이 ${S.ck}명 (막대 ${S.ck-1}개)`,tone:"mute"}],V:[[0,0,185]]};
       }},
      {n:"같은 vs 다른",k:"직접 해보기",h:"물건이 서로 다르면 공식이 달라져요",
       b:`<p><b>별과 막대</b>는 물건이 서로 구별되지 않을 때만 써요. 물건이 다르면 하나마다 어디로 갈지 고르는 <b>k<sup>n</sup></b>이에요.</p>`,
       c:S=>{ const c=CLS[S.cls]; return ctl(picks("상황","cls",["1번","2번","3번","4번"],S.cls)+GAP+`<p class="ans"><b>문제 ${S.cls+1}</b>${c.t}</p>`+picks("어느 방법일까요?","pickC",["거듭제곱 kⁿ (다른 물건)","별과 막대 C(n+k−1, k−1)"],S.pickC))+`<p>${S.pickC<0?"물건이 서로 같은지 다른지 먼저 따져 보세요.":S.pickC===c.sb?`<b>맞아요!</b> ${c.why}`:`아쉬워요. ${c.why}`}</p>`; },
       scene:S=>{
         const c=CLS[S.cls], ok=S.pickC===c.sb;
         if(c.sb){
           const B=seq(5,i=>part("discrete1Piece","s"+i,-180+i*72,-40,{form:"star",w:42,d:42,h:38,m:"sun"}));
           const bars2=[part("discrete1Piece","br0",-72,50,{form:"bar",w:38,d:40,h:60,m:"acc"}),part("discrete1Piece","br1",72,50,{form:"bar",w:38,d:40,h:60,m:"acc"})];
           return {B:[...B,...bars2],L:[{id:"t",x:0,y:-95,z:38,dy:-20,text:S.pickC<0?"모두 똑같은 물건?":"별과 막대 → 21가지",tone:ok?"ok":"sun"}]};
         }
         const B=seq(5,i=>part("discrete1Piece","g"+i,-180+i*72,-75,{form:"gift",w:44,d:44,h:42,m:["acc","sun","green","violet","bad"][i],txt:String(i+1)}));
         const dst=seq(3,j=>part("pack","d"+j,-150+j*150,85,{w:64,d:50,h:36,m:"steel",text:"통 "+(j+1),fs:14}));
         return {B:[...B,...dst],W:B.map((b,i)=>link(b,dst[i%3],{turn:"y"})),L:[{id:"t",x:0,y:-125,z:42,dy:-20,text:S.pickC<0?"서로 다른 물건?":"거듭제곱 3⁵ → 243가지",tone:ok?"ok":"sun"}]};
       }}
    ]};
})();

/* ═════════ 5. 아무도 제 자리에 못 앉는 경우 ═════════ */
const DERANGE=(()=>{
  const fact=n=>n<=1?1:n*fact(n-1), Cnk=(n,k)=>{ let r=1; for(let i=1;i<=k;i++) r=r*(n-i+1)/i; return Math.round(r); };
  const D=[1,0,1,2,9,44,265,1854,14833,133496,1334961];
  const P3=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const P4=(()=>{ const out=[], go=(a,u)=>{ if(a.length===4){ out.push(a); return; } for(let i=0;i<4;i++) if(!(u&(1<<i))) go([...a,i],u|(1<<i)); }; go([],0); return out; })();
  const isDer=a=>a.every((v,i)=>v!==i);
  const FIX_Q=[
    {a:[1,0,3,2],ok:1,why:"1↔2, 3↔4끼리 서로 바꿔서 제 자리에 남은 사람이 0명이에요."},
    {a:[1,2,0,3],ok:0,why:"4번이 그대로 4번 자리에 앉아 있어요. 고정점이 1개라 교란 순열이 아니에요."},
    {a:[3,0,1,2],ok:1,why:"한 칸씩 모두 옆으로 밀어 앉아 아무도 제 자리가 아니에요."},
    {a:[2,1,3,0],ok:0,why:"2번이 제 자리에 그대로 있어요. 고정점이 하나라도 있으면 안 돼요."},
    {a:[4,0,3,1,2],ok:1,why:"5명 모두 자기 번호와 다른 자리에 있어서 교란 순열이에요."}
  ];
  const NM=["A","B","C","D","E"], COLS=["acc","sun","green","violet","bad"];
  const ieTerm=(n,k)=>(k%2?-1:1)*Cnk(n,k)*fact(n-k);
  const ieSum=(n,st)=>seq(st+1,k=>ieTerm(n,k)).reduce((a,b)=>a+b,0);
  return {id:"derangement",title:"아무도 제 자리에 못 앉는 경우",sub:"자기 모자를 아무도 못 챙기는 가짓수는, 전체의 약 37%에 가까워져요.",legend:SIM,key:"교란 순열 완전 순열 고정점 포함 배제 1/e 자연상수 마니또",
    init:()=>({step:0,p3:3,dn:3,onlyD:0,fq:0,fg:-1,inN:4,ist:4,rn:5,gifts:[0,1,2,3],selG:-1,rseed:1,en:5}),
    enter:S=>{ S.fg=-1; S.selG=-1; },
    acts:{
      nextP3:S=>{ S.p3=(S.p3+1)%6; },
      shufG:S=>{ const r=rng(S.rseed++*17+3), a=[0,1,2,3]; for(let i=3;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } S.gifts=a; S.selG=-1; },
      resetG:S=>{ S.gifts=[0,1,2,3]; S.selG=-1; }
    },
    changed:(S,k)=>{
      if(k==="fq") S.fg=-1;
      if(k==="inN"&&S.ist>S.inN) S.ist=S.inN;
      if(k==="hitG"){
        const i=S.hitG;
        if(S.selG<0) S.selG=i;
        else if(S.selG===i) S.selG=-1;
        else { [S.gifts[S.selG],S.gifts[i]]=[S.gifts[i],S.gifts[S.selG]]; S.selG=-1; }
      }
    },
    goals:[["모자 돌려받기와 교란 순열",0],["작은 숫자 직접 나열하기",1],["고정점 판정과 포함 배제",2],["교란 순열 점화식과 마니또",4],["전체의 약 37%, 1/e의 비밀",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=P3[S.p3], f=a.filter((v,i)=>v===i).length; return [["현재 배열",a.map(i=>NM[i]).join(" · "),0],["자기 모자 쓴 사람",f+"명",f?0:1]]; }
      if(s===1) return [["전체 순열",`${fact(S.dn)}가지`,0],["교란 순열 D"+S.dn,`${D[S.dn]}가지`,1]];
      if(s===2){ const q=FIX_Q[S.fq]; return [["문제",`${S.fq+1} / 5`,0],["판정",S.fg<0?"골라 보세요":S.fg===q.ok?"맞아요!":"다시 봐요",1]]; }
      if(s===3) return [[`${S.ist}단계 합계`,num(ieSum(S.inN,S.ist))+"가지",1],["목표 D"+S.inN,num(D[S.inN])+"가지",0]];
      if(s===4) return [["점화식",`${S.rn-1} × (${D[S.rn-1]} + ${D[S.rn-2]})`,0],["D"+S.rn,num(D[S.rn])+"가지",1]];
      if(s===5){ const ok=isDer(S.gifts); return [["제 선물 가진 사람",S.gifts.filter((v,i)=>v===i).length+"명",ok?0:1],["상태",ok?"교란 순열 완성!":"바꿔 보세요",ok?1:0]]; }
      const p=D[S.en]/fact(S.en)*100; return [[`D${S.en} / ${S.en}!`,`${num(D[S.en])} / ${num(fact(S.en))}`,0],["비율",p.toFixed(2)+"%",1]];
    },
    steps:[
      {n:"모자 문제",k:"직접 해보기",h:"아무도 자기 모자를 못 쓰는 경우예요",
       b:`<p>세 친구 A, B, C가 모자를 맡겼다가 아무렇게나 돌려받았어요. <b>아무도 자기 모자를 못 쓰는</b> 배열을 <b>교란 순열</b>이라고 해요.</p>`,
       c:S=>{ const a=P3[S.p3], ok=isDer(a); return ctl(picks("3명의 모자 배열","p3",P3.map(x=>x.map(i=>NM[i]).join("")),S.p3))+`<p>${ok?"<b>교란 순열이에요!</b> 세 사람 모두 남의 모자를 썼어요.":`${a.map((v,i)=>v===i?NM[i]:"").filter(Boolean).join(", ")}가 자기 모자를 챙겼어요. 6가지 중 교란 순열은 BCA, CAB <b>2가지</b>뿐이에요.`}</p>`; },
       scene:S=>{
         const a=P3[S.p3], B=[], L=[];
         for(let i=0;i<3;i++){
           const x=-190+i*190, same=a[i]===i;
           const p=part("person","ps"+i,x,45,{h:56,m:COLS[i]});
           const h=part("discrete1Piece","ht"+i,x,-45,{form:"hat",w:54,d:54,h:46,m:same?"bad":COLS[a[i]],txt:NM[a[i]]});
           B.push(h,p); L.push(under(p,`${NM[i]} 자리`),above(h,same?"내 모자!":`${NM[a[i]]} 모자`,{tone:same?"bad":"ok"}));
         }
         return {B,L};
       }},
      {n:"직접 나열",k:"직접 해보기",h:"3명과 4명은 전부 나열해 세어 봐요",
       b:`<p>3명이면 6가지 중 2가지(D₃ = 2)예요. 4명이면 24가지 중 몇 가지가 교란 순열일까요? 필터를 바꿔 확인해 보세요.</p>`,
       c:S=>ctl(pickN("인원 수","dn",[3,4],S.dn,"명")+GAP+picks("표시","onlyD",["전체 순열 보기","교란 순열만 강조"],S.onlyD))+`<p>${S.dn===3?"3! = 6가지 중 <b>2가지</b>(33.3%)가 교란 순열이에요.":"4! = 24가지 중 <b>9가지</b>(37.5%)가 교란 순열이에요. 1번 자리에 2·3·4가 오는 경우가 각각 3개씩이에요."}</p>`,
       scene:S=>{
         const list=S.dn===3?P3:P4, cols=S.dn===3?3:6, B=[];
         list.forEach((a,i)=>{
           const ok=isDer(a), cx=-(cols-1)*44+(i%cols)*88, cy=-(Math.ceil(list.length/cols)-1)*38+Math.floor(i/cols)*76;
           B.push({id:"pm"+i,x:cx-34,y:cy-22,z:0,w:68,d:44,h:ok?26:10,top:a.map(k=>k+1).join(""),ts:15,tone:ok?"acc":S.onlyD?"ghost":""});
         });
         return {B,L:[{id:"lb",x:-150,y:-150,z:30,dy:-42,text:`${S.dn}명: 전체 ${list.length}가지 중 교란 순열 ${D[S.dn]}가지`,tone:"ok"}],V:[[-260,-180,0],[260,180,0]]};
       }},
      {n:"고정점 판정",k:"직접 해보기",h:"제 자리에 남은 원소가 하나라도 있나요?",
       b:`<p>자기 번호 자리에 그대로 있는 원소를 <b>고정점</b>이라고 해요. 아래 줄 세우기가 교란 순열인지 직접 판정해 보세요.</p>`,
       c:S=>{ const q=FIX_Q[S.fq]; return ctl(picks("문제","fq",["1번","2번","3번","4번","5번"],S.fq)+GAP+picks("판정","fg",["고정점이 있어요","교란 순열이에요"],S.fg))+`<p>${S.fg<0?"위 그림에서 자리 번호와 모자 번호가 같은 곳이 있는지 찾아보세요.":S.fg===q.ok?`<b>맞아요!</b> ${q.why}`:`아쉬워요. ${q.why}`}</p>`; },
       scene:S=>{
         const q=FIX_Q[S.fq], n=q.a.length, sp=112, x0=-(n-1)*sp/2, B=[], L=[];
         q.a.forEach((v,i)=>{
           const fix=v===i, rev=S.fg>=0;
           const bx={id:"st"+i,x:x0+i*sp-26,y:25,z:0,w:52,d:46,h:20,face:(i+1)+"번",fs:15,tone:rev&&fix?"bad":""};
           const ht=part("discrete1Piece","h"+i,x0+i*sp,-45,{form:"hat",w:48,d:48,h:44,m:rev&&fix?"bad":COLS[v%5],txt:String(v+1)});
           B.push(ht,bx);
           if(rev&&fix) L.push(above(ht,"고정점!",{tone:"bad"}));
         });
         L.push({id:"hd",x:0,y:135,z:0,dy:50,text:`배열: [ ${q.a.map(v=>v+1).join(", ")} ]`,tone:"sun"});
         return {B,L};
       }},
      {n:"포함 배제 식",k:"직접 해보기",h:"전체에서 제 자리인 경우를 번갈아 빼고 더해요",
       b:`<p>전체 n!에서 ‘1명 고정’을 빼고, ‘2명 고정’을 더하고, ‘3명 고정’을 빼며 포함 배제를 이어 가요. 단계를 밀어 확인해 보세요.</p>`,
       c:S=>{ const parts=seq(S.ist+1,k=>{ const v=ieTerm(S.inN,k); return (k===0?"":v>=0?" + ":" − ")+num(Math.abs(v)); }).join("");
         return ctl(pickN("인원 n","inN",[3,4,5],S.inN,"명")+GAP+range("포함 배제 단계","ist",S.ist,0,S.inN,1,`${S.ist}명 고정까지`,"전체 n!",`${S.inN}명까지`))+`<p>${parts} = <b>${num(ieSum(S.inN,S.ist))}</b>${S.ist===S.inN?`로 정확히 D<sub>${S.inN}</sub> = ${D[S.inN]}이 완성됐어요!`:` (아직 오르내리는 중이에요)`}</p>`; },
       scene:S=>{
         const vals=seq(S.inN+1,k=>ieSum(S.inN,k)), mx=vals[0];
         const B=chart(vals,{sp:92,w:62,d:58,unit:165/mx,id:"ie",tone:i=>i===S.ist?"sun":i<S.ist?"acc":"steel"});
         return {B,L:[above(B[S.ist],`${S.ist}단계: ${num(vals[S.ist])}`,{tone:"sun",dy:S.ist===1?-50:-26}),under(B[0],`전체 ${num(mx)}`,{dy:64}),...(S.inN>0?[under(B[S.inN],`D${S.inN}=${D[S.inN]}`,{tone:"ok"})]:[])],V:[[0,0,190]]};
       }},
      {n:"점화식",k:"직접 해보기",h:"앞의 두 값으로 다음 Dₙ을 구해요",
       b:`<p>1번이 다른 사람(k번) 모자를 쓰면 둘이 맞바꾸는 경우(D<sub>n−2</sub>)와 연쇄로 밀리는 경우(D<sub>n−1</sub>)로 나뉘어요. 그래서 <b>D<sub>n</sub> = (n−1)(D<sub>n−1</sub> + D<sub>n−2</sub>)</b>예요.</p>`,
       c:S=>ctl(range("인원 n","rn",S.rn,3,7,1,S.rn+"명","3명","7명"))+`<p>D<sub>${S.rn}</sub> = ${S.rn-1} × (D<sub>${S.rn-1}</sub> + D<sub>${S.rn-2}</sub>) = ${S.rn-1} × (${num(D[S.rn-1])} + ${num(D[S.rn-2])}) = <b>${num(D[S.rn])}가지</b>예요.</p>`,
       scene:S=>{
         const vals=seq(6,i=>D[i+2]), mx=vals[5];
         const B=chart(vals,{sp:76,w:54,d:52,unit:165/Math.log1p(mx),id:"dr",tone:i=>i+2===S.rn?"sun":i+2===S.rn-1||i+2===S.rn-2?"acc":"steel"});
         // 로그 스케일로 모두 보기 좋게
         const B2=seq(6,i=>part("bar","dr"+i,-190+i*76,0,{w:52,d:52,h:12+Math.log1p(D[i+2])*21,m:i+2===S.rn?"sun":i+2===S.rn-1||i+2===S.rn-2?"acc":"steel",grow:1}));
         const curI=S.rn-2;
         return {B:B2,L:[above(B2[curI],`D${S.rn} = ${num(D[S.rn])}`,{tone:"sun"}),under(B2[curI-1],`D${S.rn-1}=${num(D[S.rn-1])}`,{tone:"mute"}),...(curI>=2?[above(B2[curI-2],`D${S.rn-2}=${num(D[S.rn-2])}`,{tone:"mute"})]:[])],V:[[190,0,190]]};
       }},
      {n:"선물 교환",k:"직접 해보기",h:"아무도 자기 선물을 못 뽑게 짝지어 봐요",
       b:`<p>친구 4명(A, B, C, D)이 마니또 선물 교환을 해요. 그림 속 <b>선물 상자 두 개를 차례로 눌러</b> 서로 바꿔 교란 순열을 만들어 보세요.</p>`,
       c:S=>{ const ok=isDer(S.gifts), same=S.gifts.filter((v,i)=>v===i).length;
         return ctl(act("shufG","무작위로 섞기")+act("resetG","처음 자리로",1))+`<p>${ok?"<b>성공!</b> 네 사람 모두 남의 선물을 받았어요. 다른 교란 순열(모두 9가지)도 만들어 보세요.":S.selG>=0?`${NM[S.selG]} 자리 선물을 들었어요. 바꿀 다른 선물 상자를 눌러 보세요.`:`아직 <b>${same}명</b>이 자기 선물을 들고 있어요. 선물 두 개를 눌러 바꿔 보세요.`}</p>`; },
       scene:S=>{
         const B=[], L=[];
         for(let i=0;i<4;i++){
           const x=-210+i*140, g=S.gifts[i], same=g===i, lifted=S.selG===i;
           const p=part("person","mp"+i,x,55,{h:54,m:COLS[i]});
           const bx=part("discrete1Piece","mg"+i,x,-30,{z:lifted?22:0,form:"gift",w:54,d:54,h:48,m:same?"bad":COLS[g],txt:NM[g],hit:["hitG",i]});
           B.push(bx,p); L.push(under(p,NM[i]),above(bx,lifted?"바꿀 상자 선택":same?"내 선물!":`${NM[g]}의 선물`,{tone:lifted?"sun":same?"bad":"ok"}));
         }
         return {B,L};
       }},
      {n:"약 37%의 비밀",k:"직접 해보기",h:"인원이 늘어도 비율은 1/e에 머물러요",
       b:`<p>n이 커질수록 교란 순열의 비율 D<sub>n</sub> / n!은 1 − 1/1! + 1/2! − 1/3! + … = <b>1/e ≈ 36.79%</b>에 아주 빨리 가까워져요.</p>`,
       c:S=>{ const p=D[S.en]/fact(S.en)*100, diff=Math.abs(p-100/Math.E);
         return ctl(range("인원 수 n","en",S.en,1,10,1,S.en+"명","1명","10명"))+`<p>D<sub>${S.en}</sub> / ${S.en}! = <b>${p.toFixed(2)}%</b>예요. ${S.en<4?"아직 36.79% 위아래로 크게 흔들려요.":`1/e(36.79%)와의 차이가 <b>${diff.toFixed(3)}%p</b>뿐이에요! 10명이든 100만 명이든 거의 같아요.`}</p>`; },
       r:`number 앱에서 만난 자연상수 e가 모자 돌려받기 확률의 역수로 다시 나타나, 6명만 넘어도 소수 셋째 자리까지 36.8%예요.`,
       scene:S=>{
         const rs=seq(10,i=>D[i+1]/fact(i+1)*100);
         const B=chart(rs,{sp:54,w:38,d:50,unit:3.2,id:"ep",tone:i=>i+1===S.en?"sun":"acc"});
         const lineY=100/Math.E*3.2;
         const W=[{p:[[-270,0,lineY],[270,0,lineY]],tone:"bad",over:1}];
         return {B,W,L:[above(B[S.en-1],`n=${S.en} · ${rs[S.en-1].toFixed(1)}%`,{tone:"sun"}),{id:"e1",x:0,y:95,z:0,dy:26,text:"빨간 기준선: 1/e ≈ 36.8%",tone:"bad"}],V:[[0,0,185]]};
       }}
    ]};
})();

/* ═════════ 6. 점화식: 앞의 값으로 다음 값 만들기 ═════════ */
const RECUR=(()=>{
  const fib=n=>{ let a=1,b=1; for(let i=2;i<=n;i++){ [a,b]=[b,a+b]; } return b; }; // a(1)=1, a(2)=2, a(3)=3, a(4)=5...
  const hanoiMoves=memo(n=>{ const m=[], go=(k,a,c,b)=>{ if(k===0) return; go(k-1,a,b,c); m.push([a,c]); go(k-1,b,c,a); }; go(n,0,2,1); return m; });
  const hanoiState=(n,step)=>{ const pegs=[seq(n,i=>n-i),[],[]], mv=hanoiMoves(n); for(let i=0;i<Math.min(step,mv.length);i++){ const [f,t]=mv[i]; pegs[t].push(pegs[f].pop()); } return pegs; };
  const hTime=n=>{ const s=Math.pow(2,n)-1; if(s<60) return num(s)+"초"; if(s<3600) return (s/60).toFixed(1)+"분"; if(s<86400) return (s/3600).toFixed(1)+"시간"; return (s/86400).toFixed(1)+"일"; };
  const LINES=[[[-105,-55],[105,35]],[[-95,65],[105,-50]],[[-20,-105],[55,105]],[[-105,5],[105,-10]],[[-70,-105],[105,70]]];
  const RQS=[
    {t:"세균 1마리가 매시간 2배로 불어나요.",opts:["a(n)=2a(n−1)","a(n)=a(n−1)+2","a(n)=a(n−1)+n"],ans:0,vals:[1,2,4,8,16],why:"매시간 앞 개수의 2배라 a(n)=2a(n−1)이에요."},
    {t:"처음 500원에서 매일 500원씩 저금해요.",opts:["a(n)=2a(n−1)","a(n)=a(n−1)+500","a(n)=a(n−1)+a(n−2)"],ans:1,vals:[5,10,15,20,25],why:"매일 500원을 더하니 a(n)=a(n−1)+500이에요."},
    {t:"2×n 바닥을 2×1 도미노로 채우는 수예요.",opts:["a(n)=2a(n−1)+1","a(n)=a(n−1)+n","a(n)=a(n−1)+a(n−2)"],ans:2,vals:[1,2,3,5,8],why:"끝을 세로 1개나 가로 2개로 채워 앞 둘의 합이에요."},
    {t:"사람이 1명 늘 때마다 모두와 악수해요.",opts:["a(n)=a(n−1)+(n−1)","a(n)=2a(n−1)","a(n)=a(n−1)+1"],ans:0,vals:[0,1,3,6,10],why:"새 사람이 앞 (n−1)명과 악수하니 a(n)=a(n−1)+(n−1)이에요."}
  ];
  return {id:"recurrence",title:"점화식: 앞의 값으로 다음 값 만들기",sub:"큰 문제를 한 번에 세지 말고, 바로 앞 단계에서 이어지는 규칙을 찾아요.",legend:SIM,key:"점화식 피보나치 하노이 탑 등차수열 평면 분할",
    init:()=>({step:0,stN:4,hn:3,hm:0,hN:6,a1:3,dd:4,tar:2,ln:3,cmpN:6,rq:0,rg:-1}),
    enter:S=>{ S.hm=0; S.rg=-1; },
    acts:{
      hStep:S=>{ const mx=(1<<S.hn)-1; if(S.hm>=mx) return false; S.hm++; if(S.hm>=mx) return false; },
      hReset:S=>{ S.hm=0; }
    },
    changed:(S,k)=>{ if(k==="hn") S.hm=0; if(k==="rq") S.rg=-1; },
    goals:[["계단 오르기와 앞 두 값의 합",0],["하노이 탑 점화식과 2ⁿ − 1",1],["한 줄 식으로 100번째 예측",3],["직선이 나누는 평면 조각",4],["증가 속도 비교와 식 고르기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["계단 수",S.stN+"칸",0],["오르는 방법",`${fib(S.stN)}가지`,1]];
      if(s===1) return [["원판",S.hn+"개",0],["옮긴 횟수",`${S.hm} / ${(1<<S.hn)-1}번`,1]];
      if(s===2) return [["공식 2ⁿ − 1",num(Math.pow(2,S.hN)-1)+"번",1],["초당 1번이면",hTime(S.hN),0]];
      if(s===3){ const N=[10,50,100][S.tar]; return [[`${N}번째 항`,num(S.a1+(N-1)*S.dd),1],["규칙",`${S.a1} + ${S.dd}(n−1)`,0]]; }
      if(s===4){ const L=1+S.ln*(S.ln+1)/2; return [["직선 수",S.ln+"개",0],["평면 조각 L(n)",L+"조각",1]]; }
      if(s===5){ const n=S.cmpN; return [["등차 (+3)",num(1+3*(n-1)),0],["평면 (+n)",num(1+n*(n+1)/2),0],["등비 (×2)",num(1<<(n-1)),1]]; }
      const q=RQS[S.rq]; return [["문제",`${S.rq+1} / 4`,0],["판정",S.rg<0?"골라 보세요":S.rg===q.ans?"맞아요!":"다시 봐요",1]];
    },
    steps:[
      {n:"계단 오르기",k:"직접 해보기",h:"1칸 또는 2칸씩 오르는 방법 수예요",
       b:`<p>한 번에 1칸이나 2칸씩 계단을 올라요. n번째 칸에 오기 직전은 <b>(n−1)칸 또는 (n−2)칸</b>뿐이라 <b>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></b>예요.</p>`,
       c:S=>ctl(range("목표 계단 n","stN",S.stN,1,6,1,S.stN+"칸","1칸","6칸"))+`<p>${S.stN<=2?`${S.stN}칸은 직접 세어 <b>${fib(S.stN)}가지</b>예요.`:`${S.stN-1}칸(${fib(S.stN-1)}가지)에서 1칸 오르기 + ${S.stN-2}칸(${fib(S.stN-2)}가지)에서 2칸 뛰기 = <b>${fib(S.stN)}가지</b>예요.`}</p>`,
       r:`이 수열 1, 2, 3, 5, 8, 13…은 number 앱에서 만난 피보나치 수열과 첫 항 위치만 한 칸 다를 뿐 같아요.`,
       scene:S=>{
         const B=seq(6,i=>({id:"st"+i,x:-230+i*82,y:-24,z:0,w:64,d:58,h:22+i*24,face:i<S.stN?String(fib(i+1)):"?",fs:17,tone:i===S.stN-1?"sun":i===S.stN-2||i===S.stN-3?"acc":i<S.stN?"":"ghost",hit:["stN",i+1]}));
         const A=S.stN>=3?[{id:"a1",from:"st"+(S.stN-2),to:"st"+(S.stN-1),w:.16},{id:"a2",from:"st"+(S.stN-3),to:"st"+(S.stN-1),w:.12}]:[];
         return {B,A,L:[above(B[S.stN-1],`${S.stN}칸: ${fib(S.stN)}가지`,{tone:"sun"}),...(S.stN>=3?[under(B[S.stN-2],`a(${S.stN-1})=${fib(S.stN-1)}`,{tone:"mute"})]:[])],V:[[180,0,210]]};
       }},
      {n:"하노이 탑",k:"직접 해보기",h:"원판 n개를 옮기는 T(n) = 2T(n−1) + 1",
       b:`<p>큰 원판은 작은 원판 위에 못 올려요. 맨 아래 원판을 옮기려면 위의 (n−1)개를 치우고, 바닥을 옮긴 뒤, 다시 올려야 해요.</p>`,
       c:S=>{ const tot=(1<<S.hn)-1; return ctl(pickN("원판 수","hn",[2,3,4],S.hn,"개")+GAP+playBtn("hStep","자동 옮기기",420)+act("hStep","한 번 옮기기",1)+act("hReset","처음으로",1))+`<p>최소 <b>${tot}번</b> 움직여요. ${S.hm===tot?"<b>모두 C 기둥으로 옮겼어요!</b>":`T(${S.hn}) = 2×T(${S.hn-1}) + 1 = 2×${(1<<(S.hn-1))-1} + 1 = ${tot}번이에요.`}</p>`; },
       scene:S=>{
         const pegs=hanoiState(S.hn,S.hm), mv=hanoiMoves(S.hn), last=S.hm>0?mv[S.hm-1][1]:-1;
         const B=[0,1,2].map(i=>part("discrete1Hanoi","hp"+i,-190+i*190,0,{disks:pegs[i],maxN:S.hn,hl:i===last?1:0,txt:"ABC"[i]}));
         return {B,L:[above(B[0],"시작 A",{tone:"mute"}),above(B[1],`${S.hm} / ${(1<<S.hn)-1}번`,{tone:S.hm===(1<<S.hn)-1?"ok":"sun"}),above(B[2],"목표 C",{tone:"mute"})]};
       }},
      {n:"2ⁿ − 1 공식",k:"직접 해보기",h:"점화식을 펼치면 2ⁿ − 1이 돼요",
       b:`<p>T(1)=1, T(2)=3, T(3)=7… 매번 2배하고 1을 더하면 원판이 늘 때마다 횟수가 <b>두 배 넘게</b> 불어나요.</p>`,
       c:S=>ctl(range("원판 수 n","hN",S.hN,1,16,1,S.hN+"개","1개","16개"))+`<p>T(${S.hN}) = 2<sup>${S.hN}</sup> − 1 = <b>${num(Math.pow(2,S.hN)-1)}번</b>이에요. 1초에 1번씩 쉬지 않고 옮겨도 <b>${hTime(S.hN)}</b> 걸려요.</p>`,
       r:`전설 속 원판 64개를 1초에 1번 옮기면 약 5,800억 년이 걸려요. 점화식의 거듭제곱이 만드는 폭발이에요.`,
       scene:S=>{
         const hp=part("discrete1Hanoi","hp",-225,0,{disks:seq(Math.min(5,S.hN),i=>Math.min(5,S.hN)-i),maxN:5,txt:`n=${S.hN}`});
         const vals=seq(6,i=>(1<<(i+1))-1), B=chart(vals,{x:-35,y:10,sp:56,w:40,d:48,unit:160/63,id:"ht",tone:i=>i+1===Math.min(6,S.hN)?"sun":"acc"});
         return {B:[hp,...B],L:[under(hp,`원판 ${S.hN}개`),above(B[Math.min(5,S.hN-1)],`2^${S.hN}−1 = ${num(Math.pow(2,S.hN)-1)}`,{tone:"sun"})],V:[[250,10,180]]};
       }},
      {n:"100번째 예측",k:"직접 해보기",h:"한 줄 식으로 100번째를 바로 구해요",
       b:`<p>매번 같은 수 d를 더하는 점화식 a<sub>n</sub> = a<sub>n−1</sub> + d는, 앞을 다 안 세고도 <b>a<sub>1</sub> + (n−1)d</b>로 바로 구해요.</p>`,
       c:S=>{ const N=[10,50,100][S.tar], ans=S.a1+(N-1)*S.dd;
         return ctl(range("첫째 항 a₁","a1",S.a1,1,10,1,S.a1+"","1","10")+range("매번 더하는 수 d","dd",S.dd,2,7,1,"+"+S.dd,"+2","+7")+picks("몇 번째를 구할까요?","tar",["10번째","50번째","100번째"],S.tar))+`<p>${S.a1} + (${N}−1) × ${S.dd} = <b>${num(ans)}</b>이에요. 100번 더할 일을 곱셈 한 번으로 끝냈어요.</p>`; },
       scene:S=>{
         const N=[10,50,100][S.tar], ans=S.a1+(N-1)*S.dd, v5=seq(5,i=>S.a1+i*S.dd);
         const B=chart(v5,{x:-210,y:0,sp:64,w:46,d:50,unit:110/v5[4],id:"ap",tone:()=>"acc"});
         const bigB=part("bar","tar",225,0,{w:72,d:62,h:175,m:"sun",grow:1});
         return {B:[...B,bigB],W:[{...link(B[4],bigB),arrow:1}],L:[under(B[0],`a₁=${S.a1}`),above(B[4],`a₅=${v5[4]}`,{tone:"mute"}),above(bigB,`${N}번째 = ${num(ans)}`,{tone:"sun"})],V:[[230,0,195]]};
       }},
      {n:"평면 자르기",k:"직접 해보기",h:"직선 n개가 평면을 몇 조각으로 나눌까요?",
       b:`<p>평행하지 않고 세 선이 한 점에서 안 만나게 그으면, n번째 직선은 앞의 (n−1)개 선을 만나며 <b>n조각</b>을 새로 만들어요.</p>`,
       c:S=>{ const L=1+S.ln*(S.ln+1)/2; return ctl(range("그은 직선 수 n","ln",S.ln,0,5,1,S.ln+"개","0개","5개"))+`<p>${S.ln===0?"직선이 없으면 종이는 그대로 <b>1조각</b>이에요.":`L(${S.ln}) = L(${S.ln-1}) + ${S.ln} = ${1+(S.ln-1)*S.ln/2} + ${S.ln} = <b>${L}조각</b>이에요. 한 줄 식은 1 + n(n+1)/2예요.`}</p>`; },
       scene:S=>{
         const L=1+S.ln*(S.ln+1)/2, pd=part("pad","pl",-60,0,{w:230,d:230,h:12});
         const W=seq(S.ln,i=>({p:[[LINES[i][0][0]-60,LINES[i][0][1],14],[LINES[i][1][0]-60,LINES[i][1][1],14]],tone:i===S.ln-1?"sun":"acc",over:1}));
         const br=part("bar","pc",195,0,{w:72,d:62,h:12+L*9,m:"green",grow:1});
         return {B:[pd,br],W,L:[under(pd,`직선 ${S.ln}개`),above(br,`${L}조각`,{tone:"ok"})],V:[[200,0,175]]};
       }},
      {n:"속도 비교",k:"직접 해보기",h:"규칙이 조금 달라도 격차가 크게 벌어져요",
       b:`<p>매번 3을 더하기(+3), 단계 번호만큼 더하기(+n), 매번 2배 곱하기(×2)를 같은 단계에서 견줘 보세요.</p>`,
       c:S=>{ const n=S.cmpN, a=1+3*(n-1), b=1+n*(n+1)/2, c=1<<(n-1);
         return ctl(range("단계 n","cmpN",S.cmpN,1,10,1,`n = ${S.cmpN}`,"1","10"))+`<p>n=${n}에서 등차 <b>${a}</b>, 평면 <b>${b}</b>, 등비 <b>${num(c)}</b>예요. ${n<5?"초반엔 엎치락뒤치락 비슷해요.":"조금만 커져도 2배씩 곱하는 등비가 압도적으로 앞서요."}</p>`; },
       scene:S=>{
         const n=S.cmpN, vs=[1+3*(n-1),1+n*(n+1)/2,1<<(n-1)], mx=Math.max(10,...vs);
         const nm=["등차 (+3)","평면 (+n)","등비 (×2)"], ms=["acc","sun","bad"];
         const B=vs.map((v,i)=>part("bar","cm"+i,-170+i*170,0,{w:84,d:68,h:10+v/mx*165,m:ms[i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]}: ${num(vs[i])}`,{tone:i===2&&n>=6?"bad":"mute"})),V:[[0,0,190]]};
       }},
      {n:"식 고르기",k:"직접 해보기",h:"상황을 보고 알맞은 점화식을 골라요",
       b:`<p>n번째가 바로 앞 단계에서 어떻게 만들어지는지 찾으면 점화식이 보여요.</p>`,
       c:S=>{ const q=RQS[S.rq]; return ctl(picks("상황","rq",["1번","2번","3번","4번"],S.rq)+GAP+`<p class="ans"><b>문제 ${S.rq+1}</b>${q.t}</p>`+picks("알맞은 점화식","rg",q.opts,S.rg))+`<p>${S.rg<0?"막대가 늘어나는 모습을 보고 식을 골라 보세요.":S.rg===q.ans?`<b>맞아요!</b> ${q.why}`:`아쉬워요. ${q.why}`}</p>`; },
       scene:S=>{
         const q=RQS[S.rq], mx=Math.max(...q.vals), ok=S.rg===q.ans, bad=S.rg>=0&&!ok;
         const B=chart(q.vals,{sp:86,w:56,d:54,unit:155/mx,id:"rq",tone:i=>ok?"green":bad?"bad":i===4?"sun":"acc"});
         return {B,L:[...B.map((b,i)=>above(b,String(S.rq===1?q.vals[i]*100:q.vals[i]),{tone:i===4?"sun":"mute"})),{id:"lb",x:0,y:95,z:0,dy:26,text:`1~5단계 변화`,tone:"mute"}],V:[[0,0,185]]};
       }}
    ]};
})();
