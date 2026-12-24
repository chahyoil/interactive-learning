"use strict";
/* ═════════ 4장 길을 표시하고 잃지 않아요 ═════════
   새 부품 3개: wayfind4Post(장승·솟대), wayfind4Cairn(돌무더기), wayfind4House(마을·숙소) */
{
  const WOOD=["#d2a46c","#a97c46","#7f5a30"], DARKW=["#8a6a40","#6a4e2a","#4e381c"], STONE=["#e1e4e8","#b4bac3","#8e96a2"], STONE2=["#cfd3d9","#a2a9b3","#7d8591"], SNOW=["#ffffff","#e9f0f8","#d5e1ee"];
  // 장승(kind 0)과 솟대(kind 1). fc 얼굴, paint 붉은 칠, lines 새긴 글, age 0~2(낡음)
  ART.wayfind4Post=(w,d,h,o)=>{ const k=o.kind||0, age=o.age||0, m=age>=2||o.st==="off"?MAT.off:age===1?["#c59a63","#9a7140","#734f2a"]:WOOD; let s="";
    if(k===1){ s=cube(-5,-5,0,w+10,d+10,6,STONE)+cube(w*.38,d*.38,6,w*.24,d*.24,h-6,m)+cube(w*.08,d*.3,h,w*.62,d*.4,12,DARKW)+cube(w*.62,d*.34,h+9,w*.22,d*.32,12,DARKW)+cube(w*.82,d*.42,h+11,w*.14,d*.16,5,MAT.sun)+cube(-2,d*.34,h+4,w*.14,d*.32,11,DARKW);
      return s+cube(w*.1,d*.3,h+12,w*.5,d*.4,3,["#8a6a40","#6a4e2a","#4e381c"]); }
    s=cube(0,0,0,w,d,h*.88,m)+cube(-3,-3,h*.88,w+6,d+6,h*.07,DARKW)+cube(w*.1,d*.1,h*.95,w*.8,d*.8,h*.05,DARKW);
    if(o.paint) s+=onF(w*.05,h*.42,w*.9,h*.4,d,age>=2?"#b7aaa5":"#c9503f");
    if(o.fc){ const a=age>=2?"#8c949f":"#1c1a14"; s+=onF(w*.12,h*.66,w*.3,h*.08,d,"#fff")+onF(w*.58,h*.66,w*.3,h*.08,d,"#fff")+onF(w*.22,h*.67,w*.1,h*.06,d,a)+onF(w*.68,h*.67,w*.1,h*.06,d,a)+onF(w*.44,h*.5,w*.12,h*.16,d,DARKW[1])+onF(w*.2,h*.38,w*.6,h*.08,d,age>=2?"#8c949f":"#7a1f1f")+onF(w*.3,h*.38,w*.1,h*.05,d,"#fff")+onF(w*.6,h*.38,w*.1,h*.05,d,"#fff"); }
    const L=o.lines||(o.txt?[o.txt]:[]), n=L.length, fs=o.fs||(n<2?15:n===2?12:n===3?10:9);
    L.forEach((t,i)=>{ s+=word(t,"F",w/2,d,h*(n>1?.3-(i-(n-1)/2)*(fs+3)/h:.2),fs,"#3a2810"); }); return s; };
  // 돌무더기. rocks 돌 수, snow 눈이 쌓인 높이(0~1), cloth 꼭대기 천 색
  ART.wayfind4Cairn=(w,d,h,o)=>{ const n=o.rocks||5, g=h/n; let s=""; for(let i=0;i<n;i++){ const k=1-i*.13, ww=w*k, dd=d*k; s+=cube((w-ww)/2+(i%2?3:-2),(d-dd)/2+(i%3?-2:2),i*g,ww,dd,g+1,o.dim?["#6b7482","#4b5361","#3a4150"]:i%2?STONE2:STONE); }
    if(o.cloth) s+=cube(w*.46,d*.46,h,3,3,18,MAT[o.cloth])+cube(w*.46+3,d*.46,h+9,13,2,9,MAT[o.cloth]);
    if(o.snow>0) s+=cube(-4,-4,0,w+8,d+8,Math.max(2,Math.min(h*1.02,o.snow*h)),SNOW); return s; };
  // 마을·숙소. m 벽 재질, roof 지붕 재질, txt 문 위 글자
  ART.wayfind4House=(w,d,h,o)=>{ const hb=h*.55, off=o.st==="off", m=off?MAT.off:MAT[o.m||"white"], r=off?MAT.off:MAT[o.roof||"bad"];
    let s=cube(0,0,0,w,d,hb,m)+pg([[-4,d+4,hb],[w+4,d+4,hb],[w/2,d/2,h]],r[1])+pg([[w+4,d+4,hb],[w+4,-4,hb],[w/2,d/2,h]],r[2])+onF(w*.38,0,w*.24,hb*.62,d,"#4e381c")+onF(w*.12,hb*.4,w*.16,hb*.24,d,"#7cc4ff")+onF(w*.72,hb*.4,w*.16,hb*.24,d,"#7cc4ff");
    return s+(o.txt?word(o.txt,"F",w/2,d,hb*.86,o.fs||12,"#23211d"):""); };
  SIZE.wayfind4Post=[44,32,120]; SIZE.wayfind4Cairn=[60,52,64]; SIZE.wayfind4House=[64,56,62];
}

const JANGSEUNG=(()=>{
  const SPOT=[["마을 입구","마을의 처음과 끝을 알려요. 들어서는 사람이 ‘여기부터 마을’임을 알아봐요."],["고갯마루","길이 가파르고 갈림이 잦아 길 잃기 쉬워요. 쉬면서 갈 방향을 다시 확인해요."],["갈림길","길이 둘로 갈라져요. 어느 쪽이 어느 마을인지 알려 주면 헤매는 일이 줄어요."]];
  const ITEM=["마을 이름","남은 리 수","가는 방향","세운 해"], TXT=["새말마을","십 리","남쪽 길","병인년"];
  const WEATHER=[["맑은 날",3000],["안개",300],["눈보라",80]];
  const bits=m=>[0,1,2,3].filter(i=>m>>i&1);
  const letter=n=>Math.round(120/(n*1.5)), readM=n=>Math.round(letter(n)*1.2), seeM=h=>Math.round(h*191);
  const AGE=y=>y<10?0:y<30?1:2, AGET=["새로 깎은 것","나이 든 것","오래된 것"];
  const road=(w=620)=>part("pad","rd",0,0,{w,d:44,h:3,m:"card"});
  return {id:"jangseung",title:"장승과 길 표지",sub:"길가에 선 나무 기둥이 어디인지, 얼마나 남았는지 알려 줬어요.",legend:EX,key:"장승 솟대 벅수 이정표 길 표지 리 마을 입구 고갯길",
    init:()=>({step:0,spot:0,sel:3,fc:0,paint:0,ht:20,w:0,k:0,yr:0,sign:0,night:0}),
    acts:Object.fromEntries(ITEM.map((_,i)=>["t"+i,S=>{ S.sel^=1<<i; if(!S.sel) S.sel=1<<i; }])),
    goals:[["장승을 세우는 곳",0],["새길 글 고르기",1],["눈에 띄는 얼굴",2],["보이는 거리 계산",3],["장승과 솟대",4],["오늘의 표지판과 견주기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["고른 곳",SPOT[S.spot][0],0],["세운 장승","한 쌍",1]];
      if(s===1){ const n=bits(S.sel).length; return [["새긴 글",n+"줄",0],["글자 높이",letter(n)+"cm",0],["읽는 거리",readM(n)+"m",1]]; }
      if(s===2) return [["눈에 띄는 정도",(1+S.fc+S.paint)+" / 3",1]];
      if(s===3){ const H=S.ht/10, a=seeM(H), b=WEATHER[S.w][1]; return [["크기로 본 한계",num(a)+"m",0],["날씨 한계",num(b)+"m",0],["알아보는 거리",num(Math.min(a,b))+"m",1]]; }
      if(s===4) return [["고른 것",["장승","솟대","둘 다"][S.k],1]];
      if(s===5) return [["지난 해",S.yr+"년",0],["모습",AGET[AGE(S.yr)],1]];
      return [["보는 때",S.night?"밤":"낮",0],["표지",S.sign?"요즘 표지판":"장승",1]]; },
    steps:[
      {n:"세울 곳",k:"직접 해보기",h:"어디에 세우면 도움이 될까요?",
       b:`<p>옛 길가에는 <b>장승</b>이 서 있었어요. 나무나 돌에 사람 얼굴을 새긴 기둥으로, 길과 마을을 알리는 표지였어요.</p><p>어디에 세워야 길손에게 도움이 될까요?</p>`,
       c:S=>ctl(picks("세울 곳","spot",SPOT.map(x=>x[0]),S.spot))+`<p>${SPOT[S.spot][1]}</p>`,
       r:`지역에 따라 ‘벅수’라고도 불렀어요. 나무로 깎은 것도, 돌로 만든 것도 있어요.`,
       scene:S=>{ const xs=[-190,10,200], B=[road()], L=[]; xs.forEach((x,i)=>{ const on=i===S.spot, p=part("pad","sp"+i,x,0,{w:84,d:84,h:5,m:on?"sun":"pad"}); B.push(p); L.push(under(p,SPOT[i][0],{tone:on?"sun":"mute"})); });
        B.push(part("wayfind4House","h0",-262,92,{m:"white"}),part("bar","hill",10,98,{w:130,d:60,h:34,m:"green"}),part("pad","br",200,130,{w:44,d:120,h:3,m:"card"}));
        const x=xs[S.spot], a=part("wayfind4Post","pa",x-48,-56,{fc:1,paint:1,h:110}), b=part("wayfind4Post","pb",x+48,-56,{fc:1,paint:1,h:110}), me=part("person","me",x-118,0,{m:"acc"});
        B.push(a,b,me); L.push(above(b,"장승 한 쌍",{tone:"sun"})); return {B,L,V:[[-300,-100,0],[300,160,130]]}; }},
      {n:"새길 글",k:"직접 해보기",h:"기둥에 무엇을 새길까요?",legend:"글자 크기와 읽는 거리는 어림한 값이에요.",
       b:`<p>길가 장승에는 마을 이름이나 <b>남은 거리(리)</b>를 새기기도 했어요. 새길 자리는 정해져 있어서 글이 많을수록 글자가 작아져요.</p>`,
       c:S=>{ const n=bits(S.sel).length; return ctl(`<div class="lb">새길 글</div><div class="picks">${ITEM.map((t,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!(S.sel>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>${n}줄이면 글자 높이 약 ${letter(n)}cm예요. 글자 1cm마다 1.2m쯤 떨어져도 읽는다고 보면 <b>${readM(n)}m</b>예요.</p>`; },
       r:`글이 길수록 가까이 가야 읽혀요. 그래서 큰 길에서는 거리만 크게 새기기도 해요.`,
       scene:S=>{ const n=bits(S.sel).length, D=readM(n), post=part("wayfind4Post","pst",70,0,{fc:1,paint:0,h:150,w:56,d:34,lines:bits(S.sel).map(i=>TXT[i])}), me=part("person","me",70-D*2.2,0,{m:"acc"});
        return {B:[road(),post,me],L:[under(me,"읽는 사람"),between("dist",me,post,`${n}줄 ${D}m`,{tone:"sun",dy:-100,z:4})],W:[{...link(me,post),tone:"sun"}],V:[[-250,0,0],[120,0,170]]}; }},
      {n:"얼굴 새기기",k:"직접 해보기",h:"멀리서도 눈에 띄게 만들어요",
       b:`<p>글은 가까이서만 읽혀요. 멀리서는 모양과 색이 먼저 눈에 들어와요. 얼굴을 새기고 붉게 칠하면 숲속에서도 눈에 띄어요.</p>`,
       c:S=>ctl(picks("얼굴","fc",["없음","눈코입"],S.fc)+picks("칠","paint",["안 칠함","붉은 칠"],S.paint))+`<p>${S.fc||S.paint?"갈색 숲과 다른 모양과 색이 생겨 <b>멀리서도 알아보기 쉬워요.</b>":"그냥 나무 기둥이면 나무와 비슷해서 지나치기 쉬워요."} 점수는 예시예요.</p>`,
       scene:S=>{ const a=part("wayfind4Post","pl",-130,0,{fc:0,paint:0,h:130}), b=part("wayfind4Post","pm",110,0,{fc:S.fc,paint:S.paint,h:130}); return {B:[road(),a,b],L:[under(a,"민무늬 기둥",{tone:"mute"}),under(b,"내가 만든 장승",{tone:"sun"}),above(b,`눈에 띄는 정도 ${1+S.fc+S.paint}/3`,{tone:S.fc+S.paint?"":"mute"})],V:[[-240,0,0],[240,0,160]]}; }},
      {n:"보이는 거리",k:"직접 해보기",h:"크기와 날씨가 거리를 정해요",legend:"0.3도는 설명을 위해 정한 어림값이에요.",
       b:`<p>멀리서 알아보려면 눈에 비치는 크기(각도)가 어느 정도 커야 해요. 여기서는 <b>0.3도</b>가 넘으면 알아본다고 어림해요. 기둥이 높을수록 멀리 보여요.</p>`,
       c:S=>{ const H=S.ht/10, a=seeM(H), b=WEATHER[S.w][1]; return ctl(range("기둥 높이","ht",S.ht,15,40,5,H+"m","1.5m","4m")+picks("날씨","w",WEATHER.map(x=>x[0]),S.w))+`<p>${H}m ÷ 0.3도(약 ${num(a)}m)에 날씨 한계 ${num(b)}m를 견주면 <b>${num(Math.min(a,b))}m</b>예요. ${b<a?"이때는 날씨가 먼저 막아요.":"이때는 기둥 크기가 한계예요."}</p>`; },
       r:`산길은 굽이나 언덕에 가려 더 짧아요. 장승을 높은 곳이나 길 꺾이는 곳에 세운 까닭이에요.`,
       scene:S=>{ const H=S.ht/10, a=seeM(H), b=WEATHER[S.w][1], D=Math.min(a,b), px=150-D*.42, post=part("wayfind4Post","pst",150,0,{fc:1,paint:1,h:H*30,w:44}), me=part("person","me",px,0,{m:"acc"}), B=[road(),post,me];
        if(S.w) B.push({id:"fog",x:px-70,y:-95,z:0,w:140,d:190,h:S.w===1?60:90,tone:"ghost"}); return {B,L:[above(post,`높이 ${H}m`,{tone:"sun"}),under(me,`${num(D)}m`,{tone:b<a?"bad":"sun",dy:50})],W:[{...link(me,post),tone:"sun"}],V:[[-250,0,0],[190,0,150]]}; }},
      {n:"솟대",k:"직접 해보기",h:"장승과 솟대는 무엇이 다를까요?",
       b:`<p>마을 입구에는 <b>솟대</b>도 섰어요. 긴 장대 끝에 새를 올린 것이에요. 둘 다 높이 세워 멀리서 마을 입구를 알렸어요.</p>`,
       c:S=>ctl(picks("살펴볼 것","k",["장승","솟대","둘의 닮은 점"],S.k))+`<p>${["얼굴을 새긴 기둥이에요. 길과 마을을 지켜 준다고 믿었다고 전해져요.","장대 끝의 새예요. 마을의 안녕과 풍년을 바라는 뜻이었다고 전해져요.","둘 다 키가 커서 멀리서도 보이고, 마을의 처음을 알려요. 믿음은 마을마다 달랐어요."][S.k]}</p>`,
       r:`믿음의 뜻은 사실 마을마다 달라서, 이 앱에서는 길 표지로서의 쓰임을 중심으로 봐요.`,
       scene:S=>{ const a=part("wayfind4Post","jg",-150,0,{fc:1,paint:1,h:120}), b=part("wayfind4Post","st",150,0,{kind:1,h:140,w:44}), pa=part("pad","pa",-150,0,{w:100,d:100,h:4,m:S.k!==1?"sun":"pad"}), pb=part("pad","pb",150,0,{w:100,d:100,h:4,m:S.k!==0?"sun":"pad"}); return {B:[pa,pb,a,b],L:[under(pa,"장승",{tone:S.k!==1?"sun":"mute"}),under(pb,"솟대",{tone:S.k!==0?"sun":"mute"}),above(b,"새",{tone:"mute"})]}; }},
      {n:"남은 곳",k:"직접 해보기",h:"세월이 지나면 모습이 변해요",
       b:`<p>지금도 마을 입구나 민속 마을, 공원에서 장승을 볼 수 있어요. 나무는 비와 해를 맞으면 갈라지고 썩어서, 마을 사람들이 <b>새로 깎아 세우곤</b> 했어요.</p>`,
       c:S=>ctl(range("지난 해","yr",S.yr,0,60,5,S.yr+"년","새것","오래됨"))+`<p>${["막 깎아 세웠어요. 얼굴과 칠이 선명해요.","빛이 바래고 결이 갈라져요. 칠을 다시 하기도 해요.","썩어 가요. 새 장승을 깎고 옛것은 박물관에 보관하기도 해요."][AGE(S.yr)]}</p>`,
       r:`몇 년 만에 썩는지는 나무와 날씨마다 달라요. 숫자는 설명을 위한 어림이에요.`,
       scene:S=>{ const a=AGE(S.yr), ck=part("clock","ck",-150,0,{t:S.yr/60}), p=part("wayfind4Post","pst",110,0,{fc:1,paint:1,h:130,age:a,w:48}); return {B:[road(),ck,p],L:[under(ck,"세월"),under(p,AGET[a],{tone:a?"mute":"sun"})],V:[[-230,0,0],[180,0,150]]}; }},
      {n:"표지판과 견주기",k:"직접 해보기",h:"요즘 표지판은 무엇이 달라요?",
       b:`<p>요즘 길의 표지판은 글자와 숫자로 거리를 알려요. 장승과 같은 일을 하지만, 밤에도 <b>빛을 되돌려</b> 보이는 소재를 써요.</p>`,
       c:S=>ctl(picks("표지","sign",["장승","요즘 표지판"],S.sign)+picks("때","night",["낮","밤"],S.night))+`<p>${S.night?(S.sign?"차 불빛이 닿으면 반사 소재가 빛나서 멀리서도 읽혀요.":"어두우면 기둥 윤곽만 보이고 새긴 글은 가까이서만 보여요."):(S.sign?"크고 간단한 글자와 그림으로 한눈에 읽혀요.":"얼굴과 칠로 눈에 띄고, 글은 가까이서 읽어요.")}</p>`,
       r:`길 표지판은 나라마다 정한 크기와 글꼴이 있어요. 속도에 맞춰 멀리서 읽도록 정했어요.`,
       scene:S=>{ const lit=S.night&&S.sign, post=part("wayfind4Post","pst",-110,0,{fc:1,paint:1,h:130,st:S.night?"off":"ok",lines:["십 리"]}), pole={id:"pole",x:98,y:-4,z:0,w:8,d:8,h:96,tone:"dark"}, panel={id:"panel",x:44,y:-8,z:84,w:120,d:12,h:46,face:"부산 12km",fs:16,tone:lit?"sun":S.night?"dark":"acc"}; return {B:[road(),post,pole,panel],L:[under(post,"장승",{tone:"mute"}),above(panel,S.night?(S.sign?"빛이 돌아와요":"어두워요"):"낮",{tone:S.night&&S.sign?"sun":"mute"})],V:[[-200,0,0],[200,0,150]]}; }}
    ]};
})();

const CAIRN=(()=>{
  const MARK=["낮은 돌","돌무더기","돌+색 천","반사 막대"], COND=["눈","안개","밤"];
  // 보이는 정도 0~3 (설명을 위한 어림). 행: 표시, 열: 눈·안개·밤
  const SEE=[[0,1,0],[2,1,0],[3,2,0],[2,2,3]];
  const WHY=["눈이 오면 낮은 것은 묻혀요.","안개에는 회색 돌이 묻혀요.","밤에는 빛을 되돌려야 보여요."];
  const GRADE=["거의 안 보여요","가까이서만 보여요","웬만큼 보여요","잘 보여요"];
  const LEN=[500,1000,2000], PEAK=["길 자국","낮은 돌","돌무더기"];
  const PILE=n=>({rocks:Math.max(1,n),h:14+n*9,w:44+n*3,d:40+n*3});
  const OLD=[["페인트 표시","바위나 나무에 칠한 줄이에요. 가려지거나 지워질 수 있고, 다른 길의 표시와 섞일 수도 있어요."],["리본","나뭇가지에 묶은 천이에요. 누가 묶었는지 몰라 길이 아닐 수 있어요. 정식 표시와 함께 봐요."],["방향 표지판","갈림길에서 방향과 남은 거리를 알려 줘요. 지도와 맞춰 보면 믿을 만해요."],["지점번호판","산길 곳곳의 번호판이에요. 위급할 때 119에 번호를 알리면 내 위치를 빨리 알 수 있어요."]];
  const tree=(x,y)=>[{id:"tr",...CYL,x:x-10,y:y-10,z:0,w:20,d:20,h:60,tone:"dark"},{id:"cn",...CYL,x:x-45,y:y-45,z:60,w:90,d:90,h:40,tone:"acc"},...[0,1,2].map(i=>({id:"rb"+i,x:x+24+i*8-8,y:y+12-i*14,z:38,w:5,d:5,h:24,tone:"bad"}))];
  const small=(id,x,y,o={})=>part("wayfind4Cairn",id,x,y,{w:26,d:22,h:30,rocks:4,...o});
  return {id:"cairn",title:"돌무더기와 길 표시",sub:"눈과 안개가 길을 지워도 쌓아 둔 돌은 남아요.",legend:EX,key:"돌무더기 서낭당 고개 길 표시 눈 안개 시야 산길 이정표 등산",
    init:()=>({step:0,snow:0,vis:60,len:1,mk:1,cd:0,n:3,k:0,pick:0}),
    acts:{add:S=>{ S.n=Math.min(14,S.n+1); }, clear:S=>{ S.n=1; }},
    goals:[["눈에 묻히는 표시",0],["돌무더기 간격",1],["눈·안개·밤에 보이는 것",2],["돌 얹는 풍습",3],["서낭당",4],["표시를 잘못 따라갈 때",5],["산에서 쓰는 지금의 표시",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["눈 깊이",S.snow+"cm",0],["보이는 돌무더기",Math.max(0,100-S.snow)+"cm",1]];
      if(s===1){ const g=Math.round(S.vis*.8/5)*5; return [["시야",S.vis+"m",0],["표시 간격",g+"m",0],[LEN[S.len]+"m 길에",(Math.floor(LEN[S.len]/g)+1)+"개",1]]; }
      if(s===2) return [["보이는 정도",SEE[S.mk][S.cd]+" / 3",1]];
      if(s===3) return [["돌",S.n+"개",0],["높이",S.n*10+"cm",1]];
      if(s===4) return [["살펴본 것",["돌무더기","나무와 천","길 위의 쓰임"][S.k],1]];
      if(s===5) return [["고른 방법",S.pick?"표시가 이어지나 확인":"가까운 표시 따라가기",0],["결과",S.pick?"안전하게 돌아와요":"길이 끊겨요",1]];
      return [["살펴본 것",OLD[S.k][0],1]]; },
    steps:[
      {n:"눈이 오면",k:"직접 해보기",h:"눈이 쌓이면 길이 사라져요",
       b:`<p>눈이 오면 길 자국은 금방 덮여요. 그래서 눈보다 <b>높이 쌓은 돌무더기</b>를 길가에 세웠어요. 눈을 쌓아 보며 무엇이 남는지 봐요.</p>`,
       c:S=>{ const d=S.snow; return ctl(range("눈 깊이","snow",d,0,110,5,d+"cm","없음","110cm"))+`<p>길 자국은 ${d>=5?"덮였고":"보이고"}, 낮은 돌은 ${d>=20?"묻혔어요":"보여요"}. 높이 100cm 돌무더기는 ${d>=100?"묻혔어요":`${100-d}cm가 남아요`}.</p>`; },
       r:`길 자국이 눈에 덮이는 깊이와 돌 높이는 어림값이에요. 실제 눈 깊이는 날마다 달라요.`,
       scene:S=>{ const d=S.snow, u=.8, a=part("pad","trail",-170,0,{w:110,d:60,h:3,m:d>=5?"white":"card"}), b=part("wayfind4Cairn","low",0,0,{w:44,d:40,h:20*u,rocks:2,snow:Math.min(1.05,d/20)}), c=part("wayfind4Cairn","high",170,0,{w:60,d:52,h:100*u,rocks:6,snow:d/100});
        return {B:[a,b,c],L:[under(a,"길 자국",{tone:d>=5?"mute":"sun"}),under(b,"낮은 돌",{tone:d>=20?"mute":"sun"}),under(c,"높은 돌무더기",{tone:d>=100?"mute":"sun"})],V:[[-230,-40,0],[220,40,110]]}; }},
      {n:"간격 정하기",k:"직접 해보기",h:"다음 표시가 보이게 쌓아요",legend:"시야의 0.8배는 설명을 위해 정한 여유예요.",
       b:`<p>눈 속에서 길을 잃지 않으려면 한 표시에서 <b>다음 표시</b>가 보여야 해요. 보이는 거리(시야)보다 조금 짧게 쌓아요.</p>`,
       c:S=>{ const g=Math.round(S.vis*.8/5)*5, n=Math.floor(LEN[S.len]/g)+1; return ctl(range("시야","vis",S.vis,20,200,10,S.vis+"m","20m","200m")+picks("길 길이","len",LEN.map(x=>x+"m"),S.len))+`<p>시야의 0.8배인 <b>${g}m</b>마다 쌓으면 ${LEN[S.len]}m 길에 돌무더기가 <b>${n}개</b> 필요해요.</p>`; },
       r:`안개가 짙을수록 시야가 줄어 표시가 더 많이 들어요. 그래서 안개 낀 길에는 표시가 촘촘해요.`,
       scene:S=>{ const g=Math.round(S.vis*.8/5)*5, u=1.8, x0=-300+13, B=[0,1,2].map(i=>small("c"+i,x0+i*g*u,0)), me=part("person","me",x0,54,{m:"acc",w:24,d:24,h:40}), sight={id:"sight",x:x0,y:-44,z:0,w:S.vis*u,d:88,h:30,tone:"ghost"};
        return {B:[part("pad","rd",0,0,{w:640,d:34,h:2,m:"card"}),...B,me,sight],L:[above(B[1],`간격 ${g}m`,{tone:"sun"}),under(me,`시야 ${S.vis}m`,{tone:"mute"})],V:[[-320,-60,0],[300,90,60]]}; }},
      {n:"보이는 표시",k:"직접 해보기",h:"눈, 안개, 밤에 보이는 것은 달라요",legend:"보이는 정도는 설명을 위한 예시 점수예요.",
       b:`<p>높이, 색, 빛을 되돌리는 성질이 <b>눈에 띄는 힘</b>을 정해요. 날씨와 짝지어 봐요.</p>`,
       c:S=>ctl(picks("표시","mk",MARK,S.mk)+picks("날씨","cd",COND,S.cd))+`<p>${WHY[S.cd]} ${josa(MARK[S.mk],"은","는")} <b>${GRADE[SEE[S.mk][S.cd]]}</b>.</p>`,
       r:`반사 막대는 불빛을 되돌려서 밤에 보여요. 불빛이 없으면 안 보여요.`,
       scene:S=>{ const xs=[-225,-75,75,225], c=S.cd, sn=[24,70,70,90].map(h=>c===0?Math.min(1.05,24/h):0), dim=c===2, B=[
          part("wayfind4Cairn","m0",xs[0],0,{w:40,d:36,h:24,rocks:2,snow:sn[0],dim}),part("wayfind4Cairn","m1",xs[1],0,{w:56,d:48,h:70,rocks:5,snow:sn[1],dim}),part("wayfind4Cairn","m2",xs[2],0,{w:56,d:48,h:70,rocks:5,snow:sn[2],dim,cloth:dim?"off":"bad"}),
          {id:"m3",x:xs[3]-6,y:-6,z:0,w:12,d:12,h:90,tone:c===2?"sun":"acc"}];
        const L=B.map((b,i)=>({id:"lb"+i,x:b.x+b.w/2,y:b.y+b.d/2,z:0,dy:50+(i%2)*0,text:["낮은 돌","돌무더기","돌+천","반사 막대"][i],tone:i===S.mk?"sun":"mute"}));
        if(c===1) B.push({id:"fog",x:-300,y:-70,z:0,w:600,d:140,h:80,tone:"ghost"});
        B.push(part("pad","sel",xs[S.mk],0,{w:96,d:84,h:2,m:"sun"})); return {B,L,V:[[-300,-70,0],[300,70,100]]}; }},
      {n:"돌 얹기",k:"직접 해보기",h:"지나는 사람마다 돌 하나씩",
       b:`<p>고개를 넘는 사람들은 돌 하나를 얹고 가는 풍습이 있었어요. 한 사람은 돌 하나지만 모이면 <b>멀리서도 보이는 표시</b>가 돼요.</p>`,
       c:S=>ctl(act("add","돌 하나 얹기")+act("clear","처음부터",1))+`<p>돌 ${S.n}개는 높이 약 ${S.n*10}cm예요. 눈이 50cm 쌓여도 <b>${Math.max(0,S.n*10-50)}cm</b>가 남아요.</p>`,
       r:`돌 하나를 10cm로 쳤어요. 실제로는 돌 크기와 쌓는 방식에 따라 많이 달라요.`,
       scene:S=>{ const p=part("wayfind4Cairn","pile",60,0,PILE(S.n)), me=part("person","me",-170,0,{m:"acc"}), st=part("pack","st",-120,0,{w:22,d:20,h:16,m:"off"}); return {B:[part("pad","rd",-40,0,{w:420,d:40,h:2,m:"card"}),p,me,st],L:[under(me,"지나는 사람"),above(p,`돌 ${S.n}개`,{tone:"sun"})],V:[[-230,-40,0],[130,40,170]]}; }},
      {n:"서낭당",k:"직접 해보기",h:"돌무더기와 나무가 함께 있어요",
       b:`<p>고갯마루에는 돌무더기와 나무, 나뭇가지에 건 천이 함께 있는 <b>서낭당</b>이 있었어요. 믿음의 자리이면서 고개가 어디인지 알려 주는 표지였어요.</p>`,
       c:S=>ctl(picks("살펴볼 것","k",["돌무더기","나무와 천","길 위의 쓰임"],S.k))+`<p>${["돌 하나씩 얹어 쌓은 것이에요. 멀리서도 눈에 띄어요.","큰 나무는 멀리서 보이고, 천은 바람에 흔들려 눈길을 끌어요.","고개 꼭대기를 알리고, 힘든 길손이 쉬어 가는 자리가 됐어요."][S.k]}</p>`,
       r:`믿음의 내용은 지역마다 달라요. 여기서는 길 표지로서의 쓰임만 다뤄요.`,
       scene:S=>{ const c=part("wayfind4Cairn","cn1",-100,0,{w:78,d:70,h:90,rocks:7}), t=tree(110,0), a=part("pad","pa",-100,0,{w:130,d:120,h:2,m:S.k!==1?"sun":"pad"}), b=part("pad","pb",110,0,{w:130,d:120,h:2,m:S.k!==0?"sun":"pad"}); return {B:[a,b,c,...t],L:[under(a,"돌무더기",{tone:S.k!==1?"sun":"mute"}),under(b,"서낭나무",{tone:S.k!==0?"sun":"mute"})],V:[[-200,-80,0],[200,80,110]]}; }},
      {n:"따라가다 틀려요",k:"직접 해보기",h:"표시를 따라가다 헤맬 수 있어요",
       b:`<p>돌무더기는 누가 왜 쌓았는지 알 수 없어요. 사냥꾼 길이나 옛 길 표시일 수도 있어요. 갈림길에서 어떻게 할까요?</p>`,
       c:S=>ctl(picks("갈림길에서","pick",["가까운 표시를 따라가요","다음 표시가 이어지나 확인해요"],S.pick))+`<p>${S.pick?"곁길 쪽은 표시가 두 개뿐이고 끊겨요. 본길로 <b>안전하게 돌아와요.</b>":"곁길로 들어섰다가 표시가 끊겼어요. 길이 아닐 수 있으니 <b>마지막 표시로 되돌아가요.</b>"}</p>`,
       r:`표시가 끊기면 더 가지 말고 마지막으로 본 표시까지 되돌아가요. 이게 가장 안전해요.`,
       scene:S=>{ const A=[-270,-190,-110,-30,50,130,210,290].map((x,i)=>small("a"+i,x,0)), Bc=[[40,60],[100,100],[160,140]].map(([x,y],i)=>small("b"+i,x,y)), me=part("person","me",S.pick?-30:160,S.pick?-46:140+46,{m:"acc",w:24,d:24,h:40}),
          cliff={id:"cl",x:210,y:120,z:0,w:80,d:80,h:30,tone:"ghost"}; return {B:[part("pad","rd",0,0,{w:640,d:30,h:2,m:"card"}),...A,...Bc,cliff,me],L:[above(A[3],"갈림길",{tone:"sun"}),above(Bc[2],"표시가 끊겨요",{tone:"bad"}),above(A[7],"목적지",{tone:"mute"})],W:[{p:[[-30,10,2],[40,60,2],[160,140,2]],tone:"mute"}],V:[[-300,-40,0],[300,200,60]]}; }},
      {n:"요즘 표시",k:"직접 해보기",h:"산에서 지금 쓰는 표시들",
       b:`<p>요즘 산길에는 정해진 표시가 있어요. 길을 잃기 전에 <b>어떤 표시가 믿을 만한지</b> 알아 두면 도움이 돼요.</p>`,
       c:S=>ctl(picks("표시","k",OLD.map(x=>x[0]),S.k))+`<p>${OLD[S.k][1]}</p>`,
       r:`휴대전화 위치와 지도 앱(sat)이 있어도, 신호가 안 터질 수 있어 종이 지도와 표시를 함께 봐요.`,
       scene:S=>{ const xs=[-225,-75,75,225], B=[{id:"o0",x:xs[0]-5,y:-5,z:0,w:10,d:10,h:60,tone:"dark"},{id:"o0b",x:xs[0]-14,y:-14,z:60,w:28,d:28,h:6,tone:"bad"},small("o1",xs[1],0,{w:30,d:26,h:46,rocks:2,cloth:"bad"}),
          {id:"o2",x:xs[2]-5,y:-5,z:0,w:10,d:10,h:90,tone:"dark"},{id:"o2b",x:xs[2]-55,y:-8,z:70,w:110,d:14,h:30,face:"정상 1.2km",fs:14,tone:"acc"},
          {id:"o3",x:xs[3]-5,y:-5,z:0,w:10,d:10,h:80,tone:"dark"},{id:"o3b",x:xs[3]-48,y:-8,z:62,w:96,d:14,h:30,face:"라마 1234",fs:14,tone:"sun"}], L=OLD.map((o,i)=>({id:"l"+i,x:xs[i],y:0,z:0,dy:56,text:o[0],tone:i===S.k?"sun":"mute"}));
        B.push(part("pad","sel",xs[S.k],0,{w:100,d:84,h:2,m:"sun"})); return {B,L,V:[[-300,-60,0],[300,60,110]]}; }}
    ]};
})();

const PEUTINGER=(()=>{
  const NAME=["냇가","돌다리","큰장","언덕성","바닷가"], REAL=[[-290,70],[-180,-20],[-60,60],[70,-70],[240,30]], K=8;
  const seg=(P,i)=>Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]), MI=REAL.slice(0,4).map((_,i)=>Math.round(seg(REAL,i)/K));
  const STRIP=NAME.map((_,i)=>[-280+i*140,0]);
  const sum=(a,b)=>MI.slice(Math.min(a,b),Math.max(a,b)).reduce((x,y)=>x+y,0);
  const SYM=[["작은 집","길가에서 쉬어 가는 곳(숙소나 역)이에요. 하루 길을 짜는 데 길잡이가 돼요."],["큰 도시","눈에 띄는 큰 그림이에요. 그림이 클수록 중요한 곳이었어요."],["숫자","다음 곳까지의 거리예요. 로마 마일 단위로 적었어요."],["파란 줄","강과 바다예요. 바다도 길쭉하게 줄여 그렸어요."]];
  const NEED=[["며칠 걸릴지 세어요","길 지도",3,1],["두 도시의 곧은 방향","모양 지도",1,3],["쉬어 갈 곳이 몇 곳인지","길 지도",3,2],["강이 어디로 흐르는지","모양 지도",1,3]];
  const MAPS=[["길 지도","순서와 숫자 거리만 남겨요. 길을 따라 걸을 때 편해요.",[3,2,0]],["모양 지도","거리와 모양을 비슷하게 그려요. 땅의 생김새를 볼 때 편해요.",[2,3,3]],["노선도","순서와 갈아탈 곳만 남겨요. 거리는 줄여요.",[3,0,0]]];
  const WIND=[[-280,80],[-180,-30],[-60,50],[40,-60],[150,30],[260,-90]], WL=WIND.slice(0,5).map((_,i)=>seg(WIND,i)), WT=WL.reduce((a,b)=>a+b), WS=(()=>{ let c=0; return WIND.map((_,i)=>{ const x=-300+(c/WT)*560; c+=WL[i]||0; return [x,0]; }); })();
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const home=(i,P,o={})=>part("wayfind4House","h"+i,P[0],P[1],{m:i===4?"white":"white",roof:i%2?"acc":"bad",...o});
  const miles=(P,u)=>P.slice(0,-1).map((p,i)=>({id:"mi"+i,x:(p[0]+P[i+1][0])/2,y:(p[1]+P[i+1][1])/2,z:4,dy:-50,text:u(i),tone:"mute"}));
  return {id:"peutinger",title:"로마 길 지도",sub:"거리는 맞고 모양은 틀려도 길 찾기엔 충분해요.",legend:EX,key:"포이팅거 로마 길 지도 노선도 거리 마일 두루마리 줄",
    init:()=>({step:0,mode:0,a:0,b:3,k:0,u:0,need:0,map:0,eq:0}),
    goals:[["길을 줄처럼 그린 지도",0],["길 위 숫자로 거리 구하기",1],["그림 기호 읽기",2],["굽은 길 펴 보기",3],["어떤 때 필요한 지도일까",4],["노선도와 같은 생각",5],["지도는 쓰임에 맞춰 줄여요",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["보는 방법",S.mode?"길 지도":"모양 지도",1],["전체 거리",MI.reduce((a,b)=>a+b)+"마일",0]];
      if(s===1){ const m=sum(S.a,S.b); return [["거리",m+"마일",0],["킬로미터",Math.round(m*1.48)+"km",1],["걸어서",Math.max(1,Math.ceil(m/20))+"일",1]]; }
      if(s===2) return [["읽은 기호",SYM[S.k][0],1]];
      if(s===3){ const t=S.u/10, P=WIND.map((p,i)=>mix(p,WS[i],t)), d=Math.hypot(P[5][0]-P[0][0],P[5][1]-P[0][1]); return [["길 길이",Math.round(WT/K)+"마일",0],["두 끝 사이 곧은 거리",Math.round(d/K)+"마일",1]]; }
      if(s===4) return [["더 알맞은 지도",NEED[S.need][1],1]];
      if(s===5) return [["역 간격",S.eq?"모두 같게":"실제 거리대로",1]];
      return [["고른 지도",MAPS[S.map][0],1]]; },
    steps:[
      {n:"줄로 그리기",k:"직접 해보기",h:"길을 줄처럼 펴서 그려요",legend:"도시 이름과 거리는 설명을 위한 예시예요.",
       b:`<p>옛 로마 사람들은 길을 따라 걷는 사람을 위해 <b>가늘고 긴 두루마리 지도</b>를 썼어요. 길을 줄처럼 펴 놓고 거리만 숫자로 적었어요.</p>`,
       c:S=>ctl(picks("보는 방법","mode",["모양 지도","길 지도"],S.mode))+`<p>${S.mode?"길이 한 줄로 펴졌어요. 모양은 달라져도 도시의 <b>순서와 사이 거리</b>는 그대로예요.":"실제 땅 모양에 가깝게 그렸어요. 길이 굽고 꺾여 순서가 한눈에 안 들어와요."}</p>`,
       r:`이런 지도로는 약 7m 길이의 두루마리 사본이 전해지고, 중세에 베껴 그린 것으로 알려져 있어요.`,
       scene:S=>{ const P=S.mode?STRIP:REAL, B=P.map((p,i)=>home(i,p)), L=[...B.map((b,i)=>under(b,NAME[i])),...(S.mode?miles(P,i=>MI[i]+""):[])];
        return {B,L,W:[{p:P.map(p=>[p[0],p[1],2]),tone:"solid"}],V:[[-320,-90,0],[310,100,60]]}; }},
      {n:"거리 더하기",k:"직접 해보기",h:"숫자를 더하면 길이가 나와요",
       b:`<p>두루마리 지도에는 칸마다 <b>거리 숫자</b>가 적혀 있어요. 가려는 구간의 숫자를 더하면 돼요.</p>`,
       c:S=>{ const m=sum(S.a,S.b), lo=Math.min(S.a,S.b), hi=Math.max(S.a,S.b); return ctl(picks("출발","a",NAME,S.a)+picks("도착","b",NAME,S.b))+`<p>${lo===hi?"같은 곳이에요. 다른 곳을 골라 보세요.":`${MI.slice(lo,hi).join(" + ")} = <b>${m}마일</b>(약 ${Math.round(m*1.48)}km). 하루 20마일을 걸으면 ${Math.ceil(m/20)}일이에요.`}</p>`; },
       r:`1로마 마일은 약 1.48km로 어림해요. 하루 20마일은 군대 행군을 바탕으로 한 어림값이에요.`,
       scene:S=>{ const lo=Math.min(S.a,S.b), hi=Math.max(S.a,S.b), B=STRIP.map((p,i)=>home(i,p,{m:i>=lo&&i<=hi?"sun":"white"})), me=part("person","me",STRIP[S.a][0]-6,-62,{m:"acc",w:24,d:24,h:40});
        return {B:[...B,me],L:[...B.map((b,i)=>under(b,NAME[i],{tone:i>=lo&&i<=hi?"sun":"mute"})),...miles(STRIP,i=>MI[i]+"").map((l,i)=>({...l,tone:i>=lo&&i<hi?"sun":"mute"}))],W:[{p:STRIP.map(p=>[p[0],p[1],2]),tone:"mute"},...(lo<hi?[{p:STRIP.slice(lo,hi+1).map(p=>[p[0],p[1],3]),tone:"sun",flow:go2(1.6,"sun",2)}]:[])],V:[[-320,-90,0],[310,60,60]]}; }},
      {n:"기호 읽기",k:"직접 해보기",h:"작은 그림에 뜻이 있어요",
       b:`<p>지도에는 글보다 <b>작은 그림 기호</b>가 많아요. 기호의 뜻을 알면 걷는 계획을 세울 수 있어요. 기호를 눌러 뜻을 봐요.</p>`,
       c:S=>ctl(picks("기호","k",SYM.map(x=>x[0]),S.k))+`<p>${SYM[S.k][1]}</p>`,
       r:`기호의 뜻은 사본마다 조금 다르게 읽는 부분이 있어요. 여기서는 널리 알려진 뜻만 소개해요.`,
       scene:S=>{ const xs=[-225,-75,75,225], B=[home(0,[xs[0],0],{roof:"bad"}),part("tower","tw",xs[1],0,{m:"white",icon:"star"}),{id:"nm",x:xs[2]-30,y:-18,z:0,w:60,d:36,h:30,face:"24",fs:20,tone:"sun"},part("pad","wt",xs[3],0,{w:110,d:40,h:6,m:"teal"})], sel=part("pad","sel",xs[S.k],0,{w:104,d:100,h:2,m:"sun"});
        B[0].id="h0"; return {B:[sel,...B],L:SYM.map((x,i)=>({id:"s"+i,x:xs[i],y:0,z:0,dy:58,text:x[0],tone:i===S.k?"sun":"mute"})),V:[[-300,-60,0],[300,60,120]]}; }},
      {n:"길 펴기",k:"직접 해보기",h:"굽은 길을 곧게 펴 봐요",legend:"길이는 설명을 위한 예시예요.",
       b:`<p>굽은 길을 곧게 펴면 두 끝 사이의 <b>곧은 거리</b>가 길 길이와 같아져요. 슬라이더로 펴 보세요.</p>`,
       c:S=>{ const t=S.u/10, P=WIND.map((p,i)=>mix(p,WS[i],t)), d=Math.hypot(P[5][0]-P[0][0],P[5][1]-P[0][1]), L=Math.round(WT/K), D=Math.round(d/K); return ctl(range("펴기","u",S.u,0,10,1,S.u*10+"%","굽은 길","곧은 줄"))+`<p>길 길이는 늘 <b>${L}마일</b>이에요. 두 끝 사이는 ${D}마일이고 ${S.u<10?`길이 ${(L/Math.max(1,D)).toFixed(1)}배 길어요.`:"이제 길이와 같아요."}</p>`; },
       r:`그래서 걷는 사람에게는 ‘직선거리’보다 길을 따라 잰 거리가 중요해요.`,
       scene:S=>{ const t=S.u/10, P=WIND.map((p,i)=>mix(p,WS[i],t)), B=P.map((p,i)=>i===0||i===5?home(i,p,{roof:i?"acc":"bad"}):part("pad","v"+i,p[0],p[1],{w:30,d:30,h:5,m:"sun"}));
        return {B,L:[under(B[0],"출발"),under(B[5],"도착")],W:[{p:P.map(p=>[p[0],p[1],2]),tone:"solid"}],V:[[-320,-110,0],[320,110,60]]}; }},
      {n:"쓰임 고르기",k:"직접 해보기",h:"어떤 때 이 지도가 좋을까요?",legend:"점수는 설명을 위한 예시예요.",
       b:`<p>길 지도가 늘 좋은 건 아니에요. 알고 싶은 것에 따라 <b>더 알맞은 지도</b>가 달라요. 하고 싶은 일을 골라 봐요.</p>`,
       c:S=>ctl(picks("알고 싶은 것","need",NEED.map(x=>x[0]),S.need))+`<p>이럴 때는 <b>${NEED[S.need][1]}</b>가 더 알맞아요. 길 지도 ${NEED[S.need][2]}점, 모양 지도 ${NEED[S.need][3]}점이에요.</p>`,
       scene:S=>{ const a=NEED[S.need][2], b=NEED[S.need][3], l=part("pad","pl",-150,0,{w:200,d:130,h:4,m:a>=b?"sun":"pad"}), r=part("pad","pr",150,0,{w:200,d:130,h:4,m:b>a?"sun":"pad"}),
          hs=[0,1,2].map(i=>part("wayfind4House","a"+i,-220+i*70,0,{w:44,d:40,h:44,roof:"acc"})), sc=[[90,-30],[190,10],[150,-40]].map(([x,y],i)=>part("wayfind4House","b"+i,x+20,y+20,{w:44,d:40,h:44,roof:"bad"}));
          return {B:[l,r,...hs,...sc],W:[{p:[[-220,0,5],[-150,0,5],[-80,0,5]],tone:"solid"}],L:[under(l,"길 지도",{tone:a>=b?"sun":"mute"}),under(r,"모양 지도",{tone:b>a?"sun":"mute"})],V:[[-280,-80,0],[280,80,70]]}; }},
      {n:"노선도",k:"직접 해보기",h:"지하철 노선도도 같은 생각이에요",
       b:`<p>지하철 <b>노선도</b>도 길을 줄처럼 그려요. 실제 거리가 달라도 역 사이를 같은 간격으로 그리면 순서와 갈아탈 곳이 한눈에 보여요.</p>`,
       c:S=>ctl(picks("역 간격","eq",["실제 거리대로","모두 같게"],S.eq))+`<p>${S.eq?"역 순서와 <b>갈아탈 역</b>이 또렷해요. 대신 역 사이가 실제로 얼마나 먼지는 알 수 없어요.":"실제 거리를 반영해 역 사이가 들쭉날쭉해요. 순서를 보기에는 덜 편해요."}</p>`,
       r:`도시 만들기 앱의 지하철, 인터넷 앱의 연결 그림도 이런 생각과 닮았어요.`,
       scene:S=>{ const lens=[70,150,90,170], cum=[0]; lens.forEach(l=>cum.push(cum.at(-1)+l)); const X=S.eq?[-270,-135,0,135,270]:cum.map(c=>-270+c/cum.at(-1)*540);
        const B=X.map((x,i)=>part("pad","st"+i,x,0,{w:30,d:30,h:6,m:i===2?"sun":"acc"})), cross=[-110,110].map((y,i)=>part("pad","tr"+i,X[2],y,{w:30,d:30,h:6,m:"violet"}));
        return {B:[...B,...cross],L:[above(B[2],"갈아타는 역",{tone:"sun"}),under(B[0],"처음"),under(B[4],"끝")],W:[{p:X.map(x=>[x,0,2]),tone:"acc"},{p:[[X[2],-110,2],[X[2],110,2]],tone:"solid"}],V:[[-300,-130,0],[300,130,40]]}; }},
      {n:"줄이는 지도",k:"직접 해보기",h:"지도는 쓰임에 맞춰 줄여요",legend:"점수는 설명을 위한 예시예요.",
       b:`<p>지도는 땅을 그대로 옮기지 못해요. 쓰임에 필요한 것만 남기고 줄여요. <b>순서, 거리, 모양</b> 중 무엇을 남기는지 봐요.</p>`,
       c:S=>ctl(picks("지도","map",MAPS.map(x=>x[0]),S.map))+`<p>${MAPS[S.map][1]}</p>`,
       r:`그래서 지도를 볼 때는 ‘무엇을 남기고 무엇을 줄였나’를 먼저 물어보면 좋아요.`,
       scene:S=>{ const v=MAPS[S.map][2], B=chart(v,{sp:140,w:80,d:70,unit:50,id:"kp",tone:i=>v[i]===0?"bad":"acc"}); return {B,L:[...B.map((b,i)=>above(b,v[i]+"/3",{tone:v[i]?"":"mute"})),...B.map((b,i)=>under(b,["순서","거리","모양"][i],{tone:"mute"}))],V:[[-200,-40,0],[200,40,170]]}; }}
    ]};
})();

const ROUTEPLAN=(()=>{
  const N=[["한양",-300,0],["충주",-150,-120],["청주",-150,120],["상주",0,-120],["대전",0,120],["대구",150,0],["동래",290,0]];
  // [한쪽, 다른쪽, 리, 위험(0~3), 쉬는 곳 수]  숫자는 모두 설명을 위한 예시예요.
  const E=[[0,1,230,1,4],[0,2,210,1,3],[1,3,160,3,2],[2,4,190,1,3],[2,3,190,2,2],[3,5,130,1,3],[4,5,180,1,4],[5,6,150,1,3]];
  const ENAME=E.map(e=>N[e[0]][0]+"-"+N[e[1]][0]), GOAL=["짧은 길","안전한 길","쉬는 곳 많은 길"], COND=["비가 와요 (강물이 불어요)","눈이 쌓였어요 (고개)","산적 소문이 있어요"];
  const blocked=(e,c)=>!!((c&1&&(e===3||e===4))||(c&2&&e===2)), dng=(e,c)=>E[e][3]+((c&4&&e===5)?3:0);
  const COST=[(e,c)=>E[e][2],(e,c)=>dng(e,c)*1000+E[e][2],(e,c)=>(5-E[e][4])*1000+E[e][2]];
  const dijk=(goal,c)=>{ const d=N.map(()=>1e12), pv=N.map(()=>-1), done=[], order=[]; d[0]=0;
    while(done.length<N.length){ let u=-1; N.forEach((_,i)=>{ if(!done.includes(i)&&(u<0||d[i]<d[u])) u=i; }); if(d[u]>=1e12) break; done.push(u); order.push([u,d[u]]);
      E.forEach((e,i)=>{ if(blocked(i,c)) return; const v=e[0]===u?e[1]:e[1]===u?e[0]:-1; if(v<0||done.includes(v)) return; const w=d[u]+COST[goal](i,c); if(w<d[v]){ d[v]=w; pv[v]=i; } }); }
    const path=[]; let n=6; if(d[6]>=1e12) return {path:[],nodes:[],order,ok:0};
    while(n!==0){ const i=pv[n]; path.unshift(i); n=E[i][0]===n?E[i][1]:E[i][0]; }
    const nodes=[0]; path.forEach(i=>{ const a=nodes.at(-1); nodes.push(E[i][0]===a?E[i][1]:E[i][0]); }); return {path,nodes,order,ok:1}; };
  const tot=(p,c)=>({li:p.reduce((a,i)=>a+E[i][2],0),dn:p.reduce((a,i)=>a+dng(i,c),0),inn:p.reduce((a,i)=>a+E[i][4],0)});
  const routes=mask=>{ let n=0; const go=(u,seen)=>{ if(u===6){ n++; return; } E.forEach((e,i)=>{ if(!(mask>>i&1)) return; const v=e[0]===u?e[1]:e[1]===u?e[0]:-1; if(v>=0&&!seen.includes(v)) go(v,[...seen,v]); }); }; go(0,[0]); return n; };
  const popcount=m=>m.toString(2).replace(/0/g,"").length;
  const pos=i=>[N[i][1],N[i][2]];
  // 이름표 자리: 마을 이름은 집 위(동래만 아래), 길 이름표는 길 위의 정해 둔 곳(ET)에 놓아 서로 겹치지 않게 해요.
  const ET=[.5,.85,.2,.7,.7,.85,.5,.5];
  const elab=(i,text,tone)=>{ const a=pos(E[i][0]), b=pos(E[i][1]), t=ET[i]; return {id:"el"+i,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,z:4,dy:-14,text,tone}; };
  const nlab=(b,i,tone="mute",text=N[i][0])=>(i===6?under:above)(b,text,{tone});
  const lineOf=(path,nodes)=>nodes.map(n=>[...pos(n),3]);
  // 하루 걷는 리 → 밤을 보낼 곳(길 위 거리)
  const sleeps=(path,nodes,day)=>{ const stops=[]; let c=0; path.forEach((ei,k)=>{ const L=E[ei][2], m=E[ei][4]; for(let j=1;j<=m;j++) stops.push(c+L*j/(m+1)); c+=L; stops.push(c); });
    const total=c, out=[]; let p=0; while(p+day<total){ const cand=stops.filter(s=>s>p&&s<=p+day); p=cand.length?Math.max(...cand):p+day; out.push(p); } return {total,out,days:out.length+1}; };
  const along=(path,nodes,s)=>{ let c=0; for(let k=0;k<path.length;k++){ const L=E[path[k]][2]; if(s<=c+L||k===path.length-1){ const t=Math.min(1,(s-c)/L), a=pos(nodes[k]), b=pos(nodes[k+1]); return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; } c+=L; } return pos(6); };
  const ferry=memo(iv=>{ const r=rng(7); let s=0; for(let i=0;i<200;i++) s+=r()*iv; return s/200; });
  const DETOUR=60/(70/10);
  const SEASON=[["여름",10],["겨울",7]], LOAD=[["가벼운 봇짐",3.5],["무거운 짐",2.5]], KM=384;
  const days=(s,l)=>Math.ceil(KM/(SEASON[s][1]*LOAD[l][1]));
  const houses=(S,o={})=>N.map((n,i)=>part("wayfind4House","n"+i,n[1],n[2],{m:i===0||i===6?"sun":"white",roof:i===0||i===6?"bad":"acc",...(o[i]||{})}));
  const edgeW=(S,kind)=>E.map((e,i)=>({p:[[...pos(e[0]),2],[...pos(e[1]),2]],tone:kind(i)}));
  const best=S=>dijk(S.goal,S.c);
  return {id:"route-plan",title:"여행길 짜기",sub:"갈 수 있는 길을 이어 놓고, 조건에 맞는 길을 골라요.",legend:EX,key:"여행 길 그래프 경로 최단 하루 거리 숙박 나루 한양 부산 동래 영남대로 길찾기",
    init:()=>({step:0,on:0,goal:0,c:0,day:70,iv:4,sea:0,load:0,t:0}),
    enter:S=>{ S.t=0; if(S.step!==2&&S.step!==3) S.c=0; },
    acts:{...Object.fromEntries(E.map((_,i)=>["e"+i,S=>{ S.on^=1<<i; }])),rain:S=>{ S.c^=1; },snow:S=>{ S.c^=2; },bandit:S=>{ S.c^=4; },next:S=>{ S.t=Math.min(N.length,S.t+1); },again:S=>{ S.t=0; }},
    goals:[["길을 이어 그래프 만들기",0],["짧은 길, 안전한 길, 쉬는 곳 많은 길",1],["조건이 바뀌면",2],["하루 거리로 숙박지 정하기",3],["나루에서 기다릴까, 돌아갈까",4],["한양에서 동래까지 걸리는 날",5],["길찾기 앱의 방법",6]],
    hud:S=>{ const s=S.step, r=best(S), t=tot(r.path,S.c);
      if(s===0) return [["이은 길",popcount(S.on)+" / "+E.length+"개",0],["한양에서 동래까지",routes(S.on)+"가지",1]];
      if(s===1||s===2) return r.ok?[["걷는 거리",t.li+"리",0],["위험",t.dn+"점",s===2&&S.c&4?1:0],["쉬는 곳",t.inn+"곳",0]]:[["갈 수 있는 길","없어요",1]];
      if(s===3){ if(!r.ok) return [["갈 수 있는 길","없어요",1]]; const q=sleeps(r.path,r.nodes,S.day); return [["하루",S.day+"리",0],["걸리는 날",q.days+"일",1],["밤",q.out.length+"번",0]]; }
      if(s===4){ const w=ferry(S.iv); return [["평균 기다림",w.toFixed(1)+"시간",1],["돌아가면",DETOUR.toFixed(1)+"시간",0]]; }
      if(s===5) return [["걸리는 날",days(S.sea,S.load)+"일",1],["하루 걷는 길",Math.round(SEASON[S.sea][1]*LOAD[S.load][1])+"km",0]];
      return [["확정한 곳",Math.min(S.t,N.length)+" / "+N.length,0],["가장 짧은 길","670리",S.t>=N.length?1:0]]; },
    steps:[
      {n:"길 잇기",k:"직접 해보기",h:"갈 수 있는 길을 이어 봐요",
       b:`<p>여행길은 마을과 마을을 잇는 길의 얽힌 그림이에요. 마을은 점, 길은 선이라서 이런 그림을 <b>그래프</b>라고 해요. 길을 하나씩 이어 봐요.</p>`,
       c:S=>ctl(`<div class="lb">이을 길</div><div class="picks">${E.map((e,i)=>`<button type="button" data-act="e${i}" aria-pressed="${!!(S.on>>i&1)}">${ENAME[i]}</button>`).join("")}</div>`)+`<p>한양에서 동래까지 갈 수 있는 길은 <b>${routes(S.on)}가지</b>예요. ${routes(S.on)?"길을 더 이으면 고를 수 있는 길이 늘어나요.":"끊긴 곳이 있으면 갈 수 없어요."}</p>`,
       r:`지도 앱도 이런 그래프로 길을 다뤄요. 길이 이어져 있어야 갈 수 있어요.`,
       scene:S=>{ const B=houses(S), L=[...B.map((b,i)=>nlab(b,i)),...E.map((e,i)=>S.on>>i&1?elab(i,e[2]+"리","mute"):null).filter(Boolean)];
        return {B,L,W:edgeW(S,i=>S.on>>i&1?"acc":"mute"),V:[[-340,-150,0],[340,150,60]]}; }},
      {n:"길 고르기",k:"직접 해보기",h:"무엇이 가장 중요해요?",
       b:`<p>길이 여러 개면 <b>무엇을 아끼는지</b>에 따라 고르는 길이 달라져요. 거리, 안전, 쉬는 곳 중 하나를 골라 봐요.</p>`,
       c:S=>{ const r=best(S), t=tot(r.path,S.c); return ctl(picks("중요한 것","goal",GOAL,S.goal))+`<p>${r.nodes.map(n=>N[n][0]).join(" → ")}<br>${t.li}리, 위험 ${t.dn}점, 쉬는 곳 ${t.inn}곳이에요.</p>`; },
       r:`위험과 쉬는 곳 점수는 예시예요. 컴퓨터는 이런 값을 한 줄의 ‘값’으로 바꿔 가장 값이 낮은 길을 찾아요.`,
       scene:S=>{ const r=best(S), on=new Set(r.path), B=houses(S), pl=lineOf(r.path,r.nodes);
        return {B,L:[...B.map((b,i)=>nlab(b,i,r.nodes.includes(i)?"sun":"mute")),...r.path.map(i=>elab(i,E[i][2]+"리","sun"))],W:[...edgeW(S,i=>"mute").filter((_,i)=>!on.has(i)),{p:pl,tone:"sun",flow:go2(2,"sun",3)}],V:[[-340,-150,0],[340,150,60]]}; }},
      {n:"조건이 바뀌면",k:"직접 해보기",h:"비, 눈, 소문이 길을 바꿔요",
       b:`<p>길이 늘 열려 있는 건 아니에요. 비가 와서 강을 못 건너거나, 눈 쌓인 고개가 막히거나, 산적 소문이 돌면 계획을 <b>다시 짜야</b> 해요.</p>`,
       c:S=>{ const r=best(S); return ctl(`<div class="lb">오늘의 조건</div><div class="picks">${COND.map((t,i)=>`<button type="button" data-act="${["rain","snow","bandit"][i]}" aria-pressed="${!!(S.c>>i&1)}">${t}</button>`).join("")}</div>`+picks("중요한 것","goal",GOAL,S.goal))+`<p>${r.ok?`고른 길: ${r.nodes.map(n=>N[n][0]).join(" → ")}`:"갈 수 있는 길이 없어요. <b>오늘은 쉬는 게 좋아요.</b>"}</p>`; },
       r:`옛 사람도 길을 떠나기 전 날씨와 소문을 물었어요. 조건이 바뀌면 같은 마음으로 다른 길을 골라요.`,
       scene:S=>{ const r=best(S), on=new Set(r.path), B=houses(S), L=B.map((b,i)=>nlab(b,i,r.nodes.includes(i)?"sun":"mute"));
        E.forEach((e,i)=>{ if(blocked(i,S.c)) L.push(elab(i,"막힘","bad")); else if(S.c&4&&i===5) L.push(elab(i,"위험","bad")); });
        return {B,L,W:[...edgeW(S,i=>blocked(i,S.c)?"bad":"mute").filter((_,i)=>blocked(i,S.c)||!on.has(i)),...(r.ok?[{p:lineOf(r.path,r.nodes),tone:"sun",flow:go2(2,"sun",3)}]:[])],V:[[-340,-150,0],[340,150,60]]}; }},
      {n:"하루 거리",k:"직접 해보기",h:"밤은 쉬는 곳에서 보내요",legend:"리와 쉬는 곳 수는 설명을 위한 예시예요.",
       b:`<p>하루에 걸을 수 있는 길은 정해져 있어요. 해가 지기 전에 <b>쉬는 곳</b>에 닿아야 해서, 하루 거리에 못 미쳐도 거기서 묵어요.</p>`,
       c:S=>{ const r=best(S); if(!r.ok) return ctl(range("하루 거리","day",S.day,50,100,10,S.day+"리","짧게","길게"))+`<p>이 조건에서는 길이 없어요. 앞 단계에서 조건을 바꿔 보세요.</p>`; const q=sleeps(r.path,r.nodes,S.day); return ctl(range("하루 거리","day",S.day,50,100,10,S.day+"리","짧게","길게"))+`<p>${q.total}리를 하루 ${S.day}리로 걸으면 <b>${q.days}일</b>, 밤은 ${q.out.length}번 묵어요.</p>`; },
       r:`바로 앞 단계에서 고른 길과 조건을 그대로 써요. 하루를 길게 잡아도 쉬는 곳이 없으면 더 못 가요.`,
       scene:S=>{ const r=best(S), B=houses(S); if(!r.ok) return {B,L:B.map((b,i)=>nlab(b,i)),V:[[-340,-150,0],[340,150,60]]}; const q=sleeps(r.path,r.nodes,S.day), sp=q.out.map((s,i)=>{ const p=along(r.path,r.nodes,s); return part("pad","sl"+i,p[0],p[1],{w:22,d:22,h:6,m:"violet"}); });
        return {B:[...B,...sp],L:[...B.map((b,i)=>nlab(b,i,r.nodes.includes(i)?"sun":"mute")),...(sp.length?[above(sp[0],"첫 밤",{tone:"sun",dy:-34})]:[])],W:[{p:lineOf(r.path,r.nodes),tone:"sun"}],V:[[-340,-150,0],[340,150,60]]}; }},
      {n:"나루 기다림",k:"직접 해보기",h:"배를 기다릴까, 돌아갈까요?",legend:"배 간격과 돌아가는 길은 설명을 위한 예시예요.",
       b:`<p>강에는 다리 대신 <b>나루</b>가 있었어요. 배는 정해진 간격으로 와서, 언제 도착하든 평균 간격의 절반쯤 기다려요. 돌아가는 길은 60리쯤 더 걸린다고 해요.</p>`,
       c:S=>{ const w=ferry(S.iv); return ctl(range("배가 오는 간격","iv",S.iv,1,24,1,S.iv+"시간","자주","드물게"))+`<p>평균 <b>${w.toFixed(1)}시간</b> 기다려요(모의 200명). 돌아가면 ${DETOUR.toFixed(1)}시간이라 ${w<DETOUR?"기다리는 쪽이 빨라요":"돌아가는 쪽이 빨라요"}.</p>`; },
       r:`하루 70리를 10시간 걷는다고 보고 계산했어요. 비 오는 날 강물이 불면 배가 쉬기도 해서 기다림이 길어져요.`,
       scene:S=>{ const w=ferry(S.iv), bar=chart([w,DETOUR],{x:150,sp:90,w:56,d:50,unit:150/24,id:"fb",tone:i=>i===0?(w<DETOUR?"acc":"sun"):(w<DETOUR?"sun":"acc"),min:3}), l=part("pad","bk0",-270,0,{w:90,d:150,h:5}), rv=part("pad","rv",-150,0,{w:110,d:200,h:2,m:"teal"}), r=part("pad","bk1",-30,0,{w:90,d:150,h:5}), me=part("person","me",-270,0,{m:"acc"}), boat={id:"bt",x:-198,y:-30,z:3,w:96,d:44,h:14,tone:"dark"};
        return {B:[l,rv,r,boat,me,...bar],L:[under(l,"우리 쪽"),above(bar[0],`기다림 ${w.toFixed(1)}시간`,{tone:w<DETOUR?"sun":"mute"}),under(bar[1],`돌아가기 ${DETOUR.toFixed(1)}시간`,{tone:w<DETOUR?"mute":"sun"}),under(rv,"나루")],W:[{p:[[-270,-90,2],[-270,-130,2],[-30,-130,2],[-30,-90,2]],tone:"mute"}],V:[[-330,-140,0],[240,110,160]]}; }},
      {n:"걸리는 날",k:"직접 해보기",h:"한양에서 동래까지는 며칠?",legend:"거리와 걷는 시간은 설명을 위한 예시예요.",
       b:`<p>한양에서 동래(지금의 부산)까지는 약 천 리, 대략 <b>384km</b>로 쳐요. 하루에 걷는 길은 해의 길이와 짐에 따라 달라요.</p>`,
       c:S=>ctl(picks("계절","sea",SEASON.map(x=>x[0]),S.sea)+picks("짐","load",LOAD.map(x=>x[0]),S.load))+`<p>하루 ${SEASON[S.sea][1]}시간 × 시속 ${LOAD[S.load][1]}km ≈ ${Math.round(SEASON[S.sea][1]*LOAD[S.load][1])}km. ${KM}km를 가면 <b>${days(S.sea,S.load)}일</b>이에요.</p>`,
       r:`걷는 시간은 쉬는 시간을 뺀 값이에요. 옛 기록에서는 보름쯤 걸렸다고 전해져요.`,
       scene:S=>{ const v=[0,1].flatMap(s=>[0,1].map(l=>days(s,l))), B=chart(v,{sp:150,w:70,d:60,unit:7,id:"dy",tone:i=>i===S.sea*2+S.load?"sun":"acc"}), nm=["여름·가벼움","여름·무거움","겨울·가벼움","겨울·무거움"];
        return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${nm[i]} ${v[i]}일`,{tone:i===S.sea*2+S.load?"sun":"mute"})),V:[[-200,-40,0],[200,40,170]]}; }},
      {n:"길찾기 앱",k:"직접 해보기",h:"컴퓨터는 가까운 곳부터 확정해요",legend:"가장 짧은 길을 찾는 방법이에요.",
       b:`<p>길찾기 앱은 출발지에서 <b>가까운 곳부터 차례로</b> 거리를 확정해요. 한 칸씩 따라가 봐요. 자세한 방법은 알고리즘 앱에서 이어져요.</p>`,
       c:S=>{ const o=dijk(0,0).order, t=Math.min(S.t,o.length), last=t?o[t-1]:null; return ctl(act("next",S.t>=N.length?"끝났어요":"다음 칸")+act("again","처음부터",1))+`<p>${last?`${t}번째로 확정한 곳은 <b>${N[last[0]][0]}</b>예요. 한양에서 <b>${last[1]}리</b>예요.`:"출발지 한양은 거리 0리로 시작해요."}${S.t>=N.length?" 동래까지 가장 짧은 길은 670리예요.":""}</p>`; },
       r:`이런 방법의 이름은 다익스트라 알고리즘이에요. 도로가 아주 많아도 같은 방식으로 풀어요.`,
       scene:S=>{ const o=dijk(0,0).order, t=Math.min(S.t,o.length), set=new Set(o.slice(0,t).map(x=>x[0])), B=N.map((n,i)=>part("wayfind4House","n"+i,n[1],n[2],{m:set.has(i)?"sun":"white",roof:set.has(i)?"bad":"acc"})), r=dijk(0,0);
        const dist=new Map(o.slice(0,t)), L=B.map((b,i)=>above(b,dist.has(i)?`${N[i][0]} ${dist.get(i)}리`:N[i][0],{tone:set.has(i)?"sun":"mute"}));
        return {B,L,W:[...edgeW(S,()=>"mute"),...(t>=N.length?[{p:lineOf(r.path,r.nodes),tone:"sun",flow:go2(2,"sun",3)}]:[])],V:[[-340,-150,0],[340,150,90]]}; }}
    ]};
})();

const ROADUNIT=(()=>{
  const ROMAN=1.48, MILE=1.609344, NM=1.852, RI=[["한국의 리",.3927],["중국의 리",.5],["일본의 리",3.927]];
  const f1=v=>v>=100?num(v):v>=10?(Math.round(v*10)/10).toString():(Math.round(v*100)/100).toString();
  const km=v=>f1(v)+"km";
  const DAYS=[1,2,3,5];
  return {id:"road-unit",title:"리와 마일, 옛 거리 단위",sub:"같은 거리도 이름이 다르면 숫자가 달라요.",legend:EX,key:"리 마일 십리 오리 하룻길 단위 변환 걸음 수레바퀴 해리 거리 단위",
    init:()=>({step:0,st:74,n:5,u:0,li:10,km:40,day:30,di:1,dia:30,rot:200,m:50}),
    goals:[["천 걸음에서 나온 마일",0],["나라마다 다른 리",1],["십 리와 오 리",2],["단위 바꿔 보기",3],["하룻길이라는 말",4],["바퀴 돈 수로 재기",5],["마일이 세 가지",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["한 걸음",S.st+"cm",0],["2,000걸음",km(S.st*2000/100000),1],["로마 마일","1.48km",0]];
      if(s===1) return [[S.n+"리",km(S.n*RI[S.u][1]),1],["고른 단위",RI[S.u][0],0]];
      if(s===2){ const k=S.li*RI[0][1]; return [[S.li+"리",km(k),0],["걸어서",Math.round(k/4*60)+"분",1]]; }
      if(s===3) return [["거리",S.km+"km",0],["한국 리",f1(S.km/RI[0][1])+"리",1]];
      if(s===4) return [[DAYS[S.di]+"일 길",km(DAYS[S.di]*S.day),0],["한국 리",f1(DAYS[S.di]*S.day/RI[0][1])+"리",1]];
      if(s===5){ const m=Math.PI*S.dia/100*S.rot; return [["잰 거리",num(m)+"m",1],["1리는",Math.round(RI[0][1]*1000)+"m",0]]; }
      return [[S.m+"마일","세 가지 길이",1]]; },
    steps:[
      {n:"천 걸음",k:"직접 해보기",h:"마일은 ‘천 걸음’에서 왔어요",legend:"걸음 길이는 설명을 위한 예시예요.",
       b:`<p>로마 사람들은 길 위에서 왼발, 오른발 한 쌍을 한 <b>걸음(파수스)</b>이라 세고, 천 번 걸은 거리를 <b>마일</b>이라 불렀어요. 로마 마일은 약 1.48km예요.</p>`,
       c:S=>{ const v=S.st*2000/100000; return ctl(range("한 걸음 길이","st",S.st,60,90,2,S.st+"cm","짧게","길게"))+`<p>2,000걸음을 걸으면 <b>${km(v)}</b>예요. 걸음이 사람마다 달라서 이 길이를 <b>정해서</b> 쓰게 됐어요. 74cm일 때가 로마 마일이에요.</p>`; },
       r:`한 걸음이 길면 마일이 길어져요. 단위는 모두가 같은 길이로 쓰려고 고정한 약속이에요.`,
       scene:S=>{ const v=S.st*2000/100000, B=chart([v,ROMAN],{x:-90,sp:180,w:80,d:70,unit:90,id:"rm",tone:i=>i?"acc":"sun"}), me=part("person","me",-280,0,{m:"acc"});
        return {B:[me,...B],L:[above(B[0],`내 천 걸음 ${km(v)}`,{tone:"sun"}),under(B[1],`로마 마일 ${km(ROMAN)}`),under(me,"걷는 사람")],V:[[-300,-50,0],[100,50,170]]}; }},
      {n:"리의 길이",k:"직접 해보기",h:"리는 나라마다 길이가 달라요",
       b:`<p>동아시아에서는 거리를 <b>리</b>로 셌어요. 한자는 같아도 오늘날 쓰는 길이는 한국, 중국, 일본이 모두 달라요. 같은 숫자를 단위만 바꿔 봐요.</p>`,
       c:S=>ctl(range("거리","n",S.n,1,20,1,S.n+"리","1리","20리")+picks("어느 나라 리","u",RI.map(x=>x[0]),S.u))+`<p>${S.n}리는 <b>${km(S.n*RI[S.u][1])}</b>예요. 일본의 리는 한국의 리보다 열 배쯤 길어요.</p>`,
       r:`옛날에는 같은 나라에서도 시대마다 리의 길이가 달랐어요. 여기 숫자는 오늘날 쓰는 값이에요.`,
       scene:S=>{ const v=RI.map(x=>S.n*x[1]), B=chart(v,{sp:160,w:70,d:60,unit:160/78.5,id:"ri",tone:i=>i===S.u?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,km(v[i]),{tone:i===S.u?"sun":"mute"})),...B.map((b,i)=>under(b,RI[i][0],{tone:i===S.u?"sun":"mute"}))],V:[[-200,-40,0],[200,40,170]]}; }},
      {n:"십 리 오 리",k:"직접 해보기",h:"십 리는 걸어서 한 시간쯤이에요",
       b:`<p>조선 시대 길에는 <b>오 리</b>마다 작은 표지, <b>십 리</b>마다 큰 표지를 세웠다고 해요. 한국 리로 십 리는 약 3.9km예요.</p>`,
       c:S=>{ const k=S.li*RI[0][1]; return ctl(range("걸은 거리","li",S.li,0,30,5,S.li+"리","0리","30리"))+`<p>${S.li}리는 ${km(k)}예요. 시속 4km로 걸으면 <b>${Math.round(k/4*60)}분</b>쯤이라서, 십 리는 한 시간 걸음이에요.</p>`; },
       r:`시속 4km는 쉬지 않고 평지를 걷는 속도의 어림값이에요. 짐이 있거나 산길이면 더 걸려요.`,
       scene:S=>{ const B=[0,1,2,3,4,5,6].map(i=>part("wayfind4Post","p"+i,-270+i*90,-50,{kind:0,fc:i%2===0?1:0,paint:i%2===0?1:0,h:i%2===0?100:60,w:i%2===0?40:26,d:i%2===0?30:20})), me=part("person","me",-270+S.li*18,18,{m:"acc"});
        return {B:[part("pad","rd",0,10,{w:620,d:34,h:2,m:"card"}),...B,me],L:[...B.filter((_,i)=>i%2===0).map((b,i)=>above(b,`${i*10}리`,{tone:"mute"})),above(me,`${S.li}리`,{tone:"sun"})],V:[[-320,-90,0],[320,40,120]]}; }},
      {n:"바꿔 보기",k:"직접 해보기",h:"같은 거리를 다른 단위로",
       b:`<p>길이 같아도 단위가 다르면 숫자가 달라요. 거리를 정하고 <b>환산</b>해 봐요. 단위가 작을수록 숫자는 커져요.</p>`,
       c:S=>{ const k=S.km; return ctl(range("거리","km",k,5,100,5,k+"km","5km","100km"))+table(["단위","숫자"],[["영국·미국 마일",f1(k/MILE)],["로마 마일",f1(k/ROMAN)],["한국 리",f1(k/RI[0][1])],["일본 리",f1(k/RI[2][1])]]); },
       scene:S=>{ const v=[MILE,ROMAN,RI[0][1],RI[2][1]].map(u=>S.km/u), nm=["마일","로마 마일","한국 리","일본 리"], B=chart(v,{sp:150,w:70,d:60,unit:150/254,id:"cv",tone:i=>i===2?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,f1(v[i]),{tone:i===2?"sun":"mute"})),...B.map((b,i)=>under(b,nm[i],{tone:i===2?"sun":"mute"}))],V:[[-230,-40,0],[230,40,170]]}; }},
      {n:"며칠 길",k:"직접 해보기",h:"‘이틀 길’도 단위였어요",legend:"하루 걷는 거리는 설명을 위한 예시예요.",
       b:`<p>옛 사람들은 걸리는 날로도 거리를 말했어요. <b>하룻길, 이틀 길</b>처럼요. 쉽지만 걷는 사람과 길에 따라 길이가 달라져요.</p>`,
       c:S=>{ const d=DAYS[S.di], k=d*S.day; return ctl(range("하루 걷는 길","day",S.day,20,40,5,S.day+"km","20km","40km")+picks("며칠 길","di",DAYS.map(x=>x+"일"),S.di))+`<p>${d}일 길은 <b>${k}km</b>, 한국 리로 약 ${Math.round(k/RI[0][1])}리예요. 하루 걷는 길이 달라지면 같은 ‘${d}일 길’도 달라져요.</p>`; },
       scene:S=>{ const d=DAYS[S.di], B=seq(d+1,i=>part("wayfind4House","d"+i,-290+i*580/d,0,{w:44,d:40,h:44,m:i===d?"sun":"white",roof:i===0?"bad":"acc"}));
        return {B:[part("pad","rd",-10,0,{w:620,d:30,h:2,m:"card"}),...B],L:B.map((b,i)=>(i%2?above:under)(b,i?`${i}일째 ${i*S.day}km`:"출발",{tone:i===d?"sun":"mute"})),V:[[-320,-50,0],[330,50,60]]}; }},
      {n:"바퀴로 재기",k:"직접 해보기",h:"바퀴 돈 수로 거리를 재요",legend:"바퀴 크기와 돈 수는 설명을 위한 예시예요.",
       b:`<p>수레바퀴는 한 번 돌 때 <b>지름×3.14</b>만큼 굴러요. 돈 횟수를 세면 거리가 나와요. 옛 기록에는 이런 수레(기리고차)가 나와요. 자세한 건 재고 다는 법 앱에서 이어요.</p>`,
       c:S=>{ const m=Math.PI*S.dia/100*S.rot; return ctl(range("바퀴 지름","dia",S.dia,30,100,10,S.dia+"cm","작게","크게")+range("바퀴가 돈 수","rot",S.rot,50,500,10,S.rot+"번","50번","500번"))+`<p>${S.dia}cm × 3.14 × ${S.rot}번 = <b>${num(m)}m</b>예요. 1리(약 393m)를 재려면 바퀴가 ${Math.round(393/(Math.PI*S.dia/100))}번 돌아야 해요.</p>`; },
       r:`바퀴가 미끄러지거나 길이 울퉁불퉁하면 오차가 생겨요. 그래서 평평한 길에서 쟀어요.`,
       scene:S=>{ const m=Math.PI*S.dia/100*S.rot, mx=Math.max(m,393), B=chart([m,393],{x:130,sp:110,w:70,d:60,unit:150/mx,id:"wh",tone:i=>i?"acc":"sun"}), s=S.dia*1.1;
        return {B:[{...WHEEL,id:"wheel",x:-250,y:-8,z:0,w:s,d:16,h:s,tone:"dark"},...B],L:[above(B[0],`잰 거리 ${num(m)}m`,{tone:"sun"}),under(B[1],"1리 393m"),{id:"wl",x:-250+s/2,y:0,z:0,dy:s*.6+26,text:`지름 ${S.dia}cm`,tone:"mute"}],V:[[-300,-40,0],[230,40,170]]}; }},
      {n:"마일 셋",k:"직접 해보기",h:"같은 ‘마일’이 세 가지예요",
       b:`<p>마일은 로마의 천 걸음에서 왔지만 지금은 <b>길이가 세 가지</b>예요. 육지의 마일(약 1.61km), 바다와 하늘의 해리(1.852km), 옛 로마 마일이에요.</p>`,
       c:S=>ctl(range("거리","m",S.m,10,100,10,S.m+"마일","10","100"))+`<p>${S.m}마일은 육지에서 ${km(S.m*MILE)}, 바다의 해리로 ${km(S.m*NM)}, 로마 마일로 ${km(S.m*ROMAN)}예요. 어느 ‘마일’인지 확인해야 해요.</p>`,
       r:`그래서 비행기와 배는 해리를, 자동차 도로는 마일이나 km를 써요. 단위 이름만 보고 짐작하지 말아요.`,
       scene:S=>{ const v=[ROMAN,MILE,NM].map(u=>S.m*u), B=chart(v,{sp:160,w:70,d:60,unit:150/185.2,id:"ml",tone:i=>i===1?"sun":"acc"}), nm=["로마 마일","육지 마일","해리"]; return {B,L:[...B.map((b,i)=>above(b,km(v[i]),{tone:i===1?"sun":"mute"})),...B.map((b,i)=>under(b,nm[i],{tone:i===1?"sun":"mute"}))],V:[[-200,-40,0],[200,40,170]]}; }}
    ]};
})();

const LOSTRULE=(()=>{
  const SIT=[["해가 지고 있어요","멈춰요","해가 지면 더 헤매요. 바람을 막는 안전한 곳에서 기다리며 도움을 청해요."],["표시를 방금 놓쳤어요","되짚어요","몇 분 안에 알았다면 마지막으로 본 표시까지 왔던 길을 되짚어요."],["안개가 짙어요","멈춰요","앞이 안 보이면 움직일수록 더 헤매요. 안개가 걷힐 때까지 기다려요."],["다친 사람이 있어요","멈춰요","다친 사람 곁에 머물며 119에 알려요. 혼자 길을 찾으러 떠나지 않아요."]];
  const LM=["물레방아","큰 바위","돌다리","갈림길","느티나무"], BACK=[...LM].reverse();
  // 보기는 늘 다섯 개예요(정답 자리는 차례마다 달라요). 다 맞힌 뒤에 누르면 처음부터 다시 해요.
  const opts=S=>BACK.map((_,i)=>BACK[(i*3+2*S.bk+1)%5]);
  const METHOD=["높은 곳에 올라 봐요","물길을 따라가요"], WEATHER=[["맑아요",20],["안개가 껴요",.2],["비가 와요",1]];
  const ADV=[[["올라가면 멀리 마을과 길이 보여요. 낮고 완만한 언덕만 올라요.",1],["올라도 안 보여요. 오르다 더 헤매니 <b>하지 마요.</b>",0],["젖은 바위는 미끄러워요. <b>오르지 말고</b> 안전한 곳에서 기다려요.",0]],[["물은 아래로 흘러 마을 쪽으로 이어질 때가 많아요. 폭포와 절벽 앞에서는 돌아서요.",1],["물소리는 따라갈 수 있지만 발밑이 안 보여요. <b>가지 않는 게 좋아요.</b>",0],["비가 오면 물이 갑자기 불어요. <b>물가에 가지 마요.</b>",0]]];
  const SIG=["호루라기","연기","손전등 불빛","밝은 천"], TIME=["낮","밤"], SCORE=[[3,3],[3,0],[0,3],[2,0]];
  const SIGT=["소리는 능선 너머까지 닿아요. 세 번씩 반복해요.","낮에 멀리서 보여요. 불은 꼭 필요할 때만 맨땅에서 피워요.","어두울수록 멀리 보여요. 세 번 깜박여요.","트인 곳에서 흔들면 낮에 눈에 띄어요."];
  const MODE=[["화면을 계속 켜 둬요",25],["화면을 끄고 가끔 확인해요",4],["비행기 모드로 두고 가끔 켜요",1.5]];
  const hm=t=>{ const h=Math.floor(t), m=Math.round((t-h)*60); return (h%24)+"시"+(m?" "+m+"분":""); };
  const walk=memo((noise,guide)=>{ const r=rng(21), P=[[-280,0]]; let h=0, x=-280, y=0; for(let i=0;i<150;i++){ h+=(noise*(r()-.5)*2+.45)*Math.PI/180; if(guide) h*=.7; x+=Math.cos(h)*3.6; y+=Math.sin(h)*3.6; P.push([x,y]); } return P; });
  const tree=(id,x,y,h=60)=>[{id:id+"t",...CYL,x:x-8,y:y-8,z:0,w:16,d:16,h,tone:"dark"},{id:id+"c",...CYL,x:x-34,y:y-34,z:h,w:68,d:68,h:34,tone:"acc"}];
  const lmPart=(i,x,y)=>[part("wayfind4House","lm0",x,y,{w:50,d:44,h:50,roof:"acc"}),part("wayfind4Cairn","lm1",x,y,{w:50,d:44,h:36,rocks:2}),part("pad","lm2",x,y,{w:80,d:40,h:5,m:"teal"}),part("wayfind4Post","lm3",x,y,{fc:0,h:60,w:26,d:20}),null][i];
  return {id:"lost-rule",title:"길을 잃었을 때",sub:"당황하지 말고 멈춰서 생각하는 것이 먼저예요.",legend:EX,key:"길을 잃었을 때 조난 멈추기 되짚기 높은 곳 물길 맴돌기 호루라기 119 안전",
    init:()=>({step:0,sit:0,bk:0,miss:0,g:-1,me:0,wx:0,noise:2,guide:0,sig:0,tm:0,mode:1,bat:60,sun:18,ret:3}),
    enter:S=>{ S.bk=0; S.miss=0; S.g=-1; },
    changed:(S,k)=>{ if(k!=="g") return; if(S.bk>=5){ S.bk=0; S.miss=0; S.g=-1; return; } const a=opts(S)[S.g], ok=a===BACK[S.bk]; S.g=-1; if(ok) S.bk++; else S.miss++; },
    goals:[["멈출까 움직일까",0],["왔던 길 기억하기",1],["높은 곳과 물길",2],["같은 자리를 도는 까닭",3],["신호로 알리기",4],["오늘 쓸 수 있는 방법",5],["떠나기 전에 준비해요",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["상황",SIT[S.sit][0],0],["먼저 할 일",SIT[S.sit][1],1]];
      if(s===1) return [["되짚은 표지",S.bk+" / 5",1],["틀린 횟수",S.miss+"번",0]];
      if(s===2){ const v=Math.min(Math.round(3.57*Math.sqrt(31.6)*10)/10,WEATHER[S.wx][1]); return [["높은 곳에서 보이는 거리",v+"km",0],["판단",ADV[S.me][S.wx][1]?"해 볼 만해요":"하지 마요",1]]; }
      if(s===3){ const P=walk(S.noise,S.guide), e=P.at(-1); return [["걸은 거리","1.5km",0],["처음 방향으로 간 거리",Math.max(0,Math.round((e[0]+280)/540*150))*10+"m",0],["목적지까지",Math.round(Math.hypot(260-e[0],e[1])/540*1500)+"m",1]]; }
      if(s===4) return [["신호",SIG[S.sig],0],["보이는 정도",SCORE[S.sig][S.tm]+" / 3",1]];
      if(s===5) return [["버티는 시간",Math.round(S.bat/MODE[S.mode][1]*10)/10+"시간",1],["방법",MODE[S.mode][0],0]];
      return [["돌아서는 시각",hm(S.sun-S.ret-1),1],["여유","1시간",0]]; },
    steps:[
      {n:"멈출까 갈까",k:"직접 해보기",h:"먼저 멈추고 생각해요",
       b:`<p>길을 잃었다고 느끼면 가장 먼저 <b>멈춰요</b>. 숨을 고르고, 생각하고, 둘러보고, 계획해요. 상황에 따라 멈출지 되짚을지 달라져요.</p>`,
       c:S=>ctl(picks("상황","sit",SIT.map(x=>x[0]),S.sit))+`<p>먼저 <b>${SIT[S.sit][1]}</b>. ${SIT[S.sit][2]}</p>`,
       r:`길을 잃은 사람이 움직이다 더 멀리 가 버리는 일이 많아서, 구조하는 쪽에서도 ‘멈추기’를 먼저 권해요.`,
       scene:S=>{ const stay=SIT[S.sit][1]==="멈춰요", me=part("person","me",0,0,{m:"acc"}), a=part("pad","go",-170,0,{w:110,d:110,h:4,m:stay?"pad":"sun"}), b=part("pad","stay",170,0,{w:110,d:110,h:4,m:stay?"sun":"pad"}), B=[a,b,me];
        if(S.sit===2) B.push({id:"fog",x:-120,y:-130,z:0,w:240,d:260,h:70,tone:"ghost"}); if(S.sit===3) B.push(part("person","hurt",60,40,{m:"bad",w:30,d:30,h:44}));
        return {B,L:[under(a,"왔던 길 되짚기",{tone:stay?"mute":"sun"}),under(b,"멈추고 기다리기",{tone:stay?"sun":"mute"}),above(me,"나",{tone:"mute"})],W:[{p:[[-14,0,2],[-100,0,2]],tone:stay?"mute":"sun",arrow:1},{p:[[14,0,2],[100,0,2]],tone:stay?"sun":"mute",arrow:1}],V:[[-260,-130,0],[260,130,90]]}; }},
      {n:"왔던 길",k:"직접 해보기",h:"큰 표지 순서를 거꾸로 떠올려요",
       b:`<p>길을 걸을 때 눈에 띄는 <b>큰 표지</b>의 순서를 외워 두면 되짚을 수 있어요. 갈 때는 1번부터 5번이었어요. 돌아갈 때 <b>처음 만나는 표지</b>는 무엇일까요?</p>`,
       c:S=>{ const o=opts(S); return ctl(picks(S.bk>=5?"다시 해 보려면 아무거나":"다음에 만날 표지","g",o,-1))+`<p>${S.bk>=5?"모두 거꾸로 짚어서 돌아왔어요!":S.miss?`아니에요. 갈 때 마지막에 본 것이 돌아갈 때는 처음이에요. (틀린 횟수 ${S.miss}번)`:"갈 때의 마지막 표지가 돌아갈 때는 처음 만나는 표지예요."}</p>`; },
       r:`사진을 찍어 두거나 큰 표지를 마음속에 이름 붙여 두면 더 잘 기억돼요.`,
       scene:S=>{ const xs=[-240,-120,0,120,240], B=[];
        LM.forEach((n,i)=>{ const p=lmPart(i,xs[i],0); if(i===4) B.push(...tree("lm4",xs[i],0)); else B.push(p); });
        const at=S.bk?xs[LM.indexOf(BACK[S.bk-1])]:310, me=part("person","me",at,S.bk?-56:0,{m:"acc"}); B.push(part("pad","rd",0,0,{w:640,d:22,h:1,m:"card"}),me);
        return {B,L:LM.map((n,i)=>({id:"ln"+i,x:xs[i],y:0,z:0,dy:i%2?-74:64,text:`${i+1} ${n}`,tone:BACK.indexOf(n)<S.bk?"sun":"mute"})),V:[[-300,-60,0],[330,60,100]]}; }},
      {n:"높은 곳 물길",k:"직접 해보기",h:"어느 때 하면 좋을까요?",legend:"보이는 거리는 열린 땅에서 낮은 언덕을 오른다고 보고 계산했어요.",
       b:`<p>높은 곳에 올라 보면 멀리 보이고, 물길을 따라가면 사람 사는 곳으로 이어질 수도 있어요. 하지만 <b>날씨에 따라</b> 위험한 방법이 돼요.</p>`,
       c:S=>ctl(picks("방법","me",METHOD,S.me)+picks("날씨","wx",WEATHER.map(x=>x[0]),S.wx))+`<p>${ADV[S.me][S.wx][0]}</p>`,
       r:`눈높이 31m에서는 수평선까지 약 20km로 계산돼요(3.57×√높이). 나무가 많으면 훨씬 짧아요.`,
       scene:S=>{ const ok=ADV[S.me][S.wx][1], B=[], L=[];
        if(S.me===0){ const hill=part("bar","hill",30,0,{w:200,d:150,h:70,m:"green"}), me=part("person","me",30,0,{m:ok?"acc":"bad"}); me.z=70; B.push(hill,me,part("wayfind4House","vl",-250,70,{w:50,d:44,h:50})); L.push(above(me,ok?"멀리 보여요":"안 보여요",{tone:ok?"sun":"bad"}),under(B[2],"마을")); }
        else { const st=part("pad","st",0,0,{w:520,d:60,h:2,m:"teal"}), me=part("person","me",-140,0,{m:ok?"acc":"bad"}); B.push(st,me,part("wayfind4House","vl",260,0,{w:50,d:44,h:50})); L.push(above(me,ok?"물 곁 가장자리":"물가는 위험해요",{tone:ok?"sun":"bad"}),under(B[2],"마을")); }
        if(S.wx===1) B.push({id:"fog",x:-300,y:-100,z:0,w:600,d:200,h:80,tone:"ghost"}); if(S.wx===2) B.push({id:"rain",x:-300,y:-100,z:90,w:600,d:200,h:6,tone:"ghost"});
        return {B,L,V:[[-300,-100,0],[300,100,110]]}; }},
      {n:"맴도는 까닭",k:"직접 해보기",h:"곧게 걷는 줄 알았는데 돌아요",legend:SIM,
       b:`<p>눈에 보이는 표지가 없으면 사람은 곧게 걷기 어려워요. 한 걸음마다 방향이 조금씩 틀어져 쌓이면 <b>원을 그리며</b> 돌기도 해요.</p>`,
       c:S=>{ const P=walk(S.noise,S.guide), e=P.at(-1), d=Math.round(Math.hypot(260-e[0],e[1])/540*1500); return ctl(range("걸음마다 흔들리는 방향","noise",S.noise,0,10,1,S.noise+"도","0도","10도")+picks("멀리 보이는 표지","guide",["없어요","있어요"],S.guide))+`<p>1.5km를 걸었는데 목적지까지 <b>${d}m</b> 남았어요. ${S.guide?"먼 표지로 방향을 바로잡아 곧게 가요.":"작은 틀어짐이 쌓여 크게 벗어나요."}</p>`; },
       r:`해와 달이 안 보이는 숲에서 같은 자리를 도는 일이 실험에서 보고됐어요.`,
       scene:S=>{ const P=walk(S.noise,S.guide), B=[part("person","me",-280,-40,{m:"acc"}),part("wayfind4House","goal",270,0,{w:50,d:44,h:50,m:"sun"})];
        return {B,L:[under(B[0],"출발"),under(B[1],"목적지")],W:[{p:P.map(p=>[p[0],p[1],2]),tone:S.guide?"acc":"bad"},{p:[[-280,0,2],[260,0,2]],tone:"mute"}],V:[[-320,-170,0],[330,170,60]]}; }},
      {n:"알리기",k:"직접 해보기",h:"소리, 연기, 빛으로 알려요",
       b:`<p>움직일 수 없을 때는 내 자리를 <b>알리는 게</b> 중요해요. 소리나 빛을 <b>세 번씩 반복</b>하면 도움을 청하는 신호로 알려져 있어요.</p>`,
       c:S=>ctl(picks("신호","sig",SIG,S.sig)+picks("때","tm",TIME,S.tm))+`<p>${SIGT[S.sig]} ${TIME[S.tm]}에는 <b>${["거의 안 보여요","가까이서만 보여요","웬만큼 보여요","잘 보이고 들려요"][SCORE[S.sig][S.tm]]}</b>.</p>`,
       r:`연기나 불은 산불로 번질 수 있어요. 마른 풀 근처에서는 피우지 말고, 꼭 필요할 때만 써요.`,
       scene:S=>{ const v=SCORE[S.sig][S.tm], me=part("person","me",-190,0,{m:"acc"}), rs=part("person","rs",190,0,{m:"sun"}), sig=[part("pack","sg",-190,-52,{w:16,d:14,h:12,m:"sun"}),{id:"sg",x:-200,y:-10,z:46,w:20,d:20,h:60,tone:"ghost"},part("pack","sg",-190,-52,{w:18,d:16,h:14,m:"sun"}),{id:"sg",x:-200,y:-62,z:20,w:26,d:6,h:34,tone:"bad"}][S.sig];
        return {B:[me,rs,sig,...chart([v],{x:0,sp:1,w:60,d:50,unit:34,id:"vb",tone:()=>v?"acc":"bad"})],L:[under(me,"나"),under(rs,"찾는 사람"),above({id:"vb0",x:-30,y:-25,z:0,w:60,d:50,h:Math.max(4,v*34)},`보이는 정도 ${v}/3`,{tone:v?"sun":"bad"})],V:[[-250,-60,0],[250,60,110]]}; }},
      {n:"오늘의 방법",k:"직접 해보기",h:"휴대전화 배터리를 아껴요",legend:"배터리 소모는 설명을 위한 예시예요.",
       b:`<p>휴대전화로 <b>119</b>에 위치를 알릴 수 있어요. 배터리가 떨어지면 소용없으니 아껴요.</p>`,
       c:S=>{ const h=S.bat/MODE[S.mode][1]; return ctl(range("남은 배터리","bat",S.bat,20,100,10,S.bat+"%","20%","100%")+picks("방법","mode",["화면 켜 둠","가끔 확인","비행기 모드"],S.mode))+`<p>${S.bat}% ÷ 시간당 ${MODE[S.mode][1]}% ≈ <b>${Math.round(h*10)/10}시간</b>이에요.</p>`; },
       r:`위험한 곳은 가지 말고, 안전한 트인 곳에서 신호를 확인해요.`,
       scene:S=>{ const v=MODE.map(m=>S.bat/m[1]), B=chart(v,{x:70,sp:130,w:70,d:60,unit:150/Math.max(...v),id:"bt",tone:i=>i===S.mode?"sun":"acc"}), ph=part("phone","ph",-240,0,{icon:"bolt",c:"#3b8152",h:100,w:56,d:30});
        return {B:[ph,...B],L:[under(ph,`${S.bat}%`),...B.map((b,i)=>(i%2?under:above)(b,`${Math.round(v[i]*10)/10}시간`,{tone:i===S.mode?"sun":"mute"}))],V:[[-290,-40,0],[260,40,170]]}; }},
      {n:"미리 준비",k:"직접 해보기",h:"돌아서는 시각을 정해 둬요",legend:"1시간 여유는 설명을 위한 예시예요.",
       b:`<p>가장 좋은 길 잃기 방지는 <b>떠나기 전 준비</b>예요. 해 지는 시각과 돌아오는 시간을 알고, 돌아서는 시각을 정해요. 가는 곳과 돌아올 때를 누군가에게 알려 둬요.</p>`,
       c:S=>{ const t=S.sun-S.ret-1; return ctl(range("해 지는 시각","sun",S.sun,16,20,.5,hm(S.sun),"16시","20시")+range("돌아오는 데","ret",S.ret,1,5,.5,S.ret+"시간","1시간","5시간"))+`<p>해 지는 시각 − 돌아오는 시간 − 여유 1시간 = <b>${hm(t)}</b>에는 돌아서요. 늦으면 찾아 줄 수 있게 가족에게 알려 둬요.</p>`; },
       scene:S=>{ const t=S.sun-S.ret-1, ck=part("clock","ck",-110,0,{t:(t%12)/12}), me=part("person","me",110,0,{m:"acc"}), fam=part("wayfind4House","fm",260,0,{w:50,d:44,h:50,m:"sun"});
        return {B:[ck,me,fam],L:[under(ck,`${hm(t)} 돌아서기`,{tone:"sun"}),under(me,"나"),under(fam,"가족이 알아요",{tone:"sun"})],V:[[-200,-40,0],[300,40,110]]}; }}
    ]};
})();
