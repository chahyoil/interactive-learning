"use strict";
/* ═════════ 4장 나누고 옮기고 버티기 ═════════
   새 부품: logistics4Ship(컨테이너선), logistics4Train(화물열차), logistics4Truck(트럭) */
{ const L4=(c,x,y,z,r)=>{ const q=P(x,y,z), t=`matrix(${C} .5 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)})`; return `<circle class="n" r="${r}" transform="${t}" style="fill:#24304a"/><circle class="n" r="${(r*.45).toFixed(1)}" transform="${t}" style="fill:${c}"/>`; };
ART.logistics4Truck=(w,d,h,o)=>{ const off=o.st==="off", bm=o.cold?MAT.white:mat(o,"steel"), cm=off?MAT.off:MAT[o.cab||"acc"], Y=d*.9, r=Math.min(h*.17,11); let s=cube(0,d*.1,h*.14,w,d*.8,h*.08,MAT.navy)+cube(0,d*.1,h*.22,w*.7,d*.8,h*.78,bm)+cube(w*.72,d*.1,h*.22,w*.28,d*.8,h*.5,cm)+onR(d*.16,h*.4,d*.68,h*.24,w,"#bfe3ff")+onF(w*.76,h*.42,w*.15,h*.2,Y,"#bfe3ff");
  if(o.cold) s+=onF(w*.05,h*.55,w*.6,h*.14,Y,"#6fc3e8");
  if(o.text) s+=word(o.text,"F",w*.35,Y,h*.36,o.fs||Math.min(18,h*.26),"#24304a");
  for(const x of [w*.18,w*.38,w*.86]) s+=L4("#b7c3d1",x,Y,r,r); return s; };
SIZE.logistics4Truck=[150,64,66];
ART.logistics4Ship=(w,d,h,o)=>{ const off=o.st==="off", hm=off?MAT.off:MAT.navy, T=h*.26, ms=["acc","sun","green","violet","bad","teal"], lv=o.lv||2, cols=o.cols||5, x0=w*.22, cw=(w*.58)/cols; let s=cube(0,0,0,w*.82,d,T,hm)+pg([[w*.82,0,T],[w,d/2,T],[w*.82,d,T]],hm[0])+pg([[w*.82,d,T],[w,d/2,T],[w,d/2,0],[w*.82,d,0]],hm[1])+cube(w*.04,d*.14,T,w*.15,d*.72,h*.5,MAT.white)+onF(w*.06,T+h*.3,w*.11,h*.1,d*.86,"#7fb8e8");
  for(let i=0;i<cols;i++) for(let j=0;j<2;j++) for(let k=0;k<lv;k++) s+=cube(x0+i*cw,d*.1+j*d*.4,T+k*h*.2,cw-2,d*.4-2,h*.2-1.5,off?MAT.off:MAT[ms[(i*3+j*2+k)%ms.length]]);
  return s; };
SIZE.logistics4Ship=[230,84,100];
ART.logistics4Train=(w,d,h,o)=>{ const off=o.st==="off", n=o.n||3, lw=w*.3, ww=(w-lw)/n, Y=d*.88, r=Math.min(h*.14,8), ms=["sun","green","violet","teal"]; let s=line([[0,d*.22,2],[w,d*.22,2]],"#93a3b6",3)+line([[0,d*.78,2],[w,d*.78,2]],"#93a3b6",3);
  for(let i=0;i<n;i++){ const x=i*ww; s+=cube(x,d*.12,h*.12,ww-5,d*.76,h*.1,MAT.navy)+cube(x+3,d*.18,h*.22,ww-11,d*.64,h*.5,off?MAT.off:MAT[ms[i%4]])+onF(x+ww*.2,h*.3,ww*.4,h*.1,d*.82,"rgba(255,255,255,.4)"); s+=L4("#b7c3d1",x+ww*.22,Y,r+2,r)+L4("#b7c3d1",x+ww*.7,Y,r+2,r); }
  const x=n*ww; s+=cube(x,d*.1,h*.12,lw*.95,d*.8,h*.1,MAT.navy)+cube(x,d*.1,h*.22,lw*.95,d*.8,h*.5,off?MAT.off:MAT.acc)+cube(x+lw*.05,d*.18,h*.72,lw*.55,d*.64,h*.2,off?MAT.off:MAT.acc)+onR(d*.2,h*.74,d*.6,h*.14,x+lw*.95,"#bfe3ff")+onF(x+lw*.15,h*.76,lw*.3,h*.12,d*.82,"#bfe3ff"); s+=L4("#b7c3d1",x+lw*.2,Y,r+2,r)+L4("#b7c3d1",x+lw*.7,Y,r+2,r); return s; };
SIZE.logistics4Train=[240,58,64];
}


const HUBSPOKE=(()=>{
  const MD=[{n:"배",sp:25,fix:24,rate:3,base:40,art:"logistics4Ship",o:{lv:2}},{n:"기차",sp:50,fix:10,rate:6,base:20,art:"logistics4Train",o:{n:3}},{n:"트럭",sp:60,fix:1,rate:12,base:0,art:"logistics4Truck",o:{}}];
  const TON=20, tm=(m,d)=>MD[m].fix+d/MD[m].sp, cs=(m,d)=>MD[m].rate*d/1000*TON+MD[m].base;
  const hh=h=>h>=48?(Math.round(h/2.4)/10)+"일":Math.round(h)+"시간", mw=v=>num(v)+"만원", man=v=>num(v/1e4)+"만원";
  const best=(f)=>{ const v=[0,1,2].map(f), m=Math.min(...v); return v.indexOf(m); };
  const veh=(m,id,x,y,o={})=>part(MD[m].art,id,x,y,{...MD[m].o,...o});
  const CARGO=[["신선 과일","pack","bad","빨리 시들어요. 시간이 가장 중요해서 빠르고 문 앞까지 가는 길이 맞아요.",[0,1,2]],["석탄","pack","navy","아주 무겁고 값이 싸요. 서두르지 않으니 많이 싣는 배나 기차가 맞아요.",[2,2,0]],["반도체","chip","sun","작고 비싸서 빨리 가는 것이 이득이에요. 아주 먼 길은 비행기도 써요.",[0,1,2]],["가구","drawers","card","커서 자리를 많이 차지해요. 먼 나라는 배, 가까운 곳은 트럭이 맞아요.",[2,1,2]]];
  const FIT=["맞지 않아요","쓸 수는 있지만 아쉬워요","딱 맞아요"];
  const ring=(n,r=220,off=-Math.PI/2)=>seq(n,i=>[Math.round(r*Math.cos(off+i*2*Math.PI/n)),Math.round(r*Math.sin(off+i*2*Math.PI/n))]);
  const NM="가나다라마바사아자차", PAIRS=seq(10,i=>seq(10,j=>[i,j]).filter(([a,b])=>a<b)).flat();
  const city=(id,x,y,o={})=>part("tower",id,x,y,{w:44,d:40,h:50,m:"white",...o});
  const AFF=[[1/45,9/45],[9/45,1]]; // [그물][상황]
  const SIT=["길 하나가 막혔어요","중심 도시가 막혔어요"];
  const SMALL=1500, BIG=3000;
  const hubCost=(S)=>4*S.r*SMALL+S.d*BIG, dirCost=S=>4*S.d*SMALL;
  const DS=[150,300,600];
  return {id:"hubspoke",title:"배·기차·트럭, 그리고 허브",sub:"먼 길은 큰 차로 모아서, 가까운 길은 작은 차로 나눠요.",legend:EX,key:"허브 앤 스포크 배 기차 트럭 환적 운송 비용 허브",
    init:()=>({step:0,m:2,dist:1000,cg:0,vm:0,E:[],a:-1,tap:-1,n:10,net:0,r:60,d:1,sit:0,blk:100}),
    enter:S=>{ S.E=[]; S.a=-1; },
    changed:(S,k)=>{ if(k==="tap"){ const i=S.tap; if(S.a<0) S.a=i; else if(S.a===i) S.a=-1; else { const e=[Math.min(S.a,i),Math.max(S.a,i)]; if(!S.E.some(q=>q[0]===e[0]&&q[1]===e[1])) S.E.push(e); S.a=-1; } } },
    acts:{all:S=>{ S.E=PAIRS.map(p=>[...p]); S.a=-1; }, clear:S=>{ S.E=[]; S.a=-1; }},
    goals:[["배·기차·트럭의 장단점",0],["짐에 맞는 길 고르기",2],["선이 늘어나는 속도",3],["허브로 선 줄이기",4],["모아서 나르는 이득",5],["허브가 막히면",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["배·기차·트럭","3가지",0]]; if(s===1) return [["가장 싼 길",MD[best(m=>cs(m,S.dist))].n,1],["가장 빠른 길",MD[best(m=>tm(m,S.dist))].n,1]]; if(s===2) return [["짐",CARGO[S.cg][0],0],["고른 길",MD[S.vm].n,1]];
      if(s===3) return [["이은 선",S.E.length+" / 45개",1]]; if(s===4){ const n=S.n; return [["도시",n+"곳",0],["필요한 선",(S.net?n-1:n*(n-1)/2)+"개",1]]; }
      if(s===5) return [["곧장 가면",man(dirCost(S)),0],["허브를 거치면",man(hubCost(S)),1]]; if(s===6){ const a=AFF.map(r=>100-S.blk*r[S.sit]); return [["직접 잇기",Math.round(a[0])+"% 도착",0],["허브",Math.round(a[1])+"% 도착",1]]; } return [["허브","갈아타는 곳",0]]; },
    steps:[
      {n:"세 가지 길",k:"개념",h:"느려도 싼 길, 빨라도 비싼 길",
       b:`<p>짐은 <b>배, 기차, 트럭</b>이 나눠 날라요. 배는 느리지만 싸고 많이 실어요. 트럭은 빠르고 문 앞까지 가지만 비싸요.</p>${table(["길","속도","한 번에","1톤 1,000km"],[["배","약 25km/h","수만 톤","3만원"],["기차","약 50km/h","1,500톤","6만원"],["트럭","약 60km/h","20톤","12만원"]])}`,
       r:`숫자는 설명하려고 만든 예시예요. 나라와 길, 짐에 따라 많이 달라요.`,
       scene:()=>{ const B=[veh(0,"v0",-60,-175),veh(1,"v1",-60,0),veh(2,"v2",-60,175)]; return {B,L:[above(B[0],"배: 느리고 싸요"),above(B[1],"기차: 가운데예요"),above(B[2],"트럭: 빠르고 비싸요")],V:[[200,-175,0],[200,175,0],[-250,0,0]]}; }},
      {n:"거리 재기",k:"직접 해보기",h:"멀수록 누가 이길까요?",
       legend:"파랑은 시간, 노랑은 돈이에요. 숫자는 지어낸 예시예요.",
       b:`<p>20톤 짐을 옮겨요. 거리를 바꿔 보세요.</p>`,
       c:S=>{ const d=S.dist, f=best(m=>tm(m,d)), c=best(m=>cs(m,d)); return ctl(range("거리","dist",S.dist,200,3000,200,num(S.dist)+"km","200km","3,000km"))+table(["길","시간(파랑)","돈(노랑)"],[0,1,2].map(m=>[MD[m].n,hh(tm(m,d)),mw(cs(m,d))]))+`<p>가장 빠른 길은 <b>${MD[f].n}</b>, 가장 싼 길은 <b>${MD[c].n}</b>예요.</p>`; },
       r:`가까우면 배와 기차는 싣고 내리느라 손해예요. 마지막은 트럭이 이어 줘요.`,
       scene:S=>{ const d=S.dist, mt=Math.max(...[0,1,2].map(m=>tm(m,d))), mc=Math.max(...[0,1,2].map(m=>cs(m,d))), B=[], L=[]; [0,1,2].forEach(m=>{ const x=-200+m*200, p=part("pad","pd"+m,x,0,{w:140,d:84,h:6,text:MD[m].n}), a=part("bar","t"+m,x-34,0,{w:44,d:44,h:10+tm(m,d)/mt*150,m:"acc",grow:1}), b=part("bar","c"+m,x+34,0,{w:44,d:44,h:10+cs(m,d)/mc*150,m:"sun",grow:1}); B.push(p,{...a,z:6},{...b,z:6}); });
         const f=best(m=>tm(m,d)), c=best(m=>cs(m,d)); L.push(above(B[1+f*3],f===c?"빠르고 싸요":"가장 빨라요",{tone:"ok"})); if(f!==c) L.push(above(B[2+c*3],"가장 싸요",{tone:"sun"})); return {B,L,V:[[-200,0,200],[200,0,0]]}; }},
      {n:"짐 고르기",k:"직접 해보기",h:"어느 짐에 무엇이 맞을까요?",
       b:`<p>짐마다 중요한 것이 달라요. 짐과 길을 골라 맞는지 봐요.</p>`,
       c:S=>{ const [nm,,,why,fit]=CARGO[S.cg], f=fit[S.vm]; return ctl(picks("짐","cg",CARGO.map(c=>c[0]),S.cg)+picks("길","vm",MD.map(m=>m.n),S.vm))+`<p><b>${FIT[f]}.</b> ${why}</p>`; },
       r:`거리와 급한 정도에 따라 답이 달라져요. 여러 길을 이어 쓰는 경우도 많아요.`,
       scene:S=>{ const [nm,a,m,,fit]=CARGO[S.cg], f=fit[S.vm], it=part(a,"it",-250,0,{m,...(a==="drawers"?{w:80}:{})}), vs=[0,1,2].map(i=>veh(i,"v"+i,70,(i-1)*165,{w:[190,200,140][i],st:i===S.vm?"ok":"off"})); return {B:[it,...vs],L:[above(it,nm,{tone:"sun"}),...vs.map((v,i)=>above(v,MD[i].n+(i===S.vm?` · ${FIT[f]}`:""),{tone:i===S.vm?(f===2?"ok":f?"sun":"bad"):"mute"}))],W:[{p:[[-190,0,2],[-80,0,2],[-80,(S.vm-1)*165,2],[-30,(S.vm-1)*165,2]],tone:f===2?"acc":f?"sun":"bad",arrow:1}],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"선 긋기",k:"직접 해보기",h:"열 도시를 모두 이어 보세요",
       b:`<p>도시 10곳이 서로 짐을 주고받아요. 두 곳을 차례로 누르면 길이 이어져요.</p>`,
       c:S=>ctl(picks("이을 도시","tap",[...NM],S.a)+GAP+act("all","모두 긋기")+act("clear","지우기",1))+`<p>${S.E.length<45?`선이 <b>${S.E.length}개</b>예요. 모두 이으려면 10×9÷2 = <b>45개</b>가 필요해요.`:`<b>45개</b>예요! 도시가 하나 늘면 선이 10개 늘어요.`}</p>`,
       r:`길마다 도로와 기사가 필요해요. 도시가 늘면 선은 더 빨리 늘어요.`,
       scene:S=>{ const q=ring(10), B=q.map(([x,y],i)=>city("c"+i,x,y,{m:S.a===i?"sun":"white",hit:["tap",i]})), W=S.E.map(([i,j],k)=>({p:[[...q[i],2],[...q[j],2]],tone:k===S.E.length-1?"sun":"mute"})); return {B,L:B.map((b,i)=>above(b,NM[i],{tone:S.a===i?"sun":"mute"})),W,V:[[0,-240,0],[0,240,0],[-260,0,0],[260,0,0]]}; }},
      {n:"허브 두기",k:"직접 해보기",h:"한가운데를 거쳐 가요",
       b:`<p>가운데에 <b>허브</b>를 두고 다른 도시는 허브하고만 이어요. 도시 수와 방식을 바꿔 선이 몇 개인지 세 봐요.</p>`,
       c:S=>{ const n=S.n, a=n*(n-1)/2, b=n-1; return ctl(range("도시 수","n",S.n,3,10,1,n+"곳","3곳","10곳")+picks("잇는 방식","net",["서로 직접","허브로"],S.net))+`<p>직접 이으면 <b>${a}개</b>, 허브로 이으면 <b>${b}개</b>예요.${n>3?` 허브가 선을 ${a-b}개 줄여 줘요.`:" 셋뿐이면 차이가 작아요."}</p>`; },
       r:`택배 회사와 항공사가 허브를 쓰는 가장 큰 까닭이에요. 대신 허브를 거치느라 돌아가요.`,
       scene:S=>{ const n=S.n, q=ring(n-1,215), hub=S.net?part("hub","c0",0,0,{w:76,d:76,h:30,m:"sun",icon:"split"}):city("c0",0,0), B=[hub,...q.map(([x,y],i)=>city("c"+(i+1),x,y))], W=[]; if(S.net) q.forEach(([x,y])=>W.push({p:[[0,0,2],[x,y,2]],tone:"road",flow:go2(1.6,"sun",1)})); else { const all=[[0,0],...q]; all.forEach((a,i)=>all.slice(i+1).forEach(b=>W.push({p:[[...a,2],[...b,2]],tone:"mute"}))); } return {B,L:[above(hub,S.net?"허브":"가운데 도시",{tone:S.net?"sun":"mute"}),{id:"cnt",x:0,y:-240,z:0,dy:-30,text:`선 ${S.net?n-1:n*(n-1)/2}개`,tone:S.net?"ok":"bad"}],W,V:[[0,-250,0],[0,250,0],[-260,0,0],[260,0,0]]}; }},
      {n:"모아서 나르기",k:"직접 해보기",h:"돌아가도 모으면 이득일까요?",legend:"작은 차는 1km에 1,500원, 큰 차는 3,000원이라고 보고 계산했어요.",
       b:`<p>마을 네 곳의 짐을 먼 도시로 보내요. 곧장 갈까요, 허브에 모아 갈까요?</p>`,
       c:S=>{ const dc=dirCost(S), hc=hubCost(S), D=DS[S.d]; return ctl(picks("먼 도시까지","d",DS.map(v=>v+"km"),S.d)+GAP+range("허브까지 돌아가는 길","r",S.r,0,300,10,S.r+"km","0km","300km"))+`<p>곧장 <b>${man(dc)}</b>, 허브를 거치면 <b>${man(hc)}</b>이에요. ${hc<dc?`허브가 <b>${man(dc-hc)}</b> 싸요.`:hc===dc?"똑같아요.":"돌아가는 길이 너무 길어서 허브가 더 비싸요."}</p><p>돌아가는 길이 ${D/2}km보다 짧으면 허브가 이득이에요.</p>`; },
       r:`먼 길일수록 모으는 이득이 커요. 옮겨 싣는 비용도 따로 들어요.`,
       scene:S=>{ const dc=dirCost(S), hc=hubCost(S), t=seq(4,i=>city("t"+i,-290,-195+i*130,{w:40,d:36,h:44})), hub=part("hub","hb",-70,0,{w:76,d:76,h:30,m:"sun",icon:"split"}), big=part("logistics4Truck","bg",60,0,{w:140,d:62,h:62}), dst=city("ds",290,0,{w:56,d:52,h:70,m:"acc"}); return {B:[...t,hub,big,dst],L:[under(hub,"허브",{tone:"sun"}),above(dst,"먼 도시"),{id:"hc",x:60,y:0,z:62,dy:-34,text:`허브 거치기 ${man(hc)}`,tone:hc<dc?"ok":"bad"},{id:"dc",x:-290,y:-195,z:44,dy:-34,text:`곧장 가기 ${man(dc)}`,tone:hc<dc?"mute":"ok"}],W:[...t.map(b=>({...link(b,hub,{at:-180}),flow:go2(1.8,"sun",1)})),{...link(hub,dst),flow:go2(1.6,"acc",2)}],V:[[-300,-200,0],[-300,200,0],[300,0,0]]}; }},
      {n:"허브가 막히면",k:"직접 해보기",h:"한곳에 모인 만큼 위험해요",legend:"도시 열 곳의 짝 45쌍 가운데 영향을 받는 쌍의 비율로 어림했어요.",
       b:`<p>허브는 선을 줄이지만 짐이 모두 그곳을 지나요. 무엇이 얼마나 막혔는지 골라 봐요.</p>`,
       c:S=>{ const a=AFF.map(r=>100-S.blk*r[S.sit]); return ctl(picks("무슨 일이에요?","sit",SIT,S.sit)+GAP+range("얼마나 막혔나","blk",S.blk,0,100,10,S.blk+"%","괜찮아요","멈췄어요"))+`<p>직접 이은 도시는 짐이 <b>${Math.round(a[0])}%</b>, 허브로 이은 도시는 <b>${Math.round(a[1])}%</b> 도착해요. ${S.sit&&S.blk>=50?"허브가 멈추면 모든 짐이 멈춰요.":S.sit?"허브에서는 막힌 만큼 모두 늦어져요.":"허브 쪽이 더 많이 놓쳐요."}</p>`; },
       r:`그래서 큰 허브는 예비 길을 함께 두어요.`,
       scene:S=>{ const a=AFF.map(r=>100-S.blk*r[S.sit]), cx=[-190,190], B=[], W=[], hb=[]; cx.forEach((x,k)=>{ const q=ring(6,110).map(([px,py])=>[px+x,py]), c=k?part("hub","h"+k,x,0,{w:60,d:60,h:26,m:S.sit&&S.blk>=50?"bad":"sun",icon:"split"}):city("h"+k,x,0,{w:40,d:36,h:40,m:S.sit&&S.blk>=50?"bad":"white"}); hb.push(c); B.push(c,...q.map(([px,py],i)=>city(`n${k}_${i}`,px,py,{w:30,d:28,h:34}))); if(k) q.forEach(([px,py])=>W.push({p:[[x,0,2],[px,py,2]],tone:"mute"})); else q.forEach((p1,i)=>q.slice(i+1).forEach(p2=>W.push({p:[[...p1,2],[...p2,2]],tone:"mute"}))); const bar=part("bar","bar"+k,x,215,{w:70,d:44,h:6+a[k]*1.3,m:a[k]>80?"green":a[k]>40?"sun":"bad",grow:1}); B.push(bar); });
         return {B,L:[above(hb[0],"서로 이은 곳"),above(hb[1],"허브로 이은 곳"),...[0,1].map(k=>({id:"p"+k,x:cx[k],y:215,z:6+a[k]*1.3,dy:-30,text:Math.round(a[k])+"% 도착",tone:a[k]>80?"ok":a[k]>40?"sun":"bad"}))],W,V:[[-190,-110,0],[190,250,0],[-300,0,0],[300,0,0]]}; }},
      {n:"갈아타는 곳",k:"개념",h:"허브에서는 짐이 갈아타요",
       b:`<p>허브에서는 배에서 내린 짐을 기차로, 기차에서 내린 짐을 트럭으로 <b>갈아 실어요</b>(환적). 가는 곳별로 다시 분류하는 곳이기도 해요.</p><p>갈아타는 데 몇 시간에서 하루쯤 걸려요. 그래서 허브는 빨리 처리할수록 좋아요.</p>`,
       r:`가는 곳 근처까지는 큰 차가, 마지막은 작은 차가 이어 주는 모습이에요.`,
       scene:()=>{ const B=[veh(0,"s",-150,-170,{w:200}),veh(1,"t",-150,0,{w:200}),veh(2,"k",-150,170,{w:140}),part("hub","ha",150,-170,{w:76,d:76,h:30,m:"sun",icon:"split"}),part("hub","hb",150,0,{w:76,d:76,h:30,m:"sun",icon:"split"}),city("sh",150,170,{w:56,d:52,h:70,m:"acc"})]; return {B,L:[above(B[0],"배"),above(B[1],"기차"),above(B[2],"트럭"),above(B[3],"항만 허브"),above(B[4],"철도 허브"),above(B[5],"가게")],W:[{...link(B[3],B[4]),flow:go2(1.5,"sun",2)},{...link(B[4],B[5]),flow:go2(1.5,"sun",2)},{p:[[-30,-170,2],[100,-170,2]],tone:"road",flow:go2(1.8,"sun",1)},{p:[[-30,0,2],[100,0,2]],tone:"road",flow:go2(1.8,"sun",1)}],V:[[-300,0,0],[250,0,0]]}; }}
    ]};
})();

const ROUTESIM=(()=>{
  const MAPS=[
    [[-280,0],[-150,-140],[-130,110],[0,-60],[60,150],[130,-150],[220,40],[290,-110]],
    [[0,-180],[-250,-60],[-120,60],[-260,130],[40,-20],[150,120],[230,-60],[290,60]],
    [[0,0],[-240,-130],[-250,60],[-110,150],[120,-150],[250,-30],[140,130],[-20,-150]],
    [[-300,-150],[-150,-20],[-290,100],[-30,120],[-10,-140],[130,0],[260,-120],[270,110]]];
  const NM="가나다라마바사", SPEED=2, DWELL=4; // 1km에 2분, 집마다 4분
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])/50, km=v=>v.toFixed(1)+"km";
  const len=(m,ord)=>{ let t=0,p=0; for(const i of ord){ t+=dist(m[p],m[i]); p=i; } return t+dist(m[p],m[0]); };
  const nnSub=(m,ids)=>{ const left=[...ids], ord=[]; let p=0; while(left.length){ let bi=0; left.forEach((q,i)=>{ if(dist(m[p],m[q])<dist(m[p],m[left[bi]])) bi=i; }); p=left.splice(bi,1)[0]; ord.push(p); } return ord; };
  const nn=m=>nnSub(m,[1,2,3,4,5,6,7]);
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
  const PERMS=perms([1,2,3,4,5,6,7]);
  const bestOf=memo(mi=>{ let b=null,bl=1e9; for(const o of PERMS){ const l=len(MAPS[mi],o); if(l<bl-1e-9){ bl=l; b=o; } } return {ord:b,len:bl}; });
  // 규칙: 시간 약속(다 집은 25분 안), 적재 한도(4개), 냉장 짐(사 집은 45분 안)
  const run=(m,ord,tw,cap,cold)=>{ let t=0,p=0,c=0,l=0,ok=true; const path=[0]; for(const i of ord){ if(cap&&c===4){ t+=dist(m[p],m[0])*SPEED+10; l+=dist(m[p],m[0]); p=0; c=0; path.push(0); } t+=dist(m[p],m[i])*SPEED; l+=dist(m[p],m[i]); if(tw&&i===3&&t>25) ok=false; if(cold&&i===6&&t>45) ok=false; t+=DWELL; p=i; c++; path.push(i); } l+=dist(m[p],m[0]); path.push(0); return {ok,len:l,path,time:t+dist(m[p],m[0])*SPEED}; };
  const bestC=memo((tw,cap,cold)=>{ let b=null; for(const o of PERMS){ const r=run(MAPS[0],o,tw,cap,cold); if(r.ok&&(!b||r.len<b.len-1e-9)) b=r; } return b; });
  const pathW=(m,path,tone)=>({p:path.map(i=>[...m[i],2]),tone});
  const span=s=>s<60?num(s)+"초":s<3600?num(s/60)+"분":s<86400?num(s/3600)+"시간":s<31557600?num(s/86400)+"일":big(s/31557600)+"년";
  const fact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; };
  const house=(id,p,o={})=>part("tower",id,p[0],p[1],{w:40,d:36,h:44,m:"white",...o});
  const depot=(p,o={})=>part("tower","dp",p[0],p[1],{w:60,d:54,h:66,m:"acc",icon:"gear",...o});
  const stops=(m,col={})=>m.slice(1).map((p,i)=>house("h"+(i+1),p,{m:col[i+1]||"white"}));
  const V=[[-330,0,0],[330,0,0],[0,-200,0],[0,200,0]];
  const TG=[0,0,0,0,1,1,1];
  const grp=S=>[0,1].map(g=>nnSub(MAPS[3],[1,2,3,4,5,6,7].filter(i=>S.asg[i-1]===g)));
  const glen=(m,o)=>o.length?len(m,o):0;
  return {id:"route-sim",title:"배달 순서 짜기",sub:"집을 한 번씩 모두 들러 돌아오는 가장 짧은 길을 찾아봐요.",legend:EX,key:"배달 경로 외판원 가까운 이웃 최단 경로 적재 시간대",
    init:()=>({step:0,rt:[],tp:-1,nk:0,mp:0,vw:2,ns:8,tw:0,cap:0,cold:0,asg:[...TG],tg:-1}),
    enter:S=>{ S.rt=[]; S.nk=0; S.tp=-1; S.tg=-1; },
    changed:(S,k)=>{ if(k==="tp"){ const i=S.tp+1; if(S.tp>=0&&!S.rt.includes(i)) S.rt.push(i); S.tp=-1; } if(k==="tg"){ const i=S.tg; if(i>=0) S.asg[i]=S.asg[i]?0:1; S.tg=-1; } },
    acts:{undo:S=>{ S.rt.pop(); }, clear:S=>{ S.rt=[]; }, go:S=>{ S.nk=Math.min(7,S.nk+1); }, reset:S=>{ S.nk=0; }},
    goals:[["한 번씩 모두 들르기",0],["직접 길 그려 보기",1],["가까운 곳부터 가기",2],["최선과 견주기",3],["경우의 수가 폭발해요",4],["규칙이 늘면 어려워요",5],["트럭 두 대로 나누기",6]],
    hud:S=>{ const s=S.step, m=MAPS[0]; if(s===0) return [["들를 집","7곳",0]]; if(s===1) return [["고른 집",S.rt.length+" / 7곳",0],["지금까지",km(S.rt.reduce((t,i,k)=>t+dist(m[k?S.rt[k-1]:0],m[i]),0)),1]];
      if(s===2){ const o=nn(m).slice(0,S.nk); let t=0,p=0; for(const i of o){ t+=dist(m[p],m[i]); p=i; } if(S.nk===7) t+=dist(m[p],m[0]); return [["간 집",S.nk+" / 7곳",0],["지금까지",km(t),1]]; }
      if(s===3){ const mm=MAPS[S.mp], a=len(mm,nn(mm)), b=bestOf(S.mp).len; return [["가까운 곳부터",km(a),0],["최선",km(b),1]]; }
      if(s===4) return [["들를 집",S.ns+"곳",0],["가능한 순서",big(fact(S.ns))+"가지",1]];
      if(s===5){ const r=bestC(S.tw,S.cap,S.cold); return [["가장 짧은 길",r?km(r.len):"없어요",1],["지켜야 할 규칙",S.tw+S.cap+S.cold+"개",0]]; }
      if(s===6){ const g=grp(S).map(o=>glen(MAPS[3],o)); return [["트럭 1",km(g[0]),0],["트럭 2",km(g[1]),1]]; } return [["다음",'알고리즘 앱',0]]; },
    steps:[
      {n:"한 번씩",k:"개념",h:"트럭 한 대가 모든 집을 들러요",
       b:`<p>트럭 한 대가 물류센터에서 출발해 집 7곳을 <b>한 번씩</b> 들르고 돌아와요. 어떤 순서로 가야 길이 가장 짧을까요?</p><p>집이 몇 개 안 돼도 순서에 따라 길이 크게 달라져요.</p>`,
       r:`택배 기사와 배달 앱은 매일 이런 순서를 정해요. 길이 짧으면 기름과 시간이 줄어요.`,
       scene:()=>{ const m=MAPS[0], B=[depot(m[0]),...stops(m)]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,NM[i],{tone:"mute"}))],W:[pathW(m,[0,1,2,3,4,5,6,7,0],"mute")],V}; }},
      {n:"직접 그리기",k:"직접 해보기",h:"집을 눌러 길을 그려 보세요",
       b:`<p>집을 누른 순서대로 트럭이 가요. 7곳을 모두 누르면 돌아오는 길까지 합쳐 길이가 나와요. 가장 짧게 만들어 봐요.</p>`,
       c:S=>{ const m=MAPS[0], full=S.rt.length===7, l=len(m,S.rt)-(full?0:dist(m[S.rt.at(-1)||0],m[0])); return ctl(picks("다음에 들를 집","tp",[...NM],-1)+GAP+act("undo","한 곳 되돌리기")+act("clear","다시",1))+`<p>${!S.rt.length?"집을 눌러 보세요.":full?`돌아오는 길까지 <b>${km(len(m,S.rt))}</b>예요. 다른 순서로도 해 봐요.`:`지금까지 <b>${km(l)}</b>이에요. ${7-S.rt.length}곳 남았어요.`}</p>`; },
       r:`1km는 이 그림에서 50칸이에요. 지어낸 지도예요.`,
       scene:S=>{ const m=MAPS[0], col={}; S.rt.forEach(i=>col[i]="acc"); const B=[depot(m[0]),...m.slice(1).map((p,i)=>house("h"+(i+1),p,{m:col[i+1]||"white",hit:["tp",i]}))], path=[0,...S.rt,...(S.rt.length===7?[0]:[])]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,S.rt.includes(i+1)?String(S.rt.indexOf(i+1)+1):NM[i],{tone:S.rt.includes(i+1)?"sun":"mute"}))],W:path.length>1?[pathW(m,path,"sun")]:[],V}; }},
      {n:"가까운 곳부터",k:"직접 해보기",h:"늘 가장 가까운 집으로 가요",
       b:`<p>쉬운 방법이 있어요. 지금 있는 곳에서 <b>가장 가까운 집</b>으로 계속 가는 거예요. 버튼으로 한 집씩 가 봐요.</p>`,
       c:S=>{ const m=MAPS[0], o=nn(m); let t=0,p=0; for(const i of o.slice(0,S.nk)){ t+=dist(m[p],m[i]); p=i; } const end=S.nk===7; if(end) t+=dist(m[p],m[0]); return ctl(act("go",end?"다 갔어요":"한 집 가기")+act("reset","처음부터",1))+`<p>${!S.nk?"물류센터에서 가장 가까운 집부터 가요.":end?`돌아오기까지 <b>${km(t)}</b>예요. 앞에서 직접 그린 길과 견주어 봐요.`:`${NM[o[S.nk-1]-1]}에 닿았어요. 지금까지 <b>${km(t)}</b>예요.`}</p>`; },
       r:`이런 방법을 가까운 이웃 방법이라고 해요. 빠르고 쉽지만 최선이라는 보장은 없어요.`,
       scene:S=>{ const m=MAPS[0], o=nn(m).slice(0,S.nk), col={}; o.forEach(i=>col[i]="acc"); const B=[depot(m[0]),...stops(m,col)]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,o.includes(i+1)?String(o.indexOf(i+1)+1):NM[i],{tone:o.includes(i+1)?"sun":"mute"}))],W:o.length?[pathW(m,[0,...o,...(S.nk===7?[0]:[])],"sun")]:[],V}; }},
      {n:"최선과 견주기",k:"직접 해보기",h:"모든 순서를 다 재 봤어요",legend:SIM,
       b:`<p>집이 7곳이면 순서가 <b>5,040가지</b>예요. 컴퓨터로 모두 재서 진짜 가장 짧은 길을 찾았어요. 지도를 바꿔 가며 견줘 봐요.</p>`,
       c:S=>{ const mm=MAPS[S.mp], a=len(mm,nn(mm)), b=bestOf(S.mp).len, g=(a/b-1)*100; return ctl(picks("지도","mp",["가","나","다","라"],S.mp)+picks("보기","vw",["가까운 곳부터","최선","둘 다"],S.vw))+`<p>가까운 곳부터는 <b>${km(a)}</b>, 최선은 <b>${km(b)}</b>예요. ${g<.05?"이 지도에서는 둘이 같아요.":`${Math.round(g)}% 더 길어요.`}</p>`; },
       r:`지도에 따라 같을 때도, 꽤 차이 날 때도 있어요. 쉬운 방법이 늘 최선은 아니라는 뜻이에요.`,
       scene:S=>{ const m=MAPS[S.mp], B=[depot(m[0]),...stops(m)], W=[]; if(S.vw!==1) W.push(pathW(m,[0,...nn(m),0],"bad")); if(S.vw!==0) W.push(pathW(m,[0,...bestOf(S.mp).ord,0],"acc")); return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,NM[i],{tone:"mute"}))],W,V}; }},
      {n:"집이 늘면",k:"직접 해보기",h:"경우의 수가 폭발해요",legend:"1초에 1,000만 가지를 잰다고 보고 계산했어요.",
       b:`<p>들를 집이 하나 늘 때마다 순서의 수는 그 수만큼 곱해져요. 집 수를 늘려 모든 순서를 재는 데 얼마나 걸리는지 봐요.</p>`,
       c:S=>{ const n=S.ns, f=fact(n); return ctl(range("들를 집","ns",S.ns,4,20,1,n+"곳","4곳","20곳"))+`<p>순서는 <b>${big(f)}가지</b>예요. 모두 재면 <b>${span(f/1e7)}</b> 걸려요.${n>=15?" 이제는 기다릴 수 없어요.":n>=11?" 점점 오래 걸려요.":" 아직은 순식간이에요."}</p>`; },
       r:`그래서 큰 배달 회사는 모든 경우를 재지 않고, 꽤 좋은 길을 빨리 찾는 방법을 써요.`,
       scene:S=>{ const v=seq(17,i=>Math.log10(fact(i+4))), B=chart(v,{sp:36,w:28,d:50,unit:8,id:"f",lag:12,tone:i=>i+4===S.ns?"sun":"acc"}); return {B,L:[above(B[S.ns-4],`${S.ns}곳 → ${big(fact(S.ns))}가지`,{tone:"sun"})]}; }},
      {n:"규칙 더하기",k:"직접 해보기",h:"지켜야 할 규칙이 늘어요",legend:SIM,
       b:`<p>실제 배달에는 규칙이 붙어요. 하나씩 켜고 규칙을 지키는 가장 짧은 길을 봐요.</p>`,
       c:S=>{ const r=bestC(S.tw,S.cap,S.cold), b0=bestOf(0).len; return ctl(picks("다 집은 25분 안에","tw",["없음","지켜요"],S.tw)+picks("트럭에 4개만 실어요","cap",["없음","지켜요"],S.cap)+picks("바 집 냉장 짐은 45분 안에","cold",["없음","지켜요"],S.cold))+`<p>${r?`가장 짧은 길은 <b>${km(r.len)}</b>이에요. ${r.len>b0+.05?`규칙이 없을 때보다 <b>${km(r.len-b0)}</b> 길어요.`:"규칙이 없을 때와 같아요."}`:"지키는 길이 없어요. 트럭이 더 필요해요."}</p>`; },
       r:`규칙이 붙을수록 계산이 어려워지고 길도 길어져요.`,
       scene:S=>{ const m=MAPS[0], r=bestC(S.tw,S.cap,S.cold), B=[depot(m[0]),...stops(m,{3:S.tw?"sun":"white",6:S.cold?"acc":"white"})]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,NM[i]+(i===2&&S.tw?" 25분":"")+(i===5&&S.cold?" 45분":""),{tone:(i===2&&S.tw)||(i===5&&S.cold)?"sun":"mute"}))],W:r?[pathW(m,r.path,"acc")]:[],V}; }},
      {n:"트럭 두 대",k:"직접 해보기",h:"집을 두 대에 나눠 줘요",
       b:`<p>트럭이 두 대면 집을 나눠 가질 수 있어요. 집을 누르면 다른 트럭으로 바뀌어요. 가장 오래 달리는 트럭의 길을 줄여 봐요.</p>`,
       c:S=>{ const m=MAPS[3], g=grp(S).map(o=>glen(m,o)), one=len(m,nn(m)), mx=Math.max(...g); return ctl(picks("트럭을 바꿀 집","tg",[...NM],-1))+`<p>트럭 1은 <b>${km(g[0])}</b>, 트럭 2는 <b>${km(g[1])}</b>이에요. ${mx<one?`한 대로 갈 때(${km(one)})보다 가장 긴 길이 <b>${Math.round((1-mx/one)*100)}%</b> 짧아요.`:"아직 한 대로 갈 때보다 짧지 않아요."}</p>`; },
       r:`합계 길이는 오히려 늘 수 있어요. 대신 모두 일찍 끝나요. 무엇을 아끼고 싶은지가 중요해요.`,
       scene:S=>{ const m=MAPS[3], g=grp(S), B=[depot(m[0]),...m.slice(1).map((p,i)=>house("h"+(i+1),p,{m:S.asg[i]?"sun":"acc",hit:["tg",i]}))]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,NM[i],{tone:"mute"}))],W:g.map((o,k)=>o.length?pathW(m,[0,...o,0],k?"sun":"acc"):null).filter(Boolean),V}; }},
      {n:"알고리즘",k:"개념",h:"컴퓨터는 어떻게 찾을까요?",
       b:`<p>이렇게 모든 집을 한 번씩 도는 문제는 컴퓨터 과학에서 아주 유명해요. 좋은 길을 빨리 찾는 방법은 알고리즘 앱의 <b>‘모두 들르는 길’</b>에서 자세히 배워요.</p>`,
       r:`집이 많으면 최선을 구하기는 어려워서, 꽤 좋은 길을 빨리 찾는 방법을 널리 써요.`,
       scene:()=>{ const m=MAPS[1], B=[depot(m[0]),...stops(m)]; return {B,L:[above(B[0],"물류센터"),...B.slice(1).map((b,i)=>above(b,NM[i],{tone:"mute"}))],W:[pathW(m,[0,...bestOf(1).ord,0],"acc")],V}; }}
    ]};
})();

const LASTMILE=(()=>{
  const VH=["큰 트럭","중형 밴","오토바이·자전거"], VS=[[150,64,66],[110,50,52],[64,34,38]], LEG=["공장에서 센터까지 400km","센터에서 동네까지 40km","동네에서 문 앞까지 2km"];
  const WHY=["멀고 짐이 많아서 큰 트럭이 맞아요.","동네 길에는 중간 크기 밴이 맞아요.","좁은 골목과 한 집 배달에는 작은 탈것이 맞아요."];
  const HOUR=24000, MPK=3; // 1시간에 24,000원(차와 사람), 1km에 3분
  const DEN=[1,5,20,100,500,2000,10000], SPC=[190,160,140,120,100,90,80];
  const spacing=i=>1/Math.sqrt(DEN[i]), perStop=(i,dw)=>dw+1.3*spacing(i)*MPK, stopsDay=(i,dw)=>480/perStop(i,dw), won=v=>num(v)+"원";
  const BAGS=[["얇은 가방",2],["두꺼운 가방",5],["가방과 냉매팩",9]], LIM=10, T0=4;
  const temp=(ot,tau,t)=>ot-(ot-T0)*Math.exp(-t/tau), limit=(ot,tau)=>ot<=LIM?Infinity:tau*Math.log((ot-T0)/(ot-LIM));
  const WINS=[8,4,2,1];
  const win=memo(w=>{ const r=rng(11), H=seq(100,()=>{ const s=r()*(8-w)*60; return {x:r()*12,y:r()*12,s,e:s+w*60,done:0}; }); let t=0,px=6,py=6,n=0,wait=0; for(;;){ let b=null,bt=1e9,bd=1e9; for(const h of H){ if(h.done) continue; const d=Math.hypot(h.x-px,h.y-py), a=t+d*2.4, st=Math.max(a,h.s); if(st<=h.e&&(st<bt-1e-9||(Math.abs(st-bt)<1e-9&&d<bd))){ b=h; bt=st; bd=d; } } if(!b||bt>480) break; wait+=bt-(t+bd*2.4); b.done=1; t=bt+3; px=b.x; py=b.y; n++; } return {n,wait}; });
  const legs=S=>[S.l0,S.l1,S.l2];
  const hrs=h=>h===Infinity?"끝없이":(Math.round(h*10)/10)+"시간";
  return {id:"lastmile",title:"마지막 구간이 가장 비싸요",sub:"문 앞까지 가는 마지막 몇 킬로미터에 시간과 돈이 가장 많이 들어요.",legend:EX,key:"라스트마일 배달 밀도 부재중 사물함 보냉 가방 시간 약속",
    init:()=>({step:0,l0:0,l1:0,l2:0,dw:3,dk:10,den:2,ab:20,mode:0,k:10,ot:30,bag:1,wt:2,wi:1}),
    goals:[["구간마다 맞는 차 고르기",0],["한 집 배달 계산",1],["집이 흩어지면",2],["부재중의 비용",3],["사물함으로 모으기",4],["차가운 짐 버티기",5],["시간 약속",6]],
    hud:S=>{ const s=S.step; if(s===0){ const n=legs(S).filter((v,i)=>v===i).length; return [["맞춘 구간",n+" / 3",1]]; } if(s===1){ const t=S.dw+S.dk/10*MPK; return [["한 집 시간",num1(t)+"분",0],["한 집 배달비",won(t/60*HOUR),1]]; }
      if(s===2) return [["하루 배달",num(stopsDay(S.den,3))+"집",0],["한 집 배달비",won(HOUR*8/stopsDay(S.den,3)),1]]; if(s===3){ const v=1/(1-S.ab/100); return [["한 집 방문",num1(v)+"번",0],["한 집 배달비",won(2500*v),1]]; }
      if(s===4){ const n=S.mode?Math.ceil(60/S.k):60; return [["정차",n+"곳",0],["걸리는 시간",num1(n*(S.mode?10:5)/60)+"시간",1]]; }
      if(s===5){ const t=BAGS[S.bag][1], x=temp(S.ot,t,S.wt); return [["가방 안",num1(x)+"℃",x>LIM?1:0],["버티는 시간",hrs(limit(S.ot,t)),0]]; } if(s===6){ const a=win(WINS[S.wi]); return [["하루 배달",a.n+"집",1],["약속 시간대",WINS[S.wi]+"시간",0]]; }
      return [["마지막 구간","절반쯤",1]]; },
    steps:[
      {n:"이어 달리기",k:"직접 해보기",h:"구간마다 맞는 탈것을 골라요",
       b:`<p>물건은 한 대로 오지 않고 <b>이어 달리기</b>를 해요. 구간마다 맞는 탈것을 골라 봐요.</p>`,
       c:S=>{ const v=legs(S), n=v.filter((x,i)=>x===i).length, w=v.findIndex((x,i)=>x!==i); return ctl(LEG.map((t,i)=>picks(t,"l"+i,VH,v[i])).join(""))+`<p>${n===3?"<b>모두 맞아요!</b> 멀수록 큰 차, 가까울수록 작은 탈것이에요.":`${n}구간 맞았어요. ${LEG[w]}: ${WHY[w]}`}</p>`; },
       r:`한 번에 나르는 짐이 많을수록 짐 하나의 값이 싸져요. 문 앞에서는 그 이점이 사라져요.`,
       scene:S=>{ const v=legs(S), X=[-270,-90,90,270], nd=[part("tower","n0",X[0],-60,{w:56,d:50,h:80}),part("hub","n1",X[1],-60,{w:70,d:70,h:30,icon:"split"}),part("tower","n2",X[2],-60,{w:44,d:40,h:56,m:"acc"}),part("tower","n3",X[3],-60,{w:36,d:32,h:44,m:"sun"})], vs=v.map((k,i)=>part("logistics4Truck","v"+i,(X[i]+X[i+1])/2,110,{w:VS[k][0],d:VS[k][1],h:VS[k][2],m:i===k?"steel":"white",cab:i===k?"green":"bad"}));
         return {B:[...nd,...vs],L:[above(nd[0],"공장"),above(nd[1],"지역 센터"),above(nd[2],"동네"),above(nd[3],"문 앞"),...vs.map((b,i)=>({...above(b,VH[v[i]],{tone:i===v[i]?"ok":"bad"}),dy:-30}))],W:[0,1,2].map(i=>({...link(nd[i],nd[i+1]),flow:go2(1.6,i===v[i]?"green":"bad",1)})),V:[[-330,-60,0],[330,-60,0],[0,150,0]]}; }},
      {n:"한 집 배달",k:"직접 해보기",h:"차에서 내리는 시간이 커요",
       b:`<p>한 집에 드는 시간은 <b>달리는 시간 + 서 있는 시간</b>이에요. 시속 20km로 달리고, 차와 사람에 1시간 2만 4천 원이 든다고 해 봐요.</p>`,
       c:S=>{ const tr=S.dk/10*MPK, t=S.dw+tr; return ctl(range("서 있는 시간","dw",S.dw,1,8,1,S.dw+"분","1분","8분")+range("집 사이 거리","dk",S.dk,2,30,2,(S.dk/10).toFixed(1)+"km","0.2km","3km"))+`<p>달리기 ${num1(tr)}분 + 서 있기 ${S.dw}분 = <b>${num1(t)}분</b>, 한 집에 <b>${won(t/60*HOUR)}</b>이에요. 서 있는 시간이 ${Math.round(S.dw/t*100)}%예요.</p>`; },
       r:`주차할 곳 찾기, 계단 오르기, 초인종 누르기가 모두 서 있는 시간이에요.`,
       scene:S=>{ const tr=S.dk/10*MPK, t=S.dw+tr, tk=part("logistics4Truck","tk",-210,0), a=part("bar","bt",10,0,{w:56,d:50,h:8+tr*14,m:"acc",grow:1}), b=part("bar","bd",130,0,{w:56,d:50,h:8+S.dw*14,m:"sun",grow:1}), hs=part("tower","hs",270,0,{w:44,d:40,h:56}); return {B:[tk,a,b,hs],L:[above(tk,`한 집 ${num1(t)}분`,{tone:"sun"}),above(a,`달리기 ${num1(tr)}분`),under(b,`서 있기 ${S.dw}분`,{tone:"sun"}),above(hs,"문 앞",{tone:"mute"})],V:[[-290,0,0],[300,0,0],[70,0,170]]}; }},
      {n:"흩어진 집",k:"직접 해보기",h:"집이 멀수록 비싸져요",
       b:`<p>같은 8시간을 일해도 집이 <b>촘촘하면</b> 많이 돌고, <b>흩어져 있으면</b> 적게 돌아요. 1㎢에 사는 집 수를 바꿔 봐요.</p>`,
       c:S=>{ const n=stopsDay(S.den,3), sp=spacing(S.den)*1000; return ctl(range("1㎢에 사는 집","den",S.den,0,6,1,num(DEN[S.den])+"집","시골","아파트 단지"))+`<p>집 사이는 약 <b>${sp>=100?num(sp):num1(sp)}m</b>예요. 하루 <b>${num(n)}집</b>을 돌고, 한 집에 <b>${won(HOUR*8/n)}</b>이에요.</p>`; },
       r:`한 집에서 3분을 서 있고 길을 1.3배 돌아간다고 본 어림이에요. 실제는 도시마다 달라요.`,
       scene:S=>{ const sp=SPC[S.den], hs=seq(9,i=>part("tower","h"+i,40+((i%3)-1)*sp,(Math.floor(i/3)-1)*sp,{w:34,d:30,h:42})), tk=part("logistics4Truck","tk",-300,0,{w:110,d:48,h:50}); return {B:[tk,...hs],L:[above(tk,`하루 ${num(stopsDay(S.den,3))}집`,{tone:"sun"}),above(hs[4],"집",{tone:"mute"})],W:[{p:[[-240,0,2],[40-sp,0,2]],tone:"road",flow:go2(1.8,"sun",1)}],V:[[-340,0,0],[40+sp,sp,0],[40+sp,-sp,0]]}; }},
      {n:"부재중",k:"직접 해보기",h:"아무도 없으면 다시 와야 해요",
       b:`<p>집에 아무도 없으면 짐을 못 줘요. 다음 날 <b>다시 가야</b> 해요. 한 번 가는 데 2,500원이라고 해 봐요.</p>`,
       c:S=>{ const p=S.ab/100, v=1/(1-p); return ctl(range("집에 없는 비율","ab",S.ab,0,50,5,S.ab+"%","0%","50%"))+`<p>한 집에 평균 <b>${num1(v)}번</b> 가요. 짐 1,000개면 첫 방문에 ${num(S.ab*10)}개를 못 주고, 늘어난 비용은 <b>${won((v-1)*2500*1000)}</b>이에요.</p>`; },
       r:`가는 횟수는 1÷(받는 비율)로 어림했어요. 그래서 문 앞 보관함과 시간 약속이 널리 쓰여요.`,
       scene:S=>{ const n=Math.round(S.ab/10), hs=seq(10,i=>part("tower","h"+i,-260+(i%5)*130,(Math.floor(i/5)-.5)*140,{w:50,d:46,h:60,st:i<n?"off":"ok",icon:i<n?"x":undefined})); return {B:hs,L:[{id:"ab",x:0,y:0,z:80,dy:-60,text:`첫 방문에 못 받는 집 ${n} / 10`,tone:n?"bad":"ok"}],V:[[-290,-100,0],[290,100,0]]}; }},
      {n:"사물함",k:"직접 해보기",h:"한곳에 모아 두면 덜 서요",
       b:`<p>집 60곳의 짐을 한 곳에 모은 <b>사물함</b>에 넣어요. 집 앞은 한 곳에 5분, 사물함은 짐을 많이 넣어서 10분이라고 해요.</p>`,
       c:S=>{ const n=S.mode?Math.ceil(60/S.k):60, t=n*(S.mode?10:5)/60; return ctl(picks("배달 방식","mode",["집 앞까지","사물함에 모으기"],S.mode)+(S.mode?range("사물함 하나에 모이는 집","k",S.k,2,20,2,S.k+"집","2집","20집"):""))+`<p>정차 <b>${n}곳</b>, 걸리는 시간 <b>${num1(t)}시간</b>이에요. ${S.mode?"대신 받는 사람이 직접 가지러 가야 해요.":"모든 집에 하나씩 가요."}</p>`; },
       r:`픽업 지점과 사물함은 서 있는 시간을 줄여요. 대신 받는 사람의 수고가 늘어요.`,
       scene:S=>{ const n=S.mode?Math.ceil(60/S.k):60, m=Math.min(5,n), tk=part("logistics4Truck","tk",-260,-120,{w:120,d:52,h:56}), it=seq(m,i=>S.mode?part("drawers","d"+i,-260+i*130,70,{w:84,d:50,h:80,m:"sun"}):part("tower","d"+i,-260+i*130,70,{w:44,d:40,h:56})); return {B:[tk,...it],L:[above(tk,`정차 ${n}곳`,{tone:"sun"}),...(n>5?[{id:"mr",x:140,y:70,z:0,dy:30,text:"… 더 있어요",tone:"mute"}]:[])],W:it.map(b=>({p:[[-200,-120,2],[b.x+b.w/2,-120,2],[b.x+b.w/2,b.y-8,2]],tone:"road",flow:go2(2,"sun",1)})),V:[[-330,-130,0],[330,110,0]]}; }},
      {n:"차갑게 두기",k:"직접 해보기",h:"문 앞에서 몇 시간 버틸까요?",legend:"냉장 허용을 10℃ 이하로 본 예시예요. 실제 기준은 물건마다 달라요.",
       b:`<p>4℃로 출발한 딸기가 문 앞에서 서서히 따뜻해져요.</p>`,
       c:S=>{ const tau=BAGS[S.bag][1], x=temp(S.ot,tau,S.wt), lm=limit(S.ot,tau); return ctl(range("바깥 기온","ot",S.ot,15,35,5,S.ot+"℃","15℃","35℃")+picks("가방","bag",["얇은","두꺼운","냉매팩"],S.bag)+range("기다린 시간","wt",S.wt,0,8,1,S.wt+"시간","0시간","8시간"))+`<p>${S.wt}시간 뒤 <b>${num1(x)}℃</b>, ${x>LIM?"범위 밖":"범위 안"}. 버티는 시간 <b>${hrs(lm)}</b>.</p>`; },
       r:`먹어도 되는지는 기준에 따라 확인해요.`,
       scene:S=>{ const tau=BAGS[S.bag][1], d=seq(9,i=>Math.min(1,temp(S.ot,tau,i)/40)), x=temp(S.ot,tau,S.wt), bad=x>LIM, mo=part("monitor","mo",90,0,{w:210,d:60,h:150,data:d,st:bad?"bad":"ok"}), pk=part("pack","pk",-210,0,{w:70,d:60,h:50,m:bad?"bad":"green",text:"딸기"}); return {B:[pk,mo],L:[above(pk,`${S.wt}시간 뒤 ${num1(x)}℃`,{tone:bad?"bad":"ok"}),above(mo,"0~8시간의 온도",{tone:"mute"}),under(pk,BAGS[S.bag][0],{tone:"sun"})],W:[{...link(pk,mo),flow:go2(2,bad?"bad":"green",1)}],V:[[-260,0,0],[220,0,170]]}; }},
      {n:"약속 시간대",k:"직접 해보기",h:"시간 약속이 짧을수록 덜 돌아요",legend:SIM,
       b:`<p>집 100곳이 각자 정한 시간대에만 받을 수 있어요. 트럭 한 대가 8시간 동안 가까운 집부터 돌아요. 시간대가 짧으면 기다려야 해요.</p>`,
       c:S=>{ const a=win(WINS[S.wi]); return ctl(picks("약속 시간대","wi",WINS.map(w=>w+"시간"),S.wi))+`<p>하루 <b>${a.n}집</b>을 돌고, 기다린 시간은 ${num(a.wait)}분이에요. 한 집에 <b>${won(HOUR*8/Math.max(1,a.n))}</b>이에요.</p>`; },
       r:`그래서 ‘오늘 중 도착’보다 ‘한 시간 안 도착’이 더 비싸요. 시간대를 고르게 하면 값을 줄일 수 있어요.`,
       scene:S=>{ const v=WINS.map(w=>win(w).n), B=chart(v,{sp:120,w:70,d:60,unit:2.3,id:"w",lag:60,tone:i=>i===S.wi?"sun":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${WINS[i]}시간 · ${v[i]}집`,{tone:i===S.wi?"sun":"mute"}))}; }},
      {n:"비용 나누기",k:"개념",h:"가장 비싼 곳은 문 앞이에요",legend:"숫자는 설명하려고 만든 예시예요. 나라와 물건마다 달라요.",
       b:`<p>한 상자의 배달비를 구간별로 나눠 보면 <b>마지막 구간</b>이 가장 큰 몫이에요. 짐 하나를 따로 주고 서 있는 시간이 길기 때문이에요.</p>`,
       r:`그래서 사물함, 묶음 배달, 시간대 고르기처럼 마지막 구간을 줄이는 방법이 많이 나와요.`,
       scene:()=>{ const v=[["장거리",400],["센터",300],["동네",200],["마지막",900]], B=chart(v.map(a=>a[1]),{sp:130,w:80,d:70,unit:.17,id:"s",lag:80,tone:i=>i===3?"bad":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${v[i][0]} ${num(v[i][1])}원`,{tone:i===3?"bad":"mute"}))}; }}
    ]};
})();

const RETURNS=(()=>{
  const CAT=[["옷·신발",20],["전자제품",8],["책",3],["식품",1]], DEST=["다시 팔기","고쳐 팔기","기부","재활용"], DM=["green","sun","violet","teal"];
  const ITEM=[["새 옷",0,"새것 그대로라 곧바로 팔 수 있어요."],["단추 빠진 옷",1,"조금 고치면 팔 수 있어요."],["헌 책",2,"낡았지만 쓸 수 있어 기부가 좋아요."],["고장 난 선풍기",3,"쓸 수 없으니 재료로 되살려요."]];
  const OUT=2500, RET=5500, LOSS=[0,.2,.4], LN=["새것 같아요","뜯었어요","흠집이 있어요"];
  const STEPS=["번호 읽어 확인하기","겉모습 살펴보기","구성품과 작동 확인","등급 매기기","갈 곳 정하기"], SH=[2,4,0,3,1];
  const IT6=[["입던 옷","pack","card"],["밀봉된 과자","pack","sun"],["냉장 우유","pack","white"],["냉장 보관 약","pack","violet"]], REC=["온도 기록 없음","기록이 범위 안","기록이 범위 밖"];
  const VER=[["다시 팔 수 있어요","green"],["확인이 필요해요","sun"],["폐기해요","bad"]];
  const verdict=(i,r)=>i===0?0:i===1?(r===2?1:0):(r===1?1:2);
  const WHY6=[["온도와 상관없이 검사 뒤에 다시 팔 수 있어요.","온도와 상관없이 검사 뒤에 다시 팔 수 있어요.","온도와 상관없이 검사 뒤에 다시 팔 수 있어요."],["밀봉이고 기한이 남았으면 괜찮아요.","밀봉이고 기한이 남았으면 괜찮아요.","너무 뜨거웠을 수 있어요. 기준에 따라 확인해요."],["온도를 몰라서 안전하다고 할 수 없어요.","범위 안이어도 점검 기준에 따라 확인해요.","범위 밖이니 쓰지 않고 폐기해요."],["겉으로는 효과가 안 보여요. 기록이 없으면 쓰지 않아요.","범위 안이어도 점검 기준에 따라 확인해요.","범위 밖이니 쓰지 않고 폐기해요."]];
  const BASE=25, MUL=[.8,.9,.9], COST=5500;
  const rate=S=>BASE*(S.t0?MUL[0]:1)*(S.t1?MUL[1]:1)*(S.t2?MUL[2]:1);
  const won=v=>num(v)+"원";
  return {id:"returns",title:"되돌아오는 물건",sub:"보내는 길만큼 되돌아오는 길도 중요해요. 돌아온 물건은 어디로 갈까요?",legend:EX,key:"반품 역물류 재판매 검사 환불 재활용",
    init:()=>({step:0,cat:0,ord:1000,it:0,ds:0,pr:5,cd:0,sq:-1,nx:0,bad:0,i6:0,rc:0,t0:0,t1:0,t2:0,rr:20,bx:0}),
    enter:S=>{ S.nx=0; S.bad=0; S.sq=-1; },
    changed:(S,k)=>{ if(k==="sq"){ const v=SH[S.sq]; if(v===S.nx) S.nx++; else S.bad++; S.sq=-1; } },
    acts:{reset:S=>{ S.nx=0; S.bad=0; S.sq=-1; }},
    goals:[["돌아오는 길 그림",0],["반품이 얼마나 생길까",1],["돌아온 물건이 가는 곳",2],["보내는 길보다 비싼 까닭",3],["검사 순서",4],["식품과 약은 되돌릴 수 없어요",5],["반품 줄이기",6],["반품의 환경 비용",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["돌아오는 곳","4가지",0]]; if(s===1){ const r=CAT[S.cat][1]; return [["반품 비율",r+"%",0],["돌아오는 짐",num(S.ord*r/100)+"개",1]]; } if(s===2) return [["고른 곳",DEST[S.ds],S.ds===ITEM[S.it][1]?1:0]];
      if(s===3){ const g=S.pr*10000*(1-LOSS[S.cd])-RET; return [["보낼 때",won(OUT),0],["돌아올 때",won(RET),1],["다시 팔아 남는 돈",won(g),g<0?1:0]]; }
      if(s===4) return [["맞춘 순서",S.nx+" / 5",1],["틀린 횟수",S.bad+"번",0]]; if(s===5){ const v=verdict(S.i6,S.rc); return [["판단",VER[v][0],1]]; }
      if(s===6) return [["반품 비율",num1(rate(S))+"%",1],["1,000건 중",num(rate(S)*10)+"건",0]]; return [["돌아오는 짐",num(1e4*S.rr/100)+"개",0],["버려지는 포장",num1(1e4*S.rr/100*.4*(S.bx?.2:1))+"kg",1]]; },
    steps:[
      {n:"돌아오는 길",k:"개념",h:"산 물건이 다시 돌아와요",
       b:`<p>사람들은 산 물건을 마음에 안 들면 돌려보내요. 이렇게 거꾸로 오는 흐름을 <b>반품 물류</b>라고 해요.</p><p>돌아온 물건은 센터에서 살펴본 뒤 갈 곳이 정해져요.</p>`,
       r:`보내는 길은 큰 차로 묶어 나르지만, 돌아오는 짐은 낱개로 와서 다루기 어려워요.`,
       scene:()=>{ const h=part("tower","hm",-300,0,{w:44,d:40,h:56,m:"acc"}), t=part("logistics4Truck","tk",-120,0,{w:120,d:52,h:56,m:"white"}), c=part("hub","ct",50,0,{w:80,d:80,h:30,m:"sun",icon:"loop"}), P=DEST.map((d,i)=>part("pad","p"+i,250,(i-1.5)*100,{w:110,d:70,h:8,m:DM[i],text:d})); return {B:[h,t,c,...P],L:[above(h,"집"),above(c,"반품 센터"),above(t,"거두러 와요",{tone:"mute"})],W:[{...link(c,h),flow:go2(1.8,"bad",2)},...P.map(p=>({...link(c,p,{at:150}),flow:go2(2,"sun",1)}))],V:[[-330,0,0],[330,0,0],[0,-200,0],[0,200,0]]}; }},
      {n:"얼마나 올까",k:"직접 해보기",h:"물건마다 돌아오는 비율이 달라요",
       b:`<p>온라인으로 산 물건이 돌아오는 비율은 물건마다 달라요. 입어 봐야 아는 옷은 많고, 식품은 적어요.</p>`,
       c:S=>{ const [n,r]=CAT[S.cat]; return ctl(picks("물건","cat",CAT.map(c=>c[0]),S.cat)+range("주문 수","ord",S.ord,100,5000,100,num(S.ord)+"개","100개","5,000개"))+`<p>${n}은 주문 ${num(S.ord)}개 중 약 <b>${num(S.ord*r/100)}개</b>가 돌아와요.</p>`; },
       r:`비율은 설명하려고 정한 예시예요. 가게와 나라에 따라 달라요.`,
       scene:S=>{ const B=chart(CAT.map(c=>c[1]),{sp:160,w:70,d:60,unit:6,id:"r",lag:60,tone:i=>i===S.cat?"sun":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${CAT[i][0]} ${CAT[i][1]}%`,{tone:i===S.cat?"sun":"mute"}))}; }},
      {n:"어디로 갈까",k:"직접 해보기",h:"돌아온 물건을 분류해요",
       b:`<p>물건 상태를 보고 <b>갈 곳</b>을 정해요. 둘을 골라 맞는지 봐요.</p>`,
       c:S=>{ const [n,best,why]=ITEM[S.it], ok=S.ds===best; return ctl(picks("돌아온 물건","it",ITEM.map(i=>i[0]),S.it)+picks("갈 곳","ds",DEST,S.ds))+`<p>${ok?`<b>맞아요.</b> ${why}`:`<b>${DEST[best]}</b>가 더 맞아요. ${why}`}</p>`; },
       r:`고쳐 팔기와 기부는 폐기를 줄여요. 기준은 가게마다 달라요.`,
       scene:S=>{ const [n,best]=ITEM[S.it], ok=S.ds===best, it=part("pack","it",0,-130,{w:60,d:50,h:44,m:["card","sun","violet","navy"][S.it]}), P=DEST.map((d,i)=>part("pad","p"+i,(i-1.5)*130,80,{w:110,d:80,h:8,m:i===S.ds?(ok?"green":"bad"):"pad",text:d})); return {B:[it,...P],L:[above(it,n,{tone:"sun"}),above(P[S.ds],ok?"맞아요":"다시 생각해요",{tone:ok?"ok":"bad"})],W:[{p:[[0,-95,2],[0,-30,2],[S.ds*130-195,-30,2],[S.ds*130-195,40,2]],tone:ok?"acc":"bad",arrow:1}],V:[[-300,100,0],[300,100,0]]}; }},
      {n:"비싼 길",k:"직접 해보기",h:"돌아오는 값이 더 커요",
       b:`<p>보낼 때는 많은 짐을 묶어 2,500원인데, 돌아올 때는 낱개로 거두고 검사해서 5,500원이 든다고 해 봐요.</p>`,
       c:S=>{ const pr=S.pr*10000, back=pr*(1-LOSS[S.cd]), g=back-RET; return ctl(range("물건 값","pr",S.pr,1,10,1,S.pr+"만원","1만원","10만원")+picks("돌아온 상태","cd",LN,S.cd))+`<p>다시 팔면 <b>${won(back)}</b>을 받고 돌아오는 비용 ${won(RET)}을 빼면 <b>${g<0?`${won(-g)} 손해`:`${won(g)} 남아요`}</b>예요.</p>`; },
       r:`싼 물건은 되받아서 파는 것보다 그냥 기부하거나 버리는 편이 싼 경우도 있어요.`,
       scene:S=>{ const pr=S.pr*10000, back=pr*(1-LOSS[S.cd]), v=[OUT,RET,back], mx=Math.max(...v), B=v.map((x,i)=>part("bar","b"+i,-240+i*240,0,{w:80,d:70,h:8+x/mx*150,m:["acc","bad","green"][i],grow:1})); return {B,L:B.map((b,i)=>(i===1?under:above)(b,["보낼 때 ","돌아올 때 ","다시 팔 값 "][i]+num(v[i])+"원",{tone:["mute","bad","ok"][i]}))}; }},
      {n:"검사 순서",k:"직접 해보기",h:"차례대로 살펴봐요",
       b:`<p>돌아온 물건은 정해진 순서로 검사해요. 아래 다섯 가지를 <b>알맞은 순서</b>로 눌러 봐요.</p>`,
       c:S=>ctl(picks("다음 단계는?","sq",SH.map(i=>STEPS[i]),-1)+GAP+act("reset","처음부터",1))+`<p>${S.nx>=5?`<b>모두 맞혔어요!</b> 틀린 횟수는 ${S.bad}번이에요.`:S.nx?`${S.nx}단계까지 맞았어요. 다음은 무엇일까요?${S.bad?` (틀린 횟수 ${S.bad}번)`:""}`:"처음 할 일부터 눌러 보세요."}</p>`,
       r:`번호를 읽어 어떤 주문의 물건인지 먼저 확인해야 환불과 재고가 맞아요.`,
       scene:S=>{ const B=seq(5,i=>part("pack","s"+i,-260+i*130,0,{w:70,d:60,h:i<S.nx?64:34,m:i<S.nx?"green":"off"})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,i<S.nx?`${i+1}. ${STEPS[i]}`:"?",{tone:i<S.nx?"ok":"mute"}))}; }},
      {n:"식품과 약",k:"직접 해보기",h:"되돌릴 수 없는 물건이 있어요",legend:"예시 규칙이에요. 실제로는 제조사와 점검 기준을 따라요.",
       b:`<p>냉장 물건은 돌아오는 동안 온도를 모르면 <b>다시 팔 수 없어요</b>. 콜드 체인이 끊겼는지 알 수 없어요.</p>`,
       c:S=>{ const v=verdict(S.i6,S.rc); return ctl(picks("돌아온 물건","i6",IT6.map(i=>i[0]),S.i6)+picks("온도 기록","rc",REC,S.rc))+`<p><b>${VER[v][0]}.</b> ${WHY6[S.i6][S.rc]}</p>`; },
       r:`어림으로 먹거나 쓰지 않고 기준과 절차를 따라요.`,
       scene:S=>{ const v=verdict(S.i6,S.rc), [n,a,m]=IT6[S.i6], it=part(a,"it",-220,0,{w:70,d:60,h:50,m}), data=S.rc===2?[.2,.2,.3,.9,.9,.4,.2]:[.2,.2,.25,.2,.2,.25,.2], mo=S.rc===0?part("monitor","mo",0,0,{w:150,d:60,h:120,icon:"x",c:"#ff6b57",st:"off"}):part("monitor","mo",0,0,{w:150,d:60,h:120,data,st:S.rc===2?"bad":"ok"}), pd=part("pad","pd",220,0,{w:120,d:90,h:8,m:VER[v][1]==="bad"?"bad":VER[v][1]==="sun"?"sun":"green",text:VER[v][0]}); return {B:[it,mo,pd],L:[above(it,n),above(mo,REC[S.rc],{tone:S.rc===2?"bad":"mute"}),above(pd,VER[v][0],{tone:v===0?"ok":v===1?"sun":"bad"})],W:[link(it,mo),{...link(mo,pd),arrow:1}],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"반품 줄이기",k:"직접 해보기",h:"처음부터 맞게 사도록 도와요",legend:"효과는 설명하려고 정한 예시예요.",
       b:`<p>사는 사람이 <b>미리 잘 알면</b> 반품이 줄어요. 세 가지를 켜 봐요. 처음 비율은 25%예요.</p>`,
       c:S=>{ const r=rate(S); return ctl(picks("자세한 크기 정보","t0",["없음","있음"],S.t0)+picks("실제 사진","t1",["없음","있음"],S.t1)+picks("후기 보여 주기","t2",["없음","있음"],S.t2))+`<p>반품 비율이 <b>${num1(r)}%</b>예요. 1,000건에서 반품이 ${num(BASE*10-r*10)}건 줄고, 아끼는 돈은 <b>${won((BASE*10-r*10)*COST)}</b>이에요.</p>`; },
       r:`정보가 실제와 다르면 오히려 반품이 늘어요.`,
       scene:S=>{ const a=part("bar","a",-100,0,{w:80,d:70,h:8+BASE*5,m:"bad",grow:1}), b=part("bar","b",100,0,{w:80,d:70,h:8+rate(S)*5,m:"green",grow:1}); return {B:[a,b],L:[above(a,"처음 25%",{tone:"mute"}),above(b,`지금 ${num1(rate(S))}%`,{tone:"ok"})]}; }},
      {n:"환경 비용",k:"직접 해보기",h:"돌아오는 짐은 쓰레기도 만들어요",legend:"포장 한 상자를 0.4kg으로 보고 계산했어요. 주문은 만 개예요.",
       b:`<p>반품은 차가 한 번 더 달리고, 새 상자와 완충재도 써요. 주문 1만 개에서 반품 비율과 포장 방법에 따라 얼마나 달라지는지 봐요.</p>`,
       c:S=>{ const n=1e4*S.rr/100, kg=n*.4*(S.bx?.2:1); return ctl(range("반품 비율","rr",S.rr,0,40,5,S.rr+"%","0%","40%")+picks("포장","bx",["새 상자","다시 쓰는 상자"],S.bx))+`<p>돌아오는 짐 <b>${num(n)}개</b>, 버려지는 포장 <b>${num1(kg)}kg</b>이에요. ${S.bx?"상자를 다시 쓰면 포장 쓰레기가 크게 줄어요.":"반품이 줄면 쓰레기와 차 이동도 함께 줄어요."}</p>`; },
       r:`반품이 줄어드는 것이 환경에도 가장 좋아요. 포장 재사용은 보태는 방법이에요.`,
       scene:S=>{ const n=Math.min(24,Math.round(S.rr/40*24)), tk=part("logistics4Truck","tk",-260,0,{w:120,d:52,h:56}), B=seq(n,i=>part("pack","b"+i,-90+(i%6)*70,-110+Math.floor(i/6)*74,{w:44,d:38,h:S.bx?22:34,m:S.bx?"green":"card"})); return {B:[tk,...B],L:[above(tk,`돌아오는 짐 ${num(1e4*S.rr/100)}개`,{tone:"sun"})],V:[[-330,0,0],[300,160,0],[300,-160,0]]}; }}
    ]};
})();

const BOTTLENECK=(()=>{
  const NM=["공장","트럭","항구","창고"], X=[-300,-100,100,300], DEM=120;
  const stages=(f=()=>({}))=>[part("tower","g0",X[0],0,{w:56,d:50,h:72,icon:"gear",...f(0)}),part("logistics4Truck","g1",X[1],0,{w:120,d:52,h:56,...f(1)}),part("logistics4Ship","g2",X[2],0,{w:150,d:60,h:70,lv:1,cols:3,...f(2)}),part("drawers","g3",X[3],0,{w:90,d:50,h:80,...f(3)})];
  const mn=a=>Math.min(...a), who=a=>a.indexOf(mn(a)), flows=(B,ok)=>[0,1,2].map(i=>({...link(B[i],B[i+1]),flow:go2(1.6,ok?"sun":"bad",1)}));
  const sim=memo(caps=>{ const r=rng(21), c=String(caps).split(",").map(Number), q=[0,0,0,0], out=[]; for(let t=0;t<=24;t++){ out.push([...q]); const a=80+Math.round((r()-.5)*20); q[0]+=a; for(let i=0;i<4;i++){ const o=Math.min(q[i],c[i]); q[i]-=o; if(i<3) q[i+1]+=o; } } return out; });
  const store=memo((L,buf)=>{ let w=buf*100, s=200, miss=0, first=-1; const st=[]; for(let d=1;d<=40;d++){ if(!(d<=L)) w+=100; const x=Math.min(100,w); w-=x; s+=x; const sold=Math.min(100,s); s-=sold; if(sold<100){ miss+=100-sold; if(first<0) first=d; } st.push({s,lost:sold<100}); } return {st,miss,first}; });
  const BUF=[3,7,14];
  const prob=S=>Math.pow(S.p/100,S.n+1);
  const days=S=>S.ex?S.lg*100/S.ex:0;
  const hold=b=>b*365000, loss=b=>4.8e6*Math.exp(-b/6), tot=b=>hold(b)+loss(b);
  const bestB=()=>{ let m=0; for(let b=0;b<=30;b++) if(tot(b)<tot(m)) m=b; return m; };
  const man=v=>num(v/1e4)+"만원";
  return {id:"bottleneck",title:"한 곳이 막히면",sub:"이어진 길에서는 가장 좁은 곳이 전체 속도를 정해요.",legend:SIM,key:"병목 처리량 공급망 안전 재고 공급처 이중화 밀린 짐",
    init:()=>({step:0,cap:[100,80,60,90],sg:2,cv:60,hr:12,c3:[100,80,60,90],hist:[60],lp:15,bf:1,p:10,n:1,yr:0,bm:0,r:rng(5),ys:null,lg:5,ex:30,sb:6}),
    enter:S=>{ S.c3=[100,80,60,90]; S.hist=[60]; },
    changed:(S,k)=>{ if(k==="cv") S.cap[S.sg]=S.cv; if(k==="sg") S.cv=S.cap[S.sg]; },
    acts:{grow:S=>{ const i=who(S.c3); if(mn(S.c3)>=DEM) return; S.c3[i]+=30; S.hist.push(Math.min(DEM,mn(S.c3))); }, reset:S=>{ S.c3=[100,80,60,90]; S.hist=[60]; },
      year:S=>{ const q=S.p/100, ys=seq(12,()=>seq(S.n+1,()=>S.r()<q)); S.ys=ys; S.yr++; S.bm+=ys.filter(m=>m.every(Boolean)).length; }, clear:S=>{ S.ys=null; S.yr=0; S.bm=0; }},
    goals:[["가장 느린 곳이 정해요",0],["줄이 쌓이는 곳",1],["키우면 다음 병목",2],["한 곳이 멈추면",3],["공급처 여러 곳",4],["밀린 짐 풀기",5],["여유 재고의 값",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["처리량",mn(S.cap)+"상자/시간",1],["병목",NM[who(S.cap)],0]]; if(s===1){ const q=sim(S.cap)[S.hr]; return [["시각",S.hr+"시간째",0],["쌓인 짐",num(q[0]+q[1]+q[2]+q[3])+"상자",1]]; }
      if(s===2) return [["처리량",Math.min(DEM,mn(S.c3))+"상자/시간",1],["키운 횟수",S.hist.length-1+"번",0]]; if(s===3){ const a=store(S.lg,BUF[S.bf]); return [["선반이 비는 날",a.first<0?"안 비어요":a.first+"일째",1],["못 판 양",num(a.miss)+"개",0]]; }
      if(s===4){ const c=prob(S); return [["모두 멈출 확률",pct(c),1],["1년에 멈춘 달",num1(12*c)+"달",0]]; } if(s===5) return [["밀린 짐",S.lg+"일치",0],["풀리는 데",num1(days(S))+"일",1]];
      if(s===6){ const b=S.sb; return [["여유 재고",b+"일치",0],["1년 비용",man(tot(b)),1]]; } return [["병목","가장 좁은 곳",1]]; },
    steps:[
      {n:"가장 좁은 곳",k:"직접 해보기",h:"가장 느린 곳이 전체를 정해요",
       b:`<p>공장, 트럭, 항구, 창고가 줄지어 이어져 있어요. 한 시간에 처리하는 상자가 가장 적은 곳이 전체 속도를 정해요. 이곳이 <b>병목</b>이에요.</p>`,
       c:S=>ctl(picks("바꿀 곳","sg",NM,S.sg)+range("처리하는 양","cv",S.cap[S.sg],20,150,10,S.cap[S.sg]+"상자","20","150"))+`<p>전체는 한 시간에 <b>${mn(S.cap)}상자</b>예요. 병목은 <b>${NM[who(S.cap)]}</b>이에요. ${S.cap[S.sg]>mn(S.cap)?`${NM[S.sg]}은 ${S.cap[S.sg]-mn(S.cap)}상자 남아도 소용없어요.`:"여기를 키우면 전체가 빨라져요."}</p>`,
       r:`가장 좁은 곳 말고 다른 곳을 키우면 돈만 들고 전체는 그대로예요.`,
       scene:S=>{ const w=who(S.cap), B=stages(i=>i===w?{m:"bad",cab:"bad"}:{}), bars=S.cap.map((c,i)=>part("bar","b"+i,X[i],140,{w:60,d:50,h:8+c,m:i===w?"bad":"acc",grow:1})); return {B:[...B,...bars],L:[...B.map((b,i)=>above(b,NM[i],{tone:i===w?"bad":"mute"})),...bars.map((b,i)=>above(b,S.cap[i]+"",{tone:i===w?"bad":"mute"}))],W:flows(B,true),V:[[-330,0,0],[330,0,0],[0,200,0]]}; }},
      {n:"줄 서는 곳",k:"직접 해보기",h:"병목 앞에 짐이 쌓여요",legend:"시간마다 들어오는 양을 80개 안팎으로 정하고 계산했어요.",
       b:`<p>한 시간에 80상자쯤 들어와요. 앞 단계에서 만든 처리량으로 시간을 흘려 보내 봐요. 짐이 쌓이는 곳이 병목이에요.</p>`,
       c:S=>{ const q=sim(S.cap)[S.hr], mx=q.indexOf(Math.max(...q)); return ctl(range("시간","hr",S.hr,0,24,1,S.hr+"시간째","0시간","24시간"))+`<p>${Math.max(...q)<30?"아직 줄이 거의 없어요.":`${NM[mx]} 앞에 <b>${num(q[mx])}상자</b>가 쌓였어요.`} 병목은 ${NM[who(S.cap)]}(${mn(S.cap)}상자)이고, 처리량이 들어오는 양보다 ${mn(S.cap)<80?"적어서":"많아서"} ${mn(S.cap)<80?"계속 쌓여요.":"줄이 생기지 않아요."}</p>`; },
       r:`줄이 어디서 길어지는지 보면 병목을 바로 찾을 수 있어요.`,
       scene:S=>{ const q=sim(S.cap)[S.hr], B=stages(), bars=q.map((v,i)=>part("bar","q"+i,X[i],-140,{w:60,d:50,h:4+v*.5,m:"sun",grow:1})); return {B:[...B,...bars],L:[...B.map((b,i)=>above(b,NM[i],{tone:"mute"})),...bars.map((b,i)=>above(b,`줄 ${num(q[i])}`,{tone:q[i]>=Math.max(30,...q)?"bad":"mute"}))],W:flows(B,true),V:[[-330,0,0],[330,0,0],[0,-190,0]]}; }},
      {n:"키워 보기",k:"직접 해보기",h:"고치면 다음 병목이 나타나요",legend:"찾는 사람은 시간당 120상자까지 원해요.",
       b:`<p>병목을 30상자씩 키워 봐요. 한 곳을 풀면 그다음으로 좁은 곳이 새 병목이 돼요. 몇 번이면 모두 풀릴까요?</p>`,
       c:S=>{ const t=mn(S.c3), done=t>=DEM, w=who(S.c3); return ctl(act("grow",done?"더 키울 곳이 없어요":`${NM[w]} 키우기`)+act("reset","처음부터",1))+`<p>${done?`<b>${S.hist.length-1}번</b> 키워서 찾는 만큼 나와요.`:`지금 처리량 <b>${t}상자</b>, 병목은 ${NM[w]}예요.`} ${S.hist.length>1?`(${S.hist.join(" → ")})`:""}</p>`; },
       r:`키울 때마다 돈이 들어요. 어디까지 키울지는 찾는 양과 비용으로 정해요.`,
       scene:S=>{ const w=who(S.c3), B=stages(i=>mn(S.c3)>=DEM?{}:i===w?{m:"bad",cab:"bad"}:{}), bars=S.c3.map((c,i)=>part("bar","b"+i,X[i],140,{w:60,d:50,h:8+c,m:c===mn(S.c3)&&mn(S.c3)<DEM?"bad":"acc",grow:1})); return {B:[...B,...bars],L:[...B.map((b,i)=>above(b,NM[i],{tone:i===w&&mn(S.c3)<DEM?"bad":"mute"})),...bars.map((b,i)=>above(b,S.c3[i]+"",{tone:"mute"}))],W:flows(B,true),V:[[-330,0,0],[330,0,0],[0,200,0]]}; }},
      {n:"한 곳 멈춤",k:"직접 해보기",h:"항구가 멈추면 선반은 언제 비나요",legend:"하루 판매 100개, 선반에 이틀치가 있다고 보고 계산했어요.",
       b:`<p>항구가 며칠 멈췄어요. 창고에 쌓아 둔 양이 선반을 지켜 줘요. 얼마나 지나면 가게 선반이 비는지 봐요.</p>`,
       c:S=>{ const a=store(S.lg,BUF[S.bf]); return ctl(range("항구가 멈춘 기간","lg",S.lg,0,30,1,S.lg+"일","0일","30일")+picks("창고에 쌓아 둔 양","bf",BUF.map(b=>b+"일치"),S.bf))+`<p>${a.first<0?"선반이 한 번도 비지 않아요.":`<b>${a.first}일째</b>에 선반이 비기 시작해요.`} 못 판 양은 <b>${num(a.miss)}개</b>예요.</p>`; },
       r:`창고에 여유가 있으면 며칠은 버텨요. 하지만 멈춘 기간이 더 길면 결국 비어요.`,
       scene:S=>{ const a=store(S.lg,BUF[S.bf]), B=chart(a.st.map(x=>x.s),{sp:15,w:11,d:50,unit:.5,id:"s",lag:6,min:3,tone:i=>a.st[i].lost?"bad":i<S.lg?"sun":"acc"}); return {B,L:[above(B[Math.min(S.lg,39)>0?Math.min(S.lg,39)-1:0],S.lg?"항구 다시 열림":"멈춘 날 없음",{tone:"sun"}),...(a.first>0?[above(B[a.first-1],`${a.first}일째 품절`,{tone:"bad"})]:[])],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"공급처 수",k:"직접 해보기",h:"한 곳에만 맡기면 위험해요",legend:"공급처가 따로 멈춘다고 본 예시예요.",
       b:`<p>공급처가 여럿이면 <b>모두</b> 멈출 때만 곤란해요. 확률은 곱해져요.</p>`,
       c:S=>{ const c=prob(S); return ctl(range("한 달 멈춤 확률","p",S.p,1,30,1,S.p+"%","1%","30%")+picks("공급처 수","n",["한 곳","두 곳","세 곳"],S.n)+GAP+act("year","1년 뽑기")+act("clear","지우기",1))+`<p>모두 멈출 확률 <b>${pct(c)}</b>(1년 ${num1(12*c)}달).${S.yr?` 뽑기 <b>${S.bm}달</b>.`:""}</p>`; },
       r:`한곳에 몰린 공급처는 함께 멈춰요.`,
       scene:S=>{ const n=S.n+1, last=S.ys?S.ys[11]:null, sp=seq(n,i=>part("tower","sp"+i,-300,(i-(n-1)/2)*130,{w:46,d:42,h:60,st:last&&last[i]?"off":"ok",icon:last&&last[i]?"x":undefined})), shop=part("tower","shop",-120,0,{w:50,d:46,h:64,m:"acc"}), ms=seq(12,i=>{ const bad=S.ys&&S.ys[i].every(Boolean); return part("bar","m"+i,20+i*26,0,{w:18,d:40,h:S.ys?(bad?60:14):8,m:S.ys?(bad?"bad":"green"):"off",grow:1}); }); return {B:[...sp,shop,...ms],L:[above(shop,"가게"),above(sp[0],last&&last[0]?"멈춤":"공급처",{tone:last&&last[0]?"bad":"mute"}),above(ms[5],S.ys?"1년의 12달":"1년 뽑기 전",{tone:"mute"})],W:sp.map(b=>({...link(b,shop),flow:null})),V:[[-330,-130,0],[330,130,0]]}; }},
      {n:"밀린 짐",k:"직접 해보기",h:"풀려도 바로 돌아오지 않아요",
       b:`<p>막혔던 곳이 다시 열려도 그동안 밀린 짐이 남아요. 평소보다 <b>조금 더</b>만 처리할 수 있으면 다 풀리는 데 오래 걸려요.</p>`,
       c:S=>ctl(range("막혔던 기간","lg",S.lg,1,10,1,S.lg+"일","1일","10일")+range("평소보다 더 처리하는 양","ex",S.ex,10,100,10,S.ex+"%","10%","100%"))+`<p>밀린 짐은 ${S.lg}일치예요. 하루에 평소의 ${S.ex}%를 더 처리하면 모두 푸는 데 <b>${num1(days(S))}일</b> 걸려요.</p>`,
       r:`그래서 풀린 뒤에도 한동안 늦어요. 여유 처리 능력이 있는 곳이 더 빨리 회복해요.`,
       scene:S=>{ const v=seq(16,i=>Math.max(0,S.lg-S.ex/100*i*2)), B=chart(v,{sp:36,w:28,d:50,unit:14,id:"k",lag:10,min:3,tone:i=>v[i]>0?"sun":"green"}); return {B,L:[above(B[0],`밀린 짐 ${S.lg}일치`,{tone:"sun"}),above(B[15],"30일 뒤",{tone:"mute"})],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"여유 재고",k:"직접 해보기",h:"얼마나 쌓아 두면 좋을까요?",legend:"하루 1개 보관에 10원, 품절 하루 손해 20만 원, 연 4번 멈춤(평균 6일)으로 정한 예시예요.",
       b:`<p>여유 재고를 많이 두면 안전하지만 <b>보관비</b>가 들어요. 적게 두면 멈출 때 <b>품절 손해</b>가 커요. 둘을 합한 비용이 가장 작은 곳을 찾아봐요.</p>`,
       c:S=>{ const b=S.sb, m=bestB(); return ctl(range("여유 재고","sb",S.sb,0,30,1,b+"일치","0일치","30일치"))+`<p>보관비 ${man(hold(b))} + 품절 손해 ${man(loss(b))} = <b>${man(tot(b))}</b>이에요. 가장 싼 곳은 <b>${m}일치</b>예요.</p>`; },
       r:`멈추는 일이 잦고 길수록 가장 싼 곳이 오른쪽으로 가요. 안전 재고는 2장에서 배웠어요.`,
       scene:S=>{ const v=seq(16,i=>tot(i*2)), mx=Math.max(...v), m=bestB(), B=chart(v,{sp:36,w:28,d:50,unit:150/mx,id:"t",lag:10,min:3,tone:i=>i*2===S.sb||i*2===S.sb-1?"sun":Math.abs(i*2-m)<=1?"green":"acc"}); return {B,L:[above(B[Math.min(15,Math.floor(S.sb/2))],`${S.sb}일치`,{tone:"sun"}),under(B[Math.min(15,Math.round(m/2))],`싼 곳 ${m}일치`,{tone:"ok"})],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"정리",k:"개념",h:"좁은 곳을 알고 여유를 둬요",
       b:`<p>가장 좁은 곳이 전체를 정해요. 그곳을 찾아 키우고, 한 곳이 멈춰도 버틸 <b>여유</b>와 <b>다른 길</b>을 준비해요.</p><p>줄 서는 모습은 만들기와 공장 앱의 ‘줄 서기’에서 더 자세히 봐요.</p>`,
       r:`여유와 다른 길에는 돈이 들어요. 얼마나 둘지는 멈출 가능성과 손해로 정해요.`,
       scene:()=>{ const B=stages(i=>i===2?{m:"bad",cab:"bad"}:{}), bars=[100,80,60,90].map((c,i)=>part("bar","b"+i,X[i],140,{w:60,d:50,h:8+c,m:i===2?"bad":"acc"})); return {B:[...B,...bars],L:[...B.map((b,i)=>above(b,i===2?"병목":NM[i],{tone:i===2?"bad":"mute"}))],W:flows(B,true),V:[[-330,0,0],[330,0,0],[0,200,0]]}; }}
    ]};
})();

const JOURNEY=(()=>{
  const R=(n,s,h,c,a,o={})=>({n,s,h,c,a,o});
  const TEE=[R("원료 모으기","원료",240,600,"pack",{m:"card"}),R("실·천 만들기","실·천",120,900,"belt",{w:130,d:46,h:30}),R("옷 공장","옷 공장",96,1500,"tower",{w:50,d:46,h:64}),R("수출 항구","수출 항구",72,300,"logistics4Ship",{w:130,d:54,h:64,lv:1,cols:3}),R("바다 건너기","바다",504,400,"globe",{w:80,d:80,h:100}),R("도착 항구","도착 항구",72,300,"logistics4Ship",{w:130,d:54,h:64,lv:2,cols:3}),R("물류센터","센터",48,250,"hub",{w:80,d:80,h:30,icon:"split"}),R("마지막 구간","문 앞",48,1200,"logistics4Truck",{w:110,d:48,h:50})];
  const TEEF=R("비행기로","비행기",20,2400,"globe",{w:80,d:80,h:100,m:"sun"});
  const BER=[R("농장에서 따기","따기",6,1500,"pack",{m:"bad"}),R("빨리 식히기","식히기",2,300,"safe",{w:70,d:60,h:70,icon:"bolt",m:"teal"}),R("고르고 담기","포장",3,400,"pack",{m:"sun"}),R("냉장 창고","냉장 창고",12,400,"tower",{w:50,d:46,h:64,m:"teal"}),R("냉장 트럭","냉장 트럭",10,1200,"logistics4Truck",{w:130,d:56,h:58,cold:1}),R("도시 센터","센터",8,400,"hub",{w:80,d:80,h:30,m:"teal",icon:"split"}),R("보냉 가방에 담기","보냉 가방",2,300,"pack",{m:"teal"}),R("마지막 구간","문 앞",6,1800,"logistics4Truck",{w:110,d:48,h:50,cold:1})];
  const BERF=R("냉장 비행기","냉장 비행기",4,3600,"globe",{w:80,d:80,h:100,m:"sun"});
  const stg=S=>{ const L=[...(S.pd?BER:TEE)]; if(S.fa) L[4]=S.pd?BERF:TEEF; return L; };
  const SH=[[3,6,1,7,0,4,2,5],[5,0,3,7,1,4,2,6]];
  const man=v=>num(v/1e4)+"만원";
  const hh=h=>h>=48?(Math.round(h/2.4)/10)+"일":Math.round(h)+"시간", won=v=>num(v)+"원";
  const tot=(L,k)=>L.reduce((a,r)=>a+r[k],0), am=(L,k)=>L.map(r=>r[k]).indexOf(Math.max(...L.map(r=>r[k])));
  const pos=(i,n)=>{ const c=Math.ceil(n/2), x=(i%c-(c-1)/2)*150; return [x,i<c?-95:95]; };
  const risk=S=>[14*S.w0,0,0,0,17*S.w1]; // 농장 대기 22℃, 문 앞 25℃ 기준 8℃ 넘은 만큼 x 시간
  const RN=["농장","냉장고","냉장차","센터","문 앞"];
  const NT=[["원료","실·천","옷","수출","바다","도착","센터","문 앞"],["따기","식히기","포장","창고","냉장차","센터","가방","문 앞"]];
  const dm=S=>S.pd?Math.min(1,(S.dl+(S.bf?2:0))/3):Math.max(0,S.dl-(10+(S.bf?7:0)));
  const dmv=S=>S.pd?dm(S)*1000*8000:dm(S)*200000;
  const SC=[["항구가 며칠 멈췄어요","여유 재고","멈춰도 버틸 여유와 다른 공급처가 필요해요."],["집마다 서 있느라 느려요","사물함","한곳에 모으면 정차 수가 줄어요."],["냉장 창고 문을 자주 열어요","문 줄이기","열린 시간을 줄이는 게 먼저예요."],["도시 열 곳을 직접 이었어요","허브","허브로 선을 줄여요."],["반품이 너무 많아요","정보 늘리기","미리 알려 주면 반품이 줄어요."]];
  const TL=SC.map(s=>s[1]).concat(["온도 기록"]);
  const SCN=["항구 멈춤","배달 느림","문 자주 열림","선이 많음","반품 많음"];
  return {id:"journey",title:"물건 두 개의 여행",sub:"티셔츠와 딸기가 문 앞까지 가는 길을 따라가며 배운 것을 모두 써 봐요.",legend:EX,key:"여행 티셔츠 딸기 콜드 체인 전체 되짚기 요약",
    init:()=>({step:0,pd:0,fa:0,sq:-1,nx:0,bad:0,g1:-1,g2:-1,dl:4,bf:0,w0:1,w1:2,gs:-1,sc:0,tl:0}),
    enter:S=>{ S.nx=0; S.bad=0; S.sq=-1; },
    changed:(S,k)=>{ if(k==="sq"){ const v=SH[S.pd][S.sq]; if(v===S.nx) S.nx++; else S.bad++; S.sq=-1; } if(k==="pd"||k==="fa"){ S.nx=0; S.bad=0; S.g1=-1; S.g2=-1; } },
    acts:{reset:S=>{ S.nx=0; S.bad=0; S.sq=-1; }},
    goals:[["두 물건의 길 순서",0],["길이 갈라지는 곳",1],["시간과 돈 합치기",2],["가장 오래·비싼 곳",3],["어디서 막히면 아플까",4],["딸기의 가장 위험한 곳",5],["도구 골라 쓰기",6],["1~4장 되짚기",7]],
    hud:S=>{ const s=S.step, L=stg(S); if(s===0) return [["맞춘 순서",S.nx+" / "+L.length,1],["틀린 횟수",S.bad+"번",0]]; if(s===1) return [["티셔츠","상온",0],["딸기","냉장",1]]; if(s===2) return [["걸리는 시간",hh(tot(L,"h")),1],["한 개 비용",won(tot(L,"c")),1]];
      if(s===3) return [["내가 고른 오래 걸리는 곳",S.g1<0?"–":L[S.g1].s,0],["내가 고른 비싼 곳",S.g2<0?"–":L[S.g2].s,0]]; if(s===4){ return [["손해",man(dmv(S)),1]]; } if(s===5){ const r=risk(S); return [["가장 위험한 곳",RN[r.indexOf(Math.max(...r))],1]]; } if(s===6) return [["고른 도구",TL[S.tl],0]]; return [["1~4장","한 장면에",1]]; },
    steps:[
      {n:"길 순서",k:"직접 해보기",h:"물건이 가는 길을 순서대로",
       b:`<p>물건을 고르고 여행 순서대로 눌러요.</p>`,
       c:S=>{ const L=stg(S); return ctl(picks("물건","pd",["티셔츠","딸기"],S.pd)+picks("다음 단계는?","sq",SH[S.pd].map(i=>L[i].s),-1)+GAP+act("reset","처음부터",1))+`<p>${S.nx>=L.length?`<b>모두 맞혔어요!</b> 틀린 횟수는 ${S.bad}번이에요.`:S.nx?`${S.nx}단계까지 맞았어요. 다음은요?${S.bad?` (틀린 횟수 ${S.bad}번)`:""}`:"가장 먼저 일어나는 일부터 눌러 보세요."}</p>`; },
       r:`티셔츠는 여러 나라를, 딸기는 며칠 안에.`,
       scene:S=>{ const L=stg(S), n=L.length, B=L.map((r,i)=>{ const [x,y]=pos(i,n); return part(r.a,"g"+i,x,y,r.o); }); return {B,L:B.map((b,i)=>above(b,i<S.nx?`${i+1}. ${L[i].s}`:"?",{tone:i<S.nx?"ok":"mute"})),V:[[-330,0,0],[330,0,0]]}; }},
      {n:"갈라지는 길",k:"개념",h:"처음부터 다른 두 길이에요",
       b:`<p>티셔츠는 오래 걸려도 괜찮고 값이 싸야 해요. 딸기는 <b>차갑고 빨라야</b> 해요. 그래서 처음 단계부터 차와 창고가 달라요.</p><p>두 길은 마지막 문 앞에서 만나요.</p>`,
       r:`마지막 구간은 같은 동네 길이어도 딸기는 보냉 가방이 필요해요.`,
       scene:()=>{ const xs=[-270,-110,50,190], A=[part("pack","t0",xs[0],-110,{m:"card"}),part("tower","t1",xs[1],-110,{w:50,d:46,h:64}),part("logistics4Ship","t2",xs[2],-110,{w:130,d:54,h:64,lv:1,cols:3}),part("hub","t3",xs[3],-110,{w:80,d:80,h:30,icon:"split"})], Bn=[part("pack","b0",xs[0],110,{m:"bad"}),part("safe","b1",xs[1],110,{w:70,d:60,h:70,icon:"bolt",m:"teal"}),part("logistics4Truck","b2",xs[2],110,{w:130,d:56,h:58,cold:1}),part("hub","b3",xs[3],110,{w:80,d:80,h:30,m:"teal",icon:"split"})], h=part("tower","hs",340,0,{w:50,d:46,h:64,m:"acc"}); return {B:[...A,...Bn,h],L:[above(A[0],"티셔츠: 상온",{tone:"sun"}),above(Bn[0],"딸기: 냉장",{tone:"ok"}),above(A[2],"배"),above(Bn[2],"냉장 트럭"),above(h,"집")],W:[...[0,1,2].flatMap(i=>[{...link(A[i],A[i+1]),flow:go2(1.8,"sun",1)},{...link(Bn[i],Bn[i+1]),flow:go2(1.2,"green",1)}]),{p:[[250,-110,2],[340,-110,2],[340,-50,2]],tone:"road",flow:go2(1.6,"sun",1)},{p:[[250,110,2],[340,110,2],[340,50,2]],tone:"road",flow:go2(1.2,"green",1)}],V:[[-330,0,0],[380,0,0]]}; }},
      {n:"시간과 돈",k:"직접 해보기",h:"단계마다 더해 봐요",legend:"시간과 돈은 설명하려고 만든 예시예요.",
       b:`<p>단계마다 걸리는 시간과 드는 돈을 합쳐요. 파란 막대는 시간, 노란 막대는 돈이에요. 더 빠른 길로 바꾸면 어떻게 될까요?</p>`,
       c:S=>{ const L=stg(S); return ctl(picks("물건","pd",["티셔츠","딸기"],S.pd)+picks("큰 구간","fa",S.pd?["냉장 트럭","냉장 비행기"]:["배","비행기"],S.fa))+`<p>모두 합치면 <b>${hh(tot(L,"h"))}</b> 걸리고 한 개에 <b>${won(tot(L,"c"))}</b>이에요. ${S.fa?`빨라진 만큼 돈이 ${won(tot(L,"c")-tot(stg({...S,fa:0}),"c"))} 더 들어요.`:(S.pd?"냉장 비행기로 바꿔 보세요.":"비행기로 바꿔 보세요.")}</p>`; },
       r:`빠른 길은 값이 비싸요. 얼마나 급한지, 얼마나 상하기 쉬운지에 따라 골라요.`,
       scene:S=>{ const L=stg(S), n=L.length, mt=Math.max(...L.map(r=>r.h)), mc=Math.max(...L.map(r=>r.c)), B=[], lb=[]; L.forEach((r,i)=>{ const x=(i-(n-1)/2)*(n>6?76:96), a=part("bar","t"+i,x-17,0,{w:28,d:44,h:6+r.h/mt*150,m:"acc",grow:1}), b=part("bar","c"+i,x+17,0,{w:28,d:44,h:6+r.c/mc*150,m:"sun",grow:1}); B.push(a,b); }); return {B,L:[above(B[2*am(L,"h")],"가장 오래",{tone:"mute"}),above(B[2*am(L,"c")+1],"가장 비싸요",{tone:"sun"})],V:[[-330,0,0],[330,0,0]]}; }},
      {n:"가장 큰 곳",k:"직접 해보기",h:"오래 걸리는 곳, 비싼 곳은?",
       b:`<p>막대를 보고 <b>가장 오래</b> 걸리는 곳과 <b>가장 비싼</b> 곳을 골라요.</p>`,
       c:S=>{ const L=stg(S), a=am(L,"h"), c=am(L,"c"), names=L.map((r,i)=>S.fa&&i===4?"비행기":NT[S.pd][i]); return ctl(picks("가장 오래","g1",names,S.g1)+picks("가장 비싼","g2",names,S.g2))+`<p>${S.g1<0&&S.g2<0?"두 곳을 골라 보세요.":`시간은 ${S.g1<0?"?":S.g1===a?"<b>맞아요</b>":`<b>${L[a].s}</b>`}, 돈은 ${S.g2<0?"?":S.g2===c?"<b>맞아요</b>":`<b>${L[c].s}</b>`}예요.`}</p>`; },
       r:`가장 오래 걸리는 곳과 가장 비싼 곳은 다를 수 있어요.`,
       scene:S=>{ const L=stg(S), n=L.length, B=[]; L.forEach((r,i)=>{ const x=(i-(n-1)/2)*(n>6?76:96); B.push(part("bar","t"+i,x-17,0,{w:28,d:44,h:6+r.h/Math.max(...L.map(q=>q.h))*150,m:i===S.g1?"bad":"acc",grow:1}),part("bar","c"+i,x+17,0,{w:28,d:44,h:6+r.c/Math.max(...L.map(q=>q.c))*150,m:i===S.g2?"bad":"sun",grow:1})); }); const lb=[]; if(S.g1>=0) lb.push(above(B[2*S.g1],"시간 답",{tone:"bad"})); if(S.g2>=0) lb.push(under(B[2*S.g2+1],"돈 답",{tone:"bad"})); return {B,L:lb,V:[[-330,0,0],[330,0,0]]}; }},
      {n:"막히면",k:"직접 해보기",h:"어디서 막히면 가장 아플까요?",legend:"재고와 값은 설명하려고 만든 예시예요. 티셔츠는 가게에 10일치가 있어요.",
       b:`<p>며칠 막히면 티셔츠는 가게 재고로 버티지만, 딸기는 <b>상해요</b>.</p>`,
       c:S=>ctl(range("막힌 기간","dl",S.dl,0,14,1,S.dl+"일","0일","14일")+picks("미리 쌓아 둔 재고","bf",["없음","있음"],S.bf))+`<p>${S.pd?"딸기":"티셔츠"} 손해는 <b>${man(dmv(S))}</b>이에요. ${S.pd?(S.bf?"쌓아 둔 딸기는 더 빨리 상해요.":"며칠만 막혀도 상한 만큼 손해예요."):(S.bf?"재고가 더 있어서 더 버텨요.":dm(S)>0?"재고가 바닥나서 못 팔아요.":"재고로 버텨서 손해가 없어요.")}</p>`,
       r:`상하는 물건은 막히지 않게 하는 것이 가장 중요해요.`,
       scene:S=>{ const v=seq(15,i=>dmv({...S,dl:i})), mx=Math.max(1,...v), B=chart(v,{sp:36,w:28,d:50,unit:150/mx,id:"d",lag:10,min:3,tone:i=>i===S.dl?"sun":S.pd?"bad":"acc"}); return {B,L:[above(B[S.dl],`${S.dl}일 ${man(v[S.dl])}`,{tone:"sun"})],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"위험한 곳",k:"직접 해보기",h:"딸기에게 가장 위험한 단계는?",legend:"8℃ 넘은 만큼×시간으로 어림했어요. 농장 22℃, 문 앞 25℃예요.",
       b:`<p>8℃를 넘는 정도 × 시간이 클수록 위험해요.</p>`,
       c:S=>{ const r=risk(S), m=r.indexOf(Math.max(...r)); return ctl(range("농장 대기","w0",S.w0,0,6,1,S.w0+"시간","0","6")+range("문 앞 대기","w1",S.w1,0,6,1,S.w1+"시간","0","6")+picks("가장 위험한 곳은?","gs",RN,S.gs))+`<p>${Math.max(...r)===0?"어디도 위험하지 않아요.":`<b>${RN[m]}</b>이 가장 위험해요.`} ${S.gs<0?"":S.gs===m?"맞아요.":"아니에요."}</p>`; },
       r:`따자마자 식히고 문 앞 대기를 줄여요.`,
       scene:S=>{ const r=risk(S), B=r.map((v,i)=>part("bar","k"+i,(i-2)*150,0,{w:60,d:50,h:6+v*2.2,m:v===Math.max(...r)&&v>0?"bad":"acc",grow:1})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${RN[i]} ${num(r[i])}`,{tone:r[i]===Math.max(...r)&&r[i]>0?"bad":"mute"})),V:[[-330,0,0],[330,0,0]]}; }},
      {n:"도구 쓰기",k:"직접 해보기",h:"문제에 맞는 도구를 골라요",
       b:`<p>문제를 고르고 어울리는 도구를 골라요.</p>`,
       c:S=>{ const ok=S.tl===S.sc; return ctl(picks("문제","sc",SCN,S.sc)+picks("도구","tl",TL,S.tl))+`<p>${SC[S.sc][0]}. ${ok?`<b>맞아요.</b>`:`<b>${SC[S.sc][1]}</b>가 더 맞아요.`} ${SC[S.sc][2]}</p>`; },
       r:`도구 하나로 끝나지 않을 때도 많아요.`,
       scene:S=>{ const ok=S.tl===S.sc, a=part("pack","pb",-200,0,{w:70,d:60,h:50,m:"bad"}), t=part("pad","tl",170,0,{w:170,d:90,h:8,m:ok?"green":"sun"}); return {B:[a,t],L:[above(a,SC[S.sc][0],{tone:"bad"}),above(t,ok?"맞아요":"다시 생각해요",{tone:ok?"ok":"bad"}),under(t,TL[S.tl],{tone:"sun"})],W:[{...link(a,t),arrow:1,tone:ok?"acc":"bad"}],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"되짚기",k:"개념",h:"상자에서 문 앞까지 한 줄로",
       b:`<p>1장에서는 <b>컨테이너</b>가 짐을 하나로 묶었어요. 2장은 물건을 <b>찾고 세고 쌓았어요</b>. 3장은 <b>차갑게 지키는 길</b>을 배웠어요. 4장은 길을 나누고 옮기고 막혀도 버티는 법이에요.</p><p>맨 위 ‘요약표’ 탭에서 한눈에 볼 수 있어요.</p>`,
       r:`물건 하나의 여행에는 이 도구들이 모두 섞여 있어요.`,
       scene:()=>{ const B=[part("logistics4Ship","j1",-300,-100,{w:150,d:60,h:70,lv:1,cols:3}),part("drawers","j2",-60,-100,{w:90,d:50,h:80}),part("logistics4Truck","j3",150,-100,{w:130,d:56,h:58,cold:1}),part("hub","j4",-150,100,{w:80,d:80,h:30,icon:"split"}),part("logistics4Truck","j5",50,100,{w:110,d:48,h:50}),part("tower","j6",250,100,{w:50,d:46,h:64,m:"acc"})]; return {B,L:[above(B[0],"1장 상자"),above(B[1],"2장 창고"),above(B[2],"3장 콜드 체인"),above(B[3],"4장 허브"),above(B[4],"마지막 구간"),above(B[5],"집",{tone:"ok"})],W:[{...link(B[0],B[1],{at:-150}),flow:go2(1.8,"sun",1)},{...link(B[1],B[2],{at:40}),flow:go2(1.8,"sun",1)},{...link(B[3],B[4]),flow:go2(1.8,"sun",1)},{...link(B[4],B[5]),flow:go2(1.8,"sun",1)}],V:[[-340,0,0],[330,0,0]]}; }}
    ]};
})();
