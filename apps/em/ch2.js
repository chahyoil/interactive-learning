"use strict";
/* ═════════ 2장 전류와 회로 ═════════
   새 부품 3개: em2Cell(건전지), em2Bulb(전구), em2Res(저항과 퓨즈, kind:"fuse"면 퓨즈) */
SIZE.em2Cell=[52,52,84]; SIZE.em2Bulb=[58,58,104]; SIZE.em2Res=[100,44,40];
{
  const Q=v=>v.toFixed(1), GLASS=["rgba(235,244,252,.55)","rgba(200,220,240,.6)","rgba(170,195,225,.62)"];
  // 건전지: 몸통, 띠, 위쪽 + 단자
  ART.em2Cell=(w,d,h,o)=>{ const m=mat(o,"green"), r=Math.min(w,d)/2-2, x=w/2, y=d/2, t=h*.13;
    return cyl(x,y,0,r,h-t,m)+cyl(x,y,h*.3,r+1,h*.26,o.st==="off"?MAT.off:MAT.sun)+cyl(x,y,h-t,r*.42,t,MAT.steel)+word("+","T",x,y,h,r*.8,"#23211d"); };
  // 전구: glow(0~1)만큼 노랗게 빛나고, st:"bad"면 선이 끊어져요
  ART.em2Bulb=(w,d,h,o)=>{ const x=w/2, y=d/2, r=Math.min(w,d)/2, g=Math.max(0,Math.min(1,o.glow||0)), bad=o.st==="bad", R=r*.98, [a,b]=P(x,y,h*.6), mix=(p,q)=>Math.round(p+(q-p)*g);
    let s=cyl(x,y,0,r*.5,h*.22,MAT.steel)+cyl(x,y,h*.1,r*.54,h*.05,MAT.navy)+cyl(x,y,h*.22,r*.4,h*.1,MAT.white);
    if(g>0) s+=`<circle class="n" cx="${Q(a)}" cy="${Q(b)}" r="${Q(R*(1.5+g*.9))}" style="fill:#ffe27a;opacity:${(g*.38).toFixed(2)}"/>`;
    s+=`<circle cx="${Q(a)}" cy="${Q(b)}" r="${Q(R)}" style="fill:${bad?"#c9ced4":`rgb(${mix(219,255)},${mix(232,226)},${mix(245,96)})`};opacity:.96"/>`;
    s+=`<path class="i" d="M${Q(a-R*.6)} ${Q(b-R*.35)}q${Q(R*.12)} ${Q(-R*.45)} ${Q(R*.5)} ${Q(-R*.55)}" style="fill:none;stroke:rgba(255,255,255,.75);stroke-width:3"/>`;
    const fx=R*.3, top=b-R*.1, bot=b+R*.55, c=g>0?"#ff8a1f":"#6b7280", u=fx*.5;
    s+=bad?`<path class="i" d="M${Q(a-fx)} ${Q(bot)}V${Q(top)}l${Q(u)} ${Q(-R*.15)}M${Q(a+fx)} ${Q(bot)}V${Q(top)}l${Q(-u)} ${Q(-R*.15)}" style="fill:none;stroke:${c};stroke-width:2.4"/>`
      :`<path class="i" d="M${Q(a-fx)} ${Q(bot)}V${Q(top)}l${Q(u)} ${Q(-R*.15)} ${Q(u)} ${Q(R*.3)} ${Q(u)} ${Q(-R*.3)} ${Q(u)} ${Q(R*.15)}V${Q(bot)}" style="fill:none;stroke:${c};stroke-width:${g>0?2.8:2.2}"/>`;
    return s; };
  // 저항(색 띠가 있는 몸통)과 퓨즈(유리관 속 가는 선). ori:1이면 y 방향으로 놓아요. heat(0~1)가 크면 달아올라요.
  ART.em2Res=(w,d,h,o)=>{ const ori=o.ori, W=ori?d:w, D=ori?w:d, hot=o.heat||0, fuse=o.kind==="fuse";
    const cb=(u,v,z,du,dv,dz,m)=>ori?cube(v,u,z,dv,du,dz,m):cube(u,v,z,du,dv,dz,m);
    const ot=(u,v,du,dv,Z,fill)=>ori?onT(v,u,dv,du,Z,fill):onT(u,v,du,dv,Z,fill);
    const ln=a=>line(a.map(([u,v,z])=>ori?[v,u,z]:[u,v,z]),"#6b7a90",2.4);
    let s=cb(0,D*.4,h*.3,W,D*.2,h*.14,MAT.steel);
    if(fuse){ const z=h*.42; s+=cb(0,D*.15,h*.12,W*.2,D*.7,h*.6,MAT.steel)+cb(W*.8,D*.15,h*.12,W*.2,D*.7,h*.6,MAT.steel)+cb(W*.2,D*.2,h*.16,W*.6,D*.6,h*.52,GLASS);
      s+=o.blown?ln([[W*.2,D/2,z],[W*.38,D/2,z]])+ln([[W*.62,D/2,z],[W*.8,D/2,z]])+ot(W*.42,D*.4,W*.16,D*.2,h*.68,"rgba(40,40,40,.55)"):ln([[W*.2,D/2,z],[W*.8,D/2,z]]); }
    else { const bm=hot>.66?MAT.bad:hot>.33?MAT.sun:MAT.card, bands=o.bands||["#7a4b2a","#222","#c0392b","#c9a400"]; s+=cb(W*.18,D*.1,h*.12,W*.64,D*.8,h*.62,bm);
      bands.forEach((c,i)=>{ const u=W*.26+i*W*.11; s+=ot(u,D*.1,W*.05,D*.8,h*.74,c)+(ori?onR(u,h*.12,W*.05,h*.62,D*.9,c):onF(u,h*.12,W*.05,h*.62,D*.9,c)); });
      if(hot>.33){ const [a,b]=P(ori?D/2:W/2,ori?W/2:D/2,h*.9); for(const k of [-1,1]) s+=`<path class="i" d="M${Q(a+k*10)} ${Q(b-4)}q4 -6 0 -12t0 -12" style="fill:none;stroke:rgba(255,120,80,.85);stroke-width:2.2"/>`; } }
    return s; };
}

const OHMS=(()=>{
  // ── 2장 레슨이 함께 쓰는 도우미 (OHMS.kit) ──
  const f=(v,d=2)=>String(+(+v).toFixed(d)), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dur=I=>cl(1.2+1.2/Math.max(I,.01),.9,6);
  const sl=(label,key,v,a,b,u,st=1)=>range(label,key,v,a,b,st,f(v)+u,a+u,b+u);
  const LX=-260, TOP=-110, BOT=110, RX=230, RING=[[LX,0],[LX,TOP],[RX,TOP],[RX,BOT],[LX,BOT],[LX,0]];
  const wire=(pts,I,tone="sun",n=4)=>({p:pts.map(([x,y])=>[x,y,2]),tone:"road",flow:I>0?go2(dur(I),tone,n):null});
  const glow=(P,Pn)=>cl(Math.sqrt(Math.max(0,P)/Pn),0,1);
  const sw=(S,cx=-15,cy=BOT)=>part("breaker","sw",cx,cy,{open:S.sw?0:1,hit:["sw",S.sw?0:1]});
  const tog=(label,items,S,key)=>`<div class="lb">${label}</div><div class="picks">${items.map((t,i)=>`<button type="button" data-set="${key}${i}" data-val="${S[key+i]?0:1}" aria-pressed="${!!S[key+i]}">${t}</button>`).join("")}</div>`;
  const kit={f,cl,dur,sl,wire,glow,sw,tog,LX,TOP,BOT,RX,RING};
  const RHO=[["구리",1.7e-8,"1.7×10⁻⁸"],["알루미늄",2.8e-8,"2.8×10⁻⁸"],["철",1e-7,"1.0×10⁻⁷"],["니크롬",1.1e-6,"1.1×10⁻⁶"]];
  const BANDS=[["#7a4b2a","#222","#c9a400","#c9a400"],["#7a4b2a","#c0392b","#222","#c9a400"],["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]], RMEA=[4,12,30];
  const bulbR=V=>6*Math.pow(V/12,.6);
  const GR=[[3,3],[6,6]];
  const disk=(id,x,y,z,r,h,tone)=>({id,...WHEEL,x:x-r,y:-h/2,z:z-r,w:2*r,d:h,h:2*r,tone});
  const iv=(k,V)=>k<2?V/GR[k][0]:(V?V/bulbR(V):0);
  const L={id:"ohms",title:"옴의 법칙",sub:"전압, 전류, 저항이 한 식으로 묶이는 모습을 계산해 봐요.",legend:SIM,key:"옴의 법칙 저항 비저항 전압 전류 도선 LED 그래프 옴",kit,
    init:()=>({step:0,sw:0,v:6,r:6,mea:0,ans:0,len:50,ar:1,mat:0,lv:6,gk:0,gv:6,bi:2,ma:10}),
    goals:[["V = IR로 전류 구하기",0],["전류를 재서 저항 알기",1],["길이와 굵기가 정하는 저항",2],["전구는 저항이 달라져요",4],["그래프의 기울기 읽기",5],["LED 저항 고르기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"V = IR",k:"직접 해보기",h:"전압과 저항으로 전류를 구해요",
       b:`<p>수도 호스는 <b>미는 힘</b>이 세면 물이 많이 나오고, 호스가 좁으면 적게 나와요. 전기도 닮았어요.</p><p><b>전류 = 전압 ÷ 저항</b>, 곧 I = V ÷ R이에요.</p>`,
       c:S=>{ const I=S.sw?S.v/S.r:0; return ctl(sl("전압","v",S.v,1.5,12," V",1.5)+sl("저항","r",S.r,2,20," Ω",2))+`<p>${S.sw?`${f(S.v)} V ÷ ${S.r} Ω = <b>${f(I,3)} A</b>이에요.`:"그림의 스위치를 눌러 켜 보세요."}</p>`; },
       r:`전류는 A(암페어), 전압은 V(볼트), 저항은 Ω(옴)으로 재요. 셋 중 둘만 알면 나머지 하나를 구해요.`,
       hud:S=>{ const I=S.sw?S.v/S.r:0; return [["전압",f(S.v)+" V"],["저항",S.r+" Ω"],["전류",f(I,3)+" A",1]]; },
       scene:S=>{ const I=S.sw?S.v/S.r:0, c=part("em2Cell","cell",LX,0), r=part("em2Res","res",-15,TOP,{heat:cl(I*I*S.r/40,0,1)}), s=sw(S), br=part("bar","cur",-15,5,{h:6+I*20,m:"sun",grow:1});
         return {B:[c,r,s,br],L:[under(c,f(S.v)+" V"),above(r,S.r+" Ω"),under(s,S.sw?"켜짐":"눌러서 켜요",{tone:S.sw?"sun":"mute"}),above(br,`전류 ${f(I,2)} A`,{tone:"sun"})],W:[wire(RING,I)]}; }},
      {n:"저항 구하기",k:"직접 해보기",h:"전류를 재서 저항을 알아내요",legend:"6 V 건전지에 저항 하나를 이어 전류계로 쟀다고 보았어요.",
       b:`<p>저항 값은 겉만 봐서는 몰라요. 대신 <b>6 V를 걸고 전류를 재면</b> 알 수 있어요.</p><p>I = V ÷ R을 뒤집으면 <b>R = V ÷ I</b>예요.</p>`,
       c:S=>{ const I=6/RMEA[S.mea]; return ctl(picks("저항","mea",["가","나","다"],S.mea)+picks("답","ans",["가리기","보기"],S.ans))+`<p>전류계 ${f(I)} A → R = 6 ÷ ${f(I)} = ${S.ans?`<b>${RMEA[S.mea]} Ω</b>이에요.`:"<b>?</b>"}</p>`; },
       r:`저항 부품에는 색 띠가 있어요. 띠의 색으로 저항 값을 읽을 수 있어요.`,
       hud:S=>[["전압","6 V"],["전류",f(6/RMEA[S.mea])+" A",1],["저항",S.ans?RMEA[S.mea]+" Ω":"?",1]],
       scene:S=>{ const I=6/RMEA[S.mea], c=part("em2Cell","cell",LX,0), r=part("em2Res","res",-15,TOP,{bands:BANDS[S.mea]}), m=part("monitor","amp",-30,50,{text:f(I)+" A"});
         return {B:[c,r,m],L:[under(c,"6 V"),above(r,S.ans?RMEA[S.mea]+" Ω":"R = ?",{tone:S.ans?"sun":"mute"}),above(m,"전류계",{tone:"mute"})],W:[wire(RING,I)]}; }},
      {n:"길고 가늘면",k:"직접 해보기",h:"선이 길고 가늘수록 저항이 커요",
       b:`<p>좁고 긴 호스일수록 물이 힘들게 지나가요. 전선도 같아서 <b>R = ρ × L ÷ A</b>예요.</p>`,
       c:S=>{ const A=[.5,1,2.5,4][S.ar], R=1.7e-8*S.len/(A*1e-6); return ctl(sl("길이","len",S.len,5,100," m",5)+picks("단면(mm²)","ar",["0.5","1","2.5","4"],S.ar))+`<p>L ${S.len} m, A ${A} mm² → <b>${f(R)} Ω</b></p>`; },
       r:`전기를 많이 쓰는 제품은 굵은 전선을 써서 열을 줄여요.`,
       hud:S=>{ const A=[.5,1,2.5,4][S.ar]; return [["길이",S.len+" m"],["단면적",A+" mm²"],["저항",f(1.7e-8*S.len/(A*1e-6))+" Ω",1]]; },
       scene:S=>{ const A=[.5,1,2.5,4][S.ar], R=1.7e-8*S.len/(A*1e-6), L2=S.len*3.2, t=20*Math.sqrt(A), x0=-L2/2;
         return {B:[{id:"wire",x:x0,y:-t/2,z:0,w:L2,d:t,h:t,tone:"sun"},{id:"e1",x:x0-26,y:-12,z:0,w:26,d:24,h:24,tone:"dark"},{id:"e2",x:x0+L2,y:-12,z:0,w:26,d:24,h:24,tone:"dark"}],
           L:[{id:"pl",x:0,y:0,z:t,dy:-60,text:`길이 ${S.len} m`,tone:"sun"},{id:"pa",x:0,y:0,z:t,dy:-26,text:`단면 ${A} mm²`,tone:"mute"},{id:"pr",x:0,y:0,z:0,dy:40,text:`저항 ${f(R)} Ω`,tone:"ok"}],V:[[-180,0,0],[180,0,0]]}; }},
      {n:"재료마다",k:"직접 해보기",h:"같은 모양도 재료에 따라 달라요",legend:"길이 10 m, 단면 1 mm²일 때예요. 막대는 저항의 제곱근에 비례해요. ρ는 20 ℃ 근처의 대략값이에요.",
       b:`<p>길이 10 m, 단면 1 mm²인 선의 <b>재료</b>만 바꿔 볼게요. 재료마다 <b>비저항 ρ</b>가 달라서 저항도 달라요.</p>`,
       c:S=>{ const [nm,rho,txt]=RHO[S.mat], R=rho*10/1e-6; return ctl(picks("재료","mat",RHO.map(m=>m[0]),S.mat))+`<p>ρ = ${txt} Ω·m → R = <b>${f(R)} Ω</b>. 구리의 ${f(rho/1.7e-8,1)}배예요.</p>`; },
       r:`전선은 저항이 작은 구리를, 전기난로의 열선은 저항이 큰 니크롬을 써요. 쓰임새에 맞춰 골라요.`,
       hud:S=>[["재료",RHO[S.mat][0]],["저항",f(RHO[S.mat][1]*1e7)+" Ω",1]],
       scene:S=>{ const B=[], Ls=[]; RHO.forEach(([nm,rho],i)=>{ const R=rho*1e7, b=part("bar","m"+i,-195+i*130,0,{h:14+Math.sqrt(R)*30,m:i===S.mat?"sun":"steel",grow:1,delay:i*40}); B.push(b); Ls.push(i%2?under(b,nm,{tone:i===S.mat?"sun":"mute"}):above(b,`${nm} ${f(R)} Ω`,{tone:i===S.mat?"sun":"mute"})); });
         return {B,L:Ls}; }},
      {n:"달라지는 전구",k:"직접 해보기",h:"켜질수록 저항이 커지는 전구",legend:EX,
       b:`<p>전구의 가는 선은 켜지면 아주 뜨거워지고, 뜨거울수록 저항이 커져요. 그래서 전압을 두 배로 해도 전류는 두 배가 되지 않아요.</p>`,
       c:S=>{ const V=S.lv, R=bulbR(V), I=V/R; return ctl(sl("전압","lv",V,1.5,12," V",1.5))+`<p>저항이 6 Ω으로 일정하면 ${f(V/6)} A인데, 이 전구는 ${f(I)} A예요. 저항이 ${f(R)} Ω으로 달라졌어요.</p>`; },
       r:`금속은 보통 온도가 오르면 저항이 커져요. 전구를 막 켠 순간 식은 선의 저항이 작아서 전류가 더 크게 흘러요.`,
       hud:S=>{ const R=bulbR(S.lv); return [["전압",f(S.lv)+" V"],["전구 저항",f(R)+" Ω",1],["전류",f(S.lv/R)+" A",1]]; },
       scene:S=>{ const V=S.lv, R=bulbR(V), I=V/R, c=part("em2Cell","cell",LX,0), bl=part("em2Bulb","bulb",-15,TOP,{glow:glow(V*I,24)}), a=part("bar","a",-100,20,{h:6+V/6*40,m:"steel",grow:1}), b=part("bar","b",60,20,{h:6+I*40,m:"sun",grow:1});
         return {B:[c,bl,a,b],L:[above(c,f(V)+" V"),above(bl,`저항 ${f(R)} Ω`,{tone:"sun"}),above(a,`일정하면 ${f(V/6)} A`,{tone:"mute"}),above(b,`전구는 ${f(I)} A`,{tone:"sun"})],W:[wire(RING,I)]}; }},
      {n:"그래프",k:"직접 해보기",h:"기울기가 전류 ÷ 전압이에요",legend:"전구 곡선은 앞 단계의 어림 모형으로 그렸어요.",
       b:`<p>전압을 가로, 전류를 세로로 찍으면 저항은 <b>곧은 직선</b>이에요. 기울기가 가파를수록 저항이 작아요.</p>`,
       c:S=>{ const I=iv(S.gk,S.gv); return ctl(picks("부품","gk",["3 Ω 저항","6 Ω 저항","전구"],S.gk)+sl("전압","gv",S.gv,1.5,12," V",1.5))+`<p>${f(S.gv)} V에서 <b>${f(I)} A</b>예요. ${S.gk<2?`기울기는 1 ÷ ${GR[S.gk][0]} = ${f(1/GR[S.gk][0])} A/V예요.`:"선이 휘어서 갈수록 기울기가 줄어요."}</p>`; },
       r:`이런 그래프를 특성 곡선이라고 해요. 곧은 선이면 옴의 법칙을 따르는 부품이에요.`,
       hud:S=>{ const I=iv(S.gk,S.gv); return [["전압",f(S.gv)+" V"],["전류",f(I)+" A",1],["모양",S.gk<2?"직선":"휘어요",1]]; },
       scene:S=>{ const X=v=>-240+v*40, Z=i=>i*50, pts=seq(25,i=>{ const v=i*.5; return [X(v),0,Z(iv(S.gk,v))]; }), I=iv(S.gk,S.gv);
         return {B:[disk("mk",X(S.gv),0,Z(I),10,14,"sun")],
           W:[{p:[[-240,0,0],[256,0,0]],tone:"solid",arrow:1},{p:[[-240,0,0],[-240,0,214]],tone:"solid",arrow:1},{p:pts,tone:"acc",over:1},{p:[[X(S.gv),0,0],[X(S.gv),0,Z(I)],[-240,0,Z(I)]],tone:"mute"}],
           L:[{id:"ax",x:250,y:0,z:0,dy:26,text:"전압 V",tone:"mute"},{id:"ay",x:-240,y:0,z:214,dy:-22,text:"전류 A",tone:"mute"},{id:"pk",x:X(S.gv),y:0,z:Z(I),dy:-26,text:`${f(S.gv)} V, ${f(I)} A`,tone:"sun"}],V:[[-250,0,-10],[270,0,230]]}; }},
      {n:"저항 고르기",k:"직접 해보기",h:"LED에 맞는 저항을 계산해요",legend:"빨간 LED가 약 2 V를 쓴다고 보았어요.",
       b:`<p>작은 LED는 전류가 너무 많으면 타요. 전지 전압에서 LED가 쓰는 2 V를 뺀 나머지를 <b>저항이 받게</b> 해요.</p>`,
       c:S=>{ const V=[3,4.5,6,9][S.bi], R=(V-2)/(S.ma/1000); return ctl(picks("전지","bi",["3 V","4.5 V","6 V","9 V"],S.bi)+sl("LED 전류","ma",S.ma,5,20," mA",5))+`<p>(${f(V)} − 2) V ÷ ${f(S.ma/1000,3)} A ${Math.abs(R-Math.round(R))<1e-6?"=":"≈"} <b>${f(R,0)} Ω</b>이에요.</p>`; },
       r:`이 저항은 전류를 제한해서 전류 제한 저항이라고 해요. 실제 부품은 가장 가까운 규격 값을 골라요.`,
       hud:S=>{ const V=[3,4.5,6,9][S.bi]; return [["전지",f(V)+" V"],["저항",f((V-2)/(S.ma/1000),0)+" Ω",1],["저항이 받는 전압",f(V-2)+" V",1]]; },
       scene:S=>{ const V=[3,4.5,6,9][S.bi], R=(V-2)/(S.ma/1000), I=S.ma/1000, c=part("em2Cell","cell",LX,0), r=part("em2Res","res",-90,TOP,{bands:BANDS[2]}), led=part("em2Bulb","led",110,TOP,{glow:cl(S.ma/20,.15,1),w:44,d:44,h:78});
         return {B:[c,r,led],L:[under(c,f(V)+" V"),above(r,`${f(R,0)} Ω · ${f(V-2)} V`,{tone:"sun"}),above(led,"LED 2 V",{tone:"ok"})],W:[wire(RING,I*8)]}; }}
    ]};
  return L;
})();

const COMBINE=(()=>{
  const {f,cl,sl,wire,glow,sw,tog,LX,TOP,BOT,RX,RING}=OHMS.kit;
  const BX=[-40,100,240], SER=[[0],[-80,80],[-150,0,150]], HOME=[["전등",10],["TV",100],["전자레인지",1000]];
  const branch=(bx,I,tone)=>wire([[LX,0],[LX,TOP],[bx,TOP],[bx,BOT],[LX,BOT],[LX,0]],I,tone,3);
  const MIX=[[4,6,12,12],[5,20,20,12],[2,3,6,9]];
  const mix=S=>{ const [a,b,c,V]=MIX[S.set], p=b*c/(b+c); return {a,b,c,V,p,t:a+p,I:V/(a+p)}; };
  const L={id:"seriesparallel",title:"직렬과 병렬",sub:"부품을 한 줄로 이을 때와 갈래로 이을 때의 차이를 계산해요.",legend:SIM,key:"직렬 병렬 합성 저항 전구 하나가 꺼지면 콘센트 섞어서 이은 회로",
    init:()=>({step:0,sw:0,n:1,ra:4,rb:6,mode:0,gone:0,d0:0,d1:0,d2:0,set:0,stage:0}),
    goals:[["직렬은 저항을 더해요",1],["병렬은 전압이 같아요",2],["병렬로 합친 저항",3],["하나가 빠졌을 때",4],["집의 전기는 병렬",5],["섞인 회로 풀기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"한 줄로",k:"직접 해보기",h:"길이 하나뿐이면 전류가 같아요",legend:"9 V 건전지와 6 Ω짜리 전구로 계산했어요.",
       b:`<p>전구를 한 줄로 이은 걸 <b>직렬</b>이라고 해요. 길이 하나뿐이라 전류는 어디서나 같아요.</p><p>전지 9 V를 전구들이 나눠 가져요.</p>`,
       c:S=>{ const I=9/(6*S.n); return ctl(pickN("전구 수","n",[1,2,3],S.n,"개"))+`<p>${S.sw?`전류는 모두 <b>${f(I)} A</b>예요. 전구 하나가 ${f(9/S.n)} V씩 받아서 ${S.n>1?"더 어두워요.":"가장 밝아요."}`:"그림의 스위치를 눌러 켜 보세요."}</p>`; },
       r:`옛날 크리스마스 전구 줄은 직렬이라, 하나가 나가면 줄 전체가 꺼지곤 했어요.`,
       hud:S=>[["전구",S.n+"개"],["전류",f(S.sw?9/(6*S.n):0)+" A",1],["전구 하나의 전압",f(9/S.n)+" V"]],
       scene:S=>{ const I=S.sw?9/(6*S.n):0, c=part("em2Cell","cell",LX,0), s=sw(S), bs=SER[S.n-1].map((x,i)=>part("em2Bulb","b"+i,x,TOP,{glow:S.sw?glow(1.5/(S.n*S.n)*9,13.5/1):0}));
         return {B:[c,s,...bs],L:[under(c,"9 V"),under(s,S.sw?"켜짐":"눌러서 켜요",{tone:S.sw?"sun":"mute"}),...bs.map(b=>above(b,f(9/S.n)+" V",{tone:"sun"}))],W:[wire(RING,I)]}; }},
      {n:"합친 저항",k:"직접 해보기",h:"직렬이면 저항을 더해요",legend:"12 V 건전지에 저항 둘을 이었어요.",
       b:`<p>직렬로 이으면 저항이 <b>차례로 더해져요</b>. 좁은 관 두 개를 이어 붙인 것과 같아요.</p><p>합친 저항은 R = R₁ + R₂예요.</p>`,
       c:S=>{ const t=S.ra+S.rb; return ctl(sl("R₁","ra",S.ra,1,12," Ω")+sl("R₂","rb",S.rb,1,12," Ω"))+`<p>${S.ra} + ${S.rb} = <b>${t} Ω</b>. 전류는 12 ÷ ${t} = ${f(12/t)} A예요.</p>`; },
       r:`저항을 더 이을수록 전체 저항이 커져서, 같은 전지에서 흐르는 전류는 줄어요.`,
       hud:S=>[["R₁ + R₂",`${S.ra} + ${S.rb} Ω`],["합친 저항",S.ra+S.rb+" Ω",1],["전류",f(12/(S.ra+S.rb))+" A",1]],
       scene:S=>{ const t=S.ra+S.rb, c=part("em2Cell","cell",LX,0), r1=part("em2Res","r1",-110,TOP,{bands:["#7a4b2a","#222","#c9a400","#c9a400"]}), r2=part("em2Res","r2",70,TOP,{bands:["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]}),
           b1=part("bar","t1",-15,30,{h:S.ra*8,m:"acc",grow:1}), b2=part("bar","t2",-15,30,{z:S.ra*8,h:S.rb*8,m:"sun",grow:1});
         return {B:[c,r1,r2,b1,b2],L:[under(c,"12 V"),above(r1,`R₁ ${S.ra} Ω`,{tone:"mute"}),above(r2,`R₂ ${S.rb} Ω`,{tone:"mute"}),under(b1,`합 ${t} Ω`,{tone:"sun"})],W:[wire(RING,12/t)]}; }},
      {n:"갈래로",k:"직접 해보기",h:"갈래마다 같은 전압을 받아요",legend:"9 V 건전지와 6 Ω짜리 전구로 계산했어요.",
       b:`<p>길을 여러 갈래로 나누어 이은 걸 <b>병렬</b>이라고 해요. 갈래마다 전지의 전압 9 V를 그대로 받아요.</p><p>갈래가 늘면 전체 전류가 더해져요.</p>`,
       c:S=>ctl(pickN("갈래 수","n",[1,2,3],S.n,"개"))+`<p>${S.sw?`갈래 하나는 9 ÷ 6 = 1.5 A예요. 모두 더하면 <b>${f(1.5*S.n)} A</b>예요. 전구는 모두 그대로 밝아요.`:"그림의 스위치를 눌러 켜 보세요."}</p>`,
       r:`전지는 갈래가 많을수록 전류를 많이 내줘야 해서 더 빨리 닳아요.`,
       hud:S=>[["갈래",S.n+"개"],["전체 전류",f(S.sw?1.5*S.n:0)+" A",1],["한 갈래",f(S.sw?1.5:0)+" A"]],
       scene:S=>{ const c=part("em2Cell","cell",LX,0), s=sw(S,-150), bs=BX.slice(0,S.n).map((x,i)=>part("em2Bulb","b"+i,x,0,{glow:S.sw?1:0}));
         return {B:[c,s,...bs],L:[under(c,"9 V"),under(s,S.sw?"켜짐":"눌러서 켜요",{tone:S.sw?"sun":"mute"}),...bs.map(b=>above(b,"9 V",{tone:"sun"}))],W:BX.slice(0,S.n).map(x=>branch(x,S.sw?1.5:0))}; }},
      {n:"병렬 합치기",k:"직접 해보기",h:"갈래가 늘면 저항은 줄어요",legend:"12 V 건전지에 저항 둘을 병렬로 이었어요.",
       b:`<p>갈래가 늘면 전류가 지나갈 길이 넓어져서 <b>저항은 오히려 줄어요</b>.</p><p>합친 저항은 1 ÷ R = 1 ÷ R₁ + 1 ÷ R₂예요.</p>`,
       c:S=>{ const t=S.ra*S.rb/(S.ra+S.rb); return ctl(sl("R₁","ra",S.ra,2,12," Ω")+sl("R₂","rb",S.rb,2,12," Ω"))+`<p>합친 저항 R = <b>${f(t)} Ω</b>이에요. 어느 한쪽보다도 작아요. 전체 전류는 12 ÷ ${f(t)} = ${f(12/t)} A예요.</p>`; },
       r:`같은 저항 둘을 병렬로 이으면 합친 값은 절반이에요. 셋이면 3분의 1이에요.`,
       hud:S=>{ const t=S.ra*S.rb/(S.ra+S.rb); return [["합친 저항",f(t)+" Ω",1],["R₁ 쪽",f(12/S.ra)+" A"],["R₂ 쪽",f(12/S.rb)+" A"],["전체",f(12/t)+" A",1]]; },
       scene:S=>{ const t=S.ra*S.rb/(S.ra+S.rb), c=part("em2Cell","cell",LX,0), r1=part("em2Res","r1",-20,0,{ori:1,w:44,d:100,bands:["#7a4b2a","#222","#c9a400","#c9a400"]}), r2=part("em2Res","r2",140,0,{ori:1,w:44,d:100,bands:["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]});
         return {B:[c,r1,r2],L:[under(c,"12 V"),above(c,`합쳐서 ${f(t)} Ω`,{tone:"sun"}),above(r1,`${S.ra} Ω · ${f(12/S.ra)} A`,{tone:"mute"}),above(r2,`${S.rb} Ω · ${f(12/S.rb)} A`,{tone:"mute"})],W:[branch(-20,12/S.ra,"sun"),branch(140,12/S.rb,"sun")]}; }},
      {n:"하나 빼기",k:"직접 해보기",h:"전구 하나를 빼면 어떻게 될까요?",legend:"9 V 건전지와 6 Ω짜리 전구 세 개로 계산했어요.",
       b:`<p>가운데 전구를 소켓에서 빼 볼게요. 길이 하나인 <b>직렬</b>은 끊기고, 길이 따로 있는 <b>병렬</b>은 나머지가 그대로예요.</p>`,
       c:S=>ctl(picks("이은 방법","mode",["직렬","병렬"],S.mode)+picks("가운데 전구","gone",["꽂아 둠","뺌"],S.gone))+`<p>${S.mode?(S.gone?"나머지 두 개는 <b>그대로 밝아요</b>. 갈래마다 길이 따로 있어요.":"세 개가 모두 밝아요."):(S.gone?"<b>모두 꺼졌어요</b>. 길이 끊겼기 때문이에요.":"세 개가 모두 어둡게 켜져요. 3 V씩 받아요.")}</p>`,
       r:`그래서 집 안의 전등과 제품은 병렬로 이어요. 하나가 고장 나도 나머지는 계속 써요.`,
       hud:S=>{ const on=S.mode?(S.gone?2:3):(S.gone?0:3); return [["켜진 전구",on+"개",1],["전체 전류",f(S.mode?1.5*(S.gone?2:3):(S.gone?0:.5))+" A"]]; },
       scene:S=>{ const c=part("em2Cell","cell",LX,0), bs=[0,1,2].map(i=>{ const x=S.mode?BX[i]:SER[2][i], y=S.mode?0:TOP, out=S.gone&&i===1; return part("em2Bulb","b"+i,x,y,{st:out?"bad":"ok",glow:out?0:S.mode?1:S.gone?0:1/3}); });
         const W=S.mode?BX.map((x,i)=>({...branch(x,S.gone&&i===1?0:1.5),tone:S.gone&&i===1?"cut":"road"})):[{...wire(RING,S.gone?0:.5),tone:S.gone?"cut":"road"}];
         return {B:[c,...bs],L:[under(c,"9 V"),...bs.map((b,i)=>above(b,S.gone&&i===1?"빠짐":f(S.mode?9:3)+" V",{tone:S.gone&&i===1?"bad":"sun"}))],W}; }},
      {n:"집의 전기",k:"직접 해보기",h:"집은 모두 병렬이에요",legend:EX,
       b:`<p>집의 전기 제품은 모두 <b>병렬</b>로 이어져 있어요. 그래서 제품마다 따로 켜고 꺼도 서로 영향을 주지 않아요.</p>`,
       c:S=>{ const on=HOME.filter((_,i)=>S["d"+i]), I=on.reduce((a,d)=>a+d[1]/220,0); return ctl(tog("켜 볼 제품",HOME.map(d=>d[0]),S,"d"))+`<p>${on.length?`켜 둔 ${on.length}개 모두 <b>220 V</b>를 똑같이 받아요. 전체 전류만 ${f(I)} A로 더해져요.`:"제품을 하나씩 켜 보세요."}</p>`; },
       r:`제품을 많이 켤수록 전체 전류가 커져요. 그래서 집에는 전류가 너무 크면 끊어 주는 차단기가 있어요.`,
       hud:S=>{ const on=HOME.filter((_,i)=>S["d"+i]); return [["켜 둔 제품",on.length+"개"],["전압","220 V"],["전체 전류",f(on.reduce((a,d)=>a+d[1]/220,0))+" A",1]]; },
       scene:S=>{ const Y=[-130,0,130], c=part("breaker","src",LX,0,{open:0}), d0=part("em2Bulb","lamp",40,-130,{glow:S.d0?1:0}), d1=part("monitor","tv",40,0,{icon:S.d1?"play":undefined}), d2=part("pack","mw",40,130,{w:84,d:56,h:48,m:S.d2?"sun":"off",text:"레인지"});
         return {B:[c,d0,d1,d2],L:[under(c,"집 전기 220 V"),above(d0,"10 W",{tone:S.d0?"sun":"mute"}),above(d1,"100 W",{tone:S.d1?"sun":"mute"}),above(d2,"1,000 W",{tone:S.d2?"sun":"mute"})],
           W:Y.map((y,i)=>wire([[LX,0],[-130,0],[-130,y],[0,y]],S["d"+i]?HOME[i][1]/220*3:0,"sun",3))}; }},
      {n:"섞어서 풀기",k:"직접 해보기",h:"병렬부터 합치고 직렬을 더해요",legend:SIM,
       b:`<p>섞인 회로는 <b>한 단계씩</b> 줄여요. 병렬부터 합치고 직렬을 더해요.</p>`,
       c:S=>{ const m=mix(S), tx=[`R₁ = ${m.a} Ω, R₂와 R₃는 병렬이에요.`,`R₂₃ = ${m.b}×${m.c} ÷ ${m.b+m.c} = <b>${f(m.p)} Ω</b>`,`${m.a} + ${f(m.p)} = <b>${f(m.t)} Ω</b> → <b>${f(m.I)} A</b>`]; return ctl(picks("저항 값","set",["4·6∥12","5·20∥20","2·3∥6"],S.set)+picks("풀이 순서","stage",["처음","병렬","직렬"],S.stage))+`<p>${tx[S.stage]}</p>`; },
       r:`거꾸로 되짚으면 각 부품의 전류도 알 수 있어요.`,
       hud:S=>{ const m=mix(S); return [["전지",m.V+" V"],["합친 저항",S.stage?f(S.stage>1?m.t:m.p)+" Ω":"?",1],["전체 전류",S.stage>1?f(m.I)+" A":"?",1]]; },
       scene:S=>{ const m=mix(S), i2=m.I*m.p/m.b, i3=m.I*m.p/m.c, st=S.stage, c=part("em2Cell","cell",LX,0), B=[c], Ls=[under(c,m.V+" V")], W=[];
         if(st===2){ B.push(part("em2Res","r1",-15,TOP,{bands:["#7a4b2a","#222","#c9a400","#c9a400"]})); Ls.push(above(B[1],`합 ${f(m.t)} Ω`,{tone:"sun"})); W.push(wire([[LX,0],[LX,TOP],[165,TOP],[165,BOT],[LX,BOT],[LX,0]],m.I)); }
         else { B.push(part("em2Res","r1",-100,TOP,{bands:["#7a4b2a","#222","#c9a400","#c9a400"]})); Ls.push(above(B[1],`R₁ ${m.a} Ω`,{tone:"mute"}));
           if(st===0){ B.push(part("em2Res","r2",100,0,{ori:1,w:44,d:100,bands:["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]}),part("em2Res","r3",230,0,{ori:1,w:44,d:100,bands:["#7a4b2a","#c0392b","#222","#c9a400"]})); Ls.push(above(B[2],`R₂ ${m.b} Ω`,{tone:"mute"}),above(B[3],`R₃ ${m.c} Ω`,{tone:"mute"}));
             W.push(branch(100,i2,"sun"),branch(230,i3,"sun")); }
           else { B.push(part("em2Res","r2",165,0,{ori:1,w:44,d:100,bands:["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]})); Ls.push(above(B[2],`R₂₃ ${f(m.p)} Ω`,{tone:"sun"})); W.push(wire([[LX,0],[LX,TOP],[165,TOP],[165,BOT],[LX,BOT],[LX,0]],m.I)); } }
         return {B,L:Ls,W}; }}
    ]};
  return L;
})();

const ELECPOW=(()=>{
  const {f,cl,sl,wire,glow,sw,tog,LX,TOP,BOT,RX,RING}=OHMS.kit;
  const DEV=[["전등",9],["선풍기",40],["TV",100],["밥솥",1000],["드라이어",1200]], HOME=[["냉장고",50,24],["TV",100,4],["컴퓨터",150,5],["전등",30,6],["에어컨",1000,0]];
  const CORD=[.75,1.5,2.5], PLUG=[["노트북",60],["선풍기",40],["전기 히터",1000],["드라이어",1200],["전자레인지",1000]], PC=["acc","sun","violet","green","teal"];
  const BUL=[["백열전구",60],["할로겐",43],["형광등",14],["LED",9]];
  const kwh=E=>f(E,E<.01?4:E<.1?3:E<10?2:1);
  const cordR=A=>1.7e-8*20/(A*1e-6);
  const L={id:"wattage",title:"전력과 전기요금",sub:"전력을 계산하고, 전선의 열과 한 달 요금까지 따라가 봐요.",legend:SIM,key:"전력 와트 킬로와트시 전기요금 멀티탭 효율 전구",
    init:()=>({step:0,sw:0,v:6,a:2,dv:2,hr:2,ac:4,cur:8,th:1,p0:1,p1:0,p2:0,p3:0,p4:0,v2:3,bt:3}),
    goals:[["전력 P = V × I",0],["킬로와트시",1],["한 달 요금 어림",2],["전선이 뜨거워지는 까닭",3],["멀티탭의 한도",4],["전구 효율 비교",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"P = VI",k:"직접 해보기",h:"전압 × 전류가 전력이에요",
       b:`<p>전압은 전하 1 C가 받는 에너지(J)이고, 전류는 1초에 지나가는 전하(C)예요. 둘을 곱하면 1초에 쓰는 에너지, 곧 <b>전력 P = V × I</b>예요.</p>`,
       c:S=>{ const P=S.v*S.a; return ctl(pickN("전압","v",[3,6,9,12],S.v," V")+sl("전류","a",S.a,.5,4," A",.5))+`<p>${S.sw?`${S.v} V × ${f(S.a)} A = <b>${f(P,1)} W</b>이에요. 1초에 ${f(P,1)} J을 써요.`:"그림의 스위치를 눌러 켜 보세요."}</p>`; },
       r:`1 W는 1초에 1 J의 에너지를 쓴다는 뜻이에요. 전구 하나가 보통 몇 W에서 몇십 W를 써요.`,
       hud:S=>[["전압",S.v+" V"],["전류",f(S.a)+" A"],["전력",f(S.sw?S.v*S.a:0,1)+" W",1]],
       scene:S=>{ const P=S.sw?S.v*S.a:0, c=part("em2Cell","cell",LX,0), bl=part("em2Bulb","bulb",-15,TOP,{glow:glow(P,48)}), s=sw(S), br=part("bar","pw",-15,5,{h:4+P*2.4,m:"sun",grow:1});
         return {B:[c,bl,s,br],L:[under(c,S.v+" V"),above(bl,`${f(S.a)} A`,{tone:"mute"}),under(s,S.sw?"켜짐":"눌러서 켜요",{tone:S.sw?"sun":"mute"}),above(br,`전력 ${f(P,1)} W`,{tone:"sun"})],W:[wire(RING,S.sw?S.a:0)]}; }},
      {n:"와트와 kWh",k:"직접 해보기",h:"전력 × 시간이 쓴 에너지예요",legend:EX,
       b:`<p>쓴 에너지는 <b>킬로와트시(kWh)</b>로 재요. 1,000 W를 1시간 켜면 1 kWh예요.</p>`,
       c:S=>{ const W=DEV[S.dv][1], E=W*S.hr/1000; return ctl(picks("제품","dv",DEV.map(d=>d[0]),S.dv)+sl("켠 시간","hr",S.hr,.5,12," 시간",.5))+`<p>${W} W × ${f(S.hr)}시간 ÷ 1,000 = <b>${kwh(E)} kWh</b>이에요.</p>`; },
       r:`전기계량기가 이 kWh를 세어요.`,
       hud:S=>{ const W=DEV[S.dv][1]; return [["전력",W+" W"],["시간",f(S.hr)+"시간"],["쓴 에너지",kwh(W*S.hr/1000)+" kWh",1]]; },
       scene:S=>{ const W=DEV[S.dv][1], E=W*S.hr/1000, d=part("pack","dev",-150,0,{w:90,d:56,h:56,m:"acc",text:DEV[S.dv][0]}), ck=part("clock","clk",10,0,{t:S.hr/12}), b=part("bar","kw",170,0,{h:8+Math.sqrt(E)*38,m:"sun",grow:1});
         return {B:[d,ck,b],L:[above(d,W+" W",{tone:"mute"}),above(ck,f(S.hr)+"시간",{tone:"mute"}),above(b,kwh(E)+" kWh",{tone:"sun"}),under(b,"막대는 제곱근 눈금",{tone:"mute"})],V:[[0,0,170]]}; }},
      {n:"한 달 요금",k:"직접 해보기",h:"가전마다 더하면 한 달 요금이에요",legend:"가전의 전력과 사용 시간, 1 kWh당 200원은 설명을 위해 만든 예시예요.",
       b:`<p>가전마다 <b>전력 × 쓴 시간</b>을 구해 모두 더하면 한 달 사용량이 돼요. 1 kWh에 200원이라고 해 볼게요.</p>`,
       c:S=>{ const k=HOME.map(([,W,h],i)=>W*(i===4?S.ac:h)*30/1000), t=k.reduce((a,b)=>a+b,0); return ctl(sl("에어컨을 하루에","ac",S.ac,0,12," 시간"))+`<p>한 달 ${num(t)} kWh × 200원 = <b>${num(t*200)}원</b>이에요. 에어컨이 ${num(k[4]/t*100)}%를 차지해요.</p>`; },
       r:`실제 요금은 기본요금과 사용량에 따라 오르는 단가 때문에 이 계산과 달라질 수 있어요.`,
       hud:S=>{ const t=HOME.reduce((a,[,W,h],i)=>a+W*(i===4?S.ac:h)*30/1000,0); return [["한 달 사용량",num(t)+" kWh"],["요금",num(t*200)+"원",1]]; },
       scene:S=>{ const B=[], Ls=[]; HOME.forEach(([nm,W,h],i)=>{ const k=W*(i===4?S.ac:h)*30/1000, b=part("bar","h"+i,-300+i*150,0,{h:Math.max(6,k*.5),m:i===4?"sun":"acc",grow:1,delay:i*40}); B.push(b); Ls.push(i%2?under(b,num(k)+" kWh",{tone:i===4?"sun":"mute"}):above(b,num(k)+" kWh",{tone:i===4?"sun":"mute"}),i%2?above(b,nm,{tone:"mute"}):under(b,nm,{tone:"mute"})); });
         return {B,L:Ls,V:[[0,0,200]]}; }},
      {n:"전선의 열",k:"직접 해보기",h:"전류가 두 배면 열은 네 배예요",legend:"구리 코드 10 m(오가는 길 20 m)로 계산했어요.",
       b:`<p>전선에도 작은 저항이 있어서 열이 나요. 그 양이 <b>P = I² × R</b>이에요. 전류가 두 배면 열은 네 배예요.</p>`,
       c:S=>{ const R=cordR(CORD[S.th]), H=S.cur*S.cur*R; return ctl(picks("전선 굵기","th",CORD.map(t=>t+" mm²"),S.th)+sl("전류","cur",S.cur,2,16," A",2))+`<p>${S.cur}² × ${f(R,3)} Ω = <b>${f(H,1)} W</b></p>`; },
       r:`가는 선에 센 전류를 오래 흘리면 피복이 녹을 수 있어요.`,
       hud:S=>{ const R=cordR(CORD[S.th]); return [["전류",S.cur+" A"],["전선 저항",f(R,3)+" Ω"],["전선의 열",f(S.cur*S.cur*R,1)+" W",1]]; },
       scene:S=>{ const R=cordR(CORD[S.th]), H=S.cur*S.cur*R, t=8+CORD[S.th]*6, tone=H>60?"bad":H>20?"sun":"dark", w=part("pack","wall",-200,0,{w:56,d:50,h:44,m:"steel"}), a=part("pack","app",190,0,{w:70,d:56,h:44,m:"acc",text:"기기"}), br=part("bar","ht",-15,100,{h:4+H*1.1,m:H>60?"bad":H>20?"sun":"acc",grow:1});
         return {B:[w,a,{id:"cord",x:-170,y:-t/2,z:0,w:330,d:t,h:t,tone},br],L:[above(a,`${S.cur} A`,{tone:"mute"}),above(br,`열 ${f(H,1)} W`,{tone:H>60?"bad":H>20?"sun":"mute"}),above(w,"10 m 코드",{tone:"mute"})],W:[{p:[[-170,0,t/2],[160,0,t/2]],tone:"road",flow:go2(Math.max(.9,5-S.cur*.25),"sun",4)}]}; }},
      {n:"멀티탭",k:"직접 해보기",h:"한곳에 너무 많이 꽂지 않아요",legend:"멀티탭 한도를 220 V, 10 A(2,200 W)로 보았어요. 제품 전력은 예시예요.",
       b:`<p>멀티탭에는 <b>전체 전력의 한도</b>가 있어요. 열을 내는 제품 여러 개를 한곳에 꽂으면 전선이 뜨거워져요.</p>`,
       c:S=>{ const tot=PLUG.reduce((a,d,i)=>a+(S["p"+i]?d[1]:0),0); return ctl(tog("꽂은 제품",PLUG.map(d=>d[0]),S,"p"))+`<p>${num(tot)} W ÷ 220 V = <b>${f(tot/220,1)} A</b>. ${tot>2200?"한도 10 A를 넘었어요. 하나는 다른 콘센트로 나눠요.":"한도 10 A 안이에요."}</p>`; },
       r:`멀티탭에는 한도가 적혀 있어요. 열이 나는 제품은 서로 다른 콘센트에 나눠서 써요.`,
       hud:S=>{ const tot=PLUG.reduce((a,d,i)=>a+(S["p"+i]?d[1]:0),0); return [["합계",num(tot)+" W"],["전류",f(tot/220,1)+" A",1],["한도","10 A"]]; },
       scene:S=>{ const tot=PLUG.reduce((a,d,i)=>a+(S["p"+i]?d[1]:0),0), B=[part("pad","strip",-160,0,{w:240,d:70,h:14,text:"멀티탭"})], Ls=[]; let acc=0;
         PLUG.forEach((d,i)=>{ if(!S["p"+i]) return; B.push(part("pack","pl"+i,-250+i*48,0,{z:14,w:36,d:34,h:30,m:PC[i]})); const z=acc*.06; acc+=d[1]; B.push(part("bar","sg"+i,170,0,{z,h:Math.max(3,d[1]*.06),m:acc>2200?"bad":PC[i]})); });
         B.push({id:"lim",x:135,y:-30,z:0,w:70,d:60,h:132,tone:"ghost thin"});
         Ls.push(under(B[0],"한도 10 A"),{id:"tot",x:170,y:0,z:Math.max(30,acc*.06),dy:-26,text:`합계 ${num(tot)} W`,tone:tot>2200?"bad":"sun"},{id:"lm",x:170,y:0,z:0,dy:60,text:"점선은 한도 2,200 W",tone:"mute"});
         return {B,L:Ls,V:[[0,0,170]]}; }},
      {n:"밝기와 전력",k:"직접 해보기",h:"전압이 두 배면 전력은 네 배예요",legend:"저항이 6 Ω으로 일정한 이상적인 전구예요.",
       b:`<p>저항이 같으면 I = V ÷ R이라서 P = V × I = <b>V² ÷ R</b>이에요. 전압이 두 배면 전류도 두 배라서 전력은 네 배예요.</p>`,
       c:S=>{ const P1=S.v2*S.v2/6, P2=4*P1; return ctl(sl("왼쪽 전압","v2",S.v2,1.5,6," V",1.5))+`<p>왼쪽 ${f(S.v2)}² ÷ 6 = <b>${f(P1,3)} W</b>, 오른쪽 ${f(2*S.v2)}² ÷ 6 = <b>${f(P2,3)} W</b>예요.</p>`; },
       r:`실제 전구는 뜨거워질수록 저항이 커져서 네 배까지는 아니에요. 그래도 전압이 오르면 훨씬 밝아져요.`,
       hud:S=>{ const P1=S.v2*S.v2/6; return [["왼쪽",f(P1,3)+" W"],["오른쪽",f(P1*4,3)+" W",1],["비율","4배"]]; },
       scene:S=>{ const P1=S.v2*S.v2/6, rows=[[-110,S.v2,P1],[70,2*S.v2,4*P1]], B=[], Ls=[], W=[];
         rows.forEach(([y,V,P],i)=>{ const c=part("em2Cell","c"+i,-230,y), bl=part("em2Bulb","b"+i,-60,y-50,{glow:glow(P,24)}); B.push(c,bl); Ls.push(above(c,f(V)+" V"),above(bl,f(P,3)+" W",{tone:"sun"})); W.push(wire([[-230,y],[-230,y-50],[100,y-50],[100,y+50],[-230,y+50],[-230,y]],V/6)); });
         return {B,L:Ls,W}; }},
      {n:"전구 비교",k:"직접 해보기",h:"같은 밝기, 다른 전력",legend:"밝기 800 lm, 전력과 하루 5시간 사용, 1 kWh당 200원은 어림한 예시예요.",
       b:`<p>같은 밝기를 내도 전구마다 쓰는 전력이 달라요. <b>1 W가 내는 빛의 양(lm/W)</b>이 효율이에요.</p>`,
       c:S=>{ const W=BUL[S.bt][1], k=W*150/1000; return ctl(picks("전구","bt",BUL.map(b=>b[0]),S.bt))+`<p>${W} W로 800 lm → 1 W당 <b>${f(800/W,0)} lm</b>. 한 달 ${f(k,2)} kWh, ${num(k*200)}원이에요.</p>`; },
       r:`백열전구는 쓴 전기의 대부분이 열이 돼요. 그래서 같은 밝기여도 LED보다 전기를 훨씬 더 써요.`,
       hud:S=>{ const W=BUL[S.bt][1]; return [["전력",W+" W"],["효율",f(800/W,0)+" lm/W",1],["한 달 요금",num(W*150/1000*200)+"원",1]]; },
       scene:S=>{ const B=[], Ls=[]; BUL.forEach(([nm,W],i)=>{ const x=-195+i*130, b=part("bar","s"+i,x,0,{h:10+W*1.5,m:i===S.bt?"sun":"steel",grow:1}), bl=part("em2Bulb","bl"+i,x,0,{z:b.h,glow:.85,w:50,d:50,h:90}); B.push(b,bl); Ls.push(above(bl,`${W} W`,{tone:i===S.bt?"sun":"mute"}),under(b,nm,{tone:"mute"})); });
         return {B,L:Ls,V:[[0,0,200]]}; }}
    ]};
  return L;
})();

const SAFETY_=(()=>{
  const {f,cl,sl,wire,glow,sw,tog,LX,TOP,BOT,RX,RING}=OHMS.kit;
  const MA=[1,5,10,30,100], EFF=["겨우 느껴요","찌릿해요","근육이 굳어요","숨이 가빠요","심장이 위험해요"], EFT=["겨우 느끼는 정도예요.","찌릿하고 깜짝 놀라요. 대부분은 아직 손을 뗄 수 있어요.","근육이 굳어서 손을 떼기 어려울 수 있어요.","숨쉬기 힘들고 위험해요. 누전 차단기가 끊는 값이 이 근처예요.","심장이 제 박자를 잃을 수 있어요. 아주 위험해요."];
  const SKIN=[["마른 손",1e5],["촉촉한 손",1e4],["젖은 손",1e3]], uA=v=>v<1e3?f(v,0)+" μA":f(v/1e3,1)+" mA";
  const LOAD=[["전등·TV 400 W",400],["에어컨·밥솥 1,800 W",1800],["히터·드라이어 4,000 W",4000]], LIM=16;
  const SIT=[["그을린 플러그",2,"열이 났다는 뜻이에요. 전문가에게 맡겨요."],["갈라진 코드",1,"테이프로 감지 말고 코드를 새것으로 바꿔요."],["KC 표시 멀티탭",0,"인증이 있고 한도 안이며 따뜻하지도 않으면 괜찮아요."],["젖은 멀티탭",2,"쓰지 말고 차단기를 내린 뒤 점검을 맡겨요."],["뜨거운 충전기",1,"사용을 멈추고 인증된 새 제품으로 바꿔요."],["고장 난 제품",2,"직접 뜯지 말고 수리 센터에 맡겨요."]], ACT=["계속 써요","바꿔요","점검 맡겨요"];
  const ldI=S=>LOAD[S.ld][1]/220;
  const L={id:"shock",title:"감전과 안전 장치",sub:"몸에 흐르는 전류의 위험과, 전기를 지켜 주는 장치들을 살펴봐요.",legend:SIM,key:"감전 퓨즈 차단기 접지 누전 차단기 멀티탭 점검",
    init:()=>({step:0,ma:10,skin:0,n:1,fz:5,ld:0,tr:0,gnd:0,leak:0,lk:10,sit:0,act:-1}),
    enter:S=>{ if(S.step===3) S.tr=ldI(S)>LIM?1:0; },
    changed:(S,k)=>{ if(k==="ld"&&ldI(S)>LIM) S.tr=1; },
    acts:{reset:S=>{ if(ldI(S)<=LIM) S.tr=0; }},
    goals:[["몸에 흐르는 전류의 위험",0],["젖은 손이 위험한 까닭",1],["퓨즈가 하는 일",2],["차단기",3],["접지",4],["누전 차단기",5],["점검하고 맡기기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"몸의 전류",k:"직접 해보기",h:"전류가 클수록 위험해요",legend:"교류가 손에서 발로 지나갈 때의 대략적인 구분이에요. 사람과 상황에 따라 달라요.",
       b:`<p>전기가 위험한 까닭은 <b>몸을 지나는 전류</b>가 크기 때문이에요. 아주 작은 전류는 느끼기만 하지만, 커질수록 몸이 말을 듣지 않아요.</p>`,
       c:S=>ctl(pickN("몸을 지나는 전류","ma",MA,S.ma," mA"))+`<p><b>${S.ma} mA</b>: ${EFT[MA.indexOf(S.ma)]}</p>`,
       r:`전류를 막으려고 퓨즈, 차단기, 누전 차단기, 접지를 써요. 사람이 전기에 닿지 않는 게 가장 중요해요.`,
       hud:S=>[["전류",S.ma+" mA"],["몸의 반응",EFF[MA.indexOf(S.ma)],1]],
       scene:S=>{ const i=MA.indexOf(S.ma), m=i<2?"acc":i<3?"sun":"bad", p=part("person","me",-150,0,{w:60,d:60,h:120,m}), g=part("bar","g",90,0,{h:20+Math.log10(S.ma)*70,m,grow:1});
         return {B:[p,g],L:[above(p,EFF[i],{tone:i<2?"ok":i<3?"sun":"bad"}),above(g,S.ma+" mA",{tone:i<2?"ok":i<3?"sun":"bad"}),under(g,"막대는 로그 눈금",{tone:"mute"})],V:[[0,0,170]]}; }},
      {n:"젖은 손",k:"직접 해보기",h:"젖으면 저항이 크게 줄어요",legend:"피부 저항은 사람과 상태에 따라 크게 달라서 어림한 값이에요.",
       b:`<p>몸에도 저항이 있어요. 피부가 <b>젖으면 저항이 크게 줄어서</b> 같은 전압에서도 전류가 훨씬 많이 흘러요.</p><p>1.5 V 건전지로 어림해 볼게요.</p>`,
       c:S=>{ const R=SKIN[S.skin][1], I=1.5/R*1e6; return ctl(picks("피부","skin",SKIN.map(s=>s[0]),S.skin))+`<p>1.5 V ÷ ${num(R)} Ω = <b>${uA(I)}</b>이에요. 마른 손의 ${num(1e5/R)}배예요.</p>`; },
       r:`그래서 물기 있는 손으로 전기 제품을 만지지 않고, 욕실에는 물이 튀어도 안전한 콘센트를 써요.`,
       hud:S=>{ const R=SKIN[S.skin][1]; return [["피부 저항",num(R)+" Ω"],["전류",uA(1.5/R*1e6),1]]; },
       scene:S=>{ const R=SKIN[S.skin][1], Iu=1.5/R*1e6, c=part("em2Cell","cell",LX,0,{w:44,d:44,h:70}), r=part("em2Res","res",-15,TOP,{bands:["#7a4b2a","#222","#c9a400","#c9a400"]}), b=part("bar","ib",-15,30,{h:20+(Math.log10(Iu)-1)*50,m:S.skin>1?"bad":S.skin?"sun":"acc",grow:1});
         return {B:[c,r,b],L:[under(c,"1.5 V"),above(r,`몸 ${num(R)} Ω`,{tone:"mute"}),under(b,uA(Iu),{tone:S.skin>1?"bad":"sun"})],W:[wire(RING,[.3,1,3][S.skin])]}; }},
      {n:"퓨즈",k:"직접 해보기",h:"약한 고리가 먼저 끊어져요",legend:"12 V 건전지와 6 Ω짜리 전구(2 A)로 계산했어요.",
       b:`<p><b>퓨즈</b>는 일부러 약하게 만든 가는 금속선이에요. 전류가 정해진 값보다 커지면 먼저 녹아 끊어져서 회로를 지켜요.</p>`,
       c:S=>{ const I=S.n*2, bl=I>S.fz; return ctl(pickN("전구","n",[1,2,3],S.n,"개")+pickN("퓨즈","fz",[3,5,10],S.fz," A"))+`<p>전구 ${S.n}개 × 2 A = <b>${I} A</b>. 퓨즈 ${S.fz} A보다 ${bl?"커서 <b>퓨즈가 끊어졌어요</b>. 전구도 모두 꺼져요.":"작아서 퓨즈가 버텨요."}</p>`; },
       r:`퓨즈는 한 번 끊어지면 새것으로 바꿔요. 원인을 모른 채 더 큰 퓨즈로 바꾸면 위험해요.`,
       hud:S=>{ const I=S.n*2; return [["전체 전류",I+" A",1],["퓨즈",S.fz+" A"],["퓨즈 상태",I>S.fz?"끊어짐":"멀쩡",1]]; },
       scene:S=>{ const I=S.n*2, bl=I>S.fz, BX3=[-40,100,240], c=part("em2Cell","cell",LX,0), fu=part("em2Res","fuse",-150,TOP,{kind:"fuse",blown:bl}), bs=BX3.slice(0,S.n).map((x,i)=>part("em2Bulb","b"+i,x,0,{glow:bl?0:1}));
         return {B:[c,fu,...bs],L:[under(c,"12 V"),above(fu,bl?"끊어졌어요":`퓨즈 ${S.fz} A`,{tone:bl?"bad":"sun"}),...bs.map(b=>above(b,"2 A",{tone:"mute"}))],
           W:BX3.slice(0,S.n).map(x=>({...wire([[LX,0],[LX,TOP],[x,TOP],[x,BOT],[LX,BOT],[LX,0]],bl?0:2,"sun",3),tone:bl?"cut":"road"}))}; }},
      {n:"차단기",k:"직접 해보기",h:"한도를 넘으면 스스로 내려가요",legend:"집 전압 220 V, 차단기 한도 16 A로 보았어요. 제품 전력은 예시예요.",
       b:`<p><b>차단기</b>는 전류가 한도를 넘으면 스스로 내려가요. 퓨즈와 달리 다시 올려 쓸 수 있어요.</p>`,
       c:S=>{ const I=ldI(S); return ctl(picks("켜 둔 제품","ld",LOAD.map(d=>d[0]),S.ld)+act("reset","차단기 올리기",1))+`<p>${num(LOAD[S.ld][1])} W ÷ 220 V = <b>${f(I,1)} A</b>. ${S.tr?(I>LIM?"한도를 넘어 <b>내려갔어요</b>. 제품을 줄여요.":"한도 안이에요. 올려도 돼요."):"한도 안이라 켜져 있어요."}</p>`; },
       r:`자꾸 내려가면 점검을 받아요.`,
       hud:S=>[["전류",f(ldI(S),1)+" A",1],["한도",LIM+" A"],["차단기",S.tr?"내려감":"켜짐",1]],
       scene:S=>{ const I=ldI(S), b=part("breaker","brk",-230,0,{open:S.tr?1:0}), h=part("tower","home",10,0,{st:S.tr?"off":"ok",icon:"bolt"}), g=part("bar","amp",200,0,{h:6+(S.tr?0:I)*6,m:I>LIM?"bad":"sun",grow:1});
         return {B:[b,h,g,{id:"lim",x:165,y:-30,z:0,w:70,d:60,h:6+LIM*6,tone:"ghost thin"}],L:[above(b,S.tr?"내려감":"차단기 16 A",{tone:S.tr?"bad":"ok"}),above(h,"집",{tone:"mute"}),above(g,`${f(S.tr?0:I,1)} A`,{tone:I>LIM?"bad":"sun"}),under(g,"점선은 한도 16 A",{tone:"mute"})],
           W:[{...wire([[-230,0],[-60,0]],S.tr?0:I/3,"sun",3),tone:S.tr?"cut":"road"}]}; }},
      {n:"접지",k:"직접 해보기",h:"새는 전기가 땅으로 빠지는 길",legend:"그림은 원리를 보여 주는 그림이에요.",
       b:`<p>쇠 겉판이 있는 제품은 속에서 전선이 닿는 사고가 날 수 있어요. <b>접지</b>는 새는 전기가 땅으로 빠지는 쉬운 길을 미리 만들어 둬요.</p>`,
       c:S=>ctl(picks("접지선","gnd",["없음","있음"],S.gnd)+picks("속 상태","leak",["정상","전선이 겉판에 닿음"],S.leak))+`<p>${[["정상이에요. 평소에는 접지선이 있어도 없어도 똑같아 보여요.","겉판에 전기가 남아 <b>겉면이 전기를 띠어요</b>. 아주 위험한 상태예요."],["접지선에는 평소 전류가 흐르지 않아요. 사고에 대비한 길이에요.","새는 전기가 <b>접지선을 따라 땅으로</b> 빠져서 겉면이 안전해요."]][S.gnd][S.leak]}</p>`,
       r:`접지선은 평소에 쓰이지 않고 사고가 났을 때만 일해요. 접지 단자가 있는 콘센트를 써요.`,
       hud:S=>[["접지선",S.gnd?"있음":"없음"],["겉면",S.leak&&!S.gnd?"위험":"안전",1]],
       scene:S=>{ const bad=S.leak&&!S.gnd, b=part("breaker","brk",LX,0,{open:0}), a=part("safe","app",-30,0,{w:90,d:70,h:80,m:bad?"bad":"steel",icon:"bolt"}), B=[b,a], Ls=[under(b,"집 전기"),above(a,bad?"겉면에 전기가 있어요":S.gnd?"접지선 연결":"접지선 없음",{tone:bad?"bad":"mute"})], W=[wire([[LX,0],[-100,0]],1,"sun",3)];
         if(S.gnd){ B.push(part("bar","rod",200,0,{w:30,d:30,h:50,m:"off"})); Ls.push(above(B[2],S.leak?"땅으로 흘러가요":"땅",{tone:S.leak?"ok":"mute"})); W.push({...wire([[30,0],[200,0]],S.leak?3:0,"bad",3),tone:"acc"}); }
         return {B,L:Ls,W}; }},
      {n:"누전 차단기",k:"직접 해보기",h:"들어간 전류와 나온 전류를 비교해요",legend:"들어가는 전류 5 A, 작동 한도 30 mA로 보았어요. 한도는 제품마다 달라요.",
       b:`<p>전기는 들어간 만큼 나와야 해요. <b>누전 차단기</b>는 들어간 전류와 나온 전류를 비교해서, 차이가 나면 빠르게 끊어요.</p>`,
       c:S=>{ const tr=S.lk>=30; return ctl(sl("새는 전류","lk",S.lk,0,60," mA",5))+`<p>들어간 5 A, 나온 ${f(5-S.lk/1000,3)} A. 차이 <b>${S.lk} mA</b>는 한도 30 mA ${tr?"이상이라 <b>바로 끊어요</b>.":"보다 작아서 그대로 켜져 있어요."}</p>`; },
       r:`누전 차단기에는 시험 단추가 있어요. 가끔 눌러서 잘 작동하는지 확인해요.`,
       hud:S=>[["들어간 전류","5 A"],["나온 전류",f(5-S.lk/1000,3)+" A"],["차이",S.lk+" mA",1],["차단기",S.lk>=30?"끊김":"켜짐",1]],
       scene:S=>{ const tr=S.lk>=30, b=part("breaker","brk",-230,0,{open:tr?1:0}), h=part("tower","home",10,0,{st:tr?"off":"ok",icon:"bolt"}), g=part("bar","lk",200,0,{h:4+S.lk*3,m:tr?"bad":"sun",grow:1});
         return {B:[b,h,g,{id:"lim",x:165,y:-30,z:0,w:70,d:60,h:94,tone:"ghost thin"}],L:[above(b,tr?"끊겼어요":"누전 차단기",{tone:tr?"bad":"ok"}),above(g,`새는 전류 ${S.lk} mA`,{tone:tr?"bad":"sun"}),under(g,"점선은 한도 30 mA",{tone:"mute"})],W:[{...wire([[-230,0],[-60,0]],tr?0:1.5,"sun",3),tone:tr?"cut":"road"}]}; }},
      {n:"점검하기",k:"직접 해보기",h:"이상하면 쓰지 말고 맡겨요",legend:"상황별로 가장 안전한 행동을 골라 보세요.",
       b:`<p>이상하면 <b>쓰지 말고 점검</b>해요. 직접 뜯어 고치지 않아요.</p>`,
       c:S=>{ const [nm,ans,why]=SIT[S.sit]; return ctl(picks("상황","sit",SIT.map(s=>s[0]),S.sit)+picks("할 일","act",ACT,S.act))+`<p>${S.act<0?"상황을 고르고 할 일을 골라 보세요.":S.act===ans?`<b>맞아요.</b> ${why}`:`<b>아니에요.</b> ‘${ACT[ans]}’가 답이에요.`}</p>`; },
       r:`그을림, 갈라짐, 열, 타는 냄새를 살펴요.`,
       hud:S=>[["상황",SIT[S.sit][0]],["내 선택",S.act<0?"–":ACT[S.act],1],["결과",S.act<0?"–":S.act===SIT[S.sit][1]?"맞아요":"다시",1]],
       scene:S=>{ const [nm,ans]=SIT[S.sit], it=part("pack","item",-170,0,{w:96,d:60,h:60,m:ans===0?"green":"bad",text:nm.length>6?nm.slice(0,6):nm}), B=[it], Ls=[above(it,nm,{tone:"mute"})];
         ACT.forEach((a,i)=>{ const m=S.act===i?(i===ans?"acc":"bad"):"steel"; B.push(part("pack","a"+i,110,-130+i*130,{w:96,d:50,h:34,m,text:a.slice(0,5)})); Ls.push(under(B[i+1],a,{tone:S.act===i?(i===ans?"ok":"bad"):"mute"})); });
         return {B,L:Ls,V:[[0,0,120]]}; }}
    ]};
  return L;
})();

// ───── 기존 레슨 KEEP["current"]에 이어 붙이는 단계 ─────
{
  const {f,cl,sl,wire,glow,LX,TOP,BOT,RX,RING}=OHMS.kit;
  const I1=S=>S.q/S.tt, V12=(da,db)=>12/(da+db);
  more(KEEP["current"],{init:{q:6,tt:3,da:4,db:8},goals:[["전류는 전하 ÷ 시간",0],["전압 나누기",1]],steps:[
    {n:"전하와 방향",k:"직접 해보기",h:"전하 ÷ 시간, 방향은 약속이에요",legend:SIM,
     b:`<p><b>전류</b>는 1초에 도선의 한 단면을 지나가는 전하의 양이에요. 1초에 1 C(쿨롱)가 지나가면 1 A(암페어)예요.</p>`,
     c:S=>ctl(sl("지나간 전하","q",S.q,2,12," C")+sl("걸린 시간","tt",S.tt,1,6," 초"))+`<p>${S.q} C ÷ ${S.tt}초 = <b>${f(I1(S))} A</b>예요.</p>`,
     r:`전류의 방향은 +에서 −쪽으로 흐르는 것으로 약속했어요. 실제로 움직이는 전자는 반대 방향이에요.`,
     hud:S=>[["전하",S.q+" C"],["시간",S.tt+" 초"],["전류",f(I1(S))+" A",1]],
     scene:S=>{ const I=I1(S), c=part("em2Cell","cell",LX,0), bl=part("em2Bulb","bulb",130,TOP,{glow:cl(I/4,.1,1)});
       return {B:[c,bl,{id:"gate",x:RX-6,y:-30,z:0,w:12,d:60,h:50,tone:"ghost thin"}],L:[under(c,"12 V"),{id:"cur",x:-60,y:TOP,z:80,dy:-6,text:"전류(약속)",tone:"sun"},{id:"ele",x:-60,y:TOP,z:10,dy:-6,text:"전자",tone:"mute"},{id:"gt",x:RX,y:0,z:50,dy:-26,text:`1초에 ${f(I)} C`,tone:"ok"}],
         W:[wire(RING,I),{p:[[-130,TOP,70],[10,TOP,70]],tone:"sun",arrow:1,over:1},{p:[[10,TOP,0],[-130,TOP,0]],tone:"acc",arrow:1,over:1}]}; }},
    {n:"전압 나누기",k:"직접 해보기",h:"저항이 큰 쪽이 전압을 더 가져요",legend:"12 V 건전지에 저항 둘을 직렬로 이었어요.",
     b:`<p>저항 둘을 직렬로 이으면 전류는 같아요. 그래서 <b>저항이 큰 쪽이 전압도 더 많이</b> 가져가요.</p>`,
     c:S=>{ const I=V12(S.da,S.db); return ctl(sl("R₁","da",S.da,1,12," Ω")+sl("R₂","db",S.db,1,12," Ω"))+`<p>I = 12 ÷ ${S.da+S.db} = ${f(I)} A. V₁ = <b>${f(I*S.da)} V</b>, V₂ = <b>${f(I*S.db)} V</b>예요.</p>`; },
     r:`이렇게 전압을 나눠 쓰는 방법을 전압 분배라고 해요. 밝기 조절이나 센서 회로에서 많이 써요.`,
     hud:S=>{ const I=V12(S.da,S.db); return [["전류",f(I)+" A"],["V₁",f(I*S.da)+" V",1],["V₂",f(I*S.db)+" V",1]]; },
     scene:S=>{ const I=V12(S.da,S.db), c=part("em2Cell","cell",LX,0), r1=part("em2Res","r1",-80,TOP,{bands:["#7a4b2a","#222","#c9a400","#c9a400"]}), r2=part("em2Res","r2",100,TOP,{bands:["#e08a1e","#7a4b2a","#7a4b2a","#c9a400"]}),
         b1=part("bar","v1",-80,40,{h:I*S.da*8,m:"acc",grow:1}), b2=part("bar","v2",100,40,{h:I*S.db*8,m:"sun",grow:1});
       return {B:[c,r1,r2,b1,b2],L:[under(c,"12 V"),above(r1,`R₁ ${S.da} Ω`,{tone:"mute"}),above(r2,`R₂ ${S.db} Ω`,{tone:"mute"}),above(b1,f(I*S.da)+" V",{tone:"ok"}),above(b2,f(I*S.db)+" V",{tone:"sun"})],W:[wire(RING,I)]}; }}
  ]});
}
