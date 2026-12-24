"use strict";
/* ═════════ 3장 메모리 ═════════
   이 장의 부품 셋. osPlate 접시, osTray 칸이 나뉜 판(v에 칸마다 색 글자 하나: a s b g v t o n w c, 빈칸은 .), osRam 메모리 막대 */
SIZE.osPlate=[124,124,34]; SIZE.osTray=[300,60,22]; SIZE.osRam=[160,24,72];
ART.osPlate=(w,d,h,o)=>{ const m=mat(o,"white"), x=w/2, y=d/2, r=w/2-2, dark=[MAT.sun,MAT.white,MAT.card,MAT.off,MAT.steel].includes(m);
  return cyl(x,y,0,r*.6,h*.42,m)+cyl(x,y,h*.36,r,h*.6,m)+disc(x,y,h*.95,r*.72,"rgba(255,255,255,.3)",NOL)+(o.text?word(o.text,"S",x,y,h*.75-r*RY,o.fs||14,dark?"#1c2940":"#fff"):""); };
ART.osTray=(w,d,h,o)=>{ const K={a:"acc",s:"sun",b:"bad",g:"green",v:"violet",t:"teal",o:"off",n:"navy",w:"white",c:"card"}, v=[...(o.v||"")], c=o.c||v.length||1, r=o.r||Math.max(1,Math.ceil(v.length/c)), ch=o.ch??Math.min(9,h*.45), b=h-ch, p=o.px??4, W=(w-p*2)/c, D=(d-p*2)/r, g=Math.min(3,W*.14);
  let s=cube(0,0,0,w,d,b,mat(o,"steel"));
  for(let i=0;i<c*r;i++){ const x=p+(i%c)*W+g/2, y=p+Math.floor(i/c)*D+g/2, k=K[v[i]], up=(o.up===i?2.4:1)*ch, z=k?b+up:b; s+=k?cube(x,y,b,W-g,D-g,up,MAT[k]):onT(x,y,W-g,D-g,b,"rgba(20,32,48,.16)"); const t=o.t?.[i]; if(t!==undefined&&t!=="") s+=word(String(t),"T",x+(W-g)/2,y+(D-g)/2,z,o.fs||Math.min(20,W*.6),k&&!"sowcgt".includes(v[i])?"#fff":"#1c2940"); }
  return s+(o.name?word(o.name,"F",w/2,d,b/2,o.ns||Math.min(14,b*.95),"#1c2940"):""); };
ART.osRam=(w,d,h,o)=>{ const n=o.n||6, Y=d*.65, on=o.st==="off"?0:o.load===undefined?n:Math.round(o.load*n), cw=(w-20)/n; let s=cube(0,0,0,w,d,9,MAT.navy)+cube(5,d*.35,9,w-10,d*.3,h-9,mat(o,"green"));
  for(let i=0;i<Math.floor((w-24)/7);i++) s+=onF(12+i*7,10,4,h*.13,Y,"#e7bd5a");
  for(let i=0;i<n;i++) s+=onF(10+i*cw+2,h*.4,cw-4,h*.42,Y,"#18221f",'class="k"')+onF(10+i*cw+cw*.3,h*.52,cw*.4,h*.16,Y,i<on?(o.st==="bad"?LED.bad:o.st==="busy"?LED.busy:LED.ok):"#46536c",i<on?`class="n led l${i%3}"`:NOL);
  return s+(o.text?onF(w*.2,h*.42,w*.6,h*.38,Y,"#fff",'class="k"')+word(o.text,"F",w/2,Y,h*.61,o.fs||16,"#1c2940"):""); };

/* ───── 1. 스택과 힙: 접시 더미와 보관함 ───── */
const STACK=(()=>{
  const FN={m:["main()","acc"],o:["주문()","green"],p:["계산()","violet"],d:["할인()","sun"],s:["영수증()","teal"]}, RUN=["m","mo","mop","mopd","mop","mo","mos","mo","m"], H=36;
  const pile=(str,x,y,o={})=>[...str].map((k,i)=>part("osPlate","pl_"+k,x,y,{z:10+i*H,text:FN[k][0],m:FN[k][1],...o})), base=(x,y)=>part("pad","base",x,y,{w:170,d:170,h:10});
  const IN=[["받은 값","가격 9,000원","부른 함수가 넘겨준 값이에요."],["내 변수","합계, 개수","이 함수 안에서만 쓰는 값이에요."],["돌아갈 곳","주문() 12번째 줄","끝나면 이 줄로 돌아가서 이어 해요."]];
  const DEP=[1000,4000,8000,16000,32000,64000,128000], FR=[64,256,1024], LIM=8*1048576, used=S=>DEP[S.dep]*FR[S.fr], mb=v=>v/1048576;
  const LK=[0,1,4,16], G=1073741824, rate=S=>LK[S.leak]*1024*100*3600/G; // 1시간에 새는 GB
  const mem=(S,t)=>{ const u=S.re?t%6:t; return Math.min(4,.5+rate(S)*u); }, peak=S=>mem(S,S.re?5.999:24), full=S=>rate(S)?3.5/rate(S):Infinity;
  const hour=v=>v<1?Math.round(v*60)+"분":v.toFixed(1)+"시간";
  // 보관함 다섯 개: main이 A와 D를 가리키고 A→B→C, D⇄E
  const LINKS=[["A","B"],["B","C"],["D","E"],["E","D"]], NODE={A:[10,-105],B:[150,-105],C:[290,-105],D:[10,105],E:[150,105]};
  const alive=memo((cut,way)=>{ const roots=[cut&1?null:"A",cut&2?null:"D"].filter(Boolean); if(way===0){ const s=new Set(roots), q=[...roots]; while(q.length){ const x=q.pop(); for(const [a,b] of LINKS) if(a===x&&!s.has(b)){ s.add(b); q.push(b); } } return [...s]; }
    let on=new Set("ABCDE"); for(;;){ const gone=[...on].filter(k=>!roots.includes(k)&&!LINKS.some(([a,b])=>b===k&&on.has(a))); if(!gone.length) return [...on]; gone.forEach(k=>on.delete(k)); } });
  const HP=[250,300,400,600,1000,2000], every=S=>(HP[S.hp]-200)/100, stop=.1, share=S=>stop/(every(S)+stop);
  const gcTape=S=>{ const p=every(S)+stop; return seq(40,i=>Math.floor((i+1)*.25/p)>Math.floor(i*.25/p)?"b":"g").join(""); };
  return {id:"stack",title:"스택과 힙",sub:"잠깐 쓸 것은 접시 더미에, 오래 둘 것은 보관함에 둬요.",legend:EX,key:"스택 힙 프레임 재귀 스택 오버플로 메모리 누수 해제 후 사용 가비지 컬렉션 참조 카운트",
    init:()=>({step:0,at:3,pt:0,dep:3,fr:1,heap:0,end:0,leak:2,re:0,k:0,cut:0,way:0,hp:2}), enter:S=>{ S.end=0; S.k=0; S.cut=0; },
    acts:{end:S=>{ S.end=1-S.end; }, next:S=>{ S.k=(S.k+1)%4; }},
    goals:[["함수마다 접시 한 장",0],["너무 깊으면 넘치는 까닭",2],["오래 둘 것은 힙에",3],["새는 메모리 찾기",4],["돌려준 걸 또 쓰면",5],["저절로 치우는 방법",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["쌓인 접시",RUN[S.at].length+"장",0],["지금 일하는 함수",FN[RUN[S.at].at(-1)][0],1]]; if(s===1) return [["접시의 주인","계산()",0],["보고 있는 칸",IN[S.pt][0],1]];
      if(s===2) return [["쓴 스택",mb(used(S)).toFixed(1)+"MB",1],["가장 깊이",num(LIM/FR[S.fr])+"번",0]]; if(s===3) return [["사진이 있는 곳",S.heap?"힙":"스택",0],["사진",!S.end||S.heap?"있어요":"사라졌어요",1]];
      if(s===4) return [["1시간에 새는 양",rate(S)<1?Math.round(rate(S)*1024)+"MB":rate(S).toFixed(1)+"GB",0],["꽉 차기까지",rate(S)?hour(full(S)):"안 차요",1]]; if(s===5) return [["5번 칸의 주인",["A","없음","B","B"][S.k],0],["A가 쥔 열쇠",["맞는 열쇠","옛 열쇠","옛 열쇠","옛 열쇠"][S.k],1]];
      if(s===6){ const n=alive(S.cut,S.way).length; return [["남은 것",n+"개",0],["치운 것",5-n+"개",1]]; } return [["치우는 간격",every(S).toFixed(1)+"초",0],["치우는 데 쓴 시간",(share(S)*100).toFixed(1)+"%",1]]; },
    steps:[
      {n:"쌓기",k:"직접 해보기",h:"함수를 부르면 접시가 쌓여요",
       b:`<p>함수를 부를 때마다 쓸 자리를 접시 한 장처럼 올려요. 끝나면 <b>맨 위 접시부터</b> 치워요. 이 더미를 <b>스택</b>이라고 해요.</p>`,
       c:S=>{ const a=RUN[S.at], p=RUN[S.at-1]||""; return ctl(range("실행 순간","at",S.at,0,8,1,S.at+1+"번째","처음","끝"))+`<p>${!p?"프로그램은 main()에서 시작해요.":a.length>p.length?`${FN[p.at(-1)][0]}이 ${FN[a.at(-1)][0]}을 불러서 접시가 한 장 늘었어요.`:`${FN[p.at(-1)][0]}이 끝났어요. ${FN[a.at(-1)][0]}이 하던 일을 이어 해요.`}</p>`; },
       r:`오류가 났을 때 나오는 “누가 누구를 불렀나” 목록은 이 접시 더미를 위에서부터 읽은 거예요.`,
       scene:S=>{ const b=base(130,0), v=pile(RUN[S.at],130,0), c=part("laptop","code",-170,0,{w:140,d:100,h:104,ui:"blank",text:FN[RUN[S.at].at(-1)][0],fs:20}); return {B:[c,b,...v],L:[under(c,"지금 하는 일"),above(v.at(-1),"맨 위",{tone:"sun"}),under(b,"스택")],W:[link(c,b)],V:[[130,0,185]]}; }},
      {n:"접시 속",k:"직접 해보기",h:"접시 한 장에는 무엇이 있을까요?",
       b:`<p>접시 한 장을 <b>스택 프레임</b>이라고 해요. 함수 하나가 일하는 데 필요한 것이 담겨요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","pt",IN.map(a=>a[0]),S.pt))+`<p><b>${IN[S.pt][1]}</b><br>${IN[S.pt][2]}</p>`,
       r:`치울 때는 “맨 위가 어디인지”만 바꿔요. 그래서 아주 빨라요. 대신 헌 값이 남아 있어서, C에서 값을 안 넣은 변수를 읽으면 엉뚱한 값이 나와요.`,
       scene:S=>{ const p=part("osPlate","pl_p",0,0,{w:330,d:330,h:40,m:"violet"}), v=[part("pack","in0",-80,20,{z:38,w:66,d:54,h:46,m:S.pt===0?"sun":"white",text:"9,000",fs:16}),part("drawers","in1",20,-60,{z:38,w:78,d:50,h:62,r:2,c:2,m:S.pt===1?"sun":"white"}),part("doc","in2",105,90,{z:38,w:58,d:24,h:52,m:S.pt===2?"sun":"white"})]; return {B:[p,...v],L:[...v.map((b,i)=>above(b,IN[i][0],{tone:i===S.pt?"sun":"mute"})),under(p,"계산()의 접시")]}; }},
      {n:"넘침",k:"직접 해보기",h:"너무 깊이 부르면 넘쳐요",legend:"스택을 8MB로 보고 계산했어요. 접시 여덟 장이 가득 찬 높이예요.",
       b:`<p>자기를 또 부르는 것을 <b>재귀</b>라고 해요. 접시 놓을 높이는 정해져 있어서, 끝없이 부르면 <b>스택 넘침</b>이 나요.</p>`,
       c:S=>{ const o=used(S)>LIM; return ctl(range("부른 깊이","dep",S.dep,0,6,1,num(DEP[S.dep])+"번","얕게","깊게")+picks("접시 한 장의 크기","fr",FR.map(v=>v===1024?"1KB":v+"B"),S.fr))+`<p>${num(DEP[S.dep])} × ${num(FR[S.fr])}B = <b>${mb(used(S)).toFixed(1)}MB</b>. ${o?"8MB를 넘어요. 다 부르기 전에 프로그램이 멈춰요.":`아직 괜찮아요. ${num(LIM/FR[S.fr])}번까지 버텨요.`}</p>`; },
       r:`리눅스는 8MB, 윈도우는 1MB로 시작하는 일이 많아요. 대개는 멈추는 조건을 빠뜨린 실수예요.`,
       scene:S=>{ const q=used(S)/LIM, o=q>1, n=o?9:Math.max(1,Math.min(8,Math.ceil(q*8))), b=base(0,0), v=seq(n,i=>part("osPlate","r"+i,0,0,{z:10+i*26,h:25,text:i===8?"넘침!":"세기()",fs:12,m:i===8?"bad":i===n-1?"sun":"acc",delay:i*50,...(i===8?{x:-40}:{})})), z=10+8*26, k=92; return {B:[b,...v],L:[{id:"lim",x:150,y:-60,z,dy:0,text:"여기까지 8MB",tone:o?"bad":"mute"},under(b,`접시 ${num(DEP[S.dep])}장`)],W:[{p:[[-k,k,z],[-k,-k,z],[k,-k,z]],tone:o?"bad":"solid"},{p:[[-k,k,0],[-k,k,z]],tone:"mute"},{p:[[-k,-k,0],[-k,-k,z]],tone:"mute"},{p:[[k,-k,0],[k,-k,z]],tone:"mute"}],V:[[0,0,300],[-200,60,0],[240,-60,0]]}; }},
      {n:"보관함",k:"직접 해보기",h:"오래 둘 것은 보관함에 맡겨요",
       b:`<p>함수가 끝나면 접시째 치워져요. 끝난 뒤에도 쓸 것은 <b>힙</b>이라는 보관함에 둬요. 접시에는 <b>칸 번호</b>만 적어요.</p>`,
       c:S=>ctl(picks("사진을 어디에 둘까요?","heap",["접시 위","보관함"],S.heap)+GAP+act("end",S.end?"찍기() 다시 하기":"찍기() 끝내기"))+`<p>${!S.end?(S.heap?"사진은 보관함에 있고, 접시에는 번호만 있어요.":"사진이 찍기()의 접시 위에 있어요. 함수를 끝내 보세요."):S.heap?"접시는 치웠지만 사진은 남았어요. main()이 번호로 찾아가요.":"사진도 접시와 함께 치워졌어요. main()이 받은 번호 자리에는 <b>아무것도 없어요.</b>"}</p>`,
       r:`크기를 미리 모르는 것, 아주 큰 것도 힙에 둬요. 빈칸을 찾아야 해서 스택보다 느려요.`,
       scene:S=>{ const b=base(-150,0), m=part("osPlate","pl_m",-150,0,{z:10,text:"main()",m:"acc"}), f=part("osPlate","pl_f",-150,0,{z:10+H,text:"찍기()",m:"sun"}), h=part("drawers","heap",170,0,{m:S.heap?"card":"steel",open:S.heap?5:-1}), ph=S.heap?part("safe","ph",182,52,{z:52,w:46,d:14,h:46,icon:"photo",m:"white"}):part("safe","ph",-150,0,{z:10+H*2-2,w:62,d:18,h:58,icon:"photo",m:"white"}), on=S.heap||!S.end; return {B:[b,m,...(S.end?[]:[f]),h,...(on?[ph]:[])],L:[under(b,"스택"),under(h,"힙"),...(on?[above(ph,"사진",{tone:"ok"})]:[{id:"p_ph",x:-150,y:0,z:90,dy:0,text:"사진이 없어요",tone:"bad"}])],W:S.heap?[{...link(b,h),tone:"acc",arrow:1}]:S.end?[{...link(b,h),tone:"bad"}]:[],V:[[-150,0,190]]}; }},
      {n:"누수",k:"직접 해보기",h:"빌리고 잊으면 조금씩 새요",legend:"요청이 초당 100번 오고, 메모리는 4GB, 처음에 0.5GB를 쓴다고 보고 계산했어요.",
       b:`<p>보관함은 다 쓰면 <b>돌려줘야</b> 해요. 잊어버리면 그 칸은 아무도 못 써요. 이걸 <b>메모리 누수</b>라고 해요.</p>`,
       c:S=>ctl(picks("요청 하나마다 잊는 양","leak",LK.map(v=>v+"KB"),S.leak)+picks("다시 켜기","re",["안 해요","6시간마다"],S.re))+`<p>${!LK[S.leak]?"빌린 만큼 돌려줘서 선이 평평해요.":!S.re?`겨우 ${LK[S.leak]}KB인데 <b>${hour(full(S))}</b> 만에 꽉 차요.`:peak(S)<4?"꽉 차기 전에 비워져서 버텨요. 하지만 <b>고친 건 아니에요.</b>":`다시 켜기 전에, <b>${hour(full(S))}</b> 만에 꽉 차요.`}</p>`,
       r:`쉬는 시간에도 메모리 선이 계단처럼 오르기만 하면 누수를 의심해요. 누가 빌려 갔는지 찍어 보는 도구로 찾아요.`,
       scene:S=>{ const bad=peak(S)>=4, m=part("monitor","mon",-70,0,{w:290,d:80,h:210,data:seq(97,i=>mem(S,i/4)/4),st:bad?"bad":LK[S.leak]?"busy":"ok"}), r=part("osRam","ram",190,60,{load:peak(S)/4,st:bad?"bad":LK[S.leak]?"busy":"ok"}); return {B:[m,r],L:[under(m,"하루 동안 쓴 메모리"),above(r,bad?"꽉 찼어요":`많을 때 ${peak(S).toFixed(1)}GB`,{tone:bad?"bad":"ok"}),under(r,"메모리 4GB")]}; }},
      {n:"옛 열쇠",k:"직접 해보기",h:"돌려준 칸을 또 열면 큰일 나요",
       b:`<p>칸을 돌려준 뒤에도 <b>옛 열쇠</b>(주소)를 버리지 않으면 실수로 또 열 수 있어요. 한 장면씩 넘겨 봐요.</p>`,
       c:S=>ctl(act("next",["A가 칸을 돌려줘요","B가 칸을 빌려요","A가 옛 열쇠로 써요","처음부터"][S.k]))+`<p>${["A가 5번 칸을 빌려 사진을 뒀어요.","칸은 비었는데 A가 열쇠를 그대로 쥐고 있어요.","B가 같은 칸을 받아 비밀번호를 뒀어요. 여기까지는 멀쩡해 보여요.","A가 쓴 글자가 <b>B의 비밀번호를 덮어썼어요.</b> 잘못은 A가 했는데 B가 고장 나요."][S.k]}</p>`,
       r:`이런 실수는 해킹에 자주 쓰여요. 러스트처럼 옛 열쇠를 아예 못 쓰게 미리 막는 언어도 있어요.`,
       scene:S=>{ const k=S.k, h=part("drawers","heap",0,0,{open:5,w:150,d:70,h:140}), a=part("person","pa",-240,0,{w:46,d:46,h:78,m:"acc"}), b=part("person","pb",240,0,{w:46,d:46,h:78,m:k<2?"off":"violet"}), it=part("pack","it",10,58,{z:62,w:52,d:24,h:34,m:["sun","off","violet","bad"][k],text:["사진","빈칸","비번","엉망"][k],fs:14}); return {B:[h,a,b,it],L:[under(a,k?"A (옛 열쇠)":"A"),under(b,"B"),above(h,["A의 칸","돌려받은 칸","B의 칸","B의 칸이 망가졌어요"][k],{tone:["sun","mute","ok","bad"][k]})],W:[{...link(a,h),tone:k===3?"bad":k?"mute":"road",flow:k===0?go2(1.8):k===3?go2(1.2,"bad"):null},...(k>1?[{...link(b,h),flow:k===2?go2(1.8,"acc"):null}]:[])]}; }},
      {n:"닿는 것만",k:"직접 해보기",h:"아무도 안 찾는 칸은 저절로 치워요",
       b:`<p>main()에서 줄을 따라가 <b>닿는 칸만 남기고</b> 치우면, 돌려주기를 잊어도 돼요. 이걸 <b>쓰레기 수집</b>이라고 해요.</p>`,
       c:S=>{ const n=alive(S.cut,S.way); return ctl(picks("main()이 놓은 줄","cut",["없음","A","D","둘 다"],S.cut)+picks("치우는 방법","way",["따라가기","가리키는 수 세기"],S.way))+`<p>${!S.cut?"모두 닿아서 치울 것이 없어요.":S.way&&S.cut&2?"D와 E는 서로를 가리켜서 수가 0이 안 돼요. <b>아무도 못 쓰는데 남아요.</b>":`닿지 않는 ${[..."ABCDE"].filter(k=>!n.includes(k)).join(", ")}를 치웠어요.`}</p>`; },
       r:`파이썬은 수를 세면서 이런 고리도 따로 찾아요. 자바, 자바스크립트, Go는 따라가는 방식을 써요.`,
       scene:S=>{ const n=alive(S.cut,S.way), r=part("osPlate","pl_m",-230,0,{text:"main()",m:"acc"}), at={}, B=Object.entries(NODE).map(([k,[x,y]])=>at[k]=part("safe","n"+k,x,y,{w:62,d:50,h:56,icon:n.includes(k)?"doc":"x",m:"card",st:n.includes(k)?"ok":"off"})), w=(a,b,off,tone)=>({...link(at[a],at[b],{off}),tone,arrow:1}), t=(a,b)=>n.includes(a)&&n.includes(b)?"solid":"mute"; return {B:[r,...B],L:Object.keys(NODE).map(k=>above(at[k],k+(n.includes(k)?"":" 치움"),{tone:n.includes(k)?"ok":"mute"})),W:[...(S.cut&1?[]:[{...link(r,at.A,{at:-105}),tone:"acc",arrow:1}]),...(S.cut&2?[]:[{...link(r,at.D,{at:-105}),tone:"acc",arrow:1}]),w("A","B",0,t("A","B")),w("B","C",0,t("B","C")),w("D","E",-11,t("D","E")),w("E","D",11,t("D","E"))]}; }},
      {n:"치우는 때",k:"직접 해보기",h:"자리가 넉넉하면 덜 자주 치워요",legend:"꼭 쓰는 것 200MB, 새로 만드는 속도 초당 100MB, 한 번 치우는 데 0.1초로 보고 계산했어요.",
       b:`<p>치우는 동안에는 프로그램이 잠깐 느려지거나 멈춰요. 힙이 클수록 <b>빈자리가 늦게 차서</b> 덜 자주 치워요.</p>`,
       c:S=>ctl(range("힙의 크기","hp",S.hp,0,5,1,num(HP[S.hp])+"MB","빠듯이","넉넉히"))+`<p>(${num(HP[S.hp])} − 200) ÷ 100 = <b>${every(S).toFixed(1)}초</b>마다 한 번 치워요. ${share(S)>.08?"치우느라 바빠요. 일할 시간이 줄어요.":share(S)>.02?"견딜 만해요.":"거의 티가 안 나요. 대신 메모리를 많이 차지해요."}</p>`,
       r:`새로 만든 것은 금방 버려지는 일이 많아서, 새것만 모은 작은 구역을 자주 치우는 수집기가 많아요.`,
       scene:S=>{ const t=part("osTray","tape",0,90,{w:560,d:54,v:gcTape(S),c:40}), k=HP[S.hp]/2000, r=part("osRam","ram",-120,-70,{w:110+k*150,h:80,load:200/HP[S.hp],n:8,text:HP[S.hp]>=1000?HP[S.hp]/1000+"GB":HP[S.hp]+"MB"}), c=part("clock","ck",140,-70,{t:Math.max(.01,share(S)),st:share(S)>.08?"bad":"ok",w:84,d:84,h:104}), n=(gcTape(S).match(/b/g)||[]).length; return {B:[t,r,c],L:[above(r,"힙",{tone:"mute"}),above(c,`치우는 시간 ${(share(S)*100).toFixed(1)}%`,{tone:share(S)>.08?"bad":"ok",dy:-14}),under(t,n?`10초 동안 ${n}번 치웠어요 (빨간 칸)`:"10초 동안 한 번도 안 치웠어요")]}; }}
    ]};
})();

/* ───── 2. 메모리 나눠 쓰기: 사물함과 안내표 ───── */
const PAGES=(()=>{
  const FA=[2,0,3,1], FB=[5,7,4,6], pg4=n=>Math.floor(n/8), of=n=>n%8, real=(n,F)=>F[pg4(n)]*8+of(n), X4=i=>-210+i*140;
  const dots=(on,off="n",hit="s")=>seq(8,i=>i===on?hit:off).join(""), tray=(id,x,y,o)=>part("osTray",id,x,y,{w:124,d:62,h:26,c:4,ch:9,...o});
  const strip=(id,y,n,on,name,tone,off)=>seq(4,i=>tray(id+i,X4(i),y,{name:name(i),v:i===on?dots(of(n),off,tone):dots(-1,"w"),up:i===on?of(n):-1}));
  const FK=["표를 봤는데 ‘없음’이에요","운영체제가 빈칸을 찾아요","저장 장치에서 읽어 와요","표를 고쳐 적어요","멈춘 명령을 다시 해요"];
  const KIND=[["코드","play",[1,0,1],"프로그램의 명령이라 읽고 실행만 해요."],["상수","eye",[1,0,0],"바뀌면 안 되는 값이라 읽기만 해요."],["데이터","doc",[1,1,0],"읽고 쓰지만 실행은 못 해요."],["빈 쪽","x",[0,0,0],"아무것도 없는 곳이라 전부 막혀요."]], DO=["읽기","쓰기","실행"];
  const MU=[1,16,128,1024,8192,65536], KB=1024, size=v=>v>=2**40?v/2**40+"TB":v>=2**30?+(v/2**30).toFixed(1)+"GB":v>=2**20?+(v/2**20).toFixed(1)+"MB":Math.round(v/KB)+"KB";
  const tabs=u=>{ const b=MU[u]*2**20; return [1,Math.ceil(b/2**39),Math.ceil(b/2**30),Math.ceil(b/2**21)]; }, tsum=u=>tabs(u).reduce((a,b)=>a+b);
  const HR=[50,80,90,95,98,99,100], avg=S=>1+100+(100-HR[S.hr])/100*400;
  return {id:"pages",title:"메모리 나눠 쓰기",sub:"프로그램이 보는 주소에서 실제 메모리의 한 바이트를 찾아가요.",legend:"한 쪽을 8바이트로 줄인 예시예요. 번호는 0부터 세요.",key:"가상 메모리 페이지 테이블 페이지 폴트 TLB 다단계 페이지 표 쓸 때 복사 copy-on-write 보호",
    init:()=>({step:0,n:13,k:0,pg:2,act:1,mu:3,hr:3,cp:0}), enter:S=>{ S.k=0; S.cp=0; },
    acts:{next:S=>{ S.k=(S.k+1)%5; }, copy:S=>{ S.cp=(S.cp+1)%5; }},
    goals:[["주소를 둘로 나누기",0],["안내표로 자리 찾기",1],["메모리에 없을 때 생기는 일",3],["막아 두는 권한",4],["안내표를 작게 만들기",5],["최근 자리 기억하기",6],["함께 쓰다가 쓸 때 복사",7]],
    hud:S=>{ const s=S.step, n=S.n; if(s===0) return [["쪽 번호",pg4(n),1],["쪽 안 위치",of(n),0]]; if(s===1) return [["프로그램이 보는 주소",n,0],["실제 주소",real(n,FA),1]]; if(s===2) return [["가의 실제 주소",real(n,FA),1],["나의 실제 주소",real(n,FB),1]];
      if(s===3) return [["1쪽의 자리",S.k<3?"없음":"칸 0",1],["프로그램",S.k<4?"기다려요":"움직여요",0]]; if(s===4){ const ok=KIND[S.pg][2][S.act]; return [["고른 쪽",KIND[S.pg][0],0],[DO[S.act],ok?"허용":"차단",1]]; }
      if(s===5) return [["표 한 장으로","512GB",0],["네 단계로",size(tsum(S.mu)*4096),1]]; if(s===6) return [["맞힌 비율",HR[S.hr]+"%",0],["평균 시간",num(avg(S))+"ns",1]]; return [["실제로 쓴 칸",4+S.cp+"개",1],["모두 복사했다면","8개",0]]; },
    steps:[
      {n:"가상 주소",k:"직접 해보기",h:"사물함 번호를 둘로 나눠요",
       b:`<p>프로그램은 메모리를 0번부터 쭉 이어진 사물함으로 봐요. 이 번호가 <b>가상 주소</b>예요. 여덟 칸씩 묶어 한 <b>쪽</b>(페이지)이라고 해요.</p>`,
       c:S=>ctl(range("가상 주소","n",S.n,0,31,1,S.n+"번","0","31"))+`<p>${S.n} ÷ 8 = ${pg4(S.n)}, 나머지 ${of(S.n)}<br><b>${pg4(S.n)}쪽</b>의 <b>${of(S.n)}번째</b> 칸이에요.</p>`,
       r:`한 쪽은 4KB인 컴퓨터가 많고, 16KB를 쓰는 것도 있어요.`,
       scene:S=>{ const p=part("laptop","app",0,-150,{text:S.n+"번",ui:"blank",fs:24}), v=strip("v",40,S.n,pg4(S.n),i=>i+"쪽","s","a"), q=v[pg4(S.n)]; return {B:[p,...v],L:[above(p,"프로그램",{tone:"mute",dy:-16}),under(q,`${pg4(S.n)}쪽 · ${of(S.n)}번째`,{tone:"sun"})],W:[{...link(p,q,{turn:"y"}),p:[[0,-98,2],[0,-40,2],[X4(pg4(S.n)),-40,2],[X4(pg4(S.n)),2,2]],tone:"acc",arrow:1}]}; }},
      {n:"안내표",k:"직접 해보기",h:"진짜 자리는 표에 적혀 있어요",
       b:`<p>진짜 메모리의 어느 칸인지는 <b>페이지 표</b>에 적혀 있어요. 쪽 번호만 바꾸고, 쪽 안 위치는 그대로 써요.</p>`,
       c:S=>ctl(range("가상 주소","n",S.n,0,31,1,S.n+"번","0","31"))+`<p>${pg4(S.n)}쪽은 실제 메모리 ${FA[pg4(S.n)]}번 칸이에요.<br>${FA[pg4(S.n)]} × 8 + ${of(S.n)} = <b>실제 주소 ${real(S.n,FA)}</b></p>`,
       r:`이 계산은 CPU 안의 전용 장치(MMU)가 메모리에 갈 때마다 해요. 표를 채우는 일은 운영체제가 맡아요.`,
       scene:S=>{ const p=pg4(S.n), v=strip("v",-150,S.n,p,i=>i+"쪽","s","a"), m=strip("m",150,S.n,FA[p],i=>"칸 "+i,"s","g"), t=part("osTray","tab",0,0,{w:330,d:70,h:26,c:4,v:seq(4,i=>i===p?"s":"w").join(""),t:FA.map((f,i)=>`${i}→${f}`),fs:20}), tx=-120+p*80, mx=X4(FA[p]); return {B:[...v,t,...m],L:[{id:"lt",x:220,y:0,z:14,dy:0,text:"페이지 표",tone:"sun"},{id:"lv",x:-300,y:-150,z:30,dy:-24,text:"프로그램이 보는 쪽",tone:"mute"},{...under(m[0],"실제 메모리"),id:"lm"}],W:[{p:[[X4(p),-114,2],[X4(p),-75,2],[tx,-75,2],[tx,-42,2]],tone:"acc",arrow:1},{p:[[tx,42,2],[tx,78,2],[mx,78,2],[mx,112,2]],tone:"acc",arrow:1}]}; }},
      {n:"따로따로",k:"직접 해보기",h:"번호가 같아도 자리는 달라요",
       b:`<p>프로그램마다 표를 따로 가져요. 그래서 둘 다 “13번”이라고 말해도 <b>서로 다른 칸</b>에 가요. 남의 칸은 표에 없으니 볼 수 없어요.</p>`,
       c:S=>ctl(range("둘이 함께 부른 주소","n",S.n,0,31,1,S.n+"번","0","31"))+`<p>프로그램 가 → 실제 ${real(S.n,FA)}번<br>프로그램 나 → 실제 ${real(S.n,FB)}번</p>`,
       r:`덕분에 한 프로그램이 잘못해도 다른 프로그램의 메모리를 망가뜨리기 어려워요.`,
       scene:S=>{ const p=pg4(S.n), a=part("laptop","la",-270,-95,{text:S.n+"번",ui:"blank",w:104}), b=part("laptop","lb",-270,95,{text:S.n+"번",ui:"blank",w:104}), ta=part("doc","ta",-100,-95,{w:58,d:24,h:70,m:"white"}), tb=part("doc","tb",-100,95,{w:58,d:24,h:70,m:"white"}), who=seq(8,f=>{ const i=FA.indexOf(f), j=FB.indexOf(f); return i>=0?["가"+i,i===p?"s":"a"]:["나"+j,j===p?"s":"v"]; }), m=part("osTray","mem",150,0,{w:250,d:210,h:30,c:4,r:2,v:who.map(x=>x[1]).join(""),t:who.map(x=>x[0]),fs:24}); return {B:[a,b,ta,tb,m],L:[above(a,"프로그램 가",{tone:"ok",dy:-14}),under(b,"프로그램 나"),above(ta,"가의 표",{tone:"mute"}),above(tb,"나의 표",{tone:"mute"}),under(m,"실제 메모리 (가1 = 가의 1쪽)")],W:[link(a,ta),link(b,tb),{...link(ta,m),p:[[-62,-95,2],[-10,-95,2],[-10,-52,2],[16,-52,2]],flow:go2(1.4,"acc")},{...link(tb,m),p:[[-62,95,2],[-10,95,2],[-10,52,2],[16,52,2]],flow:go2(1.4,"violet")}]}; }},
      {n:"쪽이 없을 때",k:"직접 해보기",h:"없는 쪽은 그때 가져와요",legend:"SSD에서 읽는 시간은 0.1밀리초, 메모리는 100나노초쯤으로 본 어림이에요.",
       b:`<p>프로그램을 켤 때 모든 쪽을 올리지는 않아요. 표에 없는 쪽을 찾으면 <b>페이지 부재</b>가 나고, 운영체제가 나서요.</p>`,
       c:S=>ctl(act("next",S.k===4?"처음부터 다시":"다음 장면"))+`<p><b>${S.k+1}. ${FK[S.k]}</b><br>${["13번은 1쪽인데 아직 메모리에 없어요.","마침 칸 0이 비어 있어요.","메모리보다 1,000배쯤 느려서, 그동안 다른 프로그램이 일해요.","이제 1쪽은 칸 0에 있어요.","프로그램은 멈췄던 줄도 몰라요."][S.k]}</p>`,
       r:`‘부재’는 고장이 아니라 흔한 일이에요. 큰 프로그램이 빨리 켜지는 것도 필요한 쪽만 가져온 덕분이에요.`,
       scene:S=>{ const k=S.k, p=part("laptop","app",-290,0,{text:k===4?"13번!":undefined,ui:k===4?"blank":"wait"}), t=part("osTray","tab",-60,0,{w:150,d:150,h:26,c:2,r:2,v:"w"+(k<3?"b":"s")+"ww",t:["0→2",k<3?"없음":"1→0","2→3","3→1"],fs:20}), m=part("osRam","ram",190,-100,{w:170,h:78,n:4,load:k<2?.75:1,st:k===2?"busy":"ok"}), d=part("db","disk",190,110,{w:100,d:100,h:80,m:"steel",icon:"save",st:k===2?"busy":"ok"}); return {B:[p,t,m,d],L:[under(p,k<4?"기다리는 중":"다시 움직여요"),under(t,"페이지 표",{tone:k<3?"bad":"sun"}),above(m,k<1?"칸 0이 비었어요":k<2?"칸 0을 골랐어요":k<3?"칸 0에 담는 중":"칸 0에 1쪽",{tone:k>2?"ok":"mute"}),under(d,"저장 장치")],W:[{...link(p,t),flow:k===0?go2(1.4,"bad"):k===4?go2(1.2):null},{...link(t,m,{at:55}),tone:k===4?"acc":"road",flow:k===4?go2(1.2):null},{...link(d,m),flow:k===2?go2(1.2):null}]}; }},
      {n:"보호",k:"직접 해보기",h:"쪽마다 할 수 있는 일이 달라요",
       b:`<p>안내표에는 자리와 함께 <b>권한</b>도 적혀 있어요. 읽기, 쓰기, 실행을 쪽마다 따로 정해요.</p>`,
       c:S=>{ const [n,,p,t]=KIND[S.pg], ok=p[S.act]; return ctl(picks("어느 쪽에","pg",KIND.map(a=>a[0]),S.pg)+picks("무엇을 할까요?","act",DO,S.act))+`<p><b>${n==="빈 쪽"?n:n+" 쪽"}에 ${DO[S.act]}: ${ok?"돼요":"막혀요"}</b><br>${t}${ok?"":" CPU가 멈추고 운영체제에 알려요."}</p>`; },
       r:`대개 그 프로그램을 끝내요(세그멘테이션 오류). 데이터를 실행하지 못하게 막아 해킹도 어렵게 해요.`,
       scene:S=>{ const p=part("person","me",0,-130,{w:46,d:46,h:78,m:"acc"}), v=KIND.map(([n,ic],i)=>part("safe","s"+i,-210+i*140,70,{w:92,d:70,h:88,icon:ic,m:i!==S.pg?"white":KIND[i][2][S.act]?"green":"bad"})), q=v[S.pg], ok=KIND[S.pg][2][S.act], x=q.x+q.w/2; return {B:[p,...v],L:[above(p,DO[S.act]+"!",{tone:"sun"}),...v.map((b,i)=>i===S.pg?above(b,ok?"허용":"차단",{tone:ok?"ok":"bad"}):under(b,KIND[i][0])),{...under(q,KIND[S.pg][0]),id:"nm"}],W:[{p:[[0,-98,2],[0,-40,2],[x,-40,2],[x,24,2]],tone:ok?"acc":"bad",arrow:1}]}; }},
      {n:"표가 너무 커요",k:"직접 해보기",h:"안내표의 안내표를 만들어요",legend:"주소 48비트, 한 쪽 4KB, 표 한 줄 8바이트로 계산했어요. 이어진 메모리를 쓴다고 봤어요.",
       b:`<p>주소가 2<sup>48</sup>개면 한 장짜리 표가 <b>512GB</b>나 돼요. 그래서 표를 네 단계로 나누고, <b>쓰는 곳의 표만</b> 만들어요.</p>`,
       c:S=>{ const t=tabs(S.mu); return ctl(range("프로그램이 쓰는 메모리","mu",S.mu,0,5,1,size(MU[S.mu]*2**20),"조금","많이"))+`<p>표 ${t.map(num).join(" + ")} = ${num(tsum(S.mu))}장<br>한 장에 4KB니까 <b>${size(tsum(S.mu)*4096)}</b>면 돼요.</p>`; },
       r:`표 한 장은 512줄이에요. 대신 자리를 찾으려면 표를 네 번 봐야 해요. 이 문제는 다음 단계에서 풀어요.`,
       scene:S=>{ const t=tabs(S.mu), v=t.map((n,i)=>{ const h=24+Math.log2(n)*11; return part("osTray","lv"+i,-240+i*165,0,{w:104,d:104,h,ch:8,c:4,r:4,m:i===3?"sun":"steel",v:seq(16,j=>j<(i<3?Math.max(1,Math.min(16,t[i+1])):Math.min(16,MU[S.mu]*16/2))?"a":".").join(""),grow:1}); }); return {B:v,L:v.map((b,i)=>above(b,num(t[i])+"장",{tone:i===3?"sun":"mute"})).concat(v.map((b,i)=>under(b,i+1+"단계 표"))),W:v.slice(1).map((b,i)=>({...link(v[i],b),tone:"acc",arrow:1})),V:[[250,0,190]]}; }},
      {n:"기억해 두기",k:"직접 해보기",h:"방금 본 자리는 적어 둬요",legend:"기억 확인 1ns, 메모리 한 번 100ns, 못 맞히면 표를 네 번 본다고 계산했어요.",
       b:`<p>한 번 갈 때마다 표를 네 번 보면 다섯 배 느려요. 그래서 CPU는 최근에 찾은 자리를 <b>TLB</b>라는 작은 수첩에 적어 둬요.</p>`,
       c:S=>ctl(range("수첩에서 바로 찾는 비율","hr",S.hr,0,6,1,HR[S.hr]+"%","절반","모두"))+`<p>평균 <b>${num(avg(S))}ns</b>. ${HR[S.hr]<80?"표를 보러 다니느라 세 배 가까이 느려요.":HR[S.hr]<98?`아직 ${100-HR[S.hr]}%가 표를 네 번씩 봐요.`:HR[S.hr]<100?"표가 네 단계여도 거의 손해가 없어요.":"표를 한 번도 안 봤어요. 가장 빠른 경우예요."}</p>`,
       r:`4KB 쪽 64개를 적으면 256KB만 덮어요. 2MB짜리 큰 쪽을 쓰면 같은 64줄로 128MB를 덮어요.`,
       scene:S=>{ const c=part("chip","cpu",-240,0,{w:104,d:104,icon:"search",m:"sun"}), t=seq(4,i=>part("osTray","lv"+i,-105+i*78,115,{w:66,d:66,h:24,c:3,r:3,v:"wwwwawwww"})), m=part("osRam","ram",200,-60,{w:170,h:80}), b=part("bar","avg",-20,-130,{w:56,d:50,h:avg(S)*.32,m:HR[S.hr]<90?"bad":"green",grow:1}), miss=100-HR[S.hr]; return {B:[c,...t,m,b],L:[above(c,"수첩(TLB)",{tone:"sun"}),{id:"t4",x:12,y:115,z:0,dy:58,text:`네 번 보기 ${miss}%`,tone:miss>5?"bad":"mute"},above(b,num(avg(S))+"ns",{tone:HR[S.hr]<90?"bad":"ok"}),under(m,"메모리")],W:[{p:[[-180,-20,2],[60,-20,2],[60,-60,2],[108,-60,2]],tone:"acc",flow:HR[S.hr]?go2(1.4,"sun",3):null},{p:[[-240,58,2],[-240,115,2],[-146,115,2]],tone:miss?"bad":"mute",flow:miss>4?go2(2.4,"bad",1):null},...[0,1,2].map(i=>link(t[i],t[i+1],{gap:2})),{p:[[170,115,2],[200,115,2],[200,-40,2]],tone:miss?"bad":"mute"}],V:[[-20,-130,110]]}; }},
      {n:"쓸 때 복사",k:"직접 해보기",h:"같이 보다가, 고칠 때만 복사해요",legend:SIM,
       b:`<p>프로그램이 자기를 똑같이 하나 더 만들 때, 네 쪽을 바로 복사하지 않아요. <b>같은 칸을 함께</b> 보다가 고치는 쪽만 복사해요.</p>`,
       c:S=>ctl(act("copy",S.cp===4?"처음부터 다시":`새 프로그램이 ${S.cp}쪽을 고치기`))+`<p>${S.cp===0?"둘이 똑같은 네 칸을 함께 봐요. 만드는 순간의 복사는 없어요.":S.cp===4?"모두 고쳐서 결국 여덟 칸이 됐어요. 이럴 때는 이득이 없어요.":`고친 ${S.cp}쪽만 따로 생겼어요. 나머지 ${4-S.cp}쪽은 아직 함께 봐요.`}</p>`,
       r:`‘쓸 때 복사(copy-on-write)’라고 해요. 여러 앱이 같은 라이브러리 코드를 한 벌만 올려 함께 쓰는 것도 비슷해요.`,
       scene:S=>{ const n=S.cp, a=part("laptop","la",-260,-95,{ui:"web"}), b=part("laptop","lb",-260,95,{ui:"web"}), m=part("osTray","mem",110,0,{w:330,d:200,h:30,c:4,r:2,v:seq(4,i=>i<n?"a":"g").join("")+seq(4,i=>i<n?"v":".").join(""),t:[...seq(4,i=>i+"쪽"),...seq(4,i=>i<n?i+"쪽":"")],up:n?3+n:-1,fs:22}); return {B:[a,b,m],L:[above(a,"원래 프로그램",{tone:"mute",dy:-14}),under(b,"새 프로그램"),above(m,n===4?"따로 네 칸씩":n?`함께 ${4-n}칸, 따로 ${n}칸씩`:"네 칸을 함께",{tone:"ok",x:255,y:-100,dy:-22}),under(m,`실제 메모리 ${4+n}칸`)],W:[{p:[[-194,-95,2],[-100,-95,2],[-100,-50,2],[-66,-50,2]],tone:"acc",arrow:1},...(n<4?[{p:[[-194,85,2],[-115,85,2],[-115,-40,2],[-66,-40,2]],tone:"acc",arrow:1}]:[]),...(n?[{p:[[-194,103,2],[-100,103,2],[-100,50,2],[-66,50,2]],tone:"sun",arrow:1,flow:go2(1.6,"violet",1)}]:[])]}; }}
    ]};
})();

/* ───── 3. 빠른 메모리와 느린 메모리: 손, 책상, 책꽂이, 창고 ───── */
const CACHELINE=(()=>{
  const LV=[["레지스터","손에 든 책",.3,"수백 바이트"],["L1 캐시","책상 위",1,"수십 KB"],["L2 캐시","책상 옆 책꽂이",4,"1MB 안팎"],["L3 캐시","옆방 서재",15,"수십 MB"],["메모리","동네 도서관",100,"16GB"],["SSD","먼 도시의 창고",1e5,"1TB"]];
  const NS=v=>v>=1000?num(v/1000)+"µs":v+"ns", human=v=>v>=3600?Math.round(v/3600)+"시간":v>=60?`${Math.floor(v/60)}분 ${Math.round(v%60)}초`:v+"초";
  // K줄을 담는 캐시. 꽉 차면 가장 오래 안 쓴 줄을 빼요. 놓친 때는 true
  const lru=(tr,K)=>{ const q=[]; return tr.map(l=>{ const i=q.indexOf(l); if(i>=0) q.splice(i,1); q.push(l); if(q.length>K) q.shift(); return i<0; }); };
  const KS=[4,8,16], grid=memo((dir,k)=>{ const tr=[], at=[]; for(let a=0;a<16;a++) for(let b=0;b<16;b++){ tr.push(dir?b:a); at.push(dir?b*16+a:a*16+b); } const m=lru(tr,KS[k]), v=Array(256); m.forEach((x,i)=>v[at[i]]=x?"b":"g"); return {v:v.join(""),miss:m.filter(Boolean).length}; });
  const PT=["차례대로","좋아하는 것만","아무 데나"], walk=memo(k=>{ const r=rng(9), hot=[3,12,25,38,47,60], tr=seq(1000,i=>(k===0?i:k===1?hot[Math.floor(r()*6)]*16+Math.floor(r()*16):Math.floor(r()*1024))>>4), m=lru(tr,8).filter(Boolean).length; return {miss:m,seen:new Set(tr),last:new Set(tr.slice().reverse().filter((x,i,a)=>a.indexOf(x)===i).slice(0,8))}; });
  const ST=[1,7,8], WY=[1,2,8], seat=memo((s,w)=>{ const W=WY[w], q=seq(8/W,()=>[]); let m=0; for(let r=0;r<10;r++) for(let i=0;i<8;i++){ const l=i*ST[s], a=q[l%q.length], j=a.indexOf(l); if(j<0) m++; else a.splice(j,1); a.push(l); if(a.length>W) a.shift(); } return m; });
  const H1=[80,90,95,97,99], amat=S=>1+(100-H1[S.h1])/100*(4+(100-S.h2)/100*100);
  // 두 코어가 번갈아 제 숫자를 고칠 때 줄이 오간 횟수
  const TURN=[10,100,1000], moves=memo((apart,n)=>{ let c=0; const own={}; for(let i=0;i<TURN[n]*2;i++){ const core=i%2, line=apart?core:0; if(own[line]!==core){ own[line]=core; c++; } } return c; }), cost=(a,n)=>TURN[n]*2+moves(a,n)*70;
  const tm=v=>v>=1000?(v/1000).toFixed(1)+"µs":num(v)+"ns";
  return {id:"memspeed",title:"빠른 메모리와 느린 메모리",sub:"CPU가 기다리지 않게, 자주 볼 책을 책상 가까이에 둬요.",legend:EX,key:"캐시 L1 L2 L3 캐시 라인 지역성 거짓 공유 false sharing 평균 접근 시간 메모리 계층",
    init:()=>({step:0,lv:4,ghz:4,i:21,dir:0,ck:1,pt:0,st:2,wy:0,h1:2,h2:80,ap:0,tn:1}), enter:()=>{},
    goals:[["메모리가 층층인 까닭",0],["한 줄씩 가져오기",2],["읽는 방향으로 빨라지기",3],["최근 것과 가까운 것",4],["평균 시간 셈하기",6],["코어끼리 다투는 줄",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["걸리는 시간",NS(LV[S.lv][2]),1],["크기",LV[S.lv][3],0]]; if(s===1) return [["한 박자",(1/S.ghz).toFixed(2)+"ns",0],["빛이 다녀올 거리",(15/S.ghz).toFixed(1)+"cm",1]]; if(s===2) return [["찾는 숫자",S.i+"번",0],["함께 온 숫자","16개",1]];
      if(s===3){ const m=grid(S.dir,S.ck).miss; return [["책상에 없던 횟수",`256번 중 ${m}번`,1],["걸린 시간",tm(256-m+m*100),0]]; } if(s===4){ const m=walk(S.pt).miss; return [["읽은 횟수","1,000번",0],["책상에 있던 비율",((1000-m)/10).toFixed(1)+"%",1]]; }
      if(s===5) return [["읽은 횟수","80번",0],["책상에 없던 횟수",seat(S.st,S.wy)+"번",1]]; if(s===6) return [["평균 시간",amat(S).toFixed(1)+"ns",1]]; return [["줄이 오간 횟수",num(moves(S.ap,S.tn))+"번",1],["걸린 시간",tm(cost(S.ap,S.tn)),0]]; },
    steps:[
      {n:"층층이",k:"직접 해보기",h:"가까울수록 빠르고 작아요",legend:"걸리는 시간과 크기는 자릿수를 느끼기 위한 어림값이에요. 기계마다 달라요.",
       b:`<p>CPU는 아주 빨라서, 메모리에서 값이 올 때까지 멍하니 기다려요. 그래서 자주 쓰는 것을 가까이에 둬요. 이 작은 곳을 <b>캐시</b>라고 해요.</p>`,
       c:S=>{ const [n,p,t]=LV[S.lv]; return ctl(range("얼마나 먼 곳일까요?","lv",S.lv,0,5,1,n,"가까이","멀리"))+`<p>${n}: <b>${NS(t)}</b><br>1나노초를 1초로 늘리면 ${human(t)}${t>=3600?"이에요":"예요"}. ${S.lv?`${p}에서 책을 가져오는 셈이에요.`:"이미 손에 든 책을 보는 셈이에요."}</p>`; },
       r:`캐시는 CPU가 알아서 채우고 비워요. 프로그램은 어디에 있는지 몰라도 되지만, 빠르기는 크게 달라져요.`,
       scene:S=>{ const m=i=>i===S.lv?"sun":"steel", v=[part("chip","l0",-325,0,{w:44,d:44,h:18,icon:"star",m:m(0)}),part("chip","l1",-235,0,{w:60,d:60,h:22,text:"L1",fs:18,m:m(1)}),part("chip","l2",-130,0,{w:80,d:80,h:24,text:"L2",m:m(2)}),part("chip","l3",0,0,{w:104,d:104,h:26,text:"L3",fs:30,m:m(3)}),part("osRam","l4",150,0,{w:130,d:30,h:92,m:S.lv===4?"sun":"green"}),part("drawers","l5",325,0,{w:92,d:100,h:130,r:5,c:3,m:S.lv===5?"sun":"steel"})]; return {B:v,L:v.map((b,i)=>i===S.lv?above(b,NS(LV[i][2]),{tone:"sun"}):i<4?under(b,["손","책상","책꽂이","서재"][i]):under(b,LV[i][0])).concat({...under(v[S.lv],LV[S.lv][0]),id:"nm"}),W:v.slice(1).map((b,i)=>({...link(v[i],b,{gap:3}),flow:i<S.lv?{...go2(.5+Math.log10(LV[S.lv][2]*4+1)*.5,"sun",1),rev:1}:null}))}; }},
      {n:"거리",k:"직접 해보기",h:"빛도 한 박자에 얼마 못 가요",legend:"빛은 1나노초에 30cm를 가요. 칩에서 메모리까지는 10cm로 봤어요. 전기 신호는 빛보다 느려요.",
       b:`<p>4GHz CPU는 1초에 40억 박자를 쳐요. 한 박자가 너무 짧아서, 메모리가 <b>멀리 있는 것만으로도</b> 늦어요.</p>`,
       c:S=>ctl(range("CPU의 빠르기","ghz",S.ghz,1,5,1,S.ghz+"GHz","느리게","빠르게"))+`<p>한 박자 동안 빛이 다녀올 수 있는 곳은 <b>${(15/S.ghz).toFixed(1)}cm</b> 앞이에요. ${15/S.ghz>=10?"10cm 앞 메모리에 빛은 다녀올 수 있어요.":`10cm 앞 메모리까지는 빛도 ${(S.ghz*20/30).toFixed(1)}박자가 걸려요.`}</p>`,
       r:`거리는 일부예요. 넓은 메모리에서 칸을 찾는 데 더 오래 걸려서, 실제로는 수백 박자를 기다려요.`,
       scene:S=>{ const c=part("chip","cpu",-190,0,{w:110,d:110,text:S.ghz+"GHz",fs:20,m:"acc"}), r=part("osRam","ram",190,0,{w:140,d:28,h:84}), len=15/S.ghz*24, x0=-128, ok=x0+len>=x0+240, b=part("bar","ray",x0+len/2,0,{w:len,d:26,h:12,m:ok?"green":"sun"}), f=part("pad","floor",10,0,{w:540,d:170,h:4}); return {B:[f,{...c,z:4},{...r,x:x0+240,z:4},{...b,z:4,...(ok?{w:236,x:x0}:{})}],L:[under({...c,z:4},"CPU"),{id:"ray",x:x0+Math.min(len,236)/2,y:0,z:16,dy:-30,text:(15/S.ghz).toFixed(1)+"cm",tone:"sun"},{id:"ram",x:x0+310,y:0,z:88,dy:-30,text:"메모리 (10cm 앞)",tone:ok?"ok":"mute"}],W:[]}; }},
      {n:"한 줄씩",k:"직접 해보기",h:"하나를 찾아도 이웃까지 와요",legend:"숫자 하나는 4바이트, 한 줄은 64바이트로 그렸어요.",
       b:`<p>메모리는 책을 한 권씩 주지 않아요. 옆에 꽂힌 것까지 <b>64바이트</b>를 한꺼번에 줘요. 이 묶음을 <b>캐시 라인</b>(한 줄)이라고 해요.</p>`,
       c:S=>{ const l=S.i>>4; return ctl(range("찾는 숫자","i",S.i,0,63,1,S.i+"번","0번","63번"))+`<p>${S.i}번 하나를 찾았는데 <b>${l*16}번부터 ${l*16+15}번</b>까지 왔어요. ${S.i%16===15?"다음 번호는 새 줄이라 또 가져와야 해요.":`다음에 ${S.i+1}번을 읽으면 이미 책상 위에 있어요.`}</p>`; },
       r:`인텔, AMD, 많은 ARM 칩이 64바이트를 써요. 애플 M 시리즈처럼 128바이트인 것도 있어요.`,
       scene:S=>{ const l=S.i>>4, m=part("osTray","mem",0,-70,{w:520,d:150,h:26,c:16,r:4,v:seq(64,i=>i===S.i?"s":i>>4===l?"a":"w").join(""),up:S.i}), c=part("osTray","line",0,130,{w:520,d:50,h:26,c:16,m:"sun",v:seq(16,i=>i===S.i%16?"s":"a").join(""),t:seq(16,i=>l*16+i),fs:15}); return {B:[m,c],L:[{id:"lm",x:200,y:-150,z:20,dy:-30,text:"메모리의 숫자 64개",tone:"mute"},{...under(c,"책상(캐시)에 온 한 줄",{tone:"sun"})}],W:[{...link(m,c),tone:"acc",arrow:1,flow:go2(1.2)}]}; }},
      {n:"가로와 세로",k:"직접 해보기",h:"읽는 방향만 바꿔도 빨라져요",legend:"16×16 표를 실제로 읽어 본 계산이에요. 책상에 있으면 1ns, 없으면 100ns로 봤어요.",
       b:`<p>숫자 256개를 더해요. <b>가로 한 줄이 캐시 라인 하나</b>예요. 빨간 칸은 책상에 없어서 메모리까지 다녀온 숫자예요.</p>`,
       c:S=>{ const m=grid(S.dir,S.ck).miss, k=KS[S.ck]; return ctl(picks("읽는 방향","dir",["가로로","세로로"],S.dir)+picks("책상에 놓을 수 있는 줄","ck",KS.map(v=>v+"줄"),S.ck))+`<p>${!S.dir?"줄마다 처음 한 번만 다녀오고, 나머지 15개는 공짜예요.":k<16?`한 줄을 가져와 하나만 읽고 지나가요. 돌아왔을 땐 이미 치워졌어요. <b>${Math.round((256-m+m*100)/(240+1600))}배 느려요.</b>`:"16줄이 책상에 다 올라가서 이번에는 세로도 괜찮아요."}</p>`; },
       r:`답은 같고 두 줄의 순서만 바꾼 코드인데 빠르기가 달라요. C와 파이썬 넘파이의 기본 배열은 가로가 이어져 있어요.`,
       scene:S=>{ const g=grid(S.dir,S.ck), t=part("osTray","grid",-20,0,{w:330,d:330,h:22,c:16,v:g.v}); return {B:[t],L:[{id:"m",x:-20,y:0,z:30,dy:-150,text:`메모리에 ${g.miss}번 다녀왔어요`,tone:g.miss>16?"bad":"ok"},{id:"a",x:S.dir?-215:0,y:S.dir?0:-215,z:0,dy:0,text:S.dir?"세로로 읽어요":"가로로 읽어요",tone:"mute"}],W:[{p:S.dir?[[-207,-150,2],[-207,150,2]]:[[-150,-185,2],[150,-185,2]],tone:"acc",arrow:1}],V:[[-215,-215,0]]}; }},
      {n:"읽는 버릇",k:"직접 해보기",h:"왜 이 작은 책상으로 충분할까요?",legend:"메모리 64줄, 책상 8줄로 1,000번 읽어 본 계산이에요. 초록은 지금 책상에 있는 줄이에요.",
       b:`<p>책상은 메모리의 <b>8분의 1</b>뿐이에요. 그래도 프로그램은 보던 것을 또 보거나 바로 옆을 봐서 잘 맞아요.</p>`,
       c:S=>{ const w=walk(S.pt); return ctl(picks("어떻게 읽나요?","pt",PT,S.pt))+`<p>${[`바로 옆을 보는 버릇(<b>공간 지역성</b>)이에요. 한 줄에 16개씩 와서 ${w.miss}번만 다녀왔어요.`,`보던 것을 또 보는 버릇(<b>시간 지역성</b>)이에요. 처음 ${w.miss}번만 다녀왔어요.`,`버릇이 없으면 책상이 소용없어요. 1,000번 중 <b>${w.miss}번</b>이나 다녀왔어요.`][S.pt]}</p>`; },
       r:`그래서 다음 칸 번호를 따라 여기저기 뛰는 연결 리스트보다, 나란히 놓인 배열이 훨씬 빠를 때가 많아요.`,
       scene:S=>{ const w=walk(S.pt), t=part("osTray","mem",30,0,{w:340,d:230,h:26,c:8,r:8,v:seq(64,i=>w.last.has(i)?"g":w.seen.has(i)?"s":"w").join("")}), p=part("person","me",-260,0,{w:52,d:52,h:88,m:"acc"}), hit=(1000-w.miss)/1000, b=part("bar","hit",290,-60,{w:60,d:54,h:8+hit*150,m:hit>.5?"green":"bad",grow:1}); return {B:[p,t,b],L:[above(p,PT[S.pt],{tone:"sun"}),under(t,"메모리 64줄 (노랑: 읽어 본 줄)"),above(b,`적중 ${(hit*100).toFixed(0)}%`,{tone:hit>.5?"ok":"bad"})],W:[{...link(p,t),flow:go2(hit>.5?1:3,hit>.5?"sun":"bad")}],V:[[290,-60,165]]}; }},
      {n:"정해진 자리",k:"직접 해보기",h:"책상이 비었는데도 밀려나요",legend:"책상 8줄. 줄 여덟 개를 열 바퀴 읽은 계산이에요. 자리는 줄 번호를 나눈 나머지로 정해요.",
       b:`<p>빨리 찾으려고 줄마다 <b>놓을 자리를 정해 둬요.</b> 그런데 여러 줄이 같은 자리에 몰리면, 옆이 비어도 서로 밀어내요.</p>`,
       c:S=>{ const m=seat(S.st,S.wy); return ctl(picks("읽는 줄의 간격","st",ST.map(v=>v+"줄마다"),S.st)+picks("한 줄이 갈 수 있는 자리","wy",["1곳","2곳","아무 데나"],S.wy))+`<p>${m>8?"8줄마다 읽으면 모두 <b>같은 자리</b>로 몰려요. 80번 다 메모리에 다녀왔어요.":S.st===2?"어디든 놓을 수 있으니 여덟 줄이 다 들어가요. 대신 찾을 때 여덟 곳을 다 봐야 해요.":"자리가 골고루 흩어졌어요. 처음 8번만 다녀왔어요."}</p>`; },
       r:`실제 캐시는 한 줄이 갈 곳을 8~16곳쯤 둬요. 표의 너비를 1,024처럼 딱 떨어지게 잡으면 가끔 이 일이 생겨요.`,
       scene:S=>{ const s=ST[S.st], w=WY[S.wy], sets=8/w, rows=seq(8,i=>i*s), bad=seat(S.st,S.wy)>8, m=part("osTray","mem",0,-90,{w:480,d:130,h:24,c:16,r:4,v:seq(64,i=>rows.includes(i)?"s":"w").join("")}), cnt=seq(sets,k=>rows.filter(l=>l%sets===k).length), v=seq(sets,k=>part("osTray","set"+k,(k-(sets-1)/2)*(w===8?0:w===2?124:62),110,{w:w===8?430:w===2?112:54,d:60,h:28,c:w,v:seq(w,j=>j<cnt[k]?(cnt[k]>w?"b":"a"):".").join("")})), over=cnt.findIndex(c=>c>w), q=v[Math.max(0,over)], cx=q.x+q.w/2; return {B:[m,...v],L:[{id:"lm",x:170,y:-160,z:20,dy:-32,text:"노랑: 읽을 줄 여덟 개",tone:"sun"},bad?under(q,`여기에 ${cnt[over]}줄이 몰려요`,{tone:"bad",id:"q"}):{id:"q",x:0,y:110,z:0,dy:70,text:"책상 여덟 줄이 다 찼어요",tone:"ok"}],W:[{p:[[0,-20,2],[0,40,2],[cx,40,2],[cx,74,2]].filter((p,i,a)=>!i||p.join()!==a[i-1].join()),tone:bad?"bad":"acc",arrow:1,flow:go2(1.4,bad?"bad":"sun")}],V:[[-250,140,0],[250,140,0]]}; }},
      {n:"평균 시간",k:"직접 해보기",h:"조금만 더 맞혀도 확 빨라져요",legend:"L1 1ns, L2 4ns, 메모리 100ns로 계산했어요.",
       b:`<p>요청 1,000개가 와요. 책상(L1)에 없는 것만 책꽂이(L2)로, 거기도 없으면 도서관(메모리)까지 가요.</p>`,
       c:S=>{ const m1=(100-H1[S.h1])*10, m2=m1*(100-S.h2)/100; return ctl(range("책상에서 찾는 비율","h1",S.h1,0,4,1,H1[S.h1]+"%","80%","99%")+range("책꽂이에서 찾는 비율","h2",S.h2,50,95,5,S.h2+"%","50%","95%"))+`<p>1 + ${H1[S.h1]===99?"0.01":((100-H1[S.h1])/100).toFixed(2)} × (4 + ${((100-S.h2)/100).toFixed(2)} × 100) = <b>${amat(S).toFixed(1)}ns</b><br>${amat(S)>5?"메모리까지 가는 몇 개가 평균을 끌어올려요.":amat(S)>2?"도서관에 가는 수를 줄일수록 빨라져요.":"거의 책상만큼 빨라요."}</p>`; },
       r:`책상을 키우면 더 많이 맞히지만 찾는 데 오래 걸려요. 그래서 작고 빠른 것과 크고 느린 것을 겹쳐 둬요.`,
       scene:S=>{ const m1=(100-H1[S.h1])*10, m2=m1*(100-S.h2)/100, a=part("chip","l1",-250,0,{w:90,d:90,text:"L1",m:"sun"}), b=part("chip","l2",-50,0,{w:110,d:110,h:34,text:"L2",fs:30,m:"teal"}), r=part("osRam","ram",190,0,{w:170,d:28,h:92}), t=part("bar","avg",-50,-190,{w:60,d:50,h:4+amat(S)*8,m:amat(S)>5?"bad":"green",grow:1}); return {B:[t,a,b,r],L:[above(a,"요청 1,000개",{tone:"sun",dy:-44}),above(b,num(m1)+"개",{tone:"ok",dy:-46}),above(r,num1(m2)+"개",{tone:m2>20?"bad":"ok"}),under(a,"책상"),under(b,"책꽂이"),under(r,"메모리"),above(t,`평균 ${amat(S).toFixed(1)}ns`,{tone:amat(S)>5?"bad":"ok"})],W:[{...link(a,b),flow:go2(1.6,"sun",Math.max(1,Math.round(m1/50)))},{...link(b,r),flow:m2>=1?go2(2.6,"bad",Math.max(1,Math.round(m2/25))):null}],V:[[-50,-190,130]]}; }},
      {n:"줄 다툼",k:"직접 해보기",h:"따로 쓰는데도 서로 방해해요",legend:"한 번 고치는 데 1ns, 줄이 다른 코어로 건너가는 데 70ns로 본 계산이에요.",
       b:`<p>코어 둘이 <b>서로 다른</b> 숫자를 고쳐요. 그런데 두 숫자가 같은 줄에 있으면, 고칠 때마다 줄을 통째로 빼앗아 와야 해요.</p>`,
       c:S=>ctl(picks("두 숫자의 자리","ap",["나란히","다른 줄에"],S.ap)+picks("각자 고치는 횟수","tn",TURN.map(v=>num(v)+"번"),S.tn))+`<p>${S.ap?"처음에 제 줄을 한 번 가져온 뒤로는 서로 만날 일이 없어요.":`줄이 <b>${num(moves(0,S.tn))}번</b> 오갔어요. 떼어 놓았을 때보다 ${Math.round(cost(0,S.tn)/cost(1,S.tn))}배 느려요.`}</p>`,
       r:`함께 쓰는 값이 없는데도 함께 쓰는 것처럼 느려서 ‘거짓 공유’라고 해요. 사이에 빈칸을 넣어 줄을 나눠요.`,
       scene:S=>{ const a=part("chip","ca",-150,-120,{w:100,d:100,text:"코어 1",fs:20,m:"acc"}), b=part("chip","cb",150,-120,{w:100,d:100,text:"코어 2",fs:20,m:"violet"}), line=(id,x,v)=>part("osTray",id,x,70,{w:S.ap?230:330,d:60,h:28,c:8,m:S.ap?"steel":"sun",v,t:[...v].map(c=>c==="a"?"1":c==="v"?"2":""),fs:20}), v=S.ap?[line("l0",-150,"a......."),line("l1",150,"v.......")]:[line("l0",0,"av......")], q=n=>[a,b][n]; return {B:[a,b,...v],L:[S.ap?under(v[0],"코어 1의 줄",{tone:"ok"}):under(v[0],"한 줄을 두고 다퉈요",{tone:"bad"}),...(S.ap?[under(v[1],"코어 2의 줄",{tone:"ok"})]:[])],W:S.ap?v.map((l,i)=>({...link(q(i),l),flow:go2(2,"sun",1)})):[{p:[[-150,-62,2],[-150,-10,2],[-60,-10,2],[-60,32,2]],tone:"bad",flow:go2(.9,"bad")},{p:[[60,32,2],[60,-10,2],[150,-10,2],[150,-62,2]],tone:"bad",flow:go2(.9,"bad")}]}; }}
    ]};
})();

/* ───── 4. 메모리가 모자라면: 옷장과 창고 ───── */
const SWAP=(()=>{
  const AP=["달력","날씨","메모","음악","지도","사진","게임","채팅"], AC=["violet","teal","card","green","acc","sun","bad","violet"];
  const REQ=[1,2,3,2,4,2,3,5,1,3,4,1,2,1,4,1], KIND=["FIFO","LRU","시계","미래를 알면"], BEL=[1,2,3,4,1,2,5,1,2,3,4,5];
  // 교체 방식마다 한 번 읽을 때의 상자 상태. kind 0 먼저 온 것, 1 오래 안 쓴 것, 2 시계, 3 가장 나중에 쓸 것
  const run=(tr,m,kind)=>{ const f=[], load=[], use=[], bit=[]; let hand=0, miss=0; return tr.map((p,t)=>{ let i=f.indexOf(p), out=null; const bad=i<0; if(bad){ miss++; if(f.length<m) i=f.length; else { if(kind===3){ let far=-1; f.forEach((q,j)=>{ const n=tr.indexOf(q,t+1), d=n<0?999:n; if(d>far){ far=d; i=j; } }); } else if(kind===2){ while(bit[hand]){ bit[hand]=0; hand=(hand+1)%m; } i=hand; hand=(hand+1)%m; } else { const a=kind?use:load; i=a.indexOf(Math.min(...a)); } out=f[i]; } f[i]=p; load[i]=t; } use[i]=t; bit[i]=1; return {f:[...f],i,bad,out,miss}; }); };
  const race=memo(k=>run(REQ,3,k)), belady=memo((k,m)=>run(BEL,m,k).at(-1).miss);
  const start=()=>({p:0,id:[1,2,3,4,5,6],on:[1,0,1,1,0,1],nx:7,say:"바늘이 1번을 가리켜요."});
  // 앱 n개가 쪽 20개씩 써요. 메모리는 100칸, 가장 오래 안 쓴 쪽을 빼요. 없으면 1,000배 오래 걸려요
  const thrash=memo(n=>{ const r=rng(4), q=new Map(); let miss=0, all=0; for(let k=0;k<300;k++){ const p=Math.floor(r()*n); for(let i=0;i<500;i++){ const g=p*100+Math.floor(r()*20), h=q.delete(g); q.set(g,1); if(!h&&q.size>100) q.delete(q.keys().next().value); if(k>=60){ all++; if(!h) miss++; } } } return 1/(1+miss/all*1000); });
  const TR=(()=>{ const r=rng(6), g=[[0,1,2,3,4],[9,10,11,12,13,14,15],[3,18,19,20]], n=["사진 고르기","사진 고치기","친구에게 보내기"]; return {v:seq(210,i=>{ const a=g[Math.floor(i/70)]; return a[Math.floor(r()*a.length)]; }),n}; })(), WD=[5,20,60], ws=(t,w)=>[...new Set(TR.v.slice(Math.max(0,t-WD[w]),t))], wsLine=memo(w=>seq(43,i=>ws(Math.max(1,i*5),w).length/16));
  const TX=(()=>{ const r=rng(2), a=["열기","저장","오류","기다림"], b=["사진","편지","음악","지도"]; let s=""; while(s.length<4096) s+=`2026-05-${10+Math.floor(r()*18)} ${b[Math.floor(r()*4)]} ${a[Math.floor(r()*4)]} 번호 ${Math.floor(r()*900)}\n`; return s.slice(0,4096); })();
  // 앞에 나온 것과 같은 토막은 “어디부터 몇 글자” 3바이트로 바꿔 적는 작은 압축기
  const squeeze=memo(k=>{ const r=rng(8), s=k===0?"0".repeat(4096):k===1?TX:seq(4096,()=>String.fromCharCode(Math.floor(r()*256))).join(""), last=new Map(); let i=0, out=0; while(i<4096){ const key=s.slice(i,i+4), j=last.get(key); let L=0; if(key.length===4&&j!==undefined) while(L<255&&i+L<4096&&s[j+L]===s[i+L]) L++; const step=L>=4?L:1; for(let k=0;k<step;k++) last.set(s.slice(i+k,i+k+4),i+k); out+=L>=4?3:1; i+=step; } return Math.min(4096,out); });
  const CT=["빈 쪽","기록 글","사진"], fits=k=>Math.floor(4096/squeeze(k));
  const MEM=[["브라우저",5.2,"acc"],["게임",3.1,"violet"],["메신저",.8,"sun"],["음악",.4,"green"]], left=k=>MEM.reduce((a,m,i)=>a+(i===k-1?0:m[1]),0);
  return {id:"swap",title:"메모리가 모자라면",sub:"좁은 옷장에 무엇을 남기고 무엇을 창고로 보낼까요?",legend:EX,key:"스왑 페이지 교체 FIFO LRU 시계 알고리즘 벨라디 스래싱 작업 집합 OOM 메모리 압축",
    init:()=>({step:0,need:6,n:8,ck:start(),tap:-1,m:4,bk:0,ap:6,t:80,w:1,ct:1,kill:0}), enter:S=>{ S.ck=start(); }, changed:(S,k)=>{ if(k==="tap"&&S.step===2){ S.ck.on[S.tap]=1; S.ck.say=`${S.ck.id[S.tap]}번을 또 입었어요. 표시가 생겼어요.`; } },
    acts:{look:S=>{ const c=S.ck, i=c.p; if(c.on[i]){ c.on[i]=0; c.say=`${c.id[i]}번은 최근에 입었어요. 표시만 지우고 지나가요.`; } else { c.say=`${c.id[i]}번은 한 바퀴 도는 동안 안 입었어요. <b>창고로 보내고 ${c.nx}번을 걸어요.</b>`; c.id[i]=c.nx++; c.on[i]=1; } c.p=(i+1)%6; }},
    goals:[["안 쓰는 쪽 내보내기",0],["무엇을 뺄지 고르는 방법",1],["늘렸는데 느려지는 경우",3],["헛바퀴와 작업 집합",4],["눌러서 더 담기",6],["정말 없을 때 하는 일",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["옷장(메모리)",Math.min(4,S.need)+" / 4칸",0],["창고(스왑)",Math.max(0,S.need-4)+"개",1]]; if(s===1) return KIND.map((k,i)=>[k,race(i)[S.n-1].miss+"번",i===1?1:0]); if(s===2) return [["바늘이 볼 옷",S.ck.id[S.ck.p]+"번",0],["표시",S.ck.on[S.ck.p]?"있어요":"없어요",1]];
      if(s===3) return [["옷장",S.m+"칸",0],["창고에 간 횟수",belady(S.bk,S.m)+"번",1]]; if(s===4) return [["켠 앱",S.ap+"개",0],["진짜 일한 시간",pct(thrash(S.ap)),1]]; if(s===5) return [["지금 하는 일",TR.n[Math.floor((S.t-1)/70)],0],["작업 집합",ws(S.t,S.w).length+"쪽",1]];
      if(s===6) return [["누르기 전","4,096B",0],["누른 뒤",num(squeeze(S.ct))+"B",1]]; return [["필요한 메모리",left(S.kill).toFixed(1)+"GB",1],["있는 메모리","9GB",0]]; },
    steps:[
      {n:"내보내기",k:"직접 해보기",h:"안 입는 옷은 창고로 보내요",
       b:`<p>메모리는 옷장, 저장 장치는 창고예요. 옷장이 꽉 차면 <b>오래 안 쓴 쪽</b>을 창고로 옮겨 자리를 만들어요. 이걸 <b>스왑</b>이라고 해요.</p>`,
       c:S=>ctl(range("켠 앱","need",S.need,1,8,1,S.need+"개","1개","8개"))+`<p>${S.need<=4?"아직 옷장에 다 들어가요. 모두 바로 꺼낼 수 있어요.":`먼저 켜고 안 쓴 ${AP.slice(0,S.need-4).join(", ")} 앱을 보냈어요. 다시 쓰면 창고에서 가져오느라 <b>멈칫해요.</b>`}</p>`,
       r:`프로그램 코드처럼 파일에 원본이 있고 고치지 않은 쪽은, 옮길 것도 없이 그냥 비워요.`,
       scene:S=>{ const a=part("pad","mem",-140,0,{w:210,d:210,h:14}), b=part("pad","disk",150,0,{w:210,d:210,h:14,m:"steel"}), v=seq(S.need,i=>{ const inn=i>=S.need-4, k=i%4, cx=inn?-140:150; return part("pack","p"+i,cx+(k%2?48:-48),k>1?48:-48,{z:14,w:74,d:60,h:50,m:AC[i],text:AP[i],fs:17}); }); return {B:[a,b,...v],L:[under(a,"옷장 = 메모리"),under(b,"창고 = 저장 장치")],W:[{...link(a,b),tone:S.need>4?"acc":"mute",arrow:S.need>4?1:0,flow:S.need>4?go2(1.6):null}]}; }},
      {n:"무엇을 뺄까",k:"직접 해보기",h:"네 가지 방식을 겨뤄 봐요",legend:"옷장 3칸으로 같은 기록 16개를 실제로 돌려 봤어요. 막대는 창고에 간 횟수예요.",
       b:`<p><b>FIFO</b>는 먼저 넣은 것, <b>LRU</b>는 가장 오래 안 쓴 것을 빼요. <b>시계</b>는 LRU를 흉내 낸 쉬운 방식이에요.</p>`,
       c:S=>ctl(range("지금까지 찾은 옷","n",S.n,1,16,1,S.n+"개","1개","16개"))+`<p>${REQ[S.n-1]}번 옷을 찾아요. ${(()=>{ const m=KIND.slice(0,3).filter((_,i)=>race(i)[S.n-1].bad); return !m.length?"세 방식 모두 옷장에 있어요.":m.length===3?"셋 다 창고에 다녀와요.":`${m.join(", ")}만 창고에 다녀와요.`; })()}${S.n===16?" 이 기록에서는 <b>LRU</b>가 셋 중 가장 나아요.":""}</p>`,
       r:`앞날을 알고 고르는 것이 가장 좋지만 진짜로는 알 수 없어요. 다른 방식이 얼마나 좋은지 재는 자로 써요.`,
       scene:S=>{ const q=part("osTray","req",20,-165,{w:540,d:44,h:24,c:16,v:seq(16,i=>i===S.n-1?"s":i<S.n?"a":"w").join(""),t:REQ,fs:18}), B=[q], L=[{id:"lq",x:-255,y:-165,z:24,dy:-28,text:"찾는 차례",tone:"mute"}]; KIND.forEach((k,i)=>{ const a=race(i)[S.n-1], y=-75+i*78, t=part("osTray","row"+i,-30,y,{w:190,d:58,h:26,c:3,v:seq(3,j=>j===a.i?(a.bad?"b":"g"):a.f[j]?"w":".").join(""),t:seq(3,j=>a.f[j]??""),fs:24}), b=part("bar","ms"+i,150,y,{w:44,d:44,h:4+a.miss*9,m:i===3?"steel":i===1?"green":"acc",grow:1}); B.push(t,b); L.push({id:"k"+i,x:-190,y,z:12,dy:0,text:k,tone:i===1?"ok":"mute"},{id:"c"+i,x:225,y,z:10,dy:0,text:a.miss+"번",tone:i===1?"ok":"mute"}); }); return {B,L,V:[[150,-75,95]]}; }},
      {n:"시계 바늘",k:"직접 해보기",h:"바늘이 돌며 표시를 확인해요",
       b:`<p>옷을 입으면 <b>표시</b>를 켜요. 자리가 필요하면 바늘이 돌면서 봐요. 표시가 있으면 지우고 지나가고, <b>없으면 그 옷을 빼요.</b></p>`,
       c:S=>ctl(act("look","바늘이 한 벌 보기"))+`<p>${S.ck.say}</p>`,
       r:`언제 썼는지 하나하나 적는 LRU는 너무 비싸요. 이 방식은 쪽마다 표시 하나면 돼서 많은 운영체제가 비슷하게 써요. 그림의 옷을 누르면 표시가 켜져요.`,
       scene:S=>{ const c=S.ck, at=i=>{ const a=(i+.5)/6*2*Math.PI, sx=235*Math.sin(a), sy=-150*Math.cos(a); return [sy+sx/(2*C),sy-sx/(2*C)]; }, v=c.id.map((n,i)=>part("pack","w"+i,...at(i),{w:66,d:52,h:50,m:c.on[i]?"sun":"white",text:n+"번",fs:19,hit:["tap",i]})), k=part("clock","hand",0,0,{t:(c.p+.5)/6,w:110,d:110,h:140}); return {B:[k,...v],L:v.map((b,i)=>i===c.p?above(b,c.on[i]?"표시 있음":"표시 없음",{tone:c.on[i]?"sun":"bad"}):above(b,c.on[i]?"입었음":"안 입음",{tone:"mute"}))}; }},
      {n:"이상한 경우",k:"직접 해보기",h:"옷장을 늘렸는데 더 자주 가요",legend:"1 2 3 4 1 2 5 1 2 3 4 5 차례로 찾은 실제 계산이에요.",
       b:`<p>칸을 늘리면 창고에 덜 가야 맞아요. 그런데 <b>FIFO</b>는 거꾸로 될 때가 있어요. 3칸과 4칸을 견줘 봐요.</p>`,
       c:S=>{ const k=S.bk, a=belady(k,S.m), p=S.m>1?belady(k,S.m-1):null; return ctl(range("옷장 칸","m",S.m,1,6,1,S.m+"칸","1칸","6칸")+picks("방식","bk",["FIFO","LRU"],k))+`<p>${p===null?`한 칸이면 ${a}번 모두 창고에 가요.`:a>p?`${S.m-1}칸일 때 ${p}번, ${S.m}칸일 때 <b>${a}번</b>. 늘렸는데 더 나빠졌어요!`:a===p?`한 칸을 더해도 ${a}번으로 똑같아요.`:`한 칸 늘려서 ${p}번이 ${a}번으로 줄었어요.`}</p>`; },
       r:`찾아낸 사람의 이름을 따서 벨라디의 모순이라고 해요. LRU에서는 이런 일이 생기지 않아요.`,
       scene:S=>{ const v=seq(6,i=>belady(S.bk,i+1)), B=chart(v,{sp:86,w:58,d:62,unit:13,id:"b",tone:i=>i&&v[i]>v[i-1]?"bad":i===S.m-1?"sun":"acc"}); return {B,L:B.map((b,i)=>under(b,i+1+"칸",{tone:i===S.m-1?"sun":"mute"})).concat([above(B[S.m-1],v[S.m-1]+"번",{tone:S.m>1&&v[S.m-1]>v[S.m-2]?"bad":"sun"})]),V:[[-215,0,185]]}; }},
      {n:"헛바퀴",k:"직접 해보기",h:"하나 더 켰을 뿐인데 멈춰요",legend:"메모리 100칸, 앱마다 20쪽씩 번갈아 쓰게 한 모의실험이에요. 창고는 1,000배 느리다고 봤어요.",
       b:`<p>앱마다 <b>꼭 필요한 20쪽</b>이 있어요. 모두 합쳐 100칸을 넘으면, 가져오자마자 또 내보내느라 일을 못 해요. <b>스래싱</b>이라고 해요.</p>`,
       c:S=>{ const u=thrash(S.ap); return ctl(range("켠 앱","ap",S.ap,1,10,1,S.ap+"개","1개","10개"))+`<p>${S.ap} × 20 = ${S.ap*20}칸. ${S.ap<5?"메모리에 다 들어가서 거의 내내 일해요.":S.ap===5?"딱 100칸이에요. 아직은 멀쩡해요.":`일한 시간이 <b>${pct(u)}</b>로 뚝 떨어졌어요. 나머지는 창고를 오가는 시간이에요.`}</p>`; },
       r:`CPU가 한가해 보인다고 앱을 더 켜면 더 나빠져요. 몇 개를 끄거나 메모리를 늘려야 풀려요.`,
       scene:S=>{ const bad=S.ap>5, m=part("osRam","ram",-130,-120,{w:180,h:86,load:Math.min(1,S.ap/5),st:bad?"bad":S.ap===5?"busy":"ok"}), d=part("drawers","disk",170,-120,{w:120,d:70,h:110,m:bad?"card":"steel"}), v=seq(10,i=>thrash(i+1)), B=chart(v,{y:110,sp:56,w:40,d:54,unit:110,id:"u",tone:i=>i===S.ap-1?"sun":v[i]<.5?"bad":"green"}); return {B:[m,d,...B],L:[above(m,`필요한 칸 ${S.ap*20} / 100`,{tone:bad?"bad":"ok"}),above(d,"창고",{tone:"mute"}),above(B[S.ap-1],`${S.ap}개 · 일한 시간 ${pct(v[S.ap-1])}`,{tone:"sun"})],W:[{...link(m,d,{off:-9}),tone:bad?"bad":"mute",flow:bad?go2(.8,"bad"):null},{...link(d,m,{off:9}),tone:bad?"bad":"mute",flow:bad?go2(.8,"bad"):null}]}; }},
      {n:"작업 집합",k:"직접 해보기",h:"요즘 입는 옷만 세어 봐요",legend:"쪽 24개를 쓰는 앱의 기록 210번을 돌려 봤어요. 노랑은 방금 쓴 쪽이에요.",
       b:`<p>앱이 가진 쪽은 24개지만, 한동안 쓰는 것은 몇 개뿐이에요. 최근에 쓴 쪽의 모임을 <b>작업 집합</b>이라고 해요. 이만큼만 옷장에 두면 돼요.</p>`,
       c:S=>{ const n=ws(S.t,S.w).length; return ctl(range("시각","t",S.t,10,210,10,S.t+"번째","처음","끝")+picks("얼마나 돌아볼까요?","w",WD.map(v=>`최근 ${v}번`),S.w))+`<p>작업 집합은 <b>${n}쪽</b>이에요. ${S.w===0?"너무 짧게 봐서 곧 쓸 것을 빠뜨려요.":S.w===2&&S.t%70&&S.t>70&&S.t%70<60?"이미 끝난 일의 쪽까지 섞여 있어요.":S.t>70&&S.t%70&&S.t%70<20?"하는 일이 막 바뀌어서 잠깐 섞였어요.":"지금 하는 일에 필요한 만큼이에요."}</p>`; },
       r:`모든 앱의 작업 집합을 더해 메모리보다 크면 헛바퀴가 시작돼요. 그 전에 하나를 재우는 게 나아요.`,
       scene:S=>{ const a=ws(S.t,S.w), now=TR.v[S.t-1], t=part("osTray","pages",-90,30,{w:330,d:150,h:26,c:8,r:3,v:seq(24,i=>i===now?"s":a.includes(i)?"a":"w").join(""),up:now,t:seq(24,i=>i),fs:16}), m=part("monitor","mon",190,-30,{w:190,d:70,h:150,data:wsLine(S.w).slice(0,Math.max(2,Math.ceil(S.t/5)+1)).concat(Array(0))}); return {B:[t,m],L:[under(t,`최근 ${WD[S.w]}번에 쓴 쪽 ${a.length}개`,{tone:"ok"}),above(m,"작업 집합의 크기",{tone:"mute"})]}; }},
      {n:"눌러 담기",k:"직접 해보기",h:"창고 대신 꾹 눌러 담아요",legend:"되풀이되는 토막을 짧게 바꿔 적는 작은 압축기를 만들어 실제로 돌린 값이에요.",
       b:`<p>창고는 멀어요. 그래서 안 입는 옷을 <b>압축 봉투</b>에 눌러 옷장 한쪽에 둬요. 펴는 데 시간이 들어도 창고보다 빨라요.</p>`,
       c:S=>{ const z=squeeze(S.ct); return ctl(picks("쪽에 담긴 것","ct",CT,S.ct))+`<p>4,096B → <b>${num(z)}B</b>. ${S.ct===0?`같은 값만 있어서 한 칸에 ${fits(0)}장도 들어가요.`:S.ct===1?`비슷한 줄이 많아서 한 칸에 ${fits(1)}장이 들어가요.`:"이미 뒤섞인 값이라 줄지 않아요. 이런 쪽은 창고로 보내요."}</p>`; },
       r:`윈도우, 맥, 리눅스(zram)와 휴대폰에서 두루 써요. 저장 장치에 덜 쓰니 수명에도 좋아요.`,
       scene:S=>{ const z=squeeze(S.ct)/4096, k=Math.max(.22,Math.cbrt(z)), a=part("pack","big",-220,0,{w:120,d:110,h:100,m:["white","card","violet"][S.ct],text:CT[S.ct],fs:24}), h=part("hub","press",0,0,{w:120,d:110,h:44,icon:"save",m:"acc",st:S.ct===2?"bad":"ok"}), b=part("pack","small",220,0,{w:120*k,d:110*k,h:100*k,m:S.ct===2?"bad":"sun"}); return {B:[a,h,b],L:[under(a,"4,096B"),under(h,"압축기"),above(b,num(squeeze(S.ct))+"B",{tone:S.ct===2?"bad":"ok"}),{id:"why",x:220,y:0,z:0,dy:(120*k+110*k)/4+20,text:S.ct===2?"그대로예요":`${Math.round((1-z)*100)}% 줄었어요`,tone:"mute"}],W:[{...link(a,h),flow:go2(1.4)},{...link(h,b),flow:go2(1.4)}],V:[[280,60,0],[220,0,100]]}; }},
      {n:"하나 끄기",k:"직접 해보기",h:"정말 없으면 하나를 꺼요",
       b:`<p>메모리 8GB와 창고 1GB가 다 찼는데 더 달라고 해요. 이제 누군가 꺼야 해요. 리눅스에서는 이 일을 <b>OOM 킬러</b>가 맡아요.</p>`,
       c:S=>ctl(picks("무엇을 끌까요?","kill",["그대로",...MEM.map(m=>m[0])],S.kill))+`<p>${["9.5GB가 필요한데 9GB뿐이에요. 이대로면 모두 멈춰요.","가장 큰 하나를 껐어요. 한 번에 <b>4.7GB</b>가 비었어요. 대신 열어 둔 창을 잃어요.","자리가 넉넉해졌어요. 저장 안 한 게임은 사라졌어요.","겨우 들어갔어요. 0.3GB밖에 안 남아서 곧 또 모자라요.","0.4GB로는 모자라요. 하나를 더 꺼야 해요."][S.kill]}</p>`,
       r:`주로 메모리를 많이 쓰는 것을 골라요. 휴대폰은 화면에 안 보이는 앱부터 조용히 꺼요.`,
       scene:S=>{ const u=26, base=part("pad","base",-90,0,{w:190,d:170,h:8}); let z=8; const B=[base], L=[]; MEM.forEach(([n,g,m],i)=>{ if(i===S.kill-1){ const b=part("bar","m"+i,190,70,{w:120,d:110,h:g*u,m:"off"}); B.push(b); L.push(under(b,n+" 꺼짐")); return; } const b=part("bar","m"+i,-90,0,{w:130,d:120,z,h:g*u-1,m}); B.push(b); L.push(i===3?{id:"n3",x:-90,y:0,z:z+g*u,dy:0,text:`${n} ${g}GB`,tone:"mute"}:{id:"n"+i,x:i===2?28:-155,y:i===2?-60:60,z:z+g*u/2,dy:0,text:`${n} ${g}GB`,tone:"mute"}); z+=g*u; }); const lim=8+9*u, o=left(S.kill)>9, k=80; const ram=part("osRam","ram",190,-110,{h:86,w:170,st:o?"bad":"ok",load:Math.min(1,left(S.kill)/9)}); return {B:[...B,ram],L:[...L,under(ram,"메모리 8GB + 창고 1GB"),{id:"lim",x:30,y:-95,z:lim,dy:-22,text:"여기까지 9GB",tone:o?"bad":"ok"}],W:[{p:[[-90-k,k,lim],[-90-k,-k,lim],[-90+k,-k,lim]],tone:o?"bad":"solid"},{p:[[-90-k,k,0],[-90-k,k,lim]],tone:"mute"},{p:[[-90+k,-k,0],[-90+k,-k,lim]],tone:"mute"}],V:[[-90,0,8+9.5*u],[190,70,0],[250,125,0]]}; }}
    ]};
})();

/* ───── 5. 빈자리 나눠 주기: 영화관 한 줄에 일행 앉히기 ───── */
const ALLOC=(()=>{
  const COL={A:"a",B:"v",C:"s",D:"t",E:"g",F:"c",G:"n"}, MATS={a:"acc",v:"violet",s:"sun",t:"teal",g:"green",c:"card",n:"navy"};
  // 빈자리 목록. b=[[시작, 길이, 이름]] (앞에서부터)
  const holes=(b,N)=>{ const o=[]; let at=0; for(const x of b){ if(x[0]>at) o.push([at,x[0]-at]); at=x[0]+x[1]; } if(at<N) o.push([at,N-at]); return o; };
  const put=(b,x)=>{ let j=b.findIndex(y=>y[0]>x[0]); if(j<0) j=b.length; b.splice(j,0,x); }, pickHole=(k,h,s)=>{ let c=null, look=0; for(const x of h){ look++; if(x[1]<s) continue; if(k===0){ c=x; break; } if(!c||(k===1?x[1]<c[1]:x[1]>c[1])) c=x; } return [c,look]; };
  const EV=[["A",5],["B",8],["C",4],["D",7],["B",0],["E",3],["D",0],["F",6],["G",4]];
  const seats=memo(n=>{ const b=[]; for(const [k,s] of EV.slice(0,n)){ if(!s) b.splice(b.findIndex(x=>x[2]===k),1); else put(b,[pickHole(0,holes(b,32),s)[0][0],s,k]); } return b; });
  const paint=(b,N)=>{ const v=Array(N).fill("."); b.forEach(([a,s,k])=>{ for(let i=0;i<s;i++) v[a+i]=COL[k]||k; }); return v.join(""); };
  // 세 방식으로 부탁 20,000번. 96칸, 일행 1~12명, 4분의 3쯤 채워 둬요
  const POL=["첫 자리","딱 맞는 자리","가장 넓은 자리"], trial=memo(k=>{ const r=rng(5), N=96, b=[], ab="avstgc"; let fail=0, look=0, used=0; const drop=()=>{ const j=Math.floor(r()*b.length); used-=b[j][1]; b.splice(j,1); }; for(let i=0;i<20000;i++){ if(b.length&&used>N*.75) drop(); const s=1+Math.floor(r()*12), [c,l]=pickHole(k,holes(b,N),s); look+=l; if(!c){ fail++; drop(); } else { put(b,[c[0],s,ab[i%6]]); used+=s; } } return {fail:fail/20000,look:look/20000,b,h:holes(b,N)}; });
  const GAPS=[[0,5,"a"],[9,6,"v"],[18,4,"s"],[25,5,"t"]], packed=[[0,5,"a"],[5,6,"v"],[11,4,"s"],[15,5,"t"]];
  const UN=["8칸씩","16칸씩","두 배씩"], give=(n,u)=>u===0?Math.ceil(n/8)*8:u===1?Math.ceil(n/16)*16:Math.max(8,2**Math.ceil(Math.log2(n))), waste=memo(u=>{ const v=seq(64,i=>i+1); return v.reduce((a,n)=>a+give(n,u)-n,0)/v.reduce((a,n)=>a+give(n,u),0); });
  // 버디: 32칸을 반씩 쪼개고, 돌아오면 짝끼리 합쳐요
  const BE=[["A",3],["B",7],["C",2],["D",5],["A",0],["C",0],["D",0],["B",0]], LEV=[32,16,8,4,2];
  const buddy=memo(n=>{ let free=[[0,32]], use=[], cut=0, join=0, big=32; for(const [k,s] of BE.slice(0,n)){ cut=join=0; if(s){ const need=Math.max(2,2**Math.ceil(Math.log2(s))); const f=free.filter(x=>x[1]>=need).sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0]; free=free.filter(x=>x!==f); let z=f[1]; while(z>need){ z/=2; cut++; free.push([f[0]+z,z]); } use.push([f[0],need,k,s]); big=need; } else { let [a,z]=use.find(x=>x[2]===k); use=use.filter(x=>x[2]!==k); for(;;){ const m=free.find(x=>x[1]===z&&x[0]===(a^z)); if(!m) break; free=free.filter(x=>x!==m); a=Math.min(a,m[0]); z*=2; join++; } free.push([a,z]); big=z; } } return {free,use,cut,join,big}; });
  const OB=[32,48,100,200,700], per=i=>Math.floor(4096/OB[i]), two=i=>4096/2**Math.ceil(Math.log2(OB[i]));
  // 512칸을 채워 둔 비율마다, 가장 큰 손님(16칸)이 앉을 수 있었던 비율
  const FL=[50,60,70,75,80,85], fillUp=memo(f=>{ const N=512, r=rng(3), b=[]; let used=0, ok=0, n=0, fr=0; const drop=()=>{ const j=Math.floor(r()*b.length); used-=b[j][1]; b.splice(j,1); }; for(let i=0;i<12000;i++){ while(used>N*FL[f]/100) drop(); const s=1+Math.floor(r()*16), [c]=pickHole(0,holes(b,N),s); if(c){ put(b,[c[0],s,"a"]); used+=s; } else drop(); if(i>2000){ n++; const m=Math.max(0,...holes(b,N).map(x=>x[1])); if(m>=16) ok++; fr+=1-m/(N-used); } } const h=holes(b,N); return {ok:ok/n,fr:fr/n,b,used,big:h.reduce((a,x)=>x[1]>a[1]?x:a,[0,0])}; });
  const line=(id,y,v,o={})=>part("osTray",id,0,y,{w:600,d:64,h:26,c:32,v,...o}), sx=i=>-296+(i+.5)*18.5;
  return {id:"alloc",title:"빈자리 나눠 주기",sub:"크기가 제각각인 일행을 영화관 한 줄에 나란히 앉혀 봐요.",legend:EX,key:"메모리 할당 malloc free 단편화 최초 적합 최적 적합 버디 슬랩 합치기 외부 단편화 내부 단편화",
    init:()=>({step:0,ev:7,pol:0,ask:5,sq:0,by:20,un:2,mg:0,k:0,be:4,ob:2,fl:3}), enter:S=>{ S.k=0; S.sq=0; },
    acts:{squash:S=>{ S.sq=1-S.sq; }, leave:S=>{ S.k=(S.k+1)%4; }},
    goals:[["자리가 조각나는 까닭",0],["빈자리 고르는 법",1],["바깥 조각과 안쪽 조각",2],["옆자리와 합치기",4],["반씩 쪼개기와 크기별 선반",5],["여유 자리 재기",7]],
    hud:S=>{ const s=S.step; if(s===0){ const h=holes(seats(S.ev),32); return [["빈자리",h.reduce((a,x)=>a+x[1],0)+"칸",0],["빈자리 조각",h.length+"개",1]]; } if(s===1){ const a=trial(S.pol); return [["못 앉힌 부탁",(a.fail*100).toFixed(1)+"%",1],["한 번에 살핀 자리",a.look.toFixed(1)+"곳",0]]; }
      if(s===2) return [["빈자리 모두","12칸",0],["가장 긴 빈자리",(S.sq?12:Math.max(...holes(GAPS,32).map(x=>x[1])))+"칸",1]]; if(s===3) return [["부탁",S.by+"칸",0],["준 것",give(S.by,S.un)+"칸",0],["남는 것",give(S.by,S.un)-S.by+"칸",1]]; if(s===4) return [["빈자리",S.k*4+"칸",0],["적힌 가장 긴 자리",(S.k===3&&S.mg?12:S.k?4:0)+"칸",1]];
      if(s===5){ const a=buddy(S.be); return [["부탁한 칸",a.use.reduce((t,x)=>t+x[3],0)+"칸",0],["준 칸",a.use.reduce((t,x)=>t+x[1],0)+"칸",1]]; } if(s===6) return [["한 쪽에 담는 수",per(S.ob)+"개",1],["남는 자투리",4096-per(S.ob)*OB[S.ob]+"B",0]]; const a=fillUp(S.fl); return [["큰 부탁 성공",pct(a.ok),1],["조각난 정도",pct(a.fr),0]]; },
    steps:[
      {n:"제각각",k:"직접 해보기",h:"나란히 앉을 자리를 찾아 줘요",
       b:`<p>프로그램은 힙에서 크기가 제각각인 자리를 빌리고, 아무 때나 돌려줘요. 이 자리를 나눠 주는 것이 <b>할당기</b>예요.</p>`,
       c:S=>{ const [k,s]=EV[S.ev-1], x=s?seats(S.ev).find(a=>a[2]===k):null; return ctl(range("일어난 일","ev",S.ev,1,9,1,S.ev+"번째","처음","마지막"))+`<p>${s?`${k} 일행 ${s}명이 왔어요. ${x[0]+1}번 자리부터 나란히 앉아요.`:`${k} 일행이 나갔어요. ${k==="B"?"가운데에 빈자리가 생겼어요.":"옆 빈자리와 이어져서 넓어졌어요."}`}${S.ev===9?" 이제 쓰기 어려운 <b>한 칸짜리 틈</b>도 남았어요.":""}</p>`; },
       r:`C의 malloc과 free가 이 부탁이에요. 자바나 파이썬에서는 언어가 대신 부탁해 줘요.`,
       scene:S=>{ const b=seats(S.ev), [k,s]=EV[S.ev-1], x=(s?b:seats(S.ev-1)).find(a=>a[2]===k), cx=sx(x[0]+(x[1]-1)/2), t=line("row",60,paint(b,32),{t:seq(32,i=>b.find(a=>a[0]===i)?.[2]||""),fs:15}), c=part("crowd","grp",Math.max(-200,Math.min(200,cx+40)),-110,{w:130,d:90,n:x[1],...(s?{}:{gray:0})}), gx=c.x+65; return {B:[c,t],L:[above(c,s?`${k} 일행 ${s}명`:`${k} 일행 나가요`,{tone:s?"sun":"mute"}),under(t,"좌석 32칸 = 힙")],W:[{p:s?[[gx,-58,2],[gx,-10,2],[cx,-10,2],[cx,24,2]]:[[cx,24,2],[cx,-10,2],[gx,-10,2],[gx,-58,2]],tone:s?"acc":"mute",arrow:1}],V:[[-300,-110,60],[300,-110,60]]}; }},
      {n:"고르는 법",k:"직접 해보기",h:"어느 빈자리에 앉힐까요?",legend:"96칸을 4분의 3쯤 채워 두고 1~12칸짜리 부탁을 20,000번 해 본 모의실험이에요.",
       b:`<p><b>첫 자리</b>는 앞에서부터 처음 맞는 곳, <b>딱 맞는 자리</b>는 가장 빠듯한 곳이에요. 가장 넓은 곳에 앉히는 방법도 있어요.</p>`,
       c:S=>{ const a=trial(S.pol); return ctl(picks("고르는 방식","pol",POL,S.pol))+`<p>${[`부탁 100번에 ${Math.round(a.fail*100)}번쯤 못 앉혔어요. 대신 <b>조금만 살펴보고</b> 금방 골라요.`,`이 실험에서는 실패가 가장 적어요. 대신 끝까지 살펴야 하고, 아주 작은 틈이 남아요.`,`넓은 자리부터 쪼개 버려서 <b>큰 일행이 앉을 곳이 사라져요.</b>`][S.pol]}</p>`; },
       r:`어느 방식이 이기는지는 부탁의 모양에 따라 달라요. 요즘 할당기는 크기별로 빈자리 목록을 따로 둬요.`,
       scene:S=>{ const B=[], L=[]; POL.forEach((p,k)=>{ const a=trial(k), y=-120+k*120, on=k===S.pol, t=part("osTray","pr"+k,-55,y,{w:430,d:86,h:24,c:32,r:3,v:paint(a.b,96),m:on?"sun":"steel"}), b=part("bar","pf"+k,250,y,{w:52,d:52,h:a.fail*280,m:on?"sun":"bad",grow:1}); B.push(t,b); L.push(under(b,`실패 ${(a.fail*100).toFixed(0)}%`,{tone:on?"sun":"mute"}),{id:"pn"+k,x:-290,y,z:12,dy:0,text:p,tone:on?"sun":"mute"}); }); return {B,L}; }},
      {n:"바깥 조각",k:"직접 해보기",h:"12칸이나 비었는데 못 앉아요",legend:"빈자리는 4칸, 3칸, 3칸, 2칸으로 흩어져 있어요.",
       b:`<p>빈자리를 모두 더하면 넉넉한데 <b>이어지지 않아서</b> 못 쓰는 일이 생겨요. 이걸 <b>외부 단편화</b>(바깥 조각)라고 해요.</p>`,
       c:S=>{ const m=S.sq?12:4; return ctl(range("일행의 수","ask",S.ask,1,12,1,S.ask+"명","1명","12명")+act("squash",S.sq?"원래대로":"모두 왼쪽으로 당겨 앉기"))+`<p>${S.ask<=m?`나란히 앉을 수 있어요.${S.sq&&S.ask>4?" 당겨 앉은 덕분이에요.":""}`:`빈자리는 12칸인데 이어진 건 4칸뿐이에요. <b>${S.ask}명은 못 앉아요.</b>`}</p>`; },
       r:`당겨 앉으면 주소가 바뀌어요. 주소를 직접 쥐는 C에서는 못 하고, 자바 같은 언어는 주소를 고쳐 주며 해요.`,
       scene:S=>{ const g=S.sq?packed:GAPS, h=holes(g,32).find(x=>x[1]>=S.ask), ok=!!h, v=[...paint(g,32)]; if(ok) for(let i=0;i<S.ask;i++) v[h[0]+i]="g"; const cx=ok?sx(h[0]+(S.ask-1)/2):0, t=line("row",70,v.join("")), c=part("crowd","grp",0,-120,{w:140,d:100,n:S.ask}); return {B:[c,t],L:[above(c,`${S.ask}명 일행`,{tone:"sun"}),under(t,ok?"초록 자리에 앉았어요":"이어진 자리가 없어요",{tone:ok?"ok":"bad"})],W:ok?[{p:[[0,-64,2],[0,-5,2],[cx,-5,2],[cx,34,2]],tone:"acc",arrow:1}]:[{p:[[0,-64,2],[0,-5,2]],tone:"bad"}]}; }},
      {n:"안쪽 조각",k:"직접 해보기",h:"딱 맞게 주지 않고 넉넉히 줘요",
       b:`<p>아무 크기나 주면 관리가 복잡해요. 그래서 크기를 <b>정해진 단위로 올려서</b> 줘요. 받은 자리 안에서 남는 부분이 <b>내부 단편화</b>예요.</p>`,
       c:S=>{ const g=give(S.by,S.un); return ctl(range("부탁한 크기","by",S.by,1,64,1,S.by+"칸","1칸","64칸")+picks("올리는 단위","un",UN,S.un))+`<p>${S.by}칸 부탁에 ${g}칸을 줘요. ${g===S.by?"딱 맞아서 남는 게 없어요.":`<b>${g-S.by}칸</b>은 아무도 못 써요.`} 1~64칸을 골고루 부탁하면 평균 ${pct(waste(S.un))}가 남아요.</p>`; },
       r:`그래서 작은 크기는 촘촘히, 큰 크기는 듬성듬성 나눠서 버리는 양을 줄여요.`,
       scene:S=>{ const g=give(S.by,S.un), t=part("osTray","blk",-60,0,{w:400,d:190,h:28,c:16,r:4,v:seq(64,i=>i<S.by?"a":i<g?"b":".").join("")}), b=part("bar","ws",230,0,{w:62,d:56,h:4+waste(S.un)*420,m:"bad",grow:1}); return {B:[t,b],L:[{id:"g",x:-60,y:0,z:28,dy:-122,text:`쓴 칸 ${S.by} · 남는 칸 ${g-S.by}`,tone:g===S.by?"ok":"bad"},above(b,`평균 ${pct(waste(S.un))}`,{tone:"mute"}),under(b,"버리는 비율")],V:[[230,0,150]]}; }},
      {n:"합치기",k:"직접 해보기",h:"옆자리도 비었으면 하나로 적어요",
       b:`<p>할당기는 빈자리를 목록에 적어 둬요. 돌려받을 때 <b>양옆도 비었는지</b> 보고 하나로 합쳐 적어야 큰 일행을 앉힐 수 있어요.</p>`,
       c:S=>ctl(picks("옆 빈자리와 합치기","mg",["안 해요","해요"],S.mg)+GAP+act("leave",["B 일행이 나가요","D 일행이 나가요","C 일행이 나가요","처음부터"][S.k]))+`<p>${S.k===0?"여섯 일행이 4칸씩 앉아 있어요. 10명이 밖에서 기다려요.":S.k===1?"B가 앉던 4칸이 비었어요. 10명에게는 모자라요.":S.k===2?"빈자리가 8칸인데 떨어져 있어서 합칠 짝이 없어요.":S.mg?"세 조각이 <b>12칸 하나</b>가 됐어요. 10명이 앉아요!":"12칸이 나란히 비었는데 목록에는 <b>4칸짜리 셋</b>이에요. 10명을 못 앉혀요."}</p>`,
       r:`덩어리 앞뒤에 크기와 빈 표시를 적은 꼬리표를 붙이는 할당기가 많아요. 그걸 보고 옆이 비었는지 바로 알아요.`,
       scene:S=>{ const out=["B","D","C"].slice(0,S.k), one=S.k===3&&S.mg, xs=[-265,-159,-53,53,159,265], v=[..."ABCDEF"].map((k,i)=>{ const f=out.includes(k), x=one&&i>0&&i<4?-53+(i-2)*90:xs[i]; return part("osTray","g"+k,x,60,{w:90,d:64,h:28,c:4,m:one&&f?"green":f?"sun":"steel",v:one&&f?["gggg","gggg","gg.."][i-1]:f?"....":(k==="E"?"n":COL[k]).repeat(4),t:f?[]:[k],fs:18}); }), c=part("crowd","grp",0,-120,{w:140,d:100,n:10,m:one?"green":"steel"}); return {B:[c,...v],L:[above(c,one?"10명, 들어가요":"10명, 기다려요",{tone:one?"ok":S.k===3?"bad":"mute"}),...(one?[under(v[2],"빈자리 12칸 하나",{tone:"ok"})]:v.filter((b,i)=>out.includes("ABCDEF"[i])).map(b=>under(b,"4칸",{tone:"sun"})))],W:one?[{p:[[0,-64,2],[0,-5,2],[-53,-5,2],[-53,24,2]],tone:"acc",arrow:1}]:[]}; }},
      {n:"반씩 쪼개기",k:"직접 해보기",h:"반으로 나누고, 짝끼리 합쳐요",legend:"32칸을 실제로 쪼개고 합친 계산이에요. 흰색은 빈 덩어리예요.",
       b:`<p>32칸을 맞는 크기가 될 때까지 <b>반씩</b> 쪼개서 줘요. 돌려받으면 쪼갰던 <b>짝</b>과 다시 합쳐요. <b>버디 방식</b>이에요.</p>`,
       c:S=>{ const [k,s]=BE[S.be-1], a=buddy(S.be); return ctl(range("일어난 일","be",S.be,1,8,1,S.be+"번째","처음","마지막"))+`<p>${s?`${k} 일행 ${s}명 → <b>${a.big}칸</b> 덩어리. ${a.cut?`${a.cut}번 쪼갰어요.`:"맞는 덩어리가 이미 있어요."}`:`${k} 일행이 나갔어요. ${a.join?`짝과 ${a.join}번 합쳐서 <b>${a.big}칸</b>이 됐어요.`:"짝이 아직 쓰이고 있어서 못 합쳐요."}`}</p>`; },
       r:`짝의 번호는 2진수 한 자리만 뒤집으면 나와서 찾기가 아주 빨라요. 리눅스 커널이 쪽을 나눠 줄 때 써요.`,
       scene:S=>{ const a=buddy(S.be), B=[], L=[]; LEV.forEach((z,l)=>{ const n=32/z, y=-140+l*72, u=seq(n,i=>a.use.find(x=>x[1]===z&&x[0]===i*z)), f=seq(n,i=>a.free.some(x=>x[1]===z&&x[0]===i*z)); B.push(part("osTray","lv"+l,20,y,{w:500,d:54,h:22,c:n,v:seq(n,i=>u[i]?COL[u[i][2]]:f[i]?"w":".").join(""),t:seq(n,i=>u[i]?u[i][2]:""),fs:22})); L.push({id:"z"+l,x:l%2?310:-272,y,z:10,dy:0,text:z+"칸",tone:u.some(Boolean)?"sun":"mute"}); }); return {B,L:[...L]}; }},
      {n:"크기별 선반",k:"직접 해보기",h:"같은 크기끼리 모아 둬요",legend:"쪽 하나 4,096바이트에 담기는 수를 계산했어요. 관리용 꼬리표는 뺐어요.",
       b:`<p>똑같은 크기를 자꾸 빌린다면, 쪽 하나를 그 크기로 <b>미리 잘라</b> 선반을 만들어요. 빈칸 아무 데나 주면 끝이에요. <b>슬랩</b>이라고 해요.</p>`,
       c:S=>{ const p=per(S.ob), t=two(S.ob); return ctl(picks("물건의 크기","ob",OB.map(v=>v+"B"),S.ob))+`<p>4,096 ÷ ${OB[S.ob]} → <b>${p}개</b>. ${p===t?"딱 두 배씩 커지는 크기라 버디 방식과 같아요.":`두 배씩 올려 주면 ${t}개뿐이에요. ${p-t}개를 더 담아요.`}</p>`; },
       r:`커널은 파일이나 프로세스 정보처럼 자주 만들고 버리는 것에 써요. 방금 돌려받은 칸을 바로 다시 줘서 캐시에도 좋아요.`,
       scene:S=>{ const p=per(S.ob), t=two(S.ob), c=p>60?16:p>20?10:p>5?5:5, r=Math.ceil(p/c), d=part("drawers","shelf",-250,0,{w:90,d:80,h:150,r:5,c:1,open:S.ob}), s=part("osTray","slab",0,0,{w:270,d:190,h:28,c,r,v:"g".repeat(Math.ceil(p*.6))+".".repeat(p-Math.ceil(p*.6))}), k=130/Math.max(p,t), b1=part("bar","b1",262,-60,{w:52,d:52,h:t*k,m:"steel",grow:1}), b2=part("bar","b2",262,60,{w:52,d:52,h:p*k,m:"green",grow:1}); return {B:[d,s,b1,b2],L:[under(d,OB[S.ob]+"B 선반",{tone:"sun"}),under(s,"4KB 쪽 하나"),above(b1,`두 배씩 ${t}개`,{tone:"mute"}),under(b2,`슬랩 ${p}개`,{tone:"ok"})],W:[link(d,s)],V:[[262,-60,150]]}; }},
      {n:"여유 재기",k:"직접 해보기",h:"꽉 채울수록 갑자기 막혀요",legend:"512칸, 부탁 1~16칸으로 12,000번 해 본 모의실험이에요. 초록은 가장 긴 빈자리예요.",
       b:`<p>자리가 남아도 조각나 있으면 큰 부탁은 실패해요. 얼마나 채웠을 때 <b>16칸짜리 부탁</b>이 막히는지 재 봐요.</p>`,
       c:S=>{ const a=fillUp(S.fl); return ctl(range("채워 둔 비율","fl",S.fl,0,5,1,FL[S.fl]+"%쯤","느긋이","빽빽이"))+`<p>${a.ok>.99?"여유가 있어서 큰 부탁도 다 들어줬어요.":a.ok>.9?"가끔 못 들어주기 시작해요.":a.ok>.5?`10번에 ${Math.round((1-a.ok)*10)}번쯤 실패해요. 빈자리는 있는데 이어지지 않아요.`:`빈자리가 ${100-FL[S.fl]}%나 있는데 큰 부탁은 <b>${pct(a.ok)}</b>만 성공해요.`}</p>`; },
       r:`조각난 정도는 “1 − 가장 긴 빈자리 ÷ 빈자리 모두”로 재요. 오래 켜 두는 서버는 이 값을 지켜봐요.`,
       scene:S=>{ const a=fillUp(S.fl), v=[...paint(a.b,512)]; for(let i=0;i<a.big[1];i++) v[a.big[0]+i]="g"; const t=part("osTray","all",-95,0,{w:420,d:280,h:22,c:32,r:16,ch:7,v:v.join("")}), B=chart(FL.map((_,i)=>fillUp(i).ok),{x:0,y:0,sp:0}).map((b,i)=>part("bar","ok"+i,260,-150+i*60,{w:42,d:40,h:4+fillUp(i).ok*110,m:i===S.fl?"sun":fillUp(i).ok<.8?"bad":"green",grow:1})); return {B:[t,...B],L:[under(t,`지금 가장 긴 빈자리 ${a.big[1]}칸`,{x:-215,y:140,dy:44,tone:a.big[1]>=16?"ok":"bad"}),above(B[S.fl],`${FL[S.fl]}% 채움 · 성공 ${pct(a.ok)}`,{tone:"sun"})]}; }}
    ]};
})();
