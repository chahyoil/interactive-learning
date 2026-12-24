"use strict";
/* ═════════ 4장 저장과 입출력 ═════════ */
{ // 앱 전용 부품: 칸판(저장 칸·SSD 덩어리), 돌아가는 디스크, 메모리 막대
  const K={a:MAT.acc,s:MAT.sun,x:MAT.off,b:MAT.bad,g:MAT.green,v:MAT.violet,t:MAT.teal,w:MAT.white}, dark="asbgvtx", q=v=>v.toFixed(1);
  // cells: 한 글자가 한 칸이에요. "."은 빈칸. c는 가로 칸 수, tx는 칸마다 쓸 글자, num이면 앞에 번호, ssd면 금빛 단자
  ART.osCells=(w,d,h,o)=>{ const s=o.cells, c=o.c||4, r=Math.ceil(s.length/c), p=7, cw=(w-p*2)/c, cd=(d-p*2)/r, k=o.k||8; let t=cube(0,0,0,w,d,h,o.ssd?MAT.navy:MAT.steel);
    if(o.ssd) t+=cube(w,d*.28,1,11,d*.44,h*.45,MAT.sun);
    [...s].forEach((e,i)=>{ const x=p+(i%c)*cw+2, y=p+Math.floor(i/c)*cd+2, W=cw-4, D=cd-4, z=h+(K[e]?k:0); t+=K[e]?cube(x,y,h,W,D,k,K[e]):onT(x,y,W,D,h,"rgba(10,18,34,.24)"); const v=o.tx?.[i]; if(v) t+=word(v,"T",x+W/2,y+D/2,z,o.fs||20,K[e]&&dark.includes(e)&&!"sx".includes(e)?"#fff":"#1c2940"); if(o.num&&i>=s.length-c) t+=word(String(i),"F",x+W/2,d,h*.5,13,"#24304a"); });
    return t; };
  SIZE.osCells=[180,150,16];
  // t: 팔의 자리(0 바깥, 1 안쪽), a: 판이 돈 정도(바퀴)
  ART.osDisk=(w,d,h,o)=>{ const off=o.st==="off"||o.st==="bad", x=w*.43, y=d*.5, r=Math.min(w*.4,d*.45), m=o.st==="bad"?MAT.bad:off?MAT.off:MAT.navy; let s=cube(0,0,0,w,d,h,m)+disc(x,y,h,r,"#c9d4e0")+[.86,.7,.54].map(k=>{ const [a,b]=P(x,y,h); return `<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r*k*RX)}" ry="${q(r*k*RY)}" style="fill:none;stroke:#93a3b6;stroke-width:1.300"/>`; }).join("");
    const A=(o.a||0)*2*Math.PI, at=(k,g)=>[x+Math.cos(g)*r*k,y+Math.sin(g)*r*k,h]; s+=pg([at(.96,A),at(.96,A+.2),at(.96,A+.42),at(.42,A+.42),at(.42,A)],off?"#adb4bd":"var(--sun)",NOL);
    s+=disc(x,y,h,r*.3,"#f3f6fa")+disc(x,y,h,r*.12,"#35445f");
    const g=-.35, k=.92-.5*(o.t??.3), e=at(k,g), v=[w*.89,d*.8,h+6]; s+=line([v,[e[0],e[1],h+6]],"var(--outline)",8)+line([v,[e[0],e[1],h+6]],"#e6ecf3",4.500)+disc(e[0],e[1],h+6,4.500,off?"#6b7280":"var(--bad)")+disc(v[0],v[1],h+6,9,"#93a3b6");
    const [a,b]=P(w*.9,d,h*.5); return s+`<circle class="n led l1" cx="${q(a)}" cy="${q(b)}" r="3.400" style="fill:${LED[o.st||"ok"]}"/>`+(o.text?word(o.text,"F",w*.4,d,h*.5,o.fs||15,"#fff"):""); };
  SIZE.osDisk=[140,120,28];
  // cells: 칩마다 빛깔. "."은 평소 빛깔
  ART.osRam4=(w,d,h,o)=>{ const c=o.cells||"......", n=c.length, y=d*.66, W=w*.92/n; let s=cube(w*.05,d*.38,0,w*.38,d*.22,9,MAT.sun)+cube(w*.5,d*.38,0,w*.45,d*.22,9,MAT.sun)+cube(0,d*.34,8,w,d*.32,h-8,MAT.green); [...c].forEach((e,i)=>{ s+=cube(w*.04+i*W+W*.1,y,h*.3,W*.8,5,h*.48,K[e]||MAT.navy); }); return s; };
  SIZE.osRam4=[180,22,68];
}

const FILES=(()=>{
  const TX=["","안","","","녕","!"], cells=(s,o={})=>part("osCells","blk",205,0,{w:250,d:58,h:18,c:6,cells:s,num:1,fs:24,...o});
  const box=(id,x,y,o={})=>part("drawers",id,x,y,{w:104,d:56,h:84,r:3,c:2,...o}), card=(id,x,y,o={})=>part("doc",id,x,y,{w:68,d:26,h:84,...o}), tag=(id,x,y,text,o={})=>part("pack",id,x,y,{w:96,d:34,h:36,text,fs:17,...o});
  // 경로: 폴더마다 카드와 목록, 파일은 카드와 내용을 읽어요
  const PATH=["맨 위 /","집","사진","여름"], reads=S=>S.warm?0:2*(S.dep+1)+2, path=S=>"/"+PATH.slice(1,S.dep+1).map(t=>t+"/").join("")+"바다.jpg";
  // 한 칸 4KB, 번호 하나 4바이트: 칸 하나에 번호 1,024개
  const SZ=[["10KB",10240],["48KB",49152],["1MB",2**20],["100MB",100*2**20],["1GB",2**30],["10GB",10*2**30]], N=1024;
  const tree=i=>{ let n=Math.ceil(SZ[i][1]/4096), extra=0, lv=0; const all=n; n-=12; if(n>0){ lv=1; extra+=1; n-=N; } if(n>0){ lv=2; const k=Math.min(n,N*N); extra+=1+Math.ceil(k/N); n-=N*N; } if(n>0){ lv=3; extra+=1+Math.ceil(n/N/N)+Math.ceil(n/N); } return {all,extra,lv}; };
  // 48칸짜리 저장 공간: 크기가 제각각인 파일로 채웠다가 아무거나 지워요
  const frag=memo((fill,near)=>{ const r=rng(99), own=[]; let id=0; while(own.length<48){ const k=1+Math.floor(r()*4); for(let j=0;j<k&&own.length<48;j++) own.push(id); id++; } const gone=new Set(); while(own.filter(o=>!gone.has(o)).length>fill) gone.add(Math.floor(r()*id)); const c=own.map(o=>gone.has(o)?".":"x");
    let put=[]; const free=()=>c.map((e,i)=>e==="."&&!put.includes(i)?i:-1).filter(i=>i>=0), runs=a=>{ const o=[]; for(const i of a) o.at(-1)?.at(-1)===i-1?o.at(-1).push(i):o.push([i]); return o; };
    if(!near) put=free().slice(0,8); else while(put.length<8){ const o=runs(free()), need=8-put.length, fit=o.filter(a=>a.length>=need).sort((a,b)=>a.length-b.length)[0]||o.sort((a,b)=>b.length-a.length)[0]; put.push(...fit.slice(0,need)); }
    put.sort((a,b)=>a-b); for(const i of put) c[i]="s"; return {s:c.join(""),runs:runs(put).length,used:c.filter(e=>e==="x").length}; });
  const PH=["바꾸기 전","저널에 초안 적기","확정 표시","빈칸 표 고치기","카드 고치기"];
  const jr=S=>{ const redo=S.step===7&&S.boot, ok=S.jn>=2; return {alloc:S.jn>=3||redo&&ok, list:S.jn>=4||redo&&ok, ok, redo}; };
  const journal=S=>{ const j=jr(S), c=card("card",-190,-100), m=part("osCells","map",120,-110,{w:200,d:50,h:16,c:6,cells:".a..a"+(j.alloc?"s":"."),num:1}), n=card("jr",-190,110,{w:92,d:34,h:70,m:j.redo||!S.jn?"white":j.ok?"sun":"card"}), b=part("osCells","blk",120,100,{w:250,d:58,h:18,c:6,cells:".a..as",tx:TX,num:1,fs:24}), odd=j.alloc!==j.list;
    return {B:[c,m,n,b],L:[above(c,"카드: "+(j.list?"1·4·5번 칸":"1·4번 칸"),{tone:j.list?"ok":odd?"bad":"mute"}),above(m,"빈칸 표: 5번 "+(j.alloc?"씀":"비어 있음"),{dy:-46,tone:odd?"bad":j.alloc?"ok":"mute"}),under(n,"저널: "+(j.redo?"정리 끝":!S.jn?"비어 있음":j.ok?"확정":"초안"),{tone:S.jn&&!j.redo?"sun":"mute"}),under(b,"저장 칸")],W:[{...link(c,b,{at:-60}),arrow:1,flow:S.step===6||S.boot?go2(2):null},...(j.redo&&j.ok?[{...link(n,m,{at:-90}),tone:"sun",arrow:1}]:[])]}; };
  const T=[
    {n:"이름과 번호",k:"개념",h:"이름을 따라가면 카드가 나와요",
     b:`<p>도서관에서 책을 찾을 때처럼, 폴더에는 이름과 <b>카드 번호</b>만 있어요. 편지는 7번 카드예요.</p><p>카드에는 크기와 내용이 있는 자리가 적혀 있어요. 1, 4, 5번 칸을 차례로 읽으면 ‘안녕!’이에요.</p>`,
     r:`유닉스와 리눅스에서는 이 카드를 아이노드(inode)라고 해요. 이름은 카드가 아니라 폴더에 적혀 있어요.`,
     hud:()=>[["내용이 든 칸","3칸",0],["카드 번호","7번",1]],
     scene:()=>{ const f=box("dir",-240,0,{open:2}), c=card("card",-60,0), b=cells(".a..aa",{tx:TX}); return {B:[f,c,b],L:[above(f,"폴더: 편지 → 7번",{tone:"sun"}),above(c,"7번 카드"),under(b,"저장 공간의 칸")],W:[{...link(f,c),flow:go2(1.4)},{...link(c,b),flow:go2(1.4)}]}; }},
    {n:"폴더도 파일",k:"직접 해보기",h:"폴더는 이름을 적은 파일이에요",
     b:`<p>폴더도 카드와 내용을 가진 <b>파일</b>이에요. 내용이 ‘이름과 번호’ 목록일 뿐이에요. 그래서 깊은 파일은 폴더를 하나씩 열며 내려가요.</p>`,
     c:S=>ctl(range("맨 위 아래로 폴더 몇 겹?","dep",S.dep,0,3,1,S.dep+"겹","바로 아래","3겹")+picks("몇 번째로 여나요?","warm",["처음","곧바로 또"],S.warm))+`<p>${path(S)}</p><p>${S.warm?"지나온 폴더와 내용이 아직 메모리에 있어서 디스크를 <b>안 읽어도 돼요.</b>":`폴더 ${S.dep+1}개와 파일이 카드 한 번, 내용 한 번씩. 모두 <b>${reads(S)}번</b> 읽어요.`}</p>`,
     r:`폴더와 파일 내용이 모두 한 칸에 들어간다고 셌어요. 리눅스는 찾아본 이름을 따로 기억해 둬요.`,
     hud:S=>[["지나는 폴더",S.dep+1+"개",0],["디스크 읽기",reads(S)+"번",1]],
     scene:S=>{ const n=S.dep+2, x=i=>(i-(n-1)/2)*142, B=seq(n,i=>i<n-1?box("p"+i,x(i),0,{w:88,d:50,h:72,open:S.warm?-1:i%6,m:S.warm?"steel":"card"}):part("doc","file",x(i),0,{w:62,d:24,h:72,m:"sun"})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,i<n-1?PATH[i]:"바다.jpg",{tone:i<n-1?"mute":"sun"})),W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:S.warm?null:go2(1.2,"sun",1)}))}; }},
    {n:"바로가기",k:"직접 해보기",h:"바로가기에는 두 종류가 있어요",
     b:`<p>같은 카드에 이름을 하나 더 붙이면 <b>하드 링크</b>예요. ‘저 이름을 찾아가요’라는 쪽지를 만들면 <b>심볼릭 링크</b>예요.</p>`,
     c:S=>ctl(picks("종류","soft",["하드 링크","심볼릭 링크"],S.soft)+GAP+act("rm",S.gone?"원래 이름 되살리기":"원래 이름 지우기"))+`<p>${S.soft?S.gone?"쪽지는 남았지만 그 이름이 없어요. <b>끊어진 바로가기</b>가 됐어요.":"쪽지에 적힌 이름을 따라가서 열어요. 쪽지는 9번 카드를 따로 써요.":S.gone?"이름 하나가 남아서 편지를 <b>그대로 열 수 있어요.</b>":"두 이름이 모두 7번 카드를 가리켜요. 어느 쪽이 진짜인지 구별이 없어요."}</p>`,
     r:`하드 링크는 같은 저장 공간 안에서만 만들 수 있어요. 윈도우 바탕 화면의 바로 가기는 쪽지를 담은 별도의 파일이에요.`,
     hud:S=>[["7번 카드의 이름",(S.soft?1:2)-S.gone+"개",0],["바로가기로 열기",S.soft&&S.gone?"실패":"열려요",1]],
     scene:S=>{ const a=tag("n1",-230,-90,"편지",S.gone?{m:"off"}:{}), z=tag("n2",-230,100,"바로가기",{m:S.soft?"sun":"card"}), lost=S.soft&&S.gone, c=card("card",10,-90,{m:lost?"off":"white"}), b=cells(lost?"......":".a..aa",{tx:lost?undefined:TX,y:0}), k=S.soft?[card("c9",10,100,{h:60,m:"sun"})]:[]; b.y-=90; return {B:[a,z,c,b,...k],L:[above(a,S.gone?"지운 이름":"원래 이름",{tone:S.gone?"bad":"mute"}),above(c,lost?"돌려준 7번":"7번 카드",{tone:lost?"mute":""}),...(S.soft?[under(k[0],"9번: ‘편지’를 찾아요",{tone:"sun"})]:[])],W:[...(S.gone?[]:[link(a,c)]),...(lost?[]:[{...link(c,b),flow:go2(1.4)}]),...(S.soft?[link(z,k[0]),{p:[[-10,72,2],[-10,10,2],[-230,10,2],[-230,-62,2]],tone:S.gone?"cut":"sun",arrow:S.gone?0:1}]:[{...link(z,c,{at:-120}),flow:go2(1.6,"green")}])]}; }},
    {n:"지우기",k:"직접 해보기",h:"지워도 읽는 중이면 남아요",
     b:`<p>파일 지우기는 사실 <b>이름을 떼는 일</b>이에요. 이름도 없고 열어 둔 앱도 없을 때 칸을 돌려줘요.</p>`,
     c:S=>ctl(picks("차례대로 눌러 보세요","del",["앱으로 열기","이름 지우기","앱 닫기"],S.del))+`<p>${["이름도 있고, 앱도 열어 두었어요.","폴더에서는 사라졌지만 앱은 <b>계속 읽을 수 있어요.</b> 칸도 아직 못 돌려받아요.","이제 아무도 안 써요. 칸 3개를 돌려받아서 다른 파일이 쓸 수 있어요."][S.del]}</p>`,
     r:`돌려받은 칸의 옛 글이 곧바로 지워지는 건 아니에요. 큰 기록 파일을 지웠는데 자리가 안 느는 것도 누가 열어 두고 있어서예요.`,
     hud:S=>[["이름",S.del?"0개":"1개",0],["열어 둔 앱",S.del===2?"0개":"1개",0],["돌려받은 칸",S.del===2?"3칸":"0칸",1]],
     scene:S=>{ const d=S.del, a=tag("n1",-230,-100,"편지",d?{m:"off"}:{}), u=part("laptop","app",-240,110,{w:100,d:76,h:78,ui:d===2?"blank":"web"}), c=card("card",-20,0,{m:d===2?"off":"white"}), b=cells(d===2?"......":".a..aa",{tx:d===2?undefined:TX}); return {B:[a,u,c,b],L:[above(a,d?"뗀 이름":"폴더의 이름",{tone:d?"bad":"mute"}),under(u,d===2?"닫은 앱":"열어 둔 앱",{tone:d===2?"mute":"ok"}),above(c,d===2?"빈 카드":"7번 카드"),under(b,d===2?"다시 쓸 수 있는 칸":"아직 쓰는 칸",{tone:d===2?"ok":"mute"})],W:[...(d?[]:[{...link(a,c,{at:-130}),flow:go2(1.4)}]),...(d<2?[{...link(u,c,{at:-130}),flow:go2(1.4,"green")},{...link(c,b),flow:go2(1.4,d?"green":"sun")}]:[])]}; }},
    {n:"큰 파일",k:"직접 해보기",h:"카드에 번호를 다 못 적으면요?",legend:"한 칸은 4KB, 번호 하나는 4바이트로 보고 계산했어요.",
     b:`<p>카드에는 칸 번호를 12개까지만 적어요. 넘치면 <b>번호만 적은 칸</b>을 따로 두고, 그 칸의 번호를 카드에 적어요. 이런 칸을 <b>간접 블록</b>이라고 해요.</p>`,
     c:S=>{ const t=tree(S.sz); return ctl(range("파일 크기","sz",S.sz,0,5,1,SZ[S.sz][0],"10KB","10GB"))+`<p>내용은 ${num(t.all)}칸이에요. ${t.lv?`번호만 적은 칸이 <b>${num(t.extra)}개</b> 더 들고, 맨 끝을 찾으려면 번호 칸을 ${t.lv}번 거쳐요.`:"카드 한 장에 번호를 다 적을 수 있어요."}</p>`; },
     r:`리눅스의 옛 파일 시스템 ext2, ext3가 이 방식이에요. 요즘은 ‘100번부터 500칸’처럼 묶어 적어서 목록이 훨씬 짧아요.`,
     hud:S=>[["내용이 든 칸",num(tree(S.sz).all)+"칸",0],["번호만 적은 칸",num(tree(S.sz).extra)+"개",1]],
     scene:S=>{ const {lv}=tree(S.sz), c=card("card",-270,0,{h:96}), B=[c], L=[above(c,"카드")], W=[]; seq(lv+1,k=>{ const y=(k-lv/2)*108, d=part("osCells","d"+k,220,y,{w:84,d:56,h:14,c:4,cells:"aaaaaaaa"}); let a=c; seq(k,j=>{ const g=part("doc","g"+k+j,-130+j*104,y,{w:46,d:20,h:46,m:"sun"}); W.push(j?link(a,g):link(a,g,{at:-200})); B.push(g); a=g; }); B.push(d); W.push({...link(a,d,k?{}:{at:-200}),flow:k===lv?go2(1.6):null}); L.push({id:"t"+k,x:318,y:y-6,z:14,dy:0,text:["바로 12칸","한 번 거쳐서","두 번 거쳐서","세 번 거쳐서"][k],tone:k===lv?"sun":"mute"}); }); return {B,L,W,V:[[370,60,0]]}; }},
    {n:"조각남",k:"직접 해보기",h:"빈칸이 흩어지면 글도 흩어져요",legend:"노랑은 새 파일, 회색은 남의 파일이에요. 모의실험 값이에요.",
     b:`<p>파일을 쓰고 지우다 보면 빈칸이 띄엄띄엄 남아요. 8칸짜리 새 파일을 넣어 봐요. 토막토막 나뉘는 걸 <b>단편화</b>라고 해요.</p>`,
     c:S=>{ const a=frag(S.fill,S.near); return ctl(range("남의 파일이 찬 칸","fill",S.fill,16,38,1,a.used+"칸","한가함","빽빽함")+picks("넣는 방법","near",["앞의 빈칸부터","붙은 자리 찾기"],S.near))+`<p>${a.runs===1?"한 덩어리로 들어갔어요. 처음부터 끝까지 쭉 읽을 수 있어요.":`새 파일이 <b>${a.runs}토막</b>으로 나뉘었어요. ${S.near?"붙은 자리를 찾아도 큰 빈자리가 없으면 어쩔 수 없어요.":"앞에서부터 채우면 잘게 나뉘기 쉬워요."}`}</p>`; },
     r:`그래서 저장 공간은 꽉 채우지 않는 게 좋아요. 토막이 얼마나 느린지는 다음 레슨에서 재 봐요.`,
     hud:S=>[["빈칸",48-frag(S.fill,S.near).used+"칸",0],["새 파일의 토막",frag(S.fill,S.near).runs+"개",1]],
     scene:S=>{ const a=frag(S.fill,S.near), b=part("osCells","disk",0,0,{w:400,d:300,h:22,c:8,cells:a.s,k:14}), j=a.s.indexOf("s"); return {B:[b],L:[{id:"p",x:-186+(j%8)*48.3+24,y:-136+Math.floor(j/8)*47.7+22,z:36,dy:-26,text:"새 파일의 첫 칸",tone:"sun"}]}; }},
    {n:"저널",k:"직접 해보기",h:"고칠 내용을 먼저 적어 둬요",
     b:`<p>‘안녕’에 ‘!’를 붙이려면 <b>빈칸 표</b>와 <b>카드</b>를 둘 다 고쳐야 해요. 그래서 고칠 내용을 <b>저널</b>이라는 공책에 먼저 묶어 적어요. 새 글자는 이미 5번 칸에 썼어요.</p>`,
     c:S=>ctl(range("일하는 순서","jn",S.jn,0,4,1,(S.jn+1)+" / 5","처음","끝"))+`<p><b>${PH[S.jn]}.</b> ${["아직 아무것도 안 고쳤어요.","할 일을 적었지만 확정은 아니에요.","이제 언제 멈춰도 공책을 보고 이어서 할 수 있어요.","표에는 5번을 썼다는데 카드에는 아직 없어요. 두 곳이 <b>어긋난 순간</b>이에요.","두 곳이 다시 맞아요. 공책의 이 줄은 지워도 돼요."][S.jn]}</p>`,
     r:`ext4, NTFS 같은 파일 시스템이 저널을 써요. 보통은 내용 말고 카드와 표가 바뀐 것만 적어요.`,
     hud:S=>[["지금",PH[S.jn],0],["카드와 표",jr(S).alloc===jr(S).list?"맞아요":"어긋나요",1]],
     scene:journal},
    {n:"복구",k:"직접 해보기",h:"고치다가 전원이 꺼지면요?",
     b:`<p>전원이 꺼진 때를 고르고 다시 켜 보세요. 확정된 일은 공책을 보고 <b>다시 해요.</b> 확정 전이면 버려요.</p>`,
     c:S=>ctl(range("꺼진 때","jn",S.jn,0,4,1,PH[S.jn],"처음","끝")+act("boot",S.boot?"꺼진 순간 보기":"다시 켜기"))+`<p>${S.boot?S.jn>=2?"공책대로 두 곳을 다시 고쳤어요. 카드대로 읽으면 <b>‘안녕!’</b>이에요.":"확정된 일이 없어서 버렸어요. 카드대로 읽으면 <b>‘안녕’</b>이에요. 옛 글은 멀쩡해요.":jr(S).alloc!==jr(S).list?"카드와 표가 어긋난 채로 멈췄어요. 다시 켜면 어떻게 될까요?":"카드와 표가 서로 맞는 때에 멈췄어요. 다시 켜 보세요."}</p>`,
     r:`저널이 없던 때에는 켤 때마다 저장 공간을 통째로 훑어서 어긋난 곳을 찾았어요. 크면 몇 시간씩 걸리기도 했어요.`,
     hud:S=>[["카드와 표",jr(S).alloc===jr(S).list?"맞아요":"어긋나요",1],["읽으면",jr(S).list?"안녕!":"안녕",0]],
     scene:journal}
  ];
  return {id:"files",title:"파일을 저장하는 법",sub:"편지 한 통을 따라 이름과 내용이 저장되는 자리를 살펴봐요.",legend:"유닉스식 파일 시스템을 작게 그린 예시예요.",key:"아이노드 inode 디렉터리 하드 링크 심볼릭 링크 간접 블록 저널링 단편화",
    init:()=>({step:0,dep:2,warm:0,soft:0,gone:0,del:0,sz:3,fill:30,near:0,jn:3,boot:0}),
    enter:S=>{ S.gone=S.boot=0; if(S.step===3) S.del=0; if(S.step===6) S.jn=0; if(S.step===7) S.jn=3; },
    changed:(S,k)=>{ if(k==="jn") S.boot=0; if(k==="soft") S.gone=0; },
    acts:{rm:S=>{ S.gone=1-S.gone; },boot:S=>{ S.boot=1-S.boot; }},
    goals:[["이름과 카드(아이노드)",0],["경로를 따라가기",1],["하드 링크와 심볼릭 링크",2],["지우기의 참뜻",3],["큰 파일의 번호 목록",4],["단편화",5],["저널과 복구",7]],
    hud:S=>T[S.step].hud(S),steps:T};
})();

const DISK=(()=>{
  const RPM=[5400,7200,15000], seek=d=>d?1.5+10.5*Math.sqrt(d/100):0, turn=r=>30000/r, m1=v=>v.toFixed(1)+"ms", sec=v=>v>=60?(v/60).toFixed(1)+"분":v>=1?v.toFixed(1)+"초":Math.round(v*1000)+"ms";
  const hdd=(id,x,y,o={})=>part("osDisk",id,x,y,o), ssd=(id,x,y,cells,o={})=>part("osCells",id,x,y,{ssd:1,cells,...o});
  // 100MB를 조각으로 나눠 읽기. 디스크: 찾기 8ms + 반 바퀴 4.2ms, 초당 150MB. SSD: 0.1ms, 초당 500MB
  const KB=[4,16,64,256,1024,4096,102400], kb=v=>v<1024?v+"KB":v/1024+"MB", both=i=>{ const n=102400/KB[i]; return [n*(8+turn(7200))/1000+100/150,n*.0001+100/500,n]; };
  // 줄 선 부탁 8개를 도는 순서. 트랙은 0~199
  const REQ=[95,180,34,119,11,123,62,150], START=50, WAY=["온 순서대로","가까운 것부터","한쪽으로 쭉"];
  const tour=memo(k=>{ let o=[...REQ]; if(k===1){ const left=[...REQ]; o=[]; let p=START; while(left.length){ left.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p)); p=left.shift(); o.push(p); } } if(k===2) o=[...REQ.filter(t=>t<=START).sort((a,b)=>b-a),...REQ.filter(t=>t>START).sort((a,b)=>a-b)]; return o; }), dist=(k,n)=>tour(k).slice(0,n).reduce((s,t,i,a)=>s+Math.abs(t-(i?a[i-1]:START)),0);
  const fresh=S=>{ S.blk=["aaaa............","................"]; S.on=0; S.ask=4; S.real=4; S.er=0; S.msg=0; };
  // SSD 모의실험: 덩어리 96개, 덩어리마다 32쪽. 아무 쪽이나 고쳐 쓰고, 빈 덩어리가 모자라면 쓸 만한 쪽이 가장 적은 덩어리를 비워요
  const FILLS=seq(10,i=>50+i*5), amp=memo(u=>{ const B=96, K=32, L=Math.floor(u/100*B*K), r=rng(8), at=new Int32Array(L).fill(-1), who=new Int32Array(B*K).fill(-1), live=new Int32Array(B), free=seq(B,i=>i); let cur=free.pop(), n=0, wrote=0, moving=false;
    const put=l=>{ if(at[l]>=0){ live[Math.floor(at[l]/K)]--; who[at[l]]=-1; } if(n===K){ cur=free.pop(); n=0; if(!moving) clean(); } const p=cur*K+n++; at[l]=p; who[p]=l; live[cur]++; wrote++; };
    const clean=()=>{ moving=true; while(free.length<2){ let v=-1; for(let b=0;b<B;b++) if(b!==cur&&!free.includes(b)&&(v<0||live[b]<live[v])) v=b; for(let i=0;i<K;i++) if(who[v*K+i]>=0) put(who[v*K+i]); free.push(v); } moving=false; };
    for(let l=0;l<L;l++) put(l); for(let i=0;i<L*4;i++) put(Math.floor(r()*L)); wrote=0; const M=15000; for(let i=0;i<M;i++) put(Math.floor(r()*L)); return wrote/M; });
  // 덩어리 12개, 하나마다 1,000번까지 지울 수 있어요. 쓰기의 90%는 두 덩어리의 내용이에요
  const LIM=1000, wear=S=>seq(12,i=>Math.min(LIM,S.wn*(S.wl?1/12:i===3||i===8?.45:.01)));
  const R=["RAID 0","RAID 1","RAID 5"], LAY=[[["A1","A2","A3","A4"],["B1","B2","B3","B4"],["C1","C2","C3","C4"]],[["A1","A1","A2","A2"],["B1","B1","B2","B2"],["C1","C1","C2","C2"]],[["A1","A2","A3","짝"],["B1","B2","짝","B3"],["C1","짝","C2","C3"]]], DEAD=[[],[0],[0,1],[0,2]], CAP=[16,8,12];
  const lives=S=>{ const d=DEAD[S.dd]; return !d.length||(S.rk===1?!(d.includes(0)&&d.includes(1)):S.rk===2&&d.length<2); };
  const bin=v=>v.toString(2).padStart(4,"0"), C0=6, vals=S=>[S.va,S.vb,C0,S.va^S.vb^C0], DN=["1번","2번","3번","짝"];
  const T=[
    {n:"도는 판",k:"직접 해보기",h:"판이 돌고 팔이 움직여요",legend:"팔이 움직이는 시간은 끝에서 끝까지 12ms로 잡은 어림이에요.",
     b:`<p><b>하드 디스크</b>는 레코드판과 닮았어요. 팔이 알맞은 줄로 가고(찾기), 원하는 곳이 돌아올 때까지 기다려요(돌기).</p>`,
     c:S=>{ const t=seek(S.dist)+turn(RPM[S.rp]); return ctl(range("팔이 갈 거리","dist",S.dist,0,100,5,S.dist+"%","제자리","끝까지")+picks("1분에 도는 횟수","rp",RPM.map(r=>num(r)+"번"),S.rp))+`<p>평균 반 바퀴를 기다려요. 한 번 읽는 데 <b>${m1(t)}</b>, 1초에 ${num(1000/t)}번쯤 읽어요.</p>`; },
     r:`읽는 머리는 판에 닿지 않고 아주 가까이 떠 있어요. 그래서 켜져 있을 때 부딪히면 위험해요.`,
     hud:S=>[["찾기",m1(seek(S.dist)),0],["돌기 (평균)",m1(turn(RPM[S.rp])),0],["합쳐서",m1(seek(S.dist)+turn(RPM[S.rp])),1]],
     scene:S=>{ const d=hdd("hd",-140,0,{w:260,d:230,h:36,t:S.dist/100,a:.55}), a=part("bar","sk",110,0,{w:62,d:62,h:Math.max(4,seek(S.dist)*13),m:"acc",grow:1}), b=part("bar","tr",235,0,{w:62,d:62,h:turn(RPM[S.rp])*13,m:"sun",grow:1}); return {B:[d,a,b],L:[above(a,"찾기",{tone:"mute"}),above(b,"돌기",{tone:"mute"})],V:[[110,0,160]]}; }},
    {n:"차례로 읽기",k:"직접 해보기",h:"같은 100MB인데 몇백 배 달라요",legend:"디스크는 찾을 때마다 12.2ms에 초당 150MB, SSD는 0.1ms에 초당 500MB로 계산했어요. 막대는 한 칸에 10배씩 커져요.",
     b:`<p>100MB를 조각내서 여기저기 두고 읽어요. 조각이 작을수록 찾는 횟수가 늘어요.</p>`,
     c:S=>{ const [h,s,n]=both(S.ck); return ctl(range("조각 하나의 크기","ck",S.ck,0,6,1,kb(KB[S.ck]),"4KB씩","통째로"))+`<p>조각이 ${num(n)}개예요. 디스크는 <b>${sec(h)}</b>, SSD는 <b>${sec(s)}</b> 걸려요. ${n>1000?"디스크는 거의 내내 찾기만 해요.":n>1?"조각이 커질수록 찾는 시간이 묻혀요.":"한 번 찾고 쭉 읽어서 둘 다 빨라요."}</p>`; },
     r:`그래서 파일을 붙여 두고, 읽을 것을 모아서 읽어요. SSD는 움직이는 부품이 없어서 여기저기 읽어도 훨씬 덜 느려져요.`,
     hud:S=>[["찾는 횟수",num(both(S.ck)[2])+"번",0],["디스크",sec(both(S.ck)[0]),1],["SSD",sec(both(S.ck)[1]),0]],
     scene:S=>{ const v=both(S.ck), y=(i)=>-150+i*300, B=[hdd("hd",-150,80,{w:150,d:128,t:S.ck/6,a:.4}),ssd("sd",150,80,"tttttttt",{w:150,d:100,c:4,h:14})], b=[0,1].map(i=>part("bar","b"+i,-150+i*300,-80,{h:Math.max(5,(Math.log10(v[i])+1.6)*42),m:i?"teal":"acc",grow:1})); return {B:[...b,...B],L:[...b.map((x,i)=>above(x,sec(v[i]),{tone:v[i]>10?"bad":"sun"})),under(B[0],"하드 디스크"),under(B[1],"SSD")],V:[[-150,-80,190]]}; }},
    {n:"엘리베이터",k:"직접 해보기",h:"순서만 바꿔도 덜 움직여요",legend:"가로는 판의 줄 번호(0~199), 앞으로 올수록 나중이에요. 실제로 계산한 거리예요.",
     b:`<p>엘리베이터가 가는 길의 층부터 들르듯, 팔도 부탁의 순서를 바꾸면 덜 움직여요. <b>디스크 스케줄링</b>이라고 해요.</p>`,
     c:S=>ctl(picks("도는 방법","way",WAY,S.way)+range("들른 곳","vn",S.vn,1,8,1,S.vn+"곳","1곳","8곳"))+`<p>${S.vn<8?`${S.vn}곳을 들르며 줄 ${dist(S.way,S.vn)}개를 지났어요.`:`모두 들르며 <b>줄 ${dist(S.way,8)}개</b>를 지났어요. ${["왔다 갔다 하느라 가장 많이 움직였어요.","크게 줄었지만 먼 부탁은 자꾸 밀릴 수 있어요.","한쪽을 다 들르고 돌아서요. 먼 부탁도 차례가 와요."][S.way]}`}</p>`,
     r:`요즘은 디스크가 스스로 순서를 정하기도 해요. 팔이 없는 SSD에는 덜 중요해요.`,
     hud:S=>[["들른 곳",S.vn+" / 8곳",0],["지나간 줄",dist(S.way,S.vn)+"개",1]],
     scene:S=>{ const o=tour(S.way), X=t=>(t-98)*2.9, Y=i=>-176+i*43, p=[[START,0],...o.map((t,i)=>[t,i+1])], B=p.map(([t,i])=>part("pack","r"+(i?t:"s"),X(t),Y(i),{w:46,d:28,h:24,text:String(t),fs:16,m:!i?"steel":i===S.vn?"sun":i<S.vn?"acc":"off"})); return {B,L:[above(B[0],"팔이 있던 곳",{tone:"mute"})],W:p.slice(1,S.vn+1).map(([t,i],j)=>({p:[[X(p[j][0]),Y(j),2],[X(t),Y(i),2]],tone:i===S.vn?"sun":"acc"})),V:[[-285,-190,0],[260,190,0]]}; }},
    {n:"쪽과 덩어리",k:"직접 해보기",h:"SSD는 덮어쓰지 못해요",legend:"초록 칸은 지금 글, 회색은 옛 글, 어두운 칸은 빈 쪽이에요.",
     b:`<p>SSD는 <b>쪽</b> 단위로 쓰지만, 한 번 쓴 쪽은 바로 못 고쳐요. 지울 때는 <b>덩어리</b>째 지워요. 그래서 고친 글은 새 쪽에 써요.</p>`,
     c:S=>ctl(act("write","글 고쳐 쓰기 (4쪽)")+act("clean","쓸 글만 옮기고 지우기",1))+`<p>${S.msg===2?"<b>빈 쪽이 없어요.</b> 덩어리를 비워야 다시 쓸 수 있어요.":S.msg===3?"쓸 글 4쪽을 옆 덩어리로 옮기고, 옛 덩어리를 통째로 지웠어요.":S.msg===1?"새 쪽에 쓰고, 옛 쪽에는 ‘이제 안 써요’ 표시만 했어요.":"글이 4쪽을 쓰고 있어요. 고쳐 쓰면 어디에 적힐까요?"}</p>`,
     r:`실제로 한 쪽은 보통 4~16KB, 한 덩어리는 몇 MB예요. 새 자리를 찾아 주는 일은 SSD 안의 작은 컴퓨터가 해요.`,
     hud:S=>[["부탁한 쓰기",S.ask+"쪽",0],["실제 쓰기",S.real+"쪽",1],["지운 덩어리",S.er+"번",0]],
     scene:S=>{ const B=S.blk.map((c,i)=>ssd("bk"+i,-135+i*270,0,c,{w:190,d:190,h:20,k:12})); return {B,L:B.map((b,i)=>under(b,`덩어리 ${i+1}`,{tone:i===S.on?"sun":"mute"})),W:S.msg===3?[{...link(B[1-S.on],B[S.on]),tone:"sun",arrow:1}]:[]}; }},
    {n:"불어나는 쓰기",k:"직접 해보기",h:"꽉 찰수록 쓰기가 불어나요",legend:SIM,
     b:`<p>덩어리를 비우려면 쓸 글을 옮겨 적어야 해요. 1쪽을 부탁했는데 실제로는 여러 쪽을 쓰는 셈이에요. 이걸 <b>쓰기 증폭</b>이라고 해요.</p>`,
     c:S=>{ const a=amp(FILLS[S.full]); return ctl(range("SSD가 찬 정도","full",S.full,0,9,1,FILLS[S.full]+"%","50%","95%"))+`<p>1쪽을 부탁하면 평균 <b>${a.toFixed(1)}쪽</b>을 써요. ${a<1.5?"빈자리가 넉넉해서 옮길 글이 적어요.":a<3?"덩어리마다 쓸 글이 섞여 있어서 옮기는 일이 늘었어요.":"거의 꽉 차서 옮기기만 하다가 느려져요."}</p>`; },
     r:`그래서 SSD는 보이지 않는 여유 자리를 따로 둬요. 파일을 지우면 운영체제가 ‘이 쪽은 안 써요’(TRIM)라고 알려 줘요.`,
     hud:S=>[["찬 정도",FILLS[S.full]+"%",0],["실제로 쓰는 양",amp(FILLS[S.full]).toFixed(1)+"배",1]],
     scene:S=>{ const v=FILLS.map(amp), B=chart(v,{sp:58,w:42,d:58,unit:170/Math.max(...v),id:"am",y:-60,tone:i=>i===S.full?"sun":v[i]>=3?"bad":"acc"}), f=Math.round(FILLS[S.full]/100*20); return {B:[...B,ssd("sd",-60,110,"x".repeat(f)+".".repeat(20-f),{w:250,d:96,h:14,c:10})],L:[above(B[S.full],`${v[S.full].toFixed(1)}배`,{tone:"sun"}),{id:"sl",x:-60,y:110,z:0,dy:104,text:`${FILLS[S.full]}% 찬 SSD`,tone:"mute"}]}; }},
    {n:"고르게 닳기",k:"직접 해보기",h:"한 곳만 쓰면 그곳만 닳아요",legend:"한 덩어리를 1,000번까지 지울 수 있다고 보고 계산했어요.",
     b:`<p>덩어리는 지울 때마다 조금씩 닳아요. 자주 고치는 글이 두 덩어리에 몰려 있어요. <b>돌려 가며 쓰기</b>를 켜 보세요.</p>`,
     c:S=>{ const w=wear(S), d=w.filter(v=>v>=LIM).length; return ctl(picks("쓰는 방법","wl",["늘 같은 자리","돌려 가며 쓰기"],S.wl)+range("지금까지 지운 횟수","wn",S.wn,0,12000,500,num(S.wn)+"번","0번","12,000번"))+`<p>${S.wl?d?"12개가 <b>거의 함께</b> 닳았어요. 끝까지 알뜰하게 썼어요.":`모두 ${num(w[0])}번씩 고르게 닳았어요.`:d?`<b>두 덩어리가 이미 다 닳았어요.</b> 나머지는 ${num(w[0])}번밖에 안 썼는데도요.`:`바쁜 두 곳은 ${num(w[3])}번, 나머지는 ${num(w[0])}번이에요.`}</p>`; },
     r:`이걸 웨어 레벨링이라고 해요. 여기서는 1,000번 한도에 닿는 때가 약 2,200번에서 12,000번으로 늦춰졌어요.`,
     hud:S=>[["지운 횟수",num(S.wn)+"번",0],["다 닳은 덩어리",wear(S).filter(v=>v>=LIM).length+"개",1]],
     scene:S=>{ const w=wear(S), B=chart(w,{sp:50,w:38,d:70,unit:.15,id:"we",lag:0,tone:i=>w[i]>=LIM?"bad":w[i]>=600?"sun":"teal"}), k=S.wl?6:3; return {B,L:[above(B[k],w[k]>=LIM?"다 닳음":`${num(w[k])}번`,{tone:w[k]>=LIM?"bad":"sun"})],V:[[-275,0,185],[0,0,170]]}; }},
    {n:"여러 장 묶기",k:"직접 해보기",h:"디스크 네 장을 하나처럼 써요",legend:"디스크 한 장은 4TB예요. 1·2번, 3·4번이 서로 짝이에요.",
     b:`<p><b>RAID</b>는 여러 장을 묶는 방법이에요. 0은 나눠 담고, 1은 똑같이 두 벌, 5는 되살릴 <b>짝</b>을 섞어 둬요. 디스크를 고장 내 보세요.</p>`,
     c:S=>ctl(picks("묶는 방법","rk",R,S.rk)+picks("고장 난 디스크","dd",["없음","1번","1·2번","1·3번"],S.dd))+`<p>${!S.dd?["가장 넓고 빨라요. 대신 지켜 주는 게 없어요.","절반만 쓰지만 짝꿍에 똑같은 글이 있어요.","한 장 몫만 내주고 고장에 대비해요."][S.rk]:lives(S)?`${S.rk===1?"짝꿍에 같은 글이 있어서":"남은 글과 짝으로 계산해서"} <b>모두 되살려요.</b>`:S.rk===0?"나눠 담은 조각이 빠져서 <b>파일이 못 쓰게 돼요.</b>":S.rk===1?"짝꿍이 함께 고장 나서 <b>그 글을 잃었어요.</b>":"두 장이 한꺼번에 고장 나면 <b>못 되살려요.</b>"}</p>`,
     r:`네 장을 둘씩 짝지어 나눠 담는 건 RAID 10이라고도 해요. RAID는 백업이 아니에요. 실수로 지우면 다 같이 지워져요.`,
     hud:S=>[["쓸 수 있는 크기",CAP[S.rk]+"TB",0],["내 글",lives(S)?"안전해요":"잃었어요",1]],
     scene:S=>{ const X=i=>-240+i*160, d=DEAD[S.dd], B=seq(4,i=>hdd("rd"+i,X(i),75,{w:124,d:104,h:26,st:d.includes(i)?"bad":"ok",a:i*.21})); LAY[S.rk].forEach((r,z)=>r.forEach((t,i)=>B.push(part("pack","bk"+i+z,X(i),-60,{w:62,d:44,h:34,z:z*36,text:t,fs:17,m:d.includes(i)?"off":t==="짝"?"sun":["acc","violet","green"][z]})))); return {B,L:seq(4,i=>under(B[i],d.includes(i)?"고장":`${i+1}번`,{tone:d.includes(i)?"bad":"mute"}))}; }},
    {n:"짝으로 되살리기",k:"직접 해보기",h:"사라진 숫자를 계산해 내요",legend:"노랑은 짝, 초록은 계산해서 되살린 글이에요.",
     b:`<p>RAID 5의 짝은 자리마다 <b>1의 개수가 짝수</b>가 되게 정한 값이에요. 이 계산이 <b>XOR</b>이에요. 한 장이 사라져도 나머지로 알아낼 수 있어요.</p>`,
     c:S=>{ const v=vals(S), o=[0,1,2,3].filter(i=>i!==S.lost); return ctl(range("1번에 적은 수","va",S.va,0,15,1,S.va,"0","15")+range("2번에 적은 수","vb",S.vb,0,15,1,S.vb,"0","15")+picks("잃어버린 디스크","lost",DN,S.lost))+`<p>${o.map(i=>bin(v[i])).join(" ⊕ ")} = <b>${bin(v[S.lost])}</b>. ${S.lost===3?"짝을 다시 만들었어요.":`${DN[S.lost]}의 ${v[S.lost]}과 똑같아요.`}</p>`; },
     hud:S=>[["되살린 값",bin(vals(S)[S.lost]),1]],
     scene:S=>{ const v=vals(S), X=i=>-240+i*160, B=seq(4,i=>hdd("rd"+i,X(i),75,{w:124,d:104,h:26,st:i===S.lost?"bad":"ok",a:i*.21})); v.forEach((n,i)=>[...bin(n)].forEach((b,z)=>B.push(part("pack","bt"+i+z,X(i),-60,{w:56,d:44,h:30,z:(3-z)*32,text:b,fs:20,m:i===S.lost?"green":+b?(i===3?"sun":"violet"):"steel"})))); return {B,L:seq(4,i=>under(B[i],i===S.lost?`${DN[i]} 고장`:i===3?"짝":`${DN[i]}: ${v[i]}`,{tone:i===S.lost?"bad":i===3?"sun":"mute"}))}; }}
  ];
  return {id:"disk",title:"디스크와 SSD",sub:"도는 판과 전자 칸. 생김새를 알면 왜 빠르고 느린지 보여요.",legend:SIM,key:"하드 디스크 HDD SSD seek 회전 지연 SCAN SSTF 플래시 페이지 블록 웨어 레벨링 쓰기 증폭 RAID 패리티 XOR TRIM",
    init:()=>{ const S={step:0,dist:40,rp:1,ck:0,way:0,vn:8,full:6,wl:0,wn:2500,rk:2,dd:0,va:11,vb:5,lost:0}; fresh(S); return S; },
    enter:S=>{ if(S.step===3) fresh(S); },
    acts:{write:S=>{ let c=S.blk[S.on]; const i=c.indexOf("."); if(i<0||c.length-i<4){ S.msg=2; return; } c=c.replaceAll("a","x"); S.blk[S.on]=c.slice(0,i)+"aaaa"+c.slice(i+4); S.ask+=4; S.real+=4; S.msg=1; },
      clean:S=>{ S.blk[1-S.on]="aaaa............"; S.blk[S.on]="................"; S.on=1-S.on; S.real+=4; S.er++; S.msg=3; }},
    goals:[["찾기와 돌기",0],["차례로 읽기와 여기저기 읽기",1],["디스크 스케줄링",2],["SSD의 쪽과 덩어리",3],["쓰기 증폭",4],["고르게 닳게 하기",5],["RAID와 되살리기",7]],
    hud:S=>T[S.step].hud(S),steps:T};
})();

const CACHEW=(()=>{
  const me=(o={})=>part("laptop","me",-270,0,{ui:"blank",...o}), ram=(x,y,cells,o={})=>part("osRam4","ram",x,y,{cells,...o}), hd=(x,y,o={})=>part("osDisk","hd",x,y,o);
  const FILE=8, RAM=16, mem=S=>{ const c=Math.min(FILE,RAM-S.ap); return {c,free:RAM-S.ap-c,hit:c/FILE}; };
  // 미리 읽기: 한 번 다녀오는 데 10ms, 4KB 한 쪽을 나르는 데 0.03ms. 64쪽을 읽어요
  const WIN=[1,2,4,8,16,32], ahead=S=>{ const k=WIN[S.wd], trip=S.pat?64:64/k; return {k,trip,load:trip*k,t:trip*10+trip*k*.03}; };
  // 10분 동안 1초에 4번, 30쪽 가운데 인기 있는 쪽을 더 자주 고쳐요. 간격마다 바뀐 쪽만 한 번씩 내려써요
  const EV=[1,5,15,30,60], flush=memo(t=>{ const r=rng(17), w=seq(30,i=>1/(i+1)), sum=w.reduce((a,b)=>a+b); let n=0, one=null; const set=new Set(); for(let s=0;s<600;s++){ for(let j=0;j<4;j++){ let u=r()*sum, k=0; while(k<29&&(u-=w[k])>0) k++; set.add(k); } if((s+1)%t===0){ n+=set.size; one??=[...set]; set.clear(); } } return {n,one}; });
  const GR=[1,10,100,1000], COST=[10,1], tf=(g,d)=>1000/g*COST[d];
  const RN=["처음","새 파일에 쓰기","꼭 적어 달라고 하기","이름 바꾸기","폴더도 적어 달라고 하기"];
  const M=[["그냥 덮어쓰기",["쓰기 전","비우고 나서","쓰는 도중","다 쓴 뒤","한참 뒤"],["옛 글","빈 파일","반쪽 글","새 글","새 글"]],
    ["확인 없이 이름 바꾸기",["쓰기 전","새 파일 쓰는 중","새 파일 다 씀","이름 바꾼 뒤","한참 뒤"],["옛 글","옛 글","옛 글","빈 파일일 수도","새 글"]],
    ["적힌 것 확인하고 바꾸기",["쓰기 전","새 파일 쓰는 중","적힌 것 확인","이름 바꾼 뒤","한참 뒤"],["옛 글","옛 글","옛 글","옛 글 아니면 새 글","새 글"]]], broke=t=>/빈|반쪽/.test(t);
  const U=800, sp=20, usb=S=>Math.min(U,S.ut*sp);
  const T=[
    {n:"저장 단추",k:"직접 해보기",h:"저장했는데 아직 디스크에 없어요",legend:"노랑은 고쳤지만 아직 디스크에 안 적힌 글이에요.",
     b:`<p>디스크는 느려요. 그래서 운영체제는 글을 <b>메모리에 먼저</b> 받아 두고 “저장했어요”라고 답해요. 가계부를 쪽지에 적어 뒀다가 저녁에 옮기는 것과 같아요.</p>`,
     c:S=>ctl(picks("시간을 옮겨 보세요","sv",["글 쓰는 중","저장 누름","조금 뒤"],S.sv))+`<p>${["새 글은 아직 앱 안에만 있어요.","화면에는 ‘저장됨’이라고 나와요. 하지만 <b>디스크에는 옛 글</b>이에요. 지금 전원이 꺼지면 새 글을 잃어요.","운영체제가 한가할 때 디스크로 내려썼어요. 이제 꺼져도 남아요."][S.sv]}</p>`,
     r:`쪽지처럼 메모리에 담아 두는 자리를 페이지 캐시라고 해요. 중요한 글을 다루는 앱은 바로 적어 달라고 따로 부탁해요.`,
     hud:S=>[["메모리",S.sv?"새 글":"옛 글",0],["디스크",S.sv===2?"새 글":"옛 글",1]],
     scene:S=>{ const a=me({text:["쓰는 중","저장됨","저장됨"][S.sv],fs:19}), r=ram(-20,0,["......","..ss..","..gg.."][S.sv]), h=hd(240,0), p=S.sv?[part("doc","pg",S.sv===1?-20:240,S.sv===1?-70:-90,{m:S.sv===1?"sun":"green",h:50,w:42})]:[]; return {B:[a,r,h,...p],L:[under(a,"글 쓰는 앱"),under(r,S.sv===1?"메모리: 새 글":"메모리",{tone:S.sv===1?"sun":"mute"}),under(h,S.sv===2?"디스크: 새 글":"디스크: 옛 글",{tone:S.sv===2?"ok":S.sv?"bad":"mute"})],W:[{...link(a,r),flow:S.sv===1?go2(1.1):null},{...link(r,h),flow:S.sv===2?go2(1.1,"green"):null}],V:[[-20,-70,90]]}; }},
    {n:"남겨 두기",k:"직접 해보기",h:"빈 메모리는 노는 메모리예요",legend:"메모리 16GB, 자주 읽는 파일이 8GB라고 본 예시예요.",
     b:`<p>한 번 읽은 파일은 메모리에 <b>남겨 둬요.</b> 또 읽을 때 디스크에 안 가려고요. 앱이 메모리를 더 달라고 하면 그 자리를 내줘요.</p>`,
     c:S=>{ const m=mem(S); return ctl(range("앱들이 쓰는 메모리","ap",S.ap,2,15,1,S.ap+"GB","2GB","15GB"))+`<p>빈 메모리는 ${m.free}GB뿐이지만, 남겨 둔 파일 ${m.c}GB는 언제든 비울 수 있어요. ${m.hit<1?`파일을 1,000번 읽으면 디스크에는 <b>${num(1000*(1-m.hit))}번</b> 가요.`:"파일 8GB가 다 메모리에 있어서 디스크에 <b>안 가도 돼요.</b>"}</p>`; },
     r:`리눅스에서 빈 메모리가 거의 없다고 나와도 보통 괜찮아요. ‘쓸 수 있는 메모리’(available)를 봐야 해요. 파일을 골고루 읽는다고 보고 셌어요.`,
     hud:S=>{ const m=mem(S); return [["남겨 둔 파일",m.c+"GB",0],["빈 메모리",m.free+"GB",0],["디스크에 안 가는 비율",pct(m.hit),1]]; },
     scene:S=>{ const m=mem(S), u=13, X=-90, o={w:150,d:110}, B=[part("bar","m0",X,0,{...o,h:S.ap*u,m:"navy"}),part("bar","m1",X,0,{...o,z:S.ap*u,h:m.c*u,m:"sun"}),...(m.free?[part("bar","m2",X,0,{...o,z:(S.ap+m.c)*u,h:m.free*u,m:"white"})]:[]), hd(200,0,{st:m.hit<.5?"busy":"ok"})], side=(id,z,text,tone)=>({id,x:X-125,y:45,z,dy:0,text,tone}); return {B,L:[side("a",S.ap*u/2,"앱","mute"),side("c",(S.ap+m.c/2)*u,"남겨 둔 파일","sun"),...(m.free?[side("f",(S.ap+m.c+m.free/2)*u,"빈 곳","mute")]:[]),under(B.at(-1),"디스크")],W:[{p:[[120,0,2],[0,0,2]],tone:"road",flow:m.hit<1?go2(m.hit<.5?1:2.4,"bad",1):null}],V:[[X,0,220]]}; }},
    {n:"미리 읽기",k:"직접 해보기",h:"다음에 읽을 쪽을 짐작해요",legend:"한 번 다녀오는 데 10ms, 한 쪽 나르는 데 0.03ms로 계산했어요.",
     b:`<p>1쪽, 2쪽을 차례로 읽으면 다음은 3쪽일 거예요. 그래서 간 김에 <b>뒤쪽까지 한꺼번에</b> 가져와요. 모두 64쪽을 읽어 봐요.</p>`,
     c:S=>{ const a=ahead(S); return ctl(range("한 번에 가져올 쪽","wd",S.wd,0,5,1,a.k+"쪽","1쪽","32쪽")+picks("읽는 순서","pat",["차례대로","여기저기"],S.pat))+`<p>디스크에 ${a.trip}번 다녀와서 <b>${ms(a.t)}</b> 걸려요. ${S.pat?a.k>1?`가져온 ${num(a.load)}쪽 가운데 64쪽만 썼어요.`:"쓸 쪽만 가져왔어요.":a.k>1?"다음 쪽이 이미 메모리에 와 있어요.":"쪽마다 기다려요."}</p>`; },
     r:`미리 읽기(read-ahead)라고 해요. 운영체제는 차례대로 읽는지 지켜보다가 양을 늘리고, 여기저기 읽으면 줄여요.`,
     hud:S=>[["다녀온 횟수",ahead(S).trip+"번",0],["걸린 시간",ms(ahead(S).t),1]],
     scene:S=>{ const a=ahead(S), h=hd(-250,0), c=part("osCells","win",40,0,{w:270,d:170,h:14,c:8,k:12,cells:seq(32,i=>i>=a.k?".":!S.pat?"a":i===0?"s":"x").join("")}), me2=part("laptop","me",320,0,{w:100,d:76,h:78}); return {B:[h,c,me2],L:[under(h,"디스크"),{id:"w",x:40,y:85,z:0,dy:34,text:`한 번에 ${a.k}쪽`,tone:"sun"},under(me2,"읽는 앱")],W:[{...link(h,c),flow:go2(1.2)},{...link(c,me2),flow:go2(S.pat||a.k===1?2.4:1,S.pat?"bad":"green")}]}; }},
    {n:"언제 내려쓰나",k:"직접 해보기",h:"모아 쓰면 덜 쓰지만 더 잃어요",legend:SIM,
     b:`<p>10분 동안 글을 <b>2,400번</b> 고쳤어요. 같은 쪽을 여러 번 고쳤다면 마지막 모습만 디스크에 적으면 돼요. 내려쓰는 간격을 바꿔 보세요.</p>`,
     c:S=>{ const t=EV[S.ev], f=flush(t); return ctl(range("내려쓰는 간격","ev",S.ev,0,4,1,t+"초","1초","60초"))+`<p>디스크에는 <b>${num(f.n)}쪽</b>만 적었어요. 그 대신 갑자기 꺼지면 많으면 <b>${t}초</b> 동안 고친 것을 잃어요.</p>`; },
     r:`리눅스는 따로 정하지 않으면 5초마다 살펴보고, 고친 지 30초가 넘은 쪽부터 내려써요. 메모리에 너무 많이 쌓여도 내려써요.`,
     hud:S=>[["디스크에 쓴 쪽",num(flush(EV[S.ev]).n)+"쪽",1],["잃을 수 있는 시간",EV[S.ev]+"초",0]],
     scene:S=>{ const f=flush(EV[S.ev]), c=part("osCells","pc",-80,0,{w:280,d:220,h:14,c:6,k:12,cells:seq(30,i=>f.one.includes(i)?"s":"w").join("")}), k=part("clock","ck",-315,-20,{t:EV[S.ev]/60}), h=hd(240,0); return {B:[c,k,h],L:[{id:"pl",x:-80,y:110,z:0,dy:44,text:`노란 ${f.one.length}쪽을 고쳤어요`,tone:"sun"},under(k,EV[S.ev]+"초마다"),under(h,"디스크")],W:[{...link(c,h),flow:go2(.8+EV[S.ev]/16)}]}; }},
    {n:"꼭 적어 주세요",k:"직접 해보기",h:"확실히 적으려면 기다려야 해요",legend:"한 번 확인에 하드 디스크 10ms, SSD 1ms로 본 예시예요. 막대는 한 칸에 10배씩 커져요.",
     b:`<p><b>fsync</b>는 “디스크에 다 적힐 때까지 기다릴게요”라는 부탁이에요. 거래 1,000건을 적으면서 몇 건마다 부탁할까요?</p>`,
     c:S=>ctl(range("한 번에 묶을 거래","gr",S.gr,0,3,1,num(GR[S.gr])+"건","1건마다","1,000건")+picks("저장 장치","dv",["하드 디스크","SSD"],S.dv))+`<p>${num(1000/GR[S.gr])}번 기다려서 <b>${ms(tf(GR[S.gr],S.dv))}</b> 걸려요. ${S.gr?`부탁하기 바로 전에 꺼지면 ${num(GR[S.gr])}건까지 잃을 수 있어요.`:"가장 안전하고 가장 느려요."}</p>`,
     r:`데이터베이스는 거의 동시에 온 거래를 묶어 한 번에 적고, 다 적힌 뒤에 “끝났어요”라고 답해요. 안전하면서도 빨라요.`,
     hud:S=>[["기다린 횟수",num(1000/GR[S.gr])+"번",0],["걸린 시간",ms(tf(GR[S.gr],S.dv)),1]],
     scene:S=>{ const v=GR.map(g=>tf(g,S.dv)), h=S.dv?part("osCells","sd",-240,0,{ssd:1,cells:"tttttttt",w:130,d:90,h:14}):hd(-255,0), B=GR.map((g,i)=>part("bar","g"+i,-20+i*105,0,{w:64,d:62,h:12+Math.log10(v[i])*36,m:i===S.gr?"sun":"acc",grow:1})); return {B:[h,...B],L:[under(h,S.dv?"SSD":"하드 디스크"),above(B[S.gr],ms(v[S.gr]),{tone:"sun"}),under(B[0],"1건씩"),under(B[3],"1,000건씩")],V:[[-20,0,185]]}; }},
    {n:"이름 바꾸기",k:"직접 해보기",h:"새 파일을 다 쓰고 이름만 바꿔요",legend:EX,
     b:`<p>옛 글 위에 바로 쓰면 도중에 망가질 수 있어요. 그래서 <b>새 파일</b>에 다 쓴 뒤, 이름표만 살짝 옮겨 달아요.</p>`,
     c:S=>ctl(range("차례","rn",S.rn,0,4,1,(S.rn+1)+" / 5","처음","끝"))+`<p><b>${RN[S.rn]}.</b> ${["이름표가 옛 글을 가리켜요.","옛 글은 손대지 않았어요. 언제 멈춰도 괜찮아요.","새 글이 디스크에 다 적힐 때까지 기다려요.","이름표를 <b>단번에</b> 옮겨 달아요. 반쯤 바뀐 모습은 보이지 않아요.","이름표를 옮긴 일까지 디스크에 남겨요. 이제 끝났어요."][S.rn]}</p>`,
     r:`글 편집기와 앱 설정 저장에 널리 쓰는 방법이에요. 이름 바꾸기는 되거나 안 되거나 둘 중 하나라서 믿을 수 있어요.`,
     hud:S=>[["글.txt를 열면",S.rn>=3?"새 글":"옛 글",1],["새 파일",["없음","쓰는 중","다 적힘","이름 얻음","이름 얻음"][S.rn],0]],
     scene:S=>{ const n=S.rn, a=part("pack","nm",-230,0,{w:110,d:38,h:40,text:"글.txt",fs:18}), o=part("doc","old",110,-95,{w:80,d:30,h:100,m:n>=3?"off":"white"}), w=n?[part("doc","new",110,95,{w:80,d:30,h:n===1?56:100,m:n===1?"sun":"green"})]:[], tmp=n&&n<3?[part("pack","tmp",-230,120,{w:110,d:34,h:34,text:"글.새것",fs:16,m:"sun"})]:[], d=n===4?[part("safe","ok",-230,-130,{w:56,d:50,h:56,icon:"check",m:"green"})]:[]; return {B:[a,o,...w,...tmp,...d],L:[above(o,n>=3?"이제 안 쓰는 옛 글":"옛 글",{tone:"mute"}),...(w[0]?[under(w[0],n===1?"새 글 (쓰는 중)":"새 글",{tone:n===1?"sun":"ok"})]:[]),...(d[0]?[above(d[0],"폴더까지 적음",{tone:"ok"})]:[])],W:[n>=3?{...link(a,w[0],{at:-60}),flow:go2(1.4,"green")}:{...link(a,o,{at:-60}),flow:go2(1.4)},...(tmp[0]?[link(tmp[0],w[0],{at:-20})]:[])],V:[[110,95,0],[-230,130,0]]}; }},
    {n:"정전",k:"직접 해보기",h:"언제 꺼지면 무엇이 남을까요?",legend:"빨강은 글이 망가질 수 있는 때예요. 글.txt를 열었을 때 보이는 모습이에요.",
     b:`<p>글을 고쳐 저장하는 동안 전원이 나갔어요. 세 가지 방법에서 때를 옮겨 가며 비교해 보세요.</p>`,
     c:S=>{ const m=M[S.how]; return ctl(picks("저장하는 방법","how",M.map(x=>x[0]),S.how)+range("꺼진 때","pw",S.pw,0,4,1,m[1][S.pw],"처음","끝"))+`<p>다시 켜면 <b>${m[2][S.pw]}</b>. ${broke(m[2][S.pw])?"옛 글도 새 글도 온전하지 않아요.":"온전한 글이 남아 있어요."} 이 방법은 위험한 때가 다섯 번 중 <b>${m[2].filter(broke).length}번</b>이에요.</p>`; },
     r:`두 번째 방법에서 정말 비는지는 파일 시스템마다 달라요. 겉으로 멀쩡해 보여서 더 놓치기 쉬워요.`,
     hud:S=>[["꺼진 때",M[S.how][1][S.pw],0],["남은 글",broke(M[S.how][2][S.pw])?"망가짐":"온전해요",1]],
     scene:S=>{ const m=M[S.how][2], B=m.map((t,i)=>part("doc","d"+i,-250+i*125,0,{w:70,d:28,z:i===S.pw?26:0,h:t==="반쪽 글"?48:t==="빈 파일"?20:92,m:broke(t)?"bad":t==="옛 글"?"white":t==="새 글"?"green":"teal"})), q=part("pad","pd",-250+S.pw*125,0,{w:104,d:70,h:14,m:"sun"}); return {B:[...B.map(b=>b.z?{...b,z:14}:b),q],L:[{...above(B[S.pw],m[S.pw],{tone:broke(m[S.pw])?"bad":"ok"}),z:14+B[S.pw].h},...B.map((b,i)=>({...under(b,`${i+1}`),y:b.y+b.d/2+22,z:0,dy:34})).filter((_,i)=>i!==S.pw)],W:B.slice(1).map((b,i)=>link(B[i],b))}; }},
    {n:"USB 빼기",k:"직접 해보기",h:"복사가 끝난 줄 알았는데요",legend:"800MB를 1초에 20MB씩 적는 USB로 계산했어요.",
     b:`<p>큰 영상을 USB로 옮겼어요. 화면은 금방 100%가 됐지만, 아직 <b>메모리에서 USB로</b> 내려쓰는 중이에요.</p>`,
     c:S=>{ const left=(U-usb(S))/sp; return ctl(range("복사를 시작한 뒤","ut",S.ut,2,60,2,S.ut+"초","2초","60초")+picks("USB를 어떻게 할까요?","pull",["그냥 뽑기","꺼내기 누르고 뽑기"],S.pull))+`<p>${S.pull?left?`남은 ${left}초 동안 마저 적고 “이제 빼도 돼요”라고 알려 줘요. <b>영상이 온전해요.</b>`:"이미 다 적어서 바로 빼도 된다고 알려 줘요.":left?`<b>${num(U-usb(S))}MB</b>를 못 적었어요. 영상이 중간에 끊기거나 안 열려요.`:"다 적힌 뒤라서 운 좋게 괜찮아요. 눈으로는 알 수 없었어요."}</p>`; },
     r:`윈도우는 USB에 쓰기를 미루지 않는 설정이 기본이라 위험이 덜해요. 그래도 쓰는 도중에 빼면 망가질 수 있어요.`,
     hud:S=>[["화면 표시","100%",0],["실제로 적힌 양",pct((S.pull?U:usb(S))/U),1]],
     scene:S=>{ const done=S.pull?U:usb(S), n=Math.round(done/U*24), a=me({text:"100%",fs:24}), bad=done<U, x=170, B=[a,part("bar","plug",x-112,0,{w:36,d:40,h:16,z:4,m:"steel"}),part("osCells","usb",x,0,{w:180,d:96,h:24,c:8,k:8,cells:"g".repeat(n)+(bad?"b":".").repeat(24-n)})]; return {B,L:[under(a,"화면에는 다 됐대요"),under(B[2],bad?`${num(U-done)}MB 모자람`:"다 적힘",{tone:bad?"bad":"ok"})],W:[{...link(a,B[1]),tone:S.pull?"road":"cut",flow:S.pull&&usb(S)<U?go2(1,"green"):null}]}; }}
  ];
  return {id:"fsync",title:"쓰기는 나중에",sub:"저장했다는 말과 정말 적힌 것 사이에는 틈이 있어요.",legend:EX,key:"페이지 캐시 page cache 더티 페이지 writeback fsync rename 원자적 교체 미리 읽기 read-ahead 안전하게 제거",
    init:()=>({step:0,sv:0,ap:5,wd:0,pat:0,ev:1,gr:0,dv:0,rn:0,how:0,pw:2,ut:10,pull:0}),
    enter:S=>{ if(S.step===0) S.sv=0; if(S.step===5) S.rn=0; },
    goals:[["메모리에 먼저 쓰기",0],["읽은 것 남겨 두기",1],["미리 읽기",2],["내려쓰는 간격",3],["fsync와 비용",4],["이름 바꿔 안전하게",5],["정전과 USB",7]],
    hud:S=>T[S.step].hud(S),steps:T};
})();

const IO=(()=>{
  const cpu=(x,y,o={})=>part("chip","cpu",x,y,{text:"CPU",fs:22,m:"acc",...o}), hd=(x,y,o={})=>part("osDisk","hd",x,y,o);
  const DEV=[["SSD에서 읽기",.1],["하드 디스크에서 읽기",10],["다음 글자 기다리기",200]], span=s=>s>=31536e3*2?`약 ${Math.round(s/31536e3)}년`:s>=86400*2?s>=86400*300?`약 ${Math.round(s/86400/30)}달`:`약 ${(s/86400).toFixed(1)}일`:num(s)+"초";
  const cnt=v=>big(v)+(v>=1e4?" 번":"번");
  const poll=S=>{ const k=S.gap+1, seen=Math.ceil(S.end/k)*k; return {k,seen,checks:seen/k}; };
  const PH=["하던 일","벨이 울림","처리하기","돌아가기"];
  // CPU가 8바이트를 옮기는 데 0.1µs, DMA는 부탁하고 끝났다는 말을 듣는 데 10µs
  const SZ=[["4KB",4096],["64KB",65536],["1MB",2**20],["16MB",2**24]], cost=S=>S.dma?.01:SZ[S.big][1]/8*.0001, t2=v=>v<1?v.toFixed(2)+"ms":v<100?v.toFixed(1)+"ms":Math.round(v)+"ms";
  // 알림 한 번 2µs, 꾸러미 하나 0.5µs
  const RT=[1e4,1e5,5e5,8e5], BT=[1,8,32,64], load=S=>RT[S.rt]*(.5+2/BT[S.bt])/1e6, wait=S=>(BT[S.bt]-1)/RT[S.rt]*1000;
  // 앞의 6박자 동안 하나씩 오고, 두 박자마다 하나씩 꺼내요
  const buf=S=>{ const q=[], out=[], lost=[]; for(let t=1;t<=S.tm;t++){ if(t<=6) (q.length<S.cap?q:lost).push(t); if(t%2===0&&q.length) out.push(q.shift()); } return {q,out,lost}; };
  const APP=["글쓰기","사진","게임","음악","지도","영상"], KIT=[["doc","프린터"],["photo","카메라"],["bell","스피커"],["globe","랜카드"],["save","저장 장치"],["key","키보드"]], pairs=S=>S.os?S.na+S.nd:S.na*S.nd;
  const KEY=[["키보드","‘ㅎ’ 자리를 눌렀어요. 키보드는 글자가 아니라 <b>몇 번 단추</b>인지만 알아요."],["CPU","키보드 쪽에서 알림이 와요. CPU는 하던 일을 잠깐 멈춰요."],["드라이버","단추 번호를 읽어서 운영체제가 아는 말로 바꿔요."],["버퍼","앱이 바쁠 수도 있으니 줄에 잠깐 세워 둬요."],["앱","앱이 줄에서 꺼내 한글로 모으고 화면에 그려요."]];
  const T=[
    {n:"기다리는 시간",k:"직접 해보기",h:"장치는 CPU보다 아주 느려요",legend:"CPU가 1초에 30억 박자를 센다고 보고 계산했어요.",
     b:`<p>키보드, 디스크, 화면과 주고받는 일을 <b>입출력</b>이라고 해요. 물을 올려 두고 끓기를 기다리는 것과 비슷해요. CPU에게는 이 시간이 아주 길어요.</p>`,
     c:S=>{ const c=DEV[S.dv][1]*3e6; return ctl(picks("무엇을 기다릴까요?","dv",DEV.map(d=>d[0]),S.dv))+`<p>${DEV[S.dv][1]}ms 동안 CPU는 <b>${big(c)} 박자</b>를 셀 수 있어요. 한 박자를 1초로 늘리면 <b>${span(c)}</b>을 기다리는 셈이에요.</p>`; },
     r:`그래서 운영체제는 기다리는 동안 CPU를 놀리지 않고 다른 프로그램에 넘겨줘요.`,
     hud:S=>[["기다리는 시간",DEV[S.dv][1]+"ms",0],["그동안 셀 박자",big(DEV[S.dv][1]*3e6),1]],
     scene:S=>{ const a=cpu(-190,0,{w:120,d:120,h:36}), d=S.dv===2?part("laptop","kb",210,0,{w:130,d:98,h:96}):S.dv?hd(210,0,{w:160,d:136}):part("osCells","sd",210,0,{ssd:1,cells:"tttttttt",w:160,d:106,h:16}), k=part("clock","ck",20,-110,{t:[.04,.4,.9][S.dv],st:S.dv===2?"bad":"ok",h:92}); return {B:[a,d,k],L:[under(a,"벌써 부탁을 끝낸 CPU"),under(d,["SSD","하드 디스크","사람의 손"][S.dv]),above(k,DEV[S.dv][1]+"ms",{tone:"sun",dy:-20})],W:[{...link(a,d),flow:go2([.8,2.4,5][S.dv],"sun",1)}]}; }},
    {n:"폴링",k:"직접 해보기",h:"다 됐는지 자꾸 들여다봐요",legend:"노랑은 물어본 때, 초록은 다 된 걸 안 때, 빨간 깃발은 정말 다 된 때예요.",
     b:`<p>냄비 뚜껑을 자꾸 열어 보듯, CPU가 장치에 “다 됐어?” 하고 되풀이해 묻는 방법이 <b>폴링</b>이에요.</p>`,
     c:S=>{ const p=poll(S); return ctl(range("정말 다 된 때","end",S.end,1,12,1,S.end+"박자","1","12")+picks("물어보는 간격","gap",["1박자","2박자","3박자","4박자"],S.gap))+`<p>${p.checks}번 물어봤고, ${p.seen===S.end?"다 되자마자 알았어요.":`다 된 지 <b>${p.seen-S.end}박자 뒤</b>에 알았어요.`} ${p.k===1?"빨리 알지만 다른 일을 못 해요.":"드물게 물으면 편하지만 늦게 알 수 있어요."}</p>`; },
     r:`답이 아주 금방 올 때는 폴링이 더 나을 때도 있어요. 아주 빠른 SSD나 통신 장치에서 쓰기도 해요.`,
     hud:S=>[["물어본 횟수",poll(S).checks+"번",0],["늦게 안 만큼",poll(S).seen-S.end+"박자",1]],
     scene:S=>{ const p=poll(S), a=cpu(-200,-130), d=hd(180,-130), B=seq(12,i=>{ const t=i+1, ask=t<=p.seen&&t%p.k===0; return part("pack","t"+t,-275+i*50,95,{w:40,d:40,h:t===p.seen?52:ask?36:16,text:t===p.seen||ask?String(t):"",fs:16,m:t===p.seen?"green":ask?"sun":"steel"}); }), f=part("bar","flag",-275+(S.end-1)*50,52,{w:14,d:14,h:58,m:"bad"}); return {B:[a,d,...B,f],L:[above(a,"다 됐어?",{tone:"sun",dy:-48}),above(d,"장치",{dy:-56}),above(f,"다 됨",{tone:"bad"})],W:[{...link(a,d),flow:go2(.5+p.k*.5)}]}; }},
    {n:"인터럽트",k:"직접 해보기",h:"다 되면 장치가 벨을 울려요",
     b:`<p>삐 소리가 나는 주전자를 쓰면 지켜볼 필요가 없어요. 장치가 “다 됐어요” 하고 부르는 신호를 <b>인터럽트</b>라고 해요.</p>`,
     c:S=>ctl(picks("차례대로 눌러 보세요","ph",PH,S.ph))+`<p>${["CPU는 장치를 잊고 문서 일을 하고 있어요.","장치가 신호를 보냈어요. CPU는 <b>어디까지 했는지</b> 적어 두고 손을 멈춰요.","알림 번호로 표를 찾아 정해진 처리 순서를 따라 해요.","적어 둔 자리로 돌아가 하던 일을 이어서 해요. 문서 일은 멈췄던 줄도 몰라요."][S.ph]}</p>`,
     r:`번호마다 할 일을 적은 표는 켤 때 운영체제가 만들어 둬요. 처리는 되도록 짧게 끝내고, 긴 일은 나중으로 미뤄요.`,
     hud:S=>[["CPU가 하는 일",["문서 일","멈추는 중","알림 처리","문서 일"][S.ph],1],["물어본 횟수","0번",0]],
     scene:S=>{ const p=S.ph, a=cpu(0,0,{w:110,d:110,m:p===1?"bad":p===2?"sun":"acc"}), d=hd(-250,0), w=part("doc","job",0,-160,{w:76,d:28,h:80,m:p===0||p===3?"green":"off"}), m=p===1||p===2?[part("pack","memo",0,130,{w:74,d:36,h:34,text:"3줄째",fs:16,m:"sun"})]:[], t=part("drawers","tb",240,0,{open:p===2?5:-1,w:120}); return {B:[a,d,w,...m,t],L:[under(d,"장치"),above(w,p===0||p===3?"문서 일":"멈춘 문서 일",{tone:p===0||p===3?"ok":"mute"}),...(m[0]?[under(m[0],"멈춘 자리",{tone:"sun"})]:[]),under(t,"알림 처리 표",{tone:p===2?"sun":"mute"})],W:[{...link(d,a),tone:p===1?"bad":"road",arrow:1,flow:p===1?go2(.8,"bad"):null},{...link(a,w),flow:p===0||p===3?go2(1.2,"green"):null},{...link(a,t),flow:p===2?go2(1.2):null}],V:[[0,130,0],[0,160,0]]}; }},
    {n:"짐꾼 DMA",k:"직접 해보기",h:"짐 나르기는 짐꾼에게 맡겨요",legend:"CPU가 8바이트를 옮기는 데 0.1µs, 맡기고 알림 받는 데 0.01ms로 본 예시예요.",
     b:`<p>디스크에서 읽은 걸 CPU가 조금씩 메모리로 옮기면 그동안 꼼짝 못 해요. <b>DMA</b>는 장치가 메모리로 <b>직접</b> 옮기게 하는 방법이에요.</p>`,
     c:S=>ctl(picks("누가 옮길까요?","dma",["CPU가 직접","짐꾼 DMA"],S.dma)+range("옮길 양","big",S.big,0,3,1,SZ[S.big][0],"4KB","16MB"))+`<p>${S.dma?`CPU는 부탁하고 알림을 받는 <b>${t2(cost(S))}</b>만 써요. 양이 늘어도 거의 그대로예요.`:`CPU가 ${cnt(SZ[S.big][1]/8)} 옮기느라 <b>${t2(cost(S))}</b> 동안 다른 일을 못 해요.`}</p>`,
     r:`요즘 저장 장치, 랜카드, 그래픽 카드는 거의 이 방식이에요. 아무 메모리나 건드리지 못하게 막는 장치(IOMMU)도 있어요.`,
     hud:S=>[["옮긴 양",SZ[S.big][0],0],["CPU가 쓴 시간",t2(cost(S)),1]],
     scene:S=>{ const d=hd(-250,70), a=cpu(0,-110,{m:S.dma?"green":"bad"}), r=part("osRam4","ram",250,70,{cells:"ssssss".slice(0,2+S.big)+"......".slice(2+S.big)}), g=S.dma?[part("hub","dma",0,70,{icon:"save",w:96,d:86})]:[]; return {B:[d,a,r,...g],L:[under(d,"디스크"),above(a,S.dma?"다른 일 하는 CPU":"짐 나르는 CPU",{dy:-48,tone:S.dma?"ok":"bad"}),under(r,"메모리"),...(S.dma?[under(g[0],"짐꾼 DMA",{tone:"sun"})]:[])],W:S.dma?[{...link(d,g[0]),flow:go2(1)},{...link(g[0],r),flow:go2(1)},link(a,g[0])]:[{p:[[-250,-1,2],[-250,-110,2],[-56,-110,2]],tone:"road",flow:go2(1.2,"bad")},{p:[[56,-110,2],[250,-110,2],[250,48,2]],tone:"road",flow:go2(1.2,"bad")}]}; }},
    {n:"모아 받기",k:"직접 해보기",h:"벨이 너무 자주 울리면요?",legend:"알림 한 번에 2µs, 꾸러미 하나에 0.5µs를 쓴다고 보고 계산했어요.",
     b:`<p>인터넷이 바쁘면 1초에 꾸러미가 수십만 개 와요. 하나마다 벨이 울리면 일을 못 해요. 그래서 <b>여러 개를 모아</b> 한 번만 울려요.</p>`,
     c:S=>{ const u=load(S); return ctl(range("1초에 오는 꾸러미","rt",S.rt,0,3,1,big(RT[S.rt])+"개","1만","80만")+picks("몇 개마다 울릴까요?","bt",BT.map(b=>b+"개"),S.bt))+`<p>${u>=1?"CPU 하나로는 <b>벨만 받다가 밀려요.</b>":`CPU의 <b>${pct(u)}</b>를 써요.`} ${S.bt?`첫 꾸러미는 다 모일 때까지 ${wait(S)<.1?"0.1ms도 안":`약 ${wait(S).toFixed(1)}ms`} 기다려요.`:"오자마자 받아서 기다림은 없어요."}</p>`; },
     r:`한가할 때는 바로 울리고, 바쁠 때만 모으는 게 좋아요. 그래서 개수와 함께 ‘늦어도 언제까지’라는 시간도 정해 둬요.`,
     hud:S=>[["1초에 울리는 벨",cnt(RT[S.rt]/BT[S.bt]),0],["CPU 사용",load(S)>=1?"100% (밀림)":pct(load(S)),1]],
     scene:S=>{ const n=[1,2,3,4][S.bt], u=Math.min(1,load(S)), g=part("hub","nic",-260,0,{icon:"globe"}), B=seq(n*n,i=>part("pack","k"+i,-70+(i%n)*34-(n-1)*17,(Math.floor(i/n)-(n-1)/2)*32,{w:30,d:28,h:24,m:"sun"})), a=cpu(110,0,{m:u>=1?"bad":u>.7?"sun":"acc"}), b=part("bar","use",280,0,{w:62,d:62,h:Math.max(5,u*150),m:u>=1?"bad":u>.7?"sun":"green",grow:1}); return {B:[g,...B,a,b],L:[under(g,"랜카드"),{id:"k",x:-70,y:(n-1)*16+14,z:0,dy:30+n*9,text:S.bt?`${BT[S.bt]}개씩 묶음`:"하나씩",tone:"sun"},above(a,"벨 받는 CPU",{tone:"mute",dy:-48}),above(b,u>=1?"꽉 참":pct(load(S)),{tone:u>=1?"bad":"mute"})],W:[{...link(g,a),flow:go2([.9,1.2,1.7,2.2][S.bt],u>=1?"bad":"sun",[4,3,2,1][S.bt])}],V:[[280,0,170]]}; }},
    {n:"버퍼",k:"직접 해보기",h:"빠르기가 다르면 잠깐 담아 둬요",legend:"노랑은 기다리는 중, 초록은 처리 끝, 빨강은 잃어버린 것이에요.",
     b:`<p>6박자 동안 하나씩 오는데, 앱은 두 박자에 하나씩 꺼내요. 잠깐 담아 두는 자리가 <b>버퍼</b>예요. 꽉 차면 새로 온 것을 잃어요.</p>`,
     c:S=>{ const b=buf(S), f=buf({...S,tm:12}).lost.length; return ctl(pickN("버퍼 자리","cap",[1,2,3,4],S.cap,"칸")+GAP+range("시각","tm",S.tm,0,12,1,S.tm+"박자","0","12"))+`<p>${S.tm?`${b.q.length}개가 기다리고 ${b.out.length}개를 처리했어요.`:"시각을 옮겨 보세요."} ${b.lost.length?`<b>${b.lost.length}개를 잃었어요.</b>`:S.tm<12&&f?"아직은 잃은 게 없어요.":f?"":S.tm===12?"하나도 안 잃었어요.":""}</p>`; },
     r:`버퍼는 잠깐 몰리는 것을 받아 줄 뿐이에요. 계속 더 빨리 들어오면 아무리 커도 결국 차요.`,
     hud:S=>{ const b=buf(S); return [["기다림",b.q.length+"개",0],["처리",b.out.length+"개",0],["잃어버림",b.lost.length+"개",1]]; },
     scene:S=>{ const b=buf(S), X=i=>-200+i*68, B=[part("osCells","bf",60,0,{w:S.cap*76+14,d:78,h:14,c:S.cap,cells:".".repeat(S.cap)}),part("belt","in",-30,-150,{w:430,d:56,h:26}),part("pad","fin",-30,178,{w:430,d:62,h:8})], x0=60-(S.cap-1)*38; seq(6,i=>{ const v=i+1, q=b.q.indexOf(v), o=b.out.indexOf(v), l=b.lost.includes(v); if(l) B.push(part("pack","p"+v,-265,-10+b.lost.indexOf(v)*44,{z:0,text:String(v),fs:17,m:"bad"})); else B.push(part("pack","p"+v,q>=0?x0+q*76:o>=0?X(o):X(5-i+Math.max(0,S.tm)),q>=0?0:o>=0?178:-150,{z:q>=0?14:o>=0?8:26,text:String(v),fs:17,m:q>=0?"sun":o>=0?"green":"card"})); }); return {B,L:[{id:"i",x:-245,y:-150,z:26,dy:-30,text:"들어오는 것",tone:"mute"},{id:"b",x:60+S.cap*24,y:39,z:0,dy:36,text:`버퍼 ${S.cap}칸`,tone:"sun"},{id:"o",x:150,y:178,z:0,dy:52,text:"처리한 것",tone:"ok"},...(b.lost.length?[{id:"l",x:-265,y:-10,z:28,dy:-30,text:"잃어버림",tone:"bad"}]:[])],V:[[-290,20,0]]}; }},
    {n:"드라이버",k:"직접 해보기",h:"장치마다 통역사가 있어요",
     b:`<p>장치는 회사마다 명령이 달라요. <b>드라이버</b>는 운영체제의 공통 부탁을 장치의 말로 바꾸는 통역사예요. 잘못 만들면 컴퓨터가 통째로 멈추기도 해요.</p>`,
     c:S=>ctl(picks("앱은 누구에게 부탁하나요?","os",["장치마다 직접","운영체제에"],S.os)+range("앱","na",S.na,1,5,1,S.na+"개","1개","5개")+range("장치","nd",S.nd,1,5,1,S.nd+"개","1개","5개"))+`<p>${S.os?`공통 부탁 ${S.na}개와 드라이버 ${S.nd}개, 모두 <b>${pairs(S)}가지</b>만 만들면 돼요.`:`앱마다 장치마다 따로 만드니 ${S.na} × ${S.nd} = <b>${pairs(S)}가지</b>예요.`}</p>`,
     hud:S=>[["만들 연결",pairs(S)+"가지",1]],
     scene:S=>{ const Y=(i,n)=>(i-(n-1)/2)*84, A=seq(S.na,i=>part("phone","ap"+i,-240,Y(i,S.na),{w:42,d:24,h:62,icon:["doc","photo","play","bell","globe"][i]})), D=seq(S.nd,i=>part("safe","dv"+i,240,Y(i,S.nd),{w:54,d:46,h:50,icon:KIT[i][0],m:"steel"})), h=S.os?[part("hub","os",0,0,{w:110,d:110,h:34,icon:"gear"}),...seq(S.nd,i=>part("pack","dr"+i,142,Y(i,S.nd),{w:40,d:34,h:28,m:"sun"}))]:[]; return {B:[...A,...D,...h],L:[above(A[0],"앱"),above(D[0],"장치"),...(S.os?[above(h[0],"운영체제",{dy:-52}),under(h.at(-1),"드라이버",{tone:"sun"})]:[])],W:S.os?[...A.map(a=>({...link(a,h[0],{at:-130}),flow:go2(1.6,"sun",1)})),...D.map((d,i)=>link(h[0],h[1+i],{at:88})),...D.map((d,i)=>link(h[1+i],d))]:A.flatMap((a,i)=>D.map((d,j)=>({p:[[-208,a.y+a.d/2,2],[204,d.y+d.d/2,2]],tone:"bad"})))}; }},
    {n:"키 하나의 길",k:"직접 해보기",h:"‘ㅎ’을 누르면 무슨 일이 생기나요?",
     b:`<p>지금까지 배운 것을 이어 봐요. 글자 하나가 손끝에서 화면까지 가는 길이에요.</p>`,
     c:S=>ctl(range("글자를 따라가요","ks",S.ks,0,4,1,KEY[S.ks][0],"누르기","화면"))+`<p><b>${S.ks+1}. ${KEY[S.ks][0]}</b><br>${KEY[S.ks][1]}</p>`,
     r:`USB 키보드는 스스로 부르지 못해요. 컴퓨터 쪽 장치가 짧은 간격으로 물어보다가 눌린 게 있으면 CPU에 알려요.`,
     hud:S=>[["지금 있는 곳",KEY[S.ks][0],1],["남은 곳",4-S.ks+"곳",0]],
     scene:S=>{ const x=i=>-290+i*145, k=S.ks, B=[part("laptop","kb",x(0),0,{w:104,d:80,h:80,ui:"blank",text:k===4?"ㅎ":"",fs:30}),cpu(x(1),0,{m:k===1?"sun":"acc",w:84,d:84}),part("safe","drv",x(2),0,{icon:"gear",m:k===2?"sun":"steel"}),part("osCells","q",x(3),0,{w:104,d:56,h:16,c:3,cells:k===3?"..s":"...",tx:k===3?["","","ㅎ"]:undefined}),part("monitor","app",x(4),0,{text:k===4?"ㅎ":"_",fs:34})], top=[80,30,70,24,112][k], b=B[k]; return {B:[...B,...(k===3||k===4?[]:[part("pack","ch",x(k),0,{z:top+4,w:36,d:32,h:28,text:["ㅎ","벨","ㅎ"][k],fs:16,m:"sun"})])],L:B.map((b,i)=>under(b,KEY[i][0],{tone:i===k?"sun":"mute"})),W:B.slice(1).map((b,i)=>({...link(B[i],b),flow:i===k-1?go2(1):null})),V:[[x(0),0,130]]}; }}
  ];
  return {id:"io",title:"입출력과 인터럽트",sub:"느린 장치에 일을 맡기고, CPU는 그동안 다른 일을 해요.",legend:EX,key:"I/O 폴링 polling 인터럽트 interrupt DMA 버퍼 드라이버 NAPI coalescing",
    init:()=>({step:0,dv:1,end:5,gap:1,ph:0,dma:0,big:2,rt:3,bt:0,cap:2,tm:4,os:0,na:3,nd:4,ks:0}),
    enter:S=>{ if(S.step===2) S.ph=0; if(S.step===7) S.ks=0; },
    goals:[["느린 장치와 빠른 CPU",0],["폴링",1],["인터럽트",2],["짐꾼 DMA",3],["알림 모아 받기",4],["버퍼의 역할",5],["드라이버와 키 하나의 길",7]],
    hud:S=>T[S.step].hud(S),steps:T};
})();

const PERM=(()=>{
  const LET="rwx", rwx=d=>[4,2,1].map((b,i)=>d&b?LET[i]:"-").join(""), WHO=["주인","그룹","그 밖"], man1=(id,x,y,m="acc",h=62)=>part("person",id,x,y,{w:40,d:40,h,m});
  const FOLK=[["새봄","주인"],["하늘","신문부"],["바다","처음 온 사람"]], RIGHT=[6,4,0], ask1=S=>!!(RIGHT[S.who]&(S.want?2:4));
  const dig=S=>[S.o,S.g,S.e], full=S=>dig(S).join(""), togg=(S,k,t)=>`<div class="lb">${t} <b>${S[k]}</b></div><div class="picks">${["읽기 4","쓰기 2","실행 1"].map((n,i)=>{ const b=[4,2,1][i]; return `<button type="button" data-act="${k}${b}" aria-pressed="${!!(S[k]&b)}">${n}</button>`; }).join("")}</div>`;
  const flips={}; for(const k of ["o","g","e"]) for(const b of [4,2,1]) flips[k+b]=S=>{ S[k]^=b; };
  const DO=[["목록 보기","search",f=>f&4],["파일 열기","doc",f=>f&1],["파일 지우기","x",f=>(f&3)===3]];
  // 친구(그 밖의 사람)가 /home/새봄/사진/바다.jpg를 열 때 막히는 곳
  const HP=[0o700,0o711,0o755], FP=[0o600,0o644], stops=S=>[[0o755,1],[HP[S.hp],1],[0o755,1],[FP[S.fp],4]].findIndex(([m,b])=>!(m&7&b));
  const JOB=[["내 글 고치기",0,"doc"],["프로그램 깔기",1,"save"],["모두의 설정 바꾸기",1,"gear"]];
  const AIM=[["누리집 글 보기","eye"],["누리집 글 고치기","doc"],["방문 기록 지우기","x"],["다른 사람의 파일","mail"],["비밀번호 목록","key"],["시스템 프로그램","gear"]], REACH=[6,3,1];
  const NEED=[1,0,4], APPS1=["지도","손전등","사진 꾸미기"], AI=["globe","bolt","photo"], PM=[["위치","globe"],["연락처","mail"],["사진","photo"]];
  const TRY=[["그림 그리기","photo","화면에 그리기는 상자가 없어도 걱정할 일이 아니에요.","화면에 그리기는 상자 안에서도 본체에 부탁해서 할 수 있어요."],["내 파일 읽기","doc","웹 페이지가 내 문서를 <b>마음대로 읽어 갔어요.</b>","바로는 못 읽어요. 내가 <b>직접 고른 파일</b>만 받아요."],["다른 탭 엿보기","eye","은행 탭의 내용까지 <b>들여다봤어요.</b>","탭마다 상자가 달라서 다른 탭은 <b>보이지 않아요.</b>"]], leak=S=>S.tr&&!S.box;
  const T=[
    {n:"누구세요",k:"직접 해보기",h:"파일마다 주인과 그룹이 있어요",legend:EX,
     b:`<p>학교 신문 원고가 있어요. 쓴 사람은 <b>주인</b>, 신문부는 <b>그룹</b>, 나머지는 <b>그 밖</b>이에요. 셋에게 줄 힘을 따로 정해요.</p>`,
     c:S=>ctl(picks("누가 왔나요?","who",FOLK.map(f=>f.join(" · ")),S.who)+picks("무엇을 할까요?","want",["읽기","고치기"],S.want))+`<p>${FOLK[S.who][0]} 님은 ‘${WHO[S.who]}’ 줄로 들어가요. ${ask1(S)?"<b>해도 돼요.</b>":"<b>막혔어요.</b>"} ${["주인은 읽고 고칠 수 있어요.","그룹은 읽기만 할 수 있어요.","그 밖의 사람은 아무것도 못 해요."][S.who]}</p>`,
     r:`맞는 줄 하나만 봐요. 주인이면 주인 줄만 보고, 그룹 줄이 더 너그러워도 넘어가지 않아요.`,
     hud:S=>[["보는 줄",WHO[S.who],0],["결과",ask1(S)?"허락":"거절",1]],
     scene:S=>{ const k=S.who, ok=ask1(S), p=man1("p"+k,-270,(k-1)*130,["acc","violet","sun"][k],70), G=seq(3,i=>part("safe","gt"+i,-20,(i-1)*130,{w:60,d:54,h:70,icon:i===k?(ok?"check":"x"):"lock",m:i===k?(ok?"green":"bad"):"steel"})), f=part("doc","file",250,0,{w:84,d:30,h:104}); return {B:[p,...G,f],L:[above(p,FOLK[k][0]),...G.map((g,i)=>above(g,`${WHO[i]}: ${["읽기·쓰기","읽기","없음"][i]}`,{tone:i===k?(ok?"ok":"bad"):"mute"})),under(f,"신문 원고")],W:[{...link(p,G[k]),flow:go2(1.2)},...G.map((g,i)=>i===k&&ok?{...link(g,f,{at:120}),flow:go2(1.2,"green")}:{...link(g,f,{at:120}),tone:i===k?"cut":"road"})]}; }},
    {n:"숫자 755",k:"직접 해보기",h:"숫자 셋이 권한 아홉 개예요",legend:"기둥 조각의 높이가 4, 2, 1이에요. 합치면 그 줄의 숫자예요.",
     b:`<p>읽기 <b>4</b>, 쓰기 <b>2</b>, 실행 <b>1</b>을 더하면 한 줄이 숫자 하나가 돼요. 단추를 켜고 꺼 보세요.</p>`,
     c:S=>ctl(togg(S,"o","주인")+togg(S,"g","그룹")+togg(S,"e","그 밖"))+`<p>${dig(S).map(rwx).join(" ")} = <b>${full(S)}</b>. ${S.e&2?"누구나 고칠 수 있어서 위험해요.":full(S)==="755"?"모두 실행하고, 주인만 고쳐요. 프로그램에 흔해요.":full(S)==="644"?"모두 읽고, 주인만 고쳐요. 글 파일에 흔해요.":full(S)==="600"?"주인만 볼 수 있어요. 비밀 열쇠에 알맞아요.":"r은 읽기, w는 쓰기, x는 실행이에요."}</p>`,
     hud:S=>[["숫자",full(S),1],["글자",dig(S).map(rwx).join(""),0]],
     scene:S=>{ const B=[], L=[]; dig(S).forEach((d,i)=>{ const x=-210+i*210; let z=0; for(const [b,t,m] of [[4,"r","acc"],[2,"w","sun"],[1,"x","violet"]]) if(d&b){ B.push(part("pack","c"+i+b,x,-40,{w:92,d:80,h:b*26,z,text:t,fs:b===1?18:24,m})); z+=b*26; } if(!d) B.push(part("pad","c"+i+"0",x,-40,{w:92,d:80,h:6})); B.push(man1("m"+i,x,85,["acc","violet","sun"][i],56)); L.push({id:"d"+i,x,y:-40,z:z||6,dy:-26,text:String(d),tone:d?"sun":"mute"},under(B.at(-1),WHO[i])); }); return {B,L,V:[[0,-40,190],[-210,-40,190]]}; }},
    {n:"폴더의 x",k:"직접 해보기",h:"폴더에서 x는 지나가는 힘이에요",
     b:`<p>폴더에서는 뜻이 조금 달라요. r은 <b>이름 목록 보기</b>, w는 <b>이름 넣고 빼기</b>, x는 <b>안으로 지나가기</b>예요.</p>`,
     c:S=>ctl(togg(S,"dr","폴더 권한"))+`<p>${S.dr===4?"이름은 보이는데 파일은 못 열어요. 유리문 앞에 선 셈이에요.":S.dr===1?"목록은 안 보여도, 이름을 알면 열 수 있어요.":(S.dr&3)===3?"파일이 읽기 전용이어도 <b>지울 수 있어요.</b> 지우기는 폴더의 이름을 떼는 일이니까요.":S.dr===5?"보고 열 수는 있지만, 넣거나 지우지는 못해요.":(S.dr&2)?"x 없이 w만 있으면 이름을 넣거나 빼지 못해요.":"아무것도 할 수 없어요."}</p>`,
     r:`파일을 열려면 그 파일의 읽기 권한도 따로 있어야 해요. 여럿이 쓰는 /tmp에는 남의 파일을 못 지우게 하는 표시가 하나 더 있어요.`,
     hud:S=>[["폴더 권한",rwx(S.dr),0],["할 수 있는 일",DO.filter(d=>d[2](S.dr)).length+" / 3",1]],
     scene:S=>{ const f=part("drawers","dir",-190,0,{w:140,d:72,h:120,r:3,c:3,open:S.dr&1?4:-1}), B=DO.map(([,ic,t],i)=>part("safe","do"+i,170,(i-1)*140,{w:66,d:58,h:66,icon:ic,m:t(S.dr)?"green":"off"})); return {B:[f,...B],L:[above(f,"폴더 "+rwx(S.dr),{tone:"sun"}),...B.map((b,i)=>above(b,`${DO[i][0]}: ${DO[i][2](S.dr)?"돼요":"안 돼요"}`,{tone:DO[i][2](S.dr)?"ok":"mute"}))],W:B.map((b,i)=>DO[i][2](S.dr)?{...link(f,b,{at:0}),flow:go2(1.5,"green",1)}:{...link(f,b,{at:0}),tone:"cut"})}; }},
    {n:"막힌 곳 찾기",k:"직접 해보기",h:"친구가 사진을 못 열어요",
     b:`<p>파일을 열려면 가는 길의 <b>폴더마다 x</b>, 마지막 파일에 <b>r</b>이 있어야 해요. 친구는 ‘그 밖’이라 맨 끝 숫자를 봐요.</p>`,
     c:S=>{ const k=stops(S); return ctl(picks("‘새봄’ 폴더","hp",["700","711","755"],S.hp)+picks("‘바다.jpg’","fp",["600","644"],S.fp))+`<p>${k===1?"‘새봄’ 폴더에 x가 없어서 <b>문 앞에서 막혀요.</b> 뒤는 볼 것도 없어요.":k===3?"폴더는 지나왔는데 파일에 r이 없어서 <b>마지막에 막혀요.</b>":S.hp===1?"열려요! 711이라 폴더 안 목록은 여전히 안 보여요.":"열려요! 폴더 안 목록까지 보여요."}</p>`; },
     r:`급하다고 모두 777로 바꾸면 누구나 고치고 지울 수 있어요. 막힌 곳 하나만 찾아서 꼭 필요한 만큼 열어요.`,
     hud:S=>[["막힌 곳",["","‘새봄’ 폴더","","바다.jpg"][stops(S)]||"없어요",1]],
     scene:S=>{ const k=stops(S), x=i=>-190+i*140, N=[["home","755"],["새봄",["700","711","755"][S.hp]],["사진","755"],["바다.jpg",["600","644"][S.fp]]], st=i=>k<0||i<k?"ok":i===k?"bad":"mute", p=man1("fr",-320,0,"sun",66), B=N.map((_,i)=>i<3?part("drawers","h"+i,x(i),0,{w:86,d:50,h:78,r:3,c:2,m:i===k?"bad":k>=0&&i>k?"off":"card",open:k<0||i<k?i:-1}):part("doc","pic",x(3),0,{w:66,d:26,h:78,m:k<0?"green":k===3?"bad":"off"})), a=[p,...B]; return {B:a,L:[under(p,"친구"),...B.map((b,i)=>(i%2?under:above)(b,N[i].join(" "),{tone:st(i)}))],W:B.map((b,i)=>k>=0&&i>k?{...link(a[i],b),tone:"mute"}:{...link(a[i],b),tone:i===k?"cut":"road",flow:i===k?null:go2(1,"green",1)})}; }},
    {n:"힘 빌리기",k:"직접 해보기",h:"관리자 힘은 잠깐만 빌려요",
     b:`<p>거의 무엇이든 할 수 있는 <b>관리자</b>(root)가 있어요. 늘 관리자로 지내면 실수도 커져요. 그래서 필요할 때만 <b>sudo</b>로 힘을 빌려요.</p>`,
     c:S=>{ const n=JOB[S.jb][1]; return ctl(picks("할 일","jb",JOB.map(j=>j[0]),S.jb)+picks("어떻게 할까요?","su",["그냥","sudo로"],S.su))+`<p>${n?S.su?"비밀번호로 나인 걸 확인하고 <b>이 일만</b> 관리자 힘으로 해요.":"<b>거절됐어요.</b> 모두에게 영향을 주는 일이라 그냥은 안 돼요.":S.su?"되긴 해요. 하지만 필요 없는 힘을 빌리면 실수했을 때 더 크게 망가져요.":"내 파일이라 힘을 빌릴 필요가 없어요."}</p>`; },
     r:`누가 sudo로 무엇을 했는지 기록이 남아요. 윈도우에서 허락을 묻는 창도 비슷해요.`,
     hud:S=>[["쓰는 힘",S.su?"관리자":"보통 사용자",0],["결과",JOB[S.jb][1]&&!S.su?"거절":"됐어요",1]],
     scene:S=>{ const n=JOB[S.jb][1], ok=!n||S.su, p=man1("me",-260,0,"acc",74), k=S.su?[part("safe","key",-260,-120,{w:58,d:50,h:56,icon:"crown",m:"sun"})]:[], b=part("breaker","gate",-20,0,{w:84,d:46,h:110,open:ok?0:1}), t=part(n?"server":"doc","tg",220,0,n?{w:96,d:82,h:120,icon:JOB[S.jb][2],m:ok?"acc":"navy"}:{w:84,d:30,h:104}); return {B:[p,...k,b,t],L:[under(p,"새봄"),...(k[0]?[above(k[0],"빌린 힘",{tone:"sun"})]:[]),above(b,ok?"통과":"거절",{tone:ok?"ok":"bad"}),under(t,JOB[S.jb][0])],W:[{...link(p,b),flow:go2(1.2)},{...link(b,t),tone:ok?"road":"cut",flow:ok?go2(1.2,"green"):null},...(k[0]?[{...link(k[0],p,{gap:4}),flow:go2(1.2,"sun",1)}]:[])],V:[[-260,-120,80]]}; }},
    {n:"필요한 만큼",k:"직접 해보기",h:"뚫려도 덜 잃게 만들어요",legend:"빨강은 나쁜 사람의 손이 닿는 것이에요. 설명을 위해 만든 예시예요.",
     b:`<p>웹 서버가 뚫렸어요. 나쁜 사람은 그 프로그램이 가진 힘을 <b>그대로</b> 써요. 웹 서버를 누구 이름으로 켜 둘까요?</p>`,
     c:S=>ctl(picks("웹 서버를 켠 사람","run",["관리자","웹 전용 사용자","읽기만 되는 사용자"],S.run))+`<p>${["여섯 가지에 <b>모두 손이 닿아요.</b> 컴퓨터를 통째로 내준 셈이에요.","누리집 글과 방문 기록에만 손이 닿아요. 비밀번호 목록은 지켰어요.","누리집 글을 볼 수만 있어요. 원래 모두에게 보이던 글이에요."][S.run]}</p>`,
     r:`최소 권한 원칙이라고 해요. 웹 서버 프로그램은 보통 힘이 적은 전용 사용자로 일해요. 앱도, 사람도 마찬가지예요.`,
     hud:S=>[["손이 닿는 것",REACH[S.run]+" / 6",1]],
     scene:S=>{ const s=part("server","web",-240,0,{h:120,m:["bad","sun","green"][S.run],st:"bad"}), n=REACH[S.run], B=AIM.map(([,ic],i)=>part("safe","am"+i,20+Math.floor(i/3)*200,(i%3-1)*140,{w:62,d:54,h:62,icon:ic,m:i<n?"bad":"steel"})); return {B:[s,...B],L:[under(s,"뚫린 웹 서버",{tone:"bad"}),...B.map((b,i)=>above(b,AIM[i][0],{tone:i<n?"bad":"mute"}))],W:B.slice(0,3).map((b,i)=>i<n?{...link(s,b,{at:-130}),flow:go2(1.3,"bad",1)}:{...link(s,b,{at:-130}),tone:"mute"}).concat(B.slice(3).map((b,i)=>({...link(B[i],b),tone:i+3<n?"road":"mute",flow:i+3<n?go2(1.3,"bad",1):null})))}; }},
    {n:"앱마다 허락",k:"직접 해보기",h:"이 앱에 이 힘이 필요할까요?",legend:EX,
     b:`<p>휴대폰에서는 <b>앱마다</b> 따로 허락을 받아요. 하는 일에 꼭 필요한 것만 켜 보세요.</p>`,
     c:S=>{ const n=NEED[S.app], h=S.pm, over=h&~n, miss=n&~h; return ctl(picks("앱","app",APPS1,S.app)+`<div class="lb">허락한 것</div><div class="picks">${PM.map(([t],i)=>`<button type="button" data-act="pm${1<<i}" aria-pressed="${!!(h>>i&1)}">${t}</button>`).join("")}</div>`)+`<p>${miss?`${PM[Math.log2(miss)][0]}이 없어서 할 일을 못 해요. `.replace("위치이","위치가"):""}${over?`하는 일에 ${PM.filter((_,i)=>over>>i&1).map(p=>p[0]).join(", ")} 허락은 <b>필요 없어 보여요.</b>`:miss?"":"<b>딱 알맞아요.</b> 필요한 만큼만 줬어요."}</p>`; },
     r:`‘앱을 쓰는 동안만’이나 ‘이번만’을 고르면 더 안전해요. 안드로이드는 앱마다 다른 사용자처럼 다뤄서 서로의 파일을 막아요.`,
     hud:S=>[["허락한 것",PM.filter((_,i)=>S.pm>>i&1).length+"가지",0],["판단",S.pm===NEED[S.app]?"알맞아요":S.pm&~NEED[S.app]?"너무 많아요":"모자라요",1]],
     scene:S=>{ const p=part("phone","ph",-190,0,{w:100,d:44,h:176,icon:AI[S.app]}), B=PM.map(([,ic],i)=>{ const on=S.pm>>i&1, need=NEED[S.app]>>i&1; return part("safe","pm"+i,170,(i-1)*140,{w:66,d:58,h:66,icon:on?ic:"lock",m:on?(need?"green":"bad"):"steel"}); }); return {B:[p,...B],L:[under(p,APPS1[S.app],{tone:"sun"}),...B.map((b,i)=>above(b,PM[i][0]+(S.pm>>i&1?" 허락":" 막음"),{tone:S.pm>>i&1?(NEED[S.app]>>i&1?"ok":"bad"):"mute"}))],W:B.map((b,i)=>S.pm>>i&1?{...link(p,b,{at:0}),flow:go2(1.4,NEED[S.app]>>i&1?"green":"bad",1)}:{...link(p,b,{at:0}),tone:"mute"})}; }},
    {n:"모래 상자",k:"직접 해보기",h:"믿을 수 없는 건 상자 안에서",legend:EX,
     b:`<p>처음 보는 웹 페이지도 프로그램이에요. 브라우저는 이걸 <b>모래 상자</b>(샌드박스)에 가두고, 바깥일은 브라우저 본체에 부탁하게 해요.</p>`,
     c:S=>ctl(picks("모래 상자","box",["없음","있음"],S.box)+picks("페이지가 하려는 일","tr",TRY.map(t=>t[0]),S.tr))+`<p>${TRY[S.tr][S.box?3:2]}</p>`,
     r:`상자도 틈이 발견되곤 해요. 그래서 브라우저와 운영체제의 업데이트를 미루지 않는 게 중요해요.`,
     hud:S=>[["모래 상자",S.box?"있음":"없음",0],["내 것",leak(S)?"새어 나갔어요":"지켰어요",1]],
     scene:S=>{ const q=S.box, b=part("pad","sand",-190,0,{w:190,d:200,h:q?26:6,m:q?"sun":"pad"}), pg=part("doc","page",-190,0,{z:q?26:6,w:84,d:30,h:96,m:leak(S)?"bad":"white"}), hb=q?[part("hub","br",50,0,{w:96,d:92,icon:"shield"})]:[], B=TRY.map(([,ic],i)=>part("safe","tg"+i,250,(i-1)*140,{w:62,d:54,h:62,icon:ic,m:i===S.tr?(leak(S)?"bad":i&&q?"steel":"green"):"steel"})), go=i=>i===S.tr, wire=(a,x,i)=>{ const l=link(a,x,{at:155}); return !go(i)?{...l,tone:"mute"}:q&&i===2?{...l,tone:"cut"}:{...l,flow:go2(1.3,leak(S)?"bad":q&&i===1?"sun":"green")}; }; return {B:[b,pg,...hb,...B],L:[under(b,q?"모래 상자 속 페이지":"처음 보는 페이지",{tone:q?"sun":"mute"}),...(hb[0]?[above(hb[0],"브라우저 본체",{dy:-48})]:[]),...B.map((x,i)=>above(x,["화면","내 파일","다른 탭"][i]+(go(i)?q&&i===2?": 막힘":q&&i===1?": 고른 것만":leak(S)?": 샜어요":"":""),{tone:go(i)?(leak(S)?"bad":q&&i===1?"sun":"ok"):"mute"}))],W:[...(hb[0]?[{...link(b,hb[0]),flow:go2(1.3)}]:[]),...B.map((x,i)=>wire(hb[0]||b,x,i))]}; }}
  ];
  const acts={...flips}; for(const b of [4,2,1]){ acts["dr"+b]=S=>{ S.dr^=b; }; acts["pm"+b]=S=>{ S.pm^=b; }; }
  return {id:"perm",title:"누가 무엇을 할 수 있나",sub:"필요한 사람에게, 필요한 만큼만 열어 두는 방법이에요.",legend:"유닉스식 권한을 작게 그린 예시예요.",key:"권한 permission chmod rwx 755 644 root sudo 최소 권한 샌드박스 앱 권한",
    init:()=>({step:0,who:1,want:1,o:7,g:5,e:5,dr:4,hp:0,fp:0,jb:1,su:0,run:0,app:1,pm:3,box:0,tr:1}),
    acts,goals:[["주인, 그룹, 그 밖",0],["숫자로 권한 읽기",1],["폴더 권한의 뜻",2],["막힌 곳 찾기",3],["관리자 힘 빌리기",4],["꼭 필요한 만큼만",5],["앱 허락과 모래 상자",7]],
    hud:S=>T[S.step].hud(S),steps:T};
})();
