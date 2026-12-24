"use strict";
/* ═════════ 3장 플라스마와 토카막 ═════════ */

/* ───── 새 부품 셋: 알갱이 공, 도넛 용기, 선 그림 ───── */
ART.fusion3Ball=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2), r=Math.min(w,h)*.5, q=v=>v.toFixed(1), m=MAT[o.m||"acc"];
  return `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle class="n" cx="${q(a-r*.32)}" cy="${q(b-r*.34)}" r="${q(r*.3)}" style="fill:${m[0]};opacity:.85"/>`
    +(o.sym?`<text class="w" x="${q(a)}" y="${q(b)}" font-size="${q(r*(o.sym.length>1?.85:1.35))}" style="fill:${o.m==="sun"||o.m==="white"||o.m==="steel"?"#23211d":"#fff"}">${o.sym}</text>`:"");
};
SIZE.fusion3Ball=[30,30,30];

// strokes: [{v:[[x,y,z],…] (가운데가 0), c 색, k 굵기, head 화살촉, dash 점선, fill 채우기}]
ART.fusion3Trace=(w,d,h,o)=>(o.strokes||[]).map(s=>{
  const q=s.v.map(([x,y,z])=>P(x+w/2,y+d/2,z)), str=q.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
  let out=`<polyline points="${str}" style="fill:${s.fill||"none"};stroke:${s.c||"var(--outline)"};stroke-width:${s.k||2.4};stroke-linecap:round;stroke-linejoin:round${s.dash?";stroke-dasharray:6 7":""}"/>`;
  if(s.head&&q.length>1){ const e=q.at(-1); let i=q.length-2; while(i>0&&Math.hypot(e[0]-q[i][0],e[1]-q[i][1])<5) i--; const g=Math.atan2(e[1]-q[i][1],e[0]-q[i][0]), L=8+(s.k||2.4);
    out+=`<polygon class="n" points="${(e[0]+Math.cos(g)*L*.6).toFixed(1)},${(e[1]+Math.sin(g)*L*.6).toFixed(1)} ${(e[0]+Math.cos(g+2.5)*L).toFixed(1)},${(e[1]+Math.sin(g+2.5)*L).toFixed(1)} ${(e[0]+Math.cos(g-2.5)*L).toFixed(1)},${(e[1]+Math.sin(g-2.5)*L).toFixed(1)}" style="fill:${s.c||"var(--outline)"}"/>`; }
  return out;
}).join("");
SIZE.fusion3Trace=[300,300,120];

// 고리의 가운데 선. bend 0이면 곧은 관, 1이면 닫힌 도넛. s는 -0.5~0.5
{
  const mid=(R,bend,s)=>{ const t=bend*2*Math.PI, L=2*Math.PI*R; if(t<.01) return {x:s*L,y:0,ox:0,oy:-1}; const k=L/t, a=s*t; return {x:k*Math.sin(a),y:k*(1-Math.cos(a))-k*(1-Math.cos(t/2))/2,ox:Math.sin(a),oy:-Math.cos(a)}; };
  const tint=(hex,f)=>"rgb("+[1,3,5].map(i=>Math.round(Math.min(255,parseInt(hex.slice(i,i+2),16)*f))).join(",")+")";
  const HOT=["#8d99ab","#9b7fd6","#ee8f45","#ffcf4a"];
  ART.fusion3Ring=(w,d,h,o)=>{
    const {R=150,r=24,vr=46,bend=1,ln=0,q=3,heat=1,coil=0,shake=0,stell=0,vessel=1,plasma=1,flow=0,drift=0,extra}=o, cz=h/2, N=Math.max(24,Math.round(56*Math.max(.5,bend))), list=[];
    const at=(s,v,rad,lift=0)=>{ const c=mid(R,bend,s); let u=Math.cos(v)*rad, z=Math.sin(v)*rad;
      if(stell&&lift>=0){ const a=Math.cos(v)*rad*1.45, b=Math.sin(v)*rad*.65, g=s*5*Math.PI; u=a*Math.cos(g)-b*Math.sin(g); z=a*Math.sin(g)+b*Math.cos(g); }
      if(lift>0) u+=drift; return [w/2+c.x+c.ox*u,d/2+c.y+c.oy*u,cz+z+(lift>0?shake*Math.sin(s*14*Math.PI)*lift:0)]; };
    const norm=(s,v)=>{ const c=mid(R,bend,s); let u=Math.cos(v), z=Math.sin(v); if(stell){ const a=Math.cos(v)/1.45, b=Math.sin(v)/.65, g=s*5*Math.PI, m=Math.hypot(a,b); u=(a*Math.cos(g)-b*Math.sin(g))/m; z=(a*Math.sin(g)+b*Math.cos(g))/m; } return [c.ox*u,c.oy*u,z]; };
    const depth=a=>a.reduce((t,p)=>t+p[0]+p[1]+p[2],0)/a.length, str=a=>a.map(p=>P(...p).map(v=>v.toFixed(1)).join(",")).join(" ");
    const face=(a,c,z,op=1)=>list.push([z,`<polygon class="n" points="${str(a)}" style="fill:${c};stroke:${c};stroke-width:.7;opacity:${op}"/>`]);
    const seg=(a,c,k,z)=>list.push([z,`<polyline points="${str(a)}" style="fill:none;stroke:${c};stroke-width:${k};stroke-linecap:round"/>`]);
    const light=n=>.82+.3*Math.max(-.4,-.3*n[0]+.3*n[1]+.9*n[2]);
    const tube=(rad,v0,v1,nv,color,cull,isP)=>{ for(let i=0;i<N;i++){ const s0=-.5+i/N, s1=-.5+(i+1)/N, sm=(s0+s1)/2; for(let j=0;j<nv;j++){ const a0=v0+(v1-v0)*j/nv, a1=v0+(v1-v0)*(j+1)/nv; let n=isP?norm(sm,(a0+a1)/2):[mid(R,bend,sm).ox*Math.cos((a0+a1)/2),mid(R,bend,sm).oy*Math.cos((a0+a1)/2),Math.sin((a0+a1)/2)];
      const see=n[0]+n[1]+n[2]>0; if(cull&&!see) continue; const L=isP?1:-1, pt=(s,v)=>at(s,v,rad,isP?1:-1), quad=[pt(s0,a0),pt(s1,a0),pt(s1,a1),pt(s0,a1)];
      face(quad,tint(color,light(see?n:n.map(x=>-x))*(!isP&&!see?1.06:1)),depth(quad)+(L<0?0:2)); } } };
    if(vessel) tube(vr,Math.PI,2*Math.PI,7,"#aebbcb",false,false);
    if(plasma) tube(r,0,2*Math.PI,12,HOT[heat],true,true);
    const onSkin=(fs,fv,n,color,k)=>{ for(let i=0;i<n;i++){ const t0=i/n, t1=(i+1)/n, nm=norm(fs((t0+t1)/2),fv((t0+t1)/2)); if(nm[0]+nm[1]+nm[2]<=0) continue; const a=[at(fs(t0),fv(t0),r*1.04,1),at(fs(t1),fv(t1),r*1.04,1)]; seg(a,color,k,depth(a)+9); } };
    const wrap=s=>((s+.5)%1+1)%1-.5;
    if(ln===1) for(let i=0;i<6;i++) onSkin(t=>-.5+t*.999,()=>i*Math.PI/3+.2,60,"#1f3b73",2.6);
    if(ln===2) for(let i=0;i<12;i++) onSkin(()=>-.5+(i+.5)/12,t=>t*2*Math.PI,28,"#2f7d4a",2.6);
    if(ln===3) for(let i=0;i<5;i++) onSkin(t=>wrap(-.5+t*.999),t=>i*2*Math.PI/5+t*2*Math.PI/q,90,"#1f3b73",2.6);
    // 한 줄만 끝까지 따라가기: 옆으로 q바퀴 도는 동안 굵기 방향으로 한 바퀴
    if(ln===4){ const n=Math.round(q*80); onSkin(t=>wrap(-.25+t*q),t=>t*2*Math.PI+1,n,"#14284f",4); }
    if(coil) for(let i=0;i<10;i++){ const s=-.5+(i+.5)/10; for(let j=0;j<20;j++){ const a=[at(s,j*Math.PI/10,vr*1.18,-1),at(s,(j+1)*Math.PI/10,vr*1.18,-1)]; seg(a,"#b86f30",7,depth(a)); } }
    if(flow) for(let i=0;i<4;i++){ const s=-.5+i/4+.06, a=[0,1,2,3,4].map(k=>at(s+k*.022,Math.PI/2,r*1.25,-1)), g=P(...a[4]), f=P(...a[3]), an=Math.atan2(g[1]-f[1],g[0]-f[0]); seg(a,"#d83a2b",5,1e5); list.push([1e5,`<polygon class="n" points="${[0,2.5,-2.5].map(x=>(g[0]+Math.cos(an+x)*12).toFixed(1)+","+(g[1]+Math.sin(an+x)*12).toFixed(1)).join(" ")}" style="fill:#d83a2b"/>`]); }
    return list.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join("")+(extra?ART.fusion3Trace(w,d,h,{strokes:extra}):"");
  };
  // 고리를 (cx,cy)에 딱 맞는 상자로 놓아요
  SIZE.fusion3Ring=[420,420,100];
  ART.fusion3Ring.fit=(id,cx,cy,o={})=>{ const R=o.R??150, vr=o.vr??46, bend=o.bend??1; let mx=0, my=0; for(let i=0;i<=40;i++){ const c=mid(R,bend,-.5+i/40); mx=Math.max(mx,Math.abs(c.x)); my=Math.max(my,Math.abs(c.y)); }
    return part("fusion3Ring",id,cx,cy,{...o,R,vr,bend,w:Math.round(2*(mx+vr)),d:Math.round(2*(my+vr)),h:2*vr+8}); };
}

const PLASMAST=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const trace=(id,strokes,w=420,d=300,h=10)=>part("fusion3Trace",id,0,0,{w,d,h,strokes});
  const rect=(x0,y0,x1,y1,c,k=3,fill)=>({v:[[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0],[x0,y0,0]],c,k,fill});
  // 사하 방정식: 수소 원자가 1 m³에 10²⁰개일 때 전자가 떨어져 나간 비율
  const ion=T=>{ const kT=1.380649e-23*T, S=Math.pow(2*Math.PI*9.109e-31*kT/4.39e-67,1.5)/1e20*Math.exp(-13.6*1.602e-19/kT); return S>1e8?1:(Math.sqrt(S*S+4*S)-S)/2; };
  const TEMP=[300,3000,6000,8000,9000,10000,12000,15000,20000,50000], N=12;
  const spot=i=>[(i%4-1.5)*110,(Math.floor(i/4)-1)*105];
  const gas=(n,spread=1)=>{ const B=[]; seq(N,i=>{ const [x,y]=spot(i), on=i<n; B.push(ball("n"+i,x,y,50,on?"bad":"teal",on?"+":"H",on?26:38), ball("e"+i,x+(on?46*spread:14),y+(on?-28*spread:-12),on?78:62,"acc","−",on?18:8)); }); return B; };
  const PICK=[["번개",1,"번개가 지나는 길은 공기가 아주 뜨거워져 이온과 전자로 나뉘어요."],["오로라",1,"높은 하늘의 공기가 우주에서 온 입자에 맞아 빛나요. earth 앱 오로라에서도 만나요."],["네온사인",1,"전기를 걸면 관 속 기체 일부가 이온과 전자로 나뉘어 빛나요."],["태양",1,"아주 뜨거워서 대부분 이온과 전자로 나뉘어 있어요."],["얼음",0,"차갑고 원자들이 제자리에 묶여 있어요."],["방 안의 공기",0,"거의 모두 전기를 띠지 않는 분자예요."]];
  return {id:"plasma-state",title:"물질의 네 번째 상태",sub:"기체를 더 뜨겁게 하면 전자가 원자를 떠나요.",legend:EX,key:"플라스마 이온화 전자 이온 중성 사하 방정식",
    init:()=>({step:0,t:0,take:3,pull:0,volt:0,kind:0,ans:-1,mag:0,who:0,sys:0}),
    changed:(S,k)=>{ if(k==="kind") S.ans=-1; },
    goals:[["고체, 액체, 기체 다음",0],["뜨거우면 전자가 떨어져요",1],["전체는 중성",2],["전기가 통하는 기체",3],["자석에 반응해요",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["상태","네 가지",0]]; if(s===1){ const x=ion(TEMP[S.t]); return [["온도",num(TEMP[S.t])+" K",0],["떨어져 나간 비율",pct(x),1]]; } if(s===2){ const e=S.take-(S.pull?2:0); return [["+ 이온",S.take+"개",0],["남은 전자",e+"개",0],["전하의 합",S.pull?"+2":"0",1]]; } if(s===3) return [["전압",S.volt?"걸었어요":"안 걸었어요",0],["흐르는 전류",S.volt?"플라스마만":"없음",1]]; if(s===4) return [["고른 것",PICK[S.kind][0],0]]; if(s===5) return [["자석",S.mag?"가까이":"없음",1]]; return [["태양계 질량 중 태양","약 99.86%",1]]; },
    steps:[
      {n:"네 번째",k:"개념",h:"얼음, 물, 김 그다음이 있어요",
       b:`<p>얼음을 데우면 물, 더 데우면 김이 돼요. 김을 <b>훨씬 더</b> 데우면 원자가 쪼개지며 네 번째 상태가 돼요.</p><p>이걸 <b>플라스마</b>라고 해요.</p>`,
       r:`그림의 공은 알갱이를 크게 그린 거예요. 네 상태는 왼쪽부터 뜨거워지는 순서예요.`,
       scene:()=>{ const B=[], L=[]; ["고체","액체","기체","플라스마"].forEach((t,k)=>{ const cx=-270+k*180; B.push(part("pad","pd"+k,cx,0,{w:130,d:130,h:8})); seq(9,i=>{ const a=i%3-1, b=Math.floor(i/3)-1, r=rng(k*31+i+2), sp=[28,34,44,44][k]; const x=cx+a*sp+(k?(r()-.5)*[0,14,30,24][k]:0), y=b*sp+(k?(r()-.5)*[0,14,30,24][k]:0), z=k<2?50:50+r()*[0,0,60,60][k]; B.push(ball("m"+k+"_"+i,x,y,z,k===3?(i%2?"acc":"bad"):"teal",k===3?(i%2?"−":"+"):"",k===3&&i%2?18:26)); }); L.push(lab("l"+k,cx,65,0,t,k===3?"sun":"mute",34)); }); return {B,L,V:[[0,0,150]]}; }},
      {n:"데우기",k:"직접 해보기",h:"온도를 올려 전자를 떼어 내요",legend:"수소 원자 10²⁰개/m³일 때의 사하 방정식 계산이에요.",
       b:`<p>원자는 가운데 <b>핵</b>과 그 곁의 <b>전자</b>로 되어 있어요. 세게 부딪히면 전자가 떨어져 나가요. 이걸 <b>이온화</b>라고 해요.</p>`,
       c:S=>{ const x=ion(TEMP[S.t]); return ctl(range("온도","t",S.t,0,TEMP.length-1,1,num(TEMP[S.t])+" K","방 안","5만 K"))+`<p>${x<.001?"거의 모든 원자가 그대로예요.":x<.5?"일부 원자에서 전자가 떨어지기 시작했어요.":x<.97?"절반 넘게 이온과 전자가 됐어요.":"거의 다 이온과 전자예요. 플라스마예요."}</p>`; },
       r:`일부만 떨어져 나가도 플라스마처럼 움직일 수 있어요. 수소 분자가 쪼개지는 과정은 셈에서 뺐어요.`,
       scene:S=>({B:gas(Math.round(ion(TEMP[S.t])*N)),L:[lab("cnt",0,-150,100,`원자 ${N}개 중 ${Math.round(ion(TEMP[S.t])*N)}개 이온화`,"sun")],V:[[0,-160,130],[0,150,0]]})},
      {n:"전하 세기",k:"직접 해보기",h:"+와 −를 모두 더해 봐요",
       b:`<p>전자를 잃은 원자는 +, 떨어진 전자는 −예요. + 전기를 띤 원자를 <b>이온</b>이라고 해요.</p>`,
       c:S=>ctl(range("전자를 떼어 낸 원자","take",S.take,2,8,1,S.take+"개","2개","8개")+picks("전자 2개를 멀리 빼내면?","pull",["그대로","빼내기"],S.pull))+`<p>${S.pull?"합이 +2가 돼요. 남은 + 전기가 전자를 세게 끌어당겨, 실제로는 곧 되돌아오려 해요.":`+${S.take}와 −${S.take}를 더하면 <b>0</b>이에요. 전체로는 전기를 띠지 않아요.`}</p>`,
       scene:S=>{ const B=gas(S.take,.8), far=S.pull?2:0; seq(far,i=>{ const b=B.find(q=>q.id==="e"+i); b.x=250; b.y=-80+i*90; }); return {B,L:[lab("sum",0,-150,100,S.pull?"전체 +2":"전체 0",S.pull?"bad":"ok"),...(far?[lab("far",265,-35,110,"빼낸 전자","mute")]:[])],V:[[280,-80,0],[0,-160,130]]}; }},
      {n:"전기",k:"직접 해보기",h:"플라스마는 전기가 통해요",
       b:`<p>양쪽 판에 전압을 걸어 봐요. 전기가 통하려면 <b>움직일 수 있는 전하</b>가 있어야 해요.</p>`,
       c:S=>ctl(picks("전압","volt",["끄기","걸기"],S.volt))+`<p>${S.volt?"왼쪽 보통 기체는 그대로예요. 오른쪽 플라스마는 전자가 + 판으로, 이온이 − 판으로 움직여 전류가 흘러요.":"전압을 걸기 전에는 알갱이가 제멋대로 움직여요."}</p>`,
       r:`전압이 아주 높으면 보통 기체도 이온화돼 통해요. 번개가 그런 경우예요.`,
       scene:S=>{ const B=[], sh=S.volt?38:0; [-170,170].forEach((cx,k)=>{ B.push(part("pad","plL"+k,cx-110,0,{w:14,d:170,h:80,m:"acc"}), part("pad","plR"+k,cx+110,0,{w:14,d:170,h:80,m:"bad"})); seq(8,i=>{ const x=cx+(i%2?34:-34), y=(Math.floor(i/2)-1.5)*40; if(!k) B.push(ball("g"+i,x,y,50,"teal","",26)); else B.push(ball("q"+i,x+(i%2?sh:-sh),y,50,i%2?"acc":"bad",i%2?"−":"+",i%2?20:26)); }); }); return {B,L:[lab("a",-170,110,0,"보통 기체","mute",30),lab("b",170,110,0,"플라스마","sun",30),lab("p1",60,-100,80,"− 판","mute"),lab("p2",280,-100,80,"+ 판","bad")],V:[[0,0,130]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"이것은 플라스마일까요?",
       b:`<p>하나를 고른 뒤 플라스마인지 맞혀 보세요.</p>`,
       c:S=>{ const [t,y,why]=PICK[S.kind]; return ctl(picks("무엇을 볼까요?","kind",PICK.map(q=>q[0]),S.kind)+GAP+picks("내 답","ans",["플라스마예요","아니에요"],S.ans))+`<p>${S.ans<0?"알갱이 그림을 보고 골라요.":(S.ans===0)===!!y?`<b>맞아요.</b> ${why}`:`<b>다시 생각해 봐요.</b> ${why}`}</p>`; },
       scene:S=>{ const [t,y]=PICK[S.kind], B=[part("pad","box",0,0,{w:300,d:240,h:12,m:y?"violet":"pad"})], ice=S.kind===4; seq(12,i=>{ const r=rng(S.kind*17+i+5), x=ice?(i%4-1.5)*46:(i%4-1.5)*68+(r()-.5)*30, yy=ice?(Math.floor(i/3+0)-1.5)*46:(Math.floor(i/4)-1)*68+(r()-.5)*30, z=ice?50:50+r()*55, charged=y&&(S.kind===3||i%3!==2); B.push(ball("s"+i,x,yy,z,charged?(i%2?"acc":"bad"):"teal",charged?(i%2?"−":"+"):"",charged&&i%2?20:30)); }); return {B,L:[lab("nm",0,0,160,t,"sun")],V:[[0,0,190]]}; }},
      {n:"자석",k:"직접 해보기",h:"자석을 대면 길이 휘어요",
       b:`<p>움직이는 전하는 자석의 힘을 받아요. 전기를 띠지 않은 알갱이는 그냥 지나가요.</p>`,
       c:S=>ctl(picks("자석","mag",["치우기","가까이"],S.mag)+GAP+picks("무엇을 쏠까요?","who",["이온 (+)","전자 (−)","중성 원자"],S.who))+`<p>${!S.mag?"자석이 없으면 셋 다 곧게 가요.":S.who===2?"중성 원자는 자석이 있어도 곧게 가요.":S.who?"전자는 이온과 <b>반대쪽</b>으로 휘어요.":"이온의 길이 옆으로 휘었어요."}</p>`,
       r:`휘는 정도는 어림 그림이에요. 실제 전자는 가벼워서 이온보다 훨씬 심하게 휘어요.`,
       scene:S=>{ const bend=S.mag&&S.who<2?(S.who?-1:1):0, path=seq(21,i=>{ const t=i/20; return [-220+440*t,bend*110*Math.max(0,t-.3)**2*2,60]; }), end=path.at(-1), B=[trace("tr",[{v:path,c:S.who===2?"var(--ink3)":S.who?"var(--acc)":"var(--bad)",k:4,head:1}],460,320,70), ball("shot",end[0]+18,end[1],45,["bad","acc","teal"][S.who],["+","−",""][S.who],30)], L=[lab("st",-230,0,60,"출발","mute",-26)]; if(S.mag){ B.push(part("pad","magN",20,-140,{w:120,d:44,h:60,m:"bad",text:"N극"}), part("pad","magS",20,140,{w:120,d:44,h:60,m:"acc",text:"S극"})); L.push(lab("mg",20,-140,60,"자석","sun",-30)); } return {B,L,V:[[-230,-170,0],[240,170,110]]}; }},
      {n:"우주",k:"직접 해보기",h:"우주에는 플라스마가 흔해요",legend:"태양계 질량 비율의 널리 알려진 어림값이에요.",
       b:`<p>별은 거대한 플라스마 덩어리예요. 우주에서 <b>눈에 보이는 물질</b>은 대부분 플라스마 상태라고 알려져 있어요.</p>`,
       c:S=>ctl(picks("태양계에서 어느 쪽을 볼까요?","sys",["태양","나머지 모두"],S.sys))+`<p>${S.sys===1?"행성, 달, 소행성을 다 합쳐도 약 <b>0.14%</b>예요.":"태양 하나가 태양계 질량의 약 <b>99.86%</b>를 차지해요."}</p>`,
       r:`우리 곁은 고체, 액체, 기체가 많아서 플라스마가 낯설게 느껴질 뿐이에요.`,
       scene:S=>{ const rest=S.sys===1, B=[ball("sunb",-110,0,40,"sun","",190), ball("rest",190,0,60,"teal","",rest?56:34)]; return {B,L:[lab("a",-110,0,240,"태양: 플라스마",rest?"mute":"sun"),lab("b",190,0,130,"행성 등 나머지",rest?"sun":"mute")],V:[[-110,0,270]]}; }}
    ]};
})();

const DEBYE=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const circle=(r,z,c,k=2.5,dash=1)=>({v:seq(49,i=>[r*Math.cos(i/48*2*Math.PI),r*Math.sin(i/48*2*Math.PI),z]),c,k,dash});
  const trace=(id,cx,cy,r,strokes)=>part("fusion3Trace",id,cx,cy,{w:2*r,d:2*r,h:4,strokes});
  const lam=(T,n)=>7434*Math.sqrt(T/n);
  const len=m=>m>=1?`약 ${m.toFixed(1)} m`:m>=.01?`약 ${(m*100).toFixed(1)} cm`:m>=1e-5?`약 ${(m*1000).toFixed(m<1e-4?3:2)} mm`:m>=1e-8?`약 ${(m*1e6).toFixed(m<1e-6?3:1)} µm`:`약 ${(m*1e9).toFixed(3)} nm`;
  const TS=[1,10,100,1000,10000], tsName=t=>t>=1000?t/1000+" keV":t+" eV";
  const times=v=>v>=1?`약 ${big(v)}배`:`약 ${num(1/v)}분의 1`;
  const sup=n=>String(n).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  // 곳: [이름, 온도 eV, 밀도 /m³, 말]
  const PLACE=[["토카막",1e4,1e20,"머리카락 굵기쯤이에요."],["네온관",2,1e15,"뜨거움은 덜해도 훨씬 성겨서 토카막보다 길어요."],["태양 중심",1300,6e31,"원자보다도 작아요. 이렇게 빽빽하면 이 간단한 식은 거친 어림이에요."],["태양풍",10,5e6,"아주 성겨서 10 m쯤이나 돼요."]];
  const CASE=[["토카막 (크기 2 m)",2,1e4,1e20],["태양풍을 담은 1 cm 상자",.01,10,5e6],["네온관 (굵기 1 cm)",.01,2,1e15],["토카막 속 0.01 mm 조각",1e-5,1e4,1e20]];
  const cloud=(n,pre="c",cx=0,cy=0,rad=80)=>seq(n,i=>{ const a=i*2.4+.5, r=rad*(.55+.45*((i*5)%8)/8); return ball(pre+i,cx+r*Math.cos(a),cy+r*Math.sin(a),50+(i%3)*14,"acc","−",20); });
  return {id:"debye",title:"전하를 가려 주는 길이",sub:"플라스마 속 전하는 둘레의 전하에 가려 멀리 못 미쳐요.",legend:EX,key:"디바이 길이 차폐 준중성 Debye",
    init:()=>({step:0,got:0,dist:1,ti:4,ne:20,place:0,mul:0,cs:0,ans:-1,view:0}),
    changed:(S,k)=>{ if(k==="cs") S.ans=-1; },
    acts:{add:S=>{ S.got=Math.min(8,S.got+1); }, reset:S=>{ S.got=0; }},
    goals:[["전자가 모여 가려요",1],["디바이 길이의 뜻",2],["직접 계산하기",3],["플라스마인지 판정",6],["멀리서 보면 중성",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["가운데","+ 이온",0]]; if(s===1) return [["멀리서 느끼는 전하",pct(1-S.got/8),1]]; if(s===2) return [["거리",S.dist+" × λ",0],["가려지고 남은 비율",pct(Math.exp(-S.dist)),1]]; if(s===3) return [["디바이 길이",len(lam(TS[S.ti],10**S.ne)),1]]; if(s===4){ const p=PLACE[S.place]; return [["디바이 길이",len(lam(p[1],p[2])),1]]; } if(s===5) return [["밀도",[1,4,16,100][S.mul]+"배",0],["디바이 길이",`1/${[1,2,4,10][S.mul]}`,1]]; if(s===6){ const c=CASE[S.cs]; return [["크기 ÷ 디바이 길이",times(c[1]/lam(c[2],c[3])),1]]; } const k=[.3,3,30][S.view]; return [["보는 상자",k+" × λ",0],["+와 −의 차이",["눈에 띄어요","조금 보여요","거의 없어요"][S.view],1]]; },
    steps:[
      {n:"둘러싸기",k:"개념",h:"이온 곁에는 전자가 더 모여요",
       b:`<p>교실에서 인기 있는 친구 곁에 사람이 모이듯, + 이온 곁에는 − 전자가 <b>조금 더</b> 머물러요.</p><p>그래서 멀리서는 이온의 전기가 흐려져요.</p>`,
       r:`전자는 계속 빠르게 움직여요. 그림은 평균적으로 더 모인 모습이에요.`,
       scene:()=>({B:[ball("ion",0,0,55,"bad","+",52),...cloud(8)],L:[lab("i",0,0,140,"+ 이온","bad"),lab("e",0,110,0,"더 모인 전자","mute",20)],V:[[-160,0,0],[160,0,170]]})},
      {n:"전하 놓기",k:"직접 해보기",h:"전자를 모아 이온을 가려요",legend:"점 하나는 ‘더 모인 전자’ 1/8개만큼이에요.",
       b:`<p>단추를 눌러 둘레에 전자의 몫을 놓아 보세요. 다 모이면 합쳐서 <b>전자 1개만큼</b>이 돼요.</p>`,
       c:S=>ctl(act("add","전자 몫 놓기")+act("reset","처음부터",1))+`<p>${!S.got?"아직 이온의 + 전기가 그대로 멀리 느껴져요.":S.got<8?"+ 전기 일부가 상쇄돼 멀리서는 약하게 느껴져요.":"둘레까지 합치면 거의 0이에요. 멀리서는 이온이 있는지 알기 어려워요."}</p>`,
       r:`이렇게 둘레 전하가 가려 주는 일을 <b>차폐</b>라고 해요.`,
       scene:S=>({B:[ball("ion",0,0,55,"bad","+",52),...cloud(S.got)],L:[lab("i",0,0,140,S.got===8?"거의 가려졌어요":`남은 몫 ${8-S.got}/8`,S.got===8?"ok":"bad")],V:[[-160,0,0],[160,0,170],[0,110,0]]})},
      {n:"가림 길이",k:"직접 해보기",h:"어디까지 전기가 느껴질까요?",legend:"e^(−거리/λ)로 계산한 값이에요.",
       b:`<p>가려지는 빠르기를 재는 자가 <b>디바이 길이</b>(λ)예요. λ만큼 갈 때마다 남는 몫이 약 37%로 줄어요.</p>`,
       c:S=>ctl(range("이온에서 떨어진 거리","dist",S.dist,0,5,.5,S.dist+" λ","붙어서","5 λ"))+`<p>가림이 없을 때와 비교해 <b>${pct(Math.exp(-S.dist))}</b>만 남아요. ${S.dist===0?"딱 붙으면 가려 줄 전자가 사이에 없어요.":S.dist<2?"아직은 꽤 느껴져요.":S.dist<4?"많이 가려졌어요.":"거의 느낄 수 없어요."}</p>`,
       r:`거리가 멀면 원래도 약해지는데, 여기 비율은 거기에 <b>더해서</b> 줄어드는 몫이에요.`,
       scene:S=>{ const B=[ball("ion",-240,0,40,"bad","+",52), ...[0,1,2,3,4,5].map(k=>part("bar","sc"+k,-150+k*80,0,{w:42,d:42,h:Math.max(3,150*Math.exp(-k)),m:Math.abs(k-S.dist)<.6?"sun":"acc",grow:1})), ball("test",-150+S.dist*80,80,50,"teal","?",30)]; return {B,L:[lab("i",-240,0,110,"이온","bad"),lab("v",-150+S.dist*80,80,50,`${S.dist} λ`,"sun",40),lab("t",50,0,190,"남는 비율","mute")],V:[[260,0,0],[-260,0,200]]}; }},
      {n:"계산",k:"직접 해보기",h:"온도와 밀도로 길이를 구해요",legend:SIM,
       b:`<p>λ ≈ 7,400 × √(온도 ÷ 밀도) m예요. 온도는 eV, 밀도는 1 m³의 전자 수예요.</p>`,
       c:S=>ctl(range("온도","ti",S.ti,0,4,1,tsName(TS[S.ti]),"1 eV","10 keV")+range("전자 밀도","ne",S.ne,14,22,1,"10"+sup(S.ne)+" /m³","성김","빽빽"))+`<p><b>${len(lam(TS[S.ti],10**S.ne))}</b>. 뜨거우면 전자가 잘 안 붙잡혀 길어지고, 빽빽하면 짧아져요.</p>`,
       scene:S=>{ const l=lam(TS[S.ti],10**S.ne), r=Math.max(34,Math.min(170,34+(Math.log10(l)+7)*27)); return {B:[trace("lm",0,0,180,[circle(r,0,"var(--acc)",4)]), ball("ion",0,0,40,"bad","+",40), ...cloud(8,"c",0,0,r*.8)],L:[lab("l",0,0,130,"λ "+len(l),"sun")],V:[[0,0,160]]}; }},
      {n:"여러 곳",k:"직접 해보기",h:"토카막 속에서는 얼마일까요?",legend:"온도와 밀도는 대략 잡은 대표값이에요.",
       b:`<p>토카막 안을 온도 10 keV, 밀도 10²⁰ /m³로 잡아 보고, 다른 곳과 견줘요.</p>`,
       c:S=>{ const p=PLACE[S.place]; return ctl(picks("어디를 볼까요?","place",PLACE.map(q=>q[0]),S.place))+`<p>${tsName(p[1])}, ${p[2].toExponential(0).replace(/e\+(\d+)/,(m,e)=>"×10"+sup(e))} /m³이면 <b>${len(lam(p[1],p[2]))}</b>. ${p[3]}</p>`; },
       r:`keV는 에너지 단위지만 플라스마 온도를 말할 때도 써요. 1 keV는 약 1,160만 K예요.`,
       scene:S=>{ const B=chart(PLACE.map(p=>(Math.log10(lam(p[1],p[2]))+12)*13),{sp:150,w:64,d:64,id:"pl",tone:i=>i===S.place?"sun":"steel"}); return {B,L:B.map((b,i)=>above(b,PLACE[i][0],{tone:i===S.place?"sun":"mute"})).concat([lab("axis",0,120,0,"기둥은 10배마다 한 칸씩","mute",30)]),V:[[0,0,220]]}; }},
      {n:"빽빽하면",k:"직접 해보기",h:"전자가 많으면 가까이서 가려요",legend:SIM,
       b:`<p>온도는 같게 두고 밀도만 올려 봐요. 곁에 전자가 많으면 짧은 거리에서 충분히 가려요.</p>`,
       c:S=>ctl(range("밀도","mul",S.mul,0,3,1,[1,4,16,100][S.mul]+"배","1배","100배"))+`<p>${S.mul?`밀도를 ${[1,4,16,100][S.mul]}배로 하면 디바이 길이는 <b>1/${[1,2,4,10][S.mul]}</b>이 돼요. 제곱근이라서 천천히 줄어요.`:"지금이 기준이에요. 밀도를 올려 보세요."}</p>`,
       r:`토카막 밀도에서는 디바이 길이만 한 공 안에도 전자가 아주 많아요. 그래서 고르게 가려져요.`,
       scene:S=>{ const rr=[130,80,50,30][S.mul]; return {B:[trace("lo",-180,0,140,[circle(130,0,"var(--ink3)")]), ball("i1",-180,0,40,"bad","+",36), ...cloud(8,"a",-180,0,110), trace("hi",180,0,140,[circle(rr,0,"var(--acc)",4)]), ball("i2",180,0,40,"bad","+",36), ...cloud(8,"b",180,0,rr*.85)],L:[lab("a",-180,140,0,"기준 밀도","mute",30),lab("b",180,140,0,`${[1,4,16,100][S.mul]}배 밀도`,"sun",30)],V:[[0,0,150]]}; }},
      {n:"판정",k:"직접 해보기",h:"이것도 플라스마답게 움직일까요?",legend:SIM,
       b:`<p>담긴 곳이 디바이 길이보다 <b>아주 커야</b> 플라스마답게 움직여요. 전자도 넉넉해야 해요.</p>`,
       c:S=>{ const c=CASE[S.cs], l=lam(c[2],c[3]), ok=c[1]>10*l; return ctl(picks("경우","cs",CASE.map(q=>q[0]),S.cs)+GAP+picks("내 판정","ans",["플라스마답다","아니다"],S.ans))+`<p>${S.ans<0?`디바이 길이는 ${len(l)}예요. 크기와 견줘 보세요.`:`<b>${(S.ans===0)===ok?"맞아요.":"다시 봐요."}</b> 크기가 λ의 ${times(c[1]/l)}이라서 ${ok?"넉넉히 커요.":"넉넉하지 않아요."}`}</p>`; },
       scene:S=>{ const c=CASE[S.cs], l=lam(c[2],c[3]), big2=c[1]>10*l, small=c[1]<l, side=big2?300:small?60:130, rr=big2?24:small?170:100; return {B:[part("pad","dev",0,0,{w:side,d:side,h:10,m:S.ans<0?"pad":big2?"teal":"card"}), trace("ring",0,0,180,[circle(rr,16,"var(--acc)",4)]), ball("ion",0,0,40,"bad","+",big2?20:32)],L:[lab("d",0,side/2,0,"담긴 크기","mute",30),lab("r",0,0,120,`파란 원은 λ (비율은 줄여 그렸어요)`,"sun")],V:[[-190,0,0],[190,0,150]]}; }},
      {n:"중성",k:"직접 해보기",h:"크게 보면 +와 −가 비슷해요",
       b:`<p>아주 작은 상자 안은 +나 −가 잠깐 남을 수 있어요. 상자가 λ보다 훨씬 크면 둘이 거의 맞아떨어져요.</p>`,
       c:S=>ctl(picks("들여다보는 크기","view",["λ보다 작게","λ의 몇 배","λ의 수십 배"],S.view))+`<p>${["순간순간 한쪽이 남기도 해요. 가릴 거리가 모자라요.","차이가 많이 줄었어요. 가장자리에만 조금 남아요.","+와 −의 수가 거의 같아요. 이걸 <b>준중성</b>이라고 해요."][S.view]}</p>`,
       r:`‘거의’가 중요해요. 아주 작은 차이만 생겨도 강한 전기장이 생겨 전자를 다시 끌어와요.`,
       scene:S=>{ const n=[5,14,40][S.view], extra=[3,2,0][S.view], side=[120,220,340][S.view], cols=Math.ceil(Math.sqrt(n)), B=[part("pad","win",0,0,{w:side,d:side,h:8})]; seq(n,i=>{ const plus=i<(n+extra)/2|0, j=(i*7+3)%n, r=rng(i+11); B.push(ball("v"+i,(j%cols-(cols-1)/2)*side/cols+(r()-.5)*8,(Math.floor(j/cols)-(Math.ceil(n/cols)-1)/2)*side/cols,50,plus?"bad":"acc",plus?"+":"−",[30,26,20][S.view])); }); const p=seq(n,i=>i<((n+extra)/2|0)).filter(Boolean).length; return {B,L:[lab("c",0,0,130,`+ ${p}개, − ${n-p}개`,"sun")],V:[[-200,0,0],[200,0,160]]}; }}
    ]};
})();

const GYRORAD=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const trace=(id,strokes,w=440,d=440,h=150)=>part("fusion3Trace",id,0,0,{w,d,h,strokes});
  const MD=3.344e-27, ME=9.109e-31, MA=6.64e-27, Q=1.602e-19;
  const rad=(m,E,B,z=1)=>Math.sqrt(2*m*E*Q)/(z*Q*B); // E는 eV
  const mm=r=>r*1000>=10?`약 ${(r*100).toFixed(1)} cm`:r*1000>=.1?`약 ${(r*1000).toFixed(1)} mm`:`약 ${(r*1000).toFixed(3)} mm`;
  const BZ=(n=4,R=190)=>seq(n,i=>{ const a=i/n*2*Math.PI+.6, x=R*Math.cos(a), y=R*Math.sin(a); return {v:[[x,y,0],[x,y,140]],c:"var(--ink3)",k:2.5,head:1}; });
  // 위에서 본 원 궤도. dir: +1, -1, 0(곧게)
  const orbit=(r,dir,c,cx=0)=>({v:dir?seq(61,i=>{ const a=dir*i/60*1.85*Math.PI; return [cx+r*Math.cos(a),r*Math.sin(a),30]; }):[[-180,60,30],[180,60,30]],c,k:4,head:1});
  const tip=(r,dir,cx=0)=>dir?[cx+r*Math.cos(dir*1.85*Math.PI),r*Math.sin(dir*1.85*Math.PI)]:[195,60];
  const scene1=(r,dir,m,sym,text)=>{ const [x,y]=tip(r,dir), B=[trace("o",[...BZ(),orbit(r,dir,dir<0?"var(--acc)":dir?"var(--bad)":"var(--ink3)")]), ball("pt",x,y,15,m,sym,30)]; return {B,L:[lab("b",0,-190,150,"자기장 B (위로)","mute"),lab("r",0,0,30,text,"sun")],V:[[-220,-100,0],[220,100,180]]}; };
  const count=R=>{ const r=rng(21); let out=0; for(let i=0;i<20000;i++){ const c=2*r()-1; if(1-c*c<1/R) out++; } return out/20000; };
  // 자기병 속 길: s는 -1~1, 자기장은 1+(R-1)s²
  const bottle=(R,deg)=>{ const s2=Math.sin(deg*Math.PI/180)**2, out=[]; let s=0, dir=1, ph=0; for(let i=0;i<700;i++){ const B=1+(R-1)*s*s, par=Math.sqrt(Math.max(.012,1-s2*B)); const rr=62*Math.sin(deg*Math.PI/180)/Math.sqrt(B); out.push([s*220,rr*Math.cos(ph),70+rr*Math.sin(ph)]); ph+=.22*Math.sqrt(B); s+=dir*par*.0105; if(s2*(1+(R-1)*s*s)>=1&&s*dir>0){ dir=-dir; s+=dir*.004; } if(Math.abs(s)>1){ out.push([Math.sign(s)*270,rr*Math.cos(ph),70+rr*Math.sin(ph)]); break; } } return out; };
  const flux=R=>[0,1,2,3,4,5].map(k=>{ const a=k*Math.PI/3+.5; return {v:seq(41,i=>{ const s=i/20-1, r=85/Math.sqrt(1+(R-1)*s*s); return [s*220,r*Math.cos(a),70+r*Math.sin(a)]; }),c:"var(--ink3)",k:1.8}; });
  const coil=(x,R)=>({v:seq(33,i=>{ const a=i/32*2*Math.PI, r=85/Math.sqrt(R)+12; return [x,r*Math.cos(a),70+r*Math.sin(a)]; }),c:"#b86f30",k:9});
  return {id:"gyro-radius",title:"자기장 속 나선 운동",sub:"자기장은 전하를 붙잡아 작은 원을 그리게 해요.",legend:SIM,key:"회전 반지름 자이로 로런츠 힘 자기병 거울 비",
    init:()=>({step:0,q:0,v:1000,b:5,who:0,en:0,ang:60,rm:3,pa:60,rm2:2}),
    goals:[["자기장에서 원을 그려요",0],["반지름 공식 r = mv/qB",1],["전자와 이온 견주기",3],["자기력선을 따라 나선",5],["자기병과 새는 입자",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전하",["+","−","없음"][S.q],0],["길",S.q===2?"곧게":"원",1]]; if(s===1) return [["속력",`초속 ${num(S.v)} km`,0],["회전 반지름",mm(MD*S.v*1000/(Q*5)),1]]; if(s===2) return [["자기장",S.b+" T",0],["회전 반지름",mm(MD*1e6/(Q*S.b)),1]]; if(s===3) return [["회전 반지름",mm(rad(S.who?ME:MD,1e4,5)),1]]; if(s===4) return [["회전 반지름",mm(S.en?rad(MA,3.5e6,5,2):rad(MD,1e4,5)),1]]; if(s===5) return [["B와 이루는 각",S.ang+"°",1]]; if(s===6) return [["거울 비",S.rm+"",0],["이 입자는",Math.sin(S.pa*Math.PI/180)**2>1/S.rm?"갇혀요":"새요",1]]; if(s===7) return [["거울 비",S.rm2+"",0],["끝으로 새는 비율",pct(count(S.rm2)),1]]; return []; },
    steps:[
      {n:"쏘기",k:"직접 해보기",h:"자기장 속으로 옆으로 쏴요",legend:EX,
       b:`<p>위로 향한 자기장 속에서 입자를 옆으로 쏴요. 전하는 진행 방향의 옆으로 힘(em 앱의 <b>로런츠 힘</b>)을 받아요.</p>`,
       c:S=>ctl(picks("무엇을 쏠까요?","q",["+ 전하","− 전하","중성"],S.q))+`<p>${["옆으로 계속 밀려서 <b>원</b>을 그려요.","같은 원이지만 도는 방향이 <b>반대</b>예요.","전하가 없으면 힘을 안 받아 곧게 빠져나가요."][S.q]}</p>`,
       r:`이 힘은 속력을 바꾸지 않고 방향만 바꿔요. 그래서 원이 돼요.`,
       scene:S=>scene1(110,[1,-1,0][S.q],["bad","acc","teal"][S.q],["+","−",""][S.q],S.q===2?"곧은 길":"원 궤도")},
      {n:"빠를수록",k:"직접 해보기",h:"빠르면 원이 커져요",
       b:`<p>반지름은 <b>r = mv ÷ (qB)</b>예요. 중수소 이온을 5 T 자기장에 넣고 속력을 바꿔 봐요.</p>`,
       c:S=>ctl(range("옆으로 달리는 속력","v",S.v,200,2000,100,`초속 ${num(S.v)} km`,"느리게","빠르게"))+`<p>반지름은 <b>${mm(MD*S.v*1000/(Q*5))}</b>예요. 속력이 두 배면 반지름도 두 배예요.</p>`,
       r:`T(테슬라)는 자기장 세기의 단위예요. 냉장고 자석은 0.01 T 안팎이에요.`,
       scene:S=>scene1(25+S.v*.075,1,"bad","D",mm(MD*S.v*1000/(Q*5)))},
      {n:"자기장",k:"직접 해보기",h:"자기장이 세면 원이 작아져요",
       b:`<p>중수소 이온의 속력을 초속 1,000 km로 두고 자기장만 바꿔요.</p>`,
       c:S=>ctl(range("자기장","b",S.b,1,10,1,S.b+" T","약하게","세게"))+`<p>반지름은 <b>${mm(MD*1e6/(Q*S.b))}</b>예요. 자기장이 두 배면 반지름은 절반이에요.</p>`,
       r:`작게 돌수록 자기력선에서 덜 벗어나요. 그래서 핵융합 장치는 강한 자석을 써요.`,
       scene:S=>scene1(180/S.b,1,"bad","D",mm(MD*1e6/(Q*S.b)))},
      {n:"가벼우면",k:"직접 해보기",h:"전자는 훨씬 작게 돌아요",
       b:`<p>에너지가 같은 10 keV, 자기장 5 T예요. 무거운 중수소 이온과 가벼운 전자를 견줘요.</p>`,
       c:S=>ctl(picks("어느 쪽을 볼까요?","who",["중수소 이온","전자"],S.who))+`<p>${S.who?"전자는 약 0.067 mm예요. 이온보다 약 60배 작아서 점처럼 보여요.":"중수소 이온은 약 4 mm예요. 무거워서 크게 돌아요."}</p>`,
       r:`원 크기는 실제 비율대로 그렸어요. 전자는 더 빠르지만 훨씬 가벼워서 반지름이 작아요.`,
       scene:S=>{ const R=150, r=R*rad(ME,1e4,5)/rad(MD,1e4,5), [x,y]=tip(R,1), B=[trace("o",[...BZ(),orbit(R,1,S.who?"var(--line2)":"var(--bad)"),orbit(r,-1,"var(--acc)")]), ball("pt",x,y,15,"bad","D",30), ball("el",8,0,40,"acc","−",S.who?20:12)]; return {B,L:[lab("b",0,-190,150,"자기장 B","mute"),lab("i",x,y,30,"이온 "+mm(rad(MD,1e4,5)),S.who?"mute":"sun",42),lab("e",0,0,60,"전자 "+mm(rad(ME,1e4,5)),S.who?"sun":"mute",-30)],V:[[-220,-100,0],[220,100,180]]}; }},
      {n:"얼마나",k:"직접 해보기",h:"장치 크기와 견주면 작아요",
       b:`<p>D-T 핵융합에서 나오는 헬륨은 3.5 MeV로 아주 빨라요. 그래도 장치 속에 잡힐까요?</p>`,
       c:S=>ctl(picks("입자 (자기장 5 T)","en",["10 keV 중수소","3.5 MeV 헬륨"],S.en))+table(["","회전 반지름"],[["중수소 10 keV",mm(rad(MD,1e4,5))],["헬륨 3.5 MeV",mm(rad(MA,3.5e6,5,2))],["용기 (예)","약 2 m"]])+`<p>${S.en?"헬륨도 용기보다 훨씬 작게 돌아요. 그래서 플라스마를 데울 수 있어요.":"고작 몇 mm라서 자기력선에 꼭 붙어 다녀요."}</p>`,
       scene:S=>{ const r=S.en?110:110*rad(MD,1e4,5)/rad(MA,3.5e6,5,2), [x,y]=tip(r,1); return {B:[trace("o",[...BZ(),orbit(r,1,"var(--bad)")]), ball("pt",x,y,15,S.en?"sun":"bad",S.en?"He":"D",S.en?34:18)],L:[lab("b",0,-190,150,"자기장 B","mute"),lab("r",0,0,70,mm(S.en?rad(MA,3.5e6,5,2):rad(MD,1e4,5)),"sun")],V:[[-220,-100,0],[220,100,180]]}; }},
      {n:"나선",k:"직접 해보기",h:"자기력선을 감으며 달려요",
       b:`<p>입자가 비스듬히 날면, 옆으로 가는 몫은 원이 되고 나란한 몫은 그대로 앞으로 가요.</p>`,
       c:S=>ctl(range("자기장과 이루는 각","ang",S.ang,0,90,5,S.ang+"°","나란히","직각"))+`<p>${S.ang===0?"자기력선을 따라 <b>곧게</b> 가요. 힘을 안 받아요.":S.ang===90?"앞으로는 못 가고 제자리에서 <b>원</b>만 그려요.":S.ang<45?"길게 늘어난 나선이에요. 앞으로 잘 나아가요.":"촘촘한 나선이에요. 앞으로는 천천히 가요."}</p>`,
       r:`자기장은 옆으로는 잡아 주지만 <b>나란한 방향</b>은 막지 못해요.`,
       scene:S=>{ const a=S.ang*Math.PI/180, r=60*Math.sin(a), pitch=190*Math.cos(a), turns=4, x0=-200, path=seq(241,i=>{ const t=i/240*turns, ph=t*2*Math.PI; return [x0+pitch*t*(400/760),r*(Math.cos(ph)-1),70+r*Math.sin(ph)]; }), e=path.at(-1); return {B:[trace("h",[...[-85,85].map(y=>({v:[[-230,y,70],[230,y,70]],c:"var(--ink3)",k:2,head:1})),{v:[[-230,-r,70],[230,-r,70]],c:"var(--line2)",k:2,dash:1},{v:path,c:"var(--bad)",k:3.5,head:S.ang<90}],500,220,150), ball("pt",e[0],e[1],e[2]-13,"bad","+",26)],L:[lab("b",210,-85,90,"자기장 B","mute",-18),lab("s",-200,0,70,"출발","mute",46)],V:[[-240,-90,0],[250,90,150]]}; }},
      {n:"자기병",k:"직접 해보기",h:"양 끝을 조이면 되튕겨요",
       b:`<p>끝을 세게 조인 모양을 <b>자기병</b>이라 해요. 끝과 가운데의 세기 비를 <b>거울 비</b>라고 해요.</p>`,
       c:S=>{ const hold=Math.sin(S.pa*Math.PI/180)**2>1/S.rm; return ctl(range("거울 비","rm",S.rm,1.5,8,.5,S.rm+"","약하게","세게")+range("가운데에서의 각","pa",S.pa,10,85,5,S.pa+"°","나란히","직각"))+`<p>${hold?"끝에 다가가면 되튕겨서 <b>갇혀요</b>.":"너무 나란히 달려서 끝을 <b>뚫고 나가요</b>."}</p>`; },
       scene:S=>{ const path=bottle(S.rm,S.pa), e=path.at(-1), hold=Math.sin(S.pa*Math.PI/180)**2>1/S.rm; return {B:[trace("m",[coil(-220,S.rm),...flux(S.rm),{v:path,c:hold?"var(--acc)":"var(--bad)",k:2.6,head:1},coil(220,S.rm)],560,220,170), ball("pt",e[0],e[1],e[2]-12,hold?"acc":"bad","+",24)],L:[lab("c",-220,0,150,"코일","mute"),lab("h",0,0,170,hold?"갇힘":"새어 나감",hold?"ok":"bad")],V:[[-290,0,0],[290,0,200]]}; }},
      {n:"새는 양",k:"직접 해보기",h:"아무리 조여도 조금은 새요",
       b:`<p>여러 방향의 입자를 고루 넣고, 끝으로 빠지는 수를 세요.</p>`,
       c:S=>ctl(range("거울 비","rm2",S.rm2,1.5,10,.5,S.rm2+"","약하게","세게"))+`<p>${num(20000)}개 중 <b>${pct(count(S.rm2))}</b>가 새요. 조일수록 줄지만 0이 되지는 않아요.</p>`,
       r:`갇힌 입자도 서로 부딪혀 방향이 바뀌면 새요. 끝을 아예 없애면 어떨까요? 다음 레슨의 도넛이에요.`,
       scene:S=>{ const n=30, lost=Math.round(count(S.rm2)*n), B=[trace("m",[coil(-150,S.rm2),...flux(S.rm2).map(f=>({...f,v:f.v.map(p=>[p[0]*150/220,p[1],p[2]])})),coil(150,S.rm2)],560,260,170)]; seq(n,i=>{ const out=i<lost, side=i%2?1:-1; B.push(ball("k"+i,out?side*(205+Math.floor(i/2)*22):((i*37)%23-11)*10,out?((i*13)%5-2)*16:((i*17)%9-4)*11,62,out?"bad":"acc","",15)); }); return {B,L:[lab("a",0,0,180,`갇힘 ${n-lost}개`,"ok"),lab("b",230,0,130,`샘 ${lost}개 (30개 중)`,"bad")],V:[[-290,0,0],[290,0,200]]}; }}
    ]};
})();

const TOKAMAKS=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const ring=(o={},cx=0,id="ring")=>ART.fusion3Ring.fit(id,cx,0,{R:165,r:30,vr:54,...o});
  const view=[[-240,0,0],[240,0,0],[0,-240,120],[0,240,0]];
  const qOf=I=>5/I;
  return {id:"tokamak",title:"토카막: 도넛 모양의 자기 그릇",sub:"끝을 이어 도넛을 만들고, 자기력선을 비틀어 가둬요.",legend:EX,key:"tokamak 안전 계수 q 스텔러레이터 ITER 플라스마 전류",
    init:()=>({step:0,bend:0,time:0,cur:0,amp:1.5,pick:3,mag:0,type:0,gain:2}),
    goals:[["끝을 이으면 도넛",0],["둘레 자기장만으로는 새요",1],["전류가 선을 비틀어요",2],["안전 계수 q",4],["큰 장치의 목표",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["끝",S.bend===100?"없어요":"두 곳 열림",1]]; if(s===1) return [["자기장","둘레 방향만",0],["플라스마",S.time<2?"제자리":"바깥으로",1]]; if(s===2) return [["플라스마 전류",S.cur?"흘러요":"없어요",0],["자기력선",S.cur?"비틀림":"동그란 고리",1]]; if(s===3) return [["전류",S.amp+" MA",0],["안전 계수 q",qOf(S.amp).toFixed(1),1]]; if(s===4) return [["그림의 선","한 줄",0]]; if(s===5) return [["코일",["둘레","전류","위치"][S.mag],1]]; if(s===6) return [["비틀림",S.type?"코일 모양":"전류",1]]; return [["넣는 가열","50 MW",0],["나오는 핵융합",50*[1,5,10][S.gain]+" MW",1]]; },
    steps:[
      {n:"끝 잇기",k:"직접 해보기",h:"새는 끝을 서로 이어요",
       b:`<p>자기병은 끝으로 새요. 긴 관을 휘어 <b>끝과 끝</b>을 이으면 새어 나갈 끝이 없어져요.</p>`,
       c:S=>ctl(range("관 휘기","bend",S.bend,0,100,10,S.bend+"%","곧은 관","도넛"))+`<p>${S.bend===0?"곧은 관이에요. 양 끝이 열려 있어요.":S.bend<100?"끝이 가까워지고 있어요. 아직은 틈으로 새요.":"끝이 만났어요! 자기력선을 따라 달려도 계속 돌아요."}</p>`,
       r:`이런 도넛 모양의 가두는 장치 중 하나가 <b>토카막</b>이에요. 용기 윗부분은 안이 보이게 뺐어요.`,
       scene:S=>({B:[ring({R:105,r:22,vr:40,bend:S.bend/100,ln:1})],L:[lab("t",0,0,130,S.bend===100?"도넛":"열린 관",S.bend===100?"ok":"mute")],V:[[-340,0,0],[340,0,0],[0,0,190]]})},
      {n:"쏠림",k:"직접 해보기",h:"도넛만으로는 바깥으로 밀려요",
       b:`<p>도넛은 안쪽 자기장이 바깥쪽보다 세요. 그러면 + 이온과 − 전자가 <b>위아래로 갈라져요</b>.</p>`,
       c:S=>ctl(range("시간 흐르기","time",S.time,0,4,1,["처음","잠깐 뒤","조금 뒤","더 뒤","벽 근처"][S.time],"처음","나중"))+`<p>${["아직은 잘 담겨 있어요.","+는 위로, −는 아래로 조금씩 옮겨 가요.","갈라진 전하가 위아래 전기장을 만들어요.","그 전기장과 자기장이 함께 플라스마를 <b>바깥으로</b> 밀어요.","벽에 닿아 식어요. 가두기에 실패했어요."][S.time]}</p>`,
       r:`+와 −가 위인지 아래인지는 자기장 방향에 따라 바뀌어요.`,
       scene:S=>{ const t=S.time, out=[0,0,6,24,42][t], B=[ring({r:20,vr:62,ln:1,drift:out,heat:t===4?0:1})], up=[0,30,44,50,30][t]; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([cx,cy],i)=>{ const x=cx*(165+out), y=cy*(165+out); B.push(ball("ip"+i,x-10,y+10,52+up,"bad","+",24), ball("im"+i,x+12,y-12,48-up,"acc","−",18)); }); return {B,L:[lab("t",0,0,150,t<3?"전하가 갈라져요":"바깥으로 밀려요",t<3?"sun":"bad")],V:[...view,[0,0,190]]}; }},
      {n:"전류",k:"직접 해보기",h:"플라스마에 전류를 흘려요",
       b:`<p>플라스마는 전기가 통해요. 도넛을 따라 <b>전류</b>를 흘리면 단면을 감는 자기장이 새로 생겨요.</p>`,
       c:S=>ctl(picks("플라스마 전류","cur",["끄기","흘리기"],S.cur))+`<p>${S.cur?"둘레 자기장과 감는 자기장이 합쳐져 <b>비틀린 선</b>이 돼요. 입자가 위와 아래를 번갈아 지나 쏠림이 지워져요.":"자기력선이 동그란 고리예요. 위로 간 입자는 계속 위에 있어요."}</p>`,
       r:`전류는 주로 가운데 큰 코일이 변압기처럼 만들어요. 그래서 오래 흘리려면 다른 방법이 더 필요해요.`,
       scene:S=>({B:[ring({ln:S.cur?3:1,flow:S.cur,q:2,r:34})],L:[lab("t",0,0,140,S.cur?"빨간 화살표: 전류":"전류 없음",S.cur?"bad":"mute")],V:view})},
      {n:"감기",k:"직접 해보기",h:"전류가 세면 더 촘촘히 감겨요",legend:"반지름 3 m, 단면 1 m, 3 T로 어림 계산했어요.",
       b:`<p>한 줄이 단면을 한 바퀴 도는 동안 도넛을 몇 바퀴 도는지가 <b>안전 계수 q</b>예요.</p>`,
       c:S=>{ const q=qOf(S.amp); return ctl(range("플라스마 전류","amp",S.amp,1,4,.5,S.amp+" MA","약하게","세게"))+`<p>q ≈ <b>${q.toFixed(1)}</b>. ${q>3?"천천히 감겨요. 안정한 편이지만 전류 가열은 약해요.":q>=2?"적당히 감겼어요. 가장자리 q는 보통 3 안팎으로 잡아요.":"너무 세게 감겨요. 가장자리 q가 2 아래면 플라스마가 무너지기 쉬워요."}</p>`; },
       r:`MA는 100만 암페어예요. 실제 q는 단면 모양에 따라 달라져요.`,
       scene:S=>({B:[ring({ln:3,flow:1,q:qOf(S.amp),r:34,heat:qOf(S.amp)<2?0:1,shake:qOf(S.amp)<2?11:0})],L:[lab("t",0,0,140,"q ≈ "+qOf(S.amp).toFixed(1),qOf(S.amp)<2?"bad":"sun")],V:view})},
      {n:"q 읽기",k:"직접 해보기",h:"굵은 한 줄을 따라가 q를 읽어요",
       b:`<p>굵은 선이 처음 자리로 돌아올 때까지 도넛을 <b>몇 바퀴</b> 도는지 세 보세요.</p>`,
       c:S=>ctl(picks("그림의 q는?","pick",["2","3","5"],S.pick<3?S.pick:-1))+`<p>${S.pick>2?"가운데 구멍 둘레를 몇 번 도는지 눈으로 따라가요. 뒤로 숨은 부분은 끊겨 보여요.":S.pick===1?"<b>맞아요.</b> 도넛을 3바퀴 도는 동안 단면을 한 바퀴 돌아요. q = 3이에요.":"다시 세 봐요. 선이 위쪽에 다시 올 때까지 도넛을 몇 번 돌까요? 세 겹이 보여요."}</p>`,
       r:`q가 딱 떨어지는 값인 곳은 선이 제자리로 닫혀 흔들림이 자라기 쉬워요.`,
       scene:()=>({B:[ring({ln:4,q:3,r:38,heat:1})],L:[lab("t",0,0,140,"한 줄 따라가기","sun")],V:view})},
      {n:"코일",k:"직접 해보기",h:"자석은 세 가지 일을 나눠 해요",
       b:`<p>토카막은 여러 자석이 함께 일해요. 하나씩 골라 보세요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","mag",["둘레 방향 코일","플라스마 전류","위아래 고리 코일"],S.mag))+`<p>${["용기를 감싼 코일들이 <b>가장 센</b> 둘레 방향 자기장을 만들어요. 큰 장치는 초전도 코일을 쓰기도 해요.","플라스마 속 전류가 선을 <b>비틀어요</b>. 따로 감은 전선이 아니에요.","위아래의 큰 고리 코일이 플라스마의 <b>위치와 모양</b>을 잡아 줘요."][S.mag]}</p>`,
       r:`초전도 코일은 아주 차갑게 식혀야 해요. 1억 K 플라스마와 몇 m 거리에 있어요.`,
       scene:S=>{ const hoops=[]; if(S.mag===2){ const hoop=z=>({v:seq(65,i=>{ const a=i/64*2*Math.PI; return [255*Math.cos(a),255*Math.sin(a),z]; }),c:"#b86f30",k:9}); hoops.push(hoop(140),hoop(-20)); } const B=[ring({coil:S.mag===0?1:0,flow:S.mag===1?1:0,ln:S.mag===1?3:0,q:3,r:32,extra:hoops})]; return {B,L:[lab("t",0,0,160,["둘레 방향 코일","플라스마 전류","고리 코일"][S.mag],"sun")],V:[...view,[0,0,190]]}; }},
      {n:"별 모양",k:"직접 해보기",h:"전류 없이 비트는 장치도 있어요",
       b:`<p>코일 자체를 꼬아서 선을 비트는 장치를 <b>스텔러레이터</b>라고 해요. 토카막과 견줘 보세요.</p>`,
       c:S=>ctl(picks("장치","type",["토카막","스텔러레이터"],S.type))+`<p>${S.type?"큰 플라스마 전류가 필요 없어 오래 켜 두기에 유리해요. 대신 코일 모양이 복잡해요.":"모양이 단순하고 연구가 많이 쌓였어요. 대신 큰 전류가 흘러 갑자기 무너질 수 있어요."}</p>`,
       r:`둘 다 연구 중이에요. 어느 쪽이 발전소에 맞을지는 아직 정해지지 않았어요.`,
       scene:S=>({B:[ring({stell:S.type,flow:S.type?0:1,r:34,heat:1,coil:0,vr:62})],L:[lab("t",0,0,150,S.type?"꼬인 모양 (간단히 그림)":"둥근 단면","sun")],V:[...view,[0,0,190]]})},
      {n:"큰 장치",k:"직접 해보기",h:"ITER의 목표는 Q = 10이에요",legend:"가열 50 MW일 때의 목표값 계산이에요.",
       b:`<p>여러 나라가 프랑스에 <b>ITER</b>라는 큰 토카막을 짓고 있어요. <b>Q</b>는 핵융합 출력 ÷ 넣은 가열이에요.</p>`,
       c:S=>ctl(picks("Q","gain",["1","5","10"],S.gain))+`<p>50 MW로 데워 <b>${50*[1,5,10][S.gain]} MW</b>의 핵융합을 내는 셈이에요. ${["넣은 만큼만 나와요.","넣은 것의 5배예요.","ITER가 목표로 하는 값이에요."][S.gain]}</p>`,
       r:`ITER는 실험 장치라서 전기를 만들지는 않아요. 목표를 이룰지는 켜 봐야 알아요.`,
       scene:S=>{ const out=50*[1,5,10][S.gain]; return {B:[ring({r:30,flow:1,heat:S.gain+1>3?3:S.gain+1},-70), part("bar","pin",230,-70,{h:14,m:"steel",grow:1}), part("bar","pout",230,70,{h:out*.28,m:"sun",grow:1})],L:[lab("a",230,-70,0,"넣음 50 MW","mute",80),lab("b",230,70,out*.28,`핵융합 ${out} MW`,"sun",-28)],V:[[-290,0,0],[280,70,180],[0,-240,100],[0,240,0]]}; }}
    ]};
})();

const PLASMAHEAT=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const ring=(o={},cx=0)=>ART.fusion3Ring.fit("ring",cx,0,{R:140,r:30,vr:52,...o});
  const view=[[-280,0,0],[280,0,0],[0,-220,130],[0,220,0]];
  // 반지름 3 m, 단면 1 m 토카막의 옴 가열(MW). 저항은 온도의 -1.5제곱
  const ohm=(I,T)=>2.8e-8*Math.pow(T,-1.5)*(I*1e6/Math.PI)**2*59.2/1e6;
  const mw=v=>v>=.095?`약 ${v.toFixed(1)} MW`:`약 ${v.toFixed(2)} MW`;
  const TK=[.3,.5,1,2,3,5,10];
  // 부피 100 m³, 밀도 5×10¹⁹: 온도 1 keV마다 2.4 MJ를 품어요
  const temp=(P,tau)=>P*tau/2.4;
  const hot=T=>T>=10?3:T>=5?2:T>=1?1:0;
  const beam=(from,to,c,k=8,dash=0)=>({v:[from,to],c,k,head:1,dash});
  const press=B=>.03*B*B/(2*4e-7*Math.PI)/101325;
  return {id:"plasma-heat",title:"플라스마를 덥히고 지키는 법",sub:"넣는 열과 새는 열이 맞는 곳에서 온도가 정해져요.",legend:SIM,key:"옴 가열 중성 입자 빔 전파 가열 가둠 시간 베타 붕괴 disruption",
    init:()=>({step:0,amp:2,ti:2,way:0,nbi:10,rf:10,pw:30,tau:5,shake:2,bt:5,safe:0}),
    goals:[["옴 가열의 한계",1],["세 가지 가열",3],["열의 균형 τ_E",4],["불안정하면 식어요",5],["안전하게 멈추기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전류",S.amp+" MA",0],["옴 가열",mw(ohm(S.amp,1)),1]]; if(s===1) return [["온도",TK[S.ti]+" keV",0],["옴 가열",mw(ohm(2,TK[S.ti])),1]]; if(s===2) return [["가열 방법",["중성 입자 빔","이온 전파","전자 전파"][S.way],1]]; if(s===3) return [["가열 합계",1+S.nbi+S.rf+" MW",1]]; if(s===4){ const T=temp(S.pw,S.tau/10); return [["가둠 시간",(S.tau/10).toFixed(1)+"초",0],["균형 온도",`약 ${T.toFixed(1)} keV`,1]]; } if(s===5) return [["흔들림",S.shake+" / 10",0],["플라스마",S.shake>6?"무너짐":"버팀",1]]; if(s===6) return [["자기장",S.bt+" T",0],["버티는 압력",`약 ${press(S.bt).toFixed(1)} 기압`,1]]; return [["에너지가 가는 곳",S.safe?"벽 전체":"한 점",1]]; },
    steps:[
      {n:"옴 가열",k:"직접 해보기",h:"전류만 흘려도 뜨거워져요",legend:"반지름 3 m 장치, 1 keV일 때의 어림 계산이에요.",
       b:`<p>전열기처럼 저항에 전류가 흐르면 열이 나요. 플라스마 전류로 데우는 걸 <b>옴 가열</b>이라고 해요.</p>`,
       c:S=>ctl(range("플라스마 전류","amp",S.amp,.5,2.5,.5,S.amp+" MA","약하게","세게"))+`<p>가열은 <b>${mw(ohm(S.amp,1))}</b>예요. 전류가 두 배면 열은 네 배예요. 하지만 전류를 마냥 키우면 q가 작아져 불안정해요.</p>`,
       scene:S=>({B:[ring({flow:1,ln:3,q:5/S.amp,heat:S.amp<1?0:1,r:22+S.amp*5})],L:[lab("t",0,0,140,"전류 "+S.amp+" MA","bad")],V:view})},
      {n:"한계",k:"직접 해보기",h:"뜨거워질수록 덜 데워져요",legend:"전류 2 MA로 둔 어림 계산이에요.",
       b:`<p>금속과 반대로 플라스마는 <b>뜨거울수록 저항이 줄어요</b>. 같은 전류를 흘려도 열이 적게 나요.</p>`,
       c:S=>ctl(range("플라스마 온도","ti",S.ti,0,6,1,TK[S.ti]+" keV","0.3 keV","10 keV"))+`<p>옴 가열은 <b>${mw(ohm(2,TK[S.ti]))}</b>예요. ${TK[S.ti]<1?"식어 있을 때는 잘 데워져요.":TK[S.ti]<3?"벌써 힘이 많이 빠졌어요.":"거의 도움이 안 돼요. 다른 가열이 필요해요."}</p>`,
       r:`몇 keV가 되면 플라스마는 구리보다도 전기가 잘 통해요.`,
       scene:S=>{ const B=chart(TK.map(t=>ohm(2,t)),{sp:72,w:50,d:60,unit:40,id:"o",tone:i=>i===S.ti?"sun":"acc"}); return {B,L:[above(B[S.ti],`${TK[S.ti]} keV: ${mw(ohm(2,TK[S.ti]))}`,{tone:"sun"}),lab("x",0,80,0,"왼쪽은 차갑고 오른쪽은 뜨거워요","mute",100)],V:[[0,0,210]]}; }},
      {n:"빔과 전파",k:"직접 해보기",h:"밖에서 에너지를 넣어 줘요",legend:EX,
       b:`<p>빠른 원자를 쏘아 넣거나, 입자가 도는 박자에 맞는 <b>전파</b>를 쏴요. 전자레인지처럼요.</p>`,
       c:S=>ctl(picks("방법","way",["중성 입자 빔","이온 전파","전자 전파"],S.way))+`<p>${["전기를 띠지 않아야 자기장에 휘지 않고 속까지 들어가요. 안에서 이온이 된 뒤 부딪히며 열을 나눠요.","중수소 이온은 5 T에서 1초에 약 <b>3,800만 번</b> 돌아요. 그 박자의 전파(수십 MHz)를 써요.","전자는 5 T에서 1초에 약 <b>1,400억 번</b> 돌아요. 훨씬 높은 주파수의 전파를 써요."][S.way]}</p>`,
       r:`그네를 박자에 맞춰 밀면 점점 높이 올라가는 것과 비슷해요. 이를 공명이라고 해요.`,
       scene:S=>{ const nb=S.way===0, src=part(nb?"server":"edge","src",-270,120,nb?{w:74,d:64,h:80,m:"violet",icon:"bolt"}:{m:S.way===1?"sun":"acc"}), B=[ring({heat:2,extra:[beam([-265,110,58],[-135,45,58],S.way===0?"#3b8152":S.way===1?"#d8902a":"#2f6fd0",nb?9:6,!nb)]},40), src]; if(nb) seq(3,i=>B.push(ball("nb"+i,-210+i*45,103-i*22,66,"green","D",20))); return {B,L:[lab("s",-270,120,0,["중성 입자 빔","이온 전파 안테나","전자 전파 안테나"][S.way],"sun",46)],V:view}; }},
      {n:"합계",k:"직접 해보기",h:"세 가지를 더해 MW를 채워요",
       b:`<p>MW는 1초에 100만 J을 넣는다는 뜻이에요. 옴 가열은 약 1 MW로 두고 나머지를 정해요.</p>`,
       c:S=>ctl(range("중성 입자 빔","nbi",S.nbi,0,30,5,S.nbi+" MW","끔","30 MW")+range("전파","rf",S.rf,0,20,5,S.rf+" MW","끔","20 MW"))+`<p>1 + ${S.nbi} + ${S.rf} = <b>${1+S.nbi+S.rf} MW</b>예요. 1 kW 전기난로 ${num((1+S.nbi+S.rf)*1000)}대만큼이에요.</p>`,
       scene:S=>{ const v=[1,S.nbi,S.rf], B=v.map((k,i)=>part("bar","h"+i,-210+i*100,100,{h:Math.max(4,k*5),m:["bad","green","sun"][i],grow:1})); return {B:[...B,part("bar","sum",170,-30,{w:80,d:70,h:Math.max(4,(1+S.nbi+S.rf)*4),m:"acc",grow:1})],L:[...B.map((b,i)=>under(b,["옴 ","빔 ","전파 "][i]+v[i])),lab("s",170,-30,(1+S.nbi+S.rf)*4+4,`합 ${1+S.nbi+S.rf} MW`,"sun",-30)],V:[[-240,100,0],[220,-30,260]]}; }},
      {n:"열 균형",k:"직접 해보기",h:"새는 만큼 넣으면 온도가 멈춰요",legend:"부피 100 m³, 밀도 5×10¹⁹ /m³의 작은 모형이에요.",
       b:`<p>열을 품고 버티는 시간이 <b>가둠 시간 τ_E</b>예요. 온도 = 가열 × τ_E ÷ 2.4 (keV)가 돼요.</p>`,
       c:S=>{ const t=S.tau/10, T=temp(S.pw,t); return ctl(range("가열","pw",S.pw,5,50,5,S.pw+" MW","5","50")+range("가둠 시간","tau",S.tau,1,15,1,t.toFixed(1)+"초","잘 샘","잘 가둠"))+`<p>${S.pw} × ${t.toFixed(1)} ÷ 2.4 = <b>${T.toFixed(1)} keV</b>. ${T>=10?"목표 10 keV를 넘었어요!":"목표 10 keV에는 모자라요."}</p>`; },
       scene:S=>{ const t=S.tau/10, T=temp(S.pw,t), leak=Math.round(12/(1+t*3))+2, strokes=seq(leak,i=>{ const a=i/leak*2*Math.PI+.3; return beam([200*Math.cos(a),200*Math.sin(a),45],[245*Math.cos(a),245*Math.sin(a),45],"#d8602a",4); }), B=[ring({heat:hot(T),ln:3,q:3,extra:strokes},-60), part("bar","th",250,0,{w:50,d:50,h:Math.max(4,Math.min(32,T)*6),m:T>=10?"sun":"acc",grow:1}), part("pad","goal",250,0,{z:60,w:74,d:74,h:3,m:"bad"})]; return {B,L:[lab("g",250,0,Math.max(64,Math.min(32,T)*6),`${T.toFixed(1)} keV`,T>=10?"sun":"mute",-30),lab("g2",250,37,60,"목표 10","bad",36),lab("lk",-60,0,150,"주황 화살표: 새는 열","mute")],V:view}; }},
      {n:"흔들기",k:"직접 해보기",h:"흔들림이 커지면 순식간에 식어요",legend:EX,
       b:`<p>압력이나 전류가 지나치면 플라스마가 꿈틀거려요. 이런 흔들림을 <b>불안정성</b>이라고 해요.</p>`,
       c:S=>ctl(range("흔들림 키우기","shake",S.shake,0,10,1,S.shake+"","잔잔","심함"))+`<p>${S.shake<3?"잔잔해요. 열이 잘 담겨 있어요.":S.shake<7?"출렁이지만 아직 버텨요. 열이 더 빨리 새요.":"무너졌어요! 아주 짧은 순간에 열을 벽에 쏟고 식어요. 이를 <b>붕괴</b>(disruption)라고 해요."}</p>`,
       r:`문턱 6은 설명용이에요. 실제 장치는 자석과 가열을 조절해 흔들림이 커지기 전에 누르려 해요.`,
       scene:S=>({B:[ring({shake:S.shake>6?22:S.shake*2.2,heat:S.shake>6?0:S.shake>2?2:3,r:S.shake>6?18:30})],L:[lab("t",0,0,150,S.shake>6?"식어 버림":"뜨거운 플라스마",S.shake>6?"bad":"sun")],V:view})},
      {n:"버티는 힘",k:"직접 해보기",h:"자기장이 세면 압력을 더 버텨요",legend:"베타 한계를 3%로 잡은 계산이에요.",
       b:`<p>플라스마 압력 ÷ 자기장의 압력을 <b>베타</b>라고 해요. 토카막은 보통 몇 %까지만 버텨요.</p>`,
       c:S=>ctl(range("자기장","bt",S.bt,2,10,1,S.bt+" T","약하게","세게"))+`<p>버티는 압력은 약 <b>${press(S.bt).toFixed(1)} 기압</b>이에요. 자기장이 두 배면 네 배가 돼요.</p>`,
       r:`압력이 높을수록 핵융합이 잘 일어나요. 그래서 강한 자석 연구가 중요해요.`,
       scene:S=>({B:[ring({coil:1,r:18+S.bt*2,heat:S.bt>6?3:2,vr:52},-60), part("bar","pr",250,0,{w:54,d:54,h:press(S.bt)*16,m:"sun",grow:1})],L:[lab("p",250,0,press(S.bt)*16,`${press(S.bt).toFixed(1)} 기압`,"sun",-30),lab("b",-60,0,150,S.bt+" T 코일","mute")],V:[...view,[250,0,210]]})},
      {n:"멈춤 장치",k:"개념",h:"무너질 것 같으면 미리 식혀요",
       b:`<p>무너지면 열과 힘이 벽 한곳에 몰릴 수 있어요. 그래서 <b>가스나 얼린 알갱이</b>를 뿌려 빛으로 고루 내보내요.</p>`,
       c:S=>ctl(picks("위험 신호가 왔을 때","safe",["그냥 두기","알갱이 뿌리기"],S.safe))+`<p>${S.safe?"에너지가 빛이 되어 벽 전체에 나눠 닿아요. 장치를 덜 다치게 해요.":"뜨거운 열이 좁은 곳을 때려 벽이 녹거나 깎일 수 있어요."}</p>`,
       r:`토카막이 멈춰도 핵반응이 저절로 커지지는 않아요. 문제는 주로 장치 손상이에요.`,
       scene:S=>{ const strokes=S.safe?seq(14,i=>{ const a=i/14*2*Math.PI; return beam([150*Math.cos(a),150*Math.sin(a),55],[225*Math.cos(a),225*Math.sin(a),55],"#d8a12a",3,1); }):[-14,0,14].map(k=>beam([120,60+k,50],[215,150+k,30],"#d83a2b",8)); const B=[ring({heat:S.safe?1:2,shake:S.safe?3:18,extra:strokes})]; if(S.safe) seq(5,i=>B.push(ball("pel"+i,-140+i*22,-20-i*3,90+((i*7)%3)*10,"white","",14))); return {B,L:[lab("t",S.safe?0:200,S.safe?0:150,S.safe?160:40,S.safe?"고루 퍼지는 빛":"한곳에 몰린 열",S.safe?"ok":"bad",S.safe?0:40)],V:[...view,[220,160,0]]}; }}
    ]};
})();

const BLANKET=(()=>{
  const ball=(id,x,y,z,m,sym,s=30)=>part("fusion3Ball",id,x,y,{z,w:s,d:s,h:s,m,sym});
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const tr=(strokes,w=560,d=260,h=120)=>part("fusion3Trace","tr",0,0,{w,d,h,strokes});
  const arrow=(from,to,c,k=5,dash=0)=>({v:[from,to],c,k,head:1,dash});
  const stop=w=>1-Math.pow(.5,w/15); // 15 cm마다 절반이 멈춘다고 본 예시
  const OPT=[["T + He","Li",[["sun","T"],["violet","He"]],1],["D + D","Li",[["teal","D"],["teal","D"]],0],["He + He","Li",[["violet","He"],["violet","He"]],0]];
  const tbr=S=>S.mult/100*S.cap/100;
  // 핵융합 1 GW마다 하루에 쓰는 삼중수소(g)
  const use=gw=>gw*1e9/(17.6e6*1.602e-19)*3.016*1.6605e-27*86400*1000;
  const net=Q=>(50*Q+50)*.4-50/.4;
  return {id:"blanket",title:"연료 만들기와 에너지 꺼내기",sub:"용기를 둘러싼 담요가 열을 받고 새 연료를 만들어요.",legend:EX,key:"블랭킷 삼중수소 증식비 TBR 리튬 중성자 터빈",
    init:()=>({step:0,part:0,th:30,rx:-1,mult:120,cap:80,gw:1,pf:1500,dose:5,q:2}),
    goals:[["중성자가 80%를 가져가요",0],["리튬이 삼중수소로",2],["증식비는 1보다 크게",3],["터빈으로 전기",5],["Q가 아주 커야",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["한 번의 D-T 에너지","17.6 MeV",0],[S.part?"헬륨 몫":"중성자 몫",S.part?"약 20%":"약 80%",1]]; if(s===1) return [["담요 두께",S.th+" cm",0],["멈춘 중성자",pct(stop(S.th)),1]]; if(s===2) return [["반응식",S.rx<0?"?":OPT[S.rx][3]?"맞아요":"안 맞아요",1]]; if(s===3) return [["증식비",tbr(S).toFixed(2),1]]; if(s===4) return [["하루에 쓰는 삼중수소",`약 ${num(use(S.gw))} g`,1]]; if(s===5) return [["핵융합 열",num(S.pf)+" MW",0],["만든 전기",`약 ${num(S.pf*.35)} MW`,1]]; if(s===6) return [["튕겨 난 횟수",`원자당 약 ${S.dose*10}번`,1]]; const Q=[1,5,10,30][S.q]; return [["Q",Q+"",0],["남는 전기",`${net(Q)<0?"−":"+"}${num(Math.abs(net(Q)))} MW`,1]]; },
    steps:[
      {n:"중성자",k:"직접 해보기",h:"에너지는 대부분 중성자가 들고 가요",
       b:`<p>중수소(D)와 삼중수소(T)가 합쳐지면 헬륨과 <b>중성자</b>가 튀어나와요. 누가 에너지를 더 가져갈까요?</p>`,
       c:S=>ctl(picks("어느 쪽을 따라갈까요?","part",["중성자","헬륨"],S.part))+`<p>${S.part?"헬륨은 3.5 MeV(약 20%)예요. 전하가 있어 자기장에 잡혀 플라스마를 데워요.":"중성자는 14.1 MeV(약 80%)예요. 전하가 없어 자기장을 그대로 뚫고 벽으로 가요."}</p>`,
       r:`그래서 발전에 쓸 열은 주로 용기 벽 쪽에서 꺼내야 해요.`,
       scene:S=>({B:[tr([arrow([-30,0,60],[220,0,60],S.part?"var(--line2)":"#3b8152",S.part?3:9),{v:seq(40,i=>{ const t=i/39, a=t*5*Math.PI; return [-40-t*170,30*Math.sin(a),60+30*(1-Math.cos(a))]; }),c:S.part?"#6c52a6":"var(--line2)",k:S.part?6:3,head:1}]), part("pad","wall",260,0,{w:30,d:180,h:120,m:"steel"}), ball("dt",-30,0,45,"sun","DT",34), ball("nn",150,0,45,"green","n",S.part?26:42), ball("he",-215,0,45,"violet","He",S.part?44:30)],L:[lab("a",150,0,110,"중성자 14.1 MeV",S.part?"mute":"sun"),lab("b",-215,0,45,"헬륨 3.5 MeV",S.part?"sun":"mute",48),lab("w",260,90,0,"벽","mute",30)],V:[[-260,0,0],[290,0,160]]})},
      {n:"담요",k:"직접 해보기",h:"두꺼운 담요가 중성자를 붙잡아요",legend:"15 cm마다 절반이 멈춘다고 본 예시예요.",
       b:`<p>용기를 감싼 두꺼운 층을 <b>블랭킷</b>(담요)이라고 해요. 중성자가 부딪히며 느려지고 그 에너지가 열이 돼요.</p>`,
       c:S=>ctl(range("담요 두께","th",S.th,0,90,15,S.th+" cm","없음","90 cm"))+`<p>${S.th?`중성자의 <b>${pct(stop(S.th))}</b>가 멈춰요. ${S.th<45?"뒤의 코일까지 많이 새요.":"뒤로 새는 것이 많이 줄었어요."}`:"담요가 없으면 중성자가 그대로 코일을 때려요."}</p>`,
       r:`실제로는 담요 뒤에 차폐층을 더 둬서 초전도 코일을 지켜요.`,
       scene:S=>{ const t=S.th*2.6, pass=Math.round((1-stop(S.th))*8), B=[part("pad","bk",-90+t/2,0,{w:Math.max(3,t),d:210,h:80,m:"card"}), part("pad","coil",230,0,{w:30,d:210,h:80,m:"sun"})]; seq(8,i=>{ const thru=i<pass, y=(i-3.5)*25, x=thru?185:-70+((i*29)%8)/8*Math.max(0,t-30); B.push(ball("n"+i,x,y,85,thru?"bad":"green","n",20)); }); return {B,L:[lab("p",-230,0,85,"플라스마 쪽","mute"),lab("c",230,105,0,"초전도 코일","sun",34),...(S.th?[lab("b",-90+t/2,-105,85,"블랭킷","mute",-20)]:[])],V:[[-250,0,0],[260,0,150]]}; }},
      {n:"리튬",k:"직접 해보기",h:"리튬이 삼중수소를 만들어요",
       b:`<p>삼중수소(T)는 자연에 거의 없어요. 담요의 <b>리튬-6</b>이 중성자를 삼키면 생겨요. 무엇이 나올까요?</p>`,
       c:S=>ctl(picks("Li-6 + n →","rx",OPT.map(o=>o[0]),S.rx))+`<p>${S.rx<0?"왼쪽은 양성자 3개, 핵자(양성자+중성자) 7개예요. 양쪽이 같아야 해요.":S.rx===0?"<b>맞아요.</b> 핵자 3 + 4 = 7, 양성자 1 + 2 = 3이에요. 약 4.8 MeV의 열도 나와요.":S.rx===1?"핵자가 4개, 양성자가 2개뿐이에요. 수가 안 맞아요.":"헬륨 둘은 핵자가 8개, 양성자가 4개예요. 수가 안 맞아요."}</p>`,
       r:`리튬-6은 천연 리튬의 약 7.5%라서 비율을 높여 쓰는 방안을 연구해요.`,
       scene:S=>{ const o=S.rx<0?null:OPT[S.rx], B=[ball("n",-250,0,50,"green","n",28), ball("li",-120,0,45,"card","Li",70), tr([arrow([-230,0,62],[-170,0,62],"#3b8152"),arrow([-70,0,62],[40,0,62],"var(--ink3)",7)])]; if(o) o[2].forEach(([m,s],i)=>B.push(ball("out"+i,130+i*110,i?40:-40,48,m,s,52))); else B.push(ball("out0",175,0,48,"steel","?",60)); return {B,L:[lab("a",-250,0,50,"중성자","mute",40),lab("b",-120,0,135,"리튬-6","sun"),...(o?[lab("c",185,0,135,o[3]?"삼중수소 + 헬륨":"수가 안 맞아요",o[3]?"ok":"bad")]:[])],V:[[-270,0,0],[280,0,160]]}; }},
      {n:"증식비",k:"직접 해보기",h:"쓴 것보다 많이 만들어야 해요",legend:SIM,
       b:`<p>T 1개를 쓸 때 새로 얻는 T의 수가 <b>증식비</b>예요. 베릴륨이나 납은 중성자 수를 늘려 줘요.</p>`,
       c:S=>ctl(range("중성자 1개가 늘어난 수","mult",S.mult,100,160,10,(S.mult/100).toFixed(1)+"개","안 늘림","1.6개")+range("리튬이 잡는 비율","cap",S.cap,50,95,5,S.cap+"%","50%","95%"))+`<p>${(S.mult/100).toFixed(1)} × ${S.cap}% = <b>${tbr(S).toFixed(2)}</b>. ${tbr(S)<1?"1보다 작아 연료가 줄어요.":tbr(S)<1.05?"겨우 1 근처예요. 새고 붕괴하는 몫이 모자라요.":"1보다 넉넉해 다음 연료를 쌓을 수 있어요."}</p>`,
       scene:S=>{ const v=tbr(S), B=[part("bar","used",-120,0,{h:100,m:"steel",grow:1}), part("bar","made",60,0,{h:v*100,m:v<1?"bad":v<1.05?"sun":"acc",grow:1}), part("pad","one",60,0,{z:100,w:96,d:86,h:3,m:"bad"}), part("drawers","li",250,0,{w:90,d:64,h:96,r:3,c:2})]; return {B,L:[lab("u",-120,0,100,"쓴 T 1개","mute",-30),lab("m",60,0,Math.max(105,v*100),`만든 T ${v.toFixed(2)}개`,v<1?"bad":"ok",-30),lab("l",250,0,0,"리튬 담요","mute",46)],V:[[-160,0,0],[300,0,200]]}; }},
      {n:"하루 연료",k:"직접 해보기",h:"발전소는 T를 얼마나 쓸까요?",legend:SIM,
       b:`<p>한 번 합칠 때 17.6 MeV가 나오고 T 원자 1개를 써요. 출력을 정하면 하루 사용량이 나와요.</p>`,
       c:S=>ctl(range("핵융합 출력","gw",S.gw,.5,3,.5,S.gw+" GW","0.5 GW","3 GW"))+`<p>하루 <b>약 ${num(use(S.gw))} g</b>, 1년 내내 돌리면 약 <b>${num(use(S.gw)*365/1000)} kg</b>이에요. 세상에 모아 둔 T는 수십 kg 수준이라고 알려져 있어요.</p>`,
       r:`삼중수소는 약 12.3년마다 절반이 사라져요. 그래서 오래 쌓아 두기도 어려워요.`,
       scene:S=>{ const n=Math.round(S.gw*4), B=seq(n,i=>part("bucket","b"+i,(i%4-1.5)*110,(Math.floor(i/4)-(n>8?1:n>4?.5:0))*100,{w:74,d:74,h:80,n:5,max:8,delay:i*30})); return {B,L:[lab("t",0,0,170,`하루 약 ${num(use(S.gw))} g`,"sun")],V:[[-220,-120,0],[220,120,180]]}; }},
      {n:"터빈",k:"직접 해보기",h:"담요의 열로 전기를 만들어요",legend:"열의 35%를 전기로 바꾼다고 잡았어요.",
       b:`<p>담요를 지나는 냉각재가 열을 날라 물을 끓여요. 그 증기로 터빈을 돌리는 건 power 앱 <b>증기터빈</b>과 같아요.</p>`,
       c:S=>ctl(range("담요에 쌓이는 열","pf",S.pf,500,3000,500,num(S.pf)+" MW","500","3,000"))+`<p>전기는 약 <b>${num(S.pf*.35)} MW</b>예요. 나머지 ${num(S.pf*.65)} MW는 식혀서 내보내요.</p>`,
       r:`냉각재로는 물, 헬륨 기체, 녹은 금속 등을 연구해요.`,
       scene:S=>{ const a=part("pad","bk",-260,0,{w:90,d:120,h:90,m:"card"}), b=part("db","boil",-70,0,{m:"steel",icon:"bolt"}), c=part("hub","turb",110,0,{w:100,d:92,h:44,icon:"gear",m:"teal"}), e=part("bar","el",270,0,{w:52,d:52,h:S.pf*.35*.14,m:"sun",grow:1}), d=2.6-S.pf/1500; return {B:[a,b,c,e],L:[under(a,"블랭킷"),above(b,"물 끓이기",{tone:"mute"}),under(c,"터빈 + 발전기"),above(e,`${num(S.pf*.35)} MW`,{tone:"sun"})],W:[{...link(a,b),flow:go2(d,"bad")},{...link(b,c),flow:go2(d,"acc")},{...link(c,e),flow:go2(d)}],V:[[270,0,190]]}; }},
      {n:"재료",k:"직접 해보기",h:"빠른 중성자가 벽을 약하게 해요",legend:"강철에서 흔히 쓰는 어림값이에요.",
       b:`<p>14 MeV 중성자는 금속 원자를 제자리에서 밀어내요. 쌓이면 부풀고 잘 깨져요(material 앱의 <b>결함</b>).</p>`,
       c:S=>ctl(range("벽이 버틴 햇수","dose",S.dose,0,10,1,S.dose+"년","새것","10년"))+`<p>벽 1 m²에 1 MW로 계속 맞으면, ${S.dose}년 뒤 원자 하나가 평균 <b>약 ${S.dose*10}번</b> 자리에서 튕겨 났어요.</p>`,
       r:`튕겨도 많은 원자는 곧 제자리를 찾아요. 그래도 남는 흠이 문제라 새 재료를 연구해요.`,
       scene:S=>{ const B=[]; seq(24,i=>{ const bad=((i*7)%24)<S.dose*2, x=(i%6-2.5)*62, y=(Math.floor(i/6)-1.5)*62; B.push(ball("at"+i,x+(bad?((i%3)-1)*20:0),y+(bad?((i%2)*2-1)*18:0),50+(bad?14:0),bad?"bad":"steel","",40)); }); return {B,L:[lab("t",0,0,160,S.dose?`흐트러진 자리 ${S.dose*2}곳 (그림은 예시)`:"가지런한 벽","sun")],V:[[-200,-120,0],[200,120,180]]}; }},
      {n:"발전소",k:"직접 해보기",h:"전기가 남으려면 Q가 커야 해요",legend:"가열 50 MW, 효율 40%로 잡은 어림 계산이에요.",
       b:`<p>가열 장치도 전기를 먹어요. 50 MW를 넣으려면 전기 약 125 MW가 들어요. Q를 골라 남는 양을 봐요.</p>`,
       c:S=>{ const Q=[1,5,10,30][S.q], v=net(Q); return ctl(picks("Q","q",["1","5","10","30"],S.q))+`<p>(${num(50*Q)} + 50) × 40% − 125 = <b>${v<0?"−":"+"}${num(Math.abs(v))} MW</b>. ${v<0?"전기가 모자라요.":v<150?"남지만 다른 설비에 쓰면 얼마 안 돼요.":"넉넉히 남아요."}</p>`; },
       r:`핵융합 발전은 연구 중이에요. 언제 전기를 팔 수 있을지는 장담하기 어려워요.`,
       scene:S=>{ const Q=[1,5,10,30][S.q], g=(50*Q+50)*.4, v=net(Q), k=.3, B=[part("bar","gross",-200,0,{h:Math.max(4,g*k),m:"acc",grow:1}), part("bar","use",20,0,{h:125*k,m:"steel",grow:1}), part("bar","net",240,0,{h:Math.max(4,Math.abs(v)*k),m:v<0?"bad":"sun",grow:1})]; return {B,L:[above(B[0],`만든 전기 ${num(g)}`,{tone:"mute"}),above(B[1],"가열에 125",{tone:"mute"}),above(B[2],v<0?`모자람 ${num(-v)}`:`남음 ${num(v)} MW`,{tone:v<0?"bad":"sun"})],V:[[0,0,220]]}; }}
    ]};
})();
