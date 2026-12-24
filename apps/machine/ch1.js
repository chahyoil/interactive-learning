"use strict";
/* ═════════ 1장 힘을 바꾸는 간단한 기계 ═════════
   움직이는 기계는 앞에서 본 x-z 평면에 그려요. machine1G는 전체 자리(월드) 좌표로 그린 그림을 그대로 담는 부품이에요. */
ART.machine1G=(w,d,h,o)=>o.svg; SIZE.machine1G=[60,30,60];
const {LEVER,PULLEY,SCREW,HYDRO,BEARING}=(()=>{
  const RAD=Math.PI/180, sin=Math.sin, cos=Math.cos, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const f1=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:1}), f2=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:2}), kg=v=>(v<9.95?f1(v):num(v))+"kg";
  /* ───── 그림 ───── */
  // 상자 크기 [x0,x1,y0,y1,z0,z1]는 앞뒤 순서를 정하는 데 써요
  const G=(id,[x0,x1,y0,y1,z0,z1],svg,o={})=>{ const [a,b]=P(x0,y0,z0); return {id,art:"machine1G",tone:"art",x:x0,y:y0,z:z0,w:Math.max(1,x1-x0),d:Math.max(1,y1-y0),h:Math.max(2,z1-z0),svg:`<g transform="translate(${(-a).toFixed(1)} ${(-b).toFixed(1)})">${svg}</g>`,...o}; };
  const box2=p=>[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))];
  const M=m=>typeof m==="string"?MO[m]:m;
  // 앞을 보는 판: p는 [x,z] 점들, y0~y1 두께
  const X=(id,p,y0,y1,m,extra="",o)=>{ const [a,b,c,d]=box2(p); return G(id,[a,b,y0,y1,c,d],ext(p,y0,y1,M(m))+extra,o); };
  const bx=(id,x,y,z,w,d,h,m,extra="",o)=>G(id,[x,x+w,y,y+d,z,z+h],cube(x,y,z,w,d,h,M(m))+extra,o);
  const vc=(id,x,y,z,r,h,m,extra="",o)=>G(id,[x-r,x+r,y-r,y+r,z,z+h],cyl(x,y,z,r,h,M(m))+extra,o);
  const bar=(a,b,w)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2]; return [[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]]; };
  const cap=(a,b,w,w2=w)=>{ const t=Math.atan2(b[1]-a[1],b[0]-a[0]); return [...seq(9,i=>[a[0]+cos(t+Math.PI/2+i*Math.PI/8)*w/2,a[1]+sin(t+Math.PI/2+i*Math.PI/8)*w/2]),...seq(9,i=>[b[0]+cos(t-Math.PI/2+i*Math.PI/8)*w2/2,b[1]+sin(t-Math.PI/2+i*Math.PI/8)*w2/2])]; };
  const pol=(c,r,t)=>[c[0]+cos(t*RAD)*r,c[1]+sin(t*RAD)*r];           // 중심에서 각도 t(도), 거리 r
  const turn=(p,c,t)=>p.map(([x,z])=>[c[0]+(x-c[0])*cos(t*RAD)-(z-c[1])*sin(t*RAD),c[1]+(x-c[0])*sin(t*RAD)+(z-c[1])*cos(t*RAD)]);
  const dot=(p,Y,r=4,c="#2a313b")=>face(p[0],p[1],r,Y,c,"");
  // 두 점을 잇는 둥근 기둥(어느 방향이든)
  const hull=a=>{ const s=[...a].sort((p,q)=>p[0]-q[0]||p[1]-q[1]), h=L=>{ const o=[]; for(const p of L){ while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(p[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(p[0]-o.at(-2)[0])<=0) o.pop(); o.push(p); } o.pop(); return o; }; return [...h(s),...h(s.reverse())]; };
  const ring3=(c,u,r,n=26)=>{ const L=Math.hypot(...u), a=u.map(v=>v/L), t=Math.abs(a[2])<.9?[0,0,1]:[1,0,0], X3=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]], e=X3(a,t), l=Math.hypot(...e), f=e.map(v=>v/l), g=X3(a,f); return seq(n,i=>{ const k=i*2*Math.PI/n; return c.map((v,j)=>v+r*(cos(k)*f[j]+sin(k)*g[j])); }); };
  const flat=(a,fill,o="")=>`<polygon points="${pts(a)}" style="fill:${fill}" ${o}/>`;
  const tube=(a,b,r,m,r2=r)=>{ const u=b.map((v,i)=>v-a[i]), A=ring3(a,u,r).map(q=>P(...q)), B=ring3(b,u,r2).map(q=>P(...q)), near=u[0]+u[1]+u[2]>0; m=M(m); return flat(hull([...A,...B]),m[1])+flat(near?B:A,m[0]); };
  const ball=(x,y,z,r,m)=>{ const [a,b]=P(x,y,z), R=r*RX; m=M(m); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${R.toFixed(1)}" style="fill:${m[1]}"/><circle class="n" cx="${(a-R*.32).toFixed(1)}" cy="${(b-R*.36).toFixed(1)}" r="${(R*.3).toFixed(1)}" style="fill:${m[0]}"/>`; };
  const Tb=(id,a,b,r,m,extra="",o)=>{ const lo=i=>Math.min(a[i],b[i]), hi=i=>Math.max(a[i],b[i]), u=[0,1,2].map(i=>Math.abs(b[i]-a[i])), L=Math.hypot(...u)||1, e=i=>r*Math.sqrt(1-(u[i]/L)**2); return G(id,[lo(0)-e(0),hi(0)+e(0),lo(1)-e(1),hi(1)+e(1),lo(2)-e(2),hi(2)+e(2)],tube(a,b,r,m)+extra,o); };
  // 줄: 점선 무늬가 off만큼 밀려서, 당기면 줄이 흐르는 게 보여요
  const cord=(q,off=0,c="#d8b36a",w=5)=>line(q,"var(--line-art,#1d2736)",w+3)+line(q,c,w)+line(q,"rgba(70,45,10,.5)",w*.55,`stroke-dasharray="3 9" stroke-dashoffset="${(-off).toFixed(1)}"`);
  const rope=(id,q,off,c,w,o)=>{ const k=[0,1,2].map(i=>q.map(p=>p[i])), lo=i=>Math.min(...k[i]), hi=i=>Math.max(...k[i]); return G(id,[lo(0),hi(0),lo(1),hi(1),lo(2),hi(2)],cord(q,off,c,w),{tone:"art ghost",...o}); };
  // 위에서 본 모양([x,y] 점들)을 z0~z1로 세운 기둥
  const extZ=(p,z0,z1,m)=>{ let A=0; p.forEach((a,i)=>{ const b=p[(i+1)%p.length]; A+=a[0]*b[1]-b[0]*a[1]; }); const q=A<0?[...p].reverse():p; m=M(m); return q.map((a,i)=>[a,q[(i+1)%q.length]]).filter(([a,b])=>(b[1]-a[1])-(b[0]-a[0])>.01).sort((u,v)=>u[0][0]+u[0][1]+u[1][0]+u[1][1]-v[0][0]-v[0][1]-v[1][0]-v[1][1]).map(([a,b])=>pg([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],-(b[0]-a[0])>b[1]-a[1]?m[1]:m[2],q.length>14?'class="n"':"")).join("")+pg(q.map(a=>[...a,z1]),m[0]); };
  const Z=(id,p,z0,z1,m,extra="",o)=>{ const [a,b,c,d]=box2(p); return G(id,[a,b,c,d,z0,z1],extZ(p,z0,z1,m)+extra,o); };
  // 세워 둔 나사: 비탈이 감겨 올라가는 줄. t는 돌린 바퀴 수
  const thread=(x,y,z0,z1,r,pitch,t=0,m=MO.rod)=>{ let s=cyl(x,y,z0,r,z1-z0,m); for(let k=-2;k<(z1-z0)/pitch+2;k++){ const q=seq(13,i=>{ const a=-45+i*15; return [x+cos(a*RAD)*r,y+sin(a*RAD)*r,z0+pitch*(k+a/360+(t%1))]; }).filter(p=>p[2]>z0+1&&p[2]<z1-1); if(q.length>1) s+=line(q,"#5f6d7c",Math.min(4,pitch*.3)); } return s; };
  const arcP=(x,z,r,a,b,n=12)=>seq(n+1,i=>[x+cos((a+(b-a)*i/n)*RAD)*r,z+sin((a+(b-a)*i/n)*RAD)*r]);
  const at=(p,y)=>p.map(q=>[q[0],y,q[1]]);
  // 힘 화살표, 치수선
  const arr=(p,q,tone="sun",o={})=>({p:[p,q],over:1,arrow:1,tone,...o}), mark=(p,tone="mute")=>({p,over:1,tone});
  const pill=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const man2=(id,x,y,z,h,m="acc")=>part("person",id,x,y,{z,w:h*.6,d:h*.6,h,m});
  /* ───── 움직임 ───── */
  // 슬라이더를 끌 때 부품이 따로 놀지 않게 바로 옮겨요
  const snap=()=>{ quick=25; queueMicrotask(()=>{ quick=null; }); };
  // 값을 목표까지 부드럽게 옮겨요
  const glide=(S,to)=>{ if(calm.matches){ Object.assign(S,to); snap(); return; } S._to=to; play("glide",16); };
  const gliding=(S,dt)=>{ let on=false; for(const k in S._to){ const d=S._to[k]-S[k]; if(Math.abs(d)<.02) S[k]=S._to[k]; else { S[k]+=d*Math.min(1,Math.max(.004,dt)*6.5); on=true; } } return on; };
  const KGF="힘은 그만한 물건을 들 때 드는 힘(kg)으로 적었어요.";

const LEVER=(()=>{
  const tri=(id,x,h,y=22,m="iron")=>X(id,[[x-h*.55,0],[x+h*.55,0],[x+5,h],[x-5,h]],-y,y,m);
  const rock=(id,x,z,s=1)=>X(id,[[-34,0],[32,0],[42,20],[30,46],[4,56],[-28,48],[-44,22]].map(([a,b])=>[x+a*s,z+b*s]),-30,30,["#c9cfd6","#98a2ad","#76818d"],pg([[-20,14],[-6,10],[-2,24],[-16,28]].map(([a,b])=>[x+a*s,30,z+b*s]),"rgba(255,255,255,.18)",NOL)+pg([[10,30],[24,26],[20,38]].map(([a,b])=>[x+a*s,30,z+b*s]),"rgba(30,40,55,.16)",NOL));
  /* 1 시소 */
  const see=S=>40*S.d1-40, seeT=S=>Math.abs(see(S))<.5?0:see(S)>0?16.5:-16.5;
  /* 2 받침점: 막대 2m, 바위 200kg, 사람 60kg */
  const need=S=>200*S.a/(2-S.a), can=S=>need(S)<=60, pryT=S=>can(S)?-5:9;
  /* 4 비스듬히: 렌치 20cm, 10kg으로 밀기 */
  const tq=S=>200*sin(S.ph*RAD), loose=S=>tq(S)>=150;
  /* 5 세 종류: [이름, 손까지 cm, 물건까지 cm, 풀이] */
  const KIND=[["가위",8,5,"받침점이 가운데 있어요. 손잡이가 날보다 길면 자르는 힘이 세져요."],["병따개",9,1.5,"물건이 가운데 있어요. 손이 늘 더 멀어서 힘을 크게 벌어요."],["집게",4,10,"손이 가운데 있어요. 힘은 줄지만 끝이 손보다 많이, 섬세하게 움직여요."]], out=S=>5*KIND[S.kd][1]/KIND[S.kd][2];
  /* 6 손톱깎이 */
  const clip=S=>S.hl/.7*4.3/5.5;
  /* 7 대저울 */
  const FR=[["멜론",2.2,23,"green"],["수박",5.4,34,["#8fd08f","#3f8f4d","#2c6b39"]],["호박",3.7,29,["#ffd08a","#e58f2e","#b96a17"]]], off=S=>S.wx-FR[S.fr][1]*10, stT=S=>Math.abs(off(S))<.5?0:clamp(-off(S)*1.1,-9,9);
  /* 8 팔 */
  const mus=S=>S.w*35/5;
  const PV=(L,st)=>({V:[[-L,0,0],[L,0,0],[0,0,st]]});
  const aim=S=>{ const s=S.step; if(s===0) glide(S,{th:seeT(S)}); if(s===1) glide(S,{th:pryT(S)}); if(s===3) glide(S,{spin:loose(S)?-34:0}); if(s===6) glide(S,{th:stT(S)}); };
  return {id:"lever",title:"지레",sub:"막대 하나와 받침점만 있으면 작은 힘으로 무거운 것을 들 수 있어요.",legend:KGF,key:"받침점 작용점 힘점 토크 돌림힘 시소 렌치 손톱깎이 대저울",
    init:()=>({step:0,d1:1.6,a:.8,th:0,p:20,ph:35,spin:0,kd:0,g:.35,hl:5,pr:.3,fr:0,wx:35,w:3,arm:20}),
    enter:S=>{ stop(); S.spin=0; S.th=S.step===0?seeT(S):S.step===1?pryT(S):S.step===6?stT(S):0; if(S.step===3) S.spin=loose(S)?-34:0; },
    changed:(S,k)=>{ if(k==="kd") S.g=.35; snap(); aim(S); },
    acts:{glide:gliding,squeeze:(S,dt)=>{ S.g=Math.min(1,(S.g>=1?0:S.g)+dt*.8); return S.g<1; },snip:(S,dt)=>{ S.pr=Math.min(1,(S.pr>=1?0:S.pr)+dt*.8); return S.pr<1; }},
    goals:[["힘 × 거리가 같으면 균형",0],["받침점을 옮겨 힘 줄이기",1],["힘을 벌면 거리를 내줘요",2],["똑바로 밀어야 하는 까닭",3],["지레 세 종류",4],["지레를 겹쳐 쓰기",5],["거리로 무게 재기",6],["우리 몸속의 지레",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["왼쪽 40kg",`× ${f1(S.d1)}m = ${num(40*S.d1)}`,1],["오른쪽 20kg","× 2m = 40",0]]; if(s===1) return [["바위까지",f1(S.a)+"m",0],["손까지",f1(2-S.a)+"m",0],["누를 힘",kg(need(S)),1]]; if(s===2) return [["손이 내려간 거리",S.p+"cm",1],["바위가 올라간 거리",f1(S.p/4)+"cm",1]]; if(s===3) return [["밀 힘 × 거리","10kg × 20cm",0],["볼트를 돌리는 힘",num(tq(S))+" / 200",1]]; if(s===4) return [["손 힘","5kg",0],["물건이 받는 힘","약 "+kg(out(S)),1]]; if(s===5) return [["손 힘","1kg",0],["날 끝의 힘","약 "+f1(clip(S))+"kg",1]]; if(s===6) return [["추",`1kg × ${S.wx}cm`,1],["물건",stT(S)?"아직 몰라요":f1(FR[S.fr][1])+"kg",1]]; return [["손에 든 무게",S.w+"kg",0],["근육이 당기는 힘",num(mus(S))+"kg",1]]; },
    steps:[
      {n:"시소",k:"직접 해보기",h:"무거운 친구와 시소 타기",
       b:`<p>40kg 친구와 20kg 친구가 시소를 타요. 무거운 친구가 <b>어디에 앉아야</b> 수평이 될까요? 가벼운 친구는 2m 끝에 있어요.</p>`,
       c:S=>ctl(range("무거운 친구의 자리","d1",S.d1,.5,2,.1,f1(S.d1)+"m","받침점 쪽","끝"))+`<p>${Math.abs(see(S))<.5?"딱 맞았어요! 40 × 1과 20 × 2가 <b>똑같이 40</b>이에요. 몸무게가 두 배면 거리는 절반이에요.":see(S)>0?`왼쪽이 ${num(40*S.d1)}, 오른쪽이 40. 왼쪽으로 기울었어요. 더 당겨 앉아 봐요.`:`왼쪽이 ${num(40*S.d1)}, 오른쪽이 40. 오른쪽으로 기울었어요. 뒤로 물러나 봐요.`}</p>`,
       r:`이렇게 힘 × 받침점까지 거리로 정해지는 ‘돌리려는 힘’을 돌림힘(토크)이라고 해요.`,
       scene:S=>{ const H=74, c=[0,H], e=t=>pol(c,t,S.th), up=(d,h=7)=>{ const q=e(d); return [q[0]-sin(S.th*RAD)*h,q[1]+cos(S.th*RAD)*h]; }, L=e(-225), R=e(225), a=up(-S.d1*100), b=up(200);
         return {B:[tri("fu",0,H-8),X("beam",bar(L,R,14),-22,22,"wood",dot(c,22,5)),man2("big",a[0],0,a[1],92,"acc"),man2("small",b[0],0,b[1],66,"sun")],L:[pill("t1",a[0],0,a[1]+92,"40kg","",-18),pill("t2",b[0],0,b[1]+66,"20kg","sun",-18),pill("fp",0,30,0,"받침점","mute",26)],W:[mark([[0,46,2],[-S.d1*100,46,2]],"acc"),mark([[0,46,2],[200,46,2]],"sun")],...PV(225,190)}; }},
      {n:"받침점",k:"직접 해보기",h:"200kg 바위를 혼자 들기",
       b:`<p>2m 막대로 <b>200kg 바위</b>를 들어요. 나는 60kg이라 60kg보다 세게 누를 수 없어요. 받침점을 옮겨 보세요.</p>`,
       c:S=>ctl(range("바위에서 받침점까지","a",S.a,.2,1,.1,f1(S.a)+"m","바위 쪽","가운데"))+`<p>${can(S)?`<b>${kg(need(S))}</b>만 눌러도 들려요. 바위 쪽도 손 쪽도 힘 × 거리가 똑같이 ${f1(200*S.a)}이에요.`:`<b>${kg(need(S))}</b>이 필요해요. 매달려도 꼼짝하지 않아요. 받침점을 바위 쪽으로 옮겨 봐요.`}</p>`,
       r:`“긴 막대와 받침점만 주면 지구도 들겠다”는 아르키메데스의 말이 바로 이 계산이에요.`,
       scene:S=>{ const x0=-190, px=x0+S.a*190, H=12+S.a*190*sin(9*RAD), c=[px,H], T=S.th, l=pol(c,-S.a*190-14,T), r=pol(c,(2-S.a)*190,T), base=pol(c,-S.a*190,T), F=Math.min(need(S),60);
         return {B:[rock("rock",x0+2,base[1]+7),X("beam",bar(l,r,13),-13,13,"wood",dot(c,13,4)),X("fu",[[px-24,0],[px+24,0],[px+5,H-7],[px-5,H-7]],-26,26,"iron"),man2("me",r[0]+34,-40,0,104,"acc")],L:[pill("rk",x0,0,base[1]+64,"200kg","",-20),pill("f",r[0],0,r[1]+24+F*1.2,can(S)?"누르는 힘 "+kg(need(S)):"온몸으로 60kg",can(S)?"sun":"bad",-18),pill("fp",px,30,0,"받침점","mute",28)],W:[arr([r[0],0,r[1]+20+F*1.2],[r[0],0,r[1]+9],can(S)?"sun":"bad")],V:[[-240,0,0],[240,0,0],[0,0,200],[190,0,190]]}; }},
      {n:"내주는 것",k:"직접 해보기",h:"힘을 번 만큼 거리를 내줘요",
       b:`<p>50kg으로 200kg을 들어요. 힘은 4분의 1이지만 공짜는 아니에요. <b>손과 바위가 움직인 거리</b>를 견줘 보세요.</p>`,
       c:S=>ctl(range("손으로 누른 깊이","p",S.p,0,80,4,S.p+"cm","그대로","끝까지"))+`<p>${S.p?`손: 50 × ${S.p} = <b>${num(50*S.p)}</b><br>바위: 200 × ${f1(S.p/4)} = <b>${num(50*S.p)}</b><br>힘 × 움직인 거리는 똑같아요.`:"아직 아무도 움직이지 않았어요. 눌러 보세요."}</p>`,
       r:`힘 × 움직인 거리를 과학에서는 ‘일’이라고 해요. 어떤 기계도 넣은 일보다 더 많은 일을 내놓지는 못해요.`,
       scene:S=>{ const H=92, c=[-120,H], A=80, B2=320, t0=14.48, sn=sin(t0*RAD)-S.p/80*2*sin(t0*RAD), T=Math.asin(sn)/RAD, l=pol(c,-A,T), r=pol(c,B2,T), l0=pol(c,-A,t0), r0=pol(c,B2,t0);
         return {B:[tri("fu",-120,H-8),rock("rock",l[0]-4,l[1]+7,.9),X("beam",bar(pol(c,-A-22,T),r,13),-15,15,"wood",dot(c,15,5))],
           L:[pill("dr",l[0]-30,0,l[1]+58,`바위 ${f1(S.p/4)}cm 위로`,"ok",-22),pill("dh",r[0]+14,20,(r[1]+r0[1])/2,`손 ${S.p}cm 아래로`,"sun",S.p<24?-46:0),pill("fp",-120,30,0,"받침점","mute",26)],
           W:S.p?[{p:[[l0[0],15,l0[1]],[r0[0],15,r0[1]]],over:1},arr([r0[0]+6,16,r0[1]],[r0[0]+6,16,r[1]+8],"sun"),arr([l0[0]-52,16,l0[1]],[l0[0]-52,16,l[1]+5],"acc")]:[],V:[[-215,0,0],[215,0,0],[-200,0,190],[200,0,200]]}; }},
      {n:"미는 방향",k:"직접 해보기",h:"비스듬히 밀면 힘이 새요",legend:"볼트는 150을 넘으면 풀린다고 정한 예시예요.",
       b:`<p>20cm 렌치 끝을 <b>10kg</b>으로 밀어요. 볼트는 돌리려는 힘이 <b>150</b>을 넘어야 풀려요. 미는 방향을 바꿔 보세요.</p>`,
       c:S=>ctl(range("렌치와 미는 방향 사이","ph",S.ph,0,180,5,S.ph+"°","당기기","밀어 넣기"))+`<p>돌리는 데 쓰인 힘은 10kg 가운데 <b>${f1(10*sin(S.ph*RAD))}kg</b>이에요. ${loose(S)?S.ph===90?"직각일 때 가장 잘 돌아요. 볼트가 풀렸어요!":"이만하면 충분해요. 볼트가 풀렸어요!":S.ph===0||S.ph===180?"막대를 따라 밀거나 당기기만 해서 전혀 안 돌아요.":"나머지는 렌치를 당기거나 미는 데 새 버려요."}</p>`,
       r:`문손잡이가 경첩에서 가장 먼 쪽에 있는 것도 같은 까닭이에요. 멀리서, 문과 직각으로 밀어야 가볍게 열려요.`,
       scene:S=>{ const c=[-110,100], T=8+S.spin, tip=pol(c,250,T), F=85, d=T-S.ph, e=[tip[0]+cos(d*RAD)*F,tip[1]+sin(d*RAD)*F], n=T-90, pr=F*sin(S.ph*RAD), q=[tip[0]+cos(n*RAD)*pr,tip[1]+sin(n*RAD)*pr];
         const jaw=[[58,34],[24,46],[-20,42],[-42,20],[-34,8],[26,23],[26,-23],[-34,-8],[-42,-20],[-20,-42],[24,-46],[58,-34]].map(([x,z])=>[c[0]+x,c[1]+z]);
         return {B:[bx("wall",-215,-46,0,230,22,200,"steel"),X("bolt",ringP(...c,26,6,T+30),-24,16,"iron",dot(c,16,8,"#5a6675")),X("jaw",turn(jaw,c,T),-8,8,"acc"),X("hand",cap(pol(c,56,T),pol(c,240,T),24,28),-6,6,"acc",pg(at(cap(pol(c,90,T),pol(c,205,T),9),6),"rgba(255,255,255,.25)",NOL))],
           L:[pill("f",e[0],10,e[1],"미는 힘 10kg","sun",e[1]>tip[1]+4?-20:20),pill("w",c[0],30,c[1]+46,loose(S)?"풀렸어요":"꽉 잠겼어요",loose(S)?"ok":"bad",-34)],
           W:[arr([tip[0],10,tip[1]],[e[0],10,e[1]],"sun"),...(pr>8&&S.ph!==90?[arr([tip[0],10,tip[1]],[q[0],10,q[1]],"acc")]:[])],V:[[-215,0,0],[250,10,190],[240,10,0],[60,10,-10],[-215,-46,200]]}; }},
      {n:"세 종류",k:"직접 해보기",h:"무엇이 가운데 있을까요?",legend:KGF+" 길이는 흔한 크기의 예시예요.",
       b:`<p>지레에는 <b>받침점, 손, 물건</b> 세 자리가 있어요. 무엇이 가운데 있느냐에 따라 세 종류로 나눠요.</p>`,
       c:S=>ctl(picks("도구","kd",KIND.map(k=>k[0]),S.kd)+GAP+playBtn("squeeze","쥐어 보기",16))+`<p>${KIND[S.kd][3]} 손 ${KIND[S.kd][1]}cm, 물건 ${KIND[S.kd][2]}cm이니 힘은 <b>${f1(out(S)/5)}배</b>예요.</p>`,
       r:`지레라고 늘 힘을 버는 건 아니에요. 집게, 핀셋, 젓가락은 힘을 내주고 움직임을 얻는 지레예요.`,
       scene:S=>{ const B=[], L=[], W=[], g=S.g;
         if(S.kd===0){ const c=[0,96], a=24-g*17, iron="iron", leg=(k,y0,y1)=>{ const s=k?1:-1, t=s*a, tip=pol(c,150,t), h=180+t, r0=pol(c,205,h), rc=pol(c,232,h), n=t+(s>0?-90:90), w=(p,d)=>[p[0]+cos(n*RAD)*d,p[1]+sin(n*RAD)*d];
             B.push(X("bl"+k,[w(pol(c,-10,t),9),w(pol(c,60,t),9),w(tip,0),w(pol(c,60,t),-13),w(pol(c,-10,t),-11)],y0,y1,MAT.steel),X("hd"+k,bar(pol(c,8,h),r0,17),y0,y1,k?"acc":"sun"),X("rg"+k,ringP(...rc,34,26),y0,y1,k?"acc":"sun",face(rc[0],rc[1],22,y1,"var(--stage)",""))); return rc; };
           const lo=leg(1,-10,0), up=leg(0,1,11); B.push(Tb("twig",[92,-60,96],[92,60,96],9-g*2,"wood")); B.push(X("pin",ringP(...c,8,16),11,16,MAT.steel));
           L.push(pill("p",0,16,c[1],"받침점","mute",56),pill("e",up[0],11,Math.max(up[1],lo[1])+84,"손","sun",-18),pill("o",112,60,96,"나뭇가지","ok",44)); W.push(arr([up[0],11,Math.max(up[1],lo[1])+84],[up[0],11,Math.max(up[1],lo[1])+40]),arr([lo[0],11,Math.min(up[1],lo[1])-84],[lo[0],11,Math.min(up[1],lo[1])-40])); }
         if(S.kd===1){ const pv=[-46,150], t=6+g*20, q=p=>turn(p,pv,t), capP=[[-46,126],[34,126],[28,150],[-40,150]], hk=q([[34,152],[54,152],[54,118],[28,118],[28,126],[42,128]]);
           B.push(vc("bt",-6,0,0,42,72,["rgba(140,200,160,.9)","#5fa87a","#3f7f58"]),vc("nk",-6,0,70,24,52,["rgba(140,200,160,.9)","#5fa87a","#3f7f58"]),X("cap",turn(capP,pv,g*20),-30,24,"sun"),X("hook",hk,25,36,MAT.steel),X("op",cap(...q([[-46,162],[210,162]]),20,26),25,36,MAT.steel));
           const h=q([[205,162]])[0], o=q([[40,120]])[0]; L.push(pill("p",-46,30,150,"받침점","mute",-44),pill("e",h[0],30,h[1]+52,"손","sun",-18),pill("o",o[0],30,o[1],"뚜껑","ok",40)); W.push(arr([h[0],36,h[1]+8],[h[0],36,h[1]+52])); }
         if(S.kd===2){ const pv=[-190,96], a=11-g*7.4, arm=s=>{ const t=s*a; return [...cap(pol(pv,0,t),pol(pv,330,t*.95),16,10)]; };
           B.push(X("a1",arm(-1),-12,12,MAT.steel),G("ice",[116,144,-14,14,82,110],ball(130,0,96,14,["#ffffff","#e2574c","#b33"])),X("a0",arm(1),-12,12,MAT.steel),X("jt",ringP(...pv,15,20),-14,14,"acc"));
           const u=pol(pv,128,a), l=pol(pv,128,-a); L.push(pill("p",-190,14,96,"받침점","mute",-48),pill("e",u[0],12,u[1]+66,"손","sun",-18),pill("o",130,14,96,"방울토마토","ok",62)); W.push(arr([u[0],12,u[1]+66],[u[0],12,u[1]+12]),arr([l[0],12,l[1]-66],[l[0],12,l[1]-12])); }
         return {B,L,W,V:[[-235,0,30],[220,0,40],[0,0,210]]}; }},
      {n:"겹친 지레",k:"직접 해보기",h:"손톱깎이 속 지레 두 개",legend:"흔한 크기로 계산한 예시예요. 휘는 데 드는 힘은 뺐어요.",
       b:`<p>위쪽 <b>손잡이</b>가 첫째 지레, 휘어지는 <b>몸통</b>이 둘째 지레예요. 첫째가 키운 힘을 둘째가 날로 넘겨요.</p>`,
       c:S=>ctl(range("손잡이 길이","hl",S.hl,3,7,.5,f1(S.hl)+"cm","짧게","길게")+GAP+playBtn("snip","눌러 보기",16))+`<p>첫째 지레가 ${f1(S.hl/.7)}배로 키우고, 둘째에서 0.8배쯤으로 조금 줄어요. 합치면 <b>약 ${f1(clip(S))}배</b>예요.</p>`,
       r:`첫째는 병따개, 둘째는 집게와 같은 종류예요. 이어진 지레는 배수를 서로 곱해요. 볼트를 자르는 절단기도 이렇게 만들어요.`,
       scene:S=>{ const gap=(1-S.pr)*30, zb=70, r=[-150,zb+13], ang=Math.asin((26+gap-14)/230)/RAD, low=[[-150,zb],[60,zb-12],[80,zb-12],[80,zb-2],[60,zb-4],[-150,zb+10]], upT=Math.asin((gap+2)/230)/RAD, up=turn([[-150,zb+14],[60,zb+16],[80,zb+2],[80,zb+12],[62,zb+27],[-150,zb+24]],[-150,zb+18],upT);
         const pin=[50,zb+48], hx=pol([-150,zb+18],172,upT)[0], hz=pol([-150,zb+22],172,upT)[1]+10, T=Math.atan2(pin[1]-hz-2,28)/RAD, hT=180-(8+(1-S.pr)*30), end=pol(pin,S.hl*40,hT);
         return {B:[X("low",low,-26,26,MAT.steel),X("up",up,-26,26,MAT.steel),X("joint",ringP(-150,zb+12,15,20),-28,28,"iron"),Tb("pin",[50,0,zb-16],[50,0,zb+58],5,"iron"),X("han",[...cap(pin,end,16,20)],-18,18,"acc",dot(pin,18,5,"#e3e9f0")),X("hump",[pol(pin,8,hT),pol(pin,44,hT),[pin[0]-28,hz],[pin[0]-20,hz]],-17,17,"acc")],
           L:[pill("h",end[0],18,end[1]+52,"손 1kg","sun",-18),pill("b",80,26,zb-6,`날 끝 약 ${f1(clip(S))}kg`,"ok",44),pill("p1",50,18,zb+62,"첫째 받침점","mute",-32),pill("p2",-150,28,zb,"둘째 받침점","mute",44)],
           W:[arr([end[0],18,end[1]+52],[end[0],18,end[1]+12]),arr([78,26,zb+gap+44],[78,26,zb+gap+18],"acc")],V:[[-240,0,40],[130,0,40],[-240,0,290],[90,0,170]]}; }},
      {n:"대저울",k:"직접 해보기",h:"추 하나로 무게를 재요",legend:"막대 자체의 무게는 미리 맞춰 뒀다고 봤어요.",
       b:`<p>물건은 받침점에서 <b>10cm</b> 떨어져 매달려요. 1kg 추를 옮겨 막대를 수평으로 만들면 무게를 알 수 있어요.</p>`,
       c:S=>ctl(picks("재 볼 물건","fr",FR.map(k=>k[0]),S.fr)+range("추의 자리","wx",S.wx,10,60,1,S.wx+"cm","가까이","멀리"))+`<p>${!stT(S)?`수평이에요! 1kg × ${S.wx}cm = <b>${f1(S.wx/10)}kg</b> × 10cm. ${FR[S.fr][0]}의 무게를 알아냈어요.`:off(S)<0?"물건 쪽이 무거워요. 추를 멀리 보내요.":"추 쪽이 무거워요. 추를 당겨요."}</p>`,
       r:`눈금을 새겨 두면 추 하나로 여러 무게를 재요. 옛날 시장의 대저울이 이렇게 생겼어요.`,
       scene:S=>{ const c=[-110,196], k=5.3, T=S.th, pt=(cm,h=0)=>{ const q=pol(c,cm*k,T); return [q[0]-sin(T*RAD)*h,q[1]+cos(T*RAD)*h]; }, l=pt(-10), w=pt(S.wx), f=FR[S.fr], z0=l[1]-118; let tk=""; for(let i=1;i<=12;i++){ const a=pt(i*5,6), b=pt(i*5,i%2?1:-4); tk+=line([[a[0],7,a[1]],[b[0],7,b[1]]],"#5b4524",i%2?1.4:2.4); }
         return {B:[bx("st",-126,-70,0,32,26,226,"wood"),bx("sb",-160,-84,0,100,54,10,"wood"),Tb("sa",[-110,-44,214],[-110,14,214],5,"iron"),X("lk",bar([c[0],c[1]],[-110,214],6),8,12,MAT.steel),X("beam",bar(pt(-13),pt(63),13),-7,7,"wood",tk+dot(c,7,5)),
           rope("r1",[[l[0],8,l[1]],[l[0]-40,8,z0+8]],0,"#c9a15a",2.4),rope("r2",[[l[0],8,l[1]],[l[0]+40,8,z0+8]],0,"#c9a15a",2.4),vc("pan",l[0],8,z0,50,7,"brass"),G("fr"+S.fr,[l[0]-f[2],l[0]+f[2],8-f[2],8+f[2],z0+8,z0+8+f[2]*2],ball(l[0],8,z0+6+f[2]*1.05,f[2],f[3])),
           Tb("wr",[w[0],10,w[1]+7],[w[0],10,w[1]-26],2.6,"iron"),X("wt",[[-17,-62],[17,-62],[12,-26],[-12,-26]].map(([a,b])=>[w[0]+a,w[1]+b]),-4,24,"navy",word("1","F",w[0],24,w[1]-45,17))],
           L:[pill("o",l[0],8,z0,stT(S)?f[0]+" ?kg":`${f[0]} ${f1(f[1])}kg`,stT(S)?"":"ok",50),pill("w",w[0],24,w[1]-62,`추 ${S.wx}cm`,"sun",22),pill("fp",-110,14,214,"받침점","mute",-36)],V:[[-230,0,20],[240,0,130],[-110,0,250],[230,0,250]]}; }},
      {n:"우리 팔",k:"직접 해보기",h:"팔도 지레예요",legend:"아래팔의 무게는 빼고, 근육이 똑바로 위로 당긴다고 본 계산이에요.",
       b:`<p>팔꿈치가 받침점, 알통이 힘을 주는 곳이에요. 알통은 팔꿈치에서 <b>5cm</b>, 손은 <b>35cm</b> 떨어져 있어요.</p>`,
       c:S=>ctl(range("아령 무게","w",S.w,1,10,1,S.w+"kg","가볍게","무겁게")+range("팔 굽히기","arm",S.arm,0,45,5,S.arm+"°","수평","올리기"))+`<p>${S.w}kg을 드는데 근육은 <b>${num(mus(S))}kg</b>으로 당겨요. 7배예요! 대신 근육이 1cm 짧아지면 손은 7cm쯤 올라가요.</p>`,
       r:`우리 팔은 힘을 내주고 빠르기를 얻은 지레예요. 그래서 공을 멀리 던질 수 있어요.`,
       scene:S=>{ const el=[-90,86], k=6.6, hand=pol(el,35*k,S.arm), at5=pol(el,5*k+6,S.arm), sh=[-90,292], bone=["#fffaf0","#efe3cc","#cdbd9f"], a=[at5[0],at5[1]+6], b=[-74,278], len=Math.hypot(b[0]-a[0],b[1]-a[1]), fat=20*Math.sqrt(190/len), ux=(b[0]-a[0])/len, uz=(b[1]-a[1])/len, mp=seq(24,i=>{ const t=i<12?i/11:(23-i)/11, s=i<12?1:-1, w=s*(3+fat*Math.pow(Math.max(0,sin(Math.PI*clamp((t-.1)/.8,0,1))),1.2)); return [a[0]+ux*len*t-uz*w,a[1]+uz*len*t+ux*w]; });
         const skin=["rgba(246,214,184,.9)","rgba(240,200,165,.55)","rgba(214,168,130,.75)"];
         return {B:[X("sU",cap([-90,96],sh,62,70),-24,-22,skin),X("sF",cap(el,hand,52,34),-22,-20,skin),X("hum",cap(el,sh,17,24),-9,7,bone),X("fore",cap(el,hand,17,13),8,20,bone,dot(el,20,6)),X("mus",mp,21,32,["#f0a093","#cf5a4c","#a23f33"]),
           Tb("db",[hand[0],-34,hand[1]+12],[hand[0],58,hand[1]+12],6,MAT.steel),Tb("d1",[hand[0],-44,hand[1]+12],[hand[0],-30,hand[1]+12],16+S.w,"navy"),Tb("d2",[hand[0],54,hand[1]+12],[hand[0],70,hand[1]+12],16+S.w,"navy")],
           L:[pill("e",-90,20,86,"팔꿈치 (받침점)","mute",46),pill("m",-60,32,200,`알통 ${num(mus(S))}kg`,"bad",0),pill("h",hand[0],10,hand[1]+12,`아령 ${S.w}kg`,"sun",-58)],W:[arr([at5[0]+34,34,at5[1]+12],[at5[0]+34,34,at5[1]+22+mus(S)*.8],"bad")],V:[[-130,0,30],[180,40,20],[-90,0,320],[180,40,270]]}; }}
    ]};
})();

const PULLEY=(()=>{
  const s0=46, r0=s0/2, TZ=236, N4=[1,2,4,6];
  // 도르래 하나: 뒤판과 앞판 사이로 줄이 지나가요
  const wheel=(id,x,z,r,a,y=0,mt="brass")=>[G(id+"b",[x-r,x+r,y-10,y-4,z-r,z+r],ext(ringP(x,z,r*1.08),y-10,y-6,MO[mt])+ext(ringP(x,z,r*.9),y-6,y-4,MO.wood)),G(id+"f",[x-r*.86,x+r*.86,y+4,y+9,z-r*.86,z+r*.86],ext(ringP(x,z,r*.86),y+4,y+9,MO[mt])+seq(3,i=>face(x+cos(a+i*2.094)*r*.5,z+sin(a+i*2.094)*r*.5,r*.15,y+9,"#7c5a1c","")).join("")+face(x,z,r*.14,y+9,"#2a313b"))];
  // 가닥이 n개인 도르래 묶음. lift는 짐이 올라간 높이(그림 점), lay면 당긴 줄을 바닥에 늘어놓아요
  function tackle(n,lift,o={}){
    const x0=o.x??-n*s0/2-20, X0=i=>x0+i*s0, BZ=108+lift, B=[], odd=n%2, p=[], yz=BZ-r0-14, hz=o.hz??104, xf=X0(n);
    p.push([X0(0),odd?yz:TZ+r0+16]); let up=odd; if(!odd) p.push([X0(0),BZ]);
    for(let i=0;i<n;i++){ const top=(i%2===0)===!!odd, cx=X0(i)+r0; p.push(...arcP(cx,top?TZ:BZ,r0,180,top?0:360)); B.push(...wheel("w"+i,cx,top?TZ:BZ,r0,(top?-1:1)*(i+1)*lift/r0)); const hang=top?[[cx-4,TZ-4],[cx+4,TZ-4],[cx+4,TZ+r0+18],[cx-4,TZ+r0+18]]:[[cx-4,yz],[cx+4,yz],[cx+4,BZ+4],[cx-4,BZ+4]]; B.push(X("h"+i,hang,9,12,MAT.steel)); }
    p.push([xf,hz]); const q=at(p,0), len=n*lift; if(o.lay) q.push([xf,8,3],[xf,8+len+6,3]);
    B.push(rope("rope",q,0,o.c)); const lx=n===1?X0(0):odd?(X0(0)+X0(n-1))/2:(X0(0)+X0(n-1))/2, w=o.w||60, wh=Math.min(62,w*1.05);
    if(n>1) B.push(X("yoke",bar([X0(0)-4,yz],[X0(n-1)+4,yz],9),12,17,"iron")); B.push(X("hook",bar([lx,yz],[lx,yz-14],6),n>1?12:-3,n>1?17:3,"iron"),part("weightO","load",lx,n>1?14:0,{w,d:46,h:wh,z:yz-12-wh*.98,text:o.text,fs:o.fs||16}));
    B.push(bx("ceil",x0-34,-24,TZ+r0+16,n*s0+80,48,13,"iron")); if(o.man!==0) B.push(man2("me",xf+30,-34,0,96));
    return {B,xf,hz,lx,wz:yz-12,X0,BZ,yz,len};
  }
  // 바퀴 하나를 지날 때마다 힘의 e만 남는다고 볼 때, 줄 n가닥이 짐을 드는 배수
  const gain=(n,e)=>e*(1-e**n)/(1-e);
  const WELL=12, wellF=S=>WELL*6/S.R, chainF=S=>200*(10-S.r)/20, LIM=120, over=S=>S.t*S.d>LIM;
  return {id:"pulley",title:"도르래",sub:"줄을 여러 번 감으면 여럿이 나눠 드는 것과 같아요.",legend:KGF,key:"고정 도르래 움직도르래 겹도르래 축바퀴 체인 블록 크레인 효율",
    init:()=>({step:0,pull:30,mv:1,l2:30,n:4,ld:60,n4:1,up:0,e:90,nn:6,R:30,wa:0,r:9,ca:0,d:20,t:4}),
    enter:S=>{ S.up=S.wa=S.ca=0; }, changed:(S,k)=>{ if(k==="n4") S.up=0; if(k==="r") S.ca=0; snap(); },
    acts:{lift:(S,dt)=>{ S.up=Math.min(100,(S.up>=100?0:S.up)+dt*34); return S.up<100; },wind:(S,dt)=>{ S.wa=Math.min(8,(S.wa>=8?0:S.wa)+dt*.9); return S.wa<8; },chain:(S,dt)=>{ const m=chainTurn(S); S.ca=Math.min(m,(S.ca>=m?0:S.ca)+dt*.35); return S.ca<m; }},
    goals:[["당기는 방향 바꾸기",0],["둘이 나눠 들면 절반",1],["줄 가닥 수로 힘 셈하기",2],["힘을 번 만큼 길게 당기기",3],["마찰이 갉아먹는 몫",4],["큰 바퀴와 작은 축",5],["아주 큰 힘을 내는 체인 블록",6],["크레인과 균형",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["짐","20kg",0],["당기는 힘","20kg",1],["짐이 올라간 높이",S.pull+"cm",0]]; if(s===1) return [["짐","20kg",0],["당기는 힘",S.mv?"10kg":"20kg",1]]; if(s===2) return [["짐을 매단 줄",S.n+"가닥",1],["당기는 힘",kg(S.ld/S.n),1]]; if(s===3) return [["당긴 줄",f1(N4[S.n4]*S.up/100)+"m",1],["올라간 높이",f1(S.up/100)+"m",0],["힘",kg(60/N4[S.n4]),0]]; if(s===4) return [["마찰이 없다면",S.nn+"배",0],["실제로는",f1(gain(S.nn,S.e/100))+"배",1]]; if(s===5) return [["물통","12kg",0],["돌리는 힘",kg(wellF(S)),1],["돌린 횟수",f1(S.wa)+"번",0]]; if(s===6) return [["짐","200kg",0],["당기는 힘",kg(chainF(S)),1],["배수",f1(200/chainF(S))+"배",1]]; return [["무게 × 거리",`${num(S.t*S.d)} / ${LIM}`,1],["줄이 당기는 힘",f1(S.t/4)+"톤",0]]; },
    steps:[
      {n:"방향 바꾸기",k:"직접 해보기",h:"아래로 당기면 위로 올라가요",
       b:`<p>천장에 매단 바퀴에 줄을 걸었어요. 이런 <b>고정 도르래</b>는 힘을 줄여 주지 않아요. 당기는 <b>방향</b>만 바꿔 줘요.</p>`,
       c:S=>ctl(range("줄 당기기","pull",S.pull,0,100,5,S.pull+"cm","그대로","힘껏"))+`<p>${S.pull?`줄을 ${S.pull}cm 당기니 짐도 <b>${S.pull}cm</b> 올라갔어요. 힘은 짐과 똑같이 20kg이 들어요.`:"줄을 당겨 보세요. 짐이 똑같이 따라 움직여요."}</p>`,
       r:`힘이 그대로여도 쓸모가 커요. 아래로 당길 때는 내 몸무게를 실을 수 있거든요. 국기 게양대도 고정 도르래예요.`,
       scene:S=>{ const L=S.pull*.85, t=tackle(1,L,{x:-60,text:"20kg",hz:150-L*.6,w:62}); return {B:t.B,L:[pill("l",t.lx-92,14,t.wz-40,`${S.pull}cm 위로`,"ok",-8),pill("f",t.xf,0,t.hz-50,"손 20kg","sun",20),pill("p",t.xf-r0,14,TZ,"고정 도르래","mute",-64)],W:[arr([t.xf,6,t.hz],[t.xf,6,t.hz-46])],V:[[-190,0,60],[90,0,0],[-60,0,310],[90,0,300],[60,0,20]]}; }},
      {n:"절반의 힘",k:"직접 해보기",h:"도르래가 짐과 함께 올라가요",
       b:`<p>이번에는 짐에 도르래를 달았어요. 짐이 <b>줄 두 가닥</b>에 매달려서, 두 가닥이 무게를 반씩 나눠 들어요.</p>`,
       c:S=>ctl(picks("도르래","mv",["고정 도르래만","움직이는 도르래도"],S.mv)+range("올린 높이","l2",S.l2,0,90,5,S.l2+"cm","바닥","높이"))+`<p>${S.mv?`한 가닥은 천장이, 한 가닥은 내가 들어요. 그래서 <b>10kg</b>이면 돼요. 대신 줄을 ${S.l2*2}cm 당겼어요.`:`한 가닥이 혼자 다 들어요. <b>20kg</b> 그대로예요. 줄은 ${S.l2}cm 당겼어요.`}</p>`,
       r:`이런 도르래를 움직도르래라고 해요. 도르래 무게도 함께 들어야 하니 실제로는 절반보다 조금 더 들어요.`,
       scene:S=>{ const n=S.mv?2:1, t=tackle(n,S.l2*.85,{x:-70,text:"20kg",hz:120,w:62}); return {B:t.B,L:[...seq(n,i=>pill("k"+i,t.X0(i),10,(TZ+t.BZ)/2+(i?-6:16),n===1?"20kg":"10kg",i===n-1?"":"ok",0)),pill("f",t.xf,0,74,`손 ${S.mv?10:20}kg`,"sun",22),pill("w",t.lx,30,t.wz-62,"짐","mute",40)].slice(S.mv?0:1),W:[arr([t.xf,6,120],[t.xf,6,S.mv?92:66])],V:[[-150,0,0],[90,0,0],[-70,0,310],[90,0,300],[60,0,20]]}; }},
      {n:"줄 가닥 수",k:"직접 해보기",h:"짐을 매단 줄이 몇 가닥인가요?",
       b:`<p>도르래를 여러 개 겹치면 가닥이 늘어요. 그림에서 <b>짐을 위로 당기는 줄</b>만 세면 돼요. 내가 쥔 끝은 세지 않아요.</p>`,
       c:S=>ctl(range("가닥 수","n",S.n,1,6,1,S.n+"가닥","하나","여섯")+range("짐의 무게","ld",S.ld,30,120,30,S.ld+"kg","30kg","120kg"))+`<p>${S.ld} ÷ ${S.n} = <b>${kg(S.ld/S.n)}</b>. ${S.n===1?"방향만 바꾼 셈이에요.":`${S.n}명이 나눠 드는 것과 같아요.`}</p>`,
       r:`이렇게 고정 도르래와 움직이는 도르래를 묶은 것을 겹도르래라고 해요. 돛단배의 돛을 당길 때도 써요.`,
       scene:S=>{ const t=tackle(S.n,34,{text:S.ld+"kg",w:44+S.ld*.2}); const m=t.B; seq(S.n,i=>{ const x=t.X0(i), z=188, [a,b]=P(x,20,z); m.push(G("n"+i,[x-9,x+9,19,21,z-9,z+9],`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="11" style="fill:var(--sun)"/>`+word(String(i+1),"S",x,20,z,14,"#23211d"))); }); return {B:m,L:[pill("f",t.xf,0,58,`손 ${kg(S.ld/S.n)}`,"sun",22)],W:[arr([t.xf,6,104],[t.xf,6,78-Math.min(26,S.ld/S.n*.2)])],V:[[-190,0,60],[160,0,60],[0,0,300],[0,0,10]]}; }},
      {n:"줄의 길이",k:"직접 해보기",h:"가벼운 대신 오래 당겨요",
       b:`<p>60kg 짐을 <b>1m</b> 올려요. 당긴 줄은 바닥에 늘어놓을게요. 가닥 수를 바꿔 가며 줄의 길이를 견줘 보세요.</p>`,
       c:S=>{ const n=N4[S.n4]; return ctl(picks("짐을 매단 줄","n4",N4.map(v=>v+"가닥"),S.n4)+GAP+playBtn("lift","1m 올리기",16))+`<p>${S.up>=100?`${kg(60/n)} × ${n}m = <b>60</b>. 몇 가닥이든 곱하면 60으로 똑같아요.`:`줄을 <b>${n}m</b> 당겨야 짐이 1m 올라가요. 힘은 ${kg(60/n)}이에요.`}</p>`; },
       r:`모든 가닥이 1m씩 짧아져야 짐이 1m 올라가요. 네 가닥이면 4m를 당겨야 해요. 지레처럼 힘을 벌면 거리를 내줘요.`,
       scene:S=>{ const n=N4[S.n4], L=S.up*.62, t=tackle(n,L,{lay:1,text:"60kg",w:58,man:0,x:-n*s0/2+(n<4?-40:0)}); return {B:t.B,L:[pill("l",t.lx,14,t.wz-62,`${f1(S.up/100)}m 위로`,"ok",48),...(S.up>4?[pill("r",t.xf,20+t.len,0,`당긴 줄 ${f1(n*S.up/100)}m`,"sun",26)]:[])],W:[arr([t.xf,6,140],[t.xf,6,104])],V:[[-170,0,20],[150,0,20],[0,0,300],[n*23,n*62+20,-20]]}; }},
      {n:"마찰의 몫",k:"직접 해보기",h:"도르래를 끝없이 늘리면?",legend:"바퀴마다 똑같은 비율로 힘이 새어 나간다고 보고 계산했어요.",
       b:`<p>바퀴를 지날 때마다 축의 마찰과 줄이 꺾이는 데 힘이 조금씩 새요. 옅은 기둥이 <b>마찰 없을 때</b>, 진한 기둥이 실제예요.</p>`,
       c:S=>ctl(range("바퀴 하나를 지나고 남는 힘","e",S.e,80,98,2,S.e+"%","뻑뻑함","매끄러움")+range("가닥 수","nn",S.nn,1,12,1,S.nn+"가닥","1","12"))+`<p>${S.nn}배여야 하는데 <b>${f1(gain(S.nn,S.e/100))}배</b>예요. ${S.e<=90?`아무리 늘려도 ${num(S.e/(100-S.e))}배를 넘지 못해요.`:"매끄러울수록 늘린 보람이 커요."}</p>`,
       r:`축에 볼 베어링을 넣고 바퀴를 크게 만들면 새는 힘이 줄어요. 바퀴가 크면 줄이 덜 꺾이거든요.`,
       scene:S=>{ const B=[], L=[], sp=37, u=15; seq(12,i=>{ const n=i+1, x=-204+i*sp, g=gain(n,S.e/100); B.push(bx("i"+i,x-14,-46,0,28,28,n*u,["rgba(190,205,220,.5)","rgba(160,180,200,.35)","rgba(130,150,172,.4)"]),part("bar","g"+i,x,14,{w:28,d:36,h:g*u,m:n===S.nn?"sun":"acc"})); }); const x=-204+(S.nn-1)*sp; L.push(pill("i",x,-32,S.nn*u,`마찰 없으면 ${S.nn}배`,"mute",-24),pill("g",x,32,0,`실제 ${f1(gain(S.nn,S.e/100))}배`,"sun",32)); return {B,L,V:[[-260,0,60],[250,0,190],[-230,60,0],[230,60,0]]}; }},
      {n:"축바퀴",k:"직접 해보기",h:"큰 바퀴로 작은 축을 돌려요",
       b:`<p>우물의 손잡이를 돌리면 가운데 축에 줄이 감겨요. 축의 반지름은 <b>6cm</b>예요. 손잡이를 길게 하면 어떻게 될까요?</p>`,
       c:S=>ctl(range("손잡이 길이","R",S.R,12,48,6,S.R+"cm","짧게","길게")+GAP+playBtn("wind","돌리기",16))+`<p>손잡이가 축의 ${S.R/6}배라서 <b>${f1(wellF(S))}kg</b>으로 돌려요. 한 바퀴에 손은 ${f1(S.R*2*Math.PI/100)}m 돌고 물통은 0.4m쯤 올라와요.</p>`,
       r:`이런 기계를 축바퀴라고 해요. 끝없이 도는 지레예요. 자동차 운전대, 문손잡이, 드라이버 자루도 축바퀴예요.`,
       scene:S=>{ const c=[0,268], a=-S.wa*360-60, R=S.R*2.1, h=pol(c,R,a), bz=14+S.wa*20, dr=13, n=Math.round(S.wa*1.2);
         let wr=""; for(let i=0;i<n;i++) wr+=line(arcP(0,268,dr+1,-46,134,8).map(q=>[q[0],-14-i*4,q[1]]),"#a9803d",2.4);
         return {B:[vc("water",0,-20,0,62,12,["#a9d4ee","#6ea8cf","#4e86ad"]),G("wall",[-66,66,-86,46,12,150],cyl(0,-20,12,66,120,["rgba(210,218,227,.35)","rgba(170,182,196,.28)","rgba(130,145,162,.3)"])),G("rim",[-74,74,-94,54,132,150],(()=>{ const p=ringP(0,-20,74,32), q=ringP(0,-20,60,32), f=k=>k.map(v=>P(v[0],v[1],150)); return cyl(0,-20,132,74,18,MAT.steel)+flat(f(q),"#51606f"); })()),
           bx("p1",-7,-104,140,14,12,142,"wood"),bx("p2",-7,48,140,14,12,142,"wood"),Tb("drum",[0,-92,268],[0,48,268],dr,"wood",wr),rope("rp",[[dr+1,-14-n*4+4,268],[dr+1,-14-n*4+4,bz+44]],0,undefined,4),
           G("bucket",[-8,34,-38,4,bz,bz+44],line([[0,-17,bz+26],[13,-17,bz+44],[27,-17,bz+26]],"#76838f",3)+cyl(13,-17,bz,17,26,MO.wood)+disc(13,-17,bz+26,13,"#8fc3e4")),Tb("ax",[0,60,268],[0,72,268],7,"iron"),X("crank",cap(c,h,12),72,79,"acc",dot(c,79,4)),Tb("grip",[h[0],79,h[1]],[h[0],112,h[1]],6,"sun")],
           L:[pill("g",h[0],112,h[1],`${f1(wellF(S))}kg`,"sun",h[1]>268?-28:30),pill("b",74,-20,bz<80?60:150,`물통 ${f1(S.wa*.377)}m 위로`,"ok",10)],W:[mark(at(arcP(0,268,R,0,360,40),112),"sun")],V:[[0,112,370],[0,112,166],[-104,112,268],[104,112,268],[120,0,20]]}; }},
      {n:"체인 블록",k:"직접 해보기",h:"크기가 비슷한 두 바퀴의 마법",legend:"마찰을 뺀 계산이에요. 진짜 체인 블록은 마찰 때문에 더 세게 당겨야 해요.",
       b:`<p>반지름 10cm 바퀴와 조금 작은 바퀴를 한 몸으로 붙였어요. 큰 바퀴가 감는 만큼 작은 바퀴가 풀어서, <b>그 차이</b>만큼만 올라가요.</p>`,
       c:S=>ctl(range("작은 바퀴의 반지름","r",S.r,5,9.5,.5,f1(S.r)+"cm","많이 작게","거의 같게")+GAP+playBtn("chain","체인 당기기",16))+`<p>200kg을 <b>${kg(chainF(S))}</b>으로 들어요. 대신 10cm 올리려면 체인을 ${f1(200/chainF(S)*.1)}m나 당겨야 해요.</p>`,
       r:`자동차 정비소에서 엔진을 들어 올릴 때 써요. 마찰이 커서 손을 놓아도 짐이 저절로 내려오지 않는 것이 많아요.`,
       scene:S=>{ const c=[0,262], k=6, R=60, r=S.r*k, L=chainLift(S)*k, lr=(R+r)/2, lx=(R-r)/2, lz=126+L, a=S.ca*2*Math.PI, CH="#c5cfda", ch=(id,p,y,o)=>rope(id,at(p,y),o,CH,4.6);
         return {B:[bx("ceil",-90,-30,336,180,60,13,"iron"),X("hg",bar([0,262],[0,336],12),24,30,MAT.steel),...wheel("wb",0,262,R,a,-8,"brass"),...wheel("ws",0,262,r,a,12,"steel"),...wheel("wl",lx,lz,lr*.98,a*.05,2,"brass"),X("lh",bar([lx,lz+4],[lx,lz-lr-8],8),14,18,"iron"),part("weightO","load",lx,14,{w:74,d:48,h:58,z:lz-lr-62,text:"200kg",fs:18}),
           ch("c1",[[-R,40],[-R,262],...arcP(0,262,R,180,0,18),[R,lz]],-8,-a*R),ch("c2",[...arcP(lx,lz,lr,0,-180,18)],2,0),ch("c3",[[-r,lz],[-r,262],...arcP(0,262,r,180,0,18),[r,34]],12,a*r),ch("c4",[[-R,40],...arcP((r-R)/2,34,(r+R)/2,180,360,16)],20,0)],
           L:[pill("f",-R-56,20,126,kg(chainF(S)),"sun",0),pill("d",lx+lr,14,lz-lr-30,`${f1(chainLift(S))}cm 위로`,"ok",12),pill("b",-R,0,300,"10cm","mute",0),pill("s",r,14,262,f1(S.r)+"cm","mute",r>50?26:0)],W:[arr([-R-14,20,150],[-R-14,20,100])],V:[[-140,0,60],[110,0,0],[0,0,356]]}; }},
      {n:"크레인",k:"직접 해보기",h:"멀리 들수록 가벼워야 해요",legend:"무게 × 거리의 한계 120은 작은 타워 크레인을 본뜬 예시예요.",
       b:`<p>타워 크레인은 <b>도르래와 지레</b>를 함께 써요. 도르래가 짐을 들고, 뒤쪽 무게 추가 앞으로 넘어지지 않게 균형을 잡아요.</p>`,
       c:S=>ctl(range("기둥에서 짐까지","d",S.d,10,50,5,S.d+"m","가까이","끝")+range("짐의 무게","t",S.t,1,8,1,S.t+"톤","1톤","8톤"))+`<p>${over(S)?`${S.t} × ${S.d} = <b>${num(S.t*S.d)}</b>. 한계를 넘어서 안전장치가 멈춰 세웠어요.`:`${S.t} × ${S.d} = <b>${num(S.t*S.d)}</b>. 한계 120 안이라 들 수 있어요. 이 거리에서는 ${f1(Math.min(8,LIM/S.d))}톤까지예요.`}</p>`,
       r:`운전석에는 거리마다 들 수 있는 무게를 적은 표가 있어요. 바람이 세게 불면 가벼운 짐도 들지 않아요.`,
       scene:S=>{ const mx=-110, top=250, X1=d=>mx+30+d*5.9, x=X1(S.d), o=over(S), hz=o?64:120, sz=26+S.t*4, lat=(a,b,z0,z1)=>{ let s=""; const n=Math.round((b-a)/28); for(let i=0;i<n;i++){ const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n; s+=line([[u,10,z0],[(u+v)/2,10,z1],[v,10,z0]],"#a9740f",3); } return s; };
         let mast=""; for(let i=0;i<8;i++) mast+=line([[mx-14,14,20+i*28],[mx+14,14,48+i*28]],"#a9740f",3); const beam=(a,b)=>line([[a,10,top],[b,10,top]],"var(--line-art,#1d2736)",8)+line([[a,10,top],[b,10,top]],"#e9b44c",5);
         return {B:[bx("base",mx-44,-44,0,88,88,16,"steel"),bx("mast",mx-14,-14,16,28,28,top-20,["rgba(243,215,151,.75)","rgba(233,180,76,.45)","rgba(171,127,44,.6)"],mast),bx("cab",mx+16,-12,top-36,30,28,32,"acc",onF(mx+20,top-26,22,18,16,"#cfe4f5","")),
           G("jib",[mx-90,X1(52),-10,10,top,top+28],beam(mx-90,X1(52))+lat(mx-90,X1(52),top,top+22)+line([[mx-90,10,top+22],[X1(52),10,top+22]],"#e9b44c",4)),bx("cw",mx-88,-18,top-44,44,36,42,"navy"),bx("tr",x-16,-12,top-14,32,26,12,"iron"),
           ...[-9,-3,3,9].map((q,i)=>rope("s"+i,[[x+q,4,top-14],[x+q,4,hz+20]],0,"#4a5563",1.6)),bx("hb",x-12,-6,hz+6,24,18,15,"sun"),part("pack","load",x,4,{w:sz*1.3,d:sz,h:sz,z:hz-sz,m:o?"bad":"card",text:S.t+"톤",fs:14})],
           L:[pill("w",mx-66,18,top-44,"균형 추","mute",24),pill("m",x,14,top,o?"안전장치가 멈췄어요":`${S.d}m`,o?"bad":"sun",-44),pill("k",x,14,hz-sz,`${num(S.t*S.d)} / 120`,o?"bad":"ok",36)],V:[[-215,0,60],[235,0,30],[-110,0,290],[235,0,290]]}; }}
    ]};
  function chainLift(S){ return S.ca*2*Math.PI*(10-S.r)/2; }
  function chainTurn(S){ return Math.min(3,8/(Math.PI*(10-S.r))); }
})();

const SCREW=(()=>{
  const FR=[["기름 친 쇠",.1],["마른 쇠",.2],["나무",.4]], frA=S=>Math.atan(FR[S.mu][1])/RAD, slips=S=>S.sl>frA(S);
  const side=S=>50/(2*Math.tan(S.wg/2*RAD));
  const MUL=S=>2*Math.PI*200/S.pt;
  // 잭: 팔 17cm 네 개, 나사 간격 2.5mm, 손잡이 20cm, 효율 30%
  const jW=S=>32-.25*S.jn, jT=S=>Math.acos(jW(S)/34), jH=S=>34*sin(jT(S)), jF=S=>400*.25/Math.tan(jT(S))/(2*Math.PI*20)/.3;
  // 볼트: 조인 힘 P, 떼려는 힘 E. 판이 붙어 있는 동안 볼트는 E의 20%만 더 받아요
  const cl=S=>Math.max(0,S.P-.8*S.E), bt=S=>S.P>.8*S.E?S.P+.2*S.E:S.E;
  const TH=[["머리카락",.07],["종이",.1],["클립 철사",1]], op=S=>Math.max(S.g/100,TH[S.ob][1]), touch=S=>S.g/100<=TH[S.ob][1]+1e-6;
  return {id:"screw",title:"비탈과 나사",sub:"나사는 돌돌 말아 놓은 비탈길이에요.",legend:KGF,key:"빗면 쐐기 나사산 피치 마찰각 잭 볼트 마이크로미터",
    init:()=>({step:0,L:3,q:20,wg:30,hit:0,wr:36,pt:2,tn:0,sl:8,mu:1,bs:0,P:600,E:300,jn:10,g:60,ob:0}),
    enter:S=>{ stop(); S.bs=slips(S)?1:0; S.q=20; S.hit=0; }, changed:(S,k)=>{ snap(); if(k==="sl"||k==="mu") glide(S,{bs:slips(S)?1:0}); },
    acts:{glide:gliding,push:(S,dt)=>{ S.q=Math.min(100,(S.q>=100?0:S.q)+dt*36); return S.q<100; },chop:S=>{ glide(S,{hit:S.hit>=2.9?0:Math.round(S.hit)+1}); },roll:(S,dt)=>{ S.wr=Math.min(100,(S.wr>=100?0:S.wr)+dt*30); return S.wr<100; }},
    goals:[["비탈이 길면 힘이 줄어요",0],["쐐기는 움직이는 비탈",1],["나사는 말아 놓은 비탈",2],["나사산 간격과 힘",3],["저절로 안 풀리는 까닭",4],["볼트가 물건을 무는 법",5],["나사로 자동차 들기",6],["나사로 아주 작은 길이 재기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["짐","100kg",0],["미는 힘",kg(100/S.L),1],["미는 거리",f1(S.L)+"m",1]]; if(s===1) return [["내려치는 힘","50kg",0],["양옆으로 미는 힘",kg(side(S)),1]]; if(s===2) return [["비탈의 길이","3바퀴 치",0],["감은 만큼",f1(S.wr*.03)+"바퀴",1]]; if(s===3) return [["손 힘","5kg",0],["죄는 힘",f1(5*MUL(S)/1000)+"톤",1],["너트가 간 거리",f1(S.tn*S.pt)+"mm",0]]; if(s===4) return [["비탈",S.sl+"°",0],["미끄러지기 시작",f1(frA(S))+"°",1]]; if(s===5) return [["판을 누르는 힘",num(cl(S))+"kg",1],["볼트가 받는 힘",num(bt(S))+"kg",1]]; if(s===6) return [["들린 높이",f1(jH(S)-11.5)+"cm",0],["손잡이 힘","약 "+f1(jF(S))+"kg",1]]; return [["틈",f2(op(S))+"mm",1],["돌린 눈금",Math.round(op(S)*100)+"칸",0]]; },
    steps:[
      {n:"비탈길",k:"직접 해보기",h:"번쩍 드는 대신 밀어 올려요",legend:"마찰을 뺀 계산이에요. "+KGF,
       b:`<p>100kg 상자를 <b>1m</b> 높이로 올려요. 비탈길을 길게 놓으면 어떻게 될까요?</p>`,
       c:S=>ctl(range("비탈의 길이","L",S.L,1.5,6,.5,f1(S.L)+"m","짧고 가파르게","길고 완만하게")+GAP+playBtn("push","밀어 올리기",16))+`<p>100 ÷ ${f1(S.L)} = <b>${kg(100/S.L)}</b>의 힘으로 밀면 돼요. 대신 ${f1(S.L)}m를 걸어야 해요. 힘 × 거리는 언제나 100이에요.</p>`,
       r:`산길이 구불구불한 까닭도 같아요. 곧장 오르면 짧지만 힘들고, 돌아가면 길지만 편해요.`,
       scene:S=>{ const k=72, w=Math.sqrt(S.L*S.L-1)*k, x0=-150-w/2+100, x1=x0+w, t=Math.asin(1/S.L)/RAD, q=S.q/100, c=[x0+w*(.02+q*.98),k*(.02+q*.98)], sq=turn([[c[0]-46,c[1]],[c[0],c[1]],[c[0],c[1]+46],[c[0]-46,c[1]+46]],c,t), ln=Math.min(70,14+100/S.L*.7), m=pol(c,-46,t), h=[m[0]-sin(t*RAD)*23,m[1]+cos(t*RAD)*23], pz=Math.max(0,(m[0]-34-x0)/w*k);
         return {B:[X("ramp",[[x0,0],[x1,0],[x1,k]],-38,38,"wood"),bx("dock",x1,-38,0,90,76,k,"steel"),X("box",sq,-24,24,"card",pg(turn([[c[0]-28,c[1]],[c[0]-18,c[1]],[c[0]-18,c[1]+46],[c[0]-28,c[1]+46]],c,t).map(v=>[v[0],24,v[1]]),"rgba(255,255,255,.4)",NOL)),man2("me",m[0]-36,-6,pz,84)],
           L:[pill("b",sq[2][0]+26,0,sq[2][1],"100kg","",-28),pill("h",x1+90,38,k/2,"1m","mute",10),pill("l",(x0+x1)/2,38,0,`비탈 ${f1(S.L)}m`,"mute",28)],W:[arr([h[0]-ln,26,h[1]-ln*Math.tan(t*RAD)],[h[0]-3,26,h[1]],"sun")],V:[[-240,0,0],[250,0,0],[-200,0,110],[100,0,200]]}; }},
      {n:"쐐기",k:"직접 해보기",h:"도끼날은 양쪽이 비탈이에요",legend:"마찰을 뺀 계산이에요. "+KGF,
       b:`<p>비탈 두 개를 등지게 붙이면 <b>쐐기</b>가 돼요. 아래로 내려친 힘이 옆으로 벌리는 힘으로 바뀌어요.</p>`,
       c:S=>ctl(range("날의 각도","wg",S.wg,10,60,5,S.wg+"°","얇은 날","두꺼운 날")+GAP+act("chop",S.hit>=2.9?"새 통나무":"내려치기"))+`<p>50kg으로 치면 양옆을 <b>${kg(side(S))}</b>씩 밀어요. ${S.wg<=20?"얇을수록 세지만 틈은 조금만 벌어지고 날이 상하기 쉬워요.":S.wg>=45?"넓게 벌리지만 옆으로 미는 힘은 약해요.":"힘과 벌어지는 틈이 알맞게 섞였어요."}</p>`,
       r:`칼, 못, 앞니, 지퍼도 쐐기예요. 지퍼 손잡이 속 쐐기가 이를 하나씩 벌리고 맞물려요.`,
       scene:S=>{ const top=118, tn=Math.tan(S.wg/2*RAD), H=Math.min(96,46/tn), dp=8+S.hit*24, g=Math.min(dp,H)*tn, zt=top-dp, w=H*tn, rt=Math.asin(Math.min(.6,g/top))/RAD, F=Math.min(100,26+side(S)*.28), wd=["#e8cda0","#caa06a","#9c7443"];
         const half=s=>{ const p=turn([[0,0],[s*84,0],[s*92,top*.5],[s*84,top],[0,top]],[0,0],-s*rt); return X(s<0?"hl":"hr",p,-44,44,wd,[.3,.5,.72].map(f=>line(at(turn([[s*8,top*f],[s*70,top*f+6]],[0,0],-s*rt),44),"rgba(90,60,25,.45)",1.6)).join("")); };
         return {B:[bx("block",-120,-60,-1,240,120,1,"wood"),half(-1),half(1),X("wedge",[[0,zt],[w,zt+H],[-w,zt+H]],-30,34,MAT.steel),X("sl",[[-w,zt+H],[w,zt+H],[Math.max(w,24),zt+H+24],[-Math.max(w,24),zt+H+24]],-34,38,"navy")].slice(1),
           L:[pill("f",0,0,zt+H+74,"50kg","sun",-18),pill("a",-150,44,top*.62,kg(side(S)),"ok",30),pill("b",150,44,top*.62,kg(side(S)),"ok",30)],W:[arr([0,38,zt+H+74],[0,38,zt+H+30]),arr([-76,46,top*.62],[-76-F,46,top*.62],"acc"),arr([76,46,top*.62],[76+F,46,top*.62],"acc")],V:[[-190,40,0],[190,40,0],[0,0,310]]}; }},
      {n:"말아 놓은 비탈",k:"직접 해보기",h:"종이 비탈을 기둥에 감아 봐요",legend:SIM,
       b:`<p>세모로 자른 종이가 비탈길이에요. 이걸 기둥에 돌돌 감으면 노란 빗변이 <b>나사산</b>이 돼요.</p>`,
       c:S=>ctl(range("감은 정도","wr",S.wr,0,100,2,S.wr+"%","펼침","다 감음")+GAP+playBtn("roll","감아 보기",16))+`<p>${S.wr<5?"아직은 길고 완만한 비탈이에요.":S.wr<98?"빗변이 기둥을 빙 둘러 올라가요.":"나사가 됐어요! 비탈의 길이는 그대로인데 자리는 기둥 하나만큼만 차지해요."}</p>`,
       r:`나사를 돌리는 건 긴 비탈을 빙빙 돌아 오르는 것과 같아요. 주차장의 나선형 오르막도 이 모양이에요.`,
       scene:S=>{ const r=27, x=-210+2.1*S.wr, H=132, Lb=2*Math.PI*r*3, kL=Lb*S.wr/100, hz=s=>H*(1-s/Lb), ds=Lb/150; let s=cyl(x,0,0,r-1,162,MO.wood), top="";
         for(let i=0;i<150;i++){ const a=i*ds, b=a+ds; if(b>kL+.01) break; const t0=Math.PI/2+(kL-a)/r, t1=Math.PI/2+(kL-b)/r, tm=(t0+t1)/2; if(cos(tm)+sin(tm)<.02) continue; const A=[x+cos(t0)*r,sin(t0)*r], B=[x+cos(t1)*r,sin(t1)*r]; s+=pg([[...A,0],[...B,0],[...B,hz(b)],[...A,hz(a)]],cos(tm)>sin(tm)?"#d5dde6":"#f4f7fa",NOL)+line([[...A,hz(a)],[...B,hz(b)]],"var(--sun-d)",4); }
         const X1=x+(Lb-kL), z=hz(kL), fl=kL<Lb-1?pg([[x,r,0],[X1,r,0],[x,r,z]],"#f4f7fa")+line([[x,r,z],[X1,r,0]],"var(--sun-d)",5):"";
         return {B:[G("cyl",[x-r,x+r,-r,r,0,162],s),...(fl?[G("paper",[x,Math.max(x+2,X1),r,r+1,0,Math.max(2,z)],fl,{tone:"art ghost"})]:[])],L:[pill("c",x,0,162,S.wr>97?"나사":"기둥","",-30),...(S.wr<80?[pill("p",(x+X1)/2,r,0,"펼친 비탈","sun",34)]:[])],V:[[-237,0,0],[290,r,0],[-210,0,190],[0,0,190]]}; }},
      {n:"나사산 간격",k:"직접 해보기",h:"촘촘할수록 세게 죄어요",legend:"마찰을 뺀 계산이에요. 실제로는 마찰에 대부분을 써서 열에 하나쯤만 남아요.",
       b:`<p>20cm 렌치를 5kg으로 돌려요. 한 바퀴에 손은 126cm를 가는데, 너트는 <b>나사산 한 칸</b>만 내려가요.</p>`,
       c:S=>ctl(range("나사산 간격(피치)","pt",S.pt,1,4,.5,f1(S.pt)+"mm","촘촘","성김")+range("돌린 횟수","tn",S.tn,0,5,.1,f1(S.tn)+"바퀴","0","5"))+`<p>1,257mm ÷ ${f1(S.pt)}mm = <b>${num(MUL(S))}배</b>. ${S.pt<=1.5?"대신 여러 번 돌려야 해요.":S.pt>=3?"빨리 조여지지만 힘은 덜 세져요.":"5kg이 몇 톤으로 바뀌었어요."}</p>`,
       r:`병뚜껑은 간격이 넓어서 반 바퀴만 돌려도 열려요. 꽉 물어야 하는 바퀴 볼트는 간격이 촘촘해요.`,
       scene:S=>{ const p=S.pt*7, z=182-S.tn*p*.95, a=-S.tn*360+20, hx=ringP(0,0,34,6,a), ar=(d,s,w)=>{ const c=cos(a*RAD), n=sin(a*RAD); return [d*c-s*w*n,d*n+s*w*c]; };
         return {B:[bx("pl",-90,-70,0,180,140,18,"steel"),G("bolt",[-20,20,-20,20,18,z],thread(0,0,18,z,20,p)),G("top",[-20,20,-20,20,z+26,236],thread(0,0,z+26,236,20,p,((z+8)/p)%1)),Z("nut",hx,z,z+26,"brass"),Z("wr",[ar(30,1,20),ar(60,1,13),ar(196,1,11),ar(206,0,0),ar(196,-1,11),ar(60,-1,13),ar(30,-1,20)],z+5,z+21,"acc")],
           L:[pill("h",...ar(206,0,0),z+18,"손 5kg","sun",-28),pill("p",-90,70,0,`한 칸 ${f1(S.pt)}mm`,"mute",30)],W:[mark(seq(41,i=>[cos(i*9*RAD)*206,sin(i*9*RAD)*206,z+13]),"sun")],V:[[-150,150,60],[206,0,60],[0,206,60],[0,0,250],[0,-206,190]]}; }},
      {n:"안 풀리는 까닭",k:"직접 해보기",h:"완만한 비탈에서는 안 미끄러져요",legend:"마찰의 세기는 흔한 어림값이에요.",
       b:`<p>비탈이 완만하면 마찰이 짐을 붙잡아요. 어느 각도를 넘어야 미끄러지기 시작해요. 이걸 <b>마찰각</b>이라고 해요.</p>`,
       c:S=>ctl(picks("맞닿은 면","mu",FR.map(f=>f[0]),S.mu)+range("비탈의 각도","sl",S.sl,0,30,1,S.sl+"°","평평","가파름"))+`<p>${slips(S)?`마찰각 ${f1(frA(S))}°를 넘어서 <b>미끄러졌어요.</b>`:`마찰각 ${f1(frA(S))}°보다 완만해서 <b>가만히 있어요.</b>`} ${S.sl<=3?"보통 볼트의 비탈이 이쯤이에요.":"보통 볼트의 비탈은 3°쯤이에요."}</p>`,
       r:`그래서 조인 볼트는 저절로 안 풀려요. 하지만 계속 떨리면 조금씩 풀릴 수 있어서, 풀림 방지 너트나 접착제를 써요.`,
       scene:S=>{ const c=[-190,14], T=S.sl, d=250-S.bs*170, b=turn([[c[0]+d,c[1]+7],[c[0]+d+64,c[1]+7],[c[0]+d+64,c[1]+53],[c[0]+d,c[1]+53]],c,T), e=pol(c,370,T), R=300, lim=frA(S), col=["#e6b35a","#b9c2cc","#cba06a"][S.mu];
         return {B:[bx("floor",-215,-50,-6,440,100,6,"steel"),X("prop",[[e[0]-22,0],[e[0]-8,0],[e[0]-12,Math.max(2,e[1]-10)],[e[0]-18,Math.max(2,e[1]-10)]],-10,10,"iron"),X("ramp",bar(c,e,14),-40,40,S.mu===2?"wood":S.mu?MAT.steel:["#f6e3a9","#d9bf72","#a8904b"],dot(c,40,5)),X("blk",b,-26,26,S.mu===2?"wood":"iron")],
           L:[pill("s",...((v=>[v[0],40,v[1]])(pol(c,290,lim/2))),`마찰각 ${f1(lim)}°`,"mute",20),pill("b",b[3][0]+30,0,b[3][1],slips(S)?"미끄러졌어요":"멈춰 있어요",slips(S)?"bad":"ok",-36)],W:[mark(at([c,pol(c,R-30,lim)],41),"bad"),mark(at(arcP(...c,R-30,0,Math.max(T,lim),10),41))],V:[[-215,50,0],[225,50,0],[180,0,240],[-150,0,120]]}; }},
      {n:"꽉 물기",k:"직접 해보기",h:"볼트는 팽팽한 용수철이에요",legend:"볼트가 판보다 훨씬 잘 늘어난다고 본 간단한 계산이에요.",
       b:`<p>볼트를 조이면 아주 조금 <b>늘어나요</b>. 도로 줄어들려는 힘이 두 판을 꽉 물어요. 이제 판을 떼어 내 볼까요?</p>`,
       c:S=>ctl(range("조인 힘","P",S.P,0,1000,100,num(S.P)+"kg","느슨","꽉")+range("떼어 내는 힘","E",S.E,0,1000,100,num(S.E)+"kg","없음","세게"))+`<p>${cl(S)>0?S.E?`판이 붙어 있어요. 볼트가 더 받는 힘은 ${num(.2*S.E)}kg<b>뿐</b>이에요.`:"조인 힘이 그대로 두 판을 누르고 있어요.":S.E?"조인 힘이 모자라 <b>틈이 벌어졌어요.</b> 볼트가 모든 힘을 혼자 받아요.":"조이지 않아서 무는 힘이 없어요."}</p>`,
       r:`느슨한 볼트는 힘이 오갈 때마다 크게 당겨져서 오히려 더 빨리 부러져요. 자동차 바퀴 볼트를 정해진 힘으로 조이는 까닭이에요.`,
       scene:S=>{ const g=cl(S)>0||!S.E?0:clamp((S.E-S.P/.8)*.034,3,34), u=.13, z=66, A=S.E*.055+(S.E?16:0), x=-90;
         return {B:[bx("p1",x-90,-50,24,180,100,42,"steel"),bx("p2",x-90,-50,z+g,180,100,42,"acc"),G("mid",[x-20,x+20,58,59,z-34,z+42+g],""),Z("hd",ringP(x,0,30,6,15),z+42+g,z+64+g,"brass"),G("sh",[x-13,x+13,-13,13,z+64+g,z+88+g],thread(x,0,z+64+g,z+88+g,13,7)),...(g?[vc("gap",x,0,z,13,g,"rod")]:[]),Z("ft",ringP(x,0,32,6,15),2,24,"brass"),part("bar","b1",120,0,{w:52,d:52,h:4+cl(S)*u,m:cl(S)?"green":"off"}),part("bar","b2",210,0,{w:52,d:52,h:4+bt(S)*u,m:"sun"})].filter(b=>b.id!=="mid"),
           L:[{id:"l1",x:120,y:0,z:4+cl(S)*u,dy:-26,text:"무는 힘",tone:"ok"},{id:"l2",x:210,y:0,z:0,dy:48,text:"볼트가 받는 힘",tone:"sun"},pill("g",x-90,50,z+g/2,g?"틈이 생겼어요":"딱 붙었어요",g?"bad":"mute",0)],
           W:S.E?[arr([x+66,30,z+44+g],[x+66,30,z+44+g+A],"bad"),arr([x-66,52,24],[x-66,52,24-A],"bad")]:[],V:[[-190,50,-60],[250,30,0],[-90,0,250],[210,0,215]]}; }},
      {n:"잭",k:"직접 해보기",h:"나사로 자동차를 들어요",legend:"잭이 받는 무게 400kg, 힘의 30%만 전해진다고 본 계산이에요.",
       b:`<p>타이어를 갈 때 쓰는 <b>잭</b>이에요. 손잡이로 가로 나사를 돌리면 양 끝이 다가오고, 마름모가 위로 솟아요.</p>`,
       c:S=>ctl(range("손잡이 돌리기","jn",S.jn,0,60,2,S.jn+"바퀴","0","60바퀴"))+`<p>한 바퀴에 <b>${f1(2.5/Math.tan(jT(S)))}mm</b>씩 올라가요. ${S.jn<20?"납작할 때는 많이 올라가는 대신 돌리기 힘들어요.":S.jn<45?"높아질수록 한 바퀴에 조금씩 올라가고, 손은 가벼워져요.":"이제 거의 힘이 안 들지만 아주 천천히 올라가요."}</p>`,
       r:`손을 놓아도 내려오지 않는 건 나사의 마찰 덕분이에요. 그래도 잭만 믿고 차 밑에 들어가면 위험해요. 받침대를 꼭 받쳐요.`,
       scene:S=>{ const k=3.5, a=17*k, t=jT(S), w=a*cos(t), h=2*a*sin(t), jx=-90, z0=12, zt=z0+h, zm=z0+h/2, rc=[175,34], h0=2*a*sin(jT({jn:0})), dz=h-h0, T=-Math.asin(clamp(dz/265,0,1))/RAD, bd=(p)=>turn(p,rc,T), fw=bd([[-165,34]])[0], y0=-70, y1=10, s=.95;
         const body=bd([[-222,30],[-226,66],[-190,78],[-120,86],[-70,132],[70,132],[128,88],[215,80],[224,34],[215,h0+z0+4],[-215,h0+z0+4]].map(([x,z])=>[x,z<h0+z0+4?h0+z0+4:z])), win=bd([[-104,88],[-64,124],[-6,124],[-6,88]]), win2=bd([[4,88],[4,124],[62,124],[104,88]]), whl=(id,c,y,ang)=>part("wheelO",id,c[0],y,{w:70,d:22,h:70,z:c[1]-34,a:ang});
         const arm=(id,p,q,y)=>X(id,cap(p,q,11),y,y+7,"acc",dot(p,y+7,2.6)+dot(q,y+7,2.6)), Lp=[jx-w,zm], Rp=[jx+w,zm], sa=S.jn*360*RAD, hx=jx-w-58;
         return {B:[X("car",body,y0,y1,"sun",pg(at(win,y1),"#cfe4f5")+pg(at(win2,y1),"#cfe4f5")),whl("w1",fw,22,0),whl("w2",rc,22,0),bx("jb",jx-30,16,0,60,34,8,"iron"),arm("a1",[jx,z0],Lp,20),arm("a2",[jx,z0],Rp,20),arm("a3",[jx,zt-4],Lp,28),arm("a4",[jx,zt-4],Rp,28),bx("jt",jx-16,12,zt-4,32,30,8,"iron"),
           Tb("scr",[jx-w-50,40,zm],[jx+w+10,40,zm],4,"rod",seq(Math.floor((2*w+50)/9),i=>line([[jx-w-46+i*9+(S.jn%1)*9,44,zm+2],[jx-w-42+i*9,44,zm-3]],"#5f6d7c",1.4)).join("")),
           G("crk",[hx-4,hx+8,16,70,zm-26,zm+26],line([[hx+8,40,zm],[hx,40,zm],[hx,40+cos(sa)*22,zm+sin(sa)*22],[hx-16,40+cos(sa)*22,zm+sin(sa)*22]],"var(--line-art,#1d2736)",9)+line([[hx+8,40,zm],[hx,40,zm],[hx,40+cos(sa)*22,zm+sin(sa)*22],[hx-16,40+cos(sa)*22,zm+sin(sa)*22]],"#e2574c",5.5))],
           L:[pill("c",hx-10,60,zm,`약 ${f1(jF(S))}kg`,"sun",50),pill("u",fw[0],30,fw[1]+34,`${f1(jH(S)-11.5)}cm 위로`,"ok",-46)],V:[[-240,60,0],[240,10,0],[-200,0,190],[100,0,160]]}; }},
      {n:"재는 나사",k:"직접 해보기",h:"머리카락 두께를 재는 나사",legend:"머리카락과 종이의 두께는 흔한 어림값이에요.",
       b:`<p>한 바퀴에 0.5mm씩 가는 나사에 눈금 50칸을 새겼어요. 한 칸 돌리면 겨우 <b>0.01mm</b> 움직여요.</p>`,
       c:S=>ctl(picks("재 볼 것","ob",TH.map(t=>t[0]),S.ob)+range("나사 조이기","g",S.g,0,150,1,f2(op(S))+"mm","닫기","열기"))+`<p>${touch(S)?`꼭 닿았어요! ${TH[S.ob][0]}의 두께는 <b>${f2(TH[S.ob][1])}mm</b>예요. 나사가 더 들어가지 않아요.`:"아직 틈이 있어요. 닫는 쪽으로 돌려 봐요."}</p>`,
       r:`이 도구를 마이크로미터라고 해요. 나사는 힘을 키울 뿐 아니라 큰 회전을 아주 작은 움직임으로 바꿔 줘요. 3D 프린터도 나사로 높이를 맞춰요.`,
       scene:S=>{ const k=64, o=op(S)*k, z=130, ax=-120, sx=ax+o, t=TH[S.ob], tw=Math.max(3,t[1]*k), a0=op(S)*100*7.2, xe=sx+110+0;
         const fr=[[ax-26,z+16],[ax-6,z+16],[ax-6,z-14],[ax+4,z-40],[ax+40,z-62],[ax+90,z-62],[ax+122,z-40],[ax+130,z-15],[ax+130,z+15],[ax+176,z+15],[ax+176,z-18],[ax+164,z-60],[ax+110,z-98],[ax+20,z-98],[ax-22,z-62],[ax-32,z-16]];
         const th0=ax+196+o, tick=seq(50,i=>{ const a=(i*7.2+a0)*RAD, y=cos(a)*27, zz=z+sin(a)*27; return y+zz-z>-4?line([[th0,y,zz],[th0+(i%5?8:15),y,zz]],"#24304a",i%5?1.1:2):""; }).join(""), sl=seq(9,i=>line([[ax+180+i*10,14,z+13],[ax+180+i*10,14,z+(i%2?18:22)]],"#24304a",1.3)).join("");
         return {B:[X("frame",fr,-10,10,"acc"),Tb("anv",[ax-6,0,z],[ax,0,z],9,"rod"),Tb("spin",[sx,0,z],[ax+134,0,z],9,"rod"),S.ob===1?bx("ob",ax+.5,-34,z-26,tw-1,68,54,"white"):Tb("ob",[ax+tw/2,-40,z],[ax+tw/2,40,z],tw/2,S.ob?"iron":["#8a6a4c","#5b4230","#3d2c20"]),Tb("slv",[ax+176,0,z],[th0,0,z],19,"rod",sl),Tb("thm",[th0,0,z],[th0+84,0,z],27,"steel",tick),Tb("rat",[th0+84,0,z],[th0+104,0,z],14,"brass")],
           L:[pill("t",ax+tw/2,30,z+30,touch(S)?`${t[0]} ${f2(t[1])}mm`:t[0],touch(S)?"ok":"mute",-40),pill("g",th0+40,0,z+27,`눈금 ${Math.round(op(S)*100)}칸`,"sun",-34),pill("w",ax+60,10,z-98,"한 바퀴 0.5mm","mute",30)],V:[[-170,0,30],[260,0,30],[-120,0,230],[280,0,180]]}; }}
    ]};
})();

const HYDRO=(()=>{
  const GL=["rgba(210,226,240,.45)","rgba(170,196,218,.26)","rgba(120,150,178,.3)"], AIR=["#eef6fd","#d3e5f4","#b4cde2"], OIL=MAT.sun, rA=A=>6.2*Math.sqrt(A);
  // 유리 통 하나: 바닥 z0, 높이 H, 액체 높이 q(바닥부터). top이면 피스톤 막대가 거기까지 올라와요
  const jar=(id,x,y,z0,r,H,q,o={})=>{ const t=z0+4+q, top=o.top??t+30; let s=cyl(x,y,z0,r+3,4,MAT.steel)+(q>.5?cyl(x,y,z0+4,r,q,o.m||OIL):""); if(o.in) s+=o.in; s+=cyl(x,y,t,r,9,MAT.steel); s+=cyl(x,y,t+9,Math.max(3.5,r*.24),Math.max(2,top-t-9),MO.rod); s+=cyl(x,y,z0+4,r+2,H,GL); if(o.cap!==0) s+=cyl(x,y,top,o.cap||Math.max(10,r*.7),5,MAT.steel); return G(id,[x-r-3,x+r+3,y-r-3,y+r+3,z0,Math.max(z0+H,top+5)],s); };
  const pipe=(id,a,b,r=7,m=OIL)=>Tb(id,a,b,r,m);
  const gauge=(id,x,y,z,v,st)=>{ const a=(225-270*clamp(v,0,1))*RAD, r=27; return X(id,ringP(x,z,r,30),y,y+9,"steel",face(x,z,r*.86,y+9,"#fff","")+seq(7,i=>{ const t=(225-i*45)*RAD; return line([[x+cos(t)*r*.66,y+9,z+sin(t)*r*.66],[x+cos(t)*r*.8,y+9,z+sin(t)*r*.8]],"#35445f",1.8); }).join("")+line([[x,y+9,z],[x+cos(a)*r*.68,y+9,z+sin(a)*r*.68]],st||"var(--bad)",3)+face(x,z,r*.12,y+9,"#24304a","")); };
  /* 5 굴착기 */
  const JN=["큰 팔","작은 팔","삽"], VK=["당기기","멈춤","밀기"];
  /* 6 공기: 넓이 10cm² */
  const airH=w=>1.033/(1.033+w/10);
  /* 7 브레이크: 관에 든 기름 50mL, 페달이 밀어낼 수 있는 양 6mL, 필요한 압력 40 */
  const needV=a=>2+50*a/100*(1-1/41), pMax=a=>needV(a)<=6?40:1/(1-4/(50*a/100))-1, depth=a=>Math.min(1,needV(a)/6);
  /* 8 새기: 5톤, 넓이 50cm², 압력 약 100기압 */
  const HO=[0,.5,1,2], leak=d=>.6*Math.PI/4*(d/1000)**2*Math.sqrt(2*9.8e6/870)*1e6; // mL/초
  return {id:"hydro",title:"기름으로 미는 힘",sub:"가느다란 호스 속 기름이 몇 톤짜리 팔을 움직여요.",legend:KGF,key:"유압 파스칼의 원리 압력 실린더 밸브 공압 굴착기 유압 잭 브레이크",
    init:()=>({step:0,f:8,A:50,s:10,ph:0,st:0,jt:0,v:1,j0:45,j1:50,j2:45,wt:20,air:4,pr:1,ho:2,cv:0,tm:0}),
    enter:S=>{ S.ph=S.st=S.tm=0; S.v=1; S.pr=1; }, changed:(S,k)=>{ if(k==="ho"||k==="cv") S.tm=0; if(k==="v"||k==="jt"){ if(k==="jt") S.v=1; stop(); if(S.v!==1){ if(calm.matches) S["j"+S.jt]=S.v?100:0; else play("dig",16); } } snap(); },
    acts:{pump:(S,dt)=>{ if(S.st+S.ph>=20){ S.st=0; S.ph=0; } S.ph+=dt*1.1; if(S.ph>=1){ S.ph=0; S.st++; } return S.st<20; },down:S=>{ S.st=0; S.ph=0; },
      dig:(S,dt)=>{ const k="j"+S.jt; S[k]=clamp(S[k]+(S.v-1)*dt*38,0,100); return S.v!==1&&S[k]>0&&S[k]<100; },brake:(S,dt)=>{ S.pr=Math.min(1,(S.pr>=1?0:S.pr)+dt*1.1); return S.pr<1; },
      flow:(S,dt)=>{ if(S.tm>=30) S.tm=0; S.tm=Math.min(30,S.tm+dt*5); return S.tm<30; }},
    goals:[["갇힌 액체는 어디나 같은 압력",0],["작은 통으로 큰 힘 내기",1],["넓은 쪽은 조금만 움직여요",2],["여러 번 펌프질하는 잭",3],["밸브로 굴착기 움직이기",4],["공기는 눌리고 기름은 안 눌려요",5],["공기가 섞이면 생기는 일",6],["기름이 새면 생기는 일",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["누르는 힘",S.f+"kg",0],["1cm²마다",f1(S.f/2)+"kg",1]]; if(s===1) return [["손 힘","10kg",0],["압력","1cm²에 2kg",0],["큰 통이 미는 힘",num(2*S.A)+"kg",1]]; if(s===2) return [["작은 통",S.s+"cm",0],["큰 통",f1(S.s/10)+"cm",1]]; if(s===3) return [["펌프질",S.st+"번",0],["올라간 높이",f1((S.st+(S.ph>.5?(S.ph-.5)*2:0))*.25)+"cm",1]]; if(s===4) return [["움직일 곳",JN[S.jt],0],["밸브",VK[S.v],1]]; if(s===5) return [["올린 무게",S.wt+"kg",0],["기름","그대로",0],["공기",Math.round(airH(S.wt)*100)+"%로",1]]; if(s===6) return [["섞인 공기",S.air+"%",0],["페달 깊이",Math.round(depth(S.air)*100)+"%",1],["멈추는 힘",Math.round(pMax(S.air)/40*100)+"%",1]]; const q=leak(HO[S.ho]); return [["새는 양",q?f1(q*.06)+"L/분":"없음",0],["내려온 높이",f1(fall(S))+"cm",1]]; },
    steps:[
      {n:"갇힌 기름",k:"직접 해보기",h:"한 곳을 누르면 모든 곳이 눌려요",legend:"높이 차이로 생기는 작은 압력은 뺐어요.",
       b:`<p>꽉 막힌 통 속 기름을 눌러요. 눌린 힘은 줄지 않고 <b>모든 방향, 모든 곳</b>으로 똑같이 퍼져요. 가까운 곳도 먼 곳도 같아요.</p>`,
       c:S=>ctl(range("위에서 누르는 힘","f",S.f,0,20,1,S.f+"kg","살살","힘껏"))+`<p>누르는 곳의 넓이가 2cm²라서 1cm²마다 <b>${f1(S.f/2)}kg</b>씩 눌려요. 세 바늘이 ${S.f?"똑같은 곳을 가리켜요.":"모두 0이에요."}</p>`,
       r:`넓이 1cm²에 걸리는 힘을 압력이라고 해요. 이 법칙은 17세기 과학자 파스칼의 이름을 따서 파스칼의 원리라고 불러요.`,
       scene:S=>{ const v=S.f/20, q=66-S.f*.35, x=-190, g=[[-70,70],[60,165],[190,70]];
         return {B:[pipe("p0",[x+16,0,14],[190,0,14],8),jar("j",x,0,0,18,92,q,{top:120-S.f*.35,cap:17}),...g.flatMap(([a,z],i)=>[pipe("v"+i,[a,0,22],[a,0,z-20],6),gauge("g"+i,a,-4,z,v)])],
           L:[pill("f",x,0,126,`${S.f}kg`,"sun",-24-S.f*1.6-14),pill("t1",60,5,192,`세 곳 모두 ${f1(S.f/2)}kg/cm²`,S.f?"":"mute",-22)],W:S.f?[arr([x,0,146+S.f*1.6],[x,0,130])]:[],V:[[-230,0,0],[230,0,0],[-190,0,190],[60,0,200]]}; }},
      {n:"작은 통, 큰 통",k:"직접 해보기",h:"10kg으로 200kg 떠받치기",
       b:`<p>작은 통의 넓이는 <b>5cm²</b>예요. 10kg으로 누르면 1cm²마다 2kg씩 밀어요. 이 압력이 큰 통에도 똑같이 전해져요.</p>`,
       c:S=>ctl(range("큰 통의 넓이","A",S.A,5,100,5,S.A+"cm²","5cm²","100cm²"))+`<p>2kg × ${S.A}cm² = <b>${num(2*S.A)}kg</b>을 떠받쳐요. ${S.A===5?"넓이가 같으면 힘도 그대로예요. 더 넓혀 보세요.":`넓이가 ${S.A/5}배라서 힘도 ${S.A/5}배예요.`}</p>`,
       r:`지레는 길이로, 유압은 넓이로 힘을 키워요. 호스만 이으면 되니 멀리 떨어진 곳이나 구부러진 곳에도 힘을 보낼 수 있어요.`,
       scene:S=>{ const R=rA(S.A), x=-160, X2=70+R*.4, h=24+Math.sqrt(S.A)*4.6; return {B:[pipe("p",[x+14,0,13],[X2-R,0,13],7),jar("a",x,0,0,rA(5),110,62,{top:128,cap:16}),jar("b",X2,0,0,R,92,62,{top:92,cap:R*.8}),part("weightO","w",X2,0,{z:97,w:h*1.2,d:h,h,text:2*S.A+"kg",fs:clamp(h*.27,9,18)})],
         L:[pill("f",x,0,134,"손 10kg","sun",-58),pill("a",x,0,0,"5cm²","mute",40),pill("b",X2,0,0,`${S.A}cm²`,"",R*.8+26)],W:[arr([x,0,174],[x,0,138])],V:[[-200,0,0],[190,0,0],[-160,0,200],[110,0,210],[110,60,0]]}; }},
      {n:"내주는 거리",k:"직접 해보기",h:"큰 통은 아주 조금만 올라가요",
       b:`<p>큰 통이 작은 통보다 10배 넓어요. 작은 통에서 밀려난 기름이 <b>넓게 퍼지면</b> 높이는 얼마나 될까요?</p>`,
       c:S=>ctl(range("작은 통 누르기","s",S.s,0,30,2,S.s+"cm","그대로","30cm"))+`<p>밀려난 기름은 5 × ${S.s} = <b>${5*S.s}cm³</b>. 넓은 쪽에서는 ${5*S.s} ÷ 50 = <b>${f1(S.s/10)}cm</b>만 올라가요.</p>`,
       r:`힘이 10배가 된 대신 거리는 10분의 1이 됐어요. 지레, 도르래, 비탈과 똑같은 규칙이에요.`,
       scene:S=>{ const x=-150, X2=90, k=3.9, R=rA(50)*1.15, q1=124-S.s*k, q2=26+S.s/10*k*1.0;
         return {B:[pipe("p",[x+18,0,13],[X2-R,0,13],7),jar("a",x,0,0,rA(5)*1.15,140,q1,{top:q1+44,cap:16}),jar("b",X2,0,0,R,92,q2,{top:q2+36,cap:R*.8}),part("weightO","w",X2,0,{z:q2+41,w:62,d:50,h:54,text:"100kg",fs:16})],
           L:[pill("a",x-30,0,q1+44,`${S.s}cm 아래로`,"sun",-30),pill("b",X2+R+34,0,q2+24,`${f1(S.s/10)}cm 위로`,"ok",0),pill("v",-40,0,13,`옮겨 간 기름 ${5*S.s}cm³`,"mute",42)],W:S.s?[arr([x-30,16,168],[x-30,16,168-S.s*k])]:[],V:[[-210,0,0],[190,0,0],[-150,0,220],[90,0,170]]}; }},
      {n:"펌프질",k:"직접 해보기",h:"조금씩, 여러 번 올려요",legend:"짐 1톤, 작은 통 1cm², 큰 통 20cm², 손잡이는 5배 지레로 계산했어요.",
       b:`<p>정비소의 <b>유압 잭</b>은 작은 통을 여러 번 눌러요. 한쪽으로만 열리는 <b>밸브</b> 두 개가 기름이 되돌아오지 못하게 막아요.</p>`,
       c:S=>ctl(playBtn("pump","손잡이 펌프질",16)+act("down","내림 밸브 열기",1))+`<p>${S.st||S.ph?S.ph<.5?"손잡이를 올리면 저장통에서 기름을 <b>빨아들여요.</b>":"손잡이를 누르면 큰 통으로 기름을 <b>밀어내요.</b>":"1톤을 10kg 힘으로 들어요. 펌프질을 시작해 보세요."} 한 번에 0.25cm씩 올라가요.</p>`,
       r:`내림 밸브를 살짝 열면 기름이 저장통으로 돌아가면서 짐이 천천히 내려와요.`,
       scene:S=>{ const up=S.ph<.5, u=up?S.ph*2:2-S.ph*2, big=(S.st+(up?0:(S.ph-.5)*2))*2.6, px=-40, pv=[px-32,128], T=-8+u*34, h=pol(pv,160,T), pt=pol(pv,32,T), q=14+u*18, X2=140, run=S.st||S.ph, ck=(id,x,on)=>X(id,ringP(x,14,15,18),9,17,on?"green":"bad",ico(on?"play":"x","F",x,17,14,17,"#fff",3));
         return {B:[jar("res",-190,0,0,38,64,30-Math.min(14,big*.25),{top:36,cap:0}),pipe("p1",[-150,0,14],[px-14,0,14],7),pipe("p2",[px+14,0,14],[X2-44,0,14],7),ck("c1",-100,run&&up),ck("c2",44,run&&!up),jar("pm",px,0,0,13,66,q,{top:Math.max(q+18,pt[1]-6),cap:0}),X("post",[[pv[0]-7,0],[pv[0]+7,0],[pv[0]+5,pv[1]+6],[pv[0]-5,pv[1]+6]],-28,-20,"iron"),X("lev",cap(pv,h,12,16),-18,-10,"acc",dot(pv,-10,4)+dot(pt,-10,4)),jar("big",X2,0,0,40,92,20+big,{top:58+big,cap:32}),part("weightO","w",X2,0,{z:63+big,w:78,d:58,h:62,text:"1톤",fs:22})],
           L:[pill("h",h[0],0,h[1],"손 10kg","sun",up?26:-34),pill("r",-190,0,0,"저장통","mute",46),pill("c1",-100,17,14,"들이는 밸브",run&&up?"ok":"mute",68),pill("c2",44,17,14,"보내는 밸브",run&&!up?"ok":"mute",44)],W:run?[arr([h[0],0,h[1]+(up?-4:34)],[h[0],0,h[1]+(up?24:12)])]:[],V:[[-235,0,0],[195,0,0],[-90,0,240],[140,0,190],[-190,50,0]]}; }},
      {n:"굴착기",k:"직접 해보기",h:"밸브 하나로 팔을 밀고 당겨요",legend:"아래 투명한 통은 고른 팔의 유압 통 속을 크게 그린 거예요.",
       b:`<p>통의 <b>어느 쪽</b>에 기름을 넣느냐로 막대가 나오거나 들어가요. 반대쪽 기름은 저장통으로 돌아가요.</p>`,
       c:S=>ctl(picks("움직일 곳","jt",JN,S.jt)+picks("밸브","v",VK,S.v))+`<p>${S.v===1?"밸브를 닫으면 기름이 <b>갇혀서</b> 팔이 그 자리에 멈춰요.":S["j"+S.jt]>=100||S["j"+S.jt]<=0?"끝까지 움직였어요. 반대쪽도 해 보세요.":S.v?"기름이 뒤쪽으로 들어가 막대를 <b>밀어내요.</b>":"기름이 앞쪽으로 들어가 막대를 <b>당겨요.</b>"}</p>`,
       r:`땅을 팔 때는 세 통을 함께 써요. 엔진은 펌프만 돌리고, 운전사는 밸브만 여닫아요. 비행기의 바퀴와 날개판도 유압으로 많이 움직여요.`,
       scene:S=>{ const O=[-92,96], A=14+S.j0*.5, B1=pol(O,176,A), L2=A-150+S.j1*.95, at2=d=>pol(B1,d,L2), B2=at2(118), L3=L2-70+S.j2*1.1, k=pol(O,84,A), k2=[k[0]-sin(A*RAD)*17,k[1]+cos(A*RAD)*17], tail=at2(-30), Q=at2(24), q2=[Q[0]-sin(L2*RAD)*17,Q[1]+cos(L2*RAD)*17], sc=[[0,0],[30,16],[62,10],[70,-10],[52,-40],[18,-44],[-4,-26]].map(([a,b])=>[B2[0]+cos(L3*RAD)*a-sin(L3*RAD)*b,B2[1]+sin(L3*RAD)*a+cos(L3*RAD)*b]), link=sc[1], cyl2=(id,p,q,y,on)=>{ const m=[p[0]+(q[0]-p[0])*.55,p[1]+(q[1]-p[1])*.55]; return [Tb(id+"r",[...[m[0],y,m[1]]],[q[0],y,q[1]],4,"rod"),Tb(id+"c",[p[0],y,p[1]],[m[0],y,m[1]],8,on?"sun":"iron")]; };
         const v=S["j"+S.jt]/100, x0=-140, W2=190, y=150, zz=20, pxs=x0+16+v*(W2-46), on=S.v!==1, HI=["#ffe0a0","#efb040","#c98a22"], LO=["#e3ebf3","#bccbda","#9db0c3"];
         return {B:[bx("tr",-216,-52,0,140,104,30,"rubber"),bx("bd",-208,-44,30,126,88,34,"sun"),bx("cab",-150,4,64,50,40,58,"sun",onF(-144,72,38,42,44,"#cfe4f5","")+onR(8,72,32,42,-100,"#b7d3ea","")),bx("eng",-206,-40,64,50,76,26,"sun"),
             X("boom",[pol(O,0,A),...[[60,15],[96,20],[150,10]].map(([d,h])=>{ const p=pol(O,d,A); return [p[0]-sin(A*RAD)*h,p[1]+cos(A*RAD)*h]; }),B1,...[[150,-8],[90,2],[50,-6]].map(([d,h])=>{ const p=pol(O,d,A); return [p[0]-sin(A*RAD)*h,p[1]+cos(A*RAD)*h]; })],-34,-16,"sun",dot(O,-16,5)+dot(B1,-16,5)),
             X("arm",cap(tail,B2,17,13),-14,0,"sun",dot(B2,0,4)),X("bk",sc,-22,8,"iron"),...cyl2("y0",[-80,70],pol(O,70,A),-8,S.jt===0),...cyl2("y1",k2,tail,-7,S.jt===1),...cyl2("y2",q2,link,14,S.jt===2),
             G("cut",[x0-4,x0+W2+4,y-30,y+30,-10,50],tube([x0+4,y,zz],[pxs,y,zz],22,S.v===2?HI:LO)+tube([pxs+12,y,zz],[x0+W2-4,y,zz],22,S.v===0?HI:LO)+tube([pxs,y,zz],[pxs+12,y,zz],23,MAT.steel)+tube([x0,y,zz],[x0+W2,y,zz],26,GL)),Tb("cr",[x0+W2+5,y,zz],[x0+W2+20+v*130,y,zz],7,"rod")],
           L:[pill("i",x0+30,y+26,0,S.v===2?"들어가요":S.v===0?"나가요":"갇혔어요",S.v===2?"sun":"mute",34),pill("o",x0+W2-30,y+26,0,S.v===0?"들어가요":S.v===2?"나가요":"갇혔어요",S.v===0?"sun":"mute",34),pill("j",...((p=>[p[0],0,p[1]])([pol(O,120,A),at2(60),sc[3]][S.jt])),JN[S.jt],"",[-52,0,34][S.jt])],
           W:on?[arr([x0+30,y,S.v===2?92:50],[x0+30,y,S.v===2?52:92],S.v===2?"sun":"mute"),arr([x0+W2-24,y,S.v===0?92:50],[x0+W2-24,y,S.v===0?52:92],S.v===0?"sun":"mute")]:[],V:[[-220,0,0],[190,150,0],[-60,0,290],[220,0,230],[-140,190,0]]}; }},
      {n:"공기를 쓰면",k:"직접 해보기",h:"공기는 용수철처럼 눌려요",legend:"넓이 10cm²인 통, 온도가 그대로라고 보고 계산했어요.",
       b:`<p>왼쪽 통에는 <b>기름</b>, 오른쪽 통에는 <b>공기</b>를 가뒀어요. 똑같은 무게를 올려 보세요.</p>`,
       c:S=>ctl(range("올리는 무게","wt",S.wt,0,60,5,S.wt+"kg","없음","무겁게"))+`<p>${S.wt?`공기는 처음 부피의 <b>${Math.round(airH(S.wt)*100)}%</b>로 줄었어요. 기름은 눈에 띄게 줄지 않아요.`:"아직은 둘의 높이가 같아요."}</p>`,
       r:`버스 문은 공기로 움직이는 것이 많아요. 사람이 끼어도 푹신하게 밀려요. 새어도 공기라서 깨끗해요. 큰 힘이 필요하면 기름을 써요.`,
       scene:S=>{ const R=40, q=116, qa=q*airH(S.wt), dots=seq(16,i=>{ const [a,b]=P(120+cos(i*2.4)*R*.62*Math.sqrt((i+.5)/16)*1.2,sin(i*2.4)*R*.62,6+qa*((i*7%16)+.5)/16); return `<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.4" style="fill:#4f86b8"/>`; }).join(""), h=20+S.wt*.8, w=(id,x,z)=>S.wt?[part("weightO",id,x,0,{z,w:52+S.wt*.3,d:46,h,text:S.wt+"kg",fs:clamp(h*.4,9,18)})]:[];
         return {B:[jar("a",-120,0,0,R,150,q,{top:q+40,cap:30}),...w("wa",-120,q+45),jar("b",120,0,0,R,150,qa,{top:qa+40,cap:30,m:AIR,in:dots}),...w("wb",120,qa+45)],L:[pill("a",-120,0,0,"기름","sun",48),pill("b",120,0,0,"공기","",48),pill("d",120+R,0,qa,`${Math.round(airH(S.wt)*100)}%`,S.wt?"bad":"mute",0)],W:[{p:[[62,0,q+4],[178,0,q+4]],tone:"mute"}],V:[[-170,0,0],[185,0,0],[-120,0,270],[120,0,240]]}; }},
      {n:"공기 방울",k:"직접 해보기",h:"브레이크가 물렁해졌어요",legend:"관에 든 기름 50mL, 페달이 밀 수 있는 양 6mL로 정한 예시 계산이에요.",
       b:`<p>브레이크도 기름으로 밀어요. 기름에 공기 방울이 섞이면 페달을 밟아도 <b>방울부터 눌리느라</b> 힘이 늦게 전해져요.</p>`,
       c:S=>ctl(range("섞인 공기","air",S.air,0,12,1,S.air+"%","없음","많음")+GAP+playBtn("brake","페달 밟기",16))+`<p>${S.air===0?"조금만 밟아도 단단하게 멈춰요.":needV(S.air)<=6?`페달이 <b>${Math.round(depth(S.air)*100)}%</b>까지 쑥 들어간 뒤에야 제대로 멈춰요.`:`페달이 <b>바닥에 닿아도</b> 힘이 ${Math.round(pMax(S.air)/40*100)}%뿐이에요. 아주 위험해요.`}</p>`,
       r:`페달이 물렁하거나 바닥까지 들어가면 바로 정비소로 가요. 기름을 흘려보내며 공기를 빼는 일을 ‘에어 빼기’라고 해요.`,
       scene:S=>{ const u=S.pr*depth(S.air), F=S.pr*pMax(S.air)/40, pv=[-196,236], T=-90+16-u*32, pad=pol(pv,170,T), pu=pol(pv,92,T), mz=pol(pv,92,-90)[1], mx=-120, stroke=(pu[0]-pv[0])*-1, pis=mx+16+u*44, end=-24, q=0;
         const path=[[end,0,mz],[30,0,mz],[30,0,60],[112,0,60]], big=1/(1+S.pr*pMax(S.air)*.12), bub=seq(S.air,i=>{ const t=(i+.5)/S.air*3.2, p=t<1?[end+t*54,mz]:t<2?[30,mz-(t-1)*(mz-60)]:[30+(t-2)*68,60]; const [a,b]=P(p[0],6,p[1]); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(2.2+5*big).toFixed(1)}" style="fill:#fff;stroke-width:1.2"/>`; }).join("");
         const cl=6*(1-F)+1;
         return {B:[X("lev",cap(pv,pad,11),-6,4,"iron",dot(pv,4,5)),X("pad",turn([[pad[0]-14,pad[1]-6],[pad[0]+16,pad[1]-6],[pad[0]+16,pad[1]+3],[pad[0]-14,pad[1]+3]],pad,T+90-20),-20,20,"acc"),bx("wall",-150,-50,60,10,100,190,"steel"),
             G("ms",[mx,end,-24,24,mz-24,mz+24],tube([pis+10,0,mz],[end-2,0,mz],17,OIL)+tube([pis,0,mz],[pis+10,0,mz],18,MAT.steel)+tube([mx,0,mz],[end,0,mz],20,GL)),
             G("hose",[end,112,-9,9,52,mz+9],cord(path,0,"#efb040",12).replace(/<polyline[^>]*dasharray[^>]*>/,"")+bub,{tone:"art ghost"}),
             Tb("disc",[150,0,92],[162,0,92],74,"iron"),G("cal",[104,146-cl,-22,22,40,84],tube([112,0,62],[146-cl,0,62],17,OIL)+tube([134-cl,0,62],[146-cl,0,62],20,MO.brass)),bx("c2",166,-24,40,16,48,44,"acc"),bx("c3",112,-24,84,70,48,16,"acc")].concat([Tb("rodp",[pu[0]+6,0,mz],[pis,0,mz],5,"rod")]),
           L:[pill("p",pad[0],20,pad[1],`페달 ${Math.round(u*100)}%`,u>.99?"bad":"sun",40),pill("b",24,9,60,S.air?`공기 ${S.air}%`:"기름만 가득",S.air?"bad":"ok",38),pill("d",156,0,166,`멈추는 힘 ${Math.round(F*100)}%`,F>.95?"ok":S.pr<1?"mute":"bad",-30)],V:[[-235,0,40],[240,0,20],[-196,0,250],[160,0,190]]}; }},
      {n:"기름이 새면",k:"직접 해보기",h:"바늘구멍 하나로 짐이 내려와요",legend:"짐 5톤, 넓이 50cm², 압력 약 100기압으로 계산했어요.",
       b:`<p>5톤을 든 채 호스에 구멍이 났어요. 압력이 세서 작은 구멍으로도 기름이 <b>총알처럼</b> 뿜어 나와요.</p>`,
       c:S=>ctl(picks("구멍 지름","ho",["없음","0.5mm","1mm","2mm"],S.ho)+picks("통 입구의 안전 밸브","cv",["없음","있음"],S.cv)+GAP+playBtn("flow","30초 지켜보기",16))+`<p>${!S.ho?"새지 않으면 그대로 버텨요.":S.cv?"호스가 터져도 통 입구가 닫혀서 <b>짐은 멈춰 있어요.</b>":`1분에 ${f1(leak(HO[S.ho])*.06)}L씩 새서, 30초면 <b>${f1(fallAt(S,30))}cm</b> 내려와요.`}</p>`,
       r:`뿜어 나오는 기름은 피부를 뚫을 만큼 세요. 새는 곳을 손으로 더듬어 찾으면 절대 안 돼요.`,
       scene:S=>{ const R=46, x=90, d=fall(S), q=20+(50-d)*1.9, bz=q+44, hs=[[x-R,0,16],[-40,0,16],[-90,0,16],[-90,0,60],[-190,0,60]], jet=S.ho&&(!S.cv||S.tm<.6), J=[-40,16], jl=60+S.ho*18; let sp="";
         if(jet) for(let i=0;i<5+S.ho*3;i++){ const t=(i*.37+S.tm*1.7)%1, a=i%5-2; const [u,v]=P(J[0]+a*7*t,14+t*jl*.7,J[1]+t*jl*1.1-t*t*30); sp+=`<circle class="n" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(3+S.ho*.7*(1-t)+1).toFixed(1)}" style="fill:#e9a93a"/>`; }
         return {B:[jar("big",x,0,0,R,124,q,{top:bz,cap:38}),part("weightO","w",x,0,{z:bz+5,w:92,d:66,h:70,text:"5톤",fs:26,m:d>1?"bad":"navy"}),G("hose",[-190,x-R,-9,9,7,69],line(hs,"var(--line-art,#1d2736)",15)+line(hs,"#3b414a",11.5)+line(hs,"rgba(255,255,255,.25)",3),{tone:"art ghost"}),bx("pmp",-240,-34,30,54,68,58,"acc",ico("gear","F",-213,34,60,36,"#fff",2)),...(S.cv?[bx("cv",x-R-24,-16,2,22,32,30,S.ho?"green":"steel")]:[]),...(S.ho?[X("hole",ringP(-40,16,2+S.ho*1.3,14),9,11,"bad")]:[]),...(sp?[G("jet",[-70,-10,12,20+jl*.7,10,20+jl],sp,{tone:"art ghost"})]:[])],
           L:[pill("d",x+R,0,bz,`${f1(d)}cm 내려옴`,d>.05?"bad":"ok",30),pill("p",-213,34,30,"펌프","mute",34),...(S.ho?[pill("h",-40,14,16,"구멍","bad",48)]:[]),...(S.cv?[pill("c",x-R-14,16,2,S.ho?"안전 밸브 닫힘":"안전 밸브","ok",78)]:[])],V:[[-250,0,0],[180,0,0],[90,0,265],[-190,0,130],[60,80,0]]}; }}
    ]};
  function fallAt(S,t){ return S.cv?0:Math.min(50,leak(HO[S.ho])*t/50); }
  function fall(S){ return fallAt(S,S.tm); }
})();

const BEARING=(()=>{
  const RP=74, RB=15, NB=9, CG=.5*(1-RB/RP);                       // 공이 도는 길의 반지름, 공 반지름, 공 수, 공이 따라 도는 비율
  // 앞에서 본 볼 베어링. a: 안쪽 고리가 돈 바퀴 수
  function bearing(id,x,z,k,a,o={}){
    const y=0, sp=(r,t)=>pol([x,z],r*k,t*360), hole=o.hole??30;
    let s=ext(ringP(x,z,112*k,44),y-16*k,y+14*k,MAT.steel)+face(x,z,91*k,y+14*k,"#39434f","")+`<g>${face(x,z,RP*k,y+14*k,"none",'style="fill:none;stroke:#c9973f;stroke-width:5"')}</g>`;
    if(o.bad===1){ const p=sp(94,.72); s+=face(...p,7*k,y+14*k,"var(--bad)",""); }
    const bs=seq(NB,i=>[...sp(RP,-(a*CG+i/NB)),i]).sort((p,q)=>p[0]+p[1]-q[0]-q[1]); for(const [bx1,bz,i] of bs) s+=ball(bx1,y+12*k,bz,RB*k,i===0?MO.brass:["#ffffff","#c9d3de","#99a6b4"]);
    s+=ext(ringP(x,z,57*k,34),y+4*k,y+16*k,MAT.steel); if(o.bad===2){ const p=sp(54,-a+.1); s+=face(...p,7*k,y+16*k,"var(--bad)",""); }
    s+=ext(ringP(x,z,hole*k,28),y+16*k,y+26*k,MO.iron); const m=sp(hole*.62,-a), n=sp(48,-a); s+=face(...m,5*k,y+26*k,"var(--sun)","")+face(...n,5*k,y+16*k,"var(--sun)",""); return G(id,[x-112*k,x+112*k,y-16*k,y+26*k,z-112*k,z+112*k],s);
  }
  /* 2 멈춘 마찰 25kg, 미끄러지는 마찰 17.5kg */
  const fric=S=>S.mv?17.5:S.f;
  /* 3 200kg 돌을 옮기는 세 방법 */
  const WAY=[["그냥 끌기",100,"바닥과 돌이 온통 맞닿아 비벼져요."],["통나무",6,"통나무가 구르니 비벼지지 않아요. 그런데 통나무는 돌의 <b>절반</b>만 가서, 뒤에 남은 것을 자꾸 앞으로 옮겨야 해요."],["바퀴",2,"통나무를 축에 달아 돌과 함께 가게 했어요. 이제 옮겨 놓을 필요가 없어요."]];
  /* 5 수명: 볼 1,400kg, 롤러 2,900kg */
  const life=(c,e,p)=>(c/p)**e*1e6/(1500*60), hrs=h=>h>=1e5?"10만 시간 넘게":h>=1e4?`약 ${f1(h/1e4)}만 시간`:`약 ${num(Math.round(h/10)*10)}시간`;
  /* 6 기름막: 거친 정도의 몇 배 두께로 떠 있나 */
  const film=S=>.018*(S.rpm*(S.oil?3:1))**.7, mu=S=>.12*Math.exp(-((film(S)/1.1)**1.5))+.0012+9e-7*S.rpm*(S.oil?3:1);
  /* 7 굴러가기 */
  const RUN=[["나무 상자",.4],["자동차",.012],["자전거",.005],["기차",.002]], v0=S=>S.v/3.6, stopT=(S,m)=>v0(S)/(m*9.8), far=(S,m)=>v0(S)**2/(2*m*9.8), going=(S,m)=>{ const t=Math.min(S.t,stopT(S,m)); return v0(S)*t-m*9.8*t*t/2; };
  /* 8 소리: 공이 흠집을 지나는 횟수 */
  const hits=S=>S.bad?S.r8/60*NB/2*(1+(S.bad===1?-1:1)*RB/RP):0;
  const wave=memo((bad,r8)=>{ const r=rng(7), f=hits({bad,r8}), T=.25; return seq(170,i=>{ const t=i/169*T; let v=(r()-.5)*.1; if(f) for(let k=0;k<f*T+1;k++){ const d=t-(k+.4)/f; if(d>=0&&d<.03) v+=Math.exp(-d*170)*sin(d*2*Math.PI*160+1.2)*.62*(bad===2?.55+.45*cos((k/f)*r8/60*2*Math.PI):1); } return .5+v; }); });
  const spin=(S,dt)=>{ S.a+=dt*(S.step===7?S.r8/1500:S.step===5?Math.max(.05,S.rpm/2200):.45); };
  return {id:"bearing",title:"마찰과 베어링",sub:"비비지 말고 굴리면, 무거운 것도 가볍게 돌아요.",legend:KGF,key:"정지 마찰 운동 마찰 구름 마찰 볼 베어링 롤러 윤활 유막 수명 진동",
    init:()=>({step:0,m:30,f:10,mv:0,mx:0,way:1,go:40,a:0,P:300,rpm:0,oil:0,v:18,t:0,bad:1,r8:900}),
    enter:S=>{ stop(); S.t=0; S.mv=0; S.f=10; S.mx=0; }, changed:(S,k)=>{ snap(); if(k==="f"){ if(S.f>25) S.mv=1; else if(S.f<17.5) S.mv=0; if(S.mv) glide(S,{mx:20+(S.f-17.5)*4}); } if(k==="v") S.t=0; },
    acts:{glide:gliding,spin,run:(S,dt)=>{ const T=stopT(S,.002); if(S.t>=T) S.t=0; S.t=Math.min(T,S.t+dt*T/7); return S.t<T; }},
    goals:[["고마운 마찰, 미운 마찰",0],["움직이기 시작할 때가 제일 힘들어요",1],["미끄러짐을 굴림으로",2],["볼 베어링 속",3],["볼과 롤러 고르기",4],["기름이 축을 띄워요",5],["얼마나 멀리 굴러갈까",6],["소리로 고장 알아채기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["마찰의 세기",f2(S.m/100),0],["두 곳에 걸리는 힘",f1(.6*S.m)+"kg",1]]; if(s===1) return [["당기는 힘",S.f+"kg",0],["마찰력",f1(fric(S))+"kg",1]]; if(s===2) return [["돌","200kg",0],["미는 힘","약 "+WAY[S.way][1]+"kg",1]]; if(s===3) return [["축",f1(S.a)+"바퀴",0],["공들",f1(S.a*CG)+"바퀴",1]]; if(s===4) return [["볼",hrs(life(1400,3,S.P)),0],["롤러",hrs(life(2900,10/3,S.P)),1]]; if(s===5) return [["마찰 계수",mu(S).toFixed(3),1],["기름막",film(S)>=3?"완전히 뜸":film(S)>=1?"조금 닿음":"쇠끼리 닿음",1]]; if(s===6) return [["처음 속도","시속 "+S.v+"km",0],["지난 시간",Math.round(S.t)+"초",0],["기차",num(going(S,.002))+"m",1]]; return [["축",`1분에 ${num(S.r8)}번`,0],["탁탁 소리",S.bad?`1초에 ${num(hits(S))}번`:"없음",1]]; },
    steps:[
      {n:"두 얼굴",k:"직접 해보기",h:"고맙기도 하고 밉기도 한 마찰",
       b:`<p>맞닿은 두 면이 서로 미끄러지지 않으려고 버티는 힘이 <b>마찰</b>이에요. 60kg이 눌렀을 때 마찰을 바꿔 보세요.</p>`,
       c:S=>ctl(range("마찰의 세기(마찰 계수)","m",S.m,0,80,5,f2(S.m/100),"얼음처럼","고무처럼"))+`<p>${S.m<15?"발이 헛돌아 <b>걸을 수 없어요.</b> 하지만 바퀴의 축은 아주 잘 돌아요.":S.m<45?"걸을 만해요. 하지만 축에서는 벌써 힘이 새고 뜨거워져요.":"발은 땅을 꽉 디뎌요. 하지만 축은 <b>뻑뻑하고 금세 닳아요.</b>"}</p>`,
       r:`마찰 없이는 못도 매듭도 못 버텨요. 그래서 기계는 신발과 브레이크에서는 마찰을 키우고, 돌아가는 곳에서는 줄여요.`,
       scene:S=>{ const F=.6*S.m, w=S.m>=15, hot=S.m>=45, f=x=>8+F*3.2, T=w?0:32; const px=-190, foot=[px,8];
         return {B:[bx("flo",-250,-50,0,120,100,8,S.m<15?["#e8f6ff","#bfe0f2","#93c3dc"]:S.m<45?"steel":"rubber"),man2("me",px,0,8,86,w?"acc":"bad"),part("bar","b1",-66,0,{w:52,d:52,h:f(),m:w?"green":"bad"}),
           bx("st",66,-22,0,28,30,70,"steel"),part("wheelO","wh",80,28,{w:104,d:24,h:104,z:20,a:0}),Tb("ax",[80,44,72],[80,62,72],13,hot?"bad":"rod"),part("bar","b2",218,0,{w:52,d:52,h:f(),m:hot?"bad":F>8?"sun":"green"})],
           L:[pill("p",px,0,94,w?"걸을 수 있어요":"헛디뎌요",w?"ok":"bad",-22),{id:"b1",x:-66,y:0,z:0,dy:46,text:"발이 받는 힘",tone:"mute"},pill("w",80,62,72,hot?"뜨거워요":"축",hot?"bad":"mute",-78),{id:"b2",x:218,y:0,z:0,dy:46,text:"축에서 새는 힘",tone:"mute"}],W:w?[arr([px-40,54,10],[px-40+F*1.2+16,54,10])]:[],V:[[-250,0,0],[250,0,0],[-190,0,130],[218,0,175]]}; }},
      {n:"멈춘 마찰",k:"직접 해보기",h:"처음 움직일 때가 가장 힘들어요",legend:"50kg 상자에 나무 바닥쯤의 마찰(0.5와 0.35)을 넣어 계산했어요.",
       b:`<p>50kg 상자를 천천히 더 세게 당겨 보세요. 꼼짝 않다가 <b>어느 순간 툭</b> 미끄러져요. 그다음엔 힘을 조금 줄여도 돼요.</p>`,
       c:S=>ctl(range("당기는 힘","f",S.f,0,40,1,S.f+"kg","살살","힘껏"))+`<p>${S.mv?S.f<=25?`${S.f}kg인데도 <b>계속 미끄러져요.</b> 움직이는 동안은 마찰이 17.5kg뿐이에요.`:"25kg을 넘자 미끄러지기 시작했어요. 이제 힘을 20kg까지 줄여 보세요.":S.f?`당긴 만큼 바닥도 <b>똑같이 ${S.f}kg</b>으로 버텨요. 그래서 안 움직여요.`:"아무 힘도 없으니 마찰도 0이에요."}</p>`,
       r:`붙었다 미끄러지기를 빠르게 되풀이하면 끼익 소리가 나요. 문 경첩, 분필, 바이올린 활이 그래요.`,
       scene:S=>{ const x=-110+S.mx*.8, bw=250, X0=-150, Y=-120, gx=v=>X0+18+v*5.3, gz=v=>34+v*5.2, dp=S.mv?gx(Math.max(18,S.f)):gx(S.f), dz=gz(fric(S)), ln=S.f*.9;
         return {B:[G("board",[X0,X0+bw,Y-6,Y,14,198],cube(X0,Y-6,14,bw,6,184,MAT.white)+line([[gx(0),Y,gz(33)],[gx(0),Y,gz(0)],[gx(42),Y,gz(0)]],"#6d7986",2)+line([[gx(0),Y,gz(0)],[gx(25),Y,gz(25)],[gx(25.4),Y,gz(17.5)],[gx(41),Y,gz(17.5)]],"var(--acc)",4)+face(dp,dz,6,Y,"var(--sun)","")+word("마찰력","F",gx(7),Y,gz(30),15,"#35445f")+word("당기는 힘","F",gx(35),Y,gz(4),15,"#35445f")),
             bx("floor",-230,-52,-8,470,130,8,"wood"),part("pack","box",x,16,{w:92,d:74,h:70,text:"50kg",fs:20}),rope("rp",[[x+46,16,34],[x+92,16,34]],0,undefined,4),Tb("sc",[x+92,16,34],[x+138,16,34],10,"brass"),Tb("sc2",[x+138,16,34],[x+146+ln,16,34],4,"rod")],
           L:[pill("f",x+150+ln,16,34,`${S.f}kg`,"sun",-26),pill("m",x-30,53,0,S.mv?"미끄러져요":`마찰 ${f1(fric(S))}kg`,S.mv?"bad":"mute",34)],W:fric(S)?[arr([x-50,53,4],[x-54-fric(S)*1.5,53,4],"bad")]:[],V:[[-230,78,0],[240,78,0],[-150,-120,205],[240,16,60]]}; }},
      {n:"굴리기",k:"직접 해보기",h:"미끄러뜨리지 말고 굴려요",legend:"마찰은 흔한 어림값이에요. 돌이 가는 거리와 통나무의 자리는 실제로 계산했어요.",
       b:`<p>200kg짜리 돌을 옮겨요. 밑에 <b>둥근 것</b>을 깔면 비비는 대신 굴러가요. 세 가지 방법을 견줘 보세요.</p>`,
       c:S=>ctl(picks("옮기는 방법","way",WAY.map(w=>w[0]),S.way)+range("돌을 민 거리","go",S.go,0,120,4,S.go+"cm","0","120cm"))+`<p>${WAY[S.way][2]}</p>`,
       r:`구를 때도 닿는 곳이 살짝 찌그러졌다 펴져서 힘이 조금 들어요. 단단할수록 잘 굴러가요.`,
       scene:S=>{ const k=1.5, d=S.go*k, x=-170+d, r=16, B=[bx("floor",-250,-60,-8,520,120,8,"steel")], h=S.way===0?0:S.way===1?r*2:44, F=WAY[S.way][1], rk=[[-62,0],[62,0],[66,34],[52,62],[-40,66],[-66,40]].map(([a,b])=>[x+a,b+h]);
         if(S.way===1) seq(5,i=>{ const c=-224+i*54+d/2, a=-(d/2)/r; B.push(Tb("lg"+i,[c,-48,r],[c,48,r],r,"wood",seq(2,j=>face(c+cos(a+j*Math.PI)*r*.55,r+sin(a+j*Math.PI)*r*.55,2.6,48,"#7a5426","")).join("")+line([[c,48,r],[c+cos(a)*r*.9,48,r+sin(a)*r*.9]],"#7a5426",2))); });
         if(S.way===2){ B.push(bx("cart",x-68,-36,30,136,72,14,"wood")); [-42,42].forEach((q,i)=>B.push(part("wheelO","cw"+i,x+q,46,{w:44,d:14,h:44,a:-(d/21.5)/RAD}))); }
         B.push(X("stone",rk,-32,32,["#c9cfd6","#98a2ad","#76818d"],pg([[-30,18],[-10,14],[-8,34],[-28,36]].map(([a,b])=>[x+a,32,b+h]),"rgba(255,255,255,.18)",NOL)),man2("me",x-92,-4,0,90)); if(S.way===1) seq(5,i=>{ const c=-224+i*54+d/2; if(Math.abs(c-(x-92))<26) B.at(-1).y=-90; });
         return {B,L:[pill("s",x+44,0,h+66,`돌 ${S.go}cm`,"",-20),pill("f",x-112,0,90,`약 ${F}kg`,S.way?"sun":"bad",-28),...(S.way===1?[pill("l",-224+2*54+d/2,48,0,`통나무 ${S.go/2}cm`,"ok",34)]:[])],W:[arr([x-68-F*.5-16,40,h+30],[x-68,40,h+30],S.way?"sun":"bad")],V:[[-280,0,0],[270,60,0],[-200,0,170],[120,0,160]]}; }},
      {n:"볼 베어링 속",k:"직접 해보기",h:"공들이 축보다 천천히 돌아요",legend:"공 9개, 흔한 크기의 볼 베어링으로 계산했어요.",
       b:`<p>통나무를 둥글게 이어 붙인 게 <b>베어링</b>이에요. 바깥 고리는 멈춰 있고, 안쪽 고리가 축과 함께 돌며 공을 굴려요.</p>`,
       c:S=>ctl(playBtn("spin","축 돌리기",16)+GAP+range("손으로 돌리기","a",Math.min(5,S.a%5),0,5,.05,f1(S.a%5)+"바퀴","0","5바퀴"))+`<p>축이 1바퀴 돌 때 공들은 <b>0.4바퀴</b>만 따라 돌아요. 앞에서 본 통나무처럼 절반쯤 뒤처지는 거예요.</p>`,
       r:`공끼리 부딪히지 않게 사이를 띄워 주는 얇은 틀도 들어 있어요. 자전거, 선풍기, 청소기, 자동차 바퀴에 모두 쓰여요.`,
       scene:S=>{ const b=bearing("bg",0,140,1.12,S.a), t=(id,p,q,text,tone="mute")=>({w:{p:[q,p],over:1,tone:"mute"},l:pill(id,q[0],q[1],q[2],text,tone)}), y=20, a=[t("o",pol([0,140],115,150),[-190,y,250],"바깥 고리 (멈춤)")].map(o=>{ o.w.p[1]=[...pol([0,140],113,150)]; o.w.p[1]=[o.w.p[1][0],y,o.w.p[1][1]]; return o; })[0], ba=pol([0,140],RP*1.12,-S.a*CG*360), ii=pol([0,140],52,-60);
         return {B:[b],W:[a.w,mark([[170,y,40],[ii[0],y,ii[1]]])],L:[a.l,pill("i",170,y,40,"안쪽 고리 (축과 함께)","mute",0),pill("b",ba[0],20,ba[1],"공","sun",ba[1]>140?-34:34)],V:[[-210,0,40],[210,0,40],[0,0,290],[0,0,-10]]}; }},
      {n:"볼과 롤러",k:"직접 해보기",h:"점으로 닿을까, 선으로 닿을까",legend:"견디는 힘이 1,400kg인 볼, 2,900kg인 롤러를 1분에 1,500번 돌린 계산이에요.",
       b:`<p>공은 <b>점</b>으로, 원통 모양 롤러는 <b>선</b>으로 닿아요. 앞의 판에 눌린 자국이 보여요. 자국이 넓을수록 큰 무게를 나눠 견뎌요.</p>`,
       c:S=>ctl(range("받치는 무게","P",S.P,100,1000,50,num(S.P)+"kg","가볍게","무겁게"))+`<p>볼은 <b>${hrs(life(1400,3,S.P))}</b>, 롤러는 <b>${hrs(life(2900,10/3,S.P))}</b> 버텨요. 무게가 2배면 볼의 수명은 <b>8분의 1</b>이 돼요.</p>`,
       r:`수명은 열에 아홉이 버티는 시간이에요. 볼은 더 매끄럽게 돌고 옆으로 미는 힘도 받아서 선풍기에는 볼, 무거운 트럭 바퀴에는 롤러를 많이 써요.`,
       scene:S=>{ const q=S.P/1000, r=36, col=(x,id,kind)=>{ const a=6+20*Math.cbrt(q), w=3+13*Math.sqrt(q); return [bx(id+"b",x-62,-46,0,124,92,12,"steel"),kind?Tb(id+"r",[x,-40,12+r],[x,40,12+r],r,"rod"):G(id+"r",[x-r,x+r,-r,r,12,12+r*2],ball(x,0,12+r,r,["#fff","#c9d3de","#99a6b4"])),bx(id+"t",x-62,-46,12+r*2,124,92,12,"steel"),part("weightO",id+"w",x,0,{z:24+r*2,w:52+q*44,d:46+q*22,h:40+q*34,text:S.P+"",fs:18}),
           bx(id+"p",x-56,92,0,112,84,6,"white",kind?onT(x-w/2,100,w,68,6,"var(--bad)",""):disc(x,134,6,a/1.6,"var(--bad)"))]; };
         return {B:[...col(-120,"a",0),...col(120,"c",1)],L:[pill("a",-120,0,64+r*2+q*34,"볼","",-22),pill("c",120,0,64+r*2+q*34,"롤러","",-22),pill("pa",-120,134,0,hrs(life(1400,3,S.P)),"sun",78),pill("pc",120,134,0,hrs(life(2900,10/3,S.P)),"ok",78)],V:[[-190,0,0],[190,0,0],[-120,0,215],[120,190,0]]}; }},
      {n:"기름막",k:"직접 해보기",h:"빨리 돌면 축이 기름 위에 떠요",legend:"실제 경향을 본뜬 간단한 모형이에요. 틈은 크게 부풀려 그렸어요.",
       b:`<p>엔진 속에는 공 없이 <b>기름만</b> 채운 베어링이 많아요. 축이 돌면 기름을 끌고 들어가서, 그 기름이 축을 밀어 올려요.</p>`,
       c:S=>ctl(range("축이 도는 빠르기","rpm",S.rpm,0,3000,100,`1분에 ${num(S.rpm)}번`,"멈춤","3,000번")+picks("기름","oil",["묽은 기름","진한 기름"],S.oil))+`<p>${film(S)<1?"너무 느려서 <b>쇠끼리 닿아요.</b> 이때 가장 많이 닳아요.":film(S)<3?"반쯤 떴어요. 울퉁불퉁한 끝이 가끔 스쳐요.":S.oil&&S.rpm>1500?"완전히 떴어요. 하지만 끈적한 기름을 젓느라 힘이 더 들어요.":"완전히 떠서 쇠와 쇠가 <b>닿지 않아요.</b>"}</p>`,
       r:`엔진은 시동을 걸 때 특히 많이 닳아요. 그래서 기름 압력을 알리는 빨간 등이 켜지면 바로 시동을 꺼야 해요.`,
       scene:S=>{ const l=film(S), e=20*(1-l/(l+2.4)), t=-90+clamp(l*9,0,42), c=[0,150], q=pol(c,e,t), R=108, r=86, a=-S.a*360; return {B:[X("hs",[[-150,0],[150,0],[150,70],[128,110],[128,190],[88,250],[40,282],[-40,282],[-88,250],[-128,190],[-128,110],[-150,70]],-40,26,"acc",face(...c,R+7,26,MO.brass[1],"")+face(...c,R,26,"#eeb648","")),
             X("sf",ringP(...q,r,44),26,60,"rod",face(...q,r*.5,60,"#aab6c3","")+pg(ringP(...pol(q,r*.72,a),8,16).map(v=>[v[0],60,v[1]]),"var(--sun)"))],
           L:[pill("s",q[0],60,q[1],"축","",0),pill("m",0,60,34,l<1?"닿았어요":l<3?"스쳐요":"떠 있어요",l<1?"bad":l<3?"sun":"ok",52),pill("o",-100,26,226,"기름","sun",-46)],W:S.rpm?[{...arr([0,0,0],[0,0,0],"solid"),p:at(arcP(...q,r*.86,130,50,10),62)}]:[],V:[[-170,0,0],[170,60,0],[0,0,300]]}; }},
      {n:"얼마나 멀리",k:"직접 해보기",h:"같은 빠르기로 밀고 손을 떼면",legend:"공기 저항은 빼고, 흔한 마찰값으로 계산했어요. 길 하나가 1km예요.",
       b:`<p>넷을 똑같은 빠르기로 밀고 손을 떼요. 마찰이 작을수록 <b>멀리</b> 가요. 누가 가장 멀리 갈까요?</p>`,
       c:S=>ctl(range("처음 빠르기","v",S.v,6,22,2,`시속 ${S.v}km`,"느리게","빠르게")+GAP+playBtn("run","밀고 손 떼기",16))+`<p>상자는 <b>${f1(far(S,.4))}m</b>, 자동차 ${num(far(S,.012))}m, 자전거 ${num(far(S,.005))}m, 기차는 <b>${num(far(S,.002))}m</b> 가서 멈춰요.</p>`,
       r:`단단한 쇠바퀴와 쇠 레일은 거의 찌그러지지 않아서 이렇게 잘 굴러요. 빠르기가 두 배면 거리는 네 배예요.`,
       scene:S=>{ const X0=-250, k=.5, B=[], L=[]; RUN.forEach(([n,m],i)=>{ const y=-150+i*100, d=going(S,m)*k, x=X0+20+d; B.push(bx("ln"+i,X0-20,y-26,-5,560,52,5,i===3?"steel":"white",i===3?line([[X0-18,y-9,0],[X0+538,y-9,0]],"#6f7c8a",2.4)+line([[X0-18,y+9,0],[X0+538,y+9,0]],"#6f7c8a",2.4):[1,2,3,4,5,6,7,8,9].map(j=>line([[X0+20+j*50,y+16,0],[X0+20+j*50,y+26,0]],"#8b98a6",1.6)).join("")));
             B.push(i===0?part("pack","r0",x,y,{w:32,d:30,h:28}):i===1?part("carO","r1",x,y,{w:66,d:32,h:32,a:-d*6}):i===2?part("wheelO","r2",x,y,{w:42,d:7,h:42,a:-d*4}):G("r3",[x-34,x+34,y-15,y+15,0,40],cube(x-34,y-15,6,68,30,32,MAT.violet)+[0,1,2].map(j=>onF(x-26+j*20,20,13,12,y+15,"#cfe4f5","")).join("")+[-20,20].map(j=>ext(ringP(x+j,7,7,14),y+15,y+18,MO.iron)).join("")));
             L.push(pill("d"+i,x,y,i===2?42:36,`${n} ${num(going(S,m))}m`,i===3?"sun":"mute",-20)); }); return {B,L,V:[[X0-20,-175,60],[X0+540,175,0],[X0+20,175,60],[290,0,40]]}; }},
      {n:"고장 난 소리",k:"직접 해보기",h:"베어링은 소리로 먼저 말해요",legend:"진동 그래프는 실제 고장의 모습을 본떠 계산으로 만든 거예요.",
       b:`<p>고리에 작은 흠집이 생기면 공이 지날 때마다 <b>탁</b> 부딪혀요. 자리에 따라 빠르기가 달라요.</p>`,
       c:S=>ctl(picks("흠집이 난 곳","bad",["멀쩡","바깥 고리","안쪽 고리"],S.bad)+range("축이 도는 빠르기","r8",S.r8,300,1800,100,`1분에 ${num(S.r8)}번`,"느리게","빠르게")+GAP+playBtn("spin","돌리기",16))+`<p>${S.bad?`축이 1번 돌 때 공이 흠집을 <b>${f1(hits(S)/S.r8*60)}번</b> 때려요. 1초에 ${num(hits(S))}번이에요.`:"잔잔해요. 이 모습을 기억해 두면 달라진 걸 금방 알아채요."}</p>`,
       r:`공장에서는 이 빠르기를 재서, 뜯지 않고도 상한 곳을 알아내요.`,
       scene:S=>{ const b=bearing("bg",-140,104,.9,S.a,{bad:S.bad}), m=part("monitor","mon",130,0,{w:240,d:60,h:180,data:wave(S.bad,S.r8),st:S.bad?"bad":"ok"}); return {B:[b,m],L:[pill("b",-140,26,0,S.bad?["","바깥 고리 흠집","안쪽 고리 흠집"][S.bad]:"멀쩡한 베어링",S.bad?"bad":"ok",36),pill("m",130,0,180,"0.25초 동안의 진동","mute",-24)],W:[{p:[[-34,0,3],[4,0,3]],tone:"road"}],V:[[-250,0,0],[255,0,0],[-140,0,215],[130,0,210]]}; }}
    ]};
})();
  return {LEVER,PULLEY,SCREW,HYDRO,BEARING};
})();
