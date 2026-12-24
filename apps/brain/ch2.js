"use strict";
/* ═════════ 2장 감각이 신호가 되기까지 ═════════
   눈(기존) · 색 · 입체 · 귀(기존) · 균형 · 촉각
   새 부품: brain2Eye(눈알), brain2Canals(귀 속 세 고리), brain2Skin(피부 조각) */

ART.brain2Eye=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2), r=Math.min(w,d,h)/2, q=v=>v.toFixed(1), deg=o.dir??30;
  let s=`<ellipse class="n" cx="${q(a+r*.2)}" cy="${q(b+r*1.02)}" rx="${q(r*.9)}" ry="${q(r*.26)}" style="fill:rgba(20,30,50,.16)"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${o.shut?"#f1c9a4":"#fbfcfe"}"/>`;
  if(o.shut) return s+`<path class="i" d="M${q(a-r*.7)} ${q(b)}Q${q(a)} ${q(b+r*.55)} ${q(a+r*.7)} ${q(b)}" style="fill:none;stroke:#7a5a45;stroke-width:3"/>`;
  s+=`<path class="i" d="M${q(a-r*.62)} ${q(b-r*.55)}q${q(r*.2)} ${q(r*.18)} ${q(r*.08)} ${q(r*.42)}M${q(a-r*.8)} ${q(b+r*.15)}q${q(r*.22)} ${q(r*.05)} ${q(r*.34)} ${q(r*.33)}" style="fill:none;stroke:#e49a96;stroke-width:1.2;opacity:.75"/>`;
  return s+`<g transform="translate(${q(a)} ${q(b)}) rotate(${deg}) translate(${q(r*.66)} 0)"><ellipse rx="${q(r*.2)}" ry="${q(r*.42)}" style="fill:${o.iris||"#6f93bd"}"/><ellipse rx="${q(r*.1)}" ry="${q(r*.22)}" style="fill:#121c2b"/></g>`;
};
SIZE.brain2Eye=[56,56,56];

ART.brain2Canals=(w,d,h,o)=>{
  const cx=w/2, cy=d/2, cz=h/2, R=Math.min(w,d,h)*.38, q=v=>v.toFixed(1), N=48, sel=o.sel??-1, col=["#cbb9ee","#a5dad6","#f6d58f"];
  const ring=(i,t)=>i===0?[cx+R*Math.cos(t),cy+R*Math.sin(t),cz]:i===1?[cx+R*Math.cos(t),cy,cz+R*Math.sin(t)]:[cx,cy+R*Math.cos(t),cz+R*Math.sin(t)];
  const path=i=>"M"+Array.from({length:N+1},(_,k)=>P(...ring(i,k/N*2*Math.PI)).map(q).join(" ")).join("L");
  let s="";
  for(const i of [0,1,2].filter(i=>i!==sel).concat(sel>=0?[sel]:[])) s+=`<path class="i" d="${path(i)}" style="fill:none;stroke:#24304a;stroke-width:11"/><path class="i" d="${path(i)}" style="fill:none;stroke:${sel===i?"#f2bd55":col[i]};stroke-width:6.5"/>`;
  const [px,py]=P(cx,cy,cz); s+=`<circle cx="${q(px)}" cy="${q(py)}" r="${q(R*.24)}" style="fill:#e8edf3"/>`;
  for(let i=0;i<3;i++){ const [a,b]=P(...ring(i,0)); s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(R*.13)}" style="fill:${sel===i?"#f2bd55":col[i]}"/>`; }
  if(o.hd!==undefined){ const i=Math.max(0,sel), [a,b]=P(...ring(i,o.hd*Math.PI/180)), [c,e]=P(...ring(i,(o.fl??o.hd)*Math.PI/180)); s+=`<circle cx="${q(c)}" cy="${q(e)}" r="5.5" style="fill:#4aa3ff"/><circle cx="${q(a)}" cy="${q(b)}" r="5" style="fill:#23211d"/>`; }
  return s;
};
SIZE.brain2Canals=[110,110,110];

ART.brain2Skin=(w,d,h,o)=>{
  const M=[["#f6dcc2","#ebc3a0","#d9a982"],["#f0b9ad","#e49285","#cc766a"],["#fbe9a8","#efd170","#d9b852"]];
  let s=cube(0,0,0,w,d,h*.4,M[2])+cube(0,0,h*.4,w,d,h*.42,M[1])+cube(0,0,h*.82,w,d,h*.18,M[0]);
  for(const [y,r] of o.fld||[]) s+=disc(w/2,y,h+.4,r,"rgba(255,196,54,.5)");
  for(let x=w*.1;x<w*.95;x+=w*.075) s+=line([[x,d*.04,h],[x,d*.96,h]],"rgba(150,95,60,.28)",1.1);
  for(const y of o.pr||[]) s+=cyl(w/2,y,h,4.5,o.ph??46,["#8a99ad","#5b6c8a","#35445f"]);
  return s;
};
SIZE.brain2Skin=[320,300,44];

const [COLOR,DEPTH,BALANCE,TOUCH]=(()=>{
/* ───────── 공통 도우미 (화면을 마주 보는 판으로 단면을 그려요) ───────── */
const pt=(u,z)=>[u/(2*C),-u/(2*C),z];
const tg=(id,u,z,text,dy=-35,o={})=>{ const [x,y]=pt(u,z); return {id,x,y,z,dy,text,...o}; };
const ln=(a,tone="acc",arrow=0)=>({p:a.map(q=>pt(...q)),tone,arrow,over:1});
const plate=(id,pts,tone,y=0,o={})=>prism(id,pts.map(([u,h])=>[u/C+y,h+u/(2*C)+y]),{y:y-1,t:1,tone,...o});
const oval=(id,u,h,rx,ry,tone,y,o)=>plate(id,circleP(40).map(([a,b])=>[u+2*a*rx,h+2*b*ry]),tone,y,o);
const rect=(id,u,h,w,d,tone,y,o)=>plate(id,[[u-w/2,h-d/2],[u+w/2,h-d/2],[u+w/2,h+d/2],[u-w/2,h+d/2]],tone,y,o);
const fr=(w,h)=>[pt(-w,130-h),pt(w,130+h)];
const paintRGB=m=>'<style>#shade{display:none}'+Object.entries(m).map(([k,v])=>`.box.${k} path{stroke:none;transition:none;fill:rgb(${v.map(Math.round).join(",")})}`).join("")+'</style>';
const tog=(label,items)=>`<div class="lb">${label}</div><div class="picks">${items.map(([k,t,on])=>`<button type="button" data-set="${k}" data-val="${on?0:1}" aria-pressed="${!!on}">${t}</button>`).join("")}</div>`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, mixc=(c1,c2,t)=>c1.map((v,i)=>lerp(v,c2[i],t));
const D2R=Math.PI/180, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), f2=v=>(Math.round(v*100)/100).toLocaleString("ko-KR");
const scrDir=(from,to)=>{ const a=P(...from), b=P(...to); return Math.atan2(b[1]-a[1],b[0]-a[0])/D2R; };

/* ═══════════ 눈 (기존 6단계 + 2단계) ═══════════ */
{
  const dk=m=>{ const c=2*(1-Math.exp(-m/2.5)), r=-1.5+5.5*(1-Math.exp(-m/9)); return {c,r,v:Math.max(c,r),lead:c>=r?"cone":"rod"}; };
  const dur=a=>21+2.2*a, speed=a=>a/(dur(a)/1000);
  more(KEEP["eye"],{init:{dm:0,sa:10,at:0},acts:{jump:S=>{ S.at=1-S.at; }},goals:[["어둠에 익숙해지는 시간",0],["눈이 뛰어 움직이는 속도",1]],steps:[
    {n:"어둠 적응",k:"직접 해보기",h:"어두운 방에 익숙해져요",legend:SIM,
     b:`<p>밝은 곳에서 어두운 극장에 들어가면 처음엔 아무것도 안 보여요. 몇 분이 지나야 보이기 시작해요.</p><p>원뿔세포가 먼저 적응하고, 더 느린 <b>막대세포</b>가 이어받아요.</p>`,
     c:S=>{ const a=dk(S.dm); return ctl(range("어두운 곳에 있은 시간","dm",S.dm,0,30,1,S.dm+"분","방금 들어옴","30분"))+`<p>${S.dm?`처음보다 약 <b>${big(Math.pow(10,a.v))}배</b> 약한 빛도 느껴요.`:"아직 처음 그대로예요."} ${a.lead==="cone"?"지금은 원뿔세포가 앞서 가요.":"이제는 막대세포가 앞서 가요."}</p>`; },
     r:`막대세포가 앞서는 때는 이 모형에서 약 9분 뒤예요. 사람과 밝기에 따라 달라요.`,
     hud:S=>{ const a=dk(S.dm); return [["어둠 속",S.dm+"분",0],["앞선 세포",a.lead==="cone"?"원뿔세포":"막대세포",1]]; },
     scene:S=>{ const v=seq(16,i=>dk(i*2).v), cur=Math.round(S.dm/2), B=chart(v.map(x=>x*34+4),{sp:36,w:26,d:50,id:"dk",lag:14,tone:i=>i===cur?"violet":dk(i*2).lead==="cone"?"sun":"acc"}); return {B,L:[above(B[cur],`${S.dm}분 · ${dk(S.dm).lead==="cone"?"원뿔":"막대"}세포`,{tone:"sun"}),under(B[0],"처음"),under(B[15],"30분")],V:[[0,0,170]]}; }},
    {n:"빠른 움직임",k:"직접 해보기",h:"눈은 톡톡 뛰어서 움직여요",legend:"그림은 각도를 크게 과장했어요. 시간은 어림식으로 계산했어요.",
     b:`<p>글을 읽을 때 눈은 미끄러지지 않고 <b>톡톡 뛰어요</b>. 이 빠른 움직임을 <b>도약 안구 운동</b>이라고 해요.</p><p>뛰는 동안은 바깥이 거의 느껴지지 않아요.</p>`,
     c:S=>ctl(range("옮길 각도","sa",S.sa,2,40,1,S.sa+"°","작게","크게")+GAP+act("jump",`${S.at?"A":"B"}로 눈 옮기기`))+`<p>${S.sa}°를 옮기는 데 약 <b>${Math.round(dur(S.sa))}ms</b>, 평균 초속 <b>${num(speed(S.sa))}°</b>예요. 1초에 3번 뛰면 눈이 움직이는 시간은 ${pct(3*dur(S.sa)/1000)}예요.</p>`,
     r:`뛰는 시간은 각도에 거의 비례해요(약 21ms + 각도 × 2.2ms). 천천히 따라가는 눈은 훨씬 느려요.`,
     hud:S=>[["걸리는 시간",Math.round(dur(S.sa))+"ms",1],["평균 빠르기","초속 "+num(speed(S.sa))+"°",0]],
     scene:S=>{ const yy=clamp(120*Math.tan(S.sa*D2R/2)*2.6,24,130), tg0=[110,-yy,35], tg1=[110,yy,35], at=S.at?tg1:tg0, e=part("brain2Eye","eye",-250,0,{w:72,d:72,h:72,dir:scrDir([-250,0,36],at)}), t0=part("pack","tA",110,-yy,{w:30,d:30,h:70,m:S.at?"off":"sun"}), t1=part("pack","tB",110,yy,{w:30,d:30,h:70,m:S.at?"sun":"off"}); return {B:[e,t0,t1],L:[above(t0,"A",{tone:S.at?"mute":"sun"}),above(t1,"B",{tone:S.at?"sun":"mute"}),under(e,"눈")],W:[{p:[[110,-yy,3],[110,yy,3]],tone:"road"},{p:[[-205,0,36],[at[0]-24,at[1],36]],tone:"sun",arrow:1,over:1}],V:[[-250,-150,0],[110,150,100]]}; }}
  ]});
}

/* ═══════════ 귀 (기존 5단계 + 2단계) ═══════════ */
{
  const EG=[[0,"겨우 들리는 소리"],[30,"속삭임"],[60,"보통 대화"],[80,"붐비는 길"],[100,"큰 공연장"]];
  const allowMin=e=>480/Math.pow(2,(e-85)/3), tm=m=>m>=480?"8시간 넘게":m>=60?`${f1(m/60)}시간`:m>=1.5?`${Math.round(m)}분`:`${Math.max(1,Math.round(m*60))}초`;
  more(KEEP["ear"],{init:{db:60,vl:94,pr:0},goals:[["데시벨과 소리의 세기",0],["귀가 지치는 시간",1]],steps:[
    {n:"소리 크기",k:"직접 해보기",h:"10 데시벨마다 열 배예요",legend:EX,
     b:`<p>소리의 세기는 <b>데시벨(dB)</b>로 재요. 10dB 오를 때마다 소리의 에너지는 10배가 돼요.</p><p>속삭임과 대화의 차이는 생각보다 커요.</p>`,
     c:S=>{ const near=[...EG].sort((a,b)=>Math.abs(a[0]-S.db)-Math.abs(b[0]-S.db))[0]; return ctl(range("소리의 크기","db",S.db,0,120,5,S.db+"dB","0dB","120dB"))+`<p>0dB보다 에너지가 <b>${big(Math.pow(10,S.db/10))}배</b>예요. 가까운 예는 <b>${near[1]}</b> (${near[0]}dB쯤)</p>`; },
     r:`귀가 느끼는 크기는 10dB에 두 배쯤이에요. 에너지만큼 크게 느끼지는 않아요. 예로 든 소리는 어림값이에요.`,
     hud:S=>[["소리의 크기",S.db+"dB",1],["에너지",big(Math.pow(10,S.db/10))+"배",0]],
     scene:S=>{ const X=[-250,-125,0,125,250].slice(0,5), B=[...EG.map((e,i)=>part("bar","eg"+i,-290+i*100,0,{w:56,d:50,h:Math.max(4,e[0]*1.1),m:"steel",grow:1})),part("bar","me",290,0,{w:56,d:50,h:Math.max(4,S.db*1.1),m:"sun",grow:1,delay:60})]; return {B,L:[...EG.map((e,i)=>i%2?above(B[i],e[1],{tone:"mute"}):under(B[i],e[1])),above(B[5],`${S.db}dB`,{tone:"sun"}),under(B[5],"내 소리",{tone:"sun"})],V:[[-290,0,160],[290,0,160]]}; }},
    {n:"귀의 피로",k:"직접 해보기",h:"크게 들을수록 빨리 지쳐요",legend:"산업 현장 기준을 예로 든 어림값이에요. 사람마다 달라요.",
     b:`<p>달팽이관의 <b>털세포</b>는 크게 오래 흔들리면 쉬어도 안 돌아올 수 있어요. 한 기준은 85dB에서 8시간, 3dB마다 절반이에요.</p>`,
     c:S=>{ const e=S.vl-(S.pr?20:0), m=allowMin(e); return ctl(range("듣는 소리","vl",S.vl,70,115,3,S.vl+"dB","작게","크게")+tog("귀를 막으면",[["pr","귀마개 (약 −20dB)",S.pr]]))+`<p>귀에 닿는 소리는 <b>${e}dB</b>. ${m>=480?"8시간 넘게도 기준 안이에요.":`하루 <b>${tm(m)}</b>까지가 기준이에요.`} 1시간이면 그날 몫의 <b>${pct(60/m)}</b>예요.</p>`; },
     r:`귀마개와 쉬는 시간이 귀를 지키는 쉬운 방법이에요.`,
     hud:S=>{ const e=S.vl-(S.pr?20:0), m=allowMin(e); return [["귀에 닿는 소리",e+"dB",0],["하루 기준",tm(m),1]]; },
     scene:S=>{ const e=S.vl-(S.pr?20:0), m=allowMin(e), dose=60/m, tone=dose<=1?"acc":dose<=4?"sun":"bad", lean=clamp(Math.pow(10,(e-85)/20),.25,3)*12, B=[rect("bed",0,70,500,36,"dark",0),...seq(8,i=>{ const u=-210+i*60; return [oval("cell"+i,u,100,22,26,tone,6),...[-8,0,8].map(dx=>plate(`h${i}_${dx}`,[[u+dx-3,118],[u+dx+3,118],[u+dx+lean+2,174],[u+dx+lean-2,174]],tone,12))]; }).flat()], cl=part("clock","dose",150,-150,{t:Math.min(.99,dose),st:dose>1?"bad":"ok"}); return {B:[...B,cl],L:[tg("hc",-150,60,"털세포",70),tg("hs",-150,196,"흔들리는 털",-20,{tone:"mute"}),under(cl,`1시간 = 몫의 ${pct(dose)}`,{tone:dose>1?"bad":"mute"})],V:[...fr(260,90)]}; }}
  ]});
}

/* ═══════════ 색을 보는 법 ═══════════ */
const COLOR=(()=>{
  const gs=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2);
  const CN=[["파랑 원뿔",420,30,[70,110,235]],["초록 원뿔",534,45,[60,175,95]],["빨강 원뿔",564,50,[225,80,70]]];
  const resp=wl=>CN.map(c=>gs(wl,c[1],c[2]));
  const HUES=[[450,"보라"],[490,"파랑"],[520,"청록"],[565,"초록"],[590,"노랑"],[625,"주황"],[701,"빨강"]], hueOf=wl=>HUES.find(h=>wl<h[0])[1];
  const wl2rgb=w=>{ let r=0,g=0,b=0; if(w<440){ r=(440-w)/60; b=1; } else if(w<490){ g=(w-440)/50; b=1; } else if(w<510){ g=1; b=(510-w)/20; } else if(w<580){ r=(w-510)/70; g=1; } else if(w<645){ r=1; g=(645-w)/65; } else r=1; const f=w<420?.3+.7*(w-380)/40:1; return [r,g,b].map(v=>255*Math.pow(v*f,.8)); };
  const hueName=(r,g,b)=>{ const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2/255, dl=mx-mn; if(mx<40) return "검정"; if(dl<22) return l>.85?"하양":l>.5?"밝은 회색":l>.25?"회색":"어두운 회색";
    let h=mx===r?((g-b)/dl+6)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4; h*=60; const n=h<15||h>=340?"빨강":h<40?"주황":h<70?"노랑":h<95?"연두":h<165?"초록":h<195?"청록":h<255?"파랑":h<290?"보라":"자주"; return (l<.25?"어두운 ":"")+n; };
  const lin=v=>{ v/=255; return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); }, delin=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055);
  // 색을 보는 방식이 다른 눈을 흉내 낸 3×3 행렬(선형 RGB)
  const CVD=[null,[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]];
  const seeAs=(c,k)=>{ if(!k) return c; const l=c.map(lin); return CVD[k].map(m=>clamp(delin(clamp(m[0]*l[0]+m[1]*l[1]+m[2]*l[2],0,1)),0,255)); };
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/441.7*100;
  const VIEW=["대부분","빨강 다름","초록 다름","파랑 다름"], VIEWL=["대부분의 눈","빨강 쪽이 다른 눈","초록 쪽이 다른 눈","파랑 쪽이 다른 눈"];
  const PAIR=[["빨강·초록",[205,50,45],[60,150,60]],["주황·연두",[225,125,30],[130,170,50]],["파랑·보라",[60,80,200],[140,70,170]],["분홍·회색",[230,130,160],[140,140,140]]];
  const LV=[["별빛뿐인 밤","0.001lux"],["보름달 밤","0.2lux"],["가로등 아래","10lux"],["어둑한 방","50lux"],["밝은 방","300lux"],["맑은 날 밖","수만lux"]], RS=[1,.9,.55,.2,.05,0], BR=[.3,.45,.7,.85,1,1];
  const AI=[["빨강",[215,40,40],[.6,.15,0]],["초록",[40,170,70],[.25,.6,0]],["파랑",[40,70,220],[0,0,.6]],["노랑",[240,210,30],[.45,.45,0]]];
  const PIX=[["노랑",[1,1,0]],["하양",[1,1,1]],["청록",[0,1,1]],["자주",[1,0,1]]], DEV=[["휴대폰",.06,1],["모니터",.27,1],["큰 TV",.63,1],["확대한 휴대폰",.06,10]];
  const BG=[["회색",[128,128,128]],["붉은 바탕",[190,70,70]],["푸른 바탕",[60,90,190]],["노란 바탕",[210,190,60]]];
  const px=S=>DEV[S.dv][1]*DEV[S.dv][2]/(S.dd*10)/D2R*60, mode=S=>px(S)/3>=1?0:px(S)>=1?1:2;
  const lamp=[[255,45,45],[45,225,70],[60,90,255]], off=[72,72,80], mixRGB=S=>[S.r,S.g,S.b].map(v=>v*255*S.br/100);
  const aiAt=S=>1-Math.exp(-S.at/10), aiSens=S=>AI[S.ai][2].map(f=>1-f*aiAt(S)), aiRGB=S=>{ const s=aiSens(S); return [235*s[0],235*s[1],235*s[2]]; };
  const dim=S=>[BR[S.lv]*1,RS[S.lv]], dimC=(base,gray,S)=>mixc(base,[gray,gray,gray],RS[S.lv]).map(v=>v*BR[S.lv]);
  const cols=S=>{ const k=S.step; if(k===0) return {c0:CN[0][3],c1:CN[1][3],c2:CN[2][3],cw:wl2rgb(S.wl)};
    if(k===1) return {l0:S.r?lamp[0]:off,l1:S.g?lamp[1]:off,l2:S.b?lamp[2]:off,res:mixRGB(S)};
    if(k===2) return {d0:dimC([215,50,45],25,S),d1:dimC([50,90,215],150,S)};
    if(k===3){ const p=PAIR[S.pr]; return {n0:p[1],n1:p[2],s0:seeAs(p[1],S.vw),s1:seeAs(p[2],S.vw)}; }
    if(k===4) return {a0:AI[S.ai][1],a1:aiRGB(S),s0:CN[2][3],s1:CN[1][3],s2:CN[0][3]};
    if(k===5){ const o={pr:[235,40,40],pg:[40,205,75],pb:[55,95,245],pd:[26,28,34]}; PIX.forEach((p,i)=>o["px"+i]=p[1].map(v=>v?232:22)); return o; }
    return {g0:BG[0][1],g1:BG[S.bg][1],gc:[140,140,140]}; };
  const pc=S=>paintRGB(cols(S));
  const base=(S,id)=>rect("gnd"+id,0,20,430,10,"dark",0);
  return {id:"color",title:"색을 보는 법",sub:"세 종류의 원뿔세포가 비율을 비교해 색을 만들어요.",legend:SIM,key:"원뿔세포 삼원색 색맹 색각 보색 잔상 RGB 픽셀 시신경 파장",
    init:()=>({step:0,wl:560,r:1,g:1,b:0,br:100,lv:3,vw:1,pr:0,ai:0,at:12,dv:1,dd:50,bg:1,ms:0}), enter:S=>{ S.ms=0; },
    acts:{measure:S=>{ S.ms=1-S.ms; }},
    goals:[["세 원뿔과 색 반응",0],["빛 섞기",1],["어두울 때의 색",2],["색을 보는 방식",3],["보색 잔상",4],["화면의 색",5],["주변과 색",6]],
    hud:S=>{ const k=S.step; if(k===0){ const r=resp(S.wl); return [["빛의 파장",S.wl+"nm",0],["가장 센 원뿔",CN[argmax(r)][0],1]]; }
      if(k===1){ const m=mixRGB(S).map(Math.round); return [["섞인 색",hueName(...m),1],["R G B",m.join(" "),0]]; }
      if(k===2) return [["밝기",LV[S.lv][0],0],["원뿔이 일하는 비율",pct(1-RS[S.lv]),1]];
      if(k===3){ const p=PAIR[S.pr], d=dist(seeAs(p[1],S.vw),seeAs(p[2],S.vw)); return [["보는 방식",VIEWL[S.vw],0],["두 색의 차이",Math.round(d)+" / 100",1]]; }
      if(k===4) return [["바라본 시간",S.at+"초",0],["지친 정도",pct(aiAt(S)),1]];
      if(k===5) return [["한 칸이 눈에 차지하는 크기",f1(px(S))+"′",0],["보이는 것",["알갱이","한 칸 한 칸","섞인 한 색"][mode(S)],1]];
      return [["양쪽 회색","같은 값 140",1],["바탕",BG[S.bg][0],0]]; },
    steps:[
      {n:"세 원뿔",k:"직접 해보기",h:"파장마다 반응이 달라요",
       b:`<p>망막의 <b>원뿔세포</b>는 세 종류예요. 파랑, 초록, 빨강 쪽 빛에 가장 잘 반응해요.</p><p>뇌는 셋의 반응 비율을 보고 색을 정해요.</p>`,
       c:S=>{ const r=resp(S.wl).map(v=>Math.round(v*100)); return pc(S)+ctl(range("빛의 파장","wl",S.wl,400,700,5,S.wl+"nm","보라 쪽","빨강 쪽"))+`<p><b>${hueOf(S.wl)}</b> 빛이에요. 파랑 원뿔 ${r[0]}%, 초록 원뿔 ${r[1]}%, 빨강 원뿔 ${r[2]}%로 반응해요.</p>`; },
       r:`세 곡선은 많이 겹쳐요. 초록과 빨강 원뿔의 차이로 노랑과 주황을 가려요.`,
       hud:S=>{ const r=resp(S.wl); return [["빛의 파장",S.wl+"nm",0],["가장 센 원뿔",CN[argmax(r)][0],1]]; },
       scene:S=>{ const r=resp(S.wl), B=[rect("gnd",0,20,430,10,"dark",0),rect("sw",250,150,70,70,"cw",0)], L=[tg("swl",250,95,"빛의 색",24)]; CN.forEach((c,i)=>{ const u=-130+i*130, H=6+r[i]*96; B.push(rect("st"+i,u,40,12,36,"dark",0),plate("cone"+i,[[u-24,58],[u+24,58],[u+8,118],[u-8,118]],"c"+i,0),rect("bar"+i,u,128+H/2,40,H,"c"+i,6)); L.push(tg("cl"+i,u,20,c[0],24)); }); return {B,L,V:fr(300,130)}; }},
      {n:"빛 섞기",k:"직접 해보기",h:"세 가지 빛을 섞어 봐요",
       b:`<p>화면은 빨강, 초록, 파랑 빛만 켜고 꺼서 모든 색을 만들어요. 빛은 섞을수록 밝아져요.</p><p>켜는 빛을 바꿔 보세요.</p>`,
       c:S=>{ const m=mixRGB(S).map(Math.round), on=[S.r&&"빨강",S.g&&"초록",S.b&&"파랑"].filter(Boolean); return pc(S)+ctl(tog("켜는 빛",[["r","빨강",S.r],["g","초록",S.g],["b","파랑",S.b]])+range("밝기","br",S.br,20,100,10,S.br+"%","어둡게","밝게"))+`<p>${on.length?on.join(" + "):"켠 빛이 없어요"} → <b>${on.length?hueName(...m):"검정"}</b> (R ${m[0]}, G ${m[1]}, B ${m[2]})</p>`; },
       r:`빨강과 초록이 노랑이 되는 건 두 원뿔을 함께 자극하기 때문이에요. 물감은 섞을수록 어두워져서 달라요.`,
       hud:S=>{ const m=mixRGB(S).map(Math.round); return [["섞인 색",m.some(v=>v>=40)?hueName(...m):"검정",1],["R G B",m.join(" "),0]]; },
       scene:S=>{ const on=[S.r,S.g,S.b], B=[rect("res",110,130,200,170,"res",0),...[0,1,2].map(i=>oval("lamp"+i,-190,200-i*70,28,28,"l"+i,0))], L=[tg("rn",110,250,"섞인 색",0),...[0,1,2].map(i=>tg("ln"+i,-262,200-i*70,["빨강 빛","초록 빛","파랑 빛"][i],0))], W=[0,1,2].map(i=>ln([[-156,200-i*70],[8,130]],on[i]?"sun":"mute",1)); return {B,L,W,V:fr(300,130)}; }},
      {n:"어두운 곳",k:"직접 해보기",h:"불을 줄이면 색이 사라져요",legend:EX,
       b:`<p>어두워지면 원뿔세포는 일을 멈추고 <b>막대세포</b>가 이어받아요. 막대세포는 색을 구별하지 못해요.</p><p>밝기를 바꿔 보세요.</p>`,
       c:S=>pc(S)+ctl(range("주변 밝기","lv",S.lv,0,5,1,LV[S.lv][0],"깜깜해요","대낮"))+`<p>밝기는 ${LV[S.lv][1]}쯤이에요. 모형에서는 원뿔세포가 <b>${pct(1-RS[S.lv])}</b>쯤 일하고, 나머지는 막대세포가 맡아요.</p>`,
       r:`어두울 때 빨강은 더 어둡게, 파랑은 비교적 밝게 보여요. 푸르킨예 효과라고 해요.`,
       hud:S=>[["밝기",LV[S.lv][0],0],["원뿔이 일하는 비율",pct(1-RS[S.lv]),1]],
       scene:S=>{ const c=1-RS[S.lv], B=[rect("gnd",0,20,430,10,"dark",0),rect("d0",-150,125,100,100,"d0",0),rect("d1",-30,125,100,100,"d1",0),rect("cb",90,40+(8+c*100)/2,50,8+c*100,"sun",0),rect("rb",215,40+(8+RS[S.lv]*100)/2,50,8+RS[S.lv]*100,"acc",0)]; return {B,L:[tg("dl0",-150,70,"빨간 물체",30),tg("dl1",-30,70,"파란 물체",30),tg("dl2",90,40,"원뿔세포",30),tg("dl3",215,40,"막대세포",80)],V:fr(260,100)}; }},
      {n:"다르게 보기",k:"직접 해보기",h:"색을 보는 방식은 달라요",legend:"비슷하게 흉내 낸 모형이에요. 검사가 아니에요.",
       b:`<p>원뿔세포의 반응이 조금 다르면 닮아 보이는 색이 생겨요. 병이 아니라 <b>색을 보는 방식의 차이</b>예요.</p>`,
       c:S=>{ const p=PAIR[S.pr], a=Math.round(dist(p[1],p[2])), b=Math.round(dist(seeAs(p[1],S.vw),seeAs(p[2],S.vw))); return pc(S)+ctl(picks("보는 방식","vw",VIEW,S.vw)+picks("두 색","pr",PAIR.map(x=>x[0]),S.pr))+`<p>${p[0]}의 차이: ${a} → <b>${b}</b>. ${b<a*.6?"이 눈에는 닮아 보여요.":"크게 달라지지 않아요."}</p>`; },
       r:`글자와 모양도 함께 쓰면 누구나 편해요.`,
       hud:S=>{ const p=PAIR[S.pr]; return [["보는 방식",VIEWL[S.vw],0],["두 색의 차이",Math.round(dist(seeAs(p[1],S.vw),seeAs(p[2],S.vw)))+" / 100",1]]; },
       scene:S=>{ const p=PAIR[S.pr], d0=Math.round(dist(p[1],p[2])), d1=Math.round(dist(seeAs(p[1],S.vw),seeAs(p[2],S.vw))); return {B:[rect("n0",-230,130,80,100,"n0",0),rect("n1",-140,130,80,100,"n1",0),rect("s0",140,130,80,100,"s0",0),rect("s1",230,130,80,100,"s1",0)],L:[tg("nl",-185,205,"그대로",0),tg("nd",-185,50,`차이 ${d0}`,30,{tone:"mute"}),tg("sl",185,205,VIEWL[S.vw],0),tg("sd",185,50,`차이 ${d1}`,30,{tone:d1<d0*.6?"bad":"mute"})],W:[ln([[-70,130],[70,130]],"sun",1)],V:fr(290,100)}; }},
      {n:"보색 잔상",k:"직접 해보기",h:"한참 보면 반대색이 남아요",legend:EX,
       b:`<p>한 색을 오래 보면 그 원뿔이 지쳐요. 흰 곳을 보면 <b>보색 잔상</b>이 남아요.</p>`,
       c:S=>{ const s=aiSens(S); return pc(S)+ctl(picks("바라볼 색","ai",AI.map(a=>a[0]),S.ai)+range("바라본 시간","at",S.at,0,30,1,S.at+"초","잠깐","30초"))+`<p>원뿔 민감도는 ${Math.round(s[0]*100)}%, ${Math.round(s[1]*100)}%, ${Math.round(s[2]*100)}%예요. 흰 곳에는 <b>${S.at<2?"잔상이 거의 없어요":hueName(...aiRGB(S).map(Math.round))+" 기운"}</b>이 보여요.</p>`; },
       r:`왼쪽 색을 20초쯤 본 뒤 오른쪽 흰 곳을 보세요.`,
       hud:S=>[["바라본 시간",S.at+"초",0],["지친 정도",pct(aiAt(S)),1]],
       scene:S=>{ const s=aiSens(S), B=[rect("gnd",0,20,430,10,"dark",0),rect("a0",-190,150,110,110,"a0",0),rect("a1",190,150,110,110,"a1",0),...[0,1,2].map(i=>rect("sn"+i,-50+i*50,40+(8+s[i]*60)/2,30,8+s[i]*60,"s"+i,0))]; return {B,L:[tg("al0",-190,215,AI[S.ai][0]+" 네모",0),tg("al1",190,215,"흰 네모 (잔상)",0),tg("al2",0,20,"원뿔의 민감도",26)],W:[ln([[-120,150],[120,150]],"sun",1)],V:fr(300,110)}; }},
      {n:"화면의 색",k:"직접 해보기",h:"화면은 작은 세 알갱이예요",legend:"1′(1/60°)보다 작은 것은 눈이 따로 보기 어렵다고 어림했어요.",
       b:`<p>화면의 한 칸(<b>픽셀</b>)은 빨강, 초록, 파랑 알갱이 셋이에요. 눈은 가까이 모인 알갱이를 한 색으로 섞어 봐요.</p>`,
       c:S=>pc(S)+ctl(picks("화면","dv",DEV.map(d=>d[0]),S.dv)+range("눈과의 거리","dd",S.dd,10,150,5,S.dd+"cm","가까이","멀리"))+`<p>한 칸은 <b>${f1(px(S))}′</b>, 알갱이는 ${f1(px(S)/3)}′로 보여요. ${["알갱이가 하나씩 보여요.","한 칸 한 칸은 보이지만 알갱이는 섞여요.","칸도 섞여서 매끈한 한 색으로 보여요."][mode(S)]}</p>`,
       r:`카메라 센서도 칸마다 한 색만 받고, 나머지는 이웃 칸으로 채워요. optics 앱에서 이어서 봐요.`,
       hud:S=>[["한 칸의 크기",f1(px(S))+"′",0],["보이는 것",["알갱이","한 칸 한 칸","섞인 한 색"][mode(S)],1]],
       scene:S=>{ const m=mode(S), B=[], L=[]; PIX.forEach((p,i)=>{ const u=-150+i*100; if(m===0) p[1].forEach((on,k)=>B.push(rect(`px${i}_${k}`,u-30+k*30,130,26,110,on?["pr","pg","pb"][k]:"pd",0))); else B.push(rect("px"+i,u,130,m===1?88:100,m===1?100:110,"px"+i,0)); L.push(tg("pl"+i,u,60,p[0],28)); }); return {B,L,V:fr(240,100)}; }},
      {n:"주변의 색",k:"직접 해보기",h:"같은 회색이 달라 보여요",legend:"느끼는 정도는 사람과 화면에 따라 달라요.",
       b:`<p>가운데 회색은 양쪽이 똑같아요. 그런데 주변 색에 따라 다르게 느껴질 수 있어요.</p><p>뇌는 색을 주변과 견주어 판단해요.</p>`,
       c:S=>pc(S)+ctl(picks("오른쪽 바탕","bg",BG.map(b=>b[0]),S.bg)+act("measure",S.ms?"다시 떨어뜨리기":"붙여서 비교하기"))+`<p>${S.ms?"붙여 보면 두 회색은 같은 값(R 140, G 140, B 140)이에요.":S.bg?`${BG[S.bg][0]} 위의 회색은 바탕과 <b>반대 기운</b>으로 느껴질 수 있어요.`:"양쪽 바탕이 같으면 똑같이 보여요."}</p>`,
       r:`옷이나 사진도 불빛에 따라 달라 보여요. 색을 고를 때는 같은 불빛 아래에서 확인해요.`,
       hud:S=>[["양쪽 회색","같은 값 140",1],["바탕",BG[S.bg][0],0]],
       scene:S=>{ const u=S.ms?36:115; return {B:[rect("g0",-115,130,220,200,"g0",-6),rect("g1",115,130,220,200,"g1",-6),rect("c0",-u,130,66,66,"gc",6),rect("c1",u,130,66,66,"gc",6)],L:[tg("gl0",-115,238,"회색 바탕",0),tg("gl1",115,238,BG[S.bg][0],0),tg("gl2",0,40,S.ms?"맞붙인 두 회색":"가운데 회색",30,{tone:"sun"})],V:fr(240,110)}; }}
    ]};
})();

/* ═══════════ 입체로 보는 법 ═══════════ */
const DEPTH=(()=>{
  const EB=6, V3=300, ang=(b,d)=>2*Math.atan(b/2/d)/D2R, fm=v=>v>=100?`${f1(v/100)}m`:`${Math.round(v)}cm`;
  const BS=[["좁은 눈 3cm",3],["사람 눈 6cm",6],["넓은 눈 12cm",12]];
  const CUE=[["단서 없음","같은 크기의 둘이 나란히 있어요. 어느 쪽이 멀리 있는지 알 수 없어요."],["겹침","앞의 것이 뒤의 것을 가려요. 가려진 쪽이 더 멀리 있다고 느껴요."],["크기","같은 물건이라면 작게 보이는 쪽이 더 멀리 있다고 느껴요."],["선이 모여요","선이 한 점으로 모이면 좁은 쪽이 더 멀리 있다고 느껴요."]];
  const zOf=p=>V3*EB/(EB-p), DM=[50,200,2000];
  const D7=[3,10,30,100,300], AC=[["아주 예민 (20″)",20],["보통 (60″)",60]], dd=(d,ac)=>d*d*(AC[ac][1]/206265)/(EB/100);
  const dlog=v=>Math.max(6,(Math.log10(v)+3.2)*26), fmd=v=>v<.01?"1cm 안쪽":v<1?`${Math.round(v*100)}cm`:v<10?`${f1(v)}m`:`${num(v)}m`;
  const bear=()=>{ const a=Math.atan(EB/2/40)/D2R-Math.atan(EB/2/400)/D2R; return a; };
  const eye=(id,x,y,o={})=>part("brain2Eye",id,x,y,{dir:30,...o});
  return {id:"depth",title:"입체로 보는 법",sub:"두 눈의 작은 어긋남으로 거리를 알아내요.",legend:EX,key:"입체 시차 양안 깊이 원근 3D 영화 거리 운동 시차",
    init:()=>({step:0,ey:2,dz:60,bs:1,bm:3,cu:0,pp:0,gl:1,mv:10,dm:30,ac:0}), enter:S=>{},
    goals:[["두 눈의 위치",0],["시차 계산",1],["한 눈 단서",3],["3D 영화의 원리",4],["움직이며 보기",5],["두 눈 단서의 한계",6]],
    hud:S=>{ const k=S.step;
      if(k===0) return [["보는 눈",["왼눈","오른눈","두 눈"][S.ey],0],["공과 탑의 어긋남",S.ey===2?f1(2*bear())+"°":f1(bear())+"°",1]];
      if(k===1) return [["거리",fm(S.dz),0],["시선 사이의 각",f1(ang(EB,S.dz))+"°",1]];
      if(k===2) return [["눈 사이",BS[S.bs][1]+"cm",0],["시선 사이의 각",f2(ang(BS[S.bs][1],S.bm*100))+"°",1]];
      if(k===3) return [["단서",CUE[S.cu][0],1]];
      if(k===4){ const p=S.pp/10; return [["화면 위 간격",f1(p)+"cm",0],["보이는 거리",S.gl?fm(zOf(p)):"입체가 아니에요",1]]; }
      if(k===5) return [["머리를 옮긴 거리",Math.abs(S.mv)+"cm",0],["가까운 물체의 움직임",f1(Math.atan(Math.abs(S.mv)/DM[0])/D2R)+"°",1]];
      return [["거리",S.dm+"m",0],["알아챌 깊이 차이",fmd(dd(S.dm,S.ac)),1]]; },
    steps:[
      {n:"두 눈의 위치",k:"직접 해보기",h:"눈마다 보이는 모습이 달라요",legend:"그림은 간격을 크게 그렸어요. 가까운 공은 40cm, 탑은 4m로 계산했어요.",
       b:`<p>두 눈은 6cm쯤 떨어져 있어서, 같은 물건을 조금 다른 쪽에서 봐요. 가까운 것일수록 두 그림이 더 어긋나요.</p><p>눈을 하나씩 감아 보세요.</p>`,
       c:S=>ctl(picks("뜬 눈","ey",["왼눈","오른눈","두 눈"],S.ey))+`<p>${S.ey===0?`왼눈에는 공이 탑보다 <b>${f1(bear())}° 오른쪽</b>에 보여요.`:S.ey===1?`오른눈에는 공이 탑보다 <b>${f1(bear())}° 왼쪽</b>에 보여요.`:`두 그림이 <b>${f1(2*bear())}°</b>쯤 어긋나요. 뇌는 이 차이로 거리를 알아요.`}</p>`,
       r:`팔을 뻗어 손가락을 세우고 눈을 번갈아 감아 보세요. 손가락이 먼 물건 앞에서 펄쩍 뛰어요.`,
       hud:S=>[["보는 눈",["왼눈","오른눈","두 눈"][S.ey],0],["공과 탑의 어긋남",S.ey===2?f1(2*bear())+"°":f1(bear())+"°",1]],
       scene:S=>{ const L0=S.ey!==1, R0=S.ey!==0, eL=eye("eL",-270,-55,{shut:!L0}), eR=eye("eR",-270,55,{shut:!R0}), ball={id:"ball",...CYL,x:-75,y:-15,z:0,w:30,d:30,h:56,tone:"sun"}, tw=part("tower","tw",250,0,{w:64,d:64,h:130}), W=[]; for(const [ok,y] of [[L0,-55],[R0,55]]) if(ok) W.push({p:[[-240,y,28],[-75,0,28]],tone:"sun",arrow:1,over:1},{p:[[-240,y,28],[218,0,28]],tone:"mute"}); return {B:[eL,eR,ball,tw],L:[under(eL,"왼눈",{tone:L0?"sun":"mute"}),under(eR,"오른눈",{tone:R0?"sun":"mute"}),above(ball,"공 (가까워요)",{tone:"sun"}),above(tw,"탑 (멀어요)",{tone:"mute"})],W,V:[[-300,-100,0],[250,100,140]]}; }},
      {n:"시차 계산",k:"직접 해보기",h:"가까울수록 각이 커져요",
       b:`<p>두 눈에서 물체로 그은 선은 한 점에서 만나요. 이 <b>시선 사이의 각</b>은 가까울수록 커요.</p><p>각 = 2 × atan(3cm ÷ 거리)로 계산해요.</p>`,
       c:S=>ctl(range("물체까지의 거리","dz",S.dz,20,600,10,fm(S.dz),"20cm","6m"))+`<p>2 × atan(3 ÷ ${S.dz}) = <b>${f1(ang(EB,S.dz))}°</b>예요. 거리가 두 배면 각은 거의 반이 돼요.</p>`,
       r:`눈 사이를 약 6cm로 잡았어요. 눈 근육이 눈을 모으는 정도도 뇌가 거리 단서로 써요.`,
       hud:S=>[["거리",fm(S.dz),0],["시선 사이의 각",f1(ang(EB,S.dz))+"°",1]],
       scene:S=>{ const th=ang(EB,S.dz), xb=-200+60*Math.log2(S.dz/20), e0=eye("eL",-300,-55), e1=eye("eR",-300,55), ball={id:"ball",...CYL,x:xb-15,y:-15,z:0,w:30,d:30,h:56,tone:"sun"}, bar=part("bar","th",250,0,{w:50,d:50,h:Math.max(6,th*8),m:"sun",grow:1}); return {B:[e0,e1,ball,bar],L:[under(e0,"왼눈"),under(e1,"오른눈"),above(ball,fm(S.dz),{tone:"sun"}),above(bar,f1(th)+"°",{tone:"sun"}),under(bar,"시선 사이의 각")],W:[-55,55].map(y=>({p:[[-270,y,28],[xb,0,28]],tone:"sun",arrow:1,over:1})),V:[[-300,-100,0],[250,100,160]]}; }},
      {n:"눈 사이 간격",k:"직접 해보기",h:"눈이 멀수록 각이 커져요",legend:EX,
       b:`<p>두 눈이 멀리 떨어져 있으면 각이 더 커서 깊이를 알아채기 쉬워요.</p>`,
       c:S=>ctl(picks("눈 사이","bs",BS.map(b=>b[0]),S.bs)+range("물체까지","bm",S.bm,1,20,1,S.bm+"m","1m","20m"))+`<p>${BS[S.bs][1]}cm 간격이면 ${S.bm}m 앞 물체의 각은 <b>${f2(ang(BS[S.bs][1],S.bm*100))}°</b>예요. 간격이 두 배면 각도 거의 두 배예요.</p>`,
       r:`토끼처럼 눈이 옆에 달리면 겹치는 곳이 좁아요. 대신 사방을 봐요.`,
       hud:S=>[["눈 사이",BS[S.bs][1]+"cm",0],["시선 사이의 각",f2(ang(BS[S.bs][1],S.bm*100))+"°",1]],
       scene:S=>{ const b=BS[S.bs][1], th=BS.map(x=>ang(x[1],S.bm*100)), mx=th[2], e0=eye("eL",-250,-b*6,{w:30,d:30,h:30}), e1=eye("eR",-250,b*6,{w:30,d:30,h:30}), ball={id:"ball",...CYL,x:-45,y:-15,z:0,w:30,d:30,h:40,tone:"sun"}, bars=BS.map((x,i)=>part("bar","b"+i,130,-120+i*120,{w:50,d:50,h:Math.max(6,th[i]/mx*130),m:i===S.bs?"sun":"steel",grow:1})); return {B:[e0,e1,ball,...bars],L:[{id:"bl",x:-250,y:0,z:0,dy:56,text:`눈 사이 ${b}cm`,tone:"sun"},...bars.map((x,i)=>above(x,f2(th[i])+"°",{tone:i===S.bs?"sun":"mute"})),...bars.map((x,i)=>under(x,BS[i][1]+"cm"))],W:[-1,1].map(s=>({p:[[-238,s*b*6,15],[-60,0,15]],tone:"sun",arrow:1,over:1})),V:[[-290,-170,0],[200,170,140]]}; }},
      {n:"한 눈 단서",k:"직접 해보기",h:"한 눈으로도 거리를 알아요",
       b:`<p>한 눈을 감아도 깊이를 느껴요. 그림 한 장에도 <b>거리 단서</b>가 숨어 있어요.</p><p>단서를 하나씩 바꿔 보세요.</p>`,
       c:S=>ctl(picks("단서","cu",CUE.map(c=>c[0]),S.cu))+`<p>${CUE[S.cu][1]} ${S.cu?"어느 쪽이 먼가요? <b>A가 더 가깝고, B가 더 멀게</b> 느껴져요.":""}</p>`,
       r:`화가가 평평한 종이에 깊이를 그리는 방법이 이 단서들이에요. 멀리서는 이 단서가 더 중요해져요.`,
       hud:S=>[["단서",CUE[S.cu][0],1]],
       scene:S=>{ const k=S.cu, sz=[[44,70,44,70],[44,70,44,70],[56,92,28,46],[44,70,44,70]][k], pos=[[[0,-90],[0,90]],[[30,30],[-20,-20]],[[0,-100],[0,100]],[[170,0],[-190,0]]][k], a=part("person","pa",pos[0][0],pos[0][1],{w:sz[0],d:sz[0],h:sz[1],m:"acc"}), b=part("person","pb",pos[1][0],pos[1][1],{w:sz[2],d:sz[2],h:sz[3],m:"sun"}), W=k===3?[{p:[[280,-150,2],[-270,-34,2]],tone:"solid"},{p:[[280,150,2],[-270,34,2]],tone:"solid"}]:[]; return {B:[a,b],L:[above(a,"A",{tone:"acc"}),above(b,"B",{tone:"sun"})],W,V:[[-270,-150,0],[280,150,100]]}; }},
      {n:"3D 영화",k:"직접 해보기",h:"안경이 눈마다 다른 그림을 줘요",legend:"가로 방향을 10배 늘려서 그렸어요. 화면까지 3m, 눈 사이 6cm로 계산했어요.",
       b:`<p>3D 영화는 화면에 두 장의 그림을 겹쳐 틀어요. 안경이 왼눈에는 왼쪽 그림만, 오른눈에는 오른쪽 그림만 보내 줘요.</p>`,
       c:S=>{ const p=S.pp/10, z=zOf(p); return ctl(picks("안경","gl",["안 써요","써요"],S.gl)+range("화면 위 두 그림의 간격","pp",S.pp,-40,45,5,(p>0?"+":"")+f1(p)+"cm","엇갈려요","벌어져요"))+`<p>${!S.gl?"안경이 없으면 두 눈이 두 그림을 다 봐서 <b>겹쳐 보여요</b>.":p===0?"간격이 0이면 물체가 <b>화면 위</b>에 있어요.":p<0?`그림이 엇갈리면 물체가 <b>화면 앞 ${fm(z)}</b>쯤에 튀어나와 보여요.`:`그림이 벌어지면 물체가 <b>화면 뒤 ${fm(z)}</b>쯤으로 들어가 보여요.`}</p>`; },
       r:`간격이 눈 사이(6cm)를 넘으면 두 눈이 바깥쪽으로 벌어져야 해서 볼 수가 없어요. 영화는 이 한계 안에서 만들어요.`,
       hud:S=>{ const p=S.pp/10; return [["화면 위 간격",(p>0?"+":"")+f1(p)+"cm",0],["보이는 거리",S.gl?fm(zOf(p)):"입체가 아니에요",1]]; },
       scene:S=>{ const p=S.pp/10, z=zOf(p), xo=clamp(270-1.18*z,-330,270), far=270-1.18*z<-330, scr={id:"scr",x:-96,y:-160,z:0,w:12,d:320,h:110,tone:"dark"}, e0=eye("eL",270,30,{z:28,w:44,d:44,h:44,dir:scrDir([270,30,50],[170,0,50])}), e1=eye("eR",270,-30,{z:28,w:44,d:44,h:44,dir:scrDir([270,-30,50],[170,0,50])}), yl=5*p, yr=-5*p, dl={id:"dl",...CYL,x:-84,y:yl-9,z:41,w:18,d:18,h:18,tone:"acc"}, dr={id:"dr",...CYL,x:-84,y:yr-9,z:41,w:18,d:18,h:18,tone:"sun"}, ball={id:"ball",...CYL,x:xo-15,y:-15,z:35,w:30,d:30,h:30,tone:"bad"}, W=[];
         if(S.gl){ W.push({p:[[248,30,50],[xo,0,50]],tone:"acc",arrow:1,over:1},{p:[[248,-30,50],[xo,0,50]],tone:"sun",arrow:1,over:1}); }
         else for(const [ey,c] of [[30,"mute"],[-30,"mute"]]) W.push({p:[[248,ey,50],[-84,yl,50]],tone:c},{p:[[248,ey,50],[-84,yr,50]],tone:c});
         return {B:[scr,e0,e1,dl,dr,...(S.gl?[ball]:[])],L:[{id:"scl",x:-90,y:170,z:110,dy:-26,text:"화면",tone:"mute"},{id:"eyl",x:270,y:0,z:0,dy:50,text:"두 눈",tone:"mute"},...(S.gl?[above({...ball,w:30,d:30,h:30},far?"더 멀리":fm(z),{tone:"sun"})]:[{id:"dbl",x:-84,y:0,z:110,dy:-26,text:"두 그림이 겹쳐 보여요",tone:"bad"}])],W,V:[[300,-70,0],[-340,70,120]]}; }},
      {n:"움직이며",k:"직접 해보기",h:"머리를 움직이면 거리를 알아요",
       b:`<p>머리를 옆으로 움직이면 가까운 물체는 많이, 먼 물체는 조금 움직여 보여요. 이를 <b>운동 시차</b>라고 해요.</p>`,
       c:S=>{ const a=DM.map(d=>Math.atan(Math.abs(S.mv)/d)/D2R); return ctl(range("머리를 옮긴 거리","mv",S.mv,-20,20,2,(S.mv>0?"오른쪽 ":S.mv<0?"왼쪽 ":"")+Math.abs(S.mv)+"cm","왼쪽","오른쪽"))+`<p>가까운 손가락(50cm)은 <b>${f1(a[0])}°</b>, 방 안의 벽(2m)은 ${f1(a[1])}°, 먼 산(20m)은 ${f2(a[2])}°만 움직여 보여요.</p>`; },
       r:`한 눈만으로도 되는 단서예요. 새나 동물이 머리를 까딱이며 보는 것도 이 때문이에요.`,
       hud:S=>[["머리를 옮긴 거리",Math.abs(S.mv)+"cm",0],["가까운 물체의 움직임",f1(Math.atan(Math.abs(S.mv)/DM[0])/D2R)+"°",1]],
       scene:S=>{ const me=part("person","me",-270,S.mv*4,{w:36,d:36,h:64}), o=[part("pack","o0",-110,0,{w:30,d:30,h:30,m:"sun"}),part("tower","o1",40,0,{w:50,d:50,h:80}),part("tower","o2",230,0,{w:80,d:80,h:150})], a=DM.map(d=>Math.atan(Math.abs(S.mv)/d)/D2R); return {B:[me,...o],L:[above(me,"나"),...o.map((b,i)=>(i===1?under:above)(b,`${fm(DM[i])} · ${f1(a[i])}°`,{tone:["sun","ok","mute"][i]}))],W:[{p:[[-270,-90,2],[-270,90,2]],tone:"road"},...o.map((b,i)=>({p:[[-250,S.mv*4,20],[b.x+b.w/2,0,20]],tone:["sun","acc","mute"][i],over:1}))],V:[[-300,-110,0],[270,110,160]]}; }},
      {n:"한계 거리",k:"직접 해보기",h:"멀면 깊이를 못 맞혀요",legend:"눈 사이 6cm로 계산한 어림값이에요. 사람마다 달라요.",
       b:`<p>멀수록 두 눈의 어긋남이 작아져서, 알아챌 수 있는 <b>깊이 차이</b>는 거리의 제곱으로 커져요.</p>`,
       c:S=>{ const v=dd(S.dm,S.ac); return ctl(range("물체까지의 거리","dm",S.dm,1,300,1,S.dm+"m","1m","300m")+picks("깊이를 보는 힘","ac",AC.map(a=>a[0]),S.ac))+`<p>${S.dm}m 앞에서 <b>${fmd(v)}</b>보다 작은 차이는 못 가려요. ${v/S.dm>.3?"한 눈 단서가 맡아요.":"두 눈이 아직 도움이 돼요."}</p>`; },
       r:`깊이 차이 = 거리² × 각의 한계 ÷ 눈 사이로 계산했어요.`,
       hud:S=>[["거리",S.dm+"m",0],["알아챌 깊이 차이",fmd(dd(S.dm,S.ac)),1]],
       scene:S=>{ const B=D7.map((d,i)=>part("bar","d"+i,-330+i*125,0,{w:46,d:46,h:dlog(dd(d,S.ac)),m:"acc",grow:1})), me=part("bar","dme",335,0,{w:46,d:46,h:dlog(dd(S.dm,S.ac)),m:"sun",grow:1}); return {B:[...B,me],L:[...B.map((b,i)=>under(b,D7[i]+"m")),...B.map((b,i)=>above(b,fmd(dd(D7[i],S.ac)),{tone:"mute"})),above(me,fmd(dd(S.dm,S.ac)),{tone:"sun"}),under(me,`내 ${S.dm}m`,{tone:"sun"})],V:[[-290,0,160],[330,0,0]]}; }}
    ]};
})();

/* ═══════════ 균형과 움직임 ═══════════ */
const BALANCE=(()=>{
  const RING=[["도리도리","머리를 좌우로 돌릴 때","수평 고리"],["끄덕끄덕","머리를 앞뒤로 숙일 때","앞뒤로 선 고리"],["갸웃갸웃","머리를 옆으로 기울일 때","옆으로 선 고리"]];
  const rate=(w,s)=>clamp(Math.round(100+s*.5*w),0,400);
  const W4=(S)=>{ const R=.2*(S.ec?0:1)+(S.fm?.25:.6)+.2; return 1/R; };
  const SC=[["버스 책 읽기",.1,1],["창밖 보기",1,1],["VR 달리기",1,0],["창 없는 방",.1,1]];
  const mis=S=>Math.abs(SC[S.sc][1]-SC[S.sc][2])*S.sm/3;
  // 한 방향으로 도는 몸의 신호: 높은 필터(시간 상수 6초)로 계산해요.
  const spin=memo(T=>{ const out=[], dt=.5, tau=6, W=180; let s=0, wp=0; for(let k=1;k<=60;k++){ const t=k*dt, w=t<=T?W:0; s+=(w-wp)-s*dt/tau; wp=w; if(k%2===0) out.push(s); } return out; });
  const revSec=T=>{ const o=spin(T); let n=0; for(let i=Math.max(0,T);i<o.length;i++) if(o[i]<-18) n++; return n; };
  const fmt=v=>f1(v);
  const rot=(pts,th)=>{ const c=Math.cos(th*D2R), s=Math.sin(th*D2R); return pts.map(([u,v])=>[u*c-(v-130)*s,130+u*s+(v-130)*c]); };
  const clk=(S,k)=>f1(S[k]);
  return {id:"balance",title:"균형과 움직임",sub:"귀 속 물과 돌 가루가 머리의 움직임을 알려 줘요.",legend:EX,key:"균형 전정 반고리관 이석 멀미 어지러움 평형",
    init:()=>({step:0,bs:0,w:60,tl:20,ec:0,fm:0,sc:0,sm:2,sp:8,tO:0,tC:0,tm:0}), enter:S=>{},
    acts:{clk:(S,dt)=>{ const k=S.tm?"tC":"tO"; S[k]+=dt; if(S[k]>=60) return false; }, reset:S=>{ S.tO=0; S.tC=0; }},
    goals:[["귀 속 세 고리",0],["돌 때 신호가 달라져요",1],["기울기와 가속",2],["눈과 발이 돕는 일",3],["멀미가 나는 까닭",4],["돌고 서면 어지러운 까닭",5],["한 발 서기 실험",6]],
    hud:S=>{ const k=S.step;
      if(k===0) return [["고른 고리",RING[S.bs][0],1],["고리 수","3개",0]];
      if(k===1) return [["오른귀 신호",rate(S.w,1)+"번/초",1],["왼귀 신호",rate(S.w,-1)+"번/초",0]];
      if(k===2) return [["기울인 각",S.tl+"°",0],["돌 가루가 받는 힘","중력의 "+pct(Math.abs(Math.sin(S.tl*D2R))),1]];
      if(k===3) return [["흔들림",f1(W4(S))+"배",1],["도움 주는 곳",(S.ec?2:3)+"곳",0]];
      if(k===4) return [["눈과 귀의 어긋남",f2(mis(S)),1],["상황",SC[S.sc][0],0]];
      if(k===5) return [["돈 시간",S.sp+"초",0],["반대로 도는 느낌",revSec(S.sp)+"초",1]];
      return [["눈 뜨고",clk(S,"tO")+"초",S.tm?0:1],["눈 감고",clk(S,"tC")+"초",S.tm?1:0]]; },
    steps:[
      {n:"세 고리",k:"직접 해보기",h:"귀 속에는 물이 찬 고리가 셋이에요",
       b:`<p>귀 속 <b>반고리관</b>은 물이 찬 고리 셋이에요. 서로 거의 직각이라서 어느 쪽으로 돌려도 한 고리는 물이 움직여요.</p><p>이름표를 눌러 보세요.</p>`,
       c:S=>`<p><b>${RING[S.bs][0]}</b> ${RING[S.bs][1]}, ${RING[S.bs][2]} 안의 물이 움직여요. 고리 끝 부풀어 오른 곳의 털세포가 그 움직임을 신호로 바꿔요.</p>`,
       r:`한 쪽 귀에 고리가 셋, 양쪽에 모두 여섯이에요. 오른쪽 고리와 왼쪽 고리는 짝을 이뤄 일해요.`,
       hud:S=>[["고른 고리",RING[S.bs][0],1],["고리 수","3개",0]],
       scene:S=>{ const c=part("brain2Canals","cn",-70,0,{w:160,d:160,h:160,sel:S.bs}), sels=RING.map((r,i)=>({id:"sel"+i,x:170,y:-130+i*130-30,z:0,w:104,d:60,h:28,face:r[0],fs:17,tone:i===S.bs?"sun":"",hit:["bs",i]})); return {B:[c,...sels],L:[above(c,"물이 찬 고리 셋",{tone:"mute"})],V:[[-150,-150,0],[250,150,200]]}; }},
      {n:"돌면 신호",k:"직접 해보기",h:"한쪽은 늘고 한쪽은 줄어요",legend:"숫자는 예시예요. 검은 점은 머리, 파란 점은 물이에요.",
       b:`<p>머리가 돌면 고리 속 물은 관성 때문에 조금 늦게 따라와요. 그 차이를 털세포가 느껴요.</p><p>머리를 돌려 보세요.</p>`,
       c:S=>ctl(range("머리 돌리기","w",S.w,-90,90,10,S.w?(S.w>0?"오른쪽으로 ":"왼쪽으로 ")+"초속 "+Math.abs(S.w)+"°":"멈춰 있어요","왼쪽","오른쪽"))+`<p>오른귀 신호는 초당 <b>${rate(S.w,1)}번</b>, 왼귀는 <b>${rate(S.w,-1)}번</b>이에요. 뇌는 둘의 차이로 도는 방향을 알아요.</p>`,
       r:`가만히 있어도 양쪽에서 초당 100번쯤 신호가 나와요. 돌 때는 한쪽이 늘고 반대쪽이 줄어요. 숫자는 예시예요.`,
       hud:S=>[["오른귀 신호",rate(S.w,1)+"번/초",1],["왼귀 신호",rate(S.w,-1)+"번/초",0]],
       scene:S=>{ const hd=60, fl=hd-S.w*.4, a=part("brain2Canals","cl",-60,-150,{sel:0,hd,fl,w:120,d:120,h:120}), b=part("brain2Canals","cr",-60,150,{sel:0,hd,fl,w:120,d:120,h:120}), bl=part("bar","bl",190,-150,{w:50,d:50,h:Math.max(6,rate(S.w,-1)*.5),m:"acc",grow:1}), br=part("bar","br",190,150,{w:50,d:50,h:Math.max(6,rate(S.w,1)*.5),m:"sun",grow:1}); return {B:[a,b,bl,br],L:[under(a,"왼귀의 수평 고리"),under(b,"오른귀의 수평 고리"),above(bl,rate(S.w,-1)+"번/초",{tone:"mute"}),above(br,rate(S.w,1)+"번/초",{tone:"sun"})],V:[[-130,-230,0],[240,230,100]]}; }},
      {n:"돌 가루",k:"직접 해보기",h:"기울임과 가속을 알아요",
       b:`<p>귀 속 젤리 위에는 작은 돌 가루(<b>이석</b>)가 올라 있어요. 머리를 기울이거나 가속하면 돌 가루가 쏠려서 털을 구부려요.</p>`,
       c:S=>{ const sn=Math.sin(S.tl*D2R); return ctl(range("머리 기울이기","tl",S.tl,-60,60,5,S.tl+"°","뒤로","앞으로"))+`<p>${S.tl}° 기울이면 돌 가루가 받는 힘은 중력의 <b>${pct(Math.abs(sn))}</b>예요. 차가 <b>${f1(9.8*Math.abs(sn))}m/s²</b>로 출발할 때와 같은 힘이에요.</p>`; },
       r:`그래서 귀만으로는 기울임과 가속을 잘 못 가려요. 위아래 움직임은 세로로 선 판이 맡아요.`,
       hud:S=>[["기울인 각",S.tl+"°",0],["돌 가루가 받는 힘","중력의 "+pct(Math.abs(Math.sin(S.tl*D2R))),1]],
       scene:S=>{ const sh=28*Math.sin(S.tl*D2R), T=p=>rot(p,S.tl), B=[plate("base",T([[-150,84],[150,84],[150,108],[-150,108]]),"dark",0),plate("gel",T([[-150+sh,116],[150+sh,116],[150+sh,146],[-150+sh,146]]),"acc",4)]; for(let i=0;i<7;i++){ const u=-120+i*40; B.push(plate("hr"+i,T([[u-3,108],[u+3,108],[u+3+sh,116],[u-3+sh,116]]),"sun",2)); const q=T(circleP(24).map(([a,b])=>[u+sh+2*a*13,160+2*b*11]));B.push(plate("rk"+i,q,"",6)); } return {B,L:[tg("t1",0,60,"털세포와 젤리",40,{tone:"mute"}),tg("t2",0,215,"돌 가루",-20,{tone:"sun"}),tg("t3",235,200,"중력",-20,{tone:"mute"})],W:[ln([[235,190],[235,120]],"solid",1)],V:fr(260,110)}; }},
      {n:"눈과 발",k:"직접 해보기",h:"귀 혼자서는 서 있지 못해요",legend:EX,
       b:`<p>뇌는 <b>눈, 발바닥, 귀</b>의 소식을 함께 보고 흔들림을 바로잡아요. 하나를 빼 보세요.</p>`,
       c:S=>ctl(tog("바꿔 보기",[["ec","눈 감기",S.ec],["fm","푹신한 바닥",S.fm]]))+`<p>${S.ec||S.fm?`단서가 줄어 흔들림이 <b>${f1(W4(S))}배</b>가 돼요.`:"세 곳이 도와요. 흔들림은 기준인 1배예요."}${S.ec&&S.fm?" 가장 어려워요.":""}</p>`,
       r:`이 모형은 발바닥 0.6, 눈 0.2, 귀 0.2로 믿어요.`,
       hud:S=>[["흔들림",f1(W4(S))+"배",1],["도움 주는 곳",(S.ec?2:3)+"곳",0]],
       scene:S=>{ const e=part("brain2Eye","eye",-240,-150,{dir:30,shut:!!S.ec}), c=part("brain2Canals","ear",-240,0,{w:84,d:84,h:84}), pad=part("pad","pad",-240,150,{w:110,d:90,h:10,m:S.fm?"sun":"steel"}), ps=part("person","ps",-240,150,{z:10,w:34,d:34,h:58}), br=part("chip","brain",20,0,{w:84,d:84,text:"뇌",fs:30}), bar=part("bar","sway",230,0,{w:50,d:50,h:30+W4(S)*55,m:W4(S)>1.4?"bad":"acc",grow:1}); return {B:[e,c,pad,ps,br,bar],L:[under(e,"눈"),under(c,"귀 속 고리"),under(pad,S.fm?"푹신한 바닥":"단단한 바닥"),above(bar,`흔들림 ${f1(W4(S))}배`,{tone:W4(S)>1.4?"bad":"sun"})],W:[{...link(e,br,{at:-100}),flow:S.ec?null:go2(1.4)},{...link(c,br,{at:-100}),flow:go2(1.4)},{...link(pad,br,{at:-100}),flow:go2(S.fm?3:1.2,"green",S.fm?1:3)},{...link(br,bar),flow:go2(1.4,"bad",1)}],V:[[-300,-200,0],[260,200,120]]}; }},
      {n:"멀미",k:"직접 해보기",h:"눈과 귀의 소식이 어긋나요",legend:EX,
       b:`<p>눈과 귀가 서로 다른 말을 하면 뇌가 헷갈려요. 이 <b>어긋남</b>이 멀미의 한 가지 설명이에요.</p>`,
       c:S=>ctl(picks("상황","sc",SC.map(s=>s[0]),S.sc)+range("흔들림의 세기","sm",S.sm,1,3,1,["약하게","보통","세게"][S.sm-1],"약함","강함"))+`<p>어긋남이 <b>${f2(mis(S))}</b>이에요. ${mis(S)<.2?"거의 어긋나지 않아요.":mis(S)<.5?"조금 어긋나요.":"크게 어긋나서 멀미가 나기 쉬워요."}</p>`,
       r:`멀리 보기나 앞자리에 앉기가 도움이 돼요. 사람마다 달라요.`,
       hud:S=>[["눈과 귀의 어긋남",f2(mis(S)),1],["상황",SC[S.sc][0],0]],
       scene:S=>{ const e=SC[S.sc][1]*S.sm/3, m=SC[S.sc][2]*S.sm/3, bad=mis(S)>=.5, eye=part("brain2Eye","eye",-260,-100,{dir:30}), ear=part("brain2Canals","ear",-260,100,{w:84,d:84,h:84}), br=part("chip","brain",-30,0,{w:84,d:84,text:"뇌",fs:30,m:bad?"bad":"sun"}), bar=part("bar","mis",210,0,{w:50,d:50,h:Math.max(6,mis(S)*130),m:bad?"bad":"acc",grow:1}); return {B:[eye,ear,br,bar],L:[under(eye,"눈의 소식"),under(ear,"귀의 소식"),above(br,bad?"어긋나요":"맞아요",{tone:bad?"bad":"ok"}),above(bar,"어긋남 "+f2(mis(S)),{tone:bad?"bad":"mute"})],W:[{...link(eye,br,{at:-150}),flow:go2(1.4/Math.max(.2,e),"sun",Math.max(1,Math.round(1+3*e)))},{...link(ear,br,{at:-150}),flow:go2(1.4/Math.max(.2,m),"green",Math.max(1,Math.round(1+3*m)))},{...link(br,bar),flow:bad?go2(1.4,"bad",2):null}],V:[[-300,-170,0],[250,170,150]]}; }},
      {n:"돌고 서면",k:"직접 해보기",h:"멈춘 뒤에도 도는 느낌이 남아요",legend:"신호가 처음의 10% 아래로 내려가면 느낌이 사라진다고 어림했어요.",
       b:`<p>오래 돌면 고리 속 물도 같이 돌아서 신호가 줄어요. 갑자기 멈추면 물이 한동안 더 돌아서 <b>반대로 도는 느낌</b>이 생겨요.</p>`,
       c:S=>ctl(range("도는 시간","sp",S.sp,0,15,1,S.sp+"초","안 돌아요","15초"))+`<p>${S.sp?`${S.sp}초 돌고 멈추면 반대로 도는 느낌이 <b>${revSec(S.sp)}초</b>쯤 이어져요. 막대는 신호의 세기예요.`:"돌지 않으면 신호가 없어요."}</p>`,
       r:`이때 눈도 자기도 모르게 흔들려요. 이 어지러움은 물이 가라앉으면 곧 사라져요.`,
       hud:S=>[["돈 시간",S.sp+"초",0],["반대로 도는 느낌",revSec(S.sp)+"초",1]],
       scene:S=>{ const o=spin(S.sp), B=chart(o.map(v=>Math.max(4,Math.abs(v)/180*120)),{sp:19,w:14,d:44,id:"sp",lag:6,tone:i=>o[i]<-18?"bad":o[i]<0?"steel":"acc"}), i0=clamp(S.sp-1,0,29); return {B,L:[...(S.sp?[under(B[i0],"여기서 멈춰요",{tone:"sun"})]:[]),above(B[0],"돌기 시작",{tone:"mute"}),under(B[29],"30초")],V:[[0,0,150]]}; }},
      {n:"한 발 서기",k:"직접 해보기",h:"눈 감고 한 발로 서 봐요",legend:"결과는 사람마다 달라요. 비교하려는 것이 아니에요.",
       b:`<p>한 발로 서서 몇 초 버티는지 재 봐요. 눈을 뜨고 한 번, 눈을 감고 한 번이에요.</p><p>눈의 도움이 빠지면 어떨까요?</p>`,
       c:S=>ctl(picks("재는 조건","tm",["눈 뜨고","눈 감고"],S.tm)+playBtn("clk","시간 재기 시작",16)+act("reset","처음으로",1))+`<p>눈 뜨고 <b>${f1(S.tO)}초</b>, 눈 감고 <b>${f1(S.tC)}초</b>. ${S.tO>0&&S.tC>0?`눈을 감았을 때는 눈 뜬 때의 ${pct(S.tC/S.tO)}만큼 버텼어요.`:"눈 감기 전에 시작을 누르고, 발을 내리면 멈춤을 눌러요."}</p>`,
       r:`꼭 벽이나 튼튼한 의자 옆에서 해요. 흔들리면 바로 발을 내려요. 누가 곁에 있으면 더 안전해요.`,
       hud:S=>[["눈 뜨고",clk(S,"tO")+"초",S.tm?0:1],["눈 감고",clk(S,"tC")+"초",S.tm?1:0]],
       scene:S=>{ const a=part("clock","c0",-110,-150,{t:Math.min(.99,S.tO/30),st:S.tm?"ok":"busy"}), b=part("clock","c1",-110,150,{t:Math.min(.99,S.tC/30),st:S.tm?"busy":"ok"}), p=part("person","me",130,0,{w:40,d:40,h:78,m:"acc"}); return {B:[a,b,p],L:[under(a,`눈 뜨고 ${f1(S.tO)}초`,{tone:S.tm?"mute":"sun"}),under(b,`눈 감고 ${f1(S.tC)}초`,{tone:S.tm?"sun":"mute"}),under(p,"한 발로 서요")],V:[[-190,-230,0],[190,230,120]]}; }}
    ]};
})();

/* ═══════════ 피부로 느끼기 ═══════════ */
const TOUCH=(()=>{
  const RC=[["압력","누르고 있는 동안 계속 신호를 보내요","피부 얕은 곳의 메르켈 원반"],["온도","따뜻함과 차가움을 따로 맡아요","얕은 곳의 열·냉 신경 끝"],["아픔","몸을 다치게 할 만한 자극에 반응해요","얕은 곳의 통각 신경 끝"],["진동","떨림에 빠르게 반응하고 금방 적응해요","깊은 곳의 파치니 소체"]];
  const BP=[["손가락 끝",3],["입술",5],["손바닥",10],["팔뚝",35],["등",45]];
  const pain=t=>Math.max(clamp((t-43)/6,0,1),clamp((15-t)/10,0,1)), warm=t=>clamp(Math.abs(t-32)/20,0,1);
  const FB=[["접촉",50],["날카로운 아픔",15],["둔한 아픔",1]], RT=["반사 (척수에서)","뇌까지 갔다 오기"], LEN=.75, MV=60, SYN=5;
  const tReflex=v=>LEN/v*1000+SYN+LEN/MV*1000, tBrain=v=>2*LEN/v*1000+2*SYN+2*LEN/MV*1000, tOf=S=>S.rt?tBrain(FB[S.fi][1]):tReflex(FB[S.fi][1]);
  const IT=[["깃털로 살짝",[1,0,0,0],"간질간질해요. 가벼운 닿음 신호예요."],["모기 물린 곳",[0,1,0,0],"가려워요. 가려움 전용 신경이 켜져요."],["꾹 긁기",[0,.3,1,1],"아픔과 압력 신호가 가려움을 눌러요."],["남이 간질이기",[1,0,.3,1],"웃음이 터져요. 뇌가 예측하지 못해요."],["내가 간질이기",[.3,0,0,.3],"거의 안 간지러워요. 뇌가 미리 알아요."]], FIB=["가벼운 닿음","가려움","아픔","압력"];
  const PH=[["원래 모습",[90,110,60],"몸의 각 부위가 뇌 표면의 제자리에 이어져 있어요."],["손을 잃은 직후",[90,110,60],"손 자리는 그대로예요. 신호만 오지 않아요."],["시간이 지난 뒤",[130,50,86],"이웃한 얼굴과 팔의 자리가 손 자리로 넓어져요."]];
  const OB=[["달걀",.06,.4,20],["물이 찬 종이컵",.3,.5,8],["쇠 공",.5,.4,60]], minF=S=>OB[S.ob][1]*9.8/(2*OB[S.ob][2]), gripOf=S=>S.sn?clamp(minF(S)*1.3,0,OB[S.ob][3]):S.gf;
  const outcome=S=>{ const g=gripOf(S); return g<minF(S)?0:g>OB[S.ob][3]?2:1; };
  const layers=()=>[rect("sk2",0,75,460,70,"sk2",-8),rect("sk1",0,150,460,80,"sk1",-8),rect("sk0",0,202,460,25,"sk0",-8)];
  const SKP=paintRGB({sk0:[246,220,194],sk1:[240,185,172],sk2:[251,233,168]});
  const layL=()=>[tg("y0",-270,202,"표피",0,{tone:"mute"}),tg("y1",-270,150,"진피",0,{tone:"mute"}),tg("y2",-270,75,"지방",0,{tone:"mute"})];
  return {id:"touch",title:"피부로 느끼기",sub:"피부 속 신경 끝이 누르고, 떨리고, 뜨겁고, 아픈 것을 나눠 느껴요.",legend:EX,key:"촉각 피부 압력 진동 온도 통각 반사 가려움 간지럼 환상 로봇",
    init:()=>({step:0,rc:0,bp:0,ds:20,tp:25,fi:1,rt:0,it:0,ph:0,ob:0,sn:0,gf:5}), enter:S=>{},
    goals:[["피부 속 네 가지 끝",0],["두 점 구별과 예민함",1],["아픔의 쓸모",2],["반사로 손 떼기",3],["가려움과 간지러움",4],["없는 손이 느껴지는 까닭",5],["로봇 손의 촉각",6]],
    hud:S=>{ const k=S.step;
      if(k===0) return [["고른 끝",RC[S.rc][0],1],["위치",RC[S.rc][2].startsWith("깊은")?"깊은 곳":"얕은 곳",0]];
      if(k===1) return [["두 점 사이",S.ds+"mm",0],["느낌",S.ds>=BP[S.bp][1]?"두 점":"한 점",1]];
      if(k===2) return [["온도",S.tp+"°C",0],["아픔 신호",pct(pain(S.tp)),1]];
      if(k===3) return [["걸리는 시간",ms(tOf(S)),1],["가는 길",RT[S.rt],0]];
      if(k===4) return [["자극",IT[S.it][0],0]];
      if(k===5) return [["단계",PH[S.ph][0],1],["손 자리 넓이",PH[S.ph][1][1]+"",0]];
      return [["필요한 최소 힘",f1(minF(S))+"N",0],["쥐는 힘",f1(gripOf(S))+"N",1]]; },
    steps:[
      {n:"피부 속 끝",k:"직접 해보기",h:"피부 속에는 네 가지 끝이 있어요",
       b:`<p>피부 속 신경 끝은 맡은 일이 달라요. 누름, 떨림, 온도, 아픔을 따로 느껴요.</p><p>그림 속 동그라미를 눌러 보세요.</p>`,
       c:S=>SKP+`<p><b>${RC[S.rc][0]}</b>: ${RC[S.rc][1]}. 있는 곳은 ${RC[S.rc][2]}예요.</p>`,
       r:`이 밖에 가벼운 닿음과 피부가 늘어나는 것을 맡는 끝도 있어요. 끝 하나는 한 가지 일에 잘 맞아요.`,
       hud:S=>[["고른 끝",RC[S.rc][0],1],["위치",S.rc===3?"깊은 곳":"얕은 곳",0]],
       scene:S=>{ const R=[[-165,184,16,11],[-55,168,10,10],[55,196,9,9],[165,66,34,26]], B=layers(), W=[]; R.forEach(([u,h,rx,ry],i)=>{ B.push(oval("rc"+i,u,h,rx,ry,i===S.rc?"sun":"acc",6,{hit:["rc",i]})); W.push(ln([[u,h-ry],[u,44]],"solid")); if(i===1||i===2) for(const s of [-1,1]) W.push(ln([[u,h],[u+s*16,h+14]],"solid")); }); B.push(oval("pin",165,66,16,12,"dark",10)); return {B,L:[...layL(),...R.map((r,i)=>tg("rl"+i,r[0],24,RC[i][0],26,{tone:i===S.rc?"sun":"mute"}))],W,V:fr(260,110)}; }},
      {n:"두 점 구별",k:"직접 해보기",h:"부위마다 예민함이 달라요",legend:"값은 어림이에요. 사람마다 달라요.",
       b:`<p>두 점이 가까우면 한 점으로 느껴요. 신경 하나가 맡는 넓이(<b>수용장</b>)가 겹치기 때문이에요.</p>`,
       c:S=>ctl(picks("몸의 부위","bp",BP.map(b=>b[0]),S.bp)+range("두 점 사이","ds",S.ds,1,60,1,S.ds+"mm","가깝게","멀게"))+`<p>${BP[S.bp][0]}은 ${BP[S.bp][1]}mm보다 가까우면 한 점이에요. ${S.ds}mm라서 <b>${S.ds>=BP[S.bp][1]?"두 점":"한 점"}</b>으로 느껴요.</p>`,
       r:`손가락 끝은 신경 끝이 촘촘해서 점자도 읽어요.`,
       hud:S=>[["두 점 사이",S.ds+"mm",0],["느낌",S.ds>=BP[S.bp][1]?"두 점":"한 점",1]],
       scene:S=>{ const th=BP[S.bp][1], two=S.ds>=th, sk=part("brain2Skin","sk",0,0,{d:360,pr:[180-S.ds*1.6,180+S.ds*1.6],fld:[[180-S.ds*1.6,th*1.6],[180+S.ds*1.6,th*1.6]]}); return {B:[sk],L:[above(sk,two?"두 점으로 느껴요":"한 점으로 느껴요",{tone:two?"ok":"sun"}),{id:"fl",x:160,y:0,z:0,dy:44,text:`노란 원은 신경 하나의 넓이 (${th}mm)`,tone:"mute"}],V:[[-160,-180,0],[160,180,110]]}; }},
      {n:"아픔의 쓸모",k:"직접 해보기",h:"아픔은 몸이 보내는 경고예요",legend:"온도 숫자는 어림값이에요. 사람마다 달라요.",
       b:`<p>아픔은 불쾌하지만 쓸모가 커요. 다치기 전에 <b>그만하라고 알리는 신호</b>예요.</p><p>온도를 바꿔 보세요.</p>`,
       c:S=>ctl(range("닿은 것의 온도","tp",S.tp,0,60,1,S.tp+"°C","차가움","뜨거움"))+`<p>${S.tp<15?"아주 차가워서 아픔 신호가 켜지기 시작해요.":S.tp<30?"시원해요. 온도 신호만 와요.":S.tp<40?"따뜻해요. 편안한 온도예요.":S.tp<45?"뜨거워요. 곧 아픔 신호가 켜져요.":"아픔 신호가 켜져요. 손을 떼라는 알림이에요."}</p>`,
       r:`아픔을 거의 못 느끼는 드문 사람들은 다친 줄 몰라서 오히려 더 자주 다쳐요. 아픔은 몸을 지켜요.`,
       hud:S=>[["온도",S.tp+"°C",0],["아픔 신호",pct(pain(S.tp)),1]],
       scene:S=>{ const t=part("bar","th",-230,0,{w:46,d:46,h:20+S.tp*3,m:S.tp<15?"acc":S.tp<40?"green":S.tp<45?"sun":"bad",grow:1}), a=part("bar","w",30,-110,{w:50,d:50,h:10+warm(S.tp)*130,m:"acc",grow:1}), b=part("bar","p",30,110,{w:50,d:50,h:10+pain(S.tp)*130,m:"bad",grow:1}); return {B:[t,a,b],L:[above(t,S.tp+"°C",{tone:"sun"}),above(a,"온도 신호",{tone:"mute"}),above(b,pain(S.tp)>.05?"아픔 신호 · 경고!":"아픔 신호",{tone:pain(S.tp)>.05?"bad":"mute"})],W:[{...link(t,a,{at:-110}),flow:go2(1.4,"acc",2)},{...link(t,b,{at:-110}),flow:pain(S.tp)>.05?go2(.8,"bad",3):null}],V:[[-260,-180,0],[60,180,170]]}; }},
      {n:"손 떼기",k:"직접 해보기",h:"반사는 뇌를 거치지 않아요",legend:"길이 0.75m, 힘줄 신경 60m/s로 어림해 계산했어요. 뇌가 따지는 시간은 빼요.",
       b:`<p>뜨거운 냄비에 손이 닿으면 생각하기도 전에 손이 빠져요. 신호가 <b>척수</b>에서 바로 돌아오는 <b>반사</b>예요.</p>`,
       c:S=>ctl(picks("신호의 종류","fi",FB.map(f=>f[0]),S.fi)+picks("가는 길","rt",RT,S.rt))+`<p>손에서 척수까지 ${LEN}m를 초속 ${FB[S.fi][1]}m로 가요. ${S.rt?"뇌까지 갔다 오면":"반사는"} <b>${ms(tOf(S))}</b>이 걸려요. ${S.fi===2?"느린 신호는 날카로운 아픔보다 한참 뒤에 도착해요.":""}</p>`,
       r:`날카로운 아픔이 먼저 오고 둔한 아픔이 뒤따르는 건 이 속도 차이 때문이에요. body 앱의 반사와 이어져요.`,
       hud:S=>[["걸리는 시간",ms(tOf(S)),1],["가는 길",RT[S.rt],0]],
       scene:S=>{ const v=FB[S.fi][1], ts=LEN/v*1000, h=part("pack","hand",-290,0,{w:46,d:40,h:40,m:"sun"}), c={id:"cord",...CYL,x:-70,y:-20,z:0,w:40,d:40,h:130,tone:"acc"}, br=part("chip","brain",200,0,{w:84,d:84,text:"뇌",fs:30}), dur=clamp(ts/150,.5,5); return {B:[h,c,...(S.rt?[br]:[])],L:[under(h,"손 (뜨거워요!)"),above(c,"척수",{tone:"mute"}),...(S.rt?[under(br,"뇌")]:[]),{id:"tm",x:-70,y:0,z:0,dy:62,text:`${ms(tOf(S))}`,tone:"sun"}],W:[{...link(h,{...c,w:40,d:40},{gap:6}),flow:go2(dur,"bad",2)},{...link({...c,w:40,d:40},h,{off:22,gap:6}),flow:go2(.7,"green",2)},...(S.rt?[{...link({...c,w:40,d:40},br,{gap:6}),flow:go2(dur,"bad",2)}]:[])],V:[[-330,-70,0],[230,70,140]]}; }},
      {n:"가려움",k:"직접 해보기",h:"가려움과 간지러움은 달라요",
       b:`<p>가려움은 따로 있는 신경이 전하고, 긁으면 아픔과 압력 신호가 가려움을 눌러요. 간지러움은 다른 이야기예요.</p><p>자극을 골라 보세요.</p>`,
       c:S=>SKP+ctl(picks("자극","it",IT.map(i=>i[0]),S.it))+`<p><b>${IT[S.it][2]}</b></p>`,
       r:`내가 간질이면 뇌가 그 느낌을 미리 알아서 덜 간지러워요. 남이 하면 예측할 수 없어서 더 간지러워요.`,
       hud:S=>[["자극",IT[S.it][0],0]],
       scene:S=>{ const F=IT[S.it][1], B=layers(), W=[], L=[...layL()]; F.forEach((v,i)=>{ const u=-195+i*130, tone=v>=.5?(i===2?"bad":"sun"):v>0?"acc":"dark"; B.push(oval("fb"+i,u,196,12,11,tone,6)); W.push(ln([[u,184],[u,44]],v>=.5?"sun":v>0?"acc":"mute")); L.push(tg("fl"+i,u,24,FIB[i],i%2?78:26,{tone:v>=.5?"sun":"mute"})); }); L.push(tg("ft",0,262,IT[S.it][0],0,{tone:"sun"})); return {B,L,W,V:fr(260,115)}; }},
      {n:"없는 손",k:"개념",h:"없는 손이 느껴지기도 해요",legend:"넓이는 설명을 위한 예시예요.",
       b:`<p>몸의 각 부위는 뇌 표면의 정해진 자리와 이어져요. 손을 잃어도 <b>손의 자리</b>는 한동안 남아서 손이 있는 것처럼 느끼는 사람이 많아요.</p>`,
       c:S=>ctl(picks("때","ph",PH.map(p=>p[0]),S.ph))+`<p>${PH[S.ph][2]}</p>`,
       r:`없는 손의 느낌과 아픔도 실제로 느껴지는 것이에요. 얼굴을 건드리면 없는 손이 느껴지는 사람도 있어요.`,
       hud:S=>[["단계",PH[S.ph][0],1],["손 자리 넓이",PH[S.ph][1][1]+"",0]],
       scene:S=>{ const w=PH[S.ph][1], x0=-(w[0]+w[1]+w[2]+24)/2, c=[x0+w[0]/2,x0+w[0]+12+w[1]/2,x0+w[0]+w[1]+24+w[2]/2], B=[rect("face",c[0],140,w[0],120,"acc",0),rect("hand",c[1],140,w[1],120,S.ph===1?"dark":"sun",0),rect("arm",c[2],140,w[2],120,"",0)], W=S.ph===2?[ln([[c[0]+w[0]/2-6,150],[c[1]-6,150]],"acc",1),ln([[c[2]-w[2]/2+6,150],[c[1]+6,150]],"acc",1)]:[]; return {B,L:[tg("pf",c[0],70,"얼굴",26),tg("ph",c[1],70,S.ph===1?"손 (신호 없음)":"손",26,{tone:"sun"}),tg("pa",c[2],70,"팔",26),tg("pt",0,215,"뇌 표면의 몸 지도",0,{tone:"mute"})],W,V:fr(240,100)}; }},
      {n:"로봇 손",k:"직접 해보기",h:"세게도 약하게도 쥐어야 해요",
       b:`<p>로봇 손은 <b>얼마나 세게 쥘지</b> 알아야 해요. 약하면 떨어뜨리고, 세면 부숴요.</p>`,
       c:S=>{ const o=outcome(S), g=gripOf(S); return ctl(picks("물건","ob",OB.map(b=>b[0]),S.ob)+tog("미끄러짐 센서",[["sn","켜기",S.sn]])+(S.sn?"":range("쥐는 힘","gf",S.gf,0,30,.5,f1(S.gf)+"N","약하게","세게")))+`<p>${OB[S.ob][0]}은 최소 <b>${f1(minF(S))}N</b>이 필요해요. ${S.sn?`센서가 <b>${f1(g)}N</b>으로 맞춰요. `:""}${["미끄러져 떨어져요.","잘 들었어요.","세서 찌그러져요."][o]}</p>`; },
       r:`사람도 미끄러지면 힘을 바로 조절해요.`,
       hud:S=>[["필요한 최소 힘",f1(minF(S))+"N",0],["쥐는 힘",f1(gripOf(S))+"N",1]],
       scene:S=>{ const g=gripOf(S), o=outcome(S), ob=OB[S.ob], sq=clamp(g/ob[3],0,1)*8, gap=34-sq, held=o!==0, f0={id:"f0",x:-14,y:-gap-20,z:40,w:28,d:20,h:100,tone:S.sn?"acc":"dark"}, f1_={id:"f1",x:-14,y:gap,z:40,w:28,d:20,h:100,tone:S.sn?"acc":"dark"}, pm={id:"palm",x:-18,y:-gap-20,z:136,w:36,d:2*gap+40,h:26,tone:"dark"}, it=part("pack","obj",0,0,{w:46,d:2*gap,h:46,z:held?60:0,m:o===2?"bad":"card"}); return {B:[{id:"floor",x:-120,y:-90,z:-6,w:240,d:180,h:6,tone:"ghost"},f0,f1_,pm,it],L:[above(pm,["떨어져요!","잘 들었어요","찌그러져요!"][o]+` · ${f1(g)}N`,{tone:["bad","ok","bad"][o]}),under(it,ob[0])],V:[[-130,-100,0],[130,100,170]]}; }}
    ]};
})();

return [COLOR,DEPTH,BALANCE,TOUCH];
})();
