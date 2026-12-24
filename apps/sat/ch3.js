"use strict";
/* ═════════ 3장 GPS와 위치 찾기 ═════════ */

/* ───── 새 부품 (3장) ───── */
// GPS 위성: 가운데 몸체, 양옆 태양 전지판, 위에 안테나. m 몸체 색, st:"off" 꺼짐, st:"bad" 고장
ART.sat3Sat=(w,d,h,o)=>{
  const off=o.st==="off", body=off?MAT.off:MAT[o.m||"sun"], cell=off?MAT.off:["#7d9fe0","#3459a6","#243f78"], ww=w*.33, pz=h*.42, pt=Math.max(3,h*.08);
  const wing=x0=>{ let s=cube(x0,d*.12,pz,ww,d*.76,pt,cell); for(let i=1;i<4;i++) s+=line([[x0+ww*i/4,d*.12,pz+pt],[x0+ww*i/4,d*.88,pz+pt]],"rgba(255,255,255,.5)",1.1); return s+line([[x0,d*.5,pz+pt],[x0+ww,d*.5,pz+pt]],"rgba(255,255,255,.5)",1.1); };
  let s=wing(0)+line([[ww,d*.5,pz+pt/2],[w*.37,d*.5,pz+pt/2]],"var(--outline)",2.4);
  s+=cube(w*.37,d*.08,h*.12,w*.26,d*.84,h*.62,body)+onF(w*.41,h*.22,w*.18,h*.36,d*.92,"rgba(255,255,255,.3)")+onR(d*.2,h*.22,d*.6,h*.36,w*.63,"rgba(0,0,0,.08)");
  s+=cyl(w*.5,d*.5,h*.74,Math.min(w*.1,d*.3),h*.12,off?MAT.off:MAT.white);
  s+=line([[w*.63,d*.5,pz+pt/2],[w-ww,d*.5,pz+pt/2]],"var(--outline)",2.4)+wing(w-ww);
  if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,h*.5,30,"#ff6b57",4.5);
  return s;
};
SIZE.sat3Sat=[120,40,44];
// 위성 신호를 받는 안테나: 세 다리 받침(측량) 또는 base:1 콘크리트 받침(기준국). 위에 둥근 안테나
ART.sat3Ant=(w,d,h,o)=>{
  const cx=w/2, cy=d/2, top=h*.8, q=v=>v.toFixed(1), off=o.st==="off", z0=o.base?h*.1:top*.5;
  let s=disc(cx,cy,0,w*.44,"rgba(20,30,50,.14)",NOL);
  if(o.base) s+=cube(w*.18,d*.18,0,w*.64,d*.64,h*.1,MAT.steel);
  else for(const [a,b] of [[w*.06,d*.5],[w*.78,d*.1],[w*.78,d*.9]]) s+=line([[a,b,0],[cx,cy,top*.55]],"var(--outline)",4)+line([[a,b,0],[cx,cy,top*.55]],"#d2a868",2);
  s+=line([[cx,cy,z0],[cx,cy,top]],"var(--outline)",5.5)+line([[cx,cy,z0],[cx,cy,top]],"#dfe6ee",3);
  s+=cyl(cx,cy,top,w*.38,h*.06,off?MAT.off:MAT[o.m||"white"]);
  const [a,b]=P(cx,cy,top+h*.06), rx=w*.26*RX, ry=w*.26*RY;
  s+=`<path d="M${q(a-rx)} ${q(b)}A${q(rx)} ${q(rx*.72)} 0 0 1 ${q(a+rx)} ${q(b)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a-rx)} ${q(b)}Z" style="fill:${off?"#c9cfd6":"#f4f7fb"}"/>`;
  const [e,f]=P(cx,cy+w*.38,top+h*.03); return s+`<circle class="n" cx="${q(e)}" cy="${q(f)}" r="2.8" style="fill:${LED[o.st||"ok"]}"/>`;
};
SIZE.sat3Ant=[60,60,96];
// 지구: 바다와 대륙이 있는 공. spin(도)으로 돌리고, dot:1이면 한반도에 노란 점
{
  const LAND=[[-165,65,-140,70,-110,72,-85,70,-75,62,-62,55,-66,45,-76,35,-81,26,-90,30,-97,26,-97,18,-88,16,-83,9,-79,8,-86,13,-105,20,-115,31,-124,40,-125,49,-137,58,-155,59,-165,55],
    [-79,8,-62,11,-50,0,-35,-6,-40,-22,-53,-34,-66,-55,-74,-44,-71,-18,-81,-5],
    [-17,15,-10,30,-5,36,10,37,32,31,43,12,51,11,40,-15,33,-27,20,-35,12,-18,9,4,-8,5],
    [-9,37,-9,43,0,50,8,57,25,60,30,70,60,70,100,77,140,72,180,68,170,60,160,55,140,52,135,44,129,35,126,35,125,38,122,40,122,30,110,20,105,10,100,14,92,21,80,10,72,20,57,25,50,30,44,30,36,36,27,40,15,45,10,44,3,43],
    [114,-22,130,-12,142,-11,153,-28,146,-39,132,-32,115,-34],[-45,60,-20,70,-20,80,-60,82,-70,77,-55,68],[130,32,135,34,141,38,142,43,140,41,135,35]];
  ART.sat3Earth=(w,d,h,o)=>{
    const Rw=h/2, [cx,cy]=P(w/2,d/2,Rw), r=Rw*RX, q=v=>v.toFixed(1), sp=(o.spin??-82)*Math.PI/180;
    const at=(lon,lat)=>{ const l=lon*Math.PI/180+sp, f=lat*Math.PI/180, v=[Math.cos(f)*Math.cos(l),Math.cos(f)*Math.sin(l),Math.sin(f)], [dx,dy]=P(v[0]*Rw,v[1]*Rw,v[2]*Rw), vis=v[0]+v[1]+v[2]>0, k=vis?1:r/Math.max(1e-6,Math.hypot(dx,dy)); return [cx+dx*k,cy+dy*k,vis]; };
    let s=`<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:#6fb0e6"/>`;
    for(const c of LAND){ const a=[]; for(let i=0;i<c.length;i+=2) a.push(at(c[i],c[i+1])); if(a.some(p=>p[2])) s+=`<path class="k" d="M${a.map(p=>q(p[0])+" "+q(p[1])).join("L")}Z" style="fill:#86c995"/>`; }
    const eq=seq(73,i=>at(i*5,0)).filter(p=>p[2]); if(eq.length>1) s+=`<path class="i" d="M${eq.map(p=>q(p[0])+" "+q(p[1])).join("L")}" style="fill:none;stroke:rgba(255,255,255,.6);stroke-width:1.4"/>`;
    s+=`<ellipse class="n" cx="${q(cx-r*.38)}" cy="${q(cy-r*.42)}" rx="${q(r*.22)}" ry="${q(r*.13)}" style="fill:rgba(255,255,255,.35)"/>`;
    if(o.dot){ const [x,y,vis]=at(127,37); if(vis) s+=`<circle cx="${q(x)}" cy="${q(y)}" r="4.2" style="fill:var(--sun)"/>`; }
    return s;
  };
  SIZE.sat3Earth=[120,120,120];
}

/* ───── 위성 무리 ───── */
const CONSTEL=(()=>{
  const R=6371, MU=398600.4418, WE=7.2921159e-5, D=Math.PI/180, K=Math.SQRT1_2, LA=37.57*D, LO=126.98*D;
  const NS=[6,12,18,24,30], MK=[0,10,20];
  const SYS=[["GPS",6,4,20200,55,"sun"],["GLONASS",3,8,19100,64.8,"bad"],["Galileo",3,8,23222,56,"acc"],["BeiDou",3,8,21528,55,"green"]];
  // 위성을 궤도 면마다 고르게 놓아요 (면 사이에 조금씩 엇갈리게)
  const shell=(pl,per,h,inc,tag=0)=>{ const r=R+h, n=Math.sqrt(MU/r**3), o=[]; for(let p=0;p<pl;p++) for(let j=0;j<per;j++) o.push({O:p*2*Math.PI/pl+tag*.37,i:inc*D,u:(j+p/pl)*2*Math.PI/per+tag*.9,r,n,p,s:tag}); return o; };
  const eci=(s,t)=>{ const u=s.u+s.n*t, cu=Math.cos(u), su=Math.sin(u), cO=Math.cos(s.O), sO=Math.sin(s.O), ci=Math.cos(s.i), si=Math.sin(s.i); return [s.r*(cO*cu-sO*su*ci),s.r*(sO*cu+cO*su*ci),s.r*su*si]; };
  // 서울에서 본 방위각과 높이각(도). t초 동안 지구도 돌아요
  const look=(s,t)=>{ const g=eci(s,t), th=LO+WE*t, cl=Math.cos(LA), sl=Math.sin(LA), ct=Math.cos(th), st=Math.sin(th), up=[cl*ct,cl*st,sl], d=[g[0]-R*up[0],g[1]-R*up[1],g[2]-R*up[2]], L=Math.hypot(...d), e=-d[0]*st+d[1]*ct, nn=-d[0]*sl*ct-d[1]*sl*st+d[2]*cl; return [Math.atan2(e,nn)/D,Math.asin((d[0]*up[0]+d[1]*up[1]+d[2]*up[2])/L)/D]; };
  const ALL=SYS.flatMap((s,k)=>shell(s[1],s[2],s[3],s[4],k)), GPS=ALL.filter(s=>s.s===0);
  const day=memo(n=>{ const ss=shell(6,n/6,20200,55), hr=[]; let all=0, min=99, low=0; for(let k=0;k<144;k++){ const v=ss.filter(s=>look(s,k*600)[1]>10).length, h=Math.floor(k/6); hr[h]=Math.min(hr[h]??99,v); all+=v; min=Math.min(min,v); if(v<4) low++; } return {hr,avg:all/144,min,low:low/6}; });
  const avgSys=memo(k=>{ const ss=ALL.filter(s=>s.s===k); let a=0; for(let i=0;i<144;i++) a+=ss.filter(s=>look(s,i*600)[1]>10).length; return a/144; });
  const dop=list=>{ if(list.length<4) return null; const A=seq(4,()=>[0,0,0,0]); for(const [az,el] of list){ const a=az*D, e=el*D, g=[-Math.cos(e)*Math.sin(a),-Math.cos(e)*Math.cos(a),-Math.sin(e),1]; for(let i=0;i<4;i++) for(let j=0;j<4;j++) A[i][j]+=g[i]*g[j]; }
    const M=A.map((r,i)=>[...r,...[0,1,2,3].map(j=>i===j?1:0)]); for(let c=0;c<4;c++){ let p=c; for(let r=c+1;r<4;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r; if(Math.abs(M[p][c])<1e-12) return null; [M[c],M[p]]=[M[p],M[c]]; const v=M[c][c]; for(let k=0;k<8;k++) M[c][k]/=v; for(let r=0;r<4;r++) if(r!==c){ const f=M[r][c]; for(let k=0;k<8;k++) M[r][k]-=f*M[c][k]; } }
    return Math.sqrt(M[0][4]+M[1][5]+M[2][6]); };
  const f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), hm=T=>{ let h=Math.floor(T), m=Math.round((T-h)*60); if(m===60){ h++; m=0; } return `${h}시간 ${m}분`; };
  const period=h=>2*Math.PI*Math.sqrt((R+h)**3/MU)/3600, cap=h=>(1-R/(R+h))/2;
  // 하늘 그림: 북쪽은 화면 위, 동쪽은 화면 오른쪽
  const sky=(az,el,r=240)=>{ const c=r*Math.cos(el*D), a=az*D; return [c*(Math.sin(a)-Math.cos(a))*K,-c*(Math.sin(a)+Math.cos(a))*K,r*Math.sin(el*D)]; };
  const flat=(az,el)=>{ const [x,y]=sky(az,0,(90-el)/90*200); return [x,y]; };
  const sat=(id,[X,Y,Z],o={})=>{ const h=o.h||22; return part("sat3Sat",id,X,Y,{w:60,d:20,h,z:Z-h/2,...o}); };
  const split=(pts,c,tone)=>{ const out=[]; let run=[], f=null; for(const q of pts){ const k=q[0]+q[1]+q[2]-c>0; if(f!==null&&k!==f){ run.push(q); out.push({p:run,tone,over:f?1:0}); run=[q]; } else run.push(q); f=k; } if(run.length>1) out.push({p:run,tone,over:f?1:0}); return out; };
  const seen=(t,m=10,list=GPS)=>list.map(s=>({s,k:ALL.indexOf(s),l:look(s,t)})).filter(v=>v.l[1]>m);
  const HC=(()=>{ let b=0, m=-1; for(let h=0;h<24;h++){ const v=seen(h*3600).length; if(v>m){ m=v; b=h; } } return b; })();
  const canyon=H=>{ const all=seen(HC*3600), ok=all.filter(v=>v.l[1]>Math.atan(H*Math.abs(Math.sin(v.l[0]*D))/10)/D); return {all,ok}; };
  const plotOf=S=>{ const v=seen(S.hr*3600,10,S.all?ALL:GPS); return {v,p:dop(v.map(x=>x.l))}; };
  return {id:"constel",title:"위성 무리",sub:"어디서든 하늘에 위성이 네 개 넘게 보이려면 어떻게 늘어놓을까요?",legend:SIM,key:"위성군 궤도 면 GLONASS Galileo BeiDou 도시 골짜기 높이각",
    init:()=>({step:0,n:3,one:0,t:0,h:20200,hr:9,mask:1,sys:0,bh:0,all:0}), enter:S=>{ S.t=0; },
    acts:{spin:(S,dt)=>{ S.t=(S.t+dt*1.5)%24; }},
    goals:[["네 개가 늘 보이려면",0],["궤도 면과 높이",1],["하늘에 보이는 위성",3],["여러 나라의 체계",4],["가림과 흩어짐",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=day(NS[S.n]); return [["위성",NS[S.n]+"개",0],["가장 적을 때",a.min+"개",1],["하루 평균",f1(a.avg)+"개",0]]; }
      if(s===1) return [["궤도 면","6개",0],["기울기","55°",0],["지난 시간",f1(S.t)+"시간",1]];
      if(s===2) return [["높이",num(S.h)+" km",0],["한 바퀴",hm(period(S.h)),1],["보이는 땅",pct(cap(S.h)),1]];
      if(s===3) return [["보이는 위성",seen(S.hr*3600,MK[S.mask]).length+"개",1],["기준 높이각",MK[S.mask]+"°",0]];
      if(s===4) return [["받는 체계",S.sys+1+"개",0],["평균 보이는 위성",Math.round(seq(S.sys+1,avgSys).reduce((a,b)=>a+b,0))+"개",1]];
      if(s===5){ const c=canyon(S.bh); return [["건물 높이",S.bh+" m",0],["보이는 위성",c.ok.length+"개",1],["가려진 위성",c.all.length-c.ok.length+"개",0]]; }
      const g=plotOf(S); return [["쓰는 위성",g.v.length+"개",0],["오차 배수",g.p?f1(g.p)+"배":"–",1]]; },
    steps:[
      {n:"몇 개?",k:"직접 해보기",h:"위성이 몇 개면 될까요?",legend:"막대 하나는 한 시간 동안 가장 적게 보인 수예요. 고르게 놓은 모형으로 계산했어요.",
       b:`<p>위치를 구하려면 하늘에 위성이 <b>네 개 이상</b> 보여야 해요. 서울에서 하루 동안 지평선 위 10°보다 높이 뜬 위성을 세어 봤어요.</p>`,
       c:S=>{ const a=day(NS[S.n]); return ctl(range("궤도에 올린 위성","n",S.n,0,4,1,NS[S.n]+"개","6개","30개"))+`<p>${a.min>=4?`가장 적을 때도 <b>${a.min}개</b>가 보여요. 하루 내내 위치를 구할 수 있어요.`:`가장 적을 때 <b>${a.min}개</b>뿐이에요. 하루에 약 ${f1(a.low)}시간은 네 개가 안 돼요.`}</p>`; },
       r:`GPS는 24자리를 기본으로 설계했어요. 지금은 예비까지 30개 안팎이 돌아서, 하나가 고장 나도 빈자리가 잘 생기지 않아요.`,
       scene:S=>{ const v=day(NS[S.n]).hr, B=chart(v,{sp:24,w:18,d:50,unit:12,id:"hb",lag:10,tone:i=>v[i]<4?"bad":"acc"}), lo=v.indexOf(Math.min(...v)); return {B,L:[above(B[lo],`${lo}시 ${v[lo]}개`,{tone:v[lo]<4?"bad":"sun"}),under(B[0],"0시"),under(B[23],"23시")],V:[[0,0,180]]}; }},
      {n:"여섯 면",k:"직접 해보기",h:"궤도 면 여섯 개에 나눠 돌아요",legend:"지구와 궤도의 크기 비율은 실제와 같아요. 위성은 크게 그렸어요.",
       b:`<p>GPS 위성은 <b>궤도 면</b> 여섯 개에 나눠 돌아요. 면은 60°씩 돌려 놓았고, 적도에서 55° 기울어 있어요. 한 면에 네 자리 이상이에요.</p>`,
       c:S=>ctl(picks("보기","one",["여섯 면 모두","한 면만"],S.one)+GAP+playBtn("spin","돌려 보기",16))+`<p>${S.one?"한 면의 위성은 같은 원을 따라 줄지어 돌아요. 이것만으로는 지구의 한쪽만 지나요.":"면이 여럿이라 지구 어디서 봐도 어느 면인가는 하늘을 지나가요."}</p>`,
       r:`한 면 안의 위성 간격을 일부러 고르지 않게 두기도 해요. 하나가 고장 날 때 하늘에 생기는 구멍을 줄이려고요.`,
       scene:S=>{ const Rw=58/RX, Z=230, k=Rw/R, t=S.t*3600, B=[part("sat3Earth","earth",0,0,{w:2*Rw,d:2*Rw,h:2*Rw,z:Z-Rw,spin:-82+WE*t/D,dot:1})], W=[];
         for(let p=0;p<6;p++){ const pts=seq(73,i=>{ const g=eci({O:p*Math.PI/3,i:55*D,u:i/72*2*Math.PI,r:R+20200,n:0},0); return [g[0]*k,g[1]*k,Z+g[2]*k]; }); W.push(...split(pts,Z,S.one?(p?"mute":"sun"):"solid")); }
         GPS.forEach((s,i)=>{ const g=eci(s,t); B.push(sat("o"+i,[g[0]*k,g[1]*k,Z+g[2]*k],{w:40,d:14,h:16,st:!S.one||s.p===0?"ok":"off"})); });
         return {B,W,L:[under(B[0],"지구",{dy:80})]}; }},
      {n:"높이",k:"직접 해보기",h:"왜 20,200 km일까요?",legend:"지구와 높이의 비율은 실제와 같아요.",
       b:`<p>높이 올라갈수록 위성 하나가 보는 땅이 넓어져요. 대신 신호가 멀리 가서 약해지고, 올리기도 힘들어요. GPS는 <b>20,200 km</b>를 골랐어요.</p>`,
       c:S=>ctl(range("높이","h",S.h,2000,36000,200,num(S.h)+" km","2,000 km","36,000 km"))+`<p>한 바퀴에 ${hm(period(S.h))}, 땅의 <b>${pct(cap(S.h))}</b>가 보여요. ${Math.abs(S.h-20200)<=200?"지구가 한 바퀴 도는 동안 꼭 두 바퀴라, 날마다 같은 길로 하늘을 지나요.":S.h<8000?"낮으면 보는 땅이 좁아서 위성이 훨씬 많이 필요해요.":"높이에 따라 보는 넓이와 도는 시간이 함께 바뀌어요."}</p>`,
       r:`그래서 GPS 위성이 하늘에 뜨는 모습은 날마다 거의 똑같이 되풀이돼요. 하루에 약 4분씩 일찍 올 뿐이에요.`,
       scene:S=>{ const re=46, a0=-170, Z=160, rr=re*(R+S.h)/R, lam=Math.acos(R/(R+S.h)), sx=a0+rr, sd=(a,z)=>[a*K/RX,-a*K/RX,z], e=part("sat3Earth","earth",...sd(a0,0).slice(0,2),{w:2*re/RX,d:2*re/RX,h:2*re/RX,z:Z-re/RX,spin:-150,dot:0}), s=sat("gs",sd(sx,Z),{w:48,d:16,h:18}), tp=g=>sd(a0+re*Math.cos(g),Z+re*Math.sin(g));
         return {B:[e,s],W:[{p:[sd(sx,Z),tp(lam)],tone:"sun"},{p:[sd(sx,Z),tp(-lam)],tone:"sun"},{p:seq(25,i=>tp(-lam+2*lam*i/24)),tone:"bad",over:1},{p:seq(13,i=>{ const g=(-14+28*i/12)*D; return sd(a0+rr*Math.cos(g),Z+rr*Math.sin(g)); }),tone:"mute"}],L:[above(s,`땅의 ${pct(cap(S.h))}`,{tone:"sun",dy:-30}),under(e,"지구",{dy:62})],V:[sd(170,Z),sd(-230,Z)]}; }},
      {n:"하늘 보기",k:"직접 해보기",h:"지금 하늘에 몇 개가 떠 있을까요?",legend:"GPS 24자리를 고르게 놓은 모형으로 계산했어요.",
       b:`<p>서울에서 올려다본 하늘이에요. 지평선 근처 위성은 건물과 공기에 가려지기 쉬워서, 보통 <b>높이각</b> 10°보다 높은 것만 써요.</p>`,
       c:S=>{ const n=seen(S.hr*3600,MK[S.mask]).length; return ctl(range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시")+picks("이보다 높은 위성만","mask",MK.map(m=>m+"°"),S.mask))+`<p>지금 <b>${n}개</b>가 보여요. ${n>=4?"위치를 구할 수 있어요.":"네 개가 안 돼서 위치를 못 구해요."} 시각을 바꾸면 위성이 뜨고 져요.</p>`; },
       scene:S=>{ const t=S.hr*3600, m=MK[S.mask], me=part("person","me",0,0,{h:56}), B=[me], ring=(e,tone)=>({p:seq(73,i=>sky(i*5,e)),tone}), W=[ring(0,"mute")]; if(m) W.push(ring(m,""));
         GPS.forEach((s,i)=>{ const [az,el]=look(s,t); if(el<0) return; const q=sky(az,el), on=el>m; B.push(sat("s"+i,q,{w:52,d:18,h:20,st:on?"ok":"off"})); if(on) W.push({p:[[0,0,50],q],tone:"mute"}); });
         const nq=sky(0,0); return {B,W,L:[under(me,"서울"),{id:"north",x:nq[0],y:nq[1],z:0,dy:-20,text:"북쪽",tone:"mute"}],V:[sky(0,0),sky(90,0),sky(180,0),sky(270,0),[0,0,250]]}; }},
      {n:"다른 나라",k:"직접 해보기",h:"GPS만 있는 게 아니에요",legend:"중궤도 위성만 고르게 놓은 모형으로 계산했어요.",
       b:`<p>러시아의 <b>GLONASS</b>, 유럽의 <b>Galileo</b>, 중국의 <b>BeiDou</b>도 돌아요. 요즘 휴대폰은 여러 체계를 함께 받아요.</p>`,
       c:S=>{ const tot=seq(S.sys+1,avgSys).reduce((a,b)=>a+b,0); return ctl(picks("함께 받는 체계","sys",["GPS만","+GLONASS","+Galileo","+BeiDou"],S.sys))+`<p>하루 평균 <b>${Math.round(tot)}개</b>가 보여요. ${S.sys?"위성이 많으면 하늘이 조금 가려져도 네 개를 찾기 쉬워요.":"하나만 받을 때예요. 다른 체계를 더해 보세요."}</p>`; },
       r:`BeiDou는 아시아 위에 머무는 위성도 따로 있어요. 일본은 QZSS, 인도는 NavIC으로 자기 지역을 돕고, 우리나라도 KPS를 준비하고 있어요.`,
       scene:S=>{ const B=[], L=[]; SYS.forEach((s,i)=>{ const v=avgSys(i), on=i<=S.sys, b=part("bar","sb"+i,-225+i*150,0,{w:62,d:56,h:8+v*16,m:on?s[5]:"off",grow:1,delay:i*60}), st=sat("ss"+i,[b.x+b.w/2,b.y+b.d/2,b.h+16],{w:56,d:18,h:20,m:s[5],st:on?"ok":"off"}); B.push(b,st); L.push(above(st,`${s[0]} ${Math.round(v)}개`,{tone:on?"":"mute"})); }); return {B,L,V:[[0,0,230]]}; }},
      {n:"도시 골짜기",k:"직접 해보기",h:"높은 건물 사이에서는요?",legend:"길이 남북으로 뻗어 있고 폭은 20 m예요. 앞쪽 건물은 점선으로 그렸어요.",
       b:`<p>길을 따라서는 하늘이 트였지만, 옆쪽 하늘은 건물이 가려요. 이렇게 높은 건물 사이를 <b>도시 골짜기</b>라고 해요.</p>`,
       c:S=>{ const c=canyon(S.bh), n=c.ok.length; return ctl(range("양옆 건물 높이","bh",S.bh,0,90,10,S.bh+" m","없음","90 m"))+`<p>${!S.bh?`건물이 없으면 ${n}개가 모두 보여요.`:n>=4?`${c.all.length-n}개가 가려져 <b>${n}개</b>만 보여요. 남은 위성은 길 방향으로 몰려 있어요.`:`<b>${n}개</b>뿐이라 위치를 못 구해요. 여러 체계를 함께 받으면 나아져요.`}</p>`; },
       r:`가려진 위성의 신호가 건물에 튕겨서 들어오기도 해요. 이건 ‘오차는 어디서 올까’ 레슨에서 다뤄요.`,
       scene:S=>{ const c=canyon(S.bh), hp=Math.max(2,S.bh*2.5), me=part("person","me",0,0,{h:50}), B=[me], W=[], L=[under(me,`보이는 위성 ${c.ok.length}개`,{tone:c.ok.length>=4?"ok":"bad"})];
         if(S.bh){ [-130,0,130].forEach((x,i)=>{ B.push(part("tower","bk"+i,x,-60,{w:110,d:70,h:hp}),{id:"fg"+i,x:x-55,y:25,z:0,w:110,d:70,h:hp,tone:"ghost"}); }); L.push(above(B[1],`건물 ${S.bh} m`,{tone:"mute"})); }
         c.all.forEach(v=>{ const [az,el]=v.l, cc=270*Math.cos(el*D), q=[cc*Math.cos(az*D),cc*Math.sin(az*D),270*Math.sin(el*D)], on=c.ok.includes(v); B.push(sat("c"+v.k,q,{w:50,d:18,h:20,st:on?"ok":"off"})); W.push({p:[[0,0,46],q],tone:on?"sun":"cut"}); });
         return {B,W,L,V:[[270,0,0],[-270,0,0],[0,0,280]]}; }},
      {n:"흩어짐",k:"직접 해보기",h:"많고 고르게 퍼질수록 정확해요",legend:"하늘을 위에서 본 지도예요. 가운데가 머리 위, 가장자리가 지평선이에요. 체계마다 다른 시계 차이는 뺐어요.",
       b:`<p>위성이 한쪽에 몰리면 작은 거리 오차가 위치에서는 크게 부풀어요. 얼마나 부푸는지 <b>배수</b>로 나타내요. 작을수록 좋아요.</p>`,
       c:S=>{ const g=plotOf(S); return ctl(picks("받는 체계","all",["GPS만","네 체계 모두"],S.all)+range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+`<p>위성 ${g.v.length}개, 배수 <b>${f1(g.p)}</b>예요. 거리 오차가 1 m면 위치는 약 ${f1(g.p)} m 틀려요.${S.all?" 위성이 많고 고르게 퍼져서 배수가 작아요.":""}</p>`; },
       r:`이 배수를 DOP라고 해요. ‘오차는 어디서 올까’ 레슨에서 위성 배치를 직접 바꿔 봐요.`,
       scene:S=>{ const g=plotOf(S), pad=part("pad","pl",0,0,{w:440,d:440,h:8}), B=[pad], W=[0,30,60].map(e=>({p:seq(73,i=>[...flat(i*5,e),9]),tone:"mute"}));
         g.v.forEach(v=>{ const [x,y]=flat(...v.l); B.push(sat("k"+v.k,[x,y,17],{w:36,d:12,h:14,m:SYS[v.s.s][5]})); });
         const nq=flat(0,-8), sq=flat(180,-12); return {B,W,L:[{id:"north",x:nq[0],y:nq[1],z:8,dy:-6,text:"북쪽",tone:"mute"},{id:"sum",x:sq[0],y:sq[1],z:8,dy:14,text:`위성 ${g.v.length}개 · 배수 ${f1(g.p)}`,tone:"sun"}]}; }}
    ]};
})();

/* ───── 내 위치 찾기 (기존 레슨에 이어 붙이기) ───── */
{
  const K=Math.SQRT1_2, ST=[[0,0],[8,0],[4,6]], xy=([x,y])=>[(x-4-y+2)*21*K,(4-x-y+2)*21*K,65];
  const dk=(id,x,y,z,r,h,tone)=>({id,x:x-r,y:y-r,z,w:r*2,d:r*2,h,tone,rot:0,...CYL});
  const ringk=(r,x,y,z,tone)=>({tone,p:seq(97,i=>[x+r*Math.cos(i/96*2*Math.PI),y+r*Math.sin(i/96*2*Math.PI),z])});
  const towers=()=>ST.flatMap((p,i)=>{ const [u,v]=xy(p); return [dk("tower"+i,u,v,65,17,9,"dark"),{...dk("lamp"+i,u,v,74,15,4,""),top:"ABC"[i],ts:20}]; });
  const km=v=>v>=1?(Math.round(v*10)/10).toLocaleString("ko-KR")+" km":v>=.001?Math.round(v*1000)+" m":"1 m 미만";
  // 3차원: 위성 세 곳(km). 수신기는 원점, 땅은 z=0
  const SAT=[[-12000,-9000,20000],[13000,-6000,19000],[-2000,15000,21000]], SK=1/120;
  const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const MIR=(()=>{ const n=crs(sub(SAT[1],SAT[0]),sub(SAT[2],SAT[0])), L=Math.hypot(...n), u=n.map(v=>v/L), k=2*dot(SAT[0],u); return u.map(v=>v*k); })();
  // 두 원(땅 위)이 원점에서 만나므로, 다른 교점은 원점을 두 중심을 잇는 선에 비춘 점이에요
  const OTHER2=(()=>{ const [a,b]=SAT, d=[b[0]-a[0],b[1]-a[1]], t=-(a[0]*d[0]+a[1]*d[1])/(d[0]*d[0]+d[1]*d[1]), f=[a[0]+t*d[0],a[1]+t*d[1]]; return [2*f[0],2*f[1]]; })();
  // 어림하고 고치기 (가우스-뉴턴). 처음 어림은 (11, 9) km
  const iters=memo(tx=>{ const d=ST.map(([x,y])=>Math.hypot(x-tx,y-3)); let g=[11,9]; const out=[g]; for(let k=0;k<6;k++){ let a=0,b=0,c=0,e=0,f=0; ST.forEach(([x,y],i)=>{ const r=Math.hypot(g[0]-x,g[1]-y), ux=(g[0]-x)/r, uy=(g[1]-y)/r, res=d[i]-r; a+=ux*ux; b+=ux*uy; c+=uy*uy; e+=ux*res; f+=uy*res; }); const det=a*c-b*b; g=[g[0]+(c*e-b*f)/det,g[1]+(a*f-b*e)/det]; out.push(g); } return out; });
  // 거리마다 ±오차가 있을 때 세 띠가 겹치는 곳에서 가장 먼 점
  const PLACE=[[4,3],[14,2]];
  const band=memo((be,at)=>{ const e=be/10, [tx,ty]=PLACE[at], d=ST.map(([x,y])=>Math.hypot(x-tx,y-ty)); let far=0, fp=[tx,ty]; for(let i=-200;i<=200;i++) for(let j=-200;j<=200;j++){ const x=tx+i*.02, y=ty+j*.02; if(ST.every(([sx,sy],k)=>Math.abs(Math.hypot(x-sx,y-sy)-d[k])<=e)){ const r=Math.hypot(x-tx,y-ty); if(r>far){ far=r; fp=[x,y]; } } } return {far,fp,d}; });
  more(KEEP["locate"],{init:{sp:2,it:0,be:3,at:0},acts:{iter:S=>{ S.it=Math.min(5,S.it+1); },iter0:S=>{ S.it=0; }},
    goals:[["공 껍질 셋이 만나는 두 점",0],["어림하고 고치기",1],["거리 오차와 겹치는 띠",2]],
    steps:[
      {n:"공 껍질",k:"직접 해보기",h:"우주에서는 거리가 공 껍질이에요",legend:"위성 셋의 자리는 예시예요. 높이는 실제 비율로 그렸어요.",
       b:`<p>위성까지 거리를 알면 내 자리는 위성을 둘러싼 <b>공 껍질</b> 위 어딘가예요. 껍질 둘은 원에서, 셋은 두 점에서 만나요.</p>`,
       c:S=>ctl(picks("거리를 아는 위성","sp",["하나","둘","셋"],S.sp))+`<p>${["공 껍질이 땅과 만나는 원 위 어디든 내 자리일 수 있어요.","두 원이 땅 위 두 곳에서 만나요. 아직 하나로 못 정해요.",`한 점은 땅 위, 다른 한 점은 땅에서 약 ${num(Math.round(MIR[2]/1000)*1000)} km 위 우주예요. 땅 위의 점이 내 자리예요.`][S.sp]}</p>`,
       r:`그래서 공간 좌표만 구하려면 위성 셋이면 돼요. 앞 단계처럼 시계 어긋남까지 풀어야 해서 실제로는 넷이 필요해요.`,
       hud:S=>[["거리를 아는 위성",S.sp+1+"개",0],["남은 후보",["원 하나","두 점","땅 위 한 점"][S.sp],1]],
       scene:S=>{ const B=[dk("here",0,0,0,11,12,"sun")], W=[], L=[];
         SAT.slice(0,S.sp+1).forEach((s,i)=>{ const [X,Y,Z]=s.map(v=>v*SK), b=part("sat3Sat","g"+i,X,Y,{w:60,d:20,h:22,z:Z-11,m:["acc","sun","green"][i]}); B.push(b); W.push(ringk(Math.hypot(X,Y),X,Y,2,["acc","solid","sun"][i]),{p:[[X,Y,2],[X,Y,Z-12]],tone:"mute"},{p:[[0,0,12],[X,Y,Z-12]]}); });
         if(S.sp===1){ const [X,Y]=OTHER2.map(v=>v*SK); B.push(dk("other",X,Y,0,11,12,"sun")); L.push({id:"lo",x:X,y:Y,z:12,dy:-24,text:"또 다른 점",tone:"mute"}); }
         if(S.sp===2){ const [X,Y,Z]=MIR.map(v=>v*SK); B.push(dk("other",X,Y,Z,11,12,"bad")); W.push({p:[[0,0,12],[X,Y,Z]],tone:"bad"}); L.push({id:"lo",x:X,y:Y,z:Z+12,dy:-24,text:"우주 쪽 점",tone:"bad"}); }
         L.push({id:"lh",x:0,y:0,z:0,dy:34,text:"내 자리",tone:"sun"}); return {B,W,L,V:[[-180,-180,0],[180,180,0],[0,0,380]]}; }},
      {n:"고쳐 가며",k:"직접 해보기",h:"어림하고 고치기를 되풀이해요",legend:"앞의 지도와 같은 송신기 세 곳이에요. 빨간 점이 어림한 자리예요.",
       b:`<p>수신기는 식을 한 번에 풀지 않아요. 아무 데나 <b>어림한 뒤</b>, 세 거리가 더 잘 맞는 쪽으로 조금씩 옮겨요. 몇 번이면 딱 맞아요.</p>`,
       c:S=>{ const g=iters(S.x)[S.it], e=Math.hypot(g[0]-S.x,g[1]-3); return ctl(act("iter",S.it<5?"한 번 고치기":"다 맞췄어요")+act("iter0","처음 어림으로",1))+`<p>${S.it?`${S.it}번 고친 뒤 진짜 자리와 <b>${km(e)}</b> 떨어져 있어요. ${e<.001?"더 고칠 게 없어요.":"한 번 더 눌러 보세요."}`:`처음 어림은 (11, 9) km예요. 진짜 자리와 <b>${km(e)}</b> 떨어져 있어요.`}</p>`; },
       r:`실제 수신기도 같은 방법으로 위성 넷 이상의 식을 함께 풀어요. 컴퓨터에게는 눈 깜짝할 사이의 일이에요.`,
       hud:S=>{ const g=iters(S.x)[S.it]; return [["고친 횟수",S.it+"번",0],["진짜 자리와 거리",km(Math.hypot(g[0]-S.x,g[1]-3)),1]]; },
       scene:S=>{ const all=iters(S.x), g=all[S.it], d=ST.map(([x,y])=>Math.hypot(x-S.x,y-3)), B=towers(), W=ST.map((p,i)=>{ const [u,v]=xy(p); return ringk(21*d[i],u,v,65,["acc","solid","sun"][i]); });
         B.push(dk("here",...xy([S.x,3]).slice(0,2),65,11,12,"sun"),dk("guess",...xy(g).slice(0,2),65,10,16,"bad")); if(S.it) W.push({p:all.slice(0,S.it+1).map(q=>{ const [u,v]=xy(q); return [u,v,72]; }),tone:"bad"});
         return {B,W,L:[{id:"lg",...(([u,v])=>({x:u,y:v}))(xy(g)),z:81,dy:S.it?32:-22,text:S.it?`${S.it}번 고침`:"처음 어림",tone:"bad"}],V:[xy([12,10]),xy([-2,-3]),xy([10,-3])]}; }},
      {n:"오차 띠",k:"직접 해보기",h:"거리가 흔들리면 자리가 넓어져요",legend:"평면에 놓인 송신기 세 곳으로 만든 예시예요.",
       b:`<p>잰 거리에 ±오차가 있으면 원은 가는 선이 아니라 <b>띠</b>가 돼요. 세 띠가 모두 겹치는 곳 어디든 내 자리일 수 있어요.</p>`,
       c:S=>{ const a=band(S.be,S.at); return ctl(range("거리 오차","be",S.be,1,10,1,"±"+(S.be/10).toFixed(1)+" km","0.1 km","1 km")+picks("내 자리","at",["송신기 사이","한쪽 바깥"],S.at))+`<p>겹친 곳 안에서 가장 멀리 <b>${km(a.far)}</b>까지 틀릴 수 있어요. ${S.at?"원들이 비슷한 방향에서 스치듯 만나서 띠가 길게 겹쳐요.":"원들이 서로 다른 방향에서 만나서 겹친 곳이 작아요."}</p>`; },
       r:`GPS도 똑같아요. 거리 오차가 같아도 위성이 어디 있느냐에 따라 위치 오차가 달라져요.`,
       hud:S=>[["거리 오차","±"+(S.be/10).toFixed(1)+" km",0],["가장 크게 틀림",km(band(S.be,S.at).far),1]],
       scene:S=>{ const a=band(S.be,S.at), e=S.be/10, B=towers(), W=[]; ST.forEach((p,i)=>{ const [u,v]=xy(p), t=["acc","solid","sun"][i]; W.push(ringk(21*(a.d[i]-e),u,v,65,t),ringk(21*(a.d[i]+e),u,v,65,t)); });
         const h=xy(PLACE[S.at]), f=xy(a.fp); B.push(dk("here",h[0],h[1],65,9,12,"sun"),dk("far",f[0],f[1],65,8,16,"bad")); W.push({p:[[h[0],h[1],72],[f[0],f[1],72]],tone:"bad"});
         return {B,W,L:[{id:"lf",x:f[0],y:f[1],z:81,dy:32,text:`${km(a.far)} 벗어남`,tone:"bad"}]}; }}
    ]});
}

/* ───── 시계와 오차 (기존 레슨에 이어 붙이기) ───── */
{
  const D=Math.PI/180, K=Math.SQRT1_2, CM=.299792458, ST=[[0,0],[8,0],[4,6]], xy=([x,y])=>[(x-4-y+2)*21*K,(4-x-y+2)*21*K,65];
  const dk=(id,x,y,z,r,h,tone)=>({id,x:x-r,y:y-r,z,w:r*2,d:r*2,h,tone,rot:0,...CYL});
  const ringk=(r,x,y,z,tone)=>({tone,p:seq(97,i=>[x+r*Math.cos(i/96*2*Math.PI),y+r*Math.sin(i/96*2*Math.PI),z])});
  const sky=(az,el,r=250)=>{ const c=r*Math.cos(el*D), a=az*D; return [c*(Math.sin(a)-Math.cos(a))*K,-c*(Math.sin(a)+Math.cos(a))*K,r*Math.sin(el*D)]; };
  const TRUE=[20512.3,22870.1,21655.8,20140.6], AZ=[[40,55],[130,28],[220,42],[310,66]], f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  // 수신기 시계가 3.0 µs 어긋난 장난감 문제. 원의 반지름 = 의사거리 − 어림한 어긋남 × 빛의 속도
  const BIAS=3, TX=[4,3], DIST=ST.map(([x,y])=>Math.hypot(x-TX[0],y-TX[1])), PR=DIST.map(d=>d+BIAS*CM);
  const meet=(i,j,ri,rj)=>{ const [a,b]=[ST[i],ST[j]], dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy), x=(ri*ri-rj*rj+L*L)/(2*L), h2=ri*ri-x*x, h=Math.sqrt(Math.max(0,h2)), mx=a[0]+x*dx/L, my=a[1]+x*dy/L, c=[[mx-h*dy/L,my+h*dx/L],[mx+h*dy/L,my-h*dx/L]]; return c.sort((p,q)=>Math.hypot(p[0]-TX[0],p[1]-TX[1])-Math.hypot(q[0]-TX[0],q[1]-TX[1]))[0]; };
  const tri=gb=>{ const r=PR.map(p=>p-gb/10*CM), pts=[[0,1],[1,2],[0,2]].map(([i,j])=>meet(i,j,r[i],r[j])); let s=0; for(let i=0;i<3;i++) for(let j=i+1;j<3;j++) s=Math.max(s,Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])); return {r,pts,s}; };
  more(KEEP["timing"],{init:{cb:10,gb:0},acts:{solve:S=>{ S.gb=BIAS*10; }},
    goals:[["시계 오차가 섞인 의사거리",0],["시계 어긋남을 함께 풀기",1]],
    steps:[
      {n:"의사거리",k:"직접 해보기",h:"모든 거리가 같은 만큼 틀려요",legend:"위성 넷까지의 진짜 거리는 예시예요.",
       b:`<p>수신기 시계가 어긋나면, 위성 넷까지 잰 거리가 <b>모두 같은 만큼</b> 길거나 짧아져요. 시계 오차가 섞인 이 거리를 <b>의사거리</b>라고 해요.</p>`,
       c:S=>{ const m=Math.round(S.cb/10*CM*1000); return ctl(range("수신기 시계 어긋남","cb",S.cb,-20,20,1,(S.cb<0?"−":"+")+Math.abs(S.cb/10).toFixed(1)+" µs","−2 µs","+2 µs"))+`<p>${S.cb?`네 거리에 모두 <b>${m<0?"−":"+"}${num(Math.abs(m))} m</b>가 더해져요. 차이가 모두 같아서, 이 하나를 모르는 값으로 두고 풀면 돼요.`:"시계가 맞으면 의사거리가 진짜 거리와 같아요."}</p>`; },
       r:`‘의사’는 ‘진짜와 비슷한’이라는 뜻이에요. 위성 시계까지 제각각 틀리면 이렇게 깔끔하지 않아서, 위성에는 원자시계를 실어요.`,
       hud:S=>[["위성 1 진짜 거리",f1(TRUE[0])+" km",0],["위성 1 의사거리",f1(TRUE[0]+S.cb/10*CM)+" km",1],["네 위성 모두 더해진 값",(S.cb<0?"−":"+")+num(Math.abs(S.cb/10*CM*1000))+" m",1]],
       scene:S=>{ const rx=part("sat3Ant","rx",0,0,{w:52,d:52,h:80}), B=[rx], W=[], L=[], m=Math.round(S.cb/10*CM*1000);
         AZ.forEach(([az,el],i)=>{ const q=sky(az,el), b=part("sat3Sat","q"+i,q[0],q[1],{w:60,d:20,h:22,z:q[2]-11}); B.push(b); W.push({p:[[0,0,70],q],tone:S.cb?"sun":"solid"}); L.push((i%2?under:above)(b,`위성 ${i+1} ${m<0?"−":"+"}${num(Math.abs(m))} m`,{tone:S.cb?"sun":"mute"})); });
         return {B,W,L:[...L,under(rx,"수신기")],V:[sky(0,0),sky(90,0),sky(180,0),sky(270,0)]}; }},
      {n:"시계 풀기",k:"직접 해보기",h:"세 원이 한 점에 모이게 시계를 맞춰요",legend:"수신기 시계가 3.0 µs 어긋난 예시예요. 원의 크기 차이는 실제 비율이에요.",
       b:`<p>시계 어긋남을 모르는 채 원을 그리면 세 원이 한 점에서 만나지 않아요. 어긋남을 바꿔 가며 <b>딱 한 점에서 만나는 값</b>을 찾아요.</p>`,
       c:S=>{ const t=tri(S.gb); return ctl(range("어림한 시계 어긋남","gb",S.gb,0,50,1,(S.gb/10).toFixed(1)+" µs","0","5 µs")+act("solve","계산으로 찾기",1))+`<p>${t.s<.001?"딱 맞았어요! 시계 어긋남이 <b>3.0 µs</b>이고, 내 자리도 함께 정해졌어요.":`교점 세 개가 <b>${t.s<1?Math.round(t.s*1000)+" m":f1(t.s)+" km"}</b>까지 벌어져 있어요. 값을 바꾸면 삼각형이 커지거나 작아져요.`}</p>`; },
       r:`실제 수신기는 위성 넷 이상으로 공간 좌표 셋과 시계 어긋남을 한꺼번에 풀어요. 그래서 수신기 시계가 값싸도 괜찮아요.`,
       hud:S=>{ const t=tri(S.gb); return [["어림한 어긋남",(S.gb/10).toFixed(1)+" µs",0],["교점이 벌어진 정도",t.s<.001?"0 m":t.s<1?Math.round(t.s*1000)+" m":f1(t.s)+" km",1]]; },
       scene:S=>{ const t=tri(S.gb), ok=t.s<.001, B=ST.flatMap((p,i)=>{ const [u,v]=xy(p); return [dk("tower"+i,u,v,65,17,9,"dark"),{...dk("lamp"+i,u,v,74,15,4,""),top:"ABC"[i],ts:20}]; }), W=ST.map((p,i)=>{ const [u,v]=xy(p); return ringk(21*t.r[i],u,v,65,["acc","solid","sun"][i]); });
         const q=t.pts.map(p=>xy(p)); q.forEach((p,i)=>B.push(dk("x"+i,p[0],p[1],65,7,12,ok?"sun":"bad"))); if(!ok) W.push({p:[...q,q[0]].map(p=>[p[0],p[1],72]),tone:"bad"});
         const c=xy(TX); return {B,W,L:[{id:"lt",x:c[0],y:c[1],z:80,dy:34,text:ok?"한 점에서 만나요":"아직 안 만나요",tone:ok?"ok":"bad"}],V:[xy([-3,-3]),xy([11,9])]}; }}
    ]});
}

/* ───── 오차는 어디서 올까 ───── */
const GPSERR=(()=>{
  const D=Math.PI/180, K=Math.SQRT1_2, RE=6371, CM=.299792458, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  const sd=(a,z=0)=>[a*K/RX,-a*K/RX,z], put=(art,id,a,z,o={})=>{ const [X,Y]=sd(a); return part(art,id,X,Y,{z,...o}); };
  const sky=(az,el,r=230)=>{ const c=r*Math.cos(el*D), a=az*D; return [c*(Math.sin(a)-Math.cos(a))*K,-c*(Math.sin(a)+Math.cos(a))*K,r*Math.sin(el*D)]; };
  const sat=(id,[X,Y,Z],o={})=>{ const h=o.h||22; return part("sat3Sat",id,X,Y,{w:60,d:20,h,z:Z-h/2,...o}); };
  const dop=list=>{ const A=seq(4,()=>[0,0,0,0]); for(const [az,el] of list){ const a=az*D, e=el*D, g=[-Math.cos(e)*Math.sin(a),-Math.cos(e)*Math.cos(a),-Math.sin(e),1]; for(let i=0;i<4;i++) for(let j=0;j<4;j++) A[i][j]+=g[i]*g[j]; }
    const M=A.map((r,i)=>[...r,...[0,1,2,3].map(j=>i===j?1:0)]); for(let c=0;c<4;c++){ let p=c; for(let r=c+1;r<4;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r; [M[c],M[p]]=[M[p],M[c]]; const v=M[c][c]; for(let k=0;k<8;k++) M[c][k]/=v; for(let r=0;r<4;r++) if(r!==c){ const f=M[r][c]; for(let k=0;k<8;k++) M[r][k]-=f*M[c][k]; } }
    return {h:Math.sqrt(M[0][4]+M[1][5]),v:Math.sqrt(M[2][6]),p:Math.sqrt(M[0][4]+M[1][5]+M[2][6])}; };
  // 1. 공기층: 머리 위에서 대류권 2.4 m, 전리층 5 m (예시). 비스듬하면 지나는 길만큼 늘어요
  const tro=el=>2.4/Math.sin(el*D), ion=el=>5/Math.sqrt(1-(RE*Math.cos(el*D)/(RE+350))**2);
  const RP=460, TR=45, I1=120, I2=165, SAT=400, cut=(el,r)=>{ const s=Math.sin(el*D); return -RP*s+Math.sqrt(RP*RP*s*s+r*r-RP*RP); };
  const ray=(el,s)=>sd(s*Math.cos(el*D),s*Math.sin(el*D)), arc=(rad,tone)=>{ const t0=-Math.asin(Math.min(1,210/rad)), t1=Math.asin(Math.min(1,380/rad)); return {p:seq(41,i=>{ const t=t0+(t1-t0)*i/40; return sd(rad*Math.sin(t),rad*Math.cos(t)-RP); }),tone}; };
  // 2. 전리층: 늦어지는 길이 = 40.3 × 전자 수 ÷ 주파수²
  const F1=1575.42e6, F5=1176.45e6, idl=(tec,f)=>40.3*tec*1e16/(f*f);
  // 3. 다중 경로: 위성 높이각 30°, 뒤쪽 벽에 튕기면 2 × 거리 × cos 30° 더 가요
  const extra=wd=>2*wd*Math.cos(30*D);
  // 6~7. 오차 예산 (예시 값, m)
  const BUD=io=>[["전리층",io],["대류권",.5],["반사",1],["시계·궤도",1],["잡음",.3]], rss=a=>Math.sqrt(a.reduce((s,[,v])=>s+v*v,0)), DP=[1.5,2.5,5];
  const FIX=[["안 함",{},1.5,"아직 아무것도 안 했어요."],["두 주파수",{0:.1},1.5,"전리층 오차를 스스로 지워요. 가장 큰 오차라 효과가 커요."],["낮은 위성 빼기",{1:.3,2:.7},2.2,"공기와 반사 오차는 줄지만, 쓰는 위성이 줄어 DOP가 커져요. 오히려 나빠졌어요."],["트인 곳으로",{2:.2},1.5,"반사는 거의 사라졌지만 큰 전리층 오차가 그대로라 효과가 작아요."],["보정 정보",{0:.5,1:.2,3:.2},1.5,"가까운 기준국이 잰 공통 오차를 빼요. 마지막 레슨에서 자세히 봐요."]];
  const after=k=>{ const [,c,dp]=FIX[k], a=BUD(4).map(([n,v],i)=>[n,c[i]??v]); return rss(a)*dp; };
  return {id:"gpserr",title:"오차는 어디서 올까",sub:"거리를 잴 때 몇 m씩 끼어드는 오차가 어디서 오는지 하나씩 찾아요.",legend:EX,key:"전리층 대류권 다중 경로 DOP 위성 궤도 오차 제곱합 L1 L5",
    init:()=>({step:0,el:30,tec:30,fq:0,wd:20,blk:0,de:30,ns:10,oa:0,io:4,dp:0,fix:0}),
    goals:[["공기층이 늦추는 신호",0],["두 주파수로 지우기",1],["반사와 위성 배치",2],["오차를 더하는 법",5],["줄이는 방법 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["대류권",f1(tro(S.el))+" m",1],["전리층",f1(ion(S.el))+" m",1]];
      if(s===1) return [["L1",f1(idl(S.tec,F1))+" m",S.fq!==1?1:0],["L5",f1(idl(S.tec,F5))+" m",S.fq===1?1:0],["남는 전리층 오차",S.fq===2?"거의 0 m":f1(idl(S.tec,S.fq?F5:F1))+" m",S.fq===2?1:0]];
      if(s===2) return [["위성 높이각","30°",0],["더 간 길",f1(extra(S.wd))+" m",1],["받는 신호",S.blk?"반사만":"바로 온 것과 섞임",0]];
      if(s===3){ const g=dop([[0,S.de],[120,S.de],[240,S.de],[0,90]]); return [["DOP",f1(g.p),1],["옆 오차",f1(g.h*2)+" m",0],["위아래 오차",f1(g.v*2)+" m",0]]; }
      if(s===4) return [["시계 몫",f1(S.ns*CM)+" m",1],["궤도 몫",f1(2*Math.cos(S.oa*D))+" m",1]];
      if(s===5){ const r=rss(BUD(S.io)); return [["그냥 더하면",f1(BUD(S.io).reduce((a,[,v])=>a+v,0))+" m",0],["제곱 합",f1(r)+" m",1],["위치 오차",f1(r*DP[S.dp])+" m",1]]; }
      return [["처음",f1(after(0))+" m",0],["지금",f1(after(S.fix))+" m",1]]; },
    steps:[
      {n:"공기층",k:"직접 해보기",h:"공기를 지나며 늦어져요",legend:"머리 위 기준 대류권 2.4 m, 전리층 5 m로 둔 예시예요. 층의 두께는 키워 그렸어요.",
       b:`<p>신호는 땅 위 약 10 km까지의 <b>대류권</b>과 그 위 높은 하늘의 <b>전리층</b>을 지나와요. 둘 다 신호를 조금 늦춰서 거리가 길게 재져요.</p>`,
       c:S=>ctl(range("위성 높이각","el",S.el,5,90,5,S.el+"°","지평선 가까이","머리 위"))+`<p>대류권에서 <b>${f1(tro(S.el))} m</b>, 전리층에서 <b>${f1(ion(S.el))} m</b> 길어져요. ${S.el<20?"낮은 위성은 공기층을 비스듬히 오래 지나서 훨씬 늘어나요.":S.el>=80?"머리 위 위성은 공기층을 가장 짧게 지나요.":"각도가 낮아질수록 지나는 길이 길어져요."}</p>`,
       r:`대류권 지연은 기압과 수증기로 꽤 잘 어림해서 대부분 고쳐 써요. 전리층은 날마다, 시각마다 크게 달라져서 더 까다로워요.`,
       scene:S=>{ const st=cut(S.el,RP+TR), s1=cut(S.el,RP+I1), s2=cut(S.el,RP+I2), rx=put("sat3Ant","rx",0,0,{w:40,d:40,h:60}), sv=sat("sv",ray(S.el,SAT),{w:56,d:18,h:20}), lab=(id,rad,t)=>{ const a=-150, th=Math.asin(a/rad), q=sd(a,rad*Math.cos(th)-RP); return {id,x:q[0],y:q[1],z:q[2],dy:0,text:t,tone:"mute"}; };
         return {B:[rx,sv],W:[arc(RP,"solid"),arc(RP+TR,""),arc(RP+I1,""),arc(RP+I2,""),{p:[ray(S.el,0),ray(S.el,st)],tone:"acc",over:1},{p:[ray(S.el,st),ray(S.el,s1)],tone:"mute",over:1},{p:[ray(S.el,s1),ray(S.el,s2)],tone:"bad",over:1},{p:[ray(S.el,s2),ray(S.el,SAT-14)],tone:"mute",over:1}],L:[lab("lt",RP+TR/2,"대류권"),lab("li",RP+(I1+I2)/2,"전리층")],V:[sd(-215,0),sd(390,0),sd(0,SAT)]}; }},
      {n:"전리층",k:"직접 해보기",h:"주파수가 다르면 늦어지는 정도도 달라요",legend:"머리 위 위성으로 계산했어요. TECU는 전자의 양을 세는 단위예요.",
       b:`<p>전리층의 전자가 많을수록 신호가 더 늦어요. 주파수가 낮을수록 더 늦어져요.</p>`,
       c:S=>{ const a=idl(S.tec,F1), b=idl(S.tec,F5); return ctl(range("전자의 양","tec",S.tec,5,100,5,S.tec+" TECU","적음","많음")+picks("받는 신호","fq",["L1 하나","L5 하나","둘 다"],S.fq))+`<p>${[`L1은 <b>${f1(a)} m</b> 늦게 도착한 셈이에요.`,`L5는 주파수가 낮아서 <b>${f1(b)} m</b>로 더 늦어요.`,`두 신호의 차이 ${f1(b-a)} m로 전리층 오차를 거의 다 지워요.`][S.fq]}</p>`; },
       r:`지연은 주파수의 제곱에 반비례해요. 낮에는 전자가 많아져 지연이 커지곤 해요.`,
       scene:S=>{ const rx=put("sat3Ant","rx",0,0,{w:46,d:46,h:70}), sv=sat("sv",sd(90,320)), slab=(()=>{ const c=(a,s)=>[a*K/RX+s*K,-a*K/RX+s*K]; return prism("ionos",[c(-230,-70),c(230,-70),c(230,70),c(-230,70)],{axis:"z",z:140,t:60,tone:"ghost"}); })(), W=[], L=[];
         const rays=[[0,"acc","L1",F1,-12,-120],[1,"sun","L5",F5,12,200]].filter(r=>S.fq===2||S.fq===r[0]);
         rays.forEach(([,t,n,f,o,la])=>{ W.push({p:[sd(90+o,308),sd(o*.6,72)],tone:t,over:1}); const q=sd(la,170); L.push({id:"l"+n,x:q[0],y:q[1],z:q[2],dy:0,text:`${n} +${f1(idl(S.tec,f))} m`,tone:t==="acc"?"":"sun"}); });
         const ql=sd(-200,200); L.push({id:"lio",x:ql[0],y:ql[1],z:ql[2],dy:-46,text:"전리층",tone:"mute"}); return {B:[slab,rx,sv],W,L,V:[sd(-240,0),sd(240,0)]}; }},
      {n:"건물 반사",k:"직접 해보기",h:"건물에 튕긴 신호가 섞여요",legend:"벽에 수직으로 들어오는 위성으로 계산했어요. 그림은 비율을 줄였어요.",
       b:`<p>같은 신호가 벽에 튕겨 여러 길로 오는 걸 <b>다중 경로</b>라고 해요.</p>`,
       c:S=>ctl(range("벽까지 거리","wd",S.wd,5,40,5,S.wd+" m","5 m","40 m")+picks("바로 오는 신호","blk",["보여요","가려졌어요"],S.blk))+`<p>튕긴 신호는 <b>${f1(extra(S.wd))} m</b> 더 먼 길을 와요. ${S.blk?"바로 오는 신호가 없으니 이 긴 거리를 그대로 믿어 버려요.":"바로 온 신호와 섞여 거리 값이 흔들려요."}</p>`,
       r:`그래서 측량용 안테나 아래에는 땅에서 튕긴 신호를 막는 넓은 판을 달기도 해요. 트인 곳에 높이 두는 것도 좋아요.`,
       scene:S=>{ const aw=-210, ar=aw+S.wd*4, zw=(ar-aw)*Math.tan(30*D)+30, wall=put("tower","wall",aw-45,0,{w:64,d:64,h:170}), rx=put("phone","rx",ar,0,{w:34,d:20,h:60,icon:"globe"}), sq=sd(ar+320,30+185), sv=sat("sv",sq), B=[wall,rx,sv], W=[], L=[above(rx,`튕긴 길 +${f1(extra(S.wd))} m`,{tone:S.blk?"bad":"sun"}),under(wall,"벽")];
         if(S.blk){ const bl=put("tower","blk",ar+105,0,{w:60,d:60,h:120}); B.push(bl); L.push(under(bl,"가린 건물",{tone:"mute"})); }
         W.push({p:[sd(ar,40),sq],tone:S.blk?"cut":"solid",over:1},{p:[sq,sd(aw,zw),sd(ar,40)],tone:S.blk?"bad":"acc",over:1});
         return {B,W,L,V:[sd(ar+340,230)]}; }},
      {n:"위성 배치",k:"직접 해보기",h:"배치가 오차를 부풀려요",legend:"거리 오차를 2 m로 두고 계산했어요. 점선 기둥이 위치가 틀릴 수 있는 범위예요.",
       b:`<p>거리 오차가 위치에서 몇 배로 커지는지를 <b>DOP</b>라고 해요. 머리 위에 하나, 둘레에 셋을 두고 둘레 위성의 높이를 바꿔 봐요.</p>`,
       c:S=>{ const g=dop([[0,S.de],[120,S.de],[240,S.de],[0,90]]); return ctl(range("둘레 위성의 높이각","de",S.de,5,80,5,S.de+"°","낮게 퍼짐","위로 몰림"))+`<p>DOP <b>${f1(g.p)}</b>. 거리 오차가 2 m면 옆으로 약 ${f1(g.h*2)} m, 위아래로 ${f1(g.v*2)} m 틀려요. ${S.de>=60?"위성이 머리 위로 몰려서 크게 부풀었어요.":S.de<=15?"넓게 퍼져서 가장 작아요. 다만 낮은 위성은 공기 오차가 커요.":""}</p>`; },
       r:`보통 위아래 오차가 옆 오차보다 커요. 땅 아래 위성은 볼 수 없어서 늘 위쪽에서만 재기 때문이에요.`,
       scene:S=>{ const g=dop([[0,S.de],[120,S.de],[240,S.de],[0,90]]), rh=Math.min(170,8+g.h*2*9), vh=Math.min(230,6+g.v*2*9), rx=part("sat3Ant","rx",0,0,{w:44,d:44,h:66}), B=[{...CYL,id:"cloud",x:-rh,y:-rh,z:0,w:2*rh,d:2*rh,h:vh,tone:"ghost"},rx], W=[];
         [[0,S.de],[120,S.de],[240,S.de],[0,90]].forEach(([az,el],i)=>{ const q=sky(az,el,260); B.push(sat("d"+i,q)); W.push({p:[[0,0,60],q],tone:"mute"}); });
         return {B,W,L:[{id:"lc",x:rh*.72,y:rh*.72,z:0,dy:30,text:`옆 ±${f1(g.h*2)} m · 위아래 ±${f1(g.v*2)} m`,tone:S.de>=60?"bad":"sun"}],V:[sky(60,0,260),sky(180,0,260),sky(300,0,260),[0,0,270]]}; }},
      {n:"시계와 궤도",k:"직접 해보기",h:"위성도 조금씩 틀려요",legend:"궤도 오차는 2 m로 두고, 그림에서는 크게 키웠어요.",
       b:`<p>위성이 보낸 위치와 시계 정보에도 오차가 있어요. 시계가 <b>1 ns</b> 틀리면 거리는 약 30 cm 틀려요.</p>`,
       c:S=>ctl(range("위성 시계 오차","ns",S.ns,0,20,1,S.ns+" ns","0","20 ns")+range("궤도 오차의 방향","oa",S.oa,0,90,15,S.oa+"°","시선 방향","옆 방향"))+`<p>거리 오차는 시계 때문에 <b>${f1(S.ns*CM)} m</b>, 궤도 때문에 <b>${f1(2*Math.cos(S.oa*D))} m</b>예요.</p>`,
       r:`궤도 오차 중 시선 방향 성분이 거리에 가장 큰 영향을 줘요.`,
       scene:S=>{ const r0=[-170,0], s0=[110,240], L0=Math.hypot(s0[0]-r0[0],s0[1]-r0[1]), u=[(s0[0]-r0[0])/L0,(s0[1]-r0[1])/L0], nv=[-u[1],u[0]], o=S.oa*D, off=[70*(Math.cos(o)*u[0]+Math.sin(o)*nv[0]),70*(Math.cos(o)*u[1]+Math.sin(o)*nv[1])], s1=[s0[0]+off[0],s0[1]+off[1]];
         const rx=put("sat3Ant","rx",r0[0],0,{w:44,d:44,h:66}), real=sat("real",sd(...s0),{st:"off"}), told=sat("sv",sd(...s1)), ck=put("clock","ck",s1[0]+95,s1[1]-50,{w:56,d:56,h:66,t:Math.min(.95,.04+S.ns/22),st:S.ns>10?"bad":"ok"});
         return {B:[rx,real,told,ck],W:[{p:[sd(r0[0],60),sd(...s0)]},{p:[sd(r0[0],60),sd(...s1)],tone:"solid"}],L:[under(real,"실제 자리",{tone:"mute"}),above(told,"알려 준 자리",{tone:"sun",dy:-30}),under(rx,"수신기")]}; }},
      {n:"오차 더하기",k:"직접 해보기",h:"오차는 제곱해서 더해요",legend:"전리층 말고는 대류권 0.5 m, 반사 1 m, 시계·궤도 1 m, 잡음 0.3 m로 둔 예시예요.",
       b:`<p>오차들은 따로따로 생겨서 서로 조금씩 상쇄돼요. 그래서 그냥 더하지 않고 <b>제곱해 더한 뒤 제곱근</b>을 구해요. 여기에 DOP를 곱하면 위치 오차예요.</p>`,
       c:S=>{ const a=BUD(S.io), r=rss(a); return ctl(range("전리층 오차","io",S.io,0,8,.5,S.io+" m","0","8 m")+picks("DOP","dp",DP.map(String),S.dp))+`<p>그냥 더하면 ${f1(a.reduce((s,[,v])=>s+v,0))} m, 제곱 합은 <b>${f1(r)} m</b>. 위치 오차는 약 <b>${f1(r*DP[S.dp])} m</b>예요. ${S.io>=3?"가장 큰 오차 하나가 전체를 거의 정해요.":"큰 오차가 줄면 나머지가 비슷하게 남아요."}</p>`; },
       r:`그래서 가장 큰 오차부터 줄여야 효과가 커요. 작은 오차를 반으로 줄여도 전체는 거의 그대로예요.`,
       scene:S=>{ const a=[...BUD(S.io),["제곱 합",rss(BUD(S.io))]], B=chart(a.map(x=>x[1]),{sp:130,w:60,d:60,unit:28,id:"eb",lag:40,tone:i=>i===5?"sun":i===0?"bad":"navy"}); return {B,L:B.map((b,i)=>(i===4?under:above)(b,`${a[i][0]} ${f1(a[i][1])} m`,{tone:i===5?"sun":"mute"})),V:[[0,0,240]]}; }},
      {n:"줄이는 법",k:"직접 해보기",h:"큰 오차부터 줄여요",legend:"앞 단계의 예시(전리층 4 m, DOP 1.5)에서 출발해 계산했어요.",
       b:`<p>오차마다 줄이는 방법이 달라요. 앞 단계의 예시에서 출발해 한 가지씩 써 보고, 위치 오차가 얼마나 줄어드는지 봐요.</p>`,
       c:S=>ctl(picks("방법","fix",FIX.map(f=>f[0]),S.fix))+`<p>${FIX[S.fix][3]} 위치 오차 ${f1(after(0))} m → <b>${f1(after(S.fix))} m</b>.</p>`,
       r:`실제 수신기는 여러 방법을 한꺼번에 써요. 요즘은 두 주파수를 받는 휴대폰도 늘고 있어요.`,
       scene:S=>{ const k=S.fix, rx=part("sat3Ant","rx",0,0,{w:48,d:48,h:72}), o=[sat("m1",sky(315,62,250),{st:k===1?"ok":"off"}),sat("m2",sky(90,10,260),{st:k===2?"off":"ok",m:k===2?"sun":"steel"}),part("tower","m3",-30,190,{w:70,d:70,h:110,st:k===3?"ok":"off"}),part("sat3Ant","m4",200,-40,{w:50,d:50,h:80,base:1,m:k===4?"sun":"white",st:k===4?"ok":"off"})], nm=["두 주파수","낮은 위성",k===3?"트인 곳":"가까운 건물","기준국"];
         const W=o.map((b,i)=>({p:[[b.x+b.w/2,b.y+b.d/2,b.z+b.h/2],[0,0,60]],tone:k===i+1?(k===2?"cut":"sun"):"mute"}));
         return {B:[rx,...o],W,L:[...o.map((b,i)=>(i===1?above:under)(b,nm[i],{tone:k===i+1?"sun":"mute"})),{id:"res",x:0,y:0,z:0,dy:40,text:`위치 오차 ${f1(after(k))} m`,tone:k===2?"bad":k?"ok":""}]}; }}
    ]};
})();

/* ───── 시계가 달라져요 ───── */
const RELATIV=(()=>{
  const GM=3.986004418e14, C2=299792458**2, RM=6.371e6, DAY=86400, D=Math.PI/180, K=Math.SQRT1_2, CM=.299792458;
  const sr=v=>(v*1000)**2/(2*C2)*DAY*1e6, gr=h=>GM/C2*(1/RM-1/(RM+h*1000))*DAY*1e6, vo=h=>Math.sqrt(GM/(RM+h*1000))/1000, net=h=>gr(h)-sr(vo(h));
  const GPSN=net(20200), RATE=GPSN/DAY/1e6*299792458; // 초마다 쌓이는 거리(m)
  const f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), f2=v=>v.toLocaleString("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2}), sg=v=>(v<0?"−":"+")+f1(Math.abs(v));
  const sd=(a,z=0)=>[a*K/RX,-a*K/RX,z], put=(art,id,a,z,o={})=>{ const [X,Y]=sd(a); return part(art,id,X,Y,{z,...o}); };
  const sat=(id,[X,Y,Z],o={})=>{ const h=o.h||22; return part("sat3Sat",id,X,Y,{w:60,d:20,h,z:Z-h/2,...o}); };
  const NEED=[["차선 3.5 m",3.5],["운동장 100 m",100],["동네 1 km",1000],["도시 10 km",1e4]];
  const dur=s=>s<60?Math.round(s)+"초":s<3600?Math.round(s/60)+"분":`${Math.floor(s/3600)}시간 ${Math.round(s%3600/60)}분`;
  const ECC=e=>-4.442807633e-10*e*Math.sqrt(26559.7e3)*1e9; // 이심률 보정의 가장 큰 값(ns)에 sin E를 곱해요
  const CK=[["쿼츠 손목시계",.5],["원자시계",8.64e-9]];
  const tm=s=>s>=1?f1(s)+"초":s>=1e-6?f1(s*1e6)+" µs":f1(s*1e9)+" ns", dist=m=>m>=1000?big(m/1000)+" km":f1(m)+" m";
  return {id:"gpsrel",title:"시계가 달라져요",sub:"위성의 시계는 땅의 시계와 다르게 가요. 얼마나 다르고, 어떻게 고칠까요?",legend:SIM,key:"상대성 시간 지연 원자시계 10.23 MHz 38 마이크로초 이심률",
    init:()=>({step:0,v:3.9,gh:20200,oh:20200,hrs:6,fixd:0,up:1,need:0,ecc:.01,ea:90,ck:1,days:1}),
    goals:[["빠르기와 중력의 효과",0],["하루 38 µs 계산",2],["미리 늦춰 맞추기",4],["안 고치면 생기는 일",5],["원자시계가 필요한 까닭",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["속도",f1(S.v)+" km/s",0],["하루에 늦어짐",f2(sr(S.v))+" µs",1]];
      if(s===1) return [["높이",num(S.gh)+" km",0],["하루에 빨라짐",f2(gr(S.gh))+" µs",1]];
      if(s===2) return [["중력 효과",sg(gr(S.oh))+" µs",0],["속도 효과",sg(-sr(vo(S.oh)))+" µs",0],["하루 합계",sg(net(S.oh))+" µs",1]];
      if(s===3) return [["쌓인 시계 차이",f1(GPSN*S.hrs/24)+" µs",0],["거리 오차",dist(GPSN*S.hrs/24*CM*1000),1]];
      if(s===4){ const dr=(S.up?GPSN:0)-(S.fixd?GPSN:0); return [["기준 주파수",S.fixd?"10.22999999543 MHz":"10.23 MHz",0],["땅의 시계와 하루 차이",Math.abs(dr)<1e-9?"0 µs":sg(dr)+" µs",1]]; }
      if(s===5) return [["쌓이는 빠르기",`초당 ${Math.round(RATE*100)} cm`,0],["버티는 시간",dur(NEED[S.need][1]/RATE),1]];
      if(s===6){ const v=ECC(S.ecc)*Math.sin(S.ea*D); return [["시계 차이",sg(v)+" ns",1],["거리로",f1(Math.abs(v)*CM)+" m",0]]; }
      const e=CK[S.ck][1]*S.days; return [["어긋난 시간",tm(e),0],["거리로",dist(e*299792458),1]]; },
    steps:[
      {n:"빠르면",k:"직접 해보기",h:"빨리 움직이는 시계는 느리게 가요",legend:"바늘의 차이는 아주 크게 키워 그렸어요.",
       b:`<p>아주 빠르게 움직이는 시계는 멈춰 있는 시계보다 <b>느리게</b> 가요. 차이가 아주 작아서, 정밀한 시계로 하루를 모아야 보여요.</p>`,
       c:S=>ctl(range("움직이는 속도","v",S.v,0,8,.1,f1(S.v)+" km/s","멈춤","초속 8 km"))+`<p>하루에 <b>${f2(sr(S.v))} µs</b> 느려져요. ${S.v<.05?"멈춰 있으면 차이가 없어요.":S.v<.35?"비행기 빠르기쯤이면 거의 0이에요.":Math.abs(S.v-3.9)<.15?"GPS 위성의 빠르기예요. 하루 약 7 µs 느려요.":S.v>7.5?"국제우주정거장쯤의 빠르기예요.":"속도가 두 배면 늦어짐은 네 배예요."}</p>`,
       r:`이 효과는 상대성 이론에서 나와요. 왜 그런지는 ‘상대성 이론’ 앱에서 자세히 다뤄요.`,
       scene:S=>{ const g=put("clock","gck",-200,0,{w:70,d:70,h:84,t:.25}), sv=sat("sv",sd(110,210)), ck=put("clock","sck",230,150,{w:64,d:64,h:76,t:.25-sr(S.v)*.012}), me=put("person","me",-90,0,{h:52});
         return {B:[g,me,sv,ck],W:[{p:[sd(150,210),sd(150+S.v*22,210)],tone:"acc",arrow:1,over:1}],L:[under(g,"멈춘 시계"),above(ck,`${f2(sr(S.v))} µs 늦음`,{tone:"sun"}),under(sv,`초속 ${f1(S.v)} km`,{tone:"mute",dy:40})],V:[sd(340,210),sd(-260,0)]}; }},
      {n:"약하면",k:"직접 해보기",h:"중력이 약한 곳의 시계는 빨리 가요",legend:"높이는 눈금을 줄여 그렸어요. 바늘의 차이는 크게 키웠어요.",
       b:`<p>지구에서 멀어질수록 중력이 약해지고, 그곳의 시계는 <b>빨리</b> 가요. 높이 올라간 시계일수록 하루에 더 많이 앞서요.</p>`,
       c:S=>ctl(range("시계의 높이","gh",S.gh,0,36000,200,num(S.gh)+" km","땅","36,000 km"))+`<p>하루에 <b>${f2(gr(S.gh))} µs</b> 빨라져요. ${!S.gh?"땅 위에 함께 있으면 차이가 없어요.":S.gh<3000?"조금만 올라가도 차이가 생겨요.":"멀어질수록 늘지만, 점점 덜 늘어요."}</p>`,
       r:`땅 위에서도 산꼭대기 시계는 바닷가 시계보다 아주 조금 빨리 가요. 아주 정밀한 시계로 실제로 재 봤어요.`,
       scene:S=>{ const e=part("sat3Earth","earth",0,0,{w:98,d:98,h:98,z:60,dot:1}), top=170, z=top+30+240*Math.sqrt(S.gh/36000), sv=sat("sv",[0,0,z+14],{w:56,d:18,h:20}), g=put("clock","gck",-150,95,{w:60,d:60,h:72,t:.25}), ck=put("clock","sck",120,z-30,{w:60,d:60,h:72,t:.25+gr(S.gh)*.006});
         return {B:[e,g,sv,ck],W:[{p:[[0,0,top],[0,0,z]],tone:"mute"}],L:[under(g,"땅의 시계"),above(ck,`${f2(gr(S.gh))} µs 빠름`,{tone:"sun"})],V:[[0,0,top+290]]}; }},
      {n:"하루 합계",k:"직접 해보기",h:"두 효과를 합치면 하루 약 38 µs",legend:"궤도 높이마다 원궤도 속도로 계산했어요.",
       b:`<p>위성은 빠르게 돌아서 느려지고, 높이 있어서 빨라져요. 원궤도의 속도는 높이로 정해지니, 높이만 바꿔서 두 효과를 합쳐 봐요.</p>`,
       c:S=>ctl(range("궤도 높이","oh",S.oh,400,36000,200,num(S.oh)+" km","400 km","36,000 km"))+`<p>${f1(gr(S.oh))} − ${f1(sr(vo(S.oh)))} = <b>${sg(net(S.oh))} µs</b>. ${Math.abs(S.oh-20200)<=200?"GPS 높이에서는 하루 약 38 µs 앞서요.":S.oh<3200?"낮은 궤도에서는 속도 효과가 이겨서 시계가 늦어져요.":"높이 약 3,200 km보다 높으면 중력 효과가 이겨요."}</p>`,
       r:`국제우주정거장(약 400 km)의 시계는 하루에 약 ${Math.round(-net(400))} µs 늦게 가요. 두 효과가 같아지는 높이는 지구 반지름의 절반쯤이에요.`,
       scene:S=>{ const a=gr(S.oh), b=sr(vo(S.oh)), n=net(S.oh), B=[part("bar","bg",-170,0,{w:66,d:60,h:4+a*4,m:"green",grow:1}),part("bar","bs",-20,0,{w:66,d:60,h:4+b*4,m:"bad",grow:1,delay:60}),part("bar","bn",130,0,{w:66,d:60,h:4+Math.abs(n)*4,m:n>=0?"sun":"violet",grow:1,delay:120})], sv=sat("sv",[130,0,B[2].h+20],{w:56,d:18,h:20});
         return {B:[...B,sv],L:[above(B[0],`중력 +${f1(a)}`,{tone:"ok"}),under(B[1],`속도 −${f1(b)}`,{tone:"bad"}),above(sv,`합계 ${sg(n)} µs`,{tone:"sun"})],V:[[0,0,250]]}; }},
      {n:"거리로",k:"직접 해보기",h:"고치지 않으면 거리 오차가 쌓여요",legend:"GPS 높이의 하루 38.5 µs로 계산했어요. 점선 원이 틀릴 수 있는 범위예요.",
       b:`<p>위성 시계를 고치지 않으면 어긋남이 시간이 갈수록 쌓여요. 쌓인 시간에 빛의 속도를 곱하면 거리 오차가 나와요.</p>`,
       c:S=>{ const us=GPSN*S.hrs/24; return ctl(range("지난 시간","hrs",S.hrs,1,24,1,S.hrs+"시간","1시간","하루"))+`<p>${f1(us)} µs × 300 m ≈ <b>${dist(us*CM*1000)}</b>. ${S.hrs===24?"하루면 10 km가 넘어요.":`한 시간에 약 ${num(GPSN/24*CM*1000)} m씩 늘어요.`}</p>`; },
       r:`시계 1 µs가 거리 약 300 m라는 건 ‘시계와 오차’ 레슨에서 계산했어요. 여기서는 그게 하루 동안 쌓인 거예요.`,
       scene:S=>{ const km=GPSN*S.hrs/24*CM, rr=10+km*13, rx=part("sat3Ant","rx",0,0,{w:46,d:46,h:70}), sv=sat("sv",[-120,-200,260]);
         return {B:[{...CYL,id:"err",x:-rr,y:-rr,z:0,w:2*rr,d:2*rr,h:4,tone:"ghost"},rx,sv],W:[{p:[[0,0,62],[-120,-200,250]],tone:"sun"}],L:[{id:"le",x:rr*.71,y:rr*.71,z:0,dy:28,text:`${dist(km*1000)} 틀릴 수 있어요`,tone:"bad"}],V:[[170,170,0],[-170,-170,0]]}; }},
      {n:"미리 고쳐요",k:"직접 해보기",h:"올리기 전에 시계를 늦춰 둬요",legend:"바늘의 차이는 크게 키워 그렸어요.",
       b:`<p>그래서 위성 시계는 땅에서 일부러 <b>조금 느리게</b> 맞춰 올려요. 궤도에 오르면 상대성 효과로 빨라져서 땅의 시계와 맞아요.</p>`,
       c:S=>{ const dr=(S.up?GPSN:0)-(S.fixd?GPSN:0); return ctl(picks("위성 시계","fixd",["그대로","미리 늦춤"],S.fixd)+picks("위성 자리","up",["땅 위","궤도"],S.up))+`<p>${[["땅에 그대로 두면 당연히 맞아요.","궤도에 올리면 하루 약 38 µs씩 앞서요."],["땅에서는 오히려 하루 약 38 µs씩 늦어요.","궤도에서 <b>땅의 시계와 맞아요.</b>"]][S.fixd][S.up]} 하루 차이 <b>${Math.abs(dr)<1e-9?"0 µs":sg(dr)+" µs"}</b>.</p>`; },
       r:`GPS의 기준 주파수 10.23 MHz를 10.22999999543 MHz로 맞춰 올려요. 100억분의 4.5쯤 늦춘 거예요.`,
       scene:S=>{ const dr=(S.up?GPSN:0)-(S.fixd?GPSN:0), pad=part("pad","pad",0,0,{w:380,d:200,h:10,text:"땅"}), g=part("clock","gck",-110,30,{w:64,d:64,h:76,z:10,t:.25}), z=S.up?240:40, sv=sat("sv",[80,-20,z],{m:S.fixd?"green":"sun"}), ck=part("clock","sck",170,-60,{w:58,d:58,h:70,z:z-30,t:.25+dr*.004});
         return {B:[pad,g,sv,ck],L:[under(g,"땅의 시계"),above(ck,Math.abs(dr)<1e-9?"딱 맞아요":`하루 ${sg(dr)} µs`,{tone:Math.abs(dr)<1e-9?"ok":"bad"})],V:[[0,0,290]]}; }},
      {n:"안 고치면",k:"직접 해보기",h:"몇십 초 만에 차선을 벗어나요",legend:"GPS 높이의 하루 38.5 µs로 계산했어요. 시계 판의 색은 하루 가운데 버티는 시간이에요.",
       b:`<p>미리 고치지 않으면 거리 오차가 1초에 약 ${Math.round(RATE*100)} cm씩 쌓여요. 쓰임에 따라 얼마 만에 쓸 수 없게 되는지 계산해 봐요.</p>`,
       c:S=>ctl(picks("필요한 정확도","need",NEED.map(n=>n[0]),S.need))+`<p>약 <b>${dur(NEED[S.need][1]/RATE)}</b> 만에 넘어서요. ${["자동차 길 안내는 1분도 못 버텨요.","걷는 길 안내도 금세 엉뚱한 곳을 가리켜요.","몇 시간이면 옆 동네로 가 버려요.","하루도 못 가서 다른 도시를 가리켜요."][S.need]}</p>`,
       r:`그래서 상대성 효과는 먼 우주 이야기만이 아니에요. 매일 쓰는 길 안내가 이 계산 덕분에 맞아요.`,
       scene:S=>{ const n=NEED[S.need][1], rr=22+43*Math.log10(n/3.5), me=part("person","me",0,0,{h:54}), ck=part("clock","ck",230,-120,{w:80,d:80,h:96,t:Math.max(.02,Math.min(.98,n/RATE/DAY)),st:"bad"});
         return {B:[{...CYL,id:"need",x:-rr,y:-rr,z:0,w:2*rr,d:2*rr,h:4,tone:"ghost"},me,ck],L:[{id:"ln",x:rr*.71,y:rr*.71,z:0,dy:26,text:NEED[S.need][0],tone:"mute"},above(ck,`${dur(n/RATE)} 버텨요`,{tone:"bad"})],V:[[-200,-200,0],[200,200,0]]}; }},
      {n:"타원 궤도",k:"직접 해보기",h:"궤도가 조금 찌그러져도 고쳐요",legend:"찌그러진 정도는 그림에서 20배로 키웠어요.",
       b:`<p>GPS 궤도는 완전한 원이 아니에요. 지구에 가까워지면 빨라지고 중력도 세져서 시계가 뒤처지고, 멀어지면 다시 앞서요.</p>`,
       c:S=>{ const v=S.ea%180===0?0:ECC(S.ecc)*Math.sin(S.ea*D); return ctl(range("찌그러진 정도","ecc",S.ecc,0,.02,.002,S.ecc.toFixed(3),"원","0.02")+range("궤도 위 자리","ea",S.ea,0,330,30,S.ea+"°","가까운 점","한 바퀴"))+`<p>지금 위성 시계는 <b>${sg(v)} ns</b>, 거리로 ${f1(Math.abs(v)*CM)} m예요. ${!S.ecc?"원이면 이 차이가 생기지 않아요.":"수신기가 궤도 정보로 이만큼을 계산해서 고쳐요."}</p>`; },
       r:`이 차이는 위성마다, 순간마다 달라서 미리 맞춰 둘 수 없어요. 그래서 위성 대신 수신기가 계산해요.`,
       scene:S=>{ const Z=120, A=190, e=S.ecc*20, Bb=A*Math.sqrt(1-e*e), pos=E=>[A*(Math.cos(E)-e)*K-Bb*Math.sin(E)*K,-A*(Math.cos(E)-e)*K-Bb*Math.sin(E)*K,Z], v=S.ea%180===0?0:ECC(S.ecc)*Math.sin(S.ea*D), sp=pos(S.ea*D), pts=seq(73,i=>pos(i/72*2*Math.PI)), W=[];
         let run=[], f=null; for(const q of pts){ const k=q[0]+q[1]>0; if(f!==null&&k!==f){ run.push(q); W.push({p:run,tone:"solid",over:f?1:0}); run=[q]; } else run.push(q); f=k; } W.push({p:run,tone:"solid",over:f?1:0});
         const pe=pos(0), ap=pos(Math.PI), er=part("sat3Earth","earth",0,0,{w:64,d:64,h:64,z:Z-32,dot:1}), sv=sat("sv",sp,{w:56,d:18,h:20});
         return {B:[er,sv],W:[...W,{p:[[0,0,Z],sp],tone:"mute"}],L:[{id:"lp",x:pe[0],y:pe[1],z:Z,dy:42,text:"가까운 점",tone:"mute"},{id:"la",x:ap[0],y:ap[1],z:Z,dy:42,text:"먼 점",tone:"mute"},above(sv,`${sg(v)} ns`,{tone:v<0?"bad":"sun",dy:S.ea>180?-(sp[0]+sp[1])/2-48:-48})]}; }},
      {n:"원자시계",k:"직접 해보기",h:"왜 원자시계를 실을까요?",legend:"손목시계는 한 달에 15초, 원자시계는 하루 10조분의 1쯤 어긋난다고 둔 어림값이에요.",
       b:`<p>빛이 1 m를 가는 데 약 3 ns밖에 안 걸려요. GPS 위성은 정밀한 <b>원자시계</b>를 써요.</p>`,
       c:S=>{ const e=CK[S.ck][1]*S.days; return ctl(picks("위성에 실은 시계","ck",CK.map(c=>c[0]),S.ck)+range("지난 날","days",S.days,1,30,1,S.days+"일","1일","30일"))+`<p>${S.days}일 동안 ${tm(e)} 어긋나요. 거리로는 <b>${dist(e*299792458)}</b>예요. ${S.ck?"남은 어긋남은 관제소가 재서 고침 값으로 알려 줘요.":"위치를 재는 데는 전혀 쓸 수 없어요."}</p>`; },
       r:`관제소는 위성 시계의 오차를 재서 고침 값을 보내요.`,
       scene:S=>{ const sv=sat("sv",[0,0,230],{w:110,d:36,h:40}), c=S.ck?part("chip","ac",0,0,{w:96,d:96,h:34,icon:"clock",m:"sun"}):part("clock","ac",0,0,{w:80,d:80,h:96,t:.6,st:"bad"});
         return {B:[c,sv],W:[{p:[[0,0,S.ck?40:100],[0,0,206]],tone:"mute"}],L:[under(c,CK[S.ck][0],{tone:"mute"}),above(sv,`하루 ${dist(CK[S.ck][1]*299792458)} 어긋남`,{tone:S.ck?"ok":"bad"})]}; }}
    ]};
})();

/* ───── 더 정확하게 ───── */
const DGPS=(()=>{
  const D=Math.PI/180, K=Math.SQRT1_2, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  const sd=(a,z=0)=>[a*K/RX,-a*K/RX,z], put=(art,id,a,z,o={})=>{ const [X,Y]=sd(a); return part(art,id,X,Y,{z,...o}); };
  const sky=(az,el,r=250)=>{ const c=r*Math.cos(el*D), a=az*D; return [c*(Math.sin(a)-Math.cos(a))*K,-c*(Math.sin(a)+Math.cos(a))*K,r*Math.sin(el*D)]; };
  const sat=(id,[X,Y,Z],o={})=>{ const h=o.h||22; return part("sat3Sat",id,X,Y,{w:60,d:20,h,z:Z-h/2,...o}); };
  // 1. 기준국과 받는 쪽이 함께 겪는 오차(m)와 받는 쪽에만 있는 오차
  const COM=[3.2,5.1,2.4,4.0], LOC=[.3,-.2,.4,-.3], SK=[[40,62],[130,35],[220,48],[310,70]];
  // 2. 오차가 땅 위에서 천천히 바뀌는 모형: 서로 다른 파장의 물결을 겹친 오차 마당 200개
  const FIELDS=(()=>{ const r=rng(31); return seq(200,()=>[[80,.6],[220,1.1],[600,1.6]].map(([L,a])=>[L,a*(.6+.8*r()),r()*2*Math.PI])); })();
  const fld=(F,s)=>F.reduce((t,[L,a,p])=>t+a*Math.sin(2*Math.PI*s/L+p),0);
  const resid=memo(d=>.2+Math.sqrt(mean(FIELDS.map(F=>(fld(F,d)-fld(F,0))**2))));
  // 4. 코드 한 칸과 반송파 한 파장
  const CL=299792458, CHIP=CL/1.023e6, LAM=CL/1575.42e6;
  // 5. 트랙터: 6 m 폭으로 여덟 번 지나요
  const AC=[3,.5,.02], farm=memo(k=>{ const r=rng(7), c=seq(8,i=>{ const g=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()); return i*6+g*AC[k]; }); let ov=0, gap=0; for(let x=-3;x<45;x+=.01){ const n=c.filter(v=>Math.abs(x-v)<3).length; if(n>1) ov+=.01; if(!n) gap+=.01; } return {c,ov:ov/48,gap:gap/48}; });
  // 6. 실내: 약해지는 정도(dB, 어림값)
  const PL=[["트인 곳",0],["나무 아래",5],["창가",10],["건물 안쪽",20],["지하 주차장",40]], LIM=-150;
  // 7. 일과 방법
  const JOB=[["길 찾기",10],["비행기 착륙 돕기",2],["땅 경계 측량",.05],["농기계 자동 운전",.05]], HOW=[["혼자",5],["위성 보강",1],["RTK",.02]];
  const mm=v=>v>=1?f1(v)+" m":Math.round(v*100)+" cm";
  const STG=["기준국들이 GPS 신호를 재서 오차를 구해요.","중앙국이 오차를 모아 지역 전체의 고침 값과, 믿을 만한지에 대한 정보를 만들어요.","만든 고침 값을 <b>정지 위성</b>으로 올려 보내요.","정지 위성이 넓은 지역에 한꺼번에 뿌려요. 많은 수신기가 그대로 받을 수 있어요."];
  return {id:"dgps",title:"더 정확하게",sub:"가까운 기준국의 도움을 받으면 몇 m의 오차가 cm까지 줄어요.",legend:EX,key:"DGPS 기준국 SBAS KASS RTK 반송파 측량 실내",
    init:()=>({step:0,sent:0,bl:50,st3:0,wv:0,pr:1,ac:0,pl:0,job:0,how:0}), enter:S=>{ S.st3=0; },
    acts:{send:S=>{ S.sent=S.sent?0:1; }, next3:S=>{ S.st3=(S.st3+1)%4; }, reset3:S=>{ S.st3=0; }},
    goals:[["기준국의 고침 값",0],["거리에 따른 차이",1],["위성으로 넓게 뿌리기",2],["반송파로 cm 재기",3],["실내에서 안 되는 까닭",5],["일에 맞는 방법",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const e=S.sent?LOC:COM.map((v,i)=>v+LOC[i]); return [["고침 값",S.sent?"받는 중":"없음",0],["가장 큰 거리 오차",f1(Math.max(...e.map(Math.abs)))+" m",1]]; }
      if(s===1) return [["기준국과 거리",S.bl+" km",0],["고친 뒤 남는 오차",f1(resid(S.bl))+" m",1]];
      if(s===2) return [["단계",S.st3+1+" / 4",0],["닿는 곳",S.st3===3?"지역 전체":"아직",1]];
      if(s===3){ const L=S.wv?LAM:CHIP; return [["한 칸",S.wv?Math.round(L*100)+" cm":Math.round(L)+" m",0],["오차",mm(L*S.pr/100),1]]; }
      if(s===4){ const a=farm(S.ac); return [["겹친 곳",pct(a.ov),0],["빠진 곳",pct(a.gap),1]]; }
      if(s===5) return [["신호",-130-PL[S.pl][1]+" dBm",1],["받을 수 있는 한계",LIM+" dBm",0]];
      return [["필요한 정확도",mm(JOB[S.job][1]),0],["이 방법의 오차",mm(HOW[S.how][1]),1]]; },
    steps:[
      {n:"기준국",k:"직접 해보기",h:"자리를 아는 곳이 오차를 알려 줘요",legend:"위성마다의 오차 값은 예시예요.",
       b:`<p>자기 위치를 아는 <b>기준국</b>은 잰 거리에서 실제 거리를 빼 오차를 구해요.</p>`,
       c:S=>ctl(act("send",S.sent?"고침 값 끊기":"고침 값 보내기"))+table(["오차(m)",...COM.map((_,i)=>i+1+"번")],[["기준국",...COM.map(v=>"+"+f1(v))],["받는 쪽",...COM.map((v,i)=>{ const e=S.sent?LOC[i]:v+LOC[i]; return `<b>${e<0?"−":"+"}${f1(Math.abs(e))}</b>`; })]])+`<p>${S.sent?"공통 오차를 빼니 0.4 m 이하로 줄었어요.":"위성별로 두 곳의 오차를 비교해 보세요."}</p>`,
       r:`가까운 기준국의 오차로 거리를 고치는 방법이 DGPS예요.`,
       scene:S=>{ const bs=put("sat3Ant","base",-150,0,{w:56,d:56,h:90,base:1,m:"sun"}), rv=put("sat3Ant","rov",150,0,{w:52,d:52,h:84}), B=[bs,rv], W=[];
         SK.forEach(([az,el],i)=>{ const q=sky(az,el); B.push(sat("q"+i,q)); W.push({p:[q,sd(-150,76)],tone:"mute"},{p:[q,sd(150,70)],tone:"mute"}); });
         W.push({p:[sd(-120,50),sd(120,50)],tone:S.sent?"acc":"cut",flow:S.sent?go2(1.2,"sun",3):null});
         return {B,W,L:[under(bs,"기준국"),under(rv,"받는 쪽"),{id:"lr",x:0,y:0,z:50,dy:-22,text:S.sent?"고침 값":"끊김",tone:S.sent?"sun":"mute"}],V:[sky(0,0),sky(180,0)]}; }},
      {n:"거리 차이",k:"직접 해보기",h:"멀어질수록 오차가 달라져요",legend:"오차가 땅 위에서 천천히 바뀐다고 본 모형으로 계산했어요. 막대는 그 가운데 한 경우예요.",
       b:`<p>기준국과 가까우면 하늘의 오차가 거의 같아요. 멀어질수록 신호가 지나는 공기가 달라져서 고침 값이 덜 맞아요.</p>`,
       c:S=>ctl(range("기준국과 거리","bl",S.bl,0,300,10,S.bl+" km","바로 옆","300 km"))+`<p>고친 뒤 남는 오차 약 <b>${f1(resid(S.bl))} m</b>. ${S.bl<=20?"가까워서 공통 오차가 거의 다 지워져요.":S.bl>=150?"멀어서 고침 값의 효과가 많이 줄었어요.":"거리가 늘수록 조금씩 커져요."}</p>`,
       r:`그래서 기준국을 곳곳에 촘촘히 세워요. 여러 기준국을 묶어 내 자리에 맞는 고침 값을 만들어 주기도 해요.`,
       scene:S=>{ const a0=-270, k=1.8, bs=put("sat3Ant","base",a0,0,{w:52,d:52,h:84,base:1,m:"sun"}), rv=put("sat3Ant","rov",a0+S.bl*k,0,{w:48,d:48,h:78}), F=FIELDS[3], B=[bs,rv];
         for(let i=0;i<=10;i++){ const s=i*30, [X,Y]=sd(a0+s*k), on=Math.abs(s-S.bl)<15||i===0; B.push(part("bar","f"+i,X+70*K,Y+70*K,{w:26,d:26,h:6+Math.abs(fld(F,s)+3)*22,m:on?"sun":"violet",grow:1,delay:i*25})); }
         return {B,W:[{...link(bs,rv),tone:S.bl?"road":"mute"}],L:[under(bs,"기준국"),above(rv,`남는 오차 ${f1(resid(S.bl))} m`,{tone:"sun",dy:-30})],V:[sd(300,0),sd(a0-40,0)]}; }},
      {n:"위성 보강",k:"직접 해보기",h:"정지 위성이 고침 값을 뿌려요",
       b:`<p>넓은 땅에 기준국 여러 곳을 두고, 모은 오차로 지역 전체의 고침 값을 만들어요. 이걸 정지 위성이 넓게 뿌려 줘요.</p>`,
       c:S=>ctl(act("next3",S.st3<3?"다음 단계 보기":"처음부터 다시")+act("reset3","처음으로",1))+`<p>${S.st3+1}. ${STG[S.st3]}</p>`,
       r:`이 방식을 SBAS라고 해요. 미국 WAAS, 유럽 EGNOS가 있고 우리나라는 KASS를 운영해요. 비행기 착륙 안내에도 써요.`,
       scene:S=>{ const k=S.st3, gs=sat("gps",[-260,-230,260],{w:52,d:18,h:20}), bases=[-150,0,150].map((y,i)=>part("sat3Ant","b"+i,-200,y,{w:46,d:46,h:74,base:1,m:"sun"})), hq=part("tower","hq",20,0,{w:80,d:76,h:100}), geo=sat("geo",[60,-170,330],{m:"violet"}), ph=part("phone","ph",230,40,{icon:"globe"}), pe=part("person","pe",210,-110,{h:52});
         const mid=b=>[b.x+b.w/2,b.y+b.d/2,b.z+b.h*.7], fl=(a,b,on,t="sun")=>({p:[mid(a),mid(b)],tone:on?"sun":"mute",flow:on?go2(1.3,t,2):null});
         const W=[...bases.map(b=>fl(gs,b,k===0)),...bases.map(b=>fl(b,hq,k===1,"acc")),fl(hq,geo,k===2,"acc"),fl(geo,ph,k===3,"green"),fl(geo,pe,k===3,"green")];
         return {B:[gs,...bases,hq,geo,ph,pe],W,L:[above(gs,"GPS 위성",{tone:k===0?"sun":"mute"}),under(bases[2],"기준국",{tone:k===0||k===1?"sun":"mute"}),under(hq,"중앙국",{tone:k===1||k===2?"sun":"mute"}),above(geo,"정지 위성",{tone:k>=2?"sun":"mute"}),under(ph,"수신기",{tone:k===3?"sun":"mute"})]}; }},
      {n:"반송파",k:"직접 해보기",h:"물결을 세면 cm까지 재요",legend:"물결의 개수는 줄여서 그렸어요.",
       b:`<p>신호의 <b>코드</b> 한 칸보다 신호를 나르는 물결인 <b>반송파</b> 한 주기가 훨씬 짧아요.</p>`,
       c:S=>{ const L=S.wv?LAM:CHIP; return ctl(picks("무엇으로 잴까요?","wv",["코드","반송파"],S.wv)+range("맞추는 정밀도","pr",S.pr,1,10,1,`한 칸의 ${S.pr}%`,"1%","10%"))+`<p>한 칸이 ${S.wv?Math.round(L*100)+" cm":Math.round(L)+" m"}라서 오차는 약 <b>${mm(L*S.pr/100)}</b>예요. ${S.wv?"기준국과 함께 물결 수를 알아내요.":"코드만으로는 m 단위보다 줄이기 어려워요."}</p>`; },
       r:`반송파와 기준국을 함께 써서 바로바로 cm로 재는 방법을 RTK라고 해요. 물결 수를 맞히는 데 몇 초에서 몇 분이 걸려요.`,
       scene:S=>{ const A=[-280,190], Bp=[260,40], L=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]), u=[(Bp[0]-A[0])/L,(Bp[1]-A[1])/L], nv=[-u[1],u[0]], n=S.wv?18:5, amp=S.wv?16:20, sv=sat("sv",sd(A[0]-30,A[1]+20)), rx=put("sat3Ant","rx",Bp[0]+20,0,{w:48,d:48,h:72});
         const f=t=>S.wv?Math.sin(2*Math.PI*n*t):(Math.floor(2*n*t)%2?-1:1), pts=seq(S.wv?361:2*n*12+1,i=>{ const t=i/(S.wv?360:2*n*12), w=f(t)*amp, a=A[0]+u[0]*L*t+nv[0]*w, z=A[1]+u[1]*L*t+nv[1]*w; return sd(a,z); });
         const t0=.5, t1=.5+1/n, q0=sd(A[0]+u[0]*L*t0+nv[0]*(amp+16),A[1]+u[1]*L*t0+nv[1]*(amp+16)), q1=sd(A[0]+u[0]*L*t1+nv[0]*(amp+16),A[1]+u[1]*L*t1+nv[1]*(amp+16));
         return {B:[sv,rx],W:[{p:pts,tone:S.wv?"acc":"sun",over:1},{p:[q0,q1],tone:"solid",over:1}],L:[{id:"lw",x:(q0[0]+q1[0])/2,y:(q0[1]+q1[1])/2,z:(q0[2]+q1[2])/2,dy:-20,text:`한 칸 = ${S.wv?Math.round(LAM*100)+" cm":Math.round(CHIP)+" m"}`,tone:"sun"},under(rx,"수신기")]}; }},
      {n:"밭 가는 길",k:"직접 해보기",h:"cm가 필요한 일들",legend:"흔들림을 제멋대로 뽑은 모형으로 계산했어요. 띠 하나가 트랙터가 한 번 지나간 자리예요.",
       b:`<p>땅 경계를 재는 <b>측량</b>이나 줄을 맞춰 달리는 농기계는 cm 정확도가 필요해요. 트랙터가 6 m 폭으로 밭을 여덟 번 지나가요.</p>`,
       c:S=>{ const a=farm(S.ac); return ctl(picks("위치 정확도","ac",["혼자 (약 3 m)","보정 (약 0.5 m)","RTK (약 2 cm)"],S.ac))+`<p>겹친 곳 ${pct(a.ov)}, 빠진 곳 <b>${pct(a.gap)}</b>. ${S.ac===2?"줄이 거의 딱 맞아요. 씨앗과 비료를 아낄 수 있어요.":"줄이 흔들려서 겹치거나 비는 곳이 생겨요."}</p>`; },
       r:`요즘은 RTK를 단 트랙터가 사람이 운전대를 잡지 않아도 곧게 달려요. 공사 장비와 드론 측량에도 써요.`,
       scene:S=>{ const a=farm(S.ac), s=8, B=a.c.map((c,i)=>({id:"row"+i,x:-200+(c-3)*s,y:-150,z:i*.4,w:6*s,d:300,h:3,tone:i%2?"sun thin":"acc thin"})), tx=-200+a.c[7]*s;
         B.push({id:"cab",x:tx-16,y:118,z:4,w:32,d:30,h:44,tone:"sun"},{id:"hood",x:tx-12,y:148,z:4,w:24,d:30,h:24,tone:"acc"},{...WHEEL,id:"wl",x:tx-24,y:118,z:0,w:8,d:34,h:34,tone:"dark"},{...WHEEL,id:"wr",x:tx+16,y:118,z:0,w:8,d:34,h:34,tone:"dark"});
         const ant=part("sat3Ant","ant",tx,133,{w:22,d:22,h:30,z:48}); B.push(ant);
         return {B,L:[{id:"lt",x:tx,y:160,z:30,dy:40,text:"트랙터",tone:"mute"},{id:"lg",x:-200+21*s,y:-150,z:0,dy:-30,text:`빠진 곳 ${pct(a.gap)}`,tone:a.gap>.01?"bad":"ok"}]}; }},
      {n:"실내",k:"직접 해보기",h:"왜 건물 안에서는 안 될까요?",legend:"약해지는 정도와 받을 수 있는 한계는 설명을 위한 어림값이에요.",
       b:`<p>GPS 신호는 땅에 닿을 때 잡음보다도 약해요. 잎과 지붕, 벽을 지날 때마다 더 약해져요. <b>dB</b>가 10 줄면 세기는 10분의 1이에요.</p>`,
       c:S=>{ const l=PL[S.pl][1], sig=-130-l; return ctl(picks("어디에 있나요?","pl",PL.map(p=>p[0]),S.pl))+`<p>신호 <b>${sig} dBm</b>. ${sig>=LIM?"아직 받을 수 있어요.":"너무 약해서 위치를 못 구해요."} ${l?`트인 곳보다 ${l===5?"약 3배":l===10?"10배":l===20?"100배":"1만 배"} 약해요.`:"가장 센 상태예요."}</p>`; },
       r:`그래서 실내에서는 와이파이나 휴대폰 기지국 신호로 자리를 어림해요. 지도 앱이 건물 안에서 덜 정확한 까닭이에요.`,
       scene:S=>{ const l=PL[S.pl][1], sig=-130-l, ok=sig>=LIM, sv=sat("sv",[0,0,330]), ph=part("phone","ph",0,0,{w:40,d:24,h:72,icon:ok?"globe":"x",c:ok?"var(--acc)":"var(--bad)",st:ok?"ok":"bad"}), B=[sv,ph], L=[under(ph,`${sig} dBm`,{tone:ok?"ok":"bad"})];
         const ly=l===5?[[5,"leaf","green","잎"]]:l===10?[[10,"glass","steel","유리창"]]:l===20?[[20,"roof","navy","지붕과 벽"]]:l===40?[[20,"roof","navy","지붕"],[40,"ground","card","땅과 콘크리트"]]:[];
         ly.forEach(([,id,m,t],i)=>{ const b=part("pad",id,0,0,{w:220,d:150,h:12,z:120+i*70,m}); B.push(b); L.push({id:"l"+id,x:110,y:-75,z:b.z+12,dy:-4,text:t,tone:"mute"}); });
         return {B,W:[{p:[[0,0,318],[0,0,80]],tone:ok?"sun":"cut"}],L,V:[[0,0,350]]}; }},
      {n:"고르기",k:"직접 해보기",h:"일에 맞는 방법을 골라요",legend:"필요한 정확도와 방법별 오차는 설명을 위한 어림값이에요. 막대 높이는 한 칸에 10배씩 커지는 눈금이에요.",
       b:`<p>정확할수록 장비와 기준국이 더 필요해요. 일마다 필요한 정확도에 맞춰 골라요. 막대는 방법마다의 오차, 점선 판은 필요한 정확도예요.</p>`,
       c:S=>{ const need=JOB[S.job][1], e=HOW[S.how][1], ok=e<=need, best=HOW.findIndex(h=>h[1]<=need); return ctl(picks("할 일","job",JOB.map(j=>j[0]),S.job)+picks("방법","how",HOW.map(h=>h[0]),S.how))+`<p>${!ok?`부족해요. ${mm(need)} 안으로 맞아야 하는데 ${mm(e)}쯤 틀려요.`:S.how>best?"되기는 하지만 장비가 비싸고 기준국이 필요해요. 이 일에는 넘쳐요.":S.job===1&&S.how===1?"딱 맞아요. 위성 보강은 믿을 만한지도 함께 알려 줘서 비행기에 써요.":"<b>딱 맞아요.</b> 필요한 만큼만 정확해요."}</p>`; },
       scene:S=>{ const lg=v=>(Math.log10(v)+2.4)*55, need=JOB[S.job][1], B=HOW.map(([,v],i)=>part("bar","hb"+i,-150+i*150,0,{w:70,d:70,h:lg(v),m:i===S.how?(v<=need?"green":"bad"):"steel",grow:1,delay:i*60}));
         const nz=lg(need); B.push({id:"need",x:-220,y:-60,z:nz,w:440,d:120,h:2,tone:"ghost"});
         return {B,L:[...B.slice(0,3).map((b,i)=>above(b,`${HOW[i][0]} ${mm(HOW[i][1])}`,{tone:i===S.how?"":"mute"})),{id:"ln",x:220,y:-60,z:nz,dy:-70,text:`필요 ${mm(need)}`,tone:"sun"}],V:[[0,0,250]]}; }}
    ]};
})();
