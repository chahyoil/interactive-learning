"use strict";
/* ═════════ 3장 우연과 갈라짐: 전용 부품 ═════════ */
{
  // 개체(딱정벌레/작은 생물): 등 위에 대립유전자 점 두 개(a1, a2)와 선택적 글자(tag)
  ART.evo3Critter=(w,d,h,o)=>{
    const m=mat(o,"acc"), cx=w*.46, cy=d*.48, r=Math.min(w,d)*.35, bh=h*.46;
    let s=disc(cx,cy,0,r*1.12,"rgba(20,30,50,.18)",NOL);
    // 짧은 다리
    for(const dy of [-.22,.02,.24]){
      s+=line([[cx-r*.7,cy+d*dy,6],[cx-r*1.08,cy+d*dy,1]],"var(--outline)",2.2);
      s+=line([[cx+r*.55,cy+d*dy,6],[cx+r*.95,cy+d*dy,1]],"var(--outline)",2.2);
    }
    // 몸통과 머리
    s+=cyl(cx,cy,5,r,bh,m);
    s+=cyl(cx+r*.72,cy+r*.48,7,r*.44,bh*.68,MAT.navy);
    const [ex,ey]=P(cx+r*1.02,cy+r*.62,7+bh*.46);
    s+=`<circle class="n" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.6" style="fill:#fff"/><circle class="n" cx="${(ex+.6).toFixed(1)}" cy="${ey.toFixed(1)}" r="1.2" style="fill:#111"/>`;
    // 등 위 대립유전자 점 두 개
    if(o.a1) s+=disc(cx-r*.3,cy-r*.16,5+bh,r*.27,(MAT[o.a1]||MAT.sun)[1]);
    if(o.a2) s+=disc(cx+r*.24,cy+r*.2,5+bh,r*.27,(MAT[o.a2]||MAT.acc)[1]);
    if(o.tag) s+=word(o.tag,"S",cx,cy,5+bh+11,o.fs||14,"#1c2940");
    if(o.st==="bad") s+=ico("x","S",cx,cy,5+bh*.6,32,"#ff6b57",4);
    return s;
  };
  SIZE.evo3Critter=[64,58,54];

  // 서식지/섬: 물 테두리(water), 나무(trees), 도로(road), 생태 통로(bridge), 산맥(wall), 개체 점들(dots)
  ART.evo3Island=(w,d,h,o)=>{
    let s="", z0=0, lx=0, ly=0, lw=w, ld=d, lh=Math.max(10,h*.38);
    if(o.water){
      s+=cube(0,0,0,w,d,8,MAT.teal);
      z0=8; lx=w*.09; ly=d*.09; lw=w*.82; ld=d*.82; lh=Math.max(9,h*.34);
    }
    s+=cube(lx,ly,z0,lw,ld,Math.max(4,lh*.35),MAT.card);
    s+=cube(lx,ly,z0+Math.max(4,lh*.35),lw,ld,Math.max(6,lh*.65),mat(o,"green"));
    const topZ=z0+lh;
    // 도로(서식지 단절)
    if(o.road){
      const rw=lw*.18, rx=lx+(lw-rw)/2;
      s+=onT(rx,ly,rw,ld,topZ,"#4c5463");
      for(let i=0;i<5;i++) s+=line([[rx+rw/2,ly+ld*(.1+i*.2),topZ+.4],[rx+rw/2,ly+ld*(.18+i*.2),topZ+.4]],"#f8fafc",1.8);
      // 생태 통로
      const br=o.bridge||0;
      const ys=br===1?[.5]:br>=2?[.22,.5,.78]:[];
      for(const fy of ys){
        const by=ly+ld*fy-11;
        s+=cube(rx-10,by,topZ,rw+20,22,12,MAT.green);
        s+=onT(rx-8,by+3,rw+16,16,topZ+12,"#72c488");
      }
    }
    // 작은 나무 장식
    const tr=o.trees??2;
    const tpos=[[lx+lw*.14,ly+ld*.16],[lx+lw*.84,ly+ld*.16],[lx+lw*.14,ly+ld*.82]];
    for(let i=0;i<Math.min(tr,tpos.length);i++){
      const [tx,ty]=tpos[i];
      s+=cyl(tx,ty,topZ,3.2,11,MAT.card)+cyl(tx,ty,topZ+10,9.5,11,MAT.acc);
    }
    // 개체 점 배치
    const dots=o.dots||[];
    if(dots.length){
      const split=o.road?1:0;
      const items=[];
      if(split){
        const half=Math.ceil(dots.length/2);
        const putHalf=(arr,x0,span)=>{
          const cols=Math.max(2,Math.ceil(Math.sqrt(arr.length*1.1))), rows=Math.ceil(arr.length/cols);
          arr.forEach((c,i)=>{
            const gx=x0+(i%cols+.5)*span/cols, gy=ly+ld*.16+(Math.floor(i/cols)+.5)*ld*.68/rows;
            items.push([gx,gy,c]);
          });
        };
        putHalf(dots.slice(0,half),lx+lw*.06,lw*.32);
        putHalf(dots.slice(half),lx+lw*.62,lw*.32);
      } else {
        const cols=Math.max(2,Math.ceil(Math.sqrt(dots.length*lw/ld))), rows=Math.ceil(dots.length/cols);
        dots.forEach((c,i)=>{
          const gx=lx+lw*.12+(i%cols+.5)*lw*.76/cols, gy=ly+ld*.18+(Math.floor(i/cols)+.5)*ld*.66/rows;
          items.push([gx,gy,c]);
        });
      }
      items.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
      for(const [gx,gy,c] of items) s+=cyl(gx,gy,topZ,5.4,9.5,MAT[c]||MAT.sun);
    }
    // 가운데 산맥
    if(o.wall){
      const mx=lx+lw/2;
      s+=pg([[mx-20,ly+6,topZ],[mx,ly+6,topZ+46],[mx+20,ly+6,topZ]],MAT.navy[0]);
      s+=pg([[mx-20,ly+ld-6,topZ],[mx,ly+ld-6,topZ+46],[mx+20,ly+ld-6,topZ]],MAT.navy[1]);
      s+=pg([[mx,ly+6,topZ+46],[mx,ly+ld-6,topZ+46],[mx+20,ly+ld-6,topZ],[mx+20,ly+6,topZ]],MAT.navy[2]);
    }
    return s;
  };
  SIZE.evo3Island=[172,142,44];

  // 유리병(유전자 풀 / 병목): 좁은 목(neck), 안에 담긴 구슬 색 배열(cols)
  ART.evo3Bottle=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)*.44, bh=h*.58, sh=h*.14, nh=h*.24;
    const nr=Math.max(10,r*(o.neck??.44)), rx=r*RX, ry=r*RY, nrx=nr*RX, nry=nr*RY, q=v=>v.toFixed(1);
    const [a,b]=P(cx,cy,0);
    let s=disc(cx,cy,0,r,"rgba(150,185,225,.3)");
    // 안에 담긴 유전자 구슬
    const cols=o.cols||["sun","sun","acc","acc","violet","bad"];
    const lay=5, rad=Math.min(11,r*.3);
    const items=cols.map((c,i)=>{
      const lv=Math.floor(i/lay), k=i%lay, ang=k/lay*Math.PI*2+lv*.7, rr=k===0&&lv%2===0?0:r*.46;
      return [cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,3+lv*(rad*1.25),c];
    }).filter(it=>it[2]<bh-6).sort((u,v)=>(u[2]-v[2])||((u[0]+u[1])-(v[0]+v[1])));
    for(const [mx,my,mz,c] of items) s+=cyl(mx,my,mz,rad,rad*1.15,MAT[c]||MAT.sun);
    // 유리 몸통 + 어깨 + 목
    s+=`<path d="M${q(a-rx)} ${q(b-bh)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-bh)}L${q(a+nrx)} ${q(b-bh-sh)}V${q(b-bh-sh-nh)}A${q(nrx)} ${q(nry)} 0 0 1 ${q(a-nrx)} ${q(b-bh-sh-nh)}V${q(b-bh-sh)}Z" style="fill:rgba(165,205,240,.22)"/>`;
    s+=`<ellipse cx="${q(a)}" cy="${q(b-bh-sh-nh)}" rx="${q(nrx*1.12)}" ry="${q(nry*1.18)}" style="fill:rgba(255,255,255,.32)"/>`;
    s+=`<path class="i" d="M${q(a-rx*.72)} ${q(b-bh*.88)}V${q(b-bh*.15)}" style="fill:none;stroke:rgba(255,255,255,.72);stroke-width:3.8"/>`;
    return s;
  };
  SIZE.evo3Bottle=[110,110,146];
}

/* ═════════ 1. 유전자 비율은 왜 그대로일까 (HARDY) ═════════ */
const HARDY=(()=>{
  const MIX=[
    {name:"AA 50% · aa 50%",g0:[.5,0,.5],p:.5},
    {name:"모두 Aa 100%",g0:[0,1,0],p:.5},
    {name:"AA 60% · aa 40%",g0:[.6,0,.4],p:.6}
  ];
  const genG=(m,g)=>{ const x=MIX[m]; if(g===0) return x.g0; const p=x.p, q=1-p; return [p*p,2*p*q,q*q]; };
  const BRK=[
    {nm:"작은 무리",p:.65,aa:.455,msg:"개체가 적으면 뽑기 우연으로 A 비율이 50%에서 <b>65%</b> 등으로 흔들려요. 다음 레슨에서 자세히 봐요."},
    {nm:"선택",p:.57,aa:.49,msg:"aa가 절반만 살아남으면 다음 세대 A 비율이 50%에서 <b>57%</b>로 올라가요."},
    {nm:"이주",p:.60,aa:.48,msg:"AA뿐인 이웃 무리에서 20%가 들어오면 A 비율이 50%에서 <b>60%</b>로 바뀌어요."},
    {nm:"돌연변이",p:.49,aa:.50,msg:"아주 드물게 A가 a로 바뀌어 새 변이를 만들어요(분자 과정은 세포 앱과 이어져요)."},
    {nm:"골라 짝짓기",p:.50,aa:.25,msg:"비슷한 짝끼리 만나면 A 비율은 50% 그대로인데 <b>Aa만 50% → 25%</b>로 줄어요."}
  ];
  const RARE=[100,400,2500,10000,40000];
  const OBS=[
    {t:"AA 26 · Aa 48 · aa 26",v:[26,48,26],msg:"예상(25·50·25)과 거의 같아요. 이 유전자에는 뚜렷한 선택이나 짝 편향이 안 보여요."},
    {t:"AA 40 · Aa 20 · aa 40",v:[40,20,40],msg:"예상보다 <b>Aa가 크게 적어요.</b> 가까운 친척끼리 짝짓거나 두 무리가 섞여 있을 단서예요."},
    {t:"AA 15 · Aa 70 · aa 15",v:[15,70,15],msg:"예상보다 <b>Aa가 훨씬 많아요.</b> Aa가 환경에서 더 잘 살아남는 상황일 수 있어요."}
  ];
  return {
    id:"hardy",title:"유전자 비율은 왜 그대로일까",sub:"유전자가 섞여도 비율이 안 바뀌는 까닭과, 그 규칙이 깨지는 때를 살펴봐요.",legend:SIM,
    key:"하디 바인베르크 유전자 풀 빈도 평형 보인자 열성 p q",
    init:()=>({step:0,pa:60,initMix:0,gen:0,brk:0,obsAa:16,rare:3,obsCase:0}),
    enter:S=>{ S.gen=0; },
    changed:(S,k)=>{ if(k==="initMix") S.gen=0; },
    acts:{nextGen:S=>{ S.gen=S.gen>=4?0:S.gen+1; }},
    goals:[
      ["유전자 풀과 빈도의 뜻",0],
      ["칸 채우기로 자손 비율 세기",1],
      ["한 세대 만에 굳는 평형",2],
      ["평형이 깨지는 다섯 가지 까닭",3],
      ["겉모습에서 유전자 빈도 찾기",4],
      ["숨은 열성 유전자 수 어림",5],
      ["현실에서 기준선으로 쓰기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["개체 수","5마리",0],["유전자 수","10개",0],["A · a 빈도","0.6 · 0.4",1]];
      if(s===1){ const p=S.pa/100, q=1-p; return [["AA",Math.round(p*p*100)+"%",0],["Aa",Math.round(2*p*q*100)+"%",1],["aa",Math.round(q*q*100)+"%",0]]; }
      if(s===2){ const g=genG(S.initMix,S.gen), p=MIX[S.initMix].p; return [["세대",S.gen+"세대",0],["A 빈도",p.toFixed(2),0],["AA·Aa·aa",g.map(v=>Math.round(v*100)).join("·")+"%",1]]; }
      if(s===3){ const b=BRK[S.brk]; return [["원래 A 빈도","50%",0],["바뀐 A 빈도",Math.round(b.p*100)+"%",1],["Aa 비율",Math.round(b.aa*100)+"%",1]]; }
      if(s===4){ const q=Math.sqrt(S.obsAa/100), p=1-q; return [["a 빈도 q",q.toFixed(2),0],["A 빈도 p",p.toFixed(2),0],["숨은 Aa",Math.round(2*p*q*100)+"%",1]]; }
      if(s===5){ const N=RARE[S.rare], q=Math.sqrt(1/N), p=1-q, car=2*p*q; return [["aa 비율",`1 / ${num(N)}`,0],["a 빈도 q",(q*100).toFixed(q<.01?2:1)+"%",0],["숨은 Aa",`약 ${num(Math.round(1/car))}명 중 1명`,1]]; }
      return [["기준선(예상)","25 · 50 · 25",0],["실제 조사",OBS[S.obsCase].v.join(" · "),1]];
    },
    steps:[
      {n:"유전자 풀",k:"개념",h:"무리의 유전자를 한 통에 모아요",legend:EX,
       b:`<p>개체 하나는 유전자를 두 개씩 들고 살아요. 무리 전체의 유전자를 한 병에 모아 둔다고 상상해 봐요. 이걸 <b>유전자 풀</b>이라고 해요.</p><p>병 안에서 노란 A가 차지하는 비율이 <b>유전자 빈도</b>예요. 5마리면 유전자는 모두 10개예요.</p>`,
       r:`A가 6개, a가 4개면 A 빈도는 0.6(60%), a 빈도는 0.4(40%)예요. 둘을 더하면 언제나 1이에요.`,
       scene:()=>{
         const pad=part("pad","pd",-165,10,{w:250,d:180,h:8});
         const pairs=[["sun","sun","AA",-245,-35],["sun","sun","AA",-165,-35],["sun","acc","Aa",-85,-35],["sun","acc","Aa",-205,52],["acc","acc","aa",-125,52]];
         const cs=pairs.map(([a1,a2,tag,x,y],i)=>part("evo3Critter","c"+i,x,y,{z:8,m:a1==="acc"&&a2==="acc"?"acc":"sun",a1,a2,tag,fs:13}));
         const jar=part("evo3Bottle","jar",195,10,{w:122,d:122,h:156,neck:.44,cols:["sun","sun","sun","sun","sun","sun","acc","acc","acc","acc"]});
         return {B:[pad,...cs,jar],L:[under(pad,"무리 5마리 (유전자 10개)"),above(jar,"A 6개(60%) · a 4개(40%)",{tone:"sun"}),under(jar,"유전자 풀")],W:[{...link(pad,jar),flow:go2(1.7,"sun",2)}]};
       }},
      {n:"칸 채우기",k:"직접 해보기",h:"식보다 먼저 네 칸을 채워 봐요",
       b:`<p>엄마와 아빠 주머니에서 유전자를 하나씩 뽑아 짝지어요. 노란 A 비율을 바꿔 <b>네 칸의 넓이</b>가 어떻게 달라지는지 보세요.</p>`,
       c:S=>{ const p=S.pa/100, q=1-p, aa=Math.round(p*p*100), ab=Math.round(2*p*q*100), bb=Math.round(q*q*100);
         return ctl(range("주머니 속 A 비율","pa",S.pa,10,90,10,S.pa+"%","10%","90%"))+`<p>AA는 ${S.pa}%×${S.pa}% = <b>${aa}%</b>, Aa(두 칸)는 <b>${ab}%</b>, aa는 <b>${bb}%</b>예요. ${S.pa===50?"반반일 때 Aa가 가장 커져 50%가 돼요.":S.pa>50?"A가 많을수록 AA 칸이 넓어져요.":"a가 많을수록 aa 칸이 넓어져요."}</p>`; },
       r:`A 비율을 p, a 비율을 q로 적으면 네 칸은 p², pq, qp, q²예요. 다 더하면 늘 p² + 2pq + q² = 1이에요.`,
       scene:S=>{
         const p=S.pa/100, q=1-p, L=220, x0=-255, y0=-105, a=p*L, b=q*L;
         const sq=[["AA",0,0,a,a,"sun",p*p],["Aa",a,0,b,a,"acc",p*q],["aA",0,a,a,b,"acc",p*q],["aa",a,a,b,b,"",q*q]]
           .map(([id,dx,dy,ww,dd,tone,v])=>({id,x:x0+dx,y:y0+dy,z:0,w:ww,d:dd,h:22,tone,top:ww>78&&dd>48?`${id==="aA"?"Aa":id} ${Math.round(v*100)}%`:"",ts:16}));
         const bs=[["AA",p*p,"sun",110],["Aa",2*p*q,"acc",195],["aa",q*q,"steel",280]]
           .map(([id,v,m,cx])=>part("bar","b_"+id,cx,10,{w:52,d:52,h:Math.max(6,v*195),m,grow:1}));
         return {B:[...sq,...bs],L:[
           {id:"la",x:x0+a/2,y:y0+L,z:0,dy:28,text:`A ${S.pa}%`,tone:"sun"},
           {id:"lb",x:x0+L,y:y0+a+b/2,z:0,dy:28,text:`a ${100-S.pa}%`,tone:"mute"},
           above(bs[1],`Aa ${Math.round(2*p*q*100)}%`,{tone:"ok"}),
           under(bs[0],"AA"),under(bs[2],"aa")
         ],V:[[280,10,200]]};
       }},
      {n:"굳는 평형",k:"직접 해보기",h:"아무 일도 없으면 한 세대 만에 굳어요",
       b:`<p>처음 짝이 한쪽으로 몰려 있어도, 무작위로 짝짓기만 하면 어떻게 될까요? 세대를 넘겨 확인해 보세요.</p>`,
       c:S=>{ const g=genG(S.initMix,S.gen), p=MIX[S.initMix].p, [aa,ab,bb]=g.map(v=>Math.round(v*100));
         return ctl(picks("처음 무리 구성","initMix",MIX.map(x=>x.name),S.initMix)+GAP+act("nextGen",S.gen>=4?"처음으로":"다음 세대 낳기"))+`<p>${!S.gen?`A 빈도는 ${Math.round(p*100)}%예요. 한 세대만 넘겨 보세요.`:S.gen===1?`단 한 세대 만에 <b>${aa}% · ${ab}% · ${bb}%</b>가 됐어요. A 빈도는 ${Math.round(p*100)}% 그대로예요.`:`${S.gen}세대째인데 조금도 안 바뀌어요. <b>우성 A가 저절로 늘지 않아요.</b>`}</p>`; },
       r:`아무 진화 힘도 없을 때 유전자와 짝 비율이 그대로 유지되는 상태를 하디-바인베르크 평형이라고 해요.`,
       scene:S=>{
         const g=genG(S.initMix,S.gen), xs=[-195,0,195], tags=["AA","Aa","aa"], ms=["sun","acc","steel"], as=[["sun","sun"],["sun","acc"],["acc","acc"]];
         const B=[], L=[];
         g.forEach((v,i)=>{
           const b=part("bar","g"+i,xs[i],45,{w:74,d:64,h:Math.max(6,v*195),m:ms[i],grow:1});
           const cr=part("evo3Critter","cr"+i,xs[i],-95,{m:i===2?"acc":"sun",a1:as[i][0],a2:as[i][1],tag:tags[i],fs:13});
           B.push(cr,b);
           L.push(above(b,`${tags[i]} ${Math.round(v*100)}%`,{tone:i===1?"ok":i===0?"sun":"mute"}));
         });
         return {B,L,V:[[0,45,205]]};
       }},
      {n:"깨지는 까닭",k:"직접 해보기",h:"다섯 가지 중 하나만 생겨도 깨져요",legend:EX,
       b:`<p>평형(A 50%, Aa 50%)이 유지되려면 무리가 크고, 무작위로 짝짓고, 선택·이주·돌연변이가 없어야 해요. 하나씩 깨뜨려 보세요.</p>`,
       c:S=>ctl(picks("어떤 일이 생겼나요?","brk",BRK.map(x=>x.nm),S.brk))+`<p>${BRK[S.brk].msg}</p>`,
       r:`앞의 넷은 유전자 빈도(p) 자체를 바꾸고, 골라 짝짓기는 p는 둔 채 짝(AA·Aa·aa) 비율만 바꿔요.`,
       scene:S=>{
         const b=BRK[S.brk], p=b.p, ab=b.aa, aa=Math.max(0,p-ab/2), bb=Math.max(0,1-aa-ab);
         const left=part("evo3Island","isl",-225,0,{w:160,d:132,dots:["sun","sun","sun","sun","acc","acc","acc","acc"]});
         const mid=S.brk===0?part("evo3Bottle","md",-15,0,{w:84,d:84,h:118,neck:.24,cols:["sun","sun","sun","acc"]}):
                   S.brk===1?part("breaker","md",-15,0,{open:1}):
                   S.brk===2?part("evo3Critter","md",-15,0,{m:"sun",a1:"sun",a2:"sun",tag:"AA"}):
                   S.brk===3?part("chip","md",-15,0,{m:"bad",icon:"bolt"}):
                   part("safe","md",-15,0,{icon:"heart",m:"sun"});
         const bars3=[["AA",aa,"sun",135],["Aa",ab,"acc",210],["aa",bb,"steel",285]].map(([id,v,m,cx])=>part("bar","r"+id,cx,10,{w:50,d:50,h:Math.max(6,v*195),m,grow:1}));
         return {B:[left,mid,...bars3],L:[
           under(left,"원래 평형 (A 50%)"),
           above(mid,b.nm,{tone:"sun"}),
           above(bars3[1],`Aa ${Math.round(ab*100)}%`,{tone:S.brk===4?"bad":"ok"}),
           under(bars3[1],`바뀐 A ${Math.round(p*100)}%`)
         ],W:[{...link(left,mid),flow:go2(1.4,"sun",2)},{...link(mid,bars3[0]),arrow:1}],V:[[285,10,185]]};
       }},
      {n:"거꾸로 찾기",k:"직접 해보기",h:"겉모습만 보고 숨은 비율을 찾아요",
       b:`<p>A가 우성이면 AA와 Aa는 겉모습이 같아요. 그래도 <b>열성 모습(aa)의 비율</b>만 알면 숨은 유전자 비율을 거꾸로 계산할 수 있어요.</p>`,
       c:S=>{ const q=Math.sqrt(S.obsAa/100), p=1-q, aa=Math.round(p*p*100), ab=Math.round(2*p*q*100);
         return ctl(range("열성 모습(aa) 비율","obsAa",S.obsAa,1,64,1,S.obsAa+"%","1%","64%"))+`<p>q² = ${(S.obsAa/100).toFixed(2)}이므로 a 빈도 q = <b>${q.toFixed(2)}</b>예요. 겉으론 노란 무리 안에 AA <b>${aa}%</b>, 숨은 Aa <b>${ab}%</b>가 섞여 있어요.</p>`; },
       r:`이 거꾸로 계산은 무리가 하디-바인베르크 평형에 가까울 때 잘 맞아요.`,
       scene:S=>{
         const q=Math.sqrt(S.obsAa/100), p=1-q, nRec=Math.max(1,Math.round(S.obsAa/100*12));
         const dots=seq(12,i=>i<nRec?"acc":"sun");
         const isl=part("evo3Island","isl",-200,0,{w:176,d:146,dots});
         const bs=[["AA",p*p,"sun",45],["Aa",2*p*q,"violet",165],["aa",q*q,"acc",285]].map(([id,v,m,cx])=>part("bar","b"+id,cx,0,{w:64,d:58,h:Math.max(6,v*195),m,grow:1}));
         return {B:[isl,...bs],L:[
           under(isl,`겉모습: 초록 ${S.obsAa}%`),
           under(bs[0],`AA ${Math.round(p*p*100)}%`,{tone:"sun"}),
           above(bs[1],`숨은 Aa ${Math.round(2*p*q*100)}%`,{tone:"ok"}),
           under(bs[2],`aa ${S.obsAa}%`)
         ],W:[{...link(isl,bs[0]),arrow:1}],V:[[285,0,200]]};
       }},
      {n:"숨은 유전자",k:"직접 해보기",h:"드문 열성 유전자는 생각보다 많아요",
       b:`<p>열성 특징이 아주 드물어도, 한쪽에만 들고 있는 <b>보인자(Aa)</b>는 훨씬 많아요. 비율을 바꿔 두 수를 견줘 보세요.</p>`,
       c:S=>{ const N=RARE[S.rare], q=Math.sqrt(1/N), p=1-q, car=2*p*q, oneIn=Math.round(1/car), ratio=Math.round(car/(1/N));
         return ctl(picks("열성 모습(aa)이 나오는 비율","rare",RARE.map(n=>`${num(n)}명 중 1명`),S.rare))+`<p>겉으로 드러나는 사람은 ${num(N)}명 중 1명이지만, 숨겨 가진 Aa는 약 <b>${num(oneIn)}명 중 1명</b>이에요. 드러난 수의 약 <b>${num(ratio)}배</b>예요.</p>`; },
       r:`열성 유전자는 대부분 Aa 안에 숨어 있어서, 불리하더라도 자연 선택만으로 아주 천천히 줄어요.`,
       scene:S=>{
         const N=RARE[S.rare], q=Math.sqrt(1/N), p=1-q, ratio=Math.round(2*p/q);
         const cr=part("crowd","cr",-190,10,{w:160,d:132,n:16});
         const b1=part("bar","aa",75,10,{w:66,d:60,h:Math.max(8,180/Math.min(ratio,24)),m:"bad",grow:1});
         const b2=part("bar","ab",225,10,{w:66,d:60,h:185,m:"sun",grow:1});
         return {B:[cr,b1,b2],L:[
           under(cr,`전체 ${num(N)}명 중`),
           above(b1,"드러남 1명",{tone:"bad"}),
           under(b1,"aa"),
           above(b2,`숨은 Aa 약 ${num(ratio)}명`,{tone:"sun"}),
           under(b2,"보인자")
         ],W:[{...link(cr,b1),arrow:1}],V:[[225,10,195]]};
       }},
      {n:"기준선으로 쓰기",k:"직접 해보기",h:"현실에서 깨지기 때문에 쓸모 있어요",legend:"세 무리 모두 A 빈도는 50%라 평형 예상은 25 · 50 · 25마리예요.",
       b:`<p>현실 무리가 다섯 조건을 다 지키기는 어려워요. 대신 하디-바인베르크 계산은 <b>아무 힘도 없을 때의 기준선</b>이 돼요.</p>`,
       c:S=>ctl(picks("실제 조사한 100마리","obsCase",OBS.map(o=>o.t),S.obsCase))+`<p>${OBS[S.obsCase].msg}</p>`,
       r:`예상과 실제가 어긋나면 선택·이주·근친 교배 중 무엇이 작용하는지 찾는 실마리가 돼요.`,
       scene:S=>{
         const obs=OBS[S.obsCase].v, exp=[25,50,25], xs=[-220,0,220], tags=["AA","Aa","aa"];
         const B=[], L=[];
         for(let i=0;i<3;i++){
           const be=part("bar","e"+i,xs[i]-28,10,{w:44,d:48,h:exp[i]*2.5,m:"steel",grow:1});
           const diff=Math.abs(obs[i]-exp[i])>=10;
           const bo=part("bar","o"+i,xs[i]+28,10,{w:44,d:48,h:obs[i]*2.5,m:diff?(i===1&&S.obsCase===1?"bad":"sun"):"acc",grow:1});
           B.push(be,bo);
           L.push(above(bo,`실제 ${obs[i]}`,{tone:diff?"sun":"ok"}),under(be,`${tags[i]} 예상 ${exp[i]}`));
         }
         return {B,L,V:[[0,10,195]]};
       }}
    ]
  };
})();

/* ═════════ 2. 기존 KEEP["drift"]에 2단계 이어 붙이기 (6 → 8단계) ═════════ */
{
  // 이배체(2N개 대립유전자) 중립 고정 평균 세대(결판까지)
  const tabs=(N,p)=>-4*N*(p*Math.log(p)+(1-p)*Math.log(1-p));
  // 1개 새 유리 유전자(s)의 고정 확률(기무라 식)
  const fixProb=(N,s)=>s<=0?1/(2*N):(1-Math.exp(-2*s))/(1-Math.exp(-4*N*s));
  // 선택(s)과 우연(N)을 함께 넣은 6개 궤적(초기 p=0.2, 30세대)
  const sim6=memo((N,sPct)=>{
    const r=rng(N*97+sPct*31+7), s=sPct/100, M=2*N;
    return seq(6,()=>{
      let p=.2; const arr=[p];
      for(let g=0;g<30;g++){
        const ps=p*(1+s)/(1+p*s);
        let k=0; for(let i=0;i<M;i++) if(r()<ps) k++;
        p=k/M; arr.push(p);
      }
      return arr;
    });
  });

  more(KEEP["drift"],{
    init:{dp0:30,dn:30,dsn:20,dss:5},
    goals:[["처음 비율과 결판나는 세대",0],["선택과 우연의 힘겨루기",1]],
    steps:[
      {n:"굳는 확률",k:"직접 해보기",h:"처음 비율이 굳을 확률이에요",legend:SIM,
       b:`<p>선택이 없으면 끝까지 굳을 확률은 <b>처음 비율 그대로</b>예요. 무리가 클수록 결판이 오래 걸려요.</p>`,
       c:S=>{ const p=S.dp0/100, t=tabs(S.dn,p);
         return ctl(range("처음 노란 유전자 비율","dp0",S.dp0,10,90,10,S.dp0+"%","10%","90%")+range("무리 크기 N","dn",S.dn,10,200,10,S.dn+"마리","10마리","200마리"))+`<p>굳을 확률은 <b>${S.dp0}%</b>, 결판까지 평균 약 <b>${num(t)}세대</b>예요.</p>`; },
       r:`무리가 10배 크면 결판 세대도 약 10배 늘어나 다양성이 오래 남아요.`,
       hud:S=>{ const t=tabs(S.dn,S.dp0/100); return [["굳을 확률",S.dp0+"%",1],["결판까지 평균",`약 ${num(t)}세대`,1]]; },
       scene:S=>{
         const p=S.dp0/100, t=tabs(S.dn,p), nDots=Math.min(16,Math.max(4,Math.round(S.dn/12)));
         const nSun=Math.round(nDots*p), dots=seq(nDots,i=>i<nSun?"sun":"acc");
         const isl=part("evo3Island","disl",-215,0,{w:170,d:140,dots});
         const b1=part("bar","dp",30,0,{w:68,d:60,h:Math.max(10,p*185),m:"sun",grow:1});
         const b2=part("bar","dt",245,0,{w:68,d:60,h:Math.max(10,Math.min(190,t/560*185)),m:"acc",grow:1});
         return {B:[isl,b1,b2],L:[
           under(isl,`무리 ${S.dn}마리`),
           above(b1,`굳을 확률 ${S.dp0}%`,{tone:"sun"}),
           under(b2,`결판 약 ${num(t)}세대`,{tone:"ok"})
         ],W:[{...link(isl,b1),arrow:1}],V:[[245,0,195]]};
       }},
      {n:"선택 vs 우연",k:"직접 해보기",h:"선택과 우연 중 누가 더 셀까요?",legend:"20%에서 출발한 6개 무리를 30세대 동안 실제로 뽑아 그렸어요.",
       b:`<p>조금 유리한 유전자(선택 세기 s)라도 무리가 작으면 우연에 휩쓸려요. <b>무리 크기 N</b>과 <b>유리한 정도 s</b>를 함께 바꿔 보세요.</p>`,
       c:S=>{ const N=S.dsn, s=S.dss/100, ns=2*N*s, pf=fixProb(N,s);
         return ctl(range("무리 크기 N","dsn",S.dsn,10,200,10,S.dsn+"마리","작은 무리","큰 무리")+range("유리한 정도 s","dss",S.dss,0,10,1,S.dss+"%","0%(중립)","10%"))+`<p>${s===0?`선택이 없어 오직 우연뿐이에요. 1개가 굳을 확률은 ${(pf*100).toFixed(2)}%예요.`:ns<1?`2Ns = ${ns.toFixed(1)}로 1보다 작아요. <b>우연이 선택을 덮어</b> 선들이 제멋대로 흔들려요.`:ns<3?`2Ns = ${ns.toFixed(1)}로 둘이 팽팽해요. 새로 생긴 1개가 굳을 확률은 약 <b>${(pf*100).toFixed(1)}%</b>예요.`:`2Ns = ${ns.toFixed(1)}로 <b>자연 선택이 훨씬 세요.</b> 무리가 클수록 작은 장점도 놓치지 않아요.`}</p>`; },
       r:`보통 2Ns가 1보다 훨씬 작으면 우연이, 훨씬 크면 선택이 진화 방향을 이끌어요.`,
       hud:S=>{ const N=S.dsn, s=S.dss/100, ns=2*N*s, pf=fixProb(N,s); return [["2Ns (선택÷우연)",ns.toFixed(1),1],["우세한 힘",s===0||ns<1?"우연":ns<3?"팽팽함":"자연 선택",1],["1개가 굳을 확률",(pf*100).toFixed(pf<.01?2:1)+"%",0]]; },
       scene:S=>{
         const runs=sim6(S.dsn,S.dss);
         return {
           B:[{id:"bd",x:-225,y:-40,z:0,w:450,d:14,h:215}],
           W:[
             ...[50,110,170].map(z=>({p:[[-215,-25,z],[215,-25,z]],tone:"mute",over:1})),
             ...runs.map((r,k)=>({p:r.map((v,i)=>[-215+i*430/30,-25,10+v*195]),tone:["sun","acc","solid","bad","sun","acc"][k],over:1}))
           ],
           L:[
             {id:"l1",x:-225,y:-26,z:215,dy:-22,text:"100% 굳음",tone:"sun"},
             {id:"l2",x:-225,y:-26,z:50,dy:22,text:"20% 출발",tone:"mute"},
             {id:"l3",x:170,y:-20,z:0,dy:34,text:"30세대 →",tone:"mute"}
           ]
         };
       }}
    ]
  });
}

/* ═════════ 3. 오가는 유전자 (MIGRATE) ═════════ */
const MIGRATE=(()=>{
  const MS=[0,.02,.05,.1,.2];
  const HUM=[
    {nm:"배에 묻어 온 씨앗",way:"배·화물",eff:"새 유입·경쟁",msg:"화물과 신발에 묻어 먼 섬까지 씨앗이 건너가요. 오래 따로 살던 섬 식물이 외래종과 경쟁하거나 섞여요(섬 식물은 식물 앱과 이어져요)."},
    {nm:"양식장 탈출 물고기",way:"양식장·강",eff:"야생 비율 변화",msg:"양식장에서 키운 물고기가 강으로 빠져나가 야생 무리와 짝지으면, 야생에 맞던 유전자 조합이 흐려질 수 있어요."},
    {nm:"도로·운하가 이은 숲",way:"길·운하",eff:"재결합·섞임",msg:"막혀 있던 물길이나 숲이 이어지면, 따로 살던 가까운 무리가 다시 만나 유전자를 주고받아요."}
  ];
  // 5개 중립 유전자 자리에서 두 무리(N=30)가 40세대 동안 벌어지는 평균 차이(%p)
  const simBar=memo(wIdx=>{
    const m=[.15,.02,0][wIdx], r=rng(404+wIdx*17), N=30, M=2*N;
    const diffs=seq(5,()=>{
      let pa=.5, pb=.5;
      for(let g=0;g<40;g++){
        const ma=(1-m)*pa+m*pb, mb=(1-m)*pb+m*pa;
        let ka=0, kb=0;
        for(let i=0;i<M;i++){ if(r()<ma) ka++; if(r()<mb) kb++; }
        pa=ka/M; pb=kb/M;
      }
      return Math.round(Math.abs(pa-pb)*100);
    });
    return {diffs,avg:Math.round(mean(diffs))};
  });
  // 단절된 두 작은 숲(각 12마리, 6종류 유전자)의 25세대 뒤 남은 유전자 종류 수(20회 평균)
  const simCorr=memo(cIdx=>{
    const m=[0,.04,.15][cIdx], r=rng(707+cIdx*29);
    const vals=seq(20,()=>{
      let a=seq(12,i=>i%6), b=seq(12,i=>i%6);
      for(let g=0;g<25;g++){
        const na=seq(12,()=>{ const src=r()<m?b:a; return src[Math.floor(r()*src.length)]; });
        const nb=seq(12,()=>{ const src=r()<m?a:b; return src[Math.floor(r()*src.length)]; });
        a=na; b=nb;
      }
      return (new Set(a).size+new Set(b).size)/2;
    });
    return Math.round(mean(vals)*10)/10;
  });
  const locGreen=(sPct,mPct)=>{ const s=sPct/100, m=mPct/100; return Math.max(0,1-m*(1+s)/s); };
  const T6=["sun","acc","violet","bad","navy","teal"];
  return {
    id:"migrate",title:"오가는 유전자",sub:"개체가 무리를 오가며 유전자를 섞고, 길이 막히면 서로 달라져요.",legend:SIM,
    key:"유전자 흐름 이주 섬 육지 외래종 생태 통로 서식지 단편화",
    init:()=>({step:0,mIdx:2,gen:10,mTwo:5,hum:0,locS:10,locM:4,wall:1,corr:0}),
    goals:[
      ["이주가 유전자를 옮기는 과정",0],
      ["섬과 육지의 비율 변화",1],
      ["이주율과 닮아 가는 속도",2],
      ["사람이 옮겨 놓은 생물",3],
      ["유전자 흐름과 지역 선택",4],
      ["길이 막히면 차이가 쌓여요",5],
      ["생태 통로로 서식지 잇기",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["왼쪽 들판","노랑 80%",0],["오른쪽 들판","노랑 20%",0],["변화","서로 닮아 가요",1]];
      if(s===1){ const m=MS[S.mIdx], pi=.8-.6*Math.pow(1-m,S.gen); return [["육지 노랑","80%",0],["섬 노랑",Math.round(pi*100)+"%",1],["차이",Math.round((.8-pi)*100)+"%p",0]]; }
      if(s===2){ const m=S.mTwo/100, hf=Math.log(.5)/Math.log(1-2*m), d10=Math.round(80*Math.pow(1-2*m,10)); return [["차이 반감 세대",`약 ${hf.toFixed(1)}세대`,1],["10세대 뒤 차이",d10+"%p",1]]; }
      if(s===3){ const h=HUM[S.hum]; return [["이동 수단",h.way,0],["생기는 일",h.eff,1]]; }
      if(s===4){ const pg=locGreen(S.locS,S.locM); return [["우세한 힘",pg<=0?"이주(흐름)":pg<.5?"팽팽함":"지역 선택",1],["섬의 초록 비율",Math.round(pg*100)+"%",1]]; }
      if(s===5){ const b=simBar(S.wall); return [["이주율",["15%","2%","0%"][S.wall],0],["40세대 뒤 차이",b.avg+"%p",1]]; }
      const k=simCorr(S.corr); return [["숲당 남은 유전자",`${k} / 6종류`,1],["고립 위험",["높음","보통","낮음"][S.corr],1]];
    },
    steps:[
      {n:"유전자 흐름",k:"개념",h:"개체가 옮겨 가면 유전자도 함께 가요",legend:EX,
       b:`<p>노란 딱정벌레가 많은 들판과 초록 딱정벌레가 많은 들판이 있어요. 몇 마리가 건너가 <b>새끼를 낳으면</b> 유전자도 함께 옮겨 가요.</p><p>이렇게 무리 사이로 유전자가 오가는 일을 <b>유전자 흐름</b>이라고 해요.</p>`,
       r:`잠깐 건너갔다 돌아오기만 하면 유전자 흐름이 아니에요. 옮겨 간 무리에서 자손을 남겨야 유전자가 섞여요.`,
       scene:()=>{
         const l=part("evo3Island","ml",-220,0,{dots:["sun","sun","sun","sun","sun","sun","sun","sun","acc","acc"]});
         const r=part("evo3Island","mr",220,0,{dots:["acc","acc","acc","acc","acc","acc","acc","acc","sun","sun"]});
         const c=part("evo3Critter","mc",0,-12,{m:"sun",a1:"sun",a2:"sun"});
         return {B:[l,c,r],L:[under(l,"왼쪽 들판 (노랑 80%)"),above(c,"이주해 자손 남김",{tone:"sun"}),under(r,"오른쪽 들판 (노랑 20%)")],W:[{...link(l,r,{off:-14}),flow:go2(1.6,"sun",2)},{...link(l,r,{off:18,back:1}),flow:go2(2.1,"green",1)}]};
       }},
      {n:"섬과 육지",k:"직접 해보기",h:"큰 육지가 작은 섬을 끌어당겨요",
       b:`<p>육지는 노랑 <b>80%</b>, 작은 섬은 <b>20%</b>예요. 세대마다 육지에서 일부가 건너와요.</p>`,
       c:S=>{ const m=MS[S.mIdx], pi=.8-.6*Math.pow(1-m,S.gen);
         return ctl(picks("이주율","mIdx",["0%","2%","5%","10%","20%"],S.mIdx)+GAP+range("지난 세대","gen",S.gen,0,40,2,S.gen+"세대","0세대","40세대"))+`<p>${!m?`건너오는 개체가 없어 섬은 <b>20% 그대로</b>예요.`:`섬의 노란 유전자가 <b>${Math.round(pi*100)}%</b>로 올라왔어요. 육지는 커서 거의 80% 그대로예요.`}</p>`; },
       r:`다음 섬 비율은 (1−m)×섬 + m×육지예요. 작은 쪽이 큰 쪽을 닮아 가요.`,
       scene:S=>{
         const m=MS[S.mIdx], pi=.8-.6*Math.pow(1-m,S.gen), nSun=Math.round(pi*10);
         const main=part("evo3Island","mn",-195,0,{w:194,d:152,dots:["sun","sun","sun","sun","sun","sun","sun","sun","acc","acc"]});
         const isl=part("evo3Island","is",195,0,{w:146,d:124,water:1,dots:seq(10,i=>i<nSun?"sun":"acc")});
         return {B:[main,isl],L:[
           above(main,"육지 80%",{tone:"sun"}),under(main,"큰 무리"),
           above(isl,`섬 ${Math.round(pi*100)}%`,{tone:pi>.55?"sun":"ok"}),under(isl,m?`이주율 ${Math.round(m*100)}%`:"이주 없음")
         ],W:[m?{...link(main,isl),flow:go2(Math.max(.7,2.4-S.mIdx*.45),"sun",S.mIdx)}:{...link(main,isl),tone:"cut"}]};
       }},
      {n:"닮는 속도",k:"직접 해보기",h:"조금만 섞여도 꽤 빨리 닮아요",legend:"노랑 90%와 10%인 두 무리의 차이(80%p)가 세대마다 줄어드는 모습이에요.",
       b:`<p>크기가 같은 두 무리가 세대마다 똑같은 비율(m)로 개체를 맞바꿔요. 차이가 <b>절반으로 줄어드는</b> 데 몇 세대가 걸릴까요?</p>`,
       c:S=>{ const m=S.mTwo/100, hf=Math.log(.5)/Math.log(1-2*m), d10=Math.round(80*Math.pow(1-2*m,10));
         return ctl(range("맞바꾸는 비율 m","mTwo",S.mTwo,1,25,1,S.mTwo+"%","1%","25%"))+`<p>세대마다 ${S.mTwo}%씩만 오가도 차이가 반으로 주는 데 약 <b>${hf.toFixed(1)}세대</b>예요. 10세대 뒤에는 80%p에서 <b>${d10}%p</b>로 줄어요.</p>`; },
       r:`아주 적은 개체라도 세대마다 꾸준히 오가면, 두 무리가 유전적으로 따로 갈라지기 어려워요.`,
       scene:S=>{
         const m=S.mTwo/100, gs=[0,2,4,6,8,10,14,20], vals=gs.map(t=>80*Math.pow(1-2*m,t));
         const B=chart(vals,{sp:64,w:46,d:58,unit:2.2,id:"dg",tone:i=>vals[i]>40?"sun":"acc"});
         return {B,L:[
           above(B[0],"0세대 · 80%p",{tone:"sun"}),
           above(B[5],`10세대 · ${Math.round(vals[5])}%p`,{tone:"ok"}),
           under(B[7],`20세대 · ${Math.round(vals[7])}%p`)
         ],V:[[0,0,195]]};
       }},
      {n:"사람이 옮기면",k:"직접 해보기",h:"배와 길이 옛 장벽을 허물어요",legend:EX,
       b:`<p>바다나 산맥에 막혀 못 만나던 무리도, 사람의 이동을 따라 순식간에 섞이기도 해요. 상황을 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 상황인가요?","hum",HUM.map(x=>x.nm),S.hum))+`<p>${HUM[S.hum].msg}</p>`,
       r:`사람이 만든 이동은 자연의 이주보다 훨씬 먼 거리를 빠르게 건너뛰어, 원래 생태계 균형을 흔들 수 있어요.`,
       scene:S=>{
         const l=part("evo3Island","hl",-225,0,{w:156,d:132,dots:["sun","sun","sun","sun","bad","bad"]});
         const mid=S.hum===0?part("pack","hm",0,0,{w:62,d:54,h:44,m:"sun",text:"화물",fs:15}):
                   S.hum===1?part("bucket","hm",0,0,{w:84,d:84,h:96,n:7,max:10}):
                   part("pad","hm",0,0,{w:104,d:70,h:12,m:"steel",text:"도로",fs:15});
         const r=part("evo3Island","hr",225,0,{w:156,d:132,water:S.hum===0?1:0,dots:["acc","acc","acc","acc","sun","bad"]});
         return {B:[l,mid,r],L:[under(l,"원래 있던 곳"),above(mid,HUM[S.hum].way,{tone:"sun"}),under(r,S.hum===0?"먼 섬":"야생 서식지")],W:[{...link(l,mid),flow:go2(1.2,"bad",2)},{...link(mid,r),flow:go2(1.2,"bad",2),arrow:1}]};
       }},
      {n:"한 종으로 묶기",k:"직접 해보기",h:"유전자 흐름이 적응을 덮어요",
       b:`<p>섬에선 초록이 유리하지만(s), 육지에서 노란 개체가 계속 건너와요(m). 누가 이길까요?</p>`,
       c:S=>{ const pg=locGreen(S.locS,S.locM);
         return ctl(range("초록이 유리한 정도 s","locS",S.locS,2,25,1,S.locS+"%","약함","강함")+range("육지 노랑 이주율 m","locM",S.locM,0,20,1,S.locM+"%","0%","20%"))+`<p>${pg<=0?`이주(${S.locM}%)가 선택을 덮어 섬도 <b>육지와 같은 색</b>으로 남아요.`:pg<.5?`이주와 선택이 맞서 섬에 초록이 <b>${Math.round(pg*100)}%</b>만 남아요.`:`선택이 더 세서 섬이 초록 <b>${Math.round(pg*100)}%</b>로 달라졌어요.`}</p>`; },
       r:`유전자 흐름은 떨어진 무리를 닮게 묶어 한 종으로 붙잡아 둬요.`,
       scene:S=>{
         const pg=locGreen(S.locS,S.locM), ng=Math.round(pg*10);
         const main=part("evo3Island","lm",-220,0,{w:156,d:130,dots:seq(10,()=>"sun")});
         const isl=part("evo3Island","li",45,0,{w:160,d:132,water:1,dots:seq(10,i=>i<ng?"acc":"sun")});
         const bar=part("bar","lb",260,0,{w:66,d:58,h:Math.max(8,pg*185),m:pg>0?"acc":"sun",grow:1});
         return {B:[main,isl,bar],L:[
           above(main,"육지 (노랑 100%)"),
           above(isl,pg<=0?"흐름이 선택을 덮음":"섬 무리",{tone:pg<=0?"sun":"ok"}),
           under(bar,`섬 초록 ${Math.round(pg*100)}%`,{tone:pg>0?"ok":"mute"})
         ],W:[S.locM?{...link(main,isl),flow:go2(Math.max(.7,2.4-S.locM*.08),"sun",Math.min(4,Math.ceil(S.locM/5)))}:{...link(main,isl),tone:"cut"}],V:[[260,0,195]]};
       }},
      {n:"길이 막히면",k:"직접 해보기",h:"흐름이 끊겨야 따로 갈라져요",legend:"유전자 자리 5곳에서 40세대 동안 두 무리(각 30마리)의 차이를 모의실험했어요.",
       b:`<p>두 무리 사이의 길이 좁아지거나 막히면 어떻게 될까요? 40세대 동안 쌓이는 유전자 차이를 비교해 보세요.</p>`,
       c:S=>{ const b=simBar(S.wall);
         return ctl(picks("두 무리 사이의 길","wall",["활짝 열림 (15%)","좁은 길 (2%)","완전히 막힘 (0%)"],S.wall))+`<p>${S.wall===0?`40세대가 지나도 평균 차이가 <b>${b.avg}%p</b>뿐이에요. 계속 섞이니 한 무리처럼 움직여요.`:S.wall===1?`가끔만 오가니 차이가 <b>${b.avg}%p</b>쯤 벌어져요. 조금이라도 섞이면 완전히 갈라지긴 어려워요.`:`길이 끊기자 우연만으로도 차이가 <b>${b.avg}%p</b>까지 벌어졌어요. 이 차이가 오래 쌓이면 다른 종이 돼요.`}</p>`; },
       r:`유전자 흐름이 끊긴 뒤 새 종으로 갈라지는 과정은 ‘새로운 종이 생기면’ 레슨에서 이어서 봐요.`,
       scene:S=>{
         const b=simBar(S.wall);
         const l=part("evo3Island","wl",-210,-75,{w:152,d:114,dots:seq(8,i=>i<6?"sun":"acc")});
         const r=part("evo3Island","wr",210,-75,{w:152,d:114,dots:seq(8,i=>i<(S.wall===2?2:S.wall===1?4:6)?"sun":"acc")});
         const B=[l,r];
         if(S.wall===2) B.push(prism("wmt",[[-32,0],[32,0],[12,72],[0,94],[-14,68]],{y:-108,t:66,tone:"dark"}));
         const bs=chart(b.diffs,{y:100,sp:64,w:46,d:44,unit:1.5,id:"wd",tone:i=>b.diffs[i]>=35?"bad":b.diffs[i]>=18?"sun":"acc"});
         B.push(...bs);
         return {B,L:[
           above(l,"왼쪽 무리"),above(r,"오른쪽 무리"),
           under(bs[2],`유전자 5곳 평균 차이 ${b.avg}%p`,{tone:S.wall===2?"bad":"ok"})
         ],W:[S.wall===2?{...link(l,r),tone:"cut"}:{...link(l,r),flow:go2(S.wall?2.3:1.1,"sun",S.wall?1:3)}],V:[[0,-80,100],[0,115,130]]};
       }},
      {n:"끊긴 서식지",k:"직접 해보기",h:"생태 통로가 유전자 흐름을 되살려요",legend:"각 12마리인 두 숲(처음 6종류 유전자)을 25세대 돌려 20회 평균을 구했어요.",
       b:`<p>큰 도로가 숲을 둘로 나누면 동물이 못 건너가 <b>작은 무리끼리 고립</b>돼요. 생태 통로를 놓아 변화를 보세요.</p>`,
       c:S=>{ const k=simCorr(S.corr);
         return ctl(picks("도로 위 생태 통로","corr",["없음 (단절)","통로 1곳","통로 3곳"],S.corr))+`<p>${S.corr===0?`숲마다 12마리뿐이라 우연으로 유전자가 빠져 평균 <b>${k}종류</b>만 남아요.`:S.corr===1?`가끔만 건너가도 옆 숲에서 빠진 유전자를 채워 평균 <b>${k}종류</b>가 남아요.`:`두 숲이 하나의 큰 무리처럼 이어져 평균 <b>${k}종류</b>를 지켜요.`}</p>`; },
       r:`고속도로 위 육교형 생태 통로는 동물의 안전뿐 아니라 무리의 유전자 흐름을 이어 주는 길이에요.`,
       scene:S=>{
         const k=simCorr(S.corr), kept=Math.max(2,Math.round(k));
         const leftDots=seq(8,i=>T6[i%kept]), rightDots=seq(8,i=>T6[(i+1)%kept]);
         const f=part("evo3Island","fr",0,0,{w:350,d:196,road:1,bridge:S.corr,trees:3,dots:[...leftDots,...rightDots]});
         return {B:[f],L:[
           above(f,S.corr?`생태 통로 ${S.corr===1?"1곳":"3곳"} 연결`:"도로로 서식지 단절",{tone:S.corr?"ok":"bad",dy:-36}),
           under(f,`숲당 남은 유전자 평균 ${k} / 6종류`,{tone:S.corr?"sun":"bad"})
         ]};
       }}
    ]
  };
})();

/* ═════════ 4. 병목과 처음 몇 마리 (BOTTLE) ═════════ */
const BOTTLE=(()=>{
  const T6=["sun","acc","violet","bad","navy","teal"];
  // 원래 무리(20알): 노랑 7, 초록 5, 보라 3, 빨강 2, 남색 2, 청록 1
  const JAR20=[...seq(7,()=>0),...seq(5,()=>1),...seq(3,()=>2),...seq(2,()=>3),...seq(2,()=>4),5];
  const pour=(k,no)=>{ const r=rng(113+k*23+no*41); return seq(k,()=>JAR20[Math.floor(r()*JAR20.length)]); };
  // 창시자 뽑기: 육지 보라(violet) 10%
  const sail=(n,sd)=>{ const r=rng(311+n*17+sd*53); return seq(n,()=>r()<.1?1:0); };
  const EXS=[
    {nm:"북방코끼리물범",why:"남획 뒤 병목",msg:"19세기 말 사냥으로 <b>100마리 미만 수준</b>까지 줄었던 것으로 추정돼요. 보호 뒤 오늘날 <b>수십만 마리 규모</b>로 늘었지만, 유전적 다양성은 여전히 매우 낮아요.",end:["sun","sun","sun","sun","sun","acc","sun","sun"]},
    {nm:"치타",why:"오랜 옛날 병목",msg:"치타는 오랜 옛날 큰 병목을 겪어 개체끼리 유전자가 매우 비슷해요. 서로 다른 치타 사이에 피부 이식을 해도 <b>거부 반응이 드물 정도</b>로 알려져 있어요.",end:["sun","sun","sun","sun","sun","sun","card","sun"]},
    {nm:"섬의 작은 새 무리",why:"소수 정착(창시자)",msg:"폭풍에 실려 몇 마리만 먼 섬에 닿아 번식하면 창시자 효과가 일어나요. 육지에서 드문 깃털 색이나 노래 특징이 섬에 흔해지기도 해요.",end:["violet","violet","violet","violet","sun","sun","violet","sun"]}
  ];
  const CONS=[
    {nm:"한 곳에서 수만 늘리기",div:"낮음",res:"취약",msg:"마릿수는 늘지만 유전자가 서로 비슷해요. 새 전염병에 약한 쪽만 남았다면 한꺼번에 큰 타격을 입어요."},
    {nm:"서식지 잇기 · 유전자 교류",div:"높아짐",res:"강해짐",msg:"떨어져 살던 무리의 유전자가 섞여 다양성이 커져요. 병이나 기후 변화를 견디는 개체가 있을 가능성이 높아져요."},
    {nm:"짝 고르기(계보 관리)",div:"유지됨",res:"보통~양호",msg:"복원 사업에서는 가까운 친척끼리 짝짓지 않게 계보를 관리해, 남아 있는 다양성을 최대한 지켜요."}
  ];
  return {
    id:"bottle",title:"병목과 처음 몇 마리",sub:"수가 뚝 떨어지거나 몇 마리가 새 땅에 자리 잡으면 유전적 다양성이 크게 줄어요.",legend:SIM,
    key:"병목 효과 창시자 효과 유전적 다양성 치타 북방코끼리물범 유효 집단 크기 보전",
    init:()=>({step:0,surv:4,drawNo:0,fnd:4,fseed:0,exCase:0,bnN:10,bnT:5,lowN:10,cons:0}),
    acts:{pour:S=>{ S.drawNo++; },sail:S=>{ S.fseed++; }},
    goals:[
      ["병목 효과의 뜻",0],
      ["적게 뽑을수록 사라지는 유전자",1],
      ["창시자 효과와 비율 쏠림",2],
      ["야생동물의 실제 사례",3],
      ["크기와 기간에 따른 다양성 계산",4],
      ["다시 늘어도 남는 유효 크기 흔적",5],
      ["보전에서 유전적 다양성의 뜻",6]
    ],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["원래 무리","6가지 유전자",0],["병목 통과","소수만 생존",1],["회복 뒤","종류가 줄어요",1]];
      if(s===1){ const d=pour(S.surv,S.drawNo), k=new Set(d).size; return [["통과한 수",S.surv+"마리",0],["남은 종류",`${k} / 6가지`,1]]; }
      if(s===2){ const d=sail(S.fnd,S.fseed), pf=mean(d); return [["육지 보라","10%",0],["새 섬 보라",Math.round(pf*100)+"%",1]]; }
      if(s===3){ const e=EXS[S.exCase]; return [["사례",e.nm,0],["원인",e.why,1]]; }
      if(s===4){ const rem=Math.pow(1-1/(2*S.bnN),S.bnT); return [["한 세대 손실",(100/(2*S.bnN)).toFixed(1)+"%",0],["남은 다양성",(rem*100).toFixed(1)+"%",1]]; }
      if(s===5){ const avg=(4000+S.lowN)/5, ne=5/(4/1000+1/S.lowN); return [["단순 평균",num(avg)+"마리",0],["유효 집단 크기",`약 ${num(ne)}마리`,1]]; }
      const c=CONS[S.cons]; return [["유전적 다양성",c.div,1],["새 병 대응력",c.res,1]];
    },
    steps:[
      {n:"좁은 병목",k:"개념",h:"병의 좁은 목을 빠져나온 소수만 남아요",legend:EX,
       b:`<p>색색 구슬이 든 병을 기울여 몇 알만 쏟아냈다고 해 봐요. <b>좁은 병목</b>을 나온 소수만 다음 세대의 조상이 돼요.</p><p>재난이나 남획으로 수가 갑자기 크게 줄어드는 일을 <b>병목 효과</b>라고 해요.</p>`,
       r:`누가 살아남을지는 대개 우연이에요. 나중에 수가 다시 불어나도 병 안에 남기고 온 유전자 색은 돌아오지 않아요.`,
       scene:()=>{
         const jar=part("evo3Bottle","bj",-220,0,{w:116,d:116,h:150,neck:.24,cols:JAR20.map(i=>T6[i])});
         const mid=part("pad","bp",5,10,{w:110,d:92,h:8});
         const out=["sun","sun","acc"].map((c,i)=>part("evo3Critter","bo"+i,-22+i*28,10+(i%2?14:-14),{z:8,w:42,d:38,h:36,m:c,a1:c,a2:c}));
         const isl=part("evo3Island","bi",225,0,{w:156,d:132,dots:["sun","sun","sun","sun","sun","sun","acc","acc","acc"]});
         return {B:[jar,mid,...out,isl],L:[above(jar,"원래 무리 (6가지)"),above(mid,"소수만 생존",{tone:"bad",dy:-56}),under(isl,"다시 늘어도 2가지만")],W:[{...link(jar,mid),flow:go2(1.7,"sun",1)},{...link(mid,isl),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"직접 뽑기",k:"직접 해보기",h:"드문 유전자부터 먼저 사라져요",legend:"노랑 35%, 초록 25%, 보라 15%, 빨강 10%, 남색 10%, 청록 5% 비율에서 뽑아요.",
       b:`<p>원래 무리에는 6가지 유전자가 섞여 있어요. 살아남는 수를 정하고 병목을 통과시켜 보세요.</p>`,
       c:S=>{ const d=pour(S.surv,S.drawNo), k=new Set(d).size;
         return ctl(pickN("통과하는 수","surv",[2,4,8,16],S.surv,"마리")+GAP+act("pour","다시 통과시키기"))+`<p>${S.surv}마리가 남아 6가지 중 <b>${k}가지</b>만 살아남았어요. ${k<6?`사라진 ${6-k}가지는 수가 늘어도 돌아오지 않아요.`:"운 좋게 6가지가 모두 남았지만, 비율은 처음과 달라졌어요."}</p>`; },
       r:`원래 드물었던 청록(5%) 같은 유전자는 좁은 병목을 지나며 가장 먼저 빠지기 쉬워요.`,
       scene:S=>{
         const d=pour(S.surv,S.drawNo), k=new Set(d).size;
         const jar=part("evo3Bottle","bj",-205,0,{w:116,d:116,h:150,neck:.17+Math.log2(S.surv)*.06,cols:JAR20.map(i=>T6[i])});
         const tray=part("pad","bt",120,0,{w:270,d:176,h:8});
         const cols=4, bs=d.map((c,i)=>part("bar","m"+i,32+(i%cols)*58,-58+Math.floor(i/cols)*44,{z:8,w:36,d:32,h:28,m:T6[c],delay:i*18}));
         return {B:[jar,tray,...bs],L:[under(jar,"원래 6가지"),above(tray,`${k} / 6가지 살아남음`,{tone:k<4?"bad":"sun"}),under(tray,`${S.surv}마리 통과`)],W:[{...link(jar,tray),arrow:1}]};
       }},
      {n:"창시자 효과",k:"직접 해보기",h:"소수가 새 땅에 자리 잡아도 비율이 바뀌어요",legend:"육지의 보라 유전자는 10%예요. 새 섬 정착 무리를 무작위로 뽑아요.",
       b:`<p>큰 무리에서 <b>몇 마리</b>만 빈 섬에 자리 잡아 새 무리를 세우는 일을 <b>창시자 효과</b>라고 해요.</p>`,
       c:S=>{ const d=sail(S.fnd,S.fseed), pf=mean(d);
         return ctl(range("처음 도착한 수","fnd",S.fnd,2,20,2,S.fnd+"마리","2마리","20마리")+act("sail","다른 무리 보내기"))+`<p>육지 10%인 보라가 섬에선 <b>${Math.round(pf*100)}%</b>가 됐어요. ${pf>.18?"소수 안에 섞여 크게 불어났어요.":pf===0?"처음 무리에 없어 섬에선 빠졌어요.":"수가 많을수록 육지와 닮아요."}</p>`; },
       r:`섬 식물이 육지와 달라지는 까닭 중 하나예요(식물 앱과 이어져요).`,
       scene:S=>{
         const d=sail(S.fnd,S.fseed), pf=mean(d), nV=Math.round(pf*10);
         const main=part("evo3Island","fm",-215,0,{w:176,d:144,dots:seq(10,i=>i===0?"violet":"sun")});
         const mid=part("evo3Critter","fc",-5,-10,{m:pf>0?"violet":"sun",a1:pf>0?"violet":"sun",a2:"sun"});
         const isl=part("evo3Island","fi",205,0,{w:156,d:132,water:1,dots:seq(10,i=>i<nV?"violet":"sun")});
         return {B:[main,mid,isl],L:[
           under(main,"육지 (보라 10%)"),
           above(mid,`${S.fnd}마리 정착`,{tone:"sun"}),
           above(isl,`섬 보라 ${Math.round(pf*100)}%`,{tone:pf>.18?"bad":pf===0?"mute":"ok"}),
           under(isl,"새 섬 무리")
         ],W:[{...link(main,isl),flow:go2(1.5,"sun",1)}]};
       }},
      {n:"실제 이야기",k:"직접 해보기",h:"야생에서 일어난 병목과 창시자 사례",legend:"실제 개체 수와 시기는 연구마다 어림값이 달라 대략의 규모로 적었어요.",
       b:`<p>실제 야생동물에서도 좁은 병목이나 소수 정착으로 유전자 다양성이 크게 바뀐 사례가 알려져 있어요.</p>`,
       c:S=>ctl(picks("사례 고르기","exCase",EXS.map(e=>e.nm),S.exCase))+`<p>${EXS[S.exCase].msg}</p>`,
       r:`개체 수가 많아 보여도 과거에 병목을 겪었다면 유전적 다양성은 여전히 낮을 수 있어요.`,
       scene:S=>{
         const e=EXS[S.exCase];
         const a=part("evo3Island","ea",-225,0,{w:146,d:124,dots:["sun","acc","violet","bad","navy","teal"]});
         const b=S.exCase===2?part("evo3Critter","eb",0,0,{m:"violet",a1:"violet",a2:"sun"}):part("evo3Bottle","eb",0,0,{w:92,d:92,h:126,neck:.2,cols:["sun","sun","acc"]});
         const c=part("evo3Island","ec",225,0,{w:152,d:128,water:S.exCase===2?1:0,dots:e.end});
         return {B:[a,b,c],L:[under(a,"옛 무리 (다양함)"),above(b,e.why,{tone:"bad"}),under(c,`오늘날 ${e.nm}`)],W:[{...link(a,b),flow:go2(1.5,"sun",1)},{...link(b,c),flow:go2(1.5,"bad",2)}]};
       }},
      {n:"다양성 계산",k:"직접 해보기",h:"적고 길수록 더 많이 잃어요",
       b:`<p>개체 수 N이면 세대마다 다양성의 <b>1 ÷ (2N)</b>을 우연으로 잃어요. 크기와 기간을 바꿔 보세요.</p>`,
       c:S=>{ const rem=Math.pow(1-1/(2*S.bnN),S.bnT);
         return ctl(range("병목 때 개체 수 N","bnN",S.bnN,5,100,5,S.bnN+"마리","5마리","100마리")+range("줄어든 채 지난 세대","bnT",S.bnT,1,20,1,S.bnT+"세대","1세대","20세대"))+`<p>남은 다양성은 <b>${(rem*100).toFixed(1)}%</b>예요. ${rem>.9?"드문 유전자는 먼저 빠져요.":rem>.6?"다양성이 눈에 띄게 줄어요.":"다양성이 크게 깎여 취약해요."}</p>`; },
       r:`남은 비율은 (1 − 1/2N)^t예요. 수(N)만큼 빠른 회복(t)도 중요해요.`,
       scene:S=>{
         const rem=Math.pow(1-1/(2*S.bnN),S.bnT), curve=seq(11,i=>Math.pow(1-1/(2*S.bnN),i*2));
         const b0=part("bar","b0",-210,10,{w:66,d:58,h:185,m:"acc",grow:1});
         const b1=part("bar","b1",-45,10,{w:66,d:58,h:Math.max(8,rem*185),m:rem<.6?"bad":"sun",grow:1});
         const mon=part("monitor","mon",175,10,{w:152,d:64,h:128,data:curve,st:rem<.6?"bad":rem<.85?"busy":"ok"});
         return {B:[b0,b1,mon],L:[
           above(b0,"처음 100%",{tone:"ok"}),under(b0,"병목 전"),
           above(b1,`남은 ${(rem*100).toFixed(1)}%`,{tone:rem<.6?"bad":"sun"}),under(b1,`${S.bnT}세대 뒤`),
           under(mon,"20세대 변화 곡선")
         ],W:[{...link(b0,b1),arrow:1}],V:[[0,10,195]]};
       }},
      {n:"다시 늘어도",k:"직접 해보기",h:"한 번 크게 줄면 오래 흔적이 남아요",legend:"5세대 크기(1,000 · 병목 · 1,000 · 1,000 · 1,000)의 단순 평균과 유효 집단 크기를 계산했어요.",
       b:`<p>5세대 중 딱 한 세대만 수가 크게 줄었다가 다시 1,000마리로 늘었어요. 유전자가 느끼는 <b>유효 집단 크기</b>는 얼마일까요?</p>`,
       c:S=>{ const avg=(4000+S.lowN)/5, ne=5/(4/1000+1/S.lowN);
         return ctl(range("줄어든 세대의 개체 수","lowN",S.lowN,5,500,5,S.lowN+"마리","5마리","500마리"))+`<p>단순 평균은 <b>${num(avg)}마리</b>지만, 유효 집단 크기는 약 <b>${num(ne)}마리</b>뿐이에요. ${S.lowN<=40?"가장 작았던 한 세대가 전체 다양성을 끌어내려요.":"줄어든 폭이 작을수록 유효 크기가 평균에 가까워요."}</p>`; },
       r:`유효 집단 크기는 조화평균이라 가장 작았던 세대에 크게 좌우돼요. 잃은 유전자가 돌연변이로 채워지려면 아주 오랜 세대가 걸려요.`,
       scene:S=>{
         const avg=(4000+S.lowN)/5, ne=5/(4/1000+1/S.lowN), gs=[1000,S.lowN,1000,1000,1000];
         const B=gs.map((v,i)=>part("bar","g"+i,-275+i*56,10,{w:42,d:48,h:Math.max(6,v/1000*175),m:i===1?"bad":"steel",grow:1}));
         const bNe=part("bar","ne",115,10,{w:62,d:54,h:Math.max(8,ne/1000*175),m:"sun",grow:1});
         const bAv=part("bar","av",265,10,{w:62,d:54,h:Math.max(8,avg/1000*175),m:"acc",grow:1});
         return {B:[...B,bNe,bAv],L:[
           above(B[1],`병목 ${S.lowN}`,{tone:"bad"}),under(B[2],"5세대 개체 수"),
           above(bNe,`유효 약 ${num(ne)}`,{tone:"sun"}),
           under(bAv,`단순 평균 ${num(avg)}`,{tone:"ok"})
         ],V:[[265,10,185]]};
       }},
      {n:"보전의 뜻",k:"직접 해보기",h:"마릿수만 늘리는 걸로는 부족해요",legend:EX,
       b:`<p>멸종 위기 동물을 지킬 때, 마릿수만큼 <b>유전적 다양성</b>을 지키는 일이 중요해요. 세 보전 전략을 견줘 보세요.</p>`,
       c:S=>ctl(picks("보전 전략","cons",CONS.map(x=>x.nm),S.cons))+`<p>${CONS[S.cons].msg}</p>`,
       r:`보전 생물학에서는 마릿수뿐 아니라 서식지 연결, 유효 집단 크기, 유전적 다양성을 함께 관리해요.`,
       scene:S=>{
         if(S.cons===0){
           const isl=part("evo3Island","ci",0,0,{w:220,d:168,dots:seq(12,()=>"sun")});
           return {B:[isl],L:[above(isl,"유전자가 모두 비슷해요",{tone:"bad"}),under(isl,"새 전염병에 취약")]};
         }
         if(S.cons===1){
           const l=part("evo3Island","cl",-195,0,{w:160,d:132,dots:["sun","sun","acc","violet","navy","teal"]});
           const r=part("evo3Island","cr",195,0,{w:160,d:132,dots:["acc","violet","bad","sun","teal","navy"]});
           return {B:[l,r],L:[under(l,"서식지 A"),above(r,"다양성 회복",{tone:"ok"}),under(r,"서식지 B")],W:[{...link(l,r),flow:go2(1.4,"green",2)}]};
         }
         const dr=part("drawers","cd",-190,0,{w:116,d:58,h:112,r:3,c:3,open:4,m:"card"});
         const isl=part("evo3Island","ci",140,0,{w:200,d:156,dots:["sun","acc","violet","bad","navy","teal","sun","acc","violet"]});
         return {B:[dr,isl],L:[under(dr,"계보 기록"),above(isl,"근친을 피해 다양성 유지",{tone:"ok"}),under(isl,"관리되는 무리")],W:[{...link(dr,isl),arrow:1}]};
       }}
    ]
  };
})();

/* ═════════ 5. 기존 KEEP["species"]에 3단계 이어 붙이기 (5 → 8단계) ═════════ */
{
  const MODES=[
    {nm:"이소적 (완전 분리)",bar:"뚜렷함",msg:"산맥·바다 같은 지리적 장벽이 무리를 둘로 나눠요. 유전자 흐름이 끊겨 따로 진화하는 가장 흔한 길이에요."},
    {nm:"주변적 (작은 섬)",bar:"작은 분리",msg:"큰 무리 가장자리에서 아주 적은 수가 새 섬 등에 떨어져 나와요. 창시자 효과와 새 환경이 함께 작용해요."},
    {nm:"인접적 (맞닿은 경계)",bar:"약함(경계)",msg:"장벽 없이 맞닿아 있지만 양쪽 환경이 달라요(예: 광산 토양과 일반 토양). 경계에서 조금 섞여도 양쪽이 달라져요."},
    {nm:"동소적 (같은 곳)",bar:"없음",msg:"같은 곳에 살면서도 먹는 식물이나 짝 취향이 갈려 따로 짝지어요. 곤충이나 호수 물고기에서 드물게 관찰돼요."}
  ];
  const BARS=[
    {nm:"① 사는 곳·때",kind:"짝짓기 전",res:"못 만남",msg:"같은 지역에 살아도 물가와 숲속처럼 자리가 다르거나 번식 철이 어긋나 아예 만나지 않아요."},
    {nm:"② 노래·색",kind:"짝짓기 전",res:"짝 거부",msg:"만나더라도 짝을 부르는 노래·춤·색이 달라 서로를 짝으로 알아보지 못해요."},
    {nm:"③ 수정 불가",kind:"짝짓기 전",res:"수정 실패",msg:"짝짓기를 해도 정자와 난자가 만나 수정되지 않아요. 물에 알을 뿌리는 생물에서 중요해요."},
    {nm:"④ 자손 번식 불가",kind:"짝짓기 뒤",res:"대가 끊김",msg:"노새처럼 새끼가 태어나더라도 건강히 못 자라거나 새끼를 못 낳아 대가 끊겨요."}
  ];
  const HYBS=[
    {nm:"잡종대",flow:"경계에서 일부",msg:"두 종의 영역이 맞닿은 좁은 띠(잡종대)에서 잡종이 태어나요. 잡종이 불리하면 경계가 유지되고, 잘 살면 다시 합쳐지기도 해요."},
    {nm:"고리종",flow:"이웃끼리만",msg:"산맥이나 바다를 빙 둘러 퍼진 무리는 이웃끼리는 짝짓지만, 한 바퀴 돌아 만난 양 끝 무리는 너무 달라 섞이지 못해요."},
    {nm:"드문 교잡",flow:"아주 드물게",msg:"북극곰과 회색곰, 일부 까마귀·오리처럼 다른 종으로 불러도 서식지가 겹치면 드물게 새끼를 낳아 유전자가 조금 건너가요."}
  ];

  more(KEEP["species"],{
    init:{smode:0,sbar:0,shyb:0},
    goals:[["종이 갈라지는 네 가지 길",0],["짝짓기가 막히는 순서",1],["경계가 흐리고 섞이는 종",2]],
    steps:[
      {n:"갈라지는 네 길",k:"직접 해보기",h:"종이 갈라지는 길은 네 가지예요",legend:EX,
       b:`<p>산맥이 가로막는 것만이 유일한 길은 아니에요. 두 무리가 놓인 자리에 따라 종이 갈라지는 길을 넷으로 나눠요.</p>`,
       c:S=>ctl(picks("갈라지는 방식","smode",MODES.map(m=>m.nm),S.smode))+`<p>${MODES[S.smode].msg}</p>`,
       r:`유전자 흐름이 완전히 끊긴 이소적 분화가 가장 일어나기 쉽고, 같은 곳에서 갈라지는 동소적 분화는 조건이 까다로워요.`,
       hud:S=>[["방식",MODES[S.smode].nm.split(" ")[0],1],["지리적 장벽",MODES[S.smode].bar,0]],
       scene:S=>{
         if(S.smode===0){
           const l=part("evo3Island","sl",-205,0,{w:154,d:130,dots:seq(8,()=>"sun")});
           const r=part("evo3Island","sr",205,0,{w:154,d:130,dots:seq(8,()=>"acc")});
           const mt=prism("smt",[[-36,0],[36,0],[14,84],[0,108],[-16,78]],{y:-44,t:88,tone:"dark"});
           return {B:[l,mt,r],L:[under(l,"무리 A"),above(mt,"지리적 장벽",{tone:"bad"}),under(r,"무리 B")]};
         }
         if(S.smode===1){
           const l=part("evo3Island","sl",-135,0,{w:200,d:156,dots:seq(12,()=>"sun")});
           const r=part("evo3Island","sr",210,15,{w:116,d:98,water:1,dots:["violet","violet","violet","sun"]});
           return {B:[l,r],L:[under(l,"큰 원래 무리"),above(r,"가장자리 소수",{tone:"sun"}),under(r,"작은 섬")],W:[{...link(l,r),flow:go2(2.2,"sun",1)}]};
         }
         if(S.smode===2){
           const l=part("evo3Island","sl",-100,0,{w:170,d:140,m:"card",dots:seq(8,()=>"sun")});
           const r=part("evo3Island","sr",100,0,{w:170,d:140,m:"green",dots:seq(8,()=>"acc")});
           return {B:[l,r],L:[above(l,"환경 A",{tone:"sun"}),above(r,"환경 B",{tone:"ok"}),under(r,"맞닿은 경계")],W:[{...link(l,r),flow:go2(2.5,"sun",1)}]};
         }
         const big=part("evo3Island","sb",0,0,{w:250,d:176,dots:["sun","sun","sun","sun","sun","sun","violet","violet","violet","violet","violet","violet"]});
         return {B:[big],L:[above(big,"같은 서식지 안에서 취향 분리",{tone:"sun"}),under(big,"노랑 무리 · 보라 무리")]};
       }},
      {n:"막히는 순서",k:"직접 해보기",h:"짝짓기 전과 뒤, 여러 관문에서 막혀요",legend:EX,
       b:`<p>두 무리가 다시 만나도 자손이 이어지기까지 여러 관문이 있어요. <b>짝짓기 전</b>과 <b>짝짓기 뒤</b> 장벽을 눌러 보세요.</p>`,
       c:S=>ctl(picks("어디서 막히나요?","sbar",BARS.map(x=>x.nm),S.sbar))+`<p>${BARS[S.sbar].msg}</p>`,
       r:`보통 짝짓기 전 장벽이 생기면 헛된 번식 비용이 줄어요. 여러 장벽이 차곡차곡 겹쳐 두 종이 완전히 갈라져요.`,
       hud:S=>[["장벽 종류",BARS[S.sbar].kind,1],["결과",BARS[S.sbar].res,1]],
       scene:S=>{
         const xs=[-245,-80,85,250], tags=["만남","구애","수정","자손 번식"];
         const gs=xs.map((x,i)=>part("breaker","bg"+i,x,0,{w:64,d:38,h:88,open:i===S.sbar?1:i>S.sbar?2:0}));
         const B=[...gs], L=[], W=[];
         gs.forEach((g,i)=>{
           L.push((i%2?under:above)(g,i===S.sbar?`${tags[i]} 막힘`:tags[i],{tone:i===S.sbar?"bad":i<S.sbar?"ok":"mute"}));
           if(i>0) W.push(i<=S.sbar?{...link(gs[i-1],g),flow:go2(1.2,"green",1)}:{...link(gs[i-1],g),tone:"cut"});
         });
         return {B,L,W};
       }},
      {n:"섞이는 종",k:"직접 해보기",h:"종의 경계는 칼로 자른 선이 아니에요",legend:EX,
       b:`<p>종 분화는 아주 오래 걸리는 과정이에요. 그래서 자연에는 아직 갈라지는 중이거나 <b>가끔 섞이는 종</b>도 많아요.</p>`,
       c:S=>ctl(picks("경계가 흐린 예","shyb",HYBS.map(x=>x.nm),S.shyb))+`<p>${HYBS[S.shyb].msg}</p>`,
       r:`‘한 종인가 다른 종인가’는 딱딱한 상자가 아니라, 계속 갈라지고 이어지는 흐름을 이해하기 쉽게 나눈 이름이에요.`,
       hud:S=>[["현상",HYBS[S.shyb].nm,1],["유전자 흐름",HYBS[S.shyb].flow,0]],
       scene:S=>{
         if(S.shyb===0){
           const l=part("evo3Island","hl",-220,0,{w:152,d:128,dots:seq(8,()=>"sun")});
           const m=part("pad","hm",0,0,{w:92,d:128,h:14,m:"sun"});
           const hc=part("evo3Critter","hc",0,0,{z:14,m:"acc",a1:"sun",a2:"acc"});
           const r=part("evo3Island","hr",220,0,{w:152,d:128,dots:seq(8,()=>"acc")});
           return {B:[l,m,hc,r],L:[under(l,"종 A"),above(hc,"잡종대",{tone:"sun"}),under(r,"종 B")],W:[{...link(l,m),flow:go2(1.8,"sun",1)},{...link(r,m),flow:go2(1.8,"green",1)}]};
         }
         if(S.shyb===1){
           const pos=[[-205,70,"sun","A"],[-175,-85,"sun","B"],[0,-145,"acc","C"],[175,-85,"teal","D"],[205,70,"violet","E"]];
           const cs=pos.map(([x,y,m,t],i)=>part("evo3Critter","rc"+i,x,y,{m,a1:m,a2:m,tag:t,fs:14}));
           const mt=prism("rmt",[[-34,0],[34,0],[14,62],[0,82],[-14,60]],{y:-28,t:56,tone:"dark"});
           const W=seq(4,i=>({...link(cs[i],cs[i+1]),flow:go2(1.8,"sun",1)}));
           W.push({...link(cs[0],cs[4]),tone:"cut"});
           return {B:[...cs,mt],L:[above(cs[2],"이웃끼리는 섞여요",{tone:"ok"}),{id:"cutl",x:0,y:86,z:0,dy:26,text:"A와 E는 못 섞여요",tone:"bad"}],W};
         }
         const a=part("evo3Critter","ga",-190,-30,{w:76,d:68,h:64,m:"white",a1:"steel",a2:"steel"});
         const b=part("evo3Critter","gb",190,-30,{w:76,d:68,h:64,m:"card",a1:"card",a2:"card"});
         const k=part("evo3Critter","gk",0,95,{w:68,d:60,h:58,m:"sun",a1:"steel",a2:"card"});
         return {B:[a,b,k],L:[above(a,"종 A (예: 북극곰)"),above(b,"종 B (예: 회색곰)"),under(k,"드물게 태어난 잡종",{tone:"sun"})],W:[{...link(a,k,{turn:"y"}),flow:go2(2.4,"sun",1)},{...link(b,k,{turn:"y"}),flow:go2(2.4,"sun",1)}]};
       }}
    ]
  });
}
