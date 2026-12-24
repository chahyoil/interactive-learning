"use strict";
/* ═════════ 1장 밤하늘과 별빛 읽기 ═════════
   SKY, TELESCOPE, KEEP["distance"](단계 이어 붙임), LOOKBACK, SPECTRUM, STARTEMP
   새 부품: cosmos1Orb(공 모양 천체), cosmos1Scope(망원경), cosmos1Glass(프리즘·줄무늬 띠·가스관) */

{ // ───── 새 부품
  const q=v=>(+v).toFixed(1);
  const rgb=c=>c[0]==="#"?[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]:c.match(/[\d.]+/g).slice(0,3).map(Number);
  const mix=(a,b,t)=>{ const p=rgb(a), s=rgb(b); return `rgb(${p.map((v,i)=>Math.round(v+(s[i]-v)*t)).join(",")})`; };
  const hue=nm=>Math.max(0,Math.min(280,280*(650-nm)/270));
  const wl=(nm,l=52)=>`hsl(${hue(nm).toFixed(0)},95%,${nm<400||nm>690?l-14:l}%)`;
  const thick=(a,b,wd,c1,c2)=>`<path class="i" d="M${a.map(q).join(" ")}L${b.map(q).join(" ")}" style="fill:none;stroke:${c1};stroke-width:${wd+4};stroke-linecap:round"/><path class="i" d="M${a.map(q).join(" ")}L${b.map(q).join(" ")}" style="fill:none;stroke:${c2};stroke-width:${wd};stroke-linecap:round"/>`;
  const ell=(c,rx,ry,deg,fill)=>`<ellipse cx="${q(c[0])}" cy="${q(c[1])}" rx="${q(rx)}" ry="${q(ry)}" transform="rotate(${q(deg)} ${q(c[0])} ${q(c[1])})" style="fill:${fill}"/>`;

  // 공 모양 천체. k: earth sun moon planet star rod(달군 쇠막대) flat(바닥의 둥근 판) ring(바닥의 둥근 띠)
  ART.cosmos1Orb=(w,d,h,o)=>{
    const k=o.k||"star", r=h/2, [a,b]=P(w/2,d/2,h/2), gid="cg"+String(o.id).replace(/\W/g,""), op=o.op===undefined?1:o.op;
    const base=o.c||{earth:"#4f8fd6",sun:"#ffcf3f",moon:"#d4d7de",planet:"#d9855a",star:"#fff4dc"}[k]||"#ffffff";
    if(k==="flat"||k==="ring"){ const [e,f]=P(w/2,d/2,0), rr=w/2; return `<ellipse class="${k==="flat"?"n":""}" cx="${q(e)}" cy="${q(f)}" rx="${q(rr*RX)}" ry="${q(rr*RY)}" style="${k==="flat"?`fill:${base}`:`fill:none;stroke:${base};stroke-width:${o.sw||12}`};opacity:${op}"/>`; }
    if(k==="rod") return cube(0,0,0,w,d,h,[mix(base,"#ffffff",.25),base,mix(base,"#101828",.35)]);
    const glow=k==="sun"||k==="star";
    let s=`<defs><radialGradient id="${gid}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${mix(base,"#ffffff",.5)}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${mix(base,"#10182a",.55)}"/></radialGradient></defs>`;
    if(glow) s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*(o.gl??1.9))}" style="fill:${base};opacity:.14"/><circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*1.4)}" style="fill:${base};opacity:.26"/>`;
    if(k==="moon"&&o.ph!==undefined){
      const ph=((o.ph%1)+1)%1, kk=Math.cos(2*Math.PI*ph)*r, wax=ph<.5, sw=(wax===(kk>0))?0:1;
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#3b4256"/><path class="n" d="M${q(a)} ${q(b-r)}A${q(r)} ${q(r)} 0 0 ${wax?1:0} ${q(a)} ${q(b+r)}A${q(Math.max(.01,Math.abs(kk)))} ${q(r)} 0 0 ${sw} ${q(a)} ${q(b-r)}Z" style="fill:#eef0f4"/>`;
    } else s+=`<circle class="${glow?"n":""}" cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:url(#${gid})"/>`;
    if(k==="earth") s+=`<path class="n" transform="translate(${q(a)} ${q(b)}) scale(${q(r)})" d="M-.55-.25q.2-.35.5-.2q.2.2-.05.45q-.3.1-.45-.25zM.15.1q.35-.15.5.15q-.1.35-.4.35q-.2-.2-.1-.5zM-.2-.7q.3-.1.4.1q-.2.15-.4-.1z" style="fill:#6dbb7c"/>`;
    return op<1?`<g style="opacity:${op}">${s}</g>`:s;
  };
  SIZE.cosmos1Orb=[64,64,64];

  // 망원경. k: lens(렌즈) refl(거울) dish(전파 접시) hubble webb(우주 망원경)
  ART.cosmos1Scope=(w,d,h,o)=>{
    const k=o.k||"refl", pp=(x,y,z)=>P(x*w,y*d,z*h), tw=Math.min(w,h)*.2;
    if(k==="lens"||k==="refl"){
      const A=pp(.3,.5,.42), B=pp(.84,.5,.94), ang=Math.atan2(B[1]-A[1],B[0]-A[0])*180/Math.PI, top=[.5*w,.5*d,.4*h];
      let s=line([top,[.1*w,.12*d,0]],"#35445f",3.4)+line([top,[.9*w,.2*d,0]],"#35445f",3.4)+line([top,[.45*w,.92*d,0]],"#35445f",3.4)+cube(w*.43,d*.43,h*.34,w*.14,d*.14,h*.08,MAT.steel);
      s+=thick(A,B,tw,"#24304a",k==="lens"?"#e8eef6":"#8a99ad");
      if(k==="lens") s+=ell(B,5,tw/2+2,ang,"#8fd0f0")+thick(A,pp(.2,.5,.34),tw*.4,"#24304a","#35445f");
      else s+=ell(B,5,tw/2+2,ang,"#1d2740")+thick(pp(.8,.5,.86),pp(.8,.84,.92),tw*.4,"#24304a","#35445f");
      return s;
    }
    if(k==="dish"){
      const c=pp(.5,.5,.64), rx=w*.5, ry=rx*.62, f=[c[0]+rx*.5,c[1]-rx*.78];
      return cube(w*.4,d*.4,0,w*.2,d*.2,h*.5,MAT.steel)+ell(c,rx*1.02,ry*1.02,-38,"#6a7890")+ell(c,rx,ry,-38,"#e4eaf2")+ell(c,rx*.62,ry*.62,-38,"#b9c5d4")+`<path class="i" d="M${q(c[0]-rx*.79)} ${q(c[1]+ry*.62)}L${q(f[0])} ${q(f[1])}M${q(c[0]+rx*.79)} ${q(c[1]-ry*.62)}L${q(f[0])} ${q(f[1])}" style="fill:none;stroke:#35445f;stroke-width:2"/><circle cx="${q(f[0])}" cy="${q(f[1])}" r="4" style="fill:#ffcf3f"/>`;
    }
    const hex=(cx,cy,r,z,fill)=>pg(seq(6,i=>[cx+r*Math.cos(i*Math.PI/3),cy+r*Math.sin(i*Math.PI/3),z]),fill);
    if(k==="hubble"){
      const A=pp(.18,.5,.56), B=pp(.82,.5,.56);
      return cube(w*.02,d*.4,h*.5,w*.24,d*.14,3,MAT.navy)+cube(w*.74,d*.4,h*.5,w*.24,d*.14,3,MAT.navy)+thick(A,B,tw*1.3,"#24304a","#b7c3d1")+ell(B,6,tw*.65+2,25,"#1d2740")+thick(pp(.4,.5,.56),pp(.4,.5,.4),4,"#24304a","#ffcf3f");
    }
    // webb: 은빛 햇빛 가리개 위에 금빛 육각 거울
    const sh=(z,f)=>pg([[0,d*.5,h*z],[w*.5,0,h*z],[w,d*.5,h*z],[w*.5,d,h*z]],f);
    let s=sh(.12,"#aeb9c8")+sh(.16,"#c9d2de")+sh(.2,"#e2e8f0")+cube(w*.38,d*.38,h*.24,w*.24,d*.24,h*.14,MAT.sun)+line([[w*.5,d*.5,h*.38],[w*.5,d*.5,h*.55]],"#35445f",3);
    const r=Math.min(w,d)*.11, cz=h*.6, cx=w*.5, cy=d*.5, dd=r*1.74;
    for(const [i,j] of [[0,0],[1,0],[-1,0],[.5,1],[-.5,1],[.5,-1],[-.5,-1]]) s+=hex(cx+i*dd,cy+j*dd*.87,r,cz,"#f2c94c");
    return s;
  };
  SIZE.cosmos1Scope=[100,90,130];

  // 유리와 빛 띠. k: prism(삼각 프리즘) band(색 띠와 줄) tube(가스관)
  ART.cosmos1Glass=(w,d,h,o)=>{
    const k=o.k||"prism", [a,b]=P(w/2,d/2,h/2);
    if(k==="prism"){ const s=o.pz||52, T=[[a-s,b+s*.8],[a+s,b+s*.8],[a,b-s]], f=(dx,dy)=>T.map(p=>`${q(p[0]+dx)},${q(p[1]+dy)}`).join(" ");
      return `<polygon points="${f(14,-9)}" style="fill:#b6dff0;opacity:.75"/><polygon points="${f(0,0)}" style="fill:#d8f0fa;opacity:.85"/><path class="i" d="M${q(a-s*.35)} ${q(b+s*.3)}L${q(a)} ${q(b-s*.55)}" style="fill:none;stroke:#fff;stroke-width:3;opacity:.8"/>`; }
    if(k==="tube"){ const tw=o.tw||150, th=34, x0=a-tw/2, y0=b-th/2, on=o.on===undefined?1:o.on;
      return `<rect x="${q(x0-14)}" y="${q(y0+6)}" width="16" height="${th-12}" rx="3" style="fill:#35445f"/><rect x="${q(x0+tw-2)}" y="${q(y0+6)}" width="16" height="${th-12}" rx="3" style="fill:#35445f"/><rect x="${q(x0)}" y="${q(y0)}" width="${tw}" height="${th}" rx="16" style="fill:#e3edf6"/><rect class="n" x="${q(x0+5)}" y="${q(y0+5)}" width="${tw-10}" height="${th-10}" rx="12" style="fill:${o.c||"#ff6a2e"};opacity:${.07+.88*on}"/><rect class="n" x="${q(x0+14)}" y="${q(y0+7)}" width="${tw-28}" height="4" rx="2" style="fill:#fff;opacity:.55"/>`; }
    // 색 띠
    const bw=o.bw||520, bh=o.bh||54, lo=o.lo??380, hi=o.hi??700, x0=a-bw/2, y0=b-bh/2, n=Math.ceil(bw/4), md=o.md||"abs", U=nm=>x0+(nm-lo)/(hi-lo)*bw;
    let s="";
    for(let i=0;i<n;i++){ const nm=lo+(i+.5)/n*(hi-lo); s+=`<rect class="n" x="${q(x0+i*bw/n)}" y="${q(y0)}" width="${q(bw/n+.6)}" height="${bh}" style="fill:${md==="em"?"#0b0f1a":wl(nm)}"/>`; }
    for(const e of o.ln||[]){ const [nm,wd]=Array.isArray(e)?e:[e,o.wd||1.2], u=U(nm+(o.sh||0)), ww=Math.max(2.4,2*wd/(hi-lo)*bw);
      if(md==="em") s+=`<rect class="n" x="${q(u-ww*1.5)}" y="${q(y0)}" width="${q(ww*3)}" height="${bh}" style="fill:${wl(nm,60)};opacity:.35"/><rect class="n" x="${q(u-ww/2)}" y="${q(y0)}" width="${q(ww)}" height="${bh}" style="fill:${wl(nm,62)}"/>`;
      else s+=`<rect class="n" x="${q(u-ww/2)}" y="${q(y0)}" width="${q(ww)}" height="${bh}" style="fill:#0b0f1a;opacity:.92"/>`; }
    s+=`<rect x="${q(x0)}" y="${q(y0)}" width="${bw}" height="${bh}" style="fill:none;stroke:#23211d;stroke-width:1.9"/>`;
    for(const nm of o.tk||[]) s+=`<path class="i" d="M${q(U(nm))} ${q(y0+bh)}v6" style="stroke:var(--ink3,#667);stroke-width:1.6"/><text class="n" x="${q(U(nm))}" y="${q(y0+bh+17)}" font-size="12.5" style="fill:var(--ink2,#444)">${nm}</text>`;
    for(const nm of o.gh||[]) s+=`<path class="i" d="M${q(U(nm))} ${q(y0-3)}v-16" style="stroke:${o.gc||"#ffd24a"};stroke-width:3.4"/>`;
    if(o.cv){ const pts=o.cv.map((v,i)=>`${q(x0+i*bw/(o.cv.length-1))},${q(y0-6-v*(o.ch||46))}`).join(" "); s+=`<polyline class="i" points="${pts}" style="fill:none;stroke:#ffd24a;stroke-width:3"/>`; }
    if(o.mk!==undefined){ const u=U(o.mk); s+=`<path class="i" d="M${q(u)} ${q(y0-4)}V${q(y0+bh+4)}" style="stroke:#ffd24a;stroke-width:2.4"/><path d="M${q(u-8)} ${q(y0-16)}L${q(u+8)} ${q(y0-16)}L${q(u)} ${q(y0-3)}Z" style="fill:#ffd24a"/>`; }
    return s;
  };
  SIZE.cosmos1Glass=[24,24,12];
}

const SKY=(()=>{
  const DG=Math.PI/180, TAU=2*Math.PI;
  /* ── 이 장의 여러 레슨이 함께 쓰는 도우미 (K) ──
     sp(u,v): 화면과 나란한 판 위의 점(u 오른쪽, v 위쪽). pol(r,도): 바닥판 위의 점(0도는 화면 오른쪽, 90도는 화면 아래). */
  const sp=(u,v,c=[0,0,0])=>[c[0]+u/(2*C),c[1]-u/(2*C),c[2]+v];
  const pol=(r,deg,c=[0,0])=>[c[0]+r*Math.SQRT1_2*(Math.cos(deg*DG)+Math.sin(deg*DG)),c[1]+r*Math.SQRT1_2*(Math.sin(deg*DG)-Math.cos(deg*DG))];
  // 화면 위 (u,v)에 크기 s인 천체. 부품 상자의 가운데가 그 점에 와요.
  const so=(id,u,v,s,o={})=>{ const p=sp(u,v); return part("cosmos1Orb",id,p[0],p[1],{z:p[2]-s/2,w:s,d:s,h:s,...o}); };
  const lab=(id,u,v,text,o={})=>{ const p=sp(u,v); return {id,x:p[0],y:p[1],z:p[2],dy:0,text,...o}; };
  const wr=(pts,tone="solid",o={})=>({p:pts.map(([u,v])=>sp(u,v)),tone,...o});
  const gp=(r,deg,z=0,c)=>{ const p=pol(r,deg,c); return [p[0],p[1],z]; };
  // 온도로 낸 빛깔(대략). 1,000 K 아래는 어둡게 해요.
  const bb=T=>{ const t=Math.min(400,Math.max(10,T/100)), f=Math.min(1,Math.max(.18,(T-600)/700)), r=t<=66?255:329.698727446*Math.pow(t-60,-.1332047592), g=t<=66?99.4708025861*Math.log(t)-161.1195681661:288.1221695283*Math.pow(t-60,-.0755148492), b=t>=66?255:t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307, c=v=>Math.round(Math.min(255,Math.max(0,v))*f); return `rgb(${c(r)},${c(g)},${c(b)})`; };
  const planck=(nm,T)=>1/(Math.pow(nm,5)*(Math.exp(1.4388e7/(nm*T))-1));
  const K={sp,pol,so,lab,wr,gp,bb,planck,DG,TAU,C_KMS:299792.458,LYR:299792.458*31557600};

  const NAMES=["물고기","양","황소","쌍둥이","게","사자","처녀","천칭","전갈","궁수","염소","물병"];
  const SEAS=["봄 (3월 말)","여름 (6월 말)","가을 (9월 말)","겨울 (12월 말)"];
  const tm=h=>{ const x=(18+h)%24, m=x%1?"30분":"", hh=Math.floor(x); return `${hh<12?"오전":"오후"} ${hh%12||12}시${m?" "+m:""}`; };
  // 북두칠성: 화면 좌표(줄여 그린 값), 밝기 등급, 거리(광년, 어림)
  const DIP=[["알카이드",-215,-5,1.85,100],["미자르",-150,25,2.2,80],["알리오트",-95,40,1.76,80],["메그레즈",-30,30,3.3,80],["페크다",-5,-40,2.4,80],["메라크",95,-35,2.37,80],["두베",100,35,1.8,120]];
  const DLINE=[0,1,2,3,6,5,4,3], DOTHER=[0,6,1,5,2,4,0];
  const dsz=m=>Math.round(36-8*(m-1.7));
  // 화성: 지구와 화성이 원 궤도로 돈다고 보고 계산한 별 사이 위치(도). 0일은 해 반대편에 뜨는 날.
  const mlon=d=>{ const e=TAU*d/365.25, m=TAU*d/686.98, x=1.524*Math.cos(m)-Math.cos(e), y=1.524*Math.sin(m)-Math.sin(e); return Math.atan2(y,x)/DG; };
  const RETRO=(()=>{ let a=null,b=null; for(let d=-150;d<=150;d+=.5) if(mlon(d+.5)<mlon(d)){ if(a===null) a=d; b=d; } return [a,b]; })();
  const BG=(()=>{ const r=rng(41); return seq(16,i=>[-280+r()*560,-96+r()*190]); })();
  const MU=d=>mlon(d)*24, MV=d=>d*1.15;
  const PHN=["새달(삭)","초승달","상현달","차오르는 볼록달","보름달","기우는 볼록달","하현달","그믐달"];
  const SYN=29.53;
  const phName=ag=>PHN[Math.round(ag/SYN*8)%8];
  const lit=ag=>(1-Math.cos(TAU*ag/SYN))/2;
  const start=()=>({h:3,se:1,la:37,cf:0,vw:0,day:-60,ag:7});

  return {id:"sky",title:"밤하늘은 어떻게 움직일까",sub:"별이 도는 것처럼 보이는 까닭과, 하늘에서 보이는 것들의 차이를 알아봐요.",legend:"별과 거리의 크기는 줄여 그렸어요.",key:"자전 공전 계절 별자리 북극성 위도 행성 달 위상 초승달 보름달",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},K,
    goals:[["지구가 돌아서 별이 도는 듯해요",0],["계절 따라 달라지는 별",1],["북극성의 높이는 위도",2],["별자리는 이어 붙인 그림",3],["같은 별자리, 서로 먼 별",4],["별 사이를 떠도는 행성",5],["달 모양이 바뀌는 순서",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["지난 시간",S.h+"시간"],["지구가 돈 각도",15*S.h+"°",1]];
      if(s===1) return [["계절",SEAS[S.se].split(" ")[0]],["한밤의 별자리",NAMES[(S.se*3+6)%12]+"자리",1]];
      if(s===2) return [["내 위도",S.la+"°"],["북극성 높이","약 "+S.la+"°",1]];
      if(s===3) return [["별",DIP.length+"개"],["이은 그림",["없음","국자","다른 그림"][S.cf],1]];
      if(s===4) return [["보는 각도",S.vw+"°"],["가장 먼 별","약 120광년",1]];
      if(s===5) return [["날짜",S.day===0?"기준일":S.day<0?`${-S.day}일 전`:`${S.day}일 뒤`],["별 사이에서",mlon(S.day+.5)<mlon(S.day)?"뒤로 가요":"앞으로 가요",1]];
      return [["달 나이",S.ag+"일"],["밝은 부분",pct(lit(S.ag)),1]]; },
    steps:[
      {n:"도는 하늘",k:"직접 해보기",h:"별이 도는 게 아니라 내가 돌아요",
       b:`<p>밤새 하늘을 보면 별이 서쪽으로 천천히 움직여요. 사실은 우리가 선 <b>지구가 하루에 한 바퀴 자전</b>하는 거예요. 회전목마에서 바깥 풍경이 도는 것처럼 보이는 것과 같아요.</p>`,
       c:S=>ctl(range("밤 시각","h",S.h,0,12,.5,tm(S.h),"오후 6시","오전 6시"))+`<p>${S.h}시간 동안 지구는 <b>${15*S.h}°</b> 돌았어요. 머리 위의 별이 바뀐 것은 내가 선 곳이 돌았기 때문이에요.</p>`,
       r:`지구는 약 23시간 56분에 한 바퀴를 돌아요. 그래서 같은 별이 날마다 4분쯤 일찍 떠요.`,legend:"위에서 내려다본 지구예요. 별과 거리의 크기는 줄여 그렸어요.",
       scene:S=>{ const th=15-15*S.h, i=Math.round((((th%360)+360)%360)/30)%12, B=[{id:"earth",x:-60,y:-60,z:0,w:120,d:120,h:8,tone:"acc",...CYL},{id:"pole",x:-9,y:-9,z:8,w:18,d:18,h:5,tone:"sun",...CYL}], me=part("person","me",...pol(74,th),{z:8,w:26,d:26,h:46,m:"sun"}), st=seq(12,j=>part("cosmos1Orb","s"+j,...pol(205,j*30),{z:0,w:j===i?44:30,d:j===i?44:30,h:j===i?44:30,k:"star",c:j===i?"#ffe08a":"#dfe9ff"}));
         return {B:[...B,me,...st],L:[under(B[0],"위에서 본 지구"),above(me,"나",{tone:"sun"}),above(st[i],"머리 위의 별",{tone:"sun"}),(Math.sin((th+180)*DG)>0?under:above)(st[(i+6)%12],"먼 별들",{tone:"mute"})],W:[{p:[gp(80,th,10),gp(185,th,10)],tone:"acc"},{p:seq(8,j=>gp(94,th+40-j*9,8)),tone:"sun",arrow:1}],V:[gp(225,0),gp(225,90),gp(225,180),gp(225,270)]}; }},
      {n:"계절 별",k:"직접 해보기",h:"계절마다 한밤의 하늘이 달라요",
       b:`<p>밤에 우리는 태양 반대쪽을 봐요. 지구가 태양 둘레를 도는 동안 <b>한밤에 보이는 방향</b>이 계절마다 바뀌어요. 계절을 골라 어느 별자리가 보이는지 확인해 봐요.</p>`,
       c:S=>{ const day=S.se*3, mid=(day+6)%12; return ctl(picks("계절","se",SEAS,S.se))+`<p>${SEAS[S.se].split(" ")[0]} 한밤에는 <b>${NAMES[mid]}자리</b> 쪽이 남쪽 하늘에 떠요. 낮에는 태양이 ${NAMES[day]}자리 앞에 있어서 그 별들을 볼 수 없어요.</p>`; },
       r:`해가 지나는 길에 놓인 ‘황도 별자리’예요. 실제로는 13개가 걸쳐 있어서 그림은 12칸으로 단순하게 그렸어요.`,legend:"위에서 본 모습이에요. 별자리 크기와 거리는 줄여 그렸어요.",
       scene:S=>{ const day=S.se*3, mid=(day+6)%12, ea=-day*30+180, sun=part("cosmos1Orb","sun",0,0,{z:0,w:76,d:76,h:76,k:"sun"}), earth=part("cosmos1Orb","earth",...pol(120,ea),{z:0,w:40,d:40,h:40,k:"earth"}), me=part("person","me",...pol(148,ea),{z:0,w:22,d:22,h:34,m:"sun"}),
           st=seq(12,j=>{ const big=j===day||j===mid; return part("cosmos1Orb","s"+j,...pol(225,-j*30),{z:0,w:big?42:26,d:big?42:26,h:big?42:26,k:"star",c:j===day?"#ffd24a":j===mid?"#bfe0ff":"#dfe9ff"}); });
         const ct=(r,a)=>{ const [x,y]=pol(r,a); return [(x-y)*C,(x+y)/2]; }, E=ct(120,ea), M=ct(148,ea), T=ct(225,ea), vert=S.se%2===1, at2=(id,X,Y,text,o)=>lab(id,X,-Y,text,o);
         const L=vert?[at2("ls",72,0,"태양",{tone:"mute"}),at2("le",E[0]-42,E[1],"지구",{tone:"mute"}),at2("lm",M[0]+60,M[1],"나 (한밤)",{tone:"sun"}),at2("lt",T[0]-64,T[1],NAMES[mid]+"자리",{tone:"sun"})]:[at2("ls",0,58,"태양",{tone:"mute"}),at2("le",E[0],E[1]-44,"지구",{tone:"mute"}),at2("lm",M[0],M[1]+38,"나 (한밤)",{tone:"sun"}),at2("lt",T[0],T[1]-50,NAMES[mid]+"자리",{tone:"sun"})];
         return {B:[sun,earth,me,...st],L:[...L,above(st[day],NAMES[day]+"자리 (낮)",{tone:"mute"})],W:[{p:[gp(190,ea,6),gp(205,ea,6)],tone:"acc"},{p:[gp(165,ea,6),gp(215,ea,6)],tone:"acc",arrow:1},{p:[gp(40,-day*30,4),gp(205,-day*30,4)],tone:"mute"}],V:[gp(250,0),gp(250,90),gp(250,180),gp(250,270)]}; }},
      {n:"북극성",k:"직접 해보기",h:"북극성의 높이가 내 위도예요",
       b:`<p>북극성은 지구 자전축의 연장선 위에 있어서 거의 움직이지 않아요. 북쪽 지평선에서 북극성까지의 각도가 곧 내가 선 곳의 <b>위도</b>예요.</p>`,
       c:S=>{ const L=S.la; return ctl(range("내 위도","la",L,0,90,1,L+"°","적도","북극"))+`<p>${L<4?"적도에서는 북극성이 지평선에 걸려 있어요.":L>86?"북극에서는 북극성이 거의 머리 바로 위예요.":L>=35&&L<=40?`위도 약 37.5°인 서울 근처예요. 북극성이 지평선 위 <b>${L}°</b> 높이에 떠요.`:`북극성이 지평선 위 <b>${L}°</b> 높이에 떠요.`}</p>`; },
       r:`북극성은 하늘의 북극점에서 0.7°쯤 비껴 있어요. 그래서 높이는 위도와 1° 안쪽으로 맞아요.`,
       scene:S=>{ const L=S.la, ph=L*DG, Rr=76, cx=-90, ox=cx+Rr*Math.cos(ph), oy=Rr*Math.sin(ph), tx=-Math.sin(ph), ty=Math.cos(ph), bx=tx, by=ty+1, bl=Math.hypot(bx,by)||1,
           earth=so("earth",cx,0,Rr*2,{k:"earth"}), me=so("me",ox,oy,18,{k:"star",c:"#ffd24a",gl:1.5}), pole=so("polaris",ox,oy+175,26,{k:"star",c:"#fff4dc"});
         return {B:[earth,me,pole],L:[lab("lh",cx,-Rr-24,"지구",{tone:"mute"}),lab("lm",ox+46,oy-6,"나",{tone:"sun"}),lab("lp",ox,oy+210,"북극성",{tone:"sun"}),lab("la",ox+70*bx/bl+(L<10?30:0),oy+70*by/bl,L+"°",{tone:"ok"})],
           W:[wr([[cx,-Rr-30],[cx,Rr+40]],"mute"),wr([[ox-110*tx,oy-110*ty],[ox+110*tx,oy+110*ty]],"sun"),wr([[ox,oy],[ox,oy+160]],"acc",{arrow:1})],V:[sp(-240,-130),sp(120,230)]}; }},
      {n:"그림 잇기",k:"직접 해보기",h:"별자리는 사람이 이은 그림이에요",
       b:`<p>별자리는 하늘에 그려진 그림이 아니라 별을 사람이 이어 붙인 그림이에요. 지금은 하늘 전체를 <b>88개 구역</b>으로 나눠 별자리라고 불러요.</p>`,
       c:S=>ctl(picks("별을 이어 봐요","cf",["별만 보기","국자로 잇기","다르게 잇기"],S.cf))+`<p>${["북두칠성의 일곱 별이에요. 아직 아무 그림도 없어요.","일곱 별을 국자 모양으로 이었어요.","같은 별인데 이으면 다른 그림이 돼요. 정하는 것은 별이 아니라 사람이에요."][S.cf]}</p>`,
       r:`북두칠성은 큰곰자리의 일부예요. 별자리의 이름과 모양은 나라와 문화마다 달랐어요.`,legend:"별 밝기는 실제 등급에 맞춰 크기를 달리했어요.",
       scene:S=>{ const st=DIP.map(([n,u,v,m],i)=>so("d"+i,u+57,v,dsz(m),{k:"star",c:i===6?"#ffcf9a":"#dfe9ff"})), W=S.cf===1?[wr(DLINE.map(i=>[DIP[i][1]+57,DIP[i][2]]),"acc")]:S.cf===2?[wr(DOTHER.map(i=>[DIP[i][1]+57,DIP[i][2]]),"sun")]:[]; return {B:st,L:[lab("lt",57,95,"북두칠성",{tone:"mute"})],W,V:[sp(-230,-70),sp(230,120)]}; }},
      {n:"먼 별들",k:"직접 해보기",h:"붙어 보여도 거리는 제각각이에요",
       b:`<p>하늘에서는 한 그림 속에 있어도 별마다 지구에서의 거리가 달라요. 북두칠성의 별들도 <b>약 80~120광년</b>으로 제각각이에요. 옆에서 바라보면 어떻게 보일까요?</p>`,
       c:S=>ctl(range("보는 방향","vw",S.vw,0,90,1,S.vw+"°","지구에서","옆에서"))+`<p>${S.vw<10?"지구에서는 국자 모양으로 보여요.":S.vw>80?"옆에서 보면 국자가 아니에요. 두 별이 훨씬 멀리 있어요.":"돌릴수록 국자 모양이 흐트러져요."}</p>`,
       r:`일곱 별 중 다섯은 같은 무리로 함께 움직이는 별이에요. 두베와 알카이드는 그 무리가 아니에요.`,legend:"1광년을 8칸으로 그렸어요. 거리는 어림값이고 별 크기는 줄였어요.",
       scene:S=>{ const a=S.vw*DG, pos=DIP.map(([n,u,v,m,dist])=>{ const x=u*.89, z=(dist-80)*8; return [(x+50.7)*Math.cos(a)+(z-68.6)*Math.sin(a),v*.89]; }), B=DIP.map((s,i)=>so("d"+i,pos[i][0],pos[i][1],dsz(s[3]),{k:"star",c:i===6?"#ffcf9a":"#dfe9ff"})); return {B,L:[lab("lv",0,-100,S.vw<10?"지구에서 본 모습":S.vw>80?"옆에서 본 모습":S.vw+"° 돌린 모습",{tone:"mute"})],W:[wr(DLINE.map(i=>pos[i]),"acc")],V:[sp(-260,-110),sp(300,110)]}; }},
      {n:"떠돌이별",k:"직접 해보기",h:"행성은 별 사이를 옮겨 다녀요",legend:SIM+" 두 궤도를 원으로 보고 계산했어요.",
       b:`<p>별은 서로 자리를 지키지만 <b>행성</b>은 별 사이를 옮겨 다녀요. 화성은 몇 주 동안 거꾸로 가는 것처럼 보이기도 해요. 날짜를 움직여 봐요.</p>`,
       c:S=>{ const back=mlon(S.day+.5)<mlon(S.day); return ctl(range("기준일에서","day",S.day,-80,80,2,S.day===0?"기준일":S.day<0?`${-S.day}일 전`:`${S.day}일 뒤`,"80일 전","80일 뒤"))+`<p>${back?"지금 화성은 별 사이에서 <b>뒤로</b> 가요. 안쪽 길을 도는 지구가 화성을 앞지르기 때문이에요.":"지금 화성은 별 사이에서 앞으로 가요."} 뒤로 가는 기간은 약 ${Math.round(RETRO[1]-RETRO[0])}일이에요.</p>`; },
       r:`실제 궤도는 완전한 원이 아니라서 날짜는 조금 달라요. 실제 화성은 뒤로 가는 기간이 두 달 남짓이에요.`,
       scene:S=>{ const ds=seq(81,i=>-80+i*2), B=[...BG.map(([u,v],i)=>so("bg"+i,u,v,12,{k:"star"})),so("mars",MU(S.day),MV(S.day),34,{k:"planet",c:"#d9654a"})], back=mlon(S.day+.5)<mlon(S.day);
         return {B,L:[lab("lm",MU(S.day),MV(S.day)+44,"화성",{tone:back?"bad":"sun"}),lab("lb",MU(S.day)>0?-230:230,-110,"별은 제자리",{tone:"mute"})],W:[wr(ds.map(d=>[MU(d),MV(d)]),"mute"),wr(ds.filter(d=>d<=S.day).map(d=>[MU(d),MV(d)]),back?"bad":"acc",{over:1})],V:[sp(-300,-120),sp(300,120)]}; }},
      {n:"달 모양",k:"직접 해보기",h:"달은 한 달 동안 모양이 바뀌어요",
       b:`<p>달은 스스로 빛나지 않고 <b>햇빛을 반사</b>해요. 달이 지구를 도는 동안 햇빛을 받은 쪽이 우리 눈에 다르게 보여서 모양이 바뀌어요.</p>`,
       c:S=>ctl(range("달 나이 (날)","ag",S.ag,0,29,1,S.ag+"일","새달","그믐"))+`<p>${S.ag}일째는 <b>${phName(S.ag)}</b>이에요. 햇빛을 받은 쪽이 ${pct(lit(S.ag))}만큼 우리를 향해요. 약 29.5일 뒤 처음 모양으로 돌아와요.</p>`,
       r:`달이 차고 기우는 건 지구 그림자 때문이 아니에요. 지구 그림자가 달을 가리는 월식은 보름달일 때만 일어나요.`,legend:"위에서 본 그림이에요. 달과 지구의 크기와 거리는 줄여 그렸어요.",
       scene:S=>{ const ph=S.ag/SYN, ma=180-360*ph, earth=part("cosmos1Orb","earth",0,0,{z:0,w:52,d:52,h:52,k:"earth"}), moon=part("cosmos1Orb","moon",...pol(112,ma),{z:0,w:26,d:26,h:26,k:"moon",ph:.75}), sun=part("cosmos1Orb","sun",...pol(255,180),{z:0,w:60,d:60,h:60,k:"sun"}), see=so("see",290,10,96,{k:"moon",ph});
         return {B:[sun,earth,moon,see],L:[above(sun,"태양"),above(earth,"지구"),above(moon,"달"),lab("ls",290,-62,"지구에서 본 달",{tone:"mute"}),lab("lp",290,92,phName(S.ag),{tone:"sun"})],W:[{p:seq(61,i=>gp(112,i*6,2)),tone:"mute"},...[-28,0,28].map(o=>({p:[gp(205,180+o*.3,8),gp(160,180+o*.4,8)],tone:"sun",arrow:1}))],V:[gp(285,180),sp(350,-70),sp(350,120)]}; }}
    ]};
})();

const TELESCOPE=(()=>{
  const {sp,pol,so,lab,wr,gp}=SKY.K, DG=Math.PI/180;
  const EYE=7; // 어두운 곳에서 눈동자 지름(mm)
  const ratio=d=>(d/EYE)**2;
  // 지름 d(미터)인 망원경이 낼 수 있는 가장 선명한 정도(초각). 빛의 파장 550 nm
  const diff=d=>1.22*550e-9/d*206264.8;
  const SEE=[.5,1,2], DIA=[[.1,"지름 10 cm"],[1,"지름 1 m"],[8,"지름 8 m"]];
  const blur=(S,d)=>Math.hypot(SEE[S.sg],diff(d));
  const brt=(m,D)=>Math.min(1,(D/(EYE*m))**2);
  const BANDS=[["전파","약 1 mm~수 m","거의 다 통과","차가운 수소 가스 구름의 지도를 그려요.",1,"dish"],["적외선","약 1~100 μm","대부분 막혀요","먼지에 가린 갓 태어난 별을 봐요.",0,"refl"],["가시광선","약 0.4~0.7 μm","통과","눈으로 보는 별과 행성이에요.",1,"refl"],["X선","약 0.01~10 nm","모두 막혀요","블랙홀 둘레의 아주 뜨거운 가스를 봐요.",0,"refl"]];
  const SC=[["허블","1990","2.4 m","가시광선·자외선","지구 위 약 540 km",540],["제임스 웹","2021","6.5 m","적외선","태양 반대쪽으로 약 150만 km",1.5e6]];
  const LAY=[["전파","수소 가스가 넓게 퍼져 있어요","#2fb8a8",30],["적외선","먼지가 둘러싼 고리가 보여요","#e5484d",150],["가시광선","별빛이 모인 나선이 보여요","#ffd24a",210],["X선","중심의 아주 뜨거운 곳이 보여요","#9b6bff",330]];
  const SPIR=(()=>{ const r=rng(7); return seq(44,i=>{ const arm=i%2, t=(i>>1)/21, a=arm*Math.PI+t*Math.PI*1.9, rr=20+t*118+r()*10; return [rr,a/DG+(r()-.5)*8]; }); })();
  const start=()=>({dd:100,lm:0,mg:60,ta:1,sg:1,sc:0,bd:2,t0:1,t1:0,t2:0,t3:0});
  const tog=i=>S=>{ S["t"+i]^=1; };
  return {id:"telescope",title:"먼 곳을 보는 눈",sub:"큰 거울이 빛을 모으는 방법과, 눈에 안 보이는 빛으로 하늘을 보는 방법을 알아봐요.",legend:"별과 거리의 크기는 줄여 그렸어요.",key:"망원경 집광력 지름 렌즈 거울 배율 대기 허블 제임스웹 전파 적외선 X선",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),
    acts:{t0:tog(0),t1:tog(1),t2:tog(2),t3:tog(3)},
    goals:[["지름의 제곱으로 모으는 빛",0],["렌즈와 거울",1],["배율은 밝기가 아니에요",2],["흔들리는 대기",3],["우주에 띄운 망원경",4],["눈에 안 보이는 빛",5],["여러 빛 겹쳐 보기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["거울 지름",S.dd+" mm"],["눈이 모으는 빛의",num(ratio(S.dd))+"배",1]];
      if(s===1) return [["빛을 모으는 법",S.lm?"반사 (거울)":"굴절 (렌즈)",1]];
      if(s===2) return [["배율",S.mg+"배"],["달 한 곳의 밝기",pct(brt(S.mg,100)),1]];
      if(s===3){ const D=DIA[S.ta][0]; return [["땅 위의 번짐",blur(S,D).toFixed(2)+"″",1],["우주의 번짐",diff(D).toFixed(2)+"″"]]; }
      if(s===4){ const c=SC[S.sc]; return [["거울 지름",c[2]],["신호가 오는 시간",c[5]>1e5?(c[5]/SKY.K.C_KMS).toFixed(1)+"초":ms(c[5]/SKY.K.C_KMS*1000)+" 안팎",1]]; }
      if(s===5) return [["빛의 종류",BANDS[S.bd][0]],["파장",BANDS[S.bd][1],1]];
      return [["켠 빛",[0,1,2,3].filter(i=>S["t"+i]).length+" / 4",1]]; },
    steps:[
      {n:"빛 모으기",k:"직접 해보기",h:"큰 거울일수록 빛을 많이 모아요",legend:SIM,
       b:`<p>망원경이 하는 가장 큰 일은 <b>빛을 모으는 것</b>이에요. 빗물을 받는 그릇처럼 입구가 넓을수록 더 많이 받아요. 넓이는 지름의 제곱이에요.</p>`,
       c:S=>ctl(range("거울 지름","dd",S.dd,7,200,1,S.dd+" mm","눈동자","20 cm"))+`<p>${S.dd}² ÷ ${EYE}² = <b>${num(ratio(S.dd))}배</b>. 지름이 2배가 되면 모으는 빛은 4배예요.</p>`,
       r:`눈동자는 어두운 곳에서 7 mm쯤 벌어져요. 지름 8 m 거울은 눈보다 약 130만 배의 빛을 모아요.`,
       scene:S=>{ const rr=S.dd*.85, mir={id:"mir",x:-rr,y:-rr,z:0,w:2*rr,d:2*rr,h:6,tone:"acc",...CYL}, eye={id:"eye",x:-EYE*.85,y:-EYE*.85,z:6,w:EYE*1.7,d:EYE*1.7,h:4,tone:"sun",...CYL}, n=Math.min(9,1+Math.round(S.dd/24)), W=seq(n,i=>{ const t=n===1?0:(i/(n-1)-.5)*1.5, p=pol(rr*t*.8,i%2?30:200); return {p:[[p[0],p[1],150],[p[0],p[1],14]],tone:"sun",arrow:1}; });
         return {B:[mir,eye],L:[under(mir,S.dd<=EYE?"눈동자 (7 mm)":"망원경 거울",{tone:"mute"}),{id:"le",x:0,y:0,z:150,dy:-26,text:"들어오는 별빛",tone:"sun"}],W,V:[[-190,-190,0],[190,190,0],[0,0,180]]}; }},
      {n:"렌즈와 거울",k:"직접 해보기",h:"꺾어서 모을까요, 튕겨서 모을까요?",
       b:`<p>빛을 한곳(초점)에 모으는 길은 둘이에요. <b>렌즈</b>는 빛을 꺾고, <b>거울</b>은 빛을 튕겨요. 렌즈가 빛을 꺾는 원리는 optics 앱에서 배워요.</p>`,
       c:S=>ctl(picks("무엇으로 모을까요?","lm",["렌즈로 꺾기","거울로 튕기기"],S.lm))+`<p>${S.lm?"거울은 뒤쪽 전체를 받칠 수 있어서 아주 크게 만들 수 있어요. 지금 큰 망원경은 대부분 거울을 써요.":"렌즈는 가장자리만 붙잡고 있어서, 크게 만들수록 무거워 휘어요. 유리 속 흠도 빛에 영향을 줘요."}</p>`,
       r:`가장 큰 렌즈 망원경은 지름 약 1 m(미국 여키스)예요. 거울 망원경은 10 m가 넘는 것도 있어요.`,
       scene:S=>{ const t=part("cosmos1Scope","tel",0,0,{w:150,d:130,h:170,k:S.lm?"refl":"lens"}), f=(x,y,z)=>[t.x+x*150,t.y+y*130,z*170], tip=f(.84,.5,.94), end=f(.3,.5,.42), dx=tip[0]-end[0], dz=tip[2]-end[2], up=[tip[0]+dx*.9,tip[1],tip[2]+dz*.9];
         const rays=[-1,1].map(s=>{ const y=t.y+65+s*22; return S.lm?{p:[[up[0],y,up[2]],[end[0]+8,y,end[2]-4],[tip[0]-10,t.y+65+s*2,tip[2]-6]],tone:"sun",over:1,arrow:1}:{p:[[up[0],y,up[2]],[tip[0],y,tip[2]],[end[0]-18,t.y+65+s*2,end[2]-10]],tone:"sun",over:1,arrow:1}; });
         return {B:[t],L:[under(t,S.lm?"반사 망원경":"굴절 망원경",{tone:"mute"}),{id:"lf",x:S.lm?tip[0]:end[0],y:t.y+65,z:S.lm?tip[2]:end[2],dy:S.lm?-40:44,text:"초점",tone:"sun"}],W:rays,V:[up,[t.x,t.y,0],[t.x+150,t.y+130,0]]}; }},
      {n:"배율",k:"직접 해보기",h:"크게 보이는 것과 밝은 것은 달라요",legend:"지름 100 mm 망원경 기준이에요. 밝기는 눈에 느껴지는 정도로 줄여 그렸어요.",
       b:`<p>배율을 올리면 <b>크게</b> 보이지만 <b>밝아지지는</b> 않아요. 퍼져 보이는 달은 오히려 어두워지고, 별은 너무 멀어서 아무리 키워도 점이에요.</p>`,
       c:S=>ctl(range("배율","mg",S.mg,10,400,10,S.mg+"배","10배","400배"))+`<p>${S.mg>200?"지름의 2배(200배)를 넘으면 더 키워도 새로 보이는 게 없어요. ":""}달 한 곳의 밝기는 맨눈의 <b>${pct(brt(S.mg,100))}</b>예요. 별은 점 그대로예요.</p>`,
       r:`쓸 만한 가장 큰 배율은 지름(mm)의 2배쯤으로 어림해요. 접안렌즈를 바꾸면 배율이 바뀌어요.`,
       scene:S=>{ const b=brt(S.mg,100), sz=24+S.mg*.4; return {B:[so("star",-230,10,22,{k:"star"}),so("moon",50,0,sz,{k:"moon",ph:.5,op:Math.max(.2,Math.pow(b,.3))})],L:[lab("l1",-230,-36,"별: 크기 그대로",{tone:"mute"}),lab("l2",50,-sz/2-30,`달: ${S.mg}배 크기`,{tone:S.mg>200?"bad":"sun"})],V:[sp(-280,-150),sp(250,150)]}; }},
      {n:"흔들리는 별",k:"직접 해보기",h:"공기가 별빛을 흔들어요",legend:SIM+" 파장은 550 nm로 보았어요.",
       b:`<p>별빛은 땅에 닿기 직전 <b>공기층</b>을 지나며 흔들려요. 별이 반짝이는 것도 그래서예요. 큰 망원경도 이 흔들림 때문에 선명함이 막혀요.</p>`,
       c:S=>{ const D=DIA[S.ta][0], g=blur(S,D), f=diff(D); return ctl(picks("망원경","ta",DIA.map(d=>d[1]),S.ta)+picks("공기 상태","sg",["아주 맑음","보통","흐릿함"],S.sg))+`<p>땅 위에서는 별 하나가 <b>${g.toFixed(2)}″</b>로 번지고, 공기가 없다면 ${f.toFixed(2)}″예요. ${g/f>3?`공기 탓에 ${Math.round(g/f)}배나 흐려져요.`:"이 크기에서는 공기보다 망원경 자체의 한계가 커요."}</p>`; },
       r:`공기의 흔들림을 재서 거울을 빠르게 휘어 바로잡는 ‘적응 광학’이 있어요. 큰 망원경에는 대부분 달려 있어요.`,
       scene:S=>{ const D=DIA[S.ta][0], g=blur(S,D), f=diff(D), a=part("cosmos1Scope","g",-170,0,{k:"refl",w:110,d:96,h:140}), b=part("cosmos1Scope","s",170,0,{k:"hubble",w:110,d:96,h:140}), air={id:"air",x:-250,y:-70,z:190,w:160,d:140,h:36,tone:"ghost"},
           ga=so("ig",-80,-60,Math.min(110,8+g*34),{k:"star",c:"#dfe9ff"}), gb=so("is",260,-60,Math.min(110,8+f*34),{k:"star",c:"#dfe9ff"}), zig=[[-170,0,330],[-150,-8,290],[-190,6,250],[-160,-4,215],[-170,0,150]];
         return {B:[a,b,air,ga,gb],L:[under(a,"땅 위"),under(b,"우주"),lab("lg",-80,-125,`땅 위 ${g.toFixed(2)}″`,{tone:"bad"}),lab("lsp",260,-125,`우주 ${f.toFixed(2)}″`,{tone:"ok"}),{id:"la",x:-250,y:70,z:210,dy:40,text:"공기층",tone:"mute"}],W:[{p:zig,tone:"sun",arrow:1,over:1},{p:[[170,0,330],[170,0,160]],tone:"sun",arrow:1,over:1}],V:[[-250,-70,0],[250,70,0]]}; }},
      {n:"우주 망원경",k:"직접 해보기",h:"공기 위로 망원경을 띄워요",
       b:`<p>공기를 피하려고 망원경을 우주로 보냈어요. <b>허블</b>은 지구 둘레를 돌고, <b>제임스 웹</b>은 지구에서 태양 반대쪽으로 약 150만 km나 떨어진 곳에서 일해요.</p>`,
       c:S=>{ const c=SC[S.sc]; return ctl(picks("어느 망원경일까요?","sc",SC.map(x=>`${x[0]} (${x[1]})`),S.sc))+`<p>거울 지름 <b>${c[2]}</b>, 보는 빛은 ${c[3]}. ${c[5]>1e5?`신호가 지구까지 오는 데 ${(c[5]/SKY.K.C_KMS).toFixed(1)}초가 걸려요.`:`신호는 ${ms(c[5]/SKY.K.C_KMS*1000)} 만에 와요.`}</p>`; },
       r:`웹은 열을 막아야 하는 적외선 망원경이라 태양과 지구를 한쪽에 두는 자리를 골랐어요. 위성 궤도는 sat 앱에서 배워요.`,legend:"달까지는 실제 비율이에요. 허블의 자리와 모든 크기는 키워 그렸어요.",
       scene:S=>{ const c=SC[S.sc], e=so("earth",-290,0,66,{k:"earth"}), m=so("moon",-200,-4,16,{k:"moon",ph:.5}), tp=sp(S.sc?61:-290,S.sc?-30:70), tel=part("cosmos1Scope","sc",tp[0],tp[1],{z:tp[2],k:S.sc?"webb":"hubble",w:S.sc?150:84,d:S.sc?130:72,h:S.sc?110:78});
         return {B:[e,m,tel],L:[lab("le",-290,-52,"지구",{tone:"mute"}),lab("lm",-200,-32,"달",{tone:"mute"}),lab("lt",S.sc?61:-290,S.sc?-110:150,c[0],{tone:"sun"}),lab("ld",S.sc?61:-120,S.sc?-150:70,c[4],{tone:"mute"})],W:[wr([[-290,0],[S.sc?61:-290,S.sc?-30:70]],"mute",{flow:go2(S.sc?3:1.4,"sun",2)})],V:[sp(-330,-170),sp(150,170)]}; }},
      {n:"다른 빛",k:"직접 해보기",h:"눈에 안 보이는 빛으로 봐요",legend:"빛의 길은 설명하려고 단순하게 그렸어요.",
       b:`<p>빛은 눈에 보이는 것 말고도 많아요. <b>전파, 적외선, X선</b>으로 보면 가시광선으로는 안 보이던 것이 보여요. 다만 공기가 일부를 막아요.</p>`,
       c:S=>{ const b=BANDS[S.bd]; return ctl(picks("빛의 종류","bd",BANDS.map(x=>x[0]),S.bd))+`<p>파장 ${b[1]}. 공기를 ${b[2]}. ${b[3]}</p>`; },
       r:`적외선과 X선은 공기에 막혀서 높은 산이나 우주로 올라가야 해요. 전파는 구름 낀 날에도 땅에서 받을 수 있어요.`,
       scene:S=>{ const b=BANDS[S.bd], ok=b[4], g=part("cosmos1Scope","g",-90,0,{k:b[5],w:b[5]==="dish"?120:100,d:90,h:b[5]==="dish"?120:110}), sp2=part("cosmos1Scope","sp",100,0,{k:"hubble",z:170,w:90,d:80,h:80}), ground={id:"gr",x:-170,y:-100,z:-10,w:340,d:200,h:10,tone:"dark"}, air={id:"air",x:-170,y:-100,z:120,w:340,d:200,h:30,tone:"ghost"};
         return {B:[ground,g,air,sp2],L:[under(g,"땅 위",{tone:"mute"}),above(sp2,"우주",{tone:"mute"}),{id:"la",x:150,y:90,z:130,dy:0,text:"공기층",tone:"mute"},{id:"lr",x:-90,y:0,z:ok?g.h+30:128,dy:-30,text:ok?"닿아요":"막혀요",tone:ok?"ok":"bad"}],W:[{p:[[-90,0,330],[-90,0,ok?g.h+10:152]],tone:ok?"sun":"bad",arrow:1,over:1},{p:[[100,0,330],[100,0,262]],tone:"sun",arrow:1,over:1}],V:[[-170,-100,0],[170,100,330]]}; }},
      {n:"겹쳐 보기",k:"직접 해보기",h:"여러 빛으로 찍은 사진을 겹쳐요",legend:"색은 구분하려고 칠한 거짓 색이에요. 은하 모양은 단순하게 그렸어요.",
       b:`<p>같은 하늘도 빛의 종류마다 다른 것이 보여요. 전파는 가스, 적외선은 먼지, 가시광선은 별, X선은 아주 뜨거운 곳이에요. 직접 켜고 꺼 봐요.</p>`,
       c:S=>ctl([0,1,2,3].map(i=>act("t"+i,`${S["t"+i]?"✓ ":""}${LAY[i][0]}`,!S["t"+i])).join(""))+`<p>${[0,1,2,3].filter(i=>S["t"+i]).length===4?"넷을 모두 켜면 은하의 속과 겉이 한꺼번에 보여요. 한 가지 빛으로는 못 본 곳이 드러나요.":[0,1,2,3].filter(i=>S["t"+i]).length?[0,1,2,3].filter(i=>S["t"+i]).map(i=>LAY[i][1]).join(". ")+".":"아무 빛도 안 켜면 컴컴해요. 하나씩 켜 보세요."}</p>`,
       scene:S=>{ const B=[{id:"sky",x:-190,y:-190,z:0,w:380,d:380,h:4,tone:"dark",...CYL}], L=[];
         if(S.t0) B.push(part("cosmos1Orb","r0",0,0,{k:"flat",c:"#2fb8a8",op:.55,w:360,d:360,h:6,z:5}),part("cosmos1Orb","r1",...pol(90,330),{k:"flat",c:"#2fb8a8",op:.6,w:120,d:120,h:6,z:6}));
         if(S.t1) B.push(part("cosmos1Orb","i0",0,0,{k:"ring",c:"#e5484d",op:.7,sw:16,w:200,d:200,h:6,z:7}),part("cosmos1Orb","i1",0,0,{k:"ring",c:"#e5484d",op:.55,sw:10,w:290,d:290,h:6,z:7}));
         if(S.t2){ B.push(part("cosmos1Orb","v0",0,0,{k:"flat",c:"#ffd24a",op:.9,w:70,d:70,h:6,z:8})); SPIR.forEach(([r,a],i)=>B.push(part("cosmos1Orb","v"+(i+1),...pol(r*1.15,a),{k:"flat",c:i%3?"#fff4dc":"#ffd24a",op:.95,w:10,d:10,h:6,z:9}))); }
         if(S.t3) B.push(part("cosmos1Orb","x0",0,0,{k:"flat",c:"#9b6bff",op:.75,w:44,d:44,h:6,z:10}),...seq(5,i=>part("cosmos1Orb","x"+(i+1),...pol(30+i*9,i*72),{k:"flat",c:"#d9c2ff",op:1,w:12,d:12,h:6,z:11})));
         [0,1,2,3].forEach(i=>{ if(S["t"+i]){ const p=pol(205,LAY[i][3]); L.push({id:"ly"+i,x:p[0],y:p[1],z:12,dy:0,text:LAY[i][0],tone:"sun"}); } });
         return {B,L,V:[[-200,-200,0],[200,200,10]]}; }}
    ]};
})();

{ // ───── 기존 레슨 KEEP["distance"]에 이어 붙이는 단계 (7, 8단계)
  const at=(u,v,k=0)=>[u/(2*C)-v+k,-u/(2*C)-v+k,0];
  const flat=(id,ps,tone="",z=0,t=5)=>prism(id,ps.map(([u,v])=>at(u,v,z).slice(0,2)),{axis:"z",z,t,tone});
  const dot=(id,u,v,r,tone="",z=0,t=6)=>flat(id,circleP(r>30?48:24).map(([a,b])=>[u+2*r*a,v+2*r*b]),tone,z,t);
  const rect=(id,u,v,w,h,tone="",z=0,t=5)=>flat(id,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],tone,z,t);
  const ln=(ps,tone="solid",o={})=>({p:ps.map(([u,v])=>at(u,v)),tone,...o});
  const pl=(id,u,v,text,o={})=>{ const [x,y]=at(u,v); return {id,x,y,z:0,dy:0,text,...o}; };
  const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(p=>at(...p));
  const LY=3.2616, U=pc=>-230+Math.log10(pc)*115, EDGE=245;
  // 시차(밀리초각): 화면에 적는 자릿수로 맞춰서 계산해요
  const pm=S=>{ const p=10**S.q; return p<1?Math.round(p*100)/100:p<10?Math.round(p*10)/10:Math.round(p); };
  const pf=p=>p<1?p.toFixed(2):p<10?p.toFixed(1):String(p);
  const km=v=>v>=1e4?big(v):num(v), lyf=pc=>pc*LY<10?(pc*LY).toFixed(1):big(Math.round(pc*LY));
  const SIG=[10,1,.02], INS=["옛 망원경 (약 10)","히파르코스 (약 1)","가이아 (약 0.02)"];
  const ruler=()=>({W:[ln([[-250,-70],[EDGE,-70]],"solid",{arrow:1}),...[1,10,100,1000,10000].map(pc=>ln([[U(pc),-77],[U(pc),-63]],"solid"))],
    L:[[1,"3.3광년"],[10,"33광년"],[100,"330광년"],[1000,"3,300광년"],[1e4,"3.3만 광년"]].map(([pc,t],i)=>pl("t"+i,U(pc),[-96,-136,-176][i%3],t,{tone:"mute"})),B:[dot("sun",-264,-70,9,"sun",0,6)]});
  more(KEEP["distance"],{init:{q:0,g:2},goals:[["시차 각도로 거리 구하기",0],["시차로 잴 수 있는 한계",1]],steps:[
    {n:"작은 각도",k:"직접 해보기",h:"시차가 작을수록 아주 멀어요",legend:"눈금은 한 칸마다 10배 멀어져요. 별의 크기는 키워 그렸어요.",
     b:`<p>멀리 있는 별일수록 시차가 아주 작아요. 1초각의 1000분의 1을 <b>밀리초각</b>이라고 해요. 1000을 시차(밀리초각)로 나누면 거리가 파섹으로 나와요.</p>`,
     c:S=>{ const p=pm(S), pc=1000/p; return ctl(range("별의 시차","q",S.q,-1,2,.05,pf(p)+" 밀리초각","아주 작음","큼"))+`<p>1000 ÷ ${pf(p)} = <b>${big(Math.round(pc*10)/10)} 파섹</b>, 약 ${lyf(pc)}광년이에요. 이 각도는 100원 동전을 ${km(4950/p)} km 밖에서 볼 때의 크기예요.</p>`; },
     r:`1밀리초각은 100원 동전(지름 24 mm)을 약 5,000 km 밖에서 본 크기예요. 가이아는 그 수십분의 1까지 재요.`,
     hud:S=>{ const p=pm(S); return [["시차",pf(p)+" 밀리초각"],["거리","약 "+lyf(1000/p)+"광년",1]]; },
     scene:S=>{ const p=pm(S), pc=1000/p, u=U(pc), r=ruler(); return {B:[...r.B,dot("star",u,40,11,"acc",8)],W:[...r.W,ln([[u,40],[u,-70]],"mute")],L:[...r.L,pl("ls",u,70,`시차 ${pf(p)}밀리초각`,{tone:"sun"}),pl("lsun",-264,-40,"태양",{tone:"mute"})],V:box(-300,-190,270,100)}; }},
    {n:"재는 한계",k:"직접 해보기",h:"오차가 시차만큼 크면 못 재요",legend:"세 도구의 오차는 어림값이에요. 눈금은 한 칸마다 10배예요.",
     b:`<p>도구에는 <b>오차</b>가 있어요. 오차가 시차와 비슷하면 거리를 믿을 수 없어요. 바꿔 봐요.</p>`,
     c:S=>{ const p=pm(S), sg=SIG[S.g], bad=sg>=p, hi=1000/Math.max(p-sg,1e-9), lo=1000/(p+sg), er=sg/p*100;
       return ctl(picks("도구 (오차, 밀리초각)","g",INS,S.g)+GAP+range("별의 시차","q",S.q,-1,2,.05,pf(p)+" 밀리초각","작음","큼"))+`<p>${bad?"오차가 시차보다 커서 <b>거리를 잴 수 없어요</b>.":`오차는 시차의 <b>${er<1?er.toFixed(1):Math.round(er)}%</b>예요. 거리는 ${big(Math.round(lo))}~${big(Math.round(hi))}파섹 사이로 나와요.`}</p>`; },
     r:`가이아는 밝은 별에서 약 0.02밀리초각까지 재요. 어두운 별은 오차가 더 커요.`,
     hud:S=>{ const p=pm(S), sg=SIG[S.g], er=sg/p*100; return [["오차",sg>=p?"잴 수 없음":(er<1?er.toFixed(1):Math.round(er))+"%"],["10% 안쪽으로 재는 곳","약 "+lyf(100/sg)+"광년까지",1]]; },
     scene:S=>{ const p=pm(S), sg=SIG[S.g], pc=1000/p, u=U(pc), bad=sg>=p, dmax=bad?1e5:1000/(p-sg), dmin=1000/(p+sg), reach=100/sg, ru=Math.min(EDGE,U(reach)), r=ruler();
       return {B:[...r.B,rect("rc",-250,-62,ru+250,12,"acc thin",0,6),dot("star",u,40,11,bad?"bad":"acc",8)],W:[...r.W,ln([[Math.max(-250,U(dmin)),40],[Math.min(EDGE,U(dmax)),40]],bad?"bad":"sun",{arrow:bad?1:0,over:1}),ln([[u,40],[u,-70]],"mute")],L:[...r.L,pl("lr",Math.max(-170,ru-90),-34,"10% 안쪽으로 잴 수 있는 곳",{tone:"ok"}),pl("ls",u,70,bad?"오차가 더 커요":"거리의 범위",{tone:bad?"bad":"sun"})],V:box(-300,-190,270,100)}; }}
  ]});
}

const LOOKBACK=(()=>{
  const {sp,pol,so,lab,wr,gp,C_KMS:CK,LYR}=SKY.K, YR=31557600;
  // 걸린 시간을 읽기 쉽게
  const dur=s=>{ if(s<10) return s.toFixed(s<1?2:1)+"초"; const t=Math.round(s); if(t<60) return t+"초"; if(t<3600) return Math.floor(t/60)+"분 "+t%60+"초"; if(t<172800){ const m=Math.round(t%3600/60); return Math.floor(t/3600)+"시간"+(m?" "+m+"분":""); } if(t<YR) return (t/86400).toFixed(1)+"일"; return t<YR*10?(t/YR).toFixed(1)+"년":big(Math.round(t/YR))+"년"; };
  const NEAR=[["달",384400,"1.3초"],["태양",149597870.7],["목성",778570000],["해왕성",4.495e9],["프록시마",4.24*LYR]];
  const NH=[10+17*Math.log10(1.28),10+17*Math.log10(499),10+17*Math.log10(2597),10+17*Math.log10(14994),10+17*Math.log10(4.24*YR)];
  const STAR=[["프록시마",4.24,"#ff8a5c",18],["바너드별",5.96,"#ff8a5c",16],["시리우스",8.6,"#cfe2ff",28]];
  // 먼 곳 고르기: 이름, 거리(광년), 그때 지구는?
  const FAR=[["시리우스",8.6,"약 9년 전이에요."],["플레이아데스",440,"1500년대 후반이에요."],["오리온 대성운",1350,"600년대 후반, 삼국 통일 무렵이에요."],["안드로메다 은하",2.5e6,"사람 조상이 돌 도구를 쓰던 때예요."],["아주 먼 은하",1.3e10,"우주가 갓 태어난 때예요."]];
  const EV=[["공룡 멸종",6.6e7],["태양 탄생",4.6e9]];
  const TX=y=>-300+Math.log10(y)*55;
  const TG=[["정지궤도 위성",35786,"지구 위 위성까지의 거리예요."],["달",384400,"달과 대화하면 답이 2.6초 뒤에 와요."],["화성 (가까울 때)",5.6e7,"화성이 가까운 때예요."],["화성 (멀 때)",4e8,"화성이 가장 먼 때예요."],["보이저 1호",86400*CK,"약 하루 거리예요(어림값)."]];
  const TLOG=d=>-200+(Math.log10(d)-4.5)/(10.5-4.5)*440;
  const LM=[["달",1.28,330],["태양",499,30],["해왕성",14994,150],["프록시마",4.24*YR,210],["우리 은하 중심",2.6e4*YR,270],["안드로메다",2.5e6*YR,90]];
  const RR=e=>14*e+36;
  const start=()=>({t:1,ne:1,ye:3,fa:1,dl:400,tl:100,tg:1,lg:6});
  return {id:"lookback",title:"지금 보는 별빛은 옛날 빛",sub:"빛이 달려오는 데도 시간이 걸려서, 먼 곳을 본다는 건 옛날을 본다는 뜻이에요.",legend:"별과 거리의 크기는 줄여 그렸어요.",key:"빛의 속도 광년 먼 은하 옛 모습 신호 시간 왕복 로그 눈금",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["빛도 시간이 걸려요",0],["가까운 곳까지 걸리는 시간",1],["광년은 거리의 단위",2],["먼 별은 옛날 모습",3],["이미 사라진 별",4],["신호가 오가는 시간",5],["빛의 시간으로 재는 눈금",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=CK*S.t; return [["달린 시간",S.t.toFixed(2)+"초"],["달린 거리",num(d)+" km",1]]; }
      if(s===1){ const n=NEAR[S.ne]; return [["거리",n[0]==="프록시마"?"4.24광년":big(n[1])+" km"],["빛이 걸리는 시간",n[0]==="프록시마"?"4.24년":dur(n[1]/CK),1]]; }
      if(s===2) return [["빛이 달린 시간",S.ye+"년"],["거리",S.ye+"광년",1]];
      if(s===3){ const f=FAR[S.fa]; return [["거리",num(f[1])+"광년"],["보는 모습",num(f[1])+"년 전",1]]; }
      if(s===4) return [["별까지",S.dl+"광년"],["꺼진 지",S.tl+"년"],["지금 하늘에서",S.tl<S.dl?"아직 보여요":"안 보여요",1]];
      if(s===5){ const t=TG[S.tg]; return [["한 방향",dur(t[1]/CK)],["보내고 답 받기",dur(2*t[1]/CK),1]]; }
      return [["빛이 달린 시간",dur(10**S.lg)],["안에 든 곳",LM.filter(l=>l[1]<=10**S.lg).length+" / 6",1]]; },
    steps:[
      {n:"빛의 속도",k:"직접 해보기",h:"빛도 달리는 데 시간이 걸려요",legend:"지구와 달의 크기는 키워 그렸어요. 거리는 실제 비율이에요.",
       b:`<p>빛은 엄청 빠르지만 <b>시간이 걸려요</b>. 1초에 약 29만 9,792 km를 가요. 빛을 출발시키고 얼마나 가는지 봐요.</p>`,
       c:S=>{ const d=CK*S.t; return ctl(range("빛이 달린 시간","t",S.t,0,2.6,.05,S.t.toFixed(2)+"초","0초","2.6초"))+`<p>299,792 × ${S.t.toFixed(2)} = <b>${num(d)} km</b>. 지구 ${(d/40075).toFixed(1)}바퀴예요. ${d>=384400?"달을 지나쳤어요.":"달까지는 아직 멀었어요."}</p>`; },
       r:`빛의 속도는 초속 299,792.458 km로 정해져 있어요. 어림해서 초속 30만 km라고 많이 써요.`,
       scene:S=>{ const d=CK*S.t, u=-300+190*d/384400; return {B:[so("earth",-300,0,56,{k:"earth"}),so("moon",-110,0,18,{k:"moon",ph:.5}),so("pulse",u,0,22,{k:"star",c:"#ffd24a"})],L:[lab("le",-300,-48,"지구",{tone:"mute"}),lab("lm",-110,-34,"달 384,400 km",{tone:"mute"}),lab("lp",u,34,"빛",{tone:"sun"})],W:[wr([[-280,0],[u,0]],"sun")],V:[sp(-340,-60),sp(120,60)]}; }},
      {n:"가까운 곳",k:"직접 해보기",h:"달과 태양까지는 얼마나 걸릴까요?",legend:"막대 높이는 걸리는 시간을 10배마다 같은 칸으로 줄여 그렸어요.",
       b:`<p>걸리는 시간은 <b>거리 ÷ 빛의 속도</b>예요. 가까운 곳은 금방이지만 태양도 8분이 넘게 걸려요. 하나씩 골라 계산해 봐요.</p>`,
       c:S=>{ const n=NEAR[S.ne], p=n[0]==="프록시마"; return ctl(picks("어디까지?","ne",NEAR.map(x=>x[0]),S.ne))+`<p>${p?"4.24광년은 빛이 <b>4.24년</b> 달려야 닿는 거리예요.":`${big(n[1])} km ÷ 299,792 = <b>${dur(n[1]/CK)}</b>`}</p>`; },
       r:`지금 보는 햇빛은 8분 19초 전에 태양을 떠난 빛이에요. 태양이 갑자기 사라져도 8분은 모르고 지내요.`,
       scene:S=>{ const B=chart(NH,{sp:120,w:70,d:60,id:"nb",tone:i=>i===S.ne?"sun":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${NEAR[i][0]} ${i===4?"4.24년":dur(NEAR[i][1]/CK)}`,{tone:i===S.ne?"sun":"mute"}))}; }},
      {n:"광년",k:"직접 해보기",h:"광년은 빛이 가는 거리 단위예요",legend:"별과 거리의 크기는 줄여 그렸어요. 별 사이의 거리는 실제 비율이에요.",
       b:`<p>우주는 너무 넓어서 km 대신 <b>광년</b>을 써요. 1광년은 빛이 1년 동안 가는 거리로, 약 9조 4,607억 km예요. 시간이 아니라 길이의 단위예요.</p>`,
       c:S=>{ const hit=STAR.filter(s=>s[1]<=S.ye); return ctl(range("빛이 달린 시간","ye",S.ye,0,10,.1,S.ye.toFixed(1)+"년","0년","10년"))+`<p>${S.ye.toFixed(1)}년 × 299,792 km/초 = <b>${big(S.ye*LYR)} km</b>. ${hit.length?`${hit.map(s=>s[0]).join(", ")}에 닿았어요.`:"아직 어떤 별에도 못 닿았어요."}</p>`; },
       r:`보이저 1호처럼 초속 17 km로 프록시마까지 가면 7만 년이 넘게 걸려요.`,
       scene:S=>{ const U=y=>-320+y*60, B=[so("sun",-320,0,38,{k:"sun"}),...STAR.map(([n,y,c,s],i)=>so("st"+i,U(y),0,s,{k:"star",c,op:S.ye>=y?1:.5})),so("pulse",U(S.ye),0,20,{k:"star",c:"#ffd24a"})];
         return {B,L:[lab("l0",-320,-40,"태양",{tone:"mute"}),lab("l1",U(4.24),26,"프록시마 4.24",{tone:S.ye>=4.24?"sun":"mute"}),lab("l2",U(5.96),-30,"바너드별 5.96",{tone:S.ye>=5.96?"sun":"mute"}),lab("l3",U(8.6),44,"시리우스 8.6",{tone:S.ye>=8.6?"sun":"mute"})],W:[wr([[-300,0],[U(S.ye),0]],"sun")],V:[sp(-350,-70),sp(300,70)]}; }},
      {n:"옛 모습",k:"직접 해보기",h:"먼 별을 보는 건 옛 사진을 보는 일이에요",legend:"눈금은 한 칸마다 10배 먼 옛날이에요. 거리는 어림값이에요.",
       b:`<p>빛이 오는 데 시간이 걸려요. 별이 N광년 떨어져 있으면 우리는 <b>N년 전의 모습</b>을 봐요. 별을 골라 봐요.</p>`,
       c:S=>{ const f=FAR[S.fa]; return ctl(picks("무엇을 볼까요?","fa",FAR.map(x=>x[0]),S.fa))+`<p>${f[0]}${S.fa===2?"은":"는"} ${big(f[1])}광년이라 <b>${big(f[1])}년 전</b>의 빛이에요. ${f[2]}</p>`; },
       r:`빛이 오는 동안 우주가 늘어나서, 지금 거리는 빛이 달린 햇수보다 더 멀어요.`,
       scene:S=>{ const f=FAR[S.fa], x=TX(f[1]), B=[so("obj",x,60,36,{k:S.fa===3||S.fa===4?"planet":"star",c:["#cfe2ff","#bcd7ff","#ffb48a","#ffe3a8","#ff8a5c"][S.fa]}),so("now",-300,0,16,{k:"earth"}),...EV.map(([n,y],i)=>so("ev"+i,TX(y),0,10,{k:"star",c:"#ffd24a"}))];
         return {B,L:[lab("ln",-300,-30,"지금",{tone:"mute"}),lab("lo",x,106,`${f[0]} · ${big(f[1])}년 전`,{tone:"sun"}),...EV.map(([n,y],i)=>lab("le"+i,TX(y),-30-i*50,n,{tone:"mute"}))],W:[wr([[-290,0],[260,0]],"solid",{arrow:1}),wr([[x,0],[x,42]],"mute"),wr([[x,0],[-290,0]],"sun",{over:1}),...[0,2,4,6,8,10].map(e=>wr([[TX(10**e),-7],[TX(10**e),7]],"solid"))],V:[sp(-330,-100),sp(300,130)]}; }},
      {n:"사라진 별",k:"직접 해보기",h:"별이 꺼져도 빛은 아직 오고 있어요",legend:EX,
       b:`<p>별이 갑자기 꺼져도 이미 출발한 빛은 계속 와요. 별까지의 거리와 별이 꺼진 때를 정해서, 지금 하늘에서 그 별이 보일지 맞혀 봐요.</p>`,
       c:S=>{ const left=S.dl-S.tl; return ctl(range("별까지 거리","dl",S.dl,100,1000,50,S.dl+"광년","100","1,000")+range("꺼진 지","tl",S.tl,0,1000,50,S.tl?S.tl+"년 전":"안 꺼짐","안 꺼짐","1,000년 전"))+`<p>${!S.tl?"별이 아직 빛나고 있어요.":left>0?`${S.tl}년 전에 꺼졌지만 빛이 앞으로 <b>${left}년</b> 더 와요. 그동안 우리는 별이 사라진 줄 몰라요.`:"마지막 빛이 이미 지나갔어요. 이제 하늘에서 안 보여요."}</p>`; },
       r:`이건 빛이 오는 시간을 이해하려는 생각 실험이에요. 별이 터진 빛이 몇백 년 뒤에 닿는 일은 실제로 있어요.`,
       scene:S=>{ const w=550, a=-300, e=250, u=S.tl>=S.dl?e:a+w*S.tl/S.dl, dead=S.tl>0; return {B:[so("star",a,0,44,dead?{k:"star",c:"#8b93a8",op:.6,gl:1}:{k:"star"}),so("earth",e,0,54,{k:"earth"})],L:[lab("ls",a,-44,dead?"꺼진 별":"별",{tone:dead?"bad":"sun"}),lab("le",e,-46,"지구",{tone:"mute"}),lab("ld",(a+e)/2,-30,`${S.dl}광년`,{tone:"mute"}),...(S.tl<S.dl?[lab("lf",(u+e)/2-10,40,"아직 오는 빛",{tone:"sun"})]:[])],W:[wr([[a+30,0],[e-35,0]],"mute"),...(S.tl<S.dl?[wr([[u,0],[e-35,0]],"sun thick",{over:1})]:[])],V:[sp(-350,-70),sp(300,70)]}; }},
      {n:"신호 왕복",k:"직접 해보기",h:"멀리 있는 상대와는 대답이 늦어요",legend:EX,
       b:`<p>전파도 빛과 같은 속도로 가요. 멀리 있는 탐사선과는 <b>보내고 답이 오기까지</b> 한 방향의 2배가 걸려요.</p>`,
       c:S=>{ const t=TG[S.tg], one=t[1]/CK; return ctl(picks("누구와?","tg",TG.map(x=>x[0]),S.tg))+`<p>${big(Math.round(t[1]))} km ÷ 299,792 = ${dur(one)} (한 방향). 답까지 <b>${dur(2*one)}</b>이에요. ${t[2]}</p>`; },
       r:`그래서 화성 탐사 차량은 어느 정도 스스로 판단해 움직여요. 위성 궤도는 sat 앱에서 배워요.`,
       scene:S=>{ const t=TG[S.tg], u=TLOG(t[1]), dp=sp(-335,-34), dish=part("cosmos1Scope","dish",dp[0],dp[1],{z:dp[2],k:"dish",w:80,d:72,h:84}), tgt=so("tgt",u,0,S.tg===4?22:S.tg===1?20:S.tg>1?28:16,{k:S.tg===4?"star":"planet",c:["#b7c3d1","#cfd2d9","#d9654a","#d9654a","#ffd24a"][S.tg],...(S.tg===1?{k:"moon",ph:.5}:{})});
         return {B:[so("earth",-290,0,50,{k:"earth"}),tgt,dish],L:[lab("le",-290,-44,"지구",{tone:"mute"}),lab("lt",u,40,t[0],{tone:"sun"}),lab("lk",u,-84,dur(t[1]/CK)+" (한 방향)",{tone:"ok"})],W:[wr([[-262,0],[u-20,0]],"mute",{flow:go2(1+Math.log10(t[1])/3,"sun",2)}),wr([[-262,-9],[u-20,-9]],"mute",{flow:{...go2(1+Math.log10(t[1])/3,"green",2),rev:1}})],V:[sp(-350,-100),sp(300,70)]}; }},
      {n:"눈금자",k:"직접 해보기",h:"빛이 달린 시간으로 거리를 말해요",legend:"눈금은 한 칸마다 10배 멀어져요. 별과 거리의 크기는 줄여 그렸어요.",
       b:`<p>천문학자는 먼 거리를 <b>빛이 달린 시간</b>으로 말해요. 빛이 달린 시간을 늘리면 고리가 커져요. 고리 안에 어떤 곳이 들어오는지 봐요.</p>`,
       c:S=>{ const t=10**S.lg, inn=LM.filter(l=>l[1]<=t); return ctl(range("빛이 달린 시간","lg",S.lg,0,14.2,.1,dur(t),"1초","약 500만 년"))+`<p>${inn.length?`고리 안에 ${inn.map(l=>l[0]).join(", ")}${inn.length>1?"이":"가"} 들어와요.`:"아직 지구 둘레뿐이에요."}</p>`; },
       r:`고리 한 칸은 10배 더 먼 곳이에요. 그래서 달 둘레부터 안드로메다까지를 한 장에 담을 수 있어요.`,
       scene:S=>{ const t=10**S.lg, B=[part("cosmos1Orb","e",0,0,{k:"earth",z:0,w:22,d:22,h:22}),...LM.map(([n,s,a],i)=>part("cosmos1Orb","lm"+i,...pol(RR(Math.log10(s)),a),{k:["moon","sun","planet","star","star","star"][i],...(i===0?{ph:.5}:{}),c:[undefined,undefined,"#5b8def","#ff8a5c","#ffe3a8","#cfe2ff"][i],z:0,w:i===1?24:16,d:i===1?24:16,h:i===1?24:16,op:s<=t?1:.35}))];
         return {B,L:LM.map(([n,s,a],i)=>({id:"ll"+i,x:pol(RR(Math.log10(s)),a)[0],y:pol(RR(Math.log10(s)),a)[1],z:8,dy:-22,text:n,tone:s<=t?"sun":"mute"})),W:[...LM.map(([n,s])=>({p:seq(73,i=>gp(RR(Math.log10(s)),i*5,1)),tone:"mute"})),{p:seq(73,i=>gp(RR(S.lg),i*5,3)),tone:"sun thick",over:1}],V:[gp(260,0),gp(260,90),gp(260,180),gp(260,270)]}; }}
    ]};
})();

const SPECTRUM=(()=>{
  const {sp,so,lab,wr,bb,planck,C_KMS:CK}=SKY.K;
  const glass=(id,u,v,o)=>{ const p=sp(u,v); return part("cosmos1Glass",id,p[0],p[1],{z:p[2]-6,w:24,d:24,h:12,...o}); };
  const UN=(nm,lo,hi,bw,cu)=>cu-bw/2+(nm-lo)/(hi-lo)*bw;
  const HL=[[410.2,"δ"],[434.0,"γ"],[486.1,"β"],[656.3,"α"]];
  // 원소마다: 이름, 줄(nm), 가스관이 내는 빛깔
  const EL=[["수소",[410.2,434.0,486.1,656.3],"#ff5a7a"],["헬륨",[447.1,501.6,587.6,667.8],"#ffe08a"],["나트륨",[568.8,589.0,589.6,616.1],"#ffc83d"],["칼슘",[393.4,396.8,422.7],"#7be0c3"],["마그네슘",[516.7,517.3,518.4],"#9ec1ff"],["네온",[585.2,614.3,640.2,692.9],"#ff6a2e"]];
  const E3=[0,1,2,5];
  // 태양 같은 별의 줄: 수소, 나트륨, 칼슘, 마그네슘이 있고 헬륨과 네온은 없어요.
  const STX=[...EL[0][1],...EL[2][1],...EL[3][1],...EL[4][1]];
  const has=i=>EL[i][1].every(w=>STX.includes(w));
  const LT=[["흰 빛 (햇빛)","#fff4dc",0],["빨간 빛","#ff4d4d",650],["노란 빛","#ffd24a",580],["파란 빛","#4d7bff",460]];
  const RD=[["색 전체의 모양","온도","빛이 가장 센 색을 보면 표면 온도를 알아요. 태양은 500 nm 근처가 가장 세요."],["줄의 위치","성분","줄이 놓인 자리는 어떤 원소가 있는지 알려 줘요."],["줄이 통째로 옮겨짐","움직임","줄 전체가 한쪽으로 옮겨지면 별이 다가오거나 멀어지는 속도를 알아요."],["줄의 두께","회전과 압력","줄이 넓게 퍼지면 별이 빠르게 돌거나 가스가 빽빽하다는 뜻이에요."]];
  const MY=[{n:"별 A",T:9500,ln:[[410.2,2.2],[434.0,2.2],[486.1,2.4],[656.3,2.2],[393.4,.8]],obs:656.45,kind:"수소 줄이 두껍고 뚜렷해요. 뜨거운 별이에요."},
    {n:"별 B",T:5800,ln:[[393.4,1.6],[396.8,1.6],[438.4,.7],[486.1,.9],[517.3,1],[527.0,.7],[589.3,1.2],[656.3,.9]],obs:656.3,kind:"칼슘, 나트륨, 철 줄이 많아요. 태양 같은 별이에요."},
    {n:"별 C",T:3400,ln:[[422.7,1.5],[557,7],[589.3,2.2],[619,10],[667,9]],obs:656.17,kind:"넓은 어두운 띠(분자)가 보여요. 차가운 붉은 별이에요."}];
  const vel=obs=>CK*(obs-656.3)/656.3;
  const sg=v=>(v<0?"−":v>0?"+":"")+Math.abs(v).toFixed(1);
  const start=()=>({lt:0,nm:500,fd:0,el:0,ms:0,sel:0,v:100,rd:0,my:0});
  const tog=i=>S=>{ S.sel^=1<<i; };
  const curve=T=>{ const v=seq(41,i=>planck(380+i*8,T)), m=Math.max(...v); return v.map(x=>x/m); };
  return {id:"spectrum",title:"별빛 속의 줄무늬",sub:"빛을 갈라 보면 먼 별의 성분과 움직임까지 읽을 수 있어요.",legend:"별과 거리의 크기는 줄여 그렸어요.",key:"프리즘 스펙트럼 흡수선 방출선 원소 도플러 적색편이 청색편이 성분",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),
    changed:(S,k)=>{ if(k==="nm"){ const i=HL.findIndex(([w])=>Math.abs(w-S.nm)<=2.5); if(i>=0) S.fd|=1<<i; } },
    acts:Object.fromEntries(EL.map((_,i)=>["e"+i,tog(i)])),
    goals:[["프리즘이 빛을 가르면",0],["어두운 줄이 있는 무늬",1],["원소마다 정해진 줄",2],["별의 성분 알아내기",3],["줄이 옮겨지면 움직임",4],["줄무늬에서 읽는 것",5],["가 본 적 없는 별의 정체",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["빛",LT[S.lt][0]],["띠에 생긴 것",S.lt?"한 줄":"모든 색",1]];
      if(s===1) return [["가리키는 파장",S.nm+" nm"],["찾은 줄",HL.filter((_,i)=>S.fd>>i&1).length+" / 4",1]];
      if(s===2) return [["원소",EL[E3[S.el]][0]],["줄의 수",EL[E3[S.el]][1].length+"개",1]];
      if(s===3){ const sel=EL.map((_,i)=>i).filter(i=>S.sel>>i&1); return [["고른 원소",sel.length+"개"],["별에서 찾음",sel.filter(has).length+"개",1]]; }
      if(s===4){ const d=656.3*S.v/CK; return [["속도",sg(S.v)+" km/s"],["줄의 이동",(d<0?"−":"+")+Math.abs(d).toFixed(3)+" nm",1]]; }
      if(s===5) return [["읽는 곳",RD[S.rd][0]],["알아내는 것",RD[S.rd][1],1]];
      const m=MY[S.my]; return [["별",m.n],["온도","약 "+num(m.T)+" K",1],["속도",sg(vel(m.obs))+" km/s"]]; },
    steps:[
      {n:"프리즘",k:"직접 해보기",h:"프리즘이 빛을 색으로 갈라요",
       b:`<p>햇빛 같은 흰 빛은 여러 색이 섞인 빛이에요. <b>프리즘</b>을 지나면 색마다 꺾이는 정도가 달라서 무지개 띠로 갈라져요. 빛을 바꿔 가며 봐요.</p>`,
       c:S=>ctl(picks("어떤 빛을 비출까요?","lt",LT.map(x=>x[0]),S.lt))+`<p>${S.lt?`${LT[S.lt][0]}은 한 가지 색이라 갈라지지 않고 <b>한 줄</b>만 생겨요. ${S.lt===1?"가장 덜 꺾여서 띠의 오른쪽 끝에 닿아요.":S.lt===3?"더 많이 꺾여서 띠의 왼쪽에 닿아요.":"붉은색과 푸른색 사이에 닿아요."}`:"흰 빛 안에는 모든 색이 들어 있어서 <b>이어진 무지개 띠</b>가 생겨요."}</p>`,
       scene:S=>{ const c=LT[S.lt], W=S.lt?[c[2]]:[650,570,450], tones=S.lt?[S.lt===1?"bad":S.lt===2?"sun":"acc"]:["bad","sun","acc"], bx=u=>UN(u,380,700,330,100);
         return {B:[so("lamp",-300,60,42,{k:"star",c:c[1]}),glass("pr",-110,40,{k:"prism",pz:50}),glass("band",100,-110,{k:"band",md:S.lt?"em":"abs",ln:S.lt?[[c[2],5]]:[],bw:330,bh:50,tk:[400,500,600,700]})],L:[lab("l1",-300,100,"빛",{tone:"mute"}),lab("l2",-110,112,"프리즘",{tone:"mute"}),lab("l3",100,-170,"갈라진 빛",{tone:"sun"})],W:[wr([[-278,56],[-150,28]],"sun thick"),...W.map((nm,i)=>wr([[-70,18],[bx(nm),-84]],tones[i],{over:1}))],V:[sp(-340,-190),sp(290,140)]}; }},
      {n:"어두운 줄",k:"직접 해보기",h:"무지개 띠에 어두운 줄이 박혀 있어요",
       b:`<p>별빛을 프리즘으로 펼치면 무지개에 <b>어두운 줄</b>이 박혀 있어요. 별 바깥의 차가운 가스가 특정한 색만 삼킨 흔적이에요. 슬라이더로 줄을 찾아봐요.</p>`,
       c:S=>{ const i=HL.findIndex(([w])=>Math.abs(w-S.nm)<=2.5); return ctl(range("가리키는 파장","nm",S.nm,380,700,1,S.nm+" nm","보라","빨강"))+`<p>${i>=0?`<b>${HL[i][0]} nm</b>에 어두운 줄이 있어요. 수소가 삼킨 빛이에요.`:"이곳에는 줄이 없어요. 줄이 보일 때까지 움직여 보세요."} 수소의 줄은 모두 4개예요.</p>`; },
       legend:"별 하나의 줄무늬를 단순하게 그렸어요. 줄 이름은 수소의 α β γ δ예요.",
       scene:S=>{ const u=nm=>UN(nm,380,700,520,0); return {B:[glass("band",0,0,{k:"band",md:"abs",ln:HL.map(h=>h[0]),bw:520,bh:56,tk:[400,450,500,550,600,650,700],mk:S.nm})],L:[lab("lk",u(S.nm),70,S.nm+" nm",{tone:"sun"}),lab("lb",0,-110,"별빛의 줄무늬",{tone:"mute"}),...HL.map(([w,g],i)=>S.fd>>i&1?lab("f"+i,u(w),-82,g,{tone:"ok"}):null).filter(Boolean)],V:[sp(-290,-130),sp(290,100)]}; }},
      {n:"원소의 지문",k:"직접 해보기",h:"원소마다 줄의 자리가 정해져 있어요",
       b:`<p>원소마다 내는 빛깔이 정해져 있어서 줄무늬가 <b>원소의 지문</b>이 돼요. 뜨거운 가스는 밝은 줄, 차가운 가스는 같은 자리에 어두운 줄을 만들어요.</p>`,
       c:S=>{ const e=EL[E3[S.el]]; return ctl(picks("원소","el",E3.map(i=>EL[i][0]),S.el)+picks("어떤 줄?","ms",["밝은 줄 (뜨거운 가스)","어두운 줄 (차가운 가스)"],S.ms))+`<p><b>${e[0]}</b>의 줄은 ${e[1].join(", ")} nm예요. ${S.ms?"흰 빛에서 같은 자리가 빠졌어요.":"뜨거운 가스는 이 빛만 내요."}</p>`; },
       r:`전자가 에너지 층 사이를 오갈 때 정해진 색만 내고 삼켜요. 자세한 원리는 quantum 앱에서 배워요.`,
       scene:S=>{ const e=EL[E3[S.el]], u=nm=>UN(nm,380,700,520,0); return {B:[glass("tube",0,92,{k:"tube",tw:170,c:e[2],on:S.ms?0.08:1}),...(S.ms?[so("lamp",-190,92,34,{k:"star"})]:[]),glass("band",0,-30,{k:"band",md:S.ms?"abs":"em",ln:e[1],bw:520,bh:54,wd:1.6,tk:[400,450,500,550,600,650,700]})],L:[lab("lt",0,132,`${e[0]} 가스`,{tone:"sun"}),...(S.ms?[lab("ll",-190,126,"흰 빛",{tone:"mute"})]:[]),lab("lb",0,-100,S.ms?"어두운 줄":"밝은 줄",{tone:"mute"})],W:S.ms?[wr([[-170,92],[-100,92]],"sun",{arrow:1})]:[],V:[sp(-290,-110),sp(290,150)]}; }},
      {n:"성분 찾기",k:"직접 해보기",h:"별의 줄무늬에 원소의 지문을 올려요",
       b:`<p>별의 줄무늬 위에 원소의 지문을 올려 보면 어떤 원소가 있는지 알 수 있어요. 줄 하나만 겹치면 우연일 수 있으니 <b>여러 줄이 함께</b> 맞아야 해요.</p>`,
       c:S=>{ const sel=EL.map((_,i)=>i).filter(i=>S.sel>>i&1); return ctl(`<div class="lb">원소를 골라 올려 봐요</div><div class="picks">${EL.map((e,i)=>`<button type="button" data-act="e${i}" aria-pressed="${!!(S.sel>>i&1)}">${e[0]}</button>`).join("")}</div>`)+`<p>${sel.length?sel.map(i=>`${EL[i][0]} ${has(i)?"✓ 줄이 모두 맞아요":"✗ 맞지 않아요"}`).join(" · "):"원소를 눌러 지문을 올려 보세요."}</p>`; },
       r:`헬륨은 1868년 태양 빛에서 먼저 찾았어요. 이름은 태양의 신 헬리오스에서 땄어요.`,
       legend:"태양과 비슷한 별의 줄무늬를 단순하게 그렸어요.",
       scene:S=>{ const sel=EL.map((_,i)=>i).filter(i=>S.sel>>i&1), g=sel.flatMap(i=>EL[i][1]); return {B:[glass("band",0,0,{k:"band",md:"abs",ln:STX,bw:520,bh:56,tk:[400,450,500,550,600,650,700],gh:g})],L:[lab("lb",0,-110,"별의 줄무늬",{tone:"mute"}),...(sel.length?[lab("lg",0,70,"고른 원소의 줄 (노란 막대)",{tone:"sun"})]:[])],V:[sp(-290,-130),sp(290,100)]}; }},
      {n:"도플러",k:"직접 해보기",h:"줄이 옮겨지면 움직임을 알아요",legend:SIM+" 줄 이동은 수소 α(656.3 nm)를 확대해서 보여 줘요.",
       b:`<p>움직이는 별의 빛은 파장이 달라져요. 멀어지면 파장이 길어져 줄이 붉은 쪽으로, 다가오면 짧아져 푸른 쪽으로 옮겨요. 이것이 <b>도플러 효과</b>예요.</p>`,
       c:S=>{ const d=656.3*S.v/CK; return ctl(range("별의 속도","v",S.v,-300,300,10,sg(S.v)+" km/s","다가옴","멀어짐"))+`<p>656.3 × ${S.v} ÷ 299,792 = <b>${(d<0?"−":"+")+Math.abs(d).toFixed(3)} nm</b>. ${S.v>0?"줄이 붉은 쪽으로 옮겨서 멀어지는 별이에요.":S.v<0?"줄이 푸른 쪽으로 옮겨서 다가오는 별이에요.":"줄이 제자리에 있어요."}</p>`; },
       r:`줄의 이동으로는 우리를 향한 방향의 속도만 알 수 있어요. 옆으로 움직이는 속도는 이 방법으로 몰라요.`,
       scene:S=>{ const d=656.3*S.v/CK, k=Math.abs(S.v)/300*70, dir=S.v>0?-1:1; return {B:[so("star",-250,20,56,{k:"star",c:bb(5800)}),so("earth",335,0,40,{k:"earth"}),glass("band",60,0,{k:"band",md:"abs",ln:[[656.3+d,.05]],bw:440,bh:54,lo:655,hi:657.6,tk:[655.5,656,656.5,657],gh:[656.3]})],L:[lab("l1",-250,-30,"별",{tone:"mute"}),lab("l2",335,-40,"지구",{tone:"mute"}),lab("l3",60,-88,"노란 막대는 제자리일 때의 자리(656.3 nm)",{tone:"mute"}),lab("l4",-250,-70,S.v>0?"멀어져요":S.v<0?"다가와요":"제자리",{tone:S.v?"sun":"mute"})],W:S.v?[wr([[-250,-50],[-250+dir*k,-50]],"sun",{arrow:1})]:[],V:[sp(-310,-120),sp(380,90)]}; }},
      {n:"읽는 법",k:"직접 해보기",h:"별빛 하나에서 여러 가지를 읽어요",legend:"줄의 이동 폭은 크게 키워 그렸어요. 실제로는 훨씬 작아요.",
       b:`<p>별빛 하나를 쪼개면 여러 가지가 보여요. 눌러서 줄무늬의 어디를 보면 무엇을 알 수 있는지 확인해 봐요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","rd",RD.map(x=>x[0]),S.rd))+`<p>${RD[S.rd][2]}</p>`,
       scene:S=>{ const u=nm=>UN(nm,380,700,480,30), r=S.rd, lines=r===3?STX.map(w=>[w,3]):STX, o={k:"band",md:"abs",ln:lines,bw:480,bh:54,tk:[400,450,500,550,600,650,700]};
         if(r===0){ o.cv=curve(5800); o.mk=500; } if(r===2){ o.sh=8; o.gh=STX; o.gc="#ffffff"; }
         const L=[lab("ls",-300,-40,"별",{tone:"mute"})];
         if(r===0) L.push(lab("l0",u(500),96,"가장 센 빛: 약 500 nm",{tone:"sun"}));
         if(r===1) L.push(lab("a",u(395),50,"칼슘",{tone:"sun"}),lab("b",u(486),50,"수소",{tone:"sun"}),lab("c",u(517),-86,"마그네슘",{tone:"sun"}),lab("d",u(589),50,"나트륨",{tone:"sun"}));
         if(r===2) L.push(lab("l2",30,56,"줄이 모두 같은 쪽으로 옮겨졌어요",{tone:"sun"}));
         if(r===3) L.push(lab("l3",30,56,"줄이 넓게 퍼졌어요",{tone:"sun"}));
         return {B:[so("star",-300,0,46,{k:"star",c:bb(5800)}),glass("band",30,0,o)],L,V:[sp(-340,-120),sp(280,120)]}; }},
      {n:"정체 맞히기",k:"직접 해보기",h:"가 본 적 없는 별의 정체를 맞혀요",legend:"세 별은 설명을 위해 만든 예시예요.",
       b:`<p>이제 가 본 적 없는 별을 읽어 봐요. 줄의 종류, 줄의 이동, 가장 센 빛깔을 함께 읽으면 성분과 온도와 움직임이 나와요. 별을 골라 봐요.</p>`,
       c:S=>{ const m=MY[S.my], v=vel(m.obs); return ctl(picks("별","my",MY.map(x=>x.n),S.my))+`<p>${m.kind} 수소 α가 ${m.obs} nm라서 속도는 <b>${sg(v)} km/s</b>예요. 가장 센 빛은 ${num(2898000/m.T)} nm예요.</p>`; },
       scene:S=>{ const m=MY[S.my], u=nm=>UN(nm,380,700,480,30); return {B:[so("star",-300,0,50,{k:"star",c:bb(m.T)}),glass("band",30,0,{k:"band",md:"abs",ln:m.ln,bw:480,bh:54,tk:[400,450,500,550,600,650,700],gh:[656.3]})],L:[lab("ls",-300,-42,`${m.n} (약 ${num(m.T)} K)`,{tone:"sun"}),lab("lb",30,-100,"줄무늬",{tone:"mute"}),lab("lh",u(656.3),72,"수소 α",{tone:"mute"})],V:[sp(-340,-120),sp(280,100)]}; }}
    ]};
})();

const STARTEMP=(()=>{
  const {sp,so,lab,wr,bb,planck}=SKY.K;
  const glass=(id,u,v,o)=>{ const p=sp(u,v); return part("cosmos1Glass",id,p[0],p[1],{z:p[2]-6,w:24,d:24,h:12,...o}); };
  const TS=5800; // 태양 표면 온도(K)
  const kf=T=>num(Math.round(T/100)*100)+" K";
  const IRON=[[800,"아직 눈에 보이는 빛이 안 나와요. 만지면 델 만큼 뜨겁지만 어두운 쇠예요."],[1000,"어두운 붉은빛이 돌기 시작해요."],[1200,"붉게 달아올라요."],[1500,"주황색으로 변해요."],[1800,"노란빛이 섞여요."],[9e9,"노랗고 하얀빛에 가까워져요."]];
  const ST=[["베텔게우스",3600,"주황빛"],["태양",5800,"노란 하양"],["시리우스",9900,"하양"],["리겔",12000,"푸른 하양"],["스피카",22000,"파란 하양"]];
  // 분류: 글자, 시작 온도, 빛깔, 그림에 쓰는 대표 온도
  const CL=[["O",30000,"푸른 빛",35000],["B",10000,"푸른 하양",18000],["A",7500,"하양",8800],["F",6000,"노란 하양",6700],["G",5200,"노랑",5600],["K",3700,"주황",4400],["M",2400,"붉은 주황",3000]];
  const clsOf=T=>CL.findIndex(c=>T>=c[1])<0?6:CL.findIndex(c=>T>=c[1]);
  const lum=(R,T)=>R*R*Math.pow(T/TS,4);
  const fL=L=>L>=100?num(L):L>=10?L.toFixed(0):L>=1?L.toFixed(1):L.toFixed(2);
  const ratio=T=>planck(440,T)/planck(550,T);
  const HR=[["프록시마",3042,.154],["태양",5800,1],["베가",9600,2.4],["시리우스 B",25200,.0084],["알데바란",3900,44.2],["리겔",12100,78.9]];
  const hu=T=>-240+(Math.log10(30000)-Math.log10(T))/(Math.log10(30000)-Math.log10(2500))*480, hv=L=>-110+(Math.log10(L)+3)/9*230;
  const lam=T=>2898000/T;
  const start=()=>({fe:1200,sr:1,tb:6000,ct:3.76,rr:1,tt:5800,wt:5800,hr:1});
  const colorName=nm=>nm<450?"보랏빛":nm<495?"파란빛":nm<570?"초록빛":nm<590?"노란빛":nm<620?"주황빛":"붉은빛";
  return {id:"startemp",title:"색은 온도예요",sub:"별의 빛깔을 보면 표면이 얼마나 뜨거운지 알 수 있어요.",legend:"별과 거리의 크기는 줄여 그렸어요.",key:"별 색 표면 온도 켈빈 파란 별 붉은 별 태양 G형 스테판 볼츠만 빈의 법칙 HR도",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["뜨거운 쇠의 빛깔",0],["별 색과 표면 온도",1],["파랑과 초록의 비율",2],["태양은 어느 쪽",3],["크기와 온도로 밝기 계산",4],["가장 센 빛의 색",5],["밝기와 색을 한 장에",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["온도",num(S.fe)+" K"],["섭씨",num(S.fe-273)+"°C",1]];
      if(s===1) return [["별",ST[S.sr][0]],["표면 온도","약 "+num(ST[S.sr][1])+" K",1]];
      if(s===2) return [["온도",kf(S.tb)],["파랑 ÷ 초록",ratio(S.tb).toFixed(2),1]];
      if(s===3){ const T=Math.round(10**S.ct/100)*100, c=CL[clsOf(T)]; return [["온도",kf(T)],["분류",c[0]+"형",1]]; }
      if(s===4){ const L=lum(S.rr,S.tt); return [["크기",S.rr.toFixed(1)+"배"],["밝기","태양의 "+fL(L)+"배",1]]; }
      if(s===5) return [["온도",kf(S.wt)],["가장 센 빛",num(Math.round(lam(S.wt)))+" nm",1]];
      const h=HR[S.hr]; return [["별",h[0]],["밝기","태양의 "+fL(lum(h[2],h[1]))+"배",1]]; },
    steps:[
      {n:"달군 쇠",k:"직접 해보기",h:"뜨거운 쇠는 빨강에서 하양으로 변해요",legend:SIM,
       b:`<p>대장간에서 쇠를 달구면 처음엔 붉고, 더 뜨거워지면 주황, 노랑, 하양으로 변해요. 뜨거울수록 <b>빛깔이 파란 쪽</b>으로 가요. 온도를 올려 봐요.</p>`,
       c:S=>ctl(range("쇠의 온도","fe",S.fe,600,2200,50,num(S.fe)+" K","600 K","2,200 K"))+`<p>${IRON.find(r=>S.fe<r[0])[1]} 섭씨로는 약 ${num(S.fe-273)}도예요.</p>`,
       r:`이렇게 온도 때문에 나오는 빛을 열복사라고 해요. 별빛도 같은 원리예요. 켈빈(K)은 섭씨에 273을 더한 눈금이에요.`,
       scene:S=>{ const rod=part("cosmos1Orb","rod",-40,0,{k:"rod",c:bb(S.fe),w:230,d:46,h:34}), th=part("bar","th",200,0,{w:46,d:46,h:8+(S.fe-600)/1600*150,m:"bad",grow:1}); return {B:[rod,th],L:[above(rod,"달군 쇠막대",{tone:"sun"}),under(th,num(S.fe)+" K",{tone:"mute"})],V:[[-190,-60,0],[250,60,170]]}; }},
      {n:"별 색",k:"직접 해보기",h:"별의 색이 표면 온도를 알려 줘요",legend:"별의 크기는 같게 줄여 그렸어요. 온도는 어림값이에요.",
       b:`<p>별도 달군 쇠와 같아요. 표면이 차가우면 <b>붉은 쪽</b>, 뜨거우면 <b>푸른 쪽</b>으로 빛나요. 밤하늘의 이름난 별 다섯을 골라 비교해 봐요.</p>`,
       c:S=>{ const s=ST[S.sr]; return ctl(picks("별","sr",ST.map(x=>x[0]),S.sr))+`<p><b>${s[0]}</b>은 ${s[2]}이고 표면이 약 ${num(s[1])} K예요. ${S.sr===0?"차가운 별이라 주황빛이에요.":S.sr===1?"우리 태양이에요.":S.sr<4?"태양보다 훨씬 뜨거운 별이에요.":"가장 뜨거운 별이라 파란 하양으로 빛나요."}</p>`; },
       scene:S=>{ const B=[], L=[]; ST.forEach(([n,T],i)=>{ const u=-260+i*130, on=i===S.sr; B.push(so("s"+i,u,70,on?64:44,{k:"star",c:bb(T)})); const h=T/22000*100, p=sp(u,-100); B.push(part("bar","b"+i,p[0],p[1],{z:p[2],w:36,d:36,h:Math.max(6,h),m:on?"sun":"navy",grow:1})); L.push(lab("n"+i,u,on?126:112,n,{tone:on?"sun":"mute"}),lab("t"+i,u,-114,num(T)+" K",{tone:on?"sun":"mute"})); }); return {B,L,V:[sp(-320,-140),sp(320,150)]}; }},
      {n:"파랑 대 초록",k:"직접 해보기",h:"파란 빛과 초록 빛의 세기를 견줘요",legend:SIM+" 별을 완전한 열복사체로 보았어요.",
       b:`<p>별빛을 파란 거름종이와 초록 거름종이로 따로 재어 <b>파란 빛 ÷ 초록 빛</b>을 구하면 온도계가 돼요. 뜨거울수록 파란 쪽이 세져요.</p>`,
       c:S=>{ const R=ratio(S.tb); return ctl(range("별의 온도","tb",S.tb,3000,30000,500,kf(S.tb),"3,000 K","30,000 K"))+`<p>파란 빛 ÷ 초록 빛 = <b>${R.toFixed(2)}</b>. ${R>1.03?"파란 쪽이 더 세요. 뜨거운 별이에요.":R<.97?"초록 쪽이 더 세요. 차가운 별이에요.":"둘이 거의 같아요. 태양쯤이에요."}</p>`; },
       r:`가스레인지의 파란 불꽃이 주황 불꽃보다 더 뜨거운 것과 같아요. 붉으면 뜨겁다는 느낌과 반대라서 헷갈리기 쉬워요.`,
       scene:S=>{ const R=ratio(S.tb), hb=150*Math.min(1,R), hg=150*Math.min(1,1/R), p=sp(30,-90), q=sp(150,-90), b=part("bar","bb",p[0],p[1],{z:p[2],w:60,d:60,h:Math.max(6,hb),m:"acc",grow:1}), g=part("bar","bg",q[0],q[1],{z:q[2],w:60,d:60,h:Math.max(6,hg),m:"green",grow:1}); return {B:[so("star",-210,0,90,{k:"star",c:bb(S.tb)}),b,g],L:[lab("l1",-210,-70,"별",{tone:"mute"}),above(b,"파란 빛",{tone:"mute"}),above(g,"초록 빛",{tone:"mute"}),lab("l2",90,-150,`파랑 ÷ 초록 = ${R.toFixed(2)}`,{tone:"sun"})],V:[sp(-290,-170),sp(250,130)]}; }},
      {n:"태양의 자리",k:"직접 해보기",h:"태양은 어느 쪽 별일까요?",legend:"별의 크기는 같게 줄여 그렸어요. 경계 온도는 어림값이에요.",
       b:`<p>별을 표면 온도로 <b>O B A F G K M</b> 일곱 갈래로 나눠요. 왼쪽이 뜨겁고 파란 별, 오른쪽이 차갑고 붉은 별이에요. 온도를 움직여 어느 갈래인지 봐요.</p>`,
       c:S=>{ const T=Math.round(10**S.ct/100)*100, c=CL[clsOf(T)]; return ctl(range("표면 온도","ct",S.ct,3.38,4.6,.01,kf(T),"2,400 K","40,000 K"))+`<p>${kf(T)}은 <b>${c[0]}형</b>이고 ${c[2]}이에요. ${c[0]==="G"?"태양(약 5,800 K)이 이 갈래예요.":"태양은 G형이에요."}</p>`; },
       r:`순서는 “Oh, Be A Fine Girl, Kiss Me”처럼 영어 머리글자를 따서 외우곤 해요.`,
       scene:S=>{ const T=Math.round(10**S.ct/100)*100, k=clsOf(T), B=[], L=[]; CL.forEach((c,i)=>{ const u=-270+i*90, on=i===k; B.push(so("c"+i,u,0,on?72:46,{k:"star",c:bb(c[3])})); L.push(lab("n"+i,u,on?58:46,c[0],{tone:on?"sun":"mute"})); }); L.push(lab("ls",-270+4*90,-56,"태양 (약 5,800 K)",{tone:"mute"})); return {B,L,W:[wr([[-300,-90],[300,-90]],"solid",{arrow:1})],V:[sp(-330,-100),sp(320,90)]}; }},
      {n:"밝기 계산",k:"직접 해보기",h:"같은 크기여도 뜨거우면 훨씬 밝아요",legend:SIM+" 막대는 밝기를 10배마다 같은 칸으로 줄여 그렸어요.",
       b:`<p>별이 내는 빛의 양은 <b>크기(표면적)</b>와 <b>온도의 네제곱</b>에 비례해요. 같은 크기여도 온도가 2배면 밝기는 16배예요. 직접 바꿔 봐요.</p>`,
       c:S=>{ const L=lum(S.rr,S.tt); return ctl(range("크기 (태양의 몇 배)","rr",S.rr,.5,3,.1,S.rr.toFixed(1)+"배","0.5배","3배")+range("표면 온도","tt",S.tt,3000,12000,100,kf(S.tt),"3,000 K","12,000 K"))+`<p>${S.rr.toFixed(1)}² × (${num(S.tt)} ÷ 5,800)⁴ = <b>태양의 ${fL(L)}배</b>예요.</p>`; },
       r:`크기가 2배면 밝기는 4배, 온도가 2배면 16배예요. 그래서 온도가 조금만 달라도 밝기가 크게 달라져요.`,
       scene:S=>{ const L=lum(S.rr,S.tt), hh=l=>Math.max(6,70+40*Math.log10(l)), p=sp(110,-100), q=sp(210,-100), b1=part("bar","b1",p[0],p[1],{z:p[2],w:46,d:46,h:hh(1),m:"sun",grow:1}), b2=part("bar","b2",q[0],q[1],{z:q[2],w:46,d:46,h:hh(L),m:"acc",grow:1}); return {B:[so("sun",-250,10,60,{k:"star",c:bb(TS)}),so("star",-90,10,40+22*S.rr,{k:"star",c:bb(S.tt)}),b1,b2],L:[lab("l1",-250,-50,"태양",{tone:"mute"}),lab("l2",-90,-30-11*S.rr,"이 별",{tone:"mute"}),under(b1,"태양 1배",{tone:"mute"}),above(b2,`이 별 ${fL(L)}배`,{tone:"sun"})],V:[sp(-310,-150),sp(270,150)]}; }},
      {n:"가장 센 빛",k:"직접 해보기",h:"가장 센 빛의 색은 온도가 정해요",legend:SIM+" 곡선은 별을 완전한 열복사체로 보고 그렸어요.",
       b:`<p>뜨거울수록 가장 센 빛의 색이 파란 쪽으로 가요. 가장 센 빛의 파장은 <b>2,898,000 ÷ 온도(K)</b> nm예요. 온도를 바꿔 곡선의 꼭대기가 어떻게 움직이는지 봐요.</p>`,
       c:S=>{ const l=lam(S.wt); return ctl(range("표면 온도","wt",S.wt,3000,12000,100,kf(S.wt),"3,000 K","12,000 K"))+`<p>2,898,000 ÷ ${num(S.wt)} = <b>${num(Math.round(l))} nm</b>. ${l<380?"눈에 안 보이는 자외선이에요.":l>700?"눈에 안 보이는 적외선이에요. 차가운 별의 가장 센 빛은 사람 눈 밖에 있어요.":`눈에 보이는 ${colorName(l)}이에요.`}</p>`; },
       r:`태양의 가장 센 빛은 500 nm쯤이지만 모든 색이 고루 섞여 있어서 사람 눈에는 거의 흰빛이에요.`,
       scene:S=>{ const l=lam(S.wt), nm=seq(101,i=>200+i*10), y=nm.map(w=>planck(w,S.wt)), m=Math.max(...y), X=w=>-250+(w-200)*.5, pk=Math.min(1200,Math.max(200,l));
         return {B:[glass("band",-80,-112,{k:"band",md:"abs",ln:[],bw:160,bh:18,lo:380,hi:700})],L:[lab("lp",X(pk),122,`${num(Math.round(l))} nm`,{tone:"sun"}),lab("u1",-205,-158,"자외선",{tone:"mute"}),lab("u2",-80,-158,"가시광선",{tone:"mute"}),lab("u3",100,-158,"적외선",{tone:"mute"})],W:[wr(nm.map((w,i)=>[X(w),-70+y[i]/m*150]),"acc"),wr([[-250,-70],[255,-70]],"solid",{arrow:1}),wr([[X(pk),-70],[X(pk),82]],"sun thick")],V:[sp(-290,-180),sp(280,140)]}; }},
      {n:"별 도표",k:"직접 해보기",h:"밝기와 색을 한 장에 그려요",legend:SIM+" 별 크기와 온도는 어림값이에요. 밝기는 크기와 온도로 계산했어요.",
       b:`<p>별 하나를 점 하나로 찍으면 <b>온도(색)</b>와 <b>밝기</b>가 한 장에 담겨요. 왼쪽일수록 뜨겁고 위쪽일수록 밝아요. 별을 골라 자리를 확인해 봐요.</p>`,
       c:S=>{ const h=HR[S.hr], L=lum(h[2],h[1]); return ctl(picks("별","hr",HR.map(x=>x[0]),S.hr))+`<p><b>${h[0]}</b>: 약 ${num(h[1])} K, 태양의 ${fL(L)}배 밝기예요. 크기는 태양의 약 ${h[2]<1?h[2].toFixed(3):h[2]<10?h[2].toFixed(1):Math.round(h[2])}배라서 이 자리에 와요.</p>`; },
       r:`같은 온도라면 위쪽 별이 더 커요. 이런 그림을 HR도라고 불러요. 뒤에서 별의 일생을 이 그림 위에서 따라가요.`,
       scene:S=>{ const B=HR.map(([n,T,R],i)=>so("h"+i,hu(T),hv(lum(R,T)),i===S.hr?44:28,{k:"star",c:bb(T)})); return {B,L:[...HR.map(([n,T,R],i)=>lab("n"+i,hu(T),hv(lum(R,T))+(i===S.hr?44:34),n,{tone:i===S.hr?"sun":"mute"})),lab("lh",-190,-146,"← 뜨거워요",{tone:"mute"}),lab("lc",190,-146,"차가워요 →",{tone:"mute"}),lab("lb",-250,150,"↑ 더 밝아요",{tone:"mute"})],W:[wr([[-260,-125],[260,-125]],"solid",{arrow:1}),wr([[-262,-125],[-262,135]],"solid",{arrow:1})],V:[sp(-310,-170),sp(310,165)]}; }}
    ]};
})();
