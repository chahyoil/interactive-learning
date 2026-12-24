"use strict";
/* ═════════ 3장 불과 빛과 색 ═════════
   새 부품 3종(lifechem3Fire, lifechem3Ext, lifechem3Beaker) + KEEP["flame"] 확장 + EXTING, DYE, GLOW, UVSCREEN */

{
  // 색을 밝고 어둡게 조절해 등각 3면 색을 만들어요
  const hexMat=hex=>{
    const v=parseInt(hex.slice(1),16), r=v>>16, g=(v>>8)&255, b=v&255;
    const mix=(t,k)=>"#"+[r,g,b].map(c=>Math.round(c+(t-c)*k).toString(16).padStart(2,"0")).join("");
    return [mix(255,.28),hex,mix(0,.24)];
  };

  // 1. 불·촛불·가스버너·기름 팬
  ART.lifechem3Fire=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, r=Math.min(w,d)/2-4, kind=o.kind||"camp", lit=o.lit??1, lvl=o.lvl??1;
    const col=o.col||"#f59e0b", core=o.core||"#fef08a", cover=o.cover||"none";
    let s="", baseZ=26;
    if(kind==="candle"){
      baseZ=Math.round(h*.42);
      s+=cyl(cx,cy,0,r*.56,baseZ-8,MAT.white)+cyl(cx,cy,baseZ-8,3,10,MAT.navy);
    }else if(kind==="stove"){
      baseZ=Math.round(h*.26);
      s+=cyl(cx,cy,0,r*.82,Math.round(h*.14),MAT.steel)+cyl(cx,cy,Math.round(h*.14),r*.52,Math.round(h*.11),MAT.navy);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        s+=disc(cx+Math.cos(a)*r*.38,cy+Math.sin(a)*r*.38,baseZ-1,3,"#93c5fd",NOL);
      }
    }else if(kind==="pan"){
      baseZ=Math.round(h*.22);
      s+=cube(0,cy-6,baseZ-6,w*.32,12,8,MAT.navy)+cyl(cx,cy,0,r*.82,baseZ,MAT.navy)+disc(cx,cy,baseZ-1,r*.7,"#eab308",NOL);
    }else{
      baseZ=22;
      s+=cube(w*.12,d*.36,0,w*.76,d*.28,16,MAT.card)+cube(w*.36,d*.12,4,w*.28,d*.76,16,MAT.card);
    }
    if(cover==="lid"){
      s+=cyl(cx,cy,baseZ+1,r*.84,8,MAT.steel)+cyl(cx,cy,baseZ+9,r*.18,9,MAT.navy);
    }else if(cover==="blanket"){
      s+=cube(w*.08,d*.08,0,w*.84,d*.84,baseZ+18,MAT.bad)+onT(w*.18,d*.18,w*.64,d*.64,baseZ+18,"rgba(255,255,255,.22)");
    }else if(lit){
      const [fx,fy]=P(cx,cy,baseZ), fh=Math.round((h-baseZ-6)*lvl), fw=Math.round(r*.62*Math.max(.55,lvl));
      const q=v=>v.toFixed(1);
      s+=`<path d="M${q(fx)} ${q(fy-fh)}C${q(fx+fw*1.05)} ${q(fy-fh*.45)} ${q(fx+fw*.88)} ${q(fy-2)} ${q(fx)} ${q(fy+3)}C${q(fx-fw*.88)} ${q(fy-2)} ${q(fx-fw*1.05)} ${q(fy-fh*.45)} ${q(fx)} ${q(fy-fh)}Z" style="fill:${col}"/>`;
      const ch=fh*.56, cw=fw*.48;
      s+=`<path class="n" d="M${q(fx)} ${q(fy-ch)}C${q(fx+cw)} ${q(fy-ch*.42)} ${q(fx+cw*.8)} ${q(fy-1)} ${q(fx)} ${q(fy+2)}C${q(fx-cw*.8)} ${q(fy-1)} ${q(fx-cw)} ${q(fy-ch*.42)} ${q(fx)} ${q(fy-ch)}Z" style="fill:${core}"/>`;
      if(o.soot){
        for(const [dx,dz] of [[-12,fh*.72],[10,fh*.85],[-4,fh*.96],[7,fh*.64]]){
          s+=`<circle class="n" cx="${q(fx+dx)}" cy="${q(fy-dz)}" r="3.2" style="fill:#27272a"/>`;
        }
      }
    }
    if(o.splash){
      const [fx,fy]=P(cx,cy,baseZ+12), q=v=>v.toFixed(1);
      for(const [dx,dy,rr,c] of [[-30,-52,8,"#f97316"],[28,-58,9,"#ef4444"],[-18,-78,7,"#facc15"],[22,-80,6,"#f97316"],[0,-92,8,"#ef4444"],[-36,-32,5,"#e2e8f0"],[34,-34,6,"#e2e8f0"]]){
        s+=`<circle cx="${q(fx+dx)}" cy="${q(fy+dy)}" r="${rr}" style="fill:${c}"/>`;
      }
    }
    return s;
  };
  SIZE.lifechem3Fire=[100,100,140];

  // 2. 소화기
  ART.lifechem3Ext=(w,d,h,o)=>{
    const cx=w*.46, cy=d/2, r=Math.min(w,d)*.36, m=mat(o,"bad"), bh=Math.round(h*.66);
    let s=cyl(cx,cy,0,r*1.04,6,MAT.navy)+cyl(cx,cy,6,r,bh,m)+cyl(cx,cy,6+bh,r*.42,14,MAT.steel);
    s+=cube(cx-r*.72,cy-4,6+bh+12,r*.9,8,8,MAT.navy)+cube(cx-r*.2,cy-4,6+bh+18,r*.95,8,6,MAT.navy);
    const [nx,ny]=P(cx+r*.42,cy,6+bh+6), [hx,hy]=P(w*.96,cy,6+bh*.78), q=v=>v.toFixed(1);
    s+=`<path class="i" d="M${q(nx)} ${q(ny)}Q${q(hx+6)} ${q(ny+4)} ${q(hx)} ${q(hy)}" style="fill:none;stroke:#23211d;stroke-width:5"/>`;
    s+=`<polygon points="${q(hx-3)},${q(hy-5)} ${q(hx+11)},${q(hy-9)} ${q(hx+11)},${q(hy+6)} ${q(hx-3)},${q(hy+4)}" style="fill:#23211d"/>`;
    if(o.lbl){
      const dark=o.m==="steel"||o.m==="sun"||o.m==="white";
      s+=word(o.lbl,"S",cx,cy+r*.45,6+bh*.46,15,dark?"#1e293b":"#fff");
    }
    if(o.spray){
      const sc=o.scol||"#93c5fd";
      for(const [dx,dy,rr] of [[18,-4,4.5],[28,-10,5.5],[30,4,5],[42,-6,6],[44,8,4.5]]){
        s+=`<circle class="n" cx="${q(hx+dx)}" cy="${q(hy+dy)}" r="${rr}" style="fill:${sc};opacity:.85"/>`;
      }
    }
    return s;
  };
  SIZE.lifechem3Ext=[84,72,130];

  // 3. 유리 비커 / 색 판(천·시료·별·렌즈)
  ART.lifechem3Beaker=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, col=o.col||"#60a5fa", kind=o.kind||"beaker", q=v=>v.toFixed(1);
    let s="";
    if(o.glow){
      const [gx,gy]=P(cx,cy,h*.5), gr=Math.max(w,d)*.62;
      s+=`<ellipse class="n" cx="${q(gx)}" cy="${q(gy)}" rx="${q(gr)}" ry="${q(gr*.72)}" style="fill:${col};opacity:.26"/>`;
    }
    if(kind==="plate"){
      const m=hexMat(col);
      s+=cube(0,0,0,w,d,h,m);
      if(o.grains){
        for(let i=0;i<9;i++){
          const gx=w*(.18+(i%3)*.32), gy=d*(.18+Math.floor(i/3)*.32);
          s+=disc(gx,gy,h+.5,4.2,m[2],NOL);
        }
      }
      if(o.star){
        const [sx,sy]=P(cx,cy,h);
        s+=`<polygon points="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5, rr=i%2?w*.15:w*.34; return `${q(sx+Math.cos(a)*rr)},${q(sy+Math.sin(a)*rr*.65)}`; }).join(" ")}" style="fill:#fef9c3"/>`;
      }
      if(o.pupil){
        const [ex,ey]=P(cx,cy,h), er=Math.min(w,d)*.32;
        s+=`<ellipse cx="${q(ex)}" cy="${q(ey)}" rx="${q(er*1.35)}" ry="${q(er*.85)}" style="fill:#fff"/>`;
        s+=`<ellipse cx="${q(ex)}" cy="${q(ey)}" rx="${q(er*.75)}" ry="${q(er*.52)}" style="fill:#64748b"/>`;
        s+=`<ellipse class="n" cx="${q(ex)}" cy="${q(ey)}" rx="${q(er*o.pupil)}" ry="${q(er*o.pupil*.68)}" style="fill:#0f172a"/>`;
      }
      if(o.lbl) s+=word(o.lbl,"T",cx,cy,h,15,"#1e293b");
      return s;
    }
    // 유리 비커
    const r=Math.min(w,d)/2-4, lvl=o.lvl??.68, lh=Math.max(6,Math.round((h-12)*lvl));
    const [a,b]=P(cx,cy,0), rx=r*RX, ry=r*RY;
    s+=disc(cx,cy,0,r,"rgba(148,163,184,.28)");
    if(lvl>0.02) s+=cyl(cx,cy,2,r*.88,lh,hexMat(col));
    if(o.grains){
      for(let i=0;i<8;i++){
        const gx=cx+Math.cos(i*2.1)*r*.48, gy=cy+Math.sin(i*2.1)*r*.48, gz=6+(i%4)*(lh*.22);
        s+=disc(gx,gy,gz,3.4,"#1f2937",NOL);
      }
    }
    s+=`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(203,213,225,.18)"/>`;
    s+=`<ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.16)"/>`;
    s+=`<path class="i" d="M${q(a-rx*.7)} ${q(b-h*.82)}V${q(b-h*.16)}" style="stroke:rgba(255,255,255,.72);stroke-width:3.5"/>`;
    if(o.lbl) s+=word(o.lbl,"S",cx,cy,h*.5,15,"#1e293b");
    return s;
  };
  SIZE.lifechem3Beaker=[90,90,110];
}

/* ───────── 1. 기존 레슨 확장: KEEP["flame"] (5단계 → 8단계) ───────── */
{
  const ZN=[
    ["속불꽃 (안쪽)","약 600~800°C","적음",55,"#475569","산소가 적어 왁스 증기가 거의 못 타요. 어둡고 온도가 가장 낮아요."],
    ["노란 불꽃 (가운데)","약 1,000~1,200°C","부족함",105,"#f59e0b","타다 남은 탄소 알갱이(그을음)가 뜨겁게 달궈져 노랗게 빛나요."],
    ["겉불꽃 (바깥쪽)","약 1,400°C 안팎","넉넉함",150,"#38bdf8","공기 중 산소와 넉넉히 만나 완전히 타요. 색은 옅지만 가장 뜨거워요."]
  ];
  const FW=[
    ["나트륨","노랑","Na","#facc15","노란빛을 강하게 내요. 옛 노란 가로등에도 쓰였어요."],
    ["스트론튬","빨강","Sr","#ef4444","선명한 붉은 불꽃놀이에 자주 쓰이는 원소예요."],
    ["바륨","초록","Ba","#22c55e","밝은 초록 불꽃을 만들어요."],
    ["구리","청록","Cu","#06b6d4","시원한 청록·파랑 불꽃을 내요. 온도와 화합물에 따라 색이 조금 달라져요."],
    ["칼륨","연보라","K","#a855f7","은은한 연보라빛을 내요. 나트륨 노란빛에 쉽게 가려져요."]
  ];
  const dot=hex=>`<span style="display:inline-block;width:.95em;height:.95em;border-radius:50%;border:1px solid currentColor;vertical-align:-.12em;background:${hex}"></span>`;

  more(KEEP["flame"],{
    init:{zone:1,air:80,fw:0},
    goals:[["촛불 속 세 영역",0],["완전 연소와 파란 불꽃",1],["불꽃놀이와 금속 원소",2]],
    steps:[
      {n:"세 영역",k:"직접 해보기",h:"촛불 속 위치마다 온도가 달라요",legend:"온도는 촛불 구역별 대략적인 값이에요.",
       b:`<p>촛불은 한 덩어리처럼 보여도 안쪽, 가운데, 바깥쪽의 성질이 달라요. 구역을 골라 온도와 산소를 비교해 봐요.</p>`,
       c:S=>ctl(picks("살펴볼 구역","zone",["속불꽃","노란 불꽃","겉불꽃"],S.zone))+`<p><b>${ZN[S.zone][0]}</b>: ${ZN[S.zone][5]}</p>`,
       r:`초의 심지는 녹은 왁스를 끌어 올리는 길이에요. 실제로 타는 것은 액체가 아니라 열로 기체가 된 왁스예요.`,
       hud:S=>[["구역",ZN[S.zone][0].split(" ")[0],1],["대략 온도",ZN[S.zone][1],1],["산소",ZN[S.zone][2],0]],
       scene:S=>{
         const f=part("lifechem3Fire","cnd",-175,0,{kind:"candle",lit:1,col:ZN[S.zone][4],core:S.zone===0?"#1e293b":"#fef08a",soot:S.zone===1?1:0,lvl:1.05});
         const bs=ZN.map((z,i)=>part("bar","zb"+i,30+i*120,0,{w:64,d:58,h:z[3],m:i===S.zone?(i===0?"navy":i===1?"sun":"acc"):"steel",grow:1}));
         const names=["속불꽃","노란 불꽃","겉불꽃"];
         return {B:[f,...bs],L:[under(f,"촛불"),...bs.map((b,i)=>(i%2?under:above)(b,names[i],{tone:i===S.zone?"sun":"mute"}))],W:[{...link(f,bs[0]),arrow:1}],V:[[-210,0,170],[310,0,170]]};
       }},
      {n:"파란 불꽃",k:"직접 해보기",h:"공기가 넉넉하면 파랗게 타요",legend:"공기 비율에 따른 연소 변화를 단순화한 모형이에요.",
       b:`<p>가스레인지 불꽃은 왜 촛불과 달리 파랄까요? 연료에 미리 섞는 <b>공기 양</b>을 조절해 보세요.</p>`,
       c:S=>ctl(range("공기 섞는 양","air",S.air,20,100,20,S.air+"%","적음","넉넉함"))+`<p>${S.air<=40?"산소가 모자라 <b>불완전 연소</b>가 일어나요. 그을음이 생겨 노랗고 온도는 낮아요.":S.air===60?"공기가 늘며 그을음이 줄어들어요. 불꽃 아래쪽부터 파란빛이 섞여요.":"산소가 넉넉해 <b>완전 연소</b>가 일어나요. 그을음 없이 뜨겁고 파란 불꽃이 돼요."}</p>`,
       r:`가스레인지 불꽃이 자꾸 노랗게 타면 공기 구멍이 막혔거나 환기가 부족한 신호예요. 일산화탄소가 생길 수 있어 창문을 열고 점검해요.`,
       hud:S=>[["공기 섞임",S.air+"%",0],["연소 상태",S.air>=80?"완전 연소":S.air<=40?"불완전 연소":"중간",1],["불꽃색",S.air>=80?"파랑":S.air<=40?"노랑":"노랑+파랑",1]],
       scene:S=>{
         const col=S.air>=80?"#2563eb":S.air===60?"#60a5fa":"#f59e0b";
         const core=S.air>=80?"#bae6fd":"#fef08a";
         const st=part("lifechem3Fire","stv",-150,0,{kind:"stove",lit:1,col,core,soot:S.air<=40?1:0,lvl:.7+S.air/260});
         const b1=part("bar","bo2",90,-55,{w:64,d:58,h:20+S.air*1.2,m:"acc",grow:1});
         const b2=part("bar","bst",220,55,{w:64,d:58,h:Math.max(10,(110-S.air)*1.3),m:S.air<=40?"bad":"steel",grow:1});
         return {B:[st,b1,b2],L:[under(st,"가스 버너"),above(b1,`산소 ${S.air}%`,{tone:"sun"}),under(b2,S.air>=80?"그을음 적음":"그을음 많음",{tone:S.air<=40?"bad":"mute"})],W:[{...link(b1,st),flow:go2(1.4,"acc",2)}],V:[[250,0,170]]};
       }},
      {n:"불꽃놀이",k:"직접 해보기",h:"금속 원소로 밤하늘을 물들여요",legend:"금속 화합물별 대표 불꽃색을 단순화해 보여 줘요.",
       b:`<p>불꽃놀이 폭죽 안에는 화약과 함께 여러 <b>금속 화합물</b>이 들어 있어요. 금속 성분을 골라 불꽃색을 확인해 보세요.</p>`,
       c:S=>{ const f=FW[S.fw]; return ctl(picks("금속 성분","fw",FW.map(x=>x[0]),S.fw))+`<p>${dot(f[3])} <b>${f[1]}</b> (${f[2]}): ${f[4]}</p>`; },
       r:`원자 속 전자의 자리와 에너지 계단은 ‘원자와 결합’ 앱에서 이어서 볼 수 있어요. 폭죽은 화약이라 직접 만들거나 분해하면 위험해요.`,
       hud:S=>[["금속",FW[S.fw][0],0],["원소 기호",FW[S.fw][2],0],["불꽃색",FW[S.fw][1],1]],
       scene:S=>{
         const f=FW[S.fw];
         const br=part("lifechem3Fire","fwb",-160,0,{kind:"stove",lit:1,col:f[3],core:"#ffffff",lvl:1.05});
         const sky=part("lifechem3Beaker","fws",150,0,{kind:"plate",w:116,d:116,h:24,col:f[3],glow:1,star:1});
         return {B:[br,sky],L:[under(br,`${f[0]} (${f[2]})`),above(sky,`불꽃색: ${f[1]}`,{tone:"sun"})],W:[{...link(br,sky),arrow:1,flow:go2(1.3,"sun",2)}],V:[[0,0,170]]};
       }}
    ]
  });
}

/* ───────── 2. EXTING: 불이 꺼지는 까닭 (7단계) ───────── */
const EXTING=(()=>{
  const CUT=[
    ["계속 탐","세 재료가 모두 모여 있어 불이 계속 타요. 하나를 골라 빼 보세요."],
    ["제거 소화","가스 밸브를 잠그거나 산불 앞 나무를 베어 내 탈 물질(<b>연료</b>)을 없애요."],
    ["질식 소화","뚜껑이나 방염 담요로 덮어 공기 중 <b>산소</b>가 들어오는 길을 막아요."],
    ["냉각 소화","물을 뿌려 온도를 불이 붙는 온도(발화점) 아래로 낮춰 <b>열</b>을 빼앗아요."]
  ];
  const AG=[
    ["물","냉각","acc","#60a5fa","물이 끓어 수증기가 될 때 큰 열을 빼앗아 식혀요. 일반 가연물 불에 흔히 써요.",[130,30,15]],
    ["거품","질식+냉각","sun","#fef08a","거품 막이 연료 표면을 덮어 공기를 막고, 물기가 열도 함께 식혀 줘요.",[80,130,20]],
    ["CO₂","질식","navy","#cbd5e1","공기보다 무거운 기체가 불꽃 둘레 공기를 밀어내 산소 농도를 낮춰요.",[35,140,20]],
    ["ABC","연쇄 반응 억제","bad","#fde047","고운 분말이 불꽃 속 연쇄 반응을 끊고 표면을 덮어 산소도 줄여 줘요.",[25,75,145]]
  ];
  const OIL=[
    ["기름 튐 · 위험!","물은 기름보다 무거워 아래로 가라앉아요. 뜨거운 기름 속에서 순식간에 수증기로 부피가 늘며 <b>불붙은 기름을 사방으로 튀겨요.</b>"],
    ["산소 차단 · 안전","가스나 전기를 끄고 금속 뚜껑이나 방염 담요로 덮어 산소를 막아요. 식을 때까지 뚜껑을 바로 열지 마요."],
    ["유막 형성 · 안전","주방용 <b>K급 소화기</b>는 기름 표면에 비누 같은 막을 만들어 산소를 막고 온도도 함께 낮춰요."]
  ];
  const FCLS=["종이·나무 (A급)","전기 콘센트 (C급)","주방 식용유 (K급)"];
  const FEXT=["물","이산화탄소·분말","K급 소화기"];
  const matchOk=S=>(S.fcls===0&&(S.fext===0||S.fext===1))||(S.fcls===1&&S.fext===1)||(S.fcls===2&&S.fext===2);
  const matchMsg=S=>{
    if(S.fcls===0) return S.fext<2?"<b>알맞아요!</b> 종이·나무 같은 일반 화재(A급)는 물이나 ABC 분말 소화기로 끌 수 있어요.":"K급은 주방 식용유 전용이에요. 일반 화재에는 물이나 ABC 분말 소화기를 써요.";
    if(S.fcls===1) return S.fext===1?"<b>알맞아요!</b> 전기 화재(C급)는 전기가 통하지 않는 이산화탄소나 ABC 분말 소화기를 써야 해요.":S.fext===0?"<b>위험해요!</b> 물은 전기가 통해 감전될 수 있어요. 전원을 끄고 C급(이산화탄소·분말)을 써요.":"전기 화재에는 전기가 통하지 않는 이산화탄소나 ABC 분말 소화기를 써요.";
    return S.fext===2?"<b>알맞아요!</b> 식용유 화재(K급)에는 K급 소화기로 기름 막을 덮고 온도를 낮춰야 해요.":S.fext===0?"<b>매우 위험해요!</b> 기름 불에 물을 뿌리면 수증기가 기름을 튀겨 불이 크게 번져요.":"일반 분말은 기름 온도를 충분히 못 낮춰 다시 불이 붙을 수 있어요. 주방엔 K급이 맞아요.";
  };
  const EVAC=[
    ["연기가 퍼질 때","엘리베이터 탑승","<b>낮은 자세</b>로 젖은 수건이나 옷으로 코·입을 막고 계단으로 대피해요. 뜨거운 연기는 위로 모여요."],
    ["문이 뜨거울 때","뜨거운 문 열기","손잡이가 뜨거우면 밖에 불이나 열기가 있어요. 문을 열지 말고 문틈을 젖은 천으로 막은 뒤 창가에서 구조를 요청해요."],
    ["대피한 뒤","다시 들어가기","안전한 바깥으로 나온 뒤 <b>119에 신고</b>해요. 물건을 가지러 절대 다시 들어가지 마요."]
  ];

  return {
    id:"extinguish",title:"불이 꺼지는 까닭",sub:"불의 세 재료를 끊는 원리와, 불이 났을 때 먼저 지킬 안전 순서를 살펴봐요.",legend:EX,
    key:"연소 삼각형 소화기 냉각 질식 제거 기름 불 K급 소화기 대피 119",
    init:()=>({step:0,cut:0,ag:0,oil:1,o2:21,fcls:0,fext:0,evac:0}),
    goals:[["불의 세 가지 재료",0],["하나만 빼도 꺼져요",1],["약제별 끄는 원리",2],["기름 불에 물 금지",3],["산소와 방염 담요",4],["화재별 소화기 고르기",5],["대피와 신고가 먼저",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["필요한 재료","연료 · 산소 · 열",1],["상태","세 조건 충족",0]];
      if(s===1) return [["소화 원리",CUT[S.cut][0],1],["불꽃",S.cut?"꺼짐":"타는 중",1]];
      if(s===2) return [["약제",AG[S.ag][0],0],["주된 원리",AG[S.ag][1],1]];
      if(s===3) return [["결과",OIL[S.oil][0],1],["기름 불에 물","절대 금지",0]];
      if(s===4) return [["산소 농도",S.o2+"%",1],["불꽃 상태",S.o2>=16?"유지됨":"꺼짐",1]];
      if(s===5) return [["화재 종류",["A급 (일반)","C급 (전기)","K급 (주방)"][S.fcls],0],["선택",matchOk(S)?"알맞아요":"다시 골라요",1]];
      return [["최우선","대피 · 119 신고",1],["절대 금지",EVAC[S.evac][1],1]];
    },
    steps:[
      {n:"세 재료",k:"개념",h:"불은 세 재료가 모일 때만 타요",
       b:`<p>불이 타려면 탈 물질인 <b>연료</b>, 공기 중 <b>산소</b>, 불이 붙을 만큼의 <b>열</b>이 모두 필요해요.</p><p>이 셋을 <b>연소의 삼각형</b>이라고 해요. 셋 중 하나라도 끊어지면 불은 꺼져요.</p>`,
       r:`큰 불에서는 열이 연료를 계속 데워 반응이 꼬리를 물어요. 소화기 중에는 이 연쇄 반응까지 함께 끊는 것도 있어요.`,
       scene:()=>{
         const f=part("lifechem3Fire","triF",0,0,{kind:"camp",lit:1});
         const a=part("pack","tri1",-210,115,{w:68,d:58,h:48,m:"card",text:"연료",fs:15});
         const b=part("lifechem3Beaker","tri2",210,115,{w:76,d:76,h:84,col:"#38bdf8",lvl:.75});
         const c=part("chip","tri3",0,-175,{w:84,d:84,m:"bad",text:"열",fs:20});
         return {B:[c,f,a,b],L:[under(a,"탈 물질 (연료)"),under(b,"공기 (산소)"),above(c,"충분한 열",{tone:"bad"}),above(f,"연소",{tone:"sun"})],W:[{...link(a,f),flow:go2(1.5,"sun",1)},{...link(b,f),flow:go2(1.5,"acc",1)},{...link(c,f),flow:go2(1.5,"bad",1)}]};
       }},
      {n:"하나 빼기",k:"직접 해보기",h:"세 재료 중 하나만 빼도 꺼져요",
       b:`<p>불을 끄는 일은 세 재료 중 하나를 없애는 거예요. 뺄 재료를 직접 골라 보세요.</p>`,
       c:S=>ctl(picks("뺄 재료","cut",["모두 있음","연료 (제거)","산소 (질식)","열 (냉각)"],S.cut))+`<p><b>${CUT[S.cut][0]}</b>: ${CUT[S.cut][1]}</p>`,
       r:`불꽃이 사라져도 남은 열이 높으면 공기가 다시 닿아 불이 되살아날 수 있어요. 완전히 식을 때까지 살펴야 해요.`,
       scene:S=>{
         const f=part("lifechem3Fire","triF",0,0,{kind:"camp",lit:S.cut===0?1:0,cover:S.cut===2?"blanket":"none"});
         const a=part("pack","tri1",-215,110,{w:68,d:58,h:48,m:S.cut===1?"off":"card",text:"연료",fs:15});
         const b=part("lifechem3Beaker","tri2",215,110,{w:76,d:76,h:84,col:S.cut===2?"#94a3b8":"#38bdf8",lvl:S.cut===2?.15:.75});
         const c=part("chip","tri3",0,-175,{w:84,d:84,m:S.cut===3?"off":"bad",text:"열",fs:20});
         return {B:[c,f,a,b],L:[under(a,S.cut===1?"연료 제거":"연료",{tone:S.cut===1?"bad":"mute"}),under(b,S.cut===2?"산소 차단":"산소",{tone:S.cut===2?"bad":"mute"}),above(c,S.cut===3?"열 식힘":"열",{tone:S.cut===3?"bad":"mute"}),above(f,S.cut?"불이 꺼졌어요":"계속 타요",{tone:S.cut?"ok":"sun"})],W:[{...link(a,f),tone:S.cut===1?"cut":"road"},{...link(b,f),tone:S.cut===2?"cut":"road"},{...link(c,f),tone:S.cut===3?"cut":"road"}]};
       }},
      {n:"끄는 재료",k:"직접 해보기",h:"물·거품·분말이 하는 일이 달라요",
       b:`<p>소화 약제마다 주로 끊는 조건이 달라요. 약제를 골라 어떤 작용이 강한지 비교해 보세요.</p>`,
       c:S=>ctl(picks("소화 약제","ag",["물","거품 (포말)","이산화탄소","분말 (ABC)"],S.ag))+`<p>${AG[S.ag][4]}</p>`,
       r:`이산화탄소 소화기는 좁고 닫힌 방에서 쓰면 숨 쉴 산소가 줄어 위험해요. 분사 노즐도 매우 차가워져 맨손으로 잡으면 안 돼요.`,
       scene:S=>{
         const g=AG[S.ag], ex=part("lifechem3Ext","ext",-240,0,{m:g[2],lbl:g[0],spray:1,scol:g[3]});
         const f=part("lifechem3Fire","tgt",-70,0,{kind:"camp",lit:0});
         const nm=["냉각","질식","억제"], ms=["acc","teal","sun"];
         const bs=g[5].map((v,i)=>part("bar","ab"+i,100+i*110,0,{w:52,d:48,h:v,m:v>=100?ms[i]:"steel",grow:1}));
         return {B:[ex,f,...bs],L:[under(ex,g[0]),under(f,"소화 완료",{tone:"ok"}),...bs.map((b,i)=>(i%2?under:above)(b,nm[i],{tone:g[5][i]>=100?"sun":"mute",...(i%2?{}:{dy:-34})}))],W:[{...link(ex,f),flow:go2(1.2,"acc",2)}],V:[[340,0,175]]};
       }},
      {n:"기름 불",k:"직접 해보기",h:"식용유 불에 물을 부으면 큰일 나요",
       b:`<p>프라이팬 식용유에 불이 붙었을 때 물을 부으면 어떻게 될까요? 대처 방법을 비교해 보세요.</p>`,
       c:S=>ctl(picks("대처 방법","oil",["물 붓기 (위험!)","뚜껑 덮고 불 끄기","K급 소화기"],S.oil))+`<p>${OIL[S.oil][1]}</p>`,
       r:`식용유는 불꽃이 꺼져도 온도가 발화점(약 350°C 안팎) 이상이면 다시 불이 붙어요. 식을 때까지 뚜껑을 열지 마요.`,
       scene:S=>{
         const pan=part("lifechem3Fire","pan",110,0,{kind:"pan",lit:S.oil===0?1:0,splash:S.oil===0?1:0,cover:S.oil===1?"lid":"none",lvl:1.15});
         const left=S.oil===0?part("lifechem3Beaker","oilA",-175,0,{col:"#38bdf8",lvl:.85}):S.oil===1?part("safe","oilA",-175,0,{icon:"check",m:"green"}):part("lifechem3Ext","oilA",-175,0,{m:"steel",lbl:"K급",spray:1,scol:"#fef08a"});
         const ltxt=["찬물","불 끄고 뚜껑","K급 소화기"][S.oil];
         const rtxt=["수증기 폭발 · 기름 튐!","산소 차단 · 안전","유막 형성 · 안전"][S.oil];
         return {B:[left,pan],L:[under(left,ltxt),above(pan,rtxt,{tone:S.oil===0?"bad":"ok"})],W:[{...link(left,pan),tone:S.oil===0?"bad":"road",arrow:1}],V:[[110,0,180]]};
       }},
      {n:"담요와 산소",k:"직접 해보기",h:"산소가 줄면 불꽃이 버티지 못해요",legend:"일반 가연물 불꽃이 유지되는 산소 농도 기준(약 15~16%) 모형이에요.",
       b:`<p>보통 공기에는 산소가 약 <b>21%</b> 있어요. 방염 담요로 덮어 불 둘레 산소가 줄어드는 모습을 살펴봐요.</p>`,
       c:S=>ctl(range("불 주변 산소 농도","o2",S.o2,10,21,1,S.o2+"%","10%","21%"))+`<p>${S.o2>=16?`산소가 ${S.o2}%라 아직 불꽃이 이어져요. 15% 이하로 내려 보세요.`:"산소가 <b>15% 이하</b>로 떨어져 일반 불꽃이 꺼졌어요."}</p>`,
       r:`방염 담요를 덮을 때는 손이 데지 않게 담요 끝을 접어 손을 가리고, 앞쪽에서 천천히 덮어 공기를 막아요.`,
       scene:S=>{
         const on=S.o2>=16;
         const f=part("lifechem3Fire","o2f",-150,0,{kind:"camp",lit:on?1:0,lvl:Math.max(.3,(S.o2-13)/8),cover:S.o2<=13?"blanket":"none"});
         const b=part("bar","o2b",140,0,{w:76,d:70,h:S.o2*7.5,m:on?"sun":"acc",grow:1});
         const th=part("pad","o2t",140,0,{w:116,d:106,h:4});
         return {B:[f,th,{...b,z:4}],L:[under(f,on?"타는 중":"불 꺼짐",{tone:on?"sun":"ok"}),above(b,`산소 ${S.o2}%`,{tone:on?"sun":"ok"}),under(th,"기준: 약 15~16%")],V:[[140,0,180]]};
       }},
      {n:"소화기 고르기",k:"직접 해보기",h:"불의 종류에 맞는 소화기가 달라요",
       b:`<p>소화기에는 <b>A, B, C, K</b> 표시가 적혀 있어요. 화재 상황에 어울리는 소화기를 골라 보세요.</p>`,
       c:S=>ctl(picks("불이 난 곳","fcls",FCLS,S.fcls)+GAP+picks("고를 소화기","fext",FEXT,S.fext))+`<p>${matchMsg(S)}</p>`,
       r:`가정과 학교에 흔한 ‘ABC 분말 소화기’는 일반(A), 유류(B), 전기(C)에 두루 써요. 주방에는 K급을 따로 둬요.`,
       scene:S=>{
         const ok=matchOk(S);
         const src=S.fcls===0?part("lifechem3Fire","fs",-165,0,{kind:"camp",lit:ok?0:1}):S.fcls===1?part("server","fs",-165,0,{m:"navy",st:ok?"off":"bad",h:96}):part("lifechem3Fire","fs",-165,0,{kind:"pan",lit:ok?0:1,splash:S.fext===0?1:0});
         const ex=part("lifechem3Ext","fe",165,0,{m:["acc","bad","steel"][S.fext],lbl:["물","CO₂·ABC","K급"][S.fext],spray:ok?1:0,scol:["#60a5fa","#fde047","#fef08a"][S.fext]});
         return {B:[src,ex],L:[under(src,FCLS[S.fcls]),above(ex,ok?"알맞은 선택":"주의! 맞지 않아요",{tone:ok?"ok":"bad"}),under(ex,FEXT[S.fext])],W:[{...link(ex,src),tone:ok?"acc":"cut",arrow:1}],V:[[-165,0,170],[165,0,170]]};
       }},
      {n:"대피가 먼저",k:"직접 해보기",h:"끄려고 애쓰기 전에 대피와 신고예요",legend:"화재 대처 순서는 기본 안전 수칙을 바탕으로 정리했어요.",
       b:`<p>불을 발견하면 <b>사람이 먼저 안전하게 대피</b>하고 <b>119에 신고</b>하는 것이 최우선이에요. 상황별 행동을 확인해 봐요.</p>`,
       c:S=>ctl(picks("화재 상황","evac",EVAC.map(e=>e[0]),S.evac))+`<p>${EVAC[S.evac][2]}</p>`,
       r:`소화기는 불이 아주 작고 대피로가 등 뒤에 확보된 초기 상황에만 어른이 사용해요. 연기가 차거나 불이 커 보이면 즉시 대피해요.`,
       scene:S=>{
         const tw=part("tower","evT",-220,0,{w:88,d:80,h:122,st:"bad"});
         const pr=part("person","evP",0,0,{w:42,d:42,h:S.evac===0?42:60,m:"acc"});
         const ph=part("phone","evC",215,0,{w:54,d:32,h:96,text:"119",fs:18});
         const mid=["낮은 자세 대피","문틈 막고 구조 요청","안전한 곳에서 신고"][S.evac];
         return {B:[tw,pr,ph],L:[above(tw,"화재 장소",{tone:"bad"}),under(pr,mid,{tone:"sun"}),above(ph,"119 신고",{tone:"ok"})],W:[{...link(tw,pr),tone:"cut"},{...link(pr,ph),arrow:1,flow:go2(1.3,"green",2)}]};
       }}
    ]
  };
})();

/* ───────── 3. DYE: 색은 어디서 올까 (7단계) ───────── */
const DYE=(()=>{
  const dot=hex=>`<span style="display:inline-block;width:.95em;height:.95em;border-radius:50%;border:1px solid currentColor;vertical-align:-.12em;background:${hex}"></span>`;
  const ABS=[
    ["파랑","노랑","#facc15",[1,1,0],"빨강과 초록 빛이 돌아와 <b>노랑</b>으로 보여요."],
    ["초록","자홍","#ec4899",[1,0,1],"빨강과 파랑 빛이 돌아와 <b>자홍</b>으로 보여요."],
    ["빨강","청록","#06b6d4",[0,1,1],"초록과 파랑 빛이 돌아와 <b>청록</b>으로 보여요."],
    ["빨강+초록","파랑","#3b82f6",[0,0,1],"파랑 빛만 돌아와 <b>파랑</b>으로 보여요."],
    ["모두 흡수","검정","#27272a",[0,0,0],"반사되는 빛이 거의 없어 <b>검정</b>으로 보여요."]
  ];
  const CONJ=[
    [3,260,"자외선","무색","#e2e8f0","결합이 짧아 에너지가 큰 자외선만 흡수해요. 눈에 보이는 빛은 다 통과해 무색이에요."],
    [5,335,"자외선","무색","#e2e8f0","아직 자외선 영역을 흡수해 우리 눈에는 색이 보이지 않아요."],
    [7,390,"보라 끝","연노랑","#fef08a","보라빛 끝자락을 흡수하기 시작해 옅은 노란빛이 돌아요."],
    [9,425,"파랑·보라","노랑","#facc15","파랑과 보라 빛을 흡수해 선명한 노란색이 나타나요."],
    [11,450,"파랑","주황 (당근)","#f97316","파란빛을 강하게 흡수해 주황색을 띠어요. 당근 속 <b>베타카로틴</b>이 딱 11개예요."]
  ];
  const NAT=[
    ["엽록소","빨강·파랑","초록","#22c55e",[25,40,130,25],"빨강과 파랑 빛을 흡수해 광합성에 쓰고, 덜 쓰는 <b>초록</b> 빛을 돌려보내요."],
    ["베타카로틴","파랑","주황","#f97316",[130,115,65,20],"파란빛을 강하게 흡수해 당근과 감귤의 <b>주황색</b>을 만들어요."],
    ["안토시아닌","초록·노랑","보라","#8b5cf6",[105,25,25,115],"초록과 노랑 빛을 흡수해 포도와 블루베리의 <b>보라색</b>을 내요."],
    ["커큐민","파랑·보라","노랑","#eab308",[120,125,95,20],"파랑과 보라 빛을 흡수해 강황과 카레의 진한 <b>노랑</b>을 만들어요."]
  ];
  const MIX=[
    ["흰색","#f8fafc","아직 물감이 없어 모든 빛이 반사돼요."],
    ["노랑","#facc15","노랑 물감이 파란빛을 흡수해 빨강+초록이 남아요."],
    ["자홍","#ec4899","자홍 물감이 초록빛을 흡수해 빨강+파랑이 남아요."],
    ["빨강","#ef4444","자홍(초록 흡수)과 노랑(파랑 흡수)이 만나 <b>빨강</b>만 남아요."],
    ["청록","#06b6d4","청록 물감이 빨간빛을 흡수해 초록+파랑이 남아요."],
    ["초록","#22c55e","청록(빨강 흡수)과 노랑(파랑 흡수)이 만나 <b>초록</b>만 남아요."],
    ["파랑","#3b82f6","청록(빨강 흡수)과 자홍(초록 흡수)이 만나 <b>파랑</b>만 남아요."],
    ["어두운 검정","#292524","세 물감이 빨강·초록·파랑을 모두 흡수해 아주 어두워져요."]
  ];
  const PH=[
    [2,"레몬즙·식초","빨강","#e11d48","강한 산성에서는 분자가 붉은빛을 돌려보내는 모양으로 바뀌어요."],
    [4,"탄산수·사과즙","분홍","#db2777","약한 산성에서는 분홍·자주빛을 띠어요."],
    [6,"물·우유","보라","#7c3aed","중성에 가까우면 양배추 본래의 보라색이 나와요."],
    [8,"베이킹소다 물","파랑·청록","#0284c7","약한 염기성에서는 파랑·청록빛으로 변해요."],
    [10,"비눗물","초록","#16a34a","염기성이 강해지면 초록빛이 돌아요."],
    [12,"강한 세제 물","노랑","#eab308","강한 염기성에서는 분자 구조가 더 바뀌어 노랗게 변해요."]
  ];
  const mixHex=(a,b,t)=>{
    const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
    const x=p(a), y=p(b);
    return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("");
  };
  const fadeRem=S=>Math.round(100*Math.exp(-(S.fadeK?.008:.032)*S.days));

  return {
    id:"dye",title:"색은 어디서 올까",sub:"빛을 먹고 남긴 색부터 이중 결합 사슬, 물감 섞기, 양배추 지시약까지 살펴봐요.",legend:EX,
    key:"색 흡수 반사 염료 안료 이중 결합 공액 베타카로틴 감산 혼합 광분해 안토시아닌 지시약",
    init:()=>({step:0,abs:0,dp:0,conj:2,nat:0,mc:1,mm:0,my:1,days:20,fadeK:0,ph:6}),
    acts:{togC:S=>{S.mc=S.mc?0:1;},togM:S=>{S.mm=S.mm?0:1;},togY:S=>{S.my=S.my?0:1;}},
    goals:[["빛의 흡수와 남은 색",0],["염료와 안료의 차이",1],["이중 결합과 색",2],["식물의 자연 색소",3],["물감의 감산 혼합",4],["자외선과 색 바램",5],["양배추 pH 지시약",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["흡수한 빛",ABS[S.abs][0],0],["보이는 색",ABS[S.abs][1],1]];
      if(s===1) return [["종류",S.dp?"안료":"염료",1],["특징",S.dp?"안 녹음 (알갱이)":"녹아 스며듦",0]];
      if(s===2){ const c=CONJ[S.conj]; return [["이중 결합",c[0]+"개",0],["흡수 파장","약 "+c[1]+"nm",1],["보이는 색",c[3],1]]; }
      if(s===3) return [["색소",NAT[S.nat][0],0],["보이는 색",NAT[S.nat][2],1]];
      if(s===4){ const k=S.mc*4+S.mm*2+S.my; return [["섞은 물감",[S.mc&&"청록",S.mm&&"자홍",S.my&&"노랑"].filter(Boolean).join("+")||"없음",0],["남은 색",MIX[k][0],1]]; }
      if(s===5) return [["햇빛 노출",S.days+"일",0],["남은 색소",fadeRem(S)+"%",1]];
      const p=PH[(S.ph-2)/2]; return [["용액","pH "+S.ph+" ("+p[1]+")",0],["지시약 색",p[2],1]];
    },
    steps:[
      {n:"남은 빛",k:"직접 해보기",h:"물체가 먹고 남긴 빛이 색이 돼요",legend:"흰빛을 빨강·초록·파랑 세 빛으로 단순화한 예시예요.",
       b:`<p>흰빛에는 여러 색의 빛이 섞여 있어요. 물체가 일부 빛을 <b>흡수</b>하면, 튕겨 나온 <b>나머지 빛</b>이 색으로 보여요.</p>`,
       c:S=>{ const a=ABS[S.abs]; return ctl(picks("물체가 흡수하는 빛","abs",["파랑","초록","빨강","빨강+초록","모두"],S.abs))+`<p>${dot(a[2])} ${a[4]}</p>`; },
       r:`빛의 파장과 꺾임은 ‘카메라와 렌즈’ 앱에서 이어서 볼 수 있어요. 모든 빛을 골고루 반사하면 흰색으로 보여요.`,
       scene:S=>{
         const a=ABS[S.abs], cols=["#ef4444","#22c55e","#3b82f6"], nms=["빨강","초록","파랑"];
         const pl=part("lifechem3Beaker","dp0",0,0,{kind:"plate",w:110,d:110,h:24,col:a[2]});
         const ins=cols.map((c,i)=>part("lifechem3Beaker","in"+i,-220,(i-1)*105,{kind:"plate",w:52,d:44,h:18,col:c}));
         const outs=cols.map((c,i)=>part("lifechem3Beaker","ot"+i,220,(i-1)*105,{kind:"plate",w:52,d:44,h:a[3][i]?24:8,col:a[3][i]?c:"#94a3b8"}));
         const W=[...ins.map((b,i)=>({...link(b,pl,{at:-115}),arrow:1,flow:go2(1.4,["bad","green","acc"][i],1)})),
           ...outs.map((b,i)=>a[3][i]?({...link(pl,b,{at:115}),arrow:1,flow:go2(1.4,["bad","green","acc"][i],1)}):({...link(pl,b,{at:115}),tone:"cut"}))];
         return {B:[...ins,pl,...outs],L:[above(pl,`보이는 색: ${a[1]}`,{tone:"sun"}),...ins.map((b,i)=>under(b,nms[i])),...outs.map((b,i)=>above(b,a[3][i]?"반사":"흡수",{tone:a[3][i]?"ok":"mute"}))],W};
       }},
      {n:"염료와 안료",k:"직접 해보기",h:"녹아 스며들까, 겉에 얹힐까",
       b:`<p>색을 내는 물질은 용매에 녹는 <b>염료</b>와, 녹지 않고 알갱이로 남는 <b>안료</b>로 나뉘어요.</p>`,
       c:S=>ctl(picks("비교하기","dp",["염료 (녹음)","안료 (알갱이)"],S.dp))+`<p>${S.dp?"<b>안료</b>는 녹지 않는 고체 알갱이예요. 페인트처럼 수지와 섞어 표면에 얹어요. 빛에 더 오래 버텨요.":"<b>염료</b>는 분자째 녹아 옷감 섬유 속까지 스며들어요. 색이 맑지만 햇빛에 바래기 쉬운 편이에요."}</p>`,
       r:`옷감 염색이나 수성 펜에는 염료를, 벽 페인트·유화 물감·자동차 도색에는 안료를 주로 써요.`,
       scene:S=>{
         const bk=part("lifechem3Beaker","dpb",-165,0,{col:"#e11d48",lvl:.75,grains:S.dp?1:0});
         const sf=part("lifechem3Beaker","dps",165,0,{kind:"plate",w:124,d:112,h:26,col:S.dp?"#be123c":"#fb7185",grains:S.dp?1:0});
         return {B:[bk,sf],L:[under(bk,S.dp?"녹지 않는 알갱이":"투명하게 녹은 용액"),above(sf,S.dp?"표면 위를 덮음":"섬유 속으로 스며듦",{tone:"sun"}),under(sf,"천 · 종이 표면")],W:[{...link(bk,sf),arrow:1,flow:go2(1.4,"bad",2)}]};
       }},
      {n:"이중 결합",k:"직접 해보기",h:"사슬이 길어지면 색이 생겨요",legend:"번갈아 이어진 이중 결합 수에 따른 흡수 파장 어림값이에요.",
       b:`<p>탄소 사슬에 이중 결합과 단일 결합이 번갈아 이어지면 전자가 넓게 움직여요. 사슬이 길어질수록 <b>낮은 에너지의 빛</b>을 흡수해요.</p>`,
       c:S=>{ const c=CONJ[S.conj]; return ctl(range("번갈아 이어진 이중 결합","conj",S.conj,0,4,1,c[0]+"개","짧음 (3개)","김 (11개)"))+`<p>${dot(c[4])} 약 <b>${c[1]}nm</b>(${c[2]}) 흡수 → <b>${c[3]}</b>. ${c[5]}</p>`; },
       r:`탄소 사슬의 이중 결합 구조는 ‘탄소 화학’ 앱에서 이어서 볼 수 있어요. 토마토의 라이코펜도 긴 사슬 덕분에 빨간색을 띠어요.`,
       scene:S=>{
         const c=CONJ[S.conj], n=c[0], sp=Math.min(54,420/n), x0=-(n-1)*sp/2;
         const B=seq(n,i=>({id:"cb"+i,x:x0+i*sp-14,y:-100,z:12,w:28,d:28,h:16,tone:i%2?"sun":"acc",...CYL}));
         const W=seq(n-1,i=>({p:[[x0+i*sp, -86, 20],[x0+(i+1)*sp, -86, 20]],tone:i%2?"solid":"acc thick"}));
         const pl=part("lifechem3Beaker","cpl",0,95,{kind:"plate",w:130,d:100,h:24,col:c[4]});
         return {B:[...B,pl],L:[{id:"ct",x:0,y:-100,z:34,dy:-34,text:`이중 결합 ${n}개 · 약 ${c[1]}nm 흡수`,tone:"sun"},under(pl,`보이는 색: ${c[3]}`)],W,V:[[-240,-120,40],[240,150,40]]};
       }},
      {n:"자연의 색",k:"직접 해보기",h:"식물 색소는 저마다 다른 빛을 먹어요",legend:"막대는 식물 색소가 돌려보내는 빛의 상대적인 세기예요.",
       b:`<p>잎이 초록이고 당근이 주황인 까닭도 색소 분자가 흡수하는 빛이 다르기 때문이에요. 식물을 골라 보세요.</p>`,
       c:S=>{ const n=NAT[S.nat]; return ctl(picks("자연 색소","nat",["엽록소 (잎)","베타카로틴 (당근)","안토시아닌 (포도)","커큐민 (강황)"],S.nat))+`<p>${dot(n[3])} <b>${n[0]}</b>: ${n[5]}</p>`; },
       r:`가을에 초록 엽록소가 먼저 분해되면 잎 속에 숨어 있던 노랑·주황 카로티노이드 색이 드러나 단풍이 들어요.`,
       scene:S=>{
         const n=NAT[S.nat], bk=part("lifechem3Beaker","nbk",-205,0,{col:n[3],lvl:.78});
         const cn=["빨강","노랑","초록","파랑"], cm=["bad","sun","green","acc"];
         const bs=n[4].map((v,i)=>part("bar","nb"+i,-10+i*92,0,{w:54,d:54,h:v,m:v>90?cm[i]:"steel",grow:1,delay:i*35}));
         return {B:[bk,...bs],L:[under(bk,`${n[0]} (${n[2]})`),...bs.map((b,i)=>(i%2?under:above)(b,cn[i],{tone:n[4][i]>90?"sun":"mute"}))],V:[[290,0,155]]};
       }},
      {n:"물감 섞기",k:"직접 해보기",h:"물감은 섞을수록 어두워져요",legend:"청록·자홍·노랑 물감의 이상적인 감산 혼합 모형이에요.",
       b:`<p>빛은 더할수록 밝아지지만, 물감은 섞을수록 <b>더 많은 빛을 흡수</b>해 어두워져요. 이를 <b>감산 혼합</b>이라고 해요.</p>`,
       c:S=>{
         const k=S.mc*4+S.mm*2+S.my, m=MIX[k];
         const btn=(a,t,on)=>`<button type="button" data-act="${a}" aria-pressed="${!!on}">${t}</button>`;
         return ctl(`<div class="lb">섞을 물감 켜고 끄기</div><div class="picks">${btn("togC","청록 (C)",S.mc)+btn("togM","자홍 (M)",S.mm)+btn("togY","노랑 (Y)",S.my)}</div>`)+`<p>${dot(m[1])} <b>${m[0]}</b>: ${m[2]}</p>`;
       },
       r:`컬러 프린터가 청록(C), 자홍(M), 노랑(Y)에 검정(K)을 더해 쓰는 까닭이에요. 실제 물감은 셋을 섞으면 탁한 갈색이 돼요.`,
       scene:S=>{
         const k=S.mc*4+S.mm*2+S.my, m=MIX[k];
         const ps=[[S.mc,"청록","#06b6d4"],[S.mm,"자홍","#ec4899"],[S.my,"노랑","#facc15"]];
         const bks=ps.map((p,i)=>part("lifechem3Beaker","mb"+i,-200,(i-1)*125,{w:76,d:76,h:92,col:p[0]?p[2]:"#cbd5e1",lvl:p[0]?.78:.18}));
         const out=part("lifechem3Beaker","mout",145,0,{kind:"plate",w:130,d:130,h:28,col:m[1]});
         return {B:[...bks,out],L:[...bks.map((b,i)=>under(b,ps[i][1],{tone:ps[i][0]?"":"mute"})),above(out,`섞인 색: ${m[0]}`,{tone:"sun"})],W:bks.map((b,i)=>({...link(b,out,{at:-30}),tone:ps[i][0]?"road":"cut",flow:ps[i][0]?go2(1.4,"sun",1):null}))};
       }},
      {n:"색이 바래요",k:"직접 해보기",h:"햇빛은 색소 분자의 결합을 끊어요",legend:SIM,
       b:`<p>창가에 오래 둔 책이나 옷은 왜 색이 연해질까요? 햇빛 속 강한 <b>자외선</b>이 색소의 이중 결합을 끊어 놓기 때문이에요.</p>`,
       c:S=>{ const r=fadeRem(S); return ctl(range("햇빛에 둔 기간","days",S.days,0,60,5,S.days+"일","0일","60일")+picks("색소 종류","fadeK",["염료 (빛에 약함)","안료 (빛에 강함)"],S.fadeK))+`<p>${S.days}일 뒤 남은 색소는 약 <b>${r}%</b>예요. ${S.fadeK?"안료는 알갱이 구조라 자외선에 훨씬 오래 버텨요.":"염료는 분자가 드러나 있어 자외선에 더 빨리 바래요."}</p>`; },
       r:`미술관에 자외선 차단 유리와 은은한 조명을 쓰는 까닭도 그림 속 색소가 빛에 분해되는 것을 막기 위해서예요.`,
       scene:S=>{
         const r=fadeRem(S), col=mixHex("#f3eee5","#dc2626",r/100);
         const uv=part("chip","fuv",-220,0,{w:84,d:84,m:"violet",text:"UV",fs:20});
         const sw=part("lifechem3Beaker","fsw",0,0,{kind:"plate",w:116,d:116,h:22,col});
         const br=part("bar","fbr",215,0,{w:68,d:62,h:Math.max(8,r*1.5),m:r>55?"bad":r>25?"sun":"steel",grow:1});
         return {B:[uv,sw,br],L:[under(uv,"햇빛 (자외선)"),under(sw,"천 표면"),above(br,`남은 색소 ${r}%`,{tone:"sun"})],W:[{...link(uv,sw),arrow:1,flow:go2(1.2,"sun",2)}],V:[[215,0,175]]};
       }},
      {n:"양배추 지시약",k:"직접 해보기",h:"산성과 염기성에 따라 색이 바뀌어요",legend:"붉은 양배추 즙(안토시아닌)의 대표적인 pH별 색 변화예요.",
       b:`<p>붉은 양배추의 <b>안토시아닌</b>은 용액의 <b>pH</b>(산성·염기성)에 따라 분자 모양이 살짝 바뀌며 흡수하는 빛이 달라져요.</p>`,
       c:S=>{ const p=PH[(S.ph-2)/2]; return ctl(range("용액의 pH","ph",S.ph,2,12,2,"pH "+S.ph,"산성 (2)","염기성 (12)"))+`<p>${dot(p[3])} <b>${p[2]}</b> (${p[1]}): ${p[4]}</p>`; },
       r:`pH에 따라 색이 바뀌는 물질을 지시약이라고 해요. 산과 염기의 성질은 ‘화학 반응’ 앱에서 더 자세히 다뤄요.`,
       scene:S=>{
         const idx=(S.ph-2)/2, p=PH[idx];
         const bk=part("lifechem3Beaker","phb",-155,0,{w:100,d:100,h:118,col:p[3],lvl:.8});
         const tiles=PH.map((q,i)=>part("lifechem3Beaker","pt"+i,15+i*58,0,{kind:"plate",w:44,d:58,h:i===idx?42:18,col:q[3],z:i===idx?14:0}));
         return {B:[bk,...tiles],L:[above(bk,`pH ${S.ph} · ${p[2]}`,{tone:"sun"}),under(bk,p[1]),under(tiles[0],"산성"),under(tiles[5],"염기성")],V:[[320,0,145]]};
       }}
    ]
  };
})();

/* ───────── 4. GLOW: 스스로 빛나는 것들 (8단계) ───────── */
const GLOW=(()=>{
  const dot=hex=>`<span style="display:inline-block;width:.95em;height:.95em;border-radius:50%;border:1px solid currentColor;vertical-align:-.12em;background:${hex}"></span>`;
  const decay=(m,k)=>Math.round(100*Math.pow(.5,m/(k?35:10)));
  const BIO=[
    ["백열전구","약 5~10%","매우 뜨거움","#f59e0b",14,142,"전기 에너지의 대부분이 열로 빠져나가 만지면 아주 뜨거워요."],
    ["LED 조명","약 40~50%","적당함","#60a5fa",74,82,"반도체 전자 계단을 써서 백열전구보다 열이 훨씬 적고 효율이 높아요."],
    ["반딧불","80% 이상","거의 없음","#a3e635",136,20,"<b>루시페린</b>과 산소가 효소(루시페라아제)와 반응해 열이 거의 없는 ‘차가운 빛’을 내요."]
  ];
  const BL=[
    ["지폐","형광 무늬가 빛남!",1,"평소에 안 보이는 형광 잉크 무늬가 자외선을 받아 선명하게 드러나요. 위조를 가려내는 데 써요."],
    ["흰 셔츠","푸르게 환해짐!",1,"일부 세제의 형광 증백제가 자외선을 푸른빛으로 바꿔 옷을 더 하얗게 보이게 해요."],
    ["일반 신문지","빛나지 않음",0,"형광 물질이 없는 종이는 자외선을 보이는 빛으로 바꾸지 못해 어둡게만 보여요."],
    ["토닉워터","파랗게 빛남!",1,"음료 속 아주 적은 양의 퀴닌 성분이 자외선을 받아 신비로운 파란빛을 내요."]
  ];
  const evInfo=ev10=>{
    const ev=ev10/10, lam=Math.round(1240/ev);
    if(lam>=625) return [lam,"빨강","#ef4444"];
    if(lam>=585) return [lam,"주황","#f97316"];
    if(lam>=555) return [lam,"노랑","#eab308"];
    if(lam>=500) return [lam,"초록","#22c55e"];
    if(lam>=470) return [lam,"청록","#06b6d4"];
    if(lam>=435) return [lam,"파랑","#3b82f6"];
    return [lam,"보라","#8b5cf6"];
  };

  return {
    id:"glow",title:"스스로 빛나는 것들",sub:"형광펜, 야광 별, 형광등, 반딧불처럼 뜨겁지 않게 빛나는 원리를 살펴봐요.",legend:EX,
    key:"발광 형광 인광 야광 스톡스 이동 형광등 수은 반딧불 루시페린 블랙라이트 파장",
    init:()=>({step:0,pen:1,lamp:1,matG:1,mins:15,phos:1,tube:1,bio:2,bl:0,ev:24}),
    goals:[["불 없는 빛(발광)",0],["형광펜이 눈부신 이유",1],["야광 별과 인광",2],["시간에 따른 밝기 감소",3],["형광등 속 자외선 변환",4],["반딧불의 차가운 빛",5],["검은 빛 아래 형광",6],["에너지 간격과 빛의 색",7]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["촛불","열로 빛남",0],["발광","열 없이 빛남",1]];
      if(s===1) return [["펜 종류",S.pen?"형광펜":"일반 펜",0],["돌아오는 빛",S.pen?"반사 + 형광":"반사만",1]];
      if(s===2) return [["조명",S.lamp?"꺼짐":"켜짐",0],["어둠 속",S.lamp?(S.matG?"오래 빛남 (인광)":"바로 꺼짐"):"빛 충전 중",1]];
      if(s===3) return [["지난 시간",S.mins+"분",0],["남은 밝기",decay(S.mins,S.phos)+"%",1]];
      if(s===4) return [["안쪽 코팅",S.tube?"형광체 있음":"없음",0],["나오는 빛",S.tube?"밝은 흰빛":"자외선 (안 보임)",1]];
      if(s===5) return [["빛 비율(어림)",BIO[S.bio][1],1],["열 발생",BIO[S.bio][2],0]];
      if(s===6) return [["비춘 물건",BL[S.bl][0],0],["반응",BL[S.bl][1],1]];
      const [lam,nm]=evInfo(S.ev); return [["에너지",(S.ev/10).toFixed(1)+" eV",0],["파장",lam+" nm",1],["빛의 색",nm,1]];
    },
    steps:[
      {n:"불 없는 빛",k:"개념",h:"뜨겁지 않아도 빛을 낼 수 있어요",
       b:`<p>촛불은 뜨겁게 달궈져 빛을 내지만, 형광펜·야광 별·반딧불이는 만져도 <b>차갑지만 빛나요.</b></p><p>열 대신 빛·전기·화학 반응으로 전자를 높은 계단에 올렸다가 내려보내 빛을 내는 현상을 <b>발광</b>이라고 해요.</p>`,
       r:`발광은 에너지를 열로 덜 낭비해서 효율이 높아요. 오늘날 쓰는 LED 조명과 화면도 같은 원리를 응용해요.`,
       scene:()=>{
         const cd=part("lifechem3Fire","gc",-205,0,{kind:"candle",lit:1});
         const st=part("lifechem3Beaker","gs",15,-65,{kind:"plate",w:96,d:96,h:20,col:"#4ade80",glow:1,star:1});
         const bk=part("lifechem3Beaker","gb",215,55,{col:"#38bdf8",lvl:.75,glow:1});
         return {B:[cd,st,bk],L:[under(cd,"열로 빛남 (뜨거움)"),above(st,"야광 · 형광",{tone:"ok"}),under(bk,"화학 발광 (차가움)",{tone:"sun"})]};
       }},
      {n:"형광펜",k:"직접 해보기",h:"형광펜이 유난히 눈부신 까닭이에요",
       b:`<p>일반 노란 펜은 들어온 노란빛만 반사해요. <b>형광펜</b>은 눈에 안 보이는 자외선과 보라빛까지 흡수해 <b>노란빛으로 바꿔</b> 더해요.</p>`,
       c:S=>ctl(picks("펜 비교","pen",["일반 노란 펜","노란 형광펜"],S.pen))+`<p>${S.pen?"반사된 노란빛에 <b>형광</b>으로 바뀐 빛이 더해져 훨씬 환하게 보여요. 에너지를 조금 열로 잃고 더 긴 파장으로 내보내요.":"들어온 빛 중 노란빛만 반사하고, 보라빛과 자외선은 열로 사라져 보통 밝기예요."}</p>`,
       r:`흡수한 빛보다 에너지가 낮은 빛으로 내놓는 현상을 스톡스 이동이라고 해요. 형광은 빛을 끄면 순식간에 사라져요.`,
       scene:S=>{
         const uv=part("chip","huv",-215,0,{w:80,d:80,m:"violet",text:"UV+빛",fs:14});
         const sw=part("lifechem3Beaker","hsw",0,0,{kind:"plate",w:110,d:110,h:20,col:S.pen?"#d9f99d":"#eab308",glow:S.pen});
         const br=part("bar","hbr",215,0,{w:68,d:62,h:S.pen?148:78,m:S.pen?"sun":"card",grow:1});
         return {B:[uv,sw,br],L:[under(uv,"들어오는 빛"),under(sw,S.pen?"형광펜 칠":"일반 펜 칠"),above(br,S.pen?"반사 + 형광!":"반사만",{tone:S.pen?"sun":"mute"})],W:[{...link(uv,sw),flow:go2(1.2,"sun",2)},{...link(sw,br),arrow:1,flow:go2(S.pen?.9:1.8,"sun",S.pen?3:1)}],V:[[215,0,175]]};
       }},
      {n:"야광 별",k:"직접 해보기",h:"불을 꺼도 한참 빛나는 비밀이에요",
       b:`<p>방 불을 끄면 형광은 바로 꺼지지만, 천장의 <b>야광 별</b>은 한참 빛나요. 조명과 재료를 바꿔 비교해 보세요.</p>`,
       c:S=>ctl(picks("방 조명","lamp",["불 켜짐 (충전)","불 끔 (어둠)"],S.lamp)+GAP+picks("스티커 재료","matG",["형광","야광 (인광)"],S.matG))+`<p>${!S.lamp?"빛을 받아 전자가 높은 계단으로 올라가 에너지를 모으고 있어요.":S.matG?"야광(<b>인광</b>)은 전자가 중간 <b>쉼터</b>에 잠시 머물렀다가 천천히 내려와 어둠 속에서도 오래 빛나요.":"형광은 쉼터가 없어 전자가 곧장 내려와 버려요. 불을 끄자마자 어두워져요."}</p>`,
       r:`비상구 표지판이나 시계 바늘에도 이런 야광(축광) 재료를 써서 정전 때 길을 찾을 수 있게 해요.`,
       scene:S=>{
         const glow=!S.lamp||S.matG;
         const b0=part("bar","el0",-230,0,{w:52,d:52,h:22,m:"navy"});
         const b1=part("bar","el1",-145,0,{w:52,d:52,h:S.matG?78:22,m:S.matG?"green":"off"});
         const b2=part("bar","el2",-60,0,{w:52,d:52,h:132,m:S.lamp?"steel":"sun"});
         const st=part("lifechem3Beaker","yst",165,0,{kind:"plate",w:116,d:116,h:22,col:glow?"#4ade80":"#334155",glow:glow?1:0,star:1});
         return {B:[b0,b1,b2,st],L:[above(b0,"바닥",{tone:"mute"}),under(b1,S.matG?"중간 쉼터":"쉼터 없음",{tone:S.matG?"ok":"mute"}),above(b2,"높은 계단",{tone:"sun"}),under(st,glow?"빛나는 중":"꺼짐",{tone:glow?"ok":"mute"})],W:[{...link(b2,st),arrow:1,flow:glow?go2(S.matG?2.2:1,"green",2):null}],V:[[-60,0,165]]};
       }},
      {n:"줄어드는 빛",k:"직접 해보기",h:"시간이 갈수록 어두워져요",legend:"밝기 변화는 반감기를 단순화해 계산한 모형이에요.",
       b:`<p>쉼터의 전자가 하나씩 내려오며 빛이 약해져요. 남은 밝기를 계산해 봐요.</p>`,
       c:S=>{ const br=decay(S.mins,S.phos); return ctl(range("불 끈 뒤 시간","mins",S.mins,0,60,5,S.mins+"분","0분","60분")+picks("야광 재료","phos",["옛 황화아연","요즘 스트론튬"],S.phos))+`<p>${S.mins}분 뒤 약 <b>${br}%</b>예요. ${S.phos?"요즘 재료는 천천히 줄어 오래 빛나요.":"옛 재료는 10분마다 절반으로 줄어요."}</p>`; },
       r:`어둠에 눈이 적응하면 밝기가 10% 아래여도 야광이 잘 보여요.`,
       scene:S=>{
         const br=decay(S.mins,S.phos), ts=[0,10,20,30,40,50,60];
         const ck=part("clock","gck",-250,0,{t:S.mins/60});
         const st=part("lifechem3Beaker","gst",-85,0,{kind:"plate",w:96,d:96,h:20,col:br>45?"#4ade80":br>15?"#22c55e":"#166534",glow:br>12?1:0,star:1});
         const bs=chart(ts.map(t=>decay(t,S.phos)),{x:65,sp:40,w:28,d:48,unit:1.35,id:"dc",tone:i=>Math.abs(ts[i]-S.mins)<=5?"sun":"green"});
         return {B:[ck,st,...bs],L:[above(ck,S.mins+"분 경과"),under(st,`밝기 ${br}%`,{tone:br>15?"ok":"mute"}),under(bs[6],"60분 뒤")],V:[[320,0,160]]};
       }},
      {n:"형광등 속",k:"직접 해보기",h:"눈에 안 보이는 자외선을 흰빛으로 바꿔요",
       b:`<p>형광등 유리관 안에서는 전기가 흐르며 <b>자외선</b>이 나와요. 유리 안쪽에 바른 <b>형광체</b> 가루가 이 빛을 바꿔 줘요.</p>`,
       c:S=>ctl(picks("유리관 안쪽","tube",["형광체 없음 (자외선만)","형광체 바름 (흰빛)"],S.tube))+`<p>${S.tube?"안쪽 형광체가 자외선을 흡수해 빨강·초록·파랑 빛을 고루 내놓아요. 셋이 합쳐져 밝은 <b>흰빛</b>이 돼요.":"수은 증기가 내는 자외선은 눈에 안 보이고 해로워요. 형광체 없이는 조명으로 쓸 수 없어요."}</p>`,
       r:`형광등 안에는 적은 양의 수은이 들어 있어요. 다 쓴 형광등은 깨뜨리지 말고 전용 수거함에 안전하게 버려요.`,
       scene:S=>{
         const pw=part("chip","fpw",-220,0,{w:80,d:80,m:"sun",text:"전기",fs:16});
         const tb=part("lifechem3Beaker","ftb",0,0,{w:96,d:96,h:112,col:S.tube?"#fef9c3":"#7c3aed",lvl:.82,glow:1});
         const mt=part("bar","fmt",215,0,{w:68,d:62,h:S.tube?140:26,m:S.tube?"sun":"violet",grow:1});
         return {B:[pw,tb,mt],L:[under(pw,"전극 방전"),above(tb,S.tube?"형광체 → 흰빛":"자외선만 발생",{tone:S.tube?"sun":"bad"}),under(mt,S.tube?"보이는 밝기 높음":"눈에 안 보임")],W:[{...link(pw,tb),flow:go2(1.1,"sun",2)},{...link(tb,mt),arrow:1,flow:go2(1.2,S.tube?"sun":"acc",2)}],V:[[215,0,170]]};
       }},
      {n:"반딧불",k:"직접 해보기",h:"전기도 햇빛도 없이 화학 반응으로 빛나요",legend:"에너지 중 빛으로 바뀌는 비율은 대표적인 어림값이에요.",
       b:`<p>반딧불이 배 속에서는 <b>화학 반응</b>으로 빛을 만들어요. 전구·LED와 빛 효율을 비교해 보세요.</p>`,
       c:S=>{ const b=BIO[S.bio]; return ctl(picks("빛 내는 방식","bio",BIO.map(x=>x[0]),S.bio))+`<p>${b[6]}</p>`; },
       r:`심해 물고기나 야광충도 비슷한 생물 발광을 써요. 콘서트 야광봉도 두 액체가 섞이며 화학 발광으로 빛나는 원리예요.`,
       scene:S=>{
         const b=BIO[S.bio];
         const bk=part("lifechem3Beaker","bbk",-185,0,{col:b[3],lvl:.78,glow:1});
         const bl=part("bar","blt",55,0,{w:74,d:64,h:b[4],m:"sun",grow:1});
         const bh=part("bar","bht",205,0,{w:74,d:64,h:b[5],m:"bad",grow:1});
         return {B:[bk,bl,bh],L:[under(bk,b[0]),above(bl,`빛 ${b[1]}`,{tone:"sun"}),above(bh,`열 ${b[2]}`,{tone:S.bio===0?"bad":"mute"})],V:[[205,0,170]]};
       }},
      {n:"검은 빛",k:"직접 해보기",h:"자외선 손전등 아래 숨은 빛을 찾아요",
       b:`<p><b>블랙라이트</b>는 보라빛 끝자락과 약한 자외선을 내는 등이에요. 어두운 곳에서 물건들을 비춰 보세요.</p>`,
       c:S=>ctl(picks("비춰 볼 물건","bl",BL.map(x=>x[0]),S.bl))+`<p><b>${BL[S.bl][1]}</b> ${BL[S.bl][3]}</p>`,
       r:`자외선 손전등은 눈을 향해 직접 비추지 마요. 강한 자외선은 눈의 수정체와 망막에 부담을 줄 수 있어요.`,
       scene:S=>{
         const b=BL[S.bl], uv=part("chip","bluv",-205,0,{w:84,d:84,m:"violet",text:"UV",fs:20});
         const tg=S.bl===0?part("doc","bltg",155,0,{w:68,d:26,h:88,m:"sun"}):S.bl===1?part("lifechem3Beaker","bltg",155,0,{kind:"plate",w:110,d:110,h:22,col:"#93c5fd",glow:1}):S.bl===2?part("doc","bltg",155,0,{w:68,d:26,h:88,m:"off"}):part("lifechem3Beaker","bltg",155,0,{col:"#38bdf8",lvl:.8,glow:1});
         return {B:[uv,tg],L:[under(uv,"블랙라이트"),above(tg,b[1],{tone:b[2]?"sun":"mute"}),under(tg,b[0])],W:[{...link(uv,tg),arrow:1,flow:go2(1.2,"acc",2)}]};
       }},
      {n:"빛의 색",k:"직접 해보기",h:"에너지 계단 간격이 빛의 색을 정해요",legend:"파장은 공식 λ ≈ 1240 ÷ 에너지(eV)로 계산했어요.",
       b:`<p>전자가 내려오는 <b>에너지 간격</b>이 클수록 파장이 짧은 보라 쪽 빛이 나오고, 작을수록 빨강 쪽 빛이 나와요.</p>`,
       c:S=>{ const [lam,nm,hex]=evInfo(S.ev); return ctl(range("에너지 간격","ev",S.ev,18,31,1,(S.ev/10).toFixed(1)+" eV","작음 (빨강)","큼 (보라)"))+`<p>${dot(hex)} 1240 ÷ ${(S.ev/10).toFixed(1)} = 약 <b>${lam} nm (${nm})</b> 빛이 나와요.</p>`; },
       r:`LED도 반도체 안의 에너지 간격을 조절해 빨강·초록·파랑 빛을 만들어요. 빛의 파장 성질은 ‘카메라와 렌즈’ 앱과 이어져요.`,
       scene:S=>{
         const [lam,nm,hex]=evInfo(S.ev);
         const lo=part("bar","ev0",-215,0,{w:58,d:58,h:22,m:"navy"});
         const hi=part("bar","ev1",-95,0,{w:58,d:58,h:22+(S.ev-17)*9.5,m:"sun",grow:1});
         const pl=part("lifechem3Beaker","evp",165,0,{kind:"plate",w:116,d:116,h:24,col:hex,glow:1});
         return {B:[lo,hi,pl],L:[under(lo,"낮은 계단"),above(hi,`${(S.ev/10).toFixed(1)} eV`,{tone:"sun"}),above(pl,`${lam}nm · ${nm}`,{tone:"sun"})],W:[{...link(hi,pl),arrow:1,flow:go2(1.2,"sun",2)}],V:[[-95,0,180]]};
       }}
    ]
  };
})();

/* ───────── 5. UVSCREEN: 자외선을 막는 화학 (7단계) ───────── */
const UVSCREEN=(()=>{
  const RAY=[
    ["적외선",900,"#94a3b8","파장이 길고 에너지가 낮아 주로 따뜻함(열)을 전해요."],
    ["빨강",650,"#ef4444","눈에 보이는 빛 중 에너지가 가장 낮은 쪽이에요."],
    ["초록",530,"#22c55e","우리 눈이 가장 민감하게 느끼는 영역이에요."],
    ["파랑",450,"#3b82f6","가시광선 중 파장이 짧고 에너지가 큰 편이에요."],
    ["UVA",360,"#8b5cf6","눈에 안 보이지만 에너지가 커서 피부 깊숙이 영향을 줘요."],
    ["UVB",300,"#6d28d9","에너지가 아주 커서 피부 겉을 태우고 세포에 손상을 줄 수 있어요."]
  ];
  const UVT=[
    ["UVA (315~400nm)","대부분 통과","진피 (깊은 층)","오존층과 유리창도 꽤 통과해요. 피부 깊은 <b>진피</b>까지 닿아 탄력을 줄이고 주름을 만들어요.",18],
    ["UVB (280~315nm)","일부 통과","표피 (겉 층)","오존층이 대부분 막아 주지만 일부가 닿아요. 피부 겉(<b>표피</b>)을 붉게 태우고 화상을 일으켜요.",64],
    ["UVC (280nm 미만)","거의 막힘","오존층에서 차단","에너지가 가장 세지만, 다행히 대기권의 <b>오존층</b>에서 거의 모두 흡수돼 땅에는 거의 안 내려와요.",148]
  ];
  const FLT=[
    ["무기 차단제","산란 + 흡수","다소 하얌","산화아연·이산화타이타늄 알갱이가 자외선을 사방으로 <b>흩뜨리고 일부 흡수</b>해요. 피부 자극이 적은 편이지만 하얗게 들뜰 수 있어요."],
    ["유기 차단제","흡수 → 약한 열","투명함","유기 분자가 자외선을 <b>흡수</b>한 뒤, 피부에 무해한 아주 약한 <b>열</b>로 바꿔 내보내요. 투명하고 부드럽게 발려요."],
    ["혼합 차단제","두 방식 함께","균형 잡힘","무기와 유기 성분을 함께 넣어 발림성과 넓은 자외선 차단 효과를 골고루 챙겨요."]
  ];
  const SPFS=[15,30,50];
  const effSpf=d=>Math.pow(50,d/100);
  const WEAR=[
    ["맨얼굴·반팔","그대로 노출",150,"bad","가리는 것이 없어 자외선이 피부에 그대로 닿아요."],
    ["얇은 흰 면티","상당량 통과",92,"sun","얇고 성긴 흰 옷은 빛이 꽤 통과해요(대략 UPF 5~10 안팎). 젖으면 더 잘 통과해요."],
    ["촘촘한 긴팔","대부분 차단",26,"green","촘촘히 짠 두껍거나 어두운 옷감은 자외선을 크게 막아 줘요(UPF 30~50+ 수준)."],
    ["모자 + 그늘","크게 줄어듦",16,"green","챙 넓은 모자와 그늘·양산을 함께 쓰면 얼굴과 목에 닿는 직사광선을 크게 줄여요."]
  ];
  const LENS=[
    ["맨눈","작음","보통",0.22,78,"sun","눈이 부셔서 동공이 작게 오므라들어요. 그래도 강한 자외선이 일부 눈으로 들어와요."],
    ["색만 어두운 렌즈","커짐 (주의!)","더 많아짐 (위험!)",0.46,142,"bad","어두워져 <b>동공</b>이 크게 열리는데 자외선은 그대로 통과해, <b>오히려 눈 속으로 더 많이</b> 들어올 수 있어요!"],
    ["UV400 선글라스","커짐 (안전)","거의 차단",0.46,12,"green","렌즈 속 자외선 흡수 물질이 파장 400nm 이하 자외선을 99% 이상 막아 눈을 지켜 줘요."]
  ];

  return {
    id:"uvscreen",title:"자외선을 막는 화학",sub:"자외선의 에너지부터 차단제 원리, SPF 계산, 옷과 선글라스까지 살펴봐요.",legend:EX,
    key:"자외선 UVA UVB UVC 오존층 무기자차 유기자차 산화아연 SPF PA 차단율 선글라스 UV400",
    init:()=>({step:0,ray:4,uvt:0,flt:0,spfi:1,dose:50,wear:2,lens:2}),
    goals:[["파장과 빛의 에너지",0],["UVA·UVB와 피부 층",1],["무기·유기 차단 원리",2],["SPF 차단율 계산",3],["바르는 양과 덧바름",4],["옷·모자·그늘의 몫",5],["UV400 선글라스",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const r=RAY[S.ray]; return [["파장",r[1]+" nm",0],["광자 에너지",(1240/r[1]).toFixed(1)+" eV",1]]; }
      if(s===1){ const u=UVT[S.uvt]; return [["오존층",u[1],0],["닿는 곳",u[2],1]]; }
      if(s===2){ const f=FLT[S.flt]; return [["차단 방식",f[1],1],["발림성",f[2],0]]; }
      if(s===3){ const n=SPFS[S.spfi]; return [["UVB 차단율",(100-100/n).toFixed(1)+"%",1],["통과 비율",(100/n).toFixed(1)+"%",0]]; }
      if(s===4){ const e=effSpf(S.dose); return [["바른 양",S.dose+"%",0],["실제 기대 SPF","약 "+e.toFixed(1),1],["UVB 차단",(100-100/e).toFixed(1)+"%",1]]; }
      if(s===5) return [["차림",WEAR[S.wear][0],0],["피부에 닿는 UV",WEAR[S.wear][1],1]];
      const l=LENS[S.lens]; return [["동공 크기",l[1],0],["눈 속 자외선",l[2],1]];
    },
    steps:[
      {n:"빛의 에너지",k:"직접 해보기",h:"파장이 짧을수록 에너지가 커요",legend:"광자 1개 에너지는 공식 E ≈ 1240 ÷ 파장(nm)으로 계산했어요.",
       b:`<p>햇빛에는 눈에 보이는 빛뿐 아니라 <b>적외선</b>과 <b>자외선</b>도 섞여 있어요. 종류마다 파장과 에너지를 비교해 봐요.</p>`,
       c:S=>{ const r=RAY[S.ray]; return ctl(picks("빛의 종류","ray",RAY.map(x=>x[0]),S.ray))+`<p>파장 <b>${r[1]} nm</b> → 에너지 약 <b>${(1240/r[1]).toFixed(1)} eV</b>. ${r[3]}</p>`; },
       r:`파장이 짧을수록 빛 알갱이 하나의 에너지가 커져요. 빛의 파장과 굴절 성질은 ‘카메라와 렌즈’ 앱에서 이어져요.`,
       scene:S=>{
         const vals=RAY.map(r=>1240/r[1]);
         const B=chart(vals,{sp:76,w:52,d:58,unit:36,id:"uvr",tone:i=>i===S.ray?"sun":i>=4?"violet":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${RAY[i][0]}`,{tone:i===S.ray?"sun":"mute"})),V:[[0,0,175]]};
       }},
      {n:"피부 속까지",k:"직접 해보기",h:"자외선마다 닿는 깊이가 달라요",legend:"오존층과 피부 층 도달 깊이를 단순화한 그림이에요.",
       b:`<p>자외선은 파장에 따라 <b>UVA, UVB, UVC</b>로 나눠요. 대기권의 오존층을 지나 피부 어디까지 닿는지 확인해 봐요.</p>`,
       c:S=>{ const u=UVT[S.uvt]; return ctl(picks("자외선 종류","uvt",["UVA","UVB","UVC"],S.uvt))+`<p><b>${u[0]}</b>: ${u[3]}</p>`; },
       r:`흐린 날이나 창가에서도 UVA는 꽤 들어와요. 여름 한낮뿐 아니라 사계절 자외선 관리가 필요한 까닭이에요.`,
       scene:S=>{
         const u=UVT[S.uvt];
         const l0=part("pad","sk0",0,0,{w:220,d:150,h:36,m:"card"});
         const l1=part("pad","sk1",0,0,{w:220,d:150,h:34,z:38,m:"sun"});
         const oz=part("pad","sk2",0,0,{w:220,d:150,h:14,z:140,m:"acc"});
         const mk=part("lifechem3Beaker","skm",0,0,{kind:"plate",w:42,d:42,h:10,z:u[4],col:"#7c3aed",glow:1});
         return {B:[l0,l1,oz,mk],L:[{id:"ozL",x:-210,y:0,z:128,dy:0,text:"오존층",tone:"mute"},{id:"epL",x:195,y:0,z:58,dy:0,text:"표피 (겉)",tone:S.uvt===1?"bad":"mute"},{id:"drL",x:-210,y:0,z:14,dy:0,text:"진피 (속)",tone:S.uvt===0?"bad":"mute"},{id:"uvL",x:0,y:0,z:265,dy:-10,text:`${["UVA → 진피","UVB → 표피","UVC → 오존층 차단"][S.uvt]}`,tone:S.uvt===2?"ok":"bad"}],W:[{p:[[0,0,242],[0,0,u[4]+12]],tone:S.uvt===2?"acc thick":"bad thick",arrow:1,over:1}],V:[[0,0,280]]};
       }},
      {n:"막는 두 방법",k:"직접 해보기",h:"튕겨 내거나, 흡수해 열로 바꿔요",
       b:`<p>자외선 차단 성분은 크게 <b>무기 차단제</b>와 <b>유기 차단제</b>로 나뉘어요. 피부 위에서 자외선을 막는 방식을 비교해요.</p>`,
       c:S=>{ const f=FLT[S.flt]; return ctl(picks("차단제 종류","flt",["무기 차단제","유기 차단제","혼합 차단제"],S.flt))+`<p><b>${f[0]}</b>: ${f[3]}</p>`; },
       r:`무기 차단제는 자외선을 반사만 한다고 흔히 말하지만, 실제로는 사방으로 흩뜨림(산란)과 흡수가 함께 일어나요.`,
       scene:S=>{
         const sk=part("pad","fsk",0,0,{w:240,d:160,h:24,m:"card"});
         const ct=part("lifechem3Beaker","fct",0,0,{kind:"plate",w:210,d:136,h:14,z:24,col:S.flt===0?"#f8fafc":S.flt===1?"#fde68a":"#fef3c7",grains:S.flt!==1?1:0});
         const uv=part("chip","fuv",-220,0,{w:76,d:76,z:95,m:"violet",text:"UV",fs:18});
         const out=S.flt===1?part("bar","fout",220,0,{w:64,d:58,h:42,m:"sun"}):part("safe","fout",220,0,{icon:"shield",m:"green"});
         const W=[{p:[[-170,0,120],[-10,0,42]],tone:"bad thick",arrow:1,over:1}];
         if(S.flt!==1) W.push({p:[[10,0,42],[165,-30,125]],tone:"acc thick",arrow:1,over:1});
         if(S.flt!==0) W.push({p:[[10,0,42],[175,10,36]],tone:"sun",arrow:1,over:1});
         return {B:[sk,ct,uv,out],L:[under(sk,"피부 + 차단층"),above(uv,"자외선",{tone:"bad"}),above(out,S.flt===0?"흩뜨려 막음":S.flt===1?"약한 열로 방출":"산란 + 흡수",{tone:"ok"})],W,V:[[0,0,180]]};
       }},
      {n:"SPF의 뜻",k:"직접 해보기",h:"SPF가 두 배면 차단도 두 배일까요?",legend:"이론상 UVB 차단율은 1 − (1 ÷ SPF)로 계산했어요.",
       b:`<p><b>SPF</b>는 통과하는 UVB를 몇 분의 1로 줄이는지 뜻해요. SPF 30이면 자외선 30개 중 1개만 통과한다는 뜻이에요.</p>`,
       c:S=>{ const n=SPFS[S.spfi], blk=(100-100/n).toFixed(1), pas=(100/n).toFixed(1); return ctl(picks("SPF 지수","spfi",["SPF 15","SPF 30","SPF 50"],S.spfi))+`<p>1 − 1/${n} = <b>${blk}% 차단</b>, <b>${pas}% 통과</b>해요. ${S.spfi===2?"SPF 30(96.7%)과 차이는 1.3%p지만, 통과하는 자외선은 3.3%에서 2.0%로 줄어요.":"숫자가 커질수록 차단율 차이는 작아져요. SPF 50과 비교해 보세요."}</p>`; },
       r:`SPF는 주로 UVB 차단 지수예요. UVA 차단 정도는 ‘PA+’부터 ‘PA++++’까지 + 개수로 표시하니 둘 다 살펴요.`,
       scene:S=>{
         const n=SPFS[S.spfi], blk=100-100/n, pas=100/n;
         const bt=part("lifechem3Beaker","sbt",-205,0,{col:"#fef3c7",lvl:.8,lbl:`SPF${n}`});
         const b1=part("bar","sbl",25,0,{w:74,d:64,h:blk*1.5,m:"green",grow:1});
         const b2=part("bar","sps",195,0,{w:74,d:64,h:Math.max(8,pas*10),m:"bad",grow:1});
         return {B:[bt,b1,b2],L:[under(bt,`SPF ${n}`),above(b1,`차단 ${blk.toFixed(1)}%`,{tone:"ok"}),above(b2,`통과 ${pas.toFixed(1)}%`,{tone:"bad"})],V:[[195,0,175]]};
       }},
      {n:"바르는 양",k:"직접 해보기",h:"얇게 바르면 차단력이 크게 떨어져요",legend:"권장량(2 mg/cm²) 대비 비율 p에 대해 SPF^p로 어림한 단순 모형이에요.",
       b:`<p>SPF 50은 피부 1 cm²당 <b>2 mg</b>을 고르게 발랐을 때 잰 값이에요. 권장량보다 적게 바르면 실제 효과가 얼마나 줄까요?</p>`,
       c:S=>{ const e=effSpf(S.dose), eb=(100-100/e).toFixed(1); return ctl(range("권장량 대비 바른 양","dose",S.dose,25,100,25,S.dose+"%","1/4만","권장량"))+`<p>SPF 50 제품을 ${S.dose}%만 바르면 실제 효과는 <b>약 SPF ${e.toFixed(1)}</b>(차단 약 ${eb}%) 수준으로 떨어져요.</p>`; },
       r:`땀이나 물에 지워지므로 야외에서는 2~3시간마다 덧바르는 것이 좋아요. 얇게 한 번 바르기보다 적정량을 고르게 펴 발라요.`,
       scene:S=>{
         const e=effSpf(S.dose), cnt=S.dose/25;
         const sk=part("pad","dsk",-145,0,{w:190,d:140,h:16,m:"card"});
         const strips=seq(cnt,i=>part("lifechem3Beaker","ds"+i,-205+i*40,0,{kind:"plate",w:30,d:112,h:10,z:16,col:"#fef3c7"}));
         const br=part("bar","dbr",165,0,{w:78,d:68,h:Math.max(12,e*3.1),m:e>=40?"green":e>=15?"sun":"bad",grow:1});
         return {B:[sk,...strips,br],L:[under(sk,`바른 양 ${S.dose}%`),above(br,`실제 약 SPF ${e.toFixed(1)}`,{tone:e>=40?"ok":"bad"})],W:[{...link(sk,br),arrow:1}],V:[[165,0,180]]};
       }},
      {n:"옷과 모자",k:"직접 해보기",h:"가리는 것도 훌륭한 자외선 차단이에요",legend:"차단 정도는 옷감의 두께와 짠 정도에 따라 달라지는 대표적인 어림값이에요.",
       b:`<p>차단제만큼이나 <b>옷, 모자, 그늘</b>도 큰 몫을 해요. 외출 차림에 따라 피부에 닿는 자외선이 얼마나 줄어드는지 봐요.</p>`,
       c:S=>{ const w=WEAR[S.wear]; return ctl(picks("외출 차림","wear",WEAR.map(x=>x[0]),S.wear))+`<p>${w[4]}</p>`; },
       r:`옷의 자외선 차단 등급은 UPF로 표시해요. 차단제만 믿기보다 옷·모자·그늘을 함께 쓰는 것이 가장 안전해요.`,
       scene:S=>{
         const w=WEAR[S.wear];
         const pr=part("person","wpr",-155,0,{w:46,d:46,h:66,m:["bad","white","navy","green"][S.wear]});
         const sh=S.wear===3?[part("pad","wsh",-155,0,{w:124,d:110,h:10,z:96,m:"acc"})]:[];
         const br=part("bar","wbr",155,0,{w:78,d:68,h:w[2],m:w[3],grow:1});
         return {B:[pr,...sh,br],L:[under(pr,w[0]),...(sh.length?[above(sh[0],"그늘 · 모자",{tone:"ok"})]:[]),above(br,`닿는 UV: ${w[1]}`,{tone:S.wear>=2?"ok":S.wear===1?"sun":"bad"})],W:[{...link(pr,br),arrow:1}],V:[[155,0,175]]};
       }},
      {n:"선글라스",k:"직접 해보기",h:"어둡기만 하고 자외선 차단이 없다면요?",
       b:`<p>눈도 자외선에 손상될 수 있어요. 그런데 색만 어둡고 <b>자외선 차단(UV400)</b>이 없는 렌즈를 쓰면 어떻게 될까요?</p>`,
       c:S=>{ const l=LENS[S.lens]; return ctl(picks("렌즈 고르기","lens",LENS.map(x=>x[0]),S.lens))+`<p>${l[6]}</p>`; },
       r:`선글라스를 고를 때는 색의 진하기보다 ‘UV400’ 또는 ‘자외선 99% 이상 차단’ 표시를 꼭 확인해요.`,
       scene:S=>{
         const l=LENS[S.lens];
         const ln=part("lifechem3Beaker","sln",-210,0,{kind:"plate",w:84,d:84,h:S.lens===0?6:18,col:S.lens===0?"#e2e8f0":S.lens===1?"#334155":"#1e293b"});
         const eye=part("lifechem3Beaker","sey",0,0,{kind:"plate",w:106,d:106,h:22,col:"#f8fafc",pupil:l[3]});
         const br=part("bar","sbr",235,0,{w:70,d:62,h:l[4],m:l[5],grow:1});
         return {B:[ln,eye,br],L:[above(ln,l[0]),under(eye,`동공 ${l[1]}`,{tone:S.lens===1?"bad":"mute"}),under(br,`눈 속 UV: ${l[2]}`,{tone:S.lens===2?"ok":S.lens===1?"bad":"sun"})],W:[{...link(ln,eye),tone:S.lens===2?"cut":"bad",arrow:1,flow:S.lens===2?null:go2(1.1,"bad",S.lens===1?3:1)}],V:[[235,0,170]]};
       }}
    ]
  };
})();
