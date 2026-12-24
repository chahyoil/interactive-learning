"use strict";
/* ═════════ 3장 글자와 색으로 읽히게 ═════════
   지어낸 가게 ‘달빛 양말’의 배너와 상품 카드로 글꼴, 여백, 위계, 색 조합, 대비를 계산하고 고쳐요. */
const [TYPO,SPACE_,HIER,PALETTE,CONTRAST_]=(()=>{
  /* ───── 새 부품 ───── */
  const f3=v=>(+v).toFixed(3), FR={stand:[7,7,7,8,10],phone:[6,16,18,6,12]};
  // 세워 둔 판: 앞면에 pic(가로 vw × 세로 vh 좌표로 그린 SVG)을 붙여요. frame: stand(받침대 위 판) | phone(세운 휴대폰)
  SIZE.design3Board=[220,44,190];
  ART.design3Board=(w,d,h,o)=>{ const fr=FR[o.frame]?o.frame:"stand", [mx,mt,,b,t]=FR[fr], vw=o.vw||300, vh=o.vh||200, s=(w-2*mx)/vw, y0=d/2-t/2, Y=y0+t, ph=fr==="phone";
    let g=cube(ph?w*.28:w*.08,0,0,ph?w*.44:w*.84,d,b,MAT.steel)+cube(0,y0,b,w,t,h-b,MAT[o.m]||MAT.navy);
    if(ph) g+=onF(w*.4,h-mt*.62,w*.2,3.5,Y,"#0e1526")+onF(w*.36,b+6,w*.28,4,Y,"#8a99ad");
    return g+`<g transform="matrix(${f3(C*s)} ${f3(s/2)} 0 ${f3(s)} ${f3((mx-Y)*C)} ${f3((mx+Y)/2-(h-mt))})"><svg width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" overflow="hidden">${o.pic||""}</svg></g>`; };
  // 바닥에 눕힌 카드(색 견본, 확대경): 윗면에 pic을 붙여요
  SIZE.design3Card=[110,110,6];
  ART.design3Card=(w,d,h,o)=>{ const m=5, vw=o.vw||100, vh=o.vh||100, s=(w-2*m)/vw; return cube(0,0,0,w,d,h,MAT[o.m]||MAT.white)+`<g transform="matrix(${f3(C*s)} ${f3(s/2)} ${f3(-C*s)} ${f3(s/2)} 0 ${f3(m-h)})"><svg width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" overflow="hidden">${o.pic||""}</svg></g>`; };
  const board=(id,cx,cy,pic,o={})=>{ const fr=o.frame||"stand", [mx,mt,mb,b]=FR[fr], w=o.w||220, vw=o.vw||300, vh=o.vh||200; return part("design3Board",id,cx,cy,{w,d:fr==="phone"?34:44,h:Math.round((w-2*mx)*vh/vw+mt+mb+b),vw,vh,frame:fr,pic,m:o.m||"navy",delay:o.delay||0}); };
  const card=(id,cx,cy,pic,o={})=>{ const w=o.w||110, vw=o.vw||100, vh=o.vh||100; return part("design3Card",id,cx,cy,{w,d:Math.round((w-10)*vh/vw+10),h:o.h||6,vw,vh,pic,m:o.m||"white",delay:o.delay||0}); };

  /* ───── 판 안에 그리는 도우미 (평면 SVG) ───── */
  const SANS=FONT.replace(/"/g,"'"), SERIF="'Nanum Myeongjo','Noto Serif KR','Batang','AppleMyungjo',serif";
  const n1=v=>(+v).toFixed(1);
  const rc=(x,y,w,h,c,r=0,ex="")=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0,w))}" height="${n1(Math.max(0,h))}" rx="${r}" style="fill:${c};stroke:none;${ex}"/>`;
  const ci=(x,y,r,c,ex="")=>`<circle class="n" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" style="fill:${c};${ex}"/>`;
  const pa=(d,c,ex="")=>`<path class="n" d="${d}" style="fill:${c};${ex}"/>`;
  const ln=(pt,c,w=1.5,ex="")=>`<polyline points="${pt.map(p=>n1(p[0])+","+n1(p[1])).join(" ")}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round;${ex}"/>`;
  // 글자. o: f 글꼴, w 굵기, a 맞춤, fill(없으면 c), st/sw 테두리, ls 자간, sk 기울임(도)
  const tx=(t,x,y,sz,c,o={})=>{ let X=+x, tf=""; if(o.sk){ X+=y*Math.tan(o.sk*Math.PI/180); tf=` transform="skewX(${-o.sk})"`; }
    return `<text x="${n1(X)}" y="${n1(y)}"${tf} style="font-family:${o.f||SANS};font-size:${sz}px;font-weight:${o.w||400};fill:${o.fill||c};text-anchor:${o.a||"start"};dominant-baseline:alphabetic;${o.ls?`letter-spacing:${o.ls}px;`:""}${o.st?`stroke:${o.st};stroke-width:${o.sw||1}px;stroke-linejoin:round;`:""}">${esc(t)}</text>`; };
  const chunk=(t,n)=>t.match(new RegExp(`.{1,${n}}`,"g"));

  /* ───── 색 계산 ───── */
  const NAVY="#1f2a52", MOON="#f4c84a", CREAM="#fff6e0", INK="#1c2433", CORAL="#ef6f5e", PALE="#c9d3ee";
  const hex2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const toHex=a=>"#"+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join("");
  const lin=c=>{ c/=255; return c<=.04045?c/12.92:((c+.055)/1.055)**2.4; };          // 화면 값 → 실제 빛의 양
  const unlin=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055);            // 빛의 양 → 화면 값
  const lum=h=>{ const [r,g,b]=hex2(h).map(lin); return .2126*r+.7152*g+.0722*b; }; // 상대 밝기(WCAG)
  const ratio=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const rt=v=>(Math.floor(v*100)/100).toFixed(2);   // 대비는 올림하지 않고 버려서 보여 줘요
  const gray=v=>toHex([v,v,v]), grayOf=h=>gray(unlin(lum(h)));
  const hsl=(h,s,l)=>{ h=((h%360)+360)%360; s/=100; l/=100; const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l), f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)); return toHex([f(0),f(8),f(4)].map(v=>v*255)); };
  const mix=(a,b,t)=>{ const p=hex2(a), q=hex2(b); return toHex(p.map((v,i)=>v+(q[i]-v)*t)); };
  const onText=bg=>ratio(bg,"#ffffff")>=ratio(bg,INK)?"#ffffff":INK;

  /* ───── 달빛 양말 그림 조각 ───── */
  const moon=(x,y,r,bg,c=MOON)=>ci(x,y,r,c)+ci(x+r*.45,y-r*.25,r*.85,bg);
  const stars=(c="#e8ecff")=>[[150,22],[192,46],[118,34],[60,18],[176,14]].map(([x,y])=>ci(x,y,1.6,c)).join("");
  const SOCK="M12 0H38V42Q38 48 44 51L60 59Q69 64 66 72Q62 80 53 78L22 70Q9 66 10 53Z";
  const sock=(x,y,k,c,c2)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${f3(k)})">${pa(SOCK,c)}${rc(12,0,26,9,c2)}${rc(12,22,26,5,c2)}${rc(12,32,26,5,c2)}${pa("M53 78Q62 80 66 72Q69 64 60 59L56 57Q50 68 50 77Z",c2)}</g>`;
  const mk=(o,steps)=>({...o,steps,hud:S=>steps[S.step]?.hud?.(S)||[]});

  /* ═════════ 1. 글자 모양 고르기 ═════════ */
  const typo=(()=>{
    const FN=[["고딕",SANS],["명조",SERIF]], WT=[["가늘게",300],["보통",400],["굵게",700],["아주 굵게",900]];
    const wo=(i,bg,c)=>[{w:400,st:bg,sw:.9},{w:400},{w:700},{w:700,st:c,sw:1.3}][i];
    const sty=(i,c)=>[{f:SANS},{f:SERIF},{f:SANS,w:800,fill:"none",st:c,sw:.9,ls:1.5}][i];
    const ban=(o={})=>{ const f=o.f||SANS; return rc(0,0,300,150,NAVY)+stars()+moon(256,36,18,NAVY)+(o.sock===false?"":sock(214,62,1,CREAM,MOON))+tx(o.t||"달빛 양말",20,66,o.ts||36,CREAM,{f,w:700,...(o.to||{})})+tx(o.s||"포근한 밤을 신어요",22,98,15,PALE,{f,...(o.so||{})}); };
    const BODY="발목까지 포근하게 감싸는 도톰한 수면양말이에요. 바닥에 미끄럼 방지 점이 있어서 밤에 걸어도 안심이에요. 세탁기에 넣어도 보풀이 잘 생기지 않아요. 달빛처럼 은은한 노랑 줄무늬가 들어 있어요.";
    const page=(o={})=>{ const lines=chunk(BODY,11).slice(0,7); return rc(0,0,180,300,"#fff")+rc(12,14,156,104,"#e9edf7",8)+sock(62,24,1,NAVY,MOON)+tx("도톰 수면양말",14,146,18,INK,{w:700,...(o.title||{})})+lines.map((t,i)=>tx(t,14,174+i*18,12.5,"#3a4458",o.body||{})).join(""); };
    const VERD=[["깔끔하고 힘 있는 제목이 돼요.","작아도 또렷해서 본문에 잘 맞아요."],["격식 있고 부드러운 제목이 돼요.","읽을 만하지만, 아주 작으면 가는 획이 흐려져요."],["눈에 확 띄어요. 짧은 제목에만 쓰면 좋아요.","글자 모양을 알아보느라 읽는 속도가 뚝 떨어져요."]];
    const GRADE=[["좋아요","좋아요"],["좋아요","보통"],["좋아요","나빠요"]];
    const DIST=[.3,.5,1,2,3,5,10], need=d=>3*d/.3, len=mm=>mm<10?num1(mm)+"mm":num1(mm/10)+"cm", ANG=2*Math.atan(1.5/300)*180/Math.PI, dm=d=>d<1?Math.round(d*100)+"cm":d+"m";
    const FONTS=[["고딕",c=>({f:SANS})],["명조",c=>({f:SERIF})],["장식",c=>({f:SANS,w:800,fill:"none",st:c,sw:.9,ls:1.5})],["기울임",c=>({f:SANS,sk:12})]], USEF=[[0,0,0,0],[1,0,0,0],[1,0,2,0],[1,0,2,3]];
    const CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG="ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JONG=["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
    const SYL=["달","빛","양","말","포"], ALL=CHO.length*JUNG.length*JONG.length, split=ch=>{ const k=ch.charCodeAt(0)-0xAC00; return [CHO[Math.floor(k/588)],JUNG[Math.floor(k%588/28)],JONG[k%28]]; };
    const USE=[["배너 그림","글자를 그림으로 바꿔 배너에 넣어요.","상업용으로 써도 되는지"],["웹 글꼴","쇼핑몰 화면이 글꼴 파일을 내려받아 써요.","웹사이트에 올려도 되는지"],["로고","가게 이름을 그 글꼴로 만들어요.","로고와 상표에 써도 되는지"],["파일 나눠 주기","글꼴 파일을 다른 사람에게 줘요.","파일을 다시 나눠 줘도 되는지"]];
    const steps=[
      {n:"명조와 고딕",k:"직접 해보기",h:"붓글씨 느낌과 반듯한 느낌",
       b:`<p>획 끝에 붓을 누른 듯한 돌기가 있고 굵기가 들쭉날쭉하면 <b>명조</b>, 굵기가 고르고 끝이 반듯하면 <b>고딕</b>이에요.</p>`,
       c:S=>ctl(picks("배너 글꼴","f",FN.map(f=>f[0]),S.f))+`<p>${S.f?"차분하고 고급스러워요. 가는 획이 있어서 화면에 아주 작게 쓰면 흐려지기 쉬워요.":"또렷하고 깔끔해요. 작은 글자, 단추, 가격에 많이 써요."}</p>`,
       r:`영어 글꼴에서는 명조와 닮은 것을 세리프(serif), 고딕과 닮은 것을 산세리프(sans-serif)라고 불러요.`,
       hud:S=>[["글꼴",FN[S.f][0],1],["잘 맞는 곳",S.f?"제목, 긴 읽을거리":"단추, 가격, 작은 글",0]],
       scene:S=>{ const f=FN[S.f][1], a=board("ban",-150,0,ban({f}),{w:250,vh:150}), g=board("big",170,0,rc(0,0,200,200,"#fff")+tx("달",100,150,150,INK,{f,a:"middle"}),{w:150,vw:200,vh:200,m:"white"}); return {B:[a,g],L:[above(a,"달빛 양말 배너",{tone:"mute"}),under(g,S.f?"획 끝에 돌기가 있어요":"굵기가 고르게",{tone:"sun"})]}; }},
      {n:"굵기",k:"직접 해보기",h:"굵기가 바꾸는 목소리",
       b:`<p>같은 글꼴도 <b>굵기</b>를 바꾸면 목소리가 달라져요. 굵으면 크게 외치는 느낌, 가늘면 조용히 속삭이는 느낌이에요.</p>`,
       c:S=>ctl(picks("굵기","wt",WT.map(w=>w[0]),S.wt))+`<p>${["섬세하고 조용해요. 작은 글자에 쓰면 잘 안 보일 수 있어요.","본문에 가장 많이 쓰는 굵기예요.","제목과 가격처럼 먼저 읽혀야 할 곳에 어울려요.","힘이 아주 세요. 한 화면에 한두 군데만 써야 효과가 커요."][S.wt]}</p>`,
       r:`굵기는 100부터 900까지 숫자로 적어요. 400이 보통, 700이 굵게예요. 글꼴마다 준비된 굵기의 수가 달라요.`,
       hud:S=>[["굵기",WT[S.wt][1]+"",1],["이름",WT[S.wt][0],0]],
       scene:S=>{ const a=board("ban",0,-100,ban({t:"오늘만 30% 할인",ts:26,to:wo(S.wt,NAVY,CREAM),s:"달빛 양말 겨울 세일",sock:false}),{w:270,vh:150}), cs=WT.map((w,i)=>{ const bg=i===S.wt?"#fff3cf":"#fff"; return card("w"+i,(i-1.5)*140,120,rc(0,0,100,100,bg)+tx("가",50,74,62,INK,{a:"middle",...wo(i,bg,INK)}),{w:96,m:i===S.wt?"sun":"white"}); }); return {B:[a,...cs],L:[above(a,WT[S.wt][0],{tone:"sun"}),...cs.map((c,i)=>under(c,String(WT[i][1]),{tone:i===S.wt?"":"mute"}))]}; }},
      {n:"가독성",k:"직접 해보기",h:"잘 읽히는 것과 튀는 것",
       b:`<p>얼마나 쉽게 읽히는지를 <b>가독성</b>이라고 해요. 개성이 강한 글꼴은 눈길을 끌지만, 작게 여러 줄 쓰면 읽기 힘들어요.</p>`,
       c:S=>ctl(picks("글꼴","st",["고딕","명조","장식 글꼴"],S.st)+picks("쓰는 곳","pl",["큰 제목","작은 본문"],S.pl))+`<p>${VERD[S.st][S.pl]}</p>`,
       r:`그래서 제목에는 개성 있는 글꼴을, 본문과 가격에는 읽기 쉬운 글꼴을 나눠 쓰는 경우가 많아요.`,
       hud:S=>[["쓰는 곳",S.pl?"작은 본문":"큰 제목",0],["읽기",GRADE[S.st][S.pl],1]],
       scene:S=>{ const t=S.pl?{f:SANS}:sty(S.st,CREAM), bo=S.pl?sty(S.st,"#3a4458"):{f:SANS}, a=board("ban",-150,0,ban({f:t.f,to:t}),{w:240,vh:150}), p=board("pg",140,0,page({body:bo}),{frame:"phone",w:130,vw:180,vh:300}), bad=GRADE[S.st][S.pl]==="나빠요"; return {B:[a,p],L:[above(a,"큰 제목",{tone:S.pl?"mute":"sun"}),under(p,bad?"읽기 힘들어요":"작은 본문",{tone:bad?"bad":S.pl?"sun":"mute"})]}; }},
      {n:"크기와 거리",k:"직접 해보기",h:"멀리서 읽으려면 얼마나 크게?",legend:"30cm에서 3mm는 예로 든 출발값이에요. 거리에 비례하는 계산은 실제로 했어요.",
       b:`<p>30cm 앞 휴대폰에서 3mm 글자가 편하다고 해요. 글자가 눈에 만드는 <b>보는 각도</b>가 같으면 같은 크기로 느껴져요.</p>`,
       c:S=>{ const D=DIST[S.di]; return ctl(range("보는 거리","di",S.di,0,6,1,dm(D),"30cm","10m"))+`<p>글자 높이가 <b>${len(need(D))}</b>는 돼야 해요. ${D===.3?"출발점이에요. 보는 각도는 약 "+ANG.toFixed(2)+"°예요.":`거리가 30cm의 ${num1(D/.3)}배라서 글자도 ${num1(D/.3)}배예요.`}</p>`; },
       r:`쉽게 외우면 1m마다 1cm예요. 현수막은 크게, 휴대폰 글자는 작게 만드는 까닭이에요. 시력과 밝기에 따라 더 커야 할 때도 있어요.`,
       hud:S=>[["거리",dm(DIST[S.di]),0],["필요한 글자 높이",len(need(DIST[S.di])),1]],
       scene:S=>{ const D=DIST[S.di], k=Math.log(D/.3)/Math.log(10/.3), bx=-170+430*k, fz=24+100*k, me=part("person","me",-320,0,{h:60}), s=board("sign",bx,0,rc(0,0,160,160,"#fff")+tx("양",80,80+fz*.38,fz,NAVY,{a:"middle",w:800}),{w:130,vw:160,vh:160,m:"white"}); return {B:[me,s],L:[under(me,"나"),above(s,"글자 "+len(need(D)),{tone:"sun"}),{id:"dd",x:(bx-320)/2+10,y:0,z:0,dy:-34,text:dm(D),tone:"mute"}],W:[{...link(me,s),flow:go2(1.4,"sun",1)}],V:[[-350,0,0],[300,0,170]]}; }},
      {n:"줄 간격",k:"직접 해보기",h:"줄과 줄 사이도 글자의 일부",
       b:`<p>윗줄 글자에서 아랫줄 글자까지의 거리를 <b>줄 간격</b>이라고 해요. 글자 크기의 몇 배인지로 말해요. 16px 글자로 맞춰 봐요.</p>`,
       c:S=>{ const p=16*S.lh/100; return ctl(range("줄 간격","lh",S.lh,100,220,10,(S.lh/100).toFixed(1)+"배","1배","2.2배"))+`<p>줄과 줄 사이가 <b>${num1(p)}px</b> 떨어져 있어요. ${S.lh<130?"줄이 붙어서, 다음 줄을 찾다가 같은 줄을 또 읽기 쉬워요.":S.lh<=180?"눈이 다음 줄을 쉽게 찾아요. 본문은 1.5배 안팎이 무난해요.":"줄이 너무 떨어져 한 문단으로 안 보이고, 화면에 담기는 글도 줄어요."}</p>`; },
       r:`웹 접근성 지침(WCAG)의 가장 엄격한 단계는 문단의 줄 간격을 글자 크기의 1.5배 이상으로 하라고 해요. 줄이 적은 제목은 더 좁게 써도 돼요.`,
       hud:S=>[["줄 간격",(S.lh/100).toFixed(1)+"배",1],["한 화면에 담기는 줄",Math.floor(250/(16*S.lh/100))+"줄",0]],
       scene:S=>{ const p=16*S.lh/100, lines=chunk(BODY+" "+BODY,10), n=Math.floor(250/p), ph=board("pg",-110,0,rc(0,0,180,320,"#fff")+rc(0,0,180,40,NAVY)+tx("상품 설명",90,26,15,CREAM,{a:"middle",w:700})+lines.slice(0,n).map((t,i)=>tx(t,12,70+i*p,16,"#2c3546")).join(""),{frame:"phone",w:150,vw:180,vh:320}), z=card("zoom",160,40,rc(0,0,120,90,"#fff")+tx("발목까지",12,30,16,"#2c3546")+rc(8,34,104,Math.max(1,p-16),"rgba(239,111,94,.35)")+tx("포근하게",12,30+p,16,"#2c3546")+tx(num1(p)+"px",112,82,13,CORAL,{a:"end",w:800}),{w:130,vw:120,vh:90}); return {B:[ph,z],L:[above(ph,(S.lh/100).toFixed(1)+"배",{tone:"sun"}),under(z,"두 줄을 크게",{tone:"mute"})]}; }},
      {n:"글꼴 개수",k:"직접 해보기",h:"한 화면에 몇 가지 글꼴?",legend:"글꼴마다 보통과 굵게, 두 파일을 쓴다고 보고 셌어요.",
       b:`<p>글꼴을 많이 섞으면 화려할 것 같지만, 오히려 무엇이 중요한지 흐려져요. 배너 하나에 글꼴을 몇 가지 쓸지 바꿔 보세요.</p>`,
       c:S=>ctl(range("글꼴 가짓수","nf",S.nf,1,4,1,S.nf+"가지","1가지","4가지"))+`<p>${["하나로도 굵기와 크기만 바꾸면 충분히 나뉘어요. 통일감이 가장 커요.","제목용 하나, 본문용 하나예요. 가장 흔하고 안전한 짝이에요.","조금 어수선해져요. 셋째 글꼴이 꼭 필요한지 따져 봐요.","눈이 쉴 곳이 없어요. 어디가 중요한지 흐려졌어요."][S.nf-1]}</p>`,
       r:`글꼴을 늘리기보다 한 글꼴 안에서 굵기와 크기를 바꾸는 편이 깔끔해요. 웹에서는 글꼴마다 파일을 받아야 해서 화면도 늦게 떠요.`,
       hud:S=>[["글꼴",S.nf+"가지",1],["내려받을 글꼴 파일",S.nf*2+"개",0]],
       scene:S=>{ const u=USEF[S.nf-1], fo=(i,c)=>FONTS[u[i]][1](c), svg=rc(0,0,300,150,NAVY)+stars()+moon(262,32,16,NAVY)+tx("겨울 기획전",18,52,30,CREAM,{w:700,...fo(0,CREAM)})+tx("도톰한 수면양말을 모았어요",20,80,13,PALE,fo(1,PALE))+tx("2켤레 9,900원",20,112,20,MOON,{w:800,...fo(2,MOON)})+rc(196,104,88,28,MOON,14)+tx("지금 보기",240,123,13,NAVY,{a:"middle",w:800,...fo(3,NAVY)}), used=[...new Set(u)], a=board("ban",0,-100,svg,{w:280,vh:150}), cs=used.map((k,i)=>card("fc"+k,(i-(used.length-1)/2)*140,120,rc(0,0,100,100,"#fff")+tx("가",50,72,58,INK,{a:"middle",...FONTS[k][1](INK)}),{w:90})); return {B:[a,...cs],L:[above(a,S.nf+"가지 글꼴",{tone:S.nf>2?"bad":"sun"}),...cs.map((c,i)=>under(c,FONTS[used[i]][0],{tone:"mute"}))]}; }},
      {n:"한글 글꼴",k:"직접 해보기",h:"한글은 모아 쓰는 글자",
       b:`<p>한글은 자음과 모음을 네모 칸에 모아 써요. 같은 ‘ㄹ’도 ‘라’와 ‘달’에서 모양과 자리가 달라요. 그래서 글꼴 하나에 그릴 글자가 아주 많아요.</p>`,
       c:S=>{ const ch=SYL[S.syl], [a,b,c]=split(ch); return ctl(picks("글자 고르기","syl",SYL,S.syl))+`<p>‘${ch}’ = ${a} + ${b}${c?" + "+c:" (끝소리 없음)"}. 첫소리 19 × 가운뎃소리 21 × 끝소리 28(없음 포함) = <b>${num(ALL)}자</b>예요.</p>`; },
       r:`그래서 한글 글꼴 파일은 영문 글꼴보다 훨씬 커요. 웹에서는 자주 쓰는 2,350자만 담아 가볍게 쓰기도 해요.`,
       hud:S=>[["고른 글자",SYL[S.syl],1],["한 벌에 그릴 글자",num(ALL)+"자",0]],
       scene:S=>{ const ch=SYL[S.syl], parts=split(ch), b=board("big",0,-110,rc(0,0,200,200,"#fff")+tx(ch,100,152,150,NAVY,{a:"middle",w:700}),{w:170,vw:200,vh:200,m:"white"}), NM=["첫소리","가운뎃소리","끝소리"], cs=parts.map((j,i)=>card("j"+i,(i-1)*150,110,rc(0,0,100,100,j?["#fff3cf","#dff3e4","#e4e9f7"][i]:"#f1f2f4")+(j?tx(j,50,72,60,INK,{a:"middle",w:700}):tx("없음",50,60,22,"#8a93a6",{a:"middle"})),{w:100,m:j?"white":"off"})); return {B:[b,...cs],L:[above(b,`${num(ALL)}자 가운데 하나`,{tone:"sun"}),...cs.map((c,i)=>under(c,NM[i],{tone:"mute"}))]}; }},
      {n:"라이선스",k:"개념",h:"무료 글꼴도 조건이 있어요",
       b:`<p>글꼴도 누군가 오래 공들여 만든 작품이에요. 쓰는 조건을 적은 문서를 <b>라이선스</b>라고 해요. ‘무료’라도 어디에 쓰느냐에 따라 허락이 달라요.</p>`,
       c:S=>ctl(picks("어디에 쓸까요?","use",USE.map(u=>u[0]),S.use))+`<p>${USE[S.use][1]} 라이선스에서 <b>${USE[S.use][2]}</b>를 찾아 확인해요.</p>`,
       r:`공개 글꼴에 많이 쓰는 OFL은 상업용으로 쓸 수 있지만 글꼴 파일만 따로 파는 것은 막아요. 종류는 4장 ‘저작권과 라이선스’에서 더 봐요.`,
       hud:S=>[["쓰는 곳",USE[S.use][0],1],["할 일","라이선스 확인",0]],
       scene:S=>{ const a=board("ban",-210,0,ban({}),{w:220,vh:150}), d=part("doc","lic",20,0,{w:62,d:22,h:86}), k=part("safe","ok",220,0,{icon:"check",m:"green"}); return {B:[a,d,k],L:[above(a,USE[S.use][0],{tone:"sun"}),under(d,"라이선스 문서"),above(k,"확인하고 쓰기",{tone:"ok"})],W:[{...link(a,d),flow:go2(1.6,"sun",1)},{...link(d,k),arrow:1}]}; }}
    ];
    return mk({id:"typo",title:"글자 모양 고르기",sub:"같은 말도 글꼴, 굵기, 크기, 줄 간격에 따라 다르게 읽혀요.",legend:EX,key:"글꼴 폰트 명조 고딕 세리프 산세리프 굵기 가독성 줄 간격 행간 라이선스",
      init:()=>({step:0,f:1,wt:2,st:2,pl:1,di:4,lh:100,nf:2,syl:0,use:0}),
      goals:[["명조와 고딕 구분하기",0],["굵기와 가독성",1],["거리에 맞는 글자 크기",3],["줄 간격과 글꼴 개수",4],["한글 글꼴과 라이선스",6]]},steps);
  })();

  /* ═════════ 2. 여백과 정렬 ═════════ */
  const space=(()=>{
    // 상품 카드(가로 200): 사진, 이름, 가격, 단추. L은 왼쪽 끝, g는 사이 간격
    const pcard=(o={})=>{ const m=o.m??16, g=o.g||[16,8,16], L=o.L||[m,m,m,m], H=o.H||260, iw=200-2*m, ph=H-2*m-g[0]-g[1]-g[2]-18-22-34; let y=m; const E=[];
      E.push({k:"사진",x:L[0],y,w:iw,h:ph}); y+=ph+g[0]; E.push({k:"이름",x:L[1],y,w:textW("도톰 수면양말",16,700),h:18}); y+=18+g[1]; E.push({k:"가격",x:L[2],y,w:textW("9,900원",19,800),h:22}); y+=22+g[2]; E.push({k:"단추",x:L[3],y,w:iw,h:34});
      const k=Math.min(ph/84,1.3), svg=rc(0,0,200,H,"#fff")+rc(E[0].x,E[0].y,E[0].w,E[0].h,"#e9edf7",6)+sock(E[0].x+E[0].w/2-36*k,E[0].y+ph/2-40*k,k,NAVY,MOON)+tx("도톰 수면양말",E[1].x,E[1].y+15,16,INK,{w:700})+tx("9,900원",E[2].x,E[2].y+19,19,CORAL,{w:800})+rc(E[3].x,E[3].y,E[3].w,34,NAVY,6)+tx("장바구니 담기",E[3].x+E[3].w/2,E[3].y+22,14,"#fff",{a:"middle",w:700});
      return {svg,E,empty:1-E.reduce((a,e)=>a+e.w*e.h,0)/(200*H)}; };
    const TIGHT=pcard({m:4,g:[2,0,2]}), AIRY=pcard({m:20,g:[18,8,18]});
    const AL=["왼쪽","가운데","오른쪽"], LN=[["달빛 양말 겨울 기획전",20,800],["도톰한 수면양말 3켤레 묶음",14,400],["12월 31일까지",12,400]], PARA=["발목까지 감싸는 도톰한 털실","미끄럼 방지 바닥","세탁해도 보풀이 적어요","선물 포장은 무료예요"];
    const starts=al=>LN.map(([t,s,w])=>{ const W=textW(t,s,w); return al===0?20:al===1?150-W/2:280-W; }), spots=al=>new Set(starts(al).map(Math.round)).size;
    const RAW=[13,7,18,22,11], UN=[0,4,8], snap=(v,u)=>u?Math.max(u,Math.round(v/u)*u):v, gaps=u=>RAW.map(v=>snap(v,u)), kinds=a=>new Set(a).size;
    const BLK=[["사진",90],["이름",18],["가격",22],["설명",28],["별점",14],["단추",32]];
    const stack=u=>{ const g=gaps(u); let y=16, s=rc(0,0,200,320,"#fff"); BLK.forEach(([k,h],i)=>{ if(k==="사진") s+=rc(16,y,168,h,"#e9edf7",6)+sock(64,y+6,.95,NAVY,MOON); if(k==="이름") s+=tx("도톰 수면양말",16,y+15,16,INK,{w:700}); if(k==="가격") s+=tx("9,900원",16,y+19,19,CORAL,{w:800}); if(k==="설명") s+=rc(16,y+3,150,8,"#cfd6e2",4)+rc(16,y+17,110,8,"#cfd6e2",4); if(k==="별점") s+=tx("★★★★☆ 후기 128",16,y+12,12,"#c08a1e",{w:700}); if(k==="단추") s+=rc(16,y,168,h,NAVY,6)+tx("장바구니 담기",100,y+21,14,"#fff",{a:"middle",w:700}); y+=h; if(i<g.length){ s+=rc(0,y,200,g[i],"rgba(239,111,94,.28)")+tx(String(g[i]),196,y+g[i]/2+3.5,10,CORAL,{a:"end",w:800}); y+=g[i]; } }); return s; };
    const O=24, prox=g=>{ const m=20, t=[m,m+16+g]; t.push(t[1]+18+O); t.push(t[2]+16+g); let s=rc(0,0,200,200,"#fff"); const sk=(y,c)=>sock(m,y-2,.24,c,MOON);
      if(g<O) s+=rc(10,t[0]-6,180,16+g+18+12,"rgba(85,166,109,.16)",8)+rc(10,t[2]-6,180,16+g+18+12,"rgba(85,166,109,.16)",8); else if(g>O) s+=rc(10,t[1]-6,180,18+O+16+12,"none",8,`stroke:${CORAL};stroke-width:2;stroke-dasharray:5 4`);
      return s+sk(t[0],NAVY)+tx("남색 수면양말",m+24,t[0]+14,15,INK,{w:700})+tx("9,900원",m+24,t[1]+16,16,CORAL,{w:800})+sk(t[2],CORAL)+tx("산호 수면양말",m+24,t[2]+14,15,INK,{w:700})+tx("8,900원",m+24,t[3]+16,16,CORAL,{w:800}); };
    const MIS=[[14,22,84,128],[106,14,90,134],[206,26,80,120]], FIX=[0,1,2].map(i=>[18+i*92,20,80,130]);
    const edges=a=>({x:[...new Set(a.flatMap(([x,,w])=>[x,x+w]))],y:[...new Set(a.flatMap(([,y,,h])=>[y,y+h]))]});
    const grid=fix=>{ const a=fix?FIX:MIS, e=edges(a); let s=rc(0,0,300,170,"#f3f5fa"); a.forEach(([x,y,w,h],i)=>{ s+=rc(x,y,w,h,"#fff",6)+rc(x+6,y+6,w-12,h*.52,"#e9edf7",4)+sock(x+w/2-20,y+12,.55,[NAVY,CORAL,"#4f8f68"][i],MOON)+rc(x+8,y+h*.52+16,w*.6,7,"#9aa3b5",3)+rc(x+8,y+h*.52+30,w*.4,8,CORAL,3); }); return s+e.x.map(x=>ln([[x,3],[x,167]],CORAL,.9,"stroke-dasharray:3 3;opacity:.75")).join("")+e.y.map(y=>ln([[3,y],[297,y]],CORAL,.9,"stroke-dasharray:3 3;opacity:.75")).join(""); };
    const mban=m=>{ const k=(300-2*m)/300, fs=Math.round(30*k), ps=Math.round(18*k), sw=60*k, sh=80*k, bw=96*k, bh=26*k; const area=textW("겨울 기획전",fs,800)*fs*1.2+textW("2켤레 9,900원",ps,800)*ps*1.2+sw*sh+bw*bh;
      const svg=rc(0,0,300,150,NAVY)+(m?rc(m,m,300-2*m,150-2*m,"none",4,`stroke:${MOON};stroke-width:1;stroke-dasharray:4 4;opacity:.6`):"")+tx("겨울 기획전",m,m+fs,fs,CREAM,{w:800})+tx("2켤레 9,900원",m,m+fs+8+ps,ps,MOON,{w:800})+rc(m,150-m-bh,bw,bh,MOON,bh/2)+tx("지금 보기",m+bw/2,150-m-bh*.3,13*k,NAVY,{a:"middle",w:800})+sock(300-m-sw*1.05,150-m-sh,k,CREAM,MOON);
      return {svg,fs,empty:1-area/45000}; };
    const ODD=["사진","이름","가격","단추"], LEFT=[16,16,22,16];
    const steps=[
      {n:"쉬는 곳",k:"개념",h:"빈 곳은 버린 자리가 아니에요",
       b:`<p>글자와 그림 사이의 빈 곳을 <b>여백</b>이라고 해요. 숨 쉴 틈이 있어야 눈이 하나씩 차례로 읽어요. 같은 크기의 두 카드를 견줘 봐요.</p>`,
       r:`고급 상품 광고는 여백을 아주 넓게 쓰는 경우가 많아요. 빈 곳이 ‘여유 있다’는 느낌을 주거든요.`,
       hud:S=>[["빽빽한 카드의 빈 곳",pct(TIGHT.empty),0],["넉넉한 카드의 빈 곳",pct(AIRY.empty),1]],
       scene:()=>{ const a=board("ca",-150,0,TIGHT.svg,{w:170,vw:200,vh:260,m:"white"}), b=board("cb",150,0,AIRY.svg,{w:170,vw:200,vh:260,m:"white"}); return {B:[a,b],L:[above(a,`빽빽해요 · 빈 곳 ${pct(TIGHT.empty)}`,{tone:"bad"}),above(b,`여유 있어요 · 빈 곳 ${pct(AIRY.empty)}`,{tone:"ok"})]}; }},
      {n:"정렬",k:"직접 해보기",h:"글줄의 머리를 어디에 맞출까요?",
       b:`<p>여러 줄의 끝을 한 선에 맞추는 것을 <b>정렬</b>이라고 해요. 위 배너는 짧은 글, 아래 카드는 긴 글이에요. 점은 줄이 시작하는 곳이에요.</p>`,
       c:S=>ctl(picks("정렬","al",AL.map(a=>a+" 정렬"),S.al))+`<p>${["줄의 시작이 모두 같아요. 긴 글도 다음 줄을 바로 찾아요.","짧은 제목에는 안정감이 있어요. 긴 글에서는 줄마다 시작이 달라 읽기 힘들어요.","가격표처럼 끝을 맞출 때 써요. 긴 글에는 잘 쓰지 않아요."][S.al]}</p>`,
       r:`한 화면에서 정렬을 섞으면 어수선해져요. 보통 왼쪽 정렬을 기본으로 하고, 짧은 제목만 가운데에 둬요.`,
       hud:S=>[["정렬",AL[S.al],1],["줄이 시작하는 자리",spots(S.al)+"곳",0]],
       scene:S=>{ const X=[20,150,280][S.al], A=["start","middle","end"][S.al], st=starts(S.al), b=board("ban",0,-80,rc(0,0,300,150,CREAM)+ln([[X,14],[X,136]],CORAL,1.3,"stroke-dasharray:4 4")+LN.map(([t,s,w],i)=>tx(t,X,48+i*32,s,i?INK:NAVY,{w,a:A})+ci(st[i],48+i*32-s*.35,2.6,CORAL)).join(""),{w:280,vh:150,m:"white"}), PX=[12,100,188][S.al], c=card("para",0,130,rc(0,0,200,110,"#fff")+PARA.map((t,i)=>tx(t,PX,26+i*24,13,INK,{a:A})).join(""),{w:200,vw:200,vh:110}); return {B:[b,c],L:[above(b,"짧은 글 · 시작점 "+spots(S.al)+"곳",{tone:"sun"}),under(c,"긴 글",{tone:"mute"})]}; }},
      {n:"8 단위",k:"직접 해보기",h:"간격을 8의 배수로 맞춰요",
       b:`<p>간격을 눈대중으로 정하면 13, 7, 18처럼 제각각이 돼요. 정한 단위의 배수만 쓰는 약속을 <b>격자</b>라고 해요. 분홍 띠가 간격이에요.</p>`,
       c:S=>{ const u=UN[S.u], g=gaps(u); return ctl(picks("기준 단위","u",["없음","4px","8px"],S.u))+`<p>${u?`${RAW.join(", ")} → <b>${g.join(", ")}</b>. 가장 가까운 ${u}의 배수로 옮겼어요. 간격이 ${kinds(RAW)}가지에서 ${kinds(g)}가지로 줄었어요.`:`간격이 ${RAW.join(", ")}px로 ${kinds(RAW)}가지나 돼요. 어떤 규칙인지 아무도 몰라요.`}</p>`; },
       r:`8은 2와 4로 나누어떨어지고 화면 크기들과도 잘 맞아서 많이 써요. 디자이너와 개발자가 같은 숫자로 말할 수 있어요.`,
       hud:S=>[["기준 단위",UN[S.u]?UN[S.u]+"px":"없음",1],["서로 다른 간격",kinds(gaps(UN[S.u]))+"가지",0]],
       scene:S=>{ const u=UN[S.u], g=gaps(u), b=board("st",-180,0,stack(u),{w:180,vw:200,vh:320,m:"white"}), B=g.map((v,i)=>part("bar","g"+i,20+i*42,80-i*42,{w:36,d:36,h:4+v*4,m:!u?"steel":v%8===0?"green":"sun",grow:1,delay:i*40})); return {B:[b,...B],L:[above(b,u?u+"의 배수":"제멋대로",{tone:u?"ok":"bad"}),...B.map((x,i)=>(i%2?under:above)(x,g[i]+"",{tone:"mute"}))]}; }},
      {n:"한 묶음",k:"직접 해보기",h:"가까이 둔 것끼리 한 묶음",
       b:`<p>사람의 눈은 가까이 있는 것끼리 한 묶음으로 봐요. 이걸 <b>근접</b>이라고 해요. 다음 상품까지는 24px이에요. 이름과 가격 사이를 바꿔 보세요.</p>`,
       c:S=>ctl(range("이름과 가격 사이","gp",S.gp,2,34,2,S.gp+"px","붙임","멀리"))+`<p>${S.gp<O?`안쪽 ${S.gp}px가 바깥 24px보다 좁아서 <b>이름과 가격이 한 묶음</b>으로 보여요.`:S.gp===O?"안쪽과 바깥이 똑같아서 가격이 어느 상품 것인지 헷갈려요.":`가격이 아래 상품에 더 가까워요. <b>엉뚱한 상품의 가격</b>처럼 보여요.`}</p>`,
       r:`그래서 묶음 안의 간격은 좁게, 묶음 사이의 간격은 넓게 둬요. 선이나 상자를 긋지 않아도 묶음이 생겨요.`,
       hud:S=>[["안쪽 간격",S.gp+"px",1],["바깥 간격","24px",0]],
       scene:S=>{ const b=board("pr",-130,0,prox(S.gp),{w:200,vw:200,vh:200,m:"white"}), i=part("bar","bi",150,-70,{w:44,d:44,h:S.gp*4,m:S.gp<O?"green":"bad",grow:1}), o=part("bar","bo",150,70,{w:44,d:44,h:O*4,m:"steel",grow:1}); return {B:[b,i,o],L:[above(b,S.gp<O?"묶음이 또렷해요":S.gp===O?"헷갈려요":"묶음이 엉켰어요",{tone:S.gp<O?"ok":"bad"}),above(i,"안쪽 "+S.gp+"px",{tone:"sun"}),under(o,"바깥 24px",{tone:"mute"})]}; }},
      {n:"줄 맞추기",k:"직접 해보기",h:"모서리가 같은 선에 서면 정돈돼 보여요",
       b:`<p>상품 카드 세 장의 모서리를 점선으로 그었어요. 선이 적을수록 눈이 덜 바빠요. 같은 폭의 칸에 맞춰 보세요.</p>`,
       c:S=>{ const a=edges(MIS), f=edges(FIX); return ctl(picks("카드 놓기","gd",["손으로 대충","같은 칸에 맞추기"],S.gd))+`<p>${S.gd?`가로 선이 ${a.y.length}개에서 <b>${f.y.length}개</b>로 줄었어요. 폭도 80px로 같아졌어요.`:`카드마다 높이와 위치가 조금씩 달라서 가로 선만 ${a.y.length}개예요.`}</p>`; },
       r:`이렇게 같은 폭의 칸을 나눠 두고 맞추는 틀을 그리드라고 해요. 쇼핑몰 상품 목록은 거의 다 이 틀 위에 놓여요.`,
       hud:S=>{ const e=edges(S.gd?FIX:MIS); return [["세로 선",e.x.length+"개",0],["가로 선",e.y.length+"개",1]]; },
       scene:S=>{ const b=board("gr",0,0,grid(S.gd),{w:320,vw:300,vh:170,m:"white"}); return {B:[b],L:[above(b,S.gd?"칸에 맞췄어요":"대충 놓았어요",{tone:S.gd?"ok":"bad"}),under(b,"점선은 카드 모서리",{tone:"mute"})]}; }},
      {n:"여백 줄이기",k:"직접 해보기",h:"여백을 줄이면 커지지만 답답해요",
       b:`<p>배너 크기는 그대로예요. 가장자리 여백을 줄이면 글자를 키울 수 있지만 숨 쉴 틈이 사라져요. 점선 안이 글자가 놓이는 곳이에요.</p>`,
       c:S=>{ const a=mban(S.mg); return ctl(range("가장자리 여백","mg",S.mg,0,40,4,S.mg+"px","0px","40px"))+`<p>제목 ${a.fs}px, 빈 곳 ${pct(a.empty)}. ${S.mg<8?"글자가 가장자리에 붙어 답답하고, 화면에 따라 잘려 보일 수 있어요.":S.mg<=24?"<b>숨 쉴 틈도 있고 글자도 커요.</b>":"여유는 많지만 글자가 작아져서 휴대폰에서 읽기 힘들어요."}</p>`; },
       r:`가장자리에 붙은 글자는 화면 모서리나 둥근 틀에 가려지기 쉬워요. 4장 ‘배너와 썸네일’의 안전 영역과 이어져요.`,
       hud:S=>{ const a=mban(S.mg); return [["제목 크기",a.fs+"px",1],["빈 곳",pct(a.empty),0]]; },
       scene:S=>{ const a=mban(S.mg), b=board("ban",-100,-30,a.svg,{w:280,vh:150}), p=board("ph",220,60,rc(0,0,180,320,"#f3f5fa")+`<g transform="translate(0 24) scale(.6)">${a.svg}</g>`+[0,1,2].map(i=>rc(12,134+i*58,156,48,"#fff",6)+sock(18,138+i*58,.5,[NAVY,CORAL,"#4f8f68"][i],MOON)+rc(60,148+i*58,90,8,"#cfd6e2",4)+rc(60,164+i*58,50,8,CORAL,4)).join(""),{frame:"phone",w:110,vw:180,vh:320}); return {B:[b,p],L:[above(b,"여백 "+S.mg+"px",{tone:S.mg<8?"bad":S.mg<=24?"ok":"sun"}),under(p,"휴대폰에서는 더 작아요",{tone:"mute"})]}; }},
      {n:"어긋난 곳",k:"직접 해보기",h:"정렬이 어긋난 곳을 찾아요",
       b:`<p>이 카드 어딘가가 살짝 어긋나 있어요. 눈으로는 ‘뭔가 어수선하다’는 느낌만 들어요. 빨간 점선에 왼쪽 끝이 닿지 않는 것을 고르세요.</p>`,
       c:S=>{ const ok=S.odd===2; return ctl(picks("어디가 어긋났을까요?","odd",ODD,S.odd)+(ok?GAP+act("fix",S.fixed?"되돌리기":"왼쪽 끝 맞추기"):""))+`<p>${S.odd<0?"하나를 골라 보세요.":ok?(S.fixed?"16px로 맞췄어요. 네 요소가 한 선에 서서 정돈돼 보여요.":"찾았어요! 가격만 <b>6px</b> 안쪽에서 시작해요."):`${ODD[S.odd]}의 왼쪽 끝은 16px로 맞아요. 다른 곳을 찾아보세요.`}</p>`; },
       r:`그림 편집 프로그램은 요소를 고르면 위치 숫자를 보여 줘요. 눈대중보다 숫자로 재면 6px 같은 작은 차이도 바로 찾아요.`,
       hud:S=>[["왼쪽 끝",(S.fixed?[16,16,16,16]:LEFT).join(" · ")+"px",1],["어긋난 요소",S.odd===2?(S.fixed?"없음":"가격"):"?",0]],
       scene:S=>{ const L=S.fixed?[16,16,16,16]:LEFT, c=pcard({L}), e=c.E[S.odd], ok=S.odd===2, hl=e?rc(e.x-4,e.y-3,e.w+8,e.h+6,"none",4,`stroke:${ok?"#3b8152":CORAL};stroke-width:2.5`):"", b=board("pc",-120,0,c.svg+ln([[16,6],[16,254]],CORAL,1.2,"stroke-dasharray:4 4")+hl,{w:180,vw:200,vh:260,m:"white"}), off=e?L[S.odd]-16:0, z=card("zm",170,70,rc(0,0,120,90,"#fff")+ln([[30,8],[30,82]],CORAL,1.5,"stroke-dasharray:4 4")+rc(30+off*4,30,70,30,e?(ok&&!S.fixed?"#fbe0da":"#dff3e4"):"#eef1f6",4)+tx(e?off+"px":"?",64,24,15,e&&off?CORAL:"#3b8152",{a:"middle",w:800}),{w:130,vw:120,vh:90}); return {B:[b,z],L:[above(b,e?e.k+" 고름":"카드를 살펴요",{tone:ok?"ok":e?"bad":"mute"}),under(z,"크게 본 왼쪽 끝",{tone:"mute"})]}; }}
    ];
    return mk({id:"space",title:"여백과 정렬",sub:"빈 곳과 줄 맞춤만 바꿔도 같은 카드가 훨씬 정돈돼 보여요.",legend:SIM,key:"여백 정렬 왼쪽 정렬 가운데 정렬 8px 그리드 격자 근접 간격 패딩",
      init:()=>({step:0,al:1,u:0,gp:30,gd:0,mg:0,odd:-1,fixed:0}), enter:S=>{ if(S.step===6){ S.odd=-1; S.fixed=0; } },
      acts:{fix:S=>{ S.fixed=S.fixed?0:1; }},
      goals:[["여백이 하는 일",0],["정렬 고르기",1],["8 단위로 간격 맞추기",2],["가까우면 한 묶음",3],["어긋난 곳 찾아 고치기",6]]},steps);
  })();

  /* ═════════ 3. 눈이 가는 순서 ═════════ */
  const hier=(()=>{
    const HD={logo:{s:12,w:700,c:MOON},title:{s:26,w:800,c:CREAM},price:{s:18,w:800,c:MOON},copy:{s:12,w:400,c:PALE},btn:{fill:MOON,c:NAVY}};
    const TT={logo:"달빛 양말",title:"겨울 기획전",price:"2켤레 9,900원",copy:["도톰하고 포근한 수면양말"],btn:"지금 보기"};
    const LONG=["발목까지 감싸는 도톰한","털실 수면양말이에요.","세탁해도 보풀이 적어요."];
    // 배너(300 × 160)를 그리고, 요소마다 차지한 넓이를 재요
    const hb=(o={},extra="")=>{ const e={}; for(const k in HD) e[k]={...HD[k],...(o[k]||{})}; const copy=o.lines||TT.copy, box={}; let y=10+e.logo.s, s=rc(0,0,300,160,NAVY)+stars()+sock(238,22,.72,CREAM,MOON);
      const put=(k,t,yy)=>{ const v=e[k]; s+=tx(t,16,yy,v.s,v.c,{w:v.w}); box[k]={w:textW(t,v.s,v.w),h:v.s*1.2,s:v.s}; };
      put("logo",TT.logo,y); y+=8+e.title.s; put("title",TT.title,y); y+=10+e.price.s; put("price",TT.price,y);
      copy.forEach(t=>{ y+=6+e.copy.s; s+=tx(t,16,y,e.copy.s,e.copy.c,{w:e.copy.w}); }); box.copy={w:Math.max(...copy.map(t=>textW(t,e.copy.s,e.copy.w))),h:copy.length*(e.copy.s+6),s:e.copy.s,n:copy.length};
      s+=rc(186,120,98,28,e.btn.fill,6)+tx(TT.btn,235,139,13,e.btn.c,{a:"middle",w:800}); box.btn={w:98,h:28,s:13};
      return {svg:s+extra,box,e}; };
    // 크기가 1.3배 넘게 벌어질 때만 단계가 나뉜다고 보고 세어요
    const levels=sz=>{ const a=[...sz].sort((x,y)=>y-x); let n=1; for(let i=1;i<a.length;i++) if(a[i-1]/a[i]>=1.3) n++; return n; };
    const EMP=[["그대로",{}],["크게",{s:24}],["굵게",{w:800}],["색 바꾸기",{c:CORAL}],["셋 다",{s:24,w:800,c:CORAL}]];
    const SIT=[["새 상품 소개","처음 보는 상품이라 ‘무엇인지’가 먼저예요. 이름을 크게, 가격은 그다음이에요."],["할인 행사","손님이 궁금한 건 ‘얼마나 싸졌나’예요. 할인 가격을 가장 크게 둬요."],["담기 직전","이미 마음을 정했어요. 단추가 가장 눈에 띄고 누르기 쉬워야 해요."]];
    const shop=k=>{ const N=k===0, P=k===1, B=k===2, bh=B?48:34; return rc(0,0,180,320,"#fff")+rc(12,14,156,116,"#e9edf7",8)+sock(60,22,1.15,NAVY,MOON)+(P?rc(120,20,42,22,CORAL,11)+tx("25%",141,36,12,"#fff",{a:"middle",w:800}):"")+tx("도톰 수면양말",14,N?166:156,N?24:15,INK,{w:N?800:700})+(P?tx("12,000원",14,190,12,"#9aa3b5",{})+ln([[14,186],[62,186]],"#9aa3b5",1)+tx("9,000원",14,222,28,CORAL,{w:800}):tx("9,000원",14,N?196:184,N?16:17,INK,{w:700}))+rc(12,320-16-bh,156,bh,B?CORAL:"#e9edf7",8)+tx("장바구니 담기",90,320-16-bh/2+(B?6:5),B?17:13,B?"#fff":NAVY,{a:"middle",w:800}); };
    const ORD=["price","btn","title","copy","logo"], ON={price:{c:CORAL},btn:{fill:CORAL,c:"#fff"},title:{c:CORAL},copy:{c:CORAL,w:800},logo:{c:CORAL}}, OFF={price:{c:CREAM,w:700},btn:{fill:"#3a4670",c:CREAM},logo:{c:PALE}};
    const emph=n=>{ const o={}; ORD.forEach((k,i)=>o[k]=i<n?ON[k]:(OFF[k]||{})); const r=hb(o), a=ORD.slice(0,n).reduce((t,k)=>t+r.box[k].w*r.box[k].h,0); return {...r,share:a/48000}; };
    const FIXES=["가격 키우기","단추 칠하기","글 줄이기","로고 줄이기"];
    const fixedBan=f=>{ const o={logo:f&8?{s:11,w:700,c:MOON}:{s:20,w:800,c:CREAM},title:{s:16,w:700,c:CREAM},price:f&1?{s:28,w:800,c:MOON}:{s:14,w:400,c:CREAM},btn:f&2?{fill:MOON,c:NAVY}:{fill:"#5b6c8a",c:PALE},lines:f&4?TT.copy:LONG}; return hb(o); };
    const checks=f=>{ const r=fixedBan(f), b=r.box, big=Object.entries(b).filter(([k])=>k!=="btn").sort((x,y)=>y[1].s-x[1].s)[0][0]; return [[ "가격을 가장 크게",big==="price"],["단추를 눈에 띄게",!!(f&2)],["글은 짧게 한 줄",b.copy.n===1],["로고는 작게",b.logo.s<b.title.s]]; };
    const FPATH=[[14,34],[166,34],[14,34],[14,118],[130,118],[14,118],[14,250]], ZPATH=[[20,22],[270,30],[24,128],[236,134]];
    const dots=(pts,c)=>pts.map(([x,y],i)=>ci(x,y,9,c)+tx(String(i+1),x,y+4.5,12,"#fff",{a:"middle",w:800})).join("");
    const detail=rc(0,0,180,320,"#fff")+[0,1,2].map(i=>tx(["도톰한 털실","미끄럼 방지","세탁해도 튼튼"][i],14,40+i*84,16,INK,{w:800})+[0,1,2].map(j=>rc(14,52+i*84+j*13,[150,128,96][j]-i*12,7,"#cfd6e2",3)).join("")).join("");
    const steps=[
      {n:"먼저 읽을 것",k:"개념",h:"배너는 스쳐 지나가며 봐요",
       b:`<p>배너는 대부분 스크롤하다 잠깐 보고 지나가요. 그래서 <b>무엇이 먼저 읽힐지</b> 정해 둬야 해요. 읽히는 순서를 <b>위계</b>라고 해요.</p>`,
       r:`배너 하나에는 보통 한 가지 약속만 담아요. 그 약속이 가장 먼저 읽히고, 나머지는 그다음에 따라와요.`,
       hud:()=>[["왼쪽 배너","순서 없음",0],["오른쪽 배너","제목 → 가격 → 단추",1]],
       scene:()=>{ const flat=hb({logo:{s:14,w:400,c:CREAM},title:{s:14,w:400,c:CREAM},price:{s:14,w:400,c:CREAM},copy:{s:14,c:CREAM},btn:{fill:"#3a4670",c:CREAM}}), good=hb({},dots([[150,46],[150,84],[268,112]],CORAL)), a=board("fa",-170,0,flat.svg,{w:240,vh:160}), b=board("ga",170,0,good.svg,{w:240,vh:160}); return {B:[a,b],L:[above(a,"어디부터 읽죠?",{tone:"bad"}),above(b,"읽는 순서가 보여요",{tone:"ok"})]}; }},
      {n:"세 가지 손잡이",k:"직접 해보기",h:"크기, 굵기, 색으로 순서를 만들어요",
       b:`<p>눈길을 끄는 손잡이는 셋이에요. <b>크기</b>, <b>굵기</b>, <b>색</b>. 가격 한 줄에 하나씩 써 보세요.</p>`,
       c:S=>ctl(picks("가격을 어떻게?","em",EMP.map(e=>e[0]),S.em))+`<p>${["다른 글과 같아서 가격이 묻혀요.","크기가 2배라 멀리서도 먼저 보여요.","굵기만 바꾸면 차이가 작아요. 가까이서만 눈에 띄어요.","색이 달라서 눈에 띄어요. 색을 구분하기 어려운 사람도 있으니 다른 손잡이와 함께 써요.","가장 먼저 읽혀요. 단, 이렇게 센 강조는 한 곳에만 써요."][S.em]}</p>`,
       r:`셋 가운데 크기 차이가 멀리서도 가장 잘 보여요. 색 강조는 이 장의 마지막 레슨 ‘대비와 읽기 쉬움’에서 다시 다뤄요.`,
       hud:S=>{ const s=EMP[S.em][1].s||12; return [["가격 크기 ÷ 본문 크기",num1(s/12)+"배",1],["바꾼 손잡이",[0,1,1,1,3][S.em]+"개",0]]; },
       scene:S=>{ const o={price:{s:12,w:400,c:CREAM,...EMP[S.em][1]}}, r=hb(o), me=part("person","me",-300,40,{h:60}), b=board("ban",40,0,r.svg,{w:280,vh:160}); return {B:[me,b],L:[under(me,"지나가는 손님"),above(b,"가격: "+EMP[S.em][0],{tone:S.em?"sun":"mute"})],W:[{...link(me,b),flow:go2(1.2,"sun",1)}]}; }},
      {n:"세 단계",k:"직접 해보기",h:"제목, 가격, 설명의 크기를 정해요",legend:"1.3배 넘게 차이 나야 다른 단계로 보인다는 것은 이 앱에서 정한 기준이에요.",
       b:`<p>설명 글은 12px로 두고 제목과 가격 크기를 정해요. <b>1.3배</b>는 벌어져야 다른 단계로 보인다고 해 볼게요.</p>`,
       c:S=>{ const a=S.t/S.p, b=S.p/12, n=levels([S.t,S.p,12]); return ctl(range("제목","t",S.t,14,36,2,S.t+"px","14px","36px")+range("가격","p",S.p,12,28,2,S.p+"px","12px","28px"))+`<p>제목÷가격 ${num1(a)}배, 가격÷설명 ${num1(b)}배 → <b>${n}단계</b>.${n===3?(S.p>S.t?" 가격이 제목보다 커졌어요. 의도했나요?":""):" 크기를 더 벌려 보세요."}</p>`; },
       r:`크기를 일정한 배수로 키워 정하는 법을 타이포 스케일이라고 해요. 1.25배, 1.333배를 많이 써요.`,
       hud:S=>[["보이는 단계",levels([S.t,S.p,12])+"단계",1],["제목 · 가격 · 설명",`${S.t} · ${S.p} · 12`,0]],
       scene:S=>{ const r=hb({title:{s:S.t},price:{s:S.p}}), b=board("ban",0,-90,r.svg,{w:280,vh:160}), V=[["제목",S.t,"acc"],["가격",S.p,"sun"],["설명",12,"steel"]], B=V.map(([t,v,m],i)=>part("bar","lv"+i,(i-1)*140,130,{w:60,d:60,h:v*4,m,grow:1,delay:i*40})); return {B:[b,...B],L:[above(b,levels([S.t,S.p,12])+"단계 위계",{tone:levels([S.t,S.p,12])===3?"ok":"sun"}),...B.map((x,i)=>under(x,`${V[i][0]} ${V[i][1]}px`,{tone:"mute"}))]}; }},
      {n:"제목·가격·단추",k:"직접 해보기",h:"상황마다 주인공이 달라요",
       b:`<p>상품 화면의 세 주인공은 <b>이름</b>, <b>가격</b>, <b>단추</b>예요. 손님이 어떤 상황인지에 따라 무엇을 가장 크게 둘지 달라져요.</p>`,
       c:S=>ctl(picks("손님의 상황","sit",SIT.map(s=>s[0]),S.sit))+`<p>${SIT[S.sit][1]}</p>`,
       r:`한 쇼핑몰 안에서도 목록 화면, 행사 배너, 장바구니 화면의 주인공이 달라요. 화면마다 ‘손님이 지금 궁금한 것’을 먼저 물어요.`,
       hud:S=>[["상황",SIT[S.sit][0],0],["주인공",["상품 이름","가격","담기 단추"][S.sit],1]],
       scene:S=>{ const p=board("ph",-120,0,shop(S.sit),{frame:"phone",w:150,vw:180,vh:320}), NM=["이름","가격","단추"], cs=NM.map((t,i)=>card("rk"+i,150,(i-1)*140,rc(0,0,100,70,i===S.sit?"#fff3cf":"#fff")+tx(t,50,46,26,i===S.sit?CORAL:INK,{a:"middle",w:800}),{w:96,vh:70,h:i===S.sit?40:8,m:i===S.sit?"sun":"white"})); return {B:[p,...cs],L:[above(p,SIT[S.sit][0],{tone:"sun"}),...cs.map((c,i)=>(i===1?above:under)(c,i===S.sit?"가장 크게":"그다음",{tone:i===S.sit?"":"mute"}))]}; }},
      {n:"강조는 하나",k:"직접 해보기",h:"모두 강조하면 아무것도 강조되지 않아요",
       b:`<p>강조색을 칠한 곳이 늘어나면 어떻게 될까요? 가격부터 하나씩 산호색으로 칠해 보세요. 칠한 넓이도 재 봐요.</p>`,
       c:S=>{ const r=emph(S.ne); return ctl(range("강조한 곳","ne",S.ne,1,5,1,S.ne+"곳","1곳","5곳"))+`<p>강조 넓이는 배너의 ${pct(r.share)}예요. ${S.ne===1?"가격만 빛나요. 눈이 곧장 그리로 가요.":S.ne===2?"가격과 단추 두 곳이에요. 둘이 하는 말이 같으면 괜찮아요.":`${S.ne}곳이 서로 눈길을 빼앗아요. <b>어디를 먼저 볼지</b> 다시 흐려졌어요.`}</p>`; },
       r:`강조색은 아껴 쓸수록 힘이 세요. 넓이로 따지면 배너의 10% 안팎이 흔한 출발점이에요. 다음 레슨 ‘색 조합’에서 이어져요.`,
       hud:S=>[["강조한 곳",S.ne+"곳",1],["강조 넓이",pct(emph(S.ne).share),0]],
       scene:S=>{ const r=emph(S.ne), b=board("ban",-90,0,r.svg,{w:280,vh:160}), g=part("bar","sh",220,0,{w:70,d:70,h:Math.max(4,r.share*600),m:S.ne<3?"sun":"bad",grow:1}); return {B:[b,g],L:[above(b,S.ne===1?"한 곳만 빛나요":S.ne+"곳이 다퉈요",{tone:S.ne<3?"ok":"bad"}),above(g,"강조 "+pct(r.share),{tone:"sun"})],V:[[220,0,200]]}; }},
      {n:"훑어 읽기",k:"직접 해보기",h:"눈은 정해진 길로 훑어요",
       b:`<p>사람은 화면을 처음부터 끝까지 읽지 않고 <b>훑어</b> 봐요. 글이 많은 화면과 그림 중심 배너에서 눈이 지나가는 길이 달라요.</p>`,
       c:S=>ctl(picks("화면","sc",["글이 많은 상세 페이지","그림 중심 배너"],S.sc))+`<p>${S.sc?"왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래로 지그재그(Z자)로 훑어요. 마지막 자리에 단추를 두면 좋아요.":"줄 머리를 따라 내려가며 왼쪽 위를 많이 봐요(F자). 소제목의 첫 낱말에 중요한 말을 둬요."}</p>`,
       r:`F자 모양은 눈길을 추적한 웹 사용성 연구에서 자주 보고된 모습이에요. 모든 사람이 늘 그렇게 읽지는 않으니 직접 시험해 봐요.`,
       hud:S=>[["화면",S.sc?"배너":"상세 페이지",0],["눈길 모양",S.sc?"Z자":"F자",1]],
       scene:S=>{ const me=part("person","me",-280,60,{h:60}), b=S.sc?board("zb",60,0,hb({},ln(ZPATH,CORAL,3,"opacity:.85")+dots(ZPATH,CORAL)).svg,{w:280,vh:160}):board("fp",60,0,detail+ln(FPATH,CORAL,3,"opacity:.85")+dots([FPATH[0],FPATH[1],FPATH[3],FPATH[4],FPATH[6]],CORAL),{frame:"phone",w:150,vw:180,vh:320}); return {B:[me,b],L:[under(me,"훑어보는 눈"),above(b,S.sc?"Z자로 훑어요":"F자로 훑어요",{tone:"sun"})],W:[{...link(me,b),flow:go2(1.4,"acc",1)}]}; }},
      {n:"배너 고치기",k:"직접 해보기",h:"위계가 없는 배너를 고쳐요",
       b:`<p>로고는 가장 크고, 가격은 묻히고, 글은 긴 배너예요. 고칠 점을 눌러 점검표를 채워요.</p>`,
       c:S=>{ const ck=checks(S.fx), ok=ck.filter(c=>c[1]).length; return ctl(FIXES.map((t,i)=>act("fx"+i,(S.fx>>i&1?"✓ ":"")+t,!(S.fx>>i&1))).join(""))+`<p>${ok===4?"<b>모두 통과!</b> 가격 → 제목 → 단추 순서로 읽혀요.":`점검표 ${ok} / 4. ‘${ck.find(c=>!c[1])[0]}’부터 해 봐요.`}</p>`; },
       r:`고친 배너는 손님 반응으로 견줘 봐요. 그 방법은 마케팅 앱에서 다뤄요.`,
       hud:S=>{ const ck=checks(S.fx), r=fixedBan(S.fx), b=r.box; return [["점검표",ck.filter(c=>c[1]).length+" / 4",1],["보이는 단계",levels([b.logo.s,b.title.s,b.price.s,b.copy.s])+"단계",0]]; },
       scene:S=>{ const ck=checks(S.fx), r=fixedBan(S.fx), b=board("ban",-80,0,r.svg,{w:290,vh:160}), cs=ck.map((c,i)=>part("safe","ck"+i,230,(i-1.5)*130,{w:60,d:52,h:c[1]?62:30,icon:c[1]?"check":"x",m:c[1]?"green":"steel"})); return {B:[b,...cs],L:[above(b,ck.every(c=>c[1])?"위계가 생겼어요":"고칠 곳이 남았어요",{tone:ck.every(c=>c[1])?"ok":"bad"}),...cs.map((c,i)=>({id:"cl"+i,x:300,y:(i-1.5)*130+60,z:0,dy:0,text:ck[i][0],tone:ck[i][1]?"ok":"mute"}))]}; }}
    ];
    const acts={}; FIXES.forEach((_,i)=>acts["fx"+i]=S=>{ S.fx^=1<<i; });
    return mk({id:"hierarchy",title:"눈이 가는 순서",sub:"무엇을 먼저, 다음에 읽을지 정하면 배너가 한눈에 읽혀요.",legend:SIM,key:"위계 시각적 위계 강조 타이포 스케일 F자 Z자 훑어 읽기 배너",
      init:()=>({step:0,em:0,t:20,p:14,sit:1,ne:3,sc:0,fx:0}), acts,
      goals:[["읽히는 순서 정하기",0],["크기·굵기·색으로 강조",1],["세 단계 위계 만들기",2],["강조는 한 곳에",4],["위계 없는 배너 고치기",6]]},steps);
  })();

  /* ═════════ 4. 색 조합 ═════════ */
  const palette=(()=>{
    const ROLE=["기준색","보조색","강조색"];
    const roleBan=([b,s,a])=>rc(0,0,300,150,b)+stars()+moon(262,32,16,b,a)+rc(16,18,172,114,s,10)+tx("겨울 수면양말",30,56,20,b,{w:800})+tx("포근한 밤을 신어요",30,80,13,b)+rc(30,98,96,24,a,12)+tx("지금 보기",78,115,12,b,{a:"middle",w:800})+sock(214,56,1,s,a);
    const wheel=h=>{ let s=rc(0,0,200,200,"#fff"); const p=(a,r)=>n1(100+r*Math.sin(a))+","+n1(100-r*Math.cos(a)); for(let i=0;i<24;i++){ const a0=i*15*Math.PI/180, a1=(i+1)*15*Math.PI/180; s+=pa(`M${p(a0,40)}L${p(a0,92)}A92 92 0 0 1 ${p(a1,92)}L${p(a1,40)}A40 40 0 0 0 ${p(a0,40)}Z`,hsl(i*15+7.5,70,55)); } const a=h*Math.PI/180, X=100+94*Math.sin(a), Y=100-94*Math.cos(a); return s+ln([[100,100],[X,Y]],INK,2.5)+ci(X,Y,8,hsl(h,70,55),`stroke:${INK};stroke-width:2.5`)+ci(100,100,30,hsl(h,70,55)); };
    const SCH=[["비슷한 색",[-30,0,30],"이웃한 색끼리라 차분하고 잘 어울려요. 대신 눈에 확 띄는 곳이 약해요."],["반대 색",[0,180],"서로를 가장 또렷하게 해 줘요. 반반 넓게 쓰면 눈이 피곤하니 한쪽은 조금만 써요."],["세 색",[0,120,240],"알록달록하고 활기차요. 하나를 기준으로 삼고 나머지 둘은 좁게 써요."]];
    const scheme=(h,k)=>SCH[k][1].map(d=>(h+d+360)%360);
    const RB=(a)=>{ const hA=a/100*45000/210; return {svg:rc(0,0,300,150,NAVY)+rc(0,0,90,150,CREAM)+sock(16,34,1,NAVY,MOON)+moon(272,28,14,NAVY,CREAM)+tx("겨울 기획전",104,48,24,CREAM,{w:800})+rc(90,150-hA,210,hA,MOON)+(hA>=18?tx("지금 보기 →",195,150-hA/2+5,13,NAVY,{a:"middle",w:800}):""),hA}; };
    const IMP=[["남색","#1f2a52","밤, 차분함, 믿음직함","‘밤에 신는 포근한 양말’ 이야기와 잘 맞아요."],["연분홍","#f3b8c4","부드러움, 다정함","선물용이나 아기 양말에 어울려요. 밤 느낌은 약해요."],["초록","#4f8f68","자연, 편안함","면이나 친환경 소재를 내세울 때 어울려요."],["검정","#1a1a1e","고급, 단단함","고급스럽지만 포근한 느낌은 덜해요."],["주황","#ef8a3c","활기, 할인, 서두름","행사 배너에는 좋지만 늘 쓰면 시끄러워요."]];
    const ACC=[["달빛 노랑",MOON],["산호",CORAL],["민트","#7fd1b9"]];
    const strips=c=>rc(0,0,100,33,mix(c,"#ffffff",.55))+rc(0,33,100,34,c)+rc(0,67,100,33,mix(c,"#000000",.35))+tx(c,50,55,13,onText(c),{a:"middle",w:800});
    const PAL=[["밤하늘",NAVY,CREAM,MOON],["딸기우유","#f7d6dc","#fffaf5","#d9475b"],["숲속","#2f5d46","#f1ecd9","#e7a33e"]];
    const shopP=([,b,s,a])=>{ const t=onText(s); return rc(0,0,180,320,s)+rc(12,14,156,130,mix(b,"#ffffff",.25),8)+sock(52,26,1.35,b,a)+tx("도톰 수면양말",14,172,17,t,{w:800})+tx("9,900원",14,200,20,a===MOON?mix(a,"#000000",.35):a,{w:800})+rc(12,262,156,40,b,8)+tx("장바구니 담기",90,288,14,onText(b),{a:"middle",w:800}); };
    const steps=[
      {n:"세 역할",k:"개념",h:"색에도 맡은 일이 있어요",
       b:`<p>옷차림에 바지, 셔츠, 포인트 양말이 있듯 색도 역할을 나눠요. 넓게 까는 <b>기준색</b>, 받쳐 주는 <b>보조색</b>, 눈길을 끄는 <b>강조색</b>이에요.</p>`,
       c:S=>ctl(picks("어느 역할을 볼까요?","role",[...ROLE,"모두"],S.role))+`<p>${["바탕을 차지해 첫인상을 정해요. 달빛 양말은 밤하늘 남색이에요.","글 상자와 상품처럼 기준색 위에서 내용을 받쳐요.","단추와 달처럼 좁은 곳에만 써서 눈을 그리로 이끌어요.","세 색이 넓이를 나눠 맡고 있어요."][S.role]}</p>`,
       hud:S=>[["보는 역할",S.role<3?ROLE[S.role]:"모두",1],["색",S.role<3?[NAVY,CREAM,MOON][S.role]:"3가지",0]],
       scene:S=>{ const base=[NAVY,CREAM,MOON], col=base.map((c,i)=>S.role===3||S.role===i?c:grayOf(c)), b=board("ban",0,-90,roleBan(col),{w:280,vh:150}), cs=base.map((c,i)=>card("sw"+i,(i-1)*140,120,rc(0,0,100,100,col[i]),{w:90,m:S.role===i?"sun":"white"})); return {B:[b,...cs],L:[above(b,"달빛 양말 배너",{tone:"mute"}),...cs.map((c,i)=>under(c,ROLE[i],{tone:S.role===i?"sun":"mute"}))]}; }},
      {n:"색상환",k:"직접 해보기",h:"색을 동그라미 위의 각도로 골라요",
       b:`<p>무지개 색을 동그랗게 이어 붙인 것이 <b>색상환</b>이에요. 색을 이름 대신 0°~360°의 각도로 말하면 정확해요. 바늘을 돌려 보세요.</p>`,
       c:S=>ctl(range("색상(각도)","hue",S.hue,0,355,5,S.hue+"°","0° 빨강","355°"))+`<p>${S.hue}° 자리의 색 코드는 <b>${hsl(S.hue,70,55)}</b>예요. 배너 바탕은 같은 각도에서 어둡게 만든 색이에요.</p>`,
       r:`그림 편집 프로그램은 색을 각도(색상), 진하기(채도), 밝기의 세 숫자로 고르게 해 줘요. 2장 ‘색조와 채도’에서 다룬 그 숫자예요.`,
       hud:S=>[["색상",S.hue+"°",1],["색 코드",hsl(S.hue,70,55),0]],
       scene:S=>{ const w=card("wh",-170,40,wheel(S.hue),{w:220,vw:200,vh:200}), bg=hsl(S.hue,50,28), b=board("ban",150,-30,rc(0,0,300,150,bg)+stars()+moon(262,32,16,bg,CREAM)+tx("달빛 양말",20,66,34,CREAM,{w:800})+tx(hsl(S.hue,50,28),22,98,15,CREAM),{w:240,vh:150}); return {B:[w,b],L:[under(w,"색상환 "+S.hue+"°",{tone:"sun"}),above(b,"이 색으로 바탕을",{tone:"mute"})]}; }},
      {n:"비슷·반대",k:"직접 해보기",h:"이웃한 색, 맞은편 색",
       b:`<p>앞에서 고른 각도를 기준으로 짝을 찾아요. 이웃한 색은 <b>비슷한 색</b>, 정반대 180° 자리는 <b>보색</b>(반대 색)이에요.</p>`,
       c:S=>{ const hs=scheme(S.hue,S.sch); return ctl(picks("짝 고르기","sch",SCH.map(s=>s[0]),S.sch))+`<p>${hs.map(h=>h+"°").join(", ")}. ${SCH[S.sch][2]}</p>`; },
       r:`색상환 짝은 출발점일 뿐이에요. 같은 짝도 밝기와 진하기를 바꾸면 느낌이 크게 달라져요.`,
       hud:S=>[["방법",SCH[S.sch][0],1],["색",scheme(S.hue,S.sch).length+"가지",0]],
       scene:S=>{ const hs=scheme(S.hue,S.sch), c3=[hsl(hs[0],50,28),hsl(hs[1%hs.length],45,88),hsl(hs[hs.length-1],75,58)], b=board("ban",0,-90,roleBan(c3),{w:280,vh:150}), cs=hs.map((h,i)=>card("sc"+i,(i-(hs.length-1)/2)*140,120,rc(0,0,100,100,hsl(h,70,55))+tx(h+"°",50,60,20,"#fff",{a:"middle",w:800}),{w:90})); return {B:[b,...cs],L:[above(b,SCH[S.sch][0]+"으로 칠했어요",{tone:"sun"}),...cs.map((c,i)=>under(c,hsl(hs[i],70,55),{tone:"mute"}))]}; }},
      {n:"6:3:1",k:"직접 해보기",h:"넓이를 6 대 3 대 1로 나눠요",legend:"6:3:1은 자주 쓰는 출발점이지 꼭 지킬 법칙은 아니에요. 넓이는 바탕 판만 셌어요.",
       b:`<p>배너는 가로 300 × 세로 150이에요. 보조색 판은 왼쪽 30%로 두고, 강조색 띠의 넓이를 바꿔 보세요. 나머지는 기준색이에요.</p>`,
       c:S=>{ const r=RB(S.ac); return ctl(range("강조색 넓이","ac",S.ac,2,40,2,S.ac+"%","2%","40%"))+`<p>기준 ${70-S.ac}% : 보조 30% : 강조 ${S.ac}%. 강조 띠는 ${num(S.ac/100*45000)}칸(px²)이에요. ${S.ac<=6?"강조가 너무 좁아 단추 글씨가 들어가지 않아요.":S.ac<=14?"<b>강조가 또렷하게 살아 있어요.</b>":"강조색이 넓어져서 더는 특별해 보이지 않아요."}</p>`; },
       r:`옷이나 방을 꾸밀 때도 흔히 쓰는 비율이에요. 강조색이 좁을수록 그 자리가 더 눈에 띄어요.`,
       hud:S=>[["기준 : 보조 : 강조",`${70-S.ac} : 30 : ${S.ac}`,1],["강조 띠 높이",num1(RB(S.ac).hA)+"px",0]],
       scene:S=>{ const r=RB(S.ac), b=board("ban",0,-90,r.svg,{w:280,vh:150}), V=[["기준",70-S.ac,NAVY,"navy"],["보조",30,CREAM,"white"],["강조",S.ac,MOON,"sun"]], cs=V.map(([t,v,c,m],i)=>card("ra"+i,(i-1)*140,120,rc(0,0,100,100,c),{w:84,h:4+v*2.4,m})); return {B:[b,...cs],L:[above(b,`${70-S.ac} : 30 : ${S.ac}`,{tone:S.ac>6&&S.ac<=14?"ok":"sun"}),...cs.map((c,i)=>under(c,`${V[i][0]} ${V[i][1]}%`,{tone:"mute"}))]}; }},
      {n:"색의 인상",k:"직접 해보기",h:"색마다 떠오르는 느낌이 있어요",
       b:`<p>색을 보면 떠오르는 느낌이 있어요. 기준색을 바꿔 달빛 양말의 이야기와 맞는지 보세요. 글자색은 더 잘 읽히는 쪽을 계산해 골랐어요.</p>`,
       c:S=>ctl(picks("기준색","imp",IMP.map(i=>i[0]),S.imp))+`<p>많은 사람이 <b>${IMP[S.imp][2]}</b>을 떠올려요. ${IMP[S.imp][3]}</p>`,
       r:`색의 느낌은 나라, 문화, 경험에 따라 달라요. 그래서 내 취향보다 상품 이야기와 손님에게 맞는지로 골라요.`,
       hud:S=>[["기준색",IMP[S.imp][0],1],["글자색",onText(IMP[S.imp][1])==="#ffffff"?"흰색":"먹색",0]],
       scene:S=>{ const c=IMP[S.imp][1], t=onText(c), b=board("ban",-60,0,rc(0,0,300,150,c)+stars(t==="#ffffff"?"#e8ecff":"#ffffff")+moon(262,32,16,c,MOON)+tx("달빛 양말",20,66,36,t,{w:800})+tx("포근한 밤을 신어요",22,98,15,t)+sock(214,62,1,CREAM,MOON),{w:280,vh:150}), sw=card("im",250,40,rc(0,0,100,100,c),{w:100,m:"white"}); return {B:[b,sw],L:[above(b,IMP[S.imp][2],{tone:"sun"}),under(sw,IMP[S.imp][0],{tone:"mute"})]}; }},
      {n:"브랜드 색 표",k:"직접 해보기",h:"색 코드를 표로 정해 둬요",
       b:`<p>사람마다 ‘남색’을 다르게 고르면 배너가 들쭉날쭉해요. 그래서 색 코드를 표로 정해 둬요.</p>`,
       c:S=>{ const rows=[["기준",NAVY],["보조",CREAM],["강조",ACC[S.ac2][1]]]; return ctl(picks("강조색 후보","ac2",ACC.map(a=>a[0]),S.ac2))+table(["역할","코드","흰 글자","남색 글자"],rows.map(([r,c])=>[r,c,rt(ratio(c,"#ffffff"))+":1",c===NAVY?"–":rt(ratio(c,NAVY))+":1"]))+`<p>강조색 위에는 ${ratio(ACC[S.ac2][1],"#ffffff")>ratio(ACC[S.ac2][1],NAVY)?"흰 글자":"남색 글자"}가 더 잘 읽혀요.</p>`; },
       r:`표에는 밝게, 어둡게 만든 색도 적어요. 표의 비율은 다음 레슨에서 직접 계산해요.`,
       hud:S=>[["강조색",ACC[S.ac2][0],1],["코드",ACC[S.ac2][1],0]],
       scene:S=>{ const c3=[NAVY,CREAM,ACC[S.ac2][1]], b=board("ban",0,-90,roleBan(c3),{w:270,vh:150}), cs=c3.map((c,i)=>card("bt"+i,(i-1)*140,120,strips(c),{w:96})); return {B:[b,...cs],L:[above(b,"강조: "+ACC[S.ac2][0],{tone:"sun"}),...cs.map((c,i)=>under(c,ROLE[i],{tone:"mute"}))]}; }},
      {n:"입혀 보기",k:"직접 해보기",h:"새 양말 시안에 팔레트를 입혀요",
       b:`<p>정한 색 묶음을 <b>팔레트</b>라고 해요. 새로 낼 양말 시안과 상품 카드, 배너에 한꺼번에 입혀 보세요. 세 곳이 한 가게처럼 보이나요?</p>`,
       c:S=>ctl(picks("팔레트","pal",PAL.map(p=>p[0]),S.pal))+`<p>${["밤과 달 이야기가 그대로 살아요. 지금 달빛 양말의 색이에요.","부드럽고 다정해요. 선물 기획전에 어울려요.","편안하고 따뜻해요. 겨울 산책 양말 기획에 어울려요."][S.pal]} 글자색은 바탕마다 대비를 계산해 골랐어요.</p>`,
       r:`이건 새 상품의 시안이에요. 이미 파는 상품 사진의 색을 바꿔 올리면 실제와 달라 손님을 속이게 돼요.`,
       hud:S=>[["팔레트",PAL[S.pal][0],1],["색 코드",PAL[S.pal].slice(1).join(" "),0]],
       scene:S=>{ const [,bc,sc,ac]=PAL[S.pal], t=onText(bc), b=board("ban",-210,-30,rc(0,0,300,150,bc)+stars(t==="#ffffff"?"#e8ecff":"#ffffff")+moon(262,32,16,bc,ac)+tx("달빛 양말",20,66,34,t,{w:800})+tx(PAL[S.pal][0]+" 기획전",22,98,15,t)+sock(214,62,1,sc,ac),{w:230,vh:150}), p=board("ph",60,-30,shopP(PAL[S.pal]),{frame:"phone",w:120,vw:180,vh:320}), k=card("sk",250,110,rc(0,0,100,100,"#fff")+sock(16,8,1.12,bc,ac),{w:120}); return {B:[b,p,k],L:[above(b,"배너",{tone:"mute"}),under(p,"상품 카드",{tone:"mute"}),under(k,"새 양말 시안",{tone:"sun"})]}; }}
    ];
    return mk({id:"palette",title:"색 조합",sub:"기준색, 보조색, 강조색을 정하고 넓이를 나누면 색이 정돈돼요.",legend:SIM,key:"색 조합 팔레트 기준색 보조색 강조색 색상환 보색 유사색 60 30 10 브랜드 컬러",
      init:()=>({step:0,role:3,hue:230,sch:1,ac:10,imp:0,ac2:0,pal:0}),
      goals:[["색의 세 역할",0],["색상환에서 고르기",1],["비슷한 색과 반대 색",2],["6:3:1로 넓이 나누기",3],["브랜드 색 표 만들기",5]]},steps);
  })();

  /* ═════════ 5. 대비와 읽기 쉬움 ═════════ */
  const contrast=(()=>{
    const WL="웹 접근성 지침(WCAG)의 식으로 실제 계산한 값이에요.";
    const sample=(bg,fg,o={})=>rc(0,0,300,150,bg)+tx(o.t||"달빛 양말 겨울 세일",150,o.y||70,o.s||26,fg,{a:"middle",w:o.w||800})+(o.sub===false?"":tx("도톰한 수면양말 2켤레 9,900원",150,(o.y||70)+34,14,fg,{a:"middle"}));
    const PAIR=[["남색 · 흰 글자",NAVY,"#ffffff"],["노랑 · 흰 글자",MOON,"#ffffff"],["회색 · 흰 글자","#9aa3b5","#ffffff"],["노랑 · 남색 글자",MOON,NAVY]];
    const lightest=(f,need)=>{ for(let v=255;v>=0;v--) if(f(v)>=need) return v; return 0; };
    const BR="#fbf7ef", dark=(c,a)=>toHex(hex2(c).map(v=>v*(1-a)));
    const ov=a=>ratio("#ffffff",dark(BR,a/100)), amin=(()=>{ for(let a=0;a<=100;a++) if(ov(a)>=4.5) return a; return 100; })();
    const photo=a=>rc(0,0,300,170,"#efe6d6")+rc(14,12,150,100,BR,4)+ln([[89,12],[89,112]],"#e6dcc8",3)+ln([[14,62],[164,62]],"#e6dcc8",3)+pa("M0 124Q80 104 160 122T300 114V170H0Z","#e2d2b8")+sock(176,72,1.1,CORAL,CREAM)+sock(232,80,1.05,NAVY,MOON)+rc(0,0,300,170,"#000000",0,`opacity:${(a/100).toFixed(2)}`)+tx("포근한 밤 세일",24,58,26,"#fff",{w:800})+tx("2켤레 9,900원",24,88,16,"#fff",{w:700});
    const RED="#e0533d", GREEN="#3f9d5a", SZ=["S","M","L","XL"], OUT=[0,1,0,1];
    const chips=(meth,g)=>{ const col=c=>g?grayOf(c):c; let s=rc(0,0,180,320,"#fff")+rc(12,14,156,120,col("#e9edf7"),8)+sock(60,24,1.2,col(NAVY),col(MOON))+tx("도톰 수면양말",14,162,16,INK,{w:800})+tx("사이즈 고르기",14,196,12,"#5b6577",{w:700});
      SZ.forEach((t,i)=>{ const x=14+i*40, y=208, out=OUT[i]; if(meth&&out) s+=rc(x,y,34,34,col("#e5e7eb"),6)+tx(t,x+17,y+22,13,"#9aa1ad",{a:"middle",w:800})+ln([[x+4,y+30],[x+30,y+4]],"#9aa1ad",1.5)+tx("품절",x+17,y+50,10,"#5b6577",{a:"middle",w:700}); else s+=rc(x,y,34,34,"#fff",6,`stroke:${col(meth?GREEN:out?RED:GREEN)};stroke-width:3`)+tx(t,x+17,y+22,13,INK,{a:"middle",w:800}); });
      return s+rc(12,272,156,34,col(NAVY),8)+tx("장바구니 담기",90,294,13,"#fff",{a:"middle",w:800}); };
    // 색각 이상 흉내(Machado 등 2009, 가장 강한 경우). 빛의 양으로 바꾼 뒤 곱해요
    const MX=[null,[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]];
    const sim=(h,k)=>{ if(!k) return h; const v=hex2(h).map(lin), m=MX[k]; return toHex(m.map(r=>unlin(Math.max(0,Math.min(1,r[0]*v[0]+r[1]*v[1]+r[2]*v[2]))))); };
    const VIEW=["보통으로","1형 (빨강이 약함)","2형 (초록이 약함)","3형 (파랑이 약함)"], SC=[["빨강","#d64541"],["초록","#4e9a3f"],["갈색","#8a5a3b"]];
    const dist=(a,b)=>{ const p=hex2(a), q=hex2(b); return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/441.67; };
    const lab=L=>hsl(230,45,L), lr=L=>ratio(lab(L),MOON), lpass=(()=>{ for(let L=100;L>=0;L-=2) if(lr(L)>=4.5) return L; return 0; })();
    const steps=[
      {n:"밝기 차이",k:"직접 해보기",h:"글자는 바탕과 밝기가 달라야 보여요",legend:WL,
       b:`<p>회색 바탕에 회색 글자를 써 볼게요. 색이 아니라 <b>밝기</b>가 비슷하면 글자가 바탕에 묻혀요. 두 값을 움직여 보세요.</p>`,
       c:S=>{ const b=gray(S.bg), f=gray(S.fg), r=ratio(b,f); return ctl(range("바탕 밝기","bg",S.bg,0,255,5,S.bg,"검정 0","흰색 255")+range("글자 밝기","fg",S.fg,0,255,5,S.fg,"검정 0","흰색 255"))+`<p>${r<3?"둘의 밝기가 비슷해서 글자가 바탕에 묻혀요.":r<4.5?"읽히긴 하지만 작은 글자는 흐릿해요.":"밝기 차이가 커서 글자가 또렷해요."} 이 차이를 숫자로 재는 법을 다음 단계에서 배워요.</p>`; },
       hud:S=>[["바탕 빛의 양",pct(lum(gray(S.bg))),0],["글자 빛의 양",pct(lum(gray(S.fg))),1]],
       scene:S=>{ const b=gray(S.bg), f=gray(S.fg), s=board("smp",-100,0,sample(b,f),{w:270,vh:150}), B=[[b,"바탕"],[f,"글자"]].map(([c,t],i)=>card("lv"+i,190,(i-.5)*140,rc(0,0,100,100,c),{w:84,h:6+lum(c)*150,m:"steel"})); return {B:[s,...B],L:[above(s,"회색 위의 회색",{tone:"mute"}),...B.map((c,i)=>(i?under:above)(c,`${["바탕","글자"][i]} ${pct(lum([b,f][i]))}`,{tone:"sun"}))]}; }},
      {n:"대비 비율",k:"직접 해보기",h:"두 밝기를 나눠서 비율로 재요",legend:WL,
       b:`<p>① 색 값을 <b>빛의 양</b>으로 바꿔 빨강 0.21, 초록 0.72, 파랑 0.07 몫으로 더해요. 눈은 초록을 가장 밝게 느껴요. ② 둘을 나눠요.</p>`,
       c:S=>{ const [,b,f]=PAIR[S.pr], x=lum(b), y=lum(f), hi=Math.max(x,y), lo=Math.min(x,y); return ctl(picks("색 짝","pr",PAIR.map(p=>p[0]),S.pr))+table(["","색 값","빛의 양"],[["바탕",hex2(b).join(", "),x.toFixed(3)],["글자",hex2(f).join(", "),y.toFixed(3)]])+`<p>(${hi.toFixed(3)} + 0.05) ÷ (${lo.toFixed(3)} + 0.05) = <b>${rt(ratio(b,f))}:1</b></p>`; },
       r:`값 128은 빛으로 약 ${pct(lin(128))}뿐이에요. 0.05는 주변 빛 몫이라 가장 큰 값은 21:1이에요.`,
       hud:S=>[["색 짝",PAIR[S.pr][0],0],["대비 비율",rt(ratio(PAIR[S.pr][1],PAIR[S.pr][2]))+":1",1]],
       scene:S=>{ const [,b,f]=PAIR[S.pr], s=board("smp",0,-90,sample(b,f),{w:270,vh:150}), cs=[b,f].map((c,i)=>card("pc"+i,(i-.5)*200,120,rc(0,0,100,100,c)+tx(pct(lum(c)),50,58,18,onText(c),{a:"middle",w:800}),{w:100})); return {B:[s,...cs],L:[above(s,rt(ratio(b,f))+":1",{tone:ratio(b,f)>=4.5?"ok":"bad"}),...cs.map((c,i)=>under(c,["바탕","글자"][i]+" 빛의 양",{tone:"mute"}))]}; }},
      {n:"기준 숫자",k:"직접 해보기",h:"작은 글자는 4.5:1, 큰 글자는 3:1",legend:WL,
       b:`<p>웹 접근성 지침(<b>WCAG</b>)은 보통 글자 <b>4.5:1</b>, 큰 글자 <b>3:1</b> 이상을 권해요. 큰 글자는 조금 흐려도 읽혀요.</p>`,
       c:S=>{ const big=S.big, need=big?3:4.5, f=gray(S.gv), r=ratio("#ffffff",f), mx=lightest(v=>ratio("#ffffff",gray(v)),need); return ctl(picks("글자 크기","big",["본문 16px","큰 제목 24px"],S.big)+range("글자 회색","gv",S.gv,0,200,5,S.gv,"진하게","연하게"))+`<p>흰 바탕에 <b>${rt(r)}:1</b>. ${r>=need?`기준 ${need}:1을 넘어요.${r>=(big?4.5:7)?" 더 엄격한 기준도 넘어요.":""}`:`기준 ${need}:1에 못 미쳐요.`} 통과하는 가장 연한 값은 ${mx}.</p>`; },
       r:`큰 글자는 24px 이상, 굵은 글씨라면 약 18.7px 이상이에요. 더 엄격한 단계(AAA)는 각각 7:1과 4.5:1이에요.`,
       hud:S=>{ const r=ratio("#ffffff",gray(S.gv)), need=S.big?3:4.5; return [["대비",rt(r)+":1",1],["기준",need+":1 "+(r>=need?"통과":"미달"),0]]; },
       scene:S=>{ const f=gray(S.gv), r=ratio("#ffffff",f), need=S.big?3:4.5, s=board("smp",-110,0,rc(0,0,300,150,"#fff")+tx("도톰 수면양말 9,900원",150,72,S.big?24:16,f,{a:"middle",w:S.big?800:400})+tx("발목까지 포근하게 감싸요",150,104,S.big?24:16,f,{a:"middle",w:S.big?800:400}),{w:270,vh:150,m:"white"}), a=part("bar","now",180,-70,{w:60,d:60,h:r*12,m:r>=need?"green":"bad",grow:1}), n=part("bar","need",180,70,{w:60,d:60,h:need*12,m:"steel",grow:1}); return {B:[s,a,n],L:[above(s,S.big?"큰 제목":"본문",{tone:"mute"}),above(a,"지금 "+rt(r)+":1",{tone:r>=need?"ok":"bad"}),under(n,"기준 "+need+":1",{tone:"mute"})],V:[[180,-70,280]]}; }},
      {n:"사진 위 글자",k:"직접 해보기",h:"밝은 사진 위에는 어두운 막을 깔아요",legend:WL,
       b:`<p>창가 사진 위에 흰 글자를 얹었어요. 글자 뒤 가장 밝은 곳이 거의 흰색이라 안 읽혀요. 사진 위에 반투명한 <b>검은 막</b>을 깔아 보세요.</p>`,
       c:S=>{ const r=ov(S.ov); return ctl(range("검은 막의 진하기","ov",S.ov,0,80,5,S.ov+"%","없음","80%"))+`<p>가장 밝은 곳과 흰 글자의 대비 <b>${rt(r)}:1</b>. 4.5:1을 넘기려면 적어도 ${amin}%가 필요해요.${S.ov>70?" 다만 사진이 너무 어두워져 상품이 잘 안 보여요.":""}</p>`; },
       r:`막을 사진 전체가 아니라 글자 쪽에만 서서히 깔면 상품은 밝게 둘 수 있어요. 2장 ‘가렸다 보이기’의 그라데이션 마스크로 만들어요.`,
       hud:S=>[["막의 진하기",S.ov+"%",0],["가장 나쁜 곳의 대비",rt(ov(S.ov))+":1",1]],
       scene:S=>{ const r=ov(S.ov), s=board("ph",-80,0,photo(S.ov),{w:300,vh:170}), g=part("bar","rt",230,0,{w:66,d:66,h:Math.min(220,r*16),m:r>=4.5?"green":"bad",grow:1}); return {B:[s,g],L:[above(s,"막 "+S.ov+"%",{tone:"sun"}),above(g,rt(r)+":1",{tone:r>=4.5?"ok":"bad"})],V:[[230,0,230]]}; }},
      {n:"색만으로는",k:"직접 해보기",h:"색 하나로만 알려 주지 않아요",legend:WL,
       b:`<p>사이즈 단추에서 품절을 빨간 테두리로만 알렸어요. 색을 구분하기 어려운 사람이나 흑백 화면에서는 어떨까요?</p>`,
       c:S=>ctl(picks("품절 표시","meth",["빨간 테두리만","회색 + ✕ + 글"],S.meth)+picks("보는 화면","gy",["색으로","흑백으로"],S.gy))+`<p>${S.meth?"✕와 ‘품절’ 글이 있어서 색이 없어도 알아봐요.":S.gy?`빨강과 초록 테두리의 밝기 대비가 <b>${rt(ratio(RED,GREEN))}:1</b>뿐이라 거의 같아 보여요.`:"색으로는 구분돼요. 흑백으로도 봐 보세요."}</p>`,
       r:`웹 접근성 지침도 정보를 색 하나로만 전하지 말라고 해요(‘색 사용’ 항목). 모양, 글, 무늬 가운데 하나를 함께 써요.`,
       hud:S=>[["빨강과 초록의 대비",rt(ratio(RED,GREEN))+":1",1],["품절을 알아보나요?",S.meth||!S.gy?"네":"아니요",0]],
       scene:S=>{ const p=board("ph",-60,0,chips(S.meth,S.gy),{frame:"phone",w:160,vw:180,vh:320}), me=part("person","me",-290,60,{h:60,m:S.gy?"off":"acc"}); return {B:[me,p],L:[under(me,S.gy?"흑백으로 보면":"색으로 보면"),above(p,S.meth||!S.gy?"품절이 보여요":"품절이 안 보여요",{tone:S.meth||!S.gy?"ok":"bad"})],W:[{...link(me,p),flow:go2(1.4,"acc",1)}]}; }},
      {n:"색각 흉내",k:"직접 해보기",h:"색을 다르게 보는 눈으로 봐요",legend:"색각 이상 가운데 가장 강한 경우를 흉내 낸 계산이에요(Machado 등, 2009). 실제 모습은 사람마다 달라요.",
       b:`<p>눈에는 빨강, 초록, 파랑을 느끼는 세 가지 세포가 있어요. 그중 하나가 약하면 어떤 색끼리 비슷해 보여요. 양말 색 고르기 화면을 바꿔 보세요.</p>`,
       c:S=>{ const n=Math.round(dist(sim(SC[0][1],S.vw),sim(SC[1][1],S.vw))/dist(SC[0][1],SC[1][1])*100); return ctl(picks("보기","vw",VIEW,S.vw))+`<p>빨강과 초록 양말의 색 차이를 보통일 때 100으로 치면 <b>${n}</b>이에요. ${n<50?"비슷한 색으로 보여요. 색 이름을 함께 적어 줘야 해요.":S.vw===3?"빨강과 초록은 구분돼요. 이 눈에서는 파랑과 노랑 쪽이 헷갈려요.":"또렷이 달라 보여요. 다른 보기도 골라 보세요."}</p>`; },
       r:`색을 다르게 느끼는 사람은 남성에게 더 흔해서 대략 100명 중 몇 명꼴이라고 알려져 있어요. 색 이름이나 무늬를 함께 두면 모두가 골라요.`,
       hud:S=>[["보기",VIEW[S.vw].split(" ")[0],1],["빨강·초록 색 차이",Math.round(dist(sim(SC[0][1],S.vw),sim(SC[1][1],S.vw))/dist(SC[0][1],SC[1][1])*100)+" / 100",0]],
       scene:S=>{ const s=c=>sim(c,S.vw), b=board("opt",0,-90,rc(0,0,300,160,s(CREAM))+tx("어떤 색으로 드릴까요?",150,32,16,s(INK),{a:"middle",w:800})+SC.map(([,c],i)=>rc(20+i*92,48,76,96,"#fff",8)+sock(34+i*92,56,.85,s(c),s(CREAM))).join("")+ci(274,24,16,s(RED))+tx("세일",274,29,11,"#fff",{a:"middle",w:800}),{w:280,vh:160,m:"white"}), cs=SC.map(([t,c],i)=>card("cv"+i,(i-1)*140,120,rc(0,0,100,100,s(c)),{w:90})); return {B:[b,...cs],L:[above(b,VIEW[S.vw],{tone:S.vw?"sun":"mute"}),...cs.map((c,i)=>under(c,SC[i][0]+" 양말",{tone:"mute"}))]}; }},
      {n:"고치기",k:"직접 해보기",h:"점검하고 기준까지 고쳐요",legend:WL,
       b:`<p>노랑 배너의 글자가 너무 밝아서 안 읽힌다는 말을 들었어요. 글자 밝기를 낮춰 4.5:1을 넘겨 보세요. 브랜드 남색의 각도는 그대로 둬요.</p>`,
       c:S=>{ const r=lr(S.L); return ctl(range("글자 밝기","L",S.L,0,100,2,S.L+"%","어둡게","밝게")+GAP+act("auto","기준에 맞추기",1))+`<p>노랑 바탕과의 대비 <b>${rt(r)}:1</b>. ${r>=4.5?"통과! 작은 글자도 읽혀요.":"아직 4.5:1에 못 미쳐요."} 통과하는 가장 밝은 값은 ${lpass}%예요.</p>`; },
       r:`색을 고칠 때는 브랜드 색의 각도는 두고 밝기만 바꾸면 느낌이 덜 흔들려요. 고친 색은 브랜드 색 표에 함께 적어 둬요.`,
       hud:S=>[["글자 색",lab(S.L),0],["대비",rt(lr(S.L))+":1 "+(lr(S.L)>=4.5?"통과":"미달"),1]],
       scene:S=>{ const r=lr(S.L), t=lab(S.L), b=board("ban",-90,0,rc(0,0,300,150,MOON)+moon(262,32,16,MOON,"#fff6d8")+tx("겨울 수면양말 세일",20,62,26,t,{w:800})+tx("도톰한 2켤레 9,900원",22,94,15,t,{w:700})+rc(20,108,96,26,NAVY,13)+tx("지금 보기",68,126,12,"#fff",{a:"middle",w:800}),{w:280,vh:150}), k=part("safe","ok",220,0,{icon:r>=4.5?"check":"x",m:r>=4.5?"green":"steel"}); return {B:[b,k],L:[above(b,"글자 "+t,{tone:"mute"}),above(k,rt(r)+":1",{tone:r>=4.5?"ok":"bad"})]}; }}
    ];
    return mk({id:"contrast",title:"대비와 읽기 쉬움",sub:"글자와 바탕의 밝기 차이를 숫자로 재고, 누구나 읽히게 고쳐요.",legend:SIM,key:"대비 명도 대비 비율 WCAG 4.5:1 접근성 색각 이상 색맹 시뮬레이션 오버레이",
      init:()=>({step:0,bg:150,fg:110,pr:1,big:0,gv:170,ov:0,meth:0,gy:0,vw:0,L:92}),
      acts:{auto:S=>{ S.L=lpass; }},
      goals:[["밝기 차이가 하는 일",0],["대비 비율 계산하기",1],["4.5:1 기준 알기",2],["색만으로 알리지 않기",4],["점검해서 고치기",6]]},steps);
  })();

  return [typo,space,hier,palette,contrast];
})();
