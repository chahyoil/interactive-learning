"use strict";
/* ═════════ 3장 전기와 불빛 ═════════ */

{ // ───── 새 그림 부품: 가로등과 전봇대, 해와 태양광 패널, 전기차
  const q=v=>v.toFixed(1), mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
  const GLASS=["#e1f0fb","#a9cbe4","#86acc9"];
  // 가로등: on이면 빛이 퍼져요. up은 하늘로 새는 빛(0~1), sh는 갓. kind "pole"이면 전봇대
  ART.city3Lamp=(w,d,h,o)=>{
    const y=d/2; let s="";
    if(o.kind==="pole"){
      const x=w/2; s+=cyl(x,y,0,6,5,MAT.navy)+cyl(x,y,5,3.4,h-5,MAT.card)+cyl(x+10,y,h*.46,7,20,MAT.steel);
      for(const z of [h*.9,h*.74]){ s+=cube(w*.06,y-3,z,w*.88,6,4,MAT.card); for(const k of [.12,.5,.88]) s+=cyl(w*k,y,z+4,2.8,7,MAT.white); }
      return s;
    }
    const px=w*.28, hx=px+w*.5, hz=h-14, lv=o.lv??1;
    s+=cyl(px,y,0,7,6,MAT.navy)+cyl(px,y,6,3.2,h-8,MAT.steel)+cube(px-2,y-2,h-12,hx-px+2,4,4,MAT.steel);
    if(o.on){
      const [a,b]=P(hx,y,hz), [g,e]=P(hx,y,0), R=o.reach??w*.9, rx=R*RX, ry=R*RY, k=.12+.25*lv;
      s+=disc(hx,y,0,R,`rgba(255,236,150,${(k+.1).toFixed(2)})`,NOL)+`<path class="n" d="M${q(a)} ${q(b)}L${q(g-rx)} ${q(e)}A${q(rx)} ${q(ry)} 0 0 0 ${q(g+rx)} ${q(e)}Z" style="fill:rgba(255,236,150,${k.toFixed(2)})"/>`;
      if(o.up){ const [u1,v1]=P(hx-30,y,hz+80), [u2,v2]=P(hx+30,y,hz+80); s+=`<path class="n" d="M${q(a)} ${q(b)}L${q(u1)} ${q(v1)}L${q(u2)} ${q(v2)}Z" style="fill:rgba(255,236,150,${(.3*o.up).toFixed(2)})"/>`; }
    }
    s+=cube(hx-10,y-8,hz,22,16,7,o.on?MAT.sun:MAT.navy);
    if(o.sh) s+=cube(hx-11,y-9,hz+7,24,18,3,MAT.navy);
    return s;
  };
  // 해(kind "sun", cl은 구름 0~1)와 태양광 패널(ang 기울기, lv 밝기 0~1, shade 그림자 몫 0~1)
  ART.city3Solar=(w,d,h,o)=>{
    if(o.kind==="sun"){
      const [a,b]=P(w/2,d/2,h/2), r=Math.min(w,h)*.22, cl=o.cl||0; let s="";
      for(let i=0;i<12;i++){ const t=i*Math.PI/6, c=Math.cos(t), n=Math.sin(t); s+=`<path class="i" d="M${q(a+c*r*1.4)} ${q(b+n*r*1.4)}L${q(a+c*r*1.9)} ${q(b+n*r*1.9)}" style="fill:none;stroke:var(--sun-d);stroke-width:3.5;opacity:${(1-cl*.7).toFixed(2)}"/>`; }
      s+=`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:var(--sun);opacity:${(1-cl*.5).toFixed(2)}"/>`;
      if(cl>0) for(const [dx,dy,rx,ry] of [[-.7,.55,1,.5],[.15,.3,1.25,.65],[.95,.6,.9,.45]]) s+=`<ellipse class="n" cx="${q(a+dx*r)}" cy="${q(b+dy*r)}" rx="${q(rx*r)}" ry="${q(ry*r)}" style="fill:#fff;opacity:${(.3+cl*.65).toFixed(2)}"/>`;
      return s;
    }
    const t=(o.ang??30)*Math.PI/180, a=w/2-6, hw=d/2-6, cx=w/2, cy=d/2, ux=Math.cos(t)*a, uz=Math.sin(t)*a, zc=10+uz, lv=o.lv??.7;
    const pt=(s,v)=>[cx+s*ux,cy+v*hw,zc-s*uz], K=[pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)]; let s="";
    for(const c of K) s+=line([[c[0],c[1],0],c],"#93a3b6",3);
    s+=pg(K,mix("#1f3770","#4f86e8",lv));
    for(let i=1;i<4;i++) s+=line([pt(-1+i/2,-1),pt(-1+i/2,1)],"rgba(255,255,255,.35)",1);
    for(let j=1;j<3;j++) s+=line([pt(-1,-1+j*2/3),pt(1,-1+j*2/3)],"rgba(255,255,255,.35)",1);
    if(o.shade>0){ const f=-1+2*o.shade; s+=pg([pt(-1,-1),pt(1,-1),pt(1,f),pt(-1,f)],"rgba(8,12,24,.55)",NOL); }
    return s+line([...K,K[0]],"#d3dde9",2);
  };
  // 전기차: lv 배터리(0~1), on 충전 중
  ART.city3Car=(w,d,h,o)=>{
    const m=MAT[o.m||"acc"], Y=d*.9, lv=o.lv??.5, Z=h*.8; let s="";
    const wheel=(x)=>{ const [a,b]=P(x,Y,h*.15), t=`matrix(${PLANE.F.join(" ")} ${q(a)} ${q(b)})`; return `<circle r="${q(h*.17)}" transform="${t}" style="fill:#1f2a3a"/><circle class="n" r="${q(h*.07)}" transform="${t}" style="fill:#9aa7b8"/>`; };
    s+=cube(0,d*.1,h*.15,w,d*.8,h*.35,m)+cube(w*.22,d*.16,h*.5,w*.5,d*.68,h*.3,GLASS);
    s+=onF(w*.25,h*.54,w*.2,h*.2,d*.84,"#5f87a6")+onF(w*.5,h*.54,w*.2,h*.2,d*.84,"#5f87a6")+wheel(w*.2)+wheel(w*.78);
    s+=ico("bolt","F",w*.55,Y,h*.33,h*.22,o.on?"#7cf0a0":"#fff",2.2);
    s+=onR(d*.2,h*.3,d*.16,h*.07,w,"#fff4c2")+onR(d*.64,h*.3,d*.16,h*.07,w,"#fff4c2");
    s+=onT(w*.3,d*.32,w*.34,d*.36,Z,"#16203a");
    for(let i=0;i<5;i++) s+=onT(w*.32+i*w*.066,d*.36,w*.05,d*.28,Z,i<Math.round(lv*5)?(o.on?"#5fe08a":"#ffc94d"):"#46536c");
    return s;
  };
  SIZE.city3Lamp=[70,40,130]; SIZE.city3Solar=[100,80,100]; SIZE.city3Car=[112,60,60];
}

{ // ───── 전기가 오는 길: 기존 5단계에 3단계를 더해요
  const WV=[1,2,5], amp=S=>100/WV[S.wv], res=S=>1/S.wk, loss=S=>amp(S)**2*res(S)/1000, fl=v=>v<1?v.toFixed(2):v.toFixed(1);
  const NM=["A","B","C"], HH=3000, dark=S=>S.pr===0?[1,1,1]:NM.map((_,i)=>S.pr===2?0:+(i===S.fa));
  const ZN=[["주택가",6],["상가",4],["공장",7],["학교·병원",2]], TR=[20,25,30], tot=S=>ZN.reduce((a,z)=>a+z[1],0)+S.apt*1.2/1000;
  more(KEEP["power"],{init:{wk:1,wv:0,fa:0,pr:0,apt:0,tr:0},goals:[["전선 굵기와 손실",0],["정전이 번지는 길",1],["구역 전력 지도 읽기",2]],steps:[
    {n:"굵은 전선",k:"직접 해보기",h:"전선이 굵으면 열이 줄어요",legend:"보내는 전력 100kW, 저항은 1Ω÷굵기로 둔 예시예요.",
     b:`<p>같은 전선을 더 <b>굵게</b> 만들면 전기가 지나는 길이 넓어져서 저항이 줄어요. 굵기가 2배면 저항은 절반이에요.</p>`,
     c:S=>ctl(range("전선 굵기","wk",S.wk,1,8,1,S.wk+"배","가늘게","굵게")+picks("송전 전압","wv",["1 kV","2 kV","5 kV"],S.wv))+`<p>${amp(S)}A가 저항 ${res(S).toFixed(2)}Ω를 지나요. 손실은 ${amp(S)}² × ${res(S).toFixed(2)} = <b>${fl(loss(S))} kW</b>예요. 구리는 ${S.wk}배 들어요.</p>`,
     r:`굵은 전선은 무겁고 비싸서 철탑과 전봇대도 더 튼튼해야 해요. 그래서 전압을 높이는 방법과 함께 써요.`,
     hud:S=>[["전류",amp(S)+" A",0],["저항",res(S).toFixed(2)+" Ω",0],["손실",fl(loss(S))+" kW",1]],
     scene:S=>{ const pl=part("tower","pl",-270,0,{icon:"bolt",w:70,d:62,h:92,m:"navy"}), hs=part("tower","hs",250,0,{w:70,d:62,h:80,m:"white"}), k=6+S.wk*4, wr=part("bar","wr",-10,0,{w:420,d:k,h:k,m:"steel"}), ht=part("bar","ht",-10,-140,{w:50,d:50,h:Math.max(4,loss(S)*9),m:"bad",grow:1});
       return {B:[pl,hs,wr,ht],L:[under(pl,"발전소"),under(hs,"동네"),under(wr,`굵기 ${S.wk}배`,{tone:"sun"}),above(ht,`열로 잃는 전력 ${fl(loss(S))} kW`,{tone:"bad"})],V:[[-10,0,0]]}; }},
    {n:"정전 막기",k:"직접 해보기",h:"고장 난 곳만 끊어요",legend:"한 동네는 3,000가구라고 한 예시예요.",
     b:`<p>전선이 고장 나면 센 전류가 흘러 위험해요. <b>차단기</b>가 전기를 끊는데, 둔 곳에 따라 정전 범위가 달라져요.</p>`,
     c:S=>{ const n=dark(S).reduce((a,b)=>a+b)*HH; return ctl(picks("고장 난 곳","fa",["A 동네","B 동네","C 동네"],S.fa)+picks("막는 장치","pr",["변전소 하나","동네마다 차단기","차단기 + 예비 선"],S.pr))+`<p>${[`차단기가 하나뿐이라 고장 하나에 <b>세 동네 ${num(n)}가구</b>가 꺼져요.`,`${NM[S.fa]} 동네 차단기만 내려가서 <b>${num(n)}가구</b>만 꺼져요.`,`고장 난 곳을 끊고 이웃 선으로 전기를 돌려요. 정전은 <b>${n}가구</b>예요.`][S.pr]}</p>`; },
     r:`실제 전력망에는 스위치와 예비 선이 많아서 고장 난 곳만 떼어 내고 나머지를 빨리 되살려요.`,
     hud:S=>[["정전된 가구",num(dark(S).reduce((a,b)=>a+b)*HH)+"가구",1],["고장 난 곳",NM[S.fa]+" 동네 선",0]],
     scene:S=>{ const dk=dark(S), hub=part("hub","sub",-290,0,{icon:"bolt"}), mb=part("breaker","mb",-175,0,S.pr===0?{open:1}:{}), fb=S.pr?NM.map((_,i)=>part("breaker","fb"+i,-40,(i-1)*150,i===S.fa?{open:1}:{})):[],
       tw=NM.map((n,i)=>part("tower","d"+i,110,(i-1)*150,{w:70,d:62,h:76,m:"white",st:dk[i]?"off":"ok"})), W=[link(hub,mb)];
       tw.forEach((t,i)=>{ const a=S.pr?fb[i]:mb, on=!dk[i]; if(S.pr) W.push({...link(mb,fb[i],{at:-110}),flow:on||i===S.fa?go2(1.3,"sun",2):null,tone:dk[i]?"cut":"road"}); W.push({...link(a,t,S.pr?{}:{at:-60}),flow:on?go2(1.3,"sun",2):null,tone:on?"road":"cut"}); });
       if(S.pr===2){ const f=S.fa; W.push({...link(tw[0],tw[1],{off:48}),tone:f<2?"road":"mute",flow:f<2?{...go2(1.4,"green"),rev:f===0?1:0}:null},{...link(tw[1],tw[2],{off:48}),tone:f===2?"road":"mute",flow:f===2?go2(1.4,"green"):null}); }
       return {B:[hub,mb,...fb,...tw],L:[under(hub,"변전소"),...tw.map((t,i)=>above(t,`${NM[i]} 동네 ${dk[i]?"정전":"켜짐"}`,{tone:dk[i]?"bad":"ok"})),{id:"flt",x:-40,y:(S.fa-1)*150,z:30,dy:-30,text:"고장",tone:"bad"}],W}; }},
    {n:"구역 지도",k:"직접 해보기",h:"한 구역의 전력 지도를 읽어요",legend:EX,
     b:`<p>변전소가 한 구역에 전기를 나눠 줘요. 동네마다 쓰는 전기를 더하면 변압기가 보낼 수 있는 <b>한계</b>와 견줄 수 있어요.</p>`,
     c:S=>{ const u=Math.round(tot(S)/TR[S.tr]*100); return ctl(range("새 아파트 단지","apt",S.apt,0,4000,500,num(S.apt)+"가구","없음","4,000가구")+picks("변전소 변압기","tr",TR.map(t=>t+" MW"),S.tr))+`<p>모두 합쳐 <b>${tot(S).toFixed(1)} MW</b>로 한계의 ${u}%예요. ${u>100?"한계를 넘었어요. 변압기를 키우거나 선을 나눠야 해요.":u>80?"여유가 얼마 없어요.":"여유가 충분해요."}</p>`; },
     r:`전선을 땅에 묻은 곳은 비바람에 강해요. 하지만 공사비가 크고 고장 난 곳을 찾기 어려워요. 전봇대는 반대예요.`,
     hud:S=>[["쓰는 전기",tot(S).toFixed(1)+" MW",1],["변압기 한계",TR[S.tr]+" MW",0]],
     scene:S=>{ const t=tot(S), cap=TR[S.tr], u=t/cap, m=u>1?"bad":u>.8?"sun":"green", hub=part("hub","sub",-270,0,{icon:"bolt",st:u>1?"bad":u>.8?"busy":"ok"}),
       zs=ZN.map(([n,v],i)=>part("tower","z"+i,10,(i-1.5)*130,{w:66,d:58,h:50+(i?v:v+S.apt*1.2/1000)*8,m:["white","card","navy","green"][i]})), c=part("bar","cap",250,-50,{w:44,d:44,h:cap*6,m:"steel"}), l=part("bar","ld",250,50,{w:44,d:44,h:t*6,m,grow:1});
       return {B:[hub,...zs,c,l],L:[under(hub,"변전소"),...zs.map((z,i)=>(i%2?under:above)(z,`${ZN[i][0]} ${(i?ZN[i][1]:ZN[i][1]+S.apt*1.2/1000).toFixed(1)} MW`)),above(c,`한계 ${cap} MW`,{tone:"mute"}),under(l,`지금 ${t.toFixed(1)} MW`,{tone:u>1?"bad":"sun"})],W:zs.map(z=>({...link(hub,z,{at:-130}),flow:go2(1.4,u>1?"bad":"sun",2)}))}; }}
  ]});
}

const DEMAND=(()=>{
  const g=(h,c,s)=>{ const x=Math.abs(h-c), d=Math.min(x,24-x); return Math.exp(-d*d/(2*s*s)); };
  const home=h=>3.5+4*g(h,7.5,1.6)+8.5*g(h,20,2.8), work=h=>1.5+9*g(h,13,4.5), street=h=>h>=18||h<6?.8:0;
  const cool=h=>5.5*g(h,15,3.5)+4*g(h,21,3), heat=h=>1.5+4*g(h,7,2)+5.5*g(h,19,3);
  const dem=(h,w=0,hh=10)=>(home(h)+work(h)+street(h)+(w===1?cool(h):w===2?heat(h):0))*hh/10;
  const day=(w=0,hh=10)=>seq(24,h=>dem(h,w,hh)), peakOf=v=>{ const m=Math.max(...v); return [m,v.indexOf(m)]; };
  const mw=v=>v.toFixed(1)+" MW", WX=["선선한 날","더운 여름날","추운 겨울날"], LG=SIM+" 쓴 숫자는 설명을 위한 예시예요.";
  const bars=(v,o={})=>chart(v,{sp:24,w:18,d:44,unit:6,...o}), cap=(val,id)=>part("bar",id,0,56,{w:580,d:4,h:3,z:val*6,m:"sun"});
  const SER=[seq(24,home),seq(24,work),seq(24,street),day()];
  const shift=f=>{ const v=day(), mv=f/100*[18,19,20,21,22].reduce((a,h)=>a+v[h],0); return v.map((x,h)=>h>=18&&h<=22?x*(1-f/100):h<=5?x+mv/6:x); };
  const save=S=>seq(24,h=>(home(h)+work(h))*(1-.06*S.led/100)+street(h)+cool(h)*(1-.07*S.ac));
  const CAP=26, plan=S=>{ const k=S.mt, d=day(1,S.hq).map((x,h)=>(k>=3&&h>=17&&h<=22)?x*.9:x), cp=CAP+(k===1||k===4?6:0); let e=(k===2||k===4)?8:0; const used=[], sh=d.map(x=>{ let n=Math.max(0,x-cp), u=0; if(n>0&&e>0){ u=Math.min(n,4,e); e-=u; n-=u; } used.push(u); return n; }); return {d,cp,sh,used,n:sh.filter(x=>x>.05).length,tot:sh.reduce((a,b)=>a+b,0)}; };
  const PL=[["기본 발전",12],["수요 따라 켜는 발전",8],["바쁠 때만 켜는 발전",6]];
  const run=S=>{ const d=dem(S.hs,1,10); let acc=0; const on=PL.map(([,c],i)=>{ if(i===1&&S.br) return -1; const w=acc<d; if(w) acc+=c; return +w; }); return {d,on,sup:acc,short:Math.max(0,d-acc)}; };
  const L={id:"demand",title:"도시가 쓰는 전기",sub:"하루 24시간, 동네가 쓰는 전기의 곡선을 읽고 맞춰 봐요.",legend:EX,key:"전력 수요 곡선 최대 수요 피크 냉난방 시간대별 요금 발전량 MW",
    init:()=>({step:0,h:19,gp:0,wx:0,hh:10,sh:20,ac:0,led:0,hq:13,mt:0,hs:19,br:0}),acts:{},
    goals:[["하루 전기 곡선",0],["집과 일터의 때",1],["날씨와 냉난방",2],["밤을 채우는 요금",3],["아껴 쓰기",4],["부족을 메우는 길",5],["발전량 맞추기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
    {n:"하루 곡선",k:"개념",h:"하루 전기는 파도처럼 출렁여요",
     b:`<p>가구 1만 곳이 사는 동네가 하루 동안 쓰는 전기를 막대로 그렸어요. 막대 하나가 한 시간이에요.</p><p>지금 쓰는 전기의 세기를 <b>전력</b>이라 하고, 단위는 <b>MW</b>(메가와트)예요.</p>`,
     c:S=>{ const v=day(), [pk,ph]=peakOf(v); return ctl(range("시각","h",S.h,0,23,1,S.h+"시","0시","23시"))+`<p>${S.h}시에는 <b>${mw(v[S.h])}</b>를 써요. 가장 많은 때는 ${ph}시(${mw(pk)}), 가장 적은 때는 ${mw(Math.min(...v))}예요.</p>`; },
     r:`어느 도시나 곡선의 모양은 비슷해요. 밤에는 낮고, 아침과 낮과 저녁에 높아져요.`,
     hud:S=>[["지금 시각",S.h+"시",0],["쓰는 전기",mw(day()[S.h]),1]],
     scene:S=>{ const v=day(), B=bars(v,{tone:i=>i===S.h?"sun":"acc"}), cl=part("clock","clk",0,130,{t:S.h/24}); return {B:[...B,cl],L:[above(B[S.h],`${S.h}시 · ${mw(v[S.h])}`,{tone:"sun"}),under(cl,S.h+"시")],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"몰리는 때",k:"직접 해보기",h:"집, 일터, 거리는 몰리는 때가 달라요",
     b:`<p>전기를 쓰는 곳을 나눠 봐요. <b>집</b>은 아침과 저녁에, <b>일터</b>(가게, 학교, 공장)는 낮에, 거리의 불은 밤에 써요.</p>`,
     c:S=>{ const [pk,ph]=peakOf(SER[S.gp]); return ctl(picks("누가 쓰는 전기를 볼까요?","gp",["집","일터","거리의 불","모두"],S.gp))+`<p>${[`집은 ${ph}시쯤 가장 높아요(${mw(pk)}). 아침에도 작은 언덕이 있어요.`,`일터는 낮 ${ph}시쯤 가장 높아요(${mw(pk)}). 밤에는 불을 꺼서 낮아져요.`,`거리의 불은 해진 뒤 밤에만 켜져서 작아요(${mw(pk)}).`,`모두 합치면 ${ph}시에 ${mw(pk)}로 가장 높아요. 집과 일터의 언덕이 겹쳐요.`][S.gp]}</p>`; },
     r:`전기를 쓰는 때가 서로 다르기 때문에, 한 도시에서는 여러 곳의 곡선이 합쳐져 부드러워져요.`,
     hud:S=>[["보는 곳",["집","일터","거리의 불","모두"][S.gp],0],["가장 높은 때",peakOf(SER[S.gp])[1]+"시",1]],
     scene:S=>{ const B=bars(SER[S.gp],{tone:()=>["violet","green","sun","acc"][S.gp]}), a=part("tower","th",-160,135,{w:70,d:60,h:70,m:"white",st:S.gp===0||S.gp===3?"ok":"off"}), b=part("tower","tw",0,135,{w:70,d:60,h:100,m:"navy",st:S.gp===1||S.gp===3?"ok":"off"}), c=part("city3Lamp","tl",160,135,{on:S.gp>=2,reach:50});
       return {B:[...B,a,b,c],L:[under(a,"집"),under(b,"일터"),under(c,"거리의 불")],V:[[-300,0,0]]}; }},
    {n:"날씨",k:"직접 해보기",h:"더우면 에어컨, 추우면 난방",
     b:`<p>더운 날에는 <b>에어컨</b>, 추운 날에는 <b>난방</b>이 전기를 더 써요. 날씨와 가구 수에 따라 곡선의 키가 달라져요.</p>`,
     c:S=>{ const [pk,ph]=peakOf(day(S.wx,S.hh)); return ctl(picks("날씨","wx",WX,S.wx)+range("가구 수","hh",S.hh,6,14,1,num(S.hh*1000)+"가구","6,000","14,000"))+`<p>${["냉난방을 덜 써서 곡선이 낮아요.","에어컨 때문에 낮 3시쯤부터 저녁까지 높아져요.","난방 때문에 아침과 저녁이 높아져요."][S.wx]} 최대는 <b>${ph}시 ${mw(pk)}</b>예요.</p>`; },
     r:`발전소와 전선은 1년에 몇 번 오는 가장 높은 때를 기준으로 지어요. 그래서 날씨가 중요해요.`,
     hud:S=>[["날씨",WX[S.wx],0],["가장 높은 전기",mw(peakOf(day(S.wx,S.hh))[0]),1]],
     scene:S=>{ const v=day(S.wx,S.hh), [pk,ph]=peakOf(v), B=bars(v,{tone:i=>i===ph?"bad":"acc"}), sn=part("city3Solar","sun",-250,-150,{kind:"sun",cl:[.35,0,.9][S.wx]}); return {B:[...B,sn],L:[above(sn,WX[S.wx],{tone:"sun"}),above(B[ph],`최대 ${ph}시 ${mw(pk)}`,{tone:"bad"})],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"밤 채우기",k:"직접 해보기",h:"밤의 빈 곳을 채우는 요금",legend:LG,
     b:`<p>밤에는 발전소가 놀아요. 그래서 밤 전기를 싸게 하는 <b>시간대별 요금</b>을 두기도 해요. 일부가 빨래나 충전을 밤으로 옮겨요.</p>`,
     c:S=>{ const p0=Math.max(...day()), p1=Math.max(...shift(S.sh)); return ctl(range("저녁 전기 중 밤으로 옮기는 몫","sh",S.sh,0,40,5,S.sh+"%","0%","40%"))+`<p>${S.sh?`저녁(18~22시) 전기의 ${S.sh}%를 0~5시로 옮기면 최대가 ${mw(p0)}에서 <b>${mw(p1)}</b>로 낮아져요.`:`아직 그대로예요. 최대는 ${mw(p0)}이에요. 옮기는 몫을 늘려 보세요.`}</p>`; },
     r:`곡선이 평평할수록 발전소와 전선을 덜 지어도 돼요. 그만큼 전기를 싸게 만들 수 있어요.`,
     hud:S=>[["밤으로 옮김",S.sh+"%",0],["가장 높은 전기",mw(Math.max(...shift(S.sh))),1]],
     scene:S=>{ const B=bars(shift(S.sh),{tone:i=>i>=18&&i<=22?"bad":i<=5&&S.sh?"green":"acc"}), a=part("pack","pa",204,95,{w:110,d:40,h:40,m:"bad",text:"비싼 저녁"}), b=part("pack","pb",-216,95,{w:110,d:40,h:40,m:"green",text:"싼 밤 요금"}); return {B:[...B,a,b],L:[],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"아껴 쓰기",k:"직접 해보기",h:"조금씩 아끼면 꼭대기가 낮아져요",legend:LG,
     b:`<p>더운 여름 저녁이에요. 에어컨 설정 온도를 올리고 전등을 <b>LED</b>로 바꾸면 곡선이 낮아져요. 모두가 조금씩 아끼면 효과가 커요.</p>`,
     c:S=>{ const p0=Math.max(...day(1)), p1=Math.max(...save(S)); return ctl(range("에어컨 설정 온도 올리기","ac",S.ac,0,3,1,"+"+S.ac+"℃","그대로","+3℃")+range("LED로 바꾼 집과 가게","led",S.led,0,100,10,S.led+"%","0%","100%"))+`<p>${p1<p0-.01?`최대가 ${mw(p0)}에서 <b>${mw(p1)}</b>로 ${Math.round((1-p1/p0)*100)}% 줄어요.`:"아직 아낀 게 없어요. 온도를 올리거나 LED로 바꿔 보세요."}</p>`; },
     r:`에어컨 온도를 1℃ 올리면 몇 %쯤 줄어든다고 알려져 있어요. 여기서는 7%로 봤어요.`,
     hud:S=>[["아끼기 전 최대",mw(Math.max(...day(1))),0],["아낀 뒤 최대",mw(Math.max(...save(S))),1]],
     scene:S=>{ const v=save(S), B=bars(v,{tone:()=>"green"}), p0=Math.max(...day(1)), lm=cap(p0,"lim"), l=part("city3Lamp","lamp",-130,135,{on:true,reach:40,lv:1-S.led/200}), c=part("chip","ac",130,135,{m:"teal",icon:"bolt"}); return {B:[...B,lm,l,c],L:[above(lm,`아끼기 전 최대 ${mw(p0)}`,{tone:"sun",dy:-40}),under(l,"LED 전등"),under(c,`에어컨 +${S.ac}℃`)],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"맞춰 놓기",k:"직접 해보기",h:"모자란 저녁을 메우는 방법",legend:LG,
     b:`<p>더운 여름에 가구가 늘었어요. 발전소는 합쳐서 <b>26 MW</b>예요. 빨간 막대는 모자란 시간이에요. 골라서 메워 봐요.</p>`,
     c:S=>{ const p=plan(S); return ctl(picks("대비하는 방법","mt",["그대로","발전소 +6","배터리","시간 옮기기","모두"],S.mt)+range("가구 수","hq",S.hq,10,15,1,num(S.hq*1000)+"가구","10,000","15,000"))+`<p>${p.n?`발전소 ${p.cp} MW로 <b>${p.n}시간</b>(${p.tot.toFixed(1)} MWh)이 모자라요.`:`발전소 ${p.cp} MW로 <b>모든 시간</b>을 맞췄어요.`}</p>`; },
     r:`배터리는 4 MW, 8 MWh로, 시간 옮기기는 17~22시에 10% 줄이는 것으로 봤어요. 이웃 지역에서 사 오기도 해요.`,
     hud:S=>{ const p=plan(S); return [["발전소 합계",p.cp+" MW",0],["모자란 시간",p.n+"시간",p.n?1:0]]; },
     scene:S=>{ const p=plan(S), B=bars(p.d,{tone:i=>p.sh[i]>.05?"bad":p.used[i]>0?"green":"acc"}), lm=cap(p.cp,"lim"), pl=seq(S.mt===1||S.mt===4?4:3,i=>part("tower","pl"+i,-260+i*130,135,{w:60,d:54,h:70,icon:"bolt",m:i===3?"green":"navy"})), bt=S.mt===2||S.mt===4?[part("bucket","bt",260,135,{n:10})]:[];
       return {B:[...B,lm,...pl,...bt],L:[above(lm,`발전소 ${p.cp} MW`,{tone:"sun",dy:-40}),...(bt[0]?[under(bt[0],"배터리")]:[]),...(pl[3]?[under(pl[3],"새 발전소")]:[])],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"발전과 맞추기",k:"직접 해보기",h:"수요에 맞춰 발전소를 켜요",legend:LG,
     b:`<p>전기는 쌓아 두기 어려워서, 쓰는 만큼 <b>그때그때</b> 만들어야 해요. 수요가 늘면 발전소를 하나씩 더 켜요.</p>`,
     c:S=>{ const r=run(S); return ctl(range("시각","hs",S.hs,0,23,1,S.hs+"시","0시","23시")+picks("둘째 발전소","br",["정상","점검 중"],S.br))+`<p>${S.hs}시에 수요 ${mw(r.d)}, 공급 ${r.sup} MW예요. ${r.short>.05?`<b>${mw(r.short)}</b>가 모자라요.`:"수요와 공급이 맞아요."}</p>`; },
     r:`발전소가 전기를 만드는 방법은 power 앱에서 자세히 배워요.`,
     hud:S=>{ const r=run(S); return [["수요",mw(r.d),0],["공급",r.sup+" MW",r.short>.05?0:1]]; },
     scene:S=>{ const r=run(S), pl=PL.map(([t,c],i)=>part("tower","p"+i,-130,(i-1)*150,{w:64,d:58,h:50+c*5,icon:"bolt",m:"navy",st:r.on[i]===1?"ok":"off"})), hb=part("hub","hb",30,0,{icon:"bolt"}), ct=part("tower","ct",210,0,{w:76,d:68,h:60+r.d*3,m:"white",st:"ok"});
       return {B:[...pl,hb,ct],L:[...pl.map((p,i)=>above(p,i===1&&S.br?"점검 중":PL[i][0]+" "+PL[i][1]+" MW",{tone:r.on[i]===1?"ok":"mute"})),under(ct,`수요 ${mw(r.d)}`,{tone:r.short>.05?"bad":"sun"})],W:[...pl.map((p,i)=>({...link(p,hb,{at:-40}),tone:r.on[i]===1?"road":"cut",flow:r.on[i]===1?go2(1.3,"sun",2):null})),{...link(hb,ct),flow:go2(1.3,r.short>.05?"bad":"sun",2)}]}; }}
    ]};
  Object.defineProperty(L,"curve",{value:dem}); Object.defineProperty(L,"homeKw",{value:h=>home(h)*.1});
  return L;
})();

const STREETLIGHT=(()=>{
  const I=600, MINLX=3, e1=(dx,H)=>I*H/Math.pow(H*H+dx*dx,1.5), lux=(x,H,s)=>{ let t=0; for(let k=-4;k<=5;k++) t+=e1(x-k*s,H); return t; };
  const st=S=>{ const mid=lux(S.sp/2,S.ht,S.sp), top=lux(0,S.ht,S.sp); return {mid,top,u:mid/top,n:Math.ceil(1000/S.sp)}; };
  const rel=d=>100/(d*d), fr=v=>v<10?v.toFixed(1):String(Math.round(v));
  const lf=S=>{ const sky=(S.sh?2:22)+S.tilt*.5, gl=(S.sh?4:12)+S.tilt*.7; return {sky,gl,gr:100-sky-gl}; };
  const LT=[["수은등",250],["나트륨등",150],["LED",70]], HRS=12, LAMP=70;
  const kwh=(S,m)=>{ const nl=S.nl, bz=S.bz/100; return LAMP*[24,nl,nl*(.3+.7*bz)][m]/1000; };
  const PLS=[["큰길 50km/h",50],["골목 30km/h",30],["자전거 20km/h",20]], vis=lx=>8*Math.sqrt(lx), stop=v=>{ const m=v/3.6; return m+m*m/14; };
  const star=S=>Math.round(12*Math.exp(-2.2*(S.sh2?.15:1)*(1-.5*S.off/100)));
  const L={id:"streetlight",title:"가로등과 밝기",sub:"가로등의 빛이 어디까지 닿는지 계산하고 알맞게 세워 봐요.",legend:EX,key:"가로등 조도 lux 거리 제곱 LED 빛 공해 눈부심 센서",
    init:()=>({step:0,dd:2,ht:6,sp:30,sh:0,tilt:0,lt:0,ln:10,md:0,nl:12,bz:30,pl:0,lx:10,sh2:0,off:0}),acts:{},
    goals:[["빛은 거리 제곱으로 약해져요",0],["간격과 높이 고르기",1],["새는 빛 막기",2],["LED의 전기 절약",3],["센서로 켜고 끄기",4],["장소마다 맞는 밝기",5],["별을 지키는 불빛",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
    {n:"멀어지면",k:"직접 해보기",h:"거리가 2배면 밝기는 4분의 1",legend:"1m에서의 밝기를 100으로 둔 상대값이에요.",
     b:`<p>가로등 빛은 사방으로 퍼져요. 거리가 <b>2배</b>가 되면 같은 빛이 4배 넓은 곳에 퍼져서 밝기는 <b>4분의 1</b>이에요.</p>`,
     c:S=>ctl(range("등에서 떨어진 거리","dd",S.dd,1,8,1,S.dd+"m","1m","8m"))+`<p>1m에서 100이라면 ${S.dd}m에서는 100 ÷ (${S.dd} × ${S.dd}) = <b>${fr(rel(S.dd))}</b>이에요.</p>`,
     r:`거리의 제곱에 반비례한다고 해요. 실제 가로등은 빛을 아래로 모아서 조금 달라요.`,
     hud:S=>[["거리",S.dd+" m",0],["밝기",fr(rel(S.dd)),1]],
     scene:S=>{ const l=part("city3Lamp","lamp",-270,0,{on:true,reach:50}), B=seq(8,i=>part("bar","b"+i,-170+i*55,0,{w:34,d:40,h:Math.max(4,rel(i+1)*1.2),m:i+1===S.dd?"sun":"acc",grow:1}));
       return {B:[l,...B],L:[above(B[S.dd-1],`${S.dd}m: ${fr(rel(S.dd))}`,{tone:"sun"}),under(l,"가로등")],V:[[-170,0,0],[240,0,0]]}; }},
    {n:"간격과 높이",k:"직접 해보기",h:"가장 어두운 곳이 기준을 넘게",legend:"가로등 세기 600, 기준 밝기 3 lux는 예시예요.",
     b:`<p>가로등 사이의 가장 어두운 곳이 <b>기준 밝기</b>보다 밝아야 해요. 밝기는 <b>lux</b>(럭스)로 재요. 간격과 높이를 정해 봐요.</p>`,
     c:S=>{ const a=st(S); return ctl(range("가로등 높이","ht",S.ht,4,10,1,S.ht+"m","4m","10m")+range("가로등 간격","sp",S.sp,10,40,2,S.sp+"m","10m","40m"))+`<p>${a.mid<MINLX?`가장 어두운 곳이 ${a.mid.toFixed(1)} lux로 기준보다 어두워요. 간격을 줄여 보세요.`:a.u<.25?"충분히 밝지만 등 아래와 사이의 차이가 커서 눈이 불편해요.":`기준을 넘고 고르게 밝아요. 1km에 ${a.n}개가 필요해요.`}</p>`; },
     r:`등을 높이면 빛이 넓게 퍼지지만 너무 높으면 아래가 어두워져요. 높이는 간격과 함께 정해요.`,
     hud:S=>{ const a=st(S); return [["가장 어두운 곳",a.mid.toFixed(1)+" lux",1],["1km에 필요한 등",a.n+"개",0]]; },
     scene:S=>{ const a=st(S), X=S.sp*3, road=part("pad","rd",0,10,{w:S.sp*6+150,d:120,h:4,m:"navy"}), lh=S.ht*12+14,
       l1=part("city3Lamp","l1",-X+15,-50,{on:true,h:lh,reach:30+S.ht*8,z:4}), l2=part("city3Lamp","l2",X+15,-50,{on:true,h:lh,reach:30+S.ht*8,z:4}),
       B=seq(9,i=>{ const x=-X+i*S.sp*6/8, v=lux(i*S.sp/8,S.ht,S.sp); return part("bar","g"+i,x,25,{w:20,d:34,h:Math.max(4,v*3),z:4,m:v<MINLX?"bad":"sun",grow:1}); });
       return {B:[road,l1,l2,...B],L:[above(B[4],`가장 어두운 곳 ${a.mid.toFixed(1)} lux`,{tone:a.mid<MINLX?"bad":"ok",dy:-78}),under(B[0],`등 아래 ${a.top.toFixed(0)} lux`)],V:[[-X,0,0],[X,0,0]]}; }},
    {n:"새는 빛",k:"직접 해보기",h:"갓을 씌우면 빛이 땅으로 가요",legend:EX,
     b:`<p>불빛이 위나 옆으로 새면 아깝고 눈이 부셔요. <b>갓</b>을 씌워 아래로만 비추면 빛이 땅에 가요.</p>`,
     c:S=>{ const a=lf(S); return ctl(picks("가로등 모양","sh",["둥근 전등","아래로 모은 갓"],S.sh)+range("기울인 각도","tilt",S.tilt,0,40,5,S.tilt+"°","똑바로","많이"))+`<p>빛의 ${Math.round(a.gr)}%는 땅으로, ${Math.round(a.sky)}%는 하늘로, ${Math.round(a.gl)}%는 눈으로 가요. 기울일수록 새는 빛이 늘어요.</p>`; },
     r:`위로 새는 빛을 막은 등을 차단형 등이라고 불러요. 같은 밝기에 전기가 덜 들어요.`,
     hud:S=>{ const a=lf(S); return [["땅을 비춤",Math.round(a.gr)+"%",1],["하늘로 샘",Math.round(a.sky)+"%",0]]; },
     scene:S=>{ const a=lf(S), l=part("city3Lamp","lamp",-250,0,{on:true,reach:50,sh:S.sh===1,up:a.sky/30}), B=[["땅",a.gr,"acc"],["하늘",a.sky,"bad"],["눈",a.gl,"sun"]].map(([t,v,m],i)=>({...part("bar","f"+i,-30+i*135,0,{w:44,d:44,h:Math.max(4,v*2),m,grow:1}),t,v}));
       return {B:[l,...B],L:[under(l,S.sh?"갓 있는 등":"둥근 전등"),...B.map((b,i)=>(i===1?under:above)(b,`${b.t} ${Math.round(b.v)}%`,i===2?{tone:"mute",dy:-45}:{tone:"mute"}))],V:[[-30,0,0],[240,0,0]]}; }},
    {n:"LED",k:"직접 해보기",h:"같은 밝기에 전기는 훨씬 적게",legend:"같은 밝기를 내는 전력과 하루 12시간 점등은 예시예요.",
     b:`<p>같은 밝기를 내는 데 드는 전기는 전등마다 달라요. <b>LED</b>는 전기를 빛으로 바꾸는 효율이 높아요.</p>`,
     c:S=>{ const e=S.ln*LT[S.lt][1]*HRS/1000; return ctl(picks("전등 종류","lt",LT.map(t=>t[0]),S.lt)+range("도시의 가로등 수","ln",S.ln,1,20,1,num(S.ln*1000)+"개","1,000","20,000"))+`<p>${LT[S.lt][1]}W × ${num(S.ln*1000)}개 × 12시간 = 하루 <b>${num(e*1000)} kWh</b>예요. 집 한 채가 10kWh쯤 쓴다면 ${num(e*100)}채 몫이에요.</p>`; },
     r:`수은등과 나트륨등을 LED로 바꾸는 도시가 많아요. 전기료뿐 아니라 수명이 긴 것도 이유예요.`,
     hud:S=>[["전등",LT[S.lt][0],0],["하루 쓰는 전기",num(S.ln*LT[S.lt][1]*HRS)+" kWh",1]],
     scene:S=>{ const ls=LT.map((t,i)=>part("city3Lamp","l"+i,-200+i*200,-60,{on:i===S.lt,reach:36})), B=LT.map((t,i)=>part("bar","w"+i,-200+i*200,120,{w:44,d:44,h:t[1]*.5,m:i===S.lt?"sun":"steel",grow:1}));
       return {B:[...ls,...B],L:[...LT.map((t,i)=>under(ls[i],t[0],{tone:i===S.lt?"sun":"mute"})),...B.map((b,i)=>under(b,LT[i][1]+" W",{tone:"mute"}))],V:[[-200,0,0],[200,0,0]]}; }},
    {n:"센서",k:"직접 해보기",h:"필요할 때만 켜고 밝혀요",legend:"LED 70W, 사람이 없을 땐 30% 밝기로 둔 예시예요.",
     b:`<p>낮에 불을 켜면 낭비예요. <b>밝기 센서</b>는 어두워지면 켜고, <b>사람 센서</b>는 지나갈 때만 밝혀요.</p>`,
     c:S=>{ const k=kwh(S,S.md); return ctl(picks("켜는 방법","md",["항상 켜 두기","어두워지면 켜기","사람 올 때 밝게"],S.md)+(S.md===1?range("밤의 길이","nl",S.nl,9,15,1,S.nl+"시간","여름","겨울"):"")+(S.md===2?range("사람이 지나는 시간","bz",S.bz,0,100,10,S.bz+"%","한적함","붐빔"):""))+`<p>한 등이 하루 <b>${k.toFixed(2)} kWh</b>를 써요. 항상 켤 때보다 ${Math.round((1-k/kwh(S,0))*100)}% 줄어요.</p>`; },
     r:`센서가 고장 나도 불이 켜지게 점검과 대비 방법을 둬요.`,
     hud:S=>[["켜진 시간",["24시간",S.nl+"시간",S.nl+"시간(밝기 조절)"][S.md],0],["하루 전기",kwh(S,S.md).toFixed(2)+" kWh",1]],
     scene:S=>{ const sn=part("city3Solar","sun",-280,-130,{kind:"sun"}), mo=part("chip","moon",-60,-130,{m:"navy",icon:"star",c:"#fff"}), l1=part("city3Lamp","d",-280,50,{on:S.md===0,reach:36}), l2=part("city3Lamp","n",-60,50,{on:true,reach:36,lv:S.md===2?.3+.7*S.bz/100:1}), B=[0,1,2].map(m=>part("bar","k"+m,120+m*85,50,{w:40,d:40,h:kwh(S,m)*60,m:m===S.md?"sun":"steel",grow:1}));
       return {B:[sn,mo,l1,l2,...B],L:[under(l1,S.md===0?"낮에도 켜짐":"낮에는 꺼짐",{tone:S.md===0?"bad":"ok"}),under(l2,"밤"),...B.map((b,m)=>(m%2?under:above)(b,["항상","센서","사람"][m],{tone:"mute"}))],V:[[-280,0,0],[340,0,0]]}; }},
    {n:"밝기와 안전",k:"직접 해보기",h:"너무 어둡거나 너무 밝으면 위험해요",legend:"보이는 거리를 8×√lux로 둔 단순한 식이에요. 예시예요.",
     b:`<p>멀리서 사람이 보여야 차가 서요. 멈추는 거리는 <b>반응 1초의 거리</b>와 브레이크 거리의 합이에요.</p>`,
     c:S=>{ const v=PLS[S.pl][1], D=vis(S.lx), sp=stop(v); return ctl(picks("길","pl",PLS.map(p=>p[0]),S.pl)+range("길의 밝기","lx",S.lx,0,40,1,S.lx+" lux","어둠","아주 밝게"))+`<p>${Math.round(D)}m 앞에서 보이고 ${Math.round(sp)}m가 있어야 서요. ${D>=sp?(S.lx>25?"서긴 하지만 눈이 부셔요.":"제때 설 수 있어요."):"너무 늦게 보여요."}</p>`; },
     r:`길마다 알맞은 밝기가 달라요. 너무 밝으면 눈부시고, 어두우면 위험해요.`,
     hud:S=>[["보이는 거리",Math.round(vis(S.lx))+" m",0],["멈추는 거리",Math.round(stop(PLS[S.pl][1]))+" m",1]],
     scene:S=>{ const D=vis(S.lx), sp=stop(PLS[S.pl][1]), car=part("city3Car","car",-290,0,{lv:.8}), v=part("bar","vis",-225+D*2.5,-25,{w:Math.max(4,D*5),d:20,h:8,m:"sun",grow:1}), s=part("bar","stp",-225+sp*2.5,25,{w:sp*5,d:20,h:8,m:"bad",grow:1}), p=part("person","pe",-225+D*5+30,-25,{}), lp=part("city3Lamp","lamp",-100,-110,{on:S.lx>0,reach:40,lv:S.lx/40});
       return {B:[car,v,s,p,lp],L:[above(v,`보이는 거리 ${Math.round(D)}m`,{tone:"sun"}),under(s,`멈추는 거리 ${Math.round(sp)}m`,{tone:D>=sp?"ok":"bad"})],V:[[-300,0,0],[100,0,0]]}; }},
    {n:"별 지키기",k:"직접 해보기",h:"하늘로 새는 빛을 줄여요",legend:"그림 속 별 12개 가운데 보이는 수는 예시예요.",
     b:`<p>하늘로 새는 빛이 많으면 밤하늘이 뿌옇게 밝아져 별이 안 보여요. 이런 걸 <b>빛 공해</b>라고 해요.</p>`,
     c:S=>ctl(picks("가로등 모양","sh2",["둥근 전등","아래로 모은 갓"],S.sh2)+range("한밤에 끄거나 줄이는 등","off",S.off,0,100,10,S.off+"%","0%","100%"))+`<p>밤하늘에 별이 <b>${star(S)}개</b> 보여요. ${star(S)<6?"빛이 많이 새서 밝은 별 몇 개만 보여요.":star(S)<10?"조금 나아졌어요.":"별이 또렷하게 보여요."}</p>`,
     r:`사람뿐 아니라 밤에 움직이는 곤충과 철새도 밝은 불빛의 영향을 받는다고 알려져 있어요.`,
     hud:S=>[["보이는 별",star(S)+" / 12개",1],["가로등 모양",S.sh2?"갓 있음":"둥근 전등",0]],
     scene:S=>{ const n=star(S), ss=seq(12,i=>part("chip","st"+i,-225+(i%6)*90,i<6?-110:-20,{z:130,w:44,d:44,h:8,m:i<n?"sun":"off",icon:"star"})), ls=[-130,130].map((x,i)=>part("city3Lamp","l"+i,x,130,{on:true,reach:40,sh:S.sh2===1,up:(S.sh2?.15:1)*(1-.5*S.off/100),lv:1-S.off/150}));
       return {B:[...ss,...ls],L:[above(ss[2],`별 ${n}개`,{tone:n<6?"bad":"ok"}),under(ls[0],S.sh2?"갓 있는 등":"둥근 전등")],V:[[-250,-120,0],[250,150,0]]}; }}
    ]};
  return L;
})();

const SOLAR_=(()=>{
  const SUNH=3.5, EFF=[15,20,22], sf=h=>h>=6&&h<=18?Math.sin(Math.PI*(h-6)/12)**2:0, out=(P,h)=>P*SUNH/6*sf(h);
  const use=h=>DEMAND.homeKw(h), houseDay=seq(24,use).reduce((a,b)=>a+b,0);
  const LG=SIM+" 쓴 숫자는 설명을 위한 예시예요.";
  const SEASON=[["봄·가을",53],["여름",76],["겨울",29]];
  const net=P=>seq(24,h=>out(P,h)-use(h));
  const batt=(P,cap)=>{ let soc=0; const imp=[],exp=[],so=[]; for(let d=0;d<2;d++) for(let h=0;h<24;h++){ const n=out(P,h)-use(h); let i=0,e=0; if(n>0){ const put=Math.min(n*.9,cap-soc); soc+=put; e=n-put/.9; } else { const t=Math.min(-n,soc); soc-=t; i=-n-t; } if(d){ imp.push(i); exp.push(e); so.push(soc); } } return {imp,exp,so,I:imp.reduce((a,b)=>a+b,0),E:exp.reduce((a,b)=>a+b,0)}; };
  const SITE=[["아파트 옥상",600,.05,0],["주택 지붕",40,.25,0],["주차장 지붕",1500,.10,0],["빈 땅",3000,0,3000]], day=s=>s[1]*.2*SUNH*(1-s[2]);
  const ROOF=400000, city=f=>seq(24,h=>ROOF*f/100*.2*SUNH/6*sf(h)/1000), dem=seq(24,h=>DEMAND.curve(h));
  const stk=(cols,o)=>cols.flatMap((c,i)=>{ let z=0; return c.filter(s=>s[0]*o.unit>=.5).map(([v,m],j)=>{ const b=part("bar",`s${i}_${j}`,-(cols.length-1)*12+i*24,0,{w:18,d:44,h:v*o.unit,z,m,grow:1}); z+=v*o.unit; return b; }); });
  const sum=a=>a.reduce((x,y)=>x+y,0), cosf=(e,tl)=>Math.max(0,Math.cos((e-(90-tl))*Math.PI/180));
  const L={id:"solar",title:"도시 속 태양광",sub:"지붕이 모으는 햇빛을 계산하고 저녁까지 이어 봐요.",legend:EX,key:"태양광 패널 지붕 효율 배터리 저장 흐린 날 그림자 kWh",
    init:()=>({step:0,ar:40,ef:1,se:1,tl:30,cl:0,sd:0,pk:6,bc:6,bh:20,rf:30}),acts:{},
    goals:[["지붕이 모으는 전기 계산",0],["해의 높이와 기울기",1],["흐림과 그림자",2],["남는 전기와 모자란 전기",3],["배터리에 저장하기",4],["놓을 곳 고르기",5],["도시 전체로 합치기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
    {n:"지붕 햇빛",k:"직접 해보기",h:"지붕이 하루에 얼마나 모을까요?",legend:"맑은 날 정오의 햇빛을 1kW/㎡로 두고, 하루 합은 3.5시간치로 어림했어요.",
     b:`<p>맑은 날 정오에 해는 1㎡에 약 1kW의 빛을 줘요. 패널은 이 가운데 <b>효율</b>만큼만 전기로 바꿔요.</p>`,
     c:S=>{ const P=S.ar*EFF[S.ef]/100; return ctl(range("패널 넓이","ar",S.ar,10,80,5,S.ar+"㎡","10㎡","80㎡")+picks("패널 효율","ef",EFF.map(e=>e+"%"),S.ef))+`<p>${S.ar} × 1kW × ${EFF[S.ef]}% = 최대 <b>${P.toFixed(1)} kW</b>예요. 하루에는 ${P.toFixed(1)} × 3.5시간 = <b>${(P*SUNH).toFixed(0)} kWh</b>쯤이에요.</p>`; },
     r:`하루 3.5시간은 서울 같은 곳의 어림값이에요. 지역, 계절, 날씨에 따라 많이 달라요.`,
     hud:S=>[["최대 출력",(S.ar*EFF[S.ef]/100).toFixed(1)+" kW",0],["하루 전기",(S.ar*EFF[S.ef]/100*SUNH).toFixed(0)+" kWh",1]],
     scene:S=>{ const P=S.ar*EFF[S.ef]/100, sn=part("city3Solar","sun",-270,-120,{kind:"sun"}), pn=part("city3Solar","pn",-80,0,{ang:30,d:30+S.ar,lv:.85}), hs=part("tower","hs",120,0,{w:70,d:62,h:80,m:"white"}), bt=part("bar","bk",270,0,{w:40,d:40,h:Math.max(4,P*SUNH*2),m:"sun",grow:1});
       return {B:[sn,pn,hs,bt],L:[above(pn,`최대 ${P.toFixed(1)} kW`,{tone:"sun"}),under(hs,`집 ${(P*SUNH/houseDay).toFixed(1)}채 몫`),under(bt,`하루 ${(P*SUNH).toFixed(0)} kWh`,{tone:"sun"})],W:[{...link(pn,hs),flow:go2(1.5,"sun",2)}]}; }},
    {n:"해와 각도",k:"직접 해보기",h:"패널은 해를 마주 볼수록 좋아요",legend:"서울 근처에서 정오에 해가 남쪽에 있을 때로 계산했어요.",
     b:`<p>패널이 햇빛을 <b>정면으로</b> 받을수록 많이 모아요. 해의 높이는 계절마다 달라서 알맞은 기울기도 달라져요.</p>`,
     c:S=>{ const e=SEASON[S.se][1], f=cosf(e,S.tl); return ctl(picks("계절","se",SEASON.map(s=>s[0]),S.se)+range("패널 기울기","tl",S.tl,0,90,5,S.tl+"°","눕힘","세움"))+`<p>정오의 해 높이는 ${e}°예요. 햇빛을 <b>${Math.round(f*100)}%</b> 받아요. 가장 잘 받는 기울기는 약 ${90-e}°예요.</p>`; },
     r:`실제로는 해가 하루 종일 움직여서, 한 해 평균이 가장 좋은 기울기에 고정해 두는 경우가 많아요.`,
     hud:S=>{ const e=SEASON[S.se][1]; return [["해 높이",e+"°",0],["받는 햇빛",Math.round(cosf(e,S.tl)*100)+"%",1]]; },
     scene:S=>{ const e=SEASON[S.se][1], f=cosf(e,S.tl), r=e*Math.PI/180, pn=part("city3Solar","pn",-100,0,{ang:S.tl,lv:f,w:110,h:110}), sx=-100+210*Math.cos(r), sz=60+210*Math.sin(r), sn=part("city3Solar","sun",sx,0,{kind:"sun",z:sz-50}), bk=part("bar","bk",240,0,{w:40,d:40,h:Math.max(4,f*140),m:f>.9?"green":"sun",grow:1});
       return {B:[pn,sn,bk],L:[above(bk,`햇빛 ${Math.round(f*100)}%`,{tone:"sun"}),under(pn,`기울기 ${S.tl}°`)],W:[{p:[[sx,0,sz],[-100+30*Math.cos(r),0,60+30*Math.sin(r)]],tone:"sun",arrow:1}],V:[[-100,0,0]]}; }},
    {n:"흐림과 그림자",k:"직접 해보기",h:"구름과 그림자는 전기를 줄여요",legend:"아주 흐린 날은 맑은 날의 20%로 둔 예시예요. 최대 8kW 패널이에요.",
     b:`<p>구름이 해를 가리면 빛이 약해져요. 옆 건물의 <b>그림자</b>가 패널 일부만 덮어도 전기가 줄어요.</p>`,
     c:S=>{ const f=(1-.8*S.cl/100)*(1-S.sd/100); return ctl(range("구름","cl",S.cl,0,100,10,S.cl+"%","맑음","온통 흐림")+range("그림자가 덮은 몫","sd",S.sd,0,60,10,S.sd+"%","없음","60%"))+`<p>정오 출력이 8kW에서 <b>${(8*f).toFixed(1)} kW</b>가 됐어요. 맑은 날의 ${Math.round(f*100)}%예요.</p>`; },
     r:`패널은 줄로 이어져 있어서 일부만 가려도 출력이 이보다 크게 줄 수 있어요. 그래서 설치 전에 그림자를 살펴요.`,
     hud:S=>{ const f=(1-.8*S.cl/100)*(1-S.sd/100); return [["정오 출력",(8*f).toFixed(1)+" kW",1],["맑은 날의 몫",Math.round(f*100)+"%",0]]; },
     scene:S=>{ const f=(1-.8*S.cl/100)*(1-S.sd/100), sn=part("city3Solar","sun",-270,-120,{kind:"sun",cl:S.cl/100}), pn=part("city3Solar","pn",-20,0,{ang:30,lv:f,shade:S.sd/100,w:110}), bd=part("tower","bd",-20,-150,{w:80,d:60,h:40+S.sd*3,m:"navy"}), bk=part("bar","bk",230,0,{w:40,d:40,h:Math.max(4,f*140),m:"sun",grow:1});
       return {B:[sn,pn,bd,bk],L:[above(bk,`${(8*f).toFixed(1)} kW`,{tone:"sun"}),under(pn,"패널")],V:[[-20,0,0]]}; }},
    {n:"남는 전기",k:"직접 해보기",h:"낮에는 남고 밤에는 모자라요",legend:LG,
     b:`<p>해는 낮에 뜨고, 집은 저녁에 전기를 많이 써요. 그래서 낮에는 전기가 <b>남고</b> 해가 진 뒤에는 <b>모자라요</b>.</p>`,
     c:S=>{ const n=net(S.pk); return ctl(range("패널 크기","pk",S.pk,2,10,1,S.pk+" kW","2kW","10kW"))+`<p>낮에 남는 전기 <b>${sum(n.filter(x=>x>0)).toFixed(0)} kWh</b>, 모자란 전기 <b>${(-sum(n.filter(x=>x<0))).toFixed(0)} kWh</b>예요. 남는 전기는 전력망으로 보내거나 저장해요.</p>`; },
     r:`집 한 채는 하루 ${houseDay.toFixed(0)} kWh를 쓴다고 봤어요. 해가 없는 때를 어떻게 채울지가 태양광의 숙제예요.`,
     hud:S=>{ const n=net(S.pk); return [["남는 전기",sum(n.filter(x=>x>0)).toFixed(0)+" kWh",1],["모자란 전기",(-sum(n.filter(x=>x<0))).toFixed(0)+" kWh",0]]; },
     scene:S=>{ const n=net(S.pk), B=chart(n.map(Math.abs),{sp:24,w:18,d:44,unit:24,tone:i=>n[i]>0?"sun":"bad"}), hs=part("tower","hs",-110,125,{w:60,d:52,h:60,m:"white"}), pn=part("city3Solar","pn",90,125,{ang:30,lv:.8});
       return {B:[...B,hs,pn],L:[under(hs,"집"),under(pn,`패널 ${S.pk} kW`)],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"배터리",k:"직접 해보기",h:"남는 전기를 저녁까지 담아 둬요",legend:LG,
     b:`<p>남는 전기를 <b>배터리</b>에 담아 두면 해가 진 뒤에 꺼내 쓸 수 있어요. 담을 때 조금 잃어서 90%만 담긴다고 해 볼게요.</p>`,
     c:S=>{ const a=batt(S.pk,S.bc); return ctl(range("배터리 크기","bc",S.bc,0,20,2,S.bc+" kWh","없음","20kWh")+range("시각","bh",S.bh,0,23,1,S.bh+"시","0시","23시"))+`<p>사 온 전기 <b>${a.I.toFixed(0)} kWh</b>, 내보낸 전기 ${a.E.toFixed(0)} kWh예요. ${S.bh}시에 배터리에 ${a.so[S.bh].toFixed(1)} kWh가 있어요.</p>`; },
     r:`배터리는 아직 비싸고 오래 쓰면 닳아요. 그래서 크기를 집의 쓰임새에 맞춰 정해요.`,
     hud:S=>[["사 온 전기",batt(S.pk,S.bc).I.toFixed(0)+" kWh",1],["배터리 없을 때",batt(S.pk,0).I.toFixed(0)+" kWh",0]],
     scene:S=>{ const a=batt(S.pk,S.bc), B=chart(seq(24,h=>a.imp[h]+a.exp[h]),{sp:24,w:18,d:44,unit:24,tone:i=>a.imp[i]>.01?"bad":"sun"}), bk=part("bucket","bt",0,130,{n:S.bc?Math.round(a.so[S.bh]/S.bc*10):0});
       return {B:[...B,bk],L:[under(bk,S.bc?`배터리 ${a.so[S.bh].toFixed(1)} / ${S.bc} kWh`:"배터리 없음")],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"놓을 곳",k:"개념",h:"지붕 위와 땅 위는 달라요",legend:"넓이와 그림자 손실은 예시예요. 효율 20%로 계산했어요.",
     b:`<p>도시에서는 쓰지 않는 <b>지붕과 주차장 위</b>가 좋은 자리예요. 빈 땅에 놓으면 많이 얻지만 다른 쓰임새를 잃어요.</p>`,
     c:()=>table(["장소","넓이","그림자 손실","하루 전기"],SITE.map(s=>[s[0],num(s[1])+"㎡",Math.round(s[2]*100)+"%",num(day(s))+" kWh"]))+`<p>빈 땅 하나가 낼 전기는 아파트 옥상 ${(day(SITE[3])/day(SITE[0])).toFixed(1)}개 몫이지만, 땅 3,000㎡를 써요.</p>`,
     r:`그래서 도시는 옥상, 주차장 지붕, 건물 벽처럼 이미 있는 면을 먼저 써요.`,
     hud:()=>[["가장 많은 곳","빈 땅",0],["새 땅이 필요한 곳","빈 땅뿐",1]],
     scene:()=>{ const B=SITE.map((s,i)=>part("bar","s"+i,-240+i*160,30,{w:44,d:44,h:Math.max(4,day(s)*.08),m:s[3]?"bad":"sun",grow:1})), P=SITE.map((s,i)=>part("city3Solar","p"+i,-240+i*160,165,{ang:25,w:80,d:60,h:70,lv:.8}));
       return {B:[...B,...P],L:B.map((b,i)=>(i%2?under:above)(b,`${SITE[i][0]} ${num(day(SITE[i]))} kWh`,{tone:SITE[i][3]?"bad":"mute"})),V:[[-240,0,0],[240,0,0]]}; }},
    {n:"도시 지붕",k:"직접 해보기",h:"도시 전체 지붕을 합치면?",legend:LG,
     b:`<p>1만 가구 동네의 지붕을 모두 합치면 40만㎡예요. 이 가운데 몇 %에 패널을 올리면 하루 전기를 얼마나 채울까요?</p>`,
     c:S=>{ const s=city(S.rf), cov=sum(seq(24,h=>Math.min(s[h],dem[h])))/sum(dem), sur=sum(seq(24,h=>Math.max(0,s[h]-dem[h]))); return ctl(range("패널을 올린 지붕","rf",S.rf,5,60,5,S.rf+"%","5%","60%"))+`<p>하루 전기의 <b>${Math.round(cov*100)}%</b>를 채워요. ${sur>.5?`낮에 남는 ${sur.toFixed(0)} MWh는 저장하거나 이웃에 보내요.`:"낮에도 전부 우리 동네가 써요."}</p>`; },
     r:`해가 진 뒤의 저녁 높은 수요는 태양광이 못 채워요. 배터리와 다른 발전이 함께 있어야 해요.`,
     hud:S=>{ const s=city(S.rf); return [["낮 12시 햇빛 몫",Math.round(Math.min(1,s[12]/dem[12])*100)+"%",0],["하루 전기 가운데",Math.round(sum(seq(24,h=>Math.min(s[h],dem[h])))/sum(dem)*100)+"%",1]]; },
     scene:S=>{ const s=city(S.rf), B=stk(seq(24,h=>[[Math.min(s[h],dem[h]),"green"],[Math.max(0,dem[h]-s[h]),"acc"],[Math.max(0,s[h]-dem[h]),"sun"]]),{unit:6});
       return {B,L:[],V:[[-300,0,0],[300,0,0]]}; }}
    ]};
  return L;
})();

const CHARGER=(()=>{
  const CHG=[["7 kW 완속",7,220],["50 kW 급속",50,400],["150 kW 초급속",150,400]], CARMAX=100, CAPT=400, NC=30;
  const tm=m=>{ const M=Math.round(m); return M<90?M+"분":`${Math.floor(M/60)}시간 ${M%60}분`; };
  const base=h=>DEMAND.homeKw(h)*200, LG=SIM+" 쓴 숫자는 설명을 위한 예시예요.";
  const cars=(st,sp)=>{ const v=Array(24).fill(0); for(let k=0;k<=sp;k++) for(let j=0;j<5;j++) v[(st+k+j)%24]+=NC/(sp+1)*7; return v; };
  const stk=(cols,unit)=>cols.flatMap((c,i)=>{ let z=0; return c.filter(s=>s[0]*unit>=.5).map(([v,m],j)=>{ const b=part("bar",`s${i}_${j}`,-(cols.length-1)*12+i*24,0,{w:18,d:44,h:v*unit,z,m,grow:1}); z+=v*unit; return b; }); });
  const lim=v=>part("bar","lim",0,56,{w:580,d:4,h:3,z:v*.3,m:"sun"});
  const sched=S=>{ const c=cars(S.s3,S.sp3), b=seq(24,base), t=c.map((x,h)=>x+b[h]), pk=Math.max(...t); return {c,b,t,pk,ph:t.indexOf(pk),over:t.filter(x=>x>CAPT).length}; };
  const PLC=[["집 앞",10,8],["직장",8,8],["마트·큰길",1,8],["휴게소",1/3,30]];
  const gain=S=>Math.min(CHG[S.cp4][1],CARMAX)*PLC[S.pc][1], okP=S=>CHG.findIndex(c=>Math.min(c[1],CARMAX)*PLC[S.pc][1]>=PLC[S.pc][2]);
  const D24=seq(24,h=>DEMAND.curve(h)), peak0=Math.max(...D24), E0=D24.reduce((a,b)=>a+b,0);
  const ev=S=>{ const n=100*S.ev, conc=S.cs?8/7/7:Math.min(1,8/7/2), hrs=S.cs?[23,0,1,2,3,4,5]:[18,19], v=D24.map((x,h)=>x+(hrs.includes(h)?n*conc*7/1000:0)); return {n,E:E0+n*8/1000,p:Math.max(...v)}; };
  const batt=S=>{ const c=cars(18,0), t=seq(24,h=>c[h]+base(h)); let e=S.bc; const du=[],so=[]; t.forEach((x,h)=>{ let u=0; if(h>=17&&x>CAPT&&e>0){ u=Math.min(x-CAPT,100,e); e-=u; } du.push(u); so.push(e); }); return {t,du,so,over:t.filter((x,h)=>x-du[h]>CAPT+.5).length}; };
  const STG=["꽂기 전","꽂고 잠그기","서로 확인","충전 중","거의 다 참","끝"], KW=[0,0,0,7,2,0], LV=[.3,.3,.3,.6,.9,1];
  const L={id:"charger",title:"전기차 충전소",sub:"충전기의 세기와 시간을 계산하고 동네 전선에 맞춰 봐요.",legend:EX,key:"전기차 충전 충전기 급속 완속 kW kWh 변압기 배터리 피크",
    init:()=>({step:0,nd:36,cp:0,n2:10,cq:0,s3:18,sp3:0,pc:0,cp4:0,bc:80,bh:20,ev:30,cs:0,sg:0,ft:0}),acts:{adv:S=>{ S.sg=(S.sg+1)%6; }},
    goals:[["충전 시간 계산",0],["동네 전선의 부담",1],["충전 시각 나누기",2],["충전기 자리 고르기",3],["건물 배터리로 고르게",4],["차가 늘면 필요한 전기",5],["안전하게 충전하기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
    {n:"충전 시간",k:"직접 해보기",h:"세기가 크면 시간이 줄어요",legend:"충전 속도가 일정하다고 본 단순한 계산이에요. 차는 100kW까지만 받는다고 했어요.",
     b:`<p>충전 시간은 <b>채울 전기 ÷ 충전기 세기</b>예요. 세기는 P = 전압 × 전류예요. 7kW는 220V에서 약 32A예요.</p>`,
     c:S=>{ const [t,P,V]=CHG[S.cp], e=Math.min(P,CARMAX); return ctl(range("채울 전기","nd",S.nd,10,48,2,S.nd+" kWh","10","48")+picks("충전기","cp",CHG.map(c=>c[0]),S.cp))+`<p>${S.nd} ÷ ${e} = <b>${tm(S.nd/e*60)}</b>이에요. 전류는 ${P*1000} ÷ ${V} ≈ ${Math.round(P*1000/V)}A예요.</p>`; },
     r:`배터리가 거의 차면 속도를 줄여서 실제로는 조금 더 걸려요. 60kWh 차의 20→80%가 36kWh예요.`,
     hud:S=>[["채울 전기",S.nd+" kWh",0],["걸리는 시간",tm(S.nd/Math.min(CHG[S.cp][1],CARMAX)*60),1]],
     scene:S=>{ const [t,P,V]=CHG[S.cp], m=S.nd/Math.min(P,CARMAX)*60, car=part("city3Car","car",-270,0,{lv:.3,on:true}), ch=part("phone","ch",-100,0,{w:40,d:30,h:92,icon:"bolt",c:"#3b8152"}), ck=part("clock","ck",80,0,{t:Math.min(1,m/360)}), ba=part("bar","am",250,0,{w:40,d:40,h:Math.sqrt(P*1000/V)*11,m:"sun",grow:1});
       return {B:[car,ch,ck,ba],L:[under(car,"전기차"),above(ch,t,{tone:"sun"}),under(ck,tm(m)),above(ba,`전류 ${Math.round(P*1000/V)} A`,{tone:"mute"})],W:[{...link(ch,car),back:1,flow:go2(1.2,"green",2)}]}; }},
    {n:"동네 전선",k:"직접 해보기",h:"전선과 변압기에도 한계가 있어요",legend:EX,
     b:`<p>한 동네의 <b>변압기</b>는 400kW까지 보낼 수 있어요. 저녁에 집들이 쓰는 전기 위에 충전하는 차가 더해지면 어떻게 될까요?</p>`,
     c:S=>{ const P=CHG[S.cq?1:0][1], b=base(20), t=b+S.n2*P, u=Math.round(t/CAPT*100); return ctl(range("함께 충전하는 차","n2",S.n2,0,40,2,S.n2+"대","0대","40대")+picks("충전기","cq",["7 kW 완속","50 kW 급속"],S.cq))+`<p>집들 ${Math.round(b)} + ${S.n2} × ${P} = <b>${num(t)} kW</b>로 한계의 ${u}%예요. ${u>100?"한계를 넘어 보호 장치가 전기를 끊을 수 있어요.":u>80?"빠듯해요.":"여유가 있어요."}</p>`; },
     r:`급속 충전기는 동네 변압기에 바로 달기 어려워서 전용 전선과 큰 변압기를 따로 놓는 경우가 많아요.`,
     hud:S=>{ const t=base(20)+S.n2*CHG[S.cq?1:0][1]; return [["쓰는 전기",num(t)+" kW",1],["변압기 한계",CAPT+" kW",0]]; },
     scene:S=>{ const P=CHG[S.cq?1:0][1], t=base(20)+S.n2*P, u=t/CAPT, m=u>1?"bad":u>.8?"sun":"green", tw=part("tower","tw",-290,0,{w:70,d:62,h:80,m:"white"}), hb=part("hub","tr",-110,0,{icon:"bolt",st:u>1?"bad":u>.8?"busy":"ok"}), cs=seq(Math.min(3,S.n2),i=>part("city3Car","c"+i,100,(i-1)*140,{lv:.5,on:true})), c1=part("bar","cap",270,-45,{w:40,d:40,h:CAPT*.25,m:"steel"}), l1=part("bar","ld",270,45,{w:40,d:40,h:Math.max(4,t*.25),m,grow:1});
       return {B:[tw,hb,...cs,c1,l1],L:[under(tw,`집들 ${Math.round(base(20))} kW`),under(hb,"변압기"),above(c1,`한계 ${CAPT} kW`,{tone:"mute"}),under(l1,`지금 ${num(t)} kW`,{tone:u>1?"bad":"sun"})],W:[{...link(tw,hb),flow:go2(1.4,"sun",2)},...cs.map(c=>({...link(hb,c,{at:-20}),flow:go2(1.4,m==="bad"?"bad":"green",2)}))]}; }},
    {n:"시각 나누기",k:"직접 해보기",h:"같은 차 수도 시작 시각에 따라 달라요",legend:LG,
     b:`<p>차 30대가 7kW로 5시간씩 충전해요. 모두 같은 때 시작하면 저녁 전기 위에 겹쳐요. 시작 시각을 나눠 볼까요?</p>`,
     c:S=>{ const a=sched(S); return ctl(range("충전 시작 시각","s3",S.s3,0,23,1,S.s3+"시","0시","23시")+range("나눠서 시작하는 시간","sp3",S.sp3,0,6,1,S.sp3?S.sp3+"시간에 걸쳐":"한꺼번에","한꺼번에","6시간"))+`<p>${a.over?`${a.over}시간 동안 한계 ${CAPT}kW를 넘어요. 가장 높은 때는 ${a.ph}시 ${num(a.pk)}kW예요.`:`가장 높은 때도 ${a.ph}시 ${num(a.pk)}kW로 한계 안이에요.`}</p>`; },
     r:`요금을 싸게 하거나 충전기가 알아서 시작 시각을 나누게 하는 방법이 쓰이고 있어요.`,
     hud:S=>{ const a=sched(S); return [["가장 높은 전기",num(a.pk)+" kW",1],["한계 넘은 시간",a.over+"시간",0]]; },
     scene:S=>{ const a=sched(S), B=stk(seq(24,h=>[[Math.min(a.b[h],CAPT),"acc"],[Math.min(a.c[h],Math.max(0,CAPT-a.b[h])),"sun"],[Math.max(0,a.t[h]-CAPT),"bad"]]),.3), lm=lim(CAPT);
       return {B:[...B,lm],L:[above(lm,`변압기 한계 ${CAPT} kW`,{tone:"sun",dy:-40})],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"자리 고르기",k:"직접 해보기",h:"오래 머무는 곳엔 느린 충전기",legend:"머무는 시간과 필요한 전기는 예시예요.",
     b:`<p>차가 오래 서 있는 곳에는 느린 충전기로도 충분해요. 잠깐 서는 곳에는 빠른 충전기가 필요하지만 전선 부담이 커요.</p>`,
     c:S=>{ const g=gain(S), nd=PLC[S.pc][2], ok=okP(S); return ctl(picks("장소","pc",PLC.map(p=>p[0]),S.pc)+picks("충전기","cp4",CHG.map(c=>c[0]),S.cp4))+`<p>${tm(PLC[S.pc][1]*60)} 머물며 ${g.toFixed(0)}kWh를 채워요. 필요한 ${nd}kWh에 ${g>=nd?(S.cp4===ok?"알맞아요.":"충분하지만 필요 이상으로 커요."):"모자라요."}</p>`; },
     r:`그래서 집과 직장에는 완속, 큰길과 휴게소에는 급속을 두는 곳이 많아요.`,
     hud:S=>[["채운 전기",gain(S).toFixed(0)+" kWh",1],["필요한 전기",PLC[S.pc][2]+" kWh",0]],
     scene:S=>{ const g=gain(S), nd=PLC[S.pc][2], car=part("city3Car","car",-250,0,{lv:Math.min(1,.2+g/60),on:true}), ch=part("phone","ch",-100,0,{w:40,d:30,h:92,icon:"bolt",c:"#3b8152"}), a=part("bar","nd",50,0,{w:36,d:36,h:nd*4,m:"steel",grow:1}), b=part("bar","gn",120,0,{w:36,d:36,h:Math.max(4,Math.min(g,40)*4),m:g>=nd?"green":"bad",grow:1}), ck=part("clock","ck",260,0,{t:Math.min(1,PLC[S.pc][1]/10)});
       return {B:[car,ch,a,b,ck],L:[under(car,PLC[S.pc][0]),above(a,"필요",{tone:"mute"}),under(b,"채움",{tone:g>=nd?"ok":"bad"}),under(ck,tm(PLC[S.pc][1]*60))],W:[{...link(ch,car),back:1,flow:go2(1.2,"green",2)}]}; }},
    {n:"건물 배터리",k:"직접 해보기",h:"저녁 꼭대기를 배터리가 깎아요",legend:LG,
     b:`<p>건물에 큰 <b>배터리</b>를 두고 낮에 채워 두면, 저녁에 차들이 몰릴 때 꺼내 써서 동네 전선의 부담을 덜어 줘요.</p>`,
     c:S=>{ const a=batt(S); return ctl(range("배터리 크기","bc",S.bc,0,200,20,S.bc+" kWh","없음","200kWh")+range("시각","bh",S.bh,17,23,1,S.bh+"시","17시","23시"))+`<p>${a.over?`아직 ${a.over}시간이 한계를 넘어요.`:"한계를 넘는 시간이 없어요."} ${S.bh}시에 배터리에 ${a.so[S.bh].toFixed(0)}kWh가 남아 있어요.</p>`; },
     r:`태양광으로 낮에 채우면 더 좋아요. 다만 배터리는 비싸고, 채우고 쓸 때 조금씩 잃는 전기가 있어요.`,
     hud:S=>{ const a=batt(S); return [["한계 넘은 시간",a.over+"시간",1],["배터리 남은 양",a.so[S.bh].toFixed(0)+" kWh",0]]; },
     scene:S=>{ const a=batt(S), B=stk(seq(24,h=>{ const g=a.t[h]-a.du[h]; return [[Math.min(g,CAPT),"acc"],[a.du[h],"green"],[Math.max(0,g-CAPT),"bad"]]; }),.3), bk=part("bucket","bt",0,130,{n:S.bc?Math.round(a.so[S.bh]/S.bc*10):0});
       return {B:[...B,lim(CAPT),bk],L:[under(bk,S.bc?`배터리 ${a.so[S.bh].toFixed(0)} / ${S.bc} kWh`:"배터리 없음")],V:[[-300,0,0],[300,0,0]]}; }},
    {n:"차가 늘면",k:"직접 해보기",h:"전기차가 늘면 필요한 전기는?",legend:LG,
     b:`<p>1만 가구 동네에서 집마다 전기차가 한 대씩 늘어요. 한 대가 하루 <b>8kWh</b>를 충전하면 동네 전기는 얼마나 늘까요?</p>`,
     c:S=>{ const a=ev(S); return ctl(range("전기차를 쓰는 집","ev",S.ev,0,100,10,S.ev+"%","0%","100%")+picks("충전하는 때","cs",["퇴근 직후에 몰려서","밤에 나눠서"],S.cs))+`<p>${num(a.n)}대가 충전하면 하루 전기가 <b>${Math.round((a.E/E0-1)*100)}%</b> 늘어요. 가장 높은 수요는 ${peak0.toFixed(1)}에서 <b>${a.p.toFixed(1)} MW</b>가 돼요.</p>`; },
     r:`하루에 쓰는 양보다, 같은 시각에 몰리는 것이 전선에는 더 큰 일이에요. 그래서 충전 시각을 나누는 게 중요해요.`,
     hud:S=>{ const a=ev(S); return [["전기차",num(a.n)+"대",0],["가장 높은 수요",a.p.toFixed(1)+" MW",1]]; },
     scene:S=>{ const a=ev(S), e0=part("bar","e0",-240,0,{w:44,d:44,h:E0*.6,m:"acc",grow:1}), e1=part("bar","e1",-150,0,{w:44,d:44,h:a.E*.6,m:"sun",grow:1}), p0=part("bar","p0",60,0,{w:44,d:44,h:peak0*4,m:"acc",grow:1}), p1=part("bar","p1",150,0,{w:44,d:44,h:a.p*4,m:a.p>peak0*1.05?"bad":"green",grow:1}), cs=[0,1,2].map(i=>part("city3Car","cc"+i,-130+i*130,140,{lv:.5,on:S.ev>0}));
       return {B:[e0,e1,p0,p1,...cs],L:[above(e0,`하루 ${num(E0)} MWh`,{tone:"mute"}),under(e1,`하루 ${num(a.E)} MWh`,{tone:"sun"}),above(p0,`최대 ${peak0.toFixed(1)} MW`,{tone:"mute"}),under(p1,`최대 ${a.p.toFixed(1)} MW`,{tone:a.p>peak0*1.05?"bad":"ok"})],V:[[-240,0,0],[150,0,0]]}; }},
    {n:"안전하게",k:"직접 해보기",h:"서로 확인한 뒤에야 전기가 흘러요",legend:"충전 세기는 예시예요.",
     b:`<p>충전기와 차는 전기를 보내기 전에 <b>서로 신호를 주고받아</b> 연결이 안전한지 확인해요. 단계를 눌러 따라가 봐요.</p>`,
     c:S=>{ const f=S.ft&&S.sg>=3; return ctl(act("adv","다음 단계")+picks("문제가 생기면","ft",["문제 없음","케이블이 빠져요","전기가 새요"],S.ft))+`<p>${S.sg+1}단계 <b>${STG[S.sg]}</b>: ${f?["","전기가 흐르는 중 커넥터가 빠지면 바로 끊겨요.","전기가 새는 것을 알아채면 누전 차단기가 끊어요."][S.ft]:["아직 전기가 흐르지 않아요.","커넥터가 잠겨야 다음으로 가요.","차와 충전기가 서로 괜찮다고 말해요.","전기가 흘러요.","배터리가 차면 세기를 줄여요.","충전이 끝나 전기가 멈췄어요."][S.sg]}</p>`; },
     r:`자세한 충전 원리는 ev 앱에서 배워요. 젖은 손으로 만지지 않고 손상된 케이블은 쓰지 않아요.`,
     hud:S=>{ const f=S.ft&&S.sg>=3; return [["단계",STG[S.sg],0],["충전 세기",(f?0:KW[S.sg])+" kW",1]]; },
     scene:S=>{ const f=S.ft&&S.sg>=3, on=KW[S.sg]>0&&!f, br=part("breaker","br",-280,0,f&&S.ft===2?{open:1}:{}), ch=part("phone","ch",-90,0,{w:40,d:30,h:92,icon:"bolt",c:on?"#3b8152":"#8c949f"}), car=part("city3Car","car",140,0,{lv:LV[S.sg],on});
       return {B:[br,ch,car],L:[above(br,"누전 차단기",{tone:f&&S.ft===2?"bad":"mute"}),above(ch,"충전기"),under(car,STG[S.sg],{tone:f?"bad":"sun"})],W:[{...link(br,ch),tone:f&&S.ft===2?"cut":"road",flow:on?go2(1.3,"sun",2):null},{...link(ch,car),tone:f&&S.ft===1?"cut":"road",flow:on?go2(1.3,"green",2):null}]}; }}
    ]};
  return L;
})();
