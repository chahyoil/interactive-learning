"use strict";
/* ═════════ 1장 상자가 바꾼 세상: 전용 부품 + 레슨 4개 ═════════ */

/* ───────── 1장 전용 실물 부품 (3개) ───────── */
ART.logistics1Box=(w,d,h,o)=>{
  const m=mat(o,"acc"), carry=o.carry||"", q=v=>v.toFixed(1);
  let s="", bx=0, bw=w, bd=d, bz=0, bh=h;
  if(carry==="truck"){
    const cab=Math.min(34,w*.28), gap=4;
    bw=w-cab-gap; bz=12; bh=h-bz;
    s+=cube(2,4,5,w-6,d-8,7,MAT.navy);
    for(const wx of [16,bw-18,w-14]){
      s+=cube(wx-5,d-5,0,10,6,9,MAT.navy)+cube(wx-3,d-3,2,6,4,5,MAT.steel);
    }
    s+=cube(bw+gap,3,bz,cab-2,d-6,Math.max(24,bh*.78),MAT.white);
    s+=onF(bw+gap+4,bz+bh*.36,cab-10,bh*.32,d-3,"#35445f",'class="k"');
    s+=onR(8,bz+bh*.36,d-16,bh*.32,w-2,"#7cc4ff",'class="k"');
    s+=onR(8,bz+6,7,6,w-2,"var(--sun)")+onR(d-15,bz+6,7,6,w-2,"var(--sun)");
  } else if(carry==="train"){
    bz=13; bh=h-bz;
    s+=line([[0,d*.22,1],[w,d*.22,1]],"#6b7280",2.4)+line([[0,d*.78,1],[w,d*.78,1]],"#6b7280",2.4);
    for(let i=0;i<Math.floor(w/18);i++) s+=line([[8+i*18,d*.1,0],[8+i*18,d*.9,0]],"#93a3b6",1.4);
    s+=cube(2,3,6,w-4,d-6,7,MAT.navy);
    for(const wx of [16,w-16]) s+=cube(wx-7,d-5,1,14,5,7,MAT.steel);
  }
  s+=cube(bx,0,bz,bw,bd,bh,m);
  const ribs=Math.max(3,Math.floor(bw/12));
  for(let i=1;i<ribs;i++){
    const rx=bx+i*bw/ribs;
    s+=onF(rx,bz+3,2.2,bh-6,bd,"rgba(15,23,42,.2)");
  }
  s+=onT(bx+3,3,bw-6,bd-6,bz+bh,"rgba(255,255,255,.12)");
  for(const cx of [bx+2,bx+bw-7]){
    s+=onF(cx,bz+bh-6,5,5,bd,"#24304a")+onF(cx,bz+1,5,5,bd,"#24304a");
  }
  if(o.open){
    s+=onR(4,bz+4,bd-8,bh-8,bx+bw,"#1f2937",'class="k"');
    s+=onR(8,bz+6,bd*.4,bh*.45,bx+bw,"#d6b27b")+onR(bd*.5,bz+6,bd*.35,bh*.6,bx+bw,"#ecd3aa");
  } else {
    s+=onR(3,bz+3,bd-6,bh-6,bx+bw,"rgba(15,23,42,.15)",'class="k"');
    s+=line([[bx+bw,bd/2,bz+3],[bx+bw,bd/2,bz+bh-3]],"rgba(15,23,42,.45)",1.4);
    s+=line([[bx+bw,bd*.32,bz+4],[bx+bw,bd*.32,bz+bh-4]],"#dfe6ee",1.5);
    s+=line([[bx+bw,bd*.68,bz+4],[bx+bw,bd*.68,bz+bh-4]],"#dfe6ee",1.5);
  }
  if(o.lbl){
    const fc=(o.m==="sun"||o.m==="white"||o.m==="steel"||o.m==="off"||o.m==="card")?"#1c2940":"#fff";
    s+=word(o.lbl,"F",bx+bw/2,bd,bz+bh*.5,o.fs||Math.min(16,bh*.42),fc);
  }
  return s;
};
SIZE.logistics1Box=[88,44,46];

ART.logistics1Ship=(w,d,h,o)=>{
  const m=mat(o,"navy"), hh=Math.min(34,h*.42), bow=Math.min(44,w*.2), body=w-bow;
  let s="";
  // 선체 바닥과 뾰족한 뱃머리
  s+=cube(0,0,0,body,d,hh,m);
  s+=pg([[body,0,hh],[w,d/2,hh],[body,d,hh]],m[0]);
  s+=pg([[body,d,hh],[w,d/2,hh],[w-4,d/2,0],[body,d,0]],m[2]);
  s+=onF(4,4,body-8,5,d,o.st==="bad"?"var(--bad)":"var(--acc)");
  s+=onT(6,6,body-10,d-12,hh,"#7f91a8");
  // 뒤쪽 조타실과 굴뚝
  const brW=Math.min(40,body*.24), brH=Math.min(48,h-hh);
  s+=cube(8,d*.14,hh,brW,d*.72,brH,MAT.white);
  s+=onF(12,hh+brH*.62,brW-8,brH*.2,d*.86,"#24304a");
  s+=onR(d*.22,hh+brH*.62,d*.56,brH*.2,8+brW,"#24304a");
  s+=cube(14,d*.36,hh+brH,12,d*.28,12,o.st==="bad"?MAT.bad:MAT.acc);
  // 갑판 위 화물
  const dx=brW+16, dw=body-dx-6;
  if(o.bulk){
    const bs=[[0,8,20,18,16,"card"],[24,10,18,16,14,"sun"],[46,6,22,20,18,"card"],[8,34,18,16,15,"card"],[32,36,20,18,13,"steel"],[58,32,16,18,16,"card"]];
    for(const [cx,cy,cw,cd,ch,cm] of bs){
      if(cx+cw<=dw && cy+cd<=d-12) s+=cube(dx+cx,6+cy,hh,cw,cd,ch,MAT[cm]);
    }
    s+=cyl(dx+dw*.76,d*.55,hh,7,14,MAT.steel);
  } else {
    const cols=o.cols||4, rows=o.rows||2, tiers=o.tiers||2, fill=o.fill??1;
    const cw=(dw-4)/cols-2, cd=(d-18)/rows-2, ch=Math.min(13,(h-hh-4)/Math.max(1,tiers));
    const palette=["acc","sun","teal","green","violet"], total=cols*rows*tiers, maxN=Math.round(total*fill);
    let idx=0;
    for(let t=0;t<tiers;t++) for(let c=0;c<cols;c++) for(let r=0;r<rows;r++){
      if(idx++<maxN) s+=cube(dx+c*(cw+2),9+r*(cd+2),hh+t*ch,cw,cd,ch-.8,MAT[palette[(c*3+r+t)%palette.length]]);
    }
  }
  if(o.lbl) s+=word(o.lbl,"F",body*.55,d,hh*.58,o.fs||14,"#fff");
  return s;
};
SIZE.logistics1Ship=[250,100,92];

ART.logistics1Crane=(w,d,h,o)=>{
  const m=mat(o,"acc"), bz=h*.74, pos=o.pos??.55, drop=o.drop??.34;
  const gx=w*.24, gw=w*.46, gy=d*.14, gd=d*.72, leg=8;
  let s="";
  // 레일 바닥판
  s+=cube(gx-6,0,0,gw+12,10,5,MAT.steel)+cube(gx-6,d-10,0,gw+12,10,5,MAT.steel);
  // 4개 기둥 다리
  for(const lx of [gx,gx+gw-leg]) for(const ly of [gy,gy+gd-leg]){
    s+=cube(lx,ly,5,leg,leg,bz-5,m);
  }
  // 중간 가로 보
  s+=cube(gx,gy+leg,bz*.48,leg,gd-leg*2,7,m)+cube(gx+gw-leg,gy+leg,bz*.48,leg,gd-leg*2,7,m);
  // 상단 붐 (긴 가로 팔)
  s+=cube(0,gy+6,bz,w,gd-12,10,m);
  s+=onF(6,bz+2,w-12,4,gy+gd-6,"rgba(255,255,255,.28)");
  // 꼭대기 삼각 지지대와 줄
  const tx=gx+gw*.45, tz=h;
  s+=cube(tx-5,gy+8,bz+10,10,gd-16,tz-bz-10,m);
  s+=line([[tx,d/2,tz],[6,d/2,bz+10]],"#35445f",2.2)+line([[tx,d/2,tz],[w-6,d/2,bz+10]],"#35445f",2.2);
  // 트롤리와 와이어, 집게(스프레더)
  const trX=14+pos*(w-48), spZ=Math.max(24,bz-14-drop*(bz-48));
  s+=cube(trX,d/2-12,bz-9,22,24,10,MAT.navy);
  s+=line([[trX+5,d/2-6,bz-9],[trX+5,d/2-6,spZ+8]],"#24304a",1.6);
  s+=line([[trX+17,d/2+6,bz-9],[trX+17,d/2+6,spZ+8]],"#24304a",1.6);
  s+=cube(trX-6,d/2-15,spZ,34,30,6,MAT.sun);
  if(o.hold){
    s+=cube(trX-10,d/2-14,Math.max(4,spZ-22),42,28,22,MAT[o.cm||"sun"]);
  }
  if(o.st==="bad") s+=ico("x","S",w*.5,d*.5,bz*.55,44,"#ff6b57",4.5);
  return s;
};
SIZE.logistics1Crane=[176,92,168];

/* ═════════ 레슨 1: 상자 하나로 통일 ═════════ */
const CONTAINER_=(()=>{
  const TONS=[2000,4000,6000];
  const manHours=S=>TONS[S.ti]/(S.wk*1.5);
  const LEGS=[
    ["공장 (트럭)","공장에서 상자에 짐을 채우고 문을 잠가요. 트럭에 얹어 항구로 달려요."],
    ["바다 (배)","상자를 열지 않고 크레인으로 그대로 배에 실어 바다를 건너요."],
    ["대륙 (기차)","항구에 내린 상자를 화물 열차에 올려 내륙으로 멀리 보내요."],
    ["창고 (트럭)","다시 트럭에 얹어 바람 물류센터 문 앞까지 옮긴 뒤 비로소 문을 열어요."]
  ];
  const SHOES=[["20ft (3,000켤레)",3000],["40ft (6,000켤레)",6000]];
  return {
    id:"container",title:"상자 하나로 통일",sub:"규격 상자 하나가 바다와 땅의 물건을 잇는 방식을 바꿨어요.",
    legend:EX,key:"컨테이너 표준화 말콤 맥린 1956 20피트 40피트 복합운송 하역",
    init:()=>({step:0,ti:1,wk:40,std:0,leg:0,cnt:150,fare:300,shoeSz:1}),
    acts:{nextLeg:S=>{ S.leg=(S.leg+1)%4; }},
    goals:[["자루와 통을 손으로 나르던 때",0],["손 하역에 드는 시간 셈하기",1],["1956년 컨테이너의 시작",2],["국제 표준 크기의 힘",3],["배·기차·트럭 갈아타기",4],["열지 않으니 줄어든 시간과 비용",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["짐 모양","제각각",0],["배 머무는 시간","며칠~몇 주",1]];
      if(s===1){ const h=manHours(S); return [["부두 인원",S.wk+"명",0],["걸리는 시간",`${num(h)}시간 (약 ${num1(h/16)}일)`,1]]; }
      if(s===2) return [["첫 항해","1956년",1],["바뀐 점","짐칸 통째로 이동",0]];
      if(s===3) return [["상자 규칙",S.std?"20·40피트 표준":"제각각",1],["쌓기",S.std?"빈틈없이 결합":"어긋남",0]];
      if(s===4) return [["현재 구간",LEGS[S.leg][0],1],["상자 문","계속 닫혀 있음",0]];
      if(s===5){ const mh=S.cnt*15/60, ch=S.cnt/50; return [["손 하역 (예시)",num1(mh)+"시간",0],["컨테이너 (예시)",num1(ch)+"시간",1]]; }
      const per=Math.round(S.fare*10000/SHOES[S.shoeSz][1]);
      return [["상자 운임 (예시)",S.fare+"만 원",0],["한 켤레당 (예시)",num(per)+"원",1]];
    },
    steps:[
      {n:"자루와 통",k:"개념",h:"예전에는 짐을 하나씩 날랐어요",
       b:`<p>컨테이너가 없던 시절, 부두에는 자루와 나무 상자, 드럼통이 뒤섞여 있었어요. 인부들이 <b>하나씩 손으로</b> 배 안까지 나르고 차곡차곡 끼워 넣었어요.</p><p>모양이 제각각이라 배 한 척을 비우는 데 며칠에서 몇 주씩 걸렸고, 짐이 깨지거나 젖고 없어지는 일도 잦았어요.</p>`,
       r:`배는 바다를 달릴 때 돈을 벌어요. 항구에 오래 묶여 있을수록 운송 비용이 눈덩이처럼 불어나요.`,
       scene:()=>{
         const sh=part("logistics1Ship","sh",150,10,{bulk:1,w:230,d:96,h:84});
         const wk=part("crowd","wk",-95,40,{w:120,d:90,n:8});
         const p1=part("pack","p1",-230,60,{m:"card"}), p2=part("pack","p2",-215,10,{m:"sun",w:34,d:30,h:24});
         const cl=part("clock","cl",-210,-110,{t:.82,st:"bad",w:66,d:66,h:78});
         return {B:[cl,p2,p1,wk,sh],L:[under(sh,"잡화 화물선"),under(wk,"부두 인부들"),above(cl,"며칠~몇 주",{tone:"bad"})],W:[{...link(wk,sh),flow:go2(2.4,"sun",2)}]};
       }},
      {n:"손 하역 셈",k:"직접 해보기",h:"손으로 싣는 시간을 셈해 봐요",
       b:`<p>한 사람이 한 시간에 1.5톤씩 나르고, 하루 16시간 교대로 일한다고 가정한 <b>예시 계산</b>이에요.</p>`,
       c:S=>{
         const h=manHours(S), d=h/16;
         return ctl(picks("배의 화물 양","ti",TONS.map(v=>num(v)+"톤"),S.ti)+GAP+range("부두 인원","wk",S.wk,20,100,10,S.wk+"명","20명","100명"))+`<p>${num(TONS[S.ti])}톤 ÷ (${S.wk}명 × 1.5톤) = <b>${num(h)}시간</b>. 하루 16시간 일해도 약 <b>${num1(d)}일</b> 동안 배가 부두에 서 있어요.</p>`;
       },
       r:`사람을 무조건 늘려도 배 안의 좁은 출입구가 막혀 속도가 무한정 빨라지지는 않아요.`,
       scene:S=>{
         const h=manHours(S), d=h/16;
         const sh=part("logistics1Ship","sh",-160,10,{bulk:1,w:220,d:92,h:82});
         const wk=part("crowd","wk",45,65,{w:130,d:95,n:Math.min(18,Math.max(4,Math.round(S.wk/5)))});
         const bar=part("bar","hb",210,-35,{w:64,d:58,h:Math.max(16,Math.min(185,d*18)),m:d>6?"bad":d>3?"sun":"acc",grow:1});
         return {B:[sh,bar,wk],L:[under(sh,num(TONS[S.ti])+"톤"),under(wk,`인부 ${S.wk}명`),above(bar,`약 ${num1(d)}일`,{tone:d>6?"bad":"sun"})],W:[{...link(sh,wk,{turn:"y"}),flow:go2(2,"sun",2)}],V:[[210,-35,190]]};
       }},
      {n:"1956년",k:"개념",h:"트럭 짐칸을 통째로 배에 실었어요",
       b:`<p>1950년대 미국의 운송업자 <b>말콤 맥린</b>은 부두에서 짐을 꺼내지 말고, <b>트럭 짐칸(컨테이너)</b>을 통째로 배에 싣는 생각을 실행했어요.</p><p>1956년 첫 항해에서 개조한 배에 상자 58개를 옮기며 현대 물류가 시작됐어요.</p>`,
       r:`튼튼한 강철 상자에 짐을 넣고 문을 잠그니, 비에 젖거나 부두에서 사라지는 일도 크게 줄었어요.`,
       scene:()=>{
         const tr=part("logistics1Box","tr",-225,40,{w:122,d:48,h:56,carry:"truck",m:"sun"});
         const cr=part("logistics1Crane","cr",-10,-25,{w:160,d:84,h:150,pos:.52,drop:.26,hold:1,cm:"sun"});
         const sh=part("logistics1Ship","sh",195,35,{w:210,d:88,h:82,cols:3,rows:2,tiers:2,fill:.65});
         return {B:[cr,tr,sh],L:[under(tr,"트럭 짐칸"),above(cr,"통째로 들어 올림",{tone:"sun"}),under(sh,"1956년 첫 컨테이너선")],W:[{...link(tr,sh,{z:2}),flow:go2(2.2,"sun",1)}]};
       }},
      {n:"표준 크기",k:"직접 해보기",h:"크기가 같아야 블록처럼 쌓여요",
       b:`<p>처음에는 회사마다 상자 크기가 달랐어요. 크기를 맞췄을 때 무엇이 달라지는지 비교해 봐요.</p>`,
       c:S=>ctl(picks("상자 크기 규칙","std",["제각각 크기","20·40피트 표준"],S.std))+`<p>${S.std?"<b>20피트(약 6.1m)</b>와 <b>40피트(약 12.2m)</b>로 폭과 모서리를 통일해 20피트 둘이 40피트 하나와 딱 맞물려요.":"크기가 다르면 모서리가 어긋나 쌓지 못하고, 항구마다 다른 집게가 필요해요."}</p>`,
       r:`국제 표준(ISO) 덕분에 세계 어느 항구에서도 같은 크레인과 트럭이 상자를 다룰 수 있어요.`,
       scene:S=>{
         if(!S.std){
           const b1=part("logistics1Box","s1",-170,35,{w:68,d:40,h:38,m:"bad",lbl:"35ft",fs:13});
           const b2=part("logistics1Box","s2",-45,-35,{w:116,d:52,h:52,m:"sun",lbl:"24ft",fs:13});
           const b3=part("logistics1Box","s3",115,40,{w:84,d:36,h:46,m:"violet",lbl:"17ft",fs:13});
           const b4=part("logistics1Box","s4",200,-55,{w:72,d:48,h:34,m:"off",lbl:"30ft",fs:13});
           return {B:[b2,b4,b1,b3],L:[above(b2,"모서리가 안 맞아 못 쌓아요",{tone:"bad"}),under(b3,"빈 공간 낭비")]};
         }
         const p=part("pad","pd",0,15,{w:260,d:120,h:8});
         const a=part("logistics1Box","s1",-46,15,{z:8,w:84,d:44,h:44,m:"acc",lbl:"20ft",fs:14});
         const b=part("logistics1Box","s2",46,15,{z:8,w:84,d:44,h:44,m:"teal",lbl:"20ft",fs:14});
         const top=part("logistics1Box","s3",0,15,{z:52,w:176,d:44,h:44,m:"sun",lbl:"40ft",fs:15});
         return {B:[p,a,b,top],L:[above(top,"20ft 둘 = 40ft 하나",{tone:"ok"}),under(p,"모서리 잠금쇠로 단단히 결합")]};
       }},
      {n:"갈아타기",k:"직접 해보기",h:"배·기차·트럭이 같은 상자를 주고받아요",
       b:`<p>표준 상자는 탈것만 바꿔 타며 공장부터 창고까지 이어져요. 이런 방식을 <b>복합 운송</b>이라고 해요.</p>`,
       c:S=>ctl(picks("구간 고르기","leg",["1.공장","2.바다","3.기차","4.창고"],S.leg)+GAP+act("nextLeg","다음 탈것으로 옮기기"))+`<p><b>${LEGS[S.leg][0]}</b>: ${LEGS[S.leg][1]}</p>`,
       r:`중간에 짐을 꺼내 다시 싸지 않으니 시간과 인건비가 크게 줄고, 비나 충격으로부터 물건을 지키기 쉬워요.`,
       scene:S=>{
         const xs=[-255,-85,85,255];
         const f=part("tower","fac",xs[0],-30,{w:76,d:68,h:96,m:S.leg===0?"acc":"white"});
         const sh=part("logistics1Ship","sh",xs[1],55,{w:150,d:64,h:60,cols:2,rows:2,tiers:1,fill:S.leg===1?1:.4,m:S.leg===1?"acc":"navy"});
         const tr=part("logistics1Box","tr",xs[2],-40,{w:116,d:46,h:54,carry:"train",m:S.leg===2?"sun":"steel",lbl:"40ft",fs:13});
         const wh=part("tower","wh",xs[3],45,{w:82,d:72,h:84,m:S.leg===3?"green":"white"});
         const box=part("logistics1Box","mv",xs[S.leg],S.leg%2?55:-40,{z:S.leg===0?96:S.leg===1?62:S.leg===2?56:84,w:68,d:34,h:34,m:"sun",lbl:"짐"});
         const W=[
           {...link(f,sh),flow:S.leg===1?go2(1.4,"sun",2):null},
           {...link(sh,tr),flow:S.leg===2?go2(1.4,"sun",2):null},
           {...link(tr,wh),flow:S.leg===3?go2(1.4,"sun",2):null}
         ];
         return {B:[f,tr,sh,wh,box],L:[under(f,"공장"),under(sh,"컨테이너선"),above(tr,"화물 열차",{tone:S.leg===2?"sun":"mute"}),under(wh,"바람 물류센터")],W,V:[[0,0,150]]};
       }},
      {n:"시간 비교",k:"직접 해보기",h:"열지 않고 옮기니 얼마나 빨라질까요?",
       b:`<p>같은 양의 짐(상자 1개당 15톤 예시)을 인부 40명이 손으로 나를 때와, 크레인 2대가 상자째 내릴 때를 비교해 봐요.</p>`,
       c:S=>{
         const mh=S.cnt*15/60, ch=S.cnt/50;
         return ctl(range("화물량 (컨테이너 수)","cnt",S.cnt,50,300,50,S.cnt+"개 ("+num(S.cnt*15)+"톤)","50개","300개"))+`<p>손 하역은 약 <b>${num1(mh)}시간</b>, 컨테이너 크레인은 약 <b>${num1(ch)}시간</b>이에요. 예시 조건에서 <b>12.5배</b> 빨라졌어요.</p>`;
       },
       r:`배가 항구에 머무는 시간이 며칠에서 몇 시간으로 줄면서, 같은 배로 1년에 훨씬 여러 번 바다를 오갈 수 있게 됐어요.`,
       scene:S=>{
         const mh=S.cnt*15/60, ch=S.cnt/50;
         const wk=part("crowd","wk",-210,45,{w:110,d:86,n:8});
         const b1=part("bar","b1",-65,-25,{w:64,d:58,h:Math.max(14,mh*2.3),m:"bad",grow:1});
         const cr=part("logistics1Crane","cr",95,40,{w:130,d:70,h:122,hold:1,cm:"sun"});
         const b2=part("bar","b2",235,-25,{w:64,d:58,h:Math.max(10,ch*2.3),m:"green",grow:1});
         return {B:[b1,b2,wk,cr],L:[under(wk,"손 하역"),above(b1,num1(mh)+"시간",{tone:"bad"}),under(cr,"크레인 2대"),above(b2,num1(ch)+"시간",{tone:"ok"})],V:[[-65,-25,180]]};
       }},
      {n:"신발 한 켤레",k:"직접 해보기",h:"바다를 건너는 운임은 얼마일까요?",
       b:`<p>상자 하나 운임이 수백만 원이어도, 안에 신발 수천 켤레를 채워 나누면 어떻게 될까요?</p>`,
       c:S=>{
         const [,pairs]=SHOES[S.shoeSz], per=Math.round(S.fare*10000/pairs);
         return ctl(range("상자 해상 운임 (예시)","fare",S.fare,100,600,50,S.fare+"만 원","100만 원","600만 원")+picks("상자 크기 (예시 적재량)","shoeSz",SHOES.map(v=>v[0]),S.shoeSz))+`<p>${S.fare}만 원 ÷ ${num(pairs)}켤레 = 한 켤레 약 <b>${num(per)}원</b>이에요. ${per<=600?"적은 비용으로 먼 나라 물건을 옮길 수 있어요.":"운임이 올라도 한 켤레 몫은 작아요."}</p>`;
       },
       r:`예시 계산이에요. 실제 운임은 거리와 계절에 따라 달라지고, 통관·내륙 배송비가 따로 들어요.`,
       scene:S=>{
         const [,pairs]=SHOES[S.shoeSz], per=Math.round(S.fare*10000/pairs);
         const bx=part("logistics1Box","bx",-200,15,{w:S.shoeSz?154:92,d:46,h:48,m:"acc",lbl:S.shoeSz?"40ft":"20ft",fs:15});
         const pk=part("pack","pk",5,55,{w:44,d:40,h:32,m:"sun",text:"1켤레",fs:12});
         const br=part("bar","br",230,-45,{w:64,d:58,h:Math.max(14,Math.min(180,per/11)),m:per>1200?"bad":"green",grow:1});
         return {B:[bx,br,pk],L:[under(bx,`운임 ${S.fare}만 원`),under(pk,`${num(pairs)}켤레로 나눔`),above(br,`한 켤레 ${num(per)}원`,{tone:per>1200?"bad":"ok"})],W:[{...link(bx,pk),flow:go2(1.4,"sun",2)},link(pk,br)],V:[[230,-45,185]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 한 척에 몇 상자 ═════════ */
const TEUCALC=(()=>{
  const SHIPS=[
    ["연안 소형선",1000,150,68,60,2,2,1,"가까운 항구 사이를 부지런히 오가는 배예요."],
    ["중형선",5000,190,82,74,3,2,2,"지역 사이 주요 바닷길을 담당해요."],
    ["대형선",14000,235,96,88,4,2,3,"대륙과 대륙을 잇는 큰 컨테이너선이에요."],
    ["초대형선",24000,275,112,104,5,3,4,"오늘날 가장 큰 급이에요. 수만 개 상자를 한 번에 실어요."]
  ];
  const ITEMS=[
    ["신발",3000,"켤레","가벼워서 부피가 먼저 차요."],
    ["라면",1500,"상자","20개입 상자 기준 예시예요."],
    ["자전거",200,"대","부피가 커서 대수가 적어요."],
    ["노트북",4000,"대","작고 가치가 높은 짐 예시예요."]
  ];
  const QTYS=[1,10,100,1000];
  const CAPS=[1000,3000,6000,12000,20000];
  // 규모의 경제 예시 모형: 고정비(만 원) + 크기^0.68 비례 연료·운항비
  const costPerTeu=(cap,half)=>{
    const total=20000+12000*Math.pow(cap/1000,.68);
    const loaded=cap*(half?.5:.9);
    return total/loaded;
  };
  const PORTS=[
    ["소형선 (2,000 TEU)",9,12,150],
    ["중형선 (8,000 TEU)",14,18,200],
    ["초대형선 (20,000 TEU)",17,24,255]
  ];
  return {
    id:"teu",title:"한 척에 몇 상자",sub:"상자 크기를 세는 단위 TEU와 배가 커지는 까닭을 계산해요.",
    legend:EX,key:"TEU 20피트 40피트 컨테이너선 규모의 경제 수심 적재",
    init:()=>({step:0,n20:3,n40:2,cls:2,item:0,qi:1,cap:2,half:0,pcls:2,upg:0,p20:0,p40:0}),
    acts:{
      add20:S=>{ if(S.p20+S.p40*2<=12) S.p20++; },
      add40:S=>{ if(S.p20+S.p40*2<=12) S.p40++; },
      clearShip:S=>{ S.p20=0; S.p40=0; }
    },
    goals:[["1 TEU와 2 TEU 뜻 알기",0],["20·40피트 TEU 환산하기",1],["컨테이너선 크기와 물건 수 어림",2],["배가 클수록 싸지는 규모의 경제",4],["배와 함께 커져야 하는 항구",5],["공간과 무게 맞춰 직접 채우기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["20피트","1 TEU",0],["40피트","2 TEU",1]];
      if(s===1) return [["상자 수",(S.n20+S.n40)+"개",0],["합계",(S.n20+S.n40*2)+" TEU",1]];
      if(s===2){ const [,t]=SHIPS[S.cls]; return [["적재량",num(t)+" TEU",1],["한 줄로 세우면",`약 ${num(Math.round(t*6.1/1000))}km`,0]]; }
      if(s===3){ const [nm,per,u]=ITEMS[S.item], q=QTYS[S.qi]; return [["상자",num(q)+" TEU",0],[nm,big(per*q)+u,1]]; }
      if(s===4){ const c=costPerTeu(CAPS[S.cap],S.half); return [["배 크기",num(CAPS[S.cap])+" TEU",0],["1 TEU당 비용 (예시)",num(c)+"만 원",1]]; }
      if(s===5){ const [,dp,rw]=PORTS[S.pcls], ok=S.upg||S.pcls===0; return [["필요 수심",dp+"m 이상",0],["입항 가능",ok?"가능해요":"불가능해요",1]]; }
      const teu=S.p20+S.p40*2, wt=S.p20*18+S.p40*24;
      return [["채운 공간",`${teu} / 12 TEU`,teu===12?1:0],["총 무게",`${wt} / 180톤`,wt>180?1:0]];
    },
    steps:[
      {n:"1 TEU란",k:"개념",h:"20피트 상자 하나가 1 TEU예요",
       b:`<p>20피트와 40피트 상자가 섞여 있으면 "상자 100개"만으로는 얼마나 큰지 알기 어려워요. 그래서 20피트 상자 하나를 기준 단위인 <b>1 TEU</b>로 정했어요.</p><p>길이가 두 배인 40피트 상자 하나는 <b>2 TEU</b>로 세어요.</p>`,
       r:`TEU는 20피트 환산 단위(Twenty-foot Equivalent Unit)의 줄임말이에요. 배 크기와 항구 물동량을 말할 때 늘 써요.`,
       scene:()=>{
         const b20=part("logistics1Box","b20",-165,10,{w:84,d:44,h:46,m:"acc",lbl:"20ft",fs:15});
         const b40=part("logistics1Box","b40",125,10,{w:168,d:44,h:46,m:"sun",lbl:"40ft",fs:15});
         const u1=part("logistics1Box","u1",81,10,{z:46,w:82,d:44,h:42,m:"teal",lbl:"1 TEU",fs:12});
         const u2=part("logistics1Box","u2",169,10,{z:46,w:82,d:44,h:42,m:"teal",lbl:"1 TEU",fs:12});
         return {B:[b20,b40,u1,u2],L:[above(b20,"20피트 = 1 TEU",{tone:"sun"}),under(b40,"40피트 = 2 TEU")]};
       }},
      {n:"TEU 환산",k:"직접 해보기",h:"20피트와 40피트를 섞어 세어 봐요",legend:SIM,
       b:`<p><b>총 TEU = 20피트 × 1 + 40피트 × 2</b>예요. 개수를 바꿔 보며 차이를 확인해요.</p>`,
       c:S=>{
         const boxes=S.n20+S.n40, teu=S.n20+S.n40*2;
         return ctl(range("20피트 (1 TEU)","n20",S.n20,0,6,1,S.n20+"개","0개","6개")+range("40피트 (2 TEU)","n40",S.n40,0,5,1,S.n40+"개","0개","5개"))+`<p>상자는 <b>${boxes}개</b>, 크기는 ${S.n20} + (${S.n40} × 2) = <b>${teu} TEU</b>예요.</p>`;
       },
       r:`항구 물동량은 20피트와 40피트를 모두 20피트 기준(TEU)으로 바꿔 더해 적어요.`,
       scene:S=>{
         const p=part("pad","yd",0,15,{w:360,d:150,h:8});
         const B=[p];
         seq(S.n20,i=>B.push(part("logistics1Box","a"+i,-115+(i%2)*88,45,{z:8+Math.floor(i/2)*40,w:80,d:40,h:38,m:"acc",lbl:"20ft",fs:12,delay:i*25})));
         seq(S.n40,i=>B.push(part("logistics1Box","b"+i,85,-20,{z:8+i*40,w:150,d:40,h:38,m:"sun",lbl:"40ft",fs:13,delay:i*25})));
         return {B,L:[{id:"l20",x:-75,y:85,z:0,dy:26,text:`20피트 ${S.n20}개 (${S.n20} TEU)`,tone:"mute"},{id:"l40",x:95,y:-20,z:8+Math.max(1,S.n40)*40,dy:-26,text:`40피트 ${S.n40}개 (${S.n40*2} TEU)`,tone:"sun"}],V:[[85,-20,230]]};
       }},
      {n:"배의 크기",k:"직접 해보기",h:"배 한 척에 몇 상자나 실릴까요?",
       b:`<p>컨테이너선은 수천 TEU급부터 <b>2만 TEU가 넘는 초대형선</b>까지 다양해요. 배급을 골라 크기를 어림해 봐요.</p>`,
       c:S=>{
         const [nm,t,,,,,,,desc]=SHIPS[S.cls], km=Math.round(t*6.1/1000);
         return ctl(picks("배 크기 고르기","cls",SHIPS.map(v=>v[0]),S.cls))+`<p><b>${nm} (${num(t)} TEU)</b>: ${desc} 20피트 상자를 한 줄로 이어 붙이면 약 <b>${num(km)}km</b>예요.</p>`;
       },
       r:`2만 TEU가 넘는 초대형선은 길이가 약 400m에 달해요. 축구장 네 개를 이어 놓은 것과 비슷한 길이예요.`,
       scene:S=>{
         const [nm,t,sw,sd,sh,cols,rows,tiers]=SHIPS[S.cls];
         const ship=part("logistics1Ship","sh",-65,15,{w:sw,d:sd,h:sh,cols,rows,tiers,fill:.95});
         const br=part("bar","br",215,-10,{w:64,d:58,h:Math.max(14,t/130),m:"sun",grow:1});
         return {B:[ship,br],L:[under(ship,nm),above(br,num(t)+" TEU",{tone:"sun"})],V:[[215,-10,200]]};
       }},
      {n:"상자 속 물건",k:"직접 해보기",h:"상자 안에 물건이 얼마나 들어갈까요?",
       b:`<p>품목과 상자 수를 골라 안에 들어가는 물건 수를 어림해 봐요.</p>`,
       c:S=>{
         const [nm,per,u,note]=ITEMS[S.item], q=QTYS[S.qi];
         return ctl(picks("담을 물건","item",ITEMS.map(v=>v[0]),S.item)+picks("상자 수 (TEU)","qi",QTYS.map(v=>num(v)),S.qi))+`<p>${num(q)} TEU에 ${nm} 약 <b>${big(per*q)}${u}</b>(예시). ${note}</p>`;
       },
       r:`실제로는 무게 한도도 지켜야 해요. 철판처럼 무거운 짐은 공간이 남아도 못 채워요.`,
       scene:S=>{
         const [nm,per,u]=ITEMS[S.item], q=QTYS[S.qi];
         const bx=part("logistics1Box","bx",-185,15,{w:104,d:50,h:52,m:"sun",open:1,lbl:"1 TEU",fs:14});
         const pks=seq(Math.min(6,S.qi+2),i=>part("pack","pk"+i,15+(i%3)*54,-25+Math.floor(i/3)*56,{m:["card","acc","teal"][i%3],delay:i*30}));
         const br=part("bar","cnt",245,-10,{w:58,d:54,h:24+S.qi*45,m:"acc",grow:1});
         return {B:[bx,...pks,br],L:[under(bx,`${num(q)} TEU`),above(br,`${big(per*q)}${u}`,{tone:"sun"})],W:[{...link(bx,pks[1]),flow:go2(1.4,"sun",2)}],V:[[245,-10,180]]};
       }},
      {n:"규모의 경제",k:"직접 해보기",h:"배가 클수록 한 상자 비용이 줄어요",legend:SIM,
       b:`<p>배가 커져도 선원·연료가 배 크기만큼 늘지 않아 상자당 비용이 줄어요. 이걸 <b>규모의 경제</b>라고 해요.</p>`,
       c:S=>{
         const c=costPerTeu(CAPS[S.cap],S.half), c0=costPerTeu(CAPS[0],S.half);
         return ctl(range("배 크기","cap",S.cap,0,4,1,num(CAPS[S.cap])+" TEU","1,000","20,000")+picks("짐 채운 비율","half",["90% 채움","50%만 채움"],S.half))+`<p>예시 1 TEU당 약 <b>${num(c)}만 원</b>. ${S.half?"반만 채우면 부담이 거의 <b>두 배</b>예요.":S.cap===0?"작은 배는 고정비 부담이 커요.":`1,000 TEU보다 약 <b>${Math.round((1-c/c0)*100)}%</b> 줄었어요.`}</p>`;
       },
       r:`설명을 위한 예시 모형이에요. 큰 배도 빈 자리가 많으면 손해라 물량이 많은 노선에 띄워요.`,
       scene:S=>{
         const vals=CAPS.map(k=>costPerTeu(k,S.half)), mx=Math.max(...vals);
         const B=chart(vals,{sp:115,w:66,d:62,unit:170/mx,min:34,id:"ec",lag:35,tone:i=>i===S.cap?"sun":S.half?"bad":"acc"});
         return {B,L:[above(B[S.cap],`${num(CAPS[S.cap])} TEU · ${num(vals[S.cap])}만 원`,{tone:"sun"}),under(B[0],"작은 배"),under(B[4],"큰 배")]};
       }},
      {n:"항구의 조건",k:"직접 해보기",h:"배가 커지면 항구도 함께 커져야 해요",
       b:`<p>초대형선은 물에 잠기는 깊이(<b>수심</b>)가 깊고 폭도 넓어 아무 항구나 못 들어가요.</p>`,
       c:S=>{
         const [nm,dp,rw]=PORTS[S.pcls], ok=S.upg||S.pcls===0;
         return ctl(picks("들어오는 배","pcls",["소형선","중형선","초대형선"],S.pcls)+picks("항구 시설","upg",["작은 항구 (10m)","대형 항구 (18m)"],S.upg))+`<p>수심 ${dp}m, 가로 ${rw}줄 크레인이 필요해요. ${ok?"시설이 넉넉해 하역할 수 있어요.":"바다가 얕고 팔이 짧아 <b>입항 불가예요.</b>"}</p>`;
       },
       r:`깊은 항구는 한정돼 있어, 중심 항구에 내린 뒤 작은 배로 주변 항구에 나눠 보내요.`,
       scene:S=>{
         const [nm,,,sw]=PORTS[S.pcls], ok=S.upg||S.pcls===0;
         const sh=part("logistics1Ship","sh",-120,25,{w:sw,d:70+S.pcls*14,h:64+S.pcls*14,cols:2+S.pcls,tiers:1+S.pcls,fill:.9,st:ok?"ok":"bad"});
         const cr=part("logistics1Crane","cr",145,5,{w:S.upg?195:130,d:86,h:S.upg?172:124,m:S.upg?"acc":"steel",st:ok?"ok":"off",hold:ok?1:0});
         return {B:[sh,cr],L:[under(sh,nm),above(cr,ok?"수심·크레인 충분":"수심 얕고 팔이 짧아요",{tone:ok?"ok":"bad"})]};
       }},
      {n:"직접 채우기",k:"직접 해보기",h:"공간과 무게 한도를 맞춰 채워 봐요",legend:SIM,
       b:`<p>작은 배 한 구역에 <b>12 TEU</b>를 가득 채우되, 총 무게는 <b>180톤 이하</b>로 맞춰야 해요. 20피트는 18톤, 40피트는 24톤이에요.</p>`,
       c:S=>{
         const teu=S.p20+S.p40*2, wt=S.p20*18+S.p40*24, overT=teu>12, overW=wt>180, win=teu===12&&!overW;
         return ctl(act("add20","+ 20피트 (1 TEU · 18톤)")+act("add40","+ 40피트 (2 TEU · 24톤)")+act("clearShip","비우기",1))+`<p>${win?`<b>성공!</b> 20피트 ${S.p20}개와 40피트 ${S.p40}개로 12 TEU, ${wt}톤에 딱 맞췄어요.`:overT?`공간이 <b>${teu} TEU</b>로 12 TEU를 넘었어요. 비우고 다시 맞춰 보세요.`:overW?`무게가 <b>${wt}톤</b>으로 180톤을 넘었어요. 40피트를 섞으면 TEU당 무게가 가벼워져요.`:`현재 ${teu} TEU, ${wt}톤이에요. 남은 ${12-teu} TEU를 마저 채워 보세요.`}</p>`;
       },
       scene:S=>{
         const teu=S.p20+S.p40*2, wt=S.p20*18+S.p40*24, bad=teu>12||wt>180, win=teu===12&&!bad;
         const deck=part("pad","dk",-40,15,{w:300,d:130,h:10,m:bad?"bad":win?"green":"pad"});
         const B=[deck];
         seq(Math.min(12,S.p20),i=>B.push(part("logistics1Box","c2_"+i,-135+(i%3)*62,48,{z:10+Math.floor(i/3)*32,w:56,d:36,h:30,m:bad?"bad":"acc",lbl:"20",fs:11})));
         seq(Math.min(7,S.p40),i=>B.push(part("logistics1Box","c4_"+i,55,-18,{z:10+i*32,w:108,d:36,h:30,m:bad?"bad":"sun",lbl:"40",fs:12})));
         const wb=part("bar","wb",235,0,{w:54,d:54,h:Math.max(10,Math.min(180,wt*.85)),m:wt>180?"bad":win?"green":"acc",grow:1});
         return {B:[...B,wb],L:[under(deck,win?"딱 맞게 적재 완료!":bad?"한도 초과!":`${teu} / 12 TEU`,{tone:win?"ok":bad?"bad":"mute"}),above(wb,`${wt} / 180톤`,{tone:wt>180?"bad":"sun"})],V:[[235,0,190]]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 크레인이 시간당 몇 개 ═════════ */
const CRANES=(()=>{
  const SEQ=["집기","올리기","옮기기","내리기"];
  const SHUF=[2,0,3,1]; // 화면 버튼 순서: 옮기기, 집기, 내리기, 올리기
  const TRCAP=[60,120,180], YDCAP=[90,180];
  const JOBS=[
    ["무거운 상자 들어 올리기","기계 (크레인)","수십 톤 상자를 흔들림 없이 지치지 않고 들어 올려요."],
    ["원격 조종과 미세 맞춤","사람","바람이 세거나 배가 기울면 속도와 위치를 섬세하게 조절해요."],
    ["정해진 길로 야적장 운반","기계 (무인 운반차)","바닥 신호를 따라 정해진 경로를 밤낮없이 오가요."],
    ["고장 대응과 계획 수정","사람","기상 악화나 지연이 생기면 전체 작업 순서를 다시 짜요."]
  ];
  return {
    id:"cranes",title:"크레인이 시간당 몇 개",sub:"항만 크레인의 처리 속도와, 주변이 막힐 때 생기는 병목을 계산해요.",
    legend:SIM,key:"크레인 처리량 사이클 타임 시간당 상자 수 병목 하역 자동화",
    init:()=>({step:0,cyc:120,ord:[],cnt:2,crN:4,trCap:0,ydCap:0,loadN:4000,crM:5,dbl:0,dN:1200,job:0}),
    acts:{
      pickSeq:(S,idx)=>{ const k=+idx; if(!S.ord.includes(k)) S.ord=[...S.ord,k]; },
      pick0:S=>{ if(!S.ord.includes(0)) S.ord=[...S.ord,0]; },
      pick1:S=>{ if(!S.ord.includes(1)) S.ord=[...S.ord,1]; },
      pick2:S=>{ if(!S.ord.includes(2)) S.ord=[...S.ord,2]; },
      pick3:S=>{ if(!S.ord.includes(3)) S.ord=[...S.ord,3]; },
      resetSeq:S=>{ S.ord=[]; }
    },
    goals:[["왕복 시간으로 시간당 상자 수 계산",0],["크레인 네 단계 순서 맞추기",1],["크레인 수와 하역 시간의 관계",2],["주변이 막히는 병목 찾기",3],["대형선 하역 시간 어림",4],["이중 작업과 사람·기계의 역할",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["왕복 시간",S.cyc+"초",0],["시간당 처리",num1(3600/S.cyc)+"개",1]];
      if(s===1){ const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i); return [["고른 단계",S.ord.length+" / 4",0],["결과",S.ord.length<4?"고르는 중":ok?"정답!":"순서 다름",1]]; }
      if(s===2){ const h=1200/(S.cnt*30); return [["크레인",S.cnt+"대",0],["1,200개 하역",num1(h)+"시간",1]]; }
      if(s===3){ const out=Math.min(S.crN*30,TRCAP[S.trCap],YDCAP[S.ydCap]); return [["크레인 능력",S.crN*30+"개/시간",0],["실제 처리량",out+"개/시간",1]]; }
      if(s===4){ const h=S.loadN/(S.crM*30); return [["시간당 처리",S.crM*30+"개",0],["걸리는 시간",`${num1(h)}시간 (약 ${num1(h/24)}일)`,1]]; }
      if(s===5){ const r=S.dbl?45:30, h=S.dN/(r*2); return [["대당 속도",r+"개/시간",0],["2대 작업 시간",num1(h)+"시간",1]]; }
      return [["맡는 쪽",JOBS[S.job][1],1]];
    },
    steps:[
      {n:"시간당 몇 개",k:"직접 해보기",h:"한 번 왕복하는 시간이 속도를 정해요",
       b:`<p>항만 크레인은 한 번에 상자 하나를 들어 올려 부두에 내려놓고 돌아와요. 이 한 바퀴 시간을 <b>왕복 시간</b>이라고 해요.</p>`,
       c:S=>{
         const per=3600/S.cyc;
         return ctl(range("한 번 왕복 시간","cyc",S.cyc,60,180,10,S.cyc+"초","빠름 60초","느림 180초"))+`<p>1시간(3,600초) ÷ ${S.cyc}초 = 시간당 <b>${num1(per)}개</b>예요. ${S.cyc<=90?"숙련된 조종과 안정된 날씨에서 나오는 빠른 속도예요.":S.cyc>=150?"배 깊숙한 칸을 꺼내거나 바람이 세면 왕복이 길어져요.":"보통 항만 크레인이 꾸준히 유지하는 평균에 가까워요."}</p>`;
       },
       r:`실제 항구에서는 보통 시간당 25~35개 안팎을 처리해요. 한 번에 20피트 두 개를 함께 드는 특수 집게도 있어요.`,
       scene:S=>{
         const per=3600/S.cyc;
         const sh=part("logistics1Ship","sh",-190,15,{w:200,d:86,h:76,cols:3,rows:2,tiers:2,fill:.85});
         const cr=part("logistics1Crane","cr",5,0,{w:165,d:88,h:155,pos:1-(S.cyc-60)/180,drop:.3,hold:1,cm:"sun"});
         const br=part("bar","br",215,-10,{w:64,d:58,h:Math.max(16,per*2.8),m:per>=40?"green":per>=25?"acc":"sun",grow:1});
         return {B:[sh,cr,br],L:[under(sh,"컨테이너선"),under(cr,`왕복 ${S.cyc}초`),above(br,`시간당 ${num1(per)}개`,{tone:"sun"})],V:[[215,-10,185]]};
       }},
      {n:"일의 순서",k:"직접 해보기",h:"크레인은 네 단계를 차례로 반복해요",
       b:`<p>상자를 배에서 부두로 내리려면 순서가 중요해요. 아래 단추를 <b>알맞은 차례대로</b> 눌러 보세요.</p>`,
       c:S=>{
         const ok=S.ord.length===4&&S.ord.every((v,i)=>v===i);
         const btns=SHUF.map(k=>`<button type="button" data-act="pick${k}" ${S.ord.includes(k)?"disabled":""}>${SEQ[k]}</button>`).join("");
         const chosen=S.ord.length?S.ord.map(k=>SEQ[k]).join(" → "):"아직 안 골랐어요";
         return ctl(`<div class="lb">차례대로 누르기</div><div class="picks">${btns}</div>`+GAP+act("resetSeq","다시 고르기",1))+`<p>고른 순서: <b>${chosen}</b></p><p>${S.ord.length<4?"집게로 잠근 뒤, 어디로 먼저 움직여야 부딪히지 않을까요?":ok?"<b>정확해요!</b> 집기 → 올리기 → 옮기기 → 내리기 순서로 안전하게 옮겨요.":"순서가 어긋났어요. 먼저 위로 올려야 옆 상자에 걸리지 않아요. 다시 고르기를 눌러 보세요."}</p>`;
       },
       scene:S=>{
         const last=S.ord.length?S.ord[S.ord.length-1]:-1;
         const cfg=[[.18,.78,1],[.18,.12,1],[.82,.12,1],[.82,.72,1]][last]||[.2,.35,0];
         const sh=part("logistics1Ship","sh",-185,20,{w:195,d:84,h:72,cols:3,rows:2,tiers:2,fill:.8});
         const cr=part("logistics1Crane","cr",20,0,{w:176,d:90,h:162,pos:cfg[0],drop:cfg[1],hold:cfg[2],cm:"sun"});
         const dk=part("pad","dk",205,30,{w:105,d:80,h:10});
         return {B:[sh,dk,cr],L:[under(sh,"배"),above(cr,last<0?"차례를 골라 보세요":`${S.ord.length}단계: ${SEQ[last]}`,{tone:S.ord.length===4&&S.ord.every((v,i)=>v===i)?"ok":"sun"}),under(dk,"부두 바닥")]};
       }},
      {n:"크레인 대수",k:"직접 해보기",h:"크레인을 늘리면 시간이 얼마나 줄까요?",
       b:`<p>상자 <b>1,200개</b>를 내려야 해요. 크레인 한 대가 시간당 30개를 옮긴다고 하면, 대수에 따라 시간이 어떻게 줄까요?</p>`,
       c:S=>{
         const rate=S.cnt*30, hrs=1200/rate;
         return ctl(range("투입하는 크레인","cnt",S.cnt,1,6,1,S.cnt+"대","1대","6대"))+`<p>시간당 <b>${rate}개</b>를 처리해 모두 <b>${num1(hrs)}시간</b> 걸려요. ${S.cnt<=2?"1대에서 2대로 늘리면 무려 20시간이나 줄어요.":"대수가 많아질수록 한 대를 더 붙여 줄어드는 시간 폭은 점점 작아져요."}</p>`;
       },
       r:`배 길이가 정해져 있어 크레인을 무한정 붙일 수 없어요. 크레인끼리 부딪히지 않게 작업 구역을 나눠 세워요.`,
       scene:S=>{
         const vals=seq(6,i=>1200/((i+1)*30));
         const cr=part("logistics1Crane","cr",-220,15,{w:135,d:74,h:132,hold:1,cm:"sun"});
         const B=chart(vals,{x:-35,sp:64,w:46,d:58,unit:4.2,id:"cn",lag:30,tone:i=>i===S.cnt-1?"sun":"acc"});
         return {B:[cr,...B],L:[under(cr,`크레인 ${S.cnt}대`),above(B[S.cnt-1],`${S.cnt}대 · ${num1(vals[S.cnt-1])}시간`,{tone:"sun"})],V:[[140,0,190]]};
       }},
      {n:"주변 병목",k:"직접 해보기",h:"크레인만 늘려도 주변이 막히면 그대로예요",
       b:`<p>크레인이 내린 상자는 운반차가 야적장으로 실어 날라야 해요. 세 단계 중 <b>가장 느린 곳(병목)</b>이 전체 속도를 정해요.</p>`,
       c:S=>{
         const c1=S.crN*30, c2=TRCAP[S.trCap], c3=YDCAP[S.ydCap], out=Math.min(c1,c2,c3);
         const bn=out===c2&&c2<c1?"부두 운반차":out===c3&&c3<c1?"야적장 정리":"크레인";
         return ctl(range("크레인 (대당 30개/시간)","crN",S.crN,1,6,1,`${S.crN}대 (${c1}개/시간)`,"1대","6대")+picks("부두 운반차","trCap",["적음 60","보통 120","넉넉 180"],S.trCap)+picks("야적장 정리","ydCap",["적음 90","넉넉 180"],S.ydCap))+`<p>실제 처리량은 시간당 <b>${out}개</b>예요. ${bn==="크레인"?"지금은 크레인이 전체 속도를 정해요.":"<b>"+bn+"</b>이 막혀서 크레인이 공중에서 기다려요."}</p>`;
       },
       scene:S=>{
         const c1=S.crN*30, c2=TRCAP[S.trCap], c3=YDCAP[S.ydCap], out=Math.min(c1,c2,c3);
         const b1=c1===out&&c1<Math.min(c2,c3), b2=c2===out&&c2<c1, b3=c3===out&&c3<Math.min(c1,c2);
         const cr=part("logistics1Crane","cr",-220,0,{w:145,d:76,h:136,st:b2||b3?"busy":"ok",hold:1,cm:"sun"});
         const tr=part("logistics1Box","tr",0,10,{w:122,d:48,h:56,carry:"truck",m:b2?"bad":"acc",lbl:`${c2}/시`,fs:13});
         const yd=part("pad","yd",225,10,{w:130,d:95,h:10,m:b3?"bad":"pad"});
         const bx=part("logistics1Box","yb",225,10,{z:10,w:84,d:44,h:44,m:b3?"bad":"teal",lbl:`${c3}/시`,fs:13});
         return {B:[cr,tr,yd,bx],L:[under(cr,`크레인 ${c1}/시`,{tone:b1?"bad":"mute"}),above(tr,b2?"운반차 막힘!":`운반차 ${c2}/시`,{tone:b2?"bad":"sun"}),under(yd,b3?"야적장 막힘!":`야적장 ${c3}/시`,{tone:b3?"bad":"mute"})],W:[{...link(cr,tr),flow:go2(b2?3.2:1.4,b2?"bad":"sun",2)},{...link(tr,yd),flow:go2(b3?3.2:1.4,b3?"bad":"green",2)}]};
       }},
      {n:"대형선 하역",k:"직접 해보기",h:"대형선 한 척을 비우는 시간 어림",
       b:`<p>크레인 대당 시간당 30개, 24시간 교대로 <b>대형선 하역 시간</b>을 어림해 봐요.</p>`,
       c:S=>{
         const rate=S.crM*30, hrs=S.loadN/rate, days=hrs/24;
         return ctl(range("싣고 내릴 상자 수","loadN",S.loadN,1000,10000,1000,num(S.loadN)+"개","1,000개","10,000개")+range("함께 일하는 크레인","crM",S.crM,2,8,1,S.crM+"대","2대","8대"))+`<p>모두 <b>${num1(hrs)}시간</b>(약 ${num1(days)}일). ${days<=1?"하루 안에 끝내고 출항해요.":"오래 걸릴수록 다음 배가 기다려요."}</p>`;
       },
       r:`대형선은 한 항구에서 그 항구 몫만 내리고 수출 상자를 실어 다음 항구로 떠나요.`,
       scene:S=>{
         const hrs=S.loadN/(S.crM*30);
         const sh=part("logistics1Ship","sh",-165,20,{w:225,d:92,h:84,cols:4,rows:2,tiers:3,fill:S.loadN/10000});
         const cr=part("logistics1Crane","cr",30,0,{w:150,d:80,h:145,hold:1,cm:"sun"});
         const cl=part("clock","cl",210,-65,{t:Math.min(.98,hrs/72),st:hrs>48?"bad":"ok",w:68,d:68,h:80});
         const br=part("bar","hb",210,55,{w:60,d:54,h:Math.max(12,Math.min(130,hrs*1.1)),m:hrs>48?"bad":hrs>24?"sun":"green",grow:1});
         return {B:[cl,sh,cr,br],L:[under(sh,num(S.loadN)+"개 작업"),above(cl,`${num1(hrs)}시간`,{tone:hrs>48?"bad":"sun"}),under(br,`크레인 ${S.crM}대`)],V:[[210,-65,120]]};
       }},
      {n:"이중 작업",k:"직접 해보기",h:"빈손으로 돌아오지 않으면 빨라져요",
       b:`<p>빈손 귀환은 120초에 1개(30개/시)지만, 돌아갈 때 실을 상자를 옮기면 160초에 <b>2개(45개/시)</b>예요.</p>`,
       c:S=>{
         const r=S.dbl?45:30, h=S.dN/(r*2), h0=S.dN/60;
         return ctl(picks("운행 방식","dbl",["빈손 (30/시)","이중 (45/시)"],S.dbl)+range("작업량 (크레인 2대)","dN",S.dN,600,2400,300,num(S.dN)+"개","600개","2,400개"))+`<p><b>${num1(h)}시간</b> 걸려요. ${S.dbl?`빈손 귀환보다 <b>${num1(h0-h)}시간</b> 아꼈어요!`:"이중 작업으로 바꾸면 1.5배 빨라져요."}</p>`;
       },
       r:`이중 작업을 하려면 내릴 상자와 실을 상자 순서를 미리 맞춰 둬야 해요.`,
       scene:S=>{
         const sh=part("logistics1Ship","sh",-195,15,{w:200,d:86,h:76,cols:3,rows:2,tiers:2,fill:.8});
         const cr=part("logistics1Crane","cr",0,0,{w:168,d:88,h:154,pos:.5,drop:.28,hold:1,cm:"sun"});
         const dk=part("pad","dk",205,20,{w:125,d:95,h:10});
         const bx=part("logistics1Box","ob",205,20,{z:10,w:80,d:40,h:38,m:"teal",lbl:"수출"});
         const W=[{...link(sh,dk,{off:-14}),flow:go2(1.4,"sun",2)}];
         if(S.dbl) W.push({...link(sh,dk,{off:14,back:1}),flow:go2(1.4,"green",2)});
         return {B:[sh,dk,bx,cr],L:[under(sh,"하역 · 선적"),above(cr,S.dbl?"오고 가며 둘 다 옮김":"돌아올 땐 빈손",{tone:S.dbl?"ok":"mute"}),under(dk,"부두")],W};
       }},
      {n:"사람과 기계",k:"직접 해보기",h:"사람이 하는 일과 기계가 하는 일",legend:EX,
       b:`<p>크레인이 커지고 자동화가 늘어도 항구에는 사람이 꼭 필요해요. 일마다 누가 잘하는지 눌러서 살펴봐요.</p>`,
       c:S=>ctl(picks("항구에서 하는 일","job",["상자 들기","원격 조종","부두 운반","예외 판단"],S.job))+`<p><b>${JOBS[S.job][0]}</b> → <b>${JOBS[S.job][1]}</b>. ${JOBS[S.job][2]}</p>`,
       r:`자동화 항구에서는 사람이 위험한 부두 바닥에서 벗어나, 관제실에서 여러 기계를 살피며 판단하는 역할을 맡아요.`,
       scene:S=>{
         const isMan=S.job===1||S.job===3;
         const mn=part("monitor","mn",-200,-20,{icon:isMan?"eye":"gear",c:isMan?"#5fe08a":"#7cc4ff"});
         const ps=part("person","ps",-120,60,{m:isMan?"sun":"steel",h:56});
         const cr=part("logistics1Crane","cr",145,5,{w:165,d:86,h:154,m:isMan?"steel":"acc",hold:1,cm:isMan?"steel":"sun"});
         return {B:[mn,ps,cr],L:[above(mn,"원격 관제실",{tone:isMan?"ok":"mute"}),under(ps,"조종·계획 담당"),above(cr,isMan?"사람의 판단 대기":"기계가 반복 수행",{tone:isMan?"mute":"sun"})],W:[{...link(mn,cr),flow:go2(1.5,isMan?"green":"sun",2)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 쌓고 찾는 마당 ═════════ */
const YARD=(()=>{
  const REQS=["1번(오전)","2번(오후)","3번(내일)"];
  const RATES=[1.5,2.0,2.5,2.8];
  const initSeed=17+(Date.now()%900);
  // 난수 도착 항구 대기 모의실험 (선석 1곳, 처리 8시간, 도착 10척)
  const simPort=(ai,seed)=>{
    const r=rng(seed), meanGap=24/RATES[ai], waits=[];
    let t=0, free=0;
    for(let i=0;i<10;i++){
      t+=expo(r,meanGap);
      const w=Math.max(0,free-t);
      waits.push(w);
      free=Math.max(t,free)+8;
    }
    return {waits,avg:mean(waits),max:Math.max(...waits)};
  };
  // 쌓기 순서(아래→위)에서 1번→2번→3번 순으로 뺄 때 치우는 횟수 계산
  const rehandles=ord=>{
    let st=[...ord], moves=0;
    for(const target of [0,1,2]){
      const idx=st.indexOf(target);
      const aboveCnt=st.length-1-idx;
      moves+=aboveCnt;
      const lifted=st.slice(idx+1);
      st=[...st.slice(0,idx),...lifted];
    }
    return moves;
  };
  // M/D/1 대기시간 공식 (처리 8시간)
  const md1=(u,reg)=>reg?4*(u/(1-u)):0;
  return {
    id:"yard",title:"쌓고 찾는 마당",sub:"내린 상자를 어떻게 쌓아야 땅도 아끼고 꺼내기도 쉬울까요?",
    legend:SIM,key:"야적장 컨테이너 야드 쌓기 높이 재취급 선석 대기 모의실험 번호",
    init:()=>({step:0,tier:3,pick:2,stk:[],arrIdx:2,seed:initSeed,util:70,reg:1,col:1,lvl:1}),
    acts:{
      stk0:S=>{ if(!S.stk.includes(0)) S.stk=[...S.stk,0]; },
      stk1:S=>{ if(!S.stk.includes(1)) S.stk=[...S.stk,1]; },
      stk2:S=>{ if(!S.stk.includes(2)) S.stk=[...S.stk,2]; },
      clrStk:S=>{ S.stk=[]; },
      resim:S=>{ S.seed+=13; }
    },
    goals:[["야적장이 하는 완충 역할",0],["쌓기 높이와 치우는 횟수",1],["아래 상자 꺼내기 비용",2],["나갈 순서에 맞춰 쌓기",3],["난수 도착 항구 대기 모의실험",4],["대기가 길어지는 까닭과 주소 찾기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["배가 내리는 양","한꺼번에 수천 개",0],["트럭이 싣는 양","한 번에 1~2개",1]];
      if(s===1) return [["필요한 바닥 칸",Math.ceil(120/S.tier)+"칸",0],["평균 치우기",num1((S.tier-1)/2)+"번",1]];
      if(s===2) return [["치워야 할 상자",S.pick+"개",1],["총 크레인 이동",(S.pick+1)+"번",0]];
      if(s===3){ const done=S.stk.length===3, m=done?rehandles(S.stk):0; return [["쌓은 상자",S.stk.length+" / 3개",0],["치우는 횟수",done?m+"번":"쌓는 중",done?1:0]]; }
      if(s===4){ const res=simPort(S.arrIdx,S.seed); return [["평균 대기",num1(res.avg)+"시간",1],["가장 긴 대기",num1(res.max)+"시간",res.max>12?1:0]]; }
      if(s===5){ const w=md1(S.util/100,S.reg); return [["선석 사용률",S.util+"%",0],["평균 대기",num1(w)+"시간",1]]; }
      return [["찾은 위치",`B구역 ${S.col+1}줄 ${S.lvl+1}층`,1],["상자 번호",`LOGU-10${S.col+1}${S.lvl+1}`,0]];
    },
    steps:[
      {n:"완충 마당",k:"개념",h:"배와 트럭 사이를 잇는 넓은 마당",legend:EX,
       b:`<p>큰 배는 상자를 한꺼번에 수천 개씩 쏟아 내지만, 트럭은 며칠에 걸쳐 한 대씩 찾아와요. 이 시간 차이를 받아 주는 넓은 주차장이 <b>야적장(컨테이너 야드)</b>이에요.</p><p>항구 땅은 한정돼 있어서 상자를 옆으로만 두지 않고 위로 쌓아 보관해요.</p>`,
       r:`야적장이 꽉 차면 배에서 내린 상자를 둘 곳이 없어 항구 전체가 멈춰 서기도 해요.`,
       scene:()=>{
         const sh=part("logistics1Ship","sh",-245,15,{w:175,d:76,h:72,cols:3,rows:2,tiers:2,fill:.85});
         const pd=part("pad","yd",0,15,{w:175,d:125,h:8});
         const B=[sh,pd];
         for(let i=0;i<6;i++) B.push(part("logistics1Box","b"+i,-36+(i%2)*76,15,{z:8+Math.floor(i/2)*34,w:70,d:36,h:32,m:["acc","teal","sun"][i%3]}));
         const tr=part("logistics1Box","tr",240,20,{w:122,d:48,h:56,carry:"truck",m:"sun",lbl:"배송"});
         return {B:[...B,tr],L:[under(sh,"컨테이너선"),above(pd,"야적장 (완충)",{z:110,tone:"sun"}),under(tr,"트럭으로 출발")],W:[{...link(sh,pd),flow:go2(1.6,"acc",2)},{...link(pd,tr),flow:go2(1.8,"sun",2)}]};
       }},
      {n:"쌓기 높이",k:"직접 해보기",h:"높이 쌓을수록 땅은 아끼지만 꺼내기 어려워요",
       b:`<p>상자 <b>120개</b>를 야적장에 쌓아 볼게요. 높이 쌓으면 바닥 면적은 줄지만, 아래 상자를 꺼낼 때 위 상자를 치워야 해요.</p>`,
       c:S=>{
         const slots=Math.ceil(120/S.tier), avg=(S.tier-1)/2;
         return ctl(range("쌓는 높이","tier",S.tier,1,6,1,S.tier+"단","1단 (넓게)","6단 (높게)"))+`<p>바닥은 <b>${slots}칸</b>만 쓰면 되지만, 아무 상자나 꺼낼 때 평균 <b>${num1(avg)}번</b> 위 상자를 치워야 해요. ${S.tier===1?"바로 꺼내지만 땅이 가장 많이 필요해요.":S.tier>=5?"땅은 크게 아끼지만 크레인이 상자를 치우느라 아주 바빠져요.":"땅과 꺼내는 수고 사이에서 균형을 맞춰야 해요."}</p>`;
       },
       r:`위 상자를 잠깐 다른 곳으로 옮기는 일을 재취급이라고 해요. 보통 야적장에서는 3~5단 안팎으로 많이 쌓아요.`,
       scene:S=>{
         const slots=Math.ceil(120/S.tier), avg=(S.tier-1)/2;
         const pd=part("pad","pd",-165,25,{w:135,d:95,h:8});
         const B=[pd];
         seq(S.tier,i=>B.push(part("logistics1Box","t"+i,-165,25,{z:8+i*30,w:84,d:44,h:28,m:i===0?"sun":"acc",lbl:i===0?"목표":(i+1)+"층",fs:12})));
         const b1=part("bar","b1",55,0,{w:64,d:58,h:Math.max(14,slots*1.4),m:"teal",grow:1});
         const b2=part("bar","b2",210,0,{w:64,d:58,h:Math.max(10,avg*64),m:avg>=2?"bad":"sun",grow:1});
         return {B:[...B,b1,b2],L:[under(pd,`${S.tier}단 쌓기`),above(b1,`바닥 ${slots}칸`),under(b2,`치우기 ${num1(avg)}번`,{tone:avg>=2?"bad":"sun"})],V:[[-165,25,210],[55,0,185]]};
       }},
      {n:"꺼내기 체험",k:"직접 해보기",h:"맨 아래 상자를 꺼내려면 몇 번 옮길까요?",
       b:`<p>4단으로 쌓인 줄에서 꺼낼 상자를 골라 보세요. 한 번 옮길 때마다 2분 걸린다고 가정해요.</p>`,
       c:S=>{
         const moves=S.pick+1, mins=moves*2;
         return ctl(picks("어느 상자를 꺼낼까요?","pick",["A (맨 위)","B (둘째)","C (셋째)","D (맨 아래)"],S.pick))+`<p>위에 얹힌 <b>${S.pick}개</b>를 옆 칸으로 치운 뒤 꺼내야 해요. 모두 <b>${moves}번</b> 움직여 <b>${mins}분</b>이 걸려요.</p>`;
       },
       r:`치운 상자 때문에 옆 칸까지 복잡해질 수 있어요. 그래서 꺼낼 상자가 아래에 묻히지 않게 관리하는 일이 중요해요.`,
       scene:S=>{
         const names=["D","C","B","A"], tgt=3-S.pick;
         const pd=part("pad","pd",0,20,{w:300,d:120,h:8});
         const B=[pd];
         // 원래 줄 (목표 이하)
         for(let i=0;i<=tgt;i++) B.push(part("logistics1Box","o"+i,-80,20,{z:8+i*34,w:84,d:42,h:32,m:i===tgt?"sun":"steel",lbl:names[i],fs:14}));
         // 옆 칸으로 치운 상자들
         for(let i=tgt+1;i<4;i++) B.push(part("logistics1Box","o"+i,85,20,{z:8+(i-tgt-1)*34,w:84,d:42,h:32,m:"bad",lbl:names[i],fs:14}));
         const L=[under(pd,S.pick?`위 상자 ${S.pick}개를 옆으로 치움`:"치울 상자 없이 바로 꺼냄",{tone:S.pick?"sun":"ok"})];
         const W=S.pick?[{p:[[-80,20,120],[85,20,120]],tone:"bad",arrow:1,over:1}]:[];
         return {B,L,W,V:[[0,20,175]]};
       }},
      {n:"순서대로 쌓기",k:"직접 해보기",h:"먼저 나갈 상자를 맨 위에 둬요",
       b:`<p>트럭이 <b>1번(오전) → 2번(오후) → 3번(내일)</b> 순서로 찾아와요. <b>바닥부터 차례대로</b> 눌러 한 줄로 쌓아 보세요.</p>`,
       c:S=>{
         const done=S.stk.length===3, m=done?rehandles(S.stk):0;
         const btns=[0,1,2].map(k=>`<button type="button" data-act="stk${k}" ${S.stk.includes(k)?"disabled":""}>${REQS[k]}</button>`).join("");
         return ctl(`<div class="lb">바닥(1층)부터 쌓기</div><div class="picks">${btns}</div>`+GAP+act("clrStk","다시 쌓기",1))+`<p>${!done?`지금 ${S.stk.length}개 쌓았어요. 가장 늦게 나갈 상자를 어디에 두면 좋을까요?`:m===0?"<b>완벽해요!</b> 3번 → 2번 → 1번 순으로 쌓아 치우기 <b>0번</b> 만에 모두 보냈어요.":`이 순서면 꺼낼 때 위 상자를 <b>${m}번</b> 치워야 해요. 1번이 맨 위에 오도록 다시 쌓아 보세요.`}</p>`;
       },
       r:`실제 야적장에서는 배에서 내리기 전에 반출 예약을 받아 비슷한 시각에 나갈 상자끼리 모아 쌓아요.`,
       scene:S=>{
         const done=S.stk.length===3, m=done?rehandles(S.stk):0;
         const pd=part("pad","pd",-85,20,{w:150,d:100,h:8});
         const B=[pd];
         S.stk.forEach((k,i)=>B.push(part("logistics1Box","st"+k,-85,20,{z:8+i*36,w:88,d:44,h:34,m:["sun","acc","teal"][k],lbl:REQS[k].slice(0,2),fs:14})));
         const tr=part("logistics1Box","tr",155,20,{w:122,d:48,h:56,carry:"truck",m:done&&m===0?"green":"steel",lbl:"트럭"});
         return {B:[...B,tr],L:[under(pd,done?(m===0?"치우기 0번!":`치우기 ${m}번 필요`):"1층부터 쌓기",{tone:done?(m===0?"ok":"bad"):"mute"}),under(tr,"1번 → 2번 → 3번 출발")],W:[{...link(pd,tr),flow:done&&m===0?go2(1.4,"green",2):null}],V:[[-85,20,160]]};
       }},
      {n:"항구 대기",k:"직접 해보기",h:"배가 겹쳐 오면 바다에서 줄을 서요",legend:"난수로 배 도착 시각을 매번 새로 계산하는 모의실험이에요.",
       b:`<p>선석 1곳이 배 한 척을 <b>8시간</b> 처리해요. 10척이 무작위로 올 때 대기 시간을 돌려 봐요.</p>`,
       c:S=>{
         const res=simPort(S.arrIdx,S.seed);
         return ctl(picks("하루 평균 도착","arrIdx",RATES.map(v=>v+"척"),S.arrIdx)+GAP+act("resim","다른 날로 다시 돌리기"))+`<p>평균 <b>${num1(res.avg)}시간</b>, 최대 <b>${num1(res.max)}시간</b> 기다려요. 누를 때마다 결과가 달라져요.</p>`;
       },
       r:`하루 3척이 한계예요. 한계에 가까워지면 우연히 겹쳐 올 때 줄이 크게 늘어요.`,
       scene:S=>{
         const res=simPort(S.arrIdx,S.seed), peak=res.waits.indexOf(res.max);
         const sh=part("logistics1Ship","sh",-275,65,{w:145,d:64,h:58,cols:2,rows:2,tiers:1,fill:.8});
         const B=chart(res.waits.map(w=>Math.min(40,w)),{x:-60,sp:42,w:32,d:52,unit:4.2,min:8,id:"wt",lag:15,tone:i=>res.waits[i]>12?"bad":i===peak?"sun":"acc"});
         return {B:[sh,...B],L:[under(sh,"도착한 배 10척"),above(B[peak],`최대 ${num1(res.max)}시간`,{tone:res.max>12?"bad":"sun"})],V:[[120,0,185]]};
       }},
      {n:"대기의 까닭",k:"직접 해보기",h:"조금만 바빠져도 대기가 확 길어져요",
       b:`<p>선석 <b>사용률</b>이 높아질 때, 일정한 도착과 들쭉날쭉한 도착의 평균 대기를 비교해요.</p>`,
       c:S=>{
         const w=md1(S.util/100,S.reg);
         return ctl(range("선석 사용률","util",S.util,30,90,10,S.util+"%","30% 여유","90% 빠듯")+picks("도착 규칙성","reg",["약속대로 일정","들쭉날쭉 도착"],S.reg))+`<p>평균 대기 <b>${num1(w)}시간</b>. ${!S.reg?"일정하게 오면 90%여도 줄이 없어요.":S.util>=80?"80%를 넘기면 대기가 <b>가파르게 치솟아요.</b>":"여유가 있으면 겹쳐도 금방 풀려요."}</p>`;
       },
       r:`날씨나 앞 항구 지연으로 도착이 흐트러지면, 여유가 없을 때 항구 밖 줄이 며칠씩 이어져요.`,
       scene:S=>{
         const us=[30,40,50,60,70,80,90], ws=us.map(u=>md1(u/100,S.reg)), idx=us.indexOf(S.util);
         const B=chart(ws,{sp:72,w:52,d:60,unit:4.5,min:6,id:"qu",lag:25,tone:i=>i===idx?"sun":ws[i]>15?"bad":"acc"});
         return {B,L:[above(B[idx],`${S.util}% → ${num1(ws[idx])}시간`,{tone:ws[idx]>15?"bad":"sun"}),under(B[0],"여유"),under(B[6],"빠듯")],V:[[0,0,190]]};
       }},
      {n:"상자 주소",k:"직접 해보기",h:"수만 개 가운데 내 상자를 찾는 법",legend:EX,
       b:`<p>야적장 상자에는 <b>구역 · 줄 · 층</b> 주소와 번호가 붙어요. 위치를 골라 찾아봐요.</p>`,
       c:S=>ctl(picks("어느 줄?","col",["1줄","2줄","3줄"],S.col)+picks("몇 층?","lvl",["1층","2층","3층"],S.lvl))+`<p><b>B구역 ${S.col+1}줄 ${S.lvl+1}층</b>(<b>LOGU-10${S.col+1}${S.lvl+1}</b>). ${S.lvl<2?`위 상자 ${2-S.lvl}개를 먼저 치워야 해요.`:"맨 위라 바로 꺼내요."}</p>`,
       r:`번호를 빠르게 읽는 바코드와 RFID는 2장에서 이어서 배워요.`,
       scene:S=>{
         const mn=part("monitor","mn",-215,10,{text:`B-${S.col+1}-${S.lvl+1}`,fs:22});
         const pd=part("pad","pd",90,15,{w:300,d:110,h:8});
         const B=[mn,pd];
         for(let c=0;c<3;c++) for(let l=0;l<3;l++){
           const hit=c===S.col&&l===S.lvl;
           B.push(part("logistics1Box",`y${c}_${l}`,-5+c*95,15,{z:8+l*34,w:84,d:42,h:32,m:hit?"sun":"navy",lbl:hit?`${c+1}-${l+1}`:"",fs:13}));
         }
         return {B,L:[under(mn,"야적장 컴퓨터"),above(pd,`B구역 ${S.col+1}줄 ${S.lvl+1}층`,{z:115,tone:"sun"})],W:[{...link(mn,pd),flow:go2(1.5,"sun",1)}]};
       }}
    ]
  };
})();
