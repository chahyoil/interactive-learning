"use strict";
/* ═════════ 1장 원자의 안쪽 ═════════
   KEEP["atom"] (러더퍼드) + ISOTOPE + NUCLIDE + SIZES + FOURF */

{ // ───── 새 부품 세 개: 핵(양성자·중성자 공 무더기), 원자(전자구름과 핵), 돋보기
  const pack=memo(n=>{
    if(n===1) return {pts:[[0,0,0]],br:.8};
    if(n===2) return {pts:[[-.5,0,0],[.5,0,0]],br:.5};
    if(n===3) return {pts:[[.5,0,-.15],[-.25,.43,-.15],[-.25,-.43,-.15]],br:.42};
    if(n===4) return {pts:[[.38,.38,.38],[.38,-.38,-.38],[-.38,.38,-.38],[-.38,-.38,.38]],br:.34};
    const r=rng(11+n*7), br=Math.min(.45,Math.cbrt(.5/n)), R=1-br, pts=[];
    for(let i=0;i<n;i++){
      let best=null, bd=-1;
      for(let t=0;t<120;t++){
        let a, b, c; do{ a=r()*2-1; b=r()*2-1; c=r()*2-1; }while(a*a+b*b+c*c>1);
        const q=[a*R,b*R,c*R], md=pts.reduce((m,p)=>Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])),9);
        if(md>bd){ bd=md; best=q; }
        if(md>=1.7*br) break;
      }
      pts.push(best);
    }
    const mid=[0,1,2].map(k=>pts.reduce((s,p)=>s+p[k],0)/n);
    return {pts:pts.map(p=>p.map((v,k)=>v-mid[k])),br};
  });
  const ball=(a,b,r,fill)=>`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:${fill}"/><circle class="n" cx="${(a-r*.3).toFixed(1)}" cy="${(b-r*.32).toFixed(1)}" r="${(r*.34).toFixed(1)}" style="fill:rgba(255,255,255,.5)"/>`;
  // 핵: zp 양성자(붉은 공), nn 중성자(회색 공). 40개를 넘으면 비율만 줄여 그려요. qk면 양성자 속 쿼크 셋.
  ART.particle1Nuc=(w,d,h,o)=>{
    const S=Math.min(w,d,h)/2, cx=w/2, cy=d/2, cz=h/2, zp=o.zp??1, nn=o.nn??0;
    if(o.qk){
      const r=S*.92, big2=o.qk===2, [a,b]=P(cx,cy,cz);
      let s=big2?"":`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:rgba(224,114,95,.38)"/>`;
      const dots=[90,210,330].map((g,i)=>({g,i,x:cx+Math.cos(g*Math.PI/180)*r*.5,y:cy+Math.sin(g*Math.PI/180)*r*.5})).sort((u,v)=>u.x+u.y-v.x-v.y);
      for(const t of dots){ const [u,v]=P(t.x,t.y,cz); s+=ball(u,v,r*(big2?.3:.2),t.i<2?"var(--acc)":"var(--sun)"); }
      return s;
    }
    const tot=Math.max(1,zp+nn), n=Math.min(40,tot), zq=tot>40?Math.round(zp*40/tot):zp, {pts,br}=pack(n), r=br*S;
    const items=pts.map((q,i)=>({q,pr:Math.floor((i+1)*zq/n)>Math.floor(i*zq/n)})).sort((u,v)=>u.q[0]+u.q[1]+u.q[2]-v.q[0]-v.q[1]-v.q[2]);
    let s="";
    for(const {q,pr} of items){ const [a,b]=P(cx+q[0]*S,cy+q[1]*S,cz+q[2]*S); s+=ball(a,b,r,o.cl?MAT[o.cl][1]:pr?"#e0725f":"#aeb8c6"); }
    return s;
  };
  SIZE.particle1Nuc=[84,84,84];
  // 원자: 바닥에 퍼진 전자구름, 두 겹 궤도의 전자 ne개, 한가운데 작은 핵(ns는 핵의 크기)
  ART.particle1Atom=(w,d,h,o)=>{
    const R=Math.min(w,d)/2, cx=w/2, cy=d/2, ne=o.ne??2, ns=o.ns??Math.max(14,R*.28), z0=ns/2+3, items=[];
    let s=disc(cx,cy,0,R,"rgba(143,149,236,.22)",NOL)+disc(cx,cy,0,R,"none",'class="dash"');
    const rings=[R*.5,R*.82], cnt=[Math.min(ne,2),Math.max(0,ne-2)];
    cnt.forEach((c,k)=>{ if(!c) return; s+=disc(cx,cy,z0,rings[k],"none",'class="dash"');
      for(let j=0;j<c;j++){ const g=(j+.5)*2*Math.PI/c+k*.6, x=cx+rings[k]*Math.cos(g), y=cy+rings[k]*Math.sin(g); items.push({dp:x+y,svg:ball(...P(x,y,z0),Math.max(3,R*.07),"var(--sun)")}); } });
    const [a,b]=P(cx-ns/2,cy-ns/2,z0-ns/2);
    items.push({dp:cx+cy,svg:`<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})">${ART.particle1Nuc(ns,ns,ns,{zp:o.zp??1,nn:o.nn??0,cl:o.cl})}</g>`});
    return s+items.sort((u,v)=>u.dp-v.dp).map(t=>t.svg).join("");
  };
  SIZE.particle1Atom=[110,110,36];
  // 돋보기: 받침대에 세운 유리
  ART.particle1Lens=(w,d,h,o)=>{
    const y=d/2, r=Math.min(w,h)*.34, gx=w/2, gz=h*.66, ring=Array.from({length:30},(_,i)=>{ const g=i/30*2*Math.PI; return [gx+r*Math.cos(g),y,gz+r*Math.sin(g)]; });
    return cube(w*.28,d*.2,0,w*.44,d*.6,5,MAT.steel)+line([[gx,y,5],[gx,y,gz-r]],"var(--line-art,#23211d)",8)+line([[gx,y,5],[gx,y,gz-r]],"#93a3b6",4)
      +`<polygon points="${pts(ring.map(q=>P(...q)))}" style="fill:rgba(190,225,255,.5);stroke:#35445f;stroke-width:5;stroke-linejoin:round"/>`
      +line([[gx-r*.55,y,gz+r*.35],[gx-r*.3,y,gz+r*.62]],"rgba(255,255,255,.9)",3);
  };
  SIZE.particle1Lens=[72,34,92];
}

{ // ───── KEEP["atom"]에 이어 붙이는 세 단계. 원래 레슨의 그림 방식(평면 단면 구슬)을 그대로 따라요.
  const xy=(u,v)=>[u/(2*C),-u/(2*C),170+v];
  const tag=(id,u,v,text,tone="")=>{ const [x,y,z]=xy(u,v); return {id,x,y,z,dy:0,text,tone}; };
  const path2=(p,tone="solid",arrow=0)=>({p:p.map(q=>xy(...q)),tone,arrow});
  const ring2=(u,v,r)=>seq(65,i=>[u+r*Math.cos(i*Math.PI/32),v+r*Math.sin(i*Math.PI/32)]);
  const dsc=(id,u,v,r,tone,depth=0)=>prism(id,ring2(u,v,r).slice(0,-1).map(([a,b])=>[a/C+depth,170+b+a/(2*C)+depth]),{y:depth-2,t:2,tone});
  const bead=(id,u,v,r,tone="",face="")=>{ const [x,y,z]=xy(u,v), d=Math.min(12,r*.42); return {...WHEEL,id,x:x-r,y:y-d,z:z-r,w:2*r,d,h:2*r,tone,face,fs:Math.min(22,r*.82),rot:0}; };
  const SZL=["1 mm","1 cm","10 cm","1 m","10 m","100 m","1 km","10 km","100 km"], RD=[7,10,14,20,28,40];
  const NOTE=["100 m는 축구장 길이쯤이에요.","1 km는 걸어서 15분쯤 걸리는 거리예요.","10 km는 달리기 대회의 한 코스 길이예요.","100 km는 고속도로를 차로 한 시간 남짓 달리는 거리예요."];
  const EN=["수소","헬륨","리튬","베릴륨","붕소","탄소","질소","산소","플루오린","네온"];
  const sizeScene=S=>{
    const k=S.ks, B=[], W=[], L=[];
    RD.forEach((r,i)=>{ const u=-220+i*88; B.push(bead("zoom"+i,u,0,r,i===0?"sun":i===5?"ghost thin":"acc"));
      L.push(tag("zl"+i,u,-(r+26)-(i%2)*84,SZL[k+i],i===0?"sun":"mute"));
      if(i<5){ W.push(path2([[u+r+8,0],[u+88-RD[i+1]-8,0]],"solid",1)); L.push(tag("zx"+i,u+44,64,"×10","mute")); } });
    W.push(path2([[-220,-190],[220,-190]],"acc",1)); L.push(tag("zt",0,-224,"10 × 10 × 10 × 10 × 10 = 100,000배","sun"));
    return {B,W,L,V:[xy(-300,-250),xy(300,100)]};
  };
  const eScene=S=>{
    const z=S.za, B=[bead("nuc",0,0,18,"acc")], W=[path2(ring2(0,0,90),"mute"),path2(ring2(0,0,160),"mute")];
    for(let i=0;i<z;i++){ const in2=i<2, c=in2?Math.min(z,2):z-2, j=in2?i:i-2, g=(j+.5)*2*Math.PI/c+(in2?0:.5), r=in2?90:160; B.push(bead("el"+i,r*Math.cos(g),r*Math.sin(g),11,"sun")); }
    return {B,W,L:[tag("nl",0,44,"핵 +"+z,"acc"),tag("el",0,-196,`전자 ${z}개 (−${z})`,"sun")],V:[xy(-260,-215),xy(260,215)]};
  };
  const modelScene=S=>{
    const nu=S.md===1, B=[dsc("area",0,0,147,nu?"ghost thin":"sun thin",20)], W=[path2(ring2(0,0,147),"mute")];
    if(nu) B.push(bead("core",0,0,7,"acc"));
    [-110,-55,8,60,112].forEach((v,i)=>{
      if(nu&&i===2) W.push({...path2([[-230,v],[-14,v],[-150,95]],"acc",1),over:1});
      else W.push({...path2([[-230,v],[0,v+v/100*6],[230,v+v/100*14]],"solid",1),over:1});
    });
    return {B,W,L:[tag("mt",0,196,nu?"양전하가 한곳에 모인 핵 모형":"양전하가 고르게 퍼진 모형","sun"),tag("ra",-215,-196,"알파 입자 →","mute"),tag("rs",95,-196,nu?"아주 드물게 되돌아와요":"모두 거의 곧게 지나가요",nu?"acc":"mute")],V:[xy(-270,-215),xy(270,215)]};
  };
  more(KEEP["atom"],{init:{ks:3,za:6,md:1},goals:[["핵과 원자의 크기 비",0],["원자번호와 핵의 전하",1],["러더퍼드의 결론",2]],steps:[
    {n:"크기 비",k:"직접 해보기",h:"핵을 키우면 원자는 몇 배일까요?",legend:"그림의 크기는 보이도록 바꿨어요. 크기 값은 어림이에요.",
     b:`<p>원자는 약 10<sup>−10</sup> m, 핵은 약 10<sup>−15</sup> m예요. 비는 10<sup>5</sup>, 곧 <b>10만 배</b>예요.</p><p>10을 다섯 번 곱한 수예요. 핵을 키워 봐요.</p>`,
     c:S=>ctl(range("핵을 이만큼 키우면","ks",S.ks,0,3,1,SZL[S.ks],"1 mm","1 m"))+`<p>${SZL[S.ks]} × 100,000 = <b>${SZL[S.ks+5]}</b>이에요. ${NOTE[S.ks]}</p>`,
     r:`무거운 원소는 핵이 커서 비가 줄어요. 원소에 따라 만 배에서 십만 배쯤이에요.`,
     hud:S=>[["핵 크기",SZL[S.ks]],["원자 지름",SZL[S.ks+5],1],["비","10만 배"]],scene:sizeScene},
    {n:"원자번호",k:"직접 해보기",h:"양성자 수가 핵의 전하예요",legend:"전자 자리는 알아보기 쉽게 두 겹으로 그렸어요.",
     b:`<p>핵의 전하는 양성자 수만큼 +예요. 이 수가 <b>원자번호</b>(Z)예요. 전자는 같은 수만큼 핵 바깥에 있어서 원자는 전체로 0이에요.</p>`,
     c:S=>ctl(range("양성자 수 (원자번호)","za",S.za,1,10,1,`${S.za} (${EN[S.za-1]})`,"수소","네온"))+`<p>핵 +${S.za}, 전자 −${S.za}. 같은 거리에서 알파 입자(+2)를 미는 힘은 수소 핵의 <b>${S.za}배</b>예요.</p>`,
     r:`전자가 자리 잡는 규칙은 chem 앱에서 배워요. 여기서는 핵 쪽만 봐요.`,
     hud:S=>[["양성자",S.za+"개"],["핵의 전하","+"+S.za,1],["전자",S.za+"개"]],scene:eScene},
    {n:"결론",k:"직접 해보기",h:"러더퍼드는 무엇을 알아냈을까요?",legend:"화살표는 알파 입자의 경로 예시예요. 실제로 되돌아오는 수는 훨씬 적어요.",
     b:`<p>러더퍼드는 두 모형을 견줬어요. 알파 입자가 뒤로 튕기려면 어느 쪽이 맞을까요? 직접 골라 봐요.</p>`,
     c:S=>ctl(picks("어느 모형일까요?","md",["퍼진 모형","핵 모형"],S.md))+`<p>${S.md?"가운데 아주 작은 핵에 가까이 가면 크게 꺾여요. <b>실험과 맞아요!</b> 양전하와 질량이 핵에 모이고 그 둘레는 거의 빈 곳이에요.":"전하가 고르게 퍼져 있으면 알파 입자는 거의 곧게 지나가요. 뒤로 튕기는 일은 없어서 <b>실험과 맞지 않아요.</b>"}</p>`,
     r:`실험에서 알파 입자 약 8,000개 중 1개꼴로 90°가 넘게 꺾였어요. 퍼진 모형으로는 설명할 수 없었어요.`,
     hud:S=>[["모형",S.md?"핵 모형":"퍼진 모형"],["되돌아옴",S.md?"아주 드물게":"없음",1]],scene:modelScene}
  ]});
}

const ISOTOPE=(()=>{
  const sup=t=>String(t).replace(/[-0-9]/g,c=>"⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  const EL=[["수소","H"],["헬륨","He"],["리튬","Li"],["베릴륨","Be"],["붕소","B"],["탄소","C"],["질소","N"],["산소","O"],["플루오린","F"],["네온","Ne"]];
  const nuc=(id,x,y,zp,nn,o={})=>part("particle1Nuc",id,x,y,{zp,nn,...o});
  const tile=(id,x,y,on)=>part("pad",id,x,y,{w:130,d:130,h:8,m:on?"sun":undefined});
  const nt=(A,Z,s)=>`<span style="display:inline-flex;align-items:center;font-size:1.35em;font-weight:800"><span style="display:inline-flex;flex-direction:column;font-size:.52em;line-height:1.1;text-align:right;margin-right:2px"><span>${A}</span><span>${Z}</span></span>${s}</span>`;
  // 수소 세 종류
  const HY=[["수소-1","보통 수소",0,"대부분의 수소가 이 종류예요. 양성자 하나뿐이라 가장 가벼워요."],["수소-2","중수소",1,"중성자가 하나 있어요. 수소 약 6,400개 중 1개꼴이고 바닷물에도 있어요."],["수소-3","삼중수소",2,"중성자가 둘이에요. 방사성이고 반감기가 약 12년이라 자연에는 거의 없어요."]];
  // 질량수 계산용
  const NU4=[["헬륨-4",2,2],["탄소-12",6,6],["산소-16",8,8],["염소-37",17,20],["철-56",26,30]];
  // 표기: 원소 H C N O와 존재하는 중성자 수
  const E5=[["수소",1,"H",[0,1,2]],["탄소",6,"C",[6,7,8]],["질소",7,"N",[7,8]],["산소",8,"O",[8,9,10]]];
  // 염소의 두 동위원소
  const M35=34.969, M37=36.966, avg=a=>a/100*M35+(1-a/100)*M37;
  // 탄소 동위원소: 중성자 수, 안정 여부, 반감기
  const C7=[[5,0,"약 20분"],[6,1,""],[7,1,""],[8,0,"5,730년"],[9,0,"약 2.4초"]];
  const HEAD=["가볍게","무겁게"];
  const L={id:"isotope",title:"같은 원소, 다른 무게",sub:"양성자 수가 이름을 정하고, 중성자 수가 무게를 바꿔요.",legend:"붉은 공은 양성자, 회색 공은 중성자예요. 크기와 배열은 예시예요.",key:"동위원소 질량수 원자번호 중성자 수소 중수소 삼중수소 평균 원자량 안정 불안정 탄소",
    init:()=>({step:0,zi:0,nc:8,hs:0,u4:1,e5:1,k5:2,ab:76,cs:3}),enter:S=>{},acts:{},
    goals:[["양성자 수가 이름이에요",0],["중성자가 달라지면",1],["수소의 세 종류",2],["질량수 A = Z + N",3],["¹²C와 ¹⁴C 쓰고 읽기",4],["평균 원자량의 까닭",5],["안정한 핵과 불안정한 핵",6]],
    changed:(S,k)=>{ if(k==="e5") S.k5=Math.min(S.k5,E5[S.e5][3].length-1); },
    steps:[
      {n:"이름표",k:"직접 해보기",h:"원소의 이름표는 양성자 수예요",
       b:`<p>양성자가 6개면 탄소, 7개면 질소, 8개면 산소예요. 이 수를 <b>원자번호</b>라고 해요. 원소 이름표예요.</p>`,
       c:S=>{ const Z=6+S.zi; return ctl(picks("원소 고르기","zi",["탄소 (6)","질소 (7)","산소 (8)"],S.zi))+`<p>양성자가 ${Z}개라서 <b>${EL[Z-1][0]}(${EL[Z-1][1]})</b>예요. 양성자를 하나 더하거나 빼면 다른 원소가 돼요.</p>`; },
       r:`원소는 지금까지 118가지가 알려져 있고, 모두 양성자 수가 달라요.`,
       hud:S=>[["양성자",6+S.zi+"개",1],["원소",EL[5+S.zi][0],1]],
       scene:S=>{ const B=[], L=[]; [6,7,8].forEach((Z,i)=>{ const x=-210+i*210, t=tile("pd"+i,x,0,i===S.zi), n=nuc("nu"+i,x,0,Z,Z,{z:8}); B.push(t,n); L.push(above(n,`${EL[Z-1][0]} ${EL[Z-1][1]}`,{tone:i===S.zi?"sun":"mute"}),under(t,`양성자 ${Z}개`,{tone:i===S.zi?"":"mute"})); }); return {B,L}; }},
      {n:"중성자",k:"직접 해보기",h:"중성자가 달라져도 탄소예요",
       b:`<p>중성자는 이름표를 바꾸지 못해요. 양성자가 6개로 같으면 중성자가 몇 개든 <b>탄소</b>예요.</p>`,
       c:S=>{ const N=S.nc-0; const note=N===6?"자연에서 가장 흔한 탄소예요.":N===7?"자연의 탄소 100개 중 1개쯤이에요.":N===8?"자연에 아주 조금 있고 방사성이에요.":"실험실에서 만들 수 있지만 금방 다른 핵으로 바뀌어요."; return ctl(range("중성자 수","nc",S.nc,4,10,1,N+"개","4개","10개"))+`<p>탄소-${6+N}은 질량수가 ${6+N}이에요. 양성자는 6개 그대로예요. ${note}</p>`; },
       r:`같은 원소의 이런 짝을 동위원소라고 해요. 이름표는 같고 무게만 달라요.`,
       hud:S=>[["양성자","6개 (그대로)"],["중성자",S.nc+"개",1],["질량수",6+S.nc,1]],
       scene:S=>{ const a=nuc("ref",-170,0,6,6), b=nuc("cur",150,0,6,S.nc,{w:100,d:100,h:100}); return {B:[a,b],L:[above(a,"기준 탄소-12",{tone:"mute"}),above(b,`탄소-${6+S.nc}`,{tone:"sun"}),under(b,`중성자 ${S.nc}개`)],W:[{...link(a,b),arrow:1}]}; }},
      {n:"수소 셋",k:"직접 해보기",h:"수소에는 세 종류가 있어요",
       b:`<p>가장 가벼운 수소도 중성자가 0개, 1개, 2개인 <b>세 종류</b>가 있어요. 이름도 따로 있어요.</p>`,
       c:S=>ctl(picks("수소 고르기","hs",HY.map(h=>h[0]),S.hs))+`<p><b>${HY[S.hs][1]}</b>이에요. ${HY[S.hs][3]}</p>`,
       r:`중수소는 ²H 또는 D, 삼중수소는 ³H 또는 T로 써요.`,
       hud:S=>[["양성자","1개"],["중성자",S.hs+"개",1],["질량수",1+S.hs,1]],
       scene:S=>{ const B=[], L=[]; HY.forEach((h,i)=>{ const x=-210+i*210, t=tile("pd"+i,x,0,i===S.hs), n=nuc("nu"+i,x,0,1,i,{z:8,w:70,d:70,h:70}); B.push(t,n); L.push(above(n,h[0],{tone:i===S.hs?"sun":"mute"}),under(t,`중성자 ${i}개`,{tone:i===S.hs?"":"mute"})); }); return {B,L}; }},
      {n:"질량수",k:"직접 해보기",h:"A = Z + N 으로 셈해요",legend:"막대 높이는 개수에 비례해요.",
       b:`<p>양성자와 중성자를 합친 수가 <b>질량수</b>(A)예요. 이름 뒤의 숫자가 바로 이 수예요. 모르는 쪽은 빼서 구해요.</p>`,
       c:S=>{ const [nm,Z,N]=NU4[S.u4]; return ctl(picks("핵 고르기","u4",NU4.map(n=>n[0]),S.u4))+`<p>${nm}: A = Z + N → ${Z+N} = ${Z} + N. 중성자는 ${Z+N} − ${Z} = <b>${N}개</b>예요.</p>`; },
       r:`질량수는 세는 수라서 늘 정수예요. 실제 원자의 질량(u)과는 조금 달라요.`,
       hud:S=>{ const [nm,Z,N]=NU4[S.u4]; return [["핵종",nm],["Z + N",`${Z} + ${N}`,1],["A",Z+N,1]]; },
       scene:S=>{ const [nm,Z,N]=NU4[S.u4], k=2.2, z=part("bar","bz",-210,0,{h:Z*k,m:"bad",w:46,d:46}), n=part("bar","bn",-60,0,{h:N*k,m:"steel",w:46,d:46}), a1=part("bar","a1",140,0,{h:Z*k,m:"bad",w:46,d:46}), a2=part("bar","a2",140,0,{h:N*k,m:"steel",w:46,d:46,z:Z*k});
         return {B:[z,n,a1,a2],L:[above(z,`양성자 Z = ${Z}`,{tone:"mute"}),above(n,`중성자 N = ${N}`,{tone:"mute"}),above(a2,`질량수 A = ${Z+N}`,{tone:"sun"}),{id:"pl",x:-135,y:0,z:0,dy:60,text:"+",tone:"mute"},{id:"eq",x:40,y:0,z:0,dy:60,text:"=",tone:"mute"}]}; }},
      {n:"쓰는 법",k:"직접 해보기",h:"¹²C와 ¹⁴C는 이렇게 읽어요",
       b:`<p>원소 기호 왼쪽 위에 질량수를 써요. 아래에 원자번호를 함께 쓰기도 해요. 원소와 중성자 수를 골라서 직접 써 봐요.</p>`,
       c:S=>{ const [nm,Z,sy,L]=E5[S.e5], N=L[Math.min(S.k5,L.length-1)], A=Z+N; return ctl(picks("원소","e5",E5.map(e=>e[0]),S.e5)+range("중성자 수","k5",Math.min(S.k5,L.length-1),0,L.length-1,1,N+"개",HEAD[0],HEAD[1]))+`<p>${nt(A,Z,sy)} 는 <b>${nm}-${A}</b>예요. 중성자는 ${A} − ${Z} = <b>${N}개</b>예요.</p>`; },
       r:`원소 기호가 이미 양성자 수를 알려 줘서, 아래 숫자는 줄여 쓰기도 해요. ¹⁴C처럼요.`,
       hud:S=>{ const [nm,Z,sy,L]=E5[S.e5], N=L[Math.min(S.k5,L.length-1)]; return [["표기",sup(Z+N)+sy,1],["양성자",Z+"개"],["중성자",N+"개"]]; },
       scene:S=>{ const [nm,Z,sy,L]=E5[S.e5], N=L[Math.min(S.k5,L.length-1)], a=nuc("nuc",-140,0,Z,N,{w:100,d:100,h:100}), m=part("monitor","mon",150,0,{w:150,h:110,text:sup(Z+N)+sy,fs:34}); return {B:[a,m],L:[above(a,`양성자 ${Z} · 중성자 ${N}`,{tone:"mute"}),under(a,`${nm}-${Z+N}`),under(m,"쓴 모양",{tone:"sun"})],W:[{...link(a,m),arrow:1}]}; }},
      {n:"평균 원자량",k:"직접 해보기",h:"원자량이 정수가 아닌 까닭",legend:"막대는 33 u를 0으로 잡고 그려서 차이가 크게 보여요. 가방 한 칸은 10%예요.",
       b:`<p>염소는 염소-35와 염소-37이 섞여 있어요. 주기율표의 질량은 두 종류를 <b>비율대로 섞은 평균</b>이에요.</p>`,
       c:S=>{ const a=S.ab, v=avg(a); return ctl(range("염소-35의 비율","ab",a,0,100,1,a+"%","0%","100%"))+`<p>${a/100} × 34.969 + ${Math.round(100-a)/100} × 36.966 =<b>${v.toFixed(2)} u</b>. ${a>=74&&a<=78?"자연의 실제 비율(약 76% : 24%)이에요. 염소의 원자량 35.45가 이 값이에요.":"자연의 실제 비율은 약 76% : 24%예요."}</p>`; },
       r:`원소마다 자연의 비율이 거의 일정해서, 그 평균이 주기율표의 원자량이 돼요.`,
       hud:S=>[["평균 질량",avg(S.ab).toFixed(2)+" u",1],["염소-35",S.ab+"%"],["염소-37",100-S.ab+"%"]],
       scene:S=>{ const n35=Math.round(S.ab/10), cubes=seq(10,i=>part("bar","s"+i,-153+i*34,-140,{w:26,d:26,h:26,m:i<n35?"sun":"acc"})), m=v=>(v-33)*28, b1=part("bar","m1",-170,30,{w:60,d:60,h:m(M35),m:"sun"}), b2=part("bar","m2",170,30,{w:60,d:60,h:m(M37),m:"acc"}), b3=part("bar","m3",0,30,{w:60,d:60,h:m(avg(S.ab)),m:"green"});
         return {B:[...cubes,b1,b2,b3],L:[above(cubes[0],"원자 10개의 가방",{tone:"mute",dy:-30}),above(b1,"염소-35",{tone:"sun"}),above(b2,"염소-37",{tone:"mute"}),above(b3,`평균 ${avg(S.ab).toFixed(2)}`,{tone:"ok"}),under(b1,"34.969 u"),under(b2,"36.966 u"),under(b3,`${avg(S.ab).toFixed(2)} u`)],V:[[0,30,0],[0,-170,0]]}; }},
      {n:"안정과 불안정",k:"직접 해보기",h:"어떤 핵은 시간이 지나면 바뀌어요",
       b:`<p>동위원소 가운데는 그대로 있는 <b>안정</b>한 핵도, 저절로 다른 핵으로 바뀌는 <b>불안정</b>한 핵도 있어요. 탄소로 봐요.</p>`,
       c:S=>{ const [N,st,hl]=C7[S.cs]; return ctl(picks("탄소 동위원소","cs",C7.map(c=>"탄소-"+(6+c[0])),S.cs))+`<p>${st?"<b>안정</b>해요. 스스로 다른 핵으로 바뀌지 않아요.":`<b>불안정</b>해요. 시간이 지나면 다른 핵으로 바뀌어요. 반감기는 ${hl}예요.`}</p>`; },
       r:`중성자가 너무 많거나 적으면 불안정해져요. 어디까지가 안정한지는 다음 레슨의 지도로 봐요.`,
       hud:S=>[["핵",`탄소-${6+C7[S.cs][0]}`],["상태",C7[S.cs][1]?"안정":"불안정",1],["반감기",C7[S.cs][1]?"–":C7[S.cs][2]]],
       scene:S=>{ const [N,st,hl]=C7[S.cs], a=nuc("nuc",-120,0,6,N,{w:110,d:110,h:110}), k=part("safe","stt",160,0,{w:90,d:80,h:90,icon:st?"check":"clock",m:st?"green":"sun"}); return {B:[a,k],L:[above(a,`탄소-${6+N}`,{tone:"sun"}),under(a,`중성자 ${N}개`),under(k,st?"안정":"불안정 · 반감기 "+hl,{tone:st?"ok":"bad"})],W:[{...link(a,k),arrow:1}]}; }}
    ]};
  L.hud=S=>L.steps[S.step].hud(S);
  return L;
})();

const NUCLIDE=(()=>{
  const NM=["수소","헬륨","리튬","베릴륨","붕소","탄소","질소","산소","플루오린","네온"];
  // Z=1~10에서 안정한 핵의 중성자 수
  const STB=[[0,1],[1,2],[3,4],[5],[5,6],[6,7],[7,8],[8,9,10],[10],[10,11,12]];
  const NZ=13, CS=26, X0=-170, cx=n=>X0+n*CS, cz=z=>(z-1)*CS, nm=(z,n)=>`${NM[z-1]}-${z+n}`;
  const isSt=(z,n)=>STB[z-1].includes(n);
  const SP={"1,2":"수소-3(삼중수소)이에요. 반감기는 약 12년이에요.","6,8":"탄소-14예요. 반감기가 5,730년이라 연대 측정에 써요.","4,4":"베릴륨-8이에요. 아주 짧은 시간에 헬륨-4 둘로 쪼개져요."};
  const cell=(z,n,o={})=>({id:`c${z}_${n}`,x:cx(n)+1,y:0,z:cz(z)+1,w:CS-2,d:6,h:CS-2,tone:"acc",...o});
  const mid=(z,n)=>[cx(n)+CS/2,0,cz(z)+CS/2];
  // 벽에 붙은 핵종 지도: 가로 N, 세로 Z
  const wall=(S,o={})=>{
    const B=[], W=[], L=[];
    STB.forEach((list,i)=>list.forEach(n=>B.push(cell(i+1,n,o.hl?.(i+1,n)||{}))));
    for(let n=0;n<=NZ;n++) W.push({p:[[cx(n),0,0],[cx(n),0,10*CS]],tone:"mute"});
    for(let z=0;z<=10;z++) W.push({p:[[cx(0),0,z*CS],[cx(NZ),0,z*CS]],tone:"mute"});
    W.push({p:[[cx(0),0,-16],[cx(NZ)+14,0,-16]],tone:"solid",arrow:1},{p:[[cx(0)-16,0,0],[cx(0)-16,0,10*CS+14]],tone:"solid",arrow:1});
    L.push({id:"axn",x:cx(6.5),y:0,z:-36,dy:0,text:"중성자 수 N →",tone:"mute"},{id:"axz",x:cx(0)-16,y:0,z:10*CS+34,dy:0,text:"양성자 수 Z ↑",tone:"mute"});
    return {B,W,L,V:[[cx(0)-60,0,-50],[cx(NZ)+60,0,10*CS+50]]};
  };
  const NU1=[["수소-1",1,0],["헬륨-4",2,2],["탄소-12",6,6],["산소-16",8,8],["네온-20",10,10]];
  const NU4=[["헬륨-4",2,2],["탄소-12",6,6],["질소-14",7,7],["산소-16",8,8],["네온-20",10,10]];
  const HV=[["헬륨-4",2,2],["칼슘-40",20,20],["철-56",26,30],["주석-120",50,70],["금-197",79,118],["납-208",82,126]];
  const HZ=[["백금",78],["금",79],["수은",80],["탈륨",81],["납",82],["비스무트",83],["폴로늄",84],["아스타틴",85],["라돈",86],["프랑슘",87],["라듐",88],["악티늄",89],["토륨",90],["프로트악티늄",91],["우라늄",92]];
  const HZN={82:"납-208이 가장 무거운 안정한 핵이에요.",83:"비스무트-209는 반감기가 약 2×10¹⁹년이라 거의 안정해 보여요.",90:"토륨-232는 반감기가 약 140억 년이에요.",92:"우라늄-238은 반감기가 약 45억 년이라 지금도 땅속에 남아 있어요."};
  const MG=[[2,"헬륨-4: 양성자 2개, 중성자 2개예요.","헬륨-4"],[8,"산소-16: 양성자 8개, 중성자 8개예요.","산소-16"],[20,"칼슘-40: 양성자 20개, 중성자 20개예요.","칼슘-40"],[28,"니켈은 양성자가 28개예요. 안정한 핵이 다섯 가지예요.","니켈"],[50,"주석은 양성자가 50개예요. 안정한 핵이 열 가지로 가장 많아요.","주석"],[82,"납은 양성자가 82개예요. 납-208은 중성자도 126개예요.","납"],[126,"중성자가 126개인 납-208은 양성자도 82개라 아주 안정해요.","납-208"]];
  const maxd=Math.max(...STB.flatMap((l,i)=>l.map(n=>Math.abs(n-(i+1)))));
  const L={id:"nuclidechart",title:"핵종 지도",sub:"핵 하나하나를 칸 하나로 보고, 안정한 핵의 띠를 따라가요.",legend:"밝은 칸이 안정한 핵이에요. 양성자 10개(네온)까지만 그렸어요.",key:"핵종 지도 안정한 띠 중성자 양성자 납 마법의 수 N Z 비스무트 불안정",
    init:()=>({step:0,n1:2,zr:6,zs:6,ns:8,n4:1,v5:2,hz:4,mg:1}),enter:S=>{},acts:{},
    goals:[["지도에서 핵종 찾기",0],["안정한 띠",1],["띠에서 벗어난 핵",2],["가벼운 핵은 N ≈ Z",3],["무거운 핵은 중성자가 더 많아요",4],["가장 무거운 안정한 핵",5],["마법의 수",6]],
    steps:[
      {n:"지도 읽기",k:"직접 해보기",h:"핵 하나가 칸 하나예요",
       b:`<p>가로에는 <b>중성자 수</b>, 세로에는 <b>양성자 수</b>를 놓으면 모든 핵이 칸 하나씩 가져요. 이 그림이 <b>핵종 지도</b>예요.</p>`,
       c:S=>{ const [t,z,n]=NU1[S.n1]; return ctl(picks("핵 고르기","n1",NU1.map(x=>x[0]),S.n1))+`<p>${t}: 양성자 <b>${z}</b>개는 세로 ${z}번째, 중성자 <b>${n}</b>개는 가로 ${n}번째 칸이에요.</p>`; },
       r:`한 칸이 한 핵이라 핵종이라고 불러요. 알려진 핵종은 3,000가지가 넘어요.`,
       hud:S=>{ const [t,z,n]=NU1[S.n1]; return [["핵",t],["세로 (Z)",z,1],["가로 (N)",n,1]]; },
       scene:S=>{ const [t,z,n]=NU1[S.n1], r=wall(S,{hl:(a,b)=>a===z&&b===n?{tone:"sun",d:22,y:-8}:null}), m=mid(z,n);
         r.W.push({p:[m,[cx(0)-16,0,m[2]]],tone:"sun"},{p:[m,[m[0],0,-16]],tone:"sun"}); r.L.push({id:"lab",x:m[0],y:0,z:m[2]+CS,dy:-14,text:t,tone:"sun"}); return r; }},
      {n:"안정한 띠",k:"직접 해보기",h:"안정한 핵은 띠를 이루어요",
       b:`<p>안정한 핵의 칸만 칠하면 대각선 쪽으로 이어진 <b>띠</b>가 보여요. 양성자 수마다 안정한 중성자 수는 몇 가지뿐이에요.</p>`,
       c:S=>{ const l=STB[S.zr-1]; return ctl(range("양성자 수 Z","zr",S.zr,1,10,1,`${S.zr} (${NM[S.zr-1]})`,"수소","네온"))+`<p>${NM[S.zr-1]}의 안정한 핵은 중성자가 <b>${l.join(", ")}개</b>일 때, ${l.length}가지예요.</p>`; },
       r:`띠 밖의 핵도 만들 수는 있어요. 다만 시간이 지나면 띠 쪽으로 바뀌어요.`,
       hud:S=>[["양성자",S.zr+"개"],["안정한 핵",STB[S.zr-1].length+"가지",1]],
       scene:S=>{ const r=wall(S,{hl:(z,n)=>z===S.zr?{tone:"sun",d:18,y:-6}:null}); r.L.push({id:"row",x:cx(NZ)+50,y:0,z:cz(S.zr)+CS/2,dy:0,text:`${NM[S.zr-1]} N = ${STB[S.zr-1].join(", ")}`,tone:"sun"}); return r; }},
      {n:"점 찍기",k:"직접 해보기",h:"점을 찍어 안정한지 알아봐요",
       b:`<p>Z와 N을 골라 지도에 점을 찍어요. 띠를 벗어나면 <b>불안정</b>해요.</p>`,
       c:S=>{ const z=S.zs, n=S.ns, l=STB[z-1], st=isSt(z,n), side=n>l.at(-1)?1:n<l[0]?-1:0, sp=SP[z+","+n]; return ctl(range("양성자 수 Z","zs",z,1,10,1,z+"개","1개","10개")+range("중성자 수 N","ns",n,0,12,1,n+"개","0개","12개"))+`<p>${nm(z,n)}: ${st?"<b>안정한 핵</b>이에요.":`<b>불안정</b>해요. ${sp||(side>0?"중성자가 너무 많아서 하나가 양성자로 바뀌어요.":"중성자가 너무 적어서 양성자 하나가 중성자로 바뀌어요.")}`}</p>`; },
       r:`바뀌는 방식과 걸리는 시간은 2장에서 자세히 배워요.`,
       hud:S=>{ const z=S.zs, n=S.ns, l=STB[z-1], st=isSt(z,n), t=n>l.at(-1)?l.at(-1):l[0]; return [["핵",nm(z,n)],["판정",st?"안정":"불안정",1],["띠까지",st?"–":Math.abs(n-t)+"칸"]]; },
       scene:S=>{ const z=S.zs, n=S.ns, l=STB[z-1], st=isSt(z,n), r=wall(S), m=mid(z,n); r.B.push({id:"sel",x:cx(n),y:-10,z:cz(z),w:CS,d:26,h:CS,tone:st?"sun":"bad"});
         if(!st){ const t=n>l.at(-1)?l.at(-1):l[0]; r.W.push({p:[[m[0],-6,m[2]],[cx(t)+CS/2,-6,m[2]]],tone:"acc",arrow:1,over:1}); }
         r.L.push({id:"lab",x:m[0],y:0,z:z>=9?m[2]-CS:m[2]+CS,dy:z>=9?14:-14,text:nm(z,n)+(st?" 안정":" 불안정"),tone:st?"sun":"bad"}); return r; }},
      {n:"가벼운 핵",k:"직접 해보기",h:"가벼운 핵은 N ≈ Z 예요",legend:"노란 선은 N = Z인 칸을 이은 선이에요.",
       b:`<p>가벼운 핵에서는 양성자와 중성자의 수가 거의 같아요. 지도에서는 <b>N = Z 선</b> 가까이에 놓여요.</p>`,
       c:S=>{ const [t,z,n]=NU4[S.n4]; return ctl(picks("핵 고르기","n4",NU4.map(x=>x[0]),S.n4))+`<p>${t}: N ÷ Z = ${n} ÷ ${z} = <b>${(n/z).toFixed(2)}</b>. 선 위에 있어요.</p>`; },
       r:`이 지도의 안정한 핵은 모두 N과 Z가 ${maxd}개 안쪽으로만 달라요.`,
       hud:S=>{ const [t,z,n]=NU4[S.n4]; return [["핵",t],["N ÷ Z",(n/z).toFixed(2),1]]; },
       scene:S=>{ const [t,z,n]=NU4[S.n4], r=wall(S,{hl:(a,b)=>a===z&&b===n?{tone:"sun",d:22,y:-8}:null}); r.W.push({p:[[cx(0)+CS/2,-4,cz(1)+CS/2],[cx(10)+CS/2,-4,cz(10)+CS/2]],tone:"sun",over:1}); r.L.push({id:"lab",x:cx(n)+CS/2,y:0,z:cz(z)+CS,dy:-14,text:t,tone:"sun"},{id:"ln",x:cx(11)+CS/2,y:0,z:cz(10)-40,dy:0,text:"N = Z",tone:"mute"}); return r; }},
      {n:"무거운 핵",k:"직접 해보기",h:"무거울수록 중성자가 더 많아요",legend:"붉은 막대는 양성자, 회색 막대는 중성자 수예요.",
       b:`<p>양성자끼리는 서로 밀어내요. 무거워질수록 이 밀어냄을 달래 줄 <b>중성자</b>가 더 많이 필요해요.</p>`,
       c:S=>{ const [t,z,n]=HV[S.v5]; return ctl(picks("핵 고르기","v5",HV.map(x=>x[0]),S.v5))+`<p>${t}: 중성자 ${n} ÷ 양성자 ${z} = <b>${(n/z).toFixed(2)}</b>. ${n/z<1.1?"거의 같아요.":n/z<1.3?"중성자가 조금 더 많아요.":"중성자가 훨씬 더 많아요."}</p>`; },
       r:`중성자는 전기적으로 밀어내지 않으면서 핵력으로 붙들어 줘요. 이 힘은 다음 레슨에서 만나요.`,
       hud:S=>{ const [t,z,n]=HV[S.v5]; return [["핵",t],["Z",z],["N",n],["N ÷ Z",(n/z).toFixed(2),1]]; },
       scene:S=>{ const B=[], L=[]; HV.forEach(([t,z,n],i)=>{ const x=-275+i*110, on=i===S.v5, p=part("pad","pd"+i,x,0,{w:100,d:70,h:6,m:on?"sun":undefined}); B.push(p,part("bar","z"+i,x-22,0,{w:30,d:30,h:z*1.15,m:"bad",z:6}),part("bar","n"+i,x+22,0,{w:30,d:30,h:n*1.15,m:"steel",z:6})); L.push(under(p,t,{tone:on?"sun":"mute"})); }); const s=HV[S.v5]; L.push({id:"top",x:-275+S.v5*110+22,y:0,z:s[2]*1.15+6,dy:-30,text:`N ÷ Z = ${(s[2]/s[1]).toFixed(2)}`,tone:"sun"}); return {B,L}; }},
      {n:"납의 벽",k:"직접 해보기",h:"납보다 무거우면 모두 방사성이에요",legend:"붉은 칸은 안정한 핵이 없는 원소예요.",
       b:`<p>안정한 핵을 가진 가장 무거운 원소는 <b>납</b>(양성자 82개)이에요. 양성자가 83개 이상이면 모든 핵이 불안정해요.</p>`,
       c:S=>{ const [t,z]=HZ[S.hz], ok=z<=82; return ctl(range("양성자 수 Z","hz",S.hz,0,14,1,`${z} (${t})`,"백금 78","우라늄 92"))+`<p>${ok?`${t}(Z = ${z})에는 <b>안정한 핵</b>이 있어요.`:`${t}(Z = ${z})는 <b>모든 핵이 방사성</b>이에요.`} ${HZN[z]||(ok?"":"반감기가 짧아 지구에는 거의 없고, 다른 핵이 붕괴하며 조금씩 생겨요.")}</p>`; },
       r:`양성자가 43개인 테크네튬과 61개인 프로메튬은 납보다 가벼워도 안정한 핵이 없어요.`,
       hud:S=>[["원소",HZ[S.hz][0]],["양성자",HZ[S.hz][1]],["안정한 핵",HZ[S.hz][1]<=82?"있어요":"없어요",1]],
       scene:S=>{ const B=HZ.map(([t,z],i)=>part("bar","h"+i,-280+i*40,0,{w:26,d:26,h:i===S.hz?90:40,m:z<=82?"acc":"bad"})); return {B,L:[above(B[S.hz],`${HZ[S.hz][0]} ${HZ[S.hz][1]}`,{tone:"sun"}),under(B[4],"안정한 핵이 있는 마지막",{tone:"mute"})]}; }},
      {n:"마법의 수",k:"직접 해보기",h:"2, 8, 20, 28, 50, 82, 126",legend:"막대 높이는 수에 비례해요.",
       b:`<p>양성자나 중성자가 이 수만큼 있는 핵은 유난히 안정해요. 이 수를 <b>마법의 수</b>라고 불러요.</p>`,
       c:S=>ctl(picks("마법의 수","mg",MG.map(m=>m[0]),S.mg))+`<p>${MG[S.mg][1]}</p>`,
       r:`양성자와 중성자가 모두 마법의 수인 핵은 특히 안정해요. 헬륨-4, 산소-16, 납-208이 그래요.`,
       hud:S=>[["마법의 수",MG[S.mg][0],1]],
       scene:S=>{ const B=MG.map(([v],i)=>part("bar","m"+i,-186+i*62,0,{w:34,d:34,h:Math.max(6,v*1.2),m:i===S.mg?"sun":"acc"})); return {B,L:[...B.map((b,i)=>under(b,String(MG[i][0]),{tone:i===S.mg?"sun":"mute"})),above(B[S.mg],MG[S.mg][2],{tone:"sun"})]}; }}
    ]};
  L.hud=S=>L.steps[S.step].hud(S);
  return L;
})();

const SIZES=(()=>{
  const sup=t=>String(t).replace(/[-0-9]/g,c=>"⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  const sci=v=>{ let e=Math.floor(Math.log10(v)), m=v/10**e; if(Math.round(m*10)/10>=10){ m/=10; e++; } return `${m.toFixed(1)}×10${sup(e)}`; };
  const U=1.66054e-27, R0=1.2;
  // 2) 핵의 크기: 반지름 R ≈ 1.2 fm × A의 세제곱근
  const NU=[["헬륨",4,2],["탄소",12,6],["철",56,26],["금",197,79],["우라늄",238,92]], rad=A=>R0*Math.cbrt(A);
  // 3) 로그 눈금의 대상
  const LG=[["어른 키",1.7,"약 1.7 m"],["머리카락",1e-4,"약 0.1 mm"],["적혈구",7e-6,"약 7 µm"],["DNA 굵기",2e-9,"약 2 nm"],["원자",1e-10,"약 10⁻¹⁰ m"],["원자핵",1e-15,"약 10⁻¹⁵ m"]];
  const DEC=[[0,"10⁰ m"],[-5,"10⁻⁵ m"],[-10,"10⁻¹⁰ m"],[-15,"10⁻¹⁵ m"]], lh=v=>(Math.log10(v)+16)*9;
  // 4) 원자를 키우기
  const GR=[["10 m","0.1 mm","머리카락 굵기쯤이에요."],["100 m","1 mm","모래알쯤이에요."],["1 km","1 cm","새끼손톱 너비쯤이에요."],["10 km","10 cm","사과 한 알쯤이에요."]];
  // 5) 안으로 들어가기
  const IN=[["원자","약 10⁻¹⁰ m","가운데 핵이 있고, 둘레에 전자가 있어요."],["원자핵","약 10⁻¹⁵ m ~ 10⁻¹⁴ m","양성자와 중성자가 모여 있어요."],["양성자","반지름 약 0.84×10⁻¹⁵ m","쿼크 셋과, 쿼크를 묶는 강한 힘의 에너지가 있어요."],["쿼크","10⁻¹⁸ m보다 작아요","지금 실험으로는 크기를 잴 수 없어서 점처럼 보여요."]];
  // 6) 핵물질의 밀도
  const RHO=A=>A*U/(4/3*Math.PI*(R0*1e-15*Math.cbrt(A))**3);
  const mass=kg=>kg<1?`${kg*1000<10?(kg*1000).toFixed(1):num(kg*1000)} g`:kg<1000?`${num(kg)} kg`:`${big(kg/1000)} 톤`;
  // 7) 두 원자 사이의 힘 (간단한 모형, 상대값)
  const force=r=>24*(2*r**-13-r**-7), kind=f=>f>2?1:f<-2?-1:0;
  const L={id:"sizes",title:"얼마나 작을까",sub:"원자는 10⁻¹⁰ m, 핵은 10⁻¹⁵ m. 로그 눈금으로 따라 내려가요.",legend:"크기는 어림값이에요. 그림은 보이도록 크게 그렸어요.",key:"원자 크기 핵 크기 로그 눈금 펨토미터 밀도 운동장 양성자 쿼크 빈 곳 단단함",
    init:()=>({step:0,hd:80,nu:2,lg:4,gr:1,lv:1,an:80,cm:1,r7:11}),enter:S=>{},acts:{},
    goals:[["원자의 크기",0],["핵의 크기와 비",1],["로그 눈금 읽기",2],["원자를 키우면 핵은",3],["양성자 속",4],["핵의 밀도",5],["빈 곳인데 단단한 까닭",6]],
    steps:[
      {n:"원자 크기",k:"직접 해보기",h:"머리카락 굵기에 원자가 몇 개?",legend:"위의 작은 노란 상자는 원자를 나타내요. 개수는 그림과 달라요.",
       b:`<p>원자의 크기는 약 <b>10<sup>−10</sup> m</b>(0.1 nm)예요. 머리카락 굵기에 원자를 한 줄로 세워 볼게요.</p>`,
       c:S=>{ const n=S.hd*1e-6/1e-10; return ctl(range("머리카락 굵기","hd",S.hd,50,100,10,S.hd+" µm","가늘게","굵게"))+`<p>${S.hd} µm ÷ 10<sup>−10</sup> m = 약 <b>${big(n)}개</b>예요. 머리카락 굵기에 원자가 그만큼 들어가요.</p>`; },
       r:`원자 크기는 원소마다 달라서 0.1 nm쯤이라는 어림이에요. 사람 머리카락은 50~100 µm쯤이에요.`,
       hud:S=>[["머리카락",S.hd+" µm"],["원자 한 줄",big(S.hd*1e4)+"개",1]],
       scene:S=>{ const h=part("bar","hair",-100,0,{w:300,d:26,h:26,m:"navy"}), a=part("particle1Atom","at",190,0,{w:120,d:120,ns:12,ne:2}), t=seq(12,i=>part("bar","t"+i,-228+i*24,0,{w:12,d:12,h:12,m:"sun",z:26}));
         return {B:[h,...t,a],L:[above(h,`머리카락 굵기 ${S.hd} µm`,{dy:-48}),under(h,`원자 약 ${big(S.hd*1e4)}개 한 줄`,{tone:"sun"}),under(a,"원자 하나 약 10⁻¹⁰ m",{tone:"mute"})],W:[{p:[[60,0,14],[112,0,14]],tone:"road",flow:go2(1.4,"sun",2)}]}; }},
      {n:"핵 크기",k:"직접 해보기",h:"핵은 원자의 몇 분의 1일까요?",legend:"1 fm = 10⁻¹⁵ m예요. 반지름 식은 어림이에요. 무거운 핵은 공 일부만 그렸어요.",
       b:`<p>핵의 크기는 <b>펨토미터</b>(fm)로 재요. 반지름은 질량수의 세제곱근에 비례해서, 식은 R ≈ 1.2 fm × A<sup>1/3</sup>이에요.</p>`,
       c:S=>{ const [t,A]=NU[S.nu], R=rad(A); return ctl(picks("핵 고르기","nu",NU.map(n=>`${n[0]} (${n[1]})`),S.nu))+`<p>R ≈ 1.2 × ${A}<sup>1/3</sup> = <b>${R.toFixed(1)} fm</b>. 원자 반지름 10<sup>−10</sup> m는 100,000 fm이라, 원자는 핵의 약 <b>${big(1e5/R)}배</b>예요.</p>`; },
       r:`원소에 따라 비가 달라서 만 배에서 십만 배 사이로 어림해요.`,
       hud:S=>{ const R=rad(NU[S.nu][1]); return [["핵 반지름",R.toFixed(1)+" fm"],["원자 ÷ 핵",big(1e5/R)+"배",1]]; },
       scene:S=>{ const [t,A,Z]=NU[S.nu], R=rad(A), a=part("particle1Atom","at",-190,0,{w:130,d:130,ns:10,zp:2,nn:2}), n=part("particle1Nuc","nu",160,0,{zp:Z,nn:A-Z,w:50+R*10,d:50+R*10,h:50+R*10}); return {B:[a,n],L:[under(a,"원자 반지름 10⁻¹⁰ m",{tone:"mute"}),above(n,`${t} 핵 · 반지름 ${R.toFixed(1)} fm`,{tone:"sun"}),{id:"vs",x:-15,y:0,z:0,dy:60,text:`원자 : 핵 = ${big(1e5/R)} : 1`,tone:"mute"}],W:[{...link(a,n),arrow:1}]}; }},
      {n:"로그 눈금",k:"직접 해보기",h:"한 칸마다 10배씩 작아져요",legend:"막대 높이는 크기의 로그예요. 한 눈금 올라갈 때마다 10배 커져요.",
       b:`<p>너무 작은 크기는 <b>로그 눈금</b>으로 봐요. 눈금 한 칸이 10배예요. 대상을 골라 어른 키가 몇 배 줄어야 하는지 봐요.</p>`,
       c:S=>{ const [t,v,lb]=LG[S.lg], mag=1.7/v; return ctl(picks("대상","lg",LG.map(x=>x[0]),S.lg))+`<p>${t}: ${lb}. 어른 키의 <b>${S.lg?"1/"+sci(mag):"1"}</b>이에요. 키를 이 크기로 보려면 ${S.lg?sci(mag)+"배 확대해야 해요.":"확대할 필요가 없어요."}</p>`; },
       r:`원자는 어른 키의 약 170억분의 1, 핵은 약 1,700조분의 1이에요.`,
       hud:S=>[["대상",LG[S.lg][0]],["크기",LG[S.lg][2],1]],
       scene:S=>{ const B=LG.map(([t,v],i)=>part("bar","g"+i,-240+i*96,0,{w:40,d:40,h:Math.max(5,lh(v)),m:i===S.lg?"sun":"acc"})), b=B[S.lg], ln=part("particle1Lens","lens",-240+S.lg*96,0,{z:b.h+4});
         return {B:[...B,ln],L:[...B.map((x,i)=>under(x,LG[i][0],{tone:i===S.lg?"sun":"mute"})),...DEC.map(([e,tx])=>({id:"dc"+e,x:-318,y:-40,z:lh(10**e),dy:0,text:tx,tone:"mute"}))],W:DEC.map(([e])=>({p:[[-290,-40,lh(10**e)],[270,-40,lh(10**e)]],tone:"mute"}))}; }},
      {n:"운동장",k:"직접 해보기",h:"원자를 운동장만 하게 키우면?",legend:"그림의 운동장과 핵은 보이도록 크기를 바꿨어요.",
       b:`<p>원자를 마음대로 키우고 핵이 얼마나 될지 계산해 봐요. 핵의 크기는 원자의 10<sup>−5</sup>배, 곧 10만분의 1이에요.</p>`,
       c:S=>{ const [a,n,w]=GR[S.gr]; return ctl(picks("원자를 이렇게 키우면","gr",GR.map(g=>g[0]),S.gr))+`<p>${a} ÷ 100,000 = <b>${n}</b>. 핵은 ${w}</p>`; },
       r:`원자 지름이 100 m인 운동장이면 핵은 모래알 하나예요. 나머지 운동장은 전자가 돌아다니는 빈 곳이에요.`,
       hud:S=>[["원자",GR[S.gr][0]],["핵",GR[S.gr][1],1]],
       scene:S=>{ const s=[4,6,9,13][S.gr], f=part("pad","field",0,0,{w:320,d:320,h:8,m:"green"}), c={id:"core",x:-s/2,y:-s/2,z:8,w:s,d:s,h:s,tone:"sun"}; return {B:[f,c],L:[above(c,"핵 "+GR[S.gr][1],{tone:"sun",dy:-34}),under(f,"원자 지름 "+GR[S.gr][0],{tone:"mute"})]}; }},
      {n:"양성자 속",k:"직접 해보기",h:"양성자 안은 무엇으로 차 있을까요?",legend:"안쪽 상자일수록 훨씬 작아요. 크기 비는 그리지 않았어요.",
       b:`<p>원자 안에 핵, 핵 안에 양성자, 양성자 안에 쿼크가 있어요. 한 겹씩 안으로 들어가 봐요.</p>`,
       c:S=>ctl(picks("들여다볼 것","lv",IN.map(x=>x[0]),S.lv))+`<p><b>${IN[S.lv][0]}</b> ${IN[S.lv][1]}. ${IN[S.lv][2]}</p>`,
       r:`쿼크와 강한 힘은 4장에서 자세히 배워요.`,
       hud:S=>[["들여다본 것",IN[S.lv][0]],["크기",IN[S.lv][1],1]],
       scene:S=>{ const sz=[310,210,130,66], pads=sz.map((w,i)=>part("pad","pd"+i,0,0,{w,d:w,h:6,z:i*7,m:i===S.lv?"sun":undefined})), c=[part("particle1Atom","in",0,0,{w:150,d:150,ns:14,z:30}),part("particle1Nuc","in",0,0,{zp:6,nn:6,w:96,d:96,h:96,z:30}),part("particle1Nuc","in",0,0,{qk:1,w:76,d:76,h:76,z:30}),part("particle1Nuc","in",0,0,{qk:2,w:60,d:60,h:60,z:30})][S.lv]; return {B:[...pads,c],L:[above(c,IN[S.lv][0],{tone:"sun",dy:-40}),under(pads[0],IN[S.lv][1],{tone:"mute"})]}; }},
      {n:"핵의 밀도",k:"직접 해보기",h:"성냥갑 하나가 수억 톤이에요",legend:SIM,
       b:`<p>핵의 질량은 거의 그대로인데 크기는 아주 작아요. <b>질량 ÷ 부피</b>를 계산하면 밀도가 어마어마해요.</p>`,
       c:S=>{ const rho=RHO(S.an), m=rho*S.cm*1e-6; return ctl(range("핵의 질량수 A","an",S.an,4,238,2,S.an,"4","238")+range("핵물질의 부피","cm",S.cm,1,10,1,S.cm+" cm³","1 cm³","10 cm³"))+`<p>밀도 = ${S.an} u ÷ ${S.an}개 부피 = <b>${sci(rho)} kg/m³</b>. 어떤 핵이든 같아요. ${S.cm} cm³는 <b>${mass(m)}</b>이에요.</p>`; },
       r:`물의 약 230조 배예요. 이런 밀도에 가까운 천체가 중성자별이에요.`,
       hud:S=>[["밀도",sci(RHO(S.an))+" kg/m³",1],["질량",mass(RHO(S.an)*S.cm*1e-6)]],
       scene:S=>{ const rho=RHO(S.an), ms=[S.cm*1e-3,S.cm*0.01134,rho*S.cm*1e-6], nmz=["물","납","핵물질"], B=ms.map((v,i)=>part("bar","d"+i,-170+i*170,0,{w:70,d:60,h:Math.max(6,(Math.log10(v)+4)*12),m:["steel","navy","sun"][i]})); return {B,L:[...B.map((b,i)=>above(b,`${nmz[i]} ${S.cm} cm³ · ${mass(ms[i])}`,{tone:i===2?"sun":"mute"}))]}; }},
      {n:"단단한 까닭",k:"직접 해보기",h:"빈 곳인데 왜 뚫고 지나가지 못할까요?",legend:"간단한 모형이에요. 힘은 상대값이고 거리는 원자 지름의 배수예요.",
       b:`<p>원자는 거의 빈 곳이에요. 그래도 손은 책상을 뚫지 못해요. 두 원자가 가까워질 때 <b>전자구름</b>이 서로 밀어내기 때문이에요.</p>`,
       c:S=>{ const r=.8+S.r7*.1, f=force(r); return ctl(range("두 원자 사이 거리","r7",S.r7,0,12,1,r.toFixed(1)+"배","붙어요","멀어요"))+`<p>${kind(f)>0?`너무 가까워서 강하게 <b>밀어내요</b>(상대값 ${num(f)}).`:kind(f)<0?`살짝 <b>끌어당겨요</b>(상대값 ${Math.abs(f).toFixed(1)}). 멀수록 약해요.`:"밀고 당기는 힘이 거의 <b>균형</b>이에요. 원자가 편안하게 자리 잡는 거리예요."} 핵끼리는 닿지도 않아요.</p>`; },
       r:`물체가 단단한 것은 빈 곳이 없어서가 아니라, 전자의 전기력 때문이에요.`,
       hud:S=>{ const r=.8+S.r7*.1, f=force(r); return [["거리",r.toFixed(1)+"배"],["힘",kind(f)>0?"밀어요":kind(f)<0?"당겨요":"균형",1]]; },
       scene:S=>{ const r=.8+S.r7*.1, f=force(r), D=r*120, a=part("particle1Atom","a1",-D/2,0,{w:110,d:110,ns:12,ne:2}), b=part("particle1Atom","a2",D/2,0,{w:110,d:110,ns:12,ne:2}), push=kind(f)>0, pull=kind(f)<0, L=Math.min(70,18+Math.abs(f)*3), W=[];
         if(push){ W.push({p:[[-D/2-70,0,20],[-D/2-70-L,0,20]],tone:"bad",arrow:1,over:1},{p:[[D/2+70,0,20],[D/2+70+L,0,20]],tone:"bad",arrow:1,over:1}); } else if(pull){ W.push({p:[[-D/2-70-30,0,20],[-D/2-70,0,20]],tone:"acc",arrow:1,over:1},{p:[[D/2+70+30,0,20],[D/2+70,0,20]],tone:"acc",arrow:1,over:1}); }
         return {B:[a,b],L:[{id:"fc",x:0,y:0,z:50,dy:-30,text:push?"서로 밀어내요":pull?"약하게 끌어당겨요":"균형이에요",tone:push?"bad":"sun"},under(a,"원자",{tone:"mute"}),under(b,"원자",{tone:"mute"})],W,V:[[-300,0,0],[300,0,0]]}; }}
    ]};
  L.hud=S=>L.steps[S.step].hud(S);
  return L;
})();

const FOURF=(()=>{
  const sup=t=>String(t).replace(/[-0-9]/g,c=>"⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  const sci=v=>{ let e=Math.floor(Math.log10(v)), m=v/10**e; if(Math.round(m*10)/10>=10){ m/=10; e++; } return `${m.toFixed(1)}×10${sup(e)}`; };
  const FN=["중력","전자기력","강한 힘","약한 힘"];
  const FD=["질량이 있는 모든 것이 서로 끌어당겨요. 우리를 땅에 붙들고 지구를 태양 둘레에 돌게 해요.","전하를 띤 것 사이에 작용해요. 전기, 자석, 빛, 그리고 물체가 단단한 것도 이 힘 덕분이에요.","핵 속에서 양성자와 중성자를 서로 붙들어요. 아주 세지만 핵 크기쯤의 거리까지만 닿아요.","입자의 종류를 바꾸는 힘이에요. 중성자가 양성자로 바뀌는 베타 붕괴를 일으켜요."];
  const FE=["사과가 떨어져요","자석, 번개","핵이 뭉쳐 있어요","붕괴가 일어나요"];
  const EXP=[-38,-2,0,-6];  // 두 양성자 사이, 핵 크기쯤의 거리에서 강한 힘을 1로 본 대략의 크기 (10의 거듭제곱)
  const KE=8.9875517923e9, QE=1.602176634e-19, GG=6.6743e-11, MP=1.67262192e-27;
  const fe=d=>KE*QE*QE/(d*1e-15)**2, fg=d=>GG*MP*MP/(d*1e-15)**2;
  const wt=F=>{ const kg=F/9.80665; return kg>=1?`약 ${kg.toFixed(kg<10?1:0)} kg짜리 물건의 무게`:`약 ${Math.round(kg*1000)} g짜리 물건의 무게`; };
  // 강한 힘 어림 모형(1~6 fm): 아주 가까울 때만 세고 3 fm쯤부터 전기력에 밀려요
  const fs=d=>5000*Math.exp(-(d-1)/.4), fl=v=>Math.max(4,(Math.log10(v)+2)*30);
  const D5=seq(11,i=>1+i*.5);
  const HL=10.2;
  const CAR=[["중력자 (아직 발견되지 않았어요)","끝없이 멀리","중력"],["광자","끝없이 멀리","전자기력"],["글루온","핵 크기쯤 (약 10⁻¹⁵ m)","강한 힘"],["W와 Z 보손","약 10⁻¹⁸ m","약한 힘"]];
  const PH=[["사과가 떨어져요",0,"지구가 사과를 끌어당겨요. 중력이에요.","globe"],["자석이 클립을 당겨요",1,"자석의 힘은 전기와 한뿌리인 전자기력이에요.","chip"],["핵이 흩어지지 않아요",2,"밀어내는 양성자들을 강한 힘이 붙들어요.","particle1Nuc"],["탄소-14가 바뀌어요",3,"중성자가 양성자로 바뀌는 베타 붕괴는 약한 힘 때문이에요.","clock"],["손이 책상을 못 뚫어요",1,"원자의 전자구름이 서로 밀어내요. 전자기력이에요.","drawers"]];
  const PO={globe:{},chip:{icon:"bolt"},particle1Nuc:{zp:6,nn:6,w:84,d:84,h:84},clock:{t:.5},drawers:{w:150,d:70,h:110}};
  const L={id:"fourforces",title:"네 가지 힘",sub:"우주의 모든 일을 네 가지 힘으로 설명해요.",legend:"그림은 설명을 위한 예시예요.",key:"중력 전자기력 강한 힘 약한 힘 기본 힘 세기 전달 입자 글루온 광자 W Z 보손",
    init:()=>({step:0,fp:2,fb:2,d3:1,so:0,d5:4,tm:10,fm:1,ph:0,gs:-1}),enter:S=>{ S.gs=-1; },acts:{},
    goals:[["네 가지 힘",0],["힘의 세기 비교",1],["양성자끼리의 전기력",2],["핵이 뭉친 까닭",3],["강한 힘은 짧은 거리만",4],["약한 힘과 붕괴",5],["힘을 전하는 입자",6],["현상과 힘 짝짓기",7]],
    steps:[
      {n:"네 가지",k:"직접 해보기",h:"기본 힘은 네 가지뿐이에요",
       b:`<p>세상의 모든 움직임은 <b>네 가지 기본 힘</b>으로 설명돼요. 하나씩 눌러서 맡은 일을 알아봐요.</p>`,
       c:S=>ctl(picks("힘 고르기","fp",FN,S.fp))+`<p><b>${FN[S.fp]}</b>: ${FD[S.fp]}</p>`,
       r:`일상의 힘은 대부분 중력이나 전자기력이에요. 나머지 둘은 핵 속에서 일해요.`,
       hud:S=>[["힘",FN[S.fp],1],["예",FE[S.fp]]],
       scene:S=>{ const o=[part("globe","f0",-270,0,{z:8}),part("chip","f1",-90,0,{icon:"bolt",z:8}),part("particle1Nuc","f2",90,0,{zp:6,nn:6,w:84,d:84,h:84,z:8}),part("clock","f3",270,0,{t:.35,z:8})], B=[], L=[]; o.forEach((b,i)=>{ const p=part("pad","pd"+i,b.x+b.w/2,b.y+b.d/2,{w:124,d:124,h:8,m:i===S.fp?"sun":undefined}); B.push(p,b); L.push(under(p,FN[i],{tone:i===S.fp?"sun":"mute"})); }); L.push(above(o[S.fp],FE[S.fp],{tone:"sun"})); return {B,L}; }},
      {n:"세기 비교",k:"직접 해보기",h:"힘의 세기는 천차만별이에요",legend:"핵 크기쯤 거리의 두 양성자를 견준 대략의 값이에요. 막대는 로그 눈금이에요.",
       b:`<p>네 힘은 세기가 아주 달라요. 기준을 바꿔 가며 다른 힘이 몇 배인지 봐요.</p>`,
       c:S=>{ const e=EXP[S.fb]; return ctl(picks("기준으로 삼을 힘","fb",FN,S.fb))+`<p>${FN.map((n,i)=>i===S.fb?"":`${n} 약 10<sup>${String(EXP[i]-e).replace("-","−")}</sup>배`).filter(Boolean).join(", ")}.</p>`; },
       r:`중력은 가장 약하지만 늘 끌어당기기만 해서, 질량이 큰 별과 행성 사이에서는 가장 중요해요.`,
       hud:S=>[["기준",FN[S.fb]],["가장 센 힘","강한 힘",1]],
       scene:S=>{ const o=[2,1,3,0], B=o.map((f,i)=>part("bar","b"+i,-195+i*130,0,{w:50,d:50,h:Math.max(6,(EXP[f]+40)*4),m:f===S.fb?"sun":"acc"})); return {B,L:[...B.map((b,i)=>under(b,FN[o[i]],{tone:o[i]===S.fb?"sun":"mute"})),...B.map((b,i)=>above(b,o[i]===S.fb?"기준 1":"10"+sup(EXP[o[i]]-EXP[S.fb])+"배",{tone:o[i]===S.fb?"sun":"mute"}))]}; }},
      {n:"전기력",k:"직접 해보기",h:"양성자 둘 사이의 전기력을 재 봐요",legend:SIM,
       b:`<p>양성자는 둘 다 +라서 서로 밀어내요. 쿨롱의 식 F = k·e²/r²로 계산해요. 거리는 펨토미터(fm)로 넣어요.</p>`,
       c:S=>{ const F=fe(S.d3), G=fg(S.d3); return ctl(range("두 양성자 사이 거리","d3",S.d3,1,10,1,S.d3+" fm","1 fm","10 fm"))+`<p>전기력 <b>${sci(F)} N</b>, ${wt(F)}예요. 같은 거리의 중력은 ${sci(G)} N으로, 전기력의 <b>${sci(F/G)}분의 1</b>이에요.</p>`; },
       r:`핵 안에서 양성자는 서로 1~2 fm쯤 떨어져 있어요. 이 큰 밀어냄을 이기는 힘이 필요해요.`,
       hud:S=>[["거리",S.d3+" fm"],["전기력",sci(fe(S.d3))+" N",1],["중력",sci(fg(S.d3))+" N"]],
       scene:S=>{ const g=36+S.d3*16, a=part("particle1Nuc","pa",-g,0,{zp:1,nn:0,w:60,d:60,h:60}), b=part("particle1Nuc","pb",g,0,{zp:1,nn:0,w:60,d:60,h:60}); return {B:[a,b],L:[under(a,"양성자 +",{tone:"mute"}),under(b,"양성자 +",{tone:"mute"}),{id:"fl",x:0,y:0,z:30,dy:-52,text:`전기력 ${sci(fe(S.d3))} N`,tone:"bad"}],W:[{p:[[-g-44,0,30],[-g-90,0,30]],tone:"bad",arrow:1,over:1},{p:[[g+44,0,30],[g+90,0,30]],tone:"bad",arrow:1,over:1}],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"핵이 뭉친 까닭",k:"직접 해보기",h:"밀어내는데도 핵은 왜 뭉쳐 있을까요?",
       b:`<p>그 비밀이 <b>강한 힘</b>이에요. 헬륨-4 핵(양성자 2개, 중성자 2개)에서 강한 힘을 껐다 켜 봐요.</p>`,
       c:S=>ctl(picks("강한 힘","so",["켜짐","꺼짐"],S.so))+`<p>${S.so?"강한 힘이 없으면 양성자 둘은 전기력으로 서로 밀어내요. 핵이 <b>흩어져요</b>.":"강한 힘이 가까운 거리에서 전기력보다 훨씬 세요. 핵이 <b>뭉쳐 있어요</b>."}</p>`,
       r:`강한 힘 덕분에 원자핵이 있고, 그래서 원자와 우리가 있어요.`,
       hud:S=>[["강한 힘",S.so?"꺼짐":"켜짐"],["헬륨-4 핵",S.so?"흩어져요":"뭉쳐 있어요",1]],
       scene:S=>{ const off=S.so, P4=[["pp1",-22,-22,1,0,-200,-40],["nn1",22,-22,0,1,-40,-110],["nn2",-22,22,0,1,40,110],["pp2",22,22,1,0,200,40]], B=P4.map(([id,x1,y1,zp,nn,x2,y2])=>part("particle1Nuc",id,off?x2:x1,off?y2:y1,{zp,nn,w:46,d:46,h:46})), L=[], W=[];
         if(off){ L.push({id:"t0",x:0,y:0,z:0,dy:40,text:"핵이 흩어져요",tone:"bad"},under(B[0],"양성자",{tone:"mute"}),under(B[3],"양성자",{tone:"mute"}),under(B[1],"중성자",{tone:"mute"}),under(B[2],"중성자",{tone:"mute"})); W.push({p:[[-232,-40,24],[-290,-40,24]],tone:"bad",arrow:1,over:1},{p:[[232,40,24],[290,40,24]],tone:"bad",arrow:1,over:1}); }
         else{ L.push({id:"t0",x:0,y:0,z:60,dy:-14,text:"헬륨-4 핵",tone:"sun"}); W.push({p:[[-120,0,24],[-60,0,24]],tone:"acc",arrow:1,over:1},{p:[[120,0,24],[60,0,24]],tone:"acc",arrow:1,over:1}); }
         return {B,L,W,V:[[-300,-120,0],[300,120,0]]}; }},
      {n:"짧은 거리",k:"직접 해보기",h:"강한 힘은 아주 가까울 때만 세요",legend:"모양만 닮게 만든 간단한 모형이에요. 값은 어림이고 막대는 로그 눈금이에요.",
       b:`<p>강한 힘은 핵 크기쯤의 거리에서만 세요. 조금만 멀어져도 빠르게 약해지지만, 전기력은 서서히 줄어요.</p>`,
       c:S=>{ const d=S.d5, a=fs(d), e=fe(d); return ctl(range("두 양성자 사이 거리","d5",d,1,6,.5,d.toFixed(1)+" fm","1 fm","6 fm"))+`<p>강한 힘 ${num(a)} N, 전기력 ${num(e)} N. ${a>e?`강한 힘이 <b>${(a/e).toFixed(1)}배</b>로 앞서요. 핵이 뭉쳐요.`:`전기력이 <b>${(e/a).toFixed(1)}배</b>로 앞서요. 서로 밀어내요.`}</p>`; },
       r:`핵이 큰 원소일수록 한쪽 끝의 양성자와 반대편 끝은 멀리 있어서, 안정하려면 중성자가 더 필요해요.`,
       hud:S=>[["거리",S.d5.toFixed(1)+" fm"],["이기는 힘",fs(S.d5)>fe(S.d5)?"강한 힘":"전기력",1]],
       scene:S=>{ const B=[], L=[]; D5.forEach((d,i)=>{ const x=-250+i*50, on=Math.abs(d-S.d5)<.01; B.push(part("pad","pd"+i,x,0,{w:48,d:70,h:5,m:on?"sun":undefined}),part("bar","s"+i,x-10,0,{w:18,d:30,h:fl(fs(d)),m:"acc",z:5}),part("bar","e"+i,x+10,0,{w:18,d:30,h:fl(fe(d)),m:"bad",z:5})); });
         L.push({id:"ls",x:-250,y:40,z:0,dy:30,text:"가까움",tone:"mute"},{id:"le",x:250,y:40,z:0,dy:30,text:"멀어요",tone:"mute"},{id:"k1",x:-250,y:-40,z:fl(5000)+8,dy:-20,text:"푸른 막대: 강한 힘",tone:"acc"},{id:"k2",x:250,y:-40,z:fl(5000)+8,dy:-20,text:"붉은 막대: 전기력",tone:"bad"}); return {B,L}; }},
      {n:"약한 힘",k:"직접 해보기",h:"약한 힘은 입자를 다른 입자로 바꿔요",legend:"칸 하나는 중성자 5%예요. 평균으로 기대되는 값이에요.",
       b:`<p>핵 밖의 중성자는 오래 못 버텨요. <b>약한 힘</b>이 중성자를 양성자로 바꿔서, 반감기가 약 10분이에요.</p>`,
       c:S=>{ const f=Math.pow(.5,S.tm/HL), rem=Math.round(f*20); return ctl(range("지난 시간","tm",S.tm,0,30,1,S.tm+"분","0분","30분"))+`<p>${S.tm}분 뒤 중성자 20개 중 <b>${rem}개</b>가 남아요. 나머지는 양성자, 전자, 반중성미자로 바뀌었어요.</p>`; },
       r:`핵 속의 중성자는 보통 안 바뀌어요. 핵이 불안정해질 때만 바뀌는데, 바로 이것이 베타 붕괴예요.`,
       hud:S=>[["남은 중성자",Math.round(Math.pow(.5,S.tm/HL)*20)+" / 20",1],["지난 시간",S.tm+"분"]],
       scene:S=>{ const rem=Math.round(Math.pow(.5,S.tm/HL)*20), B=seq(20,i=>part("bar","c"+i,-260+(i%5)*40,-60+Math.floor(i/5)*40,{w:26,d:26,h:26,m:i<rem?"steel":"bad"})), k=part("clock","ck",150,0,{t:S.tm/30}); return {B:[...B,k],L:[{id:"cn",x:-180,y:-60,z:30,dy:-30,text:`중성자 ${rem}개 남음`,tone:"mute"},under(k,S.tm+"분 지남",{tone:"mute"})],V:[[-300,-120,0],[300,120,0]]}; }},
      {n:"전달 입자",k:"직접 해보기",h:"힘은 공을 주고받는 것과 닮았어요",
       b:`<p>힘은 입자 사이에 <b>전달 입자</b>가 오가는 것으로 설명해요. 스케이트 선 두 사람이 공을 던지면 서로 밀려나는 것과 닮았어요.</p>`,
       c:S=>ctl(picks("힘 고르기","fm",FN,S.fm))+`<p><b>${FN[S.fm]}</b>의 전달 입자는 ${["중력자예요. 아직 발견되지 않은 가설 속 입자예요.","광자예요. 닿는 거리가 끝없이 멀어요.","글루온이에요. 닿는 거리가 핵 크기쯤이에요.","W와 Z 보손이에요. 닿는 거리가 약 10⁻¹⁸ m로 아주 짧아요."][S.fm]}</p>`,
       r:`공을 던지면 밀려나는 모습이라 끌어당기는 힘에는 딱 맞지 않아요. 비유로만 봐요. 4장에서 자세히 배워요.`,
       hud:S=>[["힘",FN[S.fm]],["전달 입자",CAR[S.fm][0].split(" (")[0],1],["닿는 거리",CAR[S.fm][1].split(" (")[0]]],
       scene:S=>{ const a=part("particle1Nuc","ea",-190,0,{zp:1,nn:0,w:70,d:70,h:70}), b=part("particle1Nuc","eb",190,0,{zp:1,nn:0,w:70,d:70,h:70}), c=part("particle1Nuc","ec",0,0,{zp:1,nn:0,w:34,d:34,h:34,cl:"sun",z:20}); return {B:[a,c,b],L:[above(c,CAR[S.fm][0],{tone:"sun",dy:-40}),under(a,"입자",{tone:"mute"}),under(b,"입자",{tone:"mute"}),{id:"rg",x:0,y:0,z:0,dy:60,text:"닿는 거리: "+CAR[S.fm][1],tone:"mute"}],W:[{...link(a,b,{off:-14}),flow:go2(1.4,"sun",2)},{...link(a,b,{off:14}),flow:{...go2(1.4,"sun",2),rev:1}}]}; }},
      {n:"힘 짝짓기",k:"직접 해보기",h:"이 현상은 어떤 힘일까요?",
       b:`<p>현상을 고르고 어떤 힘 때문인지 맞혀 봐요.</p>`,
       c:S=>{ const [t,ans,why]=PH[S.ph], g=S.gs; return ctl(picks("현상","ph",["사과","자석","핵","붕괴","책상"],S.ph)+picks("어떤 힘일까요?","gs",FN,g))+`<p>${g<0?"힘을 하나 골라요.":g===ans?`<b>맞아요!</b> ${why}`:`<b>${FN[g]}</b>은 아니에요. 다시 골라요.`}</p>`; },
       r:`한 현상에 여러 힘이 일할 때도 있어요.`,
       hud:S=>[["현상",["사과","자석","핵","붕괴","책상"][S.ph]],["고른 힘",S.gs<0?"–":FN[S.gs],1],["판정",S.gs<0?"–":S.gs===PH[S.ph][1]?"맞아요":"아니에요"]],
       scene:S=>{ const [t,ans,,art]=PH[S.ph], ob=part(art,"ob",0,-95,{...PO[art]}), B=[ob], L=[above(ob,t,{tone:"sun",dy:-32})], W=[]; FN.forEach((f,i)=>{ const ok=S.gs===i, m=ok?(i===ans?"green":"bad"):undefined, p=part("pad","fp"+i,-270+i*180,100,{w:130,d:90,h:10,m}); B.push(p); L.push(under(p,f,{tone:ok?(i===ans?"ok":"bad"):"mute"})); if(ok) W.push({...link(ob,p,{turn:"x"}),flow:go2(1.4,i===ans?"green":"bad",2)}); }); return {B,L,W}; }}
    ]};
  L.hud=S=>L.steps[S.step].hud(S);
  return L;
})();
