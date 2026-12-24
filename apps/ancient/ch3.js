"use strict";
const [SUNDIAL,WATERCLK,RAINGAU,NAVIG,ERATOS]=(()=>{
 const D=Math.PI/180, sn=a=>Math.sin(a*D), cs=a=>Math.cos(a*D), tan=a=>Math.tan(a*D);
 const ink="#273956", gold="#f6aa27", blue="#287fc1", ice="#bce6ff";
 const circle=(x,y,r,c)=>`<circle class="n" cx="${x}" cy="${y}" r="${r}" style="fill:${c}"/>`;
 const stroke=(a,c,w=2)=>`<polyline class="i" points="${pts(a)}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
 const repeat=(n,f)=>seq(n,f).join("");
 // 북쪽을 위로 본 사발. 해의 단위 방향을 뒤집으면 바늘 끝의 그림자가 닿는 점이에요.
 SIZE.ancient3Dial=[290,290,400];
 ART.ancient3Dial=(w,d,h,o)=>{
   const X=w/2,Y=d/2, lat=o.lat, a=o.hour, dec=o.dec;
   const point=(t,b,r)=>[r*cs(b)*sn(t),-.43*r*(sn(lat)*cs(b)*cs(t)-cs(lat)*sn(b))+.61*r*(cs(lat)*cs(b)*cs(t)+sn(lat)*sn(b))];
   const end=point(a,dec,130), sun=[-185*sn(a),-115-70*cs(a)-dec];
   let s=cyl(X,Y,0,63,13,MAT.card)+cyl(X,Y,13,34,48,MAT.teal);
   s+='<g transform="translate(0 191)"><path d="M-146 0 Q-134 160 0 157 Q134 160 146 0" style="fill:#347776"/>';
   s+='<ellipse rx="147" ry="87" style="fill:#edc47a"/><ellipse rx="136" ry="79" style="fill:#193959"/>';
   s+=repeat(11,i=>stroke(seq(31,j=>point((i-5)*15,(j-15)*1.56,130)),i===5?gold:"#97aec0",1.5));
   s+=repeat(5,i=>stroke(seq(61,j=>point((j-30)*2.5,(i-2)*11.7,130)),"#72b9bd",1.5));
   s+=stroke([[0,79],[0,0]],"#d3a55c",9)+circle(0,0,6,"#fff1b3");
   if(!o.weather) s+=stroke([sun,[0,0]],gold,2)+stroke([[0,0],end],"#fff",3)+circle(...end,7,gold)+circle(...sun,22,gold)+circle(...sun,15,"#ffdf72");
   else if(o.weather===1) s+=repeat(5,i=>circle(i*27-54,-149-20*sn(i*45),29,"#97aac3"));
   else s+=circle(0,-160,27,ink)+circle(10,-170,21,"#edf4fa");
   return s+'</g>';
 };
 SIZE.ancient3Tank=[112,112,166];
 ART.ancient3Tank=(w,d,h,o)=>{
   const x=w/2,y=d/2,r=x-4,v=o.level*120,z=o.float?v+7:5;
   let s=cyl(x,y,0,r+3,6,MAT.navy)+cyl(x,y,6,r,140,["#daeafa55","#90b5cc55","#7291a955"]);
   if(v) s+=cyl(x,y,6,r-2,v,[ice,"#55afe2","#2985bd"]);
   s+=disc(x,y,146,r,"none",'stroke="#34526f" stroke-width="4"');
   if(o.float) s+=cyl(x,y,z,r*.58,8,MAT.card);
   if(o.ruler||o.float){
     const b=o.float?x:x+r*.65;
     s+=cube(b-6,y-4,z,12,8,139,MAT.sun);
     const gap=o.float?10:2.07*3;
     s+=repeat(o.float?13:21,i=>line([[b-6,y+4,z+i*gap],[b+(i%5?0:6),y+4,z+i*gap]],ink,1.6));
   }
   if(o.rain) s+=repeat(14,i=>{
     const u=x+(i%4-1.5)*r*.34,t=165+(i*17)%59;
     return line([[u-o.wind*25,y,t+13],[u,y,t]],blue,2);
   });
   return s;
 };
 // 관측판의 가로선과 각도는 화면에서 직접 잴 수 있도록 정면으로 그려요.
 SIZE.ancient3Sky=[360,36,248];
 ART.ancient3Sky=(w,d,h,o)=>{
   const [u,v]=P(w/2,d/2,h/2), polar=(a,r)=>[r*sn(a),-r*cs(a)];
   let s=`<g transform="translate(${u} ${v})"><rect x="-204" y="-121" width="408" height="242" rx="19" style="fill:${ink}"/>`;
   const label=(t,x,y,c="#fff")=>`<text class="w" x="${x}" y="${y}" font-size="16" style="fill:${c}">${t}</text>`;
   if(o.mode==="stars"){
     const stars=[[-161,49],[-128,23],[-93,27],[-58,47],[-51,83],[4,75],[0,45]];
     s+=stroke(stars.concat([stars[3]]),ice)+repeat(7,i=>circle(...stars[i],5,"white"));
     const end=[4-4*o.times,75-30*o.times];
     s+=stroke([stars[5],end],gold,3)+circle(...end,11,gold)+label("★",-16,-75,"white")+label("북극성",42,-75);
   }else if(o.mode==="needle"){
     s+=circle(0,0,105,"#faf1d4")+repeat(36,i=>stroke([polar(i*10,90),polar(i*10,100)],ink));
     s+=stroke([[0,-105],[0,105]],blue,2)+label("진북",146,-87);
     s+=`<g transform="rotate(${o.angle})"><path d="M0 -89 L12 0 H-12 Z" fill="#ef5f43"/><path d="M0 89 L12 0 H-12 Z" fill="#435c83"/></g>`+circle(0,0,7,gold);
   }else if(o.mode==="earth"){
     const p=polar(o.angle,93);
     s+=circle(0,0,94,blue)+stroke([[0,-93],[0,0],p],gold,3)+stroke(seq(41,i=>polar(i*o.angle/40,94)),"white",5);
     s+=circle(0,-93,4,gold)+circle(...p,4,gold)+label(o.angle+"°",127,-63)+label(o.caption,0,48);
   }else if(o.mode==="moon"){
     s+=circle(0,0,91,"#ffedba")+circle(-129+o.phase*42,0,111,"#874946");
   }else if(o.mode==="stick"){
     const a=o.angle, len=o.len, tip=[-56,88-len], end=[-56+len*tan(a),88];
     s+=stroke([[-173,90],[177,90]],ice,3)+stroke([[-56,88],end],"#89bfff",9)+stroke([[-56,88],tip],"#dcaf71",7);
     s+=stroke([[-56-(tip[1]+99)*tan(a),-99],tip,end],gold,2)+label(a.toFixed(2)+"°",115,-68);
   }else{
     const a=o.angle, end=[-112+175*cs(a),85-175*sn(a)];
     s+=stroke([[-165,85],[177,85]],ice,3)+stroke([[-112,85],end],gold,o.sun||o.caption==="수평선"?2:7);
     s+=stroke(seq(31,i=>[-112+54*cs(i*a/30),85-54*sn(i*a/30)]),ice);
     s+=o.sun?circle(...end,14,gold):o.caption==="북쪽"?circle(...end,5,"white"):label("★",...end,gold);
     s+=label(a+"°",-7,64)+label(o.caption,139,102);
   }
   return s+"</g>";
 };
 const slide=(S,key,name,min,max,unit,step=1)=>range(name,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
 const choose=(S,key,name,...opts)=>picks(name,key,opts,S[key]);
 const step=(n,h,b,r,control,answer,scene,hud)=>({n,h,k:control?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,
   c:control?S=>ctl(control(S))+"<p>"+answer(S)+"</p>":undefined,scene,hud});
 const lesson=(id,title,sub,key,init,steps)=>({id,title,sub,key,legend:SIM,real:"실제로는",init:()=>({step:0,...init}),steps,
   goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)});
 const single=(b,t)=>({B:[b],L:[under(b,t)]});
 const sky=(mode,opt,t)=>single(part("ancient3Sky","sky",0,0,{mode,...opt}),t);
 const meter=(name,value)=>[[name,value,1]];
 const dial=(hour,dec=0,lat=37.5,weather=0)=>part("ancient3Dial","dial",0,0,{hour,dec,lat,weather});
 const angle=S=>(S.time-12)*15, season=[23.5,0,-23.5], alt=S=>90-37.5+season[S.season];
 const sun=lesson("sundial","해시계 앙부일구","사발 안에 찍힌 그림자 끝으로 시각과 계절을 읽어요.","해시계 앙부일구 절기 경도 표준시",
 {time:9,lat:37.5,season:1,east:127,weather:0,tilt:0},[
 step("해 옮기기","해와 반대로 그림자가 가요","운동장에 선 친구처럼 바늘도 해를 등지고 그림자를 드리워요. <b>앙부일구</b>의 밝은 점은 그림자 끝이에요.","1434년에 만든 조선의 해시계예요. 북쪽을 위로 놓고 춘분 무렵을 그렸어요.",
 S=>slide(S,"time","해로 읽은 시각",7,17,"시"),S=>S.time===12?"정오에는 해가 남쪽에 있어요.":S.time<12?"동쪽 하늘의 해를 등지고 서쪽에 그림자가 져요.":"해가 서쪽으로 가니 그림자는 동쪽에 생겨요.",
 S=>single(dial(angle(S)),"서쪽　·　동쪽"),S=>meter("태양시",S.time+"시")),
 step("시간과 각도","한 시간에 몇 도씩 돌까요?","하루를 피자처럼 24조각으로 잘라요. 해가 하늘의 회전축 둘레를 도는 각도인 <b>시간각</b>은 한 시간에 360° ÷ 24예요.","평평한 땅에 선 막대의 그림자가 한 시간에 꼭 15°씩 도는 건 아니에요.",
 S=>slide(S,"time","태양시",7,17,"시"),S=>`정오와 ${Math.abs(S.time-12)}시간 차이예요. 15°를 곱하면 <b>${Math.abs(angle(S))}°</b>예요.`,
 S=>single(dial(angle(S)),"가운데 금빛 선이 정오예요"),S=>meter("정오와 벌어진 각",Math.abs(angle(S))+"°")),
 step("오목한 솥","하늘을 뒤집어 담아요","우산 안쪽에 하늘의 길을 그린다고 생각해 봐요. 사발 한가운데 있는 바늘 끝을 지난 빛은 맞은편 안쪽에 닿아요.","같은 시각의 점을 이으면 시각선이 되고 같은 날의 점을 이으면 절기선이 돼요.",
 S=>choose(S,"tilt","같은 시각의 해","높은 해","낮은 해"),S=>S.tilt?"낮은 해의 빛은 사발 가장자리 가까이 닿아요.":"높은 해의 빛은 사발 깊숙이 닿아요.",
 S=>single(dial(30,S.tilt?-23.5:23.5),"오후 2시의 두 계절"),S=>meter("태양시","14시")),
 step("바늘 기울기","바늘을 하늘의 북극에 맞춰요","지구의 회전축과 나란히 바늘을 놓아요. 북반구에서는 수평면에서 북쪽으로 올릴 각도가 그곳의 <b>위도</b>와 같아요.","서울은 북위 약 37.5°예요. 다른 위도로 옮기면 시각선도 그곳에 맞아야 해요.",
 S=>slide(S,"lat","북위",10,65,"°",.5),S=>`남쪽 받침에서 북쪽으로 <b>${S.lat}°</b> 올려요.`,S=>sky("angle",{angle:S.lat,caption:"북쪽"},"옆에서 본 바늘과 수평선"),S=>meter("기울기",S.lat+"°")),
 step("절기선","정오의 그림자로 계절을 읽어요","한낮의 해가 높을수록 그림자는 짧아요. 사발 옆에 높이 10 cm인 막대를 세웠다고 보고 바닥 그림자 길이를 구해 봐요.","같은 길이가 봄과 가을에 나타날 수 있어요. 그림자로 높이를 재는 법은 geom에서 이어져요.",
 S=>choose(S,"season","서울의 정오","하지","춘분·추분","동지"),S=>`해 높이는 ${alt(S)}°예요. 10 ÷ tan(해 높이)로 구한 길이는 <b>${num1(10/tan(alt(S)))} cm</b>예요.`,
 S=>single(dial(0,season[S.season]),"정오선 위의 그림자 끝"),S=>meter("해 높이",alt(S)+"°")),
 step("표준시","서울 정오는 왜 늦을까요?","한국 표준시는 동경 135°를 기준으로 해요. 서쪽으로 1° 갈 때마다 해가 가장 높아지는 때가 60 ÷ 15, 곧 4분씩 늦어져요.","서울은 동경 약 127°예요. 지구의 기울기와 타원 궤도가 만드는 날짜별 차이는 뺐어요.",
 S=>slide(S,"east","동경",125,135,"°"),S=>`(135 − ${S.east}) × 4 = <b>${(135-S.east)*4}분</b> 차이예요.`,
 S=>single(part("clock","watch",0,0,{h:190,w:180,t:(135-S.east)/15}),"해가 남쪽에 올 때의 분침"),S=>meter("표준시","12시 "+(135-S.east)*4+"분")),
 step("흐림과 밤","그림자가 사라지면 어떡할까요?","그림자는 빛이 만든 시곗바늘이에요. 햇빛이 구름에 퍼지거나 해가 지면 끝이 어디인지 읽기 어려워요.","햇빛이 없는 동안에도 흐르는 물을 쓰면 밤새 시간을 잴 수 있어요.",
 S=>choose(S,"weather","하늘","맑음","짙은 구름","밤"),S=>S.weather?"뚜렷한 그림자가 없어 시각을 알기 어려워요.":"그림자 끝이 오후 3시 선에 닿아요.",
 S=>single(dial(45,0,37.5,S.weather),"앙부일구"),S=>meter("읽은 시각",S.weather?"판독 어려움":"15시"))
 ]);
 const tank=(id,x,level,opt={})=>part("ancient3Tank",id,x,0,{level,...opt});
 const speed=S=>Math.sqrt(2*9.8*S.depth/100), night=S=>[540,720,840][S.night];
 const float=v=>tank("receiver",0,v,{float:true,h:272});
 const bell=x=>prism("bell",[[x-50,20],[x-39,36],[x-32,99],[x-17,112],[x-7,112],[x-7,124],[x+7,124],[x+7,112],[x+17,112],[x+32,99],[x+39,36],[x+50,20]],{t:32,tone:"sun"});
 const water=lesson("jagyeokru","물시계 자격루","물 한 방울이 어떻게 종소리가 될까요?","자격루 장영실 세종 물시계 잣대",
 {depth:20,mins:5,ball:1,sound:0,night:1,temp:0},[
 step("물의 힘","물 높이를 일정하게 잡아요","물통 아래 작은 구멍을 뚫으면 물이 눌러 주는 힘으로 물줄기가 뻗어요. 수면이 내려가면 같은 시간에 나오는 양도 줄어요.","마찰을 뺀 빠르기는 √(2 × 9.8 × 물 높이 m)예요. 넘치는 물을 빼며 계속 채우면 높이를 유지할 수 있어요.",
 S=>slide(S,"depth","구멍 위 물 높이",5,80," cm",5),S=>`물은 초당 <b>${speed(S).toFixed(2)} m</b>로 나와요. 높이를 네 배로 하면 두 배 빨라져요.`,
 S=>{const b={...tank("feed",-120,S.depth/80),z:165},r=tank("receiver",115,.25);
 return {B:[b,r],L:[under(r,"물받이")],W:[{p:[[-70,0,173],[115,0,173],[115,0,40]],tone:"acc",over:1,flow:go2(3/speed(S),"acc",4)}]};},S=>meter("초속",speed(S).toFixed(2)+" m")),
 step("뜨는 잣대","물 높이가 시간을 가리켜요","낚시찌처럼 물에 뜨는 판에 눈금 막대인 <b>잣대</b>를 꽂아요. 곧은 통에 매분 같은 양을 부어 봐요.","밑넓이 100 cm²인 통에 매분 100 cm³씩 붓는 예예요. 부피를 밑넓이로 나누면 높이가 나와요.",
 S=>slide(S,"mins","흐른 시간",0,12,"분"),S=>`${100*S.mins} ÷ 100 = <b>${S.mins} cm</b>만큼 잣대가 올라가요.`,
 S=>single(float(S.mins/12),"물에 뜨는 판과 잣대"),S=>meter("받은 물",S.mins*100+" cm³")),
 step("쇠구슬","조금씩 올라 한 번에 굴려요","문빗장을 밀듯 잣대가 걸쇠를 건드리면 기다리던 쇠구슬이 굴러요. 느린 움직임이 한순간의 신호로 바뀌어요.","잣대와 구슬 사이의 여러 장치를 걸쇠 하나로 줄여 그렸어요.",
 S=>choose(S,"ball","장치 순서","대기","걸쇠 열기","도착"),S=>["걸쇠에 구슬이 걸렸어요.","잣대가 걸쇠를 올려 구슬이 굴러가요.","끝에 닿은 구슬이 다음 장치를 움직여요."][S.ball],
 S=>{const b=float(S.ball ? .9 : .46); b.x-=150;
 const x=[-66,15,145][S.ball];
 return {B:[b,rod("rail",[-90,200],[170,70],{width:8,t:22,tone:"dark"}),rod("gate",[-108,210+S.ball*28],[-47,180+S.ball*40],{tone:"sun"}),{id:"ball",...WHEEL,x:x-14,y:4,z:161-x/2,w:28,h:28,d:16,tone:"dark"}],L:[under(b,"잣대")]};},S=>meter("걸쇠",S.ball?"열림":"닫힘")),
 step("소리 신호","인형이 악기를 쳐요","초인종처럼 소리만 들어도 때를 알 수 있어요. <b>자격루</b>는 구슬의 힘을 이어 받아 인형이 종과 북과 징을 치게 했어요.","시는 하루를 열둘로 나눈 단위예요. 밤에는 경과 그보다 짧은 점도 알렸어요.",
 S=>choose(S,"sound","알릴 때","시","경","점"),S=>["종으로 시를 알려요.","북으로 경을 알려요.","징으로 점을 알려요."][S.sound],
 S=>{const b=part("person","man",-96,0,{h:116,m:"teal"}),i=S.sound;
 const a=i?{id:"instrument",...WHEEL,x:32,y:0,z:22,w:106,h:106,d:i===1?65:9,tone:i===1?"bad":"sun"}:bell(84);
 return {B:[b,a,rod("mallet",[-84,62],[34,85],{width:9,tone:"dark"})],L:[under(a,["종","북","징"][i])]};},S=>meter("악기",["종","북","징"][S.sound])),
 step("밤의 다섯 경","겨울의 한 경은 더 길어요","밤을 똑같이 다섯 조각으로 자른 한 조각이 <b>경</b>이에요. 밤의 길이가 바뀌면 한 경의 길이도 바뀌어요.","계절별 밤 길이는 예시예요. 옛날에는 해가 진 뒤와 뜨기 전의 어스름도 따져 경을 정했어요.",
 S=>choose(S,"night","밤 길이","9시간","12시간","14시간"),S=>`${night(S)}분 ÷ 5 = <b>${night(S)/5}분</b>이에요.`,
 S=>{const B=chart(seq(5,()=>night(S)/5),{sp:100,w:60,tone:i=>i===2?"sun":"navy"});return {B,L:B.map((b,i)=>(i%2?above:under)(b,i+1+"경"))};},S=>meter("한 경",night(S)/5+"분")),
 step("장영실","사람이 지키던 일을 맡겼어요","교대로 물높이를 살피던 사람이 잠깐 졸면 어떻게 될까요? 세종 때 장영실 등이 만든 자격루는 때를 알리는 일까지 맡았어요.","1434년 조선에서 자격루를 만들어 썼어요. 물길을 돌보고 장치를 다시 준비하는 일은 사람이 했어요.",
 null,null,()=>{const a=part("person","man",-196,0,{h:108}),b=float(.62),c=bell(198);return {B:[a,b,c],L:[under(a,"관리"),under(b,"시간 재기"),under(c,"알리기")],W:[link(b,c,{flow:go2()})]};},()=>meter("조선","1434년")),
 step("물 온도","찬물도 같은 속도로 흐를까요?","꿀처럼 끈끈할수록 가는 관을 통과하기 어려워요. 물도 차가워지면 흐름을 방해하는 <b>점성</b>이 커져요.","가늘고 긴 관에서 물이 나란히 흐를 때를 견줘요. 짧은 구멍에서 뿜는 물과는 조건이 달라요.",
 S=>choose(S,"temp","같은 시간 동안","찬물","따뜻한 물"),S=>S.temp?"잘 흘러 잣대가 더 올라가요.":"덜 흘러 잣대가 낮게 있어요.",
 S=>single(float(S.temp ? .8 : .48),"높이 차이를 보여 주는 예"),S=>meter("점성",S.temp?"작아요":"커요"))
 ]);
 const stretch=S=>12e-6*S.heat, loss=S=>86400*(1-1/Math.sqrt(1+stretch(S)));
 const pend=(id,x,len)=>[rod(id,[x,220],[x,220-len],{width:7,tone:"dark"}),{...WHEEL,id:id+"bob",x:x-22,y:0,z:198-len,w:44,h:44,d:20,tone:"sun"}];
 more(KEEP["clock"],{init:{heat:20,days:1},goals:[["온도와 시계 오차",0]],steps:[
 step("늘어난 진자","더우면 왜 느려질까요?","기찻길의 레일처럼 철로 만든 진자 막대도 더우면 늘어나요. 길이가 늘면 한 번 왕복하는 데 시간이 더 걸려요.","1 m 막대가 1°C 오를 때 약 0.012 mm 늘어난다고 봐요. 그림은 늘어난 부분을 크게 보여 줘요.",
 S=>slide(S,"heat","오른 온도",0,40,"°C"),S=>`0.012 × ${S.heat} = <b>${(stretch(S)*1000).toFixed(3)} mm</b> 늘어요.`,
 S=>({B:[...pend("cold",-94,130),...pend("hot",94,130+stretch(S)*120000)],L:[{id:"base",x:-94,y:0,z:220,dy:-26,text:"처음"},{id:"after",x:94,y:0,z:220,dy:-26,text:"가열 뒤"}]}),S=>meter("길이",(1+stretch(S)).toFixed(6)+" m")),
 step("하루 오차","작은 차이가 하루 동안 쌓여요","박자가 조금 긴 메트로놈처럼 같은 시간에 덜 흔들려요. 원래 주기를 새 주기로 나눈 비율만큼 시계가 가요.","처음에 정확했던 시계예요. 주기는 길이의 제곱근에 비례하고 하루는 86,400초예요.",
 S=>slide(S,"heat","오른 온도",0,40,"°C")+slide(S,"days","지난 날",1,7,"일"),S=>`하루에 ${loss(S).toFixed(2)}초, ${S.days}일이면 <b>${(loss(S)*S.days).toFixed(2)}초</b> 늦어요.`,
 S=>single(part("clock","delay",0,0,{w:174,h:180,t:loss(S)*S.days/180}),"늦은 시간 한 바퀴가 180초예요"),S=>meter("하루 오차",loss(S).toFixed(2)+"초"))
 ]});
 const gauge=(x,v,w=110,opt={})=>tank("cup"+x,x,v/40,{w,d:w,h:245,rain:true,wind:0,...opt});
 const records=S=>[10,25,5,S.today], total=S=>records(S).reduce((a,b)=>a+b);
 const rain=lesson("rain-gauge","측우기","마당에 내린 비를 작은 통 하나로 어떻게 잴까요?","측우기 강수량 주척 측우대",
 {mm:20,width:20,ches:8,soil:0,today:15,wind:0},[
 step("비 받기","비를 물기둥으로 모아요","마당 전체에 얕은 수영장을 만든다고 생각해요. 물이 빠지지 않고 고인 깊이가 <b>강수량</b>이에요. 측우기는 작은 원통에 비를 받아요.","조선에서는 1441년에 측우기를 만들었어요. 빗물이 새거나 넘치지 않아야 해요.",
 S=>slide(S,"mm","내린 비",0,40," mm"),S=>`1 m²에 1 mm가 쌓이면 1 L예요. 지금은 <b>${S.mm} L</b>예요.`,
 S=>single(gauge(0,S.mm,110,{rain:S.mm>0}),"곧은 원통"),S=>meter("물 깊이",S.mm+" mm")),
 step("통 넓이","큰 통에 더 깊이 쌓일까요?","넓은 통에는 빗방울이 더 많이 들어가요. 하지만 물이 퍼질 바닥도 꼭 그만큼 넓어져요. 두 통에 20 mm씩 비를 내려 봐요.","입구와 밑바닥 넓이가 같은 원통이에요. 지름이 두 배면 넓이와 물의 부피는 네 배예요.",
 S=>slide(S,"width","오른쪽 지름",10,30," cm"),S=>`깊이는 둘 다 2 cm예요. 오른쪽 물은 왼쪽의 <b>${((S.width/10)**2).toFixed(2)}</b>배예요.`,
 S=>{const a=gauge(-135,20,60),b=gauge(135,20,S.width*6);return {B:[a,b],L:[under(a,"지름 10 cm"),under(b,"지름 "+S.width+" cm")]};},S=>meter("오른쪽 물",num(Math.PI*S.width**2/2)+" mL")),
 step("주척 눈금","옛날 자를 오늘 단위로 읽어요","연필로 키를 표시하듯 <b>주척</b>을 바닥까지 넣고 젖은 끝을 읽었어요. 한 자를 열 치로, 한 치를 열 푼으로 나눠요.","주척 한 자를 약 207 mm로 잡은 계산이에요. 자의 길이는 시대에 따라 조금씩 달랐어요.",
 S=>slide(S,"ches","젖은 길이",1,19,"푼"),S=>`한 푼은 약 2.07 mm예요. ${S.ches}푼은 약 <b>${(2.07*S.ches).toFixed(2)} mm</b>예요.`,
 S=>single(gauge(0,2.07*S.ches,120,{rain:false,ruler:true}),"주척과 물 높이"),S=>meter("주척",S.ches+"푼")),
 step("같은 기준","여러 고을의 비를 견줘요","달리기 출발선을 맞추듯 통과 자를 통일하고 비가 온 때와 양을 적었어요. 이렇게 해야 고을마다 달라지는 빗줄기를 비교하기 쉬워요.","모양과 크기를 맞추면 물이 튀거나 바람을 받는 차이도 줄이기 좋아요. 그림은 세 고을의 예예요.",
 null,null,()=>{const B=[25,10,30].map((v,i)=>gauge(184*(i-1),v,94,{rain:false,h:150}));return {B,L:B.map((b,i)=>under(b,[25,10,30][i]+" mm"))};},()=>meter("관측 도구","같은 규격")),
 step("스민 깊이","흙을 파 보면 알 수 있을까요?","마른 수건과 젖은 수건은 물을 다르게 빨아들여요. 측우기 전에는 흙에 스민 깊이를 살폈는데 흙 상태가 문제였어요.","같은 비라도 흙의 알갱이와 처음 품은 물의 양에 따라 달라져요. 그림은 젖은 층을 단순하게 나타냈어요.",
 S=>choose(S,"soil","같은 비를 받은 땅","잘 스며듦","잘 안 스며듦"),S=>S.soil?"얕게 젖어도 비가 적었다고 단정할 수 없어요.":"깊이 스며들어도 더 많은 비가 왔다는 뜻은 아니에요.",
 S=>{const b=gauge(-120,20),h=S.soil?18:80;return {B:[b,part("bar","soil",118,0,{w:150,d:118,h:120-h,m:"card"}),part("bar","wet",118,0,{w:150,d:118,z:120-h,h,m:"teal"})],L:[under(b,"20 mm")]};},()=>meter("청록색","젖은 흙")),
 step("비 기록","나흘의 비를 그려 봐요","일기장을 넘기듯 왼쪽부터 하루씩 읽어요. 앞 사흘은 10, 25, 5 mm예요. 오늘 기록을 보태 가장 비가 많이 온 날을 찾아요.","막대가 같은 높이면 비의 양도 같아요. 나흘 합계가 같아도 하루에 몰린 정도는 다를 수 있어요.",
 S=>slide(S,"today","오늘 비",0,40," mm"),S=>`나흘 합계는 ${total(S)} mm예요. 가장 많이 온 날은 <b>${S.today===25?"둘째 날과 오늘":S.today>25?"오늘":"둘째 날"}</b>이에요.`,
 S=>{const B=chart(records(S),{unit:5,sp:119,w:75,tone:i=>i===3?"sun":"acc"});return {B,L:B.map((b,i)=>above(b,records(S)[i]+" mm")),V:[[180,0,210]]};},S=>meter("하루 평균",total(S)/4+" mm")),
 step("자리 고르기","빗방울의 길을 살펴요","골대 옆으로 공이 빗나가듯 바람에 빗방울이 통을 비껴갈 수 있어요. 바닥에서 튀어 들어온 물도 기록을 바꿔요.","주변 건물이나 나무가 비를 가리지 않고 빗물이 덜 튀는 곳에 입구를 수평으로 놓아요.",
 S=>choose(S,"wind","어떤 일이 있었나요?","비껴감","튀어 들어옴"),S=>S.wind?"다른 곳에 떨어진 물까지 더해져 많게 읽어요.":"받을 물을 놓쳐 적게 읽어요.",
 S=>single(gauge(0,S.wind?25:15,110,{wind:S.wind?0:1}),"실제 비 20 mm인 예"),S=>meter("측정 예",S.wind?"25 mm":"15 mm"))
 ]);
 const boat=(x,y)=>prism("boat",[[x-46,33],[x+48,33],[x+27,5],[x-24,5]],{y,t:34,tone:"sun"});
 const nav=lesson("star-compass","별과 나침반으로 길 찾기","바다 한가운데서 방향과 위치를 짚어 봐요.","북두칠성 북극성 위도 경도 나침반 편각",
 {times:3,north:35,noon:1,fix:0,hours:3,rate:8,course:0,diff:2},[
 step("별 찾기","국자 끝의 두 별을 이어요","북두칠성을 국자로 보면 손잡이 반대편에 두 별이 있어요. 그릇 밑에서 입구로 두 별 사이의 다섯 배쯤 뻗어 <b>북극성</b>을 찾아요.","두 별 사이를 첫 한 칸으로 세요. 국자가 돌아가 보여도 같은 쪽으로 선을 이어요.",
 S=>slide(S,"times","밑에서 잰 거리",1,6,"칸"),S=>S.times===5?"표시가 북극성에 닿았어요. 그 아래가 거의 정북이에요.":S.times<5?"입구를 지나 선을 더 늘여 봐요.":"별을 지났어요. 한 칸 줄여 봐요.",
 S=>sky("stars",{times:S.times},"북두칠성과 북극성"),S=>meter("거리",S.times+"칸")),
 step("별의 높이","북쪽으로 가면 별이 올라가요","기울어진 의자에 앉으면 천장이 달리 보이죠. 둥근 지구에서 북쪽으로 가면 수평선이 기울어 북극성이 높아 보여요.","북극성은 지구의 회전축을 북쪽으로 늘인 곳에 가까워요. 그래서 북반구에서 별의 고도는 위도와 거의 같아요.",
 S=>slide(S,"north","북위",5,85,"°"),S=>`북극에서 ${90-S.north}° 떨어져 있어요. 별 높이는 약 90° − ${90-S.north}° = <b>${S.north}°</b>예요.`,
 S=>sky("angle",{angle:90-(90-S.north),caption:"수평선"},"북극성을 보는 각도"),S=>meter("북극성 고도","약 "+S.north+"°")),
 step("낮의 남쪽","해가 가장 높을 때를 찾아요","서울에서 막대 그림자가 가장 짧아지는 때를 찾아봐요. 그때 해가 남쪽에 오는 일을 <b>남중</b>이라고 해요.","북회귀선보다 북쪽인 서울의 예예요. 열대 지방에서는 한낮의 해가 북쪽에 올 때도 있어요.",
 S=>choose(S,"noon","춘분 무렵 태양시","9시","12시","15시"),S=>S.noon===1?"지금 그림자가 가장 짧고 북쪽을 향해요.":"정오보다 해가 낮고 그림자가 길어요.",
 S=>single(dial((S.noon-1)*45),"위가 북쪽이에요"),S=>meter("해의 방향",["남동쪽","남쪽","남서쪽"][S.noon])),
 step("나침반","바늘과 지도의 북쪽을 맞춰요","지도 위 파란 선은 진짜 북쪽인 <b>진북</b>이에요. 자석 바늘이 가리키는 북쪽과 벌어진 각을 편각이라고 해요.","편각은 장소와 때에 따라 달라요. 바늘이 동쪽으로 10° 치우친 예에서 빨간 방향 표시를 보정해요.",
 S=>slide(S,"fix","서쪽으로 돌릴 각",0,20,"°"),S=>S.fix===10?"두 방향이 맞았어요.":"아직 "+(S.fix<10?"동쪽":"서쪽")+"으로 "+Math.abs(10-S.fix)+"° 어긋나요.",
 S=>sky("needle",{angle:10-S.fix},"빨간 끝은 보정한 방향이에요"),S=>meter("남은 차이",Math.abs(10-S.fix)+"°")),
 step("간 거리","배가 간 거리를 어림해요","걸음 수로 거리를 짐작하듯 배의 빠르기와 간 시간을 곱해요. 출발한 곳에서 같은 방향으로 쭉 갔다고 봐요.","물에 대한 배의 속력을 쓰면 해류에 밀린 거리가 빠져요. 오래 갈수록 오차가 커질 수 있어요.",
 S=>slide(S,"rate","시속",4,12," km")+slide(S,"hours","시간",1,6,"시간"),S=>`${S.rate} × ${S.hours} = <b>${S.rate*S.hours} km</b>예요.`,
 S=>({B:[boat(-200+S.rate*S.hours*5,0)],W:[{p:[[-200,0,3],[160,0,3]],tone:"acc"}],V:[[-260,0,0],[220,0,66]]}),S=>meter("거리",S.rate*S.hours+" km")),
 step("섬과 해안","두 방향을 거꾸로 이어요","사진 찍은 자리를 찾듯 지도에 표시한 섬과 곶을 봐요. 각 지형에서 배 쪽으로 선을 그으면 두 선이 만나는 곳이 배의 위치예요.","두 선이 거의 나란하면 작은 각도 차이로 위치가 크게 달라져요. 서로 다른 방향의 지형을 골라요.",
 S=>choose(S,"course","관측한 곳","섬만","섬과 곶"),S=>S.course?"두 선이 만나는 곳으로 범위를 좁혔어요.":"한 줄 위 어디인지 아직 몰라요.",
 S=>({B:[boat(65,80),{...CYL,id:"isle",x:-226,y:-88,z:0,w:94,d:72,h:40,tone:"acc"},part("bar","cape",180,-116,{w:100,d:110,h:49,m:"green"})],W:[{p:[[-180,-50,42],[140,138,42]],over:1,tone:"acc"},...(S.course?[{p:[[180,-116,52],[35,153,39]],over:1,tone:"sun"}]:[])]}),S=>meter("방향",S.course+1+"개")),
 step("동서 위치","출발지 시계를 배에 실어요","북극성 높이가 같아도 동서 위치인 <b>경도</b>는 달라요. 배에서 정오일 때 기준 항구가 몇 시인지 알아야 차이를 구할 수 있어요.","같은 날 두 곳의 태양시를 비교해요. 오늘날 위성으로 위치를 찾는 법은 sat에서 이어져요.",
 S=>slide(S,"diff","항구가 정오를 지난 시간",0,5,"시간"),S=>S.diff?`배가 항구보다 서쪽으로 15° × ${S.diff} = <b>${15*S.diff}°</b> 떨어져 있어요.`:"두 곳의 경도가 같아요.",
 S=>{const a=part("clock","port",-125,0,{h:144,w:140,t:S.diff/12}),b=part("clock","sea",125,0,{h:144,w:140});return {B:[a,b],L:[under(a,"항구 "+(12+S.diff)+"시"),under(b,"배 12시")]};},S=>meter("경도 차",15*S.diff+"°"))
 ]);
 const theta=length=>Math.atan(length/100)/D, circumference=(dist,a)=>dist*360/a;
 const pole=(x,len,a)=>[{id:"rod"+x,x:x-4,y:0,z:5,w:8,d:8,h:len,tone:"sun"},...(a?[{id:"shade"+x,x,y:0,z:0,w:len*tan(a),d:9,h:5,tone:"dark"}]:[])];
 const earth=lesson("earth-size","막대 하나로 지구 재기","두 도시의 그림자로 지구 한 바퀴를 어림해요.","에라토스테네스 시에네 알렉산드리아 스타디온 월식",
 {height:100,legs:10,shadow:12.633,dist:5000,phase:1,error:0,gap:2},[
 step("두 그림자","같은 날인데 그림자가 달라요","공에 이쑤시개를 꽂으면 서로 벌어지죠. 하지 정오에 시에네에서는 해가 머리 바로 위에 있고 알렉산드리아에서는 조금 비껴 있다고 봐요.","에라토스테네스의 생각을 단순하게 그렸어요. 멀리 있는 해에서 오는 빛은 거의 나란해요.",
 S=>slide(S,"height","두 막대 높이",50,200," cm",10),S=>`시에네의 그림자는 0 cm, 알렉산드리아는 <b>${num1(S.height*tan(7.2))} cm</b>예요.`,
 S=>({B:[...pole(-120,S.height,0),...pole(120,S.height,7.2)],L:["시에네","알렉산드리아"].map((text,i)=>({id:"city"+i,x:i?120:-120,y:0,z:0,dy:35,text})),V:[[120,0,220]]}),S=>meter("막대",S.height+" cm")),
 step("두 도시 거리","지구 위의 짧은 구간을 재요","줄자를 여러 번 옮겨 놓듯 두 도시 사이를 나눠 세어 봐요. 옛 길이 단위인 <b>스타디온</b>으로 5,000만큼 떨어졌다고 봐요.","한 칸을 500스타디온으로 나눈 건 계산 연습이에요. 옛 단위의 정확한 길이에는 여러 견해가 있어요.",
 S=>slide(S,"legs","500스타디온씩",1,10,"칸"),S=>`500 × ${S.legs} = <b>${num(500*S.legs)}스타디온</b>이에요. ${S.legs===10?"두 도시를 이었어요.":"열 칸까지 이어 봐요."}`,
 S=>({B:chart(seq(10,()=>13),{tone:i=>i<S.legs?"teal":"steel",sp:42,w:39})}),S=>meter("잰 거리",num(500*S.legs)+"스타디온")),
 step("그림자 각","막대와 햇빛 사이를 재요","직각삼각형에서 그림자를 막대 높이로 나눈 값이 각의 탄젠트예요. 거꾸로 각을 찾는 계산을 <b>아크탄젠트</b>라고 해요.","나란한 햇빛과 한 도시의 수직선이 겹치면 다른 도시에서 잰 각은 지구 중심에서 두 도시가 벌어진 각과 같아요.",
 S=>pickN("1 m 막대의 그림자","shadow",[10,12.633,15],S.shadow," cm"),S=>`arctan(${S.shadow} ÷ 100)은 약 <b>${theta(S.shadow).toFixed(2)}°</b>예요.`,
 S=>sky("stick",{angle:theta(S.shadow),len:155},"금빛 햇살과 파란 그림자"),S=>meter("각도",theta(S.shadow).toFixed(2)+"°")),
 step("지구 한 바퀴","한 조각이 7.2°라면 몇 조각일까요?","둥근 피자 한 판은 360°예요. 두 도시 사이 각을 7.2°로 잡으면 360 ÷ 7.2 = 50조각이에요. 한 조각의 길이를 곱해요.","두 도시가 같은 경도에 있다고 본 계산이에요. 거리 눈금을 5,000에 두고 옛 계산을 확인해요.",
 S=>slide(S,"dist","거리 가정",4500,5500,"스타디온",100),S=>`${num(S.dist)} × 50 = <b>${num(circumference(S.dist,7.2))}스타디온</b>이에요.`,
 S=>sky("earth",{angle:7.2,caption:num(S.dist)+" × 50"},"지구 중심에서 본 두 도시"),S=>meter("둘레",num(circumference(S.dist,7.2))+"스타디온")),
 step("달에 진 그림자","지구의 윤곽이 달에 비쳐요","손전등 앞에 공을 대면 둥근 그림자가 생겨요. <b>월식</b> 때는 해와 달 사이에 지구가 들어가 달을 가려요.","여러 차례 월식을 보아도 지구 그림자의 가장자리가 둥글어요. 지구가 공 모양이라는 또 다른 단서예요.",
 S=>choose(S,"phase","그림자 이동","초반","중간","깊이"),()=>"밝은 달을 덮는 그림자의 가장자리를 따라가 보세요.",
 S=>sky("moon",{phase:S.phase},"부분 월식의 가장자리"),()=>meter("그림자의 주인","지구")),
 step("오차 찾기","각을 작게 읽으면 어떻게 될까요?","같은 길이의 조각을 더 좁은 각에 넣으면 한 바퀴에 더 많이 들어가요. 거리를 5,000스타디온으로 두고 각만 바꿔 봐요.","두 도시는 경도가 조금 달라요. 시에네의 해도 하지 정오에 정확히 머리 위에 오지는 않았어요.",
 S=>slide(S,"error","7.2°에서 벗어난 각",-1,1,"°",.1),S=>`5,000 × 360 ÷ ${(7.2+S.error).toFixed(1)}은 약 <b>${num(circumference(5000,7.2+S.error))}스타디온</b>이에요.`,
 S=>sky("earth",{angle:+(7.2+S.error).toFixed(1),caption:"5,000스타디온"},"같은 거리와 다른 각도"),S=>meter("둘레",num(circumference(5000,7.2+S.error))+"스타디온")),
 step("학교 두 곳","같은 날에 각을 빼 봐요","경도가 비슷한 두 학교에서 각자 그림자가 가장 짧을 때를 찾아요. 그림자가 둘 다 북쪽이면 막대와 햇빛 사이의 두 각을 빼요.","남북 거리 222 km인 예예요. 막대를 수직으로 세우고 수평인 바닥에서 그림자를 재요.",
 S=>slide(S,"gap","남쪽 학교 20°와의 차이",1,4,"°",.5),S=>`북쪽은 ${20+S.gap}°예요. 222 × 360 ÷ ${S.gap}로 구한 둘레는 <b>${num(circumference(222,S.gap))} km</b>예요.`,
 S=>({B:[...pole(-120,180,20),...pole(120,180,20+S.gap)],L:[20,20+S.gap].map((a,i)=>({id:"school"+i,x:i?120:-120,y:0,z:180,dy:-26,text:a+"°"}))}),S=>meter("각도 차",S.gap+"°"))
 ]);
 return [sun,water,rain,nav,earth];
})();
