"use strict";
/* ═════════ 4장 우리 집의 온도 지키기 ═════════ */

// ───── 새 부품 세 개 ─────
// 방: 기본은 안쪽이 보이게 잘라 낸 방, ext는 겉모습. panes 유리 겹 수, coat 코팅, gas 가스, shade 가리개(1 커튼 2 블라인드 3 바깥 차양)
ART.hvac4Room=(w,d,h,o)=>{
  const t=o.t||8, wm=MAT[o.m||"white"], fl=MAT[o.fm||"steel"], n=o.panes??1, ww=(o.win??.4)*w, wx=(w-ww)/2, z0=h*.3, wh=h*.45, sh=o.shade||0;
  const pane=Y=>{ if(!n) return ""; let q=onF(wx-4,z0-4,ww+8,wh+8,Y,"#35445f",'class="k"');
    for(let i=0;i<n;i++){ const k=i*4; q+=onF(wx+k,z0+k,ww-2*k,wh-2*k,Y,i%2?(o.gas?"#d9ccf3":"#eef7fc"):(o.coat?"#9fd6d1":"#bfe0f3")); }
    if(sh===1) q+=onF(wx-2,z0-6,ww+4,wh+10,Y,"rgba(226,190,140,.92)")+onF(wx+ww*.45,z0-6,ww*.1,wh+10,Y,"rgba(150,110,60,.35)");
    if(sh===2) for(let i=0;i<6;i++) q+=onF(wx,z0+wh-(i+1)*wh/6,ww,wh/6*.55,Y,"#e9edf2");
    return q; };
  if(o.ext){ let s=cube(0,0,0,w,d,h,wm)+pane(d); if(sh===3) s+=cube(wx-8,d,z0+wh+8,ww+16,24,5,MAT.steel); return s; }
  return cube(0,0,0,w,d,6,fl)+cube(0,0,6,w,t,h-6,wm)+cube(0,t,6,t,d-t,h-6,wm)+pane(t);
};
SIZE.hvac4Room=[190,160,100];
// 온도 조절기: 앞 화면에 글자, 위쪽 다이얼(set 0~1이 방향), st는 불 색
ART.hvac4Dial=(w,d,h,o)=>{
  const bh=h*.6, hd=h*.2, r=Math.min(w,d)*.3, cx=w/2, cy=d/2, m=mat(o,"white"), a=(o.set??.5)*Math.PI*1.5+Math.PI*.75;
  let s=cube(0,0,0,w,d,bh,m)+onF(w*.1,bh*.3,w*.8,bh*.5,d,"#16203a",'class="k"');
  if(o.text) s+=word(o.text,"F",w/2,d,bh*.42,o.fs||17,o.st==="off"?"#8a99ad":"#7cf0b0");
  s+=onF(w*.14,bh*.1,w*.1,bh*.1,d,LED[o.st||"ok"],'class="n led l0"')+cyl(cx,cy,bh,r,hd,MAT.steel)+disc(cx,cy,bh+hd,r*.78,"#eef2f7",NOL);
  return s+line([[cx,cy,bh+hd],[cx+r*.7*Math.cos(a),cy+r*.7*Math.sin(a),bh+hd]],"#35445f",3.500);
};
SIZE.hvac4Dial=[92,70,96];
// 난방 장치: kind 0 바닥 관(굽이굽이), 1 라디에이터, 2 옛 구들. m은 물이나 돌의 색, cov는 구들장을 덮은 몫
ART.hvac4Pipe=(w,d,h,o)=>{
  const k=o.kind||0, hot=MAT[o.m||"sun"];
  if(k===1){ const n=Math.max(4,Math.floor(w/16)); let s=cube(w*.04,0,h*.03,w*.92,6,h*.07,MAT.steel)+cube(w*.04,0,h*.9,w*.92,6,h*.07,MAT.steel);
    for(let i=0;i<n;i++) s+=cube(w*.06+i*(w*.88/n),0,h*.1,w*.88/n*.7,10,h*.8,hot); return s; }
  if(k===0){ const n=o.n||5, y=i=>d*(.14+.72*i/(n-1)); let a=[]; for(let i=0;i<n;i++) a.push([i%2?w*.92:w*.08,y(i),h],[i%2?w*.08:w*.92,y(i),h]);
    return cube(0,0,0,w,d,h,MAT[o.fm||"white"])+onT(0,0,w,d,h,"rgba(255,255,255,.2)")+line(a,"rgba(10,18,34,.4)",9)+line(a,hot[1],5.500); }
  const b=h*.24, rd=b+h*.14; let s=cube(w*.1,0,0,w*.9,d,b,MAT.navy)+cube(w*.1,d*.34,b,w*.78,8,rd-b,MAT.steel)+cube(w*.22,d*.64,b,w*.78,8,rd-b,MAT.steel);
  const p=[[w*.12,d*.17,b],[w*.94,d*.17,b],[w*.94,d*.5,b],[w*.14,d*.5,b],[w*.14,d*.82,b],[w*.94,d*.82,b]]; s+=line(p,"rgba(230,235,245,.8)",6);
  const c=o.cov??.5; if(c>0) s+=cube(w*.1,0,rd,w*.8*c,d,h*.1,hot);
  return s+cube(0,d*.28,0,w*.1,d*.44,h*.36,MAT.navy)+onF(w*.015,h*.05,w*.07,h*.15,d*.72,"#ff9d3a",'class="n"')+cube(w*.92,d*.74,0,12,12,h,MAT.steel);
};
SIZE.hvac4Pipe=[200,150,20];

// 자주 쓰는 도우미는 레슨 안에서 따로 정해요.

{ // ───── 집 안의 온도 지키기: 가전의 열, 에어컨 용량
  const H=40, SUN=400, PPL=200, C=600000;
  const AP=[["없음",0],["조명·TV",160],["컴퓨터",310],["조리",1310]];
  const gain=S=>PPL+AP[S.ap][1];
  const t1h=S=>26+(32+gain(S)/H-26)*(1-Math.exp(-H*3600/C));
  const hold=S=>H*6+gain(S), need=S=>H*6+SUN+gain(S), q=S=>S.cp*1000, W=v=>num(v)+" W";
  const run=S=>{ const L=need(S), Q=q(S); if(Q<L) return {ok:0,teq:32+(SUN+gain(S)-Q)/H}; const on=C/Math.max(1,Q-L), off=C/L; return {ok:1,duty:L/Q,on:on/60,off:off/60}; };
  more(KEEP["room"],{init:{ap:1,cp:2},goals:[["가전과 사람의 열",0],["에어컨 용량 고르기",1]],steps:[
    {n:"가전의 열",k:"직접 해보기",h:"전기 쓰는 기기도 난로예요",legend:"사람은 한 명에 100 W로 보았어요. 벽으로 새는 열은 40 W/℃예요.",
     b:`<p>전기를 쓰는 기기는 결국 <b>열</b>을 내놓아요. 사람도 한 명에 100 W쯤 내놓는다고 해 봐요.</p>`,
     c:S=>ctl(picks("켜 둔 가전 (차례로 더해요)","ap",AP.map(a=>a[0]),S.ap))+`<p>열 <b>${W(gain(S))}</b>가 쌓여요. 에어컨이 없으면 1시간 뒤 <b>${t1h(S).toFixed(1)}℃</b>예요.</p><p>26℃를 지키려면 ${W(hold(S))}를 빼야 해요.</p>`,
     r:`쓴 전기 1 kWh는 방에 약 1 kWh의 열이 돼요.`,
     hud:S=>[["집 안에서 나오는 열",W(gain(S)),1],["1시간 뒤 실내",t1h(S).toFixed(1)+"℃",0]],
     scene:S=>{ const lv=S.ap, T=t1h(S), room=part("hvac4Room","room",120,0,{m:"white",fm:T>=30?"bad":T>=28?"sun":"steel"}), ppl=part("crowd","ppl",-290,-100,{w:90,d:70,n:2}), B=[room,ppl], L=[above(room,T.toFixed(1)+"℃",{tone:T>=28?"bad":"sun"}),under(ppl,"사람 2명")];
       if(lv>=1){ const tv=part("monitor","tv",-290,60,{w:110,d:50,h:90,icon:"play"}); B.push(tv); L.push(under(tv,"TV·조명")); }
       if(lv>=2){ const pc=part("laptop","pc",-150,-100,{w:90,d:68,h:70}); B.push(pc); L.push(under(pc,"컴퓨터")); }
       if(lv>=3){ const pot=part("bucket","pot",-150,60,{w:60,d:60,h:50,n:0}); B.push(pot); L.push(under(pot,"전기 조리")); }
       return {B,L:[...L,{id:"g",x:-25,y:0,z:0,dy:34,text:"+"+W(gain(S)),tone:"sun"}],W:[{p:[[-60,0,40],[10,0,40]],tone:"sun thick",arrow:1,flow:go2(1.4,"sun",1+lv)}]}; }},
    {n:"용량 고르기",k:"직접 해보기",h:"에어컨은 얼마나 커야 할까요?",legend:SIM,
     b:`<p>빼야 할 열은 벽과 틈, 햇볕, 사람, 가전의 열을 모두 더한 값이에요. 용량은 이보다 커야 해요.</p>`,
     c:S=>{ const L=need(S), r=run(S); return ctl(range("에어컨 용량","cp",S.cp,1,4,.5,S.cp.toFixed(1)+" kW","작게","크게"))+`<p>필요 <b>${W(L)}</b>, 용량 ${W(q(S))}. ${r.ok?`전체 시간의 <b>${Math.round(r.duty*100)}%</b>만 일해요. 켜지면 ${num(r.on)}분, 꺼지면 ${num(r.off)}분이에요.`:`열이 남아서 ${r.teq<36?`방이 ${Math.round(r.teq)}℃ 근처에서 멈춰요`:"온도가 계속 올라가요"}.`}</p>`; },
     r:`방을 1℃ 식히는 데 600 kJ이 든다고 보았어요.`,
     hud:S=>[["빼야 할 열",W(need(S)),1],["에어컨 용량",W(q(S)),0]],
     scene:S=>{ const L=need(S), Q=q(S), r=run(S), room=part("hvac4Room","room",-210,0,{m:"white",fm:r.ok?"acc":"bad"}), b1=part("bar","need",-30,0,{w:56,d:56,h:Math.max(6,L/20),m:"sun",grow:1}), b2=part("bar","cap",110,0,{w:56,d:56,h:Math.max(6,Q/20),m:r.ok?"acc":"bad",grow:1}), ck=part("clock","duty",270,0,{t:r.ok?r.duty:1,st:r.ok?"ok":"bad"});
       return {B:[room,b1,b2,ck],L:[under(room,"방"),above(b1,"필요 "+W(L),{tone:"sun"}),under(b2,"용량 "+W(Q),{tone:r.ok?"mute":"bad"}),under(ck,r.ok?`일하는 시간 ${Math.round(r.duty*100)}%`:"쉴 틈이 없어요",{tone:r.ok?"mute":"bad"})]}; }}
  ]});
}

const HEATLOAD=(()=>{
  const V=48, AWALL=21.6, AR=20, UWIN=2.8, SHGC=.75, INT=300, C=600000;
  const QL=[["나쁨",1.2,.8],["보통",.6,.4],["좋음",.3,.2]], ACH=[1,.5,.2], DIR=["남","동","서","북"], SUNI=[300,450,550,100], NM=["벽","지붕","창","틈새"];
  const f1=v=>(Math.round(v*10)/10).toFixed(1), W=v=>num(v)+" W", kW=v=>f1(v/1000)+" kW";
  const ua=S=>[QL[S.q][1]*(AWALL-S.win),QL[S.q][2]*AR,UWIN*S.win,.335*V*ACH[S.lk]], tot=a=>a[0]+a[1]+a[2]+a[3];
  const sun=S=>S.win*SUNI[S.ori]*SHGC*(S.sh?.25:1), dtW=S=>20-S.out, dtS=S=>S.hot-26, cool=S=>tot(ua(S))*dtS(S)+sun(S)+INT, warm=S=>tot(ua(S))*dtW(S);
  const SC=[{q:1,ori:0,roof:1,lk:1,t:"남향 보통 집",s:"보통"},{q:0,ori:2,roof:1,lk:0,t:"서향 낡은 집",s:"서향·낡음"},{q:2,ori:3,roof:0,lk:2,t:"북향 새 집",s:"북향·새집"}];
  const scL=p=>(QL[p.q][1]*(AWALL-3)+QL[p.q][2]*AR*p.roof+UWIN*3+.335*V*ACH[p.lk])*7+3*SUNI[p.ori]*SHGC+INT, L0=scL(SC[0]);
  // 열이 지나는 길 네 곳: [안쪽 끝, 바깥 끝]
  const GEO=[[[-70,30,52],[-170,30,52]],[[0,0,104],[0,0,215]],[[0,-60,60],[0,-150,60]],[[-70,62,26],[-170,62,26]]];
  // 잘라 낸 방과 열이 지나는 화살표. dir -1 나가는 열, 1 들어오는 열. unit이 있으면 W/℃로 적어요.
  const house=(S,dt,dir,show,hi=-1,unit)=>{ const u=ua(S), room=part("hvac4Room","room",0,0,{m:"white",win:Math.min(.8,.1+S.win*.1),panes:2}), roof=part("pad","roof",0,0,{w:190,d:160,h:8,z:118,m:"steel"}), Wr=[], L=[];
    u.forEach((x,i)=>{ if(!show[i]) return; const w=x*dt, [a,b]=GEO[i], dim=hi>=0&&hi!==i, tn=dir>0?"sun":"bad";
      Wr.push({p:dir>0?[b,a]:[a,b],tone:(dim?"mute":tn)+" thick",arrow:1,over:1,flow:dim?null:go2(1.5,tn,Math.min(5,Math.max(1,Math.round(w/(unit?3:180)))))});
      L.push({id:"lb"+i,x:b[0],y:b[1],z:b[2],dy:-22,text:`${NM[i]} ${unit?f1(w)+" W/℃":W(w)}`,tone:dim?"mute":dir>0?"sun":"bad"}); });
    return {B:[room,roof],L,W:Wr}; };
  const cycle=cap=>{ const Q=cap*1000; if(Q<L0) return {ok:0}; const on=C/(Q-L0)/60, off=C/L0/60; return {ok:1,on,off,cph:60/(on+off),duty:L0/Q}; };
  const verdict=r=>r<1?["모자라요","bad"]:r<=1.3?["알맞아요","green"]:r<=2?["여유가 커요","sun"]:["너무 커요","bad"];
  const need=S=>Math.max(cool(S),warm(S));
  return {id:"heatload",title:"방 하나에 필요한 용량",sub:"열이 새는 곳을 모두 더해서 알맞은 크기를 찾아요.",legend:"U값과 햇볕 세기는 대략의 값으로 계산한 예시예요.",key:"냉방 부하 난방 부하 U값 열관류율 에어컨 용량 평수 틈새",
    init:()=>({step:0,el:0,q:1,win:3,lk:1,out:-5,hot:33,ori:2,sh:0,py:6,sc:0,cap:2,kc:3}),
    goals:[["열이 새는 네 길",0],["창과 틈새 셈하기",2],["겨울과 여름의 부하",4],["평수 어림의 한계",5],["알맞은 용량 고르기",7]],
    hud:S=>{ const s=S.step, a=ua(S);
      if(s===0) return [[NM[S.el],f1(a[S.el])+" W/℃",1],["모두 합치면",f1(tot(a))+" W/℃",0]];
      if(s===1) return [["온도 차",dtW(S)+"℃",0],["벽 + 지붕",W((a[0]+a[1])*dtW(S)),1]];
      if(s===2) return [["창",W(a[2]*dtW(S)),1],["틈새",W(a[3]*dtW(S)),1]];
      if(s===3) return [["겨울 난방열",W(warm(S)),1],["1℃당",f1(tot(a))+" W",0]];
      if(s===4) return [["햇볕",W(sun(S)),1],["여름 냉방열",W(cool(S)),1]];
      if(s===5){ const p=SC[S.sc], ar=S.py*3.3; return [["어림",kW(S.py*350),0],["계산",kW(scL(p)*ar/20),1]]; }
      if(s===6){ const c=cycle(S.cap); return [["필요한 열",W(L0),0],["시간당 켜짐",c.ok?f1(c.cph)+"번":"계속",1]]; }
      return [["필요한 열",W(need(S)),1],["고른 용량",W(S.kc*1000),0]]; },
    steps:[
      {n:"새는 곳",k:"직접 해보기",h:"열이 새는 길은 네 곳이에요",
       b:`<p>겨울에 방의 열은 <b>벽, 지붕, 창, 틈새</b>로 빠져나가요. 여름에는 같은 길로 들어와요.</p>`,
       c:S=>{ const a=ua(S), t=[`벽 ${f1(AWALL-S.win)}㎡ × U값 ${QL[S.q][1]}`,`지붕 ${AR}㎡ × U값 ${QL[S.q][2]}`,`창 ${S.win}㎡ × U값 ${UWIN}`,`공기 ${V}㎥ × 시간당 ${ACH[S.lk]}번 × 0.335`][S.el]; return ctl(picks("어디로 새나요?","el",NM,S.el))+`<p>${t} = <b>${f1(a[S.el])} W/℃</b>예요.</p><p>${S.el===3?"공기 1㎥를 1℃ 올리는 데 약 0.335 Wh가 들어요.":"안팎 온도가 1℃ 다를 때 새는 열이에요."}</p>`; },
       r:`U값은 열이 얼마나 쉽게 지나는지 나타내요. 작을수록 좋아요.`,
       scene:S=>house(S,1,-1,[1,1,1,1],S.el,1)},
      {n:"벽과 지붕",k:"직접 해보기",h:"벽 한 겹을 지나는 열을 셈해요",
       b:`<p>벽이나 지붕을 지나는 열은 <b>U값 × 넓이 × 온도 차</b>예요.</p>`,
       c:S=>{ const a=ua(S), d=dtW(S); return ctl(picks("단열","q",QL.map(x=>x[0]),S.q)+range("바깥 온도","out",S.out,-15,10,1,S.out+"℃","한겨울","포근"))+`<p>온도 차 ${d}℃<br>벽 ${QL[S.q][1]} × ${f1(AWALL-S.win)} × ${d} = <b>${W(a[0]*d)}</b><br>지붕 ${QL[S.q][2]} × ${AR} × ${d} = <b>${W(a[1]*d)}</b></p>`; },
       r:`단열 나쁨, 보통, 좋음은 벽 U값 1.2, 0.6, 0.3이에요.`,
       scene:S=>house(S,dtW(S),-1,[1,1,0,0])},
      {n:"창과 틈새",k:"직접 해보기",h:"작은 창과 작은 틈이 커요",
       b:`<p>창은 U값이 벽의 4배가 넘어요. 틈새는 공기가 드나들며 열을 가져가요.</p>`,
       c:S=>{ const a=ua(S), d=dtW(S); return ctl(range("창 넓이","win",S.win,1,6,1,S.win+"㎡","작게","크게")+picks("틈새","lk",["많음","보통","적음"],S.lk))+`<p>창 ${UWIN} × ${S.win} × ${d} = <b>${W(a[2]*d)}</b><br>틈새 ${f1(a[3])} × ${d} = <b>${W(a[3]*d)}</b></p>`; },
       r:`틈새는 시간당 공기가 바뀌는 횟수로 어림해요.`,
       scene:S=>house(S,dtW(S),-1,[1,0,1,1])},
      {n:"겨울 합계",k:"직접 해보기",h:"새는 열을 모두 더해요",
       b:`<p>네 길로 새는 열을 더하면 겨울의 <b>난방열</b>이에요. 난방기는 이보다 커야 해요.</p>`,
       c:S=>{ const a=ua(S), d=dtW(S); return ctl(picks("단열","q",QL.map(x=>x[0]),S.q)+range("바깥 온도","out",S.out,-15,10,1,S.out+"℃","한겨울","포근"))+`<p>${W(a[0]*d)} + ${W(a[1]*d)} + ${W(a[2]*d)} + ${W(a[3]*d)} = <b>${W(warm(S))}</b></p>`; },
       r:`단열이 나쁘면 바깥 1℃ 차이로 늘어나는 열도 커져요.`,
       scene:S=>{ const a=ua(S), d=dtW(S), v=a.map(x=>x*d), B=chart(v,{sp:100,w:56,d:56,unit:.18,id:"hb",x:-190,tone:i=>["acc","violet","sun","green"][i]}), rad=part("hvac4Pipe","rad",270,0,{kind:1,w:110,d:30,h:80,m:"sun"});
         return {B:[...B,rad],L:[...B.map((b,i)=>(i%2?under:above)(b,`${NM[i]} ${W(v[i])}`,{tone:"mute"})),above(rad,"난방열 "+W(warm(S)),{tone:"sun"})],W:[{...link(B[3],rad),flow:go2(1.4,"sun",3)}]}; }},
      {n:"여름 햇볕",k:"직접 해보기",h:"여름에는 햇볕이 가장 커요",
       b:`<p>여름에는 창으로 드는 <b>햇볕</b>이 가장 커요. 창이 향한 쪽과 차양에 따라 크게 달라요.</p>`,
       c:S=>{ const s=sun(S), cd=tot(ua(S))*dtS(S); return ctl(picks("창이 향한 쪽","ori",DIR,S.ori)+picks("차양","sh",["없음","바깥 차양"],S.sh))+`<p>햇볕 <b>${W(s)}</b> + 벽·창·틈새 ${W(cd)} + 사람·가전 ${W(INT)} = <b>${W(cool(S))}</b>예요.</p>`; },
       r:`맑은 날 한낮의 어림값이에요. 서쪽은 오후에 강해요.`,
       scene:S=>{ const s=sun(S), cd=tot(ua(S))*dtS(S), room=part("hvac4Room","room",-210,0,{ext:1,panes:2,shade:S.sh?3:0,win:.5}), v=[cd,s,INT], B=[room,...v.map((x,i)=>part("bar","sb"+i,-20+i*130,0,{w:56,d:56,h:Math.max(5,x/8),m:["steel","sun","violet"][i],grow:1}))];
         return {B,L:[under(room,DIR[S.ori]+"향 창"),...B.slice(1).map((b,i)=>(i===1?under:above)(b,["벽·창·틈새","햇볕","사람·가전"][i]+" "+W(v[i]),{tone:i===1?"sun":"mute"}))],W:[{p:[[-210,210,150],[-210,92,70]],tone:"sun thick",arrow:1,over:1,flow:go2(1.2,"sun",Math.min(5,Math.max(1,Math.round(s/250))))}],V:[[-210,220,150]]}; }},
      {n:"평수 어림",k:"직접 해보기",h:"평수로만 어림하면 틀려요",
       b:`<p>흔히 <b>평수</b>만 보고 에어컨을 골라요. 1평에 0.35 kW로 어림하면 얼마나 틀릴까요?</p>`,
       c:S=>{ const p=SC[S.sc], a=S.py*3.3, calc=scL(p)*a/20, rule=S.py*350; return ctl(range("방 넓이","py",S.py,3,15,1,S.py+"평","3평","15평")+picks("집","sc",SC.map(x=>x.s),S.sc))+`<p>${S.py}평은 ${f1(a)}㎡예요. 어림 <b>${kW(rule)}</b>, 계산 <b>${kW(calc)}</b>이라 어림이 계산의 <b>${Math.round(rule/calc*100)}%</b>예요.</p>`; },
       r:`평수만 보면 단열, 햇볕, 층수를 몰라요.`,
       scene:S=>{ const p=SC[S.sc], a=S.py*3.3, calc=scL(p)*a/20, rule=S.py*350, room=part("hvac4Room","room",-210,0,{m:"white",fm:S.sc===1?"bad":S.sc===2?"acc":"steel",win:[.4,.6,.25][S.sc],panes:[2,1,3][S.sc]}), b1=part("bar","rule",-10,0,{w:60,d:60,h:Math.max(6,rule/25),m:"steel",grow:1}), b2=part("bar","calc",130,0,{w:60,d:60,h:Math.max(6,calc/25),m:"sun",grow:1});
         return {B:[room,b1,b2],L:[under(room,p.t),above(b1,"어림 "+kW(rule),{tone:"mute"}),above(b2,"계산 "+kW(calc),{tone:"sun"})]}; }},
      {n:"큰 용량",k:"직접 해보기",h:"큰 에어컨이 늘 좋진 않아요",legend:SIM,
       b:`<p>용량이 필요한 열보다 훨씬 크면 방이 금방 식어서 자주 <b>켜졌다 꺼져요</b>.</p>`,
       c:S=>{ const c=cycle(S.cap); return ctl(range("에어컨 용량","cap",S.cap,.8,6,.2,f1(S.cap)+" kW","작게","크게"))+`<p>필요한 열은 <b>${W(L0)}</b>예요.</p><p>${c.ok?`켜지면 ${num(c.on)}분, 꺼지면 ${num(c.off)}분이에요. 한 시간에 <b>${f1(c.cph)}번</b> 켜져요.`:"용량이 모자라서 <b>쉬지 못하고</b> 계속 돌아요."}</p>`; },
       r:`짧게 돌면 습기를 덜 빼요. 3장에서 이어져요.`,
       scene:S=>{ const c=cycle(S.cap), cyc=c.ok?c.on+c.off:1, v=seq(30,i=>!c.ok||(i*2)%cyc<c.on?60:6), B=chart(v,{sp:20,w:15,d:40,y:-70,id:"cy",lag:6,tone:i=>v[i]>30?(c.ok?"acc":"bad"):"steel"}), ck=part("clock","duty",-110,110,{t:c.ok?c.duty:1,st:c.ok?"ok":"bad"}), ac=part("hub","ac",110,110,{w:100,d:70,h:40,m:"white",st:c.ok?"ok":"bad"});
         return {B:[...B,ck,ac],L:[above(B[0],"1시간을 2분씩 나눈 모습",{tone:"mute",dy:-40}),under(ck,c.ok?`일하는 시간 ${Math.round(c.duty*100)}%`:"쉴 틈이 없어요",{tone:c.ok?"mute":"bad"}),under(ac,"에어컨 "+f1(S.cap)+" kW")]}; }},
      {n:"용량 정하기",k:"직접 해보기",h:"여름과 겨울 중 큰 쪽에 맞춰요",
       b:`<p>냉난방 겸용 기계라면 여름과 겨울에 필요한 열 중 <b>큰 쪽</b>에 맞춰 용량을 골라요.</p>`,
       c:S=>{ const n=need(S), r=S.kc*1000/n, [vd]=verdict(r); return ctl(range("고른 용량","kc",S.kc,1,8,.5,f1(S.kc)+" kW","작게","크게"))+`<p>여름 ${W(cool(S))}, 겨울 ${W(warm(S))}. 큰 쪽의 ${Math.round(r*100)}%를 골라서 <b>${vd}</b>.</p>`; },
       r:`앞 단계에서 바꾼 창 방향과 바깥 온도가 이어져서 계산돼요.`,
       scene:S=>{ const n=need(S), Q=S.kc*1000, r=Q/n, [vd,tn]=verdict(r), room=part("hvac4Room","room",-250,0,{ext:1,panes:2,shade:S.sh?3:0}), v=[cool(S),warm(S)], B=[room,...v.map((x,i)=>part("bar","nd"+i,-90+i*130,0,{w:50,d:50,h:Math.max(6,x/20),m:["sun","acc"][i],grow:1})),part("bar","qq",170,0,{w:50,d:50,h:Math.max(6,Q/20),m:tn,grow:1}),part("safe","vd",290,0,{icon:r>=1&&r<=1.3?"check":"x",m:tn})];
         return {B,L:[under(room,DIR[S.ori]+"향 창"),above(B[1],"여름 "+W(v[0]),{tone:"sun"}),above(B[2],"겨울 "+W(v[1]),{tone:"mute"}),above(B[3],"용량 "+W(Q),{tone:"mute"}),under(B[4],vd,{tone:r>=1&&r<=1.3?"ok":"bad"})]}; }}
    ]};
})();

const WINDOWS=(()=>{
  const A=3, DT=20, UWALL=.6;
  const GL=[["홑창",5.8,.85],["이중창",2.8,.76],["삼중창",1.9,.68]], GAP=[6,9,12,15,20], UAIR=[3.3,3.0,2.8,2.8,2.9], UARG=[3.1,2.8,2.6,2.6,2.7], LE=[[2.8,2.6],[1.8,1.5]];
  const TY=[["투명 이중",2.8,.76],["로이 보온형",1.6,.62],["로이 차열형",1.7,.38]], TYS=["투명 이중","보온형","차열형"], SHD=[["없음",1],["얇은 커튼",.8],["안쪽 블라인드",.6],["바깥 차양",.25]];
  const DIR=["남","동","서","북"], SI=[300,450,550,100], GOAL=[400,110], S7=[0,2,3];
  const f1=v=>(Math.round(v*10)/10).toFixed(1), W=v=>num(v)+" W", loss=u=>u*A*DT, alt=i=>i%2?under:above;
  const gas=S=>S.gs?"아르곤":"공기", uGap=S=>(S.gs?UARG:UAIR)[S.gp];
  const arrow=(x,w)=>({p:[[x,210,150],[x,92,70]],tone:"sun thick",arrow:1,over:1,flow:go2(1.2,"sun",Math.min(5,Math.max(1,Math.round(w/120))))});
  const summer=(u,sf,ori,ix)=>A*(ix??SI[ori])*u*sf;
  return {id:"windows",title:"창문이 가장 약해요",sub:"유리를 겹치고, 코팅하고, 가려서 창으로 새는 열을 줄여요.",legend:"U값과 햇볕 세기는 대략의 값이에요. 제품마다 달라요.",key:"창문 이중창 삼중창 로이 유리 U값 차양 커튼 태양열 취득 계수",
    init:()=>({step:0,wa:2,gl:0,gp:2,gs:0,co:1,cg:1,ty:1,ix:400,sd:0,ori:2,t7:0,s7:0}),
    goals:[["창이 벽보다 약한 까닭",0],["겹 수와 U값",1],["틈과 가스, 코팅",3],["햇볕 들이기와 가리기",5],["방향별 창 설계",6]],
    hud:S=>{ const s=S.step, ty=TY[S.ty];
      if(s===0) return [["벽",W(UWALL*S.wa*DT),0],["홑창",W(5.8*S.wa*DT),1]];
      if(s===1) return [["U값",GL[S.gl][1]+"",1],["새는 열",W(loss(GL[S.gl][1])),1]];
      if(s===2) return [["틈",GAP[S.gp]+" mm",0],["U값",uGap(S)+"",1]];
      if(s===3) return [["U값",LE[S.co][S.cg]+"",1],["새는 열",W(loss(LE[S.co][S.cg])),1]];
      if(s===4) return [["들어오는 햇볕",W(summer(ty[2],1,0,S.ix)),1],["겨울 새는 열",W(loss(ty[1])),0]];
      if(s===5) return [["가리개",SHD[S.sd][0],0],["들어오는 햇볕",W(summer(ty[2],SHD[S.sd][1],0,S.ix)),1]];
      const t=TY[S.t7]; return [["여름 햇볕열",W(summer(t[2],SHD[S7[S.s7]][1],S.ori)),1],["겨울 새는 열",W(loss(t[1])),1]]; },
    steps:[
      {n:"창 한 장",k:"직접 해보기",h:"같은 넓이인데 열이 10배",
       b:`<p>벽은 두꺼운 이불, 홑창은 얇은 홑이불이에요. 같은 넓이라도 유리로는 열이 훨씬 빨리 빠져요.</p>`,
       c:S=>ctl(range("창 넓이","wa",S.wa,.5,6,.5,S.wa+"㎡","작게","크게"))+`<p>실내 20℃, 바깥 0℃일 때 같은 ${S.wa}㎡의 벽은 <b>${W(UWALL*S.wa*DT)}</b>, 홑창은 <b>${W(5.8*S.wa*DT)}</b>가 새요.</p><p>창이 벽보다 약 ${f1(5.8/UWALL)}배 더 새요.</p>`,
       r:`홑창 U값 5.8, 벽 U값 0.6으로 계산했어요.`,
       scene:S=>{ const room=part("hvac4Room","room",-210,0,{win:.15+S.wa/6*.55,panes:1}), b1=part("bar","wl",20,0,{w:56,d:56,h:Math.max(6,UWALL*S.wa*DT/4),m:"steel",grow:1}), b2=part("bar","wn",160,0,{w:56,d:56,h:Math.max(6,5.8*S.wa*DT/4),m:"bad",grow:1});
         return {B:[room,b1,b2],L:[under(room,"홑창 "+S.wa+"㎡"),above(b1,"벽 "+W(UWALL*S.wa*DT),{tone:"mute"}),under(b2,"홑창 "+W(5.8*S.wa*DT),{tone:"bad"})],W:[{p:[[0,-60,60],[0,-150,60]].map(([x,y,z])=>[x-210,y,z]),tone:"bad thick",arrow:1,over:1,flow:go2(1.3,"bad",Math.min(5,Math.max(1,Math.round(5.8*S.wa*DT/180))))}]}; }},
      {n:"겹 수",k:"직접 해보기",h:"겹이 늘면 U값이 줄어요",
       b:`<p>유리를 겹치면 사이에 갇힌 <b>공기</b>가 열을 막아요. U값이 작을수록 열이 천천히 지나가요.</p>`,
       c:S=>{ const u=GL[S.gl][1]; return ctl(picks("창","gl",GL.map(g=>g[0]),S.gl))+`<p>U값 ${u} × ${A}㎡ × ${DT}℃ = <b>${W(loss(u))}</b>예요.</p><p>홑창보다 <b>${Math.round((1-u/5.8)*100)}%</b> 줄었어요.</p>`; },
       r:`한 겹을 더할 때 얻는 이득은 점점 줄어요.`,
       scene:S=>{ const room=part("hvac4Room","room",-215,0,{panes:S.gl+1,win:.5}), v=GL.map(g=>loss(g[1])), B=[room,...v.map((x,i)=>part("bar","gb"+i,i*130,0,{w:50,d:50,h:x/4,m:i===S.gl?"sun":"steel",grow:1}))];
         return {B,L:[under(room,GL[S.gl][0]),...B.slice(1).map((b,i)=>above(b,`${GL[i][0]} ${W(v[i])}`,{tone:i===S.gl?"sun":"mute"}))]}; }},
      {n:"틈과 가스",k:"직접 해보기",h:"유리 사이 틈도 중요해요",
       b:`<p>틈이 너무 좁으면 열이 유리를 타고 건너고, 너무 넓으면 공기가 돌며(대류) 열을 날라요.</p>`,
       c:S=>ctl(range("유리 사이 틈","gp",S.gp,0,4,1,GAP[S.gp]+" mm","6 mm","20 mm")+picks("채운 기체","gs",["공기","아르곤"],S.gs))+`<p>${gas(S)} ${GAP[S.gp]} mm: U값 <b>${uGap(S)}</b>, 새는 열 <b>${W(loss(uGap(S)))}</b>예요.</p>`,
       r:`12~15 mm가 가장 알맞아요. 아르곤은 공기보다 열을 덜 전해요.`,
       scene:S=>{ const room=part("hvac4Room","room",-215,0,{panes:2,gas:S.gs,win:.5}), v=(S.gs?UARG:UAIR).map(loss), B=[room,...chart(v,{sp:70,w:48,d:50,unit:.6,x:-30,id:"gp",tone:i=>i===S.gp?"sun":"steel"})];
         return {B,L:[under(room,`틈 ${GAP[S.gp]} mm`),...B.slice(1).map((b,i)=>above(b,GAP[i]+"",{tone:i===S.gp?"sun":"mute",dy:-22}))]}; }},
      {n:"코팅",k:"직접 해보기",h:"보이지 않는 열을 되돌려요",
       b:`<p>유리 안쪽에 얇은 금속 코팅을 입힌 <b>로이(Low-E) 유리</b>는 눈에 안 보이는 열복사를 되돌려요.</p>`,
       c:S=>ctl(picks("코팅","co",["없음","로이 코팅"],S.co)+picks("채운 기체","cg",["공기","아르곤"],S.cg))+`<p>U값 <b>${LE[S.co][S.cg]}</b>, 새는 열 <b>${W(loss(LE[S.co][S.cg]))}</b>로 코팅 없는 공기 이중창보다 ${Math.round((1-LE[S.co][S.cg]/2.8)*100)}% 줄었어요.</p>`,
       r:`빛은 지나가고 열복사만 되돌려요.`,
       scene:S=>{ const room=part("hvac4Room","room",-215,0,{panes:2,win:.5,coat:S.co,gas:S.cg}), v=[LE[0][0],LE[0][1],LE[1][0],LE[1][1]].map(loss), cur=S.co*2+S.cg, B=[room,...v.map((x,i)=>part("bar","cb"+i,-20+i*105,0,{w:46,d:46,h:x/3,m:i===cur?"sun":"steel",grow:1}))];
         return {B,L:[under(room,S.co?"로이 코팅":"코팅 없음"),...B.slice(1).map((b,i)=>alt(i)(b,["공기","아르곤","로이+공기","로이+아르곤"][i],{tone:i===cur?"sun":"mute"}))]}; }},
      {n:"햇볕 들이기",k:"직접 해보기",h:"겨울엔 들이고 여름엔 막아요",
       b:`<p>유리가 햇볕을 들이는 정도는 <b>태양열 취득 계수</b>예요. 1이면 모두 들이고 0이면 모두 막아요.</p>`,
       c:S=>{ const t=TY[S.ty]; return ctl(picks("유리","ty",TYS,S.ty)+range("창에 닿는 햇볕","ix",S.ix,100,600,50,S.ix+" W/㎡","흐림","맑은 서향"))+`<p>${t[0]}: ${A} × ${S.ix} × ${t[2]} = <b>${W(summer(t[2],1,0,S.ix))}</b>의 햇볕이 들어와요. 겨울에는 ${W(loss(t[1]))}가 새요.</p>`; },
       r:`겨울엔 햇볕을 들이고 여름엔 막아야 해서 로이 유리도 둘로 나뉘어요.`,
       scene:S=>{ const t=TY[S.ty], s=summer(t[2],1,0,S.ix), room=part("hvac4Room","room",-215,0,{ext:1,panes:2,coat:S.ty?1:0,win:.5}), b1=part("bar","sg",0,0,{w:56,d:56,h:Math.max(5,s/8),m:"sun",grow:1}), b2=part("bar","lg",150,0,{w:56,d:56,h:Math.max(5,loss(t[1])/8),m:"acc",grow:1});
         return {B:[room,b1,b2],L:[under(room,t[0]),above(b1,"여름 햇볕 "+W(s),{tone:"sun"}),above(b2,"겨울 새는 열 "+W(loss(t[1])),{tone:"mute"})],W:[arrow(-215,s)],V:[[-215,220,150]]}; }},
      {n:"차양과 커튼",k:"직접 해보기",h:"가릴 거라면 바깥에서요",
       b:`<p>햇볕은 유리를 지나면 이미 방 안의 열이에요. 그래서 <b>바깥에서</b> 가릴수록 효과가 커요.</p>`,
       c:S=>{ const t=TY[S.ty], f=SHD[S.sd][1]; return ctl(picks("가리개","sd",SHD.map(x=>x[0]),S.sd))+`<p>${A} × ${S.ix} × ${t[2]} × ${f} = <b>${W(summer(t[2],f,0,S.ix))}</b>가 들어와요.</p><p>가리지 않을 때보다 <b>${Math.round((1-f)*100)}%</b> 줄었어요.</p>`; },
       r:`겨울 밤 두꺼운 커튼은 열을 조금 덜 빠지게 해요.`,
       scene:S=>{ const t=TY[S.ty], v=SHD.map(x=>summer(t[2],x[1],0,S.ix)), room=part("hvac4Room","room",-215,0,{ext:1,panes:2,coat:S.ty?1:0,shade:S.sd,win:.5}), B=[room,...v.map((x,i)=>part("bar","sh"+i,i*100,0,{w:44,d:44,h:Math.max(5,x/8),m:i===S.sd?"sun":"steel",grow:1}))];
         return {B,L:[under(room,SHD[S.sd][0]),...B.slice(1).map((b,i)=>alt(i)(b,i===S.sd?W(v[i]):SHD[i][0],{tone:i===S.sd?"sun":"mute"}))],W:[arrow(-215,v[S.sd])],V:[[-215,220,150]]}; }},
      {n:"창 설계",k:"직접 해보기",h:"방향에 맞게 창을 골라요",
       b:`<p>창 3㎡를 설계해요. 여름과 겨울의 목표를 <b>둘 다</b> 맞춰 보세요.</p>`,
       c:S=>{ const t=TY[S.t7], f=SHD[S7[S.s7]][1], su=summer(t[2],f,S.ori), lo=loss(t[1]), ok=su<=GOAL[0]&&lo<=GOAL[1]; return ctl(picks("창이 향한 쪽","ori",DIR,S.ori)+picks("유리","t7",TYS,S.t7)+picks("가리개","s7",["없음","블라인드","바깥 차양"],S.s7))+`<p>여름 <b>${W(su)}</b> / ${W(GOAL[0])} 이하 ${su<=GOAL[0]?"✓":"✗"}<br>겨울 <b>${W(lo)}</b> / ${W(GOAL[1])} 이하 ${lo<=GOAL[1]?"✓":"✗"}<br><b>${ok?"성공!":"아직 목표를 넘어요."}</b></p>`; },
       scene:S=>{ const t=TY[S.t7], f=SHD[S7[S.s7]][1], su=summer(t[2],f,S.ori), lo=loss(t[1]), ok=su<=GOAL[0]&&lo<=GOAL[1], room=part("hvac4Room","room",-250,0,{ext:1,panes:2,coat:S.t7?1:0,shade:S7[S.s7],win:.5}), b1=part("bar","sm",-60,0,{w:56,d:56,h:Math.max(5,su/8),m:su<=GOAL[0]?"green":"bad",grow:1}), b2=part("bar","wt",70,0,{w:56,d:56,h:Math.max(5,lo/3),m:lo<=GOAL[1]?"green":"bad",grow:1}), st=part("safe","ok",230,0,{icon:ok?"check":"x",m:ok?"green":"bad"});
         return {B:[room,b1,b2,st],L:[under(room,DIR[S.ori]+"향 창"),above(b1,"여름 "+W(su),{tone:su<=GOAL[0]?"ok":"bad"}),under(b2,"겨울 "+W(lo),{tone:lo<=GOAL[1]?"ok":"bad"}),under(st,ok?"성공":"다시 해 봐요",{tone:ok?"ok":"mute"})],W:[arrow(-250,su)],V:[[-250,220,150]]}; }}
    ]};
})();

const THERMOSTAT=(()=>{
  const C=600000, UA=36, PW=1500, BANDS=[.2,.5,1,1.5,2], HP=[1000,3000], RULE=[0,5,10];
  const f1=v=>(Math.round(v*10)/10).toFixed(1), tc=v=>f1(v)+"℃", kwh=v=>f1(v)+" kWh", alt=i=>i%2?under:above;
  // 1분마다 켤지 정하는 방 모의실험: 24시간. 집에 있을 때 hm, 비웠을 때(9~18시) aw, 마지막 lead분 전부터 미리 데워요.
  const run=memo((P,out,T0,band,minOn,minOff,hm,aw,lead)=>{ let T=T0, on=0, lastOn=-999, lastOff=-999, starts=0, e=0; const Ts=[], On=[];
    for(let m=0;m<=1440;m++){ Ts.push(T); On.push(on); const sp=m>=540&&m<1080-lead?aw:hm;
      if(!on&&T<=sp-band&&m-lastOff>=minOff){ on=1; starts++; lastOn=m; } else if(on&&T>=sp+band&&m-lastOn>=minOn){ on=0; lastOff=m; }
      e+=on*P*60; T+=(on*P-UA*(T-out))*60/C; }
    return {Ts,On,starts,kwh:e/3.6e6}; });
  const lead=memo((hm,aw,out)=>{ if(aw>=hm) return 0; const ok=l=>run(PW,out,hm,.5,0,0,hm,aw,l).Ts[1080]>=hm-.5; if(ok(0)) return 0; let a=0, b=360; while(b-a>1){ const m=(a+b)>>1; ok(m)?b=m:a=m; } return b; });
  const swing=r=>{ const t=r.Ts.slice(300); return [Math.min(...t),Math.max(...t)]; };
  const shortest=r=>{ let n=0, m=999; r.On.forEach(x=>{ if(x) n++; else { if(n&&n<m) m=n; n=0; } }); return m===999?0:m; };
  const data=(r,lo=14,hi=26)=>seq(73,i=>(r.Ts[i*20]-lo)/(hi-lo));
  const mon=(r,o={})=>part("monitor","mon",o.x??40,o.y??0,{w:o.w??320,d:60,h:o.h??190,data:data(r),st:"ok"});
  const dial=(id,x,y,text,set,st="ok")=>part("hvac4Dial",id,x,y,{text,set,st});
  const set01=t=>(t-16)/10, base=()=>run(PW,0,22,.5,0,0,22,22,0);
  return {id:"thermostat",title:"온도 조절기",sub:"켜고 끄는 온도를 정해서 방을 알맞게 데워요.",legend:"방 열용량 600 kJ/℃, 새는 열 36 W/℃, 전기 히터 1.5 kW인 모형이에요.",key:"온도 조절기 서모스탯 히스테리시스 예약 외출 스마트 조절기",
    init:()=>({step:0,sp:22,bd:.5,lo:21.5,hi:22.5,pw:0,mo:0,md:0,ot:0,sm:1,hm:22,sb:0}),
    changed:(S,k)=>{ if(k==="lo"&&S.hi<S.lo+.5) S.hi=S.lo+.5; if(k==="hi"&&S.lo>S.hi-.5) S.lo=S.hi-.5; },
    goals:[["켜짐과 꺼짐 한계",0],["온도가 흔들리는 폭",1],["켜는·끄는 온도의 차이",2],["기계가 힘든 까닭",3],["외출과 예약",4],["스마트 조절기",5],["전기 줄이기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const r=run(PW,0,15,.5,0,0,S.sp,S.sp,0); return [["켜는 온도",tc(S.sp-.5),0],["끄는 온도",tc(S.sp+.5),0],["하루 켜짐",r.starts+"번",1]]; }
      if(s===1){ const r=run(PW,0,15,S.bd,0,0,22,22,0), [a,b]=swing(r); return [["흔들림",f1(b-a)+"℃",1],["하루 켜짐",r.starts+"번",1]]; }
      if(s===2){ const r=run(PW,0,15,(S.hi-S.lo)/2,0,0,(S.lo+S.hi)/2,(S.lo+S.hi)/2,0); return [["온도 차이",tc(S.hi-S.lo),1],["하루 켜짐",r.starts+"번",1]]; }
      if(s===3){ const r=run(HP[S.pw],0,15,.3,RULE[S.mo],RULE[S.mo],22,22,0); return [["하루 켜짐",r.starts+"번",1],["가장 짧게 켜짐",shortest(r)+"분",0]]; }
      if(s===4){ const L=S.md===2?lead(22,17,0):0, r=run(PW,0,22,.5,0,0,22,S.md?17:22,L); return [["하루 전기",kwh(r.kwh),1],["저녁 6시 실내",tc(r.Ts[1080]),1]]; }
      if(s===5){ const L=lead(22,17,S.ot), r=run(PW,S.ot,22,.5,0,0,22,17,S.sm?L:60); return [["예열",(S.sm?L:60)+"분 전",1],["저녁 6시 실내",tc(r.Ts[1080]),1]]; }
      const aw=S.hm-S.sb, L=lead(S.hm,aw,0), r=run(PW,0,S.hm,.5,0,0,S.hm,aw,L); return [["하루 전기",kwh(r.kwh),1],["줄인 양",Math.max(0,Math.round((1-r.kwh/base().kwh)*100))+"%",1]]; },
    steps:[
      {n:"켜고 끄기",k:"직접 해보기",h:"조절기는 켤지 끌지만 정해요",
       b:`<p>온도 조절기는 방 온도를 재서 <b>켤지 끌지</b>만 정해요. 희망 온도보다 조금 낮으면 켜고, 조금 높으면 꺼요.</p>`,
       c:S=>{ const r=run(PW,0,15,.5,0,0,S.sp,S.sp,0); return ctl(range("희망 온도","sp",S.sp,18,26,.5,tc(S.sp),"18℃","26℃"))+`<p>${tc(S.sp-.5)} 아래면 켜고 ${tc(S.sp+.5)} 위면 꺼요.</p><p>아침 15℃에서 시작해 하루 <b>${r.starts}번</b> 켜지고 전기는 <b>${kwh(r.kwh)}</b> 써요.</p>`; },
       r:`바깥 0℃인 날의 1.5 kW 전기 히터 모형이에요.`,
       scene:S=>{ const r=run(PW,0,15,.5,0,0,S.sp,S.sp,0), d=dial("dl",-270,0,tc(S.sp),set01(S.sp)), m=mon(r,{x:50}), rad=part("hvac4Pipe","rad",270,0,{kind:1,w:90,d:30,h:80,m:"sun"});
         return {B:[d,m,rad],L:[under(d,"조절기"),above(m,"하루 24시간의 방 온도",{tone:"mute",dy:-30}),under(rad,"히터")],W:[{...link(d,m),tone:"road"}]}; }},
      {n:"흔들림",k:"직접 해보기",h:"폭이 좁으면 자꾸 켜져요",
       b:`<p>켜는 온도와 끄는 온도 사이의 폭을 정해요. 폭이 좁으면 온도는 덜 흔들리지만 <b>자꾸 켜져요</b>.</p>`,
       c:S=>{ const r=run(PW,0,15,S.bd,0,0,22,22,0), [a,b]=swing(r); return ctl(range("켜고 끄는 폭","bd",S.bd,.1,2,.1,"±"+f1(S.bd)+"℃","좁게","넓게"))+`<p>온도는 ${tc(a)}에서 ${tc(b)} 사이를 오가요. 하루 <b>${r.starts}번</b> 켜져요.</p>`; },
       r:`보통 ±0.5℃ 안팎에서 균형을 잡아요.`,
       scene:S=>{ const v=BANDS.map(b=>run(PW,0,15,b,0,0,22,22,0).starts), mx=Math.max(...v), d=dial("dl",-290,0,"±"+f1(S.bd),(S.bd-.1)/1.9), B=[d,...chart(v,{sp:90,w:56,d:56,unit:150/mx,x:-90,id:"bd",tone:i=>Math.abs(BANDS[i]-S.bd)<.15?"sun":"steel"})];
         return {B,L:[under(d,"켜고 끄는 폭"),...B.slice(1).map((b,i)=>alt(i)(b,`±${BANDS[i]} → ${v[i]}번`,{tone:Math.abs(BANDS[i]-S.bd)<.15?"sun":"mute"}))]}; }},
      {n:"켜는·끄는",k:"직접 해보기",h:"켜는 온도와 끄는 온도는 달라요",
       b:`<p>켜는 온도와 끄는 온도를 같게 두면 한계선 위에서 계속 떨어요. 둘의 차이가 <b>히스테리시스</b>예요.</p>`,
       c:S=>{ const r=run(PW,0,15,(S.hi-S.lo)/2,0,0,(S.lo+S.hi)/2,(S.lo+S.hi)/2,0), [a,b]=swing(r); return ctl(range("켜는 온도","lo",S.lo,19,23,.5,tc(S.lo),"낮게","높게")+range("끄는 온도","hi",S.hi,20,25,.5,tc(S.hi),"낮게","높게"))+`<p>차이 <b>${tc(S.hi-S.lo)}</b>. 온도는 ${tc(a)}~${tc(b)}, 하루 ${r.starts}번 켜져요.</p>`; },
       r:`차이가 0이면 1분에도 몇 번씩 켜질 수 있어요.`,
       scene:S=>{ const r=run(PW,0,15,(S.hi-S.lo)/2,0,0,(S.lo+S.hi)/2,(S.lo+S.hi)/2,0), d1=dial("d1",-290,-100,tc(S.lo),set01(S.lo),"ok"), d2=dial("d2",-290,100,tc(S.hi),set01(S.hi),"bad"), m=mon(r,{x:40});
         return {B:[d1,d2,m],L:[under(d1,"켜는 온도"),under(d2,"끄는 온도"),above(m,"방 온도",{tone:"mute",dy:-30})]}; }},
      {n:"기계 부담",k:"직접 해보기",h:"자주 켜지면 기계가 힘들어요",
       b:`<p>압축기나 펌프는 <b>켜는 순간</b> 힘이 가장 많이 들어요. 큰 기계는 금방 목표에 닿아 자주 켜져요.</p>`,
       c:S=>{ const r=run(HP[S.pw],0,15,.3,RULE[S.mo],RULE[S.mo],22,22,0); return ctl(picks("난방기","pw",["1.0 kW","3.0 kW"],S.pw)+picks("쉬는 시간","mo",["없음","5분","10분"],S.mo))+`<p>하루 <b>${r.starts}번</b> 켜져요. 가장 짧게 켜진 시간은 <b>${shortest(r)}분</b>이에요.</p>`; },
       r:`기계마다 쉬는 시간 값이 달라요.`,
       scene:S=>{ const v=[0,1].flatMap(p=>RULE.map(m=>run(HP[p],0,15,.3,m,m,22,22,0).starts)), mx=Math.max(...v), cu=S.pw*3+S.mo, B=chart(v,{sp:75,w:50,d:56,unit:140/mx,x:-200,id:"hp",tone:i=>i===cu?"sun":"steel"}), rad=part("hvac4Pipe","rad",300,0,{kind:1,w:80,d:30,h:80,m:S.pw?"bad":"sun"});
         return {B:[...B,rad],L:[...B.map((b,i)=>above(b,`${v[i]}번`,{tone:i===cu?"sun":"mute"})),under(B[1],"1.0 kW"),under(B[4],"3.0 kW"),under(rad,HP[S.pw]/1000+" kW")]}; }},
      {n:"예약과 외출",k:"직접 해보기",h:"비운 시간엔 낮춰 두어요",legend:"출근 9시, 퇴근 18시인 날이에요. 바깥은 0℃, 집에서는 22℃로 맞춰요.",
       b:`<p>낮에 집이 비면 온도를 낮춰 전기를 아껴요. <b>예약</b>을 쓰면 돌아올 때 맞춰 미리 데워요.</p>`,
       c:S=>{ const L=S.md===2?lead(22,17,0):0, r=run(PW,0,22,.5,0,0,22,S.md?17:22,L), b=base(); return ctl(picks("낮 동안","md",["그대로","17℃로 낮춤","낮추고 예약"],S.md))+`<p>하루 전기 <b>${kwh(r.kwh)}</b>${S.md?`로 ${Math.round((1-r.kwh/b.kwh)*100)}% 적어요`:"예요"}. 저녁 6시 방은 <b>${tc(r.Ts[1080])}</b>${S.md===1?"로 쌀쌀해요":S.md===2?`예요(${L}분 전 예열)`:"예요"}.</p>`; },
       r:`너무 많이 낮추면 다시 데우는 데 전기가 들어요.`,
       scene:S=>{ const L=S.md===2?lead(22,17,0):0, r=run(PW,0,22,.5,0,0,22,S.md?17:22,L), m=mon(r,{x:-60,w:320}), ck=part("clock","ck",190,0,{t:.5}), pr=part("person","me",320,0,{h:70,m:r.Ts[1080]>=21.5?"green":"acc"});
         return {B:[m,ck,pr],L:[above(m,"하루 24시간의 방 온도",{tone:"mute",dy:-30}),under(ck,"저녁 6시"),under(pr,tc(r.Ts[1080]),{tone:r.Ts[1080]>=21.5?"ok":"bad"})]}; }},
      {n:"스마트",k:"직접 해보기",h:"집이 데워지는 속도를 배워요",
       b:`<p>일부 <b>스마트 조절기</b>는 집이 데워지는 속도를 기억해서 날씨에 맞는 예열 시간을 골라요.</p>`,
       c:S=>{ const L=lead(22,17,S.ot), a=run(PW,S.ot,22,.5,0,0,22,17,60), b=run(PW,S.ot,22,.5,0,0,22,17,L); return ctl(range("바깥 온도","ot",S.ot,-10,10,1,S.ot+"℃","한겨울","포근")+picks("예열","sm",["늘 1시간 전","날씨를 보고"],S.sm))+`<p>필요한 예열 <b>${L}분</b><br>1시간 전: 6시에 ${tc(a.Ts[1080])}, ${kwh(a.kwh)}<br>학습: 6시에 ${tc(b.Ts[1080])}, ${kwh(b.kwh)}</p>`; },
       r:`제품마다 배우는 방식이 달라요.`,
       scene:S=>{ const L=lead(22,17,S.ot), r=run(PW,S.ot,22,.5,0,0,22,17,S.sm?L:60), d=dial("dl",-290,0,"예열 "+(S.sm?L:60)+"분",S.sm?.8:.4), m=mon(r,{x:20,w:290}), ph=part("phone","ph",270,0,{icon:"clock"});
         return {B:[d,m,ph],L:[under(d,"스마트 조절기"),above(m,"하루 24시간의 방 온도",{tone:"mute",dy:-30}),under(ph,"학습")],W:[{...link(ph,m),tone:"road",flow:go2(1.4,"sun",2)}]}; }},
      {n:"직접 설정",k:"직접 해보기",h:"편안함을 지키며 전기를 줄여요",
       b:`<p>목표는 저녁 평균 <b>21℃ 이상</b>을 지키며 전기를 <b>5% 이상</b> 줄이는 거예요.</p>`,
       c:S=>{ const aw=S.hm-S.sb, L=lead(S.hm,aw,0), r=run(PW,0,S.hm,.5,0,0,S.hm,aw,L), ev=mean(r.Ts.slice(1080,1380)), sv=Math.round((1-r.kwh/base().kwh)*100), ok=ev>=21&&sv>=5; return ctl(range("집에 있을 때","hm",S.hm,19,24,.5,tc(S.hm),"19℃","24℃")+range("비운 때 낮추기","sb",S.sb,0,8,1,S.sb+"℃","그대로","8℃"))+`<p>저녁 평균 <b>${tc(ev)}</b> ${ev>=21?"✓":"✗"}, 전기 <b>${kwh(r.kwh)}</b>로 ${Math.max(0,sv)}% 줄었어요 ${sv>=5?"✓":"✗"} ${ok?"<b>성공!</b>":""}</p>`; },
       r:`집마다 새는 열이 달라서 줄어드는 몫도 달라요.`,
       scene:S=>{ const aw=S.hm-S.sb, L=lead(S.hm,aw,0), r=run(PW,0,S.hm,.5,0,0,S.hm,aw,L), b=base(), d=dial("dl",-290,0,tc(S.hm),set01(S.hm)), m=mon(r,{x:-30,w:280}), b1=part("bar","e0",200,0,{w:46,d:46,h:b.kwh*6,m:"steel",grow:1}), b2=part("bar","e1",300,0,{w:46,d:46,h:Math.max(4,r.kwh*6),m:"green",grow:1});
         return {B:[d,m,b1,b2],L:[under(d,"집에 있을 때"),above(m,"방 온도",{tone:"mute",dy:-30}),above(b1,kwh(b.kwh),{tone:"mute"}),under(b2,kwh(r.kwh),{tone:"ok"})]}; }}
    ]};
})();

const ONDOL=(()=>{
  const AREA=20, UA=36, TA=20, K=.35, HF=11, ROOMS=[["거실",1200],["안방",800],["작은방",500]], LV=[["보통",21],["낮게",17],["잠금",13]];
  const f1=v=>(Math.round(v*10)/10).toFixed(1), tc=v=>f1(v)+"℃", W=v=>num(v)+" W", kW=v=>f1(v/1000)+" kW";
  const surf=tw=>TA+K*(tw-TA), supply=tw=>HF*(surf(tw)-TA)*AREA, tmin=need=>TA+need/(HF*K*AREA);
  const eta=tw=>Math.max(.84,Math.min(.95,.95-.11*(tw-35)/35)), need=out=>UA*(TA-out);
  const slabC=cm=>AREA*cm/100*2000*.84/3600, warm=(cm,P)=>slabC(cm)*12/P;   // kWh/℃, 15℃에서 27℃까지 걸리는 시간(h)
  const hold=S=>45*(1-Math.exp(-S.fh/1.2))*Math.exp(-S.ah/5);              // 구들장이 방보다 높은 온도(℃, 예시 모형)
  const roomNeed=(base,t,out)=>base*(t-out)/(21-out), total=S=>[0,1,2].reduce((a,i)=>a+roomNeed(ROOMS[i][1],LV[S["l"+i]][1],-5),0);
  const wm=tw=>tw>=50?"bad":tw>=40?"sun":"acc";
  const hrs=h=>h<1?Math.round(h*60)+"분":f1(h)+"시간";
  const boiler=(x,y,tw,st="ok")=>part("db","bl",x,y,{w:78,d:78,h:110,n:3,m:wm(tw),icon:"bolt",st});
  const FUT=[[24,22,21],[19,21.5,23.5]];
  return {id:"ondol",title:"바닥 난방",sub:"뜨거운 물이 바닥을 데워서 방을 따뜻하게 해요.",legend:"바닥 면적 20㎡, 방이 새는 열 36 W/℃인 방 하나로 계산한 예시예요.",key:"온돌 보일러 바닥 난방 구들 라디에이터 복사 열용량",
    init:()=>({step:0,fh:1.5,ah:0,tw:40,cm:7,pw:2,fl:28,ar:20,rm:0,lv:0,l0:0,l1:0,l2:0,tw6:40,ot:-5,ty:0}),
    changed:(S,k)=>{ if(k==="lv") S["l"+S.rm]=S.lv; if(k==="rm") S.lv=S["l"+S.rm]; },
    goals:[["옛 온돌의 원리",0],["물 온도와 바닥 온도",1],["데워지는 시간",2],["바닥이 보내는 복사",3],["방마다 나눠 쓰기",4],["물 온도와 연료",5],["라디에이터와 비교",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=hold(S); return [["구들장",tc(TA+d),1],["방과의 차이","+"+f1(d)+"℃",0]]; }
      if(s===1) return [["바닥 표면",tc(surf(S.tw)),1],["방에 주는 열",kW(supply(S.tw)),1]];
      if(s===2) return [["필요한 열",f1(slabC(S.cm)*12)+" kWh",0],["데워지는 시간",hrs(warm(S.cm,S.pw)),1]];
      if(s===3) return [["체감 온도",tc((S.fl+S.ar)/2),1],["새는 열",W(UA*S.ar),0]];
      if(s===4) return [["필요한 열",kW(total(S)),1],["모두 보통일 때",kW(2500),0]];
      if(s===5){ const n=need(S.ot); return [["연료 사용",f1(n*24/1000/eta(S.tw6))+" kWh/일",1],["충분한 가장 낮은 물 온도",tc(tmin(n)),0]]; }
      return [["물 온도",["약 35℃","약 60℃"][S.ty],1],["데워지는 시간",S.ty?"약 50분":hrs(warm(7,2)),1]]; },
    steps:[
      {n:"옛 온돌",k:"직접 해보기",h:"돌을 데워서 방을 데웠어요",legend:"구들장의 온도 변화는 설명용 예시 모형이에요.",
       b:`<p>아궁이의 뜨거운 연기가 <b>구들장</b> 밑을 지나며 돌을 데웠어요. 돌은 오래 따뜻해요.</p>`,
       c:S=>{ const d=hold(S); return ctl(range("불을 땐 시간","fh",S.fh,0,3,.5,f1(S.fh)+"시간","안 땜","3시간")+range("불을 끈 뒤","ah",S.ah,0,8,1,S.ah+"시간","방금","8시간"))+`<p>구들장은 방보다 <b>${f1(d)}℃</b> 높아요. ${d>=20?"돌이 뜨끈해서 방이 따뜻해요.":d>=8?"돌이 미지근하게 남아 있어요.":"돌이 거의 식었어요."}</p>`; },
       r:`연기가 새면 일산화탄소가 위험해요.`,
       scene:S=>{ const d=hold(S), p=part("hvac4Pipe","gd",0,0,{kind:2,w:300,d:150,h:110,cov:.55,m:d>=25?"sun":d>=8?"card":"steel"}), pp=[[-114,-49,28],[132,-49,28],[132,0,28],[-108,0,28],[-108,48,28],[132,48,28]];
         return {B:[p],L:[{id:"a1",x:-135,y:60,z:0,dy:36,text:"아궁이",tone:"mute"},{id:"a2",x:20,y:-20,z:60,dy:-46,text:"구들장 "+tc(TA+d),tone:d>=8?"sun":"mute"},{id:"a3",x:140,y:60,z:110,dy:-30,text:"굴뚝",tone:"mute"}],W:[{p:pp,tone:"sun thick",over:1,flow:S.fh>0&&S.ah===0?go2(2.2,"sun",3):null}]}; }},
      {n:"보일러",k:"직접 해보기",h:"뜨거운 물이 바닥 관을 돌아요",
       b:`<p>요즘은 <b>보일러</b>가 데운 물을 바닥 속 관으로 돌려요. 물이 뜨거울수록 바닥도 더 따뜻해져요.</p>`,
       c:S=>{ const s=surf(S.tw); return ctl(range("보일러 물 온도","tw",S.tw,30,65,1,S.tw+"℃","낮게","높게"))+`<p>바닥 표면은 <b>${tc(s)}</b>, 방보다 ${f1(s-TA)}℃ 높아요.</p><p>${HF} × ${f1(s-TA)} × ${AREA} = <b>${kW(supply(S.tw))}</b>를 방에 줘요.</p>`; },
       r:`물과 바닥 온도의 관계는 어림값이에요.`,
       scene:S=>{ const b=boiler(-270,0,S.tw), p=part("hvac4Pipe","fl",40,0,{kind:0,w:260,d:150,h:16,m:wm(S.tw)});
         return {B:[b,p],L:[above(b,"보일러 "+S.tw+"℃",{tone:"sun"}),under(p,"바닥 "+tc(surf(S.tw)),{tone:surf(S.tw)>29?"bad":"mute"})],W:[{...link(b,p),tone:"road",flow:go2(1.8,S.tw>=50?"bad":"sun",3)}]}; }},
      {n:"데우는 시간",k:"직접 해보기",h:"두꺼운 바닥은 천천히 데워져요",
       b:`<p>바닥 콘크리트는 열을 많이 담아요. 필요한 열은 <b>질량 × 비열 × 온도 차</b>예요.</p>`,
       c:S=>{ const q=slabC(S.cm)*12; return ctl(range("바닥 두께","cm",S.cm,4,12,1,S.cm+" cm","얇게","두껍게")+range("보일러가 주는 열","pw",S.pw,1,4,.5,f1(S.pw)+" kW","작게","크게"))+`<p>${num(AREA*S.cm/100*2000)} kg을 15℃에서 27℃로 데우려면 <b>${f1(q)} kWh</b>, ${f1(S.pw)} kW로 <b>${hrs(warm(S.cm,S.pw))}</b>이에요.</p>`; },
       r:`콘크리트 비열 0.84 kJ/kg·℃로 계산했어요.`,
       scene:S=>{ const t=warm(S.cm,S.pw), p=part("hvac4Pipe","fl",-90,0,{kind:0,w:240,d:150,h:S.cm*2.5,m:"sun"}), ck=part("clock","ck",200,0,{t:Math.min(.99,t/12)});
         return {B:[p,ck],L:[under(p,`두께 ${S.cm} cm`),under(ck,hrs(t),{tone:"sun"})],V:[[-90,0,40]]}; }},
      {n:"바닥 복사",k:"직접 해보기",h:"따뜻한 바닥은 몸을 직접 데워요",legend:"체감은 공기와 바닥 온도를 평균한 어림값이에요.",
       b:`<p>따뜻한 바닥은 눈에 안 보이는 열을 <b>복사</b>로 몸에 보내요. 그래서 공기가 덜 따뜻해도 포근해요.</p>`,
       c:S=>{ const fe=(S.fl+S.ar)/2; return ctl(range("바닥 온도","fl",S.fl,20,32,1,S.fl+"℃","20℃","32℃")+range("공기 온도","ar",S.ar,16,24,1,S.ar+"℃","16℃","24℃"))+`<p>체감 <b>${tc(fe)}</b>. 같은 체감을 공기만으로 내려면 ${W(UA*fe)}, 지금은 ${W(UA*S.ar)}가 새요.</p>`; },
       scene:S=>{ const fe=(S.fl+S.ar)/2, p=part("hvac4Pipe","fl",-40,0,{kind:0,w:240,d:150,h:16,m:S.fl>=29?"bad":"sun"}), me=part("person","me",-40,0,{z:16,h:80,m:fe>=22?"green":"acc"}), bar=part("bar","lost",260,0,{w:50,d:50,h:Math.max(5,UA*S.ar/8),m:"steel",grow:1});
         return {B:[p,me,bar],L:[above(me,"체감 "+tc(fe),{tone:"sun",dy:-30}),under(p,`바닥 ${S.fl}℃ · 공기 ${S.ar}℃`),above(bar,"새는 열 "+W(UA*S.ar),{tone:"mute"})],W:[-110,-40,30].map(x=>({p:[[x,0,20],[x,0,95]],tone:"sun thick",arrow:1,over:1,flow:go2(1.5,"sun",Math.max(1,Math.round((S.fl-S.ar)/4)))}))}; }},
      {n:"방 나누기",k:"직접 해보기",h:"쓰는 방만 따뜻하게 해요",legend:"방마다 필요한 열은 바깥 -5℃에서 21℃를 지킬 때의 예시값이에요.",
       b:`<p>분배기에서 방마다 물길을 열고 닫아요. 방을 고르고 <b>얼마나 따뜻하게</b> 할지 정해 보세요.</p>`,
       c:S=>ctl(picks("방","rm",ROOMS.map(r=>r[0]),S.rm)+picks("난방 세기","lv",LV.map(l=>l[0]),S.lv))+`<p>거실 ${LV[S.l0][1]}℃, 안방 ${LV[S.l1][1]}℃, 작은방 ${LV[S.l2][1]}℃. 필요한 열은 <b>${kW(total(S))}</b>로 ${Math.round((1-total(S)/2500)*100)}% 적어요.</p>`,
       r:`13℃ 안팎의 방은 습기가 많으면 벽에 물방울이 맺혀요.`,
       scene:S=>{ const b=boiler(-300,0,40), hb=part("hub","mf",-170,0,{w:70,d:60,h:34,m:"white"}), rm=ROOMS.map((r,i)=>part("hvac4Pipe","r"+i,60,(i-1)*150,{kind:0,w:170,d:100,h:14,n:4,m:["sun","acc","off"][S["l"+i]]})), B=[b,hb,...rm];
         return {B,L:[under(b,"보일러"),under(hb,"분배기"),...rm.map((p,i)=>above(p,`${ROOMS[i][0]} ${LV[S["l"+i]][1]}℃`,{tone:S["l"+i]===2?"mute":"sun",dy:-30}))],W:[{...link(b,hb),tone:"road",flow:go2(1.6,"sun",3)},...rm.map((p,i)=>({...link(hb,p,{at:-70}),tone:S["l"+i]===2?"cut":"road",flow:S["l"+i]===2?null:go2(1.8,S["l"+i]?"acc":"sun",S["l"+i]?1:3)}))]}; }},
      {n:"물 온도",k:"직접 해보기",h:"낮은 물 온도가 연료를 아껴요",legend:"보일러 효율은 물 온도가 낮을수록 높다고 본 어림값(0.84~0.95)이에요.",
       b:`<p>방이 새는 열만큼만 채우면 돼요. 물 온도를 낮추면 보일러 효율이 좋아져서 <b>연료</b>가 덜 들어요.</p>`,
       c:S=>{ const n=need(S.ot), sp=supply(S.tw6), ok=sp>=n; return ctl(range("보일러 물 온도","tw6",S.tw6,30,65,1,S.tw6+"℃","낮게","높게")+range("바깥 온도","ot",S.ot,-15,10,1,S.ot+"℃","한겨울","포근"))+`<p>필요 <b>${W(n)}</b>, 바닥이 줄 수 있는 열 ${W(sp)}${ok?"":"(<b>모자라요</b>)"}. 효율 ${Math.round(eta(S.tw6)*100)}%로 하루 연료 <b>${f1(n*24/1000/eta(S.tw6))} kWh</b>예요.</p>`; },
       scene:S=>{ const n=need(S.ot), sp=supply(S.tw6), b=boiler(-280,0,S.tw6), p=part("hvac4Pipe","fl",-60,0,{kind:0,w:190,d:150,h:16,m:wm(S.tw6)}), b1=part("bar","sup",170,0,{w:48,d:48,h:Math.max(5,sp/10),m:sp>=n?"green":"bad",grow:1}), b2=part("bar","need",310,0,{w:48,d:48,h:Math.max(5,n/10),m:"sun",grow:1});
         return {B:[b,p,b1,b2],L:[above(b,S.tw6+"℃",{tone:"sun"}),above(b1,"줄 수 있는 열 "+W(sp),{tone:sp>=n?"ok":"bad"}),under(b2,"필요 "+W(n),{tone:"sun"})],W:[{...link(b,p),tone:"road",flow:go2(1.8,S.tw6>=50?"bad":"sun",2)}]}; }},
      {n:"라디에이터",k:"직접 해보기",h:"서양식 라디에이터와 견줘요",legend:"높이별 온도는 대략의 모양을 보여 주는 예시예요.",
       b:`<p>서양식 <b>라디에이터</b>는 벽의 뜨거운 판이 공기를 데워요. 데워지는 시간과 위아래 온도를 견줘 봐요.</p>`,
       c:S=>ctl(picks("난방 방식","ty",["바닥 난방","라디에이터"],S.ty))+`<p>${S.ty?"물은 약 60℃이고 방이 데워지는 데 <b>약 50분</b>이 걸려요. 더운 공기가 올라가서 머리 쪽이 더 따뜻해요.":`물은 약 35℃이고 바닥까지 데우는 데 <b>${hrs(warm(7,2))}</b> 걸려요. 발 쪽이 가장 따뜻하고 위아래 차이가 작아요.`}</p>`,
       r:`라디에이터는 가끔 쓰는 방에, 바닥 난방은 오래 켜 두는 방에 어울려요.`,
       scene:S=>{ const t=FUT[S.ty], dv=S.ty?part("hvac4Pipe","dv",-210,0,{kind:1,w:130,d:30,h:90,m:"bad"}):part("hvac4Pipe","dv",-210,0,{kind:0,w:190,d:130,h:16,m:"sun"}), B=[dv,...t.map((x,i)=>part("bar","t"+i,-20+i*130,0,{w:50,d:50,h:(x-14)*10,m:["bad","sun","acc"][i],grow:1}))];
         return {B,L:[under(dv,S.ty?"라디에이터":"바닥 난방"),...B.slice(1).map((b,i)=>above(b,["발 쪽","앉은 높이","머리 쪽"][i]+" "+tc(t[i]),{tone:"mute"}))]}; }}
    ]};
})();

const ENERGYBILL=(()=>{
  const TIER=[[200,100],[200,200],[1e9,400]], BASE=250, PAVG=.7, UA=36, G=1000, GAS=90, ETA=.9, HDH=60000, EL=200;   // HDH: 난방 온도차 시간(K·h)
  const f1=v=>(Math.round(v*10)/10).toFixed(1), won=v=>num(v)+"원", pr=v=>Math.round(v)+"%", alt=i=>i%2?under:above;
  const bill=k=>{ let r=0, left=k; for(const [w,p] of TIER){ const u=Math.min(left,w); r+=u*p; left-=u; if(left<=0) break; } return r; };
  const part3=k=>[Math.min(k,200),Math.min(Math.max(k-200,0),200),Math.max(k-400,0)];
  const coolK=tp=>(UA*(30-tp)+G)/3*10*30/1000, heatG=tp=>UA*(tp+2)*24*31/1000/ETA;   // 한 달 냉방 전력(kWh), 난방 가스(kWh)
  const acWon=k=>bill(BASE+k)-bill(BASE), heatWon=tp=>heatG(tp)*GAS;
  // 이름, 들인 돈, 해마다 아끼는 돈, 그림 이름표
  const OPT=[["틈새 막기",30000,8.04*HDH/1000/ETA*GAS,"틈새"],["창 교체",900000,3*(5.8-1.6)*HDH/1000/ETA*GAS,"창"],["벽 단열 보강",2500000,18.6*.3*HDH/1000/ETA*GAS,"벽"],["고효율 에어컨",400000,(1000/3-1000/4.5)*EL,"에어컨"]];
  // 이름표, 한 해 아끼는 돈, 이름
  const HAB=[["틈새",8.04*HDH/1000/ETA*GAS,"틈새 막기"],["온도",UA*200*24/1000/ETA*GAS+UA*60*10/1000/3*EL,"설정 온도 1℃ 조절"],["외출",UA*4*9*200/1000*.7/ETA*GAS,"외출 때 낮추기"],["차양",3*300*.75*.75*360/1000/3*EL,"바깥 차양"],["커튼",3*2.8*.15*HDH*(14/24)/1000/ETA*GAS,"겨울 밤 커튼"],["청소",3*coolK(26)*.06*EL,"필터 청소"]];
  const BASEY=UA*HDH/1000/ETA*GAS+3*coolK(26)*EL, ORDER=HAB.map((h,i)=>i).sort((a,b)=>HAB[b][1]-HAB[a][1]);
  const ums=S=>{ const n=[0,1,2,3,4,5].filter(i=>S["c"+i]); return {n:n.length,sv:n.reduce((a,i)=>a+HAB[i][1],0)}; };
  const uaS=S=>.6*18.6+.4*20+(S.wn?2.8:5.8)*3+.335*48*S.ach, jan=S=>uaS(S)*22*744/1000/ETA*GAS;
  return {id:"energybill",title:"냉난방 비용 줄이기",sub:"한 달 요금을 계산하고 가장 크게 아낄 곳을 찾아요.",legend:"요금 단가표와 투자 비용은 계산 연습을 위한 가상의 값이에요.",key:"전기요금 누진제 설정 온도 회수 기간 틈새 청소 절약 점검표",
    init:()=>({step:0,hr:6,md:0,tp:26,iv:0,ach:1,wn:0,mn:6,hb:0,c0:0,c1:0,c2:0,c3:0,c4:0,c5:0}),
    changed:(S,k)=>{ if(k==="md") S.tp=S.md?22:26; },
    goals:[["한 달 요금 계산",0],["설정 온도 1℃의 값",1],["회수 기간 따지기",2],["창과 틈새 막기",3],["청소와 점검",4],["습관별 순위",5],["집 전체 점검",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const k=BASE+S.hr*30*PAVG; return [["한 달 사용량",num(k)+" kWh",0],["전기요금",won(bill(k)),1]]; }
      if(s===1){ const c=S.md?heatWon(S.tp):acWon(coolK(S.tp)); return [["설정 온도",S.tp+"℃",0],["한 달 "+(S.md?"가스":"에어컨"),won(c),1]]; }
      if(s===2){ const o=OPT[S.iv]; return [["들어가는 돈",won(o[1]),0],["회수 기간",f1(o[1]/o[2])+"년",1]]; }
      if(s===3) return [["1월 난방비",won(jan(S)),1],["틈새 환기","시간당 "+S.ach+"번",0]];
      if(s===4){ const f=1-.012*S.mn; return [["효율",pr(f*100),1],["더 드는 전기",f1(coolK(26)/f-coolK(26))+" kWh",1]]; }
      if(s===5){ const r=ORDER.indexOf(S.hb)+1; return [["고른 습관",HAB[S.hb][2],0],["순위",r+"위 / 6",1]]; }
      const u=ums(S); return [["켠 습관",u.n+"개",0],["연 절약",won(u.sv),1]]; },
    steps:[
      {n:"한 달 요금",k:"직접 해보기",h:"쓸수록 단가가 올라가요",
       b:`<p>전기요금은 많이 쓸수록 kWh당 값이 오르는 <b>누진제</b>예요. 가상의 단가표로 계산해요.</p>`,
       c:S=>{ const k=BASE+S.hr*30*PAVG, t=part3(k); return ctl(range("하루 에어컨 사용","hr",S.hr,0,12,1,S.hr+"시간","안 씀","12시간"))+`<p>기본 ${BASE} kWh + ${S.hr}시간 × 30일 × ${PAVG} kW = <b>${num(k)} kWh</b></p><p>${num(t[0])}×100 + ${num(t[1])}×200 + ${num(t[2])}×400 = <b>${won(bill(k))}</b></p>`; },
       r:`단가표는 200 kWh까지 100원, 다음 200 kWh는 200원, 그 위는 400원인 가상의 값이에요.`,
       scene:S=>{ const k=BASE+S.hr*30*PAVG, t=part3(k), ck=part("clock","ck",-290,0,{t:Math.max(.02,S.hr/12)}), B=[ck,...t.map((x,i)=>part("bar","t"+i,-130+i*130,0,{w:56,d:56,h:Math.max(4,x/4),m:["green","sun","bad"][i],grow:1})),part("doc","bill",290,0,{w:60,d:24,h:70})];
         return {B,L:[under(ck,S.hr+"시간"),...B.slice(1,4).map((b,i)=>above(b,`${["처음 200","다음 200","그 위"][i]} ${num(t[i])}`,{tone:"mute"})),above(B[4],won(bill(k)),{tone:"sun"})]}; }},
      {n:"1℃의 값",k:"직접 해보기",h:"설정 온도 1℃는 얼마일까요?",legend:"에어컨은 바깥 30℃, 하루 10시간, COP 3으로, 난방은 1월 평균 -2℃인 한 방으로 계산했어요.",
       b:`<p>설정 온도를 1℃ 바꾸면 얼마나 달라질까요?</p>`,
       c:S=>{ const c=S.md?heatWon(S.tp):acWon(coolK(S.tp)), c2=S.md?heatWon(S.tp-1):acWon(coolK(S.tp+1)), p=S.md?1/(S.tp+2):1-(UA*(30-S.tp-1)+G)/(UA*(30-S.tp)+G); return ctl(picks("계절","md",["여름 냉방","겨울 난방"],S.md)+(S.md?range("설정 온도","tp",S.tp,20,24,1,S.tp+"℃","20℃","24℃"):range("설정 온도","tp",S.tp,24,28,1,S.tp+"℃","24℃","28℃")))+`<p>한 달 ${S.md?"가스":"에어컨"} <b>${won(c)}</b>이에요.</p><p>${S.tp+(S.md?-1:1)}℃로 ${S.md?"낮추면":"올리면"} ${won(c2)}로 <b>${f1(p*100)}%</b> 줄어요.</p>`; },
       r:`햇볕과 사람의 열이 클수록 효과는 작아져요.`,
       scene:S=>{ const vs=S.md?[20,21,22,23,24]:[24,25,26,27,28], v=vs.map(t=>S.md?heatWon(t):acWon(coolK(t))), mx=Math.max(...v), d=part("hvac4Dial","dl",-290,0,{text:S.tp+"℃",set:S.md?(S.tp-18)/8:(S.tp-22)/8,st:"ok"}), B=[d,...chart(v,{sp:100,w:56,d:56,unit:150/mx,x:-100,id:"tp",tone:i=>vs[i]===S.tp?"sun":"steel"})];
         return {B,L:[under(d,"설정 온도"),...B.slice(1).map((b,i)=>alt(i)(b,vs[i]+"℃ "+won(v[i]),{tone:vs[i]===S.tp?"sun":"mute"}))]}; }},
      {n:"회수 기간",k:"직접 해보기",h:"투자한 돈은 몇 년에 돌아올까요?",legend:"비용과 한 해 난방 온도 차 시간(60,000 K·h)은 어림값이에요. 집마다 달라요.",
       b:`<p>들인 돈이 아낀 돈으로 돌아오는 기간이에요. <b>들인 돈 ÷ 한 해 아낀 돈</b>으로 셈해요.</p>`,
       c:S=>{ const o=OPT[S.iv], y=o[1]/o[2]; return ctl(picks("무엇을 할까요?","iv",OPT.map(x=>x[0]),S.iv))+`<p>${won(o[1])} ÷ 해마다 ${won(o[2])} = <b>${f1(y)}년</b>이에요.</p><p>${y<=2?"금방 돌아와요. 먼저 해 볼 만해요.":y<=15?"꽤 걸리지만 편안함도 함께 얻어요.":"돈만 보면 아주 오래 걸려요."}</p>`; },
       r:`창 교체는 홑창을 로이 이중창으로 바꿀 때예요.`,
       scene:S=>{ const y=OPT.map(o=>o[1]/o[2]), B=chart(y.map(v=>Math.min(v,40)),{sp:120,w:60,d:56,unit:3.5,x:-180,id:"iv",tone:i=>i===S.iv?"sun":y[i]<=2?"green":y[i]<=15?"steel":"bad"});
         return {B,L:[...B.map((b,i)=>above(b,f1(y[i])+"년",{tone:i===S.iv?"sun":"mute"})),...B.map((b,i)=>under(b,OPT[i][3],{tone:i===S.iv?"sun":"mute"}))]}; }},
      {n:"창과 틈새",k:"직접 해보기",h:"틈을 막으면 한 달 값이 줄어요",legend:"바깥 평균 -2℃, 방 20℃, 가스 1 kWh에 90원(가상), 보일러 효율 0.9로 계산했어요.",
       b:`<p>겨울 한 달 난방비는 <b>새는 열 × 온도 차 × 시간</b>이에요. 틈새와 창을 바꿔 보세요.</p>`,
       c:S=>{ const b0=jan({ach:1,wn:0}); return ctl(range("틈새 환기","ach",S.ach,.2,1.5,.1,"시간당 "+S.ach+"번","꼼꼼히","허술하게")+picks("창","wn",["홑창","이중창"],S.wn))+`<p>1월 난방비 <b>${won(jan(S))}</b>으로 허술한 집(${won(b0)})보다 ${Math.round((1-jan(S)/b0)*100)}% 적어요.</p>`; },
       r:`문풍지와 단열 필름은 직접 붙일 수 있어요.`,
       scene:S=>{ const room=part("hvac4Room","room",-170,0,{panes:S.wn?2:1,win:.45}), b0=jan({ach:1,wn:0}), b1=part("bar","b0",90,0,{w:56,d:56,h:b0/700,m:"steel",grow:1}), b2=part("bar","b1",220,0,{w:56,d:56,h:Math.max(5,jan(S)/700),m:"green",grow:1});
         return {B:[room,b1,b2],L:[under(room,S.wn?"이중창":"홑창"),above(b1,"허술한 집 "+won(b0),{tone:"mute"}),above(b2,"지금 "+won(jan(S)),{tone:"ok"})],W:[{p:[[-170,-80,26],[-170,-150,26]],tone:"bad thick",arrow:1,over:1,flow:go2(1.4,"bad",Math.max(1,Math.round(S.ach*3)))}]}; }},
      {n:"청소 점검",k:"직접 해보기",h:"먼지가 쌓이면 전기가 더 들어요",legend:"먼지로 줄어드는 효율은 한 달에 1%로 가정한 예시예요. 실제는 제품과 환경마다 달라요.",
       b:`<p>필터와 열교환기에 먼지가 쌓이면 바람이 덜 지나가서 같은 시원함에 전기가 더 들어요.</p>`,
       c:S=>{ const f=1-.012*S.mn, k0=coolK(26), k1=k0/f; return ctl(range("마지막 청소 후","mn",S.mn,0,12,1,S.mn+"개월","방금","1년"))+`<p>효율이 ${pr(f*100)}로 떨어져 한 달 전기가 ${f1(k0)} kWh에서 <b>${f1(k1)} kWh</b>가 돼요. 더 드는 값은 ${won((k1-k0)*EL)}이에요.</p>`; },
       r:`청소는 전원을 끄고 설명서대로 해요. 분해는 전문가에게 맡겨요.`,
       scene:S=>{ const f=1-.012*S.mn, k0=coolK(26), ac=part("hub","ac",-280,0,{w:110,d:70,h:46,m:"white",st:S.mn>=8?"busy":"ok"}), dust=part("bar","dust",-140,0,{w:46,d:46,h:Math.max(3,S.mn*8),m:"off",grow:1}), b1=part("bar","k1",0,0,{w:56,d:56,h:k0/1.6/f,m:"bad",grow:1}), b2=part("bar","k0",140,0,{w:56,d:56,h:k0/1.6,m:"green",grow:1});
         return {B:[ac,dust,b1,b2],L:[under(ac,"에어컨"),under(dust,"먼지",{tone:"mute"}),above(b1,"지금 "+f1(k0/f)+" kWh",{tone:"bad"}),under(b2,"청소하면 "+f1(k0)+" kWh",{tone:"ok"})]}; }},
      {n:"습관 순위",k:"직접 해보기",h:"어느 습관이 가장 클까요?",legend:"한 해 아끼는 돈을 이 방의 계산 모형으로 어림했어요. 집마다 순위가 달라질 수 있어요.",
       b:`<p>여섯 가지 습관 중 한 해에 <b>가장 많이 아끼는 것</b>은 무엇일까요? 하나를 골라 순위를 확인해요.</p>`,
       c:S=>{ const r=ORDER.indexOf(S.hb)+1; return ctl(picks("내가 고른 습관","hb",HAB.map(h=>h[0]),S.hb))+`<p>${HAB[S.hb][2]}은 한 해 <b>${won(HAB[S.hb][1])}</b>로 <b>${r}위</b>예요. ${r===1?"틈새로 새는 열이 의외로 커요.":"1위는 "+HAB[ORDER[0]][2]+"("+won(HAB[ORDER[0]][1])+")이에요."}</p>`; },
       r:`가스 단가와 난방 기간이 길수록 겨울 습관의 몫이 커져요.`,
       scene:S=>{ const v=HAB.map(h=>h[1]), mx=Math.max(...v), B=chart(v,{sp:100,w:58,d:56,unit:150/mx,x:-250,id:"hb",tone:i=>i===S.hb?"sun":"steel"});
         return {B,L:[...B.map((b,i)=>under(b,HAB[i][0],{tone:i===S.hb?"sun":"mute"})),above(B[S.hb],ORDER.indexOf(S.hb)+1+"위 "+won(v[S.hb]),{tone:"sun",dy:-70})]}; }},
      {n:"점검표",k:"직접 해보기",h:"집 전체를 한 번에 점검해요",legend:"한 해 냉난방비는 이 방의 계산 모형으로 어림했어요.",
       b:`<p>이 방의 <b>점검표</b>예요. 실천할 항목을 켜며 한 해 냉난방비가 얼마나 줄어드는지 봐요.</p>`,
       c:S=>{ const u=ums(S); return ctl(`<div class="lb">실천할 항목</div><div class="picks">${HAB.map((h,i)=>`<button type="button" data-set="c${i}" data-val="${S["c"+i]?0:1}" aria-pressed="${!!S["c"+i]}">${h[0]}</button>`).join("")}</div>`)+`<p>한 해 냉난방비 ${won(BASEY)}에서 <b>${won(u.sv)}</b>를 아껴 <b>${won(BASEY-u.sv)}</b>가 돼요(${Math.round(u.sv/BASEY*100)}% 절약).</p>`; },
       r:`가스와 전기 설비는 안전한 사용법만 따르고 개조는 전문가에게 맡겨요.`,
       scene:S=>{ const u=ums(S), room=part("hvac4Room","room",-230,0,{ext:1,panes:S.c0?2:1,shade:S.c3?3:S.c4?1:0,win:.45}), b1=part("bar","y0",-20,0,{w:56,d:56,h:BASEY/1800,m:"steel",grow:1}), b2=part("bar","y1",110,0,{w:56,d:56,h:Math.max(5,(BASEY-u.sv)/1800),m:"green",grow:1}), st=part("safe","ok",260,0,{icon:u.n?"check":"x",m:u.n?"green":"off"});
         return {B:[room,b1,b2,st],L:[under(room,"우리 방"),above(b1,"지금 "+won(BASEY),{tone:"mute"}),above(b2,"점검 후 "+won(BASEY-u.sv),{tone:"ok"}),under(st,u.n+"개 실천",{tone:u.n?"ok":"mute"})]}; }}
    ]};
})();
