"use strict";
/* ═════════ 2장: 엔진 ═════════ */
{ // ───── 이 장에서 쓰는 부품 셋: 반으로 자른 실린더, 달팽이 모양 터보, 물을 식히는 판
  const D=Math.PI/180, R=45, L=130, ZC=62, ZH=277, slide=a=>R*Math.cos(a*D)+Math.sqrt(L*L-(R*Math.sin(a*D))**2);
  const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*Math.max(0,Math.min(1,t)))).join()})`, heat=t=>t<.5?mix([79,147,210],[240,190,90],t*2):mix([240,190,90],[219,82,62],t*2-1);
  const DOT={a:"var(--acc)",f:"var(--sun-d)",x:"#7b8692",r:"var(--bad)",w:"#fff"};
  // a 크랭크 각도(0~720, 흡입부터), r 압축비(틈의 크기), li·le 밸브 열림(0~22), inj 분사기(없으면 점화 플러그), fl 불이 번진 정도(0~1), sp 뿜은 연료(0~1),
  // kn 노킹, spark 불꽃, gas 기체 색, dots 알갱이("a" 공기 "f" 연료 "x" 탄 가스), water 물길 온도(0~1), oil 기름 색, two 두 박자(벽에 난 구멍)
  ART.machine2Cyl=(w,d,h,o)=>{
    const k=h/343, X=x=>w/2+x*k, Y=y=>y*k, a=((o.a||0)%720+720)%720, st=Math.floor(a/180), gap=90/((o.r||10)-1), zp=ZC+slide(a), top=zp+40-gap, F=Y(44), E=(p,y0,y1,m)=>ext(p.map(([x,z])=>[X(x),z*k]),Y(y0),Y(y1),m), rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    const box=(x0,x1,z0,z1,m)=>cube(X(x0),Y(8),z0*k,(x1-x0)*k,Y(36),(z1-z0)*k,m), fr=(x0,x1,z0,z1,c,q=NOL)=>onF(X(x0),z0*k,(x1-x0)*k,(z1-z0)*k,F,c,q), dot=(x,z,r,c,q=NOL,y=F)=>face(X(x),z*k,r*k,y,c,q);
    const lift=f=>{ const t=a-f; return t>0&&t<180?22*Math.sin(t*D)**2:0; }, li=o.li??(o.two?0:lift(0)), le=o.le??(o.two?0:lift(540)), M=MO.iron, pin=[R*Math.sin(a*D),ZC+R*Math.cos(a*D)];
    let s=E([[-62,ZH+10],[62,ZH+10],...Array.from({length:21},(_,i)=>{ const t=(37+i*14.3)*D; return [74*Math.sin(t),ZC+74*Math.cos(t)]; })],0,8,o.two?["#c9dcef","#a9c6e2","#87aace"]:MAT.navy);
    if(o.oil) s+=pg([...Array.from({length:13},(_,i)=>{ const t=(118+i*10.33)*D; return [X(68*Math.sin(t)),Y(8),(ZC+68*Math.cos(t))*k]; })],o.oil,"");
    s+=E(ringP(0,ZC,54),8,30,M)+E(Array.from({length:13},(_,i)=>{ const t=a*D+Math.PI+(i/12-.5)*2.5; return [48*Math.sin(t),ZC+48*Math.cos(t)]; }),30,36,MAT.navy)+E(ringP(0,ZC,10,16),36,44,MAT.acc);
    s+=box(-62,-45,ZC+62,ZH,M); if(o.two) s+=E([[-62,178],[-62,196],[-88,196],[-88,60],[-70,60],[-70,178]],14,44,M)+pg([[-66,181],[-66,193],[-84,193],[-84,64],[-74,64],[-74,181]].map(([x,z])=>[X(x),F,z*k]),"#bcd9f2")+fr(-63,-45,181,193,top<195?"#bcd9f2":"#35445f",'class="k"');
    const C=o.gas||["#cfe4f5","var(--sun-l)","var(--bad-l)","#c6ccd3"][st];
    s+=box(-45,45,zp-22,top,mm({m:o.pm||"acc"}))+[7,14].map(z=>top-z>zp-10?fr(-45,45,top-z-3,top-z,"rgba(10,18,34,.45)"):"").join("")+fr(-45,45,top,ZH,C,"");
    if(o.fl>0) for(const [q,c] of [[1,"#f08a45"],[.72,"#ffd257"]]){ const r=o.fl*q*92; s+=pg(ringP(0,ZH-3,r,36).map(([x,z])=>[X(Math.max(-45,Math.min(45,x))),F,Math.max(top,Math.min(ZH,z))*k]),c); }
    if(o.sp>0) for(let i=-2;i<=2;i++) for(let j=1;j<=4;j++){ const r=j*13*o.sp+6,t=i*.42; const x=Math.sin(t)*r*1.5,z=ZH-4-Math.cos(t)*r*.8; if(z>top+2&&Math.abs(x)<43) s+=dot(x,z,2.6,"var(--sun-d)"); }
    if(o.dots){ const n=o.dots.length,c=Math.max(4,Math.min(7,Math.round(Math.sqrt(n*90/Math.max(20,ZH-top))))),q=Math.ceil(n/c),H=ZH-top-6; [...o.dots].forEach((t,i)=>{ const u=i%c,v=Math.floor(i/c); s+=dot(-45+90*(u+.5+(v%2?.18:-.18))/c,top+3+H*(v+.5)/q,o.ds||4.2,DOT[t]); }); }
    if(o.kn) for(const [x,z] of [[-36,.4],[36,.55],[-30,.8],[31,.15]]) s+=pg(gearPts(X(x),(top+(ZH-top)*z)*k,8*k,8,0).map(q=>[q[0],F,q[1]]),"var(--bad)","");
    s+=box(45,62,ZC+62,ZH,M); if(o.two) s+=fr(45,62,180,206,top<206?"#c6ccd3":"#35445f",'class="k"')+E(rect(62,86,176,210),14,44,M)+fr(62,86,180,206,"#c6ccd3");
    if(o.water!==undefined) s+=fr(-58,-50,ZC+72,ZH-4,heat(o.water),'class="k"')+fr(50,58,ZC+72,ZH-4,heat(o.water),'class="k"');
    s+=box(-62,62,ZH,ZH+26,M); if(o.water!==undefined) s+=fr(-54,-34,ZH+6,ZH+20,heat(o.water+.12),'class="k"')+fr(34,54,ZH+6,ZH+20,heat(o.water+.12),'class="k"');
    const valve=(x,l)=>E([[x-16,ZH-l],[x+16,ZH-l],[x+16,ZH-l+6],[x+4,ZH-l+10],[x+4,ZH-l+52],[x-4,ZH-l+52],[x-4,ZH-l+10],[x-16,ZH-l+6]],44,50,l>.5?MAT.sun:MO.rod);
    if(!o.two) s+=valve(-25,li)+valve(25,le);
    s+=o.inj?E([[-3,ZH-5],[3,ZH-5],[7,ZH+10],[7,ZH+46],[-7,ZH+46],[-7,ZH+10]],44,52,MAT.green):E(rect(-5,5,ZH-3,ZH+24),44,50,MAT.navy)+E(rect(-6,6,ZH+24,ZH+44),44,50,MAT.white);
    if(o.spark) s+=pg(gearPts(X(0),(ZH-6)*k,13*k,8,0).map(q=>[q[0],Y(52),q[1]]),"var(--sun)","");
    const n=[-(zp-pin[1])/L*9,(0-pin[0])/L*9]; s+=E([[pin[0]+n[0],pin[1]+n[1]],[n[0],zp+n[1]],[-n[0],zp-n[1]],[pin[0]-n[0],pin[1]-n[1]]],46,56,MAT.sun);
    return s+dot(...pin,7,"#2a313b","",Y(56))+dot(0,zp,7,"#2a313b","",Y(56));
  };
  // 달팽이 통 속에서 도는 날개. a 각도, m 재질, hot이면 뜨거운 쪽
  ART.machine2Snail=(w,d,h,o)=>{ const x=w*.44,z=h*.44,r=w*.29,a=o.a||0,m=mm(o,o.hot?"copper":"iron"),p=Array.from({length:30},(_,i)=>{ const t=Math.PI/2-i/29*2*Math.PI,q=r*(1.12+.62*i/29); return [x+Math.cos(t)*q,z+Math.sin(t)*q]; }); p.push([w,z+r*1.74],[w,z+r*1.05]);
    let s=ext(p,0,d*.66,m)+ext(ringP(x,z,r*1.06),d*.66,d*.86,m)+face(x,z,r*.94,d*.86,o.hot?"#5a2c1c":"#22303f",""); for(let i=0;i<10;i++){ const t=(a+i*36)*D,u=t+.34,v=t+.62; s+=pg([[x+Math.cos(t)*r*.2,d*.86,z+Math.sin(t)*r*.2],[x+Math.cos(u)*r*.62,d*.86,z+Math.sin(u)*r*.62],[x+Math.cos(v)*r*.9,d*.86,z+Math.sin(v)*r*.9],[x+Math.cos(v+.24)*r*.9,d*.86,z+Math.sin(v+.24)*r*.9],[x+Math.cos(u+.16)*r*.6,d*.86,z+Math.sin(u+.16)*r*.6]],i?(i%2?"#eef2f6":"#c3ccd6"):"var(--sun)"); }
    return s+ext(ringP(x,z,r*.2,14),d*.86,d,MAT.steel); };
  // 라디에이터: t 들어오는 쪽, b 나가는 쪽의 뜨거움(0~1), side:1이면 왼쪽에서 오른쪽으로 흘러요, cap 뚜껑
  ART.machine2Rad=(w,d,h,o)=>{ const m=mm(o,"navy"),n=o.n||9,t=o.t??.8,b=o.b??.3,s0=o.side; let s=cube(0,0,0,w,d,h,m)+onF(w*.05,h*.13,w*.9,h*.74,d,"#26313f",'class="k"');
    for(let i=0;i<n;i++){ const x=w*(.07+.87*i/n); for(let j=0;j<6;j++) s+=onF(x,h*(.14+j*.12),w*.87/n*.5,h*.121,d,heat(s0?t+(b-t)*i/(n-1):b+(t-b)*(j+.5)/6)); }
    for(let j=1;j<18;j++) s+=line([[w*.06,d,h*(.13+j*.041)],[w*.94,d,h*(.13+j*.041)]],"rgba(255,255,255,.22)",.8);
    s+=onF(w*.04,h*.89,w*.92,h*.08,d,s0?"#8c98a5":heat(t))+onF(w*.04,h*.03,w*.92,h*.08,d,s0?"#8c98a5":heat(b)); return o.cap===0?s:s+cyl(w*.5,d*.5,h,d*.34,7,MAT.sun); };
  Object.assign(SIZE,{machine2Cyl:[105,40,240],machine2Snail:[120,50,120],machine2Rad:[150,30,120]});
}

const TIMING=(()=>{
  const D=Math.PI/180, CR=45, CL=130, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>v.toFixed(1);
  const slide=c=>CR*Math.cos(c*D)+Math.sqrt(CL*CL-(CR*Math.sin(c*D))**2), vol=c=>1+(CR+CL-slide(c))/10;   // 압축비 10: 가장 좁을 때 1
  // 불이 다 번질 때까지 크랭크가 도는 각도(빨리 돌면 소용돌이가 세져서 시간은 짧아져요)
  const dur=(rpm,load=1)=>(30+6*rpm/1000)*(1+.35*(1-load)), burnMs=rpm=>dur(rpm)/(6*rpm/1000);
  // 실린더 압력 모의실험: 1도씩 나아가며 눌림, 연소, 팽창을 계산해요. 남은 기체가 저절로 붙는 때는 두아우드·에이자 식으로 봐요
  const run=memo((adv,rpm,load,on)=>{ let p=load, W=0, pk=0, pa=0, I=0, kn=0, hot=0; const dm=dur(rpm,load), x=t=>{ const u=(t+adv)/dm; return u<=0?0:1-Math.exp(-5*u**3); }, P0=[];
    for(let c=-180;c<180;c++){ P0.push(p); const V=vol(c+.5), dV=vol(c+1)-vol(c), dQ=(x(c+1)-x(c))*210*load, dp=(-1.3*p*dV+.3*dQ)/V; W+=(p+dp/2)*dV; p+=dp; if(p>pk&&c>-adv){ pk=p; pa=c+1; }
      if(x(c)<.92&&!kn){ const T=325*(p/load)**.248; hot=Math.max(hot,T); I+=1/(6*rpm/1000)/(17.68*(on/100)**3.402*p**-1.7*Math.exp(3800/T)); if(I>=1) kn=1; } }
    return {W:W/load,pk,pa,kn,hot:hot-273,P0}; });
  const best=memo((rpm,load)=>{ let b=0, w=0; for(let a=0;a<=60;a++){ const q=run(a,rpm,load,100).W; if(q>w){ w=q; b=a; } } return b; });
  const limit=memo((rpm,load,on)=>{ let a=0; while(a<60&&!run(a+1,rpm,load,on).kn) a++; return a; });
  // 들어오던 공기가 달려오던 기세를 계산해요: 흡기 밸브를 아래 끝에서 ivc도 지나 닫을 때 담긴 양
  const fill=memo((rpm,ivc)=>{ const Vc=5e-4/9, A=7.22e-4, ro=1.18, dt=.5/(6*rpm); let v=0, m=Vc*ro*.98; for(let c=0;c<180+ivc;c+=.5){ const p=101325*(m/(Vc*vol(c+.25))/ro)**1.3, k=Math.min(1,1.15*Math.max(.03,Math.sin(c/(180+ivc)*Math.PI))), u=v/k; v+=(101325-p-1.5*ro*u*Math.abs(u))/(ro*.3)*dt; m+=v*A*ro*dt; } return m/(10*Vc*ro); });
  const RS=[1000,3500,6500], bestIvc=memo(r=>seq(17,i=>i*5).reduce((a,b)=>fill(r,b)>fill(r,a)?b:a));
  const AF=[10,11,12,12.6,13.5,14.7,16,17,18,20], KG=.74*14.7, M3=KG/1.18, MR=[1000,2000,3000,4000,5000,6000], ML=[.4,.6,.8,1], ON=[91,94,98];
  const map=memo((i,j)=>{ const b=best(MR[i],ML[j]), l=limit(MR[i],ML[j],91); return {v:Math.min(b,l),kn:l<b}; });
  const conv=a=>clamp(98-75*Math.max(0,Math.abs(a-14.7)-.25),15,98);
  const cylO=(id,x,y,o)=>part("machine2Cyl",id,x,y,o), board=(x,y,z,w,h,id="board")=>({id,x,y,z,w,d:8,h}), bx=(b,t)=>b.x+12+(b.w-24)*t, bz=(b,t)=>b.z+12+(b.h-24)*clamp(t,0,1);
  const plot=(b,f,n,tone)=>({over:1,tone,p:seq(n+1,i=>[bx(b,i/n),b.y+9,bz(b,f(i/n))])}), vline=(b,t,tone)=>({over:1,tone,p:[[bx(b,t),b.y+9,b.z+4],[bx(b,t),b.y+9,b.z+b.h-4]]}), spot=(id,b,t,v,o={})=>({id,x:bx(b,t)-8,y:b.y+8,z:bz(b,v)-8,w:16,d:5,h:16,...WHEEL,tone:"sun",...o});
  // 위에서 본 실린더: 가운데에서 불이 번져요
  const topV=(x,fl,kn)=>{ const R=74, disc=(id,r,z,h,o)=>({id,x:x-r,y:-r,z,w:2*r,d:2*r,h,...CYL,...o}), B=[disc("tw",R+10,0,26,{}),disc("te",R,26,3,{tone:"sun thin"})]; if(fl>0) B.push(disc("tf",Math.max(3,R*Math.min(1,fl)),29,4,{tone:"bad thin"})); if(kn) seq(6,i=>{ const t=i*60*D+.4, r=R-9; B.push({id:"tk"+i,x:x+Math.cos(t)*r-13,y:Math.sin(t)*r-13,z:34,w:28,d:28,h:2,axis:"z",p:STAR,tone:"dark"}); }); B.push(disc("ts",6,34,6,{tone:"dark thin"})); return B; };
  const STAR=seq(18,i=>{ const t=i*20*D, r=i%2?.22:.5; return [Math.cos(t)*r,Math.sin(t)*r]; });
  const NOTE="작은 모형으로 계산했어요. 그림의 틈은 잘 보이게 넓혔어요.";
  return {id:"timing",title:"불 붙이는 때와 섞는 비율",sub:"공기를 얼마나 섞고 언제 불을 붙일지, 엔진은 한 바퀴마다 정해요.",legend:SIM,key:"공연비 점화 시기 노킹 옥탄가 가변 밸브 ECU 산소 센서 촉매",
    init:()=>({step:0,li:1,af:5,t:0,rp:1,rpm:2000,adv:5,on:0,ka:14,ivc:40,vv:1,mi:1,mj:3,sen:1,n:0,trim:1,hist:[14.7]}),
    enter:S=>{ S.t=0; S.n=0; S.trim=1; S.hist=[14.7]; },
    changed:(S,k)=>{ if(k==="rp") S.t=0; if(k==="sen"){ S.n=0; S.trim=1; S.hist=[14.7]; } },
    acts:{burn:(S,dt)=>{ const T=burnMs(RS[S.rp]); if(S.t>=T) S.t=0; S.t=Math.min(T,S.t+dt*T/3.2); return S.t<T; },
      loop:S=>{ if(S.n>=140){ S.n=0; S.trim=1; S.hist=[14.7]; } const err=S.n<8?1:S.n<70?.9:1.09, a=14.7*err/S.trim; S.hist=[...S.hist,a].slice(-70); if(S.sen){ const seen=S.hist.at(-3)??14.7; S.trim=clamp(S.trim+(seen<14.7?-.007:.007),.8,1.2); } S.n++; return S.n<140; }},
    goals:[["공기와 연료를 섞는 비율",1],["미리 불을 붙이는 까닭",3],["노킹과 옥탄가",4],["밸브를 닫는 때",5],["컴퓨터가 하는 일",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["휘발유",S.li+"L",0],["필요한 공기",`약 ${num(M3*S.li)}㎥`,1],["공기 무게",`약 ${num(KG*S.li)}kg`,0]];
      if(s===1){ const a=AF[S.af]; return [["공기 : 연료",a+" : 1",1],["못 탄 연료",pct(Math.max(0,1-a/14.7)),a<14.7],["남은 산소",pct(Math.max(0,1-14.7/a)),a>14.7]]; }
      if(s===2) return [["지난 시간",`${(S.t/1000).toFixed(4)}초`,1],["그동안 돈 각도",Math.round(S.t*6*RS[S.rp]/1000)+"°",1]];
      if(s===3){ const q=run(S.adv,S.rpm,1,100); return [["가장 센 때",q.pa>=0?`꼭대기 뒤 ${q.pa}°`:`꼭대기 앞 ${-q.pa}°`,1],["얻는 힘",`가장 좋을 때의 ${(q.W/run(best(S.rpm,1),S.rpm,1,100).W*100).toFixed(0)}%`,1]]; }
      if(s===4){ const q=run(S.ka,2000,1,ON[S.on]); return [["남은 기체",`약 ${num(Math.round(q.hot/10)*10)}℃`,1],["노킹",q.kn?"나요":"없어요",q.kn]]; }
      if(s===5) return !S.vv?[["1분에 1,000번",bestIvc(1000)+"°에 닫기",0],["6,500번",bestIvc(6500)+"°에 닫기",1]]:[["닫는 때",`맨 아래 지나 ${S.ivc}°`,1]];
      if(s===6){ const m=map(S.mi,S.mj); return [["빠르기",num(MR[S.mi])+"회전/분",0],["밟은 정도",pct(ML[S.mj]),0],["불꽃",`꼭대기 앞 ${m.v}°`,1]]; }
      const a=S.hist.at(-1); return [["공기 : 연료",f1(a)+" : 1",1],["촉매가 거른 몫",`약 ${Math.round(conv(a))}%`,conv(a)<80]]; },
    steps:[
      {n:"공기의 양",k:"직접 해보기",h:"연료보다 공기가 훨씬 많이 들어요",
       b:`<p>휘발유 1kg이 남김없이 타려면 공기가 <b>14.7kg</b> 필요해요. 공기는 가벼워서 자리로 치면 엄청나요. 사람, 공기, 휘발유를 같은 크기 비율로 그렸어요.</p>`,
       c:S=>ctl(range("태울 휘발유","li",S.li,1,5,1,S.li+"L","1L","5L"))+`<p>공기 <b>${num(M3*S.li)}㎥</b>가 필요해요. 한 변이 ${f1(Math.cbrt(M3*S.li))}m인 상자만큼이에요. 바닥의 노란 점이 휘발유예요.</p>`,
       r:`그래서 엔진은 연료를 태우는 기계이면서, 쉬지 않고 공기를 들이켜는 펌프이기도 해요.`,
       scene:S=>{ const k=54, a=Math.cbrt(M3*S.li)*k, f=Math.cbrt(S.li)*.1*k, p=part("person","me",-150,40,{h:1.7*k,w:46,d:46}), air={id:"air",x:-40,y:-a/2,z:0,w:a,d:a,h:a,tone:"acc ghost"}, g={id:"fu",x:-60,y:128,z:0,w:f,d:f,h:f,tone:"sun"}, dots=seq(12,i=>({id:"d"+i,x:-40+a*(.12+.26*(i%4)),y:-a/2+a*(.2+.3*(i%3)),z:a*(.12+.21*((i*7)%5)),w:9,d:9,h:9,...CYL,tone:"acc thin"})); return {B:[p,air,...dots,g],L:[above(air,`공기 ${num(M3*S.li)}㎥`),under(p,"키 1.7m"),{id:"gl",x:-57,y:131,z:0,dy:26,text:`휘발유 ${S.li}L`,tone:"sun"}],V:[[150,0,200],[-190,120,0],[-60,150,0]]}; }},
      {n:"짙고 옅게",k:"직접 해보기",h:"섞는 비율이 어긋나면 남아요",legend:"연료가 고르게 섞였다고 보고 계산했어요.",
       b:`<p>연료가 많으면 <b>짙다</b>, 적으면 <b>옅다</b>고 해요. 파란 점은 공기, 노란 점은 연료, 회색 점은 다 탄 가스예요.</p>`,
       c:S=>{ const a=AF[S.af]; return ctl(range("연료 1kg에 섞는 공기","af",S.af,0,9,1,a+"kg","짙게","옅게"))+`<p>${a<14.6?`산소가 모자라 연료의 <b>${pct(1-a/14.7)}</b>가 덜 탄 채 나가요. ${a<12?"연기와 일산화탄소가 많아져요.":"대신 산소를 남김없이 써서 힘은 세요."}`:a>14.8?`산소의 <b>${pct(1-14.7/a)}</b>가 남아요. 연료는 알뜰하게 쓰지만 힘은 약해요.${a>17?" 보통 엔진은 불이 잘 안 붙어 덜컹거려요.":""}`:"공기도 연료도 딱 맞게 다 써요. 이 비율을 <b>이론 공연비</b>라고 해요."}</p>`; },
       r:`실제로는 완벽하게 섞이지 않아서, 힘은 12.6 근처의 조금 짙은 때 가장 세고 연비는 조금 옅을 때 가장 좋아요.`,
       scene:S=>{ const f=Math.round(8*14.7/AF[S.af]), n=Math.min(8,f), sh=(s,k)=>[...s].map((c,i)=>[c,(i*k)%s.length]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]).join(""), A=cylO("ca",-130,0,{w:131,d:50,h:300,a:180,li:0,le:0,gas:"#e9f1f8",dots:sh("a".repeat(16)+"f".repeat(f),7+(16+f)%7%2*4)}), B=cylO("cb",130,0,{w:131,d:50,h:300,a:540,li:0,le:0,gas:"#f1ece7",dots:sh("x".repeat(n*2)+"a".repeat(16-2*n)+"f".repeat(f-n),5)}); return {B:[A,B],L:[under(A,"타기 전"),under(B,"탄 뒤"),above(B,f>8?"연료가 남아요":f<8?"산소가 남아요":"딱 맞아요",{tone:f>8?"bad":f<8?"":"ok"})],W:[{p:[[-62,0,40],[62,0,40]],tone:"solid",arrow:1}]}; }},
      {n:"번지는 불",k:"직접 해보기",h:"불은 한순간에 터지지 않아요",legend:NOTE,
       b:`<p>불꽃은 가운데 한 점에서 시작해 가장자리까지 <b>번져 가요.</b> 1000분의 몇 초면 끝나지만, 그사이에도 크랭크는 계속 돌아요.</p>`,
       c:S=>ctl(picks("1분에 도는 횟수","rp",RS.map(num),S.rp)+GAP+playBtn("burn","천천히 다시 보기",16))+`<p>맨 꼭대기에서 불을 붙이면, 다 탔을 때 크랭크는 이미 <b>${Math.round(dur(RS[S.rp]))}°</b> 지나가 있어요. 피스톤이 도망가며 힘을 놓쳐요.</p>`,
       r:`빨리 돌수록 기체가 세게 소용돌이쳐서 불도 빨리 번져요. 그래도 크랭크를 다 따라잡지는 못해요.`,
       scene:S=>{ const T=burnMs(RS[S.rp]), fl=S.t/T, e=cylO("cy",-110,0,{w:122,d:47,h:280,a:360+dur(RS[S.rp])*fl,r:4,fl,gas:"var(--sun-l)",spark:fl<.08}), B=topV(150,fl); return {B:[e,...B],L:[under(e,"옆에서 자른 모습"),{id:"tl",x:150,y:0,z:0,dy:104,text:"위에서 본 모습",tone:"mute"}],V:[[-110,0,250]]}; }},
      {n:"미리 붙이기",k:"직접 해보기",h:"꼭대기에 닿기 전에 불을 붙여요",legend:NOTE,
       b:`<p>불이 번질 시간을 벌려고 꼭대기 <b>조금 전</b>에 불꽃을 튀겨요. 노란 줄이 불꽃, 가운데 줄이 꼭대기, 빨간 선이 압력이에요.</p>`,
       c:S=>{ const b=best(S.rpm,1), d=S.adv-b; return ctl(range("1분에 도는 횟수","rpm",S.rpm,1000,6000,500,num(S.rpm)+"번","천천히","빨리")+range("불꽃을 튀기는 때","adv",S.adv,0,50,1,`꼭대기 앞 ${S.adv}°`,"꼭대기에서","아주 일찍"))+`<p>${Math.abs(d)<=3?"딱 좋아요. 피스톤이 막 내려가기 시작할 때 가장 세게 밀어요.":d<0?`늦었어요. 압력이 약할 때 피스톤이 내려가 버려요. <b>더 일찍</b> 붙여 보세요.`:"너무 일러요. 올라오는 피스톤을 거꾸로 밀어서 손해예요."}</p>`; },
       r:`이걸 점화 진각이라고 해요. 옛날 자동차는 도는 추와 용수철로 이 각도를 맞췄어요.`,
       scene:S=>{ const q=run(S.adv,S.rpm,1,100), b=board(0,-40,20,320,200), t=c=>(c+60)/180, e=cylO("cy",-150,0,{a:360-S.adv,r:4,spark:1,gas:"var(--sun-l)"}); return {B:[e,b,spot("pk",b,t(q.pa),q.pk/125,{tone:"bad"})],W:[vline(b,t(0),"mute"),vline(b,t(-S.adv),"sun"),plot(b,u=>q.P0[Math.min(359,Math.round(u*180)+120)]/125,180,"bad")],L:[under(e,"불꽃이 튀는 순간"),{id:"pt",x:b.x+70,y:-31,z:b.z+b.h,dy:-20,text:"실린더 압력"},{id:"td",x:bx(b,t(0)),y:-31,z:b.z,dy:22,text:"꼭대기",tone:"mute"}]}; }},
      {n:"노킹",k:"직접 해보기",h:"남은 기체가 먼저 터지면 큰일이에요",legend:"1분에 2,000번 돌며 힘껏 밟은 때를 계산했어요. 그림의 틈은 넓혔어요.",
       b:`<p>가장자리의 기체는 눌려서 점점 뜨거워져요. 불이 닿기 전에 <b>저절로 확 터지면</b> 쇠 때리는 소리가 나요. 이게 <b>노킹</b>이에요.</p>`,
       c:S=>ctl(picks("휘발유의 옥탄가","on",["91 보통","94 고급","98"],S.on)+range("불꽃을 튀기는 때","ka",S.ka,0,30,1,`꼭대기 앞 ${S.ka}°`,"늦게","일찍"))+`<p>${run(S.ka,2000,1,ON[S.on]).kn?"먼저 터졌어요. 오래 두면 피스톤이 상해요.":"불이 얌전히 번졌어요."} 이 연료로는 <b>${limit(2000,1,ON[S.on])}°</b>까지 괜찮아요.</p>`,
       r:`옥탄가는 힘이 아니라 저절로 터지지 않고 버티는 정도예요. 설명서에 적힌 것이면 충분해요.`,
       scene:S=>{ const kn=run(S.ka,2000,1,ON[S.on]).kn, e=cylO("cy",-110,0,{w:122,d:47,h:280,a:366,r:4,fl:.45,kn,gas:kn?"#f7c9a4":"var(--sun-l)"}), B=topV(150,.6,kn); return {B:[e,...B],L:[under(e,"옆에서 자른 모습"),{id:"tl",x:150,y:0,z:0,dy:104,text:kn?"가장자리가 먼저 터졌어요":"고르게 번져요",tone:kn?"bad":"ok"}],V:[[-110,0,250]]}; }},
      {n:"밸브 닫는 때",k:"직접 해보기",h:"공기는 문이 닫힐 때까지 밀려와요",
       b:`<p>피스톤이 맨 아래에 와도 달려오던 공기는 <b>기세</b> 때문에 계속 들어와요. 그래서 흡기 밸브를 조금 늦게 닫아요. 막대는 담긴 공기예요.</p>`,
       c:S=>ctl(picks("닫는 때를 정하는 법","vv",["빠르기마다 바꾸기","하나로 고정"],S.vv)+(!S.vv?"":range("맨 아래를 지나 닫는 각도","ivc",S.ivc,0,80,5,S.ivc+"°","바로 닫기","늦게 닫기")))+`<p>${!S.vv?"천천히 돌 때는 일찍, 빨리 돌 때는 늦게 닫아서 <b>세 막대가 모두</b> 높아요.":S.ivc<25?"천천히 돌 때는 좋지만, 빨리 돌 때는 들어오던 공기를 문이 막아 버려요.":S.ivc>55?"빨리 돌 때는 좋지만, 천천히 돌 때는 올라오는 피스톤이 공기를 도로 밀어내요.":"어느 쪽도 가장 좋지는 않은 중간이에요. 그래서 예전 엔진은 한쪽을 포기했어요."}</p>`,
       r:`캠축을 돌려 이 때를 바꾸는 장치를 가변 밸브 타이밍이라고 해요. 요즘 자동차에 널리 쓰여요.`,
       scene:S=>{ const iv=i=>!S.vv?bestIvc(RS[i]):S.ivc, v=RS.map((r,i)=>fill(r,iv(i))), e=cylO("cy",-190,0,{a:180+(!S.vv?40:S.ivc),li:7,le:0,gas:"#cfe4f5"}), B=v.map((q,i)=>part("bar","f"+i,-10+i*135,0,{h:q*130,m:q<.93?"bad":"acc",grow:1})); return {B:[e,...B],L:[under(e,!S.vv?"닫는 때를 바꿔요":S.ivc?`${S.ivc}° 지나 닫혀요`:"맨 아래에서 닫혀요"),...B.map((b,i)=>above(b,Math.round(v[i]*100)+"%",{tone:v[i]<.93?"bad":""})),...B.map((b,i)=>({...under(b,num(RS[i])+"번"),dy:62}))],V:[[260,0,150]]}; }},
      {n:"불꽃 지도",k:"직접 해보기",h:"컴퓨터는 표를 보고 각도를 정해요",
       b:`<p>엔진 컴퓨터(<b>ECU</b>)에는 빠르기와 밟은 정도마다 불꽃을 몇 도 앞에 튀길지 적힌 표가 있어요. 막대가 높을수록 일찍이에요. 이 표도 실제로 계산했어요.</p>`,
       c:S=>{ const m=map(S.mi,S.mj); return ctl(range("1분에 도는 횟수","mi",S.mi,0,5,1,num(MR[S.mi])+"번","천천히","빨리")+range("가속 페달","mj",S.mj,0,3,1,pct(ML[S.mj]),"살짝","끝까지"))+`<p><b>${m.v}°</b>예요. ${m.kn?"더 일찍 붙이면 힘은 세지만 노킹이 나서 여기서 멈췄어요.":"노킹 걱정이 없어서 가장 힘센 각도를 골랐어요."}</p>`; },
       r:`엔진에 붙은 노크 센서가 떨림을 듣고, 노킹이 나면 곧바로 각도를 늦춰요.`,
       scene:S=>{ const B=[], L=[]; MR.forEach((r,i)=>ML.forEach((l,j)=>{ const m=map(i,j), on=i===S.mi&&j===S.mj, b=part("bar",`m${i}_${j}`,-165+i*62,-105+j*62,{w:46,d:46,h:Math.max(4,m.v*3),m:on?"sun":m.kn?"bad":"acc",grow:1}); B.push(b); if(on) L.push(above(b,m.v+"°",{tone:"sun"})); })); L.push({id:"ax",x:-10,y:130,z:0,dy:34,text:"빨리 돌수록 →",tone:"mute"},{id:"ay",x:-215,y:100,z:0,dy:36,text:"← 깊이 밟을수록",tone:"mute"}); return {B,L,V:[[-165,-105,150]]}; }},
      {n:"맛보고 고치기",k:"직접 해보기",h:"나간 가스를 보고 연료를 고쳐요",legend:"섞는 비율은 모의실험이고, 촉매가 거르는 몫은 어림값이에요.",
       b:`<p>배기관의 <b>산소 센서</b>가 “짙어요”, “옅어요”를 알려 주면 컴퓨터가 연료를 줄이고 늘려요. 모니터의 가운데 줄이 14.7이에요.</p>`,
       c:S=>ctl(picks("산소 센서","sen",["꺼짐","켜짐"],S.sen)+GAP+playBtn("loop","달려 보기",60))+`<p>${S.n===0?"달리는 동안 연료가 일부러 어긋나게 해 뒀어요. 센서를 켜고 끄며 견줘 보세요.":S.sen?"어긋나도 금세 14.7로 돌아와서 그 둘레를 <b>살짝 오르내려요.</b>":"표에 적힌 대로만 뿜으니 어긋난 채로 계속 달려요."}</p>`,
       r:`촉매는 이 비율이 맞아야 해로운 가스 세 가지를 함께 줄여요. 센서가 상하면 경고등이 켜지고 연비가 나빠져요.`,
       scene:S=>{ const a=S.hist.at(-1), good=conv(a)>=80, ecu=part("chip","ecu",-270,90,{m:"green",w:96,d:96,icon:"bolt"}), e=cylO("cy",-120,-30,{a:600,gas:"#c6ccd3",dots:a<14.2?"xxfxxxfx":a>15.2?"xxaxxxax":"xxxxxxxx"}), cat={id:"cat",x:80,y:-66,z:14,w:120,d:72,h:72,axis:"x",p:circleP(),tone:good?"acc":"bad"}, se={id:"se",x:8,y:-38,z:46,w:14,d:14,h:30,...CYL,tone:"sun"}, pi=(id,x,w)=>({id,x,y:-46,z:34,w,d:30,h:30,axis:"x",p:circleP(20)}), mo=part("monitor","mo",205,140,{w:150,h:120,data:seq(70,i=>S.hist[i]===undefined?((S.hist.at(-1)-12)/5.4):(S.hist[i]-12)/5.4),st:good?"ok":"bad"}); return {B:[ecu,e,pi("p1",-68,148),se,cat,mo],L:[under(ecu,"컴퓨터"),above(se,a<14.55?"짙어요":a>14.85?"옅어요":"딱 맞아요",{tone:good?"sun":"bad"}),{id:"cl",x:150,y:-30,z:86,dy:-22,text:"촉매",tone:"mute"},under(mo,"섞는 비율")],W:[{p:[[15,-24,4],[15,140,4],[-210,140,4]],tone:S.sen?"acc":"cut",flow:S.sen?go2(2.2,"green",2):null},{p:[[-270,34,4],[-270,-30,4],[-180,-30,4]],tone:"road",flow:go2(1.6)}]}; }}
    ]};
})();

const TURBO=(()=>{
  const D=Math.PI/180, T1=298, CP=1005, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>v.toFixed(1), pc=v=>Math.round(v*100)+"%";
  const rise=(pr,ef=.7)=>T1*(pr**.286-1)/ef, dens=(pr,cool)=>pr*T1/(T1+rise(pr)*(cool?.3:1));   // 식힘 장치는 뜨거워진 몫의 70%를 덜어 내요
  const prOf=u=>Math.max(1,(1+.49*u*u/(CP*T1))**3.5);                                               // 날개 끝 빠르기 → 누르는 정도
  // 터빈이 버는 힘과 압축기가 쓰는 힘을 견주며 회전수를 조금씩 바꿔요. size 날개 크기, help 전기 모터가 보태는 힘(W)
  const spin=memo((size,rpm,gate,help,T)=>{ let w=2094, pr=1, sh=0; const out=[], K=2.2e-5*size**5; for(let t=0;t<T;t+=.01){ pr=prOf(w*.025*size); const m=1.6e-3*rpm/120*1.18*pr*.9, prt=1+Math.min(3,.75*m/.045/size/size), Pt=m*1092500*(1-prt**-.25)*.6; let net=Pt-m*CP*rise(pr)-w*.004+(pr<1.8?help:0); sh=0; if(gate&&pr>=1.8&&net>0){ sh=net/Pt; net=0; } w=Math.max(300,w+net/(K*w)*.01); out.push(pr); } const i=out.findIndex(v=>v>=1.7); return {pr,sh,n:w*30/Math.PI,out,t:i<0?null:i*.01}; });
  const KIND=[["작은 터보",.85,0],["큰 터보",1.1,0],["큰 터보 + 모터",1.1,3000]], lag=S=>spin(KIND[S.kind][1],2000,1,KIND[S.kind][2],3);
  const kwOf=pr=>2*1.18*25*pr/1000/14.7*44e3*.32;   // 2.0L 엔진, 1분에 3,000번
  const sc=rpm=>{ const pr=1+.62*(1-220/rpm); return {pr,kw:1.6e-3*rpm/120*1.18*pr*.9*CP*rise(pr,.6)/1000}; };
  // 필요한 힘(kW)을 낼 때 1시간에 드는 연료: 마찰, 들이켜는 손해, 엔진 효율을 넣은 어림 계산
  const fuel=(P,V,max)=>{ const n=Math.max(1800,P*1200/(V*max)), b=P*1200/(V*n), e=.39*(b>13?1-.012*(b-13):1); return {n,b,L:(b+.9+.4*(n/3000)**2+.75*Math.max(0,1-b/10.5))*V*n/1.2/e/32.2e6*3600}; };
  const air=h=>({p:(1-2.2558e-5*h)**5.2559,t:1-2.2558e-5*h}), na=h=>air(h).p/air(h).t, tb=h=>Math.min(1.5,2.4*air(h).p)/1.5;
  const cylO=(x,y,o)=>part("machine2Cyl","cy",x,y,{w:101,d:39,h:230,...o}), snail=(id,x,y,a,o)=>part("machine2Snail",id,x,y,{a:Math.round(a)%360,...o});
  const turbo=(x,a,k=1,o={})=>{ const w=120*k,h=120*k,q={w,h,d:50*k}; return [snail("tb",x,-70,a,{...q,hot:1,...o.tb}),{id:"shaft",x:x-w*.06-8,y:-42,z:h*.44-8,w:16,d:84,h:16,...WHEEL},snail("cp",x,70,a,{...q,...o.cp})]; };
  const road=(p,tone,dur=1.6,n=2)=>({p:p.map(q=>[...q,3]),tone:"road",flow:tone?go2(dur,tone,n):null});
  const mixDots=n=>seq(n,i=>(i*7)%16===3||(i*7)%16===10?"f":"a").join("");
  const board=(x,y,z,w,h)=>({id:"board",x,y,z,w,d:8,h}), bx=(b,t)=>b.x+12+(b.w-24)*t, bz=(b,t)=>b.z+12+(b.h-24)*clamp(t,0,1), plot=(b,f,n,tone,end=1)=>({over:1,tone,p:seq(n+1,i=>[bx(b,i/n*end),b.y+9,bz(b,f(i/n*end))])});
  const gauge=(x,y,pr,o={})=>{ const R=50, z=74, an=(150-(pr-1)*85)*D, c=Math.cos(an), s=Math.sin(an), B=[{id:"gs",x:x-8,y:y-22,z:0,w:16,d:13,h:z-R+6,tone:"dark"},{id:"gd",x:x-R,y:y-8,z:z-R,w:2*R,d:14,h:2*R,...WHEEL}]; [1,1.5,2,2.5,3].forEach((v,i)=>{ const t=(150-(v-1)*85)*D; B.push(rod("gt"+i,[x+Math.cos(t)*33,z+Math.sin(t)*33],[x+Math.cos(t)*45,z+Math.sin(t)*45],{width:v%1?4:7,y:y+6,t:2,tone:v>2?"bad thin":"dark thin"})); }); B.push(rod("gn",[x,z],[x+c*38,z+s*38],{width:6,y:y+9,t:3,tone:pr>2.05?"bad":"sun"}),{id:"gc",x:x-6,y:y+13,z:z-6,w:12,d:3,h:12,...WHEEL,tone:"dark"}); return B; };
  // 두 잎 회전자와 그 통
  const lobe=seq(48,i=>{ const t=i/48*2*Math.PI, r=(41+19*Math.cos(2*t))/120; return [Math.cos(t)*r,Math.sin(t)*r]; }), hull=(x,z,gap,r)=>[...seq(17,i=>[x-gap+Math.cos(Math.PI/2+i*Math.PI/16)*r,z+Math.sin(Math.PI/2+i*Math.PI/16)*r]),...seq(17,i=>[x+gap+Math.cos(-Math.PI/2+i*Math.PI/16)*r,z+Math.sin(-Math.PI/2+i*Math.PI/16)*r])];
  return {id:"turbo",title:"더 많이 숨 쉬는 엔진",sub:"엔진의 힘은 공기의 양에서 나와요. 그래서 공기를 꾹 눌러 담아요.",legend:SIM,key:"터보차저 인터쿨러 터보 랙 웨이스트게이트 슈퍼차저 과급 다운사이징",
    init:()=>({step:0,a:0,pr:15,n:10,ic:0,ip:20,kind:0,t:3,gr:3000,gate:1,ch:0,sr:2000,P:12,h:15}),
    enter:S=>{ S.a=0; S.t=S.step===3?0:3; }, changed:(S,k)=>{ if(k==="kind") S.t=0; },
    acts:{turn:(S,dt)=>{ S.a=(S.a+dt*(S.step===1?40+S.n*28:S.step===5?S.sr*.05:300))%3600; }, step:(S,dt)=>{ if(S.t>=2.99) S.t=0; S.t=Math.min(2.99,S.t+dt); S.a+=dt*spin(KIND[S.kind][1],2000,1,KIND[S.kind][2],3).out[Math.floor(S.t*100)]**2*170; return S.t<2.99; }},
    goals:[["힘은 공기 양에서",0],["버리는 가스로 공기 누르기",1],["눌러서 뜨거워진 공기 식히기",2],["늦게 오는 힘과 넘치는 압력",4],["작은 엔진과 높은 산",7]],
    hud:S=>{ const s=S.step, pr=S.pr/10;
      if(s===0) return [["1초에 마시는 공기",num(59*pr)+"g",0],["태울 수 있는 연료",f1(59*pr/14.7)+"g",0],["엔진의 힘",num(kwOf(pr))+"kW",1]];
      if(s===1){ const u=Math.PI*.05*S.n*1e4/60; return [["날개 끝 빠르기",`초속 ${num(u)}m`,u>346],["누른 정도",f1(prOf(u))+"배",1],["누르는 데 드는 힘",f1(.05*CP*rise(prOf(u))/1000)+"kW",0]]; }
      if(s===2){ const q=S.ip/10; return [["엔진에 들어가는 온도",num(T1+rise(q)*(S.ic?.3:1)-273)+"℃",!S.ic],["같은 자리에 담긴 공기",dens(q,S.ic).toFixed(2)+"배",1]]; }
      if(s===3){ const o=lag(S).out; return [["페달을 밟은 뒤",f1(S.t)+"초",0],["공기 압력",f1(o[Math.min(299,Math.floor(S.t*100))])+"배",1]]; }
      if(s===4){ const q=spin(1.2,S.gr,S.gate,0,30); return [["공기 압력",f1(q.pr)+"배",q.pr>2.05],["비켜 보낸 힘",pct(Math.max(0,q.sh)),S.gate]]; }
      if(s===5){ const q=S.ch?sc(S.sr):spin(.9,S.sr,1,0,8); return [["공기 압력",f1(q.pr)+"배",1],["크랭크에서 가져간 힘",S.ch?f1(q.kw)+"kW":"없음",S.ch]]; }
      if(s===6){ const A=fuel(S.P,2,11), B=fuel(S.P,1.2,20); return [["2.0L",`1시간 ${f1(A.L)}L`,A.L<=B.L],["1.2L 터보",`1시간 ${f1(B.L)}L`,B.L<A.L]]; }
      const h=S.h*100; return [["공기의 짙기",pct(na(h)),0],["그냥 엔진",`힘 ${pc(na(h))}`,1],["터보 엔진",`힘 ${pc(tb(h))}`,1]]; },
    steps:[
      {n:"공기가 힘",k:"직접 해보기",h:"공기를 더 담아야 더 태워요",legend:"2.0L 엔진이 1분에 3,000번 돌 때를 계산했어요. 온도는 같다고 봤어요.",
       b:`<p>연료는 얼마든지 더 뿜을 수 있어요. 모자란 건 <b>공기</b>예요. 모닥불에 부채질하듯 공기를 눌러 담으면 같은 엔진이 더 센 힘을 내요.</p>`,
       c:S=>ctl(range("들어오는 공기의 압력","pr",S.pr,10,25,1,f1(S.pr/10)+"배","그냥","꾹 눌러"))+`<p>${S.pr===10?"아무 도움 없이 빨아들일 때예요. 이런 엔진을 자연흡기 엔진이라고 해요.":`공기도 연료도 ${f1(S.pr/10)}배, 힘도 <b>${f1(S.pr/10)}배</b>예요. 엔진을 ${f1(S.pr/5)}L로 키운 것과 비슷해요.`}</p>`,
       r:`이렇게 공기를 눌러 넣는 일을 과급이라고 해요. 힘이 커지는 만큼 엔진 속도 튼튼해야 해요.`,
       scene:S=>{ const q=S.pr/10, e=cylO(-90,0,{w:131,d:50,h:300,a:180,li:0,gas:"#e3eef8",dots:mixDots(Math.round(18*q))}), b=part("bar","pw",170,0,{h:kwOf(q)*1.35,m:"sun",grow:1}); return {B:[e,b],L:[under(e,"한 번에 담긴 공기와 연료"),above(b,num(kwOf(q))+"kW",{tone:"sun"}),under(b,"엔진의 힘")],V:[[170,0,200]]}; }},
      {n:"버리는 바람",k:"직접 해보기",h:"배기가스로 날개를 돌려요",
       b:`<p>탄 가스는 뜨겁고 빨라요. 그 바람으로 <b>터빈</b>을 돌리면, 한 축에 붙은 <b>압축기</b>가 새 공기를 눌러 넣어요. 바람개비 두 개를 막대로 이은 셈이에요.</p>`,
       c:S=>{ const u=Math.PI*.05*S.n*1e4/60; return ctl(range("1분에 도는 횟수","n",S.n,2,20,1,S.n+"만 번","2만","20만")+GAP+playBtn("turn","돌려 보기",16))+`<p>${u<346?"너무 천천히 돌면 공기를 거의 못 눌러요. 빠르기의 제곱만큼 세지기 때문이에요.":`지름 5cm 날개의 끝이 <b>소리보다 빨라요</b>(초속 346m).`}</p>`; },
       r:`이 장치가 터보차저예요. 공짜는 아니에요. 배기가스가 나가는 길이 조금 뻑뻑해져요.`,
       scene:S=>{ const e=cylO(-200,0,{a:600+S.a%120,dots:"xxxxxxxx"}), t=turbo(110,S.a); return {B:[e,...t],L:[above(t[0],"터빈",{tone:"bad"}),{...under(t[2],"압축기",{tone:"sun"}),dy:70},under(e,"엔진")],W:[road([[-140,0],[-50,0],[-50,-70],[44,-70]],"bad",1.4),road([[175,-70],[260,-70]],"dark",1.6,1),road([[260,70],[176,70]],"acc",1.4,1),road([[110,102],[110,165],[-200,165],[-200,30]],"acc",2.2,3)]}; }},
      {n:"식히기",k:"직접 해보기",h:"누르면 뜨거워져서 다시 식혀요",legend:"25℃ 공기를 누를 때를 계산했어요.",
       b:`<p>자전거 펌프처럼 공기는 누르면 <b>뜨거워져요.</b> 뜨거운 공기는 부풀어서 덜 담겨요. 그래서 바람으로 식히는 판, <b>인터쿨러</b>를 지나게 해요.</p>`,
       c:S=>{ const q=S.ip/10; return ctl(picks("인터쿨러","ic",["없음","있음"],S.ic)+range("누르는 정도","ip",S.ip,12,26,1,f1(q)+"배","조금","많이"))+`<p>${S.ic?`식힌 덕분에 ${num(rise(q)*.7)}℃ 내려갔어요. 공기가 <b>${pct(dens(q,1)/dens(q,0)-1)}</b> 더 담겨요.`:`${f1(q)}배로 눌렀는데 <b>${num(T1+rise(q)-273)}℃</b>로 뜨거워져서 ${dens(q,0).toFixed(2)}배만 담겨요.`}</p>`; },
       r:`들어가는 공기가 시원하면 노킹도 덜 나요. 차 앞쪽 그릴 뒤에 있는 납작한 판이 이것일 때가 많아요.`,
       scene:S=>{ const q=S.ip/10, hot=clamp(rise(q)/190,0,1)*.6+.3, c=snail("cp",-250,0,40,{}), r=part("machine2Rad","ic",-50,0,{side:1,t:hot,b:.12,cap:0,h:110}), e=cylO(180,0,{w:122,d:47,h:280,a:180,li:0,gas:S.ic?"#d6e9f8":"#f7cdb9",dots:"a".repeat(Math.round(14*dens(q,S.ic)))}), B=S.ic?[c,r,e]:[c,e]; return {B,L:[under(c,"압축기"),under(e,`${dens(q,S.ic).toFixed(2)}배 담김`,{tone:S.ic?"ok":"mute"}),...(S.ic?[under(r,"인터쿨러",{tone:"sun"})]:[])],W:S.ic?[road([[-180,0],[-134,0]],"bad",1,1),road([[34,0],[110,0]],"acc",1,1)]:[road([[-180,0],[110,0]],"bad",1.8,3)]}; }},
      {n:"늦게 오는 힘",k:"직접 해보기",h:"밟았는데 힘이 한 박자 늦어요",legend:"1분에 2,000번 도는 1.6L 엔진에서 날개가 빨라지는 과정을 계산했어요.",
       b:`<p>페달을 밟는 순간 날개는 아직 천천히 돌아요. 배기가스가 세져야 날개가 빨라지고, 그래야 공기가 눌려요. 이 기다림이 <b>터보 랙</b>이에요.</p>`,
       c:S=>{ const q=lag(S); return ctl(picks("어떤 터보인가요?","kind",KIND.map(k=>k[0]),S.kind)+GAP+playBtn("step","페달 밟기",16))+`<p>1.7배까지 <b>약 ${f1(q.t)}초</b> 걸려요. ${["가벼워서 금세 돌아요. 대신 빨리 달릴 때는 좁은 구멍이 배기가스를 막아요.","날개가 무거워 늦어요. 대신 빨리 달릴 때 공기를 많이 밀어 넣어요.","전기 모터가 처음에 돌려 줘서, 큰 날개인데도 기다림이 짧아요."][S.kind]}</p>`; },
       r:`작은 것과 큰 것을 함께 달거나, 날개로 들어가는 틈을 바꾸는 방법도 많이 써요.`,
       scene:S=>{ const k=S.kind?1.12:.82, o=lag(S).out, t=turbo(-170,S.a,k,{}), b=board(20,-40,20,300,190), f=u=>(o[Math.min(299,Math.floor(u*299))]-1)/1; if(S.kind===2) t.splice(2,0,{id:"mt",x:-170-120*k*.06-26,y:-14,z:120*k*.44-26,w:52,d:34,h:52,...WHEEL,tone:"sun"}); return {B:[...t,b],W:[plot(b,()=>.8,1,"mute"),plot(b,f,120,"mute"),...(S.t>.05?[plot(b,f,120,"bad",S.t/3)]:[])],L:[{...under(t[0],KIND[S.kind][0]),y:80,dy:86},{id:"bt",x:b.x+70,y:-31,z:b.z+b.h,dy:-20,text:"공기 압력"},{id:"b0",x:bx(b,.92),y:-31,z:b.z,dy:20,text:"3초",tone:"mute"},{id:"tg",x:bx(b,.9),y:-31,z:bz(b,.8),dy:-20,text:"목표 1.8배",tone:"sun"}],V:[[-170,-70,170],[-230,100,0]]}; }},
      {n:"넘치는 압력",k:"직접 해보기",h:"너무 세지면 옆문으로 비켜요",
       b:`<p>공기를 많이 누를수록 배기가스가 세지고, 그러면 날개가 더 빨리 돌아요. 그냥 두면 <b>끝없이 세져요.</b> 그래서 배기가스가 비켜 갈 옆문을 달아요.</p>`,
       c:S=>{ const q=spin(1.2,S.gr,S.gate,0,30); return ctl(picks("옆문","gate",["막아 둠","저절로 열림"],S.gate)+range("1분에 도는 횟수","gr",S.gr,1000,5000,500,num(S.gr)+"번","천천히","빨리"))+`<p>${q.pr<1.795?"아직 목표 1.8배에 못 미쳐요. 옆문을 닫고 배기가스를 모두 써요.":S.gate?`1.8배에서 멈춰요. 배기가스 힘의 <b>${pct(q.sh)}</b>를 옆문으로 비켜 보냈어요.`:q.pr>2.05?`<b>${f1(q.pr)}배</b>까지 치솟았어요. 노킹이 나고 엔진이 부서질 수 있어요.`:"아직은 괜찮지만 더 빨리 돌면 위험해져요."}</p>`; },
       r:`이 옆문을 웨이스트게이트라고 해요. 작은 엔진 컴퓨터가 압력 센서를 보며 여닫아요.`,
       scene:S=>{ const q=spin(1.2,S.gr,S.gate,0,30), op=S.gate?clamp(q.sh*2.2,0,1):0, e=cylO(-250,0,{a:600,dots:"xxxxxxxx",h:200,w:87,d:34}), t=snail("tb",40,-70,30,{hot:1}), fl={id:"flap",x:-51,y:48,z:0,w:6,d:44,h:44,axis:"z",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:-op*1.35,tone:op>0?"sun":"dark"}, g=gauge(255,75,q.pr); return {B:[e,t,fl,...g],L:[above(t,"터빈",{tone:"bad"}),{id:"fl",x:-48,y:70,z:0,dy:46,text:op>0?"옆문 열림":"옆문 닫힘",tone:op>0?"sun":"mute"},{id:"gl",x:255,y:75,z:124,dy:-22,text:`${f1(q.pr)}배`,tone:q.pr>2.05?"bad":"ok"},under(e,"엔진")],W:[road([[-195,0],[-120,0],[-120,-70],[-24,-70]],"bad",1.3),road([[104,-70],[270,-70]],"dark",1.6,2),{...road([[-120,0],[-120,70],[150,70],[150,-60]],op>0?"bad":null,2.6-op),tone:op>0?"road":"cut"}]}; }},
      {n:"벨트로 돌리기",k:"직접 해보기",h:"엔진이 직접 돌리는 방법도 있어요",legend:"1.6L 엔진으로 보고 어림한 계산이에요.",
       b:`<p>크랭크축에 <b>벨트</b>를 걸어 공기를 밀어 넣는 장치가 <b>슈퍼차저</b>예요. 대신 엔진의 힘을 조금 떼어 써요.</p>`,
       c:S=>{ const q=S.ch?sc(S.sr):spin(.9,S.sr,1,0,8); return ctl(picks("무엇으로 누를까요?","ch",["터보","슈퍼차저"],S.ch)+range("1분에 도는 횟수","sr",S.sr,1000,6000,500,num(S.sr)+"번","천천히","빨리")+GAP+playBtn("turn","돌려 보기",16))+`<p>${S.ch?`밟는 순간부터 ${f1(q.pr)}배예요. 대신 <b>${f1(q.kw)}kW</b>를 벨트가 가져가요.`:q.pr<1.79?`이 빠르기에서는 배기가스가 약해서 <b>${f1(q.pr)}배</b>뿐이에요.`:"버리던 힘을 쓰니 알뜰해요. 다만 밟고 나서 잠깐 기다려야 해요."}</p>`; },
       r:`두 가지를 함께 달아 서로의 약점을 메운 엔진도 있어요.`,
       scene:S=>{ const e=cylO(-200,0,{a:S.a%720}), zc=62*230/343, V=[[-200,0,240],[230,0,160],[60,170,0]];
         if(!S.ch){ const t=turbo(120,S.a*2); return {B:[e,...t],L:[under(e,"엔진"),above(t[0],"터보")],W:[road([[-140,0],[-40,0],[-40,-70],[54,-70]],"bad",1.4),road([[120,102],[120,165],[-200,165],[-200,30]],"acc",2.2,3)],V}; }
         const z=84, r1=S.a*D*1.4, B=[prism("hull",hull(135,z,41,66),{y:-34,t:14,tone:"dark"}),{id:"r1",x:34,y:-18,z:z-60,w:120,d:40,h:120,axis:"y",p:lobe,rot:r1,tone:"acc"},{id:"r2",x:116,y:-18,z:z-60,w:120,d:40,h:120,axis:"y",p:lobe,rot:Math.PI/2-r1,tone:""},{id:"pa",x:76,y:24,z:z-18,w:36,d:14,h:36,...WHEEL,tone:"sun"},{id:"pb",x:-228,y:24,z:zc-28,w:56,d:14,h:56,...WHEEL,tone:"sun"}], ln=(a,b)=>({over:1,tone:"thick",p:[[-200,34,zc+a],[94,34,z+b]]}); return {B:[e,...B],L:[under(e,"엔진"),{id:"sl",x:135,y:-20,z:z+66,dy:-26,text:"슈퍼차저"},{id:"bl",x:-60,y:34,z:40,dy:36,text:"벨트",tone:"sun"}],W:[ln(27,17),ln(-27,-17)],V}; }},
      {n:"작은 엔진",k:"직접 해보기",h:"큰 엔진 대신 작은 엔진 + 터보",legend:"대표적인 마찰과 효율 값을 넣어 어림한 계산이에요.",
       b:`<p>평소 달릴 때는 큰 힘이 필요 없어요. 엔진이 작으면 문지르는 곳과 헛숨이 줄어요. 센 힘이 필요할 때만 터보가 공기를 눌러 넣어요.</p>`,
       c:S=>{ const A=fuel(S.P,2,11).L, B=fuel(S.P,1.2,20).L; return ctl(range("지금 필요한 힘","P",S.P,6,90,2,S.P+"kW","살살 달리기","힘껏 오르막"))+`<p>${B<A*.97?`작은 엔진이 연료를 <b>${pct(1-B/A)}</b> 덜 써요. 시내에서 살살 달릴 때 이득이 커요.`:"거의 차이가 없거나 오히려 더 써요. 세게 누르면 노킹을 막느라 알뜰함이 줄어요."}</p>`; },
       r:`엔진을 줄이고 터보를 다는 일을 다운사이징이라고 해요. 살살 몰아야 표시된 연비에 가까워져요.`,
       scene:S=>{ const A=fuel(S.P,2,11).L, B=fuel(S.P,1.2,20).L, k=120/Math.max(A,B), big=seq(4,i=>part("machine2Cyl","b"+i,-265+i*66,-70,{w:64,d:26,h:146,a:[0,540,180,360][i]+90})), sm=seq(3,i=>part("machine2Cyl","s"+i,-255+i*56,110,{w:52,d:21,h:118,a:[0,240,480][i]+60})), tb=snail("tb",-60,110,20,{w:72,d:34,h:72,hot:1}), b1=part("bar","fa",130,-70,{h:A*k,m:B<A*.97?"steel":"acc",grow:1}), b2=part("bar","fb",130,110,{h:B*k,m:B<A*.97?"acc":"steel",grow:1}); return {B:[...big,...sm,tb,b1,b2],L:[{id:"l1",x:-166,y:-70,z:146,dy:-34,text:"2.0L 네 기통"},{id:"l2",x:-190,y:125,z:0,dy:56,text:"1.2L 세 기통 + 터보"},above(b1,f1(A)+"L",{tone:"mute"}),above(b2,f1(B)+"L",{tone:"mute"})],V:[[130,-70,150],[130,110,150]]}; }},
      {n:"높은 산",k:"직접 해보기",h:"공기가 옅은 곳에서 진가가 나와요",legend:"표준 대기의 공기로 계산했어요. 터보가 누를 수 있는 한계는 2.4배로 봤어요.",
       b:`<p>높이 올라갈수록 공기가 옅어져요. 그냥 엔진은 숨이 차서 힘이 줄지만, 터보는 <b>모자란 만큼 더 눌러서</b> 채워요.</p>`,
       c:S=>{ const h=S.h*100; return ctl(range("높이","h",S.h,0,50,1,num(h)+"m","바닷가","5,000m"))+`<p>그냥 엔진의 힘은 <b>${pc(na(h))}</b>로, 터보 엔진은 <b>${pc(tb(h))}</b>${h<400?"예요. 아직은 비슷해요.":tb(h)>.995?"를 지켜요.":"로 줄었어요. 터보도 누를 수 있는 한계가 있어요."}</p>`; },
       r:`터보는 처음에 높이 나는 비행기의 힘을 지키는 데 요긴하게 쓰였어요.`,
       scene:S=>{ const h=S.h*100, t=S.h/50, m=prism("mt",[[-330,0],[60,0],[60,196],[36,204],[10,196],[-40,166],[-110,130],[-190,74],[-260,34]],{y:-120,t:70,tone:""}), px=-270+t*270, pz=[[0,30],[.25,62],[.5,116],[.75,150],[1,188]].reduce((r,q,i,a)=>{ const n=a[i+1]; return n&&t>=q[0]&&t<=n[0]?q[1]+(n[1]-q[1])*(t-q[0])/(n[0]-q[0]):r; },30), road2=prism("rd",[[-330,0],[60,0],[60,188],[-22,180],[-82,140],[-150,104],[-216,56],[-282,24],[-330,24]],{y:-50,t:50,tone:"acc thin"}); const c=part("carO","car",px-20,-26,{w:92,d:40,h:40,z:pz+4,m:"sun"}), b=[["그냥",na(h),"steel"],["터보",tb(h),"acc"]].map(([n,v,mm],i)=>({...part("bar","pb"+i,165+i*135,85,{h:Math.max(4,v*130),m:mm,grow:1,w:62}),n,v})); return {B:[m,road2,c,...b],L:[above(c,num(h)+"m",{tone:"sun",dy:-20}),...b.map(q=>({...under(q,`${q.n} ${pc(q.v)}`,{tone:q.n==="터보"?"sun":"mute"}),dy:54}))],V:[[-330,0,60],[60,-120,250]]}; }}
    ]};
})();

const DIESEL=(()=>{
  const D=Math.PI/180, CR=45, CL=130, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>v.toFixed(1), mod=(a,n)=>((a%n)+n)%n;
  const slide=c=>CR*Math.cos(c*D)+Math.sqrt(CL*CL-(CR*Math.sin(c*D))**2), vol=(c,r)=>1+(CR+CL-slide(c))/90*(r-1);
  const fr=a=>Math.round(180/vol(a,18))/10;
  const temp=a=>308*(18/vol(a,18))**.35-273, cold=t=>(273+t)*18**.32-273, NEED=400;
  const otto=r=>1-r**-.4, dies=(r,c)=>1-r**-.4*(c**1.4-1)/(1.4*(c-1)), LOAD=[1.3,1.8,2.6];
  // 연료를 나눠 뿜을 때의 압력: [시작 각도, 걸리는 각도, 몫, 뿜는 각도]
  const PLAN=[[[-4,7,.5,16],[-2,48,.5,0]],[[-18,12,.08,4],[-3,12,.2,14],[-1,48,.72,0]],[[-26,14,.05,3],[-15,14,.08,3],[-3,16,.1,12],[-1,48,.67,0],[24,30,.1,4]]], INJ=[[[-9,8]],[[-22,-18],[-7,9]],[[-30,-27],[-19,-16],[-7,6],[12,15],[22,25]]];
  const burn=memo(k=>{ let p=1, mx=0; const P0=[], w=(c,[s,d])=>{ const u=(c-s)/d; return u<=0?0:1-Math.exp(-5*u**2.4); }; for(let c=-180;c<180;c++){ P0.push(p); const V=vol(c+.5,17), dV=vol(c+1,17)-vol(c,17), dQ=PLAN[k].reduce((a,q)=>a+q[2]*(w(c+1,q)-w(c,q)),0)*14*17, dp=(-1.32*p*dV+.32*dQ)/V; p+=dp; if(c>-30) mx=Math.max(mx,dp); } return {P0,mx,pk:Math.max(...P0)}; });
  const crown=a=>62+slide(a)+30, exOpen=a=>crown(a)<206, inOpen=a=>crown(a)<195, turnOf=f=>{ let a=0; while(!f(a)) a++; return a; }, EX0=turnOf(exOpen), IN0=turnOf(inOpen);
  const road=(p,tone,dur=1.6,n=2)=>({p:p.map(q=>[...q,3]),tone:"road",flow:tone?go2(dur,tone,n):null});
  const cylO=(id,x,y,o)=>part("machine2Cyl",id,x,y,{w:122,d:47,h:280,...o});
  const board=(x,y,z,w,h)=>({id:"board",x,y,z,w,d:8,h}), bx=(b,t)=>b.x+12+(b.w-24)*t, bz=(b,t)=>b.z+12+(b.h-24)*clamp(t,0,1), plot=(b,f,n,tone)=>({over:1,tone,p:seq(n+1,i=>[bx(b,i/n),b.y+9,bz(b,f(i/n))])});
  // 로터리 엔진: 회전자가 f도 돌면 가운데 축은 세 배 돌아요
  const RR=96, RE=14, RM=RR-2*RE-2, x0=(RM*RM-RR*RR)/(2*RM-RR), RZ=135, hous=t=>[RE*Math.cos(3*t*D)+RR*Math.cos(t*D),RE*Math.sin(3*t*D)+RR*Math.sin(t*D)], cen=f=>[RE*Math.cos(3*f*D),RE*Math.sin(3*f*D)];
  const flank=(f,k)=>{ const c=cen(f), m=(f+60+120*k)*D, q=Math.asin(RR*Math.sqrt(3)/2/(RM-x0)); return seq(13,i=>{ const u=-q+2*q*i/12, x=x0+(RM-x0)*Math.cos(u), y=(RM-x0)*Math.sin(u); return [c[0]+x*Math.cos(m)-y*Math.sin(m),c[1]+x*Math.sin(m)+y*Math.cos(m)]; }); };
  const room=(f,k)=>[...seq(25,i=>hous(f+120*k+i*5)),...flank(f,k).reverse()], PH=["폭발","배기","흡입","압축"], phase=(f,k)=>Math.floor(mod(f+60+120*k-90,360)/90), up=p=>p.map(([x,z])=>[x,z+RZ]);
  return {id:"diesel",title:"디젤과 두 박자 엔진",sub:"불꽃 없이 태우는 엔진부터 세모가 도는 엔진까지, 다른 길을 간 엔진들이에요.",legend:SIM,key:"경유 압축 착화 커먼레일 DPF 요소수 2행정 선박 엔진 로터리 방켈",
    init:()=>({step:0,a:290,out:-10,glow:0,dr:18,ld:1,sp:0,c:-40,way:0,km:0,soot:0,fire:0,ta:60,nc:12,ba:40,ro:20}),
    enter:S=>{ S.c=-40; S.km=S.soot=S.fire=0; }, changed:(S,k)=>{ if(k==="sp") S.c=-40; if(k==="way") S.km=S.soot=S.fire=0; },
    acts:{press:(S,dt)=>{ if(S.a>=360) S.a=180; S.a=Math.min(360,S.a+dt*70); return S.a<360; }, inj:(S,dt)=>{ if(S.c>=60) S.c=-40; S.c=Math.min(60,S.c+dt*24); return S.c<60; },
      drive:S=>{ S.km+=25; if(S.fire){ S.soot=Math.max(0,S.soot-14); if(!S.soot) S.fire=0; } else S.soot=Math.min(130,S.soot+4); if(S.way&&S.soot>=80) S.fire=1; return S.km<2000; }, again:S=>{ S.km=S.soot=S.fire=0; },
      two:(S,dt)=>{ S.ta=mod(S.ta+dt*110,360); }, ship:(S,dt)=>{ S.ba=mod(S.ba+dt*612,360); }, rot:(S,dt)=>{ S.ro=mod(S.ro+dt*45,360); }},
    goals:[["눌러서 불을 붙이는 법",0],["더 알뜰한 까닭",2],["나눠 뿜기와 매연 거르기",4],["구멍으로 숨 쉬는 두 박자",5],["배의 엔진과 로터리 엔진",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["눌린 정도",fr(S.a)+"분의 1",0],["공기 온도",`약 ${num(temp(S.a))}℃`,temp(S.a)>500]];
      if(s===1) return [["바깥",S.out+"℃",0],["눌린 공기",`약 ${num(cold(S.out))}℃`,1],["시동",cold(S.out)>=NEED||S.glow?"걸려요":"안 걸려요",1]];
      if(s===2) return [["휘발유 엔진",pct(otto(10)),0],["디젤 엔진",pct(dies(S.dr,LOAD[S.ld])),1]];
      if(s===3) return [["1도마다 뛰는 압력",f1(burn(S.sp).mx)+"기압",1],["가장 높은 압력",num(burn(S.sp).pk)+"기압",0]];
      if(s===4) return [["달린 거리",num(S.km)+"km",0],["쌓인 그을음",num(S.soot)+"%",S.soot>=80],["필터",S.fire?"태우는 중":S.soot>=100?"막혔어요":"거르는 중",S.fire||S.soot>=100]];
      if(s===5) return [["배기 구멍",exOpen(S.ta)?"열림":"닫힘",exOpen(S.ta)],["새 공기 구멍",inOpen(S.ta)?"열림":"닫힘",inOpen(S.ta)]];
      if(s===6) return [["실린더",S.nc+"개",0],["힘",num(S.nc*5720)+"kW",1],["100kW 자동차로",num(S.nc*57.2)+"대",1]];
      return [["세모가 돈 각도",Math.round(S.ro)+"°",0],["가운데 축",Math.round(mod(S.ro*3,360))+"°",1],["노란 점 방",PH[phase(S.ro,0)],1]]; },
    steps:[
      {n:"눌러 태우기",k:"직접 해보기",h:"불꽃 없이 눌러서 불을 붙여요",legend:"35℃ 공기를 18분의 1로 누를 때의 계산이에요. 그림의 틈은 넓혔어요.",
       b:`<p>디젤 엔진에는 점화 플러그가 없어요. 공기만 들이마셔 <b>아주 세게 누르면</b> 온도가 치솟아요. 그때 경유를 뿜으면 저절로 불이 붙어요.</p>`,
       c:S=>{ const t=temp(S.a); return ctl(range("피스톤 올리기","a",Math.round(S.a),180,360,5,`${fr(S.a)}분의 1로`,"맨 아래","맨 위")+GAP+playBtn("press","한 번에 누르기",16))+`<p>${t>540?`약 <b>${num(t)}℃</b>예요. 지금 경유를 뿜으면 곧바로 타올라요.`:t>250?`약 ${num(t)}℃. 뜨겁지만 재빨리 불붙기에는 아직 모자라요.`:`약 ${num(t)}℃. 꼭대기 가까이에서 온도가 갑자기 올라요.`}</p>`; },
       r:`대나무 통 속 공기를 확 눌러 불씨를 만드는 ‘불 피스톤’이라는 옛 도구도 같은 원리예요.`,
       scene:S=>{ const t=temp(S.a), hot=t>540, e=cylO("cy",-90,0,{a:S.a,r:7,inj:1,li:0,le:0,gas:hot?"#f4a08a":t>250?"#f9d9a6":"#dbe9f5",sp:hot?.8:0,fl:hot?.35:0}), b=part("bar","tp",150,0,{h:Math.max(8,t*.36),w:46,d:46,m:hot?"bad":t>250?"sun":"acc",grow:1}); return {B:[e,b],L:[under(e,hot?"연료를 뿜어요":"공기만 눌러요",{tone:hot?"bad":"mute"}),above(b,`${num(t)}℃`,{tone:hot?"bad":t>250?"sun":""}),under(b,"공기 온도")],V:[[150,0,215]]}; }},
      {n:"추운 아침",k:"직접 해보기",h:"공기가 너무 차면 불이 안 붙어요",legend:"시동 걸 때는 열이 새는 것까지 넣고, 400℃가 넘으면 걸린다고 봤어요.",
       b:`<p>시동을 걸 때 엔진은 차갑고 천천히 돌아요. 바깥까지 추우면 눌러도 덜 뜨거워요. 그래서 끝이 빨갛게 달아오르는 <b>예열 플러그</b>가 도와줘요.</p>`,
       c:S=>{ const t=cold(S.out); return ctl(picks("예열 플러그","glow",["끔","켬"],S.glow)+range("바깥 온도","out",S.out,-20,30,5,S.out+"℃","한겨울","여름"))+`<p>${t>=NEED?`눌린 공기가 약 ${num(t)}℃라 ${S.glow?"플러그 없이도 걸리지만, 켜면 더 조용히 걸려요.":"예열 없이도 시동이 걸려요."}`:S.glow?"공기는 덜 뜨겁지만, 달아오른 플러그 끝에 닿은 연료부터 <b>불이 붙어요.</b>":`약 ${num(t)}℃뿐이라 연료를 뿜어도 불이 안 붙어요.`}</p>`; },
       r:`계기판의 돼지 꼬리 모양 불이 예열 표시예요. 꺼진 뒤에 시동을 걸면 돼요. 경유도 추우면 엉겨서 겨울용이 따로 있어요.`,
       scene:S=>{ const t=cold(S.out), ok=t>=NEED||S.glow, k=280/343, e=cylO("cy",-90,0,{a:362,r:5,inj:1,li:0,le:0,gas:ok?"#f8d2a8":"#dbe9f5",sp:.7,fl:ok?.4:0}), X=x=>-90+x*k, gl=rod("glow",[X(38),(277+58)*k],[X(20),(277-9)*k],{width:9,y:28,t:7,tone:S.glow?"bad":"dark"}), b=part("bar","tp",150,0,{h:t*.4,w:46,d:46,m:t>=NEED?"bad":"acc",grow:1}), ln={id:"need",x:112,y:-38,z:NEED*.4,w:76,d:76,h:3,tone:"ghost sun"}; return {B:[e,gl,b,ln],L:[under(e,ok?"불이 붙었어요":"불이 안 붙어요",{tone:ok?"ok":"bad"}),{id:"nl",x:188,y:0,z:NEED*.4,dy:-34,text:"필요한 400℃",tone:"sun"},under(b,`눌린 공기 ${num(t)}℃`)],V:[[150,0,215]]}; }},
      {n:"알뜰함 견주기",k:"직접 해보기",h:"세게 누를수록 같은 연료로 더 가요",legend:"손실이 없다고 본 이상적인 계산이에요. 실제 값은 이보다 낮아요.",
       b:`<p>휘발유는 세게 누르면 먼저 터져 버려요. 디젤은 <b>공기만</b> 누르니 그럴 걱정이 없어요. 막대는 열 가운데 일로 바뀐 몫이에요.</p>`,
       c:S=>{ const a=otto(10), b=dies(S.dr,LOAD[S.ld]); return ctl(range("디젤 엔진의 압축비","dr",S.dr,14,22,1,S.dr+" : 1","14","22")+picks("한 번에 뿜는 연료","ld",["조금","보통","많이"],S.ld))+`<p>${b-a>.005?`압축비 10인 휘발유 엔진보다 <b>${f1((b-a)*100)}%p</b> 앞서요.`:b-a<-.005?"많이 뿜으면 피스톤이 내려가는 동안에도 타서, 밀어낼 거리를 못 살려요. 오히려 뒤져요.":"둘이 거의 같아요."} ${S.ld===0?"조금 뿜을 때 가장 알뜰해요.":""}</p>`; },
       r:`디젤은 공기 길을 조이지 않고 연료 양만으로 힘을 조절해요. 그래서 살살 달릴 때 차이가 더 커요.`,
       scene:S=>{ const a=otto(10), b=dies(S.dr,LOAD[S.ld]), A=part("machine2Cyl","ca",-270,-20,{a:360,r:10,li:0,le:0,gas:"var(--sun-l)"}), B=part("machine2Cyl","cy",-130,-20,{a:360,r:S.dr,inj:1,li:0,le:0,gas:"#f4a08a"}), b1=part("bar","ba",50,-20,{h:a*250,m:"steel",grow:1}), b2=part("bar","tp",190,-20,{h:b*250,m:b>a?"acc":"bad",grow:1,w:70,d:60}); return {B:[A,B,b1,b2],L:[under(A,"휘발유 10 : 1"),{...under(B,`디젤 ${S.dr} : 1`,{tone:"sun"}),dy:78},above(b1,`휘발유 ${pct(a)}`,{tone:"mute"}),above(b2,`디젤 ${pct(b)}`,{dy:-30})],V:[[190,-20,200]]}; }},
      {n:"나눠 뿜기",k:"직접 해보기",h:"한 번에 뿜으면 덜덜 시끄러워요",legend:"간단한 연소 모형으로 계산했어요. 그림의 틈은 넓혔어요.",
       b:`<p>한꺼번에 뿜으면 모인 연료가 <b>한꺼번에</b> 타서 압력이 확 뛰어요. 그게 디젤의 ‘따다다’ 소리예요. 조금 먼저 뿜어 불씨를 만들면 부드러워져요.</p>`,
       c:S=>{ const q=burn(S.sp); return ctl(picks("뿜는 방법","sp",["한 번에","두 번에","다섯 번에"],S.sp)+GAP+playBtn("inj","천천히 보기",16))+`<p>크랭크 1도마다 압력이 많게는 <b>${f1(q.mx)}기압</b>씩 뛰어요. ${["그래프가 벽처럼 솟는 곳이 소리가 나는 때예요.","먼저 뿜은 조금이 불씨가 돼서 훨씬 부드러워요.","앞에서 살살 데우고, 마지막에 조금 더 뿜어 그을음까지 태워요."][S.sp]}</p>`; },
       r:`요즘 디젤은 연료를 2,000기압 안팎으로 눌러 관 하나에 모아 두었다가 밸브를 재빨리 여닫아 나눠 뿜어요. 커먼레일이라고 해요.`,
       scene:S=>{ const q=burn(S.sp), on=INJ[S.sp].some(([a,b])=>S.c>=a&&S.c<=b), first=INJ[S.sp][0][0], fl=clamp((S.c-first-5)/45,0,1), b=board(20,-40,20,300,200), t=c=>(c+40)/100, y=p=>p/110, e=cylO("cy",-140,0,{a:360+S.c,r:5,inj:1,li:0,le:0,gas:fl?"#f9dfb9":"#dbe9f5",sp:on?.9:0,fl}); return {B:[e,b,...INJ[S.sp].map(([a,z],i)=>({id:"in"+i,x:bx(b,t(a)),y:-32,z:32,w:bx(b,t(z))-bx(b,t(a)),d:4,h:16,tone:"sun"})),{id:"now",x:bx(b,t(S.c))-8,y:-32,z:bz(b,y(q.P0[clamp(Math.round(S.c)+180,0,359)]))-8,w:16,d:6,h:16,...WHEEL,tone:"bad"}],W:[plot(b,u=>y(q.P0[Math.round(u*100)+140]),100,"bad")],L:[under(e,on?"뿜는 중":fl>0&&S.c<50?"타는 중":fl>0?"거의 다 탔어요":"누르는 중",{tone:on?"sun":"mute"}),{id:"pt",x:b.x+70,y:-31,z:b.z+b.h,dy:-20,text:"실린더 압력"},{id:"il",x:bx(b,.42),y:-31,z:b.z,dy:24,text:"노란 칸이 뿜는 때",tone:"sun"}]}; }},
      {n:"매연 거르기",k:"직접 해보기",h:"벌집 벽이 그을음을 붙잡아요",legend:"쌓이는 속도는 설명을 위해 만든 예시예요.",
       b:`<p>경유는 방울째 타서 <b>그을음</b>이 생겨요. 벌집처럼 생긴 필터가 붙잡아 두고, 가득 차기 전에 600℃쯤으로 달궈 <b>태워 없애요.</b></p>`,
       c:S=>ctl(picks("어떻게 달리나요?","way",["짧은 시내 길만","고속도로도"],S.way)+GAP+playBtn("drive","달리기",110)+act("again","처음부터",1))+`<p>${!S.km?"달리면서 필터의 칸이 어떻게 변하는지 보세요.":S.way?S.fire?"필터가 충분히 뜨거워져서 그을음이 타고 있어요.":"쌓이면 태우고, 다시 쌓이면 또 태워요. <b>저절로 깨끗해져요.</b>":S.soot>=100?"뜨거워질 틈이 없어 <b>막혔어요.</b> 경고등이 켜지면 한동안 막힘없이 달리거나 정비소에 가요.":"엔진이 뜨거워지기 전에 멈추니 태우지 못하고 쌓이기만 해요."}</p>`,
       r:`이 필터를 DPF라고 해요. 질소산화물은 따로 요소수를 뿜어 질소와 물로 바꿔요. 요소수가 떨어지면 시동이 안 걸리는 차가 많아요.`,
       scene:S=>{ const R=74, X=70, cells=[]; let n=0; for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++) if(i*i+j*j<11){ n++; } let q=0; for(let j=-3;j<=3;j++) for(let i=-3;i<=3;i++) if(i*i+j*j<11){ const full=q<n*S.soot/100, plug=(i+j+8)%2; q++; cells.push({id:`c${i}_${j}`,x:X,y:i*18-8,z:90+j*18-8,w:3,d:16,h:16,tone:(full?(S.fire?"bad":"dark"):plug?"sun":"")+" thin"}); } const f={id:"dpf",x:-90,y:-R,z:90-R,w:160,d:2*R,h:2*R,axis:"x",p:circleP(),tone:S.fire?"bad":"acc"}, pi={id:"pin",x:-230,y:-22,z:68,w:140,d:44,h:44,axis:"x",p:circleP(24)}, car=part("carO","car",-150,170,{a:S.km*3,w:150,d:66,h:66,m:"acc"}); return {B:[pi,f,...cells,car],L:[{id:"fl",x:-10,y:0,z:170,dy:-20,text:S.fire?"600℃로 태우는 중":"그을음 필터",tone:S.fire?"bad":""},{id:"sl",x:90,y:0,z:0,dy:36,text:`그을음 ${num(S.soot)}%`,tone:S.soot>=100?"bad":S.soot>=80?"sun":"mute"},{...under(car,S.soot>=100?"경고등이 켜졌어요":`${num(S.km)}km`,{tone:S.soot>=100?"bad":"mute"})}],V:[[160,0,40]]}; }},
      {n:"두 박자 엔진",k:"직접 해보기",h:"밸브 대신 벽의 구멍으로 숨 쉬어요",legend:"구멍이 열리는 때는 이 그림의 치수로 계산했어요.",
       b:`<p>피스톤이 오르내리며 벽의 <b>구멍</b>을 막고 열어요. 내려갈 때 한꺼번에 내보내고 채워서, <b>한 바퀴에 한 번씩</b> 폭발해요. 네 박자 엔진은 두 바퀴에 한 번이에요.</p>`,
       c:S=>{ const a=S.ta; return ctl(range("크랭크 각도","ta",Math.round(a),0,359,1,Math.round(a)+"°","꼭대기","한 바퀴")+GAP+playBtn("two","돌리기",16))+`<p>${a<EX0?"불붙은 기체가 피스톤을 힘껏 밀어내려요.":a<IN0?"오른쪽 배기 구멍이 먼저 열려 탄 가스가 빠져나가요.":a<=360-IN0?"왼쪽 구멍으로 새 공기가 밀려들며 탄 가스를 쓸어 내요.":a<=360-EX0?"새 공기 구멍은 닫혔지만 배기 구멍으로 조금 새어 나가요.":"구멍이 모두 막혔어요. 새 기체를 꾹 눌러요."}</p>`; },
       r:`가볍고 단순해서 예초기와 엔진 톱에 쓰여요. 대신 새 연료와 윤활유가 함께 새어 나가 매연이 많아요.`,
       scene:S=>{ const a=S.ta, k=280/343, x=v=>-20+v*k, w=[]; const e=cylO("cy",-20,0,{w:160,a,two:1,r:7,spark:a<12||a>350,fl:a<40?Math.max(.2,a/40):0,gas:a<EX0?"#f4a08a":a<IN0?"#c6ccd3":a<=360-EX0?"#cfe0ee":"var(--sun-l)",dots:a>=IN0&&a<=360-IN0?"aaxaaxax":a>360-IN0?"aafaafaa":a>40&&a<IN0?"xxxxxxxx":""}); const ln=(p,tone)=>({over:1,arrow:1,tone,p:p.map(([u,z])=>[x(u),30,z*k])}); if(exOpen(a)) w.push(ln([[90,193],[165,193]],"solid")); if(inOpen(a)) w.push(ln([[-79,90],[-79,186],[-28,206]],"acc")); return {B:[e],W:w,L:[{id:"ex",x:x(200),y:20,z:262*k,dy:0,text:exOpen(a)?"배기 구멍 열림":"배기 구멍 닫힘",tone:exOpen(a)?"sun":"mute"},{id:"in",x:x(-190),y:20,z:150*k,dy:0,text:inOpen(a)?"공기 구멍 열림":"공기 구멍 닫힘",tone:inOpen(a)?"":"mute"}],V:[[x(-230),20,80],[x(240),20,150],[-20,0,300]]}; }},
      {n:"배의 엔진",k:"직접 해보기",h:"집채만 한 엔진은 1분에 백 번 돌아요",legend:"널리 알려진 초대형 선박 엔진의 제원으로 계산했어요. 속은 단순하게 그렸어요.",
       b:`<p>큰 화물선도 <b>두 박자 디젤</b>을 써요. 통의 지름이 96cm, 피스톤이 움직이는 거리는 2.5m예요. 1분에 102번, 사람 걸음처럼 느긋하게 돌아요.</p>`,
       c:S=>ctl(range("실린더 수","nc",S.nc,6,14,1,S.nc+"개","6개","14개")+GAP+playBtn("ship","실제 빠르기로 돌리기",16))+`<p>실린더 하나가 약 1,800L, 5,720kW예요. 모두 <b>${num(S.nc*5720)}kW</b>로, 100kW 자동차 ${num(S.nc*57.2)}대의 힘이에요.</p>`,
       r:`천천히 크게 돌면 열이 벽으로 덜 새고 연료가 탈 시간도 넉넉해요. 그래서 열의 절반쯤을 일로 바꿔요.`,
       scene:S=>{ const e=part("machine2Cyl","cy",-60,-60,{two:1,inj:1,a:S.ba,r:9,w:190,d:60,h:330,fl:S.ba<50?Math.max(.2,S.ba/50):0,gas:S.ba<EX0?"#f4a08a":"#dbe9f5"}), p=part("person","me",70,-10,{h:42,w:26,d:26}), c=part("carO","car",190,-60,{w:112,d:46,h:38,m:"sun"}), pis=seq(S.nc,i=>{ const a=S.ba+i*360/S.nc*5, h=20+(slide(a)-85)*.42; return {id:"q"+i,x:-250+i*36,y:130,z:0,w:28,d:28,h,...CYL,tone:i%2?"":"acc"}; }); return {B:[e,p,c,...pis],L:[under(p,"사람",{dy:30}),under(c,"자동차"),{id:"ql",x:-250+18*S.nc,y:158,z:0,dy:40+0*S.nc,text:`피스톤 ${S.nc}개`,tone:"sun"},{id:"hl",x:-60,y:-60,z:330,dy:-24,text:"높이 약 13m"}],V:[[260,130,60],[-250,158,0]]}; }},
      {n:"로터리 엔진",k:"직접 해보기",h:"피스톤 없이 세모가 돌아요",legend:"세모와 통의 모양은 실제 식으로 그렸어요.",
       b:`<p>세모난 회전자가 땅콩 모양 통 속을 돌면 방 <b>세 개</b>가 커졌다 작아졌다 해요. 방마다 흡입, 압축, 폭발, 배기를 차례로 거쳐요.</p>`,
       c:S=>ctl(range("세모 돌리기","ro",Math.round(S.ro),0,359,1,Math.round(S.ro)+"°","처음","한 바퀴")+GAP+playBtn("rot","돌리기",16))+`<p>노란 점이 있는 방은 지금 <b>${PH[phase(S.ro,0)]}</b> 차례예요. 세모가 한 바퀴 돌 때 가운데 축은 세 바퀴 돌고, 폭발도 세 번 일어나요.</p>`,
       r:`작고 가볍고 떨림이 적어요. 대신 방이 길쭉해 열이 많이 새고, 꼭짓점에서 가스와 기름이 새기 쉬워 지금은 드물어요.`,
       scene:S=>{ const f=S.ro, c=cen(f), A=k=>{ const t=(f+120*k)*D; return [c[0]+RR*Math.cos(t),c[1]+RR*Math.sin(t)+RZ]; }, tone=["bad","dark","","sun"], m=(f+60)*D, at=(id,x,z,r,y,d,o)=>({id,x:x-r,y,z:z-r,w:2*r,d,h:2*r,...WHEEL,...o});
         const out=seq(48,i=>{ const t=i*7.5, h=hous(t), l=Math.hypot(...h); return [h[0]*(1+20/l),h[1]*(1+20/l)+RZ]; }), B=[prism("case",out,{y:-40,t:24,tone:"acc"}),{id:"pinA",x:52,y:-34,z:0,w:34,d:14,h:60,tone:""},{id:"pinB",x:-86,y:-34,z:0,w:34,d:14,h:60,tone:"dark"},{id:"plg",x:-6,y:-34,z:RZ+RR-RE+16,w:12,d:12,h:30,tone:"dark"}];
         seq(3,k=>B.push(prism("rm"+k,up(room(f,k)),{y:-16,t:5,tone:tone[phase(f,k)]+" thin"}))); B.push(prism("rotor",up([0,1,2].flatMap(k=>flank(f,k))),{y:-11,t:18,tone:"acc"}),at("ecc",c[0],c[1]+RZ,32,7,5,{tone:""}),at("shf",0,RZ,15,12,7,{tone:"dark"}),at("mk",c[0]+Math.cos(m)*52,c[1]+Math.sin(m)*52+RZ,6,7,4,{tone:"sun"}));
         const lab=[["폭발",-175,190],["배기",-165,60],["흡입",175,60],["압축",175,190]]; return {B,L:[...lab.map(([t,x,z],i)=>({id:"rl"+i,x,y:-16,z,dy:0,text:t,tone:phase(f,0)===i?"sun":"mute"})),{id:"pl",x:0,y:-28,z:RZ+RR-RE+46,dy:-22,text:"점화 플러그",tone:"mute"}],V:[[0,0,300],[0,0,-10]]}; }}
    ]};
})();

const COOLOIL=(()=>{
  const D=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>v.toFixed(1);
  const SHARE=[["바퀴로",.28,"acc"],["배기가스로",.34,"bad"],["식히는 물로",.28,"sun"],["겉면으로",.1,"steel"]], KW=l=>l*32.2/3.6;
  // 라디에이터: 바깥 35℃. 버릴 열(kW)과 지나가는 바람으로 물이 어디까지 뜨거워지는지 계산해요
  const wind=S=>.12+S.v/3.6*.25+(S.fan?3:0), heat=v=>4+18*(v/120)**2.5, hot=S=>35+heat(S.v)/(.16*wind(S)**.65), water=S=>Math.min(130,Math.max(90,hot(S)));
  const open=t=>clamp((t-85)/12,0,1);
  // 물이 끓는 온도(℃): 앙투안 식. more는 부동액을 반쯤 섞어 올라간 만큼
  const boil=(atm,mix)=>1730.63/(8.07131-Math.log10(760*atm))-233.426+(mix?7:0);
  // 기름의 끈적함(cSt): 40℃와 100℃ 값을 지나는 발터 식
  const OIL=[["0W-20",44,8.3],["5W-30",60,10.5],["10W-40",95,14.3]], LL=v=>Math.log10(Math.log10(v+.7)), nu=(k,t)=>{ const [,a,b]=OIL[k], x=T=>Math.log10(T+273), B=(LL(a)-LL(b))/(x(100)-x(40)); return 10**(10**(LL(a)-B*(x(t)-x(40))))-.7; };
  const road=(p,tone,dur=1.6,n=2)=>({p:p.map(q=>[...q,3]),tone:"road",flow:tone?go2(dur,tone,n):null});
  const cylO=(x,y,o)=>part("machine2Cyl","cy",x,y,{h:260,w:114,d:44,a:40,li:0,le:0,...o}), rad=(x,y,o)=>part("machine2Rad","rad",x,y,o);
  const pump=(x,y,a,o)=>part("fanO","pump",x,y,{w:66,h:66,d:30,n:6,a:Math.round(a),...o});
  const SPOT=[["펌프","엔진이 도는 힘으로 날개를 돌려 물을 밀어요. 멈추면 물이 고여 금세 뜨거워져요."],["엔진 속 물길","실린더 벽과 머리 속에 물이 지나는 틈이 있어요. 불 옆을 스치며 열을 받아 와요."],["라디에이터","얇은 관과 주름진 판이 바람에 열을 넘겨요. 물은 식어서 다시 엔진으로 가요."],["히터","뜨거운 물 일부를 차 안쪽 작은 판으로 보내요. 겨울 난방은 <b>엔진이 버린 열</b>이에요."]];
  const FLOW=[["기름통",0],["펌프",.3],["필터",.8],["크랭크와 막대",1.3],["밸브 쪽",2.2]], lit=(S,i)=>S.sec>=FLOW[i][1]&&(i===0||S.sec>0);
  const aged=S=>{ const k=S.km*1000*(S.use?2:1); return {dirt:clamp(k/150,0,100),add:clamp(100-k/130,0,100),level:clamp(1-S.km*1000/22000,0,1)}; };
  const WHAT=["계속 달리기","바로 뚜껑 열기","세우고 식히기"], coolT=m=>25+93*Math.exp(-m/32);
  return {id:"cooloil",title:"식히고 기름 치기",sub:"뜨거움과 문질러짐을 다스려야 엔진이 오래 살아요.",legend:SIM,key:"냉각수 라디에이터 서모스탯 부동액 엔진오일 점도 5W-30 오일 필터 과열",
    init:()=>({step:0,l:6,at:0,pa:0,v:0,fan:0,wt:70,sec:3,ot:20,t:0,km:5,use:0,do:2,wait:0}),
    enter:S=>{ S.t=0; }, changed:(S,k)=>{ if(k==="ot") S.t=0; },
    acts:{pump:(S,dt)=>{ S.pa=(S.pa+dt*220)%360; }, start:(S,dt)=>{ if(S.sec>=3) S.sec=0; S.sec=Math.min(3,S.sec+dt*.8); return S.sec<3; }, drop:(S,dt)=>{ if(S.t>=3) S.t=0; S.t=Math.min(3,S.t+dt); return S.t<3; }},
    goals:[["연료의 열이 가는 곳",0],["물이 열을 나르는 길",2],["알맞은 온도 지키기",3],["기름의 길과 끈적함",5],["기름 갈기와 과열 대처",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["타면서 나온 열",num(KW(S.l))+"kW",0],["물이 식힐 몫",num(KW(S.l)*.28)+"kW",1]];
      if(s===1) return [["지금 보는 곳",SPOT[S.at][0],1]];
      if(s===2) return [["지나가는 바람",`초속 ${f1(wind(S))}m`,0],["물 온도",water(S)>=130?"130℃ 넘음":`약 ${num(water(S))}℃`,water(S)>105]];
      if(s===3) return [["물 온도",S.wt+"℃",0],["문이 열린 정도",pct(open(S.wt)),1]];
      if(s===4) return [["시동 건 뒤",f1(S.sec)+"초",0],["기름이 닿은 곳",FLOW.filter((_,i)=>lit(S,i)).length+" / 5",1]];
      if(s===5) return OIL.map((o,k)=>[o[0],nu(k,S.ot)>=1e4?"물의 약 "+big(nu(k,S.ot))+"배":`물의 ${num(nu(k,S.ot))}배`,k===1]);
      if(s===6){ const a=aged(S); return [["때와 그을음",num(a.dirt)+"%",a.dirt>=70],["남은 첨가제",num(a.add)+"%",a.add<=30]]; }
      return [["물 온도",(S.do===2?num(coolT(S.wait)):118)+"℃",1],["뚜껑 닫으면 끓는점",`약 ${num(boil(2.1,1))}℃`,0],["열면",`약 ${num(boil(1,1))}℃`,1]]; },
    steps:[
      {n:"열의 행방",k:"직접 해보기",h:"연료의 열은 대부분 버려져요",legend:"나뉘는 몫은 휘발유 엔진의 대략적인 값이에요.",
       b:`<p>엔진은 난로이기도 해요. 연료가 낸 열 가운데 바퀴로 가는 건 <b>3분의 1이 안 되고</b>, 나머지는 배기가스와 식히는 물, 겉면으로 나가요.</p>`,
       c:S=>ctl(range("1시간에 쓰는 연료","l",S.l,2,20,1,S.l+"L","살살","힘껏"))+`<p>식히는 물이 치워야 할 열만 <b>${num(KW(S.l)*.28)}kW</b>예요. 1.5kW짜리 전기 주전자 ${num(KW(S.l)*.28/1.5)}개를 한꺼번에 켠 것과 같아요.</p>`,
       r:`안 식히면 몇 분 만에 피스톤이 부풀어 실린더에 눌어붙어요. 그렇다고 너무 차가워도 연료를 더 먹어요.`,
       scene:S=>{ const e=cylO(-250,0,{a:400,gas:"#f4a08a",water:.75}), B=SHARE.map(([t,k,m],i)=>part("bar","h"+i,-85+i*128,0,{h:Math.max(4,KW(S.l)*k*2.6),m,grow:1,w:64,d:58})); return {B:[e,...B],L:[under(e,"엔진"),...B.map((b,i)=>above(b,num(KW(S.l)*SHARE[i][1])+"kW",{tone:SHARE[i][2]==="steel"?"mute":SHARE[i][2]==="acc"?"":SHARE[i][2]})),...B.map((b,i)=>({...under(b,SHARE[i][0]),dy:52}))],V:[[35,0,160],[299,0,40]]}; }},
      {n:"물이 도는 길",k:"직접 해보기",h:"물이 열을 받아 바람에 넘겨요",legend:"물길을 알아보기 쉽게 펼쳐 그렸어요.",
       b:`<p>엔진 속 틈을 지난 <b>냉각수</b>가 열을 싣고 나와, 라디에이터에서 식은 뒤 다시 들어가요. 붉은 짐이 뜨거운 물, 초록 짐이 식은 물이에요.</p>`,
       c:S=>ctl(picks("어디를 볼까요?","at",SPOT.map(p=>p[0]),S.at)+GAP+playBtn("pump","펌프 돌리기",16))+`<p>${SPOT[S.at][1]}</p>`,
       r:`몇 분 동안 같은 물이 수십 번 돌아요. 초록이나 분홍 빛깔은 새는 곳을 쉽게 찾으라고 넣은 물감이에요.`,
       scene:S=>{ const on=i=>S.at===i, e=cylO(-110,-40,{a:40+S.pa,water:.7}), r=rad(170,-40,{w:140,h:112,t:.85,b:.2,m:on(2)?"sun":"navy"}), p=pump(30,125,S.pa,{m:on(0)?"sun":"acc"}), h=part("machine2Rad","heat",-270,70,{w:84,d:24,h:66,n:6,t:.85,b:.5,cap:0,m:on(3)?"sun":"steel"}); return {B:[e,r,p,h],L:[above(e,"엔진",{tone:on(1)?"sun":"mute"}),{...above(r,"라디에이터",{tone:on(2)?"sun":"mute"}),dy:-34},under(p,"펌프",{tone:on(0)?"sun":"mute"}),under(h,"히터",{tone:on(3)?"sun":"mute"})],W:[road([[-46,-40],[88,-40]],"bad",1.4),road([[170,-16],[170,125],[74,125]],"green",1.6),road([[-14,125],[-110,125],[-110,-8]],"green",1.6),road([[-176,-40],[-270,-40],[-270,50]],"bad",2,1)]}; }},
      {n:"바람 쐬기",k:"직접 해보기",h:"멈춰 서면 바람도 멈춰요",legend:"바깥 35℃, 에어컨은 끈 것으로 보고 어림한 계산이에요.",
       b:`<p>라디에이터는 <b>바람</b>이 지나야 열을 버려요. 달릴 때는 바람이 저절로 불지만, 꽉 막힌 여름 길에서는 어떨까요?</p>`,
       c:S=>ctl(picks("냉각 팬","fan",["멈추기","돌리기"],S.fan)+range("차의 빠르기","v",S.v,0,120,10,`시속 ${S.v}km`,"멈춤","고속도로"))+`<p>${water(S)>105?"바람이 없으니 열이 쌓여요. 이대로 두면 <b>과열</b>돼요. 팬을 돌려 보세요.":S.v===0?"팬이 바람을 만들어 줘서 서 있어도 괜찮아요.":S.fan?"바람이 넉넉해요. 이쯤이면 팬은 쉬어도 돼요.":"달리는 바람만으로 충분해요."}</p>`,
       r:`시동을 끈 뒤에도 팬이 혼자 돌 때가 있어요. 남은 열을 식히는 것이니 고장이 아니에요.`,
       scene:S=>{ const t=water(S), r=rad(-40,0,{w:200,h:150,d:34,t:clamp((t-40)/80,.4,1),b:clamp((t-60)/80,.15,.9)}), f=part("fanO","fan",-40,-75,{w:140,h:140,d:34,n:7,a:20,m:S.fan?"sun":"steel"}), k=clamp(wind(S)/6,0,1), b=part("bar","tp",200,0,{h:(t-20)*1.5,w:46,d:46,m:t>105?"bad":"acc",grow:1}); return {B:[f,r,b],L:[above(r,"라디에이터",{dy:-44}),above(b,t>=130?"130℃ 넘음":`${num(t)}℃`,{tone:t>105?"bad":"ok"}),under(b,"물 온도"),{id:"wl",x:-110,y:170,z:20,dy:22,text:wind(S)<.5?"바람이 없어요":"바람",tone:wind(S)<.5?"bad":"mute"}],W:k>.1?seq(3,i=>({...road([[-110+i*70,165],[-110+i*70,32]],"acc",2.6-1.6*k,2),arrow:1})):[],V:[[200,0,170],[-110,175,0]]}; }},
      {n:"온도 조절기",k:"직접 해보기",h:"뜨거워지면 녹아서 문을 밀어요",
       b:`<p>찬 엔진은 얼른 데워야 해요. 그래서 물이 차가울 때는 라디에이터로 가는 문을 닫아요. 통 속 <b>밀랍</b>이 녹아 부풀면 막대가 문을 밀어 올려요.</p>`,
       c:S=>ctl(range("물 온도","wt",S.wt,20,110,1,S.wt+"℃","찬 엔진","뜨거운 엔진"))+`<p>${open(S.wt)===0?"문이 닫혀 있어요. 물은 엔진 속만 맴돌며 금세 따뜻해져요.":open(S.wt)<1?`문이 <b>${pct(open(S.wt))}</b> 열렸어요. 식힌 물과 섞으며 온도를 맞춰요.`:"활짝 열려서 물을 모두 라디에이터로 보내요."}</p>`,
       r:`서모스탯이라고 해요. 열린 채 고장 나면 겨울에 히터가 미지근하고, 닫힌 채 고장 나면 과열돼요.`,
       scene:S=>{ const o=open(S.wt), z=o*30, C0=(id,r,zz,h,tone)=>({id,x:-r,y:-r,z:zz,w:2*r,d:2*r,h,...CYL,tone}), e=cylO(-230,0,{h:220,w:97,d:37,water:clamp((S.wt-20)/90,0,1)}), r=rad(230,0,{w:120,h:104,t:o?.8:.1,b:.1}), sp=part("springO","spr",0,0,{w:64,d:64,h:70,s:1-o*.62,z:86+z}); return {B:[e,r,C0("wax",22,0,46,"sun"),C0("stem",7,46,34+z,""),C0("seat",50,66,8,"acc"),C0("valve",36,76+z,9,"dark"),sp,C0("cap",40,158,7,"")],L:[{id:"wl",x:0,y:0,z:0,dy:40,text:o?"녹은 밀랍":"굳은 밀랍",tone:o?"sun":"mute"},{id:"vl",x:0,y:0,z:165,dy:-32,text:o?`문 열림 ${pct(o)}`:"문 닫힘",tone:o?"ok":""},under(e,`${S.wt}℃`,{tone:S.wt>85?"bad":"mute"}),under(r,"라디에이터")],W:[road([[-170,-10],[-62,-10]],S.wt>50?"bad":"acc",1.6),{...road([[62,-10],[156,-10]],o?"bad":null,2.6-1.4*o),tone:o?"road":"mute"},{...road([[-40,62],[-40,120],[-230,120],[-230,30]],o<1?(S.wt>50?"bad":"acc"):null,1.6+o),tone:o<1?"road":"mute"}]}; }},
      {n:"기름 길",k:"직접 해보기",h:"기름은 올라갔다가 흘러내려요",legend:"닿는 시간은 설명을 위해 만든 예시예요.",
       b:`<p>바닥의 기름통에서 펌프가 기름을 빨아올려요. <b>필터</b>를 지나 크랭크와 밸브까지 밀어 넣으면, 할 일을 마친 기름은 저절로 흘러내려요.</p>`,
       c:S=>ctl(range("시동 건 뒤 지난 시간","sec",+f1(S.sec),0,3,.1,f1(S.sec)+"초","시동","3초")+GAP+playBtn("start","시동 걸기",16))+`<p>${S.sec===0?"밤새 서 있던 엔진이에요. 기름이 모두 바닥에 내려와 있어요.":S.sec<2.2?"아직 맨 위까지 못 갔어요. <b>이 몇 초</b>에 엔진이 유난히 많이 닳아요.":"구석구석 기름이 닿았어요. 이제 쇠끼리 직접 문지르지 않아요."}</p>`,
       r:`그래서 시동 걸자마자 세게 밟지 않는 게 좋아요. 달리다 빨간 기름 경고등이 켜지면 바로 세우고 시동을 꺼요.`,
       scene:S=>{ const on=i=>lit(S,i), k=300/343, X=x=>-70+x*k, e=cylO(-70,-10,{h:300,w:131,d:50,z:34,a:40+(S.sec>0?S.sec*900%720:0),oil:"#d9a22f"}), pan=part("pad","pan",-70,-10,{w:170,d:84,h:30,m:"sun",z:0}), g1=part("gearO","g1",95,60,{w:58,h:58,d:24,T:10,a:S.sec*200%360,m:on(1)?"sun":"iron"}), g2=part("gearO","g2",146,60,{w:58,h:58,d:24,T:10,a:-S.sec*200%360+18,m:on(1)?"sun":"iron"}), fl={id:"fil",x:212,y:-34,z:0,w:60,d:60,h:88,...CYL,tone:on(2)?"sun":""}, y=18, tone=i=>on(i)?"sun":"mute", w=(p,i)=>({over:1,tone:on(i)?"sun":"mute",p}), zc=34+62*k, zh=34+296*k;
         return {B:[pan,e,g1,g2,fl],L:[{id:"o0",x:-70,y:32,z:0,dy:40,text:"기름통",tone:tone(0)},{id:"o1",x:120,y:72,z:0,dy:36,text:"펌프",tone:tone(1)},{id:"o2",x:242,y:-4,z:88,dy:-34,text:"필터",tone:tone(2)},{id:"o3",x:X(-128),y,z:zc,dy:0,text:"크랭크",tone:tone(3)},{id:"o4",x:X(-122),y,z:zh,dy:0,text:"밸브",tone:tone(4)}],W:[road([[20,40],[62,60]],on(1)?"sun":null,1,1),road([[180,60],[242,60],[242,34]],on(2)?"sun":null,1.2,1),w([[242,-34,80],[242,-34,zc+34],[X(74),y,zc+34],[X(14),y,zc]],3),w([[X(74),y,zc+34],[X(74),y,zh],[X(40),y,zh]],4)],V:[[X(-180),y,zh],[242,40,0]]}; }},
      {n:"끈적함",k:"직접 해보기",h:"추우면 꿀처럼, 뜨거우면 묽게",legend:"대표적인 기름의 값으로 계산했어요. 추운 쪽 값은 어림이에요.",
       b:`<p>세 가지 기름에 같은 쇠구슬을 떨어뜨려요. 너무 끈적하면 늦게 퍼지고, 너무 묽으면 쇠 사이를 못 벌려요. 이 끈적함을 <b>점도</b>라고 해요.</p>`,
       c:S=>ctl(range("기름 온도","ot",S.ot,-30,120,10,S.ot+"℃","한겨울","달리는 중")+GAP+playBtn("drop","구슬 떨어뜨리기",16))+`<p>${S.ot<0?"숫자 뒤의 W는 겨울(winter)이에요. <b>앞 숫자가 작을수록</b> 추위에 덜 굳어요.":S.ot<80?"아직 끈적한 편이에요. 엔진이 데워지면 훨씬 묽어져요.":"<b>뒤 숫자가 클수록</b> 뜨거울 때 덜 묽어져요. 세 기름의 차이도 줄었어요."}</p>`,
       r:`비싼 기름보다 설명서에 적힌 번호가 먼저예요. 엔진의 틈이 그 끈적함에 맞춰 만들어졌어요.`,
       scene:S=>{ const B=[], L=[]; OIL.forEach((o,k)=>{ const x=-170+k*170, v=nu(k,S.ot), p=Math.min(1,S.t/(.012*v+.25)), R=42; B.push({id:"t"+k,x:x-R,y:-R,z:0,w:2*R,d:2*R,h:170,...CYL,tone:"sun"},{id:"lid"+k,x:x-R-3,y:-R-3,z:170,w:2*R+6,d:2*R+6,h:6,...CYL,tone:"dark"},{id:"win"+k,x:x-16,y:R-2,z:14,w:32,d:5,h:146,tone:"thin"},{id:"b"+k,x:x-11,y:R+3,z:138-120*p,w:22,d:2,h:22,...WHEEL,tone:"dark"}); L.push({id:"n"+k,x,y:0,z:176,dy:-36,text:o[0],tone:k===1?"sun":""},{id:"v"+k,x,y:0,z:0,dy:58,text:`물의 ${v>=1e4?big(v):num(v)}배`,tone:"mute"}); }); return {B,L}; }},
      {n:"기름 갈기",k:"직접 해보기",h:"기름은 닳고 더러워지고 줄어요",legend:"변하는 빠르기는 설명을 위해 만든 예시예요. 실제 주기는 설명서를 따라요.",
       b:`<p>기름은 때를 씻어 품고, <b>첨가제</b>로 녹과 산을 막아요. 달릴수록 때는 늘고 첨가제는 줄어요. 긴 자는 기름을 찍어 보는 <b>기름 게이지</b>예요.</p>`,
       c:S=>{ const a=aged(S); return ctl(picks("주로 어떻게 타나요?","use",["먼 거리","짧은 거리 자주"],S.use)+range("기름을 간 뒤 달린 거리","km",S.km,0,20,1,num(S.km*1000)+"km","새 기름","2만km"))+`<p>${a.dirt>=70?"이제 갈 때가 지났어요. <b>기름과 필터를 함께</b> 갈아요.":a.level<.45?"양이 줄었어요. 아래 눈금 밑으로 내려가기 전에 채워요.":S.use?"엔진이 덜 데워진 채 멈추면 물기와 연료가 기름에 섞여서 빨리 상해요.":"아직 괜찮아요. 가끔 게이지로 양만 살펴봐요."}</p>`; },
       r:`빛깔이 까매도 때를 잘 품고 있다는 뜻일 수 있어요. 색보다 달린 거리와 기간을 먼저 봐요.`,
       scene:S=>{ const a=aged(S), dm=a.dirt<35?"sun":a.dirt<70?"card":"navy", e=cylO(-210,0,{h:280,w:122,d:47,a:60,oil:a.dirt<35?"#e8b23c":a.dirt<70?"#8f5f22":"#2c2520"}), z=v=>30+v*110, st={id:"stk",x:-14,y:-6,z:14,w:28,d:8,h:212,tone:""}, wet={id:"wet",x:-14,y:2,z:14,w:28,d:5,h:z(a.level)-14,tone:a.dirt<70?"sun":"dark"}, ring={id:"ring",x:-22,y:-8,z:226,w:44,d:12,h:44,...WHEEL,tone:"sun"}, mk=(id,v)=>({id,x:-20,y:3,z:z(v)-2,w:40,d:6,h:4,tone:"bad"}), dr=part("drumO","new",245,0,{w:90,d:90,h:100,m:dm}); return {B:[e,st,wet,ring,mk("mF",1),mk("mL",.27),dr],L:[under(e,"엔진"),{id:"F",x:80,y:6,z:z(1),dy:0,text:"가득",tone:"mute"},{id:"Lw",x:80,y:6,z:z(.27),dy:0,text:"모자람",tone:a.level<.45?"bad":"mute"},above(dr,a.dirt<35?"맑아요":a.dirt<70?"흐려졌어요":"갈아 주세요",{tone:a.dirt<70?"mute":"bad"}),under(dr,"꺼내 본 기름")],V:[[0,0,280]]}; }},
      {n:"과열 경고",k:"직접 해보기",h:"온도 바늘이 빨간 곳에 닿았어요",legend:"끓는점은 계산값이고, 식는 빠르기는 만든 예시예요.",
       b:`<p>냉각수는 <b>뚜껑으로 눌러</b> 둬서 100℃를 넘어도 안 끓어요. 지금 물은 118℃예요. 무엇을 할까요?</p>`,
       c:S=>ctl(picks("어떻게 할까요?","do",WHAT,S.do)+(S.do===2?range("시동을 끄고 기다린 시간","wait",S.wait,0,60,5,S.wait+"분","방금","1시간"):""))+`<p>${S.do===0?"몇 분만 더 달려도 실린더 머리가 휘어 큰 수리가 돼요. <b>멈추는 게 먼저예요.</b>":S.do===1?`누르던 힘이 사라지면 끓는점이 ${num(boil(1,1))}℃로 뚝 떨어져요. 물이 한꺼번에 끓어 솟아 <b>크게 데어요.</b>`:coolT(S.wait)>50?"안전한 곳에 세우고 시동을 껐어요. 잘했어요. 뚜껑은 아직 <b>만지지 마세요.</b>":"이제 충분히 식었어요. 통의 양을 보고, 도움을 받아 새는 곳을 찾아요."}</p>`,
       r:`당장 세울 곳이 없으면 에어컨을 끄고 히터를 세게 틀면 열을 조금 더 버릴 수 있어요. 어디까지나 잠깐이에요.`,
       scene:S=>{ const t=S.do===2?coolT(S.wait):118, bad=S.do<2, up=S.do===1, r=rad(-60,0,{w:210,h:150,d:44,cap:0,t:clamp((t-20)/95,0,1),b:clamp((t-30)/110,0,1)}), cap={id:"cap",x:-80+(up?90:0),y:-20,z:150+(up?70:0),w:40,d:40,h:12,...CYL,tone:"sun"}, st=up?seq(7,i=>({id:"s"+i,x:-60+[-14,10,-4,22,-26,6,-12][i]-15,y:[4,-8,10,0,-6,6,-2][i]-15,z:158+i*17,w:22+i*3,d:22+i*3,h:15,...CYL,tone:"thin"})):[], car=part("carO","car",190,-10,{w:170,d:76,h:76,m:bad?"bad":"acc"}); return {B:[r,cap,...st,car],L:[{...under(r,up?"끓어 솟아요!":`물 ${num(t)}℃`,{tone:up||t>105?"bad":t>50?"sun":"ok"}),dy:88},above(car,S.do===0?"계속 달리는 중":S.do===1?"성급했어요":S.wait<5?"막 세웠어요":`${S.wait}분 식히는 중`,{tone:bad?"bad":"ok",dy:-22})],V:[[-60,0,290]]}; }}
    ]};
})();

/* ───── 처음 두 레슨에 이어 붙이는 단계 ───── */
{ // 배기량
  const one=S=>Math.PI/4*S.bo*S.bo*S.sk/1000, all=S=>one(S)*4;
  more(KEEP["four-stroke"],{init:{bo:80,sk:80},goals:[["배기량 계산하기",0]],steps:[
    {n:"배기량",k:"직접 해보기",h:"엔진이 한 번에 마시는 양이에요",legend:"통과 우유갑을 같은 비율로 그리고 실제로 계산했어요.",
     b:`<p>피스톤이 내려가며 비우는 자리를 모두 더한 것이 <b>배기량</b>이에요. ‘2,000cc 차’라면 우유 1L 두 갑만큼 마신다는 뜻이에요. 네 기통으로 볼게요.</p>`,
     c:S=>ctl(range("통의 지름","bo",S.bo,60,110,1,S.bo+"mm","가늘게","굵게")+range("피스톤이 움직이는 거리","sk",S.sk,60,110,1,S.sk+"mm","짧게","길게"))+`<p>${S.bo>S.sk+5?"굵고 짧은 통이에요. 피스톤이 짧게 움직여서 <b>빨리 돌기</b> 좋아요.":S.sk>S.bo+5?"가늘고 긴 통이에요. 천천히 돌며 <b>알뜰하게</b> 쓰기 좋아요.":"지름과 거리가 비슷해요. 두루 무난해서 많이 쓰는 모양이에요."}</p>`,
     r:`1분에 2,000번 돌면 두 바퀴에 한 번씩 마시니, 2L 엔진은 1분에 공기 2,000L쯤을 들이켜요.`,
     hud:S=>[["실린더 하나",num(one(S))+"cc",0],["네 개 모두",num(all(S))+"cc",1]],
     scene:S=>{ const L=all(S)/1000, B=[], n=Math.ceil(L-.02); for(let i=0;i<4;i++){ const x=-190+i*127, r=S.bo/2; B.push({id:"q"+i,x:x-r,y:95-r,z:0,w:S.bo,d:S.bo,h:14,...CYL,tone:"acc"},{id:"v"+i,x:x-r,y:95-r,z:14,w:S.bo,d:S.bo,h:S.sk,...CYL,tone:"sun"}); } for(let i=0;i<n;i++){ const f=Math.min(1,L-i), x=-170+i*100; B.push({id:"mk"+i,x:x-35,y:-105,z:0,w:70,d:70,h:Math.max(6,205*f),tone:"",face:f>.45?"1L":"",fs:24,grow:1}); }
       return {B,L:[{id:"ml",x:-170+(n-1)*50,y:-70,z:205,dy:-26,text:`우유 ${L.toFixed(1)}갑`},{id:"cl",x:0,y:95,z:0,dy:98,text:`네 통 ${num(all(S))}cc`,tone:"sun"}],V:[[-170,-70,240],[250,95,0]]}; }}
  ]});
}
{ // 떨림과 한 통의 크기
  const D=Math.PI/180, R=26, Q=72, sl=d=>R*Math.cos(d*D)+Math.sqrt(Q*Q-(R*Math.sin(d*D))**2), acc=d=>-(sl(d+1)-2*sl(d)+sl(d-1))/(R*D*D);
  const SH=[["1개",[0]],["2개",[0,180]],["4개",[0,180,180,0]],["4개 + 균형추",[0,180,180,0],1],["6개",[0,120,240,240,120,0]]], A2=(acc(0)+acc(180))/2;
  const net=(k,a)=>SH[k][1].reduce((s,p)=>s+acc(a+p),0)/SH[k][1].length-(SH[k][2]?A2*Math.cos(2*a*D):0), top=memo(k=>Math.max(...seq(360,a=>Math.abs(net(k,a)))));
  const NN=[2,3,4,6,8], per=S=>S.V*100/NN[S.nn], bore=S=>Math.cbrt(4*per(S)/Math.PI)*10, wall=S=>Math.cbrt(500/per(S)), rpm=S=>Math.round(20*60/(2*bore(S)/1000)/100)*100;
  more(KEEP.cylinders,{init:{sh:0,V:20,nn:2},goals:[["서로 떨림을 지우기",0],["실린더 하나의 알맞은 크기",1]],steps:[
    {n:"떨림 지우기",k:"직접 해보기",h:"오르내리는 무게가 엔진을 흔들어요",legend:"피스톤 무게가 모두 같다고 보고 계산했어요.",
     b:`<p>피스톤은 위에서 멈췄다가 아래로 내달려요. 그때마다 엔진을 <b>흔드는 힘</b>이 생겨요. 다른 피스톤이 반대로 움직이면 서로 지워져요.</p>`,
     c:S=>ctl(picks("실린더 수","sh",SH.map(s=>s[0]),S.sh)+GAP+playBtn("spin","돌리기",16))+`<p>${["힘을 지워 줄 짝이 없어서 엔진 전체가 덜덜 떨려요.","하나가 오를 때 하나가 내려가 크게 지워요. 두 배 빠른 잔떨림은 남아요.","둘씩 짝을 지어도 잔떨림은 그대로예요. 위쪽 반 바퀴가 아래쪽보다 급하기 때문이에요.","두 배로 빨리 도는 <b>균형추</b>가 반대로 흔들어 잔떨림까지 지워요.","120°씩 어긋난 여섯 개는 균형추 없이도 <b>저절로 거의 다 지워져요.</b>"][S.sh]}</p>`,
     r:`2,000cc 안팎의 네 기통 엔진에는 이런 균형추를 단 것이 많아요. 떨림이 적으면 운전하는 사람도 덜 지쳐요.`,
     hud:S=>[["실린더",SH[S.sh][1].length+"개",0],["남은 흔들림",pct(top(S.sh)/top(0)),1]],
     scene:S=>{ const P2=SH[S.sh][1], n=P2.length, up=net(S.sh,S.a)*7, zc=66, B=[], sp=n>4?46:58; P2.forEach((p,i)=>{ const a=S.a+p, y=-20+(i-(n-1)/2)*sp, z=zc+sl(a)+up, px=-130+R*Math.sin(a*D), pz=zc+R*Math.cos(a*D)+up; B.push({id:"kw"+i,x:-166,y:y-14,z:zc-36+up,w:72,d:12,h:72,...WHEEL},{id:"kp"+i,x:-154,y:y-16,z:z-14,w:48,d:26,h:34,tone:"acc"},rod("kr"+i,[px,pz],[-130,z],{width:12,y:y+10,t:6,tone:"sun"})); });
       if(SH[S.sh][2]) [[-168,1],[-92,-1]].forEach(([x,s],j)=>B.push(prism("bw"+j,seq(13,i=>{ const t=(2*S.a*s+180)*D+(i/12-.5)*Math.PI; return [x+20*Math.sin(t),26+up+20*Math.cos(t)]; }),{y:110,t:16,tone:"dark"}),{id:"bs"+j,x:x-6,y:126,z:20+up,w:12,d:6,h:12,...WHEEL,tone:"sun"}));
       const b={id:"board",x:60,y:-30,z:30,w:300,d:8,h:180}, X=t=>b.x+12+(b.w-24)*t, Z=v=>b.z+b.h/2+v*56, pl=(id,f,m,tone)=>({over:1,tone,p:seq(m+1,i=>[X(i/m),-21,Z(f(i/m))])}); B.push(b,{id:"now",x:X((S.a%360)/360)-8,y:-22,z:Z(net(S.sh,S.a))-8,w:16,d:5,h:16,...WHEEL,tone:"sun"});
       return {B,W:[pl("z",()=>0,1,"mute"),pl("f",t=>net(S.sh,t*360),90,"bad")],L:[{id:"gt",x:b.x+90,y:-22,z:b.z+b.h,dy:-20,text:"엔진을 흔드는 힘"},...(SH[S.sh][2]?[{id:"en",x:-130,y:118,z:0,dy:44,text:"균형추",tone:"sun"}]:[])],V:[[-130,-160,190],[-130,140,-10]]}; }},
    {n:"하나의 크기",k:"직접 해보기",h:"하나가 500cc쯤일 때 알맞아요",legend:"통의 지름과 높이가 같고, 피스톤은 평균 초속 20m까지라고 보고 계산했어요.",
     b:`<p>실린더는 많을수록 좋을까요? 같은 크기를 잘게 나누면 <b>벽</b>이 늘어 열이 많이 새고 부품도 늘어요. 너무 크면 피스톤이 무거워 빨리 못 돌아요.</p>`,
     c:S=>{ const p=per(S); return ctl(range("엔진 전체의 크기","V",S.V,6,60,2,num(S.V*100)+"cc","600cc","6,000cc")+picks("실린더 수","nn",NN.map(n=>n+"개"),S.nn))+`<p>하나에 <b>${num(p)}cc</b>. ${p<290?"너무 잘아요. 새는 열과 마찰이 커서 손해예요.":p<=620?"자동차 엔진에서 흔히 보는 크기예요.":"꽤 커요. 불이 끝까지 번지는 데 오래 걸려 천천히 돌 때만 어울려요."}</p>`; },
     r:`그래서 1,000cc 차는 세 개, 2,000cc 차는 네 개, 3,000cc 차는 여섯 개가 많아요.`,
     hud:S=>[["500cc와 견준 벽 넓이",wall(S).toFixed(2)+"배",wall(S)>1.2],["돌 수 있는 한계",`1분에 ${num(rpm(S))}번쯤`,1]],
     scene:S=>{ const n=NN[S.nn], b=bore(S)*.9, rows=n>4?2:1, col=n/rows, g=b+26, B=[]; for(let i=0;i<n;i++){ const x=(i%col-(col-1)/2)*g, y=(Math.floor(i/col)-(rows-1)/2)*g, t=.2*b+b*(.5+.5*Math.cos((S.a+i*720/n)*D))*.9; B.push({id:"cp"+i,x:x-b/2,y:y-b/2,z:0,w:b,d:b,h:t,...CYL,tone:"acc"},{id:"cg"+i,x:x-b/2,y:y-b/2,z:t,w:b,d:b,h:1.2*b-t,...CYL,tone:"sun"}); }
       return {B,L:[{id:"pc",x:0,y:0,z:1.2*b,dy:-(rows*g+col*g)/4-22,text:`${num(per(S))}cc × ${n}개`,tone:per(S)>=290&&per(S)<=620?"ok":"mute"}],V:[[-200,0,0],[200,0,0],[0,0,150]]}; }}
  ]});
}
