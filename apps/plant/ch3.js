"use strict";
/* ═════════ 3장 자라고 꽃피우고 열매 맺기 ═════════ */

// ───── 새 부품 세 개: plant3Sprout(싹·줄기·뿌리), plant3Flower(꽃과 열매), plant3Log(나무 그루터기 단면)
{
  const SOIL=["#b79468","#8f6b44","#6f4f31"], BK=["#8b6a47","#6b4d33","#4f3926"], D2R=Math.PI/180;
  const PET={white:["#ffffff","#e9edf2","#cbd5e1"],pink:["#fde1e9","#f4aec4","#d87f9d"],sun:MAT.sun,violet:MAT.violet,red:MAT.bad};
  const q1=v=>v.toFixed(1);
  const ellH=(cx,cy,z,a,b,rot,fill,o="")=>{ const c=Math.cos(rot), s=Math.sin(rot); return pg(Array.from({length:18},(_,i)=>{ const t=i/18*2*Math.PI, u=a*Math.cos(t), v=b*Math.sin(t); return [cx+u*c-v*s,cy+u*s+v*c,z]; }),fill,o); };
  const ellF=(cx,cz,Y,a,b,rot,fill,o="")=>{ const c=Math.cos(rot), s=Math.sin(rot); return pg(Array.from({length:16},(_,i)=>{ const t=i/16*2*Math.PI, u=a*Math.cos(t), v=b*Math.sin(t); return [cx+u*c-v*s,Y,cz+u*s+v*c]; }),fill,o); };
  const ringL=(cx,cy,z,r,c,w)=>{ const [a,b]=P(cx,cy,z); return `<ellipse class="i" cx="${q1(a)}" cy="${q1(b)}" rx="${q1(r*RX)}" ry="${q1(r*RY)}" style="fill:none;stroke:${c};stroke-width:${w}"/>`; };

  // 싹: 흙 단면(앞면)에 씨, 뿌리, 줄기, 잎을 그려요. ang은 어린뿌리가 향한 각도(도), bt는 휘는 정도
  const geom=(w,d,h,o)=>{
    const zt=o.zt??h*.42, sx=w/2, sz=zt-(o.dp??14), bt=o.bt??1, ang=(o.ang??-90)*D2R, sh=o.sh||0, rt=o.rt||0;
    const turn=(a,tg)=>{ let da=Math.atan2(Math.sin(tg-a),Math.cos(tg-a)); if(Math.abs(da)>3.1) da=-Math.PI; return da; };
    const path=(a0,len,tg,k)=>{ const q=[[sx,sz]]; if(len<=0) return {q,st:3.5}; const n=Math.max(1,Math.round(len/3.5)), st=len/n; let a=a0,x=sx,z=sz; for(let i=0;i<n;i++){ a+=turn(a,tg)*k; x+=Math.cos(a)*st; z+=Math.sin(a)*st; q.push([x,z]); } return {q,st}; };
    const root=path(ang,rt,-Math.PI/2,.07*bt).q;
    let sp;
    if(o.lean!==undefined&&sh>0){ const q=[[sx,sz]], n=Math.max(1,Math.round(sh/3.5)), st=sh/n; let x=sx,z=sz; for(let i=0;i<n;i++){ const t=(i+.5)/n, a=Math.PI/2-o.lean*70*D2R*Math.pow(t,1.5); x+=Math.cos(a)*st; z+=Math.sin(a)*st; q.push([x,z]); } sp={q,st}; }
    else sp=path(ang+Math.PI,sh,Math.PI/2,.07*bt);
    const shoot=sp.q, nodes=[], ends=[], br=o.br||[];
    (o.nd||[]).forEach((dist,j)=>{ if(dist>sh+1) return; const [x,z]=shoot[Math.min(shoot.length-1,Math.round(dist/sp.st))], L=(br[j]||0)*34, a=Math.PI/2-(j%2?1:-1)*.95; nodes.push([x,z]); ends.push([x+Math.cos(a)*L,z+Math.sin(a)*L,L,a]); });
    return {zt,sx,sz,root,shoot,nodes,ends,tip:shoot.at(-1)};
  };
  SIZE.plant3Sprout=[140,50,170];
  ART.plant3Sprout=(w,d,h,o)=>{
    const g=geom(w,d,h,o), Y=d, sw=o.sw??1, pale=o.pale, dead=o.dead, SG=dead?["#6b5b3a","#b9a77d"]:pale?["#a99a52","#efe3a0"]:["#2f6b44","#86d39b"], leafC=dead?"#b9a77d":pale?"#efe3a0":"#86d39b";
    const L3=q=>q.map(([x,z])=>[x,Y,z]);
    let s=cube(0,0,0,w,d,g.zt,SOIL);
    for(let i=0;i<10;i++) s+=onF(w*((i*37)%88+4)/100,g.zt*((i*53)%78+6)/100,4,3,Y,"rgba(60,40,20,.35)");
    if(o.rt>0){ const q=L3(g.root); s+=line(q,"#5b4630",6)+line(q,"#f0e2bf",3.8);
      if(o.rt>34) for(const [f,sd] of [[.4,1],[.62,-1]]){ const [x,z]=g.root[Math.round(f*(g.root.length-1))]; s+=line([[x,Y,z],[x+sd*14,Y,z-9]],"#5b4630",4)+line([[x,Y,z],[x+sd*14,Y,z-9]],"#f0e2bf",2.2); }
      if(o.hr){ const n=g.root.length; for(let i=Math.max(1,n-7);i<n-1;i++){ const [x,z]=g.root[i]; for(const sd of [-1,1]) s+=line([[x,Y,z],[x+sd*5,Y,z-1.5]],"#f0e2bf",1.3); } } }
    if(!o.ns){ const rot=(o.ang??-90)*D2R; s+=ellF(g.sx,g.sz,Y,8*sw,5.4*sw,rot,o.wet?"#e1bd82":"#a8794a")+ellF(g.sx+Math.cos(rot)*6*sw,g.sz+Math.sin(rot)*6*sw,Y,2.2,2.2,0,"#5a3d2b",NOL); }
    if(o.sh>0){ const q=L3(g.shoot); s+=line(q,SG[0],8.5)+line(q,SG[1],5.6);
      if(o.cot&&g.shoot.length>8){ const [x,z]=g.shoot[Math.round(g.shoot.length*.3)]; for(const sd of [-1,1]) s+=ellF(x+sd*7,z+1,Y,7,3.6,sd*.4,leafC); }
      g.ends.forEach(([x,z,L,a],j)=>{ const [bx,bz]=g.nodes[j]; if(L>1){ const e=[[bx,Y,bz],[x,Y,z]]; s+=line(e,SG[0],6)+line(e,SG[1],3.6); if(L>8) s+=ellF(x+Math.cos(a)*4,z+Math.sin(a)*4,Y,4+L*.3,2+L*.14,a,leafC); } else if(o.bud!==0) s+=ellF(bx+(j%2?4:-4),bz+2,Y,2.8,2.8,0,SG[0],NOL); });
      const [tx,tz]=g.tip, [px,pz]=g.shoot[Math.max(0,g.shoot.length-2)], ta=Math.atan2(tz-pz,tx-px);
      if(o.tp===0) s+=ellF(tx,tz,Y,5,2.4,ta+Math.PI/2,"#8b6a47");
      else if(o.lf>0){ for(const sd of [-1,1]) s+=ellF(tx+Math.cos(ta+sd*1.5)*o.lf*9+Math.cos(ta)*o.lf*8,tz+Math.sin(ta+sd*1.5)*o.lf*9+Math.sin(ta)*o.lf*8,Y,o.lf*19,o.lf*8.5,ta+sd*.7,leafC); }
      else if(!o.ns||o.bud!==0) s+=ellF(tx,tz,Y,3.4,3.4,0,pale?"#efe3a0":"#c9ea8f"); }
    return s; };
  ART.plant3Sprout.geom=geom;

  // 꽃: 위에서 본 꽃잎, 봉오리, 시든 뒤 자라는 열매. cut이면 반으로 가른 그림
  const flowerCut=(w,d,h,o)=>{
    const cx=w/2, Y=d, G=MAT.green, pet="#f9cdd9", ln=(a,c,k)=>line(a,c,k);
    let s=ln([[cx,Y,0],[cx,Y,h*.24]],"#2f6b44",10)+ln([[cx,Y,0],[cx,Y,h*.24]],"#86d39b",6.500);
    s+=pg([[cx-8,Y,h*.28],[cx-34,Y,h*.44],[cx-64,Y,h*.64],[cx-70,Y,h*.8],[cx-46,Y,h*.74],[cx-22,Y,h*.56]],pet)+pg([[cx+8,Y,h*.28],[cx+34,Y,h*.44],[cx+64,Y,h*.64],[cx+70,Y,h*.8],[cx+46,Y,h*.74],[cx+22,Y,h*.56]],pet);
    s+=pg([[cx-28,Y,h*.22],[cx-48,Y,h*.3],[cx-22,Y,h*.28]],G[1])+pg([[cx+28,Y,h*.22],[cx+48,Y,h*.3],[cx+22,Y,h*.28]],G[1])+pg([[cx-26,Y,h*.22],[cx+26,Y,h*.22],[cx+15,Y,h*.3],[cx-15,Y,h*.3]],G[1]);
    for(const [dx,z] of [[-32,.58],[46,.62]]){ const e=[[cx+Math.sign(dx)*9,Y,h*.32],[cx+dx,Y,h*z]]; s+=ln(e,"#7a6a2a",4)+ellF(cx+dx,h*(z+.025),Y,10,6.500,Math.sign(dx)*.5,MAT.sun[1]); }
    s+=ellF(cx,h*.33,Y,23,28,0,"#cfe8a8")+[-9,0,9].map((a,i)=>ellF(cx+a,h*(.31+(i===1?.05:0)),Y,4.200,5.200,0,"#fff7d6")).join("");
    s+=ln([[cx,Y,h*.46],[cx,Y,h*.78]],"#2f6b44",7.500)+ln([[cx,Y,h*.46],[cx,Y,h*.78]],"#9be0a8",4.500)+ellF(cx,h*.82,Y,11,7,0,"#f2a33a");
    return s; };
  SIZE.plant3Flower=[90,90,150];
  ART.plant3Flower=(w,d,h,o)=>{
    if(o.cut) return flowerCut(w,d,h,o);
    const cx=w/2, cy=d/2, R=Math.min(w,d)*.46, open=o.open??1, fr=o.fr||0, pc=PET[o.pc||"white"]||PET.white, G=MAT.green, hs=h*(open<0?.52:.6), zl=hs+(1-Math.max(0,open))*R*.2;
    let s=cyl(cx,cy,0,3.4,hs,G)+ellH(cx+R*.55,cy-R*.15,hs*.34,R*.55,R*.2,-.35,G[0])+ellH(cx-R*.5,cy+R*.25,hs*.5,R*.5,R*.18,2.7,G[0]);
    if(open<0) return s+ellH(cx+R*.3,cy,hs+2,R*.42,R*.16,-.5,G[0])+ellH(cx-R*.3,cy,hs+4,R*.42,R*.16,2.6,G[0]);
    const pk=fr>0?Math.max(0,1-fr/.25):1;
    if(pk>0){
      if(open<.3&&!fr) s+=cyl(cx,cy,hs,R*.24,R*.5,pc)+ellH(cx,cy,hs+2,R*.3,R*.1,.4,G[1])+ellH(cx,cy,hs+4,R*.3,R*.1,2.2,G[1]);
      else{ const n=o.pn||6, sc=(.25+.75*open)*pk, it=Array.from({length:n},(_,i)=>i/n*2*Math.PI+.3).sort((a,b)=>Math.cos(a)+Math.sin(a)-Math.cos(b)-Math.sin(b));
        for(const t of it){ const r=R*.58*sc; s+=ellH(cx+Math.cos(t)*r,cy+Math.sin(t)*r,zl,R*.46*sc+.5,R*.2*sc+.5,t,pc[0]); }
        s+=disc(cx,cy,zl+1,R*.2*(.55+.45*open)*pk+.5,MAT.sun[0]); } }
    if(fr>0){ const rf=5+fr*R*.5, M=MAT[o.fc||"green"], top=o.sd?["#f6e6b8",M[1],M[2]]:M;
      s+=cyl(cx,cy,hs,rf*.78,rf*.5,M)+cyl(cx,cy,hs+rf*.5,rf,rf,M)+cyl(cx,cy,hs+rf*1.5,rf*.78,rf*.5,top);
      if(o.sd) s+=ellH(cx,cy,hs+rf*2+.5,rf*.26,rf*.4,.4,"#6b4a2a"); else s+=ellH(cx,cy,hs+rf*2+.5,rf*.4,rf*.17,.3,G[1]); }
    return s; };

  // 나무 그루터기 단면: ly면 층(껍질~속), 아니면 나이테. rr은 줄마다 바깥 반지름, ef는 봄나무 몫
  SIZE.plant3Log=[110,110,56];
  ART.plant3Log=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, R=Math.min(w,d)/2-2, k=Math.SQRT1_2, T=h;
    let s=cyl(cx,cy,0,R,h,BK);
    if(o.ly){ const sel=o.sel??-1;
      [[R,"#7a5a3a"],[R*.93,"#e0cd96"],[R*.86,"#86cf8e"],[R*.8,"#ecca92"],[R*.07,"#5a3d2b"]].forEach(([r,c],i)=>{ s+=disc(cx,cy,T,r,c,sel>=0&&sel!==i?'opacity=".35"':""); });
      if(sel>=0){ const rs=[[R*.97,R],[R*.9,R*.93],[R*.83,R*.86],[R*.4,R*.8],[0,R*.07]][sel]; s+=ringL(cx,cy,T+.5,rs[1],"#e5a026",4.500); } }
    else{ const rr=o.rr||[], n=rr.length, ef=o.ef??.62, hw=o.hw??0;
      s+=disc(cx,cy,T,R,"#7a5a3a");
      const no=n>20?NOL:"";
      for(let i=n-1;i>=0;i--){ const r1=rr[i], r0=i?rr[i-1]:0, e=i===n-1&&o.efl!==undefined?o.efl:ef, heart=r1<=hw+.01;
        s+=disc(cx,cy,T,r1,heart?"#a9763f":"#cfa66d",no)+(e>0?disc(cx,cy,T,r0+(r1-r0)*e,heart?"#c9955c":"#f0d9a8",no):""); }
      if(n) s+=disc(cx,cy,T,2.4,"#5a3d2b"); }
    if(o.mk){ s+=line([[cx,cy,T],[cx+R*k,cy-R*k,T]],"rgba(35,33,29,.55)",1.5);
      o.mk.forEach((r,i)=>{ const [a,b]=P(cx+r*k,cy-r*k,T); s+=`<circle cx="${q1(a)}" cy="${q1(b)}" r="3.8" style="fill:${i<(o.mc||0)?"#e8452c":"#fff"}"/>`; }); }
    if(o.ch!==undefined){ const L=Math.sqrt(Math.max(0,R*R-o.ch*o.ch)); s+=line([[cx-L,cy+o.ch,T],[cx+L,cy+o.ch,T]],"rgba(255,176,32,.9)",6); }
    return s; };
}

// ───── 꽃과 씨앗(기존 레슨) 뒤에 이어 붙이는 두 단계: 꽃 이름표, 꽃가루 수
{
  const NAMES=["꽃잎","수술","암술머리","씨방"], TRUE=[0,3,1,2], JOB=["벌과 나비를 불러요.","꽃가루를 만들어요.","꽃가루가 붙는 끈끈한 끝이에요.","자라서 열매가 돼요."];
  const FW=170, FD=40, FH=210, SPOT=[[-62,.74],[0,.33],[46,.62],[0,.84]];
  const nAns=S=>[0,1,2,3].filter(i=>S["a"+i]>=0).length, nOk=S=>[0,1,2,3].filter(i=>S["a"+i]===TRUE[i]).length;
  const NP=[10,100,1000,10000,100000], NT=["10알","100알","1천","1만","10만"], Q=[.03,.0002,.4], WAY=["벌이 옮겨요","바람이 옮겨요","스스로 가루받이"];
  const hit=(n,q)=>1-Math.exp(n*Math.log1p(-q)), pc=p=>p>=.9995?"거의 100%":p<.001?"0.1% 미만":(p*100).toFixed(p<.1?1:0)+"%";
  // 이름 고르기 버튼의 키를 항상 "pk"로 두고, 곳마다 고른 이름은 changed에서 a0~a3에 옮겨 적어요
  KEEP["seed"].changed=(S,k)=>{ if(k==="pk") S["a"+S.fl]=S.pk; else if(k==="fl") S.pk=S["a"+S.fl]; };
  more(KEEP["seed"],{init:{fl:0,pk:-1,a0:-1,a1:-1,a2:-1,a3:-1,pn:2,pm:0},
    goals:[["꽃의 구조 이름 붙이기",0],["꽃가루가 많은 까닭",1]],
    steps:[
      {n:"꽃 이름표",k:"직접 해보기",h:"반으로 가른 꽃에 이름을 붙여요",
       b:`<p>꽃을 반으로 가르면 부분마다 하는 일이 달라요. 번호 표시를 하나씩 골라 알맞은 이름을 붙여 보세요.</p>`,
       c:S=>{ const i=S.fl, a=S["a"+i]; return ctl(picks("살펴볼 곳","fl",["1번","2번","3번","4번"],S.fl)+picks("이 곳의 이름은?","pk",NAMES,a))+`<p>${a<0?"번호를 고르고 이름을 눌러 보세요.":a===TRUE[i]?`맞아요. <b>${NAMES[a]}</b>${a===2?"는":"은"} ${JOB[a]}`:"아니에요. 생김새와 놓인 자리를 다시 살펴봐요."}</p>`; },
       r:`수술 끝의 꽃가루 주머니는 꽃밥이라고 해요.`,
       hud:S=>[["이름을 붙인 곳",nAns(S)+" / 4",0],["맞힌 곳",nOk(S)+" / 4",1]],
       scene:S=>{ const fl=part("plant3Flower","fl",0,0,{w:FW,d:FD,h:FH,cut:1,z:6}), pad=part("pad","pd",0,0,{w:300,d:110,h:6}), L=SPOT.map(([dx,f],i)=>({id:"mk"+i,x:fl.x+FW/2+dx,y:fl.y+FD,z:6+FH*f,dy:0,text:String(i+1),tone:S["a"+i]<0?(i===S.fl?"sun":"mute"):S["a"+i]===TRUE[i]?"ok":"bad"})); return {B:[pad,fl],L,V:[[0,0,240]]}; }},
      {n:"꽃가루 수",k:"직접 해보기",h:"꽃가루는 왜 그렇게 많을까요?",legend:EX,
       b:`<p>꽃가루 한 알이 암술머리에 닿을 <b>확률</b>은 아주 작아요. 그래서 꽃가루를 많이 만들어요.</p>`,
       c:S=>{ const q=Q[S.pm], p=hit(NP[S.pn],q); return ctl(picks("옮기는 방법","pm",WAY,S.pm)+range("만드는 꽃가루","pn",S.pn,0,4,1,big(NP[S.pn])+"알","10알","10만 알"))+`<p>한 알이 닿을 확률이 ${+(q*100).toFixed(2)}%면, 하나라도 닿을 확률은 <b>${pc(p)}</b>${p<.001?"이에요":"예요"}. ${S.pm===1?"바람은 흩어져서 헛되이 날아가요.":S.pm===0?"벌은 꽃을 찾아와요.":"스스로 하면 닿기 쉬워요."}</p>`; },
       r:`소나무는 꽃가루를 아주 많이 만들어 눈에 보일 만큼 날려요.`,
       hud:S=>[["꽃가루",big(NP[S.pn])+"알",0],["하나라도 닿을 확률",pc(hit(NP[S.pn],Q[S.pm])),1]],
       scene:S=>{ const v=NP.map(n=>hit(n,Q[S.pm])), B=chart(v,{x:-110,sp:80,w:40,d:56,unit:170,id:"pp",lag:40,tone:i=>i===S.pn?"sun":"acc"}), f=part("plant3Flower","fl",-270,0,{w:80,d:80,h:130,pc:S.pm===1?"white":"sun",open:1}); return {B:[f,...B],L:[under(f,WAY[S.pm],{tone:"sun"}),above(B[S.pn],pc(v[S.pn]),{tone:"sun"}),...B.map((b,i)=>under(b,NT[i],{tone:"mute",dy:44}))],V:[[160,0,190]]}; }}
    ]});
}

/* ═════════ 씨앗이 깨어나는 순간 ═════════ */
const GERM=(()=>{
  const ellp=(cx,cy,a,b,rot=0,n=26)=>Array.from({length:n},(_,i)=>{ const t=i/n*2*Math.PI, u=a*Math.cos(t), v=b*Math.sin(t); return [cx+u*Math.cos(rot)-v*Math.sin(rot),cy+u*Math.sin(rot)+v*Math.cos(rot)]; });
  const bean=(id,x,y,k,tone,z=6)=>prism(id,ellp(x,y,30*k,19*k),{axis:"z",z,t:16*k,tone});
  const HRS=[0,1,2,4,8,12,24], ratio=t=>1+.95*(1-Math.exp(-t/5)), W0=40;
  const ROOT=[0,0,4,12,25,40], SHOOT=[0,0,0,4,14,30], MM=1.6;
  const ANGS=[-90,0,90], ANGT=["뿌리 쪽이 아래로","옆으로 눕혀서","거꾸로"];
  const KIND=["상추씨","파씨"], COND=["어둠 (흙을 덮어요)","빛 (땅 위에 둬요)"], RATE=[[10,80],[80,25]];
  const HALF=[1,5,30], REACH=[1.5,8], U=11;
  const at=(b,[x,z],dz=0)=>({x:b.x+x,y:b.y+b.d,z:b.z+z+dz});
  const seedGrid=(n,rate,lit)=>seq(10,i=>{ const on=i<Math.round(rate/10), x=-90+(i%5)*45, y=-30+Math.floor(i/5)*60; return {...CYL,id:"sd"+i,x:x-8,y:y-8,z:6,w:16,d:16,h:on?26:10,tone:on?"acc":"dark",grow:1,delay:i*30}; });
  return {id:"germ",title:"씨앗이 깨어나는 순간",sub:"마른 씨앗이 물을 만나 뿌리와 싹을 내밀기까지 따라가요.",legend:EX,key:"발아 싹트기 배 떡잎 어린뿌리 광발아 종자은행 씨앗 은행",
    init:()=>({step:0,hr:3,day:3,ang:0,lt:1,sk:0,yr:0,hf:1,dp:3,sz:0}), enter:S=>{},
    goals:[["씨앗 속 구조",0],["물을 먹고 부풀어요",1],["뿌리가 먼저 나와요",2],["뿌리는 아래, 줄기는 위",3],["빛이 필요한 씨, 어둠이 필요한 씨",4],["씨앗 은행",5],["양분이 다할 때까지",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["씨앗 속","배 + 떡잎",0],["겉","씨껍질",0]];
      if(s===1) return [["콩 100알",num(W0*ratio(HRS[S.hr]))+" g",1],["처음의",num1(ratio(HRS[S.hr]))+"배",0]];
      if(s===2) return [["뿌리",ROOT[S.day]+" mm",1],["줄기",SHOOT[S.day]+" mm",0]];
      if(s===3) return [["뿌리가 향하는 곳","아래",1],["줄기가 향하는 곳","위",1]];
      if(s===4) return [["싹 튼 씨",RATE[S.sk][S.lt]+"%",1],["10알 중",Math.round(RATE[S.sk][S.lt]/10)+"알",0]];
      if(s===5){ const n=Math.round(100*Math.pow(.5,S.yr/HALF[S.hf])); return [["남은 씨앗",n+"알",1],["지난 해",S.yr+"년",0]]; }
      const ok=S.dp<=REACH[S.sz]; return [["씨를 묻은 깊이",S.dp+" cm",0],["싹이 땅 위로",ok?"올라와요":"못 올라와요",1]]; },
    steps:[
      {n:"잠자는 씨",k:"개념",h:"씨앗은 잠자는 아기 식물이에요",
       b:`<p>단단한 <b>씨껍질</b> 안에 어린 식물인 <b>배</b>와 먹이 창고인 <b>떡잎</b>이 들어 있어요.</p><p>물과 알맞은 온도를 만나기 전까지 거의 숨만 쉬며 기다려요.</p>`,
       r:`벼나 옥수수는 떡잎이 아니라 배젖에 양분을 모아 둬요.`,
       scene:()=>{ const B=[prism("coat",ellp(0,0,110,68),{axis:"z",z:6,t:16,tone:"dark"}),prism("cot1",ellp(10,-24,92,34),{axis:"z",z:22,t:10,tone:"sun"}),prism("cot2",ellp(10,24,92,34),{axis:"z",z:22,t:10,tone:"sun"}),prism("emb",ellp(-82,0,20,12,.3),{axis:"z",z:32,t:8,tone:"acc"})], pad=part("pad","pd",0,0,{w:320,d:200,h:6}); return {B:[pad,...B],L:[{id:"l1",x:70,y:-66,z:24,dy:-6,text:"씨껍질",tone:"mute"},{id:"l2",x:40,y:40,z:40,dy:4,text:"떡잎 (양분 창고)",tone:"sun"},{id:"l3",x:-86,y:0,z:44,dy:-6,text:"배 (어린 식물)",tone:"ok"}],V:[[0,0,70]]}; }},
      {n:"물 먹기",k:"직접 해보기",h:"물을 먹으면 스펀지처럼 부풀어요",legend:"콩 100알이 40 g이라는 예시예요.",
       b:`<p>마른 씨앗은 물이 아주 적어요. 물에 담그면 씨껍질 안으로 물이 스며들어 씨앗이 <b>부풀어요</b>.</p>`,
       c:S=>{ const r=ratio(HRS[S.hr]); return ctl(range("물에 담근 시간","hr",S.hr,0,6,1,HRS[S.hr]+"시간","0시간","24시간"))+`<p>콩 100알이 ${W0} g에서 <b>${num(W0*r)} g</b>이 됐어요. 처음의 ${num1(r)}배예요. ${S.hr>=5?"더 담가도 거의 늘지 않아요. 물을 가득 채운 거예요.":"처음 몇 시간에 가장 빨리 늘어요."}</p>`; },
       r:`부푼 씨앗은 씨껍질이 갈라지고 숨쉬기가 빨라져요.`,
       scene:S=>{ const r=ratio(HRS[S.hr]), k=Math.cbrt(r), v=HRS.map(t=>W0*ratio(t)), B=chart(v,{x:-40,sp:54,w:38,d:56,unit:2.1,id:"wb",lag:35,tone:i=>i===S.hr?"sun":"acc"}); return {B:[bean("b0",-260,-8,1,"dark"),bean("b1",-170,-8,k,"sun"),...B],L:[{id:"t0",x:-260,y:-8,z:26,dy:-14,text:"마른 콩",tone:"mute"},{id:"t1",x:-170,y:-8,z:6,dy:26,text:"불린 콩",tone:"sun"},above(B[S.hr],num(v[S.hr])+" g",{tone:"sun"}),...B.filter((_,i)=>i%2===0).map(b=>under(b,String(HRS[+b.id.slice(2)]),{tone:"mute"}))],W:[{p:[[-232,-8,10],[-205,-8,10]],tone:"sun",arrow:1}],V:[[-300,0,0],[270,0,100]]}; }},
      {n:"뿌리 먼저",k:"직접 해보기",h:"껍질을 뚫고 맨 먼저 뿌리가 나와요",
       b:`<p>씨앗이 물을 먹으면 <b>어린뿌리</b>가 씨껍질을 뚫고 제일 먼저 나와요. 물을 구하고 몸을 붙잡을 곳이 먼저 필요해요.</p><p>그다음에 줄기가 따라 나와요.</p>`,
       c:S=>ctl(range("싹 트고 지난 날","day",S.day,0,5,1,S.day+"일","0일","5일"))+`<p>${S.day}일째. 뿌리 <b>${ROOT[S.day]} mm</b>, 줄기 ${SHOOT[S.day]} mm예요. ${S.day<2?"아직 껍질 안에서 기다려요.":S.day<4?"뿌리는 길어졌고 줄기는 아직 땅속에 있어요.":"줄기가 땅 위로 올라왔어요."}</p>`,
       r:`뿌리 끝 가까이에 난 가는 뿌리털이 물을 빨아들이는 넓이를 크게 늘려요.`,legend:"길이는 설명을 위해 만든 예시예요.",
       scene:S=>{ const d=S.day, sp=part("plant3Sprout","sp",0,0,{w:190,d:50,h:260,zt:110,dp:14,sw:1.3,wet:d>0?1:0,rt:ROOT[d]*MM,sh:SHOOT[d]*MM,lf:d>=5?.45:0,cot:d>=4?1:0,hr:d>=3?1:0}), g=ART.plant3Sprout.geom(190,50,260,{zt:110,dp:14,rt:ROOT[d]*MM,sh:SHOOT[d]*MM}); return {B:[sp],L:[{...at(sp,g.root.at(-1)),id:"rt",dy:30,text:"뿌리 끝",tone:"sun"},{id:"ground",x:sp.x+190,y:sp.y+50,z:110,dy:-10,text:"땅 위",tone:"mute"}],V:[[0,0,300],[-95,0,0]]}; }},
      {n:"위와 아래",k:"직접 해보기",h:"어떻게 놓아도 뿌리는 아래로 가요",
       b:`<p>씨앗을 어떻게 눕혀도 뿌리는 <b>아래</b>로, 줄기는 <b>위</b>로 방향을 바꿔 자라요. 식물은 땅이 끌어당기는 쪽을 느껴요.</p>`,
       c:S=>ctl(picks("씨를 놓은 방향","ang",ANGT,S.ang))+`<p>${S.ang===0?"뿌리 쪽이 처음부터 아래를 봐서 곧게 자라요.":S.ang===1?"처음에는 옆으로 나왔지만 뿌리는 아래로, 줄기는 위로 휘었어요.":"처음에는 뿌리가 위로 나왔어요. 곧 크게 돌아 아래로 향해요."}</p>`,
       r:`자세한 원리는 다음 레슨 ‘빛과 중력을 느끼는 법’에서 배워요.`,
       scene:S=>{ const sp=part("plant3Sprout","sp",0,0,{w:230,d:50,h:260,zt:140,dp:46,sw:1.3,wet:1,ang:ANGS[S.ang],bt:S.ang?1.7:1,rt:70,sh:70,lf:.5,cot:1,hr:1}); return {B:[sp],L:[{id:"up",x:sp.x+115,y:sp.y+50,z:240,dy:0,text:"위",tone:"ok"},{id:"dn",x:sp.x+115,y:sp.y+50,z:6,dy:0,text:"아래",tone:"mute"}],V:[[0,0,290]]}; }},
      {n:"빛과 어둠",k:"직접 해보기",h:"어떤 씨앗은 빛이 있어야 싹 터요",legend:"싹 튼 비율은 설명을 위해 만든 예시예요.",
       b:`<p>씨앗마다 싹 트는 조건이 달라요. 상추씨는 빛을 받아야 잘 트는 편이고, 파씨는 어두운 쪽을 좋아하는 편이에요.</p>`,
       c:S=>ctl(picks("씨앗","sk",KIND,S.sk)+picks("조건","lt",COND,S.lt))+`<p>${KIND[S.sk]} 10알 중 <b>${Math.round(RATE[S.sk][S.lt]/10)}알</b>이 싹 텄어요. ${RATE[S.sk][S.lt]>=70?"이 조건이 잘 맞아요.":"이 조건에서는 잘 안 터요."}</p>`,
       r:`아주 작은 씨앗은 땅속 깊이 묻히면 싹 트지 않기도 해요.`,
       scene:S=>{ const rate=RATE[S.sk][S.lt], pad=part("pad","pd",0,0,{w:290,d:150,h:6,st:S.lt?"ok":"off",m:S.lt?"pad":"off"}), sun=S.lt?[{...CYL,id:"sun",x:-24,y:-24,z:150,w:48,d:48,h:14,tone:"sun"}]:[], bar=part("bar","rt",230,0,{h:6+rate*1.6,m:"sun",grow:1}); return {B:[pad,...seedGrid(10,rate),...sun,bar],L:[under(pad,COND[S.lt]),above(bar,rate+"%",{tone:"sun"}),...(S.lt?[{id:"ls",x:0,y:0,z:166,dy:-14,text:"빛",tone:"sun"}]:[])],W:S.lt?[{p:[[0,0,148],[0,0,40]],tone:"sun",arrow:1,over:1}]:[],V:[[0,0,180]]}; }},
      {n:"씨앗 은행",k:"직접 해보기",h:"땅속에서 기다리는 씨앗이 있어요",legend:"씨앗이 반으로 줄어드는 기간은 예시예요.",
       b:`<p>싹 트지 않고 땅속에서 기다리는 씨앗이 쌓인 곳을 <b>씨앗 은행</b>이라고 해요. 시간이 갈수록 해마다 일정한 비율로 줄어요.</p>`,
       c:S=>{ const n=Math.round(100*Math.pow(.5,S.yr/HALF[S.hf])); return ctl(picks("절반으로 줄어드는 기간","hf",HALF.map(v=>v+"년"),S.hf)+range("지난 해","yr",S.yr,0,50,1,S.yr+"년","0년","50년"))+`<p>${S.yr}년 뒤 100알 중 <b>${n}알</b>이 남았어요. ${n<=1?"거의 사라졌어요.":S.hf===2?"오래 사는 씨앗은 한참 기다릴 수 있어요.":"절반씩 줄어드는 일을 되풀이해요."}</p>`; },
       r:`연꽃 씨가 수백 년 넘게 지나 싹 튼 기록이 있어요. 아주 드문 일이에요.`,
       scene:S=>{ const n=Math.round(100*Math.pow(.5,S.yr/HALF[S.hf])), pad=part("pad","pd",0,0,{w:340,d:340,h:6}), B=seq(100,i=>({...CYL,id:"s"+i,x:-126+(i%10)*28-9,y:-126+Math.floor(i/10)*28-9,z:6,w:18,d:18,h:i<n?10:3,tone:i<n?"acc":"ghost thin"})); return {B:[pad,...B],L:[{id:"nl",x:0,y:-170,z:6,dy:-24,text:`${n}알 남았어요`,tone:"sun"}],V:[[0,0,40]]}; }},
      {n:"깊이와 양분",k:"직접 해보기",h:"양분이 다하기 전에 땅 위로 나와요",legend:"자랄 수 있는 길이는 예시예요.",
       b:`<p>싹은 땅 위로 나와 잎을 펴기 전까지 씨앗 속 양분으로만 자라요. 너무 깊이 묻히면 양분이 떨어져요.</p>`,
       c:S=>{ const r=REACH[S.sz], ok=S.dp<=r; return ctl(picks("씨앗","sz",["작은 씨","큰 씨"],S.sz)+range("묻은 깊이","dp",S.dp,1,10,1,S.dp+" cm","1 cm","10 cm"))+`<p>양분으로 자랄 수 있는 길이는 <b>${r} cm</b>예요. ${ok?`${S.dp} cm 깊이면 땅 위로 올라와 잎을 펴요.`:`${S.dp} cm는 너무 깊어서 양분이 먼저 떨어져요.`}</p>`; },
       r:`상추처럼 작은 씨앗은 얕게, 콩처럼 큰 씨앗은 조금 더 깊이 심는 까닭이에요.`,
       scene:S=>{ const r=REACH[S.sz], ok=S.dp<=r, len=(ok?S.dp+3:r)*U, left=ok?0:0, sp=part("plant3Sprout","sp",-70,0,{w:150,d:50,h:300,zt:130,dp:S.dp*U,sw:1.1,wet:1,sh:len,lf:ok?.55:0,cot:ok?1:0,pale:ok?0:0,dead:ok?0:1,bud:0}), gauge=part("bar","gg",150,0,{h:6+Math.max(0,100*(1-S.dp/r))*1.3,m:ok?"acc":"bad",grow:1}); return {B:[sp,gauge],L:[above(gauge,ok?"양분이 남아요":"양분이 없어요",{tone:ok?"ok":"bad"}),under(gauge,"남은 양분",{tone:"mute"}),{id:"gl",x:sp.x+150,y:sp.y+50,z:130,dy:-12,text:"땅 위",tone:"mute"}],V:[[-70,0,330]]}; }}
    ]};
})();

/* ═════════ 빛과 중력을 느끼는 법 ═════════ */
const AUXIN=(()=>{
  const SGEOM=(w,d,h,o)=>ART.plant3Sprout.geom(w,d,h,o);
  const LS=["왼쪽","위","오른쪽"], LEAN=[-1,0,1];
  const fracL=ag=>ag<0?.5-.3*-ag/60:.5+.3*ag/60;
  const PIT=[3,8], TURN=Math.PI*2, turnLen=p=>Math.sqrt(TURN*TURN+p*p), ZS=1.35;
  const HM=[["옥신","끝눈과 어린잎에서 만들어져요. 줄기를 길게 자라게 하고 빛 쪽으로 휘게 해요."],["지베렐린","줄기를 쭉 자라게 하고 씨앗이 싹 트도록 도와요."],["시토키닌","세포가 나뉘도록 해요. 곁눈이 자라는 것도 도와요."],["에틸렌","기체 호르몬이에요. 열매를 익게 하고 잎이 떨어지는 것을 도와요."],["아브시스산","물이 모자랄 때 숨구멍을 닫게 하고, 씨앗을 푹 재워 줘요."]];
  const leafPts=(x0,z0,len,wid)=>Array.from({length:18},(_,i)=>{ const t=i/18*2*Math.PI; return [x0+len/2+len/2*Math.cos(t),z0+wid/2*Math.sin(t)]; });
  const aux=w=>Math.max(12,100-11*w), eth=w=>10+10*w, FALL=5;
  const ball=(id,cx,cy,z,r,tone)=>[{...CYL,id:id+"a",x:cx-r*.75,y:cy-r*.75,z,w:r*1.5,d:r*1.5,h:r*.45,tone},{...CYL,id:id+"b",x:cx-r,y:cy-r,z:z+r*.45,w:r*2,d:r*2,h:r,tone},{...CYL,id:id+"c",x:cx-r*.75,y:cy-r*.75,z:z+r*1.45,w:r*1.5,d:r*1.5,h:r*.45,tone}];
  return {id:"auxin",title:"빛과 중력을 느끼는 법",sub:"눈도 귀도 없는 식물이 빛과 땅의 방향을 어떻게 알까요?",legend:EX,key:"옥신 굴광성 굴지성 호르몬 끝눈 곁눈 덩굴 떨켜 에틸렌 지베렐린",
    init:()=>({step:0,lt:0,ag:-30,po:1,tl:12,ct:0,dd:0,vl:60,pt:0,hm:0,wk:0}), enter:S=>{},
    goals:[["줄기는 빛 쪽으로 휘어요",0],["호르몬이 그늘 쪽으로 가요",1],["뿌리는 아래, 줄기는 위",2],["끝눈을 자르면 곁눈이 자라요",3],["덩굴이 감는 길이",4],["호르몬 이름과 하는 일",5],["잎을 떨어뜨리는 신호",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["빛이 오는 곳",LS[S.lt],0],["줄기",["왼쪽으로 휘어요","곧게 서요","오른쪽으로 휘어요"][S.lt],1]];
      if(s===1){ const l=fracL(S.ag); return [["왼쪽 줄기의 옥신",Math.round(l*100)+"%",0],["오른쪽 줄기의 옥신",Math.round((1-l)*100)+"%",1]]; }
      if(s===2) return [["눕힌 지",S.po?S.tl+"시간":"–",0],["뿌리 끝",S.po?(S.tl<6?"옆을 향해요":S.tl<18?"아래로 휘는 중":"아래를 향해요"):"아래를 향해요",1]];
      if(s===3){ const L=S.ct?seq(4,j=>Math.max(0,Math.min(1,(S.dd-[7,5,3,1][j])/12))):[0,0,0,0]; return [["끝눈",S.ct?"잘랐어요":"있어요",0],["자란 곁가지",L.filter(v=>v>.2).length+"개",1]]; }
      if(s===4){ const p=PIT[S.pt], t=S.vl/turnLen(p); return [["감은 바퀴",t.toFixed(1)+"바퀴",0],["오른 높이",num(t*p)+" cm",1]]; }
      if(s===5) return [["호르몬",HM[S.hm][0],1]];
      return [["옥신",aux(S.wk),0],["에틸렌",eth(S.wk),1],["잎",S.wk>=FALL?"떨어졌어요":"붙어 있어요",0]]; },
    steps:[
      {n:"빛 쪽으로",k:"직접 해보기",h:"줄기 끝은 빛이 오는 쪽으로 휘어요",
       b:`<p>창가에 둔 화분의 줄기가 창 쪽으로 기운 걸 본 적 있나요? 줄기 끝은 빛이 오는 쪽으로 휘어 자라요.</p><p>이런 성질을 <b>굴광성</b>이라고 해요.</p>`,
       c:S=>ctl(picks("빛이 오는 곳","lt",LS,S.lt))+`<p>${S.lt===1?"빛이 위에서 오면 줄기가 곧게 서요.":`빛이 ${LS[S.lt]}에서 오니 줄기 끝이 <b>${LS[S.lt]}</b>으로 휘었어요.`}</p>`,
       r:`다윈 부자는 싹의 끝을 가리면 빛 쪽으로 휘지 않는 것을 실험으로 보였어요.`,
       scene:S=>{ const o={w:120,d:50,h:250,zt:50,dp:0,ns:1,sh:120,lean:LEAN[S.lt],lf:.8,rt:35}, sp=part("plant3Sprout","sp",0,0,o), g=SGEOM(120,50,250,o), t=[sp.x+g.tip[0],sp.y+50,sp.z+g.tip[1]], X=[-250,0,250][S.lt], sun={...CYL,id:"sun",x:X-22,y:-22,z:S.lt===1?290:190,w:44,d:44,h:12,tone:"sun"}; return {B:[sp,sun],L:[{id:"lg",x:X,y:0,z:sun.z+14,dy:-14,text:"빛",tone:"sun"},{id:"tp",x:t[0],y:t[1],z:t[2],dy:-30,text:"줄기 끝",tone:"mute"}],W:[{p:[[X,0,sun.z],[t[0]+(S.lt===1?0:(S.lt<1?-26:26)),t[1],t[2]+(S.lt===1?20:0)]],tone:"sun",arrow:1,over:1}],V:[[-270,0,0],[270,0,300]]}; }},
      {n:"그늘 쪽",k:"직접 해보기",h:"호르몬이 그늘 쪽으로 몰려요",
       b:`<p>빛을 받으면 줄기 속 <b>옥신</b>이라는 호르몬이 그늘 쪽으로 옮겨 가요. 옥신이 많은 쪽 세포가 더 길게 자라요.</p>`,
       c:S=>{ const l=fracL(S.ag), sd=S.ag<0?"오른":"왼"; return ctl(range("빛이 오는 방향","ag",S.ag,-60,60,10,S.ag<0?`왼쪽 ${-S.ag}°`:S.ag>0?`오른쪽 ${S.ag}°`:"바로 위","왼쪽","오른쪽"))+`<p>${S.ag===0?"빛이 위에서 와서 양쪽에 옥신이 똑같아요. 줄기가 곧게 자라요.":`${sd}쪽이 그늘이에요. 옥신이 더 많아 그쪽 세포가 길어지고, 줄기는 ${S.ag<0?"왼":"오른"}쪽으로 휘어요.`}</p>`; },
       r:`옥신이 많이 있으면 줄기 세포는 길게 자라고, 뿌리 세포는 오히려 자람이 느려져요.`,legend:"옥신 비율은 설명을 위해 만든 예시예요.",
       scene:S=>{ const l=fracL(S.ag), hh=f=>16*(1+(f-.5)*1.2), cell=(id,x,f)=>seq(5,i=>({id:id+i,x,y:-25,z:i*hh(f),w:50,d:50,h:hh(f),tone:f>.5?"sun":"acc"})), B=[...cell("cl",-70,l),...cell("cr",20,1-l),part("bar","al",-185,0,{w:46,d:46,h:6+l*150,m:"sun",grow:1}),part("bar","ar",135,0,{w:46,d:46,h:6+(1-l)*150,m:"sun",grow:1})], X=S.ag<0?-270:S.ag>0?270:0, sun={...CYL,id:"sun",x:X-22,y:-22,z:S.ag?100:230,w:44,d:44,h:12,tone:"sun"}; return {B:[...B,sun],L:[under(B[10],`옥신 ${Math.round(l*100)}%`,{tone:"sun"}),under(B[11],`옥신 ${Math.round((1-l)*100)}%`,{tone:"sun"}),{id:"lg",x:X,y:0,z:sun.z+14,dy:-14,text:"빛",tone:"sun"},...(S.ag?[{id:"lit",x:S.ag<0?-45:45,y:0,z:130,dy:-20,text:"빛 쪽",tone:"mute"},{id:"sh",x:S.ag<0?45:-45,y:0,z:130,dy:-20,text:"그늘 쪽",tone:"sun"}]:[])],W:[{p:[[X,0,sun.z],[S.ag<0?-70:S.ag>0?70:-25,0,S.ag?60:100]],tone:"sun",arrow:1,over:1}],V:[[-290,0,0],[290,0,250]]}; }},
      {n:"아래로 위로",k:"직접 해보기",h:"뿌리 끝은 중력을 느껴요",legend:"휘는 정도는 설명을 위해 만든 예시예요.",
       b:`<p>뿌리 끝 세포에는 무거운 <b>녹말 알갱이</b>가 있어서 늘 아래로 가라앉아요. 알갱이가 쌓인 쪽이 아래라는 신호가 돼요.</p>`,
       c:S=>ctl(picks("화분을 어떻게 둘까요?","po",["바로 세워 둬요","옆으로 눕혀요"],S.po)+(S.po?range("눕힌 뒤 지난 시간","tl",S.tl,0,24,2,S.tl+"시간","0시간","24시간"):""))+`<p>${!S.po?"알갱이가 가장 아래 벽에 쌓여 뿌리는 곧게 내려가요.":S.tl<6?"방금 눕혔어요. 알갱이는 옆 벽으로 옮겨 가고 아직은 곧아요.":S.tl<18?"뿌리는 아래로, 줄기는 위로 휘는 중이에요.":"뿌리는 아래, 줄기는 위로 완전히 휘었어요."}</p>`,
       r:`빠르면 한두 시간 만에 휘기 시작하는 식물도 있어요.`,
       scene:S=>{ const bt=S.po?S.tl/24*1.7:1, o={w:260,d:50,h:260,zt:130,dp:40,sw:1.2,wet:1,ang:S.po?0:-90,bt,rt:70,sh:70,lf:.5,cot:1,hr:1}, sp=part("plant3Sprout","sp",-60,0,o), tall=!S.po, cw=tall?40:100, ch=tall?100:40, cell={id:"cell",x:230-cw/2,y:-20,z:0,w:cw,d:40,h:ch,tone:"ghost"}, dots=seq(5,i=>({...CYL,id:"gr"+i,x:230-cw/2+6+(tall?(i%2)*14:i*17),y:-14+(i%2)*14,z:2+(tall?Math.floor(i/2)*6:0),w:12,d:12,h:8,tone:"dark"})); return {B:[sp,cell,...dots],L:[{id:"cl",x:230,y:0,z:ch,dy:-20,text:"뿌리 끝 세포",tone:"mute"},{id:"gl",x:230,y:0,z:0,dy:40,text:"알갱이가 아래로 가라앉아요",tone:"sun"}],V:[[-190,0,300],[300,0,0]]}; }},
      {n:"가지치기",k:"직접 해보기",h:"끝눈을 자르면 곁눈이 깨어나요",
       b:`<p>줄기 맨 끝의 <b>끝눈</b>은 옥신을 아래로 보내 곁눈이 자라지 못하게 눌러요. 끝눈을 자르면 어떻게 될까요?</p>`,
       c:S=>{ const L=S.ct?seq(4,j=>Math.max(0,Math.min(1,(S.dd-[7,5,3,1][j])/12))):[0,0,0,0], n=L.filter(v=>v>.2).length; return ctl(picks("끝눈","ct",["그대로 둬요","잘라요"],S.ct)+range("지난 날","dd",S.dd,0,20,2,S.dd+"일","0일","20일"))+`<p>${S.ct?`${S.dd}일 뒤 곁가지 <b>${n}개</b>가 자랐어요. 위쪽 곁눈부터 깨어나요.`:"곁눈은 잠든 채 줄기만 길어져요. 곁가지는 0개예요."}</p>`; },
       r:`이를 끝눈 우세라고 해요. 정원사가 가지를 늘리려고 끝을 잘라요.`,
       scene:S=>{ const L=S.ct?seq(4,j=>Math.max(0,Math.min(1,(S.dd-[7,5,3,1][j])/12))):[0,0,0,0], o={w:170,d:50,h:270,zt:40,dp:0,ns:1,sh:S.ct?88:100+S.dd*1.5,nd:[30,48,66,84],br:L,lf:.9,tp:S.ct?0:1,rt:30}, sp=part("plant3Sprout","sp",0,0,o), g=SGEOM(170,50,270,o); return {B:[sp],L:[{id:"tp",x:sp.x+g.tip[0],y:sp.y+50,z:sp.z+g.tip[1],dy:-26,text:S.ct?"잘라 낸 자리":"끝눈",tone:S.ct?"bad":"ok"},{id:"sb",x:sp.x+g.nodes[1][0]+30,y:sp.y+50,z:sp.z+g.nodes[1][1],dy:14,text:"곁눈",tone:"mute"}],V:[[0,0,330]]}; }},
      {n:"덩굴",k:"직접 해보기",h:"막대를 휘감으며 올라가요",legend:SIM,
       b:`<p>덩굴은 막대에 닿으면 바깥쪽이 더 빨리 자라서 막대를 휘감아요. 그러면 같은 길이로 <b>덜 높이</b> 올라가요.</p>`,
       c:S=>{ const p=PIT[S.pt], len=turnLen(p), t=S.vl/len, h=t*p; return ctl(picks("한 바퀴에 올라가는 높이","pt",["3 cm (촘촘히)","8 cm (느슨히)"],S.pt)+range("덩굴 줄기 길이","vl",S.vl,10,100,10,S.vl+" cm","10 cm","100 cm"))+`<p>한 바퀴에 줄기 ${len.toFixed(1)} cm를 써요. ${S.vl} cm ÷ ${len.toFixed(1)} = <b>${t.toFixed(1)}바퀴</b>, 높이 ${num(h)} cm예요. 곧게 오르면 ${S.vl} cm예요.</p>`; },
       r:`막대의 굵기를 1 cm로 보고 계산했어요.`,
       scene:S=>{ const p=PIT[S.pt], t=S.vl/turnLen(p), h=t*p, N=Math.max(2,Math.ceil(t*12)), px=-90, pole={...CYL,id:"pole",x:px-8,y:-8,z:0,w:16,d:16,h:148,tone:"dark"}, pts=seq(N+1,i=>{ const f=Math.min(1,i/N), a=f*t*TURN; return [px+19*Math.cos(a),19*Math.sin(a),ZS*p*f*t]; }), e=pts.at(-1), b1=part("bar","b1",130,0,{w:50,d:50,h:Math.max(4,S.vl*ZS),m:"steel",grow:1}), b2=part("bar","b2",215,0,{w:50,d:50,h:Math.max(4,h*ZS),m:"acc",grow:1}); return {B:[pole,b1,b2,{...CYL,id:"lf",x:e[0]-10,y:e[1]-10,z:e[2],w:20,d:20,h:5,tone:"acc"}],L:[above(b1,"곧게 "+S.vl+" cm",{tone:"mute"}),above(b2,"감으면 "+num(h)+" cm",{tone:"sun"}),{id:"pl",x:px,y:0,z:0,dy:34,text:"막대",tone:"mute"}],W:[{p:pts,tone:"acc thick",over:1}],V:[[-130,0,0],[250,0,170]]}; }},
      {n:"호르몬",k:"직접 해보기",h:"호르몬마다 하는 일이 달라요",
       b:`<p>식물은 아주 적은 양으로 몸의 일을 조절하는 <b>식물 호르몬</b>을 써요. 하나를 골라 어디에서 일하는지 살펴봐요.</p>`,
       c:S=>ctl(picks("호르몬","hm",HM.map(h=>h[0]),S.hm))+`<p>${HM[S.hm][1]}</p>`,
       r:`한 호르몬이 여러 일을 하고, 여러 호르몬이 함께 일해요. 호르몬 하나만으로는 모두 설명할 수 없어요.`,
       scene:S=>{ const o={w:150,d:50,h:270,zt:40,dp:0,ns:1,sh:120,nd:[30,48,66,84],br:[.9,.9,.8,.7],lf:.9,rt:30}, sp=part("plant3Sprout","sp",-60,0,o), g=SGEOM(150,50,270,o), W=(p,dx=0,dz=0)=>({x:sp.x+p[0]+dx,y:sp.y+50,z:sp.z+p[1]+dz}), fr=ball("fr",110,0,0,22,"bad"), pos=[[...Object.values(W(g.tip)),0,-40],[...Object.values(W(g.shoot[Math.round(g.shoot.length*.5)],60,-20)),0,20],[...Object.values(W(g.ends[0],-30,-28)),0,0],[110,0,88,0,-12],[108,50,160,0,-29]]; return {B:[sp,...fr],L:HM.map((h,i)=>({id:"hm"+i,x:pos[i][0],y:pos[i][1],z:pos[i][2],dy:pos[i][4]||0,text:h[0],tone:i===S.hm?"sun":"mute"})),V:[[-230,0,0],[250,0,330]]}; }},
      {n:"낙엽 신호",k:"직접 해보기",h:"옥신이 줄고 에틸렌이 늘면 잎이 져요",
       b:`<p>가을이 깊어지면 잎자루 아래에 <b>떨켜</b>라는 얇은 층이 생겨요. 옥신이 줄고 에틸렌이 늘면 만들어져요.</p><p>떨켜가 생긴 잎은 가볍게 떨어져요.</p>`,
       c:S=>ctl(range("가을이 깊어진 정도","wk",S.wk,0,8,1,S.wk+"주","0주","8주"))+`<p>옥신 <b>${aux(S.wk)}</b>, 에틸렌 <b>${eth(S.wk)}</b>. ${S.wk<3?"옥신이 많아 잎이 단단히 붙어 있어요.":S.wk<FALL?"떨켜가 두꺼워지고 잎 색이 변해요.":"에틸렌이 더 많아져 떨켜가 잎을 놓았어요."}</p>`,
       r:`떨켜는 잎이 떨어진 자리를 막아서 병균이 들어오는 것을 줄여 줘요.`,legend:"호르몬 수치는 설명을 위해 만든 예시예요.",
       scene:S=>{ const fall=S.wk>=FALL, tone=S.wk<3?"acc":S.wk<FALL?"sun":"bad", twig=rod("twig",[-290,130],[-70,130],{y:-9,t:18,width:16,tone:"dark"}), pet=rod("pet",[-70,130],[-38,136],{y:-5,t:10,width:6,tone:"acc"}), lf=prism("leaf",leafPts(fall?10:-38,fall?30:136,110,42),{y:-6,t:10,tone,rot:fall?.5:0}), cut={id:"cut",x:-72,y:-9,z:122,w:4+S.wk*2,d:18,h:18,tone:"dark"}, ground=part("pad","gr",-70,0,{w:420,d:120,h:6}), a=part("bar","ba",190,0,{w:50,d:50,h:6+aux(S.wk)*1.3,m:"acc",grow:1}), e=part("bar","be",270,0,{w:50,d:50,h:6+eth(S.wk)*1.3,m:"bad",grow:1}); return {B:[ground,twig,pet,lf,cut,a,e],L:[above(a,"옥신 "+aux(S.wk),{tone:"ok"}),under(e,"에틸렌 "+eth(S.wk),{tone:"bad"}),...(S.wk>=2?[{id:"tk",x:-72,y:0,z:150,dy:-20,text:"떨켜",tone:"sun"}]:[])],V:[[-300,0,0],[300,0,200]]}; }}
    ]};
})();

/* ═════════ 언제 꽃필까 ═════════ */
const BLOOM=(()=>{
  const DL=d=>12.1+2.5*Math.sin(2*Math.PI*(d-80)/365), MO=[15,46,74,105,135,166,196,227,258,288,319,349];
  const hm=h=>{ const m=Math.round(h*60); return `${Math.floor(m/60)}시간 ${m%60}분`; };
  const PL=[["국화","짧은 낮",d=>d<13,"pink"],["시금치","긴 낮",d=>d>=13,"white"],["토마토","상관없음",()=>true,"sun"]];
  const CH=[["겨울 보리",6,"white"],["배추",5,"sun"]];
  const cumT=(a,d)=>{ let c=0; for(let i=0;i<=d;i++) c+=Math.max(0,a+.17*i); return c; };
  const bloomDay=a=>{ for(let d=0;d<150;d++) if(cumT(a,d)>=400) return d; return 150; };
  const dateOf=n=>{ const ml=[28,31,30,31,30,31], nm=[2,3,4,5,6,7]; let i=0; while(i<5&&n>=ml[i]){ n-=ml[i]; i++; } return `${nm[i]}월 ${n+1}일`; };
  const LIFE=[["코스모스","한해살이",y=>y===1?2:0],["무","두해살이",y=>y===1?1:y===2?2:0],["벚나무","여러해살이",y=>y<3?1:2]], LTXT=["이미 시들어 없어요","잎과 줄기를 키워요","꽃이 피어요"];
  const lux=(d,sh)=>400/(d*d)*(sh?.1:1), LIM=5;
  const BD0=bloomDay(0), beeDay=w=>67-3*w, xd=d=>-300+(d-45)*9.5;
  const bee=(id,x,y)=>[{...CYL,id:id+"a",x:x-13,y:y-8,z:30,w:26,d:16,h:14,tone:"sun"},{...CYL,id:id+"b",x:x+9,y:y-6,z:32,w:12,d:12,h:10,tone:"dark"}];
  return {id:"bloom",title:"언제 꽃필까",sub:"식물은 달력도 시계도 없이 꽃 피울 때를 어떻게 알까요?",legend:EX,key:"광주기성 단일식물 장일식물 춘화 적산온도 한해살이 여러해살이 전조 재배 기후",
    init:()=>({step:0,mo:5,dl:11,cw:3,ta:0,td:40,yr:1,ds:6,sh:0,wm:2}), enter:S=>{},
    goals:[["낮과 밤의 길이를 재요",0],["짧은 낮, 긴 낮에 피는 꽃",1],["겨울을 지나야 피는 식물",2],["온도 합으로 날짜 어림",3],["한 번 피고 죽는 풀, 해마다 피는 나무",4],["밤에 켜 둔 불빛",5],["기후가 바뀌면",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["낮",hm(DL(MO[S.mo])),1],["밤",hm(24-DL(MO[S.mo])),0]];
      if(s===1) return [["낮 길이",S.dl+"시간",0],["꽃이 핀 식물",PL.filter(p=>p[2](S.dl)).length+" / 3",1]];
      if(s===2) return [["추위를 지난 기간",S.cw+"주",0],["꽃이 핀 식물",CH.filter(c=>S.cw>=c[1]).length+" / 2",1]];
      if(s===3) return [["쌓인 기온 합",num(cumT(S.ta,S.td))+"℃",1],["꽃 피는 날",dateOf(bloomDay(S.ta)),0]];
      if(s===4) return [["지금",S.yr+"해째",0],["꽃이 핀 식물",LIFE.filter(l=>l[2](S.yr)===2).length+" / 3",1]];
      if(s===5){ const l=lux(S.ds,S.sh); return [["가로등과의 거리",S.ds+" m",0],["밤에 닿는 빛",l.toFixed(1)+" 룩스",1],["꽃",l<LIM?"펴요":"안 펴요",1]]; }
      const bd=bloomDay(S.wm); return [["꽃 피는 날",dateOf(bd),1],["앞당겨진 날",BD0-bd+"일",0]]; },
    steps:[
      {n:"낮과 밤",k:"직접 해보기",h:"계절마다 낮의 길이가 달라요",legend:"서울에서 달 중순의 낮 길이를 어림한 값이에요.",
       b:`<p>식물은 달력이 없지만 해가 떠 있는 시간으로 계절을 알아요. 낮이 길어지면 봄과 여름, 짧아지면 가을과 겨울이에요.</p>`,
       c:S=>{ const d=DL(MO[S.mo]); return ctl(range("달","mo",S.mo,0,11,1,(S.mo+1)+"월","1월","12월"))+`<p>${S.mo+1}월 중순 서울은 낮 <b>${hm(d)}</b>, 밤 ${hm(24-d)}예요. ${d>12.2?"낮이 밤보다 길어요.":d<11.9?"밤이 낮보다 길어요.":"낮과 밤이 거의 같아요."}</p>`; },
       r:`낮과 밤의 길이에 반응하는 성질을 광주기성이라고 해요.`,
       scene:S=>{ const v=MO.map(DL), B=chart(v,{x:-190,sp:44,w:32,d:56,unit:11,id:"dl",lag:30,tone:i=>i===S.mo?"sun":"acc"}), ck=part("clock","ck",-290,0,{t:v[S.mo]/24,w:70,d:70,h:84}); return {B:[ck,...B],L:[under(ck,"낮 "+hm(v[S.mo]),{tone:"sun"}),above(B[S.mo],(S.mo+1)+"월",{tone:"sun"}),...B.filter((_,i)=>i%3===0&&i>0&&i!==S.mo).map(b=>under(b,(MO.indexOf(MO[+b.id.slice(2)])+1)+"월",{tone:"mute"}))],V:[[300,0,0]]}; }},
      {n:"단일과 장일",k:"직접 해보기",h:"짧은 낮에 피는 꽃, 긴 낮에 피는 꽃",legend:"기준이 되는 낮 길이는 종류마다 달라요. 대표값으로 정했어요.",
       b:`<p>가을에 피는 국화는 낮이 짧아져야 꽃눈을 만드는 <b>단일식물</b>이에요. 시금치는 낮이 길어야 꽃이 피는 <b>장일식물</b>이에요.</p>`,
       c:S=>ctl(range("낮의 길이","dl",S.dl,8,16,.5,S.dl+"시간","8시간","16시간"))+`<p>낮 ${S.dl}시간. 국화는 ${PL[0][2](S.dl)?"꽃이 펴요":"봉오리예요"}, 시금치는 ${PL[1][2](S.dl)?"꽃이 펴요":"봉오리예요"}. 토마토는 낮 길이와 상관없이 펴요. 기준은 13시간이에요.</p>`,
       r:`식물이 재는 건 사실 밤의 길이예요. 어두운 시간이 길게 이어져야 단일식물이 꽃눈을 만들어요.`,
       scene:S=>{ const ck=part("clock","ck",-295,0,{t:S.dl/24,w:70,d:70,h:84}), F=PL.map((p,i)=>part("plant3Flower","f"+i,-120+i*165,0,{w:84,d:84,h:140,open:p[2](S.dl)?1:0,pc:p[3]})); return {B:[ck,...F],L:[under(ck,"낮 "+S.dl+"시간",{tone:"sun"}),...F.map((f,i)=>under(f,`${PL[i][0]} (${PL[i][1]})`,{tone:PL[i][2](S.dl)?"ok":"mute"}))],V:[[300,0,0]]}; }},
      {n:"겨울 나기",k:"직접 해보기",h:"겨울을 지나야 꽃눈이 열려요",legend:"필요한 추위의 기간은 설명을 위한 예시예요.",
       b:`<p>어떤 식물은 일정 기간 추위를 겪어야 꽃을 피워요. 이를 <b>춘화</b>라고 해요. 따뜻한 날 하나에 봄인 줄 알고 서두르다 얼지 않게 막아 줘요.</p>`,
       c:S=>ctl(range("추위를 지난 기간","cw",S.cw,0,12,1,S.cw+"주","0주","12주"))+`<p>${CH.map(c=>`${c[0]}는 ${c[1]}주가 필요해요. ${S.cw>=c[1]?"꽃이 펴요.":`${c[1]-S.cw}주 더 지나야 해요.`}`).join(" ")}</p>`,
       r:`겨울이 너무 따뜻하면 꽃눈이 늦게 열리거나 고르지 않게 피는 경우가 있어요.`,
       scene:S=>{ const F=CH.map((c,i)=>part("plant3Flower","f"+i,-120+i*210,-60,{w:84,d:84,h:140,open:S.cw>=c[1]?1:0,pc:c[2]})), cnt=seq(12,i=>({id:"w"+i,x:-190+i*34,y:80,z:0,w:26,d:26,h:i<S.cw?14:5,tone:i<S.cw?"acc":"ghost thin"})); return {B:[...F,...cnt],L:[...F.map((f,i)=>above(f,CH[i][0]+" "+(S.cw>=CH[i][1]?"핌":"봉오리"),{tone:S.cw>=CH[i][1]?"ok":"mute"})),{id:"wl",x:-20,y:80,z:0,dy:48,text:"추운 주 "+S.cw+"주",tone:"sun"}],V:[[300,0,0],[-300,0,0]]}; }},
      {n:"온도 합",k:"직접 해보기",h:"따뜻함을 모아 날짜를 어림해요",legend:"기온이 하루 0.17℃씩 오른다고 보고 계산했어요. 400은 예시예요.",
       b:`<p>식물은 날마다 받은 따뜻함을 차곡차곡 모아요. 하루 평균기온을 더한 합이 정해진 값에 이르면 꽃이 펴요.</p>`,
       c:S=>{ const c=cumT(S.ta,S.td), bd=bloomDay(S.ta); return ctl(range("2월 1일 평균기온","ta",S.ta,-4,4,1,S.ta+"℃","추워요","따뜻해요")+range("2월 1일부터 지난 날","td",S.td,0,100,5,S.td+"일","0일","100일"))+`<p>쌓인 기온 합은 <b>${num(c)}℃</b>예요. ${c>=400?"400을 넘어 꽃이 폈어요.":"아직 400이 안 돼서 봉오리예요."} 이 기온이면 ${dateOf(bd)}쯤 펴요.</p>`; },
       r:`벚꽃 예상일을 알리는 데 이런 합 계산을 쓰기도 해요. 실제 예보는 더 많은 것을 따져요.`,
       scene:S=>{ const c=cumT(S.ta,S.td), v=seq(21,i=>Math.min(520,cumT(S.ta,i*5))), B=chart(v,{x:-200,sp:20,w:14,d:40,unit:.28,id:"cm",lag:12,tone:i=>i*5<=S.td?"sun":"steel"}), f=part("plant3Flower","fl",285,0,{w:80,d:80,h:130,open:c>=400?1:0,pc:"pink"}); return {B:[...B,f],L:[above(B[Math.round(S.td/5)],num(c)+"℃",{tone:"sun"}),{id:"lm",x:-215,y:0,z:112,dy:-16,text:"기준 400",tone:"bad"},under(f,c>=400?"꽃이 폈어요":"봉오리",{tone:c>=400?"ok":"mute"})],W:[{p:[[-215,0,112],[215,0,112]],tone:"bad",over:1}],V:[[-230,0,0],[330,0,150]]}; }},
      {n:"한살이",k:"직접 해보기",h:"한 번 피는 풀, 해마다 피는 나무",legend:"해마다의 모습은 설명을 위한 예시예요. 벚나무는 몇 해 뒤부터 꽃이 핀다고 봤어요.",
       b:`<p>풀은 일 년 만에 꽃피고 시드는 <b>한해살이</b>와 이태에 걸쳐 사는 <b>두해살이</b>가 있어요. 나무 같은 <b>여러해살이</b>는 자란 뒤 해마다 꽃을 피워요.</p>`,
       c:S=>ctl(range("몇 해째","yr",S.yr,1,6,1,S.yr+"해째","1해","6해"))+`<p>${S.yr}해째. ${LIFE.map(l=>`${l[0]}는 ${LTXT[l[2](S.yr)]}`).join(", ")}.</p>`,
       r:`추운 곳에서는 한해살이풀도 겨울 전에 씨앗만 남기고 시들어요. 씨앗이 다음 해를 이어 가요.`,
       scene:S=>{ const B=[], L=[]; LIFE.forEach((l,r)=>{ const y=-150+r*150; if(l[2](S.yr)){ const pt=part("plant3Flower","pl"+r,-285,y,{w:64,d:64,h:100,open:l[2](S.yr)===2?1:-1,pc:["sun","white","pink"][r]}); B.push(pt); L.push(under(pt,l[0]+" · "+l[1],{tone:"mute"})); } else L.push({id:"nm"+r,x:-253,y:y+32,z:0,dy:52,text:l[0]+" · "+l[1],tone:"mute"});seq(6,k=>{ const st=l[2](k+1); B.push({id:`c${r}_${k}`,x:-190+k*58-20,y:y-20,z:0,w:40,d:40,h:[4,22,56][st],tone:["ghost thin","acc","sun"][st]}); }); }); L.push({id:"yr",x:-190+(S.yr-1)*58,y:-196,z:0,dy:-40,text:S.yr+"해째",tone:"sun"}); return {B,L,V:[[-320,-200,0],[130,200,60]]}; }},
      {n:"밤의 불빛",k:"직접 해보기",h:"밤에 불을 켜면 꽃이 늦어져요",legend:"밝기와 기준(5룩스)은 설명을 위한 예시예요.",
       b:`<p>국화는 밤이 길게 이어져야 꽃눈이 생겨요. 가로등 가까이 있으면 밤이 짧다고 느껴 꽃이 늦게 펴요.</p>`,
       c:S=>{ const l=lux(S.ds,S.sh); return ctl(range("가로등과의 거리","ds",S.ds,2,30,2,S.ds+" m","가까이","멀리")+picks("가림막","sh",["없음","씌워요"],S.sh))+`<p>400 ÷ ${S.ds}² ${S.sh?"× 0.1 ":""}= <b>${l.toFixed(1)} 룩스</b>예요. ${l<LIM?"5룩스보다 어두워서 꽃이 펴요.":"5룩스 이상이라 꽃이 안 펴요."}</p>`; },
       r:`국화 농가는 일부러 밤에 불을 켜서 꽃 피는 때를 늦춰요. 이를 전조 재배라고 해요. 벼도 가로등 곁에서는 이삭이 늦게 나오기도 해요.`,
       scene:S=>{ const l=lux(S.ds,S.sh), on=l<LIM, px=-200+S.ds*7.5, pad=part("pad","gd",-30,0,{w:620,d:100,h:6}), pl=part("plant3Flower","pl",px,0,{w:80,d:80,h:130,open:on?1:0,pc:"pink",z:6}), ref=part("plant3Flower","rf",250,0,{w:80,d:80,h:130,open:1,pc:"pink",z:6}), pole={...CYL,id:"pole",x:-288,y:-8,z:6,w:16,d:16,h:160,tone:"dark"}, head={...CYL,id:"lh",x:-300,y:-20,z:166,w:40,d:40,h:12,tone:"sun"}, hood=S.sh?[{...CYL,id:"hd",x:-312,y:-32,z:180,w:64,d:64,h:6,tone:"dark"}]:[]; return {B:[pad,pole,head,...hood,pl,ref],L:[under(pl,on?"꽃이 펴요":"꽃이 안 펴요",{tone:on?"ok":"bad"}),under(ref,"멀리 있는 국화",{tone:"mute"}),{id:"lp",x:-280,y:0,z:190,dy:-14,text:"가로등",tone:"sun"}],W:[{p:[[-280,0,166],[px-30,0,90]],tone:"sun",arrow:1,over:1}],V:[[-320,0,0],[300,0,200]]}; }},
      {n:"기후 변화",k:"직접 해보기",h:"봄이 따뜻해지면 꽃도 빨리 와요",legend:"벌이 앞당겨지는 정도는 설명을 위한 가정이에요.",
       b:`<p>봄 기온이 오르면 온도 합이 빨리 차올라 꽃이 일찍 펴요. 그런데 꽃가루를 옮길 벌이 같은 만큼 앞당겨질까요?</p>`,
       c:S=>{ const bd=bloomDay(S.wm), bv=beeDay(S.wm), gap=bv-bd; return ctl(range("봄 기온이 오른 정도","wm",S.wm,0,4,1,"+"+S.wm+"℃","그대로","4℃ 높음"))+`<p>꽃은 ${BD0-bd}일 앞당겨져 <b>${dateOf(bd)}</b>에 펴요. 벌은 ${3*S.wm}일만 앞당겨진다면 ${gap>0?`꽃이 벌보다 <b>${gap}일 먼저</b> 펴서 꽃가루를 옮길 벌이 없어요.`:"꽃이 필 때 벌이 나와 있어요."}</p>`; },
       r:`때가 어긋나면 열매를 맺기 어려워질 수 있어요. 기후는 earth 앱에서 더 배워요.`,
       scene:S=>{ const bd=bloomDay(S.wm), bv=beeDay(S.wm), f0=part("plant3Flower","f0",xd(BD0),-110,{w:70,d:70,h:110,pc:"pink"}), f1=part("plant3Flower","f1",xd(bd),110,{w:70,d:70,h:110,pc:"pink"}); return {B:[f0,f1,...bee("e0",xd(beeDay(0)),-50),...bee("e1",xd(bv),170)],L:[{id:"r0",x:-330,y:-110,z:0,dy:10,text:"지금",tone:"mute"},{id:"r1",x:-330,y:110,z:0,dy:10,text:"+"+S.wm+"℃",tone:"sun"},{id:"t0",x:xd(59),y:0,z:0,dy:24,text:"4월 1일",tone:"mute"},{id:"t1",x:xd(89),y:0,z:0,dy:24,text:"5월 1일",tone:"mute"},above(f1,dateOf(bd),{tone:"ok"}),above(f0,dateOf(BD0),{tone:"mute"})],W:[{p:[[xd(45),0,2],[xd(89)+30,0,2]],tone:"mute"}],V:[[-340,-170,0],[170,200,0]]}; }}
    ]};
})();

/* ═════════ 열매와 씨 퍼뜨리기 ═════════ */
const FRUIT=(()=>{
  const ball=(id,cx,cy,z,r,tone)=>[{...CYL,id:id+"a",x:cx-r*.75,y:cy-r*.75,z,w:r*1.5,d:r*1.5,h:r*.45,tone},{...CYL,id:id+"b",x:cx-r,y:cy-r,z:z+r*.45,w:r*2,d:r*2,h:r,tone},{...CYL,id:id+"c",x:cx-r*.75,y:cy-r*.75,z:z+r*1.45,w:r*1.5,d:r*1.5,h:r*.45,tone}];
  const CK=["초록","노랑","빨강"], FC=["green","sun","bad"];
  const SP=[15,5,3], AN=["직박구리","고라니","다람쥐"], MAXD=900, KX=440/MAXD;
  const critter=(k,x,y)=>k===0?[{...CYL,id:"an0",x:x-17,y:y-11,z:60,w:34,d:22,h:16,tone:"dark"},{...CYL,id:"an1",x:x+10,y:y-8,z:70,w:16,d:16,h:14,tone:"dark"},{id:"an2",x:x+26,y:y-3,z:74,w:10,d:6,h:5,tone:"sun"},{id:"an3",x:x-34,y:y-5,z:62,w:20,d:10,h:5,tone:"dark"}]
    :k===1?[{id:"an0",x:x-24,y:y-11,z:20,w:48,d:22,h:22,tone:"dark"},{id:"an1",x:x+16,y:y-6,z:36,w:10,d:10,h:26,tone:"dark"},{id:"an2",x:x+18,y:y-6,z:56,w:22,d:10,h:10,tone:"dark"},...[[-20,-9],[-20,3],[14,-9],[14,3]].map(([a,b],i)=>({id:"an"+(3+i),x:x+a,y:y+b,z:0,w:6,d:6,h:20,tone:"dark"}))]
    :[{...CYL,id:"an0",x:x-10,y:y-7,z:4,w:20,d:14,h:14,tone:"dark"},{...CYL,id:"an1",x:x+8,y:y-5,z:12,w:10,d:10,h:10,tone:"dark"},{...CYL,id:"an2",x:x-22,y:y-5,z:6,w:9,d:10,h:28,tone:"sun"}];
  const TYPE=[["단풍나무 날개 열매",1],["민들레 씨",.3],["날개 없는 씨",5]], WUNIT=190/(8*20/.3);
  const hit=(hk,fu)=>Math.min(.95,hk*.09*[.35,1][fu]), U20=(()=>{ const r=rng(5); return seq(20,()=>r()); })();
  const BUR=(hk,fu)=>U20.map(u=>u<hit(hk,fu));
  const vel=dr=>dr<50?0:2+(dr-50)*.05, land=(v,a)=>{ const vy=v*Math.sin(a), t=(vy+Math.sqrt(vy*vy+19.6*.6))/9.8; return [v*Math.cos(a)*t,t]; };
  const U200=(()=>{ const r=rng(11); return seq(200,()=>r()); })();
  const bins=ml=>{ const c=Array(9).fill(0); for(const u of U200){ const d=-ml*Math.log(1-u); c[Math.min(8,Math.floor(d/5))]++; } return c; };
  const surv=c=>Math.round(c[0]*.1+(200-c[0])*.6);
  const ANGS=[30,45,60];
  return {id:"fruit",title:"열매와 씨 퍼뜨리기",sub:"한 곳에 붙박인 식물이 씨앗을 멀리 보내는 여러 가지 방법을 살펴봐요.",legend:EX,key:"열매 씨방 산포 새 바람 물 갈고리 튕기기 종자 퍼뜨리기",
    init:()=>({step:0,dd:30,rp:50,an:0,tm:30,wd:4,hh:10,ar:10,wt:0,hk:5,fu:1,dr:70,ag:1,ml:8}), enter:S=>{},
    goals:[["씨방이 열매가 돼요",0],["익으면 색과 맛이 변해요",1],["새와 짐승이 옮겨요",2],["바람으로 날아가요",3],["물에 떠서 가요",4],["달라붙어 가요",5],["터져서 튕겨요",6],["멀리 보내는 까닭",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["꽃이 진 지",S.dd+"일",0],["씨방 크기","처음의 "+num1(1+S.dd/60*5)+"배",1]];
      if(s===1) return [["색",CK[S.rp<40?0:S.rp<70?1:2],1],["단맛",num1(2+13*S.rp/100)+"%",0],["씨",Math.min(100,Math.round(S.rp*1.6))+"% 여묾",0]];
      if(s===2) return [["먹은 뒤",S.tm+"분",0],["씨가 떨어진 곳","약 "+num(SP[S.an]*S.tm)+" m",1]];
      if(s===3) return TYPE.map((t,i)=>[t[0].split(" ")[0],num(S.wd*S.hh/t[1])+" m",i===1?1:0]);
      if(s===4){ const d=1.1*(1-S.ar/100); return [["열매 밀도",d.toFixed(2),0],["물 밀도",(S.wt?1.03:1).toFixed(2),0],["결과",d<(S.wt?1.03:1)?"떠요":"가라앉아요",1]]; }
      if(s===5) return [["붙을 확률",pct(hit(S.hk,S.fu)),0],["달라붙은 열매",BUR(S.hk,S.fu).filter(Boolean).length+" / 20개",1]];
      if(s===6){ const v=vel(S.dr); return [["튕기는 속도",v?v.toFixed(1)+" m/s":"터지지 않음",0],["날아간 거리",v?"약 "+(land(v,ANGS[S.ag]*Math.PI/180)[0]).toFixed(1)+" m":"–",1]]; }
      const c=bins(S.ml); return [["그늘 안에 떨어진 씨",c[0]+" / 200개",0],["자라는 새싹","약 "+surv(c)+"그루",1]]; },
    steps:[
      {n:"씨방과 열매",k:"직접 해보기",h:"꽃이 지면 씨방이 열매가 돼요",
       b:`<p>수정이 끝나면 꽃잎은 시들어 떨어져요. 밑씨는 <b>씨앗</b>이 되고, 씨방은 점점 자라 <b>열매</b>가 돼요.</p>`,
       c:S=>ctl(range("꽃이 진 뒤","dd",S.dd,0,60,5,S.dd+"일","0일","60일"))+`<p>${S.dd<10?"꽃잎이 남아 있고 씨방은 작아요.":S.dd<30?"꽃잎이 떨어지고 씨방이 부풀어요.":"씨방이 자라 열매가 됐어요."} 처음의 <b>${num1(1+S.dd/60*5)}배</b>예요.</p>`,
       r:`열매의 껍질과 살은 씨방이 자란 것이고, 씨앗은 밑씨가 자란 것이에요.`,
       scene:S=>{ const f=part("plant3Flower","fl",-60,0,{w:110,d:110,h:170,fr:S.dd/60,fc:"green",sd:1,pc:"pink"}), g=part("bar","gz",150,0,{w:50,d:50,h:6+S.dd/60*150,m:"acc",grow:1}); return {B:[f,g],L:[above(f,S.dd<10?"씨방":"열매 (속에 씨앗)",{tone:"sun"}),above(g,"크기 ×"+num1(1+S.dd/60*5),{tone:"mute"})],V:[[-60,0,200],[200,0,0]]}; }},
      {n:"익는 열매",k:"직접 해보기",h:"씨가 여물면 빨갛고 달아져요",
       b:`<p>열매는 씨가 다 여물기 전에는 초록색이고 맛이 없어요. 씨가 여물면 색이 변하고 달아져서 새의 눈에 띄어요.</p>`,
       c:S=>ctl(range("익은 정도","rp",S.rp,0,100,10,S.rp+"%","덜 익음","다 익음"))+`<p>씨는 <b>${Math.min(100,Math.round(S.rp*1.6))}%</b> 여물었고 단맛은 ${num1(2+13*S.rp/100)}%예요. ${S.rp<40?"초록빛이라 새가 거의 눈여겨보지 않아요.":S.rp<70?"색이 변하는 중이에요. 씨가 거의 다 여물었어요.":"빨갛게 익어 새의 눈에 잘 띄어요."}</p>`,
       r:`많은 열매는 익을 때 에틸렌이라는 기체 호르몬을 내놓아 스스로 익는 것을 도와요.`,legend:"단맛과 씨의 여문 정도는 설명을 위해 만든 예시예요.",
       scene:S=>{ const k=S.rp<40?0:S.rp<70?1:2, f=part("plant3Flower","fl",-150,0,{w:110,d:110,h:170,fr:1,fc:FC[k],pc:"pink"}), s1=part("bar","sg",70,0,{w:46,d:46,h:6+(2+13*S.rp/100)*8,m:"sun",grow:1}), s2=part("bar","sd",220,0,{w:46,d:46,h:6+Math.min(100,S.rp*1.6)*1.2,m:"acc",grow:1}), bird=S.rp>=70?critter(0,-60,60).map(b=>({...b,id:"bd"+b.id})):[]; return {B:[f,s1,s2,...bird],L:[under(f,CK[k]+" 열매",{tone:"mute"}),above(s1,"단맛",{tone:"sun"}),above(s2,"씨가 여묾",{tone:"ok"}),...(S.rp>=70?[{id:"bl",x:-60,y:60,z:84,dy:-16,text:"새가 찾아와요",tone:"sun"}]:[])],V:[[-210,0,0],[240,0,200]]}; }},
      {n:"동물 택배",k:"직접 해보기",h:"동물이 씨를 멀리 데려가요",legend:"이동 속도는 설명을 위한 예시예요. 그림의 거리는 모두 같은 눈금이에요.",
       b:`<p>새와 짐승은 열매를 먹고 돌아다니다가 씨를 똥과 함께 떨어뜨려요. 단단한 씨는 소화되지 않고 지나가기도 해요.</p>`,
       c:S=>ctl(picks("누가 먹었을까요?","an",AN,S.an)+range("먹은 뒤 지난 시간","tm",S.tm,0,60,5,S.tm+"분","0분","60분"))+`<p>${AN[S.an]}가 분당 ${SP[S.an]} m씩 움직이면 ${S.tm}분 뒤 어미 나무에서 <b>${num(SP[S.an]*S.tm)} m</b> 떨어진 곳에 씨가 떨어져요.</p>`,
       r:`다람쥐가 묻어 두고 잊은 도토리에서 싹이 나기도 해요.`,
       scene:S=>{ const d=SP[S.an]*S.tm, px=-220+d*KX, tree=[{...CYL,id:"tr",x:-312,y:-12,z:0,w:24,d:24,h:90,tone:"dark"},{...CYL,id:"cr",x:-350,y:-50,z:90,w:100,d:100,h:56,tone:"acc"}], an=critter(S.an,px,0), seed={...CYL,id:"sd",x:px-6,y:42,z:0,w:12,d:12,h:10,tone:"dark"}, pad=part("pad","gd",-20,0,{w:660,d:60,h:4}); return {B:[pad,...tree,...an,seed],L:[{id:"tl",x:-300,y:0,z:150,dy:-18,text:"어미 나무",tone:"mute"},{id:"sl",x:px,y:42,z:0,dy:26,text:d?`씨가 떨어진 곳 약 ${num(d)} m`:"먹은 자리",tone:"sun"},{id:"al",x:px,y:0,z:S.an?60:80,dy:-26,text:AN[S.an],tone:"mute"}],W:[{p:[[-300,0,2],[px,0,2]],tone:"sun",arrow:d>0}],V:[[-360,-60,0],[290,60,150]]}; }},
      {n:"바람 타기",k:"직접 해보기",h:"천천히 떨어질수록 멀리 가요",legend:"떨어지는 속도와 거리는 어림값이에요. 실제 바람은 위아래로 흔들려요.",
       b:`<p>천천히 떨어지는 씨앗은 오래 떠서 바람을 타고 멀리 가요. 단풍나무는 날개로 빙글빙글 돌고, 민들레는 솜털로 떠요.</p>`,
       c:S=>{ const D=TYPE.map(t=>S.wd*S.hh/t[1]); return ctl(range("바람의 세기","wd",S.wd,0,8,1,S.wd+" m/s","잔잔함","센 바람")+range("떨어뜨리는 높이","hh",S.hh,2,20,2,S.hh+" m","2 m","20 m"))+`<p>거리 = 바람 × 높이 ÷ 떨어지는 속도예요. 단풍 <b>${num(D[0])} m</b>, 민들레 <b>${num(D[1])} m</b>, 날개 없는 씨 ${num(D[2])} m가 가요.</p>`; },
       r:`떨어지는 속도는 단풍 날개 열매가 초속 1 m쯤, 민들레 씨가 초속 0.3 m쯤이에요.`,
       scene:S=>{ const D=TYPE.map(t=>S.wd*S.hh/t[1]), B=chart(D,{x:-170,sp:170,w:50,d:56,unit:WUNIT,id:"wg",lag:60,tone:i=>i===1?"sun":"acc"}), top=B.map(b=>b.h+8), X=[-170,0,170], seeds=[{...CYL,id:"s0",x:X[0]-8,y:-8,z:top[0],w:16,d:16,h:12,tone:"dark"},prism("w0",[[X[0]+4,top[0]+10],[X[0]+46,top[0]+16],[X[0]+56,top[0]+32],[X[0]+42,top[0]+42],[X[0]+4,top[0]+20]],{y:-3,t:6,tone:"sun"}),{...CYL,id:"s1",x:X[1]-5,y:-5,z:top[1],w:10,d:10,h:12,tone:"dark"},rod("st1",[X[1],top[1]+12],[X[1],top[1]+42],{y:-1,t:2,width:2,tone:"dark"}),...seq(7,i=>{ const a=-.6+i*.2*Math.PI; return rod("br"+i,[X[1],top[1]+42],[X[1]+Math.sin(a)*24,top[1]+42+Math.cos(a)*18],{y:-1,t:2,width:2,tone:""}); }),{...CYL,id:"s2",x:X[2]-10,y:-10,z:top[2],w:20,d:20,h:16,tone:"dark"}]; return {B:[...B,...seeds],L:[...B.map((b,i)=>under(b,TYPE[i][0],{tone:"mute"})),...B.map((b,i)=>({id:"d"+i,x:X[i],y:0,z:top[i]+60,dy:-24,text:num(D[i])+" m",tone:i===1?"sun":"mute"}))],V:[[-210,0,0],[210,0,240]]}; }},
      {n:"물 위로",k:"직접 해보기",h:"코코넛은 물에 떠서 바다를 건너요",legend:"씨 조직의 밀도를 1.1로 둔 예시예요.",
       b:`<p>코코넛 열매는 속에 빈 공간과 섬유가 많아 물보다 가벼워요. 바다에 떠서 먼 섬까지 가기도 해요.</p>`,
       c:S=>{ const wd=S.wt?1.03:1, d=1.1*(1-S.ar/100); return ctl(range("속이 빈 공간","ar",S.ar,0,40,5,S.ar+"%","0%","40%")+picks("물","wt",["민물 (1.00)","바닷물 (1.03)"],S.wt))+`<p>열매 밀도 1.1 × (1 − ${S.ar/100}) = <b>${d.toFixed(2)}</b>. 물은 ${wd.toFixed(2)}이니 ${d<wd?"열매가 더 가벼워서 <b>떠요</b>.":"열매가 더 무거워서 <b>가라앉아요</b>."}</p>`; },
       r:`물가에 사는 식물 중에는 열매에 공기주머니가 있어 물에 떠서 퍼지는 것이 있어요.`,
       scene:S=>{ const wd=S.wt?1.03:1, d=1.1*(1-S.ar/100), fl=d<wd, r=34, z0=fl?90-Math.min(1,d/wd)*2*r:0, water={id:"wat",x:-200,y:-90,z:0,w:300,d:180,h:90,tone:"ghost"}, c=ball("cc",-50,0,z0,r,"dark"), b1=part("bar","b1",170,0,{w:44,d:44,h:6+d*150,m:fl?"acc":"bad",grow:1}), b2=part("bar","b2",250,0,{w:44,d:44,h:6+wd*150,m:"steel",grow:1}); return {B:[water,...c,b1,b2],L:[{id:"wl",x:-200,y:90,z:90,dy:-10,text:S.wt?"바닷물":"민물",tone:"mute"},above(b1,"열매 "+d.toFixed(2),{tone:fl?"ok":"bad"}),under(b2,"물 "+wd.toFixed(2),{tone:"mute"}),{id:"cl",x:-50,y:0,z:z0+r*2,dy:-22,text:fl?"떠요":"가라앉아요",tone:fl?"ok":"bad"}],V:[[-210,0,0],[290,0,200]]}; }},
      {n:"달라붙기",k:"직접 해보기",h:"갈고리로 털과 옷에 붙어요",legend:"붙을 확률은 설명을 위한 예시이고, 붙는 개수는 실제 계산이에요.",
       b:`<p>도깨비바늘이나 우엉은 열매 끝이 갈고리처럼 생겨서 동물의 털이나 사람 옷에 달라붙어요. 그러다 먼 곳에서 떨어져요.</p>`,
       c:S=>{ const p=hit(S.hk,S.fu), n=BUR(S.hk,S.fu).filter(Boolean).length; return ctl(range("갈고리 수","hk",S.hk,0,10,1,S.hk+"개","없음","많음")+picks("옷","fu",["매끈한 옷","털이 있는 옷"],S.fu))+`<p>열매 하나가 붙을 확률은 ${pct(p)}예요. 풀숲의 열매 20개 가운데 <b>${n}개</b>가 붙었어요.</p>`; },
       r:`벨크로(찍찍이)는 이런 열매의 갈고리를 보고 만들었다고 알려져 있어요.`,
       scene:S=>{ const st=BUR(S.hk,S.fu); let k=0; const B=st.map((on,i)=>{ const j=on?k++:0; return on?{...CYL,id:"bu"+i,x:156+(j%5)*9-6,y:20,z:6+Math.floor(j/5)*9,w:12,d:12,h:10,tone:"dark"}:{...CYL,id:"bu"+i,x:-250+(i%5)*40-7,y:-60+Math.floor(i/5)*40-7,z:0,w:14,d:14,h:12,tone:"dark"}; }), man=part("person","me",170,0,{w:44,d:44,h:96,m:"acc"}), pad=part("pad","gd",-170,0,{w:230,d:190,h:4}); return {B:[pad,man,...B],L:[under(pad,"풀숲의 열매 20개",{tone:"mute"}),under(man,k+"개 붙었어요",{tone:"sun"})],V:[[-290,-100,0],[230,100,100]]}; }},
      {n:"튕겨 나가기",k:"직접 해보기",h:"꼬투리가 터지며 씨를 쏘아요",legend:"튕기는 속도는 설명을 위한 예시예요.",
       b:`<p>봉선화나 일부 콩과 식물의 꼬투리는 마르면서 비틀려요. 팽팽해지다 갑자기 터지면 씨가 튕겨 나가요.</p>`,
       c:S=>{ const v=vel(S.dr), a=ANGS[S.ag]*Math.PI/180; return ctl(range("꼬투리가 마른 정도","dr",S.dr,0,100,10,S.dr+"%","촉촉함","바싹 마름")+picks("튀어 나가는 각도","ag",ANGS.map(x=>x+"도"),S.ag))+`<p>${v?`속도 ${v.toFixed(1)} m/s, 각도 ${ANGS[S.ag]}도로 쏘면 씨가 약 <b>${land(v,a)[0].toFixed(1)} m</b> 날아가요. 45도쯤이 가장 멀리 가요.`:"아직 덜 말라서 터지지 않아요. 50% 넘게 마르면 터져요."}</p>`; },
       r:`씨가 멀리 가면 어미 곁에서 다투는 일이 줄어요.`,
       scene:S=>{ const v=vel(S.dr), a=ANGS[S.ag]*Math.PI/180, X0=-250, pod=v?[rod("h1",[X0,20],[X0-14,62],{y:-5,t:8,width:6,tone:"sun"}),rod("h2",[X0,20],[X0+14,62],{y:-5,t:8,width:6,tone:"sun"})]:[rod("pd",[X0,20],[X0,64],{y:-5,t:10,width:12,tone:"acc"})], seeds=v?[.85,.95,1,1.05].map((m,i)=>({...CYL,id:"sd"+i,x:X0+land(v*m,a)[0]*100-6,y:-36+i*24-6,z:0,w:12,d:12,h:10,tone:"dark"})):[], T=land(v,a)[1], path=v?seq(17,i=>{ const t=T*i/16; return [X0+v*Math.cos(a)*t*100,0,60+(v*Math.sin(a)*t-4.9*t*t)*100]; }):[], pad=part("pad","gd",-120,0,{w:340,d:130,h:4}); return {B:[pad,...pod,...seeds],L:[0,1,2].map(i=>({id:"m"+i,x:X0+i*100,y:60,z:0,dy:18,text:i+" m",tone:"mute"})),W:v?[{p:path,tone:"sun",over:1}]:[],V:[[-330,0,0],[0,0,170]]}; }},
      {n:"멀리 가는 까닭",k:"직접 해보기",h:"어미 곁은 자리를 얻기 어려워요",legend:"작은 모형으로 계산했어요. 살아남는 비율(그늘 안 10%, 밖 60%)은 예시예요.",
       b:`<p>어미 나무 바로 아래에 떨어진 씨앗은 그늘과 뿌리에 밀려 자라기 어려워요. 멀리 갈수록 자리를 얻기 쉬워요.</p>`,
       c:S=>{ const c=bins(S.ml); return ctl(range("씨가 날아가는 평균 거리","ml",S.ml,1,30,1,S.ml+" m","가까이","멀리"))+`<p>씨 200개 중 <b>${c[0]}개</b>가 5 m 안에 떨어졌어요. 그늘 안 10%, 밖 60%가 자란다면 새싹은 약 <b>${surv(c)}그루</b>예요.</p>`; },
       r:`멀리 간다고 늘 좋은 건 아니에요. 알맞은 땅에 닿을 확률도 함께 따져야 해요.`,
       scene:S=>{ const c=bins(S.ml), B=chart(c,{x:-190,sp:48,w:34,d:56,unit:.8,id:"hs",lag:30,tone:i=>i?"acc":"bad"}), tree=[{...CYL,id:"tr",x:-322,y:-10,z:0,w:20,d:20,h:80,tone:"dark"},{...CYL,id:"cr",x:-355,y:-45,z:80,w:90,d:90,h:50,tone:"acc"}]; return {B:[...tree,...B],L:[above(B[0],"그늘 안",{tone:"bad"}),under(B[0],"0~5 m",{tone:"mute"}),under(B[4],"20~25 m",{tone:"mute"}),under(B[8],"40 m 넘게",{tone:"mute"})],V:[[-360,0,0],[250,0,170]]}; }}
    ]};
})();

/* ═════════ 나이테 ═════════ */
const RING=(()=>{
  const K=Math.SQRT1_2, LN=["껍질","체관부","형성층","물관부 (나무)","속"];
  const LINFO=["나무 바깥을 감싸서 추위와 벌레, 불로부터 지켜 줘요.","잎에서 만든 설탕물이 내려가는 길이에요.","아주 얇은 층이에요. 세포가 나뉘어 안쪽에는 나무를, 바깥쪽에는 체관부를 더해요.","물이 올라가는 길이고 나무의 대부분이에요. 해마다 한 겹씩 쌓여요.","한가운데의 부드러운 부분이에요."];
  const LMID=[.965,.915,.83,.435,0];
  const PREV=[9,12,8,11,10,9], PG=[0,0,0,0,.12,.42,.67,.82,.92,.97,1,1];
  const prevR=(()=>{ let c=8; return PREV.map(x=>c+=x); })();
  const NT=[7,11,15], TN=["소나무","느티나무","참나무"];
  const tree=memo(k=>{ const r=rng(30+k), n=NT[k], w=seq(n,()=>.6+r()*.8), s=w.reduce((a,b)=>a+b), rr=[]; let c=0; w.forEach(x=>{ c+=x*72/s; rr.push(c); }); return {n,rr,mk:rr.map((r1,i)=>r1-(r1-(i?rr[i-1]:0))*.19)}; });
  const W0=[3,3.4,2.7,3.6,3.3,3,3.4,3.7,3.1], EV=[["보통 해",1],["가뭄이 든 해",.35],["여름이 추운 해",.55]];
  const ringsOf=(ev,ey)=>{ const w=W0.map((x,i)=>i===ey-1?x*EV[ev][1]:x); let c=5; return {w,rr:w.map(x=>c+=x*2.4)}; };
  const OLD=[["마을 어귀의 느티나무",300,"조선 영조 임금 때쯤"],["정이품송",600,"세종대왕이 나라를 다스리던 때쯤"],["천 년 된 큰 나무",1100,"신라가 저물고 고려가 세워질 때쯤"],["브리슬콘소나무",4800,"이집트에 큰 피라미드가 세워지기도 전"]];
  const SAP=10, Rl=72, mins=s=>s<60?s+"초":Math.round(s/60)+"분";
  const at=(r,z)=>({x:r*K,y:-r*K,z});
  const logAt=(id,o)=>part("plant3Log",id,0,0,o);
  return {id:"ring",title:"나이테",sub:"나무는 해마다 한 줄씩 자라난 흔적을 줄기 속에 남겨요.",legend:EX,key:"나이테 형성층 춘재 추재 심재 변재 생장추 연륜연대학",
    init:()=>({step:0,ly:3,mn:6,tk:0,cn:0,ev:1,ey:5,of:20,mt:1,ot:1,ay:40}), enter:S=>{},
    changed:(S,k)=>{ if(k==="tk") S.cn=0; },
    acts:{count:S=>{ S.cn=Math.min(NT[S.tk],S.cn+1); }, reset:S=>{ S.cn=0; }},
    goals:[["줄기 속의 층",0],["봄과 여름의 색 차이",1],["줄을 세어 나이 알기",2],["좁은 줄이 알려 주는 날씨",3],["나이테를 뽑는 방법",4],["아주 오래 사는 나무",5],["심재와 변재",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["고른 층",LN[S.ly],1],["위치",["가장 바깥","껍질 안쪽","체관부 안쪽","형성층 안쪽","한가운데"][S.ly],0]];
      if(s===1){ const p=PG[S.mn]; return [["달",S.mn+"월",0],["올해 새 줄",Math.round(p*100)+"%",1],["새로 생기는 세포",S.mn<=6?"크고 연해요":"작고 진해요",0]]; }
      if(s===2) return [["센 줄",S.cn+"개",1],["나이",S.cn===NT[S.tk]?NT[S.tk]+"살쯤":"–",0]];
      if(s===3){ const {w}=ringsOf(S.ev,S.ey); return [["고른 줄",S.ey+"번째",0],["폭",num1(w[S.ey-1])+" mm",1]]; }
      if(s===4){ const n=S.mt?seq(12,i=>6*(i+1)).filter(r=>r>Math.abs(S.of)).length:12; return [["진짜 줄","12개",0],["센 줄",n+"개",1]]; }
      if(s===5){ const o=OLD[S.ot]; return [["나이",num(o[1])+"살쯤",1],["줄을 세는 시간",mins(o[1]),0]]; }
      const heart=S.ay>SAP?Math.round(Math.pow((S.ay-SAP)/S.ay,2)*100):0; return [["나이",S.ay+"살",0],["심재",heart+"%",1],["변재",100-heart+"%",0]]; },
    steps:[
      {n:"줄기 속",k:"직접 해보기",h:"줄기를 가로로 자르면 층이 보여요",legend:"층의 두께는 알아보기 쉽게 과장했어요.",
       b:`<p>줄기를 가로로 자르면 겹겹의 층이 보여요. 그중 아주 얇은 <b>형성층</b>이 세포를 만들어 줄기를 굵게 해요.</p>`,
       c:S=>ctl(picks("살펴볼 층","ly",LN,S.ly))+`<p><b>${LN[S.ly]}</b>: ${LINFO[S.ly]}</p>`,
       r:`나무가 굵어지는 건 형성층이 해마다 새 세포를 더하기 때문이에요. 풀은 대개 형성층이 없어 나이테도 없어요.`,
       scene:S=>{ const lg=logAt("lg",{w:200,d:200,h:70,ly:1,sel:S.ly}), R=98; return {B:[lg],L:[{id:"nm",...at(R*LMID[S.ly],70),dy:-16,text:LN[S.ly],tone:"sun"}],V:[[0,0,120]]}; }},
      {n:"봄과 여름",k:"직접 해보기",h:"봄에는 연하고 여름 끝에는 진해요",legend:"달마다 자라는 정도는 설명을 위해 만든 예시예요.",
       b:`<p>봄에는 물이 넉넉해 큰 세포를 많이 만들어서 색이 연해요. 여름이 끝나 갈수록 작고 단단한 세포가 생겨 색이 진해져요.</p><p>진한 띠 하나가 한 해의 끝이에요.</p>`,
       c:S=>{ const p=PG[S.mn]; return ctl(range("달","mn",S.mn,3,11,1,S.mn+"월","3월","11월"))+`<p>${S.mn}월에는 올해 새 줄이 <b>${Math.round(p*100)}%</b> 자랐어요. ${S.mn<=3?"아직 자라기 전이에요.":S.mn<=6?"크고 연한 세포를 만들고 있어요.":S.mn<=10?"작고 진한 세포를 만들고 있어요.":"겨울이 와서 자라기를 멈췄어요."}</p>`; },
       r:`봄에 만든 연한 부분을 춘재, 늦여름 이후에 만든 진한 부분을 추재라고 해요.`,
       scene:S=>{ const p=PG[S.mn], rr=[...prevR,prevR.at(-1)+12*p], lg=logAt("lg",{w:170,d:170,h:64,rr,efl:p?Math.min(p,.67)/p:1}); return {B:[lg],L:[{id:"nw",...at(rr.at(-1)-1,64),dy:-18,text:"올해 새 줄",tone:"sun"},{id:"mo",x:0,y:0,z:0,dy:92,text:S.mn+"월",tone:"mute"}],V:[[0,0,110]]}; }},
      {n:"줄 세기",k:"직접 해보기",h:"점을 하나씩 짚으며 줄을 세어요",
       b:`<p>나이테 한 줄은 온대 지방에서 보통 한 해예요. 한가운데에서 바깥으로 줄을 하나씩 세면 나무의 나이를 알 수 있어요.</p>`,
       c:S=>{ const n=NT[S.tk]; return ctl(picks("그루터기","tk",TN,S.tk)+act("count","줄 하나 세기")+act("reset","처음부터",1))+`<p>${S.cn===n?`다 셌어요. 줄이 <b>${n}개</b>니까 이 나무는 ${n}살쯤이에요.`:S.cn?`지금까지 <b>${S.cn}개</b>를 셌어요.`:"흰 점이 줄마다 하나씩 있어요. 눌러서 세어 보세요."}</p>`; },
       r:`땅에서 높이 자른 단면이라 그 높이까지 자란 몇 해는 빠져 있어요.`,
       scene:S=>{ const t=tree(S.tk), lg=logAt("lg",{w:170,d:170,h:64,rr:t.rr,mk:t.mk,mc:S.cn}); return {B:[lg],L:[{id:"cn",x:0,y:0,z:64,dy:86,text:S.cn+"개 셌어요",tone:"sun"}],V:[[0,0,110]]}; }},
      {n:"좁은 줄",k:"직접 해보기",h:"좁은 줄은 힘든 해를 알려 줘요",legend:"줄의 폭은 설명을 위해 만든 예시예요.",
       b:`<p>줄 사이의 폭은 그해에 자란 양이에요. 날씨가 좋으면 넓고, 가물거나 추우면 좁아요. 나무는 날씨를 일기처럼 적어 둬요.</p>`,
       c:S=>{ const {w}=ringsOf(S.ev,S.ey); return ctl(picks("그해의 날씨","ev",EV.map(e=>e[0]),S.ev)+range("안쪽부터 몇 번째 줄","ey",S.ey,1,9,1,S.ey+"번째","안쪽","바깥"))+`<p>${S.ey}번째 줄의 폭은 <b>${num1(w[S.ey-1])} mm</b>예요. ${S.ev?"눈에 띄게 좁아요. 그늘이나 병 때문일 수도 있어요.":"다른 줄과 비슷해요."}</p>`; },
       r:`나이테로 옛날 날씨와 나무의 나이를 알아내는 학문을 연륜연대학이라고 해요.`,
       scene:S=>{ const {w,rr}=ringsOf(S.ev,S.ey), lg=part("plant3Log","lg",-150,0,{w:170,d:170,h:64,rr}), B=chart(w,{x:20,sp:34,w:24,d:40,unit:14,id:"rw",lag:25,tone:i=>i===S.ey-1?(S.ev?"bad":"sun"):"acc"}); return {B:[lg,...B],L:[above(B[S.ey-1],S.ev?"좁은 줄":"보통",{tone:S.ev?"bad":"sun"}),under(B[0],"안쪽",{tone:"mute"}),under(B[8],"바깥",{tone:"mute"})],V:[[-250,0,0],[300,0,120]]}; }},
      {n:"뽑는 방법",k:"직접 해보기",h:"살아 있는 나무는 베지 않고 뽑아요",legend:"눈금은 그림의 칸이에요.",
       b:`<p>살아 있는 나무는 베지 않고 <b>생장추</b>라는 쇠막대로 연필만 한 나무 막대를 뽑아요. 한가운데를 지나야 줄이 다 보여요.</p>`,
       c:S=>{ const n=S.mt?seq(12,i=>6*(i+1)).filter(r=>r>Math.abs(S.of)).length:12; return ctl(picks("나무","mt",["베어 낸 그루터기","살아 있는 나무"],S.mt)+(S.mt?range("한가운데에서 벗어난 정도","of",S.of,-40,40,5,Math.abs(S.of)+"칸","가운데","멀리"):""))+`<p>${S.mt?`센 줄 <b>${n}개</b>, 진짜는 12개예요. ${n<12?`안쪽 ${12-n}줄을 놓쳐서 ${12-n}살 적게 셌어요.`:"빠짐없이 셌어요."}`:"그루터기는 단면이 다 보여서 줄 <b>12개</b>를 셀 수 있어요."}</p>`; },
       r:`구멍은 작아서 나무가 스스로 막는 경우가 많아요.`,
       scene:S=>{ const L=Math.sqrt(Math.max(0,83*83-S.of*S.of)), lg=logAt("lg",{w:170,d:170,h:64,rr:seq(12,i=>6*(i+1)),ch:S.mt?S.of:undefined}), bor=S.mt?[{id:"bor",x:-L-110,y:S.of-5,z:66,w:110,d:10,h:8,tone:"dark"}]:[]; return {B:[lg,...bor],L:[{id:"tt",x:0,y:0,z:64,dy:88,text:S.mt?"생장추로 뽑기":"베어 낸 단면",tone:"sun"}],V:[[0,0,110],[-L-110,0,0]]}; }},
      {n:"오래 사는 나무",k:"직접 해보기",h:"몇천 살 나무도 있어요",legend:"나이는 알려진 값(추정)이에요. 높이는 제곱근 눈금이에요.",
       b:`<p>나무는 죽지 않는 한 해마다 한 줄씩 더해요. 그래서 아주 오래 사는 나무에는 줄이 몇백, 몇천 개나 있어요.</p>`,
       c:S=>{ const o=OLD[S.ot]; return ctl(picks("어느 나무일까요?","ot",OLD.map(x=>x[0]),S.ot))+`<p>${josa(o[0],"은","는")} 약 <b>${num(o[1])}살</b>로 알려져 있어요. ${o[2]} 싹이 튼 셈이에요. 줄을 하나에 1초씩 세면 ${mins(o[1])}이 걸려요.</p>`; },
       r:`브리슬콘소나무는 미국 서부에 살고, 4,800살이 넘는 것도 있어요.`,
       scene:S=>{ const B=chart(OLD.map(o=>Math.sqrt(o[1])),{x:-150,sp:100,w:44,d:50,unit:2.4,id:"ol",lag:50,tone:i=>i===S.ot?"sun":"acc"}), crown=B.map((b,i)=>({...CYL,id:"cr"+i,x:b.x-11,y:b.y-8,z:b.h,w:66,d:66,h:26,tone:i===S.ot?"sun":"acc"})); return {B:[...B,...crown],L:[...B.map((b,i)=>({id:"ag"+i,x:b.x+b.w/2,y:b.y+b.d/2,z:b.h+26,dy:-26,text:num(OLD[i][1])+"살",tone:i===S.ot?"sun":"mute"}))],V:[[-210,0,0],[210,0,250]]}; }},
      {n:"나무가 되는 곳",k:"직접 해보기",h:"속은 단단한 심재가 돼요",legend:"변재의 폭을 10줄로 가정한 예시예요.",
       b:`<p>나이가 들면 한가운데는 물이 흐르지 않는 <b>심재</b>가 돼요. 바깥 <b>변재</b>에서만 물이 올라가요.</p>`,
       c:S=>{ const hv=S.ay>SAP?Math.round(Math.pow((S.ay-SAP)/S.ay,2)*100):0; return ctl(range("나무의 나이","ay",S.ay,5,60,5,S.ay+"살","5살","60살"))+`<p>${S.ay<=SAP?"아직 줄이 10개 이하라서 모두 변재예요.":`안쪽 ${S.ay-SAP}줄은 심재, 바깥 ${SAP}줄은 변재예요. 단면의 <b>${hv}%</b>가 심재예요.`}</p>`; },
       r:`죽은 세포벽이 쌓인 단단한 심재는 목재로 많이 쓰여요. 목재는 오랫동안 탄소를 품어요.`,
       scene:S=>{ const hv=S.ay>SAP?Math.pow((S.ay-SAP)/S.ay,2):0, rr=seq(S.ay,i=>Rl*(i+1)/S.ay), hw=S.ay>SAP?Rl*(S.ay-SAP)/S.ay:0, lg=part("plant3Log","lg",-100,0,{w:170,d:170,h:64,rr,hw}), b1=part("bar","hb",150,0,{w:44,d:44,h:6+hv*150,m:"card",grow:1}), b2=part("bar","sb",230,0,{w:44,d:44,h:6+(1-hv)*150,m:"sun",grow:1}); return {B:[lg,b1,b2],L:[above(b1,"심재 "+Math.round(hv*100)+"%",{tone:"mute"}),under(b2,"변재 "+Math.round((1-hv)*100)+"%",{tone:"sun"})],V:[[-190,0,0],[280,0,170]]}; }}
    ]};
})();
