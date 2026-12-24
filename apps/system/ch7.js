"use strict";
/* ═════════ 7장 나누고 내보내기 ═════════ */
// 글자판: rows=["글", ["왼쪽","오른쪽"], …], mark={줄:"ok|bad|sun|off"}
ART.c7board=(w,d,h,o)=>{ const n=o.rows.length, t=o.title?22:0, g=(h-t-8)/n, F={ok:"#cfeeda",bad:"#f6cfc6",sun:"#fbe3b0",off:"#d9dee5"}, s0=o.fs||13;
  const put=(q,x,z,s,c,a)=>{ const p=P(x,d,z); return `<text class="w" transform="matrix(${PLANE.F.map(v=>v.toFixed(4)).join(" ")} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" font-size="${s}" style="fill:${c};text-anchor:${a}">${esc(q)}</text>`; };
  let s=cube(0,0,0,w,d,h,MAT[o.m||"white"]); if(t) s+=onF(3,h-t-2,w-6,t,d,"#35445f")+put(o.title,w/2,h-t/2-2,12.5,"#fff","middle");
  o.rows.forEach((r,i)=>{ const z=h-t-4-(i+1)*g, k=o.mark?.[i]; s+=onF(6,z+1.5,w-12,g-3,d,F[k]||"#eef3f8",'class="k"'); const c=k==="off"?"#8792a1":"#1c2940"; if(Array.isArray(r)) s+=put(r[0],13,z+g/2,s0,c,"start")+put(r[1],w-13,z+g/2,s0,c,"end"); else s+=put(r,w/2,z+g/2,s0,c,"middle"); });
  return s; };
SIZE.c7board=[150,16,110];
// 문: 길을 가로질러 서요. open이면 막대가 올라가요
ART.c7gate=(w,d,h,o)=>{ const m=MAT[o.m||(o.open?"green":"bad")], p=MAT.steel, a=d*.12; let s=cube(0,0,0,w,10,h*.62,p);
  s+=o.open?cube(w*.25,6,h*.36,w*.5,8,h*.5,m):cube(w*.25,10,h*.3,w*.5,d-20,9,m)+cube(w*.25,d*.36,h*.3+.5,w*.5+1,d*.16,8,MAT.white);
  s+=cube(0,d-10,0,w,10,h*.62,p)+cube(0,0,h*.62,w,d,h*.38,MAT.navy); if(o.icon) s+=ico(o.icon,"R",w,d/2,h*.81,h*.3,o.open?"#9ff0b5":"#ffb3a5",2.6); return s; };
SIZE.c7gate=[18,96,110];

const MICRO=(()=>{
  const FN=["장바구니","주문서","결제","환불","재고","입고"], CALL=[[0,1,9],[2,3,8],[4,5,8],[1,2,2],[1,4,3],[3,4,1]], AB=["가","나","다"];
  const cross=g=>CALL.reduce((a,[x,y,n])=>a+(g[x]===g[y]?0:n),0), between2=(g,a,b)=>CALL.reduce((s,[x,y,n])=>s+((g[x]===a&&g[y]===b)||(g[x]===b&&g[y]===a)?n:0),0);
  const bad=n=>1-Math.pow(.98,n), up=k=>Math.pow(.999,k), slow=k=>1-Math.pow(.99,k), lat=(k,par)=>par?10*seq(k,i=>1/(i+1)).reduce((a,b)=>a+b):10*k, down=k=>{ const m=43200*(1-up(k)); return m>=60?num1(Math.round(m/6)/10)+"시간":Math.round(m)+"분"; };
  const srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o});
  const WHEN=[
    ["다섯 명이 만드는 새 서비스","나누지 마요","무엇이 잘될지 모르는 때예요. 한 덩어리로 빨리 고치는 편이 나아요."],
    ["여섯 팀이 서로 기다려요","나눠요","배포 순서를 기다리느라 일이 밀려요. <b>팀의 경계</b>를 따라 나누면 각자 내보낼 수 있어요."],
    ["사진 처리만 유독 바빠요","그것만 떼요","전부 나눌 필요는 없어요. <b>바쁜 한 조각</b>만 떼어 여러 대로 늘려요."],
    ["업무 경계가 아직 흔들려요","안에서 먼저 나눠요","프로그램은 하나로 두고 <b>안쪽 칸막이</b>만 세워요."]];
  return {id:"micro",title:"하나로, 나눠서",sub:"프로그램을 여러 조각으로 나누면 무엇을 얻고 무엇을 치를까요?",legend:SIM,key:"모놀리식 마이크로서비스 MSA 분산 모놀리스 콘웨이의 법칙 스트랭글러 경계",
    init:()=>({step:0,n:20,g:[0,1,2,0,1,2],f:0,to:0,k:4,par:0,own:0,fix:0,way:0,off:0,okN:0,no:0,q:0,w:0,share:10}),
    enter:S=>{ S.fix=S.off=S.okN=S.no=S.q=0; S.to=S.g[S.f]; },
    changed:(S,k)=>{ if(k==="to"){ S.g=[...S.g]; S.g[S.f]=S.to; } if(k==="f") S.to=S.g[S.f]; if(k==="way") S.okN=S.no=S.q=S.off=0; if(k==="own") S.fix=0; },
    acts:{fix:S=>{ S.fix=S.fix?0:1; }, order:S=>{ if(S.off&&!S.way) S.no++; else{ S.okN++; if(S.off) S.q++; } }, off:S=>{ S.off=S.off?0:1; if(!S.off) S.q=0; }},
    goals:[["한 덩어리의 좋은 점과 불편",1],["업무 경계로 묶기",2],["나누면 치르는 값",3],["데이터도 나누기",4],["나눌 때와 옮기는 법",7]],
    hud:S=>[
      ()=>[["프로그램","1개",0],["서로 부르는 시간","거의 0",1]],
      ()=>[["오늘 나갈 변경",S.n+"개",0],["말썽이 섞일 확률",pct(bad(S.n)),1]],
      ()=>[["서비스",new Set(S.g).size+"개",0],["서비스끼리 부르는 횟수",cross(S.g)+"번",1]],
      ()=>[["평균 응답",ms(lat(S.k,S.par)),0],["모두 멀쩡할 확률",(up(S.k)*100).toFixed(1)+"%",1],["한 달에 막히는 시간",down(S.k),1]],
      ()=>[["데이터 창고",S.own?"3개":"1개",0],["깨진 서비스",S.fix&&!S.own?"2개":"0개",1]],
      ()=>[["성공한 주문",S.okN+"건",0],["실패한 주문",S.no+"건",1],["밀린 알림",S.q+"통",0]],
      ()=>[["고른 답",WHEN[S.w][1],1]],
      ()=>[["옛 프로그램",num(1000-S.share*10)+"번",0],["새 결제 서비스",num(S.share*10)+"번",1]]][S.step](),
    steps:[
      {n:"한 덩어리",k:"개념",h:"모든 기능이 한집에 살아요",legend:EX,
       b:`<p>주문, 결제, 재고, 알림이 <b>프로그램 하나</b>에 들어 있어요. 이런 모양을 <b>모놀리식</b>이라고 해요.</p><table class="calc"><tr><td><b>부르기</b></td><td>옆방에 말하듯 바로 돼요</td></tr><tr><td><b>저장하기</b></td><td>한 창고라 한 번에 묶어요</td></tr><tr><td><b>내보내기</b></td><td>하나만 올리면 끝나요</td></tr></table>`,
       r:`작은 서비스는 대개 이 모양으로 시작해요. 만들기도, 문제를 찾기도 쉬워요.`,
       scene:()=>{ const c=part("crowd","cr",-300,0,{w:120,d:100,n:6}), p=part("pad","home",-20,0,{w:230,d:190,h:14}), v=["주문","결제","재고","알림"].map((t,i)=>part("pack","m"+i,-72+(i%2)*104,-46+Math.floor(i/2)*92,{z:14,w:84,d:70,h:58,text:t,fs:20,m:["acc","sun","green","violet"][i]})), d=part("db","db",240,0); return {B:[c,p,...v,d],L:[under(c,"손님"),under(p,"프로그램 하나"),under(d,"창고 하나")],W:[{...link(c,p),flow:go2(1.6)},{...link(p,d),flow:go2(1.4,"acc")}]}; }},
      {n:"커질 때",k:"직접 해보기",h:"한 명의 실수가 모두를 붙잡아요",
       b:`<p>사람이 늘면 하루의 변경이 <b>한 묶음으로</b> 나가요. 변경 하나가 말썽일 확률이 2%라면, 묶음에 말썽이 섞일 확률은 얼마일까요?</p>`,
       c:S=>ctl(range("만드는 사람 (한 명이 변경 하나)","n",S.n,5,100,5,S.n+"명","5명","100명"))+`<p>1 − 0.98<sup>${S.n}</sup> = <b>${pct(bad(S.n))}</b></p><p>${bad(S.n)>.5?"이틀에 하루꼴보다 자주 막혀요. 말썽을 뺄 때까지 멀쩡한 변경도 함께 기다려요.":"아직은 한 묶음으로 내보내도 할 만해요. 사람을 더 늘려 보세요."}</p>`,
       r:`큰 덩어리는 시험도 오래 걸리고, 바쁜 기능 하나 때문에 전체를 통째로 늘려야 해요.`,
       scene:S=>{ const c=part("crowd","cr",-290,0,{w:150,d:130,n:Math.round(S.n/2.5)}), b=part("belt","bl",-40,0,{w:240}), m=Math.min(5,Math.ceil(S.n/20)), hot=bad(S.n)>.5, v=seq(m,i=>part("pack","v"+i,-130+i*46,0,{z:34,m:hot&&i===m-1?"bad":"card",text:hot&&i===m-1?"!":""})), s=part("server","app",210,0,{w:110,d:90,h:150,m:"acc",st:hot?"busy":"ok"}); return {B:[c,b,...v,s],L:[under(c,S.n+"명"),under(b,"오늘 나갈 묶음"),above(s,hot?"자주 막혀요":"내보낼 만해요",{tone:hot?"bad":"ok"})],W:[link(c,b),link(b,s)]}; }},
      {n:"경계 긋기",k:"직접 해보기",h:"자주 부르는 것끼리 묶어요",
       b:`<p>기능 여섯 개를 서비스 셋에 담아 보세요. 다른 서비스를 부르면 <b>네트워크</b>를 건너니, 부르는 횟수를 줄여요.</p>`,
       c:S=>{ const n=cross(S.g), u=new Set(S.g).size; return ctl(picks("옮길 기능","f",FN,S.f)+GAP+picks("어느 서비스로?","to",AB,S.g[S.f]))+`<p>${u===1?"부를 일은 없어졌지만 <b>다시 한 덩어리</b>가 됐어요.":u===3&&n<=6?"좋아요! 자주 부르는 짝끼리 묶여 <b>업무마다 하나</b>예요.":n<=6?`${n}번뿐이지만 한쪽이 커졌어요. 셋으로도 나눠 볼까요?`:`${n}번이나 건너다녀요. 비슷한 업무끼리 모아 보세요.`}</p>`; },
       r:`업무로 그은 경계를 바운디드 컨텍스트라고 해요.`,
       scene:S=>{ const X=[-215,0,215], pads=X.map((x,i)=>part("pad","pd"+i,x,0,{w:150,d:150})), cnt=[0,0,0], B=FN.map((t,i)=>{ const s=S.g[i], k=cnt[s]++; return part("pack","fn"+i,X[s]-34+(k%2)*68,-46+Math.floor(k/2)*46,{z:10,w:62,d:36,h:32,text:t,fs:13,m:["acc","acc","sun","sun","green","green"][i],hit:["f",i],...(i===S.f?{h:46}:{})}); }), L=pads.map((p,i)=>under(p,"서비스 "+AB[i])), W=[]; for(const [a,b,k] of [[0,1,0],[1,2,0],[0,2,1]]){ const n=between2(S.g,a,b); if(!n) continue; const t=n>7?"bad":"sun", p=k?[[X[0],-84,2],[X[0],-130,2],[X[2],-130,2],[X[2],-84,2]]:[[X[a]+84,0,2],[X[b]-84,0,2]]; W.push({p,tone:"road",flow:go2(k?2.4:.9,t,n>7?3:1)}); L.push({id:"n"+a+b,x:k?0:(X[a]+X[b])/2,y:k?-130:0,z:0,dy:k?-6:-34,text:n+"번",tone:n>7?"bad":"sun"}); } return {B:[...pads,...B],L,W,V:[[0,-150,40]]}; }},
      {n:"늘어난 값",k:"직접 해보기",h:"부를 때마다 느려지고 약해져요",
       b:`<p>요청 하나가 서비스 여러 개를 거쳐요. 하나가 평균 10ms 걸리고, 99.9%의 시간 동안 멀쩡하고, <b>모두 답해야</b> 한다고 계산했어요.</p>`,
       c:S=>ctl(range("거치는 서비스","k",S.k,1,12,1,S.k+"개","1개","12개")+picks("부르는 방법","par",["차례로","한꺼번에"],S.par))+`<p>0.999<sup>${S.k}</sup> = <b>${(up(S.k)*100).toFixed(1)}%</b>. ${S.k===1?"하나뿐이라 부르는 방법은 상관없어요.":S.par?`한꺼번에 불러도 <b>가장 느린 답</b>을 기다려요. ${pct(slow(S.k))}의 요청은 느린 1%를 만나요.`:`${ms(10)}가 ${S.k}번 쌓여요. 순서가 없는 일은 한꺼번에 불러 보세요.`}</p>`,
       r:`그래서 꼭 필요하지 않은 답은 없어도 넘어가게 만들어요.`,
       scene:S=>{ const me=part("laptop","me",-300,0,{w:96,d:72,h:74}), v=seq(S.k,i=>{ const r=Math.floor(i/4), c=r%2&&!S.par?3-i%4:i%4; return part("server","m"+i,-110+c*112,(r-(Math.ceil(S.k/4)-1)/2)*120,{w:56,d:50,h:58,n:3,m:["acc","navy","violet"][r]}); }), W=S.par?v.filter((_,i)=>i%4===0).map(b=>({...link(me,b,{at:-190}),flow:go2(1.2,"sun",1)})).concat(v.filter((_,i)=>i%4).map((b,i)=>{ const a=v[v.indexOf(b)-1]; return link(a,b); })):[{...link(me,v[0],{at:-190}),flow:go2(1.2,"sun",1)},...v.slice(1).map((b,i)=>({...link(v[i],b),flow:go2(1.2,"sun",1)}))]; return {B:[me,...v],L:[under(me,"요청 하나"),above(v[0],S.par?"동시에 출발":"첫 번째",{tone:"sun"}),...(S.k>1?[under(v.at(-1),S.par?"가장 느린 답까지":`${S.k}번째`)]:[])],W,V:[[260,-120,60],[260,150,0]]}; }},
      {n:"데이터 나누기",k:"직접 해보기",h:"창고를 함께 쓰면 덜 나눈 거예요",legend:EX,
       b:`<p>프로그램은 셋으로 나눴는데 창고는 어떻게 할까요? 재고 팀이 <b>표의 칸 이름</b>을 바꿔 보게 해요.</p>`,
       c:S=>ctl(picks("창고","own",["하나를 함께","저마다 따로"],S.own)+GAP+act("fix",S.fix?"되돌리기":"재고 표 고치기"))+`<p>${S.own?(S.fix?"재고 서비스만 고치면 끝나요. 다른 팀은 바뀐 줄도 몰라요.":"남의 창고는 직접 열지 않고, <b>그 서비스에 물어봐요.</b>"):S.fix?"같은 표를 읽던 주문과 결제가 <b>함께 깨졌어요.</b> 세 팀이 날을 맞춰야 해요.":"편해 보이지만, 표를 고치면 누가 깨질지 알 수 없어요."}</p>`,
       r:`따로 두면 여러 표를 한 번에 묶어 보기가 어려워져요. 필요한 값은 미리 받아 적어 두기도 해요.`,
       scene:S=>{ const N=["주문","결제","재고"], v=N.map((t,i)=>srv("s"+i,(i-1)*200,-90,{st:S.fix&&!S.own&&i<2?"bad":"ok"})), d=S.own?N.map((_,i)=>part("db","d"+i,(i-1)*200,110,{w:80,d:80,h:70,m:i===2&&S.fix?"sun":"violet"})):[part("db","d2",0,110,{w:116,d:116,h:92,m:S.fix?"sun":"violet"})]; return {B:[...v,...d],L:[...v.map((b,i)=>above(b,S.fix&&!S.own&&i<2?"칸을 못 찾아요":N[i],{tone:S.fix&&!S.own&&i<2?"bad":"mute"})),under(d.at(-1),S.fix?"재고 표가 바뀜":S.own?"재고 창고":"함께 쓰는 창고",{tone:S.fix?"sun":"mute"})],W:v.map((b,i)=>({...(S.own?link(b,d[i]):link(b,d[0],{turn:"y"})),flow:S.fix&&!S.own&&i<2?null:go2(1.5,"acc",1),tone:S.fix&&!S.own&&i<2?"cut":"road"}))}; }},
      {n:"엉킨 덩어리",k:"직접 해보기",h:"나눴는데도 함께 쓰러져요",legend:EX,
       b:`<p>주문이 끝나려면 알림까지 가야 할까요? 알림 서비스를 끄고 주문해 보세요.</p>`,
       c:S=>ctl(picks("알림을 부르는 방법","way",["답을 기다리기","쪽지만 남기기"],S.way)+GAP+act("order","주문하기")+act("off",S.off?"알림 다시 켜기":"알림 끄기",1))+`<p>${S.way?(S.off?`주문은 그대로 돼요. 알림은 ${S.q?`${S.q}통이 줄에서 기다려요.`:"쪽지로 쌓일 거예요."}`:"쪽지를 남기고 바로 다음 손님을 받아요."):S.off?"알림이 없다고 <b>주문까지 실패해요.</b> 꼭 기다려야 했을까요?":"지금은 잘되지만, 알림의 고장이 주문의 고장이 돼요."}</p>`,
       r:`늘 함께 고치고 함께 멈추면 분산 모놀리스예요. 나눈 값만 치르고 얻는 게 없어요.`,
       scene:S=>{ const me=part("laptop","me",-300,0,{w:96,d:72,h:74,ui:S.off&&!S.way&&S.no?"err":"web"}), a=srv("s0",-120,0,{st:S.off&&!S.way?"busy":"ok"}), n=srv("s3",260,0,{st:S.off?"off":"ok"}), b=S.way?[part("belt","bl",70,0,{w:200}),...seq(Math.min(4,S.q),i=>part("mail","ml"+i,140-i*46,0,{z:34,m:"sun"}))]:[]; return {B:[me,a,...b,n],L:[under(me,"손님"),above(a,"주문"),above(n,S.off?"멈춤":"알림",{tone:S.off?"bad":"mute"}),...(S.way?[under(b[0],S.q>4?`쪽지 ${S.q}통`:"쪽지가 쌓이는 줄")]:[])],W:[{...link(me,a),flow:go2(1.2)},...(S.way?[link(a,b[0]),{...link(b[0],n),tone:S.off?"cut":"road"}]:[{...link(a,n),tone:S.off?"cut":"road",flow:S.off?null:go2(1.8,"acc")}])]}; }},
      {n:"언제 나눌까",k:"직접 해보기",h:"기술보다 팀을 먼저 봐요",legend:EX,
       b:`<p>나누는 가장 큰 까닭은 빠르기가 아니라 <b>따로 내보내기</b>예요. 네 가지 형편을 골라 보세요.</p>`,
       c:S=>ctl(picks("지금 형편","w",WHEN.map(w=>w[0]),S.w))+`<p><b>${WHEN[S.w][1]}.</b> ${WHEN[S.w][2]}</p>`,
       r:`시스템은 만드는 조직의 모양을 닮는다고 해요. 콘웨이의 법칙이에요.`,
       scene:S=>{ const w=S.w; if(w===1){ const c=seq(6,i=>part("crowd","t"+i,-170+(i%3)*170,i<3?-150:70,{w:74,d:58,n:4,h:38})), v=seq(6,i=>part("server","s"+i,-170+(i%3)*170,(i<3?-150:70)+88,{w:52,d:46,h:52,n:2,m:["acc","sun","green","violet","teal","navy"][i]})); return {B:[...c,...v],L:[above(c[1],"팀마다 서비스 하나",{tone:"sun"})],W:c.map((a,i)=>link(a,v[i]))}; }
         const c=part("crowd","t0",-240,0,{w:110,d:96,n:w===0?5:9}), s=part("server","s0",20,0,{w:110,d:90,h:140,m:"acc"}); if(w===0) return {B:[c,s],L:[under(c,"다섯 명"),above(s,"한 덩어리로 시작",{tone:"ok"})],W:[link(c,s)]};
         if(w===2){ const v=seq(3,i=>part("server","ph"+i,240,(i-1)*115,{w:60,d:54,h:62,n:3,m:"sun",st:"busy"})); return {B:[c,s,...v],L:[under(c,"만드는 사람들"),above(s,"나머지는 그대로"),above(v[0],"사진 처리 세 대",{tone:"sun"})],W:[link(c,s),...v.map(b=>({...link(s,b,{at:135}),flow:go2(1.4,"sun",1)}))]}; }
         const p=part("pad","in",80,0,{w:260,d:200,h:12}), q=["주문","결제","재고","알림"].map((t,i)=>part("pack","m"+i,20+(i%2)*120,-48+Math.floor(i/2)*96,{z:12,w:86,d:64,h:48,text:t,fs:18,m:["acc","sun","green","violet"][i]})); return {B:[c,p,...q],L:[under(c,"만드는 사람들"),under(p,"프로그램 하나, 칸막이 넷",{tone:"sun"})],W:[link(c,p),{p:[[-40,0,13],[200,0,13]],over:0,tone:"mute"}]}; }},
      {n:"조금씩 떼기",k:"직접 해보기",h:"한 번에 갈아엎지 않아요",
       b:`<p>결제만 새 서비스로 떼어 내요. 앞에 안내원을 세우고 요청을 <b>조금씩</b> 새 쪽으로 옮겨요. 요청은 초당 1,000번이에요.</p>`,
       c:S=>ctl(range("새 서비스로 보내는 비율","share",S.share,0,100,10,S.share+"%","모두 옛 쪽","모두 새 쪽"))+`<p>${S.share===0?"새 서비스는 아직 손님이 없어요. 안내원만 먼저 세웠어요.":S.share===100?"이제 옛 프로그램에서 <b>결제 코드를 지워도</b> 돼요. 다음 기능 차례예요.":`초당 ${num(S.share*10)}번만 새 쪽으로 가요. 이상하면 비율을 0%로 되돌리면 돼요.`}</p>`,
       r:`나무를 감고 자라는 덩굴에서 이름을 따 스트랭글러 무화과 방식이라고 해요.`,
       scene:S=>{ const c=part("crowd","cr",-310,0,{w:110,d:96,n:6}), g=part("hub","gw",-120,0), o=part("server","app",130,-110,{w:104,d:86,h:130,m:"navy",load:Math.max(.1,1-S.share/100)}), n=part("server","s1",130,110,{h:90,m:"sun",load:S.share/100,st:S.share?"ok":"off"}); return {B:[c,g,o,n],L:[under(c,"손님"),above(g,"안내원"),above(o,`옛 프로그램 ${100-S.share}%`,{tone:"mute"}),under(n,`새 결제 ${S.share}%`,{tone:S.share?"sun":"mute"})],W:[{...link(c,g),flow:go2(1.4)},{...link(g,o,{at:0}),flow:S.share<100?go2(1.5,"acc",S.share>60?1:2):null},{...link(g,n,{at:0}),flow:S.share?go2(1.5,"sun",S.share>40?2:1):null}]}; }}
    ]};
})();

const DISCOVER=(()=>{
  const ip=(g,i)=>`10.0.${hash("방"+g+i)%90+10}.${hash("칸"+i+g)%200+20}`, srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o});
  const GAPS=[5,10,30], LOSS=.02, FLEET=20, wrong=(g,m)=>FLEET*86400/g*Math.pow(LOSS,m)*(1-LOSS), late=(g,m)=>g*m, lost=(g,m)=>late(g,m)*5;
  const day=v=>v>=10?`하루 ${num(v)}번`:v>=.95?`하루 ${v.toFixed(1)}번`:v>=1/30?`${Math.round(1/v)}일에 한 번`:v>=1/365?`${Math.round(1/v/30)}달에 한 번`:v>=1/3650?`${Math.round(1/v/365)}년에 한 번`:"10년에 한 번도 드물어요";
  const VISIT=[["로그인한 손님","통과","lock",1,"표도 맞고 속도도 괜찮아요. 주문 서비스로 안내해요."],["표가 없는 요청","401","key",0,"“먼저 로그인해 주세요.” 뒤쪽 서비스는 이 요청을 보지도 못해요."],["1초에 500번","429","clock",0,"“너무 잦아요. 잠시 뒤에 오세요.” 한 명이 모두를 느리게 하지 못해요."],["없는 주소","404","search",0,"그런 길은 없어요. 여기서 바로 돌려보내요."]];
  const NET=[["집 와이파이",20],["이동 통신",80],["먼 나라",200]], WORK=20, IN=1, each=S=>S.n*(NET[S.net][1]+WORK), once=S=>NET[S.net][1]+S.n*(IN+WORK), took=S=>S.way?once(S):each(S);
  const cap=k=>4000/(1+k*.5), LOAD=1500, need=k=>Math.ceil(LOAD/(cap(k)*.7));
  const inst=S=>S.list.length;
  return {id:"discover",title:"서비스 찾기와 현관",sub:"서버가 늘 바뀌는 곳에서, 서로를 어떻게 찾고 손님을 어떻게 맞을까요?",legend:EX,key:"서비스 디스커버리 레지스트리 하트비트 API 게이트웨이 BFF 사이드카 서비스 메시",
    init:()=>({step:0,gen:0,memo:0,list:[1,2,3],nid:4,last:"",gap:1,m:3,v:0,n:4,net:1,way:0,k:2,cnt:5,side:0}),
    enter:S=>{ S.gen=S.memo=0; S.list=[1,2,3]; S.nid=4; S.last=""; },
    acts:{roll:S=>{ S.gen++; }, note:S=>{ S.memo=S.gen; }, up:S=>{ if(S.list.length>=4) return; S.list=[...S.list,S.nid++]; S.last="up"; }, down:S=>{ if(S.list.length<=1) return; S.list=S.list.slice(1); S.last="down"; }},
    goals:[["바뀌는 주소와 주소록",1],["죽은 주소를 빼는 때",2],["현관이 맡는 일",3],["여러 번을 한 번으로",4],["곁에 붙는 도우미",6]],
    hud:S=>[
      ()=>[["새로 켠 횟수",S.gen+"번",0],["쪽지의 주소",S.memo===S.gen?"맞아요":"옛 주소예요",1]],
      ()=>[["켜진 서버",inst(S)+"대",0],["주소록",inst(S)+"줄",1]],
      ()=>[["빼기까지",`길면 ${late(GAPS[S.gap],S.m)}초`,1],["그동안 실패",`많으면 ${num(lost(GAPS[S.gap],S.m))}개`,0],["멀쩡한데 빠짐",day(wrong(GAPS[S.gap],S.m)),1]],
      ()=>[["현관의 답",VISIT[S.v][1],1]],
      ()=>[["휴대폰이 보낸 요청",(S.way?1:S.n)+"번",0],["화면이 뜨기까지",ms(took(S)),1]],
      ()=>[["현관 한 대의 한계",`초당 ${num(cap(S.k))}번`,0],["필요한 현관",need(S.k)+"대",1]],
      ()=>[["서비스",S.cnt+"개",0],["규칙을 고칠 때",S.side?"설정 한 번":`${S.cnt}곳 고치기`,1]]][S.step](),
    steps:[
      {n:"바뀌는 주소",k:"직접 해보기",h:"어제 그 주소에 아무도 없어요",
       b:`<p>주문 서비스가 결제 서버들의 주소를 쪽지에 적어 뒀어요. 그런데 새 버전을 내보내거나 서버를 늘리면 <b>새 서버가 새 주소로</b> 켜져요.</p>`,
       c:S=>ctl(act("roll","결제 서버 새로 켜기")+act("note","쪽지 손으로 고치기",1))+`<p>${S.gen===0?"지금은 쪽지가 맞아요. 서버를 새로 켜 보세요.":S.memo===S.gen?"맞췄어요. 하지만 하루에도 몇 번씩 바뀌면 손으로는 못 따라가요.":"쪽지에는 <b>사라진 주소</b>가 적혀 있어요. 결제를 부를 수 없어요."}</p>`,
       r:`컨테이너로 돌리는 서버는 켜고 끄는 일이 잦아서, 주소를 외워 두면 안 돼요.`,
       scene:S=>{ const ok=S.memo===S.gen, a=srv("me",-170,60), b=part("c7board","memo",-190,-120,{title:"쪽지",rows:[0,1,2].map(i=>ip(S.memo,i)),fs:14,h:112,mark:ok?{}:{0:"off",1:"off",2:"off"}}), v=[0,1,2].map(i=>srv(`p${S.gen}_${i}`,130,(i-1)*135,{h:72,m:"green",delay:i*90})); return {B:[b,a,...v],L:[under(a,"주문"),...v.map((p,i)=>({id:"a"+i,x:p.x+p.w+80,y:p.y+p.d/2-46,z:30,dy:0,text:ip(S.gen,i),tone:ok?"ok":"sun"}))],W:v.map(p=>({...link(a,p,{at:0}),tone:ok?"road":"cut",flow:ok?go2(1.6,"sun",1):null}))}; }},
      {n:"주소록",k:"직접 해보기",h:"켜지면 스스로 이름을 올려요",
       b:`<p>서버가 켜지면 <b>주소록</b>에 자기 주소를 적고, 꺼질 때 지워요. 부르는 쪽은 늘 주소록에 먼저 물어요. 이 주소록이 <b>서비스 레지스트리</b>예요.</p>`,
       c:S=>ctl(act("up",S.list.length>=4?"자리가 꽉 찼어요":"결제 서버 켜기")+act("down",S.list.length<=1?"마지막 한 대예요":"한 대 끄기",1))+`<p>${S.last==="up"?"새 서버가 주소록에 한 줄을 더했어요. 주문 서비스는 <b>고칠 게 없어요.</b>":S.last==="down"?"꺼지기 전에 줄을 지웠어요. 주문 서비스는 남은 서버로만 보내요.":"켜고 끄면서 주소록의 줄이 바뀌는 걸 보세요."}</p>`,
       r:`쿠버네티스에서는 서비스 이름을 DNS로 찾게 해 줘서, 부르는 쪽은 이름만 알면 돼요.`,
       scene:S=>{ const n=S.list.length, a=srv("me",-280,60), b=part("c7board","reg",-90,-140,{title:"결제 서비스 주소록",rows:S.list.map(i=>ip(9,i)),w:180,fs:15,h:28+n*28,mark:S.last==="up"?{[n-1]:"ok"}:{}}), v=S.list.map((id,i)=>srv("q"+id,170,(i-(n-1)/2)*112,{w:64,d:56,h:62,n:3,m:"green"})); return {B:[b,a,...v],L:[under(a,"주문"),...v.map((p,i)=>({id:"a"+S.list[i],x:p.x+p.w+72,y:p.y+p.d/2-44,z:26,dy:0,text:ip(9,S.list[i]),tone:"mute"}))],W:[{...link(a,b,{turn:"y"}),flow:go2(1.3,"acc")},...v.map(p=>({...link(a,p,{at:30}),flow:go2(1.7,"sun",1)}))],V:[[170,-200,60],[170,220,0],[-90,-140,150]]}; }},
      {n:"죽은 주소",k:"직접 해보기",h:"몇 번 대답이 없어야 뺄까요?",legend:SIM,
       b:`<p>갑자기 죽은 서버는 줄을 못 지워요. 그래서 때마다 <b>안부</b>(하트비트)를 보내게 해요. 서버는 20대이고 안부 2%는 길에서 사라져요.</p>`,
       c:S=>ctl(picks("안부 간격","gap",GAPS.map(g=>g+"초"),S.gap)+GAP+range("몇 번 빠지면 뺄까요?","m",S.m,1,5,1,S.m+"번","성급히","느긋이"))+`<p>${S.m===1?"한 번만 놓쳐도 빼니 <b>멀쩡한 서버</b>가 자꾸 빠져요.":wrong(GAPS[S.gap],S.m)>1?"멀쩡한 서버도 가끔 빠져요. 횟수를 조금 늘려 보세요.":`억울하게 빠지는 일은 드물어요. 대신 죽은 서버를 ${late(GAPS[S.gap],S.m)}초까지 불러요.`}</p>`,
       r:`부르는 쪽도 실패하면 다른 서버로 한 번 더 보내요.`,
       scene:S=>{ const g=GAPS[S.gap], l=late(g,S.m), w=wrong(g,S.m), d=srv("q1",-230,0,{st:"bad",m:"green"}), b=part("c7board","reg",-10,0,{title:"주소록",rows:seq(S.m,i=>[`안부 ${i+1}`,"없음"]),mark:Object.fromEntries(seq(S.m,i=>[i,"bad"])),w:130,h:30+S.m*24}), c=part("clock","ck",80,-150,{w:84,d:84,h:100,t:Math.min(.999,l/150),st:l>60?"bad":"ok"}), x=part("bar","w1",250,40,{w:60,d:54,h:4+Math.min(150,Math.max(0,Math.log10(w*1000))*22),m:w>1?"bad":"green",grow:1}); return {B:[d,c,b,x],L:[under(d,"말없이 죽은 서버"),above(c,`길면 ${l}초`,{tone:l>60?"bad":"sun"}),above(x,"멀쩡한데 빠짐",{tone:w>1?"bad":"mute"})],W:[{...link(d,b),tone:"cut"}],V:[[250,40,160],[-10,0,160]]}; }},
      {n:"현관",k:"직접 해보기",h:"모든 손님은 현관으로 들어와요",
       b:`<p>서비스마다 로그인 확인, 속도 제한, 기록을 만들면 똑같은 일을 여러 번 해요. 맨 앞의 <b>API 게이트웨이</b>가 한 번에 맡아요.</p>`,
       c:S=>ctl(picks("누가 왔나요?","v",VISIT.map(v=>v[0]),S.v))+`<p><b>${VISIT[S.v][1]}</b> · ${VISIT[S.v][4]}</p>`,
       r:`이름표 확인은 현관이 해도, 이 주문이 그 사람 것인지는 주문 서비스가 다시 봐야 해요.`,
       scene:S=>{ const V=VISIT[S.v], ok=V[3], me=S.v===2?part("crowd","me",-300,0,{w:104,d:90,n:9}):part("laptop","me",-300,0,{ui:ok?"web":"err"}), g=part("c7gate","gt",-60,0,{open:ok,icon:V[2]}), N=["주문","결제","재고"], s=N.map((_,i)=>srv("s"+i,200,(i-1)*135,{h:70,m:"navy"})); return {B:[me,g,...s],L:[under(me,V[0]),above(g,ok?"들어오세요":V[1],{tone:ok?"ok":"bad"}),...s.map((b,i)=>({id:"n"+i,x:b.x+b.w+44,y:b.y+b.d/2-44,z:26,dy:0,text:N[i],tone:ok&&!i?"sun":"mute"}))],W:[{...link(me,g),flow:go2(S.v===2?.8:1.5,ok?"sun":"bad",S.v===2?5:2)},...s.map((b,i)=>({...link(g,b,{at:70}),flow:ok&&!i?go2(1.5,"green"):null}))]}; }},
      {n:"모아 주기",k:"직접 해보기",h:"멀리 여러 번 대신 한 번만",legend:SIM,
       b:`<p>첫 화면을 그리려면 앞의 답을 보고 다음을 불러야 해요. 휴대폰이 직접 다니는 것과, <b>현관이 안에서 모아</b> 주는 것을 견줘요.</p>`,
       c:S=>ctl(picks("누가 모을까요?","way",["휴대폰이 직접","현관이 모아서"],S.way)+range("이어서 부를 횟수","n",S.n,1,6,1,S.n+"번","1번","6번")+picks("휴대폰의 왕복","net",NET.map(x=>`${x[0]} ${x[1]}ms`),S.net))+`<p>${S.way?`${NET[S.net][1]} + ${S.n} × (${IN} + ${WORK})`:`${S.n} × (${NET[S.net][1]} + ${WORK})`} = <b>${num(took(S))}ms</b>. ${S.n===1?"한 번뿐이면 모아도 얻을 게 없어요.":S.way?`직접 다니면 ${num(each(S))}ms예요.`:"먼 길을 매번 다녀와요."}</p>`,
       scene:S=>{ const p=part("phone","me",-300,0,{w:58,d:32,h:104,list:4}), g=part("hub","gw",S.way?60:-60,S.way?0:-190,{w:86,d:76,h:30,m:S.way?"acc":"off",st:S.way?"ok":"off"}), v=seq(S.n,i=>part("server","s"+i,230,(i-(S.n-1)/2)*78,{w:50,d:44,h:46,n:2,m:"navy"})); return {B:[p,g,...v],L:[above(p,ms(took(S)),{tone:S.way?"ok":"sun"}),under(p,"휴대폰"),above(g,S.way?"현관":"쉬는 현관",{tone:S.way?"":"mute"}),under(v.at(-1),"서비스들")],W:S.way?[{...link(p,g),flow:go2(1.8)},...v.map(b=>({...link(g,b,{at:150}),flow:go2(.8,"green",1)}))]:v.map((b,i)=>({...link(p,b,{at:-60+i*18}),flow:go2(1.8,"sun",1)})),V:[[230,-230,40],[230,230,0]]}; }},
      {n:"무거운 현관",k:"직접 해보기",h:"현관에 살림을 들이지 마요",legend:SIM,
       b:`<p>할인 계산, 쿠폰 확인 같은 <b>업무 규칙</b>을 현관에 하나씩 넣어 볼게요. 요청 하나에 1ms가 들고, 규칙마다 0.5ms가 더 들어요.</p>`,
       c:S=>ctl(range("현관에 넣은 규칙","k",S.k,0,10,1,S.k+"개","없음","10개"))+`<p>코어 4개로 초당 <b>${num(cap(S.k))}번</b>을 받아요. 초당 1,500번을 70%만 채워 받으려면 ${need(S.k)}대가 필요해요.</p><p>${S.k===0?"확인하고 안내만 하니 가벼워요.":S.k<5?"아직 버티지만, 할인을 고칠 때마다 현관을 다시 내보내야 해요.":"모든 팀이 현관 앞에서 순서를 기다려요. <b>현관이 새 덩어리</b>가 됐어요."}</p>`,
       r:`규칙은 그 일을 맡은 서비스에 두고, 현관에는 누구에게나 같은 일만 남겨요.`,
       scene:S=>{ const n=need(S.k), c=part("crowd","cr",-300,0,{w:120,d:104,n:9}), g=seq(n,i=>part("hub","gw"+i,-60,(i-(n-1)/2)*118,{w:100,d:90,h:30,m:S.k>4?"bad":"acc"})), r=g.flatMap((b,j)=>seq(S.k,i=>part("pack",`r${j}_${i}`,-60-24+(i%3)*24,b.y+22+Math.floor(i/3)%3*23,{z:30+Math.floor(i/9)*16,w:21,d:20,h:15,m:["sun","violet","card"][i%3]}))), s=["주문","결제","재고"].map((t,i)=>srv("s"+i,190,(i-1)*135,{h:66,m:"navy"})); return {B:[c,...g,...r,...s],L:[under(c,"초당 1,500번"),under(g.at(-1),`현관 ${n}대`,{tone:S.k>4?"bad":"sun"})],W:[...g.map(b=>({...link(c,b,{at:-190}),flow:go2(1.5,"sun",1)})),...s.map(b=>({p:[[8,0,2],[70,0,2],[70,b.y+b.d/2,2],[b.x-9,b.y+b.d/2,2]],tone:"road",flow:go2(S.k>4?3:1.5,"acc",1)}))]}; }},
      {n:"곁 도우미",k:"직접 해보기",h:"공통 일을 옆자리 도우미에게",
       b:`<p>안쪽 서비스끼리도 다시 부르기, 잠그기, 기록이 필요해요. 서비스마다 넣는 대신 <b>곁에 작은 도우미</b>를 하나씩 붙일 수 있어요. <b>사이드카</b>예요.</p>`,
       c:S=>ctl(picks("공통 일은 어디에?","side",["서비스 안에","곁 도우미에"],S.side)+range("서비스 수","cnt",S.cnt,2,8,1,S.cnt+"개","2개","8개"))+`<p>${S.side?`규칙은 설정 한 번으로 바꿔요. 대신 도우미 ${S.cnt}개가 메모리를 쓰고, 부를 때마다 둘을 더 거쳐요.`:`다시 부르는 규칙을 바꾸려면 <b>${S.cnt}개를 모두</b> 고쳐서 내보내야 해요. 언어가 다르면 여러 번 만들어요.`}</p>`,
       r:`도우미들을 한곳에서 관리하는 걸 서비스 메시라고 해요. 서비스가 몇 개뿐이면 짐이 더 커요.`,
       scene:S=>{ const M=["acc","green","violet"], v=seq(S.cnt,i=>srv("s"+i,-240+(i%4)*160,i<4?-90:90,{w:64,d:58,h:74,n:3,m:M[i%3],icon:S.side?"":"gear"})), h=S.side?v.map((b,i)=>part("chip","c"+i,b.x+b.w+22,b.y+b.d/2+34,{w:36,d:36,h:18,icon:"gear"})):[], k=S.side?part("monitor","ctl",-240+1.5*160,-250,{w:110,d:50,h:90,icon:"gear"}):null; return {B:[...(k?[k]:[]),...v,...h],L:[k?above(k,"설정은 한곳에서",{tone:"ok"}):above(v[0],"안에 넣은 공통 일",{tone:"bad"}),S.side?under(h[0],"도우미",{tone:"sun"}):under(v.at(-1),"언어도 저마다")],W:v.slice(1).map((b,i)=>({...link(v[i===3?0:i],b),flow:go2(1.6,"sun",1)})),V:[[0,-250,60]]}; }}
    ]};
})();

const SAGA=(()=>{
  const N=["주문","결제","재고"], srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o}), db=(id,x,y,o={})=>part("db",id,x,y,{w:80,d:80,h:70,...o});
  const ONE=[["모두 성공","셋 다 적었어요. 문제가 없어요.",[1,1,1]],["결제가 실패","돈은 안 나갔지만 <b>결제 안 된 주문</b>이 남았어요.",[1,0,0]],["재고가 없음","돈은 나갔는데 <b>보낼 물건이 없어요.</b> 결제 기록은 다른 창고라 저절로 돌아가지 않아요.",[1,1,0]]];
  const DO=["주문 받기","결제하기","재고 빼기","배송 예약"], UNDO=["주문 취소","환불하기","재고 되돌리기","예약 취소"];
  const RISK={pay:.05,stock:.03}, TOTAL=10000, ORD=[["ship","pay","stock"],["pay","ship","stock"],["pay","stock","ship"]], NAME={pay:"결제",stock:"재고",ship:"물건 발송"};
  // 주문 10,000건을 순서대로 흘려서, 물건을 보낸 뒤 뒤쪽이 실패한 건수를 세요
  const gone=memo(pos=>{ const r=rng(21); let lost=0, back=0; for(let i=0;i<TOTAL;i++){ const pf=r()<RISK.pay, sf=r()<RISK.stock; let sent=0, paid=0; for(const k of ORD[pos]){ if(k==="ship") sent=1; else if(k==="pay"){ if(pf){ lost+=sent; break; } paid=1; } else if(sf){ lost+=sent; back+=paid; break; } } } return {lost,back}; });
  // 저장과 알림 사이에서 0.2% 확률로 멈춰요. 우체부도 보낸 뒤 표시 전에 0.2% 멈춰요
  const crash=memo(way=>{ const r=rng(33); let n=0; for(let i=0;i<TOTAL;i++) if(r()<.002) n++; return way?{lost:0,twice:n}:{lost:n,twice:0}; });
  const NODES=["카드사","재고 창고","배송사"];
  const reset=S=>{ S.k=0; S.mode="go"; S.ph=0; S.buy=0; };
  return {id:"saga",title:"여러 서비스에 걸친 거래",sub:"창고가 셋이면 한 번에 묶을 수 없어요. 도중에 실패하면 어떻게 할까요?",legend:EX,key:"분산 트랜잭션 2PC 2단계 커밋 사가 보상 트랜잭션 오케스트레이션 코레오그래피 outbox 멱등",
    init:()=>({step:0,one:2,no:0,ph:0,t:10,bad:2,k:0,mode:"go",way:0,cnt:4,pos:0,box:0,cr:1,hold:0,buy:0}),
    enter:reset, changed:(S,k)=>{ if(k==="no"||k==="bad"||k==="hold") reset(S); },
    acts:{vote:S=>{ S.ph=(S.ph+1)%4; }, go:S=>{ if(S.mode==="done"||S.mode==="undone"){ reset(S); return; } if(S.mode==="go"){ if(S.bad&&S.k===S.bad) S.mode="back"; else if(++S.k===4) S.mode="done"; } else if(--S.k===0) S.mode="undone"; }, buy:S=>{ S.buy=(S.buy+1)%3; }},
    goals:[["둘로 나눠 약속하기",1],["되돌리기로 잇기",3],["지휘자와 서로 듣기",4],["되돌릴 수 없는 일의 자리",5],["소식을 잃지 않기",6]],
    hud:S=>[
      ()=>[["적힌 창고",ONE[S.one][2].filter(Boolean).length+" / 3",0],["서로 맞나요?",S.one?"어긋났어요":"맞아요",1]],
      ()=>[["단계",["시작 전","1단계: 묻기","1단계: 답 받기",S.no?"2단계: 취소":"2단계: 확정"][S.ph],1],["적은 창고",S.ph===3&&!S.no?"3곳":"0곳",0]],
      ()=>[["잠긴 시간",S.t+"초",0],["기다리는 주문",num(S.t*5)+"건",1]],
      ()=>[["끝낸 일",S.k+" / 4",0],["방향",{go:"앞으로",back:"되돌리는 중",done:"모두 성공",undone:"깨끗이 취소"}[S.mode],1]],
      ()=>[["흐름이 적힌 곳",S.way?S.cnt+"곳":"1곳",1],["서비스",S.cnt+"개",0]],
      ()=>[["주문","10,000건",0],["보냈는데 취소됨",num(gone(S.pos).lost)+"건",1]],
      ()=>[["주문","10,000건",0],["사라진 소식",crash(S.box).lost+"통",1],["두 번 간 소식",crash(S.box).twice+"통",0]],
      ()=>[["남은 재고",S.buy===2||(S.hold&&S.buy)?"0개":"1개",0],["돈을 돌려줄 사람",S.buy===2&&!S.hold?"1명":"0명",1]]][S.step](),
    steps:[
      {n:"창고 셋",k:"직접 해보기",h:"돈은 나갔는데 물건이 없어요",
       b:`<p>창고가 하나면 <b>트랜잭션</b>으로 묶어서 모두 되거나 모두 안 되게 해요. 주문, 결제, 재고가 창고를 따로 쓰면 이 울타리가 없어요.</p>`,
       c:S=>ctl(picks("어떤 일이 생겼나요?","one",ONE.map(o=>o[0]),S.one))+`<p>${ONE[S.one][1]}</p>`,
       r:`서비스를 나눌 때 가장 크게 치르는 값이에요. 늘 함께 바뀌어야 하는 데이터는 한 서비스에 두는 게 좋아요.`,
       scene:S=>{ const ok=ONE[S.one][2], stop=S.one===1?1:S.one===2?2:9, v=N.map((_,i)=>srv("s"+i,(i-1)*220,-80,{st:i===stop?"bad":i>stop?"off":"ok"})), d=N.map((_,i)=>db("d"+i,(i-1)*220,100,{m:ok[i]?"green":"off"})); return {B:[...v,...d],L:[...v.map((b,i)=>above(b,N[i],{tone:i===stop?"bad":"mute"})),...d.map((b,i)=>under(b,ok[i]?["주문 적힘","돈 나감","재고 뺌"][i]:"빈칸",{tone:ok[i]?"ok":S.one===2?"bad":"mute"}))],W:[...v.slice(1).map((b,i)=>({...link(v[i],b),tone:i+1>stop?"cut":"road",flow:i+1<=stop?go2(1.3):null})),...v.map((b,i)=>({...link(b,d[i]),flow:ok[i]?go2(1.3,"green",1):null}))]}; }},
      {n:"둘로 약속",k:"직접 해보기",h:"모두 준비됐을 때만 적어요",
       b:`<p>결혼식처럼 두 번에 나눠 물어요. 먼저 “할 수 있나요?”, 모두 좋다고 하면 “그럼 하세요.” 이걸 <b>2단계 커밋</b>이라고 해요.</p>`,
       c:S=>ctl(picks("대답","no",["모두 좋아요","재고가 안 돼요"],S.no)+GAP+act("vote",["준비됐는지 묻기","답 받기",S.no?"모두 취소하기":"모두 확정하기","처음부터"][S.ph]))+`<p>${["진행하는 이가 세 창고에 차례로 말을 걸 거예요.","“적을 수 있나요?” 창고는 자리를 잡아 두고 <b>잠가요.</b>",S.no?"재고가 못 한다고 했어요. 하나라도 안 되면 모두 취소예요.":"셋 다 좋다고 했어요. 이제 되돌릴 수 없는 약속이에요.",S.no?"아무도 적지 않았어요. 어긋난 곳이 없어요.":"셋이 함께 적었어요. 하나만 적히는 일이 없어요."][S.ph]}</p>`,
       r:`데이터베이스 여럿이 이 약속을 할 줄 알아야 써요. 바깥 카드사나 배송사는 대개 끼지 못해요.`,
       scene:S=>{ const c=part("hub","co",-220,0,{icon:"crown",m:"acc"}), v=N.map((_,i)=>{ const no=S.no&&i===2; return db("d"+i,130,(i-1)*150,{m:S.ph===3?(S.no?"off":"green"):S.ph?(no&&S.ph===2?"bad":"sun"):"violet",icon:S.ph===1||S.ph===2?(no&&S.ph===2?"x":"lock"):S.ph===3?(S.no?"x":"check"):""}); }), say=["주문","결제","재고"]; return {B:[c,...v],L:[under(c,"진행하는 이"),...v.map((b,i)=>({id:"t"+i,x:b.x+b.w+66,y:b.y+b.d/2-42,z:26,dy:0,text:S.ph===2?(S.no&&i===2?"안 돼요":"좋아요"):S.ph===3?(S.no?"취소":"적었어요"):say[i],tone:S.ph===2?(S.no&&i===2?"bad":"ok"):S.ph===3?(S.no?"mute":"ok"):"mute"}))],W:v.map((b,i)=>{ const l=link(c,b,{at:-60}); return {...l,flow:S.ph?{...go2(1.3,S.ph===2?(S.no&&i===2?"bad":"green"):S.ph===3&&S.no?"bad":"sun",1),...(S.ph===2?{rev:1}:{})}:null}; })}; }},
      {n:"멈춘 약속",k:"직접 해보기",h:"묻기만 하고 사라지면요?",
       b:`<p>모두 “좋아요” 한 뒤에 진행하는 이가 멈췄어요. 창고들은 적을지 말지 몰라서 <b>잠근 채로</b> 기다려요. 같은 물건을 찾는 주문은 초당 5건이에요.</p>`,
       c:S=>ctl(range("멈춰 있던 시간","t",S.t,0,60,5,S.t+"초","0초","60초"))+`<p>${S.t===0?"바로 확정하면 잠깐 잠갔다가 풀려요. 이때는 문제가 없어요.":`${S.t}초 × 5건 = <b>${num(S.t*5)}건</b>이 잠긴 물건 앞에서 기다려요.`}</p>`,
       r:`혼자서 풀어 버리면 다른 창고와 어긋날 수 있어요. 그래서 빠르게 커야 하는 서비스끼리는 이 방법을 잘 안 써요.`,
       scene:S=>{ const st=S.t>0, c=part("hub","co",-260,0,{icon:"crown",m:st?"off":"acc",st:st?"off":"ok"}), v=N.map((_,i)=>part("safe","lk"+i,-40,(i-1)*130,{icon:st?"lock":"check",m:st?"sun":"green"})), n=Math.min(24,Math.ceil(S.t*5/12)), q=seq(n,i=>part("person","q"+i,90+(i%8)*32,-48+Math.floor(i/8)*46,{w:28,d:28,h:44,m:["acc","sun","violet","green"][i%4],delay:i*15})); return {B:[c,...v,...q],L:[above(c,st?"멈췄어요":"진행하는 이",{tone:st?"bad":""}),above(v[0],st?"잠긴 채 대기":"풀렸어요",{tone:st?"sun":"ok"}),n?{id:"q",x:200,y:-48+Math.floor((n-1)/8)*46,z:0,dy:62,text:`${num(S.t*5)}건 대기`,tone:S.t>=30?"bad":"sun"}:{id:"q",x:180,y:0,z:0,dy:0,text:"기다리는 주문 없음",tone:"mute"}],W:v.map(b=>({...link(c,b,{at:-150}),tone:st?"cut":"road",flow:st?null:go2(1.4,"green",1)})),V:[[340,-60,0],[330,100,0]]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"실패하면 거꾸로 되돌려요",
       b:`<p>이번에는 하나씩 바로 적고, 도중에 실패하면 앞에서 한 일을 <b>거꾸로 되돌려요.</b> 이렇게 잇는 방법이 <b>사가</b>예요. 어디서 실패할지 골라요.</p>`,
       c:S=>ctl(picks("실패할 곳","bad",["없음","결제","재고","배송"],S.bad)+GAP+act("go",S.mode==="done"||S.mode==="undone"?"처음부터":S.mode==="back"?`되돌리기: ${UNDO[S.k-1]}`:`다음: ${DO[S.k]}`))+`<p>${S.mode==="done"?"네 가지 일이 모두 끝났어요.":S.mode==="undone"?"한 일이 모두 되돌려졌어요. 손님은 취소 안내를 받아요.":S.mode==="back"?`‘${DO[S.bad]}’에서 막혔어요. 뒤에서부터 하나씩 되돌려요.`:S.k?`‘${DO[S.k-1]}’까지 끝났어요.`:"한 단계씩 눌러 보세요."}</p>`,
       r:`지우개로 지우는 게 아니라 반대되는 일을 새로 해요. 결제를 없던 일로 하는 게 아니라 환불을 해요.`,
       scene:S=>{ const X=i=>-285+i*190, v=DO.map((_,i)=>{ const fail=S.bad&&i===S.bad&&S.mode!=="go"&&S.mode!=="done", ok=i<S.k; return srv("s"+i,X(i),0,{m:ok?"green":"steel",st:fail?"bad":ok?"ok":"off",w:70,d:62}); }), L=v.map((b,i)=>{ const un=(S.mode==="back"||S.mode==="undone")&&i>=S.k&&i<S.bad, fail=S.bad===i&&i&&(S.mode==="back"||S.mode==="undone"); return i%2?under(b,un?UNDO[i]:DO[i],{tone:fail?"bad":un?"sun":i<S.k?"ok":"mute"}):above(b,un?UNDO[i]:DO[i],{tone:fail?"bad":un?"sun":i<S.k?"ok":"mute"}); }), back=S.mode==="back"; return {B:v,L,W:v.slice(1).map((b,i)=>({...link(v[i],b,{back:back&&i<S.k}),arrow:1,flow:back?(i===S.k-1?go2(1,"bad",1):null):S.mode==="go"&&i===S.k-1?go2(1,"sun",1):null}))}; }},
      {n:"누가 이끌까",k:"직접 해보기",h:"지휘자를 두거나, 서로 듣거나",
       b:`<p>다음 차례를 누가 정할까요? 한 곳이 시키면 <b>지휘자</b> 방식(오케스트레이션), 소식을 듣고 스스로 움직이면 <b>서로 듣는</b> 방식(코레오그래피)이에요.</p>`,
       c:S=>ctl(picks("방식","way",["지휘자가 시키기","소식 듣고 움직이기"],S.way)+range("서비스 수","cnt",S.cnt,3,6,1,S.cnt+"개","3개","6개"))+`<p>${S.way?`서로를 몰라도 돼서 새 서비스를 붙이기 쉬워요. 대신 전체 흐름을 알려면 <b>${S.cnt}곳</b>을 봐야 해요.`:`흐름이 <b>한 곳에</b> 적혀 있어 따라가기 쉬워요. 대신 지휘자가 하는 일이 많아져요.`}</p>`,
       r:`단계가 몇 개뿐이면 서로 듣기, 순서와 되돌리기가 복잡하면 지휘자를 많이 골라요.`,
       scene:S=>{ const n=S.cnt, M=["acc","sun","green","violet","teal","navy"]; if(S.way){ const b=part("belt","ev",0,0,{w:Math.max(420,n*82),d:56}), v=seq(n,i=>srv("s"+i,-((n-1)/2)*85+i*85+(0),i%2?125:-125,{w:58,d:52,h:60,n:3,m:M[i]})), m=seq(3,i=>part("mail","m"+i,-130+i*120,0,{z:34,m:"sun"})); return {B:[b,...m,...v],L:[above(v[0],"내 소식만 들어요",{tone:"sun"}),{id:"ev",x:b.x+b.w,y:0,z:0,dy:34,text:"소식이 흐르는 줄",tone:"mute"}],W:v.map((q,i)=>({p:[[q.x+q.w/2,i%2?q.y-9:q.y+q.d+9,2],[q.x+q.w/2,i%2?37:-37,2]],tone:"road",flow:go2(1.4,"acc",1)}))}; }
         const c=part("hub","co",-190,0,{icon:"crown",w:112,d:100,h:38}), v=seq(n,i=>srv("s"+i,150,(i-(n-1)/2)*92,{w:58,d:52,h:56,n:3,m:M[i]})); return {B:[c,...v],L:[above(c,"지휘자",{tone:"sun"}),under(c,"흐름이 여기 다 있어요")],W:v.map((b,i)=>({...link(c,b,{at:0}),flow:go2(1.5,"sun",1)}))}; }},
      {n:"순서 정하기",k:"직접 해보기",h:"되돌릴 수 없는 일은 맨 뒤로",legend:SIM,
       b:`<p>트럭이 떠난 물건은 되돌리기 어려워요. 결제는 5%, 재고는 3% 실패해요. 주문 10,000건을 흘려 볼게요. <b>발송</b>을 몇 번째에 둘까요?</p>`,
       c:S=>ctl(picks("물건 발송의 자리","pos",["맨 앞","가운데","맨 뒤"],S.pos))+`<p>${S.pos===2?"보낸 뒤에 실패할 일이 없어요. 재고가 없을 때는 결제만 <b>환불</b>하면 돼요.":`이미 보냈는데 뒤에서 실패한 주문이 <b>${num(gone(S.pos).lost)}건</b>이에요. 물건을 돌려받아야 해요.`}</p>`,
       r:`되돌릴 수 있는 일을 앞에, 실패하지 않을 때까지 다시 해 볼 일을 뒤에 둬요. 안내 메일도 맨 뒤가 좋아요.`,
       scene:S=>{ const o=ORD[S.pos], v=o.map((k,i)=>k==="ship"?part("pack","ship",-210+i*210,0,{w:96,d:84,h:66,text:"발송",fs:22}):srv(k,-210+i*210,0,{m:k==="pay"?"sun":"green",h:90})), j=o.indexOf("ship"), bad=j<2, bb=part("bar","lost",0,210,{w:60,d:54,h:4+gone(S.pos).lost/8,m:bad?"bad":"green",grow:1}); return {B:[...v,bb],L:[...v.map((b,i)=>above(b,`${i+1}. ${NAME[o[i]]}`,{tone:o[i]==="ship"?(bad?"bad":"ok"):"mute"})),under(bb,`돌려받을 물건 ${num(gone(S.pos).lost)}건`,{tone:bad?"bad":"ok"})],W:v.slice(1).map((b,i)=>({...link(v[i],b),arrow:1,flow:go2(1.4)})),V:[[0,210,110]]}; }},
      {n:"보낼 편지함",k:"직접 해보기",h:"저장과 알림을 한꺼번에",legend:SIM,
       b:`<p>저장하고 배송팀에 알리는 <b>그 사이</b>에 서버가 멈추면요? 같은 거래에 편지도 함께 적어 둬요. <b>아웃박스</b>라고 해요.</p>`,
       c:S=>ctl(picks("방법","box",["저장하고 나서 알리기","편지함에 같이 적기"],S.box)+GAP+picks("서버","cr",["멀쩡함","저장 직후 멈춤"],S.cr))+`<p>${S.box?(S.cr?"편지가 창고에 남아 있어요. 우체부가 <b>나중에라도</b> 보내요.":"우체부가 편지함을 보고 보낸 뒤 표시해요."):S.cr?"주문은 적혔는데 소식은 <b>영영 사라졌어요.</b> 배송이 안 돼요.":"잘 갔어요. 하지만 10,000번에 몇 번은 그 사이에 멈춰요."}</p>`,
       r:`우체부가 멈추면 같은 편지가 두 번 갈 수 있어요. 받는 쪽은 번호를 보고 한 번만 처리해요.`,
       scene:S=>{ const st=S.cr, a=srv("s0",-290,0,{st:st?"bad":"ok"}), b=part("c7board","tb",-90,0,{title:"주문 창고",w:150,h:S.box?112:76,rows:[["주문 1042","적음"],...(S.box?[["편지 1042",st?"보낼 것":"보냄"]]:[])],mark:{0:"ok",1:"sun"},fs:15}), p=S.box?part("person","post",90,0,{w:44,d:44,h:68,m:"sun"}):null, m=!S.box&&st?null:part("mail","ml",S.box?160:80,0,{z:2,m:"sun"}), e=srv("s3",285,0,{m:"green",st:!S.box&&st?"busy":"ok"}); return {B:[a,b,p,m,e].filter(Boolean),L:[under(a,"주문"),above(e,!S.box&&st?"소식이 안 와요":"소식 받음",{tone:!S.box&&st?"bad":"ok"}),under(e,"배송"),...(p?[above(p,"우체부",{tone:"sun"})]:[])],W:[{...link(a,b),flow:go2(1.2,"green",1)},{...link(b,e),tone:!S.box&&st?"cut":"road"}]}; }},
      {n:"잡아 두기",k:"직접 해보기",h:"처리 중인 물건을 표시해요",
       b:`<p>사가는 한 단계씩 적어서 <b>중간 모습</b>이 남에게 보여요. 하나 남은 신발을 새봄과 하늘이 함께 사려고 해요.</p>`,
       c:S=>ctl(picks("재고를 다루는 법","hold",["보기만 하고 결제","먼저 잡아 두기"],S.hold)+GAP+act("buy",["둘이 함께 누르기","결제까지 하기","처음부터"][S.buy]))+`<p>${S.buy===0?"신발은 한 켤레예요.":S.hold?(S.buy===1?"새봄이 먼저 <b>잡았어요.</b> 하늘은 바로 품절을 봐요.":"새봄만 결제했어요. 환불할 일이 없어요."):S.buy===1?"둘 다 “1개 남음”을 봤어요. 아직은 문제가 없어 보여요.":"둘 다 돈을 냈는데 신발은 하나예요. 한 명에게 <b>환불하고 사과</b>해야 해요."}</p>`,
       r:`잡아 둔 물건은 10분처럼 기한을 두고, 결제가 없으면 풀어 줘요.`,
       scene:S=>{ const b=S.buy, a=part("person","p1",-230,-110,{w:52,d:52,h:80,m:"acc"}), c=part("person","p2",-230,110,{w:52,d:52,h:80,m:"violet"}), box=part("pack","shoe",20,0,{w:88,d:72,h:56,text:S.hold&&b?"잡아 둠":"신발",fs:18,m:S.hold&&b?"sun":"card"}), s1=S.hold?(b===2?"결제 끝":b?"내가 잡음":"새봄"):(b===2?"돈 냄":b?"1개 남음":"새봄"), s2=S.hold?(b?"품절":"하늘"):(b===2?"돈 냄":b?"1개 남음":"하늘"), t=part("c7board","tb",240,0,{title:"재고 표",w:140,h:90,fs:15,rows:[["남은 수",S.hold&&b||b===2?"0":"1"],["상태",S.hold?(b===2?"팔림":b?"잡아 둠":"있음"):b===2?"모자람":"있음"]],mark:{1:b===2&&!S.hold?"bad":S.hold&&b?"sun":""}}); return {B:[a,c,box,t],L:[above(a,s1,{tone:b===0?"":S.hold||b===1?"ok":"bad"}),above(c,s2,{tone:b===0?"":S.hold?"mute":b===1?"ok":"bad"}),under(a,"새봄"),under(c,"하늘")].slice(0,b?4:2),W:[{...link(a,box,{turn:"x"}),flow:b?go2(1.4,"sun",1):null},{...link(c,box,{turn:"x"}),tone:S.hold&&b?"cut":"road",flow:b&&!S.hold?go2(1.4,"sun",1):null},link(box,t)]}; }}
    ]};
})();

const DEPLOY=(()=>{
  const srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o}), RPM=2000, dur=m=>m>=1440?num1(Math.round(m/144)/10)+"일":m>=60?num1(Math.round(m/6)/10)+"시간":m>=1?num1(Math.round(m*10)/10)+"분":Math.round(m*60)+"초";
  const CHG=[["멀쩡한 변경",3,""],["오타 난 코드",0,"프로그램이 만들어지지도 않아요. 1분 안에 알았어요."],["잘못된 계산",1,"할인을 두 번 빼네요. 자동 시험이 답과 견줘서 잡았어요."],["느려진 화면",2,"답은 맞는데 너무 느려요. 진짜와 비슷한 시험 서버에서 드러났어요."]], GATE=["만들기","자동 시험","시험 서버"];
  const SH=[100,10,1], hurt=(t,sh)=>RPM*t*.2*sh/100;
  const STG=[1,5,25,50,100], ERR=[.1,1], PER=20000;
  // 단계마다 20,000번의 요청 중 일부가 새 버전으로 가요. 오류는 실제로 뽑아서 세요
  const obs=memo((q,s)=>{ const r=rng(70+q*11+s), n=PER*STG[s]/100; let e=0; for(let i=0;i<n;i++) if(r()<ERR[q]/100) e++; return {n,e,rate:e/n*100}; });
  const halt=S=>{ const o=obs(S.q,S.s); return o.e>=5&&o.rate>.5; };
  const PS=[.1,.2,.5,1,2,5], SHARE=[1,5,10,25,50], needN=p=>Math.ceil(Math.log(.05)/Math.log(1-p/100)), wait=S=>needN(PS[S.p])/(RPM*SHARE[S.sh]/100);
  const PEOPLE=24, slot=i=>hash("손님"+i+"·새 장바구니")%100, on=S=>seq(PEOPLE,i=>slot(i)<S.pct).filter(Boolean).length;
  const DB=[
    ["지금","옛 프로그램이 ‘주소’ 한 칸을 읽고 써요.",["서울 마포구 1길","부산 중구 2길"],null,1,0],
    ["칸 더하기","빈 칸을 <b>더하기만</b> 했어요. 옛 프로그램은 모르는 칸을 그냥 지나쳐요.",["서울 마포구 1길","부산 중구 2길"],["",""],1,0],
    ["둘 다 쓰기","새로 저장할 때 옛 칸과 새 칸에 <b>함께</b> 적어요. 읽는 건 아직 옛 칸이에요.",["서울 마포구 1길","대전 서구 3길"],["","대전"],1,0],
    ["옮기기","예전 줄을 조금씩 채워요. 천천히 해서 창고가 바쁘지 않게 해요.",["서울 마포구 1길","대전 서구 3길"],["서울","대전"],1,1],
    ["새 칸 읽기","이제 새 칸을 읽어요. 이상하면 옛 칸으로 <b>바로 돌아갈 수</b> 있어요.",["서울 마포구 1길","대전 서구 3길"],["서울","대전"],1,1],
    ["옛 칸 지우기","아무도 안 읽는 걸 확인하고 지워요. 여기서부터는 옛 프로그램이 못 돌아요.",null,["서울","대전"],0,1]];
  const WHENB=[["코드만 바꿈",1,"옛 버전으로 바꾸면 끝나요."],["새 칸 더함",1,"옛 버전은 새 칸을 모른 척해요. 그대로 되돌려도 돼요."],["옛 칸 지움",0,"옛 버전이 읽을 칸이 없어요. <b>고친 버전</b>을 새로 내보내야 해요."]];
  const WAYB=[["스위치 끄기",10/60],["옛 버전으로",5],["고쳐서 다시",45]];
  return {id:"deploy",title:"안전하게 내보내기",sub:"실수를 없앨 수는 없어요. 대신 작게 만나고 빨리 되돌릴 수 있어요.",legend:EX,key:"CI CD 배포 블루그린 카나리 기능 플래그 feature flag 롤백 마이그레이션 expand contract",
    init:()=>({step:0,chg:2,at:0,t:10,sh0:0,live:0,ill:1,q:1,s:0,p:3,sh:1,pct:20,db:0,wb:1,mb:1}),
    enter:S=>{ S.at=S.live=S.s=S.db=0; }, changed:(S,k)=>{ if(k==="chg") S.at=0; if(k==="q") S.s=0; if(k==="ill") S.live=0; if(k==="wb"&&!WHENB[S.wb][1]) S.mb=2; if(k==="mb"&&!WHENB[S.wb][1]) S.mb=2; },
    acts:{gate:S=>{ const end=CHG[S.chg][1]; S.at=S.at>end?0:S.at+1; }, flip:S=>{ S.live=S.live?0:1; }, more:S=>{ if(halt(S)||S.s===4) S.s=0; else S.s++; }, off:S=>{ S.pct=0; }, db:S=>{ S.db=(S.db+1)%6; }},
    goals:[["사람 대신 확인하는 문",0],["길만 바꿔 끼우기",2],["조금씩 늘려 보기",4],["스위치로 켜고 끄기",5],["데이터 모양과 되돌리기",7]],
    hud:S=>[
      ()=>{ const end=CHG[S.chg][1], stop=S.at>end&&end<3; return [["지나온 문",Math.min(S.at,end)+" / 3",0],["결과",stop?GATE[end]+"에서 멈춤":S.at>3?"손님에게 나감":"확인 중",1]]; },
      ()=>[["새 버전을 만난 비율",SH[S.sh0]+"%",0],["실패를 겪은 요청",num(hurt(S.t,SH[S.sh0]))+"번",1]],
      ()=>[["손님이 보는 쪽",S.live?"초록 (새것)":"파랑 (옛것)",1],["켜 둔 서버","6대",0]],
      ()=>{ const o=obs(S.q,S.s); return [["새 버전의 몫",STG[S.s]+"%",0],["새 버전 오류율",o.rate.toFixed(2)+"%",1],["본 오류",`${num(o.n)}번 중 ${num(o.e)}번`,0]]; },
      ()=>[["봐야 할 요청",num(needN(PS[S.p]))+"번",1],["걸리는 시간",dur(wait(S)),1]],
      ()=>[["새 기능을 보는 사람",`${on(S)} / ${PEOPLE}명`,1],["서버를 다시 켠 횟수","0번",0]],
      ()=>[["단계",`${S.db+1} / 6 ${DB[S.db][0]}`,1],["옛 프로그램",DB[S.db][4]?"잘 돌아요":"못 돌아요",0]],
      ()=>[["걸리는 시간",dur(WAYB[S.mb][1]),0],["그동안 실패",num(RPM*.2*WAYB[S.mb][1])+"번",1]]][S.step](),
    steps:[
      {n:"문 세 개",k:"직접 해보기",h:"내보내기 전에 저절로 확인해요",
       b:`<p>코드를 고칠 때마다 기계가 만들고, 시험하고, 문을 열어 줘요. 이 줄을 <b>CI/CD 파이프라인</b>이라고 해요. 변경을 하나 골라 보내 보세요.</p>`,
       c:S=>{ const [,end,why]=CHG[S.chg], stop=S.at>end&&end<3; return ctl(picks("어떤 변경일까요?","chg",CHG.map(c=>c[0]),S.chg)+GAP+act("gate",S.at>end?"처음부터":S.at===3?"손님에게 내보내기":`${GATE[S.at]} 문으로`))+`<p>${stop?`<b>${GATE[end]}에서 멈췄어요.</b> ${why}`:S.at>3?"세 문을 모두 지났어요. 사람이 밤새 확인하지 않아도 돼요.":S.at?`${GATE[S.at-1]} 문을 지났어요.`:"빨리 끝나는 확인을 앞에 두면 실수를 일찍 알아요."}</p>`; },
       scene:S=>{ const end=CHG[S.chg][1], stop=S.at>end&&end<3, G=[-150,20,190], g=GATE.map((_,i)=>part("c7gate","g"+i,G[i],0,{open:i<Math.min(S.at,end),icon:["gear","check","eye"][i],m:i<Math.min(S.at,end)?"green":stop&&i===end?"bad":"sun"})), X=[-240,-65,105,250][Math.min(S.at,end)], p=S.at>3?null:part("pack","chg",X,0,{w:52,d:46,h:38,m:stop?"bad":"sun",text:stop?"!":""}), s=part("server","app",345,0,{h:100,m:S.at>3?"green":"acc"}); return {B:[...g,...(p?[p]:[]),s],L:[...g.map((b,i)=>above(b,GATE[i],{tone:stop&&i===end?"bad":i<Math.min(S.at,end)?"ok":"mute"})),under(s,S.at>3?"새 버전":"손님이 쓰는 서버",{tone:S.at>3?"ok":"mute"})],W:[{p:[[-290,0,1],[296,0,1]],tone:"road"}]}; }},
      {n:"한꺼번에",k:"직접 해보기",h:"모두에게 내면 모두가 겪어요",legend:SIM,
       b:`<p>진짜 손님 앞에서만 드러나는 문제도 있어요. 1분에 2,000번 쓰는 서비스에서 새 버전이 <b>열 번에 두 번</b> 실패한다고 해 봐요.</p>`,
       c:S=>ctl(picks("새 버전을 만나는 손님","sh0",["모두","10%만","1%만"],S.sh0)+range("알아채고 되돌리기까지","t",S.t,1,60,1,S.t+"분","1분","1시간"))+`<p>2,000 × ${S.t}분 × 20%${S.sh0?` × ${SH[S.sh0]}%`:""} = <b>${num(hurt(S.t,SH[S.sh0]))}번</b>. ${S.sh0?`모두에게 냈다면 ${num(hurt(S.t,100))}번이에요.`:"줄이는 길은 둘이에요. 적은 사람에게 먼저, 그리고 빨리 되돌리기."}</p>`,
       r:`문제가 닿는 넓이를 폭발 반경이라고 해요. 이걸 줄이는 게 목표예요.`,
       scene:S=>{ const n=[10,1,1][S.sh0], c=part("crowd","cr",-290,0,{w:130,d:116,n:12}), g=part("hub","gw",-130,0,{w:80,d:72,h:28}), v=seq(10,i=>part("server","v"+i,10+(i%5)*76,i<5?-58:58,{w:54,d:48,h:60,n:3,m:i<n?"sun":"navy",st:i<n?"bad":"ok",load:S.sh0===2&&i===0?.2:undefined})), k=hurt(S.t,SH[S.sh0]), b=part("bar","hb",0,200,{w:62,d:56,h:4+Math.sqrt(k)*.95,m:"bad",grow:1}); return {B:[c,g,...v,b],L:[under(c,"분당 2,000번"),above(v[0],S.sh0?`새 버전 ${SH[S.sh0]}%`:"모두 새 버전",{tone:"sun"}),above(b,`실패 ${num(k)}번`,{tone:"bad"})],W:[{...link(c,g),flow:go2(1.3)},{p:[[-81,0,2],[-28,0,2]],tone:"road"}],V:[[0,200,150]]}; }},
      {n:"파랑과 초록",k:"직접 해보기",h:"한 벌 더 켜 두고 길만 바꿔요",
       b:`<p>옛 버전(파랑)을 그대로 둔 채 새 버전(초록)을 한 벌 더 켜요. 다 확인하면 <b>길만 돌려요.</b> 블루그린 배포라고 해요.</p>`,
       c:S=>ctl(picks("새 버전은","ill",["멀쩡해요","문제가 있어요"],S.ill)+GAP+act("flip",S.live?"파랑으로 되돌리기":"초록으로 길 바꾸기"))+`<p>${!S.live?"손님은 파랑을 봐요. 초록은 손님 없이 미리 켜서 살펴볼 수 있어요.":S.ill?"오류가 쏟아져요! 파랑이 아직 켜져 있으니 <b>길만 돌리면</b> 돼요.":"멈춘 시간 없이 바뀌었어요. 파랑은 한동안 켜 뒀다가 꺼요."}</p>`,
       r:`서버가 잠깐 두 배로 들어요. 창고는 둘이 함께 쓰니, 데이터 모양은 두 버전 모두 읽을 수 있어야 해요.`,
       scene:S=>{ const c=part("crowd","cr",-310,0,{w:110,d:96,n:6}), g=part("hub","gw",-130,0,{w:92,d:84}), pd=[-110,110].map((y,i)=>part("pad","pd"+i,130,y,{w:270,d:104,m:"pad"})), v=[0,1].flatMap(r=>seq(3,i=>part("server",`v${r}${i}`,45+i*84,r?110:-110,{z:10,w:58,d:52,h:64,n:3,m:r?"green":"acc",st:r&&S.ill&&S.live?"bad":"ok",load:r===S.live?1:.3}))); return {B:[c,g,...pd,...v],L:[under(c,"손님"),above(v[1],S.live?"파랑 · 대기":"파랑 · 손님 맞는 중",{tone:S.live?"mute":"ok"}),under(pd[1],S.live?(S.ill?"초록 · 오류!":"초록 · 손님 맞는 중"):"초록 · 미리 켜 둠",{tone:S.live?(S.ill?"bad":"ok"):"mute"})],W:[{...link(c,g),flow:go2(1.3)},...pd.map((p,i)=>({...link(g,p,{at:-40}),flow:i===S.live?go2(1.2,S.live?(S.ill?"bad":"green"):"acc"):null}))]}; }},
      {n:"카나리",k:"직접 해보기",h:"조금씩 늘리며 오류율을 봐요",legend:SIM,
       b:`<p>새 버전에 요청의 1%만 보내고, 괜찮으면 5%, 25%로 늘려요. 광부들이 데려간 새에서 따온 이름이 <b>카나리</b> 배포예요. 옛 버전의 오류율은 0.1%예요.</p>`,
       c:S=>{ const o=obs(S.q,S.s), h=halt(S); return ctl(picks("새 버전의 진짜 오류율","q",["0.1% (멀쩡)","1% (문제)"],S.q)+GAP+act("more",h?"처음부터":S.s===4?"처음부터":`${STG[S.s+1]}%로 늘리기`))+`<p>${h?`<b>자동으로 멈췄어요.</b> 오류율 ${o.rate.toFixed(2)}%는 기준 0.5%를 넘어요. ${STG[S.s]}%의 요청만 겪었어요.`:S.s===4?"끝까지 괜찮았어요. 이제 모두 새 버전이에요.":S.s===0?`${num(o.n)}번 중 오류 ${o.e}번. 아직 너무 적어서 뭐라 말하기 일러요.`:"기준 0.5% 아래예요. 더 늘려도 좋아요."}</p>`; },
       scene:S=>{ const o=obs(S.q,S.s), h=halt(S), n=Math.max(1,Math.round(STG[S.s]/100*8)), g=part("hub","gw",-250,0), v=seq(8,i=>part("server","v"+i,-75+(i%4)*84,i<4?-62:62,{w:60,d:54,h:66,n:3,m:i>=8-n?"sun":"navy",st:i>=8-n&&h?"bad":"ok"})), d=seq(5,i=>i<=S.s?obs(S.q,i).rate/1.4:null).filter(x=>x!==null), m=part("monitor","mo",290,-120,{w:140,h:120,data:[.07,...d],st:h?"bad":"ok"}); return {B:[g,...v,m],L:[above(g,"나눠 주는 곳"),under(v[7],`새 버전 ${STG[S.s]}%`,{tone:h?"bad":"sun"}),above(v[0],S.s===4?"옛 버전 없음":"옛 버전",{tone:"mute"}),above(m,`오류율 ${o.rate.toFixed(2)}%`,{tone:h?"bad":"ok"})],W:[{p:[[-189,0,2],[-118,0,2]],tone:"road",flow:go2(1.2)}]}; }},
      {n:"몇 명이면",k:"직접 해보기",h:"몇 번을 봐야 문제가 보일까요?",legend:SIM,
       b:`<p>드문 오류는 조금 봐서는 안 보여요. 오류가 <b>적어도 한 번</b> 나올 확률이 95%가 되려면 몇 번을 봐야 할까요? 1분에 2,000번 온다고 해요.</p>`,
       c:S=>ctl(range("새 버전의 오류율","p",S.p,0,5,1,PS[S.p]+"%","0.1%","5%")+range("카나리 몫","sh",S.sh,0,4,1,SHARE[S.sh]+"%","1%","50%"))+`<p>새 버전을 <b>${num(needN(PS[S.p]))}번</b> 써 봐야 해요. ${SHARE[S.sh]}%만 보내면 ${dur(wait(S))} 걸려요. ${wait(S)>10?"너무 빨리 “괜찮네” 하고 늘리면 안 돼요.":"이 정도는 금방 알아챌 수 있어요."}</p>`,
       r:`어림법: 3을 오류율로 나눠요. 1%면 3 ÷ 0.01 = 300번쯤이에요.`,
       scene:S=>{ const n=needN(PS[S.p]), k=Math.max(1,Math.round(Math.sqrt(n)*.65)), c=part("crowd","cr",-150,0,{w:230,d:200,n:Math.min(36,k+2),h:42}), t=wait(S), q=part("clock","ck",170,0,{w:110,d:110,h:140,t:Math.min(.999,t/60),st:t>10?"bad":"ok"}); return {B:[c,q],L:[under(c,`요청 ${num(n)}번`,{tone:"sun"}),above(q,dur(t),{tone:t>10?"bad":"ok"}),under(q,t>60?"한 바퀴(1시간)가 넘어요":"한 바퀴는 1시간")],W:[link(c,q)]}; }},
      {n:"스위치",k:"직접 해보기",h:"내보내기와 켜기를 나눠요",legend:"손님 번호를 해시로 섞어 실제로 고른 결과예요.",
       b:`<p>새 기능을 <b>꺼진 채로</b> 미리 내보내고, 나중에 스위치로 켜요. 이 스위치가 <b>기능 플래그</b>(기능 깃발)예요. 누가 켜지는지 보세요.</p>`,
       c:S=>ctl(range("켜 줄 비율","pct",S.pct,0,100,5,S.pct+"%","아무도","모두")+act("off",S.pct?"당장 끄기":"꺼져 있어요",1))+`<p>${S.pct===0?"코드는 서버에 있지만 아무도 못 봐요.":S.pct===100?"모두 켜졌어요. 이제 스위치와 옛 코드를 치울 때예요.":`${PEOPLE}명 중 ${on(S)}명이 봐요. 번호로 정하니 <b>같은 사람은 늘 같은 화면</b>을 봐요. 비율을 늘려도 켜진 사람은 그대로예요.`}</p>`,
       r:`끄는 데 몇 초면 되니 가장 빠른 되돌리기예요. 오래된 스위치가 쌓이면 코드가 헷갈려요.`,
       scene:S=>{ const s=part("server","app",-300,-10,{h:100}), b=part("breaker","sw",-130,-10,{open:S.pct?(S.pct<100?2:0):1}), f=part("pad","fl",140,-10,{w:330,d:190,h:8}), v=seq(PEOPLE,i=>part("person","u"+i,0+(i%8)*40,-72+Math.floor(i/8)*62,{z:8,w:30,d:30,h:48,m:slot(i)<S.pct?"sun":"off"})); return {B:[s,b,f,...v],L:[under(s,"코드는 이미 나감"),above(b,`켜기 ${S.pct}%`,{tone:S.pct?"sun":"mute"}),under(f,`새 장바구니를 보는 ${on(S)}명`,{tone:S.pct?"sun":"mute"})],W:[link(s,b),{...link(b,f),flow:S.pct?go2(1.4):null}]}; }},
      {n:"데이터 모양",k:"직접 해보기",h:"넓히고, 옮기고, 좁혀요",
       b:`<p>‘주소’ 칸에서 도시를 따로 떼려고 해요. 칸을 한 번에 바꾸면 그 순간 옛 프로그램이 깨져요. <b>더하기 먼저, 지우기는 나중</b>이에요.</p>`,
       c:S=>ctl(act("db",S.db===5?"처음부터":`다음: ${DB[S.db+1][0]}`))+`<p><b>${DB[S.db][0]}.</b> ${DB[S.db][1]}</p>`,
       r:`넓히기(expand)와 좁히기(contract) 사이에 며칠을 두기도 해요. 그래야 언제든 한 걸음 물러설 수 있어요.`,
       scene:S=>{ const [,,o,n,okO,okN]=DB[S.db], a=srv("old",-290,-20,{st:okO?"ok":"off",h:90}), b=srv("new",310,-20,{m:"green",st:okN?"ok":"off",h:90}), B=[a,b], L=[above(a,okO?"옛 버전 돌아요":"옛 버전 못 돌아요",{tone:okO?"ok":"bad"}),under(b,okN?"새 버전 돌아요":S.db>1?"새 칸을 채우는 중":"새 버전은 아직",{tone:okN?"ok":"mute"})], W=[]; if(o){ const t=part("c7board","co",n?-95:0,-20,{title:"주소 (옛 칸)",w:160,h:104,rows:o,fs:14}); B.push(t); W.push({...link(a,t),flow:go2(1.4,"acc",1)}); } if(n){ const t=part("c7board","cn",o?110:0,-20,{title:"도시 (새 칸)",w:130,h:104,rows:n.map(x=>x||"(빈칸)"),fs:15,mark:Object.fromEntries(n.map((x,i)=>[i,x?"ok":"off"]))}); B.push(t); W.push({...link(t,b),flow:okN?go2(1.4,"green",1):null}); } if(S.db===3) L.push({id:"mv",x:20,y:-20,z:104,dy:-30,text:"조금씩 옮겨 적기",tone:"sun"}); return {B,L,W}; }},
      {n:"되돌리기",k:"직접 해보기",h:"고치기 전에 먼저 되돌려요",legend:SIM,
       b:`<p>불이 나면 불부터 끄고 까닭은 나중에 찾아요. 지금 1분에 2,000번 중 20%가 실패하고 있어요.</p>`,
       c:S=>{ const [,ok,why]=WHENB[S.wb]; return ctl(picks("무엇까지 바꿨나요?","wb",WHENB.map(w=>w[0]),S.wb)+GAP+picks("방법","mb",ok?WAYB.map(w=>w[0]):["(못 써요)","(못 써요)","고쳐서 다시"],S.mb))+`<p>${why} ${ok&&S.mb===2?"고치는 45분 동안 실패가 이어져요. 먼저 되돌려요.":`<b>${dur(WAYB[S.mb][1])}</b> 걸려요.`}</p>`; },
       r:`되돌리는 길은 평소에 연습해 둬요.`,
       scene:S=>{ const ok=WHENB[S.wb][1], t=WAYB[S.mb][1], v2=srv("v2",120,0,{h:104,m:"sun",st:"bad"}), v1=srv("v1",-150,0,{h:104,st:ok?"ok":"off"}), c=part("clock","ck",-10,-190,{w:90,d:90,h:110,t:Math.max(.004,t/60),st:t>30?"bad":"ok"}), b=part("bar","hb",310,40,{w:60,d:54,h:4+Math.sqrt(RPM*.2*t)*1,m:"bad",grow:1}), sw=S.mb===0?part("breaker","sw",120,150,{open:1}):S.mb===2?part("server","v3",120,170,{h:76,m:"green"}):null; return {B:[c,v1,v2,b,...(sw?[sw]:[])],L:[above(v1,ok?"옛 버전":"돌아갈 수 없어요",{tone:ok?"mute":"bad"}),above(v2,"말썽 난 새 버전",{tone:"bad"}),above(c,dur(t),{tone:t>30?"bad":"ok"}),under(b,`실패 ${num(RPM*.2*t)}번`,{tone:"bad"}),...(sw?[under(sw,S.mb?"고친 버전":"새 기능 끔",{tone:"ok"})]:[])],W:[{...link(v2,v1),tone:S.mb===1?"sun":ok?"road":"cut",arrow:S.mb===1},...(sw?[link(v2,sw)]:[])],V:[[310,40,150],[120,190,0]]}; }}
    ]};
})();
