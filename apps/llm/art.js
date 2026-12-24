"use strict";
/* 글과 숫자를 다루는 그림 부품. part("tokO","id",x,y,{…}) */
// -1~1을 파랑에서 주황으로
const heat=v=>{ const a=Math.max(-1,Math.min(1,v)), m=(p,q)=>p.map((x,i)=>Math.round(x+(q[i]-x)*Math.abs(a))); return `rgb(${m([247,247,244],a<0?[58,110,196]:[226,112,52]).join(",")})`; };
const tcol=v=>Math.abs(v)>.62?"#fff":"#1c2940";
Object.assign(ART,{
  // 토큰 조각: text 글자, no 번호. w를 글자 길이에 맞춰요(tokW)
  tokO(w,d,h,o){ return cube(0,0,0,w,d,h,mat(o,"white"))+word(o.text||"","F",w/2,d,h*(o.no!==undefined?.62:.5),o.fs||h*.42,(!o.m||o.m==="white"||o.m==="sun"||o.m==="card")?"#1c2940":"#fff")+(o.no!==undefined?word(String(o.no),"F",w/2,d,h*.22,h*.24,(!o.m||o.m==="white"||o.m==="sun"||o.m==="card")?"#5b6b80":"#e8eef6",1):""); },
  // 숫자 묶음(벡터): v=[−1~1,…]. 세로 막대. num:1이면 숫자도
  vecO(w,d,h,o){ const v=o.v||[.2,-.5,.8,.1], n=v.length, g=h/n; let s=cube(0,0,0,w,d,h,MAT.navy); v.forEach((x,i)=>{ const z=h-(i+1)*g; s+=onF(w*.1,z+g*.1,w*.8,g*.8,d,heat(x),"")+(o.num?word(x.toFixed(o.dp??1),"F",w/2,d,z+g/2,Math.min(g*.6,w*.36),tcol(x),1):""); }); return s; },
  // 행렬(누운 판): v=[[…]…]. 값이 크면 높이 솟아요(up:1)
  gridO(w,d,h,o){ const v=o.v||[[1,0],[0,1]], R=v.length, K=v[0].length, a=w/K, b=d/R; let s=cube(-4,-4,0,w+8,d+8,6,MAT.navy); v.forEach((r,j)=>r.forEach((x,i)=>{ const H=6+(o.up?Math.max(0,x)*h:3), c=heat(x), hide=x===null; s+=hide?onT(i*a+2,j*b+2,a-4,b-4,6,"#46536c",""):cube(i*a+2,j*b+2,6,a-4,b-4,H-6+1,[c,`color-mix(in srgb,${c} 82%,#1c2940)`,`color-mix(in srgb,${c} 66%,#1c2940)`])+(o.num?word(x.toFixed(o.dp??1),"T",i*a+a/2,j*b+b/2,H+1,Math.min(a,b)*.34,tcol(x),1):""); })); return s; },
  // 층을 쌓은 모델: n 층 수, on 밝힐 층(1이 맨 아래), text
  layersO(w,d,h,o){ const n=o.n||6, g=h/n; let s=""; for(let i=0;i<n;i++){ const on=o.on===i+1||(o.upto&&i<o.upto); s+=cube(0,0,i*g,w,d,g*.62,on?MAT.sun:o.st==="off"?MAT.off:MAT[o.m||(i%2?"acc":"violet")]); for(let k=0;k<5;k++) s+=onF(w*(.1+k*.17),i*g+g*.18,w*.1,g*.26,d,on?"#fff":"rgba(255,255,255,.45)"); } return s+(o.text?word(o.text,"T",w/2,d/2,h-g*.38,o.fs||18,"#fff"):""); },
  // 모델 상자: 얼굴 있는 기계. mood: ok|think|bad
  botO(w,d,h,o){ const b=h*.16, H=h*.7, m=mat(o,"acc"), e=o.mood||"ok"; let s=cube(w*.12,d*.12,0,w*.76,d*.76,b,MAT.steel)+cube(0,0,b,w,d,H,m)+onF(w*.12,b+H*.22,w*.76,H*.58,d,"#16203a",'class="k"'); const y=b+H*.56; s+=e==="think"?[.3,.5,.7].map((x,i)=>onF(w*x-4,y-6,8,8,d,"#ffc94d",`class="n led l${i}"`)).join(""):[.34,.66].map(x=>e==="bad"?ico("x","F",w*x,d,y,18,"#ff6b57",4):onF(w*x-5,y-7,10,14,d,"#7ce0ff")).join("")+line([[w*.38,d,y-H*.17],[w*.5,d,y-H*(e==="bad"?.13:.23)],[w*.62,d,y-H*.17]],e==="bad"?"#ff6b57":"#7ce0ff",3); return s+cyl(w/2,d/2,b+H,2.6,h*.09,MAT.steel)+disc(w/2,d/2,h*.98,5.5,e==="bad"?"var(--bad)":"var(--sun)"); },
  // 책: 펼친 책과 책 더미(n권)
  bookO(w,d,h,o){ const g=h*.35; return cube(0,0,0,w,d,4,MAT[o.m||"acc"])+[[0,.5],[.5,1]].map(([a,b],i)=>pg([[w*(a+.03),d*.05,i?g:8],[w*(b-.03),d*.05,i?8:g],[w*(b-.03),d*.95,i?8:g],[w*(a+.03),d*.95,i?g:8]],i?"#fff":"#f4f0e4")+Array.from({length:6},(_,k)=>{ const y=d*(.17+k*.12); return line([[w*(a+.1),y,i?g*.86+4:g*.3+5],[w*(b-.1-(k%3)*.05),y,i?g*.3+5:g*.86+4]],"#93a0b0",2); }).join("")).join(""); },
  booksO(w,d,h,o){ const n=o.n||6, c=["acc","sun","green","violet","bad","teal","white"], g=h/Math.max(6,n); let s=""; for(let i=0;i<n;i++){ const a=(i*7%5)*2; s+=cube(a,(i*3%4)*2,i*g,w-10,d-8,g-1,MAT[o.st==="off"?"off":c[i%7]])+onF(a+(w-10)*.12,i*g+g*.3,(w-10)*.5,g*.3,(i*3%4)*2+d-8,"rgba(255,255,255,.7)"); } return s; },
  // 양팔 저울: t −1(왼쪽이 무거움)~1, l·r 글자
  scaleO(w,d,h,o){ const x=w/2,y=d/2,q=w*.36,t=Math.max(-1,Math.min(1,o.t||0))*h*.15,z=h*.86,D=h*.46; const pan=(k,Z,s,c)=>{ const X=x+k*q,Y=y-k*q,b=Z-D; return line([[X,Y,Z],[X-13,Y+13,b]],"#76838f",2)+line([[X,Y,Z],[X+13,Y-13,b]],"#76838f",2)+cyl(X,Y,b-5,w*.15,5,MAT.sun)+(s?cube(X-15,Y-9,b,30,18,26,MAT[c])+word(s,"F",X,Y+9,b+13,o.fs||13,"#fff"):""); }; const A=[x-q,y+q,z+t],B=[x+q,y-q,z-t]; return cyl(x,y,0,w*.17,7,MAT.navy)+cyl(x,y,7,4,z-7,MAT.steel)+line([A,B],"var(--line-art,#1d2736)",9)+line([A,B],"#c3ccd6",5)+pan(-1,z+t,o.l,"acc")+pan(1,z-t,o.r,"violet"); },
  // 돋보기
  lensO(w,d,h,o){ const [a,b]=P(w/2,d/2,h*.62), r=h*.32; return `<path class="i" d="M${(a+r*.7).toFixed(1)} ${(b+r*.7).toFixed(1)}l${(r*.95).toFixed(1)} ${(r*.95).toFixed(1)}" style="fill:none;stroke:var(--line-art,#1d2736);stroke-width:14"/><path class="i" d="M${(a+r*.7).toFixed(1)} ${(b+r*.7).toFixed(1)}l${(r*.95).toFixed(1)} ${(r*.95).toFixed(1)}" style="fill:none;stroke:var(--sun);stroke-width:9"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:rgba(210,232,250,.75);stroke-width:7"/>`+(o.text?`<text class="w" x="${a.toFixed(1)}" y="${b.toFixed(1)}" font-size="${o.fs||16}" style="fill:#1c2940">${esc(o.text)}</text>`:""); },
  // 손잡이가 여러 개 달린 조절판(파라미터): v=[0~1,…]
  knobsO(w,d,h,o){ const v=o.v||[.2,.7,.5,.9,.3,.6], K=o.k||3, R=Math.ceil(v.length/K); let s=cube(0,0,0,w,d,h,MAT.navy); v.forEach((x,i)=>{ const X=w*(i%K+.5)/K, Z=h*(R-Math.floor(i/K)-.5)/R, r=Math.min(w/K,h/R)*.34, p=Array.from({length:22},(_,k)=>[X+Math.cos(k*Math.PI/11)*r,d,Z+Math.sin(k*Math.PI/11)*r]), t=(225-270*x)*Math.PI/180; s+=pg(p,o.hot===i?"var(--sun)":"#e6ecf3")+line([[X,d,Z],[X+Math.cos(t)*r*.85,d,Z+Math.sin(t)*r*.85]],"#1c2940",3); }); return s; }
});
const tokW=t=>Math.max(38,14+[...String(t)].reduce((a,c)=>a+(/[ㄱ-힣一-龥]/.test(c)?19:11),0));
Object.assign(SIZE,{tokO:[60,18,44],vecO:[38,18,130],gridO:[130,130,50],layersO:[110,84,130],botO:[84,56,120],bookO:[110,80,40],booksO:[84,64,110],scaleO:[130,130,130],lensO:[50,30,110],knobsO:[130,20,96]});
