"use strict";
/* ═════════ 2장 새 부품: 오실로스코프, 레이저 모듈, 광검출기 ═════════ */
{
  const sm1=x=>x<=0?0:x>=1?1:x*x*(3-2*x), q=v=>v.toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // 기호 값 목록 v를 시간 t(기호 단위)에서 읽어요. sm은 값이 바뀌는 데 걸리는 시간(기호 단위)이에요.
  const wave=(v,t,sm)=>{ let y=v[0]; for(let i=1;i<v.length;i++) y+=(v[i]-v[i-1])*(sm>.001?sm1((t-i)/sm+.5):t>=i?1:0); return y; };
  const gauss=r=>(r()+r()+r()+r()-2)*1.732;
  const railOf=(L,sm)=>{ const lv=Array.from({length:L},(_,i)=>i/(L-1)); return {lv,rail:(b,tau)=>{ let lo=9,hi=-9; for(const a of lv) for(const c of lv){ const y=wave([a,b,c],1+tau,sm); lo=Math.min(lo,y); hi=Math.max(hi,y); } return [lo,hi]; }}; };
  // 심볼 안 tau(0~1) 지점에서 눈이 열린 높이(잡음 6σ를 뺀 값, 가장 센 빛을 1로 본 값)
  const gapAt=(L,sm,nz,tau)=>{ const {lv,rail}=railOf(L,sm); let g=9; for(let j=0;j<L-1;j++) g=Math.min(g,rail(lv[j+1],tau)[0]-rail(lv[j],tau)[1]); return g-6*nz; };
  // 눈 모양 읽기: h는 눈 높이, hr은 단계 한 칸 간격에 대한 비율, w는 눈 폭(비트 하나가 1)
  const eyeStat=(L,sm,nz,jt)=>{
    const {lv,rail}=railOf(L,sm), G=1/(L-1), gap=tau=>gapAt(L,sm,nz,tau);
    const H=Math.max(0,gap(.5)); let t0=-1,t1=-1;
    if(H>0) for(let k=0;k<=50;k++){ const tau=k/50; if(gap(tau)>=H*.5){ if(t0<0) t0=tau; t1=tau; } }
    const W0=t0<0?0:Math.min(1,t1-t0+.02), W=Math.max(0,W0-6*jt), tc=t0<0?.5:(t0+t1)/2, box=[];
    if(H>0&&W>0) for(let j=0;j<L-1;j++) box.push([tc-W/2,tc+W/2,rail(lv[j],.5)[1]+3*nz,rail(lv[j+1],.5)[0]-3*nz]);
    return {h:H,hr:H/G,w:W,tc,box};
  };
  // 오실로스코프: 파형(v), 눈 모양(eye), 별자리(con), 사인파(sin) 중 하나를 화면에 그려요.
  ART.optical2Scope=(w,d,h,o)=>{
    const sx=w*.04, sw=w*.92, sz=h*.09, sh=h*.84, Y=d, X=t=>sx+sw*t, Z=y=>clamp(sz+sh*(.14+.72*y),sz+2,sz+sh-2), cc=o.col||"#7cc4ff";
    let s=cube(0,0,0,w,d,h,MAT.navy)+onF(sx,sz,sw,sh,Y,"#0c1729");
    for(let i=1;i<4;i++) s+=line([[sx+2,Y,Z((i-.5)/3)],[sx+sw-2,Y,Z((i-.5)/3)]],"rgba(255,255,255,.09)",1);
    for(let i=1;i<8;i++) s+=line([[X(i/8),Y,sz+2],[X(i/8),Y,sz+sh-2]],"rgba(255,255,255,.07)",1);
    const dot=(x,z,r,f)=>{ const [a,b]=P(x,Y,z); return `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${r}" style="fill:${f}"/>`; };
    if(o.v){
      const v=o.v, T=v.length, sm=o.sm??.12, ns=o.ns, N=T*10, XT=t=>X(.03+.94*t/T);
      const nz=t=>{ if(!ns) return 0; const u=clamp(t-.5,0,T-1), i=Math.min(T-2,Math.floor(u)), f=(u-i)*Math.PI; return T<2?ns[0]:ns[i]*(1+Math.cos(f))/2+ns[i+1]*(1-Math.cos(f))/2; };
      if(o.tk) for(let i=0;i<=T;i++) s+=line([[XT(i),Y,sz+3],[XT(i),Y,sz+sh-3]],"rgba(255,255,255,.2)",1,'stroke-dasharray="3 5"');
      for(const y of o.thr||[]) s+=line([[sx+2,Y,Z(y)],[sx+sw-2,Y,Z(y)]],"#ffc94d",1.6,'stroke-dasharray="6 5"');
      const a=[]; for(let i=0;i<=N;i++){ const t=T*i/N; a.push([XT(t),Y,Z(wave(v,t,sm)+nz(t))]); }
      s+=line(a,cc,2.6);
      (o.dec||[]).forEach((k,i)=>{ if(k) s+=dot(XT(i+.5),Z(wave(v,i+.5,sm)+nz(i+.5)),5,k===2?"#ff6b57":"#5fe08a"); });
      (o.lb||[]).forEach((t,i)=>{ s+=word(String(t),"F",XT(i+.5),Y,sz+sh*.06,Math.min(18,sh*.13),"#cfe3ff",1); });
    }
    if(o.eye){
      const e=o.eye, L=e.L||2, sm=e.sm??.15, nzv=e.nz||0, jt=e.jt||0, n=e.n??60, r=rng(e.seed||7), XE=t=>X(.04+.92*(t-.5)/2), lvl=Array.from({length:L},(_,i)=>i/(L-1));
      for(const b of e.ob||[]) s+=onF(XE(1+b[0]),Z(b[2]),XE(1+b[1])-XE(1+b[0]),Z(b[3])-Z(b[2]),Y,e.bad?"rgba(255,107,87,.28)":"rgba(95,224,138,.28)");
      for(let k=0;k<n;k++){ const seq3=[0,1,2].map(()=>lvl[Math.floor(r()*L)]), dn=gauss(r)*nzv, dt=gauss(r)*jt, a=[];
        for(let i=0;i<=24;i++){ const t=.5+2*i/24; a.push([XE(t),Y,Z(wave(seq3,t+dt,sm)+dn)]); }
        s+=line(a,cc,1.5,'opacity=".5"'); }
      if(e.sp!==undefined) s+=line([[XE(1+e.sp),Y,sz+3],[XE(1+e.sp),Y,sz+sh-3]],"#ffc94d",2,'stroke-dasharray="6 5"');
      if(e.hl==="h") s+=line([[XE(1.5),Y,Z(0)],[XE(1.5),Y,Z(1)]],"#ffc94d",3)+line([[XE(1.5)-6,Y,Z(0)],[XE(1.5)+6,Y,Z(0)]],"#ffc94d",3)+line([[XE(1.5)-6,Y,Z(1)],[XE(1.5)+6,Y,Z(1)]],"#ffc94d",3);
      if(e.hl==="w") s+=line([[XE(1),Y,Z(.5)],[XE(2),Y,Z(.5)]],"#ffc94d",3)+line([[XE(1),Y,Z(.5)-6],[XE(1),Y,Z(.5)+6]],"#ffc94d",3)+line([[XE(2),Y,Z(.5)-6],[XE(2),Y,Z(.5)+6]],"#ffc94d",3);
      if(e.hl==="x") s+=dot(XE(1),Z(.5),7,"#ffc94d")+dot(XE(2),Z(.5),7,"#ffc94d");
    }
    if(o.con){
      const c=o.con, m=c.m||4, k=c.k||6, r=rng(c.seed||3), nzv=c.nz||0, R=Math.min(sw,sh)*.4, cx=sx+sw/2, cz=sz+sh/2, n=m===2?2:Math.round(Math.sqrt(m)), pts=[];
      s+=line([[sx+4,Y,cz],[sx+sw-4,Y,cz]],"rgba(255,255,255,.22)",1)+line([[cx,Y,sz+3],[cx,Y,sz+sh-3]],"rgba(255,255,255,.22)",1);
      for(let i=0;i<n;i++) for(let j=0;j<(m===2?1:n);j++) pts.push([(i/(n-1))*2-1,m===2?0:(j/(n-1))*2-1]);
      for(const [u,v] of pts) for(let i=0;i<k;i++) s+=dot(cx+(u+gauss(r)*nzv)*R*1.15,cz+(v+gauss(r)*nzv)*R,m>=64?2.2:3,cc);
    }
    if(o.sin){
      const T=o.cyc||2.5;
      for(const c of o.sin){ const p=[]; for(let i=0;i<=70;i++){ const t=i/70; p.push([X(.04+.92*t),Y,Z(.5+.42*(c.a??1)*Math.sin(2*Math.PI*(t*T+(c.ph||0))))]); } s+=line(p,c.c||cc,c.wd||2.6,c.dash?'stroke-dasharray="7 5"':""); }
    }
    return s;
  };
  ART.optical2Scope.fn={wave,eyeStat,gapAt,gauss};
  SIZE.optical2Scope=[230,50,128];

  // 레이저 모듈: 오른쪽 앞에서 빛이 나가요. lv(0~1)는 밝기, bm은 퍼지는 빛의 길이, spd는 끝에서의 반폭
  ART.optical2Laser=(w,d,h,o)=>{
    const m=mat(o,"navy"), lv=o.lv??0, zc=h*.5; let s="";
    if(o.bm&&lv>0) s+=pg([[w,d/2-3,zc],[w+o.bm,d/2-(o.spd||12),zc],[w+o.bm,d/2+(o.spd||12),zc],[w,d/2+3,zc]],`rgba(255,150,70,${(.1+.4*lv).toFixed(2)})`,NOL);
    s+=cube(0,0,0,w,d,h,m);
    for(let i=0;i<4;i++) s+=cube(w*.1+i*w*.18,d,0,w*.07,8,h*.2,MAT.steel);
    s+=onT(w*.08,d*.14,w*.56,d*.72,h,"rgba(255,255,255,.2)")+word(o.text||(o.led?"LED":"LD"),"T",w*.36,d*.5,h,Math.min(18,w*.22),"#fff");
    s+=onR(d*.28,h*.22,d*.44,h*.56,w,"#16203a",'class="k"')+onR(d*.36,h*.32,d*.28,h*.36,w,lv>0?`rgba(255,${(150+60*lv)|0},90,${(.35+.65*lv).toFixed(2)})`:"#3a4660");
    s+=line([[w,d/2,zc],[w+(o.fl??16),d/2,zc]],"var(--outline)",5)+line([[w,d/2,zc],[w+(o.fl??16),d/2,zc]],"#e6ecf3",2.4);
    if(o.st==="bad") s+=ico("x","S",w*.4,d*.5,h+2,Math.min(w,d)*.5,"#ff6b57",4);
    return s;
  };
  SIZE.optical2Laser=[96,70,56];

  // 광검출기: 금속 통 위의 창으로 빛을 받아요. lv(0~1)는 받는 빛의 세기
  ART.optical2Photo=(w,d,h,o)=>{
    const x=w/2, y=d/2, r=w/2-2, lv=o.lv??0; let s=cyl(x,y,0,r,6,MAT.steel)+cyl(x,y,6,r*.74,h-6,mat(o,"steel"));
    s+=disc(x,y,h,r*.56,"#101a30",NOL)+disc(x,y,h,r*.44,lv>0?`rgba(255,${(150+60*lv)|0},90,${(.3+.7*lv).toFixed(2)})`:"#34466a",NOL)+disc(x,y,h,r*.18,"rgba(255,255,255,.35)",NOL);
    if(o.st==="bad") s+=ico("x","S",x,y,h+2,r*1.1,"#ff6b57",4);
    return s;
  };
  SIZE.optical2Photo=[64,64,52];
}

const LASERPD=(()=>{
  const F=ART.optical2Scope.fn, BITS=[1,0,1,1,0,0,1,0,1,0,0,1,1,1,0,1], ITH=8, SLOPE=.3, RESP=.9, SIG=2, K=.1;
  const lp=I=>I<=ITH?I*.005:(I-ITH)*SLOPE+.04, curI=P=>RESP*P;
  // 받는 빛(µW)마다 잡음 속에서 틀리는 비트 수 (4,000개를 보내 봐요)
  const miss=memo(P=>{ const r=rng(5), s=curI(P); let e=0; for(let i=0;i<4000;i++){ const b=r()<.5?1:0, x=(b?s:0)+F.gauss(r)*SIG; if((x>s/2?1:0)!==b) e++; } return e; });
  const noise=memo(P=>{ const r=rng(8); return seq(16,()=>F.gauss(r)*SIG/curI(P)); });
  const rise=bw=>350/bw, bitT=r=>1000/r;                       // ps
  const BWS=[3,25], lam=T=>1550+K*(T-25);
  const ld=(x,y,o={})=>part("optical2Laser","ld",x,y,o), pd=(x,y,o={})=>part("optical2Photo","pd",x,y,o);
  const sc0=o=>part("optical2Scope","sc",o.x??0,o.y??90,{v:BITS.slice(0,8),thr:[.5],tk:1,...o});
  return {id:"laser-pd",title:"빛을 만들고 받는 부품",sub:"전기를 빛으로 바꾸는 부품과, 빛을 다시 전기로 바꾸는 부품이에요.",legend:"그림의 빛 색은 눈에 안 보이는 적외선을 색칠한 거예요. "+EX,key:"LED 레이저 다이오드 광검출기 포토다이오드 문턱 전류 감도 잡음 응답 속도 대역폭 온도 파장",
    init:()=>({step:0,mode:0,cur:14,pin:100,pw:20,dev:1,rate:10,tmp:25}), enter:S=>{},
    goals:[["LED와 레이저의 차이",0],["빛에 정보 싣기",1],["전류와 빛 세기",2],["빛을 전류로 바꾸기",3],["감도와 잡음",4],["응답 속도의 한계",5],["온도와 파장",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["광원","LED · 레이저",0]];
      if(s===1) return [["한 번에 싣는 비트",S.mode?"2비트":"1비트",1],["빛의 세기 단계",S.mode?"4단계":"2단계",0]];
      if(s===2) return [["전류",S.cur+"mA",0],["빛 세기",lp(S.cur).toFixed(2)+"mW",1]];
      if(s===3) return [["받은 빛",S.pin+"µW",0],["전류",curI(S.pin).toFixed(0)+"µA",1]];
      if(s===4) return [["신호 ÷ 잡음",(curI(S.pw)/SIG).toFixed(1)+"배",1],["틀린 비트",num(miss(S.pw))+" / 4,000개",miss(S.pw)?1:0]];
      if(s===5){ const t=rise(BWS[S.dev]), b=bitT(S.rate); return [["올라가는 시간",t.toFixed(0)+"ps",0],["비트 하나",b.toFixed(0)+"ps",1]]; }
      return [["온도",S.tmp+"℃",0],["파장",lam(S.tmp).toFixed(2)+"nm",1]]; },
    steps:[
      {n:"두 광원",k:"개념",h:"전구와 손전등",
       b:`<p>전구는 사방으로, 손전등은 한쪽으로 빛을 보내요. 광통신의 광원도 둘이에요. <b>LED</b>는 넓게 퍼지고 <b>레이저</b>(레이저 다이오드)는 가늘게 모아요.</p><p>광섬유 안쪽 길은 아주 가늘어서, 모인 빛일수록 많이 들어가요.</p>`,
       r:`LED는 싸고 튼튼해서 짧은 길과 낮은 속도에 써요. 빠르고 먼 길은 보통 레이저예요. 빛이 나오는 원리는 optics 앱에서 봐요.`,
       scene:()=>{ const a=ld(-290,-100,{led:1,lv:.7,bm:150,spd:62,text:"LED",m:"green"}), b=ld(-290,100,{lv:.9,bm:150,spd:9}), f1=part("pad","f1",20,-100,{w:150,d:14,h:10,m:"steel"}), f2=part("pad","f2",20,100,{w:150,d:14,h:10,m:"steel"}); return {B:[a,b,f1,f2],L:[above(a,"LED: 넓게 퍼져요",{tone:"mute"}),above(b,"레이저: 가늘게 모여요",{tone:"sun"}),under(f1,"광섬유 입구",{tone:"mute"}),under(f2,"대부분 들어가요",{tone:"ok"})],V:[[-290,-100,60],[170,100,0]]}; }},
      {n:"싣는 법",k:"직접 해보기",h:"빛이 말을 하려면 세기가 바뀌어야 해요",
       b:`<p>켜 두기만 한 손전등은 아무 말도 안 해요. 빛에 정보를 실으려면 <b>세기를 바꿔야</b> 해요. 껐다 켜기, 또는 밝기 단계 바꾸기예요.</p>`,
       c:S=>ctl(picks("싣는 방법","mode",["껐다 켜기","밝기 4단계"],S.mode))+`<p>${S.mode?"한 번에 <b>2비트</b>를 실어요. 대신 단계 사이가 좁아서 잡음에 약해요.":"켜짐이 1, 꺼짐이 0이에요. 단계가 둘뿐이라 알아보기 쉬워요."}</p>`,
       r:`전류를 바로 바꾸는 방법을 직접 변조라고 해요. 빠르고 먼 길에는 빛을 따로 조절하는 변조기를 쓰기도 해요.`,
       scene:S=>{ const v=S.mode?[3,1,2,0,3,1,0,2].map(x=>x/3):BITS.slice(0,8), a=ld(-270,-80,{lv:S.mode?.6:.95,bm:70,spd:8}), p=pd(250,-80,{lv:S.mode?.5:.7}), sc=part("optical2Scope","sc",0,90,{v,tk:1,lb:S.mode?["11","01","10","00","11","01","00","10"]:BITS.slice(0,8)}); return {B:[a,sc,p],L:[above(a,"레이저",{tone:"mute"}),above(p,"받는 쪽",{tone:"mute"}),under(sc,S.mode?"세기 4단계":"세기 2단계",{tone:"sun"})],W:[{...link(a,p),flow:go2(1.4,"sun",S.mode?4:2)}]}; }},
      {n:"전류와 빛",k:"직접 해보기",h:"문턱을 넘어야 레이저가 켜져요",legend:"전류와 빛 세기는 설명용 예시 값이에요.",
       b:`<p>레이저는 전류를 먹고 빛을 내요. 그런데 전류가 작으면 거의 빛나지 않아요. 켜지는 경계가 <b>문턱 전류</b>예요. 예시 레이저는 ${ITH}mA예요.</p>`,
       c:S=>ctl(range("전류","cur",S.cur,0,30,1,S.cur+"mA","0mA","30mA"))+`<p>${S.cur<=ITH?`문턱(${ITH}mA)을 넘지 못해서 거의 꺼져 있어요. 빛은 <b>${lp(S.cur).toFixed(2)}mW</b>예요.`:`문턱보다 ${S.cur-ITH}mA 더 흘러요. 그만큼에 비례해서 <b>${lp(S.cur).toFixed(2)}mW</b>를 내요.`}</p>`,
       r:`문턱 전류와 기울기는 레이저마다, 온도마다 달라요. 꺼짐을 문턱 근처에 두면 켜지는 속도가 빨라져요.`,
       scene:S=>{ const a=ld(-270,-120,{lv:Math.min(1,lp(S.cur)/6),bm:90,spd:9}), k=Math.round(S.cur/3), B=chart(seq(11,i=>lp(i*3)),{sp:40,w:30,d:50,y:50,x:-60,unit:26,id:"li",tone:i=>i===k?"sun":i*3<=ITH?"steel":"acc",lag:15}); return {B:[a,...B],L:[above(a,"레이저",{tone:"mute"}),above(B[k],`${S.cur}mA → ${lp(S.cur).toFixed(2)}mW`,{tone:"sun"}),under(B[5],"전류를 3mA씩 올린 빛 세기",{tone:"mute"})]}; }},
      {n:"빛을 전류로",k:"직접 해보기",h:"포토다이오드는 작은 태양 전지예요",
       b:`<p>빛을 받으면 전류를 만드는 부품이 <b>광검출기</b>예요. 흔히 포토다이오드라고 불러요. 받은 빛이 셀수록 전류도 커요.</p>`,
       c:S=>ctl(range("받은 빛","pin",S.pin,0,500,10,S.pin+"µW","0","500µW"))+`<p>전류 = 빛 × 감도예요. 감도 ${RESP}A/W(= ${RESP}µA/µW)로 보면 ${S.pin}µW × ${RESP} = <b>${curI(S.pin).toFixed(0)}µA</b>예요.</p>`,
       r:`전류÷빛을 감도라고 해요. 1550nm 빛을 받는 인듐갈륨비소(InGaAs) 광검출기는 보통 1A/W 안팎이에요.`,
       scene:S=>{ const a=ld(-270,-70,{lv:.8,bm:70,spd:8}), p=pd(180,-70,{lv:S.pin/500}), b=part("bar","cu",180,90,{h:Math.max(4,curI(S.pin)/450*130),m:"sun",grow:1,w:60,d:50}); return {B:[a,p,b],L:[above(a,"레이저",{tone:"mute"}),above(p,"광검출기",{tone:"mute"}),above(b,`전류 ${curI(S.pin).toFixed(0)}µA`,{tone:"sun"})],W:[{...link(a,p),flow:S.pin?go2(2.2-S.pin/300,"sun",1+Math.round(S.pin/150)):null}]}; }},
      {n:"감도와 잡음",k:"직접 해보기",h:"약한 빛은 잡음에 묻혀요",legend:SIM,
       b:`<p>받는 회로는 빛이 없어도 작은 잡음 전류(여기서는 ${SIG}µA)를 만들어요. 신호가 이보다 한참 커야 0과 1을 안 헷갈려요.</p>`,
       c:S=>{ const e=miss(S.pw), x=curI(S.pw)/SIG; return ctl(range("받은 빛","pw",S.pw,2,40,1,S.pw+"µW","약해요","셈"))+`<p>신호가 잡음의 <b>${x.toFixed(1)}배</b>예요. ${e?`비트 4,000개 중 <b>${num(e)}개</b>가 틀렸어요.`:"4,000개를 보냈는데 한 개도 안 틀렸어요."} ${x<3?"빨간 점은 틀린 곳이에요.":"여유가 있어요."}</p>`; },
       r:`틀리지 않고 받을 수 있는 가장 약한 빛을 수신 감도라고 해요. 1장의 링크 예산에서 이 값이 기준이에요.`,
       scene:S=>{ const ns=noise(S.pw), dec=BITS.map((b,i)=>(b+ns[i]>.5?1:0)===b?1:2), a=ld(-270,-80,{lv:.7,bm:60,spd:8}), p=pd(250,-80,{lv:Math.min(1,S.pw/40)}), sc=sc0({v:BITS,ns,dec,lb:BITS,thr:[.5],sm:.15}); return {B:[a,p,sc],L:[above(a,"레이저",{tone:"mute"}),above(p,"광검출기",{tone:"mute"}),under(sc,`빨간 점 ${dec.filter(x=>x===2).length}개`,{tone:dec.includes(2)?"bad":"ok"})],W:[link(a,p)]}; }},
      {n:"응답 속도",k:"직접 해보기",h:"빛이 빨라도 부품이 느리면 뭉개져요",
       b:`<p>부품은 입력을 한순간에 따라가지 못해요. 올라가는 시간이 비트 하나보다 길면 신호가 번져요.</p>`,
       c:S=>{ const t=rise(BWS[S.dev]), b=bitT(S.rate), ok=BWS[S.dev]>=.7*S.rate; return ctl(picks("광검출기","dev",["넓은 창 (3GHz)","작은 창 (25GHz)"],S.dev)+pickN("비트 속도","rate",[1,10,25,50],S.rate,"Gbps"))+`<p>올라가는 시간 ${t.toFixed(0)}ps, 비트 하나 ${b.toFixed(0)}ps예요. ${ok?"모양이 살아 있어요.":"<b>너무 느려서</b> 이웃 비트와 섞여요."}</p>`; },
       r:`올라가는 시간은 0.35÷대역폭으로 어림해요. 대역폭이 비트 속도의 0.7배쯤은 돼야 안심이에요.`,
       scene:S=>{ const sm=Math.min(1.6,rise(BWS[S.dev])/bitT(S.rate)/.8), ok=BWS[S.dev]>=.7*S.rate, p=pd(-120,-70,{lv:.7}), a=ld(-300,-70,{lv:.7,bm:40,spd:8}), sc=sc0({sm,y:90}); return {B:[a,p,sc],L:[above(p,S.dev?"작은 창":"넓은 창",{tone:"mute"}),above(a,"레이저",{tone:"mute"}),under(sc,ok?"모양이 살아 있어요":"뭉개졌어요",{tone:ok?"ok":"bad"})],W:[link(a,p)]}; }},
      {n:"온도와 파장",k:"직접 해보기",h:"온도가 바뀌면 빛의 색이 움직여요",
       b:`<p>레이저가 데워지면 내는 빛의 색(<b>파장</b>)이 조금 옮겨 가요. 이 예시 레이저는 1℃에 약 ${K}nm씩이에요. 25℃일 때 1550nm라고 해 봐요.</p>`,
       c:S=>{ const dl=lam(S.tmp)-1550; return ctl(range("레이저 온도","tmp",S.tmp,0,70,5,S.tmp+"℃","0℃","70℃"))+`<p>파장은 <b>${lam(S.tmp).toFixed(2)}nm</b>예요. ${Math.abs(dl)<.05?"기준 그대로예요.":`기준에서 ${dl>0?"+":""}${dl.toFixed(1)}nm 움직였어요.`} ${Math.abs(dl)>=.4?"간격 0.4nm인 옆 색 자리에 닿았어요.":"아직은 제 색 자리에 있어요."}</p>`; },
       r:`색을 촘촘히 나눠 쓰는 곳에서는 온도 조절 부품으로 레이저 온도를 일정하게 지켜요. 3장에서 다시 봐요.`,
       scene:S=>{ const dl=lam(S.tmp)-1550, hot=Math.abs(dl)>=.4, a=ld(-270,-70,{lv:.8,bm:80,spd:8,m:hot?"bad":"navy"}), ruler=part("pad","rl",50,90,{w:360,d:36,h:8,m:"steel"}), ch=part("pack","ch",50,90,{w:10,d:30,h:20,m:"off",z:8}), mk=part("pack","mk",50+dl/5*180,90,{w:22,d:30,h:44,m:hot?"bad":"sun",z:8}); return {B:[a,ruler,ch,mk],L:[above(a,S.tmp+"℃",{tone:"mute"}),above(mk,lam(S.tmp).toFixed(2)+"nm",{tone:hot?"bad":"sun"}),under(ruler,"파장 자 (가운데가 1550nm)",{tone:"mute"})]}; }}
    ]};
})();

const NRZ=(()=>{
  const F=ART.optical2Scope.fn, RATES=[1,10,25,50,100], PV=2e8;       // 광섬유 속 빛은 1초에 약 2억 m
  const bitsOf=v=>seq(8,i=>(v>>(7-i))&1), txt=a=>a.join(""), PATS=[178,204,170,240,141];
  const runMax=a=>{ let m=1,c=1; for(let i=1;i<a.length;i++){ c=a[i]===a[i-1]?c+1:1; m=Math.max(m,c); } return m; };
  const flips=a=>a.slice(1).filter((x,i)=>x!==a[i]).length;
  const MIX=[1,0,1,1,0,1,0,0,1,0,1,1,0,1,0,1,1,0,0,1,0,1,1,0,1,0,0,1,1,0,1,0];
  const longB=z=>seq(32,i=>i<4?MIX[i]:i<4+z?0:i===4+z?1:MIX[i]);
  const bt=r=>1000/r;                                            // ps
  const GOOD=seq(16,i=>[1,0,1,1,0,0,1,0,1,0,0,1,1,1,0,1][i]), ALL=GOOD.concat(GOOD,GOOD.slice(0,8));
  const noiseSet=memo(s=>{ const r=rng(33); return seq(40,()=>F.gauss(r)*s); });
  const judge=(bits,ns,th)=>bits.map((b,i)=>((b+ns[i])>th?1:0)===b?1:2);
  const bad=a=>a.filter(x=>x===2).length;
  const BER_BITS=memo(s=>{ const r=rng(77); let e=0; for(let i=0;i<2000;i++){ const b=r()<.5?1:0; if((b+F.gauss(r)*s>.5?1:0)!==b) e++; } return e; });
  const ld=(x,y,o={})=>part("optical2Laser","ld",x,y,o), pd=(x,y,o={})=>part("optical2Photo","pd",x,y,o);
  const scp=o=>part("optical2Scope","sc",o.x??0,o.y??90,{tk:1,...o});
  const bitLen=r=>PV/(r*1e9)*100;                                // cm
  return {id:"nrz",title:"켜짐과 꺼짐으로 0과 1",sub:"가장 단순한 방법이에요. 빛이 있으면 1, 없으면 0이에요.",legend:SIM,key:"NRZ 비트 시간 연속된 0 시계 복원 64b/66b 문턱 판정 잡음 비트 길이",
    init:()=>({step:0,v:0,rate:10,run:6,th:50,sg:12,len:1}), enter:S=>{},
    goals:[["0과 1을 빛으로 바꾸기",0],["비트 시간 계산",1],["긴 0의 문제",2],["시계 맞추기",3],["문턱 값으로 판정",4],["잡음과 틀린 비트",5],["비트의 길이",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["보내는 비트",txt(bitsOf(PATS[S.v])),0],["켜진 비트",bitsOf(PATS[S.v]).filter(Boolean).length+"개",1]];
      if(s===1) return [["비트 속도",S.rate+"Gbps",0],["비트 하나",num1(bt(S.rate))+"ps",1]];
      if(s===2){ const b=longB(S.run); return [["가장 긴 0",runMax(b.map(x=>1-x))+"개",1],["바뀌는 곳",flips(b)+"번",0]]; }
      if(s===3) return [["덧붙이는 비트","64개마다 2개",0],["바뀌는 곳","66비트마다 1번 이상",1]];
      if(s===4){ const e=bad(judge(ALL,noiseSet(.26),S.th/100)); return [["문턱",S.th+"%",0],["틀린 비트",e+" / 40개",e?1:0]]; }
      if(s===5) return [["잡음",S.sg+"%",0],["틀린 비트",num(BER_BITS(S.sg/100))+" / 2,000개",1]];
      return [["비트 속도",RATES[S.len]+"Gbps",0],["비트 길이",num1(bitLen(RATES[S.len]))+"cm",1]]; },
    steps:[
      {n:"두 세기",k:"직접 해보기",h:"켜면 1, 끄면 0이에요",
       b:`<p>빛을 <b>켜면 1, 끄면 0</b>으로 약속해요. 모스 부호의 불빛과 비슷해요. 이 방식을 <b>NRZ</b>라고 해요.</p>`,
       c:S=>{ const b=bitsOf(PATS[S.v]), on=b.filter(Boolean).length; return ctl(picks("보낼 비트 (하나 골라요)","v",PATS.map(p=>txt(bitsOf(p))),S.v))+`<p>${txt(b)}를 보내요. 빛은 ${on}번 켜지고, 나머지 ${8-on}번은 꺼져요.</p>`; },
       r:`NRZ는 Non-Return-to-Zero의 줄임말이에요. 1이 이어져도 비트마다 0으로 돌아오지 않고 켜진 채로 있어요.`,
       scene:S=>{ const b=bitsOf(PATS[S.v]), a=ld(-270,-80,{lv:b[0]?.95:0,bm:70,spd:8}), p=pd(250,-80,{lv:.6}), sc=scp({v:b,lb:b,y:90}); return {B:[a,p,sc],L:[above(a,"레이저",{tone:"mute"}),above(p,"받는 쪽",{tone:"mute"}),under(sc,"왼쪽부터 차례로 보내요",{tone:"mute"})],W:[{...link(a,p),flow:go2(1.6,"sun",3)}]}; }},
      {n:"비트 시간",k:"직접 해보기",h:"빠를수록 비트 하나가 짧아져요",
       b:`<p>비트 하나가 켜져 있는 시간은 <b>1 ÷ 비트 속도</b>예요. 1초에 10Gbit를 보내면 비트 하나는 0.1나노초(100ps)예요.</p>`,
       c:S=>ctl(pickN("비트 속도","rate",RATES,S.rate,"Gbps"))+`<p>1 ÷ ${S.rate}Gbps = <b>${num1(bt(S.rate))}ps</b>예요. 1ps는 1조분의 1초예요. ${S.rate>=50?"그 사이 빛이 겨우 몇 ㎜를 가요.":"넉넉해 보여도 부품에게는 빠듯해요."}</p>`,
       r:`10Gbps는 100ps, 25Gbps는 40ps, 100Gbps는 10ps예요. 실제 규격은 덧붙이는 비트 때문에 이보다 조금 더 짧아요.`,
       scene:S=>{ const b=bitsOf(178), sc=scp({v:b,lb:b,y:70}), k=part("clock","ck",-270,-90,{t:Math.max(.04,Math.min(1,bt(S.rate)/1000))}), a=ld(-30,-100,{lv:.8,bm:50,spd:8}); return {B:[k,a,sc],L:[above(k,"1ns = 1,000ps",{tone:"mute"}),above(a,"레이저",{tone:"mute"}),under(sc,`비트 하나 = ${num1(bt(S.rate))}ps`,{tone:"sun"})]}; }},
      {n:"긴 0",k:"직접 해보기",h:"아무 변화가 없는 시간이 길어지면요?",
       b:`<p>받는 쪽은 신호가 <b>바뀌는 순간</b>을 보고 자기 시계를 맞춰요. 0이 길게 이어지면 바뀌는 순간이 없어서 시계가 슬슬 어긋나요.</p>`,
       c:S=>{ const b=longB(S.run); return ctl(range("이어지는 0의 길이","run",S.run,1,24,1,S.run+"개","1개","24개"))+`<p>32비트 중 바뀐 곳은 <b>${flips(b)}번</b>이에요. ${S.run>=12?"한참 바뀌지 않아서 시계를 맞출 단서가 없어요.":"바뀌는 곳이 자주 있어서 시계를 맞추기 쉬워요."}</p>`; },
       r:`받는 쪽 시계는 보내는 쪽과 100만분의 몇십쯤 달라요. 바뀌는 곳 없이 오래 가면 비트를 세다가 한 칸 밀릴 수 있어요.`,
       scene:S=>{ const b=longB(S.run), lg=runMax(b.map(x=>1-x)), a=ld(-270,-80,{lv:.9,bm:50,spd:8}), p=pd(250,-80,{lv:.6}), sc=scp({v:b,sm:.1,y:90,tk:0}); return {B:[a,sc,p],L:[above(a,"레이저",{tone:"mute"}),above(p,lg>=12?"시계가 헷갈려요":"시계를 맞춰요",{tone:lg>=12?"bad":"mute"}),under(sc,`0이 ${lg}개 이어져요`,{tone:lg>=12?"bad":"sun"})],W:[link(a,p)]}; }},
      {n:"섞어 보내기",k:"개념",h:"일부러 바뀌는 곳을 만들어 줘요",
       b:`<p>그래서 실제 선로는 비트를 <b>한 번 섞어서</b> 0과 1이 골고루 나오게 하고, 바뀌는 비트를 끼워 넣어요. 이런 방식을 <b>변환 부호</b>라고 해요.</p><p>이더넷에서는 64비트마다 2비트를 더하는 64b/66b가 많이 쓰여요.</p>`,
       r:`덧붙이는 2비트는 01이나 10이라 66비트마다 바뀌는 곳이 적어도 한 번 생겨요. 덧붙임은 약 3%예요.`,
       scene:()=>{ const t=part("chip","tx",-250,0,{text:"섞기",fs:20,m:"sun",w:92,d:92}), a=ld(-60,0,{lv:.8,bm:60,spd:8}), sc=scp({v:GOOD.slice(0,8),lb:GOOD.slice(0,8),y:130,x:90}); return {B:[t,a,sc],L:[above(t,"비트 섞기",{tone:"sun"}),above(a,"레이저",{tone:"mute"}),under(sc,"0과 1이 골고루 나와요",{tone:"ok"})],W:[{...link(t,a),flow:go2(1.4,"green",2)}]}; }},
      {n:"문턱 값",k:"직접 해보기",h:"어디를 기준으로 0과 1을 나눌까요?",
       b:`<p>받은 신호가 <b>문턱 값</b>보다 높으면 1, 낮으면 0으로 읽어요. 잡음이 같아도 문턱을 어디에 두느냐에 따라 틀리는 개수가 달라져요.</p>`,
       c:S=>{ const e=bad(judge(ALL,noiseSet(.26),S.th/100)); return ctl(range("문턱 위치","th",S.th,10,90,5,S.th+"%","낮게","높게"))+`<p>40비트 중 <b>${e}개</b>가 틀렸어요. ${e===0?"이번 잡음에서는 모두 맞았어요.":S.th===50?"가운데여도 큰 잡음은 못 피해요.":S.th<50?"문턱이 낮아서 0이 1로 잘못 읽혀요.":"문턱이 높아서 1이 0으로 잘못 읽혀요."}</p>`; },
       r:`실제 수신기는 문턱을 스스로 찾아서 맞춰요. 신호가 약해져도 가운데를 따라가게 만들어요.`,
       scene:S=>{ const ns=noiseSet(.26).slice(0,16), d=judge(GOOD,ns,S.th/100), a=ld(-270,-90,{lv:.6,bm:50,spd:8}), sc=scp({v:GOOD,ns,dec:d,thr:[S.th/100],lb:GOOD,sm:.15,y:90,x:40}); return {B:[a,sc],L:[above(a,"받은 신호",{tone:"mute"}),under(sc,`첫 16비트 중 빨간 점 ${bad(d)}개`,{tone:bad(d)?"bad":"ok"})]}; }},
      {n:"잡음 모의",k:"직접 해보기",h:"잡음이 커지면 틀리는 순간이 와요",
       b:`<p>이번에는 문턱을 가운데에 두고 잡음 크기를 바꿔요. 컴퓨터로 비트 2,000개를 보내서 틀린 개수를 세어요.</p>`,
       c:S=>{ const e=BER_BITS(S.sg/100); return ctl(range("잡음 크기","sg",S.sg,0,50,1,S.sg+"%","없음","큼"))+`<p>${e?`2,000개 중 <b>${num(e)}개</b>가 틀렸어요. 비율은 ${(e/20).toFixed(1)}%예요.`:"2,000개가 모두 맞았어요."} ${S.sg>=30?"신호가 흔들려서 판정이 불안해요.":S.sg<20?"아직은 안전해요.":"틀리는 비트가 슬슬 보여요."}</p>`; },
       r:`잡음이 조금만 늘어도 틀리는 비율은 훨씬 급하게 커져요. 1조 번에 한 번만 틀리려면 여유가 꽤 필요해요.`,
       scene:S=>{ const r=rng(14), s=S.sg/100, ns=seq(16,()=>F.gauss(r)*s), d=judge(GOOD,ns,.5), a=ld(-270,-90,{lv:.6,bm:50,spd:8}), sc=scp({v:GOOD,ns,dec:d,thr:[.5],lb:GOOD,sm:.15,y:90,x:40}); return {B:[a,sc],L:[above(a,"받은 신호",{tone:"mute"}),under(sc,bad(d)?`이 16개 중 ${bad(d)}개 틀림`:"이 16개는 모두 맞았어요",{tone:bad(d)?"bad":"ok"})]}; }},
      {n:"비트 길이",k:"직접 해보기",h:"비트 하나는 광섬유 속에서 몇 cm일까요?",
       b:`<p>빛은 광섬유 속에서 1초에 약 2억 m를 가요. 비트 하나가 켜진 동안 빛이 간 거리가 <b>비트의 길이</b>예요. 빛의 속도 ÷ 비트 속도예요.</p>`,
       c:S=>{ const L=bitLen(RATES[S.len]); return ctl(picks("비트 속도","len",RATES.map(r=>r+"Gbps"),S.len))+`<p>2억 m ÷ ${RATES[S.len]}Gbps = <b>${num1(L)}cm</b>예요. ${L>=10?"한 뼘쯤이에요.":L>=1?"손가락 한두 마디쯤이에요.":L>=.5?"1cm도 안 돼요.":"쌀알보다 짧아요."}</p>`; },
       r:`빛이 광섬유 속에서 1초에 2억 m를 간다고 어림한 값이에요. 광섬유마다 조금씩 달라요.`,
       scene:S=>{ const L=bitLen(RATES[S.len]), pitch=L*36, n=Math.min(50,Math.ceil(10/L)), fib=part("pad","fb",0,40,{w:360,d:16,h:8,m:"steel"}), B=seq(n,i=>{ const w=Math.max(3,Math.min(pitch-2,358-i*pitch)); return part("pack","b"+i,-178+i*pitch+w/2,40,{w,d:14,h:18,m:i%2?"sun":"card",z:8}); }); return {B:[fib,...B],L:[above(fib,`비트 하나 = ${num1(L)}cm`,{tone:"sun"}),under(fib,"광섬유 10cm",{tone:"mute"})],V:[[0,40,70]]}; }}
    ]};
})();

const PAM4=(()=>{
  const F=ART.optical2Scope.fn, bitsOf=v=>seq(8,i=>(v>>(7-i))&1), pairs=b=>[0,1,2,3].map(i=>b[2*i]*2+b[2*i+1]);
  const PATS=[100,27,228,177,60], NAT=[0,1,2,3], GRAY=[0,1,3,2], pb=c=>(c>>1)+""+(c&1), pc=x=>(x&1)+((x>>1)&1);
  const SYM2=[0,1,3,2,3,0,1,2], SYM1=[0,1,1,0,1,0,1,0], TOT=16, BDS=[10,25,50], TG=[25,50,100,200];
  const dB=L=>10*Math.log10(L-1), LS=[2,4,8,16];
  // 잡음 속에서 기호를 읽어요: 가까운 단계로 판정, 4,000개씩 보내 틀린 기호를 세어요
  const trial=memo((L,s)=>{ const r=rng(41+L); let e=0; for(let i=0;i<4000;i++){ const k=Math.floor(r()*L), x=k/(L-1)+F.gauss(r)*s, j=Math.max(0,Math.min(L-1,Math.round(x*(L-1)))); if(j!==k) e++; } return e; });
  const noise=(L,s)=>{ const r=rng(90+L); return seq(8,()=>F.gauss(r)*s); };
  const thr=L=>seq(L-1,i=>(i+.5)/(L-1));
  const dec=(sy,L,ns)=>sy.map((k,i)=>Math.max(0,Math.min(L-1,Math.round((k/(L-1)+ns[i])*(L-1))))===k?1:2);
  const ld=(x,y,o={})=>part("optical2Laser","ld",x,y,o);
  const scp=o=>part("optical2Scope","sc",o.x??0,o.y??0,{tk:1,...o});
  const need=S=>[TG[S.tg],TG[S.tg]/2];
  return {id:"pam4",title:"네 가지 세기로 두 비트",sub:"빛의 세기를 네 단계로 나누면 기호 하나에 비트를 둘 실을 수 있어요.",legend:SIM,key:"PAM4 NRZ 세기 단계 그레이 부호 잡음 여유 4.8dB 기호 속도",
    init:()=>({step:0,L:1,v:0,bd:25,sg:6,lv:1,mp:0,sy:1,dr:1,tg:1,lim:30}), enter:S=>{},
    goals:[["세기 네 단계",0],["2비트를 기호 하나로",1],["속도 두 배",2],["줄어드는 간격",3],["4.8dB의 뜻",4],["그레이 부호",5],["NRZ와 PAM4 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const L=S.L?4:2; return [["세기 단계",L+"개",0],["단계 사이 간격",pct(1/(L-1)),1]]; }
      if(s===1) return [["비트","8개",0],["기호","4개",1]];
      if(s===2) return [["NRZ",S.bd+"Gbps",0],["PAM4",S.bd*2+"Gbps",1]];
      if(s===3) return [["NRZ 틀린 기호",num(trial(2,S.sg/100))+" / 4,000",trial(2,S.sg/100)?1:0],["PAM4 틀린 기호",num(trial(4,S.sg/100))+" / 4,000",trial(4,S.sg/100)?1:0]];
      if(s===4) return [["단계 수",LS[S.lv]+"개",0],["더 필요한 빛",dB(LS[S.lv]).toFixed(1)+"dB",1]];
      if(s===5){ const m=S.mp?GRAY:NAT, k=S.sy, j=Math.max(0,Math.min(3,k+(S.dr?1:-1))); return [["보낸 비트",pb(m[k]),0],["받은 비트",pb(m[j]),1],["틀린 비트",pc(m[k]^m[j])+"개",1]]; }
      const n=need(S); return [["NRZ에 필요",n[0]+"GBd",0],["PAM4에 필요",n[1]+"GBd",1]]; },
    steps:[
      {n:"네 단계",k:"직접 해보기",h:"밝기를 네 칸으로 나눠요",
       b:`<p>NRZ는 밝기가 두 칸(꺼짐, 켜짐)이에요. 이 사이를 네 칸으로 나누면 <b>PAM4</b>예요. 칸이 네 개라 기호 하나가 네 가지 중 하나를 말할 수 있어요.</p>`,
       c:S=>{ const L=S.L?4:2; return ctl(picks("세기 단계","L",["2단계 (NRZ)","4단계 (PAM4)"],S.L))+`<p>가장 센 빛은 그대로인데 칸이 ${L}개라서 칸 사이 간격이 <b>${pct(1/(L-1))}</b>예요. ${S.L?"간격이 3분의 1로 줄었어요.":"간격이 가장 넓어요."}</p>`; },
       r:`PAM은 Pulse Amplitude Modulation, 곧 펄스의 크기로 정보를 싣는다는 뜻이에요. 4는 단계 수예요.`,
       scene:S=>{ const L=S.L?4:2, sy=S.L?SYM2:SYM1, v=sy.map(k=>k/(L-1)), a=ld(-270,-60,{lv:.8,bm:60,spd:8}), sc=scp({v,thr:thr(L),sm:.14,lb:sy,x:50,y:50}); return {B:[a,sc],L:[above(a,"레이저",{tone:"mute"}),under(sc,`노란 점선이 판정선 ${L-1}개`,{tone:"sun"})]}; }},
      {n:"두 비트",k:"직접 해보기",h:"비트 둘을 묶어 한 번에 보내요",
       b:`<p>비트 두 개를 묶으면 00, 01, 10, 11 네 가지예요. 하나씩 칸에 짝지어요. 비트 8개는 <b>기호 4개</b>가 돼요.</p>`,
       c:S=>{ const b=bitsOf(PATS[S.v]), p=pairs(b); return ctl(picks("보낼 비트 (하나 골라요)","v",PATS.map(q=>bitsOf(q).join("")),S.v))+`<p>${p.map((x,i)=>`${b[2*i]}${b[2*i+1]}→${x}칸`).join(", ")}. 비트 8개를 기호 <b>4개</b>로 보내요.</p>`; },
       r:`가장 쉬운 짝짓기는 숫자 순서대로 칸 번호를 붙이는 거예요. 실제 규격은 틀림을 줄이려고 순서를 바꿔요. 6단계에서 봐요.`,
       scene:S=>{ const b=bitsOf(PATS[S.v]), p=pairs(b), a=ld(-270,-60,{lv:.8,bm:60,spd:8}), sc=scp({v:p.map(x=>x/3),thr:thr(4),sm:.14,lb:p.map(pb),x:50,y:50}); return {B:[a,sc],L:[above(a,"레이저",{tone:"mute"}),under(sc,"기호 4개가 비트 8개를 날라요",{tone:"sun"})]}; }},
      {n:"속도 두 배",k:"직접 해보기",h:"같은 기호 속도에 비트는 두 배",
       b:`<p>비트 16개를 보내요. NRZ는 기호 16개, PAM4는 기호 8개가 필요해요. 기호를 보내는 속도가 같다면 <b>PAM4가 절반 시간</b>에 끝나요.</p>`,
       c:S=>{ const g=S.bd; return ctl(pickN("기호 속도","bd",BDS,g,"GBd"))+`<p>NRZ는 기호 하나에 1비트라 ${g}Gbps예요. PAM4는 기호 하나에 2비트라 ${g} × 2 = <b>${g*2}Gbps</b>예요. 16비트는 NRZ가 ${num1(TOT/g)}ns, PAM4는 ${num1(TOT/2/g)}ns예요.</p>`; },
       r:`GBd는 1초에 기호를 몇십억 개 보내는지 나타내는 단위예요. 다음 레슨에서 자세히 배워요.`,
       scene:S=>{ const g=S.bd, bits=seq(16,i=>[1,0,1,1,0,0,1,0,1,0,0,1,1,1,0,1][i]), p=seq(8,i=>bits[2*i]*2+bits[2*i+1]), a=scp({v:bits,sm:.12,x:-135,y:0}), b=scp({v:p.map(x=>x/3),sm:.12,x:135,y:0}); return {B:[a,b],L:[above(a,`NRZ ${g}Gbps`,{tone:"mute"}),above(b,`PAM4 ${g*2}Gbps`,{tone:"sun"}),under(a,`기호 16개 · ${num1(TOT/g)}ns`,{tone:"mute"}),under(b,`기호 8개 · ${num1(TOT/2/g)}ns`,{tone:"sun"})]}; }},
      {n:"좁은 간격",k:"직접 해보기",h:"칸이 좁아서 잡음에 약해요",
       b:`<p>같은 잡음이 둘 다에 얹혀요. NRZ는 칸 사이가 넓고 PAM4는 <b>3분의 1</b>이라 훨씬 쉽게 이웃 칸으로 넘어가요. 기호 4,000개씩 보냈어요.</p>`,
       c:S=>{ const a=trial(2,S.sg/100), b=trial(4,S.sg/100); return ctl(range("잡음 크기","sg",S.sg,0,30,1,S.sg+"%","없음","큼"))+`<p>NRZ는 ${num(a)}개, PAM4는 <b>${num(b)}개</b>가 틀렸어요. ${b>a?"같은 잡음인데 PAM4가 더 자주 틀려요.":"이 정도 잡음은 둘 다 문제없어요."}</p>`; },
       r:`그래서 PAM4 링크는 신호를 깨끗하게 받아야 하고, 틀린 비트를 고치는 FEC를 함께 쓰는 경우가 많아요.`,
       scene:S=>{ const s=S.sg/100, n2=noise(2,s), n4=noise(4,s), d2=dec(SYM1,2,n2), d4=dec(SYM2,4,n4), a=scp({v:SYM1,ns:n2,dec:d2,thr:thr(2),sm:.14,x:-135,y:0}), b=scp({v:SYM2.map(k=>k/3),ns:n4,dec:d4,thr:thr(4),sm:.14,x:135,y:0}); return {B:[a,b],L:[above(a,"NRZ",{tone:"mute"}),above(b,"PAM4",{tone:"sun"}),under(a,"간격 100%",{tone:"mute"}),under(b,"간격 33%",{tone:"sun"})]}; }},
      {n:"4.8dB",k:"직접 해보기",h:"좁아진 만큼 빛을 더 줘야 해요",
       b:`<p>칸 사이가 3분의 1이면, 같은 여유를 얻으려고 빛 신호를 <b>3배</b> 키워야 해요. 3배를 dB로 바꾸면 10 × log₁₀(3) = 약 <b>4.8dB</b>예요.</p>`,
       c:S=>{ const L=LS[S.lv]; return ctl(picks("세기 단계","lv",LS.map(l=>l+"단계"),S.lv))+`<p>간격이 1/${L-1}이라 빛이 <b>${L-1}배</b> 필요해요. 10 × log₁₀(${L-1}) = <b>${dB(L).toFixed(1)}dB</b>예요. ${L===2?"NRZ가 기준이에요.":L===4?"3dB가 2배니까 4.8dB는 3배쯤이에요.":"단계를 늘릴수록 대가가 커져요."}</p>`; },
       r:`빛 세기 기준 값이에요. 광검출기가 빛 세기에 비례하는 전류를 만들기 때문에, 전기 신호로 따지면 약 9.5dB로 읽기도 해요.`,
       scene:S=>{ const B=chart(LS.map(l=>l-1),{sp:130,w:70,d:70,unit:9,id:"db",tone:i=>i===S.lv?"sun":"steel",lag:50}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${LS[i]-1}배 · ${dB(LS[i]).toFixed(1)}dB`,{tone:i===S.lv?"sun":"mute"}))}; }},
      {n:"그레이 부호",k:"직접 해보기",h:"이웃 칸으로 틀려도 비트는 하나만",
       b:`<p>잡음 때문에 이웃 칸으로 읽는 일이 흔해요. 이웃 칸끼리 비트가 <b>하나만 다르게</b> 짝지으면 덜 틀려요. 이게 <b>그레이 부호</b>예요.</p>`,
       c:S=>{ const m=S.mp?GRAY:NAT, k=S.sy, j=Math.max(0,Math.min(3,k+(S.dr?1:-1))), x=pc(m[k]^m[j]); return ctl(picks("짝짓기","mp",["순서대로","그레이"],S.mp)+picks("보낸 칸","sy",["0","1","2","3"],S.sy)+picks("옮겨진 방향","dr",["아래로","위로"],S.dr))+`<p>${j===k?"더 갈 칸이 없어요.":`${pb(m[k])}이 ${pb(m[j])}로 읽혀 틀린 비트는 <b>${x}개</b>예요.`}</p>`; },
       r:`순서대로면 01과 10 사이에서 비트가 둘 다 틀려요. 그레이는 이웃 칸이 1비트만 달라요.`,
       scene:S=>{ const m=S.mp?GRAY:NAT, k=S.sy, j=Math.max(0,Math.min(3,k+(S.dr?1:-1))), B=chart([1,2,3,4],{sp:110,w:80,d:70,unit:36,id:"gr",tone:i=>i===k?"sun":i===j?"bad":"steel",lag:30}); return {B,L:[...B.map((b,i)=>above(b,pb(m[i]),{tone:i===k?"sun":i===j?"bad":"mute"})),under(B[1],j===k?"그대로예요":`${k}칸 → ${j}칸으로 틀렸어요`,{tone:j===k?"ok":"bad"})]}; }},
      {n:"고르기",k:"직접 해보기",h:"속도가 모자라면 PAM4, 아니면 NRZ",
       b:`<p>부품의 기호 속도에는 한계가 있어요. 맞출 수 있으면 <b>간격이 넓은 NRZ</b>, 못 맞추면 PAM4를 써요.</p>`,
       c:S=>{ const n=need(S), a=n[0]<=S.lim, b=n[1]<=S.lim; return ctl(picks("목표 비트 속도","tg",TG.map(t=>t+"Gbps"),S.tg)+range("부품 한계","lim",S.lim,10,120,5,S.lim+"GBd","10GBd","120GBd"))+`<p>필요한 속도는 NRZ ${n[0]}GBd, PAM4 ${n[1]}GBd예요. ${a?"<b>NRZ</b>가 좋아요.":b?"<b>PAM4</b>를 써요.":"둘 다 못 맞춰요."}</p>`; },
       r:`400G 이더넷은 50G PAM4 줄을 여럿 묶어 써요.`,
       scene:S=>{ const n=need(S), B=chart([n[0],n[1],S.lim],{sp:130,w:80,d:70,unit:1.2,id:"nd",tone:i=>i===2?"steel":n[i]<=S.lim?"green":"bad",lag:40}); return {B,L:[above(B[0],`NRZ ${n[0]}GBd`,{tone:n[0]<=S.lim?"ok":"bad"}),above(B[1],`PAM4 ${n[1]}GBd`,{tone:n[1]<=S.lim?"ok":"bad"}),above(B[2],`한계 ${S.lim}GBd`,{tone:"mute"})]}; }}
    ]};
})();

const BAUD=(()=>{
  const BPS=[1,2,4], FM=["NRZ","PAM4","16QAM"], TS=[100,50,40,25,20,10], BDS=[10,25,50], OH=[["10GbE (NRZ)",10,66/64,1],["25GbE (NRZ)",25,66/64,1],["100G 한 줄 (PAM4)",100,1.0625,2]];
  const g=v=>String(Math.round(v*1e5)/1e5);
  const QS=[
    {q:"기호 속도 25GBd, 기호당 2비트예요. 비트 속도는?",o:[25,50,100],a:1,x:[25,2,"?"],u:["GBd","비트","Gbps"]},
    {q:"100Gbps를 기호당 2비트로 보내요. 기호 속도는?",o:[25,50,100],a:1,x:["?",2,100],u:["GBd","비트","Gbps"]},
    {q:"기호 속도 25GBd, 기호당 4비트예요. 비트 속도는?",o:[50,100,200],a:1,x:[25,4,"?"],u:["GBd","비트","Gbps"]},
    {q:"400Gbps를 50GBd로 보내요. 기호당 몇 비트일까요?",o:[4,8,16],a:1,x:[50,"?",400],u:["GBd","비트","Gbps"]}];
  const mk=(id,x,y,t,m="acc")=>part("chip",id,x,y,{text:t,fs:19,m,w:96,d:96});
  const pk=(id,x,y,w,t,m)=>part("pack",id,x,y,{w,d:30,h:26,m,text:t,fs:15});
  const bits12=[1,0,1,1,0,0,1,0,1,1,0,1];
  return {id:"baud",title:"기호 속도와 비트 속도",sub:"선로가 한 번에 보내는 덩어리와, 그 덩어리 속 비트 수를 구별해요.",legend:EX,key:"기호 심볼 보 baud GBd 비트 속도 선로 속도 오버헤드 64b/66b 16QAM 대역폭",
    init:()=>({step:0,bp:1,bd:25,bq:1,ts:2,cb:25,oh:1,qi:0,qa:-1,res:[-1,-1,-1,-1]}), enter:S=>{ S.qi=0; S.qa=-1; S.res=[-1,-1,-1,-1]; },
    changed:(S,k)=>{ if(k==="qa") S.res[S.qi]=S.qa===QS[S.qi].a?1:0; if(k==="qi") S.qa=-1; },
    acts:{next:S=>{ S.qi=(S.qi+1)%QS.length; S.qa=-1; }},
    goals:[["기호란 무엇인가",0],["비트 속도 계산",1],["보 단위 읽기",2],["기호당 비트 늘리기",3],["필요한 대역폭",4],["선로 속도와 덧붙임",5],["속도 맞추기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["기호당 비트",BPS[S.bp]+"개",0],["기호 개수",12/BPS[S.bp]+"개",1]];
      if(s===1) return [["기호 속도",S.bd+"GBd",0],["비트 속도",S.bd*BPS[S.bq]+"Gbps",1]];
      if(s===2) return [["기호 하나",TS[S.ts]+"ps",0],["기호 속도",g(1000/TS[S.ts])+"GBd",1]];
      if(s===3) return [["NRZ",S.cb+"Gbps",0],["PAM4",S.cb*2+"Gbps",0],["16QAM",S.cb*4+"Gbps",1]];
      if(s===4) return [["NRZ 50Gbps","50GBd",0],["PAM4 50Gbps","25GBd",1]];
      if(s===5){ const o=OH[S.oh]; return [["선로 속도",g(o[1]*o[2])+"Gbps",0],["기호 속도",g(o[1]*o[2]/o[3])+"GBd",1]]; }
      return [["맞힌 문제",S.res.filter(x=>x===1).length+" / 4",1]]; },
    steps:[
      {n:"기호",k:"직접 해보기",h:"택배 상자 하나에 비트가 몇 개?",
       b:`<p>선로를 오가는 한 덩어리를 <b>기호</b>(심볼)라고 해요. 택배 상자와 같아요. 상자 하나에 물건을 몇 개 담느냐가 <b>기호당 비트</b>예요.</p>`,
       c:S=>ctl(picks("기호당 비트","bp",["1비트 (NRZ)","2비트 (PAM4)","4비트 (16QAM)"],S.bp))+`<p>비트 12개를 ${BPS[S.bp]}개씩 담으니 상자(기호)가 <b>${12/BPS[S.bp]}개</b>예요. 상자에 많이 담을수록 상자 수가 줄어요.</p>`,
       r:`16QAM은 세기뿐 아니라 빛의 다른 성질도 써서 기호 하나에 4비트를 담아요. 이 장 마지막 레슨에서 만나요.`,
       scene:S=>{ const k=BPS[S.bp], B=bits12.map((b,i)=>pk("b"+i,-190+i*34,-70,30,String(b),b?"sun":"card")), Y=seq(12/k,j=>pk("s"+j,-190+(j*k+(k-1)/2)*34,70,k*34-4,String(j+1),["acc","violet","green"][j%3])); return {B:[...B,...Y],L:[above(B[0],"비트 12개",{tone:"mute",dy:-30}),under(Y[0],`기호 ${12/k}개`,{tone:"sun"})]}; }},
      {n:"비트 속도",k:"직접 해보기",h:"비트 속도 = 기호 속도 × 기호당 비트",
       b:`<p>1초에 상자를 몇 개 보내는지가 <b>기호 속도</b>예요. 단위는 <b>보</b>(baud)고, 10억 개면 1GBd예요. 여기에 상자 속 비트 수를 곱하면 비트 속도예요.</p>`,
       c:S=>ctl(range("기호 속도","bd",S.bd,5,60,5,S.bd+"GBd","5GBd","60GBd")+picks("기호당 비트","bq",["1 (NRZ)","2 (PAM4)","4 (16QAM)"],S.bq))+`<p>${S.bd} × ${BPS[S.bq]} = <b>${S.bd*BPS[S.bq]}Gbps</b>예요. 기호를 늘려도, 상자 속 비트를 늘려도 속도가 올라가요.</p>`,
       r:`GBd와 Gbaud는 같은 말이에요. 비트 속도의 Gbps와 헷갈리지 않게 보 단위는 따로 불러요.`,
       scene:S=>{ const B=chart([S.bd,S.bd*BPS[S.bq]],{sp:150,w:80,d:70,unit:1.7,id:"bq",tone:i=>i?"sun":"steel",lag:40}); return {B,L:[above(B[0],`기호 속도 ${S.bd}GBd`,{tone:"mute"}),above(B[1],`비트 속도 ${S.bd*BPS[S.bq]}Gbps`,{tone:"sun"})]}; }},
      {n:"보 읽기",k:"직접 해보기",h:"기호 하나의 시간에서 GBd로",
       b:`<p>기호 하나가 차지하는 시간을 알면 기호 속도를 바로 알 수 있어요. 기호 하나가 40ps면 1초에 1 ÷ 40ps = <b>25GBd</b>예요.</p>`,
       c:S=>ctl(picks("기호 하나의 시간","ts",TS.map(t=>t+"ps"),S.ts))+`<p>1000 ÷ ${TS[S.ts]} = <b>${g(1000/TS[S.ts])}GBd</b>예요. 시간이 짧을수록 보 값은 커져요.</p>`,
       r:`보는 프랑스 기술자 에밀 보도의 이름에서 왔어요. 처음에는 전신 신호를 세던 단위예요.`,
       scene:S=>{ const k=part("clock","ck",-250,-60,{t:Math.max(.04,TS[S.ts]/100)}), sc=part("optical2Scope","sc",50,60,{v:[0,1,1,0,1,0,0,1],sm:.14,tk:1,lb:[1,2,3,4,5,6,7,8]}); return {B:[k,sc],L:[above(k,"100ps",{tone:"mute"}),under(sc,`기호 하나 ${TS[S.ts]}ps → ${g(1000/TS[S.ts])}GBd`,{tone:"sun"})]}; }},
      {n:"세 가지 비교",k:"직접 해보기",h:"같은 기호 속도, 다른 비트 속도",
       b:`<p>기호 속도가 같아도 기호당 비트가 다르면 비트 속도가 달라요. 대신 기호당 비트가 많을수록 칸이 촘촘해서 <b>받기가 어려워요</b>.</p>`,
       c:S=>ctl(pickN("기호 속도","cb",BDS,S.cb,"GBd"))+`<p>${S.cb}GBd로 NRZ는 ${S.cb}Gbps, PAM4는 ${S.cb*2}Gbps, 16QAM은 <b>${S.cb*4}Gbps</b>예요. 16QAM은 지금까지 본 세기만으로는 못 보내요.</p>`,
       r:`그래서 16QAM은 빛의 위상까지 읽는 코히어런트 방식에서 써요. 이 장 마지막에 배워요.`,
       scene:S=>{ const B=chart([S.cb,S.cb*2,S.cb*4],{sp:130,w:80,d:70,unit:1.1,id:"cm",tone:i=>["steel","acc","sun"][i],lag:50}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${FM[i]} ${S.cb*BPS[i]}Gbps`,{tone:i===2?"sun":"mute"}))}; }},
      {n:"필요한 폭",k:"개념",h:"신호가 차지하는 주파수 폭",
       b:`<p>신호가 선로에서 차지하는 주파수 폭은 <b>비트 속도가 아니라 기호 속도</b>에 대체로 비례해요. 도로로 치면 차가 지나는 속도가 길 너비를 정해요.</p><p>50Gbps를 NRZ로 보내면 50GBd, PAM4로 보내면 25GBd라서 폭이 절반이에요.</p>`,
       r:`부품이 따라갈 수 있는 폭에는 한계가 있어요. 그래서 PAM4나 QAM으로 기호 속도를 낮춰 같은 비트 속도를 맞춰요.`,
       scene:()=>{ const ax=part("pad","ax",0,0,{w:330,d:24,h:6,m:"steel"}), a=part("pad","na",-40,-110,{w:200,d:60,h:14,m:"steel"}), b=part("pad","pa",-90,110,{w:100,d:60,h:14,m:"sun"}); return {B:[a,b,ax],L:[above(a,"NRZ 50Gbps: 폭 50GBd",{tone:"mute"}),above(b,"PAM4 50Gbps: 폭 25GBd",{tone:"sun"}),under(ax,"주파수",{tone:"mute"})],V:[[-90,110,50]]}; }},
      {n:"선로 속도",k:"직접 해보기",h:"덧붙임이 있으면 실제 선로가 더 빨라요",
       b:`<p>사용자 비트에 시계용·정정용 비트를 덧붙여서 보내요. 그러면 선로에서는 <b>사용자 속도 × 덧붙임 비율</b>로 달려요. 25Gbps 이더넷은 25 × 66÷64 = 25.78125Gbps예요.</p>`,
       c:S=>{ const o=OH[S.oh], line=o[1]*o[2]; return ctl(picks("규격","oh",OH.map(x=>x[0]),S.oh))+`<p>${o[1]} × ${g(o[2])} = <b>${g(line)}Gbps</b>를 기호당 ${o[3]}비트로 나누면 <b>${g(line/o[3])}GBd</b>예요.</p>`; },
       r:`100G 한 줄은 오류 정정을 포함해 106.25Gbps를 53.125GBd로 보내요. 흔한 예예요. 규격마다 달라요.`,
       scene:S=>{ const o=OH[S.oh], line=o[1]*o[2], B=chart([o[1],line],{sp:130,w:80,d:70,unit:1.3,id:"oh",tone:i=>i?"sun":"steel",lag:40}); return {B,L:[above(B[0],`사용자 ${o[1]}Gbps`,{tone:"mute"}),above(B[1],`선로 ${g(line)}Gbps`,{tone:"sun"}),under(B[1],`${o[3]===2?"PAM4":"NRZ"} · ${g(line/o[3])}GBd`,{tone:"mute"})]}; }},
      {n:"속도 퀴즈",k:"직접 해보기",h:"세 숫자 중 모르는 하나를 찾아요",
       b:`<p>네 문제를 풀어 봐요. 세 숫자는 늘 <b>기호 속도 × 기호당 비트 = 비트 속도</b>로 이어져 있어요.</p>`,
       c:S=>{ const q=QS[S.qi], a=S.qa>=0, ok=a&&S.qa===q.a, full=q.x.map(v=>v==="?"?q.o[q.a]:v); return ctl(picks("몇 번 문제","qi",QS.map((_,i)=>`${i+1}번${S.res[i]<0?"":S.res[i]?" ✓":" ✗"}`),S.qi))+`<p class="sentence">${q.q}</p>`+ctl(picks("답","qa",q.o.map(v=>v+q.u[q.x.indexOf("?")]),S.qa))+(a?`<p>${ok?"<b>맞아요.</b>":"<b>아쉬워요.</b>"} ${full[0]} × ${full[1]} = ${full[2]}이에요.</p>`:"")+act("next","다음 문제",1); },
       scene:S=>{ const q=QS[S.qi], a=S.qa>=0, v=q.x.map(x=>x==="?"?(a?q.o[q.a]:"?"):x), B=[mk("qa",-210,0,v[0]+(v[0]==="?"?"":q.u[0]),"steel"),mk("qb",0,0,v[1]+(v[1]==="?"?"":q.u[1]),"violet"),mk("qc",210,0,v[2]+(v[2]==="?"?"":q.u[2]),a?(S.qa===q.a?"green":"bad"):"sun")]; return {B,L:[under(B[0],"기호 속도",{tone:"mute"}),under(B[1],"기호당 비트",{tone:"mute"}),under(B[2],"비트 속도",{tone:"mute"}),{id:"x1",x:-105,y:0,z:0,dy:0,text:"×",tone:"mute"},{id:"x2",x:105,y:0,z:0,dy:0,text:"=",tone:"mute"}]}; }}
    ]};
})();

const EYE=(()=>{
  const F=ART.optical2Scope.fn, GOOD=[1,0,1,1,0,0,1,0,1,0,0,1,1,1,0,1], UI=40;      // 25Gbps NRZ의 비트 시간(ps)
  const st=(sm,nz,jt)=>F.eyeStat(2,sm,nz,jt), P0=v=>Math.round(v*100)+"%";
  // 틀릴 확률: 잡음(σ)이 가운데 간격의 절반에 견주어 얼마나 큰지로 계산해요
  const qf=x=>{ if(x>=3) return Math.exp(-x*x/2)/(x*Math.sqrt(2*Math.PI))*(1-1/(x*x)); const t=1/(1+.3275911*Math.abs(x/Math.SQRT2)), y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x/2); return .5*(1-y); };
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", ber=(sg,h0)=>{ const v=Math.max(1e-30,qf(h0/2/sg)), e=Math.round(Math.log10(v)); return v>.01?"약 "+Math.round(v*100)+"%":"약 10⁻"+String(-e).split("").map(c=>SUP[c]).join(""); };
  const HL=[["눈 높이","h","가운데에서 위아래 선 사이 거리예요. 클수록 0과 1이 멀리 떨어져 있어요."],["눈 폭","w","왼쪽 교차점과 오른쪽 교차점 사이예요. 이 안에서 읽어야 해요."],["교차점","x","0과 1이 서로 갈아타는 곳이에요. 여기서는 읽으면 안 돼요."],["판정 지점","s","눈이 가장 크게 열린 가운데예요. 여기서 값을 읽어요."]];
  const eye=(o,e)=>part("optical2Scope","ey",o.x??60,o.y??50,{w:o.w??270,h:o.h??150,eye:{L:2,sm:.25,nz:.02,jt:.01,n:60,seed:5,...e}});
  return {id:"eye-diagram",title:"눈 모양으로 품질 보기",sub:"비트를 겹쳐 그리면 눈 모양이 돼요. 눈이 크게 열려 있어야 잘 읽혀요.",legend:SIM,key:"눈 모양 아이 다이어그램 눈 높이 눈 폭 잡음 지터 분산 판정 지점 오류율",
    init:()=>({step:0,n:20,hl:0,nz:3,sm:5,jp:3,tau:50}), enter:S=>{},
    goals:[["비트를 겹쳐 눈 만들기",0],["눈 읽는 법",1],["잡음이 눈을 닫아요",2],["퍼짐이 눈을 닫아요",3],["지터와 눈 폭",4],["판정 지점 고르기",5],["눈과 오류율",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["겹쳐 그린 비트",S.n+"개",0]];
      if(s===1) return [["지금 읽는 것",HL[S.hl][0],1]];
      if(s===2){ const a=st(.25,S.nz/100,.01); return [["잡음",S.nz+"%",0],["눈 높이",P0(a.hr),a.hr<.2?1:0]]; }
      if(s===3){ const a=st(S.sm/10,.03,.01); return [["퍼짐",num1(S.sm/10)+"비트",0],["눈 높이",P0(a.hr),a.hr<.2?1:0]]; }
      if(s===4){ const a=st(.25,.02,S.jp/UI); return [["떨림",S.jp+"ps",0],["눈 폭",P0(a.w),a.w<.3?1:0]]; }
      if(s===5){ const g=Math.max(0,F.gapAt(2,.45,.04,S.tau/100)); return [["읽는 시점",S.tau+"%",0],["이 시점의 여유",P0(g),g<.2?1:0]]; }
      return [["열린 눈",ber(.06,1),0],["좁은 눈",ber(.12,1),1],["닫히는 눈",ber(.16,1),1]]; },
    steps:[
      {n:"겹쳐 그리기",k:"직접 해보기",h:"비트를 한 칸에 겹쳐 그리면 눈이 떠요",
       b:`<p>긴 파형을 비트 하나 길이로 잘라서 같은 칸에 <b>차곡차곡 겹치면</b> 눈 모양이 나와요. 잘 보이면 0과 1이 분명히 갈린다는 뜻이에요.</p>`,
       c:S=>ctl(range("겹친 비트 수","n",S.n,1,80,1,S.n+"개","1개","80개"))+`<p>${S.n<8?"몇 개만 겹치면 그냥 선 몇 가닥이에요.":S.n<40?"겹칠수록 눈의 윤곽이 드러나요.":"충분히 겹치니 가운데 빈 곳이 또렷한 <b>눈</b>이에요."}</p>`,
       r:`눈 모양은 오실로스코프라는 장비로 봐요. 장비가 비트 시계에 맞춰 화면을 계속 같은 자리에 겹쳐 그려요.`,
       scene:S=>{ const w=part("optical2Scope","wv",-200,-80,{v:GOOD.slice(0,10),sm:.25,tk:1}), e=eye({x:110,y:70},{n:S.n}); return {B:[w,e],L:[above(w,"긴 파형",{tone:"mute"}),above(e,`겹쳐 그린 눈 (${S.n}개)`,{tone:"sun"})],W:[{...link(w,e),flow:go2(1.4,"sun",2)}]}; }},
      {n:"눈 읽기",k:"직접 해보기",h:"어디를 보면 품질을 알까요?",
       b:`<p>눈에서 읽을 것은 네 가지예요. 눈이 <b>높고 넓을수록</b> 좋은 신호예요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("읽는 곳","hl",HL.map(h=>h[0]),S.hl))+`<p>${HL[S.hl][2]}</p>`,
       r:`눈 높이는 잡음에, 눈 폭은 시간 떨림에 약해요. 다음 단계들에서 하나씩 줄여 봐요.`,
       scene:S=>{ const e=eye({x:0,y:30,w:320,h:170},{hl:HL[S.hl][1],sp:S.hl===3?.5:undefined,n:70}); return {B:[e],L:[above(e,HL[S.hl][0],{tone:"sun"})]}; }},
      {n:"잡음",k:"직접 해보기",h:"잡음이 늘면 눈이 위아래로 닫혀요",
       b:`<p>잡음이 얹히면 0 쪽 선은 위로, 1 쪽 선은 아래로 번져요. 번진 두 띠가 만나면 <b>눈이 닫혀요</b>. 초록 상자가 눈의 열린 부분이에요.</p>`,
       c:S=>{ const a=st(.25,S.nz/100,.01); return ctl(range("잡음 크기","nz",S.nz,0,18,1,S.nz+"%","없음","큼"))+`<p>${a.h>0?`눈 높이가 간격의 <b>${P0(a.hr)}</b>만큼 남았어요.`:"눈이 <b>닫혔어요</b>. 0과 1을 가를 수 없어요."} 높이는 번진 폭의 여섯 배(양쪽 3배씩)를 빼서 쟀어요.</p>`; },
       r:`번진 두 띠가 정확히 만나는 점이 아니라, 번진 정도의 3배까지 여유를 둔 값이에요. 그래야 드문 큰 잡음도 견뎌요.`,
       scene:S=>{ const a=st(.25,S.nz/100,.01), e=eye({x:0,y:30,w:320,h:170},{nz:S.nz/100,n:70,ob:a.box,bad:!a.h}); return {B:[e],L:[above(e,a.h>0?`눈 높이 ${P0(a.hr)}`:"눈이 닫혔어요",{tone:a.h>0?"ok":"bad"})]}; }},
      {n:"퍼짐",k:"직접 해보기",h:"펄스가 퍼지면 눈이 좁아져요",
       b:`<p>1장에서 본 것처럼 펄스는 광섬유를 지나며 <b>퍼져요</b>. 퍼진 폭이 비트 하나보다 길어지면 이웃 비트와 섞여서 눈이 닫혀요.</p>`,
       c:S=>{ const sm=S.sm/10, a=st(sm,.03,.01); return ctl(range("퍼짐","sm",S.sm,1,26,1,num1(sm)+"비트","적음","많음"))+`<p>${sm<=.5?"퍼짐이 작아서 눈이 활짝 열려 있어요.":a.h>0?`이웃 비트가 번져 들어와 눈 높이가 <b>${P0(a.hr)}</b>로 줄었어요.`:"이웃 비트가 너무 많이 번져서 눈이 <b>닫혔어요</b>."}</p>`; },
       r:`퍼짐은 거리에 비례해 늘고, 비트 시간은 속도가 오를수록 줄어요. 그래서 빠른 링크는 짧은 거리에서도 눈이 닫혀요.`,
       scene:S=>{ const sm=S.sm/10, a=st(sm,.03,.01), e=eye({x:0,y:30,w:320,h:170},{sm,nz:.03,n:70,ob:a.box,bad:!a.h}); return {B:[e],L:[above(e,a.h>0?`눈 높이 ${P0(a.hr)} · 눈 폭 ${P0(a.w)}`:"눈이 닫혔어요",{tone:a.h>0?"ok":"bad"})]}; }},
      {n:"지터",k:"직접 해보기",h:"시간이 흔들리면 눈이 양옆에서 좁아져요",
       b:`<p>비트가 바뀌는 시각이 조금씩 흔들리는 걸 <b>지터</b>(시간 떨림)라고 해요. 흔들림만큼 교차점이 번져서 눈 폭이 줄어요. 25Gbps는 비트 하나가 40ps예요.</p>`,
       c:S=>{ const a=st(.25,.02,S.jp/UI); return ctl(range("떨림의 크기","jp",S.jp,0,10,1,S.jp+"ps","없음","10ps"))+`<p>떨림 ${S.jp}ps는 비트 시간의 ${P0(S.jp/UI)}예요. 눈 폭이 <b>${P0(a.w)}</b>로 남았어요. ${a.w<.3?"좁아서 읽을 시점을 맞추기 어려워요.":"아직은 읽을 곳이 넉넉해요."}</p>`; },
       r:`위 값은 떨림의 표준편차예요. 교차점이 흔들리는 폭을 그 6배로 보고 눈 폭에서 뺐어요.`,
       scene:S=>{ const a=st(.25,.02,S.jp/UI), e=eye({x:0,y:30,w:320,h:170},{nz:.02,jt:S.jp/UI,n:70,ob:a.box,bad:a.w<.3,hl:"x"}); return {B:[e],L:[above(e,`눈 폭 ${P0(a.w)}`,{tone:a.w<.3?"bad":"ok"})]}; }},
      {n:"읽을 곳",k:"직접 해보기",h:"눈이 가장 큰 곳에서 읽어요",
       b:`<p>받는 회로는 비트 하나마다 한 순간만 값을 읽어요. 그 시점을 눈 가운데로 맞추면 틀릴 확률이 가장 낮아요. 시점을 옮겨 보세요.</p>`,
       c:S=>{ const g=Math.max(0,F.gapAt(2,.45,.04,S.tau/100)); return ctl(range("읽는 시점","tau",S.tau,0,100,5,S.tau+"%","교차점","교차점"))+`<p>이 시점의 눈 높이는 <b>${P0(g)}</b>예요. ${S.tau<20||S.tau>80?"교차점 근처라 0과 1이 섞여 있어요.":S.tau>=40&&S.tau<=60?"가운데라서 여유가 가장 커요.":"가운데에서 벗어날수록 여유가 줄어요."}</p>`; },
       r:`받는 회로는 눈 가운데를 스스로 찾아 따라가요. 이 일을 클록 복원이라고 해요. 앞에서 본 시계 맞추기와 같은 일이에요.`,
       scene:S=>{ const g=Math.max(0,F.gapAt(2,.45,.04,S.tau/100)), e=eye({x:0,y:30,w:320,h:170},{sm:.45,nz:.04,jt:.03,n:70,sp:S.tau/100}); return {B:[e],L:[above(e,`읽는 시점 ${S.tau}% · 여유 ${P0(g)}`,{tone:g<.2?"bad":"sun"})]}; }},
      {n:"오류율",k:"개념",h:"눈이 닫힐수록 틀리는 비트가 급히 늘어요",
       b:`<p>눈이 크게 열려 있으면 틀릴 일이 거의 없어요. 눈이 좁아질수록 오류율이 <b>아주 급하게</b> 올라가요. 왼쪽부터 열림, 좁음, 거의 닫힘이에요.</p>`,
       r:`눈이 좁아도 틀린 비트를 고치는 FEC를 쓰면 쓸 수 있는 링크도 많아요. 오류율은 4장에서 따로 배워요.`,
       scene:()=>{ const a=[.06,.12,.16].map(s=>({s,st:st(.25,s,.01)})), B=a.map((x,i)=>part("optical2Scope","e"+i,-230+i*230,0,{w:200,h:120,eye:{L:2,sm:.25,nz:x.s,jt:.01,n:50,seed:3+i,ob:x.st.box,bad:!x.st.h}})); return {B,L:[...B.map((b,i)=>above(b,["열림","좁음","닫히는 중"][i],{tone:["ok","sun","bad"][i]})),...B.map((b,i)=>under(b,"오류율 "+ber(a[i].s,1),{tone:["ok","sun","bad"][i]}))]}; }}
    ]};
})();

const COHERENT=(()=>{
  const FMT=[["QPSK",4],["16QAM",16],["64QAM",64]], bitsOf=m=>Math.log2(m), BDS=[16,32,64], SIDE=240;
  const SP=["줄 위 (세기만)","평면 위 (세기+위상)"], NP=[4,16];
  const spacing=(n,flat)=>flat?1/(n-1):1/(Math.sqrt(n)-1);
  const MODS=["NRZ","PAM4","코히어런트 QPSK","코히어런트 16QAM"];
  const SCORE=[[2,1,1,1],[2,2,2,2],[5,3,4,4],[4,5,5,5]], AX=["거리","용량","전력","값"];
  const WHY=["세기만 쓰는 NRZ는 짧고 싼 링크에 알맞아요.","PAM4는 같은 부품으로 속도를 올려요. 먼 거리엔 여유가 모자라요.","위상과 편파를 쓰고 계산으로 퍼짐을 지워 아주 멀리 가요.","기호당 비트가 가장 많아요. 깨끗한 신호와 큰 전력이 필요해요."];
  const MS=["NRZ","PAM4","QPSK","16QAM"], SN=["같은 방","건물 사이","도시 사이","바다 건너"];
  const SC=[["같은 방 서버 사이 짧은 링크",[0,1],"짧고 값이 중요해서 NRZ나 PAM4가 알맞아요.","server"],["건물 사이 2km, 한 줄 100Gbps",[1],"기호 속도를 아끼려고 PAM4를 많이 써요.","tower"],["도시 사이 80km 넘는 400Gbps",[2,3],"먼 거리 큰 용량이라 코히어런트가 알맞아요.","edge"],["바다 건너 6,000km",[2],"아주 멀어서 잡음에 강한 QPSK 같은 방식을 써요.","globe"]];
  const dsp=(km,on)=>on?.06:Math.min(.5,.05+km*.00009), KM=[80,500,2000,6000];
  const ld=(x,y,o={})=>part("optical2Laser","ld",x,y,o), pd=(x,y,o={})=>part("optical2Photo","pd",x,y,o);
  const dot=(i,x,y)=>part("pack","d"+i,x,y,{w:12,d:12,h:10,m:"sun"});
  return {id:"coherent",title:"빛의 위상까지 쓰기",sub:"세기뿐 아니라 빛의 출렁임 시점까지 읽어서 더 멀리, 더 많이 보내요.",legend:EX,key:"코히어런트 위상 편파 QPSK 16QAM 기준 빛 국부 발진기 디지털 신호 처리 DSP",
    init:()=>({step:0,sd:0,np:1,fm:0,pl:1,bd:32,ds:0,dk:2,mk:2,md:-1,sc:0,got:[0,0,0,0]}), enter:S=>{ if(S.step===6) S.md=-1; },
    changed:(S,k)=>{ if(k==="sc") S.md=-1; if(k==="md"&&SC[S.sc][1].includes(S.md)) S.got[S.sc]=1; },
    goals:[["세기만 쓰는 방식의 한계",0],["위상과 편파",1],["한 기호에 여러 비트",2],["기준 빛으로 읽기",3],["계산으로 퍼짐 지우기",4],["더 멀리의 대가",5],["2장 되짚기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["점 사이 간격",pct(spacing(NP[S.np],S.sd===0)),1],["점 개수",NP[S.np]+"개",0]];
      if(s===1) return [["빛의 성질","세기 · 위상 · 편파",0]];
      if(s===2){ const b=bitsOf(FMT[S.fm][1])*(S.pl+1); return [["기호당 비트",b+"개",0],["비트 속도(32GBd)",32*b+"Gbps",1]]; }
      if(s===3) return [["받은 빛","+ 기준 빛",0],["읽는 것","세기와 위상",1]];
      if(s===4) return [["번진 정도",pct(dsp(KM[S.dk],S.ds)*2),S.ds?0:1],["거리",KM[S.dk]+"km",0]];
      if(s===5) return [["고른 방식",MODS[S.mk],0],["도달 거리 점수",SCORE[S.mk][0]+" / 5",1]];
      return [["맞힌 상황",S.got.filter(Boolean).length+" / 4",1]]; },
    steps:[
      {n:"세기의 한계",k:"직접 해보기",h:"점을 한 줄에 찍으면 금방 붙어요",
       b:`<p>빛의 세기는 0에서 최대까지 <b>한 줄</b>이에요. 그 위에 점(기호)을 많이 찍으면 이웃과 붙어요. 점을 <b>넓은 면</b>에 찍으면 같은 수라도 훨씬 떨어져요.</p>`,
       c:S=>{ const n=NP[S.np], a=spacing(n,true), b=spacing(n,false); return ctl(picks("점 개수","np",["4개","16개"],S.np)+picks("점을 찍는 곳","sd",SP,S.sd))+`<p>같은 크기 안에서 점 사이 간격이 한 줄이면 <b>${pct(a)}</b>, 면이면 <b>${pct(b)}</b>예요. ${n===16?"16개일 때 면이 5배 넓어요.":"4개는 면에 찍어도 넉넉해요."}</p>`; },
       r:`점의 위치를 ‘크기와 방향’으로 정하는 게 세기와 위상을 함께 쓰는 거예요. 이 평면을 별자리(성상도)라고 해요.`,
       scene:S=>{ const n=NP[S.np], flat=S.sd===0, k=Math.round(Math.sqrt(n)), pad=part("pad","pd",0,0,{w:SIDE+60,d:flat?40:SIDE+60,h:6,m:"steel"}), B=seq(n,i=>flat?dot(i,-SIDE/2+i*SIDE/(n-1),0):dot(i,-SIDE/2+(i%k)*SIDE/(k-1),-SIDE/2+Math.floor(i/k)*SIDE/(k-1))); return {B:[pad,...B.map(b=>({...b,z:6}))],L:[above(pad,flat?"세기 한 줄 위의 점":"세기와 위상의 평면 위의 점",{tone:"sun",dy:-34}),under(pad,`점 사이 ${pct(spacing(n,flat))}`,{tone:"mute"})]}; }},
      {n:"위상·편파",k:"개념",h:"빛은 세기 말고도 말해 줄 게 있어요",
       b:`<p>빛은 출렁이는 파동이에요. 크기(<b>세기</b>)뿐 아니라 출렁임이 시작하는 시점(<b>위상</b>)도 바꿀 수 있어요. 또 빛은 <b>편파</b>라는 두 방향으로 따로 출렁일 수 있어서, 두 방향에 각각 정보를 실을 수 있어요.</p>`,
       r:`세기만 읽으려면 광검출기 하나면 돼요. 위상을 읽으려면 기준이 되는 빛이 필요해요. 다음 단계에서 봐요.`,
       scene:()=>{ const a=part("optical2Scope","a",-135,0,{sin:[{ph:0,c:"#ffffff"},{ph:0,a:.5,c:"#ffc94d"},{ph:.25,c:"#ff6b57",dash:1}]}), b=part("optical2Scope","b",135,0,{sin:[{ph:0,c:"#7cc4ff"},{ph:.3,a:.6,c:"#5fe08a"}],cyc:3}); return {B:[a,b],L:[above(a,"세기와 위상",{tone:"sun"}),above(b,"두 편파",{tone:"sun"}),under(a,"노랑: 작은 세기 · 빨강: 위상 이동",{tone:"mute"}),under(b,"파랑과 초록: 따로 실어요",{tone:"mute"})]}; }},
      {n:"한 기호에 여럿",k:"직접 해보기",h:"QPSK는 2비트, 16QAM은 4비트",
       b:`<p>점이 4개면 기호 하나에 2비트(<b>QPSK</b>), 16개면 4비트(<b>16QAM</b>)예요. 두 편파를 쓰면 또 두 배예요.</p>`,
       c:S=>{ const m=FMT[S.fm][1], bb=bitsOf(m)*(S.pl+1); return ctl(picks("방식","fm",FMT.map(f=>f[0]+" ("+f[1]+"점)"),S.fm)+picks("편파","pl",["한 편파","두 편파"],S.pl))+`<p>${bitsOf(m)} × ${S.pl+1} × 32GBd = <b>${bb*32}Gbps</b>예요.</p>`; },
       r:`32GBd 두 편파 QPSK는 128Gbps로, 100G 코히어런트의 흔한 값이에요. 변조의 기본은 signal 앱에서 봐요.`,
       scene:S=>{ const m=FMT[S.fm][1], sc=part("optical2Scope","cn",0,20,{w:260,h:170,con:{m,k:m>=64?2:m>=16?6:12,nz:.04}}); return {B:[sc],L:[above(sc,`${FMT[S.fm][0]}: 점 ${m}개`,{tone:"sun"}),under(sc,`기호당 ${bitsOf(m)*(S.pl+1)}비트`,{tone:"mute"})]}; }},
      {n:"기준 빛",k:"개념",h:"기준 빛과 섞어서 시점을 읽어요",
       b:`<p>노래의 박자를 맞출 때 기준음을 같이 들으면 어긋난 정도를 알아요. 코히어런트 수신기도 자기 레이저(<b>기준 빛</b>)를 받은 빛과 섞어서 세기와 위상 차이를 읽어요.</p>`,
       r:`수신기 안의 기준 빛을 국부 발진기(LO)라고 불러요. 섞은 결과를 광검출기 여러 개가 전류로 바꿔요.`,
       scene:()=>{ const s=ld(-290,60,{lv:.7,bm:40,spd:8,text:"신호"}), l=ld(-60,-150,{lv:.7,bm:40,spd:8,text:"기준"}), h=part("hub","mx",-60,60,{icon:"split",m:"violet"}), p1=pd(150,10), p2=pd(150,110); return {B:[s,l,h,p1,p2],L:[above(s,"받은 신호 빛",{tone:"mute"}),above(l,"기준 빛 (수신기 안)",{tone:"sun"}),under(h,"섞는 부품",{tone:"mute"}),under(p2,"광검출기들",{tone:"mute"})],W:[{...link(s,h),flow:go2(1.6,"sun",2)},{...link(l,h),flow:go2(1.6,"bad",2)},{...link(h,p1),flow:go2(1.8,"sun",1)},{...link(h,p2),flow:go2(1.8,"sun",1)}]}; }},
      {n:"계산으로 지우기",k:"직접 해보기",h:"퍼짐은 컴퓨터가 되돌려요",
       b:`<p>수신기는 받은 파동을 숫자로 바꿔 <b>DSP</b>(디지털 신호 처리)로 계산해요. 광섬유가 퍼뜨린 만큼을 되돌릴 수 있어요.</p>`,
       c:S=>{ const n=dsp(KM[S.dk],S.ds); return ctl(picks("계산","ds",["끄기","켜기"],S.ds)+picks("거리","dk",KM.map(k=>k+"km"),S.dk))+`<p>${S.ds?`점이 다시 모였어요. 번짐은 <b>${pct(n*2)}</b>만 남아요.`:`점이 <b>${pct(n*2)}</b>쯤 번져서 ${n>.2?"이웃과 섞여요.":"아직 구별돼요."}`}</p>`; },
       r:`예전엔 퍼짐을 줄이는 특수 광섬유를 길 중간에 넣었어요. 코히어런트는 계산으로 해결해요.`,
       scene:S=>{ const n=dsp(KM[S.dk],S.ds), p=pd(-280,-10), c=part("chip","dsp",-110,-10,{icon:"gear",m:S.ds?"sun":"off",w:92,d:92}), sc=part("optical2Scope","cn",120,10,{w:230,h:150,con:{m:16,k:5,nz:n}}); return {B:[p,c,sc],L:[above(p,"광검출기",{tone:"mute"}),above(c,S.ds?"DSP 켬":"DSP 끔",{tone:S.ds?"sun":"mute"}),above(sc,`번짐 ${pct(n*2)}`,{tone:n>.2?"bad":"ok"})],W:[{...link(p,c),flow:go2(1.4,"sun",2)},{...link(c,sc),flow:go2(1.4,"green",2)}]}; }},
      {n:"대가",k:"직접 해보기",h:"더 멀리, 더 많이에는 값이 붙어요",legend:"1~5점은 방식 사이의 상대적인 예시 점수예요.",
       b:`<p>방식이 복잡할수록 더 멀리 더 많이 보내요. 대신 계산 칩과 기준 레이저가 필요해서 <b>전력과 값</b>이 올라가요.</p>`,
       c:S=>ctl(picks("방식","mk",MODS,S.mk))+`<p>${WHY[S.mk]}</p>`,
       r:`무조건 복잡한 방식이 좋은 건 아니에요. 필요한 거리와 속도에 맞는 가장 단순한 방식을 골라요.`,
       scene:S=>{ const B=chart(SCORE[S.mk],{sp:100,w:70,d:70,unit:26,id:"sc",tone:i=>["acc","violet","bad","sun"][i],lag:40}); return {B,L:[...B.map((b,i)=>above(b,`${AX[i]} ${SCORE[S.mk][i]}`,{tone:i===2||i===3?"mute":"sun"})),under(B[1],MODS[S.mk],{tone:"sun"})]}; }},
      {n:"되짚기",k:"직접 해보기",h:"상황에 맞는 방식을 골라요",
       b:`<p>NRZ는 두 단계, PAM4는 네 단계, 코히어런트는 세기·위상·편파를 써요. 상황에 맞는 방식을 골라 봐요.</p>`,
       c:S=>{ const sc=SC[S.sc], ok=S.md>=0&&sc[1].includes(S.md); return ctl(picks("상황","sc",SN,S.sc)+picks("방식","md",MS,S.md))+`<p>${S.md<0?"방식을 골라 보세요.":ok?`<b>알맞아요.</b> ${sc[2]}`:`<b>다시 생각해 봐요.</b> ${WHY[S.md]}`}</p>`; },
       r:`실제 규격은 속도와 거리마다 정해져 있어요. 이 선택은 단순하게 정리한 거예요.`,
       scene:S=>{ const sc=SC[S.sc], a=part(sc[3],"site",-250,0,sc[3]==="globe"?{}:{m:"acc"}), md=S.md, v=md===1?[0,1,3,2,3,0].map(x=>x/3):[1,0,1,1,0,1], ok=md>=0&&sc[1].includes(md), scp=md>=2?part("optical2Scope","sc",110,10,{w:220,h:140,con:{m:md===3?16:4,k:6,nz:.04}}):part("optical2Scope","sc",110,10,{w:220,h:140,v:md<0?[.5,.5,.5,.5,.5,.5]:v,sm:.14,tk:1}); return {B:[a,scp],L:[above(a,sc[0],{tone:"mute"}),under(scp,md<0?"고른 방식":MODS[md],{tone:md<0?"mute":ok?"ok":"bad"})],W:[{...link(a,scp),flow:md<0?null:go2(1.6,ok?"green":"bad",2)}]}; }}
    ]};
})();
