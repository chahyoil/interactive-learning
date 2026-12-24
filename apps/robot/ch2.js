"use strict";
/* ═════════ 2장 전용 부품 (robot2Cart, robot2Sensor, robot2Plot) ═════════ */
(()=>{
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), q=v=>v.toFixed(1), RAD=Math.PI/180;
  // 등각 앞면(Y면) 위의 원/바퀴
  const wheelF=(cx,Y,cz,r,ang,col,hub)=>{
    const [a,b]=P(cx,Y,cz), pts2=[];
    for(let i=0;i<18;i++){ const t=i/18*Math.PI*2; pts2.push(P(cx+Math.cos(t)*r,Y,cz+Math.sin(t)*r)); }
    let s=`<polygon points="${pts(pts2)}" style="fill:${col}"/>`;
    const [ha,hb]=P(cx,Y,cz);
    s+=`<circle class="n" cx="${q(ha)}" cy="${q(hb)}" r="${q(r*.34)}" style="fill:${hub}"/>`;
    for(let k=0;k<4;k++){
      const t=(ang||0)+k*Math.PI/2, p1=P(cx+Math.cos(t)*r*.3,Y,cz+Math.sin(t)*r*.3), p2=P(cx+Math.cos(t)*r*.82,Y,cz+Math.sin(t)*r*.82);
      s+=`<line class="i" x1="${q(p1[0])}" y1="${q(p1[1])}" x2="${q(p2[0])}" y2="${q(p2[1])}" style="stroke:#dfe6ee;stroke-width:1.6"/>`;
    }
    return s;
  };
  // 등각 오른면(X면) 위의 원(센서 렌즈/초음파 캔)
  const lensR=(X,cy,cz,r,fill,rim)=>{
    const pts2=[];
    for(let i=0;i<16;i++){ const t=i/16*Math.PI*2; pts2.push(P(X,cy+Math.cos(t)*r,cz+Math.sin(t)*r)); }
    return `<polygon points="${pts(pts2)}" style="fill:${fill}${rim?`;stroke:${rim};stroke-width:1.4`:""}"/>`;
  };

  // 1) 바퀴 로봇 수레: sensor("ultra"|"lidar"|"cam"|"stereo"|"imu"|"enc"), ang(바퀴 각도 rad), tilt(기울기 deg), m, st
  ART.robot2Cart=(w,d,h,o)=>{
    const m=mat(o,"acc"), st=o.st||"ok", z0=12, bh=h*.54, top=z0+bh;
    let s=cube(w*.06,d*.08,z0,w*.88,d*.84,bh,m);
    s+=onT(w*.14,d*.16,w*.72,d*.68,top,"rgba(255,255,255,.22)");
    // 앞면 바퀴 둘 + 범퍼
    s+=onF(w*.12,z0+bh*.35,w*.76,bh*.28,d*.92,"rgba(16,26,48,.18)");
    s+=wheelF(w*.24,d*.96,12,12,o.ang||0,"#24304a","#93a3b6");
    s+=wheelF(w*.76,d*.96,12,12,o.ang||0,"#24304a","#93a3b6");
    if(o.sensor==="enc"){
      const [ex,ey]=P(w*.76,d*.98,12), r=9;
      s+=`<circle class="n" cx="${q(ex)}" cy="${q(ey)}" r="${q(r)}" style="fill:var(--sun)"/>`;
      for(let k=0;k<6;k++){
        const t=(o.ang||0)+k*Math.PI/3, p1=P(w*.76+Math.cos(t)*3,d*.99,12+Math.sin(t)*3), p2=P(w*.76+Math.cos(t)*8,d*.99,12+Math.sin(t)*8);
        s+=`<line class="i" x1="${q(p1[0])}" y1="${q(p1[1])}" x2="${q(p2[0])}" y2="${q(p2[1])}" style="stroke:#24304a;stroke-width:1.8"/>`;
      }
    }
    // 상태 불빛
    s+=disc(w*.22,d*.26,top+1,3.2,LED[st],NOL);
    // 기울기 표시 막대 (tilt가 있을 때)
    if(o.tilt){
      const a=cl(o.tilt,-65,65)*RAD, cx=w*.5, cy=d*.5, L=24;
      s+=cyl(cx,cy,top,6,4,MAT.steel);
      s+=line([[cx,cy,top+4],[cx+Math.sin(a)*L,cy,top+4+Math.cos(a)*L]],"var(--sun)",4.2);
      const [bx,by]=P(cx+Math.sin(a)*L,cy,top+4+Math.cos(a)*L);
      s+=`<circle cx="${q(bx)}" cy="${q(by)}" r="5" style="fill:var(--bad)"/>`;
    }
    // 앞쪽/윗쪽 센서 모듈
    if(o.sensor==="ultra"){
      s+=cube(w*.94,d*.2,z0+bh*.2,6,d*.6,bh*.62,MAT.teal);
      s+=lensR(w,d*.35,z0+bh*.5,5,"#dfe6ee","#35445f")+lensR(w,d*.65,z0+bh*.5,5,"#dfe6ee","#35445f");
    } else if(o.sensor==="lidar"){
      s+=cyl(w*.55,d*.5,top,14,12,MAT.navy)+cyl(w*.55,d*.5,top+12,12,7,MAT.sun);
      const a=o.ang||0;
      const [lx,ly]=P(w*.55+Math.cos(a)*10,d*.5+Math.sin(a)*10,top+15);
      s+=`<circle class="n" cx="${q(lx)}" cy="${q(ly)}" r="2.6" style="fill:#ff6b57"/>`;
    } else if(o.sensor==="cam"||o.sensor==="stereo"){
      s+=cube(w*.74,d*.26,top,18,d*.48,15,MAT.navy);
      if(o.sensor==="stereo") s+=lensR(w*.92,d*.38,top+8,4,"#7cc4ff","#16203a")+lensR(w*.92,d*.62,top+8,4,"#7cc4ff","#16203a");
      else s+=lensR(w*.92,d*.5,top+8,5.5,"#7cc4ff","#16203a");
    } else if(o.sensor==="imu"){
      s+=cube(w*.34,d*.28,top,28,d*.44,7,MAT.green)+cube(w*.42,d*.38,top+7,12,d*.24,4,MAT.navy);
    } else {
      s+=onR(d*.28,z0+bh*.3,d*.44,bh*.4,w*.94,"var(--sun-l)");
    }
    return s;
  };
  SIZE.robot2Cart=[96,68,54];

  // 2) 근접 센서 부품: kind("encoder"|"ultra"|"ir"|"lidar"|"imu"|"cam")
  ART.robot2Sensor=(w,d,h,o)=>{
    const k=o.kind||"ultra", st=o.st||"ok";
    let s=cube(0,0,0,w,d,8,MAT.steel);
    if(k==="encoder"){
      const n=cl(o.slots||12,6,24), ang=o.ang||0, cx=w*.56, Y=d*.66, cz=h*.52, R=24;
      s+=cube(w*.08,d*.24,14,24,d*.42,32,MAT.navy);
      s+=line([[w*.32,d*.45,cz],[cx,Y,cz]],"#93a3b6",5);
      const poly=[];
      for(let i=0;i<n*2;i++){
        const a=ang+i/n*Math.PI, r=i%2?R*.78:R;
        poly.push(P(cx+Math.cos(a)*r,Y,cz+Math.sin(a)*r));
      }
      s+=`<polygon points="${pts(poly)}" style="fill:var(--sun)"/>`;
      const [hx,hy]=P(cx,Y,cz);
      s+=`<circle cx="${q(hx)}" cy="${q(hy)}" r="5" style="fill:#35445f"/>`;
      // 광센서 포크 (A, B LED)
      s+=cube(cx-10,Y-14,cz+R-4,20,16,14,MAT.navy);
      const [a1,b1]=P(cx-4,Y+2,cz+R+4), [a2,b2]=P(cx+5,Y+2,cz+R+4);
      s+=`<circle class="n" cx="${q(a1)}" cy="${q(b1)}" r="3.4" style="fill:${o.litA?LED.ok:"#46536c"}"/>`;
      s+=`<circle class="n" cx="${q(a2)}" cy="${q(b2)}" r="3.4" style="fill:${o.litB?LED.busy:"#46536c"}"/>`;
    } else if(k==="ultra"){
      s+=cube(w*.22,d*.14,12,18,d*.72,h*.66,MAT.teal);
      s+=onR(d*.22,20,d*.56,h*.5,w*.4,"rgba(255,255,255,.15)");
      for(const cy of [d*.32,d*.68]){
        s+=lensR(w*.42,cy,h*.48,13,"#b7c3d1","#35445f")+lensR(w*.48,cy,h*.48,11,"#dfe6ee","#35445f")+lensR(w*.5,cy,h*.48,6,"#35445f","");
      }
      s+=disc(w*.3,d*.5,12+h*.66,3.5,LED[st],NOL);
    } else if(k==="ir"){
      s+=cube(w*.22,d*.18,14,22,d*.64,h*.62,MAT.navy);
      s+=lensR(w*.45,d*.34,h*.48,9,"#ff6b57","#16203a")+lensR(w*.45,d*.66,h*.48,9,"#46536c","#16203a");
      s+=onR(d*.58,h*.42,d*.16,h*.12,w*.46,"var(--sun)");
    } else if(k==="lidar"){
      s+=cyl(w*.5,d*.5,8,28,16,MAT.navy)+cyl(w*.5,d*.5,24,23,24,MAT.steel)+cyl(w*.5,d*.5,48,25,14,MAT.acc);
      const a=o.ang||0, [lx,ly]=P(w*.5+Math.cos(a)*20,d*.5+Math.sin(a)*20,36);
      s+=`<circle cx="${q(lx)}" cy="${q(ly)}" r="4.5" style="fill:#ff6b57"/>`;
      s+=disc(w*.5,d*.5,62,8,"rgba(255,255,255,.28)",NOL);
    } else if(k==="imu"){
      const a=cl(o.tilt||0,-65,65)*RAD, cx=w*.5, cy=d*.5, cz=h*.45, hw=26;
      const dx=Math.cos(a)*hw, dz=Math.sin(a)*hw;
      // 기울어진 보드 판
      const boardP=[[cx-dx,cy-20,cz-dz],[cx+dx,cy-20,cz+dz],[cx+dx,cy+20,cz+dz],[cx-dx,cy+20,cz-dz]];
      s+=line([[cx,cy,8],[cx,cy,cz-4]],"#93a3b6",4);
      s+=pg(boardP,"#55a66d")+pg(boardP.map(([x,y,z])=>[x,y,z+5]),"#a8dcb6");
      // 가운데 작은 칩
      const cdx=Math.cos(a)*10, cdz=Math.sin(a)*10;
      s+=pg([[cx-cdx,cy-9,cz+6-cdz],[cx+cdx,cy-9,cz+6+cdz],[cx+cdx,cy+9,cz+6+cdz],[cx-cdx,cy+9,cz+6-cdz]],"#24304a");
      // 중력 수직 화살표
      s+=line([[cx,cy,cz+8],[cx,cy,cz+32]],"var(--sun)",2.6);
      const [tx,ty]=P(cx-Math.sin(a)*26,cy,cz+8+Math.cos(a)*26);
      s+=line([[cx,cy,cz+8],[cx-Math.sin(a)*26,cy,cz+8+Math.cos(a)*26]],"var(--acc)",2.8);
      s+=`<circle cx="${q(tx)}" cy="${q(ty)}" r="3.6" style="fill:var(--acc)"/>`;
    } else { // cam / stereo
      const st2=o.stereo;
      s+=cube(w*.14,d*.12,14,w*.48,d*.76,h*.58,MAT.navy);
      if(st2){
        s+=lensR(w*.63,d*.3,h*.44,10,"#35445f","#93a3b6")+lensR(w*.65,d*.3,h*.44,7,"#7cc4ff","");
        s+=lensR(w*.63,d*.7,h*.44,10,"#35445f","#93a3b6")+lensR(w*.65,d*.7,h*.44,7,"#7cc4ff","");
      } else {
        s+=lensR(w*.63,d*.5,h*.44,15,"#35445f","#93a3b6")+lensR(w*.66,d*.5,h*.44,11,"#7cc4ff","#16203a")+lensR(w*.67,d*.46,h*.48,3.5,"rgba(255,255,255,.7)","");
      }
      s+=disc(w*.28,d*.24,14+h*.58,3.5,LED[st],NOL);
    }
    return s;
  };
  SIZE.robot2Sensor=[92,76,86];

  // 3) 등각 값 그래프/화면 판: curves, dots, bars, bands, grid, nums, hl, refY, refX, mark, title
  ART.robot2Plot=(w,d,h,o)=>{
    const Y=d, sx0=w*.035, sw=w*.93, sz0=h*.07, sh=h*.86;
    const pt=(u,v)=>[sx0+sw*(.04+.92*cl(u,0,1)),Y,sz0+sh*(.07+.86*cl(v,0,1))];
    let s=cube(0,0,0,w,d,h,MAT.navy)+onF(sx0,sz0,sw,sh,Y,o.bg||"#101a30");
    // 눈금선
    if(!o.grid){
      for(let i=1;i<4;i++) s+=line([[sx0+sw*.03,Y,sz0+sh*(.07+.86*i/4)],[sx0+sw*.97,Y,sz0+sh*(.07+.86*i/4)]],"rgba(255,255,255,.11)",1);
    }
    // 띠(신뢰 구간 등)
    for(const [v0,v1,c] of o.bands||[]){
      const a=cl(v0,0,1), b=cl(v1,0,1);
      if(b>a) s+=onF(sx0+sw*.04,sz0+sh*(.07+.86*a),sw*.92,sh*.86*(b-a),Y,c);
    }
    // 가로/세로 기준선
    for(const r of o.refY||[]){
      const vv=cl(r.v,0,1);
      s+=line([pt(0,vv),pt(1,vv)],r.c||"rgba(255,255,255,.45)",r.sw||1.5,r.dash?'stroke-dasharray="5 4"':"");
    }
    for(const r of o.refX||[]){
      const uu=cl(r.u,0,1);
      s+=line([pt(uu,0),pt(uu,1)],r.c||"rgba(255,255,255,.45)",r.sw||1.5,r.dash?'stroke-dasharray="5 4"':"");
    }
    // 픽셀 격자 (CAMVIS용)
    if(o.grid){
      const R=o.grid.length, C2=o.grid[0].length, gw=sw*.9/C2, gh=sh*.84/R, gx0=sx0+sw*.05, gz0=sz0+sh*.08;
      for(let r=0;r<R;r++) for(let c=0;c<C2;c++){
        const gx=gx0+c*gw, gz=gz0+(R-1-r)*gh, hl=o.hl?.[r]?.[c];
        s+=onF(gx+1,gz+1,gw-2,gh-2,Y,o.grid[r][c],hl?`style="fill:${o.grid[r][c]};stroke:#ffc94d;stroke-width:2.2"`:NOL);
        if(o.nums?.[r]?.[c]!==undefined){
          const txt=String(o.nums[r][c]), dark=o.darkNum?.[r]?.[c];
          s+=word(txt,"F",gx+gw/2,Y,gz+gh/2,Math.min(11,gh*.6),dark?"#101a30":"#f7fafd",1);
        }
      }
    }
    // 내부 막대
    for(const b of o.bars||[]){
      const bw=sw*.92*(b.bw||.06), bh=Math.max(2,sh*.86*cl(b.v,0,1));
      s+=onF(sx0+sw*(.04+.92*cl(b.u,0,1))-bw/2,sz0+sh*.07,bw,bh,Y,b.c||"var(--acc)");
    }
    // 꺾은선
    for(const c of o.curves||[]){
      if(!c.pts||c.pts.length<2) continue;
      s+=line(c.pts.map(([u,v])=>pt(u,v)),c.c||"#5fe08a",c.sw||2.5,c.dash?'stroke-dasharray="5 4"':"");
    }
    // 점
    for(const [u,v,c,r] of o.dots||[]){
      const [px,py]=P(...pt(u,v));
      s+=`<circle class="n" cx="${q(px)}" cy="${q(py)}" r="${q(r||3.4)}" style="fill:${c||"#ffc94d"}"/>`;
    }
    // 강조 마커
    if(o.mark){
      const [u,v,c]=o.mark, [px,py]=P(...pt(u,v));
      s+=`<circle cx="${q(px)}" cy="${q(py)}" r="5.5" style="fill:${c||"#ffc94d"};stroke:#101a30;stroke-width:1.8"/>`;
    }
    if(o.title) s+=word(o.title,"F",w*.5,Y,sz0+sh*.94,12,"rgba(255,255,255,.85)");
    return s;
  };
  SIZE.robot2Plot=[300,16,155];
})();

/* ═════════ 기존 레슨 확장: KEEP["sense"] (5 → 8단계) ═════════ */
{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v));
  const med=a=>{ const s=[...a].sort((x,y)=>x-y), m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; };
  const std=a=>{ const m=mean(a); return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length); };
  const gnz=(seed,n)=>{ const r=rng(seed); return seq(n,()=>Math.sqrt(-2*Math.log(Math.max(1e-6,1-r())))*Math.cos(2*Math.PI*r())); };
  const BASE9=[98,101,99,102,100,97,103,100,99];
  const Z25=gnz(21,25), SIGS=[1,3,6,10];
  const samp=(sig,n)=>Z25.slice(0,n).map(z=>100+sig*z);
  const wStd=(w,s1,s2)=>Math.hypot(w*s1,(1-w)*s2);
  const optW=(s1,s2)=>(s2*s2)/(s1*s1+s2*s2);

  more(KEEP["sense"],{
    init:{spk:100,sidx:1,sn:9,w1:50},
    goals:[["튀는 값에 강한 중앙값",0],["표준편차로 잡음 크기 재기",1],["정확한 센서에 무게 싣기",2]],
    steps:[
      {n:"중앙값",k:"직접 해보기",h:"튀는 값 하나가 평균을 망쳐요",legend:SIM,
       b:`<p>초음파가 잠깐 엉뚱한 메아리를 주우면 <b>튀는 값</b> 하나가 섞여요. 9개 중 마지막 값을 크게 바꿔서 평균과 <b>중앙값</b>을 견줘 봐요.</p>`,
       c:S=>{ const arr=[...BASE9.slice(0,8),S.spk], m=mean(arr), md=med(arr);
         return ctl(range("9번째 측정값","spk",S.spk,100,300,20,S.spk+"cm","정상 (100)","크게 튐 (300)"))+`<p>평균은 <b>${f1(m)}cm</b>(${f1(m-100)}cm 어긋남), 중앙값은 <b>${f1(md)}cm</b>예요. ${S.spk>160?"줄 세워 가운데를 고르면 튀는 값 하나쯤은 끄떡없어요.":"튀는 값을 오른쪽으로 끝까지 밀어 보세요."}</p>`; },
       r:`평균은 모든 값을 더해 나누니 극단값에 끌려가요. 중앙값은 크기순 가운데 값이라 반짝 오류를 잘 걸러요.`,
       hud:S=>{ const arr=[...BASE9.slice(0,8),S.spk]; return [["평균",f1(mean(arr))+"cm",S.spk>140?1:0],["중앙값",f1(med(arr))+"cm",1]]; },
       scene:S=>{ const arr=[...BASE9.slice(0,8),S.spk], m=mean(arr), md=med(arr), mp=v=>(v-70)/240;
         const c=part("robot2Cart","cart",-220,75,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",55,-75,{w:320,h:165,
           bars:arr.map((v,i)=>({u:(i+.5)/9,v:mp(v),bw:.075,c:i===8&&S.spk>120?"#ff6b57":"var(--acc)"})),
           refY:[{v:mp(m),c:"#ffc94d",sw:2.4},{v:mp(md),c:"#5fe08a",sw:2.4,dash:1}],
           title:"노랑: 평균 · 초록 점선: 중앙값"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y",flow:go2(1.8)})],L:[under(c,"초음파 수레"),above(plt,`평균 ${f1(m)} · 중앙값 ${f1(md)}cm`,{tone:S.spk>160?"sun":"ok"})]}; }},
      {n:"잡음 크기",k:"직접 해보기",h:"흔들림을 숫자로 재요",legend:SIM,
       b:`<p>값이 평균에서 퍼진 정도가 <b>표준편차</b>예요. 잡음과 횟수를 바꾸며 평균 오차를 봐요.</p>`,
       c:S=>{ const sig=SIGS[S.sidx], a=samp(sig,S.sn), sd=std(a), se=sig/Math.sqrt(S.sn);
         return ctl(picks("센서 잡음 (표준편차)","sidx",SIGS.map(v=>v+"cm"),S.sidx)+range("재는 횟수","sn",S.sn,1,25,1,S.sn+"번","1번","25번"))+`<p>표본 표준편차 <b>${f1(sd)}cm</b>, 평균 오차 ${sig}÷√${S.sn} = <b>±${f1(se)}cm</b>. ${S.sn>=16?"16번 이상이면 ¼ 이하로 줄어요.":"4배 늘리면 오차가 반이 돼요."}</p>`; },
       r:`서로 독립인 잡음은 N번 평균 내면 오차가 √N분의 1로 줄어요.`,
       hud:S=>{ const sig=SIGS[S.sidx], a=samp(sig,S.sn); return [["표준편차",f1(std(a))+"cm",0],["평균 오차","±"+f1(sig/Math.sqrt(S.sn))+"cm",1]]; },
       scene:S=>{ const sig=SIGS[S.sidx], a=samp(sig,S.sn), m=mean(a), se=sig/Math.sqrt(S.sn), mv=v=>(v-75)/50;
         const c=part("robot2Cart","cart",-225,75,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",55,-75,{w:320,h:165,
           bands:[[mv(100-sig),mv(100+sig),"rgba(124,196,255,.16)"],[mv(100-se),mv(100+se),"rgba(95,224,138,.28)"]],
           refY:[{v:mv(100),c:"rgba(255,255,255,.5)",dash:1},{v:mv(m),c:"#5fe08a",sw:2.2}],
           dots:a.map((v,i)=>[S.sn===1?.5:i/(S.sn-1),mv(v),Math.abs(v-100)>sig?"#ffc94d":"#7cc4ff",3.5]),
           title:"파란 띠: 센서 폭 · 초록 띠: 평균 오차"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,`센서 ±${sig}cm`),above(plt,`평균 ${f1(m)}cm (±${f1(se)})`,{tone:"ok"})]}; }},
      {n:"무게 섞기",k:"직접 해보기",h:"더 정확한 쪽에 무게를 실어요",legend:SIM,
       b:`<p>초음파(오차 ±6cm)와 레이저(오차 ±2cm)가 같은 벽을 재요. <b>가중 평균</b> 비율을 조절해 합친 오차가 가장 작아지는 곳을 찾아 봐요.</p>`,
       c:S=>{ const w=S.w1/100, s=wStd(w,6,2), best=optW(6,2), bs=wStd(best,6,2);
         return ctl(range("초음파 비중","w1",S.w1,0,100,5,`초음파 ${S.w1}% · 레이저 ${100-S.w1}%`,"레이저만","초음파만"))+`<p>합친 오차는 <b>±${f1(s)}cm</b>예요. ${Math.abs(S.w1-10)<=5?`가장 정확한 <b>±${f1(bs)}cm</b>! 레이저 혼자(±2cm)보다도 더 정확해요.`:`레이저가 3배 정확하니 제곱비인 <b>10% : 90%</b> 근처가 가장 좋아요.`}</p>`; },
       r:`오차 제곱의 역수로 무게를 나누면 흔들림이 최소가 돼요. 이 장 마지막 칼만 필터의 핵심 아이디어예요.`,
       hud:S=>[["합친 오차","±"+f1(wStd(S.w1/100,6,2))+"cm",1],["최적 비중","10% : 90%",0]],
       scene:S=>{ const w=S.w1/100, s=wStd(w,6,2), u=part("robot2Sensor","us",-250,-40,{kind:"ultra"}), l=part("robot2Sensor","ld",-250,115,{kind:"lidar"});
         const plt=part("robot2Plot","plt",85,-30,{w:300,h:160,
           curves:[{pts:seq(21,i=>[i/20,wStd(i/20,6,2)/6.5]),c:"#7cc4ff",sw:2.4}],
           refY:[{v:2/6.5,c:"rgba(255,201,77,.65)",dash:1}],
           mark:[w,s/6.5,s<2?"#5fe08a":"#ffc94d"],
           title:"비중에 따른 합친 오차 (낮을수록 정확)"});
         return {B:[u,l,plt],W:[{...link(u,plt,{at:-130}),flow:S.w1?go2(2.2-w,"sun",1):null},{...link(l,plt,{at:-130}),flow:S.w1<100?go2(1.2+w,"green",2):null}],L:[above(u,"초음파 ±6cm",{tone:"mute"}),under(l,"레이저 ±2cm",{tone:"ok"}),above(plt,`합친 오차 ±${f1(s)}cm`,{tone:s<2?"ok":"sun"})]}; }}
    ]
  });
}

/* ═════════ 레슨 2: ENCODER ("얼마나 돌았나") ═════════ */
const ENCODER=(()=>{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v));
  const SLOTS=[8,16,36,100,360], PPRS=[10,20,60], SLIPS=[0,2,5,10], TGT=47;
  // 직교 사각파 (A, B 위상차 90도)
  const sq=(u,dir,ch)=>{ const cyc=(dir?-1:1)*u*3+(ch?.25:0); return ((cyc%1)+1)%1<.5?1:0; };
  const wave=(dir,ch,base,amp)=>seq(61,i=>{ const u=i/60; return [u,base+sq(u,dir,ch)*amp]; });
  // 느린 속도 측정 모의실험 (20프레임, dt=0.05s, PPR=20)
  const slowSim=memo((rpm,mode)=>{ const dt=.05, ppr=20, rate=rpm/60*ppr; let acc=0;
    return seq(20,i=>{ if(mode===1) return rpm+(i%2?.15:-.15); const prev=Math.floor(acc); acc+=rate*dt; const dk=Math.floor(acc)-prev; return dk/(ppr*dt)*60; }); });
  return {id:"encoder",title:"얼마나 돌았나",sub:"바퀴에 붙은 원판의 칸을 세어 각도, 방향, 속도를 알아내요.",legend:SIM,key:"엔코더 펄스 해상도 직교 신호 속도 홈 스위치 누적 오차",
    init:()=>({step:0,spin:0,si:1,dir:0,ph:0,rpm:60,pi:1,srpm:12,smode:0,homed:0,etype:0,dist:10,sli:2}),
    enter:S=>{ S.spin=0; S.homed=0; },
    acts:{
      spin:(S,dt)=>{ S.spin=(S.spin+dt*2.2)%(Math.PI*2); },
      stepAB:S=>{ S.ph=(S.ph+1)%12; },
      home:S=>{ S.homed=S.homed?0:1; }
    },
    goals:[["구멍 원판으로 회전 세기",0],["칸 수와 각도 해상도",1],["두 줄 신호로 방향 구분",2],["칸 세기로 속도 구하기",3],["느릴 때의 측정 한계",4],["홈 잡기와 쌓이는 오차",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const cnt=Math.floor(S.spin/(Math.PI*2)*12); return [["지나간 칸",cnt+"칸",1],["빛 센서",cnt%2?"켜짐":"막힘",0]]; }
      if(s===1){ const n=SLOTS[S.si], step=360/n, meas=Math.floor(TGT/step)*step; return [["한 칸 각도",f1(step)+"도",1],["잰 각도",f1(meas)+"도 (진짜 47도)",1]]; }
      if(s===2) return [["도는 방향",S.dir?"뒤로 (B 먼저)":"앞으로 (A 먼저)",1],["신호 상태",`A=${sq(S.ph/12,S.dir,0)} · B=${sq(S.ph/12,S.dir,1)}`,0]];
      if(s===3){ const ppr=PPRS[S.pi], tk=Math.round(S.rpm/60*ppr*.1), er=tk/(ppr*.1)*60; return [["0.1초 칸 수",tk+"칸",1],["계산 속도",`${f0(er)} RPM`,1]]; }
      if(s===4){ const arr=slowSim(S.srpm,S.smode), mx=Math.max(...arr), mn=Math.min(...arr); return [["진짜 속도",S.srpm+" RPM",0],["잰 값 흔들림",`${f0(mn)}~${f0(mx)} RPM`,1]]; }
      if(s===5) return [["현재 자리",S.etype?"42cm (기억함)":S.homed?"0cm (홈 완료)":"? (모름)",1]];
      const slip=SLIPS[S.sli]/100, err=S.dist*100*slip;
      return [["센 거리",S.dist+"m",0],["쌓인 오차",f0(err)+"cm",1]];
    },
    steps:[
      {n:"구멍 원판",k:"개념",h:"빛이 깜박이는 횟수를 세요",
       b:`<p>자전거 바퀴살에 붙인 딱지가 돌 때마다 딸깍거리는 것과 같아요. <b>엔코더</b>는 구멍 뚫린 원판에 빛을 비춰, 지나간 칸 수를 세어 회전량을 알아요.</p>`,
       c:()=>ctl(playBtn("spin","바퀴 돌려 보기",16))+`<p>원판이 돌 때마다 빛이 통과했다 막혔다 하며 네모난 신호(펄스)를 만들어요.</p>`,
       r:`빛 대신 작은 자석과 자기 센서를 쓰는 자기식 엔코더는 먼지나 기름에 강해서 공장에서 많이 써요.`,
       scene:S=>{ const cnt=Math.floor(S.spin/(Math.PI*2)*12), lit=cnt%2;
         const sen=part("robot2Sensor","enc",-210,50,{kind:"encoder",slots:12,ang:S.spin,litA:lit});
         const c=part("robot2Cart","cart",-210,-100,{sensor:"enc",ang:S.spin});
         const plt=part("robot2Plot","plt",100,-20,{w:300,h:150,
           curves:[{pts:wave(0,0,.22,.56),c:"#5fe08a",sw:2.4}],
           refX:[{u:(S.spin/(Math.PI*2))%1,c:"#ffc94d",sw:2}],
           title:"빛 센서 신호 (켜짐 / 막힘)"});
         return {B:[c,sen,plt],W:[link(c,sen),{...link(sen,plt),flow:go2(1.4,"sun",2)}],L:[under(sen,"구멍 원판"),above(c,"엔코더 바퀴",{tone:"mute"}),above(plt,lit?"빛 통과 (1)":"빛 막힘 (0)",{tone:lit?"ok":"mute"})]}; }},
      {n:"해상도",k:"직접 해보기",h:"한 바퀴에 몇 칸으로 나눌까요?",
       b:`<p>바퀴가 <b>47도</b> 돌았어요. 원판 구멍이 적으면 한 칸 사이의 움직임은 보이지 않아요. 구멍 수를 늘리며 <b>해상도</b>를 확인해 봐요.</p>`,
       c:S=>{ const n=SLOTS[S.si], st=360/n, meas=Math.floor(TGT/st)*st, err=TGT-meas;
         return ctl(picks("한 바퀴 구멍 수","si",SLOTS.map(v=>v+"칸"),S.si))+`<p>한 칸이 <b>${f1(st)}도</b>라 47도는 ${f1(meas)}도로 읽혀요(오차 ${f1(err)}도). ${n>=100?"칸이 촘촘해서 거의 정확히 읽어요.":"칸이 적어서 눈금 사이를 놓쳐요."}</p>`; },
       r:`실제 로봇 팔의 엔코더는 한 바퀴에 수천 칸 이상을 나눠 0.1도보다 정밀하게 읽어요.`,
       scene:S=>{ const n=SLOTS[S.si], st=360/n, meas=Math.floor(TGT/st)*st;
         const sen=part("robot2Sensor","enc",-210,55,{kind:"encoder",slots:Math.min(24,n),ang:TGT*Math.PI/180,litA:1});
         const plt=part("robot2Plot","plt",80,-40,{w:310,h:160,
           curves:[
             {pts:seq(61,i=>[i/60,i/60]),c:"rgba(255,255,255,.45)",dash:1,sw:1.6},
             {pts:seq(61,i=>{ const deg=i*6, qd=Math.floor(deg/st)*st; return [i/60,qd/360]; }),c:"#7cc4ff",sw:2.4}
           ],
           mark:[TGT/360,meas/360,"#ffc94d"],
           title:`계단 크기: 한 칸 ${f1(st)}도`});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,`${n}칸 원판`),above(plt,`47도 → ${f1(meas)}도로 읽힘`,{tone:TGT-meas>5?"bad":"ok"})]}; }},
      {n:"방향 알기",k:"직접 해보기",h:"두 줄 신호로 앞뒤를 구분해요",
       b:`<p>빛 센서가 하나면 앞으로 도는지 뒤로 도는지 몰라요. 센서 B를 <b>반 칸 어긋나게</b> 두면 먼저 켜지는 쪽으로 방향을 알아요.</p>`,
       c:S=>{ const a=sq(S.ph/12,S.dir,0), b=sq(S.ph/12,S.dir,1);
         return ctl(picks("도는 방향","dir",["앞으로 (시계)","뒤로 (반시계)"],S.dir)+GAP+act("stepAB","조금 더 돌리기"))+`<p>${S.dir?"뒤로 돌면 <b>B가 먼저</b> 올라가고 A가 뒤따라요.":"앞으로 돌면 <b>A가 먼저</b> 올라가고 B가 뒤따라요."} 지금 A=${a}, B=${b}.</p>`; },
       r:`이 두 줄을 직교(A·B) 신호라고 해요. A와 B가 바뀌는 모서리를 모두 세면 해상도도 4배가 돼요.`,
       scene:S=>{ const u=S.ph/12, a=sq(u,S.dir,0), b=sq(u,S.dir,1);
         const sen=part("robot2Sensor","enc",-215,50,{kind:"encoder",slots:12,ang:(S.dir?-1:1)*u*Math.PI*2,litA:a,litB:b});
         const plt=part("robot2Plot","plt",80,-40,{w:315,h:160,
           curves:[{pts:wave(S.dir,0,.58,.28),c:"#5fe08a",sw:2.4},{pts:wave(S.dir,1,.14,.28),c:"#ffc94d",sw:2.4}],
           refX:[{u,c:"#ff6b57",sw:2.2}],
           title:"위(초록): A 신호 · 아래(노랑): B 신호"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"A·B 두 센서"),above(plt,S.dir?"B가 앞서감 (뒤로)":"A가 앞서감 (앞으로)",{tone:"sun"})]}; }},
      {n:"속도 계산",k:"직접 해보기",h:"일정 시간 동안 센 칸으로 속도를 구해요",
       b:`<p><b>0.1초</b> 동안 지나간 칸 수를 세면 바퀴 속도를 계산할 수 있어요. 지름 10cm 바퀴는 한 바퀴에 약 31.4cm를 가요.</p>`,
       c:S=>{ const ppr=PPRS[S.pi], tk=Math.round(S.rpm/60*ppr*.1), est=tk/(ppr*.1)*60, spd=est/60*Math.PI*10;
         return ctl(range("진짜 속도","rpm",S.rpm,0,180,10,S.rpm+" RPM","멈춤","빠름")+picks("원판 칸 수","pi",PPRS.map(v=>v+"칸"),S.pi))+`<p>0.1초에 <b>${tk}칸</b> → 계산 속도 <b>${f0(est)} RPM</b>(초속 ${f1(spd)}cm). ${S.rpm>0&&tk===0?"너무 느려서 0칸으로 읽혔어요!":Math.abs(est-S.rpm)>5?"칸 수가 적어 반올림 오차가 생겼어요.":"진짜 속도와 잘 맞아요."}</p>`; },
       scene:S=>{ const ppr=PPRS[S.pi], tk=Math.round(S.rpm/60*ppr*.1);
         const c=part("robot2Cart","cart",-215,65,{sensor:"enc",ang:S.rpm*.08});
         const plt=part("robot2Plot","plt",75,-45,{w:315,h:160,
           bars:seq(Math.min(18,tk),i=>({u:(i+.5)/Math.max(1,Math.min(18,tk)),v:.7,bw:.032,c:"#5fe08a"})),
           title:`0.1초 동안 들어온 신호: ${tk}칸`});
         return {B:[plt,c],W:[{...link(c,plt,{turn:"y"}),flow:S.rpm?go2(Math.max(.5,2.4-S.rpm/90),"green",2):null}],L:[under(c,`${S.rpm} RPM 바퀴`),above(plt,`${tk}칸 → ${f0(tk/(ppr*.1)*60)} RPM`,{tone:"sun"})]}; }},
      {n:"느릴 때",k:"직접 해보기",h:"너무 느리면 칸이 안 잡혀요",
       b:`<p>20칸 원판으로 <b>0.05초</b>마다 칸을 세면, 느리게 굴러갈 때 0칸과 1칸 사이를 뚝뚝 뛰어요. 이럴 땐 <b>한 칸 걸린 시간</b>을 재요.</p>`,
       c:S=>{ const arr=slowSim(S.srpm,S.smode), hi=Math.max(...arr);
         return ctl(range("진짜 속도","srpm",S.srpm,3,60,3,S.srpm+" RPM","아주 느림","보통")+picks("재는 방법","smode",["0.05초 칸 세기","한 칸 시간 재기"],S.smode))+`<p>${S.smode?`칸과 칸 사이 시간을 재면 ${S.srpm} RPM에서도 <b>매끈하게</b> 읽혀요.`:`한 칸이 60 RPM 단위라 0과 ${f0(hi)} 사이를 크게 흔들려요.`}</p>`; },
       r:`실제 로봇은 빠를 때는 칸 수를 세고, 느릴 때는 칸 사이 시간을 재는 두 방법을 섞어 써요.`,
       scene:S=>{ const arr=slowSim(S.srpm,S.smode), sc=v=>v/75;
         const sen=part("robot2Sensor","enc",-215,55,{kind:"encoder",slots:20,ang:S.srpm*.1,litA:1});
         const plt=part("robot2Plot","plt",80,-40,{w:315,h:160,
           refY:[{v:sc(S.srpm),c:"rgba(255,255,255,.5)",dash:1}],
           curves:[{pts:arr.map((v,i)=>[i/19,sc(v)]),c:S.smode?"#5fe08a":"#ff6b57",sw:2.5}],
           title:"점선: 진짜 속도 · 색선: 잰 속도"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"20칸 원판"),above(plt,S.smode?"매끈한 속도 측정":"0과 60을 오락가락",{tone:S.smode?"ok":"bad"})]}; }},
      {n:"홈 잡기",k:"직접 해보기",h:"전원을 켜면 처음 자리를 몰라요",
       b:`<p>칸만 세는 <b>증분 엔코더</b>는 전원을 끄면 위치를 잊어버려요. 그래서 켤 때마다 끝 <b>홈 스위치</b>에 닿아 0점을 잡아요.</p>`,
       c:S=>ctl(picks("엔코더 종류","etype",["증분 (칸만 셈)","절대 (자리마다 무늬)"],S.etype)+GAP+(S.etype?"":act("home",S.homed?"전원 다시 켜기":"홈 스위치로 이동")))+`<p>${S.etype?"<b>절대 엔코더</b>는 각도마다 고유한 무늬가 있어 켜자마자 42cm임을 알아요. 대신 비싸요.":S.homed?"끝 스위치에 닿는 순간을 <b>0cm</b>로 정했어요. 이제부터 정확히 셀 수 있어요.":"지금은 몇 cm에 서 있는지 몰라요. 홈 스위치까지 움직여 보세요."}</p>`,
       r:`3D 프린터나 로봇 팔을 켤 때 천천히 구석으로 가서 톡 치는 동작이 바로 홈 잡기예요.`,
       scene:S=>{ const x=S.etype?70:S.homed?-115:70;
         const sw=part("breaker","sw",-215,40,{open:S.homed&&!S.etype?0:2,w:60,d:36,h:76});
         const c=part("robot2Cart","cart",x,40,{sensor:"enc",st:S.etype||S.homed?"ok":"busy"});
         const plt=part("robot2Plot","plt",30,-115,{w:270,h:115,
           refX:[{u:.12,c:"#5fe08a",sw:2}],
           mark:[S.homed&&!S.etype?.12:.65,.5,S.etype||S.homed?"#5fe08a":"#ffc94d"],
           title:S.etype?"절대 눈금: 42cm 바로 인식":S.homed?"홈 스위치 접촉 → 0cm 기준!":"전원 켜짐: 현재 위치 ?"});
         return {B:[plt,sw,c],W:[link(sw,c,{tone:S.homed&&!S.etype?"acc":"road"})],L:[under(sw,"홈 스위치"),under(c,S.etype?"42cm":S.homed?"0cm (기준 완료)":"위치 ?",{tone:S.etype||S.homed?"ok":"sun"})]}; }},
      {n:"쌓이는 오차",k:"직접 해보기",h:"바퀴가 조금만 미끄러져도 어긋나요",
       b:`<p>엔코더는 바퀴가 돈 만큼만 세요. 바닥이 미끄럽거나 바퀴가 닳아 작아지면, 갈수록 <b>진짜 자리와 점점 벌어져요.</b></p>`,
       c:S=>{ const slip=SLIPS[S.sli]/100, real=S.dist*(1-slip), err=S.dist*100*slip;
         return ctl(range("엔코더가 센 거리","dist",S.dist,1,20,1,S.dist+"m","1m","20m")+picks("바퀴 미끄러짐","sli",SLIPS.map(v=>v+"%"),S.sli))+`<p>진짜 간 거리는 <b>${f1(real)}m</b>, 어긋난 거리는 <b>${f0(err)}cm</b>예요. ${err>=50?"50cm 넘게 벌어졌어요. 다른 센서로 가끔 고쳐 줘야 해요.":err===0?"미끄러짐이 없으면 정확해요.":"거리가 길어질수록 작은 오차가 그대로 쌓여요."}</p>`; },
       r:`바퀴로 위치를 쌓는 법과 고치는 법은 4장 ‘내가 얼마나 갔나’에서 이어서 다뤄요.`,
       scene:S=>{ const slip=SLIPS[S.sli]/100, gx=-180+S.dist*16, rx=-180+S.dist*(1-slip)*16;
         const c=part("robot2Cart","cart",rx,75,{sensor:"enc",m:slip?"acc":"green"});
         const plt=part("robot2Plot","plt",35,-90,{w:320,h:150,
           curves:[
             {pts:seq(21,i=>[i/20,i/20]),c:"rgba(255,255,255,.45)",dash:1,sw:1.6},
             {pts:seq(21,i=>[i/20,i/20*(1-slip)]),c:slip?"#ff6b57":"#5fe08a",sw:2.5}
           ],
           mark:[S.dist/20,S.dist/20*(1-slip),"#ffc94d"],
           title:"점선: 센 거리 · 색선: 진짜 거리"});
         return {B:[plt,c],W:slip?[{p:[[rx+48,75,18],[gx+48,75,18]],tone:"bad",arrow:1,over:1}]:[],L:[under(c,`진짜 ${f1(S.dist*(1-slip))}m`),above(plt,`오차 ${f0(S.dist*100*slip)}cm`,{tone:slip?"bad":"ok"})],V:[[-220,90,0],[220,90,0]]}; }}
    ]};
})();

/* ═════════ 레슨 3: DISTANCE ("거리를 재는 눈") ═════════ */
const DISTANCE=(()=>{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)), RAD=Math.PI/180;
  const spd=t=>331.3+.6*t;
  // 라이다 방(반지름 200cm 사각 방 + 앞 오른쪽 기둥) 레이캐스트
  const rayHit=deg=>{
    const a=deg*RAD, dx=Math.cos(a), dy=Math.sin(a);
    let best=200;
    if(Math.abs(dx)>1e-4) best=Math.min(best,dx>0?180/dx:-150/dx);
    if(Math.abs(dy)>1e-4) best=Math.min(best,dy>0?140/dy:-140/dy);
    // 기둥 중심 (75, 55), 반지름 28
    const ox=75, oy=55, proj=ox*dx+oy*dy;
    if(proj>0){ const d2=ox*ox+oy*oy-proj*proj; if(d2<28*28){ const t=proj-Math.sqrt(28*28-d2); if(t>10) best=Math.min(best,t); } }
    return Math.round(best);
  };
  const ALL_SCAN=seq(24,i=>{ const a=i*15, r=rayHit(a); return {a,r,x:r*Math.cos(a*RAD),y:r*Math.sin(a*RAD)}; });
  // 재질별 [초음파, 적외선, 라이다] 측정 결과 (진짜 120cm)
  const MATS=["흰 벽","투명 유리","무광 검은 상자","푹신한 커튼"], SENS=["초음파","적외선","라이다"];
  const MAT_RES=[
    [[120,"잘 반사돼요",1],[120,"잘 반사돼요",1],[120,"정확히 읽어요",1]],
    [[120,"소리는 유리에 튕겨요",1],[280,"빛이 유리를 통과해요",0],[280,"레이저가 통과해 뒤 벽을 봐요",0]],
    [[120,"색과 상관없이 읽어요",1],[220,"빛을 흡수해 멀다고 착각해요",0],[190,"반사 빛이 아주 약해져요",0]],
    [[260,"천이 소리를 삼켜 놓쳐요",0],[125,"빛은 천에서 돌아와요",1],[120,"레이저는 천도 잘 봐요",1]]
  ];
  const PICK_SC=[
    ["유리문이 많은 로비",0,"유리는 빛이 통과해서 <b>초음파</b>가 유리문을 안전하게 감지해요."],
    ["실내 360도 지도 만들기",2,"가늘고 빠른 <b>라이다</b>가 사방을 촘촘한 점으로 찍어요."],
    ["20cm 앞 종이컵 싸게 감지",1,"가까운 거리에서 가볍고 저렴한 <b>적외선</b>이 딱 알맞아요."]
  ];
  return {id:"distance",title:"거리를 재는 눈",sub:"소리, 적외선, 레이저로 벽과 장애물까지의 거리를 재요.",legend:SIM,key:"초음파 적외선 삼각측량 라이다 LiDAR 포인트 클라우드 유리 반사",
    init:()=>({step:0,ud:120,temp:20,ird:30,lang:30,mi:1,si:2,th:30,rd:120,psc:0,psn:0,combo:2}),
    enter:S=>{ S.lang=30; },
    acts:{ scan:S=>{ S.lang=(S.lang+15)%360; } },
    goals:[["초음파 왕복과 온도 영향",0],["적외선 빛 각도 계산",1],["라이다 360도 스캔",2],["유리·검은 물체의 함정",3],["각도·거리를 좌표로 바꾸기",4],["센서 고르고 합쳐 쓰기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=spd(S.temp), t=2*(S.ud/100)/v*1000; return [["음속",f1(v)+"m/s",0],["왕복 시간",t.toFixed(2)+"ms",1]]; }
      if(s===1){ const x=30/S.ird; return [["물체 거리",S.ird+"cm",0],["빛이 맺힌 자리",x.toFixed(2)+"mm",1]]; }
      if(s===2) return [["스캔 각도",S.lang+"도",0],["잰 거리",rayHit(S.lang)+"cm",1]];
      if(s===3){ const [v,,ok]=MAT_RES[S.mi][S.si]; return [["진짜 거리","120cm",0],["센서가 잰 값",v+"cm",ok?0:1]]; }
      if(s===4){ const x=S.rd*Math.cos(S.th*RAD), y=S.rd*Math.sin(S.th*RAD); return [["앞쪽 x",f0(x)+"cm",1],["옆쪽 y",f0(y)+"cm",1]]; }
      if(s===5) return [["선택",SENS[S.psn],0],["어울림",S.psn===PICK_SC[S.psc][1]?"딱 맞아요":"아쉬워요",1]];
      return [["유리문",S.combo===0?"놓침":"감지",S.combo===0?1:0],["가는 의자 다리",S.combo===1?"흐림":"정확",S.combo===1?1:0]];
    },
    steps:[
      {n:"초음파 왕복",k:"직접 해보기",h:"메아리 시간으로 거리를 재요",
       b:`<p><b>초음파 센서</b>는 메아리가 돌아오는 시간을 재요. 공기가 따뜻할수록 음속이 빨라져요.</p>`,
       c:S=>{ const v=spd(S.temp), t=2*(S.ud/100)/v*1000, est343=t/1000*343/2*100;
         return ctl(range("벽까지 거리","ud",S.ud,20,300,10,S.ud+"cm","20cm","300cm")+range("공기 온도","temp",S.temp,0,40,5,S.temp+"°C","추운 날","더운 날"))+`<p>음속 ${f1(v)}m/s, 왕복 <b>${t.toFixed(2)}ms</b>. 20°C 식으로는 ${f1(est343)}cm(${f1(Math.abs(est343-S.ud))}cm 오차).</p>`; },
       r:`초음파는 넓게 퍼져서 가는 물체보다 넓은 벽에 유리해요.`,
       scene:S=>{ const v=spd(S.temp), t=2*(S.ud/100)/v*1000, wx=-100+S.ud*.95;
         const c=part("robot2Cart","cart",-230,75,{sensor:"ultra"});
         const w={id:"wall",x:wx,y:20,z:0,w:20,d:110,h:90,tone:"dark"};
         const plt=part("robot2Plot","plt",30,-105,{w:300,h:135,
           bars:[{u:.08,v:.8,bw:.04,c:"#ffc94d"},{u:Math.min(.92,.08+t/20),v:.65,bw:.04,c:"#5fe08a"}],
           title:`발사(노랑) → 메아리(초록): ${t.toFixed(2)}ms`});
         return {B:[plt,c,w],W:[{p:[[-180,75,30],[wx,75,30]],tone:"sun",flow:go2(1.2+S.ud/180,"sun",2)}],L:[under(c,"초음파 수레"),above(w,`${S.ud}cm 앞 벽`,{tone:"mute"}),above(plt,`음속 ${f1(v)}m/s`,{tone:"ok"})],V:[[-230,120,0],[210,120,0]]}; }},
      {n:"적외선 각도",k:"직접 해보기",h:"빛이 돌아오는 각도로 거리를 알아요",
       b:`<p><b>적외선 삼각측량</b> 센서는 빛을 쏘고 반사된 점이 눈의 어느 칸에 맺히는지 봐요. 가까울수록 각도가 커져 옆으로 크게 밀려요.</p>`,
       c:S=>{ const x=30/S.ird, dx=30/S.ird-30/(S.ird+5);
         return ctl(range("물체 거리","ird",S.ird,10,80,5,S.ird+"cm","10cm","80cm"))+`<p>빛이 맺힌 자리 <b>${x.toFixed(2)}mm</b>. 5cm 멀어질 때 이동 폭이 ${dx.toFixed(2)}mm라 ${S.ird<30?"가까울수록 눈금이 넉넉해 정확해요.":"멀어질수록 변화가 작아 구분하기 어려워요."}</p>`; },
       r:`거리의 역수(1/d)로 변하기 때문에 보통 10~80cm처럼 정해진 구간 안에서만 써요.`,
       scene:S=>{ const x=30/S.ird, wx=-60+S.ird*2.2;
         const sen=part("robot2Sensor","ir",-215,70,{kind:"ir"});
         const obj={id:"obj",x:wx,y:35,z:0,w:18,d:70,h:76,tone:"sun"};
         const plt=part("robot2Plot","plt",50,-105,{w:300,h:140,
           curves:[{pts:seq(29,i=>{ const d=10+i*2.5; return [(d-10)/70,(30/d)/3.2]; }),c:"#ffc94d",sw:2.5}],
           mark:[(S.ird-10)/70,x/3.2,"#5fe08a"],
           title:"거리별 빛 위치 (가까울수록 가파름)"});
         return {B:[plt,sen,obj],W:[{p:[[-170,55,40],[wx,70,40]],tone:"bad",over:1},{p:[[wx,70,40],[-170,86,40]],tone:"sun",over:1}],L:[under(sen,"적외선 센서"),above(obj,`${S.ird}cm`,{tone:"sun"}),above(plt,`맺힌 자리 ${x.toFixed(2)}mm`,{tone:"ok"})],V:[[-220,100,0],[180,100,0]]}; }},
      {n:"레이저 회전",k:"직접 해보기",h:"빙글빙글 돌며 사방을 점으로 찍어요",
       b:`<p><b>라이다(LiDAR)</b>는 레이저를 쏘며 360도 돌아가요. 빛이 다녀온 시간으로 방향마다 거리를 재서 방 모양을 점으로 그려요.</p>`,
       c:S=>{ const r=rayHit(S.lang);
         return ctl(range("회전 각도","lang",S.lang,0,345,15,S.lang+"도","0도","345도")+GAP+playBtn("scan","빙글빙글 스캔",140))+`<p>${S.lang}도 방향의 장애물까지 <b>${r}cm</b>예요. 빛이 1m 다녀오는 시간은 약 6.7나노초로 눈 깜짝할 새예요.</p>`; },
       r:`로봇 청소기 위에 볼록 솟은 둥근 탑이 바로 회전 라이다예요.`,
       scene:S=>{ const a=S.lang*RAD, r=rayHit(S.lang), hx=r*Math.cos(a), hy=r*Math.sin(a);
         const sen=part("robot2Sensor","ld",-210,65,{kind:"lidar",ang:a});
         const dots=ALL_SCAN.map(p=>[(p.x+190)/380,(p.y+150)/300,p.a===S.lang?"#ff6b57":"#5fe08a",p.a===S.lang?5:3.2]);
         const plt=part("robot2Plot","plt",80,-35,{w:315,h:165,
           curves:[{pts:[[190/380,150/300],[(hx+190)/380,(hy+150)/300]],c:"#ff6b57",sw:2}],
           dots:[...dots,[190/380,150/300,"#7cc4ff",4.5]],
           title:"위에서 본 스캔 점들 (파랑: 로봇)"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"회전 라이다"),above(plt,`${S.lang}도 · ${r}cm`,{tone:"sun"})]}; }},
      {n:"안 보이는 것",k:"직접 해보기",h:"유리와 검은 물체는 센서를 속여요",
       b:`<p>진짜 벽은 <b>120cm</b> 앞에 있어요. 하지만 물체의 재질에 따라 빛이 통과하거나 소리가 흡수돼 엉뚱한 거리가 나올 수 있어요.</p>`,
       c:S=>{ const [v,msg,ok]=MAT_RES[S.mi][S.si];
         return ctl(picks("앞에 놓인 물체","mi",MATS,S.mi)+picks("사용할 센서","si",SENS,S.si))+`<p>센서가 잰 거리: <b>${v}cm</b> (${ok?"정확해요":"오류!"}). ${msg}.</p>`; },
       r:`햇빛이 강한 야외에서는 적외선 센서가 햇빛에 묻혀 오작동하기도 해요.`,
       scene:S=>{ const [v,,ok]=MAT_RES[S.mi][S.si], kind=["ultra","ir","lidar"][S.si];
         const sen=part("robot2Sensor","sn",-230,55,{kind,st:ok?"ok":"bad"});
         const tones=["","ghost thin","dark","sun"], obj={id:"mat",x:-10,y:15,z:0,w:24,d:90,h:84,tone:tones[S.mi]};
         const plt=part("robot2Plot","plt",155,-80,{w:220,h:145,
           bars:[{u:.32,v:120/300,bw:.18,c:"#7cc4ff"},{u:.68,v:v/300,bw:.18,c:ok?"#5fe08a":"#ff6b57"}],
           title:"파랑: 진짜 · 색: 잰 값"});
         return {B:[plt,sen,obj],W:[{p:[[-185,55,44],[ok?-10:120,55,44]],tone:ok?"acc":"bad",over:1,arrow:1}],L:[under(sen,SENS[S.si]),under(obj,MATS[S.mi],{tone:ok?"mute":"bad"}),above(plt,`${v}cm`,{tone:ok?"ok":"bad"})]}; }},
      {n:"지도 점",k:"직접 해보기",h:"각도와 거리를 (x, y) 점으로 바꿔요",
       b:`<p>센서는 <b>각도(θ)와 거리(r)</b>를 줘요. 지도에 찍으려면 가로 <b>x = r×cos θ</b>, 세로 <b>y = r×sin θ</b>로 바꿔요.</p>`,
       c:S=>{ const x=S.rd*Math.cos(S.th*RAD), y=S.rd*Math.sin(S.th*RAD);
         return ctl(range("각도 θ","th",S.th,-90,90,15,S.th+"도","오른쪽 -90도","왼쪽 +90도")+range("거리 r","rd",S.rd,40,200,10,S.rd+"cm","40cm","200cm"))+`<p>x = ${S.rd}×cos(${S.th}°) = <b>${f0(x)}cm</b>, y = ${S.rd}×sin(${S.th}°) = <b>${f0(y)}cm</b></p>`; },
       r:`이렇게 모은 수많은 (x, y) 점의 무리를 포인트 클라우드(점구름)라고 불러요.`,
       scene:S=>{ const x=S.rd*Math.cos(S.th*RAD), y=S.rd*Math.sin(S.th*RAD);
         const u=.1+x/230*.82, v=.5+y/230*.44;
         const c=part("robot2Cart","cart",-225,65,{sensor:"lidar",ang:S.th*RAD});
         const plt=part("robot2Plot","plt",80,-35,{w:315,h:165,
           refX:[{u:.1,c:"rgba(255,255,255,.35)"}],refY:[{v:.5,c:"rgba(255,255,255,.35)"}],
           curves:[
             {pts:[[.1,.5],[u,v]],c:"#ffc94d",sw:2.4},
             {pts:[[u,.5],[u,v]],c:"#7cc4ff",dash:1,sw:1.6},
             {pts:[[.1,v],[u,v]],c:"#5fe08a",dash:1,sw:1.6}
           ],
           mark:[u,v,"#ff6b57"],
           title:`좌표: (${f0(x)}, ${f0(y)}) cm`});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"로봇 (0, 0)"),above(plt,`(${f0(x)}, ${f0(y)}) cm`,{tone:"sun"})]}; }},
      {n:"센서 고르기",k:"직접 해보기",h:"상황에 맞는 거리 센서를 골라요",legend:EX,
       b:`<p>모든 곳에 완벽한 센서는 없어요. 가격, 거리, 주변 물체를 보고 <b>상황에 맞는 눈</b>을 골라 보세요.</p>`,
       c:S=>{ const [,want,why]=PICK_SC[S.psc], ok=S.psn===want;
         return ctl(picks("어떤 상황인가요?","psc",PICK_SC.map(x=>x[0]),S.psc)+picks("센서 고르기","psn",SENS,S.psn))+`<p>${ok?"<b>좋은 선택이에요!</b> ":"아쉬워요. "}${why}</p>`; },
       scene:S=>{ const kind=["ultra","ir","lidar"][S.psn], ok=S.psn===PICK_SC[S.psc][1];
         const scores=[[65,45,95],[40,65,25],[95,95,20]][S.psn]; // 거리, 정밀도, 유리감지
         const sen=part("robot2Sensor","sn",-215,50,{kind,st:ok?"ok":"busy"});
         const plt=part("robot2Plot","plt",80,-35,{w:305,h:155,
           bars:[{u:.2,v:scores[0]/100,bw:.16,c:"#7cc4ff"},{u:.5,v:scores[1]/100,bw:.16,c:"#5fe08a"},{u:.8,v:scores[2]/100,bw:.16,c:"#ffc94d"}],
           title:"파랑: 먼 거리 · 초록: 정밀 · 노랑: 유리"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,SENS[S.psn]),above(plt,ok?"상황에 딱 맞아요":"다른 센서도 보세요",{tone:ok?"ok":"sun"})]}; }},
      {n:"여럿 모으기",k:"직접 해보기",h:"약점을 덮도록 센서를 같이 달아요",legend:EX,
       b:`<p>로봇 앞에 <b>투명 유리문</b>과 <b>가느다란 의자 다리</b>가 함께 있어요. 센서를 하나만 켤 때와 둘을 합칠 때를 비교해 봐요.</p>`,
       c:S=>ctl(picks("켜 둘 센서","combo",["라이다만","초음파만","라이다 + 초음파"],S.combo))+`<p>${["라이다는 의자 다리는 잘 찾지만 <b>유리문을 못 보고</b> 부딪혀요.","초음파는 유리문은 보지만, 가는 의자 다리는 <b>위치가 흐릿해요.</b>","둘을 합치면 유리문과 의자 다리를 <b>모두 안전하게</b> 피해요."][S.combo]}</p>`,
       r:`자율주행차와 배달 로봇도 라이다, 레이더, 초음파, 카메라를 겹쳐 달아 빈틈을 줄여요.`,
       scene:S=>{ const c=part("robot2Cart","cart",-235,60,{sensor:S.combo===1?"ultra":"lidar",st:S.combo===2?"ok":"busy"});
         const glass={id:"gl",x:-50,y:-15,z:0,w:14,d:80,h:84,tone:"ghost thin"}, leg={id:"lg",x:-50,y:105,z:0,w:16,d:16,h:76,tone:"dark"};
         const plt=part("robot2Plot","plt",145,-40,{w:235,h:150,
           dots:[
             ...(S.combo!==0?[[.35,.78,"#ffc94d",5],[.42,.72,"#ffc94d",5],[.49,.66,"#ffc94d",5]]:[]),
             ...(S.combo!==1?[[.68,.28,"#5fe08a",5]]:[[.68,.28,"rgba(255,201,77,.35)",10]])
           ],
           title:S.combo===2?"유리 + 다리 모두 감지!":S.combo===0?"유리문 누락!":"의자 다리 흐릿함"});
         return {B:[plt,c,glass,leg],W:[link(c,glass,{tone:S.combo===0?"cut":"acc"}),link(c,leg,{tone:S.combo===1?"mute":"acc"})],L:[under(c,"복합 센서 로봇"),above(glass,"유리문",{tone:S.combo===0?"bad":"ok"}),under(leg,"의자 다리"),above(plt,S.combo===2?"안전 지도 완성":"빈틈 있음",{tone:S.combo===2?"ok":"bad"})]}; }}
    ]};
})();

/* ═════════ 레슨 4: IMU ("기울기와 흔들림 느끼기") ═════════ */
const IMU=(()=>{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)), RAD=Math.PI/180;
  const gnz=(seed,n)=>{ const r=rng(seed); return seq(n,()=>Math.sqrt(-2*Math.log(Math.max(1e-6,1-r())))*Math.cos(2*Math.PI*r())); };
  const N1=gnz(41,100), N2=gnz(42,100), DT=.1;
  // 5단계: 0도에서 25도로 올라갔다 머무는 기울기
  const TRUE5=seq(100,i=>i<20?0:i<50?(i-20)/30*25:25);
  const GYRO5=seq(100,i=>((TRUE5[Math.min(99,i+1)]-TRUE5[i])/DT)+.55+1.4*N1[i]);
  const ACC5=seq(100,i=>TRUE5[i]+4.2*N2[i]);
  const fuse5=memo(al=>{ const a=al/100; let v=0; return seq(100,i=>{ v=a*(v+GYRO5[i]*DT)+(1-a)*ACC5[i]; return v; }); });
  const rmsErr=arr=>Math.sqrt(mean(arr.map((v,i)=>(v-TRUE5[i])**2)));
  return {id:"imu",title:"기울기와 흔들림 느끼기",sub:"가속도계와 자이로로 로봇이 얼마나 기울고 도는지 알아내요.",legend:SIM,key:"IMU 가속도계 자이로스코프 중력 기울기 적분 드리프트 상보 필터 지자기",
    init:()=>({step:0,st0:0,tilt:20,rate:30,gsec:2,bias:.6,dsec:30,alpha:92,afwd:3,rotax:2,mag:0}),
    goals:[["가속도계가 중력을 느끼는 법",0],["중력 비율로 기울기 계산",1],["자이로와 쌓이는 어긋남",3],["가속도계와 자이로 섞기",4],["급출발 흔들림과 수평 방향",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const v=[[0,1],[-.4,1],[.5,.87]][S.st0]; return [["앞뒤 힘 ax",v[0].toFixed(2)+"g",1],["위아래 힘 az",v[1].toFixed(2)+"g",0]]; }
      if(s===1){ const ax=Math.sin(S.tilt*RAD), az=Math.cos(S.tilt*RAD); return [["ax / az",`${ax.toFixed(2)} / ${az.toFixed(2)}g`,0],["계산 기울기",f0(Math.atan2(ax,az)/RAD)+"도",1]]; }
      if(s===2) return [["각속도",S.rate+"도/초",0],["돌아간 각도",f0(S.rate*S.gsec)+"도",1]];
      if(s===3) return [["진짜 각도","0도",0],["자이로 어긋남",f1(S.bias*S.dsec)+"도",1]];
      if(s===4) return [["자이로 비중",S.alpha+"%",0],["평균 오차",f1(rmsErr(fuse5(S.alpha)))+"도",1]];
      if(s===5){ const fake=Math.atan2(S.afwd,9.8)/RAD; return [["진짜 기울기","0도 (평지)",0],["가속도계 착각",f1(fake)+"도",1]]; }
      return [["중력 변화",S.rotax===2?"없음":"있음",1],["60초 뒤 방향 오차",S.rotax<2?"보정됨":S.mag?"±2도 이내":"30도 밀림",1]];
    },
    steps:[
      {n:"가속도계",k:"개념",h:"속이 출렁이는 용수철로 힘을 느껴요",
       b:`<p>급출발하는 버스에서 몸이 뒤로 쏠리는 것과 같아요. <b>가속도계</b>는 아주 작은 추의 쏠림을 재요. 가만히 있어도 아래로 당기는 <b>중력(1g)</b>을 늘 느껴요.</p>`,
       c:S=>ctl(picks("로봇의 움직임","st0",["가만히 서 있음","앞으로 급출발","30도 기울임"],S.st0))+`<p>${["가만히 있어도 바닥이 받치는 힘 <b>1.00g</b>가 위로 잡혀요.","앞으로 가속하면 추가 뒤로 쏠려 <b>ax = -0.40g</b>가 함께 잡혀요.","몸이 기울면 중력이 앞뒤(0.50g)와 위아래(0.87g)로 나뉘어 잡혀요."][S.st0]}</p>`,
       r:`스마트폰을 가로로 돌릴 때 화면이 따라 돌아가는 것도 가속도계가 중력 방향을 읽기 때문이에요.`,
       scene:S=>{ const v=[[0,1],[-.4,1],[.5,.87]][S.st0], tl=[0,0,30][S.st0];
         const c=part("robot2Cart","cart",-215,65,{sensor:"imu",tilt:tl});
         const plt=part("robot2Plot","plt",80,-35,{w:305,h:155,
           refX:[{u:.5,c:"rgba(255,255,255,.3)"}],refY:[{v:.2,c:"rgba(255,255,255,.3)"}],
           curves:[{pts:[[.5,.2],[.5+v[0]*.4,.2+v[1]*.65]],c:"#ffc94d",sw:3.2}],
           mark:[.5+v[0]*.4,.2+v[1]*.65,"#ff6b57"],
           title:`느끼는 힘: ax=${v[0].toFixed(2)}g, az=${v[1].toFixed(2)}g`});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"가속도계 수레"),above(plt,["중력 1g만","중력 + 쏠림","기운 중력"][S.st0],{tone:"sun"})]}; }},
      {n:"중력 기울기",k:"직접 해보기",h:"중력이 나뉘는 비율로 기울기를 계산해요",
       b:`<p>로봇이 가만히 기울어 있으면 중력이 <b>sin(각도)</b>와 <b>cos(각도)</b>로 나뉘어요. 두 값의 비율로 기울어진 각도를 거꾸로 계산해요.</p>`,
       c:S=>{ const ax=Math.sin(S.tilt*RAD), az=Math.cos(S.tilt*RAD), ang=Math.atan2(ax,az)/RAD;
         return ctl(range("기울기 각도","tilt",S.tilt,-60,60,5,S.tilt+"도","왼쪽 -60도","오른쪽 +60도"))+`<p>ax = <b>${ax.toFixed(2)}g</b>, az = <b>${az.toFixed(2)}g</b> → 각도 = atan2(ax, az) = <b>${f0(ang)}도</b></p>`; },
       scene:S=>{ const ax=Math.sin(S.tilt*RAD), az=Math.cos(S.tilt*RAD);
         const sen=part("robot2Sensor","imu",-215,60,{kind:"imu",tilt:S.tilt});
         const plt=part("robot2Plot","plt",80,-35,{w:305,h:155,
           bars:[{u:.32,v:(ax+1)/2,bw:.18,c:"#7cc4ff"},{u:.68,v:az,bw:.18,c:"#5fe08a"}],
           refY:[{v:.5,c:"rgba(255,255,255,.35)",dash:1}],
           title:`파랑 ax=${ax.toFixed(2)}g · 초록 az=${az.toFixed(2)}g`});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,`IMU 보드 (${S.tilt}도)`),above(plt,`계산 각도 ${S.tilt}도`,{tone:"ok"})]}; }},
      {n:"자이로",k:"직접 해보기",h:"얼마나 빨리 도는지를 재요",
       b:`<p><b>자이로스코프</b>는 각도가 아니라 <b>초당 몇 도 도는지(각속도)</b>를 재요. 각속도에 시간을 곱해 쌓으면 돌아간 각도가 돼요.</p>`,
       c:S=>{ const deg=S.rate*S.gsec;
         return ctl(range("도는 빠르기","rate",S.rate,-90,90,10,S.rate+"도/초","왼쪽","오른쪽")+range("지난 시간","gsec",S.gsec,0,3,.5,S.gsec.toFixed(1)+"초","0초","3초"))+`<p>${S.rate}도/초 × ${S.gsec.toFixed(1)}초 = <b>${f0(deg)}도</b> 돌아갔어요. ${S.rate===0?"안 돌면 각속도가 0이라 각도도 그대로예요.":"이 넓이를 계속 더하는 계산이 적분이에요."}</p>`; },
       scene:S=>{ const deg=S.rate*S.gsec, u=S.gsec/3, v=.5+S.rate/200;
         const sen=part("robot2Sensor","imu",-215,60,{kind:"imu",tilt:Math.max(-60,Math.min(60,deg/3))});
         const plt=part("robot2Plot","plt",80,-35,{w:305,h:155,
           refY:[{v:.5,c:"rgba(255,255,255,.4)",dash:1}],
           curves:[{pts:[[0,v],[u,v]],c:"#ffc94d",sw:3.2},{pts:[[0,.5],[u,.5+deg/540]],c:"#5fe08a",sw:2.6}],
           mark:[u,.5+deg/540,"#5fe08a"],
           title:"노랑: 각속도 · 초록: 쌓인 각도"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"자이로 센서"),above(plt,`돌아간 각도 ${f0(deg)}도`,{tone:"sun"})]}; }},
      {n:"쌓이는 어긋남",k:"직접 해보기",h:"작은 치우침을 계속 더하면 밀려나요",
       b:`<p>로봇이 <b>0도에 가만히</b> 있어도 자이로 값엔 아주 작은 치우침이 남아요. 그 값을 매 순간 더하면 시간이 갈수록 크게 어긋나요.</p>`,
       c:S=>{ const err=S.bias*S.dsec;
         return ctl(range("자이로 치우침","bias",S.bias,0,2,.2,S.bias.toFixed(1)+"도/초","없음","큼")+range("흐른 시간","dsec",S.dsec,5,60,5,S.dsec+"초","5초","60초"))+`<p>로봇은 똑바로인데 자이로는 <b>${f1(err)}도</b> 기울었다고 착각해요. ${err>=20?"1분도 안 돼 크게 밀렸어요. 이걸 <b>드리프트</b>라고 해요.":err===0?"치우침이 0이면 안 밀리지만 실제 센서는 0이 되기 어려워요.":"시간을 늘려 보면 오차가 직선으로 커져요."}</p>`; },
       r:`비행기나 잠수함용 비싼 자이로는 치우침이 아주 작지만, 결국 다른 센서로 바로잡아 줘요.`,
       scene:S=>{ const err=S.bias*S.dsec;
         const c=part("robot2Cart","cart",-220,65,{sensor:"imu",tilt:0});
         const plt=part("robot2Plot","plt",80,-35,{w:310,h:155,
           refY:[{v:.12,c:"rgba(255,255,255,.55)",dash:1}],
           curves:[{pts:seq(21,i=>[i/20,.12+Math.min(.85,S.bias*(i/20*60)/120)]),c:"#ff6b57",sw:2.6}],
           mark:[S.dsec/60,.12+Math.min(.85,err/120),"#ffc94d"],
           title:"점선: 진짜 0도 · 빨강: 자이로가 믿는 각"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"진짜: 0도 (평평)"),above(plt,`자이로 착각: ${f1(err)}도`,{tone:err>10?"bad":"ok"})]}; }},
      {n:"두 센서 섞기",k:"직접 해보기",h:"짧은 순간은 자이로, 길게는 가속도계",
       b:`<p>가속도계는 안 밀리지만 떨리고, 자이로는 매끈하지만 밀려요. 두 값을 섞는 비율을 조절해 <b>25도 기울임</b>을 가장 잘 따라가 봐요.</p>`,
       c:S=>{ const f=fuse5(S.alpha), e=rmsErr(f);
         return ctl(range("자이로 비중","alpha",S.alpha,0,100,2,S.alpha+"%","가속도계만","자이로만"))+`<p>평균 오차 <b>${f1(e)}도</b>. ${S.alpha===100?"자이로만 쓰면 치우침이 쌓여 25도 위로 계속 밀려나요.":S.alpha<60?"가속도계 비중이 커서 선이 거칠게 떨려요.":"90~96% 부근에서 떨림도 적고 밀림도 잡혀요."}</p>`; },
       r:`이 섞기 공식을 상보 필터라고 해요. 자이로의 매끈함과 가속도계의 기준점을 한 번에 얻어요.`,
       scene:S=>{ const f=fuse5(S.alpha), e=rmsErr(f), sy=v=>(v+10)/50;
         const sen=part("robot2Sensor","imu",-215,55,{kind:"imu",tilt:25});
         const plt=part("robot2Plot","plt",80,-35,{w:315,h:160,
           curves:[
             {pts:ACC5.map((v,i)=>[i/99,sy(v)]),c:"rgba(255,255,255,.26)",sw:1.2},
             {pts:TRUE5.map((v,i)=>[i/99,sy(v)]),c:"rgba(255,255,255,.65)",dash:1,sw:1.6},
             {pts:f.map((v,i)=>[i/99,sy(v)]),c:e<1.8?"#5fe08a":"#ffc94d",sw:2.6}
           ],
           title:"흐린 선: 가속도계 · 점선: 진짜 · 색선: 합친 값"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"6축 IMU"),above(plt,`평균 오차 ${f1(e)}도`,{tone:e<1.8?"ok":"sun"})]}; }},
      {n:"흔들릴 때",k:"직접 해보기",h:"로봇이 급출발하면 가속도계가 속아요",
       b:`<p>수레가 <b>평지(0도)</b>에서 갑자기 앞으로 가속해요. 가속도계는 중력과 출발 쏠림을 구분 못 해서, 언덕을 오른다고 착각해요.</p>`,
       c:S=>{ const fake=Math.atan2(S.afwd,9.8)/RAD, fused=fake*.08;
         return ctl(range("앞으로 가속도","afwd",S.afwd,0,6,.5,S.afwd.toFixed(1)+"m/s²","등속","급출발"))+`<p>가속도계는 <b>${f1(fake)}도</b> 기울었다고 착각하지만, 자이로는 안 돌았다고 알려 줘서 합친 값은 <b>${f1(fused)}도</b>에 머물러요.</p>`; },
       r:`급가속 중에는 가속도계 크기가 1g에서 크게 벗어나요. 이때 가속도계 비중을 잠깐 줄이기도 해요.`,
       scene:S=>{ const fake=Math.atan2(S.afwd,9.8)/RAD, fused=fake*.08;
         const c=part("robot2Cart","cart",-225,65,{sensor:"imu",tilt:0});
         const plt=part("robot2Plot","plt",80,-35,{w:310,h:155,
           bars:[{u:.3,v:fake/35,bw:.2,c:"#ff6b57"},{u:.7,v:Math.max(.03,fused/35),bw:.2,c:"#5fe08a"}],
           title:"빨강: 가속도계 착각 · 초록: 자이로 보호"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"}),...(S.afwd?[{p:[[-225,112,20],[-225+S.afwd*16,112,20]],tone:"sun",arrow:1,over:1}]:[])],L:[under(c,"평지 급출발 (0도)"),above(plt,`착각 ${f1(fake)}도 → 보호 ${f1(fused)}도`,{tone:"ok"})]}; }},
      {n:"방향 잡기",k:"직접 해보기",h:"수평 방향은 중력으로 못 잡아요",
       b:`<p>기울기는 중력이 기준이지만, 평지 <b>수평 방향</b>은 돌아도 중력이 같아 <b>지자기(나침반)</b>가 필요해요.</p>`,
       c:S=>ctl(picks("회전 방향","rotax",["앞뒤","좌우","수평 회전"],S.rotax)+picks("지자기 센서","mag",["끔 (6축)","켬 (9축)"],S.mag))+`<p>${S.rotax<2?"기울면 중력 방향이 바뀌어 가속도계가 바로잡아요.":S.mag?"<b>지자기 센서</b>가 북쪽을 잡아 수평 밀림을 막아요.":"중력이 그대로라 자이로 오차가 쌓여 방향이 밀려요."}</p>`,
       r:`모터나 철제 가구 근처는 자기장이 휘어 바퀴·카메라와 함께 써요.`,
       scene:S=>{ const ok=S.rotax<2||S.mag===1;
         const sen=part("robot2Sensor","imu",-215,55,{kind:"imu",tilt:S.rotax===0?18:S.rotax===1?-18:0,st:ok?"ok":"busy"});
         const plt=part("robot2Plot","plt",80,-35,{w:310,h:155,
           refY:[{v:.2,c:"rgba(255,255,255,.5)",dash:1}],
           curves:[{pts:seq(21,i=>[i/20,.2+(ok?.02*Math.sin(i):i/20*.65)]),c:ok?"#5fe08a":"#ff6b57",sw:2.6}],
           title:ok?"60초 동안 기준 유지":"60초 동안 수평 방향 밀림"});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,S.mag?"9축 IMU (+나침반)":"6축 IMU"),above(plt,ok?"방향 안정":"수평 방향 어긋남",{tone:ok?"ok":"bad"})]}; }}
    ]};
})();

/* ═════════ 레슨 5: CAMVIS ("카메라로 알아보기") ═════════ */
const CAMVIS=(()=>{
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)), RAD=Math.PI/180;
  // 8x6 밝기 숫자 판 (가운데 밝은 공/상자)
  const IMG=[
    [28,32,30,35,31,29,34,30],
    [30,34,195,215,210,190,32,29],
    [33,190,235,248,242,228,185,31],
    [31,185,230,245,238,225,180,33],
    [29,35,188,210,205,182,36,30],
    [27,31,33,30,29,32,30,28]
  ];
  const grayHex=v=>{ const h=Math.round(v).toString(16).padStart(2,"0"); return `#${h}${h}${h}`; };
  // 3단계 색 판 (빨강 공, 주황 콘, 노랑 상자, 초록 블록, 파랑 벽): 각 칸의 색상각 H(도)와 표시 색
  const C_CELLS=[
    [215,215,215,215,215,215,215,215],
    [215,  5, 12,215, 34, 38,215,215],
    [215,  0,  8,215, 32, 42,130,135],
    [215, 10, 15,215, 55, 58,128,132],
    [215,215,215,215, 54, 60,130,135],
    [215,215,215,215,215,215,215,215]
  ];
  const hueHex=h=>h<20?"#e85a4f":h<46?"#f2994a":h<70?"#f2cf55":h<160?"#55a66d":"#35445f";
  const hueDist=(a,b)=>{ const d=Math.abs(a-b)%360; return Math.min(d,360-d); };
  const FOV_F=320/Math.tan(30*RAD); // 가로 640px, 시야각 60도
  const LITS=[
    ["밝은 낮",[220,60,50],"낮에는 둘 다 잘 찾아요."],
    ["어두운 복도",[88,24,20],"어두우면 숫자는 놓쳐도 비율은 유지돼요."],
    ["노란 전등",[230,185,65],"노란 빛엔 초록이 늘어 비율도 흔들려요."]
  ];
  return {id:"camvis",title:"카메라로 알아보기",sub:"사진 속 숫자를 읽어 경계, 색, 방향, 깊이까지 찾아내요.",legend:SIM,key:"카메라 픽셀 밝기 경계 엣지 색 범위 시야각 핀홀 스테레오 시차 조명",
    init:()=>({step:0,vmode:0,thr:80,tol:18,px:440,hpx:100,sz:120,lit:0,cmode:0}),
    goals:[["사진을 숫자 판으로 보기",0],["밝기 차이로 경계 찾기",1],["색 범위로 물건 골라내기",2],["픽셀로 방향과 거리 계산",4],["두 눈 시차와 조명 변화",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["칸 수","8 × 6 픽셀",0],["숫자 범위","0 ~ 255",1]];
      if(s===1){ let cnt=0; for(let r=0;r<6;r++) for(let c=1;c<8;c++) if(Math.abs(IMG[r][c]-IMG[r][c-1])>=S.thr) cnt++; return [["기준 차이",S.thr,0],["찾은 경계 칸",cnt+"칸",1]]; }
      if(s===2){ let red=0, extra=0; for(let r=0;r<6;r++) for(let c=0;c<8;c++){ const h=C_CELLS[r][c]; if(hueDist(h,8)<=S.tol){ h<20?red++:extra++; } } return [["빨강 공 칸",`${red} / 6칸`,1],["잘못 잡힌 칸",extra+"칸",extra?1:0]]; }
      if(s===3){ const ang=Math.atan2(S.px-320,FOV_F)/RAD; return [["화면 위치",S.px+"px",0],["물체 방향",(ang>=0?"+":"")+f1(ang)+"도",1]]; }
      if(s===4){ const z=500*20/S.hpx; return [["화면 크기",S.hpx+"px",0],["계산 거리",f0(z)+"cm",1]]; }
      if(s===5){ const disp=500*12/S.sz; return [["물체 거리",S.sz+"cm",0],["두 눈 시차",f1(disp)+"px",1]]; }
      const [,[R,G,B]]=LITS[S.lit], rat=R/(R+G+B), ok=S.cmode?rat>.55:R>150&&G<100;
      return [["빨강 숫자",`R=${R}`,0],["찾기 결과",ok?"빨강 공 찾음":"놓침",1]];
    },
    steps:[
      {n:"숫자 판",k:"개념",h:"카메라가 보는 사진은 숫자 표예요",
       b:`<p>모눈종이 칸마다 0(까맘)부터 255(하얌)까지 숫자를 적은 표예요. 한 칸을 <b>픽셀</b>이라고 해요. 컬러 사진은 빨강·초록·파랑 판 세 장을 겹쳐요.</p>`,
       c:S=>ctl(picks("보기 방식","vmode",["흑백 밝기 (0~255)","빨강·초록·파랑 (RGB)"],S.vmode))+`<p>${S.vmode?"가운데 공 칸은 빨강 숫자가 커서(예: 240, 60, 50) 빨갛게 보여요.":"숫자가 큰 가운데 칸들이 밝은 물체, 30 안팎인 바깥이 어두운 배경이에요."}</p>`,
       r:`스마트폰 사진 한 장에는 이런 픽셀 숫자가 천만 개 넘게 들어 있어요.`,
       scene:S=>{ const cam=part("robot2Sensor","cam",-215,55,{kind:"cam"});
         const grid=IMG.map(row=>row.map(v=>S.vmode?(v>100?"#e85a4f":"#24304a"):grayHex(v)));
         const nums=IMG.map(row=>row.map(v=>S.vmode?(v>100?"R+":"배경"):v));
         const darkNum=IMG.map(row=>row.map(v=>!S.vmode&&v>140));
         const plt=part("robot2Plot","plt",80,-30,{w:325,h:170,grid,nums,darkNum});
         return {B:[plt,cam],W:[link(cam,plt,{turn:"y"})],L:[under(cam,"카메라"),above(plt,S.vmode?"RGB 색 숫자 판":"밝기 숫자 판 (0~255)",{tone:"sun"})]}; }},
      {n:"경계 찾기",k:"직접 해보기",h:"옆 칸과 밝기 차이가 크면 테두리예요",
       b:`<p>물체와 배경이 만나는 곳은 옆 칸과 숫자 차이가 확 커져요. 차이가 <b>기준값</b>보다 큰 칸만 골라 <b>경계(엣지)</b>를 찾아 봐요.</p>`,
       c:S=>{ let cnt=0; for(let r=0;r<6;r++) for(let c=1;c<8;c++) if(Math.abs(IMG[r][c]-IMG[r][c-1])>=S.thr) cnt++;
         return ctl(range("밝기 차이 기준","thr",S.thr,5,180,5,S.thr,"낮게 (예민)","높게 (둔감)"))+`<p>경계로 잡힌 칸: <b>${cnt}칸</b>. ${S.thr<=10?"기준이 너무 낮아 배경 잡음까지 테두리로 잡혔어요.":S.thr>=170?"기준이 너무 높아 진짜 테두리마저 사라졌어요.":"물체의 왼쪽·오른쪽 테두리만 깔끔하게 떠올랐어요."}</p>`; },
       r:`가로 차이뿐 아니라 세로 차이도 함께 계산하면 둥근 테두리를 모두 찾을 수 있어요.`,
       scene:S=>{ const cam=part("robot2Sensor","cam",-215,55,{kind:"cam"});
         const hl=IMG.map(row=>row.map((v,c)=>c>0&&Math.abs(v-row[c-1])>=S.thr?1:0));
         const grid=IMG.map((row,r)=>row.map((v,c)=>hl[r][c]?"#ffc94d":grayHex(v*.45)));
         const plt=part("robot2Plot","plt",80,-30,{w:325,h:170,grid,hl});
         return {B:[plt,cam],W:[link(cam,plt,{turn:"y"})],L:[under(cam,"카메라"),above(plt,`차이 ≥ ${S.thr}인 테두리`,{tone:"sun"})]}; }},
      {n:"색으로 찾기",k:"직접 해보기",h:"원하는 색 범위 안의 칸만 골라요",
       b:`<p>화면 속에 빨간 공(6칸), 주황 콘, 노란 상자, 초록 블록이 있어요. <b>색 허용 폭</b>을 조절해 빨간 공만 정확히 골라 봐요.</p>`,
       c:S=>{ let red=0, extra=0; for(let r=0;r<6;r++) for(let c=0;c<8;c++){ const h=C_CELLS[r][c]; if(hueDist(h,8)<=S.tol){ h<20?red++:extra++; } }
         return ctl(range("색 허용 폭","tol",S.tol,4,45,2,"±"+S.tol+"도","좁게","넓게"))+`<p>빨간 공 <b>${red}/6칸</b>, 엉뚱한 물체 <b>${extra}칸</b>. ${red<6?"폭이 너무 좁아 공의 그림자 진 칸을 놓쳤어요.":extra>0?"폭이 넓어 옆의 주황 콘까지 잡혔어요.":"빨간 공 6칸만 딱 골라냈어요!"}</p>`; },
       scene:S=>{ const cam=part("robot2Sensor","cam",-215,55,{kind:"cam"});
         const hl=C_CELLS.map(row=>row.map(h=>hueDist(h,8)<=S.tol?1:0));
         const grid=C_CELLS.map((row,r)=>row.map((h,c)=>hl[r][c]?hueHex(h):"#1c2638"));
         const plt=part("robot2Plot","plt",80,-30,{w:325,h:170,grid,hl});
         return {B:[plt,cam],W:[link(cam,plt,{turn:"y"})],L:[under(cam,"색 필터"),above(plt,`허용 폭 ±${S.tol}도`,{tone:"sun"})]}; }},
      {n:"방향 알기",k:"직접 해보기",h:"화면 어느 쪽에 찍혔는지로 각도를 구해요",
       b:`<p>가로 640픽셀, 시야각 <b>60도</b> 카메라는 가운데(320px)가 정면 0도예요. 공이 화면 왼쪽이나 오른쪽에 찍힌 픽셀로 방향 각도를 계산해요.</p>`,
       c:S=>{ const ang=Math.atan2(S.px-320,FOV_F)/RAD;
         return ctl(range("공의 가로 픽셀","px",S.px,40,600,20,S.px+"px","왼쪽 끝","오른쪽 끝"))+`<p>가운데에서 ${S.px-320}px 떨어져 있어요 → 방향 <b>${ang>=0?"+":""}${f1(ang)}도</b> (${Math.abs(ang)<1?"정면":ang>0?"오른쪽":"왼쪽"}).</p>`; },
       r:`로봇이 공을 따라 고개를 돌릴 때 이 각도를 오차로 넣어 모터를 움직여요.`,
       scene:S=>{ const ang=Math.atan2(S.px-320,FOV_F)/RAD, u=S.px/640;
         const c=part("robot2Cart","cart",-255,55,{sensor:"cam"});
         const obj=part("pack","ball",-20,55+(S.px-320)*.2,{w:34,d:34,h:34,m:"bad"});
         const plt=part("robot2Plot","plt",130,-65,{w:270,h:150,
           refX:[{u:.5,c:"rgba(255,255,255,.45)",dash:1},{u,c:"#ffc94d",sw:2}],
           mark:[u,.5,"#ff6b57"],
           title:`카메라 화면: ${S.px}px (${ang>=0?"+":""}${f1(ang)}도)`});
         return {B:[plt,c,obj],W:[{p:[[-208,55,52],[obj.x,obj.y+17,17]],tone:"sun",over:1}],L:[under(c,"카메라 수레"),above(obj,"공",{tone:"bad"}),above(plt,`${ang>=0?"+":""}${f1(ang)}도`,{tone:"sun"})]}; }},
      {n:"크기로 거리",k:"직접 해보기",h:"아는 물체가 작게 보이면 멀리 있어요",
       b:`<p>실제 지름이 <b>20cm</b>인 공이에요. 카메라 한 대로도 <b>초점거리 × 실제 크기 ÷ 화면 픽셀 크기</b>로 거리를 어림할 수 있어요.</p>`,
       c:S=>{ const z=500*20/S.hpx;
         return ctl(range("화면에 찍힌 지름","hpx",S.hpx,40,250,10,S.hpx+"px","작게 (멀리)","크게 (가까이)"))+`<p>500 × 20cm ÷ ${S.hpx}px = <b>${f0(z)}cm</b>. ${S.hpx<=60?"멀어지면 공이 작아져 몇 픽셀 차이에도 거리가 크게 바뀌어요.":"화면 크기가 반으로 줄면 거리는 두 배예요."}</p>`; },
       r:`물체의 실제 크기를 모르면 큰 공이 멀리 있는지, 작은 구슬이 가까이 있는지 한 눈으로는 구분 못 해요.`,
       scene:S=>{ const z=500*20/S.hpx, bx=Math.min(60,-105+z*.65), r=cl(S.hpx/18,3,15);
         const c=part("robot2Cart","cart",-250,65,{sensor:"cam"});
         const obj=part("pack","ball",bx,65,{w:36,d:36,h:36,m:"bad"});
         const plt=part("robot2Plot","plt",125,-65,{w:270,h:150,
           dots:[[.5,.5,"#ff6b57",r]],
           title:`화면에 찍힌 크기: ${S.hpx}px`});
         return {B:[plt,c,obj],W:[link(c,obj,{tone:"acc"})],L:[under(c,"한 눈 카메라"),above(obj,`${f0(z)}cm`,{tone:"sun"}),above(plt,`거리 약 ${f0(z)}cm`,{tone:"ok"})]}; }},
      {n:"두 눈 깊이",k:"직접 해보기",h:"왼눈과 오른눈 위치 차이로 깊이를 재요",
       b:`<p>손가락을 코앞에 두고 양쪽 눈을 번갈아 감으면 위치가 크게 튀어요. <b>스테레오 카메라</b>(눈 간격 12cm)도 이 <b>시차</b>로 깊이를 구해요.</p>`,
       c:S=>{ const disp=500*12/S.sz, err1=500*12/(disp-1)-S.sz;
         return ctl(range("물체까지 거리","sz",S.sz,50,300,10,S.sz+"cm","가까이","멀리"))+`<p>두 눈 위치 차이(시차)는 <b>${f1(disp)}px</b>예요. 시차가 1px만 틀려도 이 거리에서는 <b>${f1(err1)}cm</b> 어긋나요.</p>`; },
       r:`실제 크기를 모르는 물체도 깊이를 잴 수 있어요. 다만 민무늬 흰 벽처럼 짝을 찾기 어려운 곳은 약해요.`,
       scene:S=>{ const disp=500*12/S.sz, shift=cl(disp/260,.04,.38);
         const sen=part("robot2Sensor","st",-220,60,{kind:"cam",stereo:1});
         const plt=part("robot2Plot","plt",80,-35,{w:315,h:160,
           refX:[{u:.5,c:"rgba(255,255,255,.3)",dash:1}],
           curves:[{pts:[[.5-shift,.5],[.5+shift,.5]],c:"#ffc94d",sw:2.4}],
           dots:[[.5-shift,.5,"#7cc4ff",6],[.5+shift,.5,"#5fe08a",6]],
           title:`왼눈(파랑) ↔ 오른눈(초록) 차이: ${f1(disp)}px`});
         return {B:[plt,sen],W:[link(sen,plt,{turn:"y"})],L:[under(sen,"스테레오 카메라"),above(plt,`거리 ${S.sz}cm · 시차 ${f1(disp)}px`,{tone:"sun"})]}; }},
      {n:"조명 변화",k:"직접 해보기",h:"조명에 따라 숫자가 달라져요",
       b:`<p>같은 빨간 공도 조명이 바뀌면 RGB 숫자가 달라져요. 두 기준이 버티는지 비교해 봐요.</p>`,
       c:S=>{ const [,[R,G,B],msg]=LITS[S.lit], rat=R/(R+G+B), ok=S.cmode?rat>.55:R>150&&G<100;
         return ctl(picks("조명 환경","lit",LITS.map(x=>x[0]),S.lit)+picks("판단 방법","cmode",["R>150 숫자","빨강 비율>55%"],S.cmode))+`<p>RGB(${R},${G},${B}), 비율 <b>${(rat*100).toFixed(0)}%</b> → <b>${ok?"찾음!":"놓침!"}</b> ${msg}</p>`; },
       r:`로봇은 색뿐 아니라 모양·화이트 밸런스 보정도 함께 써요.`,
       scene:S=>{ const [,[R,G,B]]=LITS[S.lit], rat=R/(R+G+B), ok=S.cmode?rat>.55:R>150&&G<100;
         const cam=part("robot2Sensor","cam",-215,55,{kind:"cam",st:ok?"ok":"bad"});
         const plt=part("robot2Plot","plt",80,-35,{w:310,h:155,
           bars:[{u:.22,v:R/255,bw:.16,c:"#ff6b57"},{u:.5,v:G/255,bw:.16,c:"#5fe08a"},{u:.78,v:B/255,bw:.16,c:"#7cc4ff"}],
           title:`R=${R}  G=${G}  B=${B}  (빨강 비율 ${(rat*100).toFixed(0)}%)`});
         return {B:[plt,cam],W:[link(cam,plt,{turn:"y"})],L:[under(cam,LITS[S.lit][0]),above(plt,ok?"인식 성공":"인식 실패",{tone:ok?"ok":"bad"})]}; }}
    ]};
})();

/* ═════════ 레슨 6: KALMAN ("예측과 측정 섞기") ═════════ */
const KALMAN=(()=>{
  const f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v));
  const gnz=(seed,n)=>{ const r=rng(seed); return seq(n,()=>Math.sqrt(-2*Math.log(Math.max(1e-6,1-r())))*Math.cos(2*Math.PI*r())); };
  // 정규분포 종 모양 곡선 (u: 0~1 범위가 [lo, hi]cm에 대응)
  const bell=(mu,sig,lo,hi,sc=1)=>seq(51,i=>{
    const x=lo+(hi-lo)*i/50, z=(x-mu)/sig;
    return [i/50,Math.min(.92,.04+.82*Math.exp(-.5*z*z)*(8/Math.max(4,sig))*sc)];
  });
  // 6단계(엇나감) 모의실험: 13스텝, 매번 10cm 이동
  const NZ6=gnz(61,20);
  const bumpSim=memo((mode,sz)=>{
    const Q=9, R=sz*sz; // 바퀴 예측 오차 ±3cm
    const tr=[], pr=[], ms=[], kf=[];
    let xt=20, xp=20, xk=20, Pk=16;
    for(let i=0;i<=12;i++){
      if(i>0){
        xt+=10+(mode===1&&i===5?-25:0);
        xp+=10; xk+=10; Pk+=Q;
      }
      const z=xt+sz*NZ6[i]+(mode===2&&i===6?45:0);
      const K=Pk/(Pk+R);
      xk=xk+K*(z-xk); Pk=(1-K)*Pk;
      tr.push(xt); pr.push(xp); ms.push(z); kf.push(xk);
    }
    return {tr,pr,ms,kf};
  });
  // 7단계(20걸음 따라가기) 모의실험
  const NZ7W=gnz(71,25), NZ7S=gnz(72,25);
  const trackSim=memo((qw,rs)=>{
    const Q=qw*qw, R=rs*rs, tr=[], pr=[], ms=[], kf=[], sd=[];
    let xt=10, xp=10, xk=10, Pk=25;
    for(let i=0;i<=20;i++){
      if(i>0){
        xt+=9+qw*NZ7W[i];
        xp+=9; xk+=9; Pk+=Q;
      }
      const z=xt+rs*NZ7S[i];
      const K=Pk/(Pk+R);
      xk=xk+K*(z-xk); Pk=(1-K)*Pk;
      tr.push(xt); pr.push(xp); ms.push(z); kf.push(xk); sd.push(Math.sqrt(Pk));
    }
    const rms=a=>Math.sqrt(mean(a.map((v,i)=>(v-tr[i])**2)));
    return {tr,pr,ms,kf,sd,ePr:rms(pr),eMs:rms(ms),eKf:rms(kf)};
  });
  return {id:"kalman",title:"예측과 측정 섞기",sub:"움직임 예측과 센서 측정을 불확실한 정도에 맞춰 섞어요.",legend:SIM,key:"칼만 필터 믿음 분포 분산 예측 측정 칼만 이득 가중 평균 위치 추정",
    init:()=>({step:0,ps:0,qm:8,mz:120,upd:0,kmix:50,sp:14,sz:8,bump:1,bsig:8,qw:4,rs:12,kt:20}),
    enter:S=>{ S.ps=0; S.upd=0; S.kt=20; },
    changed:(S,k)=>{ if(k==="qw"||k==="rs") S.kt=20; },
    acts:{
      pred:S=>{ S.ps=S.ps>=4?0:S.ps+1; },
      upd:S=>{ S.upd=S.upd?0:1; },
      krun:S=>{ if(S.kt>=20) S.kt=0; S.kt=Math.min(20,S.kt+1); return S.kt<20; },
      krst:S=>{ S.kt=0; }
    },
    goals:[["위치를 믿음의 폭으로 보기",0],["움직일수록 넓어지는 예측",1],["측정으로 폭을 좁히기",2],["칼만 이득 계산하기",4],["어긋남 복구와 모의실험",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["가운데","추정 위치",0],["퍼진 폭","불확실함 (±σ)",1]];
      if(s===1){ const mu=40+S.ps*30, sig=Math.sqrt(36+S.ps*S.qm*S.qm); return [["예측 위치",mu+"cm",0],["믿음의 폭","±"+f1(sig)+"cm",1]]; }
      if(s===2){ const sp=15, sz=10, K=sp*sp/(sp*sp+sz*sz), mu=100+K*(S.mz-100), sg=Math.sqrt((1-K)*sp*sp);
        return [["합친 위치",S.upd?f1(mu)+"cm":"아직 안 합침",1],["합친 폭",S.upd?"±"+f1(sg)+"cm":"예측 ±15 · 측정 ±10",1]]; }
      if(s===3){ const k=S.kmix/100, mu=100+k*24, sg=Math.hypot((1-k)*12,k*8); return [["추정 위치",f1(mu)+"cm",0],["합친 폭","±"+f1(sg)+"cm",1]]; }
      if(s===4){ const K=S.sp*S.sp/(S.sp*S.sp+S.sz*S.sz); return [["센서 비중 (이득)",f0(K*100)+"%",1],["예측 비중",f0((1-K)*100)+"%",0]]; }
      if(s===5){ const sim=bumpSim(S.bump,S.bsig), last=12; return [["예측만 오차",f1(Math.abs(sim.pr[last]-sim.tr[last]))+"cm",0],["칼만 오차",f1(Math.abs(sim.kf[last]-sim.tr[last]))+"cm",1]]; }
      const sim=trackSim(S.qw,S.rs);
      return [["센서만 오차",f1(sim.eMs)+"cm",0],["칼만 오차",f1(sim.eKf)+"cm",1]];
    },
    steps:[
      {n:"믿음의 폭",k:"개념",h:"로봇은 위치를 점 대신 범위로 믿어요",
       b:`<p>센서도 바퀴도 완벽하지 않아서, 로봇은 “딱 100cm” 대신 <b>“100cm 근처 ±폭 안”</b>이라고 믿어요. 봉우리가 뾰족할수록 확실하고, 넓적할수록 막연해요.</p><p>이 믿음을 움직임(<b>예측</b>)과 센서(<b>측정</b>)로 번갈아 다듬는 방법이 <b>칼만 필터</b>예요.</p>`,
       r:`여기서는 수레의 위치 숫자 하나만 다뤄요. 실제 로봇은 위치·속도·각도를 한꺼번에 묶어 계산해요.`,
       scene:()=>{ const c=part("robot2Cart","cart",-225,65,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",80,-35,{w:320,h:165,
           curves:[
             {pts:bell(80,6,20,180,1),c:"#5fe08a",sw:2.8},
             {pts:bell(125,20,20,180,1.5),c:"#ffc94d",sw:2.6}
           ],
           title:"초록(뾰족): 확실함 · 노랑(넓적): 막연함"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"위치를 믿는 수레"),above(plt,"폭이 좁을수록 정확해요",{tone:"ok"})]}; }},
      {n:"예측 걸음",k:"직접 해보기",h:"앞으로 가면 믿음도 옮겨 가고 넓어져요",
       b:`<p>수레가 <b>30cm</b> 앞으로 가요. 바퀴 오차가 쌓이므로, 한 걸음 갈 때마다 봉우리는 오른쪽으로 옮겨 가며 <b>점점 낮고 넓어져요.</b></p>`,
       c:S=>{ const mu=40+S.ps*30, sig=Math.sqrt(36+S.ps*S.qm*S.qm);
         return ctl(act("pred",S.ps>=4?"처음 자리로":"30cm 앞으로 가기")+GAP+range("한 걸음 바퀴 오차","qm",S.qm,2,16,2,"±"+S.qm+"cm","정확함","미끄러움"))+`<p>${S.ps}걸음 뒤 예측: <b>${mu}cm ±${f1(sig)}cm</b>. ${S.ps===0?"버튼을 눌러 몇 걸음 움직여 보세요.":"센서로 안 재고 가기만 하면 믿음이 갈수록 흐려져요."}</p>`; },
       scene:S=>{ const mu=40+S.ps*30, sig=Math.sqrt(36+S.ps*S.qm*S.qm), cx=-240+S.ps*36;
         const c=part("robot2Cart","cart",cx,75,{sensor:"enc",ang:S.ps*1.4});
         const plt=part("robot2Plot","plt",50,-85,{w:325,h:155,
           curves:[
             {pts:bell(40,6,0,200,.8),c:"rgba(255,255,255,.3)",dash:1,sw:1.6},
             {pts:bell(mu,sig,0,200,1.1),c:"#7cc4ff",sw:2.8}
           ],
           refX:[{u:mu/200,c:"#ffc94d",dash:1}],
           title:`${S.ps}걸음 예측: ${mu}cm (±${f1(sig)}cm)`});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,`${mu}cm 근처`),above(plt,`믿음 폭 ±${f1(sig)}cm`,{tone:sig>15?"sun":"ok"})],V:[[-250,95,0],[180,95,0]]}; }},
      {n:"측정 걸음",k:"직접 해보기",h:"센서로 재면 범위가 다시 좁아져요",
       b:`<p>예측은 <b>100cm (±15cm)</b>이고, 센서는 <b>±10cm</b>의 정확도로 새로 재요. 두 믿음을 합치면 가운데로 모이며 <b>둘 다보다 더 좁아져요.</b></p>`,
       c:S=>{ const sp=15, sz=10, K=sp*sp/(sp*sp+sz*sz), mu=100+K*(S.mz-100), sg=Math.sqrt((1-K)*sp*sp);
         return ctl(range("센서가 잰 값","mz",S.mz,75,145,5,S.mz+"cm","75cm","145cm")+GAP+act("upd",S.upd?"합치기 전으로":"예측과 측정 합치기"))+`<p>${S.upd?`합친 결과: <b>${f1(mu)}cm ±${f1(sg)}cm</b>! 예측(±15)과 센서(±10) 둘 다보다 더 확실해졌어요.`:"버튼을 눌러 두 곡선을 하나로 합쳐 보세요."}</p>`; },
       scene:S=>{ const sp=15, sz=10, K=sp*sp/(sp*sp+sz*sz), mu=100+K*(S.mz-100), sg=Math.sqrt((1-K)*sp*sp);
         const c=part("robot2Cart","cart",-225,65,{sensor:"ultra"});
         const curves=[
           {pts:bell(100,sp,45,175,1.3),c:"#7cc4ff",sw:2.2},
           {pts:bell(S.mz,sz,45,175,1.1),c:"#ffc94d",sw:2.2},
           ...(S.upd?[{pts:bell(mu,sg,45,175,1.0),c:"#5fe08a",sw:3}]:[])
         ];
         const plt=part("robot2Plot","plt",80,-35,{w:320,h:165,curves,title:"파랑: 예측 · 노랑: 측정 · 초록: 합침"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"초음파 측정"),above(plt,S.upd?`${f1(mu)}cm (±${f1(sg)}cm)`:"합치기 전",{tone:S.upd?"ok":"sun"})]}; }},
      {n:"섞는 비율",k:"직접 해보기",h:"예측과 측정 사이, 어디를 믿을까요?",
       b:`<p>예측 <b>100cm (±12cm)</b>, 측정 <b>124cm (±8cm)</b>예요. 센서를 얼마나 믿을지 비율(<b>칼만 이득</b>)을 옮기며 합친 폭이 가장 작아지는 곳을 찾아 봐요.</p>`,
       c:S=>{ const k=S.kmix/100, mu=100+k*24, sg=Math.hypot((1-k)*12,k*8);
         return ctl(range("센서 비중 (이득 K)","kmix",S.kmix,0,100,1,S.kmix+"%","예측만 (0%)","센서만 (100%)"))+`<p>추정 위치 <b>${f1(mu)}cm</b>, 합친 폭 <b>±${f1(sg)}cm</b>. ${Math.abs(S.kmix-69)<=4?"<b>가장 좁은 ±6.7cm!</b> 바로 최적 칼만 이득(69%)이에요.":"69% 근처로 옮겨 보면 봉우리가 가장 뾰족해져요."}</p>`; },
       scene:S=>{ const k=S.kmix/100, mu=100+k*24, sg=Math.hypot((1-k)*12,k*8);
         const c=part("robot2Cart","cart",-225,65,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",80,-35,{w:320,h:165,
           curves:[
             {pts:bell(100,12,60,165,1.0),c:"rgba(124,196,255,.45)",dash:1,sw:1.8},
             {pts:bell(124,8,60,165,.8),c:"rgba(255,201,77,.45)",dash:1,sw:1.8},
             {pts:bell(mu,sg,60,165,.9),c:sg<6.8?"#5fe08a":"#ffc94d",sw:3}
           ],
           refX:[{u:(mu-60)/105,c:"#5fe08a",sw:1.8}],
           title:`추정 ${f1(mu)}cm · 합친 폭 ±${f1(sg)}cm`});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"수레 위치 추정"),above(plt,`비중 ${S.kmix}% → ±${f1(sg)}cm`,{tone:sg<6.8?"ok":"sun"})]}; }},
      {n:"이득 계산",k:"직접 해보기",h:"센서가 나쁠수록 예측을 더 믿어요",
       b:`<p>최적 비율은 <b>예측 폭² ÷ (예측 폭² + 센서 폭²)</b>이에요. 두 폭을 바꿔 보며 필터가 어느 쪽을 더 믿는지 확인해 봐요.</p>`,
       c:S=>{ const vp=S.sp*S.sp, vz=S.sz*S.sz, K=vp/(vp+vz), mu=100+K*30;
         return ctl(range("예측의 불확실함","sp",S.sp,4,24,2,"±"+S.sp+"cm","확실","막연")+range("센서의 잡음","sz",S.sz,4,24,2,"±"+S.sz+"cm","정확","거침"))+`<p>이득 K = ${vp} ÷ (${vp}+${vz}) = <b>${f0(K*100)}%</b> → 추정 위치 <b>${f1(mu)}cm</b>. ${K>.75?"센서가 훨씬 믿음직해 센서 쪽으로 크게 당겨요.":K<.25?"센서가 거칠어 예측을 거의 그대로 지켜요.":"둘의 믿음이 비슷해 가운데쯤으로 섞어요."}</p>`; },
       r:`이 비율을 매 걸음 자동으로 다시 계산하는 것이 칼만 필터의 가장 큰 힘이에요.`,
       scene:S=>{ const vp=S.sp*S.sp, vz=S.sz*S.sz, K=vp/(vp+vz), mu=100+K*30, sg=Math.sqrt((1-K)*vp);
         const s1=part("robot2Cart","cart",-225,65,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",80,-35,{w:320,h:165,
           curves:[
             {pts:bell(100,S.sp,55,175,1.1),c:"#7cc4ff",sw:2},
             {pts:bell(130,S.sz,55,175,1.1),c:"#ffc94d",sw:2},
             {pts:bell(mu,sg,55,175,.95),c:"#5fe08a",sw:3}
           ],
           title:`칼만 이득 K = ${f0(K*100)}%`});
         return {B:[plt,s1],W:[link(s1,plt,{turn:"y"})],L:[under(s1,`예측 ±${S.sp} · 센서 ±${S.sz}`),above(plt,`센서 ${f0(K*100)}% 반영`,{tone:"ok"})]}; }},
      {n:"엇나갈 때",k:"직접 해보기",h:"예측이 빗나가도 측정이 끌어당겨요",
       b:`<p>수레가 10cm씩 가다 5번째 걸음에 <b>크게 미끄러졌어요.</b> 바퀴 예측만 믿으면 끝까지 어긋나지만, 칼만 필터는 센서 값으로 고쳐 나가요.</p>`,
       c:S=>{ const sim=bumpSim(S.bump,S.bsig), eP=Math.abs(sim.pr[12]-sim.tr[12]), eK=Math.abs(sim.kf[12]-sim.tr[12]);
         return ctl(picks("예상 못한 일","bump",["매끄러운 길","5번째 -25cm 미끄러짐","6번째 센서 튐"],S.bump)+GAP+range("센서 잡음","bsig",S.bsig,4,20,4,"±"+S.bsig+"cm","정확","거침"))+`<p>마지막 오차: 예측만 <b>${f1(eP)}cm</b>, 칼만 <b>${f1(eK)}cm</b>. ${S.bump===1?"미끄러진 뒤 몇 걸음 만에 진짜 자리로 돌아왔어요.":S.bump===2?"센서가 한 번 튀어도 예측이 붙잡아 크게 흔들리지 않아요.":"예측과 센서가 잘 맞아 매끄럽게 따라가요."}</p>`; },
       scene:S=>{ const sim=bumpSim(S.bump,S.bsig), mv=v=>v/165;
         const c=part("robot2Cart","cart",-225,65,{sensor:"ultra"});
         const plt=part("robot2Plot","plt",80,-35,{w:325,h:165,
           curves:[
             {pts:sim.tr.map((v,i)=>[i/12,mv(v)]),c:"rgba(255,255,255,.65)",dash:1,sw:1.7},
             {pts:sim.pr.map((v,i)=>[i/12,mv(v)]),c:"#ff6b57",sw:1.8},
             {pts:sim.kf.map((v,i)=>[i/12,mv(v)]),c:"#5fe08a",sw:2.8}
           ],
           dots:sim.ms.map((v,i)=>[i/12,mv(v),"#ffc94d",3]),
           title:"점선: 진짜 · 빨강: 예측만 · 초록: 칼만"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,"수레 위치 복구"),above(plt,`칼만 끝 오차 ${f1(Math.abs(sim.kf[12]-sim.tr[12]))}cm`,{tone:"ok"})]}; }},
      {n:"위치 따라가기",k:"직접 해보기",h:"예측과 측정을 번갈아 하며 따라가요",
       b:`<p>20걸음을 달리는 수레를 <b>칼만 필터</b>로 추적해요. 위성 항법과 바퀴·IMU를 합쳐 터널에서도 위치를 이어 가는 원리도 같아요.</p>`,
       c:S=>{ const sim=trackSim(S.qw,S.rs);
         return ctl(range("바퀴 오차","qw",S.qw,1,10,1,"±"+S.qw+"cm","정확","미끄러움")+range("센서 잡음","rs",S.rs,4,24,2,"±"+S.rs+"cm","정확","거침")+GAP+playBtn("krun",S.kt>=20?"다시 따라가기":"이어서 보기",260)+act("krst","0으로",1))+`<p>평균 오차: 바퀴만 ${f1(sim.ePr)}cm, 센서만 ${f1(sim.eMs)}cm, <b>칼만 ${f1(sim.eKf)}cm</b>.</p>`; },
       scene:S=>{ const sim=trackSim(S.qw,S.rs), k=S.kt, mv=v=>v/230, cx=-220+Math.min(1,sim.tr[k]/200)*140;
         const c=part("robot2Cart","cart",cx,80,{sensor:"ultra",ang:k*.7});
         const plt=part("robot2Plot","plt",55,-85,{w:330,h:160,
           curves:[
             {pts:sim.tr.slice(0,k+1).map((v,i)=>[i/20,mv(v)]),c:"rgba(255,255,255,.65)",dash:1,sw:1.7},
             {pts:sim.kf.slice(0,k+1).map((v,i)=>[i/20,mv(v)]),c:"#5fe08a",sw:2.8}
           ],
           dots:sim.ms.slice(0,k+1).map((v,i)=>[i/20,mv(v),"#ffc94d",3.2]),
           mark:[k/20,mv(sim.kf[k]),"#5fe08a"],
           title:"노랑 점: 센서 · 점선: 진짜 · 초록: 칼만"});
         return {B:[plt,c],W:[link(c,plt,{turn:"y"})],L:[under(c,`${k}걸음 · 진짜 ${f0(sim.tr[k])}cm`),above(plt,`칼만 평균 오차 ${f1(sim.eKf)}cm`,{tone:"ok"})],V:[[-240,100,0],[180,100,0]]}; }}
    ]};
})();
