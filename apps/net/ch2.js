"use strict";
/* ═════════ 2장 집 안의 인터넷 ═════════ */
/* 이 장에서 더한 부품 셋: 집 안 벽, 텔레비전, 전자레인지 */
// 집 안 벽: kind 0 나무 문, 1 벽돌, 2 콘크리트. 넓은 오른쪽 면(+x 쪽)이 보여요
ART.net2Wall=(w,d,h,o)=>{ const k=o.kind||0, M=[["#f0d3a6","#cf9f63","#a97a43"],["#eab38f","#c9694d","#9c4a34"],["#e3e7ec","#b4bcc6","#8f99a5"]][k]; let s=cube(0,0,0,w,d,h,M), dot=(y,z,r,c)=>{ const [a,b]=P(w,y,z); return `<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}" style="fill:${c}"/>`; };
  if(k===0){ s+=onR(d*.12,h*.05,d*.76,h*.88,w,"rgba(255,255,255,.18)"); for(let i=1;i<4;i++) s+=line([[w,d*(.12+i*.19),h*.05],[w,d*(.12+i*.19),h*.93]],"rgba(120,80,40,.35)",1.4); s+=dot(d*.8,h*.45,3.6,"#e8c35a"); }
  else if(k===1){ const R=7, g=h/R; for(let j=1;j<R;j++) s+=line([[w,0,j*g],[w,d,j*g]],"#f3d6c4",1.8); for(let j=0;j<R;j++) for(let i=0;i<5;i++){ const y=d*(i+(j%2?.5:0))/4; if(y>2&&y<d-2) s+=line([[w,y,j*g],[w,y,(j+1)*g]],"#f3d6c4",1.8); } }
  else { for(let j=1;j<3;j++) s+=line([[w,0,h*j/3],[w,d,h*j/3]],"rgba(90,100,115,.4)",1.4); for(let i=0;i<16;i++) s+=dot(d*((i*37%15+.6)/15.6),h*((i*53%11+.5)/11.6),1.7,"#7f8996"); }
  return s; };
SIZE.net2Wall=[18,120,96];
// 텔레비전: st off 꺼짐, bad 끊김. icon으로 화면 그림을 바꿔요
ART.net2Tv=(w,d,h,o)=>{ const Y=d*.62, off=o.st==="off", bad=o.st==="bad"; let s=cube(w*.28,d*.12,0,w*.44,d*.76,5,MAT.steel)+cube(w*.46,Y-6,5,w*.08,5,h*.16,MAT.steel)+cube(0,Y-7,h*.14,w,7,h*.86,MAT.navy)+onF(w*.035,h*.18,w*.93,h*.78,Y,off?"#1a2333":bad?"#3b2433":"#1f5d8c");
  if(!off) s+=onF(w*.035,h*.7,w*.93,h*.26,Y,"rgba(255,255,255,.07)")+ico(bad?"x":o.icon||"play","F",w/2,Y,h*.57,h*.4,bad?"#ff8a78":"#fff",2.6); return s; };
SIZE.net2Tv=[130,40,92];
// 전자레인지: on이면 안이 환해요
ART.net2Oven=(w,d,h,o)=>{ let s=cube(0,0,0,w,d,h,MAT.white)+onF(w*.06,h*.14,w*.6,h*.72,d,o.on?"#f6d77a":"#2b3a52")+onF(w*.72,h*.12,w*.22,h*.76,d,"#cbd5e1");
  for(let i=0;i<3;i++) s+=onF(w*.76,h*(.62-i*.19),w*.14,h*.11,d,i?"#8a99ad":o.on?"#55a66d":"#35445f"); if(o.on) s+=onF(w*.1,h*.48,w*.52,h*.07,d,"rgba(255,255,255,.55)"); return s+onT(w*.08,d*.1,w*.84,d*.8,h,"rgba(10,18,34,.05)"); };
SIZE.net2Oven=[96,64,58];

const WIFI=(()=>{
  // 직선 무선 길: 두 부품 가운데를 바로 이어요(점선)
  const air=(a,b,o={})=>{ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, L=Math.hypot(bx-ax,by-ay)||1, ka=(o.ka??Math.max(a.w,a.d)/2+8)/L, kb=(o.kb??Math.max(b.w,b.d)/2+8)/L; return {p:[[ax+(bx-ax)*ka,ay+(by-ay)*ka,o.z??2],[bx-(bx-ax)*kb,by-(by-ay)*kb,o.z??2]],tone:o.tone??"",...(o.flow?{flow:o.flow}:{})}; };
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const NB=[["옆집",1],["윗집",6],["아랫집",6],["건너편",11]], ov=(a,b)=>Math.max(0,1-Math.abs(a-b)*5/20);
  const look=c=>NB.map(([n,k])=>({n,k,v:k===c?"same":ov(c,k)>0?"half":"free"}));
  const BAND=[["2.4GHz",2.4,40,"칸이 좁고 이웃이 많아 붐벼요. 대신 <b>멀리 가고</b> 벽도 잘 지나가요."],["5GHz",5,160,"같은 거리에서 세기가 약 4분의 1로 줄어요. 대신 <b>넓은 칸</b>을 써서 빨라요."],["6GHz",6,320,"가장 넓고 한산해요. 다만 Wi-Fi 6E나 7을 지원하는 기기만 쓸 수 있어요."]];
  const dbF=f=>20*Math.log10(f/2.4), reach=f=>Math.pow(10,-dbF(f)/30);
  const WALL=[["나무 문",4],["벽돌",8],["콘크리트",15]];
  const rssi=(d,n,k)=>20-(40+30*Math.log10(d))-n*WALL[k][1];
  const bars=v=>v>=-60?3:v>=-70?2:v>=-80?1:0, BAR=["끊겨요","약해요","쓸 만해요","좋아요"], BT=["bad","sun","ok","ok"], UI=["err","wait","web","web"];
  // 공기 나눠 쓰기: 귀 기울이고, 무작위로 기다리고, 부딪히면 기다림 범위를 두 배로
  const TX=300, SLOT=9, RATE=300;
  const share=memo(n=>{ const r=rng(11+n), cw=Array(n).fill(16), b=cw.map(c=>Math.floor(r()*c)); let t=0, ok=0, bad=0; const log=[];
    for(let e=0;e<20000;e++){ const m=Math.min(...b); t+=m*SLOT+TX; const go=[]; for(let i=0;i<n;i++){ b[i]-=m; if(b[i]===0) go.push(i); }
      if(go.length===1){ ok++; cw[go[0]]=16; } else { bad++; for(const i of go) cw[i]=Math.min(1024,cw[i]*2); } for(const i of go) b[i]=1+Math.floor(r()*cw[i]); if(log.length<60) log.push(go); }
    const eff=ok*TX/t; return {eff,col:bad/(ok+bad),each:eff*RATE/n,log}; });
  const FAST=400, SLOWS=[400,100,24,6];
  const speeds=S=>{ const R=[FAST,FAST,FAST,SLOWS[S.slow]]; if(S.fair) return R.map(v=>v/4); const t=1/R.reduce((a,v)=>a+1/v,0); return R.map(()=>t); };
  const SEC=[["열어 둠","bad","누구나 붙을 수 있고, 주고받는 내용을 옆에서 <b>그대로</b> 들을 수 있어요."],["WEP","bad","옛 방식이에요. 약점이 알려져서 금방 풀릴 수 있으니 <b>쓰면 안 돼요.</b>"],["WPA2","sun","지금도 널리 써요. 비밀번호가 짧고 흔하면 위험하니 <b>길게</b> 정해요."],["WPA3","ok","가장 새 방식이에요. 엿들은 것으로 비밀번호를 맞혀 보기 어렵게 만들었어요."]];
  // 공유기 자리: 집 12m × 10m, 방 넷. 1m = 38칸
  const ROOM=[["방 1",3,2.5,"laptop"],["거실",9,2.5,"tv"],["방 2",3,7.5,"phone"],["부엌",8,8.5,"phone"]], OVEN=[11.4,6.3];
  const SPOT=[["현관 신발장 안",11.4,0.6,6],["거실 가운데",6.8,4.3,0],["전자레인지 옆",9,6.4,0]];
  const px=(mx,my)=>[(mx-6)*38,(my-5)*38];
  const home=S=>{ const [,rx,ry,box]=SPOT[S.spot], dO=Math.hypot(rx-OVEN[0],ry-OVEN[1]), pen=S.oven?20*Math.max(0,1-dO/4):0;
    return ROOM.map(([n,x,y])=>{ const d=Math.max(1,Math.hypot(x-rx,y-ry)), w=((x<6)!==(rx<6))+((y<5)!==(ry<5)), v=20-(40+30*Math.log10(d))-w*10-box-pen; return {n,d,w,v,b:bars(v)}; }); };
  const weakest=S=>home(S).reduce((a,r)=>r.v<a.v?r:a);
  return {id:"wifi",title:"공기로 잇기",sub:"선 없이 공기로 주고받는 와이파이. 공기는 모두가 함께 쓰는 길이에요.",legend:EX,key:"와이파이 Wi-Fi 채널 2.4GHz 5GHz 6GHz dBm CSMA/CA WPA3 메시",
    init:()=>({step:0,ch:3,band:0,dist:8,walls:1,kind:1,n:4,ev:0,slow:3,fair:0,sec:0,spot:0,oven:0}), enter:S=>{ S.ev=0; }, changed:(S,k)=>{ if(k==="n") S.ev=0; },
    acts:{tick:S=>{ S.ev=(S.ev+1)%share(S.n).log.length; }},
    goals:[["전파로 잇는 와이파이",0],["채널이 겹치는 까닭",1],["2.4, 5, 6GHz 고르기",2],["거리와 벽이 줄이는 세기",3],["한 번에 한 기기만",4],["느린 기기 하나의 힘",5],["암호 방식 고르기",6],["공유기 놓을 자리",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전파","1초에 24억 번 떨려요",0]];
      if(s===1){ const l=look(S.ch); return [["내 채널",S.ch+"번",0],["같은 채널",l.filter(x=>x.v==="same").length+"집",1],["반쯤 겹침",l.filter(x=>x.v==="half").length+"집",1]]; }
      if(s===2){ const b=BAND[S.band]; return [["대역",b[0],0],["가장 넓은 칸",b[2]+"MHz",1],["닿는 거리",pct(reach(b[1])),1]]; }
      if(s===3){ const v=rssi(S.dist,S.walls,S.kind); return [["세기",Math.round(v)+"dBm",1],["상태",BAR[bars(v)],1]]; }
      if(s===4){ const a=share(S.n); return [["기기",S.n+"대",0],["보내기 성공한 시간",pct(a.eff),1],["한 대 몫",`약 ${Math.round(a.each)}Mbps`,1]]; }
      if(s===5){ const v=speeds(S); return [["가까운 노트북",num1(v[0])+"Mbps",1],["먼 휴대폰",num1(v[3])+"Mbps",1]]; }
      if(s===6) return [["방식",SEC[S.sec][0],0],["안전",["위험","위험","보통","좋음"][S.sec],1]];
      const w=weakest(S); return [["가장 약한 곳",w.n,1],["그곳 세기",Math.round(w.v)+"dBm",1]]; },
    steps:[
      {n:"전파",k:"개념",h:"선 대신 공기로 보내요",
       b:`<p>공유기는 선으로 들어온 데이터를 <b>전파</b>에 실어 방 안에 뿌려요. 노트북과 휴대폰은 안테나로 그 전파를 받아요. 이게 <b>와이파이</b>예요.</p><p>2.4GHz는 1초에 24억 번 떨리는 전파라는 뜻이에요.</p>`,
       r:`전파에 0과 1을 싣는 방법은 ‘신호와 통신’ 앱에서 다뤄요. 여기서는 집 안에서 그 전파를 어떻게 나눠 쓰는지 봐요.`,
       scene:()=>{ const m=part("hub","modem",-300,0,{w:90,d:80,h:34,icon:"globe"}), r=part("routerO","rt",-90,0,{sig:3}), a=part("laptop","lap",160,-140), t=part("net2Tv","tv",190,10), p=part("phone","ph",150,150); return {B:[m,r,a,t,p],L:[under(m,"모뎀 (바깥과 이어진 선)"),above(r,"공유기"),above(a,"노트북",{tone:"mute"}),under(t,"텔레비전"),under(p,"휴대폰")],W:[{...link(m,r),flow:go2(1.6)},air(r,a,{flow:go2(1.4,"acc")}),air(r,t,{flow:go2(1.4,"acc")}),air(r,p,{flow:go2(1.4,"acc")})]}; }},
      {n:"채널",k:"직접 해보기",h:"이웃과 겹치지 않는 칸 고르기",
       b:`<p>2.4GHz에는 1~13번 <b>채널</b>이 있어요. 채널 번호는 5MHz씩 떨어져 있는데 한 채널이 <b>20MHz</b>를 써서, 가까운 번호끼리 겹쳐요. 내 공유기 채널을 골라 보세요.</p>`,
       c:S=>{ const l=look(S.ch), h=l.filter(x=>x.v==="half").length, s=l.filter(x=>x.v==="same").length; return ctl(range("내 채널","ch",S.ch,1,13,1,S.ch+"번","1번","13번"))+`<p>${h?`${h}집과 <b>반쯤 겹쳐요.</b> 반쯤 겹친 전파는 알아들을 수 없는 잡음이라 차례도 못 나눠요.`:`같은 채널인 ${s}집과는 서로 알아듣고 <b>차례를 나눠</b> 써요. 반쯤 겹칠 때보다 나아요.`}</p>`; },
       r:`그래서 2.4GHz에서는 서로 안 겹치는 1, 6, 11번 가운데서 많이 골라요. 요즘 공유기는 주변을 살펴 스스로 고르기도 해요.`,
       scene:S=>{ const rows=[...NB.map(([n,k])=>[n+" "+k+"번",k,0]),["우리 집 "+S.ch+"번",S.ch,1]], l=look(S.ch), B=[], L=[], cx=k=>-180+(k-1)*30;
         rows.forEach(([t,k,me],i)=>{ const y=-200+i*100, v=me?"me":l[i].v, tn=me?"sun":v==="half"?"bad":v==="same"?"":"mute", f=part("pad","b"+i,cx(k),y,{w:120,d:62,h:6,m:me?"sun":v==="half"?"bad":v==="same"?"acc":"steel"}), r=part("routerO","r"+i,cx(k),y,{z:6,w:62,d:40,h:52,sig:me?3:1,st:v==="half"?"bad":"ok"}); B.push(f,r); L.push(me?lab("mine",cx(k)+70,y,6,t,"sun",0):above(r,t,{tone:tn})); });
         const ax=seq(13,i=>({id:"ax"+i,x:cx(i+1)-12,y:285,z:0,w:24,d:24,h:4,top:String(i+1),ts:13,tone:i+1===S.ch?"sun":""})); return {B:[...B,...ax],L}; }},
      {n:"세 대역",k:"직접 해보기",h:"2.4, 5, 6GHz는 무엇이 다를까요?",legend:"실내에서 거리의 세제곱만큼 약해진다고 보고 어림했어요.",
       b:`<p>전파는 떨림이 빠를수록 <b>멀리 못 가고</b> 벽에 더 막혀요. 대신 높은 대역일수록 비어 있는 폭이 넓어서 한 번에 넓은 칸을 쓸 수 있어요.</p>`,
       c:S=>{ const b=BAND[S.band]; return ctl(picks("대역","band",BAND.map(x=>x[0]),S.band))+`<p>${b[3]}</p>${S.band?`<p>2.4GHz보다 ${dbF(b[1]).toFixed(1)}dB 약해서, 같은 세기로 닿는 거리는 약 ${pct(reach(b[1]))}예요.</p>`:""}`; },
       r:`공유기 하나가 여러 대역을 함께 켜 둬요. 기기가 가까우면 5·6GHz로, 멀면 2.4GHz로 붙는 게 보통이에요.`,
       scene:S=>{ const b=BAND[S.band], L0=470*reach(b[1]), W0=30+b[2]*.42, r=part("routerO","rt",-290,0,{sig:3}), road=part("pad","road",-240+L0/2,0,{w:L0,d:W0,h:6,m:S.band?"acc":"pad"}), a=part("laptop","lap",-240+L0+40,0,{w:96,d:72,h:74}); return {B:[road,r,a],L:[above(r,"공유기 "+b[0]),lab("wd",-240+L0/2,-W0/2,6,`칸 넓이 ${b[2]}MHz`,"sun",-20),lab("rc",-240+L0/2,W0/2,6,`닿는 거리 ${pct(reach(b[1]))}`,"mute",22)],V:[[-240+470+100,0,0],[0,150,0],[0,-150,0]]}; }},
      {n:"거리와 벽",k:"직접 해보기",h:"멀어지고 벽을 지나면 약해져요",legend:"실내에서 거리의 세제곱만큼 약해진다고 보고, 벽마다 어림값을 뺐어요.",
       b:`<p>와이파이 세기는 <b>dBm</b>으로 재요. 0에서 멀수록 약해요.</p>`,
       c:S=>{ const v=rssi(S.dist,S.walls,S.kind), k=Math.pow(10,(-20-v)/10); return ctl(range("거리","dist",S.dist,3,30,1,S.dist+"m","3m","30m")+pickN("벽","walls",[0,1,2,3],S.walls,"개")+picks("벽 재료","kind",WALL.map(w=>w[0]),S.kind))+`<p><b>${Math.round(v)}dBm</b>, 1m 앞의 ${big(k)}분의 1이에요. ${["이 세기면 자주 끊겨요.","겨우 이어져서 느려요.","웹과 영상은 쓸 만해요.","넉넉해요."][bars(v)]}</p>`; },
       r:`dBm은 3이 줄면 세기가 절반이에요.`,
       scene:S=>{ const v=rssi(S.dist,S.walls,S.kind), b=bars(v), r=part("routerO","rt",-290,0,{sig:3}), lx=-110+S.dist*13, a=part("laptop","lap",lx,0,{w:96,d:72,h:74,ui:UI[b]}), x0=-290+42+14, x1=lx-48-14, W=seq(S.walls,i=>part("net2Wall","w"+i,x0+(x1-x0)*(i+1)/(S.walls+1),0,{kind:S.kind,w:14,d:150,h:110})); return {B:[r,...W,a],L:[above(r,"공유기"),above(a,`${S.dist}m · ${Math.round(v)}dBm`,{tone:BT[b]}),...(S.walls?[under(W[0],`${WALL[S.kind][0]} ${S.walls}개`)]:[])],W:[air(r,a,{tone:b?"":"cut",flow:b?go2(2.2-b*.4,"acc",b):null})],V:[[300,0,0]]}; }},
      {n:"차례 지키기",k:"직접 해보기",h:"공기는 하나라 한 번에 한 기기만 말해요",legend:SIM,
       b:`<p>먼저 <b>귀 기울여</b> 공기가 조용한지 보고, 무작위로 조금 기다렸다 보내요. 둘이 같은 때 보내면 부딪혀서 다시 보내요.</p>`,
       c:S=>{ const a=share(S.n), g=a.log[S.ev]; return ctl(range("함께 쓰는 기기","n",S.n,1,12,1,S.n+"대","1대","12대")+GAP+playBtn("tick","한 차례씩 보기",900))+`<p>${S.n===1?"혼자라 부딪힐 일이 없어요. ":g.length>1?`이번에는 ${g.length}대가 함께 보내서 <b>부딪혔어요.</b> `:""}2만 번 보내 보니 <b>${pct(a.col)}</b>가 부딪혔어요. 한 대 몫은 약 <b>${Math.round(a.each)}Mbps</b>예요.</p>`; },
       r:`이 규칙을 CSMA/CA라고 해요. 부딪힐 때마다 기다리는 범위를 두 배로 넓혀요.`,
       scene:S=>{ const a=share(S.n), g=a.log[S.ev], r=part("routerO","rt",0,0,{sig:3,st:g.length>1?"bad":"ok"}), D=seq(S.n,i=>{ const t=-Math.PI/2+i/S.n*2*Math.PI; return part("phone","d"+i,Math.round(Math.cos(t)*215),Math.round(Math.sin(t)*175),{st:g.includes(i)&&g.length>1?"bad":"ok",icon:g.includes(i)?"chat":"clock",c:g.includes(i)?"var(--acc)":"#8a99ad",delay:i*30}); });
         return {B:[r,...D],L:[above(r,g.length>1?"부딪혔어요!":"한 대만 말하는 중",{tone:g.length>1?"bad":"ok"})],W:D.map((d,i)=>air(d,r,{ka:24,kb:52,tone:g.includes(i)?(g.length>1?"bad":"acc"):"",flow:g.includes(i)?go2(.9,g.length>1?"bad":"green",1):null})),V:[[-240,-200,0],[240,200,0]]}; }},
      {n:"느린 하나",k:"직접 해보기",h:"멀리 있는 기기 하나가 모두를 늦춰요",legend:"한 번에 보내는 양이 같다고 보고 계산했어요.",
       b:`<p>가까운 노트북 셋은 400Mbps, 먼 휴대폰은 느리게 말해요. 모두 <b>한 번씩 차례</b>를 받으면 느린 기기가 공기를 오래 붙잡아요.</p>`,
       c:S=>{ const v=speeds(S); return ctl(picks("먼 휴대폰의 빠르기","slow",SLOWS.map(x=>x+"Mbps"),S.slow)+picks("나누는 법","fair",["차례를 똑같이","시간을 똑같이"],S.fair))+`<p>${S.slow===0?"모두 빠르면 넷이 똑같이 100Mbps씩 나눠요.":S.fair?`시간을 똑같이 나누면 노트북은 <b>${num1(v[0])}Mbps</b>를 지켜요. 느린 휴대폰만 느려요.`:`노트북도 <b>${num1(v[0])}Mbps</b>로 떨어졌어요. 휴대폰을 기다리느라 모두가 느려져요.`}</p>`; },
       r:`그래서 기기마다 쓰는 시간을 고르게 나누는 공유기도 있어요.`,
       scene:S=>{ const v=speeds(S), r=part("routerO","rt",-250,0,{sig:3}), pos=[[-40,-150],[-40,0],[-40,150],[250,30]], D=pos.map(([x,y],i)=>i<3?part("laptop","d"+i,x,y,{w:96,d:72,h:74}):part("phone","d3",x,y,{st:S.slow>1&&!S.fair?"ok":"ok",icon:"play"})), Bs=pos.map(([x,y],i)=>part("bar","v"+i,x+(i<3?95:70),y,{w:34,d:34,h:4+v[i]*1.6,m:i<3?"acc":"sun",grow:1})); return {B:[r,...D,...Bs],L:[above(r,"공유기"),...Bs.map((b,i)=>above(b,(i<3?"":"먼 휴대폰 ")+num1(v[i])+"Mbps",{tone:i<3?"":"sun"}))],W:D.map((d,i)=>air(r,d,{flow:go2(i<3?1.2:3,i<3?"acc":"sun",1)})),V:[[-40,-150,200]]}; }},
      {n:"잠그기",k:"직접 해보기",h:"공기는 옆집에도 닿아요",
       b:`<p>전파는 벽 너머 옆집까지 가요. 그래서 공유기는 주고받는 내용을 <b>암호화</b>해요. 어떤 방식을 고르느냐가 중요해요.</p>`,
       c:S=>ctl(picks("암호 방식","sec",SEC.map(x=>x[0]),S.sec))+`<p>${SEC[S.sec][2]}</p>`,
       r:`공유기 관리 화면의 처음 비밀번호도 꼭 바꾸고, 펌웨어는 최신으로 둬요. 좋은 비밀번호 만들기는 ‘보안’ 앱에서 다뤄요.`,
       scene:S=>{ const open=S.sec===0, r=part("routerO","rt",-250,-40,{sig:3}), a=part("laptop","lap",230,-40), f=part("frameO","fr",0,-40,{w:170,d:36,h:38,parts:[["받는 이","acc",1],[open?"사진 보내요":"x7#Qa9","sun",1.6]].map((p,i)=>i&&!open?[p[0],"navy",p[2]]:p)}), s=part("safe","lk",0,-150,{w:56,d:48,h:56,m:SEC[S.sec][1]==="ok"?"green":SEC[S.sec][1]==="sun"?"sun":"steel",icon:open?"x":"lock"}), nb=part("laptop","nb",0,170,{w:96,d:72,h:74,ui:S.sec>1?"lock":"web"}), see=["다 보여요","풀어서 봐요","알아볼 수 없어요","알아볼 수 없어요"][S.sec];
         return {B:[r,a,f,s,nb],L:[above(r,"공유기"),above(a,"내 노트북",{tone:"mute"}),above(s,SEC[S.sec][0],{tone:SEC[S.sec][1]}),under(nb,"옆집에서 엿들으면: "+see,{tone:S.sec>1?"ok":"bad"})],W:[{...link(r,f),tone:"",flow:go2(1.4,"acc",1)},{...link(f,a),tone:""},air(f,nb,{ka:30,kb:60,tone:"mute"})]}; }},
      {n:"놓을 자리",k:"직접 해보기",h:"공유기는 어디에 둘까요?",legend:"벽 하나에 10dB, 신발장에 6dB를 빼고 어림했어요.",
       b:`<p>12m × 10m 집이에요. 공유기 자리를 바꿔 보세요. 전자레인지도 <b>2.4GHz</b> 근처 전파를 내요.</p>`,
       c:S=>{ const w=weakest(S); return ctl(picks("공유기 자리","spot",SPOT.map(x=>x[0]),S.spot)+picks("전자레인지","oven",["꺼짐","돌아가는 중"],S.oven))+`<p>가장 약한 곳: <b>${w.n} ${Math.round(w.v)}dBm</b>. ${w.b>=2?(S.spot===1?"가운데 두니 집 전체가 쓸 만해요.":"아직 쓸 만하지만 먼 방은 아슬아슬해요."):S.oven&&S.spot===2?"돌아가는 전자레인지가 잡음을 내요.":"구석에 두면 먼 방까지 벽을 여럿 지나요."}</p>`; },
       r:`넓은 집은 공유기 여러 대를 이어 하나처럼 쓰는 메시 와이파이를 써요.`,
       scene:S=>{ const h=home(S), [,rx,ry]=SPOT[S.spot], [ax,ay]=px(rx,ry), pads=ROOM.map((_,i)=>{ const [cx,cy]=px(i%2?9:3,i>1?7.5:2.5); return part("pad","rm"+i,cx,cy,{w:216,d:178,h:8}); }), D=ROOM.map(([n,x,y,k],i)=>{ const [cx,cy]=px(x,y), b=h[i].b; return k==="tv"?part("net2Tv","d"+i,cx,cy,{z:8,st:b?"ok":"bad"}):k==="laptop"?part("laptop","d"+i,cx,cy,{z:8,w:96,d:72,h:74,ui:UI[b]}):part("phone","d"+i,cx,cy,{z:8,st:b?"ok":"bad",icon:b?"play":"x",c:b?"var(--acc)":"var(--bad)"}); }), [ox,oy]=px(...OVEN), ov=part("net2Oven","oven",ox,oy,{z:8,on:S.oven}), r=part("routerO","rt",ax,ay,{z:8,sig:3,st:S.oven&&Math.hypot(rx-OVEN[0],ry-OVEN[1])<4?"bad":"ok"});
         return {B:[...pads,...D,ov,r],L:[...D.map((d,i)=>above(d,`${ROOM[i][0]} ${BAR[h[i].b]}`,{tone:BT[h[i].b]})),under(r,"공유기",{tone:"sun"})],W:D.map((d,i)=>air(r,d,{z:10,tone:h[i].b?"":"cut",flow:h[i].b?go2(2.2-h[i].b*.4,"acc",1):null}))}; }}
    ]};
})();

const LAN=(()=>{
  const air=(a,b,o={})=>{ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, L=Math.hypot(bx-ax,by-ay)||1, ka=(o.ka??Math.max(a.w,a.d)/2+8)/L, kb=(o.kb??Math.max(b.w,b.d)/2+8)/L; return {p:[[ax+(bx-ax)*ka,ay+(by-ay)*ka,o.z??2],[bx-(bx-ax)*kb,by-(by-ay)*kb,o.z??2]],tone:o.tone??"",...(o.flow?{flow:o.flow}:{})}; };
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const N=["A","B","C","D"], HX=["0A","0B","0C","0D"], NAME=["노트북","컴퓨터","노트북","텔레비전"], POS=[[-270,-125],[-270,125],[270,-125],[270,125]];
  const dev=(i,o={},at=POS[i])=>{ const [x,y]=at, k=["laptop","monitor","laptop","net2Tv"][i]; return part(k,"dv"+i,x,y,k==="laptop"?{w:96,d:72,h:74,...o}:k==="monitor"?{w:112,d:52,h:94,...o}:{w:120,d:38,h:86,...o}); };
  const sw=(o={})=>part("switchO","sw",0,-40,{n:4,w:170,d:56,h:34,...o});
  const hex=v=>v.toString(16).toUpperCase().padStart(2,"0");
  const KIND=[["노트북","laptop","1A"],["휴대폰","phone","2B"],["텔레비전","net2Tv","3C"]];
  const macOf=S=>{ if(!S.rand) return ["00","00","5E","00","53",KIND[S.dv][2]]; const r=rng(41+S.dv*7); return seq(6,i=>hex(i?Math.floor(r()*256):(Math.floor(r()*64)<<2)|2)); };
  const ARP=[["물어보기","A가 192.168.0.20에게 보내려 해요. 그런데 스위치는 IP가 아니라 <b>MAC</b>을 보고 보내요. A는 그 MAC을 몰라요."],["대답 듣기","A가 모두에게 외쳐요. “192.168.0.20 누구예요?” 받는 MAC은 FF:FF:FF:FF:FF:FF예요."],["보내기","B만 대답해요. “저예요. 제 MAC은 …:0B예요.” 대답은 A에게만 가요."],["한 번 더 보내기","A는 대답을 표에 적고, 데이터를 B의 MAC으로 보내요."],["처음부터","다음부터는 표를 보고 <b>묻지 않고</b> 바로 보내요."]];
  const ring={0:[1,2],1:[0,2],2:[0,1]};
  const storm=memo((stp,T)=>{ let fr=[], shouts=0, got=[0,0,0], last=[]; for(let t=0;t<=T;t++){ if(t%3===0){ fr.push([0,-1]); shouts++; } const nx=[]; last=[]; for(const [s,from] of fr){ if(from!==-1) got[s]++, last.push(s); for(const n of ring[s]) if(n!==from&&!(stp&&s+n===3)) nx.push([n,s]); } fr=nx; } return {fr,shouts,got,last}; });
  const EFF=1460/1538, CAB=[["Cat5",100],["Cat5e",1000],["Cat6a",10000]], PORT=[1000,10000], PLAN=500;
  const mbps=v=>v>=1000?v/1000+"Gbps":v+"Mbps", span=s=>s<60?s.toFixed(1)+"초":`${Math.floor(s/60)}분 ${Math.round(s%60)}초`;
  const pathOf=S=>{ const c=CAB[S.cab][1], p=PORT[S.port], lim=[["랜선 "+CAB[S.cab][0],c],["구멍",p],...(S.src?[["요금제",PLAN]]:[])], low=Math.min(...lim.map(x=>x[1])); return {lim,low,sec:5e9*8/(low*1e6*EFF)}; };
  return {id:"lan",title:"한 건물 안에서",sub:"집 안의 기기들은 공유기 속 스위치를 거쳐 서로 주고받아요.",legend:EX,key:"LAN 이더넷 MAC 스위치 브로드캐스트 ARP 허브 STP 랜선",
    init:()=>({step:0,dv:1,rand:0,from:0,to:1,tbl:[-1,-1,-1,-1],last:null,cnt:40,vl:0,arp:0,hubk:0,two:0,stp:0,lt:0,src:1,cab:1,port:0}),
    enter:S=>{ S.tbl=[-1,-1,-1,-1]; S.last=null; S.arp=0; S.lt=0; }, changed:(S,k)=>{ if(k==="stp") S.lt=0; },
    acts:{send:S=>{ if(S.from===S.to) return; S.tbl[S.from]=S.from; S.last={f:S.from,t:S.to,fl:S.tbl[S.to]<0}; }, clear:S=>{ S.tbl=[-1,-1,-1,-1]; S.last=null; }, arp:S=>{ S.arp=(S.arp+1)%5; }, loop:S=>{ S.lt++; if(S.lt>=30) return false; }, again:S=>{ S.lt=0; }},
    goals:[["기기마다 붙은 MAC 주소",0],["스위치가 주소표를 배우는 법",1],["모두에게 외치기",2],["IP로 MAC 묻기(ARP)",3],["허브와 스위치의 차이",4],["고리가 생기면",5],["가장 느린 곳이 정하는 속도",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["MAC 주소",macOf(S).join(":"),1],["만들 수 있는 수",`약 ${big(2**48)}개`,0]];
      if(s===1) return [["주소표",S.tbl.filter(v=>v>=0).length+"줄",1],["이번 전달",!S.last?"–":S.last.fl?"모든 구멍":"한 구멍",1]];
      if(s===2){ const g=S.vl?S.cnt/4:S.cnt; return [["기기",S.cnt+"대",0],["한 기기가 듣는 외침",`초당 ${g-1}번`,1]]; }
      if(s===3) return [["A의 ARP 표",S.arp>=3?"1줄":"비어 있음",1],["물어본 횟수",S.arp?"1번":"0번",0]];
      if(s===4) return [["오가는 양",(S.hubk?100*(S.two+1):100)+"Mbps",1],["부딪힘",!S.hubk&&S.two?"있어요":"없어요",1]];
      if(s===5){ const t=storm(S.stp,S.lt); return [["외친 횟수",t.shouts+"번",0],["H2가 받은 횟수",t.got[1]+"번",1],["돌고 있는 복사본",t.fr.length+"개",1]]; }
      const p=pathOf(S); return [["가장 느린 곳",mbps(p.low),1],["5GB 받는 시간",span(p.sec),1]]; },
    steps:[
      {n:"MAC",k:"직접 해보기",h:"기기마다 붙은 번호",legend:"MAC 주소는 문서용으로 정해 둔 예시 번호를 썼어요.",
       b:`<p>랜이나 와이파이에 붙는 기기는 모두 <b>MAC 주소</b>가 있어요. 공장에서 붙여 나오는 이름표 같아요. 16진수 두 자리씩 여섯 칸, 모두 48비트예요.</p>`,
       c:S=>{ const m=macOf(S); return ctl(picks("기기","dv",KIND.map(k=>k[0]),S.dv)+picks("어떤 번호?","rand",["공장 번호","무작위 번호"],S.rand))+`<p>${S.rand?`첫 칸 ${m[0]}의 끝에서 두 번째 비트가 1이면 <b>스스로 정한 번호</b>라는 뜻이에요.`:`앞 세 칸은 <b>만든 곳 번호</b>, 뒤 세 칸은 그곳이 매긴 번호예요.`}</p>`; },
       r:`휴대폰은 와이파이마다 무작위 번호를 써서, 여러 곳에서 같은 기기로 알아보기 어렵게 해요.`,
       scene:S=>{ const m=macOf(S), k=KIND[S.dv], d=part(k[1],"me",-230,0,k[1]==="laptop"?{w:96,d:72,h:74}:k[1]==="phone"?{w:56,d:30,h:104,icon:"chat"}:{}), f=part("frameO","mac",110,0,{w:300,d:44,h:48,fs:17,parts:m.map((b,i)=>[b,S.rand?(i?"steel":"sun"):i<3?"acc":"violet"])}); return {B:[d,f],L:[under(d,k[0]),lab("a1",35,-22,48,S.rand?"끝에서 두 번째 비트 = 1":"만든 곳 번호",S.rand?"sun":"",-24),lab("a2",185,22,0,S.rand?"무작위로 고른 칸":"그곳이 매긴 번호","mute",34)],W:[air(d,f,{tone:"mute"})]}; }},
      {n:"배우는 스위치",k:"직접 해보기",h:"스위치는 보내면서 배워요",
       b:`<p><b>스위치</b>는 들어온 편지의 보낸 이 MAC과 구멍 번호를 <b>주소표</b>에 적어요. 받는 이가 표에 있으면 그 구멍으로만 보내요.</p>`,
       c:S=>ctl(picks("보내는 기기","from",N,S.from)+picks("받는 기기","to",N,S.to)+act("send","보내기"))+`<p>${S.from===S.to?"자기 자신에게는 보낼 수 없어요. 받는 기기를 바꿔요.":!S.last?"보낼 기기와 받을 기기를 고르고 눌러 보세요.":S.last.fl?`${N[S.last.f]}의 자리를 배웠어요. ${N[S.last.t]}의 자리는 몰라서 <b>모든 구멍</b>으로 내보냈어요.`:`표에 ${N[S.last.t]}가 있어서 <b>${S.last.t+1}번 구멍으로만</b> 보냈어요.`}</p>`,
       r:`표는 한동안 편지가 없으면 지워요. 기기를 옮겨 꽂아도 금방 다시 배워요.`,
       scene:S=>{ const L0=S.last, on=L0?[L0.f,...(L0.fl?[0,1,2,3].filter(i=>i!==L0.f):[L0.t])]:[], s=sw({on}), D=N.map((_,i)=>dev(i)), T=S.tbl.map((v,i)=>v<0?null:{id:"tb"+i,x:-112+(i%2)*114,y:40+Math.floor(i/2)*62,z:0,w:104,d:46,h:8,top:`${HX[i]} → ${v+1}번`,ts:15,tone:L0&&L0.f===i?"sun":""}).filter(Boolean);
         const W=D.map((d,i)=>{ const inn=L0&&L0.f===i, out=L0&&i!==L0.f&&(L0.fl||L0.t===i); return inn?{...link(d,s),flow:go2(1.2,"green",1)}:{...link(s,d),flow:out?go2(1.2,L0.fl?"sun":"acc",1):null}; });
         return {B:[s,...D,...(T.length?T:[{id:"tb0",x:-60,y:40,z:0,w:120,d:46,h:6,top:"표가 비었어요",ts:14,tone:"ghost"}])],L:[above(s,"스위치",{tone:"mute"}),...D.map((d,i)=>under(d,`${N[i]} …:${HX[i]}`,{tone:L0&&L0.t===i?"sun":"mute"})),lab("tt",0,125,0,"주소표","mute",40)],W,V:[[0,160,0]]}; }},
      {n:"외치기",k:"직접 해보기",h:"모두에게 한꺼번에",
       b:`<p>받는 이를 <b>FF:FF:FF:FF:FF:FF</b>로 적으면 ‘모두에게’라는 뜻이에요. 스위치는 이걸 모든 구멍으로 내보내요. 이게 <b>브로드캐스트</b>예요.</p>`,
       c:S=>{ const g=S.vl?S.cnt/4:S.cnt; return ctl(range("한 망의 기기","cnt",S.cnt,8,240,8,S.cnt+"대","8대","240대")+picks("망 나누기","vl",["한 덩어리","넷으로 나눔"],S.vl))+`<p>기기마다 1초에 한 번 외친다면, 한 기기는 1초에 <b>${g-1}번</b> 듣고 대부분 버려요. ${S.vl?"나누면 외침이 같은 칸 안에서만 퍼져요.":S.cnt>100?"기기가 많으면 듣기만 해도 바빠요.":""}</p>`; },
       r:`큰 건물은 스위치 안에서 망을 여러 칸으로 나눠요. 이걸 VLAN이라고 해요.`,
       scene:S=>{ const s=part("switchO","sw",0,0,{n:8,w:170,d:56,h:34}), G=["acc","sun","violet","green"], D=seq(8,i=>{ const t=-Math.PI/2+i/8*2*Math.PI, x=Math.round(Math.cos(t)*240), y=Math.round(Math.sin(t)*180); return [part("pad","pd"+i,x,y,{w:100,d:84,h:5,m:S.vl?G[Math.floor(i/2)]:"pad"}),part("laptop","dv"+i,x,y,{z:5,w:78,d:58,h:60})]; }), hear=i=>i&&(!S.vl||i<2);
         return {B:[s,...D.flat()],L:[above(s,`${S.cnt}대 중 ${(S.vl?S.cnt/4:S.cnt)-1}대가 들어요`,{tone:"sun"}),above(D[0][1],"외치는 기기",{tone:"mute"})],W:D.map(([,d],i)=>i?{...air(s,d,{tone:"road",ka:60,kb:50}),flow:hear(i)?go2(1.3,"sun",1):null}:{...air(d,s,{tone:"road",ka:50,kb:60}),flow:go2(1.3,"green",1)})}; }},
      {n:"ARP",k:"직접 해보기",h:"IP 주소로 MAC 묻기",
       b:`<p>프로그램은 <b>IP 주소</b>로 보내라고 해요. 하지만 집 안 스위치는 MAC으로만 길을 찾아요. 그래서 둘을 이어 주는 물음이 필요해요.</p>`,
       c:S=>ctl(act("arp",ARP[S.arp][0]))+`<p>${ARP[S.arp][1]}</p>`,
       r:`이 물음이 ARP예요. 표는 몇 분 뒤 지워져서 다시 물어요. 가짜 대답을 걸러 내는 스위치도 있어요.`,
       scene:S=>{ const k=S.arp, A=dev(0,{},[-300,0]), s=part("switchO","sw",-50,0,{n:4,w:150,d:56,h:34}), R=[1,2,3].map(i=>dev(i,{},[230,(i-2)*150])), IP=[".20",".30",".40"], tile={id:"arpT",x:-400,y:110,z:0,w:210,d:46,h:8,top:k>=3?"A의 표: .20 → …:0B":"A의 표: 비었어요",ts:15,tone:k>=3?(k===3?"sun":""):"ghost"};
         const toR=i=>{ const on=k===1||((k===3||k===4)&&i===0), back=k===2&&i===0; return back?{...link(R[i],s),flow:go2(1.2,"green",1)}:{...link(s,R[i]),flow:on?go2(1.2,k===1?"sun":"acc",1):null}; };
         return {B:[A,s,...R,tile],L:[above(A,"A 192.168.0.10",{tone:"mute"}),...R.map((r,i)=>under(r,`${N[i+1]} 192.168.0${IP[i]}`,{tone:i===0&&k>=2?"sun":"mute"})),...(k===1?[above(s,"192.168.0.20 누구예요?",{tone:"sun"})]:k===2?[above(R[0],"저예요!",{tone:"ok"})]:[])],W:[{...link(A,s),flow:k===2?{...go2(1.2,"green",1),rev:1}:k===1||k>=3?go2(1.2,k===1?"sun":"acc",1):null},...R.map((_,i)=>toR(i))],V:[[-380,200,0]]}; }},
      {n:"부딪힘",k:"직접 해보기",h:"허브와 스위치는 무엇이 다를까요?",
       b:`<p>옛날 <b>허브</b>는 받은 신호를 모든 구멍에 그대로 흘렸어요. 선 하나를 모두가 나눠 쓴 셈이라, 둘이 같이 보내면 부딪혔어요.</p>`,
       c:S=>ctl(picks("가운데 장치","hubk",["허브 (옛날)","스위치"],S.hubk)+picks("보내기","two",["A→B만","A→B와 C→D"],S.two))+`<p>${S.hubk?(S.two?"스위치는 구멍마다 따로라서 두 쌍이 <b>동시에</b> 100Mbps씩 오가요.":"스위치는 B에게만 보내요. C와 D의 선은 조용해요."):S.two?"두 신호가 <b>부딪혔어요.</b> 둘 다 멈췄다가 차례로 다시 보내야 해요.":"허브는 B에게 갈 신호를 C와 D에게까지 흘려요."}</p>`,
       r:`요즘 랜은 스위치라서 부딪힘이 거의 없어요. 보내기와 받기도 동시에 해요. 부딪힘 걱정은 이제 주로 와이파이 몫이에요.`,
       scene:S=>{ const c=!S.hubk, s=c?part("hub","sw",0,-40,{w:150,d:70,h:34,n:4,m:"steel"}):sw(), D=N.map((_,i)=>dev(i)), bad=c&&S.two, src=S.two?[0,2]:[0], tgt=i=>c?!src.includes(i)||S.two:S.two?i===1||i===3:i===1;
         const W=D.map((d,i)=>src.includes(i)?{...link(d,s),tone:bad?"bad":"road",flow:go2(1.2,bad?"bad":"green",1)}:{...link(s,d),tone:bad?"bad":"road",flow:tgt(i)?go2(1.2,bad?"bad":c?"sun":"acc",1):null});
         return {B:[s,...D],L:[above(s,c?"허브":"스위치",{tone:bad?"bad":"mute"}),...D.map((d,i)=>under(d,N[i],{tone:"mute"})),...(bad?[lab("bang",0,90,0,"부딪혔어요!","bad",0)]:[])],W}; }},
      {n:"고리",k:"직접 해보기",h:"선을 하나 더 이었더니 망이 멈췄어요",legend:SIM,
       b:`<p>스위치 셋을 고리로 이었어요. 외침은 들어온 곳만 빼고 모두 내보내니, 고리를 따라 <b>끝없이</b> 돌아요. 이더넷 편지에는 수명이 없거든요.</p>`,
       c:S=>{ const t=storm(S.stp,S.lt); return ctl(playBtn("loop","흘려 보기",450)+act("again","처음부터",1)+GAP+picks("고리 막기","stp",["끔","켬"],S.stp))+`<p>${S.stp?"선 하나를 <b>쉬게</b> 해서 고리를 끊었어요. 외침은 한 번씩만 닿고 사라져요.":`외칠 때마다 복사본 2개가 영원히 돌아요. H2는 외침 ${t.shouts}번을 <b>${t.got[1]}번</b> 받았어요.`}</p>`; },
       r:`고리를 찾아 선 하나를 쉬게 하는 규칙이 STP예요. 다른 선이 끊기면 쉬던 선이 다시 일해요.`,
       scene:S=>{ const t=storm(S.stp,S.lt), at=[[-150,0],[110,-140],[110,140]], X=at.map(([x,y],i)=>part("switchO","s"+i,x,y,{n:4,w:130,d:50,h:30,st:t.fr.length>5?"bad":"ok"})), H=[[-150,-170],[330,-140],[330,140]].map(([x,y],i)=>part("laptop","h"+i,x,y,{w:86,d:64,h:66,ui:t.fr.length>7&&i?"wait":"web"})), busy=(a,b)=>t.fr.some(([n,s])=>(n===a&&s===b)||(n===b&&s===a)), seg=(a,b,o={})=>{ const cut=S.stp&&a+b===3, on=busy(a,b); return {...link(X[a],X[b],o),tone:cut?"cut":"road",flow:on&&!cut?{n:Math.min(6,1+Math.floor(t.fr.length/2)),dur:1.2,tone:S.stp?"sun":"bad"}:null}; };
         return {B:[...X,...H],L:[...X.map((x,i)=>above(x,"스위치 "+(i+1),{tone:"mute"})),...H.map((h,i)=>(i?under:above)(h,"H"+(i+1)+(i===0?" (외치는 기기)":""),{tone:t.last.includes(i)?"sun":"mute"})),...(S.stp?[lab("rest",110,0,0,"쉬는 선","bad",0)]:[])],W:[seg(0,1),seg(0,2),seg(1,2),{...link(H[0],X[0]),flow:S.lt%3===0?go2(1,"green",1):null},...[1,2].map(i=>({...link(X[i],H[i]),flow:t.last.includes(i)?go2(1,S.stp?"sun":"bad",1):null}))]}; }},
      {n:"선의 속도",k:"직접 해보기",h:"가장 느린 곳이 빠르기를 정해요",legend:"머리말 몫(약 5%)을 빼고 계산했어요.",
       b:`<p>랜선과 기기 구멍에도 빠르기가 있어요. 길에서 <b>가장 느린 곳</b>이 전체를 정해요. 요금제는 500Mbps예요.</p>`,
       c:S=>{ const p=pathOf(S); return ctl(picks("받는 곳","src",["집 안 컴퓨터","인터넷"],S.src)+picks("랜선","cab",CAB.map(c=>c[0]),S.cab)+picks("구멍","port",PORT.map(mbps),S.port))+`<p>5GB 받는 데 <b>${span(p.sec)}</b> 걸려요. ${p.lim.filter(x=>x[1]===p.low).map(x=>x[0]).join(", ")}에서 막혀요.</p>`; },
       scene:S=>{ const p=pathOf(S), me=part("laptop","me",-290,0,{w:96,d:72,h:74}), r=part("routerO","rt",-30,0,{sig:2}), to=S.src?part("globe","to",250,0):part("monitor","to",250,0,{w:112,d:52,h:94}), tn=v=>v===p.low?"bad":"mute";
         return {B:[me,r,to],L:[above(me,"내 컴퓨터",{tone:"mute"}),above(r,"구멍 "+mbps(PORT[S.port]),{tone:tn(PORT[S.port])}),lab("c1",-160,0,2,"랜선 "+mbps(CAB[S.cab][1]),tn(CAB[S.cab][1]),30),lab("c2",125,0,2,S.src?"요금제 "+mbps(PLAN):"랜선 "+mbps(CAB[S.cab][1]),tn(S.src?PLAN:CAB[S.cab][1]),30),above(to,S.src?"인터넷":"집 안 컴퓨터",{tone:"mute"})],W:[{...link(me,r),flow:{...go2(Math.max(.6,3.2-Math.log10(p.low)*.7),"acc",2),rev:1}},{...link(r,to),flow:{...go2(Math.max(.6,3.2-Math.log10(p.low)*.7),"acc",2),rev:1}}]}; }}
    ]};
})();

const IPADDR=(()=>{
  const air=(a,b,o={})=>{ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, L=Math.hypot(bx-ax,by-ay)||1, ka=(o.ka??Math.max(a.w,a.d)/2+8)/L, kb=(o.kb??Math.max(b.w,b.d)/2+8)/L; return {p:[[ax+(bx-ax)*ka,ay+(by-ay)*ka,o.z??2],[bx-(bx-ax)*kb,by-(by-ay)*kb,o.z??2]],tone:o.tone??"",...(o.flow?{flow:o.flow}:{})}; };
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const ME=[192,168,0,23], toN=a=>a.reduce((v,x)=>v*256+x,0), toIP=n=>[24,16,8,0].map(s=>Math.floor(n/2**s)%256).join(".");
  const mask=p=>toIP(2**32-2**(32-p)), netOf=(a,p)=>toIP(Math.floor(toN(a)/2**(32-p))*2**(32-p));
  const OTH=[[192,168,0,77],[192,168,1,5],[203,0,113,9]];
  const DH=[["찾기","새 휴대폰이 와이파이에 붙었어요. 아직 주소가 없어요."],["제안 받기","<b>찾기</b>: “주소 나눠 주는 곳 있나요?” 주소가 없으니 모두에게 외쳐요."],["부탁하기","<b>제안</b>: “192.168.0.23 어때요? 24시간 빌려줄게요.”"],["확인 받기","<b>부탁</b>: “그 주소 쓸게요.” 이것도 모두에게 외쳐서, 다른 서버의 제안은 거절해요."],["처음부터","<b>확인</b>: “좋아요.” 게이트웨이 주소와 이름을 물을 곳도 함께 알려 줘요."]];
  const SP=[["127.0.0.1","나 자신","밖으로 나가지 않고 <b>내 컴퓨터 안에서</b> 돌아와요. 프로그램을 시험할 때 써요.",0],["192.168.0.77","사설 주소","집이나 회사 <b>안에서만</b> 써요. 인터넷에서는 이 주소로 찾아올 수 없어요.",0],["10.0.0.5","사설 주소","10으로 시작하는 칸은 약 1,678만 개라 기기가 많은 큰 곳에서 써요.",0],["169.254.12.7","스스로 붙인 주소","DHCP에서 주소를 <b>못 받았을 때</b> 기기가 스스로 붙여요. 이게 보이면 인터넷이 안 돼요.",0],["255.255.255.255","모두에게","이 망의 <b>모든 기기</b>에게 외치는 주소예요.",0],["203.0.113.9","공인 주소","인터넷 <b>어디서나</b> 찾아올 수 있는 주소 자리예요. 이 숫자는 문서용 예시예요.",1]];
  const sci=v=>{ const e=Math.floor(Math.log10(v)), m=v/10**e; return `${m.toFixed(1)}×10<sup>${e}</sup>`; };
  const V6=["2001:0db8:0000:0000:0000:ff00:0042:8329","2001:0db8:0000:0001:0000:0000:0000:0001","2001:0db8:0aa0:0000:0000:0000:0000:0000"];
  const short=(a,r)=>{ let g=a.split(":"); if(r>=1) g=g.map(x=>x.replace(/^0+(?=.)/,"")); let run=[-1,0]; if(r>=2){ for(let i=0;i<8;){ if(g[i]==="0"){ let j=i; while(j<8&&g[j]==="0") j++; if(j-i>run[1]) run=[i,j-i]; i=j; } else i++; } } const cut=run[1]>=2?run:[-1,0]; return {g,cut,txt:cut[0]<0?g.join(":"):(g.slice(0,cut[0]).join(":")+"::"+g.slice(cut[0]+cut[1]).join(":"))}; };
  const POP=8e9;
  return {id:"ipaddr",title:"주소 읽기",sub:"192.168.0.23 같은 숫자에는 동네와 집이 함께 적혀 있어요.",legend:EX,key:"IP 주소 IPv4 IPv6 비트 서브넷 마스크 게이트웨이 DHCP 사설 주소 루프백",
    init:()=>({step:0,oc:3,o0:192,o1:168,o2:0,o3:23,pre:24,oth:1,dh:0,sp:0,per:3,v6:0,v:0,rule:0}), enter:S=>{ S.dh=0; },
    acts:{dh:S=>{ S.dh=(S.dh+1)%5; }},
    goals:[["주소의 두 부분",0],["비트로 보는 주소",1],["같은 동네인지 가리기",2],["주소를 빌리는 네 걸음",3],["쓰임새가 정해진 주소",4],["모자란 주소와 IPv6",5],["IPv6 줄여 쓰기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["동네","192.168.0",0],["집","23",1]];
      if(s===1) return [["주소",[S.o0,S.o1,S.o2,S.o3].join("."),1],["모두 몇 개?",`약 ${big(2**32)}개`,0]];
      if(s===2){ const o=OTH[S.oth], same=netOf(ME,S.pre)===netOf(o,S.pre); return [["마스크",mask(S.pre),1],["한 동네 기기 수",num(2**(32-S.pre)-2)+"대",1],["판단",same?"같은 동네":"바깥",1]]; }
      if(s===3) return [["내 주소",S.dh>=4?"192.168.0.23":"아직 없어요",1],["빌린 기간",S.dh>=2?"24시간":"–",0]];
      if(s===4) return [["종류",SP[S.sp][1],1],["인터넷에서 찾아오기",SP[S.sp][3]?"돼요":"안 돼요",1]];
      if(s===5) return S.v6?[["IPv6 주소",`약 3.4×10³⁸개`,1]]:[["필요한 주소",`약 ${big(POP*S.per)}개`,1],["있는 주소",`약 ${big(2**32)}개`,0]];
      const r=short(V6[S.v],S.rule); return [["글자 수",r.txt.length+"자",1],["처음",V6[S.v].length+"자",0]]; },
    steps:[
      {n:"두 부분",k:"개념",h:"주소에는 동네와 집이 있어요",
       b:`<p>IP 주소는 0~255 숫자 넷을 점으로 이은 거예요. 예를 들면 <b>192.168.0.23</b>이에요.</p><p>앞쪽은 <b>어느 망</b>(동네)인지, 뒤쪽은 그 안의 <b>어느 기기</b>(집)인지 알려 줘요.</p>`,
       r:`MAC은 기기에 붙은 이름표라 그대로고, IP 주소는 붙은 망에 따라 바뀌어요. 이사하면 주소가 바뀌는 것과 같아요.`,
       scene:()=>{ const f=part("frameO","ip",0,-150,{w:300,d:44,h:48,fs:19,parts:[["192","acc"],["168","acc"],["0","acc"],["23","sun"]]}), pd=part("pad","town",0,90,{w:470,d:170,h:6}), H=[21,22,23].map((n,i)=>part("houseO","h"+n,-150+i*150,90,{z:6,m:n===23?"sun":"bad"})); return {B:[f,pd,...H],L:[lab("a1",-38,-172,48,"동네 192.168.0","",-24),lab("a2",113,-128,0,"집 23","sun",34),...H.map((h,i)=>under(h,"."+(21+i),{tone:i===2?"sun":"mute"}))],W:[{p:[[110,-124,2],[150,40,2]],tone:"sun",arrow:1}]}; }},
      {n:"비트로",k:"직접 해보기",h:"컴퓨터는 0과 1로 읽어요",
       b:`<p>컴퓨터는 주소를 <b>0과 1 서른두 개</b>로 봐요. 한 칸은 8비트라서 0~255를 담아요. 값을 바꾸며 켜지는 비트를 보세요.</p>`,
       c:S=>{ const k="o"+S.oc, v=S[k], t=[128,64,32,16,8,4,2,1].filter(b=>v&b); return ctl(picks("고칠 칸","oc",["첫째","둘째","셋째","넷째"],S.oc)+range("값","o"+S.oc,v,0,255,1,String(v),"0","255"))+`<p>${v} = ${t.length?t.join(" + "):"0"}${t.length>1?"":""}. 켜진 비트의 자릿값을 더하면 돼요.</p>`; },
       r:`2의 32제곱, 약 43억 개가 IPv4 주소의 전부예요.`,
       scene:S=>{ const v=[S.o0,S.o1,S.o2,S.o3], B=[], L=[]; v.forEach((n,r)=>{ for(let b=0;b<8;b++){ const on=n&(128>>b); B.push({id:`bt${r}_${b}`,x:-170+b*46,y:-150+r*82,z:0,w:40,d:40,h:on?26:6,top:on?"1":"0",ts:16,tone:on?(r===S.oc?"sun":"acc"):"",grow:1}); } L.push(lab("dv"+r,-215,-130+r*82,0,String(n),r===S.oc?"sun":"mute",0)); }); seq(8,b=>B.push({id:"pv"+b,x:-170+b*46,y:-230,z:0,w:40,d:30,h:3,top:String(128>>b),ts:13,tone:"thin"})); return {B,L}; }},
      {n:"우리 동네",k:"직접 해보기",h:"받는 이가 같은 동네일까요?",
       b:`<p><b>/24</b>는 앞의 24비트가 동네 이름이라는 뜻이에요. 같은 뜻을 <b>서브넷 마스크</b> 255.255.255.0으로도 적어요.</p>`,
       c:S=>{ const o=OTH[S.oth], a=netOf(ME,S.pre), b=netOf(o,S.pre), same=a===b; return ctl(range("동네 이름 길이","pre",S.pre,16,28,1,"/"+S.pre,"/16","/28")+picks("받는 기기","oth",OTH.map(x=>x.join(".")),S.oth))+`<p>동네: 나 ${a}, 상대 ${b}. ${same?"<b>같은 동네</b>라 바로 보내요.":"<b>다른 동네</b>라 공유기에게 맡겨요."}</p>`; },
       r:`맨 앞과 맨 끝 주소는 동네 이름과 ‘모두에게’ 주소라 기기에 주지 않아요.`,
       scene:S=>{ const o=OTH[S.oth], same=netOf(ME,S.pre)===netOf(o,S.pre), L1=part("pad","p1",-190,0,{w:300,d:330,h:6}), L2=part("pad","p2",230,0,{w:200,d:250,h:6,m:same?"pad":"steel"}), r=part("routerO","rt",30,0,{sig:1}), me=part("laptop","me",-230,-80,{z:6,w:96,d:72,h:74}), ot=same?part("laptop","ot",-150,90,{z:6,w:96,d:72,h:74}):o[0]===203?part("globe","ot",230,0,{z:6}):part("laptop","ot",230,0,{z:6,w:96,d:72,h:74});
         return {B:[L1,L2,r,me,ot],L:[above(me,"나 192.168.0.23",{tone:"mute"}),under(ot,o.join("."),{tone:"sun"}),above(r,"공유기",{tone:"mute"}),lab("n1",-190,-165,6,netOf(ME,S.pre)+"/"+S.pre,"",-20)],W:same?[{...air(me,ot,{tone:"road"}),flow:go2(1.2,"green",1)}]:[{...link(me,r),flow:go2(1.4,"sun",1)},{...link(r,ot),flow:go2(1.4,"sun",1)}]}; }},
      {n:"주소 빌리기",k:"직접 해보기",h:"DHCP 네 걸음",
       b:`<p>기기는 주소를 스스로 정하지 않고 <b>빌려요</b>. 공유기 안의 <b>DHCP</b> 서버가 빈 주소를 골라 줘요. 말을 네 번 주고받아요.</p>`,
       c:S=>ctl(act("dh",DH[S.dh][0]))+`<p>${DH[S.dh][1]}</p>`,
       r:`빌린 기간의 절반쯤 지나면 연장해요. 서버가 끝내 대답하지 않으면 기기는 169.254로 시작하는 주소를 스스로 붙여요.`,
       scene:S=>{ const k=S.dh, ph=part("phone","ph",-260,0,{w:56,d:30,h:104,icon:k>=4?"check":"search",c:k>=4?"#3b8152":"var(--acc)"}), r=part("routerO","rt",150,-60,{sig:2}), lp=part("laptop","lp",150,130,{w:96,d:72,h:74}), msg=[null,["찾기","모두에게"],["제안",".23 어때요?"],["부탁",".23 쓸게요"],["확인","좋아요"]][k], f=msg&&part("frameO","msg",-50,-150,{w:200,d:36,h:40,fs:15,parts:[[msg[0],k%2?"sun":"acc"],[msg[1],"white",1.6]]}), out=k%2===1, back=k&&k%2===0;
         return {B:[ph,r,lp,...(f?[f]:[])],L:[under(ph,k>=4?"192.168.0.23":"주소 없음",{tone:k>=4?"ok":"mute"}),above(r,"공유기 (DHCP 서버)",{tone:"mute"}),under(lp,out?"나한테 온 게 아니네":"다른 기기",{tone:"mute"})],W:[air(ph,r,{flow:out?go2(1.2,"sun",1):back?{...go2(1.2,"green",1),rev:1}:null}),air(ph,lp,{tone:"mute",flow:out?go2(1.2,"sun",1):null})]}; }},
      {n:"특별한 주소",k:"직접 해보기",h:"주소만 보고도 짐작해요",
       b:`<p>몇몇 주소 칸은 미리 <b>쓰임새</b>가 정해져 있어요. 주소를 보면 패킷이 어디로 가는지, 무슨 일이 있었는지 짐작할 수 있어요.</p>`,
       c:S=>ctl(picks("주소","sp",SP.map(x=>x[0]),S.sp))+`<p><b>${SP[S.sp][1]}</b>: ${SP[S.sp][2]}</p>`,
       r:`사설 주소 칸은 10, 172.16~172.31, 192.168로 시작하는 셋이에요. 사설 주소로 인터넷에 나가는 법은 다음 레슨에서 봐요.`,
       scene:S=>{ const k=S.sp, pd=part("pad","home",-130,0,{w:400,d:340,h:6}), me=part("laptop","me",-240,-80,{z:6,w:96,d:72,h:74,ui:k===3?"err":"web"}), tv=part("net2Tv","tv",-50,-80,{z:6,w:110,d:36,h:80}), ph=part("phone","ph",-150,100,{z:6,icon:"chat"}), r=part("routerO","rt",120,60,{z:6,sig:2,st:k===3?"off":"ok"}), g=part("globe","gl",280,60), mine=[me], tg=k===0?[]:k===1?[tv]:k===2?[ph]:k===4?[tv,ph]:[];
         return {B:[pd,me,tv,ph,r,g],L:[above(me,k===0?"나 → 나에게 돌아와요":"나 → "+SP[k][0],{tone:k===3?"bad":"sun"}),above(g,"인터넷",{tone:k===5?"sun":"mute"})],W:[...tg.map(t=>({...air(me,t,{tone:"road"}),flow:go2(1.2,"sun",1)})),{...link(me,r,{turn:"x"}),tone:k===3?"cut":"road",flow:k===5?go2(1.3,"sun",1):null},{...link(r,g),flow:k===5?go2(1.3,"sun",1):null}],V:[[-240,-80,160]]}; }},
      {n:"모자란 주소",k:"직접 해보기",h:"43억 개로는 모자라요",
       b:`<p>IPv4 주소는 약 43억 개예요. 사람은 약 80억 명이고, 한 사람이 휴대폰, 노트북, 시계까지 여러 기기를 써요.</p>`,
       c:S=>{ const need=POP*S.per; return ctl(range("한 사람의 기기","per",S.per,1,8,1,S.per+"대","1대","8대")+picks("주소 종류","v6",["IPv4 (32비트)","IPv6 (128비트)"],S.v6))+`<p>${S.v6?`IPv6는 2의 128제곱, 약 ${sci(2**128)}개예요. 지구 겉면 1㎡마다 약 ${sci(2**128/5.1e14)}개씩 줄 수 있어요.`:`필요한 주소는 약 ${big(need)}개로, 있는 주소의 <b>${(need/2**32).toFixed(1)}배</b>예요.`}</p>`; },
       r:`새 IPv4 주소를 나눠 주던 세계의 창고는 2011년에 바닥났어요. 그래서 나눠 쓰는 NAT와 IPv6로 버티고 있어요.`,
       scene:S=>{ const need=POP*S.per, k=170/(POP*8), a=part("bar","need",-110,0,{w:110,d:90,h:Math.max(6,need*k),m:"sun",grow:1}), b=part("bar","have",110,0,{w:110,d:90,h:S.v6?230:2**32*k,m:S.v6?"green":"acc",grow:1}), cr=part("crowd","cr",-110,-200,{n:9,w:130,d:100}); return {B:[cr,a,b],L:[above(a,`필요 ${big(need)}개`,{tone:"sun"}),above(b,S.v6?"IPv6 끝없이 많아요":`IPv4 ${big(2**32)}개`,{tone:S.v6?"ok":""}),under(b,S.v6?"막대에 다 못 그려요":"있는 주소")]}; }},
      {n:"줄여 쓰기",k:"직접 해보기",h:"IPv6 주소를 짧게 적어요",legend:"주소는 문서용으로 정해 둔 2001:db8:: 칸의 예시예요.",
       b:`<p>IPv6 주소는 16진수 네 자리씩 <b>여덟 칸</b>이라 길어요. 칸 앞의 0은 빼고, 0만 있는 칸이 이어지면 <b>::</b>로 한 번 줄여요.</p>`,
       c:S=>{ const r=short(V6[S.v],S.rule); return ctl(picks("주소","v",["예 1","예 2","예 3"],S.v)+picks("규칙","rule",["그대로","앞의 0 빼기","0 묶음은 ::"],S.rule))+`<p><b style="word-break:break-all">${r.txt}</b></p>`; },
       r:`::는 한 주소에 한 번만 써요. 두 번 쓰면 몇 칸씩 줄였는지 알 수 없어서예요.`,
       scene:S=>{ const r=short(V6[S.v],S.rule), B=r.g.map((t,i)=>{ const gone=i>=r.cut[0]&&i<r.cut[0]+r.cut[1]; return {id:"g"+i,x:-190+(i%4)*100,y:-60+Math.floor(i/4)*110,z:0,w:86,d:56,h:gone?4:26,top:gone?"":t,ts:17,tone:gone?"ghost":i<2?"acc":"sun"}; }); return {B,L:r.cut[0]<0?[]:[lab("cc",-190+(r.cut[0]%4)*100+43,-60+Math.floor(r.cut[0]/4)*110+28,4,`${r.cut[1]}칸 → ::`,"bad",-30)]}; }}
    ]};
})();

const NAT=(()=>{
  const air=(a,b,o={})=>{ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, L=Math.hypot(bx-ax,by-ay)||1, ka=(o.ka??Math.max(a.w,a.d)/2+8)/L, kb=(o.kb??Math.max(b.w,b.d)/2+8)/L; return {p:[[ax+(bx-ax)*ka,ay+(by-ay)*ka,o.z??2],[bx-(bx-ax)*kb,by-(by-ay)*kb,o.z??2]],tone:o.tone??"",...(o.flow?{flow:o.flow}:{})}; };
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const OUT="203.0.113.7", SRV="198.51.100.20", DN=["노트북","휴대폰","텔레비전"], IP=[".10",".11",".12"], AT=[[-260,-130],[-260,0],[-260,130]];
  const dev=(i,o={})=>{ const [x,y]=AT[i]; return i===0?part("laptop","d0",x,y,{z:6,w:90,d:68,h:70,...o}):i===1?part("phone","d1",x,y,{z:6,w:46,d:26,h:88,icon:"chat",...o}):part("net2Tv","d2",x,y,{z:6,w:110,d:36,h:80,...o}); };
  const home=(o={})=>part("pad","home",-200,0,{w:300,d:400,h:6,...o}), rt=(o={})=>part("routerO","rt",-30,0,{sig:2,...o});
  const fr=(id,x,y,a,b,m="acc")=>part("frameO",id,x,y,{w:230,d:34,h:38,fs:13,parts:[[a,m],[b,"white",2.2]]});
  const SVC=[["웹 화면",443],["이름 묻기",53],["원격 접속",22]];
  const PEER=[["그냥 보내기","bad","상대는 192.168로 시작하는 집 안 주소만 알아요. 그 주소로는 <b>찾아갈 수 없어요.</b>"],["구멍 뚫기","ok","둘 다 만남 서버에 바깥 주소를 물어 서로 알려 줘요. 그리고 <b>동시에</b> 보내면 양쪽 공유기 표에 줄이 생겨 통해요."],["중계 서버","sun","모든 것을 중계 서버가 건네줘요. 거의 늘 되지만, 돌아가는 만큼 <b>느리고</b> 서버 비용이 들어요."]];
  const HOMES=[1,8,32,64,128,256], POOL=65535-1023, NEED=300;
  const rowsOf=S=>S.rows.map(r=>[`192.168.0${IP[r.d]}:${r.inP}`,`${OUT}:${r.outP}`]);
  return {id:"nat",title:"주소 하나로 여럿이",sub:"집 안의 여러 기기가 바깥 주소 하나를 함께 써요. 공유기가 몰래 바꿔 적어 주거든요.",legend:EX,key:"NAT 사설 주소 공인 주소 포트 포트 포워딩 UPnP STUN TURN 홀 펀칭 CGNAT",
    init:()=>({step:0,who:1,rows:[],ph:0,n:0,svc:0,knock:0,fw:0,peer:0,hm:1}), enter:S=>{ S.rows=[]; S.ph=0; S.n=0; },
    acts:{out:S=>{ S.n++; S.rows.push({d:S.who,inP:50100+S.n*37+S.who*11,outP:40000+S.n}); if(S.rows.length>4) S.rows.shift(); S.ph=1; }, back:S=>{ if(S.rows.length) S.ph=2; }},
    goals:[["집 안 주소와 바깥 주소",0],["바꿔 적는 표",1],["문 번호, 포트",2],["밖에서 먼저는 못 들어와요",3],["문 열어 두기",4],["집 안끼리 만나기",5],["통신사도 나눠 써요",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["집 안 기기","3대",0],["바깥 주소","1개",1]];
      if(s===1) return [["표의 줄",S.rows.length+"줄",1],["바깥에서 보이는 주소",OUT,0]];
      if(s===2) return [["받는 문",SVC[S.svc][1]+"번",1],["문 번호 수","65,536개",0]];
      if(s===3) return [["표에 있나요?",S.knock?"없어요":"있어요",1],["결과",S.knock?"버려요":"건네줘요",1]];
      if(s===4) return [["열어 둔 문",S.fw?"25565번":"없어요",1],["친구 접속",S.fw?"돼요":"안 돼요",1]];
      if(s===5) return [["방법",PEER[S.peer][0],0],["통하나요?",S.peer?"돼요":"안 돼요",1],["지연",S.peer===2?"약 50ms":S.peer?"약 15ms":"–",1]];
      const n=HOMES[S.hm], k=Math.floor(POOL/n); return [["한 주소를 쓰는 집",n+"집",0],["한 집의 바깥 문",num(k)+"개",1]]; },
    steps:[
      {n:"안과 밖",k:"개념",h:"집 안 주소는 집 안에서만 통해요",
       b:`<p>집 안 기기들은 <b>사설 주소</b>(192.168…)를 써요. 인터넷에서 보이는 <b>공인 주소</b>는 공유기가 가진 ${OUT} 하나뿐이에요.</p><p>그래서 옆집도 똑같은 192.168.0.10을 써도 괜찮아요.</p>`,
       r:`공유기가 주소를 바꿔 적어 주는 이 일을 NAT라고 해요. 거의 모든 집 공유기가 해요.`,
       scene:()=>{ const h1=part("pad","home",-190,-110,{w:260,d:190,h:6}), h2=part("pad","home2",-190,130,{w:260,d:190,h:6,m:"steel"}), a=part("laptop","d0",-230,-110,{z:6,w:90,d:68,h:70}), b=part("laptop","n0",-230,130,{z:6,w:90,d:68,h:70}), r1=part("routerO","rt",10,-110,{sig:2}), r2=part("routerO","rt2",10,130,{sig:2}), g=part("globe","gl",250,10);
         return {B:[h1,h2,a,b,r1,r2,g],L:[above(a,"192.168.0.10",{tone:"sun"}),under(b,"옆집도 192.168.0.10",{tone:"sun"}),above(r1,OUT,{tone:""}),under(r2,"203.0.113.8",{tone:"mute"}),above(g,"인터넷",{tone:"mute"})],W:[{...link(a,r1),flow:go2(1.5,"sun",1)},{...link(b,r2),flow:go2(1.5,"sun",1)},{...link(r1,g),flow:go2(1.5,"acc",1)},{...link(r2,g)}]}; }},
      {n:"바꿔 적기",k:"직접 해보기",h:"공유기의 바꿔 적는 표",
       b:`<p>요청이 나갈 때 공유기는 보낸 이를 <b>자기 바깥 주소와 새 문 번호</b>로 바꿔 적고, 그 짝을 표에 남겨요. 답이 오면 표를 보고 되돌려 줘요.</p>`,
       c:S=>{ const r=S.rows.at(-1); return ctl(picks("보내는 기기","who",DN,S.who)+act("out","요청 보내기")+act("back","답 받기",1))+`<p>${!r?"기기를 고르고 요청을 보내 보세요.":S.ph===1?`${DN[r.d]}의 ${IP[r.d].slice(1)}번 주소가 바깥에서는 <b>${OUT}:${r.outP}</b>로 보여요.`:`${r.outP}번 문으로 온 답을 표에서 찾아 <b>${DN[r.d]}</b>에게 건네요.`}</p>`; },
       r:`표의 줄은 연결이 끝나거나 한동안 조용하면 지워요. 숫자 뒤의 :50137 같은 부분이 다음 단계에서 볼 문 번호예요.`,
       scene:S=>{ const r=S.rows.at(-1), D=[0,1,2].map(i=>dev(i)), R=rt(), sv=part("server","srv",250,0,{h:96}), T=S.rows.map((x,i)=>({id:"nt"+(S.n-S.rows.length+i+1),x:-40,y:90+i*50,z:0,w:250,d:42,h:6,top:`${IP[x.d]}:${x.inP} ↔ :${x.outP}`,ts:14,tone:i===S.rows.length-1?"sun":""})), F=r?[fr("fa",-130,-230,S.ph===1?"보낸 이":"받는 이",`192.168.0${IP[r.d]}:${r.inP}`,S.ph===1?"acc":"violet"),fr("fb",140,-150,S.ph===1?"보낸 이":"받는 이",`${OUT}:${r.outP}`,S.ph===1?"acc":"violet")]:[];
         return {B:[home(),...D,R,sv,...T,...F],L:[...D.map((d,i)=>above(d,"192.168.0"+IP[i],{tone:r&&r.d===i?"sun":"mute"})),above(R,"공유기",{tone:"mute"}),under(sv,SRV),...(T.length?[lab("tt",-40,69,6,"바꿔 적는 표","mute",-20)]:[])],W:[...D.map((d,i)=>({...link(d,R),flow:r&&r.d===i?(S.ph===1?go2(1.2,"sun",1):{...go2(1.2,"green",1),rev:1}):null})),{...link(R,sv),flow:r?(S.ph===1?go2(1.2,"sun",1):{...go2(1.2,"green",1),rev:1}):null}],V:[[-40,330,0]]}; }},
      {n:"문 번호",k:"직접 해보기",h:"주소는 건물, 포트는 문",
       b:`<p>한 서버에서 여러 프로그램이 함께 기다려요. 그래서 주소 뒤에 <b>포트</b>라는 문 번호를 붙여요. 문 번호는 16비트라 0~65535예요.</p>`,
       c:S=>ctl(picks("찾아갈 문","svc",SVC.map(x=>`${x[0]} ${x[1]}`),S.svc))+`<p>받는 문은 <b>${SVC[S.svc][1]}번</b>으로 정해져 있어요. 보내는 쪽 문은 그때그때 빈 번호를 골라요. 그래서 한 기기가 여러 연결을 동시에 해도 섞이지 않아요.</p>`,
       r:`0~1023번은 잘 알려진 쓰임에 맡겨 둔 번호예요. 웹은 443, 이름 묻기는 53번을 써요.`,
       scene:S=>{ const a=part("laptop","d0",-260,0,{w:96,d:72,h:74}), doors=SVC.map((x,i)=>part("server","p"+i,170,(i-1)*140,{h:88,m:i===S.svc?"acc":"navy",st:i===S.svc?"ok":"off"})), pd=part("pad","bld",170,0,{w:170,d:440,h:6}), f=part("frameO","pk",-50,185,{w:260,d:34,h:38,fs:13,parts:[[`받는 문 ${SVC[S.svc][1]}`,"sun"],["보낸 문 51734","white"]]});
         return {B:[pd,a,...doors,f],L:[under(a,"내 노트북"),...doors.map((d,i)=>above(d,`${SVC[i][0]} ${SVC[i][1]}`,{tone:i===S.svc?"":"mute"})),lab("ip",170,220,6,SRV,"mute",30)],W:[{...link(a,doors[S.svc],{at:40}),flow:go2(1.3,"sun",1)}]}; }},
      {n:"먼저는 못 와요",k:"직접 해보기",h:"표에 없는 손님은 돌려보내요",
       b:`<p>바깥에서 들어온 패킷이 어느 기기 몫인지는 <b>표</b>를 봐야 알아요. 표에 없으면 공유기는 건넬 곳을 몰라서 버려요.</p>`,
       c:S=>ctl(picks("들어온 패킷","knock",["내가 부른 답","모르는 곳의 노크"],S.knock))+`<p>${S.knock?"표에 없는 문 번호라 <b>버렸어요.</b> 밖에서 먼저 집 안 기기를 찾아올 수 없는 까닭이에요.":"40002번 문은 표에 있어요. 휴대폰이 부른 답이라 <b>건네줘요.</b>"}</p>`,
       r:`그래서 NAT가 작은 문지기 노릇도 해요. 하지만 지키려고 만든 게 아니라서, 제대로 막는 일은 방화벽이 맡아요.`,
       scene:S=>{ const D=[0,1,2].map(i=>dev(i,i===1&&!S.knock?{icon:"check",c:"#3b8152"}:{})), R=rt({st:S.knock?"bad":"ok"}), g=part("globe","gl",260,0), T={id:"nt1",x:-80,y:150,z:0,w:280,d:42,h:6,top:"표: .11:50174 ↔ :40002",ts:14,tone:S.knock?"":"sun"}, f=fr("kn",100,-150,"받는 문",S.knock?":3389 (표에 없음)":":40002 (표에 있음)",S.knock?"bad":"green");
         return {B:[home(),...D,R,g,f,T],L:[above(R,S.knock?"건넬 곳이 없어요":"표에 있어요",{tone:S.knock?"bad":"ok"}),under(g,S.knock?"모르는 곳":SRV,{tone:"mute"})],W:[{...link(R,g),flow:{...go2(1.3,S.knock?"bad":"green",1),rev:1}},...D.map((d,i)=>({...link(d,R),flow:i===1&&!S.knock?{...go2(1.3,"green",1),rev:1}:null}))]}; }},
      {n:"문 열어 두기",k:"직접 해보기",h:"꼭 받아야 하면 규칙을 적어 둬요",
       b:`<p>노트북에서 게임 서버를 열었어요. 친구는 ${OUT}의 <b>25565번</b> 문으로 찾아와요. 공유기에 “이 문으로 오면 노트북에게”라는 규칙을 적을 수 있어요.</p>`,
       c:S=>ctl(picks("공유기 규칙","fw",["없음","25565 → 노트북"],S.fw))+`<p>${S.fw?"규칙대로 노트북에게 건네서 <b>접속돼요.</b> 열어 둔 문은 누구나 두드릴 수 있으니, 다 쓰면 닫아요.":"표에도 규칙에도 없어서 <b>버려요.</b> 친구가 들어오지 못해요."}</p>`,
       r:`이 규칙을 포트 포워딩이라고 해요. 프로그램이 문을 저절로 열어 달라고 하는 UPnP도 있으니, 무엇이 열렸는지 가끔 살펴봐요.`,
       scene:S=>{ const D=[0,1,2].map(i=>dev(i,i===0?{ui:S.fw?"web":"wait"}:{})), R=rt({st:S.fw?"ok":"bad"}), fd=part("laptop","fr",260,0,{w:90,d:68,h:70,ui:S.fw?"web":"err"}), T={id:"fwr",x:-160,y:150,z:0,w:250,d:42,h:S.fw?8:4,top:S.fw?":25565 → .10:25565":"규칙 없음",ts:14,tone:S.fw?"sun":"ghost"};
         return {B:[home(),...D,R,fd,T],L:[above(R,S.fw?"규칙대로 건네요":"건넬 곳이 없어요",{tone:S.fw?"ok":"bad"}),under(fd,"친구",{tone:"mute"}),above(D[0],"게임 서버",{tone:"sun"})],W:[{...link(R,fd),flow:{...go2(1.3,S.fw?"green":"bad",1),rev:1}},{...link(D[0],R),flow:S.fw?{...go2(1.3,"green",1),rev:1}:null},link(D[1],R),link(D[2],R)]}; }},
      {n:"집 안끼리",k:"직접 해보기",h:"둘 다 공유기 뒤에 있으면요?",legend:"지연은 설명을 위해 어림한 값이에요.",
       b:`<p>나와 친구 모두 공유기 뒤에 있어요. 둘 다 밖에서 먼저 들어올 수 없으니, 영상 통화를 하려면 <b>요령</b>이 필요해요.</p>`,
       c:S=>ctl(picks("방법","peer",PEER.map(x=>x[0]),S.peer))+`<p>${PEER[S.peer][2]}</p>`,
       r:`영상 통화와 게임이 이렇게 이어요. 만남 서버를 STUN, 중계 서버를 TURN이라고 불러요.`,
       scene:S=>{ const k=S.peer, A=part("laptop","a",-280,60,{w:90,d:68,h:70,ui:k?"web":"err"}), RA=part("routerO","ra",-110,60,{sig:2}), B=part("laptop","b",280,60,{w:90,d:68,h:70,ui:k?"web":"err"}), RB=part("routerO","rb",110,60,{sig:2}), M=part("server","m",0,-170,{h:86,m:k===2?"sun":"acc",st:k?"ok":"off"});
         const W=[{...link(A,RA),flow:go2(1.2,k?"green":"bad",1)},{...link(B,RB),flow:k?go2(1.2,"green",1):null}];
         if(k===0) W.push({...link(RA,RB),tone:"cut"}); if(k===1) W.push({...link(RA,RB),flow:go2(1,"green",2)},{...link(RA,M,{turn:"y"}),tone:""},{...link(RB,M,{turn:"y"}),tone:""}); if(k===2) W.push({...link(RA,M,{turn:"y"}),flow:go2(1.3,"sun",1)},{...link(M,RB,{turn:"x"}),flow:go2(1.3,"sun",1)});
         return {B:[A,RA,B,RB,M],L:[under(A,"나"),under(B,"친구"),above(M,k===2?"중계 서버":"만남 서버",{tone:k?"":"mute"}),...(k===0?[lab("x",0,60,2,"주소를 몰라요","bad",-20)]:[])],W}; }},
      {n:"통신사도",k:"직접 해보기",h:"통신사도 주소 하나를 나눠 줘요",legend:"한 집이 바쁠 때 연결 300개를 쓴다고 보고 계산했어요.",
       b:`<p>통신사도 주소가 모자라 여러 집에 <b>공인 주소 하나</b>를 함께 주기도 해요. 집 공유기를 나온 패킷을 통신사가 한 번 더 바꿔 적어요.</p>`,
       c:S=>{ const n=HOMES[S.hm], k=Math.floor(POOL/n); return ctl(pickN("한 주소를 함께 쓰는 집","hm",HOMES,n,"").replace(/data-val="(\d+)"/g,(m,v)=>`data-val="${HOMES.indexOf(+v)}"`))+`<p>바깥 문 ${num(POOL)}개를 나누면 한 집에 <b>${num(k)}개</b>예요. ${k<NEED?"바쁠 때 문이 모자라 <b>새 연결이 실패</b>해요.":n>1?"아직은 넉넉해요.":"우리 집 혼자 다 써요."}</p>`; },
       r:`이걸 CGNAT라고 해요. 같은 주소를 쓰는 남 때문에 사이트가 나까지 막기도 해요. IPv6를 쓰면 이런 고민이 줄어요.`,
       scene:S=>{ const n=HOMES[S.hm], k=Math.floor(POOL/n), m=Math.min(n,9), H=seq(m,i=>part("houseO","h"+i,-250+(i%3)*95,-110+Math.floor(i/3)*110,{w:70,d:62,h:70,m:k<NEED?"bad":"green"})), isp=part("tower","isp",80,0,{w:90,d:80,h:130,icon:"split"}), g=part("globe","gl",270,0);
         return {B:[...H,isp,g],L:[above(isp,"통신사 NAT",{tone:"sun"}),above(g,"인터넷",{tone:"mute"}),lab("cnt",-155,200,0,n>m?`집 ${n}채 가운데 9채만 그렸어요`:`집 ${n}채`,"mute",20),under(isp,`한 집에 문 ${num(k)}개`,{tone:k<NEED?"bad":"ok"})],W:[...H.map(h=>({...link(h,isp,{at:-20}),tone:"road"})),{...link(isp,g),flow:go2(1.2,k<NEED?"bad":"sun",2)}],V:[[-250,230,0]]}; }}
    ]};
})();

const HOMEFIX=(()=>{
  const lab=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});
  const ND=[["내 노트북","laptop"],["공유기","routerO"],["모뎀","hub"],["통신사","tower"],["이름 묻는 곳","drawers"],["사이트","server"]];
  const node=(i,bad,o={})=>{ const x=-325+i*130, y=i%2?95:-95, k=ND[i][1], st=bad?"bad":"ok"; return k==="laptop"?part(k,"n0",x,y,{w:90,d:68,h:70,ui:bad?"err":"web",...o}):k==="routerO"?part(k,"n1",x,y,{sig:2,st,...o}):k==="hub"?part(k,"n2",x,y,{w:86,d:72,h:32,icon:"globe",st,m:bad?"bad":"steel",...o}):k==="tower"?part(k,"n3",x,y,{w:76,d:70,h:104,st:bad?"off":"ok",...o}):k==="drawers"?part(k,"n4",x,y,{w:90,d:50,h:80,r:3,c:3,m:bad?"bad":"card",open:bad?-1:4,...o}):part(k,"n5",x,y,{h:90,st,...o}); };
  const chain=(N,tone)=>N.slice(1).map((b,i)=>({...link(N[i],b),...tone(i)}));
  const PB=[[2,"모뎀의 ‘인터넷’ 불이 꺼져 있어요. 바깥 선을 살피고, 그래도 안 되면 통신사에 알려요."],[4,"주소를 물어도 대답이 없어요. <b>이름 묻는 곳</b>이 문제예요."],[1,"공유기에 핑이 안 가요. 와이파이 연결이나 공유기를 봐요."]];
  const CK=["노트북: 와이파이에 붙었고 주소도 받았어요.","공유기: ping 192.168.0.1에 답이 와요.","모뎀: ‘인터넷’ 불이 켜져 있어요.","통신사: ping 203.0.113.1에 답이 와요.","이름 묻는 곳: example.com의 주소를 알려 줘요.","사이트: 화면이 떠요."];
  const WQ=["좋음","보통","나쁨"], pings=memo((tg,q)=>{ const r=rng(5+tg*3+q*7), base=tg?32:2, jit=[1,8,40][q], loss=[0,.02,.15][q]; return seq(10,()=>r()<loss?null:base+(tg?r()*3:0)+expo(r,jit)); });
  const ps=v=>{ const ok=v.filter(x=>x!==null); return {n:ok.length,avg:ok.length?mean(ok):0,max:ok.length?Math.max(...ok):0}; };
  const HOP=[["192.168.0.1","공유기",2],[null,"대답 안 함",0],["198.51.100.1","통신사",9],["198.51.100.66","통신사 관문",14],["203.0.113.1","서버 쪽 망",30],["203.0.113.10","서버",31]];
  const CONN=[["유선",940],["와이파이 가까이",400],["와이파이 멀리",40]], PLAN=300, TV=25;
  const SYM=[["모두 안 됨",[1,2,3],"모뎀과 공유기 불빛을 보고 다시 켜 봐요. 그래도 안 되면 통신사에 알려요."],["내 폰만",[0],"그 기기의 와이파이를 껐다 켜고, 비행기 모드인지 봐요."],["한 사이트만",[5],"다른 사이트가 되면 그 사이트 문제예요. 잠시 기다려 봐요."],["169.254 주소",[1],"주소를 못 빌렸어요. 공유기의 DHCP를 의심하고 공유기를 다시 켜 봐요."],["이름만 안 됨",[4],"이름 묻는 곳 문제예요. 공유기를 다시 켜거나 다른 곳으로 바꿔요."],["저녁에만 느림",[3],"모두가 쓰는 시간이라 붐벼요. 유선으로 재 보고, 늘 느리면 통신사에 알려요."]];
  const mem=a=>Math.min(1,.2+a*.015);
  return {id:"homefix",title:"인터넷이 안 될 때",sub:"어디까지 되는지 차례로 확인하면 범인이 좁혀져요.",legend:EX,key:"문제 해결 핑 ping traceroute tracert DNS 속도 측정 재부팅 169.254",
    init:()=>({step:0,pb:0,ck:0,tg:1,q:0,ttl:0,dns:1,how:0,conn:1,plan:1,fam:1,sym:0,age:50}), enter:S=>{ S.ck=0; S.ttl=0; }, changed:(S,k)=>{ if(k==="pb") S.ck=0; },
    acts:{ck:S=>{ if(S.ck<=PB[S.pb][0]) S.ck++; else S.ck=0; }, ttl:S=>{ S.ttl=S.ttl<6?S.ttl+1:0; }, boot:S=>{ S.age=0; }},
    goals:[["가까운 곳부터 차례로",0],["핑으로 재기",1],["길 따라가 보기",2],["이름만 안 될 때",3],["느릴 때 범인 찾기",4],["증상으로 짐작하기",5],["껐다 켜면 되는 까닭",6]],
    hud:S=>{ const s=S.step; if(s===0){ const at=PB[S.pb][0]; return [["확인한 칸",Math.min(S.ck,at+1)+"칸",1],["범인",S.ck>at?ND[at][0]:"찾는 중",1]]; }
      if(s===1){ const p=ps(pings(S.tg,S.q)); return [["받은 답",p.n+" / 10",1],["평균",p.n?ms(p.avg):"–",1],["가장 늦은 답",p.n?ms(p.max):"–",1]]; }
      if(s===2) return [["수명(TTL)",S.ttl?S.ttl+"":"–",1],["찾은 라우터",S.ttl+"곳",1]];
      if(s===3){ const ok=S.how||!S.dns; return [["이름 묻기",S.dns?"고장":"정상",0],["결과",ok?"답이 와요":"실패",1]]; }
      if(s===4){ const a=Math.min(CONN[S.conn][1],PLAN-TV*S.fam); return [["내 속도",a+"Mbps",1],["식구가 쓰는 양",TV*S.fam+"Mbps",0]]; }
      if(s===5) return [["증상",SYM[S.sym][0],0],["범인 후보",SYM[S.sym][1].map(i=>ND[i][0]).join(", "),1]];
      return [["켜 둔 날",S.age+"일",0],["메모리",pct(mem(S.age)),1]]; },
    steps:[
      {n:"차례로",k:"직접 해보기",h:"가까운 곳부터 하나씩",
       b:`<p>인터넷이 안 되면 <b>가까운 곳부터</b> 하나씩 확인해요. 어디까지 되는지 알면 범인이 좁혀져요. 문제를 고르고 확인해 보세요.</p>`,
       c:S=>{ const [at,why]=PB[S.pb], k=Math.min(S.ck,at+1); return ctl(picks("문제","pb",["문제 1","문제 2","문제 3"],S.pb)+act("ck",S.ck>at?"처음부터":"다음 칸 확인"))+`<p>${!S.ck?"노트북부터 확인해요.":S.ck>at?`<b>${ND[at][0]}에서 막혔어요.</b> ${why}`:CK[k-1]}</p>`; },
       r:`확인하는 순서는 패킷이 가는 길 그대로예요. 기기, 공유기, 통신사, 인터넷 순서로 좁혀 가요.`,
       scene:S=>{ const at=PB[S.pb][0], N=ND.map((_,i)=>node(i,S.ck>at&&i===at)), seen=i=>i<S.ck; return {B:N,L:N.map((n,i)=>(i%2?under:above)(n,ND[i][0]+(seen(i)?(S.ck>at&&i===at?" ✗":" ✓"):""),{tone:seen(i)?(S.ck>at&&i===at?"bad":"ok"):"mute"})),W:chain(N,i=>i+1<S.ck&&!(S.ck>at&&i+1>=at)?{flow:go2(1.2,"green",1)}:S.ck>at&&i+1>=at?{tone:i+1===at?"cut":"road"}:{})}; }},
      {n:"핑",k:"직접 해보기",h:"들리나요? 대답까지 걸린 시간",legend:SIM,
       b:`<p><b>핑</b>은 “들리나요?” 하고 물은 뒤 대답이 오기까지 걸린 시간을 재요. 공유기까지 재 보면 집 안 문제인지 바깥 문제인지 갈라져요.</p>`,
       c:S=>{ const p=ps(pings(S.tg,S.q)); return ctl(picks("어디로?","tg",["공유기","바깥 서버"],S.tg)+picks("와이파이 상태","q",WQ,S.q))+`<p>10번 중 <b>${p.n}번</b> 답이 왔어요. 평균 ${ms(p.avg)}, 가장 늦은 답 ${ms(p.max)}. ${S.q===2?(S.tg?"공유기까지 재 보면 범인이 와이파이인지 알 수 있어요.":"집 안부터 들쭉날쭉하니 <b>와이파이</b>가 범인이에요."):""}</p>`; },
       r:`핑에 답하지 않게 막아 둔 서버도 있어요. 대답이 없다고 꼭 고장 난 건 아니에요.`,
       scene:S=>{ const v=pings(S.tg,S.q), u=1.2, B=v.map((x,i)=>part("bar","pg"+i,-225+i*50,80,{w:36,d:36,h:x===null?3:Math.min(200,Math.max(4,x*u)),m:x===null?"bad":x>60?"sun":"acc",grow:1,delay:i*40})), a=part("laptop","me",-260,-170,{w:90,d:68,h:70}), t=S.tg?part("server","t",250,-170,{h:86}):part("routerO","t",250,-170,{sig:2,st:S.q===2?"bad":"ok"});
         return {B:[a,t,...B],L:[above(a,"나",{tone:"mute"}),above(t,S.tg?"203.0.113.10":"192.168.0.1",{tone:"mute"}),lab("ax",0,140,0,"10번 물어본 대답 시간"+(v.includes(null)?` · 빨간 칸 ${v.filter(x=>x===null).length}번은 답 없음`:""),"mute",34)],W:[{...link(a,t),flow:go2(S.tg?1.8:1,"sun",2)}]}; }},
      {n:"길 따라가기",k:"직접 해보기",h:"수명을 1씩 늘려 보내요",
       b:`<p>패킷에는 <b>수명(TTL)</b>이 적혀 있어요. 라우터를 지날 때마다 1씩 줄고, 0이 되면 그 라우터가 “여기서 끝났어요” 하고 알려 줘요.</p>`,
       c:S=>{ const h=HOP[S.ttl-1]; return ctl(act("ttl",S.ttl>=6?"처음부터":`수명 ${S.ttl+1}로 보내기`))+`<p>${!S.ttl?"수명을 1로 보내면 첫 라우터가 알려 줘요.":h[0]?`${S.ttl}번째: <b>${h[0]}</b> (${h[1]}) ${h[2]}ms${S.ttl===6?". 서버까지 왔어요.":""}`:`${S.ttl}번째: <b>* * *</b> 대답을 안 해요. 그 뒤가 이어지면 괜찮아요.`}</p>`; },
       r:`이 도구가 traceroute예요. 윈도에서는 tracert라고 쳐요. 어느 칸부터 느려지는지 보면 범인의 위치가 보여요.`,
       scene:S=>{ const P=seq(7,i=>[-330+i*110,i%2?60:-60]), a=part("laptop","me",...P[0],{w:84,d:62,h:66}), H=HOP.map((h,i)=>{ const [x,y]=P[i+1]; return i===0?part("routerO","h0",x,y,{w:70,d:48,h:60,sig:1}):i===5?part("server","h5",x,y,{h:80,w:68,d:58}):part("hub","h"+i,x,y,{w:74,d:62,h:28,m:i<=S.ttl-1?(h[0]?"acc":"steel"):"steel",st:"ok"}); });
         return {B:[a,...H],L:[(0%2?under:above)(a,"나",{tone:"mute"}),...H.map((h,i)=>i<S.ttl?((i+1)%2?under:above)(h,HOP[i][0]?`${HOP[i][0].split(".").slice(-2).join(".")} ${HOP[i][2]}ms`:"* * *",{tone:i===S.ttl-1?"sun":HOP[i][0]?"mute":"bad"}):null).filter(Boolean)],W:[a,...H].slice(1).map((b,i)=>({...link([a,...H][i],b),flow:i<S.ttl?go2(1,i===S.ttl-1?"sun":"acc",1):null}))}; }},
      {n:"이름만",k:"직접 해보기",h:"숫자로는 되는데 이름은 안 돼요",
       b:`<p>사이트 이름은 먼저 <b>이름 묻는 곳(DNS)</b>에서 숫자 주소로 바꿔요. 숫자 주소로 시험하면 둘을 나눠 볼 수 있어요.</p>`,
       c:S=>{ const ok=S.how||!S.dns; return ctl(picks("이름 묻는 곳","dns",["정상","고장"],S.dns)+picks("시험","how",["ping example.com","ping 203.0.113.10"],S.how))+`<p>${!ok?"이름을 주소로 못 바꿔서 <b>실패</b>했어요.":S.how&&S.dns?"숫자로는 <b>잘 돼요.</b> 길은 멀쩡하고 이름 묻기가 문제예요.":S.how?"숫자로 바로 가서 잘 돼요.":"이름을 주소로 바꾼 뒤 잘 갔어요."}</p>`; },
       r:`이름을 주소로 바꾸는 과정은 1장에서 봤어요. 여기가 멈추면 인터넷이 다 끊긴 것처럼 느껴져요.`,
       scene:S=>{ const ok=S.how||!S.dns, a=part("laptop","me",-260,60,{w:90,d:68,h:70,ui:ok?"web":"err"}), d=part("drawers","dns",-20,-160,{w:100,d:54,h:90,r:3,c:3,m:S.dns?"bad":"card",open:S.dns||S.how?-1:4}), s=part("server","srv",250,60,{h:92}), ask=!S.how;
         return {B:[a,d,s],L:[under(a,"나"),above(d,"이름 묻는 곳",{tone:S.dns?"bad":"mute"}),under(s,"example.com 203.0.113.10",{tone:"mute"})],W:[{...link(a,d,{turn:"y"}),tone:ask&&S.dns?"cut":ask?"road":"",flow:ask?go2(1.2,S.dns?"bad":"sun",1):null},{...link(a,s),tone:ok?"road":"cut",flow:ok?go2(1.2,"green",1):null}]}; }},
      {n:"느릴 때",k:"직접 해보기",h:"어디서 막혔는지 재 봐요",legend:"고화질 영상 하나에 25Mbps로 잡은 예시예요.",
       b:`<p>느리면 <b>가장 좁은 곳</b>을 찾아요. 요금제는 300Mbps인데, 식구들과 나눠 써요.</p>`,
       c:S=>{ const c=CONN[S.conn][1], left=PLAN-TV*S.fam, a=Math.min(c,left); return ctl(picks("내 연결","conn",CONN.map(x=>x[0]),S.conn)+pickN("식구가 보는 영상","fam",[0,1,2,3],S.fam,"개"))+`<p>재 보니 <b>${a}Mbps</b>. ${c<=left?`${josa(CONN[S.conn][0],"이","가")} 좁은 곳이에요.${S.conn===2?" 공유기 가까이 가거나 유선으로 재 봐요.":""}`:S.fam?`식구가 쓰고 남은 몫이 좁은 곳이에요.`:"요금제가 좁은 곳이에요."}</p>`; },
       r:`유선으로 한 번, 와이파이로 한 번 재 보면 범인이 갈라져요.`,
       scene:S=>{ const c=CONN[S.conn][1], left=PLAN-TV*S.fam, a=Math.min(c,left), u=200/Math.max(PLAN,c), b1=part("bar","plan",-220,0,{w:90,d:80,h:PLAN*u,m:"steel",grow:1}), b2={...part("bar","fam",-220,0,{w:92,d:82,h:Math.max(2,TV*S.fam*u),m:"sun",grow:1}),z:Math.max(0,left*u)}, b3=part("bar","link",0,0,{w:90,d:80,h:c*u,m:c<=left?"bad":"acc",grow:1}), b4=part("bar","me",220,0,{w:90,d:80,h:Math.max(4,a*u),m:"green",grow:1});
         return {B:[b1,b2,b3,b4],L:[under(b1,`요금제 ${PLAN}`),...(S.fam?[above(b2,`식구 영상 ${TV*S.fam}`,{tone:"sun"})]:[]),under(b3,`${CONN[S.conn][0]} ${c}`,{tone:c<=left?"bad":"mute"}),under(b4,`내 속도 ${a}`,{tone:"ok"})]}; }},
      {n:"증상",k:"직접 해보기",h:"증상을 보면 범인이 보여요",
       b:`<p>증상만으로도 범인이 어디쯤인지 짐작할 수 있어요. 증상을 고르면 의심할 곳과 먼저 할 일이 나와요.</p>`,
       c:S=>ctl(picks("증상","sym",SYM.map(x=>x[0]),S.sym))+`<p><b>${SYM[S.sym][1].map(i=>ND[i][0]).join(", ")}</b>을 의심해요. ${SYM[S.sym][2]}</p>`,
       r:`통신사에 알릴 때는 무엇을 확인했는지 말하면 빨라요. 모뎀 불빛 색과 핑 결과 같은 거요.`,
       scene:S=>{ const sus=SYM[S.sym][1], N=ND.map((_,i)=>node(i,sus.includes(i))); return {B:N,L:N.map((n,i)=>(i%2?under:above)(n,ND[i][0]+(sus.includes(i)?" (의심)":""),{tone:sus.includes(i)?"bad":"mute"})),W:chain(N,i=>sus.includes(i+1)?{tone:"cut"}:{flow:sus.some(k=>k<=i)?null:go2(1.4,"green",1)})}; }},
      {n:"껐다 켜기",k:"직접 해보기",h:"다시 켜면 왜 될까요?",
       b:`<p>공유기도 작은 컴퓨터예요. 오래 켜 두면 프로그램의 작은 실수로 <b>메모리</b>가 조금씩 쌓이기도 해요. 다시 켜면 깨끗하게 처음부터 시작해요.</p>`,
       c:S=>{ const m=mem(S.age); return ctl(range("켜 둔 날","age",S.age,0,60,1,S.age+"일","0일","60일")+act("boot","공유기 다시 켜기"))+`<p>${S.age===0?"방금 켰어요. 주소를 새로 빌려주고, 채널도 다시 골라요.":m>.9?"메모리가 거의 차서 <b>느려지고 끊겨요.</b>":"아직은 괜찮아요."}</p>`; },
       r:`끄고 30초쯤 기다렸다 켜요. 자꾸 그래야 한다면 펌웨어를 올리거나 공유기를 바꿀 때예요.`,
       scene:S=>{ const m=mem(S.age), bad=m>.9, r=part("routerO","rt",-200,0,{sig:bad?1:3,st:bad?"bad":"ok"}), bk=part("bucket","mem",-20,-170,{n:Math.round(m*10),max:10}), ck=part("clock","ck",190,-190,{t:Math.max(.01,S.age/60),w:70,d:70,h:84}), a=part("laptop","me",220,0,{w:90,d:68,h:70,ui:bad?"wait":"web"});
         return {B:[r,bk,ck,a],L:[above(r,"공유기",{tone:"mute"}),under(bk,`메모리 ${pct(m)}`,{tone:bad?"bad":"mute"}),above(ck,S.age+"일째",{tone:"mute"}),under(a,bad?"자꾸 멈춰요":"잘 돼요",{tone:bad?"bad":"ok"})],W:[{...link(r,a,{at:110}),tone:bad?"cut":"",flow:bad?null:go2(1.2,"acc",1)}]}; }}
    ]};
})();

