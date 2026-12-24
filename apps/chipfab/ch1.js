"use strict";
/* ═════════ 1장 모래에서 웨이퍼까지 ═════════ */
(()=>{
  const q=v=>v.toFixed(1), glow=(cx,cy,z,r,c)=>{ const [a,b]=P(cx,cy,z); return `<ellipse class="n" cx="${q(a)}" cy="${q(b)}" rx="${q(r*RX)}" ry="${q(r*RY)}" style="fill:${c}"/>`; };

  // 1. 실리콘 용광로·도가니·잉곳
  ART.chipfab1Ingot=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, m=mat(o,"steel"), mode=o.mode||"ingot";
    if(mode==="furnace"){
      const r=Math.min(w,d)*.44, bh=h*.64, hot=o.hot;
      let s=cyl(cx,cy,0,r,bh,MAT.navy);
      const [a,b]=P(cx,cy,bh*.42);
      s+=`<rect x="${q(a-r*.48)}" y="${q(b-bh*.22)}" width="${q(r*.96)}" height="${q(bh*.38)}" rx="5" style="fill:${hot?"#f97316":"#334155"}"/>`;
      if(hot) s+=`<rect class="n" x="${q(a-r*.34)}" y="${q(b-bh*.12)}" width="${q(r*.68)}" height="${q(bh*.2)}" rx="3" style="fill:#fde047"/>`;
      s+=disc(cx,cy,bh,r*.82,hot?"#fb923c":"#d6b27b");
      if(hot) s+=glow(cx,cy,bh,r*.55,"#fef08a");
      else s+=cyl(cx,cy,bh,r*.55,h*.12,MAT.card)+cyl(cx,cy,bh+h*.12,r*.3,h*.08,MAT.card);
      s+=cyl(cx-r*.28,cy-r*.1,bh+2,5,h*.34,MAT.off)+cyl(cx+r*.28,cy+r*.1,bh+2,5,h*.34,MAT.off);
      return s;
    }
    if(mode==="pull"){
      const R=Math.min(w,d)*.45, potH=h*.34, th=Math.max(.32,Math.min(1,o.thick??.74)), ir=R*.58*th, lift=Math.max(.15,Math.min(1,o.lift??.72)), ih=(h-potH-24)*lift;
      let s=cyl(cx,cy,0,R,potH,MAT.navy)+disc(cx,cy,potH,R*.84,o.hot?"#f59e0b":"#94a3b8");
      if(o.hot) s+=glow(cx,cy,potH,R*.62,"#fde68a");
      s+=cyl(cx,cy,potH,ir,ih,m);
      // 위쪽 어깨 원뿔(계단식) + 씨앗 막대
      const top=potH+ih;
      s+=cyl(cx,cy,top,ir*.68,6,m)+cyl(cx,cy,top+6,ir*.34,6,m)+cyl(cx,cy,top+12,4,Math.max(10,h-top-12),MAT.steel);
      const [a,b]=P(cx,cy,potH+ih*.5);
      if(!o.poly) s+=`<path class="n" d="M${q(a-ir*RX*.55)} ${q(b-ih*.42)}V${q(b+ih*.42)}" style="stroke:rgba(255,255,255,.5);stroke-width:3;stroke-linecap:round"/>`;
      else{
        for(let i=0;i<3;i++) s+=`<path class="i" d="M${q(a-ir*RX*.7+i*ir*RX*.45)} ${q(b-ih*.45)}L${q(a-ir*RX*.5+i*ir*RX*.42)} ${q(b)}L${q(a-ir*RX*.65+i*ir*RX*.52)} ${q(b+ih*.42)}" style="fill:none;stroke:#334155;stroke-width:1.4"/>`;
      }
      if(o.spin){
        const [sa,sb]=P(cx,cy,h-6);
        s+=`<path class="i" d="M${q(sa-14)} ${q(sb)}a14 5.5 0 1 1 25 2" style="fill:none;stroke:var(--sun-d);stroke-width:2.2"/>`;
      }
      return s;
    }
    // 기본: 완성된 잉곳 기둥 (어깨 + 몸통 + 꼬리)
    const r=Math.min(w,d)*.42*(o.thick??1), tailH=h*.14, shH=h*.14, bodyH=h-tailH-shH-12;
    const mTail=o.hi===2?MAT.sun:m, mBody=o.hi===1?MAT.sun:m, mHead=o.hi===0?MAT.sun:m;
    let s=cyl(cx,cy,0,r*.32,tailH*.5,mTail)+cyl(cx,cy,tailH*.5,r*.68,tailH*.5,mTail);
    s+=cyl(cx,cy,tailH,r,bodyH,mBody);
    const [a,b]=P(cx,cy,tailH+bodyH*.5);
    if(o.poly){
      for(let i=0;i<4;i++){
        const dx=(i-1.5)*r*RX*.42;
        s+=`<path class="i" d="M${q(a+dx)} ${q(b-bodyH*.45)}l${q(i%2?7:-6)} ${q(bodyH*.45)}l${q(i%2?-5:8)} ${q(bodyH*.42)}" style="fill:none;stroke:#24304a;stroke-width:1.6"/>`;
      }
      const [ta,tb]=P(cx,cy,tailH+bodyH);
      s+=`<path class="i" d="M${q(ta-r*RX*.7)} ${q(tb)}L${q(ta+r*RX*.6)} ${q(tb+r*RY*.3)}M${q(ta-r*RX*.2)} ${q(tb-r*RY*.6)}L${q(ta+r*RX*.3)} ${q(tb+r*RY*.6)}" style="fill:none;stroke:#24304a;stroke-width:1.4"/>`;
    }else{
      s+=`<path class="n" d="M${q(a-r*RX*.55)} ${q(b-bodyH*.44)}V${q(b+bodyH*.44)}" style="stroke:rgba(255,255,255,.55);stroke-width:4;stroke-linecap:round"/>`;
    }
    if(o.slice){
      const n=o.slice;
      for(let i=1;i<n;i++){
        const [sa,sb]=P(cx,cy,tailH+bodyH*i/n), rx=r*RX, ry=r*RY;
        s+=`<path class="i" d="M${q(sa-rx)} ${q(sb)}A${q(rx)} ${q(ry)} 0 0 0 ${q(sa+rx)} ${q(sb)}" style="fill:none;stroke:#1e293b;stroke-width:1.4"/>`;
      }
    }
    const top=tailH+bodyH;
    s+=cyl(cx,cy,top,r*.68,shH*.5,mHead)+cyl(cx,cy,top+shH*.5,r*.32,shH*.5,mHead)+cyl(cx,cy,top+shH,4,12,MAT.steel);
    return s;
  };
  SIZE.chipfab1Ingot=[96,96,150];

  // 2. 실리콘 웨이퍼 원판 (거울 광택, 톱자국, 네모 칩 격자, 먼지)
  ART.chipfab1Wafer=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)/2-2, m=mat(o,"navy");
    let s=cyl(cx,cy,0,r,Math.max(5,h),m);
    const Z=Math.max(5,h), [a,b]=P(cx,cy,Z), rx=r*RX, ry=r*RY;
    // 윗면 바탕
    s+=disc(cx,cy,Z,r*.95,o.rough===1?"#94a3b8":o.rough===2?"#b4c2d1":"#64748b",NOL);
    // 거울 광택 줄무늬
    if(!o.rough&&!o.chips){
      s+=`<path class="n" d="M${q(a-rx*.55)} ${q(b-ry*.42)}L${q(a+rx*.22)} ${q(b+ry*.62)}L${q(a+rx*.46)} ${q(b+ry*.44)}L${q(a-rx*.3)} ${q(b-ry*.6)}Z" style="fill:rgba(255,255,255,.32)"/>`;
      s+=`<path class="n" d="M${q(a+rx*.02)} ${q(b-ry*.62)}L${q(a+rx*.64)} ${q(b+ry*.22)}L${q(a+rx*.74)} ${q(b+ry*.1)}L${q(a+rx*.14)} ${q(b-ry*.7)}Z" style="fill:rgba(255,255,255,.2)"/>`;
    }else if(o.rough===1){
      for(let i=-3;i<=3;i++) s+=line([[cx-r*.72,cy+i*r*.2,Z],[cx+r*.72,cy+i*r*.2,Z]],"rgba(30,41,59,.45)",1.4);
    }else if(o.rough===2){
      for(let i=-2;i<=2;i++) s+=line([[cx-r*.65,cy+i*r*.28,Z],[cx+r*.65,cy+i*r*.28,Z]],"rgba(255,255,255,.22)",1.2);
    }
    // 네모 칩 격자 배치 (실제 원 안 계산)
    if(o.chips){
      const {dia=300,sz=20,sh=0}=o.chips, k=(r*.94)/(dia/2), step=sz*k, off=sh?step/2:0, R2=(r*.91)**2, lim=Math.ceil(r/step)+1;
      for(let i=-lim;i<=lim;i++) for(let j=-lim;j<=lim;j++){
        const u0=i*step+off-step/2, v0=j*step+off-step/2, u1=u0+step, v1=v0+step;
        const corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
        const inside=corners.filter(([u,v])=>u*u+v*v<=R2).length;
        if(!inside) continue;
        if(inside===4){
          const pad=step*.08;
          s+=pg([[cx+u0+pad,cy+v0+pad,Z],[cx+u1-pad,cy+v0+pad,Z],[cx+u1-pad,cy+v1-pad,Z],[cx+u0+pad,cy+v1-pad,Z]],"var(--sun)",'class="k"');
        }else{
          // 가장자리 잘린 조각은 원 안쪽으로 클립해 표시
          const cl=corners.map(([u,v])=>{ const len=Math.hypot(u,v); return len>r*.91?[u*r*.91/len,v*r*.91/len]:[u,v]; });
          s+=pg(cl.map(([u,v])=>[cx+u,cy+v,Z]),"rgba(224,133,115,.65)",'class="n"');
        }
      }
    }
    // 테두리 노치 표식
    if(o.notch!==0){
      const [na,nb]=P(cx+r*.72,cy+r*.72,Z);
      s+=`<circle cx="${q(na)}" cy="${q(nb)}" r="3.4" style="fill:var(--stage)"/>`;
    }
    // 먼지 알갱이
    if(o.dust){
      const ptsD=o.dust===1?[[0,0]]:[[-.3,-.2],[.25,.15],[-.1,.35]];
      ptsD.forEach(([du,dv])=>{
        const [da,db]=P(cx+du*r,cy+dv*r,Z+3);
        s+=`<circle cx="${q(da)}" cy="${q(db)}" r="${o.dust===1?6.5:4.5}" style="fill:var(--bad)"/><circle class="n" cx="${q(da)}" cy="${q(db)}" r="${o.dust===1?12:8}" style="fill:rgba(180,65,47,.25)"/>`;
      });
    }
    return s;
  };
  SIZE.chipfab1Wafer=[160,160,16];

  // 3. 칩 단면 층 쌓기(케이크) 블록
  ART.chipfab1Layer=(w,d,h,o)=>{
    const bh=o.base??18, st=o.stack||[];
    let s=cube(0,0,0,w,d,bh,MAT.navy), curZ=bh;
    for(const ly of st){
      const lh=ly.h||14, m=MAT[ly.m||"teal"];
      if(!ly.gap){
        s+=cube(0,0,curZ,w,d,lh,m);
      }else{
        // 두 개의 홈이 파인 단면 (왼쪽 기둥 · 가운데 기둥 · 오른쪽 기둥)
        const s1=w*.22, g1=w*.17, s2=w*.22, g2=w*.17, s3=w-s1-g1-s2-g2;
        const fm=ly.fill?MAT[ly.fill]:null;
        s+=cube(0,0,curZ,s1,d,lh,m);
        if(fm) s+=cube(s1,0,curZ,g1,d,lh,fm);
        s+=cube(s1+g1,0,curZ,s2,d,lh,m);
        if(fm) s+=cube(s1+g1+s2,0,curZ,g2,d,lh,fm);
        s+=cube(s1+g1+s2+g2,0,curZ,s3,d,lh,m);
      }
      curZ+=lh;
    }
    // 빛 비추기(노광) 효과
    if(o.beam){
      for(const bx of [w*.305,w*.695]){
        s+=pg([[bx-8,d*.5,curZ+36],[bx+8,d*.5,curZ+36],[bx+12,d*.5,curZ],[bx-12,d*.5,curZ]],"rgba(250,204,21,.45)",NOL);
        s+=line([[bx,d*.5,curZ+38],[bx,d*.5,curZ+2]],"var(--sun-d)",2.4);
      }
    }
    // 깎기(식각) 화살표
    if(o.etch){
      for(const bx of [w*.305,w*.695]){
        s+=line([[bx,d*.5,curZ+26],[bx,d*.5,curZ-6]],"var(--bad)",2.6);
      }
    }
    // 회로 위 거대한 먼지 바위
    if(o.dust){
      const [da,db]=P(w*.5,d*.5,curZ+14);
      s+=`<circle cx="${q(da)}" cy="${q(db)}" r="${q(Math.min(34,o.dust*16))}" style="fill:var(--bad)"/><circle class="n" cx="${q(da-6)}" cy="${q(db-5)}" r="${q(Math.min(12,o.dust*5))}" style="fill:var(--bad-l)"/>`;
    }
    return s;
  };
  SIZE.chipfab1Layer=[140,120,100];
})();

/* ───────── 1. 모래에서 실리콘으로 ───────── */
const SILICON=(()=>{
  const pur=n=>n===2?"99%":`99.${"9".repeat(n-2)}%`;
  const USE={2:"공업용 거친 실리콘 (예시)",3:"금속 합금 원료 (예시)",4:"일반 화학 원료 (예시)",5:"고순도 금속 수준 (예시)",6:"태양전지용 수준 (예시)",7:"고급 태양전지 (예시)",8:"반도체 문턱 (예시)",9:"반도체 칩 원료 (예시)",10:"고순도 칩 원료 (예시)",11:"첨단 칩 원료 (예시)"};
  const STEPS=["기체로 바꾸기","끓는점으로 거르기","고체로 되돌리기","순도 확인하기"];
  const HINT=["먼저 거친 실리콘을 약품과 반응시켜 <b>기체로 바꿔야</b> 걸러 낼 수 있어요.","기체로 바꿨으니 이제 <b>끓는점 차이</b>로 불순물을 걸러 낼 차례예요.","불순물을 걸렀으니 깨끗한 기체를 다시 <b>고체로 되돌려</b> 모아요.","깨끗한 고체가 모였으니 마지막으로 <b>순도 확인</b>을 해요."];
  const imp=n=>Math.pow(10,11-n);
  const impTxt=n=>n===11?"1개":big(imp(n))+"개";
  const WHY=[
    ["불순물 뒤섞임","엉뚱한 원자가 제멋대로 끼어 있어 전기가 설계대로 흐르지 않아요. 스위치가 멋대로 켜지거나 꺼져요."],
    ["초고순도 바탕","불순물이 거의 없어 전기가 잘 안 통하는 깨끗한 빈 도화지가 돼요. 이제 원하는 대로 바꿀 준비가 끝났어요."],
    ["설계대로만 섞기","깨끗한 바탕 위의 꼭 필요한 자리만 골라 다른 원자를 아주 조금 섞어요. 그래야 스위치가 정확히 작동해요."]
  ];
  return {id:"silicon",title:"모래에서 실리콘으로",sub:"발밑의 흔한 모래가 칩의 재료가 되려면 얼마나 깨끗해져야 할까요?",legend:EX,key:"실리콘 규소 석영 순도 나인 9N 11N 정제 불순물",
    init:()=>({step:0,temp:1000,nines:9,ord:[],err:"",impN:9,why:1}),
    enter:S=>{ S.ord=[]; S.err=""; },
    acts:{
      pick0:S=>pickOrd(S,0), pick1:S=>pickOrd(S,1), pick2:S=>pickOrd(S,2), pick3:S=>pickOrd(S,3),
      resetOrd:S=>{ S.ord=[]; S.err=""; }
    },
    goals:[["모래 속 실리콘과 산소",0],["열로 산소 떼어 내기",1],["순도를 9의 개수로 세기",2],["기체로 바꿔 정제하기",3],["천억 개 속 불순물 계산",4],["초고순도가 필요한 까닭",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원재료","모래(석영)",0],["주성분","실리콘 + 산소",1]];
      if(s===1) return [["가마 온도",num(S.temp)+"°C",0],["상태",S.temp>=1750?"거친 실리콘 (~99% 예시)":"모래 그대로",1]];
      if(s===2) return [["순도 등급",S.nines+"N",1],["순도",pur(S.nines),1]];
      if(s===3) return [["완료한 단계",S.ord.length+" / 4",1],["현재 상태",["거친 실리콘","기체 변환","불순물 분리","초고순도 고체","정제 완료"][S.ord.length],1]];
      if(s===4) return [["순도",S.impN+"N",0],["천억 개 중 불순물",impTxt(S.impN),1]];
      if(s===5) return [["바탕",WHY[S.why][0],0],["전기 동작",["오작동","안정(차단)","설계대로 작동"][S.why],1]];
      return [["시작","모래(석영)",0],["도달","초고순도 실리콘",1]];
    },
    steps:[
      {n:"모래 속 원소",k:"개념",h:"모래의 주성분은 실리콘과 산소예요",
       b:`<p>반도체 칩의 출발점은 뜻밖에도 흔한 모래예요. 모래 속 석영 알갱이는 <b>실리콘</b>(규소)과 산소가 단단히 붙어 있어요.</p><p>지구 껍질에서 산소 다음으로 흔한 원소가 실리콘이라 재료를 넉넉히 구할 수 있어요.</p>`,
       r:`실리콘으로 스위치를 만들어 전기를 켜고 끄는 원리는 ‘반도체와 전자회로’ 앱에서 자세히 다뤄요.`,
       scene:()=>{
         const sd=part("pack","sand",-240,0,{w:76,d:70,h:52,m:"card",text:"모래",fs:18});
         const si=part("chipfab1Ingot","si",20,-105,{w:76,d:76,h:106,m:"acc"});
         const ox=part("bucket","ox",20,105,{w:72,d:72,h:84,n:4,max:6});
         const ch=part("chip","ch",245,0,{w:92,d:92,h:32,m:"sun"});
         return {B:[sd,si,ox,ch],L:[under(sd,"석영 모래"),above(si,"실리콘 (Si)",{tone:"sun"}),under(ox,"산소 (O₂)"),above(ch,"반도체 칩")],W:[{...link(sd,si,{at:-115}),flow:go2(1.6,"acc")},{...link(sd,ox,{at:-115}),flow:go2(1.8,"sun",1)},{...link(si,ch,{at:135}),flow:go2(1.5,"sun")}]};
       }},
      {n:"산소 떼기",k:"직접 해보기",h:"뜨겁게 달궈 산소를 떼어 내요",
       b:`<p>실리콘과 산소는 아주 세게 붙어 있어요. <b>탄소</b>를 섞어 뜨겁게 달구면 산소가 탄소와 만나 기체로 날아가요.</p>`,
       c:S=>ctl(range("전기로 온도 (예시)","temp",S.temp,500,2000,250,num(S.temp)+"°C","500°C","2,000°C"))+`<p>${S.temp>=1750?"산소가 기체로 빠져나가고 <b>거친 실리콘</b>(순도 약 98~99%, 예시)이 남았어요.":"아직 온도가 모자라요. 1,750°C 이상으로 올려 보세요."}</p>`,
       r:`여기서 얻은 거친 실리콘은 금속용으로는 충분하지만, 불순물이 아직 너무 많아 칩에는 못 써요.`,
       scene:S=>{
         const hot=S.temp>=1750;
         const inb=part("pack","sand",-240,0,{w:72,d:64,h:48,m:"card",text:"모래+탄소",fs:13});
         const fur=part("chipfab1Ingot","fur",0,0,{w:116,d:116,h:146,mode:"furnace",hot:hot?1:0});
         const out=part("chipfab1Ingot","si",235,0,{w:80,d:80,h:112,m:hot?"steel":"off",poly:1});
         return {B:[inb,fur,out],L:[under(inb,"모래 + 탄소"),above(fur,hot?"산소 기체 방출!":"아직 반응 전",{tone:hot?"sun":"mute"}),under(out,hot?"거친 실리콘 (~99%)":"아직 없음",{tone:hot?"ok":"mute"})],W:[{...link(inb,fur),flow:go2(1.8,"sun",2)},{...link(fur,out),flow:hot?go2(1.4,"acc",2):null,tone:hot?"road":"cut"}]};
       }},
      {n:"9의 개수",k:"직접 해보기",h:"순도는 9가 몇 개인지로 말해요",
       b:`<p>99%면 깨끗해 보이지만 칩에서는 턱없이 모자라요. 그래서 <b>9가 몇 개</b> 붙는지(N)로 순도를 세요.</p>`,
       c:S=>ctl(range("9의 개수","nines",S.nines,2,11,1,`${S.nines}N (${pur(S.nines)})`,"2N","11N"))+`<p><b>${pur(S.nines)}</b>: ${USE[S.nines]}. ${S.nines>=9?"칩을 만들 수 있는 초고순도 수준이에요.":"9를 더 늘려 반도체 수준까지 올려 보세요."}</p>`,
       r:`9가 한 개 늘 때마다 불순물은 10분의 1로 줄어요. 반도체용은 보통 9N에서 11N 수준(예시)까지 끌어올려요.`,
       scene:S=>{
         const B=seq(11,i=>({id:"d"+i,x:-275+i*50,y:-20,z:0,w:40,d:44,h:i<S.nines?42+i*10:14,face:i<S.nines?"9":"",fs:20,tone:i<S.nines?(i>=8?"sun":"acc"):"ghost",grow:1,delay:i*20}));
         const top=B[S.nines-1];
         return {B,L:[above(top,`${S.nines}N · ${pur(S.nines)}`,{tone:S.nines>=9?"sun":""}),{id:"use",x:-10,y:120,z:0,dy:28,text:USE[S.nines],tone:"mute"}],V:[[-260,0,160],[260,0,160]]};
       }},
      {n:"정제 순서",k:"직접 해보기",h:"기체로 바꿨다 걸러 모아요",
       b:`<p>거친 실리콘을 <b>기체로 바꿔</b> 불순물을 걸러 낸 뒤 다시 고체로 모아요. 알맞은 순서대로 눌러 보세요.</p>`,
       c:S=>{
         const order=[2,0,3,1];
         const btns=order.map(i=>`<button type="button" data-act="pick${i}" ${S.ord.includes(i)?"disabled":""}>${STEPS[i]}</button>`).join("");
         return ctl(`<div class="lb">다음 단계 고르기</div><div class="picks">${btns}<button type="button" data-act="resetOrd">처음부터</button></div>`)+`<p>${S.err?S.err:S.ord.length===4?"<b>완성!</b> 거친 실리콘이 9N~11N 초고순도 덩어리가 됐어요.":`${S.ord.length}단계 완료. ${S.ord.length===0?"첫 번째":"다음"} 단계를 골라 보세요.`}</p>`;
       },
       r:`끓는점이 다른 성질을 이용한 증류 방식으로 불순물을 떼어 내요.`,
       scene:S=>{
         const n=S.ord.length;
         const a=part("chipfab1Ingot","st0",-255,0,{w:76,d:76,h:104,mode:"furnace",hot:n>=1?1:0});
         const b=part("tower","st1",-85,0,{w:76,d:70,h:116,m:n>=2?"teal":"off",st:n>=2?"ok":"off"});
         const c=part("bucket","st2",85,0,{w:78,d:78,h:96,n:n>=3?7:0,max:8});
         const d=part("chipfab1Ingot","st3",255,0,{w:78,d:78,h:112,m:n>=4?"acc":"off"});
         const all=[a,b,c,d];
         return {B:all,L:[above(a,"1. 기체 변환",{tone:n>=1?"ok":"mute"}),under(b,"2. 끓는점 분리",{tone:n>=2?"ok":"mute"}),above(c,"3. 고체 모으기",{tone:n>=3?"ok":"mute"}),under(d,"4. 순도 확인",{tone:n>=4?"sun":"mute"})],W:[{...link(a,b),flow:n>=1?go2(1.5,"sun",2):null},{...link(b,c),flow:n>=2?go2(1.5,"acc",2):null},{...link(c,d),flow:n>=3?go2(1.5,"green",2):null}]};
       }},
      {n:"불순물 세기",k:"직접 해보기",h:"천억 개 속에 불순물은 몇 알일까요?",legend:"막대 높이는 한 칸에 10배씩 달라지는 로그 눈금이에요.",
       b:`<p>실리콘 원자 <b>천억 개</b>(1,000억 개)가 모여 있어요. 순도가 오를수록 불순물 수가 얼마나 줄어드는지 계산해 봐요.</p>`,
       c:S=>ctl(range("순도 등급","impN",S.impN,2,11,1,S.impN+"N","2N","11N"))+`<p>천억 × 10<sup>-${S.impN}</sup> = <b>${impTxt(S.impN)}</b>예요. ${S.impN===11?"지구 인구 80억 명의 12배가 넘는 사람 속에 엉뚱한 사람 딱 1명꼴이에요.":S.impN>=9?"천억 개 가운데 백 개 이하예요.":"아직 불순물이 아주 많아요. 더 올려 보세요."}</p>`,
       r:`2N에서 11N까지 9가 아홉 자리 늘면, 불순물은 10억 분의 1로 줄어들어요.`,
       scene:S=>{
         const vals=seq(10,i=>11-(i+2));
         const B=chart(vals,{x:-230,sp:48,w:34,d:54,unit:16,min:8,id:"im",tone:i=>i+2===S.impN?"sun":i+2>=9?"green":"bad"});
         const sel=B[S.impN-2];
         return {B,L:[above(sel,`${S.impN}N → ${impTxt(S.impN)}`,{tone:S.impN>=9?"sun":"bad"})],V:[[0,0,185]]};
       }},
      {n:"깨끗한 까닭",k:"직접 해보기",h:"불순물 몇 알이 전기를 바꿀 수 있어요",
       b:`<p>실리콘은 다른 원자가 아주 조금만 섞여도 전기 성질이 크게 바뀌어요. 그래서 먼저 <b>빈 도화지</b>처럼 깨끗이 비워 둬야 해요.</p>`,
       c:S=>ctl(picks("실리콘 상태","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`원하는 자리에만 다른 원자를 조금 넣어 전기를 조절하는 원리는 ‘반도체와 전자회로’ 앱과 이 앱의 3장에서 배워요.`,
       scene:S=>{
         const pd=part("pad","grid",-110,0,{w:220,d:180,h:10});
         const r=rng(17), dots=seq(16,i=>{
           const bad=S.why===0&&r()<.38, ctrl=S.why===2&&(i===5||i===10);
           return {id:"at"+i,x:-192+(i%4)*50,y:-68+Math.floor(i/4)*42,z:10,w:30,d:30,h:24,tone:bad?"bad":ctrl?"sun":"acc"};
         });
         const mon=part("monitor","mon",215,0,{w:136,d:62,h:116,st:S.why===0?"bad":S.why===1?"ok":"ok",data:S.why===0?[.2,.9,.1,.8,.3,.95,.2]:S.why===1?[.15,.15,.15,.15,.15,.15,.15]:[.15,.15,.85,.85,.15,.15,.85]});
         return {B:[pd,...dots,mon],L:[under(pd,WHY[S.why][0],{tone:S.why===0?"bad":"sun"}),above(mon,["신호 엉망","안정된 바탕","정확한 스위치"][S.why],{tone:S.why===0?"bad":"ok"})],W:[{...link(pd,mon),flow:go2(1.4,S.why===0?"bad":S.why===1?"acc":"green")}]};
       }},
      {n:"재료에서 칩으로",k:"개념",h:"이제 한 덩어리 결정으로 키울 차례예요",
       b:`<p>모래에서 산소를 떼고 9가 아홉 개 이상인 <b>초고순도 실리콘</b>을 얻었어요. 하지만 아직은 작은 조각들이 모여 있는 상태예요.</p><p>다음 레슨에서는 이 조각들을 녹여 원자가 한 줄로 나란히 선 커다란 기둥으로 키워 봐요.</p>`,
       r:`옛 계산 기계가 진공관에서 실리콘 칩으로 바뀐 이야기는 ‘계산 기계의 역사’ 앱에서 따로 만나 볼 수 있어요.`,
       scene:()=>{
         const s1=part("pack","j0",-260,0,{w:68,d:60,h:46,m:"card",text:"모래",fs:16});
         const s2=part("chipfab1Ingot","j1",-88,0,{w:84,d:84,h:116,mode:"furnace",hot:1});
         const s3=part("tower","j2",88,0,{w:76,d:70,h:112,m:"teal"});
         const s4=part("chipfab1Ingot","j3",260,0,{w:84,d:84,h:122,m:"steel"});
         const all=[s1,s2,s3,s4];
         return {B:all,L:[above(s1,"모래(석영)"),under(s2,"산소 떼기"),above(s3,"기체 정제"),under(s4,"다음: 결정 기둥",{tone:"sun"})],W:[{...link(s1,s2),flow:go2(1.5)},{...link(s2,s3),flow:go2(1.5,"acc")},{...link(s3,s4),flow:go2(1.5,"green")}]};
       }}
    ]
  };
  function pickOrd(S,i){
    if(S.ord.includes(i)) return;
    if(i===S.ord.length){ S.ord=[...S.ord,i]; S.err=""; }
    else S.err=HINT[S.ord.length];
  }
})();

/* ───────── 2. 한 덩어리 결정 키우기 ───────── */
const INGOT=(()=>{
  const RHO=2.33; // 실리콘 밀도 g/cm³
  const diaOf=S=>Math.round(300*(1+(1.0-S.pull)*.36+(15-S.spin)*.004));
  const okPull=S=>Math.abs(diaOf(S)-300)<=14&&S.spin>=10&&S.spin<=20;
  const massKg=(dia,lenCm)=>Math.PI*(dia/20)**2*lenCm*RHO/1000;
  const SH=[
    ["260mm (가늚)","표준 300mm 장비에 올릴 수 없어 통째로 다시 녹여야 해요. 시간과 전기를 크게 잃어요."],
    ["300mm (기준)","장비 규격에 딱 맞아요. 겉면만 살짝 다듬어 바로 웨이퍼로 썰 수 있어요."],
    ["340mm (굵음)","300mm에 맞추려 겉을 깎아 내야 해요. 단면적의 22%나 되는 귀한 단결정이 가루로 버려져요."]
  ];
  const SEC=[
    ["위쪽 어깨","가는 씨앗에서 목표 굵기까지 서서히 넓힌 부분이에요. 웨이퍼로 못 써서 잘라 다시 녹여요."],
    ["가운데 몸통","지름이 일정하게 자란 알맹이예요. 여기를 얇게 썰어 반도체 웨이퍼로 만들어요."],
    ["아래쪽 꼬리","녹은 탕에서 갑자기 떼면 충격으로 결함이 생겨요. 천천히 가늘게 오므려 마무리한 뒤 잘라 재활용해요."]
  ];
  return {id:"ingot",title:"한 덩어리 결정 키우기",sub:"녹인 실리콘에서 원자가 나란히 선 커다란 기둥을 천천히 끌어올려요.",legend:EX,key:"단결정 다결정 잉곳 초크랄스키 씨앗 결정 도가니 밀도",
    init:()=>({step:0,crys:1,bnd:0,pull:1.0,spin:15,sh:1,id:300,il:150,sec:1}),
    goals:[["단결정과 다결정 구분하기",0],["한 덩어리여야 하는 까닭",1],["씨앗에서 기둥 끌어올리기",2],["속도와 회전으로 굵기 맞추기",3],["잉곳 길이와 무게 계산하기",5],["잉곳의 세 부분 살피기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["종류",S.crys?"단결정":"다결정",1],["원자 줄 맞춤",S.crys?"끝까지 한 방향":"조각마다 제각각",1]];
      if(s===1) return [["결정 경계",S.bnd+"개",0],["신호 흐름",S.bnd?"경계마다 방해":"매끈하고 고름",1]];
      if(s===2) return [["녹는점","약 1,414°C",0],["방법","씨앗 끌어올리기",1]];
      if(s===3){ const d=diaOf(S); return [["예상 지름 (예시)",d+"mm",1],["목표(300mm)",okPull(S)?"알맞아요":"조절 필요",1]]; }
      if(s===4) return [["기준 지름","300mm",0],["결과",["규격 미달","딱 맞음","22% 깎아 버림"][S.sh],1]];
      if(s===5) return [["잉곳 크기",`${S.id}mm × ${(S.il/100).toFixed(2)}m`,0],["어림 무게",`약 ${num(massKg(S.id,S.il))}kg`,1]];
      return [["살피는 곳",SEC[S.sec][0],1],["쓰임",S.sec===1?"웨이퍼로 썰기":"잘라 재활용",1]];
    },
    steps:[
      {n:"결정 비교",k:"직접 해보기",h:"줄 맞춘 결정과 뒤죽박죽 덩어리",
       b:`<p>실리콘을 그냥 식히면 원자들이 조각마다 다른 방향으로 굳은 <b>다결정</b>이 돼요. 끝까지 한 방향으로만 반듯하게 쌓인 것이 <b>단결정</b>이에요.</p>`,
       c:S=>ctl(picks("결정 고르기","crys",["다결정 (뒤죽박죽)","단결정 (한 줄로)"],S.crys))+`<p>${S.crys?"원자가 끝까지 똑같은 간격과 방향으로 줄 서 있어요. 어느 부분을 잘라도 성질이 똑같아요.":"작은 결정 조각들이 서로 다른 방향으로 부딪혀 있어요. 조각 사이마다 <b>경계선</b>이 생겨요."}</p>`,
       r:`소금 알갱이나 수정처럼 원자가 규칙적으로 줄지어 선 고체를 결정이라고 해요.`,
       scene:S=>{
         const ing=part("chipfab1Ingot","ing",-185,0,{w:92,d:92,h:144,m:S.crys?"steel":"off",poly:S.crys?0:1});
         const pd=part("pad","zm",145,0,{w:210,d:175,h:10});
         const cl=["acc","sun","violet","teal"];
         const dots=seq(16,i=>{
           const r=Math.floor(i/4), c=i%4, grp=(r<2?0:2)+(c<2?0:1);
           const ox=S.crys?0:(grp===1?6:grp===2?-5:grp===3?4:0), oy=S.crys?0:(grp===1?-4:grp===2?5:0);
           return {id:"cr"+i,x:68+c*44+ox,y:-66+r*38+oy,z:10,w:26,d:26,h:22,tone:S.crys?"acc":(grp%2?"sun":"bad")};
         });
         const W=S.crys?[]:[{p:[[145,-82,34],[145,82,34]],tone:"bad",over:1},{p:[[52,0,34],[238,0,34]],tone:"bad",over:1}];
         return {B:[ing,pd,...dots],L:[under(ing,S.crys?"단결정 잉곳":"다결정 덩어리"),above(pd,S.crys?"원자 배열이 한 방향":"조각 경계가 곳곳에",{tone:S.crys?"ok":"bad"})],W};
       }},
      {n:"한 덩어리 이유",k:"직접 해보기",h:"왜 한 덩어리여야 할까요?",
       b:`<p>결정이 끊기는 <b>경계선</b>은 전자가 달리는 길의 턱과 같아요. 칩 위 수십억 개 스위치가 똑같이 작동하려면 바탕이 한 결정이어야 해요.</p>`,
       c:S=>ctl(range("결정 경계 수 (예시)","bnd",S.bnd,0,6,1,S.bnd===0?"0개 (단결정)":S.bnd+"개","단결정","다결정"))+`<p>${S.bnd===0?"경계가 없어 전기가 막힘없이 고르게 흘러요. 어느 위치에 칩을 만들어도 성능이 같아요.":`경계 <b>${S.bnd}곳</b>이 전자의 길을 막아요. 스위치마다 켜지는 빠르기가 들쭉날쭉해져요.`}</p>`,
       r:`태양전지에는 값이 싼 다결정을 쓰기도 하지만, 미세한 회로를 새기는 반도체 칩에는 단결정이 꼭 필요해요.`,
       scene:S=>{
         const src=part("chip","src",-255,0,{w:84,d:84,h:30,m:"sun",icon:"bolt"});
         const pd=part("pad","way",0,0,{w:270,d:120,h:10});
         const mon=part("monitor","mon",255,0,{w:124,d:58,h:106,st:S.bnd>2?"bad":S.bnd?"busy":"ok",data:seq(7,i=>S.bnd===0?.85:Math.max(.15,.85-S.bnd*.1-((i*7)%3)*.06))});
         const walls=seq(S.bnd,i=>({id:"wl"+i,x:-110+i*(210/Math.max(1,S.bnd)),y:-44,z:10,w:10,d:88,h:42,tone:"bad"}));
         return {B:[src,pd,...walls,mon],L:[under(src,"전기 신호"),above(pd,S.bnd?`경계 ${S.bnd}곳이 방해`:"막힘없는 단결정",{tone:S.bnd?"bad":"ok"}),under(mon,S.bnd?"신호 약해짐":"신호 고름")],W:[{...link(src,mon,{z:24}),flow:go2(1.1+S.bnd*.45,S.bnd>2?"bad":S.bnd?"sun":"green",S.bnd>3?1:3)}]};
       }},
      {n:"씨앗 담그기",k:"개념",h:"녹인 탕에 작은 씨앗 결정을 담가요",
       b:`<p>1,400°C가 넘는 도가니에 초고순도 실리콘을 녹여요. 거기에 완벽한 작은 단결정 막대, <b>씨앗 결정</b>을 담갔다 천천히 끌어올려요.</p><p>녹은 원자들이 씨앗의 줄 맞춤을 그대로 따라 하며 커다란 기둥(<b>잉곳</b>)으로 자라요.</p>`,
       r:`설탕물에 실을 담가 사탕 결정을 키우는 것과 비슷해요. 이 방법을 초크랄스키 공정이라고 불러요.`,
       scene:()=>{
         const p=part("chipfab1Ingot","pull",0,0,{w:146,d:146,h:210,mode:"pull",hot:1,lift:.68,thick:.76,spin:1});
         const l1={id:"lb1",x:-175,y:0,z:170,dy:0,text:"씨앗 결정 (돌리며 끌어올림)",tone:"sun"};
         const l2={id:"lb2",x:175,y:0,z:110,dy:0,text:"자라는 단결정 잉곳",tone:""};
         const l3={id:"lb3",x:175,y:40,z:25,dy:0,text:"녹은 실리콘 도가니 (1,414°C+)",tone:"bad"};
         return {B:[p],L:[l1,l2,l3],W:[{p:[[-92,0,170],[-12,0,170]],tone:"sun",arrow:1},{p:[[95,0,110],[35,0,110]],tone:"acc",arrow:1},{p:[[95,40,35],[52,20,35]],tone:"bad",arrow:1}]};
       }},
      {n:"속도와 회전",k:"직접 해보기",h:"속도와 회전으로 굵기를 맞춰요",
       b:`<p>기둥 굵기와 품질은 <b>끌어올리는 속도</b>와 <b>회전</b>으로 맞춰요. 목표 지름 300mm(예시)를 맞춰 보세요.</p>`,
       c:S=>{
         const d=diaOf(S), ok=okPull(S);
         return ctl(range("끌어올리는 속도 (예시)","pull",S.pull,.4,1.8,.2,S.pull.toFixed(1)+"mm/분","느리게","빠르게")+range("돌리는 속도 (예시)","spin",S.spin,5,25,5,S.spin+"회/분","느리게","빠르게"))+`<p>예상 <b>${d}mm</b>. ${ok?"속도와 회전이 맞아 <b>300mm 단결정</b>이 잘 자라요.":d<286?"너무 빨라 가늘어졌어요. 속도를 늦춰 보세요.":d>314?"너무 느려 굵어졌어요. 속도를 올려 보세요.":S.spin<10?"회전이 느려 열이 치우쳐요.":"회전이 너무 빨라 면이 흔들려요."}</p>`;
       },
       r:`실제 장비는 센서로 지름을 재며 속도와 온도를 자동 조절해요.`,
       scene:S=>{
         const d=diaOf(S), ok=okPull(S), th=Math.max(.36,Math.min(1,d/360));
         const p=part("chipfab1Ingot","pull",-105,0,{w:140,d:140,h:204,mode:"pull",hot:1,lift:.8,thick:th,spin:1,poly:S.spin<10||S.spin>20?1:0});
         const g=part("bar","gd",155,0,{w:68,d:60,h:Math.max(20,d*.5),m:ok?"green":d<286?"bad":"sun",grow:1});
         const ref=part("pad","ref",155,0,{w:98,d:88,h:4});
         return {B:[p,ref,{...g,z:4}],L:[under(p,S.spin<10||S.spin>20?"열 분포 불안정":"안정 회전",{tone:S.spin<10||S.spin>20?"bad":"mute"}),above(g,`${d}mm`,{tone:ok?"ok":"bad"}),under(ref,"목표 300mm")],V:[[155,0,210]]};
       }},
      {n:"굵기가 바뀌면",k:"직접 해보기",h:"굵기가 들쭉날쭉하면 손해가 커요",
       b:`<p>뒤에 이어지는 장비들은 <b>300mm</b> 같은 표준 지름에 맞춰져 있어요. 잉곳 굵기가 기준과 다르면 어떤 일이 생길까요?</p>`,
       c:S=>ctl(picks("만들어진 굵기 (예시)","sh",SH.map(x=>x[0]),S.sh))+`<p>${SH[S.sh][1]}</p>`,
       r:`실제로도 목표보다 몇 mm만 살짝 굵게 키운 뒤, 원통 연삭기로 정확히 300mm에 맞게 겉을 다듬어요.`,
       scene:S=>{
         const th=[.72,.86,1.0][S.sh];
         const ing=part("chipfab1Ingot","ing",-155,0,{w:104,d:104,h:156,thick:th,m:S.sh===0?"bad":S.sh===1?"steel":"sun"});
         const wf=part("chipfab1Wafer","tpl",145,0,{w:156,d:156,h:14,m:"acc"});
         return {B:[ing,wf],L:[above(ing,["260mm (너무 가늚)","300mm (규격 일치)","340mm (겉 22% 깎음)"][S.sh],{tone:S.sh===1?"ok":"bad"}),under(wf,"장비 표준 300mm")],W:[{...link(ing,wf),tone:S.sh===0?"cut":"road",flow:S.sh===0?null:go2(1.5,S.sh===1?"green":"sun")}]};
       }},
      {n:"길이와 무게",k:"직접 해보기",h:"잉곳 무게 어림해 보기",legend:"원기둥 부피 × 실리콘 밀도(약 2.33g/cm³)로 계산했어요.",
       b:`<p>실리콘 밀도는 약 <b>2.33g/cm³</b>예요. 지름과 길이로 무게를 계산해 봐요.</p>`,
       c:S=>{
         const kg=massKg(S.id,S.il), men=kg/70;
         return ctl(pickN("잉곳 지름","id",[200,300],S.id,"mm")+range("잉곳 길이 (예시)","il",S.il,50,200,25,(S.il/100).toFixed(2)+"m","0.5m","2.0m"))+`<p>약 <b>${num(kg)}kg</b>으로 어른 <b>${num1(men)}명</b> 무게라 기중기로 옮겨요.</p>`;
       },
       r:`지름이 1.5배 커지면 단면적이 2.25배 넓어져 무게도 2.25배예요.`,
       scene:S=>{
         const kg=massKg(S.id,S.il), cnt=Math.max(1,Math.min(6,Math.round(kg/70)));
         const ing=part("chipfab1Ingot","ing",-170,0,{w:S.id===300?112:82,d:S.id===300?112:82,h:76+S.il*.55,m:"steel"});
         const ps=seq(cnt,i=>part("person","mn"+i,70+(i%3)*64,-36+Math.floor(i/3)*78,{w:36,d:36,h:54,m:i%2?"acc":"sun",delay:i*40}));
         return {B:[ing,...ps],L:[above(ing,`약 ${num(kg)}kg`,{tone:"sun"}),under(ing,`${S.id}mm × ${(S.il/100).toFixed(2)}m`),{id:"pm",x:135,y:85,z:0,dy:26,text:`어른 약 ${num1(kg/70)}명 무게`,tone:"mute"}],V:[[-170,0,200],[230,80,0]]};
       }},
      {n:"잉곳 모양",k:"직접 해보기",h:"완성된 잉곳의 세 부분을 살펴봐요",
       b:`<p>완성된 잉곳은 양끝이 뾰족한 거대한 은빛 연필 모양이에요. 세 부분을 눌러 어디를 웨이퍼로 쓰는지 확인해 봐요.</p>`,
       c:S=>ctl(picks("살펴볼 부분","sec",SEC.map(x=>x[0]),S.sec))+`<p>${SEC[S.sec][1]}</p>`,
       r:`잘라 낸 어깨와 꼬리도 초고순도 실리콘이라 버리지 않고 깨뜨려 다시 도가니에 넣어 녹여 써요.`,
       scene:S=>{
         const ing=part("chipfab1Ingot","ing",-90,0,{w:116,d:116,h:186,m:"steel",hi:S.sec});
         const dst=S.sec===1?part("chipfab1Wafer","out",185,0,{w:146,d:146,h:14,m:"acc"}):part("chipfab1Ingot","out",185,0,{w:102,d:102,h:132,mode:"furnace",hot:1});
         return {B:[ing,dst],L:[above(ing,SEC[S.sec][0],{tone:"sun"}),under(dst,S.sec===1?"얇게 썰어 웨이퍼로":"다시 녹여 재활용",{tone:S.sec===1?"ok":"mute"})],W:[{...link(ing,dst),flow:go2(1.4,S.sec===1?"green":"sun")}]};
       }}
    ]
  };
})();

/* ───────── 3. 잉곳을 얇게 썰어 거울처럼 ───────── */
const WAFER=(()=>{
  const WT=.78, LEN=1000; // 예시: 1m 몸통, 웨이퍼 두께 0.78mm
  const cutCnt=k=>Math.floor(LEN/(WT+k)), lossPct=k=>k/(WT+k)*100;
  // 실제 원 안에 들어가는 온전한 네모 칩 수와 가장자리 잘린 칸 수 계산
  const packDies=memo((dia,sz,sh=0)=>{
    const R=dia/2-3, off=sh?sz/2:0, lim=Math.ceil(R/sz)+1;
    let good=0, edge=0;
    for(let i=-lim;i<=lim;i++) for(let j=-lim;j<=lim;j++){
      const u0=i*sz+off-sz/2, v0=j*sz+off-sz/2, u1=u0+sz, v1=v0+sz;
      const inN=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].filter(([u,v])=>u*u+v*v<=R*R).length;
      if(inN===4) good++; else if(inN>0) edge++;
    }
    return {good,edge};
  });
  const POL=[
    ["갓 썬 상태","톱날이 지나간 미세한 자국과 흠집이 남아 표면이 거칠어요."],
    ["거칠게 갈기","회전판 사이에 연마재를 넣어 두께를 고르게 맞추고 큰 흠집을 없애요."],
    ["거울 닦기","화학 약품과 아주 고운 가루로 닦아 얼굴이 비칠 만큼 매끈하게 마무리해요."]
  ];
  const SCL=[
    ["원래 300mm","1nm","웨이퍼 표면의 울퉁불퉁함을 1nm(10억 분의 1m, 예시)라고 해 봐요."],
    ["서울 크기 (30km)","0.1mm (종이 1장)","300mm를 10만 배 키워 서울만 해져도 굴곡은 복사 용지 한 장 두께뿐이에요."],
    ["지구 크기 (12,700km)","4.2cm (탁구공)","지구만 하게 약 4,200만 배 키워도 가장 높은 굴곡이 탁구공 하나 높이예요."]
  ];
  return {id:"wafer",title:"잉곳을 얇게 썰어 거울처럼",sub:"실리콘 기둥을 얇은 원판으로 자르고 거울처럼 닦아 칩을 올릴 판을 만들어요.",legend:SIM,key:"웨이퍼 절단 커프 와이어소 래핑 폴리싱 평탄도 200mm 300mm 노치",
    init:()=>({step:0,kerf:.2,pol:0,sc:1,ds:15,cs:20,sh:0,es:20}),
    goals:[["톱날 두께만큼 잃는 양 계산",0],["거친 단면을 거울처럼 닦기",1],["매끈함을 크기로 실감하기",2],["200mm와 300mm 넓이 비교",3],["둥근 판에 네모 칩 배치하기",4],["가장자리가 버려지는 까닭",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["나오는 웨이퍼 (예시)",num(cutCnt(S.kerf))+"장",1],["가루로 잃는 양",lossPct(S.kerf).toFixed(1)+"%",1]];
      if(s===1) return [["가공 단계",POL[S.pol][0],0],["표면 상태",["거침","꽤 평평","거울 광택"][S.pol],1]];
      if(s===2) return [["키운 크기",SCL[S.sc][0],0],["굴곡 높이 (예시)",SCL[S.sc][1],1]];
      if(s===3){ const a=packDies(200,S.ds).good, b=packDies(300,S.ds).good; return [["200mm 칩 수",a+"개",0],["300mm 칩 수",b+"개",1],["비율",num1(b/Math.max(1,a))+"배",1]]; }
      if(s===4){ const r=packDies(300,S.cs,S.sh); return [["온전한 칩",r.good+"개",1],["잘린 가장자리",r.edge+"칸",0]]; }
      if(s===5){ const r=packDies(300,S.es,0), use=r.good*S.es*S.es/(Math.PI*150*150)*100; return [["쓰는 넓이",use.toFixed(0)+"%",1],["버리는 넓이",(100-use).toFixed(0)+"%",1]]; }
      return [["표준 지름 (예시)","300mm",0],["방향 표식","노치",1]];
    },
    steps:[
      {n:"얇게 썰기",k:"직접 해보기",h:"가는 철사 톱으로 얇게 썰어요",legend:"1m 몸통을 0.78mm 두께(예시)로 썬다고 보고 계산했어요.",
       b:`<p>잉곳을 썰 때는 <b>톱날 두께</b>(커프)만큼 실리콘이 가루로 사라져요. 1m 기둥에서 몇 장이 나올까요?</p>`,
       c:S=>ctl(range("철사 톱 두께 (예시)","kerf",S.kerf,.1,.4,.05,S.kerf.toFixed(2)+"mm","가늘게","두껍게"))+`<p><b>${num(cutCnt(S.kerf))}장</b>이 나오고 <b>${lossPct(S.kerf).toFixed(1)}%</b>가 가루로 사라져요. ${S.kerf<=.15?"톱날이 가늘수록 더 많이 얻어요.":"톱날이 두꺼울수록 버리는 양이 늘어요."}</p>`,
       r:`실제로는 다이아몬드 가루를 입힌 가는 철사 수백 가닥으로 한꺼번에 썰어요.`,
       scene:S=>{
         const loss=lossPct(S.kerf), ok=100-loss;
         const ing=part("chipfab1Ingot","ing",-230,0,{w:92,d:92,h:146,m:"steel",slice:8});
         const wf=part("chipfab1Wafer","wf",-15,0,{w:128,d:128,h:12,rough:1});
         const b1=part("bar","ok",165,-40,{w:58,d:50,h:Math.max(10,ok*1.5),m:"acc",grow:1});
         const b2=part("bar","ls",265,45,{w:58,d:50,h:Math.max(10,loss*1.5),m:"bad",grow:1});
         return {B:[ing,wf,b1,b2],L:[under(ing,"1m 잉곳"),under(wf,num(cutCnt(S.kerf))+"장"),above(b1,`웨이퍼 ${ok.toFixed(0)}%`),above(b2,`가루 ${loss.toFixed(0)}%`,{tone:"bad"})],W:[{...link(ing,wf),flow:go2(1.4,"sun")}],V:[[265,45,165]]};
       }},
      {n:"갈고 닦기",k:"직접 해보기",h:"거친 단면을 거울처럼 닦아요",legend:EX,
       b:`<p>막 썬 웨이퍼는 톱자국이 남아 울퉁불퉁해요. 미세한 빛 무늬를 찍으려면 <b>거울처럼 매끈하게</b> 갈고 닦아야 해요.</p>`,
       c:S=>ctl(picks("가공 단계","pol",POL.map(x=>x[0]),S.pol))+`<p>${POL[S.pol][1]}</p>`,
       r:`웨이퍼 모서리도 잘 깨지지 않도록 둥글게 다듬어요. 닦은 뒤에는 아주 깨끗한 물로 가루를 말끔히 씻어 내요.`,
       scene:S=>{
         const rgh=[1,2,0][S.pol], vs=[[.9,.4,.8,.3,.95,.5],[.3,.25,.28,.22,.32,.26],[.06,.06,.06,.06,.06,.06]][S.pol];
         const wf=part("chipfab1Wafer","wf",-135,0,{w:180,d:180,h:16,rough:rgh,m:"navy"});
         const bars=chart(vs,{x:100,y:0,sp:38,w:28,d:54,unit:130,min:6,id:"rg",tone:()=>S.pol===2?"green":S.pol===1?"sun":"bad"});
         return {B:[wf,...bars],L:[under(wf,POL[S.pol][0]),{id:"rl",x:195,y:-10,z:140,dy:-10,text:S.pol===2?"거울처럼 평탄":S.pol===1?"울퉁불퉁 감소":"표면이 거침",tone:S.pol===2?"ok":S.pol===1?"sun":"bad"}],V:[[290,0,150]]};
       }},
      {n:"얼마나 매끈?",k:"직접 해보기",h:"거울처럼 매끈하다는 건 어느 정도일까요?",legend:"표면 굴곡을 1nm(예시)로 두고 비율대로 계산했어요.",
       b:`<p>웨이퍼의 표면 굴곡이 <b>1nm</b>(10억 분의 1m, 예시)라고 해 봐요. 300mm 원판을 훨씬 크게 키우면 굴곡은 얼마나 될까요?</p>`,
       c:S=>ctl(picks("웨이퍼를 키워 보면","sc",SCL.map(x=>x[0]),S.sc))+`<p>${SCL[S.sc][2]}</p>`,
       r:`표면이 조금만 기울거나 들쑥날쑥해도 2장에서 배울 빛 초점이 어긋나요. 그래서 평탄도가 아주 중요해요.`,
       scene:S=>{
         const obj=S.sc===0?part("chipfab1Wafer","ob",-150,0,{w:160,d:160,h:16}):S.sc===1?part("tower","ob",-150,0,{w:104,d:96,h:136,m:"white"}):part("globe","ob",-150,0,{w:116,d:116,h:148});
         const hts=[14,48,124][S.sc];
         const bar=part("bar","hb",155,0,{w:74,d:64,h:hts,m:"sun",grow:1});
         return {B:[obj,bar],L:[under(obj,SCL[S.sc][0]),above(bar,`굴곡 ${SCL[S.sc][1]}`,{tone:"sun"})],W:[{...link(obj,bar),arrow:1}],V:[[155,0,160]]};
       }},
      {n:"원판 크기",k:"직접 해보기",h:"지름 1.5배면 넓이는 2.25배예요",legend:"가장자리 3mm 여유를 두고 실제 원 안에 들어가는 정사각형 수를 셌어요.",
       b:`<p><b>200mm</b>에서 <b>300mm</b>로 지름이 1.5배 커지면 넓이는 <b>2.25배</b>예요. 같은 칩이 몇 개나 늘까요?</p>`,
       c:S=>{
         const a=packDies(200,S.ds).good, b=packDies(300,S.ds).good;
         return ctl(range("칩 한 변 (예시)","ds",S.ds,10,30,5,S.ds+"mm","작은 칩","큰 칩"))+`<p>200mm <b>${a}개</b>, 300mm <b>${b}개</b>(<b>${num1(b/Math.max(1,a))}배</b>)예요. 판이 클수록 테두리 손실 비율이 줄어 더 늘기도 해요.</p>`;
       },
       r:`한 장에서 나오는 칩이 두 배 넘게 늘어 값이 내려가요. 대신 300mm 장비는 더 비싸요.`,
       scene:S=>{
         const a=packDies(200,S.ds).good, b=packDies(300,S.ds).good;
         const w2=part("chipfab1Wafer","w2",-185,0,{w:128,d:128,h:14,chips:{dia:200,sz:S.ds,sh:0}});
         const w3=part("chipfab1Wafer","w3",145,0,{w:192,d:192,h:14,chips:{dia:300,sz:S.ds,sh:0}});
         return {B:[w2,w3],L:[above(w2,`${a}개`),under(w2,"200mm (314cm²)"),above(w3,`${b}개 (${num1(b/Math.max(1,a))}배)`,{tone:"sun"}),under(w3,"300mm (707cm²)")]};
       }},
      {n:"칩 배치하기",k:"직접 해보기",h:"둥근 판에 네모 칩을 놓아 봐요",legend:"300mm 웨이퍼(가장자리 3mm 제외)에 직접 배치해 계산했어요.",
       b:`<p>칩은 자르기 쉽게 <b>네모 모양</b>이에요. 칩 크기와 격자 위치를 바꿔 몇 개나 들어가는지 맞춰 봐요.</p>`,
       c:S=>{
         const r=packDies(300,S.cs,S.sh), alt=packDies(300,S.cs,1-S.sh);
         return ctl(range("칩 한 변 (예시)","cs",S.cs,10,35,5,S.cs+"mm","10mm","35mm")+picks("격자 위치","sh",["중심에 칩","중심에 경계선"],S.sh))+`<p>온전한 칩 <b>${r.good}개</b>, 잘림 ${r.edge}칸. ${r.good>alt.good?"다른 배치보다 <b>"+(r.good-alt.good)+"개 더</b> 들어가요!":r.good<alt.good?"위치를 바꾸면 "+(alt.good-r.good)+"개 더 들어가요!":"두 배치 개수가 같아요."}</p>`;
       },
       r:`공장에서는 격자 중심을 조금씩 옮겨 계산해 가장 많이 나오는 배치를 골라요.`,
       scene:S=>{
         const r=packDies(300,S.cs,S.sh);
         const wf=part("chipfab1Wafer","wf",-110,0,{w:220,d:220,h:16,chips:{dia:300,sz:S.cs,sh:S.sh}});
         const b1=part("bar","gd",155,-45,{w:58,d:50,h:Math.max(14,Math.min(160,r.good*.42)),m:"sun",grow:1});
         const b2=part("bar","ed",255,45,{w:58,d:50,h:Math.max(14,Math.min(160,r.edge*1.5)),m:"bad",grow:1});
         return {B:[wf,b1,b2],L:[under(wf,"300mm 웨이퍼"),above(b1,`온전 ${r.good}개`,{tone:"sun"}),above(b2,`잘림 ${r.edge}칸`,{tone:"bad"})],V:[[255,45,175]]};
       }},
      {n:"가장자리 손실",k:"직접 해보기",h:"왜 가장자리는 버려질까요?",legend:"300mm 웨이퍼 전체 넓이 대비 온전한 칩들의 넓이 비율이에요.",
       b:`<p>둥근 피자에서 네모 조각만 잘라 내면 테두리가 남아요. 칩 크기를 키워 가며 <b>버려지는 비율</b>이 어떻게 달라지는지 봐요.</p>`,
       c:S=>{
         const r=packDies(300,S.es,0), use=r.good*S.es*S.es/(Math.PI*150*150)*100;
         return ctl(range("칩 한 변 크기 (예시)","es",S.es,10,40,5,S.es+"mm","10mm","40mm"))+`<p>전체 넓이의 <b>${use.toFixed(0)}%</b>만 쓰고 <b>${(100-use).toFixed(0)}%</b>는 버려져요. ${S.es>=30?"칩이 크면 테두리에 걸려 못 쓰는 빈틈이 아주 커져요.":"칩이 작을수록 둥근 테두리 가까이까지 촘촘히 채워져요."}</p>`;
       },
       r:`여기에 4장에서 배울 결함(수율)까지 더해지면, 큰 칩 하나는 작은 칩 여러 개보다 만들기 훨씬 비싸져요.`,
       scene:S=>{
         const r=packDies(300,S.es,0), use=r.good*S.es*S.es/(Math.PI*150*150)*100, wst=100-use;
         const wf=part("chipfab1Wafer","wf",-110,0,{w:216,d:216,h:16,chips:{dia:300,sz:S.es,sh:0}});
         const b1=part("bar","us",155,-45,{w:58,d:50,h:Math.max(12,use*1.6),m:"green",grow:1});
         const b2=part("bar","ws",255,45,{w:58,d:50,h:Math.max(12,wst*1.6),m:"bad",grow:1});
         return {B:[wf,b1,b2],L:[under(wf,`${S.es}mm 칩 ${r.good}개`),above(b1,`사용 ${use.toFixed(0)}%`,{tone:"ok"}),above(b2,`버림 ${wst.toFixed(0)}%`,{tone:"bad"})],V:[[255,45,175]]};
       }},
      {n:"웨이퍼 완성",k:"개념",h:"회로를 그릴 도화지가 완성됐어요",legend:EX,
       b:`<p>잉곳을 얇게 썰고 거울처럼 닦아 <b>웨이퍼</b>를 만들었어요. 테두리의 작은 홈(<b>노치</b>)은 기계가 결정 방향을 알아보는 표식이에요.</p><p>이제 이 깨끗한 판을 밀폐 통에 담아 먼지 없는 방, 클린룸으로 옮길 차례예요.</p>`,
       r:`공장 안에서는 사람 손이 닿지 않게 밀폐된 운반 통에 웨이퍼 25장쯤(예시)을 담아 천장 레일로 옮겨요.`,
       scene:()=>{
         const a=part("chipfab1Ingot","f0",-255,0,{w:82,d:82,h:126,m:"steel",slice:6});
         const b=part("chipfab1Wafer","f1",-85,0,{w:116,d:116,h:12,rough:1});
         const c=part("chipfab1Wafer","f2",85,0,{w:116,d:116,h:12,rough:0});
         const d=part("safe","f3",255,0,{w:80,d:70,h:84,m:"acc",icon:"shield"});
         return {B:[a,b,c,d],L:[above(a,"잉곳 절단"),under(b,"거친 원판"),above(c,"거울 웨이퍼(노치)",{dy:-58}),under(d,"밀폐 운반 통",{tone:"sun"})],W:[{...link(a,b),flow:go2(1.5)},{...link(b,c),flow:go2(1.5,"acc")},{...link(c,d),flow:go2(1.5,"green")}]};
       }}
    ]
  };
})();

/* ───────── 4. 먼지 하나가 칩을 망쳐요 ───────── */
const CLEANROOM=(()=>{
  const ITEMS=[
    {name:"머리카락",nm:70000,txt:"약 70µm (70,000nm)",note:"눈으로 쉽게 보이는 굵기예요. 칩 선 폭의 수천 배예요."},
    {name:"꽃가루",nm:30000,txt:"약 30µm (30,000nm)",note:"봄철 날리는 꽃가루예요. 칩 위에서는 산더미만 해요."},
    {name:"초미세먼지",nm:2500,txt:"2.5µm (2,500nm)",note:"눈에 안 보이지만 칩 회로 수십 줄을 한 번에 덮어요."},
    {name:"연기 입자",nm:300,txt:"약 0.3µm (300nm)",note:"아주 작아 보여도 미세한 칩 선 폭보다 열 배 넘게 커요."},
    {name:"칩 선 폭",nm:20,txt:"20nm (예시)",note:"머리카락 굵기의 3,500분의 1 수준이에요. 아주 작아요."}
  ];
  const DUSTS=[{name:"연기 0.3µm",nm:300},{name:"초미세 2.5µm",nm:2500},{name:"꽃가루 30µm",nm:30000}];
  const ROOMS=[
    {name:"일반 방",cnt:"1,000만 개+ (예시)",val:1e7,dots:16,note:"평범한 거실 공기예요. 웨이퍼를 꺼내자마자 먼지가 쌓여요."},
    {name:"수술실 수준",cnt:"약 35,200개 (ISO 6)",val:35200,dots:10,note:"일반 방보다 수백 배 깨끗하지만 첨단 칩에는 아직 모자라요."},
    {name:"클린룸 ISO 5",cnt:"약 3,520개",val:3520,dots:6,note:"1m³당 0.5µm 이상 먼지가 3,520개 이하로 관리돼요."},
    {name:"클린룸 ISO 3",cnt:"35개 이하",val:35,dots:2,note:"일반 방보다 수십만 배 깨끗해요. 정밀 공정 구역 수준이에요."},
    {name:"극청정 ISO 1",cnt:"거의 0개",val:1,dots:0,note:"0.5µm 먼지는 거의 없고, 0.1µm 입자도 10개 이하로 막아요."}
  ];
  const PACT=[
    {name:"일반 옷·가만히",out:"약 10만 개/분",v:1e5,note:"가만히 서 있어도 피부 각질과 옷 보풀이 끊임없이 떨어져요."},
    {name:"일반 옷·걷기",out:"약 500만 개/분",v:5e6,note:"걸어 다니면 옷이 스치며 먼지가 수십 배로 쏟아져 나와요."},
    {name:"방진복·천천히",out:"약 1,000개 이하",v:800,note:"온몸을 감싸고 천천히 움직이면 나오는 먼지가 크게 줄어요."},
    {name:"밀폐 로봇 운반",out:"거의 없음",v:20,note:"사람을 멀리 두고 밀폐 통을 로봇이 옮겨 오염을 막아요."}
  ];
  const SUIT=["머리망·마스크","방진복·두건","장화·장갑","에어샤워"];
  const SHINT=["먼지가 아래로 떨어지니 먼저 <b>머리망과 마스크</b>로 위쪽부터 막아요.","머리부터 막았으니 이제 몸을 감싸는 <b>방진복과 두건</b>을 입어요.","옷자락 틈을 막으려 아래쪽 <b>장화와 장갑</b>을 끼워 마무리해요.","다 입었으니 마지막으로 <b>에어샤워</b>를 통과해 겉먼지를 털어요."];
  return {id:"cleanroom",title:"먼지 하나가 칩을 망쳐요",sub:"눈에 보이지도 않는 작은 먼지가 칩 속 회로에는 커다란 바위와 같아요.",legend:EX,key:"클린룸 먼지 선폭 나노미터 마이크로미터 ISO HEPA 층류 방진복 에어샤워",
    init:()=>({step:0,sel:4,di:1,lw:20,rm:3,air:1,pa:2,suit:[],serr:""}),
    enter:S=>{ S.suit=[]; S.serr=""; },
    acts:{ s0:S=>pickSuit(S,0), s1:S=>pickSuit(S,1), s2:S=>pickSuit(S,2), s3:S=>pickSuit(S,3), rsSuit:S=>{ S.suit=[]; S.serr=""; } },
    goals:[["머리카락부터 선 폭까지 비교",0],["먼지와 칩 선 폭 배율 계산",1],["1m³ 공기 속 먼지 수 비교",2],["위에서 아래로 흐르는 공기",3],["사람이 가장 큰 먼지 발생원",4],["방진복을 입는 순서",5],["일반 방과 클린룸 비교",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["선택",ITEMS[S.sel].name,0],["대략 크기",ITEMS[S.sel].txt,1]];
      if(s===1){ const r=DUSTS[S.di].nm/S.lw; return [["먼지 ÷ 선 폭",num1(r)+"배",1],["회로 영향","여러 줄 덮음",1]]; }
      if(s===2) return [["공간",ROOMS[S.rm].name,0],["0.5µm 먼지 (1m³당)",ROOMS[S.rm].cnt,1]];
      if(s===3) return [["공기 흐름",S.air?"위→아래 (층류)":"사방 섞임",1],["웨이퍼",S.air?"깨끗함 유지":"먼지 내려앉음",1]];
      if(s===4) return [["상태",PACT[S.pa].name,0],["분당 먼지 (예시)",PACT[S.pa].out,1]];
      if(s===5) return [["착용 단계",S.suit.length+" / 4",1],["입장",S.suit.length===4?"가능!":"준비 중",1]];
      return [["클린룸 관리","먼지·온도·습도·진동",1]];
    },
    steps:[
      {n:"크기 비교",k:"직접 해보기",h:"작은 것들을 크기순으로 세워 봐요",legend:"크기 차이가 수천 배라 한 칸마다 10배씩 커지는 로그 눈금으로 그렸어요.",
       b:`<p>머리카락에서 칩 속 선 폭까지는 크기 차이가 <b>수천 배</b>예요. 한눈에 비교하려고 10배마다 한 칸 오르는 로그 눈금으로 세웠어요.</p>`,
       c:S=>ctl(range("살펴볼 대상","sel",S.sel,0,4,1,ITEMS[S.sel].name,"큰 것","아주 작은 것"))+`<p><b>${ITEMS[S.sel].txt}</b>: ${ITEMS[S.sel].note}</p>`,
       r:`1µm(마이크로미터)는 1mm의 1,000분의 1이고, 1nm(나노미터)는 1µm의 다시 1,000분의 1이에요.`,
       scene:S=>{
         const hs=ITEMS.map(it=>Math.log10(it.nm)*32);
         const B=chart(hs,{sp:118,w:62,d:62,unit:1,id:"sz",tone:i=>i===S.sel?"sun":i===4?"acc":"navy"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,ITEMS[i].name,{tone:i===S.sel?"sun":"mute"})),V:[[0,0,180]]};
       }},
      {n:"먼지 vs 선 폭",k:"직접 해보기",h:"먼지와 선 폭 크기 비교",legend:"먼지 지름을 선 폭(예시)으로 나눈 실제 배율이에요.",
       b:`<p>작은 먼지도 칩 위에서는 <b>거대한 바위</b>예요. 먼지와 선 폭 배율을 계산해 봐요.</p>`,
       c:S=>{
         const d=DUSTS[S.di], r=d.nm/S.lw;
         return ctl(picks("먼지 (예시)","di",DUSTS.map(x=>x.name),S.di)+range("칩 선 폭 (예시)","lw",S.lw,10,100,10,S.lw+"nm","10nm","100nm"))+`<p>먼지가 선 폭의 <b>${num1(r)}배</b>예요. 한 알만 떨어져도 회로 여러 줄을 덮어 불량이 나요.</p>`;
       },
       r:`선 폭이 좁아질수록 아주 작은 입자까지 치명적인 결함이 돼요.`,
       scene:S=>{
         const d=DUSTS[S.di], r=d.nm/S.lw;
         const ly=part("chipfab1Layer","ly",-160,0,{w:160,d:130,h:96,stack:[{m:"teal",h:18,gap:1,fill:"sun"}],dust:Math.min(2.2,Math.max(.8,Math.log10(r)*.75))});
         const b1=part("bar","bl",95,0,{w:54,d:50,h:Math.max(14,Math.log10(S.lw)*28),m:"acc",grow:1});
         const b2=part("bar","bd",235,0,{w:54,d:50,h:Math.max(20,Math.log10(d.nm)*32),m:"bad",grow:1});
         return {B:[ly,b1,b2],L:[above(ly,"회로 위 먼지",{dy:-34}),under(b1,`선 폭 ${S.lw}nm`),above(b2,`먼지 (${num1(r)}배)`,{tone:"bad"})],V:[[235,0,175]]};
       }},
      {n:"공기 속 먼지",k:"직접 해보기",h:"공기 1세제곱미터 안에 먼지가 몇 개?",legend:"국제 청정도(ISO) 기준의 0.5µm 이상 입자 수(대략 예시)예요.",
       b:`<p>가로·세로·높이 <b>1m 상자</b>(1m³) 안의 공기에 0.5µm 이상 먼지가 몇 개 들었는지 살펴봐요. 일반 방과 클린룸은 얼마나 다를까요?</p>`,
       c:S=>ctl(range("공간 청정도 (예시)","rm",S.rm,0,4,1,ROOMS[S.rm].name,"일반 방","극청정"))+`<p>1m³당 <b>${ROOMS[S.rm].cnt}</b>. ${ROOMS[S.rm].note}</p>`,
       r:`ISO 등급 숫자가 1씩 내려갈 때마다 허용되는 먼지 수가 10분의 1로 줄어요.`,
       scene:S=>{
         const rm=ROOMS[S.rm], r=rng(42);
         const bx=part("pad","room",-115,0,{w:210,d:180,h:10,m:S.rm>=3?"teal":"pad"});
         const pts=seq(rm.dots,i=>({id:"du"+i,x:-195+Math.floor(r()*160),y:-68+Math.floor(r()*130),z:16+Math.floor(r()*80),w:16,d:16,h:16,tone:"bad"}));
         const mt=part("bar","mt",195,0,{w:68,d:62,h:Math.max(10,(Math.log10(rm.val)+.5)*22),m:S.rm>=3?"green":S.rm>=2?"sun":"bad",grow:1});
         return {B:[bx,...pts,mt],L:[under(bx,"1m × 1m × 1m 공기"),above(mt,rm.cnt,{tone:S.rm>=3?"ok":"bad"})],V:[[195,0,185]]};
       }},
      {n:"위에서 아래로",k:"직접 해보기",h:"공기가 위에서 아래로 곧장 흘러요",
       b:`<p>클린룸은 천장에서 바닥으로 공기를 <b>한 방향으로</b> 계속 밀어내려 먼지가 옆으로 못 퍼지게 해요.</p>`,
       c:S=>ctl(picks("공기 흐름","air",["사방 섞임 (일반 방)","위→아래 (클린룸)"],S.air))+`<p>${S.air?"천장 <b>초고성능 필터</b>를 지난 공기가 구멍 뚫린 바닥으로 빠져 먼지가 바로 쓸려 나가요.":"공기가 빙글빙글 섞이며 먼지가 웨이퍼 위에 쉽게 내려앉아요."}</p>`,
       r:`안쪽 기압을 바깥보다 높여(양압) 문이 열려도 바깥 먼지가 못 들어와요.`,
       scene:S=>{
         const fl=part("pad","fl",0,0,{w:280,d:180,h:10,m:"steel"});
         const wf=part("chipfab1Wafer","wf",0,0,{z:10,w:146,d:146,h:14,dust:S.air?0:2});
         const cl=part("pad","cl",0,0,{z:165,w:280,d:180,h:12,m:S.air?"teal":"off"});
         const W=S.air?[-95,0,95].map(x=>({p:[[x,0,162],[x,0,22]],tone:"acc",arrow:1,flow:go2(1.2,"acc",2)})):[{p:[[-110,-40,140],[90,30,60],[-80,50,35],[40,-20,25]],tone:"bad",arrow:1,flow:go2(1.5,"bad",3)}];
         return {B:[fl,wf,cl],L:[above(cl,S.air?"천장 필터 (위→아래)":"필터 없음",{tone:S.air?"ok":"mute"}),under(fl,S.air?"구멍 뚫린 바닥으로 배출":"먼지가 웨이퍼에 쌓임",{tone:S.air?"mute":"bad"})],W};
       }},
      {n:"사람이 먼지 공장",k:"직접 해보기",h:"클린룸에서 가장 큰 먼지 발생원은 사람이에요",legend:"움직임에 따른 분당 입자 수는 설명용 어림 예시예요.",
       b:`<p>기계보다 <b>사람</b>이 훨씬 많은 먼지를 만들어요. 피부 각질, 머리카락, 옷 보풀이 움직일 때마다 쏟아져 나와요.</p>`,
       c:S=>ctl(picks("사람의 상태 (예시)","pa",PACT.map(x=>x.name),S.pa))+`<p>분당 <b>${PACT[S.pa].out}</b>. ${PACT[S.pa].note}</p>`,
       r:`클린룸 안에서는 일반 종이 대신 먼지가 안 나는 특수 종이를 쓰고, 화장품이나 연필도 가져가지 않아요.`,
       scene:S=>{
         const src=S.pa===3?part("hub","ac",-155,0,{w:104,d:92,h:44,m:"teal",icon:"gear"}):part("person","ac",-155,0,{w:52,d:52,h:88,m:S.pa===2?"white":"sun"});
         const br=part("bar","br",150,0,{w:72,d:62,h:Math.max(12,Math.log10(PACT[S.pa].v)*24),m:S.pa>=2?"green":"bad",grow:1});
         return {B:[src,br],L:[under(src,PACT[S.pa].name),above(br,PACT[S.pa].out,{tone:S.pa>=2?"ok":"bad"})],W:[{...link(src,br),flow:go2(S.pa>=2?2.6:1,S.pa>=2?"green":"bad",S.pa>=2?1:3)}],V:[[150,0,185]]};
       }},
      {n:"방진복 순서",k:"직접 해보기",h:"방진복은 위에서 아래로 입어요",
       b:`<p>먼지는 아래로 떨어져요. <b>위에서 아래 순서</b>로 입어야 옷이 깨끗해요. 차례대로 눌러 보세요.</p>`,
       c:S=>{
         const ord=[2,0,3,1];
         const btns=ord.map(i=>`<button type="button" data-act="s${i}" ${S.suit.includes(i)?"disabled":""}>${SUIT[i]}</button>`).join("");
         return ctl(`<div class="lb">입는 순서 고르기</div><div class="picks">${btns}<button type="button" data-act="rsSuit">처음부터</button></div>`)+`<p>${S.serr?S.serr:S.suit.length===4?"<b>입장 준비 끝!</b> 온몸을 감싸고 에어샤워로 겉먼지까지 털어 냈어요.":`${S.suit.length}단계 완료. ${S.suit.length===0?"가장 위쪽부터":"다음 순서를"} 골라 보세요.`}</p>`;
       },
       r:`에어샤워실에서 강한 청정 바람으로 겉먼지를 털어 낸 뒤 들어가요.`,
       scene:S=>{
         const n=S.suit.length, X=[-255,-85,85,255];
         const st=X.map((x,i)=>part("pad","sp"+i,x,0,{w:116,d:94,h:10,m:i<n?"green":"pad"}));
         const at=Math.min(3,n), p=part("person","me",X[at],0,{z:10,w:44,d:44,h:68,m:n>=2?"white":"sun"});
         return {B:[...st,p],L:st.map((b,i)=>(i%2?under:above)(b,`${i+1}. ${SUIT[i]}`,{tone:i<n?"ok":"mute",dy:i%2?(b.w+b.d)/4+22:-82})),W:[link(st[0],st[1]),link(st[1],st[2]),link(st[2],st[3])]};
       }},
      {n:"일반 방 비교",k:"개념",h:"클린룸은 모든 조건을 통제하는 방이에요",
       b:`<table class="calc"><tr><th></th><th>일반 방</th><th>클린룸</th></tr><tr><td><b>먼지</b></td><td>1m³당 수백만+</td><td>수십 개 이하(예시)</td></tr><tr><td><b>공기</b></td><td>사방으로 섞임</td><td>위→아래 필터 순환</td></tr><tr><td><b>온도·습도</b></td><td>계절마다 변함</td><td>늘 일정하게 유지</td></tr><tr><td><b>출입</b></td><td>자유롭게 이동</td><td>방진복·에어샤워</td></tr></table><p>온도가 조금만 달라져도 웨이퍼가 미세하게 늘어나 회로 위치가 어긋나요.</p>`,
       scene:()=>{
         const p1=part("pad","r1",-185,0,{w:210,d:170,h:10,m:"card"});
         const w1=part("chipfab1Wafer","w1",-185,10,{z:10,w:116,d:116,h:12,dust:2});
         const p2=part("pad","r2",185,0,{w:210,d:170,h:10,m:"teal"});
         const w2=part("chipfab1Wafer","w2",185,10,{z:10,w:116,d:116,h:12,dust:0});
         const cl=part("pad","c2",185,0,{z:145,w:210,d:170,h:10,m:"teal"});
         return {B:[p1,w1,p2,w2,cl],L:[above(p1,"일반 방 (먼지 많음)",{tone:"bad",dy:-85}),above(cl,"클린룸 (필터·정밀 온도)",{tone:"ok"})],W:[{p:[[185,0,140],[185,0,28]],tone:"acc",arrow:1,flow:go2(1.2,"acc",2)}]};
       }}
    ]
  };
  function pickSuit(S,i){
    if(S.suit.includes(i)) return;
    if(i===S.suit.length){ S.suit=[...S.suit,i]; S.serr=""; }
    else S.serr=SHINT[S.suit.length];
  }
})();

/* ───────── 5. 칩은 층층이 쌓은 케이크 ───────── */
const LAYERCAKE=(()=>{
  const OPS=[
    {name:"쌓기",term:"증착",desc:"웨이퍼 위에 아주 얇은 유리나 금속 막을 고르게 올려요."},
    {name:"그리기",term:"노광",desc:"빛에 반응하는 약품을 바르고, 빛을 비춰 회로 무늬를 새겨요."},
    {name:"깎기",term:"식각",desc:"무늬를 따라 필요 없는 부분만 골라 깎아 내 홈을 만들어요."},
    {name:"채우기",term:"배선 채우기",desc:"파낸 홈에 전기가 통하는 금속을 채우고 평평하게 다듬어요."}
  ];
  const LHINT=[
    "아직 아무 막도 없어요. 먼저 얇은 막을 <b>쌓기</b>부터 해야 해요.",
    "막을 쌓았으니 이제 빛으로 무늬를 <b>그리기</b> 할 차례예요.",
    "무늬를 그렸으니 필요 없는 곳을 <b>깎기</b>로 파내야 해요.",
    "홈을 다 팠으니 이제 금속으로 <b>채우기</b>를 하면 한 층이 완성돼요."
  ];
  const CHS=[
    ["1장 웨이퍼","모래에서 초고순도 실리콘을 뽑고, 단결정 잉곳을 썰어 거울 웨이퍼를 만들어요."],
    ["2장 빛 그리기","얇은 막과 감광액을 올린 뒤, 마스크와 짧은 파장의 빛으로 아주 가는 무늬를 찍어요."],
    ["3장 회로 쌓기","필요 없는 곳을 깎고 원자를 심어 트랜지스터를 만든 뒤, 구리 배선을 층층이 쌓아요."],
    ["4장 시험·포장","결함으로 수율을 따지고, 웨이퍼를 잘라 포장하고 시험해 쓸 수 있는 칩으로 내보내요."]
  ];
  const MQS=[
    {q:"잉곳을 얇게 썰어 거울처럼 매끈하게 닦아요.",a:0,why:"웨이퍼를 준비하는 일은 1장에서 배웠어요."},
    {q:"마스크에 빛을 비춰 웨이퍼 위에 미세한 무늬를 찍어요.",a:1,why:"빛과 마스크로 회로를 그리는 일은 2장에서 배워요."},
    {q:"필요 없는 막을 깎고 구리 전깃줄을 층층이 채워요.",a:2,why:"식각, 트랜지스터, 배선 쌓기는 3장에서 배워요."},
    {q:"웨이퍼를 네모 칩으로 자르고 포장해 성능을 시험해요.",a:3,why:"수율, 자르기, 포장, 시험은 4장에서 배워요."}
  ];
  const JOUR=[
    {name:"1. 모래",desc:"석영 모래에서 산소를 떼어 거친 실리콘을 얻어요."},
    {name:"2. 초고순도",desc:"기체로 바꿔 걸러 9N~11N 순도로 깨끗하게 만들어요."},
    {name:"3. 단결정 잉곳",desc:"씨앗을 담갔다 천천히 끌어올려 한 덩어리 기둥을 키워요."},
    {name:"4. 거울 웨이퍼",desc:"얇게 썰고 거울처럼 닦아 회로를 올릴 판을 준비해요."},
    {name:"5. 클린룸·층 쌓기",desc:"먼지 없는 방에서 쌓기·그리기·깎기·채우기를 되풀이해요."}
  ];
  const layerSpec=k=>{
    if(k===0) return {stack:[{m:"teal",h:22}]};
    if(k===1) return {stack:[{m:"teal",h:22},{m:"violet",h:12}],beam:1};
    if(k===2) return {stack:[{m:"teal",h:22,gap:1}],etch:1};
    return {stack:[{m:"teal",h:22,gap:1,fill:"sun"}]};
  };
  return {id:"layercake",title:"칩은 층층이 쌓은 케이크",sub:"평평한 웨이퍼 위에 아주 얇은 층을 쌓고 깎기를 수십 번 되풀이해 칩을 만들어요.",legend:EX,key:"증착 노광 식각 배선 층 쌓기 공정 순서 코스 지도",
    init:()=>({step:0,op:0,lk:[],lerr:"",ly:40,dpl:1.5,ch:0,mq:0,ma:[-1,-1,-1,-1],jr:0}),
    enter:S=>{ S.lk=[]; S.lerr=""; },
    acts:{ l0:S=>pickL(S,0), l1:S=>pickL(S,1), l2:S=>pickL(S,2), l3:S=>pickL(S,3), rsL:S=>{ S.lk=[]; S.lerr=""; } },
    changed:(S,k)=>{ if(k==="mp") S.ma[S.mq]=S.mp; },
    goals:[["칩의 입체 케이크 구조",0],["네 가지 기본 동작 익히기",1],["한 층 순서 직접 맞추기",2],["층 수와 제작 기간 어림",3],["2~4장 전체 흐름 미리 보기",4],["지도 퀴즈 풀기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["바탕","실리콘 웨이퍼",0],["구조","수십 층 입체 회로",1]];
      if(s===1) return [["동작",OPS[S.op].name,1],["전문 용어",OPS[S.op].term,0]];
      if(s===2) return [["진행",S.lk.length+" / 4단계",1],["상태",S.lk.length===4?"한 층 완성!":"순서 맞추기",1]];
      if(s===3){ const d=S.ly*S.dpl; return [["층 수 (예시)",S.ly+"층",0],["어림 기간",`${Math.round(d)}일 (약 ${(d/30).toFixed(1)}개월)`,1]]; }
      if(s===4) return [["살피는 장",CHS[S.ch][0],1]];
      if(s===5){ const ok=MQS.filter((m,i)=>S.ma[i]===m.a).length; return [["맞힌 문제",ok+" / 4",1]]; }
      return [["1장 단계",JOUR[S.jr].name,1]];
    },
    steps:[
      {n:"층층이 케이크",k:"개념",h:"칩은 현미경으로 보면 거대한 빌딩이에요",
       b:`<p>완성된 칩은 평평해 보이지만, 옆면을 잘라 확대하면 <b>수십 층짜리 케이크</b> 같아요. 맨 아래에 스위치를 놓고 위로 전깃줄 층을 쌓아요.</p><p>복잡해 보이지만 몇 가지 기본 동작을 차근차근 되풀이해서 만들어요.</p>`,
       r:`아래층에는 아주 작은 스위치(트랜지스터)가, 위층에는 스위치들을 잇는 금속 길이 빽빽하게 쌓여 있어요.`,
       scene:()=>{
         const wf=part("chipfab1Wafer","wf",-185,0,{w:146,d:146,h:14});
         const ly=part("chipfab1Layer","ly",145,0,{w:168,d:138,h:132,base:20,stack:[{m:"acc",h:16,gap:1,fill:"sun"},{m:"teal",h:14},{m:"steel",h:16,gap:1,fill:"sun"},{m:"teal",h:14},{m:"green",h:16,gap:1,fill:"sun"}]});
         return {B:[wf,ly],L:[under(wf,"겉보기: 평평한 판"),above(ly,"확대 단면: 층층이 쌓은 회로",{tone:"sun"})],W:[{...link(wf,ly),arrow:1,flow:go2(1.5,"sun")}]};
       }},
      {n:"네 가지 동작",k:"직접 해보기",h:"쌓기·그리기·깎기·채우기 네 동작을 익혀요",
       b:`<p>칩 한 층을 만드는 일은 크게 <b>네 가지 기본 동작</b>으로 나뉘어요. 단추를 눌러 단면이 어떻게 바뀌는지 살펴봐요.</p>`,
       c:S=>ctl(picks("동작 고르기","op",OPS.map((x,i)=>`${i+1}. ${x.name}`),S.op))+`<p><b>${OPS[S.op].name}(${OPS[S.op].term})</b>: ${OPS[S.op].desc}</p>`,
       r:`실제 공정에는 세정(씻기)과 평탄화(매끈하게 갈기)도 자주 들어가지만, 뼈대는 이 네 동작의 되풀이에요.`,
       scene:S=>{
         const ly=part("chipfab1Layer","ly",0,0,{w:186,d:150,h:112,base:24,...layerSpec(S.op)});
         return {B:[ly],L:[above(ly,`${OPS[S.op].name} (${OPS[S.op].term})`,{tone:"sun",dy:-44}),under(ly,"실리콘 웨이퍼 바탕")],V:[[0,0,155]]};
       }},
      {n:"한 층 순서",k:"직접 해보기",h:"한 층을 알맞은 순서로 만들어요",
       b:`<p>네 동작을 <b>알맞은 순서</b>대로 눌러 회로 한 층을 완성해 봐요. 틀리면 이유를 바로 알려 줘요.</p>`,
       c:S=>{
         const ord=[2,3,0,1];
         const btns=ord.map(i=>`<button type="button" data-act="l${i}" ${S.lk.includes(i)?"disabled":""}>${OPS[i].name}</button>`).join("");
         return ctl(`<div class="lb">다음 동작 고르기</div><div class="picks">${btns}<button type="button" data-act="rsL">처음부터</button></div>`)+`<p>${S.lerr?S.lerr:S.lk.length===4?"<b>한 층 완성!</b> 쌓기→그리기→깎기→채우기가 딱 맞았어요.":`${S.lk.length}단계 완료. ${S.lk.length===0?"첫 번째":"다음"} 동작을 골라 보세요.`}</p>`;
       },
       r:`한 층을 마치고 윗면을 평평하게 다듬으면 바로 다음 층을 쌓을 수 있어요.`,
       scene:S=>{
         const n=S.lk.length, sp=n===0?{stack:[]}:layerSpec(n-1);
         const ly=part("chipfab1Layer","ly",0,-25,{w:176,d:140,h:106,base:24,...sp});
         const bs=OPS.map((x,i)=>({id:"st"+i,x:-230+i*128,y:105,z:0,w:92,d:46,h:i<n?32:16,face:x.name,fs:16,tone:i<n?"acc":"ghost"}));
         return {B:[ly,...bs],L:[above(ly,n===0?"빈 웨이퍼 바탕":`${n}단계: ${OPS[n-1].name}`,{tone:n===4?"ok":"sun",dy:-42})],V:[[0,0,155]]};
       }},
      {n:"층 수와 시간",k:"직접 해보기",h:"층 수와 제작 기간 어림하기",legend:"층 수와 한 층당 기간은 원리를 보기 위한 계산 예시예요.",
       b:`<p>전깃줄이 엉키지 않게 <b>여러 층</b>을 쌓아요. 층 수에 따른 제작 기간을 계산해 봐요.</p>`,
       c:S=>{
         const d=S.ly*S.dpl;
         return ctl(range("쌓는 층 수 (예시)","ly",S.ly,10,80,10,S.ly+"층","10층","80층")+range("한 층당 기간 (예시)","dpl",S.dpl,1,3,.5,S.dpl.toFixed(1)+"일","1일","3일"))+`<p>${S.ly}층 × ${S.dpl.toFixed(1)}일 = 약 <b>${Math.round(d)}일</b>(${(d/30).toFixed(1)}개월). 층이 늘수록 기간과 값이 커져요.</p>`;
       },
       r:`첨단 칩은 수백 번 공정을 거쳐 완성까지 두세 달 넘게 걸리기도 해요.`,
       scene:S=>{
         const vis=Math.round(S.ly/10), cols=["acc","teal","sun","green","violet","steel","acc","sun"];
         const st=seq(vis,i=>({m:cols[i%cols.length],h:12,gap:i%2,fill:i%2?"sun":0}));
         const ly=part("chipfab1Layer","ly",-135,0,{w:152,d:126,h:24+vis*12,base:18,stack:st});
         const d=S.ly*S.dpl, br=part("bar","tm",165,0,{w:74,d:64,h:Math.max(16,d*.75),m:d>120?"bad":d>60?"sun":"acc",grow:1});
         return {B:[ly,br],L:[above(ly,`${S.ly}층 케이크`),above(br,`약 ${Math.round(d)}일`,{tone:d>120?"bad":"sun"}),under(br,"어림 제작 기간")],V:[[165,0,200]]};
       }},
      {n:"앞으로의 여정",k:"직접 해보기",h:"2장부터 4장까지 무엇을 배울까요?",
       b:`<p>1장에서는 깨끗한 <b>도화지(웨이퍼)</b>와 작업실을 준비했어요. 앞으로 2~4장에서 칩이 완성되는 전체 지도를 미리 살펴봐요.</p>`,
       c:S=>ctl(picks("코스 지도","ch",CHS.map(x=>x[0]),S.ch))+`<p><b>${CHS[S.ch][0]}</b>: ${CHS[S.ch][1]}</p>`,
       r:`모래 한 줌이 손톱만 한 칩이 되기까지, 네 장의 큰 흐름이 하나로 이어져요.`,
       scene:S=>{
         const a=part("chipfab1Wafer","c0",-255,0,{w:104,d:104,h:12,m:S.ch===0?"sun":"navy"});
         const b=part("monitor","c1",-85,0,{w:100,d:52,h:88,icon:"eye",st:S.ch===1?"busy":"ok"});
         const c=part("chipfab1Layer","c2",85,0,{w:104,d:86,h:84,base:14,stack:[{m:"teal",h:14,gap:1,fill:"sun"},{m:"acc",h:14}]});
         const d=part("chip","c3",255,0,{w:92,d:92,h:32,m:S.ch===3?"sun":"acc"});
         const all=[a,b,c,d];
         return {B:all,L:all.map((x,i)=>(i%2?under:above)(x,CHS[i][0],{tone:i===S.ch?"sun":"mute"})),W:[{...link(a,b),flow:S.ch>=1?go2(1.5):null},{...link(b,c),flow:S.ch>=2?go2(1.5,"acc"):null},{...link(c,d),flow:S.ch>=3?go2(1.5,"green"):null}]};
       }},
      {n:"지도 퀴즈",k:"직접 해보기",h:"이 작업은 어느 장에서 배울까요?",
       b:`<p>네 가지 작업 카드를 보고, 전체 코스 지도에서 <b>어느 장</b>에 속하는지 골라 봐요.</p>`,
       c:S=>{
         const q=MQS[S.mq], got=S.ma[S.mq];
         return ctl(picks("문제 고르기","mq",MQS.map((_,i)=>`${i+1}번${S.ma[i]<0?"":S.ma[i]===MQS[i].a?" ✓":" ✗"}`),S.mq)+GAP+picks("어느 장일까요?","mp",CHS.map(x=>x[0]),got))+`<p><b>Q${S.mq+1}.</b> ${q.q}</p><p>${got<0?"알맞은 장을 눌러 보세요.":got===q.a?`<b>맞아요!</b> ${q.why}`:`아쉬워요. ${q.why}`}</p>`;
       },
       scene:S=>{
         const q=MQS[S.mq], got=S.ma[S.mq];
         const st=[
           part("chipfab1Wafer","m0",-255,0,{w:98,d:98,h:12,m:got===0?(q.a===0?"green":"bad"):"navy"}),
           part("monitor","m1",-85,0,{w:96,d:50,h:84,icon:"eye",st:got===1?(q.a===1?"ok":"bad"):"off"}),
           part("chipfab1Layer","m2",85,0,{w:98,d:82,h:78,base:14,stack:[{m:got===2?(q.a===2?"green":"bad"):"teal",h:16,gap:1,fill:"sun"}]}),
           part("chip","m3",255,0,{w:88,d:88,h:30,m:got===3?(q.a===3?"green":"bad"):"sun"})
         ];
         return {B:st,L:st.map((x,i)=>(i%2?under:above)(x,CHS[i][0],{tone:got===i?(i===q.a?"ok":"bad"):"mute"})),W:[link(st[0],st[1]),link(st[1],st[2]),link(st[2],st[3])]};
       }},
      {n:"1장 되짚기",k:"직접 해보기",h:"모래 한 줌에서 칩 도화지까지 한눈에",
       b:`<p>1장에서 배운 다섯 걸음을 차례대로 눌러 모래가 <b>클린룸 속 웨이퍼</b>가 되기까지의 길을 되짚어 봐요.</p>`,
       c:S=>ctl(range("1장 발자취","jr",S.jr,0,4,1,JOUR[S.jr].name,"모래","층 쌓기"))+`<p><b>${JOUR[S.jr].name}</b>: ${JOUR[S.jr].desc}</p>`,
       r:`이제 2장 ‘빛으로 그림 그리기’에서 이 거울 웨이퍼 위에 아주 가는 회로를 직접 찍어 볼 거예요.`,
       scene:S=>{
         const a=part("pack","r0",-290,0,{w:64,d:58,h:44,m:S.jr===0?"sun":"card",text:"모래",fs:15});
         const b=part("tower","r1",-145,0,{w:68,d:62,h:98,m:S.jr===1?"sun":"teal"});
         const c=part("chipfab1Ingot","r2",0,0,{w:74,d:74,h:112,m:S.jr===2?"sun":"steel"});
         const d=part("chipfab1Wafer","r3",145,0,{w:96,d:96,h:12,m:S.jr===3?"sun":"navy"});
         const e=part("chipfab1Layer","r4",290,0,{w:96,d:80,h:78,base:14,stack:[{m:S.jr===4?"sun":"acc",h:16,gap:1,fill:"sun"}]});
         const all=[a,b,c,d,e], tags=["1. 모래","2. 초고순도","3. 잉곳","4. 웨이퍼","5. 층 쌓기"];
         return {B:all,L:all.map((x,i)=>(i%2?under:above)(x,tags[i],{tone:i===S.jr?"sun":"mute"})),W:all.slice(1).map((x,i)=>({...link(all[i],x),flow:i<S.jr?go2(1.4,"green",1):null}))};
       }}
    ]
  };
  function pickL(S,i){
    if(S.lk.includes(i)) return;
    if(i===S.lk.length){ S.lk=[...S.lk,i]; S.lerr=""; }
    else S.lerr=LHINT[S.lk.length];
  }
})();
