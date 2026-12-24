"use strict";
/* ═════════ 1장 화면이 뜨기까지: DNS, HTTP, BROWSER, COOKIE ═════════ */

// 세워 둔 브라우저 창: bl=[[왼쪽,위,너비,높이,색]…] (0~1, 위에서부터), grid=n이면 점(픽셀)으로 그린 달
ART.net1Page=(w,d,h,o)=>{ const Y=d*.6, X=w*.05, W=w*.9, Z=h*.05, H=h*.8; let s=cube(0,d*.3,0,w,d*.3,h,MAT[o.m||"navy"]);
  s+=onF(X,Z,W,H,Y,o.bg||"#fbfdff")+onF(X,Z+H+h*.02,W,h*.09,Y,"#cfdae7"); for(let i=0;i<3;i++) s+=onF(X+W*(.03+i*.05),Z+H+h*.045,W*.03,h*.035,Y,["#ef7a68","#f2bd55","#6cc287"][i]);
  for(const [x,y,bw,bh,c] of o.bl||[]) s+=onF(X+x*W,Z+H*(1-y-bh),bw*W,bh*H,Y,c);
  const n=o.grid||0; if(n){ const g=Math.min(W,H)*.92/n, x0=X+(W-g*n)/2, z0=Z+(H-g*n)/2; for(let i=0;i<n;i++) for(let k=0;k<n;k++){ const u=(k+.5)/n-.5, v=(i+.5)/n-.5, m=u*u+v*v<.16, c2=(u+.1)**2+(v-.08)**2<.006; s+=onF(x0+k*g+.6,z0+(n-1-i)*g+.6,g-1.2,g-1.2,Y,m?(c2?"#d9a43c":"var(--sun)"):"#1c2940"); } }
  if(o.text) s+=word(o.text,"F",w/2,Y,Z+H/2,o.fs||18,"#1c2940"); return s; };
SIZE.net1Page=[200,30,170];
// 쿠키: 납작한 과자에 초콜릿 조각. bite=1이면 한 입 베어 먹은 모양
ART.net1Cookie=(w,d,h,o)=>{ const r=Math.min(w,d)/2-1, x=w/2, y=d/2, m=o.st==="off"?MAT.off:[o.c||"#f0c487","#c98d4a","#a8713a"]; let s=cyl(x,y,0,r,h,m);
  for(const [u,v,k] of [[-.4,-.2,.16],[.25,-.42,.13],[.1,.1,.17],[-.15,.45,.14],[.45,.25,.12]]) s+=disc(x+u*r,y+v*r,h,r*k,o.st==="off"?"#8c949f":"#5a3a22",NOL);
  if(o.bite) s+=disc(x+r*.78,y-r*.6,h,r*.42,"var(--stage)",NOL); return s; };
SIZE.net1Cookie=[56,56,14];

const [DNS,HTTP,BROWSER,COOKIE]=(()=>{
  // 시간 막대: segs=[[이름,ms,색]…]을 x를 따라 이어 붙여요. 넓은 칸만 이름표를 달고, 끝에 합계를 적어요.
  const tbar=(segs,{x0=-300,y=180,k=3,id="tb",tot,tone="sun",d=28,minW=96}={})=>{ let x=x0, B=[], L=[], sum=0, j=0;
    segs.forEach(([t,v,m],i)=>{ if(!v) return; const w=Math.max(4,v*k); B.push({...part("bar",id+i,x+w/2,y,{w:w-2,d,h:12,m,grow:1,delay:i*40}),grow:1}); if(t&&w>=minW) L.push({id:id+"l"+i,x:x+w/2,y,z:12,dy:34,text:t,tone:"mute"}); x+=w; sum+=v; });
    L.push({id:id+"t",x:x+40,y,z:12,dy:-34,text:tot??ms(sum),tone}); return {B,L,end:x,sum}; };
  const me=(x,y,o={})=>part("laptop","me",x,y,{w:96,d:72,h:74,...o});
  const srv=(id,x,y,o={})=>part("server",id,x,y,{w:62,d:56,h:78,n:3,m:"acc",...o});
  const rsv=(x,y,o={})=>part("hub","rs",x,y,{w:96,d:84,h:32,icon:"search",...o});
  const lab=(id,x,y,z,dy,text,tone="mute")=>({id,x,y,z,dy,text,tone});

  /* ───────── DNS: 이름을 주소로 ───────── */
  const dns=(()=>{
    const NAMES=[["www","example","com"],["mail","example","org"],["shop","example","net"]], TLD=["com","org","net"], IPS=["192.0.2.8","198.51.100.7","203.0.113.9"];
    const HOP=[["리졸버까지",12,"steel"],["뿌리",18,"green"],["com 담당",30,"acc"],["example.com 담당",85,"sun"]], KNOW=["아무것도","com 담당","example.com 담당","답까지"];
    const TTL=[30,300,3600,86400], TTLN=["30초","5분","1시간","하루"], USE=[["한 집",10/3600,3],["동네",1,7],["도시",100,12]];
    const hitP=S=>{ const l=USE[S.use][1]*TTL[S.ttl]; return l/(1+l); }, asks=S=>3600*USE[S.use][1]/(1+USE[S.use][1]*TTL[S.ttl]);
    const REC=[["A","192.0.2.8","IPv4 주소예요."],["AAAA","2001:db8::8","IPv6 주소예요. 더 긴 새 주소 체계예요."],["CNAME","example.com","‘www는 example.com과 같아요’라는 별명이에요. 리졸버가 example.com을 한 번 더 찾아요."],["MX","mail.example.com","이 이름으로 오는 메일을 받을 서버예요."],["TXT","\"v=확인용 글\"","자유롭게 글을 적는 칸이에요. 이 이름의 주인이 맞는지 확인할 때 자주 써요."]];
    const MV=[0,5,30,60,180,360,720,1440], mv=m=>m<60?m+"분":m<1440?m/60+"시간":"하루", oldP=S=>Math.max(0,1-MV[S.mv]/(S.prep?5:1440));
    const CHK=[["질문 번호만",65536],["번호 + 문 번호",65536*6e4],["+ 서명 확인",Infinity]], FAKE=1e4, pass=k=>k===2?0:1-Math.pow(1-1/CHK[k][1],FAKE);
    const OUT=[0,10,30,60,120], fail=S=>S.ns2?0:Math.min(1,OUT[S.out]/60);
    const tree=(S,k)=>{ const root=part("globe","root",-270,0,{w:84,d:84,h:110}), T=TLD.map((t,i)=>srv("tld"+i,-90,(i-1)*150,{m:i===k?"acc":"steel"})), sl=srv("sl",90,(k-1)*150,{m:"sun"}), rec=part("doc","rec",250,(k-1)*150,{w:40,d:18,h:52,m:"white"}); return {root,T,sl,rec}; };
    const L={id:"dns",title:"이름을 주소로",sub:"사람은 이름을, 컴퓨터는 숫자를 기억해요. 그 사이를 잇는 커다란 주소록이에요.",legend:EX,key:"DNS 리졸버 루트 TLD 권한 서버 TTL A AAAA CNAME MX TXT DNSSEC",
      init:()=>({step:0,nm:0,kn:0,ttl:1,use:1,rt:0,prep:0,mv:1,chk:0,out:2,ns2:0}),
      goals:[["이름을 오른쪽부터 읽기",0],["물어보는 차례와 걸리는 시간",1],["적어 두는 기한",2],["기록의 종류",3],["주소를 옮기는 요령",4],["가짜 답을 거르는 법",5],["멈추면 생기는 일",6]],
      hud:S=>L.steps[S.step].hud(S),
      steps:[
        {n:"뒤에서부터",k:"직접 해보기",h:"이름은 오른쪽부터 읽어요",
         b:`<p>세상의 모든 이름을 한 곳이 다 들고 있을 수는 없어요. 그래서 이름을 점(.)으로 나누고 <b>오른쪽부터</b> 맡은 곳을 따라 내려가요. 맨 위가 <b>뿌리</b>예요.</p>`,
         c:S=>{ const n=NAMES[S.nm]; return ctl(picks("찾을 이름","nm",NAMES.map(a=>a.join(".")),S.nm))+`<p>뿌리 → <b>${n[2]}</b> → <b>${n[1]}</b> → <b>${n[0]}</b> 차례로 내려가요. 담당마다 <b>바로 아래</b> 담당만 알아요.</p>`; },
         r:`com, org, net 같은 맨 끝 칸을 최상위 도메인(TLD)이라고 해요. example은 설명용으로 비워 둔 이름이에요.`,
         hud:S=>[["이름",NAMES[S.nm].join("."),0],["내려가는 단계","3번",1]],
         scene:S=>{ const k=S.nm, {root,T,sl,rec}=tree(S,k), n=NAMES[k]; return {B:[root,...T,sl,rec],L:[above(root,"뿌리 (.)"),...T.map((t,i)=>above(t,TLD[i]+" 담당",{tone:i===k?"sun":"mute"})),above(sl,n.slice(1).join(".")+" 담당",{tone:"sun"}),under(rec,`${n[0]} = ${IPS[k]}`,{tone:"ok"})],
           W:[...T.map((t,i)=>({...link(root,t,{at:-180}),flow:i===k?go2(1.4):null})),{...link(T[k],sl),flow:go2(1.4)},{...link(sl,rec),flow:go2(1.4,"green")}]}; }},
        {n:"묻는 차례",k:"직접 해보기",h:"리졸버가 대신 돌아다녀요",legend:"왕복 시간은 예시로 정한 값이에요.",
         b:`<p>내 컴퓨터는 <b>리졸버</b> 한 곳에만 물어요. 리졸버가 뿌리, com 담당, example.com 담당에게 차례로 물어 답을 모아 와요. 이미 아는 곳은 건너뛰어요.</p>`,
         c:S=>{ const v=HOP.filter((_,i)=>i===0||i>S.kn).map(h=>h[1]); return ctl(picks("리졸버가 이미 아는 것","kn",KNOW,S.kn))+`<p>${v.join(" + ")} = <b>${v.reduce((a,b)=>a+b)}ms</b>. ${["세 곳을 모두 돌아요. 가장 오래 걸려요.","뿌리는 건너뛰어요. com 담당은 이틀씩 기억해 둘 때가 많아요.","바로 주인에게 물어요.","리졸버가 바로 답해요. 같은 리졸버를 쓰는 사람이 많으면 이런 일이 흔해요."][S.kn]}</p>`; },
         r:`뿌리 서버는 세계 곳곳에 같은 주소로 복사본을 둬서, 가장 가까운 곳이 답해요.`,
         hud:S=>{ const t=HOP.filter((_,i)=>i===0||i>S.kn).reduce((a,h)=>a+h[1],0); return [["물어본 곳",(S.kn<3?4-S.kn:1)+"곳",0],["걸린 시간",t+"ms",1]]; },
         scene:S=>{ const a=me(-290,-40), r=rsv(-90,-40), root=part("globe","root",150,-175,{w:76,d:76,h:96}), t=srv("tld0",150,-40,{m:S.kn>=1?"steel":"acc"}), sl=srv("sl",150,95,{m:S.kn>=2?"steel":"sun"}), on=i=>i>S.kn, tb=tbar(HOP.filter((_,i)=>i===0||on(i)),{x0:-330,y:190,k:2.4,minW:999,tot:"합계 "+HOP.filter((_,i)=>i===0||on(i)).reduce((a,h)=>a+h[1],0)+"ms"});
           return {B:[a,r,root,t,sl,...tb.B],L:[above(a,"내 컴퓨터"),above(r,["수첩이 비었어요","com 담당을 알아요","주인을 알아요","답을 알아요"][S.kn]+" · 12ms",{tone:"sun"}),above(root,"뿌리 18ms",{tone:on(1)?"":"mute"}),above(t,"com 담당 30ms",{tone:on(2)?"":"mute"}),above(sl,"example.com 담당 85ms",{tone:on(3)?"":"mute"}),...tb.L],
             W:[{...link(a,r),flow:go2(1)},...[root,t,sl].map((b,i)=>({...link(r,b,{at:40}),flow:on(i+1)?go2(1.2+i*.4,"acc"):null,tone:on(i+1)?"road":"mute"}))]}; }},
        {n:"적어 두기",k:"직접 해보기",h:"답을 얼마나 오래 적어 둘까요?",legend:"묻는 때가 제멋대로라고 보고 공식으로 계산했어요.",
         b:`<p>리졸버는 받은 답을 수첩에 적고, 주인이 정한 <b>기한(TTL)</b>까지는 다시 묻지 않아요. 쓰는 사람이 많을수록 수첩이 자주 쓰여요.</p>`,
         c:S=>ctl(range("기한","ttl",S.ttl,0,3,1,TTLN[S.ttl],"30초","하루")+picks("이 리졸버를 쓰는 곳","use",USE.map(u=>u[0]),S.use))+`<p>주인에게 1시간에 <b>${num1(asks(S))}번</b> 물어요. 나머지 ${pct(hitP(S))}는 수첩에서 바로 답해요.</p>`,
         r:`기한이 길면 주인 서버가 편하지만, 주소를 바꿨을 때 옛 답이 오래 남아요. 그래서 몇 분에서 하루 사이로 많이 정해요.`,
         hud:S=>[["수첩에서 답함",pct(hitP(S)),1],["주인에게 묻기",`1시간에 ${num1(asks(S))}번`,1]],
         scene:S=>{ const u=USE[S.use], c=part("crowd","cr",-270,0,{w:130,d:110,n:u[2]}), r=rsv(-50,0), ck=part("clock","ck",-50,-150,{w:70,d:70,h:84,t:Math.max(.04,(S.ttl+1)/4.2)}), sl=srv("sl",190,0,{m:"sun",st:asks(S)>1000?"busy":"ok"}), q=asks(S);
           return {B:[c,ck,r,sl],L:[under(c,`${u[0]}`),above(ck,"기한 "+TTLN[S.ttl],{tone:"sun"}),under(r,"리졸버의 수첩"),above(sl,`1시간에 ${num1(q)}번`,{tone:q>1000?"bad":"ok"}),under(sl,"주인 서버")],
             W:[{...link(c,r),flow:go2(S.use?1:3,"sun",S.use?4:1)},{...link(r,sl),flow:q>=1?go2(q>1000?.8:q>50?1.6:3,"acc",q>1000?4:q>50?2:1):null}]}; }},
        {n:"기록 종류",k:"직접 해보기",h:"한 이름에 서랍이 여러 칸",
         b:`<p>한 이름 아래에 여러 종류의 <b>기록</b>이 있어요. 물을 때 이름과 함께 ‘어느 칸을 원해요’라고 말해요.</p>`,
         c:S=>ctl(picks("물어볼 칸","rt",REC.map(r=>r[0]),S.rt))+`<p>답: <b>${esc(REC[S.rt][1])}</b></p><p>${REC[S.rt][2]}</p>`,
         r:`192.0.2.x와 2001:db8::처럼 책과 설명에만 쓰라고 떼어 둔 주소가 있어요. 이 앱의 주소는 모두 그런 주소예요.`,
         hud:S=>[["이름",S.rt===2?"www.example.com":"example.com",0],["칸",REC[S.rt][0],1]],
         scene:S=>{ const a=me(-280,0), dr=part("drawers","dr",20,0,{w:110,d:64,h:200,r:5,c:1,open:S.rt}), an=part("pack","ans",30,170,{w:150,d:40,h:30,m:"sun",text:REC[S.rt][1].replace(/"/g,""),fs:14});
           return {B:[a,dr,an],L:[under(a,"내 컴퓨터"),above(dr,"example.com의 서랍"),...REC.map((r,i)=>lab("k"+i,dr.x+dr.w+34,dr.y+dr.d,200*(1-(i+.5)*.94/5),0,r[0],i===S.rt?"sun":"mute"))],
             W:[{...link(a,dr),flow:go2(1.2)},{p:[[20,52,2],[20,140,2]],tone:"road",flow:go2(1,"green",1)}]}; }},
        {n:"이사하는 날",k:"직접 해보기",h:"서버를 옮기면 모두 따라올까요?",legend:"사람들이 답을 적어 둔 때가 고르게 퍼져 있다고 보고 계산했어요.",
         b:`<p>서버를 <b>198.51.100.20</b>으로 옮기고 기록을 고쳤어요. 리졸버들은 옛 답을 기한까지 기억해서, 한동안 옛 서버로 오는 사람이 있어요.</p>`,
         c:S=>ctl(picks("미리 해 둔 일","prep",["없음 (기한 하루)","전날 기한을 5분으로"],S.prep)+range("고친 뒤 지난 시간","mv",S.mv,0,7,1,mv(MV[S.mv]),"0분","하루"))+`<p>아직 옛 서버로 가는 사람 <b>${pct(oldP(S))}</b>. ${oldP(S)?"옛 서버도 켜 둬야 해요.":S.prep?"5분 만에 모두 옮겨 왔어요.":"하루가 지나서야 모두 옮겨 왔어요."}</p>`,
         r:`기한 줄이기는 옛 기한(하루)보다 먼저 해 둬야 효과가 있어요. 이사가 끝나면 기한을 다시 길게 돌려놔요.`,
         hud:S=>[["옛 서버로",pct(oldP(S)),1],["새 서버로",pct(1-oldP(S)),1]],
         scene:S=>{ const p=oldP(S), c=part("crowd","cr",-260,0,{w:130,d:110,n:10,gray:10-Math.round(p*10)}), o=srv("old",130,-130,{m:"steel",st:p?"ok":"off"}), nw=srv("new",130,130,{m:"sun"}), n=k=>Math.max(1,Math.round(k*4));
           return {B:[c,o,nw],L:[under(c,"방문자"),above(o,"옛 203.0.113.5 "+pct(p),{tone:p?"bad":"mute"}),above(nw,"새 198.51.100.20 "+pct(1-p),{tone:"ok"})],
             W:[{...link(c,o,{at:20}),flow:p?go2(1.4,"bad",n(p)):null,tone:p?"road":"mute"},{...link(c,nw,{at:20}),flow:p<1?go2(1.4,"green",n(1-p)):null}]}; }},
        {n:"가짜 답",k:"직접 해보기",h:"엉뚱한 답을 걸러 내요",legend:"가짜 답 1만 개가 진짜보다 먼저 왔다고 보고 계산했어요.",
         b:`<p>리졸버는 물을 때 붙인 <b>질문 번호</b>와 같은 번호의 답만 받아요. 누가 가짜 답을 잔뜩 보내도, 번호가 틀리면 버려요.</p>`,
         c:S=>ctl(picks("리졸버의 확인 방법","chk",CHK.map(c=>c[0]),S.chk))+`<p>${["번호는 65,536가지뿐이라, 가짜 1만 개 중 하나가 맞을 확률이 <b>"+pct(pass(0))+"</b>나 돼요.","나가는 문 번호까지 무작위로 바꾸면 경우가 약 39억 가지예요. 맞을 확률은 <b>약 40만 분의 1</b>로 줄어요.","번호를 맞혀도 주인의 <b>디지털 서명</b>이 없거나 틀리면 버려요."][S.chk]}</p>`,
         r:`서명을 붙이는 방식을 DNSSEC이라고 해요. 아직 모든 이름이 서명하지는 않아서, 무작위 번호도 함께 써요.`,
         hud:S=>[["확인",CHK[S.chk][0],0],["가짜가 통과할 확률",S.chk===2?"거의 0":S.chk?"약 40만 분의 1":pct(pass(0)),1]],
         scene:S=>{ const a=me(-280,0), r=rsv(-50,0,{icon:["search","hash","shield"][S.chk],m:S.chk?"green":"acc"}), sl=srv("sl",200,0,{m:"sun"}), f=part("pack","fk",-50,170,{w:70,d:56,h:44,m:"bad"}), ok=S.chk>0;
           return {B:[a,r,sl,f],L:[under(a,"내 컴퓨터"),above(r,ok?"번호가 맞는 답만":"번호만 맞으면 통과",{tone:ok?"ok":"bad"}),above(sl,S.chk===2?"서명 붙은 진짜 답":"진짜 답",{tone:"ok"}),under(f,"가짜 답 1만 개",{tone:"bad"})],
             W:[{...link(r,a),flow:go2(1.2,ok?"green":"bad")},{...link(r,sl),flow:{...go2(1.2,"green"),rev:1}},{...link(r,f),flow:{...go2(.9,"bad",3),rev:1},tone:ok?"cut":"road"}]}; }},
        {n:"멈추면",k:"직접 해보기",h:"웹 서버는 멀쩡한데 안 열려요",legend:"기한은 1시간, 적어 둔 때가 고르게 퍼져 있다고 보고 계산했어요.",
         b:`<p>example.com의 기록을 가진 <b>주인 서버</b>가 멈췄어요. 웹 서버가 멀쩡해도 주소를 모르면 찾아갈 수 없어요. 수첩의 답은 기한까지 버텨요.</p>`,
         c:S=>ctl(range("멈춘 뒤 지난 시간","out",S.out,0,4,1,OUT[S.out]+"분","0분","2시간")+picks("주인 서버","ns2",["한 곳에만","다른 곳에 한 대 더"],S.ns2))+`<p>${S.ns2?"한 대가 멈춰도 다른 한 대가 답해요. 그래서 주인 서버는 보통 <b>둘 이상, 서로 다른 곳에</b> 둬요.":`수첩의 답이 끝난 <b>${pct(fail(S))}</b>는 사이트를 못 열어요. 인터넷이 끊긴 것처럼 보여요.`}</p>`,
         r:`이름 찾기만 안 될 때 알아내는 방법은 2장 ‘인터넷이 안 될 때’에서 다뤄요.`,
         hud:S=>[["사이트를 못 여는 사람",pct(fail(S)),1],["웹 서버","멀쩡해요",0]],
         scene:S=>{ const f=fail(S), c=part("crowd","cr",-280,0,{w:130,d:110,n:10,gray:10-Math.round(f*10)}), r=rsv(-60,-110), n1=srv("ns",170,-150,{m:"sun",st:"bad"}), n2=S.ns2?[srv("ns2",170,-10,{m:"sun"})]:[], w=part("server","web",-60,130,{w:70,d:62,h:90,m:"acc"});
           return {B:[c,r,n1,...n2,w],L:[under(c,"방문자"),above(r,"리졸버"),above(n1,"주인 서버 (멈춤)",{tone:"bad"}),...(S.ns2?[under(n2[0],"다른 곳의 주인 서버",{tone:"ok"})]:[]),under(w,"웹 서버 (멀쩡)",{tone:"ok"})],
             W:[{...link(c,r,{turn:"x"}),flow:go2(1.3)},{...link(r,n1),tone:"cut"},...(S.ns2?[{...link(r,n2[0]),flow:go2(1.3,"green")}]:[]),{...link(c,w,{turn:"x"}),flow:f<1?go2(1.3,"green",Math.max(1,Math.round((1-f)*3))):null,tone:f<1?"road":"cut"}]}; }}
      ]};
    return L;
  })();

  /* ───────── HTTP: 부탁과 답 ───────── */
  const http=(()=>{
    const term2=a=>`<div class="term"><div class="log">${a.map(esc).join("\n")}</div></div>`;
    const MSG=[["GET /moon HTTP/1.1","Host: example.com","Accept: image/*","","(본문 없음)"],["HTTP/1.1 200 OK","Content-Type: image/jpeg","Content-Length: 48213","","(사진 48,213바이트)"]];
    const M=[["GET","/cart"],["POST","/orders"],["PUT","/cart/1"],["DELETE","/cart/1"]];
    const res=S=>{ const n=S.sent; return S.m===1?{k:n,t:`주문 ${n}개`}:S.m===2?{k:n?2:1,t:`수량 ${n?2:1}개`}:S.m===3?{k:n?0:1,t:n?"비었어요":"1개"}:{k:1,t:"1개 그대로"}; };
    const SC=[["있는 사진",200,"OK","성공","본문에 사진이 와요."],["주소가 옮겨짐",301,"Moved Permanently","다른 곳으로","머리말 Location에 적힌 새 주소로 브라우저가 알아서 다시 가요."],["없는 주소",404,"Not Found","부탁한 쪽","서버는 멀쩡해요. 주소가 틀렸는지 봐요."],["로그인 안 함",401,"Unauthorized","부탁한 쪽","누구인지 먼저 밝혀야 해요."],["너무 자주 부탁",429,"Too Many Requests","부탁한 쪽","잠시 쉬었다 하라는 뜻이에요."],["서버 고장",500,"Internal Server Error","서버 쪽","서버 안에서 문제가 생겼어요. 내가 고칠 건 없어요."]];
    const CM={2:"green",3:"sun",4:"violet",5:"bad"};
    const ENC=[["없음",1],["gzip",.25],["br",.21]], RAW=120e3, hsz=S=>RAW*ENC[S.gz][1], hms=S=>hsz(S)*8/10e6*1000;
    const VIS=["처음 방문","다시, 안 바뀜","다시, 바뀜"], RT=50, DL=400;
    const FILE=2e8, amt=S=>S.rg?FILE*(1-S.cut/100):FILE, sec=S=>amt(S)/2.5e6*1000;
    const VER=["1.1 연결 1개","1.1 연결 6개","HTTP/2"], rounds=(v,n)=>[n,Math.ceil(n/6),1][v], tv=(v,n)=>100+rounds(v,n)*RT+n*8;
    const pair=(o={})=>[me(-270,o.y??0,o.me),srv("srv",190,o.y??0,{w:70,d:62,h:90,...o.srv})];
    const L={id:"http",title:"부탁과 답",sub:"브라우저와 서버는 정해진 모양의 편지를 주고받아요.",legend:EX,key:"HTTP 요청 응답 메서드 GET POST 상태 코드 헤더 ETag 304 Range 206 HTTP/2",
      init:()=>({step:0,dir:0,m:1,sent:0,sc:2,lang:0,gz:1,vis:0,cut:60,rg:1,ver:1,nf:30}),
      enter:S=>{ S.sent=0; }, changed:(S,k)=>{ if(k==="m") S.sent=0; },
      acts:{send:S=>{ S.sent=Math.min(5,S.sent+1); }},
      goals:[["편지의 네 부분",0],["부탁의 종류와 다시 보내기",1],["상태 코드 읽기",2],["머리말로 고르기",3],["바뀌지 않았으면 304",4],["끊긴 곳부터 받기",5],["HTTP/2가 빠른 까닭",6]],
      hud:S=>L.steps[S.step].hud(S),
      steps:[
        {n:"편지 모양",k:"직접 해보기",h:"첫 줄, 머리말, 빈 줄, 본문",
         b:`<p>HTTP 편지는 <b>첫 줄</b>, <b>머리말</b> 여러 줄, 빈 줄, <b>본문</b>으로 되어 있어요. 부탁과 답의 모양이 거의 같아요.</p>`,
         c:S=>ctl(picks("볼 편지","dir",["부탁","답"],S.dir))+term2(MSG[S.dir])+`<p>${S.dir?"첫 줄에 결과 번호, 본문에 사진이 와요.":"GET 부탁에는 본문이 없어요."}</p>`,
         r:`HTTP/2부터는 같은 내용을 0과 1로 짠 틀에 담아요. 뜻은 그대로예요.`,
         hud:S=>[["편지",S.dir?"답":"부탁",0],["본문",S.dir?"48,213바이트":"없음",1]],
         scene:S=>{ const [a,s]=pair(), f=part("frameO","msg",-35,0,{w:230,d:40,h:40,parts:[["첫 줄","acc",1.3],["머리말","violet",2],["","white",.5],[S.dir?"본문":"없음",S.dir?"sun":"off",S.dir?2.6:1.2]]});
           return {B:[a,f,s],L:[under(a,"브라우저"),under(s,"example.com 서버"),above(f,S.dir?"답":"부탁",{tone:"sun"})],W:[{...link(a,f),flow:{...go2(1.2,S.dir?"green":"sun"),rev:S.dir}},{...link(f,s),flow:{...go2(1.2,S.dir?"green":"sun"),rev:S.dir}}]}; }},
        {n:"부탁 종류",k:"직접 해보기",h:"두 번 보내도 괜찮을까요?",
         b:`<p>첫 줄 맨 앞 낱말이 <b>메서드</b>예요. GET은 읽기, POST는 만들기, PUT은 바꾸기, DELETE는 지우기예요. 답이 안 와서 다시 보내면요?</p>`,
         c:S=>ctl(picks("부탁","m",M.map(m=>m.join(" ")),S.m)+GAP+act("send","같은 부탁 보내기"))+`<p>${!S.sent?"여러 번 눌러 보세요.":[`${S.sent}번 읽었지만 바뀐 게 없어요.`,`주문이 <b>${S.sent}개</b> 생겼어요!${S.sent>1?" 그래서 결제 단추는 두 번 눌리지 않게 막아요.":""}`,`수량을 2로 정했어요. ${S.sent>1?`${S.sent}번 보내도 <b>2개</b>예요.`:"한 번 더 보내 보세요."}`,S.sent>1?"두 번째부터는 ‘이미 없어요(404)’예요. 그래도 결과는 <b>똑같이 비어 있어요</b>.":"장바구니에서 지웠어요."][S.m]}</p>`,
         r:`여러 번 해도 결과가 같은 성질을 멱등성이라고 해요. 브라우저와 중간 장치는 이런 부탁만 마음 놓고 다시 보내요.`,
         hud:S=>[["보낸 횟수",S.sent+"번",0],["결과",res(S).t,1]],
         scene:S=>{ const a=me(-280,0), s=srv("srv",-40,0,{w:70,d:62,h:90}), r=res(S), it=seq(r.k,i=>part("pack","it"+i,170,0,{z:i*30,w:64,d:54,h:28,m:S.m===1?"sun":"card",delay:i*60}));
           return {B:[a,s,...it],L:[under(a,"브라우저"),above(s,M[S.m].join(" "),{tone:"sun"}),{id:"res",x:170,y:0,z:r.k*30,dy:-26,text:S.m===1?`주문 ${r.k}개`:r.t,tone:S.m===1&&r.k>1?"bad":"ok"}],
             W:[{...link(a,s),flow:S.sent?go2(1.1,"sun",Math.min(3,S.sent)):null},{p:[[-40+44,0,2],[170-41,0,2]],tone:"road"}]}; }},
        {n:"답 번호",k:"직접 해보기",h:"세 자리 숫자로 결과를 알려요",
         b:`<p>답의 첫 줄에는 <b>상태 코드</b>가 있어요. 첫 자리만 봐도 알아요. 2는 성공, 3은 다른 곳으로, 4는 부탁한 쪽 문제, 5는 서버 쪽 문제예요.</p>`,
         c:S=>{ const c=SC[S.sc]; return ctl(picks("이런 일이 생기면?","sc",SC.map(x=>x[0]),S.sc))+`<p><b>${c[1]} ${c[2]}</b>. ${c[4]}</p>`; },
         r:`429와 503에는 언제 다시 해도 되는지 Retry-After 머리말로 알려 주기도 해요. 4로 시작하면 같은 부탁을 그대로 다시 보내도 대개 소용없어요.`,
         hud:S=>[["상태 코드",String(SC[S.sc][1]),1],["누구 쪽",SC[S.sc][3],0]],
         scene:S=>{ const c=SC[S.sc], k=Math.floor(c[1]/100), a=me(-270,0,{ui:k<4?"web":c[1]===401?"lock":c[1]===429?"wait":"err"}), s=srv("srv",190,0,{w:70,d:62,h:90,st:k===5?"bad":c[1]===429?"busy":"ok"}), ch=part("chip","code",-40,0,{w:96,d:96,text:String(c[1]),fs:26,m:CM[k]}), nw=c[1]===301?[srv("new",190,165,{w:62,d:56,h:78,m:"sun"})]:[];
           return {B:[a,ch,s,...nw],L:[under(a,"브라우저"),above(ch,`${k}xx · ${c[3]}`,{tone:k===2?"ok":k===3?"sun":"bad"}),under(s,"example.com"),...(nw.length?[under(nw[0],"새 주소",{tone:"sun"})]:[])],
             W:[{...link(s,ch),flow:go2(1.2,k===2?"green":k===5?"bad":"sun")},{...link(ch,a),flow:go2(1.2,k===2?"green":k===5?"bad":"sun")},...(nw.length?[{...link(a,nw[0],{turn:"y"}),flow:go2(1.4,"green")}]:[])]}; }},
        {n:"머리말",k:"직접 해보기",h:"‘이름: 값’ 메모로 골라 받아요",
         b:`<p><b>머리말</b>은 ‘이름: 값’ 모양의 메모예요. 브라우저가 읽을 수 있는 말과 압축 방식을 적어 보내면, 서버가 맞춰 골라 보내요.</p>`,
         c:S=>ctl(picks("Accept-Language","lang",["ko","en"],S.lang)+picks("Accept-Encoding","gz",ENC.map(e=>e[0]),S.gz))+`<p>${S.lang?"영어":"한국어"} 페이지를 ${S.gz?ENC[S.gz][0]+"로 눌러 담아":"그대로"} 보내요. <b>${bytes(hsz(S))}</b>, 10Mbps로 <b>${ms(hms(S))}</b>.</p>`,
         r:`압축은 글자처럼 되풀이가 많은 파일에 잘 들어요. 사진과 동영상은 이미 눌러 담겨 있어서 거의 줄지 않아요.`,
         hud:S=>[["보내는 크기",bytes(hsz(S)),1],["받는 시간",ms(hms(S)),0]],
         scene:S=>{ const [a,s]=pair({y:-40}), z=ENC[S.gz][1], p=part("pack","pg",-40,-40,{w:30+z*80,d:26+z*40,h:20+z*36,m:S.gz?"green":"sun"}), tb=tbar([["내려받기",hms(S),"sun"]],{x0:-150,y:150,k:3.5,minW:999,tot:"받는 시간 "+ms(hms(S))});
           return {B:[a,s,p,...tb.B],L:[under(a,"브라우저"),above(s,`${S.lang?"en":"ko"} 페이지 골라 보냄`,{tone:"sun"}),above(p,bytes(hsz(S)),{tone:S.gz?"ok":"bad",dy:-30}),...tb.L],W:[{...link(s,p),flow:go2(1.2,"green")},{...link(p,a),flow:go2(1.2,"green")}]}; }},
        {n:"304",k:"직접 해보기",h:"그대로면 ‘304’ 한 줄만",legend:"왕복 50ms, 사진 500KB, 10Mbps로 계산했어요.",
         b:`<p>처음 받을 때 서버가 꼬리표(<b>ETag</b>)를 붙여 줘요. 다음엔 브라우저가 ‘이 꼬리표 그대로예요?’ 하고 물어요. 그대로면 본문 없이 <b>304</b>만 와요.</p>`,
         c:S=>ctl(picks("언제?","vis",VIS,S.vis))+`<p>${[`꼬리표 "a1b2"를 함께 받아 적어 둬요. 50 + 400 = <b>450ms</b>.`,`If-None-Match: "a1b2"로 물어요. 그대로라서 <b>304</b>, 왕복 한 번 <b>50ms</b>로 끝나요.`,`꼬리표가 "c3d4"로 바뀌어서 200과 새 사진이 와요. <b>450ms</b>.`][S.vis]}</p>`,
         r:`Cache-Control의 max-age가 남아 있으면 묻지도 않고 바로 써요. 거점(CDN)에 맡기는 이야기는 시스템 앱에서 다뤄요.`,
         hud:S=>[["답",S.vis===1?"304":"200",1],["걸린 시간",(S.vis===1?RT:RT+DL)+"ms",1]],
         scene:S=>{ const [a,s]=pair({y:-50}), d=part("doc","keep",-270,110,{w:40,d:18,h:52,m:S.vis===2?"sun":"white"}), big=S.vis!==1, p=part("pack","pg",-40,-50,big?{w:80,d:60,h:48,m:"sun"}:{w:30,d:24,h:16,m:"green"}), tb=tbar([["왕복",RT,"acc"],["내려받기",big?DL:0,"sun"]],{x0:-120,y:150,k:.85,minW:999});
           return {B:[a,s,d,p,...tb.B],L:[under(a,"브라우저"),under(d,`보관한 사진 ${S.vis===2?"c3d4":"a1b2"}`,{tone:"mute"}),above(s,S.vis===1?"304 그대로예요":"200 사진 보냄",{tone:S.vis===1?"ok":"sun"}),...tb.L],W:[{...link(s,p),flow:go2(1.2,big?"sun":"green")},{...link(p,a),flow:go2(1.2,big?"sun":"green")},link(a,d)]}; }},
        {n:"나눠 받기",k:"직접 해보기",h:"끊긴 곳부터 이어 받아요",legend:"파일 200MB, 1초에 2.5MB씩 받는다고 보고 계산했어요.",
         b:`<p>큰 파일을 받다가 끊겼어요. 머리말에 <b>Range</b>를 적으면 원하는 부분만 부탁할 수 있어요. 서버는 <b>206</b>으로 그 조각만 보내요.</p>`,
         c:S=>ctl(range("끊긴 곳","cut",S.cut,10,90,10,S.cut+"%","앞쪽","거의 끝")+picks("다시 받을 때","rg",["처음부터","끊긴 곳부터"],S.rg))+`<p>${S.rg?`Range: bytes=${FILE*S.cut/100}- 로 부탁해서 남은 <b>${bytes(amt(S))}</b>만 받아요.`:`받아 둔 ${bytes(FILE*S.cut/100)}를 버리고 <b>${bytes(FILE)}</b>를 다시 받아요.`} <b>${ms(sec(S))}</b> 걸려요.</p>`,
         r:`동영상에서 중간으로 건너뛸 때도 이렇게 원하는 곳부터 받아요.`,
         hud:S=>[["다시 받는 양",bytes(amt(S)),1],["걸리는 시간",ms(sec(S)),1]],
         scene:S=>{ const [a,s]=pair({y:-60}), tb=tbar(S.rg?[["받아 둔 곳",S.cut,"green"],["이어 받기",100-S.cut,"sun"]]:[["다시 받기",S.cut,"bad"],["",100-S.cut,"sun"]],{x0:-260,y:120,k:4.8,d:36,minW:999,tot:"다시 받는 양 "+bytes(amt(S)),tone:S.rg?"ok":"bad"});
           return {B:[a,s,...tb.B],L:[under(a,"브라우저"),above(s,S.rg?"206 남은 조각":"200 처음부터",{tone:S.rg?"ok":"bad"}),...tb.L],W:[{...link(s,a),flow:go2(1.2,S.rg?"green":"bad",S.rg?2:3)}]}; }},
        {n:"버전",k:"직접 해보기",h:"줄 서기와 섞어 보내기",legend:"파일마다 20KB, 왕복 50ms, 20Mbps로 계산했어요.",
         b:`<p>HTTP/1.1은 <b>답이 와야 다음 부탁</b>을 해서 연결을 6개쯤 열어요. HTTP/2는 한 연결에 부탁을 <b>섞어</b> 한꺼번에 보내요.</p>`,
         c:S=>{ const n=S.nf, r=rounds(S.ver,n); return ctl(picks("방식","ver",VER,S.ver)+range("화면 하나의 파일 수","nf",n,6,60,6,n+"개","6개","60개"))+`<p>준비 100 + 왕복 ${r}번 × 50 + 싣기 ${n*8} = <b>${ms(tv(S.ver,n))}</b></p>`; },
         r:`HTTP/3은 조각 하나를 잃어도 모두 멈추지 않게 QUIC을 써요(3장).`,
         hud:S=>VER.map((v,i)=>[v,ms(tv(i,S.nf)),i===S.ver?1:0]),
         scene:S=>{ const [a,s]=pair({y:-70}), n=S.ver===1?6:1, lanes=seq(n,i=>({...link(a,s,{off:n>1?(i-2.5)*14:0}),flow:go2(S.ver===2?.9:1.6,S.ver===2?"green":"sun",S.ver===2?6:1)})), kk=520/tv(0,S.nf), r=rounds(S.ver,S.nf), tb=tbar([["연결 준비",100,"acc"],["답 기다리기",r*RT,"violet"],["실어 보내기",S.nf*8,"sun"]],{x0:-200,y:130,k:kk*.85,minW:100});
           return {B:[a,s,...tb.B],L:[under(a,"브라우저"),above(s,S.ver===2?"연결 1개에 섞어서":`연결 ${n}개`,{tone:"sun"}),...tb.L],W:lanes}; }}
      ]};
    return L;
  })();

  /* ───────── BROWSER: 글자가 그림이 되기까지 ───────── */
  const browser=(()=>{
    const term2=a=>`<div class="term"><div class="log">${a.map(esc).join("\n")}</div></div>`;
    const TOK=[["html",-1,-90,-170],["head",0,-250,-30],["title",1,-250,110],["body",0,80,-30],["h1",3,-80,110],["p",3,80,110],["img",3,240,110]];
    const SAY=["단추를 눌러 태그를 하나씩 읽어 보세요.","&lt;html&gt;로 나무의 뿌리를 세웠어요.","&lt;head&gt;는 html 안에 있으니 html의 가지예요.","&lt;title&gt;은 head 안이에요. 이 글은 탭 제목이 돼요.","&lt;/head&gt;로 head가 닫혀서, &lt;body&gt;는 다시 html의 가지예요.","&lt;h1&gt;은 body의 첫 가지예요.","&lt;p&gt;는 h1이 닫힌 뒤라 h1의 형제예요.","&lt;img&gt;를 만나면 사진은 따로 받으러 보내고 계속 읽어요."];
    const R=[["p","파랑",1,"acc","var(--acc)"],[".note","초록",10,"green","#3b8152"],["#top","빨강",100,"bad","var(--bad)"]], win=S=>{ let b=-1; R.forEach((r,i)=>{ if(S.mask>>i&1) b=i; }); return b; };
    const lay=S=>{ const cw=S.win-40, lines=Math.ceil(120*16/cw), top=60+16+lines*24+16, iw=Math.min(600,cw), ih=Math.round(iw*2/3); return {cw,lines,top,iw,ih}; };
    const DEV=[["노트북 1배",1440,900,1],["휴대폰 2배",390,844,2],["휴대폰 3배",390,844,3]], px=k=>DEV[k][1]*DEV[k][2]*DEV[k][3]**2;
    const blk=S=>{ const css=150, js=S.js; if(S.pos){ const paint=Math.max(130,100+css); return {read:[[0,100],[100,30]],stop:null,run:[Math.max(100+js,130,250),80],paint:[paint,20],end:paint+20}; } const run0=Math.max(100+js,100+css), res=run0+80; return {read:[[0,100],[res,30]],stop:[100,res-100],run:[run0,80],paint:[res+30,20],end:res+50}; };
    const CH=[["너비 (width)",[1,1,1,1]],["색 (color)",[1,0,1,1]],["옮기기 (transform)",[1,0,0,1]]], STG=["스크립트","자리 잡기","칠하기","겹치기"], cost=S=>[2,S.nb*.012,S.nb*.006,1].map((v,i)=>CH[S.chg][1][i]?v:0);
    const frames=memo((wk,hz)=>{ const r=rng(7), iv=1000/hz, slot=[]; while(slot.length<hz){ const d=wk*(.75+.5*r()), need=Math.max(1,Math.ceil(d/iv)); for(let i=0;i<need-1;i++) slot.push(0); slot.push(1); } slot.length=hz; return {slot,fps:slot.filter(Boolean).length}; });
    const L={id:"browser",title:"글자가 그림이 되기까지",sub:"받은 글자를 화면의 점으로 바꾸는 브라우저의 일",legend:EX,key:"DOM CSS 명시도 레이아웃 페인트 합성 렌더링 차단 defer 리플로우 프레임 60fps",
      init:()=>({step:0,tk:1,mask:1,tg:0,win:960,dev:1,pos:0,js:250,chg:0,nb:500,wk:12,hz:0}),
      enter:S=>{ S.tk=1; }, changed:(S,k)=>{ if(k==="tg") S.mask^=1<<S.tg; },
      acts:{read:S=>{ S.tk=S.tk>=7?1:S.tk+1; }},
      goals:[["글자로 나무 만들기",0],["꾸미기 규칙이 부딪힐 때",1],["자리 잡기",2],["점마다 칠하기",3],["화면을 붙잡는 파일",4],["무엇을 다시 할까",5],["한 장에 16.7ms",6]],
      hud:S=>L.steps[S.step].hud(S),
      steps:[
        {n:"나무",k:"직접 해보기",h:"글자를 읽어 나무를 세워요",
         b:`<p>HTML은 꺾쇠로 감싼 <b>태그</b>가 이어진 글자예요. 브라우저는 앞에서부터 읽으며, 태그 안의 태그를 가지로 삼아 <b>DOM</b> 나무를 만들어요.</p>`,
         c:S=>term2(['<html><head><title>달</title></head>','<body><h1>오늘의 달</h1>','  <p>보름달이에요</p>','  <img src="moon.jpg"></body></html>'])+ctl(act("read",S.tk>=7?"처음부터":"다음 태그 읽기"))+`<p>${SAY[S.tk]}</p>`,
         hud:S=>[["읽은 태그",S.tk+" / 7",0],["나무의 마디",S.tk+"개",1]],
         scene:S=>{ const B=TOK.slice(0,S.tk).map(([t,,x,y],i)=>part("pack","t_"+t,x,y,{w:92,d:52,h:32,m:i===S.tk-1?"sun":"acc",text:t,fs:16})), im=S.tk>=7?[srv("srv",250,-160,{w:60,d:54,h:70})]:[];
           return {B:[...B,...im],L:im.length?[above(im[0],"moon.jpg 따로 받기",{tone:"sun"})]:[],W:[...TOK.slice(1,S.tk).map(([t,p],i)=>link(B[p],B[i+1],{turn:"y"})),...(im.length?[{...link(B[6],im[0]),flow:{...go2(1.2,"green"),rev:1}}]:[])],V:[[-250,-170,0],[240,110,0]]}; }},
        {n:"꾸미기",k:"직접 해보기",h:"규칙이 부딪히면 더 콕 집은 쪽이",
         b:`<p>CSS 규칙은 ‘무엇을, 어떻게’ 꾸밀지 적어요. 규칙이 여럿 걸리면 더 <b>콕 집어 가리킨</b> 쪽이 이겨요. 이 점수가 <b>명시도</b>예요.</p>`,
         c:S=>{ const w=win(S), on=R.filter((_,i)=>S.mask>>i&1); return term2(['<p class="note" id="top">보름달이에요</p>'])+ctl(`<div class="lb">켤 규칙 (누를 때마다 켜고 꺼요)</div><div class="picks">${R.map((r,i)=>`<button type="button" data-set="tg" data-val="${i}" aria-pressed="${!!(S.mask>>i&1)}">${r[0]} { ${r[1]} }</button>`).join("")}</div>`)+`<p>${on.length?`점수 ${on.map(r=>r[0]+" "+r[2]).join(", ")} → <b>${R[w][1]}</b>이 이겨요.`:"켠 규칙이 없어서 기본색 <b>검정</b>이에요."}${on.length>1?" 적은 차례와 상관없어요.":""}</p>`; },
         r:`아이디 100, 클래스 10, 태그 1로 셈해요. 점수가 같으면 나중에 적은 규칙이 이겨요.`,
         hud:S=>[["켠 규칙",R.filter((_,i)=>S.mask>>i&1).length+"개",0],["글자 색",win(S)<0?"검정":R[win(S)][1],1]],
         scene:S=>{ const w=win(S), col=w<0?"#1c2940":R[w][4], pg=part("net1Page","pg",130,0,{w:220,d:30,h:180,bl:[[.06,.06,.6,.1,"#1c2940"],[.06,.24,.88,.07,col],[.06,.35,.7,.07,col],[.06,.5,.5,.4,"var(--sun)"]]}), cards=R.map((r,i)=>part("pack","r"+i,-220,(i-1)*140,{w:96,d:50,h:34,text:r[0],fs:16,m:S.mask>>i&1?r[3]:"off"}));
           return {B:[...cards,pg],L:[...cards.map((c,i)=>above(c,`점수 ${R[i][2]}`,{tone:i===w?"sun":"mute"})),under(pg,"보름달이에요 → "+(w<0?"검정":R[w][1]),{tone:"sun"})],W:cards.map((c,i)=>({...link(c,pg,{at:-60}),flow:i===w?go2(1.2,"sun"):null,tone:S.mask>>i&1?"road":"mute"}))}; }},
        {n:"자리 잡기",k:"직접 해보기",h:"창 너비가 바뀌면 다시 재요",legend:"글자 120자, 한 글자 폭 16px로 어림해 계산했어요.",
         b:`<p>모양이 정해지면 상자마다 <b>어디에, 얼마나 크게</b> 놓을지 계산해요. 이게 <b>레이아웃</b>이에요. 창이 좁아지면 줄이 늘고, 아래 상자가 밀려 내려가요.</p>`,
         c:S=>{ const o=lay(S); return ctl(range("창 너비","win",S.win,320,1280,160,S.win+"px","좁게","넓게"))+`<p>글이 <b>${o.lines}줄</b>, 사진은 위에서 <b>${o.top}px</b>에 놓여요. ${o.top+o.ih<=700?"첫 화면 700px 안에 사진까지 다 보여요.":o.top<700?"사진이 첫 화면 아래에서 잘려요.":"사진은 내려야 보여요."}</p>`; },
         r:`글자 크기, 줄 간격, 사진 크기를 모두 알아야 다음 상자의 자리가 정해져요. 그래서 위쪽 하나가 바뀌면 아래까지 다시 계산해요.`,
         hud:S=>{ const o=lay(S); return [["창 너비",S.win+"px",0],["글 줄 수",o.lines+"줄",1],["사진 위치",o.top+"px",1]]; },
         scene:S=>{ const o=lay(S), V=700, f=v=>Math.min(1,v/V), bl=[[.03,0,.94,f(56),"#9fb1c6"]]; for(let i=0;i<o.lines;i++){ const y=f(76+i*24); if(y<1) bl.push([20/S.win,y,(i===o.lines-1?.55:1)*o.cw/S.win,Math.min(f(14),1-y),"#35445f"]); } if(o.top<V) bl.push([20/S.win,f(o.top),o.iw/S.win,Math.min(f(o.ih),1-f(o.top)),"var(--sun)"]);
           const pg=part("net1Page","pg",0,0,{w:Math.round(100+(S.win-320)/960*200),d:30,h:200,bl}); return {B:[pg],L:[above(pg,`창 너비 ${S.win}px`,{tone:"sun"}),under(pg,`글 ${o.lines}줄 · 사진 ${o.top}px`)],V:[[-160,0,0],[160,0,0]]}; }},
        {n:"칠하기",k:"직접 해보기",h:"점마다 색을 정해요",
         b:`<p>자리를 다 잡으면 글자, 테두리, 사진을 점(<b>픽셀</b>) 하나하나의 색으로 바꿔요. 이걸 <b>페인트</b>라고 해요. 점이 촘촘한 화면일수록 칠할 게 많아요.</p>`,
         c:S=>{ const d=DEV[S.dev]; return ctl(picks("기기","dev",DEV.map(x=>x[0]),S.dev))+`<p>${d[1]}×${d[2]}${d[3]>1?` × ${d[3]}×${d[3]}`:""} = <b>${num(px(S.dev))}개</b>의 점이에요. 점 하나에 4바이트라 한 장에 <b>${bytes(px(S.dev)*4)}</b>예요.</p>`; },
         r:`화면을 여러 층으로 나눠 칠한 뒤 겹쳐 붙이는데, 이걸 합성이라고 해요. 그래픽 칩(GPU)이 이 일을 빨리 해요.`,
         hud:S=>[["점 개수",big(px(S.dev))+"개",1],["한 장 크기",bytes(px(S.dev)*4),0]],
         scene:S=>{ const dv=S.dev?part("phone","dv",-220,0,{w:60,d:30,h:120,icon:"photo"}):part("laptop","dv",-220,0), pg=part("net1Page","pg",110,0,{w:210,d:30,h:200,grid:[8,14,20][S.dev],bg:"#1c2940"});
           return {B:[dv,pg],L:[under(dv,DEV[S.dev][0]),above(pg,`가운데를 크게 본 모습`,{tone:"sun"})],W:[{...link(dv,pg),tone:"mute"}]}; }},
        {n:"막는 파일",k:"직접 해보기",h:"스크립트 하나가 화면을 붙잡아요",legend:"받는 시간은 예시로 정한 값이에요. 브라우저마다 조금씩 달라요.",
         b:`<p>HTML을 읽다 &lt;script&gt;를 만나면, 그 파일을 받아 실행할 때까지 <b>읽기를 멈춰요</b>. CSS도 다 받아야 그리기 시작해요. 순서를 바꾸면 첫 화면이 빨라져요.</p>`,
         c:S=>{ const o=blk(S); return ctl(picks("script 태그","pos",["그냥 (읽기 멈춤)","defer (나중에 실행)"],S.pos)+range("스크립트 받는 시간","js",S.js,50,500,50,S.js+"ms","빨리","느리게"))+`<p>첫 화면 <b>${o.end}ms</b>. ${S.pos?"스크립트는 다 읽은 뒤에 실행돼서 읽기를 막지 않아요.":"스크립트를 받고 실행하는 동안 화면이 하얘요."}</p>`; },
         r:`defer를 붙인 스크립트는 받기만 먼저 하고, HTML을 다 읽은 뒤 적힌 차례대로 실행해요.`,
         hud:S=>{ const o=blk(S); return [["첫 화면",o.end+"ms",1],["읽기가 멈춘 시간",(o.stop?o.stop[1]:0)+"ms",0]]; },
         scene:S=>{ const o=blk(S), k=.6, x0=-260, Y=[-150,-60,30,120], B=[], bar=(id,[t,d],row,m)=>{ const b=part("bar",id,x0+(t+d/2)*k,Y[row],{w:Math.max(4,d*k-2),d:34,h:12,m,grow:1}); B.push(b); return b; };
           o.read.forEach((r,i)=>bar("hr"+i,r,0,"acc")); if(o.stop) bar("hs",o.stop,0,"off"); bar("css",[100,150],1,"violet"); bar("jd",[100,S.js],2,"sun"); bar("jr",o.run,2,"bad"); const pt=bar("pt",o.paint,3,"green");
           return {B,L:[...["HTML","CSS","JS","화면"].map((t,i)=>lab("row"+i,x0-46,Y[i],0,0,t)),above(pt,`첫 화면 ${o.end}ms`,{tone:"sun",dy:-24})],V:[[x0-80,-150,0],[x0+520,120,0]]}; }},
        {n:"다시 그리기",k:"직접 해보기",h:"무엇을 바꾸느냐에 따라 일이 달라요",legend:"단계마다 걸리는 시간은 예시로 정한 값이에요.",
         b:`<p>화면이 뜬 뒤 무언가를 바꾸면 필요한 단계만 다시 해요. 크기를 바꾸면 <b>자리 잡기부터</b>, 색만 바꾸면 <b>칠하기부터</b>, 옮기기는 <b>겹치기만</b> 다시 해요.</p>`,
         c:S=>{ const c=cost(S), t=c.reduce((a,b)=>a+b); return ctl(picks("바꾸는 것","chg",CH.map(x=>x[0]),S.chg)+range("바뀌는 상자 수","nb",S.nb,100,1000,100,S.nb+"개","100개","1,000개"))+`<p>${c.filter(v=>v).map(v=>num1(v)).join(" + ")} = <b>${num1(t)}ms</b>. ${t>16.7?"16.7ms를 넘어서 이번 장은 늦어요.":"16.7ms 안에 끝나요."}</p>`; },
         r:`그래서 움직임은 위치값 대신 transform으로 주는 게 좋아요. 브라우저 개발 도구로 어느 단계가 오래 걸리는지 볼 수 있어요.`,
         hud:S=>{ const c=cost(S), t=c.reduce((a,b)=>a+b); return [["다시 하는 단계",c.filter(v=>v).length+"단계",0],["한 번에 걸린 시간",num1(t)+"ms",1]]; },
         scene:S=>{ const c=cost(S), on=CH[S.chg][1], X=[-270,-90,90,260], P4=[part("chip","st0",X[0],-60,{w:80,d:80,text:"JS",fs:22}),part("hub","st1",X[1],-60,{w:90,d:80,h:32,icon:"hash"}),part("net1Page","st2",X[2],-60,{w:100,d:24,h:90,grid:6}),part("monitor","st3",X[3],-60,{w:110,d:50,h:94,icon:"check"})].map((b,i)=>on[i]?b:{...b,st:"off",m:"off"});
           const t=c.reduce((a,b)=>a+b), tb=tbar(STG.map((s,i)=>[s,c[i],["acc","violet","sun","green"][i]]),{x0:-280,y:140,k:20,minW:999,tone:t>16.7?"bad":"ok"}), lim=part("bar","lim",-280+16.7*20,178,{w:4,d:16,h:36,m:"bad"});
           return {B:[...P4,...tb.B,lim],L:[...P4.map((b,i)=>above(b,STG[i],{tone:on[i]?"sun":"mute"})),...tb.L,under(lim,"16.7ms",{tone:"bad"})],W:P4.slice(1).map((b,i)=>({...link(P4[i],b),flow:on[i+1]?go2(1,"sun"):null,tone:on[i+1]?"road":"mute"}))}; }},
        {n:"16.7ms",k:"직접 해보기",h:"1초에 60장을 그리려면",legend:"한 장의 일이 ±25% 들쭉날쭉하다고 보고 모의실험했어요.",
         b:`<p>화면은 보통 1초에 <b>60번</b> 새로 그려요. 한 장에 1000 ÷ 60 = <b>16.7ms</b>예요. 이 안에 못 끝내면 앞 장을 한 번 더 보여 줘서 움직임이 끊겨 보여요.</p>`,
         c:S=>{ const hz=[60,120][S.hz], f=frames(S.wk,hz); return ctl(range("한 장에 하는 일","wk",S.wk,4,40,2,S.wk+"ms","가볍게","무겁게")+picks("화면","hz",["60Hz","120Hz"],S.hz))+`<p>1초에 <b>${f.fps}장</b>을 새로 그렸어요. ${hz-f.fps?`${hz-f.fps}번은 앞 장을 한 번 더 보여 줬어요.`:"빠진 장이 없어요."}</p>`; },
         r:`120Hz 화면은 한 장에 8.3ms뿐이라 더 빠듯해요. 무거운 일은 나눠서 하거나 화면 뒤 일꾼(웹 워커)에게 맡겨요.`,
         hud:S=>{ const hz=[60,120][S.hz]; return [["한 장의 시간",num1(1000/hz)+"ms",0],["1초에 그린 장",frames(S.wk,hz).fps+"장",1]]; },
         scene:S=>{ const hz=[60,120][S.hz], f=frames(S.wk,hz), sl=f.slot.slice(0,30), B=chart(sl.map(v=>v?40:10),{sp:18,w:14,d:44,unit:1,id:"fr",lag:15,y:60,tone:i=>sl[i]?"green":"bad"}), m=part("monitor","mn",0,-140,{icon:"play",st:f.fps<hz*.9?"bad":"ok",data:sl.slice(0,16).map(v=>v?.75:.25)});
           return {B:[m,...B],L:[above(m,`1초에 ${f.fps}장`,{tone:f.fps<hz*.9?"bad":"ok"}),lab("fl",B[0].x,B[0].y+60,0,30,"화면이 바뀐 때 (앞 30칸)"),lab("frl",B[29].x+20,B[29].y+60,0,30,"빨강: 앞 장 그대로",f.fps<hz?"bad":"mute")]}; }}
      ]};
    return L;
  })();

  /* ───────── COOKIE: 나를 기억하는 쪽지 ───────── */
  const cookie=(()=>{
    const term2=a=>`<div class="term"><div class="log">${a.map(esc).join("\n")}</div></div>`;
    const ck=(id,x,y,o={})=>part("net1Cookie",id,x,y,{z:4,...o});
    const GOT=[["처음 들어가기","lang=ko","말 설정 쪽지예요. 다음부터 한국어로 보여 줘요."],["로그인하기","sid=7f3a9c; HttpOnly","로그인했다는 번호표예요. 서버는 이 번호로 나를 알아봐요."],["밤 화면 켜기","theme=dark","화면 설정 쪽지예요. 쿠키 통에 쪽지가 3개 모였어요."]];
    const up=S=>S.cs*1000*S.nf, upt=S=>up(S)*8/5e6*1000;
    const URL=[["example.com","/shop/a"],["www.example.com","/shop"],["example.org","/shop"],["example.com","/shopping"]];
    const chk=S=>{ const [h,p]=URL[S.url]; return [h==="example.com"||h.endsWith(".example.com"),p==="/shop"||p.startsWith("/shop/"),S.age<60]; };
    const SS=["Strict","Lax","None"], FROM=["같은 사이트 안","남의 사이트 링크","남의 숨은 POST","남의 사이트 그림"], sent=S=>S.from===0||S.ss===2||(S.ss===1&&S.from===1);
    const WHY=[["같은 사이트 안이라 어느 설정이든 보내요."],["링크로 와도 안 보내서, 처음엔 로그아웃된 것처럼 보여요.","링크를 눌러 옮겨 가는 GET에는 보내요.","어디서 왔든 보내요."],["밖에서 시작된 POST라 안 보내요. 몰래 보낸 주문은 거절돼요.","밖에서 시작된 POST라 안 보내요. 몰래 보낸 주문은 거절돼요.","<b>쪽지가 붙어 가요.</b> 따로 확인하지 않으면 내 주문처럼 보여요."],["남의 사이트에 박힌 그림에는 안 보내요.","남의 사이트에 박힌 그림에는 안 보내요.","박힌 그림에도 보내요. 다음 단계의 따라다니기가 이렇게 돼요."]];
    const SITE=["news.example","shop.example","food.example"], linked=S=>S.blk===0?S.v:S.blk===1?Math.min(1,S.v):0;
    const ST=[["쿠키","하나에 약 4KB","부탁마다 실려 가요","기한까지","HttpOnly면 못 읽어요"],["localStorage","사이트마다 몇 MB","안 실려 가요","지울 때까지","읽을 수 있어요"],["sessionStorage","사이트마다 몇 MB","안 실려 가요","탭을 닫을 때","읽을 수 있어요"],["IndexedDB","훨씬 크게","안 실려 가요","지울 때까지","읽을 수 있어요"]];
    const DEL=["아무것도","제3자 쿠키만","이 사이트만","모두"], ITEM=["example.com 로그인","example.com 말 설정","다른 사이트 로그인","광고 회사 번호"], kept=S=>[S.del<2,S.del<2,S.del<3,S.del===0||S.del===2];
    const L={id:"cookie",title:"나를 기억하는 쪽지",sub:"HTTP는 매번 처음 보는 사이처럼 굴어요. 그래서 쪽지를 주고받아요.",legend:EX,key:"쿠키 Set-Cookie Domain Path Max-Age SameSite Secure HttpOnly 제3자 쿠키 localStorage",
      init:()=>({step:0,got:1,cs:2,nf:60,url:0,age:30,ss:1,from:2,v:0,blk:0,st:0,del:0}),
      enter:S=>{ S.v=0; }, acts:{visit:S=>{ S.v=S.v>=3?0:S.v+1; }},
      goals:[["쪽지를 받는 법",0],["부탁마다 따라가는 쪽지",1],["어디로, 언제까지",2],["같은 사이트에서 온 부탁만",3],["따라다니는 광고 쪽지",4],["쿠키 말고 다른 저장소",5],["지우면 생기는 일",6]],
      hud:S=>L.steps[S.step].hud(S),
      steps:[
        {n:"받는 쪽지",k:"직접 해보기",h:"서버가 쪽지를 건네줘요",
         b:`<p>HTTP는 부탁마다 따로라서 서버는 누가 왔는지 몰라요. 그래서 답에 <b>Set-Cookie</b>로 쪽지를 붙이고, 브라우저는 <b>쿠키 통</b>에 모아 둬요.</p>`,
         c:S=>ctl(picks("하는 일","got",GOT.map(g=>g[0]),S.got))+term2(["Set-Cookie: "+GOT[S.got][1]])+`<p>${GOT[S.got][2]}</p>`,
         r:`HttpOnly를 붙인 쪽지는 페이지의 스크립트가 읽지 못해요. 로그인 번호표처럼 중요한 쪽지에 붙여요.`,
         hud:S=>[["받은 쪽지",GOT[S.got][1].split(";")[0],1],["쿠키 통",S.got+1+"개",0]],
         scene:S=>{ const a=me(-250,0), s=srv("srv",190,0,{w:70,d:62,h:90}), c=ck("ck",-30,0,{w:50,d:50}), jar=part("bucket","jar",-250,-160,{w:76,d:76,h:90,n:S.got+1,max:5});
           return {B:[jar,a,c,s],L:[under(a,"브라우저"),above(jar,`쿠키 통 ${S.got+1}개`,{tone:"sun"}),above(c,GOT[S.got][1].split(";")[0],{tone:"sun"}),under(s,"example.com")],W:[{...link(s,c),flow:go2(1.2,"sun")},{...link(c,a),flow:go2(1.2,"sun")},{...link(a,jar),tone:"mute"}]}; }},
        {n:"돌려주기",k:"직접 해보기",h:"부탁할 때마다 쪽지가 따라가요",legend:"올려 보내는 속도 5Mbps, HTTP/1.1로 계산했어요.",
         b:`<p>브라우저는 그 사이트에 부탁할 때마다 <b>Cookie</b> 머리말에 쪽지를 모두 담아요. 사진 한 장에도요. 쿠키가 크면 오가는 양이 늘어요.</p>`,
         c:S=>ctl(range("쿠키 크기","cs",S.cs,.5,4,.5,S.cs+"KB","0.5KB","4KB")+range("한 화면의 파일 수","nf",S.nf,10,100,10,S.nf+"개","10개","100개"))+`<p>${S.cs}KB × ${S.nf}개 = <b>${bytes(up(S))}</b>를 더 올려 보내요. <b>${ms(upt(S))}</b>가 더 걸려요.</p>`,
         r:`HTTP/2부터는 되풀이되는 머리말을 눌러 담아서 덜해요. 사진은 쿠키 없는 다른 이름에서 주기도 해요.`,
         hud:S=>[["더 보내는 양",bytes(up(S)),1],["더 걸리는 시간",ms(upt(S)),1]],
         scene:S=>{ const a=me(-260,-50), s=srv("srv",190,-50,{w:70,d:62,h:90}), c=ck("ck",-60,-50,{w:28+S.cs*10,d:28+S.cs*10}), tb=tbar([["쿠키 싣기",upt(S),"bad"]],{x0:-150,y:150,k:.6,minW:999,tot:"더 걸리는 시간 "+ms(upt(S)),tone:"bad"});
           return {B:[a,c,s,...tb.B],L:[under(a,"브라우저"),above(c,`Cookie ${S.cs}KB`,{tone:"sun"}),above(s,`파일 ${S.nf}개 부탁`),...tb.L],W:[{...link(a,c),flow:go2(1,"sun",Math.max(1,Math.round(S.nf/25)))},{...link(c,s),flow:go2(1,"bad",Math.max(1,Math.round(S.nf/25)))}]}; }},
        {n:"옵션 세 개",k:"직접 해보기",h:"어디로, 언제까지 보낼까요?",
         b:`<p>쪽지 <b>cart=3; Domain=example.com; Path=/shop; Max-Age=3600</b>에는 이름, 경로, 기한 조건이 있어요. 하나라도 어긋나면 안 가요.</p>`,
         c:S=>{ const k=chk(S), [h,p]=URL[S.url], ok=k.every(Boolean), Y=v=>v?"맞아요":"<b>안 맞아요</b>"; return ctl(picks("부탁하는 주소","url",URL.map(u=>u.join("")),S.url)+range("받은 뒤 지난 시간","age",S.age,0,120,30,S.age+"분","0분","2시간"))+`<p><b>${ok?"보내요":"안 보내요"}</b>. ${!k[0]?"example.org는 다른 이름이에요.":!k[1]?"/shopping은 다른 경로예요.":!k[2]?"3600초가 지나 쪽지가 버려졌어요.":h!=="example.com"?"Domain을 적으면 아래 이름에도 가요.":"세 조건이 모두 맞아요."}</p>`; },
         hud:S=>{ const k=chk(S); return [["보낼까요?",k.every(Boolean)?"보내요":"안 보내요",1],["남은 기한",k[2]?60-S.age+"분":"끝남",0]]; },
         scene:S=>{ const k=chk(S), a=me(-290,0), X=[-140,-10,120], G=["Domain","Path","Max-Age"], g=X.map((x,i)=>part("safe","g"+i,x,0,{w:62,d:52,h:62,icon:k[i]?"check":"x",m:k[i]?"green":"bad"})), s=srv("srv",255,0,{w:62,d:56,h:78,st:k.every(Boolean)?"ok":"off"}), stop=k.findIndex(v=>!v), all=[a,...g,s];
           return {B:[a,...g,s,ck("ck",-215,0,{w:40,d:40})],L:[under(a,"브라우저"),...g.map((b,i)=>(i%2?under:above)(b,G[i],{tone:k[i]?"ok":"bad"})),above(s,URL[S.url][0],{tone:"mute"})],W:all.slice(1).map((b,i)=>({...link(all[i],b),flow:stop<0||i<=stop?go2(1.1,"sun"):null,tone:stop>=0&&i>stop?"cut":"road"}))}; }},
        {n:"같은 사이트",k:"직접 해보기",h:"다른 사이트에서 시작된 부탁엔 조심",
         b:`<p>남의 사이트도 example.com으로 부탁을 보내게 할 수 있어요. <b>SameSite</b>는 부탁이 시작된 곳을 보고 쪽지를 보낼지 정해요.</p>`,
         c:S=>ctl(picks("SameSite","ss",SS,S.ss)+picks("부탁이 시작된 곳","from",FROM,S.from))+`<p>${(WHY[S.from][S.ss]??WHY[S.from][0])}</p>`,
         r:`크롬 같은 브라우저는 안 적으면 Lax로 다뤄요. None은 Secure와 함께 써야 해요.`,
         hud:S=>[["SameSite",SS[S.ss],0],["쪽지",sent(S)?"보내요":"안 보내요",1]],
         scene:S=>{ const ok=sent(S), p=[part("monitor","pg0",-250,-120,{w:100,d:46,h:86,text:"example.com",fs:12,st:S.from?"off":"ok"}),part("monitor","pg1",-250,120,{w:100,d:46,h:86,icon:"globe",st:S.from?"ok":"off"})], s=srv("srv",200,0,{w:70,d:62,h:90}), src=p[S.from?1:0];
           return {B:[...p,s,...(ok?[ck("ck",60,0,{w:44,d:44})]:[])],L:[above(p[0],"example.com 페이지",{tone:S.from?"mute":"sun"}),under(p[1],"다른 사이트",{tone:S.from?"sun":"mute"}),above(s,ok?"쪽지 붙은 부탁":"쪽지 없는 부탁",{tone:ok?(S.from===2?"bad":"ok"):"mute"}),under(s,"example.com 서버")],
             W:[{...link(src,s,{at:-60}),flow:go2(1.3,ok?"sun":"green")},{...link(p[S.from?0:1],s,{at:-60}),tone:"mute"}]}; }},
        {n:"따라다님",k:"직접 해보기",h:"여러 사이트에 박힌 같은 광고",
         b:`<p>여러 사이트에 같은 광고 회사의 그림이 박혀 있어요. 그림을 받으러 갈 때 광고 회사의 쿠키가 따라가서, 내가 <b>어디를 다녔는지</b> 이어 붙일 수 있어요. 이게 <b>제3자 쿠키</b>예요.</p>`,
         c:S=>ctl(act("visit",S.v>=3?"처음부터":`${SITE[S.v]} 가기`)+picks("브라우저 설정","blk",["허용","사이트마다 따로 담기","막기"],S.blk))+`<p>${!S.v?"사이트를 차례로 가 보세요.":[`광고 회사 기록: 같은 번호 u42가 <b>${S.v}곳</b>을 다녀갔어요.`,"사이트마다 쿠키 통을 따로 써서 번호가 곳마다 달라요. <b>이어 붙일 수 없어요.</b>","광고 그림은 오지만 쪽지는 따라가지 않아요."][S.blk]}</p>`,
         r:`여러 브라우저가 제3자 쿠키를 막거나 사이트마다 따로 담아요. 쿠키 없이 알아보는 다른 방법은 5장 ‘흔적’에서 다뤄요.`,
         hud:S=>[["다녀간 사이트",S.v+"곳",0],["광고 회사가 이은 곳",linked(S)+"곳",1]],
         scene:S=>{ const m=SITE.map((t,i)=>part("monitor","s"+i,-210,(i-1)*150,{w:96,d:46,h:80,icon:["doc","star","heart"][i],st:i<S.v?"ok":"off"})), ad=srv("ad",190,0,{w:74,d:64,h:96,m:"violet",icon:"eye"});
           return {B:[...m,ad],L:[...m.map((b,i)=>under(b,SITE[i],{tone:i===S.v-1?"sun":"mute"})),above(ad,["번호 u42 → "+S.v+"곳","번호가 "+S.v+"개 따로","쪽지 없음"][S.blk],{tone:linked(S)>1?"bad":"ok"}),under(ad,"광고 회사 ads.example")],
             W:m.map((b,i)=>({...link(b,ad,{at:0}),flow:i<S.v?go2(1.3,S.blk===0?"bad":S.blk===1?"sun":"green"):null,tone:i<S.v?"road":"mute"}))}; }},
        {n:"다른 저장소",k:"직접 해보기",h:"쿠키 말고도 담아 두는 곳",
         b:`<p>쿠키 말고도 저장소가 있어요. 이들은 부탁에 <b>저절로 실려 가지 않아요</b>. 페이지의 스크립트가 꺼내 써요.</p>`,
         c:S=>{ const t=ST[S.st]; return ctl(picks("저장소","st",ST.map(x=>x[0]),S.st))+table(["항목",t[0]],[["크기",t[1]],["서버로",t[2]],["사라지는 때",t[3]],["스크립트가",t[4]]])+`<p>${S.st?"낯선 스크립트가 끼어들면 읽혀요. 로그인 번호표는 HttpOnly 쿠키에 많이 둬요.":"부탁 100번이면 쿠키만 최대 약 400KB가 실려 가요."}</p>`; },
         hud:S=>[["부탁 100번에 실리는 양",S.st?"0":"최대 약 400KB",1],["사라지는 때",ST[S.st][3],0]],
         scene:S=>{ const a=me(-280,0), on=i=>i===S.st, P=[part("bucket","jar",-60,-120,{w:76,d:76,h:90,n:3,max:5}),part("drawers","ls",130,-120,{w:110,d:60,h:90,r:3,c:2,m:on(1)?"card":"off"}),part("pack","ss",-60,120,{w:84,d:64,h:56,m:on(2)?"sun":"off"}),part("db","idb",130,120,{w:90,d:90,h:80,st:on(3)?"ok":"off"})];
           return {B:[a,...P],L:[under(a,"브라우저"),...P.map((b,i)=>(i<2?above:under)(b,ST[i][0],{tone:on(i)?"sun":"mute"}))],W:[{...link(a,P[S.st],{at:-170}),flow:go2(1.2,"sun")}]}; }},
        {n:"지우면",k:"직접 해보기",h:"쿠키를 지우면 무엇이 사라질까요?",
         b:`<p>쿠키를 지우면 사이트는 나를 <b>처음 보는 사람</b>으로 대해요.</p>`,
         c:S=>{ const k=kept(S); return ctl(picks("지울 것","del",DEL,S.del))+table(["쪽지","결과"],ITEM.map((t,i)=>[t,k[i]?"남아요":"<b>사라져요</b>"])); },
         r:`개인 창은 닫을 때 그 창의 쿠키를 지워요. IP 같은 흔적은 남아요.`,
         hud:S=>{ const k=kept(S); return [["남은 쪽지",k.filter(Boolean).length+"개",1],["로그아웃된 곳",(k[0]?0:1)+(k[2]?0:1)+"곳",1]]; },
         scene:S=>{ const k=kept(S), jar=part("bucket","jar",-250,0,{w:80,d:80,h:96,n:k.filter(Boolean).length,max:5}), who=[k[0],k[2],k[3]], N=["example.com","다른 사이트","광고 회사"], sv=who.map((w,i)=>srv("w"+i,150,(i-1)*150,{m:i===2?"violet":"acc",st:w?"ok":"off"}));
           return {B:[jar,...sv],L:[under(jar,"쿠키 통"),...sv.map((b,i)=>above(b,`${N[i]}: ${who[i]?(i===2?"나를 이어 봐요":"나를 알아봐요"):"처음 보는 사람"}`,{tone:who[i]?(i===2?"bad":"ok"):"mute"}))],W:sv.map((b,i)=>({...link(jar,b,{at:-60}),flow:who[i]?go2(1.3,"sun"):null,tone:who[i]?"road":"mute"}))}; }}
      ]};
    return L;
  })();

  return [dns,http,browser,cookie];
})();
