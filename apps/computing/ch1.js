"use strict";
/* ═════════ 1장 손과 막대로 셈하기 ═════════
   새 부품 셋: 주판(computing1Abacus), 네이피어 막대(computing1Rod), 계산자(computing1Rule) */

// 주판 한 틀. v: 줄마다 숫자(왼쪽이 큰 자리), up: 윗알 수, lo: 아랫알 수, sel: 고른 줄(번호)
ART.computing1Abacus=(w,d,h,o)=>{
  const v=o.v||[0], n=v.length, up=o.up||1, lo=o.lo||4, mx=10, mt=10, mb=24, cw=(w-2*mx)/n, H=h-mb-mt, bh=Math.min(24,(H-8)/(up+lo+1.8)), gap=bh*.9, bw=Math.min(cw*.84,46), bz=mb+lo*bh+gap, zt=h-mt;
  const WOOD=["#c9a06b","#a97d4a","#855d33"];
  let s=cube(0,0,0,w,d,h,WOOD)+onF(mx*.6,mb*.7,w-mx*1.2,zt-mb*.7,d,"#2a2119",'class="k"')+onF(mx*.6,bz,w-mx*1.2,8,d,"#d9b983",'class="k"');
  const bead=(cx,z,on)=>{ const zc=z+bh/2, a=bw/2, b=bw*.28, t=bh/2-.6, pts6=[[cx-a,d,zc],[cx-b,d,zc+t],[cx+b,d,zc+t],[cx+a,d,zc],[cx+b,d,zc-t],[cx-b,d,zc-t]];
    return pg(pts6,on?"var(--sun)":"#7d5f45",'class="k"')+pg([[cx-a*.8,d,zc+.5],[cx-b,d,zc+t-1],[cx+b,d,zc+t-1],[cx+a*.8,d,zc+.5]],on?"var(--sun-l)":"#9a7a5a",NOL); };
  for(let i=0;i<n;i++){ const cx=mx+(i+.5)*cw, dg=Math.max(0,Math.min(9,v[i]|0)), ua=dg>=5?1:0, la=dg%5;
    if(o.sel===i) s+=onF(cx-cw/2+2,mb*.7+1,cw-4,zt-mb*.7-2,d,"rgba(255,255,255,.14)",NOL);
    s+=line([[cx,d,mb*.7+2],[cx,d,zt-2]],"#e8d8a8",2.4)+word(String(dg),"F",cx,d,mb*.36,14,"#2a2119");
    for(let j=0;j<up;j++) s+=bead(cx,j<ua?bz+8+j*bh:zt-(up-j)*bh,j<ua);
    for(let k=0;k<lo;k++) s+=bead(cx,k<la?bz-(k+1)*bh:mb+(lo-1-k)*bh,k<la); }
  return s; };
SIZE.computing1Abacus=[340,30,170];

// 네이피어 막대. dg: 머리 숫자, hl·h2: 강조할 줄(1~9), ix: 1이면 줄 번호만 적은 막대
ART.computing1Rod=(w,d,h,o)=>{
  const ch=h/10, dg=o.dg??0, BONE=["#fbf3dd","#e8d9ae","#c9b585"], ink="#2a2119";
  let s=cube(0,0,0,w,d,h,BONE);
  const cell=(z,fill)=>onF(1,z+1,w-2,ch-2,d,fill,'class="k"');
  s+=cell(h-ch,o.ix?"#d9c98f":"#eadfb9")+(o.ix?"":word(String(dg),"F",w/2,d,h-ch/2,ch*.64,ink));
  for(let r=1;r<=9;r++){ const z=h-(r+1)*ch, fill=r===o.hl?"#f8d493":r===o.h2?"#c3c6f7":"#fffaf0", p=dg*r, t=Math.floor(p/10), u=p%10;
    s+=cell(z,fill);
    if(o.ix) s+=word(String(r),"F",w/2,d,z+ch/2,ch*.6,ink);
    else s+=line([[w-3,d,z+ch-2],[3,d,z+2]],"#8a7a55",1.1)+word(String(t),"F",w*.3,d,z+ch*.7,ch*.42,t?ink:"#b3a57f")+word(String(u),"F",w*.7,d,z+ch*.3,ch*.42,ink); }
  return s; };
SIZE.computing1Rod=[54,14,230];

// 계산자. sl: 슬라이드가 오른쪽으로 민 길이(눈금 전체 길이에 대한 비율), cu: 커서 위치(0~1, 없으면 안 그려요)
ART.computing1Rule=(w,d,h,o)=>{
  const L=w-40, m=20, so=(o.sl||0)*L, zs=h*.46, hs=h*.42, X=v=>Math.log10(v)*L, Y2=d+3, ink="#2a2119";
  const SL=["#fff7dc","#e9dcae","#cdbd8a"], ST=["#f1e6c2","#d8c993","#bcab78"], GL=["rgba(200,235,255,.4)","rgba(160,205,235,.32)","rgba(130,180,215,.32)"];
  const ticks=(x0,Y,dir)=>{ let t=""; const add=(v,len)=>{ const x=x0+m+X(v); t+=line([[x,Y,zs],[x,Y,zs+dir*len]],ink,1.1); };
    for(let i=10;i<20;i++) add(i/10,i===15?11:7); for(let i=20;i<40;i+=2) add(i/10,7); for(let i=40;i<100;i+=5) add(i/10,7);
    for(let k=1;k<=10;k++){ add(k,14); t+=word(String(k),"F",x0+m+X(k),Y,zs+dir*24,12,ink); } return t; };
  let s=cube(0,0,0,w,d,h,ST)+ticks(0,d,-1)+word("D","F",10,d,zs*.22,13,ink);
  s+=cube(so,0,zs,w,Y2,hs,SL)+ticks(so,Y2,1)+word("C","F",so+10,Y2,zs+hs-9,13,ink);
  if(o.cu!==undefined){ const xc=m+o.cu*L; s+=cube(xc-12,-2,2,24,d+8,h-4,GL)+line([[xc,d+8,3],[xc,d+8,h-3]],"#d33a2c",1.8); }
  return s; };
SIZE.computing1Rule=[380,34,110];

const FINGERCNT=(()=>{
  const FV=[1,2,4,8,16], CORD=["A","B","C","D","E"], KIPU=[243,17,305,120,51], BIG=[7,35,120,482,999];
  const dsum=n=>String(n).split("").reduce((a,c)=>a+ +c,0), digs=n=>String(n).split("").map(Number);
  // 손 하나: 손바닥과 손가락 다섯 개. up[i]가 참이면 펴요.
  const hand=(id,cx,cy,up,o={})=>{ const gap=o.gap||38, hs=[58,70,76,70,56], B=[part("bar",id,cx,cy,{w:gap*5+12,d:70,h:20,m:"card"})];
    up.forEach((u,i)=>B.push({id:id+"f"+i,x:cx+(i-2)*gap-12,y:cy-30,z:20,w:24,d:24,h:u?(o.tall||hs[i]):14,...CYL,tone:u?"sun":"",face:o.vals?String(o.vals[i]):"",fs:u?(o.vals&&o.vals[i]>9?10:20):(o.vals&&o.vals[i]>9?9:11),hit:o.hit?.(i)})); return B; };
  const seg=(k)=>({f:Math.floor((k-1)/3),j:(k-1)%3});
  return {id:"finger-count",title:"손가락과 매듭으로 세기",sub:"손가락 열 개에서 시작한 셈이 마디와 매듭, 뼈의 금으로 이어졌어요.",legend:EX,key:"십진법 손가락 마디 매듭 키푸 이샹고 뼈 자릿값 기록",
    init:()=>({step:0,n:3,k:5,m:0,kn:37,kp:0,bn:12,big:3,keep:0}), enter:S=>{ S.m=0; },
    acts:{tog:(S,t)=>{ S.m^=1<<+t; }, clr:S=>{ S.m=0; }},
    goals:[["손가락으로 세는 십진법",0],["마디로 12까지, 한 손으로 31까지",2],["매듭 끈과 잉카 키푸",4],["뼈에 새긴 금",5],["큰 수가 되면 필요한 것",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["센 수",S.n+"개",1],["남은 손가락",10-S.n+"개",0]]; if(s===1) return [["짚은 마디",S.k+"개",1],["12를 나누는 수","2·3·4·6",0]]; if(s===2) return [["손가락이 나타내는 수",S.m+"",1],["만들 수 있는 수","0~31",0]];
      if(s===3){ const n=S.kn; return [["양",n+"마리",1],["매듭",Math.floor(n/10)+n%10+"개",0]]; } if(s===4){ const n=KIPU[S.kp]; return [["끈 "+CORD[S.kp],n+"",1],["매듭 수",dsum(n)+"개",0]]; }
      if(s===5) return [["새긴 금",S.bn+"개",1],["다섯 개 묶음",Math.floor(S.bn/5)+"개",0]]; if(s===6){ const n=BIG[S.big]; return [["하나씩 새기면",n+"개",0],["자리별 매듭",dsum(n)+"개",1]]; } return [["오래 남는 정도",["짧아요","보통","오래","오래"][S.keep],1]]; },
    steps:[
      {n:"열 손가락",k:"직접 해보기",h:"열 개를 다 쓰면 한 묶음이에요",
       b:`<p>손가락을 하나씩 펴며 세어 보세요. 손가락은 열 개라서, 열 개를 다 쓰면 <b>한 묶음</b>이 돼요.</p><p>이렇게 열마다 묶어 세는 <b>십진법</b>이 손가락에서 왔다는 설이 널리 알려져 있어요.</p>`,
       c:S=>ctl(range("펴는 손가락","n",S.n,0,10,1,S.n+"개","0개","10개"))+`<p>${S.n<10?`손가락 ${S.n}개를 폈어요. 열 개째가 되면 한 묶음이 만들어져요.`:`열 개를 모두 썼어요. 이제 ‘열’ 하나를 기억하고 다시 처음부터 세요.`}</p>`,
       r:`십진법이 손가락 때문이라는 설이 가장 흔해요. 12나 20을 한 묶음으로 센 문화도 있었어요.`,
       scene:S=>{ const L=hand("L",-125,0,seq(5,i=>S.n>i)), R=hand("R",125,0,seq(5,i=>S.n>5+i)); return {B:[...L,...R],L:[{id:"cnt",x:0,y:-50,z:60,dy:-20,text:S.n<10?S.n+"개":"10 = 한 묶음",tone:"sun"},under(L[0],"왼손"),under(R[0],"오른손")]}; }},
      {n:"마디 열둘",k:"직접 해보기",h:"엄지로 마디를 짚으며 세어요",
       b:`<p>엄지로 같은 손 네 손가락의 마디를 하나씩 짚어요. 한 손가락에 마디가 세 개라서 4 × 3 = <b>12</b>까지 셀 수 있어요.</p>`,
       c:S=>ctl(range("짚은 마디","k",S.k,0,12,1,S.k+"번째","0","12"))+`<p>${S.k?`${S.k}번째 마디예요. ${S.k===12?"네 손가락의 마디를 모두 짚었어요. 한 손으로 12까지 센 거예요.":"엄지를 옆으로 옮기며 계속 세어 보세요."}`:"엄지가 아직 마디를 짚지 않았어요."}</p>`,
       r:`12는 2, 3, 4, 6으로 똑 떨어져요. 달걀 한 판이나 1다스(12개) 같은 묶음이 여기서 왔다는 설도 있어요.`,
       scene:S=>{ const B=[part("bar","palm",0,95,{w:230,d:70,h:16,m:"card"})]; for(let i=0;i<12;i++){ const {f,j}=seg(i+1); B.push({id:"sg"+i,x:(f-1.5)*52-17,y:40-j*46-17,z:0,w:34,d:34,h:16,tone:i+1===S.k?"sun":i+1<S.k?"acc":"",top:String(i+1),ts:17}); }
         if(S.k){ const {f,j}=seg(S.k); B.push({id:"thumb",x:(f-1.5)*52-33,y:40-j*46-7,z:0,w:14,d:14,h:26,...CYL,tone:"dark"}); } return {B,L:[{id:"eq",x:0,y:175,z:0,dy:0,text:"네 손가락 × 세 마디 = 12",tone:"mute"}],V:[[0,190,0]]}; }},
      {n:"한 손 31",k:"직접 해보기",h:"접고 펴서 수를 만들어요",
       b:`<p>손가락마다 값을 줘요. 엄지 1, 검지 2, 중지 4, 약지 8, 새끼 16이에요. <b>펴진 손가락의 값을 더하면</b> 한 손으로 31까지 나타내요.</p>`,
       c:S=>{ const on=FV.filter((_,i)=>S.m>>i&1); return ctl(`<div class="lb">펴거나 접을 손가락</div><div class="picks">${FV.map((v,i)=>`<button type="button" data-run="tog" data-text="${i}" aria-pressed="${!!(S.m>>i&1)}">${v}</button>`).join("")}</div>`+GAP+act("clr","모두 접기",1))+`<p>${on.length?`${on.join(" + ")} = <b>${S.m}</b>.${S.m===31?" 다섯 개를 다 폈어요. 한 손으로 0부터 31까지, 모두 32가지예요.":""}`:"손가락을 모두 접으면 0이에요."}</p>`; },
       r:`손가락은 폈다 접었다 두 가지 상태라서 값이 2배씩 커져요. 컴퓨터의 이진수와 같은 생각이에요.`,
       scene:S=>{ const up=FV.map((_,i)=>!!(S.m>>i&1)), B=hand("H",0,0,up,{gap:56,vals:FV,tall:90,hit:i=>["m",S.m^(1<<i)]}); return {B,L:[{id:"sum",x:0,y:-50,z:100,dy:-24,text:"펴진 값의 합 "+S.m,tone:"sun"}],V:[[0,70,0]]}; }},
      {n:"매듭 끈",k:"직접 해보기",h:"매듭으로 센 수를 남겨요",
       b:`<p>양이 많아지면 손가락으로는 모자라요. 끈에 <b>매듭</b>을 지으면 센 수를 남길 수 있어요. 열 개가 되면 묶음 매듭 하나로 바꿔요.</p>`,
       c:S=>{ const t=Math.floor(S.kn/10), u=S.kn%10; return ctl(range("양의 수","kn",S.kn,0,99,1,S.kn+"마리","0","99"))+`<p>${S.kn?`${S.kn}마리는 열 묶음 ${t}개와 낱개 ${u}개예요. 매듭은 <b>${t+u}개</b>면 돼요. 하나씩 지으면 ${S.kn}개가 필요해요.`:"아직 매듭이 없는 끈이에요."}</p>`; },
       r:`자리마다 따로 묶는 약속이 있으면 큰 수도 짧은 끈에 담을 수 있어요. 이것이 자릿값의 시작이에요.`,
       scene:S=>{ const t=Math.floor(S.kn/10), u=S.kn%10, B=[part("bar","cord",0,0,{w:540,d:9,h:9,m:"card"})]; seq(t,i=>B.push({id:"kt"+i,x:-250+i*26,y:-10,z:9,w:20,d:20,h:18,...CYL,tone:"sun"})); seq(u,i=>B.push({id:"ku"+i,x:30+i*26,y:-10,z:9,w:20,d:20,h:18,...CYL,tone:"acc"}));
         return {B,L:[{id:"gt",x:-130,y:40,z:0,dy:12,text:`열 묶음 ${t}개`,tone:"sun"},{id:"gu",x:150,y:40,z:0,dy:12,text:`낱개 ${u}개`,tone:"mute"}],V:[[-280,0,0],[280,0,0]]}; }},
      {n:"키푸 읽기",k:"직접 해보기",h:"잉카 사람들의 매듭 끈이에요",
       b:`<p>잉카의 <b>키푸</b>는 매듭 끈이에요. 끈 아래쪽부터 일, 십, 백의 자리 매듭 무리가 있고, 매듭이 없는 자리는 0이에요.</p>`,
       c:S=>{ const [h,t,u]=digs(String(KIPU[S.kp]).padStart(3,"0")), z=[h,t,u].includes(0)&&KIPU[S.kp]>9; return ctl(picks("끈 고르기","kp",CORD.map(c=>"끈 "+c),S.kp))+`<p>백 ${h}개, 십 ${t}개, 일 ${u}개 매듭이에요. 읽으면 <b>${KIPU[S.kp]}</b>.${z?" 매듭이 없는 자리는 0이에요.":""}</p>`; },
       r:`키푸에 숫자 말고 이야기까지 담겼다는 설이 있어요. 하지만 아직 다 풀리지 않았어요.`,
       scene:S=>{ const B=[part("bar","main",0,-135,{w:440,d:9,h:9,m:"steel"})], L=[]; KIPU.forEach((n,k)=>{ const x=(k-2)*100, on=k===S.kp; B.push({...part("bar","pd"+k,x,25,{w:7,d:320,h:7,m:on?"sun":"card"}),hit:["kp",k]});
           digs(String(n).padStart(3,"0")).forEach((g,p)=>{ const cy=-50+p*85; if(!g) B.push({id:`z${k}${p}`,x:x-7,y:cy-7,z:7,w:14,d:14,h:8,...CYL,tone:"ghost"}); else seq(g,i=>B.push({id:`n${k}${p}${i}`,x:x-7,y:cy-25+i*13,z:7,w:14,d:14,h:12,...CYL,tone:on?"sun":"dark",hit:["kp",k]})); }); });
         L.push({id:"rd",x:(S.kp-2)*100,y:185,z:0,dy:26,text:"끈 "+CORD[S.kp]+" = "+KIPU[S.kp],tone:"sun"}); return {B,L,V:[[0,230,0]]}; }},
      {n:"뼈의 금",k:"직접 해보기",h:"금을 다섯 개씩 묶어 새겨요",
       b:`<p>아프리카에서 나온 <b>이샹고 뼈</b>에는 금이 줄줄이 새겨져 있어요. 셈의 기록이라는 설이 있고, 달력이라는 설도 있어요.</p>`,
       c:S=>ctl(range("새긴 금","bn",S.bn,0,25,1,S.bn+"개","0","25"))+`<p>${S.bn?`금 ${S.bn}개는 다섯 개씩 ${Math.floor(S.bn/5)}묶음에 낱개 ${S.bn%5}개예요. 묶으면 하나씩 세지 않아도 한눈에 보여요.`:"뼈에 금을 새겨 보세요."}</p>`,
       r:`이샹고 뼈는 약 2만 년 전의 것으로 알려져요. 금의 뜻은 지금도 학자들이 따져 보고 있어요.`,
       scene:S=>{ const B=[part("bar","bone",0,0,{w:380,d:46,h:34,m:"card"})], L=[]; seq(S.bn,i=>{ const g=Math.floor(i/5), x=-175+g*72+(i%5)*12; B.push({id:"nt"+i,x,y:-17,z:34,w:5,d:34,h:3,tone:"dark",grow:1}); }); seq(Math.floor(S.bn/5),g=>L.push({id:"g"+g,x:-175+g*72+24,y:30,z:34,dy:30,text:String((g+1)*5),tone:"mute"})); return {B,L,V:[[-195,0,0],[195,0,0]]}; }},
      {n:"큰 수",k:"직접 해보기",h:"수가 크면 하나씩은 힘들어요",
       b:`<p>수가 커지면 금을 하나씩 새기기가 힘들어요. 자리마다 묶어 센 매듭은 <b>각 자리 숫자의 합</b>만큼만 있으면 돼요.</p>`,
       c:S=>{ const n=BIG[S.big]; return ctl(picks("셀 수","big",BIG.map(v=>String(v)),S.big))+`<p>${n}을 하나씩 새기면 ${n}개예요. 자리별 매듭이면 ${digs(n).join(" + ")} = <b>${dsum(n)}개</b>예요.</p>`; },
       r:`대신 자리마다 따로 묶는 약속을 알아야 읽을 수 있어요. 다음 레슨에서 이 약속을 막대로 만나요.`,
       scene:S=>{ const n=BIG[S.big], a=part("bar","t1",-110,0,{w:90,d:80,h:Math.max(6,n/999*200),m:"sun",grow:1}), b=part("bar","t2",110,0,{w:90,d:80,h:Math.max(6,dsum(n)/999*200),m:"acc",grow:1}); return {B:[a,b],L:[above(a,`하나씩 ${n}개`,{tone:"sun"}),above(b,`자리별 ${dsum(n)}개`)],V:[[0,0,230]]}; }},
      {n:"남기는 마음",k:"개념",h:"사라지지 않게 남기고 싶었어요",
       b:`<p>손가락은 세고 나면 사라져요. 끈, 뼈, 글에 남기면 내일도 볼 수 있고 남에게 보여 줄 수도 있어요. 기록하려는 마음이 셈을 키웠어요.</p>`,
       c:S=>ctl(picks("살펴볼 것","keep",["손가락","매듭 끈","뼈의 금","글과 숫자"],S.keep))+`<p>${["세는 동안만 남아요. 센 값은 사람이 기억해야 해요.","들고 다닐 수 있고, 같은 약속을 아는 사람이 읽을 수 있어요.","오래 남지만 한 번 새기면 고치기 어려워요.","많은 수를 짧게 적고 멀리 보낼 수 있어요. 다음엔 막대로 수를 놓아요."][S.keep]}</p>`,
       scene:S=>{ const X=[-240,-80,80,240], B=[], on=i=>S.keep===i?"sun":"";
         B.push(part("bar","i0",X[0],0,{w:90,d:60,h:14,m:S.keep===0?"sun":"card"}),...seq(5,i=>({id:"i0f"+i,x:X[0]-40+i*16,y:-14,z:14,w:12,d:12,h:i%2?40:30,...CYL,tone:on(0)})));
         B.push(part("bar","i1",X[1],0,{w:110,d:9,h:9,m:S.keep===1?"sun":"card"}),...seq(4,i=>({id:"i1k"+i,x:X[1]-34+i*24,y:-6,z:9,w:16,d:16,h:14,...CYL,tone:S.keep===1?"sun":"dark"})));
         B.push(part("bar","i2",X[2],0,{w:120,d:36,h:26,m:S.keep===2?"sun":"card"}),...seq(6,i=>({id:"i2n"+i,x:X[2]-46+i*16,y:-12,z:26,w:5,d:24,h:3,tone:"dark"})));
         B.push(part("doc","i3",X[3],0,{w:70,d:26,h:84,m:S.keep===3?"sun":"white"}));
         const W=[0,1,2].map(i=>({p:[[X[i]+60,0,2],[X[i+1]-62,0,2]],tone:"sun",arrow:1}));
         return {B,W,L:["손가락","매듭 끈","뼈의 금","글과 숫자"].map((t,i)=>({id:"nm"+i,x:X[i],y:0,z:0,dy:i%2?-86:46,text:t,tone:S.keep===i?"sun":"mute"})),V:[[0,60,0]]}; }}
    ]};
})();

const STICKNUM=(()=>{
  const PL=["일","십","백","천"], NUMS=[1234,3333,4070,9001], ZER=[35,305,350,3005], ADD=[[47,38],[256,178],[999,7]], SUB=[[82,37],[500,123],[1000,1]];
  const ROMAN=[{r:"XIV",v:14,o:[16,14,6],c:1},{r:"XLIX",v:49,o:[69,49,41],c:1},{r:"CDXLIV",v:444,o:[644,444,466],c:1},{r:"MCMXCIV",v:1994,o:[2094,1994,1894],c:1}], RV={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
  const digs=n=>String(n).split("").map(Number), little=(n,len)=>digs(n).reverse().concat(Array(len).fill(0)).slice(0,len), cnt=g=>g<=5?g:g-4;
  const xi=(i,n)=>((n-1)/2-i)*120;
  // 산가지 한 칸: 세로형이면 막대가 y 방향, 가로형이면 x 방향. 6~9는 5를 나타내는 가로(또는 세로) 막대 하나가 더 놓여요.
  const sticks=(id,cx,cy,g,vert)=>{ const k=g<=5?g:g-5, five=g>5, B=[], st=five?-22:-28;
    seq(k,i=>{ const off=(i-(k-1)/2)*14; B.push(vert?{id:id+i,x:cx+off-4.5,y:cy+st,z:0,w:9,d:56,h:8}:{id:id+i,x:cx+st,y:cy+off-4.5,z:0,w:56,d:9,h:8}); });
    if(five) B.push(vert?{id:id+"f",x:cx-28,y:cy-37,z:0,w:56,d:9,h:8,tone:"acc"}:{id:id+"f",x:cx-37,y:cy-28,z:0,w:9,d:56,h:8,tone:"acc"}); return B; };
  // 한 줄: ds는 왼쪽(큰 자리)부터의 숫자들, 맨 오른쪽 칸은 세로형이고 왼쪽으로 갈수록 가로, 세로가 번갈아요.
  const cells=(pre,ds,cy,o={})=>{ const n=ds.length, B=[]; ds.forEach((g,idx)=>{ const i=n-1-idx, cx=xi(i,n), on=o.hi===i, off=o.off?.(i);
      B.push(part("pad",pre+"p"+i,cx,cy,{w:104,d:104,h:6,m:off?"off":on?"sun":o.zero&&!g?"sun":"pad"})); if(!off) B.push(...sticks(pre+"s"+i,cx,cy,g,i%2===0).map(b=>({...b,z:6,tone:b.tone||(on?"sun":"")}))); }); return B; };
  const nameL=(pre,n,cy,text)=>({id:"nl"+pre,x:xi(n-1,n)-80,y:cy,z:0,dy:0,text,tone:"mute"});
  // 더하기, 빼기의 단계별 계산
  const run=(a,b,sub)=>{ const n=digs(sub?a:a+b).length, A=little(a,n), Bd=little(b,n); let c=0; const out=[]; for(let i=0;i<n;i++){ let r, s, c2; if(sub){ s=A[i]-c-Bd[i]; c2=s<0?1:0; r=s<0?s+10:s; } else { s=A[i]+Bd[i]+c; c2=s>=10?1:0; r=s%10; } out.push({i,a:A[i],b:Bd[i],cin:c,s,r,cout:c2}); c=c2; } return {n,A,Bd,out}; };
  const calc=(S,list,pk,ck,sub)=>{ const [a,b]=list[S[pk]], {n,A,Bd,out}=run(a,b,sub), done=S[ck], R=out.slice(0,done).map(o=>o.r), cur=done?out[done-1]:null, hi=done&&done<=n?done-1:-1;
    const rowA=cells("a",A.slice().reverse(),-150,{hi}), rowB=cells("b",Bd.slice().reverse(),0,{hi}), rowR=cells("r",out.map((o,i)=>i<done?o.r:0).reverse(),150,{hi,off:i=>i>=done});
    const L=[nameL("a",n,-150,String(a)),nameL("b",n,0,(sub?"− ":"+ ")+b),nameL("r",n,150,done?`지금 ${Number(R.slice().reverse().join(""))}`:"합")];
    if(cur&&cur.cout&&cur.i+1<n) L.push({id:"cy",x:xi(cur.i+1,n),y:150,z:0,dy:72,text:(sub?"빌림 ":"올림 ")+1,tone:"sun"});
    return {B:[...rowA,...rowB,...rowR],L,V:[[0,230,0]]}; };
  const calcText=(S,list,pk,ck,sub)=>{ const [a,b]=list[S[pk]], {n,out}=run(a,b,sub), d=S[ck], o=d?out[d-1]:null;
    if(!o) return `${a} ${sub?"−":"+"} ${b}를 해 볼게요. ‘다음 자리’를 누르면 일의 자리부터 한 칸씩 계산해요.`;
    const fin=d===n?` 모두 끝났어요. 답은 <b>${sub?a-b:a+b}</b>예요.`:"";
    if(sub) return `${PL[o.i]}의 자리: ${o.a}${o.cin?" − 1(빌려 줬어요)":""} − ${o.b} ${o.s<0?`는 모자라요. 위 자리에서 10을 빌려 와서 <b>${o.r}</b>.`:`= <b>${o.r}</b>.`}${fin}`;
    return `${PL[o.i]}의 자리: ${o.a} + ${o.b}${o.cin?" + 올림 1":""} = ${o.s}. ${o.s>=10?`한 자리에는 9까지만 놓아요. <b>${o.r}</b>만 두고 올림 1을 보내요.`:`그대로 <b>${o.r}</b>을 놓아요.`}${fin}`; };
  return {id:"sangpyo",title:"산가지와 수 나타내기",sub:"막대를 놓는 모양과 자리로 큰 수도 나타내요. 빈칸이 0이에요.",legend:EX,key:"산가지 산대 막대 숫자 자릿값 빈칸 0 로마 숫자 인도 숫자",
    init:()=>({step:0,g:7,n:358,z:1,ap:0,ac:0,sp:0,sc:0,nn:1,pl:0,rq:0,ra:-1,st:0}), enter:S=>{ S.ac=S.sc=0; S.ra=-1; },
    changed:(S,k)=>{ if(k==="ap") S.ac=0; if(k==="sp") S.sc=0; if(k==="rq") S.ra=-1; },
    acts:{nextA:S=>{ S.ac=Math.min(run(...ADD[S.ap]).n,S.ac+1); }, backA:S=>{ S.ac=0; }, nextS:S=>{ S.sc=Math.min(run(...SUB[S.sp],1).n,S.sc+1); }, backS:S=>{ S.sc=0; }},
    goals:[["막대로 수 놓기",0],["자리마다 세로와 가로",1],["빈칸이 0",2],["더하고 빼기",4],["자릿값의 힘",5],["로마 숫자와 견주기",6],["인도 숫자가 퍼진 길",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["막대",(S.g?cnt(S.g):0)+"개",1],["나타내는 수",S.g+"",0]]; if(s===1){ const d=digs(S.n); return [["수",S.n+"",0],["막대 모두",d.reduce((a,g)=>a+(g?cnt(g):0),0)+"개",1]]; } if(s===2){ const n=ZER[S.z]; return [["빈칸(0)",digs(n).filter(g=>!g).length+"곳",1],["자리",digs(n).length+"칸",0]]; }
      if(s===3||s===4){ const sub=s===4, L=sub?SUB:ADD, [a,b]=L[S[sub?"sp":"ap"]], ck=sub?S.sc:S.ac, o=run(a,b,sub).out.slice(0,ck); return [["지금까지",o.length?Number(o.map(x=>x.r).reverse().join(""))+"":"–",1],[sub?"빌림":"올림",o.length?o.at(-1).cout+"":"0",0]]; }
      if(s===5){ const n=NUMS[S.nn], d=digs(n), g=d[d.length-1-S.pl]; return [["고른 숫자",g+"",0],["이 자리의 값",num(g*10**S.pl),1]]; }
      if(s===6){ const q=ROMAN[S.rq]; return [["로마 글자",q.r.length+"개",0],["산가지 칸",digs(q.v).length+"칸",S.ra===q.c?1:0]]; } return [["길의 정거장",["인도","아랍 세계","유럽"][S.st],1]]; },
    steps:[
      {n:"막대 놓기",k:"직접 해보기",h:"막대 몇 개로 0부터 9를 놓을까요?",
       b:`<p>산가지는 <b>막대</b>로 수를 놓는 셈 도구예요. 1~5는 막대를 그만큼 놓고, 6~9는 5를 뜻하는 <b>가로 막대 하나</b>를 더해요.</p>`,
       c:S=>ctl(range("놓을 수","g",S.g,0,9,1,S.g+"","0","9"))+`<p>${S.g===0?"0은 막대를 하나도 놓지 않아요.":S.g<=5?`${S.g}은 막대 ${S.g}개예요.`:`${S.g}은 5를 뜻하는 가로 막대 1개와 세로 막대 ${S.g-5}개, 모두 ${cnt(S.g)}개예요.`}</p>`,
       r:`막대를 아껴 쓰려고 5를 가로 막대 하나로 줄였어요. 한 칸에 막대가 5개를 넘지 않아요.`,
       scene:S=>({B:[part("pad","p",0,0,{w:120,d:120,h:6}),...sticks("s",0,0,S.g,true).map(b=>({...b,z:6}))],L:[{id:"nm",x:0,y:0,z:0,dy:80,text:S.g+" = 막대 "+(S.g?cnt(S.g):0)+"개",tone:"sun"}]}) },
      {n:"세로 가로",k:"직접 해보기",h:"자리마다 막대 방향이 번갈아요",
       b:`<p>일의 자리는 세로, 십의 자리는 가로, 백의 자리는 다시 세로로 놓아요. 방향이 <b>번갈아</b> 바뀌니 이웃한 자리와 섞이지 않아요.</p>`,
       c:S=>{ const d=digs(String(S.n).padStart(3,"0")); return ctl(range("놓을 수","n",S.n,0,999,1,S.n+"","0","999"))+`<p>${S.n}은 백 ${d[0]}, 십 ${d[1]}, 일 ${d[2]}예요. 백과 일은 세로, 십은 가로로 놓았어요.</p>`; },
       scene:S=>{ const d=digs(String(S.n).padStart(3,"0")), B=cells("n",d,0,{}); return {B,L:["백 · 세로","십 · 가로","일 · 세로"].map((t,k)=>({id:"pl"+k,x:xi(2-k,3),y:0,z:0,dy:78,text:t,tone:"mute"})),V:[[0,70,0]]}; }},
      {n:"빈칸이 0",k:"직접 해보기",h:"비워 둔 칸이 0이에요",
       b:`<p>산가지에는 0을 놓는 막대가 없어요. 대신 그 자리를 <b>비워 둬요</b>. 빈칸이 있어야 35와 305가 달라져요.</p>`,
       c:S=>{ const n=ZER[S.z], z=digs(n).filter(g=>!g).length; return ctl(picks("수 고르기","z",ZER.map(String),S.z))+`<p>${n}${z?`에는 비워 둔 칸이 ${z}곳 있어요. 이 칸이 0이에요.`:"에는 빈칸이 없어요."} ${n===35?"305와 견주어 보세요.":""}</p>`; },
       r:`칸 선이 없으면 빈칸이 얼마나 넓은지 헷갈려요. 그래서 나중에 0을 나타내는 동그라미 기호가 생겼다고 해요.`,
       scene:S=>{ const d=digs(ZER[S.z]); return {B:cells("z",d,0,{zero:true}),L:d.map((g,idx)=>g?null:{id:"zl"+idx,x:xi(d.length-1-idx,d.length),y:0,z:6,dy:-10,text:"빈칸 = 0",tone:"sun"}).filter(Boolean),V:[[0,70,0]]}; }},
      {n:"더하기",k:"직접 해보기",h:"자리마다 더하고 넘치면 올려요",
       b:`<p>일의 자리부터 막대를 더해요. 한 자리에 9를 넘으면 10을 다음 자리 막대 하나로 바꾸는 <b>올림</b>을 해요.</p>`,
       c:S=>ctl(picks("문제","ap",ADD.map(([a,b])=>`${a} + ${b}`),S.ap)+GAP+act("nextA","다음 자리")+act("backA","처음부터",1))+`<p>${calcText(S,ADD,"ap","ac",0)}</p>`,
       r:`산가지 계산도 자리마다 더하고 올리는 순서가 오늘날 종이 위 계산과 같아요.`,
       scene:S=>calc(S,ADD,"ap","ac",0)},
      {n:"빼기",k:"직접 해보기",h:"모자라면 윗자리에서 빌려 와요",
       b:`<p>뺄 수가 모자라면 윗자리 막대 하나를 풀어서 10으로 <b>빌려 와요</b>. 윗자리가 0이면 더 위에서 차례로 빌려요.</p>`,
       c:S=>ctl(picks("문제","sp",SUB.map(([a,b])=>`${a} − ${b}`),S.sp)+GAP+act("nextS","다음 자리")+act("backS","처음부터",1))+`<p>${calcText(S,SUB,"sp","sc",1)}</p>`,
       scene:S=>calc(S,SUB,"sp","sc",1)},
      {n:"자릿값",k:"직접 해보기",h:"같은 숫자도 자리에 따라 값이 달라요",
       b:`<p>같은 3이어도 일의 자리에서는 3, 십의 자리에서는 30, 백의 자리에서는 300이에요. 이것이 <b>자릿값</b>의 힘이에요.</p>`,
       c:S=>{ const n=NUMS[S.nn], d=digs(n), g=d[d.length-1-S.pl]; return ctl(picks("수 고르기","nn",NUMS.map(String),S.nn)+GAP+picks("자리 고르기","pl",PL,S.pl))+`<p>${g} × ${num(10**S.pl)} = <b>${num(g*10**S.pl)}</b>. 모두 더하면 ${d.map((x,i)=>num(x*10**(d.length-1-i))).filter(t=>t!=="0").join(" + ")} = ${num(n)}.</p>`; },
       scene:S=>{ const n=NUMS[S.nn], d=digs(n), B=cells("v",d,0,{hi:S.pl}); return {B,L:d.map((g,idx)=>{ const i=d.length-1-idx; return {id:"val"+i,x:xi(i,d.length),y:0,z:6,dy:-52,text:num(g*10**i),tone:i===S.pl?"sun":"mute"}; }).concat(d.map((g,idx)=>{ const i=d.length-1-idx; return {id:"pn"+i,x:xi(i,d.length),y:0,z:0,dy:78,text:PL[i]+"의 자리",tone:"mute"}; })),V:[[0,70,0]]}; }},
      {n:"로마 숫자",k:"직접 해보기",h:"로마 숫자를 읽어 봐요",
       b:`<p>로마 숫자는 I(1), V(5), X(10), L(50), C(100), D(500), M(1000)을 더하고 빼서 읽어요. 작은 글자가 큰 글자 앞에 오면 <b>빼요</b>(IV는 4).</p>`,
       c:S=>{ const q=ROMAN[S.rq]; return ctl(picks("문제","rq",ROMAN.map((x,i)=>`${i+1}번`),S.rq)+GAP+picks(q.r+"은 얼마일까요?","ra",q.o.map(String),S.ra))+`<p>${S.ra<0?"보기를 눌러 답해 보세요.":S.ra===q.c?`맞아요. ${q.r} = <b>${q.v}</b>예요. 산가지로는 ${digs(q.v).length}칸이면 돼요.`:"아쉬워요. 큰 글자 앞의 작은 글자는 빼고, 뒤에 오면 더해요."}</p>`; },
       r:`로마 숫자에는 자리 칸이 없어서 글자 계산이 어려웠어요. 그래서 돌을 놓는 판 같은 도구를 썼다고 해요.`,
       scene:S=>{ const q=ROMAN[S.rq], r=q.r.split(""), n=r.length, B=r.map((ch,i)=>({id:"rm"+i,x:(i-n/2)*58+4,y:-130,z:0,w:48,d:48,h:34,face:ch,fs:26,tone:RV[ch]<(RV[r[i+1]]||0)?"bad":"acc"})); if(S.ra===q.c) B.push(...cells("rq",digs(q.v),60,{})); return {B,L:[{id:"rl",x:0,y:-130,z:34,dy:-40,text:`글자 ${n}개`,tone:"mute"},...(S.ra===q.c?[{id:"rs",x:0,y:60,z:0,dy:82,text:`산가지 ${digs(q.v).length}칸`,tone:"sun"}]:[])],V:[[0,160,0]]}; }},
      {n:"인도 숫자",k:"개념",h:"자릿값과 0이 먼 길을 갔어요",
       b:`<p>0을 쓰는 자릿값 숫자는 인도에서 자리 잡았다고 알려져요. 아랍 세계를 거쳐 유럽으로 퍼졌고, 오늘 우리가 쓰는 숫자가 되었어요.</p>`,
       c:S=>ctl(picks("정거장","st",["인도","아랍 세계","유럽"],S.st))+`<p>${["6~7세기쯤에는 0을 쓰는 자릿값 숫자가 자리 잡았다고 알려져요.","9세기쯤 알콰리즈미 같은 학자가 이 숫자로 계산하는 법을 책으로 정리했어요. ‘알고리즘’이란 말이 그의 이름에서 왔다고 해요.","1202년 이탈리아의 피보나치가 책으로 유럽에 알렸어요. 장사와 계산에 쓰이며 퍼졌어요."][S.st]}</p>`,
       r:`산가지는 우리나라에서도 오랫동안 쓰이다가, 서양식 숫자와 종이 계산이 퍼지며 점차 쓰이지 않게 됐어요.`,
       scene:S=>{ const X=[-230,0,230], T=X.map((x,i)=>({...part("tower","t"+i,x,0,{m:S.st===i?"sun":"white",icon:i===1?"star":i===0?"hash":"globe"}),hit:["st",i]})); return {B:T,L:[...["인도","아랍 세계","유럽"].map((t,i)=>above(T[i],t,{tone:S.st===i?"sun":"mute"})),...["6~7세기쯤","9세기쯤","1202년"].map((t,i)=>under(T[i],t))],W:[0,1].map(i=>({...link(T[i],T[i+1]),flow:go2(1.8,"sun",2)}))}; }}
    ]};
})();

const ABACUS=(()=>{
  const PLC=["만","천","백","십","일"], TG=[47,305,1290,9876], ADD=[[37,46],[68,57],[999,7]], SUB=[[82,37],[500,123],[1000,1]], MUL=[[23,14],[48,6],[125,12]];
  const BASK=[["김밥과 라면",[3500,4500]],["과일 세 가지",[12000,8500,6500]],["학용품",[2300,1800,900,4200]]];
  const R6=rng(7), NS=seq(12,()=>100+Math.floor(R6()*900));
  const digs=n=>String(n).split("").map(Number), little=(n,len)=>digs(n).reverse().concat(Array(len).fill(0)).slice(0,len), val=a=>a.reduce((x,g)=>x*10+g,0);
  const ab=(v,o={})=>part("computing1Abacus","ab",0,0,{w:v.length*56+24,v,...o});
  // 알이 움직인 횟수: 윗알이 바뀌면 1, 아랫알은 달라진 개수만큼
  const cost=(a,b)=>a.reduce((s,g,i)=>s+((g>=5)!==(b[i]>=5)?1:0)+Math.abs(g%5-b[i]%5),0);
  // 더하기: 더하는 수의 자리마다 알을 움직이고 넘치면 올려요
  const addRun=(a,b,cols)=>{ const cur=little(a,cols), bd=little(b,cols), n=digs(b).length, out=[]; for(let i=0;i<n;i++){ const before=cur[i]; let car=0; cur[i]+=bd[i]; let j=i; while(cur[j]>=10){ cur[j]-=10; cur[j+1]++; j++; car++; } out.push({i,b:bd[i],before,car,st:cur.slice()}); } return out; };
  const subRun=(a,b,cols)=>{ const cur=little(a,cols), bd=little(b,cols), n=digs(b).length, out=[]; for(let i=0;i<n;i++){ const before=cur[i]; let far=0; if(cur[i]<bd[i]){ let j=i+1; while(cur[j]===0){ cur[j]=9; j++; } cur[j]--; cur[i]+=10; far=j-i; } cur[i]-=bd[i]; out.push({i,b:bd[i],before,far,st:cur.slice()}); } return out; };
  const mulRun=(a,b)=>{ let t=0; return digs(b).reverse().map((g,k)=>{ const p=a*g*10**k; t+=p; return {k,g,p,t}; }); };
  const sel=(i,cols)=>cols-1-i;
  const ctrlBtns=`<div class="lb">알 움직이기</div><div class="picks">${[["five","윗알 5"],["up","아랫알 +1"],["down","아랫알 −1"],["clr","지우기"]].map(([a,t])=>`<button type="button" data-act="${a}">${t}</button>`).join("")}</div>`;
  return {id:"abacus",title:"주판으로 계산하기",sub:"알을 튕겨 수를 놓고, 더하고 빼고 곱해요.",legend:EX,key:"주판 주산 윗알 아랫알 올림 내림 곱셈 부분곱 소로반",
    init:()=>({step:0,g:7,v2:[0,0,0,0,0],sl:4,tg:0,ap:0,ac:0,sp:0,sc:0,mp:0,mc:0,rn:6,kd:7,bk:0}), enter:S=>{ S.ac=S.sc=S.mc=0; },
    changed:(S,k)=>{ if(k==="ap") S.ac=0; if(k==="sp") S.sc=0; if(k==="mp") S.mc=0; },
    acts:{five:S=>{ const d=S.v2[S.sl]; S.v2[S.sl]=d>=5?d-5:d+5; }, up:S=>{ const d=S.v2[S.sl]; if(d%5<4) S.v2[S.sl]=d+1; }, down:S=>{ const d=S.v2[S.sl]; if(d%5>0) S.v2[S.sl]=d-1; }, clr:S=>{ S.v2=[0,0,0,0,0]; },
      nextA:S=>{ S.ac=Math.min(digs(ADD[S.ap][1]).length,S.ac+1); }, backA:S=>{ S.ac=0; }, nextS:S=>{ S.sc=Math.min(digs(SUB[S.sp][1]).length,S.sc+1); }, backS:S=>{ S.sc=0; }, nextM:S=>{ S.mc=Math.min(digs(MUL[S.mp][1]).length,S.mc+1); }, backM:S=>{ S.mc=0; }},
    goals:[["윗알 하나, 아랫알 넷",0],["알 튕겨 수 놓기",1],["더하기와 올림",2],["빼기와 내림",3],["곱셈 순서",4],["손놀림과 달인 이야기",5],["한국의 주산과 상업",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["윗알",S.g>=5?"1개 (5)":"0개",0],["아랫알",S.g%5+"개",1]]; if(s===1) return [["놓인 수",num(val(S.v2)),1],["목표",num(TG[S.tg]),0]];
      if(s===2){ const [a,b]=ADD[S.ap], o=addRun(a,b,4), st=S.ac?o[S.ac-1].st.slice().reverse():little(a,4).reverse(); return [["놓인 수",num(val(st)),1],["올림",o.slice(0,S.ac).reduce((x,y)=>x+y.car,0)+"번",0]]; }
      if(s===3){ const [a,b]=SUB[S.sp], o=subRun(a,b,4), st=S.sc?o[S.sc-1].st.slice().reverse():little(a,4).reverse(); return [["놓인 수",num(val(st)),1],["빌림",o.slice(0,S.sc).reduce((x,y)=>x+(y.far?1:0),0)+"번",0]]; }
      if(s===4){ const [a,b]=MUL[S.mp], o=mulRun(a,b); return [["지금까지",num(S.mc?o[S.mc-1].t:0),1],["정답",num(a*b),0]]; }
      if(s===5){ let t=0,m=0; NS.slice(0,S.rn).forEach(n=>{ m+=cost(little(t,5),little(t+n,5)); t+=n; }); return [["더한 수",S.rn+"개",0],["알 움직임",m+"번",1]]; }
      if(s===6) return [["한 줄 최댓값","9 / 15",1],["놓은 수",S.kd+"",0]]; return [["합계",num(BASK[S.bk][1].reduce((a,b)=>a+b))+"원",1]]; },
    steps:[
      {n:"윗알 아랫알",k:"직접 해보기",h:"한 줄에 알이 다섯 개예요",
       b:`<p>주판의 한 줄에는 <b>윗알 1개(5)</b>와 <b>아랫알 4개(1씩)</b>가 있어요. 알을 가운데 막대 쪽으로 붙이면 그 값이 세어져요.</p>`,
       c:S=>ctl(range("놓을 수","g",S.g,0,9,1,S.g+"","0","9"))+`<p>${S.g===0?"0은 알을 모두 바깥으로 밀어 둬요.":S.g===5?"5는 윗알 1개를 막대 쪽으로 붙여요.":S.g>5?`${S.g}은 윗알 1개(5)와 아랫알 ${S.g-5}개예요.`:`${S.g}은 아랫알 ${S.g}개를 붙여요.`}</p>`,
       r:`한 줄에는 0부터 9까지 놓을 수 있어요. 10부터는 왼쪽 줄에 알 하나를 올려요. 그게 올림이에요.`,
       scene:S=>{ const a=part("computing1Abacus","ab",0,0,{w:130,h:200,v:[S.g]}); return {B:[a],L:[above(a,"윗알 하나 = 5",{tone:"sun"}),under(a,"아랫알 넷 = 1씩")],V:[[0,0,250]]}; }},
      {n:"수 놓기",k:"직접 해보기",h:"줄마다 알을 움직여 수를 놓아요",
       b:`<p>줄을 고른 뒤 알을 올리고 내려서 목표 수를 놓아 보세요. 오른쪽 줄이 일의 자리예요.</p>`,
       c:S=>{ const v=val(S.v2); return ctl(picks("목표","tg",TG.map(num),S.tg)+GAP+picks("줄 고르기","sl",PLC,S.sl)+GAP+ctrlBtns)+`<p>놓인 수 <b>${num(v)}</b>. ${v===TG[S.tg]?"목표와 같아요! ✓":`목표는 ${num(TG[S.tg])}이에요.`}</p>`; },
       scene:S=>{ const a=ab(S.v2,{sel:S.sl}); return {B:[a],L:[{id:"now",x:0,y:0,z:0,dy:-46,text:num(val(S.v2)),tone:val(S.v2)===TG[S.tg]?"ok":"sun"},under(a,"목표 "+num(TG[S.tg]))],V:[[0,0,230]]}; }},
      {n:"더하기",k:"직접 해보기",h:"넘치면 왼쪽 줄로 올려요",
       b:`<p>더하는 수의 일의 자리부터 알을 움직여요. 한 줄이 10이 되면 알을 모두 내리고 왼쪽 줄에 알 하나를 올려요. 이게 <b>올림</b>이에요.</p>`,
       c:S=>{ const [a,b]=ADD[S.ap], o=addRun(a,b,4), t=S.ac?o[S.ac-1]:null; return ctl(picks("문제","ap",ADD.map(([x,y])=>`${x} + ${y}`),S.ap)+GAP+act("nextA","다음 자리")+act("backA","처음부터",1))+`<p>${t?`${PLC[4-t.i]}의 자리에 ${t.b}를 더해요. ${t.before} + ${t.b} = ${t.before+t.b}${t.car?`. 10이 넘어서 올림이 ${t.car}번 일어나요.`:". 올림 없이 알만 움직여요."}${S.ac===o.length?` 끝! 답은 <b>${a+b}</b>예요.`:""}`:`${a}을 놓았어요. ‘다음 자리’로 ${b}를 더해 봐요.`}</p>`; },
       r:`숙련자는 윗알과 아랫알을 한 번에 움직여요. 왼쪽 자리부터 더하는 방법도 있어요.`,
       scene:S=>{ const [a,b]=ADD[S.ap], o=addRun(a,b,4), t=S.ac?o[S.ac-1]:null, st=(t?t.st:little(a,4)).slice().reverse(), A=ab(st,{sel:t?sel(t.i,4):-1}); return {B:[A],L:[above(A,`${a} + ${b}`,{tone:"mute"}),under(A,"놓인 수 "+num(val(st)),{tone:"sun"})],V:[[0,0,230]]}; }},
      {n:"빼기",k:"직접 해보기",h:"모자라면 왼쪽 줄에서 빌려 와요",
       b:`<p>뺄 수가 모자라면 왼쪽 줄의 알 하나를 내리고, 이 줄에 10을 더해서 빼요. 이게 <b>내림</b>이에요. 왼쪽이 0이면 더 왼쪽에서 빌려요.</p>`,
       c:S=>{ const [a,b]=SUB[S.sp], o=subRun(a,b,4), t=S.sc?o[S.sc-1]:null; return ctl(picks("문제","sp",SUB.map(([x,y])=>`${x} − ${y}`),S.sp)+GAP+act("nextS","다음 자리")+act("backS","처음부터",1))+`<p>${t?`${PLC[4-t.i]}의 자리에서 ${t.b}를 빼요. ${t.far?`${t.before}에서 ${t.b}를 뺄 수 없어서 ${t.far===1?"바로 왼쪽":"왼쪽 "+t.far+"줄 위"}에서 10을 빌려요.`:`${t.before} − ${t.b} = ${t.before-t.b}.`}${S.sc===o.length?` 끝! 답은 <b>${a-b}</b>예요.`:""}`:`${a}을 놓았어요. ‘다음 자리’로 ${b}를 빼 봐요.`}</p>`; },
       scene:S=>{ const [a,b]=SUB[S.sp], o=subRun(a,b,4), t=S.sc?o[S.sc-1]:null, st=(t?t.st:little(a,4)).slice().reverse(), A=ab(st,{sel:t?sel(t.i,4):-1}); return {B:[A],L:[above(A,`${a} − ${b}`,{tone:"mute"}),under(A,"놓인 수 "+num(val(st)),{tone:"sun"})],V:[[0,0,230]]}; }},
      {n:"곱셈 순서",k:"직접 해보기",h:"곱셈은 덧셈을 겹쳐서 해요",
       b:`<p>곱하는 수의 일의 자리부터, 자리마다 <b>부분곱</b>을 구해 주판에 더해요. 23 × 14는 23 × 4와 23 × 10을 더한 거예요.</p>`,
       c:S=>{ const [a,b]=MUL[S.mp], o=mulRun(a,b), t=S.mc?o[S.mc-1]:null; return ctl(picks("문제","mp",MUL.map(([x,y])=>`${x} × ${y}`),S.mp)+GAP+act("nextM","다음 부분곱")+act("backM","처음부터",1))+`<p>${t?`${a} × ${t.g*10**t.k} = ${num(t.p)}를 더했어요. 지금 ${num(t.t)}.${S.mc===o.length?` 끝! ${a} × ${b} = <b>${num(a*b)}</b>예요.`:""}`:`${a} × ${b}를 부분곱으로 나눠 더해 볼게요.`}</p>`; },
       scene:S=>{ const [a,b]=MUL[S.mp], o=mulRun(a,b), t=S.mc?o[S.mc-1].t:0, A=ab(little(t,5).reverse(),{sel:S.mc?4-o[S.mc-1].k:-1}); return {B:[A],L:[above(A,`${a} × ${b}`,{tone:"mute"}),under(A,"놓인 수 "+num(t),{tone:"sun"})],V:[[0,0,230]]}; }},
      {n:"손놀림",k:"직접 해보기",h:"숫자 하나를 더하는 데 알을 몇 번?",legend:"시드가 정해진 세 자리 수 12개를 차례로 더하며, 알이 움직인 횟수를 실제로 셌어요.",
       b:`<p>세 자리 수를 차례로 더할 때 알을 얼마나 움직일까요? 알 하나를 옮기면 한 번으로 세요.</p>`,
       c:S=>{ let t=0,m=0; const per=NS.slice(0,S.rn).map(n=>{ const c=cost(little(t,5),little(t+n,5)); t+=n; m+=c; return c; }); return ctl(range("더하는 수","rn",S.rn,1,12,1,S.rn+"개","1개","12개"))+`<p>${S.rn}개를 더해 ${num(t)}이 되기까지 알을 <b>${m}번</b>, 한 수에 평균 ${(m/S.rn).toFixed(1)}번 움직였어요.</p>`; },
       r:`1946년 일본에서 주판 달인이 전기 계산기를 쓴 미군과 겨뤄 이겼다는 이야기가 알려져 있어요.`,
       scene:S=>{ let t=0; const per=NS.map((n,i)=>{ if(i>=S.rn) return 0; const c=cost(little(t,5),little(t+n,5)); t+=n; return c; }), A=part("computing1Abacus","ab",0,-120,{w:304,v:little(t,5).reverse()}), B=chart(per.map((c,i)=>i<S.rn?c:0),{y:100,sp:38,w:26,d:50,unit:12,id:"mv",min:3,tone:i=>i<S.rn?"acc":"off"}); return {B:[A,...B],L:[above(A,"합 "+num(t),{tone:"sun"}),{id:"mt",x:0,y:100,z:0,dy:62,text:"숫자마다 알이 움직인 횟수",tone:"mute"}],V:[[0,200,0]]}; }},
      {n:"주판 모양",k:"직접 해보기",h:"나라마다 알 수가 달라요",
       b:`<p>주판은 나라마다 모양이 조금씩 달라요. 학교 주산에서 많이 쓴 모양은 윗알 1개, 아랫알 4개예요. 중국식은 윗알 2개, 아랫알 5개예요.</p>`,
       c:S=>ctl(range("놓을 수","kd",S.kd,0,9,1,S.kd+"","0","9"))+`<p>둘 다 ${S.kd}를 나타내요. 왼쪽 모양은 한 줄에 <b>9</b>까지, 오른쪽 모양은 윗알 2개와 아랫알 5개로 <b>15</b>까지 놓을 수 있어요.</p>`,
       r:`한 줄에 15까지 놓을 수 있으면 한 근을 16냥으로 세던 옛 무게 계산에 알맞았다고 해요.`,
       scene:S=>{ const a=part("computing1Abacus","k1",-120,0,{w:130,h:200,v:[S.kd]}), b=part("computing1Abacus","k2",120,0,{w:130,h:200,v:[S.kd],up:2,lo:5}); return {B:[a,b],L:[above(a,"윗알 1 · 아랫알 4",{tone:"sun"}),above(b,"윗알 2 · 아랫알 5",{tone:"mute"})],V:[[0,0,250]]}; }},
      {n:"주산과 장사",k:"개념",h:"가게에서 학교까지 쓰였어요",
       b:`<p>주판은 중국을 거쳐 우리나라에도 퍼져 시장과 가게, 은행에서 값을 더하는 데 쓰였어요. 학교와 학원에서 주산을 배우고 급수 시험을 보던 때도 있었어요.</p>`,
       c:S=>{ const [nm,pr]=BASK[S.bk]; return ctl(picks("장바구니","bk",BASK.map(b=>b[0]),S.bk))+`<p>${pr.map(num).join(" + ")} = <b>${num(pr.reduce((a,b)=>a+b))}원</b>. 주판 한 번에 값이 나와요.</p>`; },
       r:`계산기가 퍼지며 가게에서는 줄었어요. 지금은 집중력과 암산을 키우려고 배우는 곳이 있어요.`,
       scene:S=>{ const [nm,pr]=BASK[S.bk], tot=pr.reduce((a,b)=>a+b), A=part("computing1Abacus","ab",0,40,{w:304,v:little(tot,5).reverse()}), I=pr.map((p,i)=>part("pack","it"+i,(i-(pr.length-1)/2)*110,-150,{w:60,d:42,h:30,text:num(p),fs:13})), m=part("person","shop",250,40,{m:"sun",h:70}); return {B:[A,...I,m],L:[above(A,"합계 "+num(tot)+"원",{tone:"sun"}),under(m,"가게 주인")],W:I.map(i=>({p:[[i.x+i.w/2,i.y+i.d+8,2],[i.x+i.w/2,-60,2]],tone:"sun",arrow:1})),V:[[0,200,0]]}; }}
    ]};
})();

const NAPIER=(()=>{
  const NUMS=[346,2718,5809], MULT=[27,48,65,89], PRE=[[12,34],[25,46],[38,57]], EVT=[["1550년쯤","스코틀랜드에서 태어났어요"],["1614년","로그에 관한 책을 냈어요"],["1617년","막대 계산법 책을 내고 세상을 떠났어요"]];
  const digs=n=>String(n).split("").map(Number);
  // 줄 번호 막대 하나와 숫자 막대들. upto개까지만 세워요.
  const rodsAt=(d,o,upto=d.length)=>{ const n=d.length; return [part("computing1Rod","ix",-n/2*62,0,{ix:1,hl:o.hl,h2:o.h2}),...d.slice(0,upto).map((g,i)=>part("computing1Rod","rd"+i,(i+1-n/2)*62,0,{dg:g,hl:o.hl,h2:o.h2}))]; };
  // 한 줄(곱하는 수 하나)의 사선 합: 오른쪽 사선부터 올림까지 계산해요
  const lat=(N,mu)=>{ const d=digs(N), n=d.length, tu=d.map(g=>[Math.floor(g*mu/10),g*mu%10]), diag=[]; for(let i=0;i<=n;i++){ const p=[]; if(i<n) p.push(tu[n-1-i][1]); if(i>0) p.push(tu[n-i][0]); diag.push(p); }
    let c=0; const out=diag.map((p,i)=>{ const s=p.reduce((a,b)=>a+b,0)+c, r={i,p,c,s,dg:s%10}; c=Math.floor(s/10); return r; }); return {n,tu,out}; };
  const resBoxes=(rows,done,y)=>{ const n=rows.length; return rows.map((r,k)=>{ const i=n-1-k, x=(k-(n-1)/2)*52; return {id:"res"+i,x:x-21,y:y-21,z:0,w:42,d:42,h:i<done?30:6,face:i<done&&!(i===n-1&&n>1&&!r.dg)?String(r.dg):"",fs:24,tone:i<done?"sun":"ghost"}; }); };
  return {id:"napier-bones",title:"네이피어 막대",sub:"곱셈표를 막대에 새기고, 사선으로 더해서 곱해요.",legend:EX,key:"네이피어 막대 곱셈표 사선 올림 부분곱 1617",
    init:()=>({step:0,dg:7,r:6,nn:0,nr:0,row:7,mu:7,dc:0,n3:346,m3:6,mm:0,pn:0,nd:3,md:2,ev:1,pi:0}),enter:S=>{ S.dc=0; S.nr=0; },
    changed:(S,k)=>{ if(k==="nn"){ S.nr=0; S.dc=0; } if(k==="mu") S.dc=0; },
    acts:{add:S=>{ S.nr=Math.min(digs(NUMS[S.nn]).length,S.nr+1); }, reset:S=>{ S.nr=0; }, diag:S=>{ S.dc=Math.min(lat(NUMS[S.nn],S.mu).n+1,S.dc+1); }, again:S=>{ S.dc=0; }},
    goals:[["곱셈표가 든 막대",0],["막대 세워 맞추기",1],["사선으로 더하기",2],["세 자릿수 × 한 자릿수",3],["막대로 두 자릿수 곱하기",4],["덧셈과 곱셈 횟수",5],["1617년 네이피어",6],["오늘의 곱셈표",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["곱",S.dg*S.r+"",1],["십 · 일",Math.floor(S.dg*S.r/10)+" · "+S.dg*S.r%10,0]]; if(s===1) return [["세운 막대",S.nr+"개",1],["고른 줄",S.row+"번",0]];
      if(s===2){ const o=lat(NUMS[S.nn],S.mu); return [["사선",S.dc+" / "+(o.n+1),1],["곱하는 수",S.mu+"",0]]; } if(s===3) return [["곱",num(S.n3*S.m3),1],["막대",digs(S.n3).length+"개",0]]; if(s===4){ const N=NUMS[S.pn]; return [["곱",num(N*MULT[S.mm]),1],["읽을 줄","2개",0]]; }
      if(s===5){ const k=S.nd*S.md; return [["표 읽기",k+"번",0],["곱하기","0번",1]]; } if(s===6) return [["연도",EVT[S.ev][0],1]]; return [["곱",num(PRE[S.pi][0]*PRE[S.pi][1]),1]]; },
    steps:[
      {n:"막대 하나",k:"직접 해보기",h:"막대 하나에 곱셈 한 단이 있어요",
       b:`<p><b>네이피어 막대</b>는 곱셈표의 한 단을 막대에 새겼어요. 칸마다 사선이 있고, 사선 위쪽은 십의 자리, 아래쪽은 일의 자리예요.</p>`,
       c:S=>ctl(range("막대 숫자","dg",S.dg,1,9,1,S.dg+"","1","9")+range("고른 줄","r",S.r,1,9,1,S.r+"번째","1","9"))+`<p>${S.dg} × ${S.r} = <b>${S.dg*S.r}</b>. 칸에는 십 ${Math.floor(S.dg*S.r/10)}, 일 ${S.dg*S.r%10}이 적혀 있어요.</p>`,
       r:`외우지 않아도 막대에서 읽기만 하면 돼요. 한 자리 곱셈이 표를 읽는 일로 바뀌었어요.`,
       scene:S=>{ const A=part("computing1Rod","ix",-40,0,{ix:1,hl:S.r}), R=part("computing1Rod","rd0",40,0,{dg:S.dg,hl:S.r}); return {B:[A,R],L:[above(R,`${S.dg} × ${S.r} = ${S.dg*S.r}`,{tone:"sun"}),above(A,"줄 번호",{tone:"mute",dy:-26})],V:[[0,0,300]]}; }},
      {n:"세워 맞추기",k:"직접 해보기",h:"수에 맞게 막대를 세워요",
       b:`<p>곱할 수의 숫자대로 막대를 나란히 세워요. 346을 곱하려면 3, 4, 6 막대를 차례로 세우면 돼요. 그다음 곱하는 수의 줄을 읽어요.</p>`,
       c:S=>{ const d=digs(NUMS[S.nn]); return ctl(picks("곱할 수","nn",NUMS.map(String),S.nn)+GAP+act("add",S.nr<d.length?`막대 ${d[S.nr]} 세우기`:"모두 세웠어요")+act("reset","치우기",1)+range("읽을 줄","row",S.row,1,9,1,S.row+"번째","1","9"))+`<p>${S.nr<d.length?`${NUMS[S.nn]}을 만들려고 막대를 ${S.nr}개 세웠어요.`:`${NUMS[S.nn]}을 다 세웠어요. ${S.row}번째 줄에 ${NUMS[S.nn]} × ${S.row}의 조각이 한눈에 보여요.`}</p>`; },
       scene:S=>{ const d=digs(NUMS[S.nn]), B=rodsAt(d,{hl:S.row},S.nr); return {B,L:[under(B[0],"줄 번호",{tone:"mute"}),...(S.nr?[above(B[B.length-1],"막대 "+d[S.nr-1],{tone:"sun"})]:[])],V:[[-200,0,0],[200,0,0],[0,0,300]]}; }},
      {n:"사선 더하기",k:"직접 해보기",h:"같은 사선 안의 숫자를 더해요",
       b:`<p>고른 줄에서 <b>사선 방향</b>으로 늘어선 숫자를 더해요. 오른쪽 사선부터 더하고, 10이 넘으면 올림을 다음 사선으로 보내요.</p>`,
       c:S=>{ const o=lat(NUMS[S.nn],S.mu), t=S.dc?o.out[S.dc-1]:null; return ctl(picks("곱할 수","nn",NUMS.map(String),S.nn)+GAP+range("곱하는 수","mu",S.mu,2,9,1,"× "+S.mu,"2","9")+act("diag","다음 사선 더하기")+act("again","처음부터",1))+`<p>${t?`${t.p.join(" + ")}${t.c?` + 올림 ${t.c}`:""} = ${t.s}. <b>${t.dg}</b>를 쓰고 ${Math.floor(t.s/10)?`올림 ${Math.floor(t.s/10)}을 넘겨요.`:"올림은 없어요."}`:"‘다음 사선 더하기’를 눌러 오른쪽 사선부터 더해 봐요."}${S.dc===o.n+1?` 답은 <b>${num(NUMS[S.nn]*S.mu)}</b>이에요.`:""}</p>`; },
       scene:S=>{ const N=NUMS[S.nn], d=digs(N), o=lat(N,S.mu), B=rodsAt(d,{hl:S.mu}); return {B:[...B,...resBoxes(o.out.slice().reverse(),S.dc,170)],L:[above(B[0],"줄 번호",{tone:"mute"}),{id:"rt",x:0,y:170,z:0,dy:92,text:"사선 합의 일의 자리",tone:"mute"}],V:[[0,230,0],[0,0,300]]}; }},
      {n:"세 자리 곱",k:"직접 해보기",h:"세 자릿수에 한 자릿수를 곱해요",legend:SIM,
       b:`<p>세 자릿수에 한 자릿수를 곱해 볼게요. 막대 세 개를 세우고 곱하는 수의 줄만 읽어서 사선으로 더하면 끝이에요.</p>`,
       c:S=>{ const o=lat(S.n3,S.m3); return ctl(range("곱할 수","n3",S.n3,100,999,1,S.n3+"","100","999")+range("곱하는 수","m3",S.m3,2,9,1,"× "+S.m3,"2","9"))+`<p>사선 합: ${o.out.map(x=>x.dg).reverse().join(" ")} → <b>${num(S.n3*S.m3)}</b>. 곱셈을 직접 해도 ${num(S.n3*S.m3)}이에요.</p>`; },
       scene:S=>{ const d=digs(S.n3), o=lat(S.n3,S.m3), B=rodsAt(d,{hl:S.m3}); return {B:[...B,...resBoxes(o.out.slice().reverse(),o.n+1,170)],L:[above(B[0],"줄 번호",{tone:"mute"}),{id:"rt",x:0,y:170,z:0,dy:92,text:`${S.n3} × ${S.m3} = ${num(S.n3*S.m3)}`,tone:"sun"}],V:[[0,230,0],[0,0,300]]}; }},
      {n:"두 자리 곱",k:"직접 해보기",h:"줄 두 개를 읽어서 더해요",
       b:`<p>곱하는 수가 두 자릿수면 십의 자리 줄과 일의 자리 줄을 각각 읽어요. 십의 줄 결과에는 0을 하나 붙여서 더해요.</p>`,
       c:S=>{ const N=NUMS[S.pn], m=MULT[S.mm], a=N*Math.floor(m/10)*10, b=N*(m%10); return ctl(picks("곱할 수","pn",NUMS.map(String),S.pn)+GAP+picks("곱하는 수","mm",MULT.map(String),S.mm))+`<p>${N} × ${m} = ${num(a)} + ${num(b)} = <b>${num(a+b)}</b>. 노란 줄이 십의 자리, 보라 줄이 일의 자리예요.</p>`; },
       scene:S=>{ const N=NUMS[S.pn], m=MULT[S.mm], t=Math.floor(m/10), u=m%10, d=digs(N), B=rodsAt(d,{hl:t,h2:u}), mk=(id,y,tone)=>({id,x:-70,y:y-20,z:0,w:140,d:40,h:26,tone}); return {B:[...B,mk("pa",150,"sun"),mk("pb",250,"acc"),mk("pc",350,"dark")],L:[above(B[0],"줄 번호",{tone:"mute"}),{id:"l1",x:0,y:150,z:13,dy:0,text:`줄 ${t} × 10 = ${num(N*t*10)}`,tone:"mute"},{id:"l2",x:0,y:250,z:13,dy:0,text:`줄 ${u} = ${num(N*u)}`,tone:"mute"},{id:"l3",x:0,y:350,z:13,dy:0,text:`합 = ${num(N*m)}`,tone:"sun"}],V:[[0,390,0],[0,0,300]]}; }},
      {n:"횟수 비교",k:"직접 해보기",h:"곱셈이 읽기로 바뀌었어요",
       b:`<p>종이에서 자리마다 곱하려면 구구단을 떠올려야 해요. 막대는 그 곱셈을 <b>표 읽기</b>로 바꿔요. 덧셈은 둘 다 해야 해요.</p>`,
       c:S=>{ const k=S.nd*S.md; return ctl(range("곱할 수의 자릿수","nd",S.nd,2,8,1,S.nd+"자리","2","8")+range("곱하는 수의 자릿수","md",S.md,1,4,1,S.md+"자리","1","4"))+`<p>${S.nd}자리 × ${S.md}자리에서 종이는 한 자리 곱셈 ${k}번, 막대는 곱셈 0번에 표 읽기 ${k}번이에요. 덧셈은 둘 다 약 ${k}번이에요.</p>`; },
       r:`막대가 일을 줄인 것은 아니에요. 어려운 곱셈을 쉬운 읽기와 덧셈으로 바꾼 거예요.`,
       scene:S=>{ const k=S.nd*S.md, U=170/32, mk=(id,x,v,m,t)=>({...part("bar",id,x,0,{w:60,d:60,h:Math.max(4,v*U),m,grow:1}),t,v}), B=[mk("a1",-260,k,"bad","곱하기"),mk("a2",-170,0,"sun","표 읽기"),mk("a3",-80,k,"acc","더하기"),mk("b1",80,0,"bad","곱하기"),mk("b2",170,k,"sun","표 읽기"),mk("b3",260,k,"acc","더하기")]; return {B,L:[...B.map(b=>above(b,String(b.v),{tone:b.v?"":"mute"})),...B.map(b=>under(b,b.t)),{id:"g1",x:-170,y:0,z:0,dy:135,text:"종이 계산",tone:"sun"},{id:"g2",x:170,y:0,z:0,dy:135,text:"네이피어 막대",tone:"sun"}],V:[[0,0,220],[0,120,0]]}; }},
      {n:"네이피어",k:"개념",h:"1617년 스코틀랜드의 수학자",
       b:`<p>막대를 만든 사람은 스코틀랜드의 <b>존 네이피어</b>예요. 1614년에 로그의 책을, 1617년에 막대 계산법의 책을 냈어요.</p>`,
       c:S=>ctl(picks("연표","ev",EVT.map(e=>e[0]),S.ev))+`<p>${EVT[S.ev][0]}: ${EVT[S.ev][1]}.</p>`,
       r:`막대 계산법을 낸 1617년에 세상을 떠났다고 알려져요. 로그는 곧 다음 레슨에서 만나요.`,
       scene:S=>{ const p=part("person","pn",-230,0,{m:S.ev===0?"sun":"acc",h:70}), d1=part("doc","d1",0,0,{w:60,d:26,h:84,m:S.ev===1?"sun":"white"}), d2=part("computing1Rod","d2",230,0,{dg:5,h:140,w:46}); return {B:[p,{...d1,hit:["ev",1]},{...d2,hit:["ev",2]}],L:[under(p,"존 네이피어"),above(d1,"1614 로그",{tone:S.ev===1?"sun":"mute"}),above(d2,"1617 막대",{tone:S.ev===2?"sun":"mute"})],W:[link(p,d1),link(d1,d2)]}; }},
      {n:"오늘의 곱셈표",k:"직접 해보기",h:"종이 위 곱셈과 같은 부분곱이에요",
       b:`<p>두 자릿수끼리 곱하면 한 자리 곱 네 개가 나와요. 자리값에 맞춰 더하면 곱이에요. 막대의 사선은 같은 자리끼리 미리 줄 세운 거예요.</p>`,
       c:S=>{ const [a,b]=PRE[S.pi], A=digs(a), B=digs(b); const parts=[[A[0],B[0],100],[A[0],B[1],10],[A[1],B[0],10],[A[1],B[1],1]]; return ctl(picks("곱셈","pi",PRE.map(x=>`${x[0]} × ${x[1]}`),S.pi))+`<p>${parts.map(p=>num(p[0]*p[1]*p[2])).join(" + ")} = <b>${num(a*b)}</b>.</p>`; },
       r:`컴퓨터가 큰 수를 빨리 곱하는 방법은 algo 앱에서 만나요.`,
       scene:S=>{ const [a,b]=PRE[S.pi], A=digs(a), B=digs(b), P=[[0,0,100],[0,1,10],[1,0,10],[1,1,1]], bx=P.map(([i,j,w],k)=>({id:"pp"+k,x:(j-.5)*140-48,y:(i-.5)*140-38,z:0,w:96,d:76,h:30,face:String(A[i]*B[j]),fs:24,tone:k===0?"sun":k===3?"acc":""})); return {B:bx,L:[...P.map(([i,j,w],k)=>({id:"pl"+k,x:(j-.5)*140,y:(i-.5)*140,z:30,dy:-34,text:`${A[i]}×${B[j]}  ×${w}`,tone:"mute"})),{id:"tt",x:0,y:0,z:0,dy:160,text:`${a} × ${b} = ${num(a*b)}`,tone:"sun"}],V:[[0,170,0]]}; }}
    ]};
})();

const LOGIDEA=(()=>{
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹", ex=n=>"2"+String(n).split("").map(c=>SUP[c]).join(""), P2=[2,4,8,16], PEOPLE=[1,5,20], ENT=100000, MM=[10,100,1000], LN=[8,64,1000,1024], LB=[2,10];
  const lg4=v=>+Math.log10(v).toFixed(4), hrs=h=>h<1?Math.round(h*60)+"분":h<48?h.toFixed(1)+"시간":(h/24).toFixed(1)+"일";
  const yrs=(mn,p)=>ENT*mn/60/8/300/p, fy=y=>y<10?y.toFixed(1):num(y);
  const bx=(id,x,y,w,tone,face,fs=16)=>({id,x,y:y-15,z:0,w:Math.max(1,w),d:30,h:22,tone,face,fs});
  const w7=(()=>{ const a=lg4(47), b=lg4(63), s=+(a+b).toFixed(4); return {a,b,s,est:Math.round(10**s)}; })();
  const STG=[`곱셈 문제예요: 47 × 63. 손으로 하면 자리마다 곱하고 더해야 해요.`,`로그표에서 47과 63의 로그값을 찾아요. log 47 = ${w7.a}, log 63 = ${w7.b}.`,`두 값을 더해요. ${w7.a} + ${w7.b} = ${w7.s}. 덧셈은 쉬워요.`,`더한 값 ${w7.s}를 표에서 거꾸로 찾아 수로 되돌려요.`,`답은 약 ${num(w7.est)}이에요. 정확한 곱은 ${num(47*63)}이에요.`];
  return {id:"log-idea",title:"곱셈을 덧셈으로: 로그",sub:"곱하는 대신 지수를 더하면 돼요. 로그표가 그 다리가 돼요.",legend:EX,key:"로그 지수 거듭제곱 로그표 네이피어 브릭스 상용로그",
    init:()=>({step:0,pw:3,ea:2,eb:3,pa:4,pb:8,a:47,b:63,mn:30,pp:0,dd:7,mm:1,lb:0,ln:0,sg:0}),
    acts:{dbl:S=>{ S.pw=Math.min(10,S.pw+1); }, clr:S=>{ S.pw=0; }},
    goals:[["2의 거듭제곱 줄 세우기",0],["지수를 더하면 곱이 돼요",1],["표에서 곱 찾기",2],["로그표 한 쪽으로 곱셈 풀기",3],["표를 만든 사람들",4],["천문학자가 반긴 까닭",5],["지수와 로그",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["채운 칸",S.pw+1+"개",0],["마지막 값",num(2**S.pw),1]]; if(s===1) return [["곱",num(2**(S.ea+S.eb)),1],["지수의 합",S.ea+S.eb+"",0]]; if(s===2){ const ea=Math.log2(S.pa), eb=Math.log2(S.pb); return [["지수의 합",ea+eb+"",0],["찾은 곱",num(S.pa*S.pb),1]]; }
      if(s===3){ const a=lg4(S.a), b=lg4(S.b); return [["로그의 합",(a+b).toFixed(4),0],["표로 찾은 곱","약 "+num(Math.round(10**(a+b))),1]]; } if(s===4) return [["걸린 시간",fy(yrs(S.mn,PEOPLE[S.pp]))+"년",1],["일꾼",PEOPLE[S.pp]+"명",0]];
      if(s===5){ const k=MM[S.mm], a=2*S.dd*S.dd*k*5/3600, b=(S.dd+3)*k*5/3600; return [["손으로",hrs(a),0],["로그표로",hrs(b),1]]; } if(s===6){ const b=LB[S.lb], n=LN[S.ln]; return [["밑",b+"",0],["로그",+(Math.log(n)/Math.log(b)).toFixed(2)+"",1]]; } return [["단계",`${S.sg+1} / 5`,1]]; },
    steps:[
      {n:"2의 거듭제곱",k:"직접 해보기",h:"2를 곱하며 칸을 채워 가요",
       b:`<p>2를 한 번 곱하면 2, 두 번 곱하면 4, 세 번 곱하면 8이에요. 곱한 횟수가 <b>지수</b>예요. 칸을 한 칸씩 채워 보세요.</p>`,
       c:S=>ctl(act("dbl",S.pw<10?"다음 칸 채우기":"모두 채웠어요")+act("clr","처음부터",1))+`<p>2를 ${S.pw}번 곱하면 <b>${num(2**S.pw)}</b>. 앞 칸의 2배씩 커져요.</p>`,
       r:`10번 곱하면 1,024로 약 천이고, 20번이면 약 백만이에요. 아주 빨리 커져요.`,
       scene:S=>{ const B=[], L=[{id:"r1",x:0,y:-40,z:240,dy:-20,text:"윗줄은 지수, 아랫줄은 값",tone:"mute"}]; seq(11,i=>{ const x=(i-5)*54-23, on=i<=S.pw;
           B.push(on?{id:"b"+i,x:x+3,y:-40,z:0,w:34,d:40,h:Math.max(6,2**i/1024*190),tone:i===S.pw?"sun":"acc",grow:1}:{id:"b"+i,x:x+3,y:-40,z:0,w:34,d:40,h:6,tone:"ghost"},{id:"e"+i,x:x,y:30,z:0,w:46,d:28,h:22,face:String(i),fs:14,tone:"dark"},{id:"v"+i,x,y:110,z:0,w:46,d:28,h:22,face:on?num(2**i):"?",fs:on&&i>=10?12:14,tone:on?(i===S.pw?"sun":""):"ghost"}); }); return {B,L,V:[[0,190,0],[-300,0,0],[300,0,0]]}; }},
      {n:"지수를 더해요",k:"직접 해보기",h:"곱하기가 지수의 덧셈이 돼요",
       b:`<p>2<sup>3</sup> × 2<sup>2</sup>는 2를 세 번, 또 두 번 곱한 거라서 2를 다섯 번 곱한 것과 같아요. <b>지수끼리 더하면</b> 곱이 나와요.</p>`,
       c:S=>ctl(range("앞 지수","ea",S.ea,0,5,1,S.ea+"","0","5")+range("뒤 지수","eb",S.eb,0,5,1,S.eb+"","0","5"))+`<p>${num(2**S.ea)} × ${num(2**S.eb)} = ${num(2**(S.ea+S.eb))}. 지수는 ${S.ea} + ${S.eb} = <b>${S.ea+S.eb}</b>. 길이를 이어 붙이듯 더해요.</p>`,
       scene:S=>{ const U=36, a=S.ea*U, b=S.eb*U, x0=-185, A=bx("ba",x0,-60,a,"acc"), B=bx("bb",x0+a,-60,b,"sun"), T=bx("bt",x0,50,a+b,"dark"); return {B:[A,B,T],L:[{id:"la",x:x0+a/2,y:-60,z:22,dy:-56,text:`${ex(S.ea)} = ${num(2**S.ea)}`,tone:"mute"},{id:"lb",x:x0+a+b/2,y:-60,z:22,dy:-26,text:`${ex(S.eb)} = ${num(2**S.eb)}`,tone:"sun"},{id:"lt",x:x0+(a+b)/2,y:50,z:0,dy:34,text:`${ex(S.ea+S.eb)} = ${num(2**(S.ea+S.eb))}`,tone:"sun"}],V:[[-200,0,0],[210,0,0]]}; }},
      {n:"표에서 찾기",k:"직접 해보기",h:"지수표로 곱을 찾아요",
       b:`<p>2의 거듭제곱을 적어 둔 표만 있으면 곱셈을 할 수 있어요. 두 수의 지수를 찾아 <b>더하고</b>, 합한 지수의 수를 표에서 읽어요.</p>`,
       c:S=>{ const ea=Math.log2(S.pa), eb=Math.log2(S.pb); return ctl(pickN("앞의 수","pa",P2,S.pa,"")+GAP+pickN("뒤의 수","pb",P2,S.pb,""))+`<p>${S.pa}의 지수는 ${ea}, ${S.pb}의 지수는 ${eb}. 더하면 ${ea+eb}. 표에서 지수 ${ea+eb}의 수는 <b>${S.pa*S.pb}</b>예요.</p>`; },
       scene:S=>{ const ea=Math.log2(S.pa), eb=Math.log2(S.pb), es=ea+eb, B=[], L=[{id:"r1",x:0,y:-40,z:70,dy:-30,text:"윗줄은 지수, 아랫줄은 수",tone:"mute"}]; seq(8,i=>{ const e=i+1, x=(i-3.5)*58-23, tone=e===ea?"sun":e===eb?"acc":e===es?"dark":""; B.push({id:"te"+i,x,y:-40,z:0,w:46,d:30,h:22,face:String(e),fs:15,tone:tone||"ghost"},{id:"tv"+i,x,y:40,z:0,w:46,d:30,h:22,face:String(2**e),fs:15,tone:tone||"ghost"}); }); return {B,L:[...L,{id:"ans",x:0,y:40,z:0,dy:96,text:`${S.pa} × ${S.pb} = ${S.pa*S.pb}`,tone:"sun"}],V:[[0,150,0],[0,-40,90]]}; }},
      {n:"로그표 한 쪽",k:"직접 해보기",h:"어떤 수든 같은 방법으로 풀어요",legend:SIM,
       b:`<p>2의 거듭제곱 말고도 모든 수에 지수 같은 값이 있어요. 10을 몇 번 곱해야 그 수가 되는지 적은 값이 <b>로그</b>예요. 이를 적은 표가 <b>로그표</b>예요.</p>`,
       c:S=>{ const a=lg4(S.a), b=lg4(S.b), s=+(a+b).toFixed(4), est=Math.round(10**s); return ctl(range("앞의 수","a",S.a,11,99,1,S.a+"","11","99")+range("뒤의 수","b",S.b,11,99,1,S.b+"","11","99"))+`<p>log ${S.a} = ${a.toFixed(4)}, log ${S.b} = ${b.toFixed(4)}. 더하면 ${s.toFixed(4)}이고, 표를 거꾸로 찾으면 약 <b>${num(est)}</b>이에요. 정확한 곱은 ${num(S.a*S.b)}이에요.</p>`; },
       r:`4자리 표로는 끝자리가 조금 달라질 수 있어요. 그래서 자릿수가 많은 표가 필요했어요.`,
       scene:S=>{ const U=80, a=lg4(S.a), b=lg4(S.b), s=a+b, x0=-110, t=part("doc","tb",-280,-10,{w:56,d:26,h:84,m:"white"}), A=bx("ba",x0,-60,a*U,"acc"), B=bx("bb",x0+a*U,-60,b*U,"sun"), T=bx("bt",x0,50,s*U,"dark"); return {B:[t,A,B,T],L:[under(t,"로그표"),{id:"la",x:x0+a*U/2,y:-60,z:22,dy:-56,text:`log ${S.a} = ${a.toFixed(2)}`,tone:"mute"},{id:"lb",x:x0+a*U+b*U/2,y:-60,z:22,dy:-26,text:`log ${S.b} = ${b.toFixed(2)}`,tone:"sun"},{id:"lt",x:x0+s*U/2,y:50,z:0,dy:34,text:`합 ${s.toFixed(2)} → 약 ${num(Math.round(10**s))}`,tone:"sun"}],V:[[-310,0,0],[240,0,0]]}; }},
      {n:"표를 만든 사람",k:"직접 해보기",h:"표 하나에 사람의 몇 해가 들어갔어요",legend:"계산 시간은 설명을 위한 예시 값이에요.",
       b:`<p>1614년 네이피어가 로그를 발표한 뒤, 브릭스가 10을 밑으로 한 표를 만들고 블라크가 1628년에 빈 곳을 채웠다고 해요. 모두 손으로 계산했어요.</p>`,
       c:S=>{ const y=yrs(S.mn,PEOPLE[S.pp]); return ctl(range("칸 하나에 걸리는 시간","mn",S.mn,5,120,5,S.mn+"분","5분","120분")+GAP+picks("일하는 사람","pp",PEOPLE.map(p=>p+"명"),S.pp))+`<p>${num(ENT)}칸 × ${S.mn}분 = ${num(ENT*S.mn/60)}시간. 하루 8시간씩 일하면 ${y<1?"1년이 안 돼요":`약 <b>${fy(y)}년</b>이에요`}.</p>`; },
       r:`한 칸의 값을 열 자리 넘게 구하려면 여러 번 제곱근을 구해야 했다고 해요. 그래서 이 표는 귀한 선물이었어요.`,
       scene:S=>{ const y=yrs(S.mn,PEOPLE[S.pp]), c=part("crowd","cr",-190,0,{w:150,d:130,n:Math.min(PEOPLE[S.pp],20),h:46}), b=part("bar","yr",150,0,{w:80,d:80,h:Math.max(5,y/84*190),m:y>10?"bad":"acc",grow:1}); return {B:[c,b],L:[under(c,PEOPLE[S.pp]+"명"),above(b,`${y<1?"1년 미만":fy(y)+"년"}`,{tone:"sun"}),under(b,"걸린 시간")],V:[[150,0,230]]}; }},
      {n:"별 계산",k:"직접 해보기",h:"천문학자의 시간을 아껴 줬어요",legend:"한 단계에 5초 걸린다고 보고 어림한 예시 값이에요.",
       b:`<p>별과 행성의 길을 계산하려면 큰 곱셈이 끝없이 나와요. 로그표를 쓰면 곱셈이 <b>표 찾기 세 번과 덧셈</b>으로 줄어요.</p>`,
       c:S=>{ const k=MM[S.mm], a=2*S.dd*S.dd, b=S.dd+3; return ctl(range("곱할 수의 자릿수","dd",S.dd,3,10,1,S.dd+"자리","3","10")+GAP+picks("곱셈 횟수","mm",MM.map(m=>m+"번"),S.mm))+`<p>${S.dd}자리끼리 한 번 곱하면 손으로 약 ${a}단계, 로그표로 약 ${b}단계예요. ${k}번이면 <b>${hrs(a*k*5/3600)}</b>와 <b>${hrs(b*k*5/3600)}</b>예요.</p>`; },
       r:`라플라스가 로그 덕분에 천문학자의 일이 거의 두 배로 늘어난 셈이라고 말했다고 전해져요.`,
       scene:S=>{ const k=MM[S.mm], a=2*S.dd*S.dd*k, b=(S.dd+3)*k, U=190/200000, g=part("globe","gl",260,0,{}), A=part("bar","ba",-120,0,{w:80,d:80,h:Math.max(5,a*U),m:"bad",grow:1}), B=part("bar","bb",40,0,{w:80,d:80,h:Math.max(5,b*U),m:"acc",grow:1}); return {B:[A,B,g],L:[above(A,hrs(a*5/3600),{tone:"bad"}),above(B,hrs(b*5/3600),{tone:"ok"}),under(A,"손으로"),under(B,"로그표로"),under(g,"별의 길")],V:[[0,0,230]]}; }},
      {n:"거꾸로 묻기",k:"직접 해보기",h:"몇 번 곱하면 이 수가 될까요?",
       b:`<p>지수는 ‘몇 번 곱했나’를 세는 거예요. 거꾸로 ‘몇 번 곱해야 이 수가 되나’를 묻는 것이 <b>로그</b>예요. 지수와 로그는 서로 반대 일을 해요.</p>`,
       c:S=>{ const b=LB[S.lb], n=LN[S.ln], l=Math.log(n)/Math.log(b), k=Math.floor(l+1e-9), exact=Math.abs(b**k-n)<1e-9; return ctl(picks("곱하는 수","lb",LB.map(String),S.lb)+GAP+picks("만들 수","ln",LN.map(num),S.ln))+`<p>${exact?`${b}를 <b>${k}번</b> 곱하면 ${num(n)}이에요. 그래서 ${b}를 밑으로 한 ${num(n)}의 로그가 ${k}예요.`:`${b}를 ${k}번 곱하면 ${num(b**k)}, ${k+1}번 곱하면 ${num(b**(k+1))}이라서 ${num(n)}은 그 사이예요. 약 ${l.toFixed(2)}번이에요.`}</p>`; },
       r:`반씩 나누며 찾는 이진 탐색의 횟수가 바로 이 로그예요. algo 앱에서 다시 만나요.`,
       scene:S=>{ const b=LB[S.lb], n=LN[S.ln], k=Math.floor(Math.log(n)/Math.log(b)+1e-9), exact=Math.abs(b**k-n)<1e-9, B=seq(k+1,i=>({id:"st"+i,x:(i-(k+1)/2)*46,y:-22,z:0,w:42,d:44,h:22+i*14,face:num(b**i),fs:b**i>=1000?11:14,tone:i===k?(exact?"sun":"acc"):""})); if(!exact) B.push({id:"tg",x:(k+1-(k+1)/2)*46,y:-22,z:0,w:42,d:44,h:22+(k+1)*14,face:num(n),fs:n>=1000?11:14,tone:"ghost"}); return {B,L:[{id:"cnt",x:0,y:0,z:0,dy:100,text:exact?`${b}를 ${k}번 곱해요`:`${k}번과 ${k+1}번 사이`,tone:"sun"}],V:[[-260,0,0],[260,0,0],[0,0,200]]}; }},
      {n:"풀이 한 줄",k:"개념",h:"곱셈 → 찾기 → 덧셈 → 되돌리기",
       b:`<p>로그표로 곱셈을 푸는 길은 늘 같아요. 곱셈 문제를 표에서 <b>로그값으로 바꾸고</b>, 더하고, 다시 표에서 <b>수로 되돌려요</b>.</p>`,
       c:S=>ctl(picks("단계","sg",["문제","찾기","더하기","되돌리기","답"],S.sg))+`<p>${STG[S.sg]}</p>`,
       r:`계산기가 없던 때 이 길은 곱셈을 빠르고 틀림없이 해 주는 가장 좋은 방법이었어요. 다음에는 길이로 같은 일을 하는 계산자를 만나요.`,
       scene:S=>{ const X=seq(5,i=>(i-2)*130), t=i=>S.sg===i?"sun":"white", P=[part("doc","p0",X[0],0,{w:50,d:22,h:70,m:t(0)}),part("drawers","p1",X[1],0,{w:84,d:44,h:90,r:3,c:3,m:S.sg===1?"sun":"card"}),part("chip","p2",X[2],0,{w:70,d:70,h:24,text:"+",fs:34,m:S.sg===2?"sun":"acc"}),part("drawers","p3",X[3],0,{w:84,d:44,h:90,r:3,c:3,m:S.sg===3?"sun":"card"}),part("pack","p4",X[4],0,{w:70,d:50,h:40,text:num(w7.est),fs:16,m:S.sg===4?"sun":"card"})].map((p,i)=>({...p,hit:["sg",i]}));
         return {B:P,L:["곱셈 문제","로그값 찾기","덧셈","수로 되돌리기","답"].map((t,i)=>i%2?under(P[i],t,{tone:S.sg===i?"sun":"mute"}):above(P[i],t,{tone:S.sg===i?"sun":"mute"})),W:[0,1,2,3].map(i=>({...link(P[i],P[i+1]),flow:S.sg===i||S.sg===i+1?go2(1.6,"sun",1):null}))}; }}
    ]};
})();

const SLIDERULE=(()=>{
  const LG=Math.log10, RW=380, L=RW-40, D1=[2,3,4,5,6,7,8,9], RT=[[2,3,"쌀(컵)","밥(그릇)"],[4,5,"물(컵)","국수(그릇)"],[5,6,"밀가루(컵)","빵(개)"]], PR=[[2,3],[1.37,2.84],[4.72,8.19],[7.77,6.66]], JOB=["비행","건축","공학"];
  const TOOLS=[["계산자",3],["톱니바퀴 계산기",6],["주머니 계산기",8]];
  const rule=(o,id="rl")=>part("computing1Rule",id,0,0,{w:RW,...o});
  const view=sl=>[[-190+Math.min(0,sl*L),0,0],[190+Math.max(0,sl*L),0,0]];
  const res=m=>m<2?.01:m<4?.02:.05;
  const f2=v=>v.toFixed(2);
  return {id:"slide-rule",title:"계산자",sub:"길이를 더하면 곱이 돼요. 로그 눈금 자 두 개를 밀어서 계산해요.",legend:EX,key:"계산자 로그 눈금 슬라이드 커서 곱셈 나눗셈 비례 유효숫자",
    init:()=>({step:0,c:30,sh:30,b2:2,ma:2,mb:3,da:6,db:2,rt:0,x:30,pr:1,rd:500,jb:0,dg:3}),
    goals:[["로그 눈금 읽기",0],["밀어서 길이 더하기",1],["2 × 3 읽기",2],["나눗셈과 비례",3],["세 자리 정확도의 한계",5],["계산자가 쓰인 곳",6],["계산자에서 계산기로",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["가리키는 눈금",f2(10**(S.c/100)),1],["왼쪽 끝에서",S.c+"%",0]]; if(s===1){ const x=10**(S.sh/100); return [["C의 1이 가리키는 D",f2(x),0],["C의 "+S.b2+" 아래 D",x*S.b2<10?f2(x*S.b2):"눈금 밖",1]]; }
      if(s===2) return [["곱",S.ma*S.mb+"",1],["읽은 눈금",f2(S.ma*S.mb<10?S.ma*S.mb:S.ma*S.mb/10),0]]; if(s===3) return [["몫",f2(S.da/S.db),1],["밀린 길이",f2(Math.abs(LG(S.da)-LG(S.db))*100)+"%",0]];
      if(s===4){ const [a,b]=RT[S.rt], x=S.x/10; return [[RT[S.rt][2].split("(")[0],x.toFixed(1)+"컵",0],[RT[S.rt][3].split("(")[0],f2(x*b/a),1]]; }
      if(s===5){ const [a,b]=PR[S.pr], p=a*b, m=p/10**Math.floor(LG(p)); return [["정답 앞부분",m.toFixed(3),0],["눈금 한 칸",String(res(m)),1]]; } if(s===6) return [["쓰인 곳",JOB[S.jb],1]]; return [["필요한 자리",S.dg+"자리",1],["쓸 수 있는 것",TOOLS.filter(t=>t[1]>=S.dg).length+"가지",0]]; },
    steps:[
      {n:"로그 눈금",k:"직접 해보기",h:"눈금 간격이 점점 좁아져요",
       b:`<p>계산자는 눈금이 <b>로그</b> 간격으로 새겨진 자예요. 1에서 2 사이는 넓고 9에서 10 사이는 아주 좁아요. 커서를 움직여 보세요.</p>`,
       c:S=>ctl(range("커서 위치","c",S.c,0,100,1,S.c+"%","1","10"))+`<p>커서가 가리키는 D 눈금은 <b>${f2(10**(S.c/100))}</b>이에요. 1에서 2까지는 길이의 ${Math.round(LG(2)*100)}%, 9에서 10까지는 ${Math.round(LG(10/9)*100)}%쯤이에요.</p>`,
       r:`눈금 위치가 수의 로그예요. 그래서 길이를 더하면 수는 곱해져요. 이게 계산자의 비밀이에요.`,
       scene:S=>{ const r=rule({cu:S.c/100}); return {B:[r],L:[above(r,"가리키는 눈금 "+f2(10**(S.c/100)),{tone:"sun"}),under(r,"위쪽 C 눈금, 아래쪽 D 눈금")],V:[[-190,0,130],[190,0,0]]}; }},
      {n:"밀어서 더하기",k:"직접 해보기",h:"슬라이드를 밀면 길이가 더해져요",
       b:`<p>윗자(슬라이드)를 오른쪽으로 밀면 C의 1이 D 위의 새 자리로 가요. 밀린 길이에 C의 길이가 이어 붙어서 <b>길이의 합</b>이 돼요.</p>`,
       c:S=>{ const x=10**(S.sh/100), p=x*S.b2; return ctl(range("밀린 길이","sh",S.sh,0,100,1,S.sh+"%","0%","100%")+GAP+pickN("읽을 C 눈금","b2",[2,3,4,5],S.b2,""))+`<p>C의 1이 D의 ${f2(x)} 위에 와요. C의 ${S.b2} 아래 D는 ${p<10?`<b>${f2(p)}</b>이에요. ${f2(x)} × ${S.b2}와 같아요.`:"10을 넘어서 눈금 밖이에요. 다음 단계의 방법을 써요."}</p>`; },
       scene:S=>{ const sl=S.sh/100, cu=sl+LG(S.b2), r=rule({sl,cu:cu<=1?cu:undefined}); return {B:[r],L:[above(r,`밀린 길이 ${S.sh}%`,{tone:"sun"}),under(r,"C의 "+S.b2+" 아래가 곱이에요")],V:view(sl).concat([[0,0,130]])}; }},
      {n:"2 × 3 읽기",k:"직접 해보기",h:"C의 1을 맞추고 곱을 읽어요",
       b:`<p>C의 <b>1</b>을 앞의 수에 맞추고, 뒤의 수에 커서를 놓고, 아래 D를 읽어요.</p>`,
       c:S=>{ const a=S.ma, b=S.mb, p=a*b, big=p>=10; return ctl(pickN("앞의 수","ma",D1,S.ma,"")+GAP+pickN("뒤의 수","mb",D1,S.mb,""))+`<p>C의 ${big?"끝 10":"1"}을 D의 ${a}에 맞추면 C의 ${b} 아래는 <b>${f2(big?p/10:p)}</b>. ${a} × ${b} = <b>${p}</b>예요.</p>`; },
       r:`소수점 자리는 어림셈으로 직접 정해요.`,
       scene:S=>{ const a=S.ma, b=S.mb, big=a*b>=10, sl=big?LG(a)-1:LG(a), cu=sl+LG(b), r=rule({sl,cu}); return {B:[r],L:[above(r,`${a} × ${b} = ${a*b}`,{tone:"sun"}),under(r,big?"C의 오른쪽 끝 10을 D의 "+a+"에":"C의 1을 D의 "+a+"에")],V:view(sl).concat([[0,0,130]])}; }},
      {n:"나눗셈",k:"직접 해보기",h:"거꾸로 하면 나눗셈이에요",
       b:`<p>나눗셈은 곱셈의 반대예요. C의 나누는 수를 D의 나뉘는 수 위에 놓고, C의 <b>1</b> 아래 D를 읽으면 몫이에요.</p>`,
       c:S=>{ const a=S.da, b=S.db, sl=LG(a)-LG(b); return ctl(pickN("나뉘는 수","da",D1,S.da,"")+GAP+pickN("나누는 수","db",D1,S.db,""))+`<p>C의 ${b}를 D의 ${a} 위에 놓아요. C의 ${sl>=0?"1":"오른쪽 끝 10"} 아래 D를 읽으면 <b>${f2(sl>=0?a/b:a/b*10)}</b>이고, 몫은 ${a} ÷ ${b} = <b>${f2(a/b)}</b>이에요.</p>`; },
       scene:S=>{ const a=S.da, b=S.db, sl=LG(a)-LG(b), cu=sl>=0?sl:sl+1, r=rule({sl,cu}); return {B:[r],L:[above(r,`${a} ÷ ${b} = ${f2(a/b)}`,{tone:"sun"}),under(r,"C의 "+b+"를 D의 "+a+" 위에")],V:view(sl).concat([[0,0,130]])}; }},
      {n:"비례",k:"직접 해보기",h:"비율을 고정하고 커서만 옮겨요",legend:EX,
       b:`<p>슬라이드를 한 번 맞춰 두면 C의 모든 수와 D의 짝이 <b>같은 비율</b>이에요. 커서를 옮기기만 하면 비례식이 풀려요.</p>`,
       c:S=>{ const [a,b,A,B]=RT[S.rt], x=S.x/10; return ctl(picks("비율","rt",RT.map(r=>`${r[2].split("(")[0]} ${r[0]} : ${r[3].split("(")[0]} ${r[1]}`),S.rt)+GAP+range(A.split("(")[0]+" 양","x",S.x,10,60,1,x.toFixed(1)+"컵","1컵","6컵"))+`<p>${A.split("(")[0]} ${a}컵에 ${B.split("(")[0]} ${b}라면, ${x.toFixed(1)}컵에는 <b>${f2(x*b/a)}</b>이에요.</p>`; },
       scene:S=>{ const [a,b]=RT[S.rt], x=S.x/10, sl=LG(b/a), r=rule({sl,cu:sl+LG(x)}); return {B:[r],L:[above(r,`${x.toFixed(1)} → ${f2(x*b/a)}`,{tone:"sun"}),under(r,`C의 ${a}와 D의 ${b}를 맞췄어요`)],V:view(sl).concat([[0,0,130]])}; }},
      {n:"정확도",k:"직접 해보기",h:"눈금은 세 자리까지만 읽어요",legend:"25cm쯤 계산자 기준 어림값이에요.",
       b:`<p>눈금 사이는 눈짐작으로 읽어서 <b>세 자리쯤</b>까지만 믿어요. 읽은 값을 정답과 견줘 보세요.</p>`,
       c:S=>{ const [a,b]=PR[S.pr], p=a*b, m=p/10**Math.floor(LG(p)), rd=S.rd/100, e=Math.abs(rd-m), rs=res(m); return ctl(picks("계산","pr",PR.map(x=>`${x[0]} × ${x[1]}`),S.pr)+GAP+range("내가 읽은 값","rd",S.rd,100,999,1,f2(rd),"1","10"))+`<p>정답 ${m.toFixed(3)}, 차이 ${e.toFixed(3)}. 한 칸은 ${rs}라서 ${e<=rs?"<b>한 칸 안</b>이에요.":"한 칸보다 멀어요."}</p>`; },
       r:`세 자리 넘는 곱은 다른 방법도 함께 썼어요.`,
       scene:S=>{ const [a,b]=PR[S.pr], p=a*b, m=p/10**Math.floor(LG(p)), rd=S.rd/100, sl=LG(a*b>=10?a/10:a), r=rule({sl:a*b>=10?LG(a)-1:LG(a),cu:LG(rd)}); return {B:[r],L:[above(r,`내가 읽은 값 ${f2(rd)}`,{tone:"sun"}),under(r,`정답 앞부분 ${m.toFixed(3)}`)],V:view(LG(a)).concat([[0,0,130]])}; }},
      {n:"쓰인 곳",k:"개념",h:"하늘, 설계도, 공장에서 썼어요",
       b:`<p>계산자는 빠르고 전기가 필요 없어서 여러 일터에서 오래 쓰였어요. 어디서 어떻게 썼는지 눌러 보세요.</p>`,
       c:S=>ctl(picks("일터","jb",JOB,S.jb))+`<p>${["조종사는 둥근 모양의 비행 계산자로 속도, 연료, 시간을 비례로 풀었어요.","건축가와 기술자는 축척을 바꾸고 길이와 면적을 어림하는 데 썼어요.","제곱, 제곱근, 사인 눈금이 달린 계산자로 설계 계산을 했어요."][S.jb]}</p>`,
       r:`아폴로 우주선에도 비상용으로 계산자를 실었다고 알려져 있어요.`,
       scene:S=>{ const r=part("computing1Rule","rl",60,0,{w:RW,sl:[.2,.45,.7][S.jb],cu:[.3,.55,.8][S.jb]}), it=[part("globe","it",-260,0,{}),part("tower","it",-260,0,{}),part("chip","it",-260,0,{icon:"gear",m:"sun"})][S.jb]; return {B:[it,r],L:[above(it,JOB[S.jb],{tone:"sun"}),under(r,"계산자")],V:[[-310,0,0],[250,0,0]]}; }},
      {n:"계산기로",k:"직접 해보기",h:"더 많은 자리가 필요해졌어요",legend:"자리 수는 어림한 예시 값이에요.",
       b:`<p>일이 정밀해지면서 세 자리로는 모자라졌어요. 필요한 자리 수에 따라 알맞은 도구가 달라요.</p>`,
       c:S=>{ const ok=TOOLS.filter(t=>t[1]>=S.dg); return ctl(range("필요한 자리 수","dg",S.dg,2,10,1,S.dg+"자리","2","10"))+`<p>${S.dg}자리가 필요하면 ${ok.length?ok.map(t=>t[0]).join(", ")+"를 쓸 수 있어요.":"이 중에는 쓸 도구가 없어요."}</p>`; },
       r:`1970년대에 주머니에 들어가는 전자계산기가 퍼지면서 계산자는 점점 쓰이지 않게 됐어요. 다음 장에서는 톱니바퀴 계산기를 만나요.`,
       scene:S=>{ const B=TOOLS.map(([n,c],i)=>part("bar","tl"+i,(i-1)*170,0,{w:80,d:80,h:c*18,m:c>=S.dg?"acc":"bad",grow:1})); return {B,L:[...B.map((b,i)=>above(b,`${TOOLS[i][1]}자리`,{tone:TOOLS[i][1]>=S.dg?"ok":"bad"})),...B.map((b,i)=>under(b,TOOLS[i][0]))],V:[[0,0,200]]}; }}
    ]};
})();

