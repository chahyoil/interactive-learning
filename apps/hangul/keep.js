/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* ───────── 한글 계산 도우미 ───────── */
const CHO=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG=[..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG=["",..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const BASE=0xAC00, join=(c,v,t="")=>String.fromCharCode(BASE+(CHO.indexOf(c)*21+JUNG.indexOf(v))*28+JONG.indexOf(t));
const open3=ch=>{ const n=ch.charCodeAt(0)-BASE; return {c:CHO[Math.floor(n/588)],v:JUNG[Math.floor(n%588/28)],t:JONG[n%28]}; };
const tile=(id,x,y,top,o={})=>({id,x,y,z:0,w:52,d:52,h:20,top,ts:26,...o}), won=n=>n.toLocaleString("ko-KR"), I=v=>Math.round(v);

/* ───────── 입안을 옆에서 본 모형. 얼굴은 왼쪽을 봐요 ───────── */
const smooth=(p,k=5)=>p.flatMap((b,i)=>{ const n=p.length,a=p[(i+n-1)%n],c=p[(i+1)%n],d=p[(i+2)%n]; return Array.from({length:k},(_,j)=>{ const t=j/k; return [0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)); }); });
const TONGUE={rest:[[-92,64],[-78,78],[-50,92],[-15,100],[18,94]],back:[[-84,54],[-70,70],[-45,90],[-12,114],[20,134]],tip:[[-88,112],[-72,108],[-52,86],[-15,84],[18,86]],near:[[-93,88],[-76,104],[-50,100],[-15,96],[18,92]],mid:[[-92,74],[-74,112],[-50,135],[-20,120],[16,98]]};
const vowelTongue=(hi,bk)=>{ const hx=bk?8:-52, top=[126,110,92][hi]; return [-90,-74,-50,-15,20].map((x,i)=>[x,[58,68,74,76,74][i]+(top-74)*Math.exp(-(((x-hx)/34)**2))]); };
function mouth({ox=0,tongue="rest",pts5,lip="open",nose=0,round=0}={}){
  const m=a=>a.map(([x,z])=>[x+ox,z]), lz={shut:83,open:72,wide:60,mid:67}[lip], f=round?-9:0, oval=(cx,cz,a,b)=>circleP(18).map(([u,v])=>[cx+u*a,cz+v*b]);
  const t=pts5||TONGUE[tongue];
  return [prism("head",m([[-30,0],[-40,22],[-108,30],[-122,48],[-116,66],[-104,86],[-118,112],[-114,126],[-152,136],[-156,148],[-122,196],[-124,232],[-84,262],[20,268],[96,240],[118,180],[98,110],[96,0]]),{y:-52,t:12}),
    {id:"eye",x:ox-98,y:-39,z:196,w:15,d:4,h:20,tone:"dark thin",...WHEEL},
    prism("oral",m([[-110,108],[-92,108],[-84,116],[-55,136],[-15,141],[20,139],[64,136],[64,0],[27,0],[27,24],[-20,30],[-80,42],[-100,60],[-110,64]]),{y:-39,t:5,tone:"dark"}),
    prism("nasal",m([[-128,140],[-108,172],[-20,180],[46,166],[64,138],[40,143],[-15,152],[-60,148],[-100,132]]),{y:-39,t:5,tone:"dark"}),
    prism("velum",m(nose?[[4,142],[4,150],[26,146],[42,118],[35,113],[22,135]]:[[4,141],[4,150],[40,149],[65,146],[65,136],[38,138]]),{y:-33,t:20}),
    prism("tongue",m(smooth([...t,[35,62],[32,26],[-20,32],[-74,44]])),{y:-33,t:22,tone:"acc"}),
    prism("tooth1",m([[-104,112],[-92,112],[-95,93],[-101,93]]),{y:-33,t:20}), prism("tooth2",m([[-104,lz-14],[-92,lz-14],[-95,lz+5],[-101,lz+5]]),{y:-33,t:20}),
    prism("lip1",m(oval(-115+f,101,22,19)),{y:-33,t:24,tone:"bad"}), prism("lip2",m(oval(-113+f,lz,22,19)),{y:-33,t:24,tone:"bad"}),
    prism("cord",m([[30,8],[62,8],[62,18],[30,18]]),{y:-33,t:20,tone:"sun"})];
}
const ORAL=[[46,2],[47,96],[26,117],[-16,122],[-58,118],[-84,100],[-112,88],[-190,88]], NASAL=[[46,2],[52,100],[54,150],[20,165],[-80,160],[-128,146],[-190,128]];
const onPath=(p,t)=>{ const l=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1])); let s=Math.max(0,Math.min(.999,t))*l.reduce((a,b)=>a+b), i=0; while(s>l[i]) s-=l[i++]; const k=s/l[i]; return [0,1].map(q=>p[i][q]+(p[i+1][q]-p[i][q])*k); };
// 길에서 x 자리에 처음 닿을 때까지의 비율
const reach=(p,x)=>{ const l=q=>q.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-q[i][0],b[1]-q[i][1]),0), i=p.findIndex((q,j)=>j>1&&q[0]<=x), a=p[i-1], b=p[i], k=(x-a[0])/(b[0]-a[0]); return l([...p.slice(0,i),[x,a[1]+(b[1]-a[1])*k]])/l(p); };
const air=p=>({p:p.map(([x,z])=>[x,-6,z]),tone:"sun",arrow:1,over:1});
const loop=(cx,cz,r)=>circleP(24).concat([[.5,0]]).map(([u,v])=>[cx+u*r,cz+v*r]);

/* ═════════ 1. 소리가 나는 자리 ═════════ */
const L1=(()=>{
  const PLACE=[{n:"입술",t:"ㅁ ㅂ ㅃ ㅍ",full:"입술소리",tongue:"rest",lip:"shut",at:[-114,92],d:"두 입술이 맞붙었다 떨어져요. ‘마, 바’를 말하며 입술을 느껴 보세요."},
    {n:"윗잇몸",t:"ㄴ ㄷ ㄸ ㅌ ㄹ ㅅ ㅆ",full:"잇몸소리",tongue:"tip",lip:"open",at:[-86,112],d:"혀끝이 윗니 바로 뒤에 닿거나 아주 가까워져요. 일곱 개로 가장 많아요."},
    {n:"센입천장",t:"ㅈ ㅉ ㅊ",full:"센입천장소리",tongue:"mid",lip:"open",at:[-52,136],d:"혓바닥이 입천장의 단단한 앞쪽에 닿아요."},
    {n:"여린입천장",t:"ㄱ ㄲ ㅋ ㅇ",full:"여린입천장소리",tongue:"back",lip:"open",at:[20,138],d:"혀 뒤쪽이 입천장의 말랑한 뒤쪽에 닿아요. 여기의 ㅇ은 ‘강’의 받침소리예요."},
    {n:"목청",t:"ㅎ",full:"목청소리",tongue:"rest",lip:"open",at:[46,16],d:"입안을 막지 않고, 목청 사이를 지나는 숨소리로 내요."}];
  const HOW=[{n:"터뜨리기",t:"ㅂ",full:"파열음",tongue:"rest",stopAt:-106,hold:1,d:"길을 꽉 막아 숨을 모았다가 한 번에 터뜨려요."},{n:"스치기",t:"ㅅ",full:"마찰음",tongue:"near",d:"좁은 틈으로 숨이 계속 스쳐 나가요. 그래서 길게 끌 수 있어요."},
    {n:"막고 스치기",t:"ㅈ",full:"파찰음",tongue:"mid",after:"near",stopAt:-44,hold:1,d:"막았다가 조금만 열어, 터진 숨이 틈을 스쳐 나가요."},{n:"코로 보내기",t:"ㅁ",full:"비음",tongue:"rest",lip:"shut",nose:1,d:"입은 막고 코로 가는 문을 열어요. 코를 막으면 소리 내기 어려워요."},
    {n:"흘리기",t:"ㄹ",full:"유음",tongue:"tip",d:"혀끝을 댄 채 혀 옆으로 숨을 흘려요. ‘달’의 받침소리예요."}];
  const CH=[[["ㅣ","ㅟ"],["ㅡ","ㅜ"]],[["ㅔ","ㅚ"],["ㅓ","ㅗ"]],[["ㅐ",""],["ㅏ",""]]], ALL=CH.flatMap((r,h)=>r.flatMap((c,b)=>c.map((v,r)=>({v,h,b,r})))).filter(q=>q.v);
  const H=["높게","중간","낮게"], SND=[["ㅁ",1],["ㅏ",1],["ㅅ",0],["ㅍ",0]];
  const how=S=>{ const h=HOW[S.m], shut=h.hold&&S.t<.5; return {h,shut,path:h.nose?NASAL:ORAL}; };
  const card=(id,t,o={})=>({id,x:165,y:-60,z:0,w:92,d:50,h:92,face:t,fs:54,tone:"sun",...o});
  return {id:"places",title:"소리가 나는 자리",sub:"숨이 목에서 입 밖으로 나오는 길을 따라가며 소리가 갈리는 곳을 찾아요.",legend:"머리를 반으로 잘라 옆에서 본 단순한 모형이에요.",
    init:()=>({step:0,pl:0,m:0,t:0,snd:0,hz:200,ph:0,hi:2,bk:1,rd:0,vw:0}),
    enter:S=>{ S.t=0; S.ph=0; }, changed:(S,k)=>{ if(k==="m") S.t=0; },
    acts:{blow:(S,dt)=>{ S.t+=dt*.42; if(S.t>=1){ S.t=0; return false; } }, buzz:(S,dt)=>{ S.ph=(S.ph+dt*(S.hz/200))%1; }},
    goals:[["숨이 소리가 되는 길",0],["닿소리가 나는 다섯 자리",1],["숨을 막고 흘리는 방법",2],["목청이 떨리는 울림소리",3],["홀소리를 가르는 혀와 입술",4]],
    hud:S=>{ const s=S.step, q=CH[S.hi][S.bk][S.rd]; if(s===0) return [["숨의 길","목 → 입 → 밖",1]]; if(s===1) return [["자리",PLACE[S.pl].full,1],["닿소리",PLACE[S.pl].t,0]]; if(s===2) return [["방법",HOW[S.m].full,1],["보기",HOW[S.m].t,0]];
      if(s===3) return [["소리",SND[S.snd][0],0],["목청",SND[S.snd][1]?"떨려요":"안 떨려요",1]]; if(s===4) return [["홀소리",q||"없음",1]]; const a=ALL[S.vw]; return [["홀소리",a.v,1],["혀",`${a.b?"뒤":"앞"} · ${H[a.h]}`,0]]; },
    steps:[
      {n:"숨의 길",k:"개념",h:"말소리는 숨으로 만들어요",
       b:`<p>폐에서 올라온 숨은 목의 <b>목청</b>을 지나 입이나 코로 나가요. 그 길의 모양을 혀와 입술로 바꾸면 소리가 달라져요.</p><p>막거나 좁혀서 내는 소리가 <b>닿소리</b>, 막지 않고 내는 소리가 <b>홀소리</b>예요.</p>`,
       scene:()=>({B:mouth(),W:[air(ORAL)],L:[{id:"a",x:-113,y:-8,z:62,dy:42,text:"입술"},{id:"b",x:-30,y:-8,z:60,dy:0,text:"혀"},{id:"c",x:-40,y:-8,z:152,dy:-34,text:"입천장"},{id:"d",x:72,y:-8,z:14,dy:14,text:"목청",tone:"sun"}]})},
      {n:"닿는 자리",k:"직접 해보기",h:"닿소리는 나는 자리가 달라요",
       b:`<p>표준어의 닿소리는 모두 19개예요. 어디를 막거나 좁히는지에 따라 <b>다섯 무리</b>로 나뉘어요.</p>`,
       c:S=>ctl(picks("자리를 골라 보세요","pl",PLACE.map(p=>p.n),S.pl))+`<p><b>${PLACE[S.pl].t}</b></p><p>${PLACE[S.pl].d}</p>`,
       scene:S=>{ const p=PLACE[S.pl], a=p.at; return {B:[...mouth({tongue:p.tongue,lip:p.lip}),card("card"+S.pl,p.t[0])],W:[{p:loop(a[0],a[1],38).map(([x,z])=>[x,-6,z]),tone:"sun",over:1}],L:[{id:"pl",x:a[0],y:-6,z:a[1],dy:S.pl===4?46:-50,text:p.n,tone:"sun"}]}; }},
      {n:"내는 방법",k:"직접 해보기",h:"막을까, 스칠까, 코로 보낼까",
       b:`<p>같은 자리라도 숨을 내보내는 <b>방법</b>이 다르면 다른 소리예요. 노란 공이 숨이에요.</p>`,
       c:S=>ctl(picks("방법을 골라 보세요","m",HOW.map(p=>p.n),S.m)+`<div style="height:8px"></div>`+playBtn("blow",`‘${HOW[S.m].t}’ 소리 내기`,16))+`<p>${HOW[S.m].d}</p>`,
       scene:S=>{ const {h,shut,path}=how(S), tong=h.hold&&!shut&&h.after||h.tongue, lip=h.lip||(h.t==="ㅂ"&&shut?"shut":"open"), stop=h.hold?reach(path,h.stopAt):1, B=[];
         for(let i=0;i<4;i++){ const a=h.hold?Math.min(stop-.02-i*.05,S.t*2-i*.08)+Math.max(0,S.t-.5)*1.4:S.t*1.45-i*.14; if(a<=0||a>=1) continue; const [x,z]=onPath(path,a); B.push({id:"puff"+i,x:x-7,y:-6,z:z-7,w:14,d:12,h:14,tone:"sun thin",...WHEEL}); }
         return {B:[...mouth({tongue:tong,lip,nose:h.nose}),...B,card("hc"+S.m,h.t)],V:[[-200,0,80],[-200,0,130]],L:[{id:"st",x:h.nose?-150:-175,y:-6,z:h.nose?150:60,dy:h.nose?-30:24,text:h.hold?(shut?"막혔어요":"터져 나와요"):h.nose?"코로 나와요":"계속 나와요",tone:shut?"mute":"sun"}]}; }},
      {n:"울림",k:"직접 해보기",h:"목에 손을 대 보세요",legend:"목청을 위에서 본 모습이에요. 떨림은 아주 느리게 보여 줘요.",
       b:`<p>목청이 떨리면 <b>울림소리</b>예요. 홀소리와 ㄴ, ㄹ, ㅁ, 받침 ㅇ이 그래요. ‘음~’을 길게 낸 다음, ㅡ 없이 ㅅ의 바람 소리만 내 보세요.</p>`,
       c:S=>ctl(picks("무슨 소리를 낼까요?","snd",SND.map(s=>s[0]),S.snd)+`<div style="height:8px"></div>`+range("1초에 떨리는 횟수","hz",S.hz,80,300,10,SND[S.snd][1]?`${I(S.hz)}번`:"–","낮은 소리","높은 소리")+playBtn("buzz","목청 움직이기",16))+`<p>${SND[S.snd][1]?`0.02초 동안 ${(S.hz*.02).toFixed(1).replace(".0","")}번 떨려요. 횟수가 많을수록 높은 소리예요.`:"목청을 벌린 채 숨만 지나가요. 선이 평평하면 떨림이 없는 거예요."}</p>`,
       scene:S=>{ const on=SND[S.snd][1], g=on?14*(1-Math.cos(S.ph*2*Math.PI)):34, half=s=>Array.from({length:17},(_,i)=>{ const a=-Math.PI/2+i/16*Math.PI; return [s*(g/2+Math.cos(a)*(74-g/2)),-70+Math.sin(a)*74]; });
         return {B:[{id:"ring",x:-92,y:-162,z:0,w:184,d:184,h:14,tone:"dark",...CYL},prism("fl",half(-1),{axis:"z",z:14,t:24,tone:"acc"}),prism("fr",half(1),{axis:"z",z:14,t:24,tone:"acc"}),{id:"base",x:-190,y:100,z:0,w:380,d:34,h:6}],
           W:[{p:Array.from({length:121},(_,i)=>[-180+i*3,117,36+(on?22*Math.sin(i/120*S.hz*.02*2*Math.PI):0)]),tone:on?"acc":"mute",over:1}],V:[[0,117,62]],L:[{id:"fo",x:0,y:-70,z:38,dy:-74,text:on?"닫혔다 열렸다":"벌어진 채로",tone:on?"sun":"mute"},{id:"wv",x:60,y:134,z:0,dy:36,text:"0.02초 동안의 떨림"}]}; }},
      {n:"혀와 입술",k:"직접 해보기",h:"홀소리는 혀가 만들어요",
       b:`<p>홀소리는 길을 막지 않아요. <b>혀의 높이와 앞뒤, 입술 모양</b>만으로 달라져요.</p>`,
       c:S=>{ const v=CH[S.hi][S.bk][S.rd]; return ctl(picks("혀의 높이","hi",H,S.hi)+picks("혀의 가장 높은 곳","bk",["앞쪽","뒤쪽"],S.bk)+picks("입술","rd",["펴기","둥글게"],S.rd))+`<p>${v?`이 모양으로 소리 내면 <b>${v}</b> 소리예요. ${S.hi===2?"혀가 낮으면 입이 크게 벌어져요.":""}`:"이 모양에 맞는 홀소리는 오늘날 표준어에 없어요."}</p>`; },
       scene:S=>{ const v=CH[S.hi][S.bk][S.rd], hx=S.bk?8:-52, hz=[126,110,92][S.hi]; return {B:[...mouth({pts5:vowelTongue(S.hi,S.bk),lip:["open","mid","wide"][S.hi],round:S.rd}),card("vc"+(v||"x"),v||"?",v?{}:{tone:"ghost"})],W:[{p:[[hx,-6,hz-44],[hx,-6,hz-8]],tone:"sun",arrow:1,over:1}],L:[{id:"lp",x:-118,y:-8,z:56,dy:44,text:S.rd?"둥근 입술":"편 입술"}]}; }},
      {n:"홀소리 표",k:"직접 해보기",h:"열 개를 한 판에 놓아 봐요",legend:"블록이 높을수록 혀도 높아요. 초록은 입술을 둥글게 하는 소리, 노랑은 지금 고른 소리예요.",
       b:`<p>소리 내는 동안 입 모양이 변하지 않는 홀소리를 <b>단모음</b>이라고 해요. 표준어에는 열 개예요.</p>`,
       c:S=>{ const a=ALL[S.vw]; return ctl(picks("홀소리를 골라 보세요","vw",ALL.map(a=>a.v),S.vw))+`<p><b>${a.v}</b>: 혀의 ${a.b?"뒤쪽":"앞쪽"}을 ${a.h===1?"중간 높이로":H[a.h]} 두고, 입술을 ${a.r?"둥글게 모아요":"둥글게 하지 않아요"}.</p>`; },
       r:`ㅟ와 ㅚ는 입 모양을 바꾸며 내는 이중 모음으로 발음하는 것도 표준으로 인정해요.`,
       scene:S=>({B:ALL.map((a,i)=>({id:"v"+a.v,x:-180+(a.b*2+a.r)*92+(a.b?16:0),y:-130+a.h*92,z:0,w:78,d:78,h:[74,44,16][a.h],top:a.v,ts:38,tone:i===S.vw?"sun":a.r?"acc":"",hit:["vw",i],delay:i*40})),L:[{id:"f",x:-95,y:-130,z:74,dy:-44,text:"혀 앞쪽",tone:"mute"},{id:"k",x:105,y:-130,z:74,dy:-44,text:"혀 뒤쪽",tone:"mute"}]})}
    ]};
})();

/* ═════════ 2. 글자에 담긴 소리 ═════════ */
// 획으로 세운 닿소리. 100칸 네모 안의 획: [이름,왼,아래,오른,위], 같은 이름은 같은 획
const legs=top=>[["L",[[42,top],[50,top],[50,top-14],[22,6],[6,6]]],["R",[[50,top],[58,top],[94,6],[78,6],[50,top-14]]]];
const ringP=(cx,cz,r,q=.64)=>{ const a=Array.from({length:37},(_,i)=>i/36*2*Math.PI); return [...a.map(t=>[cx+Math.cos(t)*r,cz+Math.sin(t)*r]),...a.slice().reverse().map(t=>[cx+Math.cos(t)*r*q,cz+Math.sin(t)*r*q])]; };
const STROKE={"ㄱ":[["a",8,76,92,90],["b",78,6,92,76]],"ㅋ":[["a",8,76,92,90],["b",78,6,92,76],["c",8,40,78,54]],
  "ㄴ":[["a",8,20,22,76],["b",8,6,92,20]],"ㄷ":[["a",8,20,22,76],["b",8,6,92,20],["c",8,76,92,90]],"ㅌ":[["a",8,20,22,76],["b",8,6,92,20],["c",8,76,92,90],["d",22,41,92,55]],
  "ㅁ":[["a",8,6,92,20],["b",8,20,22,76],["c",78,20,92,76],["d",8,76,92,90]],"ㅂ":[["a",8,6,92,20],["b",8,20,22,48],["c",78,20,92,48],["d",8,48,92,62],["e",8,62,22,94],["f",78,62,92,94]],"ㅍ":[["a",4,6,96,20],["b",24,20,38,76],["c",62,20,76,76],["d",4,76,96,90]],
  "ㅅ":legs(92),"ㅈ":[...legs(76),["a",8,76,92,90]],"ㅊ":[...legs(76),["a",8,76,92,90],["b",38,96,62,108]],
  "ㅇ":[["O",ringP(50,48,42)]],"ㆆ":[["O",ringP(50,40,36)],["a",8,80,92,94]],"ㅎ":[["O",ringP(50,40,36)],["a",8,80,92,94],["b",36,100,64,112]]};
function glyph(ch,id,x,{y=0,z=0,k=1,t=16,tone="acc",hot=[]}={}){
  return STROKE[ch].map(s=>{ const p=typeof s[1]==="number"?[[s[1],s[2]],[s[3],s[2]],[s[3],s[4]],[s[1],s[4]]]:s[1]; return prism(id+s[0],p.map(q=>[x+q[0]*k,z+q[1]*k]),{y,t,tone:hot.includes(s[0])?"sun":tone}); });
}
const L2=(()=>{
  const BASIC=[{c:"ㄱ",d:"혀뿌리가 목구멍을 막는 모양",e:"혀 앞은 낮고, 혀뿌리 쪽이 올라가 목구멍을 막아요.",m:{tongue:"back"},w:[[-84,96],[8,96],[8,30]]},{c:"ㄴ",d:"혀가 윗잇몸에 닿는 모양",e:"혀끝이 위로 올라가 윗잇몸에 닿아요.",m:{tongue:"tip"},w:[[-84,104],[-84,58],[14,58]]},{c:"ㅁ",d:"입의 모양",e:"입을 네모로 나타냈어요.",m:{lip:"shut"},w:[[-136,112],[-92,112],[-92,70],[-136,70],[-136,112]]},{c:"ㅅ",d:"이의 모양",e:"이가 단단하고 끊는 힘이 있다고 풀이했어요.",m:{tongue:"near"},w:[[-112,88],[-98,116],[-84,88]]},{c:"ㅇ",d:"목구멍의 모양",e:"목구멍이 깊숙하고 물기가 있다고 풀이했어요.",m:{},w:loop(46,70,38)}];
  const FAM=[["ㄱ","ㅋ"],["ㄴ","ㄷ","ㅌ"],["ㅁ","ㅂ","ㅍ"],["ㅅ","ㅈ","ㅊ"],["ㅇ","ㆆ","ㅎ"]], NAME=["어금닛소리","혓소리","입술소리","잇소리","목구멍소리"], HOT={"ㅋ":["c"],"ㄷ":["c"],"ㅌ":["d"],"ㅂ":["e","f"],"ㅍ":["a","d"],"ㅈ":["a"],"ㅊ":["b"],"ㆆ":["a"],"ㅎ":["b"]};
  const VO=[[["ㅗ","ㅛ"],["ㅜ","ㅠ"]],[["ㅏ","ㅑ"],["ㅓ","ㅕ"]]], OLD=[..."ㄱㅋㆁㄷㅌㄴㅂㅍㅁㅈㅊㅅㆆㅎㅇㄹㅿㆍㅡㅣㅗㅏㅜㅓㅛㅑㅠㅕ"], GONE=[..."ㆁㆆㅿㆍ"];
  const vow=S=>VO[S.bar][S.side][S.dots], left=(S,a,b)=>OLD.slice(a,b).filter(c=>!S.now||!GONE.includes(c)).length;
  return {id:"letters",title:"글자에 담긴 소리",sub:"훈민정음이 입 모양과 하늘·땅·사람에서 나온 과정을 블록으로 세워 봐요.",legend:"글자를 만든 뜻은 『훈민정음』 해례본의 설명을 따랐어요.",
    init:()=>({step:0,b:0,f:1,n:0,bar:1,side:0,dots:0,now:0}), enter:S=>{ S.n=0; }, changed:(S,k)=>{ if(k==="f") S.n=0; },
    acts:{add:S=>{ S.n=S.n>=FAM[S.f].length-1?0:S.n+1; }},
    goals:[["언제 만들고 알렸는지",0],["기본 글자 다섯과 몸의 모양",1],["획을 더하는 규칙",2],["하늘·땅·사람으로 만든 홀소리",3],["사라진 네 글자",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["만든 해","1443년",1],["알린 해","1446년",1]]; if(s===1) return [["글자",BASIC[S.b].c,1],["본뜬 것",BASIC[S.b].d,0]]; if(s===2) return [["무리",NAME[S.f],0],["지금 글자",FAM[S.f][S.n],1]];
      if(s===3) return [["기본 글자","3개",1],["본뜬 것","하늘 · 땅 · 사람",0]]; if(s===4) return [["만든 글자",vow(S),1]]; return [["닿소리",left(S,0,17)+"자",0],["홀소리",left(S,17,28)+"자",0],["모두",left(S,0,28)+"자",1]]; },
    steps:[
      {n:"두 해",k:"개념",h:"1443년에 만들고 1446년에 알렸어요",
       b:`<p>세종이 새 글자를 만든 해는 1443년이에요. 3년 뒤에는 만든 까닭과 쓰는 법을 풀이한 책 <b>『훈민정음』 해례본</b>으로 널리 알렸어요.</p><p>‘훈민정음’은 백성을 가르치는 바른 소리라는 뜻이에요.</p>`,
       r:`해례본에는 음력 9월 초순이라고 적혀 있어요. 그 마지막 날인 10일을 양력으로 바꾼 날이 한글날이에요.`,
       scene:()=>({B:[{id:"st1",x:-230,y:-70,z:0,w:170,d:120,h:26,face:"1443",fs:22},{id:"st2",x:20,y:-70,z:0,w:200,d:120,h:26,face:"1446",fs:22},...glyph("ㄱ","k",-205,{y:-30,z:26}),
           {id:"cov1",x:46,y:-50,z:26,w:148,d:84,h:7,tone:"acc"},{id:"page",x:50,y:-46,z:33,w:140,d:76,h:24},{id:"cov2",x:46,y:-50,z:57,w:148,d:84,h:7,tone:"acc",top:"훈민정음",ts:27}],
         W:[{p:[[-56,-10,4],[14,-10,4]],tone:"solid",arrow:1}],L:[{id:"a",x:-155,y:-22,z:120,dy:-30,text:"글자를 만들다"},{id:"b",x:120,y:-10,z:64,dy:-62,text:"책으로 알리다",tone:"sun"}]})},
      {n:"본뜬 모양",k:"직접 해보기",h:"기본 닿소리 다섯은 몸의 모양이에요",
       b:`<p>소리 낼 때의 <b>혀, 입, 이, 목구멍</b>을 본떠 다섯 글자를 먼저 만들었어요. 노란 선이 글자와 닮은 곳이에요.</p>`,
       c:S=>ctl(picks("글자를 골라 보세요","b",BASIC.map(b=>b.c),S.b))+`<p><b>${BASIC[S.b].c}</b>: ${BASIC[S.b].d}을 본떴어요.</p><p>${BASIC[S.b].e}</p>`,
       scene:S=>{ const b=BASIC[S.b]; return {B:[...mouth({ox:-70,...b.m}),...glyph(b.c,"g"+S.b,112,{y:-20,k:1.3,t:22,tone:"sun"})],W:[{p:b.w.map(([x,z])=>[x-70,-6,z]),tone:"sun",over:1}],V:[[245,0,130]]}; }},
      {n:"획 더하기",k:"직접 해보기",h:"소리가 세지면 획을 더해요",
       b:`<p>비슷한 자리에서 나되 더 센 소리는 <b>획을 더해</b> 나타냈어요. 그래서 소리가 비슷하면 글자도 닮았어요.</p>`,
       c:S=>ctl(picks("어느 무리를 볼까요?","f",FAM.map(f=>f[0]),S.f)+`<div style="height:8px"></div>`+act("add",S.n>=FAM[S.f].length-1?"처음 글자로":"획 더하기"))+`<p>${FAM[S.f].slice(0,S.n+1).join(" → ")}</p><p>${S.n===0?"단추를 눌러 획을 더해 보세요.":S.f===2?"ㅁ 무리는 획이 붙으면서 모양도 조금 바뀌었어요.":S.f===4&&S.n===1?"ㆆ은 지금은 쓰지 않는 글자예요.":"노란 획이 새로 더해진 획이에요."}</p>`,
       r:`ㄹ과 옛 글자 ㅿ, ㆁ은 이 규칙에서 벗어나 모양을 달리한 글자라고 적혀 있어요.`,
       scene:S=>{ const f=FAM[S.f], B=[], W=[]; f.forEach((c,i)=>{ const x=-240+i*172, on=i<=S.n; B.push({id:"pad"+i,x:x-8,y:-40,z:0,w:136,d:76,h:10,tone:on?"":"ghost"}); if(on) B.push(...glyph(c,`f${S.f}_${i}`,x,{y:-12,z:10,k:1.2,t:18,hot:HOT[c]||[]})); if(i&&on) W.push({p:[[x-42,0,4],[x-12,0,4]],tone:"solid",arrow:1}); }); return {B,W,V:[[-240,-12,150],[230,-12,150]]}; }},
      {n:"하늘 땅 사람",k:"개념",h:"홀소리의 기본은 셋이에요",
       b:`<p>홀소리는 <b>하늘·땅·사람</b>을 본떴어요. 둥근 하늘은 점 ㆍ, 평평한 땅은 가로줄 ㅡ, 서 있는 사람은 세로줄 ㅣ예요.</p><p>이 셋을 합쳐 나머지 홀소리를 만들어요.</p>`,
       r:`점 ㆍ의 소리는 오늘날 표준어에서 사라졌고, 글자 속에서는 짧은 획으로 바뀌었어요.`,
       scene:()=>({B:[{id:"dot0",x:-200,y:-12,z:70,w:56,d:24,h:56,tone:"sun",...WHEEL},{id:"bar0",x:-80,y:-30,z:0,w:170,d:60,h:24,tone:"acc"},{id:"man",x:170,y:-12,z:0,w:26,d:26,h:170}],L:[{id:"a",x:-172,y:0,z:70,dy:44,text:"ㆍ 하늘",tone:"sun"},{id:"b",x:5,y:30,z:0,dy:34,text:"ㅡ 땅"},{id:"c",x:183,y:0,z:170,dy:-30,text:"ㅣ 사람"}]})},
      {n:"홀소리 짓기",k:"직접 해보기",h:"점을 어디에 몇 개 놓을까요?",
       b:`<p>줄 하나를 고르고 점을 놓아 보세요. <b>자리와 개수</b>에 따라 여덟 홀소리가 나와요.</p>`,
       c:S=>ctl(picks("줄","bar",["ㅡ 땅","ㅣ 사람"],S.bar)+picks("점의 자리","side",S.bar?["오른쪽","왼쪽"]:["위","아래"],S.side)+picks("점의 수","dots",["하나","둘"],S.dots))+`<p>지금 글자로는 <b>${vow(S)}</b>예요. ${S.side?"왼쪽이나 아래에 놓으면 어두운 느낌":"오른쪽이나 위에 놓으면 밝은 느낌"}의 소리예요.</p>`,
       scene:S=>{ const B=[S.bar?{id:"line1",x:-100,y:-12,z:10,w:26,d:26,h:190,tone:"acc"}:{id:"line0",x:-180,y:-12,z:90,w:190,d:26,h:26,tone:"acc"}], s=44;
         for(let i=0;i<=S.dots;i++){ const o=S.dots?(i?36:-36):0, x=S.bar?(S.side?-100-s-8:-66):-85-s/2+o*1.1, z=S.bar?105-s/2+o:(S.side?90-s-8:124); B.push({id:"dot"+i,x,y:-10,z,w:s,d:22,h:s,tone:"sun",...WHEEL}); }
         const v=vow(S); return {B:[...B,{id:"pad",x:-190,y:-40,z:0,w:210,d:76,h:8},{id:"rv"+v,x:120,y:-30,z:0,w:110,d:54,h:110,face:v,fs:66,tone:"sun"}],W:[{p:[[40,0,4],[110,0,4]],tone:"solid",arrow:1}],V:[[-190,0,210]],L:[{id:"nw",x:175,y:-3,z:110,dy:-48,text:"지금 글자"}]}; }},
      {n:"사라진 글자",k:"직접 해보기",h:"스물여덟에서 스물넷으로",legend:"하얀 블록은 닿소리, 초록 블록은 홀소리, 노란 블록은 나중에 사라진 글자예요.",
       b:`<p>처음에는 닿소리 17자, 홀소리 11자로 모두 <b>28자</b>였어요. 그중 넷은 쓰지 않게 됐어요.</p>`,
       c:S=>ctl(picks("언제의 글자를 볼까요?","now",["처음 만든 때","오늘날"],S.now))+`<p>${S.now?"ㆁ, ㆆ, ㅿ, ㆍ가 빠져서 <b>24자</b>가 남았어요. ‘강’의 받침처럼 ㆁ이 하던 일은 이제 ㅇ이 맡아요.":"노란 블록이 나중에 사라진 네 글자예요."}</p>`,
       r:`ㄲ이나 ㅐ는 이 글자들을 붙여 쓴 것이라 24자에 세지 않아요.`,
       scene:S=>({B:OLD.map((c,i)=>{ const g=GONE.includes(c), off=S.now&&g; return tile("o"+i,-224+(i%7)*64,-120+Math.floor(i/7)*64,c,{h:off?4:20,tone:off?"ghost":g?"sun":i<17?"":"acc",delay:i*18}); })})}
    ]};
})();

/* ═════════ 3. 모아 쓰는 규칙 ═════════ */
const MIX={"ㅘ":"ㅗㅏ","ㅙ":"ㅗㅐ","ㅚ":"ㅗㅣ","ㅝ":"ㅜㅓ","ㅞ":"ㅜㅔ","ㅟ":"ㅜㅣ","ㅢ":"ㅡㅣ"}, FLAT=[..."ㅗㅛㅜㅠㅡ"];
function tray(c,v,t){
  const x=-200, y=-110, g=8, H=t?140:220, B=[{id:"tray",x:x-10,y:y-10,z:0,w:240,d:240,h:8}], r=(id,a,b,w,d,top,tone)=>B.push({id,x:x+a,y:y+b,z:8,w,d,h:22,top,ts:Math.min(w,d)>70?62:44,tone});
  if(MIX[v]){ const [p,q]=MIX[v], dp=t?54:80; r("c",0,0,130,H-dp-g,c,"sun"); r("v1",0,H-dp,130,dp,p,"acc"); r("v2",130+g,0,82,H,q,"acc"); }
  else if(FLAT.includes(v)){ const dp=t?54:90; r("c",0,0,220,H-dp-g,c,"sun"); r("v1",0,H-dp,220,dp,v,"acc"); }
  else { r("c",0,0,124,H,c,"sun"); r("v1",124+g,0,88,H,v,"acc"); }
  if(t) r("t",0,H+g,220,72,t,"");
  return B;
}
const L3=(()=>{
  const VT=["ㅏ","ㅗ","ㅘ"], VD=["세로로 긴 홀소리는 첫소리 <b>오른쪽</b>에 와요.","가로로 긴 홀소리는 첫소리 <b>아래</b>에 와요.","섞인 홀소리는 첫소리를 <b>아래와 오른쪽에서</b> 감싸요."];
  const REP={"ㄱ":"ㄱㄲㅋ","ㄴ":"ㄴ","ㄷ":"ㄷㅅㅆㅈㅊㅌ","ㄹ":"ㄹ","ㅁ":"ㅁ","ㅂ":"ㅂㅍ","ㅇ":"ㅇ"}, RK=Object.keys(REP), WD=[["부엌","부억","ㅋ"],["밖","박","ㄲ"],["옷","옫","ㅅ"],["낮","낟","ㅈ"],["꽃","꼳","ㅊ"],["밭","받","ㅌ"],["앞","압","ㅍ"]];
  const TWO=[["넋","넉","ㄱㅅ",0],["여덟","여덜","ㄹㅂ",0],["값","갑","ㅂㅅ",0],["닭","닥","ㄹㄱ",1],["삶","삼","ㄹㅁ",1]];
  const big=(t,o={})=>({id:"big"+t,x:130,y:-60,z:0,w:120,d:60,h:120,face:t,fs:84,tone:"sun",...o}), J=S=>[CHO[I(S.ci)],JUNG[I(S.vi)],JONG[I(S.ti)]];
  const cnt=S=>[I(S.n1),I(S.n2),I(S.n3)], mul=a=>a[0]*a[1]*a[2], go=[{p:[[52,-20,4],[122,-20,4]],tone:"solid",arrow:1}];
  return {id:"blocks",title:"모아 쓰는 규칙",sub:"낱글자를 네모 하나에 모으고, 만들 수 있는 글자를 모두 세어 봐요.",legend:"글자 조각의 크기는 자리를 보여 주려고 단순하게 그렸어요.",
    init:()=>({step:0,vt:0,jo:1,ci:18,vi:0,ti:4,n1:19,n2:21,n3:1,w:0,x:0}),
    enter:S=>{ S.n1=19; S.n2=21; S.n3=1; }, acts:{},
    goals:[["첫소리·가운뎃소리·끝소리",0],["홀소리에 따라 달라지는 자리",1],["11,172자가 나오는 계산",3],["받침에서 나는 일곱 소리",4],["겹받침 읽기",5]],
    hud:S=>{ const s=S.step; if(s<2) return [["글자",s?join("ㄱ",VT[S.vt],S.jo?"ㄴ":""):"한",1],["소리",s?2+S.jo+"개":"3개",0]]; if(s===2) return [["글자",join(...J(S)),1],["순서",won(I(S.ci)*588+I(S.vi)*28+I(S.ti)+1)+"번째",0]]; if(s===3) return [["만들 수 있는 글자",won(mul(cnt(S)))+"자",1]]; const w=s===4?WD[S.w]:TWO[S.x]; return [["적을 때",w[0],0],["말할 때",`[${w[1]}]`,1]]; },
    steps:[
      {n:"세 자리",k:"개념",h:"소리 셋이 글자 하나가 돼요",
       b:`<p>‘한’은 <b>첫소리</b> ㅎ, <b>가운뎃소리</b> ㅏ, <b>끝소리</b> ㄴ을 모은 글자예요. 끝소리를 적은 글자는 받침이라고 해요.</p><p>낱글자를 네모 하나에 모으니, 글자 하나가 소리 한 마디예요.</p>`,
       scene:()=>({B:[tile("c",-230,-60,"ㅎ",{w:90,d:90,h:22,ts:56,tone:"sun"}),tile("v1",-110,-60,"ㅏ",{w:90,d:90,h:22,ts:56,tone:"acc"}),tile("t",10,-60,"ㄴ",{w:90,d:90,h:22,ts:56}),big("한",{x:160,y:-45})],W:[{p:[[106,-15,4],[152,-15,4]],tone:"solid",arrow:1}],L:[{id:"a",x:-185,y:30,z:0,dy:34,text:"첫소리"},{id:"b",x:-65,y:30,z:0,dy:34,text:"가운뎃소리"},{id:"d",x:55,y:30,z:0,dy:34,text:"끝소리"}]})},
      {n:"자리 잡기",k:"직접 해보기",h:"홀소리 모양이 자리를 정해요",
       b:`<p>홀소리와 받침을 바꿔 보세요. 같은 ㄱ도 자리에 따라 <b>크기와 모양</b>이 달라져요.</p>`,
       c:S=>ctl(picks("가운뎃소리","vt",VT,S.vt)+picks("받침","jo",["없음","ㄴ"],S.jo))+`<p>${VD[S.vt]} ${S.jo?"받침은 맨 아래에 깔려요.":"받침이 없으면 남은 자리를 넓게 써요."}</p>`,
       scene:S=>{ const t=S.jo?"ㄴ":""; return {B:[...tray("ㄱ",VT[S.vt],t),big(join("ㄱ",VT[S.vt],t))],W:go}; }},
      {n:"글자 짓기",k:"직접 해보기",h:"아무 글자나 만들어 보세요",
       b:`<p>첫소리 19개, 가운뎃소리 21개, 끝소리는 ‘없음’까지 28개예요.</p>`,
       c:S=>{ const j=J(S); return ctl(range("첫소리","ci",S.ci,0,18,1,j[0],"ㄱ","ㅎ")+range("가운뎃소리","vi",S.vi,0,20,1,j[1],"ㅏ","ㅣ")+range("끝소리","ti",S.ti,0,27,1,j[2]||"없음","없음","ㅎ"))+`<p>${j.filter(x=>x).join(" + ")} = <b>${join(...j)}</b>. 실제 낱말에 쓰지 않는 글자도 규칙대로 만들 수 있어요.</p>`; },
       scene:S=>({B:[...tray(...J(S)),big(join(...J(S)))],W:go})},
      {n:"모두 세기",k:"직접 해보기",h:"19 × 21 × 28 = 11,172",legend:"높이는 끝소리의 수예요. 끝소리 ‘없음’도 하나로 세요.",
       b:`<p>세 자리를 따로 고르니 <b>곱하면</b> 돼요. 끝소리를 늘리며 부피가 커지는 걸 보세요.</p>`,
       c:S=>{ const a=cnt(S); return ctl(range("첫소리","n1",S.n1,1,19,1,a[0]+"개","1","19")+range("가운뎃소리","n2",S.n2,1,21,1,a[1]+"개","1","21")+range("끝소리(없음 포함)","n3",S.n3,1,28,1,a[2]+"개","1","28"))+`<p>${a.join(" × ")} = <b>${won(mul(a))}</b>자. ${a[2]===1?"받침이 없는 글자만 센 수예요.":mul(a)===11172?"오늘날 낱글자로 만들 수 있는 모든 글자예요.":""}</p>`; },
       scene:S=>{ const [a,b,c]=cnt(S), u=11, v=8, x=-104, y=-115, W=[]; for(let i=1;i<a;i++) W.push({p:[[x+i*u,y,c*v],[x+i*u,y+b*u,c*v]],tone:"mute",over:1}); for(let i=1;i<b;i++) W.push({p:[[x,y+i*u,c*v],[x+a*u,y+i*u,c*v]],tone:"mute",over:1});
         return {B:[{id:"all",x,y,z:0,w:a*u,d:b*u,h:c*v,tone:"acc"}],W,V:[[x,y,28*v],[x+19*u,y+21*u,0],[x,y+21*u,0],[x+19*u,y,0]],L:[{id:"a",x:0,y:116,z:0,dy:34,text:`첫소리 ${a}`,tone:"sun"},{id:"b",x:105,y:0,z:0,dy:34,text:`가운뎃소리 ${b}`}]}; }},
      {n:"일곱 받침",k:"직접 해보기",h:"받침 소리는 일곱 가지뿐이에요",legend:"노란 블록이 실제로 나는 소리예요. 뒤에 이어지는 말이 없을 때예요.",
       b:`<p>받침으로 적는 글자는 많아도, 끝에서 나는 소리는 <b>ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ</b> 일곱이에요.</p>`,
       c:S=>ctl(picks("낱말을 골라 보세요","w",WD.map(w=>w[0]),S.w))+`<p>‘${WD[S.w][0]}’의 받침 ${WD[S.w][2]} 자리에서는 <b>${open3(WD[S.w][1].at(-1)).t}</b> 소리가 나서 <b>[${WD[S.w][1]}]</b>이라고 말해요.</p>`,
       scene:S=>{ const w=WD[S.w], k=open3(w[1].at(-1)).t, x=-224+RK.indexOf(k)*64; return {B:RK.flatMap((r,i)=>[tile("rp"+r,-224+i*64,120,r,{h:26,ts:30,tone:r===k?"sun":""}),...[...REP[r]].map((c,j)=>tile("m"+c,-224+i*64,46-j*62,c,{h:10,tone:c===w[2]?"acc":r===k?"":"ghost",delay:j*30}))]),L:[{id:"s",x:x+26,y:172,z:0,dy:40,text:`${w[0]} [${w[1]}]`,tone:"sun"}]}; }},
      {n:"겹받침",k:"직접 해보기",h:"둘을 적어도 하나만 들려요",legend:"혼자 읽을 때의 소리예요. 긴소리 표시는 뺐어요.",
       b:`<p>받침에 글자가 둘이면 끝에서는 <b>하나만</b> 소리 나요. 앞엣것이 남을 때도, 뒤엣것이 남을 때도 있어요.</p>`,
       c:S=>{ const w=TWO[S.x]; return ctl(picks("낱말을 골라 보세요","x",TWO.map(t=>t[0]),S.x))+`<p>받침 두 글자 ${[...w[2]].join(", ")} 중에 <b>${w[2][w[3]]}</b>만 들려서 <b>[${w[1]}]</b>이에요.</p><p>${w[3]?"ㄺ, ㄻ, ㄿ은 뒤쪽이 남아요.":"ㄳ, ㄵ, ㄼ, ㄽ, ㄾ, ㅄ은 앞쪽이 남아요."}</p>`; },
       r:`‘밟다[밥따]’처럼 정해진 예외도 있어요.`,
       scene:S=>{ const w=TWO[S.x], q=open3(w[0].at(-1)), W=w[1].length*70+40;
         return {B:[{id:"c",x:-190,y:-80,z:0,w:96,d:110,h:20,top:q.c,ts:54},{id:"v1",x:-82,y:-80,z:0,w:96,d:110,h:20,top:q.v,ts:54,tone:"acc"},...[...w[2]].map((c,i)=>({id:`tw${S.x}_${i}`,x:-190+i*108,y:40,z:0,w:96,d:80,h:i===w[3]?34:6,top:c,ts:50,tone:i===w[3]?"sun":"ghost"})),{id:"res"+S.x,x:90,y:-60,z:0,w:W,d:60,h:90,face:w[1],fs:62,tone:"sun"}],W:[{p:[[26,-10,4],[82,-10,4]],tone:"solid",arrow:1}],V:[[270,0,0]],L:[{id:"k",x:-142+w[3]*108,y:120,z:0,dy:36,text:"이 소리만 남아요",tone:"sun"},{id:"r",x:90+W/2,y:-30,z:90,dy:-40,text:"들리는 소리"}]}; }}
    ]};
})();

/* ═════════ 4. 이어지면 바뀌는 소리 (규칙을 실제로 계산) ═════════ */
const REPR=Object.fromEntries([["ㄱ","ㄱㄲㅋㄳㄺ"],["ㄴ","ㄴㄵㄶ"],["ㄷ","ㄷㅅㅆㅈㅊㅌㅎ"],["ㄹ","ㄹㄼㄽㄾㅀ"],["ㅁ","ㅁㄻ"],["ㅂ","ㅂㅍㅄㄿ"],["ㅇ","ㅇ"]].flatMap(([r,a])=>[...a].map(c=>[c,r])));
const PAIR={"ㄳ":"ㄱㅅ","ㄵ":"ㄴㅈ","ㄶ":"ㄴㅎ","ㄺ":"ㄹㄱ","ㄻ":"ㄹㅁ","ㄼ":"ㄹㅂ","ㄽ":"ㄹㅅ","ㄾ":"ㄹㅌ","ㄿ":"ㄹㅍ","ㅀ":"ㄹㅎ","ㅄ":"ㅂㅅ"}, PUFF={"ㄱ":"ㅋ","ㄷ":"ㅌ","ㅂ":"ㅍ","ㅈ":"ㅊ"}, HARD={"ㄱ":"ㄲ","ㄷ":"ㄸ","ㅂ":"ㅃ","ㅅ":"ㅆ","ㅈ":"ㅉ"}, NOSE={"ㄱ":"ㅇ","ㄷ":"ㄴ","ㅂ":"ㅁ"};
// 낱말 → 소리. log에는 쓴 규칙과 그때의 모습이 차례로 남아요. ci, ti는 블록이 옮겨 가는 길을 잇는 이름표예요.
function speak(word){
  const a=[...word].map((ch,i)=>({...open3(ch),ci:"c"+i,ti:"t"+i})), log=[], now=()=>a.map(s=>join(s.c,s.v,s.t)).join(""), note=n=>log.push([n,now()]);
  for(let i=0;i<a.length;i++){ const s=a[i], n=a[i+1], two=PAIR[s.t], last=two?two[1]:s.t, rest=two?two[0]:"", move=c=>{ n.c=c; n.ci=s.ti; s.t=rest; s.ti="u"+i; };
    if(!s.t) continue;
    if(n&&last==="ㅎ"&&PUFF[n.c]){ n.c=PUFF[n.c]; s.t=rest; note("거센소리되기"); continue; }
    if(n&&n.c==="ㅎ"&&PUFF[last]){ move(PUFF[last]); note("거센소리되기"); if(last==="ㄷ"&&n.v==="ㅣ"){ n.c="ㅊ"; note("구개음화"); } continue; }
    if(n&&n.c==="ㅇ"&&s.t!=="ㅇ"){ const y=n.v==="ㅣ"&&{"ㄷ":"ㅈ","ㅌ":"ㅊ"}[last]; move(y||(two&&last==="ㅅ"?"ㅆ":last)); note(y?"구개음화":"연음"); continue; }
    const r=REPR[s.t]; if(r!==s.t){ s.t=r; note("받침의 대표 소리"); }
    if(n&&NOSE[r]&&HARD[n.c]){ n.c=HARD[n.c]; note("된소리되기"); } else if(n&&NOSE[r]&&/[ㄴㅁ]/.test(n.c)){ s.t=NOSE[r]; note("비음화"); }
  }
  return {a,log,out:now()};
}
const L4=(()=>{
  const SET=[["국물"],["옷이","밥을","꽃을","닭을","값이"],["국물","밥물","닫는","앞문"],["같이","굳이","밭이","밭을"],["국밥","책상","옆집","꽃밭"],["축하","입학","좋다","많다"],["읽는","값도","굳히다","꽃다발","옷감"]];
  const word=S=>S.step?SET[S.step][S["w"+S.step]]:"국물";
  function board(w,on){
    const p=speak(w), was=[...w].map((ch,i)=>({...open3(ch),ci:"c"+i,ti:"t"+i})), src=on?p.a:was, n=src.length, sp=n>2?156:184, x0=-(n*sp-sp+116)/2, B=[];
    src.forEach((s,i)=>{ const x=x0+i*sp, o={z:8,w:56,d:56,h:22,ts:34}; B.push({id:"base"+i,x:x-8,y:-128,z:0,w:132,d:136,h:8},tile(s.ci,x,-120,s.c,{...o,tone:s.c!==was[i].c?"sun":""}),tile("v"+i,x+60,-120,s.v,{...o,tone:"acc"}));
      if(s.t) B.push(tile(s.ti,x+30,-56,s.t,{...o,tone:s.t!==was[i].t?"sun":""})); });
    const t=on?`[${p.out}]`:w, W=w.length*58+50; B.push({id:"said",x:-W/2,y:72,z:0,w:W,d:56,h:66,face:t,fs:48,tone:on?"sun":"dark"});
    return {B,L:[{id:"sl",x:-W/2+10,y:128,z:0,dy:52,text:on?"소리 나는 대로":"적는 대로",tone:on?"sun":"mute"}],V:[[x0+(n-1)*sp+130,-128,30]]};
  }
  const rule=(i,n,o)=>({n,k:"직접 해보기",...o,c:S=>{ const w=word(S), r=speak(w); return ctl(picks("낱말","w"+i,SET[i],S["w"+i])+picks("보기","on",["적을 때","말할 때"],S.on))+(S.on?`<p>${w} → <b>[${r.out}]</b></p><p>${o.say[S["w"+i]]}</p>`:`<p>소리 내어 자연스럽게 읽어 본 다음 ‘말할 때’를 눌러 보세요.</p>`); },scene:S=>board(word(S),S.on)});
  return {id:"rules",title:"이어지면 바뀌는 소리",sub:"적힌 낱말에 발음 규칙을 하나씩 적용해 소리 나는 대로 바꿔 봐요.",legend:"표준 발음법의 규칙으로 계산했어요. 긴소리 표시는 뺐어요.",
    init:()=>({step:0,on:0,w1:0,w2:0,w3:0,w4:0,w5:0,w6:0}), enter:S=>{ S.on=S.step===0||S.step===6?1:0; }, acts:{},
    goals:[["글자와 소리가 다른 이유",0],["받침이 넘어가는 연음",1],["닮아 가는 비음화와 구개음화",2],["된소리와 거센소리",4],["규칙을 차례로 쓰기",6]],
    hud:S=>{ const r=speak(word(S)); return [["적을 때",word(S),0],["말할 때",S.on?`[${r.out}]`:"?",1],["규칙 적용",S.on?r.log.length+"번":"–",0]]; },
    steps:[
      {n:"다른 까닭",k:"개념",h:"‘국물’이라 쓰고 [궁물]이라 말해요",
       b:`<p>소리를 이어 내면 이웃한 소리끼리 <b>닮아서 내기 쉬워지곤</b> 해요. 이 변화에는 규칙이 있어요.</p><p>그래도 글로는 ‘국’을 그대로 적어요. 그래야 ‘국밥’과 ‘국물’의 국이 같은 말임을 바로 알 수 있으니까요.</p>`,
       scene:()=>board("국물",1)},
      rule(1,"연음",{h:"빈자리로 받침이 넘어가요",b:`<p>첫소리 자리의 ㅇ은 <b>소리가 없는 빈자리</b>예요. 뒤에 조사나 어미가 붙으면 앞 받침이 그 자리로 넘어가요. 받침 ㅇ은 그대로 남아요.</p>`,r:`‘좋아[조아]’처럼 받침 ㅎ은 사라져요.`,
        say:["ㅅ이 모양 그대로 다음 글자의 첫소리가 됐어요.","ㅂ이 모양 그대로 다음 글자의 첫소리가 됐어요.","혼자 읽을 때의 [꼳]과 달리 ㅊ 소리가 살아나요.","겹받침은 뒤엣것만 넘어가고 앞엣것은 남아요.","겹받침의 ㅅ은 넘어가면서 된소리 ㅆ이 돼요."]}),
      rule(2,"비음화",{h:"콧소리 앞에서 콧소리로",b:`<p>받침소리 ㄱ, ㄷ, ㅂ이 <b>ㄴ, ㅁ 앞</b>에 오면 ㅇ, ㄴ, ㅁ으로 바뀌어요. 막는 자리는 그대로 두고 숨을 코로 보내는 거예요.</p>`,
        say:["ㄱ이 ㅇ으로 바뀌었어요. 둘 다 여린입천장에서 나는 소리예요.","ㅂ이 ㅁ으로 바뀌었어요. 둘 다 입술에서 나는 소리예요.","ㄷ이 ㄴ으로 바뀌었어요. 둘 다 윗잇몸에서 나는 소리예요.","ㅍ은 먼저 ㅂ 소리가 되고, ㅁ 앞에서 다시 ㅁ이 돼요."]}),
      rule(3,"구개음화",{h:"‘이’를 만나면 ㅈ, ㅊ이 돼요",b:`<p>받침 ㄷ, ㅌ 뒤에 <b>‘이’</b>로 시작하는 조사나 덧붙는 말이 오면 ㅈ, ㅊ으로 바뀌어 넘어가요. ㅣ를 낼 때 혀가 입천장에 가까워지기 때문이에요.</p>`,
        say:["ㅌ이 ㅊ으로 바뀌어 넘어갔어요.","ㄷ이 ㅈ으로 바뀌어 넘어갔어요.","ㅌ이 ㅊ이 됐어요. ‘밭을’과 비교해 보세요.","‘을’은 ㅣ가 아니라서 바뀌지 않고 ㅌ 그대로 넘어가요."],r:`‘잔디’, ‘티끌’처럼 원래 한 덩어리인 말에서는 바뀌지 않아요.`}),
      rule(4,"된소리되기",{h:"막힌 뒤에는 된소리가 나요",b:`<p>받침소리 ㄱ, ㄷ, ㅂ 뒤에 오는 <b>ㄱ, ㄷ, ㅂ, ㅅ, ㅈ</b>은 된소리 ㄲ, ㄸ, ㅃ, ㅆ, ㅉ으로 나요.</p>`,
        say:["뒤 글자의 ㅂ이 ㅃ으로 바뀌었어요.","뒤 글자의 ㅅ이 ㅆ으로 바뀌었어요.","받침 ㅍ은 ㅂ 소리가 되고, ㅈ은 ㅉ이 됐어요.","받침 ㅊ은 ㄷ 소리가 되고, ㅂ은 ㅃ이 됐어요."]}),
      rule(5,"거센소리되기",{h:"ㅎ과 합쳐지면 거세져요",b:`<p>ㄱ, ㄷ, ㅈ은 앞에서든 뒤에서든 ㅎ과 만나면 <b>하나로 합쳐져</b> ㅋ, ㅌ, ㅊ이 돼요. 받침 ㅂ도 뒤의 ㅎ과 만나면 ㅍ이 돼요.</p>`,
        say:["받침 ㄱ이 뒤의 ㅎ과 합쳐져 ㅋ이 됐어요.","받침 ㅂ이 뒤의 ㅎ과 합쳐져 ㅍ이 됐어요.","받침 ㅎ이 뒤의 ㄷ과 합쳐져 ㅌ이 됐어요.","받침 ㄶ에서 ㄴ은 남고, ㅎ만 ㄷ과 합쳐졌어요."]}),
      {n:"차례로 쓰기",k:"직접 해보기",h:"규칙을 이어서 써 봐요",
       b:`<p>한 낱말에 규칙이 여럿 걸리기도 해요. <b>순서대로</b> 따라가 보세요.</p>`,
       c:S=>{ const w=word(S), r=speak(w); return ctl(picks("낱말","w6",SET[6],S.w6)+picks("보기","on",["적을 때","말할 때"],S.on))+(S.on?table(["규칙","바뀐 모습"],[["적을 때",w],...r.log.map(([n,t],i)=>[n,i===r.log.length-1?`<b>${t}</b>`:t])]):`<p>먼저 스스로 읽어 본 다음 ‘말할 때’를 눌러 보세요.</p>`); },
       scene:S=>board(word(S),S.on)}
    ]};
})();

/* ═════════ 5. 컴퓨터 속 한글 (유니코드와 자판을 실제로 계산) ═════════ */
const KEYS=["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ","ㅁㄴㅇㄹㅎㅗㅓㅏㅣ","ㅋㅌㅊㅍㅠㅜㅡ"], KX=[0,14,40];
const CAT=Object.fromEntries(Object.entries(MIX).map(([k,v])=>[v,k])), TWIN=Object.fromEntries(Object.entries(PAIR).map(([k,v])=>[v,k]));
// 두벌식 조합기: 누른 낱글자들 → 화면 글자. done은 다 만든 글자, live는 만드는 중인 글자
function compose(keys){
  let out="", c="", v="", t=""; const flush=()=>{ out+=c&&v?join(c,v,t):c||v; c=v=t=""; };
  for(const k of keys){
    if(!JUNG.includes(k)){ if(v&&c&&!t&&JONG.includes(k)) t=k; else if(t&&TWIN[t+k]) t=TWIN[t+k]; else { flush(); c=k; } }
    else if(t){ const p=PAIR[t], go=p?p[1]:t; t=p?p[0]:""; flush(); c=go; v=k; }
    else if(v&&CAT[v+k]) v=CAT[v+k]; else { if(v) flush(); v=k; } }
  const done=out; flush(); return {out,done,live:out.slice(done.length)};
}
const hex=n=>n.toString(16).toUpperCase();
const utf8=s=>[...s].flatMap(ch=>{ const n=ch.codePointAt(0); return n<128?[n]:n<2048?[192|n>>6,128|n&63]:[224|n>>12,128|n>>6&63,128|n&63]; });
const L5=(()=>{
  const PICK=["가","한","글","꽃","힣"], TYPE=[["한글","ㅎㅏㄴㄱㅡㄹ"],["가나","ㄱㅏㄴㅏ"],["닭이","ㄷㅏㄹㄱㅇㅣ"],["과일","ㄱㅗㅏㅇㅣㄹ"]], NF=["한글","소리","꽃밭"];
  const BYTE=[utf8("한글"),[0xC7,0xD1,0xB1,0xDB]], READ=[["한글","�쒓�"],["�ѱ�","한글"]], ENC=["UTF-8","EUC-KR"];
  const parts=ch=>{ const n=ch.charCodeAt(0)-BASE, t=n%28; return [0x1100+Math.floor(n/588),0x1161+Math.floor(n%588/28),...(t?[0x11A7+t]:[])]; };
  const idx=S=>[I(S.a),I(S.b),I(S.e)], code=S=>{ const [a,b,e]=idx(S); return BASE+(a*21+b)*28+e; };
  const typed=S=>S.free||[...TYPE[S.ty][1]].slice(0,S.n).join("");
  return {id:"unicode",title:"컴퓨터 속 한글",sub:"글자가 번호가 되고, 자판을 누르면 글자가 되는 계산을 직접 해봐요.",legend:"유니코드 규칙대로 실제 계산한 값이에요.",
    init:()=>({step:0,at:0,a:18,b:0,e:4,p:1,ty:0,n:0,free:"",sv:0,rd:1,w:0,nf:0,set key(k){ if(this.free.length<12) this.free+=k; }}),
    enter:S=>{ S.n=0; S.free=""; S.nf=S.step===5?1:0; }, changed:(S,k)=>{ if(k==="ty"){ S.n=0; S.free=""; } },
    acts:{next:S=>{ if(S.free){ S.free=""; S.n=0; } S.n=S.n>=TYPE[S.ty][1].length?0:S.n+1; }, clear:S=>{ S.free=""; S.n=0; }},
    goals:[["글자마다 있는 번호",0],["번호를 만드는 식",1],["번호를 다시 쪼개기",2],["자판이 글자를 모으는 법",3],["글자가 깨지는 이유",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["글자",String.fromCharCode(BASE+I(S.at)),1],["번호",won(BASE+I(S.at)),0]]; if(s===1) return [["글자",String.fromCharCode(code(S)),1],["번호",`U+${hex(code(S))}`,0]]; if(s===2) return [["글자",PICK[S.p],0],["쪼갠 조각",Object.values(open3(PICK[S.p])).filter(x=>x).join(" + "),1]];
      if(s===3) return [["누른 글쇠",typed(S).length+"번",0],["화면",compose(typed(S)).out||"–",1]]; if(s===4) return [["저장한 크기",BYTE[S.sv].length+"바이트",0],["읽은 결과",READ[S.sv][S.rd],1]]; return [["보이는 글자",NF[S.w].length+"자",0],["저장된 번호",(S.nf?[...NF[S.w]].flatMap(parts).length:NF[S.w].length)+"개",1]]; },
    steps:[
      {n:"글자 번호",k:"직접 해보기",h:"한글 글자마다 번호가 있어요",
       b:`<p>컴퓨터는 글자를 번호로 기억해요. 세계 공통 번호표가 <b>유니코드</b>예요. 한글 글자는 ‘가’ 44,032번부터 ‘힣’ 55,203번까지 이어져 있어요.</p>`,
       c:S=>{ const n=I(S.at); return ctl(range("가에서 몇 칸 떨어졌나요?","at",S.at,0,11171,1,won(n)+"칸","가","힣"))+`<p>44,032 + ${won(n)} = <b>${won(BASE+n)}</b>번이 ‘${String.fromCharCode(BASE+n)}’예요. 낱말 사전처럼 가나다순이에요.</p>`; },
       r:`프로그래머는 16진수로 U+AC00처럼 적어요. AC00이 44,032예요.`,
       scene:S=>{ const n=I(S.at), B=[]; for(let i=-3;i<=3;i++){ const k=n+i; if(k<0||k>11171) continue; B.push({id:"n"+i,x:-240+(i+3)*69,y:-40,z:0,w:60,d:64,h:i?26:32,top:String.fromCharCode(BASE+k),ts:40,tone:i?"":"sun"}); } return {B,V:[[-240,-40,90],[240,24,0]],L:[{id:"no",x:-3,y:24,z:0,dy:40,text:won(BASE+n)+"번",tone:"sun"}]}; }},
      {n:"번호 만들기",k:"직접 해보기",h:"조각 번호로 글자 번호를 계산해요",legend:"막대 높이는 조각의 번호예요. 번호는 0부터 세요.",
       b:`<p>첫소리 하나마다 21 × 28 = 588자가, 가운뎃소리 하나마다 28자가 들어 있어요.</p>`,
       c:S=>{ const [a,b,e]=idx(S); return ctl(range("첫소리 번호","a",S.a,0,18,1,`${a} (${CHO[a]})`,"0","18")+range("가운뎃소리 번호","b",S.b,0,20,1,`${b} (${JUNG[b]})`,"0","20")+range("끝소리 번호","e",S.e,0,27,1,`${e} (${JONG[e]||"없음"})`,"0","27"))+`<p>44,032 + (${a}×21 + ${b})×28 + ${e}<br>= <b>${won(code(S))}</b>번</p>`; },
       scene:S=>{ const v=idx(S), t=[CHO[v[0]],JUNG[v[1]],JONG[v[2]]||"없음"], B=v.map((n,i)=>({id:"br"+i,x:-230+i*112,y:-40,z:0,w:78,d:70,h:14+n*6,top:t[i],ts:i===2&&!v[2]?26:40,tone:["sun","acc",""][i],grow:1})); return {B:[...B,{id:"rz",x:130,y:-40,z:0,w:110,d:70,h:110,face:String.fromCharCode(code(S)),fs:78,tone:"dark"}],W:[{p:[[84,-5,4],[122,-5,4]],tone:"solid",arrow:1}],V:[[-230,-40,170]],L:B.map((b,i)=>({id:"q"+i,x:b.x+39,y:30,z:0,dy:34,text:["첫","가운데","끝"][i]+" "+v[i]}))}; }},
      {n:"다시 쪼개기",k:"직접 해보기",h:"나누면 조각이 다시 나와요",legend:"번호는 0부터 세요. 초록 칸을 지나 노란 칸이 이 글자의 번호예요.",
       b:`<p>거꾸로 하면 돼요. 44,032를 빼고 <b>588로 나눈 몫</b>이 첫소리예요. 나머지를 28로 나누면 가운뎃소리와 끝소리가 나와요.</p>`,
       c:S=>{ const n=PICK[S.p].charCodeAt(0)-BASE, o=open3(PICK[S.p]), r=n%588; return ctl(picks("글자","p",PICK,S.p))+table(["계산","몫","나머지"],[[`${won(n)} ÷ 588`,`<b>${Math.floor(n/588)}</b> ${o.c}`,r],[`${r} ÷ 28`,`<b>${Math.floor(r/28)}</b> ${o.v}`,`<b>${r%28}</b> ${o.t||"없음"}`]])+`<p>‘은’과 ‘는’을 골라 붙이는 프로그램도 이 나머지로 받침을 찾아요.</p>`; },
       scene:S=>{ const ch=PICK[S.p], n=ch.charCodeAt(0)-BASE, r=n%588, q=Math.floor(n/588), m=Math.floor(r/28), t=r%28, o=open3(ch), cells=(id,k,max,y,tone,top)=>Array.from({length:max},(_,i)=>({id:id+i,x:-230+i*(460/max),y,z:0,w:460/max-4,d:46,h:i===k?40:i<k?18:5,tone:i===k?"sun":i<k?tone:"ghost",...(i===k?{}:{})}));
         return {B:[{id:"one",x:40,y:-210,z:0,w:66,d:56,h:70,face:ch,fs:50,tone:"dark"},...cells("p",q,19,-40,"acc"),...cells("m",m,21,60,"acc"),...cells("t",t,28,160,"acc")],L:[{id:"z0",x:106,y:-182,z:35,dy:46,text:`가에서 ${won(n)}칸`},{id:"z1",x:-230+(q+.5)*460/19,y:-17,z:40,dy:-32,text:`첫소리 ${q}번 ${o.c}`,tone:"sun"},{id:"z2",x:-230+(m+.5)*460/21,y:83,z:40,dy:-32,text:`가운뎃소리 ${m}번 ${o.v}`,tone:"sun"},{id:"z3",x:-230+(t+.5)*460/28,y:183,z:40,dy:-32,text:`끝소리 ${t}번 ${o.t||"없음"}`,tone:"sun"}]}; }},
      {n:"두벌식 자판",k:"직접 해보기",h:"누르는 순서대로 글자가 자라요",legend:"그림의 글쇠를 직접 눌러도 돼요.",
       b:`<p>두벌식은 왼쪽에 닿소리, 오른쪽에 홀소리가 있어요. ‘간’에서 <b>홀소리가 또 오면</b> 받침이 다음 글자로 옮겨 가요.</p>`,
       c:S=>{ const t=typed(S), r=compose(t); return ctl(picks("칠 낱말","ty",TYPE.map(t=>t[0]),S.ty)+`<div style="height:8px"></div>`+act("next",!S.free&&S.n>=TYPE[S.ty][1].length?"처음부터 다시":"다음 글쇠 누르기")+act("clear","지우기",1))+`<p>누른 글쇠: ${t?[...t].join(" "):"아직 없어요"}</p><p>화면: <b>${r.out||"–"}</b>${r.live?` (‘${r.live}’는 아직 만드는 중)`:""}</p>`; },
       scene:S=>{ const t=typed(S), last=t.at(-1), r=compose(t), o=[...r.out], s=Math.min(70,440/Math.max(1,o.length)), B=KEYS.flatMap((row,i)=>[...row].map((k,j)=>({id:"k"+k,x:-236+KX[i]+j*48,y:20+i*50,z:0,w:42,d:42,h:k===last?6:16,top:k,ts:25,tone:k===last?"sun":JUNG.includes(k)?"acc":"",hit:["key",k]})));
         o.forEach((c,i)=>B.push({id:"sc"+i,x:-o.length*s/2+i*s,y:-130,z:0,w:s-6,d:44,h:64,face:c,fs:Math.min(46,s-14),tone:i>=r.done.length?"sun":"dark"})); return {B,V:[[-70,-130,64],[0,-130,64]],L:o.length?[]:[{id:"emp",x:0,y:-110,z:20,dy:0,text:"글쇠를 눌러 보세요",tone:"mute"}]}; }},
      {n:"깨진 글자",k:"직접 해보기",h:"다른 표로 읽으면 깨져요",
       b:`<p>번호를 파일에 적는 방법도 여러 가지예요. <b>저장한 방법과 읽는 방법</b>이 다르면 엉뚱한 글자가 나와요.</p>`,
       c:S=>ctl(picks("저장한 방법","sv",ENC,S.sv)+picks("읽는 방법","rd",ENC,S.rd))+`<p>${BYTE[S.sv].map(hex).join(" ")} → <b>${READ[S.sv][S.rd]}</b></p><p>${S.sv===S.rd?"같은 방법으로 읽으니 제대로 보여요.":"파일은 그대로인데 읽는 표가 달라서 깨져 보여요. 읽는 방법을 맞추면 돌아와요."}</p>`,
       legend:"깨진 모습은 프로그램마다 조금씩 달라요.",
       r:`�는 ‘읽을 수 없는 값’이라는 표시예요. UTF-8에서는 모은 글자로 저장한 한글 한 자가 3바이트예요.`,
       scene:S=>{ const b=BYTE[S.sv], t=READ[S.sv][S.rd], ok=S.sv===S.rd, sp=66, x0=-b.length*sp/2, o=[...t], g=S.sv?2:3; return {B:[...["한","글"].map((c,i)=>({id:"in"+i,x:x0+i*g*sp+(g*sp-66)/2,y:-150,z:0,w:60,d:50,h:60,face:c,fs:44,tone:"dark"})),...b.map((n,i)=>({id:`by${S.sv}_${i}`,x:x0+i*sp,y:-20,z:0,w:60,d:54,h:18,top:hex(n),ts:26,tone:"acc",delay:i*40})),...o.map((c,i)=>({id:`ot${S.sv}${S.rd}_${i}`,x:-o.length*36+i*72,y:120,z:0,w:64,d:50,h:60,face:c,fs:44,tone:ok?"sun":"bad",delay:200+i*60}))],
           W:[{p:[[0,-94,2],[0,-28,2]],tone:"solid",arrow:1},{p:[[0,40,2],[0,114,2]],tone:ok?"sun":"bad",arrow:1}],L:[{id:"s1",x:x0+b.length*sp+10,y:10,z:10,dy:30,text:b.length+"바이트",tone:"mute"}]}; }},
      {n:"풀린 글자",k:"직접 해보기",h:"똑같이 보여도 저장이 달라요",
       b:`<p>한글은 <b>모은 글자 하나</b>로도, <b>조각을 이어서</b>도 저장할 수 있어요. 눈에는 같아 보여도 컴퓨터에게는 다른 글이에요.</p>`,
       c:S=>ctl(picks("낱말","w",NF,S.w)+picks("저장 방식","nf",["모은 글자","조각으로"],S.nf))+`<p>${S.nf?"조각을 모아 보여 주지 못하는 프로그램에서는 ‘ㅎㅏㄴㄱㅡㄹ’처럼 풀려 보여요.":"대부분의 글은 이렇게 저장돼요."}</p>`,
       r:`맥에서 만든 파일 이름이 윈도우에서 풀려 보일 때가 있는 까닭이에요. 모은 방식을 NFC, 조각 방식을 NFD라고 불러요.`,
       scene:S=>{ const w=[...NF[S.w]], it=S.nf?w.flatMap((c,i)=>parts(c).map((n,j)=>[n,[CHO[n-0x1100],JUNG[n-0x1161],JONG[n-0x11A7]][j],i,j])):w.map((c,i)=>[c.charCodeAt(0),c,i,0]), sp=S.nf?78:130, bw=S.nf?70:110, x0=-it.length*sp/2;
         return {B:it.flatMap(([n,t,i,j],k)=>[{id:`p${S.w}_${i}_${j}`,x:x0+k*sp,y:-60,z:0,w:bw,d:64,h:S.nf?40:80,top:t,ts:S.nf?40:56,tone:["sun","acc",""][S.nf?j:0]},{id:`u${S.w}_${S.nf}_${k}`,x:x0+k*sp,y:50,z:0,w:bw,d:50,h:8,top:hex(n),ts:22,tone:"dark",delay:100+k*40}]),L:[{id:"cd",x:-30,y:100,z:0,dy:66,text:"저장된 번호 (16진수)",tone:"mute"}]}; }}
    ]};
})();

startApp("hangul",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
