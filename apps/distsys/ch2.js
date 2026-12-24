"use strict";
/* ═════════ 2장 복제와 나누기 (distsys) ═════════ */

{ // 장 전용 부품: 0~99 해시 고리(distsys2Ring), 장바구니(distsys2Cart)
  const COL={acc:"#4f56c9",green:"#55a66d",violet:"#8e72c9",sun:"#eeb04a",bad:"#b4412f",teal:"#4a9f9b",off:"#adb4bd",steel:"#b7c3d1"};
  const COL_L={acc:"#8f95ec",green:"#a8dcb6",violet:"#cbb9ee",sun:"#f8d493",bad:"#e08573",teal:"#a5dad6",off:"#d5d9de",steel:"#dfe6ee"};

  ART.distsys2Ring=(w,d,h,o)=>{
    const cx=w/2, cy=d/2, R=w*.41, r=w*.29, th=11, N=50;
    const ang=pos=>-3*Math.PI/4+(pos/100)*2*Math.PI;
    const pt=(rad,pos,z)=>{ const a=ang(pos); return [cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,z]; };
    const alive=(o.nodes||[]).filter(n=>!n.off).slice().sort((a,b)=>a.pos-b.pos);
    const ownerOf=pos=>{ if(!alive.length) return null; return alive.find(n=>n.pos>=pos)||alive[0]; };
    let s="";
    // 안쪽·바깥쪽 3D 벽면
    for(let i=0;i<N;i++){
      const p0=i*100/N, p1=(i+1)*100/N, am=ang((p0+p1)/2), vis=Math.cos(am)+Math.sin(am);
      if(vis<0) s+=pg([pt(r,p0,th),pt(r,p1,th),pt(r,p1,0),pt(r,p0,0)],MAT.steel[2],NOL);
      if(vis>0) s+=pg([pt(R,p0,th),pt(R,p1,th),pt(R,p1,0),pt(R,p0,0)],MAT.steel[1],NOL);
    }
    // 윗면 고리 조각 (소유 색칠)
    for(let i=0;i<N;i++){
      const p0=i*100/N, p1=(i+1)*100/N, mid=(p0+p1)/2;
      let fill="#f3efe6";
      if(o.arcs&&alive.length){ const ow=ownerOf(mid); fill=COL_L[ow?.m||"acc"]||"#dfe6ee"; }
      s+=pg([pt(r,p0,th),pt(R,p0,th),pt(R,p1,th),pt(r,p1,th)],fill,NOL);
    }
    // 강조 구간 (이사하는 키 구간 등)
    if(o.hiArc){
      const {from,to,m:hm="sun"}=o.hiArc, span=(to-from+100)%100||100, steps=Math.max(4,Math.ceil(span/2));
      for(let i=0;i<steps;i++){
        const p0=(from+i*span/steps)%100, p1=(from+(i+1)*span/steps)%100;
        s+=pg([pt(r+2,p0,th+1),pt(R-2,p0,th+1),pt(R-2,p1,th+1),pt(r+2,p1,th+1)],COL[hm]||COL.sun,NOL);
      }
    }
    // 안팎 테두리 선
    const outP=[], inP=[];
    for(let i=0;i<=N;i++){ outP.push(pt(R,i*100/N,th)); inP.push(pt(r,i*100/N,th)); }
    s+=line(outP,"var(--outline)",1.8)+line(inP,"var(--outline)",1.5);
    // 0, 25, 50, 75 눈금
    if(o.ticks!==0){
      for(const t of [0,25,50,75]){
        s+=line([pt(r-6,t,th),pt(r+4,t,th)],"var(--outline)",1.6);
        const q=pt(r-19,t,th+1);
        s+=word(String(t),"S",q[0],q[1],q[2],11,"#524d44",1);
      }
    }
    // 노드와 키를 뒤에서 앞으로 정렬해 그리기
    const items=[];
    for(const n of (o.nodes||[])){
      const q=pt((R+r)/2,n.pos,th);
      items.push({k:"n",x:q[0],y:q[1],d:n});
    }
    for(const k of (o.keys||[])){
      const q=pt(R+15,k.pos,th);
      items.push({k:"k",x:q[0],y:q[1],d:k});
    }
    items.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
    for(const it of items){
      if(it.k==="n"){
        const n=it.d, bw=n.sm?11:18, bh=n.sm?14:26, matN=n.off?MAT.off:(MAT[n.m||"acc"]||MAT.acc);
        s+=cube(it.x-bw/2,it.y-bw/2,th,bw,bw,bh,matN);
        if(n.tag&&!n.sm){
          const [sx,sy]=P(it.x,it.y,th+bh+12);
          s+=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="10.5" style="fill:${n.off?"#e5e7eb":"#fff"};stroke:${n.off?"#8c949f":"var(--outline)"};stroke-width:1.6"/>`;
          s+=word(n.tag,"S",it.x,it.y,th+bh+12,11.5,n.off?"#6b7280":"#1c2940");
        }
      }else{
        const k=it.d, q0=pt(R,k.pos,th+2), [sx,sy]=P(it.x,it.y,th+9), rad=k.hi?11:7.5;
        s+=line([q0,[it.x,it.y,th+9]],"var(--outline)",1.4);
        s+=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${rad}" style="fill:${COL[k.m||"sun"]||COL.sun};stroke:var(--outline);stroke-width:${k.hi?2:1.4}"/>`;
        if(k.tag!==undefined&&k.tag!==""){
          s+=word(String(k.tag),"S",it.x,it.y,th+9,k.hi?10.5:9,k.m==="sun"||!k.m?"#23211d":"#fff",1);
        }
      }
    }
    return s;
  };
  SIZE.distsys2Ring=[290,290,34];

  ART.distsys2Cart=(w,d,h,o)=>{
    const m=MAT[o.m||"steel"]||MAT.steel, bh=h*.48, pad=6;
    let s=cube(pad,pad,0,w-pad*2,d-pad*2,bh,m);
    s+=onT(pad+5,pad+5,w-pad*2-10,d-pad*2-10,bh,"#24304a");
    // 바구니 속 물건 블록(최대 4개)
    const list=(o.items||[]).slice(0,4), bw=(w-pad*2-16)/2, bd=(d-pad*2-16)/2;
    const cols=["sun","acc","green","violet"];
    const slots=[[0,0],[1,0],[0,1],[1,1]];
    list.forEach((it,i)=>{
      const [cx,cy]=slots[i], nm=typeof it==="string"?it:it.t, cm=typeof it==="string"?cols[i%4]:(it.m||cols[i%4]);
      const ix=pad+7+cx*(bw+2), iy=pad+7+cy*(bd+2), ih=22;
      s+=cube(ix,iy,bh,bw,bd,ih,MAT[cm]||MAT.sun);
      s+=word(nm,"T",ix+bw/2,iy+bd/2,bh+ih,11.5,cm==="sun"||cm==="green"||cm==="white"?"#1c2940":"#fff");
    });
    // 손잡이
    s+=line([[pad+4,pad+4,bh],[pad+4,pad+4,h],[w-pad-4,pad+4,h],[w-pad-4,pad+4,bh]],"var(--outline)",2.4);
    if(o.badge) s+=word(o.badge,"F",w/2,d-pad,bh*.5,13,o.m==="bad"||o.m==="acc"||o.m==="violet"?"#fff":"#1c2940");
    return s;
  };
  SIZE.distsys2Cart=[104,88,66];
}

/* ═════════ 레슨 1: 복사본을 두는 까닭 ═════════ */
const REPLICA=(()=>{
  const base=(S,o={})=>{
    const u=part("crowd","u",-280,0,{w:124,d:104,n:6,...o.u});
    const d0=part("db","db0",-50,-125,{m:"acc",icon:"crown",...o.d0});
    const d1=part("db","db1",195,-125,{m:"violet",...o.d1});
    const d2=part("db","db2",195,120,{m:"violet",...o.d2});
    return {u,d0,d1,d2};
  };
  const TIER=[20,100], COST=S=>S.copies*TIER[S.tier], BOTH_DOWN=n=>Math.pow(.01,n)*100;
  const pctSmall=v=>v>=1?v.toFixed(0)+"%":v>=.01?v.toFixed(2)+"%":v>=.0001?v.toFixed(4)+"%":"0.000001%";
  return {
    id:"replica",title:"복사본을 두는 까닭",sub:"데이터를 여러 곳에 베껴 두면, 고장에도 버티고 읽기도 빨라져요.",legend:EX,
    key:"복제 주-부 리더 팔로워 장애 조치 페일오버 읽기 분산",
    init:()=>({step:0,req:0,reps:2,ws:0,fail:0,gap:20,caseF:0,copies:3,tier:0}),
    enter:S=>{ S.ws=0; S.fail=0; },
    acts:{
      stepW:S=>{ S.ws=(S.ws+1)%4; },
      resetW:S=>{ S.ws=0; },
      failNext:S=>{ S.fail=(S.fail+1)%3; }
    },
    goals:[["복사본의 두 가지 이득",0],["주-부 구조로 역할 나누기",1],["쓰기 기록이 퍼지는 순서",2],["주 고장 때 부 올리기",3],["바꾸는 사이 생기는 빈틈",4],["복사본 수와 비용 견주기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["복사본","3곳",0],["이득","고장 대비·읽기 분산",1]];
      if(s===1){
        const per=S.req===0?Math.round(600/S.reps):600;
        return [["요청",S.req?"쓰기(주만)":"읽기(부 나눠서)",0],["한 대 부담",S.req?"주 DB 100%":`초당 ${per}건`,1]];
      }
      if(s===2) return [["단계",["쓰기 전","주에 기록","기록 전송","모두 같아짐"][S.ws],1],["사과 가격",S.ws?"3,000원":"2,000원",0]];
      if(s===3) return [["주 DB",["DB 0","멈춤!","DB 1(새 주)"][S.fail],1],["쓰기 상태",S.fail===1?"막힘":"가능",S.fail===1?1:0]];
      if(s===4) return S.caseF?[["주 DB","2대(충돌 위험)",1],["문제","기록 갈라짐",1]]:[["승격 시간",S.gap+"초",0],["실패한 쓰기",num(S.gap*20)+"건",1]];
      if(s===5) return [["복사본",S.copies+"대",0],["월 비용(예시)",num(COST(S))+"만 원",1],["모두 멈출 확률",pctSmall(BOTH_DOWN(S.copies)),1]];
      return [["구성","주 1 + 부 2",0],["다음 주제","복제 지연",1]];
    },
    steps:[
      {n:"두 가지 이득",k:"개념",h:"공책을 베껴 두면 두 가지가 좋아요",
       b:`<p>중요한 공책이 한 권뿐이면 젖는 순간 끝이에요. 데이터를 여러 서버에 베껴 두는 일을 <b>복제</b>라고 해요.</p><p>복사본을 셋 두면 한 대가 멈춰도 서비스가 이어지고, 몰리는 읽기 요청도 셋이 나눠 맡아 빨라져요.</p>`,
       r:`가까운 지역에 복사본을 두면 멀리 다녀오는 시간도 줄어요. 그래서 큰 서비스는 대부분 복사를 기본으로 깔아요.`,
       scene:S=>{
         const {u,d0,d1,d2}=base(S,{d0:{m:"acc",icon:"check"},d1:{m:"green",icon:"check"},d2:{m:"green",icon:"check"}});
         return {B:[u,d0,d1,d2],L:[under(u,"별빛 장터 손님"),above(d0,"복사본 1",{tone:"sun"}),above(d1,"복사본 2"),under(d2,"복사본 3")],
           W:[{...link(u,d0,{at:-165}),flow:go2(1.5,"sun",2)},{...link(u,d1,{at:-165}),flow:go2(1.8,"green",1)},{...link(u,d2,{at:-165}),flow:go2(1.8,"green",1)}]};
       }},
      {n:"주와 부",k:"직접 해보기",h:"쓰기는 주에게, 읽기는 부에게",legend:SIM,
       b:`<p>아무 데나 막 고치면 내용이 꼬여요. 그래서 쓰기는 <b>주 DB</b>(리더) 한 곳만 받고, <b>부 DB</b>(팔로워)가 베껴 가요.</p>`,
       c:S=>ctl(picks("요청 종류","req",["읽기","쓰기"],S.req)+pickN("부 DB 수","reps",[1,2,3],S.reps,"대"))+
         `<p>${S.req===0?`초당 600건 읽기를 부 ${S.reps}대가 나눠 한 대당 <b>${Math.round(600/S.reps)}건</b>만 맡아요.`:`쓰기는 부가 ${S.reps}대여도 <b>주 DB 한 곳</b>이 모두 받아 부에 퍼뜨려요.`}</p>`,
       r:`읽기가 쓰기보다 훨씬 많은 게시판·쇼핑몰에서 효과가 커요.`,
       scene:S=>{
         const u=part("crowd","u",-290,0,{w:120,d:100,n:6}), d0=part("db","db0",-70,0,{m:"acc",icon:"crown",st:S.req?"busy":"ok"});
         const ys=S.reps===1?[0]:S.reps===2?[-115,115]:[-155,0,155];
         const rs=ys.map((y,i)=>part("db","db"+(i+1),195,y,{m:"violet",st:S.req===0&&S.reps===1?"busy":"ok",delay:i*40}));
         const L=[under(u,S.req?"쓰기 요청":"초당 600 읽기"),above(d0,"주 DB",{tone:S.req?"sun":""}),...rs.map((r,i)=>({id:"rl"+i,x:r.x+r.w+66,y:r.y+r.d/2-26,z:34,dy:0,text:S.req?`부 ${i+1}`:`${Math.round(600/S.reps)}건`,tone:S.req?"mute":"ok"}))];
         const W=S.req
           ? [{...link(u,d0),flow:go2(1.1,"sun",2)},...rs.map(r=>({...link(d0,r,{at:60}),flow:go2(1.7,"acc",1)}))]
           : [...rs.map(r=>({...link(u,r,{at:-175}),flow:go2(1.3,"green",2)})),...rs.map(r=>link(d0,r,{at:60,tone:"mute"}))];
         return {B:[u,d0,...rs],L,W,V:[[290,-170,0],[290,170,0]]};
       }},
      {n:"쓰기 흐름",k:"직접 해보기",h:"쓰기 한 번이 퍼지는 순서",
       b:`<p>별빛 장터에서 사과 가격을 2,000원에서 <b>3,000원</b>으로 바꿔요. 눌러서 한 걸음씩 따라가 보세요.</p>`,
       c:S=>ctl(act("stepW",S.ws===3?"처음부터 보기":`다음 걸음 (${S.ws+1}/3)`)+act("resetW","초기화",1))+
         `<p>${["아직 세 DB 모두 2,000원이에요.","1) 주 DB가 <b>변경 기록</b>(로그)에 ‘사과=3,000’을 적어요.","2) 주 DB가 손님께 답하고, 변경 기록을 부 1·부 2로 보내요.","3) 부 1·부 2가 같은 순서로 적용해 모두 3,000원이 됐어요."][S.ws]}</p>`,
       r:`데이터 통째로 보내지 않고, 바뀐 줄만 적은 변경 기록(복제 로그)을 순서대로 흘려보내요.`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:S.ws>=2?"web":"wait"});
         const d0=part("db","db0",-55,-115,{m:"acc",text:S.ws>=1?"3,000":"2,000",fs:16});
         const d1=part("db","db1",195,-115,{m:S.ws>=3?"green":"violet",text:S.ws>=3?"3,000":"2,000",fs:16});
         const d2=part("db","db2",195,120,{m:S.ws>=3?"green":"violet",text:S.ws>=3?"3,000":"2,000",fs:16});
         const pk=S.ws===2?[part("pack","log1",70,-115,{m:"sun",text:"로그",fs:12}),part("pack","log2",70,45,{m:"sun",text:"로그",fs:12})]:[];
         return {B:[u,d0,d1,d2,...pk],
           L:[under(u,"관리자"),above(d0,S.ws>=1?"주 DB · 기록됨":"주 DB",{tone:S.ws===1?"sun":""}),above(d1,S.ws>=3?"부 1 · 완료":"부 1",{tone:S.ws>=3?"ok":"mute"}),under(d2,S.ws>=3?"부 2 · 완료":"부 2",{tone:S.ws>=3?"ok":"mute"})],
           W:[{...link(u,d0,{at:-170}),flow:S.ws===1?go2(1,"sun",2):S.ws===2?{n:1,dur:1.1,tone:"green",rev:1}:null},
              {...link(d0,d1),flow:S.ws===2?go2(1.2,"sun",2):null},
              {...link(d0,d2,{at:65}),flow:S.ws===2?go2(1.2,"sun",2):null}]};
       }},
      {n:"주 죽이기",k:"직접 해보기",h:"주가 죽으면 부 하나를 올려요",
       b:`<p>쓰기를 맡던 주 DB가 갑자기 멈췄어요. 주 DB를 죽인 뒤, 부 하나를 새 주로 올려 보세요.</p>`,
       c:S=>ctl(picks("상황","fail",["모두 정상","주 DB 죽이기","부 1을 새 주로"],S.fail))+
         `<p>${["주 DB 0이 쓰기를 받아 부 1·부 2로 복제하고 있어요.","주 DB 0이 멈췄어요! 읽기는 되지만 <b>새 쓰기가 막혔어요.</b>","부 1이 새 주 DB로 올랐어요(<b>장애 조치</b>). 쓰기가 다시 이어지고 부 2가 새 주를 따라가요."][S.fail]}</p>`,
       r:`그림 속 DB 0을 직접 눌러도 끄고 켤 수 있어요. 실제로는 감시 도구가 자동으로 새 주를 뽑기도 해요.`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:S.fail===1?"err":"web"});
         const d0=part("db","db0",-55,-120,{m:"acc",icon:S.fail===0?"crown":undefined,st:S.fail?"bad":"ok",hit:["fail",S.fail?0:1]});
         const d1=part("db","db1",195,-120,{m:S.fail===2?"acc":"violet",icon:S.fail===2?"crown":undefined,st:"ok"});
         const d2=part("db","db2",195,125,{m:"violet",st:"ok"});
         const W=S.fail===0
           ? [{...link(u,d0,{at:-170}),flow:go2(1.2,"sun",2)},{...link(d0,d1),flow:go2(1.5,"acc",1)},{...link(d0,d2,{at:65}),flow:go2(1.5,"acc",1)}]
           : S.fail===1
           ? [{...link(u,d0,{at:-170}),tone:"cut"},{...link(d0,d1),tone:"cut"},{...link(d0,d2,{at:65}),tone:"cut"}]
           : [{...link(u,d1,{at:-170,turn:"y"}),flow:go2(1.2,"sun",2)},{...link(d1,d2),flow:go2(1.5,"acc",1)}];
         return {B:[u,d0,d1,d2],
           L:[under(u,S.fail===1?"쓰기 실패!":"쓰기 요청",{tone:S.fail===1?"bad":"mute"}),
              above(d0,S.fail?"DB 0 · 멈춤":"DB 0 · 주",{tone:S.fail?"bad":"sun"}),
              above(d1,S.fail===2?"DB 1 · 새 주!":"DB 1 · 부",{tone:S.fail===2?"ok":"mute"}),
              under(d2,"DB 2 · 부")],W};
       }},
      {n:"바꾸는 빈틈",k:"직접 해보기",h:"새 주를 올리는 사이 생기는 빈틈",legend:SIM,
       b:`<p>주가 죽어도 바로 알 수는 없어요. 알아채고 바꾸는 사이 쓰기가 막히거나, 옛 주가 살아나 꼬일 수 있어요.</p>`,
       c:S=>ctl(picks("생길 수 있는 일","caseF",["알아채는 빈틈","옛 주가 살아남"],S.caseF)+(S.caseF===0?GAP+range("새 주 올리기까지","gap",S.gap,5,60,5,S.gap+"초","5초","60초"):""))+
         `<p>${S.caseF===0?`초당 20건씩 쓰기가 오면 ${S.gap}초 동안 <b>${num(S.gap*20)}건</b>이 실패해요. 너무 성급히 바꾸면 잠깐 느린 주까지 잘못 내릴 수 있어요.`:"끊긴 줄 알았던 옛 주가 살아나면 <b>주가 둘</b>이 돼요. 양쪽에 다른 글이 들어가 기록이 갈라져요(3장에서 막는 법을 배워요)."}</p>`,
       scene:S=>{
         const ck=part("clock","ck",-260,0,{t:S.caseF?.75:S.gap/60,st:S.caseF?"bad":"ok"});
         const d0=part("db","db0",-40,-115,{m:S.caseF?"bad":"off",icon:S.caseF?"crown":undefined,st:S.caseF?"busy":"off",text:S.caseF?"옛 주":""});
         const d1=part("db","db1",195,95,{m:S.caseF?"bad":"acc",icon:"crown",text:S.caseF?"새 주":""});
         const b=S.caseF===0?[part("bar","failb",-40,120,{h:Math.max(10,S.gap*2.4),m:"bad",grow:1})]:[];
         return {B:[ck,d0,d1,...b],
           L:[under(ck,S.caseF?"두 주가 동시에":"대기 "+S.gap+"초",{tone:S.caseF?"bad":"sun"}),
              above(d0,S.caseF?"옛 주(살아남)":"죽은 주",{tone:S.caseF?"bad":"mute"}),
              above(d1,S.caseF?"새 주(승격)":"새 주 준비",{tone:S.caseF?"bad":"ok"}),
              ...(S.caseF===0?[under(b[0],`실패 ${num(S.gap*20)}건`,{tone:"bad"})]:[])],
           W:[S.caseF?{...link(d0,d1),tone:"cut"}:{...link(ck,d1,{turn:"y"}),flow:go2(1.8,"sun",1)}],V:[[-40,120,160]]};
       }},
      {n:"복사 비용",k:"직접 해보기",h:"복사본이 늘면 비용도 커져요",legend:SIM,
       b:`<p>복사본을 늘리면 안전해지지만, 저장 공간과 요금, 복사 전송량도 함께 늘어요.</p>`,
       c:S=>ctl(range("전체 복사본(주 포함)","copies",S.copies,1,5,1,S.copies+"대","1대","5대")+picks("한 대 월 요금(예시)","tier",["20만 원","100만 원"],S.tier))+
         `<p>공간 <b>${num(S.copies*200)}GB</b>, 월 <b>${num(COST(S))}만 원</b>, 복사 전송 초당 <b>${(S.copies-1)*10}MB</b>. ${S.copies===1?"싸지만 한 대가 죽으면 끝이에요.":S.copies===3?"안전함과 비용의 균형이 좋아 흔히 써요.":"안전하지만 요금과 복사 부담이 커요."}</p>`,
       r:`고장 확률 1% 가정의 단순 계산이에요. 실제로는 정전처럼 함께 멈출 수도 있어요.`,
       scene:S=>{
         const xs=seq(S.copies,i=>-230+(S.copies===1?230:i*(460/(S.copies-1))));
         const B=xs.map((x,i)=>part("db","c"+i,x,-45,{w:76,d:76,h:70,m:i?"violet":"acc",icon:i?undefined:"crown",delay:i*45}));
         const bar=part("bar","cost",0,130,{w:76,d:58,h:12+S.copies*24*(S.tier?1.35:.8),m:S.copies>=4?"bad":"sun",grow:1});
         return {B:[...B,bar],
           L:[above(B[0],"주 DB",{tone:"sun"}),...(S.copies>1?[above(B.at(-1),`부 ${S.copies-1}대`,{tone:"mute"})]:[]),
              under(bar,`월 ${num(COST(S))}만 원 · ${num(S.copies*200)}GB`,{tone:S.copies>=4?"bad":""})],
           W:B.slice(1).map(d=>({...link(B[0],d,{turn:"y",at:-45}),flow:go2(1.8,"acc",1)})),V:[[0,130,180]]};
       }},
      {n:"한눈에 정리",k:"개념",h:"복제는 안전과 읽기를 얻고 순서를 챙겨요",
       b:`<table class="calc"><tr><th></th><th>DB 1대</th><th>주-부(3대)</th></tr><tr><td><b>고장 나면</b></td><td>바로 멈춤</td><td>부 하나를 올려 버팀</td></tr><tr><td><b>읽기 몰림</b></td><td>한 대가 감당</td><td>부 서버가 나눠 받음</td></tr><tr><td><b>쓰기</b></td><td>한 대에 적음</td><td>주 한 곳에 적고 복사</td></tr></table><p>DB 한 대 안에서 안전하게 값을 고치는 규칙은 <b>SQL 실전</b> 앱에서 자세히 배울 수 있어요.</p>`,
       r:`주에서 부로 베껴 적는 데는 짧은 시간이 걸려요. 다음 레슨에서 이 시간차가 만드는 일을 살펴봐요.`,
       scene:()=>{
         const u=part("crowd","u",-285,0,{w:118,d:100,n:6}), d0=part("db","db0",-50,-115,{m:"acc",icon:"crown"}), d1=part("db","db1",195,-115,{m:"green"}), d2=part("db","db2",195,115,{m:"green"});
         return {B:[u,d0,d1,d2],L:[under(u,"별빛 장터"),above(d0,"주 · 쓰기",{tone:"sun"}),above(d1,"부 1 · 읽기",{tone:"ok"}),under(d2,"부 2 · 읽기",{tone:"ok"})],
           W:[{...link(u,d0,{at:-165}),flow:go2(1.4,"sun",1)},{...link(u,d2,{at:-165}),flow:go2(1.6,"green",1)},{...link(d0,d1),flow:go2(1.8,"acc",1)},{...link(d0,d2,{at:65}),flow:go2(1.8,"acc",1)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 2: 동기와 비동기, 복제 지연 ═════════ */
const REPLAG=(()=>{
  // 지연(net)과 부 서버 수(nrep)에 따른 200번 쓰기의 동기/비동기 평균 시간 계산
  const simLat=memo((net,nrep)=>{
    const r=rng(31+nrep*7); let sum=0;
    for(let i=0;i<200;i++){
      let mx=0;
      for(let k=0;k<nrep;k++) mx=Math.max(mx,net*.5+expo(r,net*.5));
      sum+=10+mx;
    }
    return sum/200;
  });
  // 주가 죽을 때 잃는 쓰기 수 모의실험 (시드 고정, lag ms 동안 wps건/초 도착)
  const simLost=memo((lag,wps)=>{
    const r=rng(77+lag+wps), lam=wps*lag/1000;
    return poisson(r,lam);
  });
  return {
    id:"replag",title:"동기와 비동기, 복제 지연",sub:"복사본이 따라오는 짧은 틈에 방금 쓴 글이 사라진 것처럼 보일 수 있어요.",legend:SIM,
    key:"동기 비동기 반동기 복제 지연 replication lag 내가 쓴 글 읽기 데이터 유실",
    init:()=>({step:0,d1:40,stall:0,lag:180,net:80,nrep:2,lag2:400,at:100,fix:0,lag3:300,wps:40,dead:0,mode:1,b2:0}),
    enter:S=>{ S.dead=0; },
    acts:{boom:S=>{ S.dead=S.dead?0:1; }},
    goals:[["동기 복제의 안전함과 대가",0],["비동기 복제와 복제 지연",1],["지연에 따른 쓰기 속도 비교",2],["방금 쓴 글이 안 보이는 현상",3],["내가 쓴 글은 내가 바로 보기",4],["주가 죽을 때 잃는 쓰기 수",5],["반동기로 속도와 안전 절충",6]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const w=10+(S.stall?500:S.d1); return [["쓰기 완료 시간",ms(w),1],["주 고장 시 유실","0건",0]]; }
      if(s===1) return [["쓰기 응답","10ms",0],["복제 지연",ms(S.lag),1]];
      if(s===2) return [["동기 평균",ms(simLat(S.net,S.nrep)),1],["비동기","10ms",0]];
      if(s===3){ const ok=S.at>=S.lag2; return [["읽은 시각",ms(S.at),0],["내 댓글",ok?"보여요":"안 보여요!",1]]; }
      if(s===4) return [["읽은 곳",["부 1(#40)","주 DB(#42)","부 2(#42)"][S.fix],0],["내 글",S.fix?"바로 보임":"안 보임",1]];
      if(s===5){ const lost=simLost(S.lag3,S.wps); return [["전달 중 쓰기",lost+"건",0],["사라진 쓰기",S.dead?lost+"건":"0건(생존)",1]]; }
      const wt=S.mode===0?10+(S.b2?400:30):S.mode===1?40:10;
      return [["쓰기 시간",ms(wt),1],["주 죽을 때 유실",S.mode===2?"있음":"0건",S.mode===2?1:0]];
    },
    steps:[
      {n:"동기 복제",k:"직접 해보기",h:"모두 받아 적어야 쓰기가 끝나요",
       b:`<p>모든 부 DB가 다 베낄 때까지 기다리는 방식이 <b>동기 복제</b>예요.</p>`,
       c:S=>{ const w=10+(S.stall?500:S.d1); return ctl(range("부 왕복 지연","d1",S.d1,10,200,10,ms(S.d1),"10ms","200ms")+picks("부 2 상태","stall",["정상","느림(500ms)"],S.stall))+
         `<p>주 10ms + 대기 ${ms(S.stall?500:S.d1)} = <b>${ms(w)}</b>. ${S.stall?"부 2 하나만 느려져도 전체 쓰기가 기다려요.":"주가 죽어도 잃는 쓰기가 없어요."}</p>`; },
       r:`어느 한 부 서버만 멈춰도 쓰기가 막히는 게 가장 큰 약점이에요.`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:S.stall?"wait":"web"});
         const d0=part("db","db0",-55,0,{m:"acc",icon:"crown",st:S.stall?"busy":"ok"});
         const d1=part("db","db1",195,-120,{m:"green",text:"동기"});
         const d2=part("db","db2",195,120,{m:S.stall?"bad":"green",st:S.stall?"busy":"ok",text:S.stall?"느림":"동기"});
         return {B:[u,d0,d1,d2],
           L:[under(u,`완료 ${ms(10+(S.stall?500:S.d1))}`,{tone:S.stall?"bad":"sun"}),above(d0,"주 DB"),above(d1,`부 1 · ${ms(S.d1)}`,{tone:"ok"}),under(d2,S.stall?"부 2 · 500ms 대기!":`부 2 · ${ms(S.d1)}`,{tone:S.stall?"bad":"ok"})],
           W:[{...link(u,d0),flow:go2(S.stall?3.5:1.4,"sun",2)},{...link(d0,d1,{at:65}),flow:go2(1.2,"green",1)},{...link(d0,d2,{at:65}),flow:go2(S.stall?4:1.2,S.stall?"bad":"green",1)}]};
       }},
      {n:"비동기 복제",k:"직접 해보기",h:"주만 적고 바로 끝내요",
       b:`<p>주 DB에 적자마자 “끝났어요!” 하고 답하고, 부에는 뒤에서 보내는 방식이 <b>비동기 복제</b>예요.</p>`,
       c:S=>ctl(range("복제 지연","lag",S.lag,10,500,10,ms(S.lag),"10ms","500ms"))+
         `<p>쓰기 응답은 늘 <b>10ms</b>로 빨라요. 대신 부 DB는 주보다 <b>${ms(S.lag)}</b> 뒤처져 있어요. 이 시간차를 <b>복제 지연</b>이라고 해요.</p>`,
       r:`지연이 보통은 수 밀리초지만, 요청이 몰리거나 네트워크가 흔들리면 몇 초까지도 벌어져요.`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:"web"}), d0=part("db","db0",-55,0,{m:"acc",icon:"crown",text:"v5"});
         const ck=part("clock","ck",75,-120,{t:S.lag/520,st:S.lag>300?"bad":"ok"});
         const d1=part("db","db1",205,70,{m:"violet",text:S.lag>250?"v3":"v4"});
         return {B:[u,d0,ck,d1],
           L:[under(u,"10ms 만에 답장",{tone:"ok"}),above(d0,"주 DB · 최신"),above(ck,`지연 ${ms(S.lag)}`,{tone:S.lag>300?"bad":"sun"}),under(d1,"부 DB · 뒤처짐")],
           W:[{...link(u,d0),flow:go2(.9,"green",2)},{...link(d0,d1,{turn:"x"}),flow:go2(1+S.lag/120,"sun",1)}]};
       }},
      {n:"속도 견주기",k:"직접 해보기",h:"지연이 커지면 쓰기 시간은?",
       b:`<p>네트워크 지연이 들쭉날쭉할 때, 200번 쓴 평균 시간을 재 봤어요. 동기 복제는 <b>가장 느린 부</b>를 기다려야 해요.</p>`,
       c:S=>{ const sy=simLat(S.net,S.nrep); return ctl(range("평균 네트워크 지연","net",S.net,10,250,10,ms(S.net),"10ms","250ms")+pickN("부 DB 수","nrep",[1,2,3],S.nrep,"대"))+
         `<p>동기는 평균 <b>${ms(sy)}</b>, 비동기는 <b>10ms</b>예요. ${S.nrep>1?`부가 ${S.nrep}대라 가장 늦은 한 대를 기다리며 평균이 더 올라갔어요.`:"부 수를 늘리면 동기 대기 시간이 어떻게 변하는지 눌러 보세요."}</p>`; },
       scene:S=>{
         const sy=simLat(S.net,S.nrep), mx=360;
         const b1=part("bar","sy",-110,0,{w:84,d:76,h:Math.max(10,sy/mx*185),m:sy>150?"bad":"sun",grow:1});
         const b2=part("bar","as",110,0,{w:84,d:76,h:Math.max(10,10/mx*185),m:"green",grow:1});
         return {B:[b1,b2],L:[above(b1,`동기 ${ms(sy)}`,{tone:sy>150?"bad":"sun"}),under(b1,`부 ${S.nrep}대 모두 대기`),above(b2,"비동기 10ms",{tone:"ok"}),under(b2,"주만 적고 끝")],V:[[0,0,210]]};
       }},
      {n:"사라진 글",k:"직접 해보기",h:"방금 올린 댓글이 안 보여요!",
       b:`<p>후기를 쓰고 바로 새로고침했어요. 주에 쓰고 부에서 읽으면 어떻게 될까요?</p>`,
       c:S=>{ const ok=S.at>=S.lag2; return ctl(range("복제 지연","lag2",S.lag2,50,800,50,ms(S.lag2),"50ms","800ms")+range("새로고침 시각","at",S.at,0,800,50,ms(S.at),"바로","800ms 뒤"))+
         `<p>${ok?`${ms(S.lag2)} 만에 복제가 끝나서 ${ms(S.at)} 뒤에는 부 DB에도 <b>내 후기가 보여요.</b>`:`복제(${ms(S.lag2)})가 끝나기 전에 읽어서 부 DB에 아직 없어요. <b>“내 글이 날아갔나?”</b> 하게 돼요.`}</p>`; },
       r:`오류가 아니라 비동기 복제의 시간차 때문이에요. 잠시 뒤 다시 새로고침하면 나타나요.`,
       scene:S=>{
         const ok=S.at>=S.lag2;
         const u=part("laptop","u",-285,0,{w:100,d:76,h:76,ui:ok?"web":"err"});
         const d0=part("db","db0",-40,-120,{m:"acc",text:"글 있음",fs:14});
         const d1=part("db","db1",195,90,{m:ok?"green":"violet",text:ok?"글 있음":"아직 없음",fs:13,st:ok?"ok":"busy"});
         return {B:[u,d0,d1],
           L:[under(u,ok?"내 후기 보임!":"후기가 안 보여요!",{tone:ok?"ok":"bad"}),above(d0,"주 DB · 쓰기 완료"),above(d1,ok?"부 DB · 도착 완료":"부 DB · 복제 중",{tone:ok?"ok":"sun"})],
           W:[{...link(u,d0,{at:-165}),flow:go2(1.5,"sun",1)},{...link(d0,d1,{at:75}),flow:go2(ok?1.3:3,"acc",1)},{...link(u,d1,{at:-165}),flow:go2(1.1,ok?"green":"bad",2)}]};
       }},
      {n:"내 글 보기",k:"직접 해보기",h:"내가 쓴 글은 내가 바로 보게 해요",legend:EX,
       b:`<p>방금 쓴 글이 바로 보이게 하는 <b>자기 쓰기 읽기</b> 방법 둘을 비교해 봐요.</p>`,
       c:S=>ctl(picks("읽는 방법","fix",["아무 부","주에서 읽기","번호(#42) 맞춤"],S.fix))+
         `<p>${["뒤처진 부 1(#40)에서 읽어 방금 쓴 #42 글이 안 보여요.","본인이 고친 화면은 <b>주 DB</b>에서 읽어 바로 보여요.","받은 번호 <b>#42</b>까지 따라온 부 2에서만 읽어요."][S.fix]}</p>`,
       r:`남의 글은 잠시 늦어도 괜찮지만, 내가 쓴 글은 바로 보여야 믿음이 가요.`,
       scene:S=>{
         const u=part("laptop","u",-305,0,{w:92,d:72,h:72,ui:S.fix?"web":"err"}), h=part("hub","lb",-130,0,{w:84,d:76,h:30});
         const d0=part("db","db0",165,-155,{w:82,d:82,h:74,m:"acc",text:"#42",fs:17});
         const d1=part("db","db1",165,0,{w:82,d:82,h:74,m:"violet",text:"#40",fs:17,st:S.fix===0?"busy":"ok"});
         const d2=part("db","db2",165,155,{w:82,d:82,h:74,m:"green",text:"#42",fs:17});
         const target=[d1,d0,d2][S.fix];
         return {B:[u,h,d0,d1,d2],
           L:[under(u,"나 (#42 씀)"),above(h,"길 안내",{tone:"mute"}),
              {id:"l0",x:255,y:-155,z:34,dy:0,text:"주 · #42",tone:S.fix===1?"ok":"mute"},
              {id:"l1",x:255,y:0,z:34,dy:0,text:"부 1 · #40",tone:S.fix===0?"bad":"mute"},
              {id:"l2",x:255,y:155,z:34,dy:0,text:"부 2 · #42",tone:S.fix===2?"ok":"mute"}],
           W:[{...link(u,h),flow:go2(1.2,"sun",1)},
              ...[d0,d1,d2].map(d=>({...link(h,d,{at:20}),flow:d===target?go2(1.1,S.fix?"green":"bad",2):null}))],V:[[290,-175,0],[290,175,0]]};
       }},
      {n:"주가 죽으면",k:"직접 해보기",h:"비동기일 때 주가 죽으면 잃는 쓰기",
       b:`<p>주 DB가 “완료!”라고 답했지만 부 DB로 가는 길에 있던 쓰기는 아직 도착 전이에요.</p>`,
       c:S=>{ const lost=simLost(S.lag3,S.wps); return ctl(range("복제 지연","lag3",S.lag3,50,1000,50,ms(S.lag3),"50ms","1초")+pickN("초당 쓰기","wps",[20,40,80],S.wps,"건")+GAP+act("boom",S.dead?"주 DB 되살리기":"주 DB 죽이기!"))+
         `<p>${S.dead?`전달 중이던 <b>${lost}건</b>이 부 DB에 못 닿아 <b>영영 사라졌어요.</b> 결제 기록이라면 큰 사고예요.`:`지금 길 위에 약 <b>${lost}건</b>이 떠 있어요. 주를 죽여 보세요.`}</p>`; },
       scene:S=>{
         const lost=simLost(S.lag3,S.wps), showN=Math.min(8,Math.max(1,Math.round(lost/4)));
         const d0=part("db","db0",-245,0,{m:"acc",icon:S.dead?undefined:"crown",st:S.dead?"bad":"ok",hit:["dead",S.dead?0:1]});
         const d1=part("db","db1",245,0,{m:"violet",st:"ok"});
         const pks=seq(showN,i=>part("pack","pk"+i,-125+i*(250/Math.max(1,showN-1)-(showN===1?0:0)),0,{w:30,d:28,h:24,m:S.dead?"bad":"sun",delay:i*25}));
         if(showN===1) pks[0].x=-15;
         return {B:[d0,...pks,d1],
           L:[above(d0,S.dead?"주 DB · 고장!":"주 DB · 완료 답장",{tone:S.dead?"bad":"sun"}),
              under(d0,"눌러서 끄기/켜기",{tone:"mute"}),
              {id:"mid",x:0,y:0,z:24,dy:-48,text:S.dead?`${lost}건 증발!`:`전달 중 ${lost}건`,tone:S.dead?"bad":"sun"},
              above(d1,"부 DB · 새 주 후보",{tone:"mute"})],
           W:[S.dead?{...link(d0,d1),tone:"cut"}:{...link(d0,d1),flow:go2(1.4,"sun",2)}]};
       }},
      {n:"반동기 절충",k:"직접 해보기",h:"부 하나만 동기, 나머지는 비동기",legend:EX,
       b:`<p>부 <b>한 대만</b> 동기로 챙기는 절충이 <b>반동기 복제</b>예요.</p>`,
       c:S=>{ const wt=S.mode===0?10+(S.b2?400:30):S.mode===1?40:10; return ctl(picks("복제 방식","mode",["동기","반동기(1대)","비동기"],S.mode)+picks("부 2 상태","b2",["정상(30ms)","느림(400ms)"],S.b2))+
         `<p>쓰기 <b>${ms(wt)}</b>. ${S.mode===0?(S.b2?"부 2가 느려져 410ms로 늘었어요.":"안전하지만 한 대만 느려도 걸려요."):S.mode===1?"부 1 덕분에 <b>유실은 0건</b>, 부 2가 느려도 40ms예요.":"10ms로 빠르지만 주가 죽으면 유실 위험이 있어요."}</p>`; },
       r:`부 1이 고장 나면 부 2를 동기로 바꿔 안전을 이어 가요.`,
       scene:S=>{
         const d0=part("db","db0",-210,0,{m:"acc",icon:"crown"});
         const d1=part("db","db1",180,-125,{m:S.mode<2?"green":"violet",text:S.mode<2?"동기":"비동기",fs:14});
         const d2=part("db","db2",180,125,{m:S.b2?"bad":S.mode===0?"green":"violet",st:S.b2?"busy":"ok",text:S.mode===0?"동기":"비동기",fs:14});
         return {B:[d0,d1,d2],
           L:[above(d0,"주 DB"),under(d0,`쓰기 ${ms(S.mode===0?10+(S.b2?400:30):S.mode===1?40:10)}`,{tone:S.mode===0&&S.b2?"bad":"sun"}),
              above(d1,"부 1 · 30ms",{tone:S.mode<2?"ok":"mute"}),
              under(d2,S.b2?"부 2 · 400ms 느림":"부 2 · 30ms",{tone:S.b2?"bad":"mute"})],
           W:[{...link(d0,d1,{at:-20}),tone:S.mode<2?"acc":"road",flow:go2(1.2,S.mode<2?"green":"sun",2)},
              {...link(d0,d2,{at:-20}),tone:S.mode===0?"acc":"road",flow:go2(S.b2?3.5:1.4,S.b2?"bad":"sun",1)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 3: 주 없이 여럿이 받기 ═════════ */
const LEADERLESS=(()=>{
  const NM=["A","B","C"], P_ITEMS=["우유","사과","치즈"], L_ITEMS=["빵","달걀","주스"];
  const SCEN=[
    ["은행 계좌 잔액",0,"순서가 뒤바뀌거나 잔액이 마이너스로 겹치면 큰일이라 <b>주 있는 방식</b>이 안전해요."],
    ["쇼핑몰 장바구니",1,"잠깐 엇갈려도 물건을 합치면 되고, 서버 한 대가 죽어도 담기가 멈추지 않는 <b>주 없는 방식</b>이 잘 맞아요."],
    ["콘서트 좌석 예매",0,"같은 자리를 두 사람에게 팔면 안 되니, 순서를 한곳에서 정하는 <b>주 있는 방식</b>이 맞아요."],
    ["전 세계 좋아요 수",1,"가까운 노드에서 바로 받고 나중에 숫자를 더하면 돼서 <b>주 없는 방식</b>도 잘 어울려요."]
  ];
  return {
    id:"leaderless",title:"주 없이 여럿이 받기",sub:"주 서버가 없으면 고장에는 강하지만, 서로 다른 값이 부딪힐 수 있어요.",legend:EX,
    key:"리더 없는 복제 멀티마스터 충돌 마지막 쓰기 승리 LWW 읽기 복구 장바구니 합치기 묘비 CRDT",
    init:()=>({step:0,off:0,both:0,skew:0,rep:0,pAdd:0,lAdd:0,rule:1,tomb:0,sc:0,guess:0}),
    enter:S=>{ S.off=0; S.both=0; S.rep=0; },
    acts:{repNext:S=>{ S.rep=(S.rep+1)%3; }},
    goals:[["주 없이 여러 노드에 쓰기",0],["동시 쓰기가 만드는 충돌",1],["마지막 쓰기 승리의 함정",2],["읽을 때 낡은 노드 고치기",3],["충돌 난 값을 합치기",4],["지운 물건이 살아나는 함정",5],["주 있는 방식과 견주기",6]],
    hud:S=>{
      const s=S.step;
      if(s===0) return [["켜진 노드",S.off?"2 / 3대":"3 / 3대",0],["쓰기 가능","바로 가능",1]];
      if(s===1) return [["민수 쓰기","하늘",0],["지우 쓰기","바다",0],["결과",S.both?"노드마다 다름!":"쓰기 전",1]];
      if(s===2){ const j=115+S.skew, win=j>100?"바다(지우)":"하늘(민수)"; return [["지우 기록 시각",j+"ms",0],["살아남은 값",win,1]]; }
      if(s===3) return [["노드 C 버전",S.rep===2?"v2(고침)":"v1(낡음)",1],["사용자 받은 값",S.rep?"v2":"읽기 전",0]];
      if(s===4){ const a=P_ITEMS[S.pAdd], b=L_ITEMS[S.lAdd]; return [["최종 장바구니",S.rule?`${a}, ${b}`:`${a}만 남음`,1]]; }
      if(s===5) return [["최종 장바구니",S.tomb?"빵, 사과":"우유, 빵, 사과",1],["우유",S.tomb?"삭제됨":"되살아남!",1]];
      const ok=S.guess===SCEN[S.sc][1]; return [["상황",SCEN[S.sc][0],0],["내 선택",ok?"알맞아요":"다시 봐요",1]];
    },
    steps:[
      {n:"모두가 받기",k:"직접 해보기",h:"주 없이 아무 노드나 쓰기를 받아요",
       b:`<p>반장이 없어도 각자 공책에 적을 수 있어요. 주 없이 여러 노드에 직접 쓰는 방식을 <b>리더 없는 복제</b>라고 해요.</p>`,
       c:S=>ctl(picks("노드 상태","off",["모두 켜짐","A 끄기","B 끄기"],S.off))+
         `<p>${S.off?`노드 ${NM[S.off-1]}이 꺼져도 새 주를 뽑지 않아요. 남은 <b>2대</b>가 바로 쓰기를 받아요.`:`A, B, C 셋에 동시에 보내요. 하나를 꺼 봐도 쓰기가 이어져요.`}</p>`,
       r:`노드를 직접 눌러 끄고 켤 수 있어요. 몇 대가 받아야 성공인지는 3장 ‘과반’에서 배워요.`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:"web"});
         const ds=NM.map((t,i)=>{ const dead=S.off===i+1; return part("db","n"+i,125,(i-1)*145,{w:84,d:84,h:76,m:"acc",st:dead?"off":"ok",text:dead?"꺼짐":"v2",fs:15,hit:["off",dead?0:i+1]}); });
         return {B:[u,...ds],
           L:[under(u,"클라이언트"),...ds.map((d,i)=>({id:"nl"+i,x:220,y:(i-1)*145,z:34,dy:0,text:S.off===i+1?`노드 ${NM[i]} 꺼짐`:`노드 ${NM[i]} · 받음`,tone:S.off===i+1?"bad":"ok"}))],
           W:ds.map((d,i)=>S.off===i+1?{...link(u,d,{at:-85}),tone:"cut"}:{...link(u,d,{at:-85}),flow:go2(1.2,"green",2)}),V:[[270,-165,0],[270,165,0]]};
       }},
      {n:"충돌 맛보기",k:"직접 해보기",h:"같은 칸에 다른 값을 동시에 쓰면요?",
       b:`<p>주 서버가 순서를 정해 주지 않으니, 두 사람이 같은 때 다른 값을 쓰면 도착 순서가 노드마다 달라질 수 있어요.</p>`,
       c:S=>ctl(picks("상황","both",["쓰기 전","민수·지우 동시 쓰기"],S.both))+
         `<p>${S.both?"노드 A에는 <b>하늘</b>, 노드 C에는 <b>바다</b>가 남았어요. 이렇게 값이 서로 달라지는 일을 <b>쓰기 충돌</b>이라고 해요.":"민수는 ‘하늘’, 지우는 ‘바다’로 별명을 고치려 해요. 동시에 써 보세요."}</p>`,
       scene:S=>{
         const u1=part("laptop","u1",-290,-115,{w:92,d:70,h:70}), u2=part("laptop","u2",-290,115,{w:92,d:70,h:70});
         const vals=S.both?["하늘","하늘","바다"]:["별빛","별빛","별빛"];
         const cols=S.both?["sun","sun","bad"]:["violet","violet","violet"];
         const ds=NM.map((t,i)=>part("db","n"+i,145,(i-1)*145,{w:84,d:84,h:74,m:cols[i],text:vals[i],fs:15}));
         return {B:[u1,u2,...ds],
           L:[above(u1,"민수: 하늘",{tone:"sun"}),under(u2,"지우: 바다",{tone:"bad"}),
              ...ds.map((d,i)=>({id:"cl"+i,x:240,y:(i-1)*145,z:34,dy:0,text:`노드 ${NM[i]} · ${vals[i]}`,tone:S.both?(i===2?"bad":"sun"):"mute"}))],
           W:S.both?[
             {...link(u1,ds[0],{at:-80}),flow:go2(1.2,"sun",1)},{...link(u1,ds[1],{at:-80}),flow:go2(1.4,"sun",1)},
             {...link(u2,ds[2],{at:-80}),flow:go2(1.2,"bad",1)},{...link(u2,ds[1],{at:-80}),flow:go2(2,"bad",1)}
           ]:ds.map(d=>link(u1,d,{at:-80,tone:"mute"})),V:[[290,-165,0],[290,165,0]]};
       }},
      {n:"마지막 승리",k:"직접 해보기",h:"늦은 시각이 이기면 생기는 일",legend:SIM,
       b:`<p>늦은 시각의 값을 남기는 <b>마지막 쓰기 승리</b>(LWW)예요. 민수는 100ms, 지우는 115ms에 썼는데 시계가 어긋나면요?</p>`,
       c:S=>{ const j=115+S.skew, inv=j<100; return ctl(range("지우 시계 오차","skew",S.skew,-30,30,10,(S.skew>=0?"+":"")+S.skew+"ms","30ms 느림","30ms 빠름"))+
         `<p>민수 100ms vs 지우 <b>${j}ms</b>. ${inv?"지우가 나중에 썼는데 시계가 느려서 <b>지우 쓰기가 사라졌어요.</b>":j===100?"시각이 같아 따로 가릴 규칙이 필요해요.":"지우가 이기고 민수 쓰기는 조용히 버려져요."}</p>`; },
       r:`간단하지만 데이터를 조용히 잃을 수 있어요. 장바구니나 메모에는 위험해요.`,
       scene:S=>{
         const j=115+S.skew, jWin=j>100;
         const c1=part("doc","m1",-240,-105,{w:64,d:22,h:72,m:jWin?"off":"sun"});
         const c2=part("doc","m2",-240,105,{w:64,d:22,h:72,m:jWin?"sun":"off"});
         const ck=part("clock","ck",-40,0,{t:Math.max(.05,(S.skew+35)/70),st:j<100?"bad":"ok"});
         const d=part("db","db",190,0,{w:100,d:100,h:90,m:jWin?"acc":"bad",text:jWin?"바다":"하늘",fs:18});
         return {B:[c1,c2,ck,d],
           L:[above(c1,"민수 · 100ms",{tone:jWin?"mute":"sun"}),under(c2,`지우 · ${j}ms`,{tone:jWin?"sun":"bad"}),
              above(ck,j<100?"시계 역전!":"시각 비교",{tone:j<100?"bad":"mute"}),under(d,jWin?"바다 남음(하늘 버림)":"하늘 남음(바다 버림)",{tone:j<100?"bad":"sun"})],
           W:[{...link(c1,ck,{at:-135}),tone:jWin?"cut":"acc"},{...link(c2,ck,{at:-135}),tone:jWin?"acc":"cut"},{...link(ck,d),flow:go2(1.3,"sun",1)}]};
       }},
      {n:"읽으며 고치기",k:"직접 해보기",h:"읽을 때 낡은 노드를 고쳐 줘요",
       b:`<p>노드 C가 잠깐 꺼졌다 켜져서 옛 값(v1)을 들고 있어요. 클라이언트가 읽을 때 어떻게 맞출까요?</p>`,
       c:S=>ctl(act("repNext",S.rep===2?"처음부터":`다음 걸음 (${S.rep+1}/2)`))+
         `<p>${["A와 B는 v2인데, 방금 켜진 C만 v1이에요.","1) 클라이언트가 셋에게 모두 읽어 <b>가장 새 값 v2</b>를 고릅니다.","2) 동시에 낡은 C에게 v2를 다시 써서 고쳐 줘요. 이걸 <b>읽기 복구</b>라고 해요."][S.rep]}</p>`,
       r:`자주 읽지 않는 데이터는 백그라운드 프로그램이 서로 비교해 몰래 맞춰 줘요(안티 엔트로피).`,
       scene:S=>{
         const u=part("laptop","u",-285,0,{w:98,d:76,h:76,ui:"web"});
         const ds=NM.map((t,i)=>{ const old=i===2&&S.rep<2; return part("db","n"+i,135,(i-1)*145,{w:84,d:84,h:74,m:old?"sun":"green",text:old?"v1":"v2",fs:16}); });
         const W=S.rep===0?ds.map(d=>link(u,d,{at:-75,tone:"mute"}))
           : S.rep===1?ds.map((d,i)=>({...link(u,d,{at:-75}),flow:{n:1,dur:1.2,tone:i===2?"sun":"green",rev:1}}))
           : [link(u,ds[0],{at:-75,tone:"mute"}),link(u,ds[1],{at:-75,tone:"mute"}),{...link(u,ds[2],{at:-75}),tone:"acc",flow:go2(1.0,"green",2)}];
         return {B:[u,...ds],
           L:[under(u,S.rep?"v2 선택":"읽기 전",{tone:S.rep?"ok":"mute"}),
              {id:"r0",x:230,y:-145,z:34,dy:0,text:"A · v2",tone:"ok"},
              {id:"r1",x:230,y:0,z:34,dy:0,text:"B · v2",tone:"ok"},
              {id:"r2",x:230,y:145,z:34,dy:0,text:S.rep===2?"C · v2 복구!":"C · v1 낡음",tone:S.rep===2?"ok":"sun"}],W,V:[[280,-165,0],[280,165,0]]};
       }},
      {n:"충돌 합치기",k:"직접 해보기",h:"버리지 말고 두 값을 합쳐요",
       b:`<p>폰과 노트북으로 장바구니에 동시에 담았어요. 어떤 규칙으로 풀까요?</p>`,
       c:S=>{ const a=P_ITEMS[S.pAdd], b=L_ITEMS[S.lAdd]; return ctl(picks("폰에 담기","pAdd",P_ITEMS,S.pAdd)+picks("노트북에 담기","lAdd",L_ITEMS,S.lAdd)+picks("충돌 규칙","rule",["하나만(LWW)","합집합 합치기"],S.rule))+
         `<p>${S.rule?`두 목록을 합쳐 <b>${a}와 ${b}</b>가 모두 남아요. 자동으로 합쳐지는 구조를 <b>CRDT</b>라고 해요.`:`하나만 남기면 <b>${b}</b>가 감쪽같이 사라져 손님이 당황해요.`}</p>`; },
       scene:S=>{
         const a=P_ITEMS[S.pAdd], b=L_ITEMS[S.lAdd];
         const c1=part("distsys2Cart","c1",-215,-110,{m:"acc",badge:"폰",items:[{t:a,m:"sun"}]});
         const c2=part("distsys2Cart","c2",-215,115,{m:"violet",badge:"노트북",items:[{t:b,m:"green"}]});
         const res=part("distsys2Cart","res",175,0,{m:S.rule?"green":"bad",badge:S.rule?"합침":"LWW",items:S.rule?[{t:a,m:"sun"},{t:b,m:"green"}]:[{t:a,m:"sun"}]});
         return {B:[c1,c2,res],
           L:[above(c1,`폰: ${a}`,{tone:"sun"}),under(c2,`노트북: ${b}`),above(res,S.rule?`결과: ${a}+${b}`:`${b} 사라짐!`,{tone:S.rule?"ok":"bad"})],
           W:[{...link(c1,res,{at:-20}),flow:go2(1.4,"sun",1)},{...link(c2,res,{at:-20}),tone:S.rule?"road":"cut",flow:S.rule?go2(1.4,"green",1):null}]};
       }},
      {n:"지우기 함정",k:"직접 해보기",h:"합치기만 하면 지운 물건이 살아나요",
       b:`<p>원래 <b>[우유, 빵]</b>이 있었어요. 폰에서는 우유를 뺐고, 노트북에서는 사과를 넣었어요. 그냥 합치면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("지우는 방식","tomb",["그냥 합집합","삭제 표식(묘비) 남기기"],S.tomb))+
         `<p>${S.tomb?"폰에 ‘우유 삭제됨’ 표식을 남겨 둬요. 합칠 때 우유를 빼서 <b>[빵, 사과]</b>가 돼요.":"[빵]과 [우유, 빵, 사과]를 그냥 합치면 <b>뺀 우유가 다시 살아나요!</b>"}</p>`,
       r:`지웠다는 메모를 묘비(톰스톤)라고 해요. 모든 노드가 알게 된 뒤 천천히 치워요.`,
       scene:S=>{
         const c1=part("distsys2Cart","c1",-225,-110,{m:"acc",badge:"폰",items:[{t:"빵",m:"sun"},...(S.tomb?[{t:"×우유",m:"bad"}]:[])]});
         const c2=part("distsys2Cart","c2",-225,115,{m:"violet",badge:"노트북",items:[{t:"우유",m:"acc"},{t:"빵",m:"sun"},{t:"사과",m:"green"}]});
         const res=part("distsys2Cart","res",180,0,{m:S.tomb?"green":"bad",badge:"결과",items:S.tomb?[{t:"빵",m:"sun"},{t:"사과",m:"green"}]:[{t:"우유",m:"bad"},{t:"빵",m:"sun"},{t:"사과",m:"green"}]});
         return {B:[c1,c2,res],
           L:[above(c1,S.tomb?"폰: 빵 + 우유 삭제표식":"폰: 우유 뺌 → [빵]",{tone:S.tomb?"sun":"mute"}),under(c2,"노트북: 사과 추가"),
              above(res,S.tomb?"[빵, 사과] 정확해요!":"우유가 되살아났어요!",{tone:S.tomb?"ok":"bad"})],
           W:[{...link(c1,res,{at:-20}),flow:go2(1.4,"sun",1)},{...link(c2,res,{at:-20}),flow:go2(1.4,"green",1)}]};
       }},
      {n:"방식 고르기",k:"직접 해보기",h:"주 있는 방식과 주 없는 방식 비교",
       b:`<p>정답은 하나가 아니에요. 어떤 일에 어느 방식이 더 잘 맞을지 직접 골라 보세요.</p>`,
       c:S=>{ const [,want,why]=SCEN[S.sc], ok=S.guess===want; return ctl(picks("상황","sc",SCEN.map(x=>x[0]),S.sc)+GAP+picks("어느 방식이 맞을까요?","guess",["주-부 방식","주 없는 방식"],S.guess))+
         `<p><b>${ok?"맞아요!":"다시 생각해 봐요."}</b> ${why}</p>`; },
       scene:S=>{
         const want=SCEN[S.sc][1];
         const pL=part("pad","pL",-195,0,{w:190,d:230,h:8,m:want===0?"sun":"pad"}), pR=part("pad","pR",195,0,{w:190,d:230,h:8,m:want===1?"sun":"pad"});
         const a0=part("db","a0",-195,-60,{z:8,w:66,d:66,h:62,m:"acc",icon:"crown"}), a1=part("db","a1",-240,55,{z:8,w:56,d:56,h:52,m:"violet"}), a2=part("db","a2",-150,55,{z:8,w:56,d:56,h:52,m:"violet"});
         const b0=part("db","b0",195,-60,{z:8,w:60,d:60,h:56,m:"green"}), b1=part("db","b1",150,55,{z:8,w:60,d:60,h:56,m:"green"}), b2=part("db","b2",240,55,{z:8,w:60,d:60,h:56,m:"green"});
         return {B:[pL,pR,a0,a1,a2,b0,b1,b2],
           L:[under(pL,"주-부 방식",{tone:want===0?"sun":"mute"}),under(pR,"주 없는 방식",{tone:want===1?"sun":"mute"})],
           W:[link(a0,a1,{z:10}),link(a0,a2,{z:10}),link(b0,b1,{z:10}),link(b1,b2,{z:10}),link(b0,b2,{z:10})]};
       }}
    ]
  };
})();

/* ═════════ 레슨 4: 데이터를 나눠 담기 ═════════ */
const SHARD=(()=>{
  const NAMES=["김민수","김서연","김준호","김지민","박지우","황유진"];
  const RANGE_OF=i=>i<4?0:i<5?1:2;
  const HASH_OF=i=>hash(NAMES[i])%100;
  const HSHARD=i=>HASH_OF(i)%3;
  // 흩뿌려 모으기 지연 모의실험 (시드 고정, 조각 수 ns개 중 가장 느린 응답)
  const sgLat=memo(ns=>{
    const r=rng(51+ns); let s1=0, sm=0;
    for(let i=0;i<200;i++){
      let mx=0;
      for(let k=0;k<ns;k++){ const t=15+expo(r,9); if(k===0) s1+=t; if(t>mx) mx=t; }
      sm+=mx;
    }
    return {one:s1/200,all:sm/200};
  });
  const KEYS12=[4,11,19,27,34,42,53,61,70,79,88,95];
  const movedN=oldN=>KEYS12.filter(k=>(k%oldN)!==(k%(oldN+1))).length;
  const SKEYS=[
    ["주문 날짜","오늘 주문이 모두 최신 조각 1곳에 몰려요. 쓰기 병목이 생겨요.","bad"],
    ["회원 번호","‘내 주문 목록’이 한 조각에서 끝나요! 단, 큰손 회원 한 곳에 몰릴 수 있어요.","ok"],
    ["주문 번호","쓰기가 아주 고르게 퍼져요. 대신 ‘내 주문 목록’은 모든 조각을 뒤져야 해요.","sun"]
  ];
  return {
    id:"shard",title:"데이터를 나눠 담기",sub:"데이터가 너무 커서 한 대에 안 들어가면, 기준을 정해 여러 대로 쪼개요.",legend:SIM,
    key:"샤딩 파티셔닝 범위 분할 해시 분할 핫스팟 분산 질의 샤드 키 리밸런싱",
    init:()=>({step:0,gb:1200,mode:0,who:0,skew:40,qtype:1,ns:4,skey:1,oldN:3,added:0}),
    enter:S=>{ S.added=0; },
    acts:{addS:S=>{ S.added=S.added?0:1; }},
    goals:[["복제와 샤딩의 차이",0],["범위 분할과 해시 분할",1],["한쪽으로 몰리는 핫스팟",2],["여러 조각에 걸친 질문 비용",3],["기준 키(샤드 키) 고르기",4],["조각을 늘릴 때 데이터 이사",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const n=Math.ceil(S.gb/500); return [["전체 데이터",num(S.gb)+"GB",0],["필요한 조각",n+"개",1],["조각당",Math.round(S.gb/n)+"GB",0]]; }
      if(s===1){ const h=HASH_OF(S.who), sh=S.mode?h%3:RANGE_OF(S.who); return [["해시(0~99)",String(h),0],["들어갈 조각",`조각 ${sh}`,1]]; }
      if(s===2){ const hot=Math.round(400*(S.skew/100)+400*(1-S.skew/100)/4); return [["인기 조각 부담",`초당 ${hot}건`,1],["한 대 한계","초당 150건",0]]; }
      if(s===3){ const a=sgLat(S.ns); return [["물어볼 조각",S.qtype?S.ns+"개 전부":"1개만",0],["평균 응답",ms(S.qtype?a.all:a.one),1]]; }
      if(s===4) return [["샤드 키",SKEYS[S.skey][0],1],["특징",["쓰기 쏠림","회원 조회 빠름","쓰기 고름"][S.skey],0]];
      if(s===5){ const m=movedN(S.oldN); return [["조각 수",S.added?`${S.oldN}→${S.oldN+1}개`:S.oldN+"개",0],["이사하는 키",S.added?`${m} / 12개(${Math.round(m/12*100)}%)`:"0개",1]]; }
      return [["구성","조각마다 복제",1]];
    },
    steps:[
      {n:"한 대의 한계",k:"직접 해보기",h:"복제만으로는 담을 수 없을 때",
       b:`<p>책이 백만 권이면 서재를 똑같이 베껴도 한 서재에 못 넣어요. 데이터를 쪼개 여러 대에 나눠 담는 일을 <b>샤딩</b>(파티셔닝)이라고 해요.</p>`,
       c:S=>{ const n=Math.ceil(S.gb/500); return ctl(range("전체 데이터(1대 한계 500GB)","gb",S.gb,200,2000,200,num(S.gb)+"GB","200GB","2,000GB"))+
         `<p>${n===1?"아직 한 대에 넉넉히 들어가요. 무리해서 나눌 필요가 없어요.":`한 대 한계(500GB)를 넘어 <b>${n}조각</b>으로 나눴어요. 각 조각이 <b>${Math.round(S.gb/n)}GB</b>씩 맡아요.`}</p>`; },
       r:`복제는 ‘같은 데이터 여러 벌’, 샤딩은 ‘다른 데이터를 쪼개 담기’예요.`,
       scene:S=>{
         const n=Math.ceil(S.gb/500), per=S.gb/n, r=part("hub","rt",-265,0,{w:88,d:80,h:32});
         const ys=seq(n,i=>(i-(n-1)/2)*135);
         const ds=ys.map((y,i)=>part("db","s"+i,90,y,{w:84,d:84,h:46+per/500*52,m:["acc","green","violet","sun"][i],text:`조각 ${i+1}`,fs:13,delay:i*40}));
         return {B:[r,...ds],
           L:[under(r,"길 안내"),...ds.map((d,i)=>({id:"sl"+i,x:190,y:ys[i],z:34,dy:0,text:`${Math.round(per)}GB`,tone:per>450?"sun":"ok"}))],
           W:ds.map(d=>({...link(r,d,{at:-100}),flow:go2(1.4,"sun",1)})),V:[[240,-210,0],[240,210,0]]};
       }},
      {n:"나누는 기준",k:"직접 해보기",h:"범위로 나눌까, 해시로 나눌까?",
       b:`<p>가나다순 <b>범위 분할</b>과 해시(0~99) 나머지 <b>해시 분할</b>을 비교해 봐요.</p>`,
       c:S=>{
         const h=HASH_OF(S.who), sh=S.mode?HSHARD(S.who):RANGE_OF(S.who);
         const cnt=[0,0,0]; NAMES.forEach((_,i)=>cnt[S.mode?HSHARD(i):RANGE_OF(i)]++);
         return ctl(picks("나누는 방법","mode",["범위(가~하)","해시(0~99 % 3)"],S.mode)+picks("손님 고르기","who",NAMES,S.who))+
           `<p>${NAMES[S.who]}${S.mode?`(해시 ${h}→${sh})`:""}은 <b>조각 ${sh}</b>. 6명 분포는 ${cnt.join("·")}명. ${S.mode?"해시는 고르게 흩어요.":"범위는 김씨에 몰려요."}</p>`;
       },
       r:`범위는 ‘김씨 모두 찾기’가 빠르고, 해시는 쏠림이 적어요.`,
       scene:S=>{
         const sh=S.mode?HSHARD(S.who):RANGE_OF(S.who), cnt=[0,0,0];
         NAMES.forEach((_,i)=>cnt[S.mode?HSHARD(i):RANGE_OF(i)]++);
         const u=part("person","u",-285,0,{m:"sun",h:56}), rt=part("hub","rt",-130,0,{w:84,d:76,h:30,icon:"hash"});
         const tags=S.mode?["나머지 0","나머지 1","나머지 2"]:["가~마","바~아","자~하"];
         const ds=[0,1,2].map(i=>part("db","d"+i,145,(i-1)*145,{w:84,d:84,h:52+cnt[i]*13,m:i===sh?"sun":cnt[i]>=4?"bad":"acc",text:tags[i],fs:13}));
         return {B:[u,rt,...ds],
           L:[above(u,`${NAMES[S.who]}${S.mode?` (${HASH_OF(S.who)})`:""}`,{tone:"sun"}),under(rt,S.mode?"해시 % 3":"가나다 범위"),
              ...ds.map((d,i)=>({id:"dl"+i,x:240,y:(i-1)*145,z:34,dy:0,text:`조각 ${i} · ${cnt[i]}명`,tone:i===sh?"sun":cnt[i]>=4?"bad":"mute"}))],
           W:[{...link(u,rt),flow:go2(1,"sun",1)},...ds.map((d,i)=>({...link(rt,d,{at:10}),flow:i===sh?go2(1,"sun",2):null}))],V:[[290,-165,0],[290,165,0]]};
       }},
      {n:"인기 키 몰림",k:"직접 해보기",h:"한 조각에만 요청이 몰리는 핫스팟",
       b:`<p>해시로 고르게 나눴는데, 별빛 장터에 인기 굿즈가 떴어요. 그 상품이 담긴 조각 하나에 요청이 몰리면 <b>핫스팟</b>이 생겨요.</p>`,
       c:S=>{
         const hot=Math.round(400*(S.skew/100)+400*(1-S.skew/100)/4), oth=Math.round(400*(1-S.skew/100)/4);
         return ctl(range("인기 상품 쏠림(전체 초당 400건)","skew",S.skew,0,80,10,S.skew+"%","고름","80% 몰림"))+
           `<p>인기 조각에 초당 <b>${hot}건</b>, 나머지 세 조각은 ${oth}건씩. ${hot>150?"한계(150건)를 넘어 <b>한 조각만 빨갛게 과부하</b>됐어요.":"아직 모든 조각이 한계(150건) 안에서 편히 돌아요."}</p>`;
       },
       r:`인기 키 뒤에 0~9 숫자를 붙여 여러 조각에 흩뿌리거나, 앞에 캐시를 둬서 핫스팟을 식혀요.`,
       scene:S=>{
         const hot=400*(S.skew/100)+400*(1-S.skew/100)/4, oth=400*(1-S.skew/100)/4, vals=[hot,oth,oth,oth];
         const B=vals.map((v,i)=>part("bar","hb"+i,-210+i*140,-20,{w:72,d:64,h:Math.max(10,v/360*185),m:v>150?"bad":i===0?"sun":"acc",grow:1}));
         const ds=vals.map((v,i)=>part("db","hd"+i,-210+i*140,110,{w:72,d:72,h:58,m:v>150?"bad":"violet",st:v>150?"bad":"ok"}));
         return {B:[...B,...ds],
           L:[...B.map((b,i)=>above(b,`${Math.round(vals[i])}건`,{tone:vals[i]>150?"bad":"mute"})),under(ds[0],"인기 키 조각",{tone:hot>150?"bad":"sun"})],V:[[0,-20,210]]};
       }},
      {n:"걸친 질문",k:"직접 해보기",h:"여러 조각에 걸친 질문은 비싸요",
       b:`<p>모든 조각에 물어야 하는 질문은 <b>흩뿌려 모으기</b>가 필요해 비싸요.</p>`,
       c:S=>{ const a=sgLat(S.ns); return ctl(picks("질문 종류","qtype",["회원 1명 찾기","가격순 전체"],S.qtype)+range("조각 수","ns",S.ns,2,8,1,S.ns+"개","2개","8개"))+
         `<p>${S.qtype?`조각 <b>${S.ns}개 전부</b>에 묻고 <b>가장 느린 조각</b>을 기다려요. 평균 <b>${ms(a.all)}</b>.`:`조각 <b>1개</b>만 열어요. 조각이 ${S.ns}개여도 평균 <b>${ms(a.one)}</b> 그대로예요.`}</p>`; },
       r:`조각이 많을수록 하나가 느릴 확률이 커져 전체 검색이 느려져요.`,
       scene:S=>{
         const rt=part("hub","rt",-255,0,{w:88,d:80,h:32});
         const B=seq(S.ns,i=>part("db","q"+i,40+Math.floor(i/4)*145,((i%4)-(Math.min(S.ns,4)-1)/2)*115,{w:64,d:64,h:60,m:S.qtype?(i===S.ns-1?"bad":"sun"):(i===0?"green":"steel"),st:!S.qtype&&i>0?"off":"ok",delay:i*25}));
         return {B:[rt,...B],
           L:[under(rt,S.qtype?`${S.ns}곳 모두 묻기`:"1곳만 바로",{tone:S.qtype?"bad":"ok"}),
              {id:"ql",x:S.ns>4?112:40,y:-((Math.min(S.ns,4)-1)/2)*115,z:60,dy:-48,text:S.qtype?`가장 느린 조각 대기 · ${ms(sgLat(S.ns).all)}`:`한 조각 응답 · ${ms(sgLat(S.ns).one)}`,tone:S.qtype?"bad":"ok"}],
           W:B.map((b,i)=>({...link(rt,b,{at:-100}),tone:S.qtype||i===0?"road":"mute",flow:S.qtype?go2(i===S.ns-1?2.6:1.2,i===S.ns-1?"bad":"sun",1):(i===0?go2(1,"green",2):null)})),V:[[230,-200,0],[230,200,0]]};
       }},
      {n:"기준 키 고르기",k:"직접 해보기",h:"무엇을 기준으로 나눌지가 중요해요",legend:EX,
       b:`<p>주문 데이터를 어느 칸으로 나눌지 정하는 열을 <b>샤드 키</b>라고 해요. 기준마다 장단점이 뚜렷해요.</p>`,
       c:S=>ctl(picks("주문 표의 샤드 키","skey",SKEYS.map(k=>k[0]),S.skey))+
         `<p>${SKEYS[S.skey][1]}</p>`,
       r:`샤드 키는 데이터가 쌓인 뒤 바꾸려면 전체를 옮겨야 해요. 가장 잦은 질문이 한 조각에서 끝나도록 골라요.`,
       scene:S=>{
         const tags=[["10월","11월","오늘(몰림)"],["회원 A","회원 B","회원 C"],["주문 #1","#2","#3"]][S.skey];
         const rt=part("hub","rt",-245,0,{w:88,d:80,h:32});
         const ds=[0,1,2].map(i=>part("db","k"+i,130,(i-1)*145,{w:84,d:84,h:S.skey===0&&i===2?102:72,m:S.skey===0&&i===2?"bad":S.skey===1&&i===0?"green":"acc",st:S.skey===0&&i===2?"bad":"ok",text:tags[i],fs:13}));
         return {B:[rt,...ds],
           L:[under(rt,"기준: "+SKEYS[S.skey][0],{tone:"sun"}),
              {id:"kl0",x:235,y:-145,z:34,dy:0,text:S.skey===1?"내 주문 바로 찾기!":tags[0],tone:S.skey===1?"ok":"mute"},
              {id:"kl1",x:235,y:0,z:34,dy:0,text:S.skey===2?"쓰기 고름":tags[1],tone:"mute"},
              {id:"kl2",x:235,y:145,z:34,dy:0,text:S.skey===0?"오늘 주문 쏠림!":tags[2],tone:S.skey===0?"bad":"mute"}],
           W:ds.map((d,i)=>({...link(rt,d,{at:-60}),flow:S.skey===0?(i===2?go2(.9,"bad",3):null):S.skey===1?(i===0?go2(1,"green",2):go2(1.8,"sun",1)):go2(1.3,"sun",1)})),V:[[290,-165,0],[290,165,0]]};
       }},
      {n:"조각 늘리기",k:"직접 해보기",h:"조각을 늘리면 데이터를 옮겨야 해요",
       b:`<p>키 12개를 <b>해시 % 조각 수</b>로 담았어요. 조각을 하나 더하면 몇 개가 이사할까요?</p>`,
       c:S=>{ const m=movedN(S.oldN); return ctl(range("원래 조각 수","oldN",S.oldN,2,5,1,S.oldN+"개","2개","5개")+act("addS",S.added?"원래대로":`조각 1개 더하기 (${S.oldN}→${S.oldN+1}개)`))+
         `<p>${S.added?`조각 하나 늘렸는데 키 12개 중 <b>${m}개(${Math.round(m/12*100)}%)</b>가 이사해요!`:`지금은 ${S.oldN}조각에 들어 있어요. 조각을 하나 더해 보세요.`}</p>`; },
       r:`서비스가 멈추지 않게 새 조각에 먼저 복사한 뒤 길을 바꿔요(리밸런싱).`,
       scene:S=>{
         const curN=S.added?S.oldN+1:S.oldN;
         const ds=seq(curN,i=>part("db","rd"+i,-240+i*(480/Math.max(1,curN-1)),-95,{w:68,d:68,h:64,m:S.added&&i===curN-1?"green":"acc",text:`조각 ${i}`,fs:12,delay:i*30}));
         const pks=KEYS12.map((k,i)=>{
           const mv=S.added&&(k%S.oldN)!==(k%(S.oldN+1));
           return part("pack","rk"+i,-245+(i%6)*98,55+Math.floor(i/6)*82,{w:46,d:36,h:28,m:mv?"bad":"sun",text:String(k),fs:13});
         });
         return {B:[...ds,...pks],
           L:[above(ds[0],`나머지 % ${curN}`,{tone:"sun"}),
              ...(S.added?[above(ds.at(-1),"새 조각!",{tone:"ok"})]:[]),
              {id:"mv",x:0,y:170,z:0,dy:26,text:S.added?`빨간 키 ${movedN(S.oldN)}개 이사 필요!`:"모두 제자리에 있음",tone:S.added?"bad":"mute"}]};
       }},
      {n:"함께 쓰기",k:"개념",h:"복제와 샤딩은 함께 써요",legend:EX,
       b:`<p>큰 서비스는 데이터를 <b>샤딩</b>으로 쪼개고, 각 조각마다 다시 <b>복제</b>를 둬요. 조각 하나가 죽어도 복사본이 바로 이어받아요.</p><p>캐시와 로드 밸런서로 먼저 버티고 샤딩을 늦게 쓰는 흐름은 <b>시스템 디자인</b> 앱에서 이어 볼 수 있어요.</p>`,
       r:`방금 본 것처럼 나머지로 나누면 조각 하나가 늘 때 대부분 이사해요. 다음 레슨에서 이사를 확 줄이는 방법을 배워요.`,
       scene:()=>{
         const p1=part("pad","sh1",-185,0,{w:190,d:210,h:8,m:"pad"}), p2=part("pad","sh2",185,0,{w:190,d:210,h:8,m:"pad"});
         const a0=part("db","sa0",-185,-50,{z:8,w:66,d:66,h:62,m:"acc",icon:"crown"}), a1=part("db","sa1",-185,55,{z:8,w:60,d:60,h:54,m:"violet"});
         const b0=part("db","sb0",185,-50,{z:8,w:66,d:66,h:62,m:"green",icon:"crown"}), b1=part("db","sb1",185,55,{z:8,w:60,d:60,h:54,m:"violet"});
         return {B:[p1,p2,a0,a1,b0,b1],
           L:[above(a0,"조각 1 · 주"),under(p1,"조각 1(복사본 포함)",{tone:"sun"}),above(b0,"조각 2 · 주"),under(p2,"조각 2(복사본 포함)",{tone:"ok"})],
           W:[{...link(a0,a1,{z:10}),flow:go2(1.6,"acc",1)},{...link(b0,b1,{z:10}),flow:go2(1.6,"green",1)}]};
       }}
    ]
  };
})();

/* ═════════ 레슨 5: 일관된 해싱 ═════════ */
const CHASH=(()=>{
  const PRESET=[["사과 8",8],["우유 34",34],["치즈 91",91]];
  const BASE3=[{pos:15,tag:"A",m:"acc"},{pos:50,tag:"B",m:"green"},{pos:82,tag:"C",m:"violet"}];
  const KEYS12=[4,12,22,30,38,46,56,64,72,80,89,96];
  const DPOS=[0,25,35,45];
  const NODES4=[{pos:15,tag:"A",m:"acc"},{pos:38,tag:"D",m:"sun"},{pos:65,tag:"B",m:"green"},{pos:88,tag:"C",m:"violet"}];
  const NODES5=[{pos:10,tag:"A",m:"acc"},{pos:30,tag:"B",m:"green"},{pos:50,tag:"C",m:"violet"},{pos:70,tag:"D",m:"sun"},{pos:90,tag:"E",m:"teal"}];
  const RKEYS=[18,42,78];
  const owner=(nodes,pos)=>{ const a=nodes.filter(n=>!n.off).sort((x,y)=>x.pos-y.pos); return a.find(n=>n.pos>=pos)||a[0]; };
  // 나머지 방식(N -> N+1)에서 0~99 키 중 이사하는 개수
  const modMoved=memo(n=>seq(100,k=>(k%n)!==(k%(n+1))?1:0).reduce((a,b)=>a+b,0));
  // 가상 노드 자리(시드 23: vn=1은 쏠림 66%p, vn=10은 고름 1%p)
  const VPTS=(()=>{
    const r=rng(23), pts=[[12],[24],[35]], used=new Set([12,24,35]);
    for(let v=1;v<10;v++) for(let s=0;s<3;s++){
      let p; do{ p=Math.floor(r()*100); }while(used.has(p));
      used.add(p); pts[s].push(p);
    }
    return pts;
  })();
  const vShare=memo(vn=>{
    const all=[]; VPTS.forEach((arr,s)=>arr.slice(0,vn).forEach(pos=>all.push({pos,s})));
    all.sort((a,b)=>a.pos-b.pos);
    const cnt=[0,0,0];
    for(let k=0;k<100;k++){ const f=all.find(x=>x.pos>=k)||all[0]; cnt[f.s]++; }
    return {cnt,all};
  });
  return {
    id:"consistent-hash",title:"일관된 해싱",sub:"해시 고리 위에 서버와 키를 올려 두면, 서버가 늘고 줄어도 이사가 확 줄어요.",legend:SIM,
    key:"일관된 해싱 consistent hashing 해시 고리 가상 노드 키 재배치 이웃 복제",
    init:()=>({step:0,n0:4,kpos:34,preset:1,dMode:2,rm:0,vn:1,rf:2,rk:0}),
    changed:(S,k)=>{ if(k==="preset") S.kpos=PRESET[S.preset][1]; },
    goals:[["나머지 방식의 대규모 이사",0],["0~99 해시 고리에 키 놓기",1],["서버 추가 때 이웃만 이사",2],["서버 제거 때 다음 서버로",3],["가상 노드로 고르게 나누기",4],["고리 이웃 서버에 복사본 두기",5]],
    hud:S=>{
      const s=S.step;
      if(s===0){ const mv=modMoved(S.n0); return [["서버 변경",`${S.n0}→${S.n0+1}대`,0],["이사하는 키",`${mv} / 100개(${mv}%)`,1]]; }
      if(s===1){ const ow=owner(BASE3,S.kpos); return [["키 해시",String(S.kpos),0],["담당 서버",`서버 ${ow.tag}(${ow.pos})`,1]]; }
      if(s===2){
        const dp=DPOS[S.dMode], nodes=dp?[...BASE3,{pos:dp,tag:"D",m:"sun"}]:BASE3;
        const mv=dp?KEYS12.filter(k=>owner(BASE3,k).tag!==owner(nodes,k).tag).length:0;
        return [["고리 이사 키",`${mv} / 12개`,1],["나머지 방식","9 / 12개(75%)",0]];
      }
      if(s===3){
        const nodes=NODES4.map((n,i)=>({...n,off:S.rm===i+1?1:0}));
        const mv=S.rm?KEYS12.filter(k=>owner(NODES4,k).tag!==owner(nodes,k).tag).length:0;
        return [["끄기",S.rm?`서버 ${NODES4[S.rm-1].tag}`:"없음",0],["이사하는 키",`${mv} / 12개`,1]];
      }
      if(s===4){ const {cnt}=vShare(S.vn); return [["서버당 가상 노드",S.vn+"개",0],["최대−최소 차이",(Math.max(...cnt)-Math.min(...cnt))+"%p",1]]; }
      if(s===5){
        const kp=RKEYS[S.rk], idx=NODES5.findIndex(n=>n.pos>=kp), i0=idx<0?0:idx;
        const picked=seq(S.rf,j=>NODES5[(i0+j)%5].tag).join("·");
        return [["키 위치",String(kp),0],["저장 서버",picked,1]];
      }
      return [["핵심","이사 비율 약 1/N",1]];
    },
    steps:[
      {n:"나머지 문제",k:"직접 해보기",h:"나머지로 나누면 대부분 이사해요",
       b:`<p>키 100개(0~99)를 <b>해시 % 서버 수</b>로 나눴어요. 서버를 딱 한 대만 늘려도 몇 개나 자리를 바꿀까요?</p>`,
       c:S=>{ const mv=modMoved(S.n0); return ctl(range("원래 서버 수 N","n0",S.n0,2,10,1,S.n0+"대","2대","10대"))+
         `<p>${S.n0}대에서 ${S.n0+1}대로 바꾸면 100개 중 <b>${mv}개(${mv}%)</b>가 이사해요. 제자리에 남는 건 ${100-mv}개뿐이에요.</p>`; },
       r:`캐시 서버가 한 대 늘 때 키 80%가 엉뚱한 서버를 찾아가면, 데이터베이스로 요청이 한꺼번에 쏟아져요.`,
       scene:S=>{
         const mv=modMoved(S.n0), stay=100-mv;
         const b1=part("bar","st",-105,0,{w:86,d:76,h:Math.max(10,stay*1.85),m:"green",grow:1});
         const b2=part("bar","mv",105,0,{w:86,d:76,h:Math.max(10,mv*1.85),m:"bad",grow:1});
         return {B:[b1,b2],L:[above(b1,`제자리 ${stay}개`,{tone:"ok"}),under(b1,"안 옮겨도 됨"),above(b2,`이사 ${mv}개!`,{tone:"bad"}),under(b2,`${S.n0}→${S.n0+1}대 변경`)],V:[[0,0,210]]};
       }},
      {n:"해시 고리",k:"직접 해보기",h:"0~99를 둥글게 이어 고리로",
       b:`<p>0~99를 둥글게 이은 <b>해시 고리</b>예요. 키에서 <b>시계 방향으로 처음 만나는 서버</b>가 맡아요.</p>`,
       c:S=>{ const ow=owner(BASE3,S.kpos); return ctl(range("키의 해시 값","kpos",S.kpos,0,99,1,String(S.kpos),"0","99")+picks("예시 키","preset",PRESET.map(x=>x[0]),S.preset))+
         `<p>키 <b>${S.kpos}</b> → 시계 방향 첫 서버는 <b>${ow.tag}(${ow.pos})</b>예요. ${S.kpos>82?"99를 지나 0으로 돌아 A가 맡아요!":"서버도 같은 0~99 고리에 앉아요."}</p>`; },
       r:`이게 일관된 해싱이에요. 실제로는 0~99 대신 훨씬 넓은 고리를 써요.`,
       scene:S=>{
         const ow=owner(BASE3,S.kpos);
         const ring=part("distsys2Ring","ring",-95,0,{arcs:1,nodes:BASE3,keys:[{pos:S.kpos,tag:S.kpos,m:"sun",hi:1}]});
         const sv=part("server","who",205,0,{m:ow.m,icon:"check",h:96});
         return {B:[ring,sv],L:[under(ring,"0~99 해시 고리 (시계 방향)"),above(sv,`키 ${S.kpos} → 서버 ${ow.tag}`,{tone:"sun"}),under(sv,`담당: 서버 ${ow.tag}(${ow.pos})`)],
           W:[{...link(ring,sv),flow:go2(1.2,"sun",1)}]};
       }},
      {n:"서버 추가",k:"직접 해보기",h:"서버 하나를 더해도 이웃만 이사해요",
       b:`<p>고리에 키 12개가 놓여 있어요. A(15)와 B(50) 사이에 새 서버 <b>D</b>를 넣어 보고, 몇 개가 이사하는지 세어 보세요.</p>`,
       c:S=>{
         const dp=DPOS[S.dMode], nodes=dp?[...BASE3,{pos:dp,tag:"D",m:"sun"}]:BASE3;
         const moved=dp?KEYS12.filter(k=>owner(BASE3,k).tag!==owner(nodes,k).tag):[];
         return ctl(picks("서버 D 놓기","dMode",["없음(3대)","자리 25에 D","자리 35에 D","자리 45에 D"],S.dMode))+
           `<p>${dp?`B가 맡던 것 중 16~${dp} 사이 <b>${moved.length}개(${moved.join(", ")})</b>만 D로 이사해요. A와 C의 키는 하나도 안 움직여요!`:`지금은 A, B, C 3대가 12개 키를 나눠 맡고 있어요. D를 넣어 보세요.`}</p>`;
       },
       scene:S=>{
         const dp=DPOS[S.dMode], nodes=dp?[...BASE3,{pos:dp,tag:"D",m:"sun"}]:BASE3;
         const keys=KEYS12.map(k=>{ const mv=dp&&owner(BASE3,k).tag!==owner(nodes,k).tag; return {pos:k,tag:k,m:mv?"bad":"sun",hi:mv?1:0}; });
         const mvN=keys.filter(k=>k.hi).length;
         const ring=part("distsys2Ring","ring",-105,0,{arcs:1,nodes,keys,hiArc:dp?{from:15,to:dp,m:"sun"}:null});
         const b1=part("bar","bm1",175,-55,{w:62,d:54,h:Math.max(8,mvN*14),m:"green",grow:1});
         const b2=part("bar","bm2",175,95,{w:62,d:54,h:9*14,m:"bad",grow:1});
         return {B:[ring,b1,b2],L:[under(ring,dp?`D(${dp}) 추가 · ${mvN}개 이사`:"3대(A·B·C)"),above(b1,`고리 ${mvN}개`,{tone:"ok"}),above(b2,"나머지 9개",{tone:"bad"})],V:[[215,95,150]]};
       }},
      {n:"서버 빼기",k:"직접 해보기",h:"서버가 죽어도 다음 서버만 떠안아요",
       b:`<p>4대 중 한 대를 꺼 보고, 어느 키가 어디로 이사하는지 세어 보세요.</p>`,
       c:S=>{
         const nodes=NODES4.map((n,i)=>({...n,off:S.rm===i+1?1:0}));
         const moved=S.rm?KEYS12.filter(k=>owner(NODES4,k).tag!==owner(nodes,k).tag):[];
         const nextN=S.rm?NODES4[S.rm%4]:null;
         return ctl(picks("끄고 켤 서버","rm",["모두 켜짐","A 끄기","D 끄기","B 끄기","C 끄기"],S.rm))+
           `<p>${S.rm?`<b>${NODES4[S.rm-1].tag}</b>의 <b>${moved.length}개(${moved.join(", ")})</b>만 이웃 <b>${nextN.tag}</b>로 이사해요. 나머지는 그대로예요.`:`4대가 12개 키를 3개씩 맡고 있어요. 하나를 꺼 보세요.`}</p>`;
       },
       r:`서버가 늘거나 줄 때 약 1/N만 움직여요. 10대 중 1대가 바뀌면 약 10%예요.`,
       scene:S=>{
         const nodes=NODES4.map((n,i)=>({...n,off:S.rm===i+1?1:0}));
         const keys=KEYS12.map(k=>{ const mv=S.rm&&owner(NODES4,k).tag!==owner(nodes,k).tag; return {pos:k,tag:k,m:mv?"bad":"sun",hi:mv?1:0}; });
         const mvN=keys.filter(k=>k.hi).length;
         const ring=part("distsys2Ring","ring",-95,0,{arcs:1,nodes,keys});
         const sv=part("server","st",205,0,{m:S.rm?NODES4[S.rm%4].m:"acc",st:"ok",h:96});
         return {B:[ring,sv],L:[under(ring,S.rm?`${NODES4[S.rm-1].tag} 꺼짐 → ${mvN}개 이사`:"4대 모두 켜짐"),above(sv,S.rm?`이웃 ${NODES4[S.rm%4].tag}가 인수`:`이사 0개`,{tone:S.rm?"sun":"ok"})],
           W:[{...link(ring,sv),flow:S.rm?go2(1.2,"bad",2):null}]};
       }},
      {n:"가상 노드",k:"직접 해보기",h:"가상 노드로 고르게 나눠요",
       b:`<p>서버 셋이 우연히 한쪽(12, 24, 35)에 몰려 앉으면 A 혼자 77%를 떠안아요. 서버마다 여러 자리에 앉히는 <b>가상 노드</b>로 풀어 봐요.</p>`,
       c:S=>{ const {cnt}=vShare(S.vn), sp=Math.max(...cnt)-Math.min(...cnt); return ctl(range("서버당 가상 노드 수","vn",S.vn,1,10,1,S.vn+"개","1개(쏠림)","10개(고름)"))+
         `<p>차지 비율: A <b>${cnt[0]}%</b>, B <b>${cnt[1]}%</b>, C <b>${cnt[2]}%</b> (차이 ${sp}%p). ${S.vn===1?"A에 너무 몰렸어요. 가상 노드를 늘려 보세요.":sp<=10?"세 서버가 거의 33%씩 고르게 나눠 가졌어요!":"점점 고르게 퍼지고 있어요."}</p>`; },
       r:`성능이 두 배 좋은 서버에는 가상 노드를 두 배로 줘서, 능력에 맞게 짐을 나눌 수도 있어요.`,
       scene:S=>{
         const {cnt,all}=vShare(S.vn), ms=["acc","green","violet"], tags=["A","B","C"];
         const nodes=all.map(x=>({pos:x.pos,tag:S.vn===1?tags[x.s]:"",m:ms[x.s],sm:S.vn>1?1:0}));
         const ring=part("distsys2Ring","ring",-150,0,{arcs:1,nodes});
         const bs=cnt.map((v,i)=>part("bar","vb"+i,150+i*70,60-i*70,{w:54,d:54,h:Math.max(8,v*2.2),m:v>55?"bad":ms[i],grow:1}));
         return {B:[ring,...bs],L:[under(ring,`총 ${S.vn*3}개 자리`),...bs.map((b,i)=>(i===1?under:above)(b,`${tags[i]} ${cnt[i]}%`,{tone:cnt[i]>55?"bad":"mute"}))],V:[[220,-10,200]]};
       }},
      {n:"이웃에 복제",k:"직접 해보기",h:"복사본은 고리에서 이웃 서버에 둬요",legend:EX,
       b:`<p>키에서 시계 방향으로 걸으며 만나는 <b>이웃 서버 R대</b>에 복사본을 함께 저장해요.</p>`,
       c:S=>{
         const kp=RKEYS[S.rk], idx=NODES5.findIndex(n=>n.pos>=kp), i0=idx<0?0:idx;
         const picked=seq(S.rf,j=>NODES5[(i0+j)%5].tag);
         return ctl(range("복사본 수 R","rf",S.rf,1,3,1,S.rf+"곳","1곳","3곳")+picks("키 위치","rk",RKEYS.map(k=>"키 "+k),S.rk))+
           `<p>키 <b>${kp}</b> → 이웃 <b>${picked.join(", ")}</b>에 저장해요. ${S.rf===1?"그 서버가 죽으면 못 읽어요.":`${S.rf-1}대가 꺼져도 남은 곳에서 읽어요.`}</p>`;
       },
       r:`가상 노드를 쓸 때는 서로 다른 실제 서버 R대를 건너뛰며 골라요.`,
       scene:S=>{
         const kp=RKEYS[S.rk], idx=NODES5.findIndex(n=>n.pos>=kp), i0=idx<0?0:idx;
         const hitSet=new Set(seq(S.rf,j=>(i0+j)%5));
         const nodes=NODES5.map((n,i)=>({...n,m:hitSet.has(i)?"sun":"steel",off:hitSet.has(i)?0:1}));
         const lastP=NODES5[(i0+S.rf-1)%5].pos;
         const ring=part("distsys2Ring","ring",-95,0,{arcs:0,nodes,keys:[{pos:kp,tag:kp,m:"bad",hi:1}],hiArc:{from:kp,to:lastP,m:"sun"}});
         const dbs=seq(S.rf,j=>part("db","rep"+j,200,(j-(S.rf-1)/2)*115,{w:68,d:68,h:62,m:"green",text:NODES5[(i0+j)%5].tag,fs:16,delay:j*40}));
         return {B:[ring,...dbs],L:[under(ring,`키 ${kp} → 시계 방향 ${S.rf}곳`),above(dbs[0],`복사본 ${S.rf}벌`,{tone:"ok"})],
           W:dbs.map(d=>({...link(ring,d,{at:85}),flow:go2(1.3,"green",1)})),V:[[250,-140,0],[250,140,0]]};
       }},
      {n:"실제 쓰임",k:"개념",h:"일관된 해싱은 어디에 쓰일까요?",legend:EX,
       b:`<table class="calc"><tr><th>쓰는 곳</th><th>고리가 돕는 일</th></tr><tr><td><b>분산 캐시</b></td><td>서버가 늘거나 빠져도 캐시 적중률 유지</td></tr><tr><td><b>분산 DB</b></td><td>데이터를 쪼개고 시계 방향 이웃에 복제</td></tr><tr><td><b>안내원(LB)</b></td><td>같은 손님을 되도록 같은 서버로 연결</td></tr></table><p>복제로 고장을 버티고, 샤딩과 해시 고리로 크게 키웠어요. 다음 3장에서는 나뉜 서버들이 어떻게 하나로 의견을 맞추는지 배워요.</p>`,
       scene:()=>{
         const ring=part("distsys2Ring","ring",-120,0,{arcs:1,nodes:BASE3,keys:[{pos:20,m:"sun"},{pos:62,m:"sun"},{pos:92,m:"sun"}]});
         const c=part("chip","u0",195,-145,{w:76,d:76,h:28,m:"sun"}), d=part("db","u1",195,0,{w:76,d:76,h:68,m:"violet"}), h=part("hub","u2",195,145,{w:84,d:74,h:30,m:"acc"});
         return {B:[ring,c,d,h],
           L:[under(ring,"해시 고리"),above(c,"분산 캐시",{tone:"sun"}),{id:"ul1",x:282,y:0,z:32,dy:0,text:"분산 DB",tone:"mute"},under(h,"요청 나누기")],
           W:[c,d,h].map(x=>({...link(ring,x,{at:75}),flow:go2(1.6,"acc",1)})),V:[[320,-165,0],[320,165,0]]};
       }}
    ]
  };
})();
