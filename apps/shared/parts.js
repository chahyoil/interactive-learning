"use strict";
/* 실물 모양 그림 부품. lesson.js 다음에 불러와요. lesson.js는 고치지 않고 그리기만 덧붙여요.
   상자에 art를 주면 네모 대신 부품을 그려요: {id,x,y,z,w,d,h, art:"server", st:"ok|busy|bad|off", m:"acc|sun|…", …부품마다 다른 값}
   선(W)에 flow를 주면 짐이 계속 흘러가요: {p:[…], flow:{n:3,dur:2.4,tone:"sun",rev:1}}
   도우미: part() 부품 상자, link() 두 부품을 잇는 선, under() 부품 아래 이름표 */

/* ───────── 재질 ───────── */
const MAT={
  navy:["#5b6c8a","#35445f","#24304a"], white:["#ffffff","#e6ecf3","#cbd5e1"], steel:["#dfe6ee","#b7c3d1","#93a3b6"],
  acc:["var(--acc-l)","var(--acc)","var(--acc-d)"], sun:["var(--sun-l)","var(--sun)","var(--sun-d)"], bad:["var(--bad-l)","var(--bad)","var(--bad-d)"],
  green:["#a8dcb6","#55a66d","#3b8152"], violet:["#cbb9ee","#8e72c9","#6c52a6"], card:["#ecd3aa","#d6b27b","#b8925b"], off:["#d5d9de","#adb4bd","#8c949f"], teal:["#a5dad6","#4a9f9b","#357c79"], pad:["var(--pad,#fff)","var(--pad-l,#dbe5ef)","var(--pad-r,#c3d1df)"]
};
const LED={ok:"#5fe08a",busy:"#ffc94d",bad:"#ff6b57",off:"#6b7280"};
const mat=(o,d="navy")=>o.st==="off"?MAT.off:MAT[o.m||d];

/* ───────── 등각 도형 (부품 안의 좌표: 0~w, 0~d, 0~h) ───────── */
const pg=(a,fill,o="")=>`<polygon points="${pts(a.map(q=>P(...q)))}" style="fill:${fill}" ${o}/>`;
const NOL='class="n"';
const cube=(x,y,z,w,d,h,m)=>{ const X=x+w, Y=y+d, T=z+h; return pg([[x,y,T],[X,y,T],[X,Y,T],[x,Y,T]],m[0])+pg([[x,Y,T],[X,Y,T],[X,Y,z],[x,Y,z]],m[1])+pg([[X,Y,T],[X,y,T],[X,y,z],[X,Y,z]],m[2]); };
const onF=(x,z,w,h,Y,fill,o=NOL)=>pg([[x,Y,z+h],[x+w,Y,z+h],[x+w,Y,z],[x,Y,z]],fill,o);
const onR=(y,z,d,h,X,fill,o=NOL)=>pg([[X,y+d,z+h],[X,y,z+h],[X,y,z],[X,y+d,z]],fill,o);
const onT=(x,y,w,d,Z,fill,o=NOL)=>pg([[x,y,Z],[x+w,y,Z],[x+w,y+d,Z],[x,y+d,Z]],fill,o);
const RX=Math.sqrt(1.5), RY=Math.SQRT1_2;
const disc=(x,y,z,r,fill,o="")=>{ const [a,b]=P(x,y,z); return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(r*RX).toFixed(1)}" ry="${(r*RY).toFixed(1)}" style="fill:${fill}" ${o}/>`; };
const cyl=(x,y,z,r,h,m,o="")=>{ const [a,b]=P(x,y,z), rx=r*RX, ry=r*RY, g=(m[3]||`linear-gradient`); return `<path d="M${(a-rx).toFixed(1)} ${(b-h).toFixed(1)}V${b.toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(a+rx).toFixed(1)} ${b.toFixed(1)}V${(b-h).toFixed(1)}Z" style="fill:${m[1]}" ${o}/><path class="n" d="M${(a+rx*.25).toFixed(1)} ${(b-h+ry*.9).toFixed(1)}V${(b+ry*.96).toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(a+rx).toFixed(1)} ${b.toFixed(1)}V${(b-h).toFixed(1)}Z" style="fill:${m[2]};opacity:.55"/>`+disc(x,y,z+h,r,m[0],o); };
const line=(a,c="var(--outline)",w=1.6,o="")=>`<polyline points="${pts(a.map(q=>P(...q)))}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round" ${o}/>`;

/* ───────── 아이콘 (24×24 선 그림) ───────── */
const ICO={
  bolt:"M13 2 5 14h6l-1 8 9-13h-6z", lock:"M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11", globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", shield:"M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  mail:"M3 6h18v12H3zM3 7l9 6 9-6", split:"M3 12h6M9 12l5-7h6M9 12h11M9 12l5 7h6", clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l4 2", search:"M10.5 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 21 21", star:"M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z",
  check:"M4 12.500 10 18 20 6", x:"M5 5l14 14M19 5 5 19", doc:"M6 3h9l4 4v14H6zM9 11h7M9 15h7", chat:"M4 5h16v11H11l-5 4v-4H4z", link:"M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1", gear:"M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.800 2.800M16.200 16.200 19 19M5 19l2.800-2.800M16.200 7.800 19 5",
  key:"M8 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 12h9M18 12v4", play:"M7 4 19 12 7 20z", heart:"M12 20C4 14 3 10 4.500 7.500 6.500 4.500 10.500 5 12 8.500 13.500 5 17.500 4.500 19.500 7.500 21 10 20 14 12 20z", bell:"M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4", photo:"M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01", save:"M12 3v12M7 10l5 5 5-5M4 20h16", loop:"M20 12a8 8 0 1 1-3-6.200M20 3v5h-5", eye:"M2 12c5-8 15-8 20 0-5 8-15 8-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6", hash:"M5 9h15M4 15h15M10 3 8 21M16 3l-2 18", crown:"M4 18h16M4 15 3 7l5 4 4-7 4 7 5-4-1 8z"
};
const PLANE={F:[C,.5,0,1],R:[C,-.5,0,1],T:[C,.5,-C,.5],S:[1,0,0,1]};
const ico=(n,pl,x,y,z,s,c="#fff",w=2.3,fill="none")=>{ const q=P(x,y,z), k=s/24; return `<path class="i" transform="matrix(${PLANE[pl].map(v=>(v*k).toFixed(4)).join(" ")} ${q[0].toFixed(1)} ${q[1].toFixed(1)}) translate(-12 -12)" d="${ICO[n]}" style="fill:${fill};stroke:${c};stroke-width:${w}"/>`; };
const word=(t,pl,x,y,z,s,c="#fff",mono)=>{ const q=P(x,y,z); return `<text class="w${mono?" mono":""}" transform="matrix(${PLANE[pl].map(v=>v.toFixed(4)).join(" ")} ${q[0].toFixed(1)} ${q[1].toFixed(1)})" font-size="${s}" style="fill:${c}">${esc(t)}</text>`; };

/* ───────── 부품 ───────── */
const ART={
  // 서버: n칸, load(0~1)만큼 불이 켜져요
  server(w,d,h,o){ const m=mat(o), st=o.st||"ok", n=o.n||Math.max(2,Math.round(h/21)), g=(h-8)/n; let s=cube(0,0,0,w,d,h,m);
    for(let i=0;i<4;i++) s+=onT(w*.2+i*w*.16,d*.2,w*.07,d*.6,h,"rgba(10,18,34,.35)");
    for(let i=0;i<n;i++){ const z=4+i*g+g*.14, t=g*.72, on=st!=="off"&&(o.load===undefined||i<Math.max(1,Math.round(o.load*n)));
      s+=onF(w*.07,z,w*.86,t,d,st==="off"?"#7d858f":"#16203a",'class="k"')+onF(w*.12,z+t*.32,w*.07,t*.36,d,on?LED[st]:"#46536c",on?`class="n led l${i%3}"`:NOL)+onF(w*.23,z+t*.32,w*.07,t*.36,d,on?"#7cc4ff":"#46536c",on?`class="n led l${(i+1)%3}"`:NOL);
      for(let k=0;k<4;k++) s+=onF(w*.45+k*w*.115,z+t*.24,w*.06,t*.52,d,st==="off"?"#959da7":"#40506f"); }
    s+=onR(d*.16,h*.12,d*.68,h*.76,w,"rgba(255,255,255,.08)"); if(o.icon) s+=ico(o.icon,"R",w,d/2,h*.55,Math.min(d,h)*.62,"#fff",2.2); if(st==="bad") s+=ico("x","S",w*.5,d*.5,h*.62,46,"#ff6b57",4.500); return s; },
  // 데이터베이스: 판을 층층이 쌓은 통
  db(w,d,h,o){ const m=mat(o,"violet"), n=o.n||3, r=Math.min(w,d)/2-2, g=h/n, x=w/2, y=d/2; let s=""; for(let i=0;i<n;i++){ s+=cyl(x,y,i*g+1,r,g-5,m); const [a,b]=P(x,y,i*g+1), k=r*RX; s+=`<circle class="n led l${i%3}" cx="${(a-k*.42).toFixed(1)}" cy="${(b-g*.36+r*RY*.9).toFixed(1)}" r="2.6" style="fill:${LED[o.st||"ok"]}"/><path class="i" d="M${(a-k*.22).toFixed(1)} ${(b-g*.36+r*RY*.97).toFixed(1)}q${(k*.22).toFixed(1)} 3 ${(k*.44).toFixed(1)} 0" style="fill:none;stroke:rgba(255,255,255,.55);stroke-width:2.200"/>`; }
    s+=disc(x,y,h-4,r*.72,"rgba(255,255,255,.22)",NOL); if(o.icon) s+=ico(o.icon,"S",x,y,h-4,r*.95,"#fff",2.400); if(o.text) s+=word(o.text,"S",x,y,h-4,o.fs||r*.62,m===MAT.sun||m===MAT.off||m===MAT.white?"#1c2940":"#fff"); if(o.st==="bad") s+=ico("x","S",x,y,h*.5,46,"#fff",4.500); return s; },
  // 노트북: ui = web(화면) | wait(기다림) | err(오류) | blank(빈 화면)
  laptop(w,d,h,o){ const T=7, sh=h-T, y=d*.12, ui=o.ui||"web"; let s=cube(0,y,0,w,d-y,T,MAT.steel);
    for(let r=0;r<4;r++) for(let c=0;c<9;c++) s+=onT(w*.09+c*w*.092,d*.3+r*d*.095,w*.07,d*.066,T,"#6a7890"); s+=onT(w*.35,d*.75,w*.3,d*.17,T,"#a9b6c5");
    s+=cube(0,y-6,T,w,6,sh,MAT.navy); const X=w*.05, W=w*.9, Z=T+sh*.08, H=sh*.84; s+=onF(X,Z,W,H,y,"#fbfdff")+onF(X,Z+H*.84,W,H*.16,y,"#cfdae7")+onF(X+W*.22,Z+H*.87,W*.62,H*.1,y,"#fff");
    for(let i=0;i<3;i++) s+=onF(X+W*(.03+i*.055),Z+H*.89,W*.035,H*.06,y,["#ef7a68","#f2bd55","#6cc287"][i]);
    if(ui==="web") s+=onF(X+W*.06,Z+H*.46,W*.4,H*.3,y,"var(--acc)")+onF(X+W*.52,Z+H*.66,W*.4,H*.08,y,"#9fb1c6")+onF(X+W*.52,Z+H*.52,W*.3,H*.07,y,"#c5d1de")+[0,1,2].map(i=>onF(X+W*(.06+i*.3),Z+H*.08,W*.26,H*.28,y,["var(--sun)","#a8dcb6","#cbb9ee"][i])).join("");
    if(ui==="wait") s+=ico("clock","F",w/2,y,Z+H*.42,H*.5,"#8a99ad",2.200); if(ui==="err") s+=ico("x","F",w/2,y,Z+H*.42,H*.46,"var(--bad)",3.400); if(ui==="lock") s+=ico("lock","F",w/2,y,Z+H*.42,H*.52,"#3b8152",2.400); if(o.text) s+=word(o.text,"F",w/2,y,Z+H*.42,o.fs||20,"#1c2940"); return s; },
  // 휴대폰: icon 또는 text를 화면에 보여요
  phone(w,d,h,o){ let s=cube(0,d*.3,0,w,d*.4,h,MAT.navy); const Y=d*.7; s+=onF(w*.08,h*.05,w*.84,h*.9,Y,o.st==="bad"?"#fbe0da":"#f7fafd")+onF(w*.36,h*.89,w*.28,h*.03,Y,"#35445f"); const list=o.list||0; if(list) for(let i=0;i<4;i++) s+=onF(w*.15,h*(.68-i*.17),w*.7,h*.13,Y,i<list?["var(--sun)","var(--acc-l)","#a8dcb6","#cbb9ee"][i%4]:"#dfe6ee");
    else if(o.icon) s+=ico(o.icon,"F",w/2,Y,h*.5,w*.62,o.c||"var(--acc)",2.500); if(o.text) s+=word(o.text,"F",w/2,Y,h*.5,o.fs||17,"#1c2940"); return s; },
  // 사람 한 명과 무리
  person(w,d,h,o){ return man(w/2,d/2,0,h,o.m||"acc"); },
  crowd(w,d,h,o){ const n=o.n||9, c=Math.ceil(Math.sqrt(n*w/d)), r=Math.ceil(n/c), hh=Math.min(34,h-8), ms=["acc","sun","violet","green"]; let s=cube(0,0,0,w,d,7,mat(o,"steel")); const L=[]; for(let i=0;i<n;i++) L.push([(i%c+.5)*w/c,(Math.floor(i/c)+.5)*d/r,i]); L.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,i])=>s+=man(x,y,7,hh,o.gray&&i>=o.gray?"off":ms[(i*7+3)%4])); return s; },
  // 네트워크 기계(로드 밸런서, 라우터): 윗면에 그림, 앞면에 꽂는 곳
  hub(w,d,h,o){ const m=mat(o,"acc"); let s=cube(0,0,0,w,d,h,m)+onT(w*.1,d*.1,w*.8,d*.8,h,"rgba(255,255,255,.2)"); const n=o.n||4; for(let i=0;i<n;i++) s+=onF(w*.1+i*w*.8/n,h*.24,w*.8/n*.72,h*.42,d,"#16203a",'class="k"')+onF(w*.13+i*w*.8/n,h*.72,w*.06,h*.12,d,LED[o.st||"ok"],`class="n led l${i%3}"`); return s+ico(o.icon||"split","T",w/2,d/2,h,Math.min(w,d)*.72,"#fff",2.400); },
  // 칩(캐시, CPU): 다리와 그림
  chip(w,d,h,o){ const m=mat(o,"sun"), z=h*.3; let s=""; const n=6; for(let i=0;i<n;i++){ s+=cube(w-8,d*.13+i*d*.8/n,0,8,d*.05,z+4,MAT.steel); } for(let i=0;i<n;i++) s+=cube(w*.13+i*w*.8/n,d-8,0,w*.05,8,z+4,MAT.steel); s+=cube(4,4,z,w-10,d-10,h-z,m)+onT(w*.16,d*.16,w*.62,d*.62,h,"rgba(255,255,255,.28)"); return s+(o.text?word(o.text,"T",w*.47,d*.47,h,o.fs||24,"#1c2940"):ico(o.icon||"bolt","T",w*.47,d*.47,h,Math.min(w,d)*.56,o.c||"#23211d",2.300,o.icon?"none":"#fff")); },
  // 짐 상자, 봉투, 서류
  pack(w,d,h,o){ const m=MAT[o.m||"card"]; return cube(0,0,0,w,d,h,m)+onT(w*.42,0,w*.16,d,h,"rgba(255,255,255,.5)")+onF(w*.42,h*.62,w*.16,h*.38,d,"rgba(255,255,255,.4)")+(o.text?word(o.text,"F",w/2,d,h*.4,o.fs||Math.min(16,h*.6),o.m==="acc"||o.m==="bad"||o.m==="violet"?"#fff":"#23211d"):""); },
  mail(w,d,h,o){ const Y=d*.7; return cube(0,d*.3,0,w,d*.4,h,MAT[o.m||"white"])+line([[0,Y,h],[w/2,Y,h*.42],[w,Y,h]],"var(--outline)",1.800); },
  doc(w,d,h,o){ const Y=d*.7; let s=cube(0,d*.4,0,w,d*.3,h,MAT[o.m||"white"]); for(let i=0;i<4;i++) s+=onF(w*.16,h*(.74-i*.18),w*(i===3?.4:.68),h*.07,Y,i?"#9fb1c6":"var(--acc)"); return s; },
  // 컨베이어 벨트(줄)
  belt(w,d,h,o){ const m=MAT.navy; let s=""; for(const x of [w*.06,w*.5,w*.9]) s+=cube(x,d*.12,0,8,d*.76,h*.6,MAT.steel); s+=cube(0,0,h*.55,w,d,h*.45,m)+onT(2,d*.12,w-4,d*.76,h,"#4a5b79"); const n=Math.floor(w/22); for(let i=0;i<n;i++) s+=line([[8+i*22,d*.12,h],[8+i*22,d*.88,h]],"rgba(10,18,34,.4)",1.600); for(let i=0;i<Math.floor(w/44);i++){ const [a,b]=P(20+i*44,d,h*.77); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(h*.12).toFixed(1)}" style="fill:#93a3b6"/>`; } return s; },
  // 지구본
  globe(w,d,h,o){ const r=h*.4, [a,b]=P(w/2,d/2,h*.56), q=t=>t.toFixed(1); return cyl(w/2,d/2,0,w*.24,6,MAT.steel)+cyl(w/2,d/2,6,4,h*.14,MAT.steel)+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#7fb8e8"/><path class="n" d="M${q(a-r*.7)} ${q(b-r*.5)}q${q(r*.4)} ${q(-r*.4)} ${q(r*.8)} ${q(-r*.1)}q${q(r*.1)} ${q(r*.4)} ${q(-r*.3)} ${q(r*.5)}q${q(-r*.1)} ${q(r*.5)} ${q(-r*.3)} ${q(r*.2)}zM${q(a+r*.3)} ${q(b-r*.1)}q${q(r*.4)} ${q(-r*.3)} ${q(r*.6)} ${q(r*.1)}q${q(-r*.1)} ${q(r*.6)} ${q(-r*.4)} ${q(r*.6)}z" style="fill:#77bd8b"/><ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r)}" ry="${q(r*.34)}" style="fill:none;stroke:rgba(255,255,255,.7);stroke-width:1.500"/><ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r*.42)}" ry="${q(r)}" style="fill:none;stroke:rgba(255,255,255,.7);stroke-width:1.500"/>`; },
  // 건물(데이터센터, 회사)
  tower(w,d,h,o){ const m=mat(o,"white"), n=Math.max(2,Math.round(h/24)); let s=cube(0,0,0,w,d,h,m); for(let i=0;i<n;i++) for(let k=0;k<3;k++){ s+=onF(w*(.1+k*.29),h*(i+.25)/n,w*.21,h*.5/n,d,(i*5+k*3)%4&&o.st!=="off"?"#ffe3a1":"#7f91a8")+onR(d*(.1+k*.29),h*(i+.25)/n,d*.21,h*.5/n,w,(i*3+k)%3&&o.st!=="off"?"#f3cf83":"#6f8198"); } return s+cube(w*.3,d*.3,h,w*.3,d*.3,9,MAT.steel)+(o.icon?ico(o.icon,"T",w*.45,d*.45,h+9,w*.26,"#35445f",2.800):""); },
  // 기지국(가까운 거점): 작은 서버와 안테나
  edge(w,d,h,o){ return cube(0,0,0,w,d,7,MAT.steel)+`<g transform="translate(${P(w*.14,d*.2,7).map(v=>v.toFixed(1)).join(" ")})">${ART.server(w*.5,d*.6,h*.5,{st:o.st,n:2,m:o.m||"acc"})}</g>`+line([[w*.83,d*.5,7],[w*.83,d*.5,h*.92]],"var(--outline)",4)+line([[w*.83,d*.5,7],[w*.83,d*.5,h*.92]],"#b7c3d1",1.800)+[8,15].map(r=>{ const [a,b]=P(w*.83,d*.5,h*.88); return `<path class="i" d="M${(a+r*.7).toFixed(1)} ${(b-r*.7).toFixed(1)}a${r} ${r} 0 0 1 0 ${(r*1.4).toFixed(1)}M${(a-r*.7).toFixed(1)} ${(b-r*.7).toFixed(1)}a${r} ${r} 0 0 0 0 ${(r*1.4).toFixed(1)}" style="fill:none;stroke:var(--acc);stroke-width:2.200"/>`; }).join(""); },
  // 토큰 통: n/max개가 들어 있어요
  bucket(w,d,h,o){ const r=w/2-2, x=w/2, y=d/2, n=o.n||0, mx=o.max||10, t=(h-10)/mx; const [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1); let s=disc(x,y,0,r,"rgba(150,185,225,.35)"); for(let i=0;i<n;i++) s+=cyl(x,y,2+i*t,r*.78,t-1.500,MAT.sun); return s+`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(150,190,235,.2)"/><ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.16)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-h*.8)}V${q(b-h*.15)}" style="stroke:rgba(255,255,255,.7);stroke-width:4"/>`; },
  // 차단기: open이면 손잡이가 내려가고 빨간불
  breaker(w,d,h,o){ const op=o.open, Y=d; let s=cube(0,0,0,w,d,h,MAT.white)+onF(w*.16,h*.2,w*.68,h*.52,Y,"#35445f",'class="k"'); s+=cube(w*.36,d,op===1?h*.24:op===2?h*.38:h*.5,w*.28,10,h*.18,op===1?MAT.bad:op===2?MAT.sun:MAT.green); const [a,b]=P(w*.5,Y,h*.86); return s+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5" style="fill:${op===1?LED.bad:op===2?LED.busy:LED.ok}"/>`; },
  // 모니터: data(0~1 배열)를 꺾은선으로, icon이면 그림
  monitor(w,d,h,o){ const Y=d*.55; let s=cube(w*.3,d*.2,0,w*.4,d*.7,5,MAT.steel)+cube(w*.44,d*.42,5,w*.12,6,h*.16,MAT.steel)+cube(0,d*.4,h*.18,w,d*.15,h*.82,MAT.navy)+onF(w*.05,h*.24,w*.9,h*.7,Y,"#101a30"); for(let i=1;i<4;i++) s+=line([[w*.07,Y,h*(.24+i*.17)],[w*.93,Y,h*(.24+i*.17)]],"rgba(255,255,255,.12)",1); if(o.data) s+=line(o.data.map((v,i)=>[w*(.08+.84*i/(o.data.length-1)),Y,h*(.27+.62*Math.max(0,Math.min(1,v)))]),o.st==="bad"?LED.bad:o.st==="busy"?LED.busy:LED.ok,2.800); if(o.icon) s+=ico(o.icon,"F",w/2,Y,h*.59,h*.44,o.c||"#7cc4ff",2.200); if(o.text) s+=word(o.text,"F",w/2,Y,h*.59,o.fs||20,"#fff"); return s; },
  // 색인 서랍장: r×c 칸, open 번째 칸이 열려요
  drawers(w,d,h,o){ const r=o.r||4, c=o.c||4, m=MAT[o.m||"card"]; let s=cube(0,0,0,w,d,h,m); for(let i=0;i<r;i++) for(let k=0;k<c;k++){ const id=i*c+k, x=w*.04+k*w*.92/c, z=h*(1-(i+1)*.94/r)-h*.0, W=w*.92/c-3, H=h*.94/r-3; s+=onF(x,z,W,H,d,"rgba(255,255,255,.3)",'class="k"')+onF(x+W*.35,z+H*.42,W*.3,H*.16,d,"#5b4524"); } if(o.open>=0){ const i=Math.floor(o.open/c), k=o.open%c, x=w*.04+k*w*.92/c, z=h*(1-(i+1)*.94/r), W=w*.92/c-3, H=h*.94/r-3; s+=cube(x,d,z,W,20,H,MAT.sun); } return s; },
  // 시계: t(0~1)만큼 바늘이 돌아요
  clock(w,d,h,o){ const r=h*.44, [a,b]=P(w/2,d/2,h*.5), t=(o.t||0)*2*Math.PI, q=v=>v.toFixed(1); return `<circle cx="${q(a+4)}" cy="${q(b+2)}" r="${q(r)}" style="fill:#24304a"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#fff"/>`+(o.t?`<path class="n" d="M${q(a)} ${q(b)}V${q(b-r*.86)}A${q(r*.86)} ${q(r*.86)} 0 ${o.t>.5?1:0} 1 ${q(a+Math.sin(Math.min(t,6.27))*r*.86)} ${q(b-Math.cos(Math.min(t,6.27))*r*.86)}Z" style="fill:${o.st==="bad"?"var(--bad-l)":"var(--sun-l)"}"/>`:"")+Array.from({length:12},(_,i)=>`<path class="i" d="M${q(a+Math.sin(i*Math.PI/6)*r*.8)} ${q(b-Math.cos(i*Math.PI/6)*r*.8)}L${q(a+Math.sin(i*Math.PI/6)*r*.92)} ${q(b-Math.cos(i*Math.PI/6)*r*.92)}" style="stroke:#35445f;stroke-width:2"/>`).join("")+`<path class="i" d="M${q(a)} ${q(b)}L${q(a+Math.sin(t)*r*.72)} ${q(b-Math.cos(t)*r*.72)}" style="stroke:var(--bad);stroke-width:3.200"/><circle cx="${q(a)}" cy="${q(b)}" r="3.500" style="fill:#24304a"/>`; },
  // 자물쇠와 방패
  safe(w,d,h,o){ return cube(0,0,0,w,d,h,mat(o,"steel"))+onF(w*.12,h*.12,w*.76,h*.76,d,"rgba(255,255,255,.35)",'class="k"')+ico(o.icon||"lock","F",w/2,d,h/2,Math.min(w,h)*.6,"#24304a",2.500); },
  // 바닥판: 한 곳에 있는 것들을 묶어요
  pad(w,d,h,o){ return cube(0,0,0,w,d,h,mat(o,"pad"))+onT(6,6,w-12,d-12,h,"none",'class="dash"')+(o.text?word(o.text,"F",w/2,d,h/2,Math.min(o.fs||15,h*.9),"#35445f"):""); },
  // 막대: 양을 보여 주는 기둥
  bar(w,d,h,o){ return cube(0,0,0,w,d,h,mat(o,"acc")); }
};
function man(x,y,z,h,c){ const m=MAT[c]||MAT.acc, r=h*.2, [a,b]=P(x,y,z), bw=r*1.15, bt=h*.6, q=v=>v.toFixed(1); return disc(x,y,z,r*1.1,"rgba(20,30,50,.18)",NOL)+`<path d="M${q(a-bw)} ${q(b)}V${q(b-bt+bw)}A${q(bw)} ${q(bw)} 0 0 1 ${q(a+bw)} ${q(b-bt+bw)}V${q(b)}A${q(bw)} ${q(bw*.5)} 0 0 1 ${q(a-bw)} ${q(b)}Z" style="fill:${m[1]}"/><circle cx="${q(a)}" cy="${q(b-bt-r*.62)}" r="${q(r*.92)}" style="fill:${c==="off"?"#e3e6ea":"#f3d2b3"}"/>`; }

/* ───────── 엔진에 덧붙이기 ───────── */
function artPass(){
  for(const o of objs.values()){
    if(o.type!=="box"||!o.d?.art) continue; const c=o.cur, w=Math.round(c.w), d=Math.round(c.d), h=Math.max(2,Math.round(c.h));
    if(!o.ar) o.ar=el("g","art",o.g);
    const {x,y,z,id,delay,tone,...rest}=o.d, sig=w+","+d+","+h+JSON.stringify(rest);
    if(o.sig!==sig){ o.sig=sig; o.ar.innerHTML=ART[o.d.art](w,d,h,o.d); }
    o.ar.setAttribute("transform",`translate(${P(c.x,c.y,c.z).map(v=>v.toFixed(2)).join(" ")})`);
  }
  if(calm.matches) return;
  for(const w of wires){ if(!w.flow) continue; const p=w.e.getAttribute("points"); if(!p||w.fp===p) continue; w.fp=p;
    const q=p.split(" ").map(s=>s.split(",").map(Number)); if(w.flow.rev) q.reverse(); const n=w.flow.n||3, dur=w.flow.dur||2.4, path="M"+q.map(s=>s.join(" ")).join("L");
    w.fg?.remove(); w.fg=el("g","pks",w.e.parentNode); w.fg.innerHTML=Array.from({length:n},(_,i)=>`<g class="pk ${w.flow.tone||"sun"}"><path class="a" d="M0-7 6-3.500 0 0-6-3.500Z"/><path class="b" d="M-6-3.500 0 0V7L-6 3.500Z"/><path class="c" d="M6-3.500 0 0V7L6 3.500Z"/><animateMotion dur="${dur}s" begin="${(-i*dur/n).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></g>`).join(""); }
}
{ const base=tick; tick=function(){ base(); artPass(); }; }

/* ───────── 레슨에서 쓰는 도우미 ───────── */
const SIZE={server:[78,66,104],db:[92,92,84],laptop:[112,84,84],phone:[46,26,88],person:[34,34,52],crowd:[150,120,44],hub:[104,92,36],chip:[92,92,30],pack:[40,36,28],mail:[46,20,32],doc:[36,16,44],belt:[320,60,34],globe:[90,90,120],tower:[92,84,130],edge:[86,70,92],bucket:[90,90,110],breaker:[70,40,96],monitor:[130,60,112],drawers:[130,64,120],clock:[70,70,84],safe:[70,60,70],pad:[200,160,10],bar:[70,60,60]};
// part("server","id",가운데 x, 가운데 y, {바꿀 값})
const part=(art,id,cx,cy,o={})=>{ const [w,d,h]=SIZE[art], b={id,art,z:0,w,d,h,...o,tone:"art"+(o.tone?" "+o.tone:"")}; return {...b,x:cx-b.w/2,y:cy-b.d/2}; };
const under=(b,text,o={})=>({id:"u_"+b.id,x:b.x+b.w/2,y:b.y+b.d/2,z:b.z,dy:(b.w+b.d)/4+20,text,tone:"mute",...o});
// 두 부품을 잇는 선. turn: "x" 가로 먼저, "y" 세로 먼저, "m" 가운데에서 꺾기. off는 옆으로 비켜 긋기.
function link(a,b,o={}){
  const g=o.gap??9, k=o.off||0, ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, sx=Math.sign(bx-ax)||1, sy=Math.sign(by-ay)||1, z=o.z??2; let p;
  if(Math.abs(ay-by)<=3) p=[[ax+sx*(a.w/2+g),ay+k,z],[bx-sx*(b.w/2+g),ay+k,z]];
  else if(Math.abs(ax-bx)<=3) p=[[ax+k,ay+sy*(a.d/2+g),z],[ax+k,by-sy*(b.d/2+g),z]];
  else if(o.turn==="x") p=[[ax+sx*(a.w/2+g),ay+k,z],[bx+k,ay+k,z],[bx+k,by-sy*(b.d/2+g),z]];
  else if(o.turn==="y") p=[[ax+k,ay+sy*(a.d/2+g),z],[ax+k,by+k,z],[bx-sx*(b.w/2+g),by+k,z]];
  else { const x1=ax+sx*(a.w/2+g), x2=bx-sx*(b.w/2+g), m=o.at??(x1+x2)/2; p=[[x1,ay+k,z],[m,ay+k,z],[m,by+k,z],[x2,by+k,z]]; }
  const {turn,off,gap,at,z:_,...rest}=o; if(o.back) p.reverse(); return {p,tone:"road",...rest};
}
