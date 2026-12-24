"use strict";
/* ═════════ 1장 프로그램이 켜지면 ═════════ */
// 메모리 막대: n칸 가운데 on칸에 불이 켜져요
ART.os1Ram=(w,d,h,o)=>{ const off=o.st==="off", n=o.n||6, on=o.on??n, g=w*.9/n; let s=cube(0,0,0,w,d,h,off?MAT.off:MAT.green); for(let i=0;i<Math.floor(w/9);i++) s+=onF(4+i*9,1,5,h*.13,d,off?"#c3c9d0":"#f2bd55"); for(let i=0;i<n;i++) s+=onF(w*.05+i*g+g*.1,h*.26,g*.8,h*.58,d,off?"#7d858f":i<on?"var(--sun)":"#1c2a35",'class="k"'); return s; };
// 저장 장치: 둥근 판과 바늘이 보여요. usb면 꽂는 막대 모양
ART.os1Disk=(w,d,h,o)=>{ const off=o.st==="off"; if(o.usb) return cube(w*.62,d*.24,h*.16,w*.36,d*.52,h*.6,MAT.steel)+onT(w*.74,d*.34,w*.07,d*.12,h*.76,"#35445f")+onT(w*.74,d*.56,w*.07,d*.12,h*.76,"#35445f")+cube(0,0,0,w*.64,d,h,off?MAT.off:MAT[o.m||"sun"])+ico(o.icon||"save","T",w*.32,d/2,h,d*.8,"#23211d",2.4);
  const r=Math.min(w*.32,d*.42), x=w*.37, y=d*.5; return cube(0,0,0,w,d,h,off?MAT.off:MAT.navy)+onT(4,4,w-8,d-8,h,"rgba(255,255,255,.16)")+cyl(x,y,h,r,4,off?MAT.off:MAT.steel)+disc(x,y,h+4,r*.62,"rgba(255,255,255,.4)",NOL)+disc(x,y,h+4,r*.24,"#35445f")+line([[w*.9,d*.84,h+8],[x+r*.35,y+r*.2,h+8]],"var(--outline)",7)+line([[w*.9,d*.84,h+8],[x+r*.35,y+r*.2,h+8]],o.st==="busy"?"#ffc94d":"#e6ecf3",3.4)+onF(w*.08,h*.3,w*.1,h*.36,d,LED[o.st||"ok"],off?NOL:'class="n led l0"'); };
// 화구와 냄비: on이면 불이 켜져요. oven이면 문 달린 오븐
ART.os1Stove=(w,d,h,o)=>{ if(o.oven) return cube(0,0,0,w,d,h,MAT.white)+onF(w*.12,h*.12,w*.76,h*.56,d,"#35445f",'class="k"')+onF(w*.2,h*.22,w*.6,h*.36,d,o.on?"#ffb04d":"#5b6675")+onF(w*.2,h*.76,w*.34,h*.1,d,"#93a3b6")+onF(w*.74,h*.76,w*.12,h*.1,d,o.on?LED.busy:"#6b7280"); const x=w/2, y=d/2, r=Math.min(w,d)*.3; let s=cube(0,0,0,w,d,h,o.st==="off"?MAT.off:MAT.steel)+onF(w*.14,h*.18,w*.72,h*.42,d,"#35445f",'class="k"')+onF(w*.2,h*.74,w*.1,h*.13,d,o.on?LED.busy:"#6b7280")+onF(w*.45,h*.74,w*.1,h*.13,d,"#6b7280")+disc(x,y,h,r*1.12,"#24304a"); if(o.on) for(let i=0;i<9;i++){ const a=i/9*2*Math.PI, [u,v]=P(x+Math.cos(a)*r*.98,y+Math.sin(a)*r*.98,h); s+=`<path class="n" d="M${(u-4).toFixed(1)} ${v.toFixed(1)}q4-15 4-15 0 0 4 15z" style="fill:${i%2?"#ff8a4c":"#ffc94d"}"/>`; } return s+line([[x,y,h+15],[x+r*1.9,y,h+17]],"#24304a",6)+cyl(x,y,h+8,r*.86,17,MAT.navy)+disc(x,y,h+25,r*.68,o.on?"var(--sun)":"#7d8aa0",NOL); };
Object.assign(SIZE,{os1Ram:[132,16,52],os1Disk:[100,78,26],os1Stove:[72,68,46]});

const BOOT=(()=>{
  // 켤 서비스: 이름, 걸리는 시간(초), 먼저 켜져 있어야 하는 것
  const SV=[["기록",1,[]],["화면",3,[0]],["네트워크",4,[0]],["소리",2,[0]],["시간 맞춤",1,[2]],["로그인 창",2,[1]],["백업",3,[4]]];
  const plan=memo((par,fix)=>{ const end=[]; let t=0; const out=[]; SV.forEach(([n,len,need],i)=>{ if(fix===4&&i===6){ out.push(null); return; } const l=fix<4&&i===fix?len/2:len, a=par?Math.max(0,...need.map(k=>end[k])):t; end[i]=a+l; t=end[i]; out.push([a,l]); }); return {out,all:Math.max(...out.filter(Boolean).map(([a,l])=>a+l)),login:end[5]}; });
  // 끝나는 때를 정하는 가장 긴 줄: 마지막에 끝난 것부터 거슬러 올라가요
  const chain=p=>{ const e=i=>p.out[i]?p.out[i][0]+p.out[i][1]:-1; let i=SV.map((_,k)=>k).reduce((a,b)=>e(b)>e(a)?b:a), c=[i]; while(SV[i][2].length){ i=SV[i][2][0]; c.unshift(i); } return c; };
  const FIX=[["그대로",9],["화면",1],["네트워크",2],["소리",3],["백업은 나중에",4]], sec=v=>(v%1?v.toFixed(1):v)+"초";
  const gantt=(p,hot,span=16)=>{ const u=span>12?36:52, x0=-190, y=i=>-150+i*47, end=x0+p.all*u, last=p.out.findLastIndex(q=>q&&q[0]+q[1]===p.all), B=[part("pad","board",x0+u*span/2,-7,{w:u*span+16,d:334,h:4})]; SV.forEach(([n],i)=>{ B.push({id:"nm"+i,x:x0-118,y:y(i)-17,z:0,w:104,d:36,h:10,top:n,ts:17,tone:""}); if(p.out[i]) B.push(part("bar","g"+i,x0+(p.out[i][0]+p.out[i][1]/2)*u,y(i),{z:4,w:p.out[i][1]*u-3,d:32,h:16,m:hot(i)})); }); return {B,L:[{id:"end",x:end+48,y:y(last)-32,z:12,dy:0,text:`${sec(p.all)}에 끝`,tone:"sun"}]}; };
  const kernel=(x,y,o={})=>part("safe","kernel",x,y,{m:"acc",icon:"crown",w:84,d:72,h:80,...o});
  const LOAD=[["펌웨어","펌웨어가 저장 장치의 약속된 자리에서 <b>부트로더</b>를 찾아요."],["부트로더","부트로더가 메모리에 올라왔어요. 작지만 커널이 어디 있는지 알아요."],["부트로더","부트로더가 <b>커널</b>을 찾아 메모리에 올렸어요. 이제 자리를 넘길 차례예요."],["커널","커널이 컴퓨터를 넘겨받았어요. 부트로더가 쓰던 자리는 다시 빈자리예요."]];
  const AWAY=[1,8,24,72,120,240], awayT=h=>h<24?h+"시간":h/24+"일", batt=S=>S.off===0?Math.max(0,100-AWAY[S.aw]):100;
  return {id:"boot",title:"전원을 켜면",sub:"버튼을 누르고 화면이 뜰 때까지, 누가 먼저 일어날까요?",legend:EX,key:"부팅 펌웨어 UEFI BIOS 부트로더 커널 init 서비스 절전 최대 절전 블루스크린",
    init:()=>({step:0,first:0,usb:0,ld:0,die:0,par:1,fix:0,brk:0,off:0,aw:1}), enter:S=>{ S.ld=S.die=S.brk=0; },
    acts:{load:S=>{ S.ld=(S.ld+1)%4; }},
    goals:[["첫 명령이 있는 곳",0],["어느 장치로 켤지 고르기",1],["부트로더와 커널",2],["모두를 켜는 1번 프로세스",3],["나란히 켜면 빠른 까닭",4],["줄여야 할 곳 찾기",5],["커널 모드와 사용자 모드",6],["끄기와 잠자기의 차이",7]],
    hud:S=>BOOT.steps[S.step].hud(S),
    steps:[
      {n:"첫 명령",k:"개념",h:"켠 순간, 메모리는 텅 비어 있어요",
       b:`<p>불 꺼진 가게에 가장 먼저 온 직원처럼, 컴퓨터에도 맨 먼저 일하는 프로그램이 있어요. 메인보드의 작은 칩에 든 <b>펌웨어</b>예요.</p><p>메모리는 전기가 끊기면 내용을 잃어요. 그래서 CPU는 늘 정해진 자리, 곧 이 칩에서 첫 명령을 읽어요.</p>`,
       r:`요즘 PC의 펌웨어는 대개 UEFI예요. 옛것은 BIOS라서 지금도 그렇게 부르는 사람이 많아요.`,
       hud:()=>[["첫 명령","펌웨어에서",1],["메모리","비어 있음",0]],
       scene:()=>{ const f=part("chip","fw",-240,40,{w:76,d:76,m:"violet",icon:"key",c:"#fff"}), c=part("chip","cpu",-20,40,{w:112,d:112,h:34,text:"CPU"}), r=part("os1Ram","ram",220,40,{on:0}), l=part("laptop","pc",-20,-170,{ui:"blank"}); return {B:[l,f,c,r],L:[under(f,"펌웨어"),under(c,"가장 먼저 읽어요",{tone:"sun"}),under(r,"텅 빈 메모리"),above(l,"방금 켰어요",{tone:"mute"})],W:[{...link(f,c),flow:go2(1.4)},link(c,r),link(l,c)]}; }},
      {n:"어디서 켤까",k:"직접 해보기",h:"차례대로 살펴보고 골라요",
       b:`<p>펌웨어는 전등을 확인하듯 부품을 살펴요. 그다음 정해 둔 <b>순서대로</b> 장치를 보며, 켤 수 있는 것을 찾아요.</p>`,
       c:S=>{ const go=S.first&&S.usb===2; return ctl(picks("먼저 볼 곳","first",["저장 장치","USB"],S.first)+GAP+picks("꽂아 둔 USB","usb",["없음","사진만 든 것","설치용"],S.usb))+`<p>${go?"USB에 부트로더가 있어요. <b>설치 화면</b>이 떠요.":S.first?(S.usb?"USB에는 부트로더가 없어요. 보통 다음 차례인 저장 장치로 넘어가요.":"USB가 없으니 다음 차례인 저장 장치에서 켜요."):S.usb===2?"설치용 USB를 꽂아도 <b>저장 장치를 먼저 봐서</b> 평소처럼 켜져요.":"저장 장치에서 부트로더를 찾았어요. 평소처럼 켜져요."}</p>`; },
       r:`새 운영체제를 깔 때 이 순서를 잠깐 바꿔요. 켤 때 특정 키를 눌러 한 번만 고르는 컴퓨터도 많아요.`,
       hud:S=>[["보는 순서",S.first?"USB → 저장 장치":"저장 장치 → USB",0],["켜진 곳",S.first&&S.usb===2?"USB":"저장 장치",1]],
       scene:S=>{ const go=S.first&&S.usb===2, f=part("chip","fw",-250,0,{w:86,d:86,m:"violet",icon:"key",c:"#fff"}), d=part("os1Disk","disk",0,-100,{st:go?"off":"ok"}), u=part("os1Disk","usb",0,100,{usb:1,w:96,d:42,h:20,m:"sun",icon:S.usb===1?"photo":"save",st:S.usb?"ok":"off"}), l=part("laptop","pc",250,0,{ui:"blank",text:go?"설치":"평소",fs:24}), o=S.first?[2,1]:[1,2]; return {B:[f,d,u,l],L:[under(f,"펌웨어"),above(d,`${o[0]}번째 저장 장치`,{tone:go?"mute":"ok"}),under(u,`${o[1]}번째 ${S.usb?"USB":"(빈 자리)"}`,{tone:go?"ok":"mute"}),above(l,go?"설치 화면":"평소 화면",{tone:"sun"})],W:[{...link(f,d,{at:-130}),flow:go?null:go2(1.4)},{...link(f,u,{at:-130}),flow:S.first&&S.usb?go2(1.4,go?"sun":"bad"):null},{...link(d,l,{at:130}),flow:go?null:go2(1.4)},{...link(u,l,{at:130}),flow:go?go2(1.4):null}]}; }},
      {n:"이어달리기",k:"직접 해보기",h:"작은 것이 큰 것을 데려와요",
       b:`<p>펌웨어는 운영체제를 잘 몰라요. 그래서 작은 프로그램 <b>부트로더</b>만 불러요. 부트로더가 운영체제의 핵심인 <b>커널</b>을 데려와요.</p>`,
       c:S=>ctl(act("load",S.ld===3?"처음부터":"다음으로"))+`<p>${LOAD[S.ld][1]}</p>`,
       r:`시큐어 부트를 켜 두면 믿을 만한 서명이 있는 것만 실행해요. 누가 부트로더를 몰래 바꿔 두는 일을 막아 줘요.`,
       hud:S=>[["지금 맡은 쪽",LOAD[S.ld][0],1],["메모리에 있는 것",["없음","부트로더","부트로더 + 커널","커널"][S.ld],0]],
       scene:S=>{ const d=part("os1Disk","disk",-250,0,{w:120,d:94,st:S.ld<3?"busy":"ok"}), p=part("pad","mem",110,0,{w:330,d:130}), B=[d,p], L=[above(d,"저장 장치",{tone:"mute"}),under(p,"메모리")]; if(S.ld===1||S.ld===2){ const b=part("pack","bl",10,0,{z:10,w:52,d:48,h:36,m:"sun"}); B.push(b); L.push(above(b,"부트로더",{tone:"sun"})); } if(S.ld>1){ const k=kernel(180,0,{z:10}); B.push(k); L.push(above(k,S.ld===3?"커널이 맡았어요":"커널",{tone:S.ld===3?"ok":""})); } return {B,L,W:[{...link(d,p),flow:S.ld<3?go2(1.3,S.ld?"acc":"sun"):null}],V:[[180,0,100]]}; }},
      {n:"1번",k:"직접 해보기",h:"커널이 첫 프로세스를 켜요",
       b:`<p>커널은 장치를 준비한 뒤 <b>1번 프로세스</b>를 켜요. 1번은 점장처럼 다른 일꾼(서비스)을 차례로 켜고, 쓰러지면 돌봐요.</p>`,
       c:S=>ctl(picks("누가 멈출까요?","die",["아무도","네트워크 담당","1번"],S.die))+`<p>${["1번이 켠 서비스들이 뒤에서 조용히 일해요.","다시 켜도록 정해 두었다면 1번이 알아채고 <b>새로 켜요.</b> 컴퓨터는 멀쩡해요.","돌볼 사람이 사라졌어요. 리눅스 커널은 더 할 수 없다고 보고 <b>컴퓨터를 멈춰요.</b>"][S.die]}</p>`,
       r:`리눅스에서는 systemd가 1번을 맡는 경우가 많아요. macOS에서는 launchd가 맡아요.`,
       hud:S=>[["1번 프로세스",S.die===2?"멈춤":"일하는 중",S.die===2?1:0],["네트워크",["켜짐","다시 켜는 중","멈춤"][S.die],1]],
       scene:S=>{ const x=S.die===2, k=kernel(-280,0,x?{m:"bad",icon:"x"}:{}), one=part("person","one",-90,0,{w:46,d:46,h:78,m:x?"off":"sun"}), v=[["globe","네트워크"],["bell","소리"],["key","로그인"]].map(([i,t],j)=>({...part("monitor","sv"+j,140,(j-1)*150,{w:112,d:52,h:92,icon:x?"x":i,c:x?"#ff6b57":j===0&&S.die===1?"#ffc94d":"#7cc4ff",m:"acc"}),t})); return {B:[k,one,...v],L:[under(k,"커널"),above(one,x?"1번 멈춤":"1번",{tone:x?"bad":"sun"}),...v.map((b,j)=>above(b,j===0&&S.die===1?"다시 켜는 중":b.t,{tone:x?"mute":j===0&&S.die===1?"sun":"ok"}))],W:[link(k,one),...v.map((b,j)=>({...link(one,b,{at:10}),tone:x?"cut":"road",flow:x?null:j===0&&S.die===1?go2(.9):null}))]}; }},
      {n:"나란히",k:"직접 해보기",h:"기다릴 것 없는 일은 함께 켜요",legend:"한꺼번에 켜는 수에 끝이 없다고 보고 계산했어요.",
       b:`<p>시간 맞춤은 네트워크가 켜진 뒤에야 할 수 있어요. 이런 <b>앞뒤 관계</b>만 지키면, 나머지는 함께 켜도 돼요.</p>`,
       c:S=>{ const p=plan(S.par); return ctl(picks("켜는 방법","par",["하나씩","나란히"],S.par))+`<p>${S.par?`<b>${sec(p.all)}</b> 만에 다 켜졌어요. 하나씩 켤 때보다 ${sec(plan(0).all-p.all)} 빨라요. 기다릴 것이 없는 일들이 겹쳤기 때문이에요.`:`일곱 개를 한 줄로 켜면 걸리는 시간을 모두 더해야 해요. <b>${sec(p.all)}</b>예요.`}</p>`; },
       r:`서비스마다 ‘무엇이 먼저 있어야 하는지’를 적어 두면, 1번 프로세스가 순서를 스스로 정해요.`,
       hud:S=>[["모두 켜짐",sec(plan(S.par).all),1],["로그인 창",sec(plan(S.par).login),0]],
       scene:S=>{ const p=plan(S.par); return gantt(p,i=>["navy","acc","sun","violet","teal","acc","green"][i]); }},
      {n:"가장 긴 줄",k:"직접 해보기",h:"어디를 줄여야 빨라질까요?",legend:"노란 막대가 끝나는 때를 정하는 가장 긴 줄이에요.",
       b:`<p>나란히 켜면 전체 시간은 <b>이어진 줄 가운데 가장 긴 줄</b>이 정해요. 하나를 골라 절반으로 줄여 보세요.</p>`,
       c:S=>{ const p=plan(1,FIX[S.fix][1]); return ctl(picks("절반으로 줄일 것","fix",FIX.map(f=>f[0]),S.fix))+`<p>${["기록, 네트워크, 시간 맞춤, 백업이 한 줄로 이어져 9초예요.","모두 켜지는 때는 그대로 9초예요. 그래도 <b>로그인 창이 1.5초 빨리</b> 떠서 빨라졌다고 느껴요.","가장 긴 줄에 있어서 줄인 2초가 <b>그대로 빨라져요.</b>","긴 줄에 없어서 줄여도 <b>아무 소용이 없어요.</b>","급하지 않은 일을 뒤로 미루니 6초 만에 끝나요. 새로 만든 것이 하나도 없는데도요."][S.fix]}</p>`; },
       r:`그래서 켤 때 저절로 뜨는 앱을 줄이면 컴퓨터가 빨리 준비돼요. 다만 긴 줄에 있는 앱이어야 차이가 커요.`,
       hud:S=>{ const p=plan(1,FIX[S.fix][1]); return [["모두 켜짐",sec(p.all),1],["로그인 창",sec(p.login),0]]; },
       scene:S=>{ const p=plan(1,FIX[S.fix][1]), c=chain(p); return gantt(p,i=>c.includes(i)?"sun":"steel",10); }},
      {n:"두 구역",k:"직접 해보기",h:"커널과 앱은 힘이 달라요",
       b:`<p>CPU에는 두 가지 상태가 있어요. 뭐든 할 수 있는 <b>커널 모드</b>와, 할 수 있는 일이 적은 <b>사용자 모드</b>예요. 앱은 사용자 모드에서 돌아요.</p>`,
       c:S=>ctl(picks("어디가 고장 날까요?","brk",["멀쩡함","앱 하나","커널 안"],S.brk))+`<p>${["커널이 바닥처럼 모두를 받쳐요. 앱은 그 위 자기 자리에서만 일해요.","고장이 <b>그 앱 안에서</b> 멈춰요. 커널이 그 앱만 치우면 돼요.","모두를 받치던 바닥이 무너졌어요. <b>컴퓨터 전체</b>가 멈출 수 있어요."][S.brk]}</p>`,
       r:`윈도우의 파란 화면이 이런 때 떠요. 장치를 다루는 드라이버도 커널 안에서 도는 것이 많아서, 잘못되면 크게 번져요.`,
       hud:S=>[["멈춘 앱",["0개","1개","3개"][S.brk],1],["컴퓨터",S.brk===2?"멈춤":"일하는 중",0]],
       scene:S=>{ const x=S.brk===2, base={id:"base",x:-240,y:-80,z:0,w:480,d:160,h:52,face:x?"커널 고장":"커널",fs:28,tone:x?"bad":"dark"}, v=["chat","photo","play"].map((i,j)=>part("monitor","ap"+j,-150+j*150,0,{z:52,w:110,d:52,h:96,icon:x||S.brk===1&&j===1?"x":i,c:x||S.brk===1&&j===1?"#ff6b57":"#7cc4ff"})); return {B:[base,...v],L:v.map((b,j)=>above(b,x?"멈춤":S.brk===1&&j===1?"이 앱만 멈춤":["채팅","사진","영상"][j],{tone:x||S.brk===1&&j===1?"bad":"ok"}))}; }},
      {n:"끄기와 잠자기",k:"직접 해보기",h:"하던 일을 어디에 두고 쉴까요?",legend:"가득 찬 배터리가 잠자는 동안 한 시간에 1%씩 준다고 본 예시예요.",
       b:`<p><b>잠자기</b>는 메모리만 켜 두고, <b>최대 절전</b>은 메모리 내용을 저장 장치에 적고 꺼요. 완전 끄기는 다 치우고 꺼요.</p>`,
       c:S=>{ const b=batt(S); return ctl(picks("어떻게 쉴까요?","off",["잠자기","최대 절전","완전 끄기"],S.off)+range("자리를 비우는 시간","aw",S.aw,0,5,1,awayT(AWAY[S.aw]),"1시간","10일"))+`<p>${S.off===2?"다음에 켤 때 처음부터 다시 켜요. 열어 둔 창은 남지 않아요.":S.off===1?"전기를 거의 안 써요. 깨울 때 저장 장치에서 읽어 와 <b>하던 화면 그대로</b> 열려요.":b?`바로 깨어나요. 대신 배터리가 <b>${100-b}%</b> 줄었어요.`:"배터리가 다 닳았어요. 메모리가 꺼지며 <b>저장 안 한 일이 사라져요.</b>"}</p>`; },
       r:`먼저 잠자다가 배터리가 적어지면 최대 절전으로 바꾸는 기기도 많아요. 두 가지의 좋은 점을 함께 써요.`,
       hud:S=>[["남은 배터리",batt(S)+"%",1],["하던 일",S.off===2?"새로 시작":batt(S)?"그대로":"사라짐",0]],
       scene:S=>{ const b=batt(S), z=S.off===0, l=part("laptop","pc",-230,0,{ui:"blank"}), r=part("os1Ram","ram",20,-90,z&&b?{on:6}:{st:"off"}), d=part("os1Disk","disk",20,110,{st:S.off===1?"ok":"off"}), k=part("bucket","bt",240,0,{n:Math.ceil(b/10),max:10,w:84,d:84,h:120}), B=[l,r,d,k]; if(S.off===1) B.push(part("doc","sv",20,110,{z:34,w:44,h:50,m:"sun"})); return {B,L:[above(l,["쿨쿨","깊은 잠","꺼짐"][S.off],{tone:"mute"}),above(r,z?(b?"메모리 켜짐":"내용이 사라짐"):"메모리 꺼짐",{tone:z?(b?"ok":"bad"):"mute"}),under(d,S.off===1?"여기에 적어 뒀어요":"저장 장치",{tone:S.off===1?"sun":"mute"}),above(k,`배터리 ${b}%`,{tone:b<30?"bad":"ok"})],W:[link(l,r,{at:-100}),{...link(r,d),flow:S.off===1?go2(1.6):null}]}; }}
    ]};
})();

const PROCESS=(()=>{
  const SEG=[["코드","navy",0,50],["데이터","violet",50,50],["힙","sun",100,56],["스택","acc",208,46]];
  const PUT=[["프로그램의 명령",0,"gear","요리법 그 자체예요. 도는 동안 바뀌지 않게 <b>읽기만</b> 되도록 막아 두는 것이 보통이에요."],["최고 점수",1,"crown","켤 때부터 끌 때까지 쓰는 값은 <b>데이터</b> 자리에 두어요. 크기가 미리 정해져 있어요."],["방금 연 사진",2,"photo","얼마나 클지 열어 봐야 알아요. 필요할 때 빌리는 <b>힙</b>에 두어요. 힙은 위로 자라요."],["함수의 잠깐 값",3,"hash","계산하는 동안만 쓰는 값은 <b>스택</b>에 쌓고, 함수가 끝나면 바로 치워요."]];
  const ST=["준비","실행","기다림"], WAITS=[50,80,90], use=(p,n)=>1-Math.pow(p/100,n);
  const MOVE={get:[1,"CPU를 받아 <b>실행</b>해요. 코어 하나에서는 한 번에 하나만 실행할 수 있어요."],out:[0,"시간을 다 써서 <b>준비</b> 줄로 돌아왔어요. 할 일이 남아 있으니 곧 다시 불려요."],ask:[2,"파일을 부탁하고 <b>기다림</b>으로 갔어요. 그동안 CPU는 다른 프로그램이 써요."],come:[0,"파일이 왔어요. 그래도 바로 실행되지 않고 <b>준비</b> 줄에 다시 서요."]};
  const go=k=>S=>{ S.st=MOVE[k][0]; S.last=k; };
  const FORK=[["셸만 있어요","검은 창에서 명령을 기다리는 프로그램이 <b>셸</b>이에요. ‘목록 보기’를 실행해 볼까요?"],["복제(fork)","셸이 자기를 <b>똑같이 복제</b>했어요. 내용은 같고 번호만 달라요."],["변신(exec)","복제된 쪽이 ‘목록 보기’ 프로그램으로 <b>갈아입었어요.</b> 번호 101은 그대로예요."],["끝","자식이 일을 끝내고 <b>끝난 값 0</b>을 남겼어요. 0은 ‘잘됐어요’라는 뜻이에요."]];
  const KILL=[["앱이 부탁을 받고 <b>글을 저장한 뒤</b> 스스로 끝났어요. 가장 좋은 끝이에요.","앱이 멍하니 멈춰서 부탁을 읽지 못해요. <b>아직 그대로 떠 있어요.</b>"],["커널이 바로 치웠어요. 앱은 정리할 틈이 없어서 <b>쓰던 글이 사라져요.</b>","멈춘 앱도 바로 사라져요. 저장 안 한 글은 못 살리지만, 이럴 때 쓰는 방법이에요."]];
  const PS=[[1,"init",0,12],[350,"브라우저",6,410],[362,"탭 하나",88,690],[407,"백업",3,60],[519,"사진 편집",0,1200]], by=k=>PS.map((p,i)=>[...p,i]).sort((a,b)=>k?b[k+1]-a[k+1]:a[0]-b[0]);
  const win=(id,x,y,o={})=>part("monitor",id,x,y,{w:120,d:54,h:100,...o});
  return {id:"process",title:"실행 중인 프로그램",sub:"요리법은 하나여도, 불 위의 요리는 여러 개일 수 있어요.",legend:EX,key:"프로세스 PID fork exec 좀비 고아 SIGTERM SIGKILL 신호 종료 코드 상태 ps 작업 관리자 메모리 배치",
    init:()=>({step:0,ps:[501],nid:502,put:0,st:0,last:"",p:1,n:3,fk:0,z:0,got:0,care:1,gone:0,sig:0,hung:0,by:0}),
    enter:S=>{ S.ps=[501]; S.nid=502; S.st=S.fk=S.z=S.got=S.gone=0; S.last=""; },
    acts:{open:S=>{ if(S.ps.length<4) S.ps.push(S.nid++); }, close:S=>{ S.ps.shift(); }, get:go("get"), out:go("out"), ask:go("ask"), come:go("come"), fork:S=>{ S.fk=(S.fk+1)%4; },
      done:S=>{ if(S.gone) return; if(S.care) S.got++; else if(S.z<5) S.z++; }, bye:S=>{ S.gone=S.gone?0:1; S.z=0; }},
    changed:(S,k)=>{ if(k==="care"&&S.care){ S.got+=S.z; S.z=0; } },
    goals:[["파일과 프로세스의 차이",0],["메모리를 쓰는 네 자리",1],["준비, 실행, 기다림",2],["여럿을 함께 켜 두는 까닭",3],["복제하고 갈아입기",4],["끝난 값과 좀비",5],["부탁해서 끝내기, 바로 끝내기",6],["프로세스 표 읽기",7]],
    hud:S=>PROCESS.steps[S.step].hud(S),
    steps:[
      {n:"요리법과 요리",k:"직접 해보기",h:"파일은 하나, 실행은 여러 개",
       b:`<p>저장 장치에 든 프로그램 파일은 <b>요리법</b>이에요. 그걸 메모리에 올려 실제로 돌리는 것이 요리, 곧 <b>프로세스</b>예요.</p>`,
       c:S=>ctl(act("open",S.ps.length<4?"메모장 하나 더 열기":"네 개까지만 열어요")+(S.ps.length?act("close",`${S.ps[0]}번 닫기`,1):""))+`<p>${!S.ps.length?"프로세스는 모두 사라졌지만 <b>파일은 그대로</b>예요. 언제든 다시 열 수 있어요.":S.ps.length===1?"메모장이 하나 떠 있어요. 하나 더 열어 보세요.":`같은 파일에서 나왔지만 ${S.ps.length}개는 <b>서로 남남</b>이에요. 한쪽에 쓴 글이 다른 쪽에 나타나지 않아요.`}</p>`,
       r:`프로세스마다 받는 번호를 PID라고 해요. 끝난 번호는 한동안 쓰지 않다가 나중에 다시 쓰기도 해요.`,
       hud:S=>[["프로그램 파일","1개",0],["프로세스",S.ps.length+"개",1]],
       scene:S=>{ const d=part("os1Disk","disk",-260,0,{w:116,d:92}), f=part("doc","file",-260,0,{z:34,w:52,h:58,m:"sun"}), v=S.ps.map((n,i)=>win("w"+n,20+(i%2)*190,(Math.floor(i/2)?1:-1)*95*(S.ps.length>2?1:0),{text:"글",c:"#fff",fs:30})); return {B:[d,f,...v],L:[under(d,"메모장 파일",{tone:"sun"}),...v.map((b,i)=>above(b,S.ps[i]+"번",{tone:"ok"}))],W:v.length?[{p:[[-190,0,2],[-90,0,2]],tone:"road",arrow:1,flow:go2(1.2)}]:[],V:[[270,-95,0],[270,95,0]]}; }},
      {n:"네 자리",k:"직접 해보기",h:"메모리를 네 자리로 나눠 써요",
       b:`<p>조리대에도 칼 자리, 재료 자리가 따로 있듯이, 프로세스의 메모리도 쓰임에 따라 자리를 나눠요. 물건을 골라 보세요.</p>`,
       c:S=>ctl(picks("어디에 둘까요?","put",PUT.map(p=>p[0]),S.put))+`<p>${PUT[S.put][3]}</p>`,
       r:`단순하게 그린 그림이에요. 스택과 힙이 자라고 치워지는 모습은 ‘스택과 힙’ 레슨에서 더 봐요.`,
       hud:S=>[["고른 것",PUT[S.put][0],0],["두는 자리",SEG[PUT[S.put][1]][0],1]],
       scene:S=>{ const at=PUT[S.put][1], x=110, B=[part("pad","mem",x,0,{w:210,d:150,h:8})], L=[]; SEG.forEach(([t,m,z,h],i)=>{ B.push(part("bar","seg"+i,x,0,{z:z+8,w:150,d:96,h,m:i===at?m:"steel"})); L.push({id:"s"+i,x:x+75,y:48,z:z+8+h/2,dy:0,text:t,tone:i===at?"sun":"mute"}); }); B.push({id:"gap",x:x-75,y:-48,z:164,w:150,d:96,h:52,tone:"ghost thin"}); const it=win("it",-200,0,{icon:PUT[S.put][2],w:130,h:108}), s=SEG[at], y=s[2]+8+s[3]/2; return {B:[...B,it],L:[...L.map(l=>({...l,x:l.x+20,y:l.y-20})),above(it,PUT[S.put][0])],W:[{p:[[-128,0,60],[-40,48,60],[-40,48,y],[30,48,y]],tone:"sun",arrow:1,over:1}]}; }},
      {n:"세 상태",k:"직접 해보기",h:"준비, 실행, 기다림을 오가요",
       b:`<p>프로세스는 늘 셋 중 하나예요. 불을 기다리는 <b>준비</b>, 불 위에 있는 <b>실행</b>, 재료가 오길 바라는 <b>기다림</b>이에요.</p>`,
       c:S=>ctl(S.st===0?act("get","CPU 받기"):S.st===1?act("out","시간 다 쓰기")+act("ask","파일 부탁하기",1):act("come","파일 도착"))+`<p>${S.last?MOVE[S.last][1]:"노란 사람이 우리 프로그램이에요. 지금은 줄에 서 있어요."}</p>`,
       r:`기다리는 프로세스는 CPU를 쓰지 않아요. 그래서 수백 개가 떠 있어도 컴퓨터가 조용할 수 있어요.`,
       hud:S=>[["우리 프로그램",ST[S.st],1],["CPU를 쓰는 쪽",S.st===1?"우리":"다른 프로그램",0]],
       scene:S=>{ const r=part("pad","ready",-200,90,{w:180,d:110}), c=part("chip","cpu",40,-110,{w:110,d:110,h:34,text:"CPU"}), w=part("pad","wait",220,90,{w:170,d:110}), k=part("os1Disk","disk",255,90,{z:10,w:78,d:62,h:22,st:S.st===2?"busy":"ok"}), at=[[-250,90,10],[40,-110,34],[175,90,10]][S.st], man=(id,[x,y,z],m)=>part("person",id,x,y,{z,m,h:62,w:38,d:38}), o1=S.st===1?[-250,90,10]:[40,-110,34], B=[r,c,w,k,man("me",at,"sun"),man("o1",o1,"acc"),man("o2",[-170,90,10],"violet")]; const T=(k,p)=>({p:p.map(q=>[...q,2]),tone:S.last===k?"sun":"road",arrow:1}); return {B,L:[under(r,"준비",{tone:S.st===0?"sun":"mute"}),{id:"run",x:40,y:-110,z:34,dy:-92,text:"실행",tone:S.st===1?"sun":"mute"},under(w,"기다림",{tone:S.st===2?"sun":"mute"})],W:[T("get",[[-225,26],[-225,-125],[-24,-125]]),T("out",[[-24,-90],[-185,-90],[-185,26]]),T("ask",[[104,-110],[220,-110],[220,26]]),T("come",[[126,90],[-101,90]])]}; }},
      {n:"함께 켜 두기",k:"직접 해보기",h:"기다리는 동안 다른 요리를 해요",legend:"코어 하나이고, 프로그램마다 따로 기다린다고 보고 계산했어요.",
       b:`<p>프로그램은 기다리는 시간이 많아요. 하나만 켜면 그동안 CPU가 놀아요. 여럿을 켜 두면 <b>누군가는</b> 할 일이 있어요.</p>`,
       c:S=>{ const p=WAITS[S.p], u=use(p,S.n); return ctl(pickN("기다리는 시간의 비율","p",[0,1,2],S.p,"").replace(/>(\d)</g,(m,i)=>`>${WAITS[i]}%<`)+range("함께 켜 둔 프로그램","n",S.n,1,12,1,S.n+"개","1개","12개"))+`<p>${S.n===1?`하나뿐이면 CPU는 ${100-p}%만 일해요.`:`모두 함께 기다리는 때는 ${p/100}<sup>${S.n}</sup> = ${pct(1-u)}예요.`} CPU는 <b>${pct(u)}</b> 바빠요.${u>.95?" 이만하면 더 켜도 얻을 것이 없어요.":""}</p>`; },
       r:`한 프로그램이 기다릴 때 다른 것을 끼워 넣는 이 생각에서 지금의 운영체제가 자라났어요.`,
       hud:S=>[["함께 켠 수",S.n+"개",0],["CPU가 바쁜 시간",pct(use(WAITS[S.p],S.n)),1]],
       scene:S=>{ const B=chart(seq(12,i=>use(WAITS[S.p],i+1)),{sp:46,w:36,d:62,unit:190,id:"u",tone:i=>i===S.n-1?"sun":i<S.n?"acc":"steel"}); return {B,L:[above(B[S.n-1],`${S.n}개 → ${pct(use(WAITS[S.p],S.n))}`,{tone:"sun"})],V:[[250,0,190]]}; }},
      {n:"복제와 변신",k:"직접 해보기",h:"부모가 자식 프로세스를 만들어요",
       b:`<p>새 프로세스는 이미 있던 프로세스가 만들어요. 리눅스는 이 일을 둘로 나눠요. 먼저 <b>복제</b>하고, 그다음 <b>변신</b>해요.</p>`,
       c:S=>ctl(act("fork",["복제하기","변신하기","끝내기","처음부터"][S.fk]))+`<p>${FORK[S.fk][1]}</p>`,
       r:`이 두 부탁의 이름이 fork와 exec예요. 윈도우는 보통 새 프로세스를 한 번에 만드는 방식을 써요.`,
       hud:S=>[["지금",FORK[S.fk][0],1],["프로세스",S.fk===1||S.fk===2?"100, 101번":"100번",0]],
       scene:S=>{ const a=win("sh",-190,30,{text:"$",fs:34,w:134,h:112}), B=[a], L=[above(a,"셸 100번",{tone:"sun"})], W=[]; if(S.fk){ const c=win("ch",130,30,S.fk===1?{text:"$",fs:34,w:134,h:112}:{icon:S.fk===3?"check":"search",w:134,h:112,...(S.fk===3?{c:"#5fe08a"}:{})}); B.push(c); L.push(above(c,["","셸 101번","목록 보기 101번","끝난 값 0"][S.fk],{tone:["","sun","ok","mute"][S.fk]})); W.push({...link(a,c,{back:S.fk===3}),arrow:1,flow:go2(1.6,S.fk===3?"green":"sun",1)}); } if(S.fk<3){ const d=part("os1Disk","disk",130,-160,{w:92,d:72,h:24,st:S.fk===2?"busy":"ok"}); B.push(d); L.push({...under(d,"목록 보기 파일"),x:d.x+d.w,y:d.y+d.d/2-60,dy:-10}); if(S.fk===2) W.push({p:[[130,-114,2],[130,-10,2]],tone:"sun",arrow:1}); } return {B,L,W,V:[[220,-160,0],[220,60,0]]}; }},
      {n:"끝난 값",k:"직접 해보기",h:"받아 가지 않으면 표에 남아요",
       b:`<p>자식이 끝나면 잘됐는지를 적은 <b>끝난 값</b>만 남아요. 부모가 받아 가야 표에서 지워져요. 안 받아 가면 <b>좀비 프로세스</b>가 돼요.</p>`,
       c:S=>ctl(picks("부모가 끝난 값을","care",["안 받아요","받아 가요"],S.care)+GAP+act("done",S.gone?"부모가 없어요":"자식 하나 끝내기")+act("bye",S.gone?"부모 되살리기":"부모도 끝내기",1))+`<p>${S.gone?"부모가 사라지면 <b>1번 프로세스</b>가 남은 자식을 맡아요. 끝난 값을 대신 받아서 표를 치워 줘요.":S.z?`이미 끝났는데 표에 <b>${S.z}줄</b>이 남았어요. 메모리는 돌려줬지만, 표가 가득 차면 새로 켤 수 없어요.`:S.got?`${S.got}개의 끝난 값을 받았어요. 표가 깨끗해요.`:"자식을 끝내 보세요."}</p>`,
       r:`좀비는 이미 끝났으니 다시 끝낼 수 없어요. 고쳐야 할 쪽은 값을 안 받아 가는 부모예요.`,
       hud:S=>[["받아 간 값",S.got+"개",0],["표에 남은 좀비",S.z+"개",1]],
       scene:S=>{ const p=S.gone?part("person","one",-250,0,{w:46,d:46,h:80,m:"acc"}):part("person","pa",-250,0,{w:46,d:46,h:80,m:"sun"}), t=part("pad","tbl",80,0,{w:430,d:110}), B=[p,t]; seq(5,i=>B.push(i<S.z?part("person","z"+i,-85+i*82,0,{z:10,w:42,d:42,h:62,m:"off"}):part("pad","sl"+i,-85+i*82,0,{z:10,w:62,d:72,h:3}))); if(!S.gone) seq(Math.min(5,S.got),i=>B.push(part("pack","ok"+i,-250,95,{z:i*22,w:52,d:44,h:20,m:"white",text:"0"}))); return {B,L:[above(p,S.gone?"1번":"부모",{tone:S.gone?"":"sun"}),under(t,"프로세스 표"),...(S.z?[above(B[2],`좀비 ${S.z}개`,{tone:"bad"})]:[])],W:[{p:[[-145,0,2],[-215,0,2]],tone:S.care||S.gone?"road":"cut",arrow:S.care||S.gone?1:0,flow:S.care||S.gone?go2(1.3,"green",1):null}],V:[[80,0,90]]}; }},
      {n:"끝내기",k:"직접 해보기",h:"부탁할까요, 바로 치울까요?",
       b:`<p>프로세스를 끝낼 때는 <b>신호</b>를 보내요. 정리하고 끝내 달라는 신호와, 커널이 곧바로 치우는 신호가 있어요.</p>`,
       c:S=>ctl(picks("보낼 신호","sig",["끝내 주세요","당장 끝내기"],S.sig)+GAP+picks("글쓰기 앱은","hung",["멀쩡해요","멈췄어요"],S.hung))+`<p>${KILL[S.sig][S.hung]}</p>`,
       r:`리눅스 이름은 SIGTERM과 SIGKILL이에요. 먼저 부탁하고, 몇 초 지나도 그대로면 바로 끝내는 순서가 좋아요.`,
       hud:S=>[["앱",!S.sig&&S.hung?"아직 떠 있음":"끝났음",1],["쓰던 글",S.sig?"사라짐":S.hung?"저장 안 됨":"저장됨",0]],
       scene:S=>{ const ok=!S.sig&&!S.hung, stay=!S.sig&&S.hung, u=part("laptop","me",-270,0,{ui:"web"}), m=win("app",10,0,{w:140,h:116,icon:stay?"clock":ok?"check":"x",c:stay?"#ffc94d":ok?"#5fe08a":"#ff6b57"}), d=part("os1Disk","disk",270,0,{st:ok?"ok":"off"}), B=[u,m,d]; if(ok) B.push(part("doc","dc",270,0,{z:32,w:48,h:54,m:"sun"})); return {B,L:[under(u,"나"),{id:"sg",x:-130,y:0,z:0,dy:-32,text:S.sig?"당장!":"끝내 주세요",tone:S.sig?"bad":"sun"},above(m,stay?"대답이 없음":ok?"정리하고 끝남":"바로 사라짐",{tone:stay?"sun":ok?"ok":"bad"}),under(d,ok?"글이 남았어요":"저장된 글 없음",{tone:ok?"ok":"mute"})],W:[{...link(u,m),flow:go2(1.4,S.sig?"bad":"sun")},{...link(m,d),tone:ok?"road":"cut",flow:ok?go2(1.4,"green"):null}]}; }},
      {n:"표 읽기",k:"직접 해보기",h:"누가 많이 쓰고 있나요?",
       b:`<p>작업 관리자나 ps 명령은 <b>프로세스 표</b>를 보여 줘요. 줄 세우는 기준을 바꾸면 다른 것이 보여요.</p>`,
       c:S=>ctl(picks("무엇으로 줄 세울까요?","by",["번호","CPU","메모리"],S.by))+table(["번호","이름","CPU","메모리"],by(S.by).map(p=>[p[0],p[1],p[2]+"%",num(p[3])+"MB"]))+`<p>${["번호가 작으면 먼저 켜진 때가 많아요.","탭 하나가 코어 하나를 거의 다 써요.","CPU를 안 쓰는 앱이 메모리는 가장 커요."][S.by]}</p>`,
       hud:S=>[["맨 앞",by(S.by)[0][1],1],["보는 기준",["번호","CPU","메모리"][S.by],0]],
       scene:S=>{ const L0=by(S.by), v=k=>S.by===2?k[3]/1200:k[2]/88, B=[]; L0.forEach((p,i)=>{ const x=-220+i*110, n=p[4]; B.push(part("bar","p"+n,x,-40,{w:74,d:62,h:6+v(p)*150,m:i===0?"sun":"acc",grow:1}),{id:"c"+n,x:x-50,y:22,z:0,w:100,d:52,h:10,top:p[1],ts:19,tone:""}); }); const t=L0.reduce((a,b)=>v(b)>v(a)?b:a), i=L0.indexOf(t); return {B,L:[above(B[i*2],S.by===2?num(t[3])+"MB":`CPU ${t[2]}%`,{tone:"sun"})],V:[[220,0,150]]}; }}
    ]};
})();

const SYSCALL=(()=>{
  const kernel=(x,y,o={})=>part("safe","kernel",x,y,{m:"acc",icon:"crown",w:84,d:72,h:80,...o}), win=(id,x,y,o={})=>part("monitor",id,x,y,{w:120,d:54,h:100,...o});
  // 여덟 칸짜리 선반에 두 앱이 네 칸씩 적어요
  const shelf=via=>{ const s=Array(8).fill(-1); for(let i=0;i<4;i++) for(const who of [0,1]){ let k=i; if(via) while(s[k]>=0) k++; s[k]=who; } return s; };
  const MODE=[["사용자 모드","앱이 자기 일을 해요. 파일이 필요해져서 <b>부탁 명령</b>을 내려요."],["커널 모드","CPU가 <b>커널 모드</b>로 바뀌며 커널의 정해진 입구로 들어와요. 앱이 입구를 고를 수는 없어요."],["커널 모드","커널이 ‘이 앱이 봐도 되는 파일인가’를 <b>살핀 뒤</b> 대신 읽어 와요."],["사용자 모드","모드를 되돌리고 앱으로 돌아가요. 앱은 멈췄던 다음 줄부터 이어 가요."]];
  const CALL=[["read",0,"어느 파일, 담을 곳, 몇 바이트","읽은 바이트 수"],["write",1,"어느 파일, 내용, 몇 바이트","적은 바이트 수"],["getpid",39,"없음","내 프로세스 번호"],["exit",60,"끝난 값","돌아오지 않아요"],["없는 번호",999,"아무거나","‘그런 부탁은 없어요’"]];
  const SIZE1=1048576, BUF=[1,16,256,4096,65536,1048576], bn=["1바이트","16바이트","256바이트","4KB","64KB","1MB"], calls=b=>SIZE1/b, cost=b=>calls(b)*.2+SIZE1*.0001, us=v=>v>=1000?(v/1000).toFixed(v<10000?1:0)+"ms":Math.round(v)+"µs";
  const FULL=4;
  const ERR=[["없는 파일","ENOENT","2번","search","이름을 다시 확인해 달라고 해요.","빈 내용을 받은 줄 알고 <b>엉뚱한 화면</b>을 보여 줘요."],["남의 파일","EACCES","13번","lock","볼 권한이 없다고 알려 줘요.","왜 안 되는지 모른 채 <b>그냥 멈춘 것처럼</b> 보여요."],["꽉 찬 저장 장치","ENOSPC","28번","save","자리를 비워 달라고 하고, 글을 메모리에 지켜요.","저장된 줄 알고 창을 닫아서 <b>글이 사라져요.</b>"],["아직 안 온 소식","EAGAIN","11번","clock","고장이 아니에요. 조금 뒤에 다시 물어봐요.","고장인 줄 알고 <b>멀쩡한 연결을 끊어요.</b>"]];
  const WAY=[["앱","앱이 print(“안녕”)을 실행해요.","app"],["라이브러리","프로그램에 함께 든 <b>라이브러리</b>가 글자를 모아 두었다가 write를 불러요.","lib"],["커널","커널이 글자를 받아 <b>터미널 앱</b>에게 건네요. 커널은 글꼴을 몰라요.","kernel"],["터미널","터미널 앱이 글꼴에서 ‘안’과 ‘녕’의 모양을 찾아 <b>그림</b>으로 그려요.","term"],["화면","창들을 한 장으로 모아 화면에 내보내요. 이제 눈에 보여요!","scr"]];
  const TR=[["파일 보기",[['openat("시.txt")',"= 3"],["read(3, 4096)","= 812"],["write(1, 812)","= 812"],["read(3, 4096)","= 0"]],[1,2,1],"3은 연 파일에 붙은 번호표예요. 마지막 read가 0이면 <b>다 읽었다</b>는 뜻이에요."],["꺼지는 앱",[['openat("/etc/a.conf")',"= -1 ENOENT"],['openat("~/a.conf")',"= -1 ENOENT"],["exit(1)",""]],[2,0,0],"설정 파일을 두 곳에서 찾다 포기했어요. <b>찾는 자리</b>까지 알 수 있어요."],["느린 복사",[["read(3, 1)","= 1"],["write(4, 1)","= 1"],["read(3, 1)","= 1"],["write(4, 1)","= 1"],["… 계속","5,000번씩"]],[1,5000,5000],"한 번에 <b>1바이트씩</b> 읽고 있어요. 모아서 부탁하게 고치면 돼요."]];
  return {id:"syscall",title:"운영체제에 부탁하기",sub:"닫힌 서고의 책은 사서에게 신청해요. 앱도 커널에게 신청해요.",legend:EX,key:"시스템 호출 system call 커널 모드 사용자 모드 errno strace 버퍼 ENOENT EACCES read write",
    init:()=>({step:0,via:0,md:0,cl:0,buf:0,one:0,app:0,hold:0,out:0,n:0,dead:0,er:0,chk:1,w:0,tr:0}),
    enter:S=>{ S.md=S.app=S.hold=S.out=S.n=S.dead=S.w=0; },
    acts:{mode:S=>{ S.md=(S.md+1)%4; }, say:S=>{ if(S.dead||S.app>=12) return; S.app++; S.hold++; if(S.one||S.hold===FULL){ S.out+=S.hold; S.hold=0; S.n++; } }, crash:S=>{ if(S.dead) S.app=S.hold=S.out=S.n=S.dead=0; else S.dead=1; }, way:S=>{ S.w=(S.w+1)%5; }},
    changed:(S,k)=>{ if(k==="one") S.app=S.hold=S.out=S.n=S.dead=0; },
    goals:[["직접 못 만지게 막는 까닭",0],["모드를 바꾸며 부탁하기",1],["번호로 부탁하기",2],["모아서 부탁하면 싼 까닭",3],["모아 두다 잃는 것",4],["실패를 알려 주는 번호",5],["글자 한 줄의 여행",6],["부탁을 엿보는 도구",7]],
    hud:S=>SYSCALL.steps[S.step].hud(S),
    steps:[
      {n:"닫힌 서고",k:"직접 해보기",h:"모두가 직접 만지면 어떻게 될까요?",legend:"두 앱이 번갈아 네 칸씩 적는 모습을 실제로 따라가 봤어요.",
       b:`<p>저장 장치는 모두가 함께 쓰는 책장이에요. 앱이 커널에게 대신 해 달라고 하는 것을 <b>시스템 호출</b>이라고 해요. 두 앱이 여덟 칸에 글을 네 칸씩 적으려고 해요.</p>`,
       c:S=>ctl(picks("누가 적을까요?","via",["앱이 직접","커널에 부탁"],S.via))+`<p>${S.via?"커널이 빈칸을 찾아 적어 줘요. 여덟 칸이 <b>모두 무사</b>해요.":"둘 다 첫 칸부터 적었어요. 노란 앱의 글은 초록 앱에 덮여 <b>네 칸 모두 사라졌어요.</b>"}</p>`,
       r:`서고에 사서만 들어가는 것처럼, 요즘 운영체제에서 보통 앱은 장치를 직접 만지지 못해요.`,
       hud:S=>{ const s=shelf(S.via); return [["노란 앱의 글",s.filter(v=>v===0).length+" / 4칸",1],["초록 앱의 글",s.filter(v=>v===1).length+" / 4칸",0]]; },
       scene:S=>{ const s=shelf(S.via), a=win("a",-280,-85,{icon:"doc",c:"#ffc94d"}), b=win("b",-280,85,{icon:"doc",c:"#5fe08a"}), p=part("pad","sh",210,0,{w:220,d:150}), B=[a,b,p], W=[]; s.forEach((v,i)=>{ if(v>=0) B.push(part("pack","s"+i,210-75+(i%4)*50,(i<4?-1:1)*34,{z:10,w:40,d:46,h:30,m:v?"green":"sun"})); }); if(S.via){ const k=kernel(-50,0); B.push(k); W.push(...[a,b].map((x,i)=>({...link(x,k,{at:-160}),flow:go2(1.5,i?"green":"sun",1)})),{...link(k,p),flow:go2(1.2)}); } else W.push(...[a,b].map((x,i)=>({...link(x,p,{at:-60,off:i?14:-14}),flow:go2(1.5,i?"green":"sun")}))); return {B,L:[above(a,"노란 앱",{tone:"sun"}),above(b,"초록 앱",{tone:"ok"}),...(S.via?[above(B[B.length-1],"커널")]:[]),under(p,S.via?"차곡차곡":"덮어써졌어요",{tone:S.via?"ok":"bad"})],W}; }},
      {n:"모드 바꾸기",k:"직접 해보기",h:"부탁할 때만 문이 열려요",
       b:`<p>평소 CPU는 힘이 약한 상태로 앱을 돌려요. 앱이 부탁하면 <b>같은 CPU</b>가 힘센 상태로 바뀌어 커널의 일을 해요.</p>`,
       c:S=>ctl(act("mode",["부탁하기","커널이 살피기","돌아가기","한 번 더"][S.md]))+`<p>${MODE[S.md][1]}</p>`,
       r:`커널로 아예 옮겨 가는 게 아니라 잠깐 들렀다 와요. 간단한 부탁은 보통 1마이크로초(100만분의 1초)도 안 걸려요.`,
       hud:S=>[["CPU의 상태",MODE[S.md][0],1],["일하는 쪽",S.md===1||S.md===2?"커널":"앱",0]],
       scene:S=>{ const in_=S.md===1||S.md===2, u=part("pad","user",-170,0,{w:260,d:220,m:in_?undefined:"sun"}), k=part("pad","kern",170,0,{w:260,d:220,h:26,m:in_?"acc":"steel"}), a=win("a",-220,-50,{z:10,icon:S.md===3?"check":"doc"}), g=kernel(190,-55,{z:26,m:"white"}), d=part("os1Disk","disk",225,60,{z:26,w:84,d:66,h:22,st:S.md===2?"busy":"ok"}), c=part("chip","cpu",in_?95:-110,50,{z:in_?26:10,w:76,d:76,text:"CPU",fs:19,m:in_?"violet":"sun"}); return {B:[u,k,a,g,d,c],L:[above(a,"앱",{tone:in_?"mute":"sun"}),above(g,"커널",{tone:in_?"":"mute"}),under(u,"사용자 모드"),under(k,"커널 모드")]}; }},
      {n:"부탁 번호",k:"직접 해보기",h:"부탁마다 번호가 있어요",legend:"64비트 PC용 리눅스의 실제 번호예요.",
       b:`<p>도서관 신청서에 청구 번호를 적듯이, 앱은 <b>부탁 번호</b>와 필요한 것을 적어 내요. 커널은 번호로 서랍을 열어요.</p>`,
       c:S=>{ const q=CALL[S.cl]; return ctl(picks("무엇을 부탁할까요?","cl",CALL.map(q=>q[0]),S.cl))+table(["번호","함께 내는 것","받는 답"],[[q[1],q[2],q[3]]])+`<p>${["파일도, 키보드도, 인터넷도 이 부탁 하나로 읽을 수 있어요.","화면에 글을 낼 때도 write예요. 1번 자리에 적으면 화면으로 가요.","커널은 누가 불렀는지 알고 있으니 함께 낼 것이 없어요.","이 부탁에는 답이 없어요. 앱이 사라지니까요.","표에 없는 번호면 아무 일도 하지 않고 <b>오류만 돌려줘요.</b>"][S.cl]}</p>`; },
       r:`번호는 컴퓨터 종류마다 달라요. 같은 리눅스라도 64비트 ARM에서는 write가 64번이에요.`,
       hud:S=>[["부탁",CALL[S.cl][0],0],["번호",CALL[S.cl][1],1]],
       scene:S=>{ const bad=S.cl===4, a=win("a",-270,0,{icon:"mail"}), t=part("pack","tk",-90,0,{w:64,d:54,h:42,text:String(CALL[S.cl][1]),fs:20,m:bad?"bad":"sun"}), w=part("drawers","tbl",130,0,{w:180,d:76,h:140,r:3,c:3,open:bad?-1:[0,1,5,7][S.cl],m:"steel"}); return {B:[a,t,w],L:[under(a,"앱"),above(t,CALL[S.cl][0],{tone:bad?"bad":"sun"}),above(w,bad?"그런 번호는 없어요":"부탁 번호표",{tone:bad?"bad":""}),under(w,"커널")],W:[link(a,t),{...link(t,w),tone:bad?"cut":"road",flow:bad?null:go2(1.1)}]}; }},
      {n:"부탁의 값",k:"직접 해보기",h:"책 백 권은 한 번에 신청해요",legend:"부탁 한 번에 0.2µs, 옮기기는 초당 10GB라고 본 계산이에요. 막대는 한 칸에 10배인 눈금이에요.",
       b:`<p>한 번 드나드는 시간은 짧지만 횟수가 많으면 커져요. 1MB 파일을 읽을 때 <b>한 번에 얼마씩</b> 달라고 할까요?</p>`,
       c:S=>{ const b=BUF[S.buf]; return ctl(range("한 번에 읽는 크기","buf",S.buf,0,5,1,bn[S.buf],"1바이트","1MB"))+`<p>부탁 <b>${num(calls(b))}번</b>에 ${us(cost(b))}예요. ${["거의 모든 시간을 문 앞에서 보내요.","16분의 1로 줄었지만 아직 드나드는 값이 커요.","아직도 드나드는 시간이 옮기는 시간보다 훨씬 길어요.","1바이트씩 읽을 때보다 천 배 넘게 빨라요.","4KB 때보다 조금 빨라졌을 뿐이에요.","더 키워도 거의 그대로예요. 메모리만 더 써요."][S.buf]}</p>`; },
       r:`그래서 프로그램은 4KB에서 수십 KB쯤을 한 번에 읽는 경우가 많아요.`,
       hud:S=>[["부탁 횟수",num(calls(BUF[S.buf]))+"번",0],["걸린 시간",us(cost(BUF[S.buf])),1]],
       scene:S=>{ const v=BUF.map(b=>Math.log10(cost(b))-1.6), B=chart(v,{sp:96,w:62,d:70,unit:46,id:"c",tone:i=>i===S.buf?"sun":"acc"}); return {B,L:[above(B[S.buf],`${bn[S.buf]}씩 ${us(cost(BUF[S.buf]))}`,{tone:"sun"})],V:[[-240,0,190]]}; }},
      {n:"모아 두기",k:"직접 해보기",h:"모아 두다 잃어버리기도 해요",
       b:`<p>프로그램은 쓸 글을 <b>버퍼</b>라는 바구니에 모았다가 한 번에 부탁해요. 이 바구니는 네 줄이 차면 비워요.</p>`,
       c:S=>ctl(picks("내보내는 방법","one",["네 줄 모아서","한 줄마다"],S.one)+GAP+(S.dead?"":act("say",S.app<12?"한 줄 쓰기":"열두 줄 다 썼어요"))+act("crash",S.dead?"처음부터":"갑자기 끝내기",!S.dead))+`<p>${S.dead?(S.hold?`바구니에 남은 <b>${S.hold}줄이 사라졌어요.</b> 앱은 썼다고 믿었지만 커널은 받은 적이 없어요.`:"바구니가 비어 있어서 잃은 줄이 없어요."):S.app?`${S.app}줄을 쓰는 데 부탁은 ${S.n}번이었어요.${S.hold?` 바구니에 ${S.hold}줄이 있어요.`:""}`:"몇 줄 쓰다가 갑자기 끝내 보세요."}</p>`,
       r:`그래서 갑자기 죽은 프로그램의 기록에는 마지막 몇 줄이 없기도 해요. 오류 글은 모으지 않고 바로 내보내는 경우가 많아요.`,
       hud:S=>[["앱이 쓴 줄",S.app+"줄",0],["부탁 횟수",S.n+"번",0],["남은 글",S.out+"줄",1]],
       scene:S=>{ const a=win("a",-270,0,{w:134,h:110,...(S.dead?{icon:"x",c:"#ff6b57"}:{text:S.app+"줄",fs:26})}), k=part("bucket","bk",-60,0,{n:S.hold,max:FULL,w:90,d:90,h:90}), g=kernel(120,0), f=part("doc","file",300,0,{w:66,d:26,h:88}); return {B:[a,k,g,f],L:[under(a,S.dead?"갑자기 끝난 앱":"앱",{tone:S.dead?"bad":"mute"}),above(k,S.dead&&S.hold?"함께 사라짐":`바구니 ${S.hold}줄`,{tone:S.dead&&S.hold?"bad":"sun"}),above(g,`부탁 ${S.n}번`),under(f,`기록 ${S.out}줄`,{tone:"ok"})],W:[link(a,k),link(k,g),link(g,f)]}; }},
      {n:"안 됐어요",k:"직접 해보기",h:"실패도 번호로 알려 줘요",
       b:`<p>부탁이 늘 되지는 않아요. 커널은 까닭을 적은 <b>오류 번호</b>를 돌려줘요. 앱이 그 답을 확인하느냐가 중요해요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","er",ERR.map(e=>e[0]),S.er)+GAP+picks("앱은 답을","chk",["안 봐요","확인해요"],S.chk))+`<p>${ERR[S.er][S.chk?4:5]}</p>`,
       r:`이름은 어디서나 거의 같지만 번호는 운영체제마다 다를 수 있어요. 그림의 번호는 리눅스예요.`,
       hud:S=>[["돌아온 답",ERR[S.er][1],1],["번호",ERR[S.er][2],0]],
       scene:S=>{ const e=ERR[S.er], a=part("laptop","pc",-250,0,{w:128,d:94,h:98,ui:S.chk?"blank":"web",...(S.chk?{text:S.er===3?"다시":"알림",fs:24}:{})}), g=kernel(10,0), d=S.er===3?part("globe","tg",250,0):S.er===2?part("bucket","tg",250,0,{n:10,max:10}):part("os1Disk","tg",250,0,{st:"off",w:120,d:94}), x=part("safe","ic",250,S.er===3?0:0,{z:S.er===2?110:S.er===3?120:34,w:46,d:18,h:46,m:"bad",icon:e[3]}); return {B:[a,g,d,x],L:[under(a,S.er===3?(S.chk?"조금 뒤에 다시":"고장인 줄 알아요"):S.chk?"사람에게 알려 줘요":"모르고 넘어가요",{tone:S.chk?"ok":"bad"}),under(g,"커널"),{id:"er",x:-120,y:0,z:0,dy:-36,text:e[1],tone:"bad"},under(d,e[0])],W:[{...link(a,g,{back:1}),arrow:1,flow:go2(1.4,"bad",1)},{...link(g,d),tone:"cut"}]}; }},
      {n:"글자의 여행",k:"직접 해보기",h:"‘안녕’ 두 글자가 보이기까지",
       b:`<p>검은 창(터미널)에서 돌린 프로그램이 ‘안녕’을 써요. 글자가 화면에 닿기까지 여러 손을 거쳐요.</p>`,
       c:S=>ctl(act("way",S.w===4?"처음부터":"다음으로"))+`<p><b>${S.w+1}. ${WAY[S.w][0]}</b></p><p>${WAY[S.w][1]}</p>`,
       r:`터미널도 하나의 앱이에요. 그래서 창 크기와 글꼴은 커널이 아니라 터미널 설정에서 바꿔요.`,
       hud:S=>[["지금",WAY[S.w][0],1],["글자의 모습",S.w<3?"글자 번호":"그림",0]],
       scene:S=>{ const xy=[-330,-165,0,165,330].map(x=>[x,0]), q=[win("a",...xy[0],{icon:"play",w:110,h:92}),part("bucket","lib",...xy[1],{w:80,d:80,h:64,n:S.w===1?2:0,max:4}),kernel(...xy[2]),win("term",...xy[3],{w:124,h:104,...(S.w>2?{text:"안녕",fs:26}:{text:"$",fs:28})}),part("laptop","scr",...xy[4],{ui:"blank",w:124,d:90,h:96,...(S.w===4?{text:"안녕",fs:28}:{})})], t=q[S.w], m=part("mail","ml",xy[S.w][0],xy[S.w][1]+(S.w===1?0:78),{z:S.w===1?64:0,w:54,d:24,h:36,m:"sun"}); return {B:[...q,m],L:q.map((b,i)=>(i%2?under:above)(b,WAY[i][0],{tone:i===S.w?"sun":"mute"})),W:q.slice(1).map((b,i)=>({...link(q[i],b),tone:i<S.w?"sun":"road"})),V:[[-330,100,0],[330,100,0]]}; }},
      {n:"엿보기",k:"직접 해보기",h:"부탁 기록을 보면 속이 보여요",legend:"실제 기록을 짧게 줄여 적은 예시예요.",
       b:`<p>앱의 부탁을 차례로 적어 주는 도구가 있어요. 리눅스의 <b>strace</b>가 유명해요.</p>`,
       c:S=>ctl(picks("누구를 엿볼까요?","tr",TR.map(t=>t[0]),S.tr))+`<div class="term"><div class="log">${TR[S.tr][1].map(([a,b])=>`<div class="${/ENO/.test(b)?"err":"out"}">${esc(a)} ${b}</div>`).join("")}</div></div><p>${TR[S.tr][3]}</p>`,
       r:`엿보는 동안에는 앱이 꽤 느려져요.`,
       hud:S=>[["열기",TR[S.tr][2][0]+"번",0],["읽기",num(TR[S.tr][2][1])+"번",1],["쓰기",num(TR[S.tr][2][2])+"번",0]],
       scene:S=>{ const t=TR[S.tr], a=win("a",-250,0,{icon:["doc","x","clock"][S.tr],c:["#7cc4ff","#ff6b57","#ffc94d"][S.tr],w:134,h:112}), m=part("safe","eye",-70,0,{icon:"eye",m:"sun",w:74,d:64,h:70}), B=[a,m], L=[under(a,t[0]),above(m,"엿보는 도구",{tone:"sun"})]; ["열기","읽기","쓰기"].forEach((n,i)=>{ const v=t[2][i], b=part("bar","k"+i,90+i*110,0,{w:66,d:66,h:v?14+Math.log10(v)*36:4,m:v>99?"bad":v?"acc":"steel",grow:1}); B.push(b); L.push(under(b,`${n} ${num(v)}번`,{tone:v>99?"bad":"mute"})); }); return {B,L,W:[{...link(a,m),flow:go2(S.tr===2?.6:1.8,"sun",S.tr===2?4:2)}],V:[[310,0,150]]}; }}
    ]};
})();

const CPU=(()=>{
  const NM=["A","B","C"], COL=["acc","sun","violet"], cost=[6,3,1], avg=a=>mean(a).toFixed(2).replace(/\.?0+$/,"");
  // 창구 하나에서 A(6칸), B(3칸), C(1칸)를 처리해요. rule 0 온 순서, 1 짧은 순, 2 돌아가며
  const plan=(rule,q=2,order=[0,1,2],est=cost)=>{ const left=cost.slice(), line=[], first=[], end=[], s=order.slice(); if(rule===1) s.sort((a,b)=>est[a]-est[b]); while(s.length){ const i=s.shift(), n=rule===2?Math.min(q,left[i]):left[i]; first[i]??=line.length; for(let j=0;j<n;j++) line.push(i); left[i]-=n; if(left[i]) s.push(i); else end[i]=line.length; } return {line,first,end,wait:end.map((e,i)=>e-cost[i])}; };
  const ORD=[[0,1,2],[1,0,2],[2,1,0]], EST=[cost,[1,3,1]], RULE=["온 순서","짧은 순","두 칸씩"];
  const SLICE=[["1초",2],["0.1초",20],["0.01초",60]], QS=[.01,.1,1,10,100], SW=.01, N=20, waste=q=>SW/(q+SW), lap=q=>N*(q+SW);
  // 여러 줄: 오래 쓴 일은 아랫줄로. K는 10칸마다 오는 한 칸짜리 키보드 일
  const lanes=memo(multi=>{ const T=400, SL=multi?[2,4,8]:[4], q=SL.map(()=>[]), fr=[], resp=[]; for(const id of "가나다") q[0].push({id,lv:0,use:0}); let run=null;
    for(let t=0;t<T;t++){ if(t%10===5){ q[0].push({id:"K",lv:0,use:0,at:t}); if(run&&run.lv>0){ q[run.lv].unshift(run); run=null; } } if(!run){ const l=q.findIndex(x=>x.length); if(l>=0) run=q[l].shift(); }
      fr.push({run:run&&run.id,q:q.map(x=>x.map(j=>j.id))}); if(!run) continue; run.use++; if(run.id==="K"){ resp.push(t+1-run.at); run=null; } else if(run.use>=SL[run.lv]){ run.use=0; run.lv=Math.min(run.lv+1,SL.length-1); q[run.lv].push(run); run=null; } }
    return {fr,avg:mean(resp),max:Math.max(...resp)}; });
  const chip=(x,y,o={})=>part("chip","cpu",x,y,{w:104,d:104,h:32,text:"CPU",...o});
  const board=(p,L=[])=>{ const cnt=[0,0,0], B=[part("belt","belt",0,-150,{w:480,d:60,h:24}),...p.line.map((k,i)=>part("pack","u"+k+"_"+cnt[k]++,-207+i*46,-150,{z:24,w:42,d:44,h:28,m:COL[k],text:NM[k],fs:17}))]; NM.forEach((n,k)=>{ const x=-170+k*170, b=part("bar","w"+k,x,45,{w:62,d:54,h:4+p.wait[k]*14,m:COL[k],grow:1}); B.push(b,part("person","p"+k,x,120,{h:58,m:COL[k]})); L.push(above(b,`${n} ${p.wait[k]}칸`,{tone:p.wait[k]===Math.max(...p.wait)?"bad":"mute"})); }); return {B,L,V:[[170,35,110]]}; };
  const sum=p=>`<p>평균은 (${p.wait.join(" + ")}) ÷ 3 = <b>${avg(p.wait)}칸</b>이에요.</p>`;
  return {id:"cpu",title:"여러 일을 번갈아 하기",sub:"창구는 하나인데 손님이 셋이면 누가 얼마나 기다릴까요?",legend:"막대는 기다린 시간이에요. 셋이 시각 0에 함께 왔다고 보고, 바꾸는 시간은 뺐어요.",key:"스케줄링 문맥 교체 context switch FCFS SJF 라운드 로빈 타임 슬라이스 응답 시간 대기 시간 다단계 큐 MLFQ",
    init:()=>({step:0,sl:0,n:0,keep:1,ord:0,est:0,q:2,rule:0,qs:2,ln:0,t:0}), enter:S=>{ S.n=S.step===1?3:0; S.t=6; },
    acts:{tick:S=>{ S.n=S.n>=8?0:S.n+1; return S.n<8; }, walk:S=>{ S.t=S.t>=40?0:S.t+1; return S.t<40; }},
    goals:[["하나로 여럿을 하는 척하기",0],["문맥 교체",1],["온 순서와 대기 시간",2],["짧은 일 먼저",3],["조금씩 돌아가며",4],["응답과 대기의 차이",5],["바꾸는 데 드는 값",6],["여러 줄로 나누기",7]],
    hud:S=>CPU.steps[S.step].hud(S),
    steps:[
      {n:"하는 척",k:"직접 해보기",h:"아주 빨리 바꾸면 함께 되는 것 같아요",legend:"벨트의 길이는 2초예요. 노랑은 음악 앱, 초록은 압축 앱이에요.",
       b:`<p>창구 직원 한 명이 두 손님을 아주 짧게 번갈아 봐주면, 둘 다 자기 일이 되고 있다고 느껴요. <b>CPU 코어 하나</b>가 이렇게 일해요.</p>`,
       c:S=>ctl(picks("얼마마다 바꿀까요?","sl",SLICE.map(s=>s[0]),S.sl))+`<p>${["음악 앱이 1초씩 쉬어요. 소리가 <b>뚝뚝 끊겨요.</b>","0.1초씩 쉬어요. 마우스를 움직이면 버벅거리는 것이 보여요.","쉬는 시간이 너무 짧아서 알아채기 어려워요. <b>함께 도는 것처럼</b> 보여요."][S.sl]}</p>`,
       r:`이렇게 번갈아 하는 것을 시분할이라고 해요. 한 번에 도는 시간은 보통 몇 ms에서 수십 ms예요.`,
       hud:S=>[["한 번에",SLICE[S.sl][0],0],["2초 동안 바뀜",["1번","19번","199번"][S.sl],1]],
       scene:S=>{ const n=SLICE[S.sl][1], w=480/n, a=part("monitor","mu",-190,-130,{icon:"bell",c:"#ffc94d"}), b=part("monitor","zp",190,-130,{icon:"save",c:"#5fe08a"}), c=chip(0,-130), B=[a,b,c,part("belt","belt",0,60,{w:496,d:70,h:26}),...seq(n,i=>part("bar","s"+i,-240+w*(i+.5),60,{z:26,w:Math.max(3,w-(n>20?1:3)),d:46,h:26,m:i%2?"acc":"sun",delay:Math.min(400,i*12)}))]; return {B,L:[above(a,"음악",{tone:"sun"}),above(b,"압축",{tone:"ok"}),{id:"tm",x:0,y:95,z:0,dy:34,text:`${SLICE[S.sl][0]}마다 바꾸기`,tone:"mute"}],W:[{...link(a,c),flow:go2(1.4)},{...link(b,c),flow:go2(1.4,"green")}]}; }},
      {n:"문맥 교체",k:"직접 해보기",h:"멈춘 자리를 적어 둬야 해요",legend:"A와 B는 명령이 네 개씩이고, 두 칸마다 바꿔요.",
       b:`<p>손님을 바꿀 때는 보던 서류를 치우고 새 서류를 펴요. CPU도 다음 명령의 자리와 계산하던 값, 곧 <b>문맥</b>을 적어 두고 바꿔요.</p>`,
       c:S=>{ const u=[0,0], k=S.keep; for(let t=0;t<S.n;t++){ const i=Math.floor(t/2)%2; u[i]=k||t%2?u[i]+1:1; } return ctl(picks("바꿀 때 문맥을","keep",["그냥 버려요","적어 둬요"],S.keep)+range("시각","n",S.n,0,8,1,S.n+"칸","0","8")+playBtn("tick","한 칸씩",800))+`<p>${S.n<4?"두 칸마다 서로 바꿔요.":k?`돌아온 A는 <b>3번 명령부터</b> 이어 가요.${S.n===8?" 둘 다 네 개를 끝냈어요.":""}`:`A는 어디까지 했는지 몰라 <b>1번부터 다시</b> 해요.${S.n===8?" 아무도 끝내지 못했어요.":""}`}</p>`; },
       r:`이 일을 문맥 교체라고 해요. 운영체제가 앱 몰래 해 줘서, 앱은 자기가 멈췄던 줄도 몰라요.`,
       hud:S=>[["창구에 있는 쪽",S.n>=8?"끝":NM[Math.floor(S.n/2)%2],1],["시각",S.n+"칸",0]],
       scene:S=>{ const u=[0,0]; for(let t=0;t<S.n;t++){ const i=Math.floor(t/2)%2; u[i]=S.keep||t%2?u[i]+1:1; } const now=S.n>=8?-1:Math.floor(S.n/2)%2, fresh=i=>!S.keep&&(i!==now||S.n%2===0)?0:u[i], c=chip(0,0,{st:now<0?"off":"ok"}), B=[c], L=[], W=[]; [0,1].forEach(i=>{ const x=i?220:-220, m=part("monitor","j"+i,x,0,{text:NM[i],fs:34,w:128,h:106}), d=part("doc","m"+i,x,110,{w:52,d:20,h:58,m:S.keep?(i?"sun":"acc"):"off"}); B.push(m,d); const done=fresh(i)>=4; L.push(above(m,done?"끝!":`다음은 ${fresh(i)+1}번`,{tone:done?"ok":i===now?"sun":"mute"}),under(d,S.keep?"적어 둔 문맥":"버린 문맥",{tone:S.keep?"mute":"bad"})); W.push({...link(m,c),tone:i===now?"sun":"road",flow:i===now?go2(1):null}); }); return {B,L,W}; }},
      {n:"온 순서",k:"직접 해보기",h:"앞사람이 길면 모두 밀려요",
       b:`<p>A는 6칸, B는 3칸, C는 1칸짜리 일이에요. <b>온 순서대로</b> 하면 줄을 선 차례가 기다림을 정해요.</p>`,
       c:S=>{ const p=plan(0,2,ORD[S.ord]); return ctl(picks("줄을 선 순서","ord",ORD.map(o=>o.map(i=>NM[i]).join(" → ")),S.ord))+sum(p)+`<p>${["C는 1칸이면 되는데 <b>9칸</b>이나 기다렸어요.","B가 앞에 서니 조금 나아요. C는 여전히 9칸을 기다려요.","짧은 일이 앞에 서니 평균이 뚝 떨어졌어요."][S.ord]}</p>`; },
       r:`끝난 시각에서 일한 시간을 빼면 기다린 시간이에요. 마트 계산대에서 큰 카트 뒤에 선 것과 같아요.`,
       hud:S=>{ const p=plan(0,2,ORD[S.ord]); return [["방식","온 순서",0],["평균 기다림",avg(p.wait)+"칸",1]]; }, scene:S=>board(plan(0,2,ORD[S.ord]))},
      {n:"짧은 순",k:"직접 해보기",h:"짧은 일부터 하면 덜 기다려요",
       b:`<p>일마다 걸릴 시간을 안다면 <b>짧은 일부터</b> 해요. 그런데 컴퓨터는 앞날을 몰라서 어림해야 해요. 어림이 틀리면요?</p>`,
       c:S=>{ const p=plan(1,2,[0,1,2],EST[S.est]); return ctl(picks("A의 길이를","est",["6칸으로 바로 알기","1칸으로 잘못 알기"],S.est))+sum(p)+`<p>${S.est?"짧은 줄 알고 먼저 시작한 A가 <b>창구를 6칸이나</b> 차지했어요.":"세 일이 함께 와 있을 때는 이보다 평균을 줄일 수 없어요."}</p>`; },
       r:`그래서 지난번에 얼마나 걸렸는지를 보고 다음 길이를 짐작하는 방법을 써요.`,
       hud:S=>{ const p=plan(1,2,[0,1,2],EST[S.est]); return [["방식","짧은 순",0],["평균 기다림",avg(p.wait)+"칸",1]]; }, scene:S=>board(plan(1,2,[0,1,2],EST[S.est]))},
      {n:"돌아가며",k:"직접 해보기",h:"시간을 다 쓰면 줄 뒤로 가요",
       b:`<p>한 번에 쓸 시간을 정해 두고 돌아가며 해요. 다 못 끝내면 줄 맨 뒤로 가요. <b>라운드 로빈</b>이라고 불러요.</p>`,
       c:S=>{ const p=plan(2,S.q); return ctl(range("한 번에 최대","q",S.q,1,6,1,S.q+"칸","1칸","6칸"))+sum(p)+`<p>${S.q===6?"조각이 A보다 짧지 않으니 온 순서대로 하는 것과 똑같아졌어요.":`C는 ${p.first[2]}칸 만에 창구에 앉았어요. ${S.q>=4?"조각이 길수록 온 순서와 비슷해져요.":"일의 길이를 몰라도 짧은 일이 오래 갇히지 않아요."}`}</p>`; },
       hud:S=>{ const p=plan(2,S.q); return [["방식",S.q+"칸씩 돌아가며",0],["평균 기다림",avg(p.wait)+"칸",1]]; }, scene:S=>board(plan(2,S.q))},
      {n:"두 가지 자",k:"직접 해보기",h:"언제 시작하나, 얼마나 기다리나",legend:"노란 막대는 첫 응답까지, 초록 막대는 기다린 시간을 모두 더한 것이에요.",
       b:`<p><b>응답 시간</b>은 처음 창구에 앉기까지, <b>대기 시간</b>은 줄에 있던 시간을 모두 더한 것이에요.</p>`,
       c:S=>{ const p=plan(S.rule); return ctl(picks("방식","rule",RULE,S.rule))+table(["손님","첫 응답","대기"],NM.map((n,i)=>[n,p.first[i]+"칸",p.wait[i]+"칸"]))+`<p>${["앉으면 끝까지 하니 둘이 똑같아요.","여기서도 둘이 같아요.","응답은 빨라도 <b>중간에 또</b> 기다려요."][S.rule]}</p>`; },
       r:`사람이 보는 화면은 응답이, 밤새 돌리는 계산은 끝나는 때가 중요해요.`,
       hud:S=>{ const p=plan(S.rule); return [["평균 응답",avg(p.first)+"칸",1],["평균 대기",avg(p.wait)+"칸",0]]; },
       scene:S=>{ const p=plan(S.rule), B=[], L=[]; NM.forEach((n,k)=>{ const x=-200+k*200; B.push(part("pad","g"+k,x,0,{w:150,d:180}),part("bar","f"+k,x-34,-30,{z:10,w:50,d:50,h:4+p.first[k]*15,m:"sun",grow:1}),part("bar","w"+k,x+34,-30,{z:10,w:50,d:50,h:4+p.wait[k]*15,m:"acc",grow:1}),part("person","p"+k,x,50,{z:10,h:62,m:COL[k]})); L.push({id:"n"+k,x,y:90,z:0,dy:34,text:`${n} · ${cost[k]}칸짜리`,tone:"mute"}); }); return {B,L,V:[[200,-30,150]]}; }},
      {n:"바꾸는 값",k:"직접 해보기",h:"너무 잘게 쪼개면 손해예요",legend:"프로그램 20개가 돌아가고, 한 번 바꾸는 데 0.01ms가 든다고 본 계산이에요.",
       b:`<p>서류를 치우고 펴는 데도 시간이 들어요. 조각이 작으면 <b>바꾸기만 하다</b> 끝나고, 크면 내 차례가 늦게 와요.</p>`,
       c:S=>{ const q=QS[S.qs]; return ctl(range("한 번에 도는 시간","qs",S.qs,0,4,1,q+"ms","0.01ms","100ms"))+`<p>버리는 시간은 <b>${waste(q)<.001?"0.01%":(waste(q)*100).toFixed(waste(q)<.05?1:0)+"%"}</b>, 다시 내 차례까지는 <b>${lap(q)>=1000?"2초":num1(+lap(q).toFixed(1))+"ms"}</b>예요. ${["일하는 만큼 바꾸는 데도 써요. 절반이 사라져요.","열에 하나쯤을 바꾸는 데 써요.","버리는 것도 적고 차례도 금방 와요.","거의 안 버리지만 0.2초면 살짝 굼뜨게 느껴져요.","눌러도 2초 뒤에 반응해요. 답답해서 못 써요."][S.qs]}</p>`; },
       r:`바꾸고 나면 CPU 가까이에 둔 자료도 새로 가져와야 해서, 실제 손해는 이 셈보다 커지기도 해요.`,
       hud:S=>{ const q=QS[S.qs]; return [["일한 시간",q/(q+SW)>.999?"99.9% 넘음":Math.round(q/(q+SW)*100)+"%",0],["한 바퀴",lap(q)>=1000?"2초":num1(+lap(q).toFixed(1))+"ms",1]]; },
       scene:S=>{ const q=QS[S.qs], per=92, r=Math.max(2,per*waste(q)), B=[part("belt","belt",0,-60,{w:476,d:70,h:26})], L=[]; seq(5,i=>{ const x=-230+i*per; B.push(part("bar","ok"+i,x+(per-r)/2,-60,{z:26,w:per-r-1,d:48,h:30,m:["acc","violet","teal","green","navy"][i]}),part("bar","sw"+i,x+per-r/2,-60,{z:26,w:r-.5,d:48,h:30,m:"bad"})); }); const k=part("clock","ck",0,110,{w:90,d:90,h:108,t:Math.max(.03,(Math.log10(lap(q))+.6)/4),st:S.qs===4?"bad":"ok"}); B.push(k); L.push(above(B[5],waste(q)>.005?`빨강은 바꾸는 시간 ${Math.round(waste(q)*100)}%`:"바꾸는 시간은 거의 0%",{tone:waste(q)>.05?"bad":"mute"}),under(k,`한 바퀴 ${lap(q)>=1000?"2초":num1(+lap(q).toFixed(1))+"ms"}`,{tone:"sun"})); return {B,L}; }},
      {n:"여러 줄",k:"직접 해보기",h:"써 보고 짧은 일을 골라내요",legend:"키보드 일(K)은 열 칸마다 와서 한 칸만 써요. 400칸을 돌려 잰 평균이에요.",
       b:`<p>처음 온 일은 맨 윗줄에 서고, 시간을 다 쓰면 <b>아랫줄로</b> 내려가요. CPU는 윗줄부터 봐요.</p>`,
       c:S=>{ const a=lanes(S.ln); return ctl(picks("줄을","ln",["한 줄로","세 줄로"],S.ln)+range("시각","t",S.t,0,40,1,S.t+"칸","0","40")+playBtn("walk","흘려보내기",450))+`<p>키보드를 누르고 평균 <b>${a.avg.toFixed(1)}칸</b> 뒤에 끝나요. ${S.ln?"긴 일은 아래로 내려가 K를 막지 않아요.":"긴 일 셋 뒤에서 K가 기다려요."}</p>`; },
       r:`아랫줄이 굶지 않게 가끔 모두 맨 윗줄로 올려 줘요.`,
       hud:S=>[["창구에 있는 일",lanes(S.ln).fr[S.t].run==="K"?"키보드":lanes(S.ln).fr[S.t].run,0],["키보드 응답",lanes(S.ln).avg.toFixed(1)+"칸",1]],
       scene:S=>{ const f=lanes(S.ln).fr[S.t], Y=S.ln?[-120,0,120]:[0], jobB=(id,x,y,z)=>part("pack","j"+id,x,y,{z,w:54,d:46,h:36,m:id==="K"?"sun":"acc",text:id,fs:19}), c=chip(-230,0), B=[c], L=[above(c,f.run==="K"?"키보드 일!":"긴 일",{tone:f.run==="K"?"sun":"mute",dy:-64})]; Y.forEach((y,i)=>{ const b=part("belt","bt"+i,90,y,{w:300,d:60,h:24,...(S.ln?{}:{id:"bt1"})}); B.push(b); f.q[i].forEach((id,k)=>B.push(jobB(id,-22+k*66,y,24))); if(S.ln) L.push({id:"ln"+i,x:240,y:y,z:0,dy:20,text:["맨 윗줄","가운뎃줄","아랫줄"][i],tone:i?"mute":"sun"}); }); if(f.run) B.push(jobB(f.run,-230,0,32)); return {B,L,V:[[-230,0,100]]}; }}
    ]};
})();

const THREADS=(()=>{
  const COL=["sun","acc","violet","teal"], stove=(id,x,y,o={})=>part("os1Stove",id,x,y,o), cook=(id,x,y,o={})=>part("person",id,x,y,{h:62,w:38,d:38,...o});
  const ITEM=[["프로그램 명령","요리법","벽에 붙은 요리법 한 장을 <b>함께</b> 봐요. 일꾼마다 다른 줄을 읽고 있을 수 있어요.",1],["힙의 재료","재료 창고","한 명이 꺼내 놓은 재료를 다른 일꾼도 바로 써요. 옮겨 줄 필요가 없어서 빨라요.",1],["함수의 잠깐 값","자기 도마","계산하던 것이 섞이면 큰일이죠. <b>스택</b>은 일꾼마다 따로 있어요.",0],["지금 읽는 줄","자기 책갈피","어디까지 했는지는 일꾼마다 달라요. 그래서 <b>따로</b> 기억해요.",0]];
  // 일 셋(4칸씩)을 화구 c개에서 한 칸씩 돌아가며
  const gantt=memo(c=>{ const left=[4,4,4], q=[0,1,2], out=[]; let t=0; while(left.some(v=>v>0)){ const now=q.splice(0,c); now.forEach((k,s)=>{ out.push([t,s,k]); left[k]--; }); q.push(...now.filter(k=>left[k]>0)); t++; } return {out,t}; });
  // 화구 4개. 일 하나는 계산 f, 기다림 1-f (평균). 일꾼 n명이 1초에 끝내는 일을 한 명일 때와 견줘요
  const NS=[1,2,4,8,16,32,64], MIX=[[1,"계산만"],[.5,"반은 기다림"],[.1,"거의 기다림"]], CORES=4;
  const rate=memo((mi,n)=>{ const f=MIX[mi][0], r=rng(11), T=3000, ev=[], ready=seq(n,()=>1); let t=0, free=CORES, done=0; const push=(at,k)=>{ let i=ev.length; while(i&&ev[i-1][0]<at) i--; ev.splice(i,0,[at,k]); };
    while(t<T){ while(free&&ready.length){ ready.pop(); free--; push(t+expo(r,f),0); } const [at,k]=ev.pop(); t=at; if(k===0){ free++; if(f<1) push(t+expo(r,1-f),1); else { done++; ready.unshift(1); } } else { done++; ready.unshift(1); } } return done/T; });
  const WK=[.01,.1,1,10,100], MAKE=.05, lost=w=>MAKE/(MAKE+w);
  // 일꾼 8명. 빠른 일 초당 60개(20ms), 바깥에 묻는 일 초당 10개(평소 50ms, 느려지면 2초)
  const jam=memo((slow,split)=>{ const r=rng(7), T=30, jobs=[], a=split?[5,3]:[8]; for(const [k,l] of [[0,60],[1,10]]) for(let t=expo(r,1/l);t<T;t+=expo(r,1/l)) jobs.push([t,k]); jobs.sort((x,y)=>x[0]-y[0]); const w=a.map(n=>Array(n).fill(0)), log=[], fast=[]; for(const [t,k] of jobs){ const p=split?k:0, i=w[p].indexOf(Math.min(...w[p])), s=Math.max(t,w[p][i]), e=s+(k?(slow?2:.05):.02); w[p][i]=e; log.push([s,e,k,p*a[0]+i]); if(!k&&t>5) fast.push(e-t); }
    const at=T-1, who=Array(8).fill(-1); for(const [s,e,k,i] of log) if(s<=at&&at<e) who[i]=k; return {avg:mean(fast)*1000,who,busy:who.filter(k=>k>=0).length,slowN:who.filter(k=>k===1).length}; });
  // 화구 하나, 손님 50명이 한꺼번에. 손질 1ms, 굽기 100ms(기다림), 담기 1ms. heavy면 첫 손님의 손질만 1초
  const WAY=["한 명이 차례로","일꾼 50명","한 명이 번갈아 (비동기)"], serve=memo((way,heavy)=>{ const n=50, left=seq(n,i=>heavy&&!i?1000:1), end=[]; if(way===0){ let t=0; for(let i=0;i<n;i++){ t+=left[i]+101; end[i]=t; } } else { const q=seq(n,i=>[i,0]), back=[]; let t=0; while(end.filter(v=>v).length<n){ while(back.length&&back[0][0]<=t) q.push(back.shift()[1]); if(!q.length){ t=back[0][0]; continue; } const j=q.shift(), run=way===1?1:left[j[0]]; t+=run; left[j[0]]-=run; if(left[j[0]]>0){ q.push(j); continue; } if(j[1]===0){ left[j[0]]=1; j[1]=1; back.push([t+100,j]); } else end[j[0]]=t; } } return {avg:mean(end.slice(1)),all:Math.max(...end)}; });
  return {id:"threads",title:"한 프로그램 속 여러 일꾼",sub:"한 주방에 요리사를 여럿 두면 언제 빨라지고, 언제 그대로일까요?",legend:SIM,key:"스레드 thread 멀티스레드 동시성 병렬 스레드 풀 비동기 async 이벤트 루프 코어 수",
    init:()=>({step:0,it:0,cr:0,w:3,c4:1,mi:2,nn:3,pool:0,wk:1,slow:0,split:0,iso:0,boom:0,way:0,hv:0}), enter:S=>{ S.boom=0; },
    acts:{boom:S=>{ S.boom=S.boom?0:1; }}, changed:(S,k)=>{ if(k==="iso") S.boom=0; },
    goals:[["함께 쓰는 것, 따로 갖는 것",0],["번갈아와 나란히",1],["화구 수까지만 빨라지기",2],["기다림이 많은 일의 일꾼 수",3],["일꾼을 미리 모아 두기",4],["풀이 막히는 까닭",5],["하나가 쓰러질 때",6],["혼자서 여럿을 돌보기",7]],
    hud:S=>THREADS.steps[S.step].hud(S),
    steps:[
      {n:"한 주방",k:"직접 해보기",h:"무엇을 함께 쓰고 따로 가질까요?",legend:"일꾼 셋이 있는 프로세스 하나를 그렸어요.",
       b:`<p>프로세스가 주방이라면, 그 안에서 일하는 요리사가 <b>스레드</b>예요. 한 주방에 여럿 둘 수 있고, 저마다 다른 일을 해요.</p>`,
       c:S=>ctl(picks("골라 보세요","it",ITEM.map(i=>i[0]),S.it))+`<p>${ITEM[S.it][2]}</p>`,
       r:`프로세스끼리는 벽이 있지만 스레드끼리는 없어요. 편한 만큼 서로의 재료를 망칠 수도 있어요.`,
       hud:S=>[["고른 것",ITEM[S.it][1],0],["누구 것?",ITEM[S.it][3]?"함께":"저마다",1]],
       scene:S=>{ const it=S.it, p=part("pad","kit",0,0,{w:520,d:300}), r=part("doc","recipe",-140,-90,{z:10,w:90,d:30,h:100,m:it===0?"sun":"white"}), s=part("drawers","store",80,-90,{z:10,w:170,d:60,h:96,m:it===1?"sun":"steel",r:3}), B=[p,r,s], L=[above(r,"요리법",{tone:it===0?"sun":"mute"}),above(s,"재료 창고",{tone:it===1?"sun":"mute"})]; seq(3,i=>{ const x=-170+i*165; B.push(part("bar","bd"+i,x+34,70,{z:10,w:76,d:60,h:12,m:it===2?"sun":"card"}),cook("ck"+i,x-34,70,{z:10,m:COL[i]}),part("doc","bm"+i,x+34,70,{z:22,w:26,d:12,h:30,m:it===3?"sun":"white"})); }); L.push({id:"own",x:0,y:150,z:0,dy:34,text:it===2?"도마는 저마다":it===3?"책갈피는 저마다":"함께 써요",tone:"sun"}); return {B,L}; }},
      {n:"번갈아·나란히",k:"직접 해보기",h:"화구가 하나면 번갈아 할 뿐이에요",legend:"일 셋은 네 칸씩이에요. 한 칸마다 돌아가며 하는 모습을 계산했어요.",
       b:`<p>일꾼이 셋이어도 화구, 곧 <b>코어</b>가 하나면 한 순간에 한 명만 요리해요. 코어가 여럿이면 정말로 나란히 해요.</p>`,
       c:S=>ctl(picks("화구(코어)","cr",["1개","2개","3개"],S.cr))+`<p>${["세 요리가 조금씩 되어 가요. 함께 하는 것 같지만 <b>12칸</b>이 모두 걸려요.","한 번에 둘씩 해서 <b>6칸</b>이면 돼요.","저마다 화구가 있어서 <b>4칸</b>이면 끝나요."][S.cr]}</p>`,
       r:`여러 일을 벌여 두는 것을 동시성, 한 순간에 정말 함께 하는 것을 병렬이라고 해요. 둘은 다른 말이에요.`,
       hud:S=>[["모두 끝나는 때",gantt(S.cr+1).t+"칸",1],["나란히 하는 수","많아야 "+(S.cr+1)+"개",0]],
       scene:S=>{ const n=S.cr+1, g=gantt(n), B=[], y=i=>(i-(n-1)/2)*110; seq(n,i=>B.push(stove("st"+i,-285,y(i),{on:1}),part("belt","bt"+i,15,y(i),{w:460,d:62,h:22}))); const cnt=[0,0,0]; g.out.forEach(([t,s,k])=>B.push(part("pack",`u${k}_${cnt[k]++}`,-196+t*37.5,y(s),{z:22,w:34,d:46,h:30,m:COL[k],text:"가나다"[k],fs:17}))); return {B,L:[{id:"end",x:-196+(g.t-1)*37.5+72,y:y(n-1)-18,z:40,dy:0,text:`${g.t}칸에 모두 끝`,tone:"sun"},above(B[0],"화구",{tone:"mute",dy:-40})]}; }},
      {n:"화구 수까지",k:"직접 해보기",h:"요리사만 늘리면 줄만 길어져요",legend:"쉬지 않고 계산하는 일이고, 바꾸는 시간은 뺀 계산이에요.",
       b:`<p>쉴 틈 없이 불을 쓰는 일(<b>계산이 많은 일</b>)이에요. 일꾼과 화구 수를 바꿔 보세요.</p>`,
       c:S=>{ const c=[2,4,8][S.c4], v=Math.min(S.w,c); return ctl(range("일꾼(스레드)","w",S.w,1,12,1,S.w+"명","1명","12명")+picks("화구(코어)","c4",["2개","4개","8개"],S.c4))+`<p>${S.w===1?"혼자 할 때의 빠르기예요.":`한 명일 때의 <b>${v}배</b>로 빨라요.`} ${S.w<c?`화구 ${c-S.w}개가 놀고 있어요. 더 불러도 돼요.`:S.w===c?"화구가 꼭 맞게 찼어요. 여기까지가 최고예요.":`${S.w-c}명은 화구가 빌 때까지 기다려요. 더 불러도 빨라지지 않아요.`}</p>`; },
       r:`바꾸는 데도 시간이 들어서 너무 많으면 오히려 조금 느려져요. 그래서 계산이 많은 일은 코어 수쯤에 맞춰요.`,
       hud:S=>{ const c=[2,4,8][S.c4]; return [["빠르기",Math.min(S.w,c)+"배",1],["노는 화구",Math.max(0,c-S.w)+"개",0]]; },
       scene:S=>{ const c=[2,4,8][S.c4], per=4, B=[], L=[], X=i=>-165+(i%per)*110, Y=i=>c>4?(i<4?-110:40):-50; seq(c,i=>{ const on=i<S.w; B.push(stove("st"+i,X(i),Y(i),{on})); if(on) B.push(cook("ck"+i,X(i),Y(i)+62,{m:COL[i%4]})); }); const wait=Math.max(0,S.w-c); seq(wait,i=>B.push(cook("ck"+(c+i),-230+i*46,c>4?175:130,{m:"off"}))); L.push(above(B[0],`화구 ${c}개`,{dy:-50}),...(wait?[{id:"wt",x:-230+(wait-1)*23,y:c>4?195:150,z:0,dy:34,text:`${wait}명이 기다려요`,tone:"bad"}]:[])); return {B,L,V:[[-165,-140,60],[200,-110,0],[-230,190,0],[165,190,0]]}; }},
      {n:"기다리는 일",k:"직접 해보기",h:"오븐 앞에 서 있기만 한다면요?",legend:"화구 4개로 3,000초 동안 돌린 모의실험이에요. 막대는 일꾼 1, 2, 4, …, 64명이에요.",
       b:`<p>파일이나 인터넷 답을 <b>기다리는 일</b>은 화구를 거의 안 써요. 그동안 다른 일꾼이 화구를 쓸 수 있어요.</p>`,
       c:S=>{ const n=NS[S.nn], v=rate(S.mi,n)/rate(S.mi,1), top=CORES/MIX[S.mi][0]; return ctl(picks("일의 모습","mi",MIX.map(m=>m[1]),S.mi)+range("일꾼","nn",S.nn,0,6,1,n+"명","1명","64명"))+`<p>한 명일 때의 <b>${v.toFixed(1)}배</b>를 해요. ${v>top*.93?`화구 4개로 할 수 있는 끝이 ${top}배예요. 거의 다 왔어요.`:"일꾼을 더 부르면 더 많이 해요."}</p>`; },
       r:`어림하는 법은 ‘코어 수 ÷ 계산하는 비율’이에요. 열에 아홉을 기다린다면 코어 하나에 열 명쯤이에요.`,
       hud:S=>[["일꾼",NS[S.nn]+"명",0],["끝낸 일",(rate(S.mi,NS[S.nn])/rate(S.mi,1)).toFixed(1)+"배",1]],
       scene:S=>{ const v=NS.map(n=>rate(S.mi,n)/rate(S.mi,1)), B=chart(v,{sp:80,w:56,d:64,unit:4.6,id:"r",min:4,tone:i=>i===S.nn?"sun":"acc"}); return {B,L:[above(B[S.nn],`${NS[S.nn]}명 → ${v[S.nn].toFixed(1)}배`,{tone:"sun"})],V:[[240,0,185],[-240,0,120]]}; }},
      {n:"모아 두기",k:"직접 해보기",h:"일꾼을 미리 뽑아 두어요",legend:"일꾼 한 명을 새로 만드는 데 0.05ms가 든다고 본 예시예요.",
       b:`<p>일이 올 때마다 요리사를 새로 뽑으면 뽑는 데도 시간이 들어요. 미리 뽑아 두고 돌려 쓰는 것이 <b>스레드 풀</b>이에요.</p>`,
       c:S=>{ const w=WK[S.wk]; return ctl(picks("일꾼을","pool",["올 때마다 새로","미리 여덟 명"],S.pool)+range("일 하나의 길이","wk",S.wk,0,4,1,w+"ms","0.01ms","100ms"))+`<p>${S.pool?"뽑는 시간이 들지 않아요. 여덟 명이 쉬고 있다가 바로 받아요.":`시간의 <b>${lost(w)<.001?"0.05%":pct(lost(w))}</b>를 뽑는 데 써요. ${w<.1?"요리보다 뽑는 일이 더 길어요!":w<=1?"작은 일이 많을수록 아까워요.":"일이 길면 뽑는 시간은 티가 안 나요."}`}</p>`; },
       r:`풀에는 다른 좋은 점도 있어요. 일이 몰려도 일꾼 수가 끝없이 늘지 않아서 메모리를 지켜 줘요.`,
       hud:S=>[["일꾼을 뽑는 시간",S.pool?"없음":lost(WK[S.wk])<.001?"0.05%":pct(lost(WK[S.wk])),1],["일하는 시간",WK[S.wk]+"ms",0]],
       scene:S=>{ const q=part("belt","belt",-190,0,{w:230,d:70,h:26}), B=[q,...seq(4,i=>part("pack","jb"+i,-276+i*56,0,{z:26,w:20+S.wk*6,d:44,h:28}))], L=[under(q,"들어오는 일")], W=[]; if(S.pool){ const p=part("pad","pool",170,0,{w:270,d:190}); B.push(p); seq(8,i=>B.push(cook("w"+i,80+(i%4)*60,i<4?-45:45,{z:10,m:i<3?"sun":"acc"}))); L.push(under(p,"미리 모아 둔 일꾼 8명",{tone:"ok"})); W.push({...link(q,p),flow:go2(1)}); } else { const t=part("tower","door",50,0,{w:80,d:80,h:104,m:"white"}), w=cook("w0",230,0,{m:"sun",h:74}); B.push(t,w,cook("w1",300,0,{m:"off",h:66})); L.push(above(t,"새로 뽑는 곳",{tone:"bad"}),under(w,"한 번 쓰고 끝")); W.push({...link(q,t),flow:go2(1)},{...link(t,w),flow:go2(2.4,"bad",1)}); } return {B,L,W,V:[[310,95,0],[310,-95,0]]}; }},
      {n:"막힌 풀",k:"직접 해보기",h:"느린 가게 하나가 모두를 붙잡아요",legend:"일꾼 8명으로 30초 동안 돌린 모의실험이에요. 빠른 일 초당 60개, 바깥에 묻는 일 초당 10개예요.",
       b:`<p>일꾼은 빠른 일과, <b>바깥 가게에 물어보는 일</b>을 함께 해요. 바깥 답이 0.05초에서 2초로 느려지면 어떻게 될까요?</p>`,
       c:S=>{ const j=jam(S.slow,S.split); return ctl(picks("바깥 가게","slow",["평소대로","느려짐"],S.slow)+GAP+picks("일꾼 여덟 명","split",["다 함께","5명 + 3명"],S.split))+`<p>빠른 일이 끝나기까지 평균 <b>${ms(j.avg)}</b>예요. ${S.slow?(S.split?"바깥 일은 세 명만 붙잡아요. 빠른 일은 멀쩡해요.":"여덟 명이 거의 다 바깥 답만 기다려요. 0.02초짜리 일도 줄을 서요."):"일꾼이 넉넉해서 줄이 거의 없어요."}</p>`; },
       r:`CPU는 한가한데 서비스가 멈춘 듯하면 이런 때가 많아요. 답을 기다리는 시간에 끝을 정해 두는 것도 좋아요.`,
       hud:S=>{ const j=jam(S.slow,S.split); return [["빠른 일 평균",ms(j.avg),1],["바깥을 기다리는 일꾼",j.slowN+" / 8명",0]]; },
       scene:S=>{ const j=jam(S.slow,S.split), B=[], L=[], g=S.split?[[0,5,-60],[5,3,95]]:[[0,8,0]]; g.forEach(([a,n,y],k)=>{ const p=part("pad","pl"+k,-50,y,{w:g.length>1?380:330,d:g.length>1?90:180}); B.push(p); seq(n,i=>{ const id=a+i, x=g.length>1?-200+i*74:-160+(i%4)*74, yy=g.length>1?y:(i<4?-42:42); B.push(cook("c"+id,x,yy,{z:10,m:j.who[id]===1?"bad":j.who[id]===0?"sun":"acc"})); }); }); const t=part("tower","shop",265,g.length>1?95:0,{st:S.slow?"off":"ok",h:120}); B.push(t); L.push(above(t,S.slow?"느려진 바깥 가게":"바깥 가게",{tone:S.slow?"bad":"ok"})); if(S.split) L.push({id:"f",x:-240,y:-60,z:60,dy:-34,text:"빠른 일 5명",tone:"ok"},{id:"s",x:-120,y:140,z:0,dy:30,text:"바깥 일 3명",tone:S.slow?"bad":"mute"}); else L.push({id:"f",x:-50,y:90,z:0,dy:62,text:`${j.slowN}명이 바깥 답을 기다려요`,tone:j.slowN>4?"bad":"mute"}); return {B,L,W:[{...link(B[g.length>1?B.findIndex(b=>b.id==="pl1"):0],t),flow:go2(S.slow?5:1.2,S.slow?"bad":"sun",S.slow?1:3)}],V:[[-240,-110,60]]}; }},
      {n:"하나가 쓰러지면",k:"직접 해보기",h:"벽이 있느냐에 따라 달라요",legend:"가장 단순하게 그린 그림이에요.",
       b:`<p>한 주방의 요리사가 불을 내면 주방 전체가 위험해요. 스레드 하나가 건드리면 안 될 메모리를 만지면 <b>프로세스째</b> 끝나요.</p>`,
       c:S=>ctl(picks("네 탭을 맡기는 방법","iso",["한 주방에 네 명","작은 주방 네 개"],S.iso)+GAP+act("boom",S.boom?"처음으로":"세 번째 탭 고장 내기"))+`<p>${S.boom?(S.iso?"세 번째 탭만 닫혔어요. 나머지 셋은 <b>멀쩡해요.</b>":"같은 주방이라 <b>네 탭이 모두</b> 닫혔어요."):S.iso?"프로세스가 넷이라 벽이 있어요. 대신 메모리를 더 써요.":"스레드 넷이 한 프로세스에 있어요. 가볍고 말이 잘 통해요."}</p>`,
       r:`요즘 웹 브라우저는 탭이나 사이트를 여러 프로세스로 나눠 둬요. 고장과 해킹이 옆 탭으로 번지기 어려워요.`,
       hud:S=>[["살아 있는 탭",(S.boom?(S.iso?3:0):4)+" / 4",1],["살아 있는 프로세스",(S.iso?4:1)-S.boom+"개",0]],
       scene:S=>{ const B=[], L=[]; if(!S.iso) B.push(part("pad","k0",0,0,{w:560,d:150,m:S.boom?"bad":undefined})); seq(4,i=>{ const x=-216+i*144, dead=S.boom&&(!S.iso||i===2); if(S.iso) B.push(part("pad","k"+i,x,0,{w:122,d:150,m:dead?"bad":undefined})); const m=part("monitor","tb"+i,x,-30,{z:10,w:100,d:48,h:86,icon:dead?"x":["chat","photo","play","mail"][i],c:dead?"#ff6b57":"#7cc4ff"}); B.push(m,cook("ck"+i,x,45,{z:10,h:50,m:dead?"off":COL[i]})); if(i===2||S.iso&&i===0) L.push(above(m,dead?"고장":["멀쩡함","","세 번째 탭"][i]||"",{tone:dead?"bad":"ok"})); }); L.push({id:"kl",x:-60,y:75,z:0,dy:62,text:S.iso?"프로세스 네 개":"프로세스 하나, 스레드 네 개",tone:"mute"}); return {B,L}; }},
      {n:"비동기",k:"직접 해보기",h:"한 명이 오븐 쉰 개를 돌봐요",legend:"화구 하나로 손님 50명을 받는 모의실험이에요. 손질 1ms, 굽기 100ms, 담기 1ms예요.",
       b:`<p>굽는 동안 서 있지 않고 <b>다 되면 알려 줘</b> 하고 다음 일을 하면, 한 명으로도 많은 손님을 받아요. 이것이 <b>비동기</b>예요.</p>`,
       c:S=>{ const a=serve(S.way,S.hv); return ctl(picks("일하는 방법","way",["한 명 차례로","일꾼 50명","한 명 비동기"],S.way)+GAP+picks("손질이 1초 걸리는 손님","hv",["없음","한 명"],S.hv))+`<p>다른 손님은 평균 <b>${ms(a.avg)}</b> 만에 받아요. ${S.way===0?"굽는 내내 서 있어서 뒤로 갈수록 밀려요.":S.way===1?(S.hv?"번갈아 하니 긴 손질이 있어도 조금만 늦어요.":"빠르지만 쉰 명의 자리가 필요해요."):S.hv?"혼자라서 긴 손질을 하는 1초 동안 <b>모두 멈춰요.</b>":"일꾼 50명과 거의 같은데 자리는 하나면 돼요."}</p>`; },
       r:`그래서 비동기에서는 긴 계산을 다른 일꾼에게 넘겨요.`,
       hud:S=>[["일꾼",S.way===1?"50명":"1명",0],["다른 손님 평균",ms(serve(S.way,S.hv).avg),1]],
       scene:S=>{ const n=S.way===1?10:1, B=[], L=[], ov=seq(10,i=>part("os1Stove","ov"+i,20+(i%5)*74,i<5?-90:60,{oven:1,w:58,d:50,h:54,on:S.way?1:i===0})); B.push(...ov,part("os1Stove","fire",-130,-60,{w:64,d:60,h:42,on:S.hv||S.way?1:0})); seq(n,i=>B.push(cook("ck"+i,n>1?20+(i%5)*74:-130,n>1?(i<5?-38:112):15,{h:n>1?46:78,w:n>1?28:44,d:n>1?28:44,m:n>1?COL[i%4]:S.hv&&S.way===2?"bad":"sun"}))); const c=part("crowd","cr",-290,0,{w:130,d:150,n:12}); B.push(c); L.push(under(c,"손님 50명"),{id:"wk",x:n>1?168:-130,y:n>1?140:40,z:0,dy:n>1?32:38,text:["구울 때 서 있어요","일꾼 50명 (열 명만 그림)",S.hv?"긴 손질에 붙잡힘":"다 되면 알려 줘!"][S.way],tone:S.way===2&&!S.hv?"ok":S.way===1?"mute":"bad"},{id:"ov",x:316,y:-90,z:54,dy:-40,text:S.way?"오븐 50개":"오븐 하나만 써요",tone:S.way?"ok":"mute"}); return {B,L,W:[]}; }}
    ]};
})();

