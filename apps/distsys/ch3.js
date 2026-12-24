"use strict";
/* 3장 일관성과 합의. 새 부품: distsys3Node(합의 노드), distsys3Log(명령 기록 줄) */
SIZE.distsys3Node=[84,70,96]; SIZE.distsys3Log=[300,56,30];
// 노드: role F 팔로워 · C 후보 · L 지도자. text는 앞 화면에, ic는 윗면 그림, st는 ok|busy|bad|off
ART.distsys3Node=(w,d,h,o)=>{
  const st=o.st||"ok", off=st==="off", r=o.role||"F", m=off?MAT.off:MAT[o.m||({F:"navy",C:"sun",L:"acc"}[r]||"navy")];
  let s=cube(0,0,0,w,d,h,m)+onT(w*.12,d*.12,w*.76,d*.76,h,"rgba(255,255,255,.16)")+onF(w*.1,h*.16,w*.8,h*.46,d,"#101a30",'class="k"');
  if(o.text&&!off) s+=word(o.text,"F",w/2,d,h*.39,o.fs||17,"#fff");
  s+=onF(w*.14,h*.72,w*.1,h*.09,d,off?"#46536c":LED[st]||LED.ok,off?NOL:'class="n led l0"')+onF(w*.3,h*.72,w*.1,h*.09,d,off?"#46536c":"#7cc4ff",off?NOL:'class="n led l1"');
  const ic=o.ic||(r==="L"?"crown":r==="C"?"star":"");
  if(ic&&!off) s+=ico(ic,"T",w/2,d/2,h,Math.min(w,d)*.62,"#fff",2.4);
  if(off) s+=ico("x","F",w/2,d,h*.39,h*.4,"#ff6b57",3.6);
  return s; };
// 명령 기록 줄: ent=[{t 임기, v 명령, c 확정}], cells 칸 수, hi 눈에 띄게 올릴 칸(0부터), from 첫 칸 번호-1
ART.distsys3Log=(w,d,h,o)=>{
  const n=o.cells||6, cw=(w-8)/n, ent=o.ent||[], pal=[null,MAT.sun,MAT.violet,MAT.teal,MAT.green,MAT.card], ch=d-22;
  let s=cube(0,0,0,w,d,6,MAT.steel);
  for(let i=0;i<n;i++){ const e=ent[i], x=4+i*cw;
    if(!e) s+=onT(x+2,5,cw-4,ch,6,"rgba(10,18,34,.16)");
    else { const hh=(e.c?18:8)+(o.hi===i?8:0); s+=cube(x+2,5,6,cw-4,ch,hh,pal[Math.min(e.t,5)]||MAT.card)+word("임"+e.t,"T",x+cw/2,5+ch*.3,6+hh,9,"#23211d")+word(e.v||"","T",x+cw/2,5+ch*.72,6+hh,12,"#23211d"); }
    s+=word(String(i+1+(o.from||0)),"T",x+cw/2,d-6,6,10,"#35445f"); }
  return s; };
// 앱 안에서만 쓰는 도우미 (전역 이름을 늘리지 않으려고 부품에 붙여요)
ART.distsys3Node.kit=(()=>{
  const NM=["A","B","C","D","E","F","G"], pos=(i,n,g=140)=>(i-(n-1)/2)*g, need=n=>Math.floor(n/2)+1;
  const node=(i,n,o={},g=140,y=70)=>part("distsys3Node","n"+i,pos(i,n,g),y,o);
  const fl=(rev,tone="sun",n=1,dur=1.4)=>({n,dur,tone,rev:rev?1:0});
  // 허브 하나(끊기면 둘)와 노드 선. o={g,left,cut,dead,flow:i=>flow,trunk}
  const bus=(n,o={})=>{ const g=o.g||140, left=o.left||0, split=left>0&&left<n, B=[], W=[], gr=split?[[0,left],[left,n]]:[[0,n]];
    const hs=gr.map(([a,b],k)=>{ const hx=(pos(a,n,g)+pos(b-1,n,g))/2; B.push(part("hub","hub"+k,hx,-110,{w:100,d:64,h:26,n:3,m:"acc"})); return {a,b,hx}; });
    hs.forEach(h=>{ for(let i=h.a;i<h.b;i++){ const x=pos(i,n,g), s=Math.abs(h.hx-x)<1?0:Math.sign(h.hx-x), p=s?[[x,26,2],[x,-110,2],[h.hx-s*59,-110,2]]:[[x,26,2],[x,-69,2]]; W.push({p,tone:o.dead?.[i]?"cut":"road",flow:o.flow?.(i)||null}); } });
    if(split) W.push({...link(B[0],B[1]),tone:o.cut?"cut":"road",flow:o.cut?null:o.trunk||null});
    return {B,W}; };
  const togs=(label,dead,n,skip=-1)=>`<div class="lb">${label}</div><div class="picks">${seq(n,i=>i).filter(i=>i!==skip).map(i=>`<button type="button" data-set="tog" data-val="${i}" aria-pressed="${!!dead[i]}">${NM[i]} ${dead[i]?"켜기":"끄기"}</button>`).join("")}</div>`;
  // 줄 모양 배치: 왼쪽에 노드, 오른쪽에 기록. ys는 줄마다의 y
  const rnode=(i,y,o={})=>part("distsys3Node","r"+i,-240,y,o), rlog=(i,y,o={})=>part("distsys3Log","lg"+i,-30,y,{w:300,...o});
  const rows=(ys,o={})=>{ const W=ys.map((y,i)=>({p:[[-291,y,2],[-335,y,2]],tone:o.dead?.[i]?"cut":"road",flow:o.flow?.(i)||null})); if(ys.length>1) W.push({p:[[-335,Math.min(...ys),2],[-335,Math.max(...ys),2]],tone:"road"}); return W; };
  const sample=(r,n,k)=>{ const a=seq(n,i=>i); for(let i=0;i<k;i++){ const j=i+Math.floor(r()*(n-i)); [a[i],a[j]]=[a[j],a[i]]; } return a.slice(0,k).sort((x,y)=>x-y); };
  return {NM,pos,need,node,fl,bus,togs,rnode,rlog,rows,sample};
})();

const CAP=(()=>{
  const {node,bus,fl}=ART.distsys3Node.kit;
  const SV=[["은행 잔액",0,"잔액이 두 가지로 갈리면 돈이 생기거나 사라져요. 잠깐 못 쓰더라도 <b>막는 편</b>이 안전해요."],["좋아요 수",1,"몇 개 다르게 보여도 큰일은 아니에요. 계속 받고 나중에 <b>합치는 편</b>이 좋아요."],["좌석 예매",0,"같은 자리를 두 번 팔면 곤란해요. 끊긴 동안은 <b>막는 편</b>이 나아요."],["장바구니",1,"담기가 막히면 손님이 떠나요. 일단 받고 나중에 <b>합치는 편</b>이 좋아요."]];
  const CL=[["셋 중 둘만 고른다","오해예요. 네트워크는 언젠가 끊겨서 분할 내성은 고르는 게 아니라 <b>닥치는 일</b>이에요. 끊긴 동안 일관성과 가용성 중에서 골라요."],["평소에도 포기한다","오해예요. 끊기지 않으면 둘 다 가질 수 있어요. 다만 일관성을 챙기면 <b>응답이 조금 느려져요</b>."],["가용성은 가동 시간","오해예요. 여기서 가용성은 <b>살아 있는 노드마다 요청에 답한다</b>는 뜻이에요. 서버가 켜져 있는 시간과는 달라요."],["끊기면 모두 멈춘다","오해예요. 일관성을 고른 시스템도 <b>과반이 있는 쪽</b>은 계속 일해요. 멈추는 쪽은 작은 쪽뿐이에요."]];
  const RATE=3, CONF=1, MONTH=43200, FRAC=.4, RTT=[2,20,80,150];
  const total=S=>S.nn*S.len, avail=S=>1-FRAC*total(S)/MONTH, af=v=>(v*100).toFixed(3)+"%";
  const seatMsg=S=>S.sl&&S.sr?"<b>같은 자리가 두 번 팔렸어요.</b> 끊겨서 서로 몰랐어요.":S.sl||S.sr?(S.cut?"반대쪽은 아직 1석이라고 믿어요.":"바로 알려서 양쪽 모두 0석이에요."):"한쪽에서 사 보세요.";
  return {id:"cap",title:"끊겼을 때 고를 것",sub:"네트워크가 끊기면, 같은 답과 항상 답하기 중 하나를 골라야 해요.",legend:EX,key:"CAP 정리 일관성 가용성 분할 내성 CP AP PACELC",
    init:()=>({step:0,cut:0,l:1,r:1,sl:0,sr:0,how:0,mins:5,nn:4,len:10,way:0,rtt:1,svc:0,ch:-1,cl:0}),
    enter:S=>{ S.cut=S.step===1?0:1; S.l=S.r=1; S.sl=S.sr=0; S.ch=-1; },
    changed:(S,k)=>{ if(k==="svc") S.ch=-1; },
    acts:{sellL:S=>{ if(S.l<1) return; S.l=0; S.sl=1; if(!S.cut) S.r=0; }, sellR:S=>{ if(S.r<1) return; S.r=0; S.sr=1; if(!S.cut) S.l=0; }, reset:S=>{ S.l=S.r=1; S.sl=S.sr=0; }},
    goals:[["세 낱말 알기",0],["끊긴 두 섬에 쓰기",1],["막기와 받기 고르기",2],["끊김의 값 어림하기",3],["평소의 선택",4],["서비스마다 고르기",5],["흔한 오해 바로잡기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["세 낱말","C · A · P",0]];
      if(s===1) return [["왼쪽 노드",S.l+"석",0],["오른쪽 노드",S.r+"석",0],["팔린 표",(S.sl+S.sr)+"장",S.sl+S.sr>1?1:0]];
      if(s===2) return [["거절당한 쓰기",S.how?"0건":num(RATE*S.mins)+"건",S.how?0:1],["합칠 충돌",S.how?"최대 "+num(CONF*S.mins)+"건":"0건",S.how?1:0]];
      if(s===3) return [["끊긴 시간",num(total(S))+"분",0],["서비스 가용도",af(avail(S)),1]];
      if(s===4) return [["응답 시간",ms(5+(S.way?0:RTT[S.rtt])),1]];
      if(s===5) return [["서비스",SV[S.svc][0],0],["내 선택",S.ch<0?"–":S.ch?"받기":"막기",1]];
      return [["오해",(S.cl+1)+" / 4",1]]; },
    steps:[
      {n:"세 낱말",k:"개념",h:"일관성, 가용성, 분할 내성",
       b:`<p>복사본이 여러 곳에 있다고 해봐요. <b>일관성</b>은 누가 물어도 같은 답이 나오는 것, <b>가용성</b>은 살아 있는 노드가 늘 답하는 것이에요.</p><p><b>분할 내성</b>은 네트워크가 끊겨도 계속 도는 것이에요.</p>`,
       r:`세 낱말의 앞 글자를 따서 CAP 정리라고 불러요. 2000년쯤 에릭 브루어가 제안했어요.`,
       scene:()=>{ const c1=part("distsys3Node","c1",-230,-70,{text:"5원"}), c2=part("distsys3Node","c2",-230,70,{text:"5원"}), a=part("server","sv",10,0,{h:90,m:"acc",icon:"check"}), h1=part("hub","h1",230,-80,{w:100,d:64,h:26,n:3}), h2=part("hub","h2",230,80,{w:100,d:64,h:26,n:3});
         return {B:[c1,c2,a,h1,h2],L:[above(c1,"일관성"),under(c2,"어디서나 같은 답"),above(a,"가용성"),under(a,"살아 있으면 답해요"),above(h1,"분할 내성"),under(h2,"끊겨도 계속 일해요")],W:[link(c1,c2),{...link(h1,h2),tone:"cut"}]}; }},
      {n:"두 섬",k:"직접 해보기",h:"끊기면 마지막 한 자리가 두 번 팔려요",
       b:`<p>남은 표가 한 장이에요. 네트워크를 <b>이은 채로</b>, 그다음 <b>끊은 채로</b> 사 보세요.</p>`,
       c:S=>ctl(picks("네트워크","cut",["이어짐","끊김"],S.cut)+GAP+act("sellL","왼쪽 사기")+act("sellR","오른쪽 사기")+act("reset","처음부터",1))+`<p>${seatMsg(S)}</p>`,
       scene:S=>{ const dbl=S.sl&&S.sr, n0=node(0,2,{text:S.l+"석",st:dbl?"bad":"ok"},220), n1=node(1,2,{text:S.r+"석",st:dbl?"bad":"ok"},220), t=bus(2,{g:220,left:1,cut:S.cut}), p0=part("person","p0",-110,200,{m:"acc"}), p1=part("person","p1",110,200,{m:"sun"});
         return {B:[...t.B,n0,n1,p0,p1],L:[above(n0,"왼쪽 노드"),above(n1,"오른쪽 노드"),under(p0,S.sl?"새봄: 샀어요":"손님 새봄"),under(p1,S.sr?"하늘: 샀어요":"손님 하늘")],W:[...t.W,{...link(p0,n0),flow:S.sl?fl(0,"green"):null},{...link(p1,n1),flow:S.sr?fl(0,"green"):null}]}; }},
      {n:"막기와 받기",k:"직접 해보기",h:"끊긴 동안 오른쪽은 어떻게 할까요?",
       b:`<p>끊긴 오른쪽 노드에 쓰기가 와요. 거절하면 <b>일관성</b>, 받으면 <b>가용성</b>을 지켜요.</p>`,
       c:S=>ctl(picks("오른쪽 노드는","how",["쓰기를 막아요","쓰기를 받아요"],S.how)+GAP+range("끊긴 시간","mins",S.mins,1,10,1,S.mins+"분","1분","10분"))+`<p>${S.how?`거절은 없어요. 대신 이어진 뒤 합칠 충돌이 최대 <b>${num(CONF*S.mins)}건</b>이에요.`:`값은 같아요. 대신 오른쪽 손님 <b>${num(RATE*S.mins)}명</b>이 거절당해요.`}</p>`,
       r:`막기는 CP, 받기는 AP라고 불러요. 같은 제품도 설정에 따라 달라요.`,
       scene:S=>{ const t=bus(2,{g:220,left:1,cut:1}), n0=node(0,2,{text:"값 1"},220), n1=node(1,2,S.how?{text:"값 2",st:"bad"}:{text:"막음",st:"busy"},220), me=part("laptop","me",110,200,{ui:S.how?"web":"err"});
         return {B:[...t.B,n0,n1,me],L:[above(n0,"왼쪽 노드"),above(n1,S.how?"받았어요":"거절했어요",{tone:S.how?"sun":"bad"}),under(me,S.how?"쓰기 성공":"쓰기 거절",{tone:S.how?"ok":"bad"})],W:[...t.W,{...link(me,n1),flow:fl(0,S.how?"green":"bad")}]}; }},
      {n:"끊김의 값",k:"직접 해보기",h:"한 달에 얼마나 끊길까요?",legend:"한쪽 섬에 전체 사용자의 40%가 있다는 예시 계산이에요.",
       b:`<p>한 달은 43,200분이에요. 끊기는 횟수와 길이를 정해 보세요. 막기를 고르면 그 시간만큼 작은 쪽 사용자가 불편하고, 받기를 고르면 충돌이 쌓여요.</p>`,
       c:S=>ctl(range("한 달에 끊기는 횟수","nn",S.nn,1,20,1,S.nn+"번","1번","20번")+range("한 번에 끊기는 길이","len",S.len,1,60,1,S.len+"분","1분","60분"))+`<p>총 <b>${num(total(S))}분</b>이에요. 막기는 가용도 <b>${af(avail(S))}</b>, 받기는 100%지만 충돌 ${num(total(S)*CONF)}건을 나중에 합쳐야 해요.</p>`,
       scene:S=>{ const t=total(S), a=part("bar","a",-110,0,{h:6+Math.sqrt(t*RATE)*3.1,m:"bad",grow:1}), b=part("bar","b",110,0,{h:6+Math.sqrt(t*CONF)*3.1,m:"sun",grow:1});
         return {B:[a,b],L:[above(a,`거절 ${num(t*RATE)}건`,{tone:"bad"}),above(b,`충돌 ${num(t*CONF)}건`,{tone:"sun"}),under(a,"막기를 고르면"),under(b,"받기를 고르면")],V:[[0,0,200]]}; }},
      {n:"평소에는",k:"직접 해보기",h:"끊기지 않아도 고를 게 있어요",
       b:`<p>네트워크가 멀쩡해도 <b>모든 복사본에 쓰고 답할지</b>, 내 쪽에만 쓰고 먼저 답할지 정해야 해요. 먼 노드까지 가려면 시간이 더 걸려요.</p>`,
       c:S=>ctl(picks("쓰기 방식","way",["모든 복사본에 쓰고 답해요","내 쪽에 쓰고 먼저 답해요"],S.way)+GAP+picks("두 노드 사이 왕복","rtt",RTT.map(v=>v+"ms"),S.rtt))+`<p>${S.way?"내 쪽에만 쓰면 <b>5ms</b>에 끝나요. 대신 먼 노드는 잠깐 옛 값을 가져요.":`내 쪽 5ms에 먼 노드까지 왕복 ${RTT[S.rtt]}ms를 더해 <b>${5+RTT[S.rtt]}ms</b>가 걸려요. 대신 어디서 읽어도 같아요.`}</p>`,
       r:`끊김이 없을 때의 지연과 일관성의 맞바꿈까지 말하는 이론을 PACELC라고 불러요.`,
       scene:S=>{ const far=RTT[S.rtt]/150, n0=node(0,2,{text:"새 값"},220), n1=node(1,2,{text:S.way?"옛 값":"새 값",st:S.way?"busy":"ok"},220), t=bus(2,{g:220,left:1,cut:0}), me=part("laptop","me",-110,200,{ui:"web"});
         return {B:[...t.B,n0,n1,me],L:[above(n0,"내 쪽 노드"),above(n1,"먼 노드"),under(me,ms(5+(S.way?0:RTT[S.rtt]))+" 뒤 답",{tone:"sun"})],W:[...t.W.slice(0,2),{...t.W[2],flow:S.way?null:{n:2,dur:.8+far*2.4,tone:"sun",rev:0}},{...link(me,n0),flow:fl(0,"green",1,1)}]}; }},
      {n:"서비스별",k:"직접 해보기",h:"무엇을 지키는 서비스일까요?",
       b:`<p>끊긴 동안 쓰기를 막을지 받을지는 서비스가 정해요. 서비스를 고르고 <b>막기</b>나 <b>받기</b>를 골라 보세요.</p>`,
       c:S=>ctl(picks("서비스","svc",SV.map(v=>v[0]),S.svc)+GAP+picks("끊겼을 때","ch",["막기","받기"],S.ch))+`<p>${S.ch<0?"어느 쪽이 더 어울릴까요?":S.ch===SV[S.svc][1]?"<b>좋은 선택이에요.</b> ":"<b>한 번 더 생각해 봐요.</b> "}${S.ch<0?"":SV[S.svc][2]}</p>`,
       scene:S=>{ const it=[part("safe","it",-180,0,{icon:"lock"}),part("chip","it",-180,0,{icon:"heart",m:"bad"}),part("doc","it",-180,0,{m:"white",h:70,w:50}),part("pack","it",-180,0,{w:70,d:60,h:50})][S.svc], ok=S.ch===SV[S.svc][1], r=part("distsys3Node","res",120,0,S.ch<0?{text:"?"}:S.ch?{text:"받음",st:"ok"}:{text:"막음",st:"busy"});
         return {B:[it,r],L:[above(it,SV[S.svc][0]),above(r,S.ch<0?"고르는 중":S.ch?"받아 두고 합쳐요":"막고 기다려요",{tone:S.ch<0?"mute":ok?"ok":"bad"})],W:[link(it,r)]}; }},
      {n:"오해",k:"직접 해보기",h:"CAP에 대한 흔한 오해 넷",
       b:`<p>CAP는 자주 잘못 알려져요. 아래 말들이 맞는지 하나씩 눌러서 확인해 봐요.</p>`,
       c:S=>ctl(picks("이런 말을 들었어요","cl",CL.map(v=>v[0]),S.cl))+`<p>${CL[S.cl][1]}</p>`,
       scene:S=>{ const d=part("doc","cl",-160,0,{m:"bad",h:80,w:56}), m=part("monitor","tr",120,0,{icon:"check",c:"#7cf0a0"}); return {B:[d,m],L:[above(d,CL[S.cl][0],{tone:"bad"}),above(m,"바로잡은 설명",{tone:"ok"})],W:[{...link(d,m),arrow:1}]}; }}
    ]};
})();

const LEVELS=(()=>{
  const {node,bus,fl}=ART.distsys3Node.kit;
  const LV=["강한","내 글 보기","순서 지킴","결국 같아짐"], D=[0,120,250], LOC=5;
  const JOB=[["은행 이체 잔액",0,"돈은 어디서 물어도 같아야 해요. <b>강한 일관성</b>이 어울려요."],["내 프로필 고치고 바로 보기",1,"내가 고친 건 내 눈에 바로 보여야 해요. <b>내 글은 내가 봄</b>이면 충분해요."],["댓글과 답글 순서",2,"답이 질문보다 먼저 보이면 이상해요. <b>순서 지킴</b>이 어울려요."],["동영상 조회수",3,"몇 개 늦게 올라가도 괜찮아요. <b>결국 같아짐</b>이면 돼요."],["마지막 한 장 좌석 판매",0,"두 번 팔면 안 돼요. <b>강한 일관성</b>이 필요해요."]];
  const may1=(lv,who)=>lv===3||lv===2||(lv===1&&who===1);
  const lat=S=>[LOC+RTT_(S),LOC+S.share/100*RTT_(S),LOC];
  const RTT_=S=>[10,40,80,120,200][S.rt];
  return {id:"consistency-levels",title:"일관성에도 단계가 있어요",sub:"항상 같게 보이게 할수록 믿음직하지만 느려져요. 일에 맞는 단계를 골라요.",legend:EX,key:"강한 일관성 최종 일관성 eventual read-your-writes 인과 일관성 지연",
    init:()=>({step:0,t:0,mode:0,ord:0,lv:0,who:0,ov:0,rt:2,share:30,job:0,pick:-1}),
    enter:S=>{ S.t=0; S.mode=0; S.pick=-1; },
    changed:(S,k)=>{ if(k==="job") S.pick=-1; },
    goals:[["강한 일관성",0],["결국 같아지는 일관성",1],["내가 쓴 건 내가 봄",2],["순서를 지키는 일관성",3],["단계별로 읽기",4],["단계와 지연",5],["일에 맞는 단계 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["어디서 읽어도","새 잔액",1]];
      if(s===1) return [["새 값을 가진 노드",D.filter(d=>S.t>=d).length+" / 3",1],["쓴 뒤",S.t+"ms",0]];
      if(s===2) return [["내가 본 이름",S.mode||S.t>=D[1]?"새봄":"봄이",1]];
      if(s===3) return [["화면에 보이는 글",S.ord===0?"없음":S.mode?(S.ord===2?"질문과 답글":"기다리는 중"):(S.ord===2?"질문과 답글":"답글만"),1]];
      if(s===4) return [["이 읽기",may1(S.lv,S.who)?"1 또는 2":"2만",0],["내가 본 값",(S.ov+1)+"",1]];
      if(s===5) return [["강한",ms(lat(S)[0]),1],["결국 같아짐",ms(lat(S)[2]),0]];
      return [["고른 단계",S.pick<0?"–":LV[S.pick],1]]; },
    steps:[
      {n:"강한",k:"개념",h:"복사본이 여럿이어도 한 대인 듯",
       b:`<p>은행 창구가 한 곳뿐이라면 입금한 뒤 누가 물어도 새 잔액이 나와요. 복사본이 여럿이어도 이렇게 보이게 하는 것이 <b>강한 일관성</b>이에요.</p><p>대신 모든 복사본이 맞춰질 때까지 기다려요.</p>`,
       r:`강한 일관성은 선형화 가능성이라는 이름으로도 불러요. 가장 믿음직하지만 가장 느린 단계예요.`,
       scene:()=>{ const t=bus(2,{g:220,left:1,cut:0}), a=node(0,2,{text:"150원"},220), b=node(1,2,{text:"150원"},220), p=part("person","p0",-110,200,{m:"acc"}), q=part("person","p1",110,200,{m:"sun"});
         return {B:[...t.B,a,b,p,q],L:[above(a,"노드 A"),above(b,"노드 B"),under(p,"새봄이 읽어요"),under(q,"하늘이 읽어요")],W:[...t.W,{...link(p,a),flow:fl(1,"green")},{...link(q,b),flow:fl(1,"green")}]}; }},
      {n:"결국 같아짐",k:"직접 해보기",h:"조금 늦어도 결국 같아져요",
       b:`<p>노드 A에 새 값을 썼어요. 복사본이 B와 C에 닿는 데 시간이 걸려요. 슬라이더로 <b>쓴 뒤 지난 시간</b>을 옮겨 보세요.</p>`,
       c:S=>{ const n=D.filter(d=>S.t>=d).length; return ctl(range("쓴 뒤 지난 시간","t",S.t,0,300,10,S.t+"ms","방금","0.3초 뒤"))+`<p>${n===3?"모든 노드가 새 값이에요. 이렇게 <b>결국 같아지는</b> 것이 최종 일관성이에요.":n===2?"B는 새 값이에요. C에서 읽으면 아직 옛 값이에요.":"지금 B와 C에서 읽으면 <b>옛 값</b>이 나와요."}</p>`; },
       r:`복제 지연이 몇 ms인지는 거리와 부하에 달라요. 여기 숫자는 설명을 위한 예시예요.`,
       scene:S=>{ const t=bus(3,{flow:i=>i&&S.t<D[i]?fl(1,"sun",1,1.2):null}), B=seq(3,i=>node(i,3,S.t>=D[i]?{text:"v2",m:"green"}:{text:"v1"}));
         return {B:[...t.B,...B],L:[above(B[0],"쓴 곳"),above(B[1],S.t>=D[1]?"도착":"가는 중",{tone:S.t>=D[1]?"ok":"mute"}),above(B[2],S.t>=D[2]?"도착":"가는 중",{tone:S.t>=D[2]?"ok":"mute"})],W:t.W}; }},
      {n:"내 글 보기",k:"직접 해보기",h:"내가 고친 이름은 내 눈에 보여야 해요",
       b:`<p>이름을 <b>봄이</b>에서 <b>새봄</b>으로 고쳤어요. 다음 화면은 복제가 덜 된 노드 B에서 읽어 올 수도 있어요. 보호 장치를 켜고 꺼 보세요.</p>`,
       c:S=>{ const old=!S.mode&&S.t<D[1]; return ctl(picks("내 글 먼저 보기","mode",["꺼요","켜요"],S.mode)+GAP+range("고친 뒤 지난 시간","t",S.t,0,200,10,S.t+"ms","방금","0.2초 뒤"))+`<p>${S.mode?"내 읽기는 <b>내가 쓴 노드</b>나 따라잡은 노드로만 가요. 늘 새 이름이 보여요.":old?"B에서 읽어서 <b>옛 이름</b>이 보여요. 고쳤는데 안 바뀐 것처럼 보여요.":"시간이 지나 B도 새 이름을 가졌어요. 그래도 방금은 위험했어요."}</p>`; },
       r:`다른 사람에게 새 이름이 늦게 보이는 건 괜찮아요. 내가 고친 것만 내게 바로 보이면 돼요.`,
       scene:S=>{ const old=!S.mode&&S.t<D[1], t=bus(2,{g:220,left:1,cut:0}), a=node(0,2,{text:"새봄",m:"green"},220), b=node(1,2,S.t>=D[1]?{text:"새봄",m:"green"}:{text:"봄이"},220), me=part("laptop","me",(S.mode?-110:110),200,{ui:"blank",text:old?"봄이":"새봄"});
         return {B:[...t.B,a,b,me],L:[above(a,"내가 쓴 노드"),above(b,"복사본"),under(me,old?"옛 이름이 보여요":"새 이름이 보여요",{tone:old?"bad":"ok"})],W:[...t.W,{...link(me,S.mode?a:b),flow:fl(1,old?"bad":"green")}]}; }},
      {n:"순서",k:"직접 해보기",h:"답글이 질문보다 먼저 보이면 이상해요",
       b:`<p>질문이 올라온 뒤 답글이 올라왔어요. 그런데 노드 C에는 답글이 <b>먼저</b> 도착해요. 도착한 순서를 옮기며 순서 지킴을 켜고 꺼 보세요.</p>`,
       c:S=>ctl(picks("순서 지킴","mode",["꺼요","켜요"],S.mode)+GAP+range("C에 도착한 글","ord",S.ord,0,2,1,["없음","답글만 도착","둘 다 도착"][S.ord],"없음","둘 다"))+`<p>${S.ord===1?(S.mode?"답글은 <b>질문을 기다리는 동안 숨겨요.</b>":"질문 없이 <b>답글만</b> 보여요. “아니요, 맑아요”가 무슨 뜻일까요?"):S.ord===2?"질문이 도착해서 두 글이 올바른 순서로 보여요.":"아직 아무것도 안 왔어요."}</p>`,
       r:`원인과 결과의 순서를 지키는 단계를 인과 일관성이라고 해요. 전체 순서까지 지키는 것보다 가벼워요.`,
       scene:S=>{ const ent=S.ord===1?(S.mode?[]:[null,{t:1,v:"답글",c:true}]):S.ord===2?[{t:1,v:"질문",c:true},{t:1,v:"답글",c:true}]:[], lg=part("distsys3Log","lg",-30,0,{w:300,cells:2,ent,fs:12}), c=part("distsys3Node","c",230,0,{text:"C",st:S.ord===1&&!S.mode?"bad":"ok"});
         return {B:[lg,c],L:[above(lg,"C에 보이는 글",{tone:"sun"}),under(lg,"1번 질문 · 2번 답글"),above(c,"노드 C")],W:[{...link(lg,c),arrow:0}]}; }},
      {n:"값 맞추기",k:"직접 해보기",h:"같은 일을 단계마다 읽어 봐요",
       b:`<p>A가 <b>x=2</b>를 쓰고 쓰기가 끝났어요. 그 뒤 B에서 x를 읽어요. 단계와 읽는 사람을 고르고, 내가 본 값이 <b>가능한지</b> 확인해 봐요.</p>`,
       c:S=>{ const ok=S.ov===1||may1(S.lv,S.who); return ctl(picks("단계","lv",LV,S.lv)+GAP+picks("읽는 사람","who",["쓴 사람 본인","다른 사람"],S.who)+GAP+picks("읽은 값","ov",["1","2"],S.ov))+`<p>${ok?"<b>가능해요.</b> ":"<b>버그예요.</b> "}${S.lv===0?"강한 일관성은 쓰기가 끝난 뒤 늘 새 값만 보여요.":S.lv===1?(S.who?"다른 사람은 옛 값을 볼 수 있어요.":"본인은 자기가 쓴 값을 늘 봐요."):"쓴 사람이 아닌 읽기는 아직 옛 값일 수 있어요."}</p>`; },
       scene:S=>{ const v=S.ov+1, ok=v===2||may1(S.lv,S.who), a=part("distsys3Node","a",-190,-70,{text:"x=2",m:"green"}), b=part("distsys3Node","b",-190,70,{text:"x="+v,st:ok?"ok":"bad"}), me=part("laptop","me",150,70,{ui:"blank",text:"x="+v});
         return {B:[a,b,me],L:[above(a,"A 쓰기 끝"),above(b,"B에서 읽어요"),under(me,ok?"가능한 값":"나올 수 없는 값",{tone:ok?"ok":"bad"})],W:[link(a,b),{...link(b,me),flow:fl(0,ok?"green":"bad")}]}; }},
      {n:"빠른 까닭",k:"직접 해보기",h:"단계가 낮을수록 빠른 까닭",legend:"예시 숫자로 직접 계산한 값이에요.",
       b:`<p>가까운 복사본은 5ms에 답해요. 강한 일관성은 <b>먼 지역까지 확인</b>해요.</p>`,
       c:S=>{ const a=lat(S); return ctl(picks("먼 지역 왕복","rt",[10,40,80,120,200].map(v=>v+"ms"),S.rt)+GAP+range("먼 곳 확인 비율","share",S.share,0,100,10,S.share+"%","0%","100%"))+`<p>강한 <b>${ms(a[0])}</b>, 중간 <b>${ms(a[1])}</b>, 결국 <b>${ms(a[2])}</b>예요.</p>`; },
       r:`거리는 빛의 속도로도 줄일 수 없어서, 단계를 낮추면 빨라져요.`,
       scene:S=>{ const a=lat(S), mx=Math.max(...a), B=a.map((v,i)=>part("bar","b"+i,-150+i*150,0,{h:6+v/mx*180,m:["bad","sun","green"][i],grow:1,delay:i*60}));
         return {B,L:B.map((b,i)=>above(b,`${["강한","중간","결국"][i]} ${ms(a[i])}`,{tone:["bad","sun","ok"][i]})),V:[[0,0,200]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"어떤 일에 어떤 단계가 맞을까요?",
       b:`<p>일마다 필요한 단계가 달라요. 일을 하나 고르고 어울리는 단계를 골라 보세요.</p>`,
       c:S=>ctl(picks("일","job",JOB.map(j=>j[0]),S.job)+GAP+picks("어울리는 단계","pick",LV,S.pick))+`<p>${S.pick<0?"어느 단계가 어울릴까요?":S.pick===JOB[S.job][1]?"<b>좋은 선택이에요.</b> ":"<b>더 좋은 답이 있어요.</b> "}${S.pick<0?"":JOB[S.job][2]}</p>`,
       scene:S=>{ const j=JOB[S.job], ok=S.pick===j[1], it=[part("safe","it",-170,0,{icon:"lock"}),part("phone","it",-170,0,{text:"새봄",fs:15}),part("doc","it",-170,0,{m:"white",h:70,w:50}),part("monitor","it",-170,0,{icon:"eye"}),part("pack","it",-170,0,{w:70,d:60,h:50})][S.job], r=part("distsys3Node","res",130,0,S.pick<0?{text:"?"}:{text:["강한","내 글","순서","결국"][S.pick],st:ok?"ok":"busy"});
         return {B:[it,r],L:[above(it,j[0]),above(r,S.pick<0?"고르는 중":ok?"잘 어울려요":"다른 단계가 더 좋아요",{tone:S.pick<0?"mute":ok?"ok":"bad"})],W:[link(it,r)]}; }}
    ]};
})();

const QUORUM=(()=>{
  const {NM,need,node,bus,fl,togs,sample}=ART.distsys3Node.kit;
  // 노드가 n대일 때 i번째 자리 (5대까지는 한 줄, 그 이상은 두 줄)
  const spot=(i,n)=>{ if(n<=5) return [(i-(n-1)/2)*140,0]; const c=Math.ceil(n/2), r=i<c?0:1, k=r?i-c:i, m=r?n-c:c; return [(k-(m-1)/2)*140,(r-.5)*140]; };
  const nd=(i,n,o)=>part("distsys3Node","n"+i,...spot(i,n),o);
  const LEFT=[5,3,4,2], SPLITS=["끊김 없음","3 : 2","4 : 1","2 : 3"];
  // 노드 5대에 응답 시간이 10ms + 평균 6ms 지수분포예요. 느린 노드는 100ms가 더 걸려요. 2,000번 평균.
  const wait=memo(slow=>{ const r=rng(21), sum=[0,0,0,0,0]; for(let t=0;t<2000;t++){ const a=seq(5,i=>10+expo(r,6)+(slow&&i===4?100:0)).sort((x,y)=>x-y); a.forEach((v,i)=>sum[i]+=v); } return sum.map(v=>v/2000); });
  const tol=m=>m-need(m);
  const reset=S=>{ S.vr=[1,1,1,1,1]; S.v=1; S.last=null; S.reads=0; S.stale=0; S.rr=rng(7); };
  return {id:"quorum",title:"과반이 정하면 돼요",sub:"전부가 아니라 반이 넘는 노드의 동의만 있으면, 몇 대가 쓰러져도 일할 수 있어요.",legend:SIM,key:"쿼럼 과반수 quorum majority R+W>N 정족수 짝수 노드",
    init:()=>({step:0,n:5,k:3,dead:seq(7,()=>0),tog:0,R:2,W:5,rw:3,sp:1,sd:0,m:5,sl:1,vr:[1,1,1,1,1],v:1,last:null,reads:0,stale:0,rr:rng(7)}),
    enter:S=>{ S.dead=seq(7,()=>0); if(S.step===1||S.step===2) S.n=5; reset(S); S.R=S.step===3?1:2; S.W=3; },
    changed:(S,k)=>{ if(k==="tog") S.dead[S.tog]^=1; if(k==="n") S.dead=seq(7,()=>0); },
    acts:{write:S=>{ S.v++; S.wn=sample(S.rr,5,3); S.wn.forEach(i=>S.vr[i]=S.v); S.last=null; }, read:S=>{ const nodes=sample(S.rr,5,S.R), ans=Math.max(...nodes.map(i=>S.vr[i])); S.last={nodes,ans}; S.reads++; if(ans<S.v) S.stale++; }, again:S=>reset(S)},
    goals:[["과반수 표 세기",0],["몇 대가 죽어도 되는지",1],["R + W > N",2],["겹치는 노드의 힘",3],["갈라졌을 때 과반 쪽만",4],["짝수가 불리한 까닭",5],["빠른 쪽만 기다리기",6]],
    hud:S=>{ const s=S.step, kk=Math.min(S.k,S.n);
      if(s===0) return [["필요한 표",need(S.n)+"표",0],["찬성",kk+"표",1]];
      if(s===1){ const up=S.n-S.dead.slice(0,S.n).reduce((a,b)=>a+b,0); return [["살아 있는 노드",up+" / "+S.n,0],["필요한 노드",need(S.n)+"대",1]]; }
      if(s===2){ const ov=Math.max(0,S.R+S.W-5); return [["R + W",(S.R+S.W)+"",0],["겹치는 노드",ov+"대",1]]; }
      if(s===3) return [["읽은 횟수",S.reads+"번",0],["옛 값을 읽음",S.stale+"번",S.stale?1:0]];
      if(s===4){ const L=LEFT[S.sp], sz=L===5?5:S.sd?5-L:L; return [["쓰는 쪽 노드",sz+"대",0],["결과",sz>=3?"확정":"못 써요",1]]; }
      if(s===5) return [["노드",S.m+"대",0],["죽어도 되는 수",tol(S.m)+"대",1]];
      return [["기다린 노드",S.W+"대",0],["평균 응답",ms(wait(S.sl)[S.W-1]),1]]; },
    steps:[
      {n:"과반수",k:"직접 해보기",h:"반이 넘어야 ‘과반’이에요",
       b:`<p>투표는 반이 넘는 표를 얻어야 정해져요. 노드 수를 고르고 <b>찬성한 노드</b>를 늘려 보세요. 모자라면 아무것도 정해지지 않아요.</p>`,
       c:S=>{ const kk=Math.min(S.k,S.n), q=need(S.n); return ctl(pickN("노드 수","n",[3,4,5,6,7],S.n,"대")+GAP+range("찬성한 노드","k",kk,0,S.n,1,kk+"대","0대","전부"))+`<p>${S.n}대는 <b>${q}표</b>가 있어야 해요. 지금 ${kk}표라서 ${kk>=q?"<b>정해졌어요.</b>":"아직 못 정해요."}${S.n%2===0?` 정확히 반(${S.n/2}표)은 과반이 아니에요.`:""}</p>`; },
       r:`필요한 표는 ‘전체 ÷ 2의 몫 + 1’이에요. 이 수를 정족수, 영어로 쿼럼(quorum)이라고 해요.`,
       scene:S=>{ const kk=Math.min(S.k,S.n), B=seq(S.n,i=>nd(i,S.n,i<kk?{text:"찬성",m:"green",ic:"check"}:{text:"–"})); return {B,L:[above(B[0],`찬성 ${kk} / 필요 ${need(S.n)}`,{tone:kk>=need(S.n)?"ok":"sun"})],V:[[0,-180,0],[0,180,0]]}; }},
      {n:"죽어도",k:"직접 해보기",h:"노드가 죽어도 과반만 남으면 돼요",
       b:`<p>노드 몇 대를 꺼 볼게요. 살아 있는 노드가 <b>과반</b>이면 계속 일하고, 아니면 멈춰요.</p>`,
       c:S=>{ const up=S.n-S.dead.slice(0,S.n).reduce((a,b)=>a+b,0), q=need(S.n); return ctl(pickN("노드 수","n",[3,5],S.n,"대")+GAP+togs("노드 끄고 켜기",S.dead,S.n))+`<p>${S.n}대 가운데 ${up}대가 살아 있어요. ${up>=q?`과반(${q}대)이 있어서 <b>계속 일해요</b>.`:`과반(${q}대)이 안 돼서 <b>멈췄어요</b>.`} 최대 ${tol(S.n)}대까지 죽어도 돼요.</p>`; },
       r:`노드를 5대 두는 서비스가 많은 까닭이에요. 한 대는 점검하고, 한 대는 고장 나도 버텨요.`,
       scene:S=>{ const up=S.n-S.dead.slice(0,S.n).reduce((a,b)=>a+b,0), ok=up>=need(S.n), t=bus(S.n,{dead:S.dead,flow:i=>ok&&!S.dead[i]?fl(0,"green",1,2):null}), B=seq(S.n,i=>node(i,S.n,S.dead[i]?{st:"off",hit:["tog",i]}:ok?{text:"일해요",fs:15,m:"green",hit:["tog",i]}:{text:"기다림",fs:15,st:"busy",hit:["tog",i]}));
         return {B:[...t.B,...B],L:[...B.map((b,i)=>i%2?under(b,NM[i],{tone:"mute"}):above(b,NM[i],{tone:"mute"})),{id:"st",x:0,y:-110,z:30,dy:-40,text:ok?"계속 일해요":"멈췄어요",tone:ok?"ok":"bad"}],W:t.W}; }},
      {n:"R + W",k:"직접 해보기",h:"읽는 수와 쓰는 수의 합이 N보다 크면",
       b:`<p>노드 5대에 새 값을 <b>W대</b>에 쓰고, <b>R대</b>에서 읽어요. 읽은 곳 가운데 새 값이 있는 노드가 있으려면 R+W가 5보다 커야 해요.</p>`,
       c:S=>{ const ov=Math.max(0,S.R+S.W-5); return ctl(range("읽는 노드 R","R",S.R,1,5,1,S.R+"대","1","5")+range("쓰는 노드 W","W",S.W,1,5,1,S.W+"대","1","5"))+`<p>R+W = <b>${S.R+S.W}</b>, N = 5. ${ov?`읽은 노드 중 <b>${ov}대</b>는 꼭 새 값을 가져요. 최신을 알 수 있어요.`:"가장 나쁜 경우 읽은 노드가 모두 <b>옛 값</b>일 수 있어요."}</p>`; },
       r:`카산드라 같은 데이터베이스는 R과 W를 요청마다 고르게 해 줘요. 합이 N 이하면 옛 값을 읽을 수 있어요.`,
       legend:"가장 나쁜 경우로 계산했어요. 초록은 새 값, 눈은 읽은 노드, 노랑은 둘 다예요.",
       scene:S=>{ const t=bus(5), B=seq(5,i=>{ const w=i<S.W, r=i>=5-S.R; return node(i,5,{text:w?"v2":"v1",m:w&&r?"sun":w?"green":"navy",ic:r?"eye":""}); }); return {B:[...t.B,...B],L:[above(B[0],`쓴 노드 ${S.W}대`,{tone:"ok"}),above(B[4],`읽은 노드 ${S.R}대`,{tone:"sun"})],W:t.W}; }},
      {n:"최신 찾기",k:"직접 해보기",h:"겹치는 노드가 최신을 알려 줘요",legend:"무작위로 고른 노드로 직접 돌려 본 결과예요.",
       b:`<p>쓰기는 늘 <b>3대</b>에 해요. 읽는 수를 고르고 쓰기와 읽기를 눌러 보세요. 버전이 큰 값이 답이에요.</p>`,
       c:S=>{ const l=S.last; return ctl(pickN("읽는 노드 수","R",[1,2,3],S.R,"대")+GAP+act("write","새 값 쓰기")+act("read","읽기")+act("again","처음부터",1))+`<p>${l?`${l.nodes.map(i=>NM[i]+" v"+S.vr[i]).join(", ")}를 읽어 <b>v${l.ans}</b>를 답해요. ${l.ans===S.v?"최신이에요.":"<b>옛 값이에요!</b>"}`:"3대를 읽으면 3+3>5라서 늘 최신이에요."}</p>`; },
       scene:S=>{ const t=bus(5), l=S.last, B=seq(5,i=>node(i,5,{text:"v"+S.vr[i],m:S.vr[i]===S.v?"green":"navy",ic:l?.nodes.includes(i)?"eye":"",st:l&&l.nodes.includes(i)&&l.ans<S.v?"bad":"ok"})); return {B:[...t.B,...B],L:[above(B[2],l?`답: v${l.ans}`:`최신은 v${S.v}`,{tone:l?(l.ans===S.v?"ok":"bad"):"mute"})],W:t.W}; }},
      {n:"갈라짐",k:"직접 해보기",h:"갈라지면 과반 쪽만 일할 수 있어요",
       b:`<p>5대가 둘로 갈라졌어요. 쓰기를 보낼 쪽을 고르면, 그 쪽에 <b>과반(3대)</b>이 있는지에 따라 결과가 달라요.</p>`,
       c:S=>{ const L=LEFT[S.sp], sz=L===5?5:S.sd?5-L:L; return ctl(picks("갈라지는 모양","sp",SPLITS,S.sp)+GAP+picks("쓰기를 보낼 쪽","sd",["왼쪽","오른쪽"],S.sd))+`<p>${L===5?"끊기지 않아서 5대가 한 팀이에요. 쓰기가 잘 확정돼요.":`${S.sd?"오른쪽":"왼쪽"}은 <b>${sz}대</b>예요. ${sz>=3?"과반이 있어서 <b>쓰기가 확정돼요</b>.":"과반이 안 돼서 <b>쓸 수 없어요</b>. 거절하거나 기다려요."}`}</p>`; },
       r:`작은 쪽은 큰 쪽이 같은 일을 이미 했을 수 있어서, 멈추는 게 안전해요.`,
       scene:S=>{ const L=LEFT[S.sp], cut=L<5, sz=L===5?5:S.sd?5-L:L, ok=sz>=3, t=bus(5,{left:cut?L:0,cut}), B=seq(5,i=>{ const mine=!cut||(S.sd?i>=L:i<L); return node(i,5,mine?(ok?{text:"OK",m:"green"}:{text:"대기",st:"busy"}):{text:"–"}); }); return {B:[...t.B,...B],L:[above(B[0],cut?`왼쪽 ${L}대`:"한 팀 5대",{tone:"mute"}),...(cut?[above(B[4],`오른쪽 ${5-L}대`,{tone:"mute"})]:[]),{id:"res",x:0,y:-110,z:30,dy:-40,text:ok?"쓰기 확정":"쓰기 못 해요",tone:ok?"ok":"bad"}],W:t.W}; }},
      {n:"짝수",k:"직접 해보기",h:"짝수 대는 한 대 덜 쓴 홀수와 같아요",
       b:`<p>노드가 3대면 1대, 4대여도 1대까지만 죽어도 돼요. 노드를 늘렸는데도 <b>견디는 수가 그대로</b>예요. 노드 수를 옮겨 보세요.</p>`,
       c:S=>ctl(range("노드 수","m",S.m,2,8,1,S.m+"대","2대","8대"))+`<p>${S.m}대는 과반 <b>${need(S.m)}대</b>, 죽어도 되는 수 <b>${tol(S.m)}대</b>예요. ${S.m%2?"":`${S.m/2} : ${S.m/2}로 갈라지면 양쪽 모두 과반이 없어요. ${S.m-1}대와 견디는 수가 같아요.`}</p>`,
       r:`짝수는 비용만 더 들고 얻는 게 없어서, 보통 3대나 5대처럼 홀수로 둬요.`,
       legend:"막대는 죽어도 되는 노드 수예요. 짝수 대는 회색이에요.",
       scene:S=>{ const B=chart(seq(7,i=>tol(i+2)),{sp:70,w:50,d:60,unit:46,min:4,id:"tl",lag:30,tone:i=>i+2===S.m?"sun":(i+2)%2?"acc":"steel"}); return {B,L:[above(B[S.m-2],`${S.m}대 → ${tol(S.m)}대`,{tone:"sun"})]}; }},
      {n:"빠른 쪽",k:"직접 해보기",h:"과반만 기다리면 느린 노드가 안 걸려요",
       b:`<p>모든 노드의 답을 기다리면 가장 느린 노드가 발목을 잡아요. <b>W번째로 빠른 답</b>만 기다리면 느린 한 대는 상관없어요.</p>`,
       c:S=>{ const a=wait(S.sl); return ctl(picks("느린 노드","sl",["없어요","한 대 있어요"],S.sl)+GAP+range("기다릴 노드 수","W",S.W,1,5,1,S.W+"대","1대","5대"))+`<p>${S.W}대의 답을 기다리면 평균 <b>${ms(a[S.W-1])}</b>예요. ${S.sl&&S.W===5?"느린 노드까지 기다려서 확 느려져요.":S.sl?"느린 노드는 기다리지 않아서 영향이 없어요.":"모두 빨라도 더 많이 기다릴수록 조금씩 느려져요."}</p>`; },
       r:`그래서 과반이 답하면 바로 끝내는 방식이 많아요. 느린 노드가 하나 있어도 서비스는 안 느려져요.`,
       scene:S=>{ const a=wait(S.sl), mx=Math.max(...a), B=chart(a,{sp:78,w:54,d:60,unit:190/mx,id:"wt",lag:40,tone:i=>i+1===S.W?"sun":S.sl&&i===4?"bad":"acc"}); return {B,L:[above(B[S.W-1],`${S.W}대 ${ms(a[S.W-1])}`,{tone:"sun"})]}; }}
    ]};
})();

const RAFT=(()=>{
  const {NM,node,bus,fl,togs}=ART.distsys3Node.kit;
  const ROLE=[["팔로워","평소 모습이에요. 지도자의 심박 신호를 기다리고, 오는 부탁에는 답만 해요."],["후보","심박이 끊겨서 ‘제가 지도자 할게요’ 하고 나선 노드예요. 다른 노드에게 표를 부탁해요."],["지도자","과반의 표를 얻은 노드예요. 모든 쓰기를 받고 심박 신호를 계속 보내요."]];
  const WID=[20,60,150], GAPMS=10;
  // 팔로워 4대가 150ms부터 폭 w 사이에서 무작위로 고른 기다림 시간
  const draw=(seed,w)=>{ const r=rng(300+seed*13); return seq(4,()=>Math.round(150+r()*w)); };
  // 가장 빠른 두 노드의 차가 10ms보다 작으면 표가 갈린다고 보고 6,000번 돌려요
  const split=memo(w=>{ const r=rng(77); let c=0; for(let t=0;t<6000;t++){ const a=seq(4,()=>150+r()*w).sort((x,y)=>x-y); if(a[1]-a[0]<GAPMS) c++; } return c/6000; });
  const alive=S=>S.dead.slice(0,5).filter(d=>!d).length;
  // 지도자가 없으면 살아 있는 노드 중에서 하나를 뽑아요. 과반이 안 되면 못 뽑아요.
  const settle=S=>{ const up=seq(5,i=>i).filter(i=>!S.dead[i]), old=S.ld; let lost=0;
    if(S.ld>=0&&S.dead[S.ld]){ S.ld=-1; lost=1; S.tm++; }
    if(S.ld<0&&up.length>=3){ S.ld=up[Math.floor(S.rr()*up.length)]; if(!lost) S.tm++; S.ev=`${lost?NM[old]+"가 꺼져서 선거가 열렸고, ":""}${NM[S.ld]}가 임기 ${S.tm}의 지도자가 됐어요.`; }
    else if(lost) S.ev=`${NM[old]}가 꺼져서 선거가 열렸지만 과반을 못 모아요.`; };
  const tally=S=>[2+(S.cv===0?1:0),2+(S.cv===1?1:0)];
  return {id:"raft-leader",title:"지도자 뽑기",sub:"지도자가 사라지면 남은 노드들이 알아서 새 지도자를 뽑아요.",legend:EX,key:"Raft 리더 선출 임기 term 심박 heartbeat 후보 과반 투표",
    init:()=>({step:0,role:0,seed:0,t:0,cv:0,vt:2,w:1,dead:seq(7,()=>0),tog:0,ld:0,tm:3,ev:"",rr:rng(41),ph:0}),
    enter:S=>{ S.t=0; S.dead=seq(7,()=>0); S.ld=0; S.tm=3; S.ev=""; S.rr=rng(41); S.ph=0; },
    changed:(S,k)=>{ if(k==="tog"){ S.dead[S.tog]^=1; settle(S); } },
    acts:{reroll:S=>{ S.seed++; }, reset:S=>{ S.dead=seq(7,()=>0); S.ld=0; S.tm=3; S.ev=""; }, next:S=>{ S.ph=(S.ph+1)%4; }},
    goals:[["세 가지 역할",0],["무작위 기다림으로 선거 시작",1],["한 임기에 한 표",2],["과반이면 당선",3],["표가 갈릴 때",4],["지도자가 사라질 때",5],["옛 지도자가 돌아올 때",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["역할",ROLE[S.role][0],1]];
      if(s===1){ const to=draw(S.seed,150), m=Math.min(...to); return [["가장 먼저 깨는 노드",NM[to.indexOf(m)+1]+" "+m+"ms",1],["지금",S.t+"ms",0]]; }
      if(s===2){ const t=tally(S); return [["B가 받은 표",t[0]+"표",0],["D가 받은 표",t[1]+"표",1]]; }
      if(s===3) return [["받은 표",S.vt+" / 필요 3",1],["상태",S.vt>=3?"지도자":"후보",0]];
      if(s===4){ const p=split(WID[S.w]); return [["표가 갈릴 확률",(p*100).toFixed(0)+"%",1],["평균 선거 횟수",(1/(1-p)).toFixed(1)+"번",0]]; }
      if(s===5) return [["지도자",S.ld<0?"없음":NM[S.ld],1],["임기",S.tm+"",0],["살아 있는 노드",alive(S)+"대",0]];
      return [["A의 임기",S.ph<3?"3":"4",1],["지도자",S.ph===1||S.ph===2?"C와 옛 A":"C",0]]; },
    steps:[
      {n:"세 역할",k:"직접 해보기",h:"팔로워, 후보, 지도자",
       b:`<p>Raft에서는 노드가 늘 세 가지 중 하나예요. 반장 선거에 빗대면 <b>듣는 학생(팔로워)</b>, <b>나선 학생(후보)</b>, <b>반장(지도자)</b>이에요. 눌러서 알아봐요.</p>`,
       c:S=>ctl(picks("역할","role",ROLE.map(r=>r[0]),S.role))+`<p>${ROLE[S.role][1]}</p>`,
       r:`Raft는 2014년에 나온 합의 방식이에요. 이해하기 쉽게 만들려고 역할을 세 가지로 나눴어요.`,
       scene:S=>{ const R=["F","C","L"], T=["듣기","나섬","이끎"], B=seq(3,i=>part("distsys3Node","n"+i,-200+i*200,0,{role:R[i],text:T[i],m:i===S.role?undefined:"off"})); return {B,L:B.map((b,i)=>i%2?under(b,ROLE[i][0],{tone:i===S.role?"sun":"mute"}):above(b,ROLE[i][0],{tone:i===S.role?"sun":"mute"}))}; }},
      {n:"선거 시작",k:"직접 해보기",h:"심박이 끊기면 모두 시계를 봐요",legend:"기다림은 150~300ms 사이 무작위로 뽑은 예시 값이에요.",
       b:`<p>지도자 A가 멈췄어요. 팔로워마다 <b>서로 다른 기다림 시간</b>을 뽑아 두고 시계를 봐요. 가장 먼저 시간이 끝난 노드가 후보로 나서요.</p>`,
       c:S=>{ const to=draw(S.seed,150), m=Math.min(...to), w=NM[to.indexOf(m)+1]; return ctl(range("지도자가 멈춘 지","t",S.t,0,300,10,S.t+"ms","방금","0.3초")+act("reroll","기다림 다시 뽑기",1))+`<p>${S.t<m?`아직 모두 기다려요. 가장 짧게 뽑은 ${w}가 <b>${m}ms</b>에 가장 먼저 깨요.`:`${w}가 먼저 깨서 <b>후보</b>가 됐어요. 다른 노드는 부탁을 받고 기다림을 멈춰요.`}</p>`; },
       r:`모두 같은 시간을 기다리면 동시에 나서서 표가 갈려요. 그래서 무작위로 뽑아요.`,
       scene:S=>{ const to=draw(S.seed,150), m=Math.min(...to), w=to.indexOf(m)+1, go=S.t>=m, dead=[1,0,0,0,0], t=bus(5,{dead,flow:i=>go?(i===w?fl(0,"sun"):i?fl(1,"sun"):null):null}), B=seq(5,i=>i===0?node(0,5,{st:"off"}):node(i,5,go?(i===w?{role:"C",text:"후보!"}:{text:"표 줌"}):{text:Math.max(0,to[i-1]-S.t)+"ms",fs:16}));
         return {B:[...t.B,...B],L:[above(B[0],"멈춘 지도자",{tone:"bad"}),...(go?[above(B[w],"먼저 깸",{tone:"sun"})]:[])],W:t.W}; }},
      {n:"한 임기 한 표",k:"직접 해보기",h:"임기마다 표는 한 장뿐이에요",
       b:`<p>선거마다 <b>임기 번호</b>가 하나 올라가요. 노드는 한 임기에 딱 한 번만 투표해요. B와 D가 동시에 나섰고, C의 표가 승부를 가려요.</p>`,
       c:S=>{ const t=tally(S), o=S.cv?"B":"D"; return ctl(picks("C가 표를 줄 곳","cv",["B에게","D에게"],S.cv))+`<p>B ${t[0]}표, D ${t[1]}표. ${NM[S.cv?3:1]}가 3표로 <b>당선</b>이에요. C는 이미 투표해서 나중에 온 ${o}의 부탁은 <b>거절</b>해요.</p>`; },
       scene:S=>{ const t=tally(S), W=t.map(v=>v>=3), vote=[0,S.cv?1:0,0,0,1], pk=bus(5,{flow:i=>{ if(i===1) return fl(1,"acc"); if(i===3) return fl(1,"sun"); return fl(0,[0,2].includes(i)&&(i===0||!S.cv)?"acc":"sun"); }}),
         B=seq(5,i=>{ if(i===1||i===3){ const k=i===1?0:1; return node(i,5,{role:W[k]?"L":"C",text:t[k]+"표"}); } const to=i===0?"B":i===4?"D":(S.cv?"D":"B"); return node(i,5,{text:"→"+to}); });
         return {B:[...pk.B,...B],L:[above(B[1],"후보 B",{tone:"sun"}),above(B[3],"후보 D",{tone:"sun"}),under(B[2],"C의 표가 승부를 가려요",{tone:"mute"})],W:pk.W}; }},
      {n:"과반 당선",k:"직접 해보기",h:"과반을 얻으면 바로 지도자예요",
       b:`<p>후보 C가 표를 모아요. 자기 표도 한 장이에요. 받은 표를 늘려서 <b>3표</b>를 넘기는 순간 무슨 일이 생기는지 봐요.</p>`,
       c:S=>ctl(range("C가 받은 표","vt",S.vt,1,5,1,S.vt+"표","1표","5표"))+`<p>${S.vt}표 / 필요 3표. ${S.vt>=3?"과반이에요. <b>지도자가 됐어요.</b> 곧바로 심박 신호를 보내 ‘내가 지도자예요’ 하고 알려요.":"아직 모자라요. 정해진 시간 안에 3표를 못 얻으면 다시 선거를 해요."}</p>`,
       r:`후보의 임기 번호도 신호에 담겨 가요. 새 지도자의 임기가 가장 커서 나머지가 따라요.`,
       scene:S=>{ const win=S.vt>=3, voters=[0,1,3,4].slice(0,S.vt-1), t=bus(5,{flow:i=>win?(i===2?fl(0,"acc",2,1.2):fl(1,"acc",1,1.2)):voters.includes(i)?fl(0,"sun"):null}), B=seq(5,i=>i===2?node(2,5,{role:win?"L":"C",text:S.vt+"표"}):node(i,5,voters.includes(i)?{text:"찬성",m:"green",ic:"check"}:{text:win?"따라요":"–"}));
         return {B:[...t.B,...B],L:[above(B[2],win?"새 지도자":"후보",{tone:win?"ok":"sun"})],W:t.W}; }},
      {n:"표가 갈리면",k:"직접 해보기",h:"무작위 폭이 좁으면 자주 갈려요",legend:"가장 빠른 두 노드의 차가 10ms보다 작으면 표가 갈린다고 보고 6,000번 돌렸어요.",
       b:`<p>두 노드가 거의 동시에 깨면 표가 둘로 갈려서 아무도 과반을 못 얻어요. 그러면 임기를 올리고 <b>다시</b> 해요. 기다림의 폭을 바꿔 봐요.</p>`,
       c:S=>{ const p=split(WID[S.w]); return ctl(picks("무작위 폭","w",WID.map(v=>v+"ms"),S.w)+act("reroll","기다림 다시 뽑기",1))+`<p>표가 갈릴 확률 <b>${(p*100).toFixed(0)}%</b>, 평균 <b>${(1/(1-p)).toFixed(1)}번</b> 만에 지도자가 나와요.</p>`; },
       r:`폭을 넓힐수록 갈림은 줄지만, 지도자가 없는 시간이 길어져요. 그래서 알맞은 범위를 골라요.`,
       scene:S=>{ const to=draw(S.seed,WID[S.w]), a=to.slice().sort((x,y)=>x-y), sp=a[1]-a[0]<GAPMS, t=bus(5,{dead:[1,0,0,0,0]}), B=seq(5,i=>{ if(!i) return node(0,5,{st:"off"}); const v=to[i-1], first=v===a[0], second=v===a[1]; return node(i,5,{text:v+"ms",fs:16,role:first||(sp&&second)?"C":"F"}); });
         return {B:[...t.B,...B],L:[above(B[0],"멈춘 지도자",{tone:"bad"}),above(B[2],sp?"표가 갈려요":"한 명만 나서요",{tone:sp?"bad":"ok"})],W:t.W}; }},
      {n:"새 지도자",k:"직접 해보기",h:"지도자를 꺼 보세요",
       b:`<p>노드를 눌러서 끄고 켜 보세요. 지도자를 끄면 남은 노드가 새로 뽑아요. 살아 있는 노드가 <b>과반(3대)</b>이 안 되면 못 뽑아요.</p>`,
       c:S=>ctl(togs("노드 끄고 켜기",S.dead,5)+act("reset","처음부터",1))+`<p>${S.ld>=0?`지도자는 <b>${NM[S.ld]}</b>(임기 ${S.tm})예요.${alive(S)<3?` 하지만 살아 있는 노드가 ${alive(S)}대뿐이라 새 글을 확정하지 못해요.`:""}`:`지도자가 없어요. 살아 있는 노드가 ${alive(S)}대뿐이라 <b>과반을 못 모아요</b>. 노드를 켜 보세요.`} ${S.ev}</p>`,
       r:`지도자가 바뀌어도 사용자는 몇 초 안에 다시 쓸 수 있어요. 그 사이 쓰기는 잠깐 기다려요.`,
       scene:S=>{ const up=alive(S)>=3, t=bus(5,{dead:S.dead,flow:i=>S.ld>=0&&up&&!S.dead[i]?(i===S.ld?fl(0,"sun"):fl(1,"sun")):null}), B=seq(5,i=>node(i,5,S.dead[i]?{st:"off",hit:["tog",i]}:S.ld===i?{role:"L",text:"T"+S.tm,st:up?"ok":"busy",hit:["tog",i]}:S.ld<0?{role:"C",text:"선거",hit:["tog",i]}:{text:"T"+S.tm,hit:["tog",i]}));
         return {B:[...t.B,...B],L:[...B.map((b,i)=>i%2?under(b,NM[i],{tone:"mute"}):above(b,NM[i],{tone:"mute"})),{id:"st",x:0,y:-110,z:30,dy:-40,text:S.ld>=0?`지도자 ${NM[S.ld]} · 임기 ${S.tm}`:"지도자 없음",tone:S.ld>=0?"ok":"bad"}],W:t.W}; }},
      {n:"옛 지도자",k:"직접 해보기",h:"돌아온 옛 지도자는 물러나요",
       b:`<p>A는 임기 3의 지도자였는데 한동안 멈췄어요. 그사이 C가 임기 4의 지도자가 됐어요. A가 돌아오면 어떻게 될까요? 한 걸음씩 눌러 보세요.</p>`,
       c:S=>ctl(act("next",S.ph<3?"다음 걸음":"처음부터"))+`<p>${["A가 쓰러진 사이 C가 <b>임기 4</b>의 지도자가 됐어요.","A가 돌아왔어요. 아직 임기 3의 지도자인 줄 알고 심박을 보내요.","다른 노드는 ‘임기 3은 지난 임기예요’ 하고 <b>거절</b>해요. 답에 임기 4를 담아요.","A는 더 큰 임기 4를 보고 <b>스스로 팔로워</b>가 돼요. 지도자는 다시 C 하나예요."][S.ph]}</p>`,
       r:`임기 번호가 큰 쪽이 이겨요. 이 규칙 하나가 ‘지도자가 둘’인 혼란을 막아 줘요.`,
       scene:S=>{ const p=S.ph, t=bus(5,{dead:[p===0?1:0,0,0,0,0],flow:i=>p===1?(i===0?fl(0,"bad",2,1.1):fl(1,"bad",1,1.1)):p===2?(i===0?fl(1,"sun",1,1.1):fl(0,"sun",1,1.1)):null}), B=seq(5,i=>i===0?node(0,5,p===0?{st:"off"}:p<3?{role:"L",text:"T3",st:"busy"}:{text:"T4"}):i===2?node(2,5,{role:"L",text:"T4"}):node(i,5,{text:p===2?"거절":"T4"}));
         return {B:[...t.B,...B],L:[above(B[0],p===0?"멈춤":p<3?"옛 지도자":"팔로워",{tone:p===1||p===2?"bad":p===3?"ok":"mute"}),above(B[2],"새 지도자",{tone:"ok"})],W:t.W}; }}
    ]};
})();

const LOGREP=(()=>{
  const {NM,node,fl,togs,rnode,rlog,rows}=ART.distsys3Node.kit;
  const CMD=["a=1","b=2","c=3","a=4","d=5","b=6"], Y5=seq(5,i=>(i-2)*100);
  const e=(i,t,c=true)=>({t,v:CMD[i],c});
  const BASE=[e(0,1),e(1,1),e(2,2),e(3,2)];            // 1~4번 칸
  const CASH=["+100","-30","+50"];
  const bal=n=>CASH.slice(0,n).reduce((a,b)=>a+ +b,0);
  // 팔로워 E가 뒤처졌을 때 따라잡기: 지도자는 5칸, E는 2칸
  const LEAD=[e(0,1),e(1,1),e(2,2),e(3,2),e(4,2)];
  const CAND=["B","C","D","E"], LENS=[4,4,4,3,3];     // 지도자 A가 쓰러졌을 때 각 노드의 기록 길이 (A,B,C는 4칸, D,E는 3칸)
  const settle=S=>{ const up=5-S.dead.slice(1,5).reduce((a,b)=>a+b,0), ok=up>=3; if(ok) S.lg[0].forEach(x=>x.c=true); S.lg.forEach((l,i)=>{ if(i&&!S.dead[i]) S.lg[i]=S.lg[0].map(x=>({...x})); }); };
  const rowsScene=(S,n,o={})=>{ const ys=n===5?Y5:n===2?[-65,65]:[0], B=[]; ys.forEach((y,i)=>{ B.push(rnode(i,y,o.node?.(i)||{}),rlog(i,y,{ent:S.lg[o.idx?.(i)??i],cells:6,...(o.log?.(i)||{})})); }); return {B,W:rows(ys,{dead:o.dead,flow:o.flow}),ys}; };
  return {id:"raft-log",title:"기록을 같게 맞추기",sub:"지도자가 명령을 기록하고 퍼뜨려서, 모든 노드의 기록을 똑같이 맞춰요.",legend:EX,key:"Raft 로그 복제 AppendEntries 커밋 commit index 팔로워 따라잡기",
    init:()=>({step:0,i:0,lg:[[],[],[],[],[]],n:0,a:2,cm:0,ni:6,el:2,sd:0,cd:0,dead:seq(5,()=>0),tog:0}),
    enter:S=>{ S.i=0; S.n=0; S.a=2; S.cm=0; S.ni=6; S.el=2; S.cd=0; S.dead=seq(5,()=>0); S.sd=0;
      const base=()=>BASE.slice(0,2).map(x=>({...x}));
      S.lg=seq(5,()=>base());
      if(S.step===0) S.lg[0]=BASE.map(x=>({...x}));
      if(S.step===2||S.step===3){ S.lg=seq(5,()=>base()); }
      if(S.step===4){ S.lg[0]=LEAD.map(x=>({...x})); S.lg[1]=LEAD.slice(0,2).map(x=>({...x})); }
      if(S.step===5){ S.lg=seq(5,i=>BASE.slice(0,LENS[i]).map(x=>({...x}))); }
      if(S.step===6){ S.lg=seq(5,()=>base()); } },
    changed:(S,k)=>{ if(k==="tog"){ S.dead[S.tog]^=1; if(S.step===6) settle(S); } },
    acts:{
      cmd:S=>{ const L=S.lg[0]; if(L.length>=6) return; L.push(e(L.length,2,false)); S.sd=0; },
      send:S=>{ if(S.lg[0].length<=2) return; S.lg.forEach((l,i)=>{ if(i) S.lg[i]=S.lg[0].map(x=>({...x})); }); S.sd=1; },
      again:S=>{ const b=()=>BASE.slice(0,2).map(x=>({...x})); S.lg=seq(5,b); S.sd=0; },
      step:S=>{ if(S.el>=5) return; const prev=S.ni-1; if(prev>S.el) S.ni--; else { S.el=5; } },
      redo:S=>{ S.ni=6; S.el=2; },
      cmd7:S=>{ const L=S.lg[0]; if(L.length>=6) return; const up=5-S.dead.reduce((a,b)=>a+b,0); L.push(e(L.length,2,up>=3)); S.lg.forEach((l,i)=>{ if(i&&!S.dead[i]) S.lg[i]=S.lg[0].map(x=>({...x})); }); },
      reset7:S=>{ S.dead=seq(5,()=>0); S.lg=seq(5,()=>BASE.slice(0,2).map(x=>({...x}))); }
    },
    goals:[["기록 칸과 임기",0],["지도자가 퍼뜨리기",1],["과반이 받으면 확정",2],["확정된 것만 실행",3],["뒤처진 노드 따라잡기",4],["확정된 기록은 안 사라져요",5],["노드가 둘 죽으면",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const x=S.lg[0][S.i]; return [["칸",(S.i+1)+"번",0],["임기",x.t+"",1]]; }
      if(s===1) return [["지도자의 기록",S.lg[0].length+"칸",0],["새 칸을 받은 팔로워",(S.lg[0].length>2?S.lg.slice(1).filter(l=>l.length===S.lg[0].length).length:0)+"대",1]];
      if(s===2){ const t=1+S.a; return [["받은 노드",t+" / 5",0],["확정",t>=3?"됐어요":"아직",1]]; }
      if(s===3) return [["확정한 명령",(2+S.cm)+"개",0],["금고 잔액",bal(2+S.cm)+"원",1]];
      if(s===4) return [["다음에 보낼 칸",S.ni+"번",0],["E의 기록",S.el+"칸",S.el===5?0:1]];
      if(s===5){ const c=S.cd, v=1+seq(4,i=>i+1).filter(i=>i!==c+1&&LENS[c+1]>=LENS[i]).length; return [["후보",CAND[c],0],["받은 표",v+"표",1]]; }
      const up=5-S.dead.reduce((a,b)=>a+b,0), L=S.lg[0]; return [["살아 있는 노드",up+" / 5",0],["확정한 명령",L.filter(x=>x.c).length+"개",1],["기다리는 명령",L.filter(x=>!x.c).length+"개",L.some(x=>!x.c)?1:0]]; },
    steps:[
      {n:"기록 칸",k:"직접 해보기",h:"기록은 칸 번호와 임기로 읽어요",
       b:`<p>지도자는 받은 명령을 <b>기록(로그)</b>의 한 칸씩에 적어요. 칸마다 <b>번호</b>와 받은 때의 <b>임기</b>가 붙어요. 칸을 골라 읽어 봐요.</p>`,
       c:S=>{ const x=S.lg[0][S.i]; return ctl(picks("칸","i",["1번","2번","3번","4번"],S.i))+`<p>${S.i+1}번 칸은 임기 <b>${x.t}</b>에 지도자가 받은 명령 <b>${x.v}</b>예요. 한번 적힌 칸은 지우거나 바꾸지 않아요.</p>`; },
       r:`칸 번호와 임기 두 개만 같으면 그 앞의 기록도 모두 같다고 믿을 수 있어요.`,
       scene:S=>{ const r=rowsScene(S,1,{node:()=>({role:"L",text:"지도자"}),log:()=>({hi:S.i})}); return {B:r.B,L:[above(r.B[0],"지도자 A"),above(r.B[1],"기록(로그)",{tone:"mute"}),under(r.B[1],"색깔이 같으면 같은 임기",{tone:"mute"})],W:[]}; }},
      {n:"퍼뜨리기",k:"직접 해보기",h:"지도자가 팔로워에게 기록을 보내요",
       b:`<p>명령이 오면 지도자는 먼저 <b>자기 기록</b>에 적어요. 그다음 팔로워 모두에게 ‘이 칸을 적어요’ 하고 보내요. 두 단추를 차례로 눌러 봐요.</p>`,
       c:S=>{ const n=S.lg[0].length, nxt=CMD[n]; return ctl(act("cmd",nxt?`명령 ${nxt} 받기`:"기록이 가득 찼어요")+act("send","팔로워에게 보내기")+act("again","처음부터",1))+`<p>${S.sd?`팔로워 4대가 모두 ${n}칸을 적었어요. 아직 <b>확정은 아니에요</b>. 다음 단계에서 알아봐요.`:n>2?`${n}번 칸은 지도자에게만 있어요. 이제 팔로워에게 보내요.`:"먼저 명령을 받아 보세요."}</p>`; },
       r:`이 메시지의 이름은 AppendEntries예요. 비어 있으면 심박 신호 역할도 해요.`,
       scene:S=>{ const r=rowsScene(S,5,{node:i=>i?{}:{role:"L",text:"지도자"},flow:i=>S.sd?(i?fl(1,"sun"):fl(0,"sun",2,1.2)):null}); return {B:r.B,L:[above(r.B[0],"지도자 A"),...r.B.filter((b,k)=>k%2===0&&k>0).map((b,k)=>above(b,"팔로워 "+NM[k+1],{tone:"mute"}))],W:r.W}; }},
      {n:"과반 확정",k:"직접 해보기",h:"과반이 받았다고 답하면 확정이에요",
       b:`<p>세 번째 명령 <b>c=3</b>을 보냈어요. 팔로워가 ‘적었어요’ 하고 답한 수를 바꿔 보세요. 지도자 자신도 한 표예요.</p>`,
       c:S=>{ const t=1+S.a; return ctl(range("‘적었어요’ 답한 팔로워","a",S.a,0,4,1,S.a+"대","0대","4대"))+`<p>지도자 1 + 팔로워 ${S.a} = <b>${t}대</b>, 필요한 건 3대예요. ${t>=3?"<b>확정</b>이에요. 이제 이 칸은 절대 되돌리지 않아요.":"아직 <b>확정이 아니에요</b>. 더 답을 기다려요."}</p>`; },
       scene:S=>{ const t=1+S.a, ok=t>=3, mk=i=>{ const l=BASE.slice(0,2).map(x=>({...x})); if(i===0||i<=S.a) l.push(e(2,2,ok)); return l; }, lg=seq(5,mk), r=rowsScene({lg},5,{node:i=>i?(i<=S.a?{text:"적음",m:"green"}:{text:"–"}):{role:"L",text:"지도자"}}); return {B:r.B,L:[above(r.B[0],ok?"확정!":"기다려요",{tone:ok?"ok":"sun"}),above(r.B[2],`받은 노드 ${t}대`,{tone:"mute"})],W:r.W}; }},
      {n:"실행",k:"직접 해보기",h:"확정된 명령만 실행해요",
       b:`<p>기록을 실제 일로 옮기는 걸 <b>실행</b>이라고 해요. 금고에 +100, -30은 확정이에요. 세 번째 +50이 확정되기 전과 후를 비교해 봐요.</p>`,
       c:S=>ctl(picks("+50 명령","cm",["아직 확정 전","확정됐어요"],S.cm))+`<p>${S.cm?"과반이 받아서 확정됐어요. 이제 실행해서 금고 잔액이 <b>"+bal(3)+"원</b>이에요.":"기록에는 있지만 확정 전이라 <b>실행하지 않아요</b>. 금고 잔액은 "+bal(2)+"원 그대로예요."}</p>`,
       r:`확정 전 명령을 실행해 버리면, 지도자가 쓰러진 뒤 그 명령이 사라질 때 되돌릴 수 없어요.`,
       scene:S=>{ const L=[{t:1,v:CASH[0],c:true},{t:1,v:CASH[1],c:true},{t:2,v:CASH[2],c:!!S.cm}], nd=rnode(0,0,{role:"L",text:"지도자"}), lg=rlog(0,0,{ent:L,cells:6,hi:S.cm?2:-1}), m=part("monitor","bal",220,0,{text:bal(2+S.cm)+"원",fs:22}); return {B:[nd,lg,m],L:[above(nd,"지도자 A"),above(lg,"기록",{tone:"mute"}),above(m,"금고 잔액",{tone:S.cm?"ok":"sun"})],W:[{...link(lg,m),flow:S.cm?fl(0,"green"):null}]}; }},
      {n:"따라잡기",k:"직접 해보기",h:"뒤처진 E가 한 칸씩 맞춰요",
       b:`<p>E가 한동안 꺼져 있어서 기록이 <b>2칸</b>뿐이에요. 지도자는 ‘직전 칸이 같나요?’ 하고 물으며 한 칸씩 되돌아가요. 단추를 눌러 봐요.</p>`,
       c:S=>{ const prev=S.ni-1; return ctl(act("step",S.el>=5?"다 맞췄어요":"한 걸음")+act("redo","처음부터",1))+`<p>${S.el>=5?"2번 칸이 같아서 3번 칸부터 E에게 보냈어요. 이제 E도 <b>5칸</b>이에요.":S.ni===6?"E가 돌아왔어요. 지도자는 먼저 ‘5번 칸이 너에게도 있니?’ 하고 물어요.":`E가 “없어요, ${S.el}칸뿐이에요” 하고 답했어요. 한 칸 되돌아가 <b>${prev}번 칸</b>을 물어요.`}</p>`; },
       r:`맞는 칸을 찾으면 그 뒤는 지도자의 기록으로 덮어써요. 팔로워는 지도자와 같아지는 쪽으로만 바뀌어요.`,
       scene:S=>{ const p=S.ni-1, E=LEAD.slice(0,S.el).map(x=>({...x})), lead=rlog(0,-65,{ent:LEAD.map(x=>({...x})),cells:6,hi:S.el>=5?-1:Math.min(4,p-1)}), E1=rlog(1,65,{ent:E,cells:6}), n0=rnode(0,-65,{role:"L",text:"지도자"}), n1=rnode(1,65,{text:"E"}); return {B:[n0,lead,n1,E1],L:[above(n0,"지도자 A"),above(n1,"뒤처진 E",{tone:S.el>=5?"ok":"sun"}),under(lead,S.el>=5?"모두 같아요":`다음에 보낼 칸 ${S.ni}번`,{tone:"mute"})],W:rows([-65,65],{flow:i=>S.el>=5?null:fl(i?1:0,"sun")})}; }},
      {n:"안 사라짐",k:"직접 해보기",h:"기록이 더 긴 후보만 당선돼요",
       b:`<p>지도자 A가 쓰러졌어요. 4번 칸까지 확정이에요. 그런데 D와 E는 3칸뿐이에요. 노드는 <b>자기보다 기록이 짧은 후보</b>에게만 표를 줘요.</p>`,
       c:S=>{ const c=S.cd, v=1+seq(4,i=>i+1).filter(i=>i!==c+1&&LENS[c+1]>=LENS[i]).length; return ctl(picks("후보","cd",CAND,S.cd))+`<p>${CAND[c]}는 ${v}표예요. ${v>=3?"과반이라 <b>당선</b>이에요. 확정된 4번 칸을 가진 채 지도자가 돼요.":"기록이 짧아서 B와 C가 거절해요. <b>당선되지 못해요</b>."}</p>`; },
       r:`확정된 칸은 과반의 노드에 있어요. 과반 두 묶음은 반드시 겹쳐서, 그 노드가 새 지도자를 정해 줘요.`,
       scene:S=>{ const c=S.cd+1, v=1+seq(4,i=>i+1).filter(i=>i!==c&&LENS[c]>=LENS[i]).length, win=v>=3, ys=Y5, B=[]; ys.forEach((y,i)=>{ const dead=i===0, grant=!dead&&i!==c&&LENS[c]>=LENS[i]; B.push(rnode(i,y,dead?{st:"off"}:i===c?{role:win?"L":"C",text:v+"표"}:grant?{text:"찬성",m:"green"}:{text:"거절",st:"busy"}),rlog(i,y,{ent:BASE.slice(0,LENS[i]).map(x=>({...x})),cells:6})); }); return {B,L:[above(B[0],"쓰러진 지도자",{tone:"bad"}),above(B[2*c],win?"새 지도자":"후보",{tone:win?"ok":"sun"})],W:rows(ys,{dead:[1,0,0,0,0]})}; }},
      {n:"둘 죽으면",k:"직접 해보기",h:"노드를 껐다 켜며 명령을 보내요",
       b:`<p>노드를 끄고 켜며 명령을 보내요. 살아 있는 노드가 <b>3대 이상</b>이어야 확정돼요.</p>`,
       c:S=>{ const up=5-S.dead.reduce((a,b)=>a+b,0), L=S.lg[0], n=L.filter(x=>!x.c).length; return ctl(togs("노드 끄고 켜기",S.dead,5,0)+GAP+act("cmd7",L.length>=6?"기록이 가득 찼어요":`명령 ${CMD[L.length]} 보내기`)+act("reset7","처음부터",1))+`<p>살아 있는 노드 ${up}대. ${up>=3?"확정할 수 있어요.":`과반이 안 돼서 새 명령 <b>${n}개</b>가 멈춰 있어요.`}${up>=3&&n===0?" 켜면 빠진 칸을 따라잡아요.":""}</p>`; },
       r:`5대면 둘까지 죽어도 돼요. 셋이 죽으면 새 쓰기는 멈춰요.`,
       scene:S=>{ const up=5-S.dead.reduce((a,b)=>a+b,0), r=rowsScene(S,5,{dead:S.dead,node:i=>S.dead[i]?{st:"off",...(i?{hit:["tog",i]}:{})}:i?{text:"켜짐",m:"green",hit:["tog",i]}:{role:"L",text:"지도자"}}); return {B:r.B,L:[above(r.B[0],"지도자 A"),above(r.B[8],up>=3?"과반이 있어요":"과반이 없어요",{tone:up>=3?"ok":"bad"})],W:r.W}; }}
    ]};
})();

const SPLIT=(()=>{
  const {NM,node,bus,fl,rnode,rlog,rows}=ART.distsys3Node.kit;
  const CMD=["a=1","b=2","c=3","d=5","b=6","e=7"], LEFTS=[2,1,3], SPL=["2 : 3","1 : 4","3 : 2"];
  const en=(i,t,c=true)=>({t,v:CMD[i],c});
  const NAMES=[["Paxos","오래된 합의 방식이에요. 정확하지만 만들기 어렵다는 평이 많아요."],["Raft","이해하기 쉽게 설계했어요. etcd나 Consul 같은 도구가 예로 있어요."],["ZAB","ZooKeeper가 쓰는 방식이에요. 순서를 지켜 퍼뜨리는 데 맞아요."],["비잔틴 계열","거짓말하는 노드까지 견뎌요. 그만큼 노드가 더 필요해요."]];
  // 팔로워 4대가 150~300ms에서 고른 기다림. 가장 빠른 노드가 표를 모으는 데 20ms가 더 걸린다고 봐요.
  const TO=(()=>{ const r=rng(500); return seq(4,()=>Math.round(150+r()*150)); })(), MIN=Math.min(...TO), WHO=TO.indexOf(MIN)+1, ELECT=MIN+20;
  const fence=S=>{ const arr=S.ord?[["old",3],["new",4]]:[["new",4],["old",3]]; let max=0, val="–"; const rej=[]; arr.forEach(([v,t])=>{ if(S.rule&&t<max) rej.push(v); else { val=v; max=Math.max(max,t); } }); return {val,rej}; };
  const lease=S=>{ const d=S.dr/100, end=S.T*(S.fr?.9:1)/(1-d); return {end,ov:Math.max(0,end-S.T)}; };
  return {id:"split-brain",title:"두 지도자가 생기면",sub:"끊긴 사이에 지도자가 둘로 보여도, 과반과 임기 번호가 하나만 인정받게 해요.",legend:EX,key:"스플릿 브레인 split brain 분할 임기 fencing token 리스 lease Paxos Raft ZAB",
    init:()=>({step:0,cut:1,sp:0,pl:0,cl:0,cr:0,nr:0,heal:0,p:100,ord:0,rule:0,T:5,dr:3,fr:0,nm:1,f:1}),
    enter:S=>{ S.cut=S.step===0?1:S.cut; S.pl=S.cl=S.cr=S.nr=0; S.heal=0; },
    acts:{wl:S=>{ if(S.cl+S.pl>=4) return; if(LEFTS[S.sp]>=3) S.cl++; else S.pl++; }, wr:S=>{ if(5-LEFTS[S.sp]>=3){ if(S.cr<4) S.cr++; } else S.nr++; }, reset:S=>{ S.pl=S.cl=S.cr=S.nr=0; }},
    goals:[["갈라져 지도자가 둘로 보여요",0],["과반이 없는 쪽은 못 써요",1],["합쳐질 때 낮은 임기가 물러나요",2],["지도자가 모르는 순간",3],["번호표로 낡은 쓰기 막기",4],["리스 시간 계산",5],["합의 방식의 이름들",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["지도자",S.cut?"둘 (임기 3, 4)":"하나 (임기 3)",1]];
      if(s===1) return [["확정한 쓰기",(S.cl+S.cr)+"개",0],["멈춘 쓰기",(S.pl+S.nr)+"개",S.pl+S.nr?1:0]];
      if(s===2) return [["지도자",S.heal?"C 하나":"A와 C 둘",1],["A의 확정 전 칸",S.heal?"지움":"1칸",0]];
      if(s===3) return [["멈춘 시간",S.p+"ms",0],["새 지도자",S.p>=ELECT?"있어요 (임기 4)":"아직 없어요",1]];
      if(s===4){ const f=fence(S); return [["저장된 값",f.val==="new"?"새 값":"옛 값",1],["거절한 쓰기",f.rej.length+"개",0]]; }
      if(s===5){ const l=lease(S); return [["겹치는 시간",l.ov.toFixed(2)+"초",l.ov?1:0],["지도자 없는 시간(최대)",S.T+"초",0]]; }
      return [["이름",NAMES[S.nm][0],0],["필요한 노드",`${2*S.f+1}대 · ${3*S.f+1}대`,1]]; },
    steps:[
      {n:"두 지도자",k:"직접 해보기",h:"끊기면 지도자가 둘로 보여요",
       b:`<p>임기 3의 지도자 A가 있는 5대예요. 네트워크를 끊으면 A는 B하고만 연결돼요. 오른쪽 3대는 A가 사라졌다고 보고 <b>새 지도자</b>를 뽑아요.</p>`,
       c:S=>ctl(picks("네트워크","cut",["이어져 있어요","끊겼어요"],S.cut))+`<p>${S.cut?"<b>지도자가 둘</b>이에요. 왼쪽 A는 임기 3, 오른쪽 C는 임기 4예요. 오른쪽은 3대라서 과반이 돼요.":"지도자 A 하나가 5대를 모두 이끌어요."}</p>`,
       r:`A는 끊긴 줄 모르고 자기가 지도자라고 믿어요. 심박에 답이 없어도 잠깐은 ‘느린가 보다’ 해요.`,
       scene:S=>{ const t=bus(5,{left:2,cut:S.cut,flow:i=>S.cut?(i===0?fl(0,"sun"):i===2?fl(0,"acc"):null):i===0?fl(0,"sun"):fl(1,"sun")}), B=seq(5,i=>i===0?node(0,5,{role:"L",text:"T3"}):i===2&&S.cut?node(2,5,{role:"L",text:"T4"}):node(i,5,{text:S.cut&&i>2?"T4":"T3"}));
         return {B:[...t.B,...B],L:[above(B[0],S.cut?"옛 지도자":"지도자",{tone:S.cut?"bad":"ok"}),...(S.cut?[above(B[2],"새 지도자",{tone:"ok"}),under(B[1],"2대",{tone:"mute"}),under(B[3],"3대",{tone:"mute"})]:[])],W:t.W}; }},
      {n:"과반 없음",k:"직접 해보기",h:"과반이 없는 쪽은 확정하지 못해요",
       b:`<p>끊긴 두 쪽에 쓰기를 보내 봐요. 모양에 따라 <b>어느 쪽이 확정</b>하는지 달라요.</p>`,
       c:S=>{ const L=LEFTS[S.sp], R=5-L; return ctl(picks("갈라지는 모양","sp",SPL,S.sp)+GAP+act("wl","왼쪽에 쓰기")+act("wr","오른쪽에 쓰기")+act("reset","처음부터",1))+`<p>왼쪽 ${L}대는 ${L>=3?"과반이라 확정돼요":"<b>과반이 아니라서 확정 못 해요</b>"}. 오른쪽 ${R}대는 ${R>=3?"새 지도자를 뽑아 확정해요":"지도자를 못 뽑아 <b>쓸 수 없어요</b>"}.</p>`; },
       scene:S=>{ const L=LEFTS[S.sp], R=5-L, t=bus(5,{left:L,cut:1}), B=seq(5,i=>i<L?(i===0?node(0,5,{role:"L",text:"T3",st:L>=3?"ok":"busy"}):node(i,5,{text:"T3"})):(R>=3?(i===L?node(i,5,{role:"L",text:"T4"}):node(i,5,{text:"T4"})):node(i,5,{role:"C",text:"선거",st:"busy"})));
         const base=[en(0,1),en(1,1)], left=base.concat(seq(S.cl,i=>en(2+i,3,true)),seq(S.pl,i=>en(2+S.cl+i,3,false))), right=base.concat(seq(S.cr,i=>en(2+i,4,true))), lgL=part("distsys3Log","lgL",-170,200,{w:300,cells:6,ent:left}), lgR=part("distsys3Log","lgR",170,200,{w:300,cells:6,ent:R>=3?right:base});
         return {B:[...t.B,...B,lgL,lgR],L:[above(B[0],L>=3?"지도자 A":"A (과반 없음)",{tone:L>=3?"ok":"bad"}),above(B[4],R>=3?"새 지도자 있음":"지도자 없음",{tone:R>=3?"ok":"bad"}),under(lgL,"왼쪽 기록",{tone:"mute"}),under(lgR,R>=3?"오른쪽 기록":"오른쪽은 받을 수 없어요",{tone:"mute"})],W:t.W}; }},
      {n:"합칠 때",k:"직접 해보기",h:"다시 이어지면 낮은 임기가 물러나요",
       b:`<p>끊긴 동안 A는 확정 못 한 <b>d=5</b>를, C는 확정한 <b>b=6</b>을 4번 칸에 적었어요. 네트워크를 이어 보세요.</p>`,
       c:S=>ctl(picks("네트워크","heal",["끊겨 있어요","이어졌어요"],S.heal))+`<p>${S.heal?"A는 C의 임기 4가 더 크다는 걸 알고 <b>물러나요</b>. 확정 안 된 d=5는 지우고 C의 기록을 따라 적어요.":"A의 4번 칸은 과반이 받지 않아 확정이 아니에요. C의 4번 칸은 확정이에요."}</p>`,
       r:`지워진 d=5는 과반이 받은 적이 없어요. 손님에게는 성공이라고 알린 적도 없으니 약속을 어기지 않아요.`,
       scene:S=>{ const P3=[en(0,1),en(1,1),en(2,3)], A=S.heal?P3.concat([{t:4,v:"b=6",c:true}]):P3.concat([{t:3,v:"d=5",c:false}]), C=P3.concat([{t:4,v:"b=6",c:true}]), ys=[-65,65], W=rows(ys,{flow:i=>S.heal?(i?fl(0,"acc"):fl(1,"acc")):null}); if(!S.heal) W[W.length-1]={...W[W.length-1],tone:"cut"};
         const nA=rnode(0,-65,S.heal?{text:"T4"}:{role:"L",text:"T3",st:"busy"}), nC=rnode(1,65,{role:"L",text:"T4"}); return {B:[nA,rlog(0,-65,{ent:A,cells:6,hi:3}),nC,rlog(1,65,{ent:C,cells:6,hi:3})],L:[above(nA,S.heal?"A는 팔로워":"옛 지도자 A",{tone:S.heal?"ok":"bad"}),above(nC,"새 지도자 C",{tone:"ok"})],W}; }},
      {n:"잠깐 멈춤",k:"직접 해보기",h:"지도자가 모르는 새 지도자가 생겨요",legend:"기다림 150~300ms 중 가장 짧은 값을 쓴 예시 모의예요.",
       b:`<p>A가 갑자기 잠깐 멈췄어요. 느린 디스크나 프로그램 청소 때문에 생길 수 있어요. 멈춘 시간을 늘려서 <b>새 지도자</b>가 나오는 때를 찾아봐요.</p>`,
       c:S=>ctl(range("A가 멈춘 시간","p",S.p,0,600,20,S.p+"ms","잠깐","0.6초"))+`<p>${S.p<MIN?`다른 노드가 알아채기 전(${MIN}ms)에 돌아왔어요. 아무 일도 없어요.`:S.p<ELECT?"선거가 한창이에요. 곧 새 지도자가 나와요.":`<b>${NM[WHO]}가 새 지도자(임기 4)</b>가 됐어요. A는 깨어나서도 자기가 지도자인 줄 알아요. 그 순간 쓰기가 오면 위험해요.`}</p>`,
       r:`멈추는 건 서버 고장만이 아니에요. 프로그램이 스스로 멈춘 줄 모르는 일도 실제로 있어요.`,
       scene:S=>{ const up=S.p>=ELECT, mid=S.p>=MIN&&!up, t=bus(5,{flow:()=>null}), B=seq(5,i=>i===0?node(0,5,up?{role:"L",text:"T3",st:"bad"}:{role:"L",text:S.p+"ms",st:"busy"}):i===WHO?node(i,5,up?{role:"L",text:"T4"}:mid?{role:"C",text:"선거"}:{text:"T3"}):node(i,5,{text:up?"T4":"T3"})), ck=part("clock","ck",-280,-215,{t:Math.max(.02,Math.min(1,S.p/600)),w:70,d:70,h:84,st:up?"bad":""});
         return {B:[...t.B,...B,ck],L:[above(B[0],up?"깨어난 A":"멈춘 A",{tone:up?"bad":"mute"}),...(up?[above(B[WHO],"새 지도자",{tone:"ok"})]:[]),under(ck,`${S.p}ms`,{tone:"mute"})],W:t.W}; }},
      {n:"번호표",k:"직접 해보기",h:"저장소가 낡은 번호표를 거절해요",
       b:`<p>옛 지도자 A(번호표 3)와 새 지도자 C(번호표 4)가 같은 저장소에 값을 써요. 도착 순서와 저장소의 규칙을 바꿔 보세요.</p>`,
       c:S=>{ const f=fence(S); return ctl(picks("먼저 도착하는 쓰기","ord",["새 지도자 C","옛 지도자 A"],S.ord)+GAP+picks("저장소 규칙","rule",["그냥 받아요","번호표를 확인해요"],S.rule))+`<p>${!S.rule?(f.val==="old"?"<b>낡은 값이 새 값을 덮어썼어요.</b> 나중에 온 쓰기가 이겼기 때문이에요.":"이번엔 순서가 맞아서 괜찮아요. 순서가 바뀌면 낡은 값이 이겨요."):(f.rej.length?"저장소가 ‘번호표 3은 이미 본 4보다 작아요’ 하고 <b>A의 쓰기를 거절</b>해요.":"A의 쓰기를 받았다가 곧 C의 값이 덮어요. 마지막 값은 새 값이에요.")}</p>`; },
       r:`이런 번호표를 펜싱 토큰이라고 해요. Raft의 임기 번호를 그대로 쓰는 경우가 많아요.`,
       scene:S=>{ const f=fence(S), a=part("distsys3Node","a",-260,-110,{role:"L",text:"T3",st:"busy"}), c=part("distsys3Node","c",-260,110,{role:"L",text:"T4"}), db=part("db","db",120,0,{text:f.val==="new"?"새 값":f.val==="old"?"옛 값":"–",fs:20,m:f.val==="old"?"bad":"violet",st:f.val==="old"?"bad":"ok"}), rejA=f.rej.includes("old"), rejC=f.rej.includes("new");
         return {B:[a,c,db],L:[above(a,"옛 지도자 · 번호표 3",{tone:"bad"}),above(c,"새 지도자 · 번호표 4",{tone:"ok"}),under(db,f.rej.length?"낡은 쓰기를 거절했어요":"저장소",{tone:f.rej.length?"ok":"mute"})],W:[{...link(a,db,{turn:"x"}),flow:fl(0,rejA?"bad":"sun"),tone:rejA?"cut":"road"},{...link(c,db,{turn:"x"}),flow:fl(0,rejC?"bad":"green"),tone:rejC?"cut":"road"}]}; }},
      {n:"리스",k:"직접 해보기",h:"임차 시간으로 겹침을 막아요",legend:"시계가 느려지는 비율을 예시로 정해 계산했어요.",
       b:`<p>지도자는 <b>임차 시간(리스)</b> 동안만 지도자예요. 시계가 느리면 더 오래 믿어서 새 지도자와 겹쳐요.</p>`,
       c:S=>{ const l=lease(S); return ctl(range("리스 길이","T",S.T,1,10,1,S.T+"초","1초","10초")+range("시계가 느린 정도","dr",S.dr,0,10,1,S.dr+"%","정확","10% 느림")+GAP+picks("믿는 리스","fr",["전부","90%만"],S.fr))+`<p>${l.ov>0?`지도자는 ${l.end.toFixed(2)}초까지 믿어서 <b>${l.ov.toFixed(2)}초</b> 겹쳐요.`:`${l.end.toFixed(2)}초에 먼저 물러나서 <b>겹치지 않아요</b>.`}</p>`; },
       scene:S=>{ const l=lease(S), a=part("bar","a",-110,0,{h:6+S.T*17,m:"sun",grow:1}), b=part("bar","b",110,0,{h:6+l.end*17,m:l.ov>0?"bad":"green",grow:1});
         return {B:[a,b],L:[above(a,`다른 노드가 기다려요 ${S.T}초`,{tone:"sun"}),above(b,`지도자가 믿어요 ${l.end.toFixed(1)}초`,{tone:l.ov>0?"bad":"ok"})],V:[[0,0,215]]}; }},
      {n:"이름들",k:"직접 해보기",h:"합의 방식에는 이름이 여럿이에요",
       b:`<p>합의 방식은 Raft 말고도 여럿이에요. 이름을 눌러 보고 견딜 노드 수 <b>f</b>를 옮겨 봐요.</p>`,
       c:S=>ctl(picks("이름","nm",NAMES.map(v=>v[0]),S.nm)+GAP+range("견딜 노드 수 f","f",S.f,1,3,1,S.f+"대","1대","3대"))+`<p>${NAMES[S.nm][1]}</p><p>고장만 견디면 <b>${2*S.f+1}대</b>, 거짓말까지는 <b>${3*S.f+1}대</b>가 필요해요.</p>`,
       scene:S=>{ const a=part("bar","a",-110,0,{h:6+(2*S.f+1)*22,m:"acc",grow:1}), b=part("bar","b",110,0,{h:6+(3*S.f+1)*22,m:"violet",grow:1});
         return {B:[a,b],L:[above(a,`고장만 ${2*S.f+1}대`,{tone:"sun"}),above(b,`거짓말까지 ${3*S.f+1}대`,{tone:"sun"}),under(a,"Paxos · Raft · ZAB",{tone:"mute"}),under(b,"비잔틴 계열",{tone:"mute"})],V:[[0,0,215]]}; }}
    ]};
})();
