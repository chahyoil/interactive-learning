"use strict";
/* ═════════ 4장 틈과 움직임과 지진파 ═════════ */

/* ───────── 새 부품 셋: 그림판, 스크린, 지구 단면 ───────── */
// 그림판: sh에 적은 모양을 윗면(u,v)에 차례로 그려요
ART.wave4Tank=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT[o.m||"white"]);
  const at=(pts,c,wd,op=1,dash="")=>line(pts.map(q=>[q[0],q[1],h]),c,wd,`opacity="${op}"${dash?` stroke-dasharray="${dash}"`:""}`);
  for(const [k,...a] of o.sh||[]){
    if(k==="l") s+=at(...a);
    else if(k==="r") s+=onT(a[0],a[1],a[2],a[3],h,a[4],`class="n" opacity="${a[5]??1}"`);
    else if(k==="d") s+=disc(a[0],a[1],h,a[2],a[3],`class="n" opacity="${a[4]??1}"`);
    else if(k==="t") s+=word(a[0],"T",a[1],a[2],h,a[3],a[4]);
    else if(k==="amb"){ const [u,v]=a; s+=disc(u,v,h,34,"rgba(10,20,40,.18)",NOL)+cube(u-30,v-13,h+6,44,26,26,MAT.white)+cube(u+14,v-13,h+6,18,26,18,MAT.white)+onF(u-30,h+15,62,6,v+13,"#d94b3d")+onF(u+17,h+16,12,7,v+13,"#35445f")+cube(u-8,v-6,h+32,14,12,6,MAT.bad)+cube(u-24,v+7,h,11,8,9,MAT.navy)+cube(u+12,v+7,h,11,8,9,MAT.navy); }
    else if(k==="jet"){ const [u,v]=a, z=h+10, q=(pts,c)=>pg(pts.map(p=>[u+p[0],v+p[1],z+(p[2]||0)]),c); s+=disc(u,v,h,22,"rgba(10,20,40,.18)",NOL)+q([[-4,-6],[-24,-40],[-12,-40],[12,-4]],"#93a3b6")+q([[34,0],[18,-7],[-30,-6],[-34,0],[-30,6],[18,7]],"#e6ecf3")+q([[-4,6],[-24,40],[-12,40],[12,4]],"#b7c3d1")+q([[-30,0],[-36,0,22],[-24,0,22],[-14,0]],"var(--bad)"); }
    else if(k==="boat"){ const [u,v]=a, q=(z,c)=>pg([[u+32,v],[u+10,v-15],[u-28,v-13],[u-28,v+13],[u+10,v+15]].map(p=>[p[0],p[1],z]),c); s+=q(h+3,"#8a2d1f")+q(h+14,"#e08573")+cube(u-18,v-7,h+14,22,14,14,MAT.white); }
  }
  return s;
};
SIZE.wave4Tank=[520,320,14];
// 스크린: 앞면에 빛줄기(bars: [가운데 0~1, 너비 0~1, 색, 진하기]), 밝기 곡선(curve), 표시(marks: [위치, 색])
ART.wave4Screen=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.steel)+onF(5,6,w-10,h-12,d,"#111729",'class="k"'); const X=f=>5+f*(w-10);
  for(const [f,bw,c,op] of o.bars||[]) if(op>.01) s+=onF(X(f)-bw*(w-10)/2,8,bw*(w-10),h-16,d,c,`class="n" opacity="${op.toFixed(2)}"`);
  if(o.curve) s+=line(o.curve.map((v,i)=>[X(i/(o.curve.length-1)),d,10+v*(h-24)]),"#fff",1.8);
  for(const [f,c] of o.marks||[]) if(f>=0&&f<=1) s+=line([[X(f),d,8],[X(f),d,h-8]],c,3,'stroke-dasharray="6 5"');
  return s;
};
SIZE.wave4Screen=[500,20,110];
// 지구 단면(개략도). rays: [[[각도°, 반지름 0~1],…], 색, 점선], dots: [[각도°, 색]], hl: 강조할 층 1~3
ART.wave4Earth=(w,d,h,o)=>{
  const R=h*.5, [cx,cy]=P(w/2,d/2,h*.5), q=v=>v.toFixed(1), XY=([a,r])=>[cx+Math.sin(a*Math.PI/180)*r*R, cy-Math.cos(a*Math.PI/180)*r*R];
  const circ=(r,fill)=>`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r*R)}" style="fill:${fill}"/>`;
  let s=circ(1,"#8a6a4a")+circ(.97,o.hl===1?"#f2a65a":"#d9895a")+circ(.545,o.hl===2?"#ffd84d":"#f0b846")+circ(.19,o.hl===3?"#fffbe0":"#f8e39a");
  for(const [pts,c,dash] of o.rays||[]) s+=`<path class="i" d="M${pts.map(p=>XY(p).map(q).join(" ")).join("L")}" style="fill:none;stroke:${c};stroke-width:3.4${dash?";stroke-dasharray:7 6":""}"/>`;
  for(const [a,c] of o.dots||[]){ const [x,y]=XY([a,1]); s+=`<circle cx="${q(x)}" cy="${q(y)}" r="7" style="fill:${c}"/>`; }
  for(const [a,r] of o.stops||[]){ const [x,y]=XY([a,r]); s+=`<path class="i" d="M${q(x-6)} ${q(y-6)}l12 12M${q(x+6)} ${q(y-6)}l-12 12" style="stroke:#8a2d1f;stroke-width:4"/>`; }
  return s;
};
SIZE.wave4Earth=[170,170,300];

const [SLIT1,GRATING,DOPPLER2,SHOCK,SEISMICPS,EARTHLAYER]=(()=>{
  const PI=Math.PI, rad=a=>a*PI/180, deg=a=>a*180/PI, dg=a=>(a<.1?a.toPrecision(2):a.toFixed(1))+"°";
  const sinc2=b=>Math.abs(b)<1e-6?1:(Math.sin(b)/b)**2;
  const lcol=n=>n<430?"#8a4cf5":n<480?"#3b72ff":n<510?"#17c3d6":n<565?"#4fd23a":n<590?"#f2e22a":n<625?"#ff9d1c":"#ff3b30";
  const tank=(sh,o={})=>part("wave4Tank",o.id||"tk",0,0,{sh,...o});
  // 선분을 그림판 안쪽만 남겨요
  const clip=(pts,W,D)=>{ const out=[]; let cur=[]; for(const p of pts){ if(p[0]>=4&&p[0]<=W-4&&p[1]>=4&&p[1]<=D-4) cur.push(p); else { if(cur.length>1) out.push(cur); cur=[]; } } if(cur.length>1) out.push(cur); return out; };
  const ring=(cu,cv,r,W,D,c,wd,op,dash)=>clip(seq(73,i=>[cu+r*Math.cos(i/72*2*PI),cv+r*Math.sin(i/72*2*PI)]),W,D).map(p=>["l",p,c,wd,op,dash]);
  // 틈 → 스크린 그림: 스크린까지 180, 스크린 너비 500
  const LEN=180, SW=500, frac=a=>.5+LEN*Math.tan(a)/SW, angAt=f=>Math.atan((f-.5)*SW/LEN);
  const stripes=(I,c,n=125)=>seq(n,i=>[(i+.5)/n,1.15/n,c,I(angAt((i+.5)/n))]);
  const curveOf=I=>seq(201,i=>I(angAt(i/200)));
  const scr=(o)=>part("wave4Screen","scr",0,-120,o);
  const plate=(gaps,o={})=>part("wave4Screen","plate",0,60,{w:170,h:70,bars:gaps,...o});
  const laser=(c="bad")=>part("pack","laser",0,190,{w:46,d:80,h:34,m:c,text:""});
  const beam={p:[[0,148,30],[0,72,30]],tone:"sun"};
  const ray=(a,tone="sun")=>({p:[[0,50,30],[LEN*Math.tan(a),-108,30]],tone});
  const slitI=(a,l)=>th=>sinc2(PI*a*Math.sin(th)/l);

  /* ───────── 1. 틈을 지나면 퍼져요 ───────── */
  const slit=(()=>{
    const L=28, B=220, W=520, D=320;
    const pond=(ratio,t=0)=>{ const a=ratio*L, sh=[];
      for(let v=B+22-t%L; v<D-8; v+=L) if(v>B+6) sh.push(["l",[[60,v],[460,v]],"#fff",3,.9]);
      for(let r=t%L+6; r<215; r+=L){ for(let k=-17;k<17;k++){ const th=rad(k*5+2.5), op=Math.sqrt(sinc2(PI*ratio*Math.sin(th))); if(op<.06) continue;
            const pt=g=>[260+Math.sign(g)*a/2+r*Math.sin(g),B-r*Math.cos(g)]; for(const p of clip([pt(rad(k*5)),pt(rad(k*5+5))],W,D)) sh.push(["l",p,"#fff",3,op]); }
        sh.push(["l",[[260-a/2,B-r],[260+a/2,B-r]],"#fff",3,1]); }
      sh.push(["r",20,B-5,240-a/2,10,"#24304a"],["r",260+a/2,B-5,240-a/2,10,"#24304a"]); return sh; };
    const SOUND=[{t:"낮은 소리",f:"100 Hz",l:3.43},{t:"높은 소리",f:"3,000 Hz",l:343/3000},{t:"초록 빛",f:"550 nm",l:550e-9}];
    const COL=[["파랑",450],["초록",550],["빨강",650]];
    const opening=(S)=>{ const l=600, a=S.a3*1000, m=S.m+1, s=m*l/a; return {l,a,m,s,th:s<1?Math.asin(s):null}; };
    return {id:"single-slit",title:"틈을 지나면 퍼져요",sub:"좁은 틈을 지난 파동은 곧게만 가지 않고 옆으로 번져요.",legend:SIM,key:"회절 diffraction 단일 슬릿 조리개",
      init:()=>({step:0,t:0,gap:1,w:25,a3:3,m:0,ang:0,col:1,snd:0}), enter:S=>{ S.t=0; },
      acts:{run:S=>{ S.t+=3; if(S.t>=168){ S.t=0; return false; } }},
      goals:[["회절이 무엇인지",0],["틈과 파장의 크기",1],["어두운 곳의 각도",2],["파장과 퍼짐",4],["소리와 빛의 차이",5]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["틈 너비",["파장의 5배","파장만큼"][S.gap],0]];
        if(s===1){ const r=S.w/10; return [["틈 ÷ 파장",r.toFixed(1)+"배",0],["첫 어두운 방향",r>1?dg(deg(Math.asin(1/r))):"없어요",1]]; }
        if(s===2){ const o=opening(S); return [["틈 a",S.a3+" µm",0],["어두운 각도 θ",o.th===null?"없어요":dg(deg(o.th)),1]]; }
        if(s===3){ const th=rad(S.ang); return [["보는 각도",S.ang+"°",0],["밝기",pct(slitI(3000,600)(th)),1]]; }
        if(s===4){ const n=COL[S.col][1], th=Math.asin(n/2000); return [["파장",n+" nm",0],["가운데 밝은 폭",num(200*Math.tan(th))+" cm",1]]; }
        if(s===5){ const x=SOUND[S.snd], r=x.l/.9; return [["파장 ÷ 문 너비",r<.001?"아주 작아요":r.toFixed(2),0],["첫 어두운 방향",r<1?dg(deg(Math.asin(r))):"없어요",1]]; }
        return [["구멍이 작을수록","더 번져요",1]]; },
      steps:[
        {n:"돌아가요",k:"직접 해보기",h:"파동은 구석으로 돌아가요",
         b:`<p>방파제 틈으로 들어온 물결은 벽 뒤쪽까지 번져요. 파동이 가장자리를 돌아 퍼지는 일을 <b>회절</b>이라고 해요.</p>`,
         c:S=>ctl(picks("틈","gap",["넓은 틈","좁은 틈"],S.gap)+GAP+playBtn("run","물결 보내기",60))+`<p>${S.gap?"좁은 틈에서는 둥근 물결이 벽 뒤 구석까지 퍼져요.":"넓은 틈에서는 대부분 곧게 가고, 가장자리만 살짝 번져요."}</p>`,
         r:`파면의 진하기는 멀리서 잰 세기 모양을 본뜬 거예요. 틈 바로 앞은 더 복잡해요.`,
         scene:S=>{ const b=tank(pond(S.gap?1:5,S.t),{m:"teal"}); return {B:[b],L:[{id:"in",x:0,y:160,z:14,dy:30,text:"들어오는 물결",tone:"mute"},{id:"wl",x:-200,y:60,z:14,dy:-24,text:"벽 뒤",tone:"sun"}]}; }},
        {n:"틈 너비",k:"직접 해보기",h:"틈이 좁을수록 많이 퍼져요",
         b:`<p>퍼지는 정도는 틈 너비 자체보다 <b>파장과 견준 크기</b>가 정해요. 틈을 좁혔다 넓혔다 해 보세요.</p>`,
         c:S=>{ const r=S.w/10; return ctl(range("틈 너비","w",S.w,6,60,1,"파장의 "+r.toFixed(1)+"배","좁게","넓게"))+`<p>${r<=1?"틈이 파장보다 좁거나 같아서 어두운 방향 없이 넓게 퍼져요.":r<2.5?"가운데 물결 다발이 넓게 벌어져요.":"물결 다발이 앞쪽으로 모여요. 덜 퍼지는 거예요."}</p>`; },
         r:`틈이 파장보다 아주 작으면 거의 점에서 나온 둥근 파동처럼 퍼지지만, 지나가는 양은 적어져요.`,
         scene:S=>{ const r=S.w/10; return {B:[tank(pond(r),{m:"teal"})],L:[{id:"wl",x:0,y:60,z:14,dy:48,text:`틈 = 파장 × ${r.toFixed(1)}`,tone:"sun"}]}; }},
        {n:"어두운 곳",k:"직접 해보기",h:"어두운 곳의 각도를 계산해요",
         b:`<p>틈 여러 곳에서 온 파동이 서로 지워지는 방향이 있어요. 조건은 <b>a sinθ = mλ</b> (m = 1, 2, 3…)예요.</p>`,
         c:S=>{ const o=opening(S); return ctl(range("틈 너비 a","a3",S.a3,1,10,1,S.a3+" µm","1 µm","10 µm")+picks("몇 번째 어두운 곳","m",["1번째","2번째","3번째"],S.m))+`<p>sinθ = ${o.m} × 0.6 ÷ ${S.a3} = <b>${o.s.toFixed(2)}</b>. ${o.th===null?"1보다 커서 그런 방향은 없어요.":`그래서 θ는 <b>${dg(deg(o.th))}</b>예요.`}</p>`; },
         r:`λ는 600 nm(0.6 µm)인 빛이에요. 1 µm는 1,000분의 1 mm예요.`,
         scene:S=>{ const o=opening(S), I=slitI(o.a,o.l), s=scr({bars:stripes(I,"#ff9d1c"),marks:o.th===null?[]:[[frac(o.th),"#7cc4ff"],[frac(-o.th),"#7cc4ff"]]}), pl=plate([[.5,.02+S.a3*.014,"#fff",1]]); return {B:[s,pl,laser("sun")],L:[above(s,o.th===null?"어두운 방향 없음":`파란 점선: ±${dg(deg(o.th))}`,{tone:"sun"}),under(laser(),"빛")],W:[beam,...(o.th!==null&&o.th<rad(52)?[ray(o.th,"acc"),ray(-o.th,"acc")]:[])]}; }},
        {n:"밝기 무늬",k:"직접 해보기",h:"가운데가 가장 밝아요",
         b:`<p>스크린에는 가운데의 넓고 밝은 띠와, 양옆의 희미한 띠들이 번갈아 생겨요. 각도를 옮기며 밝기를 재 보세요.</p>`,
         c:S=>{ const I=slitI(3000,600)(rad(S.ang)); return ctl(range("보는 각도","ang",S.ang,0,45,1,S.ang+"°","가운데","옆으로"))+`<p>${S.ang===0?"가운데는 모든 파동이 거의 같이 도착해서 100%예요.":I<.002?"거의 깜깜해요. 서로 지워지는 곳이에요.":`가운데의 <b>${pct(I)}</b> 밝기예요.`}</p>`; },
         r:`틈 3 µm, 파장 600 nm인 경우예요. 첫 번째 옆 띠는 가운데의 5%쯤밖에 안 돼요.`,
         scene:S=>{ const I=slitI(3000,600), th=rad(S.ang), s=scr({h:140,bars:stripes(I,"#ff9d1c"),curve:curveOf(I),marks:[[frac(th),"#7cc4ff"]]}); return {B:[s,plate([[.5,.06,"#fff",1]]),laser("sun")],L:[above(s,"흰 선이 밝기",{tone:"mute"}),{id:"at",x:LEN*Math.tan(th),y:-108,z:0,dy:28,text:pct(I(th)),tone:"sun"}],W:[beam,ray(th)]}; }},
        {n:"파장 바꾸기",k:"직접 해보기",h:"파장이 길면 더 퍼져요",
         b:`<p>같은 틈(2 µm)에 색이 다른 빛을 보내요. 빨간빛은 파장이 길고 파란빛은 짧아요.</p>`,
         c:S=>{ const n=COL[S.col][1]; return ctl(picks("빛의 색","col",COL.map(c=>c[0]),S.col))+table(["색","첫 어두운 각도"],COL.map(([t,l],i)=>[i===S.col?`<b>${t} ${l} nm</b>`:`${t} ${l} nm`,dg(deg(Math.asin(l/2000)))])); },
         r:`가운데 밝은 폭은 1 m 떨어진 스크린에서 잰 값이에요.`,
         scene:S=>{ const n=COL[S.col][1], c=lcol(n), th=Math.asin(n/2000), s=scr({bars:stripes(slitI(2000,n),c),marks:[[frac(th),"#fff"],[frac(-th),"#fff"]]}); return {B:[s,plate([[.5,.045,c,1]]),laser(S.col===0?"acc":S.col===1?"green":"bad")],L:[above(s,`${COL[S.col][0]} 빛`,{tone:"sun"}),under(laser(),"빛")],W:[beam,ray(th),ray(-th)]}; }},
        {n:"소리와 빛",k:"직접 해보기",h:"소리는 왜 모퉁이를 돌까요?",
         b:`<p>너비 0.9 m인 문을 지나는 파동을 견줘요. 소리 파장은 cm에서 m 크기, 빛의 파장은 머리카락보다 훨씬 작아요.</p>`,
         c:S=>{ const x=SOUND[S.snd]; return ctl(picks("문을 지나는 것","snd",SOUND.map(s=>s.t),S.snd))+`<p>${[`파장이 3.43 m로 문보다 길어요. 문 뒤 <b>넓게</b> 퍼져서 옆에서도 들려요.`,`파장이 11 cm예요. 앞쪽에 더 모여서 낮은 소리보다 덜 돌아요.`,`파장이 문의 160만분의 1쯤이에요. 거의 <b>곧게</b> 가서 또렷한 그림자가 생겨요.`][S.snd]}</p>`; },
         r:`소리 속도는 343 m/s로 계산했어요. 실제 방에서는 벽에 튕긴 소리도 함께 들려요.`,
         scene:S=>{ const sh=pond([.3,2.5,6][S.snd],0); const B=[tank(sh,{m:S.snd===2?"card":"teal"}),part("person","p1",-190,-90,{z:14,m:"sun"})]; return {B,L:[above(B[1],["잘 들려요","작게 들려요","안 보여요"][S.snd],{tone:S.snd?"mute":"ok"}),{id:"src",x:0,y:160,z:14,dy:30,text:SOUND[S.snd].t+" "+SOUND[S.snd].f,tone:"sun"}]}; }},
        {n:"조리개",k:"개념",h:"카메라 구멍에서도 번져요",
         b:`<p>둥근 구멍을 지난 빛은 점이 아니라 작은 <b>동그란 얼룩</b>이 돼요. 조리개를 아주 좁히면 얼룩이 커져 사진이 흐려질 수 있어요.</p><p>렌즈 이야기는 optics 앱에서 이어 가요.</p>`,
         r:`초록빛이라면 얼룩 지름은 F2.8에서 약 4 µm, F16에서 약 21 µm예요.`,
         scene:()=>{ const spot=(id,x,r)=>part("wave4Tank",id,x,0,{w:200,d:200,m:"navy",sh:[["d",100,100,r*1.9,"#7cffa0",.12],["d",100,100,r*1.35,"#111729",1],["d",100,100,r,"#7cffa0",.95]]}); const a=spot("s1",-150,12), b=spot("s2",150,44); return {B:[a,b],L:[under(a,"F2.8: 작은 얼룩"),under(b,"F16: 큰 얼룩")]}; }}
      ]};
  })();

  /* ───────── 2. 회절 격자 ───────── */
  const grating=(()=>{
    const manyI=(N,dl)=>th=>{ const x=PI*dl*Math.sin(th), s=Math.sin(x); return Math.abs(s)<1e-6?1:(Math.sin(N*x)/(N*s))**2; };
    const slits=n=>seq(Math.min(n,20),i=>[.5+(i-(Math.min(n,20)-1)/2)*.045,.018,"#fff",1]);
    const lines=(list,width=.012)=>list.filter(([th])=>Math.abs(frac(th)-.5)<.49).flatMap(([th,c,op=1])=>[[frac(th),width,c,op]]);
    // 차수 m의 밝은 줄 각도. 없으면 null
    const order=(m,l,d)=>Math.abs(m*l/d)<1?Math.asin(m*l/d):null;
    const peaks=(l,d,c)=>[-2,-1,0,1,2].map(m=>order(m,l,d)).filter(a=>a!==null).map(a=>[a,c]);
    const rays=l=>l.map(([a])=>a).filter(a=>Math.abs(a)<rad(52)).map(a=>ray(a));
    const LPM=[100,300,600], DISC=[["CD",1600],["DVD",740]];
    const LAMP=[["수소",[434,486,656]],["나트륨",[589]],["흰빛",seq(31,i=>400+i*10)]];
    const TRUE=Math.asin(650/(1e6/600));
    const seen=S=>{ const d=DISC[S.disc][1], v=d*Math.sin(rad(S.view)); return [1,2,3].map(m=>({m,l:v/m})).filter(o=>o.l>=400&&o.l<=700); };
    const cname=n=>n<450?"보라":n<495?"파랑":n<570?"초록":n<590?"노랑":n<620?"주황":"빨강";
    return {id:"grating",title:"회절 격자와 색 가르기",sub:"촘촘한 틈 수백 개가 빛을 색깔별로 다른 방향에 보내요.",legend:SIM,key:"grating 분광 스펙트럼 CD 무지개 이중 슬릿",
      init:()=>({step:0,N:2,lpm:1,m:1,nm:550,disc:0,view:20,guess:300,lamp:0}),
      goals:[["틈이 많으면 또렷해져요",0],["밝은 줄의 방향",1],["색마다 다른 각도",2],["CD의 무지개",3],["간격 알아내기",4]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["틈 수",S.N+"개",0],["줄 폭(2개일 때 100%)",(2/S.N*100).toFixed(0)+"%",1]];
        if(s===1){ const a=order(S.m,550,1e6/LPM[S.lpm]); return [["틈 간격 d",(1000/LPM[S.lpm]).toFixed(2)+" µm",0],["줄의 각도",a===null?"없어요":dg(deg(a)),1]]; }
        if(s===2) return [["파장",S.nm+" nm",0],["1번째 줄 각도",dg(deg(order(1,S.nm,1e6/600))),1]];
        if(s===3){ const v=seen(S); return [["보는 각도",S.view+"°",0],["밝게 보이는 색",v.length?v.map(o=>cname(o.l)).join(", "):"거의 없어요",1]]; }
        if(s===4){ const a=order(1,650,1e6/S.guess); return [["관찰한 각도",dg(deg(TRUE)),0],["내 격자의 각도",dg(deg(a)),1]]; }
        if(s===5) return [["빛","±1번째 줄",0],["갈라진 색",["3가지","1가지","무지개"][S.lamp],1]];
        return [["틈","2개",0]]; },
      steps:[
        {n:"틈 늘리기",k:"직접 해보기",h:"틈이 많을수록 줄이 또렷해요",
         b:`<p>같은 간격의 틈을 여러 개 낸 판을 <b>회절 격자</b>라고 해요. 틈 수를 늘리며 스크린의 밝은 줄을 보세요.</p>`,
         c:S=>ctl(range("틈 수","N",S.N,2,20,1,S.N+"개","2개","20개"))+`<p>${S.N<5?"밝은 띠가 넓고 흐릿해요.":"밝은 줄의 <b>자리는 그대로</b>이고 폭만 가늘어져요."}</p>`,
         r:`실제 격자는 1 mm에 수백 줄이 있어요. 여기 밝기는 줄마다 가장 밝은 곳을 100%로 맞췄어요.`,
         scene:S=>{ const I=manyI(S.N,3), s=scr({h:130,bars:stripes(I,"#7cffa0",250),curve:curveOf(I)}); return {B:[s,plate(slits(S.N)),laser("green")],L:[above(s,`틈 ${S.N}개`,{tone:"sun"}),under(laser(),"빛")],W:[beam]}; }},
        {n:"줄의 방향",k:"직접 해보기",h:"밝은 줄은 어디에 생길까요?",
         b:`<p>이웃 틈에서 온 빛의 길 차이가 파장의 정수 배면 서로 힘을 보태요. 식은 <b>d sinθ = mλ</b>예요.</p>`,
         c:S=>{ const d=1e6/LPM[S.lpm], v=S.m*550/d; return ctl(picks("1 mm에 긋는 줄 수","lpm",LPM.map(v=>v+"줄"),S.lpm)+GAP+picks("차수 m","m",["0","1","2"],S.m))+`<p>sinθ = ${S.m} × 550 nm ÷ ${num(d)} nm = <b>${v.toFixed(3)}</b>. ${S.m===0?"m = 0은 곧게 가는 가운데 줄이에요.":`각도는 <b>${dg(deg(Math.asin(v)))}</b>예요.`}</p>`; },
         r:`틈 간격 d가 좁을수록 같은 차수의 줄이 더 옆으로 벌어져요.`,
         scene:S=>{ const d=1e6/LPM[S.lpm], p=peaks(550,d,"#4fd23a"), a=order(S.m,550,d), s=scr({bars:lines(p),marks:[[frac(a),"#fff"]]}); return {B:[s,plate(slits([5,11,20][S.lpm])),laser("green")],L:[above(s,`m = ${S.m}: ${dg(deg(a))}`,{tone:"sun"}),under(laser(),"초록 빛 550 nm")],W:[beam,...rays(p)]}; }},
        {n:"색 가르기",k:"직접 해보기",h:"색마다 가는 각도가 달라요",
         b:`<p>식에 파장 λ가 있으니 색이 다르면 각도도 달라요. 1 mm에 600줄인 격자에 색을 바꿔 비춰 보세요.</p>`,
         c:S=>ctl(range("파장","nm",S.nm,400,700,10,S.nm+" nm","보라 400","빨강 700"))+`<p>${cname(S.nm)}빛의 첫 줄은 <b>${dg(deg(order(1,S.nm,1e6/600)))}</b>에 생겨요. 가운데 줄은 색과 상관없이 0°예요.</p>`,
         r:`흰빛을 비추면 가운데는 하얗고, 양옆에 보라에서 빨강 순서로 색이 펼쳐져요.`,
         scene:S=>{ const d=1e6/600, c=lcol(S.nm), p=peaks(S.nm,d,c), ghost=[400,700].flatMap(l=>[-1,1].map(m=>[order(m,l,d),lcol(l),.35])), s=scr({bars:lines([...ghost,...p])}); return {B:[s,plate(slits(20)),laser(S.nm<500?"acc":S.nm<580?"green":"bad")],L:[above(s,`${cname(S.nm)} ${S.nm} nm`,{tone:"sun"}),under(laser(),"빛")],W:[beam,...rays(p)]}; }},
        {n:"CD 무지개",k:"직접 해보기",h:"CD 뒷면은 왜 알록달록할까요?",
         b:`<p>CD에는 약 <b>1.6 µm</b> 간격의 홈 줄이 있어요. 반사 격자가 되는 거예요. 바로 위에서 빛이 올 때 보는 각도를 바꿔 보세요.</p>`,
         c:S=>{ const v=seen(S); return ctl(picks("원반","disc",DISC.map(d=>d[0]),S.disc)+range("보는 각도","view",S.view,5,75,1,S.view+"°","위에서","비스듬히"))+`<p>${v.length?v.map(o=>`${o.m}차: <b>${num(o.l)} nm ${cname(o.l)}</b>`).join(" · "):"이 각도에는 눈에 보이는 색이 힘을 모으지 않아요."}</p>`; },
         r:`λ = d sinθ ÷ m으로 계산했어요. DVD는 홈 간격이 약 0.74 µm로 더 촘촘해요.`,
         scene:S=>{ const v=seen(S), c=v.length?lcol(v[0].l):"#8a99ad", u=260, sh=[["d",u,160,140,"#cfd8e6"],...seq(9,i=>ring(u,160,50+i*10,520,320,c,v.length?4:1.5,v.length?.75:.5)).flat(),["d",u,160,36,"#eef2f7"],["d",u,160,13,"#35445f"]], me=part("person","me",230*Math.sin(rad(S.view)),90,{z:14}); return {B:[tank(sh,{m:"navy"}),me],L:[above(me,v.length?v.map(o=>cname(o.l)).join("+"):"어두워요",{tone:"sun"}),{id:"cd",x:-60,y:130,z:14,dy:26,text:DISC[S.disc][0],tone:"mute"}],W:[{p:[[0,0,150],[0,0,16]],tone:"sun",over:1},{p:[[0,0,16],[me.x+17,me.y+17,60]],tone:"acc",over:1}]}; }},
        {n:"간격 알기",k:"직접 해보기",h:"간격을 모르는 격자 알아내기",
         b:`<p>파장 650 nm인 빨간빛을 비췄더니 첫 줄이 정해진 곳에 생겼어요. 흰 점선에 내 격자의 줄을 맞춰 보세요.</p>`,
         c:S=>ctl(range("1 mm에 긋는 줄 수","guess",S.guess,100,900,50,S.guess+"줄","100줄","900줄"))+`<p>${S.guess===600?"맞았어요! d = λ ÷ sinθ = 650 nm ÷ 0.39 ≈ <b>1.67 µm</b>, 1 mm에 600줄이에요.":S.guess<600?"내 줄이 안쪽이에요. 줄을 <b>더 촘촘히</b> 해 보세요.":"내 줄이 바깥쪽이에요. 줄을 <b>더 성기게</b> 해 보세요."}</p>`,
         r:`실제 실험에서도 가운데에서 줄까지 거리와 스크린까지 거리를 재서 각도를 구해요.`,
         scene:S=>{ const d=1e6/S.guess, p=peaks(650,d,"#ff3b30"), s=scr({bars:lines(p),marks:[[frac(TRUE),"#fff"],[frac(-TRUE),"#fff"]]}); return {B:[s,plate(slits(Math.round(S.guess/45))),laser()],L:[above(s,S.guess===600?"딱 맞아요":"점선 = 관찰한 줄",{tone:S.guess===600?"ok":"sun"}),under(laser(),"650 nm")],W:[beam,...rays(p.filter(([a])=>a))]}; }},
        {n:"분광기",k:"직접 해보기",h:"빛의 지문을 읽어요",
         b:`<p>격자로 빛을 갈라 색을 재는 도구가 <b>분광기</b>예요. 원소마다 내는 색 줄이 달라서 지문처럼 쓸 수 있어요.</p>`,
         c:S=>ctl(picks("어떤 빛을 볼까요?","lamp",LAMP.map(l=>l[0]),S.lamp))+`<p>${["수소는 보라, 청록, 빨강 줄이 따로 보여요. 434, 486, 656 nm예요.","나트륨 빛은 589 nm 부근의 노란 줄이 두드러져요.","흰빛은 색이 끊김 없이 이어진 띠가 돼요."][S.lamp]}</p>`,
         r:`별빛의 색 줄로 성분을 알아내는 이야기는 cosmos 앱의 스펙트럼에서 만나요.`,
         scene:S=>{ const d=1e6/600, ls=LAMP[S.lamp][1], bars=lines([[0,S.lamp===2?"#fff":lcol(ls.at(-1))],...ls.flatMap(l=>[-1,1].map(m=>[order(m,l,d),lcol(l)]))],S.lamp===2?.02:.012), s=scr({bars}); return {B:[s,plate(slits(20)),part("pack","laser",0,190,{w:60,d:60,h:60,m:["violet","sun","white"][S.lamp],text:""})],L:[above(s,"색 줄 무늬",{tone:"sun"}),under(laser(),LAMP[S.lamp][0])],W:[beam]}; }},
        {n:"이중 슬릿",k:"개념",h:"틈이 두 개뿐이어도 줄이 생겨요",
         b:`<p>틈 2개면 밝고 어두운 띠가 부드럽게 번갈아요. 3장의 두 점 물결과 같은 원리예요.</p><p>양자 앱의 이중 슬릿에서는 전자를 하나씩 보내도 점이 쌓여 닮은 줄무늬가 돼요.</p>`,
         r:`전자는 물결과 똑같지는 않아요. 도착할 때는 한 점씩 찍혀요.`,
         scene:()=>{ const I=manyI(2,3), s=scr({h:130,bars:stripes(I,"#7cffa0",150),curve:curveOf(I)}); return {B:[s,plate([[.4,.02,"#fff",1],[.6,.02,"#fff",1]]),laser("green")],L:[above(s,"부드러운 띠",{tone:"sun"}),under(laser(),"빛")],W:[beam]}; }}
      ]};
  })();

  /* ───────── 3. 도플러 ───────── */
  const L=34, TW=520, TD=320;
  // 움직이는 소리원이 낸 파면들. b=속도÷파동 속도, t=지난 주기 수(0~8), end=마지막 위치
  const fronts=(b,t,end=260,c="#fff",v=160)=>{ const now=end-b*L*(8-t), sh=[]; for(let k=0;k<t;k++){ const r=L*(t-k); sh.push(...ring(now-b*L*(t-k),v,r,TW,TD,c,2.6,Math.max(.3,1-r/360))); } return {sh,u:now}; };
  const wx=u=>u-TW/2;
  const doppler=(()=>{
    const F=700, V=343, app=v=>F*V/(V-v), rec=v=>F*V/(V+v);
    const scene=(b,t,labels)=>{ const f=fronts(b,t), a=part("person","front",210,0,{z:14,m:"sun"}), c=part("person","back",-210,0,{z:14,m:"violet"}); const car=["amb",Math.max(36,f.u),160]; return {B:[tank([...f.sh,car],{m:"teal"}),a,c],L:[above(a,labels[0],{tone:"sun"}),above(c,labels[1],{tone:"mute"})]}; };
    return {id:"doppler-calc",title:"도플러 효과 계산",sub:"소리를 내는 쪽이나 듣는 쪽이 움직이면 들리는 높이가 달라져요.",legend:SIM,key:"doppler 파면 사이렌 레이더 초음파 적색편이",
      init:()=>({step:0,t:8,vs:20,dir:0,sign:-1,guess:5,who:0,use:0}), enter:S=>{ S.t=8; S.sign=-1; },
      acts:{run:S=>{ if(S.t>=8) S.t=0; S.t=Math.min(8,S.t+.15); if(S.t>=8) return false; }},
      goals:[["파면이 촘촘해져요",0],["받는 진동수 계산",2],["다가옴과 멀어짐",3],["사이렌으로 속도 알기",4],["누가 움직이는지",5]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["소리원 속도","소리의 40%",0]];
        if(s===1) return [["앞쪽 파장",((V-S.vs)/F*100).toFixed(1)+" cm",1],["뒤쪽 파장",((V+S.vs)/F*100).toFixed(1)+" cm",0]];
        if(s===2) return [["내는 소리",F+" Hz",0],["받는 소리",num(app(S.vs))+" Hz",1]];
        if(s===3) return [["상황",["다가와요","멀어져요"][S.dir],0],["받는 소리",S.sign!==S.dir?"?":num((S.dir?rec:app)(34.3))+" Hz",1]];
        if(s===4){ const v=S.guess; return [["다가올 때",num(app(v))+" Hz",1],["멀어질 때",num(rec(v))+" Hz",0]]; }
        if(s===5) return [["내는 소리",F+" Hz",0],["받는 소리",num(S.who?F*1.1:F/.9)+" Hz",1]];
        return [["주파수 차이",["약 4,830 Hz","약 1,620 Hz","파장이 길어져요"][S.use],1]]; },
      steps:[
        {n:"촘촘해져요",k:"직접 해보기",h:"앞에서는 파면이 촘촘해요",
         b:`<p>구급차가 달리면서 소리를 내면, 다음 파면은 조금 <b>앞에서</b> 출발해요. 그래서 앞은 빽빽하고 뒤는 성겨요.</p>`,
         c:S=>ctl(playBtn("run","구급차 달리기",40))+`<p>앞사람은 파면을 더 자주 만나 <b>높게</b>, 뒷사람은 덜 자주 만나 <b>낮게</b> 들어요.</p>`,
         r:`들어 보는 도플러는 music 앱에서 만났어요. 여기서는 숫자로 계산해요.`,
         scene:S=>scene(.4,S.t,["높게 들려요","낮게 들려요"])},
        {n:"파장 재기",k:"직접 해보기",h:"파장이 얼마나 줄어들까요?",
         b:`<p>한 번 떠는 동안 소리는 v만큼, 차는 vₛ만큼 가는 셈이에요. 앞쪽 파장은 <b>(v − vₛ) ÷ f</b>예요.</p>`,
         c:S=>ctl(range("구급차 속도 vₛ","vs",S.vs,0,100,5,S.vs+" m/s","멈춤","100 m/s"))+`<p>앞: (343 − ${S.vs}) ÷ 700 = <b>${((V-S.vs)/F*100).toFixed(1)} cm</b><br>뒤: (343 + ${S.vs}) ÷ 700 = <b>${((V+S.vs)/F*100).toFixed(1)} cm</b></p>`,
         r:`100 m/s는 시속 360 km예요. 구급차보다 훨씬 빠르지만 차이를 잘 보려고 넓혔어요.`,
         scene:S=>scene(S.vs/V,8,["파장이 "+(S.vs?"짧아요":"그대로"),"파장이 "+(S.vs?"길어요":"그대로")])},
        {n:"받는 진동수",k:"직접 해보기",h:"f' = f·v ÷ (v − vₛ)",
         b:`<p>듣는 사람이 서 있고 차가 곧장 다가올 때예요. 소리 속도 v를 짧아진 파장으로 나눈 값이 <b>받는 진동수</b>예요.</p>`,
         c:S=>ctl(range("구급차 속도 vₛ","vs",S.vs,0,100,5,S.vs+" m/s","멈춤","100 m/s"))+`<p>700 × 343 ÷ (343 − ${S.vs}) = <b>${num(app(S.vs))} Hz</b>${S.vs?"":". 멈추면 그대로예요."}</p>`,
         r:`바람이 없고 차가 듣는 사람 쪽으로 똑바로 올 때의 식이에요.`,
         scene:S=>scene(S.vs/V,8,[num(app(S.vs))+" Hz",num(rec(S.vs))+" Hz"])},
        {n:"부호 고르기",k:"직접 해보기",h:"더할까요, 뺄까요?",
         b:`<p>차 속도는 34.3 m/s예요. 상황을 고르고 분모에 맞는 식을 직접 골라 보세요.</p>`,         c:S=>ctl(picks("상황","dir",["다가와요","멀어져요"],S.dir)+GAP+picks("분모","sign",["v − vₛ","v + vₛ"],S.sign))+`<p>${S.sign<0?"높아질지 낮아질지 먼저 생각해 보세요.":S.sign===S.dir?`맞아요. ${S.dir?"멀어지면 분모가 커져 <b>낮아져요</b>.":"다가오면 분모가 작아져 <b>높아져요</b>."}`:`그러면 ${S.dir?"멀어지는데 높아져요":"다가오는데 낮아져요"}. 다른 식을 골라 보세요.`}</p>`,
         r:`외울 때는 '다가오면 높게, 멀어지면 낮게'가 되는 쪽인지 확인하면 돼요.`,
         scene:S=>{ const f=fronts(.1,8,S.dir?380:250), me=part("person","front",S.dir?-210:210,0,{z:14,m:"sun"}); return {B:[tank([...f.sh,["amb",f.u,160]],{m:"teal"}),me],L:[above(me,"듣는 사람",{tone:"sun"}),{id:"car",x:wx(f.u),y:0,z:52,dy:-30,text:S.dir?"멀어져요 →":"다가와요 →",tone:"mute"}]}; }},
        {n:"사이렌 맞추기",k:"직접 해보기",legend:"그림은 차이가 잘 보이게 속도를 3배로 그렸어요.",h:"소리 높이로 속도를 알아내요",
         b:`<p>700 Hz 사이렌이 지나가요. 다가올 때 <b>748 Hz</b>, 멀어질 때 <b>658 Hz</b>로 들렸어요. 속도를 맞춰 보세요.</p>`,
         c:S=>ctl(range("내가 짐작한 속도","guess",S.guess,0,40,1,S.guess+" m/s","0","40 m/s"))+`<p>${S.guess===22?"맞았어요! <b>22 m/s</b>, 시속 약 79 km예요.":S.guess<22?"두 소리의 차이가 아직 작아요. 더 빠르게 해 보세요.":"차이가 너무 커요. 더 느리게 해 보세요."}</p>`,
         r:`지나가는 순간에는 높이가 748에서 658 Hz로 죽 내려가듯 들려요.`,
         scene:S=>scene(S.guess/V*3,8,[num(app(S.guess))+" Hz",num(rec(S.guess))+" Hz"])},
        {n:"듣는 쪽",k:"직접 해보기",h:"내가 다가가도 같을까요?",
         b:`<p>듣는 사람이 다가가면 파장은 그대로이고, 파면을 <b>더 자주 만나요</b>. 식은 f' = f·(v + vₒ) ÷ v예요.</p>`,
         c:S=>ctl(picks("34.3 m/s로 움직이는 쪽","who",["소리원","듣는 사람"],S.who))+`<p>${S.who?"700 × (343 + 34.3) ÷ 343 = <b>770 Hz</b>":"700 × 343 ÷ (343 − 34.3) = <b>778 Hz</b>"}. 속도가 같아도 결과가 조금 달라요. 소리는 공기를 기준으로 퍼지기 때문이에요.</p>`,
         r:`둘의 속도가 소리보다 훨씬 느리면 두 값은 거의 같아져요.`,
         scene:S=>{ const f=fronts(S.who?0:.1,8,S.who?170:260), me=part("person","front",S.who?100:210,0,{z:14,m:"sun"}); return {B:[tank([...f.sh,["amb",f.u,160]],{m:"teal"}),me],L:[above(me,S.who?"← 내가 가요":"서 있어요",{tone:"sun"}),{id:"car",x:wx(f.u),y:0,z:52,dy:-30,text:S.who?"서 있어요":"달려요 →",tone:"mute"}]}; }},
        {n:"쓰는 곳",k:"직접 해보기",h:"돌아온 파동으로 속도를 재요",
         b:`<p>파동을 쏘고 튕겨 온 진동수를 재면 상대의 속도를 알 수 있어요. 갈 때와 올 때, 도플러가 <b>두 번</b> 들어가요.</p>`,
         c:S=>ctl(picks("어디에 쓸까요?","use",["속도 측정기","혈류 초음파","별빛"],S.use))+`<p>${["24.15 GHz 전파를 30 m/s 차에 쏘면 Δf ≈ 2 × 30 ÷ 3억 × 24.15 GHz ≈ <b>4,830 Hz</b>예요.","5 MHz 초음파, 피 0.5 m/s, 비스듬히 60°면 Δf = 2fv cosθ ÷ 1,540 ≈ <b>1,620 Hz</b>예요.","멀어지는 은하의 빛은 파장이 길어져 붉은 쪽으로 가요. 이를 <b>적색편이</b>라고 해요."][S.use]}</p>`,
         r:`아주 먼 은하의 적색편이는 우주 팽창이 큰 몫이에요. cosmos 앱에서 이어 가요.`,
         scene:S=>{ const src=S.use===0?part("monitor","dev",-200,0,{w:110,h:90,text:"전파"}):S.use===1?part("chip","dev",-200,0,{icon:"heart",m:"acc"}):part("globe","dev",-200,0,{}), tgt=S.use===0?part("wave4Tank","tgt",200,0,{w:130,d:80,m:"steel",sh:[["amb",65,40]]}):S.use===1?part("pack","tgt",200,0,{w:80,d:50,h:40,m:"bad",text:"피"}):part("wave4Tank","tgt",200,0,{w:110,d:110,m:"navy",sh:[["d",55,55,30,"#ff8a5c"]]}); return {B:[src,tgt],L:[under(src,["측정기","초음파 탐촉자","지구"][S.use]),under(tgt,["달리는 차","핏속의 적혈구","멀어지는 은하"][S.use])],W:S.use===2?[{...link(tgt,src,{off:0}),flow:go2(2.4,"bad",3)}]:[{...link(src,tgt,{off:-30}),flow:go2(1.6,"sun",3)},{...link(tgt,src,{off:30}),flow:go2(1.3,"acc",4)}]}; }}
      ]};
  })();

  /* ───────── 4. 충격파 ───────── */
  const shock=(()=>{
    const cone=(u,v,M,len=520)=>{ if(M<1) return []; const th=Math.asin(1/M); return [-1,1].flatMap(s=>clip(seq(105,i=>[u-i*len/104*Math.cos(th),v+s*i*len/104*Math.sin(th)]),TW,TD).map(p=>["l",p,"#ff8a5c",5,1])); };
    const flying=(M,t,o={})=>{ const f=fronts(M,t,o.end??400,"#fff"); const u=Math.max(36,f.u); return {sh:[...f.sh,...cone(f.u,160,M),[o.kind||"jet",u,160]],u}; };
    // 쿵 소리 계산: 높이 3,000 m, 마하 1.5
    const H=3000, BM=1.5, BV=343*BM, BTH=Math.asin(1/BM), BT=H/Math.tan(BTH)/BV;
    const boomS=S=>S.s/10;
    return {id:"shock-wave",title:"소리보다 빠르면",sub:"파동을 내는 쪽이 파동보다 빠르면 파면이 한 겹으로 겹쳐요.",legend:SIM,key:"충격파 마하 음속 폭음 소닉붐 채찍",
      init:()=>({step:0,m:5,sp:250,air:0,cm:20,s:-60,bv:5,whip:0,q:-1}), enter:S=>{ S.s=-60; S.q=-1; },
      acts:{fly:S=>{ if(S.s>=100) S.s=-60; S.s=Math.min(100,S.s+2); if(S.s>=100) return false; }},
      goals:[["파면이 쌓여요",0],["마하수 계산",1],["원뿔의 각도",2],["쿵 소리가 오는 때",3],["배의 물결과 비교",4]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["속도 ÷ 소리 속도",(S.m/10).toFixed(1),1]];
        if(s===1) return [["속도",S.sp+" m/s",0],["마하수",(S.sp/[343,300][S.air]).toFixed(2),1]];
        if(s===2){ const M=S.cm/10; return [["마하",M.toFixed(1),0],["원뿔 반각 θ",dg(deg(Math.asin(1/M))),1]]; }
        if(s===3){ const t=boomS(S); return [["머리 위를 지난 뒤",t.toFixed(1)+"초",0],["쿵 소리",t<BT?"아직":"들렸어요",1]]; }
        if(s===4) return [["배 ÷ 물결 속도",(S.bv/3.13).toFixed(2),0],["V자 반각",S.bv>3.13?dg(deg(Math.asin(3.13/S.bv))):"V자 없음",1]];
        if(s===5) return [["채찍 끝",["느려요","소리보다 빨라요"][S.whip],1]];
        return [["마하","1 넘게 계속",0]]; },
      steps:[
        {n:"쌓여요",k:"직접 해보기",h:"빨라질수록 앞이 빽빽해져요",
         b:`<p>비행기가 자기 소리만큼 빨라지면 앞쪽 파면이 달아나지 못하고 <b>한곳에 쌓여요</b>. 속도를 올려 보세요.</p>`,
         c:S=>ctl(range("속도","m",S.m,0,20,1,"소리의 "+(S.m/10).toFixed(1)+"배","멈춤","2배"))+`<p>${S.m<10?"파면이 비행기보다 앞서 나가요. 앞사람은 오기 전에 소리를 들어요.":S.m===10?"앞쪽 파면이 비행기 코끝에 겹겹이 쌓였어요.":"비행기가 앞질러 가요. 파면이 겹치며 <b>V자 모양의 벽</b>이 생겨요."}</p>`,
         r:`이렇게 겹쳐 압력이 갑자기 뛰는 얇은 층을 충격파라고 해요.`,
         scene:S=>{ const f=flying(S.m/10,8,{end:360}); return {B:[tank(f.sh,{m:"teal"})],L:[{id:"j",x:wx(f.u),y:0,z:40,dy:-44,text:S.m<10?"아음속":S.m===10?"음속":"초음속",tone:"sun"}]}; }},
        {n:"마하수",k:"직접 해보기",h:"마하수 = 속도 ÷ 소리 속도",
         b:`<p>같은 속도라도 소리 속도에 따라 마하수가 달라요. 높은 하늘은 차가워서 소리가 더 느려요.</p>`,
         c:S=>{ const c=[343,300][S.air], M=S.sp/c; return ctl(picks("어디서 날까요?","air",["땅 근처","높이 10 km"],S.air)+range("속도","sp",S.sp,100,700,10,S.sp+" m/s","100","700"))+`<p>${S.sp} ÷ ${c} = <b>마하 ${M.toFixed(2)}</b>. ${M<1?"소리보다 느려요.":"소리보다 빨라요."}</p>`; },
         r:`343 m/s는 약 20 ℃ 공기, 300 m/s는 높이 10 km 부근의 어림값이에요.`,
         scene:S=>{ const M=S.sp/[343,300][S.air], f=flying(M,8,{end:360}); return {B:[tank(f.sh,{m:S.air?"navy":"teal"})],L:[{id:"j",x:wx(f.u),y:0,z:40,dy:-44,text:`마하 ${M.toFixed(2)}`,tone:"sun"}]}; }},
        {n:"원뿔 각도",k:"직접 해보기",h:"sinθ = 1 ÷ 마하수",
         b:`<p>충격파는 비행기를 꼭짓점으로 한 <b>원뿔</b>이에요. 진행 방향과 원뿔 옆선 사이 각도 θ를 계산해요.</p>`,
         c:S=>{ const M=S.cm/10; return ctl(range("마하수","cm",S.cm,10,30,1,"마하 "+M.toFixed(1),"1.0","3.0"))+`<p>sinθ = 1 ÷ ${M.toFixed(1)} = ${(1/M).toFixed(2)}, θ = <b>${dg(deg(Math.asin(1/M)))}</b>. ${M===1?"마하 1에서는 납작한 벽이에요.":"빠를수록 원뿔이 뾰족해져요."}</p>`; },
         r:`거꾸로 사진에서 각도를 재면 속도를 알 수 있어요.`,
         scene:S=>{ const M=S.cm/10, f=flying(M,8,{end:420}), th=Math.asin(1/M); return {B:[tank([...f.sh,["l",[[40,160],[420,160]],"#24304a",2,.8,"6 6"]],{m:"teal"})],L:[{id:"j",x:wx(f.u),y:0,z:40,dy:-40,text:`θ = ${dg(deg(th))}`,tone:"sun"}]}; }},
        {n:"쿵 소리",k:"직접 해보기",h:"쿵 소리는 늦게 도착해요",
         b:`<p>비행기가 높이 3 km에서 마하 1.5로 지나가요. <b>원뿔이 나를 쓸고 갈 때</b> 쿵 소리가 들려요.</p>`,
         c:S=>ctl(playBtn("fly","비행기 지나가기",60)+range("머리 위를 지난 뒤","s",S.s,-60,100,1,boomS(S).toFixed(1)+"초","오기 전","10초 뒤"))+`<p>${boomS(S)<0?"아직 오고 있어요. 초음속이라 소리보다 먼저 와서 조용해요.":boomS(S)<BT?"머리 위를 지났지만 원뿔은 아직 안 왔어요.":`<b>쿵!</b> 머리 위를 지난 약 ${BT.toFixed(1)}초 뒤에 도착했어요.`}</p>`,
         r:`어디서나 소리 속도가 343 m/s라고 둔 어림이에요. 실제 하늘은 층마다 달라요.`,
         scene:S=>{ const t=boomS(S), px=.06, gy=260, sky=80, obs=200, u=obs+t*BV*px, H2=gy-sky, th=BTH, end=[u-H2/Math.tan(th),gy], hit=t>=BT; const sh=[["r",4,gy,512,56,"#77bd8b"],["l",[[4,sky],[516,sky]],"#8a99ad",1.5,.7,"6 6"],...clip(seq(81,i=>[u+(end[0]-u)*i/80,sky+H2*i/80]),TW,TD).map(p=>["l",p,"#ff8a5c",5,1])]; if(u>36&&u<490) sh.push(["jet",u,sky]); const me=part("person","me",wx(obs),gy-160+22,{z:14,m:hit?"sun":"acc"}); return {B:[tank(sh),me],L:[above(me,hit?"쿵!":"조용해요",{tone:hit?"bad":"mute"}),{id:"h",x:200,y:-90,z:14,dy:-40,text:"높이 3 km",tone:"mute"}]}; }},
        {n:"배 물결",k:"직접 해보기",h:"배의 V자 물결도 닮았어요",
         b:`<p>수심 1 m인 얕은 물에서는 물결이 약 3.1 m/s로 가요. 배가 이보다 빠르면 <b>V자 물결</b>이 생겨요.</p>`,
         c:S=>ctl(range("배 속도","bv",S.bv,1,10,1,S.bv+" m/s","느리게","빠르게"))+`<p>${S.bv>3.13?`sinθ = 3.1 ÷ ${S.bv}이라서 θ = <b>${dg(deg(Math.asin(3.13/S.bv)))}</b>. 충격파 식과 똑같아요.`:"배가 물결보다 느려서 물결이 앞으로 달아나요. V자가 안 생겨요."}</p>`,
         r:`깊은 물은 파장마다 속도가 달라서, V자 반각이 보통 약 19.5°로 거의 같아요.`,
         scene:S=>{ const f=flying(S.bv/3.13,8,{end:380,kind:"boat"}); return {B:[tank(f.sh,{m:"acc"})],L:[{id:"j",x:wx(f.u),y:0,z:40,dy:-44,text:`배 ${S.bv} m/s`,tone:"sun"}]}; }},
        {n:"채찍",k:"개념",h:"채찍의 '딱'도 작은 충격파예요",
         b:`<p>채찍은 끝으로 갈수록 가늘고 가벼워요. 손에서 보낸 움직임이 끝으로 몰리며 <b>점점 빨라져요</b>.</p><p>끝부분이 소리보다 빨라지면 '딱' 하는 작은 폭음이 나요.</p>`,
         c:S=>ctl(picks("보는 곳","whip",["손잡이 쪽","끝 쪽"],S.whip)),
         r:`채찍이 무언가를 때리는 소리가 아니에요. 고속 촬영으로 확인한 현상이에요.`,
         scene:S=>{ const n=14, B=seq(n,i=>{ const k=i/(n-1), s=30-k*20; return {id:"wh"+i,x:-260+i*38,y:Math.sin(i*.75)*(20+k*40),z:40,w:s+8,d:s,h:s,tone:S.whip&&i>10?"bad":!S.whip&&i<3?"sun":"dark"}; }); return {B,L:[{id:"a",x:-260,y:0,z:80,dy:-30,text:"손잡이: 굵고 느려요",tone:S.whip?"mute":"sun"},{id:"b",x:250,y:0,z:40,dy:60,text:"끝: 가늘고 빨라요",tone:S.whip?"sun":"mute"}]}; }},
        {n:"따라와요",k:"직접 해보기",h:"쿵은 한 번만 나는 걸까요?",
         b:`<p>비행기가 마하 1을 넘어 계속 날아가요. 소닉붐은 언제 생길까요? 하나를 골라 보세요.</p>`,
         c:S=>ctl(picks("내 생각","q",["넘는 순간만","넘은 내내"],S.q))+`<p>${S.q<0?"원뿔이 언제까지 있을지 떠올려 보세요.":S.q?"맞아요. 원뿔이 비행기를 <b>계속 따라다녀서</b>, 지나는 길 아래 곳곳에서 차례로 들려요.":"아니에요. 원뿔은 초음속인 동안 계속 있어요. 지나는 길을 따라 차례로 쿵 해요."}</p>`,
         r:`음속을 넘는 비행기 이야기는 flight 앱에서 이어져요. 높이와 날씨에 따라 안 들리기도 해요.`,
         scene:S=>{ const f=flying(1.6,8,{end:460}), who=[-150,-20,110].map((x,i)=>part("person","g"+i,x,105,{z:14,m:S.q===1?"sun":"acc"})); return {B:[tank(f.sh,{m:"teal"}),...who],L:[above(who[0],"먼저 들었어요",{tone:"mute"}),above(who[2],"곧 들어요",{tone:"sun"})]}; }}
      ]};
  })();

  /* ───────── 5. 지진파 시간차 ───────── */
  const seismic=(()=>{
    const VP=6, VS=3.5, K=VP*VS/(VP-VS), dt=d=>d/VS-d/VP;
    const EP=[290,150], ST=[["가",120,80],["나",400,100],["다",260,290]].map(([n,u,v])=>({n,u,v,d:Math.hypot(u-EP[0],v-EP[1])}));
    const COL=["#2867b8","#cf8a24","#8e72c9"];
    // 지진계 기록: tp, ts, tq(표면파)초에 흔들림이 시작해요. 0~60초를 u=20~500에
    const U=t=>20+t*8;
    const trace=(tp,ts,tq,hl=-1)=>{ const env=(t,a,A,tau)=>t<a?0:A*Math.exp(-(t-a)/tau)*Math.min(1,(t-a)/.6); const seg=(a,b,c)=>["l",seq(Math.round((b-a)*6)+1,i=>{ const t=a+i/6; return [U(t),160-(env(t,tp,26,9)*Math.sin(t*7.3)+env(t,ts,58,8)*Math.sin(t*5.1)+(tq?env(t,tq,100,9)*Math.sin(t*2.9):0)+Math.sin(t*11)*1.5)]; }),c,2,1];
      const cut=[0,tp,ts,...(tq?[tq]:[]),60]; return cut.slice(0,-1).map((a,i)=>seg(a,cut[i+1],hl===i-1?"#d94b3d":"#24304a")); };
    const map=(n,extra=[])=>{ const sh=[["r",6,6,508,308,"#f3e7c6"],["l",[[6,230],[120,200],[230,235],[360,190],[514,215]],"#7fb8e8",9,1]]; ST.slice(0,n).forEach((s,i)=>sh.push(...ring(s.u,s.v,s.d,TW,TD,COL[i],3.5,1))); ST.forEach((s,i)=>sh.push(["d",s.u,s.v,11,COL[i]])); return [...sh,...extra]; };
    const stl=(i,o={})=>({id:"st"+i,x:ST[i].u-260,y:ST[i].v-160,z:14,dy:-22,text:ST[i].n+" 관측소",tone:"mute",...o});
    return {id:"seismic-ps",title:"지진파 시간차로 거리 재기",sub:"빠른 파와 느린 파가 벌어진 시간을 재면 얼마나 먼지 알 수 있어요.",legend:"지진파 속도 6과 3.5 km/s는 설명용 예시예요.",key:"P파 S파 표면파 진원 진앙 삼각측량 지진계",
      init:()=>({step:0,t:0,d:168,sec:10,mark:10,ang:40,n:1,wave:0}), enter:S=>{ S.t=60; S.n=1; },
      acts:{race:S=>{ if(S.t>=60) S.t=0; S.t=Math.min(60,S.t+1); if(S.t>=60) return false; }, add:S=>{ S.n=S.n>=3?1:S.n+1; }},
      goals:[["P파와 S파",0],["시간차와 거리",2],["지진계 읽기",3],["삼각측량",5],["표면파",6]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["P파",num(Math.min(210,S.t*VP))+" km",0],["S파",num(Math.min(210,S.t*VS))+" km",1]];
        if(s===1) return [["거리",S.d+" km",0],["도착 시간 차이",dt(S.d).toFixed(0)+"초",1]];
        if(s===2) return [["시간 차이",S.sec+"초",0],["거리",num(S.sec*K)+" km",1]];
        if(s===3) return [["P파 도착","10초",0],["내가 고른 S파",S.mark+"초",0],["거리",S.mark===30?"168 km":"?",1]];
        if(s===4) return [["거리",num(ST[0].d)+" km",0],["방향","모름",1]];
        if(s===5) return [["관측소",S.n+"곳",0],["진앙 후보",["원 위 어디나","두 곳","한 곳"][S.n-1],1]];
        return [["고른 파",["P파","S파","표면파"][S.wave],0],["도착 순서",["1번째","2번째","3번째"][S.wave],1]]; },
      steps:[
        {n:"달리기",k:"직접 해보기",h:"P파는 빠르고 S파는 느려요",
         b:`<p>지진이 나면 두 파가 함께 출발해요. 밀고 당기는 <b>P파</b>가 먼저, 옆으로 흔드는 <b>S파</b>가 뒤에 와요.</p>`,
         c:S=>ctl(playBtn("race","출발!",90))+`<p>${S.t>=60?"210 km를 P파는 35초, S파는 60초에 갔어요. 차이는 <b>25초</b>예요.":`${S.t}초가 지났어요.${S.t>=35?" P파는 도착했어요.":""}`}</p>`,
         r:`실제 속도는 암석과 깊이에 따라 달라요. 지진 자체는 earth 앱에서 만나요.`,
         scene:S=>{ const x=d=>-230+Math.min(210,d)*2, a=part("pack","rp",x(S.t*VP),-60,{m:"acc",text:"P",z:14}), b=part("pack","rs",x(S.t*VS),60,{m:"sun",text:"S",z:14}), sh=[["l",[[30,100],[450,100]],"#9fb1c6",3,1,"8 8"],["l",[[30,220],[450,220]],"#9fb1c6",3,1,"8 8"],["d",30,160,16,"var(--bad)"],["l",[[450,60],[450,260]],"#24304a",5,1]]; return {B:[tank(sh),a,b],L:[{id:"e",x:-230,y:0,z:14,dy:-24,text:"지진",tone:"bad"},{id:"f",x:190,y:-120,z:14,dy:-20,text:"210 km",tone:"mute"}]}; }},
        {n:"시간차",k:"직접 해보기",h:"멀수록 시간 차이가 커져요",
         b:`<p>천둥이 멀수록 번개와 벌어지듯, 지진도 멀수록 P파와 S파의 <b>도착 차이</b>가 커져요.</p>`,
         c:S=>ctl(range("지진까지 거리","d",S.d,42,336,42,S.d+" km","가까이","멀리"))+`<p>S파 ${S.d} ÷ 3.5 = ${(S.d/VS).toFixed(0)}초, P파 ${S.d} ÷ 6 = ${(S.d/VP).toFixed(0)}초. 차이는 <b>${dt(S.d).toFixed(0)}초</b>예요.</p>`,
         r:`이 예시에서는 42 km마다 차이가 5초씩 늘어요.`,
         scene:S=>{ const tp=S.d/VP, ts=S.d/VS, a=tp*.6, b=ts*.6; return {B:[tank([...trace(a,b,0),["l",[[U(a),60],[U(a),260]],"#2867b8",3,1,"6 5"],["l",[[U(b),60],[U(b),260]],"#cf8a24",3,1,"6 5"]])],L:[{id:"p",x:U(a)-260,y:-100,z:14,dy:-34,text:`P ${tp.toFixed(0)}초`},{id:"s",x:U(b)-260,y:100,z:14,dy:30,text:`S ${ts.toFixed(0)}초`,tone:"sun"}]}; }},
        {n:"거리 계산",k:"직접 해보기",h:"시간 차이를 거리로 바꿔요",
         b:`<p>거리를 D라 하면 차이는 D/vₛ − D/vₚ예요. 정리하면 <b>D = 차이 × vₚvₛ ÷ (vₚ − vₛ)</b>예요.</p>`,
         c:S=>ctl(range("P파와 S파의 차이","sec",S.sec,3,40,1,S.sec+"초","3초","40초"))+`<p>${S.sec} × (6 × 3.5 ÷ 2.5) = ${S.sec} × 8.4 = <b>${num1(Math.round(S.sec*K*10)/10)} km</b></p>`,
         r:`이 속도라면 '차이 1초에 약 8 km'로 빠르게 어림할 수 있어요.`,
         scene:S=>{ const d=S.sec*K, st=part("monitor","mon",-200,0,{w:110,h:100,icon:"bell"}), x=-200+100+d*1.0, q=part("wave4Tank","quake",x,0,{w:60,d:60,m:"bad",sh:[["d",30,30,20,"#fff",.9],["d",30,30,9,"#8a2d1f"]]}); return {B:[st,q],L:[under(st,"관측소"),above(q,`${num(d)} km`,{tone:"sun"})],W:[{p:[[-135,0,4],[x-36,0,4]],tone:"sun"}],V:[[260,0,0],[-260,0,120]]}; }},
        {n:"기록 읽기",k:"직접 해보기",h:"S파가 온 때를 찾아봐요",
         b:`<p>지진계 기록이에요. P파는 10초에 왔어요. 흔들림이 <b>갑자기 더 커지는 곳</b>에 점선을 맞춰 보세요.</p>`,
         c:S=>ctl(range("S파 도착 시각","mark",S.mark,10,55,1,S.mark+"초","10초","55초"))+`<p>${S.mark===30?"찾았어요! 차이 20초 × 8.4 = <b>168 km</b>예요.":S.mark<30?"아직 흔들림이 커지기 전이에요. 더 뒤로 옮겨요.":"이미 커진 뒤예요. 앞으로 옮겨요."}</p>`,
         r:`실제 기록은 잡음이 섞여 있어서, 도착 시각을 여러 방법으로 정해요.`,
         scene:S=>({B:[tank([...trace(10,30,0),["l",[[U(10),50],[U(10),270]],"#2867b8",3,1,"6 5"],["l",[[U(S.mark),50],[U(S.mark),270]],"#d94b3d",4,1,"6 5"]])],L:[{id:"p",x:U(10)-260,y:-110,z:14,dy:-30,text:"P 10초"},{id:"s",x:U(S.mark)-260,y:110,z:14,dy:30,text:`S ${S.mark}초?`,tone:S.mark===30?"sun":"mute"}]})},
        {n:"관측소 하나",k:"직접 해보기",h:"거리만으로는 방향을 몰라요",
         b:`<p>가 관측소에서 거리가 나왔어요. 그 거리에 있는 곳은 <b>원 위의 모든 점</b>이에요. 후보를 돌려 보세요.</p>`,
         c:S=>ctl(range("후보 방향","ang",S.ang,0,350,10,S.ang+"°","0°","350°"))+`<p>어느 방향을 골라도 가 관측소까지 <b>${num(ST[0].d)} km</b>예요. 하나로는 가릴 수 없어요.</p>`,
         r:`엄밀하게는 땅속의 진원까지 거리예요. 여기서는 얕은 지진이라고 두었어요.`,
         scene:S=>{ const s=ST[0], a=rad(S.ang), u=s.u+s.d*Math.cos(a), v=s.v+s.d*Math.sin(a), inside=u>10&&u<510&&v>10&&v<310; return {B:[tank(map(1,inside?[["l",[[s.u,s.v],[u,v]],COL[0],2.5,1,"6 5"],["d",u,v,12,"var(--bad)"]]:[]),{m:"card"})],L:[stl(0),...(inside?[{id:"c",x:u-260,y:v-160,z:14,dy:24,text:"후보",tone:"bad"}]:[])]}; }},
        {n:"삼각측량",k:"직접 해보기",h:"원 셋이 만나는 곳이 진앙이에요",
         b:`<p>진원 바로 위 땅을 <b>진앙</b>이라고 해요. 관측소를 하나씩 더해 원을 그려 보세요.</p>`,
         c:S=>ctl(act("add",S.n<3?`${ST[S.n].n} 관측소 원 그리기`:"처음부터"))+table(["관측소","차이","거리"],ST.map((s,i)=>i<S.n?[s.n,(s.d/K).toFixed(1)+"초",num(s.d)+" km"]:[s.n,"–","–"]))+`<p>${["원 위 어디나 후보예요.","두 원은 두 점에서 만나요.","세 원이 <b>한 점</b>에서 만나요."][S.n-1]}</p>`,
         scene:S=>({B:[tank(map(S.n,S.n===3?[["d",EP[0],EP[1],13,"var(--bad)"]]:[]),{m:"card"})],L:[stl(0),stl(1),stl(2,{dy:26}),...(S.n===3?[{id:"c",x:EP[0]-260,y:EP[1]-160,z:14,dy:28,text:"진앙",tone:"bad"}]:[])]})},
        {n:"표면파",k:"직접 해보기",h:"크게 흔드는 건 나중에 와요",
         b:`<p>땅 겉을 따라 도는 <b>표면파</b>는 가장 느려요. 하지만 얕은 지진에서는 흔들림이 큰 편이에요.</p>`,
         c:S=>ctl(picks("빨갛게 볼 파","wave",["P파","S파","표면파"],S.wave))+`<p>${["가장 먼저 와요. 비교적 작은 흔들림이에요.","P파 다음에 와요. 흔들림이 더 커져요.","가장 늦게 와요. 이 기록에서는 가장 크게 흔들려요."][S.wave]}</p>`,
         r:`P파를 먼저 잡아 큰 흔들림 전에 알리는 것이 지진 조기경보예요. 아주 가까우면 시간이 모자라요.`,
         scene:S=>{ const T=[8,20,36]; return {B:[tank(trace(...T,S.wave))],L:[{id:"w",x:U(T[S.wave]+3)-260,y:-110,z:14,dy:-30,text:["P파","S파","표면파"][S.wave],tone:"sun"}]}; }}
      ]};
  })();

  /* ───────── 6. 지구 속 ───────── */
  const earth=(()=>{
    const CMB=.545, curveRay=(D,sgn=1)=>{ const rm=Math.cos(rad(D/2))-.07*D/104, A=[0,1], B=[D,1], xy=([a,r])=>[r*Math.sin(rad(a)),r*Math.cos(rad(a))], a=xy(A), b=xy(B), m=xy([D/2,rm]), c=[2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2];
      return seq(25,i=>{ const t=i/24, p=[0,1].map(k=>(1-t)**2*a[k]+2*t*(1-t)*c[k]+t*t*b[k]); return [sgn*deg(Math.atan2(p[0],p[1])),Math.hypot(p[0],p[1])]; }); };
    // 핵을 지나는 P파(개략): 바깥 핵에 들어가며 아래로 꺾여요
    const coreRay=(D,sgn=1)=>[[0,1],[18,.74],[34,CMB],[D*.5,D>165?.08:.33],[D-34,CMB],[D-18,.74],[D,1]].map(([a,r])=>[sgn*a,r]);
    const PC="#1d4f9e", SC="#8a2d1f";
    const globe=o=>part("wave4Earth","earth",0,0,o);
    const src={id:"src",x:85,y:85,z:300,dy:-24,text:"지진",tone:"bad"};
    const lay=(id,dy,text,tone="mute",x=235)=>({id,x:85+x*.577,y:85-x*.577,z:150,dy,text,tone});
    const CLUE=[["S파가 반대편에 안 와요","바깥 핵은 액체"],["P파 그림자 영역","깊은 곳에 핵이 있어요"],["핵 속에서 되튄 P파","안쪽 핵은 고체"]];
    const SIT=[["문 뒤에서도 말소리가 들려요","회절",0],["지나가는 사이렌이 낮아져요","도플러",1],["두 음이 웅웅 울렁여요","맥놀이",2],["멀수록 S파가 늦게 와요","속도 차이",3]], ANS=["회절","도플러","맥놀이","속도 차이"];
    return {id:"earth-layers",title:"지진파로 들여다본 지구 속",sub:"파 봐서는 닿을 수 없는 깊은 속을 지진파가 알려 줘요.",legend:"지구 단면은 휘는 모양을 단순하게 그린 개략도예요.",key:"맨틀 외핵 내핵 그림자 영역 스넬 굴절 레만",
      init:()=>({step:0,inc:30,dl:0,sp:0,ang:60,clue:0,pick:-1,sec:510,sit:0,ans:-1}), enter:S=>{ S.pick=S.ans=-1; }, changed:(S,k)=>{ if(k==="clue") S.pick=-1; if(k==="sit") S.ans=-1; },
      goals:[["경계에서 휘고 튕겨요",0],["S파와 액체",2],["그림자 영역",3],["핵의 증거",4],["앱 되짚기",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const x=4/3*Math.sin(rad(S.inc)); return [["들어가는 각도",S.inc+"°",0],["꺾인 각도",x<1?dg(deg(Math.asin(x))):"못 들어가요",1]]; }
        if(s===1) return [["지진에서 관측소",[30,60,90][S.dl]+"°",0]];
        if(s===2) return [["고른 파",["P파","S파"][S.sp],0],["액체 핵",["지나가요","못 지나요"][S.sp],1]];
        if(s===3) return [["관측소 각도",S.ang+"°",0],["곧장 오는 파",S.ang<=104?"P파와 S파":S.ang<140?"거의 없어요":"P파만",1]];
        if(s===4) return [["증거",(S.clue+1)+" / 3",0]];
        if(s===5) return [["왕복 시간",S.sec+"초",0],["핵까지 깊이",num(11.3*S.sec/2)+" km",1]];
        return [["상황",(S.sit+1)+" / 4",0]]; },
      steps:[
        {n:"휘고 튕겨요",k:"직접 해보기",h:"층 경계에서 방향이 바뀌어요",
         b:`<p>파는 속도가 달라지는 경계에서 일부는 튕기고 일부는 꺾여요. 꺾이는 규칙은 <b>sin i₁/v₁ = sin i₂/v₂</b>(스넬 법칙)예요.</p>`,
         c:S=>{ const x=4/3*Math.sin(rad(S.inc)); return ctl(range("들어가는 각도","inc",S.inc,0,70,1,S.inc+"°","똑바로","비스듬히"))+`<p>${!S.inc?"똑바로 들어가면 꺾이지 않고 일부만 튕겨 와요.":x<1?`아래층이 더 빨라서 <b>${dg(deg(Math.asin(x)))}</b>로 더 눕게 꺾여요.`:"약 48.6°를 넘으면 아래로 못 들어가고 <b>모두 튕겨요</b>."}</p>`; },
         r:`위 6, 아래 8 km/s인 예시예요. P파와 S파가 서로 바뀌는 일은 뺐어요.`,
         scene:S=>{ const i=rad(S.inc), x=4/3*Math.sin(i), o=[260,160], l=130, sh=[["r",6,6,508,154,"#eadcb8"],["r",6,160,508,154,"#d9895a"],["l",[[260,30],[260,290]],"#24304a",1.5,.7,"5 6"],["l",[[o[0]-l*Math.sin(i),o[1]-l*Math.cos(i)],o],"#1d4f9e",6,1],["l",[o,[o[0]+l*Math.sin(i),o[1]-l*Math.cos(i)]],"#1d4f9e",4,x<1?.35:1]]; if(x<1){ const r=Math.asin(x); sh.push(["l",[o,[o[0]+l*Math.sin(r),o[1]+l*Math.cos(r)]],"#8a2d1f",6,1]); } return {B:[tank(sh)],L:[{id:"a",x:-200,y:-100,z:14,dy:0,text:"위: 6 km/s"},{id:"b",x:-200,y:100,z:14,dy:0,text:"아래: 8 km/s",tone:"sun"}]}; }},
        {n:"곡선",k:"직접 해보기",h:"깊을수록 빨라져 휘어 올라와요",
         b:`<p>맨틀은 깊을수록 대체로 파가 빨라요. 조금씩 계속 꺾이니 길이 <b>둥글게 휘어</b> 땅 위로 돌아와요.</p>`,
         c:S=>ctl(picks("지구 중심에서 본 관측소 각도","dl",["30°","60°","90°"],S.dl))+`<p>${["가까운 곳에는 맨틀 윗부분만 스친 파가 와요.","더 멀리 가는 파는 더 깊이 들어갔다 와요.","90°까지 간 파는 맨틀 깊은 곳을 훑고 와요."][S.dl]}</p>`,
         r:`그래서 먼 관측소의 기록일수록 더 깊은 곳의 정보를 담아요.`,
         scene:S=>{ const D=[30,60,90][S.dl]; return {B:[globe({rays:[...[30,60,90].map(d=>[curveRay(d),d===D?PC:"rgba(29,79,158,.3)"])],dots:[[0,"#d94b3d"],[D,"#1d4f9e"]]})],L:[src,lay("m",20,"맨틀"),lay("k",80,"핵")]}; }},
        {n:"S파 막기",k:"직접 해보기",h:"S파는 액체를 못 지나요",
         b:`<p>S파는 옆으로 비트는 흔들림이에요. 액체는 비틀어도 되돌아오려는 힘이 거의 없어 <b>전해지지 않아요</b>.</p>`,
         c:S=>ctl(picks("보낼 파","sp",["P파","S파"],S.sp))+`<p>${S.sp?"S파는 바깥 핵에 닿으면 더 못 가요. 그래서 반대편에는 곧장 오는 S파가 없어요.":"P파는 밀고 당기는 파라 액체도 지나요. 대신 들어갈 때 크게 꺾여요."}</p>`,
         r:`물속에서도 소리(P파 종류)는 가지만 S파는 못 가요.`,
         scene:S=>{ const rays=S.sp?[[curveRay(60),SC],[curveRay(95),SC],[curveRay(70,-1),SC],[[[0,1],[5,CMB]],SC],[[[0,1],[-22,CMB]],SC]]:[[curveRay(60),PC],[curveRay(95),PC],[curveRay(70,-1),PC],[coreRay(178),PC],[coreRay(150,-1),PC]]; return {B:[globe({rays,hl:2,stops:S.sp?[[5,CMB],[-22,CMB]]:[],dots:[[0,"#d94b3d"]]})],L:[src,lay("k",80,"바깥 핵: 액체","sun")]}; }},
        {n:"그림자",k:"직접 해보기",h:"파가 잘 안 오는 띠가 있어요",
         b:`<p>지진 반대쪽으로 관측소를 옮겨 보세요. 약 <b>104°~140°</b>에는 곧장 오는 P파와 S파가 거의 없어요.</p>`,
         c:S=>ctl(range("지진에서 관측소 각도","ang",S.ang,20,180,2,S.ang+"°","가까이","정반대"))+`<p>${S.ang<=104?"P파와 S파가 맨틀을 지나 도착해요.":S.ang<140?"<b>그림자 영역</b>이에요. P파가 핵에서 꺾여 이곳을 건너뛰어요.":"핵을 지난 P파만 도착해요. S파는 없어요."}</p>`,
         r:`그림자 안에도 튕기거나 돌아온 약한 파는 와요. 각도는 어림값이에요.`,
         scene:S=>{ const a=S.ang, rays=[[curveRay(104),"rgba(29,79,158,.35)"],[coreRay(140),"rgba(29,79,158,.35)"]]; if(a<=104) rays.push([curveRay(a),PC],[curveRay(a),SC,1]); else if(a>=140) rays.push([coreRay(a),PC]); const zone=seq(19,i=>[104+i*2,1.04]); rays.push([zone,"#8a99ad",1],[zone.map(([g,r])=>[-g,r]),"#8a99ad",1]); return {B:[globe({rays,dots:[[0,"#d94b3d"],[a,"#fff"]]})],L:[src,lay("z",150,"점선 = 그림자","mute")]}; }},
        {n:"증거 짝",k:"직접 해보기",h:"관측과 결론을 짝지어요",
         b:`<p>땅속은 직접 볼 수 없어서 지진파의 <b>흔적</b>으로 추리해요. 증거를 고르고 알맞은 결론을 맞혀 보세요.</p>`,
         c:S=>ctl(picks("관측","clue",["S파 없음","P파 그림자","되튄 파"],S.clue)+GAP+picks("알게 된 것","pick",["액체 바깥 핵","핵이 있음","고체 안쪽 핵"],S.pick))+`<p>${S.pick<0?CLUE[S.clue][0]+". 무엇을 알 수 있을까요?":S.pick===S.clue?`맞아요. <b>${CLUE[S.clue][1]}</b>.`:"다른 결론이 더 잘 맞아요. 다시 골라 보세요."}</p>`,
         r:`1936년 잉게 레만이 P파 기록을 분석해 안쪽 핵을 알아냈어요.`,
         scene:S=>{ const R=[[[[0,1],[-20,CMB]],SC],[[[0,1],[20,CMB]],SC]], rays=S.clue===0?R:S.clue===1?[[curveRay(104),PC],[coreRay(150),PC],[curveRay(104,-1),PC],[coreRay(150,-1),PC]]:[[[[0,1],[18,.74],[34,CMB],[75,.19],[105,.4],[112,CMB],[115,1]],PC]]; return {B:[globe({rays,hl:S.clue===0?2:S.clue===2?3:0,stops:S.clue===0?[[-20,CMB],[20,CMB]]:[],dots:[[0,"#d94b3d"]]})],L:[src,...(S.pick===S.clue?[lay("c",80,CLUE[S.clue][1],"sun")]:[])]}; }},
        {n:"맨틀 두께",k:"직접 해보기",h:"메아리로 깊이를 어림해요",
         b:`<p>지진 바로 위 관측소에 핵에서 튕긴 P파가 돌아와요. <b>깊이 = 속도 × 왕복 시간 ÷ 2</b>예요.</p>`,
         c:S=>ctl(range("왕복 시간","sec",S.sec,480,540,2,S.sec+"초","480초","540초"))+`<p>11.3 × ${S.sec} ÷ 2 = <b>${num(11.3*S.sec/2)} km</b>. 여기서 지각(수십 km)을 빼면 맨틀 두께예요.${S.sec===512?" 실제 값 약 2,900 km에 가까워요.":""}</p>`,
         r:`11.3 km/s는 맨틀 평균 P파 속도의 어림값이에요. 왕복이 약 8분 30초면 2,900 km쯤이에요.`,
         scene:S=>{ const dep=11.3*S.sec/2, r=1-dep/6370; return {B:[globe({rays:[[[[-2,1],[-2,r]],PC],[[[2,r],[2,1]],"#fff"]],stops:[],dots:[[0,"#d94b3d"]],hl:1})],L:[src,lay("m",30,`깊이 ${num(dep)} km`,"sun")]}; }},
        {n:"되짚기",k:"직접 해보기",h:"어떤 파동 이야기일까요?",
         b:`<p>마지막이에요. 흔들림에서 지구 속까지 왔어요. 상황을 고르고 알맞은 개념을 짝지어 보세요.</p>`,
         c:S=>ctl(picks("상황","sit",["1","2","3","4"],S.sit)+`<p class="sentence">${SIT[S.sit][0]}</p>`+picks("개념","ans",ANS,S.ans))+`<p>${S.ans<0?"하나를 골라 보세요.":S.ans===SIT[S.sit][2]?`맞아요. <b>${SIT[S.sit][1]}</b> 이야기예요.`:"다시 생각해 봐요. 무엇이 달라지는지 떠올려요."}</p>`,
         scene:S=>{ const k=S.sit, ok=S.ans===SIT[k][2]; let sh;
           if(k===0) sh=[["r",250,6,14,120,"#24304a"],["r",250,200,14,114,"#24304a"],...[40,75,110,145,180].flatMap(r=>ring(260,163,r,TW,TD,"#1d4f9e",3,.8))];
           else if(k===1) sh=[...fronts(.3,8,330,"#1d4f9e").sh,["amb",330,160]];
           else if(k===2) sh=[["l",seq(401,i=>{ const t=i/400; return [20+t*480,160-110*Math.cos(t*PI*4)*Math.sin(t*PI*90)]; }),"#1d4f9e",1.6,1]];
           else sh=[["l",seq(481,i=>{ const u=20+i; return [u,160-(u>110?(u<300?25:80)*Math.sin(u*.5)*Math.exp(-(u-(u<300?110:300))/120):0)]; }),"#1d4f9e",2,1]];
           return {B:[tank(sh)],L:[{id:"a",x:0,y:-160,z:14,dy:-30,text:ok?SIT[k][1]:"?",tone:ok?"ok":"sun"}]}; }}
      ]};
  })();

  return [slit,grating,doppler,shock,seismic,earth];
})();
