"use strict";
/* ═════════ 4장 개혁의 성공과 실패 ═════════ */

// 새 부품 1: 눈금 판과 바늘이 달린 조절판 (v: 0~1)
ART.statecraft4Dial=(w,d,h,o)=>{
  const v=Math.max(0,Math.min(1,o.v||0)), cx=w/2, cy=d/2, z=h*.5, r=Math.min(w,d)*.38, A=t=>(135+270*t)*Math.PI/180;
  let s=cube(0,0,0,w,d,z,MAT.steel)+disc(cx,cy,z,r+5,"#35445f")+disc(cx,cy,z,r,"#fff");
  for(let i=0;i<=10;i++){ const a=A(i/10); s+=line([[cx+Math.cos(a)*r*.76,cy+Math.sin(a)*r*.76,z],[cx+Math.cos(a)*r*.94,cy+Math.sin(a)*r*.94,z]],"#8a99ad",1.4); }
  const a=A(v); s+=line([[cx,cy,z],[cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82,z]],"var(--bad)",3.6)+disc(cx,cy,z,r*.16,"#24304a");
  if(o.text) s+=word(o.text,"F",w/2,d,z*.5,Math.min(15,z*.5),"#1c2940");
  return s;
};
SIZE.statecraft4Dial=[84,84,72];

// 새 부품 2: 받침 위의 달 (ph: 0 초승~0.5 보름~1)
ART.statecraft4Moon=(w,d,h,o)=>{
  const r=h*.38, [a,b]=P(w/2,d/2,h*.58), q=v=>v.toFixed(1), f=(((o.ph??.5)%1)+1)%1, wax=f<=.5, g=wax?f:1-f, k=Math.cos(g*2*Math.PI), rx=Math.abs(k)*r, sw=k>0?0:1;
  const lit=`M${q(a)} ${q(b-r)}A${q(r)} ${q(r)} 0 0 1 ${q(a)} ${q(b+r)}A${q(rx)} ${q(r)} 0 0 ${sw} ${q(a)} ${q(b-r)}Z`;
  return cyl(w/2,d/2,0,w*.24,6,MAT.steel)+cyl(w/2,d/2,6,4,h*.14,MAT.steel)+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#24304a"/><path d="${lit}" transform="${wax?"":`translate(${q(2*a)} 0) scale(-1 1)`}" style="fill:#fff3c4"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:none;stroke:#35445f;stroke-width:2"/>`;
};
SIZE.statecraft4Moon=[70,70,92];

/* ───────── 왕안석의 신법 ───────── */
const WANGANSHI=(()=>{
  const POL=[
    ["청묘법","봄에 돈과 곡식을 빌려주고, 가을에 이자를 붙여 거둬요.","빌려주기"],
    ["모역법","몸으로 하던 부역을 돈으로 내게 하고, 나라가 사람을 사서 써요.","부역을 돈으로"],
    ["시역법","팔리지 않는 상인의 물건을 나라가 사 주고 돈도 빌려줘요.","상인 돕기"],
    ["보갑법","이웃집을 묶어 마을을 지키고 군사 훈련도 하게 해요.","마을 지키기"],
    ["방전균세법","땅을 다시 재고, 땅의 질에 맞춰 세금을 고르게 매겨요.","땅 다시 재기"]];
  const REV=100, COST=[["군대",70],["관리",50],["그 밖",20]], f1=n=>String(Math.round(n*10)/10);
  const HV=[16,12,7], HVN=["풍년 16섬","평년 12섬","흉년 7섬"];
  const SIDE=["신법을 지지한 쪽","반대한 쪽"];
  const T5=[
    ["재정","나라 돈이 모자라니, 쓰는 길을 줄이고 걷는 방법을 고쳐야 한다고 봐요.","새 기관과 관리가 늘어 비용이 더 들고, 결국 백성 부담만 커진다고 봐요."],
    ["청묘법","봄에 급한 농민이 비싼 사채를 쓰지 않게 돕는 법이라고 봐요.","나라가 이자 장사를 하는 셈이고, 빌릴 마음 없는 사람도 끌려온다고 봐요."],
    ["집행","뜻이 맞는 젊은 관리를 써서 빨리 밀어붙여야 효과가 난다고 봐요.","서두르면 현장 관리가 실적만 채우려 무리하게 된다고 봐요."]];
  const R6=rng(5), HOME=seq(20,()=>R6()<.4), NEEDY=HOME.filter(Boolean).length;
  const assign=t=>{ const order=[...HOME.map((n,i)=>n?i:-1).filter(i=>i>=0),...HOME.map((n,i)=>n?-1:i).filter(i=>i>=0)], st=Array(20).fill("no"); HOME.forEach((n,i)=>{ if(n) st[i]="left"; }); order.forEach((i,k)=>{ if(k<t) st[i]=HOME[i]?"need":"forced"; }); return st; };
  const WHY=[["재정 설계","이자와 세금 구조를 더 신중히 짰어야 했다는 평가가 있어요. 법이 좋아도 계산이 맞아야 한다는 거예요."],["집행","법이 좋아도 현장 관리가 실적에 쫓기면 뜻이 뒤틀린다는 평가가 있어요."],["정치 다툼","찬성과 반대가 서로 밀어내며 정책이 오래 이어지지 못했다는 평가가 있어요."],["임금의 뒷받침","임금이 든든히 받쳐 줄 때만 버텼고, 그 힘이 사라지자 흔들렸다는 평가가 있어요."]];
  const owe=S=>S.b*(1+S.rate/100);
  return {id:"wang-anshi",title:"왕안석의 신법",sub:"나라 살림이 모자라자 송나라는 농민에게 돈을 빌려주는 법까지 만들었어요.",legend:EX,key:"왕안석 신법 청묘법 송나라 신종 사마광 개혁 이자",
    init:()=>({step:0,pol:0,b:3,rate:20,hv:1,topic:0,side:0,tg:8,why:0}),
    goals:[["송나라의 모자란 살림",0],["신법의 여러 정책",1],["청묘법 이자 계산",2],["갚을 수 있을까",3],["두 입장 읽기",4],["현장에서의 집행",5],["평가가 갈려요",6],["성공 조건 고르기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["들어오는 돈",String(REV),0],["나가는 돈","140",1],["모자란 돈","40",1]];
      if(s===1) return [["정책",POL[S.pol][0],0],["하려는 일",POL[S.pol][2],1]];
      if(s===2) return [["빌린 곡식",S.b+"섬",0],["갚을 곡식",f1(owe(S))+"섬",1]];
      if(s===3){ const l=HV[S.hv]-8-owe(S); return [["수확",HV[S.hv]+"섬",0],[l>=0?"남는 곡식":"모자란 곡식",f1(Math.abs(l))+"섬",1]]; }
      if(s===4) return [["말하는 쪽",SIDE[S.side],0],["이야기",T5[S.topic][0],1]];
      if(s===5){ const f=Math.max(0,S.tg-NEEDY); return [["빌려준 집",S.tg+"집",0],["억지로 빌린 집",f+"집",f?1:0]]; }
      if(s===6) return [["평가","갈려요",1]];
      return [["꼽은 이유",WHY[S.why][0],1]]; },
    steps:[
      {n:"모자란 살림",k:"개념",h:"송나라 곳간이 비어 가요",
       b:`<p>11세기 송나라는 큰 군대를 두고 관리도 늘어 나가는 돈이 많았어요. 곳간이 자꾸 모자랐어요.</p><p>황제 <b>신종</b>은 <b>왕안석</b>을 중용해 1069년부터 <b>신법</b>을 시작했어요.</p>`,
       r:`그림의 숫자는 이해를 돕는 예시예요. 군대와 관리 비용이 재정을 눌렀다는 점은 많은 연구가 짚어요.`,
       scene:()=>{ const rv=part("bar","rv",-170,0,{w:70,d:60,h:REV*1.1,m:"green",grow:1}); let z=0; const st=COST.map(([t,v],i)=>{ const b=part("bar","c"+i,40,0,{w:70,d:60,h:v*1.1,z,m:["navy","steel","violet"][i],grow:1,delay:i*60}); z+=v*1.1; return b; });
         const gap=part("bar","gap",-170,0,{w:70,d:60,h:40*1.1,z:REV*1.1,m:"bad",grow:1,delay:200}), tw=part("tower","tw",310,0);
         return {B:[rv,gap,...st,tw],L:[under(rv,"들어오는 돈"),above(gap,"모자라요 40",{tone:"bad"}),above(st[2],"나가는 돈 140"),under(st[0],"군대·관리·그 밖"),{id:"pm0",x:80,y:30,z:38,dy:0,text:"군대 70"},{id:"pm1",x:80,y:30,z:105,dy:0,text:"관리 50"},under(tw,"송나라 조정")],V:[[-170,0,170],[40,0,170]]}; }},
      {n:"신법 꾸러미",k:"직접 해보기",h:"정책을 하나씩 눌러 봐요",
       b:`<p>신법은 법 하나가 아니라 <b>여러 법의 꾸러미</b>예요. 하나씩 누르면 무엇을 바꾸려 했는지 보여요.</p>`,
       c:S=>ctl(picks("정책","pol",POL.map(p=>p[0]),S.pol))+`<p><b>${POL[S.pol][0]}</b>: ${POL[S.pol][1]}</p>`,
       r:`이 밖에도 법이 더 있어요. 나라 돈, 군사, 농민 살림을 손보려는 것이었다는 평가가 많아요.`,
       scene:S=>{ const B=POL.map((p,i)=>({...part("doc","d"+i,-280+i*140,0,i===S.pol?{w:54,d:24,h:78,m:"sun"}:{m:"white"}),hit:["pol",i]})); return {B,L:[...B.map((b,i)=>under(b,POL[i][0])),above(B[S.pol],POL[S.pol][2],{tone:"sun"})]}; }},
      {n:"청묘법 이자",k:"직접 해보기",h:"빌린 곡식에 이자가 붙어요",
       b:`<p>봄은 곡식이 떨어지는 때예요. <b>청묘법</b>은 이때 나라가 곡식과 돈을 빌려주고, 가을에 이자와 함께 거둬요.</p>`,
       c:S=>ctl(range("빌린 양","b",S.b,1,8,1,S.b+"섬","1섬","8섬")+range("이자율","rate",S.rate,10,40,5,S.rate+"%","10%","40%"))+`<p>가을에 <b>${f1(owe(S))}섬</b>을 갚아요. 이자만 ${f1(owe(S)-S.b)}섬이에요. ${S.rate>=30?"이자가 높을수록 갚기가 힘들어져요.":"이자가 낮으면 갚기가 한결 쉬워요."}</p>`,
       r:`기록에는 이자가 2할(20%)로 전해져요. 슬라이더의 값은 예시예요.`,
       scene:S=>{ const o=owe(S), u=16, fm=part("person","fm",-290,0,{m:"green"}), a=part("bar","sp",-110,0,{w:70,d:60,h:S.b*u,m:"acc",grow:1}), c=part("bar","fa",90,0,{w:70,d:60,h:S.b*u,m:"acc",grow:1}), i=part("bar","in",90,0,{w:70,d:60,h:Math.max(3,(o-S.b)*u),z:S.b*u,m:"sun",grow:1}), tw=part("tower","tw",290,0);
         return {B:[fm,a,c,i,tw],L:[under(fm,"농민"),under(a,"봄에 빌려요"),above(a,S.b+"섬"),under(c,"가을에 갚아요"),above(i,f1(o)+"섬",{tone:"sun"}),under(tw,"관청")],V:[[-290,0,100],[290,0,160]]}; }},
      {n:"갚을 수 있나",k:"직접 해보기",h:"수확에 따라 남는 곡식이 달라요",
       b:`<p>가을에 갚는 날이 왔어요. 이 집은 가족이 먹으려면 <b>8섬</b>이 꼭 있어야 해요(예시). 앞 단계의 빌린 양과 이자율을 그대로 써요.</p>`,
       c:S=>{ const l=HV[S.hv]-8-owe(S); return ctl(picks("그해 수확","hv",HVN,S.hv))+`<p>${l>=0?`갚고 먹고도 <b>${f1(l)}섬</b>이 남아요.`:`<b>${f1(-l)}섬</b>이 모자라 빚으로 남아요. 다음 봄에 또 빌리면 빚이 불어나요.`}</p>`; },
       r:`수확은 해마다 크게 달라요. 이자를 받는 법은 흉년에 농민에게 특히 무겁다는 비판이 있었어요.`,
       scene:S=>{ const hv=HV[S.hv], ow=owe(S), l=hv-8-ow, u=9, h=part("bar","hv",-150,0,{w:70,d:60,h:hv*u,m:"green",grow:1}), fd=part("bar","fd",60,0,{w:70,d:60,h:8*u,m:"navy",grow:1}), o2=part("bar","ow",60,0,{w:70,d:60,h:ow*u,z:8*u,m:"sun",grow:1}),
           rs=l>=0?part("bar","rs",60,0,{w:70,d:60,h:Math.max(3,l*u),z:(8+ow)*u,m:"acc",grow:1}):part("bar","rs",230,0,{w:70,d:60,h:Math.max(3,-l*u),m:"bad",grow:1});
         return {B:[h,fd,o2,rs],L:[above(h,"수확 "+hv+"섬"),under(h,"이 집 수확"),under(fd,"이 집 쓰임"),{id:"fdl",x:100,y:30,z:4*u,dy:0,text:"먹을 8섬"},{id:"owl",x:100,y:30,z:(8+ow/2)*u,dy:0,text:"갚을 "+f1(ow)+"섬",tone:"sun"},above(rs,l>=0?"남는 "+f1(l)+"섬":"빚 "+f1(-l)+"섬",{tone:l>=0?"ok":"bad"})]}; }},
      {n:"두 입장",k:"직접 해보기",h:"같은 법을 두 번 읽어 봐요",
       b:`<p>신하들은 크게 갈렸어요. 왕안석 쪽을 <b>신법당</b>, 사마광 같은 반대 쪽을 <b>구법당</b>이라 불러요.</p><p>한 문제를 두 입장에서 번갈아 읽어 봐요.</p>`,
       c:S=>ctl(picks("이야기할 주제","topic",T5.map(t=>t[0]),S.topic)+picks("누구의 말일까요?","side",SIDE,S.side))+`<p>${T5[S.topic][1+S.side]}</p>`,
       r:`두 쪽 모두 나라를 위한다고 말했어요. 누가 옳았는지는 이 앱이 정하지 않아요.`,
       scene:S=>{ const a=part("crowd","ca",-190,0,{n:6,m:"acc",st:S.side?"off":"ok"}), c=part("crowd","cb",190,0,{n:6,m:"sun",st:S.side?"ok":"off"}), d=part("doc","tp",0,0,{w:46,d:20,h:70,m:"white"}), sp=S.side?c:a;
         return {B:[a,c,d],L:[under(a,"신법을 지지한 쪽"),under(c,"반대한 쪽"),above(sp,T5[S.topic][0]+" 이야기",{tone:"sun"}),under(d,"같은 법")],W:[{...link(sp,d),flow:go2(1.6)}]}; }},
      {n:"현장 집행",k:"직접 해보기",h:"관리가 실적을 채우려 하면요",
       b:`<p>법은 서울이 만들지만 일은 <b>고을 관리</b>가 해요. 관리가 몇 집에 빌려줄지 목표를 받았다고 해 봐요.</p>`,
       c:S=>{ const f=Math.max(0,S.tg-NEEDY); return ctl(range("빌려줄 집 목표","tg",S.tg,0,20,1,S.tg+"집","0집","20집"))+`<p>빌리고 싶은 집은 <b>${NEEDY}집</b>이에요. ${S.tg<=NEEDY?"목표가 이 안이라 필요한 집만 빌려요.":`목표가 넘쳐서 <b>${f}집</b>은 필요도 없는데 빌려야 해요.`}</p>`; },
       r:`실적으로 평가하면 억지로 빌리게 하는 일이 생기기 쉽다는 비판이 있었어요. 고을마다 사정은 달랐을 거예요.`,legend:SIM,
       scene:S=>{ const st=assign(S.tg), M={need:"acc",forced:"bad",left:"sun",no:"off"}, B=st.map((t,i)=>part("person","h"+i,-160+(i%5)*80,-120+Math.floor(i/5)*80,{m:M[t]}));
         return {B,L:[["필요해서 빌림","ok"],["억지로 빌림","bad"],["필요한데 못 빌림","sun"],["안 필요해서 안 빌림","mute"]].map(([t,tn],i)=>({id:"k"+i,x:250,y:-165+i*110,z:0,dy:0,text:t,tone:tn})),V:[[-160,-120,60],[160,120,0],[330,-60,0]]}; }},
      {n:"평가가 갈려요",k:"개념",h:"학자들의 평가는 한 가지가 아니에요",
       b:`<p>1085년 신종이 죽자 반대 쪽이 힘을 얻어 신법의 많은 부분이 없어졌어요. 그 뒤로도 폐지와 부활이 되풀이됐어요.</p>`+table(["보는 눈","이렇게 읽어요"],[["좋게 보는 쪽","재정과 농민 사채 문제를 정면으로 푼 시도라고 봐요"],["나쁘게 보는 쪽","집행이 거칠었고 백성 부담이 늘었다고 봐요"],["정치로 보는 쪽","두 파의 다툼이 개혁을 흔들었다고 봐요"]]),
       r:`평가는 학자마다 달라서, 이 앱은 어느 쪽 편도 들지 않아요.`,
       scene:()=>{ const L=seq(3,i=>part("doc","gl"+i,-170,-50+i*50,{m:"acc"})), R=seq(3,i=>part("doc","gr"+i,170,-50+i*50,{m:"sun"})), m=part("clock","ck",0,0,{h:90});
         return {B:[...L,...R,m],L:[under(L[2],"좋게 본 글"),under(R[2],"나쁘게 본 글"),above(m,"논쟁은 이어져요",{tone:"mute"})]}; }},
      {n:"성공 조건",k:"직접 해보기",h:"무엇이 가장 중요했을까요?",
       b:`<p>신법은 왜 오래 이어지지 못했을까요? 학자마다 꼽는 이유가 달라요. 하나씩 눌러 읽어 봐요.</p>`,
       c:S=>ctl(picks("꼽는 이유","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`어느 것이 가장 중요한지는 학자마다 달라요. 하나로 정하지 않고 근거를 견줘 봐요.`,
       scene:S=>{ const B=WHY.map((w,i)=>({...part("bar","w"+i,-225+i*150,0,{w:70,d:60,h:i===S.why?130:90,m:i===S.why?"sun":"acc",grow:1}),hit:["why",i]})); return {B,L:[...B.map((b,i)=>under(b,WHY[i][0])),above(B[S.why],"이렇게 보는 평가",{tone:"sun"})]}; }}
    ]};
})();

/* ───────── 역법 고치기 ───────── */
const CALENDAR=(()=>{
  const YEAR=365.2422, MON=29.5306, D=YEAR-12*MON, f1=n=>String(Math.round(n*10)/10), PRE=[3,6,8,11,14,17,19];
  const gaps=lp=>{ let L=0; return seq(19,i=>{ L+=lp[i]?1:0; return YEAR*(i+1)-(12*(i+1)+L)*MON; }); };
  const TEMP=[-2.4,.4,5.7,12.5,17.8,22.2,24.9,25.7,21.2,14.8,7.2,.4];
  const PL=[["베이징 근처",116.4],["평양",125.75],["한양(서울)",126.98],["부산",129.08]], mins=i=>(PL[i][1]-116.4)*4;
  const RULE=[["4년마다",365.25],["100년 빼기",365.24],["400년 넣기",365.2425]];
  const mm=y=>((3-Math.round(y*D/MON)-1)%12+12)%12+1;
  const tgl=lp=>lp.reduce((a,b)=>a+(b?1:0),0);
  return {id:"calendar-reform",title:"역법 고치기",sub:"해와 달의 주기가 어긋나서, 달력은 해마다 고쳐 맞춰야 했어요.",legend:SIM,key:"역법 윤달 칠정산 세종 달력 윤년 태양력 음력",
    init:()=>({step:0,mo:12,yrs:3,lp:Array(19).fill(0),tg:0,k4:0,dy:6,pl:2,ry:2,yr:1000}),
    acts:{preset:S=>{ S.lp=seq(19,i=>PRE.includes(i+1)?1:0); }, clear:S=>{ S.lp=Array(19).fill(0); }},
    changed:(S,k)=>{ if(k==="tg") S.lp[S.tg]=S.lp[S.tg]?0:1; },
    goals:[["해와 달이 안 맞아요",0],["어긋남이 쌓여요",1],["윤달 넣는 규칙",2],["19년에 7번",3],["달력이 틀리면 농사도",4],["달력은 임금의 일",5],["세종과 칠정산",6],["오늘의 윤년",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["달 "+S.mo+"번",f1(S.mo*MON)+"일",0],["해 한 바퀴","365.2일",1]];
      if(s===1) return [["윤달 없이",S.yrs+"년",0],["어긋남",f1(S.yrs*D)+"일",1]];
      if(s===2){ const g=gaps(S.lp); return [["넣은 윤달",tgl(S.lp)+"개",0],["19년 뒤 어긋남",f1(Math.abs(g[18]))+"일",1]]; }
      if(s===3){ const k=5+S.k4; return [["윤달",k+"개",0],["19년 뒤 어긋남",f1(Math.abs(YEAR*19-(228+k)*MON))+"일",1]]; }
      if(s===4) return [["윤달 없이",S.dy+"년",0],["달력 3월은",mm(S.dy)+"월 날씨",1]];
      if(s===5) return [["달력을 나누는 곳","천문 관청",0],["뜻","하늘의 때",1]];
      if(s===6) return [["달력 기준","한양",0],["베이징과 차이",Math.round(mins(S.pl))+"분",1]];
      return [["규칙",RULE[S.ry][0],0],["어긋남",f1(Math.abs((RULE[S.ry][1]-YEAR)*S.yr))+"일",1]]; },
    steps:[
      {n:"해와 달",k:"직접 해보기",h:"달 열두 번이 해 한 바퀴일까요?",
       b:`<p>달이 차고 기우는 데 <b>29.5일</b>이 걸리고, 해가 한 바퀴 도는 데는 <b>365.24일</b>이 걸려요. 달을 하나씩 쌓아 해와 견줘 봐요.</p>`,
       c:S=>{ const d=YEAR-S.mo*MON; return ctl(range("쌓은 달","mo",S.mo,1,13,1,S.mo+"번","1번","13번"))+`<p>${S.mo<12?`아직 해 한 바퀴까지 <b>${f1(d)}일</b> 남았어요.`:S.mo===12?`달이 열두 번 차도 해 한 바퀴보다 <b>${f1(d)}일</b> 모자라요.`:`열세 번이면 <b>${f1(-d)}일</b>이 넘쳐요. 열두 번도 열세 번도 해와 맞지 않아요.`}</p>`; },
       r:`29.5일은 평균이에요. 달 한 바퀴는 조금씩 달라서 달력은 평균으로 계산해요.`,
       scene:S=>{ const u=.46, mo=part("statecraft4Moon","mn",-300,0), pcs=seq(S.mo,i=>part("bar","mo"+i,-90,0,{w:70,d:60,h:MON*u-1,z:i*MON*u,m:i%2?"teal":"violet"})), sun=part("bar","sun",130,0,{w:70,d:60,h:YEAR*u,m:"sun",grow:1}), top=pcs[pcs.length-1];
         return {B:[mo,...pcs,sun],L:[under(mo,"달 29.5일"),above(top,`달 ${S.mo}번`),above(sun,"해 365.2일",{tone:"sun"}),under(sun,"해")],W:[{p:[[-135,0,YEAR*u],[175,0,YEAR*u]],tone:"sun"}],V:[[-300,0,100],[130,0,170]]}; }},
      {n:"쌓이는 어긋남",k:"직접 해보기",h:"윤달이 없으면 해마다 11일쯤 벌어져요",
       b:`<p>달 열두 번으로만 한 해를 세면 해마다 약 <b>${f1(D)}일</b>씩 해보다 일찍 끝나요. 몇 해가 지나면 어떻게 될까요?</p>`,
       c:S=>{ const d=S.yrs*D; return ctl(range("지난 해","yrs",S.yrs,1,12,1,S.yrs+"년","1년","12년"))+`<p>달력이 계절보다 <b>${f1(d)}일</b>(약 ${f1(d/MON)}달) 앞서가요. ${d>=MON?"한 달이 넘게 벌어져 달력과 계절이 따로 놀아요.":"작아 보여도 해마다 쌓여요."}</p>`; },
       r:`이슬람력은 윤달 없이 열두 달만 써서 해마다 계절이 옮겨 가요. 계절과 맞추려는 달력은 윤달을 넣어요.`,
       scene:S=>{ const B=chart(seq(12,i=>(i+1)*D),{sp:48,w:32,d:50,unit:1.3,id:"dr",lag:20,tone:i=>i+1===S.yrs?"sun":i+1<S.yrs?"acc":"steel"}); return {B,L:[above(B[S.yrs-1],`${S.yrs}년 · ${f1(S.yrs*D)}일`,{tone:"sun"}),under(B[0],"1년"),under(B[11],"12년")]}; }},
      {n:"윤달 놓기",k:"직접 해보기",h:"19년 동안 일곱 번, 어디에 넣을까요?",
       b:`<p>몇 해에 한 번 <b>윤달</b>을 끼워 넣어요. 19년에 일곱 번이에요. 해를 눌러 넣어 봐요.</p>`,
       c:S=>{ const g=gaps(S.lp), a=g.map(Math.abs), mv=Math.max(...a), mi=a.indexOf(mv), n=tgl(S.lp), sm=' style="width:auto;flex:1;margin:0;padding:7px 4px"'; return ctl(`<div class="lb">윤달 넣을 해</div><div class="picks" style="gap:4px">${S.lp.map((v,i)=>`<button type="button" style="flex:0 0 25px;padding:3px 0;font-size:12px" data-set="tg" data-val="${i}" aria-pressed="${!!v}">${i+1}</button>`).join("")}</div><div class="picks" style="margin-top:8px">${act("preset","예시 규칙",1).replace('type="button"','type="button"'+sm)}${act("clear","모두 지우기",1).replace('type="button"','type="button"'+sm)}</div>`)+`<p>윤달 <b>${n}개</b>. 가장 크게 벌어진 때는 <b>${mi+1}년째 ${f1(mv)}일</b>이에요. ${mv<=15?"계절과 잘 맞아요.":mv<=MON?"한 달 안쪽이에요.":"한 달이 넘게 어긋나요."}</p>`; },
       r:`옛 달력은 중기가 없는 달을 윤달로 삼았어요. 여기서는 고르게 흩어 놓는 규칙만 따져 봤어요.`,
       scene:S=>{ const a=gaps(S.lp).map(Math.abs), B=chart(a,{sp:32,w:24,d:50,unit:.8,id:"lg",lag:10,tone:i=>a[i]<=15?"acc":a[i]<=MON?"sun":"bad"}); return {B,L:[...B.map((b,i)=>S.lp[i]?(i%2?under(b,"윤",{tone:"sun"}):above(b,"윤",{tone:"sun"})):null).filter(Boolean),{id:"ln",x:-380,y:45,z:MON*.8,dy:0,text:"한 달",tone:"mute"}],W:[{p:[[-355,45,MON*.8],[300,45,MON*.8]],tone:"mute"}]}; }},
      {n:"7번이 맞나",k:"직접 해보기",h:"윤달 개수를 바꿔 19년을 맞춰 봐요",
       b:`<p>윤달을 5개부터 9개까지 넣어 보고 19년 뒤 계절과 얼마나 어긋나는지 봐요. 19년은 해 19바퀴와 달 235번이 거의 같아지는 때예요.</p>`,
       c:S=>{ const k=5+S.k4, e=YEAR*19-(228+k)*MON; return ctl(picks("19년에 넣는 윤달","k4",[5,6,7,8,9].map(n=>n+"개"),S.k4))+`<p>달력이 계절보다 <b>${f1(Math.abs(e))}일</b> ${e>0?"짧아요":"길어요"}. ${Math.abs(e)<1?"거의 딱 맞아요! 그래서 ‘19년에 7번’이에요.":"이대로면 몇 번 돌고 나서 계절이 틀어져요."}</p>`; },
       r:`이 19년 주기를 메톤 주기라고 해요. 옛 그리스와 중국 등에서 일찍부터 알려졌어요.`,
       scene:S=>{ const v=seq(5,i=>Math.abs(YEAR*19-(228+5+i)*MON)), B=chart(v,{sp:120,w:70,d:60,unit:2.2,id:"k",lag:40,tone:i=>i===S.k4?(v[i]<1?"green":"sun"):"steel"}).map((b,i)=>({...b,hit:["k4",i]})); return {B,L:[...B.map((b,i)=>under(b,(5+i)+"개")),above(B[S.k4],f1(v[S.k4])+"일",{tone:v[S.k4]<1?"ok":"sun"})]}; }},
      {n:"틀어진 농사",k:"직접 해보기",h:"달력이 계절을 앞서가면 농사가 틀어져요",
       b:`<p>윤달을 빼먹은 해가 쌓이면 달력의 날짜가 계절과 따로 놀아요. ‘3월에 씨를 뿌린다’는 달력이 얼어붙은 땅에 씨를 뿌리게 해요.</p>`,
       c:S=>{ const m=mm(S.dy), cold=[11,12,1,2].includes(m); return ctl(range("윤달을 빼먹은 해","dy",S.dy,0,12,1,S.dy+"년","0년","12년"))+`<p>${S.dy===0?"달력과 계절이 맞아요. 달력이 3월이면 날씨도 3월이에요.":`달력이 계절보다 <b>${f1(S.dy*D/MON)}달</b> 앞서가요. 달력의 3월이 날씨로는 <b>${m}월</b>쯤이에요.${cold?" 땅이 아직 얼어 있을 때예요.":""}`}</p>`; },
       r:`기온은 서울의 평균과 비슷하게 만든 예시예요. 곡식과 지역마다 씨 뿌리는 때는 달라요.`,legend:EX,
       scene:S=>{ const B=chart(TEMP.map(t=>t+5),{sp:48,w:32,d:50,unit:5.5,id:"tp",lag:12,tone:i=>i===2||i===3?"green":"steel"}), ix=mm(S.dy)-1, sd=part("pack","sd",B[ix].x+B[ix].w/2,0,{m:"sun",z:B[ix].h});
         return {B:[...B,sd],L:[above(sd,"달력의 3월",{tone:"sun"}),...[0,6,9].map(i=>under(B[i],(i+1)+"월")),under(B[2],"씨 뿌릴 때",{tone:"ok"})]}; }},
      {n:"임금의 일",k:"개념",h:"달력을 나눠 주는 것도 다스림이에요",
       b:`<p>달력은 농사 때와 나라 행사 날을 정해요. 그래서 옛 나라에서는 <b>달력을 만들어 나눠 주는 일</b>이 임금의 큰일이었어요.</p><p>하늘의 때를 안다는 것이 다스릴 자격을 보여 준다고 여겼다는 설명이 있어요.</p>`,
       r:`해시계와 별 관측 이야기는 ancient 앱에서 이어져요. 하늘을 보는 관청이 따로 있었어요.`,
       scene:()=>{ const tw=part("tower","tw",-270,0), dc=part("doc","cl",-60,0,{w:50,d:20,h:70,m:"acc"}), cr=part("crowd","cr",170,0,{n:8}); return {B:[tw,dc,cr],L:[under(tw,"천문 관청"),under(dc,"새 달력"),under(cr,"고을과 백성")],W:[{...link(tw,dc),flow:go2(1.6)},{...link(dc,cr),flow:go2(1.6)}]}; }},
      {n:"칠정산",k:"직접 해보기",h:"우리 하늘에 맞춘 세종의 달력",
       b:`<p>세종은 우리 하늘에 맞는 달력을 원했어요. 1442년 <b>칠정산</b>이 나왔고, 한양을 기준으로 해와 달, 다섯 별의 움직임을 계산했어요.</p>`,
       c:S=>{ const m=Math.round(mins(S.pl)); return ctl(picks("달력을 쓰는 곳","pl",PL.map(p=>p[0]),S.pl))+`<p>${S.pl?`${PL[S.pl][0]}은 베이징보다 해가 가장 높이 뜨는 때가 <b>${m}분</b> 빨라요. 중국 기준 시각을 그대로 쓰면 일식과 월식 시각이 그만큼 어긋나요.`:"베이징 근처가 기준이에요. 다른 곳을 눌러 견줘 봐요."}</p>`; },
       r:`칠정은 해, 달, 수성·금성·화성·목성·토성이에요. 경도 1도에 4분 차이로 계산했어요.`,
       scene:S=>{ const v=PL.map((_,i)=>mins(i)), B=chart(v,{sp:130,w:60,d:60,unit:2.8,id:"pl",lag:40,tone:i=>i===S.pl?"sun":"acc"}).map((b,i)=>({...b,hit:["pl",i]})); return {B,L:[...B.map((b,i)=>under(b,PL[i][0])),above(B[S.pl],S.pl?Math.round(v[S.pl])+"분 빨라요":"기준",{tone:"sun"})]}; }},
      {n:"오늘의 윤년",k:"직접 해보기",h:"4년마다 하루, 그리고 예외 둘",
       b:`<p>4년마다 하루를 더하는 <b>윤년</b>이 있어요. 100년 단위는 빼고, 400년 단위는 다시 넣어요.</p>`,
       c:S=>{ const dv=Math.abs((RULE[S.ry][1]-YEAR)*S.yr); return ctl(picks("규칙","ry",["4년마다만","+ 100년 단위는 빼기","+ 400년 단위는 넣기"],S.ry)+range("지난 해","yr",S.yr,100,3000,100,num(S.yr)+"년","100년","3,000년"))+`<p>${num(S.yr)}년 뒤 계절과 약 <b>${f1(dv)}일</b> 어긋나요.${S.ry===2?" 약 3천 년에 하루쯤 어긋나는 셈이에요.":""}</p>`; },
       r:`1582년 교황 그레고리오 13세가 날짜 10일을 건너뛰어 달력을 고쳤어요.`,
       scene:S=>{ const v=RULE.map(r=>Math.abs((r[1]-YEAR)*S.yr)), B=chart(v,{sp:140,w:70,d:60,unit:6,id:"ru",lag:40,tone:i=>i===S.ry?"sun":"acc"}).map((b,i)=>({...b,hit:["ry",i]})); return {B,L:[...B.map((b,i)=>under(b,RULE[i][0])),above(B[S.ry],f1(v[S.ry])+"일",{tone:"sun"})]}; }}
    ]};
})();

/* ───────── 개혁이 성공하고 실패하는 까닭 ───────── */
const REFORMWHY=(()=>{
  const f1=n=>String(Math.round(n*10)/10);
  const RF=[["대동법","땅이 적은 농민(공물을 마련하는 부담이 줄어요), 안정된 세수를 얻는 나라","방납으로 이익을 보던 사람들, 땅이 많은 집(땅 수에 따라 내요)"],
    ["청묘법","봄에 급한 농민, 이자 수입이 생기는 나라","사채로 돈을 빌려주던 지주와 상인"],
    ["모역법","부역에 시달리던 농민","원래 부역을 면제받다가 돈을 내게 된 집들"]];
  const SEN=[["부담을 고르게 하려 했어요",0],["억지로 빌렸다는 비판이 나왔어요",1],["퍼지는 데 100년쯤 걸렸어요",1],["사채 걱정을 덜어 주려 했어요",0]];
  const rowsC=S=>SEN.map((s,i)=>{ const a=S["c"+i]; return `<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-size:13px;line-height:1.35">${s[0]}</span><div class="picks" style="flex:none;flex-wrap:nowrap;gap:3px">${["의도","결과"].map((t,v)=>`<button type="button" style="padding:3px 7px;font-size:12.5px" data-set="c${i}" data-val="${v}" aria-pressed="${a===v}">${t}</button>`).join("")}</div><b style="width:14px;text-align:center">${a<0?"":a===s[1]?"✓":"✗"}</b></div>`; }).join("");
  const KING=["약해요","굳세요"], MIN=["갈려요","모였어요"];
  const OUT=[["임금도 약하고 신하들도 갈려요","시작하기도 어렵고, 시작해도 멈추기 쉽다고 봐요."],["임금은 약하지만 신하들이 모였어요","신하들의 뜻이 모이면 천천히라도 나아갈 수 있다는 설명이 있어요. 대동법이 오래 걸려 넓어진 일을 이렇게 읽기도 해요."],["임금은 굳세지만 신하들이 갈려요","임금이 밀어붙여 시작은 하지만, 임금의 힘이 사라지면 되돌려지기 쉽다는 설명이 있어요. 신법을 이렇게 읽는 연구도 있어요."],["임금도 굳세고 신하들도 모였어요","시작도 빠르고 오래 이어질 가능성이 높다고 봐요. 다만 이런 조건은 드물다는 지적도 있어요."]];
  const FAC=[["정치 지도력","임금과 중심 인물의 굳센 뜻"],["이해관계 조정","잃는 쪽을 달래거나 보상하는 방법"],["집행 체계","현장 관리를 감독하고 이어 주는 방식"],["시기와 환경","흉년, 전쟁, 재정 사정 같은 때"]];
  const rem=S=>100*Math.pow(S.rt/100,S.ch), dmg=S=>{ const p=S.p/100,d=S.d/100; return [p*5,p*(d+(1-d)*5)]; };
  const right=S=>SEN.filter((s,i)=>S["c"+i]===s[1]).length;
  return {id:"reform-why",title:"개혁이 성공하고 실패하는 까닭",sub:"좋은 개혁도 이익을 잃는 사람과 집행하는 사람 때문에 흔들려요.",legend:EX,key:"개혁 성공 실패 대동법 신법 이해관계 집행 점진 급진",
    init:()=>({step:0,rf:0,gn:1000,ln:20,ch:4,rt:80,p:40,d:80,c0:-1,c1:-1,c2:-1,c3:-1,king:1,min:0}),
    goals:[["두 사례 견주기",0],["누가 잃을까",1],["목소리의 크기",2],["집행하는 손",3],["천천히 vs 한꺼번에",4],["의도와 결과",5],["왕과 신하의 힘",6],["공통점은 하나가 아니에요",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["신법","약 16년",0],["대동법","약 100년",1]];
      if(s===1) return [["개혁",RF[S.rf][0],0]];
      if(s===2) return [["합친 이익",num(S.gn*2)+"냥",0],["합친 손해",num(S.ln*30)+"냥",1],["한 사람 몫","2 대 30",1]];
      if(s===3) return [["단계",S.ch+"단계",0],["현장에 남는 뜻",f1(rem(S))+"%",1]];
      if(s===4){ const [a,b]=dmg(S); return [["피해(한꺼번에)",f1(a)+"곳",0],["피해(단계적)",f1(b)+"곳",1]]; }
      if(s===5) return [["맞힌 문장",right(S)+" / 4",1]];
      if(s===6) return [["임금",KING[S.king],0],["신하들",MIN[S.min],1]];
      return [["공통점","학자마다 달라요",1]]; },
    steps:[
      {n:"두 사례",k:"개념",h:"빨리 뒤집힌 개혁과 오래 걸린 개혁",
       b:`<p>1069년 시작한 송나라 <b>신법</b>은 약 16년 뒤 신종이 죽자 많은 부분이 폐지됐어요.</p><p>1608년 시작한 조선 <b>대동법</b>은 약 100년에 걸쳐 단계적으로 넓어졌어요.</p>`,
       r:`두 나라는 사정이 달라 단순 비교는 어려워요. 그래도 ‘무엇이 두 길을 갈랐을까’는 좋은 질문이에요.`,legend:"막대는 햇수예요. 연도는 널리 알려진 값이에요.",
       scene:()=>{ const a=part("bar","a",-120,0,{w:70,d:60,h:16*1.6,m:"bad",grow:1}), b=part("bar","b",120,0,{w:70,d:60,h:100*1.6,m:"green",grow:1}); return {B:[a,b],L:[under(a,"신법 약 16년"),above(a,"1069~1085",{tone:"mute"}),under(b,"대동법 약 100년"),above(b,"1608~1708",{tone:"mute"})],V:[[-120,0,100],[120,0,170]]}; }},
      {n:"누가 잃나",k:"직접 해보기",h:"얻는 사람과 잃는 사람이 있어요",
       b:`<p>개혁은 누구에게나 똑같이 좋지 않아요. 법을 하나 고르면 얻는 쪽과 잃는 쪽이 보여요.</p>`,
       c:S=>ctl(picks("개혁","rf",RF.map(r=>r[0]),S.rf))+table(["","누구"],[["<b>얻는 쪽</b>",RF[S.rf][1]],["<b>잃는 쪽</b>",RF[S.rf][2]]])+`<p>잃는 쪽에는 <b>반대할 까닭</b>이 생겨요.</p>`,
       r:`잃는 쪽이 모두 반대한 것은 아니에요. 사람마다 사정이 달랐어요.`,legend:"그림 속 사람 수는 모양만 보여 줘요.",
       scene:S=>{ const g=part("crowd","gn",-190,0,{n:9,m:"acc"}), l=part("crowd","ls",190,0,{n:4,m:"bad"}), d=part("doc","rd",0,0,{w:46,d:20,h:70,m:"white"}); return {B:[g,l,d],L:[under(g,"얻는 쪽",{tone:"ok"}),under(l,"잃는 쪽",{tone:"bad"}),above(d,RF[S.rf][0],{tone:"sun"})],W:[{...link(d,g),flow:go2(1.6,"green")},{...link(d,l),flow:go2(1.6,"bad")}]}; }},
      {n:"목소리",k:"직접 해보기",h:"한 사람에게 걸린 몫이 달라요",
       b:`<p>이익은 여러 사람에게 조금씩, 손해는 몇 사람에게 크게 걸려요. 한 사람 몫은 이익 2냥, 손해 30냥(예시).</p>`,
       c:S=>{ const g=S.gn*2, l=S.ln*30; return ctl(range("이익 보는 사람","gn",S.gn,100,1000,100,num(S.gn)+"명","100명","1,000명")+range("손해 보는 사람","ln",S.ln,10,100,10,S.ln+"명","10명","100명"))+`<p>합치면 이익 <b>${num(g)}냥</b>, 손해 <b>${num(l)}냥</b>이에요. ${g>l?"전체로는 이익이 커도 한 사람 몫은 손해가 커서 반대가 거세요.":"손해가 합쳐서도 더 커요. 이로운지부터 따져 봐요."}</p>`; },
       r:`이익은 흩어지고 손해는 몰리면 반대가 거세지기 쉽다는 설명이 있어요.`,
       scene:S=>{ const g=S.gn*2, l=S.ln*30, B=[part("bar","tg",-250,0,{w:60,d:60,h:Math.max(4,g*.05),m:"green",grow:1}),part("bar","tl",-110,0,{w:60,d:60,h:Math.max(4,l*.05),m:"bad",grow:1}),part("bar","pg",110,0,{w:60,d:60,h:2*4,m:"green",grow:1}),part("bar","pl",250,0,{w:60,d:60,h:30*4,m:"bad",grow:1})];
         return {B,L:[under(B[0],"합친 이익"),under(B[1],"합친 손해"),under(B[2],"한 사람 이익"),under(B[3],"한 사람 손해"),above(B[0],num(g)+"냥",{tone:"ok"}),above(B[1],num(l)+"냥",{tone:"bad"}),above(B[3],"30냥",{tone:"bad"})]}; }},
      {n:"집행하는 손",k:"직접 해보기",h:"왕의 뜻이 현장까지 가는 동안",
       b:`<p>법은 관청, 고을, 마을을 거쳐 백성에게 닿아요. 단계마다 뜻이 조금씩 줄어든다고 해 봐요(예시).</p>`,
       c:S=>ctl(pickN("전달 단계","ch",[2,3,4,5,6],S.ch,"단계")+GAP+range("한 단계에서 전해지는 뜻","rt",S.rt,60,100,5,S.rt+"%","60%","100%"))+`<p>현장에는 뜻이 <b>${f1(rem(S))}%</b>만 남아요.</p>`,
       r:`실제 전달률은 잴 수 없어요. 현장 관리가 중요하다는 연구가 많아요.`,
       scene:S=>{ const v=seq(S.ch+1,i=>100*Math.pow(S.rt/100,i)), B=chart(v,{sp:82,w:46,d:50,unit:1.5,id:"ch",lag:30,tone:i=>i===S.ch?"sun":"acc"}); return {B,L:[under(B[0],"왕의 뜻"),under(B[S.ch],"현장"),above(B[S.ch],f1(v[S.ch])+"%",{tone:"sun"})]}; }},
      {n:"속도 고르기",k:"직접 해보기",h:"한꺼번에 할까, 한 곳씩 할까요?",
       b:`<p>다섯 지역에 <b>한꺼번에</b> 할 때와 한 곳씩 <b>단계적으로</b> 할 때를 견줘요. 설계에 문제가 숨어 있다고 해 봐요.</p>`,
       c:S=>{ const [a,b]=dmg(S); return ctl(range("문제가 숨어 있을 가능성","p",S.p,10,70,10,S.p+"%","10%","70%")+range("첫 지역에서 알아챌 가능성","d",S.d,20,100,20,S.d+"%","20%","100%"))+`<p>한꺼번에 하면 평균 <b>${f1(a)}곳</b>, 단계적으로 하면 <b>${f1(b)}곳</b>이 피해를 봐요. 대신 단계적으로는 5년이 걸려요.</p>`; },
       r:`단계적이면 안전하지만 오래 걸려요. 어느 쪽이 낫다고 못 박기 어려워요.`,legend:SIM,
       scene:S=>{ const [a,b]=dmg(S), B=[part("bar","d0",-250,0,{w:60,d:60,h:Math.max(4,a*30),m:"bad",grow:1}),part("bar","d1",-110,0,{w:60,d:60,h:Math.max(4,b*30),m:"sun",grow:1}),part("bar","t0",110,0,{w:60,d:60,h:1*24,m:"bad",grow:1}),part("bar","t1",250,0,{w:60,d:60,h:5*24,m:"sun",grow:1})];
         return {B,L:[under(B[0],"한꺼번에 피해 "+f1(a)+"곳",{tone:"bad"}),under(B[1],"단계적 피해 "+f1(b)+"곳",{tone:"sun"}),under(B[2],"한꺼번에 1년"),under(B[3],"단계적 5년")]}; }},
      {n:"의도와 결과",k:"직접 해보기",h:"좋은 뜻과 나온 결과는 달라요",
       b:`<p>‘이루려던 것’과 ‘나온 일’은 달라요. 문장마다 골라 봐요.</p>`,
       c:S=>ctl(rowsC(S))+`<p>${SEN.every((s,i)=>S["c"+i]>=0)?`${right(S)}문장을 맞혔어요. `:""}결과는 따로 따져요.</p>`,
       r:`‘억지로 빌렸다’는 말은 비판하는 쪽의 기록이에요. 모든 고을이 그랬다는 뜻은 아니에요.`,
       scene:S=>{ const cnt=[0,0], B=[part("pad","pi",-170,-40,{w:200,d:150}),part("pad","pr",170,-40,{w:200,d:150})];
         SEN.forEach((s,i)=>{ const a=S["c"+i]; let x=-150+i*100, y=125; if(a>=0){ const k=cnt[a]++; x=(a?170:-170)-45+(k%2)*90; y=-40-35+Math.floor(k/2)*70; } B.push(part("doc","q"+i,x,y,{m:a<0?"white":a===s[1]?"green":"bad",w:40,d:18,h:46,z:a<0?0:10})); });
         return {B,L:[above(B[0],"이루려던 것(의도)",{tone:"mute"}),above(B[1],"나온 일(결과)",{tone:"mute"})]}; }},
      {n:"왕과 신하",k:"직접 해보기",h:"임금의 힘과 신하들의 뜻",
       b:`<p>개혁은 임금의 뜻만으로도, 신하들의 뜻만으로도 어려웠어요. 두 힘의 조합마다 어떻게 읽히는지 눌러 봐요.</p>`,
       c:S=>ctl(picks("임금의 뜻","king",KING,S.king)+picks("신하들의 뜻","min",MIN,S.min))+`<p><b>${OUT[S.king*2+S.min][0]}</b>일 때: ${OUT[S.king*2+S.min][1]}</p>`,
       r:`이것은 사례를 읽는 한 가지 틀이에요. 학자마다 다른 틀로 읽어요.`,
       scene:S=>{ const k=part("safe","kg",-230,0,{icon:"crown",m:S.king?"sun":"steel",h:S.king?120:60}), dc=part("doc","rd",-60,0,{w:46,d:20,h:70,m:"white"}), B=S.min?[part("crowd","m1",130,0,{n:8,m:"acc"})]:[part("crowd","m1",60,0,{n:4,m:"bad"}),part("crowd","m2",210,0,{n:4,m:"bad"})];
         return {B:[k,dc,...B],L:[under(k,"임금 "+KING[S.king]),under(dc,"개혁안"),under(B[0],S.min?"신하들 모였어요":"신하들 갈려요")],W:[{...link(k,dc),flow:go2(1.6,S.king?"sun":"mute")}]}; }},
      {n:"공통점은?",k:"개념",h:"성공의 공통점은 학자마다 달라요",
       b:`<p>성공한 개혁에 <b>꼭 있는 공통점</b>이 있을까요? 학자마다 앞세우는 요인이 달라요.</p>`+table(["꼽는 요인","강조하는 점"],FAC),
       r:`어느 요인이 가장 중요한지는 의견이 갈려요. 이 앱은 어느 쪽 편도 들지 않아요.`,
       scene:()=>{ const B=FAC.map((f,i)=>part("bar","f"+i,-225+i*150,0,{w:70,d:60,h:90,m:"acc",grow:1,delay:i*60})); return {B,L:[...B.map((b,i)=>under(b,FAC[i][0])),{id:"q",x:0,y:0,z:150,dy:0,text:"정답이 하나가 아니에요",tone:"mute"}]}; }}
    ]};
})();

/* ───────── 같은 제도 두 번 읽기 ───────── */
const TWOREADS=(()=>{
  const f1=n=>String(Math.round(n*10)/10);
  const LENS=["지주 쪽","농민 쪽"];
  const FACT=[["공물을 쌀로 내요",["쌀 양이 정해져 계산은 쉬워요. 땅이 많으면 총량이 커요.","특산물을 구하러 다니지 않아 나아요."]],
    ["땅 결 수대로 내요",["땅 많은 집은 쌀이 늘어 부담이 커져요.","땅 적은 집은 내는 쌀이 줄어요."]],
    ["나라가 공인에게 사요",["공물 걱정은 덜지만 값을 쌀로 걷는다고 봐요.","값을 부풀리던 방납이 줄었다고 봐요."]]];
  const ROW=[["땅이 넓어 더 내니 부담이에요",0],["공물 구하러 안 다녀 나아요",1],["더 낸 쌀은 소작료로 채울래요",0],["값 부풀리던 일이 줄어 반가워요",1]];
  const REC=[["나라의 기록","사관 등","나라가 정리한 기록이라 정책과 관리 이야기가 많아요. 백성의 목소리는 적어요.","navy"],["관청 장부","관청 서리","숫자가 자세하지만 세금 걷는 눈으로 만들어서, 빠진 사람과 땅도 있어요.","steel"],["양반의 글","양반","쓴 사람의 생각이 잘 드러나요. 그런데 글을 쓴 사람은 대부분 양반이에요.","violet"],["백성의 글","백성","농민 쪽 이야기에 가깝지만, 남아 있는 글이 훨씬 적어요.","green"]];
  const VAL=[[10,8,40,44],[20,16,10,11]], UNIT=[3.2,6.5], UN=["섬","%"];
  const CRI=[["모두 합쳐서","집마다 따지지 않고 더하면 부담이 <b>160섬</b> 줄어요. 나라 전체로는 좋아졌다고 읽을 수 있어요.","좋아졌어요"],["가난한 집 처지","가난한 100집은 한 집당 2섬씩 줄어요. 가난한 집 처지에서는 확실히 나아졌어요.","좋아졌어요"],["땅 많은 집 처지","땅 많은 10집은 한 집당 4섬씩 늘어요. 이 집들 처지에서는 부담이 커졌다고 말할 수 있어요.","부담이 늘었어요"]];
  const SEN=[["1608년 경기도에서 시작했어요",0],["가장 훌륭한 제도였어요",1],["반대한 사람은 모두 욕심쟁이",1],["황해도까지 약 100년 걸렸어요",0]];
  const CK=[["누가 썼나","기록을 쓴 사람의 자리와 목적을 살펴요."],["누가 빠졌나","글을 남기지 못한 사람의 이야기도 있었을 거예요."],["눈금은 어디서","막대의 바닥이 0인지 확인해요."],["사실과 의견","근거 문장과 평가 문장을 나눠 읽어요."],["반대쪽 시각","같은 사실을 다른 눈으로도 읽어 봐요."]];
  const rows=(S,key,A,labels)=>A.map((s,i)=>{ const a=S[key+i]; return `<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--line)"><span style="flex:1;font-size:13px;line-height:1.35">${s[0]}</span><div class="picks" style="flex:none;flex-wrap:nowrap;gap:3px">${labels.map((t,v)=>`<button type="button" style="padding:3px 6px;font-size:12.5px" data-set="${key}${i}" data-val="${v}" aria-pressed="${a===v}">${t}</button>`).join("")}</div><b style="width:14px;text-align:center">${a<0?"":a===s[1]?"✓":"✗"}</b></div>`; }).join("");
  const ok=(S,key,A)=>A.filter((s,i)=>S[key+i]===s[1]).length, all=(S,key,A)=>A.every((s,i)=>S[key+i]>=0);
  const bs=S=>Math.min(S.bs,7), shown=S=>{ const v=VAL[S.ms], b=bs(S); return ((v[1]-b)/(v[0]-b)-1)*100; };
  return {id:"two-reads",title:"같은 제도 두 번 읽기",sub:"사실은 같아도 어디서 보느냐에 따라 평가가 달라져요.",legend:EX,key:"대동법 사료 비판 지주 농민 그래프 근거 의견 시각",
    init:()=>({step:0,ln:0,r0:-1,r1:-1,r2:-1,r3:-1,rec:0,ms:0,bs:0,cr:0,s0:-1,s1:-1,s2:-1,s3:-1,ck:Array(5).fill(0),tk:0}),
    changed:(S,k)=>{ if(k==="tk") S.ck[S.tk]=S.ck[S.tk]?0:1; },
    goals:[["한 제도, 두 눈",0],["표 채우기",1],["기록은 누가 썼나",2],["막대 그리기",3],["기준에 따른 평가",4],["근거와 의견",5],["뉴스에서 쓰기",6],["공부할 때 지킬 것",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["보는 눈",LENS[S.ln],0]];
      if(s===1) return [["맞힌 말",ok(S,"r",ROW)+" / 4",1]];
      if(s===2) return [["기록",REC[S.rec][0],0],["쓴 사람",REC[S.rec][1],1]];
      if(s===3) return [["그림 속 농민 변화",f1(shown(S))+"%",1],["실제 변화","-20%",0]];
      if(s===4) return [["기준",CRI[S.cr][0],0],["읽기",CRI[S.cr][2],1]];
      if(s===5) return [["맞힌 문장",ok(S,"s",SEN)+" / 4",1]];
      if(s===6) return [["살펴볼 것","출처 · 눈금 · 빠진 사람",1]];
      return [["확인한 것",S.ck.reduce((a,b)=>a+b,0)+" / 5",1]]; },
    steps:[
      {n:"두 눈",k:"직접 해보기",h:"같은 사실도 눈에 따라 달라 보여요",
       b:`<p>같은 <b>대동법</b>도 땅 많은 지주와 땅 적은 농민이 다르게 읽어요.</p>`,
       c:S=>ctl(picks("보는 눈","ln",LENS,S.ln))+table(["사실",LENS[S.ln]+"의 읽기"],FACT.map(f=>[f[0],f[1][S.ln]])),
       r:`소작농은 사정이 또 달라요. 지주가 부담을 소작료로 넘길 수 있다는 지적이 있어요.`,
       scene:S=>{ const a=part("person","ln0",-230,0,{m:"sun",h:S.ln?60:100}), b=part("person","ln1",230,0,{m:"green",h:S.ln?100:60}), d=part("doc","law",0,0,{w:70,d:24,h:96,m:"white"}); return {B:[a,b,d],L:[under(a,"지주 쪽"),under(b,"농민 쪽"),above(d,"대동법",{tone:"sun"})],W:[{...link(S.ln?b:a,d),flow:go2(1.6,"sun")}]}; }},
      {n:"표 채우기",k:"직접 해보기",h:"이 말은 누구의 말일까요?",
       b:`<p>사람들이 이런 말을 했다고 해 봐요(예시). 누구의 말일까요?</p>`,
       c:S=>ctl(rows(S,"r",ROW,["지주","농민"]))+`<p>${all(S,"r",ROW)?`${ok(S,"r",ROW)}문장을 맞혔어요. `:""}말하는 자리를 알면 뜻이 잘 읽혀요.</p>`,
       r:`땅을 조금 가진 농민처럼 두 자리에 걸친 사람도 있었어요.`,
       scene:S=>{ const cnt=[0,0], a=part("person","ln0",-230,-90,{m:"sun",h:100}), b=part("person","ln1",230,-90,{m:"green",h:100}), B=[a,b];
         ROW.forEach((s,i)=>{ const v=S["r"+i]; let x=-150+i*100, y=140; if(v>=0){ const k=cnt[v]++; x=(v?230:-230)+(k%2?30:-30); y=-10+Math.floor(k/2)*40+(k%2)*10; } B.push(part("doc","q"+i,x,y,{w:40,d:18,h:46,m:v<0?"white":v===s[1]?"green":"bad"})); });
         return {B,L:[above(a,"지주 쪽",{tone:"mute"}),above(b,"농민 쪽",{tone:"mute"})]}; }},
      {n:"누가 썼나",k:"직접 해보기",h:"기록에는 쓴 사람의 눈이 담겨요",
       b:`<p>옛 일을 알려 주는 기록은 누군가가 썼어요. 쓴 사람이 누구인지에 따라 담기는 이야기가 달라요.</p>`,
       c:S=>ctl(picks("기록","rec",REC.map(r=>r[0]),S.rec))+`<p>${REC[S.rec][2]}</p>`,
       r:`한 가지 기록만 믿지 말고 여러 기록을 맞춰 보는 것이 역사 공부의 기본이에요.`,
       scene:S=>{ const B=REC.map((r,i)=>({...part("doc","rc"+i,-225+i*150,0,i===S.rec?{w:54,d:22,h:90,m:r[3]}:{m:r[3],h:50}),hit:["rec",i]})); return {B,L:[...B.map((b,i)=>under(b,REC[i][0])),above(B[S.rec],"쓴 사람: "+REC[S.rec][1],{tone:"sun"})]}; }},
      {n:"막대 그리기",k:"직접 해보기",h:"막대 바닥을 자르면 달라 보여요",
       b:`<p>숫자를 막대로 그릴 때 바닥 눈금을 고를 수 있어요. 대동법 전후, 농민 집과 지주 집의 부담을 직접 그려 봐요(예시).</p>`,
       c:S=>{ const m=VAL[S.ms], b=bs(S); return ctl(picks("막대로 그릴 것","ms",["내는 양(섬)","소득 대비(%)"],S.ms)+range("막대의 바닥 눈금","bs",S.bs,0,7,1,S.bs+UN[S.ms],"0","7"))+`<p>${S.ms?"농민은 소득의 20%에서 16%로, 지주는 10%에서 11%로 바뀌어요.":"지주는 +4섬, 농민은 -2섬이에요."} 바닥을 ${b}로 자르면 농민 막대는 <b>${f1(shown(S))}%</b> 줄어 보여요. 실제는 20%예요.</p>`; },
       r:`바닥을 자르면 작은 차이가 크게 보여요. 그래프를 볼 때는 눈금이 0에서 시작하는지부터 살펴봐요.`,
       scene:S=>{ const v=VAL[S.ms], b=bs(S), B=chart(v.map(x=>x-b),{sp:160,w:70,d:60,unit:UNIT[S.ms],id:"bg",lag:40,tone:i=>["steel","acc","steel","sun"][i]}); return {B,L:[...B.map((x,i)=>under(x,["농민 전","농민 후","지주 전","지주 후"][i])),...B.map((x,i)=>above(x,v[i]+UN[S.ms],{tone:"mute"}))]}; }},
      {n:"기준 따라",k:"직접 해보기",h:"기준이 다르면 평가도 달라요",
       b:`<p>농민 100집은 한 집당 2섬 줄고, 지주 10집은 한 집당 4섬 늘었다고 해 봐요(예시). 무엇을 기준으로 볼까요?</p>`,
       c:S=>ctl(picks("보는 기준","cr",CRI.map(c=>c[0]),S.cr))+`<p>${CRI[S.cr][1]}</p>`,
       r:`사실은 같아도 기준이 다르면 결론이 달라져요. 그래서 평가를 읽을 때는 기준을 먼저 물어봐요.`,
       scene:S=>{ const on=[[1,1,1],[1,0,0],[0,1,0]][S.cr], v=[200,40,160], B=v.map((x,i)=>part("bar","cb"+i,-170+i*170,0,{w:70,d:60,h:x*.65,m:["green","sun","acc"][i],st:on[i]?"ok":"off",grow:1})); return {B,L:[...B.map((b,i)=>under(b,["줄어든 부담 합","늘어난 부담 합","순 줄어듦"][i])),...B.map((b,i)=>above(b,v[i]+"섬",{tone:on[i]?"ok":"mute"}))]}; }},
      {n:"근거와 의견",k:"직접 해보기",h:"확인할 수 있는 말과 평가하는 말",
       b:`<p><b>근거</b>는 기록으로 확인되는 말, <b>의견</b>은 사람마다 달라지는 평가예요.</p>`,
       c:S=>ctl(rows(S,"s",SEN,["근거","의견"]))+`<p>${all(S,"s",SEN)?`${ok(S,"s",SEN)}문장을 맞혔어요. `:""}‘가장’, ‘모두’가 있으면 의견일 때가 많아요.</p>`,
       r:`의견도 쓸모가 있어요. 다만 근거와 섞였으면 따로 떼어 읽어요.`,
       scene:S=>{ const cnt=[0,0], a=part("safe","sa",-170,-60,{icon:"check",m:"green"}), b=part("safe","sb",170,-60,{icon:"chat",m:"violet"}), B=[a,b];
         SEN.forEach((s,i)=>{ const v=S["s"+i]; let x=-150+i*100, y=150; if(v>=0){ const k=cnt[v]++; x=(v?170:-170)-30+(k%2)*60; y=30+Math.floor(k/2)*45; } B.push(part("doc","q"+i,x,y,{w:40,d:18,h:46,m:v<0?"white":v===s[1]?"green":"bad"})); });
         return {B,L:[above(a,"근거",{tone:"ok"}),above(b,"의견",{tone:"mute"})],V:[[-250,-100,80],[250,160,0]]}; }},
      {n:"뉴스에서",k:"개념",h:"오늘 뉴스에서도 같은 방법을 써요",
       b:`<p>오늘 뉴스의 숫자도 같아요. 누가 만든 숫자인지, 눈금이 0에서 시작하는지, 빠진 사람은 없는지 살펴봐요.</p><p>통계를 읽는 법은 <b>stats</b> 앱에서 더 만나요.</p>`,
       r:`같은 숫자도 막대는 크게, 선은 완만하게 보이도록 그릴 수 있어요.`,
       scene:()=>{ const m=part("monitor","mn",-90,0,{data:[.3,.35,.4,.7,.8],w:200,d:80,h:150}), p=part("person","pp",190,0,{m:"acc",h:90}); return {B:[m,p],L:[under(m,"출처 · 눈금 · 빠진 사람"),under(p,"읽는 사람")]}; }},
      {n:"지킬 것",k:"직접 해보기",h:"공부할 때 곁에 둘 질문 다섯",
       b:`<p>제도를 공부할 때 던질 질문 다섯 개예요. 확인한 것을 눌러 표시해 봐요.</p>`,
       c:S=>ctl(`<div class="lb">확인한 질문</div><div class="picks">${CK.map((c,i)=>`<button type="button" data-set="tk" data-val="${i}" aria-pressed="${!!S.ck[i]}">${c[0]}</button>`).join("")}</div>`)+`<p><b>${CK[S.tk][0]}</b>: ${CK[S.tk][1]} (${S.ck.reduce((a,b)=>a+b,0)}/5 확인)</p>`,
       r:`질문이 많다고 정답이 나오지는 않아요. 그래도 근거를 따져 보는 습관이 생겨요.`,
       scene:S=>{ const B=CK.map((c,i)=>({...part("doc","ck"+i,-250+i*125,0,{w:44,d:20,h:S.ck[i]?96:46,m:S.ck[i]?"green":"white"}),hit:["tk",i]})); return {B,L:B.map((b,i)=>under(b,CK[i][0]))}; }}
    ]};
})();

/* ───────── 나만의 제도 설계해 보기 ───────── */
const POLICYLAB=(()=>{
  const TAX=[.10,.15,.20,.25,.30,.35,.40], RES=[0,.1,.2,.3,.4,.5], EXM=[0,.1,.2,.3];
  const ERA=[["평온한 시대",.35,.08],["보통 시대",.2,.2],["흉년이 잦은 시대",.1,.35]];
  const NEED=700, BASE=1000, FIX=130, f1=n=>String(Math.round(n*10)/10), pc=v=>Math.round(v*100)+"%";
  // 30년 모의: 해마다 날씨가 정해지고, 세금과 창고와 시험이 곡식·불만·곳간을 바꿔요.
  const sim=memo((ti,ri,ei,era,seed)=>{
    const r=rng(seed*97+era*13+5), tau=TAX[ti], rho=RES[ri], eps=EXM[ei], pg=ERA[era][1], pb=ERA[era][2], out=[]; let G=60, T=0, U=10, cum=0;
    for(let y=1;y<=30;y++){
      const u=r(), w=u<pb?.55:u<pb+pg?1.25:1, e=1+.25*(1-Math.exp(-cum/1500)), H=BASE*e*w, R=tau*H, X=eps*R; cum+=X;
      const short=Math.max(0,NEED-(H-R)), rel=Math.min(G,short), unmet=short-rel; G-=rel;
      const rest=R-X; G=G*.95+rho*rest; T+=(1-rho)*rest-FIX;
      U=Math.min(100,Math.max(0,U*.8+unmet*.08+Math.max(0,tau-.2)*40+(T<0?6:0)));
      out.push({w,e,H,G,T,U,unmet}); }
    return out; });
  // 같은 설계로 20번 겪어 본 평균
  const stat=memo((ti,ri,ei,era)=>{ let au=0,g=0,t=0,bad=0; const mx=[]; for(let s=0;s<20;s++){ const o=sim(ti,ri,ei,era,s), m=Math.max(...o.map(x=>x.U)); au+=mean(o.map(x=>x.U))/20; g+=o[29].G/20; t+=o[29].T/20; mx.push(m); if(m>=60) bad++; } return {au,g,t,bad,mx}; });
  const DES=[["든든 곳간",[3,4,0]],["가벼운 세금",[1,2,1]],["인재 키우기",[3,2,3]],["균형",[2,2,1]]];
  const scores=(era,w)=>{ const a=DES.map(d=>stat(...d[1],era)), lo=Math.min(...a.map(x=>x.au)), hi=Math.max(...a.map(x=>x.au)), tl=Math.min(...a.map(x=>x.t)), th=Math.max(...a.map(x=>x.t)); return a.map(x=>w*(hi>lo?100*(hi-x.au)/(hi-lo):50)+(1-w)*(th>tl?100*(x.t-tl)/(th-tl):50)); };
  const best=a=>a.indexOf(Math.max(...a));
  const wtone=o=>o.w<1?"bad":o.w>1?"green":"acc", tk=t=>t>=0?num(t)+"섬":"-"+num(-t)+"섬";
  const run=S=>sim(S.ti,S.ri,S.ei,S.era,S.sd);
  const dial=(S,v,text)=>part("statecraft4Dial","dl",0,170,{v,text,m:"acc"});
  return {id:"policy-lab",title:"나만의 제도 설계해 보기",sub:"세금, 창고, 시험 조절판을 돌려 작은 나라를 30년 동안 다스려 봐요.",legend:EX,key:"정책 설계 시뮬레이션 세금 곡물 창고 시험 불만 재정 모의",
    init:()=>({step:0,ti:2,ri:2,ei:1,era:1,sd:0,up:0,pr:50}),
    acts:{next:S=>{ S.sd=(S.sd+1)%20; }},
    goals:[["작은 나라 알아보기",0],["세금 조절판",1],["창고 조절판",2],["시험 조절판",3],["세 조절판 함께",4],["운도 섞여요",5],["서로 영향을 줘요",6],["정답은 없어요",7]],
    hud:S=>{ const s=S.step, o=run(S), z=o[29];
      if(s===0) return [["가구","100집",0],["먹을 곡식","700섬",0],["나라 쓰임","130섬",1]];
      if(s===1){ const R=TAX[S.ti]*BASE; return [["걷는 곡식",num(R)+"섬",0],["백성 몫",num(BASE-R)+"섬",1],["나라 살림",(R>=FIX?"+":"")+num(R-FIX)+"섬",1]]; }
      if(s===2) return [["비축",pc(RES[S.ri]),0],["굶주린 해",o.filter(x=>x.unmet>0).length+"해",1],["30년 뒤 창고",num(z.G)+"섬",1]];
      if(s===3) return [["시험 비용",pc(EXM[S.ei]),0],["수확 능력",f1(z.e)+"배",1],["30년 뒤 곳간",tk(z.T),1]];
      if(s===4) return [["곡식 창고",num(z.G)+"섬",0],["백성 불만",String(Math.round(z.U)),1],["나라 곳간",tk(z.T),1]];
      if(s===5) return [["시대",ERA[S.era][0],0],["불만 치솟음",stat(S.ti,S.ri,S.ei,S.era).bad+" / 20",1]];
      if(s===6) return [["바꾼 것",["세금","비축","시험"][S.up]+" 한 칸 올림",0],["시대",ERA[S.era][0],0]];
      return [["내 설계",`${pc(TAX[S.ti])} · ${pc(RES[S.ri])} · ${pc(EXM[S.ei])}`,0],["불만 중시",S.pr+"%",1]]; },
    steps:[
      {n:"작은 나라",k:"개념",h:"백 집이 사는 나라를 맡아요",
       b:`<p>백 집이 사는 작은 나라를 맡았다고 해 봐요. 해마다 곡식이 <b>1,000섬</b>쯤 나고, 사람들이 먹으려면 <b>700섬</b>이 있어야 해요(예시).</p><p>나라는 130섬쯤 써야 살림이 돌아가요.</p>`,
       r:`숫자는 모두 예시예요. 세금, 창고, 시험 조절판 셋으로 30년을 모의해 봐요.`,
       scene:()=>{ const cr=part("crowd","cr",-250,0,{n:9}), tw=part("tower","tw",0,0), bk=part("bucket","bk",250,0,{n:3,max:10}); return {B:[cr,tw,bk],L:[under(cr,"백 집"),under(tw,"나라 관청"),under(bk,"곡물 창고")],W:[{...link(cr,tw),flow:go2(1.6,"sun")},{...link(tw,bk),flow:go2(1.6,"green")}]}; }},
      {n:"세금 조절판",k:"직접 해보기",h:"세금을 올리면 백성 몫이 줄어요",
       b:`<p>첫 조절판은 <b>세금</b>이에요. 보통 해에 곡식 1,000섬 가운데 얼마를 나라가 걷는지 정해요.</p>`,
       c:S=>{ const R=TAX[S.ti]*BASE, food=BASE-R; return ctl(range("세금 비율","ti",S.ti,0,6,1,pc(TAX[S.ti]),"10%","40%"))+`<p>곡식 <b>${num(R)}섬</b>을 걷고 백성에게 ${num(food)}섬이 남아요. ${food<NEED?"먹고살 700섬에 못 미쳐요!":"먹고살 700섬은 남아요."} 나라는 ${R>=FIX?`쓸 130섬을 채우고 ${num(R-FIX)}섬이 남아요.`:`쓸 130섬에서 ${num(FIX-R)}섬이 모자라요.`}</p>`; },
       r:`옛 나라의 실제 세율은 제도와 때마다 달랐어요. 여기서는 설명을 위한 단순한 모형이에요.`,
       scene:S=>{ const R=TAX[S.ti]*BASE, u=.2, dl=part("statecraft4Dial","dl",-300,0,{v:S.ti/6,text:"세금",m:"acc"}), fd=part("bar","fd",-120,0,{w:60,d:60,h:(BASE-R)*u,m:"green",grow:1}), tx=part("bar","tx",-120,0,{w:60,d:60,h:R*u,z:(BASE-R)*u,m:"acc",grow:1}), r1=part("bar","r1",70,0,{w:60,d:60,h:Math.max(3,R*u),m:"acc",grow:1}), r2=part("bar","r2",210,0,{w:60,d:60,h:FIX*u,m:"navy",grow:1});
         return {B:[dl,fd,tx,r1,r2],L:[under(dl,"세금"),under(fd,"백성 몫 "+num(BASE-R)),above(tx,"걷은 "+num(R)),under(r1,"걷는 곡식"),under(r2,"나라 쓰임 130"),{id:"nl",x:-40,y:40,z:NEED*u,dy:0,text:"먹을 700",tone:"bad"}],W:[{p:[[-175,35,NEED*u],[-60,35,NEED*u]],tone:"bad"}],V:[[-300,0,60],[210,0,200]]}; }},
      {n:"창고 조절판",k:"직접 해보기",h:"풍년에 쌓아 두면 흉년에 버텨요",
       b:`<p>둘째 조절판은 <b>창고</b>예요. 걷은 곡식의 몇 %를 쌓아 두었다가 흉년에 풀지 정해요. 세금과 시험은 앞 단계 값 그대로예요.</p>`,
       c:S=>{ const o=run(S), sh=o.filter(x=>x.unmet>0).length, nb=o.filter(x=>x.w<1).length; return ctl(range("창고에 쌓는 비율","ri",S.ri,0,5,1,pc(RES[S.ri]),"0%","50%")+act("next","다른 30년 보기",1))+`<p>30년 동안 흉년이 ${nb}번이었고, 곡식이 모자라 굶은 해는 <b>${sh}해</b>예요. 30년 뒤 창고에는 ${num(o[29].G)}섬이 있어요.</p>`; },
       r:`쌓아 둔 곡식은 썩거나 줄어서 해마다 5%씩 없어진다고 계산했어요. 창고를 맡은 관리의 비용은 따지지 않았어요.`,legend:"빨간 막대는 흉년, 초록은 풍년이에요. 값은 모형으로 계산했어요.",
       scene:S=>{ const o=run(S), G=o.map(x=>x.G), u=Math.min(.5,150/Math.max(300,...G)), B=chart(G,{sp:18,w:13,d:40,unit:u,y:-40,id:"gr",lag:10,tone:i=>wtone(o[i])}); return {B:[...B,dial(S,S.ri/5,"창고")],L:[under(B[0],"1년"),under(B[29],"30년"),above(B[29],num(G[29])+"섬",{tone:"mute"})]}; }},
      {n:"시험 조절판",k:"직접 해보기",h:"인재를 키우면 나중에 수확이 늘어요",
       b:`<p>셋째 조절판은 <b>시험</b>이에요. 걷은 곡식의 일부를 학교와 시험에 써요. 효과는 천천히 나타나요.</p>`,
       c:S=>{ const z=run(S)[29]; return ctl(range("시험에 쓰는 비율","ei",S.ei,0,3,1,pc(EXM[S.ei]),"0%","30%")+act("next","다른 30년 보기",1))+`<p>30년이 지나면 수확 능력이 처음의 <b>${f1(z.e)}배</b>예요. 나라 곳간은 ${z.T>=0?num(z.T)+"섬이 쌓였어요":num(-z.T)+"섬이 모자라요"}.</p>`; },
       r:`효과의 크기는 모형이 정한 값이라 실제와 달라요. 인재가 어떤 길로 쓰이는지에 따라 결과는 크게 달라져요.`,legend:"효과의 크기는 모형이 정한 값이에요. 막대는 해마다의 수확이에요.",
       scene:S=>{ const o=run(S), B=chart(o.map(x=>x.H),{sp:18,w:13,d:40,unit:.1,y:-40,id:"hv",lag:10,tone:i=>wtone(o[i])}); return {B:[...B,dial(S,S.ei/3,"시험")],L:[under(B[0],"1년"),under(B[29],"30년"),above(B[29],num(o[29].H)+"섬",{tone:"mute"})]}; }},
      {n:"함께 돌려요",k:"직접 해보기",h:"세 조절판을 함께 돌려요",
       b:`<p>막대는 3년마다의 값이에요. 불만이 60을 넘으면 붉어져요.</p>`,
       c:S=>{ const z=run(S)[29]; return ctl(range("세금","ti",S.ti,0,6,1,pc(TAX[S.ti]),"10%","40%")+range("창고","ri",S.ri,0,5,1,pc(RES[S.ri]),"0%","50%")+range("시험","ei",S.ei,0,3,1,pc(EXM[S.ei]),"0%","30%"))+`<p>30년 뒤 곡식 ${num(z.G)}섬, 불만 <b>${Math.round(z.U)}</b>, 곳간 ${tk(z.T)}</p>`; },
       r:`다 좋은 값은 찾기 어려워요.`,legend:SIM,
       scene:S=>{ const o=run(S), idx=seq(10,j=>2+3*j), Gs=idx.map(i=>o[i].G), Us=idx.map(i=>o[i].U), Ts=idx.map(i=>o[i].T), uG=Math.min(.5,150/Math.max(300,...Gs)), uT=Math.min(.5,150/Math.max(300,...Ts.map(Math.abs))), x0=[-295,-85,125], B=[], L=[];
         [[Gs,uG,()=>"acc"],[Us,1.5,v=>v>=60?"bad":v>=30?"sun":"acc"],[Ts,uT,v=>v<0?"bad":"green"]].forEach(([v,u,tn],g)=>{ const bs=v.map((x,j)=>part("bar",`g${g}_${j}`,x0[g]+j*17,0,{w:12,d:40,h:Math.max(3,Math.abs(x)*u),m:tn(x),grow:1,delay:j*20})); B.push(...bs); L.push(under(bs[4],["곡식 창고","백성 불만","나라 곳간"][g])); });
         return {B,L}; }},
      {n:"운도 섞여요",k:"직접 해보기",h:"같은 설계도 해마다 결과가 달라요",
       b:`<p>날씨는 해마다 달라요. 같은 설계로 30년을 스무 번 겪어 보고, 불만이 크게 치솟은 때가 몇 번인지 세어 봐요.</p>`,
       c:S=>{ const a=stat(S.ti,S.ri,S.ei,S.era); return ctl(picks("시대","era",ERA.map(e=>e[0]),S.era))+`<p>스무 번 가운데 불만이 60을 넘은 때는 <b>${a.bad}번</b>이에요. ${a.bad&&a.bad<20?"같은 설계인데도 운에 따라 결과가 갈렸어요.":a.bad?"이 시대에는 거의 버티지 못했어요.":"이 시대에는 잘 버텼어요. 다른 시대도 눌러 봐요."}</p>`; },
       r:`한 번 잘 풀렸다고 설계가 좋다고 말하기는 어려워요. 여러 번 겪어 봐야 해요.`,legend:SIM,
       scene:S=>{ const a=stat(S.ti,S.ri,S.ei,S.era), B=chart(a.mx,{sp:30,w:22,d:50,unit:1.5,id:"sd",lag:20,tone:i=>a.mx[i]>=60?"bad":"acc"}); return {B,L:[under(B[0],"1번째"),under(B[19],"20번째"),above(B[19],"가장 높은 불만",{tone:"mute"}),{id:"ln",x:-345,y:30,z:60*1.5,dy:0,text:"60",tone:"bad"}],W:[{p:[[-320,40,90],[300,40,90]],tone:"bad"}]}; }},
      {n:"서로 영향",k:"직접 해보기",h:"하나를 바꾸면 다른 것도 움직여요",
       b:`<p>조절판 하나를 한 칸만 올리고 스무 번의 평균을 견줘요. 한 정책은 다른 정책의 결과도 바꿔요.</p>`,
       c:S=>{ const cap=[S.ti>=6,S.ri>=5,S.ei>=3][S.up], A=[S.ti,S.ri,S.ei], Bn=A.map((v,i)=>i===S.up&&!cap?v+1:v), a=stat(...A,S.era), b=stat(...Bn,S.era), ar=(x,y)=>Math.abs(y-x)<.05*Math.max(1,Math.abs(x))?"≈":y>x?"▲":"▼";
         return ctl(picks("한 칸 올릴 것","up",["세금","비축","시험"],S.up))+table(["30년 뒤","그대로","올린 뒤"],[["곡식 창고",num(a.g)+"섬",num(b.g)+"섬 "+ar(a.g,b.g)],["평균 불만",f1(a.au),f1(b.au)+" "+ar(a.au,b.au)],["나라 곳간",tk(a.t),tk(b.t)+" "+ar(a.t,b.t)]])+(cap?`<p>이 조절판은 이미 가장 높아요.</p>`:`<p>세 가지가 함께 움직여요.</p>`); },
       r:`평균은 스무 번의 값을 합친 것이에요. 시대를 바꾸면 결과도 달라져요.`,legend:SIM,
       scene:S=>{ const cap=[S.ti>=6,S.ri>=5,S.ei>=3][S.up], A=[S.ti,S.ri,S.ei], Bn=A.map((v,i)=>i===S.up&&!cap?v+1:v), a=stat(...A,S.era), b=stat(...Bn,S.era), B=[], L=[];
         [[a.g,b.g,"곡식 창고"],[a.au,b.au,"평균 불만"],[Math.abs(a.t),Math.abs(b.t),"나라 곳간"]].forEach(([x,y,t],g)=>{ const m=Math.max(1,x,y), p=part("bar","pa"+g,-270+g*190,0,{w:44,d:50,h:Math.max(3,x/m*130),m:"steel",grow:1}), q=part("bar","pb"+g,-180+g*190,0,{w:44,d:50,h:Math.max(3,y/m*130),m:"acc",grow:1}); B.push(p,q); L.push(under(q,t)); });
         return {B,L:[...L,{id:"lb0",x:B[0].x+22,y:25,z:170,dy:0,text:"그대로",tone:"mute"},{id:"lb1",x:B[1].x+22,y:25,z:150,dy:0,text:"올린 뒤",tone:"sun"}]}; }},
      {n:"정답은 없어요",k:"직접 해보기",h:"무엇을 더 중요하게 볼까요?",
       b:`<p>네 가지 설계를 스무 번씩 겪어 점수를 매겨요. 불만을 줄이는 쪽과 곳간을 채우는 쪽 중 무엇을 더 중요하게 볼까요?</p>`,
       c:S=>{ const w=S.pr/100, s=scores(S.era,w), w1=best(scores(S.era,1)), w0=best(scores(S.era,0)); return ctl(range("불만 줄이기를 중요하게","pr",S.pr,0,100,10,S.pr+"%","곳간 중시","불만 중시"))+`<p>이 기준에서는 <b>${DES[best(s)][0]}</b> 설계가 가장 높아요. ${w1!==w0?`양 끝에서는 1등이 ${DES[w0][0]}과 ${DES[w1][0]}으로 달라져요. 정답은 무엇을 중시하느냐에 달려 있어요.`:"이 네 설계에서는 1등이 같아요. 설계를 더 바꾸면 달라질 수 있어요."}</p>`; },
       r:`점수는 이 네 설계끼리 견준 값이에요. 내 조절판은 왜 그렇게 정했는지 한 문장으로 말해 보세요.`,legend:SIM,
       scene:S=>{ const s=scores(S.era,S.pr/100), bi=best(s), B=s.map((v,i)=>part("bar","ds"+i,-210+i*140,0,{w:70,d:60,h:Math.max(4,v*1.5),m:i===bi?"sun":"acc",grow:1,delay:i*60})); return {B,L:[...B.map((b,i)=>under(b,DES[i][0])),above(B[bi],"가장 높아요",{tone:"sun"}),...B.map((b,i)=>i===bi?null:above(b,Math.round(s[i])+"점",{tone:"mute"})).filter(Boolean)]}; }}
    ]};
})();
