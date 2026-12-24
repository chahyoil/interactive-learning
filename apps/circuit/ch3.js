"use strict";
/* ═════════ 3장 물결 다루기 ═════════
   새 부품: circuit3Scope 큰 오실로스코프, circuit3Mic 마이크, circuit3Xtal 수정 진동자 */
// wav:[{v:[0~1…], c:"in|out|ok|bad|dim", fill:1}] 물결, lim:[0~1…] 빨간 가로줄, ver:[0~1…] 세로줄, knobs:[0~1,0~1]
ART.circuit3Scope=(w,d,h,o)=>{ const K={in:"#ffd35c",out:"#7cc4ff",ok:"#6fdd92",bad:"#ff8a78",dim:"#6f7fa0"}, X=w*.05, W=w*.74, Z=h*.1, H=h*.8; let s=cube(0,0,0,w,d,h,MAT[o.m||"white"])+onF(X-3,Z-3,W+6,H+6,d,"#24304a",'class="k"')+onF(X,Z,W,H,d,"#101a30");
  for(let i=1;i<8;i++) s+=line([[X+W*i/8,d,Z],[X+W*i/8,d,Z+H]],"rgba(255,255,255,.1)",1); for(let i=1;i<6;i++) s+=line([[X,d,Z+H*i/6],[X+W,d,Z+H*i/6]],"rgba(255,255,255,.1)",1);
  for(const v of o.lim||[]) s+=line([[X,d,Z+H*v],[X+W,d,Z+H*v]],"#ff8a78",2,'stroke-dasharray="6 5"'); for(const v of o.ver||[]) s+=line([[X+W*v,d,Z],[X+W*v,d,Z+H]],"rgba(255,255,255,.65)",1.8,'stroke-dasharray="4 5"');
  for(const g of o.wav||[]){ const a=g.v.map((v,i)=>[X+W*i/(g.v.length-1),d,Z+H*Math.max(.012,Math.min(.988,v))]); if(g.fill) s+=pg([[X,d,Z],...a,[X+W,d,Z]],K[g.c],'class="n" opacity=".28"'); s+=line(a,K[g.c],g.w||3); }
  (o.knobs||[.3,.7]).forEach((t,i)=>{ const R=w*.055, cx=w*.9, cz=h*(.74-i*.27), a=t*4.6-2.3, A=[]; for(let k=0;k<18;k++) A.push([cx+Math.cos(k*Math.PI/9)*R,d,cz+Math.sin(k*Math.PI/9)*R]); s+=pg(A,"#5b6c8a")+line([[cx,d,cz],[cx+Math.sin(a)*R*.8,d,cz+Math.cos(a)*R*.8]],"#fff",2.6); });
  return s+[0,1].map(i=>{ const [a,b]=P(w*(.86+i*.08),d,h*.18); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5" style="fill:${["#ffd35c","#7cc4ff"][i]}"/>`; }).join(""); };
SIZE.circuit3Scope=[270,40,170];
ART.circuit3Mic=(w,d,h,o)=>{ const x=w/2,y=d/2,[a,b]=P(x,y,h*.8),r=h*.19; let s=cyl(x,y,0,w*.42,h*.06,MAT.navy)+cyl(x,y,h*.06,w*.05,h*.36,MAT.steel)+cyl(x,y,h*.42,w*.15,h*.26,MAT[o.m||"navy"])+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:#c3ccd6"/>`; for(const k of [-.5,0,.5]) s+=`<path class="i" d="M${(a-r*Math.sqrt(1-k*k)).toFixed(1)} ${(b+k*r).toFixed(1)}h${(2*r*Math.sqrt(1-k*k)).toFixed(1)}M${(a+k*r).toFixed(1)} ${(b-r*Math.sqrt(1-k*k)).toFixed(1)}v${(2*r*Math.sqrt(1-k*k)).toFixed(1)}" style="fill:none;stroke:#6b7787;stroke-width:1.6"/>`;
  if(o.on) for(const k of [1.5,2.1]) s+=`<path class="i" d="M${(a-r*k*.8).toFixed(1)} ${(b-r*k*.6).toFixed(1)}a${(r*k).toFixed(1)} ${(r*k).toFixed(1)} 0 0 0 0 ${(r*k*1.2).toFixed(1)}" style="fill:none;stroke:var(--sun);stroke-width:3"/>`; return s; };
SIZE.circuit3Mic=[60,60,120];
// 앞이 트인 금속 통 속의 소리굽쇠 모양 수정. bend(-1~1)만큼 휘어요
ART.circuit3Xtal=(w,d,h,o)=>{ const z=h*.22, Y=d*.8, k=(o.bend||0)*w*.05, c="#cfe9f5", e="#8fc3da"; let s=wireLeg([[w*.38,d*.5,0],[w*.38,d*.5,z]])+wireLeg([[w*.62,d*.5,0],[w*.62,d*.5,z]])+cube(0,d*.2,z,w,d*.6,h-z,MAT.steel)+onF(w*.12,z+h*.06,w*.76,h*.64,Y,"#2a3550",'class="k"');
  s+=onF(w*.3,z+h*.1,w*.4,h*.16,Y,c,'class="k"'); for(const [x0,g] of [[.3,-1],[.55,1]]) s+=pg([[w*x0,Y,z+h*.24],[w*(x0+.15),Y,z+h*.24],[w*(x0+.15)+g*k,Y,z+h*.64],[w*x0+g*k,Y,z+h*.64]],c)+line([[w*(x0+.075),Y,z+h*.27],[w*(x0+.075)+g*k,Y,z+h*.6]],e,2.4); return s; };
SIZE.circuit3Xtal=[84,40,120];

{ // ───── 작은 신호 키우기 (이어서)
  const block=(id,x,y,z,w,d,h,tone="",face="")=>({id,x,y,z,w,d,h,tone,face}), disc=(id,x,y,z,k,h,tone)=>({...block(id,x-k/2,y-k/2,z,k,k,h,tone),...CYL}), wire=(a,tone="solid")=>({p:a,tone}), axial=(id,x,y,z,w,k,tone)=>({...block(id,x,y-k/2,z-k/2,w,k,k,tone),axis:"x",p:circleP()});
  const point=(u,z)=>[300*u-150,150-300*u,z], trace=(f,base,k,tone,n=120)=>({...wire(seq(n+1,i=>point(i/n,base+k*f(i/n))),tone+" thick"),over:1});
  const pegs=(f,base,k,o={})=>seq(25,i=>{ const v=f(i/24)*k, [x,y]=point(i/24,0); return disc("out"+i,x,y,base+Math.min(v,0),10,Math.max(1,Math.abs(v)),(o.tone?.(f(i/24))||"acc")+" thin"); });
  const sin=u=>Math.sin(4*Math.PI*u), fix=v=>+v.toFixed(2);
  const lo=S=>Math.max(0,S.bias-1.5), hi=S=>Math.min(5,S.bias+1.5);
  const all=S=>Math.pow(S.sg,S.st3), db=v=>20*Math.log10(v), MIC=.002;
  const gap=S=>Math.max(0,.6-S.idle), push=(S,v)=>Math.sign(v)*Math.max(0,Math.abs(v)-gap(S)), pk=S=>2-gap(S);
  more(KEEP["amplifier"],{init:{bias:1,sg:10,st3:2,idle:0},goals:[["물결의 자리 잡기",0],["여러 번 나눠 키우기",1],["스피커를 미는 두 담당",2]],steps:[
    {n:"가운데",k:"직접 해보기",h:"물결이 쉴 자리를 정해요",legend:"높이는 출력 전압이에요. 빨간 선은 0 V와 5 V예요.",
     b:`<p>전지 하나로 쓰는 회로는 <b>0~5 V</b>만 낼 수 있어요. 신호가 없을 때 어디에서 쉬게 할까요? 물결은 위아래로 1.5 V씩 움직여요.</p>`,
     c:S=>ctl(range("쉬는 전압","bias",S.bias,.5,4.5,.5,S.bias+" V","0.5 V","4.5 V"))+`<p>${S.bias<1.5?"바닥에 닿아서 <b>아래쪽</b>이 평평해졌어요. 조금 올려 보세요.":S.bias>3.5?"천장에 닿아서 <b>위쪽</b>이 평평해졌어요. 조금 내려 보세요.":S.bias===2.5?"한가운데예요. 위아래로 <b>1 V씩</b> 여유가 남아요.":"물결이 온전해요. 다만 한쪽 여유가 더 적어요."}</p>`,
     r:`쉬는 전압을 정해 주는 일을 바이어스라고 해요. 보통 전원의 절반쯤에 맞춰요.`,
     hud:S=>[["쉬는 전압",S.bias+" V",0],["출력",`${lo(S)}~${hi(S)} V`,1]],
     scene:S=>{ const f=u=>Math.max(0,Math.min(5,S.bias+1.5*sin(u))), B=pegs(f,0,28); B.push(block("fet",-85,-38,245,124,58,66,"dark","MOSFET")); for(let i=0;i<3;i++) B.push(disc("leg"+i,-65+42*i,-10,215,9,30,""));
       B.push(axial("res",90,-10,345,92,30,"sun"),axial("collar0",78,-10,345,12,38,"sun"),axial("collar104",182,-10,345,12,38,"sun"));
       return {B,L:[{id:"r5",x:-172,y:172,z:140,dy:0,text:"5 V",tone:"mute"},{id:"r0",x:-172,y:172,z:0,dy:0,text:"0 V",tone:"mute"},{id:"mid",x:174,y:-174,z:S.bias*28,dy:0,text:"쉬는 곳",tone:"sun"}],W:[wire([point(0,0),point(1,0)],"bad"),wire([point(0,140),point(1,140)],"bad"),{...wire([point(0,S.bias*28),point(1,S.bias*28)],"sun"),over:1},trace(f,0,28,"acc"),wire([[-165,-10,215],[-65,-10,215]],"sun"),wire([[19,-10,215],[64,-10,215],[64,-10,345],[78,-10,345]]),wire([[64,-10,215],[150,-10,215]],"acc")]}; }},
    {n:"나눠 키우기",k:"직접 해보기",h:"조금씩 여러 번 키워요",legend:"기둥의 높이는 그 자리까지 키운 크기(dB)예요.",
     b:`<p>마이크 신호는 겨우 <b>2 mV</b>예요. 1 V쯤으로 만들려면 500배가 필요해요. 한 번에 욕심내지 말고 증폭기를 줄줄이 이어요.</p>`,
     c:S=>{ const v=MIC*all(S); return ctl(range("증폭기 수","st3",S.st3,1,3,1,S.st3+"개","1개","3개")+pickN("하나가 키우는 배율","sg",[5,10,20],S.sg,"배"))+`<p>${S.st3>1?`${Array(S.st3).fill(S.sg).join(" × ")} = <b>${num(all(S))}배</b>, `:`<b>${S.sg}배</b>, `}2 mV가 ${v<1?num(v*1000)+" mV":fix(v)+" V"}가 돼요. ${v>4?"출력 한계 4 V를 넘어서 잘려요.":v>=1?"이 정도면 충분해요!":v>=.8?"거의 다 왔어요.":"아직 작아요."}</p>`; },
     r:`10배를 20 dB(데시벨)라고 적어요. dB로 적으면 배율의 곱셈이 덧셈으로 바뀌어서 편해요.`,
     hud:S=>[["모두 합쳐",num(all(S))+"배",1],["dB로",`${Math.round(db(S.sg)*S.st3)} dB`,0]],
     scene:S=>{ const B=[part("circuit3Mic","mic",-290,-40)], W=[], L=[above(B[0],"2 mV",{tone:"mute"})], x=i=>-150+i*150; seq(S.st3,i=>{ B.push(prism("amp"+i,[[x(i)-46,0],[x(i)-46,104],[x(i)+50,52]],{y:-62,t:44,tone:"acc",delay:i*70}),{...block("db"+i,x(i)-28,86,0,56,56,db(S.sg)*(i+1)*2,"sun"),grow:1,delay:i*70}); W.push({p:[[i?x(i-1)+58:-250,-40,2],[x(i)-52,-40,2]],tone:"road",flow:go2(1.4,"sun",1)}); L.push({id:"k"+i,x:x(i),y:-40,z:104,dy:-20,text:`×${S.sg}`,tone:"mute"},{id:"d"+i,x:x(i),y:114,z:db(S.sg)*(i+1)*2,dy:-34,text:`${Math.round(db(S.sg)*(i+1))} dB`,tone:"sun"}); });
       W.push({p:[[x(S.st3-1)+58,-40,2],[x(S.st3-1)+110,-40,2]],tone:"road",arrow:1}); return {B,L,W,V:[[260,-40,0],[150,114,160]]}; }},
    {n:"교대 근무",k:"직접 해보기",h:"위와 아래를 둘이 나눠 맡아요",legend:"푸른 기둥은 위 담당, 노란 기둥은 아래 담당이 만든 출력이에요. 가는 선은 원래 물결이에요.",
     b:`<p>스피커를 밀려면 전류가 많이 필요해요. 그래서 트랜지스터 둘이 물결의 <b>위쪽과 아래쪽</b>을 나눠 맡아요. 그런데 둘 다 0.6 V쯤 돼야 일을 시작해요.</p>`,
     c:S=>ctl(range("미리 열어 두는 전압","idle",S.idle,0,.6,.1,S.idle+" V","0 V","0.6 V"))+`<p>${gap(S)>.01?`가운데 <b>±${fix(gap(S))} V</b>에서는 둘 다 쉬어요. 물결이 끊겨서 소리가 거칠어져요.`:"이음매가 사라졌어요! 대신 조용할 때도 둘에게 전류가 조금씩 흘러요."}</p>`,
     r:`이 끊김을 교차 왜곡이라고 해요. 둘을 살짝 열어 두는 방식은 AB급 앰프예요.`,
     hud:S=>[["둘 다 쉬는 구간",gap(S)>.01?`±${fix(gap(S))} V`:"없음",1],["8 Ω 스피커에",`최고 ${fix(pk(S)**2/8)} W`,0]],
     scene:S=>{ const f=u=>push(S,2*sin(u)), B=pegs(f,74,36,{tone:v=>v>0?"acc":v<0?"sun":""}); B.push(part("speaker","spk",150,-20,{z:215})); B.push(block("up",-150,-30,300,110,44,54,"acc","위 담당"),block("dn",-150,-30,205,110,44,54,"sun","아래 담당"));
       return {B,L:[],W:[wire([point(0,74),point(1,74)],"mute"),{...wire(seq(97,i=>point(i/96,74+72*sin(i/96))),"mute"),over:1},wire([[-40,-8,327],[20,-8,327],[20,-8,232],[-40,-8,232]]),wire([[20,-8,250],[100,-8,250]],"acc")],V:[point(0,150),point(1,0)]}; }}
  ]});

  // ───── 전기를 담아 두는 부품 (이어서)
  const cap=S=>8.854e-12*3*S.ar*1e-4/(S.gp*1e-6)*1e9, joule=S=>.5*1e-4*S.vf*S.vf;
  const plate=(w,h,y,n,neg,x0,z0=0,far=0)=>{ const cols=Math.max(1,Math.floor(w/26)), i=neg?-1:1, B=[block("plate"+i,x0-w/2,y,z0,w,10,h,neg?"acc":"sun")]; seq(n,j=>B.push({...block("charge"+i+j,x0-w/2+4+(j%cols)*26,y+10,z0+6+Math.floor(j/cols)*29,20,4,20,neg?"dark":"",!neg?"+":(j%cols)*26+far<w+8&&Math.floor(j/cols)*29+far<h+6?"":"−"),...WHEEL,fs:15})); return B; };
  more(KEEP["storage"],{init:{ar:500,gp:20,vf:300,fl:0},acts:{flash:S=>{ S.fl=S.fl?0:1; }},goals:[["담는 양을 정하는 것",0],["모았다가 한꺼번에 쓰기",1]],steps:[
    {n:"담는 양",k:"직접 해보기",h:"넓고 가까울수록 많이 담아요",legend:"플라스틱 필름을 끼운 축전기를 식으로 계산했어요. 그림의 간격은 크게 부풀렸어요.",
     b:`<p>판이 넓으면 전하가 앉을 자리가 많아요. 두 판이 가까우면 서로 세게 끌어당겨서 더 많이 모여요. 담는 능력을 <b>용량</b>이라고 해요.</p>`,
     c:S=>ctl(range("판의 넓이","ar",S.ar,100,1000,100,S.ar+" cm²","100","1,000")+range("두 판 사이","gp",S.gp,10,50,10,S.gp+" µm","10 µm","50 µm"))+`<p>용량은 <b>${num(cap(S))} nF</b>예요. ${S.gp===10?"간격을 두 배로 벌리면 절반이 돼요.":"간격을 절반으로 줄이면 두 배가 돼요."}</p>`,
     r:`긴 필름을 김밥처럼 말아 넣으면 작은 통에도 넓은 판이 들어가요.`,
     hud:S=>[["용량",num(cap(S))+" nF",1],["5 V에서 모인 전하",fix(cap(S)*5/1000)+" µC",0]],
     scene:S=>{ const k=Math.sqrt(S.ar/1000), w=172*k, h=160*k, g=18+S.gp*1.9, n=Math.max(1,Math.round(S.ar/50*10/S.gp)); return {B:[...plate(w,h,-g-10,n,1,-70,0,2*g+10),...plate(w,h,g,n,0,-70),{...block("gauge",186,-26,0,56,56,Math.max(5,cap(S)*.62),"acc"),...CYL,grow:1}],W:[],L:[{id:"cv",x:214,y:2,z:cap(S)*.62,dy:-34,text:num(cap(S))+" nF",tone:"sun"},{id:"cn",x:214,y:2,z:0,dy:46,text:"용량",tone:"mute"}],V:[[-156,125,0],[214,2,175],[16,-125,160]]}; }},
    {n:"번쩍",k:"직접 해보기",h:"천천히 모아 한순간에 써요",legend:"100 µF를 2 W로 채우고 1,000분의 1초에 쏟는다고 보고 계산했어요.",
     b:`<p>사진기 플래시는 축전기에 전기를 모아요. 담긴 에너지는 <b>½ × 용량 × 전압²</b>이에요. 전압이 두 배면 네 배가 담겨요.</p>`,
     c:S=>ctl(range("충전한 전압","vf",S.vf,50,300,50,S.vf+" V","50 V","300 V")+GAP+act("flash",S.fl?"다시 채우기":"번쩍 터뜨리기"))+`<p>${S.fl?`${fix(joule(S))} J을 1,000분의 1초에 쏟아서, 그 순간 <b>${num(joule(S)*1000)} W</b>가 됐어요.`:`${fix(joule(S))} J이 담겼어요. 2 W로 ${fix(joule(S)/2)}초 동안 모은 양이에요.`}</p>`,
     r:`전원을 뺀 뒤에도 전기가 남아 있을 수 있어요. 플래시나 전원 장치를 함부로 열면 위험해요.`,
     hud:S=>[["담긴 에너지",S.fl?"0 J":fix(joule(S))+" J",0],["터지는 순간",num(joule(S)*1000)+" W",1]],
     scene:S=>{ const n=S.fl?0:Math.round(S.vf/20), B=[part("battery","bat",-260,40,{h:110,w:62,d:62}),...plate(120,116,-70,n,1,-70,0,-999),...plate(120,116,50,n,0,-70),part("bulb","fl",190,0,{w:104,d:104,h:176,b:S.fl?1:0})]; if(S.fl) seq(6,i=>{ const t=.25+i*.53, a=[190+Math.cos(t)*82,122+Math.sin(t)*82], b=[190+Math.cos(t)*(100+S.vf*.16),122+Math.sin(t)*(100+S.vf*.16)]; B.push(rod("ray"+i,a,b,{y:-4,t:8,width:9,tone:"sun"})); });
       return {B,W:[wire([[-226,40,2],[-206,40,2],[-206,55,2],[-134,55,2]]),wire([[-260,6,2],[-260,-65,2],[-134,-65,2]]),wire([[-6,55,2],[60,55,2],[60,14,2],[140,14,2]],S.fl?"sun":"solid"),wire([[-6,-65,2],[60,-65,2],[60,-14,2],[140,-14,2]],S.fl?"sun":"solid")],L:[under(B[0],"전지"),under(B.find(b=>b.id==="fl"),"플래시"),{id:"cap",x:-70,y:-60,z:116,dy:-30,text:S.fl?"텅 비었어요":S.vf+" V",tone:S.fl?"mute":"sun"}],V:[[190,0,270],[330,0,120]]}; }}
  ]});
}

const [FILTER,OSC,OPAMP]=(()=>{
  /* ───── 세 레슨이 함께 쓰는 도우미 ───── */
  const TAU=2*Math.PI, clip=(v,a,b)=>Math.max(a,Math.min(b,v)), fix=(v,n=2)=>String(+v.toFixed(n));
  // 물결 함수(시간)를 화면용 0~1 값으로
  const smp=(f,mid,k,n=200)=>seq(n+1,i=>+(mid+k*f(i/n)).toFixed(3));
  const sc=(id,x,y,wav,o={})=>part("circuit3Scope",id,x,y,{wav,...o});
  // 오실로스코프 화면 안의 한 점(가로, 세로 0~1)에 붙이는 이름표
  const on=(b,id,u,v,text,o={})=>({id,x:b.x+b.w*(.05+.74*u),y:b.y+b.d,z:b.z+b.h*(.1+.8*v),dy:0,text,...o});
  const hz=f=>f>=1e6?fix(f/1e6,f>=1e7?0:2)+" MHz":f>=1e4?fix(f/1e3,f>=1e5?0:1)+" kHz":f>=1e3?num(f>=2000?Math.round(f/10)*10:f)+" Hz":f>=10?Math.round(f)+" Hz":fix(f,f>=1?1:2)+" Hz";
  const ohm=r=>r>=1e6?fix(r/1e6,1)+" MΩ":r>=1e3?fix(r/1e3,r>=1e4?0:1)+" kΩ":r>=10?Math.round(r)+" Ω":fix(r,1)+" Ω";
  const ends=(f,a=20,b=20000)=>Math.log(f/a)/Math.log(b/a);
  const LOG='가로는 소리의 높이예요. 오른쪽일수록 높은 소리예요.';
  const DIG=["검정","갈색","빨강","주황","노랑","초록","파랑","보라","회색","흰색"], bands=r=>{ const e=Math.floor(Math.log10(r)+1e-9)-1, m=Math.round(r/10**e); return [DIG[Math.floor(m/10)],DIG[m%10],DIG[e],"금색"]; };
  // 눕혀 놓은 삼각형 증폭기. 뒤쪽이 빼는 쪽(−), 앞쪽이 더하는 쪽(+)
  const opa=(x,y,o={})=>{ const z=30; return {B:prism(o.id||"amp",[[x-56,y-64],[x-56,y+64],[x+62,y]],{axis:"z",z:0,t:z,tone:o.tone||"acc"}), W:[[[x-43,y-22,z],[x-29,y-36,z]],[[x-43,y+37,z],[x-29,y+23,z]],[[x-36,y+30,z-10],[x-36,y+30,z+10]]].map(a=>({p:a,tone:"sun thick",over:1})), m:[x-62,y-30], q:[x-62,y+30], out:[x+68,y], L:(t,p={})=>({id:"n_"+(o.id||"amp"),x:x+8,y:y+38,z:0,dy:24,text:t,...p})}; };
  const road=(a,o={})=>({p:a.map(q=>[q[0],q[1],q[2]??2]),tone:"road",...o});

  /* ═════════ 골라 듣는 회로 ═════════ */
  const FILTER=(()=>{
    const FR=[50,100,200,500,1000,2000,5000,10000], CU=[.1,1,10], xc=(f,c)=>1e6/(TAU*f*c), R0=100, pass=x=>R0/Math.hypot(R0,x);
    const OCT=[31.25,62.5,125,250,500,1000,2000,4000,8000,16000], ON=["31","63","125","250","500","1천","2천","4천","8천","1만6천"], NF=[10,22,47,100,220,470,1000], fcOf=n=>1/(TAU*1e3*n*1e-9);
    const lp=(f,c)=>1/Math.hypot(1,f/c), hp=(f,c)=>(f/c)/Math.hypot(1,f/c);
    const HC=[10,30,100,200,400,800,1600], RUM=50, VO=400;
    const LO=[50,100,200,300,500], HI=[1000,2000,3400,6000,10000], band=S=>f=>hp(f,LO[S.lo])*lp(f,HI[S.hi]), WHO=[["북",60],["말소리",1000],["심벌",10000]];
    const SF=[100,300,1000,2500,5000,10000], XO=[1000,2500,4000], wf=(f,c)=>1/(1+(f/c)**2);
    const stack=(n,x)=>Math.pow(1/Math.hypot(1,x),n);
    const HUM=60, V2=300, notch=(f,c)=>{ const x=f/c, a=1-x*x, b=x/3, m=Math.hypot(a,b); return [Math.abs(a)/m,a===0?0:-Math.atan2(b,a)+(a<0?Math.PI:0),Math.sign(a)]; };
    const nSum=(c,t)=>[[HUM,1],[V2,.4]].reduce((s,[f,k])=>{ const x=f/c, a=1-x*x, b=x/3, d=a*a+b*b; return s+k*(a*a/d*Math.sin(TAU*f*t)-a*b/d*Math.cos(TAU*f*t)); },0);
    const point=(u,z)=>[320*u-160,160-320*u,z];
    return {id:"filter",title:"골라 듣는 회로",sub:"섞인 물결에서 낮은 소리와 높은 소리를 갈라내요.",legend:"물결과 곡선은 식으로 실제 계산해 그렸어요.",key:"필터 저역 통과 고역 통과 대역 통과 차단 주파수 크로스오버 임피던스 콘덴서 노치",
      init:()=>({step:0,la:6,ha:3,f:2,c:1,nf:3,hc:0,lo:3,hi:2,sf:2,xo:1,st:1,nc:48}),
      goals:[["섞인 물결 보기",0],["주파수마다 다른 콘덴서",1],["낮은 것만, 높은 것만",2],["가운데만 고르기",4],["스피커 나누기",5],["더 가파르게, 한 점만",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["낮은 소리 100 Hz","크기 "+S.la,0],["높은 소리 1,000 Hz","크기 "+S.ha,1]]; if(s===1){ const x=xc(FR[S.f],CU[S.c]); return [["콘덴서의 방해",ohm(x),1],["지나간 전류",pct(pass(x)),0]]; } if(s===2) return [["기준 주파수",hz(fcOf(NF[S.nf])),1],["콘덴서",num(NF[S.nf])+" nF",0]];
        if(s===3) return [["웅 소리",pct(hp(RUM,HC[S.hc])),1],["말소리",pct(hp(VO,HC[S.hc])),0]]; if(s===4) return [["지나가는 범위",`${num(LO[S.lo])}~${num(HI[S.hi])} Hz`,1]]; if(s===5){ const w=wf(SF[S.sf],XO[S.xo]); return [["큰 스피커 몫",pct(w),0],["작은 스피커 몫",pct(1-w),1]]; }
        if(s===6) return [["겹친 수",S.st+"번",0],["10배 높은 소리",fix(stack(S.st,10)*100,S.st>2?3:1)+"%",1]]; return [["막는 곳",S.nc+" Hz",0],["남은 웅 소리",pct(notch(HUM,S.nc)[0]),1]]; },
      steps:[
        {n:"섞인 소리",k:"직접 해보기",h:"한 줄에 두 소리가 섞여 있어요",
         b:`<p>낮은 북소리는 느린 물결, 높은 피리 소리는 빠른 물결이에요. 음악은 이런 물결이 <b>한 줄에 더해진 것</b>이에요. 둘을 섞어 보세요.</p>`,
         c:S=>ctl(range("낮은 소리 (1초에 100번)","la",S.la,0,10,1,S.la,"없음","크게")+range("높은 소리 (1초에 1,000번)","ha",S.ha,0,10,1,S.ha,"없음","크게"))+`<p>${!S.la&&!S.ha?"조용해요. 물결이 평평해졌어요.":!S.la?"빠른 물결만 있어요. 촘촘하게 떨려요.":!S.ha?"느린 물결만 있어요. 넓게 출렁여요.":"큰 출렁임 위에 잔떨림이 올라탔어요. 이제 이 둘을 <b>다시 갈라</b> 볼 거예요."}</p>`,
         r:`섞인 신호에서 원하는 빠르기만 남기는 회로를 필터라고 해요.`,legend:"화면 전체가 0.02초예요.",
         scene:S=>{ const b=sc("scope",60,-20,[{v:smp(t=>S.la*Math.sin(TAU*2*t)+S.ha*Math.sin(TAU*20*t),.5,.024,300),c:"in"}],{w:380,d:44,h:220,knobs:[S.la/10,S.ha/10]}), k=part("speaker","spk",-250,60,{on:S.la+S.ha>0?1:0,w:100,d:60,h:126}); return {B:[k,b],L:[under(k,"스피커")],W:[link(k,b,{turn:"x"})]}; }},
        {n:"콘덴서 버릇",k:"직접 해보기",h:"빠를수록 잘 지나가요",
         b:`<p><b>콘덴서</b>(축전기)는 다 차면 전류가 멈춰요. 하지만 방향이 빨리 바뀌면 찰 틈이 없어서 전류가 계속 오가요. 그래서 빠른 신호에는 <b>덜 방해가 돼요.</b></p>`,
         c:S=>{ const x=xc(FR[S.f],CU[S.c]); return ctl(range("신호의 빠르기","f",S.f,0,7,1,hz(FR[S.f]),"50 Hz","10 kHz")+picks("콘덴서 용량","c",CU.map(v=>v+" µF"),S.c))+`<p>1 ÷ (2π × 주파수 × 용량) = <b>${ohm(x)}</b>. ${x>500?"거의 막혀서 전구가 어두워요.":x>50?"100 Ω 전구와 비슷하게 버텨요.":"거의 길처럼 뚫려서 전구가 밝아요."}</p>`; },
         r:`이 방해를 리액턴스라고 해요. 저항처럼 Ω로 재지만 열로 버리지는 않아요. 직류는 다 찬 뒤 멈춰요.`,
         scene:S=>{ const x=xc(FR[S.f],CU[S.c]), a=pass(x), g=sc("gen",-230,0,[{v:smp(t=>Math.sin(TAU*(1+S.f)*t),.5,.36),c:"in"}],{w:190,h:126,knobs:[S.f/7,.6]}), c=part("cap","c",10,0,{h:92+S.c*22,w:58+S.c*8,d:58+S.c*8}), b=part("bulb","b",220,0,{b:a*a}), m=part("bar","xb",60,150,{w:44,d:44,h:clip((Math.log10(x)+.2)*28,4,140),m:x>500?"bad":x>50?"sun":"green",grow:1}); return {B:[g,c,b,m],W:[link(g,c),{...link(c,b),flow:a>.1?go2(2.6-a*1.6,"sun",a>.5?3:1):null}],L:[above(g,hz(FR[S.f]),{tone:"mute"}),above(c,CU[S.c]+" µF",{tone:"mute"}),under(b,pct(a)+" 지나감"),above(m,"방해 "+ohm(x),{tone:x>500?"bad":"sun"})],V:[[60,150,150]]}; }},
        {n:"낮은 것만",k:"직접 해보기",h:"높은 소리는 땅으로 빠져요",legend:"막대는 소리 높이마다 살아남은 크기예요. 저항은 1 kΩ이에요.",
         b:`<p>저항을 지난 길목에 콘덴서를 달아 0 V로 이어요. 높은 소리는 콘덴서로 빠져나가고 <b>낮은 소리만</b> 앞으로 가요. 앞 레슨의 필터를 곡선으로 볼게요.</p>`,
         c:S=>ctl(range("콘덴서 용량","nf",S.nf,0,6,1,num(NF[S.nf])+" nF","10 nF","1,000 nF"))+`<p>1 ÷ (2π × 1 kΩ × ${num(NF[S.nf])} nF) = <b>${hz(fcOf(NF[S.nf]))}</b>. 이 높이에서 71%로 줄고, 더 높으면 뚝뚝 떨어져요.</p>`,
         r:`이 기준을 차단 주파수라고 해요. 크기가 71%면 힘(전력)은 딱 절반이에요.`,
         scene:S=>{ const c0=fcOf(NF[S.nf]), v=OCT.map(f=>lp(f,c0)), B=chart(v,{sp:44,w:32,d:46,unit:120,y:80,id:"o",lag:10,tone:i=>v[i]>=.7?"acc":"steel"}), r=part("resistor","r",-80,-110,{bands:bands(1000)}), c=part("cap","c",70,-110,{h:86}), k=v.findIndex(x=>x<.7); return {B:[r,c,...B],W:[road([[-230,-110],[-160,-110]],{flow:go2(1.2)}),link(r,c),road([[70,-150],[70,-190]],{tone:"mute"}),road([[106,-110],[200,-110]],{arrow:1,flow:go2(1.6,"sun",1)})],L:[above(c,num(NF[S.nf])+" nF",{tone:"sun"}),{id:"gd",x:70,y:-190,z:0,dy:-14,text:"0 V",tone:"mute"},...[0,3,6,9].map(i=>under(B[i],ON[i]+" Hz",{id:"o"+i})),k<0?above(B[9],pct(v[9]),{id:"pv"}):above(B[k],`${ON[k]} Hz는 ${pct(v[k])}`,{id:"pv",tone:"mute"})],V:[[0,80,140]]}; }},
        {n:"높은 것만",k:"직접 해보기",h:"웅 소리를 걸러 내요",legend:"위 노란 선은 마이크에서 온 물결, 아래 푸른 선은 거른 물결이에요. 화면 전체가 0.04초예요.",
         b:`<p>콘덴서와 저항의 <b>자리를 바꾸면</b> 거꾸로예요. 느린 신호는 콘덴서에서 막히고 빠른 신호만 지나가요. 마이크에 섞인 50 Hz 바람 소리를 빼 보세요.</p>`,
         c:S=>{ const a=hp(RUM,HC[S.hc]), b=hp(VO,HC[S.hc]); return ctl(range("이보다 낮으면 줄여요","hc",S.hc,0,6,1,hz(HC[S.hc]),"10 Hz","1,600 Hz"))+`<p>${a>.5?"큰 출렁임이 그대로예요. 기준을 더 올려 보세요.":b>.85?"출렁임은 줄고 말소리는 잘 남았어요. <b>딱 좋아요!</b>":b>.65?"출렁임은 거의 없지만 말소리도 조금 작아졌어요.":"너무 올렸어요. 말소리까지 많이 사라져요."}</p>`; },
         r:`마이크나 녹음기의 ‘로우 컷’ 단추가 이 회로예요.`,
         scene:S=>{ const c0=HC[S.hc], T=.04, go=(f,t)=>{ const x=f/c0; return hp(f,c0)*Math.sin(TAU*f*T*t+Math.atan(1/x)); }, m=part("circuit3Mic","mic",-290,60,{on:1}), c=part("cap","c",-170,60,{h:80,w:54,d:54}), b=sc("scope",110,-20,[{v:smp(t=>Math.sin(TAU*RUM*T*t)+.45*Math.sin(TAU*VO*T*t),.76,.14,320),c:"in",w:2.6},{v:smp(t=>go(RUM,t)+.45*go(VO,t),.26,.14,320),c:"out",w:2.6}],{w:350,d:44,h:220,knobs:[.5,S.hc/6]}); return {B:[m,c,b],W:[link(m,c),link(c,b,{turn:"x"})],L:[under(m,"마이크"),above(c,"콘덴서",{tone:"mute"}),on(b,"i",.0,1.12,"들어온 물결",{tone:"sun",dy:-6}),on(b,"q",.86,-.2,"거른 물결",{dy:4})]}; }},
        {n:"가운데만",k:"직접 해보기",h:"두 필터를 이으면 창문이 생겨요",legend:LOG,
         b:`<p>‘높은 것만’ 다음에 ‘낮은 것만’을 이으면 <b>가운데 소리만</b> 남아요. 창문의 왼쪽 틀과 오른쪽 틀을 옮겨 보세요.</p>`,
         c:S=>{ const g=band(S); return ctl(range("왼쪽 틀 (낮은 쪽)","lo",S.lo,0,4,1,num(LO[S.lo])+" Hz","50 Hz","500 Hz")+range("오른쪽 틀 (높은 쪽)","hi",S.hi,0,4,1,num(HI[S.hi])+" Hz","1 kHz","10 kHz"))+`<p>${LO[S.lo]===300&&HI[S.hi]===3400?"옛 전화기와 같은 창문이에요. 말은 알아들어도 음악은 답답해요.":`말소리는 ${pct(g(1000))}, 북은 ${pct(g(60))}, 심벌은 ${pct(g(10000))} 남아요.`}</p>`; },
         r:`유선 전화는 오랫동안 300~3,400 Hz쯤만 보냈어요. 그래서 노래가 답답하게 들렸어요.`,
         scene:S=>{ const g=band(S), b=sc("scope",-60,-70,[{v:seq(121,i=>+(g(20*1000**(i/120))*.86+.02).toFixed(3)),c:"ok",fill:1}],{w:340,d:44,h:200,ver:[ends(LO[S.lo]),ends(HI[S.hi])],knobs:[S.lo/4,S.hi/4]}), B=WHO.map(([t,f],i)=>part("bar","w"+i,-150+i*125,120,{w:50,d:50,h:Math.max(4,g(f)*90),m:i===1?"sun":"acc",grow:1})); return {B:[b,...B],L:[on(b,"vl",ends(LO[S.lo]),1,num(LO[S.lo])+" Hz",{tone:"mute",dy:-24}),on(b,"vh",ends(HI[S.hi]),-.12,num(HI[S.hi])+" Hz",{tone:"mute",dy:16}),...B.map((c,i)=>under(c,`${WHO[i][0]} ${pct(g(WHO[i][1]))}`))]}; }},
        {n:"스피커 둘",k:"직접 해보기",h:"소리를 두 스피커에 나눠요",legend:"8 Ω 스피커와 부품 하나씩으로 나눴을 때를 계산했어요.",
         b:`<p>큰 스피커는 낮은 소리를, 작은 스피커는 높은 소리를 잘 내요. <b>코일</b>은 콘덴서와 반대로 느린 신호를 잘 보내요. 그래서 하나씩 앞에 달아요.</p>`,
         c:S=>{ const w=wf(SF[S.sf],XO[S.xo]); return ctl(range("소리의 높이","sf",S.sf,0,5,1,hz(SF[S.sf]),"100 Hz","10 kHz")+picks("나누는 곳","xo",XO.map(hz),S.xo))+`<p>${w>.6?"큰 스피커가 거의 맡아요.":w<.4?"작은 스피커가 거의 맡아요.":"둘이 <b>절반씩</b> 맡아요."} 코일 ${fix(8/(TAU*XO[S.xo])*1e3)} mH와 콘덴서 ${fix(1/(TAU*XO[S.xo]*8)*1e6,1)} µF면 돼요.</p>`; },
         r:`이 회로를 크로스오버라고 해요. 작은 스피커에 낮은 소리가 크게 가면 망가질 수 있어요.`,
         scene:S=>{ const w=wf(SF[S.sf],XO[S.xo]), a=part("hub","amp",-250,0,{icon:"bolt",w:96,d:96,h:44}), l=part("coil","l",-30,110,{on:w>.5?1:0}), c=part("cap","c",-30,-110,{h:84}), W0=part("speaker","wf",210,110,{w:124,d:70,h:150,on:w>.15?1:0}), T=part("speaker","tw",210,-110,{w:70,d:44,h:78,on:w<.85?1:0,m:"acc"}); return {B:[a,l,c,W0,T],W:[{...link(a,l,{at:-160}),flow:w>.15?go2(1.4,"sun",w>.5?3:1):null},{...link(l,W0),flow:w>.15?go2(1.4,"sun",w>.5?3:1):null},{...link(a,c,{at:-160}),flow:w<.85?go2(1,"acc",w<.5?3:1):null},{...link(c,T),flow:w<.85?go2(1,"acc",w<.5?3:1):null}],L:[under(a,"앰프"),under(l,"코일"),above(c,"콘덴서",{tone:"mute"}),under(W0,`큰 스피커 ${pct(w)}`,{tone:w>.5?"sun":"mute"}),above(T,`작은 스피커 ${pct(1-w)}`,{tone:w<.5?"sun":"mute"})]}; }},
        {n:"겹치기",k:"직접 해보기",h:"여러 번 거르면 더 가팔라요",legend:"가로는 기준의 0.1배에서 100배, 세로는 한 칸에 20 dB(10분의 1)씩 내려가요.",
         b:`<p>한 번 거르면 10배 높은 소리가 <b>10분의 1쯤</b> 남아요. 모자라면 체를 겹치듯 같은 필터를 또 이어요.</p>`,
         c:S=>ctl(range("겹친 수","st",S.st,1,4,1,S.st+"번","1번","4번"))+`<p>10배 높은 소리는 ${fix(stack(S.st,10)*100,S.st>2?3:1)}%만 남아요. ${S.st===1?"비탈이 완만해요.":`비탈이 가팔라졌어요. 대신 <b>기준 자리의 소리도 ${pct(stack(S.st,1))}</b>로 줄어요.`}</p>`,
         r:`저항과 콘덴서를 그냥 이으면 서로를 끌어당겨 더 무뎌져요. 이 계산은 사이에 증폭기를 끼운 경우예요.`,
         scene:S=>{ const cv=n=>seq(101,i=>+(1+20*Math.log10(stack(n,10**(-1+3*i/100)))/120*1).toFixed(3)-.03), b=sc("scope",20,-60,[...(S.st>1?[{v:cv(1),c:"dim",w:2.4}]:[]),{v:cv(S.st),c:"out",w:3.4}],{w:350,d:44,h:210,ver:[1/3],knobs:[S.st/4,.5]}), B=seq(S.st,i=>[part("resistor","r"+i,-240+i*150,110,{w:78,d:28,h:28,bands:bands(1000)}),part("cap","c"+i,-172+i*150,110,{w:44,d:44,h:66})]).flat(); return {B:[b,...B],W:[road([[-330,110],[-285,110]]),...seq(S.st,i=>road([[-145+i*150,110],[-145+i*150+(i<S.st-1?52:45),110]],i===S.st-1?{arrow:1}:{}))],L:[on(b,"fc",1/3,1,"기준",{dy:-24,tone:"mute"}),on(b,"ten",2/3,cv(S.st)[67],"10배 높은 소리",{tone:"sun",dy:S.st===4?-26:26})],V:[[340,110,0]]}; }},
        {n:"한 점만",k:"직접 해보기",h:"60 Hz 잡음을 찾아 빼요",legend:"푸른 기둥은 거른 물결, 가는 선은 들어온 물결이에요.",
         b:`<p>벽의 전기에서 새어 든 ‘웅’ 소리가 녹음에 섞였어요. 좁은 곳 <b>하나만 막는</b> 필터로 잡아 보세요. 손잡이를 돌려 큰 출렁임이 사라지는 곳을 찾아요.</p>`,
         c:S=>{ const a=notch(HUM,S.nc)[0]; return ctl(range("막는 곳","nc",S.nc,45,75,1,S.nc+" Hz","45 Hz","75 Hz"))+`<p>${a<.02?"찾았어요! 웅 소리만 사라지고 <b>말소리는 그대로</b>예요.":a<.35?`아주 가까워요. 웅 소리가 ${pct(a)} 남았어요.`:`아직 웅 소리가 ${pct(a)} 남았어요. ${S.nc<60?"오른쪽":"왼쪽"}으로 돌려 보세요.`}</p>`; },
         r:`이런 필터를 노치 필터라고 해요. 우리나라 전기는 1초에 60번 바뀌어서 잡음도 60 Hz나 그 배수가 많아요.`,
         scene:S=>{ const T=1/30, B=seq(61,i=>{ const v=nSum(S.nc,T*i/60)*46, [x,y]=point(i/60,0); return {id:"q"+i,x:x-3.5,y:y-3.5,z:70+Math.min(v,0),w:7,d:7,h:Math.max(1.5,Math.abs(v)),tone:"acc thin",...CYL}; }), k=part("knob","k",-60,-60,{t:(S.nc-45)/30,w:92,d:92,h:62,z:190}); return {B:[...B,k],W:[{p:[point(0,70),point(1,70)],tone:"mute"},{p:seq(161,i=>point(i/160,70+46*(Math.sin(TAU*2*i/160)+.4*Math.sin(TAU*10*i/160)))),tone:"mute",over:1}],L:[above(k,S.nc+" Hz",{tone:notch(HUM,S.nc)[0]<.02?"ok":"sun"})],V:[point(0,136),point(1,4)]}; }}
      ]};
  })();

  /* ═════════ 똑딱이는 회로 ═════════ */
  const OSC=(()=>{
    const RS=[1,2.2,4.7,10,22,47,100], CS=[.1,1,10], fr=S=>1/(2*Math.LN2*RS[S.r]*1e3*CS[S.c]*1e-6);
    // 0~1 주기 안에서 콘덴서 전압(전원의 몇 배). 1/3과 2/3 사이를 오가요
    const saw=t=>{ const u=(t%1+1)%1; return u<.5?1-2/3*Math.pow(2,-u*2):2/3*Math.pow(2,-(u-.5)*2); }, sq=t=>((t%1)+1)%1;
    const T5=.6931*1e-5*1e3, hi5=S=>T5*(S.r1+S.r2), lo5=S=>T5*S.r2;
    const howl=S=>seq(15,i=>Math.min(100,30*Math.pow(S.g/10,i)));
    const lcF=S=>1/(TAU*Math.sqrt(.01*S.cu/10*1e-6)), Q=12, left=(S,n)=>S.kick?1:Math.exp(-Math.PI*n/Q);
    const CLK=[["저항+콘덴서",1e4,"1%"],["세라믹",5e3,"0.5%"],["수정",20,"0.002%"],["정밀 수정",2,"0.0002%"]], DAY=[1,7,30,90,365], err=(k,d)=>CLK[k][1]*1e-6*86400*DAY[d];
    const long=s=>s>=86400?fix(s/86400,1)+"일":s>=3600?fix(s/3600,1)+"시간":s>=100?fix(s/60,1)+"분":s>=1?fix(s,s<10?1:0)+"초":fix(s,2)+"초";
    const ST=[["가람",700],["나래",900],["다솜",1200]], rf=S=>1/(TAU*Math.sqrt(240e-6*S.pf*1e-12))/1e3, res=(f,f0)=>1/Math.hypot(1,50*(f/f0-f0/f)), best=S=>ST.map(([,f])=>res(f,rf(S))).reduce((a,v,i,l)=>v>l[a]?i:a,0), rx=f=>(f-500)/900;
    return {id:"oscillator",title:"똑딱이는 회로",sub:"스스로 흔들리는 회로가 시계와 라디오, 컴퓨터의 박자를 만들어요.",legend:"물결과 시간은 식으로 실제 계산했어요.",key:"발진기 555 수정 진동자 공진 LC 클럭 PLL 라디오 주파수 분주",
      init:()=>({step:0,r:3,c:2,r1:10,r2:10,g:8,cu:10,kick:0,t:0,kind:0,d:2,n:3,pf:180,mu:20}), enter:S=>{ S.t=0; },
      acts:{swing:(S,dt)=>{ S.t+=Math.min(dt,.1)*.45; if(S.t>=7.6&&!S.kick){ S.t=0; return false; } if(S.t>=7.6) S.t-=7; }},
      goals:[["채우고 비워서 박자 만들기",0],["555로 켜짐과 꺼짐 정하기",1],["돌아온 소리가 커지는 조건",2],["코일과 콘덴서의 그네",3],["수정이 정확한 까닭",4],["나누어 1초 만들기",5],["방송 하나만 고르기",6],["컴퓨터의 박자",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["한 번 도는 시간",ms(1000/fr(S)),0],["1초에",fr(S)>=1000?num(fr(S))+"번":fix(fr(S),fr(S)<10?1:0)+"번",1]]; if(s===1) return [["켜짐",fix(hi5(S))+"초",1],["꺼짐",fix(lo5(S))+"초",0]]; if(s===2) return [["한 바퀴마다",fix(S.g/10,1)+"배",1]]; if(s===3) return [["1초에",num(lcF(S))+"번",1],["남은 흔들림",pct(left(S,S.t)),0]];
        if(s===4) return [["지난 시간",DAY[S.d]+"일",0],["틀어진 시간",long(err(S.kind,S.d)),1]]; if(s===5) return [["반으로 나눈 수",S.n+"번",0],["1초에",num(32768/2**S.n)+"번",1]]; if(s===6) return [["맞춘 곳",num(rf(S))+" kHz",1]]; return [["1초에",S.mu+"억 번",0],["한 박자",fix(10/S.mu)+" ns",1]]; },
      steps:[
        {n:"채웠다 비우기",k:"직접 해보기",h:"물통이 차면 비우고, 비면 채워요",legend:"노란 선은 콘덴서 전압, 푸른 선은 출력이에요.",
         b:`<p>콘덴서가 ⅔까지 차면 비우고, ⅓까지 비면 다시 채워요. 이 일을 저절로 되풀이하면 <b>박자</b>가 생겨요. 이런 회로를 <b>발진기</b>라고 해요.</p>`,
         c:S=>{ const f=fr(S); return ctl(range("저항","r",S.r,0,6,1,RS[S.r]+" kΩ","1 kΩ","100 kΩ")+picks("콘덴서","c",CS.map(v=>v+" µF"),S.c))+`<p>한 번 도는 시간은 약 1.39 × 저항 × 용량이에요. ${f<20?`1초에 ${fix(f,1)}번이라 <b>불이 깜박이는 게</b> 보여요.`:`1초에 ${num(f)}번이면 스피커에서 <b>삐 소리</b>가 나요.`}</p>`; },
         scene:S=>{ const f=fr(S), T=1/f, win=Math.pow(10,Math.ceil(Math.log10(T)-1e-9)), n=win/T, b=sc("scope",95,-50,[{v:smp(t=>saw(t*n),.02,.9,300),c:"in"},{v:smp(t=>sq(t*n)<.5?1:0,.05,.2,300),c:"out",w:2.4}],{w:350,d:44,h:200,lim:[.02+.3,.02+.6],knobs:[S.r/6,S.c/2]}), r=part("resistor","r",-180,-70,{bands:bands(RS[S.r]*1e3)}), c=part("cap","c",-180,110,{h:70+S.c*20,w:52+S.c*8,d:52+S.c*8,q:.6}), e=f<20?part("led","o",60,150,{c:"yellow",b:1,w:66,d:66,h:120}):part("speaker","o",60,150,{on:1,w:78,d:50,h:90}); return {B:[b,r,c,e],W:[link(r,c),link(c,e,{turn:"x"})],L:[on(b,"w",.8,1.2,`화면 전체 ${win>=1?win+"초":ms(win*1000)}`,{tone:"mute",dy:-8}),above(r,RS[S.r]+" kΩ",{tone:"mute"}),under(c,CS[S.c]+" µF"),under(e,f<20?"깜박":"삐이")],V:[[60,150,125]]}; }},
        {n:"555 칩",k:"직접 해보기",h:"켜짐과 꺼짐을 따로 정해요",legend:"화면 전체가 1.5초예요. 콘덴서는 10 µF로 두었어요.",
         b:`<p>앞의 일을 칩 하나에 담은 것이 <b>555 타이머</b>예요. 채울 때는 저항 둘을 모두 지나고, 비울 때는 아래 저항만 지나요.</p>`,
         c:S=>ctl(range("위 저항","r1",S.r1,5,50,5,S.r1+" kΩ","5 kΩ","50 kΩ")+range("아래 저항","r2",S.r2,5,50,5,S.r2+" kΩ","5 kΩ","50 kΩ"))+`<p>켜짐 ${fix(hi5(S))}초, 꺼짐 ${fix(lo5(S))}초. 한 번 도는 동안 <b>${pct(hi5(S)/(hi5(S)+lo5(S)))}</b> 켜져 있어요. ${S.r1>=S.r2*3?"거의 켜져 있어요.":S.r2>=S.r1*3?"켜짐과 꺼짐이 거의 같아졌어요.":"위 저항만큼 켜짐이 더 길어요."}</p>`,
         r:`555는 1970년대 초에 나왔는데 지금도 널리 쓰여요. 이 기본 회로는 늘 켜짐이 더 길어요.`,
         scene:S=>{ const T=hi5(S)+lo5(S), n=1.5/T, k=hi5(S)/T, b=sc("scope",90,-90,[{v:smp(t=>sq(t*n)<k?1:0,.15,.62,360),c:"out",w:3.2}],{w:330,d:44,h:160,knobs:[S.r1/50,S.r2/50]}), u=part("ic","u",-60,90,{text:"555",w:130,d:76,h:42}), r=part("resistor","r1",-260,20,{bands:bands(S.r1*1e3)}), q=part("resistor","r2",-260,130,{bands:bands(S.r2*1e3)}), e=part("led","o",130,90,{c:"red",b:1,w:66,d:66,h:120}); return {B:[b,r,q,u,e],W:[link(r,u,{at:-150}),link(q,u,{at:-150}),{...link(u,e),flow:go2(1.2)}],L:[above(r,`위 ${S.r1} kΩ`,{tone:"mute"}),under(q,`아래 ${S.r2} kΩ`),under(e,`1분에 ${num(60/T)}번`,{tone:"sun"})]}; }},
        {n:"삑 소리",k:"직접 해보기",h:"돌아온 소리가 더 크면 울어요",legend:"막대는 소리가 한 바퀴 돌 때마다의 크기예요.",
         b:`<p>마이크로 들어간 소리가 스피커로 나와 다시 마이크로 돌아와요. 한 바퀴 돌 때마다 <b>몇 배가 되는지</b>가 모든 것을 정해요.</p>`,
         c:S=>ctl(range("한 바퀴에","g",S.g,5,15,1,fix(S.g/10,1)+"배","0.5배","1.5배"))+`<p>${S.g<10?"돌 때마다 작아져서 곧 <b>조용해져요.</b>":S.g===10?"커지지도 줄지도 않아요. 발진기는 결국 <b>이 상태에 머물러요.</b>":"돌 때마다 커져서 <b>삑!</b> 앰프의 한계에 닿아야 멈춰요."}</p>`,
         r:`노래방에서 나는 ‘삐이’ 소리(하울링)가 이거예요. 발진기는 이 일을 일부러 하고, 물결의 때가 딱 맞게 돌아오도록 만들어요.`,
         scene:S=>{ const v=howl(S), B=chart(v,{sp:34,w:26,d:40,y:130,x:-220,unit:1.15,min:3,id:"h",lag:15,tone:i=>v[i]>=100?"bad":S.g>10?"sun":"acc"}), m=part("circuit3Mic","mic",-230,-70,{on:1}), k=part("knob","k",-40,-70,{t:(S.g-5)/10,w:86,d:86,h:62}), s=part("speaker","spk",160,-70,{on:v.at(-1)>3?1:0,m:v.at(-1)>=100?"bad":"navy",w:100,d:60,h:122}); return {B:[m,k,s,...B],W:[{...link(m,k),flow:go2(1.2)},{...link(k,s),flow:go2(1.2)},{p:[[160,-108,2],[160,-160,2],[-230,-160,2],[-230,-110,2]],tone:"mute",arrow:1}],L:[under(m,"마이크"),under(k,`${fix(S.g/10,1)}배`,{tone:S.g>10?"bad":S.g===10?"ok":"mute"}),{id:"bk",x:-60,y:-160,z:0,dy:-20,text:"소리가 되돌아와요",tone:"mute"},under(B[14],"14바퀴 뒤")],V:[[256,130,120]]}; }},
        {n:"전기 그네",k:"직접 해보기",h:"코일과 콘덴서가 주고받아요",legend:"코일은 10 mH예요. 화면 전체가 0.003초예요.",
         b:`<p>콘덴서에 모인 에너지가 코일로 갔다가 다시 돌아와요. 그네가 높이와 빠르기를 바꿔 가며 흔들리는 것과 같아요. 이걸 <b>공진</b>이라고 해요.</p>`,
         c:S=>ctl(range("콘덴서 용량","cu",S.cu,1,10,1,fix(S.cu/10,1)+" µF","0.1 µF","1 µF")+picks("그네 밀어 주기","kick",["안 밀어요","때맞춰 밀어요"],S.kick)+playBtn("swing","느리게 보기",16))+`<p>${S.kick?"잃은 만큼 채워 주니 <b>같은 높이로</b> 계속 흔들려요.":"선의 저항에 조금씩 잃어서 흔들림이 <b>잦아들어요.</b>"} 용량이 작으면 더 빨라져요.</p>`,
         scene:S=>{ const f=lcF(S), n=f*.003, A=left(S,S.t), cs=Math.cos(TAU*S.t), eC=A*A*cs*cs, eL=A*A*(1-cs*cs), b=sc("scope",60,-100,[{v:smp(t=>left(S,t*n)*Math.cos(TAU*n*t),.5,.42,300),c:"out"}],{w:360,d:44,h:180,ver:S.t?[Math.min(1,S.t/n)]:[],knobs:[S.cu/10,S.kick]}), c=part("cap","c",-170,110,{q:eC,h:90+S.cu*3,w:74,d:74}), l=part("coil","l",40,110,{on:eL>.3?1:0}), x=part("bar","ec",-290,110,{w:34,d:34,h:4+eC*90,m:"acc"}), y=part("bar","el",190,110,{w:34,d:34,h:4+eL*90,m:"sun"}); return {B:[b,x,c,l,y],W:[road([[-128,96],[-42,96]]),road([[-128,126],[-42,126]])],L:[under(c,`콘덴서 ${pct(eC)}`),under(l,`코일 ${pct(eL)}`),on(b,"f",.75,1.2,`1초에 ${num(f)}번`,{tone:"sun",dy:-8})],V:[[-290,110,100],[190,110,100]]}; }},
        {n:"수정",k:"직접 해보기",h:"돌 조각이 시계를 맞춰요",legend:"오차는 흔한 부품의 대략적인 값이에요. 시계 그림의 한 바퀴는 1시간이에요.",
         b:`<p><b>수정</b>은 전압을 주면 휘고, 휘면 전압을 내요. 알맞게 깎으면 소리굽쇠처럼 늘 같은 빠르기로 떨려요.</p>`,
         c:S=>{ const e=err(S.kind,S.d); return ctl(picks("박자를 만드는 부품","kind",CLK.map(k=>k[0]),S.kind)+range("지난 시간","d",S.d,0,4,1,DAY[S.d]+"일","하루","1년"))+`<p>${CLK[S.kind][2]}까지 어긋난다면 하루에 ${S.d?`${long(err(S.kind,0))}, ${DAY[S.d]}일이면 <b>${long(e)}</b>`:`<b>${long(e)}</b>`} 틀려요.</p>`; },
         r:`수정은 떨 때 잃는 에너지가 아주 적어요. 정밀 수정은 온도 차이까지 바로잡아요.`,
         scene:S=>{ const e=err(S.kind,S.d), k=S.kind>1?part("circuit3Xtal","x",-180,30,{w:118,d:54,h:170,bend:.8,m:"steel"}):S.kind?part("chip","x",-180,30,{w:110,d:90,h:44,icon:"bell"}):part("cap","x",-180,30,{h:124,w:84,d:84}), c=part("clock","clk",80,30,{w:120,d:120,h:190,t:Math.min(.999,e/3600),st:e>=60?"bad":"ok"}); return {B:[k,c],W:[link(k,c)],L:[under(k,CLK[S.kind][0]),above(c,e>=3600?`${long(e)} (한 바퀴를 넘었어요)`:`${long(e)} 틀려요`,{tone:e>=60?"bad":"ok"})]}; }},
        {n:"1초 만들기",k:"직접 해보기",h:"반으로 열다섯 번 나눠요",legend:"막대 하나를 지날 때마다 절반이 돼요. 높이는 자릿수처럼 줄여 그렸어요.",
         b:`<p>손목시계의 수정은 1초에 <b>32,768번</b> 떨어요. 너무 빨라서 ‘두 번에 한 번만 넘기는’ 회로를 줄줄이 이어 늦춰요.</p>`,
         c:S=>ctl(range("반으로 나눈 수","n",S.n,0,15,1,S.n+"번","0번","15번"))+`<p>32,768 ÷ 2<sup>${S.n}</sup> = 1초에 <b>${num(32768/2**S.n)}번</b>. ${S.n===15?"딱 한 번! 이 신호로 초침을 움직여요.":S.n>=11?"불빛이 깜박이는 게 보일 만큼 느려졌어요.":"아직 눈으로 볼 수 없이 빨라요."}</p>`,
         r:`32,768은 2를 열다섯 번 곱한 수예요. 그래서 반으로만 나눠도 1초가 딱 떨어져요.`,
         scene:S=>{ const B=chart(seq(16,i=>16-i),{sp:36,w:28,d:44,y:80,unit:8,id:"n",lag:10,tone:i=>i===S.n?"sun":i<S.n?"acc":"steel"}), x=part("circuit3Xtal","x",-190,-100,{bend:.7}), u=part("ic","u",0,-100,{text:`÷ ${num(2**S.n)}`,w:140,d:80,h:40,fs:26}), e=part("led","o",190,-100,{c:"green",b:S.n>=11?1:.25,w:64,d:64,h:116}); return {B:[x,u,e,...B],W:[{...link(x,u),flow:go2(.7,"sun",4)},{...link(u,e),flow:go2(1+S.n*.15,"green",S.n>10?1:3)}],L:[above(x,"32,768번",{tone:"mute"}),under(B[S.n],num(32768/2**S.n)+"번",{tone:"sun"}),above(e,S.n===15?"1초에 한 번":"출력",{tone:S.n===15?"ok":"mute"})]}; }},
        {n:"라디오",k:"직접 해보기",h:"그네 박자를 방송에 맞춰요",legend:"방송 이름과 주파수는 만든 예시예요. 코일은 240 µH로 계산했어요.",
         b:`<p>안테나에는 여러 방송이 한꺼번에 들어와요. 전기 그네의 박자를 한 방송과 맞추면 <b>그 방송만 크게</b> 흔들려요. 손잡이로 콘덴서 용량을 바꿔 보세요.</p>`,
         c:S=>{ const k=best(S), a=res(ST[k][1],rf(S)); return ctl(range("콘덴서 용량","pf",S.pf,60,240,1,S.pf+" pF","60 pF","240 pF"))+`<p>${a>.7?`‘${ST[k][0]}’ 방송이 또렷해요! 다른 방송은 ${pct(Math.max(...ST.filter((_,i)=>i!==k).map(([,f])=>res(f,rf(S)))))}까지 작아졌어요.`:a>.25?`‘${ST[k][0]}’ 방송이 희미하게 들려요. 조금만 더 돌려 보세요.`:"지지직. 맞는 방송이 없어요."}</p>`; },
         r:`공진 주파수는 1 ÷ (2π√(코일 × 콘덴서))예요. 휴대폰 안테나 쪽에도 원하는 주파수만 고르는 부품이 있어요.`,
         scene:S=>{ const f0=rf(S), k=best(S), a=res(ST[k][1],f0), b=sc("scope",60,-90,[{v:seq(181,i=>+(res(500+900*i/180,f0)*.86+.03).toFixed(3)),c:a>.7?"ok":"in",fill:1,w:3}],{w:380,d:44,h:180,ver:ST.map(s=>rx(s[1])),knobs:[(S.pf-60)/180,.5]}), n=part("knob","k",-230,90,{t:(S.pf-60)/180,w:86,d:86,h:62}), l=part("coil","l",-60,120), s=part("speaker","spk",150,110,{on:a>.25?1:0,w:84,d:54,h:100}); return {B:[b,n,l,s],W:[link(n,l,{turn:"x"}),link(l,s)],L:[...ST.map(([t,f],i)=>on(b,"s"+i,rx(f),i===1?-.12:1,t,{tone:i===k&&a>.7?"ok":"mute",dy:i===1?16:-24})),under(n,S.pf+" pF",{tone:"sun"}),under(s,a>.25?`${ST[k][0]} ${pct(a)}`:"지지직",{tone:a>.7?"ok":"mute"})]}; }},
        {n:"컴퓨터 박자",k:"직접 해보기",h:"수정의 박자를 몇십 배로 늘려요",legend:"화면 전체가 10억분의 2초예요. 아래 자는 빛이 한 박자에 가는 거리예요.",
         b:`<p>컴퓨터 칩은 <b>클럭</b>이라는 박자에 맞춰 움직여요. 수정에서 얻은 박자를 바탕으로 만든 1억 Hz쯤의 기준 박자를 칩 안의 회로가 몇십 배로 늘려 줘요.</p>`,
         c:S=>ctl(range("몇 배로 늘릴까요?","mu",S.mu,8,50,1,S.mu+"배","8배","50배"))+`<p>1억 × ${S.mu} = <b>${fix(S.mu/10,1)} GHz</b>. 한 박자가 ${fix(10/S.mu)} ns라서 그동안 빛도 <b>${fix(299.8/S.mu,1)} cm</b>밖에 못 가요.</p>`,
         r:`박자를 늘리는 회로를 PLL이라고 해요. 빠를수록 열이 많이 나서 무작정 올릴 수는 없어요.`,
         scene:S=>{ const n=S.mu/5, b=sc("scope",50,-110,[{v:smp(t=>sq(t*n)<.5?1:0,.18,.6,400),c:"out",w:3}],{w:350,d:44,h:160,knobs:[S.mu/50,.5]}), x=part("circuit3Xtal","x",-270,50,{bend:.7}), u=part("ic","u",-110,50,{text:`× ${S.mu}`,w:120,d:76,h:38,fs:26}), c=part("chip","cpu",70,50,{w:120,d:120,h:36,text:"CPU",fs:28,m:S.mu>40?"bad":"sun"}), L=299.8/S.mu*8, q=part("bar","ruler",-150+L/2,190,{w:L,d:26,h:12,m:"green"}); return {B:[b,x,u,c,q],W:[{...link(x,u),flow:go2(1.4,"sun",2)},{...link(u,c),flow:go2(.7,"acc",4)}],L:[above(x,"1억 Hz",{tone:"mute"}),under(c,fix(S.mu/10,1)+" GHz",{tone:S.mu>40?"bad":"sun"}),under(q,`빛이 가는 거리 ${fix(299.8/S.mu,1)} cm`)],V:[[-150,190,0],[150,190,0]]}; }}
      ]};
  })();

  /* ═════════ 만능 증폭기 ═════════ */
  const OPAMP=(()=>{
    const A0=[1e3,1e4,1e5,1e6], cl=a=>a/(1+a/10), RL=[1,10,100,1000], GS=[1,10,100,1000], SF=[1e3,2e4,2e5], GB=1e6;
    const inv=S=>S.rf/S.ri, buf=S=>S.b?3:3*RL[S.rl]/(RL[S.rl]+100), top=S=>S.kind?S.vs:S.vs-1.5, bw=S=>GB/GS[S.gi], act2=S=>GS[S.gi]/Math.hypot(1,SF[S.sf]/bw(S));
    const amp4=S=>[S.ma/10,S.mb/10], G=300, sig=S=>S.kg*2e-3*G, one=S=>S.kg*1e-3*G, HUM=5e-3*G;
    const point=(u,z)=>[300*u-150,150-300*u,z];
    const sg=v=>String(v).replace("-","−"), DIFF=S=>clip(S.du*.1,-12,12);
    return {id:"opamp",title:"만능 증폭기",sub:"두 입력의 차이만 보는 칩 하나로 키우고, 더하고, 지켜요.",legend:"값과 물결은 식으로 실제 계산했어요.",key:"연산 증폭기 오피앰프 OP amp 되먹임 피드백 반전 증폭 가산기 버퍼 레일 투 레일 계측 증폭기 로드셀",
      init:()=>({step:0,du:40,fb:0,a:2,rf:60,ri:20,ma:6,mb:4,b:0,rl:1,vs:5,kind:0,gi:1,sf:1,kg:2,two:0}),
      goals:[["차이만 크게 키우기",0],["되돌려서 정확하게",1],["뒤집어 키우기",2],["여러 신호 더하기",3],["약한 신호 지켜 주기",4],["낼 수 있는 한계",5],["센서 신호 키우기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["두 입력의 차이",sg(S.du)+" µV",0],["출력",sg(fix(DIFF(S),1))+" V",1]]; if(s===1) return [["칩의 힘",num(A0[S.a])+"배",0],["회로의 배율",S.fb?cl(A0[S.a]).toFixed(3)+"배":num(A0[S.a])+"배",1]]; if(s===2) return [["배율",`−${fix(inv(S),1)}배`,1],["출력 최고",fix(inv(S)*.5)+" V",0]]; if(s===3) return [["목소리",S.ma*10+"%",0],["피리",S.mb*10+"%",1]];
        if(s===4) return [["센서가 만든 전압","3 V",0],["받은 전압",fix(buf(S))+" V",1]]; if(s===5) return [["전원",S.vs+" V",0],["낼 수 있는 범위",`0~${fix(top(S),1)} V`,1]]; if(s===6) return [["버티는 빠르기",hz(bw(S)),0],["실제 배율",fix(act2(S),act2(S)<10?1:0)+"배",1]]; return [["물건",S.kg+" kg",0],["출력",S.two?fix(sig(S))+" V":`${fix(one(S))} ± ${fix(HUM,1)} V`,1]]; },
      steps:[
        {n:"차이 보기",k:"직접 해보기",h:"아주 작은 차이도 놓치지 않아요",legend:"칩의 힘이 10만 배이고 전원이 ±12 V인 이상적인 칩으로 계산했어요.",
         b:`<p>예민한 양팔저울을 떠올려요. <b>연산 증폭기</b>는 두 입력 가운데 어느 쪽이 높은지 보고 그 <b>차이를 10만 배쯤</b> 키워요. 100 µV는 1만분의 1 V예요.</p>`,
         c:S=>ctl(range("＋쪽이 −쪽보다 얼마나 높나요?","du",S.du,-200,200,20,sg(S.du)+" µV","−200 µV","200 µV"))+`<p>${S.du===0?"두 쪽이 똑같아서 출력이 <b>0 V</b>예요.":Math.abs(DIFF(S))>=12?`10만 배면 ${sg(S.du*.1)} V여야 하지만 전원이 모자라 <b>${sg(DIFF(S))} V</b>에서 멈췄어요.`:`${sg(S.du)} µV × 10만 = <b>${sg(fix(DIFF(S),1))} V</b>`}</p>`,
         r:`너무 예민해서 그냥 쓰면 거의 끝에서 끝으로 튀어요. 그래서 출력을 되돌려 달래며 써요.`,
         scene:S=>{ const u=opa(-20,0), m=part("knob","km",-240,-90,{t:.5,w:74,d:74,h:54}), q=part("knob","kq",-240,90,{t:.5+S.du/400,w:74,d:74,h:54}), v=DIFF(S), t=part("meter","mt",190,0,{text:fix(v,1)+" V",dial:.5+v/24,w:104,d:54,h:160,fs:21}); return {B:[u.B,m,q,t],W:[road([[-198,-90],[-130,-90],[-130,-30],u.m]),road([[-198,90],[-130,90],[-130,30],u.q]),road([u.out,[130,0]],{flow:v?go2(1.2,v>0?"sun":"acc"):null}),...u.W],L:[above(m,"− 쪽",{tone:"mute"}),under(q,`＋ 쪽${S.du?` (${S.du>0?"+":"−"}${Math.abs(S.du)} µV)`:""}`,{tone:"sun"}),u.L("10만 배"),under(t,Math.abs(v)>=12?"끝까지 갔어요":"출력",{tone:Math.abs(v)>=12?"bad":"mute"})]}; }},
        {n:"되돌려 주기",k:"직접 해보기",h:"칩이 들쭉날쭉해도 딱 10배",legend:"0.5 V를 넣었어요. 전원은 ±12 V예요.",
         b:`<p>칩마다 키우는 힘이 크게 달라요. 그런데 출력의 <b>10분의 1</b>을 −쪽으로 되돌리면, 칩은 두 입력이 거의 같아질 때까지만 키워요. 그래서 늘 10배쯤이 돼요.</p>`,
         c:S=>ctl(picks("되돌려 주는 길","fb",["없음","있음"],S.fb)+GAP+range("칩의 힘","a",S.a,0,3,1,num(A0[S.a])+"배","1,000배","100만 배"))+`<p>${S.fb?`힘이 ${num(A0[S.a])}배인데 회로는 <b>${cl(A0[S.a]).toFixed(3)}배</b>예요. ${S.a?"칩을 바꿔도 거의 그대로예요.":"힘이 작으면 조금 모자라요."}`:"0.5 V만 넣어도 출력이 <b>12 V에 붙어</b> 버려요. 칩을 바꿔도 소용없어요."}</p>`,
         r:`배율을 정하는 건 칩이 아니라 저항의 비율이에요. 저항은 정확하게 만들기 쉬워요.`,
         scene:S=>{ const u=opa(-60,40), v=S.fb?.5*cl(A0[S.a]):12, b=part("battery","in",-280,70,{h:84,w:52,d:52}), t=part("meter","mt",200,40,{text:v.toFixed(2)+" V",dial:v/12,w:104,d:54,h:160,fs:19}), R=S.fb?[part("resistor","rf",0,-90,{bands:bands(9000)}),part("resistor","rg",-240,-90,{bands:bands(1000)})]:[]; return {B:[u.B,b,t,...R],W:[road([[-250,70],u.q]),road([u.out,[140,40]],{flow:go2(1.2)}),...(S.fb?[road([[60,40],[100,40],[100,-90],[80,-90]],{flow:go2(1.6,"acc",1)}),road([[-80,-90],[-160,-90]],{flow:go2(1.6,"acc",1)}),road([[-140,-90],[-140,10],u.m]),road([[-320,-90],[-345,-90]],{tone:"mute"})]:[road([[-150,10],u.m],{tone:"mute"})]),...u.W],L:[under(b,"0.5 V"),u.L("힘 "+big(A0[S.a])+"배"),under(t,S.fb?"딱 알맞아요":"끝에 붙었어요",{tone:S.fb?"ok":"bad"}),...(S.fb?[above(R[0],"9 kΩ",{tone:"mute"}),above(R[1],"1 kΩ",{tone:"mute"})]:[])],V:[[-345,-90,0],[0,-90,50]]}; }},
        {n:"뒤집어 키우기",k:"직접 해보기",h:"위아래를 뒤집으며 키워요",legend:"노란 선은 입력(최고 0.5 V), 푸른 선은 출력이에요. 세로 한 칸은 2 V예요.",
         b:`<p>이번에는 신호를 저항을 거쳐 <b>−쪽</b>에 넣어요. 칩은 −쪽을 0 V로 붙잡으려고, 들어온 전류만큼 출력에서 빼 가요. 그래서 물결이 뒤집혀요.</p>`,
         c:S=>ctl(range("되돌리는 저항","rf",S.rf,10,100,10,S.rf+" kΩ","10 kΩ","100 kΩ")+pickN("들어오는 저항","ri",[10,20,50],S.ri," kΩ"))+`<p>−${S.rf} ÷ ${S.ri} = <b>−${fix(inv(S),1)}배</b>. ${inv(S)<1?"1보다 작으면 오히려 줄어들어요.":inv(S)===1?"크기는 같고 뒤집히기만 해요.":`0.5 V가 ${fix(inv(S)*.5)} V로 커졌어요.`}</p>`,
         r:`소리는 물결이 뒤집혀도 귀로 구별하기 어려워요. 그래서 소리 회로에서도 자주 써요.`,
         scene:S=>{ const s=smp(t=>.5*Math.sin(TAU*2*t),.5,1/12,160), g=smp(t=>-inv(S)*.5*Math.sin(TAU*2*t),.5,1/12,160), b=sc("scope",60,-120,[{v:g,c:"out",w:3.4},{v:s,c:"in",w:2.6}],{w:340,d:44,h:180,knobs:[S.rf/100,S.ri/50]}), u=opa(40,150), i=part("resistor","ri",-170,120,{bands:bands(S.ri*1e3)}), f=part("resistor","rf",40,30,{bands:bands(S.rf*1e3)}); return {B:[b,u.B,i,f],W:[road([[-320,120],[-250,120]],{flow:go2(1.4,"sun",1)}),road([[-90,120],u.m]),road([[-55,120],[-55,30],[-40,30]]),road([[120,30],[135,30],[135,150],u.out]),road([[135,150],[220,150]],{arrow:1}),road([[-90,180],u.q],{tone:"mute"}),...u.W],L:[above(i,S.ri+" kΩ",{tone:"sun"}),above(f,S.rf+" kΩ",{tone:"sun",dy:-22}),{id:"g0",x:-105,y:185,z:0,dy:12,text:"0 V",tone:"mute"}]}; }},
        {n:"더하기",k:"직접 해보기",h:"여러 소리를 한 줄로 합쳐요",legend:"출력은 뒤집혀 나오지만 보기 쉽게 바로 세워 그렸어요. 화면 전체가 0.02초예요.",
         b:`<p>−쪽에 들어오는 길을 여러 개 만들면 전류가 거기서 더해져요. 이게 <b>더하기 회로</b>예요. 노래방의 소리 섞는 기계가 이렇게 일해요.</p>`,
         c:S=>ctl(range("목소리 (200 Hz)","ma",S.ma,0,10,1,S.ma*10+"%","끔","크게")+range("피리 소리 (900 Hz)","mb",S.mb,0,10,1,S.mb*10+"%","끔","크게"))+`<p>${!S.ma&&!S.mb?"둘 다 껐어요. 출력이 평평해요.":!S.ma||!S.mb?"한 소리만 지나가요.":`두 물결이 순간마다 더해져서 최고 <b>${fix((S.ma+S.mb)/10,1)} V</b>까지 올라갈 수 있어요.`}</p>`,
         r:`길마다 저항이 따로 있어서 한쪽 손잡이를 돌려도 다른 쪽 크기는 거의 그대로예요.`,
         scene:S=>{ const [a,c]=amp4(S), b=sc("scope",70,-110,[{v:smp(t=>a*Math.sin(TAU*4*t)+c*Math.sin(TAU*18*t),.5,.23,320),c:"out"}],{w:340,d:44,h:180,knobs:[a,c]}), m=part("circuit3Mic","mic",-330,60,{on:S.ma?1:0}), p2=part("phone","ph",-330,170,{icon:"bell",h:92}), k=part("knob","ka",-190,60,{t:a}), q=part("knob","kb",-190,170,{t:c}), u=opa(-10,145), s=part("speaker","spk",170,145,{on:S.ma+S.mb?1:0,w:86,d:54,h:104}); return {B:[b,m,p2,k,q,u.B,s],W:[{...link(m,k),flow:S.ma?go2(1.4):null},{...link(p2,q),flow:S.mb?go2(1.4,"acc"):null},road([[-150,60],[-115,60],[-115,115],u.m]),road([[-150,170],[-115,170],[-115,115]]),road([u.out,[118,145]],{flow:S.ma+S.mb?go2(1.1):null}),...u.W],L:[above(m,"목소리",{tone:"mute"}),under(p2,"피리"),above(k,S.ma*10+"%",{tone:"sun"}),under(q,S.mb*10+"%",{tone:"sun"})]}; }},
        {n:"따라 하기",k:"직접 해보기",h:"크기는 그대로, 힘만 실어 줘요",legend:"센서 속에 100 kΩ이 숨어 있다고 보고 계산했어요.",
         b:`<p>약한 센서에 다음 회로를 바로 달면 전압이 <b>주저앉아요.</b> 출력을 −쪽에 그대로 되돌린 증폭기를 끼우면, 전류는 칩이 대신 내주고 전압은 그대로 따라 해요.</p>`,
         c:S=>ctl(picks("센서와 다음 회로 사이","b",["바로 잇기","증폭기 끼우기"],S.b)+GAP+range("다음 회로의 저항","rl",S.rl,0,3,1,ohm(RL[S.rl]*1e3),"1 kΩ","1 MΩ"))+`<p>${S.b?"무엇을 달아도 <b>3 V</b>가 그대로 전해져요.":`3 V × ${num(RL[S.rl])} ÷ ${num(RL[S.rl]+100)} = <b>${fix(buf(S))} V</b>. ${S.rl<3?"많이 주저앉았어요.":"저항이 커서 조금만 내려앉아요."}`}</p>`,
         r:`이런 회로를 버퍼라고 해요. 증폭기의 입력은 전류를 거의 끌어가지 않아요.`,
         scene:S=>{ const s=part("ic","sen",-260,0,{icon:"eye",m:"green",w:104,d:84,h:40}), r=part("resistor","rl",S.b?170:120,110,{bands:bands(RL[S.rl]*1e3)}), v=buf(S), t=part("meter","mt",220,-60,{text:fix(v)+" V",dial:v/3,w:100,d:52,h:150,fs:20}), u=opa(-40,-30), x=100; return {B:[s,r,t,...(S.b?[u.B]:[])],W:[...(S.b?[road([[-200,0],u.q],{flow:go2(3,"sun",1)}),road([u.out,[162,-30]],{flow:go2(1.1,"sun",3)}),road([[60,-30],[60,-125],[-125,-125],[-125,-60],u.m],{tone:"acc",flow:go2(2.4,"acc",1)}),road([[x,-30],[x,95],[120,95]]),...u.W]:[road([[-200,0],[20,0],[20,-60],[162,-60]],{flow:go2(2.6,v<1.5?"bad":"sun",1)}),road([[20,0],[20,110],[40,110]],{flow:go2(1.4,"bad",2)})])],L:[under(s,"약한 센서 3 V"),under(r,`다음 회로 ${ohm(RL[S.rl]*1e3)}`),above(t,v>2.9?"그대로예요":v>2.5?"거의 그대로":"주저앉음",{tone:v>2.5?"ok":"bad"}),...(S.b?[u.L("따라 하기")]:[])],V:[[-125,-125,0],[250,110,0]]}; }},
        {n:"전원 벽",k:"직접 해보기",h:"전원보다 높은 전압은 못 내요",legend:"물결은 전원의 가운데에서 위아래로 2 V씩 움직이려고 해요. 가는 선이 원래 가려던 물결이에요.",
         b:`<p>출력은 <b>0 V와 전원 전압 사이</b>를 벗어날 수 없어요. 게다가 흔한 칩은 위쪽 1.5 V쯤을 다 쓰지 못해요. 끝까지 쓰는 칩은 <b>레일 투 레일</b>이라고 불러요.</p>`,
         c:S=>{ const cut=S.vs/2+2>top(S)+1e-9, low=S.vs/2<2; return ctl(range("전원 전압","vs",S.vs,3,12,1,S.vs+" V","3 V","12 V")+picks("칩 고르기","kind",["흔한 칩","레일 투 레일"],S.kind))+`<p>${cut&&low?"위아래가 <b>모두 잘렸어요.</b> 전원이 너무 낮아요.":cut?`위쪽이 ${fix(top(S),1)} V에서 <b>잘렸어요.</b> ${S.kind?"전원을 올려 보세요.":"전원을 올리거나 칩을 바꿔 보세요."}`:"물결이 온전해요."}</p>`; },
         r:`전지 하나로 도는 3 V 기기에서는 이 1.5 V가 아주 커요. 그래서 끝까지 쓰는 칩을 골라요.`,
         scene:S=>{ const k=17, f=u=>S.vs/2+2*Math.sin(4*Math.PI*u), g=u=>clip(f(u),0,top(S)), B=seq(25,i=>{ const [x,y]=point(i/24,0); return {id:"q"+i,x:x-5,y:y-5,z:0,w:10,d:10,h:Math.max(1,g(i/24)*k),tone:(f(i/24)>top(S)+1e-9||f(i/24)<-1e-9?"bad":"acc")+" thin",...CYL}; }), u=part("ic","u",-110,-190,{text:S.kind?"끝까지":"흔한 칩",w:150,d:84,h:40,fs:24,z:Math.max(20,S.vs*k-50),m:S.kind?"green":"navy"}); return {B:[...B,u],W:[{p:[point(0,0),point(1,0)],tone:"bad"},{p:[point(0,S.vs*k),point(1,S.vs*k)],tone:"bad"},...(S.kind?[]:[{p:[point(0,top(S)*k),point(1,top(S)*k)],tone:"sun",over:1}]),{p:seq(97,i=>point(i/96,f(i/96)*k)),tone:"mute",over:1},{p:seq(97,i=>point(i/96,g(i/96)*k)),tone:"acc thick",over:1}],L:[{id:"rv",x:-176,y:176,z:S.vs*k,dy:-4,text:`전원 ${S.vs} V`,tone:"bad"},{id:"r0",x:-172,y:172,z:0,dy:0,text:"0 V",tone:"mute"},...(S.kind?[]:[{id:"tp",x:180,y:-180,z:top(S)*k,dy:0,text:`최고 ${fix(top(S),1)} V`,tone:"sun"}])],V:[point(0,212),point(1,0)]}; }},
        {n:"빠르기 한계",k:"직접 해보기",h:"많이 키울수록 굼떠져요",legend:"배율 × 빠르기가 100만 Hz인 칩이에요. 가로와 세로 모두 한 칸에 몇 배씩 커지는 눈금이에요.",
         b:`<p>칩에는 정해진 힘이 있어요. <b>배율 × 버틸 수 있는 빠르기</b>가 거의 일정해요. 크게 키우면 빠른 신호를 못 따라가요.</p>`,
         c:S=>{ const k=act2(S)/GS[S.gi]; return ctl(range("바라는 배율","gi",S.gi,0,3,1,num(GS[S.gi])+"배","1배","1,000배")+picks("신호의 빠르기","sf",["1 kHz","20 kHz","200 kHz"],S.sf))+`<p>100만 ÷ ${num(GS[S.gi])} = <b>${hz(bw(S))}</b>까지 버텨요. ${k>.95?"이 신호는 거뜬해요.":k>.6?"이 신호는 조금 줄어들어요.":`${hz(SF[S.sf])} 신호는 ${num(GS[S.gi])}배가 아니라 <b>${fix(act2(S),act2(S)<10?1:0)}배</b>에 그쳐요.`}</p>`; },
         r:`이 값을 이득 대역폭 곱(GBW)이라고 해요. 빠른 신호를 크게 키우려면 둘로 나눠 키워요.`,
         scene:S=>{ const y=v=>clip((Math.log10(v)+.6)/4,.01,.99), x=f=>(Math.log10(f)-2)/4, c=g=>seq(121,i=>+y(g/Math.hypot(1,10**(2+4*i/120)*g/GB)).toFixed(3)), b=sc("scope",20,-40,[...GS.filter((_,i)=>i!==S.gi).map(g=>({v:c(g),c:"dim",w:1.8})),{v:c(GS[S.gi]),c:"out",w:3.6}],{w:400,d:44,h:220,ver:[x(SF[S.sf])],knobs:[S.gi/3,S.sf/2]}), h=part("bar","want",-150,170,{w:46,d:46,h:12+S.gi*32,m:"steel",grow:1}), r=part("bar","real",-10,170,{w:46,d:46,h:Math.max(5,12+Math.log10(act2(S))*32),m:act2(S)/GS[S.gi]>.95?"green":act2(S)/GS[S.gi]>.6?"sun":"bad",grow:1}); return {B:[b,h,r],L:[on(b,"vf",x(SF[S.sf]),1,hz(SF[S.sf]),{tone:"sun",dy:-26}),under(h,`바란 ${num(GS[S.gi])}배`),under(r,`실제 ${fix(act2(S),act2(S)<10?1:0)}배`)],V:[[-10,170,115]]}; }},
        {n:"저울 만들기",k:"직접 해보기",h:"똑같이 섞인 잡음은 빼면 사라져요",legend:"화면 전체가 0.05초예요. 300배로 키웠고, 두 줄에 똑같이 있는 전압은 뺐다고 보고 계산했어요.",
         b:`<p>저울의 센서는 1 kg에 겨우 <b>2 mV</b>만 달라져요. 두 줄 중 하나는 오르고 하나는 내려가요. 벽에서 온 잡음 5 mV는 <b>두 줄에 똑같이</b> 섞여요.</p>`,
         c:S=>ctl(range("올린 물건","kg",S.kg,0,5,1,S.kg+" kg","비었음","5 kg")+picks("키우는 방법","two",["한 줄만 키우기","두 줄의 차이 키우기"],S.two))+`<p>${S.two?`잡음이 서로 지워졌어요. ${S.kg?`${S.kg*2} mV × 300 = <b>${fix(sig(S))} V</b>, 저울이 또렷해요.`:"빈 저울은 <b>0 V</b>예요."}`:`잡음도 300배가 돼서 <b>±1.5 V</b>로 출렁여요. ${S.kg<5?"물건보다 잡음이 더 커요.":"물건과 잡음의 크기가 똑같아요."}`}</p>`,
         r:`두 입력의 차이만 정확하게 키우는 증폭기를 계측 증폭기라고 해요. 체중계와 주방 저울에 들어 있어요.`,
         scene:S=>{ const V=S.two?()=>sig(S):t=>one(S)+HUM*Math.sin(TAU*3*t), b=sc("scope",110,-110,[{v:smp(V,.32,.18,200),c:S.two?"ok":"bad"}],{w:330,d:44,h:180,knobs:[.8,S.two]}), pl=part("pad","plate",-230,90,{w:150,d:130,h:16}), W=seq(S.kg,i=>part("pack","w"+i,-262+(i%2)*62,68+(Math.floor(i/2)%2)*50,{z:16+Math.floor(i/4)*32,w:48,d:42,h:32,text:"1kg",fs:15})), u=opa(10,100), t=part("meter","mt",200,100,{text:S.two?fix(sig(S))+" V":"~~~",dial:S.two?sig(S)/3:.5,w:96,d:50,h:140,fs:19}); return {B:[b,pl,...W,u.B,t],W:[S.two?road([[-148,70],u.m],{flow:go2(1.6,"acc",1)}):road([[-148,70],[-110,70]],{tone:"cut"}),road([[-148,130],u.q],{flow:go2(1.6,"sun",1)}),road([u.out,[146,100]],{flow:go2(1.2)}),...u.W],L:[under(pl,`저울 ${S.kg} kg`),u.L("300배"),under(t,S.two?"또렷해요":"출렁여요",{tone:S.two?"ok":"bad"})],V:[[-230,90,90]]}; }}
      ]};
  })();
  return [FILTER,OSC,OPAMP];
})();
