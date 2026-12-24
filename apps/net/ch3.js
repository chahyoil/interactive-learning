"use strict";
/* ═════════ 3장 나눠서 보내기: packet·tcp 잇기, LAYER, UDP, CONGEST ═════════ */
const [LAYER,UDP,CONGEST]=(()=>{
  const me=(x,y,o={})=>part("laptop","me",x,y,{w:96,d:72,h:74,...o});
  const srv=(id,x,y,o={})=>part("server",id,x,y,{w:70,d:60,h:92,n:4,m:"acc",...o});
  const gw=(id,x,y,o={})=>part("routerO",id,x,y,o);
  const lab=(id,x,y,z,dy,text,tone="mute")=>({id,x,y,z,dy,text,tone});
  const pc1=v=>Math.round(v*1000)/10+"%";
  const mbps=v=>v>=1e9?num1(v/1e9)+"Gbps":num1(v/1e6)+"Mbps";
  const hex=(v,n=4)=>v.toString(16).padStart(n,"0");
  // 1의 보수 합(인터넷 체크섬에서 쓰는 더하기)
  const osum=a=>{ let s=0; for(const v of a){ s+=v; s=(s&0xffff)+(s>>>16); } return s; };
  // 시간 막대: segs=[[이름,색]…] 한 칸이 왕복 한 번
  const tl=(segs,{x0=-200,y=150,w=120,id="tl"}={})=>{ const B=[], L=[]; segs.forEach(([t,m],i)=>{ const b=part("bar",id+i,x0+i*w+w/2,y,{w:w-6,d:34,h:14,m,grow:1,delay:i*80}); B.push(b); L.push({id:id+"l"+i,x:x0+i*w+w/2,y,z:14,dy:i%2?36:-26,text:t,tone:"mute"}); }); return {B,L,end:x0+segs.length*w}; };

  /* ───────── packet: 6단계 뒤에 두 단계 ───────── */
  {
    const share=S=>{ const a=S.act+1, per=S.sw?30/a:10; return {a,per,t:240/per,use:S.sw?1:a/3}; };
    const MTU=1400, FR=Math.floor((MTU-20)/8)*8;
    const frag=sz=>{ const d=sz-20, n=Math.ceil(d/FR); return seq(n,i=>(i<n-1?FR:d-FR*(n-1))+20); };
    const fate=S=>S.sz<=MTU?"ok":S.df?"drop":"frag";
    more(KEEP["packet"],{init:{sw:1,act:0,sz:1500,df:0},goals:[["길을 여럿이 나눠 쓰기",0],["선마다 다른 크기 한도",1]],steps:[
      {n:"나눠 쓰기",k:"직접 해보기",h:"길 하나를 여럿이 함께 써요",legend:EX,
       b:`<p>전화는 통화하는 동안 길 한 칸을 <b>통째로 맡아</b> 둬요. 인터넷은 자료를 패킷으로 잘라 빈틈마다 끼워 넣어요. 이걸 <b>패킷 교환</b>이라고 해요.</p>`,
       c:S=>{ const s=share(S), idle=3-s.a; return ctl(picks("나누는 방법","sw",["자리 맡기","패킷으로 섞기"],S.sw)+GAP+picks("지금 받는 기기","act",["1대","2대","3대"],S.act))+`<p>${S.sw?`${s.a}대가 30Mbps를 나눠 한 대에 ${num1(s.per)}Mbps씩 받아요. 사진 30MB에 <b>${num1(s.t)}초</b>.${s.a===1?" 쉬는 기기 몫까지 혼자 써요.":""}`:`한 대가 늘 10Mbps 칸만 써요. 사진 30MB에 <b>${num1(s.t)}초</b>.${idle?` 쉬는 기기의 칸 ${idle}개는 비어 있어요.`:""}`}</p>`; },
       r:`대신 여럿이 한꺼번에 몰리면 줄을 서야 해요. 줄이 넘칠 때 생기는 일은 ‘막히면 물러나기’에서 봐요.`,
       hud:S=>{ const s=share(S); return [["받는 기기",s.a+"대",0],["한 대 빠르기",num1(s.per)+"Mbps",1],["선 쓰는 비율",pct(s.use),1]]; },
       scene:S=>{ const s=share(S), g=gw("gw",-70,0), v=srv("srv",250,0), B=[g,v], L=[under(g,"공유기"),under(v,"웹")], W=[];
         seq(3,i=>{ const on=i<s.a, u=part("laptop","u"+i,-290,(i-1)*140,{w:80,d:60,h:62,ui:on?"web":"blank"}); B.push(u); L.push(under(u,`기기 ${i+1}`,{tone:on?"":"mute"})); W.push({...link(g,u,{at:-185}),flow:on?go2(1.4):null}); });
         seq(3,i=>{ const on=S.sw||i<s.a; W.push({...link(v,g,{off:(i-1)*18}),tone:on?"road":"mute",flow:on?go2(1.8,"sun",2):null}); });
         L.push(lab("ln",150,0,0,-60,S.sw?"30Mbps를 함께 써요":"10Mbps 칸 세 개",S.sw?"sun":"mute"));
         return {B,L,W}; }},
      {n:"크기 한도",k:"직접 해보기",h:"선마다 실을 수 있는 크기가 달라요",legend:EX,
       b:`<p>선마다 한 번에 실을 수 있는 크기가 있어요. 이걸 <b>MTU</b>라고 해요. 이더넷은 보통 1,500바이트이고, 터널을 지나면 더 작아져요.</p>`,
       c:S=>{ const f=fate(S), p=frag(S.sz); return ctl(range("보낼 패킷 크기","sz",S.sz,1000,1500,50,num(S.sz)+"바이트","1,000","1,500")+GAP+picks("중간에서 쪼개도 될까요?","df",["쪼개도 돼요","쪼개지 마세요"],S.df))+`<p>${f==="ok"?"가장 좁은 구간도 1,400바이트까지 실어요. 그대로 지나가요.":f==="frag"?`터널 입구가 <b>${p.length}조각</b>(${p.map(num).join(", ")}바이트)으로 쪼개요. 조각 하나만 잃어도 패킷 전체를 잃어요.`:`터널 입구가 버리고 “1,400까지만 돼요”라고 알려요. 보낸 쪽이 크기를 줄여 다시 보내요.`}</p>`; },
       r:`IPv6에서는 라우터가 쪼개지 않아요. “너무 커요” 알림을 방화벽이 막으면 큰 패킷만 사라져서, 화면이 뜨다 멈추기도 해요.`,
       hud:S=>{ const f=fate(S); return [["패킷",num(S.sz)+"바이트",0],["좁은 구간","1,400바이트",0],["결과",f==="ok"?"그대로":f==="frag"?frag(S.sz).length+"조각":"버리고 알림",1]]; },
       scene:S=>{ const f=fate(S), a=me(-300,0), r1=gw("r1",-120,0), r2=gw("r2",60,0), v=srv("srv",300,0), k=84/1500;
         const B=[a,r1,r2,v], L=[under(a,"나"),under(r1,"라우터"),under(r2,"터널 입구"),under(v,"웹"),lab("m1",-30,0,0,-46,"1,500까지"),lab("m2",180,0,0,-46,"1,400까지",f==="ok"?"mute":"sun")];
         const pk=part("frameO","pk",-30,0,{w:S.sz*k,d:30,h:24,z:3,parts:[["","acc",1],["","sun",3]]}); B.push(pk);
         const W=[{...link(a,r1),flow:go2(1.6)},{...link(r1,r2),flow:go2(1.6)},{...link(r2,v),flow:f==="drop"?null:go2(1.6)}];
         if(f==="ok") B.push(part("frameO","pk2",180,0,{w:S.sz*k,d:30,h:24,z:3,parts:[["","acc",1],["","sun",3]]}));
         if(f==="frag"){ let x=180-frag(S.sz).reduce((s,v)=>s+v*k+8,-8)/2; frag(S.sz).forEach((v,i)=>{ const w=v*k; B.push(part("frameO","fg"+i,x+w/2,0,{w,d:30,h:24,z:3,parts:[["","acc",1],["","sun",3]]})); x+=w+8; }); }
         if(f==="drop"){ const bad=part("frameO","pk2",60,95,{w:S.sz*k,d:30,h:24,parts:[["","bad",1],["","bad",3]]}); B.push(bad); L.push(under(bad,"버림",{tone:"bad"})); W.push({...link(r2,a,{off:-30}),tone:"bad",flow:go2(2.2,"bad",1)}); L.push(lab("ic",-120,-30,0,-60,"너무 커요!","bad")); }
         return {B,L,W}; }}
    ]});
  }

  /* ───────── tcp: 6단계 뒤에 두 단계 ───────── */
  {
    const RTT=memo(p=>{ const r=rng(p?41:17); return seq(12,i=>p?(i===7?255:Math.min(190,78+expo(r,22))):95+r()*10); });
    const rto=memo((p,k)=>{ const v=RTT(p); let sr=v[0], rv=v[0]/2, spur=[false]; for(let i=1;i<k;i++){ const t=sr+4*rv; spur.push(v[i]>t); rv=.75*rv+.25*Math.abs(sr-v[i]); sr=.875*sr+.125*v[i]; } return {sr,rv,to:sr+4*rv,spur}; });
    const READ=[0,1,2,4];
    const flow=memo(rd=>{ let buf=0; const out=[{buf:0,win:8,send:0,read:0}]; for(let i=1;i<=12;i++){ const send=Math.min(4,8-buf); buf+=send; const read=Math.min(buf,READ[rd]); buf-=read; out.push({buf,win:8-buf,send,read}); } return out; });
    more(KEEP["tcp"],{init:{pth:1,k:12,rd:1,fr:12},acts:{frun:S=>{ S.fr=S.fr>=12?1:S.fr+1; return S.fr<12; }},goals:[["다시 보내기까지 기다릴 시간",0],["받는 쪽이 넘치지 않게",1]],steps:[
      {n:"기다릴 시간",k:"직접 해보기",h:"얼마나 기다리고 다시 보낼까요?",legend:SIM,
       b:`<p>너무 빨리 다시 보내면 헛수고, 너무 늦으면 오래 멈춰요. TCP는 왕복을 잴 때마다 <b>평균</b>과 <b>흔들림</b>을 고쳐 적어요.</p>`,
       c:S=>{ const a=rto(S.pth,S.k), sp=a.spur.filter(Boolean).length; return ctl(picks("길 상태","pth",["잔잔한 길","출렁이는 길"],S.pth)+GAP+range("잰 왕복 수","k",S.k,1,12,1,S.k+"번","1번","12번"))+`<p>평균 ${ms(a.sr)}, 흔들림 ${ms(a.rv)}. 그래서 <b>${ms(a.to)}</b>까지 기다려요. ${S.k===1?"첫 왕복이라 흔들림을 넉넉히 잡았어요.":sp?`빨간 막대 ${sp}개는 기다릴 시간을 넘겨 와서, 멀쩡한데 다시 보냈을 거예요.`:S.pth?"들쭉날쭉해도 넉넉히 기다려서 헛되이 보낸 적이 없어요.":"왕복이 고르니 평균보다 조금만 더 기다려요."}</p>`; },
       r:`기다릴 시간은 평균 + 흔들림 × 4예요. 다시 보내도 답이 없으면 기다림을 두 배씩 늘려요.`,
       hud:S=>{ const a=rto(S.pth,S.k); return [["평균",ms(a.sr),0],["흔들림",ms(a.rv),0],["기다릴 시간",ms(a.to),1]]; },
       scene:S=>{ const v=RTT(S.pth).slice(0,S.k), a=rto(S.pth,S.k), u=.75, x0=-242, B=chart(v,{x:x0,sp:44,w:32,d:44,unit:u,id:"rt",lag:30,tone:i=>a.spur[i]?"bad":i===S.k-1?"sun":"acc"}), e=x0+11*44+26, zt=Math.min(260,a.to*u), zs=a.sr*u;
         return {B,L:[lab("lt",e+70,-30,zt,0,"기다릴 시간 "+ms(a.to),"bad"),lab("ls",x0-90,-30,zs,0,"평균 "+ms(a.sr),"sun"),{...under(B[S.k-1],"이번 왕복 "+ms(v[S.k-1])),tone:"mute"}],
           W:[{p:[[x0-26,-30,zt],[e,-30,zt]],tone:"bad",over:1},{p:[[x0-26,-30,zs],[e,-30,zs]],tone:"sun"}],V:[[x0,0,270],[e+150,0,0]]}; }},
      {n:"받는 쪽 창",k:"직접 해보기",h:"받는 쪽이 넘치지 않게 알려요",legend:EX,
       b:`<p>받는 쪽에는 자료를 잠깐 두는 <b>받는 칸</b>이 있어요. 앱이 늦게 읽으면 칸이 차요. 그래서 확인을 보낼 때 남은 자리를 <b>창</b>으로 함께 알려요.</p>`,
       c:S=>{ const o=flow(S.rd)[S.fr]; return ctl(picks("앱이 한 왕복에 읽는 양","rd",["0칸","1칸","2칸","4칸"],S.rd)+GAP+playBtn("frun","왕복 이어 보기",550))+`<p>${!o.win?"받는 칸이 꽉 차서 창을 <b>0</b>으로 알렸어요. 보내는 쪽은 멈추고 기다려요.":READ[S.rd]>=4?"앱이 들어오는 만큼 읽어서 창이 넉넉해요. 쉬지 않고 보내요.":`앱이 읽는 만큼만 자리가 나요. 창이 <b>${o.win}칸</b>이라 그 안에서만 보내요.`}</p>`; },
       r:`이걸 흐름 제어라고 해요. 길이 막히지 않게 하는 혼잡 제어와는 따로예요. 창이 0이면 보내는 쪽이 가끔 아주 작게 자리를 물어봐요.`,
       hud:S=>{ const o=flow(S.rd)[S.fr]; return [["왕복",S.fr+"번째",0],["받는 칸",o.buf+" / 8",0],["알린 창",o.win+"칸",1]]; },
       scene:S=>{ const o=flow(S.rd)[S.fr], nx=Math.min(4,o.win), s=srv("srv",-280,0), b=part("bucket","buf",0,0,{n:o.buf,max:8}), a=me(260,0,{ui:o.read?"web":"wait"});
         return {B:[s,b,a],L:[under(s,"보내는 쪽"),above(s,`다음엔 ${nx}칸 보내요`,{tone:nx?"":"bad"}),under(b,`받는 칸 ${o.buf}/8`,{tone:o.win?"mute":"bad"}),above(b,`창 ${o.win}칸`,{tone:o.win?"sun":"bad"}),under(a,`앱이 ${o.read}칸 읽음`)],
           W:[{...link(s,b),flow:o.send?go2(1.4,"sun",o.send):null},{...link(b,a),flow:o.read?go2(1.4,"acc",o.read):null}]}; }}
    ]});
  }

  /* ───────── LAYER: 겹겹이 싼 봉투 ───────── */
  const layer=(()=>{
    const LY=[["앱","HTTP · DNS","sun","주소창의 이름과 경로","편지 내용을 써요. 무엇을 달라고 할지 정해요."],["전송","TCP · UDP","violet","포트 번호","어느 앱에 줄지 정하고, 빠진 조각을 챙겨요."],["인터넷","IP","acc","IP 주소","먼 곳까지 라우터를 거쳐 길을 찾아가요."],["링크","이더넷 · 와이파이","teal","MAC 주소","바로 옆 기기까지만 건네요. 구간마다 새로 싸요."],["물리","전기 · 빛 · 전파","navy","번호 없음","0과 1을 전기, 빛, 전파로 바꿔 실어 날라요."]];
    const slab=(i,cx,cy,o={})=>part("frameO","ly"+i,cx,cy,{w:240,d:96,h:26,z:(4-i)*34,fs:14,parts:[[o.t||LY[i][0]+" · "+LY[i][1],o.m||"white"]],...o.p});
    // 2단계: 기기마다 여는 층
    const DEV=[["나",5,"me"],["스위치",2,"sw"],["라우터",3,"gw"],["웹 서버",5,"srv"]];
    const SAY=["링크 봉투의 받는 기기 번호(MAC)만 보고 알맞은 구멍으로 내보내요. 안쪽은 열지 않아요.","링크 봉투를 벗기고 IP 주소를 읽어 다음 길을 골라요. TTL을 1 줄이고, 다음 구간에 맞는 새 링크 봉투로 다시 싸요.","다섯 층을 모두 풀어 웹 프로그램에 내용을 건네요."];
    // 3단계: 실제 IPv4 머리말 20바이트 (192.0.2.10 → 203.0.113.8, TCP)
    const H=[0x45,0x00,0x00,0x3c,0x1c,0x46,0x40,0x00,0x40,0x06,0,0,192,0,2,10,203,0,113,8];
    { const w=seq(10,i=>H[2*i]<<8|H[2*i+1]), c=0xffff-osum(w); H[10]=c>>8; H[11]=c&255; }
    const CS=hex(H[10]<<8|H[11]);
    const FL=[["버전",[0],"앞 4는 IPv4, 뒤 5는 머리말이 4바이트 × 5 = 20바이트라는 뜻이에요."],["서비스",[1],"0이면 특별한 대우 없이 보내요. 통화처럼 급한 패킷에 표시를 하기도 해요."],["길이",[2,3],"0x003c = 60바이트. 머리말 20 + 안쪽 40바이트예요."],["조각",[4,5,6,7],"패킷 번호 0x1c46과 ‘쪼개지 마세요’ 표시(0x4000)예요."],["TTL",[8],"0x40 = 64. 라우터를 지날 때마다 1씩 줄어요."],["안쪽",[9],"6은 안에 TCP가 들었다는 뜻이에요. UDP면 17이에요."],["체크섬",[10,11],`0x${CS}. 머리말이 망가졌는지 확인하는 값이에요(6단계).`],["출발지",[12,13,14,15],"c0 00 02 0a = 192.0.2.10. 보낸 기기의 주소예요."],["목적지",[16,17,18,19],"cb 00 71 08 = 203.0.113.8. 받을 기기의 주소예요."]];
    const fieldOf=i=>FL.findIndex(f=>f[1].includes(i));
    // 4단계: 포장 몫
    const PL=[1,10,40,100,300,536,1000,1460], PR=[["TCP",20,"IPv4",20],["TCP",20,"IPv6",40],["UDP",8,"IPv4",20]];
    const wrap=S=>{ const [t4,l4,t3,l3]=PR[S.pr], mx=1500-l3-l4, p=Math.min(PL[S.pl],mx), raw=p+l3+l4+18, fr=Math.max(64,raw); return {t4,l4,t3,l3,mx,p,fr,pad:fr-raw,eff:p/fr,n:Math.ceil(1e6/p)}; };
    // 5단계
    const APP=[["웹","HTTP","TCP"],["메일","SMTP","TCP"],["게임","게임 약속","UDP"]], LK=[["유선","이더넷","구리선"],["와이파이","와이파이","전파"],["이동통신","LTE · 5G","전파"]];
    // 6단계: "Hi, net!"을 2바이트씩
    const TXT="Hi, net!", WD=seq(4,i=>TXT.charCodeAt(2*i)<<8|TXT.charCodeAt(2*i+1)), CK=0xffff-osum(WD);
    const recv=e=>e===1?WD.map((v,i)=>i===2?v^1:v):e===2?[WD[2],WD[1],WD[0],WD[3]]:WD.slice();
    const chk=e=>{ const r=recv(e), s=osum([...r,CK]); return {r,s,ok:s===0xffff,txt:r.map(v=>String.fromCharCode(v>>8,v&255)).join("")}; };
    return {id:"layer",title:"겹겹이 싼 봉투",sub:"층마다 자기 봉투를 씌우고, 받는 쪽은 바깥부터 열어요.",legend:EX,key:"계층 OSI TCP/IP 캡슐화 헤더 MAC 체크섬 오버헤드",
      init:()=>({step:0,ly:2,dv:1,fld:4,pl:0,pr:0,ap:0,lk:0,ev:0}),
      goals:[["층마다 맡은 일",0],["중간 기계가 여는 층",1],["머리말을 직접 읽기",2],["포장이 차지하는 몫",3],["층을 나눈 까닭",4],["체크섬 계산",5],["모래시계 모양",6]],
      hud:S=>{ const s=S.step; if(s===0) return [["고른 층",LY[S.ly][0],0],["쓰는 번호",LY[S.ly][3],1]]; if(s===1) return [["여는 층",DEV[S.dv+1][1]+"개",1],["다시 싸는 것",S.dv===1?"링크 봉투":"없음",0]];
        if(s===2) return [["고른 칸",FL[S.fld][0],1],["바이트",FL[S.fld][1].length+"개",0]]; if(s===3){ const w=wrap(S); return [["내용",num(w.p)+"바이트",0],["한 판",num(w.fr)+"바이트",0],["내용 비율",pc1(w.eff),1]]; }
        if(s===4) return [["앱",APP[S.ap][0],0],["연결",LK[S.lk][0],0],["고칠 곳","없어요",1]]; if(s===5){ const c=chk(S.ev); return [["받은 쪽 합",hex(c.s),1],["판정",c.ok?"통과":"버림",1]]; }
        return [["가운데","IP 하나",1]]; },
      steps:[
        {n:"층마다 할 일",k:"직접 해보기",h:"편지 한 통도 여럿이 나눠 맡아요",
         b:`<p>패킷 하나를 보내는 일을 다섯 <b>층</b>이 나눠 맡아요. 층마다 맡은 일과 쓰는 번호가 달라요. 층을 하나씩 골라 보세요.</p>`,
         c:S=>ctl(picks("층","ly",LY.map(l=>l[0]),S.ly))+`<p><b>${LY[S.ly][0]} 층</b>(${LY[S.ly][1]}): ${LY[S.ly][4]}</p>`,
         r:`위 층은 아래 층이 어떻게 나르는지 몰라도 돼요. 바로 아래 층에 “이거 보내 줘” 하고 맡기기만 해요.`,
         scene:S=>{ const B=LY.map((l,i)=>slab(i,i===S.ly?50:-20,0,{m:i===S.ly?l[2]:"white"})), a=me(-300,40,{w:84,d:64,h:66}), s=B[S.ly];
           return {B:[a,...B],L:[under(a,"내 노트북"),{id:"jb",x:s.x+s.w+90,y:s.y+s.d/2,z:s.z+13,dy:0,text:LY[S.ly][3],tone:"sun"}]}; }},
        {n:"중간 기계",k:"직접 해보기",h:"중간 기계는 어디까지 열어 볼까요?",
         b:`<p>길 중간의 기계는 봉투를 모두 열지 않아요. 자기 일에 필요한 층까지만 열어요. 기둥의 색칠한 칸이 여는 층이에요.</p>`,
         c:S=>ctl(picks("살펴볼 기계","dv",["스위치","라우터","웹 서버"],S.dv))+`<p>${SAY[S.dv]}</p>`,
         r:`집 공유기는 주소를 바꾸느라 포트까지 고쳐 써요(2장 NAT). 링크 주소는 구간마다 바뀌어도 IP 주소는 끝까지 그대로예요.`,
         scene:S=>{ const X=[-310,-110,90,290], dev=[me(X[0],-40,{w:84,d:64,h:66}),part("switchO","sw",X[1],-40,{w:110,d:50,n:6}),gw("gw",X[2],-40),srv("srv",X[3],-40)], B=[...dev], L=[];
           DEV.forEach(([t,n],k)=>{ const on=k===S.dv+1; L.push(above(dev[k],t,{tone:on?"":"mute"})); for(let i=0;i<5;i++) B.push(part("bar",`c${k}_${i}`,X[k],90,{w:50,d:40,h:10,z:(4-i)*13,m:i>=5-n?LY[i][2]:"off",grow:1,delay:i*30})); if(on) L.push({id:"cn",x:X[k],y:90,z:0,dy:58,text:`${n}층까지 열어요`,tone:"sun"}); });
           return {B,L,W:[{...link(dev[0],dev[1]),flow:go2(1.6)},{...link(dev[1],dev[2]),flow:go2(1.6)},{...link(dev[2],dev[3]),flow:go2(1.6)}]}; }},
        {n:"머리말 읽기",k:"직접 해보기",h:"IP 머리말 20바이트를 짚어 봐요",
         b:`<p>진짜 IP 머리말이에요. 한 줄에 4바이트씩, 16진수로 적었어요. 칸을 고르거나 그림의 칸을 눌러 보세요.</p>`,
         c:S=>{ const f=FL[S.fld]; return ctl(picks("칸","fld",FL.map(x=>x[0]),S.fld))+`<p><b>${f[0]}</b> (${f[1].map(i=>hex(H[i],2)).join(" ")}) ${f[2]}</p>`; },
         r:`라우터는 패킷마다 이 20바이트를 읽어요. TTL이 바뀌니 체크섬도 구간마다 다시 계산해요. IPv6는 체크섬 칸을 아예 뺐어요.`,
         scene:S=>{ const f=FL[S.fld], B=H.map((v,i)=>{ const c=i%4, r=Math.floor(i/4), on=f[1].includes(i); return {id:"by"+i,x:-140+c*72,y:-145+r*60,z:0,w:64,d:50,h:on?26:10,top:hex(v,2),tone:on?"sun mono":"mono",hit:["fld",fieldOf(i)]}; }), row=Math.floor(f[1][0]/4);
           return {B,L:[{id:"fl",x:220,y:-120+row*60,z:10,dy:0,text:f[0],tone:"sun"},lab("gh",-260,-20,0,0,"한 줄에 4바이트 · 모두 20바이트")]}; }},
        {n:"포장 몫",k:"직접 해보기",h:"내용이 작을수록 포장이 커 보여요",legend:"선 위의 알림 신호와 쉬는 틈은 뺐어요.",
         b:`<p>판(이더넷 프레임)마다 머리말과 꼬리가 붙어요. 판은 64바이트보다 작을 수 없어 모자라면 0으로 채워요.</p>`,
         c:S=>{ const w=wrap(S); return ctl(range("내용 크기","pl",S.pl,0,7,1,num(w.p)+"바이트","1","1,460")+GAP+picks("봉투","pr",PR.map(p=>p[0]+"·"+p[2]),S.pr))+`<p>한 판 ${num(w.fr)}바이트 중 내용은 <b>${pc1(w.eff)}</b>예요.${w.pad?` 0을 ${w.pad}바이트 채웠어요.`:w.p<PL[S.pl]?` IPv6 머리말이 커서 ${num(w.mx)}바이트까지만 실어요.`:""} 1MB를 보내면 포장만 ${bytes(w.n*(w.fr-w.p))}예요.</p>`; },
         r:`작은 메시지가 많으면 포장 몫이 커져서, 여러 개를 모아 한 판에 싣기도 해요.`,
         scene:S=>{ const w=wrap(S), P=[["이더넷","navy",14],[w.t3,"acc",w.l3],[w.t4,"violet",w.l4],["내용","sun",w.p],["채움","off",w.pad],["꼬리","navy",4]].filter(p=>p[2]>0), W=560;
           const parts=P.map(([t,m,k])=>[W*k/w.fr>t.length*15+10?t:"",m,k]), f=part("frameO","fr",0,0,{w:W,d:46,h:32,z:34,fs:13,parts}), b=part("belt","bt",0,0,{w:620,d:70});
           return {B:[b,f],L:[above(f,`${num(w.fr)}바이트 중 내용 ${num(w.p)}바이트`,{tone:"sun"}),under(b,`포장 ${num(w.fr-w.p)}바이트`,{dy:70})]}; }},
        {n:"왜 나눴나",k:"직접 해보기",h:"한 층만 바꿔도 나머지는 그대로예요",
         b:`<p>층을 나누면 한 층을 통째로 바꿔도 다른 층은 고칠 필요가 없어요. 와이파이가 새로 나와도 웹 브라우저를 다시 만들지 않았어요.</p>`,
         c:S=>ctl(picks("맨 위 앱","ap",APP.map(a=>a[0]),S.ap)+GAP+picks("맨 아래 연결","lk",LK.map(a=>a[0]),S.lk))+`<p>${APP[S.ap][0]}을 ${LK[S.lk][0]}로 보내요. 위와 아래가 바뀌어도 가운데 <b>IP</b>는 그대로예요. 층마다 바로 위아래와의 약속만 지키면 돼요.</p>`,
         r:`교과서는 일곱 층으로 나눈 OSI 모형으로도 설명해요. 실제 인터넷은 여기 다섯 층에 가깝게 움직여요.`,
         scene:S=>{ const T=[`앱 · ${APP[S.ap][1]}`,`전송 · ${APP[S.ap][2]}`,"인터넷 · IP",`링크 · ${LK[S.lk][1]}`,`물리 · ${LK[S.lk][2]}`], B=LY.map((l,i)=>slab(i,60,0,{t:T[i],m:i===2?"acc":i===1?"violet":l[2]})), mid=B[2];
           const d=[part("switchO","dev",-270,0,{w:120,d:50}),gw("dev",-270,0),part("cellO","dev",-270,0)][S.lk];
           return {B:[d,...B],L:[under(d,LK[S.lk][0]),{id:"keep",x:mid.x+mid.w+80,y:mid.y+mid.d/2,z:mid.z+13,dy:0,text:"그대로",tone:"sun"}],W:[link(d,B[4])]}; }},
        {n:"체크섬",k:"직접 해보기",h:"더해 보고 망가졌는지 알아채요",legend:"실제 체크섬 계산이에요.",
         b:`<p>보낸 쪽은 자료를 2바이트씩 끊어 더하고, 넘친 자리는 다시 더한 뒤 뒤집어 <b>체크섬</b>으로 붙여요. 받은 쪽이 모두 더해 ffff면 무사히 온 거예요.</p>`,
         c:S=>{ const c=chk(S.ev); return ctl(picks("오는 길에 생긴 일","ev",["멀쩡해요","한 비트 바뀜","두 칸 자리 바뀜"],S.ev))+`<p>${c.r.map(v=>hex(v)).join(" + ")} + ${hex(CK)} = <b>${hex(c.s)}</b>. ${S.ev===2?"합이 같아 통과했지만 글은 틀렸어요! 자리만 바뀌면 못 알아채요.":c.ok?"ffff라 통과해요.":"ffff가 아니라 버려요."}</p>`; },
         r:`체크섬은 틀렸는지 알아채기만 해요. 고쳐 되살리는 방법은 ‘신호’ 앱의 오류 정정에서 다뤄요. 이더넷은 더 튼튼한 CRC로 한 번 더 확인해요.`,
         scene:S=>{ const c=chk(S.ev), a=me(-300,0), parts=[...c.r.map((v,i)=>[String.fromCharCode(v>>8,v&255).trim()+" "+hex(v),v===WD[i]?"sun":"bad"]),[hex(CK),"acc"]], f=part("frameO","ck",0,0,{w:380,d:44,h:30,fs:12,parts}), s=srv("srv",300,0,{icon:c.ok?"check":"x",st:c.ok?"ok":"bad"});
           return {B:[a,f,s],L:[under(a,"보낸 글: "+TXT),above(f,"받은 글: "+c.txt,{tone:S.ev?"bad":"sun",dy:-50}),under(s,S.ev===2?"통과 (틀린 줄 몰라요)":c.ok?"통과":"버림",{tone:S.ev?"bad":""})],W:[{...link(a,f),flow:go2(1.4)},{...link(f,s),flow:go2(1.4)}]}; }},
        {n:"모래시계",k:"개념",h:"가운데는 IP 하나뿐이에요",
         b:`<p>위에는 앱이 수없이 많고, 아래에도 연결 방법이 많아요. 그런데 가운데는 거의 <b>IP</b> 하나뿐이에요. 무엇이든 IP에 올라타고, IP는 무엇 위로든 지나가요.</p>`,
         r:`가운데가 하나라 새 앱과 새 선을 더하기 쉬워요. 대신 가운데를 바꾸기는 아주 어려워서, IPv6로 옮기는 일이 20년 넘게 이어지고 있어요.`,
         scene:()=>{ const R=[["앱",["웹","메일","영상","게임"],"sun"],["전송",["TCP","UDP","QUIC"],"violet"],["인터넷",["IP"],"acc"],["링크",["이더넷","와이파이","LTE"],"teal"],["물리",["구리선","빛","전파"],"navy"]], B=[], L=[], W=[], ZI=2*64;
           R.forEach(([nm,items,m],r)=>{ const z=(4-r)*64; items.forEach((t,i)=>{ const x=(i-(items.length-1)/2)*64; B.push(r===2?part("chip","ip",0,0,{w:100,d:64,h:26,z,text:"IP",m:"acc"}):part("pack",`hg${r}_${i}`,x,-x,{w:78,d:34,h:30,z,text:t,fs:14,m})); if(r===1) W.push({p:[[x,-x,z],[0,0,ZI+26]],tone:"mute"}); if(r===3) W.push({p:[[0,0,ZI],[x,-x,z+30]],tone:"mute"}); }); L.push(lab("rn"+r,-190,190,z+15,0,nm)); });
           return {B,L,W}; }}
      ]};
  })();

  /* ───────── UDP: 늦느니 빠지는 게 나아요 ───────── */
  const udp=(()=>{
    const you=(o={})=>part("phone","you",290,0,{w:50,d:28,h:92,icon:"chat",...o});
    const HD=[[["출발 문","teal",2],["도착 문","teal",2],["순서 번호","violet",4],["확인 번호","violet",4],["표시","navy",2],["창","navy",2],["체크섬","acc",2],["긴급","navy",2]],[["출발 문","teal",2],["도착 문","teal",2],["길이","violet",2],["체크섬","acc",2]]];
    // 2단계: 소리 조각 40개, 20ms마다. 150ms 안에 써야 해요.
    const LOSS=[0,2,5,10,20], U=(()=>{ const r=rng(23); return seq(40,()=>r()); })(), U2=(()=>{ const r=rng(59); return seq(40,()=>r()); })();
    const voice=memo((lp,md)=>{ const p=LOSS[lp]/100, t=i=>20*i, lost=U.map(u=>u<p), ok=[]; let late=0;
      if(!md){ lost.forEach((l,i)=>ok.push(l?"lost":"ok")); return {st:ok,lost:lost.filter(Boolean).length,late:0,good:ok.filter(s=>s==="ok").length}; }
      const arr=lost.map((l,i)=>{ if(!l) return t(i)+40; let c=0, j=i; while(++j<40){ if(!lost[j]&&++c===3) break; } const back=(j<40?t(j)+40:t(i)+300)+80; return U2[i]<p?back+200:back; });
      let dl=0; arr.forEach((a,i)=>{ dl=Math.max(dl,a); ok.push(dl<=t(i)+150?"ok":"late"); });
      return {st:ok,lost:lost.filter(Boolean).length,late:ok.filter(s=>s==="late").length,good:ok.filter(s=>s==="ok").length}; });
    // 3단계: 소리 결과 32개, 4개가 한 조각. 다섯째 조각이 빠졌어요
    const wv=i=>52+30*Math.sin(i*.42)+12*Math.sin(i*1.1), GAPI=[16,17,18,19];
    const fill=memo(fm=>{ const v=seq(32,wv); GAPI.forEach((g,k)=>{ v[g]=fm===0?0:fm===1?wv(g-4):wv(15)+(wv(20)-wv(15))*(k+1)/5; }); const err=mean(GAPI.map(g=>Math.abs(v[g]-wv(g))))/mean(GAPI.map(wv)); return {v,err}; });
    // 4단계: 흔들림 400개
    const JIT=memo(j=>{ const r=rng(j?71:31); return seq(400,()=>Math.floor(expo(r,j?24:4))); });
    const jit=(j,bf)=>{ const a=JIT(j), late=a.filter(x=>x>bf).length/a.length; return {late,tot:20+40+bf}; };
    // 6단계
    const NV=[1,10,100,1000,10000];
    // 7단계
    const QM=[[["TCP 인사","steel"],["암호 인사","violet"],["요청과 답","acc"]],[["QUIC 인사 (암호 포함)","violet"],["요청과 답","acc"]],[["인사 + 요청과 답","acc"]]];
    // 8단계
    const DEF=[[3000,"대책 없음"],[0,"출발지 확인"],[180,"작게 답하기"]];
    return {id:"udp",title:"늦느니 빠지는 게 나아요",sub:"확인도 다시 보내기도 없는 UDP가 오히려 잘 맞는 곳이 있어요.",legend:EX,key:"UDP 지터 버퍼 멀티캐스트 QUIC HTTP/3 0-RTT DNS 증폭",
      init:()=>({step:0,pt:1,rt:60,md:0,lp:2,fm:1,jt:1,bf:40,dt:0,big:0,mc:0,nv:2,qm:0,rq:60,df:0}),
      goals:[["확인 없이 바로 보내기",0],["늦음과 빠짐 견주기",1],["빈칸 메우기",2],["모아 두었다 틀기",3],["DNS가 UDP를 쓰는 까닭",4],["여럿에게 한 번에",5],["UDP 위에 지은 QUIC",6],["주소를 속인 질문 막기",7]],
      hud:S=>{ const s=S.step; if(s===0) return [["머리말",(S.pt?8:20)+"바이트",0],["첫 자료 도착",ms(S.rt*(S.pt?.5:1.5)),1]];
        if(s===1){ const v=voice(S.lp,S.md); return [["제때 들림",v.good+" / 40",1],S.md?["다시 받은 조각",v.lost+"개",0]:["빠짐",v.lost+"개",0],["늦음",v.late+"개",0]]; }
        if(s===2) return [["빠진 조각","1개 (20ms)",0],["원래와 차이",Math.round(fill(S.fm).err*100)+"%",1]];
        if(s===3){ const j=jit(S.jt,S.bf); return [["늦어서 버림",pc1(j.late),1],["입에서 귀까지",j.tot+"ms",1]]; }
        if(s===4){ const n=S.dt?2:S.big?3:1; return [["왕복",n+"번",0],["답 받기까지",ms(n*30),1]]; }
        if(s===5) return [["보는 집",num(NV[S.nv])+"곳",0],["서버에서 나가는 양",mbps(5e6*(S.mc?1:NV[S.nv])),1]];
        if(s===6) return [["왕복",QM[S.qm].length+"번",0],["첫 답까지",ms(QM[S.qm].length*S.rq),1]];
        const d=DEF[S.df][0]; return [["불어난 배수",d?d/60+"배":"0배",1],["엉뚱한 곳에 간 양",d?num(d)+"바이트":"0바이트",1]]; },
      steps:[
        {n:"확인 없이",k:"직접 해보기",h:"편지를 부치고 돌아서요",
         b:`<p><b>UDP</b>는 주소와 문 번호만 적고 바로 보내요. 순서 번호도, 확인도, 다시 보내기도 없어요. 머리말도 8바이트로 짧아요.</p>`,
         c:S=>ctl(picks("방식","pt",["TCP","UDP"],S.pt)+GAP+range("왕복 시간","rt",S.rt,20,200,20,S.rt+"ms","20ms","200ms"))+`<p>${S.pt?`인사 없이 바로 보내서 <b>${ms(S.rt/2)}</b> 뒤에 닿아요. 잘 갔는지는 아무도 확인하지 않아요.`:`인사를 한 번 주고받은 뒤에 보내서 첫 자료가 <b>${ms(S.rt*1.5)}</b> 뒤에 닿아요.`}</p>`,
         r:`UDP 머리말은 문 번호 둘, 길이, 체크섬뿐이에요. 빠진 조각을 챙길지는 그 위의 앱이 정해요.`,
         scene:S=>{ const a=me(-290,50), y=you({}), y2={...y,y:y.y+50}, h=part("frameO","hd",0,-120,{w:(S.pt?8:20)*24,d:40,h:28,fs:11,parts:HD[S.pt]});
           return {B:[a,y2,h],L:[under(a,"나"),under(y2,"친구"),above(h,`${S.pt?"UDP":"TCP"} 머리말 ${S.pt?8:20}바이트`,{tone:"sun",dy:-48})],W:[{...link(a,y2),flow:go2(1.2)},...(S.pt?[]:[{...link(y2,a,{off:-26}),tone:"acc",flow:go2(1.2,"acc",1)}])]}; }},
        {n:"통화와 게임",k:"직접 해보기",h:"통화에서는 늦은 소리가 빠진 소리예요",legend:SIM,
         b:`<p>통화는 소리를 20ms마다 한 조각씩 보내요. 보낸 지 150ms 안에 닿지 않으면 이미 늦은 소리예요. 막대 40개가 소리 조각이에요.</p>`,
         c:S=>{ const v=voice(S.lp,S.md); return ctl(picks("방식","md",["UDP","TCP"],S.md)+GAP+range("잃어버리는 비율","lp",S.lp,0,4,1,LOSS[S.lp]+"%","0%","20%"))+`<p>${!v.lost?"잃어버린 조각이 없으면 둘 다 제때 들려요.":S.md?`빠진 조각을 다시 받는 동안 뒤 조각도 묶여 기다려요. 제때 못 쓴 소리가 <b>${40-v.good}개</b>예요.`:`빠진 조각 <b>${v.lost}개</b>만 비어요. 나머지 ${v.good}개는 제때 들려요.`}</p>`; },
         r:`게임도 같아요. 캐릭터 위치는 1초에 수십 번 새로 오니, 지난 위치를 다시 받을 까닭이 없어요.`,
         scene:S=>{ const v=voice(S.lp,S.md), a=me(-250,-140,{w:84,d:64,h:66}), y2=part("phone","you",250,-140,{w:50,d:28,h:92,icon:"chat"}), B=chart(seq(40,i=>v.st[i]==="lost"?40:18+50*Math.abs(Math.sin(i*.5))),{sp:14,w:11,d:30,id:"vc",y:70,lag:12,tone:i=>v.st[i]==="ok"?"acc":v.st[i]==="lost"?"bad":"sun"});
           return {B:[a,y2,...B],L:[above(a,"나",{tone:"mute"}),above(y2,"친구",{tone:"mute"}),lab("vl",-273,70,0,64,"처음"),lab("vr",273,70,0,64,"0.8초 뒤")],W:[{...link(a,y2),flow:go2(1.2,S.md?"acc":"sun")}]}; }},
        {n:"빈칸 메우기",k:"직접 해보기",h:"빠진 조각을 어떻게 채울까요?",legend:SIM,
         b:`<p>UDP는 빠진 조각을 다시 보내 주지 않아요. 그래서 통화 앱이 빈칸을 스스로 메워요. 점선이 원래 소리예요.</p>`,
         c:S=>{ const e=Math.round(fill(S.fm).err*100); return ctl(picks("빈칸 메우기","fm",["조용히 두기","앞 조각 되풀이","앞뒤 이어 붙이기"],S.fm))+`<p>${["빈칸이 뚝 끊긴 소리로 들려요.","바로 앞 소리를 한 번 더 틀어요. 빠르고 쉬워요.","앞뒤를 매끄럽게 이어요. 대신 뒤 조각을 기다려야 해서 조금 늦어져요."][S.fm]} 원래 소리와 차이는 <b>${e}%</b>예요.</p>`; },
         r:`여분을 미리 섞어 보내 빠진 조각을 되살리는 방법도 있어요. 그 원리는 ‘신호’ 앱의 오류 정정에서 다뤄요.`,
         scene:S=>{ const f=fill(S.fm), x0=-15.5*17, B=chart(f.v.map(v=>Math.max(3,v)),{x:x0,sp:17,w:13,d:34,id:"wv",lag:10,tone:i=>GAPI.includes(i)?["bad","sun","green"][S.fm]:"acc"}), G=GAPI.map(g=>({id:"gt"+g,x:x0+g*17-6.5,y:-17,z:0,w:13,d:34,h:wv(g),tone:"ghost"}));
           return {B:[...B,...G],L:[{id:"gl",x:x0+17.5*17,y:0,z:100,dy:-26,text:"빠진 조각",tone:S.fm?"sun":"bad"},lab("g0",x0,0,0,70,"소리 조각 8개")]}; }},
        {n:"모아 두기",k:"직접 해보기",h:"조금 늦게 틀면 덜 끊겨요",legend:SIM,
         b:`<p>조각마다 늦는 정도가 달라요. 받은 쪽이 조금 모아 두었다 틀면 늦게 온 조각도 쓸 수 있어요. 이걸 <b>지터 버퍼</b>라고 해요.</p>`,
         c:S=>{ const j=jit(S.jt,S.bf); return ctl(picks("길 상태","jt",["잔잔한 길","출렁이는 길"],S.jt)+GAP+range("모아 둘 시간","bf",S.bf,0,100,10,S.bf+"ms","0","100ms"))+`<p>늦어서 못 쓴 조각 <b>${pc1(j.late)}</b>, 말해서 들리기까지 <b>${j.tot}ms</b>예요. ${j.tot>150?"대화가 엇갈리기 시작해요.":j.late>.03?"소리가 자주 끊겨요.":"알맞아요."}</p>`; },
         r:`말하고 상대가 듣기까지 150ms 안쪽이면 대화가 자연스럽다고 봐요. 통화 앱은 길 상태를 보며 모아 둘 시간을 스스로 바꿔요.`,
         scene:S=>{ const a=JIT(S.jt), H=seq(12,k=>a.filter(x=>k<11?x>=k*10&&x<k*10+10:x>=110).length), B=chart(H,{sp:44,w:34,d:44,unit:.8,id:"hs",lag:20,tone:k=>k*10>=S.bf?"bad":"acc"}), xc=-5.5*44+S.bf/10*44-22;
           return {B:[...B,{id:"cut",x:xc-2,y:-30,z:0,w:4,d:60,h:150,tone:"sun"}],L:[{id:"cl",x:xc,y:-30,z:150,dy:-24,text:`${S.bf}ms까지 기다려요`,tone:"sun"},lab("h0",-242,0,0,44,"제때"),lab("h1",242,0,0,44,"110ms 넘게 늦음")]}; }},
        {n:"이름 묻기",k:"직접 해보기",h:"짧은 질문 하나는 UDP가 빨라요",legend:"리졸버까지 왕복 30ms로 계산했어요.",
         b:`<p>이름을 주소로 바꾸는 DNS는 질문도 답도 보통 한 패킷이에요. 인사를 주고받는 사이에 끝날 일이라 주로 <b>UDP</b>로 물어요.</p>`,
         c:S=>ctl(picks("방식","dt",["UDP","TCP"],S.dt)+GAP+picks("답의 크기","big",["작은 답","큰 답"],S.big))+`<p>${S.dt?`인사부터 하느라 <b>${ms(60)}</b> 걸려요. 질문이 많으면 연결을 이어 두고 써요.`:S.big?`답이 한 패킷에 안 들어가 ‘잘렸어요’ 표시만 와요. TCP로 다시 물어 <b>${ms(90)}</b> 걸려요.`:`질문 한 패킷, 답 한 패킷. <b>${ms(30)}</b>이면 끝나요.`}</p>`,
         r:`UDP로 보낸 질문이 사라지면 묻는 쪽이 잠시 뒤 다시 물어요. 요즘은 엿보지 못하게 DNS를 암호화된 연결로 묻기도 해요.`,
         scene:S=>{ const segs=S.dt?[["TCP 인사","steel"],["질문과 답","acc"]]:S.big?[["잘린 답","bad"],["TCP 인사","steel"],["질문과 답","acc"]]:[["질문과 답","acc"]], t=tl(segs,{x0:-180,y:140}), a=me(-260,-60), h=part("hub","rs",120,-60,{icon:"search",w:96,d:84,h:32});
           return {B:[a,h,...t.B],L:[under(a,"나"),under(h,"리졸버"),...t.L,lab("tt",t.end-40,140,14,84,"합계 "+ms(segs.length*30),"sun")],W:[{...link(a,h),flow:go2(1.2,S.dt?"acc":"sun",S.dt?2:1)},{...link(h,a,{off:-24}),tone:"acc",flow:go2(1.2,S.big&&!S.dt?"bad":"acc",1)}]}; }},
        {n:"한 번에",k:"직접 해보기",h:"같은 영상을 여러 집에 보내요",legend:"영상 하나를 5Mbps로 잡았어요.",
         b:`<p>TCP는 꼭 둘이서만 이어요. UDP는 연결이 없어서 라우터가 한 패킷을 복사해 여러 집에 나눠 줄 수 있어요. 이걸 <b>멀티캐스트</b>라고 해요.</p>`,
         c:S=>{ const n=NV[S.nv]; return ctl(picks("보내는 방법","mc",["한 집씩 따로","한 번에 (멀티캐스트)"],S.mc)+GAP+range("보는 집","nv",S.nv,0,4,1,num(n)+"곳","1","10,000"))+`<p>${S.mc?`서버는 한 번만 보내고 라우터가 복사해요. 몇 집이 봐도 서버에서는 <b>5Mbps</b>예요.`:`같은 영상을 <b>${num(n)}번</b> 따로 보내요. 서버에서 ${mbps(5e6*n)}가 나가요.`}</p>`; },
         r:`공개 인터넷에서는 거의 막혀 있어 통신사 IPTV처럼 한 망 안에서 주로 써요. 집 안에서 프린터를 찾을 때도 여럿에게 한 번에 물어요.`,
         scene:S=>{ const n=NV[S.nv], s=srv("srv",-290,0), g=gw("gw",-60,0), H=[0,1,2].map(i=>part("houseO","h"+i,230,(i-1)*140,{w:80,d:72,h:80,on:i<n?1:0})), many=!S.mc&&n>1;
           return {B:[s,g,...H],L:[under(s,"영상 서버"),under(g,"라우터"),...H.map((h,i)=>under(h,i===2&&n>3?`외 ${num(n-2)}집`:`집 ${i+1}`,{tone:i<n?"":"mute"})),lab("up",-175,0,0,-46,mbps(5e6*(S.mc?1:n)),many&&n>=100?"bad":"sun")],
             W:[{...link(s,g),tone:many?"thick":"road",flow:go2(1.4,many&&n>=100?"bad":"sun",S.mc?1:Math.min(6,n))},...H.map((h,i)=>({...link(g,h,{at:110}),flow:i<n?go2(1.4,"sun",1):null}))]}; }},
        {n:"QUIC",k:"직접 해보기",h:"UDP 위에 새로 지은 길",
         b:`<p><b>QUIC</b>은 UDP 위에 순서, 다시 보내기, 암호를 새로 얹었어요. 중간 기계들이 아는 UDP에 실어 길을 잘 지나가요.</p>`,
         c:S=>{ const n=QM[S.qm].length; return ctl(picks("방식","qm",["TCP+TLS","QUIC","QUIC 다시"],S.qm)+GAP+range("왕복 시간","rq",S.rq,20,200,20,S.rq+"ms","20ms","200ms"))+`<p>${["연결 인사와 암호 인사를 따로 해요.","두 인사를 한 번에 해요.","전에 받은 열쇠로 첫 패킷에 요청을 실어요."][S.qm]} 첫 답까지 <b>${ms(n*S.rq)}</b>예요.</p>`; },
         r:`HTTP/3가 QUIC 위에서 돌아요. 첫 패킷의 요청은 다시 보내져도 괜찮은 것만 실어요.`,
         scene:S=>{ const t=tl(QM[S.qm],{x0:-210,y:140,w:150}), a=me(-250,-70), v=srv("srv",230,-70);
           return {B:[a,v,...t.B],L:[under(a,"나"),under(v,"웹"),...t.L,lab("tt",t.end-40,140,14,84,"합계 "+ms(QM[S.qm].length*S.rq),"sun")],W:[{...link(a,v),flow:go2(1.2,"sun",QM[S.qm].length)}]}; }},
        {n:"속인 주소",k:"직접 해보기",h:"보낸 사람을 확인하지 않는 빈틈",legend:EX,
         b:`<p>UDP에는 인사가 없어서 받은 쪽은 출발지 주소가 진짜인지 몰라요. 남의 주소가 적힌 작은 질문에 큰 답을 하면, 엉뚱한 곳에 답이 쏟아져요.</p>`,
         c:S=>ctl(picks("막는 방법","df",DEF.map(d=>d[1]),S.df))+`<p>${["질문 60바이트가 답 3,000바이트, <b>50배</b>로 불어나 엉뚱한 곳에 쏟아져요.","통신사가 자기 고객 주소가 아닌 출발지를 내보내지 않아요. 속인 질문은 <b>떠나지도 못해요.</b>","처음 보는 상대에게는 작게만 답해요. QUIC도 주소를 확인하기 전에는 받은 양의 <b>3배</b>까지만 보내요."][S.df]}</p>`,
         r:`DNS 서버는 같은 곳에 답하는 횟수도 제한해요. 이런 일은 통신사와 서버 운영자가 함께 막아야 해요.`,
         scene:S=>{ const d=DEF[S.df][0], q=part("laptop","q",-290,-120,{w:84,d:64,h:66,ui:"err"}), w=part("wallO","fw",-120,-120,{w:100,d:30,h:90,open:S.df===1?0:1}), dns=part("hub","dns",40,40,{icon:"search",w:96,d:84,h:32,st:d>1000?"busy":"ok"}), v=part("houseO","vic",260,120,{w:84,d:76,h:84});
           return {B:[q,w,dns,v],L:[above(q,"주소를 속인 질문",{tone:"bad"}),under(w,"통신사 확인",{tone:S.df===1?"sun":"mute"}),under(dns,"DNS 서버"),under(v,`엉뚱한 집 · ${num(d)}바이트`,{tone:d>1000?"bad":"mute"})],
             W:[{...link(q,w),flow:go2(1.6,"bad",1)},{...link(w,dns,{turn:"x"}),flow:S.df===1?null:go2(1.6,"bad",1)},{...link(dns,v,{turn:"x"}),tone:d>1000?"thick":"road",flow:d?go2(1.2,d>1000?"bad":"sun",d>1000?6:1):null}]}; }}
      ]};
  })();

  /* ───────── CONGEST: 막히면 물러나기 ───────── */
  const cong=(()=>{
    // 1단계: 한 박자에 10개 내보내는 라우터, 줄 30칸
    const over=memo(rate=>{ const r=rng(11+rate); let q=0, drop=0, out=0; const Q=[], D=[]; for(let t=0;t<100;t++){ q+=poisson(r,rate); if(q>30){ drop+=q-30; q=30; } const s=Math.min(q,10); q-=s; out+=s; Q.push(q); D.push(drop); } return {Q,D,out}; });
    const at=S=>{ const o=over(S.rate), t=Math.max(1,S.t); return {q:o.Q[t-1],drop:o.D[t-1],avg:mean(o.Q.slice(0,t)),Q:o.Q.slice(0,t)}; };
    // 2단계: 느린 시작
    const FS=[[15e3,"15KB"],[1e5,"100KB"],[1e6,"1MB"],[1e7,"10MB"]];
    const slow=k=>{ const n=Math.ceil(FS[k][0]/1460), w=[]; let c=10, got=0; while(got<n){ w.push(Math.min(c,n-got)); got+=c; c*=2; } return {n,w}; };
    // 3단계: 문턱과 톱니
    const reno=memo((cap,lt)=>{ let w=1, ss=1e9; const o=[]; for(let i=0;i<40;i++){ const loss=w>cap; o.push({w,loss,ph:w<ss?"ss":"ca"}); if(loss){ ss=Math.max(2,Math.floor(w/2)); w=lt?1:ss; } else w=w<ss?Math.min(w*2,ss):w+1; } return {o,lost:o.filter(x=>x.loss).length,use:mean(o.map(x=>Math.min(x.w,cap)))/cap}; });
    // 4단계: 두 흐름이 40칸을 나눠 써요
    const fair=memo(slowB=>{ let a=30, b=2; const A=[], B=[]; for(let i=0;i<40;i++){ A.push(a); B.push(b); if(a+b>40){ a=Math.floor(a/2); b=Math.floor(b/2); } else { a++; if(!slowB||i%2) b++; } } const s=(x,y)=>mean(x.slice(20))/(mean(x.slice(20))+mean(y.slice(20))); return {A,B,sa:s(A,B),sb:s(B,A)}; });
    // 5단계: 20Mbps 선의 줄
    const BQ=[10,50,100,300,1000], qd=k=>BQ[k]*1500*8/20e6*1000, ping=S=>20+(S.dl===1?qd(S.bq):S.dl===2?Math.min(5,qd(S.bq)):0);
    // 6단계
    const WN=[[65536,"64KB"],[262144,"256KB"],[1048576,"1MB"],[4194304,"4MB"],[16777216,"16MB"]], RR=[10,50,100,200,300];
    const lim=S=>{ const w=WN[S.wn][0], r=RR[S.rr]/1000, raw=w*8/r; return {thr:Math.min(1e9,raw),bdp:1e9*r/8,fill:Math.min(1,raw/1e9)}; };
    // 7단계: 10Mbps, 기본 왕복 120ms(창 100개), 줄 100칸. 패킷 하나가 줄에서 1.2ms
    const NW=["잃어버림","표시(ECN)","빠르기 재기(BBR)"];
    const newer=memo(k=>{ const BDP=100, BQ=100, Q=[]; let w=150, lost=0, use=0; for(let i=0;i<300;i++){ let q;
        if(k===2){ const g=[1.25,.75,1,1,1,1,1,1][i%8]; w=g*BDP; q=Math.max(0,w-BDP); }
        else { q=Math.max(0,w-BDP); if(k===0&&q>BQ){ lost+=q-BQ; q=BQ; w=Math.floor(w/2); } else if(k===1&&q>5) w=Math.floor(w/2); else w++; }
        Q.push(q); use+=Math.min(w,BDP)/BDP; }
      return {Q,lost,use:use/300,avg:mean(Q)*1.2}; });
    return {id:"congestion",title:"막히면 물러나기",sub:"모두가 쓰는 길이 막히지 않도록 TCP가 스스로 속도를 조절해요.",legend:SIM,key:"혼잡 제어 느린 시작 AIMD 공평성 버퍼블로트 대역폭 지연 곱 BBR ECN",
      init:()=>({step:0,rate:9,t:100,fs:1,cap2:32,lt:0,sb:0,bq:3,dl:1,wn:0,rr:2,nw:0}),
      acts:{ov:S=>{ if(S.t>=100) S.t=0; S.t=Math.min(100,S.t+2); return S.t<100; }},
      goals:[["넘치는 줄",0],["느린 시작",1],["문턱과 톱니",2],["공평하게 나누기",3],["너무 큰 줄",4],["창 ÷ 왕복 = 최고 속도",5],["잃기 전에 알아채기",6]],
      hud:S=>{ const s=S.step; if(s===0){ const a=at(S); return [["박자",S.t+"번째",0],["줄",a.q+"개",1],["버림",a.drop+"개",1]]; }
        if(s===1){ const o=slow(S.fs); return [["조각",num(o.n)+"개",0],["왕복",o.w.length+"번",1],["걸린 시간",ms(o.w.length*50),1]]; }
        if(s===2){ const o=reno(S.cap2,S.lt); return [["잃은 횟수",o.lost+"번",0],["평균 쓴 비율",pct(o.use),1]]; }
        if(s===3){ const f=fair(S.sb); return [["A가 쓴 몫",pct(f.sa),1],["B가 쓴 몫",pct(f.sb),1]]; }
        if(s===4) return [["줄 크기",num(BQ[S.bq])+"개",0],["가득 찬 줄",ms(qd(S.bq)),0],["게임 핑",ms(ping(S)),1]];
        if(s===5){ const l=lim(S); return [["최고 빠르기",mbps(l.thr),1],["1Gbps에 필요한 창",bytes(l.bdp),0]]; }
        const o=newer(S.nw); return [["줄 기다림",ms(o.avg),1],["잃음",num(o.lost)+"개",0],["길 쓰는 비율",pct(o.use),0]]; },
      steps:[
        {n:"넘치는 줄",k:"직접 해보기",h:"들어오는 게 나가는 것보다 많으면",
         b:`<p>라우터는 한 박자에 10개씩 내보내요. 더 많이 오면 <b>줄</b>(버퍼)에 세워 두고, 줄이 30칸을 넘으면 버려요. 이런 상태가 <b>혼잡</b>이에요.</p>`,
         c:S=>{ const a=at(S), o=over(S.rate), dr=o.D[99], av=mean(o.Q); return ctl(range("한 박자에 들어오는 양","rate",S.rate,6,16,1,"평균 "+S.rate+"개","6개","16개")+GAP+playBtn("ov","100박자 흘려 보기",70))+`<p>${S.t<100?`${S.t}박자째, 줄에 ${a.q}개가 서 있어요.`:dr?`줄이 넘쳐서 100박자 동안 <b>${num(dr)}개</b>를 버렸어요. 보내는 쪽이 줄이지 않으면 계속 버려요.`:av<3?"내보내는 양보다 적게 와서 줄이 금방 비어요.":`가끔 몰릴 때 줄이 길어져요. 평균 <b>${num1(av)}개</b>가 기다려요.`}</p>`; },
         r:`버려진 패킷은 결국 다시 보내야 해서 길을 또 채워요. 그래서 보내는 쪽이 스스로 물러나야 해요.`,
         scene:S=>{ const a=at(S), U=[0,1,2].map(i=>part("laptop","u"+i,-310,(i-1)*130,{w:74,d:56,h:58})), g=gw("gw",-120,0,{st:a.drop&&S.rate>10?"bad":"ok"}), b=part("bucket","q",40,0,{n:Math.round(a.q/3),max:10,w:84,d:84,h:100}), v=srv("srv",260,0), m=part("monitor","mon",250,-175,{w:120,d:50,h:96,data:a.Q.slice(-30).map(x=>x/30),st:a.q>20?"bad":a.q>8?"busy":"ok"}), nd=Math.min(5,Math.ceil(a.drop/25)), D=seq(nd,i=>part("pack","dp"+i,10+i*28,120,{w:24,d:22,h:18,m:"bad"}));
           return {B:[...U,g,b,v,m,...D],L:[under(g,"라우터"),above(b,`줄 ${a.q} / 30`,{tone:a.q>20?"bad":"sun"}),under(v,"받는 쪽"),...(nd?[under(D[0],`버림 ${num(a.drop)}개`,{tone:"bad",x:40+(nd-1)*14,y:120})]:[])],
             W:[...U.map(u=>({...link(u,g,{at:-200}),flow:go2(1.3,"sun",Math.max(1,Math.round(S.rate/4)))})),{...link(g,b),flow:go2(1.1,"sun",2)},{...link(b,v),flow:go2(1.1,"acc",2)}]}; }},
        {n:"느린 시작",k:"직접 해보기",h:"처음엔 조금, 확인이 오면 두 배로",legend:"왕복 50ms, 한 조각 1,460바이트로 계산했어요.",
         b:`<p>새 연결은 길이 얼마나 넓은지 몰라요. 그래서 10조각만 보내고, 확인이 올 때마다 늘려 왕복마다 <b>두 배</b>로 키워요. 이름은 <b>느린 시작</b>이지만 빠르게 늘어요.</p>`,
         c:S=>{ const o=slow(S.fs), k=o.w.length; return ctl(picks("받을 파일","fs",FS.map(f=>f[1]),S.fs))+`<p>조각 ${num(o.n)}개를 왕복 <b>${k}번</b>에 받아요. ${ms(k*50)} 걸려요.${k<=3?" 작은 파일은 속도를 다 올리기도 전에 끝나요.":" 파일이 100배 커도 왕복은 몇 번만 늘어요."}</p>`; },
         r:`처음 10조각은 요즘 운영체제가 흔히 쓰는 값이에요. 웹의 작은 파일은 대부분 이 단계에서 끝나서, 왕복 횟수가 속도를 좌우해요.`,
         scene:S=>{ const o=slow(S.fs), mx=Math.max(...o.w), B=chart(o.w,{sp:56,w:40,d:56,unit:190/mx,id:"ss",lag:60,tone:i=>i===o.w.length-1?"sun":"acc"});
           return {B,L:[above(B[0],num(o.w[0])+"조각",{tone:"mute"}),...(o.w.length>1?[above(B.at(-1),num(o.w.at(-1))+"조각",{tone:"sun"})]:[]),{id:"sx",x:0,y:0,z:0,dy:60,text:"왕복 한 번에 막대 하나",tone:"mute"}],V:[[-280,0,0],[280,0,200]]}; }},
        {n:"반으로 줄이기",k:"직접 해보기",h:"잃으면 문턱을 낮추고 다시 늘려요",legend:"1조각에서 시작하는 단순한 모형으로 계산했어요.",
         b:`<p>‘잃어버려도 다시 보내기’의 톱니에 느린 시작을 더해요. 잃으면 그때 양의 반을 <b>문턱</b>으로 적고, 문턱까지는 두 배씩, 넘으면 1씩 늘려요.</p>`,
         c:S=>{ const o=reno(S.cap2,S.lt); return ctl(picks("잃은 걸 알아챈 방법","lt",["같은 확인이 3번","시간 초과"],S.lt)+GAP+range("길이 받아 주는 양","cap2",S.cap2,16,48,8,S.cap2+"조각","좁게","넓게"))+`<p>${S.lt?"확인이 아예 끊겨 크게 막혔다고 봐요. 1조각부터 다시 느린 시작을 해요.":"뒤 조각은 잘 오니 조금 막혔다고 봐요. 문턱까지만 줄여요."} 길을 평균 <b>${pct(o.use)}</b> 썼어요.</p>`; },
         r:`같은 확인을 보고 바로 다시 보내는 걸 빠른 재전송이라고 해요. 리눅스 기본 방식(CUBIC)은 곡선을 그리며 늘려요.`,
         scene:S=>{ const o=reno(S.cap2,S.lt), u=180/48, x0=-19.5*14, B=chart(o.o.map(x=>x.w),{x:x0,sp:14,w:11,d:40,unit:u,id:"rn",lag:15,tone:i=>o.o[i].loss?"bad":o.o[i].ph==="ss"?"sun":"acc"}), z=S.cap2*u, e=x0+39*14+10;
           return {B,L:[lab("cp",e+60,-24,z,0,"길의 한도","sun"),lab("r0",x0,0,0,40,"처음"),lab("r1",e-10,0,0,40,"왕복 40번")],W:[{p:[[x0-10,-24,z],[e,-24,z]],tone:"sun",over:1}],V:[[x0,0,200],[e+120,0,0]]}; }},
        {n:"공평하게",k:"직접 해보기",h:"둘이 같은 길을 나눠 쓰면",
         b:`<p>두 흐름 A, B가 40칸짜리 길을 함께 써요. 둘 다 왕복마다 1씩 늘리고, 넘치면 둘 다 반으로 줄여요. 반으로 줄일 때마다 <b>차이도 반</b>이 돼요.</p>`,
         c:S=>{ const f=fair(S.sb); return ctl(picks("B의 왕복 시간","sb",["A와 같음","A의 2배"],S.sb))+`<p>${S.sb?`B는 확인이 늦게 와서 절반 빠르기로만 늘어요. 뒤쪽 20번 동안 B는 <b>${pct(f.sb)}</b>만 썼어요.`:`처음엔 A가 30, B가 2였는데 점점 비슷해져요. 뒤쪽 20번 동안 A <b>${pct(f.sa)}</b>, B <b>${pct(f.sb)}</b>를 썼어요.`}</p>`; },
         r:`왕복이 긴 흐름이 손해를 보는 건 실제 TCP의 알려진 약점이에요. 라우터가 흐름마다 줄을 따로 세워 고르게 내보내기도 해요.`,
         scene:S=>{ const f=fair(S.sb), x0=-19.5*14, A=chart(f.A,{x:x0,y:-70,sp:14,w:11,d:30,unit:4.5,id:"fa",lag:12,tone:()=>"acc"}), B=chart(f.B,{x:x0,y:70,sp:14,w:11,d:30,unit:4.5,id:"fb",lag:12,tone:()=>"sun"}), e=x0+39*14;
           return {B:[...A,...B],L:[lab("la",e+70,-70,0,-10,"A "+pct(f.sa),"acc"),lab("lb",e+70,70,0,-10,"B "+pct(f.sb),"sun"),lab("l0",x0,70,0,40,"처음")]}; }},
        {n:"너무 큰 줄",k:"직접 해보기",h:"줄이 길면 모두가 기다려요",
         b:`<p>줄을 아주 길게 만든 라우터가 많아요. 큰 다운로드가 줄을 꽉 채우면 뒤에 선 작은 패킷까지 오래 기다려요. 이걸 <b>버퍼블로트</b>라고 해요.</p>`,
         c:S=>ctl(range("라우터 줄 크기","bq",S.bq,0,4,1,num(BQ[S.bq])+"개","10개","1,000개")+GAP+picks("집 안 상황","dl",["게임만","다운로드 중","줄 관리 켬"],S.dl))+`<p>${S.dl===0?"줄이 비어 있어 게임 핑은 20ms예요.":S.dl===1?`다운로드가 줄을 가득 채워요. 게임 패킷도 그 뒤에 서서 핑이 <b>${ms(ping(S))}</b>가 돼요.`:`줄이 5ms보다 오래 머물면 라우터가 일찍 버려요. 다운로드가 물러나 핑이 <b>${ms(ping(S))}</b>예요.`}</p>`,
         r:`‘줄 관리’는 CoDel 같은 방식이에요. 리눅스와 여러 공유기에 들어 있어요.`,
         scene:S=>{ const n=S.dl===0?0:S.dl===2?1:[2,4,5,7,9][S.bq], net=part("globe","net",-300,0,{w:80,d:80,h:104}), bt=part("belt","qb",-60,0,{w:250,d:60}), g=gw("gw",150,0,{st:S.dl===1&&S.bq>=3?"busy":"ok"}), ph=part("phone","game",310,-100,{w:44,d:26,h:80,icon:"play",st:ping(S)>150?"bad":"ok"}), lp=part("laptop","dl",300,110,{w:80,d:60,h:62,ui:S.dl?"wait":"blank"});
           const P=seq(n,i=>part("pack","qp"+i,-170+i*26,0,{w:22,d:34,h:22,z:34,m:"card"})), gp=part("pack","gpk",-170+n*26,0,{w:22,d:34,h:22,z:34,m:"acc"});
           return {B:[net,bt,...P,gp,g,ph,lp],L:[under(net,"인터넷"),under(bt,`라우터의 줄 ${num(BQ[S.bq])}칸`),above(ph,`핑 ${ms(ping(S))}`,{tone:ping(S)>150?"bad":"sun"}),under(lp,"다운로드",{tone:S.dl?"":"mute"})],
             W:[{...link(net,bt),flow:go2(1.4)},{...link(bt,g),flow:go2(1.4)},{...link(g,ph,{at:240}),flow:go2(1.4,"acc",1)},{...link(g,lp,{at:240}),flow:S.dl?go2(1.4):null}]}; }},
        {n:"빠르기 한계",k:"직접 해보기",h:"창 ÷ 왕복 시간 = 최고 속도",legend:"1Gbps 선으로 계산했어요.",
         b:`<p>확인이 오기 전까지 길 위에 띄워 둘 수 있는 양이 <b>창</b>이에요. 그래서 빠르기는 <b>창 ÷ 왕복 시간</b>을 넘지 못해요. 먼 곳일수록 창이 커야 해요.</p>`,
         c:S=>{ const l=lim(S); return ctl(range("창 크기","wn",S.wn,0,4,1,WN[S.wn][1],"64KB","16MB")+range("왕복 시간","rr",S.rr,0,4,1,RR[S.rr]+"ms","10ms","300ms"))+`<p>최고 <b>${mbps(l.thr)}</b>예요. ${l.fill>=1?"1Gbps 선을 꽉 채워요.":`1Gbps를 채우려면 창이 ${bytes(l.bdp)}는 돼야 해요.`}</p>`; },
         r:`선 빠르기 × 왕복 시간을 ‘대역폭·지연 곱’이라고 해요. 옛 TCP는 창을 64KB까지만 적을 수 있어서, 창을 키워 읽는 약속을 더했어요.`,
         scene:S=>{ const l=lim(S), k=Math.round(l.fill*10), v=srv("srv",-300,0), a=me(300,0), P=seq(10,i=>part("pack","fl"+i,-185+i*41,0,{w:30,d:30,h:24,m:i<k?"sun":"off"}));
           return {B:[v,a,...P],L:[under(v,"서버"),under(a,"나"),{id:"fll",x:0,y:0,z:24,dy:-34,text:`길 위에 뜬 양 ${pct(l.fill)}`,tone:"sun"},lab("rtt",0,0,0,50,`왕복 ${RR[S.rr]}ms`)],W:[{...link(v,a),flow:k?go2(1.6,"sun",Math.max(1,Math.round(k/2))):null}]}; }},
        {n:"새 방식",k:"직접 해보기",h:"잃기 전에 알아채기",legend:"아주 단순하게 만든 모형으로 계산했어요.",
         b:`<p>잃어버림을 신호로 쓰면 줄이 꽉 찬 뒤에야 물러나요. 그래서 줄이 차기 전에 알아채는 방법들이 나왔어요. 화면은 왕복마다 줄 길이예요.</p>`,
         c:S=>{ const o=newer(S.nw); return ctl(picks("물러나는 신호","nw",NW,S.nw))+`<p>${["줄이 꽉 찰 때까지 늘리다 잃고서야 줄여요.","줄이 조금만 차도 라우터가 버리는 대신 표시를 달아요. 잃는 건 없지만, 반으로 줄일 때 길이 잠깐 비어요.","가장 빠른 빠르기와 가장 짧은 왕복을 재서 딱 그만큼 보내요. 가끔 조금 더 보내 넓어졌는지 살펴요."][S.nw]} 줄에서 평균 <b>${ms(o.avg)}</b> 기다리고, 길을 ${pct(o.use)} 써요.</p>`; },
         r:`BBR은 구글이 만들어 자기 서비스에 쓰고 있어요. 다른 방식과 섞일 때 공평하게 나누도록 계속 고쳐지고 있어요.`,
         scene:S=>{ const o=newer(S.nw), m=part("monitor","mon",-190,-40,{w:200,d:60,h:150,data:o.Q.slice(-60).map(q=>q/100),st:o.avg>30?"bad":"ok"}), A=[0,1,2].map(k=>newer(k).avg), B=A.map((v,k)=>part("bar","nb"+k,60+k*120,40,{w:70,d:60,h:Math.max(4,v*3),m:k===S.nw?"sun":"steel",grow:1,delay:k*60}));
           return {B:[m,...B],L:[under(m,"줄 길이 (왕복마다)"),...B.map((b,k)=>above(b,ms(A[k]),{tone:k===S.nw?"sun":"mute"})),...B.map((b,k)=>under(b,["잃음","표시","BBR"][k],{tone:k===S.nw?"":"mute"}))]}; }}
      ]};
  })();

  return [layer,udp,cong];
})();
