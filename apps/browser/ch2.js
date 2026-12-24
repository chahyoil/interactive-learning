"use strict";
/* ═════════ 2장 자리 잡고 그리기 ═════════ */
// 새 부품 세 가지: 겹겹이 쌓인 상자, 유리 한 장 같은 층, 점으로 이루어진 화면
SIZE.browser2Box=[160,120,26]; SIZE.browser2Layer=[200,140,6]; SIZE.browser2Screen=[150,16,150];
// 상자 한 개의 네 겹: mg 바깥 여백, bd 테두리, pd 안쪽 여백(그림 속 길이). 안쪽으로 갈수록 높아요.
ART.browser2Box=(w,d,h,o)=>{ const mg=o.mg||0, bd=o.bd||0, pd=o.pd||0, hs=[.16,.4,.65,1], ms=[MAT.sun,MAT.card,MAT.green,MAT.acc], ins=[0,mg,mg+bd,mg+bd+pd], on=[mg,bd,pd,1]; let s="";
  for(let i=0;i<4;i++){ const k=ins[i]; if(!on[i]||w-2*k<2||d-2*k<2) continue; s+=cube(k,k,0,w-2*k,d-2*k,h*hs[i],ms[i]); }
  return s+(o.text?word(o.text,"T",w/2,d/2,h,o.fs||18,"#fff"):""); };
// 상자 글자 맞추기: 앞면이 낮거나 좁으면 윗면 글자로 옮기고, 글자 크기를 상자에 맞춰요.
ART.browser2Box.fit=b=>{ const k=t=>textW(t,100,800)/100;
  if(b.face){ const s=Math.min(b.fs||21,b.h-4,(b.w-8)/k(b.face)); if(s<11&&!b.top){ b.top=b.face; b.ts=b.ts||b.fs; b.face=""; } else b.fs=Math.max(8,Math.floor(s)); }
  if(b.top) b.ts=Math.max(8,Math.floor(Math.min(b.ts||20,b.d-6,(b.w-4)/k(b.top))));
  return b; };
// 층: 얇은 유리판 위에 그려진 내용. kind는 card, text, img, btn, base. a는 투명도.
ART.browser2Layer=(w,d,h,o)=>{ const m=MAT[o.m||"white"], a=o.a??1, k=o.kind||"base", at=`opacity="${a}"`;
  let s=pg([[0,0,h],[w,0,h],[w,d,h],[0,d,h]],m[0],at)+pg([[0,d,h],[w,d,h],[w,d,0],[0,d,0]],m[1],at)+pg([[w,d,h],[w,0,h],[w,0,0],[w,d,0]],m[2],at);
  if(k==="card") s+=onT(w*.1,d*.14,w*.8,d*.72,h,"var(--acc)")+onT(w*.18,d*.28,w*.5,d*.1,h,"#fff")+onT(w*.18,d*.5,w*.64,d*.08,h,"rgba(255,255,255,.7)");
  if(k==="text") for(let i=0;i<4;i++) s+=onT(w*.1,d*(.14+i*.2),w*(i===3?.4:.8),d*.09,h,"#7d8da3");
  if(k==="img") s+=onT(w*.08,d*.1,w*.84,d*.8,h,"#7fb8e8")+onT(w*.5,d*.45,w*.38,d*.38,h,"#77bd8b")+disc(w*.28,d*.3,h,Math.min(w,d)*.1,"var(--sun)",NOL);
  if(k==="btn") s+=onT(w*.15,d*.2,w*.7,d*.6,h,"#55a66d")+onT(w*.25,d*.42,w*.5,d*.16,h,"#fff");
  return s+(o.text?word(o.text,"T",w/2,d/2,h,o.fs||18,"#1c2940"):""); };
// 점으로 이루어진 화면: n×n점 칸에 글자 'A' 모양을 칠해요. g(u,v)는 그 모양 안인지 알려 줘요.
ART.browser2Screen=(w,d,h,o)=>{ const n=o.n||8, g=ART.browser2Screen.g, cw=w*.9/n, ch=h*.9/n; let s=cube(0,0,0,w,d,h,MAT[o.m||"navy"])+onF(w*.05,h*.05,w*.9,h*.9,d,"#f7fafd");
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) if(g((i+.5)/n,(j+.5)/n)) s+=onF(w*.05+i*cw,h*.05+(n-1-j)*ch,cw+.4,ch+.4,d,"#1c2940"); return s; };
ART.browser2Screen.g=(u,v)=>[[.5,.06,.14,.94],[.5,.06,.86,.94],[.27,.64,.73,.64]].some(([a,b,c,e])=>{ const dx=c-a, dy=e-b, t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy))); return Math.hypot(u-a-t*dx,v-b-t*dy)<.075; });

/* ───────── 1. 모든 요소는 상자 ───────── */
const BOXMODEL=(()=>{
  const B=(id,x,y,w,d,h,o={})=>ART.browser2Box.fit({id,x,y,z:0,w,d,h,...o});
  const LAY=["내용","안쪽 여백","테두리","바깥 여백"], HZ=[1,.65,.4,.16], MG=22, BD=8, PD=18, DISP=["block","inline","inline-block"];
  const NOTE=["글자나 그림이 들어가는 한가운데예요. width와 height가 이 칸의 크기예요.","내용과 테두리 사이의 빈틈이에요. 배경색이 여기까지 칠해져요.","상자의 겉선이에요. 두께가 있어서 자리를 차지해요.","다른 상자와 떨어지는 간격이에요. 색이 없고 투명해요."];
  const box=(id,cx,cy,cw,ch,mg,bd,pd,o={})=>{ const f=2*(mg+bd+pd); return part("browser2Box",id,cx,cy,{w:cw+f,d:ch+f,h:26,mg,bd,pd,...o}); };
  const tot=S=>100+2*(S.pd+S.bd+S.mg), vis=S=>100+2*(S.pd+S.bd);
  const fit=S=>{ const f=2*(11+[0,5,10,15][S.m3]), tw=S.cw3+f, n=Math.max(1,Math.floor(400/tw)); return {f,tw,n,rows:Math.ceil(6/n)}; };
  const bs=S=>{ const p=S.p4, w=S.bs?200:200+2*p+10, c=S.bs?Math.max(0,200-2*p-10):200; return {w,c}; };
  const mgn=S=>S.dir?S.ma+S.mb:Math.max(S.ma,S.mb);
  const dsp=S=>{ const d=S.disp; return {iw:d===1?56:100, ih:d===1?22:40}; };
  const au=S=>{ const avail=S.cwid-42; return {blk:avail, inl:Math.min(300,Math.max(80,avail))}; };
  return {id:"box-model",title:"모든 요소는 상자",sub:"화면의 글자 하나도 네 겹짜리 상자 속에 들어 있어요.",legend:SIM,key:"박스 모델 margin padding border box-sizing 마진 겹침 inline block",
    init:()=>({step:0,lay:0,pd:10,bd:1,mg:10,cw3:90,m3:2,bs:0,p4:20,dir:0,ma:30,mb:20,disp:0,cwid:300}),
    goals:[["상자의 네 겹",0],["전체 너비 계산하기",1],["box-sizing 두 방식",3],["마진 겹침",4],["블록과 인라인",5],["내용 크기로 정해지는 너비",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["고른 겹",LAY[S.lay],1]]; if(s===1) return [["눈에 보이는 너비",vis(S)+"px",0],["차지하는 너비",tot(S)+"px",1]];
      if(s===2){ const f=fit(S); return [["상자 하나",f.tw+"px",0],["한 줄에",f.n+"개",1]]; }
      if(s===3){ const b=bs(S); return [["내용 너비",b.c+"px",0],["상자 전체",b.w+"px",1]]; }
      if(s===4) return [["사이 간격",mgn(S)+"px",1],["더하면",S.ma+S.mb+"px",0]];
      if(s===5) return [["한 줄에",S.disp===0?"1개":"3개",1],["너비·높이",S.disp===1?"무시":"지킴",0]];
      const a=au(S); return [["블록 내용",a.blk+"px",0],["인라인블록 내용",a.inl+"px",1]]; },
    steps:[
      {n:"네 겹",k:"직접 해보기",h:"상자는 네 겹이에요",
       b:`<p>화면의 모든 요소는 <b>상자</b>예요. 선물 포장처럼 한가운데 <b>내용</b>을 안쪽 여백, 테두리, 바깥 여백이 차례로 감싸요.</p>`,
       c:S=>ctl(picks("어느 겹을 볼까요?","lay",LAY,S.lay))+`<p><b>${LAY[S.lay]}</b>: ${NOTE[S.lay]}</p>`,
       r:`크롬 개발자 도구에서 요소를 고르면 이 네 겹이 파랑(내용), 초록(안쪽 여백), 노랑(테두리), 주황(바깥 여백)으로 보여요.`,
       scene:S=>{ const b=box("bx",0,0,110,64,MG,BD,PD,{text:"내용"}), ins=[MG+BD+PD,MG+BD,MG,0][S.lay]; return {B:[b],L:[{id:"lay",x:b.x+b.w/2,y:b.y+ins,z:26*HZ[S.lay],dy:-28,text:LAY[S.lay],tone:"sun"},under(b,"요소 하나")]}; }},
      {n:"너비 계산",k:"직접 해보기",h:"차지하는 자리를 더해 봐요",
       b:`<p><b>width</b>는 내용의 너비예요. 차지하는 자리는 여백과 테두리를 더해요. 양쪽이라 2를 곱해요.</p>`,
       c:S=>ctl(range("안쪽 여백","pd",S.pd,0,30,2,S.pd+"px","없음","30px")+range("테두리","bd",S.bd,0,10,1,S.bd+"px","없음","10px")+range("바깥 여백","mg",S.mg,0,30,2,S.mg+"px","없음","30px"))+`<p>100 + 2×${S.pd} + 2×${S.bd} + 2×${S.mg} = <b>${tot(S)}px</b></p>`,
       scene:S=>{ const b=box("bx",0,0,100,60,S.mg,S.bd,S.pd,{text:"100"}); return {B:[b],L:[above(b,`전체 ${tot(S)}px`,{tone:"sun"})],V:[[-130,-100,0],[130,100,0]]}; }},
      {n:"몇 개?",k:"직접 해보기",h:"한 줄에 몇 개가 들어갈까요",
       b:`<p>400px 너비의 칸에 같은 상자 여섯 개를 놓아요. 한 상자가 차지하는 자리가 커질수록 한 줄에 들어가는 수가 줄어요.</p>`,
       c:S=>{ const f=fit(S); return ctl(range("내용 너비","cw3",S.cw3,50,120,10,S.cw3+"px","50px","120px")+GAP+picks("바깥 여백","m3",["0px","5px","10px","15px"],S.m3))+`<p>상자 하나는 ${S.cw3}+${f.f-0}=<b>${f.tw}px</b>예요. 400 ÷ ${f.tw} = ${(400/f.tw).toFixed(1)}이라서 한 줄에 <b>${f.n}개</b>, 모두 ${f.rows}줄이에요.</p>`; },
       r:`여백이 크면 같은 칸에 덜 들어가요. 안쪽 여백은 10px, 테두리는 1px로 고정했어요.`,
       scene:S=>{ const f=fit(S), m=[0,5,10,15][S.m3], th=30+f.f, D=f.rows*th, B_=[part("pad","c",0,0,{w:416,d:D+16,h:6})]; for(let i=0;i<6;i++){ const c=i%f.n, r=Math.floor(i/f.n); B_.push(box("i"+i,-200+(c+.5)*f.tw,-D/2+(r+.5)*th,S.cw3,30,m,1,10,{z:6})); } return {B:B_,L:[{id:"cnt",x:208,y:-D/2-8,z:6,dy:-22,text:`한 줄에 ${f.n}개`,tone:"sun"}]}; }},
      {n:"box-sizing",k:"직접 해보기",h:"width 200px의 두 가지 뜻",
       b:`<p>width를 200px로 썼는데 안쪽 여백과 테두리를 더하면 상자가 커져요. 이 계산법을 고르는 값이 <b>box-sizing</b>이에요.</p>`,
       c:S=>{ const b=bs(S); return ctl(picks("box-sizing","bs",["content-box (기본)","border-box"],S.bs)+GAP+range("안쪽 여백","p4",S.p4,0,40,2,S.p4+"px","없음","40px"))+`<p>${S.bs?`전체가 200px로 <b>고정</b>이에요. 대신 내용이 200 − ${2*S.p4} − 10 = <b>${b.c}px</b>로 줄어요.`:`내용 200 + 안쪽 여백 ${2*S.p4} + 테두리 10 = <b>${b.w}px</b>예요. 200보다 커졌어요.`}</p>`; },
       r:`요즘은 모든 요소에 border-box를 주는 곳이 많아요. 여백을 바꿔도 전체 너비가 그대로라 계산이 쉬워요.`,
       scene:S=>{ const b=bs(S), x=box("bx",0,-14,b.c,56,0,5,S.p4,{text:String(b.c)}), g=B("decl",-100,x.y+x.d+14,200,12,3,{tone:"ghost"}); return {B:[x,g],L:[above(x,`전체 ${b.w}px`,{tone:S.bs?"":"sun"}),under(g,"width: 200px")],V:[[-150,-70,0],[150,110,0]]}; }},
      {n:"마진 겹침",k:"직접 해보기",h:"위아래 바깥 여백은 겹쳐요",
       b:`<p>위아래 바깥 여백이 만나면 더하지 않고 <b>큰 쪽만</b> 남아요. 이걸 <b>마진 겹침</b>이라고 해요.</p>`,
       c:S=>{ const g=mgn(S); return ctl(picks("놓는 방향","dir",["위아래로 쌓기","옆으로 나란히"],S.dir)+GAP+range("앞 상자 여백","ma",S.ma,0,40,5,S.ma+"px","0","40px")+range("뒤 상자 여백","mb",S.mb,0,40,5,S.mb+"px","0","40px"))+`<p>${S.dir?`옆으로는 겹치지 않아요. ${S.ma} + ${S.mb} = <b>${g}px</b>.`:`${S.ma}와 ${S.mb} 중 큰 쪽 <b>${g}px</b>만 남아요.`}</p>`; },
       r:`flex나 grid 안에서는 세로 여백도 겹치지 않아요.`,
       scene:S=>{ const a=S.ma, b=S.mb, g=mgn(S), W=120, H=50, B_=[], L=[];
         if(!S.dir){ const y0=-(2*H+g)/2; B_.push(B("b1",-W/2,y0,W,H,26,{tone:"acc",face:"앞 상자"}),B("b2",-W/2,y0+H+g,W,H,26,{tone:"sun",face:"뒤 상자"})); if(a) B_.push(B("ma",-W/2,y0+H,W,a,4,{tone:"ghost"})); if(b) B_.push(B("mb",-W/2,y0+H+g-b,W,b,4,{tone:"ghost"})); L.push({id:"gap",x:W/2+40,y:y0+H+g/2,z:0,dy:0,text:`사이 ${g}px`,tone:"sun"}); }
         else { const x0=-(2*W+g)/2; B_.push(B("b1",x0,-H/2,W,H,26,{tone:"acc",face:"앞 상자"}),B("b2",x0+W+g,-H/2,W,H,26,{tone:"sun",face:"뒤 상자"})); if(a) B_.push(B("ma",x0+W,-H/2,a,H,4,{tone:"ghost"})); if(b) B_.push(B("mb",x0+W+a,-H/2,b,H,4,{tone:"ghost"})); L.push({id:"gap",x:x0+W+g/2,y:-H/2,z:26,dy:-26,text:`사이 ${g}px`,tone:"sun"}); }
         return {B:B_,L,V:[[-190,-100,0],[190,100,0]]}; }},
      {n:"블록과 인라인",k:"직접 해보기",h:"한 줄을 혼자 쓸까, 함께 쓸까",
       b:`<p>요소 셋에 width:100px, height:40px를 줬어요. display가 <b>block</b>, <b>inline</b>, <b>inline-block</b>이면 자리를 다르게 차지해요.</p>`,
       c:S=>ctl(picks("display","disp",DISP,S.disp))+`<p>${["블록은 너비를 줘도 <b>한 줄을 혼자</b> 써요. 옆에 아무것도 못 와요. 셋이면 세 줄이에요.","인라인은 width와 height를 <b>무시</b>해요. 글자 크기만큼만 차지해서 한 줄에 셋이 이어져요.","인라인블록은 글자처럼 옆으로 이어지면서 width와 height를 <b>지켜요</b>. 100×3+간격이 한 줄에 들어가요."][S.disp]}</p>`,
       scene:S=>{ const d=S.disp, W=360, {iw,ih}=dsp(S), D=d===0?3*48-8:ih, B_=[part("pad","c",0,0,{w:W+16,d:D+16,h:6})], tn=["acc","sun","bad"]; for(let i=0;i<3;i++){ const y=-D/2+(d===0?i*48:0); if(d===0) B_.push(B("r"+i,-W/2,y,W,ih,8,{z:6,tone:"ghost"})); B_.push(B("e"+i,d===0?-W/2:-W/2+i*(iw+6),y,iw,ih,d===1?10:22,{z:6,tone:tn[i],top:"ABC"[i],ts:16})); } return {B:B_,L:[{id:"nt",x:W/2+8,y:-D/2-6,z:6,dy:-22,text:d===0?"한 줄에 하나씩":"한 줄에 함께",tone:"sun"}],V:[[-190,-90,0],[190,90,0]]}; }},
      {n:"내용 크기",k:"직접 해보기",h:"너비를 안 주면 어떻게 정해질까",
       b:`<p>width를 안 쓰면 <b>auto</b>예요. 블록은 부모 칸을 가득 채우고, 인라인블록은 내용이 들어갈 만큼만 차지해요. 칸이 좁으면 줄어요.</p>`,
       c:S=>{ const a=au(S); return ctl(range("부모 칸 너비","cwid",S.cwid,160,400,20,S.cwid+"px","160px","400px"))+`<p>바깥 여백 10, 테두리 1, 안쪽 여백 10이라 둘레가 42px예요. 블록 내용은 ${S.cwid} − 42 = <b>${a.blk}px</b>. 인라인블록은 글이 300px까지만 늘어나서 <b>${a.inl}px</b>예요.</p>`; },
       r:`글자가 들어간 상자는 가장 긴 낱말보다 좁아지지 못해요. 이 최소 너비가 80px이라고 가정했어요.`,
       scene:S=>{ const a=au(S), W=S.cwid, b1=box("blk",-W/2+(a.blk+42)/2,-52,a.blk,40,10,1,10,{text:String(a.blk)}), b2=box("inl",-W/2+(a.inl+42)/2,52,a.inl,40,10,1,10,{text:String(a.inl)}), c=B("par",-W/2,-120,W,240,5,{tone:"ghost"}); return {B:[c,b1,b2],L:[above(b1,"블록 auto",{tone:"sun"}),under(b2,"인라인블록 auto",{tone:"sun"})],V:[[-210,-125,0],[210,125,0]]}; }}
    ]};
})();

/* ───────── 2. 위에서 아래로 흘러요 ───────── */
const FLOWLAY=(()=>{
  const B=(id,x,y,w,d,h,o={})=>ART.browser2Box.fit({id,x,y,z:0,w,d,h,...o});
  const CW=14, SP=8, LN=28, W1=["브라우저는","글자를","한","줄씩","놓다가","칸이","모자라면","다음","줄로","넘어가요"], W2=["글자는","떠","있는","그림","옆을","돌아서","흘러가요","그림이","끝나면","다시","전체","너비를","쓰고","다음","줄부터는","원래대로"];
  const wrap=(words,wf)=>{ const lines=[[]]; let cur=0; for(const w of words){ const ww=w.length*CW; if(lines.at(-1).length&&cur+SP+ww>wf(lines.length-1)){ lines.push([]); cur=0; } const x=lines.at(-1).length?cur+SP:0; lines.at(-1).push({w,x,ww}); cur=x+ww; } return lines; };
  const HS=[40,70,30,60,50], FW=90, FH=70, PG=300, VH=300, DH=800, K=.35, PH=["static","sticky","fixed"];
  const fl=S=>wrap(W2,i=>(i*LN<FH&&S.fl)?PG-FW-8:PG);
  const pos=S=>{ const rel=S.pos===1, ab=S.pos===2; return {bx:S.pos?S.ol:0,by:S.pos===1?52+S.ot:ab?S.ot:52,cy:ab?52:104}; };
  const sc=S=>S.pos===0?100-S.sc:S.pos===1?Math.max(100-S.sc,20):20;
  const nl=S=>wrap(W1,()=>S.pw-20).length;
  return {id:"flow",title:"위에서 아래로 흘러요",sub:"요소는 쓴 차례대로 쌓이고, 글자는 칸이 모자라면 다음 줄로 넘어가요.",legend:SIM,key:"normal flow 줄 바꿈 float position absolute relative fixed sticky 높이",
    init:()=>({step:0,n:3,w:260,fl:1,pos:1,ol:40,ot:20,par:1,cl:30,ct:20,ty:0,sc:150,pw:240}),
    goals:[["블록이 쌓이는 모양",0],["글자가 줄을 나누는 법",1],["떠 있는 요소",2],["위치 지정",3],["좌표 계산",4],["스크롤과 고정",5],["높이가 정해지는 순서",6]],
    hud:S=>{ const s=S.step; if(s===0){ const t=HS.slice(0,S.n).reduce((a,b)=>a+b,0); return [["블록",S.n+"개",0],["높이 합",t+"px",1]]; }
      if(s===1){ const n=wrap(W1,()=>S.w).length; return [["줄 수",n+"줄",1],["글 높이",n*LN+"px",0]]; }
      if(s===2){ const n=fl(S).length; return [["줄 수",n+"줄",1],["글 높이",n*LN+"px",0]]; }
      if(s===3){ const p=pos(S); return [["B 위치",`(${p.bx}, ${p.by})`,0],["C의 위",p.cy+"px",1]]; }
      if(s===4){ const x=S.par?60+S.cl:S.cl, y=S.par?40+S.ct:S.ct; return [["기준",S.par?"부모":"페이지",0],["페이지 위치",`(${x}, ${y})`,1]]; }
      if(s===5){ const y=sc(S); return [["스크롤",S.sc+"px",0],["배지 위치",y+40<0?"화면 밖":y+"px",1]]; }
      const n=nl(S); return [["문단 줄 수",n+"줄",0],["부모 높이",56+n*LN+"px",1]]; },
    steps:[
      {n:"쌓이기",k:"직접 해보기",h:"블록은 위에서 아래로 쌓여요",
       b:`<p>글을 쓰는 순서대로 상자를 위에서 아래로 쌓는 규칙을 <b>일반 흐름</b>이라고 해요. 블록은 부모 너비를 가득 채워요.</p>`,
       c:S=>{ const t=HS.slice(0,S.n).reduce((a,b)=>a+b,0); return ctl(range("블록 개수","n",S.n,1,5,1,S.n+"개","1개","5개"))+`<p>높이는 ${HS.slice(0,S.n).join(" + ")} = <b>${t}px</b>예요. 위에서부터 차례로 놓이고, 하나가 커지면 아래 것이 밀려요.</p>`; },
       r:`블록 사이에 바깥 여백이 있으면 그 간격도 더해져요. 위아래 여백은 앞 레슨처럼 겹칠 수 있어요.`,
       scene:S=>{ const t=HS.slice(0,S.n).reduce((a,b)=>a+b,0), B_=[part("pad","pg",0,0,{w:PG+20,d:t+20,h:6})]; let y=-t/2; HS.slice(0,S.n).forEach((h,i)=>{ B_.push(B("b"+i,-PG/2,y,PG,h,20,{z:6,tone:["acc","sun","","acc","sun"][i],top:`블록 ${i+1} · ${h}`,ts:16})); y+=h; }); return {B:B_,L:[{id:"ht",x:PG/2+10,y:0,z:6,dy:-18,text:`높이 ${t}px`,tone:"sun"}],V:[[-170,-130,0],[170,130,0]]}; }},
      {n:"줄 나누기",k:"직접 해보기",h:"칸이 좁으면 다음 줄로 넘어가요",
       b:`<p>글자는 <b>인라인</b>이라 옆으로 이어지다가 칸 끝에서 다음 줄로 넘어가요. 낱말 하나는 쪼개지 않고 통째로 내려가요.</p>`,
       c:S=>{ const L=wrap(W1,()=>S.w); return ctl(range("칸 너비","w",S.w,120,360,20,S.w+"px","좁게","넓게"))+`<p>글자 하나가 ${CW}px라서 한 줄에 최대 ${Math.floor(S.w/CW)}글자예요. 낱말이 안 들어가면 내려가서 <b>${L.length}줄</b>, 높이 ${L.length}×${LN} = <b>${L.length*LN}px</b>예요.</p>`; },
       r:`한국어는 낱말 사이 띄어쓰기에서 줄을 바꾸는 것이 기본이에요. 긴 영어 낱말은 hyphens나 word-break로 끊을 수 있어요.`,
       scene:S=>{ const L=wrap(W1,()=>S.w), D=L.length*LN, B_=[part("pad","pg",0,0,{w:S.w+16,d:D+16,h:6})]; L.forEach((ln,i)=>ln.forEach((t,j)=>B_.push(B(`w${i}_${j}`,-S.w/2+t.x,-D/2+i*LN+2,t.ww,LN-6,12,{z:6,top:t.w,ts:12,tone:(i%2)?"sun":"acc"})))); return {B:B_,L:[{id:"ln",x:-S.w/2-60,y:D/2,z:6,dy:0,text:`${L.length}줄`,tone:"sun"}],V:[[-190,-110,0],[190,110,0]]}; }},
      {n:"떠 있는 요소",k:"직접 해보기",h:"그림이 떠 있으면 글이 돌아가요",
       b:`<p><b>float</b>을 주면 요소가 한쪽으로 떠올라요. 글은 그 옆 빈 곳으로 흘러 들어가고, 그림이 끝나면 전체 너비로 돌아와요.</p>`,
       c:S=>{ const L=fl(S); return ctl(picks("float","fl",["none (없음)","left (왼쪽)","right (오른쪽)"],S.fl))+`<p>${S.fl?`그림 높이 ${FH}px 동안은 줄 너비가 ${PG-FW-8}px로 줄어요. 글이 <b>${L.length}줄</b>이 돼요.`:`떠 있지 않으면 그림이 한 줄을 차지하고 글은 아래에서 시작해요.`}</p>`; },
       r:`float은 원래 글 속 그림을 위한 기능이에요. 요즘 큰 배치는 flex나 grid로 해요.`,
       scene:S=>{ const L=S.fl?fl(S):wrap(W2,()=>PG), off=S.fl===1?FW+8:0, top=S.fl?0:FH, D=Math.max(L.length*LN+top,FH), B_=[part("pad","pg",0,0,{w:PG+16,d:D+16,h:6})]; B_.push(B("fig",S.fl===2?PG/2-FW:-PG/2,-D/2,FW,FH,22,{z:6,tone:"sun",top:"그림",ts:16})); L.forEach((ln,i)=>ln.forEach((t,j)=>B_.push(B(`w${i}_${j}`,-PG/2+off+t.x,-D/2+top+i*LN+2,t.ww,LN-6,12,{z:6,top:t.w,ts:12,tone:i%2?"":"acc"})))); return {B:B_,L:[{id:"ln",x:PG/2+8,y:-D/2,z:6,dy:-22,text:`글 ${L.length}줄`,tone:"sun"}],V:[[-180,-130,0],[180,130,0]]}; }},
      {n:"위치 지정",k:"직접 해보기",h:"흐름 안에 둘까, 밖으로 뺄까",
       b:`<p><b>relative</b>는 제자리에서 옮겨 보이기만 해요. <b>absolute</b>는 흐름에서 빠져서, 아래 요소가 그 자리를 채워요.</p>`,
       c:S=>{ const p=pos(S); return ctl(picks("position","pos",["static","relative","absolute"],S.pos)+GAP+range("left","ol",S.ol,0,80,10,S.ol+"px","0","80px")+range("top","ot",S.ot,0,40,10,S.ot+"px","0","40px"))+`<p>${["static은 left와 top을 무시해요. B는 제자리예요.","B는 오른쪽 아래로 옮겨 보이지만 <b>원래 자리는 비워 둬요</b>. C는 안 움직여요.","B는 흐름에서 빠져 페이지 모서리 기준으로 놓여요. C가 B의 자리로 <b>올라왔어요</b>."][S.pos]} C의 위는 ${p.cy}px예요.</p>`; },
       scene:S=>{ const p=pos(S), X0=-180, Y0=-95, B_=[part("pad","pg",0,-10,{w:400,d:190,h:6}),B("a",X0,Y0,360,44,22,{z:6,tone:"acc",top:"A",ts:22}),B("c",X0,Y0+p.cy,360,44,22,{z:6,tone:"acc",top:"C",ts:22}),B("b",X0+p.bx,Y0+p.by,80,44,22,{z:S.pos?14:6,tone:"sun",top:"B",ts:22})]; if(S.pos===1) B_.push(B("slot",X0,Y0+52,80,44,4,{z:6,tone:"ghost"})); return {B:B_,L:[{id:"pl",x:X0+p.bx-50,y:Y0+p.by+22,z:14,dy:0,text:["제자리","옮겨 보임","흐름 밖"][S.pos],tone:"sun"}],V:[[-220,-110,0],[220,110,0]]}; }},
      {n:"좌표",k:"직접 해보기",h:"어디서부터 재는지가 열쇠예요",
       b:`<p>absolute의 left·top은 <b>위치가 정해진 가장 가까운 조상</b>에서 재요. 없으면 페이지 모서리예요.</p>`,
       c:S=>{ const x=S.par?60+S.cl:S.cl, y=S.par?40+S.ct:S.ct; return ctl(picks("부모에 position:relative","par",["없음","있음"],S.par)+GAP+range("left","cl",S.cl,0,100,10,S.cl+"px","0","100px")+range("top","ct",S.ct,0,60,10,S.ct+"px","0","60px"))+`<p>${S.par?`부모의 모서리가 (60, 40)이에요. 60+${S.cl}, 40+${S.ct} → 페이지 위치 <b>(${x}, ${y})</b>.`:`부모가 없어서 페이지 모서리에서 재요. 위치 <b>(${x}, ${y})</b>.`}</p>`; },
       scene:S=>{ const x=S.par?60+S.cl:S.cl, y=S.par?40+S.ct:S.ct, X0=-160, Y0=-110, B_=[part("pad","pg",0,0,{w:340,d:240,h:6}),B("par",X0+60,Y0+40,160,110,26,{z:6,tone:"",face:S.par?"부모 (relative)":"부모",fs:14}),B("kid",X0+x,Y0+y,60,36,26,{z:36,tone:"sun",face:"자식",fs:14})]; return {B:B_,L:[{id:"pos",x:X0+x+60,y:Y0+y,z:62,dy:-22,text:`(${x}, ${y})`,tone:"sun"}],W:[{p:[[X0,Y0,34],[X0+x,Y0,34],[X0+x,Y0+y,34]],tone:"sun"}],V:[[-180,-125,0],[180,125,0]]}; }},
      {n:"스크롤",k:"직접 해보기",h:"스크롤해도 따라오는 것",
       b:`<p>화면은 긴 페이지를 비추는 작은 창이에요. 배지가 같이 밀릴지는 position에 달렸어요.</p>`,
       c:S=>{ const y=sc(S), off=y+40<0; return ctl(picks("배지의 position","ty",PH,S.ty)+GAP+range("스크롤","sc",S.sc,0,500,10,S.sc+"px","맨 위","맨 아래"))+`<p>${S.ty===0?`페이지와 함께 올라가요. 100 − ${S.sc} = <b>${y}px</b>${off?", 화면 밖이에요.":"."}`:S.ty===1?`20px에서 멈춰요. max(100 − ${S.sc}, 20) = <b>${y}px</b>.`:`화면에 붙어서 늘 <b>20px</b>예요.`}</p>`; },
       r:`따라오는 상단 메뉴는 보통 fixed나 sticky예요.`,
       scene:S=>{ const vy=-VH*K/2, y=S.ty===0?100-S.sc:S.ty===1?Math.max(100-S.sc,20):20, B_=[B("vp",-130,vy,260,VH*K,4,{tone:"ghost"})]; for(let i=0;i<8;i++){ const t=i*100-S.sc, vis=t+100>0&&t<VH; if(t+100<-100||t>VH+100) continue; B_.push(B("bd"+i,-110,vy+t*K,220,92*K,10,{tone:vis?(i%2?"":"acc"):"ghost",top:String(i+1),ts:14})); } const vis=y+40>0&&y<VH; B_.push(B("badge",50,vy+y*K,70,40*K,26,{z:S.ty===2?20:12,tone:vis?"bad":"ghost",face:"배지",fs:13})); return {B:B_,L:[{id:"by",x:130,y:vy+y*K,z:26,dy:-18,text:vis?`${y}px`:"화면 밖",tone:"sun"},{id:"vl",x:130,y:vy+VH*K,z:0,dy:20,text:"화면(300px)",tone:"mute"}],V:[[-170,vy-110*K,0],[170,vy+(VH+110)*K,0]]}; }},
      {n:"높이 순서",k:"직접 해보기",h:"너비는 아래로, 높이는 위로",
       b:`<p>너비는 부모가 정해서 자식에게 <b>내려가요</b>. 높이는 자식이 정해서 부모에게 <b>올라가요</b>. 그래서 좁아지면 부모가 커져요.</p>`,
       c:S=>{ const n=nl(S); return ctl(range("부모 너비","pw",S.pw,160,360,20,S.pw+"px","좁게","넓게"))+`<p>글이 들어갈 너비는 ${S.pw} − 20 = ${S.pw-20}px, 문단은 <b>${n}줄</b>. 부모 높이는 안쪽 여백 20 + 제목 30 + 간격 6 + ${n}×${LN} = <b>${56+n*LN}px</b>예요.</p>`; },
       r:`높이는 내용이 다 정해져야 알 수 있어서, 글자나 그림이 늦게 들어오면 높이가 뒤늦게 바뀌고 아래가 밀려요.`,
       scene:S=>{ const n=nl(S), cw=S.pw-20, ch=36+n*LN, p=part("browser2Box","par",0,0,{w:cw+22,d:ch+22,h:26,mg:0,bd:1,pd:10}); return {B:[p,B("hd",p.x+11,p.y+11,cw,30,26,{tone:"acc",top:"제목",ts:15}),B("pa",p.x+11,p.y+47,cw,n*LN,26,{tone:"sun",face:`문단 ${n}줄`,fs:15})],L:[{id:"wd",x:p.x+p.w/2,y:p.y,z:26,dy:-30,text:`너비 ${S.pw}px ↓`,tone:"sun"},{id:"hg",x:p.x+p.w,y:p.y+p.d/2,z:26,dy:-10,text:`↑ 높이 ${56+n*LN}px`,tone:"sun"}],V:[[-190,-170,0],[190,170,0]]}; }}
    ]};
})();

/* ───────── 3. 한 줄로 나눠 담기(flex) ───────── */
const FLEXLAY=(()=>{
  const B=(id,x,y,w,d,h,o={})=>ART.browser2Box.fit({id,x,y,z:0,w,d,h,...o});
  const TN=["acc","sun",""], GR=[[0,0,0],[1,1,1],[1,2,1],[0,1,0]], BASIS=[[200,200,200],[100,200,300]], JU=["start","center","end","space-between","space-around"], AL=["start","center","end","stretch"];
  const IT=[[60,50],[90,70],[70,40]], AW=[70,90,60], AD=[40,70,50];
  const grow=S=>{ const g=GR[S.g], sg=g.reduce((a,b)=>a+b,0), free=S.W2-240, u=sg?free/sg:0; return {free,sg,u,w:g.map(x=>80+x*u)}; };
  const shr=S=>{ const b=BASIS[S.sb], sum=600, def=Math.max(0,sum-S.W3); return {def,w:b.map(x=>x-def*x/sum)}; };
  const jst=S=>{ const free=400-220; let x0=0,sp=0; if(S.ju===1) x0=free/2; if(S.ju===2) x0=free; if(S.ju===3) sp=free/2; if(S.ju===4){ sp=free/3; x0=sp/2; } const xs=[]; let x=x0; AW.forEach(w=>{ xs.push(x); x+=w+sp; }); return {xs,sp,x0}; };
  const wr=S=>{ const per=S.wr?Math.max(1,Math.floor((S.W5+10)/90)):7; return {per,lines:Math.ceil(7/per),w:S.wr?80:Math.min(80,(S.W5-60)/7)}; };
  const place=S=>{ const cols=[2,3,4][S.gc], sp=[1,2][S.gs], pos=[]; let c=0,r=0; for(let i=0;i<8;i++){ const s=i===0?sp:1; if(c+s>cols){ c=0; r++; } pos.push([c,r,s]); c+=s; if(c>=cols){ c=0; r++; } } const rows=Math.max(...pos.map(p=>p[1]))+1; return {cols,rows,pos}; };
  const med=S=>S.vw<600?1:S.vw<900?2:3;
  return {id:"flex",title:"한 줄로 나눠 담기(flex)",sub:"flex는 한 줄 위에서 남는 공간을 나누고, 모자라면 줄이고, 정렬까지 해 줘요.",legend:SIM,key:"flexbox flex-grow flex-shrink justify-content align-items flex-wrap grid 미디어 쿼리",
    init:()=>({step:0,dir:0,W2:480,g:1,W3:420,sb:0,ju:0,al:0,wr:1,W5:360,gc:1,gs:0,vw:800}),
    goals:[["주 축과 교차 축",0],["남는 공간 나누기",1],["모자랄 때 줄이기",2],["정렬하기",3],["줄 바꿈",4],["격자(grid) 맛보기",5],["화면 너비에 따른 변화",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["주 축",S.dir?"위→아래":"왼쪽→오른쪽",1],["교차 축",S.dir?"왼쪽→오른쪽":"위→아래",0]];
      if(s===1){ const g=grow(S); return [["남는 공간",g.free+"px",0],["한 몫",g.sg?num1(g.u)+"px":"–",1]]; }
      if(s===2){ const r=shr(S); return [["모자란 길이",r.def+"px",1],["상자 합",num(r.w.reduce((a,b)=>a+b,0))+"px",0]]; }
      if(s===3){ const j=jst(S); return [["첫 상자 위치",num1(j.xs[0])+"px",0],["상자 사이",num1(j.sp)+"px",1]]; }
      if(s===4){ const r=wr(S); return [["줄 수",r.lines+"줄",1],["상자 너비",num1(r.w)+"px",0]]; }
      if(s===5){ const p=place(S); return [["열",p.cols+"개",0],["줄",p.rows+"줄",1]]; }
      return [["화면 너비",S.vw+"px",0],["카드 열",med(S)+"개",1]]; },
    steps:[
      {n:"두 방향",k:"직접 해보기",h:"주 축 하나를 따라 늘어놓아요",
       b:`<p>flex 상자 안의 자식은 <b>주 축</b>을 따라 한 줄로 놓여요. 주 축에 직각인 방향이 <b>교차 축</b>이에요.</p>`,
       c:S=>ctl(picks("flex-direction","dir",["row (가로)","column (세로)"],S.dir))+`<p>${S.dir?"column이면 주 축이 위에서 아래로 바뀌어요. 상자들이 세로로 쌓이고, 높이가 주 축 길이예요.":"row가 기본이에요. 상자들이 왼쪽에서 오른쪽으로 놓이고, 너비가 주 축 길이예요."}</p>`,
       r:`축은 글 쓰는 방향에도 영향을 받아요. 오른쪽에서 왼쪽으로 쓰는 말에서는 row의 시작이 오른쪽이에요.`,
       scene:S=>{ const B_=[part("pad","c",0,0,{w:360,d:200,h:6})]; let c=S.dir?-90:-170; IT.forEach(([w,d],i)=>{ B_.push(B("i"+i,S.dir?-170:c,S.dir?c:-90,w,d,22,{z:6,tone:TN[i],top:"ABC"[i],ts:18})); c+=(S.dir?d:w)+10; });
         const main=S.dir?[[-195,-100,2],[-195,100,2]]:[[-180,-110,2],[180,-110,2]], cross=S.dir?[[-180,-110,2],[180,-110,2]]:[[-195,-100,2],[-195,100,2]], m=S.dir?[-195,0]:[0,-110], x=S.dir?[0,-110]:[-195,0];
         return {B:B_,W:[{p:main,tone:"sun",arrow:1},{p:cross,tone:"acc",arrow:1}],L:[{id:"m",x:m[0],y:m[1],z:2,dy:-20,text:"주 축",tone:"sun"},{id:"x",x:x[0],y:x[1],z:2,dy:-20,text:"교차 축"}],V:[[-210,-130,0],[200,110,0]]}; }},
      {n:"남는 공간",k:"직접 해보기",h:"남는 공간을 몫으로 나눠요",
       b:`<p>기본 크기(<b>flex-basis</b>)는 80px이에요. 남는 공간은 <b>flex-grow</b> 비율로 나눠요.</p>`,
       c:S=>{ const g=grow(S); return ctl(picks("flex-grow (왼쪽부터)","g",GR.map(a=>a.join(" · ")),S.g)+GAP+range("칸 너비","W2",S.W2,360,600,40,S.W2+"px","360px","600px"))+`<p>남는 공간 ${S.W2} − 240 = <b>${g.free}px</b>. ${g.sg?`grow 합 ${g.sg}, 한 몫 ${num1(g.u)}px. 너비는 ${g.w.map(num1).join(", ")}px예요.`:"grow가 모두 0이라 상자는 80px 그대로예요."}</p>`; },
       r:`flex: 1은 grow 1, shrink 1, basis 0이에요.`,
       scene:S=>{ const g=grow(S), B_=[part("pad","c",0,0,{w:S.W2,d:90,h:6})]; let x=-S.W2/2; g.w.forEach((w,i)=>{ B_.push(B("i"+i,x,-30,w,60,22,{z:6,tone:TN[i],face:num1(w),fs:16})); x+=w; }); if(!g.sg) B_.push(B("free",x,-30,g.free,60,4,{z:6,tone:"ghost",top:"남는 공간 "+g.free,ts:14})); return {B:B_,L:[under(B_[0],"칸 "+S.W2+"px",{tone:"mute"})],V:[[-310,-60,0],[310,60,0]]}; }},
      {n:"줄이기",k:"직접 해보기",h:"모자라면 큰 상자가 더 줄어요",
       b:`<p>상자가 칸보다 길면 <b>flex-shrink</b>로 줄어요. 큰 상자가 더 많이 줄어요.</p>`,
       c:S=>{ const r=shr(S), b=BASIS[S.sb]; return ctl(picks("기본 크기","sb",["200 · 200 · 200","100 · 200 · 300"],S.sb)+GAP+range("칸 너비","W3",S.W3,300,700,20,S.W3+"px","300px","700px"))+`<p>${r.def?`합 600에서 칸 ${S.W3}을 빼면 <b>${r.def}px</b> 모자라요. 첫 상자는 ${b[0]} − ${r.def}×${b[0]}/600 = <b>${num1(r.w[0])}px</b>예요.`:"칸이 600px 이상이면 줄지 않고 기본 크기 그대로예요."}</p>`; },
       r:`글자가 든 상자는 글자 길이보다 작아지지 않는 게 기본이에요(min-width:auto).`,
       scene:S=>{ const r=shr(S), B_=[part("pad","c",0,0,{w:S.W3,d:90,h:6})]; let x=-S.W3/2; r.w.forEach((w,i)=>{ B_.push(B("i"+i,x,-30,w,60,22,{z:6,tone:TN[i],face:num1(w),fs:16})); x+=w; }); return {B:B_,L:[under(B_[0],"칸 "+S.W3+"px",{tone:"mute"})],V:[[-350,-60,0],[350,60,0]]}; }},
      {n:"정렬",k:"직접 해보기",h:"가로 정렬과 세로 정렬",
       b:`<p><b>justify-content</b>는 주 축에서, <b>align-items</b>는 교차 축에서 상자를 어디에 둘지 정해요. 둘을 따로 골라 봐요.</p>`,
       c:S=>{ const j=jst(S); return ctl(picks("justify-content","ju",JU,S.ju)+GAP+picks("align-items","al",AL,S.al))+`<p>남는 가로 공간은 400 − 220 = 180px. ${["왼쪽부터 붙여요.","남는 공간의 절반인 90px을 앞에 둬요.","180px을 앞에 몰아요.","남는 공간을 사이 둘에 나눠 상자 사이가 <b>90px</b>이에요.","남는 공간을 셋으로 나눠 상자 양옆에 30px씩, 상자 사이는 <b>60px</b>예요."][S.ju]} ${["세로는 위에 붙어요.","세로는 가운데예요.","세로는 아래에 붙어요.","높이를 안 줬으면 칸 높이만큼 늘어나요."][S.al]}</p>`; },
       scene:S=>{ const j=jst(S), B_=[part("pad","c",0,0,{w:400,d:150,h:6})]; AW.forEach((w,i)=>{ const d=S.al===3?150:AD[i], y=S.al===0||S.al===3?0:S.al===1?(150-d)/2:150-d; B_.push(B("i"+i,-200+j.xs[i],-75+y,w,d,22,{z:6,tone:TN[i],face:"ABC"[i],fs:18})); }); return {B:B_,L:[],V:[[-210,-90,0],[210,90,0]]}; }},
      {n:"줄 바꿈",k:"직접 해보기",h:"넘치면 다음 줄로 내릴까요",
       b:`<p>상자 일곱 개(80px, 사이 10px)가 있어요. <b>flex-wrap: wrap</b>이면 넘치는 상자가 다음 줄로 내려가요. nowrap이면 모두 줄어들어요.</p>`,
       c:S=>{ const r=wr(S); return ctl(picks("flex-wrap","wr",["nowrap","wrap"],S.wr)+GAP+range("칸 너비","W5",S.W5,200,520,20,S.W5+"px","200px","520px"))+`<p>${S.wr?`한 줄에 (${S.W5}+10) ÷ 90 = ${((S.W5+10)/90).toFixed(1)}이라 <b>${r.per}개</b>예요. 모두 <b>${r.lines}줄</b>이에요.`:`한 줄에 모두 넣으려고 상자가 ${num1(r.w)}px까지 줄어요. (${S.W5} − 60) ÷ 7이에요.`}</p>`; },
       r:`줄이 여러 개일 때 줄 사이 정렬은 align-content로 해요. 줄 안 정렬인 align-items와는 달라요.`,
       scene:S=>{ const r=wr(S), D=r.lines*54, B_=[part("pad","c",0,0,{w:S.W5+16,d:D+16,h:6})]; for(let i=0;i<7;i++){ const c=i%r.per, ro=Math.floor(i/r.per); B_.push(B("i"+i,-S.W5/2+c*(r.w+10),-D/2+ro*54+2,r.w,44,22,{z:6,tone:TN[i%3],top:String(i+1),ts:15})); } return {B:B_,L:[{id:"ln",x:S.W5/2+8,y:-D/2,z:6,dy:-22,text:`${r.lines}줄`,tone:"sun"}],V:[[-290,-110,0],[290,110,0]]}; }},
      {n:"격자",k:"직접 해보기",h:"가로세로를 함께 맞추는 grid",
       b:`<p>flex는 한 줄(한 방향)을 맞춰요. <b>grid</b>는 가로와 세로 칸을 한꺼번에 정해요. 표처럼 칸이 위아래로 맞아요.</p>`,
       c:S=>{ const p=place(S); return ctl(picks("열 수","gc",["2열","3열","4열"],S.gc)+GAP+picks("첫 상자","gs",["한 칸","두 칸 차지"],S.gs))+`<p>상자 8개가 <b>${p.cols}열 × ${p.rows}줄</b> 칸에 들어가요. ${S.gs?"첫 상자가 두 칸을 차지해서 나머지가 한 칸씩 밀려요.":"차례로 칸을 채우고, 열이 위아래로 정확히 맞아요."}</p>`; },
       r:`이 앱에서는 grid를 맛만 봐요. 큰 틀은 grid, 한 줄 안은 flex로 짜는 조합이 흔해요.`,
       scene:S=>{ const p=place(S), W=p.cols*80, D=p.rows*60, B_=[]; for(let r=0;r<p.rows;r++) for(let c=0;c<p.cols;c++) B_.push(B(`g${r}_${c}`,-W/2+c*80,-D/2+r*60,70,50,2,{tone:"ghost"})); p.pos.forEach(([c,r,s],i)=>B_.push(B("i"+i,-W/2+c*80,-D/2+r*60,70+(s-1)*80,50,22,{z:2,tone:TN[i%3],top:String(i+1),ts:16}))); return {B:B_,L:[{id:"gr",x:W/2+10,y:-D/2,z:2,dy:-22,text:`${p.cols}열 × ${p.rows}줄`,tone:"sun"}],V:[[-190,-170,0],[190,170,0]]}; }},
      {n:"미디어 쿼리",k:"직접 해보기",h:"화면이 좁으면 모양을 바꿔요",
       b:`<p><b>미디어 쿼리</b>는 “화면 너비가 600px보다 좁으면 이 규칙을 써라”처럼 조건을 걸어요. 열 수를 바꾸는 데 많이 써요.</p>`,
       c:S=>ctl(range("화면 너비","vw",S.vw,320,1200,20,S.vw+"px","휴대폰","큰 화면"))+`<p>600px 미만은 1열, 900px 미만은 2열, 그 이상은 3열로 정했어요. 지금은 <b>${med(S)}열</b>이고, 카드 하나는 ${Math.floor((S.vw-32-(med(S)-1)*16)/med(S))}px예요.</p>`,
       r:`@media (min-width: 600px) 처럼 써요. 휴대폰용을 먼저 짜고 넓은 화면을 덧붙이는 방식이 흔해요.`,
       scene:S=>{ const k=.32, W=S.vw*k, n=med(S), cw=(S.vw-32-(n-1)*16)/n*k, ch=60*k, rows=Math.ceil(6/n), D=rows*(60+16)*k+32*k, B_=[B("win",-W/2,-D/2,W,D,6,{tone:"ghost"})]; for(let i=0;i<6;i++){ const c=i%n, r=Math.floor(i/n); B_.push(B("i"+i,-W/2+16*k+c*(cw+16*k),-D/2+16*k+r*(60+16)*k,cw,ch,18,{z:2,tone:TN[i%3],top:String(i+1),ts:13})); } return {B:B_,L:[{id:"wd",x:-W/2-60,y:D/2,z:2,dy:0,text:`${S.vw}px · ${n}열`,tone:"sun"}],V:[[-200,-70,0],[200,70,0]]}; }}
    ]};
})();

/* ───────── 4. 칠하기 ───────── */
const PAINT=(()=>{
  const B=(id,x,y,w,d,h,o={})=>ART.browser2Box.fit({id,x,y,z:0,w,d,h,...o});
  const ODR=[[0,1,2],[2,1,0],[1,0,2]], ORN=["A → B → C","C → B → A","B → A → C"], POS=[[-128,0],[-50,-34],[28,-68]], TN=["acc","sun",""], STG=["아직 아무것도","그림자","배경","테두리","글자"];
  const topTag=b=>({id:"topTag",x:b.x+b.w/2,y:b.y+b.d/2,z:b.z+b.h,dy:-46,text:"맨 위",tone:"sun"});
  const glyph=n=>{ let k=0; for(let j=0;j<n;j++) for(let i=0;i<n;i++) if(ART.browser2Screen.g((i+.5)/n,(j+.5)/n)) k++; return k; };
  const rank=S=>{ const e=[[0,S.za],[1,2],[2,S.zc]].sort((a,b)=>a[1]-b[1]||a[0]-b[0]); return e.map(x=>x[0]); };
  const DPR=[1,2,3], EXA=[[300,200],[800,450]];
  const dec=S=>{ const w=S.iw, h=w*3/4, b=w*h*4; return {h,b,need:800*600*4}; };
  const blur=S=>{ const [w,h]=EXA[S.ar], n=(2*S.r+1)**2, base=w*h; return {base,all:base*n,n}; };
  return {id:"paint",title:"칠하기",sub:"레이아웃이 끝나면 점 하나하나에 색을 정해 칠해요.",legend:SIM,key:"paint z-index 쌓임 순서 래스터 픽셀 디바이스 픽셀 비율 디코드 그림자 blur",
    init:()=>({step:0,od:0,za:3,zc:0,st:2,n:10,dp:1,iw:2400,ar:0,r:10}),
    goals:[["칠하는 순서",0],["z-index로 순서 바꾸기",1],["한 상자를 칠하는 순서",2],["글자를 점으로 바꾸기",3],["화면 밀도와 점 수",4],["큰 그림 풀어 두기",5],["칠하기가 비싼 것",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["맨 위","ABC"[ODR[S.od][2]],1]]; if(s===1) return [["맨 위","ABC"[rank(S).at(-1)],1],["맨 아래","ABC"[rank(S)[0]],0]];
      if(s===2) return [["칠한 단계",S.st+" / 4",1],["지금",STG[S.st],0]]; if(s===3) return [["점 칸",S.n+"×"+S.n+" = "+S.n*S.n,0],["칠한 점",glyph(S.n)+"점",1]];
      if(s===4){ const d=DPR[S.dp]; return [["화면 점 수",num(360*d*800*d)+"점",1],["한 장 메모리",bytes(360*d*800*d*4),0]]; }
      if(s===5){ const d=dec(S); return [["풀어 둔 크기",bytes(d.b),1],["필요한 크기",bytes(d.need),0]]; }
      const b=blur(S); return [["번짐 배수",num(b.n)+"배",1],["읽는 점",big(b.all),0]]; },
    steps:[
      {n:"쌓는 순서",k:"직접 해보기",h:"나중에 칠한 것이 위에 올라가요",
       b:`<p>브라우저는 HTML에 나온 차례대로 요소를 칠해요. 겹치는 곳에서는 <b>나중에 칠한 것</b>이 앞 것을 덮어요.</p>`,
       c:S=>ctl(picks("칠하는 차례","od",ORN,S.od))+`<p>${ORN[S.od]} 순서로 칠했어요. 맨 위는 마지막에 칠한 <b>${"ABC"[ODR[S.od][2]]}</b>예요. 겹친 곳에서는 먼저 칠한 것이 가려져요.</p>`,
       r:`그림판에서 아래 그림 위에 새 그림을 덮는 것과 같아요. 가려진 부분의 색은 사라지지 않고 덮여 있을 뿐이에요.`,
       scene:S=>{ const o=ODR[S.od], B_=[part("pad","pg",0,0,{w:300,d:230,h:6})]; o.forEach((e,r)=>B_.push(B("e"+e,POS[e][0],POS[e][1],100,66,12,{z:6+r*14,tone:TN[e],top:"ABC"[e],ts:28}))); return {B:B_,L:[topTag(B_[3])],V:[[-170,-125,0],[170,125,60]]}; }},
      {n:"z-index",k:"직접 해보기",h:"숫자가 큰 것을 위로 올려요",
       b:`<p>HTML 차례를 거스르려면 <b>z-index</b>를 써요. 숫자가 큰 요소가 위에 와요. 같으면 나중에 나온 것이 위예요. B는 2로 고정했어요.</p>`,
       c:S=>ctl(range("A의 z-index","za",S.za,0,5,1,S.za,"0","5")+range("C의 z-index","zc",S.zc,0,5,1,S.zc,"0","5"))+`<p>순서는 아래부터 <b>${rank(S).map(i=>"ABC"[i]).join(" → ")}</b>예요. ${S.za===S.zc?"A와 C가 같은 값이면 HTML에서 나중에 나온 C가 위예요.":"숫자가 큰 쪽이 위로 올라가요."}</p>`,
       r:`z-index는 position이 있는 요소(와 flex·grid의 자식)에서 통해요. 부모가 만든 쌓임 단위 안에서만 겨뤄요.`,
       scene:S=>{ const o=rank(S), B_=[part("pad","pg",0,0,{w:300,d:230,h:6})]; o.forEach((e,r)=>B_.push(B("e"+e,POS[e][0],POS[e][1],100,66,12,{z:6+r*14,tone:TN[e],top:`${"ABC"[e]}=${[S.za,2,S.zc][e]}`,ts:22}))); return {B:B_,L:[topTag(B_[3])],V:[[-170,-125,0],[170,125,60]]}; }},
      {n:"칠하는 층",k:"직접 해보기",h:"한 상자도 차례로 칠해요",
       b:`<p>상자 하나를 칠할 때도 순서가 있어요. 그림자 → 배경 → 테두리 → 글자예요. 슬라이더로 한 단계씩 칠해 봐요.</p>`,
       c:S=>ctl(range("칠한 단계","st",S.st,0,4,1,STG[S.st],"0","4"))+`<p>${S.st?`<b>${S.st}번째</b>: ${["","바깥 그림자를 먼저 깔아요.","그 위에 배경색을 칠해요.","배경 위에 테두리를 둘러요.","마지막에 글자를 얹어요. 그래서 글자는 배경에 안 가려져요."][S.st]}`:"아직 아무것도 칠하지 않았어요. 빈 종이예요."}</p>`,
       r:`그림자는 상자 바깥쪽만 보여서 배경에 가려지지 않아요. 안쪽 그림자(inset)는 배경 위에 칠해요.`,
       scene:S=>{ const B_=[B("gh",-80,-45,160,90,2,{tone:"ghost"})]; if(S.st>=1) B_.push(B("sh",-66,-31,160,90,2,{tone:"dark"})); if(S.st>=2) B_.push(part("browser2Box","el",0,0,{w:160,d:90,h:26,mg:0,bd:S.st>=3?10:0,pd:0,text:S.st>=4?"글자":undefined,fs:22})); return {B:B_,L:[{id:"nm",x:0,y:-45,z:26,dy:-24,text:STG[S.st],tone:"sun"}],V:[[-110,-70,0],[110,80,0]]}; }},
      {n:"글자를 점으로",k:"직접 해보기",h:"글자 모양을 점 칸에 칠해요",
       b:`<p>화면은 작은 점(<b>픽셀</b>)의 격자예요. 글자 같은 선 모양은 격자 위에서 선이 지나는 칸을 칠해서 점으로 바꿔요. 이걸 <b>래스터화</b>라고 해요.</p>`,
       c:S=>ctl(range("글자 크기(점 칸)","n",S.n,6,30,2,S.n+"×"+S.n,"작게","크게"))+`<p>${S.n}×${S.n} = ${S.n*S.n}칸 중 <b>${glyph(S.n)}칸</b>이 칠해져요. ${S.n<12?"칸이 적으니 비스듬한 선이 계단처럼 보여요.":"칸이 많을수록 선이 매끈해져요."}</p>`,
       r:`실제로는 가장자리 점을 연한 회색으로 칠해서 매끈해 보이게 해요(안티앨리어싱). 여기서는 칠함과 안 칠함만 보여 줬어요.`,
       scene:S=>{ const s=part("browser2Screen","scr",0,0,{n:S.n,w:170,d:16,h:170}); return {B:[s],L:[above(s,`${glyph(S.n)}점 칠함`,{tone:"sun"}),under(s,S.n+"×"+S.n+"칸")],V:[[-110,-60,0],[110,60,200]]}; }},
      {n:"화면 밀도",k:"직접 해보기",h:"같은 글자, 점은 몇 배?",
       b:`<p>같은 화면이라도 고화질 화면은 점을 더 촘촘히 박아요. CSS 360×800 화면이 <b>2x</b>면 가로세로 점이 두 배, 점 수는 네 배예요.</p>`,
       c:S=>{ const d=DPR[S.dp], px=360*d*800*d; return ctl(picks("화면 배율","dp",["1x","2x","3x"],S.dp))+`<p>(360×${d}) × (800×${d}) = <b>${num(px)}점</b>. 점 하나를 4바이트로 치면 한 장에 <b>${bytes(px*4)}</b>예요. 글자 하나는 가로 ${6*d}점으로 그려요.</p>`; },
       r:`이 배율을 devicePixelRatio라고 해요. 그림 파일도 2x 화면에는 두 배 큰 것을 써야 흐려 보이지 않아요.`,
       scene:S=>{ const B_=[0,1,2].map(i=>part("browser2Screen","sc"+i,(i-1)*190,0,{n:[6,12,18][i],w:130,d:14,h:130,m:i===S.dp?"acc":"off"})); return {B:B_,L:B_.map((b,i)=>under(b,`${i+1}x`,{tone:i===S.dp?"sun":"mute"})),V:[[-290,-60,0],[290,60,150]]}; }},
      {n:"풀어 두기",k:"직접 해보기",h:"작은 파일이 메모리에선 커져요",
       b:`<p>사진 파일은 압축돼 있어요. 화면에 칠하려면 점마다 색을 가진 모양으로 <b>디코드</b>(풀기)해야 해서, 파일은 작아도 메모리는 커요.</p>`,
       c:S=>{ const d=dec(S), k=d.b/d.need; return ctl(range("사진 가로","iw",S.iw,800,4000,400,S.iw+"점","800","4000"))+`<p>${S.iw}×${d.h} × 4바이트 = <b>${bytes(d.b)}</b>. 화면에는 800×600(${bytes(d.need)})이면 충분한데 ${k>1.05?`<b>${num1(k)}배</b>를 쥐고 있어요.`:"딱 맞아요."}</p>`; },
       r:`브라우저는 화면에 보이는 그림만 풀어 두고 안 보이면 버리기도 해요. 그래도 큰 사진을 그대로 쓰면 메모리를 많이 먹어요.`,
       scene:S=>{ const d=dec(S), big4=d.b>d.need*4, f=part("doc","file",-230,0,{w:50,d:20,h:64}), a=part("bar","dec",-30,0,{w:60,d:60,h:Math.max(4,d.b/1e6*3),m:big4?"bad":"violet",grow:1}), n=part("bar","need",130,0,{w:60,d:60,h:Math.max(4,d.need/1e6*3),m:"acc",grow:1}); return {B:[f,a,n],L:[under(f,"사진 파일"),above(a,bytes(d.b),{tone:big4?"bad":"sun"}),above(n,"필요 "+bytes(d.need)),under(a,"풀어 둠"),under(n,"화면용")],W:[{...link(f,a),flow:go2(1.6,"sun",2)}],V:[[-250,-60,0],[160,60,150]]}; }},
      {n:"비싼 것",k:"직접 해보기",h:"번지는 효과는 일이 많아요",
       b:`<p>그림자 번짐과 흐림 필터는 점 하나를 정하려고 <b>주변 점</b>까지 읽어요. 번지는 반지름이 커질수록 읽을 점이 빠르게 늘어요.</p>`,
       c:S=>{ const b=blur(S); return ctl(picks("칠할 영역","ar",["카드 300×200","넓은 영역 800×450"],S.ar)+GAP+range("번짐 반지름","r",S.r,0,40,2,S.r+"px","0","40px"))+`<p>한 점에 이웃 (2×${S.r}+1)² = <b>${num(b.n)}점</b>을 읽는다고 치면, 단색 ${big(b.base)}점이 번지면 <b>${big(b.all)}점</b>이에요.</p>`; },
       r:`실제 엔진은 가로, 세로로 나눠 계산하는 등 훨씬 빠르게 해요. 그래도 번짐이 크고 영역이 넓을수록 비싼 건 같아요.`,
       scene:S=>{ const b=blur(S), ra=b.all/b.base, h1=14, h2=14+30*Math.log10(ra), a=part("bar","pl",-80,0,{w:70,d:70,h:h1,m:"acc",grow:1}), c=part("bar","bl",80,0,{w:70,d:70,h:h2,m:ra>200?"bad":"sun",grow:1}); return {B:[a,c],L:[above(a,"단색 1배"),above(c,`번짐 ${num(ra)}배`,{tone:ra>200?"bad":"sun"}),under(a,"그냥 칠하기"),under(c,"번지게 칠하기")],V:[[-130,-60,0],[130,60,150]]}; }}
    ]};
})();

/* ───────── 5. 층으로 나눠 합치기 ───────── */
const LAYERS=(()=>{
  const B=(id,x,y,w,d,h,o={})=>({id,x,y,z:0,w,d,h,...o});
  const PROPS=[["transform",1,"움직임만 바뀌는 요소는 보통 따로 층이 돼요."],["opacity",1,"투명도만 바뀌어도 보통 따로 층이 돼요."],["will-change",1,"“곧 움직여요”라는 귀띔이라 미리 층을 만들어요."],["video",1,"영상은 프레임이 계속 바뀌어 층이 되기 쉬워요."],["배경색",0,"색만 바꾸는 건 같은 층 안에서 다시 칠해요."],["margin-left",0,"자리가 바뀌니 층이 아니라 배치를 다시 계산해요."]];
  const ITM=[["A 카드","card",[-100,-60,120,80]],["B 글","text",[40,-70,130,70]],["C 사진","img",[-90,55,110,80]],["D 버튼","btn",[60,60,90,50]]];
  const MEM=[[720,1600,"전체 화면"],[720,800,"반 화면"],[360,240,"작은 카드"]], AREA=300*200, TV=[60,230];
  const mix=S=>Math.round(S.al/100*TV[S.tv]+(1-S.al/100)*200);
  const lyr=S=>1+S.l.reduce((a,b)=>a+b,0);
  const mem=S=>{ const [w,h]=MEM[S.sz]; return w*h*4*S.cnt; };
  const fps=S=>({comp:60,js:Math.round(1000/Math.max(1000/60,S.busy))});
  return {id:"layers",title:"층으로 나눠 합치기",sub:"한 장에 다 칠하지 않고 층으로 나눠 두면, 움직일 때 합치기만 하면 돼요.",legend:SIM,key:"layer 합성 compositing GPU transform opacity will-change 스크롤 메모리",
    init:()=>({step:0,mode:1,mv:0,paint:0,pr:0,l:[0,1,0,0],sep:50,al:50,tv:0,ch:0,v:50,cnt:10,sz:0,busy:100,how:0}),
    acts:{move:S=>{ S.mv++; S.paint+=S.mode?0:2*80*80; }, clear:S=>{ S.mv=0; S.paint=0; }, t0:S=>{ S.l[0]^=1; }, t1:S=>{ S.l[1]^=1; }, t2:S=>{ S.l[2]^=1; }, t3:S=>{ S.l[3]^=1; }},
    enter:S=>{ S.mv=0; S.paint=0; }, changed:(S,k)=>{ if(k==="mode"){ S.mv=0; S.paint=0; } },
    goals:[["한 장과 층의 차이",0],["층이 되는 요소",1],["층 직접 나누기",2],["층을 합치는 계산",3],["다시 안 칠하는 변화",4],["층 메모리",5],["부드러운 스크롤",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["움직인 횟수",S.mv+"번",0],["다시 칠한 점",num(S.paint)+"점",1]]; if(s===1) return [["고른 것",PROPS[S.pr][0],0],["층",PROPS[S.pr][1]?"따로 돼요":"같은 층",1]];
      if(s===2) return [["층",lyr(S)+"개",1]]; if(s===3) return [["섞인 밝기",mix(S),1]]; if(s===4){ const p=[0,0,AREA][S.ch]; return [["다시 칠한 점",num(p)+"점",1],["합치기",S.ch<2?"위치·투명도만":"그 층 전체",0]]; }
      if(s===5) return [["층 하나",bytes(mem({...S,cnt:1})),0],["전체",bytes(mem(S)),1]]; return [["합성 스크롤",fps(S).comp+"fps",0],["자바스크립트 스크롤",fps(S).js+"fps",1]]; },
    steps:[
      {n:"한 장 vs 층",k:"직접 해보기",h:"하나를 옮길 때 무엇을 다시 칠할까요",
       b:`<p>모두 한 장에 칠하면 카드를 옮길 때 옛 자리와 새 자리를 다시 칠해야 해요. 카드를 <b>층</b>으로 떼어 두면 층을 밀기만 해요.</p>`,
       c:S=>ctl(picks("칠하는 방식","mode",["한 장에 다 칠하기","층으로 나누기"],S.mode)+GAP+act("move","카드 옮기기")+act("clear","처음부터",1))+`<p>${S.mv?`${S.mv}번 옮겼어요. 한 번에 2×6,400 = 12,800점을 ${S.mode?"<b>안 칠해도</b> 돼요.":"다시 칠해요."} 지금까지 <b>${num(S.paint)}점</b>이에요.`:"카드를 옮겨 보세요. 차이가 점 수로 나타나요."}</p>`,
       r:`한 장 방식도 바뀐 부분만 다시 칠해요. 겹친 요소가 많으면 칠할 곳이 늘어요.`,
       scene:S=>{ const x=-90+(S.mv%5)*45, B_=[part("pad","pg",0,0,{w:320,d:200,h:6}),B("b",70,-50,100,60,16,{z:6,tone:"sun",face:"배경 글",fs:14}),B("c",-130,50,130,50,16,{z:6,tone:"",face:"본문",fs:14})]; B_.push(S.mode?part("browser2Layer","card",x,-50,{w:80,d:80,h:6,z:36,kind:"card"}):B("card",x-40,-90,80,80,10,{z:6,tone:"acc",top:"카드",ts:16})); return {B:B_,L:[above(B_[3],S.mode?"따로 층":"같은 장",{tone:"sun"})],V:[[-190,-110,0],[190,110,40]]}; }},
      {n:"층이 되는 것",k:"직접 해보기",h:"어떤 요소가 따로 층이 될까요",
       b:`<p>브라우저는 자주 움직일 요소를 보통 따로 층으로 떼어 놔요. 하나씩 골라 봐요.</p>`,
       c:S=>ctl(picks("무엇을 바꾸나요?","pr",PROPS.map(p=>p[0]),S.pr))+`<p><b>${PROPS[S.pr][1]?"따로 층이 돼요":"층이 되지 않아요"}.</b> ${PROPS[S.pr][2]}</p>`,
       r:`상황마다 달라서 “보통”이에요. 개발자 도구 Layers 패널에서 볼 수 있어요.`,
       scene:S=>{ const y=PROPS[S.pr][1], el=B("el",-55,-35,110,70,18,{z:6,tone:"sun",face:"요소",fs:18}), B_=[part("pad","pg",0,0,{w:300,d:190,h:6}),el]; if(y) B_.push(part("browser2Layer","ly",0,0,{w:130,d:90,h:6,z:60,kind:"card",a:.9})); return {B:B_,L:[above(el,y?"":"같은 층에 칠해요",{tone:"mute"}),...(y?[{id:"yes",x:0,y:-50,z:66,dy:-26,text:"따로 층!",tone:"sun"}]:[])].filter(l=>l.text),W:y?[{p:[[0,0,26],[0,0,58]],tone:"sun",arrow:1}]:[],V:[[-170,-110,0],[170,110,90]]}; }},
      {n:"층 나누기",k:"직접 해보기",h:"층을 직접 떼어 내 봐요",
       b:`<p>네 요소를 눌러 층으로 떼어 내요. 떼지 않은 요소는 바닥 층에 같이 칠해져요. 층의 수는 <b>1 + 떼어 낸 수</b>예요.</p>`,
       c:S=>`<div class="ctl"><div class="lb">눌러서 따로 층으로</div><div class="picks">${ITM.map((t,i)=>`<button type="button" data-act="t${i}" aria-pressed="${!!S.l[i]}">${t[0]}</button>`).join("")}</div>${GAP}${range("층 벌리기","sep",S.sep,0,100,10,S.sep,"붙임","벌림")}</div><p>층이 <b>${lyr(S)}개</b>예요. ${S.l.some(Boolean)?"벌려 보면 떼어 낸 요소가 따로 떠 있어요.":"전부 바닥 층이라 한 장에 칠해요."}</p>`,
       r:`층은 많을수록 좋은 게 아니에요. 합칠 일이 늘고 메모리도 먹어요. 다음 단계들에서 계산해 봐요.`,
       scene:S=>{ const B_=[part("pad","pg",0,0,{w:340,d:240,h:6})]; let j=0; ITM.forEach(([n,k,[x,y,w,d]],i)=>B_.push(part("browser2Layer","it"+i,x+w/2,y+d/2,{w,d,h:S.l[i]?6:3,z:S.l[i]?6+(++j)*S.sep*.7:6,kind:k,m:S.l[i]?"white":"steel"}))); return {B:B_,L:[{id:"cn",x:170,y:-120,z:6,dy:-20,text:`층 ${lyr(S)}개`,tone:"sun"}],V:[[-180,-125,0],[180,125,6+ITM.length*70+20]]}; }},
      {n:"합치기",k:"직접 해보기",h:"그래픽 카드가 층을 겹쳐요",
       b:`<p>층을 아래부터 포개서 화면 한 장으로 만드는 일이 <b>합성</b>이에요. 이 계산을 화면의 모든 점에 한꺼번에 하는 것이 <b>그래픽 카드(GPU)</b>의 몫이에요.</p>`,
       c:S=>ctl(range("위 층 투명도","al",S.al,0,100,10,S.al+"%","투명","불투명")+picks("위 층 색","tv",["어두움 (60)","밝음 (230)"],S.tv))+`<p>한 점의 밝기: 아래 층 200, 위 층 ${TV[S.tv]}. ${TV[S.tv]}×${S.al/100} + 200×${1-S.al/100} = <b>${mix(S)}</b>이에요.</p>`,
       r:`그래픽 카드 안쪽은 이 앱에서 다루지 않아요. 같은 식을 점마다 계산하는 일에 아주 빠르다는 것만 알아 두면 돼요.`,
       scene:S=>{ const lo=part("browser2Layer","lo",-210,0,{w:120,d:90,h:6,kind:"text"}), hi=part("browser2Layer","hi",-210,0,{w:120,d:90,h:6,z:46,m:S.tv?"sun":"navy",a:Math.max(.08,S.al/100)}), g=part("chip","gpu",0,0,{text:"GPU",m:"acc",fs:20}), mo=part("monitor","mon",200,0,{text:String(mix(S)),fs:26}); return {B:[lo,hi,g,mo],L:[under(lo,"층 둘",{tone:"mute"}),under(g,"합치기"),under(mo,"화면 한 점")],W:[{...link(lo,g),flow:go2(1.5,"sun",2)},{...link(g,mo),flow:go2(1.5,"green",2)}],V:[[-250,-60,0],[250,60,120]]}; }},
      {n:"안 칠하고",k:"직접 해보기",h:"옮겨도 투명해져도 다시 안 칠해요",
       b:`<p>층 안의 점은 이미 칠해져 있어요. <b>위치</b>나 <b>투명도</b>만 바꾸면 합치기만 다시 해요. <b>색</b>은 층을 다시 칠해요.</p>`,
       c:S=>{ const p=[0,0,AREA][S.ch]; return ctl(picks("무엇을 바꿔요?","ch",["transform","opacity","background"],S.ch)+GAP+range("바꾼 정도","v",S.v,0,100,10,S.v+"%","",""))+`<p>층은 300×200 = 60,000점이에요. ${S.ch<2?`다시 칠하는 점이 <b>0점</b>이에요.`:`층 전체 <b>60,000점</b>을 다시 칠해요.`}</p>`; },
       r:`그래서 부드러운 애니메이션은 transform과 opacity로 만들어요.`,
       scene:S=>{ const x=S.ch===0?-80+S.v*1.6:0, a=S.ch===1?Math.max(.15,1-S.v*.008):1, m=S.ch===2&&S.v>=50?"sun":"white", ly=part("browser2Layer","ly",x,0,{w:130,d:90,h:6,z:30,kind:"card",a,m}); return {B:[part("pad","pg",0,0,{w:360,d:170,h:6}),ly],L:[above(ly,S.ch<2?"다시 칠함 0점":"다시 칠함 60,000점",{tone:S.ch<2?"":"bad"})],V:[[-200,-95,0],[200,95,60]]}; }},
      {n:"층 메모리",k:"직접 해보기",h:"층이 많으면 메모리가 늘어요",
       b:`<p>층은 점마다 색을 가진 그림 한 장이라 메모리를 먹어요. 고화질 화면(2x)에서 층 하나는 가로×세로×4바이트예요.</p>`,
       c:S=>{ const [w,h,nm]=MEM[S.sz]; return ctl(picks("층 하나의 크기","sz",MEM.map(m=>m[2]),S.sz)+GAP+range("층 수","cnt",S.cnt,1,40,1,S.cnt+"개","1","40"))+`<p>${nm}는 ${num(w)}×${num(h)}×4 = <b>${bytes(w*h*4)}</b>. 층 ${S.cnt}개면 <b>${bytes(mem(S))}</b>예요.</p>`; },
       r:`기기마다 쓸 수 있는 메모리가 달라요. 화면보다 큰 층이나 투명해서 겹친 층이 많으면 휴대폰에서 먼저 버거워져요.`,
       scene:S=>{ const n=Math.min(S.cnt,14), B_=seq(n,i=>part("browser2Layer","l"+i,0,0,{w:140,d:100,h:4,z:i*16,kind:i===n-1?"card":"base",m:i%2?"white":"steel"})); return {B:B_,L:[{id:"mm",x:100,y:-55,z:n*16,dy:-20,text:`${S.cnt}개 · ${bytes(mem(S))}`,tone:S.cnt>25?"bad":"sun"}],V:[[-100,-60,0],[100,60,14*16+20]]}; }},
      {n:"부드러운 스크롤",k:"직접 해보기",h:"일이 바빠도 스크롤은 부드러워요",
       b:`<p>스크롤은 층을 그냥 <b>밀면</b> 돼서 합치는 쪽이 혼자 처리해요. 반대로 자바스크립트가 위치를 고쳐 주면 바쁠 때 같이 멈춰요.</p>`,
       c:S=>{ const f=fps(S); return ctl(range("자바스크립트가 바쁜 시간","busy",S.busy,0,200,10,S.busy+"ms","0","200ms"))+`<p>한 프레임은 16.7ms예요. ${S.busy}ms 동안 바쁘면 <b>합성 스크롤은 ${f.comp}fps</b>, 자바스크립트로 위치를 바꾸면 ${S.busy<=17?"아직 괜찮아요":`<b>${f.js}fps</b>로 끊겨요`}.</p>`; },
       r:`아직 칠하지 않은 부분까지 빨리 스크롤하면 잠깐 빈 칸이 보일 수 있어요. 스크롤 이벤트를 막는 코드가 있으면 기다릴 수도 있어요.`,
       scene:S=>{ const f=fps(S), a=part("bar","bz",-170,0,{w:56,d:56,h:Math.max(4,S.busy*.8),m:S.busy>17?"bad":"violet",grow:1}), b=part("bar","cp",0,0,{w:56,d:56,h:60*1.2,m:"acc",grow:1}), c=part("bar","js",170,0,{w:56,d:56,h:Math.max(4,f.js*1.2),m:f.js<30?"bad":"sun",grow:1}); return {B:[a,b,c],L:[above(a,S.busy+"ms",{tone:S.busy>17?"bad":""}),above(b,f.comp+"fps",{tone:"ok"}),above(c,f.js+"fps",{tone:f.js<30?"bad":""}),under(a,"바쁜 시간"),under(b,"합성 스크롤"),under(c,"JS 스크롤")],V:[[-210,-40,0],[210,40,110]]}; }}
    ]};
})();

/* ───────── 6. 다시 계산하지 않게 ───────── */
const REFLOW=(()=>{
  const B=(id,x,y,w,d,h,o={})=>({id,x,y,z:0,w,d,h,...o});
  const CH=[["너비 바꾸기","배치부터"],["색 바꾸기","칠하기부터"],["transform 옮기기","합치기만"]], RUN=[[1,1,1],[0,1,1],[0,0,1]], ST=["배치","칠하기","합치기"];
  const PR=[["width",0],["margin-left",0],["font-size",0],["color",1],["box-shadow",1],["border-radius",1],["transform",2],["opacity",2]];
  const PAR=[-1,0,1,1,0,4,5,5,5,4,0,10,10], NM=["body","header","nav","logo","main","article","p1","p2","img","aside","footer","link","text"], TN2=["acc","sun",""];
  const TREE=[[1,"header"],[5,"article"],[7,"p2"],[10,"footer"],[11,"link"]];
  const OPS=["RWRWRWRW","RRRRWWWW","WWWWRRRR","WRWRRWWR"], LMS=.4, BUD=1000/60;
  const sim=s=>{ let dirty=0, n=0; const f=[]; for(const c of s){ if(c==="W"){ dirty=1; f.push(0); } else if(dirty){ n++; dirty=0; f.push(1); } else f.push(0); } if(dirty) n++; return {n,f,end:dirty}; };
  const aff=(S)=>{ const k=TREE[S.nd][0], a=new Set(); if(S.ty) return new Set([k]); for(let i=k;i>=0;i=PAR[i]) a.add(i); for(let j=k;j<13;j++) a.add(j); return a; };
  const pos=memo(()=>{ const x=[], leaves=[2,3,6,7,8,9,11,12]; leaves.forEach((l,i)=>x[l]=(i-3.5)*72); [5,1,4,10,0].forEach(p=>{ const k=PAR.map((q,i)=>q===p?i:-1).filter(i=>i>=0), xs=k.map(i=>x[i]); x[p]=(Math.min(...xs)+Math.max(...xs))/2; }); const dep=i=>PAR[i]<0?0:1+dep(PAR[i]); return NM.map((_,i)=>[x[i],dep(i)]); });
  const bud=S=>{ const t=S.js+1+S.ly+S.pa+1, k=Math.ceil(t/BUD-1e-9); return {t,fps:t<=BUD?60:Math.round(1000/(k*BUD))}; };
  const AN=[["left (배치부터)",.06],["background-color (칠하기부터)",.03],["transform (합치기만)",.002]], FB=14;
  const pipe=(lit,chg)=>{ const c=part("pack","chg",-255,0,{m:"card"}), s=ST.map((t,i)=>part("chip","s"+i,-90+i*130,0,{text:t,m:lit[i]?"acc":"off",fs:19})); return {B:[c,...s],L:[above(c,chg,{tone:"sun"}),...s.map((b,i)=>under(b,lit[i]?"다시 해요":"건너뛰어요",{tone:lit[i]?"sun":"mute"}))],W:[link(c,s[0]),link(s[0],s[1]),link(s[1],s[2])].map((w,i)=>({...w,tone:lit[i]?"road":"cut",flow:lit[i]?go2(1.4,"sun",2):null})),V:[[-290,-60,0],[290,60,90]]}; };
  return {id:"reflow",title:"다시 계산하지 않게",sub:"어떤 변화는 처음부터 다시 하고, 어떤 변화는 합치기만 해도 돼요. 16.7ms 안에 끝내는 게 목표예요.",legend:EX,key:"reflow repaint composite 강제 리플로우 레이아웃 스래싱 16.7ms 프레임 애니메이션",
    init:()=>({step:0,ch:0,pr:0,g:-1,res:PR.map(()=>-1),nd:1,ty:0,N:100,pt:0,op:0,js:4,ly:3,pa:4,an:2,cn:100}),
    changed:(S,k)=>{ if(k==="pr") S.g=-1; if(k==="g") S.res[S.pr]=S.g===PR[S.pr][1]?1:0; },
    goals:[["세 단계의 줄거리",0],["속성별로 어디까지 일어나나",1],["다시 계산하는 범위",2],["강제 리플로우",3],["읽기와 쓰기 나누기",4],["16.7ms 예산",5],["부드러운 애니메이션 고르기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["바꾼 것",CH[S.ch][0],0],["다시 하는 곳",CH[S.ch][1],1]]; if(s===1) return [["맞힌 속성",S.res.filter(x=>x===1).length+" / "+PR.length,1]];
      if(s===2){ const a=aff(S); return [["다시 하는 요소",a.size+" / 13",1]]; } if(s===3){ const n=S.pt?1:S.N; return [["다시 계산",n+"번",1],["걸린 시간",ms(n*LMS),0]]; }
      if(s===4){ const r=sim(OPS[S.op]); return [["다시 계산",r.n+"번",1]]; } if(s===5){ const b=bud(S); return [["한 프레임",num1(b.t)+"ms",1],["화면",b.fps+"fps",0]]; }
      const c=AN[S.an][1]*S.cn; return [["프레임당 일",num1(c)+"ms",1],["안전한 개수",num(Math.floor(FB/AN[S.an][1]))+"개",0]]; },
    steps:[
      {n:"세 단계",k:"직접 해보기",h:"바꾼 것에 따라 어디서부터 다시 해요",
       b:`<p>화면이 바뀌면 <b>배치</b>(자리 계산), <b>칠하기</b>, <b>합치기</b>의 세 단계 중 일부를 다시 해요. 앞 단계를 다시 하면 뒤 단계도 따라와요.</p>`,
       c:S=>ctl(picks("무엇을 바꿨나요?","ch",CH.map(c=>c[0]),S.ch))+`<p>${["너비가 바뀌면 이웃의 자리도 바뀔 수 있어서 <b>배치</b>부터 다시 해요. 칠하기와 합치기도 따라와요.","색은 자리를 안 바꿔요. 배치는 건너뛰고 <b>칠하기</b>부터 해요.","옮기기는 층만 밀면 돼요. 배치와 칠하기를 건너뛰고 <b>합치기</b>만 해요."][S.ch]}</p>`,
       r:`첫 단계를 다시 하는 일을 리플로우, 칠하기를 다시 하는 일을 리페인트라고 불러요.`,
       scene:S=>pipe(RUN[S.ch],CH[S.ch][0])},
      {n:"맞혀 보기",k:"직접 해보기",h:"어느 속성이 어디까지 일으킬까요",
       b:`<p>속성을 고르고, 어디서부터 다시 할지 맞혀 봐요.</p>`,
       c:S=>{ const ans=PR[S.pr][1], g=S.g; return ctl(picks("속성","pr",PR.map(p=>p[0]),S.pr)+GAP+picks("어디부터 다시 할까요?","g",["배치부터","칠하기부터","합치기만"],g))+`<p>${g<0?"답을 골라 보세요.":g===ans?`<b>맞아요!</b> ${["배치부터","칠하기부터","합치기만"][ans]}예요.`:"아니에요. 다시 골라 봐요."}</p>`; },
       r:`transform과 opacity는 층이 된 경우예요.`,
       scene:S=>{ const ans=PR[S.pr][1], lit=S.g<0?[0,0,0]:RUN[ans]; return pipe(lit,PR[S.pr][0]); }},
      {n:"범위",k:"직접 해보기",h:"어디까지 다시 계산할까요",
       b:`<p>크기가 바뀌면 자손, 뒤쪽 요소, 높이가 변하는 조상까지 다시 계산해요. 앞쪽 요소는 그대로예요.</p>`,
       c:S=>{ const a=aff(S); return ctl(picks("바뀐 요소","nd",TREE.map(t=>t[1]),S.nd)+GAP+picks("바꾼 것","ty",["크기","색"],S.ty))+`<p>${S.ty?"색만 바뀌면 그 요소 <b>하나</b>만 다시 칠해요.":`<b>${a.size}개</b>를 다시 계산해요. 위쪽 요소일수록 많이 퍼져요.`}</p>`; },
       r:`브라우저는 바뀐 곳에 표시해 두고 필요한 만큼만 계산해요.`,
       scene:S=>{ const a=aff(S), P=pos(), B_=NM.map((n,i)=>B("n"+i,P[i][0]-30,(P[i][1]-1.5)*100-20,60,40,16,{face:n,fs:12,tone:a.has(i)?(S.ty?"sun":"bad"):""})), W=NM.map((_,i)=>PAR[i]<0?null:{p:[[P[PAR[i]][0],(P[PAR[i]][1]-1.5)*100+20,2],[P[i][0],(P[i][1]-1.5)*100-20,2]],tone:"mute"}).filter(Boolean); return {B:B_,W,L:[{id:"cn",x:290,y:-150,z:0,dy:-20,text:`${a.size} / 13`,tone:"sun"}],V:[[-290,-170,0],[290,170,20]]}; }},
      {n:"강제",k:"직접 해보기",h:"읽고 쓰기를 섞으면 계속 다시 계산해요",
       b:`<p>스타일을 바꾼 직후 <b>offsetHeight</b> 같은 값을 읽으면 그 자리에서 배치를 다시 해요. 이게 <b>강제 리플로우</b>예요.</p>`,
       c:S=>{ const n=S.pt?1:S.N, t=n*LMS; return ctl(picks("코드 모양","pt",["쓰고 읽기 반복","읽기 → 쓰기"],S.pt)+GAP+range("요소 수","N",S.N,10,200,10,S.N+"개","",""))+`<p>${S.pt?`읽기를 모아 <b>1번</b>, ${num1(t)}ms예요.`:`<b>${S.N}번</b> 계산해서 <b>${num1(t)}ms</b>예요.${t>BUD?" 16.7ms를 넘었어요.":""}`}</p>`; },
       r:`한 번에 0.4ms는 설명용 어림값이에요.`,
       scene:S=>{ const n=S.pt?1:S.N, t=n*LMS, c=part("clock","ck",-100,0,{t:Math.min(1,t/BUD),st:t>BUD?"bad":"ok",w:120,d:120,h:130}), b=part("bar","ly",120,0,{w:60,d:60,h:Math.max(4,Math.min(150,n*1.2)),m:t>BUD?"bad":"violet",grow:1}); return {B:[c,b],L:[under(c,"한 프레임 16.7ms"),above(b,`${n}번 · ${ms(t)}`,{tone:t>BUD?"bad":"sun"}),under(b,"다시 계산")],V:[[-190,-70,0],[190,70,160]]}; },legend:"한 번에 0.4ms라고 가정하고 번수를 곱한 값이에요."},
      {n:"나눠서",k:"직접 해보기",h:"읽기를 모으고 쓰기를 모아요",
       b:`<p>R은 읽기, W는 쓰기예요. 쓰기 뒤에 읽기가 오면 그 자리에서 다시 계산해요. 순서만 바꿔도 횟수가 달라져요.</p>`,
       c:S=>{ const r=sim(OPS[S.op]); return ctl(picks("코드 순서","op",OPS,S.op))+`<p>${OPS[S.op].split("").join(" ")} → 다시 계산 <b>${r.n}번</b>. ${r.n>2?"읽기와 쓰기가 번갈아 나와서 많아요.":"읽기를 앞에 모았더니 거의 한 번이에요."}</p>`; },
       r:`쓰기를 하나씩 하면 매번 그리는 게 아니에요. 브라우저가 모았다가 프레임마다 한 번만 그려요. 읽기가 그 모음을 깨뜨려요.`,
       scene:S=>{ const s=OPS[S.op], r=sim(s), B_=s.split("").map((c,i)=>B("o"+i,-216+i*54,-22,46,44,c==="R"?18:12,{top:c,ts:20,tone:r.f[i]?"bad":c==="R"?"acc":"sun"})); if(r.end) B_.push(B("fl",-216+8*54,-22,46,44,6,{tone:"ghost",top:"끝",ts:14})); return {B:B_,L:[{id:"cn",x:0,y:-22,z:18,dy:-30,text:`다시 계산 ${r.n}번`,tone:"sun"}],V:[[-250,-60,0],[250,60,30]]}; },legend:"빨강: 읽다가 강제로 다시 계산한 곳이에요."},
      {n:"예산",k:"직접 해보기",h:"한 프레임은 16.7ms예요",
       b:`<p>화면이 1초에 60번 바뀌면 한 프레임은 <b>16.7ms</b>예요. 모든 일을 더해 이 안에 끝내야 해요.</p>`,
       c:S=>{ const b=bud(S); return ctl(range("자바스크립트","js",S.js,0,20,1,S.js+"ms","","")+range("배치","ly",S.ly,0,20,1,S.ly+"ms","","")+range("칠하기","pa",S.pa,0,20,1,S.pa+"ms","",""))+`<p>${S.js} + 1 + ${S.ly} + ${S.pa} + 1 = <b>${b.t}ms</b>. ${b.t<=BUD?`예산 안이라 60fps예요.`:`${num1(b.t-BUD)}ms 넘쳐서 <b>${b.fps}fps</b>예요.`}</p>`; },
       r:`스타일과 합치기 1ms는 고정한 어림값이에요.`,
       scene:S=>{ const k=5, X0=-100, seg=[["JS",S.js,"violet"],["스타일",1,"teal"],["배치",S.ly,"sun"],["칠하기",S.pa,"acc"],["합치기",1,"green"]], B_=[], L=[], t=bud(S).t, Y=i=>-190+i*76; seg.forEach(([n,v,m],i)=>{ if(v>0) B_.push(part("bar","sg"+i,X0+v*k/2,Y(i),{w:v*k,d:30,h:22,m})); L.push({id:"pl"+i,x:i%2?X0+150:X0-95,y:Y(i),z:0,dy:0,text:`${n} ${v}ms`,tone:"mute"}); }); B_.push(B("bud",X0,Y(5)-20,BUD*k,40,4,{tone:"ghost"}),part("bar","tot",X0+t*k/2,Y(5),{w:t*k,d:28,h:20,m:t<=BUD?"acc":"bad"})); L.push({id:"pl5",x:X0-135,y:Y(5)+55,z:0,dy:0,text:`합계 ${num1(t)}ms`,tone:t<=BUD?"sun":"bad"},{id:"bd",x:X0+BUD*k,y:Y(5)-20,z:4,dy:-26,text:"예산 16.7ms",tone:"mute"}); return {B:B_,L,V:[[X0-230,-205,0],[X0+330,205,30]]}; }},
      {n:"애니메이션",k:"직접 해보기",h:"움직임은 옮기기로 만들어요",
       b:`<p>움직이는 속성에 따라 프레임마다 드는 일이 달라요. 한 프레임에 쓸 시간은 약 14ms로 잡아 봐요.</p>`,
       c:S=>{ const [nm,c1]=AN[S.an], t=c1*S.cn; return ctl(picks("움직이는 속성","an",["left","background","transform"],S.an)+GAP+range("움직이는 요소","cn",S.cn,10,1000,10,S.cn+"개","",""))+`<p>한 개에 ${c1}ms면 ${S.cn}개는 <b>${num1(t)}ms</b>예요. ${t>FB?"끊겨요.":"예산 안이에요."} 14ms에는 약 <b>${num(Math.floor(FB/c1))}개</b>가 들어가요.</p>`; },
       r:`시간은 설명용 어림값이에요. 순서만 실제와 같아요.`,
       scene:S=>{ const [nm,c1]=AN[S.an], t=c1*S.cn, n=Math.min(24,Math.ceil(S.cn/20)), B_=seq(n,i=>B("t"+i,-250+(i%8)*38,-80+Math.floor(i/8)*40,30,30,14,{tone:TN2[i%3]})), c=part("clock","ck",190,-20,{t:Math.min(1,t/BUD),st:t>FB?"bad":"ok",w:120,d:120,h:130}); return {B:[...B_,c],L:[under(c,"한 프레임"),{id:"ms",x:190,y:-20,z:130,dy:-22,text:num1(t)+"ms",tone:t>FB?"bad":"sun"}],V:[[-270,-120,0],[260,80,150]]}; }}
    ]};
})();
