"use strict";
/* ═════════ 3장 움직이기 (뼈, 근육, 관절, 살갗) ═════════
   새 부품 셋
   body3Pic  : 앞을 보고 세워 둔 그림. svg는 가로 -50~50, 세로 -100(위)~0(바닥)에 그려요(조금 넘쳐도 돼요). 그리는 함수는 아래 닫힌 곳에 있어요.
   body3Tube : 세워 둔 뼈 기둥. R 바깥 반지름, r 속 반지름(0이면 꽉 찬 기둥)
   body3Skin : 잘라 낸 살갗 덩이. open 핏줄 굵기(0~1), red 붉은 정도, mel 멜라닌(0~1), goose 소름, sweat 땀방울 수, drip 흘러내림, vap 김, cut 상처{c 피떡, f 새살, v 덮인 정도, s 흉터} */
const {BONE,MUSCLE,JOINT,SKIN}=(()=>{
  const RAD=Math.PI/180, cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), fx=v=>(+v).toFixed(1), q=p=>fx(p[0])+" "+fx(p[1]), lerp=(a,b,t)=>a+(b-a)*t;
  const f1=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:1}), f2=v=>v.toLocaleString("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2});
  const INK="var(--line-art,#23211d)", BON="#f7efdd", BOND="#e3d0a8", MUS="#cf5b4c", MUSL="#e8a196", TEN="#f4ead4", SKN="#f0c9ad", CART="#cfe7f3", SHIRT="#7fa3c9", PANT="#5b6c8a", GOLD="#f2c14e";
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k], mid=(a,b,t=.5)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
  const rot=(p,c,t)=>{ const s=Math.sin(t), co=Math.cos(t), x=p[0]-c[0], y=p[1]-c[1]; return [c[0]+x*co-y*s,c[1]+x*s+y*co]; };
  const seg=(a,b)=>`M${q(a)}L${q(b)}`, rodS=(a,b,w,c)=>ln(seg(a,b),INK,w+3.4)+ln(seg(a,b),c,w);
  const dot=(p,r,f,o="")=>ci(fx(p[0]),fx(p[1]),r,f,o), poly=(a,f,o="")=>pa("M"+a.map(q).join("L")+"Z",f,o);
  const arrow=(a,b,c,w=3)=>{ const L=dist(a,b)||1, u=[(b[0]-a[0])/L,(b[1]-a[1])/L], n=[-u[1],u[0]], k=Math.min(7,L*.6); return ln(seg(a,add(b,u,-k*.6)),c,w)+poly([b,add(add(b,u,-k),n,k*.62),add(add(b,u,-k),n,-k*.62)],c); };
  // 근육 배: p에서 qq까지 볼록한 렌즈, t는 반 두께
  const belly=(p,qq,t,f=MUS)=>{ const dx=qq[0]-p[0], dy=qq[1]-p[1], L=Math.hypot(dx,dy)||1, nx=-dy/L*t*1.33, ny=dx/L*t*1.33, a=[p[0]+dx*.25,p[1]+dy*.25], b=[p[0]+dx*.75,p[1]+dy*.75];
    const side=k=>`C${q([a[0]+nx*k,a[1]+ny*k])} ${q([b[0]+nx*k,b[1]+ny*k])} ${q(qq)}`; return pa(`M${q(p)}${side(1)}C${q([b[0]-nx,b[1]-ny])} ${q([a[0]-nx,a[1]-ny])} ${q(p)}Z`,f)+[-.5,0,.5].map(k=>ln(`M${q(p)}${side(k)}`,"rgba(255,255,255,.4)",1.1)).join(""); };
  const pic=(id,cx,cy,svg,o={})=>part("body3Pic",id,cx,cy,{svg,...o});
  // 세워 둔 그림 b의 점(u,v)에 붙이는 이름표
  const tag=(b,id,u,v,text,o={})=>{ const k=b.h/100, s=u*k/(2*C); return {id,x:b.x+b.w/2+s,y:b.y+b.d/2-s,z:-v*k,dy:0,text,tone:"mute",...o}; };

  /* ───── 새 부품 ───── */
  ART.body3Pic=(w,d,h,o)=>bb(w,d,h,o.svg||""); SIZE.body3Pic=[150,100,170];
  ART.body3Tube=(w,d,h,o)=>{ const x=w/2, y=d/2, R=o.R||w/2-2, r=o.r||0; return cyl(x,y,0,R,h,["#fbf5e6","#eadcbc","#c4ad80"])+(r>0?disc(x,y,h,r,"#e79a7c")+disc(x-r*.12,y-r*.12,h,r*.45,"rgba(255,236,205,.45)",NOL):""); }; SIZE.body3Tube=[90,90,120];
  const DROPS=[[.12,.3],[.3,.72],[.46,.3],[.6,.78],[.76,.32],[.9,.62],[.2,.55],[.53,.55],[.68,.5],[.84,.84],[.38,.86],[.94,.2]];
  ART.body3Skin=(w,d,h,o)=>{
    const zF=h*.36, zD=h*.8, Y=d, vz=zF+(zD-zF)*.4, top=o.sk||"#f4d3b9", op=o.open??.5, F=(p,f,a=NOL)=>pg(p.map(([x,z])=>[x,Y,z]),f,a);
    const oval=(x,z,r,k=.8,n=14)=>seq(n,i=>[x+Math.cos(i*2*Math.PI/n)*r,z+Math.sin(i*2*Math.PI/n)*r*k]);
    const drop=(x,y,z,k=1)=>{ const [a,b]=P(x,y,z); return `<path d="M${fx(a)} ${fx(b-9*k)}C${fx(a+5*k)} ${fx(b-3*k)} ${fx(a+5*k)} ${fx(b+2*k)} ${fx(a)} ${fx(b+2*k)}C${fx(a-5*k)} ${fx(b+2*k)} ${fx(a-5*k)} ${fx(b-3*k)} ${fx(a)} ${fx(b-9*k)}Z" style="fill:#a9d8f5"/>`; };
    let s=cube(0,0,0,w,d,zF,["#fbe7b0","#f3d184","#dcb865"])+cube(0,0,zF,w,d,zD-zF,["#f9d0c6","#f1b4a6","#d8988b"])+cube(0,0,zD,w,d,h-zD,[top,"#eec09f","#d3a283"]);
    if(o.red) s+=onT(0,0,w,d,h,`rgba(226,86,74,${(.45*o.red).toFixed(2)})`);
    if(o.mel) s+=onT(0,0,w,d,h,`rgba(105,62,32,${(.5*o.mel).toFixed(2)})`);
    for(let i=0;i<7;i++) s+=F(oval(w*(.08+i*.14),zF*.5,Math.min(w*.06,zF*.36)),"#fbe2a2",'class="k"');
    const t=1.2+op*5.5; s+=F([[0,vz-t],[w,vz-t],[w,vz+t],[0,vz+t]],"#d9574a",'class="k"');
    for(const x of [w*.16,w*.5,w*.84]) s+=line([[x-5,Y,vz],[x-5,Y,zD-3],[x+5,Y,zD-3],[x+5,Y,vz]],"#d9574a",1+op*1.8);
    s+=pg(seq(14,i=>[w,d*.5+Math.cos(i*Math.PI/7)*(t+1.6),vz+Math.sin(i*Math.PI/7)*(t+1.6)]),"#b13d33");
    const gx=w*.4; s+=line(seq(24,i=>[gx+Math.cos(i*.9)*7+i*.3-3,Y,zF+4+Math.sin(i*.9)*3+i*.3]),"#5d86cf",2.2)+line([[gx+4,Y,zF+12],[gx+7,Y,vz],[gx+2,Y,zD],[gx+5,Y,h]],"#5d86cf",2);
    if(o.mel) for(let i=0;i<Math.round(22*o.mel);i++){ const [a,b]=P(w*(i+.5)/22,Y,zD+2+((i*7)%4+.5)*(h-zD-4)/4); s+=`<circle class="n" cx="${fx(a)}" cy="${fx(b)}" r="2.1" style="fill:#5a361d"/>`; }
    for(const x of [w*.22,w*.66]){ const g=o.goose; s+=line([[x-10,Y,zF+8],[x,Y,h]],"#6b4a3a",3)+line([[x-6,Y,zF+(zD-zF)*.5],[x+10,Y,zD-1]],"#c0473b",g?3.4:1.6);
      if(g) s+=F(seq(9,i=>[x+Math.cos(i*Math.PI/8)*10,h+Math.sin(i*Math.PI/8)*7]),top,'class="k"');
      s+=line([[x,Y,h],g?[x+4,Y,h+36]:[x+22,Y,h+8]],"#6b4a3a",2.6); }
    if(o.cut){ const {c=0,f=0,v=0,s:sc=0}=o.cut, cx=w*.5, g=16*(1-sc*.8), zb=zF+(zD-zF)*.3;
      if(f<1) s+=onT(cx-g,0,2*g,d,h,"#7d231c",'class="k"')+F([[cx-g,h],[cx+g,h],[cx,zb]],"#7d231c",'class="k"');
      if(f>0){ const zt=zb+(h-zb)*f, gg=g*f; s+=F([[cx-gg,zt],[cx+gg,zt],[cx,zb]],"#f19a8e",'class="k"'); if(f>=1) s+=onT(cx-g,0,2*g,d,h,"#f19a8e",'class="k"'); }
      if(c>0) s+=onT(cx-g,0,2*g,d,h,`rgba(150,44,34,${c.toFixed(2)})`,'class="k"')+F([[cx-g,h],[cx+g,h],[cx+g*.5,h-g*.7],[cx-g*.5,h-g*.7]],`rgba(150,44,34,${c.toFixed(2)})`);
      if(v>0) s+=onT(cx-g,0,g*v,d,h,top,'class="k"')+onT(cx+g-g*v,0,g*v,d,h,top,'class="k"')+F([[cx-g,h],[cx-g+g*v,h],[cx-g+g*v,h-3],[cx-g,h-4]],top,'class="k"')+F([[cx+g,h],[cx+g-g*v,h],[cx+g-g*v,h-3],[cx+g,h-4]],top,'class="k"');
      if(sc>0) s+=onT(cx-g,0,2*g,d,h,"#f6e2da",'class="k"'); }
    if(o.drip) for(let i=0;i<o.drip;i++) s+=drop(w*(.15+i*.17),Y,h-12-(i%3)*14,.9);
    for(let i=0;i<(o.sweat||0);i++){ const [a,b]=DROPS[i%DROPS.length]; s+=drop(w*a,d*b,h,1);
      if(o.vap&&i%2===0) s+=line([[w*a,d*b,h+8],[w*a+3,d*b,h+16],[w*a-1,d*b,h+24],[w*a+3,d*b,h+32]],"rgba(140,180,225,.85)",2); }
    return s; }; SIZE.body3Skin=[300,130,120];

  /* ═════════ 살아 있는 뼈 ═════════ */
  const BONE=(()=>{
    const PART=["겉뼈","해면뼈","골수"], DESC=["<b>겉뼈</b>(치밀뼈)는 빽빽하고 단단한 껍데기예요. 뼈 무게의 80%쯤을 차지해요.","<b>해면뼈</b>는 뼈 끝에 있는 스펀지 같은 그물이에요. 가볍고, 받은 힘을 여러 갈래로 나눠요.","<b>골수</b>는 빈 속을 채워요. 붉은 골수는 피를 만들고, 노란 골수는 지방을 담아 둬요."];
    const ratio=k=>({z:(1+k*k)/Math.sqrt(1-k*k),i:(1+k*k)/(1-k*k)});
    const hole=t=>t<=21?cl(t/21):1-cl((t-21)/99);
    const bank=ca=>Math.round(ca*.3-210);
    const STG=["피떡","물렁한 덧뼈","단단한 덧뼈","다듬기"], stg=w=>w<1?0:w<3?1:w<12?2:3, power=w=>Math.round(100/(1+Math.exp(-(w-8)/2.2)));
    const HT=[[4,103],[6,116],[8,128],[10,139],[12,151],[14,163],[16,170],[18,173],[20,174]], hgt=a=>{ for(let i=1;i<HT.length;i++) if(a<=HT[i][0]){ const [a0,h0]=HT[i-1],[a1,h1]=HT[i]; return h0+(h1-h0)*(a-a0)/(a1-a0); } return 174; };
    const mass=(a,man)=>{ if(a<=30) return Math.round(100-60*Math.pow((30-a)/20,1.5)); let m=100-.5*Math.max(0,Math.min(a,man?90:50)-40); if(!man) m-=2*cl(a-50,0,8)+.7*Math.max(0,a-58); return Math.round(m); };
    const LIFE=[{n:"우주에서 6개월",R:40,r:23.5,a:"처음",b:"6개월 뒤",t:"무게를 받지 않으니 엉덩이뼈가 <b>한 달에 1%쯤</b> 줄어요. 6개월이면 6% 안팎이에요."},{n:"보통 생활",R:40,r:22,a:"처음",b:"6개월 뒤",t:"서고 걷기만 해도 다리뼈는 날마다 몸무게를 받아요. 짓기와 깎기가 맞아요."},{n:"라켓 쥔 팔",R:46,r:22,a:"다른 팔",b:"라켓 쥔 팔",t:"오래 친 테니스 선수는 라켓 쥔 팔의 겉뼈가 다른 팔보다 <b>눈에 띄게 두꺼워요</b>."}];
    /* 그림 */
    const knobT=y=>`M-6 ${y}C-17 ${y} -19 ${y-15} -8 ${y-15}C-4 ${y-18} 4 ${y-18} 8 ${y-15}C19 ${y-15} 17 ${y} 6 ${y}Z`, knobB=y=>`M-6 ${y}C-17 ${y} -19 ${y+15} -8 ${y+15}C-4 ${y+18} 4 ${y+18} 8 ${y+15}C19 ${y+15} 17 ${y} 6 ${y}Z`;
    const fracture=wk=>{ const hem=wk<1?1:cl(1-(wk-1)/2), soft=cl(wk/2.5), hard=cl((wk-2.5)/7), rem=cl((wk-12)/14), gap=2.6*(1-cl(wk/10)), sz=Math.max(soft*.85,hard)*(1-rem*.85), J=[[7,0],[3,4],[-1,-1],[-4,3],[-7,0]];
      let g=hem>0?el2(0,-52,9+7*hem,12,`rgba(177,61,51,${(.7*hem).toFixed(2)})`,NN):"";
      g+=pa(knobT(-82),BON)+pa(knobB(-20),BON)+poly([[-7,-82],[7,-82],...J.map(([x,y])=>[x,-52+y-gap])],BON)+poly([[7,-20],[-7,-20],...J.slice().reverse().map(([x,y])=>[x,-52+y+gap])],BON);
      g+=poly([[-2.4,-78],[2.4,-78],[2.4,-58-gap],[-2.4,-58-gap]],"#e9a07e",NN)+poly([[-2.4,-24],[2.4,-24],[2.4,-46+gap],[-2.4,-46+gap]],"#e9a07e",NN);
      if(rem>.3) g+=poly([[-7.6,-58],[7.6,-58],[7.6,-46],[-7.6,-46]],BON,`class="n" opacity="${fx(cl((rem-.3)/.5))}"`);
      if(sz>.03){ g+=el2(0,-52,7+12*sz,6+9*sz,CART,`opacity="${fx(.92*(1-hard))}"`)+el2(0,-52,7+12*sz,6+9*sz,BOND,`opacity="${fx(.92*hard)}"`); }
      return g; };
    const plates=age=>{ const L=58*hgt(age)/103, top=-52-L/2, bot=-52+L/2, tp=4.5*cl((17-age)/13);
      let g=pa(knobT(top+15),BON)+pa(knobB(bot-15),BON)+poly([[-6,top+15],[6,top+15],[6,bot-15],[-6,bot-15]],BON);
      for(const y of [top+5,bot-5-tp]) g+=tp>.3?poly([[-14,y],[14,y],[14,y+tp],[-14,y+tp]],CART):ln(`M-13 ${fx(y)}H13`,"#c9b48a",1.6);
      if(tp>.3) g+=arrow([0,top+2],[0,top-12],"var(--sun-d)",2.6)+arrow([0,bot-2],[0,bot+11],"var(--sun-d)",2.6);
      return g+ln("M0 -60V-44","rgba(60,40,30,.45)",1.6,'stroke-dasharray="2 3"')+ci(0,-60,2.8,"var(--sun)")+ci(0,-44,2.8,"var(--sun)"); };
    const SPN=(()=>{ const r=rng(11), N=[], E=[]; for(let j=0;j<7;j++) for(let i=0;i<6;i++) N.push([-35+i*14+(r()-.5)*6,-84+j*12.4+(r()-.5)*5]);
      for(let j=0;j<7;j++) for(let i=0;i<6;i++){ const a=j*6+i; if(i<5) E.push([a,a+1,r()]); if(j<6) E.push([a,a+6,r()]); if(i<5&&j<6&&(i+j)%2) E.push([a,a+7,r()]); } return {N,E}; })();
    const spongy=m=>{ const keep=.4+.6*cl((m-.5)/.45), wd=1+2.4*cl((m-.45)/.55);
      return pa("M-46-98H46V-2H-46Z",BON)+pa("M-40-92H40V-8H-40Z","#f6d6c4")+SPN.E.filter(e=>e[2]<keep).map(([a,b])=>ln(seg(SPN.N[a],SPN.N[b]),"#c9b48a",wd+2)+ln(seg(SPN.N[a],SPN.N[b]),BON,wd)).join(""); };
    const pit=t=>{ const Y=-52, rx=30, ry=22*hole(t);
      let g=pa(`M-82 ${Y}H82V-4H-82Z`,BON)+[0,1,2].map(i=>ln(`M-80 ${Y+12+i*12}H80`,"rgba(180,150,100,.35)",1.4)).join("")+[[-62,-30],[-40,-16],[52,-36],[66,-14],[-22,-12]].map(([x,y])=>el2(x,y,4,2.2,"#d9b98a",NN)).join("");
      if(t>21) g+=pa(`M${-rx} ${Y}A${rx} 22 0 0 0 ${rx} ${Y}Z`,"#fffaf0");
      if(ry>.5) g+=pa(`M${-rx} ${Y}A${rx} ${fx(ry)} 0 0 0 ${rx} ${Y}Z`,"#f8ddd4");
      if(t<26){ const cy=Y+ry*.4-9; g+=el2(0,cy,22,11,"#b9a0e6")+[-12,-4,4,12].map(x=>ci(x,fx(cy),2.6,"#6c52a6",NN)).join(""); }
      if(t>18&&t<118) g+=[20,50,90,130,160].map(a=>{ const x=Math.cos(a*RAD)*(rx-4), y=Y+Math.sin(a*RAD)*Math.max(0,ry-4)-3; return el2(fx(x),fx(y),5.5,3.6,"#9fd4ac")+ci(fx(x),fx(y),1.5,"#3b8152",NN); }).join("");
      return g; };
    return {id:"bone",title:"살아 있는 뼈",sub:"뼈는 단단한 돌이 아니라 날마다 고쳐 짓는 살아 있는 기관이에요.",legend:EX,key:"뼈 치밀뼈 해면뼈 골수 파골세포 조골세포 칼슘 골절 성장판 골다공증",
      init:()=>({step:0,sel:0,k:55,day:0,ca:700,wk:0,age:8,age2:30,man:0,life:0}),
      acts:{dig:(S)=>{ if(S.day>=120) S.day=0; S.day=Math.min(120,S.day+2); return S.day<120; }},
      goals:[["뼈 속의 세 층",0],["속이 빈 기둥의 힘",1],["깎고 다시 짓기",2],["칼슘 은행",3],["부러진 뼈가 붙는 순서",4],["끝에서 자라는 뼈",5],["나이와 뼈의 양",6],["쓰면 튼튼해지는 뼈",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["어른 뼈","206개쯤",0],["몸무게 중 뼈","15% 안팎",1]];
        if(s===1){ const r=ratio(S.k/100); return [["뼈 양","같아요",0],["굽힘에 버팀",f2(r.z)+"배",1],["덜 휘는 정도",f2(r.i)+"배",1]]; }
        if(s===2) return [["날짜",S.day+"일째",1],["구덩이 깊이",Math.round(hole(S.day)*100)+"%",1]];
        if(s===3){ const n=bank(S.ca); return [["핏속 칼슘","늘 비슷해요",0],["뼈 은행",n<0?`하루 ${-n}mg 꺼내요`:"꺼내지 않아요",1]]; }
        if(s===4) return [["지난 시간",S.wk?S.wk+"주":"바로",0],["단계",STG[stg(S.wk)],1],["버티는 힘",power(S.wk)+"%",1]];
        if(s===5) return [["나이",S.age+"살",0],["뼈 길이",`4살의 ${f2(hgt(S.age)/103)}배`,1],["성장판",S.age<17?"열려 있어요":"닫혔어요",1]];
        if(s===6) return [["뼈 양",mass(S.age2,S.man)+"%",1],["가장 많을 때","30살 무렵",0]];
        return [["뼈의 변화",["6% 안팎 줄어요","그대로예요","더 두꺼워요"][S.life],1]]; },
      steps:[
        {n:"뼈 속",k:"개념",h:"뼈는 살아 있는 기관이에요",
         b:`<p>뼈는 돌처럼 보여도 핏줄과 신경이 지나가고 세포가 사는 <b>살아 있는 기관</b>이에요. 어른 몸에는 206개쯤 있어요.</p>`,
         c:S=>ctl(picks("어디를 볼까요?","sel",PART,S.sel))+`<p>${DESC[S.sel]}</p>`,
         r:`아기는 뼈가 300개 가까이 되는데, 자라면서 몇몇이 붙어 206개쯤이 돼요. 몸무게의 15% 안팎이 뼈예요.`,
         scene:S=>{ const f=part("figure","fig",-250,0,{at:[["leg",1]]}), b=part("boneO","bn",-30,0,{w:60,d:50,h:240,cut:1}), t=part("body3Tube","tb",200,0,{w:110,d:110,h:70,R:52,r:27}), on=i=>S.sel===i?"sun":"mute";
           return {B:[f,b,t],L:[under(f,"다리의 긴뼈"),tag(b,"lb1",26,-88,"해면뼈",{tone:on(1)}),tag(b,"lb2",24,-56,"골수",{tone:on(2)}),tag(b,"lb0",22,-28,"겉뼈",{tone:on(0)}),under(t,"가운데를 자른 면",{tone:S.sel===1?"mute":"sun"})]}; }},
        {n:"빈 기둥",k:"직접 해보기",h:"속이 비어야 더 잘 버텨요",legend:SIM,
         b:`<p>같은 양의 뼈로 기둥을 만들어요. 속을 비우면 기둥이 굵어져요. 휘게 하는 힘은 주로 <b>바깥쪽 살</b>이 버티기 때문에 속 빈 기둥이 더 세요.</p>`,
         c:S=>{ const r=ratio(S.k/100); return ctl(range("속 지름 ÷ 바깥 지름","k",S.k,0,80,5,S.k+"%","꽉 찬 기둥","아주 얇은 벽"))+`<p>굽힘에 버티는 힘 <b>${f2(r.z)}배</b>, 덜 휘는 정도 <b>${f2(r.i)}배</b>예요. ${S.k>=70?"다만 벽이 너무 얇으면 깡통처럼 찌그러져요.":S.k>=45?"실제 긴뼈의 속이 이쯤이에요.":S.k?"속을 더 비워 보세요.":"아직 속이 꽉 차 있어요."}</p>`; },
         r:`버티는 힘은 (1+k²) ÷ √(1−k²)배로 셈해요(k는 지름의 비율). 넙다리뼈 같은 긴뼈는 속 지름이 바깥 지름의 절반 남짓이에요.`,
         scene:S=>{ const k=S.k/100, R0=34, R=R0/Math.sqrt(1-k*k), r=ratio(k), a=part("body3Tube","t0",-160,0,{w:R0*2+4,d:R0*2+4,h:110,R:R0,r:0}), b=part("body3Tube","t1",90,0,{w:R*2+4,d:R*2+4,h:110,R,r:k*R});
           return {B:[a,b],L:[under(a,"꽉 찬 기둥 · 1배"),under(b,`속 빈 기둥 · ${f2(r.z)}배`,{tone:"sun"}),above(a,"같은 뼈 양",{tone:"mute"})],V:[[-200,-60,0],[170,80,120]]}; }},
        {n:"새로 짓기",k:"직접 해보기",h:"깎는 세포와 짓는 세포",
         b:`<p>뼈 표면에서는 늘 공사가 벌어져요. <b>파골세포</b>가 낡은 뼈를 녹여 구덩이를 파면, <b>조골세포</b>가 와서 새 뼈로 메워요.</p>`,
         c:S=>ctl(playBtn("dig","공사 지켜보기",60)+GAP+range("날짜","day",S.day,0,120,1,S.day+"일째","0일","120일"))+`<p>${S.day<21?"파골세포가 산으로 뼈를 녹이며 파 내려가요. 2~3주면 다 파요.":S.day<30?"다 판 자리에 조골세포가 모여들어요.":S.day<120?"조골세포가 새 뼈의 바탕을 깔고, 거기에 칼슘이 붙어 단단해져요.":"석 달쯤 지나 구덩이가 새 뼈로 다 찼어요."}</p>`,
         r:`어른 뼈대는 이렇게 해마다 10%쯤 새로 바뀌어요. 그래서 10년쯤이면 거의 새 뼈대가 돼요.`,
         scene:S=>{ const p=pic("pit",0,0,pit(S.day),{w:260,d:100,h:190}), L=[tag(p,"old",-64,-24,"낡은 뼈")];
           if(S.day<118) L.push(tag(p,"cell",0,-82,S.day<21?"뼈를 깎는 세포":"뼈를 짓는 세포",{tone:"sun"})); if(S.day>40) L.push(tag(p,"new",34,-38,"새 뼈",{tone:"ok"}));
           return {B:[p],L}; }},
        {n:"칼슘 은행",k:"직접 해보기",h:"뼈는 칼슘을 맡겨 두는 은행이에요",
         b:`<p>몸속 칼슘의 99%가 뼈와 이에 있어요. 신경과 근육이 일하려면 핏속 칼슘이 늘 일정해야 해서, 모자라면 <b>뼈에서 꺼내</b> 채워요.</p>`,
         c:S=>{ const n=bank(S.ca); return ctl(range("하루에 먹는 칼슘","ca",S.ca,200,1400,50,S.ca+"mg","적게","많이"))+`<p>${n<0?`뼈에서 하루 <b>${-n}mg</b>씩 꺼내요. 한 해면 ${num(-n*.365)}g, 뼈 속 칼슘 1kg의 ${f1(-n*.0365)}%예요.`:"모자라지 않아요. 남는 것은 뼈에 맡기거나 몸 밖으로 내보내요."}</p>`; },
         r:`먹은 칼슘의 30%가 몸에 들어오고 날마다 210mg이 빠져나간다고 둔 예시예요. 실제로는 모자라면 장이 더 많이 흡수해서 버텨요.`,
         scene:S=>{ const n=bank(S.ca), a=part("bowl","food",-280,0,{c:"#f2e6c9"}), v=part("vessel","vs",-50,0,{w:200}), b=part("boneO","bk",200,0,{w:50,d:44,h:180}), t=part("sugar","caT",-50,0,{z:62,text:"Ca",fs:26,m:"#fff3c4"});
           return {B:[a,v,b,t],L:[under(a,`먹은 칼슘 ${S.ca}mg`),under(v,"핏속 칼슘: 늘 비슷",{tone:"sun"}),under(b,n<0?`꺼내 씀 −${-n}mg`:"넉넉해요",{tone:n<0?"bad":"ok"})],W:[{...link(a,v),flow:go2(1.6,"sun")},{...link(v,b),flow:{...go2(n<0?1.2:2,n<0?"bad":"sun"),rev:n<0?1:0}}]}; }},
        {n:"부러지면",k:"직접 해보기",h:"부러진 뼈가 다시 붙는 순서",
         b:`<p>뼈는 흉터 대신 <b>원래 뼈로</b> 다시 붙는 몇 안 되는 조직이에요. 시간을 움직이며 붙는 순서를 보세요.</p>`,
         c:S=>ctl(range("부러진 뒤","wk",S.wk,0,26,1,S.wk?S.wk+"주":"바로","0주","26주"))+`<p>${["<b>피떡</b>이 끊어진 자리를 메우고, 청소하는 세포가 모여요.","<b>물렁한 덧뼈</b>가 두 끝을 이어요. 아직 쉽게 휘어요.","물렁한 덧뼈에 칼슘이 쌓여 <b>단단한 덧뼈</b>가 돼요. 혹처럼 불룩해요.","몇 달에서 몇 해 동안 <b>다듬기</b>를 해요. 불룩한 혹이 깎여 원래 모양에 가까워져요."][stg(S.wk)]}</p>`,
         r:`어른의 긴뼈는 붙기까지 흔히 6~12주가 걸리고 어린이는 더 빨라요. 두 끝이 흔들리면 덧뼈가 뼈로 잘 바뀌지 않아서 움직이지 않게 고정해요.`,
         scene:S=>{ const p=pic("brk",-80,0,fracture(S.wk),{w:90,d:70,h:230}), s=power(S.wk), b=part("bar","str",170,0,{w:56,d:56,h:8+s*1.5,m:s<50?"sun":"acc"});
           return {B:[p,b],L:[tag(p,"stg",30,-52,STG[stg(S.wk)],{tone:"sun"}),under(p,"부러진 긴뼈"),above(b,`버티는 힘 ${s}%`),under(b,"원래 뼈 = 100%")]}; }},
        {n:"성장판",k:"직접 해보기",h:"뼈는 양쪽 끝에서 길어져요",
         b:`<p>어린이 긴뼈의 양 끝 가까이에는 물렁뼈로 된 <b>성장판</b>이 있어요. 이곳 세포가 늘어 쌓이고, 아래쪽부터 단단한 뼈로 바뀌며 뼈가 길어져요.</p>`,
         c:S=>ctl(range("나이","age",S.age,4,20,1,S.age+"살","4살","20살"))+`<p>${S.age<17?`가운데 두 점 사이는 그대로인데 뼈는 4살 때보다 <b>${Math.round((hgt(S.age)/103-1)*100)}%</b> 길어졌어요. 뼈는 <b>끝에서</b> 자라요.`:"성장판이 단단한 뼈로 바뀌어 닫혔어요. 이제 길이는 더 자라지 않아요."}</p>`,
         r:`자라는 뼈에 두 점을 박아 두고 지켜본 옛 실험에서도 점 사이는 그대로였어요. 판이 닫히는 나이는 사람마다 달라요.`,
         scene:S=>{ const p=pic("gp",-60,0,plates(S.age),{w:90,d:70,h:250}), H=hgt(S.age), k=part("figure","kid",170,0,{h:Math.round(230*H/174)}), top=-52-29*H/103;
           return {B:[p,k],L:[tag(p,"pl",30,top+8,S.age<17?"성장판":"닫힌 성장판",{tone:S.age<17?"sun":"mute"}),tag(p,"mk",30,-52,"두 점 사이 그대로"),under(k,S.age+"살")]}; }},
        {n:"나이 들면",k:"직접 해보기",h:"30살 무렵이 꼭대기예요",
         b:`<p>뼈의 양은 자라면서 늘어 30살 무렵 가장 많아요. 그 뒤로는 짓기보다 깎기가 조금씩 많아져 해면뼈의 기둥이 가늘어지고 끊겨요.</p>`,
         c:S=>{ const m=mass(S.age2,S.man); return ctl(picks("","man",["여자","남자"],S.man)+range("나이","age2",S.age2,10,90,5,S.age2+"살","10살","90살"))+`<p>가장 많을 때의 <b>${m}%</b>예요.${m<75&&S.age2>40?" 구멍이 커져 잘 부러지는 <b>뼈엉성증</b>(골다공증)에 가까워요.":!S.man&&S.age2>=50&&S.age2<=60?" 폐경 뒤 몇 해는 에스트로겐이 줄어 빨리 줄어요.":S.age2<30?" 아직 쌓는 중이에요.":""}</p>`; },
         r:`평균을 단순하게 그린 예시예요. 꼭대기 높이와 줄어드는 빠르기는 유전, 먹는 것, 움직임, 호르몬에 따라 사람마다 많이 달라요.`,
         scene:S=>{ const v=seq(9,i=>mass(10+i*10,S.man)), at=Math.min(8,Math.round((S.age2-10)/10)), p=pic("spn",-270,0,spongy(mass(S.age2,S.man)/100),{w:150,d:110,h:210}), B=chart(v,{x:-40,y:30,sp:44,w:30,d:44,unit:1.3,id:"bm",lag:15,tone:i=>i===at?"sun":"acc"});
           return {B:[p,...B],L:[under(p,"해면뼈 확대"),above(B[at],`${S.age2}살 ${mass(S.age2,S.man)}%`,{tone:"sun"}),under(B[0],"10살"),under(B[8],"90살")]}; }},
        {n:"쓰면 튼튼",k:"직접 해보기",h:"힘을 받는 뼈가 두꺼워져요",
         b:`<p>뼈 속에 박힌 <b>뼈세포</b>는 뼈가 휘고 눌리는 것을 느껴요. 힘을 자주 받으면 짓는 세포를 부르고, 힘이 없으면 깎는 세포가 더 일해요.</p>`,
         c:S=>ctl(picks("어떤 생활일까요?","life",LIFE.map(x=>x.n),S.life))+`<p>${LIFE[S.life].t}</p>`,
         r:`우주인 연구에서 엉덩이뼈는 한 달에 1~1.5%쯤 줄었어요. 오래 누워만 지내도 비슷한 일이 생겨요.`,
         scene:S=>{ const L=LIFE[S.life], f=part("figure","fig",-270,0,{m:S.life===0?"#e6ecf3":undefined,at:[[S.life===2?"arm":"leg",1]]}), a=part("body3Tube","t0",-60,0,{w:84,d:84,h:110,R:40,r:22}), b=part("body3Tube","t1",150,0,{w:L.R*2+4,d:L.R*2+4,h:110,R:L.R,r:L.r});
           return {B:[f,a,b],L:[under(f,L.n),under(a,L.a),under(b,L.b,{tone:"sun"})]}; }}
      ]};
  })();

  /* ───── 팔, 근육 마디, 근육 자른 면 (근육과 관절 레슨이 함께 써요) ───── */
  // 옆에서 본 오른팔. ang 팔꿈치 굽힘(0 늘어뜨림, 90 수평), kg 손의 무게, ab·at 이두근·삼두근이 일하는지, big 이두근이 굵어진 정도, fb·fw 힘 화살표 길이
  // 1칸 = 0.625cm (위팔 48칸 = 30cm, 팔꿈치에서 손까지 52.8칸 = 33cm, 이두근이 붙은 자리 6.4칸 = 4cm)
  const ARM=(o={})=>{ const ph=(o.ang??90)*RAD, u=[Math.sin(ph),Math.cos(ph)], S=[-26,-104], E=[-26,-56], at=k=>add(E,u,k), H=at(52.8), Ob=[-18,-99], Ib=at(o.ins??6.4), Ot=[-35,-98], It=add(E,u,-3.6);
    const Lb=dist(Ob,Ib), Lt=dist(Ot,It), tb=(5.2+(o.big||0)*6)*Math.sqrt(44/Lb)*(1+.2*(o.ab?1:0)), tt=4.6*Math.sqrt(43/Lt)*(1+.2*(o.at?1:0));
    const b0=mid(Ob,Ib,.16), b1=mid(Ob,Ib,.8), t0=mid(Ot,It,.12), t1=mid(Ot,It,.8);
    let g=ln(`M${q(S)}L${q(E)}L${q(H)}`,SKN,26,'opacity=".38"');
    if(o.kg) g+=dot(H,6+o.kg*.9,"#5b6c8a")+dot(H,(6+o.kg*.9)*.5,"#8796b0",NN);
    g+=rodS(S,E,7,BON)+dot(S,7.5,BON)+dot(E,5.5,BON)+rodS(E,at(46),5.5,BON)+dot(at(46),3.5,BON);
    g+=rodS(Ot,t0,1.8,TEN)+rodS(t1,It,1.8,TEN)+belly(t0,t1,tt,o.at?MUS:MUSL)+rodS(Ob,b0,1.8,TEN)+rodS(b1,Ib,1.8,TEN)+belly(b0,b1,tb,o.ab?MUS:MUSL)+dot(H,6.5,SKN);
    if(o.fb) g+=arrow(Ib,add(Ib,[(Ob[0]-Ib[0])/Lb,(Ob[1]-Ib[1])/Lb],o.fb),"var(--sun-d)",3.2);
    if(o.fw) g+=arrow(add(H,[0,1],9),add(H,[0,1],9+o.fw),"#5d86cf",3.2);
    return {g,Lb,Lt,mb:mid(b0,b1),mt:mid(t0,t1),H,E,Ib}; };
  // 근육 마디(사르코미어). s 길이(µm), att 머리가 잡음, ca 칼슘이 나옴, store 칼슘이 창고에
  const FIB=(o={})=>{ const s=o.s??2.4, U=26, z=s*U/2, th=Math.min(.8,s/2-.03)*U, TH=[-78,-58,-38,-18], TK=[-68,-48,-28];
    let g=pa("M-54-100H54V-91H-54Z",o.store?"#e4d6f5":"#f1ebf8")+(o.store?seq(12,i=>ci(fx(-48+i*8.7),-95.5,1.8,GOLD,NN)).join(""):"")+pa(`M${fx(-z-3)} -88H${fx(z+3)}V-8H${fx(-z-3)}Z`,"#fdf1ef",NN);
    for(const y of TH) g+=ln(`M${fx(-z)} ${y}h${U}M${fx(z)} ${y}h${-U}`,"#3f8f8b",3);
    for(const y of TK){ g+=rodS([-th,y],[th,y],4.4,"#e58a7c"); for(let x=-th+2;x<=th-2;x+=4.6){ if(Math.abs(x)<3) continue; const dir=x<0?-1:1, over=Math.abs(x)>=z-U, up=Math.round(x/4.6)%2?-1:1;
      g+=o.att&&over?ln(`M${fx(x)} ${y+up*2}L${fx(x+dir*3)} ${y+up*9}`,"#b13d33",1.9):ln(`M${fx(x)} ${y+up*2}l${dir*2.6} ${up*3.4}`,"#b13d33",1.6); } }
    for(const x of [-z,z]) g+=ln(`M${fx(x)} -86l-3 6${"l6 7l-6 7".repeat(5)}l3 6`,"#6c52a6",2.6);
    if(o.ca) for(let i=0;i<16;i++) g+=ci(fx(-z+6+((i*37)%100)/100*(2*z-12)),TH[i%4]+((i*7)%3-1)*3.5,1.9,GOLD,NN);
    return g; };
  // 근육 자른 면: 섬유 150개쯤. col(i) 섬유 색, rk 섬유 굵기 배율
  const PTS=(()=>{ const r=rng(21), A=[]; for(let j=-7;j<=7;j++) for(let i=-7;i<=7;i++){ const x=i*6.2+(j%2?3.1:0), y=j*5.4; if(x*x+y*y<=40*40) A.push([x,-50+y,r()]); } return A.sort((a,b)=>a[2]-b[2]); })();
  const CROSS=(col,rk=1)=>ci(0,-50,46,"#f6d2c9")+PTS.map(([x,y],i)=>ci(fx(x),fx(y),fx(2.6*rk),col(i),'class="k"')).join("");

  /* ═════════ 근육이 줄어드는 법 ═════════ */
  const MUSCLE=(()=>{
    const KIND=["뼈대근","심장근","민무늬근"], KT=["내 마음대로 움직여요. 현미경으로 보면 줄무늬가 있어요. 몸무게의 30~40%쯤이에요.","줄무늬가 있지만 저절로 뛰어요. 평생 쉬지 않아도 잘 지치지 않아요.","줄무늬가 없고, 저절로 천천히 오래 오므려요. 음식을 밀고 핏줄 굵기를 바꿔요."];
    const cm=v=>f1(Math.round(v*.625*10)/10)+"cm", A0=ARM({ang:20});
    // 길이-힘 곡선: 개구리 근육의 고전 실험 모양 (µm, 최대 힘의 몫)
    const GC=[[1.27,0],[1.67,.8],[2,1],[2.25,1],[3.65,0]], force=s=>{ if(s<=GC[0][0]||s>=GC[4][0]) return 0; for(let i=1;i<GC.length;i++) if(s<=GC[i][0]) return GC[i-1][1]+(GC[i][1]-GC[i-1][1])*(s-GC[i-1][0])/(GC[i][0]-GC[i-1][0]); return 0; };
    const SIG=[{s:2.6,ca:0,st:1,att:0},{s:2.1,ca:1,st:0,att:1},{s:2.6,ca:0,st:1,att:0},{s:2.1,ca:1,st:0,att:1}], SIGT=["칼슘은 창고에 있고 머리는 실을 놓고 있어요. 근육이 느슨해요.","칼슘이 나오자 머리가 잡고, 당기고, 놓기를 되풀이해요. 한 번 놓을 때마다 <b>ATP</b>를 하나 써요.","펌프가 ATP를 써서 칼슘을 창고로 되돌려요. 머리가 실을 놓고 근육이 풀려요.","ATP가 없으면 머리가 실을 놓지 못해 그대로 굳어요. 숨진 뒤 몸이 굳는 까닭이에요."];
    const SZ=[10,16,26,41,66,105,168,268], TOT=700, CUM=SZ.map((_,i)=>SZ.slice(0,i+1).reduce((a,b)=>a+b,0)), UNIT=PTS.map((_,i)=>CUM.findIndex(c=>c/TOT>(i+.5)/PTS.length));
    const pick=w=>{ const k=w<=0?0:CUM.findIndex(c=>c>=w/100*TOT-1e-9)+1; return {k,f:k?Math.round(CUM[k-1]/TOT*100):0,next:k<8?Math.round(SZ[k]/TOT*100):0}; };
    const tired=(sl,t)=>Math.round(100*(sl*Math.exp(-t/40)+(1-sl)*1.6*Math.exp(-t))/1.6);
    const rohm=p=>{ const f=p/100; return Math.max(.1,-1.5+2.1/f-.6/(f*f)+.1/(f*f*f)); }, tm=m=>m<1?Math.round(m*60)+"초":f1(Math.round(m*10)/10)+"분";
    const gain=w=>{ const n=12*(1-Math.exp(-w/2.5)), z=w<=3?0:.9*(w-3); return {n:Math.round(n),z:Math.round(z),t:Math.round(n)+Math.round(z)}; };
    const swatch=k=>{ let g=pa("M-44-94H44V-6H-44Z","#fbeae6");
      if(k===0) for(let j=0;j<4;j++){ const y=-86+j*20; g+=pa(`M-40 ${y}H40V${y+16}H-40Z`,"#e58a7c")+seq(16,i=>ln(`M${-38+i*5} ${y+1}V${y+15}`,"#b13d33",1.4)).join("")+el2(-20+j*12,y+8,4,2.4,"#7d5bbd",NN); }
      else if(k===1) for(let j=0;j<4;j++){ const y=-86+j*20; g+=pa(`M-40 ${y}H-4L2 ${y+8}H40V${y+16}H6L0 ${y+8}H-40Z`,"#e9938a")+seq(14,i=>ln(`M${-37+i*5.6} ${y+2}V${y+14}`,"#b13d33",1.2)).join("")+ln(`M${-14+j*6} ${y}V${y+16}`,"#6c3a33",2.6)+el2(-26+j*14,y+8,3.6,2.4,"#7d5bbd",NN); }
      else for(let j=0;j<5;j++) for(let i=0;i<3;i++){ const x=-28+i*28+(j%2)*12-6, y=-84+j*17; g+=pa(`M${x-16} ${y}C${x-6} ${y-7} ${x+6} ${y-7} ${x+16} ${y}C${x+6} ${y+7} ${x-6} ${y+7} ${x-16} ${y}Z`,"#ec9f94")+el2(x,y,3.6,2,"#7d5bbd",NN); }
      return g; };
    return {id:"muscle",title:"근육이 줄어드는 법",sub:"가는 실과 굵은 실이 미끄러져 겹치면 근육이 짧아져요.",legend:EX,key:"근육 뼈대근 이두근 삼두근 액틴 마이오신 칼슘 ATP 운동 단위 속근 지근 근비대 피로",
      init:()=>({step:0,kind:0,ang:90,pa:90,dir:1,sl:220,sig:0,want:30,slow:50,hold:50,ht:0,wk:0}), enter:S=>{ S.ht=0; },
      changed:(S,k)=>{ if(k==="ang"){ if(S.ang!==S.pa) S.dir=S.ang>S.pa?1:-1; S.pa=S.ang; } if(k==="hold") S.ht=0; },
      acts:{tire:(S,dt)=>{ const T=rohm(S.hold)*60; if(S.ht>=T) S.ht=0; S.ht=Math.min(T,S.ht+dt*40); return S.ht<T; }},
      goals:[["세 가지 근육",0],["당기기만 하는 짝",1],["미끄러져 겹치는 실",2],["칼슘 신호",3],["묶음으로 힘 고르기",4],["빠른 섬유와 느린 섬유",5],["지치는 까닭",6],["굵어지는 까닭",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["뼈대근","600개가 넘어요",0],["마음대로",S.kind?"안 돼요":"움직여요",1]];
        if(s===1){ const a=ARM({ang:S.ang}); return [["이두근 길이",cm(a.Lb),1],["삼두근 길이",cm(a.Lt),1]]; }
        if(s===2) return [["마디 길이",(S.sl/100).toFixed(2)+"µm",0],["낼 수 있는 힘",Math.round(force(S.sl/100)*100)+"%",1]];
        if(s===3) return [["칼슘",["창고에","실 곁에","창고로","실 곁에"][S.sig],1],["머리",["놓음","잡고 당김","놓음","잡은 채 굳음"][S.sig],1]];
        if(s===4){ const p=pick(S.want); return [["켜진 묶음",p.k+" / 8",1],["실제 힘",p.f+"%",1]]; }
        if(s===5) return [["처음 힘",tired(S.slow/100,0)+"%",1],["3분 뒤",tired(S.slow/100,3)+"%",1]];
        if(s===6) return [["버틸 수 있는 시간",tm(rohm(S.hold)),1],["지난 시간",tm(S.ht/60),0]];
        const g=gain(S.wk); return [["늘어난 힘",g.t+"%",1],["섬유 굵기",f2(Math.sqrt(1+g.z/100))+"배",1]]; },
      steps:[
        {n:"세 가지",k:"개념",h:"근육은 세 가지예요",
         b:`<p>몸을 움직이는 근육은 뼈에 붙은 <b>뼈대근</b>이에요. 심장은 <b>심장근</b>, 위와 핏줄 벽은 <b>민무늬근</b>으로 되어 있어요.</p>`,
         c:S=>ctl(picks("어떤 근육을 볼까요?","kind",KIND,S.kind))+`<p>${KT[S.kind]}</p>`,
         r:`이 레슨에서는 뼈대근을 살펴봐요. 뼈대근은 600개가 넘고, 힘줄로 뼈에 붙어 있어요.`,
         scene:S=>{ const f=part("figure","fig",-250,0,{at:[[["arm","chest","belly"][S.kind],1]]}), o=S.kind===0?part("muscleO","m0",20,0,{h:200,s:.3}):S.kind===1?part("heartO","m1",20,0,{w:100,d:80,h:150}):part("stomachO","m2",20,0,{w:100,d:70,h:150}), w=pic("sw",230,0,swatch(S.kind),{w:130,d:100,h:140});
           return {B:[f,o,w],L:[under(f,"몸"),under(o,["팔의 이두근","심장","위"][S.kind],{tone:"sun"}),under(w,"현미경으로 보면")]}; }},
        {n:"당기기만",k:"직접 해보기",h:"근육은 당기기만 해요",
         b:`<p>근육은 줄어들며 당길 수는 있어도 밀지는 못해요. 그래서 반대쪽에서 당기는 <b>짝</b>이 있어요. 팔을 굽혔다 펴 보세요.</p>`,
         c:S=>{ const a=ARM({ang:S.ang}); return ctl(range("팔꿈치 굽힘","ang",S.ang,20,150,5,S.ang+"°","폄","굽힘"))+`<p>${S.dir>0?"굽힐 때는 앞쪽 <b>이두근</b>이 줄며 당기고, 뒤쪽 삼두근은 늘어나요.":"펼 때는 뒤쪽 <b>삼두근</b>이 줄며 당기고, 앞쪽 이두근은 늘어나요."} 다 폈을 때보다 이두근이 ${cm(A0.Lb-a.Lb)} 짧아요.</p>`; },
         r:`이두근은 팔꿈치 바로 아래에 붙어 있어요. 그래서 근육이 몇 cm만 줄어도 손은 크게 움직여요.`,
         scene:S=>{ const a=ARM({ang:S.ang,ab:S.dir>0,at:S.dir<0}), p=pic("arm",0,0,a.g,{w:120,d:80,h:270});
           return {B:[p],L:[tag(p,"lbB",a.mb[0]+30,a.mb[1],"이두근",{tone:S.dir>0?"sun":"mute"}),tag(p,"lbT",a.mt[0]-30,a.mt[1],"삼두근",{tone:S.dir<0?"sun":"mute"}),tag(p,"lbE",a.E[0]-26,a.E[1]+14,"팔꿈치")]}; }},
        {n:"겹치는 실",k:"직접 해보기",h:"가는 실이 미끄러져 겹쳐요",legend:SIM,
         b:`<p>근육 섬유 속에는 굵은 실(<b>마이오신</b>)과 가는 실(<b>액틴</b>)이 번갈아 있어요. 굵은 실의 머리가 가는 실을 가운데로 당기면 마디가 짧아져요.</p>`,
         c:S=>{ const s=S.sl/100, f=force(s); return ctl(range("마디 길이","sl",S.sl,130,370,5,s.toFixed(2)+"µm","짧게","길게"))+`<p>낼 수 있는 힘은 최대의 <b>${Math.round(f*100)}%</b>예요. ${s>=3.6?"실이 거의 안 겹쳐서 잡을 머리가 없어요.":s>=2&&s<=2.25?"모든 머리가 가는 실을 잡을 수 있어 가장 세요.":s<2?"가는 실끼리 겹치고 부딪혀서 오히려 힘이 줄어요.":"겹친 만큼의 머리만 실을 잡을 수 있어요."}</p>`; },
         r:`개구리 근육으로 잰 고전 실험의 모양이에요. 근육은 너무 늘거나 너무 줄었을 때보다 중간 길이에서 가장 센 힘을 내요.`,
         scene:S=>{ const s=S.sl/100, p=pic("fib",-130,-40,FIB({s}),{w:150,d:80,h:200}), at=Math.round((Math.min(3.7,Math.max(1.3,s))-1.3)/.2), B=chart(seq(13,i=>Math.round(force(1.3+i*.2)*100)),{x:-40,y:120,sp:26,w:18,d:30,unit:1.1,id:"fl",lag:10,tone:i=>i===at?"sun":"acc"});
           return {B:[p,...B],L:[tag(p,"lA",0,-108,"가는 실(액틴)"),tag(p,"lK",-58,-52,"굵은 실(마이오신)"),above(B[at],`${(1.3+at*.2).toFixed(1)}µm · ${Math.round(force(1.3+at*.2)*100)}%`,{tone:"sun"})]}; }},
        {n:"칼슘 신호",k:"직접 해보기",h:"칼슘이 자물쇠를 풀어요",
         b:`<p>쉴 때는 가는 실의 붙을 자리가 덮여 있어요. 신경 신호가 오면 섬유 속 창고에서 <b>칼슘</b>이 쏟아져 덮개를 치우고, 머리가 실을 잡아요.</p>`,
         c:S=>ctl(picks("어떤 때일까요?","sig",["쉬는 중","신호가 옴","신호가 그침","ATP가 바닥남"],S.sig))+`<p>${SIGT[S.sig]}</p>`,
         r:`칼슘이 붙어 덮개를 옮기는 단백질을 트로포닌이라고 해요. 신호가 그치면 칼슘은 곧 창고로 거둬들여져요.`,
         scene:S=>{ const g=SIG[S.sig], n=part("neuronO","nv",-280,0,{on:S.sig===1}), p=pic("fib",-10,0,FIB({s:g.s,att:g.att,ca:g.ca,store:g.st}),{w:150,d:80,h:200}), c=part("chip","atp",250,0,{w:80,d:80,h:30,text:"ATP",fs:20,st:S.sig===3?"off":"ok"});
           return {B:[n,p,c],L:[under(n,S.sig===1?"신호가 와요":"신경",{tone:S.sig===1?"sun":"mute"}),tag(p,"st",0,-108,"칼슘 창고"),under(c,S.sig===3?"ATP 없음":"ATP",{tone:S.sig===3?"bad":"mute"})],W:[{...link(n,p),flow:S.sig===1?go2(1,"sun"):null}]}; }},
        {n:"묶음",k:"직접 해보기",h:"작은 묶음부터 켜서 힘을 골라요",legend:SIM,
         b:`<p>신경 세포 하나가 근육 섬유 여럿을 한 묶음으로 맡아요. 이를 <b>운동 단위</b>라고 해요. 약한 힘이 필요하면 작은 묶음부터 켜요.</p>`,
         c:S=>{ const p=pick(S.want); return ctl(range("내고 싶은 힘","want",S.want,0,100,5,S.want+"%","깃털 들기","힘껏"))+`<p>${p.k?`작은 묶음부터 <b>${p.k}개</b>를 켜서 ${p.f}%를 내요. ${p.next?`다음 묶음을 켜면 ${p.next}%가 더해져요.`:"모든 묶음을 다 켰어요."}`:"아무 묶음도 켜지 않았어요."}${p.k&&p.k<=3?" 약할 때는 힘을 잘게 고를 수 있어요.":""}</p>`; },
         r:`눈을 움직이는 근육은 한 묶음이 섬유 십여 개뿐이고, 다리의 큰 근육은 천 개가 넘기도 해요. 같은 묶음도 신호를 자주 보내면 더 세져요.`,
         scene:S=>{ const p=pick(S.want), c=pic("cs",-150,0,CROSS(i=>UNIT[i]<p.k?(UNIT[i]===p.k-1?"#f2c14e":MUS):"#f7e6e2"),{w:150,d:110,h:190}), B=chart(SZ,{x:40,y:30,sp:36,w:24,d:34,unit:.5,id:"mu",lag:20,tone:i=>i<p.k?(i===p.k-1?"sun":"acc"):"off"});
           return {B:[c,...B],L:[under(c,"근육 자른 면"),under(B[0],"작은 묶음"),under(B[7],"큰 묶음")]}; }},
        {n:"빠른 섬유",k:"직접 해보기",h:"빠른 섬유와 오래가는 섬유",
         b:`<p><b>느린 섬유</b>는 산소를 잘 써서 붉고 오래가요. <b>빠른 섬유</b>는 세고 빠르지만 금방 지쳐요. 닭 다리살이 붉고 가슴살이 흰 것도 이 차이예요.</p>`,
         c:S=>{ const a=tired(S.slow/100,0), b=tired(S.slow/100,3); return ctl(range("느린 섬유의 몫","slow",S.slow,20,80,5,S.slow+"%","단거리 선수","마라톤 선수"))+`<p>있는 힘껏 버티면 처음 힘은 <b>${a}%</b>, 3분 뒤에는 <b>${b}%</b>예요. ${S.slow>=60?"덜 세도 오래 버텨요.":S.slow<=35?"처음엔 세지만 빨리 줄어요.":"둘이 고르게 섞였어요."}</p>`; },
         r:`보통 사람은 반반쯤이고, 단거리 선수는 빠른 섬유가, 마라톤 선수는 느린 섬유가 많은 편이에요. 이 몫은 타고나는 부분이 커요.`,
         scene:S=>{ const n=Math.round(S.slow/100*PTS.length), c=pic("cs",-200,0,CROSS(i=>i<n?"#b13d33":"#f6d3cb"),{w:150,d:110,h:190}), B=chart(seq(11,t=>tired(S.slow/100,t)),{x:-20,y:30,sp:32,w:22,d:34,unit:1.5,id:"ft",lag:15,tone:t=>t===0||t===3?"sun":"acc"});
           return {B:[c,...B],L:[under(c,"붉은 점이 느린 섬유"),above(B[0],"처음",{tone:"sun"}),above(B[3],"3분 뒤",{tone:"sun"}),under(B[10],"10분 뒤")]}; }},
        {n:"지치는 까닭",k:"직접 해보기",h:"세게 쥘수록 빨리 지쳐요",legend:SIM,
         b:`<p>아령을 든 채 버텨 볼까요? 근육이 세게 오므리면 속 핏줄이 눌려 <b>산소</b>가 덜 와요. 찌꺼기가 쌓이고 칼슘 신호도 약해져 힘이 빠져요.</p>`,
         c:S=>{ const T=rohm(S.hold); return ctl(range("최대 힘의 몇 %로 버틸까요?","hold",S.hold,15,100,5,S.hold+"%","살짝","있는 힘껏")+GAP+playBtn("tire","버텨 보기 (빨리 감기)",16))+`<p>약 <b>${tm(T)}</b> 버틸 수 있어요. ${S.hold>=50?"핏줄이 거의 막혀 산소 없이 버텨요.":S.hold<=20?"핏줄이 열려 있어 꽤 오래 가요.":"핏줄이 반쯤 눌려요."}${S.ht>=T*60-.01&&S.ht>0?" 이제 팔이 내려가요.":""}</p>`; },
         r:`실험으로 맞춘 로메르트 곡선으로 셈했어요. 흔히 젖산 탓이라고 하지만 젖산 자체는 주된 까닭이 아니라는 연구가 많아요.`,
         scene:S=>{ const T=rohm(S.hold)*60, pr=S.ht/T, ang=90-28*cl((pr-.85)/.15), a=ARM({ang,kg:5,ab:1}), p=pic("arm",-110,0,a.g,{w:120,d:80,h:260}), op=1-cl((S.hold-15)/45)*.88, v=part("vessel","vs",190,0,{w:160,open:op});
           return {B:[p,v],L:[tag(p,"lbB",a.mb[0]+30,a.mb[1],"이두근"),under(v,op<.3?"눌린 핏줄":"근육으로 가는 핏줄",{tone:op<.3?"bad":"mute"})],W:[{...link(v,p),flow:op>.15?go2(2.2-op,"bad",op>.5?3:2):null}],V:[[-260,-60,0],[260,100,250]]}; }},
        {n:"굵어지기",k:"직접 해보기",h:"근육은 쉬는 동안 굵어져요",legend:EX,
         b:`<p>힘든 일을 하면 섬유에 아주 작은 손상이 생겨요. 쉬는 동안 단백질을 더 쌓아 섬유가 <b>굵어져요</b>. 섬유 수는 거의 늘지 않아요.</p>`,
         c:S=>{ const g=gain(S.wk); return ctl(range("꾸준히 힘쓴 기간","wk",S.wk,0,16,1,S.wk+"주","시작","16주"))+`<p>${S.wk?`힘이 <b>${g.t}%</b> 늘었어요. 그중 ${g.n}%는 신경이 묶음을 더 잘 모아 쓰게 된 몫, ${g.z}%는 섬유가 굵어진 몫이에요.${S.wk<4?" 처음 몇 주는 주로 신경이 배워요.":""}`:"아직 시작하기 전이에요."}</p>`; },
         r:`늘어나는 정도와 빠르기는 나이, 타고난 몸, 먹는 것, 잠에 따라 크게 달라요. 쓰지 않으면 다시 가늘어져요.`,
         scene:S=>{ const g=gain(S.wk), c=pic("cs",-190,0,CROSS(()=>MUS,Math.sqrt(1+g.z/100)),{w:150,d:110,h:190}), a=ARM({ang:110,big:g.z/100*2,ab:1}), p=pic("arm",120,0,a.g,{w:120,d:80,h:250});
           return {B:[c,p],L:[under(c,"섬유 수는 그대로"),tag(p,"lbB",a.mb[0]+30,a.mb[1],"이두근",{tone:"sun"})]}; }}
      ]};
  })();

  /* ═════════ 관절과 지레 ═════════ */
  const JOINT=(()=>{
    const ACC="var(--acc)", RED="#d9574a", BLU="#5d86cf";
    const arcD=(c,r,a0,a1)=>{ const p=a=>[c[0]+r*Math.sin(a*RAD),c[1]-r*Math.cos(a*RAD)]; return `M${q(p(a0))}A${r} ${r} 0 0 1 ${q(p(a1))}`; };
    const arcA=(c,r,a0,a1)=>{ const e=[c[0]+r*Math.sin(a1*RAD),c[1]-r*Math.cos(a1*RAD)], tg=[Math.cos(a1*RAD),Math.sin(a1*RAD)], n=[-tg[1],tg[0]]; return ln(arcD(c,r,a0,a1-6),ACC,2.6,'stroke-dasharray="4 4"')+poly([add(e,tg,4),add(add(e,tg,-5),n,4.5),add(add(e,tg,-5),n,-4.5)],ACC); };
    const ring=(c,rx,ry,col=ACC,w=2.4)=>ln(`M${fx(c[0]-rx)} ${fx(c[1])}A${rx} ${ry} 0 1 0 ${fx(c[0]+rx)} ${fx(c[1])}A${rx} ${ry} 0 1 0 ${fx(c[0]-rx)} ${fx(c[1])}`,col,w,'stroke-dasharray="4 4"');
    const KIND=["경첩","절구","회전","안장"], KT=["<b>경첩 관절</b>은 문처럼 한 방향으로만 접혀요. 팔꿈치와 무릎이 이래요.","<b>절구 관절</b>은 공이 오목한 그릇에 앉아 여러 방향으로 돌아요. 어깨와 엉덩이예요.","<b>회전 관절</b>은 기둥 둘레를 고리가 돌아요. 고개를 좌우로 돌리는 목뼈가 이래요.","<b>안장 관절</b>은 말안장 둘이 엇갈려 앞뒤와 옆으로 움직여요. 엄지 뿌리가 이래요."], KX=["팔꿈치 · 무릎","어깨 · 엉덩이","첫째·둘째 목뼈","엄지 뿌리"], KN=["1가지","여러 방향","1가지(돌리기)","2가지"];
    const JNT=(k,a)=>{ const J=[0,-52], t=a*RAD, end=add(J,[Math.sin(t),-Math.cos(t)],40); let g="";
      if(k===2){ const c=[0,-62], th=a*RAD, pr=[Math.cos(th),Math.sin(th)*.35]; g+=rodS([0,-4],[0,-82],11,BON)+dot([0,-84],6,BON)+ln(`M-21 -62A21 7 0 0 1 21 -62`,INK,9)+ln(`M-21 -62A21 7 0 0 1 21 -62`,BON,6);
        g+=rodS(add(c,pr,20),add(c,pr,46),9,BON)+ln(`M21 -62A21 7 0 0 1 -21 -62`,INK,9)+ln(`M21 -62A21 7 0 0 1 -21 -62`,BON,6)+ring([0,-92],24,7)+poly([[24,-92],[19,-98],[29,-98]],ACC); return g; }
      g+=rodS([0,-4],[0,k===1?-36:-40],12,BON);
      if(k===0) g+=rodS(J,end,10,BON)+el2(0,-52,15,11,CART)+el2(0,-52,13,9,BON)+ln("M-13 -52H13","#c9b48a",1.6)+arcA(J,32,4,86);
      if(k===1) g+=pa("M-16 -50A16 16 0 0 0 16 -50L12 -50A12 12 0 0 1 -12 -50Z",BON)+rodS(J,end,10,BON)+ci(0,-52,12.5,CART)+ci(0,-52,11,BON)+arcA(J,32,-40,86)+ring(mid(J,end,.7),12,4);
      if(k===3) g+=pa("M-14 -40Q0 -50 14 -40L14 -36H-14Z",CART)+`<g transform="rotate(${fx(a)} 0 -46)">`+rodS([0,-50],[0,-92],11,BON)+pa("M-14 -48Q0 -40 14 -48L14 -54H-14Z",BON)+"</g>"+arcA([0,-46],34,4,86)+ln("M-30 -60Q-36 -46 -30 -32",ACC,2.6,'stroke-dasharray="4 4"')+poly([[-30,-32],[-36,-38],[-26,-39]],ACC);
      return g; };
    // 관절 단면: 위 뼈 끝과 아래 뼈 그릇, 물렁뼈, 관절액, 주머니
    const JX=()=>pa("M-26 -74C-36 -62 -36 -40 -26 -28L26 -28C36 -40 36 -62 26 -74Z","#fbe6e1",NN)+el2(0,-50,20,6,"#bfe0f0")+pa("M-19 -100V-64C-19 -46 19 -46 19 -64V-100Z",CART)+pa("M-17 -100V-66C-17 -51 17 -51 17 -66V-100Z",BON)+pa("M-24 -4V-34C-24 -44 -12 -48 0 -48C12 -48 24 -44 24 -34V-4Z",CART)+pa("M-24 -4V-32C-24 -41 -12 -45 0 -45C12 -45 24 -41 24 -32V-4Z",BON)+ln("M-26 -74C-36 -62 -36 -40 -26 -28M26 -74C36 -62 36 -40 26 -28","#c27a6c",3);
    const SURF=[{n:"나무 위 나무",mu:.3,a:"#d6b27b",b:"#e8cc98"},{n:"얼음 위 얼음",mu:.03,a:"#cfeaf7",b:"#e6f5fc"},{n:"관절 물렁뼈",mu:.003,a:CART,b:"#e3f2fa"}], W70=686;
    const FR=i=>{ const s=SURF[i], F=W70*s.mu; let g=pa("M-50 -30H50V-14H-50Z",s.a)+pa("M-30 -60H6V-31H-30Z",s.b)+arrow([-12,-86],[-12,-63],BLU,3)+arrow([8,-45],[8+Math.max(4,F*.3),-45],"var(--sun-d)",3.4);
      if(i===0) g+=[-46,-20,10,34].map(x=>ln(`M${x} -24q6 -3 12 0`,"#a9844f",1.4)).join("");
      if(i===1) g+=ln("M-44 -26l10 -2M14 -25l12 -2M-24 -52l8 -2","#fff",2);
      if(i===2) g+=seq(9,j=>el2(-28+j*4.2,-31,2.2,1.4,"#9fd3f5",NN)).join("");
      return g; };
    const forceKg=(kg,cm)=>(kg*33+1.6*15)/cm;
    // 지레: 받침점 f, 힘 e(위나 아래), 짐 l
    const LV=[{f:-6,e:-36,ed:1,l:32,n:"고개 들기",c:"1종",o:"힘-받침점-짐",t:"<b>받침점이 가운데</b>예요. 머리는 목뼈 위에 얹혀 있고, 뒷목 근육이 당겨 앞으로 숙어지지 않게 해요."},{f:38,e:-38,ed:-1,l:4,n:"발끝으로 서기",c:"2종",o:"받침점-짐-힘",t:"<b>짐이 가운데</b>예요. 발가락 뿌리가 받침점, 발꿈치 힘줄이 당기고 몸무게는 그 사이에 실려요."},{f:-38,e:-16,ed:-1,l:38,n:"팔꿈치 굽히기",c:"3종",o:"받침점-힘-짐",t:"<b>힘이 가운데</b>예요. 힘은 많이 들지만 손이 빠르고 크게 움직여요. 몸에는 이런 지레가 가장 많아요."}];
    const LEV=i=>{ const L=LV[i]; let g=rodS([-46,-44],[46,-44],5,"#c5ced9")+poly([[L.f,-41],[L.f-9,-24],[L.f+9,-24]],"#8a99ad");
      g+=L.ed>0?arrow([L.e,-76],[L.e,-49],RED,3.4):arrow([L.e,-12],[L.e,-39],RED,3.4); return g+arrow([L.l,-76],[L.l,-49],BLU,3.4); };
    const BODYL=i=>{ if(i===2) return ARM({ang:90,kg:3,ab:1,body:0}).g;
      if(i===0) return rodS([-4,-6],[-4,-50],11,SKN)+belly([-19,-62],[-13,-24],4,MUS)+ci(4,-70,22,SKN)+pa("M24 -74l7 7-7 2Z",SKN)+ci(14,-76,2.2,INK,NN)+ci(-4,-52,3,"var(--sun)")+arrow([-16,-30],[-16,-10],RED,3)+arrow([8,-70],[8,-40],BLU,3);
      return ln("M-34 0H54","#d7beb3",2)+rodS([-6,-100],[-4,-46],13,SKN)+belly([-12,-94],[-12,-66],7,MUS)+rodS([-12,-66],[-18,-40],2.4,TEN)+poly([[-20,-42],[-2,-48],[32,-8],[42,-6],[42,0],[28,0],[-16,-30]],SKN)+ci(36,-3,3,"var(--sun)")+arrow([-18,-46],[-16,-76],RED,3)+arrow([4,-70],[4,-46],BLU,3); };
    // 힘줄을 당겨요: st(%)
    const TND=st=>{ const xm=10+st*4, amp=2.4*Math.max(0,1-st/2), nb=st>=8?5:st>4?Math.round((st-4)/4*5):0, gp=st>=8?2+(st-8)*2:0, cx=(-60+xm)/2, ox=-12;
      const X=x=>fx(x+ox), wave=(y,x0,x1)=>"M"+seq(Math.ceil((x1-x0)/2)+1,i=>{ const x=Math.min(x1,x0+i*2); return X(x)+" "+fx(y+Math.sin(x/3.2)*amp); }).join("L");
      let g=pa(`M${X(-100)} -84H${X(-64)}C${X(-56)} -84 ${X(-56)} -16 ${X(-64)} -16H${X(-100)}Z`,BON)+pa(`M${X(xm)} -50C${X(xm+20)} -76 ${X(xm+56)} -74 ${X(xm+72)} -50C${X(xm+56)} -26 ${X(xm+20)} -24 ${X(xm)} -50Z`,MUS);
      const band=(a,b)=>pa(`M${X(a)} -59H${X(b)}V-41H${X(a)}Z`,TEN); g+=gp?band(-62,cx-gp)+band(cx+gp,xm+4):band(-62,xm+4);
      for(let i=0;i<5;i++){ const y=-56+i*3.5, br=i<nb, gg=gp||2.5; g+=br?ln(wave(y,-60,cx-gg),"#c9a77a",1.4)+ln(wave(y,cx+gg,xm+2),"#c9a77a",1.4):ln(wave(y,-60,xm+2),"#c9a77a",1.4); }
      return {g,cx:cx+ox,xm:xm+ox}; };
    const SPR=th=>.0045*th*th, zone=s=>s<2?0:s<4?1:s<8?2:3, ZN=["펴지는 중","용수철처럼 버팀","군데군데 끊김","끊어짐"], ZC=["#5fa98f","#f2c14e","#e58a3c",RED];
    const ANK=th=>{ const Pv=[0,-40], t=th*RAD, R=p=>rot(add(Pv,p),Pv,t), s=SPR(th), z=zone(s), F=[16,-38], A=R([16,14]), M0=[-16,-38], M=R([-15,14]);
      let g=pa(`M-26 -100H28V-50L${q(R([24,0]))}L${q(R([22,30]))}L${q(R([-20,30]))}L${q(R([-23,0]))}L-26 -50Z`,SKN,'opacity=".4"')+rodS([-8,-100],[-8,-50],15,BON)+dot([-13,-44],7,BON)+rodS([15,-98],[15,-46],6,BON)+dot([16,-40],5,BON);
      g+=poly([R([-13,-6]),R([13,-6]),R([12,2]),R([-12,2])],BON)+pa(`M${q(R([-12,2]))}L${q(R([12,2]))}L${q(R([17,26]))}L${q(R([-15,26]))}Z`,BON)+ln(`M${q(R([-12,6]))}L${q(R([13,6]))}`,"#d9c39b",1.4);
      g+=rodS(M0,M,3,TEN);
      if(z<3) g+=rodS(F,A,4.2,ZC[z]); else g+=rodS(F,mid(F,A,.4),4.2,RED)+rodS(mid(F,A,.62),A,4.2,RED);
      return {g,lig:mid(F,A)}; };
    const BACKM=(al,kg,far)=>{ const a=al*RAD, M=9.8*(40*.28*Math.sin(a)+kg*(.45*Math.sin(a)+(far?.3:.05))), Fm=M/.05; return {Fm,C:Fm+(40+kg)*9.8*Math.cos(a)}; };
    const BACK=(al,kg,far)=>{ const a=al*RAD, v=[Math.sin(a),-Math.cos(a)], nb=[-Math.cos(a),-Math.sin(a)], Hp=[-10,-50], Sh=add(Hp,v,42), hd=add(Sh,v,11), bt=(far?69:9)*RAD, Hd=add(Sh,[Math.sin(bt),Math.cos(bt)],30);
      let g=ln("M-46 0H70","#d7beb3",2)+rodS([-12,-3],Hp,10,PANT)+poly([[-18,-6],[2,-6],[4,0],[-18,0]],"#4a3a35")+rodS(Hp,Sh,17,SHIRT);
      for(let i=6;i>=0;i--) g+=dot(add(add(Hp,v,4+i*5.6),nb,4.5),i?2.4:3.8,i?BON:"var(--sun)");
      g+=rodS(add(add(Hp,v,3),nb,9),add(add(Hp,v,30),nb,9),3.4,MUS)+dot(hd,8.5,SKN)+rodS(Sh,Hd,5,SKN);
      if(kg){ const s=7+kg*.55; g+=poly([[Hd[0]-s/2,Hd[1]],[Hd[0]+s/2,Hd[1]],[Hd[0]+s/2,Hd[1]+s],[Hd[0]-s/2,Hd[1]+s]],"#d6b27b")+ln(`M${fx(Hd[0]-s/2)} ${fx(Hd[1]+s*.35)}H${fx(Hd[0]+s/2)}`,"#a9844f",1.4); }
      return {g:g+dot(Hd,3.4,SKN),mu:add(add(Hp,v,18),nb,9),box:add(Hd,[0,7+kg*.55])}; };
    // 걸음: p는 오른발 주기(%), 왼발은 반 바퀴 늦어요
    const GAIT=p=>{ p=((p%100)+100)%100; const hip=7+18*Math.cos(2*Math.PI*(p-92)/100), knee=5+15*Math.exp(-(((p-15)/9)**2))+57*Math.exp(-(((p-72)/12)**2)), s=hip-knee;
      const fa=p<10?lerp(-s,0,p/10):p<45?0:p<62?lerp(0,35,(p-45)/17):lerp(35,-s,(p-62)/38); return {hip,knee,s,fa}; };
    const grf1=p=>{ p=((p%100)+100)%100; if(p>=60) return 0; const w=cl(Math.min(p/5,(60-p)/5)); return w*(.72+.38*(Math.exp(-(((p-13)/7)**2))+Math.exp(-(((p-47)/7)**2)))); }, grf=p=>grf1(p)+grf1(p+50);
    const LEGS=p=>{ const leg=ph=>{ const G=GAIT(ph), K=[26*Math.sin(G.hip*RAD),26*Math.cos(G.hip*RAD)], A=add(K,[Math.sin(G.s*RAD),Math.cos(G.s*RAD)],25), f=G.fa*RAD, Rf=v=>[v[0]*Math.cos(f)-v[1]*Math.sin(f),v[0]*Math.sin(f)+v[1]*Math.cos(f)]; return {G,K,A,heel:add(A,Rf([-4,4])),toe:add(A,Rf([11,4])),hip:G.hip}; };
      const r=leg(p), l=leg(p+50), dy=-Math.max(r.heel[1],r.toe[1],l.heel[1],l.toe[1]), sh=v=>[v[0],v[1]+dy], H=[0,dy], S=[2,dy-30];
      const draw=(L,c,o)=>`<g opacity="${o}">`+rodS(H,sh(L.K),9,PANT)+rodS(sh(L.K),sh(L.A),7.5,c)+rodS(sh(L.heel),sh(L.toe),5,c)+"</g>";
      const armP=a=>add(S,[Math.sin(a*RAD),Math.cos(a*RAD)],24), up=(L,ph)=>{ const f=grf1(ph); return f>.05?arrow(mid(sh(L.heel),sh(L.toe)),add(mid(sh(L.heel),sh(L.toe)),[0,-1],6+f*26),"var(--sun-d)",3.2):""; };
      return ln("M-50 0H56","#d7beb3",2)+`<g opacity=".55">${rodS(S,armP(.6*r.hip),5,SKN)}</g>`+draw(l,"#e7c3a6",.6)+rodS(H,S,14,SHIRT)+dot([3,dy-41],8.5,SKN)+draw(r,SKN,1)+rodS(S,armP(.6*l.hip),5,SKN)+up(l,p+50)+up(r,p); };
    const PH=p=>p<10?0:p<50?1:p<60?2:3, PHN=["두 발로 딛기","한 발로 버티기","밀어내기","다리 흔들기"], PHT=["두 발이 다 땅에 있어요. 뒤꿈치로 닿으며 몸무게를 받아요.","오른발 하나로 버티는 동안 왼다리가 앞으로 흔들려 나가요.","다시 두 발로 딛고, 오른발 끝으로 땅을 밀어내요.","오른발이 떠서 앞으로 흔들려요. 이때 무릎을 가장 많이 굽혀요."];
    return {id:"joint",title:"관절과 지레",sub:"뼈와 뼈가 만나는 곳에서 근육은 지레를 움직여요.",legend:EX,key:"관절 경첩 절구 물렁뼈 관절액 지레 받침점 인대 힘줄 염좌 허리 걸음",
      init:()=>({step:0,jt:0,ja:40,surf:2,kg:5,ins:1,lv:2,st:1,inv:15,bend:45,lkg:10,far:0,ph:0}),
      acts:{walk:(S,dt)=>{ S.ph=(S.ph+dt*90)%100; }},
      goals:[["관절의 생김새",0],["미끄러운 물렁뼈",1],["팔꿈치 지레의 힘",2],["몸속 지레 세 가지",3],["인대와 힘줄",4],["삐었을 때",5],["허리에 걸리는 힘",6],["걸음 한 번",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["움직이는 방향",KN[S.jt],1],["예",KX[S.jt],0]];
        if(s===1) return [["누르는 힘","686N (70kg)",0],["미는 데 드는 힘",f1(Math.round(W70*SURF[S.surf].mu*10)/10)+"N",1]];
        if(s===2){ const d=[3,4,5][S.ins], F=forceKg(S.kg,d); return [["이두근이 당기는 힘",num(F*9.8)+"N",1],["손에 든 무게의",S.kg?f1(Math.round(F/S.kg*10)/10)+"배":"–",1]]; }
        if(s===3) return [["순서",LV[S.lv].o,1],["종류",LV[S.lv].c+" 지레",0]];
        if(s===4) return [["늘어난 정도",S.st+"%",1],["상태",ZN[zone(S.st)],1]];
        if(s===5){ const v=SPR(S.inv); return [["꺾인 각도",S.inv+"°",0],["인대가 늘어난 정도",f1(Math.round(v*10)/10)+"%",1]]; }
        if(s===6){ const b=BACKM(S.bend,S.lkg,S.far); return [["허리 근육이 당기는 힘",num(b.Fm)+"N",1],["허리뼈를 누르는 힘",num(b.C)+"N",1]]; }
        const p=Math.floor(S.ph); return [["오른발",p<60?"딛는 중":"흔드는 중",1],["땅을 누르는 힘",`몸무게의 ${f1(Math.round(grf(p)*10)/10)}배`,1]]; },
      steps:[
        {n:"생김새",k:"직접 해보기",h:"관절마다 움직이는 방향이 달라요",
         b:`<p>뼈와 뼈가 만나 움직이는 곳이 <b>관절</b>이에요. 맞물린 생김새에 따라 움직일 수 있는 방향이 달라요. 골라서 돌려 보세요.</p>`,
         c:S=>ctl(picks("어떤 관절일까요?","jt",KIND,S.jt)+range("돌리기","ja",S.ja,0,90,5,S.ja+"°","0°","90°"))+`<p>${KT[S.jt]}</p>`,
         r:`어깨는 가장 넓게 움직이는 대신 잘 빠지는 관절이기도 해요. 그릇이 얕아서 근육과 힘줄이 둘레를 붙잡아 줘요.`,
         scene:S=>{ const p=pic("jt",0,0,JNT(S.jt,S.ja),{w:100,d:80,h:230}); return {B:[p],L:[under(p,KX[S.jt],{tone:"sun"}),tag(p,"dir",S.jt===2?40:44,S.jt===2?-100:-86,"움직이는 방향 "+KN[S.jt])],V:[[-150,0,0],[150,0,240]]}; }},
        {n:"물렁뼈",k:"직접 해보기",h:"얼음보다 미끄러운 관절",
         b:`<p>뼈 끝은 매끈한 <b>관절 물렁뼈</b>로 덮여 있고, 그 사이를 <b>관절액</b>이 채워요. 70kg으로 누르며 미끄러뜨리는 힘을 견줘 보세요.</p>`,
         c:S=>{ const s=SURF[S.surf], F=Math.round(W70*s.mu*10)/10; return ctl(picks("무엇끼리 미끄러질까요?","surf",SURF.map(x=>x.n),S.surf))+`<p>미는 힘 = 누르는 힘 × 마찰 계수 = 686N × ${s.mu} = <b>${f1(F)}N</b>이에요.${S.surf===2?" 얼음끼리보다도 열 배쯤 덜 들어요.":""}</p>`; },
         r:`물렁뼈에는 핏줄이 없어요. 걸을 때 눌렸다 펴지며 스펀지처럼 관절액을 빨아들여 영양을 얻어요. 그래서 한번 닳으면 잘 되살아나지 않아요.`,
         scene:S=>{ const j=pic("jx",-170,0,JX(),{w:100,d:80,h:200}), f=pic("fr",120,0,FR(S.surf),{w:110,d:80,h:200}), F=Math.round(W70*SURF[S.surf].mu*10)/10;
           return {B:[j,f],L:[tag(j,"c1",34,-66,"물렁뼈",{tone:"sun"}),tag(j,"c2",-40,-50,"관절액"),tag(j,"c3",36,-30,"관절 주머니"),under(f,SURF[S.surf].n),tag(f,"fN",Math.min(60,20+F*.3),-62,f1(F)+"N",{tone:"sun"}),tag(f,"wN",-12,-96,"686N")]}; }},
        {n:"팔꿈치 지레",k:"직접 해보기",h:"이두근은 짐보다 훨씬 세게 당겨요",legend:SIM,
         b:`<p>아래팔은 <b>지레</b>예요. 팔꿈치가 받침점이고 이두근은 그 가까이에 붙어 있어서, 짐보다 훨씬 큰 힘을 내야 해요.</p>`,
         c:S=>{ const d=[3,4,5][S.ins], F=forceKg(S.kg,d); return ctl(range("손에 든 무게","kg",S.kg,0,10,1,S.kg+"kg","0kg","10kg")+picks("이두근이 붙은 자리(팔꿈치에서)","ins",["3cm","4cm","5cm"],S.ins))+`<p>(${S.kg}kg×33cm + 아래팔 1.6kg×15cm) ÷ ${d}cm = <b>${num(F)}kg</b>의 무게만큼 당겨요. 대신 손은 근육보다 ${f1(Math.round(33/d*10)/10)}배 빨리 움직여요.</p>`; },
         r:`아래팔을 수평으로 든 때를 셈했어요. 길이와 무게는 어른의 흔한 값이고 사람마다 달라요.`,
         scene:S=>{ const d=[3,4,5][S.ins], F=forceKg(S.kg,d), a=ARM({ang:90,kg:S.kg,ins:d*1.6,ab:1,big:Math.min(.5,F/400),fb:Math.min(62,10+F*.45),fw:S.kg?4+S.kg*3:0}), p=pic("arm",0,0,a.g,{w:120,d:80,h:270});
           return {B:[p],L:[tag(p,"lbB",a.mb[0]+32,a.mb[1]-4,`이두근 ${num(F)}kg`,{tone:"sun"}),tag(p,"lbE",a.E[0]-24,a.E[1]+16,"받침점"),tag(p,"lbH",a.H[0]+8,a.H[1]+(S.kg?20+S.kg*3:16),S.kg?`짐 ${S.kg}kg`:"빈손")]}; }},
        {n:"지레 세 가지",k:"직접 해보기",h:"몸속에는 세 가지 지레가 있어요",
         b:`<p>지레는 받침점, 힘, 짐이 놓인 순서에 따라 세 가지예요. 고개, 발끝으로 서기, 팔꿈치를 골라 순서를 견줘 보세요.</p>`,
         c:S=>ctl(picks("어디를 볼까요?","lv",LV.map(x=>x.n),S.lv))+`<p>${LV[S.lv].t}</p>`,
         r:`몸의 지레는 대부분 힘을 아끼기보다 빠르고 크게 움직이도록 생겼어요. 그 대신 근육이 큰 힘을 내요. 발끝으로 서기는 흔히 2종 지레로 설명해요.`,
         scene:S=>{ const L=LV[S.lv], b=pic("bd",-170,0,BODYL(S.lv),{w:110,d:80,h:210}), v=pic("lv",130,0,LEV(S.lv),{w:110,d:80,h:200});
           return {B:[b,v],L:[under(b,L.n),tag(v,"lf",L.f,-58,"받침점"),tag(v,"le",L.e,L.ed>0?-84:-4,"힘(근육)",{tone:"bad"}),tag(v,"ll",L.l,-84,"짐(무게)",{tone:"acc"}),under(v,L.c+" 지레",{tone:"sun"})]}; }},
        {n:"인대와 힘줄",k:"직접 해보기",h:"질긴 끈이 뼈를 묶어요",
         b:`<p><b>힘줄</b>은 근육을 뼈에, <b>인대</b>는 뼈를 뼈에 묶는 질긴 끈이에요. 둘 다 콜라겐 실이 물결처럼 접혀 있어요. 당겨 보세요.</p>`,
         c:S=>ctl(range("늘어난 정도","st",S.st,0,10,.5,S.st+"%","그대로","10%"))+`<p>${["접힌 물결이 펴지는 중이라 작은 힘에도 쉽게 늘어요.","실이 곧게 펴져 용수철처럼 버텨요. 놓으면 원래대로 돌아와요.","실이 군데군데 끊어지기 시작해요. 놓아도 조금 늘어난 채로 남아요.","끈이 끊어졌어요."][zone(S.st)]}</p>`,
         r:`발꿈치 힘줄(아킬레스건)은 달릴 때 몸무게의 여러 배를 받아요. 늘었다 돌아오는 힘을 다음 걸음에 되돌려 써요. 늘어나는 한계는 흔히 드는 어림값이에요.`,
         scene:S=>{ const t=TND(S.st), p=pic("td",0,0,t.g,{w:300,d:80,h:150}); return {B:[p],L:[tag(p,"tb",-94,-96,"뼈"),tag(p,"tt",t.cx,-70,"힘줄 · "+ZN[zone(S.st)],{tone:zone(S.st)>1?"bad":"sun"}),tag(p,"tm",t.xm+36,-26,"근육")]}; }},
        {n:"삐었을 때",k:"직접 해보기",h:"발목이 안쪽으로 꺾이면",
         b:`<p>발목을 <b>삐는 것</b>은 인대가 갑자기 늘어나거나 찢어지는 일이에요. 흔히 발바닥이 안쪽으로 꺾이며 바깥쪽 인대가 당겨져요.</p>`,
         c:S=>{ const v=SPR(S.inv); return ctl(range("안쪽으로 꺾인 각도","inv",S.inv,0,45,5,S.inv+"°","0°","45°"))+`<p>바깥쪽 인대가 <b>${f1(Math.round(v*10)/10)}%</b> 늘어났어요. ${["아무 일 없어요.","늘었다가 돌아와요.","실 일부가 끊겨 붓고 아파요.","인대가 끊어질 수 있어요."][zone(v)]}</p>`; },
         r:`붓는 것은 다친 자리로 피와 물이 모이기 때문이에요. 인대는 핏줄이 적어 낫는 데 몇 주가 걸려요. 디딜 수 없을 만큼 아프면 병원에서 살펴봐요.`,
         scene:S=>{ const a=ANK(S.inv), p=pic("ak",0,0,a.g,{w:110,d:80,h:220}), z=zone(SPR(S.inv)); return {B:[p],L:[tag(p,"t1",-34,-86,"정강뼈"),tag(p,"t2",38,-86,"종아리뼈"),tag(p,"t3",a.lig[0]+30,a.lig[1]+6,"바깥쪽 인대",{tone:z>1?"bad":"sun"}),under(p,"오른발을 뒤에서 본 모습")],V:[[-150,0,0],[150,0,230]]}; }},
        {n:"허리",k:"직접 해보기",h:"숙여 들면 허리가 무거워져요",legend:SIM,
         b:`<p>허리 근육은 척추 뒤 5cm쯤에서 당기는 짧은 지레예요. 짐이 멀수록 근육이 세게 당기고, 그 힘이 <b>허리뼈를 눌러요</b>.</p>`,
         c:S=>{ const b=BACKM(S.bend,S.lkg,S.far); return ctl(range("숙인 각도","bend",S.bend,0,90,5,S.bend+"°","곧게","90°")+range("짐 무게","lkg",S.lkg,0,20,2,S.lkg+"kg","0kg","20kg")+picks("","far",["짐을 몸 가까이","팔을 뻗어"],S.far))+`<p>허리뼈를 누르는 힘 <b>${num(b.C)}N</b>${b.C>3400?"으로, 흔히 쓰는 안전 기준 3,400N을 넘어요.":`(${num(b.C/9.8)}kg 무게)이에요.`}</p>`; },
         r:`70kg 어른(윗몸 40kg)으로 단순하게 셈했어요.`,
         scene:S=>{ const b=BACKM(S.bend,S.lkg,S.far), f=BACK(S.bend,S.lkg,S.far), p=pic("bk",-90,0,f.g,{w:120,d:80,h:200}), bar=part("bar","cmp",190,0,{w:56,d:56,h:10+b.C/30,m:b.C>3400?"bad":"acc"});
           return {B:[p,bar],L:[tag(p,"mu",f.mu[0]-22,f.mu[1],"허리 근육"),above(bar,num(b.C)+"N",{tone:b.C>3400?"bad":"sun"}),under(bar,"허리뼈를 누르는 힘")],V:[[-250,0,0],[250,0,215]]}; }},
        {n:"걸음 한 번",k:"직접 해보기",h:"걸음 한 번을 쪼개 봐요",legend:EX,
         b:`<p>한 발이 땅에 닿았다가 다시 닿을 때까지를 <b>걸음 주기</b>라고 해요. 60%는 땅을 딛고, 40%는 다리를 앞으로 흔들어요.</p>`,
         c:S=>{ const p=Math.floor(S.ph); return ctl(playBtn("walk","걸어 보기",16)+GAP+range("걸음 주기","ph",p,0,99,1,p+"%","닿음","다시 닿기 전"))+`<p>${PHT[PH(p)]} 땅을 누르는 힘은 몸무게의 <b>${f1(Math.round(grf(p)*10)/10)}배</b>예요.</p>`; },
         r:`걸을 때는 늘 한 발이 땅에 있어요. 뛸 때는 두 발이 다 뜨고, 땅을 누르는 힘이 몸무게의 2~3배가 돼요. 평균 걸음을 흉내 낸 모형이에요.`,
         scene:S=>{ const p=pic("lg",0,0,LEGS(S.ph),{w:110,d:80,h:220}); return {B:[p],L:[under(p,"오른발: "+PHN[PH(Math.floor(S.ph))],{tone:"sun"})],V:[[-150,0,0],[150,0,230]]}; }}
      ]};
  })();

  /* ═════════ 살갗과 체온 ═════════ */
  const SKIN=(()=>{
    const side=(b,id,z,text,o={})=>({id,x:b.x+b.w+26,y:b.y+b.d-26,z,dy:0,text,tone:"mute",...o});
    const bsa=(h,w)=>Math.sqrt(h*w/3600);
    // 표피 세포가 올라가는 그림
    const EPI=day=>{ const ROW=[[0,9,4.5,5.5,"#f3c3ae",1],[1,11,5.5,4.6,"#f3cbb6",1],[2,11,5.5,4.4,"#f3cfba",1],[3,14,7,3.2,"#efd2b6",2],[4,18,9,1.9,"#f1dcc0",0],[5,18,9,1.9,"#f3e2c8",0],[6,18,9,1.9,"#f5e7d0",0]];
      let g=pa("M-52 -8H52V2H-52Z","#f1b4a6")+ln("M-52 -8"+seq(13,i=>`q4 -3 8 0`).join(""),"#d98a7c",1.6);
      for(const [i,sp,rx,ry,c,nu] of ROW){ const y=-15-i*12; for(let x=-46+(i%2)*sp/2;x<=46;x+=sp){ g+=el2(fx(x),y,rx,ry,c); if(nu===1) g+=ci(fx(x),y,1.7,"#8e72c9",NN); if(nu===2) g+=ci(fx(x-2),y,1,"#6b4a3a",NN)+ci(fx(x+2.5),y+.5,1,"#6b4a3a",NN); } }
      const t=Math.min(day,28)/28, x=day>28?(day-28)*1.9:0, y=day>28?-87-(day-28)*1.5:-15-t*72, rx=lerp(4.5,9,t), ry=lerp(5.5,1.9,t), r=day>28?(day-28)*3:0;
      g+=`<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(r)})">`+el2(0,0,fx(rx+.6),fx(ry+.6),"#ffd36a")+(day<22?ci(0,0,fx(1.9*(1-day/22)+.3),"#8e72c9",NN):"")+"</g>";
      return {g,cell:[x,y]}; };
    const SUN=()=>seq(12,i=>{ const a=i*Math.PI/6; return ln(`M${fx(Math.cos(a)*27)} ${fx(-60+Math.sin(a)*27)}L${fx(Math.cos(a)*36)} ${fx(-60+Math.sin(a)*36)}`,"var(--sun-d)",3.4); }).join("")+ci(0,-60,21,"var(--sun)")+ci(-6,-66,6,"rgba(255,255,255,.45)",NN);
    const THERMO=T=>{ const yT=-30-(Math.min(41,T)-36)*12; return pa("M-7 -98C-7 -104 7 -104 7 -98V-24H-7Z","#fff")+ci(0,-16,11,"#d9574a")+pa(`M-3.4 ${fx(yT)}H3.4V-22H-3.4Z`,"#d9574a",NN)+[37,38,39,40].map(v=>{ const y=-30-(v-36)*12; return ln(`M7 ${y}h5`,INK,1.4)+`<text class="w" x="22" y="${y}" font-size="8" style="fill:var(--ink2)">${v}</text>`; }).join(""); };
    const RT=T=>{ const d=33-T, R=4.7*1.8*d, Cv=3.1*1.8*d, Cd=.4*1.8*d, need=90-(R+Cv+Cd+20); return {R:Math.round(R),Cv:Math.round(Cv),Cd:Math.round(Cd),E:Math.round(20+Math.max(0,need)),need:Math.round(need)}; };
    const WORK=[100,300,700], sweat=(w,hum)=>{ const eff=hum?.5:.9, L=w*3600/(2426*eff)/1000; if(L<=1.5) return {L,cool:w,dT:0}; const cool=1500*2426*eff/3600; return {L,cool,dT:(w-cool)*1800/(3470*70)}; };
    const COLD=T=>{ const Ts=33-.35*Math.max(0,28-T), loss=8.2*1.8*(Ts-T)+20, sh=Math.max(0,loss-90); return {Ts,sh:Math.round(sh),tot:Math.round(90+sh)}; };
    const MED=[200,350,800], SKT=["잘 타는 밝은 피부","중간 피부","어두운 피부"], burn=(uv,t)=>MED[t]/(uv*.025), span=s=>s<3600?Math.round(s/60)+"분":f1(Math.round(s/360)/10)+"시간";
    const WD=d=>({c:d<1?1:d<6?1-(d-1)/5*.4:Math.max(0,.6-(d-6)/10),f:cl((d-3)/12),v:cl((d-5)/12),s:cl((d-21)/39)}), wst=d=>d<1?0:d<4?1:d<21?2:3, WN=["멎기","청소","메우기","다듬기"], wpow=d=>Math.round(80/(1+Math.exp(-(d-40)/12)));
    return {id:"skin",title:"살갗과 체온",sub:"살갗은 몸을 감싸는 가장 넓은 기관이자 체온을 맞추는 창이에요.",legend:EX,key:"피부 표피 진피 피하 조직 케라틴 땀 증발 체온 혈관 소름 멜라닌 자외선 상처",
      init:()=>({step:0,ht:170,wt:65,day:0,ta:22,work:1,hum:0,flow:3,cold:16,uv:6,type:1,wd:0}),
      acts:{rise:S=>{ if(S.day>=42) S.day=0; S.day=Math.min(42,S.day+1); return S.day<42; }},
      goals:[["살갗의 세 겹",0],["늘 새로 바뀌는 표피",1],["열이 나가는 네 길",2],["땀이 식히는 힘",3],["핏줄 열고 닫기",4],["떨기와 소름",5],["자외선과 멜라닌",6],["상처가 아무는 순서",7]],
      hud:S=>{ const s=S.step;
        if(s===0){ const a=bsa(S.ht,S.wt); return [["살갗 넓이",f2(a)+"m²",1],["A4 종이로",num(a/.06237)+"장",1]]; }
        if(s===1) return [["날짜",S.day+"일째",1],["노란 세포",S.day<14?"바닥에서 올라가는 중":S.day<28?"납작해지는 중":S.day<42?"죽은 껍질층":"떨어져 나감",1]];
        if(s===2){ const r=RT(S.ta); return [["몸이 만드는 열","90W",0],r.need>8?["땀으로 더 버릴 열",r.need+"W",1]:r.need<-8?["너무 빠지는 열",-r.need+"W",1]:["들고 나는 열","거의 같아요",1]]; }
        if(s===3){ const w=sweat(WORK[S.work],S.hum); return [["필요한 땀",f1(Math.round(w.L*100)/100)+"L/시간",1],["식히는 힘",num(w.cool)+"W",1]]; }
        if(s===4) return [["살갗 피 흐름",(S.flow/10).toFixed(1)+"L/분",1],["나르는 열",num(S.flow/10*189)+"W",1]];
        if(s===5){ const c=COLD(S.cold); return [["살갗 온도",f1(Math.round(c.Ts*10)/10)+"℃",1],["몸이 만드는 열",c.tot+"W",1]]; }
        if(s===6) return [["붉어지기까지",span(burn(S.uv,S.type)),1],["멜라닌",["적어요","중간","많아요"][S.type],0]];
        return [["단계",WN[wst(S.wd)],1],["원래 힘의",wpow(S.wd)+"%",1]]; },
      steps:[
        {n:"세 겹",k:"직접 해보기",h:"살갗은 가장 넓은 기관이에요",legend:SIM,
         b:`<p>살갗은 세 겹이에요. 맨 위 얇은 <b>표피</b>, 질긴 <b>진피</b>, 그 아래 지방이 많은 <b>피하 조직</b>이에요. 키와 몸무게로 살갗 넓이를 셈해 봐요.</p>`,
         c:S=>{ const a=bsa(S.ht,S.wt); return ctl(range("키","ht",S.ht,140,190,5,S.ht+"cm","140cm","190cm")+range("몸무게","wt",S.wt,40,100,5,S.wt+"kg","40kg","100kg"))+`<p>√(${S.ht}×${S.wt}÷3600) = <b>${f2(a)}m²</b>예요. A4 종이 ${num(a/.06237)}장을 펼친 넓이예요.</p>`; },
         r:`모스텔러 식이라는 어림식이에요. 표피는 0.1mm 안팎이고 발바닥은 더 두꺼워요. 진피는 곳에 따라 1~3mm쯤이에요.`,
         scene:S=>{ const f=part("figure","fig",-250,0,{h:Math.round(230*S.ht/175)}), b=part("body3Skin","sk",50,0,{open:.5});
           return {B:[f,b],L:[under(f,`${S.ht}cm · ${S.wt}kg`),side(b,"l0",112,"표피",{tone:"sun"}),side(b,"l1",72,"진피"),side(b,"l2",22,"피하 조직")]}; }},
        {n:"늘 새로",k:"직접 해보기",h:"표피는 바닥에서 새로 올라와요",
         b:`<p>표피 맨 아래 세포가 나뉘어 새 세포를 위로 밀어 올려요. 올라가며 <b>케라틴</b>으로 차고 납작해져 죽은 껍질이 되고, 끝내 떨어져 나가요.</p>`,
         c:S=>ctl(playBtn("rise","노란 세포 따라가기",120)+GAP+range("날짜","day",S.day,0,42,1,S.day+"일째","0일","42일"))+`<p>${S.day<14?"바닥층에서 태어나 위로 밀려 올라가요.":S.day<28?"납작해지며 속을 케라틴으로 채워요. 핵이 사라져요.":S.day<42?"맨 위 죽은 껍질층이에요. 물이 새지 않게 막아 줘요.":"떨어져 나갔어요. 그 자리는 아래에서 올라온 세포가 채워요."}</p>`,
         r:`바닥에서 떨어지기까지 흔히 4~6주쯤 걸리고, 나이와 몸의 자리에 따라 달라요. 그래서 살갗의 겉은 몇 주마다 새것으로 바뀌어요.`,
         scene:S=>{ const e=EPI(S.day), p=pic("ep",0,0,e.g,{w:150,d:90,h:210});
           return {B:[p],L:[tag(p,"e0",-66,-15,"바닥층"),tag(p,"e1",-66,-75,"껍질층"),tag(p,"e2",e.cell[0]+24,e.cell[1]-8,"노란 세포",{tone:"sun"})],V:[[-160,0,0],[160,0,230]]}; }},
        {n:"열의 길",k:"직접 해보기",h:"열은 네 갈래로 빠져나가요",legend:SIM,
         b:`<p>쉬고 있어도 몸은 90W쯤의 열을 내요. 열은 <b>복사</b>, 공기에 실려 가는 <b>대류</b>, 닿아서 옮는 <b>전도</b>, 물이 마르는 <b>증발</b>로 빠져요.</p>`,
         c:S=>{ const r=RT(S.ta); return ctl(range("기온","ta",S.ta,10,40,1,S.ta+"℃","10℃","40℃"))+`<p>${r.need>8?`공기로는 열이 덜 빠져요. 땀을 흘려 <b>${r.need}W</b>를 더 버려야 해요.`:r.need<-8?`열이 <b>${-r.need}W</b>나 너무 빠져요. 몸이 열을 아껴야 해요.`:"만드는 열과 빠지는 열이 거의 맞아요. 가장 편안한 기온이에요."}${S.ta>33?" 공기가 살갗보다 뜨거워 오히려 열이 들어와요.":""}</p>`; },
         r:`옷을 벗고 바람 없는 방에 가만히 있는 어른을 단순하게 셈했어요. 살갗은 33℃, 넓이는 1.8m²로 두었어요.`,
         scene:S=>{ const r=RT(S.ta), v=[r.R,r.Cv,r.Cd,r.E], f=part("figure","fig",-250,0,{at:[["chest",1]]}), B=v.map((x,i)=>part("bar","rt"+i,-10+i*75,40-i*75,{w:48,d:48,h:Math.max(4,Math.abs(x)*.7),m:x<0?"bad":i===3?"sun":"acc",grow:1,delay:i*40})), nm=["복사","대류","전도","증발"], t=i=>`${nm[i]} ${v[i]<0?"−"+(-v[i]):v[i]}W`;
           return {B:[f,...B],L:[under(f,`기온 ${S.ta}℃`),above(B[0],t(0)),under(B[1],t(1)),above(B[2],t(2)),under(B[3],t(3),{tone:"sun"})]}; }},
        {n:"땀의 힘",k:"직접 해보기",h:"땀 1g이 마르면 2,400J을 가져가요",legend:SIM,
         b:`<p>땀 1g이 살갗에서 마르면 약 <b>2,400J</b>의 열을 가져가요. 더운 날 몸이 만든 열을 땀으로 버려 봐요.</p>`,
         c:S=>{ const w=sweat(WORK[S.work],S.hum); return ctl(picks("하는 일","work",["쉬기 100W","걷기 300W","달리기 700W"],S.work)+picks("공기","hum",["건조해요","후덥지근해요"],S.hum))+`<p>필요한 땀은 한 시간에 <b>${f1(Math.round(w.L*100)/100)}L</b>예요.${w.dT?` 땀의 한계(1.5L쯤)를 넘어 30분이면 체온이 <b>${f1(Math.round(w.dT*10)/10)}℃</b> 올라요.`:S.hum?" 땀 절반은 마르지 못하고 흘러내려요.":""}</p>`; },
         r:`공기로는 열이 거의 안 빠지는 더운 날, 70kg 어른으로 셈했어요. 땀의 한계는 사람마다 달라요.`,
         scene:S=>{ const w=sweat(WORK[S.work],S.hum), b=part("body3Skin","sk",-60,0,{sweat:Math.min(12,1+Math.round(w.L*7)),vap:!S.hum,drip:S.hum?Math.min(5,1+Math.round(w.L*2)):0,open:.8,red:.4}), t=pic("th",230,0,THERMO(37+w.dT),{w:70,d:60,h:180});
           return {B:[b,t],L:[above(b,`땀 ${f1(Math.round(w.L*100)/100)}L/시간`,{tone:"sun"}),under(t,w.dT?`30분 뒤 ${f1(Math.round((37+w.dT)*10)/10)}℃`:"37℃ 그대로",{tone:w.dT?"bad":"ok"})]}; }},
        {n:"핏줄 조절",k:"직접 해보기",h:"살갗 핏줄로 열을 날라요",legend:SIM,
         b:`<p>몸속 열은 피가 살갗까지 날라야 빠져요. 더우면 살갗 핏줄을 <b>넓혀</b> 얼굴이 붉어지고, 추우면 <b>좁혀</b> 손발이 하얘져요.</p>`,
         c:S=>{ const L=S.flow/10, W=Math.round(L*189); return ctl(range("살갗으로 가는 피","flow",S.flow,1,60,1,L.toFixed(1)+"L/분","추울 때","아주 더울 때"))+`<p>피가 1분에 ${L.toFixed(1)}L씩 몸속보다 3℃ 찬 살갗을 지나면 <b>${num(W)}W</b>의 열을 날라요. ${L<.5?"열을 몸속에 가두는 중이에요.":L>3?"심장이 뿜는 피의 꽤 큰 몫이 살갗으로 가요.":""}</p>`; },
         r:`편할 때 살갗 피 흐름은 1분에 0.2~0.5L쯤이고, 아주 더우면 6L를 넘기도 해요. 피 1kg을 1℃ 데우는 데 약 3,600J이 들어요.`,
         scene:S=>{ const k=(S.flow-1)/59, h=part("heartO","hr",-270,0,{w:90,d:70,h:130}), b=part("body3Skin","sk",50,0,{open:k,red:k}), W=Math.round(S.flow/10*189);
           return {B:[h,b],L:[under(h,"심장"),above(b,`나르는 열 ${num(W)}W`,{tone:"sun"}),under(b,k<.15?"좁아진 핏줄":k>.5?"넓어진 핏줄":"살갗 핏줄")],W:[{...link(h,b),flow:go2(2.4-k*1.6,"bad",1+Math.round(k*4))}]}; }},
        {n:"떨기와 소름",k:"직접 해보기",h:"추우면 몸을 떨어 열을 만들어요",
         b:`<p>추우면 먼저 핏줄을 좁혀 열을 아껴요. 그래도 모자라면 근육을 잘게 <b>떨어서</b> 열을 만들어요. 털을 세우는 작은 근육이 당겨 <b>소름</b>도 돋아요.</p>`,
         c:S=>{ const c=COLD(S.cold); return ctl(range("기온","cold",S.cold,0,28,1,S.cold+"℃","0℃","28℃"))+`<p>살갗이 ${f1(Math.round(c.Ts*10)/10)}℃로 식어 열을 아껴요.${c.sh>5?` 그래도 모자라 떨어서 <b>${c.sh}W</b>를 더 만들어요. 쉴 때의 ${f1(Math.round(c.tot/9)/10)}배예요.`:" 떨지 않아도 버텨요."}${S.cold<=20?" 소름도 돋았어요.":""}</p>`; },
         r:`털이 많은 동물은 털을 세워 공기층을 두껍게 하지만, 사람의 소름은 거의 흔적만 남았어요. 아기는 갈색 지방을 태워 열을 더 내요.`,
         scene:S=>{ const c=COLD(S.cold), f=part("figure","fig",-250,0,{at:c.sh>5?[["arm",1],["leg",1],["chest",.6]]:[]}), b=part("body3Skin","sk",50,0,{open:cl((c.Ts-23)/10)*.5,goose:S.cold<=20,sk:c.Ts<28?"#f1d8cc":undefined});
           return {B:[f,b],L:[under(f,c.sh>5?"부르르 떨어요":"떨지 않아요",{tone:c.sh>5?"sun":"mute"}),above(b,S.cold<=20?"소름이 돋았어요":"털이 누워 있어요",{tone:S.cold<=20?"sun":"mute"}),under(b,`살갗 ${f1(Math.round(c.Ts*10)/10)}℃`)]}; }},
        {n:"자외선",k:"직접 해보기",h:"멜라닌은 세포의 양산이에요",legend:SIM,
         b:`<p>햇빛의 <b>자외선</b>은 세포 속 DNA를 다치게 해요. 색소 세포가 만든 <b>멜라닌</b>은 세포핵 위에 양산처럼 씌워져요.</p>`,
         c:S=>ctl(range("자외선 지수","uv",S.uv,1,11,1,S.uv,"1 약함","11 아주 강함")+picks("","type",SKT,S.type))+`<p>살갗이 붉어지기까지 약 <b>${span(burn(S.uv,S.type))}</b>이에요. ${S.type===2?"멜라닌이 많아 오래 버텨요.":S.uv>=8?"자외선이 강해 짧은 시간에도 붉어져요.":""}</p>`,
         r:`자외선 지수 1은 살갗을 붉게 하는 세기로 0.025W/m²예요. 붉어지는 정도는 사람마다 크게 달라 어림값이에요.`,
         scene:S=>{ const s=pic("sun",-250,-40,SUN(),{w:80,d:70,h:130,z:60}), b=part("body3Skin","sk",70,0,{mel:[.15,.5,.95][S.type],red:S.uv/11*.5});
           return {B:[s,b],L:[under(s,`자외선 지수 ${S.uv}`,{tone:"sun"}),above(b,`붉어지기까지 ${span(burn(S.uv,S.type))}`,{tone:"sun"}),under(b,SKT[S.type])],W:[{p:[[-215,-40,150],[0,-10,124]],tone:"sun",flow:go2(2.6-S.uv*.15,"sun",1+Math.round(S.uv/3))},{p:[[-215,-30,130],[90,30,124]],tone:"sun",flow:go2(2.6-S.uv*.15,"sun",1+Math.round(S.uv/3))}]}; }},
        {n:"상처",k:"직접 해보기",h:"상처는 네 단계로 아물어요",legend:EX,
         b:`<p>살갗이 베이면 먼저 피가 굳어 틈을 막아요. 그 뒤 청소, 메우기, 다듬기 순서로 아물어요. 날짜를 움직여 보세요.</p>`,
         c:S=>ctl(range("다친 뒤","wd",S.wd,0,60,1,S.wd?S.wd+"일":"바로","0일","60일"))+`<p>${["<b>멎기</b>: 핏줄이 좁아지고 피가 굳어 틈을 막아요. 딱지의 바탕이 돼요.","<b>청소</b>: 흰피톨이 모여 세균과 부서진 조각을 치워요. 붉고 붓고 따뜻해요.","<b>메우기</b>: 새 핏줄과 분홍빛 새살이 틈을 메우고, 가장자리 표피가 기어 와 덮어요.","<b>다듬기</b>: 콜라겐이 다시 짜이며 흉터가 단단하고 옅어져요. 1년 넘게 이어지기도 해요."][wst(S.wd)]}</p>`,
         r:`다듬기가 끝나도 흉터는 원래 살갗 힘의 80%쯤까지만 돌아와요. 붉은 기운이 번지고 열이 나면 병원에서 살펴봐야 해요.`,
         scene:S=>{ const d=S.wd, b=part("body3Skin","sk",-30,0,{cut:WD(d),open:d>=1&&d<10?.8:.5,red:d>=1&&d<8?.35:0}), p=wpow(d), bar=part("bar","sp",250,0,{w:56,d:56,h:6+p*1.6,m:"acc"}), B=[b,bar];
           if(d>=1&&d<7) B.push(part("wbc","w1",-70,-10,{z:122,w:46,d:38,h:58}),part("wbc","w2",10,10,{z:122,w:46,d:38,h:58,m:"acc"}));
           return {B,L:[above(b,WN[wst(d)],{tone:"sun",dy:d>=1&&d<7?-90:-26}),above(bar,`원래 힘의 ${p}%`),under(bar,"흉터가 버티는 힘")]}; }}
      ]};
  })();
  return {BONE,MUSCLE,JOINT,SKIN};
})();
