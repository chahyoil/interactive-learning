"use strict";
/* ═════════ 2장 물건을 찾고 세고 쌓아 두기 ═════════ */

{ // ───── 새 부품 세 개: 바코드 딱지와 RFID 꼬리표, 창고 선반, RFID 문
  // 바코드: bars는 "1"이 어두운 칸. nums면 칸마다 0/1, text면 아래에 숫자. hl=[시작,끝]은 노랗게 칠할 칸. kind:"rfid"면 꼬리표.
  ART.logistics2Code=(w,d,h,o)=>{
    const Y=d*.7; let s=cube(0,d*.3,0,w,d*.4,h,MAT[o.m||"white"]);
    if(o.kind==="rfid"){
      s+=onF(w*.05,h*.08,w*.9,h*.84,Y,"#e9f2ff");
      for(let k=0;k<3;k++){ const e=k*.07; s+=line([[w*(.14+e),Y,h*(.2+e)],[w*(.86-e),Y,h*(.2+e)],[w*(.86-e),Y,h*(.8-e)],[w*(.14+e),Y,h*(.8-e)],[w*(.14+e),Y,h*(.25+e)]],"var(--acc)",2.2); }
      return s+onF(w*.42,h*.42,w*.16,h*.16,Y,"var(--sun)")+line([[w*.42,Y,h*.42],[w*.58,Y,h*.42],[w*.58,Y,h*.58],[w*.42,Y,h*.58],[w*.42,Y,h*.42]],"var(--outline)",1.2);
    }
    const b=o.bars||"1011001101", n=b.length, X0=w*.06, mw=w*.88/n, lab=o.text||o.nums, Z0=h*(lab?.34:.14), bh=h*(lab?.58:.78);
    s+=onF(w*.03,h*.04,w*.94,h*.92,Y,"#fff");
    if(o.hl) s+=onF(X0+o.hl[0]*mw,Z0-3,(o.hl[1]-o.hl[0])*mw,bh+6,Y,"var(--sun-l)");
    for(let i=0;i<n;){ if(b[i]!=="1"){ i++; continue; } let j=i; while(b[j]==="1") j++; s+=onF(X0+i*mw,Z0,(j-i)*mw,bh,Y,"#16203a"); i=j; }
    if(o.nums) for(let i=0;i<n;i++) s+=word(b[i],"F",X0+(i+.5)*mw,Y,h*.18,Math.min(mw*.8,15),"#35445f");
    if(o.text) s+=word(o.text,"F",w/2,Y,h*.17,o.fs||12,"#23211d");
    return s;
  };
  // 창고 선반: lv층 × cols칸. items는 아래층 왼쪽부터 재질 이름(없으면 빈칸). hl은 노랗게 표시할 칸 번호. nums면 칸 번호.
  ART.logistics2Rack=(w,d,h,o)=>{
    const lv=o.lv||3, cols=o.cols||2, it=o.items||[], pw=5, bt=4, g=(h-6)/lv, sx=(w-pw)/cols, iw=sx-pw-6, ih=Math.max(6,g-bt-8)*(o.ih||.9);
    let s=""; for(let c=0;c<=cols;c++) s+=cube(Math.min(w-pw,c*sx),0,0,pw,pw,h,MAT.navy);
    for(let k=0;k<lv;k++){ const z=4+k*g;
      s+=cube(0,0,z,w,pw,bt,MAT.sun)+cube(0,pw,z,w,d-pw*2,2,MAT.steel);
      for(let c=0;c<cols;c++){ const m=it[k*cols+c]; if(m) s+=cube(c*sx+pw+3,pw+3,z+2,iw,d-pw*2-6,ih,MAT[m]); }
      s+=cube(0,d-pw,z,w,pw,bt,MAT.sun);
      if(o.hl>=0&&Math.floor(o.hl/cols)===k){ const c=o.hl%cols, x=c*sx+pw+3; s+=onF(x,z+2,iw,ih,d,"rgba(255,201,77,.6)")+line([[x,d,z+2],[x+iw,d,z+2],[x+iw,d,z+2+ih],[x,d,z+2+ih],[x,d,z+2]],"var(--sun-d)",2.4); }
    }
    for(let c=0;c<=cols;c++) s+=cube(Math.min(w-pw,c*sx),d-pw,0,pw,pw,h,MAT.navy);
    if(o.nums) for(let c=0;c<cols;c++) s+=word(String(c+1),"F",c*sx+pw/2+sx/2,d,h+11,12,"#35445f");
    return s;
  };
  // RFID 문: 사이로 짐이 지나가요. st: ok | busy | bad | off
  ART.logistics2Gate=(w,d,h,o)=>{
    const st=o.st||"ok", pw=12; let s=cube(0,0,0,pw,d,h,MAT.navy)+cube(0,0,h-16,w,d,16,MAT.navy);
    s+=onF(w*.5-6,h-13,12,7,d,LED[st],'class="n led l0"');
    if(st!=="off"&&st!=="bad") for(const r of [h*.16,h*.3,h*.44]){ const a=[]; for(let t=-60;t<=60;t+=15){ const q=t*Math.PI/180; a.push([w/2+Math.sin(q)*r*1.3,d/2,h-16-Math.cos(q)*r]); } s+=line(a,"var(--acc)",2); }
    if(st==="bad") s+=ico("x","F",w/2,d/2,h*.42,h*.34,"var(--bad)",3.6);
    return s+cube(w-pw,0,0,pw,d,h,MAT.navy);
  };
  Object.assign(SIZE,{logistics2Code:[130,16,84],logistics2Rack:[150,48,120],logistics2Gate:[150,64,120]});
}

const TAGS=(()=>{
  const LC=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"], RC=LC.map(c=>[...c].map(b=>1-b).join(""));
  const runs=c=>{ const r=[]; for(let i=0;i<c.length;){ let j=i; while(c[j]===c[i]) j++; r.push(j-i); i=j; } return r; };
  const wsum=(ds,n)=>ds.slice(0,n).reduce((a,d,i)=>a+d*(i%2?3:1),0), chk=ds=>(10-wsum(ds,12)%10)%10, full=ds=>[...ds.slice(0,12),chk(ds)];
  // 가운데 가르는 표시와 양 끝 표시를 넣은 설명용 13자리 바코드(실제 EAN-13은 왼쪽 숫자 모양을 섞어 써요)
  const bars=ds=>"101"+ds.slice(1,7).map(d=>LC[d]).join("")+"01010"+ds.slice(7,13).map(d=>RC[d]).join("")+"101";
  const A=full([8,8,0,1,2,3,4,5,6,7,8,9]), B=full([8,8,0,1,0,5,3,2,6,4,7,9]);
  const QS=(()=>{ const r=rng(41); return seq(5,()=>seq(12,()=>Math.floor(r()*10))); })(), QC=QS.map(chk);
  const DIG=seq(10,String), ST=[["햇살 마트",1200],["바람 편의점",1500]];
  const t3=s=>s<60?s+"초":`${Math.floor(s/60)}분${s%60?" "+s%60+"초":""}`;
  const row13=(ds,y,o={})=>ds.map((d,i)=>part("pack",(o.id||"p")+i,-312+i*52,y,{w:40,d:36,h:28,text:String(d),fs:18,m:o.m?.(i)||(i===12?"green":i%2?"acc":"card")}));
  const pal=(id,x,y,n)=>{ const p=part("pad",id,x,y,{w:104,d:92,h:8}), k=Math.min(12,Math.max(2,Math.ceil(n/17))); return [p,...seq(k,i=>part("pack",id+i,x-30+(i%3)*30,y-33+Math.floor(i/3)*22,{w:26,d:22,h:22,z:8}))]; };
  const ITEMS=[["종이 상자",1,"종이는 전파를 거의 막지 않아요. 잘 읽혀요."],["물 담은 병",0,"물은 전파를 빨아들여서 읽기 어려울 수 있어요."],["금속 캔",0,"금속은 전파를 튕겨 내서 읽기 어려울 수 있어요."],["금속 공구함",0,"금속 위에는 금속용 꼬리표를 따로 써야 해요."]];
  const CS=[["껌 한 통을 계산대에서 팔아요",0,"싼 물건을 하나씩 찍는 일이에요. 인쇄만 하면 되는 바코드가 알맞아요."],["옷 상자 200개가 한꺼번에 들어와요",1,"문을 한 번 지나며 모두 읽는 RFID가 빨라요. 바코드는 약 10분(예시)이에요."],["물병 묶음 팔레트를 세요",0,"물이 전파를 빨아들여서 RFID가 놓칠 수 있어요. 바코드가 안정적이에요."],["값비싼 금속 공구함의 위치를 늘 알고 싶어요",2,"금속용 RFID로 위치를 보고 바코드도 함께 두면 서로 보완돼요."]];
  const misread=(S)=>{ const base=S.kd===2?B:A, r=base.slice(); let at=[]; if(S.kd===0){ const p=S.ps-1; r[p]=(r[p]+1)%10; at=[p]; } else if(S.kd===1){ const p=Math.min(S.ps,12)-1; [r[p],r[p+1]]=[r[p+1],r[p]]; at=[p,p+1]; } else { [r[4],r[5]]=[r[5],r[4]]; at=[4,5]; } return {base,r,at,same:r.every((v,i)=>v===base[i]),caught:chk(r)!==r[12]}; };
  return {id:"tags",title:"바코드와 보이지 않는 꼬리표",sub:"줄무늬는 번호를 적은 글자예요. 전파는 그 번호를 멀리서도 읽어요.",legend:EX,key:"바코드 EAN 검사 숫자 체크 디지트 RFID 꼬리표 스캐너 가격 번호",
    init:()=>({step:0,dg:3,st:0,up:0,j:0,q:0,g:-1,got:[0,0,0,0,0],kd:0,ps:5,n:100,it:0,tg:0,cs:0,w:-1,won:[0,0,0,0]}),
    enter:S=>{ S.g=-1; S.w=-1; },
    acts:{up:S=>{ S.up=S.up?0:1; }, nx:S=>{ S.q=(S.q+1)%5; S.g=-1; }},
    changed:(S,k)=>{ if(k==="g"&&S.g===QC[S.q]) S.got[S.q]=1; if(k==="cs") S.w=-1; if(k==="w"&&S.w===CS[S.cs][1]) S.won[S.cs]=1; },
    goals:[["바코드가 숫자가 되는 법",0],["번호만 들어 있어요",1],["검사 숫자 계산",2],["틀리게 읽힌 걸 알아채기",4],["전파로 읽는 RFID",5],["알맞은 꼬리표 고르기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["고른 숫자",String(S.dg),0],["칸 수","7칸",1]];
      if(s===1) return [["번호",A.join(""),0],["값",num(ST[S.st][1]+(S.up?300:0))+"원",1]];
      if(s===2) return [["더한 자리",S.j+" / 12",0],["합",String(wsum(A,S.j)),1]];
      if(s===3) return [["맞힌 상품",S.got.reduce((a,b)=>a+b)+" / 5",1]];
      if(s===4){ const m=misread(S); return [["인쇄된 검사 숫자",String(m.base[12]),0],["다시 계산한 값",String(chk(m.r)),1]]; }
      if(s===5) return [["바코드",t3(S.n*3),0],["RFID 문",t3(10),1]];
      if(s===6) return [["짐",ITEMS[S.it][0],0],["읽힘",S.tg?(ITEMS[S.it][1]?"잘 읽혀요":"어려워요"):"찍으면 읽혀요",1]];
      return [["고른 것",S.w<0?"아직 안 골랐어요":["바코드","RFID","둘 다"][S.w],0],["맞힌 상황",S.won.reduce((a,b)=>a+b)+" / 4",1]]; },
    steps:[
      {n:"막대 읽기",k:"직접 해보기",h:"굵기 조합이 숫자 하나예요",
       b:`<p>상품에 붙은 줄무늬가 <b>바코드</b>예요. 가는 칸 7개를 어둡게 또는 밝게 칠해서 숫자 하나를 나타내요.</p>`,
       c:S=>{ const r=runs(LC[S.dg]); return ctl(picks("숫자 고르기","dg",DIG,S.dg))+`<p>숫자 ${S.dg}는 <b>빈 ${r[0]} · 막대 ${r[1]} · 빈 ${r[2]} · 막대 ${r[3]}</b>이에요. 합치면 7칸이에요.</p>`; },
       r:`실제 바코드(EAN-13)는 왼쪽 숫자를 두 가지 모양으로 섞어 써요. 여기서는 한 가지 모양만 보여 줘요.`,
       scene:S=>{ const bc=part("logistics2Code","bc",-100,0,{w:240,h:124,bars:LC[S.dg],nums:1}), mn=part("monitor","mn",190,0,{text:String(S.dg),fs:44}); return {B:[bc,mn],L:[above(bc,"막대 7칸"),above(mn,"읽은 숫자",{tone:"ok"})],W:[{...link(bc,mn),flow:go2(1.4)}]}; }},
      {n:"번호뿐",k:"직접 해보기",h:"바코드에는 번호만 들어 있어요",
       b:`<p>막대가 알려 주는 건 <b>번호</b>뿐이에요. 가격은 가게 컴퓨터에 적혀 있어서, 같은 상품도 가게마다 값이 달라요.</p>`,
       c:S=>{ const [nm,p0]=ST[S.st]; return ctl(picks("읽는 가게","st",ST.map(x=>x[0]),S.st)+GAP+act("up",S.up?"가격 되돌리기":"가격 300원 올리기",1))+`<p>두 가게에서 찍은 번호는 <b>${A.join("")}</b>로 똑같아요. 값은 ${nm} 컴퓨터가 알려 줘서 <b>${num(p0+(S.up?300:0))}원</b>이에요.</p>`; },
       r:`가게가 가격표만 고치면 돼서, 상자에 붙은 바코드는 다시 만들지 않아요.`,
       scene:S=>{ const [nm,p0]=ST[S.st], bx=part("pack","box",-280,0,{w:76,d:64,h:58}), bc=part("logistics2Code","bc",-120,0,{w:170,h:92,bars:bars(A),text:A.join("")}), pc=part("laptop","pc",150,0,{text:num(p0+(S.up?300:0))+"원",fs:20}); return {B:[bx,bc,pc],L:[under(bx,"상품"),above(bc,"번호만 있어요",{tone:"sun"}),above(pc,nm),under(pc,"가격은 여기에")],W:[{...link(bc,pc),flow:go2(1.5)}]}; }},
      {n:"검사 숫자",k:"직접 해보기",h:"마지막 숫자는 계산으로 정해요",legend:"번호는 지어낸 것이고, 합은 실제 계산한 값이에요.",
       b:`<p>13번째 숫자는 잘못 읽었는지 알려 주는 <b>검사 숫자</b>예요. 앞 12자리에 ×1, ×3을 번갈아 곱해서 모두 더해요.</p>`,
       c:S=>{ const sum=wsum(A,S.j), c=chk(A); return ctl(range("더한 자리","j",S.j,0,12,1,S.j+"자리","0","12"))+`<p>${S.j===0?"슬라이더를 밀어 한 자리씩 더해 보세요.":S.j<12?`지금까지의 합은 <b>${sum}</b>이에요.`:`합이 <b>${sum}</b>이에요. 10의 배수가 되려면 <b>${c}</b>이 더 필요해요. 이게 검사 숫자예요.`}</p>`; },
       r:`상품 번호에 널리 쓰는 방식이에요. 1과 3을 번갈아 곱하는 덕분에 한 자리 오류를 늘 잡아내요.`,
       scene:S=>{ const P=row13(A,0,{id:"c"}).map((p,i)=>i===12?{...p,text:S.j===12?String(A[12]):"?",m:S.j===12?"green":"sun"}:p), W=seq(12,i=>part("bar","w"+i,-312+i*52,0,{z:28,w:28,d:26,h:i<S.j?Math.max(4,A[i]*(i%2?3:1)*3.4):3,m:i<S.j?(i%2?"acc":"card"):"off"})); return {B:[...P,...W],L:[above(W[0],"×1",{tone:"mute"}),under(P[1],"×3",{tone:"mute"}),above(P[12],S.j?`합 ${wsum(A,S.j)}`:"검사 숫자",{tone:"sun"})],V:[[-330,0,0],[330,0,150]]}; }},
      {n:"맞혀 보기",k:"직접 해보기",h:"검사 숫자를 직접 계산해요",legend:"번호는 지어낸 것이고, 검사 숫자는 실제 계산한 값이에요.",
       b:`<p>새 상품이 왔어요. 앞 12자리로 검사 숫자를 계산해서 골라 보세요. 맞으면 계산대가 “삑” 하고 읽어요.</p>`,
       c:S=>{ const ds=QS[S.q], sum=wsum(ds,12), ok=S.g===QC[S.q]; return ctl(picks("검사 숫자는?","g",DIG,S.g)+GAP+act("nx","다음 상품",1))+`<p>${S.q+1}번 상품 <b>${ds.join("")}</b>${S.g<0?"<br>짝수째 숫자에 3을 곱해 모두 더한 뒤, 10의 배수까지 모자란 수를 골라요.":ok?`<br>맞아요! 합 ${sum}에 ${QC[S.q]}을 더하면 ${sum+QC[S.q]}이에요.`:`<br>아니에요. 합이 ${sum}이니, 10의 배수가 되려면 얼마가 더 필요할까요?`}</p>`; },
       scene:S=>{ const ds=QS[S.q], ok=S.g===QC[S.q], v=[...ds,S.g<0?0:S.g], bx=part("pack","box",-290,0,{w:70,d:60,h:52}), bc=part("logistics2Code","bc",-110,0,{w:240,h:104,bars:bars(v),text:ds.join("")+(S.g<0?"?":S.g)}), mn=part("monitor","mn",170,0,{icon:S.g<0?"search":ok?"check":"x",c:S.g<0?"#7cc4ff":ok?"#5fe08a":"#ff6b57",st:S.g<0?"":ok?"ok":"bad"}); return {B:[bx,bc,mn],L:[above(bc,`${S.q+1}번 상품`),above(mn,S.g<0?"계산해 봐요":ok?"삑! 읽혔어요":"다시 읽어 주세요",{tone:S.g<0?"mute":ok?"ok":"bad"})],W:[{...link(bc,mn),flow:S.g<0?null:go2(1.4,ok?"green":"bad")}]}; }},
      {n:"틀리게 읽힘",k:"직접 해보기",h:"틀리게 읽으면 들통나요",legend:"번호는 지어낸 것이고, 검사 숫자는 실제 계산한 값이에요.",
       b:`<p>스캐너가 막대를 잘못 읽으면 다시 계산한 검사 숫자가 <b>달라져요</b>. 어떤 실수가 걸러지는지 직접 만들어 봐요.</p>`,
       c:S=>{ const m=misread(S); return ctl(picks("읽기 실수","kd",["한 자리가 1 커짐","이웃 둘이 바뀜","0과 5가 바뀜"],S.kd)+(S.kd<2?range("자리","ps",S.ps,1,S.kd?12:13,1,S.ps+"번째","1","끝"):""))+`<p>${m.same?"바뀐 게 없어서 실수가 아니에요. 다른 자리를 골라 보세요.":m.caught?`다시 계산한 값 ${chk(m.r)}이 인쇄된 ${m.r[12]}과 달라요. <b>실수를 잡았어요.</b>`:`값이 똑같아서 <b>그대로 통과해요.</b> 틀린 번호인데도요.`}</p>`; },
       r:`한 자리 실수는 모두 잡아요. 이웃 둘이 바뀐 실수는 5 차이 나는 쌍만 놓쳐요.`,
       scene:S=>{ const m=misread(S), P=row13(m.r,0,{id:"e",m:i=>m.at.includes(i)&&!m.same?"bad":0}), mn=part("monitor","mn",0,-150,{icon:m.same?"search":m.caught?"x":"check",c:m.same?"#7cc4ff":m.caught?"#ff6b57":"#5fe08a",st:m.caught?"bad":""}); return {B:[...P,mn],L:[above(mn,m.same?"그대로예요":m.caught?"삑삑! 다시 읽어요":"통과! 하지만 틀렸어요",{tone:m.same?"mute":m.caught?"ok":"bad"}),...(m.same?[]:[under(P[m.at[0]],"틀림",{tone:"bad"})])],V:[[-330,0,0],[330,0,120]]}; }},
      {n:"전파로 읽기",k:"직접 해보기",h:"상자 100개를 한 번에 읽어요",
       b:`<p><b>RFID</b> 꼬리표는 작은 칩과 안테나가 있어서 전파로 번호를 알려요. 빛을 볼 필요가 없어서 문을 지나가기만 해도 읽어요.</p>`,
       c:S=>ctl(range("상자 수","n",S.n,10,200,10,S.n+"개","10개","200개"))+`<p>바코드는 한 상자에 약 3초(예시)라 <b>${t3(S.n*3)}</b>이에요. RFID 문은 지나가는 데 약 10초(예시)면 돼요.</p>`,
       r:`실제로는 꼬리표가 가려지면 몇 개를 놓칠 수 있어서, 센 개수를 한 번 더 맞춰 봐요.`,
       scene:S=>{ const pa=pal("a",-260,-120,S.n), pb=pal("b",-260,120,S.n), me=part("person","me",-70,-120,{h:60}), ga=part("logistics2Gate","ga",-80,120,{st:"ok"}), ba=part("bar","ba",150,-120,{h:Math.max(4,S.n*3*.3),m:"bad",grow:1}), bb=part("bar","bb",150,120,{h:Math.max(4,10*.3),m:"green",grow:1}); return {B:[...pa,...pb,me,ga,ba,bb],L:[under(pa[0],"상자 "+S.n+"개"),under(me,"하나씩 찍기"),above(ba,t3(S.n*3),{tone:"bad"}),under(ga,"RFID 문"),above(bb,t3(10),{tone:"ok"})],W:[{...link(pa[0],me),flow:go2(1.6)},{...link(pb[0],ga),flow:go2(.8,"green",4)}],V:[[150,120,0]]}; }},
      {n:"물과 금속",k:"직접 해보기",h:"어디서나 읽히지는 않아요",
       b:`<p>전파는 <b>물</b>에 빨려 들고 <b>금속</b>에 튕겨요. 그래서 물병이나 캔 위에서는 RFID가 잘 안 읽힐 수 있어요.</p>`,
       c:S=>{ const [nm,ok,why]=ITEMS[S.it]; return ctl(picks("짐","it",ITEMS.map(x=>x[0]),S.it)+picks("꼬리표","tg",["바코드","RFID"],S.tg))+`<p>${S.tg?why+(ok?" 몇 m 밖에서도 읽을 수 있어요.":""):"눈에 보이게 대면 몇십 cm 안에서 읽어요. 라벨이 구겨지거나 가려지면 못 읽어요."}</p>`; },
       r:`RFID 꼬리표는 개당 돈이 들어서 싼 물건에는 부담이에요. 바코드는 인쇄하면 끝이에요.`,
       scene:S=>{ const [nm,ok]=ITEMS[S.it], item=S.it===3?part("safe","it",-210,0,{w:84,d:70,h:70}):part("pack","it",-210,0,{w:76,d:66,h:S.it?64:58,m:S.it===1?"teal":S.it===2?"steel":"card",text:["","물","캔"][S.it]||""}), tag=part("logistics2Code","tag",-210,-100,S.tg?{w:80,h:52,kind:"rfid"}:{w:120,h:64,bars:bars(A)}), rd=S.tg?part("logistics2Gate","rd",150,0,{st:ok?"ok":"bad"}):part("phone","rd",150,0,{icon:"search",h:92}), good=!S.tg||ok; return {B:[item,tag,rd],L:[under(item,nm),above(rd,good?"읽었어요":"읽기 어려워요",{tone:good?"ok":"bad"}),under(rd,S.tg?"RFID 문":"스캐너")],W:[{...link(item,rd),tone:good?"road":"cut",flow:good?go2(1.3,"green"):null}]}; }},
      {n:"골라 보기",k:"직접 해보기",h:"어디에 무엇을 쓸까요?",
       b:`<p>바코드는 싸고 단단하고, RFID는 한꺼번에 빠르게 읽어요. 상황마다 알맞은 쪽이 달라서 둘을 같이 쓰기도 해요.</p>`,
       c:S=>{ const [q,best,why]=CS[S.cs]; return ctl(picks("상황","cs",["껌 한 통","옷 상자 200개","물병 묶음","금속 공구함"],S.cs)+picks("무엇을 쓸까요?","w",["바코드","RFID","둘 다"],S.w))+`<p>${q}.</p><p>${S.w<0?"하나를 골라 보세요.":S.w===best?"<b>알맞아요.</b> "+why:"그럴 수도 있지만 <b>더 알맞은 방법</b>이 있어요. 값, 속도, 짐의 재질을 떠올려 봐요."}</p>`; },
       scene:S=>{ const best=CS[S.cs][1], it=S.cs===0?[part("pack","i0",-230,0,{w:46,d:40,h:34})]:S.cs===3?[part("safe","i0",-230,0,{w:84,d:70,h:70})]:pal("i",-230,0,S.cs===1?200:100).map((p,i)=>S.cs===2&&i?{...p,m:"teal"}:p), dev=[]; if(S.w===0||S.w===2) dev.push(part("phone","sc",120,S.w===2?-90:0,{icon:"search",h:92})); if(S.w===1||S.w===2) dev.push(part("logistics2Gate","gt",120,S.w===2?90:0,{st:S.cs>=2&&S.w!==2?"bad":"ok"})); if(S.w<0) dev.push(part("monitor","q",120,0,{icon:"search"})); const ok=S.w===best; return {B:[...it,...dev],L:[under(it[0],["껌","옷 상자 200개","물병 묶음","금속 공구함"][S.cs]),...dev.map((d,i)=>above(d,S.w<0?"무엇을 쓸까요?":ok?"알맞아요":"다시 생각해 봐요",{tone:S.w<0?"mute":ok?"ok":"sun"}))],W:dev.map(d=>({...link(it[0],d),flow:S.w<0?null:go2(1.5,ok?"green":"sun")})),V:[[-230,-90,0],[120,90,0]]}; }}
    ]};
})();

const WAREHOUSE=(()=>{
  const PR=[["생수",100,"sun"],["라면",40,"acc"],["간장",10,"green"]], DIST=[10,20,30];
  const cost=sl=>sl.reduce((a,p,k)=>a+PR[p][1]*DIST[k]*2,0), BEST=cost([0,1,2]);
  const FW=30, units=a=>Math.floor(FW/(2+a)), cap=(a,L)=>units(a)*30*L, fetch=L=>40+15*(L-1);
  const ADDR=[[1,3,1],[3,5,0],[0,2,2],[2,6,1]], addr=(a,b,l)=>`${"ABCD"[a]}-${String(b).padStart(2,"0")}-${l+1}`;
  const WK=7*3600, T=[40,12], capP=m=>Math.floor(WK/T[m]);
  const SALES=[60,45,30,24,18,14,10,8,6,4,3,2], DM=i=>10+10*(i>>1), SUM=SALES.reduce((a,b)=>a+b);
  const shuf=seed=>{ const r=rng(seed), a=seq(12,i=>i); for(let i=11;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const LAY=[shuf(8),shuf(15),seq(12,i=>i)], km=k=>LAY[k].reduce((a,p,i)=>a+SALES[p]*DM(i)*2,0)/1000, LN=["아무렇게나","이름 순서","인기 순서"];
  const UAVG=SALES.reduce((a,s,i)=>a+s*2*DM(i),0)/SUM;
  return {id:"warehouse",title:"창고 안 배치",sub:"같은 창고라도 물건을 어디에 두느냐에 따라 하루 걷는 길이 크게 달라져요.",legend:EX,key:"창고 선반 배치 통로 피킹 존 슬로팅 로봇 입고 출고",
    init:()=>({step:0,sl:[2,1,0],sel:0,aw:3,lv:3,ai:0,bay:1,lvl:0,tg:0,rm:0,nl:2000,ly:0,dr:0}),
    enter:S=>{ S.sl=[2,1,0]; },
    acts:{best:S=>{ S.sl=[0,1,2]; }, nt:S=>{ S.tg=(S.tg+1)%ADDR.length; }},
    changed:(S,k)=>{ if(k==="tap"){ const j=S.tap, i=S.sl.indexOf(S.sel); [S.sl[i],S.sl[j]]=[S.sl[j],S.sl[i]]; } },
    goals:[["창고 안의 흐름",0],["자주 나가는 물건은 가까이",1],["높이와 통로 사이의 균형",2],["선반 주소",3],["사람이 걷기와 로봇이 가져오기",4],["배치만 바꿔도 달라져요",5],["문을 어디에 낼까",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["창고","바람 물류센터",0],["흐름","4곳",1]];
      if(s===1) return [["오늘 걷는 길",num(cost(S.sl))+"m",1],["가장 짧은 배치",num(BEST)+"m",0]];
      if(s===2) return [["보관 자리",num(cap(S.aw,S.lv))+"개",1],["하나 꺼내는 시간","약 "+fetch(S.lv)+"초",0]];
      if(s===3){ const t=ADDR[S.tg]; return [["찾는 주소",addr(t[0],t[1],t[2]),0],["내가 가리킨 주소",addr(S.ai,S.bay,S.lvl),1]]; }
      if(s===4) return [["한 사람이 하루",num(capP(S.rm))+"줄",0],["필요한 사람",Math.ceil(S.nl/capP(S.rm))+"명",1]];
      if(s===5) return [["하루 걷는 길",km(S.ly).toFixed(1)+"km",1],["인기 순서일 때",km(2).toFixed(1)+"km",0]];
      return [["한 상자가 걷는 평균",(S.dr?UAVG:70).toFixed(0)+"m",1],["창고 길이","70m",0]]; },
    steps:[
      {n:"흐름",k:"개념",h:"창고는 물건이 지나가는 길이에요",
       b:`<p>물건은 <b>받기 → 보관 → 모으기 → 내보내기</b> 순서로 흘러요. 지어낸 바람 물류센터도 이 네 곳으로 나뉘어요.</p><p>이 흐름이 막히거나 되돌아오지 않게 짜는 게 배치예요.</p>`,
       scene:()=>{ const a=part("pad","in",-285,0,{w:100,d:130,h:8}), pk=seq(3,i=>part("pack","ip"+i,-300+i*26,-16+i*16,{w:30,d:28,h:26,z:8})), r=part("logistics2Rack","rk",-115,0,{w:120,d:56,h:112,lv:3,cols:2,items:["card","sun","card","acc","card","card"]}), bt=part("belt","bt",85,0,{w:150,d:56,h:34}), o=part("pad","out",285,0,{w:100,d:130,h:8}), me=part("person","me",-115,95,{h:56}); return {B:[a,...pk,r,bt,o,me],L:[under(a,"1 받기"),above(r,"2 보관 선반"),under(bt,"3 모으기"),under(o,"4 내보내기")],W:[{...link(a,r),flow:go2(1.4)},{...link(r,bt),flow:go2(1.4)},{...link(bt,o),flow:go2(1.4)}],V:[[285,100,0]]}; }},
      {n:"가까이",k:"직접 해보기",h:"자주 나가는 물건은 문 가까이",
       b:`<p>물건이 나갈 때마다 사람이 선반까지 <b>왕복</b>해요. 하루 100번 나가는 생수가 먼 곳에 있으면 그만큼 걸어요. 선반을 눌러 바꿔 보세요.</p>`,
       c:S=>{ const c=cost(S.sl); return ctl(picks("옮길 물건","sel",PR.map(p=>p[0]),S.sel)+GAP+act("best","가장 짧은 배치 보기",1))+`<p>${c===BEST?"<b>가장 짧은 배치예요!</b> 자주 나가는 물건이 문 가까이에 있어요.":`고른 물건을 놓을 선반을 눌러요. 하루 <b>${num(c)}m</b>를 걷고, 가장 짧으면 ${num(BEST)}m예요.`}</p>`; },
       r:`걷는 길 = 나간 횟수 × 거리 × 2(왕복)예요. 실제로는 한 번에 여러 개를 들기도 해서 더 복잡해요.`,
       scene:S=>{ const door=part("pad","dr",-290,0,{w:84,d:130,h:8}), R=S.sl.map((p,k)=>part("logistics2Rack","r"+k,-120+k*165,0,{w:120,d:56,h:110,lv:2,cols:2,items:seq(4,()=>PR[p][2]),hit:["tap",k]})); return {B:[door,...R],L:[under(door,"나가는 곳"),...R.map((r,k)=>above(r,`${PR[S.sl[k]][0]} ${PR[S.sl[k]][1]}번`,{tone:S.sl[k]===S.sel?"sun":"mute"})),...R.map((r,k)=>under(r,DIST[k]+"m",{tone:"mute"}))],W:R.map((r,k)=>({p:[[r.x+r.w/2,r.y+r.d+4,2],[r.x+r.w/2,r.y+r.d+16+k*14,2],[-250,r.y+r.d+16+k*14,2]],tone:"road",flow:go2(1+k*.6,PR[S.sl[k]][2]==="sun"?"sun":PR[S.sl[k]][2],PR[S.sl[k]][1]>=100?4:PR[S.sl[k]][1]>=40?2:1)})),V:[[330,90,0]]}; }},
      {n:"높이와 통로",k:"직접 해보기",h:"높이 쌓을까요, 통로를 넓힐까요?",
       b:`<p>창고 폭은 30m, 선반 한 줄은 2m예요. <b>통로</b>가 좁을수록 줄이 늘고, 층이 높을수록 자리가 늘지만 꺼내는 데 오래 걸려요.</p>`,
       c:S=>{ const n=units(S.aw); return ctl(range("통로 폭","aw",S.aw,2,4,.5,S.aw+"m","좁게","넓게")+range("선반 층","lv",S.lv,1,6,1,S.lv+"층","1층","6층"))+`<p>선반 ${n}줄 × 30자리 × ${S.lv}층 = <b>${num(cap(S.aw,S.lv))}자리</b>예요. 하나를 꺼내는 데 약 ${fetch(S.lv)}초(예시)가 걸려요.</p>`; },
       r:`통로를 아주 좁히려면 좁은 통로용 장비가 필요해요.`,
       scene:S=>{ const n=units(S.aw), R=seq(n,i=>part("logistics2Rack","u"+i,0,(i-(n-1)/2)*(2+S.aw)*18,{w:200,d:36,h:20+S.lv*22,lv:S.lv,cols:3,items:seq(S.lv*3,()=>"card")})); return {B:R,L:[above(R[0],`${num(cap(S.aw,S.lv))}자리`,{tone:"sun"}),between("aw",R[0],R[1],`통로 ${S.aw}m`,{tone:"mute"})],V:[[0,-190,0],[0,190,0]]}; }},
      {n:"선반 주소",k:"직접 해보기",h:"통로, 칸, 층으로 번호를 매겨요",
       b:`<p>선반마다 <b>주소</b>를 붙이면 처음 온 사람도 찾아요. 이 창고는 통로, 칸, 층 순서예요.</p>`,
       c:S=>{ const t=ADDR[S.tg], hit=S.ai===t[0]&&S.bay===t[1]&&S.lvl===t[2]; return ctl(picks("통로","ai",["A","B","C","D"],S.ai)+range("칸 번호","bay",S.bay,1,6,1,S.bay+"번","1","6")+picks("층","lvl",["1층","2층","3층"],S.lvl))+`<p>찾는 주소 <b>${addr(t[0],t[1],t[2])}</b>, 내가 가리킨 곳 ${addr(S.ai,S.bay,S.lvl)}${hit?`<br><b>찾았어요!</b> 층은 아래부터 세요.${act("nt","다음 주소",1)}`:"."}</p>`; },
       scene:S=>{ const t=ADDR[S.tg], R=seq(4,i=>part("logistics2Rack","a"+i,0,(i-1.5)*120,{w:300,d:40,h:118,lv:3,cols:6,nums:1,items:seq(18,j=>i===t[0]&&j===t[2]*6+t[1]-1?"green":"card"),hl:i===S.ai?S.lvl*6+S.bay-1:-1})); return {B:R,L:[...R.map((r,i)=>({id:"al"+i,x:-196,y:r.y+20,z:0,dy:0,text:"통로 "+"ABCD"[i]+(i===t[0]?" · 찾는 물건":""),tone:i===t[0]?"ok":i===S.ai?"sun":"mute"}))],V:[[-230,-190,0],[170,190,0]]}; }},
      {n:"로봇",k:"직접 해보기",h:"걸어가기와 가져오기를 견줘요",
       b:`<p>사람이 선반까지 걸어가는 방식이 있고, 로봇이 선반을 통째로 <b>작업대로 가져오는</b> 방식이 있어요. 하루 주문 줄 수를 바꿔 보세요.</p>`,
       c:S=>{ const c=capP(S.rm), w=Math.ceil(S.nl/c); return ctl(picks("방식","rm",["사람이 걸어가요","로봇이 가져와요"],S.rm)+range("하루 주문 줄 수","nl",S.nl,500,5000,500,num(S.nl)+"줄","500줄","5,000줄"))+`<p>한 줄에 약 ${T[S.rm]}초(예시)라서 한 사람이 하루 <b>${num(c)}줄</b>이에요. ${num(S.nl)}줄이면 <b>${w}명</b>이 필요해요.</p>`; },
       r:`로봇과 전용 선반은 처음 돈이 많이 들어요. 주문이 꾸준히 많아야 이득이에요.`,
       scene:S=>{ const w=Math.min(8,Math.ceil(S.nl/capP(S.rm))), R=[-130,0,130].map((y,i)=>part("logistics2Rack","r"+i,-170,y,{w:160,d:40,h:100,lv:2,cols:3,items:seq(6,()=>"card")})), cr=part("crowd","cr",190,0,{w:140,d:110,n:w}), rb=S.rm?R.map((r,i)=>part("hub","rb"+i,30,r.y+r.d/2,{w:50,d:50,h:16,m:"sun",icon:"loop"})):[]; return {B:[...R,...rb,cr],L:[under(cr,`작업자 ${Math.ceil(S.nl/capP(S.rm))}명`,{tone:"sun"}),above(R[0],S.rm?"선반이 와요":"사람이 가요",{tone:"mute"})],W:R.map((r,i)=>({...link(r,cr,{at:70+i*14}),flow:{...go2(S.rm?1.4:2.2,S.rm?"green":"sun",S.rm?3:2),rev:S.rm?0:1}})),V:[[190,-150,0],[190,150,0]]}; }},
      {n:"배치 바꾸기",k:"직접 해보기",h:"같은 창고, 같은 사람, 다른 배치",
       b:`<p>물건 12가지를 놓는 방법만 바꿔 봐요. 상자의 숫자는 하루 나가는 횟수예요. 문은 왼쪽에 있고 오른쪽 열일수록 멀어요.</p>`,
       c:S=>ctl(picks("놓는 방법","ly",LN,S.ly))+`<p>${LN.map((t,k)=>`${t} <b>${km(k).toFixed(1)}km</b>`).join(" · ")}. 인기 순서는 아무렇게나보다 <b>${Math.round((1-km(2)/km(0))*100)}%</b> 덜 걸어요.</p>`,
       r:`계절이 바뀌면 인기 물건도 바뀌어요. 그래서 판매를 다시 따져서 배치를 정기적으로 고쳐요.`,
       scene:S=>{ const door=part("pad","dr",-340,0,{w:70,d:150,h:8}), B=SALES.map((s,p)=>{ const i=LAY[S.ly].indexOf(p); return part("pack","pd"+p,-240+(i>>1)*100,i%2?65:-65,{w:64,d:44,h:34,text:String(s),fs:19,m:p<2?"sun":p<5?"acc":"card"}); }); return {B:[door,...B],L:[under(door,"나가는 곳"),{id:"fr",x:260,y:130,z:0,dy:30,text:"60m",tone:"mute"},{id:"nr",x:-240,y:130,z:0,dy:30,text:"10m",tone:"mute"}],W:[{p:[[-300,0,2],[290,0,2]],tone:"road",flow:go2(2.4,"sun",3)}],V:[[290,110,0]]}; }},
      {n:"문의 자리",k:"직접 해보기",h:"들어오는 문과 나가는 문",
       b:`<p>창고 길이는 70m예요. 문을 <b>반대쪽 벽</b>에 내면 짐이 한 방향으로 흘러요. <b>같은 쪽 벽</b>에 내면 갔다가 되돌아와요.</p>`,
       c:S=>ctl(picks("문 위치","dr",["반대쪽 벽","같은 쪽 벽"],S.dr))+`<p>${S.dr?`갔다 되돌아오니 길이 2×거리예요. 자주 나가는 물건이 가까워서 평균 <b>${UAVG.toFixed(0)}m</b>예요.`:"어디에 두든 들어와서 나가는 길이 늘 <b>70m</b>예요."}</p>`,
       r:`같은 쪽 문은 짧지만 들어오는 짐과 나가는 짐이 한 문 앞에서 부딪혀요. 큰 창고는 문을 나눠서 막히지 않게 해요.`,
       scene:S=>{ const xs=m=>-200+m*5, R=[20,40,60].map((m,i)=>part("logistics2Rack","r"+i,xs(m),0,{w:70,d:44,h:92,lv:2,cols:2,items:seq(4,()=>"card")})), out=part("pad","out",-218,55,{w:44,d:60,h:8,m:"green"}), inn=part("pad","inn",S.dr?-218:168,-55,{w:44,d:60,h:8,m:"sun"}), xi=S.dr?-200:150, len=m=>S.dr?2*m:70; return {B:[out,inn,...R],L:[under(out,"나가는 문"),(S.dr?under:above)(inn,"들어오는 문"),...R.map((r,i)=>above(r,`${len([20,40,60][i])}m`,{tone:i===0?"ok":i===2?"bad":"mute"}))],W:[0,2].map(i=>({p:[[xi,-55,2],[xs([20,40,60][i]),-55,2],[xs([20,40,60][i]),55,2],[-195,55,2]],tone:i?"bad":"sun",flow:go2(2,i?"bad":"sun",2)})),V:[[190,-100,0],[-230,100,0]]}; }}
    ]};
})();

const PICKING=(()=>{
  const CELL=5, CX=c=>-250+c*100, CY=r=>-150+r*100, DEP=[0,0];
  const man=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
  const walk=(pts,st=DEP)=>{ let t=0,p=st; for(const q of pts){ t+=man(p,q); p=q; } return pts.length?t+man(p,st):0; };
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
  const SETS=[[[2,1],[5,0],[1,3],[4,2],[3,3]],[[1,1],[4,0],[2,3],[5,2],[3,1],[0,3],[4,3]]];
  const best=memo(s=>{ let b=1e9,br=[]; for(const p of perms(seq(SETS[s].length,i=>i))){ const l=walk(p.map(i=>SETS[s][i])); if(l<b){ b=l; br=p; } } return {len:b,route:br}; });
  const near=s=>{ const c=SETS[s], left=seq(c.length,i=>i), r=[]; let p=DEP; while(left.length){ left.sort((a,b)=>man(p,c[a])-man(p,c[b])||a-b); const i=left.shift(); r.push(i); p=c[i]; } return r; };
  const serp=cells=>{ const cols=[...new Set(cells.map(c=>c[0]))].sort((a,b)=>a-b); let up=1; const out=[]; for(const c of cols){ out.push(...cells.filter(q=>q[0]===c).sort((a,b)=>up?a[1]-b[1]:b[1]-a[1])); up=1-up; } return out; };
  const trip=(cells,st=DEP)=>{ const o=serp(cells); return {len:walk(o,st),path:o}; };
  const trail=(pts,st=DEP)=>{ const w=[[CX(st[0]),CY(st[1]),2]]; let p=st; for(const q of [...pts,st]){ w.push([CX(q[0]),CY(p[1]),2],[CX(q[0]),CY(q[1]),2]); p=q; } return w; };
  const BO=[[[1,2],[4,1],[2,3]],[[5,3],[2,0],[3,2]],[[1,0],[4,3],[5,1]],[[3,1],[2,2],[1,3]]], BT=[1,2,4], OT=["acc","sun","green","violet"], LT=["sun","acc","bad","mute"];
  const bat=k=>{ const tr=seq(4/k,g=>trip(BO.slice(g*k,g*k+k).flat())); return {tr,total:tr.reduce((a,t)=>a+t.len,0)}; };
  const ZO=(()=>{ const r=rng(77); return seq(6,()=>{ const o=[]; while(o.length<4){ const c=[1+Math.floor(r()*5),Math.floor(r()*4)]; if(!o.some(q=>q[0]===c[0]&&q[1]===c[1])) o.push(c); } return o; }); })();
  const ZS=[[0],[0,3],[0,2,4]], zoneOf=(z,c)=>z===1?0:z===2?(c<3?0:1):(c<2?0:c<4?1:2), SPD=1, PT=10;
  const zone=z=>{ const stage=seq(z,()=>[]), per=[]; let tot=0; for(const o of ZO) for(let k=0;k<z;k++){ const it=o.filter(c=>zoneOf(z,c[0])===k), t=trip(it,[ZS[z-1][k],0]); tot+=t.len; stage[k].push(t.len*CELL/SPD+it.length*PT); per.push(t.len); } const worst=Math.max(...stage.map(a=>mean(a))); return {each:mean(per)*CELL,tot:tot/ZO.length*CELL,rate:3600/worst}; };
  const NM=["문","A","B","C","D","E"], LET="ABCDEFG";
  const board=(S,cells,o={})=>[...seq(24,i=>i).slice(1).map(i=>part("pad","sh"+i,CX(i%6),CY(Math.floor(i/6)),{w:80,d:74,h:5,m:o.zone?["acc","sun","green"][zoneOf(o.zone,i%6)]:"pad"})),part("pad","dp",CX(0),CY(0),{w:80,d:74,h:7,m:"green"})];
  const cellPart=(c,id,o)=>part("pack",id,CX(c[0]),CY(c[1]),{w:52,d:44,h:36,...o});
  const tail=(S,set)=>{ const c=SETS[set], r=S.rt, sofar=walk(r.map(i=>c[i]),DEP), part_=r.length?sofar-man(c[r.at(-1)],DEP):0, done=r.length===c.length; return {len:done?sofar:part_,done}; };
  return {id:"picking",title:"주문 하나 모으는 길",sub:"주문 목록의 물건을 어떤 순서로 모으느냐에 따라 걷는 길이 달라져요.",legend:"한 칸은 5m라고 해 봤어요. 걷는 길은 실제로 계산한 값이에요.",key:"피킹 주문 걷는 거리 맨해튼 최단 경로 묶음 피킹 구역 피킹",
    init:()=>({step:0,fa:0,fb:1,rt:[],bt:0,zn:0,cut:0}),
    enter:S=>{ S.rt=[]; },
    acts:{undo:S=>{ S.rt.pop(); }, reset:S=>{ S.rt=[]; }, nn:S=>{ S.rt=near(S.step===3?1:0); }},
    changed:(S,k)=>{ if(k==="tap"&&!S.rt.includes(S.tap)) S.rt.push(S.tap); },
    goals:[["주문서대로 모으기",0],["걷는 길 계산",1],["순서를 바꿔 짧게",2],["가장 짧은 길 도전",3],["주문 묶어 모으기",4],["구역 나눠 이어 달리기",5],["걷는 시간의 몫",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["물건","5개",0],["주문서 순서",walk(SETS[0])*CELL+"m",1]];
      if(s===1){ const a=S.fa?SETS[0][S.fa-1]:DEP, b=S.fb?SETS[0][S.fb-1]:DEP; return [["두 곳 사이",man(a,b)+"칸",0],["길이",man(a,b)*CELL+"m",1]]; }
      if(s===2){ const t=tail(S,0); return [["걷는 길",t.len*CELL+"m",1],["주문서 순서",walk(SETS[0])*CELL+"m",0]]; }
      if(s===3){ const t=tail(S,1); return [["걷는 길",t.len*CELL+"m",1],["목표",best(1).len*CELL+"m",0]]; }
      if(s===4){ const b=bat(BT[S.bt]); return [["전체 걷는 길",b.total*CELL+"m",0],["주문 하나당",Math.round(b.total*CELL/4)+"m",1]]; }
      if(s===5){ const z=zone(S.zn+1); return [["한 사람이 한 주문에",Math.round(z.each)+"m",1],["시간당 주문",Math.round(z.rate)+"개",0]]; }
      return [["전체 시간",Math.round(100-55*S.cut/100)+"%",1],["걷는 시간",Math.round(55*(1-S.cut/100))+"%",0]]; },
    steps:[
      {n:"주문서",k:"개념",h:"목록 순서대로 걸으면요?",
       b:`<p>주문서에 A부터 E까지 다섯 물건이 적혀 있어요. 가장 쉬운 건 <b>적힌 순서대로</b> 찾아 담는 거예요. 문에서 출발해 문으로 돌아와요.</p>`,
       scene:()=>{ const c=SETS[0], pk=c.map((q,i)=>cellPart(q,"it"+i,{text:LET[i],m:"sun"})), od=part("doc","od",-340,-150,{h:56}); return {B:[...board(null,c),od,...pk,part("person","me",CX(0)+20,CY(0)+20,{m:"acc",h:56})],L:[above(od,"주문서"),above(pk[0],"A",{tone:"mute"}),{id:"len",x:0,y:230,z:0,dy:0,text:`A→B→C→D→E→문 ${walk(c)*CELL}m`,tone:"sun"}],W:[{p:trail(c),tone:"sun",flow:go2(5,"sun",3)}],V:[[-340,-190,0],[260,250,0]]}; }},
      {n:"칸 세기",k:"직접 해보기",h:"가로 칸 + 세로 칸",
       b:`<p>창고는 바둑판 같아요. 선반 사이를 직각으로만 걸어서 두 곳 사이 길이는 <b>가로 칸 수 + 세로 칸 수</b>예요. 한 칸이 5m예요.</p>`,
       c:S=>{ const a=S.fa?SETS[0][S.fa-1]:DEP, b=S.fb?SETS[0][S.fb-1]:DEP, dx=Math.abs(a[0]-b[0]), dy=Math.abs(a[1]-b[1]); return ctl(picks("어디에서","fa",NM,S.fa)+picks("어디까지","fb",NM,S.fb))+`<p>${dx+dy?`가로 ${dx}칸 + 세로 ${dy}칸 = ${dx+dy}칸, ${dx+dy}칸 × 5m = <b>${(dx+dy)*CELL}m</b>예요.`:"같은 곳이라 걸을 필요가 없어요."}</p>`; },
       scene:S=>{ const c=SETS[0], a=S.fa?c[S.fa-1]:DEP, b=S.fb?c[S.fb-1]:DEP, pk=c.map((q,i)=>cellPart(q,"it"+i,{text:LET[i],m:i===S.fa-1||i===S.fb-1?"sun":"card"})); return {B:[...board(null,c),...pk],L:[S.fa?above(pk[S.fa-1],"출발",{tone:"ok"}):{id:"p_dp",x:CX(0),y:CY(0),z:7,dy:-30,text:"출발",tone:"ok"},...(S.fb!==S.fa?[S.fb?above(pk[S.fb-1],"도착",{tone:"bad"}):{id:"p_dq",x:CX(0),y:CY(0),z:7,dy:-30,text:"도착",tone:"bad"}]:[])],W:[{p:[[CX(a[0]),CY(a[1]),2],[CX(b[0]),CY(a[1]),2],[CX(b[0]),CY(b[1]),2]],tone:"sun",arrow:1,flow:go2(1.6,"sun",2)}]}; }},
      {n:"순서 정하기",k:"직접 해보기",h:"순서를 바꾸면 길이 달라져요",
       b:`<p>물건을 눌러서 담을 <b>순서</b>를 정해요. 모두 담으면 문으로 돌아와요. 주문서 순서보다 짧게 걸을 수 있을까요?</p>`,
       c:S=>{ const t=tail(S,0), L0=walk(SETS[0]), B=best(0).len; return ctl(act("undo","한 걸음 취소",1)+act("reset","처음부터",1))+`<p>${!S.rt.length?"물건을 눌러 가는 순서를 정해요.":!t.done?`지금까지 <b>${t.len*CELL}m</b> 걸었어요. 남은 물건 ${5-S.rt.length}개.`:`돌아오기까지 모두 <b>${t.len*CELL}m</b>예요. 주문서 순서는 ${L0*CELL}m였어요. ${t.len===B?"<b>가장 짧은 길이에요!</b>":t.len<L0?"더 짧게 걸었어요. 가장 짧은 길은 "+B*CELL+"m예요.":"주문서 순서보다 길어요. 다시 해 봐요."}`}</p>`; },
       scene:S=>{ const c=SETS[0], pk=c.map((q,i)=>cellPart(q,"it"+i,{text:S.rt.includes(i)?String(S.rt.indexOf(i)+1):LET[i],m:S.rt.includes(i)?"sun":"card",hit:["tap",i]})), cur=S.rt.length?c[S.rt.at(-1)]:DEP, pts=S.rt.map(i=>c[i]), done=S.rt.length===c.length; return {B:[...board(null,c),...pk,part("person","me",CX(cur[0])+20,CY(cur[1])+20,{m:"acc",h:56})],L:[above(pk[0],"눌러서 담아요",{tone:"mute"})],W:S.rt.length?[{p:done?trail(pts):trail(pts).slice(0,-2),tone:"sun",flow:go2(3,"sun",2)}]:[]}; }},
      {n:"최단 도전",k:"직접 해보기",h:"물건 7개, 순서는 5,040가지",
       b:`<p>물건이 7개로 늘었어요. 순서가 <b>5,040가지</b>라 하나씩 다 따지기 어려워요. 목표 길이에 닿는 순서를 찾아 보세요.</p>`,
       c:S=>{ const t=tail(S,1), B=best(1).len, N=walk(near(1).map(i=>SETS[1][i])); return ctl(act("nn","가까운 곳부터 가기",1)+act("undo","한 걸음 취소",1)+act("reset","처음부터",1))+`<p>${!S.rt.length?`목표는 <b>${B*CELL}m</b>예요. 물건을 눌러 순서를 정해요.`:!t.done?`지금까지 <b>${t.len*CELL}m</b>. 남은 물건 ${7-S.rt.length}개.`:`모두 <b>${t.len*CELL}m</b>. ${t.len===B?"<b>목표에 닿았어요!</b>":`목표보다 ${(t.len-B)*CELL}m 길어요. 가까운 곳부터 가면 ${N*CELL}m예요.`}`}</p>`; },
       r:`모든 곳을 한 번씩 도는 가장 짧은 길 찾기는 알고리즘 앱의 ‘모두 들르는 길’에서 이어서 배워요.`,
       scene:S=>{ const c=SETS[1], pk=c.map((q,i)=>cellPart(q,"it"+i,{text:S.rt.includes(i)?String(S.rt.indexOf(i)+1):String(i+1),m:S.rt.includes(i)?"sun":"card",hit:["tap",i]})), cur=S.rt.length?c[S.rt.at(-1)]:DEP, pts=S.rt.map(i=>c[i]), done=S.rt.length===c.length; return {B:[...board(null,c),...pk,part("person","me",CX(cur[0])+20,CY(cur[1])+20,{m:"acc",h:56})],L:[above(pk[0],"눌러서 담아요",{tone:"mute"})],W:S.rt.length?[{p:done?trail(pts):trail(pts).slice(0,-2),tone:"sun",flow:go2(3,"sun",2)}]:[]}; }},
      {n:"묶어 모으기",k:"직접 해보기",h:"여러 주문을 한 번에",
       b:`<p>주문이 4개 있어요. 하나씩 나가면 같은 길을 여러 번 걸어요. 한 번에 <b>여러 주문을 묶어서</b> 모으면 어떨까요? 한 줄씩 훑는 길로 계산했어요.</p>`,
       c:S=>{ const b=bat(BT[S.bt]), b1=bat(1); return ctl(picks("묶는 주문 수","bt",BT.map(n=>n+"개"),S.bt))+`<p>${BT[S.bt]===1?`주문마다 한 번씩 나가서 전체 <b>${b.total*CELL}m</b>, 주문 하나당 ${Math.round(b.total*CELL/4)}m예요.`:`${b.tr.length}번 나가서 전체 <b>${b.total*CELL}m</b>예요. 주문 하나당 <b>${Math.round(b.total*CELL/4)}m</b>로, 하나씩일 때 ${Math.round(b1.total*CELL/4)}m에서 줄었어요.`}</p>`; },
       r:`대신 모은 물건을 주문별로 나누는 일이 생겨요. 한 번에 들 수 있는 양도 정해져 있어요.`,
       scene:S=>{ const k=BT[S.bt], pk=BO.flatMap((o,i)=>o.map((q,j)=>cellPart(q,"o"+i+j,{m:OT[i],text:String(i+1)}))), b=bat(k); return {B:[...board(null,[]),...pk],L:[...OT.map((t,i)=>({id:"ol"+i,x:CX(5)+40+(i>>1)*0,y:CY(i)-20,z:0,dy:0,text:`주문 ${i+1}`,tone:"mute"}))],W:b.tr.map((t,g)=>({p:trail(t.path),tone:LT[g],flow:go2(4+g*.3,["sun","acc","bad","sun"][g],2)})),V:[[330,0,0]]}; }},
      {n:"구역 나누기",k:"직접 해보기",h:"구역마다 한 사람씩 이어 달려요",
       b:`<p>창고를 <b>구역</b>으로 나누고, 구역마다 한 사람이 자기 구역 물건만 담아요. 바구니는 구역을 차례로 지나요. 이어달리기와 같아요.</p>`,
       c:S=>{ const z=zone(S.zn+1), z1=zone(1); return ctl(picks("구역 수","zn",["1개","2개","3개"],S.zn))+`<p>한 사람이 한 주문에 걷는 길은 <b>${Math.round(z.each)}m</b>, 시간당 <b>${Math.round(z.rate)}개</b> 해요. ${S.zn?`구역 1개일 때 ${Math.round(z1.each)}m, ${Math.round(z1.rate)}개예요. 대신 사람이 ${S.zn+1}명 필요해요.`:"사람은 한 명이에요."}</p>`; },
       r:`구역마다 일이 다르면 한 곳에 바구니가 쌓여요. 인기 물건이 몰린 구역은 더 잘게 나눠요.`,
       scene:S=>{ const z=S.zn+1, o=ZO[0], pk=o.map((q,i)=>cellPart(q,"it"+i,{m:["acc","sun","green"][zoneOf(z,q[0])],text:String(i+1)})), W=seq(z,k=>{ const it=o.filter(c=>zoneOf(z,c[0])===k), st=[ZS[z-1][k],0]; return {p:trail(trip(it,st).path,st),tone:LT[k],flow:go2(3,["sun","green","bad"][k],2)}; }), ppl=seq(z,k=>part("person","me"+k,CX(ZS[z-1][k])+20,CY(0)+20,{m:["acc","sun","green"][k],h:56})); return {B:[...board(S,[],{zone:z}),...pk,...ppl],L:[above(ppl[0],`작업자 ${z}명`,{tone:"sun"})],W,V:[[330,0,0]]}; }},
      {n:"걷는 몫",k:"직접 해보기",h:"걷는 시간이 가장 커요",legend:EX,
       b:`<p>한 줄을 모으는 시간을 쪼개 보면 <b>걷는 시간</b>이 가장 커요. 이 예시 창고에서는 절반이 넘어요. 걷는 길을 줄이면 전체가 얼마나 줄까요?</p>`,
       c:S=>{ const w=55*(1-S.cut/100), t=100-55*S.cut/100; return ctl(range("걷는 길 줄이기","cut",S.cut,0,60,5,S.cut+"%","그대로","60% 줄임"))+`<p>걷는 시간이 55%에서 <b>${Math.round(w)}%</b>가 되고, 전체는 100%에서 <b>${Math.round(t)}%</b>가 돼요.</p>`; },
       r:`창고마다 비율은 달라요. 그래도 걷는 시간이 큰 몫이라서 배치, 순서, 묶기를 가장 먼저 손봐요.`,
       scene:S=>{ const v=[55*(1-S.cut/100),15,20,10], B=chart(v,{sp:120,w:84,d:84,unit:3,id:"tm",lag:50,tone:i=>i?"acc":"bad"}); return {B,L:[...B.map((b,i)=>above(b,`${Math.round(v[i])}%`,{tone:i?"mute":"bad"})),...B.map((b,i)=>under(b,["걷기","찾기","집어 담기","적고 확인"][i],{tone:"mute"}))]}; }}
    ]};
})();

const INVENT=(()=>{
  const MU=20, COST=1000, HOLD=10, LOSS=500, KEEP=100, Q=60;
  const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const Z30=(()=>{ const r=rng(3); return seq(30,()=>gauss(r)); })(), Z14=(()=>{ const r=rng(12); return seq(14,()=>gauss(r)); })();
  const DEM=Z30.map(z=>Math.max(0,Math.round(MU+5*z))), STK=seq(13,i=>10+i*2);
  const lost=st=>mean(DEM.map(d=>Math.max(0,d-st))), left=st=>mean(DEM.map(d=>Math.max(0,st-d))), day=st=>lost(st)*LOSS+left(st)*KEEP, BESTK=STK.reduce((b,s,i)=>day(s)<day(STK[b])?i:b,0);
  const K={80:.84,90:1.28,95:1.65,99:2.33,99.9:3.09}, LV=[80,90,95,99,99.9], safe=(k,sd,L)=>Math.ceil(k*sd*Math.sqrt(L));
  const sim=({R,L=3,days=120,seed=11,late=0,sd=6})=>{ const rd=rng(seed), rl=rng(seed+99), dm=seq(days,()=>Math.max(0,Math.round(MU+sd*gauss(rd)))); let h=R+Q, on=0, so=0, lo=0, tot=0; const pipe=[], series=[];
    for(let t=0;t<days;t++){ for(let i=pipe.length-1;i>=0;i--) if(pipe[i][0]<=t){ h+=pipe[i][1]; on-=pipe[i][1]; pipe.splice(i,1); }
      const d=dm[t], sold=Math.min(h,d); h-=sold; lo+=d-sold; if(d>sold) so++; if(h+on<=R){ pipe.push([t+L+(rl()<late?2:0),Q]); on+=Q; } tot+=h; series.push({h,short:d>sold}); }
    return {series,so,lo,avg:tot/days,dem:dm.reduce((a,b)=>a+b)}; };
  const run=memo((ss,seed)=>sim({R:MU*3+ss,seed})), duel=memo(late=>[0,20].map(ss=>sim({R:MU*3+ss,days:300,seed:21,late:late/100})));
  const SEEDS=[11,23,37,41,59];
  return {id:"inventory",title:"얼마나 쌓아 둘까",sub:"너무 많으면 돈이 묶이고, 너무 적으면 팔 때 없어요. 알맞은 양을 계산해 봐요.",legend:EX,key:"재고 보관비 품절 재주문점 안전 재고 서비스 수준 리드타임 표준편차",
    init:()=>({step:0,stock:200,sk:5,dd:20,ld:3,sd:5,sg:6,ld2:4,ss:0,sx:0,lv:2,late:10}),
    acts:{again:S=>{ S.sx=(S.sx+1)%5; }},
    goals:[["쌓아 두면 드는 돈",0],["모자라면 생기는 손해",1],["재주문점 계산",2],["들쭉날쭉한 판매",3],["안전 재고 계산",4],["품절 모의실험",5],["서비스 수준과 재고",6],["딱 맞춰 vs 넉넉히",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["묶인 돈",num(S.stock*COST)+"원",1],["한 달 보관비",num(S.stock*HOLD*30)+"원",0]];
      if(s===1){ const st=STK[S.sk]; return [["하루 평균 손해",num(day(st))+"원",1],["팔지 못한 개수",lost(st).toFixed(1)+"개",0]]; }
      if(s===2) return [["재주문점",S.dd*S.ld+"개",1]];
      if(s===3){ const v=Z14.map(z=>Math.max(0,Math.round(MU+S.sd*z))); return [["가장 많이 팔린 날",Math.max(...v)+"개",0],["가장 적게 팔린 날",Math.min(...v)+"개",1]]; }
      if(s===4){ const sf=safe(1.65,S.sg,S.ld2); return [["안전 재고",sf+"개",1],["재주문점",MU*S.ld2+sf+"개",0]]; }
      if(s===5){ const a=run(S.ss,SEEDS[S.sx]); return [["품절한 날","120일 중 "+a.so+"일",1],["못 판 개수",a.lo+"개",0]]; }
      if(s===6){ const sf=safe(K[LV[S.lv]],6,4); return [["안전 재고",sf+"개",1],["모자랄 위험",+(100-LV[S.lv]).toFixed(1)+"%",0]]; }
      const d=duel(S.late); return [["품절한 날(300일)","딱 맞춰 "+d[0].so+" · 넉넉히 "+d[1].so,1],["평균 재고","딱 맞춰 "+Math.round(d[0].avg)+" · 넉넉히 "+Math.round(d[1].avg),0]]; },
    steps:[
      {n:"쌓으면",k:"직접 해보기",h:"재고는 돈을 묶어 둬요",
       b:`<p>가게에 쌓인 물건은 아직 팔리지 않은 <b>돈</b>이에요. 햇살 마트의 주스는 개당 원가 1,000원이고, 하루 보관비가 개당 10원이에요.</p>`,
       c:S=>ctl(range("쌓아 둔 개수","stock",S.stock,0,400,20,S.stock+"개","없음","400개"))+`<p>${S.stock}개 × 1,000원 = <b>${num(S.stock*COST)}원</b>이 묶여요. 한 달 보관비는 ${S.stock}개 × 10원 × 30일 = <b>${num(S.stock*HOLD*30)}원</b>이에요.</p>`,
       r:`보관비에는 창고 자리, 전기, 상하거나 못 쓰게 될 위험도 들어가요. 그래서 실제 비용은 더 커요.`,
       scene:S=>{ const n=Math.round(S.stock/400*12), r=part("logistics2Rack","rk",-170,0,{w:150,d:56,h:124,lv:4,cols:3,items:seq(12,i=>i<n?"sun":0)}), b=part("bar","mn",150,0,{w:80,d:80,h:Math.max(4,S.stock/400*170),m:"sun",grow:1}); return {B:[r,b],L:[above(r,`재고 ${S.stock}개`),above(b,`묶인 돈 ${num(S.stock*COST)}원`,{tone:"sun"}),under(b,"묶인 돈")],V:[[150,0,190]]}; }},
      {n:"모자라면",k:"직접 해보기",h:"적어도 손해, 많아도 손해",legend:SIM,
       b:`<p>하루 평균 20개 팔려요. 모자라서 못 팔면 개당 500원을, 남으면 개당 100원을 잃는다고 해 봐요(예시). 30일치 판매로 계산했어요.</p>`,
       c:S=>{ const st=STK[S.sk]; return ctl(range("아침에 채워 둘 개수","sk",S.sk,0,12,1,st+"개","10개","34개"))+`<p>${st}개로 시작하면 하루 평균 <b>${num(day(st))}원</b> 손해예요. 못 판 ${lost(st).toFixed(1)}개, 남은 ${left(st).toFixed(1)}개예요. 가장 적은 손해는 ${STK[BESTK]}개일 때예요.</p>`; },
       r:`놓친 이익이 남는 비용보다 크면 조금 넉넉히 두는 게 이득이에요. 비율이 바뀌면 알맞은 양도 바뀌어요.`,
       scene:S=>{ const v=STK.map(day), mx=Math.max(...v), B=chart(v,{sp:44,w:32,d:56,unit:160/mx,id:"cs",lag:20,tone:i=>i===S.sk?"sun":i===BESTK?"green":"acc"}); return {B,L:[above(B[S.sk],`${num(v[S.sk])}원`,{tone:"sun"}),under(B[BESTK],"가장 적음",{tone:"ok"})],V:[[0,0,190]]}; }},
      {n:"재주문점",k:"직접 해보기",h:"언제 주문할까요?",
       b:`<p>주문한 물건은 며칠 뒤에 와요. 오는 동안에도 팔리니까, 재고가 <b>그 사이 팔릴 양</b>만큼 남았을 때 주문해야 해요.</p>`,
       c:S=>ctl(range("하루 판매량","dd",S.dd,5,40,5,S.dd+"개","5개","40개")+range("배달 기간","ld",S.ld,1,7,1,S.ld+"일","1일","7일"))+`<p><b>재주문점 = 하루 판매량 × 배달 기간</b> = ${S.dd} × ${S.ld} = <b>${S.dd*S.ld}개</b>예요. 재고가 이만큼 남으면 바로 주문해요.</p>`,
       r:`오는 사이 판매가 평균과 똑같다고 본 셈이에요. 다음 단계부터 이 가정이 깨질 때를 다뤄요.`,
       scene:S=>{ const B=seq(S.ld,i=>part("bar","d"+i,-60+(i-(S.ld-1)/2)*58+60,0,{w:44,d:60,h:S.dd*3.4,m:"sun",delay:i*40})), ck=part("clock","ck",-270,0,{t:S.ld/7,w:80,d:80,h:96}); return {B:[ck,...B],L:[above(ck,`배달 ${S.ld}일`,{tone:"mute"}),above(B[Math.floor((S.ld-1)/2)],`${S.dd} × ${S.ld} = ${S.dd*S.ld}개`,{tone:"sun"}),under(B[0],"하루 판매 한 칸씩",{tone:"mute"})],V:[[60,0,150],[-270,100,0]]}; }},
      {n:"들쭉날쭉",k:"직접 해보기",h:"평균이 같아도 날마다 달라요",legend:SIM,
       b:`<p>하루 평균 20개 팔리는 날 14일을 봐요. 판매가 <b>들쭉날쭉한 정도</b>가 클수록 어떤 날은 많고 어떤 날은 적어요.</p>`,
       c:S=>{ const v=Z14.map(z=>Math.max(0,Math.round(MU+S.sd*z))); return ctl(range("들쭉날쭉한 정도","sd",S.sd,0,10,1,String(S.sd),"일정함","심함"))+`<p>${S.sd?`평균은 20개 안팎인데 가장 많이 팔린 날은 <b>${Math.max(...v)}개</b>, 가장 적게 팔린 날은 <b>${Math.min(...v)}개</b>예요.`:"매일 똑같이 20개씩 팔려요. 이러면 여분이 필요 없어요."}</p>`; },
       r:`이 들쭉날쭉한 정도가 통계에서 말하는 표준편차예요. 통계와 데이터 앱에서 한 걸음 더 배워요.`,
       scene:S=>{ const v=Z14.map(z=>Math.max(0,Math.round(MU+S.sd*z))), mx=Math.max(...v), mn=Math.min(...v), B=chart(v,{sp:40,w:28,d:56,unit:3.2,id:"dy",lag:15,tone:i=>v[i]===mx&&S.sd?"sun":v[i]===mn&&S.sd?"bad":"acc"}), bi=v.indexOf(mx), ni=v.indexOf(mn); return {B,L:S.sd?[above(B[bi],`${mx}개`,{tone:"sun"}),above(B[ni],`${mn}개`,{tone:"bad"})]:[above(B[6],"매일 20개",{tone:"mute"})],V:[[0,0,150]]}; }},
      {n:"안전 재고",k:"직접 해보기",h:"모자랄 때를 위한 여분",
       b:`<p>판매가 들쭉날쭉하면 재주문점에 <b>안전 재고</b>를 더해요. 여유 = 1.65 × 들쭉날쭉한 정도 × √배달일이에요(1.65는 약 95% 값).</p>`,
       c:S=>{ const sf=safe(1.65,S.sg,S.ld2); return ctl(range("들쭉날쭉한 정도","sg",S.sg,1,10,1,String(S.sg),"작음","큼")+range("배달 기간","ld2",S.ld2,1,9,1,S.ld2+"일","1일","9일"))+`<p>${MU} × ${S.ld2} = ${MU*S.ld2}개, 여유 1.65 × ${S.sg} × ${Math.sqrt(S.ld2).toFixed(1)} → <b>${sf}개</b>. 재주문점은 <b>${MU*S.ld2+sf}개</b>예요.</p>`; },
       r:`배달이 4배 길어도 여유는 2배(√4)만 늘어요. 날마다의 들쭉날쭉이 서로 일부 상쇄되기 때문이에요.`,
       scene:S=>{ const sf=safe(1.65,S.sg,S.ld2), a=MU*S.ld2*.8, b1=part("bar","b1",-60,0,{w:90,d:90,h:a,m:"acc",grow:1}), b2=part("bar","b2",-60,0,{w:90,d:90,z:a,h:Math.max(4,sf*.8),m:"sun",grow:1}), ck=part("clock","ck",190,0,{t:S.ld2/9,w:80,d:80,h:96}); return {B:[b1,b2,ck],L:[under(b1,`팔릴 양 ${MU*S.ld2}개`,{tone:"mute"}),above(b2,`재주문점 ${MU*S.ld2+sf}개`,{tone:"sun"}),under(ck,`배달 ${S.ld2}일`,{tone:"mute"})],V:[[-60,0,230]]}; }},
      {n:"모의실험",k:"직접 해보기",h:"120일을 미리 해 봐요",legend:SIM,
       b:`<p>하루 평균 20개, 배달 3일, 한 번에 60개를 주문해요. 여분을 정하고 <b>120일</b>을 흘려 보내요. 막대는 처음 30일의 남은 재고예요.</p>`,
       c:S=>{ const a=run(S.ss,SEEDS[S.sx]); return ctl(range("안전 재고","ss",S.ss,0,40,5,S.ss+"개","0","40개")+GAP+act("again","다른 120일로 해 보기",1))+`<p>재주문점 ${MU*3+S.ss}개로 <b>${a.so}일</b> 품절했고 못 판 건 ${a.lo}개예요. ${S.ss===0?"여분이 없으니 늘 아슬아슬해요.":S.ss<20?"줄었지만 가끔 모자라요.":"거의 모자라지 않아요."}</p>`; },
       r:`날을 바꾸면 숫자가 달라져도 경향은 같아요. 실제 가게는 이런 모의실험을 여러 번 돌려 보고 정해요.`,
       scene:S=>{ const a=run(S.ss,SEEDS[S.sx]), B=chart(a.series.slice(0,30).map(x=>x.h),{sp:21,w:16,d:56,unit:1.15,id:"sm",lag:8,tone:i=>a.series[i].short?"bad":"acc"}); return {B,L:[above(B[2],`재주문점 ${MU*3+S.ss}`,{tone:"mute"}),{id:"so",x:B[27].x,y:70,z:0,dy:30,text:`품절 ${a.series.slice(0,30).filter(x=>x.short).length}일 (30일 중)`,tone:a.so?"bad":"ok"}],V:[[0,0,170]]}; }},
      {n:"서비스 수준",k:"직접 해보기",h:"더 확실히 하려면 얼마나 더?",
       b:`<p>한 번 주문하고 기다리는 동안 <b>모자라지 않을 확률</b>이 서비스 수준이에요. 판매의 들쭉날쭉한 정도 6, 배달 4일로 계산했어요.</p>`,
       c:S=>{ const L=LV[S.lv], sf=safe(K[L],6,4), s95=safe(K[95],6,4), s999=safe(K[99.9],6,4); return ctl(picks("서비스 수준","lv",LV.map(v=>v+"%"),S.lv))+`<p>여유 계수 ${K[L]} × 6 × 2 → <b>${sf}개</b>. ${S.lv<3?`95%에서 99.9%로 올리면 ${s999-s95}개를 더 쌓아야 해요.`:`95%보다 ${sf-s95}개 더 필요해요. 마지막 몇 %가 가장 비싸요.`}</p>`; },
       r:`100%는 현실에서 거의 불가능해요. 값비싼 물건은 낮게, 꼭 있어야 하는 물건은 높게 정해요.`,
       scene:S=>{ const v=LV.map(l=>safe(K[l],6,4)), B=chart(v,{sp:104,w:70,d:70,unit:3.8,id:"sv",lag:50,tone:i=>i===S.lv?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,`${v[i]}개`,{tone:i===S.lv?"sun":"mute"})),...B.map((b,i)=>under(b,LV[i]+"%",{tone:"mute"}))]}; }},
      {n:"딱 맞춰?",k:"직접 해보기",h:"딱 맞춰 들일까요, 넉넉히 쌓을까요?",legend:SIM,
       b:`<p>안전 재고 0개인 <b>딱 맞춰 들이기</b>와 20개인 <b>넉넉히 쌓기</b>를 300일 겨뤄요. 배달이 2일 늦는 일이 얼마나 자주 생기는지 바꿔 봐요.</p>`,
       c:S=>{ const d=duel(S.late); return ctl(range("배달이 늦는 비율","late",S.late,0,30,5,S.late+"%","늘 제때","자주 늦음"))+`<p>딱 맞춰 들이면 <b>${d[0].so}일</b> 품절, 넉넉히 쌓으면 <b>${d[1].so}일</b>이에요. 평균 재고는 ${Math.round(d[0].avg)}개와 ${Math.round(d[1].avg)}개예요.</p>`; },
       r:`딱 맞춰 들이는 방식은 재고가 적은 대신 배달이 믿음직해야 해요. 늦는 일이 잦으면 여분이 필요해요.`,
       scene:S=>{ const d=duel(S.late), B=[part("bar","a1",-250,0,{w:70,d:70,h:Math.max(4,d[0].avg*1.2),m:"sun",grow:1}),part("bar","a2",-130,0,{w:70,d:70,h:Math.max(4,d[1].avg*1.2),m:"acc",grow:1}),part("bar","c1",70,0,{w:70,d:70,h:Math.max(4,d[0].so*1.4),m:"sun",grow:1}),part("bar","c2",190,0,{w:70,d:70,h:Math.max(4,d[1].so*1.4),m:"acc",grow:1})]; return {B,L:[above(B[0],`${Math.round(d[0].avg)}개`,{tone:"mute"}),above(B[1],`${Math.round(d[1].avg)}개`,{tone:"mute"}),above(B[2],`${d[0].so}일`,{tone:d[0].so>d[1].so?"bad":"mute"}),above(B[3],`${d[1].so}일`,{tone:"mute"}),...B.map((b,i)=>under(b,i%2?"넉넉히":"딱 맞춰",{tone:"mute"})),{id:"g1",x:-60,y:130,z:0,dy:30,text:"평균 재고",tone:"sun"},{id:"g2",x:260,y:130,z:0,dy:30,text:"품절한 날",tone:"sun"}],V:[[-250,0,190],[190,0,0],[-60,130,0],[260,130,0]]}; }}
    ]};
})();

const BULLWHIP=(()=>{
  const W=30, NZ=(()=>{ const r=rng(5); return seq(W,()=>Math.round(r()*6-3)); })();
  // 가게→도매→공장. 각 단계는 받은 주문(또는 손님 판매)의 최근 m주 평균으로 앞날을 어림하고, (배달 L주+1)주치까지 채워 두려고 주문해요.
  const sim=({L=2,m=3,share=0,lot=1,rise=10})=>{ const dem=seq(W,t=>100+NZ[t]+(t>=10?rise:0)); let din=dem; const ord=[]; for(let s=0;s<3;s++){ const src=share?dem:din, U=seq(W,t=>mean(src.slice(Math.max(0,t-m+1),t+1))*(L+1)); let acc=0; const out=din.map((d,t)=>{ acc+=Math.max(0,(share?dem[t]:d)+(t?U[t]-U[t-1]:0)); const q=lot>1?Math.floor(acc/lot)*lot:acc; acc-=q; return q; }); ord.push(out); din=out; } return {dem,ord}; };
  const run=memo((L,m,share,lot,rise)=>{ const r=sim({L,m,share,lot,rise}); return [r.dem,...r.ord]; });
  const NAME=["손님","가게","도매","공장"], TONE=["green","acc","violet","navy"], WK=[4,22];
  const peak=a=>Math.max(...a.slice(WK[0])), low=a=>Math.min(...a.slice(WK[0])), spr=a=>peak(a)-low(a);
  const rows=(rs,id="r")=>{ const all=rs.map(a=>a.slice(WK[0],WK[1])), mx=Math.max(...all.flat()), unit=Math.min(.55,170/mx), B=[], L=[]; all.forEach((v,r)=>{ const y=(r-1.5)*100, c=chart(v,{y,sp:26,w:19,d:44,unit,id:id+r+"_",lag:6,tone:i=>v[i]===Math.max(...v)?"bad":TONE[r]}); B.push(...c); L.push({id:id+"n"+r,x:-292,y,z:0,dy:0,text:NAME[r],tone:"mute"},{id:id+"p"+r,x:290,y,z:0,dy:0,text:`최대 ${Math.round(Math.max(...rs[r].slice(WK[0])))}`,tone:r?"sun":"mute"}); }); return {B,L,V:[[-300,-190,0],[300,190,0]]}; };
  const STORE=run(2,3,0,1,10)[1].slice(8,20).map(Math.round), NOW=S=>Math.min(12,S.w+1);
  const reset=S=>{ S.w=0; S.inv=200; S.bk=0; S.arr=[100,100]; S.mine=[]; S.mxb=0; };
  const PH=[["소문이 돌아요",150,220,330,3,"어떤 물건이 곧 없어진다는 소문이 돌면 손님이 평소보다 많이 사요. 선반이 비자 가게는 더 많이 주문하고, 도매와 공장은 그 위로 더 크게 받아요."],["공장이 달려요",120,160,300,6,"주문이 몰려서 공장은 쉬지 않고 만들어요. 가게마다 ‘못 받을지도 몰라’ 하고 한꺼번에 시킨 양이 이미 길 위에 있어요."],["한꺼번에 도착",100,60,120,12,"시킨 물건이 줄줄이 와서 선반이 가득 차요. 손님은 평소만큼만 사니까 이제 주문을 크게 줄여요."],["주문이 뚝",100,0,20,12,"쌓인 물건이 팔릴 때까지 주문이 거의 없어요. 공장은 일감이 줄고, 가게는 값을 내려서 팔기도 해요."]];
  return {id:"bullwhip",title:"채찍 효과",sub:"손님의 작은 변화가 사슬을 거슬러 올라갈수록 크게 흔들려요.",legend:SIM,key:"채찍 효과 공급망 주문 변동 정보 공유 묶음 주문 리드타임 맥주 게임",
    init:()=>({step:0,rs:10,L:1,mm:1,w:0,inv:200,bk:0,arr:[100,100],mine:[],mxb:0,q:100,sh:0,lot:0,ph:0,k1:0,k2:0,k3:1}),
    enter:S=>{ reset(S); },
    acts:{go:S=>{ if(S.w>=12) return; const w=S.w, inc=STORE[w]; S.inv+=S.arr[w]??100; const need=inc+S.bk, ship=Math.min(S.inv,need); S.inv-=ship; S.bk=need-ship; S.mxb=Math.max(S.mxb,S.bk); S.mine.push(S.q); S.arr[w+2]=S.q; S.w++; }, again:reset},
    goals:[["사슬과 주문의 방향",0],["위로 갈수록 커지는 주문",1],["왜 더 시킬까",2],["한 단계를 맡아 보기",3],["정보를 나누면",4],["주문 묶음을 줄이면",5],["값이 흔들리는 모습",6],["줄이는 방법 고르기",7]],
    hud:S=>{ const s=S.step, g=(a,b,c,d,e)=>run(a,b,c,d,e);
      if(s===0) return [["주문","손님 → 공장",0],["물건","공장 → 손님",1]];
      if(s===1){ const r=g(2,3,0,1,S.rs); return [["손님 최대 주문",peak(r[0])+"개",0],["공장 최대 주문",Math.round(peak(r[3]))+"개",1]]; }
      if(s===2){ const r=g([1,2,3,4][S.L],[1,3,5][S.mm],0,1,10); return [["공장 최대 주문",Math.round(peak(r[3]))+"개",1],["손님 최대 주문",peak(r[0])+"개",0]]; }
      if(s===3) return [["주차",Math.min(S.w+1,12)+" / 12",0],["재고",S.inv+"개",1],["밀린 주문",S.bk+"개",S.bk?1:0]];
      if(s===4){ const r=g(2,3,S.sh,1,10); return [["공장 최대 주문",Math.round(peak(r[3]))+"개",1],["손님 최대 주문",peak(r[0])+"개",0]]; }
      if(s===5){ const r=g(2,3,0,[1,20,50,100][S.lot],10); return [["공장 주문의 폭",Math.round(spr(r[3]))+"개",1],["손님 주문의 폭",spr(r[0])+"개",0]]; }
      if(s===6) return [["손님 구매",PH[S.ph][1]+"개",0],["공장이 받은 주문",PH[S.ph][3]+"개",1]];
      const r=g([1,2,4][S.k3],3,S.k1,[1,50][S.k2],10); return [["공장 최대 주문",Math.round(peak(r[3]))+"개",1],["목표","130개 이하",0]]; },
    steps:[
      {n:"사슬",k:"개념",h:"주문은 위로, 물건은 아래로",
       b:`<p>물건은 공장에서 도매, 가게를 거쳐 손님에게 가요. 반대로 <b>주문</b>은 손님에서 가게, 도매, 공장 쪽으로 거슬러 올라가요.</p><p>각 단계는 바로 아래 단계의 주문만 봐요.</p>`,
       scene:()=>{ const c=part("crowd","cs",-330,0,{w:120,d:100,n:6}), t=[["st",-140,"sun","star"],["wh",40,"violet","split"],["fc",220,"navy","gear"]].map(([id,x,m,icon])=>part("tower",id,x,0,{w:76,d:66,h:84,m,icon})), P=[c,...t]; return {B:P,L:[under(c,"손님"),...t.map((b,i)=>under(b,["가게","도매","공장"][i]))],W:P.slice(1).flatMap((b,i)=>[{...link(P[i],b,{off:-12}),flow:go2(2,"sun",2)},{...link(P[i],b,{off:12}),flow:{...go2(2,"green",2),rev:1}}])}; }},
      {n:"위로 갈수록",k:"직접 해보기",h:"손님 주문이 늘면 공장은요?",
       b:`<p>10주째에 손님이 <b>조금</b> 더 사기 시작해요. 막대는 한 주의 주문이에요. 가게, 도매, 공장은 각각 아래 단계의 주문을 보고 정해요.</p>`,
       c:S=>{ const r=run(2,3,0,1,S.rs); return ctl(range("손님이 늘어난 양","rs",S.rs,0,30,5,"+"+S.rs+"개","그대로","+30개"))+`<p>최대 주문은 손님 ${peak(r[0])}개, 가게 ${Math.round(peak(r[1]))}개, 도매 ${Math.round(peak(r[2]))}개, <b>공장 ${Math.round(peak(r[3]))}개</b>예요. 빨간 막대가 가장 큰 주예요.</p>`; },
       r:`이 모의실험은 단계마다 최근 3주 평균으로 앞날을 어림하고 배달 2주를 고려해 시키는 단순한 규칙이에요.`,
       scene:S=>rows(run(2,3,0,1,S.rs),"u")},
      {n:"왜 더 시킬까",k:"직접 해보기",h:"불안해서 여유를 둬요",
       b:`<p>단계마다 “배달이 오는 동안 모자랄라” 하고 <b>배달 기간 + 1주치</b>를 쌓아 두려고 해요. 늘어난 주문을 보면 그 몫까지 더 시켜요.</p>`,
       c:S=>{ const r=run([1,2,3,4][S.L],[1,3,5][S.mm],0,1,10); return ctl(range("배달 기간","L",S.L,0,3,1,[1,2,3,4][S.L]+"주","1주","4주")+picks("앞날을 어림하는 평균","mm",["1주","3주","5주"],S.mm))+`<p>공장의 최대 주문은 <b>${Math.round(peak(r[3]))}개</b>예요. ${S.L>1?"배달이 길수록 더 많이 쌓아 두려고 해서 커져요.":"배달이 짧으면 덜 시켜요."}${S.mm===0?" 한 주만 보면 변화에 크게 놀라요.":""}</p>`; },
       r:`평균 주 수가 짧을수록 한 번 늘어난 걸 ‘계속 늘어난다’고 믿는 셈이라 더 크게 반응해요.`,
       scene:S=>rows(run([1,2,3,4][S.L],[1,3,5][S.mm],0,1,10),"v")},
      {n:"내가 도매",k:"직접 해보기",h:"도매상이 되어 주문해요",legend:"가게 주문은 모의실험으로 계산한 값이에요.",
       b:`<p>당신은 <b>도매상</b>이에요. 매주 가게의 주문을 받고, 공장에 얼마나 주문할지 정해요. 주문한 물건은 <b>2주 뒤</b>에 와요. 12주를 버텨 보세요.</p>`,
       c:S=>{ const done=S.w>=12, sp=a=>Math.max(...a)-Math.min(...a); return ctl(range("이번 주 공장에 주문","q",S.q,0,300,10,S.q+"개","0","300개")+GAP+(done?"":act("go","이번 주 확정"))+act("again","처음부터",1))+`<p>${done?`12주가 끝났어요. 가게가 낸 주문의 폭은 ${sp(STORE)}개, 내가 낸 주문의 폭은 <b>${sp(S.mine)}개</b>예요. ${sp(S.mine)>sp(STORE)?"받은 것보다 더 크게 출렁였어요.":"받은 주문만큼 침착하게 시켰어요."} 가장 많이 밀린 주문은 ${S.mxb}개였어요.`:`${S.w+1}주차예요. 가게가 <b>${STORE[S.w]}개</b>를 주문했어요. 재고 ${S.inv}개${S.bk?`, 밀린 주문 ${S.bk}개`:""}예요.`}</p>`; },
       r:`맥주 게임이라는 수업용 실험에서도 사람들은 비슷하게 과하게 주문하곤 해요.`,
       scene:S=>{ const n=NOW(S), a=seq(12,i=>i<n?STORE[i]:0), b=seq(12,i=>S.mine[i]??0), c1=chart(a,{y:-90,sp:34,w:26,d:44,unit:.5,id:"in",lag:0,tone:i=>i<n?"acc":"off"}), c2=chart(b,{y:90,sp:34,w:26,d:44,unit:.5,id:"my",lag:0,tone:i=>i<S.mine.length?"sun":"off"}), ck=part("clock","ck",300,0,{t:S.w/12,w:80,d:80,h:96}); return {B:[...c1,...c2,ck],L:[{id:"l1",x:-270,y:-90,z:0,dy:0,text:"받은 주문",tone:"mute"},{id:"l2",x:-270,y:90,z:0,dy:0,text:"내가 낸 주문",tone:"sun"},under(ck,`${Math.min(S.w+1,12)}주차`,{tone:"mute"})],V:[[-300,-150,0],[330,150,0]]}; }},
      {n:"정보 나누기",k:"직접 해보기",h:"손님 판매를 모두 보면요",
       b:`<p>공장과 도매도 <b>손님이 실제로 산 양</b>을 볼 수 있다면, 아래 단계가 키운 주문 대신 진짜 수요를 보고 정해요.</p>`,
       c:S=>{ const r=run(2,3,S.sh,1,10); return ctl(picks("정보","sh",["주문만 봐요","손님 판매도 봐요"],S.sh))+`<p>공장의 최대 주문은 <b>${Math.round(peak(r[3]))}개</b>예요. ${S.sh?"손님의 변화만큼만 따라가서 세 단계가 거의 같아요.":"단계를 거칠 때마다 더 커져요."}</p>`; },
       r:`가게의 판매 자료를 도매와 공장이 함께 보는 방식이 실제로 쓰여요. 믿고 나누는 약속이 필요해요.`,
       scene:S=>rows(run(2,3,S.sh,1,10),"w")},
      {n:"묶음 줄이기",k:"직접 해보기",h:"한꺼번에 시키면 더 출렁여요",
       b:`<p>주문을 <b>묶음</b> 단위로만 받으면 어떤 주는 0개, 어떤 주는 한꺼번에 와요. 묶음이 클수록 위쪽이 보는 주문이 거칠어져요.</p>`,
       c:S=>{ const lot=[1,20,50,100][S.lot], r=run(2,3,0,lot,10); return ctl(picks("한 번에 시키는 묶음","lot",["1개","20개","50개","100개"],S.lot))+`<p>공장이 받는 주문의 폭(가장 많은 주 − 가장 적은 주)은 <b>${Math.round(spr(r[3]))}개</b>예요. 손님은 ${spr(r[0])}개예요.</p>`; },
       r:`그래서 주문을 자주 작게 하는 방식이 늘었어요. 대신 주문과 배달 횟수가 늘어 비용이 드니 균형을 봐요.`,
       scene:S=>rows(run(2,3,0,[1,20,50,100][S.lot],10),"x")},
      {n:"값이 흔들려요",k:"직접 해보기",h:"과하게 시키면 값도 출렁여요",legend:EX,
       b:`<p>어떤 물건이 갑자기 인기를 끌면 이런 일이 생길 수 있어요(일반 설명, 숫자는 예시). 네 단계를 차례로 눌러 보세요.</p>`,
       c:S=>ctl(picks("흐름","ph",PH.map(p=>p[0]),S.ph))+`<p>${PH[S.ph][5]}</p>`,
       r:`물건이 모자라다 넘치다를 되풀이하면 값이 오르내리고, 사는 사람도 파는 사람도 손해를 봐요.`,
       scene:S=>{ const p=PH[S.ph], rk=part("logistics2Rack","rk",-190,0,{w:150,d:56,h:124,lv:3,cols:4,items:seq(12,i=>i<p[4]?"card":0)}), B=[p[1],p[2],p[3]].map((v,i)=>part("bar","pb"+i,20+i*130,0,{w:70,d:70,h:Math.max(4,v*.5),m:["green","acc","navy"][i],grow:1})); return {B:[rk,...B],L:[under(rk,`가게 선반 ${p[4]}/12칸`,{tone:"mute"}),...B.map((b,i)=>(i===1?under:above)(b,["손님 ","가게 ","공장 "][i]+[p[1],p[2],p[3]][i],{tone:i===2?"sun":"mute"}))],V:[[130,0,200]]}; }},
      {n:"줄이기",k:"직접 해보기",h:"방법을 모아 목표에 닿아요",
       b:`<p>정보 나누기, 묶음 줄이기, 배달 줄이기를 모두 골라 보세요. 손님 최대 주문이 113개 안팎일 때 <b>공장 최대 주문 130개 이하</b>가 목표예요.</p>`,
       c:S=>{ const r=run([1,2,4][S.k3],3,S.k1,[1,50][S.k2],10), p=Math.round(peak(r[3])); return ctl(picks("정보","k1",["주문만 봐요","판매도 봐요"],S.k1)+picks("묶음","k2",["작게(1개)","크게(50개)"],S.k2)+picks("배달","k3",["1주","2주","4주"],S.k3))+`<p>공장 최대 주문 <b>${p}개</b>. ${p<=130?"<b>목표에 닿았어요!</b>":"아직 목표보다 커요. 다른 방법도 해 봐요."}</p>`; },
       scene:S=>rows(run([1,2,4][S.k3],3,S.k1,[1,50][S.k2],10),"z")}
    ]};
})();
