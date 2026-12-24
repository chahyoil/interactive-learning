"use strict";
/* ═════════ 4장 거두고 갈무리하기 ═════════ */
/* 새 부품 셋: 볏단(farming4Sheaf), 디딜방아(farming4Mill), 뒤주(farming4Granary) */
SIZE.farming4Sheaf=[44,44,64]; SIZE.farming4Mill=[260,60,120]; SIZE.farming4Granary=[96,80,104];

// 볏단: kind 0 이삭이 달린 볏단, kind 1 낟알을 떤 짚단
ART.farming4Sheaf=(w,d,h,o)=>{
  const k=o.kind||0, m=k?["#eadbb2","#cdb27a","#a98e56"]:["#f6e08c","#dcb94f","#b8923a"], tie=["#c0605a","#8a3d36","#6e2e29"], x=w/2, y=d/2, r=w*.3;
  let s=cyl(x,y,0,r*1.15,h*.36,m)+cyl(x,y,h*.34,r*.8,h*.26,m)+cyl(x,y,h*.5,r*.86,h*.07,tie)+cyl(x,y,h*.57,r*1.1,h*.43,m);
  if(!k){ s+=disc(x,y,h,r*1.02,"#f0d36a",NOL); for(let i=0;i<8;i++){ const a=i*.785+.3; s+=disc(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,h+1,3.6,"#e2b93c",NOL); } s+=disc(x,y,h+1,3.6,"#e2b93c",NOL); }
  else for(let i=0;i<5;i++) s+=line([[x-r*.7+i*r*.35,y,h*.9],[x-r*.8+i*r*.4,y+r*.5,h*.99]],"rgba(110,80,30,.45)",1.2);
  return s;
};

// 디딜방아: pv 받침점 위치(발 쪽 끝에서 몇 분의 몇), lean 0 공이가 내려와 있음, 1 발로 밟아 공이가 올라감
ART.farming4Mill=(w,d,h,o)=>{
  const wood=["#c9a46a","#a98450","#8a6a3c"], dk=["#8a6a3c","#6e5230","#573f23"], pv=o.pv??.5, ln=o.lean??0, t=(ln*2-1)*.16, px=w*pv, hz=h*.5, th=10, y0=d*.35, dy=d*.3, xp=w*.9;
  const zb=x=>hz+(x-px)*t, zt=x=>zb(x)+th/2, zl=x=>zb(x)-th/2, hp=hz+(xp-px)*-.16-h*.1, Y1=y0+dy;
  let s=cyl(xp,d/2,0,d*.5,h*.14,MAT.steel)+disc(xp,d/2,h*.14,d*.36,"#5d4b36",NOL);
  s+=cube(xp-7,y0+dy*.15,zb(xp)-hp,14,dy*.7,hp+th/2,["#d9dde3","#b7c3d1","#93a3b6"]);
  s+=cube(px-5,y0-8,0,10,8,hz+4,dk);
  s+=pg([[0,y0,zt(0)],[w,y0,zt(w)],[w,Y1,zt(w)],[0,Y1,zt(0)]],wood[0])+pg([[0,Y1,zt(0)],[w,Y1,zt(w)],[w,Y1,zl(w)],[0,Y1,zl(0)]],wood[1])+pg([[w,Y1,zt(w)],[w,y0,zt(w)],[w,y0,zl(w)],[w,Y1,zl(w)]],wood[2]);
  s+=pg([[w*.05,y0+2,zt(w*.05)],[w*.2,y0+2,zt(w*.2)],[w*.2,Y1-2,zt(w*.2)],[w*.05,Y1-2,zt(w*.05)]],"#6e5230",NOL);
  s+=cube(px-5,Y1,0,10,8,hz+2,dk);
  const [a,b]=P(px,Y1+8,zb(px)); s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4" style="fill:#35445f"/>`;
  return s;
};

// 뒤주: lg 다리 높이, vt 환기구(0 없음, 1 둘, 2 많음), rg 쥐막이 판, wet 아래쪽이 젖은 정도(0~1)
ART.farming4Granary=(w,d,h,o)=>{
  const lg=o.lg??10, vt=o.vt||0, wet=o.wet||0, m=["#c9a46a","#a98450","#8a6a3c"], dk=["#8a6a3c","#6e5230","#573f23"], bh=h-lg-12;
  let s="";
  if(lg>0) for(const [x,y] of [[4,4],[w-14,4],[4,d-14],[w-14,d-14]]){ s+=cube(x,y,0,10,10,lg+2,dk); if(o.rg) s+=cube(x-5,y-5,lg*.45,20,20,3,MAT.steel); }
  s+=cube(0,0,lg,w,d,bh,m);
  for(let i=1;i<6;i++) s+=onF(w*i/6-.7,lg+3,1.4,bh-6,d,"rgba(80,50,20,.35)")+onR(d*i/6-.7,lg+3,1.4,bh-6,w,"rgba(60,35,10,.35)");
  s+=onF(w*.32,lg+bh*.08,w*.36,bh*.2,d,"#4a3418",'class="k"');
  if(vt) for(let i=0;i<(vt>1?4:2);i++) s+=onF(w*.14+i*w*.2,lg+bh*.68,w*.1,bh*.13,d,"#2a1d0d")+onR(d*.14+i*d*.2,lg+bh*.68,d*.1,bh*.13,w,"#2a1d0d");
  if(wet>0) s+=onF(0,lg,w,bh*.5*wet,d,"rgba(40,90,160,.42)")+onR(0,lg,d,bh*.5*wet,w,"rgba(30,70,140,.42)");
  s+=cube(-4,-4,lg+bh,w+8,d+8,12,dk);
  return s;
};

const THRESH=(()=>{
  const TOOLS=[["홀태","쇠 빗살 사이로 이삭을 훑어 낟알을 떼요. 한 줌씩이라 느려요.",70],["도리깨","긴 막대 끝의 방망이를 휘둘러 두들겨요. 보리, 콩, 깨에 많이 썼어요.",120],["발탈곡기","발로 밟아 돌리는 쇠이빨 통에 이삭을 대요. 훨씬 빨라요.",300]];
  const F=[.5,.75,1,1.25,1.5,2], R=1.5, speed=i=>2*Math.PI*R*F[i], DAN=34;
  const USES=[["새끼줄","짚을 꼬아 줄을 만들어요. 짐을 묶고 가마니를 엮는 데 두루 써요."],["지붕","짚을 엮은 이엉으로 초가지붕을 이어요. 해마다 새로 갈아 줘요."],["가마니","짚을 틀에 엮어 쌀을 담는 자루를 만들어요. 곡식 나르기에 좋아요."],["짚신","짚을 삼아 신을 만들어요. 닳으면 버리고 새로 신어요."],["소 먹이","썰어서 소 먹이로 줘요. 깔고 난 짚은 썩혀 두엄이 돼요."]];
  // 알곡 200알과 쭉정이 100알이 날아가는 데 필요한 바람의 세기를 제비뽑기로 정해요
  const sift=memo(w=>{ const r=rng(7), z=()=>(r()+r()+r()-1.5)*2; let g=0, c=0; for(let i=0;i<200;i++) if(7+z()*1.3>=w) g++; for(let i=0;i<100;i++) if(3+z()>=w) c++; return {g,c}; });
  const man=(id,x,y,o={})=>part("person",id,x,y,{h:60,...o});
  const gear=k=>{ const cx=60, cy=0;
    if(k===0) return [{id:"t0",x:cx-60,y:cy-40,z:0,w:120,d:80,h:8,tone:"sun"},...seq(6,i=>({id:"t"+(i+1),x:cx-48+i*18,y:cy-14,z:8,w:6,d:34,h:26,tone:"dark thin"}))];
    if(k===1) return [rod("t0",[cx-70,6],[cx+8,100],{width:9,y:cy,t:9,tone:"dark"}),rod("t1",[cx+8,100],[cx+78,70],{width:12,y:cy,t:12,tone:"sun"}),{id:"t2",x:cx-60,y:cy-40,z:0,w:120,d:80,h:6,tone:"ghost"}];
    return [{id:"t0",x:cx-50,y:cy-36,z:0,w:100,d:72,h:40,tone:"acc"},{...WHEEL,id:"t1",x:cx-38,y:cy-30,z:40,w:48,d:60,h:48,tone:"dark"},{id:"t2",x:cx+50,y:cy-20,z:0,w:56,d:40,h:8,tone:"sun"}]; };
  return {id:"thresh",title:"탈곡하기",sub:"볏단에서 낟알만 똑 떼어 내는 법을 배워요.",legend:EX,key:"탈곡 홀태 도리깨 탈곡기 풍구 쭉정이 짚 볏단 낟알",
    init:()=>({step:0,tool:0,f:2,wind:5,sacks:20,men:3,pick:0,use:0,dry:1}),
    goals:[["이삭과 낟알 알아보기",0],["탈곡 도구 견주기",1],["휘두르는 힘과 속도",2],["바람으로 쭉정이 가르기",3],["한 섬에 드는 품 계산",4],["짚의 쓸모",5],["덜 마른 낟알",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["볏단 하나","이삭 여러 개",0],["이삭 하나","낟알 100알 안팎",1]];
      if(s===1) return [["도구",TOOLS[S.tool][0],0],["하루에 한 사람이",TOOLS[S.tool][2]+"단",1]];
      if(s===2) return [["방망이 끝 속도",speed(S.f).toFixed(1)+"m/s",0],["때리는 힘",num1(F[S.f]**2)+"배",1]];
      if(s===3){ const a=sift(S.wind); return [["남은 알곡",pct(a.g/200),1],["남은 쭉정이",pct(a.c/100),0]]; }
      if(s===4){ const d=S.sacks*DAN/(TOOLS[S.pick?2:0][2]*S.men); return [["볏단",num(S.sacks*DAN)+"단",0],["걸리는 날",num1(d)+"일",1]]; }
      if(s===5) return [["짚의 쓰임",USES[S.use][0],1]];
      return [["낟알 물기",["높음","알맞음","젖음"][S.dry],1]]; },
    steps:[
      {n:"볏단",k:"개념",h:"낟알은 이삭에 붙어 있어요",
       b:`<p>벼를 베어 묶은 것이 <b>볏단</b>이에요. 이삭 하나에는 낟알이 백 알 안팎 붙어 있어요.</p><p>이삭에서 낟알을 떼는 일이 <b>탈곡</b>이에요. 먹는 것은 낟알, 남는 것은 짚이에요.</p>`,
       scene:()=>{ const s=[0,1,2].map(i=>part("farming4Sheaf","s"+i,-120+i*70,-30+i*28,{w:56,d:56,h:84})), m=man("m",-250,0), k=part("pack","k",150,0,{w:70,d:60,h:50,text:"낟알",fs:17}); return {B:[m,...s,k],L:[under(m,"농부"),above(s[1],"볏단"),under(k,"가마니")],W:[{...link(s[2],k,{turn:"x"}),arrow:1,flow:go2(1.8)}],V:[[300,0,0]]}; }},
      {n:"도구",k:"직접 해보기",h:"홀태, 도리깨, 탈곡기를 견줘요",
       b:`<p>낟알을 떼는 도구는 여러 가지예요. 하나씩 눌러 보고 하루에 얼마나 떨 수 있는지 비교해 봐요.</p>`,
       c:S=>ctl(picks("도구 고르기","tool",TOOLS.map(t=>t[0]),S.tool))+`<p>${TOOLS[S.tool][1]} 한 사람이 하루에 <b>${TOOLS[S.tool][2]}단</b>쯤 떨어요.</p>`,
       r:`발로 밟아 돌리는 탈곡기는 홀태보다 한참 뒤에 나와 널리 퍼졌어요. 단 수는 예시예요.`,
       scene:S=>{ const m=man("m",-170,10), s=part("farming4Sheaf","s0",-60,70,{w:50,d:50,h:72}); return {B:[m,s,...gear(S.tool)],L:[above(m,"하루 "+TOOLS[S.tool][2]+"단",{tone:"sun"}),under(s,"볏단")],V:[[250,60,0]]}; }},
      {n:"도리깨",k:"직접 해보기",h:"빨리 휘두르면 힘이 쑥 커져요",legend:"팔과 막대를 합쳐 1.5m로 보고 계산했어요.",
       b:`<p>도리깨는 방망이가 원을 그리며 이삭을 쳐요. 휘두르는 <b>빠르기</b>를 바꿔 보세요.</p>`,
       c:S=>ctl(range("초당 휘두르는 횟수","f",S.f,0,5,1,F[S.f]+"번","느리게","빠르게"))+`<p>방망이 끝은 초당 <b>${speed(S.f).toFixed(1)}m</b>를 달려요. 때리는 힘은 속도의 제곱에 비례해서 <b>${num1(F[S.f]**2)}배</b>예요.</p>`,
       r:`속도가 두 배면 힘은 네 배예요. 너무 세게 치면 낟알이 깨지니 알맞게 쳐요.`,
       scene:S=>{ const m=man("m",-190,0), s=part("farming4Sheaf","s0",-90,70,{w:50,d:50,h:72}), a=part("bar","v",50,0,{w:60,d:60,h:Math.max(6,speed(S.f)*9),m:"sun",grow:1}), b=part("bar","p",190,0,{w:60,d:60,h:Math.max(6,F[S.f]**2*40),m:"bad",grow:1}); return {B:[m,s,a,b],L:[under(m,"농부"),above(a,"속도 "+speed(S.f).toFixed(1),{tone:"sun"}),above(b,"힘 "+num1(F[S.f]**2)+"배",{tone:"bad"})],V:[[190,0,200]]}; }},
      {n:"풍구",k:"직접 해보기",h:"바람으로 가벼운 쭉정이를 날려요",legend:SIM,
       b:`<p>턴 낟알에는 속 빈 <b>쭉정이</b>가 섞여 있어요. <b>풍구</b>의 바람을 세게 하면 가벼운 것부터 날아가요.</p>`,
       c:S=>{ const a=sift(S.wind), mix=a.c/(a.g+a.c), lost=1-a.g/200; return ctl(range("바람 세기","wind",S.wind,1,10,1,S.wind+"단","약하게","세게"))+`<p>${mix>.1?`쭉정이가 ${pct(mix)}나 섞였어요. 바람을 더 세게 해요.`:lost>.25?`알곡이 ${pct(lost)}나 날아갔어요. 너무 세요.`:`알곡은 ${pct(a.g/200)} 남고 쭉정이는 거의 날아갔어요. 알맞아요.`}</p>`; },
       r:`옛날에는 바람이 부는 날 키로 까불러서 가르기도 했어요. 풍구는 그 바람을 손잡이로 만들어 낸 거예요.`,
       scene:S=>{ const a=sift(S.wind), B=chart([a.g,a.c,200-a.g,100-a.c],{x:-170,sp:150,w:50,d:50,unit:.75,id:"w",lag:50,tone:i=>["sun","off","bad","steel"][i]}); return {B:[{id:"h",x:-320,y:-40,z:30,w:60,d:80,h:60,tone:"acc"},{id:"b",x:-310,y:-30,z:0,w:44,d:60,h:30,tone:"dark"},{...WHEEL,id:"fan",x:-275,y:-20,z:50,w:44,d:40,h:50,tone:"sun"},...B],L:[above(B[0],"남은 알곡",{tone:"ok"}),under(B[1],"남은 쭉정이",{dy:62}),above(B[2],"날린 알곡",{tone:"bad",dy:-58}),under(B[3],"날린 쭉정이",{dy:62})],V:[[260,0,160]]}; }},
      {n:"품 계산",k:"직접 해보기",h:"한 섬을 떠는 데 사람이 몇 날?",
       b:`<p>벼 한 <b>섬</b>은 볏단 ${DAN}단쯤이라고 해 봐요.</p>`,
       c:S=>{ const d=S.sacks*DAN/(TOOLS[S.pick?2:0][2]*S.men), d0=S.sacks*DAN/(TOOLS[0][2]*S.men), d1=S.sacks*DAN/(TOOLS[2][2]*S.men); return ctl(picks("도구","pick",["홀태","발탈곡기"],S.pick)+GAP+range("거둔 벼","sacks",S.sacks,5,40,5,S.sacks+"섬","5섬","40섬")+range("일하는 사람","men",S.men,1,6,1,S.men+"명","1명","6명"))+`<p><b>${num1(d)}일</b>이 걸려요. ${S.pick?`홀태는 ${num1(d0)}일`:`발탈곡기는 ${num1(d1)}일`}이에요.</p>`; },
       scene:S=>{ const d0=S.sacks*DAN/(TOOLS[0][2]*S.men), d1=S.sacks*DAN/(TOOLS[2][2]*S.men), mx=Math.max(d0,.5), B=chart([d0,d1],{x:80,sp:150,w:80,d:70,unit:170/mx,id:"d",lag:80,tone:i=>i===S.pick?"sun":"navy"}), s=part("farming4Sheaf","s",-190,0,{w:70,d:70,h:104}); return {B:[s,...B],L:[under(s,num(S.sacks*DAN)+"단"),above(B[0],"홀태 "+num1(d0)+"일"),above(B[1],"탈곡기 "+num1(d1)+"일")],V:[[250,0,190]]}; }},
      {n:"짚",k:"직접 해보기",h:"버릴 게 없는 짚",
       b:`<p>낟알을 떼고 남은 <b>짚</b>도 쓸 데가 많아요. 하나씩 눌러서 어디에 쓰는지 알아봐요.</p>`,
       c:S=>ctl(picks("짚으로 만든 것","use",USES.map(u=>u[0]),S.use))+`<p>${USES[S.use][1]}</p>`,
       r:`짚은 낟알 못지않게 귀했어요. 지붕 이는 짚도, 거름이 될 짚도 모두 논에서 나왔어요.`,
       scene:S=>{ const s=part("farming4Sheaf","s",-170,0,{kind:1,w:60,d:60,h:90}), u=S.use, thing=u===0?[{...CYL,id:"x0",x:60,y:-50,z:0,w:100,d:100,h:30,tone:"sun"},{...CYL,id:"x1",x:75,y:-35,z:30,w:70,d:70,h:24,tone:"sun thin"}]:u===1?[{id:"x0",x:30,y:-50,z:0,w:120,d:100,h:50,tone:""},prism("x1",[[20,50],[160,50],[90,110]],{axis:"y",y:-56,t:112,tone:"sun"})]:u===2?[part("pack","x0",90,0,{w:96,d:70,h:84,text:"쌀",fs:24})]:u===3?[{id:"x0",x:40,y:-30,z:0,w:90,d:40,h:12,tone:"sun"},{id:"x1",x:50,y:-30,z:12,w:30,d:40,h:24,tone:"sun"}]:[{id:"x0",x:30,y:-40,z:20,w:100,d:56,h:40,tone:"sun"},{id:"x1",x:130,y:-30,z:40,w:34,d:36,h:30,tone:"sun"},...[0,1].map(i=>({id:"x"+(2+i),x:44+i*70,y:-34,z:0,w:12,d:12,h:20,tone:"dark"}))]; return {B:[s,...thing],L:[under(s,"짚단"),{id:"nm",x:100,y:0,z:60,dy:-70,text:USES[u][0],tone:"sun"}],W:[{p:[[-110,0,30],[10,0,30]],tone:"sun",arrow:1}],V:[[200,0,100]]}; }},
      {n:"말리기",k:"직접 해보기",h:"덜 마른 낟알은 어떻게 할까요?",
       b:`<p>턴 낟알에는 아직 물기가 많아요. 그대로 가마니에 담으면 어떻게 될까요? 셋 중에서 골라 봐요.</p>`,
       c:S=>ctl(picks("낟알을 이렇게 둬요","dry",["바로 가마니에","멍석에 널어 말리기","비 맞은 채 두기"],S.dry))+`<p>${["물기가 많으면 가마니 속에서 열이 나요. 곰팡이가 슬고 싹이 틀 수 있어요.","햇볕과 바람에 며칠 말려요. 물기가 빠져야 오래 둘 수 있어요.","젖은 낟알은 싹이 트고 썩어요. 비가 오면 얼른 덮어요."][S.dry]}</p>`,
       r:`말리는 정도를 숫자로 따져 보는 일은 4장 ‘쥐와 습기’에서 해요.`,
       scene:S=>{ const d=S.dry, mat=part("pad","mat",-80,0,{w:200,d:150,h:8,m:d===1?"card":"pad"}), g=seq(6,i=>part("pack","g"+i,-150+(i%3)*70,-40+Math.floor(i/3)*80,{w:44,d:44,h:14,m:d===2?"bad":"sun"})), sack=part("pack","sk",200,0,{w:70,d:60,h:60,m:d===0?"bad":"card",text:d===0?"열":"쌀",fs:18}); return {B:[mat,...(d===0?[]:g),sack],L:[above(mat,d===1?"멍석 위에서 말려요":d===2?"비에 젖어요":"널어 둔 곳",{tone:d===1?"ok":d===2?"bad":"mute"}),under(sack,d===0?"가마니 속 열":"가마니")],W:d===0?[{...link(mat,sack),tone:"cut"}]:[]}; }}
    ]};
})();

const MILLING=(()=>{
  // 받침대에서 발 쪽 끝까지가 pv, 몸통 길이는 3m, 공이는 12kg, 발은 25cm 내려가요
  const LEN=3, PW=12, STROKE=25, BATCH=1.8, HITS=500, PREP=4, OX=5;
  const need=pv=>PW*(1-pv)/pv, lift=pv=>STROKE*(1-pv)/pv, joule=pv=>PW*9.8*lift(pv)/100;
  const per=rate=>60/(HITS/rate+PREP)*BATCH;
  const TOWN=[["개울 옆 마을","물레방아","물이 흐르는 힘으로 바퀴를 돌려요. 사람이 쉬어도 돌아가요. 물레방아는 ancient 앱에서도 만나요."],["넓은 들의 마을","연자방아","소가 큰 돌을 끌어요. 사람보다 힘이 센 소가 여럿 있는 마을에 어울려요."],["외딴 한 집","디딜방아","발로 밟기만 하면 돼요. 만들기 쉽고 식구가 적을 때 알맞아요."]];
  const man=(id,x,y,o={})=>part("person",id,x,y,{h:60,...o});
  const beamZ=(pv,ln,x)=>60+(x-260*pv)*(ln*2-1)*.16+5;
  const ox=(id,x,y,o={})=>[{id:id+"b",x:x-12,y:y-24,z:14,w:24,d:48,h:26,tone:"sun",...o},{id:id+"h",x:x-9,y:y+22,z:24,w:18,d:18,h:16,tone:"sun thin",...o},...[[-10,-20],[2,-20],[-10,12],[2,12]].map(([a,b],i)=>({id:id+"l"+i,x:x+a,y:y+b,z:0,w:8,d:8,h:14,tone:"dark",...o}))];
  const yeonja=(rp,n,tag="y")=>{ const B=[{...CYL,id:tag+"bs",x:-rp,y:-rp,z:0,w:2*rp,d:2*rp,h:5,tone:"ghost"},{id:tag+"po",x:-7,y:-7,z:0,w:14,d:14,h:56,tone:"dark"},{id:tag+"pl",x:-rp*1.05,y:-4,z:40,w:rp*2.1,d:8,h:8,tone:"sun"}];
    for(let i=0;i<n;i++){ const sg=i?-1:1; B.push({axis:"x",p:circleP(),id:tag+"st"+i,x:sg*rp*.5-14,y:-24,z:0,w:28,d:48,h:48,tone:"dark"},...ox(tag+"ox"+i,sg*rp*.98,0)); } return B; };
  return {id:"milling",title:"디딜방아와 연자방아",sub:"발과 소의 힘으로 벼 껍질을 벗겨요.",legend:EX,key:"방아 디딜방아 연자방아 지렛대 도정 현미 백미 절구 물레방아",
    init:()=>({step:0,tool:1,pv:50,lean:0,rate:30,hours:5,two:0,rad:3,pol:5,town:0}),
    acts:{press:S=>{ S.lean=S.lean?0:1; }},
    goals:[["벼에서 쌀이 되기까지",0],["절구와 디딜방아의 차이",1],["지렛대 길이와 힘",2],["밟는 횟수와 쌀 양",3],["소가 돌리는 연자방아",4],["깎는 정도 고르기",5],["마을에 맞는 방아",6]],
    hud:S=>{ const s=S.step, p=S.pv/100; if(s===0) return [["벼 100","현미 약 80",0],["현미 80","쌀 약 72",1]];
      if(s===1) return [["공이 무게",S.tool?PW+"kg":"3kg",1],["공이를 드는 힘",S.tool?"몸무게":"팔힘",0]];
      if(s===2) return [["필요한 발힘",num1(need(p))+"kg",1],["공이가 오르는 높이",num(lift(p))+"cm",1]];
      if(s===3) return [["한 확을 찧는 시간",num(HITS/S.rate+PREP)+"분",0],["하루 찧는 쌀",num(per(S.rate)*S.hours)+"되",1]];
      if(s===4) return [["힘",`사람 ${(S.two+1)*OX}명 몫`,0],["한 바퀴",num1(2*Math.PI*S.rad/.8)+"초",1]];
      if(s===5) return [["남는 쌀",num1(100-.9*S.pol)+"%",1],["깨진 쌀",num1(2+.07*S.pol*S.pol)+"%",1]];
      return [["어울리는 방아",TOWN[S.town][1],1]]; },
    steps:[
      {n:"껍질",k:"개념",h:"벼에서 쌀이 되기까지",legend:"무게 비율은 어림한 값이에요.",
       b:`<p>벼의 겉껍질이 <b>왕겨</b>예요. 벗기면 <b>현미</b>, 겨층까지 깎으면 하얀 <b>쌀</b>이 돼요. 벼 100이 현미 약 80, 쌀 약 72로 줄어요.</p>`,
       scene:()=>{ const B=chart([100,80,72],{x:-120,sp:130,w:80,d:70,unit:1.5,id:"b",lag:90,tone:i=>["card","sun","white"][i]}); return {B,L:[above(B[0],"벼 100"),above(B[1],"현미 80",{tone:"sun"}),above(B[2],"쌀 72",{tone:"ok"})],W:[{...link(B[0],B[1],{z:30}),arrow:1,flow:go2(1.5)},{...link(B[1],B[2],{z:30}),arrow:1,flow:go2(1.5)}],V:[[200,0,150]]}; }},
      {n:"절구",k:"직접 해보기",h:"손절구와 디딜방아를 견줘요",
       b:`<p>절구는 공이로 곡식을 내리쳐 껍질을 벗겨요. 손으로 드는 공이는 가벼워요. 발로 공이를 들면 어떨까요?</p>`,
       c:S=>ctl(picks("무엇으로 찧을까요?","tool",["손절구","디딜방아"],S.tool))+`<p>${S.tool?`공이가 ${PW}kg이에요. 발로 밟으면 공이가 올라가고, 놓으면 제 무게로 쿵 떨어져요. <b>손은 곡식을 뒤적여요.</b>`:"공이는 3kg쯤이에요. 팔로 들었다 내리쳐서 오래 하면 팔이 아파요."}</p>`,
       r:`방아확은 땅에 묻은 돌 구유예요. 디딜방아는 두 사람이 한 짝이 되는 일이 많았어요.`,
       scene:S=>{ const m=S.tool?[part("farming4Mill","mill",0,0,{pv:.5,lean:0}),man("m",-104,0,{z:beamZ(.5,0,26)})]:[{...CYL,id:"mt",x:-60,y:-40,z:0,w:80,d:80,h:46,tone:"dark"},rod("pe",[-20,30],[-20,150],{width:12,y:-6,t:12,tone:"sun"}),man("m",-180,0)]; return {B:m,L:[above(m[0],S.tool?"공이 12kg":"공이 3kg",{tone:"sun"}),under(m[0],S.tool?"디딜방아":"손절구")],V:[[140,0,150]]}; }},
      {n:"지렛대",k:"직접 해보기",h:"받침점이 힘과 높이를 정해요",legend:"몸통 3m, 공이 12kg, 발이 25cm 내려간다고 보고 계산했어요.",
       b:`<p>디딜방아는 <b>지렛대</b>예요. 받침점을 어디에 두느냐에 따라 발힘과 공이가 오르는 높이가 달라져요.</p>`,
       c:S=>{ const p=S.pv/100; return ctl(range("받침점 위치 (발 끝에서)","pv",S.pv,30,70,5,S.pv+"%","발 쪽에 가깝게","공이 쪽에 가깝게")+act("press",S.lean?"발 떼기":"발로 밟기"))+`<p>발 쪽 팔 ${num1(LEN*p)}m, 공이 쪽 팔 ${num1(LEN*(1-p))}m예요. 공이를 들려면 발에 <b>${num1(need(p))}kg</b>의 힘이 필요하고, 공이는 <b>${num(lift(p))}cm</b> 올라가 ${num(joule(p))}J로 찧어요.</p>`; },
       r:`발 쪽 팔이 길수록 힘은 덜 들지만 공이는 낮게 올라가요. 방아마다 사람에게 맞게 만들었어요.`,
       scene:S=>{ const p=S.pv/100, m=part("farming4Mill","mill",0,0,{pv:p,lean:S.lean}); return {B:[m,man("m",-104,0,{z:beamZ(p,S.lean,26)})],L:[above(m,`받침점 ${S.pv}%`,{tone:"sun"}),under(m,`발힘 ${num1(need(p))}kg · 높이 ${num(lift(p))}cm`)],V:[[200,0,150]]}; }},
      {n:"밟기",k:"직접 해보기",h:"밟는 횟수로 쌀 양을 계산해요",
       b:`<p>한 확에 현미 2되를 넣고 ${HITS}번 찧어요. 확을 갈아 넣는 데 ${PREP}분이 걸린다고 해 봐요. 얼마나 밟을까요?</p>`,
       c:S=>ctl(range("1분에 밟는 횟수","rate",S.rate,20,40,5,S.rate+"번","느긋하게","빠르게")+range("일하는 시간","hours",S.hours,1,8,1,S.hours+"시간","1시간","8시간"))+`<p>한 확에 ${num1(HITS/S.rate+PREP)}분이 걸려요. 한 시간에 쌀 ${num1(per(S.rate))}되, ${S.hours}시간이면 <b>${num(per(S.rate)*S.hours)}되</b>를 얻어요.</p>`,
       r:`한 되는 약 1.8L예요. 한 집 식구가 먹을 쌀을 마련하려고 이웃이 번갈아 방아를 밟았어요.`,
       scene:S=>{ const mill=part("farming4Mill","mill",-190,-20,{pv:.5,lean:S.lean}), B=chart(seq(8,i=>per(S.rate)*(i+1)),{x:30,y:30,sp:40,w:30,d:50,unit:2.6,id:"h",lag:30,tone:i=>i+1===S.hours?"sun":"acc"}); return {B:[mill,...B],L:[under(mill,"디딜방아"),above(B[S.hours-1],`${S.hours}시간 ${num(per(S.rate)*S.hours)}되`,{tone:"sun"})],V:[[200,0,150]]}; }},
      {n:"연자방아",k:"직접 해보기",h:"소가 큰 돌을 끌어요",
       b:`<p><b>연자방아</b>는 소나 말이 큰 돌바퀴를 끌어 곡식을 찧는 방아예요. 소 한 마리 힘을 사람 ${OX}명쯤으로 어림해 봐요.</p>`,
       c:S=>ctl(picks("소는 몇 마리?","two",["한 마리","두 마리"],S.two)+GAP+range("도는 길의 반지름","rad",S.rad,2,5,1,S.rad+"m","좁게","넓게"))+`<p>사람 ${(S.two+1)*OX}명 몫이라 한 시간에 쌀 약 <b>${num((S.two+1)*OX*per(30))}되</b>예요. 한 바퀴 ${num1(2*Math.PI*S.rad)}m를 소가 초당 0.8m로 걸으면 <b>${num1(2*Math.PI*S.rad/.8)}초</b>가 걸려요.</p>`,
       r:`소 힘은 어림이에요. 소도 쉬어야 하니 하루 몇 시간만 일을 시켰어요.`,
       scene:S=>({B:yeonja(S.rad*26,S.two+1),L:[{id:"c",x:0,y:0,z:90,dy:-24,text:"돌바퀴 길 "+num1(2*Math.PI*S.rad)+"m",tone:"sun"}],V:[[0,0,120]]})},
      {n:"깎기",k:"직접 해보기",h:"얼마나 깎을지 정해요",legend:EX,
       b:`<p>현미를 오래 찧어 겨층을 깎을수록 쌀이 하얘져요. 대신 줄어들고 깨지기도 해요. <b>도정</b> 정도를 골라 봐요.</p>`,
       c:S=>{ const y=100-.9*S.pol, br=2+.07*S.pol*S.pol; return ctl(range("깎는 정도 (분도)","pol",S.pol,0,10,1,S.pol===0?"현미":S.pol===10?"10분도":S.pol+"분도","안 깎음","다 깎음"))+`<p>쌀은 현미의 <b>${num1(y)}%</b>가 남고, ${num1(br)}%는 깨져요. ${S.pol<4?"겨층이 많이 남아 거칠지만 영양이 남아 있어요.":S.pol<8?"밥맛이 부드러워지고 있어요.":"하얗고 부드러운 쌀이에요. 그만큼 겨로 많이 나갔어요."}</p>`; },
       r:`겨층은 쌀겨예요. 쌀겨는 버리지 않고 짐승 먹이나 두엄으로 썼어요.`,
       scene:S=>{ const y=100-.9*S.pol, br=2+.07*S.pol*S.pol, B=chart([y,100-y,br],{x:-130,sp:130,w:80,d:70,unit:1.7,id:"g",lag:60,tone:i=>["sun","steel","bad"][i]}); return {B,L:[above(B[0],"남은 쌀 "+num1(y)+"%"),above(B[1],"겨 "+num1(100-y)+"%",{tone:"mute"}),above(B[2],"깨진 쌀 "+num1(br)+"%",{tone:"bad"})],V:[[200,0,190]]}; }},
      {n:"방아 고르기",k:"직접 해보기",h:"마을에 맞는 방아는?",
       b:`<p>방아는 힘을 어디서 얻느냐가 달라요. 마을 모습을 고르면 어울리는 방아를 알려 줄게요.</p>`,
       c:S=>ctl(picks("어떤 마을일까요?","town",TOWN.map(t=>t[0]),S.town))+`<p><b>${TOWN[S.town][1]}</b>가 어울려요. ${TOWN[S.town][2]}</p>`,
       r:`한 마을에 방아가 여러 가지 있기도 했어요. 곡식 양과 일손에 맞춰 골랐어요.`,
       scene:S=>{ const t=S.town, B=t===0?[{id:"w0",x:-230,y:-24,z:0,w:340,d:48,h:5,tone:"acc thin"},{...WHEEL,id:"w1",x:-100,y:-12,z:0,w:90,d:24,h:90,tone:"dark"},{id:"w2",x:20,y:-30,z:0,w:80,d:70,h:46,tone:""},prism("w3",[[10,46],[100,46],[55,86]],{axis:"y",y:-34,t:78,tone:"sun"})]:t===1?yeonja(80,1,"v"):[part("farming4Mill","mill",0,0,{pv:.5,lean:0}),man("m",-104,0,{z:beamZ(.5,0,26)})]; return {B,L:[{id:"nm",x:0,y:0,z:110,dy:-30,text:TOWN[t][1],tone:"sun"}],V:[[0,0,150]]}; }}
    ]};
})();

const GRAINSTORE=(()=>{
  // 쌀 한 가마 80kg는 100L쯤이고, 곡식은 통의 90%만 채운다고 봐요. 한 사람이 한 해에 쌀 한 섬(약 두 가마)을 먹는다고 어림해요.
  const GA=100, FILL=.9, EAT=2, YEAR=12, cap=(w,d,h)=>w*d*h/1e6*1000*FILL/GA;
  const PLACES=[["방 한쪽",2,"집 안이라 쥐와 비를 피해요. 하지만 방이 좁아 많이 못 둬요."],["노적가리",20,"볏단을 둥글게 쌓아 이엉으로 덮어요. 많이 쌓지만 비와 쥐에 약해요."],["뒤주",8,"나무 궤짝에 다리를 달았어요. 한 집 식구가 먹을 쌀을 넣어 둬요."],["곳간",60,"곡식을 쌓는 작은 집이에요. 많이 두고 바람길도 만들 수 있어요."],["독",1,"흙으로 구운 큰 항아리예요. 뚜껑을 덮으면 벌레가 덜 들어요. 조금만 담아요."]];
  const WIN=[["창 없음",0,"창이 없으면 공기가 갇혀요. 곡식의 물기가 빠질 곳이 없어요."],["한쪽 창",35,"바람이 들어왔다 그대로 나가요. 조금 나아지지만 구석은 눅눅해요."],["마주 보는 창",100,"한쪽으로 들어온 바람이 반대쪽으로 빠져요. 공기가 잘 바뀌어요."]];
  const SH=[["키 큰 뒤주",70,60,190],["정육면체 뒤주",93,93,93],["낮고 넓은 뒤주",130,110,56]];
  const HARV=[["평년",1],["흉년",.7],["큰 흉년",.4]], NEEDY=5*EAT;
  const man=(id,x,y,o={})=>part("person",id,x,y,{h:60,...o});
  const hut=(id,cx,cy,o={})=>{ const B=[{id:id+"w",x:cx-60,y:cy-45,z:0,w:120,d:90,h:56,tone:o.tone||""},prism(id+"r",[[cx-70,56],[cx+70,56],[cx,100]],{axis:"y",y:cy-50,t:100,tone:"sun"}),{id:id+"d",x:cx-14,y:cy+45,z:0,w:28,d:4,h:36,tone:"dark"}]; for(const [side,k] of o.wins||[]) B.push(side==="f"?{id:id+"f"+k,x:cx-48+k*50,y:cy+45,z:26,w:22,d:4,h:20,tone:"dark"}:{id:id+"s"+k,x:cx+60,y:cy-24+k*34,z:26,w:4,d:22,h:20,tone:"dark"}); return B; };
  return {id:"grainstore",title:"뒤주와 곳간",sub:"거둔 곡식을 한 해 동안 잘 두려면 어떻게 할까요?",legend:EX,key:"뒤주 곳간 노적가리 가마 섬 환곡 저장 식구",
    init:()=>({step:0,place:2,win:2,w:100,dp:80,hh:100,fam:5,crop:0,stock:2,shape:1}),
    goals:[["곡식 둘 곳 알아보기",0],["뒤주의 생김새",1],["곳간 바람길",2],["한 가마 부피로 칸 계산",3],["식구 수와 한 해 쌀",4],["흉년을 위한 저축",5],["모양 고르기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["들어가는 양",num(PLACES[S.place][1])+"가마쯤",1]]; if(s===1) return [["다리","쥐와 습기를 피해요",1]]; if(s===2) return [["공기 바뀌는 정도",WIN[S.win][1]+"%",1]];
      if(s===3) return [["부피",num1(S.w*S.dp*S.hh/1e6)+"㎥",0],["들어가는 쌀",num1(cap(S.w,S.dp,S.hh))+"가마",1]];
      if(s===4){ const n=S.fam*EAT; return [["한 해 먹을 쌀",n+"가마",1],["뒤주(7가마)",Math.ceil(n/cap(100,80,100))+"개",1]]; }
      if(s===5){ const a=12*HARV[S.crop][1]+S.stock, m=a/NEEDY*YEAR; return [["먹을 수 있는 달",m>=YEAR?"12달 이상":num1(m)+"달",1]]; }
      const [,w,d,h]=SH[S.shape]; return [["겉넓이",num1(2*(w*d+w*h+d*h)/1e4)+"㎡",1],["곡식 높이",h+"cm",0]]; },
    steps:[
      {n:"둘 곳",k:"직접 해보기",h:"거둔 곡식을 어디에 둘까요?",
       b:`<p>곡식은 한 해 내내 먹을 양식이에요. 두는 곳마다 좋은 점과 걱정거리가 달라요. 하나씩 눌러 봐요.</p>`,
       c:S=>ctl(picks("두는 곳","place",PLACES.map(p=>p[0]),S.place))+`<p>${PLACES[S.place][2]} 대략 <b>${num(PLACES[S.place][1])}가마</b>쯤 들어가요.</p>`,
       r:`가마는 쌀 80kg짜리 자루를 세는 말이에요. 들어가는 양은 어림이에요.`,
       scene:S=>{ const k=S.place, m=man("m",-190,50), B=k===0?[part("pad","t",20,0,{w:150,d:120,h:8,m:"card"}),part("pack","t1",-10,0,{w:50,d:40,h:50,text:"쌀",fs:18}),part("pack","t2",60,10,{w:50,d:40,h:50,text:"쌀",fs:18})]:k===1?[part("farming4Sheaf","t",-10,-30,{w:60,d:60,h:90}),part("farming4Sheaf","t1",50,-30,{w:60,d:60,h:90}),part("farming4Sheaf","t2",20,30,{w:60,d:60,h:90}),part("farming4Sheaf","t3",20,0,{w:60,d:60,h:90,z:70})]:k===2?[part("farming4Granary","t",20,0,{})]:k===3?hut("t",20,0):[{...CYL,id:"t",x:-15,y:-35,z:0,w:70,d:70,h:84,tone:""},{...CYL,id:"t1",x:-5,y:-25,z:84,w:50,d:50,h:12,tone:"dark"}]; return {B:[m,...B],L:[under(m,"농부"),above(B[0],PLACES[k][0],{tone:"sun"})],V:[[160,0,120]]}; }},
      {n:"뒤주",k:"개념",h:"뒤주는 다리 달린 나무 궤짝이에요",
       b:`<p><b>뒤주</b>는 나무판을 짜 맞춘 큰 궤짝이에요. 땅에서 띄우려고 다리를 달고, 위에 뚜껑을 덮어요.</p><p>쌀은 위로 넣고 아래쪽 작은 문으로 퍼내요. 먼저 넣은 쌀이 먼저 나와요.</p>`,
       scene:()=>{ const g=part("farming4Granary","g",0,0,{w:140,d:116,h:150,lg:18}); return {B:[g],L:[above(g,"뚜껑",{tone:"sun"}),{id:"l1",x:70,y:0,z:80,dy:0,text:"몸통",tone:"mute"},{id:"l2",x:-70,y:60,z:6,dy:12,text:"다리",tone:"mute"},{id:"l3",x:0,y:116,z:26,dy:20,text:"아랫문",tone:"mute"}],V:[[0,0,170]]}; }},
      {n:"바람길",k:"직접 해보기",h:"곳간 창은 마주 보게 내요",
       b:`<p>곳간에는 곡식이 내는 습기가 차요. 창을 내서 <b>바람길</b>을 만들면 습기가 빠져나가요.</p>`,
       c:S=>ctl(picks("창 내기","win",WIN.map(w=>w[0]),S.win))+`<p>${WIN[S.win][2]} 공기가 바뀌는 정도는 <b>${WIN[S.win][1]}%</b>예요.</p>`,
       r:`창에는 쥐가 못 들어오게 촘촘한 살을 대요. 창을 열 때는 비가 들이치지 않게 해요.`,
       scene:S=>{ const w=S.win, B=hut("h",0,0,{wins:w===0?[]:w===1?[["s",0]]:[["s",0],["f",1]]}), fl=w===2?go2(1.4,"green",3):w===1?go2(3.5,"green",1):null; return {B,L:[above(B[0],WIN[w][0],{tone:w===2?"ok":w?"sun":"bad"})],W:[{p:[[-170,-15,26],[-70,-15,26],[130,-15,26],[210,-15,26]],tone:w?"road":"cut",arrow:1,flow:fl}],V:[[0,0,120],[210,0,0]]}; }},
      {n:"칸 계산",k:"직접 해보기",h:"뒤주 하나에 몇 가마 들어갈까요?",
       b:`<p>쌀 한 가마는 100L쯤, 통은 90%만 채워요.</p>`,
       c:S=>ctl(range("가로","w",S.w,60,140,10,S.w+"cm","좁게","넓게")+range("세로","dp",S.dp,50,120,10,S.dp+"cm","좁게","넓게")+range("높이","hh",S.hh,60,140,10,S.hh+"cm","낮게","높게"))+`<p>${num(S.w*S.dp*S.hh/1e3)}L의 90%면 <b>${num1(cap(S.w,S.dp,S.hh))}가마</b>예요.</p>`,
       scene:S=>{ const k=.75, g=part("farming4Granary","g",-120,0,{w:S.w*k,d:S.dp*k,h:S.hh*k,lg:12}), n=Math.min(12,Math.round(cap(S.w,S.dp,S.hh))), B=seq(n,i=>part("pack","k"+i,60+(i%4)*52,-52+Math.floor(i/4)*52,{w:42,d:38,h:30,delay:i*40})); return {B:[g,...B],L:[above(g,num1(cap(S.w,S.dp,S.hh))+"가마",{tone:"sun"}),under(g,"뒤주")],V:[[230,0,0]]}; }},
      {n:"식구 수",k:"직접 해보기",h:"식구가 많으면 뒤주도 많아져요",
       b:`<p>한 사람이 한 해에 쌀 한 섬, 곧 두 가마쯤 먹는다고 해 봐요. 식구 수에 따라 뒤주가 몇 개 필요할까요?</p>`,
       c:S=>{ const n=S.fam*EAT, one=cap(100,80,100); return ctl(range("식구 수","fam",S.fam,2,10,1,S.fam+"명","2명","10명"))+`<p>${S.fam} × ${EAT}가마 = <b>${n}가마</b>예요. 뒤주 하나가 ${num1(one)}가마니까 <b>${Math.ceil(n/one)}개</b>가 있어야 해요.</p>`; },
       r:`한 섬은 열 말이에요. 나이와 일하는 양에 따라 먹는 양은 달랐어요. 여기서는 어림으로 계산했어요.`,
       scene:S=>{ const n=Math.ceil(S.fam*EAT/cap(100,80,100)), c=part("crowd","c",-210,0,{w:130,d:110,n:S.fam}), g=seq(n,i=>part("farming4Granary","g"+i,-20+i*130,0,{})); return {B:[c,...g],L:[under(c,S.fam+"식구"),above(g[0],`뒤주 ${n}개`,{tone:"sun"})],V:[[g.at(-1).x+100,0,0]]}; }},
      {n:"흉년",k:"직접 해보기",h:"흉년을 위해 얼마나 모아 둘까요?",
       b:`<p>다섯 식구는 한 해에 ${NEEDY}가마를 먹어요. 평년엔 12가마를 거둬요. 흉년에 모아 둔 곡식은 얼마나 버틸까요?</p>`,
       c:S=>{ const h=12*HARV[S.crop][1], a=h+S.stock, m=a/NEEDY*YEAR; return ctl(picks("올해 농사","crop",HARV.map(x=>x[0]+" "+Math.round(x[1]*100)+"%"),S.crop)+GAP+range("모아 둔 쌀","stock",S.stock,0,10,1,S.stock+"가마","없음","10가마"))+`<p>합이 ${num1(a)}가마예요. ${m>=YEAR?"한 해를 먹고도 남아요.":`<b>${num1(m)}달</b> 뒤에 바닥나요.`}</p>`; },
       r:`나라는 봄에 곡식을 빌려주고 가을에 받았어요. 이것이 환곡이에요.`,
       scene:S=>{ const h=12*HARV[S.crop][1], B=chart([h,S.stock,NEEDY],{x:-150,sp:150,w:80,d:70,unit:14,id:"s",lag:70,tone:i=>["green","sun","navy"][i]}); return {B,L:[above(B[0],"거둔 "+num1(h)+"가마",{tone:"ok"}),above(B[1],"저축 "+S.stock+"가마",{tone:"sun"}),above(B[2],"필요 "+NEEDY+"가마")],V:[[200,0,200]]}; }},
      {n:"모양",k:"직접 해보기",h:"같은 부피, 다른 모양",
       b:`<p>부피가 약 0.8㎥로 같은 뒤주 셋이 있어요. 모양이 다르면 겉넓이와 곡식 높이가 달라요. 하나씩 골라 봐요.</p>`,
       c:S=>{ const [n,w,d,h]=SH[S.shape], sf=2*(w*d+w*h+d*h)/1e4; return ctl(picks("뒤주 모양","shape",SH.map(x=>x[0]),S.shape))+`<p>${w}×${d}×${h}cm, 겉넓이 <b>${num1(sf)}㎡</b>예요. ${S.shape===0?"겉이 넓어 습기를 받기 쉽고 아래 쌀이 눌려요. 꺼내기도 어려워요.":S.shape===1?"겉넓이가 가장 작아요. 균형이 좋아요.":"꺼내기는 쉬워요. 하지만 겉이 넓고 자리를 많이 차지해요."}</p>`; },
       r:`부피가 같으면 정육면체가 겉넓이가 가장 작아요. 다만 놓을 자리와 쓰는 방법에 따라 골라요.`,
       scene:S=>{ const [n,w,d,h]=SH[S.shape], g=part("farming4Granary","g",0,0,{w:w*.6,d:d*.6,h:h*.6+26,lg:14}); return {B:[g],L:[above(g,n,{tone:"sun"}),under(g,`높이 ${h}cm`)],V:[[0,0,150]]}; }}
    ]};
})();

const PESTDAMP=(()=>{
  // 곳간 안 습도(%)가 곡식의 물기를 정해요. 습도 70%에서 곡식 물기 14%쯤이라고 어림하고, 15%를 넘으면 곰팡이를 걱정해요.
  const LINE=15, moist=rh=>Math.max(10,Math.min(24,14+(rh-70)*.3)), rhRain=d=>60+32*(1-Math.exp(-d/8));
  const STORE=576, MOUSE=.03, BUG=.01, shelf=m=>14*Math.pow(.5,(m-14)/1.5), bad=(t,s)=>1/(1+Math.exp(-(t-s)/(s*.2+.3)));
  const METH=[["고양이","쥐","고양이가 쥐를 잡아요. 곳간 곁에서 기르면 쥐가 겁먹고 덜 와요."],["쥐막이 판","쥐","뒤주 다리를 매끈한 판으로 둘러 쥐가 타고 오르지 못하게 해요."],["재","벌레","나무를 태운 재를 곡식 둘레에 뿌리거나 섞어요. 벌레가 덜 꼬인다고 해요."],["말린 고추","벌레","독 속에 말린 고추를 넣어 둬요. 벌레가 덜 꼬인다고 전해 와요."]];
  const FL=["바닥에 그대로","바닥에서 띄움"], VE=["환기 없음","환기구 있음"], FLK=[1,.3], VEK=[1,.45], rh5=(f,v)=>68+22*FLK[f]*VEK[v];
  const SITE=[["부엌 옆",["번지기 쉬워요","보통이에요","가까워요"]],["떨어진 높은 곳",["덜 번져요","마른 곳이에요","조금 멀어요"]],["개울 옆 낮은 곳",["덜 번져요","물기가 올라와요","가까워요"]]];
  const mouse=(id,x,y,o={})=>({id,x,y,z:0,w:16,d:9,h:9,tone:"dark",...o}), bug=(id,x,y)=>({id,x,y,z:0,w:7,d:7,h:6,tone:"bad"});
  const hut=(id,cx,cy,o={})=>[{id:id+"w",x:cx-50,y:cy-38,z:0,w:100,d:76,h:48,tone:o.tone||""},prism(id+"r",[[cx-58,48],[cx+58,48],[cx,84]],{axis:"y",y:cy-42,t:84,tone:"sun"}),{id:id+"d",x:cx-12,y:cy+38,z:0,w:24,d:4,h:30,tone:"dark"}];
  const cat=(id,x,y)=>[{id:id+"b",x:x-17,y:y-8,z:0,w:34,d:16,h:16,tone:"sun"},{id:id+"h",x:x+17,y:y-7,z:6,w:14,d:14,h:14,tone:"sun thin"},{id:id+"t",x:x-34,y:y-2,z:10,w:18,d:4,h:4,tone:"sun thin"}];
  return {id:"pestdamp",title:"쥐와 습기",sub:"곡식이 상하는 까닭을 알고 막는 법을 찾아봐요.",legend:EX,key:"습기 쥐 벌레 곰팡이 환기 바닥 띄우기 쥐막이 곳간 불",
    init:()=>({step:0,rain:12,mice:3,months:6,meth:0,fl:0,ve:0,site:1,m0:15}),
    goals:[["곡식이 상하는 까닭",0],["습기가 차오르는 모습",1],["쥐와 벌레가 먹는 양",2],["옛 사람들의 방법",3],["바닥 띄우기와 환기",4],["곳간을 지을 자리",5],["말린 정도와 보관 기간",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["곡식의 적","물기, 쥐, 벌레, 불",1]];
      if(s===1) return [["곳간 습도",num(rhRain(S.rain))+"%",0],["곡식 물기",num1(moist(rhRain(S.rain)))+"%",1]];
      if(s===2){ const m=S.mice*MOUSE*30*S.months, b=STORE*(1-Math.pow(1-BUG,S.months)); return [["쥐가 먹은 양",num1(m)+"kg",1],["벌레가 먹은 양",num1(b)+"kg",1]]; }
      if(s===3) return [["막는 대상",METH[S.meth][1],1]];
      if(s===4){ const r=rh5(S.fl,S.ve); return [["곳간 습도",num(r)+"%",0],["곡식 물기",num1(moist(r))+"%",1]]; }
      if(s===5) return [["불 걱정",SITE[S.site][1][0],0],["습기 걱정",SITE[S.site][1][1],1]];
      const sh=shelf(S.m0); return [["안전하게 둘 수 있는 기간",sh>=12?"12달 넘게":num1(sh)+"달",1]]; },
    steps:[
      {n:"까닭",k:"개념",h:"곡식은 이렇게 상해요",
       b:`<p>곳간에서 곡식이 상하는 까닭은 크게 넷이에요. 비와 습기로 생기는 <b>곰팡이</b>, <b>쥐</b>, <b>벌레</b>, 그리고 <b>불</b>이에요.</p><p>이 레슨에서는 막는 법을 하나씩 배워요.</p>`,
       scene:()=>{ const h=hut("h",0,0); return {B:[...h,mouse("m1",-80,56),mouse("m2",-60,64),bug("b1",96,60),bug("b2",108,52),bug("b3",100,70)],L:[above(h[0],"곡식 곳간",{tone:"sun"}),{id:"a",x:0,y:0,z:130,dy:-30,text:"습기",tone:"bad"},{id:"b",x:-80,y:40,z:0,dy:20,text:"쥐",tone:"bad"},{id:"c",x:100,y:40,z:0,dy:20,text:"벌레",tone:"bad"},{id:"d",x:0,y:90,z:0,dy:20,text:"불",tone:"bad"}],V:[[0,0,150],[0,100,0]]}; }},
      {n:"습기",k:"직접 해보기",h:"비 오는 날이 길어지면?",legend:"어림 공식으로 계산한 값이에요.",
       b:`<p>곳간 안 <b>습도</b>가 높아지면 곡식이 물기를 빨아들여요. 곰팡이는 물기가 ${LINE}%를 넘으면 잘 자라요. 장마가 며칠 이어지는지 바꿔 봐요.</p>`,
       c:S=>{ const r=rhRain(S.rain), m=moist(r); return ctl(range("비 오는 날 수","rain",S.rain,0,30,1,S.rain+"일","0일","30일"))+`<p>습도 ${num(r)}%, 곡식 물기 <b>${num1(m)}%</b>예요. ${m>LINE+3?"곰팡이가 피기 쉬운 물기예요.":m>LINE?"물기가 선을 넘었어요. 서둘러 말려야 해요.":"아직 안전해요."}</p>`; },
       r:`옛 사람들은 장마 전에 곡식을 한 번 더 햇볕에 말려 곳간에 넣었어요.`,
       scene:S=>{ const B=chart(seq(11,i=>moist(rhRain(i*3))-8),{x:-150,sp:34,w:26,d:50,unit:11,id:"r",lag:20,tone:i=>i===Math.min(10,Math.floor(S.rain/3))?"sun":moist(rhRain(i*3))>LINE?"bad":"green"}); return {B,L:[above(B[Math.min(10,Math.floor(S.rain/3))],`${num1(moist(rhRain(S.rain)))}%`,{tone:"sun"}),{id:"ln",x:-215,y:0,z:(LINE-8)*11,dy:-6,text:`${LINE}%`,tone:"bad"}],W:[{p:[[-190,0,(LINE-8)*11],[190,0,(LINE-8)*11]],tone:"bad"}],V:[[190,0,160]]}; }},
      {n:"쥐와 벌레",k:"직접 해보기",h:"조금씩 먹어도 쌓이면 커요",legend:"쥐 한 마리가 하루 30g, 벌레는 한 달 1%라고 어림했어요.",
       b:`<p>뒤주 7가마(${STORE}kg)에 쥐와 벌레가 들었어요. 쥐 수와 보관한 달 수를 바꿔 봐요.</p>`,
       c:S=>{ const m=S.mice*MOUSE*30*S.months, b=STORE*(1-Math.pow(1-BUG,S.months)); return ctl(range("쥐","mice",S.mice,0,10,1,S.mice+"마리","없음","열 마리")+range("보관한 달","months",S.months,1,12,1,S.months+"달","1달","12달"))+`<p>쥐 ${num1(m)}kg와 벌레 ${num1(b)}kg, 모두 <b>${num1(m+b)}kg</b>예요. ${num1((m+b)/80)}가마쯤이에요. 오염된 곡식까지 버리면 더 커요.</p>`; },
       r:`쥐는 먹는 양보다 오줌과 똥으로 더럽히는 양이 더 많았어요.`,
       scene:S=>{ const m=S.mice*MOUSE*30*S.months, b=STORE*(1-Math.pow(1-BUG,S.months)), g=part("farming4Granary","g",-130,0,{lg:20}), mc=seq(S.mice,i=>mouse("mm"+i,-190+(i%5)*26,-60+Math.floor(i/5)*130)), B=chart([m,b],{x:90,sp:150,w:56,d:56,unit:1.6,id:"l",lag:60,tone:i=>["bad","violet"][i]}); return {B:[g,...mc,...B],L:[above(g,"뒤주 7가마"),above(B[0],"쥐 "+num1(m)+"kg",{tone:"bad"}),under(B[1],"벌레 "+num1(b)+"kg",{tone:"mute"})],V:[[220,0,140]]}; }},
      {n:"옛 방법",k:"직접 해보기",h:"고양이, 쥐막이, 재, 고추",
       b:`<p>옛 사람들은 이웃에서 쓰는 방법을 이것저것 모아 썼어요. 하나씩 눌러 무엇을 막는지 봐요.</p>`,
       c:S=>ctl(picks("방법","meth",METH.map(m=>m[0]),S.meth))+`<p>${METH[S.meth][2]} 막는 대상은 <b>${METH[S.meth][1]}</b>예요.</p>`,
       r:`전해 오는 방법이라 효과는 곡식과 때에 따라 달랐어요. 바닥 띄우기와 환기가 가장 믿을 만했어요.`,
       scene:S=>{ const k=S.meth, g=part("farming4Granary","g",0,0,{lg:k===1?26:14,rg:k===1}); const B=k===0?[g,...cat("c",-120,40),mouse("m",-190,50)]:k===1?[g,mouse("m",-100,70)]:k===2?[part("pad","ash",0,0,{w:150,d:130,h:3,m:"steel"}),{...g,z:3},bug("b1",-100,80),bug("b2",-90,95)]:[{...CYL,id:"j",x:-34,y:-34,z:0,w:68,d:68,h:80,tone:""},{...CYL,id:"j1",x:-26,y:-26,z:80,w:52,d:52,h:8,tone:"dark"},...[0,1,2].map(i=>({id:"p"+i,x:-18+i*14,y:-6,z:88,w:10,d:24,h:7,tone:"bad"})),bug("b1",80,40),bug("b2",92,50)]; return {B,L:[above(B[0],METH[k][0],{tone:"sun"})],W:k<2?[{p:[[-150,50,2],[-90,60,2]],tone:"cut"}]:[],V:[[0,0,140],[-190,0,0]]}; }},
      {n:"띄우기",k:"직접 해보기",h:"바닥 띄우기와 환기를 함께",legend:"어림 공식으로 계산한 값이에요.",
       b:`<p>땅에서 올라오는 습기는 바닥을 띄워서, 안에 찬 습기는 바람구멍으로 빼요. 둘을 골라 곡식 물기를 보세요.</p>`,
       c:S=>{ const r=rh5(S.fl,S.ve), m=moist(r); return ctl(picks("바닥","fl",FL,S.fl)+GAP+picks("환기","ve",VE,S.ve))+`<p>습도 ${num(r)}%, 곡식 물기 <b>${num1(m)}%</b>예요. ${m<=LINE?"선 아래라서 안심이에요. 둘이 함께일 때만 여기까지 내려가요.":"물기가 높아요. 하나만으로는 모자라요."}</p>`; },
       r:`전통 뒤주와 곳간은 이 두 가지를 모두 갖췄어요. 다리로 띄우고 바람구멍을 뚫었어요.`,
       scene:S=>{ const r=rh5(S.fl,S.ve), g=part("farming4Granary","g",-170,0,{w:120,d:100,h:140,lg:S.fl?26:0,vt:S.ve?2:0,wet:Math.max(0,Math.min(1,(moist(r)-14)/6))}), v=[[0,0],[1,0],[0,1],[1,1]].map(([f,v])=>moist(rh5(f,v))), B=chart(v.map(m=>m-8),{x:10,sp:90,w:62,d:62,unit:13,id:"c",lag:50,tone:i=>v[i]<=LINE?"green":"bad"}); return {B:[g,...B],L:[above(g,S.fl&&S.ve?"안심":"눅눅해요",{tone:S.fl&&S.ve?"ok":"bad"}),...B.map((b,i)=>under(b,["그대로","띄움","환기","둘 다"][i],{tone:[S.fl,S.ve]+""===["0,0","1,0","0,1","1,1"][i]?"sun":"mute"}))],W:[{p:[[-10,-90,(LINE-8)*13],[280,-90,(LINE-8)*13]],tone:"bad"}],V:[[300,0,150]]}; }},
      {n:"자리",k:"직접 해보기",h:"곳간은 어디에 지을까요?",
       b:`<p>곳간에 불이 나면 한 해 양식이 사라져요. 어디에 지을까요?</p>`,
       c:S=>ctl(picks("곳간 자리","site",SITE.map(s=>s[0]),S.site))+`${table(["걱정","이 자리는"],[["불이 번질까",SITE[S.site][1][0]],["습기가 올라올까",SITE[S.site][1][1]],["다니기 편할까",SITE[S.site][1][2]]])}<p>${S.site===1?"불과 습기가 모두 덜해요.":S.site===0?"부엌 불씨가 옮겨붙을 수 있어요.":"땅에서 물기가 올라와요."}</p>`,
       scene:S=>{ const P=[[-60,-70],[160,-90],[20,130]][S.site], h=hut("h",P[0],P[1]), home=[{id:"ho",x:-250,y:-110,z:0,w:100,d:70,h:44,tone:""},prism("hr",[[-258,44],[-142,44],[-200,80]],{axis:"y",y:-114,t:78,tone:"bad"})]; return {B:[...home,{id:"st",x:-300,y:130,z:0,w:600,d:50,h:3,tone:"acc thin"},...h],L:[under(home[0],"집, 부엌"),above(h[0],SITE[S.site][0],{tone:S.site===1?"ok":"sun"}),{id:"s",x:230,y:155,z:0,dy:0,text:"개울",tone:"mute"}],V:[[-280,0,0],[250,0,0]]}; }},
      {n:"모의실험",k:"직접 해보기",h:"처음에 덜 말리면 몇 달 버틸까요?",legend:"어림 공식으로 계산한 값이에요.",
       b:`<p>곡식이 처음에 얼마나 말랐는지가 보관 기간을 정해요. 물기 1%만 높아져도 버티는 달이 크게 줄어요.</p>`,
       c:S=>{ const sh=shelf(S.m0); return ctl(range("처음 곡식 물기","m0",S.m0,12,20,1,S.m0+"%","잘 말림","덜 말림"))+`<p>물기 ${S.m0}%인 곡식은 <b>${sh>=12?"한 해 넘게":num1(sh)+"달"}</b> 안전해요. ${S.m0>=18?"서둘러 먹거나 더 말려야 해요.":S.m0>=16?"여름을 나기 어려워요.":"곳간에 한 해쯤 둘 만해요."}</p>`; },
       r:`물기 14%쯤이면 장마를 넘겨도 잘 버텨요. 그래서 가을볕에 충분히 말려 거뒀어요.`,
       scene:S=>{ const sh=shelf(S.m0), B=chart(seq(12,i=>Math.max(.04,bad(i+1,sh))*8+.4),{x:-175,sp:32,w:24,d:50,unit:18,id:"b",lag:25,tone:i=>bad(i+1,sh)>.5?"bad":bad(i+1,sh)>.15?"sun":"green"}); return {B,L:[above(B[0],"1달"),above(B[11],"12달"),{id:"nm",x:0,y:0,z:150,dy:-20,text:sh>=12?"한 해 넘게 안전":`안전한 기간 ${num1(sh)}달`,tone:sh>=6?"ok":"bad"}],V:[[190,0,170]]}; }}
    ]};
})();

const THREEFIELD=(()=>{
  const CR=[["겨울곡식","가을에 뿌려 이듬해 여름에 거둬요. 밀과 호밀이 있어요.","sun"],["봄곡식","봄에 뿌려 그해 가을에 거둬요. 보리, 귀리, 콩이 있어요.","green"],["쉬는 땅","한 해 묵혀 풀이 자라게 하고 가축을 풀어요.","card"]];
  const REST=["쉬지 않기","3년에 한 번 쉬기","2년에 한 번 쉬기"], SYS=[["이포제","땅의 반을 한 해씩 쉬어요",1/2],["삼포제","땅의 3분의 1을 한 해씩 쉬어요",2/3]];
  const UNIT=60, SPEED=[["소",4],["말",6]], YIELD=5;
  const SCEN=[["내 땅만 다르게 심기","나만 다른 곡식을 심으면 가축이 풀린 날 내 곡식만 밟혀요. 그래서 마을이 한꺼번에 같은 일을 했어요."],["쉬는 밭에 가축 풀기","마을 가축이 함께 풀을 먹어요. 똥이 거름이 되어 쉬는 땅이 힘을 얻어요."],["거둔 뒤 그루터기 밭","거둔 뒤에는 남은 그루터기를 가축이 먹어요. 흘린 이삭은 가난한 이웃이 주웠어요."]];
  const fert=(mode,n)=>{ let f=100; const out=[]; for(let i=0;i<n;i++){ const rest=mode===1?i%3===2:mode===2?i%2===1:false; f=rest?Math.min(100,f+36):Math.max(0,f-18); out.push([f,rest]); } return out; };
  const harvests=y=>[y,Math.ceil(y/2),y-Math.floor(y/3)];
  const sheep=(id,x,y)=>[{id,x:x-11,y:y-6,z:6,w:22,d:12,h:12,tone:""},{id:id+"h",x:x+9,y:y-4,z:10,w:8,d:8,h:8,tone:"dark thin"}];
  const beast=(id,x,y,k)=>[{id:id+"b",x:x-12,y:y-9,z:k?20:14,w:30,d:18,h:k?18:16,tone:k?"dark":"sun"},{id:id+"h",x:x+16,y:y-7,z:k?30:22,w:12,d:14,h:14,tone:k?"dark thin":"sun thin"},...[[-10,-8],[8,-8],[-10,6],[8,6]].map(([a,b],i)=>({id:id+"l"+i,x:x+a,y:y+b,z:0,w:5,d:5,h:k?20:14,tone:"dark thin"}))];
  const props=(c,id,cx,cy)=>c===0?seq(3,i=>part("farming4Sheaf",id+i,cx-40+i*40,cy+(i%2)*14-6,{w:34,d:34,h:52,z:10})):c===1?seq(4,i=>({id:id+i,x:cx-48+i*26,y:cy-8,z:10,w:9,d:9,h:16+i%2*5,tone:"acc"})):sheep(id+"s",cx,cy);
  const field=(id,cx,cy,c,o={})=>[part("pad",id,cx,cy,{w:150,d:120,h:10,m:CR[c][2],...o}),...props(c,id+"p",cx,cy)];
  const house=(id,cx,cy)=>[{id,x:cx-30,y:cy-22,z:0,w:60,d:44,h:30,tone:""},prism(id+"r",[[cx-36,30],[cx+36,30],[cx,56]],{axis:"y",y:cy-26,t:52,tone:"sun"})];
  const cur=(S,i)=>(([S.a,S.b,S.c][i])+S.yr)%3;
  const ok=S=>new Set([S.a,S.b,S.c]).size===3;
  const padAt=(id,cx,cy)=>part("pad",id,cx,cy,{w:150,d:120,h:10});
  const pr=(l,k,o,c)=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px"><b style="min-width:34px;font-size:13.5px">${l}</b><div class="picks" style="gap:4px">${o.map((t,i)=>`<button type="button" style="padding:3px 8px;font-size:13px" data-set="${k}" data-val="${i}" aria-pressed="${i===c}">${t}</button>`).join("")}</div></div>`;
  return {id:"threefield",title:"삼포제",sub:"땅을 셋으로 나눠 한 해씩 쉬게 한 유럽의 옛 농사를 만나요.",legend:EX,key:"삼포제 이포제 휴경 중세 유럽 말 마구 귀리 공동 방목 돌려짓기",
    init:()=>({step:0,a:0,b:1,c:2,yr:0,rest:1,sys:1,land:90,anim:0,cnt:2,pick:2,yrs:9,rule:1}),
    enter:S=>{ S.yr=0; },
    acts:{next:S=>{ S.yr++; }},
    goals:[["옛 유럽의 농촌",0],["땅을 셋으로 나누기",1],["한 해 쉬는 까닭",2],["이포제와 삼포제 비교",3],["말과 쟁기가 바꾼 일",4],["몇 해에 몇 번 거둘까",5],["마을이 함께 쓴 땅",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["밭","셋으로 나눠요",0],["쉬는 밭","해마다 하나",1]];
      if(s===1) return [["지난 해",S.yr+"해째",0],["쉬는 밭",ok(S)?"꼭 하나":"셋이 안 맞아요",1]];
      if(s===2){ const f=fert(S.rest,12); return [["12년째 땅심",num(f[11][0])+"점",1],["거둔 해",f.filter(x=>!x[1]).length+"번",0]]; }
      if(s===3){ const p=S.land*SYS[S.sys][2]; return [["심은 땅",num(p),0],["거둔 곡식",num(p*YIELD)+"자루",1]]; }
      if(s===4) return [["하루에 가는 땅",SPEED[S.anim][1]*S.cnt+"칸",0],["60칸 가는 날",num1(UNIT/(SPEED[S.anim][1]*S.cnt))+"일",1]];
      if(s===5){ const h=harvests(S.yrs); return [["이포제",h[1]+"번",0],["삼포제",h[2]+"번",1]]; }
      return [["규칙",SCEN[S.rule][0],1]]; },
    steps:[
      {n:"풍경",k:"개념",h:"마을 둘레의 큰 밭 셋",
       b:`<p>중세 유럽의 많은 마을은 집을 한곳에 모으고 둘레의 땅을 큰 밭 <b>셋</b>으로 나눴어요. 이 방식이 <b>삼포제</b>예요.</p><p>해마다 밭 하나는 쉬어요. 어느 밭이 쉬는지는 해마다 돌아가요.</p>`,
       scene:()=>{ const B=[...field("fa",-190,-70,0),...field("fb",0,-70,1),...field("fc",190,-70,2),...house("h0",-60,110),...house("h1",20,120),...house("h2",100,110)]; return {B,L:[under(padAt("fa",-190,-70),"A밭"),under(padAt("fb",0,-70),"B밭"),under(padAt("fc",190,-70),"C밭"),{id:"v",x:20,y:150,z:0,dy:24,text:"마을 집들",tone:"mute"}],V:[[0,170,0]]}; }},
      {n:"칸 채우기",k:"직접 해보기",h:"세 밭에 올해 심을 것을 정해요",
       b:`<p>세 밭에 <b>겨울곡식, 봄곡식, 쉬는 땅</b>을 하나씩 정해요.</p>`,
       c:S=>ctl(["a","b","c"].map((k,i)=>pr("ABC"[i]+"밭",k,CR.map(x=>x[0]),S[k])).join("")+act("next","다음 해로"))+`<p>${ok(S)?`좋아요. ${S.yr+1}해째예요.`:"셋이 하나씩 달라야 해요."}</p>`,
       scene:S=>{ const [x,y,z]=[0,1,2].map(i=>cur(S,i)), B=[...field("fa",-190,-70,x),...field("fb",0,-70,y),...field("fc",190,-70,z)], t=ok(S)?"mute":"bad"; return {B,L:[above(padAt("fa",-190,-70),"A "+CR[x][0],{tone:t}),above(padAt("fb",0,-70),"B "+CR[y][0],{tone:t}),above(padAt("fc",190,-70),"C "+CR[z][0],{tone:t}),{id:"yr",x:0,y:100,z:0,dy:20,text:`${S.yr+1}해째`,tone:"sun"}],V:[[0,130,0]]}; }},
      {n:"쉬는 땅",k:"직접 해보기",h:"왜 땅을 쉬게 할까요?",legend:"땅심 점수는 설명을 위한 예시예요.",
       b:`<p>곡식을 심은 해에는 땅심이 18점 줄고, 쉬는 해에는 36점 늘어난다고 해 봐요. 처음 땅심은 100점이에요.</p>`,
       c:S=>{ const f=fert(S.rest,12); return ctl(picks("얼마나 쉴까요?","rest",REST,S.rest))+`<p>12년 뒤 땅심은 <b>${num(f[11][0])}점</b>이에요(남색은 쉰 해). ${S.rest===0?"쉬지 않으면 몇 해 만에 바닥나요.":S.rest===1?"한 해를 쉬면 줄어든 만큼 되찾아서 늘 같은 자리를 지켜요.":"자주 쉬어서 땅심은 가득해요. 그 대신 거두는 해가 적어요."}</p>`; },
       scene:S=>{ const f=fert(S.rest,12), B=chart(f.map(x=>Math.max(2,x[0])),{x:-170,sp:31,w:24,d:50,unit:1.6,id:"f",lag:20,tone:i=>f[i][1]?"navy":f[i][0]<30?"bad":"green"}); return {B,L:[above(B[11],num(f[11][0])+"점",{tone:f[11][0]<30?"bad":"sun"}),above(B[0],"1년째")],V:[[200,0,170]]}; }},
      {n:"수확 견주기",k:"직접 해보기",h:"반을 쉬면 얼마나 손해일까요?",legend:"한 칸에서 곡식 5자루를 거둔다고 가정해 계산했어요.",
       b:`<p><b>이포제</b>는 땅의 반을, 삼포제는 3분의 1을 쉬게 해요. 마을 땅 크기를 바꾸며 거두는 양을 비교해 봐요.</p>`,
       c:S=>{ const a=S.land/2, b=S.land*2/3; return ctl(picks("농사 방식","sys",SYS.map(x=>x[0]),S.sys)+GAP+range("마을 땅","land",S.land,30,120,10,S.land+"칸","30칸","120칸"))+`<p>이포제는 ${num(a)}칸에 심어 ${num(a*YIELD)}자루, 삼포제는 ${num(b)}칸에 심어 <b>${num(b*YIELD)}자루</b>예요. 삼포제가 ${num((b-a)/a*100)}% 더 거둬요.</p>`; },
       r:`쉬는 땅이 줄어서 곡식이 늘어요. 실제 수확은 땅과 날씨에 따라 달랐어요.`,
       scene:S=>{ const a=S.land/2*YIELD, b=S.land*2/3*YIELD, B=chart([a,b],{x:-70,sp:160,w:90,d:80,unit:150/(120*2/3*YIELD),id:"y",lag:80,tone:i=>i===S.sys?"sun":"navy"}); return {B,L:[above(B[0],"이포제 "+num(a)+"자루"),above(B[1],"삼포제 "+num(b)+"자루",{tone:"sun"})],V:[[200,0,170]]}; }},
      {n:"말과 쟁기",k:"직접 해보기",h:"말이 쟁기를 끌면 일이 빨라져요",
       b:`<p>중세 유럽에서는 말 목에 맞는 마구가 나오면서 말도 쟁기를 끌었어요. 삼포제의 봄곡식 밭에서 귀리를 길러 말을 먹이기 쉬워졌다고 해요.</p>`,
       c:S=>{ const r=SPEED[S.anim][1]*S.cnt; return ctl(picks("쟁기를 끄는 짐승","anim",SPEED.map(x=>x[0]),S.anim)+GAP+range("몇 마리?","cnt",S.cnt,1,4,1,S.cnt+"마리","1마리","4마리"))+`<p>하루에 ${SPEED[S.anim][1]}칸씩, ${S.cnt}마리면 ${r}칸을 갈아요. 60칸이면 <b>${num1(UNIT/r)}일</b>이 걸려요.${S.anim?" 말은 귀리 같은 먹이가 더 들어요.":""}</p>`; },
       r:`칸 수는 예시예요. 말은 소보다 빠르지만 먹이가 더 들고, 소는 느려도 먹이가 적게 들어요.`,
       scene:S=>{ const r=SPEED[S.anim][1]*S.cnt, B=[part("pad","f",100,0,{w:220,d:190,h:8,m:"card"}),...seq(S.cnt,i=>beast("b"+i,-80,(i-(S.cnt-1)/2)*52,S.anim)).flat()]; return {B,L:[above(B[0],`하루 ${r}칸`,{tone:"sun"}),under(B[0],"60칸 밭 → "+num1(UNIT/r)+"일")],V:[[-150,0,0],[220,0,0]]}; }},
      {n:"몇 번 거둘까",k:"직접 해보기",h:"한 땅에서 몇 해에 몇 번?",
       b:`<p>같은 땅에서 몇 해 동안 곡식을 몇 번 거둘 수 있는지 세어 봐요. 해 수를 바꾸면 표가 달라져요.</p>`,
       c:S=>{ const h=harvests(S.yrs); return ctl(range("몇 해 동안","yrs",S.yrs,3,12,1,S.yrs+"해","3해","12해"))+table(["방식","쉬는 해","거두는 해"],[["계속 짓기","0번",h[0]+"번"],["이포제",(S.yrs-h[1])+"번",h[1]+"번"],["삼포제",(S.yrs-h[2])+"번",h[2]+"번"]])+`<p>계속 지으면 가장 많아 보여요. 하지만 3단계에서 봤듯 땅심이 빠르게 줄어요.</p>`; },
       r:`삼포제는 이포제보다 거두는 해가 많고, 계속 짓기보다 땅을 오래 써요.`,
       scene:S=>{ const h=harvests(S.yrs), B=chart(h,{x:-150,sp:150,w:80,d:70,unit:12,id:"h",lag:80,tone:i=>["bad","navy","green"][i]}); return {B,L:[above(B[0],"계속 짓기 "+h[0]+"번",{tone:"bad"}),above(B[1],"이포제 "+h[1]+"번"),above(B[2],"삼포제 "+h[2]+"번",{tone:"ok"})],V:[[200,0,170]]}; }},
      {n:"함께 쓰는 땅",k:"직접 해보기",h:"밭은 마을이 함께 썼어요",
       b:`<p>삼포제 마을에서는 밭이 길게 줄지어 있고, 어느 밭에 무엇을 심는지 마을이 함께 정했어요. 장면을 골라 이유를 봐요.</p>`,
       c:S=>ctl(picks("장면","rule",SCEN.map(x=>x[0]),S.rule))+`<p>${SCEN[S.rule][1]}</p>`,
       r:`우리는 콩 같은 작물을 돌려 가며 땅심을 살렸어요. 삼포제의 봄곡식에도 콩이 들어 있어요.`,
       scene:S=>{ const r=S.rule, B=[...field("fa",-140,-60,0,r===0?{m:"bad"}:{}),...field("fb",60,-60,r===1?2:1),...(r===0?sheep("s0",-140,10):r===1?sheep("s1",60,-20):sheep("s2",-140,20)),...house("h0",-40,110),...house("h1",50,110)]; return {B,L:[above(B[0],r===0?"나만 다른 밭":"마을 밭",{tone:r===0?"bad":"mute"}),under(B[0],r===1?"A밭":"가축이 와요")],V:[[0,150,0]]}; }}
    ]};
})();

const NORFOLK=(()=>{
  const CR=[["밀","sun",-4],["순무","violet",-1],["보리","card",-3],["클로버","green",5]], CEREAL=[1,0,1,0];
  const SYS=[["이포제",6,0,6],["삼포제",8,0,4],["노퍽 농법",6,6,0]], SEED=[10,6], SEEDN=["흩어 뿌리기","줄 뿌리기"], YIELD=5;
  const Q=[["쉬는 땅",["줄어듦","3분의 1","없음"]],["땅심 올리기",["거름, 콩","한 해 쉬기","클로버"]],["가축 먹이",["짚, 풀","밭의 풀","순무"]]];
  const ORDER=["우리 농사","삼포제","노퍽 농법"];
  // 땅심 50점에서 시작해서 네 해를 돌아요. 같은 곡식(밀, 보리)이 이어지면 3점 더 깎여요.
  const run=c=>{ let f=50; const out=[]; for(let i=0;i<8;i++){ const k=c[i%4], pv=c[(i+3)%4]; f=Math.max(0,Math.min(100,f+CR[k][2]-(CEREAL[k]&&CEREAL[pv]?3:0))); out.push(f); } return out; };
  const sheep=(id,x,y)=>[{id,x:x-11,y:y-6,z:6,w:22,d:12,h:12,tone:""},{id:id+"h",x:x+9,y:y-4,z:10,w:8,d:8,h:8,tone:"dark thin"}];
  const prop=(k,id,cx,cy)=>CEREAL[k]?seq(2,i=>part("farming4Sheaf",id+i,cx-20+i*40,cy+(i?10:-10),{w:32,d:32,h:46,z:10})):k===1?seq(4,i=>({id:id+i,x:cx-36+(i%2)*40,y:cy-20+Math.floor(i/2)*38,z:10,w:18,d:18,h:12,tone:"bad"})):seq(5,i=>({id:id+i,x:cx-40+(i%3)*30,y:cy-20+Math.floor(i/3)*36,z:10,w:9,d:9,h:14+i%2*5,tone:"acc"}));
  const good=c=>new Set(c).size===4&&c.every((k,i)=>!(CEREAL[k]&&CEREAL[c[(i+1)%4]]));
  const tiles=sys=>{ const [,g,f,r]=SYS[sys], v=[...Array(g).fill("sun"),...Array(f).fill("green"),...Array(r).fill("card")]; return v.map((m,i)=>part("pad","t"+i,-120+(i%4)*66,-60+Math.floor(i/4)*56,{w:58,d:48,h:8,m})); };
  const pr=(l,k,o,c)=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px"><b style="min-width:34px;font-size:13.5px">${l}</b><div class="picks" style="gap:4px">${o.map((t,i)=>`<button type="button" style="padding:3px 8px;font-size:13px" data-set="${k}" data-val="${i}" aria-pressed="${i===c}">${t}</button>`).join("")}</div></div>`;
  const rngs=rng(31), SCAT=seq(24,()=>[rngs(),rngs()]);
  return {id:"norfolk",title:"노퍽 농법",sub:"쉬는 땅을 없앤 18세기 영국의 새 농사를 맛봐요.",legend:EX,key:"노퍽 순무 클로버 네 해 돌려짓기 파종기 18세기 영국",
    init:()=>({step:0,c0:0,c1:1,c2:2,c3:3,tu:3,sys:2,bonus:30,meth:0,land:60,q:0}),
    goals:[["순무와 클로버가 하는 일",0],["네 해 돌려짓기",1],["겨울 가축 먹이",2],["쉬는 땅 없애기",3],["늘어난 수확 보기",4],["씨를 줄지어 뿌리기",5],["우리 농사와 견주기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["순무","겨울 가축 먹이",0],["클로버","땅에 거름기",1]];
      if(s===1){ const c=[S.c0,S.c1,S.c2,S.c3]; return [["네 해 뒤 땅심",num(run(c)[3])+"점",1],["결과",good(c)?"균형이 좋아요":"손볼 곳이 있어요",0]]; }
      if(s===2) return [["양",S.tu*20+"마리",1],["순무",num(S.tu*2000)+"묶음",0]];
      if(s===3) return [["쉬는 땅",num1(SYS[S.sys][3]/12*100)+"%",1],["가축 먹이 땅",num1(SYS[S.sys][2]/12*100)+"%",0]];
      if(s===4){ const n=50*YIELD*(1+S.bonus/100), t=100*2/3*YIELD; return [["삼포제 곡식",num(t)+"자루",0],["노퍽 곡식",num(n)+"자루",1]]; }
      if(s===5) return [["필요한 씨",num(S.land*SEED[S.meth])+"되",1],["아끼는 씨",S.meth?num(S.land*(SEED[0]-SEED[1]))+"되":"0되",0]];
      return [["비교 항목",Q[S.q][0],1]]; },
    steps:[
      {n:"순무·클로버",k:"개념",h:"쉬는 땅 대신 심은 두 작물",
       b:`<p><b>순무</b>는 겨울에 가축을 먹이는 뿌리 채소예요. 심고 매면서 밭의 풀도 없애 줘요.</p><p><b>클로버</b>는 콩과 풀이에요. 뿌리의 혹이 땅에 거름기를 붙잡아 줘요.</p>`,
       r:`이 농법은 18세기 영국의 노퍽 지방에서 널리 알려졌어요.`,
       scene:()=>{ const t=part("pad","t",-190,0,{w:140,d:120,h:10,m:"violet"}), c=part("pad","c",0,0,{w:140,d:120,h:10,m:"green"}); return {B:[t,...prop(1,"tp",-190,0),c,...prop(3,"cp",0,0),...sheep("s1",150,-10),...sheep("s2",180,20)],L:[above(t,"순무",{tone:"sun"}),above(c,"클로버",{tone:"ok"}),{id:"fd",x:165,y:5,z:0,dy:34,text:"가축 먹이",tone:"mute"}],W:[{...link(t,c,{z:4}),arrow:1,flow:go2(1.6,"green")}],V:[[230,0,0]]}; }},
      {n:"네 해",k:"직접 해보기",h:"네 해 동안 무엇을 심을까요?",legend:"땅심 점수는 설명을 위한 예시예요.",
       b:`<p>네 해 동안 심을 것을 정해요. 곡식이 이어지면 땅이 지쳐요.</p>`,
       c:S=>{ const c=[S.c0,S.c1,S.c2,S.c3], r=run(c); return ctl([0,1,2,3].map(i=>pr(`${i+1}해째`,"c"+i,CR.map(x=>x[0]),c[i])).join(""))+`<p>네 해 뒤 땅심은 <b>${num(r[3])}점</b>이에요. ${good(c)?"곡식이 이어지지 않아요. 노퍽 방식이에요.":new Set(c).size<4?"같은 것이 둘이에요. 하나씩 심어 봐요.":"곡식이 이어져 땅이 지쳐요."}</p>`; },
       scene:S=>{ const c=[S.c0,S.c1,S.c2,S.c3], r=run(c), pads=c.map((k,i)=>part("pad","p"+i,-255+i*170,20,{w:130,d:110,h:10,m:CR[k][1]})), B=[...pads,...c.flatMap((k,i)=>prop(k,"q"+i,-255+i*170,20)),...r.slice(0,4).map((f,i)=>part("bar","f"+i,-255+i*170,-120,{w:40,d:40,h:Math.max(4,f*1.3),m:f<35?"bad":"green",grow:1}))]; return {B,L:[...pads.map((p,i)=>under(p,`${i+1}해 ${CR[c[i]][0]}`,{tone:CEREAL[c[i]]&&CEREAL[c[(i+3)%4]]?"bad":"mute"})),above(B.at(-1),num(r[3])+"점",{tone:"sun"})],V:[[0,160,0]]}; }},
      {n:"겨울 먹이",k:"직접 해보기",h:"순무로 양을 몇 마리 먹일까요?",legend:"한 칸에서 순무 2,000묶음, 양 한 마리가 하루 한 묶음으로 어림했어요.",
       b:`<p>겨울 100일 동안 양 한 마리가 하루에 순무 한 묶음을 먹는다고 해 봐요. 순무 밭이 넓을수록 양을 많이 먹여요.</p>`,
       c:S=>ctl(range("순무 밭","tu",S.tu,1,6,1,S.tu+"칸","1칸","6칸"))+`<p>순무 ${num(S.tu*2000)}묶음을 100일에 나누면 양 <b>${S.tu*20}마리</b>가 겨울을 나요. 양의 똥은 다음 해 밭의 거름이 돼요.</p>`,
       r:`겨울 먹이가 없던 때에는 가을에 가축을 많이 잡아야 했어요. 순무 덕에 가축을 늘릴 수 있었어요.`,
       scene:S=>{ const t=part("pad","t",-130,0,{w:40+S.tu*20,d:130,h:10,m:"violet"}), B=[t,...prop(1,"tp",-130,0),...seq(S.tu*2,i=>sheep("s"+i,60+(i%4)*36,-50+Math.floor(i/4)*36)).flat()]; return {B,L:[above(t,S.tu+"칸 순무",{tone:"sun"}),{id:"sh",x:100,y:-10,z:20,dy:-40,text:"양 "+S.tu*20+"마리",tone:"ok"}],V:[[230,0,0]]}; }},
      {n:"쉬는 땅",k:"직접 해보기",h:"쉬는 땅이 사라졌어요",
       b:`<p>땅 12칸을 방식마다 어떻게 쓰는지 봐요. 노퍽 농법에는 쉬는 땅이 없고, 대신 가축 먹이 땅이 반이에요.</p>`,
       c:S=>ctl(picks("농사 방식","sys",SYS.map(x=>x[0]),S.sys))+`<p>곡식 ${SYS[S.sys][1]}칸, 가축 먹이 ${SYS[S.sys][2]}칸, 쉬는 땅 <b>${SYS[S.sys][3]}칸</b>이에요. ${S.sys===2?"곡식 땅은 삼포제보다 적어요. 그래도 땅심이 오르니 수확이 늘 수 있어요. 다음 단계에서 계산해요.":S.sys===1?"곡식 땅은 가장 많지만 쉬는 땅이 4칸이에요.":"곡식 땅이 절반이고 절반은 쉬어요."}</p>`,
       r:`삼포제의 봄곡식에는 콩과 귀리가 있어요. 여기서는 곡식과 가축 먹이 땅으로 나눴어요.`,
       scene:S=>{ const t=tiles(S.sys), [,g,f,r]=SYS[S.sys]; return {B:t,L:[{id:"g",x:160,y:0,z:90,dy:0,text:"곡식 "+g+"칸",tone:"sun"},{id:"f",x:160,y:0,z:45,dy:0,text:"먹이 "+f+"칸",tone:"ok"},{id:"r",x:160,y:0,z:0,dy:0,text:"쉼 "+r+"칸",tone:r?"bad":"mute"}],V:[[220,0,0]]}; }},
      {n:"수확 계산",k:"직접 해보기",h:"곡식 땅이 줄어도 더 거둘까요?",legend:"땅 100칸, 한 칸 5자루로 가정해 계산했어요.",
       b:`<p>땅 100칸에서 삼포제는 곡식을 약 67칸에, 노퍽 농법은 50칸에 심어요. 땅심이 올라 한 칸 수확이 얼마나 늘면 비길까요?</p>`,
       c:S=>{ const n=50*YIELD*(1+S.bonus/100), t=100*2/3*YIELD; return ctl(range("한 칸 수확이 느는 정도","bonus",S.bonus,0,60,5,"+"+S.bonus+"%","그대로","크게"))+`<p>삼포제 ${num(t)}자루, 노퍽 <b>${num(n)}자루</b>예요. ${n>=t?"곡식도 더 거둬요. 게다가 가축 먹이 땅이 50칸이에요.":"곡식만 보면 아직 삼포제가 많아요. 하지만 겨울 먹이 땅이 50칸 생겼어요."}</p>`; },
       r:`비기려면 약 33% 늘어야 해요. 땅과 해마다 달라서 실제 수확은 이렇게 한 줄로 정해지지 않았어요.`,
       scene:S=>{ const n=50*YIELD*(1+S.bonus/100), t=100*2/3*YIELD, B=chart([t,n],{x:-70,sp:160,w:90,d:80,unit:150/(50*YIELD*1.6),id:"y",lag:80,tone:i=>i?(n>=t?"green":"sun"):"navy"}); return {B,L:[above(B[0],"삼포제 "+num(t)+"자루"),above(B[1],"노퍽 "+num(n)+"자루",{tone:n>=t?"ok":"sun"})],V:[[200,0,170]]}; }},
      {n:"줄뿌림",k:"직접 해보기",h:"씨를 줄지어 뿌리면 아껴요",legend:"한 칸에 씨를 흩어 10되, 줄지어 6되라고 가정했어요.",
       b:`<p>새 농사에는 새 농기구와 농사 책이 함께 퍼졌어요. 씨를 줄지어 뿌리는 기계가 알려지면서 씨가 덜 들고 줄 사이를 맬 수 있었어요.</p>`,
       c:S=>ctl(picks("씨 뿌리는 방법","meth",SEEDN,S.meth)+GAP+range("밭 넓이","land",S.land,10,100,10,S.land+"칸","10칸","100칸"))+`<p>${SEEDN[S.meth]}로 ${S.land}칸에 <b>${num(S.land*SEED[S.meth])}되</b>가 들어요. ${S.meth?`흩어 뿌릴 때보다 ${num(S.land*(SEED[0]-SEED[1]))}되를 아껴요.`:"씨가 많이 들고 사이를 매기도 어려워요."}</p>`,
       r:`줄 사이를 말이 끄는 괭이로 매기도 했어요. 순무 밭의 풀을 이렇게 없앴어요.`,
       scene:S=>{ const p=part("pad","f",0,0,{w:240,d:190,h:8,m:"card"}), B=SCAT.map(([a,b],i)=>S.meth?{id:"sd"+i,x:-96+(i%6)*38,y:-66+Math.floor(i/6)*44,z:8,w:8,d:8,h:6,tone:"sun"}:{id:"sd"+i,x:-100+a*190,y:-80+b*150,z:8,w:8,d:8,h:6,tone:"sun"}); return {B:[p,...B],L:[above(p,SEEDN[S.meth],{tone:"sun"}),under(p,num(S.land*SEED[S.meth])+"되")],V:[[0,0,60]]}; }},
      {n:"한 장 비교",k:"직접 해보기",h:"우리 농사와 세계의 농사",
       b:`<p>우리의 돌려짓기, 유럽의 삼포제, 영국의 노퍽 농법은 땅심을 지키는 길이 서로 달랐어요. 항목을 골라 견줘 봐요.</p>`,
       c:S=>ctl(picks("무엇을 견줄까요?","q",Q.map(x=>x[0]),S.q))+table(ORDER,[Q[S.q][1]])+`<p>모두 같은 땅에서 오래 농사를 지으려는 지혜예요.</p>`,
       r:`농사법은 땅과 날씨, 가축, 마을 사정에 맞춰 달라졌어요. 어느 쪽이 더 낫다고 하기는 어려워요.`,
       scene:S=>{ const a=Q[S.q][1], B=[0,1,2].map(i=>part("pad","p"+i,-190+i*190,0,{w:150,d:120,h:44,m:["green","sun","violet"][i],text:a[i].length>5?a[i].slice(0,5):a[i],fs:15})); return {B,L:B.map((b,i)=>under(b,ORDER[i],{tone:"mute"})),V:[[0,120,0]]}; }}
    ]};
})();
