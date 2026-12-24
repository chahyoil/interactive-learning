"use strict";
/* ═════════ 4장 위치를 알아내고 길을 밝히기 ═════════ */

/* ───────── 새 부품 세 개: 각도 재는 기구, 돛배, 등대 ───────── */
{
  const rad=a=>a*Math.PI/180, WOOD=MAT.card, GLASS=["#fff3b0","#ffe28a","#f2c24a"], DIM=["#dfe8f1","#b9c6d4","#93a3b6"];
  const sec=(cx,cz,r,a0,a1,Y)=>{ const p=[[cx,Y,cz]]; for(let i=0;i<=24;i++){ const a=rad(a0+(a1-a0)*i/24); p.push([cx+r*Math.cos(a),Y,cz+r*Math.sin(a)]); } return p; };
  const at=(cx,cz,r,a,Y)=>[cx+r*Math.cos(rad(a)),Y,cz+r*Math.sin(rad(a))];
  const dia=(x,z,Y,r,fill)=>pg([[x-r,Y,z],[x,Y,z+r],[x+r,Y,z],[x,Y,z-r]],fill);
  // 각도 재는 기구. kind "quad"는 사분의(alt도 위를 겨눠요), "sext"는 육분의(arm도만큼 거울을 돌려요)
  ART.heritage4Sextant=(w,d,h,o)=>{
    const Y=d;
    if(o.kind!=="sext"){
      const al=o.alt??0, R=Math.min(w/2-10,h-26), cx=w/2, cz=h-8;
      let s=cube(cx-14,d*.1,0,28,d*.8,6,MAT.steel)+cube(cx-3,d*.35,6,6,d*.3,cz-6,MAT.steel);
      s+=pg(sec(cx,cz,R,al-180,al-90,Y-6),WOOD[2])+pg(sec(cx,cz,R,al-180,al-90,Y),WOOD[0]);
      for(let k=0;k<=9;k++){ const a=al-90-k*10; s+=line([at(cx,cz,R*.84,a,Y),at(cx,cz,R,a,Y)],"#35445f",k%3?1.2:2.2); }
      s+=line([[cx,Y,cz],at(cx,cz,R*1.12,al-180,Y)],"#23211d",2.6)+line([[cx,Y,cz],[cx,Y,cz-R-8]],"#35445f",1.6)+dia(cx,cz-R-12,Y,5,"#35445f")+dia(cx,cz-R,Y,4,"var(--bad)");
      return s;
    }
    const arm=o.arm??0, R=Math.min(w/2-6,h-16), cx=w/2, cz=8, a=120-arm;
    let s=cube(cx-16,d*.15,0,32,d*.7,5,MAT.steel)+cube(cx-3,d*.35,5,6,d*.3,cz-3,MAT.steel);
    s+=pg(sec(cx,cz,R,60,120,Y-6),WOOD[2])+pg(sec(cx,cz,R,60,120,Y),WOOD[0]);
    for(let k=0;k<=6;k++){ const b=120-k*10; s+=line([at(cx,cz,R*.84,b,Y),at(cx,cz,R,b,Y)],"#35445f",k%3?1.2:2.2); }
    s+=cube(cx-R*.72,Y-3,cz+R*.3,R*.34,7,7,MAT.navy);
    s+=line([[cx,Y,cz],at(cx,cz,R+6,a,Y)],"#35445f",2.6)+dia(cx,cz,Y,6,"#b7c3d1")+dia(at(cx,cz,R-4,a,Y)[0],at(cx,cz,R-4,a,Y)[2],Y,5,"var(--bad)");
    return s;
  };
  SIZE.heritage4Sextant=[124,24,96];
  // 돛배 (옆면이 보이는 작은 배)
  ART.heritage4Ship=(w,d,h,o)=>{
    const m=o.st==="off"?MAT.off:MAT[o.m||"card"], hh=h*.34, mx=w*.42, Y=d*.5, sx=mx+5, sw=w*.34, zb=hh+6, zt=h-2;
    let s=cube(0,0,0,w*.74,d,hh,m)+cube(w*.74,d*.18,0,w*.24,d*.64,hh*.82,m)+onT(w*.06,d*.14,w*.6,d*.72,hh,"rgba(255,255,255,.28)");
    s+=cube(mx,Y-2,hh,5,5,h-hh,MAT.navy)+pg([[sx,Y+2,zb],[sx+sw,Y+4,zb+4],[sx+sw,Y+4,zt-4],[sx,Y+2,zt]],o.st==="off"?"#d5d9de":"#fbfdff");
    for(const t of [.33,.66]) s+=line([[sx,Y+2,zb+(zt-zb)*t],[sx+sw,Y+4,zb+4+(zt-zb-8)*t]],"#9fb1c6",1.4);
    return s;
  };
  SIZE.heritage4Ship=[110,56,64];
  // 등대. bands는 아래부터 칠한 재질 이름, lit이면 불이 켜지고 spin도 방향으로 빛줄기가 뻗어요
  ART.heritage4Lamp=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, bands=o.bands||["white","bad","white","bad"], n=bands.length, tH=h*.6, r0=w*.34, r1=w*.22, g=tH/n, lit=!!o.lit;
    let s=cyl(cx,cy,0,w*.44,6,MAT.steel);
    bands.forEach((b,i)=>{ s+=cyl(cx,cy,6+i*g,r0-(r0-r1)*i/n,g+.5,MAT[b]||MAT.white); });
    const zT=6+tH, lh=h*.16, zl=zT+5;
    s+=cyl(cx,cy,zT,r1*1.45,5,MAT.steel)+cyl(cx,cy,zl,r1*.8,lh,lit?GLASS:DIM)+cyl(cx,cy,zl+lh,r1,5,MAT.bad)+cyl(cx,cy,zl+lh+5,r1*.5,6,MAT.bad)+cyl(cx,cy,zl+lh+11,r1*.18,6,MAT.steel);
    if(lit){ const zb=zl+lh/2, L=o.beam||w*1.2, a0=o.spin||0, sp=o.wide||10;
      s+=disc(cx,cy,zb,r1*1.7,"rgba(255,226,120,.28)",NOL);
      for(const k of (o.one?[0]:[0,1])){ const a=a0+k*180; s+=pg([[cx,cy,zb],[cx+L*Math.cos(rad(a-sp)),cy+L*Math.sin(rad(a-sp)),zb],[cx+L*Math.cos(rad(a+sp)),cy+L*Math.sin(rad(a+sp)),zb]],"rgba(255,226,120,.5)",NOL); } }
    return s;
  };
  SIZE.heritage4Lamp=[84,84,150];
}

const LATFIND=(()=>{
  const rad=a=>a*Math.PI/180, PL=[["제주 앞바다",33],["부산 앞바다",35],["인천 앞바다",37],["평양 앞바다",39]], KM=60*1.852;
  const DAYS=[["춘분",0,"3월 21일쯤"],["5월 초",16,"5월 5일쯤"],["하지",23.5,"6월 21일쯤"],["추분",0,"9월 23일쯤"],["11월 초",-16,"11월 5일쯤"],["동지",-23.5,"12월 22일쯤"]];
  const TRUE_LAT=35, apex=b=>[b.x+b.w/2,b.y+b.d,b.z+b.h-8];
  const sea=(o={},cx=0,cy=40)=>part("pad","sea",cx,cy,{w:560,d:240,h:6,m:"teal",...o});
  const lat3=(d,k)=>Math.round((90-k+d)*10)/10;
  const where=l=>l<32?"제주보다 남쪽 바다":l<34?"제주 앞바다":l<36?"부산 앞바다":l<38?"인천 앞바다":l<40?"평양 앞바다":"더 북쪽 바다";
  // 사분의가 해나 별을 겨눈 모습: 눈금 기구, 겨눈 선, 별(또는 해)
  const aim=(S,alt,a,o={})=>{ const q=part("heritage4Sextant","q",o.qx??-150,o.qy??40,{kind:"quad",alt:a,z:o.qz??0}), [ax,ay,az]=apex(q), D=o.D??200, sx=ax+D*Math.cos(rad(alt)), sz=az+D*Math.sin(rad(alt)), star=part("chip","star",sx,ay,{w:46,d:46,h:20,m:"sun",icon:o.icon||"star",z:sz-10});
    return {q,star,ax,ay,az,D,B:[q,star],W:[{p:[[ax,ay,az],[ax+D*1.05,ay,az]],tone:"mute"},{p:[[ax,ay,az],[ax+D*Math.cos(rad(a)),ay,az+D*Math.sin(rad(a))]],tone:a===alt?"acc":"sun"}],lab:{id:"ang",x:ax+90*Math.cos(rad(a/2)),y:ay,z:az+90*Math.sin(rad(a/2)),dy:0,text:a+"도",tone:a===alt?"ok":"sun"}}; };
  const HUD=[
    S=>[["별 높이",PL[S.pl][1]+"도",0],["사분의",S.a+"도",1]],
    S=>[["해 높이",S.h+"도",0],["위도",90-S.h+"도",1]],
    S=>{ const d=DAYS[S.dt][1], alt=90-TRUE_LAT+d; return [["잰 해 높이",num1(alt)+"도",0],["계산한 위도",num1(S.tb?lat3(d,alt):90-alt)+"도",1]]; },
    S=>[["거울",S.m+"도",0],["읽은 높이",2*S.m+"도",1]],
    S=>[["어림",10*S.f+S.pn+"도",0],["진짜",PL[S.pl][1]+"도",1]],
    S=>[["위도",S.la+"도",1],["간 칸",S.lo+"칸",0]],
    S=>[["틀린 각도",S.e+"도",0],["틀린 거리",num(S.e*60)+"해리",1]],
    S=>{ const l=90-S.h2+DAYS[[2,0,5][S.dt3]][1]; return [["계산한 위도",num1(l)+"도",1]]; }
  ];
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"latitude-find",title:"위도 재기",sub:"별과 해가 올라온 높이로, 남북으로 어디쯤인지 알아내요.",legend:EX,key:"위도 북극성 고도 사분의 육분의 적위 별 높이 항해",
    init:()=>({step:0,pl:2,a:20,h:52,dt:2,tb:1,tt:1,m:10,f:3,pn:7,la:31,lo:0,e:2,dt3:0,h2:60,msg:""}),
    enter:S=>{ if(S.step===5){ S.la=31; S.lo=0; } },
    acts:{n:S=>{ S.la=Math.min(37,S.la+1); }, s:S=>{ S.la=Math.max(31,S.la-1); }, e:S=>{ S.lo=Math.min(10,S.lo+1); }, reset:S=>{ S.la=31; S.lo=0; }},
    goals:[["북극성 높이가 위도",0],["낮에 해로 위도 재기",1],["날짜마다 더할 값",2],["거울로 재는 육분의",3],["손으로 어림하기",4],["위도를 따라 항구 찾기",5],["각도 오차와 거리",6],["내 위도 계산 연습",7]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"북극성",k:"직접 해보기",h:"올려다본 각도가 위도예요",legend:"도시 위도는 반올림한 어림값이에요.",
       b:`<p>북쪽으로 갈수록 북극성은 하늘 높이 올라와요. 지평선에서 북극성까지 올려다본 각도(<b>고도</b>)가 그곳의 <b>위도</b>와 거의 같아요.</p>`,
       c:S=>{ const alt=PL[S.pl][1], d=S.a-alt; return ctl(picks("어느 바다 위일까요?","pl",PL.map(p=>p[0]),S.pl)+GAP+range("사분의 기울기","a",S.a,0,60,1,S.a+"도","0도","60도"))+`<p>${d===0?`사분의 끝에 별이 딱 걸렸어요. 별 높이 <b>${alt}도</b>이니 위도는 약 <b>${alt}도</b>예요.`:d<0?`별보다 ${-d}도 낮아요. 조금 더 올려 보세요.`:`별보다 ${d}도 높아요. 조금 내려 보세요.`}</p>`; },
       r:`북극성은 하늘의 북극에서 1도쯤 떨어져 있어서, 정밀하게 잴 때는 작은 보정을 더해요.`,
       scene:S=>{ const alt=PL[S.pl][1], t=aim(S,alt,S.a,{qx:-170,qz:6}); return {B:[sea(),...t.B],W:t.W,L:[above(t.star,"북극성"),under(t.q,"사분의"),t.lab],V:[[t.ax+t.D,t.ay,t.az+t.D*.7]]}; }},
      {n:"한낮의 해",k:"직접 해보기",h:"낮에는 해의 가장 높은 높이를 재요",
       b:`<p>별이 안 보이는 낮에는 해를 재요. 해는 한낮에 가장 높아요. 해가 적도 위에 오는 춘분과 추분에는 <b>위도 = 90도 − 해 높이</b>예요.</p>`,
       c:S=>{ const l=90-S.h; return ctl(range("한낮의 해 높이","h",S.h,20,80,1,S.h+"도","낮게","높게"))+`<p>90 − ${S.h} = 위도 <b>${l}도</b>예요. ${l>=33&&l<=39?"우리나라 바다쯤이에요.":l<33?"우리나라보다 남쪽이에요.":"우리나라보다 북쪽이에요."}</p>`; },
       r:`해 높이와 위도를 더하면 늘 90도예요. 해가 머리 바로 위(90도)에 오면 적도에 있다는 뜻이에요.`,
       scene:S=>{ const t=aim(S,S.h,S.h,{qx:-190,D:170,icon:"bolt"}), a=part("bar","b1",150,60,{w:60,d:60,h:S.h*2,m:"sun"}), b=part("bar","b2",150,60,{w:60,d:60,h:(90-S.h)*2,m:"acc",z:S.h*2}); return {B:[...t.B,a,b],W:t.W.slice(0,1),L:[above(t.star,"해"),under(t.q,"사분의"),under(a,`해 높이 ${S.h}도`,{tone:"sun"}),above(b,`위도 ${90-S.h}도`)],V:[[150,60,190]]}; }},
      {n:"날짜 보정",k:"직접 해보기",h:"날짜마다 해의 높이가 달라요",legend:"적위는 어림값이에요. 위치는 위도 35도로 정했어요.",
       b:`<p>해는 여름엔 적도보다 북쪽, 겨울엔 남쪽에 와요. 이 차이를 <b>적위</b>라 하고 날짜별로 표에 적어 둬요. <b>위도 = 90도 − 해 높이 + 적위</b>예요.</p>`,
       c:S=>{ const d=DAYS[S.dt][1], alt=90-TRUE_LAT+d, l=S.tb?lat3(d,alt):90-alt, err=Math.abs(l-TRUE_LAT); return ctl(picks("날짜","dt",DAYS.map(x=>x[0]),S.dt)+GAP+picks("적위표","tb",["안 봐요","봐요"],S.tb))+`<p>${DAYS[S.dt][2]}에는 적위가 <b>${d>0?"+":""}${d}도</b>예요. ${S.tb?`표를 더하면 위도 <b>${num1(l)}도</b>로 맞아요.`:err?`표 없이 구하면 <b>${num1(err)}도</b>, 약 ${num(err*KM)}km 틀려요.`:"이 날은 적위가 0이라 맞아요."}</p>`; },
       scene:S=>{ const d=DAYS[S.dt][1], alt=90-TRUE_LAT+d, l=S.tb?lat3(d,alt):90-alt, ok=Math.abs(l-TRUE_LAT)<.05, bs=[part("bar","m1",-90,60,{w:56,d:56,h:alt*2,m:"sun"}),part("bar","m2",60,60,{w:56,d:56,h:l*2,m:ok?"acc":"bad"}),part("bar","m3",210,60,{w:56,d:56,h:TRUE_LAT*2,m:"green"})], t=part("doc","tb",-250,60,{m:S.tb?"sun":"white"}); return {B:[t,...bs],L:[under(t,"적위표",{tone:S.tb?"sun":"mute"}),above(bs[0],`잰 ${num1(alt)}도`),above(bs[1],`계산 ${num1(l)}도`,{tone:ok?"ok":"bad",dy:-44}),above(bs[2],"진짜 35도",{tone:"ok"})],V:[[60,60,200]]}; }},
      {n:"육분의",k:"직접 해보기",h:"거울로 해를 수평선까지 끌어내려요",
       b:`<p>흔들리는 배에서는 해와 수평선을 한꺼번에 봐야 해요. <b>육분의</b>는 거울로 해를 수평선까지 끌어내려요. 거울을 1도 돌리면 빛은 2도 꺾여요.</p>`,
       c:S=>{ const T=[30,52,76][S.tt], g=T-2*S.m; return ctl(picks("해의 높이","tt",["30도","52도","76도"],S.tt)+GAP+range("움직이는 거울","m",S.m,0,60,1,S.m+"도","0도","60도"))+`<p>${g>0?`해가 수평선보다 ${g}도 위에 있어요. 거울을 더 돌려요.`:g<0?`${-g}도 지나쳤어요. 조금 되돌려요.`:`딱 겹쳤어요! 거울 ${S.m}도 × 2 = 해 높이 <b>${T}도</b>예요.`}</p>`; },
       r:`육분의는 1700년대에 퍼졌어요. 눈금이 6분의 1 원(60도)이어도 거울 덕에 120도까지 재요.`,
       scene:S=>{ const T=[30,52,76][S.tt], g=T-2*S.m, sx=part("heritage4Sextant","sx",-170,60,{kind:"sext",arm:S.m,w:130,h:88}), p=sea({w:420,d:200,h:4},30,60), sun=part("chip","sun",120,60,{w:46,d:46,h:20,m:g?"sun":"bad",icon:"bolt",z:4+Math.max(-12,g)*2.4}); return {B:[p,sx,sun],W:[{p:[[-20,60,5],[260,60,5]],tone:"mute"}],L:[under(sx,"육분의"),above(sun,g?`수평선 위 ${Math.max(0,g)}도`:"수평선에 닿았어요",{tone:g?"mute":"ok"})],V:[[120,60,150]]}; }},
      {n:"손 어림",k:"직접 해보기",h:"기구가 없으면 손으로 어림해요",legend:"손 폭의 각도는 어림값이고 사람마다 달라요.",
       b:`<p>팔을 쭉 뻗으면 <b>주먹 하나는 약 10도</b>, 새끼손가락 폭은 약 1도예요. 기구가 없을 때도 별 높이를 짐작할 수 있어요.</p>`,
       c:S=>{ const alt=PL[S.pl][1], est=10*S.f+S.pn, e=est-alt; return ctl(range("주먹 개수","f",S.f,0,6,1,S.f+"개","0개","6개")+range("새끼손가락 개수","pn",S.pn,0,9,1,S.pn+"개","0개","9개"))+`<p>${PL[S.pl][0]}의 북극성이에요. 어림 ${est}도, 진짜 ${alt}도예요. ${e===0?"딱 맞았어요!":`${Math.abs(e)}도 ${e>0?"높게":"낮게"} 읽어서 위치가 약 <b>${num(Math.abs(e)*KM)}km</b> 틀려요.`}</p>`; },
       r:`어림이라 한 번에 정확하진 않아요. 여러 번 재서 평균을 내면 오차가 줄어요.`,
       scene:S=>{ const alt=PL[S.pl][1], B=[], p=part("person","me",-250,60,{m:"sun"}); seq(S.f,i=>B.push(part("pack","f"+i,-70,60,{w:56,d:56,h:30,z:i*30,m:"card",text:"주먹",fs:14}))); seq(S.pn,i=>B.push(part("pack","k"+i,-70,60,{w:56,d:56,h:3,z:S.f*30+i*3,m:"sun"}))); const t=part("bar","tr",110,60,{w:56,d:56,h:alt*3,m:"acc"}), st=part("chip","st",110,60,{w:46,d:46,h:20,m:"sun",icon:"star",z:alt*3}); return {B:[p,...B,t,st],L:[under(p,"팔을 뻗은 사람"),above(st,`별 높이 ${alt}도`),{id:"est",x:-70,y:60,z:10*S.f*3+S.pn*3+30,dy:-18,text:`어림 ${10*S.f+S.pn}도`,tone:"sun"}],V:[[110,60,260]]}; }},
      {n:"위도 따라가기",k:"직접 해보기",h:"위도를 맞춘 뒤 한 방향으로 가요",legend:"한 칸은 위도 1도, 동쪽 한 칸은 하루 항해로 정한 예시예요.",
       b:`<p>항구의 위도를 알면 먼저 그 위도까지 가요. 그다음 위도를 지키며 동쪽으로 가면 돼요. 항구는 위도 35도, 동쪽 어딘가에 있어요.</p>`,
       c:S=>{ const near=S.la===35&&S.lo>=6, dock=S.la===35&&S.lo===8, over=S.la===35&&S.lo>8; return ctl(act("n","북쪽 한 칸")+act("s","남쪽 한 칸",1)+act("e","동쪽 한 칸")+act("reset","처음으로",1))+`<p>${dock?"도착! 항구 불빛을 만났어요.":over?"항구를 지나쳤어요. 동쪽으로 얼마나 왔는지는 몰라요.":near?"수평선에 불빛이 보여요.":S.la<35?"북극성이 낮아요. 항구보다 남쪽이에요.":S.la>35?"북극성이 높아요. 항구보다 북쪽이에요.":"위도는 맞았어요. 항구가 얼마나 먼지는 몰라요."}</p>`; },
       r:`위도로는 동서를 몰라요. 별로 방향 찾기는 ancient 앱의 ‘별과 나침반으로 길 찾기’에서 봐요.`,
       scene:S=>{ const near=S.la===35&&S.lo>=6, rows=seq(7,i=>({p:[[-300,120-i*40,1],[300,120-i*40,1]],tone:i===4?"sun":"mute"})), ship=part("heritage4Ship","ship",-250+S.lo*50,120-(S.la-31)*40,{w:64,d:34,h:58,z:6}), port=near?part("heritage4Lamp","port",150,-40,{w:56,d:56,h:100,lit:true,spin:20,beam:60,one:true,z:6}):{id:"portG",x:122,y:-68,z:6,w:56,d:56,h:40,tone:"ghost",face:"?"};
         return {B:[sea({w:640,d:300},0,0),ship,port],W:rows,L:[above(ship,`위도 ${S.la}도`,{tone:"sun"}),above(port,near?"항구 (위도 35도)":"항구는 어디쯤?",{tone:near?"ok":"mute"}),...[31,33,35,37].map(l=>({id:"r"+l,x:335,y:120-(l-31)*40,z:0,dy:0,text:l+"도",tone:"mute"}))],V:[[-300,150,0],[350,-150,0]]}; }},
      {n:"각도 오차",k:"직접 해보기",h:"1도가 틀리면 60해리가 틀려요",legend:"해리와 킬로미터는 계산한 값이에요.",
       b:`<p>위도 <b>1도</b>는 어디서나 약 <b>60해리</b>(111km)예요. 각도를 조금만 잘못 읽어도 내 위치가 이만큼씩 달라져요.</p>`,
       c:S=>ctl(range("틀린 각도","e",S.e,0,5,.5,S.e+"도","0도","5도"))+`<p>${S.e}도 × 60 = <b>${num(S.e*60)}해리</b>, 약 ${num(S.e*KM)}km예요. ${S.e===0?"틀리지 않았어요.":S.e<=1?"항구 가까이에서는 바위나 얕은 곳을 만날 수 있는 거리예요.":"이만큼 틀리면 엉뚱한 바다에 있는 셈이에요."}</p>`,
       r:`1해리는 1.852km예요. 위도 1분(1도의 60분의 1)이 1해리가 되도록 정한 길이라서 위도 계산과 잘 맞아요.`,
       scene:S=>{ const a=part("heritage4Ship","a",-60,100,{w:80,d:44,h:58,z:6}), b=part("heritage4Ship","b",90,100-S.e*36,{w:80,d:44,h:58,m:"white",z:6}); return {B:[sea({w:420,d:300},15,10),a,b],W:[{p:[[-60,100,10],[-60,100-S.e*36,10],[90,100-S.e*36,10]],tone:S.e?"bad":"mute"}],L:[under(a,"진짜 위치"),above(b,"내가 짐작한 곳",{tone:S.e?"bad":"mute"}),{id:"gap",x:-150,y:100-S.e*18,z:10,dy:-8,text:S.e?`${num(S.e*60)}해리`:"같아요",tone:S.e?"bad":"ok"}],V:[[0,-60,40]]}; }},
      {n:"연습",k:"직접 해보기",h:"한낮의 해로 내 위도를 구해요",legend:"날짜 보정값은 어림값이에요.",
       b:`<p>한낮에 해 높이를 쟀어요. 날짜를 고르고, 높이를 맞춰서 위도를 계산해요. 막대로 우리나라 바다와 견줘 보세요.</p>`,
       c:S=>{ const d=DAYS[[2,0,5][S.dt3]][1], l=90-S.h2+d; return ctl(picks("날짜","dt3",["하지","춘분과 추분","동지"],S.dt3)+GAP+range("한낮의 해 높이","h2",S.h2,20,85,1,S.h2+"도","낮게","높게"))+`<p>90 − ${S.h2} ${d<0?"−":"+"} ${Math.abs(d)} = 위도 <b>${num1(l)}도</b>. <b>${where(l)}</b>쯤이에요.</p>`; },
       r:`위도만 알면 가로줄 하나 위에 있다는 것뿐이에요. 줄 위 어디인지는 경도가 필요해요. 위치 계산은 sat 앱의 ‘내 위치 찾기’에서 이어져요.`,
       scene:S=>{ const d=DAYS[[2,0,5][S.dt3]][1], l=90-S.h2+d, h=v=>Math.max(6,(v-28)*9), me=part("bar","me",-260,60,{w:60,d:60,h:h(l),m:"sun"}), B=PL.map((p,i)=>part("bar","c"+i,-130+i*130,60,{w:60,d:60,h:h(p[1]),m:"navy"})); return {B:[me,...B],L:[above(me,`내 위도 ${num1(l)}도`,{tone:"sun"}),...B.map((b,i)=>under(b,`${PL[i][0].slice(0,2)} ${PL[i][1]}도`,{tone:"mute"}))],V:[[0,60,170]]}; }}
    ]});
})();

const DEADRECK=(()=>{
  const HD=["북","북동","동","남동","남","남서","서","북서"], r1=v=>Math.round(v*10)/10, KM=1.852;
  const vec=(hd,dist)=>[dist*Math.sin(hd*Math.PI/4),dist*Math.cos(hd*Math.PI/4)];
  const ew=E=>Math.abs(r1(E))<.1?"동서로는 그대로":`${E>0?"동":"서"}쪽 ${num1(Math.abs(r1(E)))}해리`, ns=N=>Math.abs(r1(N))<.1?"남북으로는 그대로":`${N>0?"북":"남"}쪽 ${num1(Math.abs(r1(N)))}해리`;
  const sea=(o={},cx=0,cy=0)=>part("pad","sea",cx,cy,{w:420,d:360,h:6,m:"teal",...o});
  const TARGET=[20,8], ST=[-170,70], K3=6;
  const legsPos=legs=>{ let E=0,N=0; const pts=[[0,0]]; for(const [h,k] of legs){ const [e,n]=vec(h,k); E+=e; N+=n; pts.push([E,N]); } return {E,N,pts}; };
  const LOG=[[1,4,3],[2,5,2],[3,3,4],[0,4,2]], DIRNAME=a=>HD[Math.round((((a%360)+360)%360)/45)%8];
  const HUD=[
    S=>[["알아야 할 것","셋",0]],
    S=>{ const d=S.kn*S.hr; return [["간 거리",d+"해리",1],["시간",S.hr+"시간",0]]; },
    S=>{ const p=legsPos(S.legs), g=Math.hypot(p.E-TARGET[0],p.N-TARGET[1]); return [["지난 시간",S.legs.length+"시간",0],["섬까지",num1(r1(g))+"해리",1]]; },
    S=>{ const lee=S.lee*Math.PI/180, E=30*Math.cos(lee), N=-30*Math.sin(lee)+6*S.cur, e=Math.hypot(E-30,N); return [["벗어난 거리",num1(r1(e))+"해리",1],["약",num(e*KM)+"km",0]]; },
    S=>{ const dist=120*S.dy, c=dist*Math.sin(S.th*Math.PI/180), a=dist*S.sp/100; return [["지난 날",S.dy+"일",0],["틀린 거리",num(Math.hypot(c,a))+"해리",1]]; },
    S=>[["지난 날",S.day+"일",0],["짐작과 진짜의 차이",num(Math.hypot(S.ex,S.ey))+"해리",1]],
    S=>{ const p=legsPos(LOG.slice(0,S.n).map(([h,k,t])=>[h,k*t])); return [["적은 줄",S.n+" / "+LOG.length,0],["출발점에서",num1(r1(Math.hypot(p.E,p.N)))+"해리",1]]; },
    S=>[["쓰는 센서","방향과 속도",0]]
  ];
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"dead-reckoning",title:"속도와 시간으로 어림하기",sub:"땅이 안 보여도 방향, 속도, 시간으로 지금 위치를 짐작해요.",legend:EX,key:"추측 항법 속도 시간 거리 해리 노트 조류 항해 일지 오차",
    init:()=>({step:0,hd:2,kn:5,hr:6,legs:[],cur:1.5,lee:4,th:3,sp:10,dy:5,day:0,ex:0,ey:0,hist:[],fixed:0,msg:"",n:0,r:rng(7)}),
    enter:S=>{ if(S.step===2){ S.legs=[]; S.kn=4; } if(S.step===5){ S.day=0; S.ex=S.ey=0; S.hist=[]; S.fixed=0; S.msg=""; S.r=rng(7); } if(S.step===6) S.n=0; },
    acts:{ go:S=>{ if(S.legs.length<8) S.legs.push([S.hd,S.kn]); }, undo:S=>{ S.legs.pop(); }, clear:S=>{ S.legs=[]; },
      day:S=>{ if(S.day>=12) return; S.day++; S.ex+=(S.r()-.5)*28; S.ey+=(S.r()-.5)*28; S.hist.push(Math.hypot(S.ex,S.ey)); S.msg=""; },
      fix:S=>{ if(S.day>0&&S.day%3===0&&Math.hypot(S.ex,S.ey)>0){ S.ex=S.ey=0; S.fixed++; S.hist.push(0); S.msg="ok"; } else S.msg=Math.hypot(S.ex,S.ey)>0?"no":"zero"; },
      next:S=>{ if(S.n<LOG.length) S.n++; }, back:S=>{ S.n=0; }},
    goals:[["세 가지로 위치 짐작",0],["거리는 속도 × 시간",1],["점으로 길 그리기",2],["조류와 바람의 영향",3],["하루하루 쌓이는 오차",4],["육지를 보고 바로잡기",5],["항해 일지 쓰기",6],["오늘의 어림 위치",7]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"세 가지",k:"개념",h:"방향, 속도, 시간만 있으면 돼요",
       b:`<p>눈에 보이는 땅이 없어도 <b>방향, 속도, 시간</b> 세 가지를 알면 지금 위치를 짐작할 수 있어요. 이것을 <b>추측 항법</b>이라고 해요.</p><p>1노트는 한 시간에 1해리를 가는 빠르기예요.</p>`,
       scene:()=>{ const a=part("chip","dir",-250,-150,{m:"acc",text:"방향",fs:24}), b=part("chip","spd",-250,0,{m:"sun",text:"속도",fs:24}), c=part("clock","tm",-250,150,{t:.25}), s=part("heritage4Ship","ship",110,0,{w:120,d:62,h:70});
         return {B:[a,b,c,s],W:[{...link(a,s,{turn:"x"}),flow:go2(2.2,"sun",2)},{...link(b,s),flow:go2(1.8,"sun",2)},{...link(c,s,{turn:"x"}),flow:go2(2.2,"sun",2)}],L:[under(a,"나침반으로 재요"),under(b,"매듭 줄로 재요"),under(c,"모래시계로 재요"),above(s,"지금 위치는?",{tone:"sun"})]}; }},
      {n:"어림 위치",k:"직접 해보기",h:"거리는 속도 × 시간이에요",legend:"그림의 크기는 실제보다 늘려서 그렸어요.",
       b:`<p>5노트로 6시간을 가면 5 × 6 = 30해리예요. 방향까지 알면 출발점에서 얼마나 떨어졌는지 알 수 있어요.</p>`,
       c:S=>{ const d=S.kn*S.hr, [E,N]=vec(S.hd,d); return ctl(range("가는 방향","hd",S.hd,0,7,1,HD[S.hd],"북","북서")+range("속도","kn",S.kn,1,8,1,S.kn+"노트","느리게","빠르게")+range("가는 시간","hr",S.hr,1,12,1,S.hr+"시간","1시간","12시간"))+`<p>${S.kn} × ${S.hr} = <b>${d}해리</b>, ${HD[S.hd]}쪽이에요.</p>`; },
       scene:S=>{ const d=S.kn*S.hr, [E,N]=vec(S.hd,d), k=1.8, dock=part("pack","dock",0,0,{w:56,d:56,h:18,m:"sun",z:6,text:"출발",fs:13}), s=part("heritage4Ship","ship",E*k,-N*k,{w:78,d:42,h:60}); return {B:[sea({w:440,d:440}),dock,s],W:[{p:[[0,0,10],[E*k,-N*k,10]],tone:"sun"}],L:[above(s,`${d}해리`,{tone:"sun"}),...[["북",0,-215],["남",0,215],["동",215,0],["서",-215,0]].map(([t,x,y])=>({id:"c"+t,x,y,z:0,dy:0,text:t,tone:"mute"}))],V:[[0,-215,0],[0,215,0]]}; }},
      {n:"점 찍기",k:"직접 해보기",h:"한 시간마다 점을 찍어 길을 그려요",legend:"섬의 위치와 모든 숫자는 예시예요.",
       b:`<p>한 시간마다 점을 찍으면 길이 보여요. 섬은 동쪽 20해리, 북쪽 8해리에 있어요. 한 시간씩 가며 닿아 보세요.</p>`,
       c:S=>{ const p=legsPos(S.legs), g=Math.hypot(p.E-TARGET[0],p.N-TARGET[1]), ok=g<=3; return ctl(range("방향","hd",S.hd,0,7,1,HD[S.hd],"북","북서")+pickN("속도","kn",[2,3,4,6],S.kn,"노트")+act("go","한 시간 가기")+act("undo","한 칸 지우기",1))+`<p>${ok?"섬에 닿았어요!":`섬까지 <b>${num1(r1(g))}해리</b> 남았어요.`}</p>`; },
       scene:S=>{ const p=legsPos(S.legs), pt=([e,n])=>[ST[0]+e*K3,ST[1]-n*K3], [sx,sy]=pt([p.E,p.N]), isl=part("pad","isl",...pt(TARGET),{w:72,d:72,h:14,m:"green",z:6}), s=part("heritage4Ship","ship",sx,sy,{w:70,d:38,h:58,z:6}), dots=p.pts.slice(0,-1).map((q,i)=>({id:"dot"+i,x:pt(q)[0]-5,y:pt(q)[1]-5,z:7,w:10,d:10,h:6,tone:"sun"}));
         return {B:[sea({w:600,d:300},0,10),isl,...dots,s],W:[{p:p.pts.map(q=>[...pt(q),8]).concat([]),tone:"sun"}],L:[above(isl,"섬",{tone:"ok"}),above(s,S.legs.length?`${S.legs.length}시간`:"출발",{tone:"sun"})],V:[[-300,150,0],[300,-140,0]]}; }},
      {n:"조류와 바람",k:"직접 해보기",h:"물과 바람이 배를 밀어요",legend:"조류는 북쪽으로 흐르고, 바람은 배를 남쪽으로 밀어요(예시).",
       b:`<p>5노트로 6시간 동쪽으로 가면 30해리 앞에 닿아야 해요. 그런데 바닷물(<b>조류</b>)이 흐르고 옆바람이 불면 배는 계획한 길에서 벗어나요.</p>`,
       c:S=>{ const lee=S.lee*Math.PI/180, E=30*Math.cos(lee), N=-30*Math.sin(lee)+6*S.cur, e=Math.hypot(E-30,N); return ctl(range("북쪽으로 흐르는 조류","cur",S.cur,0,3,.5,S.cur+"노트","없음","세게")+range("바람에 밀리는 각도","lee",S.lee,0,10,1,S.lee+"도","없음","크게"))+`<p>${e<.5?"계획한 곳에 거의 그대로 닿아요.":`6시간 뒤 계획한 곳에서 <b>${num1(r1(e))}해리</b>, 약 ${num(e*KM)}km 벗어나요.`} ${S.cur?`조류만 ${num1(S.cur*6)}해리를 밀어요.`:""}</p>`; },
       r:`조류는 6시간쯤마다 방향이 바뀌는 곳이 많아서, 오래 가면 어느 정도 서로 지워져요. 그래도 항구 가까이에서는 큰 영향을 줘요.`,
       scene:S=>{ const lee=S.lee*Math.PI/180, E=30*Math.cos(lee), N=-30*Math.sin(lee)+6*S.cur, k=7, st=[-230,40], tg=part("pad","tg",st[0]+30*k,st[1],{w:60,d:60,h:6,m:"sun",z:6}), s=part("heritage4Ship","ship",st[0]+E*k,st[1]-N*k,{w:80,d:44,h:60,z:6}), s0=part("pad","st",st[0],st[1],{w:50,d:50,h:6,m:"white",z:6});
         return {B:[sea({w:560,d:300},0,10),s0,tg,s],W:[{p:[[st[0],st[1],8],[tg.x+30,tg.y+30,8]],tone:"mute"},{p:[[st[0],st[1],8],[st[0]+E*k,st[1]-N*k,8]],tone:"sun"}],L:[above(tg,"계획한 곳",{tone:"mute"}),above(s,"실제 도착",{tone:"sun"}),under(s0,"출발",{tone:"mute"})],V:[[-250,150,0],[250,-120,0]]}; }},
      {n:"쌓이는 오차",k:"직접 해보기",h:"하루가 지날수록 오차가 커져요",legend:"하루 120해리(5노트)로 달린다고 정한 예시예요.",
       b:`<p>나침반이 조금 틀리고 속도를 잘못 읽으면 어떻게 될까요? 한 번의 오차는 작아도 날마다 <b>쌓여요</b>. 막대는 날짜별 오차예요.</p>`,
       c:S=>{ const dist=120*S.dy, c=dist*Math.sin(S.th*Math.PI/180), a=dist*S.sp/100, e=Math.hypot(c,a); return ctl(range("나침반이 틀린 각도","th",S.th,0,6,1,S.th+"도","0도","6도")+range("속도를 틀리게 읽은 정도","sp",S.sp,0,20,2,S.sp+"%","0%","20%"))+`<p>막대를 눌러 날을 골라요. ${S.dy}일이면 ${num(dist)}해리를 가고, 옆으로 ${num(c)}해리, 앞뒤로 ${num(a)}해리 틀려서 <b>약 ${num(e)}해리</b>예요.</p>`; },
       r:`오차가 거리에 비례해서 커지니, 먼 바다일수록 중간에 위치를 바로잡는 일이 중요해요.`,
       scene:S=>{ const v=seq(10,i=>{ const d=120*(i+1); return Math.hypot(d*Math.sin(S.th*Math.PI/180),d*S.sp/100); }), mx=Math.max(1,...v), B=chart(v,{sp:54,w:36,d:60,unit:150/Math.max(mx,250),id:"er",lag:20,tone:i=>i===S.dy-1?"sun":"acc"}).map((b,i)=>({...b,hit:["dy",i+1]})); return {B,L:[above(B[S.dy-1],`${S.dy}일 ${num(v[S.dy-1])}해리`,{tone:"sun"})],V:[[0,0,170]]}; }},
      {n:"육지 보기",k:"직접 해보기",h:"육지가 보이면 위치를 바로잡아요",legend:"오차는 시드가 있는 모의 값이에요. 3일마다 육지가 보인다고 정했어요.",
       b:`<p>하루가 지날 때마다 오차가 조금씩 쌓여요. 3일마다 등대가 있는 곶이 보여요. 이때 위치를 바로잡으면 오차가 0이 돼요.</p>`,
       c:S=>{ const e=Math.hypot(S.ex,S.ey), land=S.day>0&&S.day%3===0; return ctl(act("day","하루 가기")+act("fix","등대를 보고 고치기",1))+`<p>${S.msg==="ok"?"곶의 등대와 맞춰서 위치를 고쳤어요. 짐작과 진짜가 다시 같아졌어요.":S.msg==="no"?"아직 육지가 안 보여요. 하루를 더 가요.":S.msg==="zero"?"지금은 짐작이 맞아요. 하루 더 가 봐요.":S.day===0?"하루 가기를 눌러 보세요.":`${S.day}일째예요. 짐작과 진짜가 <b>${num(e)}해리</b> 떨어져 있어요.${land?" 곶이 보여요!":""}`}</p>`; },
       r:`위치를 고치는 일을 ‘위치 맞추기’라고 해요. 육지 모양, 등대, 별 높이로 바로잡고 거기서 다시 짐작을 이어 가요.`,
       scene:S=>{ const land=S.day>0&&S.day%3===0, cl=v=>Math.max(-150,Math.min(150,v*3)), real=part("heritage4Ship","real",-40,60,{w:76,d:42,h:58,z:6}), est=part("pad","est",-40+cl(S.ex),60-cl(S.ey),{w:56,d:56,h:5,m:S.ex||S.ey?"bad":"sun",z:6}), lamp=land?part("heritage4Lamp","lh",190,-50,{w:60,d:60,h:110,z:6}):{id:"lhG",x:160,y:-80,z:6,w:60,d:60,h:40,tone:"ghost",face:"?"}, h=S.hist.slice(-10), B=chart(h,{x:-290,y:170,sp:28,w:18,d:36,unit:2,id:"hs",min:2,lag:0,tone:i=>h[i]?"bad":"green"}).map(b=>({...b,z:6}));
         return {B:[sea({w:640,d:380},0,40),est,real,lamp,...B],W:[{p:[[-40,60,12],[-40+cl(S.ex),60-cl(S.ey),12]],tone:S.ex||S.ey?"bad":"mute"}],L:[under(real,"진짜 위치",{tone:"mute"}),above(est,"내 짐작",{tone:S.ex||S.ey?"bad":"ok"}),above(lamp,land?"곶의 등대":"육지가 안 보여요",{tone:land?"ok":"mute"})],V:[[-300,210,0],[300,-140,0]]}; }},
      {n:"항해 일지",k:"직접 해보기",h:"구간마다 적고 더해요",legend:"일지의 숫자는 예시예요.",
       b:`<p>일지에 방향과 속도를 적고, 줄마다 동쪽과 북쪽으로 간 거리를 더해요.</p>`,
       c:S=>{ const rows=LOG.slice(0,S.n).map(([h,k,t],i)=>{ const [e,n]=vec(h,k*t); return [i+1,HD[h],k*t+"해리",r1(e),r1(n)]; }), p=legsPos(LOG.slice(0,S.n).map(([h,k,t])=>[h,k*t])); return ctl(act("next","다음 줄 계산")+act("back","처음부터",1))+(S.n?table(["줄","방향","거리","동","북"],[...rows,["합","","",r1(p.E),r1(p.N)]]):"")+`<p>${!S.n?"다음 줄 계산을 눌러 봐요.":S.n<LOG.length?"서쪽과 남쪽은 빼요.":`돌아가려면 ${DIRNAME(Math.atan2(-p.E,-p.N)*180/Math.PI)}쪽으로 <b>${num1(r1(Math.hypot(p.E,p.N)))}해리</b>예요.`}</p>`; },
       scene:S=>{ const p=legsPos(LOG.slice(0,S.n).map(([h,k,t])=>[h,k*t])), k=5, o=[-150,60], pt=([e,n])=>[o[0]+e*k,o[1]-n*k], [sx,sy]=pt([p.E,p.N]), home=part("pad","home",...o,{w:56,d:56,h:8,m:"sun",z:6}), s=part("heritage4Ship","ship",sx,sy,{w:70,d:38,h:58,z:6}), dots=p.pts.slice(1,-1).map((q,i)=>({id:"ld"+i,x:pt(q)[0]-5,y:pt(q)[1]-5,z:7,w:10,d:10,h:6,tone:"sun"}));
         return {B:[sea({w:640,d:340},0,10),home,...dots,...(S.n?[s]:[])],W:[{p:p.pts.map(q=>[...pt(q),8]),tone:"sun"},...(S.n===LOG.length?[{p:[[sx,sy,8],[o[0],o[1],8]],tone:"bad"}]:[])],L:[under(home,"출발",{tone:"mute"}),...(S.n?[above(s,S.n===LOG.length?"돌아갈 길":`${S.n}번째 줄`,{tone:"sun"})]:[])],V:[[-300,150,0],[300,-140,0]]}; }},
      {n:"오늘",k:"개념",h:"지금도 같은 생각을 써요",
       b:`<p>터널에서는 위성 신호가 끊겨요. 이때 내비게이션은 바퀴 속도와 방향 센서로 위치를 이어서 짐작해요. 옛 추측 항법과 같은 생각이에요.</p><p>센서로 하는 관성 항법과 위성은 sat 앱에서 봐요.</p>`,
       scene:()=>{ const a=part("heritage4Ship","old",-230,0,{w:120,d:62,h:70}), b=part("phone","new",160,0,{w:56,d:34,h:110,icon:"loop",c:"var(--acc)"}); return {B:[a,b],W:[{...link(a,b),flow:go2(2.4,"sun",3)}],L:[under(a,"옛 배의 도구"),under(b,"오늘의 센서"),{id:"same",x:-35,y:0,z:0,dy:-80,text:"같은 생각",tone:"sun"}]}; }}
    ]});
})();

const LONGPROB=(()=>{
  const r1=v=>Math.round(v*10)/10, KM=1.852, LATS=[0,35,50], LN=["적도","위도 35도","위도 50도"];
  const fmt=t=>t===12?"낮 12시":`${t<12?"오전":"오후"} ${(Math.floor(t)%12)||12}시${t%1?" 30분":""}`;
  const sea=(o={},cx=0,cy=0)=>part("pad","sea",cx,cy,{w:420,d:300,h:6,m:"teal",...o});
  const EV=[["1707년 사고","영국 해군 함대가 안개 속에서 위치를 잘못 알고 실리 제도의 암초에 부딪혔어요. 천 명이 넘는 사람이 목숨을 잃었다고 전해져요."],["1714년 경도법","영국 의회가 경도를 재는 방법을 찾는 사람에게 상금을 주는 경도법을 만들었어요. 가장 큰 상금은 2만 파운드였어요."],["상금 조건","가장 큰 상금은 경도를 반 도 안으로 맞혀야 했어요. 반 도는 시계로 2분이에요. 6주 항해라면 하루 2.9초 안으로 맞아야 해요."]];
  const HUD=[
    S=>[["위도","별이 알려 줘요",0],["경도","기준이 없어요",1]],
    S=>[["지난 시간",S.h+"시간",0],["돈 각도",15*S.h+"도",1]],
    S=>{ const d=(S.t-12)*15; return [["시각 차",Math.abs(S.t-12)+"시간",0],["경도 차",Math.abs(d)+"도",1]]; },
    S=>{ const n=S.ce*15*Math.cos(LATS[S.lt]*Math.PI/180); return [["시계 오차",S.ce+"분",0],["위치 오차",num(n)+"해리",1]]; },
    S=>[["살펴보는 일",EV[S.ev][0],0]],
    S=>[["방법","셋",0]],
    S=>{ const n=S.ce2*15*Math.cos(35*Math.PI/180); return [["계산한 경도 차",r1((S.t2-S.ce2/60-12)*15)+"도",0],["진짜와 차이",num(n)+"해리",1]]; }
  ];
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"longitude-problem",title:"경도 문제",sub:"위도는 별로 되는데, 동서 위치는 왜 그렇게 어려웠을까요?",legend:EX,key:"경도 시각 차 15도 1시간 경도법 달 거리법 시계 해리 1707년 1714년",
    init:()=>({step:0,h:6,t:14,lt:1,ce:4,ev:0,t2:14,ce2:3}),
    goals:[["위도와 경도의 다른 점",0],["1시간에 15도",1],["시각 차로 경도 구하기",2],["시계 오차와 거리",3],["1707년과 경도법",4],["시계 말고 다른 방법",5],["시계로 경도 풀어 보기",6]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"위도와 달라요",k:"개념",h:"동서로 가면 별 높이가 그대로예요",
       b:`<p>위도는 북극성과 해가 알려 줘요. 그런데 같은 위도에서 동서로 움직이면 별 높이가 똑같아서, 하늘만 봐서는 얼마나 갔는지 알 수 없어요.</p><p>이 동서 위치가 <b>경도</b>예요.</p>`,
       scene:()=>{ const g=part("globe","gl",-250,0), a=part("heritage4Ship","a",-30,40,{w:84,d:46,h:62,z:6}), b=part("heritage4Ship","b",170,40,{w:84,d:46,h:62,z:6}); return {B:[g,sea({w:330,d:170},70,40),a,b],W:[{p:[[2,40,12],[130,40,12]],tone:"sun",arrow:1}],L:[under(g,"지구",{tone:"mute"}),above(a,"별 높이 37도",{tone:"sun"}),above(b,"별 높이 37도",{tone:"sun"}),{id:"same",x:70,y:40,z:0,dy:50,text:"서로 얼마나 먼지 몰라요",tone:"bad"}],V:[[70,170,0]]}; }},
      {n:"360도",k:"직접 해보기",h:"지구는 하루에 360도 돌아요",legend:"하루를 24시간으로 두고 계산했어요.",
       b:`<p>지구는 24시간에 한 바퀴, 즉 360도를 돌아요. 360 ÷ 24 = <b>15</b>예요. 한 시간에 15도, 4분에 1도씩 돌아요.</p>`,
       c:S=>ctl(range("지난 시간","h",S.h,0,24,1,S.h+"시간","0시간","24시간"))+`<p>${S.h} × 15 = <b>${15*S.h}도</b>${S.h===24?"예요. 딱 한 바퀴를 돌았어요.":"를 돌았어요. 켜진 막대 하나가 한 시간이에요."}</p>`,
       r:`하루를 평균 태양이 한 바퀴 도는 시간으로 계산했어요. 별을 기준으로 한 바퀴 도는 시간은 4분쯤 짧아요.`,
       scene:S=>{ const R=150, B=seq(24,i=>{ const a=-Math.PI/2+i/24*2*Math.PI; return part("bar","hr"+i,R*Math.cos(a),R*Math.sin(a),{w:28,d:28,h:i<S.h?30:10,m:i<S.h?"sun":"navy"}); }), g=part("globe","gl",0,0,{w:80,d:80,h:110}); return {B:[g,...B],L:[above(g,`${15*S.h}도 돌았어요`,{tone:"sun"}),{id:"top",x:0,y:-R-30,z:0,dy:0,text:"0시",tone:"mute"}],V:[[0,R+30,0],[0,-R-30,0]]}; }},
      {n:"시각 차",k:"직접 해보기",h:"집 시계와 해의 시각 차가 경도예요",legend:"해가 가장 높은 때를 정오로 보는 단순한 계산이에요.",
       b:`<p>배에 출발한 항구의 시계를 싣고 가요. 배에서 해가 가장 높을 때(정오) 항구 시계가 몇 시인지 보면 돼요. <b>시각 차 × 15도</b>가 경도 차예요.</p>`,
       c:S=>{ const df=S.t-12, d=Math.abs(df)*15; return ctl(range("해가 가장 높을 때 항구 시계","t",S.t,8,16,.5,fmt(S.t),"오전 8시","오후 4시"))+`<p>${df===0?"항구와 같은 경도예요.":`항구와 시각 차 ${Math.abs(df)}시간 × 15 = <b>${d}도</b>예요. ${df>0?"항구 시계가 더 갔으니 항구가 동쪽이고, 배는 서쪽에 있어요.":"항구 시계가 덜 갔으니 항구가 서쪽이고, 배는 동쪽에 있어요."}`}</p>`; },
       r:`해시계의 정오는 날짜에 따라 15분쯤 앞서거나 늦어서, 실제로는 날짜별 표로 고쳐 써요.`,
       scene:S=>{ const df=S.t-12, c=part("clock","home",-230,0,{t:(S.t%12)/12,w:80,d:80,h:100}), s=part("heritage4Ship","ship",200,40,{w:100,d:54,h:70,z:6}), sun=part("chip","sun",200,-70,{w:46,d:46,h:20,m:"sun",icon:"bolt",z:90}); return {B:[sea({w:300,d:200},170,30),c,s,sun],W:[{...link(c,s),flow:go2(2.4,"sun",2)}],L:[under(c,"항구 시계",{tone:"mute"}),above(sun,"정오의 해",{tone:"sun"}),under(s,"배",{tone:"mute"}),{id:"gap",x:-15,y:0,z:0,dy:-34,text:df?`${Math.abs(df)}시간 × 15 = ${Math.abs(df)*15}도`:"차이 없음",tone:"sun"}],V:[[170,170,0]]}; }},
      {n:"시계 오차",k:"직접 해보기",h:"시계가 틀리면 몇 해리가 틀릴까요?",legend:"위도에 따라 달라지는 값은 계산한 거예요.",
       b:`<p>시계가 1분 틀리면 경도는 <b>15분각</b>(0.25도)이 틀려요. 적도에서는 1분각이 1해리라서 15해리, 북쪽으로 갈수록 경도 사이가 좁아져 조금 줄어요.</p>`,
       c:S=>{ const cs=Math.cos(LATS[S.lt]*Math.PI/180), n=S.ce*15*cs; return ctl(range("시계가 틀린 시간","ce",S.ce,0,12,1,S.ce+"분","0분","12분")+GAP+picks("배가 있는 곳","lt",LN,S.lt))+`<p>${S.ce}분 = ${S.ce/4}도. ${LN[S.lt]}에서는 15 × ${S.ce} × ${cs.toFixed(2)} = <b>${num(n)}해리</b>, 약 ${num(n*KM)}km 틀려요.</p>`; },
       r:`위도가 높아질수록 경도 1도 사이의 거리가 cos(위도)배로 줄어요. 그래서 같은 시계 오차도 북쪽에서는 거리가 조금 짧아요.`,
       scene:S=>{ const n=S.ce*15*Math.cos(LATS[S.lt]*Math.PI/180), c=part("clock","ck",-250,-90,{t:S.ce/60,st:S.ce?"bad":"ok",w:80,d:80,h:100}), a=part("heritage4Ship","a",-110,70,{w:80,d:44,h:60,z:6}), b=part("pad","b",-110+n*1.2,70,{w:50,d:50,h:5,m:S.ce?"bad":"sun",z:6}); return {B:[sea({w:560,d:200},20,70),c,a,b],W:[{p:[[-110,70,12],[-110+n*1.2,70,12]],tone:S.ce?"bad":"mute"}],L:[above(c,`${S.ce}분 틀려요`,{tone:S.ce?"bad":"mute"}),above(a,"진짜 위치",{tone:"mute"}),under(b,S.ce?`짐작한 곳 ${num(n)}해리`:"짐작이 맞아요",{tone:S.ce?"bad":"ok"})],V:[[-110+190*1.2,70,0]]}; }},
      {n:"경도법",k:"직접 해보기",h:"1707년의 사고와 1714년의 약속",legend:"사고와 상금은 널리 알려진 내용이에요. 시간 계산은 직접 한 값이에요.",
       b:`<p>경도를 모르면 목숨까지 위험해졌어요. 그래서 나라가 큰 상금을 걸었어요. 아래 세 가지를 차례로 살펴보세요.</p>`,
       c:S=>ctl(picks("살펴볼 일","ev",EV.map(e=>e[0]),S.ev))+`<p>${EV[S.ev][1]}</p>`,
       r:`상금을 노린 방법은 여러 가지였어요. 결국 시계가 가장 믿을 만한 길로 자리 잡았어요.`,
       scene:S=>{ if(S.ev===0){ const rk=[0,1,2].map(i=>part("pad","rk"+i,-30+i*80,-80+(i%2)*40,{w:44,d:44,h:16,m:"off",z:6})), sh=[0,1,2].map(i=>part("heritage4Ship","sh"+i,-150+i*120,70,{w:80,d:44,h:60,z:6,m:i===1?"bad":"card"})); return {B:[sea({w:500,d:300},0,0),...rk,...sh],L:[above(rk[1],"안개 속 암초",{tone:"bad"}),under(sh[1],"부딪힌 배",{tone:"bad"})],V:[[0,170,0]]}; }
         if(S.ev===1){ const d=part("doc","law",-120,0,{w:60,d:24,h:84,m:"white"}), c=part("chip","prize",120,0,{m:"sun",icon:"crown"}); return {B:[d,c],W:[{...link(d,c),flow:go2(2,"sun",2)}],L:[above(d,"경도법 (1714년)",{tone:"sun"}),under(c,"2만 파운드",{tone:"sun"})]}; }
         const c=part("clock","ck",-110,0,{t:2/60,w:80,d:80,h:100}), g=part("globe","half",120,0); return {B:[c,g],L:[under(c,"2분 안으로",{tone:"sun"}),under(g,"반 도 안으로",{tone:"sun"})],W:[{...link(c,g),flow:go2(2,"sun",1)}]}; }},
      {n:"다른 방법",k:"개념",h:"시계 말고도 방법을 찾았어요",
       b:`<table class="calc"><tr><th>방법</th><th>어떻게</th><th>어려움</th></tr><tr><td><b>달 거리법</b></td><td>달과 별 사이 각도를 재요</td><td>계산이 길고 달이 보여야 해요</td></tr><tr><td><b>목성의 달</b></td><td>목성 위성이 가려지는 때를 봐요</td><td>흔들리는 배에서 망원경으로 보기 어려워요</td></tr><tr><td><b>시계</b></td><td>출발 항구의 시각을 들고 가요</td><td>시계가 정확해야 해요</td></tr></table>`,
       scene:()=>{ const s=part("heritage4Sextant","sx",-250,0,{kind:"sext",w:130,h:88}), m=part("chip","moon",-250,-150,{m:"white",text:"달",fs:26}), g=part("globe","gl",0,0), c=part("clock","ck",250,0,{t:.1,w:80,d:80,h:100}); return {B:[s,m,g,c],L:[under(s,"달 거리법"),under(g,"목성의 달"),under(c,"시계")],V:[[-250,0,120],[250,0,100]]}; }},
      {n:"풀어 보기",k:"직접 해보기",h:"시계로 경도를 구해 봐요",legend:"위도 35도에서 시계가 느려진 상황을 가정한 예시예요.",
       b:`<p>항구 시계가 정확하면 경도가 잘 나와요. 시계가 느려지면 결과도 따라 틀려요. 시계를 믿을 수 있어야 경도도 믿을 수 있어요.</p>`,
       c:S=>{ const shown=S.t2-S.ce2/60, tr=(S.t2-12)*15, bl=(shown-12)*15, n=S.ce2*15*Math.cos(35*Math.PI/180); return ctl(range("해가 가장 높을 때 진짜 시각","t2",S.t2,8,16,.5,fmt(S.t2),"오전 8시","오후 4시")+range("시계가 느린 정도","ce2",S.ce2,0,8,1,S.ce2+"분","0분","8분"))+`<p>진짜 경도 차는 <b>${r1(Math.abs(tr))}도</b>, 시계로 구하면 ${r1(Math.abs(bl))}도예요. ${S.ce2?`차이 ${S.ce2/4}도는 약 ${num(n)}해리예요.`:"시계가 정확해서 딱 맞아요."}</p>`; },
       r:`1700년대에는 하루에 몇 초만 틀려도 석 달이면 큰 거리가 돼서, 시계를 만드는 일이 곧 경도를 푸는 일이었어요.`,
       scene:S=>{ const n=S.ce2*15*Math.cos(35*Math.PI/180), h=part("heritage4Lamp","home",-250,40,{w:60,d:60,h:110,lit:true,spin:0,beam:0,one:true,z:6}), a=part("heritage4Ship","a",-40,40,{w:84,d:46,h:62,z:6}), b=part("pad","b",-40+n*1.5,40,{w:50,d:50,h:5,m:S.ce2?"bad":"sun",z:6}); return {B:[sea({w:620,d:200},0,40),h,a,b],W:[{...link(h,a),tone:"mute"}],L:[under(h,"출발 항구",{tone:"mute"}),above(a,"진짜 위치",{tone:"mute"}),under(b,S.ce2?`짐작 ${num(n)}해리 차이`:"짐작이 맞아요",{tone:S.ce2?"bad":"ok"})],V:[[250,40,0]]}; }}
    ]});
})();

const MARINECLK=(()=>{
  const r1=v=>Math.round(v*10)/10, rad=a=>a*Math.PI/180, KM=1.852, ALPHA=12e-6, TT=seq(11,i=>-10+i*5), RATE=2.3;
  const SEA=[["땅 위",6,10,"흔들리지 않아서 진자가 규칙적으로 움직여요."],["잔잔한 바다",16,60,"배가 느리게 흔들려서 진자의 움직임이 조금씩 흐트러져요."],["거친 바다",34,300,"큰 파도가 진자를 마구 흔들어서 시계가 심하게 틀어져요."]];
  const LATS=[0,35,50], LN=["적도","위도 35도","위도 50도"];
  const drift=(T,cm)=>(cm?.05:1)*.5*ALPHA*(20-T)*86400;
  const NAMEC=["A","B","C"];
  const HUD=[
    S=>[["진자 흔들림",SEA[S.sw][1]+"도",0],["하루 오차",["약 10초","약 1분","몇 분"][S.sw],1]],
    S=>[["시계",S.hs?"H4":"H1",0],["크기",S.hs?"지름 약 13cm":"아주 커요",1]],
    S=>{ const d=drift(S.tp,S.cm); return [["온도",S.tp+"도",0],["하루 오차",(d>=0?"+":"−")+Math.abs(d).toFixed(1)+"초",1]]; },
    S=>{ const t=S.sd*S.vd, n=t/240*60*Math.cos(rad(LATS[S.lt])); return [["쌓인 오차",num(t)+"초",0],["위치 오차",num(n)+"해리",1]]; },
    S=>[["실은 시계",S.nc+"대",0]],
    S=>[["시험 항해","1761년",0]],
    S=>[["하루 오차",r1(Math.abs(RATE-S.gs))+"초",0],["지난 날",S.dd+"일",1]]
  ];
  const pend=(deg,x,z)=>{ const L=96, ex=x+L*Math.sin(rad(deg)), ez=z-L*Math.cos(rad(deg)); return [rod("pr",[x,z],[ex,ez],{width:6,y:12,t:6,tone:"dark"}),{...WHEEL,id:"bob",x:ex-15,y:10,z:ez-15,w:30,d:14,h:30,tone:"sun"}]; };
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"marine-chronometer",title:"배에서 쓰는 시계",sub:"흔들리고 더웠다 추웠다 하는 바다에서도 맞는 시계가 필요했어요.",legend:EX,key:"해상 시계 크로노미터 해리슨 진자시계 온도 보정 H4 경도",
    init:()=>({step:0,sw:0,hs:0,tp:20,cm:0,sd:3,vd:60,lt:0,nc:1,br:0,gs:0,dd:30}),
    goals:[["진자시계가 바다에서 틀리는 까닭",0],["해리슨의 해상 시계",1],["온도에 따른 보정",2],["하루 오차와 거리",3],["시계를 여러 대 싣는 까닭",4],["상금 이야기",5],["하루 오차를 알고 고치기",6]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"흔들리는 바다",k:"직접 해보기",h:"진자시계는 배에서 틀려요",legend:"하루 오차와 흔들림 각도는 설명을 위한 예시예요.",
       b:`<p>육지의 시계는 <b>진자</b>(추)가 일정하게 흔들리는 것으로 시간을 재요. 배가 흔들리면 진자의 움직임도 흐트러져요.</p>`,
       c:S=>ctl(picks("시계를 놓은 곳","sw",SEA.map(s=>s[0]),S.sw))+`<p>${SEA[S.sw][3]} 하루에 <b>${["약 10초","약 1분","몇 분"][S.sw]}</b>씩 틀린다고 해 봐요.</p>`,
       r:`진자시계의 구조와 역사는 ancient 앱의 ‘기계식 시계’에서 봐요.`,
       scene:S=>{ const A=SEA[S.sw][1], ck=part("clock","ck",-130,0,{w:80,d:20,h:96,z:120,t:.25,st:S.sw?"bad":"ok"}), base=part("pad","bs",-130,0,{w:170,d:110,h:6,m:S.sw?"teal":"green"}), bars=SEA.map((s,i)=>part("bar","e"+i,40+i*100,0,{w:46,d:46,h:Math.max(6,s[2]*.6),m:i===S.sw?"sun":"navy"}));
         return {B:[base,ck,...pend(A,-130,120),...bars],L:[above(ck,`진자가 ${A}도 흔들려요`,{tone:S.sw?"bad":"ok"}),...bars.map((b,i)=>above(b,["10초","1분","5분"][i],{tone:i===S.sw?"sun":"mute"})),...bars.map((b,i)=>under(b,["땅 위","잔잔","거침"][i],{tone:"mute"}))],V:[[40,60,200]]}; }},
      {n:"해리슨",k:"직접 해보기",h:"흔들려도 맞는 시계를 만들었어요",legend:"무게와 크기는 알려진 값을 어림한 거예요.",
       b:`<p>영국의 시계 장인 해리슨은 1730년대에 해상 시계 H1을 만들었어요. 고치고 또 고쳐서 1759년에 작은 H4를 완성했어요.</p>`,
       c:S=>ctl(picks("시계 고르기","hs",["H1 (1730년대)","H4 (1759년)"],S.hs))+`<p>${S.hs?"회중시계처럼 작아요. 시험 항해에서 두 달 반쯤 지나도 5초쯤만 틀렸다고 알려져요. 5초는 적도에서 1해리 남짓이에요.":"무게가 30kg이 넘는 큰 시계예요. 추 두 개가 시소처럼 서로 반대로 움직여서 배가 흔들려도 덜 틀려요."}</p>`,
       r:`H4의 시험은 1761년부터 1762년에 걸쳐 이루어졌어요. 여러 번 시험과 개량이 이어졌어요.`,
       scene:S=>{ const a=part("clock","h1",-150,0,{w:130,d:60,h:150,t:.1}), b=part("clock","h4",120,0,{w:50,d:24,h:58,t:.1}); return {B:[a,b],L:[under(a,"H1 (1730년대)",{tone:S.hs?"mute":"sun"}),under(b,"H4 (1759년)",{tone:S.hs?"sun":"mute"}),{id:"cmp",x:-10,y:0,z:30,dy:-20,text:"크기 비교",tone:"mute"}]}; }},
      {n:"온도 보정",k:"직접 해보기",h:"더우면 늘어나는 막대를 서로 상쇄해요",legend:"쇠막대 하나로 계산했고, 보정 뒤에는 5%만 남는다고 가정했어요.",
       b:`<p>더우면 쇠막대가 늘어나 시계가 느려져요. 해리슨은 다른 금속 막대를 맞물려 늘어남을 서로 지웠어요.</p>`,
       c:S=>{ const d=drift(S.tp,S.cm); return ctl(range("바다의 온도","tp",S.tp,-10,40,5,S.tp+"도","추워요","더워요")+GAP+picks("보정 막대","cm",["없음","있음"],S.cm))+`<p>기준 20도에서 ${S.tp}도가 되면 ${Math.abs(d)<.05?"하루 오차가 거의 없어요.":`하루 <b>${Math.abs(d).toFixed(1)}초</b> ${d>0?"빨라져요.":"느려져요."}`}</p>`; },
       r:`쇠는 1도 오를 때 길이가 100만분의 12쯤 늘어나요.`,
       scene:S=>{ const v=TT.map(t=>Math.abs(drift(t,S.cm))), sel=(S.tp+10)/5, B=chart(v,{sp:46,w:32,d:50,unit:9,id:"tm",lag:20,tone:i=>i===sel?"sun":drift(TT[i],S.cm)>=0?"acc":"violet"}), d=drift(S.tp,S.cm); return {B,L:[above(B[sel],`${S.tp}도 ${d>=0?"+":"−"}${Math.abs(d).toFixed(1)}초`,{tone:"sun",dy:sel>6&&sel<10?-62:-26}),under(B[0],"추워요",{tone:"mute"}),under(B[6],"20도 기준",{tone:"mute"}),under(B[10],"더워요",{tone:"mute"})],V:[[0,0,170]]}; }},
      {n:"하루 몇 초",k:"직접 해보기",h:"하루 몇 초 틀리면 몇 해리 틀릴까요?",legend:"계산한 값이에요. 반 도는 시계로 120초예요.",
       b:`<p>시계가 1초 틀리면 적도에서 약 0.25해리 틀려요. 하루 오차는 날마다 쌓여요.</p>`,
       c:S=>{ const t=S.sd*S.vd, n=t/240*60*Math.cos(rad(LATS[S.lt])); return ctl(range("하루 오차","sd",S.sd,0,10,.5,S.sd+"초","0초","10초")+range("항해 날수","vd",S.vd,10,90,10,S.vd+"일","10일","90일"))+`<p>${S.sd} × ${S.vd} = <b>${num(t)}초</b>, 적도에서 약 <b>${num(n)}해리</b>예요. ${t<=120?"반 도(120초) 안이에요.":"반 도(120초)를 넘었어요."}</p>`; },
       r:`1714년의 큰 상은 6주쯤 항해한 뒤 반 도 안으로 맞아야 했어요.`,
       scene:S=>{ const t=S.sd*S.vd, u=150/Math.max(t,120), a=part("bar","tot",-60,0,{w:70,d:70,h:Math.max(4,t*u),m:t>120?"bad":"acc"}), b=part("bar","lim",100,0,{w:70,d:70,h:120*u,m:"green"}), c=part("clock","ck",-250,0,{w:80,d:20,h:90,t:Math.min(1,S.sd/10)}); return {B:[c,a,b],L:[above(a,`쌓인 오차 ${num(t)}초`,{tone:t>120?"bad":"sun"}),above(b,"반 도 = 120초",{tone:"ok"}),under(c,`하루 ${S.sd}초`,{tone:"mute"})],V:[[0,0,190]]}; }},
      {n:"시계 두 대",k:"직접 해보기",h:"왜 시계를 여러 대 실을까요?",
       b:`<p>시계가 한 대면 틀려도 몰라요. 두 대면 틀린 줄은 알지만 어느 쪽인지 몰라요. 세 대면 <b>다수결</b>로 맞는 쪽을 알 수 있어요.</p>`,
       c:S=>{ const br=S.br>=1&&S.br<=S.nc, n=S.nc; return ctl(picks("싣는 시계","nc",["한 대","두 대","세 대"],S.nc-1).replace(/data-val="(\d)"/g,(m,v)=>`data-val="${+v+1}"`)+GAP+picks("고장 난 시계","br",["없음","A","B","C"],S.br))+`<p>${n===1?(br?"A가 틀렸지만 비교할 시계가 없어서 알 수 없어요.":"하나뿐이라 맞는지 확인할 방법이 없어요."):n===2?(br?"두 시계가 달라요. 틀린 줄은 알지만 어느 쪽이 틀렸는지 몰라요.":"두 시계가 같아서 믿을 만해요."):(br?`둘이 같고 ${NAMEC[S.br-1]}만 달라요. 다수결로 ${NAMEC[S.br-1]}가 틀렸다는 걸 알아요.`:"세 시계가 똑같아서 믿을 만해요.")}</p>`; },
       r:`옛 해군 배들은 시계를 여럿 싣고 서로 견주며 믿을 만한 시각을 정했어요.`,
       scene:S=>{ const n=S.nc, xs=n===1?[0]:n===2?[-100,100]:[-200,0,200], B=xs.map((x,i)=>{ const bad=S.br===i+1; return part("clock","c"+i,x,0,{w:80,d:20,h:96,t:bad?.4:.25,st:bad?"bad":"ok"}); }), br=S.br>=1&&S.br<=n, res=n===1?"비교할 수 없어요":n===2?(br?"틀린 줄은 알아요":"둘이 같아요"):(br?"틀린 시계를 찾았어요":"셋이 같아요"); return {B,L:[...B.map((b,i)=>under(b,"시계 "+NAMEC[i],{tone:S.br===i+1?"bad":"mute"})),{id:"res",x:0,y:-110,z:0,dy:0,text:res,tone:n===1||(n===2&&br)?"bad":"ok"}],V:[[-200,0,100],[200,0,100]]}; }},
      {n:"상금 이야기",k:"개념",h:"해리슨은 오래 기다렸어요",
       b:`<table class="calc"><tr><th>때</th><th>일</th></tr><tr><td><b>1714년</b></td><td>경도법이 만들어졌어요</td></tr><tr><td><b>1735년쯤</b></td><td>H1이 완성됐어요</td></tr><tr><td><b>1761년</b></td><td>H4가 바다에서 시험받았어요</td></tr><tr><td><b>1770년대</b></td><td>오랜 다툼 끝에 큰 상금을 받았다고 알려져요</td></tr></table>`,
       scene:()=>{ const d=part("doc","law",-220,0,{w:60,d:24,h:84}), c=part("clock","h4",0,0,{w:60,d:24,h:70,t:.1}), p=part("chip","prize",220,0,{m:"sun",icon:"crown"}); return {B:[d,c,p],W:[{...link(d,c),flow:go2(2,"sun",2)},{...link(c,p),flow:go2(2,"sun",2)}],L:[under(d,"경도법 1714년"),under(c,"시험 항해 1761년"),under(p,"상금")]}; }},
      {n:"오차 고치기",k:"직접 해보기",h:"틀리는 양을 알면 고칠 수 있어요",legend:"시계가 하루 2.3초씩 빨라지는 예시예요.",
       b:`<p>시계가 늘 같은 양으로 틀리면 그 <b>하루 오차</b>를 알아 두었다가 빼면 돼요. 해상 시계를 다룰 때 이렇게 해요.</p>`,
       c:S=>{ const raw=RATE*S.dd, res=Math.abs(RATE-S.gs)*S.dd; return ctl(range("내가 아는 하루 오차","gs",S.gs,0,5,.1,S.gs.toFixed(1)+"초","0초","5초")+range("지난 날","dd",S.dd,1,60,1,S.dd+"일","1일","60일"))+`<p>고치지 않으면 <b>${r1(raw)}초</b>, 고치면 <b>${r1(res)}초</b> 틀려요. ${Math.abs(RATE-S.gs)<.15?"거의 맞게 고쳤어요.":S.gs>RATE?"너무 많이 뺐어요.":"조금 더 빼야 해요."}</p>`; },
       r:`실제로는 육지에서 정확한 시각과 자주 견주어 하루 오차를 다시 재요. 오차도 온도와 시간에 따라 조금씩 달라지기 때문이에요.`,
       scene:S=>{ const raw=RATE*S.dd, res=Math.abs(RATE-S.gs)*S.dd, u=150/Math.max(raw,5), c=part("clock","ck",-230,0,{w:80,d:20,h:90,t:.25}), a=part("bar","raw",-30,0,{w:70,d:70,h:Math.max(4,raw*u),m:"bad"}), b=part("bar","fix",120,0,{w:70,d:70,h:Math.max(4,res*u),m:res<2?"green":"acc"}); return {B:[c,a,b],L:[under(c,"하루 +2.3초",{tone:"mute"}),above(a,`그대로 ${r1(raw)}초`,{tone:"bad"}),above(b,`고친 뒤 ${r1(res)}초`,{tone:res<2?"ok":"sun"})],V:[[0,0,190]]}; }}
    ]});
})();

const LIGHTHSE=(()=>{
  const rad=a=>a*Math.PI/180, r1=v=>Math.round(v*10)/10, seeKm=(H,h)=>3.57*(Math.sqrt(H)+Math.sqrt(h)), lampZ=h=>11+.68*h;
  const sea=(o={},cx=0,cy=0)=>part("pad","sea",cx,cy,{w:620,d:180,h:6,m:"teal",...o});
  const LS=[["가 등대","한 번씩 깜빡",[1,0,0,0,0,0,1,0,0,0,0,0]],["나 등대","두 번씩 깜빡",[1,0,1,0,0,0,1,0,1,0,0,0]],["다 등대","계속 켜짐",[1,1,1,1,1,1,1,1,1,1,1,1]],["라 등대","길게 켜졌다 잠깐 꺼짐",[1,1,1,1,1,0,1,1,1,1,1,0]]];
  const DAYM=[["흰 탑",["white","white","white","white"],"흰색 탑"],["붉은 줄무늬",["white","bad","white","bad"],"빨간 줄과 흰 줄이 번갈아 있는 탑"],["검은 띠",["white","navy","navy","white"],"가운데에 검은 띠가 있는 탑"]];
  const LENS=["렌즈 없음","둥근 렌즈","프레넬 렌즈"];
  const duty=h=>h<6?"밤새 불이 꺼지지 않는지 지켜봐요. 번갈아 쉬며 자리를 지켜요.":h<9?"날이 밝으면 불을 끄고 렌즈를 닦아요. 밤 사이 일을 일지에 적어요.":h<17?"연료와 도구를 살피고 날씨와 바다 상태를 적어요.":h<18?"해가 지기 전에 렌즈와 불을 마지막으로 살펴요.":"불을 켜고 렌즈 돌리는 장치(태엽)를 감아 제때 도는지 지켜봐요.";
  const HUD=[
    S=>[["세워진 때","기원전 3세기쯤",0],["높이","100m쯤(전해져요)",1]],
    S=>{ const d=seeKm(S.H,S.he); return [["보이는 거리",r1(d)+"km",1],["배까지",S.sd+"km",0]]; },
    S=>{ const lit=LS[S.q][2][S.tk]===1; return [["불빛",lit?"켜짐":"꺼짐",0],["고른 답",S.pk<0?"–":S.pk===S.q?"맞아요":"아니에요",1]]; },
    S=>{ const bw=S.lens?S.bw:360; return [["빛이 퍼지는 각",bw+"도",0],["밝기",num(360/bw)+"배",1]]; },
    S=>[["고른 등대",S.sel<0?"–":DAYM[S.sel][0],0]],
    S=>{ const seen=Math.min(seeKm(30,5),S.vis)>=20; return [["안개 속 시야",S.vis+"km",0],["불빛",seen?"보여요":"안 보여요",1]]; },
    S=>[["시각",S.hr+"시",0],["불",S.hr<6||S.hr>=18?"켜짐":"꺼짐",1]]
  ];
  // 렌즈 단면(옆에서 본 모양). 높이 0~120, 가운데 xl
  const lensBox=(kind,xl)=>{ if(kind===1){ const up=seq(11,i=>[xl+17*(1-((i-5)/5)**2),120-i*12]), dn=seq(11,i=>[xl-17*(1-((i-5)/5)**2),i*12]); return prism("lens",[...up,...dn],{axis:"y",y:-40,t:80,tone:"acc"}); }
    const pts=[[xl-14,0],[xl-14,120],[xl-6,120]]; seq(5,i=>{ const z=120-i*24; pts.push([xl-6+14,z-4],[xl-6,z-24]); }); return prism("lens",pts,{axis:"y",y:-40,t:80,tone:"acc"}); };
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"lighthouse",title:"등대",sub:"먼바다에서도 보이는 불빛에는 높이, 렌즈, 깜빡임이 숨어 있어요.",legend:EX,key:"등대 파로스 프레넬 렌즈 깜빡임 지구 곡률 안개 등대지기 광달거리",
    init:()=>({step:0,H:40,he:5,sd:25,q:1,tk:0,pk:-1,lens:2,bw:10,sel:-1,w:1,vis:12,hr:21}),
    enter:S=>{ S.tk=0; S.pk=-1; },
    acts:{ blink:S=>{ S.tk=(S.tk+1)%12; }, next:S=>{ S.q=(S.q+1)%4; S.pk=-1; S.tk=0; }, nextw:S=>{ S.w=(S.w+1)%3; S.sel=-1; } },
    changed:(S,k)=>{ if(k==="lens"&&S.lens===0) S.bw=360; if(k==="lens"&&S.lens&&S.bw>60) S.bw=10; },
    goals:[["파로스 등대 이야기",0],["불빛이 보이는 거리",1],["깜빡임으로 구별하기",2],["렌즈로 빛 모으기",3],["낮에는 모양과 색",4],["안개와 소리 신호",5],["등대지기의 하루",6]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"파로스",k:"개념",h:"가장 오래 알려진 큰 등대예요",legend:"옛 모습은 기록이 적어서 그림은 상상으로 그렸어요.",
       b:`<p>기원전 3세기에 이집트 알렉산드리아 항구 앞 파로스 섬에 큰 등대가 세워졌다고 전해져요. 세계 7대 불가사의로 꼽혀요.</p><p>높이는 100m쯤이라고 하고, 여러 번 지진을 겪다 무너졌어요.</p>`,
       scene:()=>{ const t=part("heritage4Lamp","pharos",60,0,{w:100,d:100,h:250,lit:true,spin:30,beam:130,one:true,bands:["steel","steel","steel","steel"],z:6}), s=part("heritage4Ship","ship",-210,70,{w:100,d:54,h:70,z:6}); return {B:[sea({w:560,d:260},-40,20),t,s],L:[above(t,"파로스 등대 (상상도)",{tone:"sun"}),under(s,"배",{tone:"mute"})],V:[[60,0,300]]}; }},
      {n:"먼 불빛",k:"직접 해보기",h:"높이 올라갈수록 멀리 보여요",legend:"눈높이는 갑판 5m로 정했어요. 지구 곡률만 따진 값이고 날씨도 영향을 줘요.",
       b:`<p>바다는 둥글어서 멀리 있는 것은 수평선 뒤로 숨어요. 등대 높이 H미터, 눈높이 h미터라면 <b>3.57 × (√H + √h)</b>km까지 보여요.</p>`,
       c:S=>{ const d=seeKm(S.H,S.he), ok=S.sd<=d; return ctl(range("등대 높이","H",S.H,10,100,5,S.H+"m","낮게","높게")+range("배까지 거리","sd",S.sd,5,50,1,S.sd+"km","가깝게","멀리"))+`<p>눈높이 ${S.he}m에서 3.57 × (√${S.H} + √${S.he}) = <b>${r1(d)}km</b>. ${ok?`배가 ${S.sd}km 앞이라 불빛이 보여요.`:`배가 ${S.sd}km 밖이라 수평선 뒤에 숨어요.`}</p>`; },
       r:`지구 곡률만 따진 값이에요. 대기가 빛을 조금 휘게 해서 실제로는 조금 더 멀리 보이기도 해요.`,
       scene:S=>{ const d=seeKm(S.H,S.he), ok=S.sd<=d, sc=9, lh=60+S.H*1.1, lamp=part("heritage4Lamp","lh",-260,0,{w:64,d:64,h:lh,lit:true,spin:0,beam:60,one:true,z:6}), ship=part("heritage4Ship","ship",-260+S.sd*sc,0,{w:84,d:46,h:62,z:6,st:ok?"ok":"off"}), lim=part("pad","lim",-260+Math.min(d,55)*sc,0,{w:14,d:90,h:5,m:"sun",z:6});
         return {B:[sea({w:680,d:160},-30,0),lamp,lim,ship],W:[{p:[[-260,0,lampZ(lh)],[-260+S.sd*sc,0,34]],tone:ok?"sun":"cut"}],L:[under(lamp,`등대 ${S.H}m`,{tone:"sun"}),above(ship,ok?"불빛이 보여요":"안 보여요",{tone:ok?"ok":"bad"}),under(lim,`보이는 한계 ${r1(d)}km`,{tone:"sun"})],V:[[-260,0,lh+30],[200,0,0]]}; }},
      {n:"깜빡임",k:"직접 해보기",h:"깜빡이는 모양으로 등대를 알아봐요",legend:"깜빡이는 모양은 설명을 위한 예시예요. 한 칸을 1초로 봤어요.",
       b:`<p>밤바다에서는 등대마다 불빛이 <b>깜빡이는 모양</b>이 달라요. 바다 지도에 적힌 모양과 견주면 어느 등대인지 알아요.</p>`,
       c:S=>ctl(playBtn("blink","불빛 보기",450)+act("next","다른 불빛",1)+picks("어느 등대일까요?","pk",["가","나","다","라"],S.pk))+`<p>${S.pk<0?"지도의 가·나·다·라 중 하나를 골라요. 가 한 번, 나 두 번, 다 계속, 라 길게예요.":S.pk===S.q?`맞아요! ‘${LS[S.q][1]}’은 ${LS[S.q][0]}예요.`:`아니에요. 켜진 칸을 세어 다시 견줘 봐요.`}</p>`,
       r:`실제 등대는 몇 초에 몇 번 깜빡이는지 정해져 있어요.`,
       scene:S=>{ const pat=LS[S.q][2], lit=pat[S.tk]===1, lamp=part("heritage4Lamp","lh",-250,0,{w:70,d:70,h:130,lit,spin:S.tk*20,beam:70,one:true,z:6}), B=pat.map((v,i)=>part("bar","t"+i,-110+i*36,70,{w:28,d:28,h:(v?30:10)+(i===S.tk?10:0),m:v?"sun":i===S.tk?"steel":"navy",z:6})); return {B:[sea({w:640,d:200},0,20),lamp,...B],L:[above(lamp,"저 불빛은?",{tone:"sun"}),above(B[S.tk],"지금",{tone:"mute"}),under(B[0],"1초",{tone:"mute"}),under(B[11],"12초",{tone:"mute"})],V:[[-250,0,170],[320,70,0]]}; }},
      {n:"렌즈",k:"직접 해보기",h:"렌즈로 빛을 한쪽에 모아요",legend:"밝기는 퍼지는 각도만 따진 단순한 값이에요.",
       b:`<p>램프 불빛은 사방으로 퍼져요. <b>렌즈</b>로 모으면 한쪽으로 훨씬 밝게 나가요. 프랑스의 프레넬이 1820년대에 얇은 렌즈를 만들었어요.</p>`,
       c:S=>{ const bw=S.lens?S.bw:360; return ctl(picks("렌즈","lens",LENS,S.lens)+(S.lens?GAP+range("모으는 정도(퍼지는 각)","bw",S.bw,4,60,2,S.bw+"도","좁게","넓게"):""))+`<p>${S.lens===0?"빛이 360도로 퍼져서 한쪽으로 가는 빛이 약해요.":S.lens===1?`${bw}도로 모아 <b>${num(360/bw)}배</b> 밝아요. 하지만 두껍고 무거워요.`:`얇은 고리 조각으로 <b>${num(360/bw)}배</b> 밝고 가벼워요.`}</p>`; },
       r:`프레넬 렌즈는 렌즈를 고리 모양 조각으로 잘라 얇게 만든 거예요.`,
       scene:S=>{ const xl=-70, zc=60, src=part("chip","src",-240,0,{w:40,d:40,h:22,m:"sun",icon:"bolt",z:zc-11}), W=[], B=[src];
         if(S.lens===0){ for(const a of [-70,-45,-20,0,20,45,70]) W.push({p:[[-220,0,zc],[-220+170*Math.cos(rad(a)),0,zc+170*Math.sin(rad(a))]],tone:"sun"}); }
         else { B.push(lensBox(S.lens,xl)); for(const z of [10,60,110]) W.push({p:[[-220,0,zc],[xl-17,0,z]],tone:"mute"}); for(const k of [-1,-.5,0,.5,1]){ const z0=zc+k*50; W.push({p:[[xl+17,0,z0],[250,0,z0+(250-xl)*Math.tan(rad(k*S.bw/2))]],tone:"sun"}); } }
         return {B:[...B],W,L:[above(src,"램프",{tone:"mute"}),{id:"lb",x:S.lens?250:-100,y:0,z:zc+(S.lens?30:150),dy:-10,text:`밝기 ${num(360/(S.lens?S.bw:360))}배`,tone:"sun"},...(S.lens?[{id:"ln",x:xl,y:0,z:130,dy:-10,text:S.lens===1?"두껍고 무거워요":"얇고 가벼워요",tone:"mute"}]:[])],V:[[250,0,0],[-240,0,170]]}; }},
      {n:"모양과 색",k:"직접 해보기",h:"낮에는 탑의 모양과 색으로 알아봐요",
       b:`<p>등대 불빛은 낮에 안 보여서, 탑마다 <b>색과 줄무늬</b>를 달리 칠해요. 바다 지도의 설명과 견주면 어느 등대인지 알 수 있어요.</p>`,
       c:S=>ctl(act("nextw","다른 문제")+GAP+picks("어느 등대일까요?","sel",DAYM.map(d=>d[0]),S.sel))+`<p>${S.sel<0?`지도에 “${DAYM[S.w][2]}”라고 적혀 있어요. 그림의 탑을 눌러 골라요.`:S.sel===S.w?`맞아요! ${DAYM[S.w][2]}이에요.`:"다른 등대예요. 지도의 설명과 다시 견줘 봐요."}</p>`,
       r:`섬이나 곶마다 모양과 색을 다르게 칠해 두면, 비슷한 곳이 많은 바다에서도 어느 곳인지 알아봐요.`,
       scene:S=>{ const B=DAYM.map((d,i)=>part("heritage4Lamp","dm"+i,-200+i*200,0,{w:84,d:84,h:150,bands:d[1],hit:["sel",i],z:6})); return {B:[sea({w:640,d:200},0,0),...B],L:B.map((b,i)=>under(b,`${i+1}번`,{tone:S.sel===i?"sun":"mute"})),V:[[0,0,170]]}; }},
      {n:"안개",k:"직접 해보기",h:"안개 속에서는 소리로 알려요",legend:"등대 높이 30m, 눈높이 5m, 배는 20km 밖으로 정한 예시예요.",
       b:`<p>안개가 짙으면 불빛이 가려져요. 그래서 등대는 <b>소리 신호</b>(뱃고동, 종)를 함께 써요. 시야가 몇 km인지 바꿔 보세요.</p>`,
       c:S=>{ const geo=seeKm(30,5), seen=Math.min(geo,S.vis)>=20; return ctl(range("안개 속에서 보이는 거리","vis",S.vis,2,30,1,S.vis+"km","짙은 안개","맑음"))+`<p>${seen?"시야가 20km를 넘어서 불빛이 보여요.":`시야가 ${S.vis}km뿐이라 20km 밖의 불빛이 안 보여요. 대신 소리 신호가 닿아요.`}</p>`; },
       r:`소리는 바람과 지형 때문에 어느 쪽에서 오는지 헷갈릴 수 있어요. 소리만 믿지 말고 수심과 지도도 함께 봐요.`,
       scene:S=>{ const geo=seeKm(30,5), seen=Math.min(geo,S.vis)>=20, sc=8, lamp=part("heritage4Lamp","lh",-260,0,{w:64,d:64,h:120,lit:true,spin:0,beam:60,one:true,z:6}), bell=part("chip","bell",-260,-90,{w:44,d:44,h:20,m:"sun",icon:"bell",z:6}), ship=part("heritage4Ship","ship",-260+20*sc,0,{w:84,d:46,h:62,z:6}), fog={id:"fog",x:-260+S.vis*sc,y:-70,z:6,w:16,d:140,h:90,tone:"ghost"};
         return {B:[sea({w:620,d:200},-50,0),lamp,bell,ship,fog],W:[{p:[[-260,0,lampZ(120)],[-260+20*sc,0,34]],tone:seen?"sun":"cut"},...(seen?[]:[{...link(bell,ship,{turn:"x"}),flow:go2(2.4,"acc",2)}])],L:[above(lamp,"등대",{tone:"sun"}),above(ship,seen?"불빛이 보여요":"불빛이 안 보여요",{tone:seen?"ok":"bad",dy:-50}),above(bell,"소리 신호",{tone:"mute"}),under(fog,`시야 ${S.vis}km`,{tone:"mute"})],V:[[0,0,120],[-260,-130,0]]}; }},
      {n:"등대지기",k:"직접 해보기",h:"밤을 지키는 사람의 하루",legend:"등대지기의 하루 일과는 설명을 위한 예시예요.",
       b:`<p>옛 등대에는 <b>등대지기</b>가 살면서 불을 켜고 렌즈를 닦고 날씨를 적었어요. 오늘날에는 자동으로 켜지는 등대가 많아요.</p>`,
       c:S=>ctl(range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+`<p>${duty(S.hr)}</p>`,
       r:`해가 떠 있는 시간은 계절마다 달라요. 겨울에는 불을 켜 두는 밤이 훨씬 길어요.`,
       scene:S=>{ const night=S.hr<6||S.hr>=18, lamp=part("heritage4Lamp","lh",0,0,{w:84,d:84,h:160,lit:night,spin:S.hr*40,beam:110,z:6}), kp=part("person","kp",-170,60,{m:"sun",h:56,z:6}), sky=part("chip","sky",170,-70,{w:46,d:46,h:20,m:night?"navy":"sun",icon:night?"star":"bolt",z:150}); return {B:[sea({w:520,d:260},0,0),lamp,kp,sky],L:[above(lamp,night?"불을 켜요":"불이 꺼져 있어요",{tone:night?"sun":"mute"}),under(kp,"등대지기",{tone:"mute"}),above(sky,night?"밤":"낮",{tone:"mute"})],V:[[0,0,230],[170,-70,180]]}; }}
    ]});
})();

const PALMILAMP=(()=>{
  const r1=v=>Math.round(v*10)/10, KM=1.852, lampZ=h=>11+.68*h;
  const sea=(o={},cx=0,cy=0)=>part("pad","sea",cx,cy,{w:620,d:240,h:6,m:"teal",...o});
  const BONG=["평소에는 불을 1개 올려요. 나라가 조용하다는 신호예요.","적이 나타나면 불을 2개 올려요.","적이 가까이 오면 불을 3개 올려요.","적이 변방에 들어오면 불을 4개 올려요.","적과 싸움이 붙으면 불을 5개 올려요."];
  const PAL=[["1883년","인천항이 문을 열자 드나드는 배가 늘었어요. 그런데 인천 앞바다에는 섬과 얕은 곳이 많아 밤길이 위험했어요."],["1903년","팔미도에 우리나라 첫 서양식 등대가 불을 밝혔어요. 인천항으로 들어오는 배의 길잡이가 되었어요."],["1950년","인천 상륙 작전 때 팔미도 등대의 불이 배들의 길잡이가 되었다고 알려져요."],["오늘","옛 등대는 지금도 섬에 남아 있고, 곁에 새 등대가 따로 서 있어요."]];
  const PLACE=[["인천 앞바다(서해)",8],["여수 앞바다(남해)",3],["속초 앞바다(동해)",.3]], NEED=1.5, PER=12.42;
  const tide=(R,hr)=>R/2*(1-Math.cos(2*Math.PI*hr/PER));
  const EVN=["신기전","한산도 대첩","경도법","해리슨 H4","인천 개항","팔미도 등대"], EVY=["1448년쯤","1592년","1714년","1759년","1883년","1903년"], SH=[3,0,5,2,4,1];
  const BACK=[["GPS","위성 신호로 내 위치를 대개 몇 미터 안으로 알아요. 위성 위치 찾기는 sat 앱에서 더 자세히 봐요."],["전자해도","해도를 화면에 띄우고 GPS로 얻은 배 위치를 겹쳐 보여 줘요. 수심과 위험한 곳을 한눈에 봐요."],["등대와 표지","전자 신호가 끊겨도 눈으로 보고 쓸 수 있어요. 그래서 지금도 바다에 서 있어요."],["육분의와 시계","전자 장비가 고장 났을 때를 대비해 옛 방법도 아직 배워 둬요."]];
  const LAT0=37.4, LON0=126.5, KLAT=750, KLON=750*Math.cos(LAT0*Math.PI/180);
  const HUD=[
    S=>[["올린 불",S.bs+1+"개",1]],
    S=>[["고른 때",PAL[S.pe][0],0]],
    S=>{ const R=PLACE[S.lc][1], h=tide(R,S.hr); return [["물높이",r1(h)+"m",0],["갯벌 길",h>=NEED?"지날 수 있어요":"못 지나요",1]]; },
    S=>[["길에서 벗어난 정도",Math.abs(S.of)+"칸",0],["배",Math.abs(S.of)<=1?"길 안":"길 밖",1]],
    S=>{ const dN=(S.la2-LAT0)*60, dE=(S.lo2-LON0)*60*Math.cos(LAT0*Math.PI/180); return [["등대까지",num1(r1(Math.hypot(dN,dE)))+"해리",1]]; },
    S=>[["맞힌 순서",S.ord.length+" / 6",1]],
    S=>[["고른 길잡이",BACK[S.gp][0],0]]
  ];
  const over=l=>({...l,steps:l.steps.map(s=>({...s,scene:S=>{ const sc=s.scene(S); return {...sc,W:(sc.W||[]).map(w=>({...(Array.isArray(w)?{p:w}:w),over:1}))}; }}))});
  return over({id:"korea-lighthouse",title:"우리나라의 불빛과 바닷길",sub:"봉수대의 불에서 팔미도 등대, 오늘의 전자해도까지 바다 길잡이의 이야기예요.",legend:EX,key:"봉수 팔미도 등대 1903년 물때 도등 해도 갯벌 연표 GPS 전자해도",
    init:()=>({step:0,bs:0,pe:1,lc:0,hr:6,of:2,la2:37.3,lo2:126.6,ord:[],msg:"",last:-1,tap:-1,gp:0}),
    enter:S=>{ if(S.step===5){ S.ord=[]; S.msg=""; S.last=-1; } },
    acts:{ again:S=>{ S.ord=[]; S.msg=""; S.last=-1; } },
    changed:(S,k)=>{ if(k!=="tap") return; const t=S.tap; if(S.ord.includes(t)) return; S.last=t; if(t===S.ord.length){ S.ord.push(t); S.msg="ok"; } else S.msg="no"; },
    goals:[["봉수대의 불",0],["팔미도 등대 이야기",1],["서해와 남해의 물때",2],["도등으로 길 찾기",3],["바다 지도 읽기",4],["연표 순서 맞추기",5],["오늘의 길잡이들",6]],
    hud:S=>HUD[S.step](S),
    steps:[
      {n:"봉수대",k:"직접 해보기",h:"산과 섬의 불로 소식을 이었어요",
       b:`<p>전화가 없던 때 급한 소식은 <b>봉수</b>로 전했어요. 높은 곳의 봉수대에서 낮에는 연기, 밤에는 불을 올리면 다음 봉수대가 이어 받았어요.</p>`,
       c:S=>ctl(picks("올린 불의 수","bs",["1개","2개","3개","4개","5개"],S.bs))+`<p>${BONG[S.bs]}</p>`,
       r:`조선 시대에는 바닷가와 섬에도 봉수대가 있어서, 바다 쪽 소식을 빠르게 알렸어요.`,
       scene:S=>{ const st=[-230,0,230].map((x,i)=>part("heritage4Lamp","bs"+i,x,-60,{w:60,d:60,h:110,lit:true,beam:4,wide:1,one:true,bands:["card","card","card","card"],z:6})), fl=seq(5,i=>part("bar","fl"+i,-120+i*60,110,{w:30,d:30,h:i<=S.bs?40:8,m:i<=S.bs?"sun":"navy",z:6}));
         return {B:[sea({w:660,d:340},0,20),...st,...fl],W:[{...link(st[0],st[1]),flow:go2(2,"sun",2)},{...link(st[1],st[2]),flow:go2(2,"sun",2)}],L:[under(st[0],"바닷가 봉수대",{tone:"mute"}),under(st[1],"다음 봉수대",{tone:"mute"}),under(st[2],"서울 쪽",{tone:"mute"}),under(fl[S.bs],`불 ${S.bs+1}개`,{tone:"sun"})],V:[[0,-60,160]]}; }},
      {n:"팔미도",k:"직접 해보기",h:"우리나라 첫 서양식 등대예요",legend:"연도는 널리 알려진 값이에요.",
       b:`<p>인천 앞바다의 팔미도에 1903년 우리나라 첫 서양식 등대가 세워졌어요. 때를 골라 그곳에서 일어난 일을 따라가 봐요.</p>`,
       c:S=>ctl(picks("때","pe",PAL.map(p=>p[0]),S.pe))+`<p>${PAL[S.pe][1]}</p>`,
       r:`지금의 새 등대는 2003년에 따로 세워졌고, 옛 등대는 문화유산으로 남아 있다고 알려져요.`,
       scene:S=>{ const lamp=part("heritage4Lamp","old",80,0,{w:80,d:80,h:150,lit:S.pe>=1&&S.pe<3,spin:30,beam:100,one:true,z:6}), nw=S.pe===3?part("heritage4Lamp","new",230,60,{w:64,d:64,h:130,lit:true,spin:90,beam:80,one:true,bands:["white","white","white","white"],z:6}):null, ships=seq(S.pe===0?1:S.pe===2?3:2,i=>part("heritage4Ship","sh"+i,-230+i*10,-70+i*80,{w:84,d:46,h:62,z:6}));
         return {B:[sea({w:640,d:300},0,20),lamp,...(nw?[nw]:[]),...ships],L:[above(lamp,S.pe?"팔미도 등대":"불이 없는 섬",{tone:S.pe?"sun":"mute"}),...(nw?[above(nw,"새 등대",{tone:"mute"})]:[]),under(ships[0],S.pe===2?"배들":"인천으로 가는 배",{tone:"mute"})],V:[[80,0,220],[-250,100,0]]}; }},
      {n:"물때",k:"직접 해보기",h:"서해는 물높이가 크게 달라져요",legend:"물높이 차이는 큰 물때를 기준으로 한 어림값이에요. 갯벌 길은 1.5m 이상일 때 지난다고 정했어요.",
       b:`<p>바다 물은 하루에 두 번쯤 차고 빠져요. 서해는 물높이 차이가 크고 동해는 거의 없어요. 물이 빠지면 갯벌이 드러나요.</p>`,
       c:S=>{ const R=PLACE[S.lc][1], h=tide(R,S.hr), ok=h>=NEED, n=seq(24,t=>tide(R,t)).filter(v=>v>=NEED).length; return ctl(picks("어느 바다","lc",PLACE.map(p=>p[0]),S.lc)+GAP+range("시각","hr",S.hr,0,23,1,S.hr+"시","0시","23시"))+`<p>${S.hr}시 물높이는 <b>${r1(h)}m</b>예요. ${ok?"배가 갯벌 길을 지날 수 있어요.":"물이 얕아서 배가 바닥에 닿아요."} 하루 중 ${n}시간쯤 지날 수 있어요.</p>`; },
       r:`지금은 국립해양조사원이 물때표를 내요.`,
       scene:S=>{ const R=PLACE[S.lc][1], B=seq(24,t=>{ const h=tide(R,t); return part("bar","tr"+t,-230+t*20,0,{w:14,d:40,h:Math.max(3,h*18),m:t===S.hr?"sun":h>=NEED?"green":"navy"}); }), h=tide(R,S.hr); return {B,L:[above(B[S.hr],`${S.hr}시 ${r1(h)}m`,{tone:"sun"}),...[0,12,23].filter(t=>Math.abs(t-S.hr)>5).map(t=>under(B[t],t+"시",{tone:"mute"}))],V:[[0,0,170]]}; }},
      {n:"도등",k:"직접 해보기",h:"두 불이 겹치면 안전한 길이에요",
       b:`<p>갯벌 사이의 좁은 물길에는 앞뒤로 선 두 등(<b>도등</b>)이 있어요. 두 불을 보며 가다가 위아래로 겹쳐 보이면 안전한 길 위에 있는 거예요.</p>`,
       c:S=>{ const o=S.of; return ctl(range("길에서 벗어난 정도","of",S.of,-4,4,1,o===0?"가운데":o>0?`오른쪽 ${o}칸`:`왼쪽 ${-o}칸`,"왼쪽","오른쪽"))+`<p>${o===0?"두 불이 딱 겹쳐요. 길 한가운데예요.":`뒷불이 앞불의 ${o>0?"오른쪽":"왼쪽"}에 보여요. ${o>0?"왼쪽":"오른쪽"}으로 키를 돌려요.`}${Math.abs(o)>1?" 갯벌에 가까워요!":""}</p>`; },
       r:`배가 길을 벗어나면 두 불이 어긋나 보여서, 어느 쪽으로 돌려야 하는지 바로 알 수 있어요.`,
       scene:S=>{ const y=S.of*24, fr=part("heritage4Lamp","fr",110,0,{w:50,d:50,h:90,lit:true,beam:4,wide:1,one:true,z:6}), rr=part("heritage4Lamp","rr",260,0,{w:50,d:50,h:140,lit:true,beam:4,wide:1,one:true,z:6}), s=part("heritage4Ship","ship",-170,y,{w:84,d:46,h:62,z:6,st:Math.abs(S.of)>1?"off":"ok"}), f0=part("pad","f0",130,-110,{w:320,d:80,h:5,m:"card",z:6}), f1=part("pad","f1",130,110,{w:320,d:80,h:5,m:"card",z:6});
         return {B:[sea({w:560,d:300},50,0),f0,f1,fr,rr,s],W:[{p:[[-170,y,34],[110,0,lampZ(90)]],tone:"sun"},{p:[[-170,y,34],[260,0,lampZ(140)]],tone:S.of?"bad":"sun"}],L:[above(s,Math.abs(S.of)>1?"길 밖이에요":"길 안이에요",{tone:Math.abs(S.of)>1?"bad":"ok"}),under(fr,"앞불",{tone:"mute"}),under(rr,"뒷불",{tone:"mute"}),{id:"fl",x:130,y:-110,z:11,dy:0,text:"갯벌",tone:"mute"},{id:"fl2",x:130,y:110,z:11,dy:0,text:"갯벌",tone:"mute"}],V:[[260,0,200],[-170,110,0]]}; }},
      {n:"해도",k:"직접 해보기",h:"바다 지도에서 위치를 읽어요",legend:"팔미도 등대의 위치는 북위 37.4도, 동경 126.5도쯤으로 어림했어요.",
       b:`<p><b>해도</b>는 바다 지도예요. 수심, 등대, 위험한 바위가 그려져 있고 위도와 경도 눈금이 있어요. 눈금을 읽어 배와 등대 사이를 재 봐요.</p>`,
       c:S=>{ const dN=(S.la2-LAT0)*60, dE=(S.lo2-LON0)*60*Math.cos(LAT0*Math.PI/180), d=Math.hypot(dN,dE); return ctl(range("배의 위도(북위)","la2",S.la2,37.2,37.6,.05,S.la2.toFixed(2)+"도","남쪽","북쪽")+range("배의 경도(동경)","lo2",S.lo2,126.3,126.7,.05,S.lo2.toFixed(2)+"도","서쪽","동쪽"))+`<p>등대는 ${dN>=0?"남":"북"}쪽 ${num1(r1(Math.abs(dN)))}해리, ${dE>=0?"서":"동"}쪽 ${num1(r1(Math.abs(dE)))}해리 거리예요. 곧게 재면 <b>${num1(r1(d))}해리</b>, 약 ${num(d*KM)}km예요.</p>`; },
       r:`위도 1도는 어디서나 60해리지만, 경도 1도는 위도 37도쯤에서 약 48해리예요. 그래서 계산에 cos(위도)가 들어가요.`,
       scene:S=>{ const x=(S.lo2-LON0)*KLON, y=-(S.la2-LAT0)*KLAT, lamp=part("heritage4Lamp","pal",0,0,{w:50,d:50,h:90,lit:true,beam:40,one:true,z:6}), ship=part("heritage4Ship","ship",x,y,{w:60,d:34,h:50,z:6}), W=[], L=[];
         for(let i=0;i<5;i++){ const la=37.2+i*.1, lo=126.3+i*.1, yy=-(la-LAT0)*KLAT, xx=(lo-LON0)*KLON; W.push({p:[[-160,yy,7],[160,yy,7]],tone:"mute"},{p:[[xx,-170,7],[xx,170,7]],tone:"mute"}); if(i%2===0) L.push({id:"la"+i,x:-175,y:yy,z:0,dy:0,text:la.toFixed(1),tone:"mute"},{id:"lo"+i,x:xx,y:185,z:0,dy:0,text:lo.toFixed(1),tone:"mute"}); }
         return {B:[sea({w:340,d:360},0,0),lamp,ship],W,L:[...L,under(lamp,"팔미도 등대",{tone:"sun"}),above(ship,"내 배",{tone:"sun",dy:y>=100?-80:-26})],V:[[-190,-190,0],[190,200,0]]}; }},
      {n:"연표",k:"직접 해보기",h:"오래된 일부터 차례로 눌러요",legend:"연도는 널리 알려진 값이에요.",
       b:`<p>이 앱에서 만난 이야기를 일어난 순서대로 놓아 봐요. 가장 오래된 일부터 하나씩 눌러요. 순서가 맞으면 위 칸으로 올라가요.</p>`,
       c:S=>{ const done=S.ord.length===6; return ctl(`<div class="lb">일어난 일</div><div class="picks">${SH.map(k=>`<button type="button" data-set="tap" data-val="${k}" aria-pressed="${S.ord.includes(k)}">${EVN[k]}</button>`).join("")}</div>`+GAP+act("again","처음부터",1))+`<p>${done?"다 맞췄어요! 신기전부터 팔미도 등대까지 450년이 넘는 이야기예요.":S.msg==="ok"?`${EVN[S.last]}, ${EVY[S.last]}이에요. 좋아요. 다음은 무엇일까요?`:S.msg==="no"?`아직이에요. ${EVN[S.last]}보다 먼저 일어난 일이 있어요.`:"가장 먼저 일어난 일은 무엇일까요?"}</p>`; },
       r:`1448년쯤은 신기전, 1592년은 한산도 대첩이에요. 연도는 널리 알려진 값이고, 신기전은 ‘전후’로 어림해서 말해요.`,
       scene:S=>{ const slots=seq(6,i=>part("pad","sl"+i,-325+i*130,-70,{w:112,d:76,h:6,m:S.ord.length>i?"sun":"white"})), cards=EVN.map((n,k)=>{ const at=S.ord.indexOf(k), placed=at>=0; return part("pack","cd"+k,placed?-325+at*130:-325+SH.indexOf(k)*130,placed?-70:90,{w:100,d:60,h:40,m:S.msg==="no"&&S.last===k?"bad":placed?"acc":"card",text:n,fs:13,z:placed?6:0,hit:placed?undefined:["tap",k]}); });
         return {B:[...slots,...cards],L:[...S.ord.map(k=>above(cards[k],EVY[k],{tone:"sun"})),...(S.ord.length<6?[{id:"nx",x:-325+S.ord.length*130,y:-70,z:6,dy:-30,text:`${S.ord.length+1}번째`,tone:"mute"}]:[])],V:[[-330,90,0],[330,-70,0]]}; }},
      {n:"오늘",k:"직접 해보기",h:"전자 길잡이와 옛 길잡이가 함께 있어요",
       b:`<p>오늘의 배는 인공위성 GPS와 전자해도로 위치를 알아요. 그래도 등대와 표지, 옛 방법을 함께 두는 까닭이 있어요. 하나씩 눌러 봐요.</p>`,
       c:S=>ctl(picks("길잡이","gp",BACK.map(b=>b[0]),S.gp))+`<p>${BACK[S.gp][1]}</p>`,
       r:`한 가지에만 기대면 그것이 고장 났을 때 길을 잃어요. 그래서 여러 길잡이를 겹쳐서 써요.`,
       scene:S=>{ const a=part("chip","gps",-230,-110,{m:"acc",text:"GPS",fs:22}), b=part("monitor","ec",-230,110,{icon:"globe"}), c=part("heritage4Lamp","lh",230,-110,{w:60,d:60,h:110,lit:true,beam:4,wide:1,one:true}), d=part("heritage4Sextant","sx",230,110,{kind:"sext",w:130,h:88}), s=part("heritage4Ship","ship",0,0,{w:110,d:58,h:66}), P=[a,b,c,d];
         return {B:[...P,s],W:P.map((p,i)=>({...link(p,s,{turn:"x"}),flow:i===S.gp?go2(2,"sun",2):null,tone:i===S.gp?"road":"mute"})),L:[under(a,"GPS",{tone:S.gp===0?"sun":"mute"}),under(b,"전자해도",{tone:S.gp===1?"sun":"mute"}),under(c,"등대와 표지",{tone:S.gp===2?"sun":"mute"}),under(d,"육분의와 시계",{tone:S.gp===3?"sun":"mute"}),above(s,"지금 내 배",{tone:"mute"})],V:[[-230,-110,0],[230,110,0]]}; }}
    ]});
})();
