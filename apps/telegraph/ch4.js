"use strict";
/* ═════════ 4장 소리와 빛을 담고 밤을 밝히기 ═════════
   새 부품 셋: telegraph4Disc(원통·판 축음기), telegraph4Bulb(전구·진공관·등불), telegraph4Film(필름 띠·카메라·판·영사기) */
{
  const q=v=>v.toFixed(1), ell=(x,y,z,r,c,w=1.2)=>{ const [a,b]=P(x,y,z); return `<ellipse class="n" cx="${q(a)}" cy="${q(b)}" rx="${q(r*RX)}" ry="${q(r*RY)}" style="fill:none;stroke:${c};stroke-width:${w}"/>`; };
  // 화면에 그리는 나팔: a에서 b로 점점 커져요
  const horn=(a,b,r1,r2,m)=>{ const [ax,ay]=P(...a), [bx,by]=P(...b), L=Math.hypot(bx-ax,by-ay)||1, nx=-(by-ay)/L, ny=(bx-ax)/L, g=q(Math.atan2(by-ay,bx-ax)*180/Math.PI), tr=`transform="rotate(${g} ${q(bx)} ${q(by)})"`;
    return `<polygon points="${[[ax+nx*r1,ay+ny*r1],[bx+nx*r2,by+ny*r2],[bx-nx*r2,by-ny*r2],[ax-nx*r1,ay-ny*r1]].map(p=>q(p[0])+","+q(p[1])).join(" ")}" style="fill:${m[1]}"/><ellipse cx="${q(bx)}" cy="${q(by)}" rx="${q(r2*.42)}" ry="${q(r2)}" ${tr} style="fill:${m[0]}"/><ellipse class="n" cx="${q(bx)}" cy="${q(by)}" rx="${q(r2*.24)}" ry="${q(r2*.78)}" ${tr} style="fill:rgba(40,20,0,.35)"/>`; };
  // 원통에 감긴 홈: 보이는 쪽만 그리고, 떨림(amp)과 촘촘함(fq)을 줘요
  const spiral=(cx,cy,z0,r,hh,ph,amp,fq)=>{ let out="", run=[]; const turns=9, N=turns*30, flush=()=>{ if(run.length>1) out+=line(run,"rgba(70,45,10,.6)",1.2); run=[]; };
    for(let i=0;i<=N;i++){ const u=i/N, th=ph+u*turns*2*Math.PI; if(Math.cos(th)+Math.sin(th)>0) run.push([cx+Math.cos(th)*r,cy+Math.sin(th)*r,z0+u*hh+Math.sin(u*turns*fq)*amp*2.6]); else flush(); } flush(); return out; };
  ART.telegraph4Disc=(w,d,h,o)=>{
    const bh=h*.3, cx=w*.46, cy=d*.52, ang=o.ang||0, kind=o.kind||"disc"; let s=cube(0,0,0,w,d,bh,MAT.steel);
    if(kind==="cyl"){
      const cr=Math.min(w,d)*.17, ch=h*.66, z1=bh+4, pos=o.pos===undefined?.5:o.pos, zs=z1+ch*(.1+.8*pos);
      s+=cyl(cx,cy,bh,cr+5,4,MAT.navy)+cyl(cx,cy,z1,cr,ch,o.foil?["#eef2f7","#c3ccd8","#98a6b8"]:["#ecd2a0","#cfa968","#a9843f"])+spiral(cx,cy,z1+2,cr+.4,ch-4,ang,o.amp??.5,o.fq||14);
      s+=cube(cx-7,cy+cr+1,zs-6,14,12,12,MAT.navy);
      if(o.horn) s+=horn([cx,cy+cr+13,zs],[cx-4,cy+cr+(d-cy-cr)*.9,zs+h*.26],4,Math.min(26,h*.42),MAT.sun);
    } else {
      const r=Math.min(w,d)*.4, z1=bh+5, a=o.arm??1.3, tz=z1+(o.down?1:11), tx=cx+r*a*.707, ty=cy-r*a*.707, px=w*.94, py=d*.1;
      s+=cyl(cx,cy,bh,r,5,["#3a4560","#222b40","#141b2c"]);
      for(let k=0;k<9;k++) s+=ell(cx,cy,z1,r*(.4+k*.065),"rgba(255,255,255,.13)",1);
      s+=disc(cx,cy,z1,r*.3,MAT[o.m||"sun"][1],'class="n"')+disc(cx,cy,z1,3,"#222b40",NOL)+line([[cx+Math.cos(ang)*r*.34,cy+Math.sin(ang)*r*.34,z1+.2],[cx+Math.cos(ang)*r*.94,cy+Math.sin(ang)*r*.94,z1+.2]],"rgba(255,255,255,.6)",2.4);
      s+=cube(px-6,py-6,bh,12,12,22,MAT.navy)+line([[px,py,bh+24],[tx,ty,tz+3]],"var(--outline)",7)+line([[px,py,bh+24],[tx,ty,tz+3]],"#d7dee8",4)+cube(tx-4,ty-4,tz,8,8,5,MAT.navy);
    }
    return s; };
  SIZE.telegraph4Disc=[150,130,64];

  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)), hot=g=>{ const k=Math.max(0,Math.min(1,g)), c=k<.5?mix([88,68,56],[226,96,56],k*2):mix([226,96,56],[255,240,180],(k-.5)*2); return `rgb(${c})`; };
  const glass=["rgba(222,236,255,.42)","rgba(196,218,246,.34)","rgba(168,196,232,.3)"];
  ART.telegraph4Bulb=(w,d,h,o)=>{
    const kind=o.kind||"bulb", g=o.glow||0, x=w/2, y=d/2; let s="";
    if(kind==="oil"||kind==="gas"){
      const fl=(a,b,k)=>{ const t=Math.max(.2,k); return `<path d="M${q(a)} ${q(b)}c${q(-9*t)} ${q(-8*t)} ${q(-6*t)} ${q(-18*t)} 0 ${q(-30*t)}c${q(6*t)} ${q(12*t)} ${q(9*t)} ${q(22*t)} 0 ${q(30*t)}z" style="fill:#ffb02e"/><path class="n" d="M${q(a)} ${q(b)}c${q(-4*t)} ${q(-4*t)} ${q(-3*t)} ${q(-9*t)} 0 ${q(-15*t)}c${q(3*t)} ${q(6*t)} ${q(4*t)} ${q(11*t)} 0 ${q(15*t)}z" style="fill:#fff3b0"/>`; };
      if(kind==="oil"){ s+=cyl(x,y,0,w*.34,h*.3,MAT.sun)+cyl(x,y,h*.3,w*.12,h*.06,MAT.steel)+cyl(x,y,h*.36,w*.2,h*.34,glass,'class="n"'); const [a,b]=P(x,y,h*.4); s+=fl(a,b,g||1); }
      else { s+=cyl(x,y,0,w*.26,h*.08,MAT.steel)+cyl(x,y,h*.08,w*.06,h*.56,MAT.steel)+cyl(x,y,h*.64,w*.22,h*.3,glass,'class="n"'); const [a,b]=P(x,y,h*.66); s+=fl(a,b,g||1)+cube(w*.62,y-3,h*.3,w*.36,6,6,MAT.steel); }
      return s; }
    if(kind==="tube"){
      const [a,b]=P(x,y,h*.5), pl=[[x-6,y,h*.34],[x-6,y,h*.74]], t=[[x+6,y,h*.34],[x+6,y,h*.74]];
      s+=cyl(x,y,0,w*.3,h*.16,MAT.navy)+cyl(x,y,h*.16,w*.28,h*.62,glass,'class="n"')+disc(x,y,h*.78,w*.28,glass[0],'class="n"');
      s+=line(pl,"#9aa7b8",7)+line(t,hot(g),3.4)+line([[x-10,y,h*.58],[x+10,y,h*.58]],"#6b7a90",1.4,'stroke-dasharray="3 3"')+line([[x-12,y,h*.66],[x+12,y,h*.66]],"#6b7a90",1.4,'stroke-dasharray="3 3"');
      if(g>.05) s+=`<circle class="n" cx="${q(a+5)}" cy="${q(b)}" r="${q(h*.2)}" style="fill:rgba(255,200,90,${(g*.28).toFixed(2)})"/>`;
      return s; }
    // 전구: 유리 방울, 꼭지, 필라멘트(glow 0~1), 공기(air)가 있으면 그을음, 끊김(cut)
    const [a,b]=P(x,y,h*.66), r=h*.3, [bx,by]=P(x,y,h*.24), nb=w*.2*RX;
    if(g>.04) s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*(1.35+g*.7))}" style="fill:rgba(255,214,110,${(g*.3).toFixed(2)})"/>`;
    s+=cyl(x,y,0,w*.2,h*.24,MAT.steel)+[.06,.12,.18].map(k=>ell(x,y,h*k,w*.2,"rgba(35,33,29,.55)",1.2)).join("");
    s+=`<polygon points="${[[bx-nb,by],[bx+nb,by],[a+r*.6,b+r*.78],[a-r*.6,b+r*.78]].map(p=>q(p[0])+","+q(p[1])).join(" ")}" style="fill:${glass[1]}" class="n"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${glass[0]}"/>`;
    if(o.soot) s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r*.96)}" style="fill:rgba(40,36,32,${o.soot})"/>`;
    const zc=h*.66, f=[[x-7,y,h*.32],[x-7,y,zc-6],[x-4,y,zc+9],[x,y,zc-6],[x+4,y,zc+9],[x+7,y,zc-6],[x+7,y,h*.32]], col=o.cut?"#6b5a4a":hot(g);
    s+=line(f.slice(0,2),"#aab5c4",1.6)+line(f.slice(5),"#aab5c4",1.6)+(o.cut?line(f.slice(1,3),col,2.2)+line(f.slice(4,6),col,2.2):line(f.slice(1,6),col,g>.5?3.2:2.6));
    if(o.air&&!o.soot) for(let i=0;i<7;i++){ const [p1,p2]=P(x+(i%3-1)*9,y,h*.5+(i*17%23)); s+=`<circle class="n" cx="${q(p1)}" cy="${q(p2)}" r="1.6" style="fill:rgba(120,140,170,.7)"/>`; }
    return s; };
  SIZE.telegraph4Bulb=[64,64,110];

  // 이미지가 앞면(+y 쪽)에 있는 동그라미
  const blob=(x,Y,z,r,fill,op=1)=>{ const [a,b]=P(x,Y,z); return `<circle class="n" r="${q(Math.max(.5,r))}" transform="matrix(${C.toFixed(4)},.5,0,1,${q(a)},${q(b)})" style="fill:${fill};opacity:${op}"/>`; };
  const gray=v=>`rgb(${Math.round(255*(1-v))},${Math.round(255*(1-v))},${Math.round(255*(1-v))})`;
  ART.telegraph4Film=(w,d,h,o)=>{
    const kind=o.kind||"strip";
    if(kind==="cam"){ const hr=o.hole??6; let s=cube(0,0,0,w,d,h,MAT.navy)+cube(w*.12,d*.3,h,w*.2,d*.2,h*.14,MAT.steel)+cube(w*.7,d*.2,h,w*.18,d*.3,h*.08,MAT.sun);
      s+=blob(w/2,d,h*.5,hr+4,"#cbd5e1")+blob(w/2,d,h*.5,hr,"#05080f"); if(o.lens) s+=blob(w/2,d,h*.5,hr*.6,"#4a6fa8")+blob(w*.5-hr*.2,d,h*.5+hr*.2,hr*.18,"rgba(255,255,255,.7)"); return s; }
    if(kind==="plate"){ let s=cube(0,0,0,w,d,h,MAT.navy), bg=o.gray===undefined?"#101a30":gray(o.gray); s+=onF(w*.05,h*.06,w*.9,h*.88,d,bg);
      for(let i=0;i<(o.spk||0);i++){ const u=((i*37)%97)/97, v=((i*53+11)%89)/89; s+=blob(w*(.08+.84*u),d,h*(.1+.8*v),1.8,"#e9eef5",.9); }
      for(const [fx,fz,r,c,op] of o.dots||[]) s+=blob(w*fx,d,h*fz,r,c,op??1); return s; }
    if(kind==="proj"){ let s=cube(0,0,0,w,d,h*.55,MAT.navy)+cube(w*.02,d*.3,h*.55,w*.5,d*.4,h*.2,MAT.steel)+cyl(w*.2,d*.5,h*.75,d*.3,6,MAT.steel)+cyl(w*.2,d*.5,h*.75,d*.07,8,MAT.navy)+cyl(w*.52,d*.5,h*.75,d*.3,6,MAT.steel)+cyl(w*.52,d*.5,h*.75,d*.07,8,MAT.navy);
      for(const k of [.2,.52]) for(let i=0;i<3;i++){ const t=(o.ang||0)+i*2.094; s+=line([[w*k,d*.5,h*.75+6.2],[w*k+Math.cos(t)*d*.26,d*.5+Math.sin(t)*d*.26,h*.75+6.2]],"#6b7a90",2); }
      s+=cube(w*.82,d*.36,h*.2,w*.18,d*.28,h*.28,MAT.steel)+cube(w*.62,d*.4,h*.1,w*.2,d*.2,h*.2,MAT.navy); return s; }
    const n=o.fn||6, fw=(w-8)/n; let s=cube(0,0,0,w,d,h,MAT.navy);
    for(let i=0;i<n;i++){ const u=n>1?i/(n-1):.5, on=o.cu===i; s+=onT(4+i*fw+2,d*.22,fw-4,d*.56,h,on?"var(--sun-l)":"#f2f6fb",on?"":NOL)+disc(4+i*fw+fw*(.2+.6*u),d*(.7-.38*Math.sin(Math.PI*u)),h,Math.min(fw*.2,d*.12),on?"var(--bad)":"#35445f",NOL)+onT(4+i*fw+fw*.2,d*.06,fw*.14,d*.08,h,"#e8eef6",NOL)+onT(4+i*fw+fw*.66,d*.06,fw*.14,d*.08,h,"#e8eef6",NOL)+onT(4+i*fw+fw*.2,d*.86,fw*.14,d*.08,h,"#e8eef6",NOL)+onT(4+i*fw+fw*.66,d*.86,fw*.14,d*.08,h,"#e8eef6",NOL); }
    return s; };
  SIZE.telegraph4Film=[150,100,70];
}

const PHONOGRAPH=(()=>{
  const VOL=["속삭임","보통 목소리","큰 소리"], AMP=[.18,.5,1], PITCH=["낮은 소리","높은 소리"], RPM=[78,45,33.3], RN=["78rpm","45rpm","33⅓rpm"], PER=.55;
  const mins=S=>S.turns/RPM[S.rpm], hm=m=>m>=1?`${num1(m)}분`:`${Math.round(m*60)}초`;
  const rec=(o={})=>part("telegraph4Disc","rec",90,-50,{w:170,d:150,h:96,kind:"cyl",...o});
  const who=(x=90,y=140)=>part("person","who",x,y,{m:"sun",h:60});
  const wave=(on=1)=>({p:[[90,100,34],[90,30,34]],tone:"sun",arrow:1,flow:on?go2(1.2,"sun",3):null});
  const sample=memo(n=>seq(n,i=>(Math.sin(i/n*2*Math.PI*1.5)+1)/2));
  return {id:"phonograph",title:"소리를 새기는 축음기",sub:"떨림을 홈으로 새기고, 홈을 읽어 소리를 되살려요.",legend:EX,key:"축음기 에디슨 베를리너 원통 음반 홈 rpm 회전 수 녹음 나팔 마이크",
    init:()=>({step:0,vol:1,hi:0,kind:0,ang:0,prog:30,rpm:0,turns:250,mic:0}), enter:S=>{ S.ang=0; },
    acts:{spin:(S,dt)=>{ S.ang+=dt*2*Math.PI*RPM[0]/60; }},
    goals:[["소리가 홈이 되는 길",0],["원통에서 판으로",2],["홈을 읽어 소리 내기",3],["회전 수와 길이 셈",4],["마이크로 하는 녹음",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["바늘이 흔들리는 폭",["작아요","보통","커요"][S.vol],1],["홈의 떨림",S.hi?"촘촘해요":"느긋해요",0]]; if(s===1) return [["첫 축음기","1877년",0]]; if(s===2) return [["한 번에 찍는 수",S.kind?"여러 장":"몇 개",1]];
      if(s===3) return [["바늘 위치",S.prog?`바깥에서 ${S.prog}%`:"판 밖",0],["소리",S.prog?"나와요":"없어요",1]]; if(s===4) return [["소리 길이",hm(mins(S)),1],["홈 길이",num(S.turns*PER)+"m",0]]; if(s===5) return [["녹음 방식",S.mic?"마이크":"나팔",1]]; return [["1초에 재는 수","44,100번",0]]; },
    steps:[
      {n:"흔들림",k:"직접 해보기",h:"소리가 바늘을 흔들어요",
       b:`<p>소리는 공기가 떠는 것이에요. 나팔 끝 얇은 막이 같이 떨리고, 막에 붙은 <b>바늘</b>이 흔들려요. 도는 원통에 닿으면 그 떨림이 홈으로 남아요.</p>`,
       c:S=>ctl(picks("말하는 소리","vol",VOL,S.vol)+picks("소리의 높낮이","hi",PITCH,S.hi))+`<p>${["작은 소리는 홈이 얕아요.","보통 소리는 홈이 적당히 구불거려요.","큰 소리는 홈이 깊게 구불거려요."][S.vol]} ${S.hi?"높은 소리는 촘촘히 떨려요.":"낮은 소리는 느긋하게 떨려요."}</p>`,
       r:`에디슨의 첫 녹음은 동요 가사였다고 알려져 있어요. 아주 작은 떨림도 홈에 남아요.`,
       scene:S=>{ const c=rec({amp:AMP[S.vol],fq:S.hi?30:12,horn:1,pos:.4}), p=who(), b=part("bar","amp",290,-50,{w:60,d:50,h:16+AMP[S.vol]*110,m:"sun",grow:1}); return {B:[c,p,b],L:[above(c,"원통과 바늘",{tone:"mute"}),under(p,"말하는 사람"),above(b,"흔들리는 폭",{tone:"sun"})],W:[wave()],V:[[90,-140,150],[290,170,0]]}; }},
      {n:"에디슨",k:"개념",h:"1877년 말을 되돌려 들려준 기계",
       b:`<p>1877년 에디슨이 <b>축음기</b>를 만들었어요. 처음에는 주석 포일을 감은 원통이었고, 뒤에는 밀랍 원통이 쓰였어요.</p><p>손잡이로 돌리며 말하고, 같은 홈에 바늘을 다시 놓으면 그 말이 나와요.</p>`,
       r:`전기 없이 소리의 힘만으로 새기고 읽었어요. 소리가 작은 편이라 나팔에 귀를 가까이 댔어요.`,legend:"1877년은 에디슨의 첫 축음기가 알려진 해예요.",
       scene:S=>{ const c=rec({horn:1,foil:1,amp:.6,fq:14,pos:.5,ang:.6}), w=part("telegraph4Disc","wax",270,60,{w:100,d:100,h:72,kind:"cyl",amp:.5,pos:.2}), p=who(); return {B:[c,w,p],L:[above(c,"처음: 주석 포일 원통",{tone:"sun"}),under(p,"듣는 사람"),under(w,"나중: 밀랍 원통")],W:[{...wave(),p:[[90,30,34],[90,100,34]]}],V:[[90,-140,150],[270,150,0]]}; }},
      {n:"판으로",k:"직접 해보기",h:"판은 한 틀로 여러 장 찍어요",
       b:`<p>처음에는 같은 원통을 많이 만들기 어려웠어요. 1880년대에 베를리너가 납작한 <b>원반 판</b>을 내놓았어요.</p><p>판은 한 장의 틀로 눌러서 같은 판을 많이 찍을 수 있었어요.</p>`,
       c:S=>ctl(picks("어느 쪽일까요?","kind",["원통","원반 판"],S.kind))+`<p>${S.kind?"납작해서 틀(원판)에 눌러 찍을 수 있어요. 틀 하나로 같은 소리의 판을 <b>여러 장</b> 만들어요.":"둥근 원통에 새긴 홈은 틀로 찍기 어려웠어요. 같은 소리를 여러 개 얻기가 힘들었어요."}</p>`,
       r:`판은 납작해서 쌓아 두고 나르기도 쉬웠어요. 처음 판은 깨지기 쉬워서 조심해서 다뤘어요.`,
       scene:S=>{ if(!S.kind) return {B:[rec({horn:1,amp:.6,pos:.4,ang:.2})],L:[above(rec(),"원통은 한 개씩",{tone:"mute"})],V:[[90,-140,150],[90,50,0]]}; const t=part("safe","mold",-250,0,{icon:"gear",m:"sun",w:84,d:74,h:84}), D=[[40,-85],[200,-85],[40,85],[200,85]].map(([x,y],i)=>part("telegraph4Disc","c"+i,x,y,{w:120,d:104,h:50,arm:1.3,ang:i*.5,m:["sun","acc","violet","green"][i]})); return {B:[t,...D],L:[under(t,"틀"),above(D[1],"같은 소리의 판",{tone:"sun"})],W:D.map(d=>({...link(t,d,{at:-120}),flow:go2(1.8,"sun",1)})),V:[[40,-170,0],[200,170,0]]}; }},
      {n:"홈 읽기",k:"직접 해보기",h:"바늘이 홈을 따라가면 소리가 나요",
       b:`<p>되살릴 때는 거꾸로예요. 판이 돌면 바늘이 구불구불한 홈을 따라 흔들려요. 그 떨림이 나팔을 거쳐 <b>소리</b>가 돼요.</p>`,
       c:S=>ctl(playBtn("spin","판 돌리기",16)+range("바늘 위치","prog",S.prog,0,100,5,S.prog?`${S.prog}%`:"판 밖","판 밖","안쪽 끝"))+`<p>${!S.prog?"바늘이 판 밖에 있어서 아무 소리도 안 나요.":playing?.name==="spin"?`판이 도는 동안 바늘이 바깥에서 ${S.prog}% 안쪽에 있어요. 소리가 나와요.`:`바늘은 내려왔지만 판이 서 있어요. 돌려야 홈이 바늘을 흔들어요.`}</p>`,
       r:`안쪽 홈은 둘레가 짧아서 바늘 아래를 지나는 속도가 느려져요. 그래서 판 끝에서 소리가 흐려지기 쉬워요.`,
       scene:S=>{ const on=S.prog>0, run=playing?.name==="spin", dk=part("telegraph4Disc","rec",-90,0,{w:170,d:150,h:70,kind:"disc",ang:S.ang,arm:on?.95-.6*S.prog/100:1.3,down:on?1:0}), p=who(210,0); return {B:[dk,p],L:[above(dk,"판과 바늘",{tone:"mute"}),under(p,"듣는 사람"),...(on&&run?[above(p,"소리!",{tone:"sun"})]:[])],W:[{...link(dk,p),arrow:1,flow:on&&run?go2(1.3,"sun",3):null}],V:[[-90,-90,0],[210,90,0]]}; }},
      {n:"회전 수",k:"직접 해보기",h:"분당 회전 수와 한 면의 길이",legend:"25cm 판의 평균 홈 지름을 17.5cm로 보고 계산했어요.",
       b:`<p>판이 1분에 몇 바퀴 도는지가 <b>rpm</b>이에요. 한 면에 홈이 정해진 바퀴만큼 있으니, 소리 길이는 바퀴 수 ÷ rpm이에요.</p>`,
       c:S=>ctl(picks("회전 수","rpm",RN,S.rpm)+range("한 면의 홈","turns",S.turns,100,800,50,S.turns+"바퀴","적게","많이"))+`<p>${S.turns} ÷ ${RPM[S.rpm]===33.3?"33⅓":RPM[S.rpm]} = <b>${hm(mins(S))}</b>이에요. 홈을 펴면 ${S.turns}×0.55m = <b>약 ${num(S.turns*PER)}m</b>예요.</p><p>바늘 밑을 지나는 속도는 초당 약 ${(PER*RPM[S.rpm]/60).toFixed(2)}m예요.</p>`,
       r:`오래 듣는 판은 홈을 더 가늘게 내고 더 천천히 돌려요. 그래서 한 면에 담는 시간이 늘었어요.`,
       scene:S=>{ const dk=part("telegraph4Disc","rec",-190,0,{w:150,d:130,h:64,kind:"disc",ang:S.turns/50,arm:.7}), k=part("clock","ck",40,0,{t:Math.min(.99,mins(S)/12),w:90,d:90,h:104}), b=part("bar","len",230,0,{w:60,d:50,h:8+S.turns*.22,m:"sun",grow:1}); return {B:[dk,k,b],L:[above(dk,RN[S.rpm],{tone:"mute"}),above(k,hm(mins(S)),{tone:"sun"}),under(k,"소리 길이"),above(b,`홈 ${num(S.turns*PER)}m`,{tone:"mute"})],V:[[-190,-90,0],[230,60,0]]}; }},
      {n:"마이크",k:"직접 해보기",h:"나팔에서 마이크로 바뀌었어요",
       b:`<p>1920년대 중반부터 <b>마이크</b>로 소리를 전기로 바꾸어 녹음하는 방법이 널리 퍼졌어요. 약한 전기를 키워 바늘을 움직여요.</p>`,
       c:S=>ctl(picks("녹음 방식","mic",["나팔 녹음","마이크 녹음"],S.mic))+`<p>${S.mic?"마이크가 약한 소리를 전기로 바꾸고 증폭기가 키워요. 멀리 앉은 사람과 작은 소리도 <b>담겨요.</b>":"나팔 앞에 바짝 모여야 소리가 담겨요. 큰 악단은 자리 잡기도 어려웠어요."}</p>`,
       r:`이 방식 덕에 부드러운 노래와 많은 악기의 소리를 판에 담기 쉬워졌어요.`,
       scene:S=>{ const xs=S.mic?[-290,-200,-110]:[140,200,260], ys=S.mic?[-100,0,100]:[115,155,115], P3=xs.map((x,i)=>part("person","pp"+i,x,ys[i],{m:["sun","acc","violet"][i],h:58})); if(!S.mic){ const c0=rec({horn:1,amp:.8,pos:.4}), c={...c0,x:c0.x+110}; return {B:[...P3,c],L:[above(c,"원통",{tone:"mute"}),under(P3[1],"나팔 앞에 모여요")],V:[[200,-140,150],[260,190,0]]}; } const m=part("chip","amp",-10,0,{icon:"bolt",m:"sun",w:84,d:84}), dk=part("telegraph4Disc","dk",200,0,{w:150,d:130,h:64,kind:"disc",arm:.8,down:1,ang:.5}); return {B:[...P3,m,dk],L:[under(P3[1],"멀리 앉아도 돼요"),above(m,"증폭기",{tone:"sun"}),under(dk,"판에 새겨요")],W:[{...link(P3[1],m),flow:go2(1.4,"sun",2)},{...link(m,dk),flow:go2(1.4,"acc",2)}],V:[[-290,-170,0],[200,90,0]]}; }},
      {n:"숫자로",k:"개념",h:"지금은 소리를 숫자로 적어요",
       b:`<p>오늘의 녹음은 홈 대신 <b>숫자</b>로 적어요. 소리의 높이를 1초에 수만 번 재서 기록해요. 음악 CD는 1초에 44,100번이에요.</p><p>더 깊은 이야기는 신호 이론(signal)에서 이어져요.</p>`,
       r:`숫자로 적으면 몇 번을 복사해도 소리가 변하지 않고, 아주 먼 곳으로 보내기도 쉬워요.`,legend:"소리 모양은 설명을 위해 그린 예시예요.",
       scene:S=>{ const v=sample(12), m=part("monitor","mon",-240,0,{w:150,d:70,h:120,data:sample(24),st:"ok"}), B=chart(v,{x:-90,sp:32,w:24,d:50,unit:120,id:"smp",lag:30}); return {B:[m,...B],L:[above(m,"소리의 모양",{tone:"mute"}),above(B[11],"재서 적은 높이",{tone:"sun"})],V:[[-240,-60,0],[300,60,0]]}; }}
    ]};
})();

const PHOTOFILM=(()=>{
  const HOLE=[2,5,9,14,20], SCN=[["어두운 방",1],["흐린 날",10],["맑은 날",100]], SH=["1/500초","1/125초","1/30초","1/8초","1/2초"], SHV=[1/500,1/125,1/30,1/8,1/2], E0=1;
  const STEPS=["빛 쬐기","현상액","정착액","물로 씻어 말리기","종이에 인화"], PRINT=["사진을 찍어요","보이게 만들어요","더 변하지 않게 해요","씻고 말려요","종이에 옮겨요"];
  const dens=S=>1-Math.exp(-SCN[S.sc][1]*SHV[S.sh]*60/E0/20), cls=v=>v<.25?"덜 노출돼 희미해요":v<.8?"알맞게 찍혔어요":"너무 많이 받아 하얗게 날려요";
  const COPIES=36, glassN=S=>S.n, rollN=S=>Math.ceil(S.n/COPIES);
  const obj=(o={})=>part("telegraph4Bulb","lamp",-270,0,{glow:.9,...o}), cam=(o={})=>part("telegraph4Film","cam",-60,0,{kind:"cam",w:110,d:90,h:80,...o});
  return {id:"photo-film",title:"필름 사진",sub:"빛이 은 화합물을 바꾸고, 바뀐 자국이 그림이 돼요.",legend:EX,key:"사진 필름 카메라 바늘구멍 은판 다게르 이스트먼 노출 현상 정착 감광",
    init:()=>({step:0,hole:2,lit:0,sc:1,sh:2,fm:0,n:20,prog:0,bad:-1,pick:0}), enter:S=>{ S.lit=0; S.prog=0; S.bad=-1; },
    acts:{light:S=>{ S.lit=Math.min(5,S.lit+1); }, dark:S=>{ S.lit=0; },
      p0:S=>pick(S,0),p1:S=>pick(S,1),p2:S=>pick(S,2),p3:S=>pick(S,3),p4:S=>pick(S,4), redo:S=>{ S.prog=0; S.bad=-1; }},
    goals:[["바늘구멍 사진기",0],["빛이 남기는 자국",1],["알맞은 노출",2],["한 장에서 여러 장으로",3],["롤 필름",4],["현상과 인화 순서",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["구멍 지름",HOLE[S.hole]+"mm",0],["선명한 정도",["아주 좋아요","좋아요","보통","흐려요","많이 흐려요"][S.hole],1],["밝기",["아주 어두워요","어두워요","보통","밝아요","아주 밝아요"][S.hole],0]]; if(s===1) return [["빛을 쬔 횟수",S.lit+"번",0],["검게 변한 알갱이",S.lit*20+"개",1]];
      if(s===2) return [["필름에 쌓인 자국",pct(dens(S)),0],["결과",dens(S)<.25?"희미해요":dens(S)<.8?"알맞아요":"하얗게 날려요",1]]; if(s===3) return [["같은 모양",S.fm?"여러 장":"한 장",1]]; if(s===4) return [["유리판",glassN(S)+"장",0],["롤 필름",rollN(S)+"통",1]]; if(s===5) return [["끝낸 단계",S.prog+" / 5",1]]; return [["빛을 받는 곳","센서",1]]; },
    steps:[
      {n:"바늘구멍",k:"직접 해보기",h:"어두운 방과 작은 구멍",
       b:`<p>캄캄한 방 벽에 작은 구멍을 내면 바깥 풍경이 맞은편 벽에 거꾸로 비쳐요. 사진기의 가장 단순한 모습이에요.</p><p>구멍 크기를 바꿔 보세요.</p>`,
       c:S=>ctl(range("구멍 지름","hole",S.hole,0,4,1,HOLE[S.hole]+"mm","작게","크게"))+`<p>${S.hole<2?"구멍이 작으면 상이 <b>또렷해요</b>. 대신 들어오는 빛이 적어서 어두워요.":S.hole===2?"선명함과 밝기가 적당히 섞여요.":"구멍이 크면 빛이 많아 <b>밝아요</b>. 대신 상이 번져서 흐려요."}</p>`,
       r:`구멍이 너무 작으면 빛이 가장자리에서 휘어져 다시 흐려져요. 그래서 나중에 유리 렌즈가 쓰였어요.`,legend:"구멍 크기와 번짐은 설명을 위한 모형이에요.",
       scene:S=>{ const hl=HOLE[S.hole], c=cam({hole:hl*.9+2}), pl=part("telegraph4Film","pl",190,0,{kind:"plate",w:96,d:20,h:96,dots:[[.5,.5,4+hl*1.8,"#fff",Math.min(1,.2+hl*.19)/(1+hl*.08)]]}); return {B:[obj(),c,pl],L:[above(obj(),"밝은 물체",{tone:"mute"}),under(c,"어두운 상자"),above(pl,"거꾸로 비친 상",{tone:"sun"})],W:[{...link(obj(),c),flow:go2(1.2,"sun",3)},{...link(c,pl),flow:go2(1.2,"sun",Math.min(5,1+S.hole))}],V:[[-270,-70,0],[190,70,100]]}; }},
      {n:"빛의 자국",k:"직접 해보기",h:"은 화합물이 빛에 변해요",
       b:`<p>어떤 <b>은 화합물</b>은 빛을 받으면 검은 은 알갱이로 변해요. 판에 이 물질을 바르면 빛이 닿은 곳에 자국이 남아요.</p>`,
       c:S=>ctl(act("light","빛 쬐기")+act("dark","처음으로",1))+`<p>${!S.lit?"아직 판은 하얗고 깨끗해요.":S.lit<5?`빛을 ${S.lit}번 쬐었어요. 검은 알갱이가 <b>${S.lit*20}개</b> 생겼어요.`:"더 쬐어도 알갱이가 가득 차서 더는 늘지 않아요."}</p>`,
       r:`찍은 직후에는 자국이 눈에 거의 안 보이기도 해요. 약품으로 처리해야 또렷해져요.`,legend:"알갱이 수는 설명을 위해 만든 예시예요.",
       scene:S=>{ const pl=part("telegraph4Film","pl",50,0,{kind:"plate",w:150,d:24,h:110,gray:S.lit/6,spk:S.lit*20,m:"navy"}), l=part("telegraph4Bulb","lamp",-230,0,{glow:S.lit?.9:.1}); return {B:[l,pl],L:[above(l,"빛",{tone:"sun"}),above(pl,"은 화합물을 바른 판",{tone:"mute"}),under(pl,S.lit?`검은 알갱이 ${S.lit*20}개`:"깨끗해요",{tone:S.lit?"sun":"mute"})],W:[{...link(l,pl),flow:S.lit?go2(1.2,"sun",1+S.lit):null}],V:[[-230,-70,0],[50,70,0]]}; }},
      {n:"노출",k:"직접 해보기",h:"밝기와 시간을 곱해요",
       b:`<p>필름이 받는 빛의 양은 대략 <b>밝기 × 시간</b>이에요. 너무 적으면 희미하고, 너무 많으면 하얗게 날아가요.</p>`,
       c:S=>{ const d=dens(S); return ctl(picks("장면","sc",SCN.map(x=>x[0]),S.sc)+picks("셔터가 열려 있는 시간","sh",SH,S.sh))+`<p>필름에 쌓인 자국은 <b>${pct(d)}</b>예요. ${cls(d)}.</p>`; },
       r:`밝은 곳에서는 짧게, 어두운 곳에서는 길게 열어요. 손이 흔들리지 않게 받침대를 쓰는 까닭이에요.`,legend:"밝기와 시간은 모형이에요. 실제 필름의 반응과는 달라요.",
       scene:S=>{ const d=dens(S), l=obj({glow:Math.min(1,.25+SCN[S.sc][1]/130)}), c=cam({hole:10,lens:1}), pl=part("telegraph4Film","pl",190,0,{kind:"plate",w:96,d:20,h:96,gray:d,dots:[[.5,.5,16,"#fff",.5]]}); return {B:[l,c,pl],L:[above(l,SCN[S.sc][0],{tone:"mute"}),under(c,"열려 있는 시간 "+SH[S.sh]),above(pl,cls(d).split(" ")[0],{tone:d<.25||d>.8?"bad":"ok"})],W:[link(l,c),link(c,pl)],V:[[-270,-70,0],[190,70,100]]}; }},
      {n:"은판 사진",k:"직접 해보기",h:"1839년 다게르와 종이 음화",
       b:`<p>1839년 프랑스의 다게르가 <b>은판 사진</b>을 발표했어요. 거울 같은 은판에 한 장만 남아요.</p><p>영국의 탤벗은 종이에 찍은 음화로 여러 장을 뽑았어요.</p>`,
       c:S=>ctl(picks("어느 방식일까요?","fm",["다게르의 은판","탤벗의 종이 음화"],S.fm))+`<p>${S.fm?"밝고 어두움이 거꾸로 찍힌 <b>음화</b>를 종이에 다시 비추면, 같은 사진을 여러 장 얻어요.":"은판에는 사진이 단 한 장 남아요. 똑같이 한 장 더 갖고 싶으면 다시 찍어야 해요."}</p>`,
       r:`은판 사진은 아주 섬세했지만 복사가 안 됐어요. 여러 장 뽑는 길은 음화 방식이 열었어요.`,
       scene:S=>{ const a=part("telegraph4Film","a",-170,0,{kind:"plate",w:96,d:18,h:96,gray:S.fm?.85:.1,dots:[[.5,.5,18,S.fm?"#222":"#fff",.8]]}); if(!S.fm) return {B:[a],L:[above(a,"은판 한 장",{tone:"sun"})],V:[[-170,-60,0],[170,60,100]]}; const c=[0,1,2].map(i=>part("doc","pr"+i,60+i*100,0,{w:46,d:20,h:64})); return {B:[a,...c],L:[above(a,"음화",{tone:"mute"}),above(c[1],"같은 사진 여러 장",{tone:"sun"})],W:c.map((x,i)=>({...link(a,x,{at:-60}),flow:go2(1.8,"sun",1)})),V:[[-170,-70,0],[260,70,70]]}; }},
      {n:"롤 필름",k:"직접 해보기",h:"유리판에서 둘둘 만 필름으로",legend:"롤 하나에 36장이 든다고 보고 계산했어요.",
       b:`<p>처음 사진은 무거운 <b>유리판</b>을 한 장씩 갈아 끼워 찍었어요. 이스트먼이 감아 쓰는 <b>롤 필름</b>과 카메라를 내놓아(1880년대) 훨씬 간편해졌어요.</p>`,
       c:S=>ctl(range("찍을 장 수","n",S.n,1,100,1,S.n+"장","1장","100장"))+`<p>유리판은 <b>${glassN(S)}번</b> 갈아 끼워요. 롤 필름은 <b>${rollN(S)}통</b>이면 돼요.</p>`,
       r:`롤 필름 덕에 누구나 가볍게 사진을 찍게 됐어요. 처음 이스트먼의 카메라는 100장 넣었다고 알려져 있어요.`,
       scene:S=>{ const g=Math.min(8,glassN(S)), pl=seq(g,i=>part("pack","g"+i,-250+(i%4)*52,-60+Math.floor(i/4)*70,{w:36,d:36,h:12,m:"steel"})), r=Math.min(4,rollN(S)), st=seq(r,i=>part("telegraph4Film","rl"+i,140,-120+i*80,{kind:"strip",w:190,d:56,h:8,fn:6})); return {B:[...pl,...st],L:[under(pl[0],"유리판 "+glassN(S)+"장 (8장만 그렸어요)",{tone:"mute"}),above(st[0],"롤 필름 "+rollN(S)+"통",{tone:"sun"})],V:[[-250,-100,0],[240,120,0]]}; }},
      {n:"현상 순서",k:"직접 해보기",h:"찍은 뒤에 거치는 다섯 걸음",
       b:`<p>찍은 필름은 약품 통을 차례로 거쳐요. 빛을 먼저 쬐고, 남은 감광 물질을 없앤 뒤에 인화해요.</p>`,
       c:S=>ctl(`<div class="lb">차례대로 눌러요</div><div class="picks">${[...STEPS.map((t,i)=>["p"+i,t,i<S.prog]),["redo","처음으로",false]].map(([a,t,on])=>`<button type="button" data-act="${a}" aria-pressed="${on}">${t}</button>`).join("")}</div>`)+`<p>${S.prog>=5?"모두 끝났어요. 흑백 사진이 종이 위에 나타났어요.":S.bad>=0?`아직 아니에요. 지금은 <b>${STEPS[S.prog]}</b> 차례예요.`:S.prog?`다음 차례는 무엇일까요? (${S.prog}/5)`:"가장 먼저 할 일을 눌러요."}</p>`,
       r:`현상액은 빛 받은 곳을 검게 키우고, 정착액은 남은 은 화합물을 씻어 내서 더 변하지 않게 해요.`,
       scene:S=>{ const B=STEPS.map((t,i)=>part("pad","t"+i,-260+i*130,0,{w:96,d:96,h:10,m:i<S.prog?"sun":"pad"})), L=B.map((b,i)=>(i%2?under:above)(b,i<S.prog?PRINT[i]:STEPS[i],{tone:i<S.prog?"ok":"mute"})), f=part("pack","film",-260+Math.min(4,S.prog)*130,0,{w:40,d:30,h:14,m:S.bad>=0?"bad":"navy",z:10}); return {B:[...B,f],L,V:[[-260,-60,0],[260,60,0]]}; }},
      {n:"디지털",k:"개념",h:"오늘의 카메라는 센서로 받아요",
       b:`<p>지금의 카메라는 필름 대신 빛을 전기로 바꾸는 <b>센서</b>가 있어요. 빛이 닿은 곳마다 숫자가 되어 저장돼요.</p><p>자세한 이야기는 사진 앱(photo)에서 이어져요.</p>`,
       r:`필름은 화학 약품으로 자국을 남기고, 센서는 빛의 양을 전기 신호로 바꾸는 것이 달라요.`,legend:EX,
       scene:S=>{ const c=cam({hole:14,lens:1}), ch=part("chip","sensor",110,0,{icon:"photo",m:"sun",w:84,d:84}), ph=part("phone","ph",260,0,{icon:"photo"}); return {B:[obj(),c,ch,ph],L:[above(c,"렌즈",{tone:"mute"}),above(ch,"센서",{tone:"sun"}),under(ph,"숫자로 저장")],W:[link(obj(),c),{...link(c,ch),flow:go2(1.2,"sun",3)},{...link(ch,ph),flow:go2(1.2,"acc",2)}],V:[[-270,-70,0],[260,70,100]]}; }}
    ]};
  function pick(S,i){ if(S.prog>=5) return; if(i===S.prog){ S.prog++; S.bad=-1; } else S.bad=i; }
})();

const MOTIONPIC=(()=>{
  const FRAME=.01905, FPS=[16,24], RATIO=sp=>sp/24;
  const frames=S=>S.len/FRAME, mins=S=>frames(S)/FPS[S.fp]/60, hm=m=>m<1?Math.round(m*60)+"초":num1(m)+"분";
  const smooth=f=>f<8?"툭툭 끊겨요":f<16?"거칠게 이어져요":f<24?"이어져 보여요":"부드러워요";
  const ball=S=>{ const k=Math.floor(S.t*S.fps), u=((k/S.fps)%2)/2; return .1+.8*u; };
  const sine=n=>seq(n,i=>(Math.sin(i/n*2*Math.PI*3)+1)/2), wav=(n,c)=>seq(n,i=>(Math.sin(i/n*2*Math.PI*c)+1)/2);
  const proj=(o={})=>part("telegraph4Film","pj",-250,0,{kind:"proj",w:150,d:100,h:90,...o});
  const screen=(o={})=>part("telegraph4Film","scr",190,0,{kind:"plate",w:190,d:16,h:130,gray:0,...o});
  return {id:"motion-picture",title:"움직이는 그림",sub:"멈춘 그림을 빠르게 넘기면 눈이 움직임으로 읽어요.",legend:EX,key:"영화 잔상 머이브리지 뤼미에르 프레임 초당 장수 fps 필름 변사 무성 영화 소리",
    init:()=>({step:0,rate:6,nc:6,t:0,fps:8,len:300,fp:1,sp:24}), enter:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ S.t+=dt; }},
    goals:[["눈의 잔상",0],["연속 사진",1],["초당 몇 장",2],["첫 상영",3],["필름 길이와 시간",4],["소리가 붙은 영화",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["깜빡임",`초당 ${S.rate}번`,0],["보이는 모습",S.rate<10?"깜빡여요":S.rate<24?"거의 이어져요":"이어져요",1]]; if(s===1) return [["찍은 장면",S.nc+"장",0],["장면 사이",num(1000/(S.nc-1))+"ms",1]]; if(s===2) return [["초당",S.fps+"장",0],["움직임",smooth(S.fps),1]];
      if(s===3) return [["첫 상영","1895년",0]]; if(s===4) return [["필름",num(S.len)+"m",0],["장 수",num(frames(S))+"장",0],["상영 시간",hm(mins(S)),1]]; if(s===5) return [["한국과 일본","변사",1]]; return [["영사 속도",S.sp+"장",0],["소리 높이",RATIO(S.sp).toFixed(2)+"배",1]]; },
    steps:[
      {n:"잔상",k:"직접 해보기",h:"눈은 본 것을 잠깐 붙들어요",legend:"이어져 보이는 속도는 어림값이에요. 밝기와 사람에 따라 달라요.",
       b:`<p>빛이 사라져도 눈에는 잠깐 <b>잔상</b>이 남아요. 불빛이 아주 빨리 깜빡이면 눈은 계속 켜져 있다고 느껴요.</p>`,
       c:S=>ctl(range("깜빡이는 속도","rate",S.rate,1,30,1,`초당 ${S.rate}번`,"느리게","빠르게"))+`<p>${S.rate<5?"한 번 켜지고 한참 꺼져 있어서 <b>깜빡임이 또렷해요</b>.":S.rate<10?"아직 깜빡임이 느껴져요.":S.rate<24?"잔상이 겹쳐 거의 이어져요. 밝으면 깜빡임이 보여요.":"켜진 자국이 서로 이어져서 계속 켜진 것처럼 보여요."}</p>`,
       r:`그래서 영사기는 한 장을 두세 번 번쩍 비춰서 깜빡임이 덜 보이게 해요.`,
       scene:S=>{ const g=Math.min(.95,.12+S.rate*.03), l=part("telegraph4Bulb","lamp",0,-80,{glow:g}), n=S.rate, sp=520/n, B=seq(n,i=>part("bar","pu"+i,-260+i*sp+sp/2,90,{w:Math.min(18,sp*.6),d:30,h:36,m:"sun",grow:1,delay:i*10})); return {B:[l,...B],L:[above(l,S.rate<10?"깜빡여요":"이어져 보여요",{tone:S.rate<10?"bad":"ok"}),under(B[0],"1초 동안의 불빛",{tone:"mute"})],V:[[-280,-130,0],[280,140,0]]}; }},
      {n:"달리는 말",k:"직접 해보기",h:"움직임을 여러 장으로 쪼개요",legend:"한 번의 동작이 1초라고 보고 계산했어요.",
       b:`<p>1878년 머이브리지는 길 따라 카메라를 줄지어 세우고, 달리는 말이 지나갈 때 차례로 찍었어요. 말의 걸음이 처음 눈에 보였어요.</p>`,
       c:S=>ctl(range("카메라 수","nc",S.nc,4,12,1,S.nc+"대","4대","12대"))+`<p>한 동작을 <b>${S.nc}장</b>으로 나눴어요. 장면 사이는 약 ${num(1000/(S.nc-1))}ms. 장수가 많을수록 변화가 작아서 이으면 <b>부드러워요</b>.</p>`,
       r:`발이 모두 땅에서 뜨는 순간이 있는지 알아보려는 데서 시작했다고 알려져 있어요.`,
       scene:S=>{ const f=part("telegraph4Film","fs",0,0,{kind:"strip",w:420,d:90,h:8,fn:S.nc}); return {B:[f],L:[above(f,"찍힌 장면 "+S.nc+"장",{tone:"sun"}),under(f,"공이 움직이는 길을 나눈 모습",{tone:"mute"})],V:[[-210,-60,0],[210,60,0]]}; }},
      {n:"초당 장수",k:"직접 해보기",h:"몇 장이면 움직여 보일까요?",
       b:`<p>한 장씩 보여 주는 속도가 <b>초당 장수</b>예요. 공이 2초 동안 오른쪽으로 가는 장면을 틀어 보세요.</p>`,
       c:S=>ctl(playBtn("run","영사 시작",16)+range("초당 장수","fps",S.fps,4,30,1,S.fps+"장","느리게","빠르게"))+`<p>초당 ${S.fps}장이면 한 장이 ${num(1000/S.fps)}ms 보여요. ${S.fps<8?"공이 툭툭 뛰어요. 장면이 따로 보여요.":S.fps<16?"움직이는 건 알겠는데 거칠어요.":S.fps<24?"무성 영화에서 흔했던 속도예요. 이어져 보여요.":"소리 영화에서 표준이 된 24장 근처예요. 부드러워요."}</p>`,
       r:`무성 영화는 초당 16장 안팎이 많았지만 일정하지 않았어요. 소리 영화에서 24장이 자리 잡았어요.`,
       scene:S=>{ const p=proj(), sc=screen({dots:[[ball(S),.5,12,"#e0603a",1]]}); return {B:[p,sc],L:[above(p,"영사기",{tone:"mute"}),under(sc,`초당 ${S.fps}장`,{tone:"sun"})],W:[{p:[[-170,0,70],[190,0,70]],tone:"sun",flow:go2(1.4,"sun",3)}],V:[[-250,-60,0],[190,60,130]]}; }},
      {n:"첫 상영",k:"개념",h:"1895년 파리의 극장 지하",
       b:`<p>1895년 12월 파리에서 <b>뤼미에르 형제</b>가 돈을 내고 온 관객에게 영화를 보여 주었어요. 카메라와 영사기를 겸한 시네마토그래프를 썼어요.</p><p>한 편은 1분이 채 안 됐어요.</p>`,
       r:`공장 문을 나서는 사람들, 도착하는 기차 같은 일상 장면이었어요.`,
       scene:S=>{ const c=part("crowd","cr",0,0,{w:130,d:110,n:7}); return {B:[proj(),c,screen({dots:[[.5,.5,10,"#e0603a",1]]})],L:[above(c,"관객",{tone:"mute"}),under(proj(),"영사기"),under(screen(),"하얀 천")],W:[{p:[[-180,0,100],[180,0,100]],tone:"sun",flow:go2(1.8,"sun",3)}],V:[[-250,-60,0],[190,60,130]]}; }},
      {n:"필름 길이",k:"직접 해보기",h:"필름 한 통은 몇 분일까요?",legend:"35mm 필름은 한 장이 약 19mm(구멍 네 개)라고 보고 계산했어요.",
       b:`<p>필름은 한 장이 약 19mm예요. 길이를 장 수로 바꾸고, 초당 장수로 나누면 <b>상영 시간</b>이 나와요.</p>`,
       c:S=>ctl(range("필름 길이","len",S.len,50,600,25,num(S.len)+"m","50m","600m")+picks("초당 장수","fp",["16장","24장"],S.fp))+`<p>${num(S.len)}m ÷ 19mm ≈ <b>${num(frames(S))}장</b>. ÷ ${FPS[S.fp]}장 = <b>${hm(mins(S))}</b>이에요.</p><p>초당 24장이면 1분에 1,440장, 필름 약 27m예요.</p>`,
       r:`한 통은 보통 300m쯤이라 24장으로 11분 남짓이에요. 긴 영화는 여러 통을 바꿔 끼워 틀었어요.`,
       scene:S=>{ const k=part("clock","ck",-140,0,{t:Math.min(.99,mins(S)/20),w:90,d:90,h:104}), f=part("telegraph4Film","fs",110,-60,{kind:"strip",w:250,d:70,h:8,fn:8}), b=part("bar","len",110,90,{w:Math.max(20,S.len*.4),d:40,h:20,m:"sun",grow:1}); return {B:[k,f,b],L:[above(k,hm(mins(S)),{tone:"sun"}),under(k,"상영 시간"),above(f,`${num(frames(S))}장`,{tone:"mute"}),under(b,`필름 ${num(S.len)}m`,{tone:"mute"})],V:[[-140,-60,0],[300,130,0]]}; }},
      {n:"변사",k:"개념",h:"소리가 없던 영화관의 목소리",
       b:`<p>소리가 없던 <b>무성 영화</b> 시절, 극장은 조용하지 않았어요. 우리나라와 일본에서는 <b>변사</b>가 화면 옆에서 대사와 줄거리를 읽어 주었어요.</p>`,
       r:`서양에서는 피아노나 악단 연주와 화면에 끼운 글 자막이 그 일을 했어요.`,legend:EX,
       scene:S=>{ const c=part("crowd","cr",20,40,{w:140,d:110,n:7}), b=part("person","bs",190,-120,{m:"sun",h:66}); return {B:[screen({w:150,gray:0,dots:[[.5,.5,10,"#e0603a",1]]}),b,c,proj()],L:[above(b,"변사",{tone:"sun"}),above(c,"관객",{tone:"mute"}),under(proj(),"영사기")],W:[{p:[[-170,0,100],[20,0,100]],tone:"sun",flow:go2(1.8,"sun",3)}],V:[[-250,-60,0],[200,100,130]]}; }},
      {n:"소리 영화",k:"직접 해보기",h:"소리를 맞춰야 목소리가 제 높이로 나요",
       b:`<p>1920년대 말부터 소리가 든 영화가 퍼졌어요. 필름 가장자리에 소리를 줄로 새기는 방식도 쓰였어요. 소리와 그림이 맞으려면 속도가 <b>일정</b>해야 해요.</p>`,
       c:S=>ctl(range("영사 속도","sp",S.sp,12,30,1,S.sp+"장","12장","30장"))+`<p>24장에 맞춰 녹음했다면, ${S.sp}장으로 틀 때 소리 높이가 <b>${RATIO(S.sp).toFixed(2)}배</b>예요. ${S.sp===24?"원래 목소리 그대로예요.":S.sp<24?"느리고 낮게 늘어져 들려요.":"빠르고 높게 들려요."}</p>`,
       r:`테이프와 판도 같아요. 돌리는 속도가 달라지면 소리의 높이도 함께 바뀌어요.`,
       scene:S=>{ const f=part("telegraph4Film","fs",-150,0,{kind:"strip",w:260,d:70,h:8,fn:6}), m=part("monitor","mon",190,0,{w:150,d:70,h:120,data:wav(30,3*RATIO(S.sp)),st:S.sp===24?"ok":"busy"}); return {B:[f,m],L:[above(f,"필름과 소리 줄",{tone:"mute"}),above(m,S.sp===24?"제 높이":S.sp<24?"낮게 들려요":"높게 들려요",{tone:S.sp===24?"ok":"bad"})],W:[{...link(f,m),flow:go2(2.4/RATIO(S.sp),"sun",3)}],V:[[-150,-60,0],[190,60,130]]}; }}
    ]};
})();

const BULB=(()=>{
  const LAMPS=["호롱불","가스등","전구"], KIND=["oil","gas","bulb"], R=240, WATT=[["백열전구 60W",60],["형광 전구 14W",14],["LED 전구 9W",9]], PRICE=200;
  const pw=S=>Math.pow(S.ma/1000,2)*R, glow=S=>Math.min(1,pw(S)/60), thick=S=>Math.max(0,100-1.5*S.hr);
  const FIL=[["면실 탄소",13.5,"1879년 에디슨의 첫 긴 시험에서 13시간 남짓 켜져 있었다고 알려져 있어요."],["대나무 탄소",1200,"탄소로 만든 대나무 실은 1,200시간이 넘게 켜졌다고 알려져 있어요."],["텅스텐 실",0,"1900년대에 녹는점이 아주 높은 텅스텐 실이 나와 더 밝고 효율이 좋아졌어요."]];
  const month=S=>WATT[S.wt][1]/1000*S.hd*30*PRICE, hour=S=>WATT[S.wt][1]/1000*PRICE, won=v=>v<10?num1(v):num(v);
  return {id:"light-bulb",title:"전구",sub:"가는 실을 달구어 밤을 밝히는 불빛을 만들어요.",legend:EX,key:"전구 필라멘트 에디슨 스완 진공 대나무 텅스텐 전력 와트 경복궁 전등 호롱불 가스등",
    init:()=>({step:0,lp:2,ma:300,vac:0,hr:0,fl:1,wt:0,hd:5}), enter:S=>{},
    goals:[["불빛이 바뀐 까닭",0],["실이 빛나는 까닭",1],["진공이 하는 일",2],["에디슨과 스완",3],["필라멘트 재료",4],["켜는 값 계산",5],["우리나라의 첫 전등",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["밝히는 법",LAMPS[S.lp],1]]; if(s===1) return [["전류",S.ma+"mA",0],["내는 열",num1(pw(S))+"W",1]]; if(s===2) return [["필라멘트",S.vac?`${Math.round(thick(S))}% 남음`:S.hr?"끊김":"켜는 중",1],["켜 둔 시간",S.hr+"시간",0]];
      if(s===3) return [["전구 개량","여러 사람",0]]; if(s===4) return [["오래 켜짐",FIL[S.fl][1]?num(FIL[S.fl][1])+"시간":"더 오래",1]]; if(s===5) return [["한 시간",won(hour(S))+"원",0],["한 달",num(month(S))+"원",1]]; return [["경복궁 전등","1887년",1]]; },
    steps:[
      {n:"불빛",k:"직접 해보기",h:"기름불과 가스불의 불편",
       b:`<p>밤을 밝히던 <b>호롱불</b>과 <b>가스등</b>에는 불편이 있었어요. 전등이 나오자 집과 거리의 밤이 달라졌어요.</p>`,
       c:S=>ctl(picks("무엇으로 밝힐까요?","lp",LAMPS,S.lp))+`<p>${["기름을 채우고 심지를 다듬어야 해요. 그을음이 나고 불이 번질 위험이 있어요.","가스관을 깔아야 해요. 냄새가 나고 불꽃이 늘 있어서 조심해야 해요.","불꽃 없이 스위치로 켜요. 전선만 닿으면 어디서나 쓸 수 있어요."][S.lp]}</p>`,
       r:`전등 이전에도 가스등이 도시 거리를 밝혔어요. 전구는 방 안의 연기와 냄새를 줄였어요.`,
       scene:S=>{ const B=LAMPS.map((t,i)=>part("telegraph4Bulb","lamp"+i,-200+i*200,0,{kind:KIND[i],glow:i===2?(S.lp===2?.9:.3):1,w:i===2?64:84,h:i===1?130:110})); return {B,L:B.map((b,i)=>(i===S.lp?above:under)(b,LAMPS[i],{tone:i===S.lp?"sun":"mute"})),V:[[-260,-70,0],[260,70,140]]}; }},
      {n:"달군 실",k:"직접 해보기",h:"전류가 세면 실이 밝아져요",legend:"필라멘트 저항을 240Ω으로 보고 전류²×저항으로 계산했어요.",
       b:`<p>가는 실에 전류를 흘리면 실이 뜨거워져서 빛이 나요. 이 실이 <b>필라멘트</b>예요. 내는 열은 전류²×저항이에요.</p>`,
       c:S=>ctl(range("전류","ma",S.ma,0,500,10,S.ma+"mA","0","500mA"))+`<p>${S.ma}mA일 때 <b>${num1(pw(S))}W</b>를 내요. ${pw(S)<2?"아직 눈에 안 보여요.":pw(S)<15?"어둡게 붉은빛이 나요.":pw(S)<45?"주황빛으로 달아올라요.":"밝은 흰 노란빛이에요."}</p>`,
       r:`텅스텐 필라멘트는 2,000℃를 넘어요. 켜기 전에는 저항이 낮아서 켜는 순간 전류가 크게 흘러요.`,
       scene:S=>{ const l=part("telegraph4Bulb","lamp",30,0,{glow:glow(S),w:80,d:80,h:140}), c=part("chip","pw",-210,0,{icon:"bolt",m:"sun",w:84,d:84}), b=part("bar","wt",250,0,{w:60,d:50,h:6+pw(S)*3,m:glow(S)>.7?"sun":"acc",grow:1}); return {B:[c,l,b],L:[above(c,"전원",{tone:"mute"}),above(l,"필라멘트",{tone:"sun"}),above(b,num1(pw(S))+"W",{tone:"sun"})],W:[{...link(c,l),flow:S.ma?go2(2-S.ma/300,"sun",Math.max(1,Math.round(S.ma/100))):null}],V:[[-210,-70,0],[250,60,200]]}; }},
      {n:"진공",k:"직접 해보기",h:"공기를 빼면 타지 않아요",
       b:`<p>뜨거운 실이 공기를 만나면 산소와 붙어 타 버려요. 그래서 유리 속 공기를 거의 빼 <b>진공</b>으로 만들었어요.</p>`,
       c:S=>ctl(picks("유리 속","vac",["공기가 있어요","진공이에요"],S.vac)+range("켜 둔 시간","hr",S.hr,0,40,1,S.hr+"시간","켜는 순간","40시간"))+`<p>${S.vac?`실이 천천히 얇아져서 40시간에도 <b>${Math.round(thick(S))}%</b>가 남아요.`:S.hr?"뜨거운 실이 산소와 만나 금방 타서 <b>끊겼어요</b>.":"공기가 있으면 켜자마자 타기 시작해요."}</p>`,
       r:`지금은 진공 대신 아르곤 같은 가스를 채운 전구도 많아요. 실이 덜 증발해 더 오래 가요.`,legend:"켜 둔 시간과 남은 양은 설명을 위한 예시예요.",
       scene:S=>{ const cut=!S.vac&&S.hr>0, l=part("telegraph4Bulb","lamp",0,0,{glow:cut?0:.9,air:S.vac?0:1,cut:cut?1:0,soot:cut?.55:0,w:90,d:90,h:150}); return {B:[l],L:[above(l,S.vac?"진공이라 오래 가요":cut?"타서 끊겼어요":"공기가 닿아요",{tone:cut?"bad":"sun"})],V:[[0,-70,0],[0,70,170]]}; }},
      {n:"에디슨과 스완",k:"개념",h:"여러 사람이 이어 고쳤어요",
       b:`<p>전구는 한 사람이 만든 게 아니에요. 영국의 <b>스완</b>이 1870년대 말에 탄소 실로 빛을 냈고, 에디슨은 1879년에 오래 가는 전구와 이를 쓰는 전기 장치까지 키웠어요.</p>`,
       r:`두 사람은 나중에 회사를 합쳤어요(1883년경). 누가 먼저냐보다 서로 이어 개량했다고 보면 돼요.`,
       scene:S=>{ const a=part("telegraph4Bulb","lamp",-130,0,{glow:.9,w:80,d:80,h:140}), b=part("telegraph4Bulb","lamp2",130,0,{glow:.9,w:80,d:80,h:140}); return {B:[a,b],L:[under(a,"스완 (영국)",{tone:"mute"}),under(b,"에디슨 (미국)",{tone:"mute"}),{id:"yr",x:0,y:0,z:80,dy:-10,text:"모두 1870년대 말",tone:"sun"}],V:[[-130,-70,0],[130,70,160]]}; }},
      {n:"필라멘트",k:"직접 해보기",h:"어떤 실이 오래 갈까요?",legend:"시간은 널리 알려진 값이에요. 시험마다 달라요.",
       b:`<p>에디슨은 면실, 대나무 같은 것을 구워 <b>탄소</b> 실을 만들어 견줘 봤어요. 더 센 재료도 뒤에 나왔어요.</p>`,
       c:S=>ctl(picks("필라멘트 재료","fl",FIL.map(f=>f[0]),S.fl))+`<p>${FIL[S.fl][2]}</p>`,
       r:`대나무 이야기는 에디슨이 여러 나라에서 재료를 찾았다는 일화로 널리 알려져 있어요.`,
       scene:S=>{ const l=part("telegraph4Bulb","lamp",-120,0,{glow:.9,w:80,d:80,h:140,kind:"bulb"}), v=[13.5,1200], B=v.map((h,i)=>part("bar","fb"+i,60+i*200,0,{w:60,d:50,h:Math.max(10,(Math.log10(h)+.2)*42),m:i===S.fl?"sun":"steel",grow:1})); return {B:[l,...B],L:[above(l,FIL[S.fl][0],{tone:"sun"}),...B.map((b,i)=>above(b,i?"1,200시간+":"13시간",{tone:i===S.fl?"sun":"mute"})),...(S.fl===2?[under(B[1],"더 오래, 더 밝게",{tone:"ok"})]:[])],V:[[-120,-70,0],[200,60,180]]}; }},
      {n:"켜는 값",k:"직접 해보기",h:"전구 하나를 켜면 얼마일까요?",legend:"1kWh에 200원이라는 예시 값이에요.",
       b:`<p>전기값은 <b>와트(W)×시간</b>으로 센 전력량(kWh)에 단가를 곱해요.</p>`,
       c:S=>ctl(picks("어떤 전구?","wt",WATT.map(w=>w[0]),S.wt)+range("하루에 켜는 시간","hd",S.hd,1,12,1,S.hd+"시간","1시간","12시간"))+`<p>한 시간에 <b>${won(hour(S))}원</b>. 하루 ${S.hd}시간씩 30일이면 <b>${num(month(S))}원</b>이에요.</p>`,
       r:`같은 밝기라도 방식에 따라 전력이 달라요. 백열전구는 전기 대부분이 열이 돼요.`,
       scene:S=>{ const mx=60*12*30*PRICE/1000, B=WATT.map((w,i)=>part("bar","cb"+i,-200+i*200,60,{w:70,d:60,h:Math.max(5,w[1]/1000*S.hd*30*PRICE/mx*170),m:i===S.wt?"sun":"steel",grow:1})), L=WATT.map((w,i)=>part("telegraph4Bulb","lamp"+i,-200+i*200,-110,{glow:.9,w:56,d:56,h:96})); return {B:[...B,...L],L:[...B.map((b,i)=>above(b,num(WATT[i][1]/1000*S.hd*30*PRICE)+"원",{tone:i===S.wt?"sun":"mute"})),...L.map((b,i)=>above(b,WATT[i][0].split(" ")[0],{tone:"mute"}))],V:[[-200,-150,0],[200,100,200]]}; }},
      {n:"경복궁",k:"개념",h:"1887년 우리나라에 켜진 전등",
       b:`<p>1887년 경복궁 안 건청궁에 전등이 켜졌어요. 우리나라에서 처음 켜진 전등으로 알려져 있어요.</p><p>전등은 전기를 만드는 <b>발전기</b>와 전선이 함께 있어야 켜져요.</p>`,
       r:`깜빡이던 불빛을 두고 사람들이 신기해하고 걱정했다는 이야기가 전해져요.`,
       scene:S=>{ const t=part("tower","gb",0,0,{w:110,d:90,h:130,m:"white"}), l=part("telegraph4Bulb","lamp",-190,0,{glow:.9,w:70,d:70,h:120}), g=part("chip","gen",190,0,{icon:"gear",m:"sun",w:84,d:84}); return {B:[l,t,g],L:[above(t,"건청궁",{tone:"mute"}),above(l,"전등",{tone:"sun"}),above(g,"발전기",{tone:"mute"})],W:[{...link(g,t),flow:go2(1.6,"sun",2)},{...link(t,l),flow:go2(1.6,"sun",2)}],V:[[-190,-70,0],[190,70,140]]}; }}
    ]};
})();

const CURRENTWAR=(()=>{
  const P1=10000, RKM=.4, NS=[10,50,100,500,1000,2000], NP=100, VIN=100, VS=[110,220,1100,3300,11000,33000], LINE=10;
  const km=S=>S.d/10, cur1=()=>P1/110, loss1=S=>Math.pow(cur1(),2)*RKM*km(S), frac1=S=>loss1(S)/(P1+loss1(S));
  const cur3=S=>P1/VS[S.vi], loss3=S=>Math.pow(cur3(S),2)*RKM*LINE, frac3=S=>loss3(S)/(P1+loss3(S));
  const vout=S=>S.ac?0:VIN*NS[S.ns]/NP, kw=w=>w>=1000?num1(w/1000)+"kW":num1(w)+"W", fv=v=>v>=1000?num1(v/1000)+"kV":num(v)+"V";
  const WHO=[["에디슨","직류","1882년 뉴욕에 발전소를 열어, 가까운 집과 가게에 직류 전기를 보냈어요.","직류"],["테슬라","교류 전동기","교류로 도는 전동기를 만들어(1880년대 후반) 교류 전기를 쓸모 있게 했어요.","전동기"],["웨스팅하우스","교류 설비","교류 발전기와 변압기를 사고 키워 교류 송전 사업을 펼쳤어요.","변압기"]];
  const RV=220, RW=60, RR=RV*RV/RW, pw6=S=>S.sv*S.sv/RR;
  const coil=(id,x,n,tone)=>({id,x:x-36,y:-36,z:36,w:72,d:72,h:Math.min(108,16+14*Math.log2(n/10+1)),...CYL,tone});
  const core=()=>[{id:"cb",x:-40,y:-20,z:0,w:130,d:40,h:30,tone:"dark"},{id:"cl",x:-40,y:-20,z:30,w:30,d:40,h:120,tone:"dark"},{id:"cr",x:60,y:-20,z:30,w:30,d:40,h:120,tone:"dark"},{id:"ct",x:-40,y:-20,z:150,w:130,d:40,h:30,tone:"dark"}];
  return {id:"ac-dc",title:"직류와 교류의 겨루기",sub:"전기를 멀리 보내려면 전압을 바꿀 수 있어야 해요.",legend:EX,key:"직류 교류 변압기 전압 전류 손실 에디슨 테슬라 웨스팅하우스 나이아가라 송전 콘센트",
    init:()=>({step:0,d:10,ns:3,ac:0,vi:0,who:0,sv:220}), enter:S=>{},
    goals:[["직류가 멀리 못 가는 까닭",0],["변압기의 감은 수",1],["전압과 전선 손실",2],["세 사람 이야기",3],["나이아가라",4],["콘센트 전압",5],["전기가 오는 길",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["전류",num1(cur1())+"A",0],["새는 열",kw(loss1(S)),1],["잃는 비율",pct(frac1(S)),1]]; if(s===1) return [["넣는 전압",VIN+"V",0],["나오는 전압",S.ac?"0V":fv(vout(S)),1]]; if(s===2) return [["송전 전압",fv(VS[S.vi]),0],["전류",num1(cur3(S))+"A",0],["잃는 비율",pct(frac3(S)),1]];
      if(s===3) return [["이야기",WHO[S.who][0],1]]; if(s===4) return [["나이아가라","1896년",1]]; if(s===5) return [["전구에 걸린 전압",S.sv+"V",0],["내는 힘",num1(pw6(S))+"W",1]]; return [["올리고 내리기","변압기",1]]; },
    steps:[
      {n:"직류 손실",k:"직접 해보기",h:"멀리 갈수록 전선이 열을 먹어요",legend:"10kW를 110V로 쓰고 전선 저항은 1km에 0.4Ω(왕복)이라고 보고 계산했어요.",
       b:`<p>직류 발전소는 쓰는 곳 가까이에 있어야 했어요. 전선이 길면 전기가 <b>열</b>이 되어 사라져요. 잃는 힘은 전류²×저항이에요.</p>`,
       c:S=>ctl(range("발전소와 집 사이","d",S.d,2,40,2,num1(km(S))+"km","가깝게","멀리"))+`<p>110V에서 10kW를 쓰려면 <b>${num1(cur1())}A</b>가 흘러요. 전선에서 ${kw(loss1(S))}가 열로 새서 <b>${pct(frac1(S))}</b>를 잃어요.</p>`,
       r:`그래서 에디슨의 직류 발전소는 가까운 거리, 곧 1~2km 안쪽 손님을 상대로 했어요.`,
       scene:S=>{ const hx=-120+km(S)*100, a=part("tower","st",-290,0,{icon:"bolt",w:90,d:80,h:110}), h=part("tower","home",hx,0,{w:80,d:70,h:90}); return {B:[a,h],L:[above(a,"직류 발전소",{tone:"mute"}),under(h,"집",{tone:"mute"}),{id:"ls",x:(-290+hx)/2,y:0,z:50,dy:-6,text:`열로 새는 전기 ${pct(frac1(S))}`,tone:frac1(S)>.3?"bad":"sun"}],W:[{p:[[-240,0,2],[hx-50,0,2]],tone:"thick",flow:go2(1.4,"bad",3)}],V:[[-290,-60,0],[290,60,120]]}; }},
      {n:"변압기",k:"직접 해보기",h:"감은 수의 비율만큼 전압이 바뀌어요",legend:"넣는 교류 전압을 100V, 1차 코일을 100회로 보고 계산했어요.",
       b:`<p>철심에 코일 두 개를 감은 <b>변압기</b>는 교류 전압을 올리고 내려요. 나오는 전압은 넣는 전압×(2차 감은 수 ÷ 1차 감은 수)예요.</p>`,
       c:S=>ctl(picks("2차 코일 감은 수","ns",NS.map(n=>n+"회"),S.ns)+picks("전기","ac",["교류","직류"],S.ac))+`<p>${S.ac?"직류는 세기가 변하지 않아서 코일에 전압이 안 생겨요. <b>변압기는 교류에서만</b> 일해요.":`100V × ${NS[S.ns]}/100 = <b>${fv(vout(S))}</b>이 나와요. ${NS[S.ns]>NP?"올리는 변압기예요.":NS[S.ns]<NP?"내리는 변압기예요.":"전압이 그대로예요."}`}</p>`,
       r:`전압이 오르면 전류는 그만큼 줄어요. 전기의 힘(전압×전류)은 거의 그대로 옮겨져요.`,
       scene:S=>{ const src=part("chip","src",-250,0,{icon:"bolt",m:"sun",w:84,d:84}), l=part("telegraph4Bulb","lamp",250,0,{glow:Math.min(1,vout(S)/250),w:64,d:64,h:110}), c1=coil("c1",-25,NP,"sun"), c2=coil("c2",75,NS[S.ns],"acc"), on=!S.ac; return {B:[src,...core(),c1,c2,l],L:[above(src,S.ac?"직류 전원":"교류 전원",{tone:"mute"}),above(c1,"1차",{tone:"mute"}),above(c2,"2차",{tone:"sun"}),above(l,S.ac?"0V":fv(vout(S)),{tone:S.ac?"bad":"ok"})],W:[{...link(src,c1),flow:go2(1.3,"sun",2)},{...link(c2,l),flow:on?go2(1.3,"acc",2):null}],V:[[-250,-60,0],[250,60,200]]}; }},
      {n:"전압 올리기",k:"직접 해보기",h:"전압이 높을수록 손실이 줄어요",legend:"10kW를 10km 보내고 전선 저항은 1km에 0.4Ω(왕복)이라고 보고 계산했어요.",
       b:`<p>같은 전기 힘을 보낼 때 전압을 올리면 전류가 줄어요. 전선에서 새는 열은 <b>전류²</b>에 비례해서 크게 줄어요.</p>`,
       c:S=>ctl(range("송전 전압","vi",S.vi,0,5,1,fv(VS[S.vi]),"110V","33kV"))+`<p>전류 <b>${num1(cur3(S))}A</b>, 전선에서 ${kw(loss3(S))}가 새서 <b>${pct(frac3(S))}</b>를 잃어요. ${S.vi?"전압을 10배로 올리면 손실은 100분의 1이에요.":"110V로는 열로 사라지는 몫이 커요."}</p>`,
       r:`올리고 내리는 일을 변압기가 맡아요. 직류는 이 일을 쉽게 하기 어려웠어요.`,
       scene:S=>{ const a=part("tower","st",-290,0,{icon:"bolt",w:80,d:70,h:100}), h=part("tower","home",290,0,{w:80,d:70,h:90}), up=S.vi?[part("hub","up",-170,0,{icon:"bolt",m:"sun",w:70,d:60,h:30}),part("hub","dn",170,0,{icon:"bolt",m:"sun",w:70,d:60,h:30})]:[], x1=S.vi?-120:-240, x2=S.vi?120:240, n=Math.max(1,Math.min(6,Math.round(cur3(S)/16))); return {B:[a,h,...up],L:[above(a,"발전소",{tone:"mute"}),above(h,"집",{tone:"mute"}),{id:"ls",x:0,y:0,z:50,dy:-6,text:`전선에서 ${pct(frac3(S))} 새요`,tone:frac3(S)>.2?"bad":"ok"},...(S.vi?[above(up[0],"전압 올림",{tone:"sun"}),above(up[1],"전압 내림",{tone:"sun"})]:[])],W:[{p:[[x1,0,2],[x2,0,2]],tone:cur3(S)>20?"thick":"acc",flow:go2(1.2,cur3(S)>20?"bad":"sun",n)}],V:[[-290,-60,0],[290,60,120]]}; }},
      {n:"세 사람",k:"직접 해보기",h:"에디슨, 테슬라, 웨스팅하우스",
       b:`<p>1880년대 후반 어느 전기를 쓸지 크게 겨뤘어요. <b>직류</b> 편과 <b>교류</b> 편이 맞섰지만, 모두 전기를 널리 퍼뜨린 사람들이에요.</p>`,
       c:S=>ctl(picks("누구일까요?","who",WHO.map(w=>w[0]),S.who))+`<p>${WHO[S.who][2]}</p>`,
       r:`겨루기는 광고와 소문도 요란했어요. 결국 먼 거리 송전에는 교류가 널리 쓰였어요.`,legend:EX,
       scene:S=>{ const P3=WHO.map((w,i)=>part("person","pr"+i,-200+i*200,-60,{m:i===S.who?"sun":"off",h:i===S.who?78:56})), C3=WHO.map((w,i)=>part("chip","ch"+i,-200+i*200,80,{text:w[3],fs:17,m:i===S.who?"sun":"off",w:92,d:92})); return {B:[...P3,...C3],L:P3.map((p,i)=>above(p,WHO[i][0],{tone:i===S.who?"sun":"mute"})),V:[[-260,-120,0],[260,150,100]]}; }},
      {n:"나이아가라",k:"개념",h:"1896년 폭포의 힘이 도시로",
       b:`<p>1896년 나이아가라 폭포의 물로 돌린 발전기가 만든 교류 전기가 수십 km 떨어진 버팔로 시로 보내졌어요. 교류와 변압기로 먼 도시까지 전기가 닿았어요.</p>`,
       r:`지금은 일부 먼 거리에 일부러 고압 직류 송전도 써요. 목적에 맞게 골라요.`,
       scene:S=>{ const a=part("tower","pl",-290,0,{icon:"bolt",w:90,d:80,h:110}), pyl=[-140,0,140].map((x,i)=>part("edge","py"+i,x,0,{w:60,d:50,h:90,m:"sun"})), c=part("tower","city",290,0,{w:100,d:90,h:140}); return {B:[a,...pyl,c],L:[above(a,"폭포 발전소",{tone:"mute"}),above(c,"버팔로 시",{tone:"mute"}),under(pyl[1],"올려서 멀리",{tone:"sun"})],W:[{p:[[-240,0,2],[-170,0,2],[170,0,2],[240,0,2]],tone:"acc",flow:go2(2,"sun",4)}],V:[[-290,-60,0],[290,60,150]]}; }},
      {n:"콘센트",k:"직접 해보기",h:"전압이 맞아야 제대로 켜져요",legend:"220V 60W짜리 전구로 계산했어요. 저항은 변하지 않는다고 봤어요.",
       b:`<p>우리나라 가정 전기는 220V이고 1초에 60번 방향이 바뀌어요. 전구마다 맞는 전압이 정해져 있어요(정격).</p>`,
       c:S=>ctl(range("콘센트 전압","sv",S.sv,55,300,5,S.sv+"V","55V","300V"))+`<p>220V용 60W 전구에 ${S.sv}V를 걸면 <b>${num1(pw6(S))}W</b>예요. ${S.sv<150?"전압이 반이면 힘은 4분의 1이라 어두워요.":S.sv<=240?"알맞은 밝기예요.":"너무 높아서 필라멘트가 끊길 수 있어요."}</p>`,
       r:`나라마다 전압이 달라서 여행 갈 때 어댑터가 필요해요. 기기에 적힌 정격을 꼭 확인해요.`,
       scene:S=>{ const o=part("chip","out",-150,0,{icon:"bolt",m:"sun",w:84,d:84}), l=part("telegraph4Bulb","lamp",60,0,{glow:S.sv>264?1:Math.min(1,pw6(S)/RW),cut:S.sv>264?1:0,w:70,d:70,h:120}), b=part("bar","pb",240,0,{w:60,d:50,h:6+Math.min(pw6(S),100)*1.6,m:S.sv>264?"bad":"sun",grow:1}); return {B:[o,l,b],L:[above(o,S.sv+"V",{tone:"sun"}),above(l,S.sv>264?"끊어져요":pw6(S)<30?"어두워요":"밝아요",{tone:S.sv>264?"bad":"ok"}),above(b,num1(pw6(S))+"W",{tone:"mute"})],W:[{...link(o,l),flow:go2(1.4,"sun",2)}],V:[[-150,-60,0],[240,60,170]]}; }},
      {n:"전기의 길",k:"개념",h:"만들고, 올리고, 보내고, 내려요",
       b:`<p>전기는 발전소에서 만들어 변압기로 전압을 올려 멀리 보내고, 다시 낮춰 집에 들여요. 이 짜임이 오늘까지 이어져요.</p><p>발전과 송전은 발전(power) 이야기에서 더 다뤄요.</p>`,
       r:`집에 닿기까지 전압을 여러 번 낮춰요. 동네 전봇대 위의 통도 변압기예요.`,legend:EX,
       scene:S=>{ const X=[-290,-150,-10,130,270], B=[part("chip","g0",X[0],0,{icon:"gear",m:"sun",w:84,d:84}),part("hub","g1",X[1],0,{icon:"bolt",m:"sun",w:70,d:60,h:30}),part("edge","g2",X[2],0,{w:60,d:50,h:90,m:"sun"}),part("hub","g3",X[3],0,{icon:"bolt",m:"sun",w:70,d:60,h:30}),part("tower","g4",X[4],0,{w:80,d:70,h:90})], N=["발전","올리기","보내기","내리기","집"]; return {B,L:B.map((b,i)=>(i%2?under:above)(b,N[i],{tone:"mute"})),W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:go2(1.6,"sun",2)})),V:[[-290,-60,0],[270,60,120]]}; }}
    ]};
})();

const ERAWRAP=(()=>{
  const DEV=[["진공관","1904~1906년","유리관 속 진공에서 달군 실이 전자를 내보내 신호를 키워요. 크고 뜨겁고 깨지기 쉬웠어요."],["트랜지스터","1947년","벨 연구소에서 나왔어요. 진공관 일을 작고 덜 뜨거운 고체 조각이 해요."],["집적회로","1950년대 말","한 조각 위에 여러 부품을 함께 만든 것이에요. 지금의 칩이 이 길 끝에 있어요."]];
  const LN=[30,405,525,625,1080], dots=n=>n*n*(n>=1080?16/9:4/3), LNT=["1920년대 기계식 실험","1936년 영국 방송","1940년대 미국 방송","유럽의 방송 규격","오늘의 고화질"];
  const EV=[["모스의 전신",1844],["벨의 전화",1876],["마르코니의 대서양 무선",1901],["라디오 방송 시작",1920],["아르파넷(인터넷의 뿌리)",1969]], ORD=[3,0,4,1,2];
  const CITY=[["서울-부산",325],["서울-도쿄",1150],["서울-런던",8860],["서울-뉴욕",11050]];
  const letter=(d,t)=>d/400, sec=(d)=>({letter:d/400*86400,tele:78+120*Math.ceil(d/500),phone:d*1.5/200000+.1,net:d*1.5/200000+.03});
  const fmt=s=>s<.95?ms(s*1000):s<60?Math.round(s)+"초":s<3600?Math.round(s/60)+"분":s<86400?num1(s/3600)+"시간":num1(s/86400)+"일";
  const WORDS=[["전신 기사","직업","전신국에서 모스 키를 두드리고 소리로 읽던 사람이에요. 전보가 줄면서 일도 사라졌어요."],["전화 교환원","직업","손으로 선을 꽂아 통화를 이어 주던 사람이에요. 자동 교환기가 퍼지며 줄었어요."],["변사","직업","무성 영화 곁에서 이야기를 읽어 주던 사람이에요. 소리 영화가 나오자 사라졌어요."],["다이얼을 돌리다","말","회전 번호판을 돌리던 데서 나왔어요. 지금은 버튼을 눌러도 이 말을 써요."],["전보를 치다","말","키를 두드려 보냈다고 ‘치다’를 쓴다고 해요. 지금은 쓸 일이 드물어요."],["컷!","말","영화 필름을 자르고 이던 일에서 나온 말이에요. 디지털 편집에서도 그대로 써요."]];
  const MC={E:".",T:"-",A:".-",N:"-.",M:"--",I:"..",S:"...",O:"---"}, LET=Object.keys(MC), code=m=>[...m].map(c=>MC[c]).join(" "), units=m=>[...m].map(c=>[...MC[c]].map(x=>x==="."?1:3).reduce((a,b)=>a+b+1,-1)).reduce((a,b)=>a+b+3,-3);
  const chipOf=(i)=>[part("telegraph4Bulb","a",-200,0,{kind:"tube",glow:.8,w:56,d:56,h:130}),part("chip","b",0,0,{w:44,d:44,h:20,m:"sun"}),part("chip","c",200,0,{w:100,d:100,h:26,icon:"gear",m:"acc"})];
  const SORTED=[0,1,2,3,4].sort((a,b)=>EV[a][1]-EV[b][1]), pick=(S,i)=>{ if(S.prog>=5) return; if(i===SORTED[S.prog]){ S.prog++; S.bad=-1; } else S.bad=i; };
  return {id:"after-signal",title:"그 뒤에 이어진 길",sub:"전신과 전화가 낸 길 위에서 방송, 위성, 인터넷이 이어졌어요.",legend:EX,key:"진공관 트랜지스터 텔레비전 인터넷 위성 연표 전보 교환원 모스 부호 걸리는 시간",
    init:()=>({step:0,dv:0,ln:1,prog:0,bad:-1,ct:2,wd:0,msg:"",lt:0,show:0}), enter:S=>{ S.prog=0; S.bad=-1; S.msg=""; S.show=0; },
    acts:{q0:S=>pick(S,ORD[0]),q1:S=>pick(S,ORD[1]),q2:S=>pick(S,ORD[2]),q3:S=>pick(S,ORD[3]),q4:S=>pick(S,ORD[4]),redo:S=>{ S.prog=0; S.bad=-1; },
      add:S=>{ if(S.msg.length<4){ S.msg+=LET[S.lt]; S.show=0; } }, clear:S=>{ S.msg=""; S.show=0; }, reveal:S=>{ S.show=1; }},
    goals:[["진공관에서 칩까지",0],["텔레비전의 줄 수",1],["연표 맞추기",3],["걸리는 시간 비교",4],["사라진 직업과 남은 말",5],["내 모스 메시지",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["골라 본 것",DEV[S.dv][0],1],["때",DEV[S.dv][1],0]]; if(s===1) return [["화면의 줄",LN[S.ln]+"줄",0],["점의 수",big(dots(LN[S.ln]))+"개",1]]; if(s===2) return [["위성","1957년",0],["아르파넷","1969년",0]]; if(s===3) return [["맞힌 순서",S.prog+" / 5",1]];
      if(s===4){ const t=sec(CITY[S.ct][1]); return [["편지",fmt(t.letter),0],["인터넷",fmt(t.net),1]]; } if(s===5) return [["고른 것",WORDS[S.wd][0],0],["갈래",WORDS[S.wd][1],1]]; return [["만든 글자",S.msg.length+" / 4",0],["보내는 데 드는 칸",S.msg?units(S.msg)+"칸":"–",1]]; },
    steps:[
      {n:"칩의 길",k:"직접 해보기",h:"진공관에서 트랜지스터로",
       b:`<p>전신과 라디오가 쓰던 <b>진공관</b>은 신호를 키우는 부품이었어요. 이것이 작은 고체 조각, 곧 <b>트랜지스터</b>로 바뀌며 컴퓨터(computing)로 이어졌어요.</p>`,
       c:S=>ctl(picks("부품","dv",DEV.map(d=>d[0]),S.dv))+`<p>${DEV[S.dv][2]}</p>`,
       r:`1940년대 중반 초기 컴퓨터에는 진공관이 만 개 넘게 들어갔어요. 트랜지스터가 이를 바꿨어요.`,legend:"세 부품의 크기는 비교를 위해 그린 모습이에요.",
       scene:S=>{ const B=chipOf(); return {B,L:B.map((b,i)=>(i===S.dv?above:under)(b,DEV[i][0],{tone:i===S.dv?"sun":"mute"})),V:[[-250,-70,0],[250,70,140]]}; }},
      {n:"텔레비전",k:"직접 해보기",h:"그림을 몇 줄로 쪼개서 보낼까요?",legend:"점의 수는 가로세로 비율(4:3, 고화질은 16:9)로 어림했어요.",
       b:`<p>그림도 전파에 실려요. 화면을 가는 <b>줄</b>로 쪼개 하나씩 보내면 받는 쪽이 다시 이어 붙여요. 줄이 많을수록 또렷해요.</p>`,
       c:S=>ctl(picks("화면의 줄","ln",LN.map(n=>n+"줄"),S.ln))+`<p>${LNT[S.ln]}. 줄 수² × 화면 비율로 어림하면 점이 <b>${big(dots(LN[S.ln]))}개</b>예요.</p>`,
       r:`줄이 늘수록 한 번에 보낼 정보가 많아져서 더 넓은 길이 필요해요. 그래서 방송 규격이 따로 정해졌어요.`,
       scene:S=>{ const B=chart(LN.map(dots),{sp:100,w:70,d:70,unit:1,id:"tv",lag:0,tone:i=>i===S.ln?"sun":"acc"}).map((b,i)=>({...b,h:Math.max(8,(Math.log10(dots(LN[i]))-2.5)*52)})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,LN[i]+"줄",{tone:i===S.ln?"sun":"mute"})),V:[[-200,-40,0],[200,40,220]]}; }},
      {n:"위성과 망",k:"개념",h:"하늘과 땅의 길이 이어졌어요",
       b:`<p>1957년 첫 인공위성이 올랐고, 1969년에는 컴퓨터끼리 잇는 망(아르파넷)이 시작됐어요. 이것이 오늘의 <b>인터넷</b>으로 커졌어요.</p><p>자세한 이야기는 위성(sat)과 인터넷(net)에서 이어져요.</p>`,
       r:`전신 케이블이 깔린 바닷길을 따라 지금도 인터넷 광케이블이 깔려요.`,legend:EX,
       scene:S=>{ const g=part("globe","gl",0,-30,{w:100,d:100,h:140}), a=part("laptop","la",-250,60,{w:96,d:72,h:74}), b=part("phone","ph",250,60,{icon:"chat"}), e=part("edge","ed",0,150,{w:80,d:64,h:90}); return {B:[g,a,b,e],L:[above(g,"위성과 바다 밑 선",{tone:"mute"}),under(a,"컴퓨터"),under(b,"휴대폰"),under(e,"거점",{tone:"mute"})],W:[{...link(a,g),flow:go2(1.8,"sun",2)},{...link(g,b),flow:go2(1.8,"acc",2)}],V:[[-250,-60,0],[250,200,100]]}; }},
      {n:"연표",k:"직접 해보기",h:"일어난 순서대로 눌러요",
       b:`<p>다섯 사건을 <b>먼저 일어난 순서</b>대로 눌러요. 지난 장들에서 만난 일들이에요.</p>`,
       c:S=>ctl(`<div class="lb">먼저 일어난 일부터 눌러요</div><div class="picks">${[...ORD.map((e,j)=>["q"+j,EV[e][0],SORTED.indexOf(e)<S.prog]),["redo","처음으로",false]].map(([a,t,on])=>`<button type="button" data-act="${a}" aria-pressed="${on}">${t}</button>`).join("")}</div>`)+`<p>${S.prog>=5?"모두 맞혔어요! 전신에서 인터넷까지 125년 남짓 걸렸어요.":S.bad>=0?`<b>${EV[S.bad][0]}</b>보다 앞선 일이 있어요.`:S.prog?`${S.prog}개 맞혔어요. 다음은 무엇일까요?`:"가장 먼저 있었던 일을 눌러 보세요."}</p>`,
       r:`라디오 방송의 시작은 1920년 무렵으로 보는 것이 일반적이에요. 나라마다 첫 방송 날은 달라요.`,
       scene:S=>{ const sorted=[...EV.keys()].sort((a,b)=>EV[a][1]-EV[b][1]), B=sorted.map((e,i)=>part("pad","sl"+i,-260+i*130,0,{w:100,d:100,h:10,m:i<S.prog?"sun":"pad"})), L=B.map((b,i)=>i<S.prog?(i%2?under:above)(b,EV[sorted[i]][1]+"년",{tone:"ok"}):(i%2?under:above)(b,i+1+"번째",{tone:"mute"})), p=sorted.slice(0,S.prog).map((e,i)=>part("pack","ev"+e,-260+i*130,0,{w:50,d:40,h:30,m:"acc",z:10,text:String(EV[e][1]),fs:13})); return {B:[...B,...p],L,V:[[-260,-70,0],[260,70,40]]}; }},
      {n:"걸리는 시간",k:"직접 해보기",h:"편지, 전보, 전화, 인터넷",legend:"편지 하루 400km, 전보 중계 2분씩, 전화·인터넷은 직선의 1.5배 길로 어림했어요.",
       b:`<p>같은 소식이 가는 시간을 견줘 봐요. 멀수록 <b>편지는 며칠</b>이 걸려요.</p>`,
       c:S=>{ const t=sec(CITY[S.ct][1]); return ctl(picks("어디까지?","ct",CITY.map(c=>c[0]),S.ct))+`<p>편지 ${fmt(t.letter)}, 전보 ${fmt(t.tele)}, 전화 ${fmt(t.phone)}, 인터넷 ${fmt(t.net)}이 걸려요.</p>`; },
       r:`빛이 광섬유 속을 1초에 약 20만 km 간다고 어림했어요.`,
       scene:S=>{ const t=sec(CITY[S.ct][1]), v=[t.letter,t.tele,t.phone,t.net], N=["편지","전보","전화","인터넷"], B=v.map((s,i)=>part("bar","tm"+i,-210+i*140,0,{w:80,d:70,h:Math.max(6,(Math.log10(s)+2)*30),m:["card","violet","acc","sun"][i],grow:1})); return {B,L:B.map((b,i)=>above(b,`${N[i]} ${fmt(v[i])}`,{tone:i===3?"sun":"mute"})),V:[[-210,-60,0],[210,60,260]]}; }},
      {n:"남은 말",k:"직접 해보기",h:"사라진 직업과 말에 남은 자국",
       b:`<p>통신이 바뀌면서 어떤 <b>직업</b>은 사라졌고, 어떤 <b>말</b>은 그대로 남았어요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("무엇일까요?","wd",WORDS.map(w=>w[0]),S.wd))+`<p><b>${WORDS[S.wd][1]}</b>: ${WORDS[S.wd][2]}</p>`,
       r:`말은 쓰는 사람이 있는 한 남아요. 다이얼이 없는 휴대폰에서도 ‘전화를 건다’고 하잖아요.`,legend:EX,
       scene:S=>{ const w=S.wd, B=[[part("person","who",-120,0,{m:"acc",h:70}),part("mail","it",100,0,{w:70,d:30,h:44})],[part("person","who",-120,0,{m:"sun",h:70}),part("hub","it",100,0,{icon:"split"})],[part("person","who",-120,0,{m:"violet",h:70}),part("monitor","it",100,0,{icon:"play"})],[part("phone","who",-120,0,{icon:"loop"}),part("phone","it",100,0,{icon:"chat"})],[part("mail","who",-120,0,{w:70,d:30,h:44}),part("mail","it",100,0,{w:70,d:30,h:44,m:"sun"})],[part("telegraph4Film","who",-120,0,{kind:"strip",w:150,d:60,h:8,fn:4}),part("telegraph4Film","it",100,0,{kind:"strip",w:150,d:60,h:8,fn:3})]][w]; return {B,L:[above(B[0],WORDS[w][1]==="직업"?"하던 일":"옛 모습",{tone:"mute"}),above(B[1],WORDS[w][1]==="직업"?"사라졌거나 줄었어요":"말로 남았어요",{tone:"sun"})],W:[link(B[0],B[1])],V:[[-170,-70,0],[170,70,100]]}; }},
      {n:"내 모스",k:"직접 해보기",h:"짧은 모스 메시지를 만들고 풀어 봐요",legend:"점 1칸, 선 3칸, 글자 사이 3칸으로 센 값이에요.",
       b:`<p>글자를 골라 네 글자까지 메시지를 만들어요. 먼저 스스로 읽어 본 뒤 <b>풀어 보기</b>로 확인해요.</p>`,
       c:S=>ctl(picks("글자","lt",LET,S.lt)+`<div class="picks" style="margin-top:8px">${[["add","붙이기"],["clear","지우기"],["reveal","풀어 보기"]].map(([a,t])=>`<button type="button" data-act="${a}">${t}</button>`).join("")}</div>`)+`<p>${S.msg?`부호: <b>${code(S.msg).replace(/\./g,"·").replace(/-/g,"−")}</b>. <b>${units(S.msg)}칸</b>이 걸려요. ${S.show?`풀면 <b>${S.msg}</b>예요.`:"먼저 직접 읽어 보세요."}`:"글자를 골라 ‘붙이기’를 눌러요."}</p>`,
       r:`한글 모스 부호는 한참 뒤에 따로 만들어졌어요. 여기서는 영문 몇 글자만 썼어요.`,
       scene:S=>{ const u=8, tot=units(S.msg||"E")*1, parts=[]; let x=-(S.msg?units(S.msg):1)*u/2; [...S.msg].forEach((c,li)=>{ [...MC[c]].forEach((sy,k)=>{ const l=(sy==="."?1:3)*u; parts.push(part("bar","mk"+li+"_"+k,x+l/2,0,{w:l,d:26,h:16,m:sy==="."?"sun":"acc"})); x+=l+u; }); x+=2*u; }); const base=part("pad","bs",0,0,{w:Math.max(160,units(S.msg||"EE")*u+60),d:80,h:8}); return {B:[base,...parts.map(p=>({...p,z:8}))],L:[above(base,S.msg?(S.show?S.msg:"읽어 보세요"):"글자를 붙여요",{tone:S.show?"ok":"sun"})],V:[[-190,-60,0],[190,60,60]]}; }}
    ]};
})();
