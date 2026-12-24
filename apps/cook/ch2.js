"use strict";
/* ═════════ 2장 고기와 달걀과 우유 ═════════
   새 부품: cook2Egg(달걀), cook2Pot(냄비·그릇), cook2Meat(고기 단면)
   레슨: EGG, MEAT_, STOCK, DAIRY, 그리고 KEEP["brown"], KEEP["sauce"]에 이어 붙인 단계 */
const [EGG,MEAT_,STOCK,DAIRY]=(()=>{

/* ───────── 도우미 ───────── */
const q=v=>v.toFixed(1), cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mx=(a,b,t)=>{ const A=hx(a),B=hx(b); t=cl(t); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join(""); };
const mn=s=>{ s=Math.round(s); const m=Math.floor(s/60), r=s%60; return m?`${m}분${r?" "+r+"초":""}`:`${r}초`; };
const hr=m=>m<60?m+"분":(m%60?`${Math.floor(m/60)}시간 ${m%60}분`:m/60+"시간");

/* ───────── 새 부품 ───────── */
// 달걀: cut이면 단면. wh 흰자, yk 노른자가 굳은 정도(0~1), dr 푸석한 정도, rg 푸른 테두리, sh 껍데기 색
const eggP=(a,b,rx,ry)=>`M${q(a)} ${q(b-ry)}C${q(a+rx*.62)} ${q(b-ry)} ${q(a+rx)} ${q(b-ry*.3)} ${q(a+rx)} ${q(b+ry*.2)}C${q(a+rx)} ${q(b+ry*.72)} ${q(a+rx*.55)} ${q(b+ry)} ${q(a)} ${q(b+ry)}C${q(a-rx*.55)} ${q(b+ry)} ${q(a-rx)} ${q(b+ry*.72)} ${q(a-rx)} ${q(b+ry*.2)}C${q(a-rx)} ${q(b-ry*.3)} ${q(a-rx*.62)} ${q(b-ry)} ${q(a)} ${q(b-ry)}Z`;
ART.cook2Egg=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2), [sa,sb]=P(w/2,d/2,0), ry=h*.46, rx=ry*.76, shell=o.sh||"#ead3b0";
  let s=`<ellipse class="n" cx="${q(sa+6)}" cy="${q(sb+3)}" rx="${q(rx*1.1)}" ry="${q(rx*.5)}" style="fill:rgba(20,30,50,.18)"/>`;
  if(!o.cut) return s+`<path d="${eggP(a,b,rx,ry)}" style="fill:${shell}"/><ellipse class="n" cx="${q(a-rx*.38)}" cy="${q(b-ry*.38)}" rx="${q(rx*.16)}" ry="${q(ry*.3)}" style="fill:rgba(255,255,255,.5)"/>`;
  const wh=o.wh??0, yk=o.yk??0, dr=o.dr??0, rg=o.rg??0, r=rx*.55, yy=b+ry*.08, yc=mx(mx("#ff9a14","#f6c744",yk),"#efe2a6",dr*.9);
  s+=`<path d="${eggP(a,b,rx,ry)}" style="fill:${shell}"/><path class="n" d="${eggP(a,b,rx*.9,ry*.92)}" style="fill:${mx("#d4e6f1","#fffaf0",wh)}"/><circle class="n" cx="${q(a)}" cy="${q(yy)}" r="${q(r)}" style="fill:${yc}"/>`;
  if(rg>0) s+=`<circle class="n" cx="${q(a)}" cy="${q(yy)}" r="${q(r-rg*r*.2)}" style="fill:none;stroke:#8c9f72;stroke-width:${q(rg*r*.4)}"/>`;
  if(yk<.5) s+=`<ellipse class="n" cx="${q(a-r*.35)}" cy="${q(yy-r*.4)}" rx="${q(r*.22)}" ry="${q(r*.14)}" style="fill:rgba(255,255,255,.55)"/>`;
  return s+`<circle class="n" cx="${q(a)}" cy="${q(yy)}" r="${q(r)}" style="fill:none;stroke:rgba(150,90,10,.4);stroke-width:1.2"/>`;
};
SIZE.cook2Egg=[64,64,92];

// 냄비와 그릇: lv 물 높이(0~1), lq 물 색, its 떠 있는 것들 [[종류,가로,세로,크기],…], fo 거품, bb 끓는 거품 수, sk 막, hd 0이면 손잡이 없음, mt 재질
const IC={egg:"#fbf4e6",bone:"#efe4cf",veg:"#e8924a",onion:"#e2b36a",kelp:"#2f5d46",meat:"#c4574f",fish:"#aebdcc",scum:"#d9d2bf",curd:"#fff6d8",fat:"#f4d67a",oil:"#f2c230",butter:"#f6d85a",ice:"#e9f6ff"};
ART.cook2Pot=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, x=w/2, y=d/2, rx=r*RX, ry=r*RY, [a,b0]=P(x,y,0), bt=b0-h, zl=3+(h-8)*cl(o.lv??.7), bl=b0-zl, lq=o.lq||"#8fc4ea", m=MAT[o.mt||"steel"];
  let s=`<ellipse class="n" cx="${q(a+8)}" cy="${q(b0+4)}" rx="${q(rx*1.05)}" ry="${q(ry*1.1)}" style="fill:rgba(20,30,50,.18)"/><ellipse class="n" cx="${q(a)}" cy="${q(bt)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:#4a566e"/>`;
  s+=`<ellipse cx="${q(a)}" cy="${q(bl)}" rx="${q(rx*.93)}" ry="${q(ry*.93)}" style="fill:${lq}"/><ellipse class="n" cx="${q(a-rx*.12)}" cy="${q(bl-ry*.1)}" rx="${q(rx*.6)}" ry="${q(ry*.55)}" style="fill:rgba(255,255,255,.16)"/>`;
  if(o.sk>0) s+=`<ellipse class="n" cx="${q(a)}" cy="${q(bl)}" rx="${q(rx*.88)}" ry="${q(ry*.88)}" style="fill:#ecd9a8;opacity:${q(cl(o.sk))}"/><path class="i" d="M${q(a-rx*.5)} ${q(bl)}q${q(rx*.25)} ${q(-ry*.3)} ${q(rx*.5)} 0t${q(rx*.5)} 0" style="fill:none;stroke:#c9b27a;stroke-width:1.6;opacity:${q(cl(o.sk))}"/>`;
  for(const [k,u,v,sc=1] of o.its||[]){ const ex=rx*.17*sc, ey=ry*.17*sc; s+=`<ellipse cx="${q(a+u*rx*.68)}" cy="${q(bl+v*ry*.68)}" rx="${q(ex)}" ry="${q(ey)}" style="fill:${IC[k]||"#ddd"}"/>`; }
  for(let i=0;i<Math.round((o.fo||0)*14);i++){ const t=i*2.4, k=Math.sqrt(((i*7)%13+.5)/13.5)*.85; s+=`<ellipse class="n" cx="${q(a+Math.cos(t)*rx*.88*k)}" cy="${q(bl+Math.sin(t)*ry*.88*k)}" rx="${q(rx*.13)}" ry="${q(ry*.13)}" style="fill:#fffdf6;opacity:.95"/>`; }
  for(let i=0;i<(o.bb||0);i++){ const t=i*2.1+1, k=Math.sqrt(((i*5)%11+.5)/11.5)*.8; s+=`<circle class="n" cx="${q(a+Math.cos(t)*rx*.85*k)}" cy="${q(bl+Math.sin(t)*ry*.85*k)}" r="2.6" style="fill:none;stroke:rgba(255,255,255,.95);stroke-width:1.5"/>`; }
  s+=`<path d="M${q(a-rx)} ${q(bt)}V${q(b0)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b0)}V${q(bt)}A${q(rx)} ${q(ry)} 0 0 1 ${q(a-rx)} ${q(bt)}Z" style="fill:${m[1]}"/><path class="n" d="M${q(a+rx*.25)} ${q(bt+ry*.9)}V${q(b0+ry*.96)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b0)}V${q(bt)}Z" style="fill:${m[2]};opacity:.55"/><ellipse cx="${q(a)}" cy="${q(bt)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:none"/>`;
  if(o.hd!==0) s+=cube(w-3,y-6,h*.6,11,12,6,m)+cube(-8,y-6,h*.6,11,12,6,m);
  return s;
};
SIZE.cook2Pot=[124,124,70];

// 고기 단면: ly 층마다 온도(수) 또는 색(글자), gr 결 줄, cz 써는 줄의 각도, cs 줄 간격, fat 비계, mb 마블링 수, cg 힘줄 수
const TS=[[5,"#c23b3b"],[45,"#cc4747"],[55,"#d9605f"],[62,"#e3837d"],[68,"#dba08e"],[75,"#c8a98a"],[90,"#b48f6c"],[135,"#734422"]];
const tc=T=>{ if(T<=TS[0][0]) return TS[0][1]; for(let i=1;i<TS.length;i++) if(T<=TS[i][0]) return mx(TS[i-1][1],TS[i][1],(T-TS[i-1][0])/(TS[i][0]-TS[i-1][0])); return TS.at(-1)[1]; };
ART.cook2Meat=(w,d,h,o)=>{
  const ly=o.ly, n=ly?ly.length:0, col=v=>typeof v==="string"?v:tc(v), top=n?col(ly[n-1]):(o.top||"#d9605f"), sh=c=>mx(c,"#4a1010",.22), sr=c=>mx(c,"#2a0808",.38);
  let s=cube(0,0,0,w,d,h,[top,sh(top),sr(top)]);
  for(let i=0;i<n;i++){ const c=col(ly[i]), z0=h*i/n, hh=h/n+.4; s+=onF(0,z0,w,hh,d,c)+onR(0,z0,d,hh,w,sr(c)); }
  if(o.gr){ for(let i=1;i<6;i++) s+=line([[4,d*i/6,h],[w-4,d*i/6,h]],"rgba(90,20,20,.3)",1.3); if(!n) for(let i=1;i<4;i++) s+=line([[4,d,h*i/4],[w-4,d,h*i/4]],"rgba(90,20,20,.25)",1.2); }
  if(o.fat) s+=onT(0,d-11,w,11,h,"#fbf0d8")+onF(0,h-9,w,9,d,"#f7e8c8");
  for(let i=0;i<(o.mb||0);i++) s+=onF(w*.08+((i*53)%100)/100*w*.78,h*.12+((i*29)%70)/100*h*.72,10,2.8,d,"rgba(255,244,226,.85)");
  for(let i=0;i<(o.cg||0);i++){ const x=w*.06+((i*47)%100)/100*w*.8, z=h*.1+((i*31)%60)/100*h*.55; s+=line([[x,d,z],[x+9,d,z+h*.22]],"rgba(246,232,205,.95)",1.8); }
  if(o.cz!==undefined){
    const t=o.cz*Math.PI/180, dx=Math.cos(t), dy=Math.sin(t), nx=-dy, ny=dx, sp=o.cs||24, R=Math.hypot(w,d)/2, K=Math.floor(R/sp);
    for(let k=-K;k<=K;k++){ const px=w/2+nx*k*sp, py=d/2+ny*k*sp; let t0=-1e9, t1=1e9;
      for(const [p,dd,lo,hi] of [[px,dx,4,w-4],[py,dy,4,d-4]]){ if(Math.abs(dd)<1e-9){ if(p<lo||p>hi){ t0=1; t1=0; } } else { let u=(lo-p)/dd, v=(hi-p)/dd; if(u>v) [u,v]=[v,u]; t0=Math.max(t0,u); t1=Math.min(t1,v); } }
      if(t0<t1) s+=line([[px+dx*t0,py+dy*t0,h],[px+dx*t1,py+dy*t1,h]],"#fff4df",2.2); }
  }
  return s;
};
SIZE.cook2Meat=[150,96,44];

const pot=(id,x,y,o={})=>part("cook2Pot",id,x,y,o), egg=(id,x,y,o={})=>part("cook2Egg",id,x,y,o), meat=(id,x,y,o={})=>part("cook2Meat",id,x,y,o);

/* ═════════ 달걀 ═════════ */
const EGG=(()=>{
  const MS=[48,56,64,72], SZ=["중란","대란","특란","왕란"], SZL=SZ.map((s,i)=>`${s} ${MS[i]}g`), tau=m=>225*(m/56)**(2/3);
  // 공 모양 달걀의 속 온도: 겉이 100도, 처음 5도. 반지름 비율 r(0은 가운데). 시간은 초.
  const th=(r,t,m)=>{ const x=t/tau(m); let s=0; for(let n=1;n<40;n++) s+=2*(n%2?1:-1)*(r<1e-6?1:Math.sin(n*Math.PI*r)/(n*Math.PI*r))*Math.exp(-n*n*x); return 100-95*s; };
  const wf=T=>cl((T-62)/18), yf=T=>cl((T-65)/5), dry=T=>cl((T-78)/12), yc=(t,m)=>th(0,t,m), wm=(t,m)=>th(.85,t,m);
  const look=(t,m,o={})=>({cut:1,wh:wf(wm(t,m)),yk:yf(yc(t,m)),dr:dry(yc(t,m)),...o});
  const TG=[["흐르는 노른자",63],["반숙",68],["촉촉한 완숙",75],["푹 익은 완숙",85]], SH=["흐르는","반숙","촉촉 완숙","푸석 완숙"];
  const need=(g,m)=>{ for(let t=60;t<1800;t+=10) if(yc(t,m)>=g) return t; return 1800; };
  const ph=d=>9.2-1.6*Math.exp(-d/6), stick=d=>cl((9-ph(d))/1.4);
  const VM=[7,1.8,6], TC=[2.2,1.2,3], foam=(t,k)=>{ let v=1+(VM[k]-1)*(1-Math.exp(-t/TC[k])); if(k===0&&t>5) v*=cl(1-(t-5)*.18,.45,1); return v; };
  const PR=[11,13,16], FT=[0,10,27], TY=["흰자","전란","노른자"], gel=(k,r)=>Math.round((PR[k]/(1+r)/13)**2*100);
  const ring=(t,ice)=>{ let m=0; for(let s=0;s<=t*60;s+=10) if(th(.69,s,56)>=85) m+=10/60; return Math.min(2.5,.25*(m+(ice?0:2))); };
  return {id:"egg",title:"달걀이 익는 온도",sub:"흰자와 노른자가 따로 굳는 온도를 따라가요.",legend:SIM,key:"달걀 흰자 노른자 단백질 응고 반숙 완숙 온천달걀 거품 머랭 황화철 껍데기",
    init:()=>({step:0,T:65,sz:1,tm:6,tg:1,age:3,wt:2,fm:0,ty:1,wr:100,bt:12}), enter:()=>{}, acts:{},
    goals:[["흰자와 노른자의 굳는 온도",0],["크기별 삶는 시간",1],["반숙과 완숙 맞추기",2],["껍데기가 잘 벗겨지는 때",3],["거품이 서는 까닭",4],["달걀 속 단백질과 기름",5],["푸른 테두리가 생기는 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["물 온도",S.T+"도",1],["흰자 굳음",Math.round(wf(S.T)*100)+"%",1],["노른자 굳음",Math.round(yf(S.T)*100)+"%",1]];
      if(s===1){ const t=S.tm*60, m=MS[S.sz]; return [["노른자 가운데",Math.round(yc(t,m))+"도",1],["흰자",Math.round(wm(t,m))+"도",0],["삶은 시간",mn(t),0]]; }
      if(s===2) return [["고른 노른자",TG[S.tg][0],1],["삶는 시간",mn(need(TG[S.tg][1],MS[S.sz])),1]];
      if(s===3) return [["달걀 나이",S.age+"일",1],["흰자 pH","약 "+ph(S.age).toFixed(1),1],["막에 붙는 정도",Math.round(stick(S.age)*100)+"%",1]];
      if(s===4) return [["젓은 시간",mn(S.wt*60),1],["거품 부피",num1(Math.round(foam(S.wt,S.fm)*10)/10)+"배",1]];
      if(s===5) return [["단백질",num1(PR[S.ty]/(1+S.wr/100))+"%",1],["지방",num1(FT[S.ty]/(1+S.wr/100))+"%",1]];
      return [["삶은 시간",S.bt+"분",1],["찬물에 식히면",ring(S.bt,1).toFixed(1)+"mm",1],["그냥 두면",ring(S.bt,0).toFixed(1)+"mm",1]]; },
    steps:[
      {n:"굳는 온도",k:"직접 해보기",h:"흰자와 노른자는 따로 굳어요",legend:"굳는 온도는 약 값이에요. 그 온도에 오래 두었을 때를 보여 줘요.",
       b:`<p>달걀 속 단백질은 열을 받으면 풀어졌다가 서로 엉켜 굳어요. 흰자와 노른자는 <b>굳는 온도가 달라요.</b></p>`,
       c:S=>{ const w=wf(S.T), y=yf(S.T); return ctl(range("물 온도","T",S.T,50,90,1,S.T+"도","미지근","뜨거움"))+`<p>${w<.05&&y<.05?"둘 다 아직 말랑해요.":y<.05?"흰자가 굳기 시작했어요. 노른자는 그대로예요.":y<1?"노른자가 걸쭉해지고 있어요. 흰자는 아직 많이 말랑해요.":w<.9?`노른자는 다 굳었는데 흰자는 ${Math.round(w*100)}%만 굳었어요.`:"둘 다 단단히 굳었어요."}</p>`; },
       r:`온천 달걀은 약 65~70도 물에 오래 두어서, 노른자만 굳고 흰자는 말랑해요.`,
       scene:S=>{ const w=wf(S.T), y=yf(S.T), e=egg("e",-250,0,{w:100,d:100,h:150,...look(0,56,{wh:w,yk:y,dr:dry(S.T)})}), bs=[["물 온도",S.T,"bad",(S.T-40)*2.4],["흰자",w,"steel",6+w*120],["노른자",y,"sun",6+y*120]].map(([t,v,m,h],i)=>({...part("bar","b"+i,-60+i*160,0,{w:56,d:56,h:Math.max(6,h),m,grow:1}),t,v})); return {B:[e,...bs],L:[under(e,"자른 단면",{tone:"mute"}),above(bs[0],`물 ${S.T}도`,{tone:"sun"}),under(bs[1],`흰자 ${Math.round(w*100)}%`),under(bs[2],`노른자 ${Math.round(y*100)}%`,{dy:34})],V:[[330,0,0]]}; }},
      {n:"삶는 시간",k:"직접 해보기",h:"크기가 클수록 더 걸려요",legend:"달걀을 공으로 보고 계산한 어림값이에요. 냉장고에서 꺼낸 5도 달걀을 끓는 물에 넣어요.",
       b:`<p>열은 껍데기에서 속으로 천천히 들어가요. 달걀이 클수록 가운데까지 더 오래 걸려요.</p>`,
       c:S=>{ const t=S.tm*60, m=MS[S.sz], y=yf(yc(t,m)); return ctl(picks("달걀 크기","sz",SZL,S.sz)+GAP+range("삶는 시간","tm",S.tm,2,14,.5,mn(t),"2분","14분"))+`<p>가운데가 <b>${Math.round(yc(t,m))}도</b>예요. ${y<.05?"노른자는 아직 흘러요.":y<1?"노른자가 반쯤 굳었어요.":dry(yc(t,m))<.1?"노른자가 촉촉하게 굳었어요.":"노른자가 푸석하게 굳었어요."}</p>`; },
       r:`실제로는 물 양과 처음 온도에 따라 1~2분쯤 달라져요. 한 번 잘라 보세요.`,
       scene:S=>{ const t=S.tm*60, m=MS[S.sz], p=pot("pt",-240,0,{lv:.8,bb:7,its:[["egg",-.4,.1],["egg",.15,-.25],["egg",.3,.3]]}), e=egg("e",-10,0,{w:80+S.sz*8,d:80+S.sz*8,h:112+S.sz*14,...look(t,m)}), c=part("clock","ck",220,0,{t:S.tm/14}); return {B:[p,e,c],L:[under(p,"끓는 물 100도",{tone:"mute"}),above(e,`가운데 ${Math.round(yc(t,m))}도`,{tone:"sun"}),under(e,SZ[S.sz]+" 단면",{tone:"mute"}),under(c,mn(t))],W:[{...link(p,e),arrow:1}]}; }},
      {n:"반숙과 완숙",k:"직접 해보기",h:"원하는 노른자를 골라 봐요",legend:"노른자 가운데가 그 온도가 될 때까지 삶는 시간이에요.",
       b:`<p>반숙과 완숙은 <b>노른자 가운데 온도</b>의 차이예요. 단면을 눌러 골라 봐요.</p>`,
       c:S=>ctl(picks("원하는 노른자","tg",TG.map(g=>g[0]),S.tg)+GAP+picks("달걀 크기","sz",SZL,S.sz))+`<p>${SZ[S.sz]}은 끓는 물에 <b>${mn(need(TG[S.tg][1],MS[S.sz]))}</b> 삶아요. ${["노른자가 소스처럼 흘러요.","가장자리는 굳고 가운데는 크림 같아요.","노른자 전체가 촉촉하게 굳어요.","노른자가 푸석하고 잘 부서져요."][S.tg]}</p>`,
       r:`1분만 달라도 모양이 달라져요. 타이머를 써요.`,
       scene:S=>{ const m=MS[S.sz], B=TG.map(([n,g],i)=>egg("e"+i,-240+i*160,0,{w:78,d:78,h:112,...look(need(g,m),m,{sh:i===S.tg?"#f2c46d":"#ead3b0"}),hit:["tg",i]})); return {B,L:[...B.map((b,i)=>above(b,SH[i],{tone:i===S.tg?"sun":"mute"})),...B.map((b,i)=>under(b,mn(need(TG[i][1],m)),{tone:i===S.tg?"":"mute"}))]}; }},
      {n:"껍데기",k:"직접 해보기",h:"껍데기가 잘 벗겨지는 때는 언제일까요?",legend:"흰자의 pH와 붙는 정도는 알려진 경향을 단순하게 그린 예시 값이에요.",
       b:`<p>갓 낳은 달걀은 흰자가 껍데기 속 막에 잘 붙어요. 며칠 두면 이산화탄소가 빠져나가 흰자의 <b>pH</b>가 올라가고 덜 붙어요.</p>`,
       c:S=>{ const s=stick(S.age); return ctl(range("달걀 나이","age",S.age,0,21,1,S.age+"일","갓 낳음","3주"))+`<p>흰자 pH는 약 ${ph(S.age).toFixed(1)}이에요. ${s>.5?"껍데기와 함께 흰자가 뜯겨 나오기 쉬워요.":s>.2?"그럭저럭 벗겨져요.":"깔끔하게 벗겨져요."}</p>`; },
       r:`삶은 뒤 찬물에 식히면 더 잘 벗겨진다고 알려져 있어요. 갓 산 달걀은 며칠 두었다가 삶아도 돼요.`,
       scene:S=>{ const v=seq(22,i=>stick(i)*100), B=chart(v,{sp:22,w:17,d:56,unit:1.5,id:"ag",lag:10,tone:i=>i===S.age?"sun":v[i]>50?"bad":"acc"}); return {B,L:[above(B[S.age],`${S.age}일 ${Math.round(v[S.age])}%`,{tone:"sun"}),...(S.age>=6?[under(B[0],"갓 낳은 날",{tone:"mute"})]:[]),...(Math.abs(S.age-7)>=6?[under(B[7],"1주",{tone:"mute"})]:[]),...(S.age<=15?[under(B[21],"3주",{tone:"mute"})]:[])]}; }},
      {n:"거품 올리기",k:"직접 해보기",h:"흰자를 저으면 왜 거품이 설까요?",legend:"거품 부피는 예시 값이에요. 흰자 두 개, 손으로 힘껏 젓는다고 보았어요.",
       b:`<p>흰자를 저으면 단백질이 펴지며 공기 방울 둘레에 그물을 쳐요. 그물이 방울을 붙잡아 <b>거품</b>이 서요.</p>`,
       c:S=>{ const v=foam(S.wt,S.fm); return ctl(picks("흰자 상태","fm",["흰자만","노른자 한 방울","설탕 넣기"],S.fm)+GAP+range("젓는 시간","wt",S.wt,0,8,.5,mn(S.wt*60),"바로","8분"))+`<p>${S.fm===1?"기름기가 그물을 끊어서 거품이 거의 안 올라와요.":S.wt<.7?"큰 거품이 겨우 떠 있어요.":v<2.5?"뽀얀 거품이 생기고 있어요.":v<5?"뿔이 서지만 끝이 휘어져요.":S.fm===0&&S.wt>5?"너무 저었어요. 푸석푸석 갈라지고 물이 빠져요.":"단단한 뿔이 서요. 머랭을 만들 수 있어요."}</p>`; },
       r:`기름기는 거품의 적이에요. 그릇에 기름이나 노른자가 묻어 있으면 잘 안 올라와요.`,
       scene:S=>{ const v=foam(S.wt,S.fm), over=S.fm===0&&S.wt>5, b=pot("bw",-140,0,{w:150,d:150,h:64,mt:"white",hd:0,lv:.28+.62*cl(v/7),lq:over?"#efe5c4":"#fffbee",fo:cl((v-1)/5)}), ch=chart(seq(9,i=>foam(i,S.fm)),{x:60,sp:30,w:22,d:50,unit:22,id:"fv",lag:10,tone:i=>i===Math.round(S.wt)?"sun":"acc"}); return {B:[b,...ch],L:[above(b,`부피 ${num1(Math.round(v*10)/10)}배`,{tone:"sun",dy:-30}),under(b,"흰자 그릇",{tone:"mute"}),under(ch[0],"0분",{tone:"mute"}),under(ch[8],"8분",{tone:"mute"})]}; }},
      {n:"노른자 힘",k:"직접 해보기",h:"달걀 속 단백질과 기름",legend:"성분은 반올림한 값이에요. 단단함은 단백질 농도의 제곱에 비례한다고 본 어림값이에요.",
       b:`<p>굳는 힘은 단백질 양에서 나와요. 흰자는 단백질이, 노른자는 단백질과 <b>기름</b>이 많아요.</p>`,
       c:S=>{ const r=S.wr/100, g=gel(S.ty,r); return ctl(picks("무엇을 풀까요?","ty",TY,S.ty)+GAP+range("섞은 물","wr",S.wr,0,200,10,S.wr+"%","그대로","두 배"))+`<p>${g>=70?"탱탱하게 굳어요. 달걀말이처럼 단단해요.":g>=20?"푸딩이나 찜처럼 부드럽게 서요.":g>=6?"흔들흔들 부들부들해요.":"거의 국물이에요. 달걀국처럼 풀어져요."}</p>`; },
       r:`노른자 속 레시틴은 물과 기름을 묶는 유화제예요. 마요네즈가 갈라지지 않게 잡아 줘요.`,
       scene:S=>{ const r=S.wr/100, k=S.ty, pr=PR[k]/(1+r), ft=FT[k]/(1+r), g=gel(k,r), b=pot("bw",-210,0,{w:130,d:130,h:60,mt:"white",hd:0,lv:.3+.4*cl(r/2.2),lq:["#f3f6f4","#f7d56a","#f2a81d"][k]}), bs=[["단백질",pr*8,"violet",num1(Math.round(pr*10)/10)+"%"],["지방",ft*5,"sun",num1(Math.round(ft*10)/10)+"%"],["단단함",cl(g/150)*150,"acc",g]].map(([t,h,m,l],i)=>({...part("bar","b"+i,0+i*120,0,{w:56,d:56,h:Math.max(5,h),m,grow:1}),l,t})); return {B:[b,...bs],L:[under(b,TY[k]+(r?" + 물":""),{tone:"mute"}),...bs.map(x=>above(x,`${x.t} ${x.l}`))],V:[[300,0,0]]}; }},
      {n:"푸른 테두리",k:"직접 해보기",h:"노른자 둘레가 회녹색이 되는 까닭",legend:"테두리 두께는 예시 값이에요. 대란을 끓는 물에 삶는다고 보았어요.",
       b:`<p>흰자의 황과 노른자의 철이 만나면 회녹색 <b>황화철</b>이 생겨요. 오래 삶을수록, 뜨거운 채 둘수록 많아요. 먹어도 해롭지 않아요.</p>`,
       c:S=>ctl(range("삶은 시간","bt",S.bt,8,24,1,S.bt+"분","8분","24분"))+`<p>${S.bt}분 삶으면 찬물에 식힌 달걀은 <b>${ring(S.bt,1).toFixed(1)}mm</b>, 그냥 둔 달걀은 <b>${ring(S.bt,0).toFixed(1)}mm</b>예요.</p>`,
       r:`찬물에 바로 담그면 덜 생겨요. 오래 삶은 달걀은 황 냄새도 더 강해요.`,
       scene:S=>{ const d=dry(yc(S.bt*60,56)), A=egg("a",-130,0,{w:96,d:96,h:140,cut:1,wh:1,yk:1,dr:d,rg:ring(S.bt,0)/2.5}), B2=egg("b",130,0,{w:96,d:96,h:140,cut:1,wh:1,yk:1,dr:d,rg:ring(S.bt,1)/2.5}); return {B:[A,B2],L:[above(A,`${ring(S.bt,0).toFixed(1)}mm`,{tone:"bad"}),under(A,"그냥 두었어요",{tone:"mute"}),above(B2,`${ring(S.bt,1).toFixed(1)}mm`,{tone:"ok"}),under(B2,"찬물에 식혔어요",{tone:"mute"})]}; }}
    ]};
})();

/* ═════════ 기존 brown: 팬에 한꺼번에 ═════════ */
{
  const PAN=900, MT=3.4, T0=220, PW=800, TOT=600, tmp=m=>(PAN*T0+MT*m*5)/(PAN+MT*m), rec=m=>(T0-tmp(m))*(PAN+MT*m)/PW;
  more(KEEP["brown"],{init:{amt:300},goals:[["고기를 나눠 굽는 이유",0]],steps:[
    {n:"한꺼번에",k:"직접 해보기",h:"팬에 한꺼번에 넣으면 어떻게 될까요?",legend:"2kg 무쇠 팬 220도에 5도 고기를 넣어 섞는 단순한 열 계산이에요.",
     b:`<p>차가운 고기를 한꺼번에 넣으면 팬의 열이 고기를 데우는 데 다 쓰여요. 팬이 식고 고기에서 물이 나와 <b>삶는 꼴</b>이 돼요.</p>`,
     c:S=>{ const T=tmp(S.amt); return ctl(range("한 번에 넣는 고기","amt",S.amt,50,600,50,S.amt+"g","조금","한꺼번에"))+`<p>넣자마자 팬이 <b>${Math.round(T)}도</b>로 식어요. ${T>=140?"갈색 반응이 일어날 만큼 뜨거워요.":T>=100?"물이 끓어 갈색이 느려요.":"물이 고여 고기가 삶아져요."} ${TOT}g을 구우려면 <b>${Math.ceil(TOT/S.amt)}번</b>에 나눠요.</p>`; },
     r:`팬을 충분히 달구고, 고기 사이를 띄우고, 나눠 구워요. 고기를 실온에 잠깐 두면 조금 도움이 돼요.`,
     hud:S=>[["넣은 고기",S.amt+"g",1],["식은 팬",Math.round(tmp(S.amt))+"도",1],["회복 시간",mn(rec(S.amt)),0]],
     scene:S=>{ const T=tmp(S.amt), n=Math.round(S.amt/50), ok=T>=140, B=[{id:"pan",x:-300,y:-130,z:0,w:260,d:260,h:16,...CYL,tone:"dark"},{id:"pah",x:-60,y:-8,z:6,w:90,d:16,h:8,tone:"dark"}];
       if(T<110) B.push({id:"wt",x:-170-(40+S.amt*.1),y:-(40+S.amt*.1),z:16,w:(40+S.amt*.1)*2,d:(40+S.amt*.1)*2,h:3,...CYL,tone:"acc thin"});
       seq(n,i=>B.push({id:"m"+i,x:-300+52+(i%4)*52,y:-130+46+Math.floor(i/4)*52,z:16,w:44,d:40,h:14,tone:ok?"sun":"",delay:i*20}));
       B.push({id:"tb",x:150,y:-30,z:0,w:56,d:56,h:T*.8,tone:ok?"sun":T>=100?"":"bad",grow:1});
       return {B,L:[under(B.at(-1),`${Math.round(T)}도`,{tone:ok?"sun":"bad"}),{id:"mk",x:262,y:-45,z:112,dy:30,text:"갈색은 140도부터",tone:"mute"},under(B[0],T>=110?"고기가 갈색이 돼요":"고기가 삶아져요",{tone:ok?"ok":"bad"})],W:[{p:[[130,-45,112],[230,-45,112]],tone:"mute"}],V:[[260,0,0]]}; }}
  ]});
}

/* ═════════ 기존 sauce: 갈라진 소스 되살리기 ═════════ */
{
  const BASE=[[0,0],[1,8],[1,23]], BN=["아무것도 없이","노른자 1개","노른자와 물 한 숟가락"], SP=[[-.4,-.2],[.3,.1],[-.1,.4],[.5,-.3],[-.5,.3],[.1,-.5]];
  // 깨끗한 그릇에 갈라진 소스 200mL(기름 60%)를 조금씩 부어요. 한 번에 섞이는 기름은 최대 9mL, 기름 비율은 74%까지.
  const resc=S=>{ const [E,W0]=BASE[S.rb], cap=9*E; let W=W0, O=0, F=0, rem=200; while(rem>1e-9){ const a=Math.min(S.pr,rem); rem-=a; W+=a*.4; F+=a*.6; const mv=Math.min(F,cap,Math.max(0,2.85*W-O)); O+=mv; F-=mv; } return {O,F,W}; };
  more(KEEP["sauce"],{init:{rb:0,pr:10},goals:[["갈라진 소스 되살리기",0]],steps:[
    {n:"되살리기",k:"직접 해보기",h:"갈라진 소스를 되살려요",legend:"갈라진 소스 200mL(기름 60%)를 붓는 모형이에요. 한 번에 섞이는 기름은 9mL로 보았어요.",
     b:`<p>갈라진 소스는 그대로 저어도 안 돌아와요. <b>깨끗한 그릇</b>에 유화제를 먼저 두고, 갈라진 소스를 조금씩 부어 다시 섞어요.</p>`,
     c:S=>{ const a=resc(S); return ctl(picks("깨끗한 그릇에 먼저","rb",BN,S.rb)+GAP+range("한 번에 붓는 양","pr",S.pr,2,20,2,S.pr+"mL","조금씩","콸콸"))+`<p>${a.F<1?"곱게 섞였어요. 소스가 되살아났어요.":S.rb===0?"유화제가 없어서 기름이 하나도 안 섞여요.":`기름 <b>${Math.round(a.F)}mL</b>가 따로 떠 있어요. 붓는 양을 줄여요.`}</p>`; },
     r:`물 한 숟가락을 더하면 더 안정돼요. 분리된 마요네즈도 같은 방법으로 살려요.`,
     hud:S=>{ const a=resc(S); return [["섞인 기름",Math.round(a.O)+"mL",1],["따로 뜬 기름",Math.round(a.F)+"mL",1]]; },
     scene:S=>{ const a=resc(S), n=Math.min(6,Math.ceil(a.F/15)), b=pot("bw",-150,0,{w:150,d:150,h:64,mt:"white",hd:0,lv:.55,lq:mx("#f6e7b0","#d9c58a",cl(a.F/60)),its:SP.slice(0,n).map(([u,v])=>["oil",u,v,1.5])}), bs=[["섞인 기름",a.O,"sun"],["따로 뜬 기름",a.F,"bad"],["물",a.W,"acc"]].map(([t,v,m],i)=>({...part("bar","b"+i,50+i*115,0,{w:56,d:56,h:Math.max(4,v*1.2),m,grow:1}),t,v})); return {B:[b,...bs],L:[under(b,"깨끗한 그릇",{tone:"mute"}),...bs.map((x,i)=>(i%2?under:above)(x,`${x.t} ${Math.round(x.v)}mL`,{tone:x.t==="따로 뜬 기름"&&x.v>=1?"bad":"mute"}))],V:[[300,0,0]]}; }}
  ]});
}

/* ═════════ 질긴 고기와 부드러운 고기 ═════════ */
const MEAT_=(()=>{
  const AN=[10,45,90], AL=["결과 거의 나란히","비스듬히","결과 수직으로"], AS=["나란히","비스듬히","수직"], len=i=>Math.min(100,5/Math.sin(AN[i]*Math.PI/180));
  const zone=T=>T<50?0:T<60?1:T<70?2:T<80?3:4, ZN=["날것이에요","근섬유가 조여들어요","콜라겐이 오그라들어요","근섬유가 굳어 퍽퍽해요","젤라틴이 생기기 시작해요"];
  const half=T=>24*2**(-(T-70)/5), conv=(T,h)=>1-2**(-h/half(T)), depth=h=>2*Math.sqrt(3e-10*h*3600)*1000;
  const tmid=l=>l*l/(9.8696*1.4e-7)*Math.log(4/Math.PI*155/97);
  const CU=[["안심",0,0],["등심",1,1],["삼겹살",1,3],["양지·사태",3,1],["닭가슴살",0,0],["닭다리",1,2]], LV=["거의 없음","조금","보통","많음"], tender=(c,md)=>md?cl(20+25*c[1]+12*c[2],0,100):cl(100-30*c[1],0,100);
  const SF=[["소·돼지 덩어리",63],["다진 고기",71],["닭·오리고기",74]];
  return {id:"meat",title:"질긴 고기와 부드러운 고기",sub:"고기의 결, 콜라겐, 열이 부드러움을 정해요.",legend:SIM,key:"고기 근섬유 결 콜라겐 젤라틴 소금물 브라인 두드리기 칼집 부위 안심 사태 안전 속 온도 날고기",
    init:()=>({step:0,cu:1,mt:55,bt:90,bh:3,sh:6,th:3,kj:0,pc:1,md:0,sf:0,cf:58}), enter:()=>{}, acts:{},
    goals:[["결을 보고 써는 방향",0],["온도마다 달라지는 단백질",1],["콜라겐이 젤라틴이 되는 시간",2],["소금이 스며드는 깊이",3],["두께와 익는 시간",4],["부위에 맞는 요리법",5],["안전한 속 온도",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["자르는 각도",AN[S.cu]+"도",1],["섬유 조각 길이",num1(Math.round(len(S.cu)*10)/10)+"mm",1]];
      if(s===1) return [["고기 속 온도",S.mt+"도",1],["변하는 것",ZN[zone(S.mt)],1]];
      if(s===2) return [["젤라틴이 된 콜라겐",Math.round(conv(S.bt,S.bh)*100)+"%",1],["반이 되는 시간",hr(Math.round(half(S.bt)*60)),0]];
      if(s===3) return [["절인 시간",hr(S.sh*60),1],["소금이 든 깊이",Math.round(depth(S.sh))+"mm",1]];
      if(s===4) return [["두께",S.th+"cm",1],["속 63도까지",mn(tmid(S.th/100)),1]];
      if(s===5){ const c=CU[S.pc]; return [["콜라겐",LV[c[1]],1],["지방",LV[c[2]],1],["부드러운 정도",Math.round(tender(c,S.md))+"점",1]]; }
      return [["고른 고기",SF[S.sf][0],1],["안전한 속 온도",SF[S.sf][1]+"도 이상",1],["지금 속 온도",S.cf+"도",0]]; },
    steps:[
      {n:"결 따라 썰기",k:"직접 해보기",h:"고기는 결 반대로 썰어요",legend:"고기를 5mm 두께로 썰고 삼각형으로 계산했어요.",
       b:`<p>고기는 가느다란 <b>근섬유</b> 다발이에요. 결과 나란히 썰면 긴 섬유가 그대로 남아 질기고, 결을 가로질러 썰면 섬유가 짧게 끊겨요.</p>`,
       c:S=>ctl(picks("자르는 방향","cu",AL,S.cu))+`<p>섬유 한 조각이 <b>${num1(Math.round(len(S.cu)*10)/10)}mm</b>예요. ${["긴 줄이 그대로라 씹어도 잘 안 끊겨요.","조각이 짧아져서 훨씬 부드러워요.","가장 짧게 끊겨서 씹기 가장 편해요."][S.cu]}</p>`,
       r:`불고기, 제육, 스테이크 모두 결 반대로 썰어요. 결이 안 보이면 한쪽 끝을 조금 잘라 먼저 살펴봐요.`,
       scene:S=>{ const b=meat("m",-130,0,{w:170,d:110,h:40,gr:1,cz:AN[S.cu],cs:22}), bs=AN.map((_,i)=>part("bar","b"+i,70+i*110,0,{w:50,d:50,h:Math.max(6,len(i)*5),m:i===S.cu?"sun":"steel",grow:1})); return {B:[b,...bs],L:[above(b,"결 방향 ↘",{tone:"mute",dy:-40}),under(b,`결과 ${AN[S.cu]}도로 썰어요`,{tone:"sun"}),...bs.map((x,i)=>above(x,`${num1(Math.round(len(i)*10)/10)}mm`,{tone:i===S.cu?"sun":"mute"})),...bs.map((x,i)=>under(x,AS[i],{tone:"mute"}))]}; }},
      {n:"온도와 단백질",k:"직접 해보기",h:"온도에 따라 고기가 달라져요",legend:"온도 구간은 알려진 값을 어림해서 나눈 거예요.",
       b:`<p>고기 속 온도가 오르면 단백질이 차례로 변해요. 근섬유는 조여들고, <b>콜라겐</b>(힘줄 성분)은 오그라들며 육즙을 짜내요.</p>`,
       c:S=>ctl(range("고기 속 온도","mt",S.mt,40,95,1,S.mt+"도","날것","푹 익음"))+`<p>${["아직 날고기처럼 말랑해요.","근섬유가 조여들기 시작해요. 육즙이 슬슬 나와요.","콜라겐이 오그라들어 고기를 꽉 조여요. 육즙이 많이 빠져요.","근섬유가 굳고 마른 느낌이에요. 콜라겐은 아직 질겨요.","콜라겐이 젤라틴으로 풀리기 시작해요. 오래 두면 부드러워져요."][zone(S.mt)]}</p>`,
       r:`그래서 연한 부위는 낮은 온도에서 빼고, 질긴 부위는 아주 오래 익혀요. 그 중간이 가장 질겨요.`,
       scene:S=>{ const T=S.mt, k=cl((T-50)/25), w=170*(1-.15*k), dd=110*(1-.15*k), b=meat("m",-110,0,{w,d:dd,h:40*(1-.1*k),gr:1,ly:seq(6,()=>T)}), n=Math.round(cl((T-48)/22)*8), dr=seq(n,i=>({id:"dr"+i,x:-190+i*22,y:dd/2+16,z:0,w:14,d:14,h:5,...CYL,tone:"acc thin",grow:1})), th=part("bar","tb",170,0,{w:56,d:56,h:(T-30)*2.2,m:["steel","sun","bad","navy","violet"][zone(T)],grow:1}); return {B:[b,...dr,th],L:[above(b,ZN[zone(T)],{tone:"sun",dy:-40}),above(th,T+"도",{tone:"mute"}),...(n?[{id:"jc",x:-110,y:dd/2+16,z:0,dy:34,text:"육즙",tone:"mute"}]:[])],V:[[250,0,0]]}; }},
      {n:"젤라틴 되기",k:"직접 해보기",h:"오래 끓이면 부드러워지는 까닭",legend:"콜라겐이 반이 되는 시간은 예시 값이에요. 80도에서 6시간, 5도 높을 때마다 절반으로 보았어요.",
       b:`<p>콜라겐은 85~95도 물에서 몇 시간 끓이면 <b>젤라틴</b>으로 풀려요. 그래서 질긴 부위가 부드러워져요.</p>`,
       c:S=>{ const v=conv(S.bt,S.bh); return ctl(range("국물 온도","bt",S.bt,80,100,5,S.bt+"도","80도","펄펄")+range("끓인 시간","bh",S.bh,.5,6,.5,hr(S.bh*60),"30분","6시간"))+`<p>콜라겐의 <b>${Math.round(v*100)}%</b>가 젤라틴이 됐어요. ${v<.5?"아직 질겨요.":v<.9?"젓가락이 들어가요. 조금 더 끓여요.":"포크로 결대로 갈라져요."}</p>`; },
       r:`압력솥은 온도를 높여 시간을 줄여요. 너무 세게 끓이면 겉이 풀어져요.`,
       scene:S=>{ const v=conv(S.bt,S.bh), p=pot("pt",-240,0,{lv:.7,bb:S.bt>=95?10:S.bt>=90?5:2,lq:"#d7b98a",its:[["meat",-.3,0],["meat",.3,.25],["onion",0,-.45]]}), m=meat("m",-30,0,{w:140,d:90,h:44,gr:1,cg:Math.round((1-v)*14),ly:seq(4,()=>mx("#b0574f","#8b5a45",v))}), g=part("bar","gl",190,0,{w:56,d:56,h:4+v*140,m:"sun",grow:1}); return {B:[p,m,g],L:[under(p,`${S.bt}도 ${hr(S.bh*60)}`,{tone:"mute"}),above(m,v<.5?"질겨요":v<.9?"거의 다 됐어요":"포크로 갈라져요",{tone:v<.5?"bad":"ok",dy:-34}),above(g,`젤라틴 ${Math.round(v*100)}%`,{tone:"sun"})],W:[{...link(p,m),arrow:1}]}; }},
      {n:"소금물에 재우기",k:"직접 해보기",h:"소금은 얼마나 깊이 들어갈까요?",legend:"소금이 고기 속에서 퍼지는 빠르기를 예시 값(하루에 약 1cm)으로 정하고 계산했어요.",
       b:`<p>소금은 아주 천천히 속으로 퍼져요. 소금이 닿은 곳은 단백질이 물을 더 꽉 붙잡아서 구워도 육즙이 덜 빠져요.</p>`,
       c:S=>{ const d=depth(S.sh); return ctl(range("절이는 시간","sh",S.sh,1,24,1,hr(S.sh*60),"1시간","하루"))+`<p>한쪽 면에서 <b>${Math.round(d)}mm</b> 들어갔어요. 두께 2cm 고기는 ${d>=10?"한가운데까지 퍼졌어요.":"한쪽에서 10mm까지 가야 한가운데예요."}</p>`; },
       r:`양념도 비슷해요. 간장이나 마늘은 대부분 겉에 머물러서, 얇게 썰거나 칼집을 내면 더 잘 배요.`,
       scene:S=>{ const d=depth(S.sh), b=meat("m",-110,0,{w:170,d:100,h:40,gr:0,ly:seq(10,i=>{ const z=(i+.5)*2, ds=Math.min(z,20-z); return ds<=d?mx("#e8a39c","#c94545",ds/(d+.01)*.7):"#c94545"; })}), br=part("bar","dp",170,0,{w:56,d:56,h:4+Math.min(d,12)*10,m:"sun",grow:1}); return {B:[b,br],L:[under(b,"2cm 두께 단면",{tone:"mute"}),above(b,"연한 분홍이 소금 든 곳",{tone:"sun",dy:-40}),above(br,`${Math.round(d)}mm`,{tone:"sun"})],V:[[250,0,0]]}; }},
      {n:"두께와 칼집",k:"직접 해보기",h:"얇게 펴면 훨씬 빨리 익어요",legend:"팬 표면 160도, 처음 5도, 양면에서 열이 들어간다고 보고 계산했어요.",
       b:`<p>열이 가운데까지 가는 시간은 두께의 <b>제곱</b>에 비례해요. 고기를 두드려 반으로 얇게 펴면 시간은 4분의 1이에요.</p>`,
       c:S=>ctl(range("고기 두께","th",S.th,.5,3,.5,S.th+"cm","얇게","두껍게")+GAP+picks("칼집","kj",["그대로","칼집 내기"],S.kj))+`<p>속이 63도가 되는 데 <b>${mn(tmid(S.th/100))}</b>쯤 걸려요. ${S.kj?"칼집이 질긴 힘줄을 끊어서 덜 오그라들어요.":S.th>=2.5?"두꺼우니 겉이 타지 않게 불을 낮춰요.":"얇아서 금방 익어요."}</p>`,
       r:`두드릴 때는 날고기 즙이 튀니 비닐을 덮고, 끝난 뒤 도구와 손을 씻어요.`,
       scene:S=>{ const t=tmid(S.th/100), g={id:"gh",x:-205,y:-50,z:0,w:170,d:100,h:60,tone:"ghost"}, b=meat("m",-120,0,{w:170,d:100,h:S.th*20,gr:1,...(S.kj?{cz:90,cs:18}:{})}), br=part("bar","tt",170,0,{w:56,d:56,h:4+cl(t/480)*140,m:"sun",grow:1}); return {B:[g,b,br],L:[under(b,`${S.th}cm`,{tone:"sun"}),above(g,"처음 3cm",{tone:"mute",dy:-30}),above(br,mn(t),{tone:"sun"})],V:[[250,0,0]]}; }},
      {n:"부위 고르기",k:"직접 해보기",h:"부위마다 맞는 요리법이 달라요",legend:"점수는 콜라겐과 지방 양을 단순하게 점수로 바꾼 예시예요.",
       b:`<p>힘줄이 적은 부위는 빨리, 많은 부위는 오래 익혀야 부드러워요. 짝을 지어 봐요.</p>`,
       c:S=>{ const c=CU[S.pc], t=tender(c,S.md); return ctl(picks("부위","pc",CU.map(x=>x[0]),S.pc)+GAP+picks("요리법","md",["센 불에 짧게","약한 불에 오래"],S.md))+`<p>${S.md?(t>=60?(c[1]>=2?"콜라겐이 젤라틴이 되어 부드럽고 촉촉해요.":"기름과 약간의 콜라겐 덕에 촉촉하게 부드러워요."):"기름기와 콜라겐이 적어 푸석푸석해져요. 짧게 익혀요."):(t>=60?"센 불에 짧게 익혀도 부드러워요.":"힘줄이 오그라들기만 해서 질겨요. 오래 익혀요.")}</p>`; },
       r:`삼겹살처럼 기름진 부위는 구이와 수육 둘 다 어울려요. 닭은 속까지 익혀요.`,
       scene:S=>{ const c=CU[S.pc], t=tender(c,S.md), b=meat("m",-200,0,{w:130,d:90,h:44,gr:1,cg:c[1]*4,mb:c[2]*4,fat:c[2]>=3?1:0}), v=S.md?pot("pt",10,0,{lv:.7,bb:3,its:[["meat",-.2,0],["onion",.3,.3]]}):{id:"pn",x:-60,y:-70,z:0,w:140,d:140,h:14,...CYL,tone:"dark"}, br=part("bar","sc",230,0,{w:56,d:56,h:4+t*1.3,m:t>=60?"green":"bad",grow:1}); return {B:[b,v,br],L:[under(b,c[0],{tone:"mute"}),above(br,`${Math.round(t)}점`,{tone:t>=60?"ok":"bad"}),under(v,S.md?"약한 불, 물":"센 불, 팬",{tone:"mute"})],W:[{...link(b,v),arrow:1}]}; }},
      {n:"안전한 속 온도",k:"직접 해보기",h:"속 온도를 재서 확인해요",legend:"온도는 미국 농무부와 식약처 안내 값이에요.",
       b:`<p>색만으로는 속이 익었는지 몰라요. <b>속 온도</b>를 재요. 날고기를 만지면 비누로 20초 손을 씻어요.</p>`,
       c:S=>{ const n=SF[S.sf][1], ok=S.cf>=n; return ctl(picks("고기","sf",SF.map(x=>x[0]),S.sf)+GAP+range("온도계가 가리키는 곳","cf",S.cf,40,85,1,S.cf+"도","덜 익음","푹 익음"))+`<p>${ok?`<b>${n}도</b>를 넘었어요. ${S.sf===0?"3분 쉬게 해요.":"한 번 더 재요."}`:`아직 <b>${n}도</b>가 안 돼요. 더 익혀요.`}</p>`; },
       r:`식약처는 속을 75도에서 1분 이상 익히라고 권해요. 날고기는 씻지 않아요.`,
       scene:S=>{ const n=SF[S.sf][1], ok=S.cf>=n, b=meat("m",-120,0,{w:170,d:100,h:44,ly:seq(7,i=>{ const u=Math.abs(2*i/6-1); return S.cf+50*u*u; })}), m=part("monitor","th",170,0,{text:S.cf+"도",st:ok?"ok":"bad"}); return {B:[b,m],L:[above(m,ok?"기준을 넘었어요":"아직 덜 익었어요",{tone:ok?"ok":"bad"}),under(m,"온도계",{tone:"mute"}),under(b,"가장 두꺼운 가운데",{tone:"mute"})],W:[{p:[[104,0,24],[-20,0,22]],tone:"acc",arrow:1,over:1}]}; }}
    ]};
})();

/* ═════════ 국물 우려내기 ═════════ */
const STOCK=(()=>{
  const ATT=["감칠맛","젤라틴","기름","향"], IT=[
    ["소뼈(사골)",[1,3,2,1],"뼈와 힘줄의 콜라겐이 젤라틴이 되어 국물이 걸쭉하고 입에 감겨요.",[["bone",-.4,0,1.2],["bone",.3,.2,1.2],["onion",0,-.45]]],
    ["멸치",[3,0,1,2],"이노신산 같은 감칠맛 성분이 나와요. 오래 끓이면 쓰고 비린 맛이 나와요.",[["fish",-.4,-.1],["fish",.2,.25],["fish",.35,-.3]]],
    ["다시마",[3,0,0,1],"글루탐산이 나와요. 끓기 시작할 때 건지면 깔끔해요.",[["kelp",-.1,0,2.2]]],
    ["양파·무·파",[1,0,0,2],"당과 향이 나와서 국물이 달고 개운해져요.",[["onion",-.3,.1],["veg",.3,.25],["veg",.1,-.4]]],
    ["양지(고기)",[2,1,1,2],"고기 단백질에서 아미노산이 나오고, 힘줄에서 젤라틴이 조금 나와요.",[["meat",-.3,0,1.3],["meat",.3,.25,1.3],["onion",0,-.45]]]];
  const FIRE=[["약한 불",500],["중간 불",1000],["센 불",1800]];
  const MIN=[5,10,15,20,30,45,60,90,120,180,240,360,480], NM=["멸치","다시마","닭뼈","사골"], TAU=[10,6,90,240], BEST=[[8,20],[5,15],[60,240],[180,600]], ITM=[IT[1][3],IT[2][3],[["bone",-.4,0],["bone",.3,.2],["onion",0,-.45]],IT[0][3]];
  const ext=(i,t)=>100*(1-Math.exp(-t/TAU[i]));
  const win=(v,st)=>st?0:v*4186*50/600, rate=w=>w*.5*60/2.26e6*1000;
  const cloud=S=>Math.round(100*cl((S.bl/4)**1.3*(S.fa?.45:1))), DEP=[["얕은 통 5cm",5],["보통 그릇 10cm",10],["큰 냄비째 20cm",20]], cool=(c,ib)=>.847*9*c*(ib?.5:1);
  return {id:"stock",title:"국물 우려내기",sub:"뼈와 채소에서 맛이 빠져나오는 길을 따라가요.",legend:EX,key:"육수 국물 사골 멸치 다시마 거품 졸이기 젤라틴 감칠맛 식히기 보관",
    init:()=>({step:0,ing:0,vol:2,st:0,t:0,sc:0,cl:0,sk:0,i4:0,k4:4,rd:50,fire:1,bl:1,fa:0,dp:1,ib:0}),
    enter:S=>{ S.t=0; S.sc=0; S.cl=0; S.sk=0; },
    acts:{boil:S=>{ if(S.t>=30){ S.t=0; S.sc=0; S.cl=0; S.sk=0; } S.t++; S.sc+=6*Math.exp(-(S.t-1)/8); const b=S.sc*.12; S.cl+=b; S.sc-=b; if(S.t>=30) return false; }, skim:S=>{ S.sk+=S.sc; S.sc=0; }},
    goals:[["뼈와 채소에서 나오는 것",0],["찬물에서 시작하는 까닭",1],["거품과 불순물 걷기",2],["끓이는 시간과 진해지기",3],["졸이면 진해지는 계산",4],["맑은 국물과 진한 국물",5],["식혀서 보관하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["재료",IT[S.ing][0],1],["가장 센 맛",ATT[IT[S.ing][1].indexOf(Math.max(...IT[S.ing][1]))],1]];
      if(s===1) return [["시작",S.st?"끓는 물":"찬물",1],["맛이 빠져나올 시간",S.st?"거의 없음":mn(win(S.vol,0)),1]];
      if(s===2) return [["끓인 시간",S.t+"분",0],["떠 있는 거품",Math.round(S.sc)+"덩이",1],["국물에 풀린 것",Math.round(S.cl)+"덩이",1]];
      if(s===3) return [["재료",NM[S.i4],0],["진하기",Math.round(ext(S.i4,MIN[S.k4]))+"%",1],["끓인 시간",hr(MIN[S.k4]),0]];
      if(s===4){ const rem=2000*S.rd/100; return [["남은 국물",num(rem)+"mL",1],["소금 농도",(50/S.rd).toFixed(1)+"%",1],["걸리는 시간",hr(Math.round(2000*(1-S.rd/100)/rate(FIRE[S.fire][1]))),0]]; }
      if(s===5) return [["끓는 세기",["김만","살짝","보통","세게","팔팔"][S.bl],0],["뿌연 정도",cloud(S)+"%",1]];
      return [["담은 깊이",DEP[S.dp][1]+"cm",1],["60도에서 40도까지",hr(Math.round(cool(DEP[S.dp][1],S.ib))),1]]; },
    steps:[
      {n:"나오는 것",k:"직접 해보기",h:"재료마다 나오는 맛이 달라요",legend:"칸 수는 맛의 세기를 0~3으로 어림한 예시예요.",
       b:`<p>국물은 재료 속 맛 성분이 물로 옮겨 오는 거예요. 무엇을 넣느냐에 따라 <b>감칠맛, 젤라틴, 기름, 향</b>이 다르게 나와요.</p>`,
       c:S=>ctl(picks("무엇을 우릴까요?","ing",IT.map(x=>x[0]),S.ing))+`<p>${IT[S.ing][2]}</p>`,
       r:`멸치(이노신산)와 다시마(글루탐산)를 함께 쓰면 감칠맛이 훨씬 강하게 느껴져요.`,
       scene:S=>{ const p=pot("pt",-230,0,{lv:.75,bb:3,its:IT[S.ing][3]}), bs=chart(IT[S.ing][1],{x:-60,sp:110,w:50,d:56,unit:34,id:"a",min:5,tone:i=>["sun","violet","bad","green"][i]}); return {B:[p,...bs],L:[under(p,IT[S.ing][0],{tone:"sun"}),...bs.map((b,i)=>under(b,ATT[i],{tone:"mute"}))],V:[[300,0,0]]}; }},
      {n:"찬물에서",k:"직접 해보기",h:"국물은 찬물에서 시작해요",legend:"중간 불 열의 60%가 물에 든다고 보고, 물이 15도에서 65도가 되는 시간으로 계산했어요.",
       b:`<p>찬물에서 시작하면 물이 천천히 데워지는 동안 뼈의 맛 성분이 먼저 빠져나와요. 겉이 굳는 건 약 65도부터예요.</p>`,
       c:S=>ctl(picks("시작","st",["찬물에서","끓는 물에서"],S.st)+GAP+range("물의 양","vol",S.vol,1,4,.5,S.vol+"L","1L","4L"))+`<p>${S.st?"끓는 물에 넣으면 겉이 바로 굳어서 맛이 덜 빠져나온다고 알려져 있어요.":`물이 65도가 될 때까지 <b>${mn(win(S.vol,0))}</b> 동안 맛이 빠져나와요.`}</p>`,
       r:`수육은 끓는 물에 넣어 맛이 덜 빠지게 해요. 목적이 다르면 방법도 달라요.`,
       scene:S=>{ const w=win(S.vol,S.st), p=pot("pt",-200,0,{lv:.75,bb:S.st?8:0,lq:S.st?"#cfe6f2":mx("#cfe6f2","#d9b87a",cl(w/700)),its:IT[0][3]}), b=part("bar","wn",120,0,{w:60,d:60,h:4+w/60*6,m:"sun",grow:1}); return {B:[p,b],L:[under(p,S.st?"끓는 물에서 시작":"찬물에서 시작",{tone:"mute"}),above(b,S.st?"거의 없음":mn(w),{tone:"sun"}),under(b,"맛이 빠져나올 시간",{tone:"mute"})],V:[[280,0,0]]}; }},
      {n:"거품 걷기",k:"직접 해보기",h:"거품은 떠오를 때 걷어요",legend:"거품 덩이 수는 예시예요. 처음에 많이 생기고 시간이 지나면 줄어요.",
       b:`<p>끓으면 핏물과 단백질이 굳어 <b>거품</b>(불순물)이 떠올라요. 그대로 두면 부서져 국물에 섞여 탁해져요.</p>`,
       c:S=>ctl(playBtn("boil",S.t>=30?"처음부터 다시":"끓이기",350)+GAP+act("skim","거품 걷기"))+`<p>${S.t===0?"끓이기를 눌러 보세요. 거품이 올라오면 걷어 봐요.":`${S.t}분째예요. 떠 있는 거품 ${Math.round(S.sc)}덩이, 국물에 풀린 것 ${Math.round(S.cl)}덩이예요.${S.cl>8?" 벌써 탁해지고 있어요.":""}`}</p>`,
       r:`사골은 찬물에 담가 핏물을 빼고, 한 번 팔팔 데쳐서 물을 버린 뒤 다시 끓이면 거품이 훨씬 줄어요.`,
       scene:S=>{ const p=pot("pt",-200,0,{lv:.8,bb:5,fo:cl(S.sc/10),lq:mx("#e0c98c","#b8ac92",cl(S.cl/25)),its:IT[0][3]}), bs=[["위에 뜬",S.sc,"steel"],["국물에 풀린",S.cl,"bad"],["걷어 낸",S.sk,"green"]].map(([t,v,m],i)=>({...part("bar","b"+i,60+i*115,0,{w:56,d:56,h:Math.min(150,4+v*3),m,grow:1}),t,v})); return {B:[p,...bs],L:[under(p,`${S.t}분째`,{tone:"mute"}),...bs.map(x=>above(x,`${x.t} ${Math.round(x.v)}`,{tone:x.t==="국물에 풀린"&&x.v>8?"bad":"mute"}))],V:[[300,0,0]]}; }},
      {n:"진해지는 시간",k:"직접 해보기",h:"오래 끓일수록 늘 좋을까요?",legend:"우러나는 빠르기와 알맞은 시간은 일반적인 요리법을 단순화한 예시예요.",
       b:`<p>진해지는 빠르기는 재료마다 달라요. 멸치와 다시마는 금세, 뼈는 몇 시간이 걸려요.</p>`,
       c:S=>{ const t=MIN[S.k4], [a,b]=BEST[S.i4]; return ctl(picks("재료","i4",NM,S.i4)+GAP+range("끓인 시간","k4",S.k4,0,12,1,hr(t),"5분","8시간"))+`<p>국물이 <b>${Math.round(ext(S.i4,t))}%</b>까지 진해졌어요. ${t<a?"아직 싱거워요.":t<=b?"맛이 잘 우러났어요.":S.i4===0?"쓰고 비린 맛이 올라와요.":S.i4===1?"끈적이고 텁텁해져요.":"더 끓여도 크게 달라지지 않아요."}</p>`; },
       r:`멸치는 내장을 떼면 덜 쓰고, 다시마는 물이 끓기 시작할 때 건지면 깔끔해요.`,
       scene:S=>{ const v=MIN.map(t=>ext(S.i4,t)), b1=BEST[S.i4][1], p=pot("pt",-230,0,{lv:.75,bb:3,its:ITM[S.i4]}), B=chart(v,{x:44,sp:22,w:17,d:50,unit:1.5,id:"e",lag:8,tone:i=>i===S.k4?"sun":(MIN[i]>b1&&S.i4<2?"bad":"acc")}); return {B:[p,...B],L:[under(p,NM[S.i4],{tone:"sun"}),above(B[S.k4],`${Math.round(v[S.k4])}%`,{tone:"sun"}),under(B[0],"5분",{tone:"mute"}),under(B[12],"8시간",{tone:"mute"})]}; }},
      {n:"졸이기",k:"직접 해보기",h:"졸이면 왜 맛이 진해질까요?",legend:"열의 절반이 수증기를 만든다고 보고 계산했어요. 처음 소금기는 0.5%로 두었어요.",
       b:`<p>끓이면 물만 수증기로 날아가요. 맛 성분과 소금은 남아서 적은 물에 모이니 같은 양이어도 <b>진해져요.</b></p>`,
       c:S=>{ const rem=2000*S.rd/100, t=2000*(1-S.rd/100)/rate(FIRE[S.fire][1]); return ctl(range("남길 양","rd",S.rd,20,100,5,S.rd+"%","20%","그대로")+GAP+picks("불","fire",FIRE.map(f=>f[0]),S.fire))+`<p>2,000mL가 ${num(rem)}mL가 되면 맛이 <b>${num1(Math.round(1000/S.rd)/10)}배</b> 진해져요. 걸리는 시간은 약 <b>${hr(Math.round(t))}</b>이에요.</p>`; },
       r:`간은 졸이고 난 뒤 마지막에 맞춰요. 처음 간으로 졸이면 생각보다 훨씬 짜져요.`,
       scene:S=>{ const rem=2000*S.rd/100, c=.5*100/S.rd, p=pot("pt",-200,0,{w:140,d:140,lv:.15+.7*S.rd/100,lq:mx("#e9dcb5","#a8742f",1-S.rd/100),bb:4}), bs=[["처음",.5],["지금",c]].map(([t,v],i)=>({...part("bar","b"+i,60+i*120,0,{w:56,d:56,h:4+v*50,m:i?"sun":"steel",grow:1}),t,v})); return {B:[p,...bs],L:[above(p,`${num(rem)}mL`,{tone:"sun",dy:-60}),under(p,"2,000mL에서 시작",{tone:"mute"}),...bs.map((x,i)=>(i?above:under)(x,`${x.t} ${x.v.toFixed(1)}%`,{tone:i?"sun":"mute"}))],W:[-30,0,30].slice(0,S.fire+1).map((dx,i)=>({p:[[-200+dx,0,110+i*4],[-200+dx,0,170+i*4]],tone:"mute",arrow:1,over:1})),V:[[300,0,0]]}; }},
      {n:"맑게, 진하게",k:"직접 해보기",h:"국물이 뿌옇게 되는 까닭",legend:"뿌연 정도는 예시 값이에요.",
       b:`<p>팔팔 끓이면 거품이 기름과 단백질 알갱이를 잘게 쪼개 국물에 섞어요. 그러면 <b>뿌연 국물</b>이 돼요. 약하게 끓이면 맑아요.</p>`,
       c:S=>ctl(range("끓는 세기","bl",S.bl,0,4,1,["김만","살짝","보통","세게","팔팔"][S.bl],"은근히","팔팔")+GAP+picks("떠오른 기름","fa",["그대로 두기","걷어 내기"],S.fa))+`<p>${cloud(S)<15?"맑아요. 기름이 위에 동그랗게 떠 있어요.":cloud(S)<50?"조금 뿌예요. 기름이 조금씩 섞여요.":"뽀얗게 흐려요. 기름이 잘게 쪼개져 국물에 섞였어요."}</p>`,
       r:`사골 국물이 뽀얀 것도 센 불로 끓여 기름과 단백질이 잘게 섞인 거예요. 일부러 그렇게 끓이기도 해요.`,
       scene:S=>{ const c=cloud(S), n=S.fa?0:Math.round(cl(3-c/30,0,3)), p=pot("pt",-190,0,{lv:.8,bb:S.bl*3,lq:mx("#e6c88f","#f4ecdf",c/100),its:[...IT[0][3].slice(0,2),...[[-.35,-.3],[.35,.3],[0,.1]].slice(0,n).map(([u,v])=>["oil",u,v,1.3])]}), b=part("bar","cd",100,0,{w:60,d:60,h:4+c*1.4,m:c>=50?"steel":"sun",grow:1}); return {B:[p,b],L:[under(p,["김만 나요","살짝 끓어요","보통으로 끓어요","세게 끓어요","팔팔 끓어요"][S.bl],{tone:"mute"}),above(b,`뿌연 정도 ${c}%`,{tone:"sun"})],V:[[280,0,0]]}; }},
      {n:"식혀 보관",k:"직접 해보기",h:"큰 냄비는 왜 위험할까요?",legend:"식는 빠르기를 깊이에 비례하는 예시 값(깊이 1cm에 9분)으로 정했어요. 실온 25도, 처음 90도예요.",
       b:`<p>큰 냄비는 속이 오래 따뜻해서 세균이 자라기 쉬워요. 얕게 나눠 담으면 빨리 식어요.</p>`,
       c:S=>{ const t=cool(DEP[S.dp][1],S.ib); return ctl(picks("담은 모양","dp",DEP.map(d=>d[0]),S.dp)+GAP+picks("식히는 법","ib",["그냥 두기","얼음물에 담그기"],S.ib))+`<p>60도에서 40도까지 <b>${hr(Math.round(t))}</b> 걸려요. ${t>120?"대략 2시간이 넘어요. 세균이 늘기 쉬워요.":"대략 2시간 안이에요."}</p>`; },
       r:`뜨거운 냄비를 바로 냉장고에 넣으면 다른 음식이 데워져요. 먼저 얕게 나눠 식히고 넣어요.`,
       scene:S=>{ const t=cool(DEP[S.dp][1],S.ib), h=DEP[S.dp][1]*4.5, p=pot("pt",-120,0,{w:150,d:150,h,hd:0,lv:.85,lq:"#d9b87a"}), ice=S.ib?seq(6,i=>({id:"ic"+i,x:-120+Math.cos(i*1.05)*92-12,y:Math.sin(i*1.05)*92-12,z:0,w:24,d:24,h:24,tone:"acc thin",delay:i*30})):[], c=part("clock","ck",170,0,{t:cl(t/240),st:t>120?"bad":"ok"}); return {B:[p,...ice,c],L:[under(p,DEP[S.dp][0],{tone:"mute"}),above(c,hr(Math.round(t)),{tone:t>120?"bad":"ok"}),under(c,"60도 → 40도",{tone:"mute"})],V:[[280,0,0]]}; }}
    ]};
})();

/* ═════════ 우유가 변하는 법 ═════════ */
const DAIRY=(()=>{
  const COM=[["물",87,"acc","대부분은 물이에요. 나머지가 물속에 녹거나 떠 있어요."],["젖당",5,"sun","물에 녹아 있는 단 성분이에요. 가열하면 단백질과 만나 갈색 반응도 일으켜요."],["단백질",3,"green","80% 정도가 카세인이에요. 작은 알갱이로 떠 있다가 산을 만나면 엉겨요."],["지방",4,"violet","작은 기름방울로 떠 있어요. 가만두면 위로 떠서 크림층이 돼요."],["무기질",1,"steel","칼슘 같은 무기질이 조금 있어요. 카세인 알갱이를 이어 붙이는 데도 한몫해요."]];
  const sk=S=>cl((S.sT-55)/35)*(S.stir?.25:1);
  const pH=n=>4+2.7*Math.exp(-.5*n), bell=p=>Math.exp(-(((p-4.6)/.55)**2)), curd=S=>bell(pH(S.ac))*(S.wm?1:.6);
  const butter=c=>c*.35/.81, CH=[[-.6,-.1],[-.3,.3],[.2,.5],[.5,.1],[.3,-.4],[-.2,-.5],[-.5,.4],[.6,-.2],[0,0],[-.1,.15],[.4,.4],[-.4,-.4],[.1,-.2],[.55,.45],[-.65,.2],[.2,.15],[-.25,-.05],[.05,.55]];
  const CHZ=61.8, cheese=m=>CHZ/(1-m/100), tofu=(d,h)=>(h?1:.15)*(1-Math.exp(-d)), G=[.3,1];
  const LU=[[-.5,-.2],[.3,.1],[-.1,.4],[.5,-.3],[-.4,.35],[.1,-.5],[.55,.3],[-.55,-.4]];
  const lumps=(n,k="curd",sc=1.1)=>LU.slice(0,n).map(([u,v])=>[k,u,v,sc]);
  return {id:"dairy",title:"우유가 변하는 법",sub:"우유 속 물, 기름, 단백질이 열과 산을 만나면 어떻게 될까요?",legend:EX,key:"우유 막 카세인 산 커드 유청 버터 생크림 치즈 요거트 두부 간수 끓어 넘침",
    init:()=>({step:0,cm:0,sT:40,stir:0,ac:1,wm:1,cr:200,ch:0,ms:60,dz:2,hh:1,fl:60,fi:1}),
    enter:S=>{ S.ch=0; },
    acts:{churn:S=>{ if(S.ch>=100) S.ch=0; S.ch=Math.min(100,S.ch+7); if(S.ch>=100) return false; }},
    goals:[["우유 속 성분",0],["데울 때 생기는 막",1],["산을 넣으면 굳는 까닭",2],["버터 만들기",3],["치즈와 요거트의 차이",4],["두부 굳히기",5],["끓어 넘치는 때",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["고른 성분",COM[S.cm][0],0],["들어 있는 양","약 "+COM[S.cm][1]+"%",1]];
      if(s===1) return [["우유 온도",S.sT+"도",1],["막 두께",Math.round(sk(S)*100)+"%",1]];
      if(s===2) return [["산성도",`pH ${pH(S.ac).toFixed(1)}`,1],["엉긴 단백질",Math.round(curd(S)*100)+"%",1]];
      if(s===3) return [["생크림",S.cr+"mL",0],["저은 정도",Math.round(S.ch)+"%",1],["버터",S.ch>=100?"약 "+num(butter(S.cr))+"g":"아직",1]];
      if(s===4) return [["치즈","약 "+num(cheese(S.ms))+"g",1],["유청","약 "+num(1030-cheese(S.ms))+"g",0]];
      if(s===5) return [["간수",S.dz+"g/L",1],["굳은 단백질",Math.round(tofu(S.dz,S.hh)*100)+"%",1]];
      return [["우유 양",S.fl+"%",0],["거품 높이","약 "+Math.round(S.fl*(1+G[S.fi]))+"%",1]]; },
    steps:[
      {n:"우유 속",k:"직접 해보기",h:"우유는 무엇으로 되어 있을까요?",legend:"성분 비율은 반올림한 값이에요. 우유마다 조금씩 달라요.",
       b:`<p>우유는 87%가 물이에요. 그 물속에 젖당이 녹아 있고, 단백질 알갱이와 기름방울이 둥둥 떠 있어요. 하나씩 눌러 봐요.</p>`,
       c:S=>ctl(picks("성분","cm",COM.map(x=>x[0]),S.cm))+`<p>${COM[S.cm][3]}</p>`,
       r:`약 87%가 물이라 우유는 열과 산에 단백질이 먼저 반응해요. 그 이야기가 뒤 단계에서 이어져요.`,
       scene:S=>{ const g=pot("gl",-230,0,{w:110,d:110,h:84,mt:"white",hd:0,lv:.8,lq:"#fffaf0",its:[["fat",-.4,-.1,.8],["fat",.3,.3,.8],["curd",.1,-.4,.8],["fat",.5,-.2,.8]]}), B=chart(COM.map(x=>x[1]),{x:-40,sp:82,w:48,d:54,unit:1.5,id:"c",min:5,tone:i=>i===S.cm?"sun":COM[i][2]}); return {B:[g,...B],L:[under(g,"우유 한 잔",{tone:"mute"}),...B.map((b,i)=>above(b,`${COM[i][0]} ${COM[i][1]}%`,{tone:i===S.cm?"sun":"mute"}))],V:[[300,0,0]]}; }},
      {n:"생기는 막",k:"직접 해보기",h:"데우면 막이 생기는 까닭",legend:"막 두께는 예시 값이에요. 60도 가까이부터 생기기 시작한다고 보았어요.",
       b:`<p>우유를 데우면 표면의 물이 날아가고 단백질이 굳으면서 기름과 함께 얇은 <b>막</b>을 만들어요. 막 밑에는 열이 갇혀요.</p>`,
       c:S=>ctl(range("우유 온도","sT",S.sT,20,95,5,S.sT+"도","차갑게","뜨겁게")+GAP+picks("데우는 법","stir",["그냥 데우기","저으며 데우기"],S.stir))+`<p>${sk(S)<.03?"막이 거의 없어요.":S.stir?"막이 생겨도 저어서 계속 부서져요.":"표면에 단백질과 기름이 엉겨 얇은 막이 생겼어요."}</p>`,
       r:`막에는 단백질과 기름이 들어 있어서 버리면 아까워요. 저어 주거나 약한 불로 데우면 덜 생겨요.`,
       scene:S=>{ const k=sk(S), p=pot("pt",-200,0,{w:140,d:140,lv:.62,lq:"#fbf6ea",sk:k,bb:S.sT>=85?6:0}), bs=[["우유 온도",S.sT*1.4,"bad",S.sT+"도"],["막 두께",4+k*110,"sun",Math.round(k*100)+"%"]].map(([t,h,m,l],i)=>({...part("bar","b"+i,60+i*120,0,{w:56,d:56,h:Math.max(4,h),m,grow:1}),t,l})); return {B:[p,...bs],L:[under(p,S.stir?"저으며 데워요":"그냥 데워요",{tone:"mute"}),...bs.map(x=>above(x,`${x.t} ${x.l}`,{tone:"mute"}))],V:[[300,0,0]]}; }},
      {n:"산을 넣으면",k:"직접 해보기",h:"산을 넣으면 왜 엉길까요?",legend:"산성도(pH)와 엉기는 양은 예시 값이에요. 우유 200mL에 식초나 레몬즙을 큰 숟가락으로 넣는다고 보았어요.",
       b:`<p>우유 속 카세인은 서로 밀어내며 떠 있어요. 산을 넣어 <b>pH 4.6</b> 근처가 되면 밀어내는 힘이 사라져 엉겨 붙어요.</p>`,
       c:S=>{ const c=curd(S); return ctl(range("식초·레몬즙","ac",S.ac,0,6,.5,S.ac+"숟가락","없음","많이")+GAP+picks("우유","wm",["차가운 우유","따뜻한 우유"],S.wm))+`<p>pH ${pH(S.ac).toFixed(1)}예요. ${c<.1?"아직 그대로예요. 단백질이 서로 밀어내며 떠 있어요.":c<.6?"몽글몽글 덩어리가 생겨요.":"덩어리와 맑은 유청이 갈라져요."}</p>`; },
       r:`엉긴 덩어리가 커드, 남은 맑은 물이 유청이에요. 치즈, 요거트, 두부도 이 원리를 써요.`,
       scene:S=>{ const c=curd(S), g=pot("gl",-230,0,{w:110,d:110,h:84,mt:"white",hd:0,lv:.78,lq:mx("#fbf6ea","#e9e3a8",cl(c)),its:lumps(Math.round(c*8))}), v=seq(13,i=>bell(pH(i/2))*(S.wm?1:.6)*100), B=chart(v,{x:40,sp:24,w:18,d:52,unit:1.4,id:"ac",lag:8,tone:i=>i===Math.round(S.ac*2)?"sun":"acc"}); return {B:[g,...B],L:[under(g,`pH ${pH(S.ac).toFixed(1)}`,{tone:"sun"}),above(B[Math.round(S.ac*2)],`엉김 ${Math.round(c*100)}%`,{tone:"sun"}),under(B[0],"산 없음",{tone:"mute"}),under(B[12],"6숟가락",{tone:"mute"})]}; }},
      {n:"버터 만들기",k:"직접 해보기",h:"저으면 기름이 뭉쳐요",legend:"유지방 35% 생크림의 기름이 모두 버터(기름 약 81%)가 된다고 보고 계산했어요.",
       b:`<p>생크림 속 기름방울은 얇은 막에 싸여 있어요. 세게 저으면 막이 터져 기름끼리 붙어 <b>버터</b>가 돼요.</p>`,
       c:S=>ctl(range("생크림","cr",S.cr,100,500,50,S.cr+"mL","100mL","500mL")+GAP+playBtn("churn",S.ch>=100?"다시 젓기":"저어요",300))+`<p>${S.ch<25?"아직 묽은 크림이에요.":S.ch<50?"공기가 들어가 거품이 올라와요.":S.ch<85?"노란 알갱이가 생겨요. 기름방울이 붙기 시작했어요.":S.ch<100?"알갱이가 뭉쳐요.":`버터 약 <b>${num(butter(S.cr))}g</b>과 버터밀크가 갈라졌어요.`}</p>`,
       r:`크림이 차가워야(10~15도 안팎) 잘 돼요. 따뜻하면 기름이 녹아 물러져서 뭉치지 않아요.`,
       scene:S=>{ const n=Math.round(18*(1-cl(S.ch/80))), done=S.ch>=100, k=cl((S.ch-60)/40), its=[...CH.slice(0,n).map(([u,v])=>["fat",u,v,.8]),...(S.ch>=40?[["butter",0,0,.7+k*1.7]]:[])], b=pot("bw",-170,0,{w:150,d:150,h:64,mt:"white",hd:0,lv:.5,lq:done?"#eef1e4":"#fffbea",its}), bs=[["버터",butter(S.cr)*k,"sun",num(butter(S.cr)*k)+"g"],["버터밀크",(S.cr-butter(S.cr))*k,"acc",num((S.cr-butter(S.cr))*k)+"mL"]].map(([t,v,m,l],i)=>({...part("bar","b"+i,90+i*120,0,{w:56,d:56,h:Math.max(4,v*.5),m,grow:1}),t,l})); return {B:[b,...bs],L:[under(b,`생크림 ${S.cr}mL`,{tone:"mute"}),...bs.map(x=>above(x,`${x.t} ${x.l}`,{tone:"mute"}))],V:[[300,0,0]]}; }},
      {n:"치즈와 요거트",k:"직접 해보기",h:"같은 우유, 다른 굳히기",legend:"우유 1L(약 1,030g)의 카세인과 지방이 모두 커드에 남는다고 보고 계산했어요.",
       b:`<p>요거트는 유산균이 젖당을 먹고 <b>젖산</b>을 만들어 우유 전체를 굳혀요. 치즈는 굳힌 뒤 물(유청)을 빼서 커드만 모아요.</p>`,
       c:S=>ctl(range("치즈에 남기는 물기","ms",S.ms,40,80,5,S.ms+"%","단단한 치즈","부드러운 생치즈"))+`<p>요거트는 1,030g이 그대로 남아요. 치즈는 약 <b>${num(cheese(S.ms))}g</b>이고 나머지 약 ${num(1030-cheese(S.ms))}g은 유청이에요.</p>`,
       r:`치즈를 만들면 젖당은 대부분 유청으로 빠져요. 그래서 오래 숙성한 치즈는 젖당이 적어요.`,
       scene:S=>{ const c=cheese(S.ms), wh=1030-c, m=pot("mk",-250,0,{w:110,d:110,h:100,mt:"white",hd:0,lv:.8,lq:"#fffaf0"}), y=pot("yg",10,-120,{w:100,d:100,h:60,mt:"white",hd:0,lv:.8,lq:"#fbf3e0"}), ch={id:"ch",x:-35,y:35,z:0,w:70,d:70,h:16+c*.1,tone:"sun",grow:1}, w=pot("wh",230,75,{w:100,d:100,h:60,mt:"white",hd:0,lv:.2+.5*wh/1030,lq:"#e7e3a5"}); return {B:[m,y,ch,w],L:[under(m,"우유 1L",{tone:"mute"}),above(y,"요거트 1,030g",{tone:"sun"}),above(ch,`치즈 ${num(c)}g`,{tone:"sun"}),under(w,`유청 ${num(wh)}g`,{tone:"mute"})],W:[{...link(m,y,{turn:"y"}),arrow:1},{...link(m,ch,{turn:"y"}),arrow:1},{...link(ch,w),arrow:1}],V:[[0,-170,0]]}; }},
      {n:"두부 굳히기",k:"직접 해보기",h:"두부도 같은 원리예요",legend:"간수 양과 굳는 정도는 예시 값이에요. 두유 1L 기준이에요.",
       b:`<p>두유 속 단백질도 우유처럼 떠 있어요. 뜨거운 두유에 <b>간수</b>(마그네슘 같은 이온)를 넣으면 단백질이 이어 붙어 굳어요.</p>`,
       c:S=>{ const c=tofu(S.dz,S.hh); return ctl(range("간수","dz",S.dz,0,5,.5,S.dz+"g/L","없음","많이")+GAP+picks("두유","hh",["식은 두유","뜨거운 두유"],S.hh))+`<p>${c<.2?"아직 두유예요.":c<.6?"몽글몽글 순두부가 생겨요.":c<.9?"덩어리가 단단히 엉겨요.":"단단히 굳었어요."}${S.dz>4?" 너무 많으면 거칠고 쓴맛이 나요.":""}</p>`; },
       r:`우유는 산(pH)으로, 두부는 이온으로 굳혀서 방법은 달라도 단백질을 엉기게 하는 점은 같아요.`,
       scene:S=>{ const c=tofu(S.dz,S.hh), g=pot("pt",-230,0,{lv:.7,lq:mx("#f3e9c6","#e6d79a",c),bb:S.hh?5:0,its:lumps(Math.round(c*8),"curd",1.3)}), v=seq(11,i=>tofu(i/2,S.hh)*100), B=chart(v,{x:40,sp:26,w:20,d:52,unit:1.4,id:"tf",lag:8,tone:i=>i===Math.round(S.dz*2)?"sun":"acc"}); return {B:[g,...B],L:[under(g,S.hh?"뜨거운 두유":"식은 두유",{tone:"mute"}),above(B[Math.round(S.dz*2)],`굳음 ${Math.round(c*100)}%`,{tone:"sun"}),...(Math.round(S.dz*2)>=5?[under(B[0],"0g",{tone:"mute"})]:[]),...(Math.round(S.dz*2)<=5?[under(B[10],"5g",{tone:"mute"})]:[])]}; }},
      {n:"끓어 넘침",k:"직접 해보기",h:"우유는 왜 갑자기 넘칠까요?",legend:"거품이 부푸는 정도(약한 불 30%, 센 불 100%)는 예시 값이에요.",
       b:`<p>우유를 데우면 위에 막이 생겨 올라오는 수증기를 가둬요. 거품이 막을 밀어 올려 <b>순식간에 끓어 넘쳐요.</b></p>`,
       c:S=>{ const f=S.fl*(1+G[S.fi]); return ctl(range("냄비에 담은 우유","fl",S.fl,30,90,5,S.fl+"%","적게","가득")+GAP+picks("불","fi",["약한 불","센 불"],S.fi))+`<p>거품이 약 <b>${Math.round(f)}%</b>까지 부풀어요. ${f>100?"냄비 밖으로 넘쳐요!":"냄비 안에서 멈춰요."}</p>`; },
       r:`냄비는 우유가 3분의 1~절반만 차는 걸 써요. 끓기 시작하면 불을 줄이고 저어 주면 거품이 가라앉아요.`,
       scene:S=>{ const f=S.fl*(1+G[S.fi]), over=f>100, p=pot("pt",-170,0,{w:140,d:140,lv:cl(f/100),lq:"#fffdf6",fo:1,bb:0}), dr=over?seq(3,i=>({id:"dp"+i,x:-170+[-62,40,66][i]-13,y:[30,64,-20][i]-13,z:0,w:26,d:26,h:4,...CYL,tone:"thin"})):[], bs=[["우유",S.fl,"steel"],["거품",Math.min(f,190),over?"bad":"sun"]].map(([t,v,m],i)=>({...part("bar","b"+i,80+i*120,0,{w:56,d:56,h:Math.max(4,v*1.2),m,grow:1}),t,v})); return {B:[p,...dr,...bs],L:[...(over?[above(p,"넘쳤어요!",{tone:"bad",dy:-34})]:[]),under(p,["약한 불","센 불"][S.fi],{tone:"mute"}),under(bs[0],`우유 ${S.fl}%`,{tone:"mute"}),above(bs[1],`거품 ${Math.round(f)}%`,{tone:over?"bad":"sun"})],W:[{p:[[40,-30,120],[270,-30,120]],tone:"mute"}],V:[[300,0,0]]}; }}
    ]};
})();

return [EGG,MEAT_,STOCK,DAIRY];
})();
