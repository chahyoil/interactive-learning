"use strict";
/* ═════════ 1장 전용 부품 (이름은 signal1로 시작) ═════════ */
{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), q1=v=>v.toFixed(1);
  // 파형·표본·계단·주파수 막대를 그리는 계측기
  ART.signal1Scope=(w,d,h,o)=>{
    const Y=d*.62, sx=w*.05, sw=w*.9, sz=h*.2, sh=h*.72;
    let s=cube(w*.28,d*.18,0,w*.44,d*.7,5,MAT.steel)+cube(w*.44,d*.4,5,w*.12,6,h*.11,MAT.steel)
      +cube(0,d*.36,h*.14,w,d*.26,h*.86,mat(o,"navy"))+onF(sx,sz,sw,sh,Y,"#101a30");
    // 눈금선
    const lv=o.levels||0;
    if(lv>=2&&lv<=16){
      for(let i=0;i<lv;i++){ const z=sz+sh*(i+.5)/lv; s+=line([[sx+2,Y,z],[sx+sw-2,Y,z]],"rgba(255,255,255,.16)",1); }
    } else {
      for(const f of [.25,.5,.75]) s+=line([[sx+2,Y,sz+sh*f],[sx+sw-2,Y,sz+sh*f]],f===.5?"rgba(255,255,255,.22)":"rgba(255,255,255,.1)",1);
    }
    const at=(u,v)=>[sx+sw*(.04+.92*clamp(u,0,1)),Y,sz+sh*(.08+.84*clamp(v,0,1))];
    // 주파수 막대
    if(o.bars){
      const n=o.bars.length, bw=sw*.92/n;
      o.bars.forEach((b,i)=>{
        const v=typeof b==="number"?b:b.v, dim=typeof b==="object"&&b.dim;
        const col=typeof b==="object"&&b.col?b.col:dim?"#394761":"#5ab0ff";
        const bh=Math.max(2,sh*.82*clamp(v,0,1));
        s+=onF(sx+sw*.04+i*bw+bw*.14,sz+sh*.08,bw*.72,bh,Y,col);
      });
    }
    // 한계선(곡선)
    if(o.curve&&o.curve.length>1){
      const n=o.curve.length-1;
      s+=line(o.curve.map((v,i)=>at(i/n,v)),o.curveC||"#ffc94d",2.4);
    }
    // 세로 차단선
    if(o.cut!==undefined){
      const u=clamp(o.cut,0,1);
      s+=line([at(u,0),at(u,1)],o.cutC||"#ff6b57",2.2);
    }
    // 원본 파형
    if(o.wave&&o.wave.length>1){
      const n=o.wave.length-1;
      s+=line(o.wave.map((v,i)=>at(i/n,v)),o.waveC||"#7cc4ff",2.4);
    }
    // 계단 파형
    if(o.stairs&&o.stairs.length>0){
      const n=o.stairs.length, ptsList=[];
      o.stairs.forEach((v,i)=>{ ptsList.push(at(i/n,v),at((i+1)/n,v)); });
      s+=line(ptsList,o.stairsC||"#ffc94d",2.6);
    }
    // 두 번째 파형(둔갑/복원 등)
    if(o.wave2&&o.wave2.length>1){
      const n=o.wave2.length-1;
      s+=line(o.wave2.map((v,i)=>at(i/n,v)),o.wave2C||"#ff6b57",2.6);
    }
    // 표본 점과 기둥
    if(o.dots){
      o.dots.forEach(([u,v],i)=>{
        const pt=at(u,v), hi=o.hiDot===i;
        if(o.stems) s+=line([at(u,.5),pt],hi?"#ff6b57":"rgba(255,201,77,.65)",hi?2.6:1.6);
        const [cx,cy]=P(...pt);
        s+=`<circle class="n" cx="${q1(cx)}" cy="${q1(cy)}" r="${hi?5:3.4}" style="fill:${hi?"#ff6b57":"#ffc94d"};stroke:#101a30;stroke-width:1.1"/>`;
      });
    }
    if(o.badge) s+=word(o.badge,"F",sx+sw*.5,Y,sz+sh*.92,13,"rgba(255,255,255,.78)");
    return s;
  };
  SIZE.signal1Scope=[250,44,164];

  // 8×8 화소·주파수 조각 액자
  ART.signal1Grid=(w,d,h,o)=>{
    const Y=d*.68, n=o.n||8, sx=w*.08, sw=w*.84, sz=h*.08, sh=h*.84, cw=sw/n, ch=sh/n;
    let s=cube(0,d*.26,0,w,d*.42,h,mat(o,"navy"))+onF(sx-2,sz-2,sw+4,sh+4,Y,"#0e172a");
    const cells=o.cells||[];
    const colOf=v=>{
      if(typeof v==="string") return v;
      const g=Math.round(clamp(v,0,1)*255);
      if(o.tint==="r") return `rgb(${g},45,45)`;
      if(o.tint==="g") return `rgb(45,${g},65)`;
      if(o.tint==="b") return `rgb(55,95,${g})`;
      if(o.tint==="cb"){ const k=clamp(v,0,1); return `rgb(${Math.round(230-k*140)},${Math.round(210-k*70)},${Math.round(80+k*165)})`; }
      if(o.tint==="cr"){ const k=clamp(v,0,1); return `rgb(${Math.round(80+k*165)},${Math.round(205-k*120)},${Math.round(130-k*60)})`; }
      return `rgb(${g},${g},${g})`;
    };
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){
      const idx=r*n+c, v=cells[idx]??0.5, x=sx+c*cw, z=sz+(n-1-r)*ch;
      const off=o.mark&&!o.mark[idx];
      s+=onF(x,z,cw+.3,ch+.3,Y,off?"#1b263d":colOf(v));
      if(off) s+=line([[x+cw*.25,Y,z+ch*.25],[x+cw*.75,Y,z+ch*.75]],"rgba(255,107,87,.35)",1);
    }
    if(o.tiles>1){
      const step=n/o.tiles;
      for(let i=1;i<o.tiles;i++){
        s+=line([[sx+i*step*cw,Y,sz],[sx+i*step*cw,Y,sz+sh]],"rgba(255,201,77,.85)",1.8);
        s+=line([[sx,Y,sz+i*step*ch],[sx+sw,Y,sz+i*step*ch]],"rgba(255,201,77,.85)",1.8);
      }
    }
    if(o.pick>=0&&o.pick<n*n){
      const r=Math.floor(o.pick/n), c=o.pick%n, x=sx+c*cw, z=sz+(n-1-r)*ch;
      s+=line([[x,Y,z],[x+cw,Y,z],[x+cw,Y,z+ch],[x,Y,z+ch],[x,Y,z]],"#ffc94d",2.4);
    }
    return s;
  };
  SIZE.signal1Grid=[144,34,144];

  // 동영상 한 장면(I/P 프레임 카드)
  ART.signal1Frame=(w,d,h,o)=>{
    const Y=d*.68, kind=o.kind||"I", sx=w*.08, sw=w*.84, sz=h*.14, sh=h*.58;
    const headCol=kind==="bad"?"#ef6252":kind==="P"?"#f0b949":kind==="diff"?"#8e72c9":"#4da66d";
    let s=cube(0,d*.28,0,w,d*.4,h,mat(o,"navy"))+onF(sx,sz+sh+3,sw,h*.19,Y,headCol);
    // 필름 구멍
    for(let i=0;i<5;i++) s+=onF(w*(.1+i*.19),h*.04,w*.09,h*.06,Y,"#cbd5e1");
    if(o.label) s+=word(o.label,"F",w*.5,Y,sz+sh+h*.125,14,kind==="P"?"#1c2940":"#fff");
    const pos=clamp(o.pos??0.35,0.14,0.86);
    if(o.glitch){
      s+=onF(sx,sz,sw,sh,Y,"#1a2238");
      const gc=["#ef6252","#5fe08a","#8e72c9","#f0b949","#2c3a59","#e879b9"];
      for(let r=0;r<4;r++) for(let c=0;c<4;c++)
        s+=onF(sx+c*sw/4+((r%2)?2:-1),sz+r*sh/4,sw/4-.5,sh/4-.5,Y,gc[(r*5+c*3)%gc.length]);
      s+=ico("x","F",w*.5,Y,sz+sh*.5,h*.36,"#fff",3.2);
    } else if(o.diffOnly){
      s+=onF(sx,sz,sw,sh,Y,"#162038");
      if(o.prev!==undefined){
        const [ax,ay]=P(sx+sw*clamp(o.prev,0.14,0.86),Y,sz+sh*.46);
        s+=`<circle class="n" cx="${q1(ax)}" cy="${q1(ay)}" r="7" style="fill:none;stroke:rgba(255,255,255,.35);stroke-width:1.8;stroke-dasharray:3 2"/>`;
      }
      const [bx,by]=P(sx+sw*pos,Y,sz+sh*.46);
      s+=`<circle class="n" cx="${q1(bx)}" cy="${q1(by)}" r="8" style="fill:#ffc94d"/>`;
    } else {
      // 하늘과 언덕
      s+=onF(sx,sz+sh*.34,sw,sh*.66,Y,o.blur?"#8ebce0":"#a7d3f5")+onF(sx,sz,sw,sh*.36,Y,o.blur?"#6aa678":"#7cc48d");
      if(o.blur){
        for(let i=0;i<4;i++) s+=onF(sx+i*sw/4,sz+sh*.34,sw/4-.6,sh*.33,Y,i%2?"#96c4e6":"#82b4da");
      }
      if(o.prev!==undefined){
        const p0=clamp(o.prev,0.14,0.86), zc=sz+sh*.52;
        s+=line([[sx+sw*p0,Y,zc],[sx+sw*pos,Y,zc]],"#ffc94d",2.8);
      }
      const [bx,by]=P(sx+sw*pos,Y,sz+sh*.52);
      s+=`<circle class="n" cx="${q1(bx)}" cy="${q1(by)}" r="${o.blur?8.5:7.5}" style="fill:#ef6252;stroke:#fff;stroke-width:1.4"/>`;
    }
    return s;
  };
  SIZE.signal1Frame=[106,32,96];
}

/* ═════════ 기존 레슨 KEEP["pcm"]에 3단계 이어 붙이기 (총 8단계) ═════════ */
{
  const TAU=2*Math.PI, N8=8;
  const wfn=u=>.62*Math.sin(TAU*u)+.28*Math.sin(TAU*2*u+.6);
  const q4=v=>Math.max(0,Math.min(15,Math.floor((v+1)/2*16)));
  const raw8=seq(N8,i=>{ const u=(i+.5)/N8, v=wfn(u), k=q4(v); return {u,v,k,qv:(k+.5)/16*2-1}; });
  const dense=seq(81,i=>.5+wfn(i/80)*.46);
  // 10개 표본으로 복원 단계
  const N10=10, raw10=seq(N10,i=>{ const u=(i+.5)/N10, v=wfn(u), k=q4(v); return {u,v,qv:(k+.5)/16*2-1}; });
  // 코사인 보간으로 계단을 부드럽게 다듬은 파형
  const smoothWave=seq(81,i=>{
    const x=i/80*N10-.5, i0=Math.max(0,Math.min(N10-1,Math.floor(x))), i1=Math.min(N10-1,i0+1);
    const t=Math.max(0,Math.min(1,x-i0)), c=(1-Math.cos(t*Math.PI))/2;
    return .5+(raw10[i0].qv*(1-c)+raw10[i1].qv*c)*.46;
  });
  const SRS=[8000,22050,44100,48000], BTS=[8,16,24], CHS=[1,2];
  const bps=S=>SRS[S.sr]*BTS[S.bt]*CHS[S.ch], mb3=S=>bps(S)*180/8/1e6, perGB=S=>Math.floor(1000/mb3(S));

  more(KEEP["pcm"],{
    init:{idx:2,smooth:1,sr:2,bt:1,ch:1},
    goals:[["숫자 표로 소리 읽기",0],["숫자를 다시 소리로 되돌리기",1],["표본률·비트·줄 수로 크기 계산",2]],
    steps:[
      {n:"숫자 표",k:"직접 해보기",h:"소리 파일은 결국 숫자 줄이에요",legend:SIM,
       b:`<p>재고 눈금에 맞춘 값들이 차례로 줄을 서요. 4비트라면 한 칸이 <b>0부터 15</b> 사이의 숫자예요. 표본 하나를 골라 읽어 보세요.</p>`,
       c:S=>{ const p=raw8[S.idx], bin=p.k.toString(2).padStart(4,"0");
         return ctl(range("살펴볼 표본","idx",S.idx,0,7,1,`${S.idx+1}번`,"1번","8번"))+`<p>${S.idx+1}번 높이의 눈금은 <b>${p.k}</b>, 비트로 <b>${bin}</b>예요.</p><p>여덟 칸 전체: ${raw8.map((q,i)=>i===S.idx?`<b>${q.k}</b>`:q.k).join(", ")}</p>`; },
       r:`실제 1초짜리 CD 음악 파일은 이런 숫자가 88,200개(왼쪽·오른쪽 합) 줄지어 들어 있어요.`,
       hud:S=>{ const p=raw8[S.idx]; return [["고른 표본",`${S.idx+1}번`,0],["눈금 숫자",String(p.k),1],["4비트 기록",p.k.toString(2).padStart(4,"0"),1]]; },
       scene:S=>{
         const p=raw8[S.idx], bin=p.k.toString(2).padStart(4,"0");
         const sc=part("signal1Scope","sc",-105,0,{w:250,h:168,wave:dense,waveC:"rgba(124,196,255,.5)",dots:raw8.map(q=>[q.u,.5+q.qv*.46]),stems:1,hiDot:S.idx,levels:8});
         const ch=part("chip","mem",185,0,{m:"sun",text:bin,fs:24});
         return {B:[sc,ch],W:[{...link(sc,ch),flow:go2(1.4,"sun",2)}],L:[under(sc,"소리 파형과 표본 8개"),above(ch,`눈금 ${p.k}`,{tone:"sun"}),under(ch,"저장된 4비트")]};
       }},
      {n:"다시 소리로",k:"직접 해보기",h:"계단을 다듬어 원래 소리로 돌려요",legend:SIM,
       b:`<p>숫자를 전압 높이로 바꾸는 부품이 <b>DAC</b>예요. 갓 바꾼 파형은 계단처럼 각져 있어서, 부드럽게 다듬은 뒤 스피커로 보내요.</p>`,
       c:S=>ctl(picks("다듬기 거르개","smooth",["계단 그대로","부드럽게 다듬기"],S.smooth))+`<p>${S.smooth?"뾰족한 모서리를 걷어 내니 원래의 <b>부드러운 파형</b>이 돌아왔어요.":"계단 모서리에 원래 없던 거친 고음이 섞여 있어요."}</p>`,
       r:`스마트폰 이어폰 단자와 블루투스 이어폰 안에도 작은 DAC 칩과 다듬기 거르개가 들어 있어요.`,
       hud:S=>[["다듬기",S.smooth?"켬":"끔",1],["출력 모양",S.smooth?"부드러운 파형":"각진 계단",1]],
       scene:S=>{
         const dac=part("chip","dac",-245,0,{m:"acc",text:"DAC",fs:20});
         const sc=part("signal1Scope","sc",0,0,{w:220,h:160,wave:dense,waveC:"rgba(255,255,255,.28)",stairs:raw10.map(q=>.5+q.qv*.46),stairsC:S.smooth?"rgba(255,201,77,.35)":"#ffc94d",wave2:S.smooth?smoothWave:null,wave2C:"#5fe08a"});
         const sp=part("monitor","spk",235,0,{w:104,h:106,icon:"play",st:S.smooth?"ok":"busy"});
         return {B:[dac,sc,sp],W:[{...link(dac,sc),flow:go2(1.4,"sun",2)},{...link(sc,sp),flow:go2(1.4,S.smooth?"green":"sun",2)}],L:[under(dac,"숫자 → 전압"),above(sc,S.smooth?"다듬은 파형":"각진 계단",{tone:S.smooth?"ok":"sun"}),under(sp,"스피커")]};
       }},
      {n:"크기 직접 계산",k:"직접 해보기",h:"세 값을 바꿔 노래 크기를 재 봐요",legend:SIM,
       b:`<p>압축 없는 소리는 <b>표본률 × 비트 수 × 줄 수</b>로 1초 크기가 정해져요. 세 값을 바꿔 3분짜리 노래 크기를 계산해 보세요.</p>`,
       c:S=>ctl(picks("표본률","sr",["8kHz","22.05kHz","44.1kHz","48kHz"],S.sr)+picks("비트 수","bt",["8비트","16비트","24비트"],S.bt)+picks("소리 줄","ch",["1줄(모노)","2줄(스테레오)"],S.ch))+`<p>3분 노래는 <b>${mb3(S).toFixed(1)}MB</b>, 1GB에 <b>${num(perGB(S))}곡</b> 들어가요.</p>`,
       hud:S=>[["1초 전송량",`${num(bps(S)/1000)}kbps`,0],["3분 노래",`${mb3(S).toFixed(1)}MB`,1],["1GB 저장",`${num(perGB(S))}곡`,1]],
       scene:S=>{
         const m3=mb3(S), kb1=bps(S)/8/1000;
         const b1=part("bar","b1",-185,0,{h:Math.max(8,kb1/288*150),m:"acc",grow:1});
         const b2=part("bar","b2",0,0,{h:Math.max(8,m3/52*150),m:"sun",grow:1});
         const db=part("db","db",200,0,{m:"violet",text:"1GB",fs:20});
         return {B:[b1,b2,db],W:[{...link(b2,db),flow:go2(1.6,"sun",2)}],L:[above(b1,`1초 ${kb1.toFixed(0)}KB`),under(b2,`3분 ${m3.toFixed(1)}MB`,{tone:"sun"}),above(db,`${num(perGB(S))}곡 저장`,{tone:"ok"})],V:[[0,0,185]]};
       }}
    ]
  });
}

/* ═════════ 레슨 2: ALIAS (너무 느리게 재면) ═════════ */
const ALIAS=(()=>{
  const TAU=2*Math.PI;
  // 1단계: 바퀴(실제 10바퀴/초)와 카메라 촬영(fps)
  const appRot=fps=>10-fps*Math.round(10/fps);
  // 4단계: 표본률 슬라이더로 둔갑 파형 계산
  const TONES=[800,1400,2200], WIN4=.004;
  const fSigned=(f,fs)=>f-fs*Math.round(f/fs);
  const fAlias=(f,fs)=>Math.abs(fSigned(f,fs));
  // 7단계: 소리별 필요 주파수와 표본률
  const SRCS=[["전화 목소리",3400],["라디오 음악",15000],["원음 음악",20000]];
  const RATES=[8000,16000,32000,44100,96000];
  const mb1m=r=>r*16*2*60/8/1e6;

  // 바퀴 하나(중심 cx, cy, 각도 ang 라디안)
  const wheel=(id,cx,cy,ang,hiTone)=>{
    const cz=66, r=50;
    const rim={id:id+"r",x:cx-58,y:cy-9,z:cz-58,w:116,d:18,h:116,...WHEEL,tone:"dark"};
    const s1=rod(id+"a",[cx-Math.cos(ang)*r,cz-Math.sin(ang)*r],[cx+Math.cos(ang)*r,cz+Math.sin(ang)*r],{width:9,y:cy+8,t:6,tone:"steel"});
    const s2=rod(id+"b",[cx-Math.cos(ang+Math.PI/2)*r,cz-Math.sin(ang+Math.PI/2)*r],[cx+Math.cos(ang+Math.PI/2)*r,cz+Math.sin(ang+Math.PI/2)*r],{width:9,y:cy+8,t:6,tone:"steel"});
    const mk=rod(id+"m",[cx,cz],[cx+Math.cos(ang)*r,cz+Math.sin(ang)*r],{width:13,y:cy+13,t:7,tone:hiTone});
    return [rim,s1,s2,mk];
  };

  return {
    id:"alias",title:"너무 느리게 재면",sub:"충분히 자주 재지 않으면 높은 소리가 낮은 소리로 둔갑해요.",
    legend:SIM,key:"에일리어싱 나이퀴스트 표본률 44.1kHz 안티앨리어싱 수레바퀴",
    init:()=>({step:0,fps:11,turn:0,spc:2.4,tone:1,fs:2200,flt:1,src:1,rate:3}),
    acts:{spin:(S,dt)=>{ S.turn=(S.turn+dt*1.2)%1; }},
    goals:[["드물게 찍으면 거꾸로 보이는 착시",0],["한 주기에 두 번 이상 재기",1],["나이퀴스트 한계 알기",2],["표본률이 낮아질 때 둔갑 계산",3],["44.1kHz와 미리 거르기",4],["상황에 맞는 표본률 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const a=appRot(S.fps); return [["진짜 회전","앞으로 10바퀴/초",0],["화면 속 회전",S.fps===20?"방향 불명":a===0?"멈춘 듯":a<0?`거꾸로 ${-a}바퀴/초`:`앞으로 ${a}바퀴/초`,1]]; }
      if(s===1) return [["한 주기당 표본",`${S.spc.toFixed(1)}번`,1],["1초 표본률",`${num(S.spc*1000)}Hz`,0]];
      if(s===2) return [["안전한 소리","표본률의 절반 미만",1]];
      if(s===3){ const f=TONES[S.tone], al=fAlias(f,S.fs); return [["진짜 소리",`${num(f)}Hz`,0],["나이퀴스트",`${num(S.fs/2)}Hz`,0],["들리는 소리",`${num(al)}Hz`,1]]; }
      if(s===4) return [["사람 귀 한계","약 20,000Hz",0],["CD 표본률","44,100Hz",1]];
      if(s===5) return [["미리 거르기",S.flt?"켬":"끔",1],["남은 가짜 소리",S.flt?"없음":"900Hz 둔갑!",1]];
      const f=SRCS[S.src][1], r=RATES[S.rate];
      return [["담을 최고음",`${num(f)}Hz`,0],["안전 한계",`${num(r/2)}Hz`,1],["1분 크기",`${mb1m(r).toFixed(1)}MB`,0]];
    },
    steps:[
      {n:"거꾸로 바퀴",k:"직접 해보기",h:"영화 속 수레바퀴가 거꾸로 돌아요",
       b:`<p>바퀴는 1초에 <b>10바퀴</b> 앞으로 돌아요. 카메라가 너무 드물게 찍으면, 다음 사진에 살이 조금 덜 돌아온 자리에 찍혀 거꾸로 보여요.</p>`,
       c:S=>{ const a=appRot(S.fps); return ctl(range("1초에 찍는 사진 수","fps",S.fps,6,24,1,S.fps+"장","6장","24장")+GAP+playBtn("spin","바퀴 돌려 보기",16))+`<p>${S.fps===20?"딱 두 배라 앞뒤를 구분할 수 없어요.":a===0?"한 바퀴마다 찍혀서 <b>멈춘 것처럼</b> 보여요.":a<0?`1초에 <b>${-a}바퀴 거꾸로</b> 도는 것처럼 보여요.`:a<10?`앞으로 돌지만 실제보다 느린 <b>${a}바퀴</b>로 보여요.`:"초당 20장을 넘어 원래 속도와 방향이 보여요."}</p>`; },
       r:`소리도 마찬가지예요. 파동이 떨리는 속도보다 너무 드물게 재면 엉뚱한 소리로 기록돼요.`,
       scene:S=>{
         const a=appRot(S.fps), rev=a<=0&&S.fps!==20;
         const ang1=-S.turn*TAU, ang2=S.fps===20?Math.round(S.turn*4)*Math.PI:-S.turn*(a/10)*TAU;
         const camBox=part("phone","cam",0,40,{icon:"photo",m:"acc"});
         return {B:[...wheel("w1",-185,0,ang1,"sun"),camBox,...wheel("w2",185,0,ang2,rev?"bad":"acc")],
           L:[{id:"l1",x:-185,y:0,z:132,dy:-22,text:"진짜: 앞 10바퀴/초",tone:"mute"},under(camBox,`초당 ${S.fps}장 촬영`),{id:"l2",x:185,y:0,z:132,dy:-22,text:S.fps===20?"방향 불명":a===0?"멈춤":a<0?`거꾸로 ${-a}바퀴/초`:`앞 ${a}바퀴/초`,tone:rev||S.fps===20?"bad":"ok"}],
           V:[[-250,0,150],[250,0,150]]};
       }},
      {n:"주기당 표본",k:"직접 해보기",h:"한 번 떨릴 때 몇 번 재야 할까요?",
       b:`<p>1,000Hz 소리가 3번 떨리는 구간이에요. 파동이 올라갔다 내려가는 모양을 놓치지 않으려면 한 주기에 <b>몇 번</b> 재야 할까요?</p>`,
       c:S=>ctl(range("한 주기당 표본 수","spc",S.spc,1.2,6,.2,S.spc.toFixed(1)+"번","1.2번","6번"))+`<p>${S.spc<2?"2번보다 적으면 꼭대기와 바닥을 건너뛰어 <b>원래보다 느린 선</b>이 그려져요.":S.spc===2?"딱 2번이면 위아래는 잡히지만, 재는 자리에 따라 평평해질 수도 있어요.":"한 주기에 2번을 넘어 원래의 오르내림이 살아나요."}</p>`,
       scene:S=>{
         const cyc=3, n=Math.max(2,Math.floor(S.spc*cyc)), ph=.4;
         const wv=seq(121,i=>.5+.42*Math.sin(TAU*cyc*i/120+ph));
         const dots=seq(n,i=>{ const u=i/(S.spc*cyc); return [u,.5+.42*Math.sin(TAU*cyc*u+ph)]; }).filter(q=>q[0]<=1);
         const fs=S.spc*1000, fsig=fSigned(1000,fs);
         const w2=S.spc<2?seq(121,i=>.5+.42*Math.sin(TAU*(fsig/1000)*cyc*i/120+ph)):null;
         const sc=part("signal1Scope","sc",0,0,{w:320,h:186,wave:wv,waveC:S.spc<2?"rgba(124,196,255,.38)":"#7cc4ff",wave2:w2,wave2C:"#ff6b57",dots,stems:1});
         return {B:[sc],L:[above(sc,S.spc<2?"꼭대기를 놓쳐 느리게 보여요":"오르내림을 모두 잡았어요",{tone:S.spc<2?"bad":"ok"}),under(sc,`1,000Hz 파동 · 표본률 ${num(fs)}Hz`)]};
       }},
      {n:"나이퀴스트",k:"개념",h:"담을 수 있는 한계는 표본률의 절반",legend:EX,
       b:`<p>파동 하나를 알아보려면 위와 아래, 적어도 두 점이 필요해요. 그래서 안전하게 담을 수 있는 가장 높은 소리는 <b>표본률의 절반</b> 미만이에요.</p><p>이 경계를 <b>나이퀴스트 한계</b>라고 불러요. 이를 넘긴 소리는 낮은 소리로 접혀 들어와요.</p>`,
       r:`이 원리를 정리한 해리 나이퀴스트와 클로드 섀넌의 이름을 따 표본화 정리라고 해요.`,
       scene:()=>{
         const rows=[["전화 8k → 4kHz",4,"acc"],["CD 44.1k → 22.05kHz",22.05,"green"],["녹음 96k → 48kHz",48,"sun"]];
         const B=rows.map(([,v,m],i)=>part("bar","nq"+i,-210+i*210,0,{h:18+v*3.1,m,grow:1,delay:i*70}));
         return {B,L:[above(B[0],rows[0][0]),under(B[1],rows[1][0],{tone:"ok"}),above(B[2],rows[2][0],{tone:"sun"})],V:[[0,0,190]]};
       }},
      {n:"낮은 소리 둔갑",k:"직접 해보기",h:"표본률을 낮추면 낮은 소리로 둔갑해요",
       b:`<p>표본률을 낮춰 보세요. 나이퀴스트 한계(표본률 ÷ 2) 아래로 내려가면, 똑같은 표본 점을 지나는 <b>가짜 낮은 소리</b>가 나타나요.</p>`,
       c:S=>{ const f=TONES[S.tone], nyq=S.fs/2, al=fAlias(f,S.fs), bad=f>=nyq;
         return ctl(picks("진짜 소리","tone",TONES.map(v=>num(v)+"Hz"),S.tone)+range("표본률","fs",S.fs,1600,5000,100,num(S.fs)+"Hz","1,600Hz","5,000Hz"))+`<p>${bad?`${num(f)}Hz가 한계(${num(nyq)}Hz)를 넘어 <b>${num(al)}Hz</b>로 둔갑했어요.`:`한계(${num(nyq)}Hz)보다 낮아서 <b>${num(f)}Hz</b> 그대로예요.`}</p>`; },
       r:`이렇게 높은 소리가 다른 소리로 둔갑하는 현상을 에일리어싱이라고 해요.`,
       scene:S=>{
         const f=TONES[S.tone], fs=S.fs, ph=.55, bad=f>=fs/2, fsig=fSigned(f,fs), al=Math.abs(fsig);
         const wv=seq(161,i=>.5+.42*Math.sin(TAU*f*(i/160*WIN4)+ph));
         const n=Math.floor(fs*WIN4)+1;
         const dots=seq(n,i=>{ const t=i/fs; return [t/WIN4,.5+.42*Math.sin(TAU*f*t+ph)]; }).filter(q=>q[0]<=1);
         const w2=bad?seq(161,i=>.5+.42*Math.sin(TAU*fsig*(i/160*WIN4)+ph)):null;
         const sc=part("signal1Scope","sc",0,0,{w:320,h:186,wave:wv,waveC:bad?"rgba(124,196,255,.32)":"#7cc4ff",wave2:w2,wave2C:"#ff6b57",dots,stems:0});
         return {B:[sc],L:[above(sc,bad?`붉은 선: ${num(al)}Hz로 둔갑`:`${num(f)}Hz 그대로 살아나요`,{tone:bad?"bad":"ok"}),under(sc,`표본률 ${num(fs)}Hz (한계 ${num(fs/2)}Hz)`)]};
       }},
      {n:"왜 44.1kHz?",k:"개념",h:"사람 귀의 두 배에 여유를 조금 더했어요",legend:EX,
       b:`<p>사람 귀는 보통 <b>20,000Hz</b> 안팎까지 들어요. 두 배면 40,000Hz인데, 거르개가 절벽처럼 칼같이 자르지 못해 약간의 여유를 뒀어요.</p><p>그 여유까지 더해 정한 CD 표준이 <b>44,100Hz</b>예요. 영상 쪽은 48,000Hz를 자주 써요.</p>`,
       r:`CD는 옛 비디오 녹화 장비의 초당 화면 수(50·60Hz)와 맞아떨어지게 계산한 44,100Hz를 골랐어요.`,
       scene:()=>{
         const bars=seq(12,i=>({v:i<10?.75-.03*i:i===10?.35:.15,col:i<10?"#5ab0ff":i===10?"#ffc94d":"#475569"}));
         const sc=part("signal1Scope","sc",-115,0,{w:235,h:168,bars,cut:10.5/12,cutC:"#ff6b57"});
         const b1=part("bar","b1",120,0,{h:74,m:"acc"});
         const b2=part("bar","b2",265,0,{h:154,m:"sun"});
         return {B:[sc,b1,b2],L:[under(sc,"사람 귀 ~20kHz + 여유"),under(b1,"한계 22.05kHz"),above(b2,"CD 44.1kHz",{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"미리 걸러내기",k:"직접 해보기",h:"재기 전에 높은 소리를 먼저 막아요",
       b:`<p>표본률 4,000Hz(한계 2,000Hz)로 500Hz 목소리를 녹음해요. 그런데 <b>3,100Hz 초음파 잡음</b>이 함께 들어왔어요.</p>`,
       c:S=>ctl(picks("미리 거르기(안티앨리어싱)","flt",["거르개 끄기","거르개 켜기"],S.flt))+`<p>${S.flt?"재기 전에 3,100Hz를 막아 <b>500Hz 목소리만 깨끗하게</b> 남았어요.":"한 번 둔갑한 900Hz 가짜 소리는 <b>나중에 지울 수 없어요.</b> 그래서 꼭 재기 전에 걸러요."}</p>`,
       scene:S=>{
         const fl=part("hub","fl",-245,0,{m:S.flt?"green":"off",st:S.flt?"ok":"off",icon:"shield"});
         const adc=part("chip","adc",-65,0,{m:"sun",text:"4kHz",fs:19});
         // 8칸 스펙트럼(250Hz 간격: 0=250, 1=500, 2=750, 3=900~1000, ...)
         const bars=[.08,.86,.10,S.flt?.08:.72,.08,.07,.06,.05].map((v,i)=>({v,col:i===1?"#5fe08a":i===3&&!S.flt?"#ff6b57":"#465978"}));
         const sc=part("signal1Scope","sc",170,0,{w:220,h:158,bars});
         return {B:[fl,adc,sc],W:[{...link(fl,adc),flow:go2(1.4,S.flt?"green":"bad",2)},{...link(adc,sc),flow:go2(1.4,S.flt?"green":"bad",2)}],
           L:[under(fl,"거르개"),under(adc,"4kHz 추출"),above(sc,S.flt?"500Hz만 깨끗해요":"900Hz 가짜 소리!",{tone:S.flt?"ok":"bad"})]};
       }},
      {n:"표본률 고르기",k:"직접 해보기",h:"용도에 맞는 표본률을 골라요",
       b:`<p>표본률이 높으면 고음을 잘 담지만 파일이 커져요. 소리 종류를 고르고 <b>알맞은 표본률</b>을 맞춰 보세요(16비트 2줄 기준).</p>`,
       c:S=>{ const [nm,f]=SRCS[S.src], r=RATES[S.rate], ok=r/2>=f;
         return ctl(picks("담을 소리","src",SRCS.map(x=>x[0]),S.src)+range("표본률","rate",S.rate,0,4,1,`${num(r)}Hz`,"8kHz","96kHz"))+`<p>${!ok?`한계(${num(r/2)}Hz)가 ${num(f)}Hz보다 낮아 <b>고음이 잘리거나 둔갑해요.</b>`:r>=96000&&S.src<2?`충분히 담지만 1분에 <b>${mb1m(r).toFixed(1)}MB</b>로 용량이 크게 늘어요.`:`${nm}을 잘 담고 1분에 <b>${mb1m(r).toFixed(1)}MB</b>예요.`}</p>`; },
       scene:S=>{
         const [,f]=SRCS[S.src], r=RATES[S.rate], ok=r/2>=f;
         const bars=seq(10,i=>{ const hz=(i+1)*2200; return {v:hz<=f?.82-.04*i:.08,col:hz<=f?(hz<=r/2?"#5fe08a":"#ff6b57"):"#334155"}; });
         const sc=part("signal1Scope","sc",-105,0,{w:245,h:168,bars,cut:Math.min(1,(r/2)/22000),cutC:ok?"#5fe08a":"#ff6b57"});
         const bar=part("bar","sz",180,0,{h:Math.max(12,mb1m(r)/24*150),m:ok?(r>=96000?"sun":"green"):"bad",grow:1});
         return {B:[sc,bar],W:[{...link(sc,bar),flow:go2(1.6,ok?"green":"bad",2)}],L:[above(sc,ok?"고음까지 안전해요":"고음이 잘려요!",{tone:ok?"ok":"bad"}),under(sc,`한계 ${num(r/2)}Hz`),above(bar,`1분 ${mb1m(r).toFixed(1)}MB`,{tone:"sun"}),under(bar,"파일 크기")],V:[[180,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: QUANTBITS (몇 비트로 적을까) ═════════ */
const QUANTBITS=(()=>{
  const TAU=2*Math.PI;
  const qval=(v,b)=>{ const L=2**b, k=Math.max(0,Math.min(L-1,Math.floor((v+1)/2*L))); return (k+.5)/L*2-1; };
  const N=40, refS=seq(N,i=>Math.sin(TAU*(i+.5)/N));
  const qStats=(b,amp=1)=>{
    const sig=refS.map(v=>v*amp), qs=sig.map(v=>qval(v,b)), errs=sig.map((v,i)=>v-qs[i]);
    const rmsE=Math.sqrt(mean(errs.map(e=>e*e))), rmsS=Math.sqrt(mean(sig.map(v=>v*v)));
    return {sig,qs,errs,rmsE,snr:20*Math.log10(rmsS/Math.max(1e-6,rmsE))};
  };
  const sqnr=b=>6.02*b+1.76;
  // 6단계 디더(시드 rng)
  const ditherSim=memo(on=>{
    const r=rng(42), M=60, step=2/8; // 3비트(8칸)
    const orig=seq(M,i=>.26*Math.sin(TAU*2*i/M));
    const q=orig.map(v=>{ const d=on?(r()+r()-1)*step:0; return qval(Math.max(-.999,Math.min(.999,v+d)),3); });
    // 귀가 느끼는 5칸 이동 평균
    const avg=q.map((_,i)=>{ let s=0, c=0; for(let k=-2;k<=2;k++){ const j=i+k; if(j>=0&&j<M){ s+=q[j]; c++; } } return s/c; });
    const err=Math.sqrt(mean(orig.map((v,i)=>(v-avg[i])**2)));
    return {orig,q,avg,err};
  });
  const TASKS=[["음성 메모",45],["음악 감상(CD)",90],["녹음실 편집",120]];
  const QBS=[8,16,24];
  const mb1m=b=>44100*b*2*60/8/1e6;

  return {
    id:"quantbits",title:"몇 비트로 적을까",sub:"비트 수가 정하는 계단의 촘촘함과 양자화 잡음을 계산해 봐요.",
    legend:SIM,key:"양자화 비트 깊이 잡음 데시벨 6dB 16비트 24비트 디더 헤드룸",
    init:()=>({step:0,b:3,eb:3,db:16,vol:50,dith:0,task:1,qb:1}),
    goals:[["비트가 하나 늘면 계단이 두 배",0],["계단 사이 오차(양자화 잡음)",1],["비트 하나에 약 6dB 계산",2],["작은 소리가 더 거친 까닭",3],["16비트와 24비트, 디더 잡음",4],["상황에 맞는 비트 수 고르기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["비트 수",`${S.b}비트`,0],["계단 수",`${num(2**S.b)}칸`,1]];
      if(s===1){ const st=qStats(S.eb); return [["비트 수",`${S.eb}비트`,0],["평균 오차",`${(st.rmsE*100).toFixed(1)}%`,1]]; }
      if(s===2) return [["비트 수",`${S.db}비트`,0],["표현 폭(SNR)",`약 ${sqnr(S.db).toFixed(1)}dB`,1]];
      if(s===3){ const st=qStats(4,S.vol/100); return [["소리 크기",`${S.vol}%`,0],["쓰는 계단",`약 ${Math.max(2,Math.round(16*S.vol/100))}칸`,1],["실제 SNR",`${st.snr.toFixed(1)}dB`,1]]; }
      if(s===4) return [["16비트","약 98dB",0],["24비트","약 146dB",1]];
      if(s===5){ const d=ditherSim(S.dith); return [["디더",S.dith?"켬":"끔",1],["평균 파형 오차",`${(d.err*100).toFixed(1)}%`,1]]; }
      const b=QBS[S.qb]; return [["비트 수",`${b}비트`,0],["표현 폭",`약 ${sqnr(b).toFixed(0)}dB`,1],["1분 크기",`${mb1m(b).toFixed(1)}MB`,0]];
    },
    steps:[
      {n:"계단 수",k:"직접 해보기",h:"비트가 하나 늘면 계단이 두 배예요",
       b:`<p>비트 하나는 0과 1, 두 가지를 적어요. 그래서 비트가 <b>b개</b>면 높이를 <b>2<sup>b</sup>칸</b>으로 나눌 수 있어요.</p>`,
       c:S=>ctl(range("비트 수","b",S.b,1,8,1,`${S.b}비트`,"1비트","8비트"))+`<p>2<sup>${S.b}</sup> = <b>${num(2**S.b)}칸</b>이에요. ${S.b<=2?"계단이 너무 커서 뚝뚝 끊겨요.":S.b<=4?"윤곽은 보이지만 계단이 눈에 띄어요.":"계단이 아주 촘촘해졌어요."}</p>`,
       r:`음악 CD는 16비트(65,536칸), 녹음실은 24비트(약 1,677만 칸)를 써요.`,
       scene:S=>{
         const wv=seq(81,i=>.5+.42*Math.sin(TAU*i/80));
         const st=seq(24,i=>.5+qval(Math.sin(TAU*(i+.5)/24),S.b)*.42);
         const sc=part("signal1Scope","sc",-105,0,{w:250,h:170,wave:wv,stairs:st,levels:S.b<=4?2**S.b:16});
         const bar=part("bar","lv",180,0,{h:14+S.b*18,m:"sun",grow:1});
         return {B:[sc,bar],L:[under(sc,`${S.b}비트 계단 파형`),above(bar,`${num(2**S.b)}칸`,{tone:"sun"}),under(bar,"계단 수")],V:[[180,0,190]]};
       }},
      {n:"양자화 잡음",k:"직접 해보기",h:"계단 사이의 어긋남이 잡음이 돼요",
       b:`<p>진짜 파형과 가장 가까운 눈금 사이에는 늘 작은 틈이 남아요. 이 오차가 귀에 거슬리는 <b>양자화 잡음</b>이에요.</p>`,
       c:S=>{ const st=qStats(S.eb); return ctl(range("비트 수","eb",S.eb,2,6,1,`${S.eb}비트`,"2비트","6비트"))+`<p>오른쪽 붉은 선이 원본에서 계단을 뺀 오차예요. 평균 오차는 <b>${(st.rmsE*100).toFixed(1)}%</b>로, 비트가 1 늘 때마다 절반으로 줄어요.</p>`; },
       scene:S=>{
         const st=qStats(S.eb);
         const wv=seq(81,i=>.5+.42*Math.sin(TAU*i/80));
         const sc1=part("signal1Scope","s1",-150,0,{w:220,h:158,wave:wv,stairs:st.qs.map(v=>.5+v*.42),levels:S.eb<=4?2**S.eb:16});
         const sc2=part("signal1Scope","s2",150,0,{w:220,h:158,wave2:st.errs.map(e=>.5+e*2.4),wave2C:"#ff6b57"});
         return {B:[sc1,sc2],W:[{...link(sc1,sc2),arrow:1}],L:[above(sc1,`${S.eb}비트 파형`),above(sc2,`오차 ${(st.rmsE*100).toFixed(1)}%`,{tone:S.eb<=3?"bad":"ok"}),under(sc2,"원본 − 계단(확대)")]};
       }},
      {n:"1비트에 6dB",k:"직접 해보기",h:"비트 하나마다 약 6dB 넓어져요",
       b:`<p>가장 큰 소리와 양자화 잡음의 차이를 데시벨(dB)로 재요. <b>6.02 × 비트 + 1.76</b>으로 계산하면 1비트에 약 6dB씩 넓어져요.</p>`,
       c:S=>ctl(range("비트 수","db",S.db,4,24,2,`${S.db}비트`,"4비트","24비트"))+`<p>6.02 × ${S.db} + 1.76 ≈ <b>${sqnr(S.db).toFixed(1)}dB</b>. 계단 수는 <b>${big(2**S.db)}칸</b>이에요. ${S.db<10?"조용한 부분에서 잡음이 확 들려요.":S.db<16?"일상 대화 폭은 덮지만 조용한 음악엔 아쉬워요.":"아주 작은 소리까지 깨끗하게 담아요."}</p>`,
       scene:S=>{
         const vals=[["속삭임",30,"steel"],["대화",60,"acc"],["공연장",100,"violet"],[`${S.db}비트`,sqnr(S.db),"sun"]];
         const B=vals.map(([,v,m],i)=>part("bar","d"+i,-234+i*156,0,{h:Math.max(10,v*1.15),m,grow:1}));
         return {B,L:[above(B[0],"속삭임 30dB",{tone:"mute"}),under(B[1],"대화 60dB",{tone:"mute"}),above(B[2],"공연장 100dB",{tone:"mute"}),under(B[3],`${S.db}비트 ${Math.round(sqnr(S.db))}dB`,{tone:"sun"})],V:[[0,0,200]]};
       }},
      {n:"작은 소리",k:"직접 해보기",h:"작은 소리가 훨씬 거칠게 변해요",
       b:`<p>4비트(16칸) 녹음기예요. 소리가 작으면 전체 16칸 중 <b>가운데 몇 칸만</b> 쓰게 되어 계단이 더 도드라져요.</p>`,
       c:S=>{ const st=qStats(4,S.vol/100), used=Math.max(2,Math.round(16*S.vol/100));
         return ctl(range("녹음되는 소리 크기","vol",S.vol,10,100,10,`${S.vol}%`,"아주 작음","가득 참"))+`<p>16칸 중 약 <b>${used}칸</b>만 써서 SNR이 <b>${st.snr.toFixed(1)}dB</b>로 떨어졌어요. ${S.vol<=30?"소리가 거의 네모 계단으로 뭉개졌어요.":"가능한 한 넉넉한 크기로 녹음해야 깨끗해요."}</p>`; },
       scene:S=>{
         const a=S.vol/100, st=qStats(4,a);
         const wv=seq(81,i=>.5+.42*a*Math.sin(TAU*i/80));
         const sc=part("signal1Scope","sc",-105,0,{w:250,h:170,wave:wv,stairs:st.qs.map(v=>.5+v*.42),levels:16});
         const bar=part("bar","sn",180,0,{h:Math.max(10,st.snr*5.2),m:S.vol<=30?"bad":S.vol<=60?"sun":"green",grow:1});
         return {B:[sc,bar],L:[under(sc,"4비트 전체 16칸"),above(bar,`${st.snr.toFixed(1)}dB`,{tone:S.vol<=30?"bad":"ok"}),under(bar,"실제 신호 대 잡음")],V:[[180,0,185]]};
       }},
      {n:"16 vs 24비트",k:"개념",h:"감상은 16비트, 녹음은 24비트를 써요",legend:EX,
       b:`<p>16비트(약 98dB)만 해도 보통 환경에서 음악을 듣기엔 넉넉해요. 그런데 녹음할 때 갑자기 큰 소리가 나면 천장에 부딪혀 깨져요.</p><p>그래서 녹음실은 24비트(약 146dB)로 <b>위쪽 여유 공간</b>을 넉넉히 두고 조용히 녹음한 뒤, 편집 끝에 16비트로 내보내요.</p>`,
       r:`이 위쪽 여유를 헤드룸이라고 해요. 편집 중 볼륨을 키워도 숨어 있던 잡음이 올라오지 않아요.`,
       scene:()=>{
         const b16=part("bar","b16",-150,0,{w:90,d:70,h:105,m:"acc"});
         const b24=part("bar","b24",120,0,{w:90,d:70,h:105,m:"green"});
         const hd=part("bar","hd",120,0,{w:90,d:70,h:52,z:105,m:"sun"});
         return {B:[b16,b24,hd],L:[above(b16,"16비트 · 약 98dB"),under(b16,"감상용 (CD)"),above(hd,"+48dB 여유 공간",{tone:"sun"}),under(b24,"24비트 녹음·편집용")],V:[[0,0,190]]};
       }},
      {n:"디더 잡음",k:"직접 해보기",h:"아주 작은 잡음을 섞으면 부드러워져요",
       b:`<p>비트를 줄일 때 그대로 반올림하면, 작은 소리가 딱딱한 계단으로 굳어 찢어지는 찌그러짐이 생겨요. 아주 작은 <b>무작위 잡음(디더)</b>을 섞어 볼까요?</p>`,
       c:S=>{ const d=ditherSim(S.dith); return ctl(picks("비트를 줄이는 법","dith",["그대로 반올림","작은 잡음 섞기(디더)"],S.dith))+`<p>${S.dith?`위아래 눈금을 고르게 오가면서 평균 모양이 <b>원래 곡선</b>에 가까워졌어요(오차 ${(d.err*100).toFixed(1)}%).`:`계단에 묶여 모서리가 딱딱해요(오차 ${(d.err*100).toFixed(1)}%). 디더를 켜 보세요.`}</p>`; },
       r:`귀는 규칙적인 찌그러짐보다 아주 작은 ‘쉬이’ 하는 고른 잡음을 훨씬 덜 거슬리게 느껴요.`,
       scene:S=>{
         const d=ditherSim(S.dith);
         const sc1=part("signal1Scope","s1",-150,0,{w:220,h:158,wave:d.orig.map(v=>.5+v*1.4),stairs:d.q.map(v=>.5+v*1.4),levels:8});
         const sc2=part("signal1Scope","s2",150,0,{w:220,h:158,wave:d.orig.map(v=>.5+v*1.4),waveC:"rgba(124,196,255,.45)",wave2:d.avg.map(v=>.5+v*1.4),wave2C:S.dith?"#5fe08a":"#ff6b57"});
         return {B:[sc1,sc2],W:[{...link(sc1,sc2),arrow:1}],L:[above(sc1,"3비트 기록값"),under(sc1,S.dith?"디더 켬":"그대로 반올림"),above(sc2,S.dith?"부드럽게 회복!":"계단이 그대로",{tone:S.dith?"ok":"bad"}),under(sc2,"귀가 느끼는 평균")]};
       }},
      {n:"비트 고르기",k:"직접 해보기",h:"할 일에 알맞은 비트 수를 골라요",
       b:`<p>비트가 높을수록 깨끗하지만 용량이 커져요. 용도를 고르고 <b>8·16·24비트</b>를 비교해 보세요(44.1kHz 2줄 기준).</p>`,
       c:S=>{ const [nm,need]=TASKS[S.task], b=QBS[S.qb], snr=sqnr(b), ok=snr>=need;
         return ctl(picks("어디에 쓸까요?","task",TASKS.map(t=>t[0]),S.task)+picks("비트 수","qb",QBS.map(v=>v+"비트"),S.qb))+`<p>표현 폭 약 <b>${snr.toFixed(0)}dB</b>, 1분 크기 <b>${mb1m(b).toFixed(1)}MB</b>. ${!ok?`${nm}엔 잡음이 들릴 수 있어요.`:b===24&&S.task<2?"충분하지만 감상·메모엔 용량이 커요.":"이 용도에 알맞은 선택이에요."}</p>`; },
       scene:S=>{
         const [,need]=TASKS[S.task], b=QBS[S.qb], snr=sqnr(b), ok=snr>=need;
         const ch=part("chip","adc",-210,0,{m:ok?"green":"bad",text:b+"bit",fs:20});
         const b1=part("bar","dr",0,0,{h:snr*1.05,m:ok?"acc":"bad",grow:1});
         const b2=part("bar","sz",190,0,{h:mb1m(b)*9.5,m:b===24&&S.task<2?"sun":"violet",grow:1});
         return {B:[ch,b1,b2],W:[link(ch,b1),link(b1,b2)],L:[under(ch,TASKS[S.task][0]),above(b1,`약 ${snr.toFixed(0)}dB`,{tone:ok?"ok":"bad"}),under(b1,"표현 폭"),above(b2,`1분 ${mb1m(b).toFixed(1)}MB`),under(b2,"파일 크기")],V:[[0,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: SOUNDZIP (소리 줄이기) ═════════ */
const SOUNDZIP=(()=>{
  const CD_BPS=44100*16*2; // 1,411,200 bps
  const wavMB=m=>CD_BPS*60*m/8/1e6;
  // 2단계: 10개 대역(저음→고음)과 대략적인 귀의 최소 들림선
  const SPEC2=[.22,.58,.82,.90,.78,.65,.42,.24,.18,.12];
  const THR2=[.50,.28,.16,.12,.11,.13,.22,.36,.52,.72];
  // 3단계: 9개 대역, 3번(1kHz) 큰 소리 옆의 작은 소리들
  const BASE3=[.22,.28,.34,1,.30,.24,.18,.15,.12];
  const maskCurve=loud=>seq(9,i=>(loud/100)*Math.exp(-Math.abs(i-3)*.72));
  // 4단계: 8개 대역 에너지와 비트 배분 계산
  const EN4=[.25,.85,.95,.65,.45,.20,.10,.05];
  const allocBits=memo(bud=>{
    const b=Array(8).fill(0);
    for(let t=0;t<bud;t++){
      let best=0, bv=-1;
      for(let i=0;i<8;i++){ const sc=EN4[i]/Math.pow(2,b[i]*.5); if(sc>bv){ bv=sc; best=i; } }
      b[best]++;
    }
    return b;
  });
  // 6단계: 비트레이트별 4분 노래 크기
  const RATES=[64,96,128,192,320,1411];
  const songMB=r=>r*1000*240/8/1e6;
  // 7단계: 비트레이트 낮출 때 흠(박수 앞메아리, 고음 깎임)
  const CLIPS=["심벌즈·박수","목소리","잔잔한 피아노"], LRS=[320,128,64,32];
  const clipWave=(c,blur)=>{
    const TAU=2*Math.PI;
    return seq(81,i=>{
      const u=i/80;
      if(c===0){
        const sharp=u>=.48&&u<.68?Math.exp(-(u-.48)*14)*Math.sin(TAU*22*u):0;
        const pre=blur>0&&u<.48&&u>.48-blur*.25?blur*.35*Math.exp(-(0.48-u)*10)*Math.sin(TAU*10*u):0;
        return .5+(sharp*(1-blur*.35)+pre)*.44;
      }
      if(c===1){
        const hi=Math.max(0,1-blur*1.1);
        return .5+(.5*Math.sin(TAU*3*u)+.3*hi*Math.sin(TAU*11*u)+.15*hi*Math.sin(TAU*19*u))*.42;
      }
      const wob=blur*.18*Math.sin(TAU*15*u);
      return .5+(.75*Math.exp(-u*2)*Math.sin(TAU*4*u)+wob)*.42;
    });
  };

  return {
    id:"soundzip",title:"소리 줄이기",sub:"귀가 못 듣는 소리를 골라 버리면 파일 크기를 크게 줄일 수 있어요.",
    legend:SIM,key:"MP3 AAC FLAC 압축 손실 무손실 마스킹 비트레이트 가림 효과",
    init:()=>({step:0,min:4,cut:1,loud:80,bud:28,rate:3,clip:0,lr:2}),
    goals:[["압축 없는 노래의 크기 계산",0],["안 들리는 소리 버리기",1],["큰 소리 옆의 가림 효과",2],["주파수 조각별 비트 나누기",3],["무손실과 손실 압축 비교",4],["비트레이트 고르기와 압축 흠",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["초당 크기","176.4KB",0],[`${S.min}분 크기`,`${wavMB(S.min).toFixed(1)}MB`,1]];
      if(s===1){ const drop=SPEC2.filter((v,i)=>v<THR2[i]).length; return [["전체 대역","10개",0],["버린 대역",S.cut?`${drop}개`:"0개",1]]; }
      if(s===2){ const mk=maskCurve(S.loud), hid=BASE3.filter((v,i)=>i!==3&&v<mk[i]).length; return [["큰 소리",`${S.loud}%`,0],["가려진 대역",`${hid}개`,1]]; }
      if(s===3){ const a=allocBits(S.bud); return [["총 비트",`${S.bud} / 64비트`,1],["절약률",`${Math.round((1-S.bud/64)*100)}%`,1]]; }
      if(s===4) return [["원본 WAV","42.3MB",0],["FLAC","약 24MB",0],["AAC 192k","5.8MB",1]];
      if(s===5){ const r=RATES[S.rate], m=songMB(r); return [["비트레이트",`${r}kbps`,0],["4분 크기",`${m.toFixed(1)}MB`,1],["압축 배율",`${(1411.2/r).toFixed(1)}배`,1]]; }
      return [["소리",CLIPS[S.clip],0],["비트레이트",`${LRS[S.lr]}kbps`,1]];
    },
    steps:[
      {n:"원래 크기",k:"직접 해보기",h:"압축 없는 음악은 생각보다 아주 커요",
       b:`<p>CD 음질은 <b>44,100 × 16 × 2 = 초당 약 1,411kbit</b>예요. 1분만 담아도 10MB가 넘어요.</p>`,
       c:S=>ctl(range("노래 길이","min",S.min,1,60,1,`${S.min}분`,"1분","60분"))+`<p>압축 없는 WAV 파일은 <b>${wavMB(S.min).toFixed(1)}MB</b>예요. 10Mbps 인터넷으로 내려받는 데 <b>${(wavMB(S.min)*8/10).toFixed(1)}초</b> 걸려요.</p>`,
       r:`앨범 한 장(60분)만 해도 635MB예요. 스마트폰에 수천 곡을 담으려면 압축이 꼭 필요해요.`,
       scene:S=>{
         const m=wavMB(S.min), cd=part("monitor","cd",-205,0,{icon:"play",text:"CD",fs:18});
         const bar=part("bar","sz",15,0,{h:Math.max(12,m/640*155),m:"acc",grow:1});
         const db=part("db","st",215,0,{m:"violet",text:"저장",fs:18});
         return {B:[cd,bar,db],W:[{...link(cd,bar),flow:go2(1.4,"sun",2)},{...link(bar,db),flow:go2(1.4,"acc",2)}],L:[above(cd,"CD 음질"),above(bar,`${m.toFixed(1)}MB`,{tone:"sun"}),under(db,`10Mbps 약 ${(m*8/10).toFixed(0)}초`)],V:[[0,0,190]]};
       }},
      {n:"안 들리는 소리",k:"직접 해보기",h:"귀가 못 듣는 작은 소리는 버려요",legend:"사람 귀의 대략적인 민감도 모형이에요.",
       b:`<p>사람 귀는 말소리 근처(2~4kHz)를 가장 잘 듣고, 아주 낮거나 높은 소리는 훨씬 커야 들려요. 노란 <b>들림 한계선</b> 아래는 버려도 몰라요.</p>`,
       c:S=>{ const drop=SPEC2.filter((v,i)=>v<THR2[i]).length;
         return ctl(picks("압축 단계","cut",["모두 저장","한계 아래 버리기"],S.cut))+`<p>${S.cut?`10개 대역 중 <b>${drop}개</b>를 과감히 비웠어요. 귀에는 거의 똑같이 들려요.`:"귀가 못 듣는 양끝 대역까지 똑같이 비트를 쓰고 있어요."}</p>`; },
       scene:S=>{
         const bars=SPEC2.map((v,i)=>({v,dim:S.cut&&v<THR2[i],col:v>=THR2[i]?"#5fe08a":S.cut?"#334155":"#5ab0ff"}));
         const sc=part("signal1Scope","sc",0,0,{w:320,h:186,bars,curve:THR2,curveC:"#ffc94d"});
         return {B:[sc],L:[above(sc,S.cut?"노란 선 아래 4개 대역 제거":"노란 선: 귀가 듣는 최소 크기",{tone:S.cut?"ok":"sun"}),under(sc,"낮은 음 → 중간 음 → 높은 음")]};
       }},
      {n:"가림 효과",k:"직접 해보기",h:"큰 소리 옆의 작은 소리는 가려져요",
       b:`<p>드럼이 크게 울리면 바로 옆 주파수의 작은 악기 소리는 귀에 묻혀 안 들려요. 이를 <b>가림 효과(마스킹)</b>라고 해요.</p>`,
       c:S=>{ const mk=maskCurve(S.loud), hid=BASE3.filter((v,i)=>i!==3&&v<mk[i]).length;
         return ctl(range("1kHz 큰 소리의 세기","loud",S.loud,20,100,10,`${S.loud}%`,"작게","아주 크게"))+`<p>노란 그림자 안에 들어간 옆 대역 <b>${hid}개</b>는 안 들려서 버려도 돼요. ${hid>=4?"큰 소리 하나가 주변을 많이 가렸어요.":"소리가 크지 않아 옆 소리가 아직 들려요."}</p>`; },
       scene:S=>{
         const mk=maskCurve(S.loud);
         const bars=BASE3.map((v,i)=>{
           const val=i===3?S.loud/100:v, masked=i!==3&&val<mk[i];
           return {v:val,dim:masked,col:i===3?"#ff6b57":masked?"#334155":"#5fe08a"};
         });
         const sc=part("signal1Scope","sc",0,0,{w:320,h:186,bars,curve:mk,curveC:"#ffc94d"});
         return {B:[sc],L:[above(sc,`붉은 큰 소리가 옆 ${BASE3.filter((v,i)=>i!==3&&v<mk[i]).length}개 대역을 가림`,{tone:"sun"}),under(sc,"가려진 회색 대역은 생략")]};
       }},
      {n:"조각별 비트",k:"직접 해보기",h:"중요한 조각에만 비트를 몰아줘요",
       b:`<p>소리를 주파수 조각 8개로 나눴어요. 모두 8비트씩 주면 64비트지만, <b>잘 들리는 조각에만 비트를 몰아</b> 전체를 줄여요.</p>`,
       c:S=>{ const a=allocBits(S.bud); return ctl(range("전체 비트 예산","bud",S.bud,12,48,4,`${S.bud}비트`,"12비트","48비트"))+`<p>가장 센 조각에 <b>${Math.max(...a)}비트</b>, 약한 조각엔 <b>${Math.min(...a)}비트</b>를 줬어요. 균등 64비트보다 <b>${Math.round((1-S.bud/64)*100)}%</b> 줄였어요.</p>`; },
       scene:S=>{
         const a=allocBits(S.bud);
         const B=chart(a,{sp:66,w:46,d:56,unit:16,id:"ab",tone:i=>a[i]>=6?"sun":a[i]===0?"off":"acc"});
         return {B,L:[above(B[2],`중요 조각 ${a[2]}비트`,{tone:"sun"}),above(B[7],`약한 조각 ${a[7]}비트`,{tone:"mute"}),{id:"lb",x:0,y:70,z:0,dy:26,text:"주파수 조각 1 → 8",tone:"mute"}],V:[[0,0,175]]};
       }},
      {n:"무손실·손실",k:"개념",h:"그대로 되돌릴지, 못 듣는 걸 버릴지",legend:EX,
       b:`<p><b>무손실 압축</b>(FLAC)은 숫자 패턴만 묶어 원래와 1비트도 안 달라요. 대신 보통 절반 안팎까지만 줄어요.</p><p><b>손실 압축</b>(MP3·AAC·Opus)은 귀가 못 듣는 부분을 버려 7분의 1~10분의 1까지 줄여요.</p>`,
       r:`스트리밍과 휴대폰은 손실 압축을, 보관용 원본이나 고음질 감상은 무손실 압축을 주로 써요.`,
       scene:()=>{
         const b0=part("bar","w",-200,0,{h:150,m:"navy"});
         const b1=part("bar","f",0,0,{h:86,m:"green"});
         const b2=part("bar","m",200,0,{h:24,m:"sun"});
         return {B:[b0,b1,b2],W:[{...link(b0,b1),flow:go2(1.8,"green",1)},{...link(b0,b2,{turn:"y",off:70}),flow:go2(1.4,"sun",1)}],
           L:[above(b0,"WAV 42.3MB (원본)"),above(b1,"FLAC 약 24MB (무손실)",{tone:"ok"}),under(b2,"AAC 5.8MB (손실)",{tone:"sun"})],V:[[0,0,185]]};
       }},
      {n:"비트레이트",k:"직접 해보기",h:"1초에 쓸 비트 수를 직접 골라요",
       b:`<p>1초에 쓰는 비트 수를 <b>비트레이트(kbps)</b>라고 해요. 높을수록 원본에 가깝고, 낮을수록 파일이 작아져요(4분 노래 기준).</p>`,
       c:S=>{ const r=RATES[S.rate], m=songMB(r), cnt=Math.floor(1000/m);
         return ctl(range("비트레이트","rate",S.rate,0,5,1,`${r}kbps`,"64kbps","1411kbps(CD)"))+`<p>4분 노래가 <b>${m.toFixed(1)}MB</b>, 1GB에 <b>${num(cnt)}곡</b> 들어가요. ${r<=96?"목소리 위주면 괜찮지만 음악은 답답해요.":r<=192?"스트리밍에서 가장 널리 쓰는 구간이에요.":r===320?"대부분의 사람이 원본과 구별하기 어려워요.":"압축 없는 CD 원본 그대로예요."}</p>`; },
       scene:S=>{
         const r=RATES[S.rate], m=songMB(r), keep=[4,5,7,8,9,10][S.rate];
         const bars=seq(10,i=>({v:i<keep?.78-.04*i:.07,col:i<keep?"#5fe08a":"#334155"}));
         const sc=part("signal1Scope","sc",-105,0,{w:245,h:168,bars,cut:keep/10,cutC:"#ffc94d"});
         const bar=part("bar","mb",180,0,{h:Math.max(10,Math.sqrt(m/42.3)*150),m:S.rate===5?"navy":S.rate>=2?"green":"bad",grow:1});
         return {B:[sc,bar],W:[{...link(sc,bar),flow:go2(1.5,"sun",2)}],L:[above(sc,S.rate===5?"원본 그대로":`고음 ${keep*10}% 유지`,{tone:S.rate>=2?"ok":"bad"}),under(sc,`${r}kbps`),above(bar,`4분 ${m.toFixed(1)}MB`,{tone:"sun"}),under(bar,"파일 크기")],V:[[180,0,185]]};
       }},
      {n:"줄일수록 흠",k:"직접 해보기",h:"지나치게 줄이면 없던 흠이 생겨요",
       b:`<p>비트레이트를 너무 낮추면 고음이 깎이고, 박수나 심벌즈처럼 갑자기 터지는 소리 앞에 <b>앞메아리</b> 같은 번짐이 생겨요.</p>`,
       c:S=>ctl(picks("소리 종류","clip",CLIPS,S.clip)+picks("비트레이트","lr",LRS.map(v=>v+"k"),S.lr))+`<p>${S.lr===0?"320kbps라 원래 파형과 거의 같아요.":S.lr===1?"128kbps는 작은 차이만 남아요.":S.clip===0?"박수 직전에 없던 <b>앞메아리</b>가 번졌어요.":S.clip===1?"높은 자음(‘ㅅ·ㅊ’)이 뭉개져 답답해져요.":"여운에 물속처럼 일렁이는 잡음이 섞여요."}</p>`,
       scene:S=>{
         const blur=[0,.2,.55,.95][S.lr];
         const sc1=part("signal1Scope","s1",-150,0,{w:220,h:158,wave:clipWave(S.clip,0),waveC:"#7cc4ff"});
         const sc2=part("signal1Scope","s2",150,0,{w:220,h:158,wave:clipWave(S.clip,0),waveC:"rgba(124,196,255,.3)",wave2:clipWave(S.clip,blur),wave2C:S.lr>=2?"#ff6b57":"#5fe08a"});
         return {B:[sc1,sc2],W:[{...link(sc1,sc2),arrow:1}],L:[above(sc1,"원본 소리"),above(sc2,S.lr>=2?"번짐·뭉개짐 발생":"깨끗해요",{tone:S.lr>=2?"bad":"ok"}),under(sc2,`${LRS[S.lr]}kbps 압축 후`)]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: PICZIP (그림 줄이기) ═════════ */
const PICZIP=(()=>{
  // 실제 8×8 2D DCT / IDCT
  const COS=seq(8,u=>seq(8,x=>Math.cos((2*x+1)*u*Math.PI/16)));
  const A8=u=>u===0?Math.SQRT1_2:1;
  const dct2=g=>seq(64,k=>{
    const u=k&7, v=k>>3; let s=0;
    for(let y=0;y<8;y++) for(let x=0;x<8;x++) s+=(g[y*8+x]-.5)*COS[u][x]*COS[v][y];
    return .25*A8(u)*A8(v)*s;
  });
  const idct2=F=>seq(64,k=>{
    const x=k&7, y=k>>3; let s=0;
    for(let v=0;v<8;v++) for(let u=0;u<8;u++) s+=A8(u)*A8(v)*F[v*8+u]*COS[u][x]*COS[v][y];
    return Math.max(0,Math.min(1,.5+.25*s));
  });
  // 지그재그 순서(낮은 주파수 → 높은 주파수)
  const ZZ=seq(64,k=>k).sort((a,b)=>{ const sa=(a>>3)+(a&7), sb=(b>>3)+(b&7); return sa!==sb?sa-sb:((sa&1)?(a>>3)-(b>>3):(b>>3)-(a>>3)); });

  const RES=[["아이콘",64,64],["HD",1280,720],["Full HD",1920,1080],["4K",3840,2160],["폰 사진",4000,3000]];
  // 3단계: 부드러운 하늘 vs 무작위 잡음
  const SMOOTH=seq(64,k=>{ const x=k&7, y=k>>3; return Math.min(1,Math.max(0,.22+.085*x+.055*(7-y))); });
  const NOISY=(()=>{ const r=rng(7); return seq(64,()=>r()); })();
  const avgDiff=g=>{ let s=0, n=0; for(let y=0;y<8;y++) for(let x=0;x<8;x++){ if(x<7){ s+=Math.abs(g[y*8+x]-g[y*8+x+1]); n++; } if(y<7){ s+=Math.abs(g[y*8+x]-g[(y+1)*8+x]); n++; } } return s/n*255; };
  // 4~5단계: 곡선 물체가 있는 8×8 조각
  const PATCH=seq(64,k=>{ const x=k&7, y=k>>3, d=Math.hypot(x-2.2,y-2.2); return d<3.2?.86-.05*d:Math.max(.12,.38-.03*x-.02*y); });
  const PATCH_DCT=dct2(PATCH);
  const KEEP_N=[1,3,6,10,16,32,64];
  const recon=memo(ki=>{
    const K=KEEP_N[ki], mask=Array(64).fill(0);
    for(let i=0;i<K;i++) mask[ZZ[i]]=1;
    const F=PATCH_DCT.map((v,i)=>mask[i]?v:0), rec=idct2(F);
    const rmse=Math.sqrt(mean(PATCH.map((v,i)=>((v-rec[i])*255)**2)));
    return {K,mask,rec,rmse};
  });
  // 6단계: 밝기(Y)와 색(Cb, Cr) 해상도 줄이기
  const SUBS=[["4:4:4 (유지)",3,1,1],["4:2:2 (가로 절반)",2,2,1],["4:2:0 (가로·세로 절반)",1.5,2,2]];
  const YGRID=seq(64,k=>{ const x=k&7, y=k>>3; return .18+.1*(7-y)+.04*Math.sin(x); });
  const CBASE=seq(64,k=>{ const x=k&7, y=k>>3; return x<4?(y<4?.85:.25):(y<4?.45:.75); });
  const downsample=(g,sx,sy)=>seq(64,k=>{
    const x=Math.floor((k&7)/sx)*sx, y=Math.floor((k>>3)/sy)*sy;
    let s=0, c=0; for(let dy=0;dy<sy;dy++) for(let dx=0;dx<sx;dx++){ s+=g[(y+dy)*8+(x+dx)]; c++; }
    return s/c;
  });
  // 7단계: 4개 조각(각 4×4 = 총 8×8)의 독립 압축으로 네모 무늬 시뮬레이션
  const BQUALS=[["높음 90%",600,1],["보통 50%",210,.55],["낮음 20%",85,.22],["아주 낮음 5%",32,.04]];
  const tiledImg=memo(qi=>{
    const q=BQUALS[qi][2];
    return seq(64,k=>{
      const x=k&7, y=k>>3, bx=x>>2, by=y>>2;
      const orig=.14+.09*x+.07*y+(bx===by?.05:-.05);
      // 각 4×4 조각의 평균
      const mx=bx*4+1.5, my=by*4+1.5, avg=.14+.09*mx+.07*my+(bx===by?.05:-.05);
      return Math.max(0,Math.min(1,avg+(orig-avg)*q));
    });
  });

  return {
    id:"piczip",title:"그림 줄이기",sub:"화소를 8×8 조각으로 나누고 눈이 둔한 부분을 줄여 그림을 압축해요.",
    legend:SIM,key:"화소 픽셀 RGB JPEG 8x8 DCT 밝기 색차 크로마 서브샘플링 블록 현상",
    init:()=>({step:0,r:60,g:150,b:225,res:2,kind:0,kidx:3,sub:2,blk:2}),
    goals:[["화소 하나는 색 숫자 셋",0],["압축 없는 그림 크기 계산",1],["이웃 화소의 비슷함",2],["8×8 조각을 주파수로 바꾸기",3],["약한 성분 버리고 되살리기",4],["눈이 민감한 밝기 지키기",5],["심하게 줄이면 네모 무늬",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["RGB 값",`${S.r}, ${S.g}, ${S.b}`,1],["1화소 크기","3바이트",0]];
      if(s===1){ const [,w,h]=RES[S.res]; return [["화소 수",big(w*h)+"개",0],["날 것 크기",bytes(w*h*3),1]]; }
      if(s===2){ const g=S.kind?NOISY:SMOOTH; return [["그림",S.kind?"무작위 잡음":"하늘·벽",0],["이웃 평균 차이",`${avgDiff(g).toFixed(0)} / 255`,1]]; }
      if(s===3) return [["조각 크기","8×8 (64칸)",0],["큰 성분 위치","왼쪽 위 집중",1]];
      if(s===4){ const rc=recon(S.kidx); return [["남긴 성분",`${rc.K} / 64개`,1],["평균 오차",`${rc.rmse.toFixed(1)} / 255`,0]]; }
      if(s===5){ const [,bp]=SUBS[S.sub]; return [["방식",SUBS[S.sub][0].split(" ")[0],0],["1화소 평균",`${bp}바이트`,1],["절약",`${Math.round((1-bp/3)*100)}%`,1]]; }
      return [["품질",BQUALS[S.blk][0],0],["예상 크기",`${BQUALS[S.blk][1]}KB`,1]];
    },
    steps:[
      {n:"화소와 RGB",k:"직접 해보기",h:"화소 하나는 색 숫자 셋이에요",
       b:`<p>그림은 작은 점(<b>화소</b>)들이에요. 한 점마다 빨강·초록·파랑(0~255)을 <b>3바이트</b>로 적어요.</p>`,
       c:S=>ctl(range("빨강 (R)","r",S.r,0,255,15,String(S.r),"","")+range("초록 (G)","g",S.g,0,255,15,String(S.g),"","")+range("파랑 (B)","b",S.b,0,255,15,String(S.b),"",""))+`<p>이 한 점의 기록은 <b>(${S.r}, ${S.g}, ${S.b})</b>예요.</p>`,
       r:`빛을 화소로 담는 법은 ‘빛과 렌즈’에서 다뤄요.`,
       scene:S=>{
         const hex=`rgb(${S.r},${S.g},${S.b})`;
         const cells=seq(16,i=>i===5?hex:`rgb(${Math.min(255,S.r+((i%4)-1)*14)},${Math.min(255,S.g+(Math.floor(i/4)-1)*14)},${S.b})`);
         const gr=part("signal1Grid","gr",-175,0,{n:4,cells,pick:5});
         const bs=[[S.r,"bad"],[S.g,"green"],[S.b,"acc"]].map(([v,m],i)=>part("bar","c"+i,55+i*110,0,{w:50,d:50,h:Math.max(8,v/255*145),m,grow:1}));
         return {B:[gr,...bs],L:[above(gr,"고른 화소 1개"),under(bs[0],`R ${S.r}`),under(bs[1],`G ${S.g}`),under(bs[2],`B ${S.b}`)],V:[[0,0,180]]};
       }},
      {n:"그림 크기",k:"직접 해보기",h:"가로 × 세로 × 3바이트가 날 것 크기예요",
       b:`<p>화소 수에 3바이트를 곱하면 압축하지 않은 그림 크기가 나와요. 화면이 커질수록 크기는 <b>제곱</b>으로 불어나요.</p>`,
       c:S=>{ const [nm,w,h]=RES[S.res], raw=w*h*3;
         return ctl(picks("그림 크기","res",RES.map(x=>x[0]),S.res))+`<p>${num(w)} × ${num(h)} × 3 = <b>${bytes(raw)}</b>. 보통 JPEG로 줄이면 약 <b>${bytes(raw/10)}</b> 안팎으로 작아져요.</p>`; },
       scene:S=>{
         const [,w,h]=RES[S.res], raw=w*h*3, k=Math.log10(raw/1e3)/5;
         const b1=part("bar","raw",-110,0,{h:Math.max(12,k*165),m:"acc",grow:1});
         const b2=part("bar","jpg",110,0,{h:Math.max(8,k*165*.28),m:"green",grow:1});
         return {B:[b1,b2],W:[{...link(b1,b2),arrow:1,flow:go2(1.4,"green",2)}],L:[above(b1,`날 것 ${bytes(raw)}`),under(b2,`JPEG 약 ${bytes(raw/10)}`,{tone:"ok"})],V:[[0,0,190]]};
       }},
      {n:"이웃 화소",k:"직접 해보기",h:"진짜 사진은 이웃끼리 거의 비슷해요",
       b:`<p>하늘이나 벽 사진은 옆 칸과 색이 조금씩만 달라요. 반대로 무작위 잡음은 옆 칸과 <b>아무 관련이 없어서</b> 줄이기 어려워요.</p>`,
       c:S=>{ const g=S.kind?NOISY:SMOOTH;
         return ctl(picks("그림 모양","kind",["하늘·벽 사진","무작위 잡음"],S.kind))+`<p>옆 화소와의 평균 차이는 <b>${avgDiff(g).toFixed(0)}</b>(255 만점)예요. ${S.kind?"칸마다 제멋대로라 그대로 다 적어야 해요.":"변화가 완만해서 적은 숫자로 요약할 수 있어요."}</p>`; },
       scene:S=>{
         const g=S.kind?NOISY:SMOOTH, d=avgDiff(g);
         const gr=part("signal1Grid","gr",-115,0,{n:8,cells:g});
         const bar=part("bar","df",140,0,{h:Math.max(12,d*1.7),m:S.kind?"bad":"green",grow:1});
         return {B:[gr,bar],W:[{...link(gr,bar),arrow:1}],L:[under(gr,"8×8 화소 조각"),above(bar,`평균 차이 ${d.toFixed(0)}`,{tone:S.kind?"bad":"ok"}),under(bar,S.kind?"줄이기 어려움":"줄이기 쉬움")],V:[[140,0,185]]};
       }},
      {n:"8×8 조각",k:"개념",h:"조각을 64가지 무늬의 세기로 바꿔요",
       b:`<p>JPEG는 그림을 <b>8×8 조각</b>으로 잘라, 64가지 밝기 무늬가 얼마나 들었는지(<b>DCT</b>)로 바꿔요.</p><p>왼쪽 위는 완만한 변화, 오른쪽 아래는 촘촘한 무늬예요. 실제 사진은 대부분 <b>왼쪽 위에 값이 몰려요.</b></p>`,
       r:`소리를 주파수로 나누던 푸리에 변환과 사촌 사이인 이산 코사인 변환(DCT)을 써요.`,
       scene:()=>{
         const mag=PATCH_DCT.map(v=>Math.min(1,Math.pow(Math.abs(v)*1.3,.45)));
         const g1=part("signal1Grid","g1",-205,0,{n:8,cells:PATCH});
         const ch=part("chip","dct",0,0,{m:"sun",text:"DCT",fs:20});
         const g2=part("signal1Grid","g2",205,0,{n:8,cells:mag});
         return {B:[g1,ch,g2],W:[{...link(g1,ch),flow:go2(1.4,"sun",2)},{...link(ch,g2),flow:go2(1.4,"acc",2)}],
           L:[above(g1,"8×8 화소 조각"),under(ch,"DCT 분해",{tone:"sun"}),above(g2,"주파수 표 (왼쪽 위 집중)",{tone:"sun"})]};
       }},
      {n:"약한 성분 끄기",k:"직접 해보기",h:"오른쪽 아래 작은 성분을 버려 봐요",
       b:`<p>8×8 주파수 성분 64개 중 왼쪽 위 <b>큰 성분만 남기고</b> 나머지를 0으로 지워요. 몇 개만 남겨도 그림이 살아나는지 보세요.</p>`,
       c:S=>{ const rc=recon(S.kidx);
         return ctl(range("남길 주파수 성분","kidx",S.kidx,0,6,1,`${rc.K}개 / 64개`,"1개","64개"))+`<p>64개 중 <b>${64-rc.K}개(${Math.round((64-rc.K)/64*100)}%)</b>를 버렸어요. ${rc.K<=3?"윤곽이 많이 뭉개졌어요.":rc.K<=16?"절반 이상을 버렸는데도 모양이 거의 그대로예요.":"원본과 거의 똑같아요."}</p>`; },
       scene:S=>{
         const rc=recon(S.kidx), mag=PATCH_DCT.map(v=>Math.min(1,Math.pow(Math.abs(v)*1.3,.45)));
         const g1=part("signal1Grid","g1",-145,0,{n:8,cells:mag,mark:rc.mask});
         const g2=part("signal1Grid","g2",145,0,{n:8,cells:rc.rec});
         return {B:[g1,g2],W:[{...link(g1,g2),arrow:1,flow:go2(1.4,"sun",2)}],L:[above(g1,`${rc.K}개 남김`,{tone:"sun"}),under(g1,"주파수 성분"),above(g2,`오차 ${rc.rmse.toFixed(1)}`,{tone:rc.rmse>18?"bad":"ok"}),under(g2,"되살린 8×8 조각")]};
       }},
      {n:"밝기와 색",k:"직접 해보기",h:"눈은 색보다 밝기에 훨씬 민감해요",
       b:`<p>사람 눈은 밝기(<b>Y</b>)의 세밀함은 잘 보지만, 색(<b>Cb·Cr</b>)이 조금 뭉개져도 잘 몰라요. 그래서 밝기는 두고 색만 줄여요.</p>`,
       c:S=>{ const [nm,bp]=SUBS[S.sub];
         return ctl(picks("색 정보 줄이기","sub",SUBS.map(x=>x[0]),S.sub))+`<p>화소당 3바이트가 <b>${bp}바이트</b>로 줄어, 압축을 시작하기도 전에 <b>${Math.round((1-bp/3)*100)}%</b>를 아꼈어요.</p>`; },
       r:`JPEG 사진과 유튜브·넷플릭스 동영상 대부분이 4:2:0 방식을 기본으로 써요.`,
       scene:S=>{
         const [,,sx,sy]=SUBS[S.sub], cd=downsample(CBASE,sx,sy);
         const gy=part("signal1Grid","gy",-210,0,{w:128,h:128,n:8,cells:YGRID});
         const gb=part("signal1Grid","gb",0,0,{w:128,h:128,n:8,cells:cd,tint:"cb"});
         const gr=part("signal1Grid","gr",210,0,{w:128,h:128,n:8,cells:cd.map(v=>1-v),tint:"cr"});
         return {B:[gy,gb,gr],L:[above(gy,"밝기 Y (그대로)",{tone:"ok"}),under(gb,`색 Cb (${S.sub===0?"100%":S.sub===1?"50%":"25%"})`,{tone:"sun"}),above(gr,`색 Cr (${S.sub===0?"100%":S.sub===1?"50%":"25%"})`,{tone:"sun"})]};
       }},
      {n:"네모 무늬",k:"직접 해보기",h:"심하게 줄이면 조각 경계가 드러나요",legend:"1920×1080 사진의 대략적인 크기 예시예요.",
       b:`<p>8×8 조각마다 따로 줄이기 때문에, 너무 세게 압축하면 이웃 조각끼리 밝기가 어긋나 <b>네모 무늬(블록 현상)</b>가 생겨요.</p>`,
       c:S=>ctl(picks("저장 품질","blk",BQUALS.map(q=>q[0]),S.blk))+`<p>예상 크기 <b>${BQUALS[S.blk][1]}KB</b>. ${S.blk===0?"조각 경계가 보이지 않아요.":S.blk===1?"크기와 화질의 균형이 좋아요.":S.blk===2?"경계가 슬슬 눈에 띄어요.":"조각마다 평균색 한 칸처럼 굳어 <b>네모가 뚜렷해요.</b>"}</p>`,
       scene:S=>{
         const gr=part("signal1Grid","tb",-115,0,{n:8,cells:tiledImg(S.blk),tiles:S.blk>=2?2:0});
         const bar=part("bar","kb",145,0,{h:Math.max(12,BQUALS[S.blk][1]/600*155),m:S.blk===3?"bad":S.blk===1?"green":"acc",grow:1});
         return {B:[gr,bar],W:[{...link(gr,bar),arrow:1}],L:[above(gr,S.blk>=2?"네모 경계가 보여요":"매끄러워요",{tone:S.blk>=2?"bad":"ok"}),under(gr,"조각 4개 이어 붙임"),above(bar,`${BQUALS[S.blk][1]}KB`,{tone:"sun"}),under(bar,"예상 파일 크기")],V:[[145,0,185]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 6: VIDEO_ (움직이는 그림) ═════════ */
const VIDEO_=(()=>{
  const FPS=[6,12,24,30,60];
  const VRES=[["720p HD",1280,720],["1080p FHD",1920,1080],["4K UHD",3840,2160]], VFPS=[24,30,60];
  const rawMBs=(ri,fi)=>VRES[ri][1]*VRES[ri][2]*3*VFPS[fi]/1e6;
  const rawGbps=(ri,fi)=>rawMBs(ri,fi)*8/1000;
  const DROPS=["모두 무사함","기준(I) 유실","P1 유실","P3 유실"];
  const brokenMask=d=>d===0?[0,0,0,0,0]:d===1?[1,1,1,1,0]:d===2?[0,1,1,1,0]:[0,0,0,1,0];
  const NETS=[["2Mbps",2],["10Mbps",10],["50Mbps",50]];
  const QUALS=[["480p",1.5],["1080p",5],["1080p 60f",10],["4K",25]];
  const gb1h=mbps=>mbps*3600/8/1000;

  return {
    id:"video",title:"움직이는 그림",sub:"앞 장면과 같은 부분은 재사용하고 움직임만 적어 영상을 줄여요.",
    legend:SIM,key:"동영상 프레임 fps 코덱 모션 벡터 I프레임 P프레임 GOP 비트레이트 스트리밍",
    init:()=>({step:0,fps:2,pos:.15,acc:0,res:1,vfps:1,mode:1,dx:3,drop:1,net:1,q:1}),
    enter:S=>{ S.acc=0; },
    acts:{play:(S,dt)=>{ const st=1/FPS[S.fps]; S.acc+=dt; if(S.acc>=st){ S.pos=(S.pos+st*.42)%1; S.acc%=st; } }},
    goals:[["초당 장면 수(fps)와 부드러움",0],["압축 없는 영상의 어마어마한 크기",1],["바뀐 부분만 보내기",2],["움직임 화살표로 따라 적기",3],["기준 장면과 차이 장면 사슬",4],["끊기면 그림이 깨지는 까닭",5],["화질·크기·속도 맞추기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const f=FPS[S.fps]; return [["초당 장면",`${f}장 (fps)`,1],["1장 유지 시간",`${(1000/f).toFixed(1)}ms`,0]]; }
      if(s===1){ const m=rawMBs(S.res,S.vfps), g=rawGbps(S.res,S.vfps); return [["1초 날 것",`${num(m)}MB`,1],["필요 속도",`${g.toFixed(2)}Gbps`,1]]; }
      if(s===2) return [["보내는 방식",S.mode?"바뀐 곳만":"통째로",0],["전송량",S.mode?"12%":"100%",1]];
      if(s===3) return [["이동 거리",`오른쪽 +${S.dx*8}칸`,1],["보내는 정보","화살표 1개 + 작은 오차",0]];
      if(s===4) return [["기준 장면(I)","100KB",0],["차이 장면(P)","약 15KB",1]];
      if(s===5){ const cnt=brokenMask(S.drop).filter(Boolean).length; return [["깨진 장면",`${cnt}장`,1],["회복 시점",cnt?"다음 기준(I)":"바로 정상",0]]; }
      const net=NETS[S.net][1], mbps=QUALS[S.q][1];
      return [["재생 상태",mbps<=net?"부드러움":"버퍼링!",1],["1시간 데이터",`${gb1h(mbps).toFixed(1)}GB`,0]];
    },
    steps:[
      {n:"초당 장면 수",k:"직접 해보기",h:"정지 그림을 빠르게 넘겨 움직임을 만들어요",
       b:`<p>동영상은 1초에 정지 그림을 여러 장 넘겨 보여 줘요. 초당 장면 수를 <b>프레임률(fps)</b>이라고 해요. 재생해 보세요.</p>`,
       c:S=>{ const f=FPS[S.fps]; return ctl(range("초당 장면 수","fps",S.fps,0,4,1,`${f}fps`,"6fps","60fps")+GAP+playBtn("play","장면 넘겨 보기",16))+`<p>${f<=12?"장면 사이 틈이 길어 뚝뚝 끊겨 보여요.":f===24?"영화에서 널리 쓰는 부드러움이에요.":f===30?"방송과 일반 영상의 표준이에요.":"스포츠와 게임처럼 빠른 움직임에 좋아요."}</p>`; },
       scene:S=>{
         const f=FPS[S.fps], p=.16+.68*S.pos;
         const fr=part("signal1Frame","f0",-85,0,{w:165,h:150,kind:"I",label:`${f}fps`,pos:p});
         const bar=part("bar","ms",165,0,{h:Math.max(12,1000/f*.85),m:f>=24?"green":"sun",grow:1});
         return {B:[fr,bar],L:[under(fr,"화면 속 움직임"),above(bar,`${(1000/f).toFixed(1)}ms/장`),under(bar,"한 장면 간격")],V:[[165,0,175]]};
       }},
      {n:"날 것의 크기",k:"직접 해보기",h:"압축 없는 영상은 인터넷이 감당 못 해요",
       b:`<p>그림 한 장 크기(가로 × 세로 × 3바이트)에 <b>초당 장면 수</b>를 곱하면 날 것 동영상의 1초 크기가 돼요.</p>`,
       c:S=>{ const m=rawMBs(S.res,S.vfps), g=rawGbps(S.res,S.vfps);
         return ctl(picks("해상도","res",VRES.map(x=>x[0]),S.res)+picks("초당 장면","vfps",VFPS.map(v=>v+"fps"),S.vfps))+`<p>1초에 <b>${num(m)}MB</b>, 1분이면 <b>${(m*60/1000).toFixed(1)}GB</b>예요. 100Mbps(0.1Gbps) 인터넷보다 <b>${num(g/.1)}배</b> 더 커요.</p>`; },
       scene:S=>{
         const g=rawGbps(S.res,S.vfps), m=rawMBs(S.res,S.vfps);
         const fr=part("signal1Frame","fr",-210,0,{w:116,h:106,kind:"I",label:VRES[S.res][0].split(" ")[0],pos:.5});
         const b1=part("bar","raw",10,0,{h:Math.min(165,16+Math.sqrt(g)*48),m:"bad",grow:1});
         const b2=part("bar","net",195,0,{h:14,m:"green"});
         return {B:[fr,b1,b2],W:[{...link(fr,b1),flow:go2(1.2,"bad",3)}],L:[above(fr,`${VFPS[S.vfps]}fps 원본`),above(b1,`날 것 ${g.toFixed(2)}Gbps`,{tone:"bad"}),under(b2,"일반 망 0.1Gbps",{tone:"ok"})],V:[[0,0,190]]};
       }},
      {n:"같은 곳 빼기",k:"직접 해보기",h:"앞 장면과 같은 배경은 다시 안 보내요",legend:EX,
       b:`<p>1초에 30장씩 찍으면 바로 앞 장면과 하늘·땅은 <b>거의 똑같아요.</b> 달라진 물체 주변만 보내면 양이 확 줄어요.</p>`,
       c:S=>ctl(picks("보내는 방식","mode",["매 장면 통째로","바뀐 부분만 보내기"],S.mode))+`<p>${S.mode?"바뀐 공 주변 <b>12%</b>만 보내서 한 번에 88%를 아꼈어요.":"움직이지 않는 하늘과 언덕까지 1초에 30번씩 중복해서 보내요."}</p>`,
       scene:S=>{
         const f1=part("signal1Frame","f1",-215,0,{kind:"I",label:"앞 장면",pos:.34});
         const f2=part("signal1Frame","f2",-15,0,{kind:S.mode?"diff":"I",label:S.mode?"바뀐 곳만":"통째로",pos:.56,prev:.34,diffOnly:S.mode});
         const bar=part("bar","sv",195,0,{h:S.mode?22:148,m:S.mode?"green":"bad",grow:1});
         return {B:[f1,f2,bar],W:[{...link(f1,f2),arrow:1},{...link(f2,bar),flow:go2(1.4,S.mode?"green":"bad",2)}],
           L:[under(f1,"이미 가진 그림"),above(f2,S.mode?"차이만 추출":"전부 다시 보냄",{tone:S.mode?"ok":"bad"}),above(bar,S.mode?"12%":"100%",{tone:S.mode?"ok":"bad"}),under(bar,"보내는 양")],V:[[195,0,180]]};
       }},
      {n:"움직임만 적기",k:"직접 해보기",h:"물체가 옮겨간 화살표만 적어요",legend:EX,
       b:`<p>움직인 물체도 새로 그리지 않고, “아까 그 조각을 <b>오른쪽으로 몇 칸 옮겨</b>”라고 <b>움직임 화살표</b>만 적을 수 있어요.</p>`,
       c:S=>ctl(range("공이 옮겨간 거리","dx",S.dx,1,6,1,`+${S.dx*8}칸`,"조금","멀리"))+`<p>숫자 두 개(<b>+${S.dx*8}, 0</b>)와 작은 어긋남만 보내면, 받는 쪽이 앞 장면 조각을 옮겨 새 장면을 만들어요.</p>`,
       r:`이 화살표를 모션 벡터라고 해요. 카메라가 천천히 옆으로 돌 때도 화면 전체를 화살표로 줄여요.`,
       scene:S=>{
         const p0=.2, p1=.2+S.dx*.1;
         const f1=part("signal1Frame","f1",-185,0,{w:126,h:114,kind:"I",label:"앞 장면",pos:p0});
         const pk=part("pack","mv",0,0,{w:74,d:44,h:34,m:"sun",text:`+${S.dx*8}`,fs:17});
         const f2=part("signal1Frame","f2",185,0,{w:126,h:114,kind:"P",label:"다음 장면",pos:p1,prev:p0});
         return {B:[f1,pk,f2],W:[{...link(f1,pk),flow:go2(1.4,"sun",2)},{...link(pk,f2),arrow:1}],
           L:[under(f1,"원래 조각"),above(pk,"움직임 화살표",{tone:"sun"}),under(f2,"조각을 옮겨 완성")]};
       }},
      {n:"장면 사슬",k:"개념",h:"기준 장면 하나에 차이 장면 여러 개를 이어요",legend:EX,
       b:`<p>모든 장면을 차이로만 보내면 중간부터 재생할 수 없어요. 그래서 <b>기준 장면(I)</b>을 가끔 넣고, 뒤에는 <b>차이 장면(P)</b>을 사슬처럼 이어요.</p><p>기준 장면은 크고, 차이 장면은 아주 작아서 전체 용량이 크게 줄어요.</p>`,
       r:`영상 탐색 막대를 옮겼을 때 잠깐 멈칫하는 건, 가장 가까운 기준 장면부터 차례로 계산하기 때문이에요.`,
       scene:()=>{
         const xs=[-270,-135,0,135,270], spec=[["I","기준 I",.2],["P","차이 P1",.34],["P","차이 P2",.5],["P","차이 P3",.66],["I","새 기준",.8]];
         const fs=spec.map(([k,lb,pos],i)=>part("signal1Frame","c"+i,xs[i],0,{w:92,h:88,kind:k,label:lb,pos,prev:k==="P"?spec[i-1][2]:undefined}));
         const ws=seq(4,i=>({...link(fs[i],fs[i+1]),arrow:1,flow:go2(1.6,i<3?"sun":"green",1)}));
         return {B:fs,W:ws,L:[above(fs[0],"100KB (온전함)",{tone:"ok"}),under(fs[1],"15KB"),above(fs[2],"15KB",{tone:"sun"}),under(fs[3],"15KB"),above(fs[4],"100KB (새 시작)",{tone:"ok"})]};
       }},
      {n:"끊기면 깨져요",k:"직접 해보기",h:"앞 장면이 빠지면 뒤 장면까지 깨져요",legend:EX,
       b:`<p>차이 장면은 앞 장면이 있어야 완성돼요. 중간에 한 조각이 빠지면 <b>다음 기준 장면이 올 때까지</b> 화면이 번지고 깨져요.</p>`,
       c:S=>{ const mask=brokenMask(S.drop), cnt=mask.filter(Boolean).length;
         return ctl(picks("어느 장면이 빠졌나요?","drop",DROPS,S.drop))+`<p>${!cnt?"모두 무사해서 사슬이 깨끗하게 이어졌어요.":`뒤에 이어진 장면까지 총 <b>${cnt}장</b>이 깨졌어요. 맨 오른쪽 <b>새 기준 장면(I)</b>이 도착해야 다시 정상으로 돌아와요.`}</p>`; },
       scene:S=>{
         const xs=[-270,-135,0,135,270], mask=brokenMask(S.drop);
         const spec=[["I","기준 I",.2],["P","P1",.34],["P","P2",.5],["P","P3",.66],["I","새 기준",.8]];
         const fs=spec.map(([k,lb,pos],i)=>part("signal1Frame","c"+i,xs[i],0,{w:92,h:88,kind:mask[i]?"bad":k,label:lb,pos,glitch:mask[i]}));
         const ws=seq(4,i=>({...link(fs[i],fs[i+1]),tone:mask[i]&&i<3?"cut":"road",arrow:1,flow:!mask[i]?go2(1.6,"green",1):null}));
         return {B:fs,W:ws,L:[above(fs[0],mask[0]?"유실됨!":"정상",{tone:mask[0]?"bad":"ok"}),under(fs[2],mask[2]?"연쇄 깨짐":"정상",{tone:mask[2]?"bad":"mute"}),above(fs[4],"여기서 회복!",{tone:"ok"})]};
       }},
      {n:"화질·속도 맞추기",k:"직접 해보기",h:"내 인터넷 속도에 맞는 화질을 골라요",
       b:`<p>화질을 올리면 선명하지만 필요한 전송 속도와 데이터가 늘어요. 인터넷 환경에 맞춰 <b>끊기지 않는 화질</b>을 골라 보세요.</p>`,
       c:S=>{ const net=NETS[S.net][1], [qnm,mbps]=QUALS[S.q], ok=mbps<=net;
         return ctl(picks("인터넷 속도","net",NETS.map(x=>x[0]),S.net)+picks("영상 화질","q",QUALS.map(x=>x[0]),S.q))+`<p>${qnm}(${mbps}Mbps)는 1시간에 <b>${gb1h(mbps).toFixed(1)}GB</b>를 써요. ${ok?`${net}Mbps 망에서 끊김 없이 나와요.`:`${net}Mbps 망보다 커서 <b>계속 멈춰요.</b>`}</p>`; },
       r:`스트리밍 앱은 인터넷이 느려지면 다음 기준 장면부터 자동으로 낮은 화질로 갈아타요.`,
       scene:S=>{
         const net=NETS[S.net][1], [qnm,mbps]=QUALS[S.q], ok=mbps<=net;
         const ed=part("edge","net",-230,0,{m:ok?"green":"bad",st:ok?"ok":"busy"});
         const fr=part("signal1Frame","tv",0,0,{w:124,h:112,kind:ok?"I":"bad",label:qnm,pos:.55,blur:S.q===0,glitch:!ok});
         const bar=part("bar","gb",220,0,{h:Math.max(12,gb1h(mbps)/12*150),m:ok?"sun":"bad",grow:1});
         return {B:[ed,fr,bar],W:[{...link(ed,fr),tone:ok?"road":"cut",flow:go2(ok?1.2:3.2,ok?"green":"bad",ok?3:1)},link(fr,bar)],
           L:[under(ed,`${net}Mbps 망`),above(fr,ok?"끊김 없이 재생":"속도 부족 · 멈춤!",{tone:ok?"ok":"bad"}),above(bar,`1시간 ${gb1h(mbps).toFixed(1)}GB`,{tone:"sun"}),under(bar,"데이터 사용량")],V:[[220,0,185]]};
       }}
    ]
  };
})();
