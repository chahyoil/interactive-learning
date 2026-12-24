"use strict";
/* ═════════ 1장 전기로 소식 보내기 ═════════ */

/* ───────── 새 부품 세 가지: 볼타 더미, 코일(전자석·바늘), 전신 열쇠 ───────── */
MAT.telegraph1Cu=["#f4b98a","#d58a52","#a9602f"]; MAT.telegraph1Zn=["#eef2f6","#c4ccd6","#9aa6b5"]; MAT.telegraph1Cloth=["#e3eefb","#b9d2ee","#97b7dd"];
MAT.telegraph1Wood=["#e2c08c","#c19a62","#9a7545"]; MAT.telegraph1Brass=["#f6e08a","#d8b648","#aa8a2c"]; MAT.telegraph1Air=["rgba(255,255,255,.34)","rgba(255,255,255,.22)","rgba(255,255,255,.14)"];
// 볼타 더미: seq의 글자(Z 아연, C 소금물 천, M 구리)를 아래부터 쌓아요. cells로 ZCM을 되풀이해도 돼요.
ART.telegraph1Pile=(w,d,h,o)=>{ const seq=o.seq??"ZCM".repeat(o.cells||3), n=Math.max(1,seq.length), r=Math.min(w,d)/2-4, x=w/2, y=d/2, t=(h-6)/n; let s=cyl(x,y,0,r+3,5,MAT.steel), z=5;
  for(const c of seq){ s+=cyl(x,y,z,c==="C"?r-1.5:r,Math.max(1.4,t-.5),c==="Z"?MAT.telegraph1Zn:c==="C"?MAT.telegraph1Cloth:MAT.telegraph1Cu); z+=t; }
  if(o.mark&&seq.endsWith("M")) s+=word("+","T",x,y,z,Math.min(22,r),"#5a2f12"); return s; };
// 코일: 쇠막대에 구리선을 감은 전자석(on이면 양 끝이 빨강·파랑). needle(도)이 있으면 감긴 선 위에 바늘 눈금판이 놓여요.
ART.telegraph1Coil=(w,d,h,o)=>{ const turns=o.turns||8, on=!!o.on, nb=Math.max(2,Math.min(12,Math.round(Math.sqrt(turns)*1.8)));
  if(o.needle!==undefined||o.dials){ const hc=h*.42, nn=Math.max(1,Math.min(9,turns)), nd=o.dials||1, angs=o.angs||Array(nd).fill(o.needle||0); let s=cube(0,0,0,w,d,hc,MAT.telegraph1Wood); for(let i=0;i<nn;i++) s+=cube(w*.08+i*(w*.84/nn),-2,0,w*.84/nn*.6,d+4,hc+3,MAT.telegraph1Cu);
    const r=Math.min(w/nd/2-2,d*.36), z=hc+4, nx=-Math.SQRT1_2, ny=-Math.SQRT1_2, ex=Math.SQRT1_2, ey=-Math.SQRT1_2, L=r*.86, q=r*.13;
    for(let k=0;k<nd;k++){ const cx=w*(k+.5)/nd, cy=d/2, a=(angs[k]||0)*Math.PI/180, dx=Math.cos(a)*nx+Math.sin(a)*ex, dy=Math.cos(a)*ny+Math.sin(a)*ey;
      s+=disc(cx,cy,z,r+3,"#35445f")+disc(cx,cy,z+.6,r,"#fbfdff")+(nd===1?word("N","T",cx+nx*r*.72,cy+ny*r*.72,z+.6,r*.3,"#35445f"):"");
      s+=pg([[cx+dx*L,cy+dy*L,z+1],[cx-dy*q,cy+dx*q,z+1],[cx+dy*q,cy-dx*q,z+1]],"#e0533d")+pg([[cx-dx*L*.86,cy-dy*L*.86,z+1],[cx-dy*q,cy+dx*q,z+1],[cx+dy*q,cy-dx*q,z+1]],"#dfe6ee")+disc(cx,cy,z+1.4,3,"#35445f"); } return s; }
  const cz=h*.2, ch=h*.56, iron=o.iron!==0; let s=cube(0,0,0,w,d,cz*.7,MAT.telegraph1Wood);
  if(iron) s+=cube(w*.04,d*.3,cz,w*.92,d*.4,ch,MAT.steel)+cube(w*.04,d*.3,cz,w*.13,d*.4,ch,on?MAT.bad:MAT.steel)+cube(w*.83,d*.3,cz,w*.13,d*.4,ch,on?MAT.acc:MAT.steel); else s+=cube(w*.18,d*.3,cz,w*.64,d*.4,ch,MAT.telegraph1Air);
  const x0=w*.2, sp=w*.6/nb; for(let i=0;i<nb;i++) s+=cube(x0+i*sp,d*.2,cz-3,sp*.62,d*.6,ch+6,MAT.telegraph1Cu); return s; };
// 전신 열쇠: down이면 손잡이를 눌러 아래 접점에 닿아요
ART.telegraph1Key=(w,d,h,o)=>{ const bz=h*.22, xp=w*.33, xb=w*.08, xf=w*.92, th=h*.07, y0=d*.38, y1=d*.62, zp=bz+h*.34, m=o.down?(bz+h*.12-zp)/(w*.78-xp):(bz+h*.12-zp)/(w*.78-xp)+.45, zf=zp+m*(xf-xp), zb=zp+m*(xb-xp);
  let s=cube(0,0,0,w,d,bz,MAT.telegraph1Wood)+cube(w*.7,d*.4,bz,w*.14,d*.2,h*.12,MAT.telegraph1Brass)+cube(w*.28,d*.3,bz,w*.1,d*.4,h*.34,MAT.telegraph1Brass);
  s+=pg([[xb,y0,zb+th],[xf,y0,zf+th],[xf,y1,zf+th],[xb,y1,zb+th]],MAT.telegraph1Brass[0])+pg([[xb,y1,zb+th],[xf,y1,zf+th],[xf,y1,zf],[xb,y1,zb]],MAT.telegraph1Brass[1])+pg([[xf,y1,zf+th],[xf,y0,zf+th],[xf,y0,zf],[xf,y1,zf]],MAT.telegraph1Brass[2]);
  s+=cyl(xf-w*.1,d*.5,zf+th,d*.19,h*.2,MAT.navy); if(o.down) s+=disc(w*.77,d*.5,bz+h*.12+.5,d*.08,"#ffd166"); return s; };
SIZE.telegraph1Pile=[64,64,90]; SIZE.telegraph1Coil=[150,90,80]; SIZE.telegraph1Key=[130,80,84];

/* ═════════ 1. 볼타의 전지 ═════════ */
const VOLTAPILE=(()=>{
  const VC=.8, NEED=3, RIN=1, CAP=5, NXT="ZCM", NM={Z:"아연판",C:"소금물 천",M:"구리판"}, RL=[10,30,100];
  const lamp=(lit,x=20,y=0)=>part("chip","lamp",x,y,{w:64,d:64,h:26,icon:"bolt",st:lit?"ok":"off"});
  const add=c=>S=>{ const n=S.stack.length, nx=NXT[n%3]; if(n>=9){ S.msg="세 층이면 충분해요. 다시 해 봐요."; return; } if(c===nx){ S.stack+=c; S.msg=""; } else S.msg=`지금은 ${NM[nx]} 차례예요.`; };
  return {id:"volta-pile",title:"볼타의 전지",sub:"구리, 아연, 소금물을 쌓아 전기가 쉬지 않고 흐르게 했어요.",legend:EX,key:"볼타 전지 전압 구리 아연 소금물 갈바니 라이덴병 직렬",
    init:()=>({step:0,pair:1,stack:"",msg:"",n:4,form:0,src:1,t:0,cn:6,rl:1}), enter:S=>{ S.stack=""; S.msg=""; S.t=0; }, changed:(S,k)=>{ if(k==="src") S.t=0; },
    acts:{addZ:add("Z"),addC:add("C"),addM:add("M"),clr:S=>{ S.stack=""; S.msg=""; },
      burn:(S,dt)=>{ if(S.t>=10) S.t=0; S.t=Math.min(10,S.t+dt*2); if(S.t>=10) return false; }},
    goals:[["개구리 다리 논쟁",0],["한 층 만들기",1],["층 수와 전압",2],["더미와 컵 줄",3],["끊이지 않는 전기",4],["얼마나 오래 가나",5],["오늘의 전지",6]],
    hud:S=>{ const s=S.step, k=Math.floor(S.stack.length/3), b=S.src?Math.max(0,1-.01*S.t):Math.exp(-S.t/.4), I=S.cn*VC/(S.cn*RIN+RL[S.rl]);
      if(s===0) return [["다리가 움찔",S.pair===1?"해요":"안 해요",1]]; if(s===1) return [["완성한 층",k+"층",0],["전압",num1(k*VC)+"V",1]]; if(s===2) return [["전압",num1(S.n*VC)+"V",1],["전구",S.n*VC>=NEED?"켜짐":"꺼짐",0]];
      if(s===3) return [["층 수","4층",0],["전압",num1(4*VC)+"V",0]]; if(s===4) return [["지난 시간",S.t.toFixed(1)+"초",0],["밝기",Math.round(b*100)+"%",1]]; if(s===5) return [["전류",Math.round(I*1000)+"mA",1],["쓸 수 있는 시간","약 "+num(CAP/I)+"시간",1]];
      return [["볼타 한 층","약 0.8V",0],["건전지","약 1.5V",0]]; },
    steps:[
      {n:"개구리",k:"직접 해보기",h:"다리가 움찔한 건 무엇 때문일까요?",
       b:`<p>1780년대에 갈바니는 죽은 개구리 다리가 금속에 닿으면 움찔하는 걸 보고 <b>동물 속 전기</b> 때문이라고 했어요.</p><p>볼타는 금속을 의심했어요. 금속을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("다리에 이을 금속 두 개","pair",["구리와 구리","구리와 아연","아연과 아연"],S.pair))+`<p>${S.pair===1?"<b>서로 다른 금속</b>을 이으니 움찔해요.":"같은 금속끼리는 다리가 가만해요. 금속이 달라야 하나 봐요."}</p>`,
       r:`볼타는 다른 두 금속이 닿는 곳에서 전기가 생긴다고 보았어요. 갈바니 쪽은 동물 속 전기라는 생각을 오래 지켰어요.`,
       scene:S=>{ const tw=S.pair===1, n1=S.pair===2?"아연":"구리", n2=S.pair===0?"구리":"아연", a=part("bar","ma",-80,0,{w:22,d:22,h:100,m:S.pair===2?"telegraph1Zn":"telegraph1Cu"}), b=part("bar","mb",80,0,{w:22,d:22,h:100,m:S.pair===0?"telegraph1Cu":"telegraph1Zn"}), leg=part("pack","leg",0,0,{w:90,d:44,h:tw?50:26,m:tw?"sun":"card"});
         return {B:[a,leg,b],L:[above(a,n1+"판"),above(b,n2+"판"),under(leg,tw?"움찔!":"가만히",{tone:tw?"sun":"mute"})],W:[{p:[[-80,0,100],[-80,0,120],[80,0,120],[80,0,100]],tone:"road",flow:tw?go2(1.4,"sun",2):null}]}; }},
      {n:"한 층",k:"직접 해보기",h:"아연, 소금물 천, 구리 순서로요",
       b:`<p>볼타는 <b>아연판, 소금물 천, 구리판</b>을 한 벌로 겹쳤어요. 이 한 벌이 한 층이에요.</p>`,
       c:S=>{ const n=S.stack.length, nx=NXT[n%3]; return ctl(act("addZ","아연")+act("addC","소금물 천")+act("addM","구리")+act("clr","다시",1))+`<p>${S.msg||(n>=9?"세 층을 다 쌓았어요!":n?`${n}장 쌓았어요. 다음은 <b>${NM[nx]}</b>예요.`:"맨 아래는 아연판부터예요.")}</p>`; },
       r:`천이 없으면 두 금속이 바로 닿아 전기가 새요. 소금물 천이 길을 이어 줘요.`,
       scene:S=>{ const n=S.stack.length, k=Math.floor(n/3), nx=NXT[n%3], p=part("telegraph1Pile","pile",120,0,{seq:S.stack,w:70,d:70,h:12+14*n,mark:1}), pal=["Z","C","M"].map((c,i)=>part("telegraph1Pile","pal"+c,-190,(i-1)*130,{seq:c,w:64,d:64,h:22}));
         return {B:[...pal,p],L:[...pal.map((b,i)=>under(b,NM["ZCM"[i]],{tone:n<9&&"ZCM"[i]===nx?"sun":"mute"})),above(p,n?`${k}층 완성 ${num1(k*VC)}V`:"여기에 쌓아요",{tone:k?"sun":"mute"})],V:[[120,0,150]]}; }},
      {n:"층과 전압",k:"직접 해보기",h:"층이 많을수록 전압이 커져요",
       b:`<p>한 층의 전압은 아주 작아요. 층을 <b>직렬</b>로 겹치면 전압이 더해져요. 여기서는 한 층을 약 0.8V라고 해 봐요.</p>`,
       c:S=>{ const V=S.n*VC; return ctl(range("쌓은 층 수","n",S.n,1,20,1,S.n+"층","1층","20층"))+`<p>${S.n} × ${VC}V = <b>${V.toFixed(1)}V</b>. ${V>=NEED?"작은 전구가 켜져요.":`전구는 ${NEED}V부터 켜져요. ${Math.ceil(NEED/VC)}층은 쌓아야 해요.`}</p>`; },
       r:`층마다 전압이 조금씩 달라서 실제 값은 이보다 낮거나 높을 수 있어요. 그래서 이 값은 예시예요.`,
       scene:S=>{ const V=S.n*VC, on=V>=NEED, p=part("telegraph1Pile","pile",-210,0,{cells:S.n,w:62,d:62,h:Math.min(150,16+S.n*8)}), l=lamp(on), bar=part("bar","v",200,0,{w:56,d:56,h:4+V*8,m:"sun",grow:1});
         return {B:[p,l,bar],L:[above(p,S.n+"층"),under(l,"작은 전구",{tone:on?"ok":"mute"}),above(bar,V.toFixed(1)+"V",{tone:"sun"})],W:[{...link(p,l),flow:on?go2(1.4,"sun",2):null}],V:[[-210,0,160]]}; }},
      {n:"더미와 컵",k:"직접 해보기",h:"위로 쌓을까요, 옆으로 이을까요?",
       b:`<p>1800년 볼타는 편지로 <b>전지 더미</b>를 알렸어요. 쌓은 더미는 아래 천이 눌려서 소금물이 짜져 나오는 게 흠이었어요.</p><p>그래서 컵마다 넣어 잇기도 했어요.</p>`,
       c:S=>ctl(picks("모양","form",["쌓은 더미","컵 줄"],S.form))+`<p>${S.form?"컵마다 한 층씩 넣고 선으로 이었어요. 층 수와 전압은 같지만 <b>천이 눌리지 않아요</b>.":"같은 4층이에요. 아래 천일수록 무게에 눌려 금방 말라요."}</p>`,
       r:`컵 줄은 ‘컵들의 왕관’이라고도 불러요. 전압이 낮은 전지를 직렬로 이어 전압을 올리는 방법은 지금도 같아요.`,
       scene:S=>{ if(!S.form){ const p=part("telegraph1Pile","c0",0,0,{cells:4,w:70,d:70,h:120}); return {B:[p],L:[above(p,"4층 3.2V",{tone:"sun"}),under(p,"쌓은 더미"),{id:"sq",x:p.x+p.w+20,y:p.y+p.d/2,z:20,dy:0,text:"아래 천이 눌려 말라요",tone:"bad"}],V:[[0,0,170]]}; }
         const c=seq(4,i=>part("telegraph1Pile","c"+i,-195+i*130,0,{cells:1,w:60,d:60,h:60})); return {B:c,L:[...c.map((b,i)=>under(b,"컵 "+(i+1),{tone:"mute"})),above(c[1],"4층 3.2V",{tone:"sun"})],W:c.slice(1).map((b,i)=>({...link(c[i],b),flow:go2(1.6,"sun",1)}))}; }},
      {n:"끊이지 않는",k:"직접 해보기",h:"번쩍하고 끝일까요, 계속일까요?",
       b:`<p>그전의 <b>라이덴병</b>은 정전기를 모아 한 번에 쏟았어요. 번쩍하고 끝이었죠.</p><p>볼타 전지는 안에서 화학 반응이 이어지는 동안 전기를 계속 만들어요. 전구를 켜고 지켜보세요.</p>`,
       c:S=>{ const b=S.src?Math.max(0,1-.01*S.t):Math.exp(-S.t/.4); return ctl(picks("전기를 주는 것","src",["라이덴병","볼타 전지"],S.src)+GAP+playBtn("burn","전구 켜고 보기",50))+`<p>${!S.t?"▶를 눌러 10초 동안 밝기를 봐요.":S.src?`${S.t.toFixed(1)}초가 지나도 <b>${Math.round(b*100)}%</b>로 거의 그대로예요.`:b<.1?"거의 꺼졌어요. 모아 둔 전기가 다 쓰였어요.":`${S.t.toFixed(1)}초에 <b>${Math.round(b*100)}%</b>로 빠르게 약해져요.`}</p>`; },
       r:`전류가 계속 흐르게 된 건 큰 변화였어요. 이 덕분에 전기로 자석을 움직이는 실험이 가능해졌어요.`,
       scene:S=>{ const b=S.src?Math.max(0,1-.01*S.t):Math.exp(-S.t/.4), on=b>.1, src=S.src?part("telegraph1Pile","pv",-200,0,{cells:4,w:62,d:62,h:100}):part("bucket","ley",-200,0,{n:Math.ceil(b*8),max:8,w:70,d:70,h:90}), l=lamp(on,10,0), bar=part("bar","br",200,0,{w:56,d:56,h:4+b*110,m:"sun",grow:1});
         return {B:[src,l,bar],L:[above(src,S.src?"볼타 전지":"라이덴병"),under(l,"전구",{tone:on?"ok":"mute"}),above(bar,"밝기 "+Math.round(b*100)+"%",{tone:"sun"})],W:[{...link(src,l),flow:on?go2(1.4,"sun",2):null}],V:[[200,0,170]]}; }},
      {n:"얼마나 가나",k:"직접 해보기",h:"약한 전지로 얼마나 오래 쓸까요?",
       b:`<p>층을 늘리면 전압은 커지지만 전지 속 저항도 같이 늘어요. 층당 1Ω, 한 층에 5Ah 정도의 힘이 있다고 해 봐요.</p>`,
       c:S=>{ const I=S.cn*VC/(S.cn*RIN+RL[S.rl]); return ctl(range("층 수","cn",S.cn,1,30,1,S.cn+"층","1층","30층")+picks("전구의 저항","rl",RL.map(v=>v+"Ω"),S.rl))+`<p>전류 ${(S.cn*VC).toFixed(1)}V ÷ ${S.cn*RIN+RL[S.rl]}Ω = <b>${Math.round(I*1000)}mA</b>. ${num(CAP)}Ah ÷ ${I.toFixed(2)}A로 <b>약 ${num(CAP/I)}시간</b> 가요.</p>`; },
       r:`많이 흐르게 할수록 빨리 닳아요. 볼타 더미도 금속이 녹슬고 천이 마르면 힘이 빠졌어요. 어림한 값이에요.`,
       scene:S=>{ const I=S.cn*VC/(S.cn*RIN+RL[S.rl]), p=part("telegraph1Pile","pile",-200,0,{cells:Math.min(S.cn,10),w:62,d:62,h:Math.min(150,24+Math.min(S.cn,10)*10)}), a=part("bar","ia",10,0,{w:56,d:56,h:4+I*150,m:"sun",grow:1}), t=part("bar","ib",190,0,{w:56,d:56,h:4+Math.min(150,CAP/I*2),m:"acc",grow:1});
         return {B:[p,a,t],L:[above(p,S.cn+"층"),above(a,Math.round(I*1000)+"mA",{tone:"sun"}),above(t,"약 "+num(CAP/I)+"시간")],V:[[-200,0,170]]}; }},
      {n:"오늘의 전지",k:"개념",h:"그 뒤로 전지는 어떻게 되었을까요?",
       b:`<p>볼타 더미는 오늘 전지의 조상이에요. 금속과 물질이 반응해서 전기를 만든다는 생각은 같아요.</p><p>오늘의 전지 속 화학은 <b>chem</b> 앱에서 이어져요.</p>`,
       c:S=>`<p>막대는 한 개의 전압이에요. 볼타 한 층은 작고, 요즘 전지는 더 커요.</p>`,
       r:`건전지는 약 1.5V, 스마트폰의 리튬이온 전지는 보통 3.6~3.7V쯤이에요.`,
       scene:()=>{ const B=chart([.8,1.5,3.7],{sp:140,w:70,d:60,unit:30,id:"vv",lag:70,tone:i=>["sun","acc","violet"][i]}); return {B,L:[above(B[0],"볼타 한 층 0.8V"),under(B[1],"건전지 1.5V"),above(B[2],"스마트폰 전지 3.7V",{tone:"mute"})]}; }}
    ]};
})();

/* ═════════ 2. 전류가 자석을 움직여요 ═════════ */
const ELECMAG=(()=>{
  const ang=n=>85*(1-Math.exp(-n/7)), KMS=[1,100,1000,10000], SPEED=200000, MAIL=10;
  const tf=s=>s>=1?num1(s)+"초":s*1e3>=1?num1(s*1e3)+"ms":num1(s*1e6)+"µs", hf=h=>h<1?num(h*60)+"분":h<48?num1(h)+"시간":num1(h/24)+"일";
  const bat=(x=-230,y=0)=>part("telegraph1Pile","bat",x,y,{cells:3,w:60,d:60,h:70}), flo=(on,rev)=>on?{...go2(1.4,"sun",2),rev:rev?1:0}:null;
  const pair=(a,b,on,dir=1)=>[{...link(a,b,{off:-24}),flow:flo(on,dir<0)},{...link(a,b,{off:24}),flow:flo(on,dir>0)}];
  const nd=(S,t,x=110)=>part("telegraph1Coil","rx",x,0,{w:110,d:110,h:70,turns:t,needle:S.on?S.dir*Math.round(ang(t)):0});
  const HOLD=4000;
  return {id:"electromagnet",title:"전류가 자석을 움직여요",sub:"전선에 전기가 흐르면 곁의 쇠와 바늘이 움직여요.",legend:EX,key:"외르스테드 전자석 코일 스터전 나침반 전류 자기장",
    init:()=>({step:0,on:0,dir:1,turns:1,N:20,iron:0,load:1000,km:1,k:0}), enter:S=>{ S.on=S.step>=1&&S.step<=2?1:0; S.k=0; },
    acts:{on:S=>{ S.on=S.on?0:1; }, flip:S=>{ S.dir=-S.dir; }, send:S=>{ S.on=S.on?0:1; }, next:S=>{ S.k=(S.k+1)%4; }},
    goals:[["바늘이 흔들린 일",0],["감을수록 센 힘",1],["전자석의 세기",2],["켜고 끄는 자석",3],["스터전의 전자석",4],["소식이 가는 속도",5],["통신이 된 까닭",6]],
    hud:S=>{ const s=S.step, a=Math.round(ang(S.turns)), k=Math.min(12,Math.floor(S.N*(S.iron?1:.1)/5));
      if(s===0) return [["전류",S.on?"흐름":"멈춤",1],["바늘",S.on?S.dir*40+"도":"0도",1]]; if(s===1) return [["감은 수",S.turns+"번",0],["바늘이 돈 각",a+"도",1]]; if(s===2) return [["감은 수",S.N+"번",0],["붙은 클립",k+"개",1]];
      if(s===3) return [["전류",S.on?"흐름":"멈춤",0],["쇠판",S.on?"붙음":"떨어짐",1]]; if(s===4) return [["매단 무게",num1(S.load/1000)+"kg",0],["붙은 상태",S.load<=HOLD?"버텨요":"떨어져요",1]];
      if(s===5) return [["거리",num(KMS[S.km])+"km",0],["전기가 가는 시간",tf(KMS[S.km]/SPEED),1]]; return [["지금 단계",["대기","누름","전류","딸깍"][S.k],1]]; },
    steps:[
      {n:"흔들린 바늘",k:"직접 해보기",h:"전선 곁의 나침반이 움직였어요",
       b:`<p>1820년 외르스테드는 전선에 전기를 흘리자 곁의 <b>나침반 바늘</b>이 옆으로 돌아가는 걸 보았어요.</p><p>전류와 자석이 이어져 있다는 첫 증거였어요.</p>`,
       c:S=>ctl(act("on",S.on?"전류 끄기":"전류 켜기")+act("flip","방향 바꾸기",1))+`<p>${S.on?`바늘이 <b>${S.dir>0?"오른쪽":"왼쪽"}</b>으로 40도쯤 돌았어요. 방향을 바꾸면 반대로 돌아요.`:"전류가 없으면 바늘은 북쪽을 가리켜요."}</p>`,
       r:`전류가 곁에 자기장을 만들기 때문이에요. 이 바늘 값 40도는 설명을 위한 예시예요.`,
       scene:S=>{ const p=bat(-200), c=part("telegraph1Coil","rx",110,0,{w:110,d:110,h:70,turns:1,needle:S.on?S.dir*40:0}); return {B:[p,c],L:[under(p,"전지"),under(c,"전선 위 나침반"),above(c,S.on?"바늘이 돌아요":"북쪽을 가리켜요",{tone:S.on?"sun":"mute"})],W:pair(p,c,S.on,S.dir)}; }},
      {n:"감은 수",k:"직접 해보기",h:"선을 여러 번 감으면 더 크게 돌아요",
       b:`<p>선을 나침반 둘레에 여러 번 감으면 전류가 바늘을 여러 번 밀어요. 이렇게 감은 선이 <b>코일</b>이에요.</p>`,
       c:S=>ctl(range("감은 수","turns",S.turns,1,30,1,S.turns+"번","1번","30번"))+`<p>${S.turns}번 감았더니 바늘이 <b>${Math.round(ang(S.turns))}도</b> 돌았어요. ${S.turns>=15?"거의 끝까지 돌아서 더 감아도 차이가 작아요.":"감을수록 크게 움직여요."}</p>`,
       r:`한 바퀴만 감으면 약한 전류는 눈에 띄지 않아요. 그래서 처음 전류계는 선을 수없이 감았어요. 값은 모형이에요.`,
       scene:S=>{ const p=bat(-200), c=nd(S,S.turns); return {B:[p,c],L:[under(p,"전지"),under(c,S.turns+"번 감은 코일"),above(c,Math.round(ang(S.turns))+"도",{tone:"sun"})],W:pair(p,c,1,S.dir)}; }},
      {n:"센 자석",k:"직접 해보기",h:"감은 선이 많을수록 힘이 세요",
       b:`<p>쇠막대에 선을 감아 전기를 흘리면 막대가 자석이 돼요. 이게 <b>전자석</b>이에요. 감은 수를 바꾸고 클립이 몇 개 붙는지 보세요.</p>`,
       c:S=>{ const k=Math.min(12,Math.floor(S.N*(S.iron?1:.1)/5)); return ctl(range("감은 수","N",S.N,5,60,5,S.N+"번","5번","60번")+picks("코일 속","iron",["빈 코일","쇠막대 넣기"],S.iron))+`<p>${S.iron?`쇠막대가 힘을 크게 키워서 클립이 <b>${k}개</b> 붙어요.`:`쇠막대 없이는 힘이 약해서 <b>${k}개</b>예요.`}</p>`; },
       r:`쇠는 코일의 자기장을 따라 같이 자석이 되어 힘을 몇십 배로 키워요. 개수는 설명을 위한 모형이에요.`,
       scene:S=>{ const k=Math.min(12,Math.floor(S.N*(S.iron?1:.1)/5)), c=part("telegraph1Coil","em",-130,0,{w:170,d:90,h:90,turns:S.N,on:1,iron:S.iron?1:0}), cl=seq(12,i=>{ const a=i<k, r=a?i:i-k, x0=a?-36:150; return part("pack","cl"+i,x0+Math.floor(r/2)*22+9,r%2?13:-13,{w:18,d:18,h:8,m:a?"sun":"steel"}); });
         return {B:[c,...cl],L:[under(c,S.N+"번 감음",{tone:"mute"}),{id:"ka",x:20,y:0,z:14,dy:-34,text:k+"개 붙었어요",tone:"sun"},{id:"kb",x:210,y:0,z:14,dy:-34,text:(12-k)+"개 남았어요",tone:"mute"}],W:[]}; }},
      {n:"켜고 끄기",k:"직접 해보기",h:"전기로 쇠를 붙이고 떼요",
       b:`<p>전자석은 전류를 끊으면 힘이 거의 사라져요. 스위치로 <b>붙였다 뗐다</b> 할 수 있는 자석이에요.</p>`,
       c:S=>ctl(act("on",S.on?"전류 끊기":"전류 흘리기"))+`<p>${S.on?"코일이 자석이 되어 쇠판이 철컥 붙었어요.":"전류가 끊기자 자석 힘이 사라져 쇠판이 떨어졌어요."}</p>`,
       r:`부드러운 쇠는 전류를 끊으면 자석 힘이 거의 남지 않아요. 그래서 스위치처럼 쓸 수 있어요.`,
       scene:S=>{ const p=bat(-300), c=part("telegraph1Coil","em",-110,0,{w:170,d:90,h:90,turns:20,on:S.on}), w=part("pack","wt",S.on?-6:100,0,{w:40,d:60,h:50,m:"steel"});
         return {B:[p,c,w],L:[under(p,"전지"),above(c,S.on?"자석이 됐어요":"그냥 쇠막대",{tone:S.on?"sun":"mute"}),under(w,S.on?"붙었어요":"떨어졌어요",{tone:S.on?"ok":"bad"})],W:[{...link(p,c),flow:flo(S.on)}]}; }},
      {n:"스터전",k:"직접 해보기",h:"처음 만든 전자석은 얼마나 셌을까요?",legend:"전해지는 값을 어림한 거예요.",
       b:`<p>1825년 무렵 스터전이 만든 전자석은 무게가 약 200g인데 약 4kg을 들었다고 전해져요. 자기 무게의 스무 배쯤이에요.</p>`,
       c:S=>ctl(range("매다는 무게","load",S.load,0,6000,500,num1(S.load/1000)+"kg","0kg","6kg"))+`<p>${S.load<=HOLD?`<b>${num1(S.load/1000)}kg</b>까지는 붙어서 버텨요.`:`<b>${num1(S.load/1000)}kg</b>은 너무 무거워서 떨어져요. 이 자석은 4kg쯤이 한계였어요.`}</p>`,
       r:`쇠에 선을 감아 센 자석을 만든 일은 곧 더 센 자석과 장치로 이어졌어요. 4kg은 어림한 값이에요.`,
       scene:S=>{ const ok=S.load<=HOLD, p=bat(-300), c=part("telegraph1Coil","em",-110,0,{w:170,d:90,h:90,turns:18,on:1}), w=part("pack","wt",ok?-6:110,0,{w:40,d:60,h:20+S.load/150,m:ok?"steel":"bad"});
         return {B:[p,c,w],L:[under(p,"전지"),above(c,"스터전의 자석",{tone:"sun"}),under(w,ok?"붙어 있어요":"떨어졌어요",{tone:ok?"ok":"bad"})],W:[{...link(p,c),flow:flo(1)}]}; }},
      {n:"가는 속도",k:"직접 해보기",h:"멀리 있는 바늘도 거의 바로 움직여요",legend:"전기 신호는 초속 약 20만 km, 말 탄 사람은 시속 약 10km로 어림했어요.",
       b:`<p>전선 끝의 바늘은 열쇠를 누르는 순간 거의 곧바로 움직여요. 걸리는 시간은 거리에 비하면 아주 짧아요.</p>`,
       c:S=>{ const km=KMS[S.km]; return ctl(picks("거리","km",KMS.map(v=>num(v)+"km"),S.km)+GAP+act("send",S.on?"열쇠 떼기":"열쇠 누르기"))+`<p>${num(km)}km는 전기로 약 <b>${tf(km/SPEED)}</b>, 말 탄 사람은 약 <b>${hf(km/MAIL)}</b> 걸려요.</p>`; },
       r:`실제 전선에서는 선의 길이와 상태에 따라 신호가 약해지거나 번져서 이보다 느릴 수 있어요.`,
       scene:S=>{ const k=part("telegraph1Key","key",-250,0,{down:S.on}), x=40+S.km*60, r=part("telegraph1Coil","rx",x,0,{w:96,d:96,h:70,turns:12,needle:S.on?40:0});
         return {B:[k,r],L:[under(k,"열쇠"),above(r,num(KMS[S.km])+"km 멀리",{tone:"sun"}),under(r,S.on?"바늘이 돌아요":"바늘이 가만해요",{tone:S.on?"ok":"mute"})],W:[{...link(k,r),flow:flo(S.on)}]}; }},
      {n:"통신이 된 까닭",k:"직접 해보기",h:"누른 모양이 멀리서 똑같이 나타나요",
       b:`<p>이쪽에서 열쇠를 누르면 저쪽 전자석이 따라 움직여요. 누르는 길이와 횟수가 그대로 전해지니 <b>통신</b>이 돼요.</p><p>전동기와 발전기도 같은 원리라서 <b>power</b> 앱에서 이어져요.</p>`,
       c:S=>ctl(act("next",S.k===3?"처음부터":"다음 단계 ▶"))+`<p>${["아직 아무도 열쇠를 누르지 않았어요.","열쇠를 누르면 선의 길이 닫혀요.","전류가 선을 타고 멀리까지 가요.","저쪽 코일이 자석이 되어 쇠판을 끌어당겨요. <b>딸깍!</b>"][S.k]}</p>`,
       scene:S=>{ const k=part("telegraph1Key","key",-260,0,{down:S.k>=1}), c=part("telegraph1Coil","em",-10,0,{w:170,d:90,h:90,turns:20,on:S.k>=2}), w=part("pack","wt",S.k>=3?88:170,0,{w:40,d:60,h:50,m:"steel"});
         return {B:[k,c,w],L:[under(k,"열쇠"),above(c,S.k>=2?"자석이 됐어요":"전자석",{tone:S.k>=2?"sun":"mute"}),under(w,S.k>=3?"딸깍!":"쇠판",{tone:S.k>=3?"ok":"mute"})],W:[{...link(k,c),flow:flo(S.k>=2)}]}; }}
    ]};
})();

/* ═════════ 3. 바늘 전신 ═════════ */
const NEEDLETEL=(()=>{
  const LET="ETAOINSHRDLCUMWFGYPBVKJXQZ", CODE={}, DEC={}; { let k=0; for(let n=1;n<=4;n++) for(let v=0;v<2**n&&k<26;v++){ const c=v.toString(2).padStart(n,"0").replace(/0/g,"L").replace(/1/g,"R"); CODE[LET[k]]=c; DEC[c]=LET[k]; k++; } }
  const MSGS=["HELP","TRAIN","COME","SAFE"], swings=w=>[...w].reduce((a,c)=>a+CODE[c].length,0), FIVE=2, PAUSE=1;
  const flo=(on,rev)=>on?{...go2(1.4,"sun",2),rev:rev?1:0}:null, bat=(x,y=0)=>part("telegraph1Pile","bat",x,y,{cells:3,w:60,d:60,h:70});
  const pair=(a,b,on,dir=1,n=2,gap=28)=>seq(n,i=>({...link(a,b,{off:(i-(n-1)/2)*gap}),flow:flo(on,i%2?dir>0:dir<0)}));
  const sec=v=>num1(v)+"초", arrow=c=>c==="L"?"◀":"▶";
  return {id:"needle-telegraph",title:"바늘 전신",sub:"전기로 바늘을 흔들어 글자를 보내요.",legend:EX,key:"봉화 샤프 신호기 바늘 전신 쿡 휘트스톤 철도 약속표",
    init:()=>({step:0,lit:0,fog:0,arms:4,i:0,d:0,cnt:0,pat:"",msg:"",nd:0,mode:0,len:40,mi:0,sw:6,wire:1,on:0}), enter:S=>{ S.lit=0; S.d=0; S.cnt=0; S.pat=""; S.msg=""; S.nd=0; S.on=0; S.i=0; },
    changed:(S,k)=>{ if(k==="fog") S.lit=0; if(k==="arms") S.i=0; },
    acts:{light:S=>{ S.lit=Math.min(S.fog?2:5,S.lit+1); }, dark:S=>{ S.lit=0; }, next:S=>{ S.i=(S.i+1)%(S.arms*S.arms); },
      L:S=>{ S.d=-1; S.cnt++; }, R:S=>{ S.d=1; S.cnt++; }, Z:S=>{ S.d=0; },
      pl:S=>{ if(S.pat.length<4){ S.pat+="L"; S.nd=-1; } }, pr:S=>{ if(S.pat.length<4){ S.pat+="R"; S.nd=1; } }, pc:S=>{ S.pat=""; S.nd=0; },
      ps:S=>{ if(S.pat&&DEC[S.pat]){ S.msg=(S.msg+DEC[S.pat]).slice(-8); S.pat=""; S.nd=0; } }, tg:S=>{ S.on=S.on?0:1; }},
    goals:[["불로 보내던 소식",0],["신호탑의 팔 모양",1],["바늘로 소식 보내기",2],["흔들림으로 글자 만들기",3],["다섯 바늘과 한 바늘",4],["글 하나 보내는 시간",5],["왕복하는 한 쌍의 선",6]],
    hud:S=>{ const s=S.step, w=MSGS[S.mi], t1=swings(w)*S.sw/10+w.length*PAUSE, t5=w.length*FIVE, wires=S.mode?2:6;
      if(s===0) return [["불이 켜진 탑",S.lit+" / 5",1],["걸린 시간","약 "+S.lit+"분",0]]; if(s===1) return [["팔 하나",S.arms+"가지",0],["두 팔",S.arms*S.arms+"가지",1]];
      if(s===2) return [["바늘",S.d?(S.d>0?"오른쪽":"왼쪽"):"가운데",1],["보낸 횟수",S.cnt+"번",0]]; if(s===3) return [["흔든 횟수",S.pat.length+" / 4번",0],["읽은 글자",S.msg||"–",1]];
      if(s===4) return [["선",wires+"가닥",0],["선값",num(wires*S.len),1]]; if(s===5) return [["한 바늘",sec(t1),1],["다섯 바늘",sec(t5),0]]; return [["길",S.wire?"한 바퀴":"끊어짐",1],["바늘",S.on&&S.wire?"움직임":"가만함",1]]; },
    steps:[
      {n:"봉화",k:"직접 해보기",h:"불을 이어 소식을 보내요",
       b:`<p>전기가 없던 때는 높은 곳마다 <b>봉화</b>를 올려 소식을 이어 갔어요. 앞 탑의 불을 보면 다음 탑이 불을 붙여요.</p>`,
       c:S=>ctl(picks("날씨","fog",["맑음","안개"],S.fog)+GAP+act("light","불 붙이기")+act("dark","다시",1))+`<p>${!S.lit?"눌러서 불을 이어 보세요.":S.fog&&S.lit>=2?"셋째 탑이 <b>안개</b>에 가려 소식이 끊겼어요.":`${S.lit}번째 탑까지 불이 붙었어요.${S.lit===5?" 맑은 날엔 끝까지 닿아요.":""}`}</p>`,
       r:`봉화는 ‘불이 켜졌다’처럼 미리 정한 한두 가지 뜻만 전했어요. 긴 글을 보내기는 어려웠어요.`,
       scene:S=>{ const t=seq(5,i=>part("tower","t"+i,-260+i*130,0,{w:56,d:56,h:90})), f=t.map((b,i)=>part("bar","f"+i,-260+i*130,0,{z:99,w:22,d:22,h:28,m:"sun",st:i<S.lit?"ok":"off"})), B=[...t,...f]; if(S.fog) B.push(part("pad","fog",0,0,{z:100,w:150,d:90,h:14,m:"white"}));
         return {B,L:[under(t[0],"처음 탑"),under(t[4],"마지막 탑"),...(S.fog?[above(B.at(-1),"안개",{tone:"bad"})]:[]),...(S.lit?[{id:"tm",x:0,y:0,z:40,dy:80,text:`약 ${S.lit}분 걸렸어요`,tone:"sun"}]:[])],W:t.slice(1).map((b,i)=>({...link(t[i],b,{z:30}),tone:i+1<S.lit?"sun":"mute"}))}; }},
      {n:"신호탑",k:"직접 해보기",h:"팔 모양이 글자가 돼요",
       b:`<p>1790년대 프랑스의 <b>샤프 신호기</b>는 탑 위의 팔 모양으로 글자를 뜻했어요. 다음 탑 사람이 망원경으로 보고 따라 했어요.</p>`,
       c:S=>ctl(range("팔 하나가 낼 수 있는 모양","arms",S.arms,2,8,1,S.arms+"가지","2가지","8가지")+act("next","다음 모양 보기"))+`<p>${S.arms} × ${S.arms} = <b>${S.arms*S.arms}가지</b>예요. ${S.arms*S.arms>=26?"알파벳 26자를 모두 나타낼 수 있어요.":"알파벳 26자에는 모자라요."}</p>`,
       r:`밤과 안개에는 보이지 않았고, 탑마다 사람이 있어야 했어요. 실제 부호책은 이 모형과 달라요.`,
       scene:S=>{ const k=S.arms, a=-100+(S.i%k)*200/(k-1), b=-100+Math.floor(S.i/k)%k*200/(k-1), t=part("tower","tw",-60,0,{w:56,d:56,h:100}), L=58, z=112, arm=(id,deg,y,tone)=>rod(id,[-60,z],[-60+L*Math.sin(deg*Math.PI/180),z+L*Math.cos(deg*Math.PI/180)],{width:9,y,t:8,tone});
         return {B:[t,arm("a1",a,-10,"sun"),arm("a2",b,6,"acc")],L:[under(t,"신호탑"),{id:"sh",x:100,y:0,z:50,dy:0,text:`모양 ${S.i+1} / ${k*k}`,tone:"sun"}],V:[[-60,0,190]]}; }},
      {n:"바늘이 움직여요",k:"직접 해보기",h:"전기로 바늘을 왼쪽 오른쪽으로",
       b:`<p>전기 바늘 전신은 전류 방향에 따라 바늘이 <b>왼쪽이나 오른쪽</b>으로 흔들려요. 보내는 쪽이 누르면 멀리 있는 바늘이 따라 움직여요.</p>`,
       c:S=>ctl(act("L","왼쪽으로")+act("R","오른쪽으로")+act("Z","쉬기",1))+`<p>${S.d?`바늘이 <b>${S.d>0?"오른쪽":"왼쪽"}</b>으로 흔들렸어요.`:"바늘이 가운데에 서 있어요."} 두 가지 움직임으로 소식을 만들어요.</p>`,
       r:`전류의 방향을 바꾸려고 전지 연결을 서로 바꾸는 장치를 썼어요. 바늘 값 40도는 예시예요.`,
       scene:S=>{ const p=bat(-260,-130), k=part("telegraph1Key","key",-260,40,{down:S.d?1:0}), r=part("telegraph1Coil","rx",120,0,{w:110,d:110,h:70,turns:6,needle:S.d*40});
         return {B:[p,k,r],L:[above(p,"전지"),under(k,"보내는 쪽"),under(r,"받는 쪽 바늘"),above(r,S.d?(S.d>0?"오른쪽":"왼쪽"):"가운데",{tone:S.d?"sun":"mute"})],W:[{...link(p,k),flow:flo(S.d)},...pair(k,r,S.d,S.d||1)]}; }},
      {n:"읽기 표",k:"직접 해보기",h:"흔들림을 이어 글자를 만들어요",legend:"약속표는 예시예요.",
       b:`<p>바늘 하나로 글자를 만들려면 흔들림을 <b>이어서</b> 한 글자로 읽어요. 4번까지면 30가지예요.</p>`,
       c:S=>{ const L=DEC[S.pat]; return ctl(act("pl","◀ 왼쪽")+act("pr","오른쪽 ▶")+act("ps","보내기",1)+act("pc","지우기",1))+`<p>${S.pat?(L?`<b>${S.pat.length}번</b> 흔들면 <b>${L}</b>예요.`:"약속표에 없어요. 지우고 다시요."):"E는 ◀ 한 번, T는 ▶ 한 번이에요."}${S.msg?` 보낸 글: <b>${S.msg}</b>`:""}</p>`; },
       r:`자주 쓰는 글자를 짧게 하면 더 빨리 보내요. 모스 부호도 같은 생각이에요.`,
       scene:S=>{ const row_=row(S.pat.split("").filter(Boolean).map(c=>({t:arrow(c),tone:"sun",w:50})),{x:-190,y:-87,id:"pt"}), L=DEC[S.pat]||"", r=part("telegraph1Coil","rx",150,0,{w:110,d:110,h:70,turns:6,needle:S.nd*40}), ltr={id:"ltr",x:-225,y:20,z:0,w:70,d:70,h:60,face:L||"?",fs:34,tone:L?"acc":"ghost"};
         return {B:[...row_,ltr,r],L:[under(r,"받는 쪽 바늘"),{id:"hint",x:-190,y:-60,z:0,dy:-62,text:S.pat?"흔들림":"왼쪽·오른쪽을 눌러요",tone:"mute"}],V:[[-260,-120,0],[240,120,0]]}; }},
      {n:"철도 전신",k:"직접 해보기",h:"선이 많을수록 읽기는 쉬워요",legend:"선값은 한 가닥 1km를 1로 놓은 예시예요.",
       b:`<p>1837년 쿡과 휘트스톤이 영국에서 전신 특허를 얻었고, 철도 옆에도 놓았다고 해요. 처음엔 바늘 <b>다섯 개</b>에 선이 여섯 가닥이었어요.</p>`,
       c:S=>{ const w=S.mode?2:6; return ctl(picks("바늘","mode",["다섯 바늘","한 바늘"],S.mode)+GAP+range("거리","len",S.len,10,100,10,S.len+"km","10km","100km"))+`<p>${w}가닥 × ${S.len}km = <b>선값 ${num(w*S.len)}</b>. ${S.mode?"선값은 싸지만 약속표를 외워야 해요.":"두 바늘이 가리키는 글자를 바로 읽지만 선값이 커요."}</p>`; },
       r:`선이 적고 값싼 바늘 하나짜리가 널리 퍼졌어요. 읽는 사람이 약속표를 익히면 되었으니까요.`,
       scene:S=>{ const w=S.mode?2:6, k=part("telegraph1Key","key",-260,0,{down:1}), r=S.mode?part("telegraph1Coil","rx",150,0,{w:110,d:110,h:70,turns:6,needle:38}):part("telegraph1Coil","rx",150,0,{w:250,d:100,h:60,turns:6,dials:5,angs:[0,38,-38,0,0]});
         return {B:[k,r],L:[under(k,"보내는 쪽"),above(r,S.mode?"바늘 하나":"바늘 다섯 개",{tone:"sun"}),under(r,w+"가닥",{tone:"mute"})],W:seq(w,i=>({...link(k,r,{off:(i-(w-1)/2)*(S.mode?28:16)}),flow:flo(1,i%2)}))}; }},
      {n:"걸리는 시간",k:"직접 해보기",h:"한 글을 보내는 데 몇 초 걸릴까요?",legend:"흔들림 속도와 쉬는 시간은 예시예요. 약속표로 실제 계산했어요.",
       b:`<p>한 글자마다 흔들림 횟수가 달라요. 흔들림 한 번에 걸리는 시간과 글자 사이 1초를 더하면 전체 시간이 나와요.</p>`,
       c:S=>{ const w=MSGS[S.mi], n=swings(w), t=n*S.sw/10+w.length*PAUSE; return ctl(picks("보낼 글","mi",MSGS,S.mi)+GAP+range("흔들림 한 번","sw",S.sw,2,12,1,(S.sw/10).toFixed(1)+"초","빠르게","천천히"))+`<p>${n}번 × ${(S.sw/10).toFixed(1)}초 + 글자 ${w.length}개 × ${PAUSE}초 = <b>${sec(t)}</b>. 다섯 바늘은 글자당 ${FIVE}초라 ${sec(w.length*FIVE)}예요.</p>`; },
       r:`한 바늘은 선이 적은 대신 글 하나에 더 걸려요. 어떤 것을 아낄지 정하는 일이 늘 있었어요.`,
       scene:S=>{ const w=MSGS[S.mi], B=[...w].map((c,i)=>part("bar","lb"+i,(i-(w.length-1)/2)*100,0,{w:50,d:50,h:CODE[c].length*22,m:"sun",grow:1,delay:i*60}));
         return {B,L:B.map((b,i)=>above(b,`${w[i]} ${CODE[w[i]].length}번`,{tone:"mute"}))}; }},
      {n:"한 쌍의 선",k:"직접 해보기",h:"전기가 돌아오는 길도 있어야 해요",
       b:`<p>전류는 전지를 떠나 다시 전지로 <b>돌아와야</b> 흘러요. 길이 한 바퀴 이어진 걸 <b>회로</b>라고 해요. 회로는 <b>circuit</b> 앱에서 이어져요.</p>`,
       c:S=>ctl(picks("선","wire",["한 가닥만","두 가닥(왕복)"],S.wire)+GAP+act("tg",S.on?"열쇠 떼기":"열쇠 누르기"))+`<p>${!S.wire?"가는 길만 있고 돌아오는 길이 없어요. 눌러도 <b>바늘이 안 움직여요</b>.":S.on?"왕복하는 길이 이어져 <b>바늘이 움직여요</b>.":"길이 이어져 있어요. 열쇠를 눌러 보세요."}</p>`,
       r:`다음 레슨에서는 돌아오는 길을 땅이 대신해 줘요. 그러면 선을 반으로 아낄 수 있어요.`,
       scene:S=>{ const go=S.on&&S.wire, p=part("telegraph1Pile","bat",-260,-130,{cells:3,w:60,d:60,h:70}), k=part("telegraph1Key","key",-260,40,{down:S.on}), r=part("telegraph1Coil","rx",130,0,{w:110,d:110,h:70,turns:6,needle:go?40:0});
         return {B:[p,k,r],L:[under(k,"열쇠"),above(r,go?"움직여요":S.wire?"가만히":"길이 끊겼어요",{tone:go?"ok":S.wire?"mute":"bad"})],W:[{...link(p,k),flow:flo(S.on&&S.wire)},{...link(k,r,{off:-24}),flow:flo(go)},{...link(k,r,{off:24}),tone:S.wire?"road":"cut",flow:flo(go,1)}]}; }}
    ]};
})();

/* ═════════ 4. 모스의 전신기 ═════════ */
const MORSEKEY=(()=>{
  const M=Object.fromEntries("A.-B-...C-.-.D-..E.F..-.G--.H....I..J.---K-.-L.-..M--N-.O---P.--.Q--.-R.-.S...T-U..-V...-W.--X-..-Y-.--Z--..".match(/[A-Z][.-]+/g).map(s=>[s[0],s.slice(1)])), DE=Object.fromEntries(Object.entries(M).map(([k,v])=>[v,k]));
  const segs=t=>{ let u=0; const list=[]; t.split(" ").forEach((w,wi)=>{ if(wi) u+=7; [...w].forEach((ch,ci)=>{ if(ci) u+=3; [...M[ch]].forEach((c,k)=>{ if(k) u+=1; const len=c==="."?1:3; list.push({s:u,len,ch}); u+=len; }); }); }); return {list,total:u}; };
  const lit=(t,u)=>segs(t).list.some(g=>u>=g.s&&u<g.s+g.len), show=p=>[...p].map(c=>c==="."?"●":"▬").join(" ");
  const LET6=["E","T","A","N","S","O"], WORDS=["SOS","HI","OK"], ORDER=["S","A","N","T","O","K","I","M"], CUT=.25, UNIT=.25, VEH=[["걸어서",4],["말을 타고",15]], KM=64, GOAL=["HI","SOS","OK"];
  const flo=on=>on?go2(1.2,"sun",2):null;
  const opts=S=>{ const t=ORDER[S.qn%8], a=ORDER[(S.qn+1)%8], b=ORDER[(S.qn+3)%8], r=S.qn%3; return [[t,a,b],[a,b,t],[b,t,a]][r]; };
  const tf=s=>s>=3600?num1(s/3600)+"시간":s>=60?num1(s/60)+"분":num1(s)+"초";
  const text=S=>S.step===1?LET6[S.ch]:S.step===2?WORDS[S.wi]:S.step===4?ORDER[S.qn%8]:"E";
  let timer=0;
  // 열쇠 버튼(data-hold)을 누르고 있는 길이를 재요. 누름과 뗌은 포인터와 키보드로 받아요.
  const on=()=>typeof cur!=="undefined"&&cur&&cur.id==="morse-key"&&(S.step===0||S.step===6);
  const press=()=>{ if(!on()||S.held) return; S.held=1; S.t0=performance.now(); S.hd=0; clearInterval(timer); timer=setInterval(()=>{ if(S.held){ S.hd=(performance.now()-S.t0)/1000; draw(); } },60); draw(); };
  const release=()=>{ if(!on()||!S.held) return; clearInterval(timer); S.held=0; S.hd=(performance.now()-S.t0)/1000; const c=S.hd>=CUT?"-":"."; S.last=c; if(S.step===6) S.sig=(S.sig+c).slice(0,5); draw(); };
  const isKey=e=>e.target&&e.target.closest&&e.target.closest("[data-hold]");
  document.addEventListener("pointerdown",e=>{ if(isKey(e)) press(); }); document.addEventListener("pointerup",release); document.addEventListener("pointercancel",release);
  document.addEventListener("keydown",e=>{ if(isKey(e)&&(e.key===" "||e.key==="Enter")){ e.preventDefault(); if(!e.repeat) press(); } }); document.addEventListener("keyup",e=>{ if(isKey(e)&&(e.key===" "||e.key==="Enter")) release(); });
  const holdBtn=S=>`<button class="btn pick" type="button" data-hold="key" style="touch-action:none;user-select:none">${S.held?"● 누르는 중...":"⏺ 눌렀다 떼기"}</button>`;
  return {id:"morse-key",title:"모스의 전신기",sub:"열쇠를 눌러 전류를 켜고 끄며 점과 선으로 글을 보내요.",legend:EX,key:"모스 부호 전신 열쇠 점 선 워싱턴 볼티모어 땅 수신기",
    init:()=>({step:0,held:0,t0:0,hd:0,last:"",ch:2,tu:0,wi:0,veh:1,qn:0,pick:-1,ans:0,ok:0,tot:0,gr:1,km:100,goal:0,sig:"",out:""}),
    enter:S=>{ clearInterval(timer); S.held=0; S.tu=0; S.hd=0; S.last=""; S.sig=""; S.out=""; S.pick=-1; S.ans=0; },
    changed:(S,k)=>{ if(k==="ch"||k==="wi") S.tu=0; if(k==="goal"){ S.sig=""; S.out=""; } if(k==="pick"&&!S.ans){ S.ans=1; S.tot++; if(opts(S)[S.pick]===ORDER[S.qn%8]) S.ok++; } },
    acts:{dot:S=>{ S.last="."; S.hd=.1; if(S.step===6) S.sig=(S.sig+".").slice(0,5); }, dash:S=>{ S.last="-"; S.hd=.5; if(S.step===6) S.sig=(S.sig+"-").slice(0,5); },
      play:(S,dt)=>{ const T=segs(text(S)).total; if(S.tu>=T) S.tu=0; S.tu=Math.min(T,S.tu+dt*4); if(S.tu>=T) return false; },
      nextq:S=>{ S.qn++; S.pick=-1; S.ans=0; S.tu=0; },
      send:S=>{ const c=DE[S.sig]; if(c){ S.out=(S.out+c).slice(0,6); } S.sig=""; }, clr:S=>{ S.sig=""; S.out=""; }},
    goals:[["열쇠로 전류 켜고 끄기",0],["점과 선으로 글자 만들기",1],["종이에 새기는 수신기",2],["1844년의 첫 시연",3],["소리로 읽는 사람들",4],["땅이 돌아오는 길",5],["직접 짧은 말 보내기",6]],
    hud:S=>{ const s=S.step, t=text(S), T=s===1||s===2||s===4?segs(t).total:0;
      if(s===0) return [["누른 길이",S.hd?S.hd.toFixed(2)+"초":"–",0],["읽은 것",S.last==="-"?"선":S.last==="."?"점":"–",1]];
      if(s===1) return [["글자",t,0],["부호",show(M[t]),1],["걸리는 칸",T+"칸",0]]; if(s===2) return [["받는 글",t,0],["전체",T+"칸",1]];
      if(s===3){ const w=S.veh<2?KM/VEH[S.veh][1]*3600:segs("WHAT HATH GOD WROUGHT").total*UNIT; return [["거리","약 64km",0],["걸리는 시간",(S.veh<2?"약 ":"")+tf(w),1]]; }
      if(s===4) return [["맞힌 문제",S.ok+" / "+S.tot,1]]; if(s===5) return [["필요한 선",num(S.gr?S.km:S.km*2)+"km",1],["돌아오는 길",S.gr?"땅":"전선",0]];
      return [["누른 부호",S.sig?show(S.sig):"–",0],["보낸 글",S.out||"–",1]]; },
    steps:[
      {n:"전신 열쇠",k:"직접 해보기",h:"누르는 동안만 전기가 흘러요",
       b:`<p><b>전신 열쇠</b>는 전류를 켜고 끄는 스위치예요. 누르는 동안만 길이 이어져서 먼 곳의 불이 켜져요.</p><p>짧게도 길게도 눌러 보세요.</p>`,
       c:S=>ctl(holdBtn(S)+GAP+act("dot","짧게 한 번",1)+act("dash","길게 한 번",1))+`<p>${S.held?`누르고 있어요... ${S.hd.toFixed(1)}초`:S.last?`${S.hd.toFixed(2)}초 눌렀어요. ${CUT}초보다 ${S.last==="-"?"길어서 <b>선</b>":"짧아서 <b>점</b>"}이에요.`:"버튼을 누르고 있다가 떼어 보세요."}</p>`,
       r:`모스 부호는 켜진 시간의 길이로만 뜻을 나눠요. 점은 짧게, 선은 점의 세 배쯤 길게 눌러요.`,
       scene:S=>{ const k=part("telegraph1Key","key",-230,0,{down:S.held}), l=part("chip","lamp",20,0,{w:64,d:64,h:26,icon:"bolt",st:S.held?"ok":"off"}), bar=part("bar","hold",210,0,{w:56,d:56,h:4+Math.min(.6,S.hd)/.6*120,m:S.hd>=CUT?"sun":"acc"}), th=part("pad","th",210,0,{w:80,d:80,h:3,z:4+CUT/.6*120,m:"sun"});
         return {B:[k,l,bar,th],L:[under(k,"전신 열쇠"),under(l,"먼 곳의 불",{tone:S.held?"ok":"mute"}),above(bar,S.hd?S.hd.toFixed(1)+"초":"누른 길이",{tone:"sun"})],W:[{...link(k,l),flow:flo(S.held)}],V:[[210,0,150]]}; }},
      {n:"점과 선",k:"직접 해보기",h:"점과 선을 이어 글자를 만들어요",
       b:`<p>점은 <b>1칸</b>, 선은 <b>3칸</b> 켜져 있어요. 한 글자 안에서는 1칸씩 쉬어요. 글자를 골라 불이 켜지는 모습을 보세요.</p>`,
       c:S=>ctl(picks("글자","ch",LET6,S.ch)+GAP+playBtn("play","보내기",50))+`<p><b>${LET6[S.ch]}</b> = ${show(M[LET6[S.ch]])}. 켜진 칸과 쉰 칸을 모두 세면 <b>${segs(LET6[S.ch]).total}칸</b>이에요.</p>`,
       r:`이 부호가 지금 쓰는 국제 모스 부호예요. 모스의 처음 부호표는 조금 달랐다고 해요.`,
       scene:S=>{ const t=LET6[S.ch], g=segs(t), L=lit(t,S.tu), k=part("telegraph1Key","key",-210,-70,{down:L}), l=part("chip","lamp",60,-70,{w:64,d:64,h:26,icon:"bolt",st:L?"ok":"off"}), B=[k,l];
         g.list.forEach((x,i)=>B.push(part("bar","s"+i,-170+(x.s+x.len/2)*18,95,{w:x.len*18-2,d:30,h:12,m:S.tu>=x.s&&S.tu<x.s+x.len?"sun":"acc"})));
         return {B,L:[under(k,"열쇠"),above(l,L?"켜짐":"꺼짐",{tone:L?"ok":"mute"}),{id:"tl",x:-170+g.total*9,y:95,z:12,dy:44,text:`${g.total}칸`,tone:"mute"}],W:[{...link(k,l),flow:flo(L)}],V:[[-180,150,0]]}; }},
      {n:"종이 수신기",k:"직접 해보기",h:"전자석이 종이에 눌러 그려요",legend:"칸 하나는 설명용 시간이에요.",
       b:`<p>모스의 첫 수신기는 전자석이 <b>펜</b>을 끌어당겨 움직이는 종이에 자국을 눌러 남겼어요. 짧게 눌리면 점, 길게 눌리면 선이 새겨져요.</p>`,
       c:S=>{ const t=WORDS[S.wi], g=segs(t); return ctl(picks("받을 전보","wi",WORDS,S.wi)+GAP+playBtn("play","전보 받기",50))+`<p>${S.tu>=g.total?`종이에 <b>${t}</b>가 남았어요. 점과 선을 보고 읽어요.`:S.tu?"자국이 한 칸씩 늘어나요.":"▶를 누르면 종이가 움직여요."}</p>`; },
       r:`종이에 남는 기록은 틀렸을 때 다시 확인할 수 있다는 장점이 있었어요. 곧 소리로 읽는 사람이 늘었다고 해요.`,
       scene:S=>{ const t=WORDS[S.wi], g=segs(t), L=lit(t,S.tu), k=part("telegraph1Key","key",-250,-70,{down:L}), c=part("telegraph1Coil","em",-40,-70,{w:150,d:80,h:80,turns:16,on:L}), paper=part("pad","paper",0,95,{w:300,d:50,h:6,m:"white"}), B=[k,c,paper];
         g.list.forEach((x,i)=>{ const v=Math.min(x.len,Math.max(0,S.tu-x.s)); if(v>.2) B.push(part("bar","m"+i,-140+(x.s+v/2)*10,95,{z:6,w:v*10,d:14,h:3,m:"bad"})); });
         return {B,L:[under(k,"보내는 열쇠"),above(c,"전자석",{tone:L?"sun":"mute"}),under(paper,"움직이는 종이")],W:[{...link(k,c),flow:flo(L)}],V:[[-150,95,0],[150,95,0]]}; }},
      {n:"1844년",k:"직접 해보기",h:"워싱턴에서 볼티모어까지",legend:"걷기 시속 4km, 말 시속 15km로 어림하고, 전신은 점 한 칸 0.25초로 계산했어요.",
       b:`<p>1844년 5월 24일 모스는 워싱턴과 볼티모어 사이 약 64km에 전신으로 글을 보냈어요. 처음 보낸 말은 <b>What hath God wrought</b>로 알려져요.</p>`,
       c:S=>{ const w=segs("WHAT HATH GOD WROUGHT").total; return ctl(picks("소식이 가는 방법","veh",["걸어서","말을 타고","전신"],S.veh))+`<p>${S.veh<2?`64km ÷ 시속 ${VEH[S.veh][1]}km ≈ <b>${tf(KM/VEH[S.veh][1]*3600)}</b>이 걸려요.`:`이 말은 ${w}칸이라 점 한 칸 ${UNIT}초로 치면 <b>${tf(w*UNIT)}</b>예요.`}</p>`; },
       r:`전신으로 가는 건 소식뿐이라, 사람이 말을 타고 가던 때와 달리 선만 이어지면 거의 바로 닿아요.`,
       scene:S=>{ const a=part("tower","w",-250,0,{w:64,d:64,h:100}), b=part("tower","b",250,0,{w:64,d:64,h:100}), B=[a,b], m=S.veh<2?part("person","mail",-60+S.veh*80,0,{h:60,m:S.veh?"sun":"acc"}):null; if(m) B.push(m);
         return {B,L:[under(a,"워싱턴"),under(b,"볼티모어"),...(m?[above(m,VEH[S.veh][0],{tone:"sun"})]:[{id:"wr",x:0,y:0,z:30,dy:-20,text:"선을 타고 거의 바로",tone:"ok"}])],W:[{...link(a,b),flow:S.veh===2?go2(.9,"sun",3):null}]}; }},
      {n:"귀로 읽기",k:"직접 해보기",h:"딸깍 소리만 듣고 알아맞혀요",legend:"소리 대신 불이 켜지는 길이로 보여 줘요.",
       b:`<p>얼마 지나지 않아 기사들은 종이를 보지 않고 <b>딸깍 소리의 길이</b>만 듣고 읽게 됐다고 해요. 불이 켜진 길이를 보고 글자를 맞혀 보세요.</p>`,
       auto:["play",50],
       c:S=>{ const t=ORDER[S.qn%8], o=opts(S); return ctl(playBtn("play","다시 듣기",50)+GAP+picks("무슨 글자일까요?","pick",o,S.pick)+act("nextq","다음 문제",1))+`<p>${!S.ans?"길이를 잘 보고 골라 보세요.":o[S.pick]===t?`맞아요! <b>${t}</b> = ${show(M[t])}`:`아쉬워요. 정답은 <b>${t}</b> = ${show(M[t])}`}</p>`; },
       r:`길이만 구분하면 되니 눈을 다른 곳에 두고도 읽을 수 있었어요. 숙련자는 귀로 글을 받아 적었다고 해요.`,
       scene:S=>{ const t=ORDER[S.qn%8], L=lit(t,S.tu), s=part("telegraph1Coil","em",-100,0,{w:150,d:80,h:80,turns:16,on:L}), l=part("chip","lamp",150,0,{w:64,d:64,h:26,icon:"bolt",st:L?"ok":"off"});
         return {B:[s,l],L:[above(s,L?"딸깍!":"조용",{tone:L?"sun":"mute"}),under(l,"불",{tone:L?"ok":"mute"}),...(S.ans?[{id:"an",x:25,y:0,z:0,dy:80,text:`${t} ${show(M[t])}`,tone:"sun"}]:[])]}; }},
      {n:"땅 길",k:"직접 해보기",h:"돌아오는 길을 땅이 맡아요",legend:"선 길이는 거리에 가닥 수를 곱한 값이에요.",
       b:`<p>돌아오는 선을 따로 놓지 않고 <b>땅</b>을 쓸 수 있다는 걸 1830년대 말 무렵부터 알았다고 해요. 양쪽 끝에 금속판을 땅에 묻어요.</p>`,
       c:S=>ctl(picks("돌아오는 길","gr",["두 번째 전선","땅"],S.gr)+GAP+range("거리","km",S.km,10,300,10,S.km+"km","10km","300km"))+`<p>${S.gr?`전선이 <b>${S.km}km</b>만 필요해요.`:`전선이 <b>${S.km*2}km</b>나 필요해요.`} 땅을 쓰면 선과 돈이 반으로 줄어요.</p>`,
       r:`땅이 길 역할을 하는 건 전류가 넓은 땅 속으로 퍼져 흐르기 때문이에요. 지금도 접지 개념으로 쓰여요.`,
       scene:S=>{ const t1=part("tower","t1",-250,-60,{w:60,d:60,h:90}), t2=part("tower","t2",250,-60,{w:60,d:60,h:90}), e=part("pad","earth",0,120,{w:560,d:70,h:8,m:"card"}), g1=part("pack","g1",-250,120,{w:40,d:40,h:6,m:"steel"}), g2=part("pack","g2",250,120,{w:40,d:40,h:6,m:"steel"});
         const W=[{...link(t1,t2,{off:-12}),flow:go2(1.8,"sun",2)}]; if(!S.gr) W.push({...link(t1,t2,{off:18}),flow:{...go2(1.8,"sun",2),rev:1}}); else W.push({...link(t1,g1),flow:go2(1.2,"sun",1)},{...link(g1,g2),flow:go2(1.8,"sun",2)},{...link(g2,t2),flow:go2(1.2,"sun",1)});
         return {B:[e,g1,g2,t1,t2],L:[under(t1,"보내는 곳"),under(t2,"받는 곳"),...(S.gr?[above(e,"땅이 돌아오는 길",{tone:"sun"})]:[above(t1,"전선 두 줄",{tone:"mute"})])],W}; }},
      {n:"직접 보내기",k:"직접 해보기",h:"짧은 말을 직접 쳐 봐요",
       b:`<p>열쇠를 짧게 누르면 점, 길게 누르면 선이에요. <b>보내기</b>로 한 글자씩 끝내요.</p>`,
       c:S=>{ const t=GOAL[S.goal], c=DE[S.sig]; return ctl(picks("보낼 글","goal",GOAL,S.goal)+GAP+holdBtn(S)+act("send","보내기")+act("clr","지우기",1))+`<p>${S.out===t?`<b>${t}</b> 완성!`:S.sig?`${show(S.sig)} → ${c?`<b>${c}</b>`:"없는 부호예요"}`:S.out?`지금까지 <b>${S.out}</b>`:"열쇠를 눌러 한 글자를 만들어요."}</p>`; },
       scene:S=>{ const t=GOAL[S.goal], L=S.held, k=part("telegraph1Key","key",-230,-70,{down:L}), l=part("chip","lamp",20,-70,{w:64,d:64,h:26,icon:"bolt",st:L?"ok":"off"}), tg=row([...t].map(c=>({t:c,tone:"ghost",w:56})),{x:-60,y:55,h:30,d:44,id:"tg"}), ty=row([...S.out].map((c,i)=>({t:c,tone:c===t[i]?"acc":"bad",w:56})),{x:-60,y:115,h:30,d:44,id:"ty"});
         return {B:[k,l,...tg,...ty],L:[under(k,"열쇠"),{id:"sg",x:20,y:-70,z:26,dy:-48,text:S.sig?show(S.sig):"점·선을 눌러요",tone:"sun"}],W:[{...link(k,l),flow:flo(L)}]}; }}
    ]};
})();

/* ═════════ 5. 글자 길이 계산 ═════════ */
const MORSELEN=(()=>{
  const M=Object.fromEntries("A.-B-...C-.-.D-..E.F..-.G--.H....I..J.---K-.-L.-..M--N-.O---P.--.Q--.-R.-.S...T-U..-V...-W.--X-..-Y-.--Z--..".match(/[A-Z][.-]+/g).map(s=>[s[0],s.slice(1)])), DE=Object.fromEntries(Object.entries(M).map(([k,v])=>[v,k]));
  const segs=t=>{ let u=0, li=0; const list=[]; t.split(" ").forEach((w,wi)=>{ if(wi) u+=7; [...w].forEach((ch,ci)=>{ if(ci) u+=3; [...M[ch]].forEach((c,k)=>{ if(k) u+=1; const len=c==="."?1:3; list.push({s:u,len,ch,li}); u+=len; }); li++; }); }); return {list,total:u}; };
  const units=ch=>segs(ch).total, show=p=>[...p].map(c=>c==="."?"●":"▬").join(" "), tf=s=>s>=3600?num1(s/3600)+"시간":s>=60?num1(s/60)+"분":num1(s)+"초";
  const LET=["E","T","A","S","Q","Z"], FQ=["약 13%","약 9%","약 8%","약 6%","0.1% 안팎","0.1% 안팎"], WORDS=["SOS","HELP","PARIS","HELP ME"], SPD=[["손으로",20],["숙련 기사",30],["기계 테이프",100]], HG=["한글","전신","모스","소식"];
  const CHO=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG=[..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG=[..." ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  const jamo=w=>[...w].flatMap(c=>{ const k=c.charCodeAt(0)-0xAC00; return [CHO[Math.floor(k/588)],JUNG[Math.floor(k/28)%21],...(k%28?[JONG[k%28]]:[])]; });
  const calc=pat=>{ let u=0; const list=[]; [...pat].forEach((c,k)=>{ if(k) u+=1; const len=c==="."?1:3; list.push({s:u,len}); u+=len; }); return {t:u,list,f:[...pat].map(c=>c==="."?1:3).join(" + 1 + ")||"0"}; };
  // 잡음 p(%)에서 글자 2000개를 보내 틀린 수와 보낸 횟수를 세어요
  const sim=memo((p,mode)=>{ const r=rng(7+p), N=2000; let bad=0, sends=0; for(let i=0;i<N;i++){ for(;;){ sends++; const wrong=r()*100<p; if(!mode){ if(wrong) bad++; break; } const echoBad=r()*100<p, seen=wrong||echoBad, same=!wrong?!echoBad:echoBad&&r()<1/25; if(!seen||same){ if(wrong) bad++; break; } } } return {bad:bad/N*1000,sends:sends/N}; });
  return {id:"morse-length",title:"글자 길이 계산",sub:"점은 1칸, 선은 3칸으로 글자와 글이 걸리는 시간을 계산해요.",legend:EX,key:"모스 부호 길이 칸 분당 단어 PARIS 한글 부호 확인",
    init:()=>({step:0,ch:0,pat:"",wi:1,ud:100,wpm:15,sp:0,words:500,hg:0,p:10,mode:1}),
    acts:{pd:S=>{ if(S.pat.length<5) S.pat+="."; }, pl:S=>{ if(S.pat.length<5) S.pat+="-"; }, pc:S=>{ S.pat=""; }},
    goals:[["흔한 글자는 짧게",0],["칸으로 글자 재기",1],["단어 하나의 시간",2],["분당 단어 속도",3],["손과 기계의 차이",4],["한글 부호",5],["틀리지 않게 확인하기",6]],
    hud:S=>{ const s=S.step, w=WORDS[S.wi], g=segs(w).total, t=LET[S.ch];
      if(s===0) return [["글자",t,0],["걸리는 칸",units(t)+"칸",1],["영어에서 쓰이는 몫",FQ[S.ch],0]]; if(s===1) return [["부호",S.pat?show(S.pat):"–",0],["걸리는 칸",calc(S.pat).t+"칸",1]];
      if(s===2) return [["전체",g+"칸",1],["걸리는 시간",tf(g*S.ud/1000),1]]; if(s===3) return [["한 칸",Math.round(1200/S.wpm)+"ms",0],["한 단어","약 "+num1(60/S.wpm)+"초",1]];
      if(s===4) return [["속도",SPD[S.sp][1]+"단어/분",0],["걸리는 시간",tf(S.words/SPD[S.sp][1]*60),1]]; if(s===5) return [["글자",[...HG[S.hg]].length+"개",0],["부호",jamo(HG[S.hg]).length+"개",1]];
      const a=sim(S.p,S.mode); return [["1,000글자 중 틀린 것",num1(a.bad)+"개",1],["보낸 횟수",num1(a.sends)+"배",0]]; },
    steps:[
      {n:"짧은 글자",k:"직접 해보기",h:"자주 쓰는 글자는 짧아요",
       b:`<p>모스 부호는 영어에서 <b>자주 쓰는 글자를 짧게</b> 만들었어요. 글자를 골라 길이를 견줘 보세요.</p>`,
       c:S=>ctl(picks("글자","ch",LET,S.ch))+`<p><b>${LET[S.ch]}</b>는 ${show(M[LET[S.ch]])}로 <b>${units(LET[S.ch])}칸</b>이에요. 영어 글에서 ${FQ[S.ch]}를 차지해요.</p>`,
       r:`글자 쓰임새는 글마다 달라서 비율은 어림이에요. 자주 쓰는 글자를 짧게 하면 같은 글을 더 빨리 보내요.`,
       scene:S=>{ const v=LET.map(units), B=chart(v,{sp:100,w:56,d:56,unit:9,id:"ls",lag:50,tone:i=>i===S.ch?"sun":"navy"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${LET[i]} ${v[i]}칸`,{tone:i===S.ch?"sun":"mute"}))}; }},
      {n:"칸 재기",k:"직접 해보기",h:"점 1칸, 선 3칸, 사이 1칸",
       b:`<p>한 글자를 보낼 때는 <b>켜진 칸과 쉬는 칸</b>을 모두 세요. 점은 1칸, 선은 3칸, 점과 선 사이는 1칸 쉬어요.</p>`,
       c:S=>{ const a=calc(S.pat); return ctl(act("pd","● 점")+act("pl","▬ 선")+act("pc","지우기",1))+`<p>${S.pat?`${a.f} = <b>${a.t}칸</b>${DE[S.pat]?`. 글자 <b>${DE[S.pat]}</b>예요!`:". 이 부호의 글자는 없어요."}`:"점과 선을 눌러 부호를 만들어 보세요."}</p>`; },
       r:`글자와 글자 사이는 3칸, 단어와 단어 사이는 7칸 쉬어요. 그래서 소리로 들어도 구분이 돼요.`,
       scene:S=>{ const a=calc(S.pat), B=[]; a.list.forEach((x,i)=>B.push(part("bar","q"+i,-150+(x.s+x.len/2)*20,0,{w:x.len*20-2,d:40,h:16,m:"sun",grow:1}))); return {B:B.length?B:[part("bar","q0",0,0,{w:6,d:6,h:2,m:"off"})],L:[{id:"qt",x:-150+a.t*10,y:0,z:16,dy:-56,text:S.pat?`${a.t}칸`:"점과 선을 눌러요",tone:"sun"}],V:[[-160,0,0],[160,0,0]]}; }},
      {n:"단어 하나",k:"직접 해보기",h:"한 단어를 보내는 시간",
       b:`<p>글자 칸을 모두 더하고 <b>글자 사이 3칸</b>, <b>단어 사이 7칸</b>을 더해요. 한 칸의 길이가 시간을 정해요.</p>`,
       c:S=>{ const w=WORDS[S.wi], g=segs(w).total, ws=w.split(" "), ls=[...w.replace(/ /g,"")], gl=ls.length-ws.length, sm=ls.reduce((a,c)=>a+units(c),0); return ctl(picks("단어","wi",WORDS,S.wi)+GAP+range("한 칸","ud",S.ud,60,200,20,S.ud+"ms","빠르게","느리게"))+`<p>글자 ${sm}칸 + 사이 ${gl}×3${ws.length>1?" + 7":""} = <b>${g}칸</b>. ${g} × ${S.ud}ms = <b>${tf(g*S.ud/1000)}</b>이에요.</p>`; },
       r:`한 칸을 길게 잡으면 읽기 쉽지만 느려요. 사람마다 손에 맞는 속도로 보냈어요.`,
       scene:S=>{ const w=WORDS[S.wi], g=segs(w), B=g.list.map((x,i)=>part("bar","w"+i,-g.total*3+(x.s+x.len/2)*6,0,{w:x.len*6-1,d:30,h:14,m:x.li%2?"navy":"acc"})); return {B,L:[{id:"wt",x:0,y:0,z:14,dy:-50,text:`${g.total}칸 × ${S.ud}ms = ${tf(g.total*S.ud/1000)}`,tone:"sun"}],V:[[-170,0,0],[170,0,0]]}; }},
      {n:"분당 단어",k:"직접 해보기",h:"속도를 단어 수로 말해요",legend:"PARIS를 한 단어(50칸)로 삼는 표준 계산이에요.",
       b:`<p>모스 속도는 <b>1분에 몇 단어</b>인지로 말해요. 표준 단어 PARIS가 50칸이라 1분에 N단어면 한 칸은 1200 ÷ N ms예요.</p>`,
       c:S=>ctl(range("1분에 보내는 단어","wpm",S.wpm,5,40,1,S.wpm+"단어","5단어","40단어"))+`<p>한 칸 <b>${Math.round(1200/S.wpm)}ms</b>. 한 단어에 약 ${num1(60/S.wpm)}초, 20단어 전보는 <b>${tf(20*60/S.wpm)}</b>쯤 걸려요.</p>`,
       r:`처음 배우는 사람은 분당 5~10단어에서 시작해요. 익숙해지면 더 빨라지지만 틀리기도 쉬워요.`,
       scene:S=>{ const a=part("bar","ua",-120,0,{w:60,d:60,h:4+1200/S.wpm*.5,m:"sun",grow:1}), b=part("bar","ub",120,0,{w:60,d:60,h:4+20*60/S.wpm*.5,m:"acc",grow:1}); return {B:[a,b],L:[above(a,`한 칸 ${Math.round(1200/S.wpm)}ms`,{tone:"sun"}),above(b,`20단어 ${tf(20*60/S.wpm)}`)]}; }},
      {n:"손과 기계",k:"직접 해보기",h:"긴 기사는 얼마나 걸릴까요?",legend:"속도는 예시예요. 기계 속도는 장치마다 달랐어요.",
       b:`<p>손으로 치면 한계가 있어요. 나중에는 종이띠에 구멍을 뚫어 두었다가 <b>기계가 빠르게</b> 보내기도 했어요.</p>`,
       c:S=>ctl(picks("보내는 방법","sp",SPD.map(s=>s[0]),S.sp)+GAP+range("기사 길이","words",S.words,100,1000,100,S.words+"단어","100단어","1,000단어"))+`<p>${S.words}단어 ÷ ${SPD[S.sp][1]}단어/분 = <b>${tf(S.words/SPD[S.sp][1]*60)}</b>이 걸려요.</p>`,
       r:`기계 송신은 미리 준비한 종이띠를 쓰니 한 선을 더 오래 알차게 썼어요. 받는 사람도 빨리 적어야 했어요.`,
       scene:S=>{ const v=SPD.map(s=>S.words/s[1]), mx=Math.max(...v), B=chart(v,{sp:140,w:70,d:60,unit:130/mx,id:"sp",lag:60,tone:i=>i===S.sp?"sun":"navy"}); return {B,L:B.map((b,i)=>above(b,`${SPD[i][0]} ${tf(v[i]*60)}`,{tone:i===S.sp?"sun":"mute"}))}; }},
      {n:"한글 부호",k:"직접 해보기",h:"한글은 자음과 모음을 따로 보내요",legend:"겹받침, 겹모음은 부호가 더 길 수 있어서 센 값은 어림이에요.",
       b:`<p>모스 부호는 알파벳용으로 먼저 만들어졌고, 한글 부호는 <b>따로</b> 정해졌어요. 한글 한 글자는 자음과 모음을 나눠 이어 보내요.</p>`,
       c:S=>{ const w=HG[S.hg], j=jamo(w); return ctl(picks("낱말","hg",HG,S.hg))+`<p>‘${w}’는 글자 ${[...w].length}개인데 부호는 <b>${j.length}개</b>예요. 글자 하나에 2~3개씩 들어요.</p>`; },
       r:`글자 수보다 부호가 더 많이 필요해서 한글은 같은 글을 보내는 데 시간이 더 들었어요.`,
       scene:S=>{ const w=HG[S.hg], j=jamo(w), a=row([...w].map(c=>({t:c,tone:"acc",w:64})),{x:0,y:-110,h:44,d:60,id:"hs"}), b=row(j.map(c=>({t:c,tone:"sun",w:48})),{x:0,y:30,h:30,d:44,id:"hj",gap:8}); return {B:[...a,...b],L:[{id:"h1",x:0,y:-83,z:44,dy:-40,text:"글자",tone:"mute"},{id:"h2",x:0,y:52,z:0,dy:72,text:`부호 ${j.length}개`,tone:"sun"}]}; }},
      {n:"되묻기",k:"직접 해보기",h:"잘못 들었을 때 다시 확인해요",legend:SIM,
       b:`<p>잡음에 글자가 틀릴 수 있어요. 받은 글자를 <b>그대로 되읽어 확인</b>하면 틀린 걸 잡아요. ‘다시 보내 주세요’를 뜻하는 약속 부호도 있었어요.</p>`,
       c:S=>{ const a=sim(S.p,S.mode); return ctl(picks("방법","mode",["확인 없이","되읽어 확인"],S.mode)+GAP+range("잡음","p",S.p,1,20,1,S.p+"%","조용","시끄러움"))+`<p>글자 1,000개 중 틀린 것은 <b>${num1(a.bad)}개</b>, 보낸 횟수는 글자 수의 <b>${num1(a.sends)}배</b>예요.</p>`; },
       r:`확인하면 정확해지는 대신 시간이 더 들어요. 중요한 소식일수록 확인을 꼼꼼히 했어요.`,
       scene:S=>{ const a=sim(S.p,S.mode), t1=part("tower","t1",-250,-90,{w:60,d:60,h:84}), t2=part("tower","t2",250,-90,{w:60,d:60,h:84}), e=part("bar","eb",30,90,{w:56,d:56,h:4+Math.min(120,a.bad*1.2),m:"bad",grow:1}), s=part("bar","sb",220,90,{w:56,d:56,h:4+a.sends*50,m:"acc",grow:1});
         return {B:[t1,t2,e,s],L:[under(t1,"보내는 곳"),under(t2,"받는 곳"),under(e,`틀림 ${num1(a.bad)}개`,{tone:"bad"}),under(s,`횟수 ${num1(a.sends)}배`)],W:[{...link(t1,t2,{off:-12}),flow:go2(1.8,"sun",2)},...(S.mode?[{...link(t1,t2,{off:18}),flow:{...go2(1.8,"green",2),rev:1}}]:[])]}; }}
    ]};
})();

/* ═════════ 6. 먼 곳까지 이어 주는 릴레이 ═════════ */
const RELAYTEL=(()=>{
  const V=24, RR=100, RK=10, ITH=.01, LMAX=(V/ITH-RR)/RK, LOCAL=200, CONN=["① 먼 선을 코일에 잇기","② 가까운 전지를 스위치에 잇기","③ 스위치를 소리기에 잇기"];
  const cur_=km=>V/(RR+RK*km), flo=(on,rev)=>on?{...go2(1.4,"sun",2),rev:rev?1:0}:null, tf=m=>m>=120?num1(m/60)+"시간":num1(m)+"분";
  const TARGET=[200,400,700,900], USE=[["철도","한 줄짜리 선로에서 열차가 마주 오지 않게, 역끼리 열차 위치를 전신으로 알렸어요."],["신문사","먼 곳의 소식을 전신으로 받아 그날 신문에 실을 수 있게 됐어요."],["장사","먼 도시의 물건 값을 바로 알아서 사고팔 때를 정할 수 있었어요."]];
  const ST=[["걸어서",4],["말로",15]];
  return {id:"relay-telegraph",title:"먼 곳까지 이어 주는 릴레이",sub:"약해진 전류를 이어 받아 다시 힘을 주면 더 멀리 가요.",legend:EX,key:"릴레이 저항 전류 전신 기사 철도 신문 서울 인천 1885",
    init:()=>({step:0,km:100,w:0,on:0,tg:1,r:1,hops:2,mode:0,use:0,words:40,k:0}), enter:S=>{ S.on=0; S.w=0; S.k=0; },
    acts:{conn:S=>{ S.w=Math.min(3,S.w+1); }, rst:S=>{ S.w=0; S.on=0; }, key:S=>{ S.on=S.on?0:1; }, next:S=>{ S.k=(S.k+1)%4; }},
    goals:[["길수록 약해지는 전류",0],["릴레이의 짜임",1],["역 수와 닿는 거리",2],["사람 손과 자동 릴레이",3],["철도·신문·장사",4],["한국의 전신",5],["하나로 이어 보기",6]],
    hud:S=>{ const s=S.step, I=cur_(S.km), reach=(S.r+1)*LMAX;
      if(s===0) return [["선 저항",num(RK*S.km)+"Ω",0],["전류",num1(I*1000)+"mA",1]]; if(s===1) return [["이은 선",S.w+" / 3",1],["가까운 전류",S.on&&S.w>=1?LOCAL+"mA":"0mA",0]];
      if(s===2) return [["릴레이",S.r+"곳",0],["닿는 거리","약 "+num(reach)+"km",1]]; if(s===3) return [["걸리는 시간",S.mode?"약 1분":"약 "+((S.hops+1)+S.hops*2)+"분",1]];
      if(s===4) return [["소식이 달라진 곳",USE[S.use][0],1]]; if(s===5) return [["서울~인천","약 30km",0],["선 저항",RK*30+"Ω",0]]; return [["지금 단계",["열쇠 누름","첫 구간","릴레이","도착"][S.k],1]]; },
    steps:[
      {n:"약해지는 전류",k:"직접 해보기",h:"선이 길수록 전류가 줄어요",
       b:`<p>전선에는 <b>저항</b>이 있어서 길수록 전류가 줄어요. 선 1km에 10Ω이고 받는 코일이 100Ω이라고 해 봐요. 전지는 24V예요.</p>`,
       c:S=>{ const R=RK*S.km, I=cur_(S.km); return ctl(range("선의 길이","km",S.km,10,400,10,S.km+"km","10km","400km"))+`<p>${R}Ω + ${RR}Ω = ${R+RR}Ω이라 ${V}V ÷ ${R+RR}Ω = <b>${num1(I*1000)}mA</b>. ${I>=ITH?"바늘이 움직여요.":"10mA보다 약해서 <b>바늘이 못 움직여요</b>."}</p>`; },
       r:`바늘이 움직이려면 어느 정도 힘이 필요해요. 여기서는 10mA로 잡았고, 이 값들은 예시예요.`,
       scene:S=>{ const I=cur_(S.km), ok=I>=ITH, k=part("telegraph1Key","key",-270,0,{down:1}), r=part("telegraph1Coil","rx",20,0,{w:96,d:96,h:70,turns:10,needle:ok?40:0}), b=part("bar","ib",210,0,{w:56,d:56,h:4+Math.min(130,I*1000),m:ok?"sun":"bad",grow:1}), th=part("pad","th",210,0,{w:80,d:80,h:3,z:4+ITH*1000,m:"sun"});
         return {B:[k,r,b,th],L:[under(k,"보내는 쪽"),above(r,ok?"움직여요":"못 움직여요",{tone:ok?"ok":"bad"}),above(b,num1(I*1000)+"mA",{tone:ok?"sun":"bad"}),under(th,"필요한 10mA",{tone:"mute"})],W:[{...link(k,r),flow:ok?flo(1):null,tone:ok?"road":"mute"}],V:[[210,0,150]]}; }},
      {n:"릴레이",k:"직접 해보기",h:"약한 전류로 센 전류를 켜요",
       b:`<p><b>릴레이</b>는 약한 전류가 코일을 자석으로 만들고, 자석이 스위치를 눌러 <b>가까운 전지의 센 전류</b>를 켜는 장치예요. 선을 차례로 이어 보세요.</p>`,
       c:S=>ctl(act("conn",S.w<3?CONN[S.w]:"모두 이었어요")+act("rst","다시",1)+GAP+act("key",S.on?"열쇠 떼기":"열쇠 누르기"))+`<p>${S.w<3?`선을 ${3-S.w}개 더 이어야 해요.`:S.on?`먼 선의 약한 전류가 스위치를 눌러 가까운 ${LOCAL}mA를 켰어요.`:"열쇠를 눌러 보세요."}</p>`,
       r:`릴레이는 약해진 신호를 새 전지의 힘으로 다시 키워 주는 장치예요. 비슷한 장치를 여러 사람이 만들고 썼다고 해요.`,
       scene:S=>{ const on=S.on&&S.w>=1, k=part("telegraph1Key","fk",-320,-90,{down:S.on,w:90,d:60,h:70}), c=part("telegraph1Coil","em",-110,-90,{w:150,d:80,h:80,turns:16,on:on}), sw=part("telegraph1Key","sw",-110,80,{down:on,w:100,d:64,h:70}), b2=part("telegraph1Pile","bt",-290,80,{cells:3,w:56,d:56,h:60}), l=part("chip","lamp",110,80,{w:64,d:64,h:26,icon:"bolt",st:on&&S.w>=3?"ok":"off"}), W=[];
         if(S.w>=1) W.push({...link(k,c),flow:flo(on)}); if(S.w>=2) W.push({...link(b2,sw),flow:flo(on&&S.w>=3)}); if(S.w>=3) W.push({...link(sw,l),flow:flo(on)});
         return {B:[k,c,sw,b2,l],L:[under(k,"먼 곳의 열쇠"),above(c,on?"자석이 됐어요":"릴레이 코일",{tone:on?"sun":"mute"}),under(sw,"릴레이 스위치"),under(b2,"가까운 전지"),under(l,"소리기",{tone:on&&S.w>=3?"ok":"mute"})],W}; }},
      {n:"역 수",k:"직접 해보기",h:"역마다 다시 보내면 멀리 가요",
       b:`<p>한 구간은 약 ${LMAX}km까지 가요. 중간 역에 릴레이를 놓으면 <b>구간마다 힘을 새로</b> 얻어요.</p>`,
       c:S=>{ const t=TARGET[S.tg], seg=t/(S.r+1), need=Math.ceil(t/LMAX)-1; return ctl(picks("보낼 거리","tg",TARGET.map(v=>v+"km"),S.tg)+GAP+range("릴레이 수","r",S.r,0,3,1,S.r+"곳","0곳","3곳"))+`<p>${t}km ÷ ${S.r+1}구간 = <b>${num1(seg)}km</b>. ${seg<=LMAX?"모든 구간이 닿아요!":`릴레이가 <b>${need}곳</b>은 있어야 해요.`}</p>`; },
       r:`구간마다 길이가 같다고 쉽게 계산했어요. 실제로는 역이 놓일 곳에 따라 달랐어요.`,
       scene:S=>{ const t=TARGET[S.tg], n=S.r+2, seg=t/(S.r+1), x=i=>-260+i*520/(n-1), nd=seq(n,i=>part("tower","n"+i,x(i),0,{w:56,d:56,h:80,st:"ok"})); return {B:nd,L:[under(nd[0],"보내는 곳"),under(nd.at(-1),"받는 곳"),...nd.slice(1,-1).map(b=>under(b,"릴레이")),{id:"sg",x:0,y:0,z:80,dy:-70,text:`구간마다 ${num1(seg)}km`,tone:seg<=LMAX?"ok":"bad"}],W:nd.slice(1).map((b,i)=>({...link(nd[i],b),tone:seg<=LMAX?"road":"cut",flow:seg<=LMAX?go2(1.6,"sun",1):null}))}; }},
      {n:"손과 자동",k:"직접 해보기",h:"받아 적어 다시 칠까요, 저절로 이을까요?",legend:"한 번 치는 데 1분, 받아 적고 다시 치는 데 역마다 2분이 든다고 보았어요.",
       b:`<p>릴레이가 널리 쓰이기 전에는 중간 역의 <b>기사</b>가 받아 적고 다시 쳐서 이었어요. 릴레이는 이 일을 저절로 해 줘요.</p>`,
       c:S=>{ const man=(S.hops+1)+S.hops*2; return ctl(picks("이어 주는 방법","mode",["사람이 다시 치기","릴레이로 자동"],S.mode)+GAP+range("중간 역","hops",S.hops,1,3,1,S.hops+"곳","1곳","3곳"))+`<p>${S.mode?"소식이 멈추지 않고 이어져 <b>약 1분</b>이면 끝나요.":`${S.hops+1}번 치고 ${S.hops}번 기다려 <b>약 ${man}분</b>이 걸려요.`}</p>`; },
       r:`그래도 중간 역 기사는 틀린 글자를 바로잡거나 소식을 나눠 주는 일을 맡았어요. 일이 사라진 건 아니에요.`,
       scene:S=>{ const n=S.hops+2, x=i=>-260+i*520/(n-1), p=seq(n,i=>part("person","op"+i,x(i),0,{h:56,m:i===0||i===n-1?"acc":"sun"})); return {B:p,L:[under(p[0],"보내는 기사"),under(p.at(-1),"받는 기사"),...p.slice(1,-1).map(b=>above(b,S.mode?"저절로":"손으로",{tone:S.mode?"ok":"bad"}))],W:p.slice(1).map((b,i)=>({...link(p[i],b),flow:go2(S.mode?1.2:2.6,S.mode?"green":"sun",1)}))}; }},
      {n:"철도 신문 장사",k:"직접 해보기",h:"세상이 빨리 이어졌어요",
       b:`<p>전신은 곧 여러 곳에서 쓰였어요. 어떤 곳에 쓰였는지 골라 보세요.</p>`,
       c:S=>ctl(picks("어디에 썼을까요?","use",USE.map(u=>u[0]),S.use))+`<p>${USE[S.use][1]}</p>`,
       r:`500km 떨어진 도시에 말로 소식을 보내면 하루 이틀이 걸렸지만 전신은 몇 분이었어요. 어림한 비교예요.`,
       scene:S=>{ const a=part("tower","ua",-230,0,{w:60,d:60,h:90}), b=part("tower","ub",230,0,{w:60,d:60,h:90}), m=S.use===0?part("pack","mid",0,60,{w:120,d:36,h:34,m:"card"}):S.use===1?part("doc","mid",0,60,{w:60,d:30,h:50}):part("pack","mid",0,60,{w:50,d:46,h:40,m:"sun"});
         return {B:[a,b,m],L:[under(a,"한쪽"),under(b,"다른 쪽"),above(m,["열차","신문 기사","물건 값"][S.use],{tone:"sun"})],W:[{...link(a,b,{off:-30}),flow:go2(1.4,"sun",2)}]}; }},
      {n:"한국의 전신",k:"직접 해보기",h:"서울과 인천에 놓인 선",legend:"거리는 약 30km로 어림했어요. 걷기 시속 4km, 말 시속 15km예요.",
       b:`<p>한국에서는 1880년대에 서울과 인천 사이에 전신선이 놓였어요(1885년으로 알려져요). 선으로 소식이 바로 오가게 된 거예요.</p>`,
       c:S=>{ const t=ST.map(s=>30/s[1]*60), tel=S.words/20, I=cur_(30); return ctl(range("전보 길이","words",S.words,10,100,10,S.words+"단어","10단어","100단어"))+`<p>걸어서 ${tf(t[0])}, 말로 ${tf(t[1])}. 전신은 20단어/분으로 <b>${tf(tel)}</b>이에요. 30km는 ${num1(I*1000)}mA라 릴레이가 없어도 닿아요.</p>`; },
       r:`이 값들은 어림이에요. 이후 선이 다른 도시로도 늘어나며 전신이 소식을 나르는 길이 되었어요.`,
       scene:S=>{ const t=[...ST.map(s=>30/s[1]*60),S.words/20], B=chart(t.map(v=>Math.sqrt(v)),{sp:140,w:70,d:60,unit:6,id:"kr",lag:60,tone:i=>["navy","navy","sun"][i]}); return {B,L:B.map((b,i)=>above(b,[`걸어서 ${tf(t[0])}`,`말로 ${tf(t[1])}`,`전신 ${tf(t[2])}`][i],{tone:i===2?"sun":"mute"}))}; }},
      {n:"하나로 이어",k:"직접 해보기",h:"열쇠에서 받는 곳까지 한눈에",
       b:`<p>열쇠, 선, 릴레이, 받는 쪽 바늘이 이어져 먼 곳까지 소식이 가요. 신호를 더 정밀하게 다루는 이야기는 <b>signal</b>에서 이어져요.</p>`,
       c:S=>ctl(act("next",S.k===3?"처음부터":"다음 단계 ▶"))+`<p>${["보내는 사람이 열쇠를 눌러요.","전류가 첫 구간의 선을 타고 가요.","릴레이가 약해진 전류로 새 전류를 켜요.","끝 역의 바늘이 움직여요. 소식이 닿았어요!"][S.k]}</p>`,
       scene:S=>{ const k=part("telegraph1Key","key",-290,0,{down:1,w:90,d:60,h:70}), a=part("tower","ra",-90,0,{w:56,d:56,h:80,st:S.k>=2?"ok":"off"}), b=part("tower","rb",100,0,{w:56,d:56,h:80,st:S.k>=3?"ok":"off"}), r=part("telegraph1Coil","rx",290,0,{w:96,d:96,h:70,turns:8,needle:S.k>=3?40:0});
         return {B:[k,a,b,r],L:[under(k,"열쇠"),above(a,"릴레이",{tone:S.k>=2?"sun":"mute"}),above(b,"릴레이",{tone:S.k>=3?"sun":"mute"}),under(r,"받는 곳",{tone:S.k>=3?"ok":"mute"})],W:[{...link(k,a),flow:flo(S.k>=1)},{...link(a,b),flow:flo(S.k>=2)},{...link(b,r),flow:flo(S.k>=3)}]}; }}
    ]};
})();
