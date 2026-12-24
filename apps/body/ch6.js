"use strict";
/* ═════════ 6장 태어나고 자라기 ═════════ */
// 아기집: wk 주수(4~40), two 0 한 아기 · 1 일란성(태반 하나) · 2 이란성(태반 둘), hl 1이면 태반을 밝혀요
ART.body6Womb=(w,d,h,o)=>{
  const WKS=[4,8,12,16,20,24,28,32,36,40], LEN=[.4,1.6,6,12,16,21,25,29,33,36], wk=Math.max(4,Math.min(40,o.wk||40));
  let i=0; while(i<WKS.length-2&&wk>WKS[i+1]) i++; const s=Math.max(.13,(LEN[i]+(LEN[i+1]-LEN[i])*(wk-WKS[i])/(WKS[i+1]-WKS[i]))/36);
  const SK="#f6c6ad", OL="var(--line-art,#23211d)", lim=(d,c,k)=>ln(d,OL,k+3.4)+ln(d,c,k);
  const baby=(cx,cy,k,flip)=>`<g transform="translate(${cx} ${cy}) scale(${(flip?-k:k).toFixed(3)} ${k.toFixed(3)})">`+(k<.2?ci(0,0,16,SK)+ci(-6,-6,8,"#f9d9c8",NN):`<ellipse cx="5" cy="5" rx="19" ry="24" transform="rotate(-28 5 5)" style="fill:${SK}"/>`+lim("M14 12L-6 19L5 28","#f3b89e",8)+lim("M-1 -1L-13 3","#f3b89e",7)+ci(-8,-17,15,SK)+ci(-2,-16,3.4,"#e9a98e",NN)+ln("M-19-16q3 2.4 6 0","#8b5a4a",1.6))+"</g>";
  const plR=`M12-92C30-91 42-79 45-62C37-66 28-75 12-85Z`, plL=`M-12-92C-30-91-42-79-45-62C-37-66-28-75-12-85Z`;
  const cord=(x1,y1,x2,y2)=>{ const d=`M${x1} ${y1}C${x1-14} ${y1+8} ${x2+16} ${y2-12} ${x2} ${y2}`; return ln(d,OL,5.6)+ln(d,"#cfd9ef",3.2); };
  const two=o.two||0; let in_="";
  if(!two) in_=cord(30,-78,4,-42+(1-s)*6)+baby(0,-48,s,0);
  else if(two===1) in_=cord(24,-80,-12,-34)+cord(26,-80,14,-58)+baby(-14,-38,s*.6,0)+baby(16,-62,s*.6,1);
  else in_=cord(30,-78,10,-58)+cord(-30,-78,-12,-34)+baby(-14,-38,s*.6,0)+baby(16,-62,s*.6,1);
  return bb(w,d,h,el2(0,-50,46,49,PINK)+el2(0,-50,39,42,"#fdeee6")+pa(plR,"#b9576b")+(two===2?pa(plL,"#a9506a"):"")+(o.hl?ln(plR,"var(--sun)",3.4)+(two===2?ln(plL,"var(--sun)",3.4):""):"")+in_);
};
// 사람: hr 머리 비율(0.25 아기 ~ 0.13 어른), m 살색, c 윗옷, sh 바지, hc 머리카락, cane 지팡이, run 0~1 달리는 정도(옆모습)
ART.body6Kid=(w,d,h,o)=>{
  const OL="var(--line-art,#23211d)", lim=(dd,c,k)=>ln(dd,OL,k+3.4)+ln(dd,c,k), sk=o.m||"#f0c9ad", c=o.c||"#7fa3c9", sh=o.sh||"#4d5b78", hc=o.hc||"#3b2f2a";
  if(o.run){ const a=o.run, R=Math.PI/180, lean=a*12*R, H=[0,-48], S=[H[0]+Math.sin(lean)*32,H[1]-Math.cos(lean)*32], hd=[S[0]+Math.sin(lean)*11+1.5,S[1]-11];
    const seg=(p,ang,l)=>[p[0]+Math.sin(ang*R)*l,p[1]+Math.cos(ang*R)*l], t1=15+40*a, k1=seg(H,t1,24), f1=seg(k1,t1-(15+60*a),23), t2=-(8+28*a), k2=seg(H,t2,24), f2=seg(k2,t2-(10+85*a),23);
    const ua1=-(12+40*a), e1=seg(S,ua1,15), h1=seg(e1,ua1+(40+70*a),14), ua2=10+40*a, e2=seg(S,ua2,15), h2=seg(e2,ua2+(60+50*a),14);
    const low=Math.max(f1[1],f2[1]), dy=-1.5-low, q=v=>v.map(n=>n.toFixed(1)).join(" "), L=(...p)=>"M"+p.map(q).join("L");
    return bb(w,d,h,`<g transform="translate(0 ${dy.toFixed(1)})">`+lim(L(S,e2,h2),"#e8b896",5)+lim(L(H,k2,f2),"#e8b896",6.4)+pa(`M${q([H[0]-6,H[1]])}L${q([S[0]-6,S[1]+2])}Q${q([S[0],S[1]-3])} ${q([S[0]+6,S[1]+2])}L${q([H[0]+6,H[1]])}Z`,c)+lim(L(H,k1,f1),sk,6.4)+lim(L(S,e1,h1),sk,5)+pa(`M${q([H[0]-6.5,H[1]-3])}H${H[0]+6.5}L${q([H[0]+7,H[1]+9])}H${H[0]-7}Z`,sh)+el2(hd[0],hd[1],7.4,8.4,sk)+pa(`M${q([hd[0]-7.4,hd[1]-1])}C${q([hd[0]-7,hd[1]-11])} ${q([hd[0]+7,hd[1]-11])} ${q([hd[0]+7.2,hd[1]-3])}C${q([hd[0]+2,hd[1]-6])} ${q([hd[0]-4,hd[1]-4])} ${q([hd[0]-7.4,hd[1]-1])}Z`,hc)+"</g>"); }
  const hr=o.hr||.13, H=100*hr, lf=Math.max(.3,Math.min(.48,.47-(hr-.125)*1.3)), L=100*lf, ys=-100+H+2, T=100-H-2-L, yh=ys+T, tw=8.5+(hr-.125)*44, hy=-100+H/2, lw=tw*.52, aw=tw*.42;
  const hand=[tw+4,ys+T*.98];
  return bb(w,d,h,[-1,1].map(k=>lim(`M${k*tw*.48} ${yh+4}L${k*tw*.5} -3`,sk,lw)).join("")+[-1,1].map(k=>el2(k*tw*.52,-2.6,lw*.8,2.6,"#4a4f5c")).join("")+pa(`M${-tw*.95} ${yh-3}H${tw*.95}L${tw} ${yh+L*.3}H1L0 ${yh+5}L-1 ${yh+L*.3}H${-tw}Z`,sh)
    +pa(`M${-tw} ${ys+4}Q${-tw} ${ys} ${-tw+4} ${ys}H${tw-4}Q${tw} ${ys} ${tw} ${ys+4}L${tw*.95} ${yh}H${-tw*.95}Z`,c)+[-1,1].map(k=>lim(`M${k*(tw-1)} ${ys+3}L${k*hand[0]} ${hand[1]}`,sk,aw)).join("")
    +(o.cane?ln(`M${hand[0]} ${hand[1]-2}V-1`,"#8a5a32",2.6)+ln(`M${hand[0]-3} ${hand[1]-2}H${hand[0]+1}`,"#8a5a32",2.6):"")
    +pa(`M-2.5 ${ys-3}h5v4h-5z`,sk)+el2(0,hy,H*.42,H*.5,sk)+pa(`M${-H*.42} ${hy-H*.04}C${-H*.46} ${hy-H*.64} ${H*.46} ${hy-H*.64} ${H*.42} ${hy-H*.04}C${H*.3} ${hy-H*.32} ${-H*.3} ${hy-H*.32} ${-H*.42} ${hy-H*.04}Z`,hc)
    +ci(-H*.15,hy+H*.06,Math.max(.9,H*.035),"#3b2f2a",NN)+ci(H*.15,hy+H*.06,Math.max(.9,H*.035),"#3b2f2a",NN)+ln(`M${-H*.1} ${hy+H*.25}q${H*.1} ${H*.07} ${H*.2} 0`,"#a5604e",1.3));
};
// 윗니 한 줄(아래에서 올려다본 모양): t 앞니부터 어금니까지 8칸 [0 빈칸, 1 젖니, 2 간니], hl 새로 난 칸
ART.body6Jaw=(w,d,h,o)=>{
  const t=o.t||[2,2,2,2,2,2,2,0], W=[8.4,7.4,7.8,8.6,8.6,11.4,10.8,10.2], pos=i=>{ const s=i/7; return [5+33*Math.sin(Math.min(1,s*1.35)*Math.PI/2),-86+72*Math.pow(s,1.15)]; };
  let g=ln(`M${-pos(7)[0]} ${pos(7)[1]+6}`+seq(8,i=>{ const [x,y]=pos(7-i); return `L${-x} ${y}`; }).join("")+seq(8,i=>{ const [x,y]=pos(i); return `L${x} ${y}`; }).join("")+`L${pos(7)[0]} ${pos(7)[1]+6}`,"#e88f8f",19)+ln("M-26-24C-22-60 22-60 26-24","#f6b8b0",16);
  for(const k of [-1,1]) for(let i=0;i<8;i++){ const [x,y]=pos(i), s=t[i]; if(!s){ g+=ci(k*x,y,2,"#c86f73",NN); continue; } const r=W[i]*(s===1?.72:1)/2; g+=(i>=5||s===1&&i>=3?`<rect x="${(k*x-r).toFixed(1)}" y="${(y-r).toFixed(1)}" width="${(2*r).toFixed(1)}" height="${(2*r).toFixed(1)}" rx="${(r*.45).toFixed(1)}" style="fill:${s===1?"#fff4dc":"#ffffff"}"/>`:el2(k*x,y,r,r*.8,s===1?"#fff4dc":"#ffffff"))+(o.hl===i?ci(k*x,y,r+3.2,"none",`style="fill:none;stroke:var(--sun);stroke-width:2.4"`):""); }
  return bb(w,d,h,g);
};
Object.assign(SIZE,{body6Womb:[110,80,150],body6Kid:[50,40,170],body6Jaw:[110,80,110]});

const [BABY,GROW,AGE,EXERCISE]=(()=>{
  const LG="흔한 범위로 계산한 값이에요. 사람마다 달라요.", MODEL="모양을 보여 주려고 만든 단순한 모형이에요. 사람마다 달라요.";
  // 표 사이 값을 곧게 이어서 읽어요
  const lerp=(X,Y,v)=>{ if(v<=X[0]) return Y[0]; for(let i=1;i<X.length;i++) if(v<=X[i]) return Y[i-1]+(Y[i]-Y[i-1])*(v-X[i-1])/(X[i]-X[i-1]); return Y.at(-1); };
  const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const cdf=z=>{ const t=1/(1+.2316419*Math.abs(z)), y=t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))), p=1-Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*y; return z>=0?p:1-p; };
  const lbl=(id,x,y,z,text,o={})=>({id,x,y,z,dy:0,text,...o});
  // 막대를 y를 따라(화면 오른쪽 위로) 세워요
  const colsY=(v,{x=60,y0=170,sp=170,w=64,unit=2,id="cy",tone=()=>"acc",min=3}={})=>v.map((k,i)=>part("bar",id+i,x,y0-i*sp,{w,d:w,h:Math.max(min,k*unit),m:tone(i),grow:1,delay:i*40}));

  /* ───────── 아기가 자라는 아홉 달 ───────── */
  const BABY=(()=>{
    const WK=[4,8,12,16,20,24,28,32,36,40], CRL=[.4,1.6,6,12,16,21,25,29,33,36], WT=[0,1,14,100,300,600,1000,1700,2600,3400];
    const SIZES=[.1,.2,.5,1,2,3,5,7,10], dif=x=>x*x*250, dur=s=>s<60?num1(Math.round(s*10)/10)+"초":s<3600?Math.round(s/60)+"분":num1(Math.round(s/360)/10)+"시간";
    const ITEMS=[["산소","rbc",{o2:2}],["영양분","sugar",{}],["노폐물","sugar",{text:"CO₂",fs:20,m:"#d5dbe3"}],["해로운 것","sugar",{text:"!",m:"#f2b9b0"}]];
    const PRAC=[["숨쉬기 연습",10,"lungO","허파는 공기 대신 양수로 차 있어요. 산소는 탯줄로 받으면서 가슴을 오르내리는 연습을 해요."],["양수 삼키기",12,"stomachO","양수를 삼키고 소변으로 내보내요. 그래서 양수가 늘 새로 돌고, 위와 창자도 미리 일해 봐요."],["소리 듣기",24,"brainO","소리에 반응하기 시작해요. 몸을 타고 오는 엄마 목소리가 가장 잘 들려요."],["발차기",18,"muscleO","근육과 관절을 쓰며 튼튼해져요. 엄마는 보통 18~20주쯤부터 움직임을 느껴요."]];
    // 태어난 날: 평균 280일, 표준 편차 9일로 1만 명
    const births=memo(()=>{ const r=rng(40); return seq(10000,()=>Math.round(280+9*gauss(r))); });
    const share=k=>{ const b=births(), w=[0,7,14][k]; return b.filter(v=>Math.abs(v-280)<=w).length/b.length; };
    // 형제처럼 이란성 쌍둥이가 같은 유전자를 물려받은 몫: 유전자 자리 2,000곳
    const sib=memo(()=>{ const r=rng(8); let s=0; for(let i=0;i<2000;i++) s+=((r()<.5)===(r()<.5)?.5:0)+((r()<.5)===(r()<.5)?.5:0); return s/2000; });
    const sexes=memo(()=>{ const r=rng(21); let s=0; for(let i=0;i<1000;i++) if((r()<.5)===(r()<.5)) s++; return s; });
    const womb=(o={})=>part("body6Womb","wb",o.cx??-150,o.cy??10,{w:110,d:80,h:170,...o});
    return {id:"baby",title:"아기가 자라는 아홉 달",sub:"세포 하나가 아홉 달 동안 아기가 되는 길을 따라가요.",legend:LG,key:"수정란 세포 분열 배아 태아 태반 탯줄 양수 예정일 난원공 동맥관 일란성 이란성 쌍둥이",
      init:()=>({step:0,n:0,sz:3,it:0,wk:20,pr:0,rg:1,born:0,tw:0}),
      goals:[["세포 하나에서 시작해요",0],["심장이 먼저 뛰는 까닭",1],["탯줄과 태반이 하는 일",2],["달마다 크는 정도",3],["물속에서 하는 연습",4],["예정일과 태어나는 날",5],["첫 숨에 바뀌는 피의 길",6],["쌍둥이 두 종류",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["나뉜 횟수",S.n+"번",0],["세포 수",big(2**S.n)+"개",1]];
        if(s===1) return [["몸 크기",num1(SIZES[S.sz])+"mm",0],["산소가 퍼지는 시간",dur(dif(SIZES[S.sz])),1]];
        if(s===2) return [["오가는 것",ITEMS[S.it][0],1],["가는 쪽",S.it===2?"아기 → 엄마":"엄마 → 아기",0]];
        if(s===3) return [["주수",S.wk+"주",0],["앉은키",num1(lerp(WK,CRL,S.wk))+"cm",1],["몸무게",num(lerp(WK,WT,S.wk))+"g",1]];
        if(s===4) return [["연습",PRAC[S.pr][0],0],["시작",PRAC[S.pr][1]+"주쯤",1]];
        if(s===5) return [["예정일 당일",pct(share(0)),0],["고른 범위",pct(share(S.rg)),1]];
        if(s===6) return [["산소 받는 곳",S.born?"허파":"태반",1],["허파로 가는 피",S.born?"거의 모두":"적은 몫",1]];
        return [["같은 성별",S.tw?num(sexes()/10)+"%":"100%",1],["같은 유전자",S.tw?"약 "+Math.round(sib()*100)+"%":"거의 100%",1]]; },
      steps:[
        {n:"세포 하나",k:"직접 해보기",h:"세포 하나가 둘, 넷, 여덟으로",
         b:`<p>정자와 난자가 만나 <b>수정란</b> 하나가 돼요. 이 세포가 둘로 나뉘고, 그 둘이 또 나뉘어요. 나뉠 때마다 수가 두 배가 돼요.</p>`,
         c:S=>{ const v=2**S.n; return ctl(range("나뉜 횟수","n",S.n,0,45,1,S.n+"번","0번","45번"))+`<p>${!S.n?"아직 세포 하나예요. 밀어서 나뉘게 해 보세요.":S.n<7?`${S.n}번 나뉘면 ${num(v)}개예요. 처음 며칠은 커지지 않고 쪼개지기만 해요.`:S.n<21?`${big(v)}개예요. 5일째쯤 100개 남짓이 모인 작은 공이 되고, 세포마다 맡을 일이 갈라지기 시작해요.`:S.n<45?`${big(v)}개예요. 아직 어른 몸(약 30조 개)보다 적어요.`:`<b>${big(v)}개</b>예요. 모두 함께 나뉜다면 45번이면 어른 몸의 세포 수를 넘어요.`}</p>`; },
         r:`실제로는 세포가 한꺼번에 나뉘지 않고, 사라지는 세포도 많아요. 어른 몸의 30조 개도 연구에서 어림한 값이에요.`,
         scene:S=>{ const n=Math.min(S.n,5), c=2**n, cols=[1,2,2,4,4,8][n], rows=c/cols, B=seq(c,i=>part("cellO","c"+i,-140+(i%cols-(cols-1)/2)*46,(Math.floor(i/cols)-(rows-1)/2)*46,{w:[80,64,52,42,38,36][n],d:[60,48,38,30,27,26][n],h:[90,72,58,48,42,40][n],m:S.n>5?"#f6cbbd":"#fbdcd0",delay:i*15})), bar=part("bar","bar",190,0,{w:60,d:60,h:8+S.n/45*200,m:S.n>=45?"sun":"acc",grow:1}), base=part("pad","pb",190,0,{w:96,d:96,h:3});
           return {B:[...B,base,{...bar,z:3}],L:[lbl("cl",-140,rows*23+20,0,S.n>5?"세포 무리 (일부만 그렸어요)":c===1?"수정란":`세포 ${c}개`,{dy:40,tone:"mute"}),above({...bar,z:3},big(2**S.n)+"개",{tone:S.n>=45?"sun":""}),under(base,"세포 수 (45번이 끝)")],V:[[190,0,220],[-140,0,0]]}; }},
        {n:"심장이 먼저",k:"직접 해보기",h:"왜 심장부터 뛸까요?",
         b:`<p>아주 작을 때는 산소가 저절로 스며들어(<b>확산</b>) 세포까지 가요. 그런데 몸이 커지면 어떨까요? 크기를 바꿔 산소가 몸 가운데까지 퍼지는 시간을 보세요.</p>`,
         c:S=>{ const x=SIZES[S.sz], t=dif(x); return ctl(range("몸의 크기","sz",S.sz,0,8,1,num1(x)+"mm","0.1mm","10mm"))+`<p>${x<1?`${dur(t)}면 퍼져요. 이 크기에서는 스며드는 것만으로 충분해요.`:x<2?`벌써 ${dur(t)}가 걸려요. 크기가 10배면 시간은 <b>100배</b>예요.`:`${dur(t)}나 걸려 너무 늦어요. 그래서 몸이 2~3mm쯤일 때 <b>심장이 먼저</b> 뛰며 피를 돌려요.`}</p>`; },
         r:`물속 산소가 퍼지는 빠르기로 어림했어요. 심장은 임신 6주쯤이면 초음파로 깜빡이는 것을 볼 수 있어요.`,
         scene:S=>{ const x=SIZES[S.sz], k=Math.log10(x*10)/2, t=dif(x), e=part("cellO","emb",-150,0,{w:50+k*90,d:40+k*60,h:56+k*100,m:"#fbdcd0"}), o=part("rbc","o2",-150,-150,{o2:2}), hrt=part("heartO","hrt",-40,190,{w:50,d:40,h:x>=2?90:30,off:x<2,beat:.5}), b=part("bar","tb",170,0,{w:60,d:60,h:20+Math.log10(t)*42,m:x>=2?"bad":x>=1?"sun":"acc",grow:1}), base=part("pad","tp",170,0,{w:96,d:96,h:3});
           return {B:[o,e,hrt,base,{...b,z:3}],L:[under(e,`몸 ${num1(x)}mm`),above(o,"산소",{tone:"mute"}),under(hrt,x>=2?"심장이 뛰어요":"아직 심장 없음",{tone:x>=2?"sun":"mute"}),above({...b,z:3},dur(t),{tone:x>=2?"bad":""}),under(base,"가운데까지 퍼지는 시간")],W:[{...link(o,e,{gap:14}),flow:go2(1.8,"acc")},x>=2?{...link(hrt,e,{gap:14}),flow:go2(.9,"bad")}:null].filter(Boolean),V:[[170,0,240]]}; }},
        {n:"탯줄과 태반",k:"직접 해보기",h:"엄마와 아기 사이의 주고받기",
         b:`<p>아기는 <b>태반</b>에서 엄마 피와 얇은 벽을 사이에 두고 필요한 것을 주고받아요. 둘은 <b>탯줄</b>로 이어져요. 무엇이 오가는지 골라 보세요.</p>`,
         c:S=>ctl(picks("무엇이 오갈까요?","it",ITEMS.map(t=>t[0]),S.it))+`<p>${["엄마 피의 산소가 벽을 넘어 아기 피로 가요. 두 사람의 피는 섞이지 않아요.","당과 몸을 짓는 재료가 아기 쪽으로 건너가요.","이산화탄소와 노폐물은 거꾸로 엄마 쪽으로 가요. 엄마의 허파와 콩팥이 대신 내보내요.","알코올, 담배 성분 같은 것도 꽤 잘 건너가요. 그래서 임신 중에는 피하라고 하고, 약도 먼저 의사와 상의해요."][S.it]}</p>`,
         r:`탯줄 속 핏줄은 셋이에요. 산소가 많은 피는 정맥 하나로 아기에게 가고, 동맥 둘로 돌아와요. 어른 몸과 반대예요.`,
         scene:S=>{ const [nm,art,o]=ITEMS[S.it], m=part("vessel","mom",-220,30,{w:150,d:70,h:56}), wb=womb({cx:150,cy:30,hl:1,wk:30}), it=part(art,"it",-30,30,{...o,...(art==="rbc"?{}:{w:40,d:34,h:46})}), bad=S.it===3;
           return {B:[m,wb,it],L:[under(m,"엄마 핏줄"),under(wb,"태반에서 탯줄로",{tone:"sun"}),above(it,nm,{tone:bad?"bad":""})],W:[{...link(m,wb,{back:S.it===2}),flow:go2(1.3,bad?"bad":S.it===2?"acc":"sun")}]}; }},
        {n:"달마다 크기",k:"직접 해보기",h:"주마다 얼마나 클까요?",
         b:`<p>주수를 바꿔 보세요. 막대는 주마다의 몸무게예요. 처음에는 모양을 만드는 데 바쁘고, 뒤로 갈수록 <b>몸무게가 빠르게</b> 붙어요.</p>`,
         c:S=>{ const L=lerp(WK,CRL,S.wk), g=lerp(WK,WT,S.wk); return ctl(range("임신 주수","wk",S.wk,8,40,4,S.wk+"주","8주","40주"))+`<p>${S.wk}주(약 ${Math.round(S.wk/4.35)}달)에는 앉은키 ${num1(L)}cm, 몸무게 ${num(g)}g쯤이에요.${S.wk>=28?` 28주부터 40주까지 붙는 몸무게가 다 자란 몸무게의 <b>${Math.round((3400-1000)/3400*100)}%</b>예요.`:S.wk<=12?" 이때까지 팔다리와 기관의 모양이 거의 다 갖춰져요.":""}</p>`; },
         r:`앉은키는 머리부터 엉덩이까지예요. 다 자라 태어나는 아기의 몸무게는 2.5~4kg쯤으로 폭이 넓어요. 주수는 마지막 월경 첫날부터 세요.`,
         scene:S=>{ const w=womb({wk:S.wk,cx:-170,h:110+S.wk*1.8}), v=WK.slice(1).map(k=>lerp(WK,WT,k)), at=WK.indexOf(S.wk)-1, B=chart(v,{x:40,sp:34,w:24,d:50,unit:.05,id:"wt",lag:15,tone:i=>i===at?"sun":"acc"});
           return {B:[w,...B],L:[under(w,`${S.wk}주`),above(B[at],num(v[at])+"g",{tone:"sun"}),lbl("ax",176,60,0,"8주 → 40주",{tone:"mute"})]}; }},
        {n:"물속에서",k:"직접 해보기",h:"태어나기 전에 미리 연습해요",
         b:`<p>아기는 따뜻한 물(<b>양수</b>) 속에 떠 있어요. 물은 부딪힘을 막고 마음껏 움직일 자리를 줘요. 아기는 여기서 바깥 생활을 미리 연습해요.</p>`,
         c:S=>ctl(picks("무엇을 연습할까요?","pr",PRAC.map(t=>t[0]),S.pr))+`<p>${PRAC[S.pr][1]}주쯤부터 ${PRAC[S.pr][3]}</p>`,
         r:`시작하는 주수는 연구와 아기마다 몇 주씩 달라요. 임신 중반부터는 아기 소변이 양수의 큰 몫이에요.`,
         scene:S=>{ const [nm,wk,art]=PRAC[S.pr], w=womb({wk:Math.max(wk,16),cx:-120,h:190}), o=part(art,"pr",150,0,art==="muscleO"?{w:50,d:40,h:150,s:.6}:{}); return {B:[w,o],L:[under(w,"양수 속 아기"),above(o,nm,{tone:"sun"}),under(o,wk+"주쯤부터",{tone:"mute"})]}; }},
        {n:"태어나는 날",k:"직접 해보기",h:"예정일에 태어날까요?",
         b:`<p>때가 되면 자궁 근육이 규칙적으로 오므라들며(<b>진통</b>) 아기를 밀어내요. 예정일은 40주째 날이에요. 모형 속 1만 명은 언제 태어났을까요?</p>`,
         c:S=>ctl(picks("어디까지 셀까요?","rg",["예정일 당일","앞뒤 1주","앞뒤 2주"],S.rg))+`<p>${S.rg?`예정일 앞뒤 ${S.rg}주 안에 <b>${pct(share(S.rg))}</b>가 태어났어요.`:`예정일 바로 그날 태어난 아기는 <b>${pct(share(0))}</b>뿐이에요.`} 예정일은 ‘이날쯤’이라는 가운데 값이에요.</p>`,
         r:`평균 280일, 표준 편차 9일로 어림한 모형이에요. 실제로는 유도 분만, 제왕 절개도 있어요. 37주부터 42주 전까지를 만삭이라고 해요.`,
         scene:S=>{ const b=births(), wks=seq(10,i=>34+i), v=wks.map(k=>b.filter(d=>Math.floor(d/7)===k).length), w=[0,7,14][S.rg], inR=k=>S.rg?(k*7+6>=280-w&&k*7<=280+w):k===40, B=chart(v,{sp:46,w:34,d:56,unit:.06,id:"bw",lag:20,tone:i=>inR(wks[i])?"sun":"acc"});
           return {B,L:[above(B[6],"40주(예정일)",{tone:"sun"}),lbl("l34",B[0].x+17,70,0,"34주",{tone:"mute"}),lbl("l43",B[9].x+17,70,0,"43주",{tone:"mute"})]}; }},
        {n:"첫 숨",k:"직접 해보기",h:"첫 숨에 피의 길이 바뀌어요",
         b:`<p>태어나기 전 허파는 물에 차 있어서 피가 잘 못 들어가요. 그래서 피는 심장 안의 <b>지름길 두 곳</b>으로 허파를 거의 건너뛰어요.</p>`,
         c:S=>ctl(picks("언제를 볼까요?","born",["태어나기 전","첫 숨 뒤"],S.born))+`<p>${S.born?"첫 숨에 허파가 펴지면 피가 허파로 쏟아져요. 압력이 바뀌어 <b>지름길이 닫혀요.</b> 이제 산소는 허파에서 받아요.":"산소는 탯줄로 받아요. 심장 벽의 구멍(난원공)과 짧은 핏줄(동맥관)이 허파를 건너뛰는 지름길이에요."}</p>`,
         r:`구멍은 첫 숨 뒤 곧 눌려 닫히고, 동맥관은 보통 며칠 안에 닫혀요. 탯줄은 태어난 뒤 묶고 잘라요.`,
         scene:S=>{ const b=S.born, h=part("heartO","hrt",0,0,{w:70,d:60,h:120,beat:.3}), l=part("lungO","lung",-150,-150,{s:b?1:.05,off:!b}), c=part("vessel","cord",-230,150,{w:130,d:60,h:44,open:b?.15:.72}), bd=part("body6Kid","bod",230,40,{hr:.25,h:130});
           return {B:[h,l,c,bd],L:[under(h,b?"지름길 닫힘":"지름길 열림",{tone:b?"ok":"sun"}),above(l,b?"허파가 펴졌어요":"물에 찬 허파",{tone:b?"":"mute"}),under(c,b?"탯줄 묶음":"탯줄(태반에서)",{tone:b?"mute":""}),under(bd,"온몸")],W:[{...link(c,h,{turn:"x"}),flow:b?null:go2(1.4,"sun"),tone:b?"mute":"road"},{...link(h,l,{gap:16}),flow:b?go2(1.2,"acc",3):null,tone:b?"acc":"mute"},{...link(h,bd),flow:go2(1.2,"bad")}]}; }},
        {n:"쌍둥이",k:"직접 해보기",h:"쌍둥이는 두 가지예요",
         b:`<p>수정란 하나가 일찍 둘로 갈라지면 <b>일란성</b>, 난자 둘이 따로 수정되면 <b>이란성</b> 쌍둥이예요. 모형으로 1,000쌍을 만들어 견줘 봐요.</p>`,
         c:S=>ctl(picks("어떤 쌍둥이일까요?","tw",["일란성","이란성"],S.tw))+`<p>${S.tw?`1,000쌍 중 성별이 같은 쌍은 <b>${num(sexes())}쌍</b>이에요. 유전자는 보통 형제처럼 절반쯤(모형 ${Math.round(sib()*100)}%) 같아요. 태반도 따로 생겨요.`:"같은 수정란에서 나와서 유전자가 거의 같고 성별도 같아요. 태반을 함께 쓰기도 해요."}</p>`,
         r:`일란성은 출산 1,000번에 3~4번쯤으로 어디서나 비슷해요. 이란성은 나라와 엄마 나이 등에 따라 크게 달라요.`,
         scene:S=>{ const w=womb({two:S.tw?2:1,wk:32,cx:110,h:190}), e1=part("cellO","e1",-220,S.tw?-60:0,{w:60,d:44,h:70,m:"#fbdcd0"}), e2=part("cellO","e2",-220,S.tw?70:0,{w:60,d:44,h:70,m:S.tw?"#fbe4b8":"#fbdcd0"});
           return {B:S.tw?[e1,e2,w]:[e1,w],L:[S.tw?above(e1,"수정란 둘",{tone:"sun"}):above(e1,"수정란 하나",{tone:"sun"}),under(w,S.tw?"태반 둘":"태반 하나")],W:(S.tw?[e1,e2]:[e1]).map(e=>({...link(e,w,{gap:30}),flow:go2(1.6)}))}; }}
      ]};
  })();

  /* ───────── 자라는 몸 ───────── */
  const GROW=(()=>{
    const BOY=[50,76,87,96,103,110,116,122,128,133,138,143,149,156,163,169,172,174,174], GIRL=[49,74,86,95,102,109,115,121,127,132,138,145,151,156,158,159,160,161,161];
    const med=(sx,a)=>lerp(seq(19,i=>i),sx?GIRL:BOY,a), sd=m=>2.2+.022*m, hrAt=a=>lerp([0,2,6,12,18],[.25,.2,.167,.143,.133],a), Z=h=>h*1.05;
    const AD=[7,8,11,10,11,6,12,18], BA=[.8,.9,1.6,1.3,2.4], TAGES=[0,.5,1,1.5,2,3,5,6,7,8,9,10,11,12,13,15,18,21];
    const teeth=a=>seq(8,i=>a>=AD[i]?2:i<5&&a>=BA[i]?1:0), newest=a=>{ let b=-1, at=-1; AD.forEach((v,i)=>{ if(v<=a&&v>at){ at=v; b=i; } }); BA.forEach((v,i)=>{ if(v<=a&&v>at&&AD[i]>a){ at=v; b=i; } }); return b; };
    const yrs=a=>a<1?Math.round(a*12)+"개월":num1(a)+"살";
    const bsize=a=>100-72*Math.exp(-a/2.3), wire=a=>100/(1+Math.exp(-(a-12)/3.6));
    // 성장 호르몬 하루 모양: t는 저녁 6시부터 지난 시간
    const gh=(t,bed,deep)=>{ const s=bed-18, pulse=(c,amp,wd)=>amp*Math.exp(-(((t-c)/wd)**2)); let v=.15+pulse(16,.18,.5)+pulse(20,.2,.5)+pulse(23,.16,.5); v+=pulse(s+1,deep?1:.42,.6)+pulse(s+3.4,deep?.4:.3,.6)+(deep?0:pulse(s+5.5,.22,.5)); return v; };
    const night=memo((bed,deep)=>{ let a=0,n=0; for(let t=0;t<24;t+=.05){ const v=gh(t,bed,deep); a+=v; if(t>=bed-18&&t<=13) n+=v; } return n/a; });
    const kids=memo((t)=>{ const r=rng(77); let k=0; for(let i=0;i<1000;i++) if(Math.abs(4.3*gauss(r))<=8.5) k++; return k; });
    const closeAt=sx=>sx?15:17;
    return {id:"growth",title:"자라는 몸",sub:"키, 이, 뇌가 자라는 때와 빠르기를 숫자로 읽어요.",legend:MODEL,key:"성장 곡선 백분위 젖니 간니 어금니 사랑니 성장 호르몬 깊은 잠 부모 키 성장판 급성장",
      init:()=>({step:0,a:0,sx:0,ga:10,off:0,ti:7,ba:6,bed:22,deep:1,dad:175,mom:161,ksx:0,va:11}),
      goals:[["머리와 몸의 비율",0],["성장 곡선 읽기",1],["이가 바뀌는 때",2],["뇌가 다 자라는 때",3],["잠과 성장 호르몬",4],["부모 키로 어림하기",5],["자람이 멈추는 까닭",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const h=med(0,S.a); return [["나이",yrs(S.a),0],["키",num(h)+"cm",1],["머리 : 키","1 : "+num1(1/hrAt(S.a)),1]]; }
        if(s===1){ const m=med(0,S.ga), h=m+S.off; return [["나이",S.ga+"살",0],["키",num(h)+"cm",0],["백분위",Math.round(cdf(S.off/sd(m))*100)+"번째",1]]; }
        if(s===2){ const a=TAGES[S.ti], t=teeth(a), b=t.filter(v=>v===1).length*4, c=t.filter(v=>v===2).length*4; return [["나이",yrs(a),0],["젖니",b+"개",1],["간니",c+"개",1]]; }
        if(s===3) return [["나이",S.ba+"살",0],["크기",Math.round(bsize(S.ba))+"%",1],["연결 정리",Math.round(wire(S.ba))+"%",1]];
        if(s===4) return [["잠든 시각",S.bed>=24?"밤 12시":"밤 "+(S.bed-12)+"시",0],["가장 큰 물결","잠든 뒤 1시간쯤",1],["밤에 나온 몫",Math.round(night(S.bed,S.deep)*100)+"%",1]];
        if(s===5){ const t=(S.dad+S.mom+(S.ksx?-13:13))/2; return [["어림 키",num1(t)+"cm",1],["흔한 범위","±8.5cm",0],["범위 안(모형)",num(kids(0)/10)+"%",0]]; }
        const v=med(S.sx,Math.min(18,S.va+1))-med(S.sx,S.va); return [["나이",S.va+"살",0],["한 해 자람",num1(v)+"cm",1],["성장판",S.va>=closeAt(S.sx)?"닫혀 가요":"열려 있어요",1]]; },
      steps:[
        {n:"머리와 몸",k:"직접 해보기",h:"아기는 왜 머리가 클까요?",
         b:`<p>갓난아기는 머리가 키의 <b>4분의 1</b>쯤이에요. 어른은 8분의 1에 가까워요. 머리는 일찍 자라고, 다리는 늦게까지 자라기 때문이에요.</p>`,
         c:S=>{ const h=med(0,S.a), r=hrAt(S.a); return ctl(range("나이","a",S.a,0,18,1,S.a+"살","0살","18살"))+`<p>키 ${num(h)}cm에 머리는 ${num1(h*r)}cm쯤이에요. ${S.a?`태어날 때와 견주면 키는 <b>${num1(h/50)}배</b>, 머리는 ${num1(h*r/12.5)}배 자랐어요.`:"갓 태어났을 때예요. 나이를 늘려 보세요."}</p>`; },
         r:`남자아이 평균에 가까운 어림값이에요. 머리가 큰 까닭은 뇌가 먼저, 빨리 자라기 때문이에요.`,
         scene:S=>{ const h=med(0,S.a), r=hrAt(S.a), H=Z(h)*1.2, k=part("body6Kid","kid",0,60,{hr:r,h:H,c:"#f2bd55"}), ad=part("body6Kid","adult",0,-170,{hr:.133,h:Z(174)*1.2}), n=Math.floor(1/r), hp=H*r, B=seq(n,i=>({id:"hd"+i,x:52,y:52,z:i*hp,w:16,d:16,h:hp-1.5,tone:i%2?"sun":"acc"}));
           const rest=1/r-n; if(rest>.05) B.push({id:"hd"+n,x:52,y:52,z:n*hp,w:16,d:16,h:rest*hp-1.5,tone:n%2?"sun":"acc"});
           return {B:[ad,k,...B],L:[under(k,`${S.a}살 · 머리 ${num1(1/r)}개`,{tone:"sun"}),under(ad,"어른 · 머리 7.5개",{tone:"mute"})],V:[[0,-170,Z(174)*1.2],[60,60,0]]}; }},
        {n:"성장 곡선",k:"직접 해보기",h:"내 점은 100명 중 몇 번째?",
         b:`<p>같은 나이 100명을 키 순서로 세운 자리가 <b>백분위</b>예요. 기둥 끝의 짙은 띠가 3~97번째예요.</p>`,
         c:S=>{ const m=med(0,S.ga), h=m+S.off, p=Math.round(cdf(S.off/sd(m))*100); return ctl(range("나이","ga",S.ga,2,18,1,S.ga+"살","2살","18살")+range("가운데와 다른 키","off",S.off,-15,15,1,(S.off>0?"+":"")+S.off+"cm","−15cm","+15cm"))+`<p>${S.ga}살 ${num(h)}cm는 작은 쪽에서 <b>${p}번째</b>쯤이에요. 한 점보다 이어지는 모양이 중요해요.</p>`; },
         r:`남자아이의 실제 성장 도표를 단순하게 흉내 냈어요. 띠 안에 94명이 들어요.`,
         scene:S=>{ const Y=a=>190-a*22, M=a=>med(0,a), m=M(S.ga), h=m+S.off, k=part("body6Kid","kid",80,Y(S.ga),{hr:hrAt(S.ga),h:Z(h),c:"#f2bd55"}), lo=a=>Z(M(a)-1.88*sd(M(a))), hi=a=>Z(M(a)+1.88*sd(M(a)));
           const B=seq(17,i=>{ const a=i+2; return {id:"cl"+a,x:-7,y:Y(a)-7,z:0,w:14,d:14,h:lo(a),tone:"thin"}; }), bd=seq(17,i=>{ const a=i+2; return {id:"bd"+a,x:-7,y:Y(a)-7,z:lo(a),w:14,d:14,h:hi(a)-lo(a),tone:a===S.ga?"acc":"dark"}; }), dot={id:"dot",x:-11,y:Y(S.ga)-11,z:Z(h)-11,w:22,d:22,h:22,tone:"sun"};
           return {B:[...B,...bd,dot,k],L:[lbl("q97",0,Y(S.ga>=10?2:18),hi(S.ga>=10?2:18),"3~97번째",{dy:-22,tone:"mute"}),above(dot,Math.round(cdf(S.off/sd(m))*100)+"번째",{tone:"sun"}),lbl("a2",0,Y(2),0,"2살",{dy:24,tone:"mute"}),lbl("a18",0,Y(18),0,"18살",{dy:24,tone:"mute"})],V:[[0,Y(18),Z(195)],[80,Y(2),0]]}; }},
        {n:"이가 바뀌는 때",k:"직접 해보기",h:"젖니 20개, 간니 28~32개",
         b:`<p>먼저 나는 <b>젖니</b>는 20개예요. 젖니가 빠진 자리에 <b>간니</b>가 올라오고, 맨 뒤 큰어금니는 빈자리에 새로 나요. 그림은 위쪽 이를 아래에서 본 모습이에요.</p>`,
         c:S=>{ const a=TAGES[S.ti], t=teeth(a), b=t.filter(v=>v===1).length*4, c=t.filter(v=>v===2).length*4; return ctl(range("나이","ti",S.ti,0,TAGES.length-1,1,yrs(a),"0살","21살"))+`<p>${a<.8?"아직 이가 없어요. 잇몸 속에서 자라고 있어요.":c===0?`젖니가 나는 중이에요. 지금 ${b}개예요.`:a<7?"6살쯤 맨 뒤에 <b>첫 큰어금니</b>가 나요. 빠지는 젖니 없이 새로 나서 젖니로 착각하기 쉬워요.":b?`젖니 ${b}개와 간니 ${c}개가 섞여 있어요. 6~12살은 이가 바뀌는 때예요.`:a<17?`간니 ${c}개예요. 맨 뒤 사랑니는 아직이에요.`:`사랑니까지 나면 32개예요. 사랑니는 늦게 나거나 아예 안 나기도 해요.`}</p>`; },
         r:`실제로는 아래쪽 이가 조금 먼저 나는 등, 몇 달에서 1~2년씩 차이 나요. 젖니는 간니가 나올 자리를 지켜 줘요.`,
         scene:S=>{ const a=TAGES[S.ti], j=part("body6Jaw","jaw",0,0,{h:240,w:200,d:150,t:teeth(a),hl:newest(a)}); return {B:[j],L:[above(j,"앞니",{tone:"mute"}),under(j,"어금니 쪽",{tone:"mute"})]}; }},
        {n:"뇌가 자라는 때",k:"직접 해보기",h:"크기는 일찍, 정리는 늦게",
         b:`<p>뇌는 크기로는 아주 일찍 거의 다 자라요. 하지만 신호가 다니는 길을 다듬고 정리하는 일은 <b>20대 중반</b>까지 이어져요.</p>`,
         c:S=>{ const a=S.ba; return ctl(range("나이","ba",a,0,30,1,a+"살","0살","30살"))+`<p>${a<3?"크기가 가장 빨리 자라는 때예요. 아기 머리가 큰 까닭이에요.":a<10?`크기는 어른의 ${Math.round(bsize(a))}%쯤이에요. 자주 쓰는 길은 굵어지고, 안 쓰는 길은 정리돼요.`:a<20?"감정을 만드는 쪽은 먼저 무르익는데, 계획하고 참는 <b>앞쪽 뇌</b>는 아직 정리 중이에요.":a<26?"앞쪽 뇌의 정리도 거의 끝나 가요.":"정리는 거의 끝났지만, 새로 배우면 길은 계속 바뀌어요."}</p>`; },
         r:`정리 정도는 모양만 보여 주는 어림 곡선이에요. 자라는 빠르기는 사람마다 달라요.`,
         scene:S=>{ const a=S.ba, s=bsize(a), w=wire(a), br=part("brainO","br",-140,90,{w:60+s*.6,d:50+s*.4,h:50+s*1.3}), b1=part("bar","b1",60,30,{w:60,d:60,h:8+s*1.6,m:"acc",grow:1}), b2=part("bar","b2",60,-110,{w:60,d:60,h:8+w*1.6,m:"sun",grow:1});
           return {B:[br,b1,b2],L:[under(br,a+"살의 뇌"),above(b1,"크기 "+Math.round(s)+"%"),above(b2,"정리 "+Math.round(w)+"%",{tone:"sun"})],V:[[60,30,175],[60,-110,175]]}; }},
        {n:"잠과 자람",k:"직접 해보기",h:"키는 잘 때 큰다는 말",
         b:`<p>키를 키우는 <b>성장 호르몬</b>은 하루 내내 물결처럼 나와요. 가장 큰 물결은 잠든 뒤 처음 찾아오는 <b>깊은 잠</b> 때 나와요.</p>`,
         c:S=>ctl(range("잠드는 시각","bed",S.bed,20,24,1,S.bed>=24?"밤 12시":"밤 "+(S.bed-12)+"시","밤 8시","밤 12시")+GAP+picks("잠의 질","deep",["자꾸 깬 밤","푹 잔 밤"],S.deep))+`<p>${S.deep?`큰 물결은 시계가 아니라 <b>잠든 때</b>를 따라 움직여요. 이 모형에서는 하루 양의 ${Math.round(night(S.bed,S.deep)*100)}%가 밤에 나와요.`:"깊은 잠이 자꾸 끊기면 큰 물결이 작아져요. 오래 자는 것만큼 푹 자는 것도 중요해요."}</p>`,
         r:`하루 모양만 보여 주는 모형이에요. 잠을 늘린다고 키가 끝없이 크지는 않아요.`,
         scene:S=>{ const Y=t=>230-t*19, Zg=v=>30+v*150, s=S.bed-18, pts=seq(241,i=>{ const t=i/10; return [0,Y(t),Zg(gh(t,S.bed,S.deep))]; }), ck=part("clock","ck",200,-90,{t:(S.bed%12||12)/12}), pk=s+1;
           return {B:[ck],W:[{p:pts,tone:"sun"},{p:[[0,Y(s),8],[0,Y(13),8]],tone:"acc"},{p:[[0,Y(0),Zg(0)],[0,Y(24),Zg(0)]],tone:"mute"}],L:[lbl("pk",0,Y(pk),Zg(gh(pk,S.bed,S.deep))+24,S.deep?"가장 큰 물결":"작아진 물결",{tone:S.deep?"sun":"mute"}),lbl("sl",0,Y((s+13)/2),8,"잠",{dy:22,tone:"mute"}),lbl("ev",0,Y(0),0,"저녁 6시",{dy:22,tone:"mute"}),lbl("dy",0,Y(20),0,"낮",{dy:22,tone:"mute"}),under(ck,"잠든 시각")],V:[[0,Y(24),Zg(1.2)],[0,Y(0),0]]}; }},
        {n:"부모 키로",k:"직접 해보기",h:"부모 키로 어림하는 식",
         b:`<p>아들은 <b>(아빠 + 엄마 + 13) ÷ 2</b>, 딸은 <b>(아빠 + 엄마 − 13) ÷ 2</b>예요. 13은 어른 남녀의 평균 키 차이예요.</p>`,
         c:S=>{ const t=(S.dad+S.mom+(S.ksx?-13:13))/2; return ctl(range("아빠 키","dad",S.dad,160,190,1,S.dad+"cm","160cm","190cm")+range("엄마 키","mom",S.mom,148,175,1,S.mom+"cm","148cm","175cm")+picks("아이","ksx",["아들","딸"],S.ksx))+`<p>어림 키 ${num1(t)}cm, 오차까지 <b>${num1(t-8.5)}~${num1(t+8.5)}cm</b>예요. 모형 1,000명 중 ${num(kids(0))}명이 이 안이에요.</p>`; },
         legend:SIM,
         scene:S=>{ const t=(S.dad+S.mom+(S.ksx?-13:13))/2, d=part("body6Kid","dad",0,170,{h:Z(S.dad),c:"#5d86cf"}), m=part("body6Kid","mom",0,40,{h:Z(S.mom),c:"#d9574a",hc:"#5a3a2a"}), k=part("body6Kid","kid",0,-100,{h:Z(t),c:"#f2bd55"}), rg={id:"rg",x:-7,y:-157,z:Z(t-8.5),w:14,d:14,h:Z(17),tone:"sun"};
           return {B:[d,m,k,rg],L:[under(d,"아빠 "+S.dad+"cm",{tone:"mute"}),under(m,"엄마 "+S.mom+"cm",{tone:"mute"}),under(k,(S.ksx?"딸 ":"아들 ")+num1(t)+"cm",{tone:"sun"}),above(rg,`${num(t-8.5)}~${num(t+8.5)}cm`,{tone:"sun"})]}; }},
        {n:"멈추는 까닭",k:"직접 해보기",h:"키는 언제 멈출까요?",
         b:`<p>뼈 끝의 연골판(<b>성장판</b>)이 길어지며 키가 커요. 사춘기 호르몬은 급성장을 일으킨 뒤 이 판을 뼈로 바꿔 <b>닫아요.</b></p>`,
         c:S=>{ const v=med(S.sx,Math.min(18,S.va+1))-med(S.sx,S.va), c=closeAt(S.sx); return ctl(picks("누구를 볼까요?","sx",["남자아이","여자아이"],S.sx)+GAP+range("나이","va",S.va,0,17,1,S.va+"살","0살","17살"))+`<p>${S.va<1?"첫해에는 25cm 넘게 자라요. 평생 가장 빨라요.":S.va<c-5?`한 해 ${num1(v)}cm쯤 꾸준히 자라요.`:S.va<c?`사춘기 급성장이에요. 한 해 ${num1(v)}cm쯤 자라요.`:"성장판이 닫혀 가요. 자라는 양이 거의 없어져요."} 보통 여자는 15살, 남자는 17살 안팎에 닫혀요.</p>`; },
         r:`막대는 평균 키의 해마다 차이예요. 한 사람의 급성장은 이보다 짧고 뾰족해요. 닫히는 나이는 사람마다 몇 년씩 달라요.`,
         scene:S=>{ const v=seq(18,a=>med(S.sx,a+1)-med(S.sx,a)), open=S.va<closeAt(S.sx), bn=part("boneO","bn",-290,0,{h:170,w:44,d:36}), B=chart(v,{x:-150,sp:24,w:18,d:40,unit:6,id:"v",lag:10,tone:i=>i===S.va?"sun":i>=closeAt(S.sx)?"off":"acc"}), pl=open?[34,136].map((z,i)=>({id:"pl"+i,x:-298,y:-8,z,w:16,d:16,h:6,...CYL,tone:"sun"})):[];
           return {B:[bn,...pl,...B],L:[under(bn,open?"성장판 열림":"성장판 닫힘",{tone:open?"sun":"mute"}),above(B[S.va],num1(v[S.va])+"cm",{tone:"sun"}),lbl("ax",B[17].x+9,60,0,"17살",{tone:"mute"})]}; }}
      ]};
  })();

  /* ───────── 나이가 든다는 것 ───────── */
  const AGE=(()=>{
    const telo=n=>Math.max(0,10000-100*n), REP=[.99,.999,.9999], amp=a=>Math.max(1,18.5-.3*a), near=a=>100/amp(a);
    const musc=(a,lazy)=>{ const k=lazy?1:.5; return 100-k*(.5*Math.max(0,Math.min(a,50)-30)+1*Math.max(0,a-50)); };
    const speed=a=>100-.9*(a-20), know=a=>100+.8*(Math.min(a,65)-20)-.6*Math.max(0,a-70);
    // 어릴 때 떠나는 몫이 p일 때 1,000명이 떠난 나이
    const life=memo(p=>{ const r=rng(66); return seq(1000,()=>{ const u=r(), g=gauss(r), k=r(); return u<p/100?Math.floor(k*5):Math.max(20,Math.min(104,Math.round(73+11*g))); }); });
    const HAB=[["몸 움직이기","muscleO",{w:50,d:40,h:150,s:.7},[["chest",1],["leg",1]],"숨이 차는 운동과 근력 운동은 심장, 근육, 뼈를 함께 지켜요. 나이 들어 시작해도 도움이 됐다는 연구가 많아요."],["푹 자기","clock",{t:.9},[["head",1]],"자는 동안 뇌는 기억을 정리하고 찌꺼기를 치워요. 잠이 늘 모자라면 여러 병과 관련이 있었어요."],["사람 만나기","crowd",{n:4,w:120,d:100},[["head",1],["chest",.5]],"사람과 어울리고 새로 배우는 사람이 기억력을 더 오래 지키는 경향이 있었어요."],["담배 멀리하기","lungO",{},[["chest",1],["neck",.6]],"담배는 허파와 핏줄을 상하게 하고 DNA의 흠을 늘려요. 끊으면 나이와 상관없이 위험이 줄어요."],["햇볕 가리기","cellO",{m:"#f6d3bf"},[["arm",1],["head",.5]],"강한 자외선은 피부 세포의 DNA에 흠을 내요. 주름과 피부암이 생길 가능성이 커져요."]];
    return {id:"aging",title:"나이가 든다는 것",sub:"세포부터 눈, 근육, 기억까지 나이가 들며 바뀌는 것을 숫자로 봐요.",legend:EX,key:"노화 텔로미어 세포 분열 DNA 수리 노안 수정체 근감소 처리 속도 기대 수명 건강 수명",
      init:()=>({step:0,n:0,rp:1,yr:40,ea:40,ma:60,lz:1,ka:40,cd:30,le:83,he:66,hb:0}),
      changed:(S,k)=>{ if(k==="le"&&S.he>S.le) S.he=S.le; if(k==="he"&&S.he>S.le) S.he=S.le; },
      goals:[["세포가 나뉘는 횟수",0],["고장과 수리가 쌓이면",1],["가까운 글씨가 흐려지는 까닭",2],["근육과 뼈의 변화",3],["빠르기와 아는 것",4],["평균 수명 읽는 법",5],["건강 수명",6],["할 수 있는 일",7]],
      hud:S=>{ const s=S.step;
        if(s===0) return [["나뉜 횟수",S.n+"번",0],["마개 길이",num(telo(S.n))+"쌍",1],["세포",S.n>=50?"멈춤":"나뉠 수 있어요",S.n>=50?1:0]];
        if(s===1){ const left=10000*(1-REP[S.rp]); return [["하루 남는 흠",num1(Math.round(left*10)/10)+"개",1],[S.yr+"년 동안",big(left*365*S.yr)+"개",1]]; }
        if(s===2) return [["나이",S.ea+"살",0],["초점 맞추는 힘",num1(amp(S.ea))+"디옵터",1],["가까운 점",num(near(S.ea))+"cm",1]];
        if(s===3) return [["나이",S.ma+"살",0],["근육(가장 많을 때 = 100)",num(musc(S.ma,S.lz)),1]];
        if(s===4) return [["나이",S.ka+"살",0],["처리 빠르기",num(speed(S.ka)),1],["아는 것",num(know(S.ka)),1]];
        if(s===5){ const v=life(S.cd), ad=v.filter(x=>x>=20); return [["평균",num(mean(v))+"살",1],["어른이 된 사람만",num(mean(ad))+"살",0]]; }
        if(s===6) return [["기대 수명",S.le+"년",0],["건강 수명",S.he+"년",0],["아프며 지내는 해",(S.le-S.he)+"년",1]];
        return [["고른 습관",HAB[S.hb][0],1]]; },
      steps:[
        {n:"나뉘는 횟수",k:"직접 해보기",h:"세포도 나뉠 수 있는 횟수가 있어요",legend:EX,
         b:`<p>염색체 끝에는 신발 끈 끝의 플라스틱처럼 끝을 지키는 마개(<b>텔로미어</b>)가 있어요. 세포가 나뉠 때마다 이 마개가 조금씩 짧아져요.</p>`,
         c:S=>ctl(range("나뉜 횟수","n",S.n,0,60,5,S.n+"번","0번","60번"))+`<p>${S.n<50?`마개가 ${num(telo(S.n))}쌍 남았어요. 이 모형에서는 한 번에 100쌍씩 줄어요.`:"마개가 너무 짧아져서 세포가 <b>더는 나뉘지 않아요.</b> 실험실에서 사람 세포는 50번 안팎 나뉘고 멈춰요."}</p>`,
         r:`숫자는 어림한 모형이에요. 줄기세포처럼 마개를 다시 늘리는 세포도 있고, 암세포는 이 힘을 함부로 써요.`,
         scene:S=>{ const L=telo(S.n), cap=Math.max(6,6+90*(L-4000)/6000), stop=S.n>=50, c=part("cellO","cell",-250,0,{w:80,d:60,h:96,m:stop?"#e2dcdc":"#fbdcd0",lock:stop?1:0}), core={id:"chr",x:-40,y:-15,z:40,w:180,d:30,h:30,tone:"acc"}, tl={id:"tl",x:-40-cap,y:-15,z:40,w:cap,d:30,h:30,tone:stop?"bad":"sun"}, tr={id:"tr",x:140,y:-15,z:40,w:cap,d:30,h:30,tone:stop?"bad":"sun"};
           return {B:[c,tl,core,tr],L:[under(c,stop?"나뉘기 멈춤":"나뉘는 세포",{tone:stop?"bad":"mute"}),above(core,"염색체",{tone:"mute"}),{id:"cap",x:140+cap/2,y:0,z:40,dy:56,text:"끝 마개 "+num(L)+"쌍",tone:stop?"bad":"sun"}],V:[[-140,0,0],[240,0,0]]}; }},
        {n:"고장과 수리",k:"직접 해보기",h:"조금씩 남는 흠이 쌓여요",
         b:`<p>세포 속 DNA는 하루에도 <b>1만 번 넘게</b> 흠이 난다는 어림이 있어요. 거의 다 고치지만, 아주 조금 남은 흠이 수십 년 동안 쌓여요.</p>`,
         c:S=>{ const left=10000*(1-REP[S.rp]), v=left*365*S.yr; return ctl(picks("고치는 몫","rp",["99%","99.9%","99.99%"],S.rp)+GAP+range("지난 해","yr",S.yr,10,80,10,S.yr+"년","10년","80년"))+`<p>하루 1만 번 중 ${num1(Math.round(left*10)/10)}번을 못 고치면 ${S.yr}년 동안 <b>${big(v)}개</b>가 쌓여요. 작은 흠도 모이면 세포가 일을 덜 잘해요.</p>`; },
         r:`설명을 위한 단순한 계산이에요. 크게 고장 난 세포를 스스로 없애는 장치도 있어요.`,
         scene:S=>{ const left=10000*(1-REP[S.rp]), u=150/(10*365*80), at=S.yr/10-1, v=seq(8,i=>left*365*(i+1)*10), B=chart(v.map(x=>Math.min(230,x*u)),{sp:56,w:40,d:60,unit:1,id:"dm",lag:25,tone:i=>i===at?"sun":v[i]*u>230?"bad":"acc"});
           return {B,L:[above(B[at],big(v[at])+"개",{tone:"sun"}),lbl("y10",B[0].x+20,80,0,"10년",{tone:"mute"}),lbl("y80",B[7].x+20,80,0,"80년",{tone:"mute"})],V:[[B[0].x,0,240]]}; }},
        {n:"눈이 침침",k:"직접 해보기",h:"가까운 글씨가 흐려지는 까닭",legend:LG,
         b:`<p>눈 속 <b>수정체</b>는 말랑한 렌즈예요. 가까운 것을 볼 때 두꺼워지며 초점을 맞춰요. 나이가 들면 렌즈가 단단해져 이 힘이 줄어요.</p>`,
         c:S=>{ const np=near(S.ea); return ctl(range("나이","ea",S.ea,10,70,5,S.ea+"살","10살","70살"))+`<p>초점 맞추는 힘이 ${num1(amp(S.ea))}디옵터쯤이라, ${num(np)}cm보다 가까우면 흐려요.${np>35?" 책을 보는 35cm보다 멀어서 <b>팔을 쭉 뻗게 돼요.</b> 40대 중반쯤 흔히 느껴요.":" 책은 아직 편하게 읽어요."}</p>`; },
         r:`힘은 18.5 − 0.3 × 나이(디옵터)로 어림했어요. 사람마다 차이가 크고, 근시가 있으면 다르게 느껴요.`,
         scene:S=>{ const np=near(S.ea), X=cm=>-180+cm*3.4, old=S.ea>=55, me=part("body6Kid","me",-250,0,{h:180,hc:old?"#d6d3cf":"#3b2f2a",c:"#7fa3c9"}), ph=part("phone","ph",X(np),-60,{text:"가",fs:24}), bk=part("doc","bk",X(35),70,{w:44,d:16,h:52,m:"white"});
           return {B:[me,bk,ph],L:[under(me,S.ea+"살"),above(ph,"가까운 점 "+num(np)+"cm",{tone:np>35?"bad":"sun"}),under(bk,"책 35cm",{tone:"mute"})],W:[{...link(me,ph,{turn:"y"}),tone:np>35?"bad":"sun"}],V:[[X(100),0,0]]}; }},
        {n:"근육과 뼈",k:"직접 해보기",h:"근육은 30대부터 천천히 줄어요",legend:EX,
         b:`<p>30대쯤부터 근육은 조금씩 줄어요(<b>근감소</b>). 뼈도 30대쯤 가장 단단했다가 서서히 가벼워져요. 그 빠르기는 생활에 따라 달라져요.</p>`,
         c:S=>{ const m=musc(S.ma,S.lz), o=musc(S.ma,1-S.lz); return ctl(picks("생활","lz",["자주 움직여요","거의 안 움직여요"],S.lz)+GAP+range("나이","ma",S.ma,20,90,5,S.ma+"살","20살","90살"))+`<p>${S.ma}살에는 가장 많을 때의 <b>${num(m)}%</b>쯤이에요.${m!==o?` 다른 생활과는 ${num(Math.abs(m-o))}만큼 차이 나요.`:" 아직 거의 줄지 않았어요."}</p>`; },
         r:`연구마다 숫자가 달라 모양만 본 어림이에요. 나이가 많아도 근력 운동으로 근육이 늘었다는 연구가 많아요.`,
         scene:S=>{ const v=seq(8,i=>musc(20+i*10,S.lz)), at=Math.min(7,Math.floor(S.ma/10)-2), me=part("body6Kid","me",-260,40,{h:180,hc:S.ma>=60?"#d6d3cf":"#3b2f2a",c:S.lz?"#b7a5a1":"#55a66d"}), B=chart(v,{x:-110,sp:50,w:36,d:56,unit:1.8,id:"mu",lag:20,tone:i=>i===at?"sun":"acc"});
           return {B:[me,...B],L:[under(me,S.lz?"거의 안 움직임":"자주 움직임",{tone:"mute"}),above(B[at],num(v[at]),{tone:"sun"}),lbl("a20",B[0].x+18,70,0,"20대",{tone:"mute"}),lbl("a90",B[7].x+18,70,0,"90대",{tone:"mute"})]}; }},
        {n:"기억과 지혜",k:"직접 해보기",h:"빨라지는 것과 깊어지는 것",legend:EX,
         b:`<p>새것을 빨리 처리하는 힘은 20대부터 천천히 줄어요. 그런데 아는 낱말과 경험에서 오는 판단은 <b>60대까지도</b> 늘어요.</p>`,
         c:S=>ctl(range("나이","ka",S.ka,20,80,5,S.ka+"살","20살","80살"))+`<p>20살을 100으로 보면 빠르기는 ${num(speed(S.ka))}, 아는 것은 <b>${num(know(S.ka))}</b>이에요. ${S.ka<40?"아직 둘 다 높아요.":S.ka<70?"빠르기는 줄어도 아는 것으로 메우는 경우가 많아요.":"둘 다 조금씩 줄지만 사람마다 차이가 아주 커요."}</p>`,
         r:`많은 사람의 평균 모양을 단순하게 그렸어요. 꾸준히 배우고 사람을 만나는 것이 도움이 된다는 연구가 있어요.`,
         scene:S=>{ const s=speed(S.ka), k=know(S.ka), br=part("brainO","br",-170,60,{w:90,d:70,h:120}), b1=part("bar","sp",40,40,{w:60,d:60,h:s*1.3,m:"acc",grow:1}), b2=part("bar","kn",40,-110,{w:60,d:60,h:k*1.3,m:"sun",grow:1});
           return {B:[br,b1,b2],L:[under(br,S.ka+"살"),above(b1,"빠르기 "+num(s)),above(b2,"아는 것 "+num(k),{tone:"sun"})],V:[[40,-110,180]]}; }},
        {n:"평균 수명",k:"직접 해보기",h:"평균 수명 40살의 진짜 뜻",legend:SIM,
         b:`<p>옛날 평균 수명이 40살이었다는 말은 모두 40살에 떠났다는 뜻이 아니에요. 어릴 때 떠난 아이가 많으면 평균이 크게 내려가요. 1,000명으로 해 봐요.</p>`,
         c:S=>{ const v=life(S.cd), ad=v.filter(x=>x>=20); return ctl(range("어릴 때 떠나는 몫","cd",S.cd,0,40,5,S.cd+"%","0%","40%"))+`<p>평균은 <b>${num(mean(v))}살</b>이에요. 그런데 어른이 된 사람만 보면 평균 ${num(mean(ad))}살이에요. ${S.cd?"평균 하나만 보면 오해하기 쉬워요.":"아이가 거의 떠나지 않으면 둘이 같아져요."}</p>`; },
         r:`그래서 ‘65살인 사람이 앞으로 살 햇수’ 같은 숫자를 따로 봐요. 막대는 10살 단위로 센 사람 수예요.`,
         scene:S=>{ const v=life(S.cd), h=seq(11,i=>v.filter(x=>Math.min(10,Math.floor(x/10))===i).length), B=chart(h,{sp:46,w:34,d:56,unit:.7,id:"lf",lag:15,tone:i=>i===0?"bad":"acc"}), m=mean(v), mx=B[0].x+17+m/10*46;
           return {B,L:[lbl("mean",mx,-60,0,"평균 "+num(m)+"살",{tone:"sun",dy:-6}),lbl("l0",B[0].x+17,80,0,"0~9살",{tone:"mute"}),lbl("l100",B[10].x+17,80,0,"100살~",{tone:"mute"})],W:[{p:[[mx,-40,0],[mx,40,0]],tone:"sun"}]}; }},
        {n:"건강 수명",k:"직접 해보기",h:"오래 사는 것과 건강히 사는 것",legend:EX,
         b:`<p><b>기대 수명</b>은 얼마나 오래 사는지, <b>건강 수명</b>은 큰 병 없이 지내는 기간이에요. 둘 사이의 틈이 아프며 지내는 해예요.</p>`,
         c:S=>ctl(range("기대 수명","le",S.le,70,90,1,S.le+"년","70년","90년")+range("건강 수명","he",S.he,50,85,1,S.he+"년","50년","85년"))+`<p>틈은 <b>${S.le-S.he}년</b>, 삶의 ${Math.round((S.le-S.he)/S.le*100)}%예요. 요즘은 오래 사는 것만큼 이 틈을 줄이는 데 관심이 커요.</p>`,
         r:`우리나라 조사에서 기대 수명은 80대 초반, 건강 수명은 60대 중반쯤으로 나와요. 재는 법에 따라 숫자가 달라요.`,
         scene:S=>{ const X=y=>-270+y*5.2, a={id:"life",x:X(0),y:30,z:0,w:S.le*5.2,d:44,h:22,tone:"acc"}, b={id:"hl",x:X(0),y:-60,z:0,w:S.he*5.2,d:44,h:22,tone:"sun"}, g={id:"gap",x:X(S.he),y:-60,z:0,w:Math.max(1,(S.le-S.he)*5.2),d:44,h:6,tone:"ghost"}, p1=part("body6Kid","p1",X(S.he),-140,{h:120,c:"#f2bd55"}), p2=part("body6Kid","p2",X(S.le),170,{h:120,hc:"#d6d3cf",cane:1});
           return {B:[b,g,a,p1,p2],L:[under(p2,"기대 수명 "+S.le+"년"),above(p1,"건강 수명 "+S.he+"년",{tone:"sun"}),lbl("gp",X((S.le+S.he)/2),-60,0,"틈 "+(S.le-S.he)+"년",{dy:40,tone:"bad"}),lbl("z0",X(0),0,0,"0살",{dy:60,tone:"mute"})],V:[[X(90),0,0]]}; }},
        {n:"할 수 있는 일",k:"직접 해보기",h:"빠르기에는 생활도 한몫해요",legend:"연구에서 함께 나타난 경향이에요. 사람마다 달라요.",
         b:`<p>나이 드는 것을 멈출 수는 없지만, 그 빠르기에는 생활도 한몫해요. 연구에서 건강하게 나이 드는 것과 함께 나타난 습관을 골라 보세요.</p>`,
         c:S=>ctl(picks("어떤 습관일까요?","hb",HAB.map(t=>t[0]),S.hb))+`<p>${HAB[S.hb][4]}</p>`,
         r:`이런 습관도 모든 병을 막지는 못해요. 유전과 환경도 크고, 아플 때는 의료진의 도움이 필요해요.`,
         scene:S=>{ const [nm,art,o,at]=HAB[S.hb], f=part("figure","fig",-130,0,{h:230,at}), it=part(art,"hab",150,0,o); return {B:[f,it],L:[under(f,"몸에서 돕는 곳",{tone:"sun"}),above(it,nm,{tone:"sun"})],W:[{...link(f,it,{gap:24}),tone:"mute"}]}; }}
      ]};
  })();

  /* ───────── 운동하면 생기는 일 ───────── */
  const EXERCISE=(()=>{
    const ZN=[["가볍게",.5,.6,.25,"편하게 이야기할 수 있어요."],["중간",.6,.7,.55,"말은 되지만 노래는 어려워요."],["힘차게",.7,.85,.95,"몇 마디만 해도 숨이 차요."]];
    const fox=a=>220-a, tan=a=>Math.round(208-.7*a);
    const ST=[["쉴 때",70,70,5],["보통 어른, 힘껏",190,100,15],["오래 단련한 선수, 힘껏",190,160,16]], vo2=i=>ST[i][1]*ST[i][2]*ST[i][3]/100;
    const T=[3,6,10,20,30,60,90,120,240,600], sec=t=>t<60?t+"초":t/60+"분", fuel=t=>{ const ae=t/(t+75), an=1-ae, pc=an/(1+t/9); return [pc,an-pc,ae]; }, FN=["크레아틴 인산","산소 없이 당","산소로 태우기"];
    const rc=t=>Math.exp(-t/5)-2*Math.exp(-t/1.2), lvl=(t,g)=>{ const n=Math.min(3,Math.floor(t/g)); return n*5*rc(g)+5*rc(t-n*g); };
    const tm=t=>35+3*(1-Math.exp(-t/5)), hrw=t=>70+50*(1-Math.exp(-t/3));
    const ad=(w,stop,f,tau)=>stop&&w>8?f(8)*Math.exp(-(w-8)/tau):f(w), nv=w=>15*(1-Math.exp(-w/2.5)), ms_=w=>w<=3?0:10*(1-Math.exp(-(w-3)/6)), ox=w=>15*(1-Math.exp(-w/5)), rh=w=>6*(1-Math.exp(-w/6));
    const gains=(w,s)=>[ad(w,s,nv,10),ad(w,s,ms_,8),ad(w,s,ox,4)];
    const runner=(id,cx,cy,run,o={})=>part("body6Kid",id,cx,cy,{h:170,run,c:"#f2bd55",...o});
    return {id:"exercise",title:"운동하면 생기는 일",sub:"심장, 연료, 땀, 쉼까지 운동할 때 몸에서 생기는 일을 계산해 봐요.",legend:LG,key:"최대 심박 운동 세기 최대 산소 섭취량 VO2max MET ATP 크레아틴 인산 젖산 유산소 초과 회복 탈수 준비 운동",
      init:()=>({step:0,xa:20,xi:1,vs:1,ti:2,gp:3,kg:50,mn:60,hot:1,wm:0,wk:4,stop:0}),
      goals:[["박동으로 세기 어림하기",0],["산소를 가장 많이 쓰는 양",1],["시간에 따라 바뀌는 연료",2],["쉬면서 강해지기",3],["땀으로 빠지는 물",4],["준비 운동",5],["몇 주 뒤 달라지는 것",6]],
      hud:S=>{ const s=S.step;
        if(s===0){ const z=ZN[S.xi], m=fox(S.xa); return [["최대 심박(220 − 나이)",m+"회",0],["다른 식",tan(S.xa)+"회",0],["목표 박동",`${Math.round(m*z[1])}~${Math.round(m*z[2])}회`,1]]; }
        if(s===1){ const v=vo2(S.vs); return [["1분 동안 쓰는 산소",num(v)+"mL",1],["몸무게 1kg당",num1(Math.round(v/7)/10)+"mL",0],["쉴 때의",num1(Math.round(v/70/3.5*10)/10)+"배",1]]; }
        if(s===2){ const f=fuel(T[S.ti]); return [["힘껏 한 시간",sec(T[S.ti]),0],["산소로 태우는 몫",pct(f[2]),1]]; }
        if(s===3){ const g=lvl(4*S.gp-1e-9,S.gp); return [["다음 운동까지",num1(S.gp)+"일",0],["4번 한 뒤 체력",(g>=0?"+":"")+num1(Math.round(g*10)/10),1]]; }
        if(s===4){ const L=[.6,1.2][S.hot]*S.kg/70*S.mn/60; return [["빠진 물",num1(Math.round(L*10)/10)+"L",1],["몸무게의",num1(Math.round(L/S.kg*1000)/10)+"%",1]]; }
        if(s===5) return [["근육 온도",num1(Math.round(tm(S.wm)*10)/10)+"℃",1],["심장 박동",Math.round(hrw(S.wm))+"회",0]];
        return [["운동한 지",S.wk+"주",0],["쉴 때 심박",(S.wk?"−"+num1(Math.round(ad(S.wk,S.stop,rh,4)*10)/10):"0")+"회",1]]; },
      steps:[
        {n:"박동과 세기",k:"직접 해보기",h:"심장 박동으로 세기를 어림해요",
         b:`<p>운동이 세질수록 심장은 더 빨리 뛰어요. 그래서 박동 수로 세기를 어림해요. 흔히 쓰는 어림식은 <b>최대 심박 = 220 − 나이</b>예요.</p>`,
         c:S=>{ const z=ZN[S.xi], m=fox(S.xa); return ctl(range("나이","xa",S.xa,10,70,5,S.xa+"살","10살","70살")+picks("세기","xi",ZN.map(t=>t[0]),S.xi))+`<p>${z[0]} 세기는 1분에 <b>${Math.round(m*z[1])}~${Math.round(m*z[2])}회</b>쯤이에요. ${z[4]}</p>`; },
         r:`다른 식(208 − 0.7 × 나이)도 있어요. 모두 평균에서 나온 식이라 한 사람에게는 10~20회쯤 틀릴 수 있어요.`,
         scene:S=>{ const z=ZN[S.xi], m=fox(S.xa), lo=m*z[1], hi=m*z[2], k=.85, rn=runner("me",-250,40,z[3]), h=part("heartO","hrt",-60,-200,{w:60,d:50,h:90+S.xi*15,beat:S.xi/2}), b1=part("bar","mx",120,90,{w:50,d:50,h:m*k,m:"navy",grow:1}), bd={id:"zone",x:95,y:-155,z:lo*k,w:50,d:50,h:(hi-lo)*k,tone:"sun"}, base={id:"zb",x:95,y:-155,z:0,w:50,d:50,h:lo*k,tone:"ghost"};
           return {B:[rn,h,b1,base,bd],L:[under(rn,z[0]),above(b1,"최대 "+m+"회",{tone:"mute"}),above(bd,`${Math.round(lo)}~${Math.round(hi)}회`,{tone:"sun"})],V:[[120,90,200]]}; }},
        {n:"산소 최대량",k:"직접 해보기",h:"1분에 쓰는 산소를 계산해요",
         b:`<p>1분에 쓰는 산소는 <b>심박 × 한 번에 내보내는 피 × 근육이 빼 쓰는 산소</b>예요. 힘껏 할 때의 값(<b>최대 산소 섭취량</b>)은 오래 달리는 체력의 잣대예요.</p>`,
         c:S=>{ const v=vo2(S.vs), x=num1(Math.round(v/70/3.5*10)/10); return ctl(picks("누구, 언제?","vs",ST.map(t=>t[0]),S.vs))+`<p>${S.vs===0?`1분에 ${num(v)}mL쯤 써요. 1kg당 3.5mL로, 이 양을 운동 세기의 한 칸(1 MET)으로 써요.`:S.vs===1?`셋이 모두 커져서 쉴 때의 <b>${x}배</b>를 써요.`:`최대 심박은 같은데 <b>한 번에 내보내는 피</b>가 훨씬 많아서 ${x}배까지 써요.`}</p>`; },
         r:`몸무게 70kg으로 계산했어요. 오래 단련하면 주로 심장이 한 번에 내보내는 피가 늘고, 최대 심박은 거의 그대로예요.`,
         scene:S=>{ const [nm,hr,sv,ex]=ST[S.vs], v=vo2(S.vs)/70, h=part("heartO","hrt",-260,-60,{w:70,d:60,h:70+sv*.55,beat:S.vs?.6:.1}), mu=part("muscleO","mu",-60,150,{s:ex/16}), b=part("bar","vo",150,-60,{w:60,d:60,h:v*2.6,m:S.vs===2?"sun":"acc",grow:1}), base=part("pad","vb",150,-60,{w:96,d:96,h:3});
           return {B:[h,mu,base,{...b,z:3}],L:[under(h,`${hr}회 × ${sv}mL`),under(mu,`피 100mL에서 산소 ${ex}mL`),above({...b,z:3},num1(Math.round(v*10)/10)+"mL/kg/분",{tone:S.vs===2?"sun":""}),under(base,"1분에 쓰는 산소")],V:[[150,-60,200]]}; }},
        {n:"바뀌는 연료",k:"직접 해보기",h:"처음 몇 초, 몇 분, 그 뒤",
         b:`<p>근육은 <b>ATP</b>라는 작은 전지로 움직여요. 이 전지를 다시 채우는 길이 셋 있고, 힘껏 하는 시간에 따라 주로 쓰는 길이 바뀌어요.</p>`,
         c:S=>{ const t=T[S.ti], f=fuel(t); return ctl(range("힘껏 하는 시간","ti",S.ti,0,T.length-1,1,sec(t),"3초","10분"))+`<p>${f[2]>.5?`산소로 태우는 길이 ${pct(f[2])}예요. 오래 하려면 세기를 낮춰야 해요.`:f[0]>f[1]?"처음 몇 초는 근육에 쌓아 둔 <b>크레아틴 인산</b>으로 바로 채워요. 아주 빠르지만 금방 바닥나요.":"산소 없이 당을 빨리 쪼개요. 빠르지만 근육이 화끈거리며 오래 못 가요."}</p>`; },
         r:`산소로 태우는 몫 = 시간 ÷ (시간 + 75초)라는 어림식으로 계산했어요. 연구와 사람마다 조금씩 달라요.`,
         scene:S=>{ const t=T[S.ti], f=fuel(t), rn=runner("me",-120,260,t<=30?.95:t<=120?.7:.45), B=colsY(f.map(v=>v*100),{id:"fu",y0:200,sp:200,tone:i=>["sun","bad","acc"][i]});
           return {B:[rn,...B],L:[...B.map((b,i)=>above(b,pct(f[i]),{tone:f[i]===Math.max(...f)?"sun":"mute"})),...B.map((b,i)=>under(b,FN[i],{tone:"mute"})),under(rn,sec(t)+" 동안")],V:[[60,-200,210],[60,200,0]]}; }},
        {n:"쉬면서",k:"직접 해보기",h:"쉬는 동안 강해져요",legend:MODEL,
         b:`<p>운동 직후에는 오히려 힘이 떨어져요. 쉬는 동안 몸을 고치며 <b>전보다 조금 더</b> 튼튼해져요(<b>초과 회복</b>). 다음 운동은 언제가 좋을까요?</p>`,
         c:S=>{ const g=S.gp; return ctl(range("다음 운동까지 쉬는 날","gp",g,1,8,.5,num1(g)+"일","1일","8일"))+`<p>${g<1.75?"아직 회복 중에 또 하면 4번 뒤 오히려 <b>내려가요.</b>":g<=4.5?"다시 올라온 꼭대기쯤에서 하니 <b>계단처럼</b> 올라가요.":"너무 오래 쉬면 오른 만큼이 줄어서 조금만 올라가요."}</p>`; },
         r:`교과서에 흔히 나오는 단순한 그림이에요. 알맞은 쉼은 운동의 세기와 종류, 사람에 따라 달라요. 가벼운 운동은 매일 해도 괜찮아요.`,
         scene:S=>{ const g=S.gp, Tm=4*g, Y=t=>200-t*400/Tm, Zl=v=>110+v*13, pts=seq(201,i=>{ const t=i/200*Tm*.9999; return [0,Y(t),Zl(lvl(t,g))]; }), mk=seq(4,i=>({id:"ss"+i,x:-8,y:Y(i*g)-8,z:Zl(i?lvl(i*g-1e-9,g):0)-8,w:16,d:16,h:16,tone:"sun"})), end=lvl(Tm*.9999,g);
           return {B:mk,W:[{p:[[0,Y(0),Zl(0)],[0,Y(Tm),Zl(0)]],tone:"mute"},{p:pts,tone:end>=0?"acc":"bad"}],L:[lbl("st",0,Y(0),Zl(0),"처음",{dy:30,tone:"mute"}),lbl("en",0,Y(Tm),Zl(end),(end>=0?"+":"")+num1(Math.round(end*10)/10),{dy:-26,tone:end>=0?"sun":"bad"}),lbl("ax",0,Y(Tm/2),0,"■ 운동한 날",{dy:30,tone:"mute"})],V:[[0,Y(0),0],[0,Y(Tm),230]]}; }},
        {n:"땀과 물",k:"직접 해보기",h:"땀으로 빠지는 물을 어림해요",
         b:`<p>땀이 마르며 몸을 식히는 만큼 물이 빠져요. 빠진 물이 몸무게의 <b>2%</b>쯤 되면 더 쉽게 지친다고 알려져 있어요.</p>`,
         c:S=>{ const L=[.6,1.2][S.hot]*S.kg/70*S.mn/60, p=L/S.kg*100; return ctl(range("몸무게","kg",S.kg,30,90,5,S.kg+"kg","30kg","90kg")+picks("1시간 운동한 날씨","hot",["선선한 날","더운 날"],S.hot))+`<p>${num1(Math.round(L*10)/10)}L, 몸무게의 <b>${num1(Math.round(p*10)/10)}%</b>가 빠져요. ${p>=2?"목마르기 전에 쉬며 조금씩 마셔요.":"2%보다 적지만 중간중간 마셔요."}</p>`; },
         r:`땀은 사람과 날씨에 따라 시간당 0.5~2L쯤으로 차이가 커요. 물만 지나치게 많이 마시는 것도 좋지 않아요.`,
         scene:S=>{ const L=[.6,1.2][S.hot]*S.kg/70*S.mn/60, p=L/S.kg*100, rn=runner("me",-260,60,.6,{c:S.hot?"#ee8b7c":"#7fa3c9"}), bk=part("bucket","bk",-60,-170,{n:Math.min(10,Math.round(L/.3)),max:10}), b=part("bar","pc",170,110,{w:56,d:56,h:4+p*50,m:p>=2?"bad":"acc",grow:1}), ln2={id:"two",x:120,y:60,z:100,w:100,d:100,h:2,tone:"ghost"};
           return {B:[rn,bk,b,ln2],L:[under(rn,S.hot?"더운 날":"선선한 날",{tone:"mute"}),above(bk,"빠진 물 "+num1(Math.round(L*10)/10)+"L"),above(b,num1(Math.round(p*10)/10)+"%",{tone:p>=2?"bad":""}),lbl("tw",170,0,100,"2% 선",{tone:"mute"})],V:[[170,110,200]]}; }},
        {n:"준비 운동",k:"직접 해보기",h:"천천히 데우고 시작해요",legend:MODEL,
         b:`<p>갑자기 힘껏 뛰기보다 천천히 시작하면 심장과 근육이 따라올 시간이 생겨요. 몸속 온도를 올리는 이 시간이 <b>준비 운동</b>이에요.</p>`,
         c:S=>ctl(range("준비 운동 시간","wm",S.wm,0,15,1,S.wm+"분","0분","15분"))+`<p>${!S.wm?"아직 근육이 차고 뻣뻣해요. 바로 힘껏 뛰면 심장도 갑자기 바빠져요.":S.wm<8?"근육 온도가 오르며 더 부드럽게 늘어나요. 박동도 천천히 올라가요.":"근육이 2℃쯤 따뜻해졌어요. 힘을 더 빨리, 매끄럽게 낼 준비가 됐어요."}</p>`,
         r:`온도와 박동은 어림 모형이에요. 준비 운동 프로그램이 축구 같은 운동의 부상을 줄였다는 연구가 있어요. 끝날 때도 천천히 걸으며 마쳐요.`,
         scene:S=>{ const k=S.wm/15, T0=tm(S.wm), rn=runner("me",-250,40,.15+.4*k), h=part("heartO","hrt",-70,-90,{w:56,d:46,h:80+k*30,beat:k}), mu=part("muscleO","mu",-60,120,{s:k*.6}), b=part("bar","tp",160,0,{w:56,d:56,h:(T0-34)*45,m:T0>37?"sun":"acc",grow:1}), base=part("pad","tb",160,0,{w:90,d:90,h:3});
           return {B:[rn,h,mu,base,{...b,z:3}],L:[under(rn,S.wm+"분째"),above(h,Math.round(hrw(S.wm))+"회",{tone:"mute"}),under(mu,"근육"),above({...b,z:3},num1(Math.round(T0*10)/10)+"℃",{tone:T0>37?"sun":""}),under(base,"근육 온도")],V:[[160,0,200]]}; }},
        {n:"몇 주 뒤",k:"직접 해보기",h:"한 달, 석 달 뒤 달라지는 것",legend:EX,
         b:`<p>운동을 이어 가면 몸이 바뀌는 순서가 있어요. 처음 몇 주는 <b>신경</b>이 근육을 더 잘 쓰게 되고, 근육 크기는 그 뒤에 따라와요.</p>`,
         c:S=>{ const [n,m,o]=gains(S.wk,S.stop); return ctl(range("운동한 지","wk",S.wk,0,16,1,S.wk+"주","0주","16주")+picks("이어 갈까요?","stop",["계속해요","8주 뒤 그만둬요"],S.stop))+`<p>${!S.wk?"이제 시작해요. 일주일에 몇 번씩 꾸준히 한다고 봐요.":S.stop&&S.wk>8?`그만둔 지 ${S.wk-8}주예요. <b>산소 쓰는 힘</b>이 가장 먼저 줄어요.`:S.wk<4?"힘이 먼저 늘어요. 근육은 아직 거의 그대로예요.":`힘 +${Math.round(n)}%, 근육 +${Math.round(m)}%, 최대 산소 +${Math.round(o)}%예요. 쉴 때 심박도 조금 낮아져요.`}</p>`; },
         r:`흔한 모양을 어림한 그림이에요. 얼마나 바뀌는지는 처음 체력과 운동 방법에 따라 크게 달라요.`,
         scene:S=>{ const g=gains(S.wk,S.stop), rn=runner("me",-230,60,S.stop&&S.wk>8?.1:.6), B=colsY(g,{id:"ad",unit:9,tone:i=>["sun","bad","acc"][i]}), NM=["힘","근육 크기","최대 산소"];
           return {B:[rn,...B],L:[...B.map((b,i)=>(i===1?under:above)(b,`${NM[i]} +${Math.round(g[i])}%`,{tone:"mute"})),under(rn,S.stop&&S.wk>8?"쉬는 중":S.wk+"주째")],V:[[60,-170,150],[60,170,0]]}; }}
      ]};
  })();
  return [BABY,GROW,AGE,EXERCISE];
})();
