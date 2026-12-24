"use strict";
/* ═════════ 4장 세계를 잇는 길: route 잇기, BGP, CABLE, MOBILE_ ═════════ */

{ // ───── 길을 찾아가는 패킷: 길값 계산, 나눠 싣기, 모아 적기
  const R=KEEP["route"], NODES=[[-175,145],[-94,69],[14,-50],[-138,-162],[-58,-250],[110,-186]], NAME=["나","1","2","3","4","웹"];
  const edges=w=>[[0,1,2],[1,2,5],[2,5,w],[1,3,4],[3,4,4],[4,5,3]], PA=[0,1,2,5], PB=[0,1,3,4,5];
  const cost=(E,p)=>p.slice(1).reduce((s,b,i)=>s+E.find(e=>(e[0]===p[i]&&e[1]===b)||(e[1]===p[i]&&e[0]===b))[2],0);
  // 다익스트라: 값이 가장 작은 길을 찾아요
  const dijk=E=>{ const d=NODES.map(()=>Infinity), pv=NODES.map(()=>-1), done=new Set(); d[0]=0;
    while(done.size<NODES.length){ let u=-1; d.forEach((v,i)=>{ if(!done.has(i)&&(u<0||v<d[u])) u=i; }); done.add(u); for(const [a,b,c] of E){ const v=a===u?b:b===u?a:-1; if(v>=0&&d[u]+c<d[v]){ d[v]=d[u]+c; pv[v]=u; } } }
    const p=[5]; while(p[0]) p.unshift(pv[p[0]]); return {p,c:d[5]}; };
  const node=(i,on)=>({...CYL,id:"r"+i,x:NODES[i][0]-36,y:NODES[i][1]-36,z:0,w:72,d:72,h:40,tone:on?"acc":"",face:NAME[i]});
  const onP=(p,a,b)=>p.some((v,i)=>i&&((p[i-1]===a&&v===b)||(p[i-1]===b&&v===a)));
  // 길 위의 선: 나 → 웹 쪽으로 짐이 흘러요
  const wires=(E,paths,tone="sun")=>E.map(([a,b])=>{ const p=paths.find(q=>onP(q,a,b)); if(!p) return {from:"r"+a,to:"r"+b,tone:"mute"}; const f=p.indexOf(a)<p.indexOf(b); return {from:"r"+(f?a:b),to:"r"+(f?b:a),tone:"acc",flow:go2(1.3,tone,2)}; });
  const mid=(k,[a,b],text,tone)=>{ const t=a===4?.64:.5; return {id:"c"+k,x:NODES[a][0]+(NODES[b][0]-NODES[a][0])*t,y:NODES[a][1]+(NODES[b][1]-NODES[a][1])*t,z:40,dy:0,text,tone}; };
  const bar=(id,x,y,v,m)=>part("bar",id,x,y,{w:46,d:46,h:Math.max(4,v),m,grow:1});
  // 나눠 싣기: 연결마다 주소와 문 번호로 해시를 만들어 길을 골라요
  const sideOf=i=>hash(`192.168.0.10:${49152+i*7}>203.0.113.5:443`)%2;
  const split=n=>{ const a=seq(n,sideOf); return [a.filter(v=>!v).length,a.filter(v=>v).length]; };
  // 패킷마다 번갈아 보내면: 1ms 간격으로 20개, 3·4를 거치는 길은 3ms 더 붐벼요
  const ARR=seq(20,i=>i+13+(i%2?3:0)), LATE=ARR.filter((t,i)=>ARR.slice(i+1).some(u=>u<t)).length;
  // 모아 적기: 192.0.2.0/24를 /27 여덟 칸으로. 가장 길게 맞는 규칙을 이용해 가장 적은 줄을 찾아요
  const EXN=["가","나"], agg=m=>{ const ex=seq(8,i=>m>>i&1), go=(lo,sz,inh)=>{ if(sz===1) return ex[lo]===inh?[]:[[lo,1,ex[lo]]]; const h=sz/2; let best=[...go(lo,h,inh),...go(lo+h,h,inh)]; for(const e of [0,1]) if(e!==inh){ const c=[[lo,sz,e],...go(lo,h,e),...go(lo+h,h,e)]; if(c.length<best.length) best=c; } return best; }; return go(0,8,-1); };
  const PRE=[0,240,170], plen=sz=>27-Math.log2(sz);
  const c0=R.changed; R.changed=(S,k)=>{ c0(S,k); if(k==="flip") S.mask^=1<<S.flip; if(k==="pre") S.mask=PRE[S.pre]; };
  more(R,{init:{w:9,em:1,nc:6,mask:240,flip:0,pre:1},
    goals:[["가장 값이 작은 길 계산하기",0],["값이 같은 두 길에 나눠 싣기",1],["경로를 모아 적어 표 줄이기",2]],
    steps:[
    {n:"길값",k:"직접 해보기",h:"선마다 값을 매겨 가장 싼 길을 골라요",legend:SIM,
     b:`<p>한 회사의 라우터들은 서로 “이 선은 몇 ms예요”라고 알려요. 그러면 모두 같은 지도를 갖고, 각자 <b>값의 합이 가장 작은 길</b>을 계산해요.</p>`,
     c:S=>{ const E=edges(S.w), a=cost(E,PA), b=cost(E,PB); return ctl(range("2와 웹 사이 선의 값","w",S.w,1,20,1,S.w+"ms","1ms","20ms"))+`<p>2를 거치면 ${a}ms, 3·4를 거치면 ${b}ms예요. ${a<b?"<b>2를 거치는 길</b>이 더 싸요.":a>b?"이번에는 <b>3·4를 거치는 길</b>이 더 싸요. 라우터가 많아도 합이 작으면 이겨요.":"<b>두 길의 값이 같아요.</b> 다음 단계에서 이어 봐요."}</p>`; },
     r:`OSPF 같은 방식이 이렇게 한 회사나 통신사 안의 길을 정해요. 회사와 회사 사이는 다음 레슨의 BGP가 맡아요.`,
     hud:S=>{ const E=edges(S.w), r=dijk(E); return [["고른 길",r.p.map(i=>NAME[i]).join("→"),1],["값의 합",r.c+"ms",1]]; },
     scene:S=>{ const E=edges(S.w), r=dijk(E), a=cost(E,PA), b=cost(E,PB); return {B:[...NODES.map((_,i)=>node(i,r.p.includes(i))),bar("pa",260,190,a*4,a<=b?"sun":"steel"),bar("pb",350,100,b*4,b<=a?"sun":"steel")],
       L:E.map((e,k)=>mid(k,e,e[2]+"ms",onP(r.p,e[0],e[1])?"sun":"mute")).concat([{id:"la",x:260,y:190,z:a*4,dy:-24,text:"2 거침 "+a+"ms",tone:a<=b?"sun":"mute"},{id:"lb",x:350,y:100,z:0,dy:40,text:"3·4 거침 "+b+"ms",tone:b<=a?"sun":"mute"}]),
       W:wires(E,[r.p])}; }},
    {n:"나눠 싣기",k:"직접 해보기",h:"값이 같은 두 길을 함께 써요",legend:SIM,
     b:`<p>두 길이 똑같이 13ms면 둘 다 써요. 그런데 <b>어떻게</b> 나눌까요? 3·4를 거치는 길이 조금 붐벼서 3ms 더 걸린다고 해요.</p>`,
     c:S=>{ const [a,b]=split(S.nc); return ctl(picks("나누는 방법","em",["패킷마다 번갈아","연결마다 한 길"],S.em)+(S.em?range("연결 수","nc",S.nc,1,16,1,S.nc+"개","1개","16개"):""))+`<p>${S.em?`주소와 문 번호로 만든 <b>해시</b>로 길을 정해요. 2 쪽 ${a}개, 3·4 쪽 ${b}개예요. 한 연결은 늘 같은 길이라 순서가 지켜져요.`:`딱 반반이지만, 한 연결의 패킷 20개 가운데 <b>${LATE}개</b>가 뒤에 보낸 것보다 늦게 와요. 받는 쪽은 잃어버린 줄 알고 속도를 줄여요.`}</p>`; },
     r:`이걸 ECMP라고 해요. 연결 수가 많으면 해시로 나눠도 거의 반반이 돼요.`,
     hud:S=>{ const [a,b]=S.em?split(S.nc):[10,10]; return [["2 쪽",a+(S.em?"개 연결":"개 패킷"),0],["3·4 쪽",b+(S.em?"개 연결":"개 패킷"),0],["순서 바뀜",S.em?"0개":LATE+"개",1]]; },
     scene:S=>{ const E=edges(6), [a,b]=S.em?split(S.nc):[10,10], k=S.em?100/Math.max(1,S.nc):5; return {B:[...NODES.map((_,i)=>node(i,true)),bar("pa",260,190,a*k,"sun"),bar("pb",350,100,b*k,"sun")],
       L:E.map((e,i)=>mid(i,e,e[2]+(i===4?"+3":"")+"ms","mute")).concat([{id:"la",x:260,y:190,z:a*k,dy:-24,text:"2 쪽 "+a+"개",tone:"sun"},{id:"lb",x:350,y:100,z:0,dy:40,text:"3·4 쪽 "+b+"개",tone:"sun"}]),
       W:wires(E,[PA,PB],S.em?"sun":"bad")}; }},
    {n:"모아 적기",k:"직접 해보기",h:"같은 쪽으로 가는 길은 한 줄로",legend:SIM,
     b:`<p>192.0.2.0/24를 여덟 칸(/27)으로 나눴어요. 칸을 눌러 출구를 바꿔 보세요. <b>가장 길게 맞는 줄</b>이 이기니까, 큰 줄 하나에 예외만 적어도 돼요.</p>`,
     c:S=>{ const t=agg(S.mask); return ctl(picks("미리 정한 모양","pre",["모두 가","반반","섞임"],S.pre))+`<p>그냥 적으면 8줄, 모아 적으면 <b>${t.length}줄</b>이에요. ${t.length===1?"한 줄이면 끝나요.":t.some(e=>e[1]===8)&&t.length>1?"큰 줄 하나와 예외 몇 줄로 줄였어요.":"덩어리마다 한 줄씩 적었어요."}</p>`; },
     r:`인터넷 한가운데 라우터의 표는 IPv4만 100만 줄 안팎이에요. 모아 적을수록 표가 작아지고 찾기도 빨라져요.`,
     hud:S=>[["그냥 적으면","8줄",0],["모아 적으면",agg(S.mask).length+"줄",1]],
     scene:S=>{ const t=agg(S.mask), X=i=>-245+i*70, B=seq(8,i=>({id:"blk"+i,x:X(i)-31,y:-120,z:0,w:62,d:60,h:16,top:"."+i*32,ts:17,tone:(S.mask>>i&1?"sun":"acc"),hit:["flip",i]})), lv={}; t.sort((a,b)=>b[1]-a[1]);
       const E=t.map(([lo,sz,e],j)=>{ const L=plen(sz), r=(lv[L]=(lv[L]||0)+1); return {id:"ag"+lo+"_"+L,x:X(lo)-31,y:-20+(L-24)*62,z:0,w:X(lo+sz-1)-X(lo)+62,d:44,h:10,top:sz>=2?`/${L} ${EXN[e]}`:EXN[e],ts:17,tone:e?"sun thin":"acc thin",delay:j*40}; });
       return {B:[...B,...E],L:[{id:"lt",x:X(0)-60,y:-90,z:16,dy:-30,text:"192.0.2.0/24",tone:"mute"},{id:"lr",x:X(7)+60,y:60,z:0,dy:34,text:`모아 적은 표 ${t.length}줄`,tone:"sun"}]}; }}
  ]});
}

const BGP=(()=>{
  const AS=[64496,64497,64498,64499,64500,64501], NM=["우리 통신사","큰 통신사 A","큰 통신사 B","지역 통신사","example 회사","다른 통신사"];
  const POS=[[-290,110],[-80,-40],[150,-40],[60,200],[330,160],[-290,-150]];
  // [손님, 파는 곳 또는 상대, 관계(c 사고팔기, p 맞바꾸기), 거리 km]
  const LK=[[0,1,"c",600],[5,1,"c",1000],[1,2,"p",2000],[3,2,"c",800],[4,3,"c",200],[4,2,"c",1600],[0,3,"p",400]];
  const rel=(l,n)=>l[2]==="p"?2:l[0]===n?1:3; // 이웃이 나에게: 3 손님, 2 맞바꾸는 상대, 1 돈 내고 쓰는 곳
  // 길 알리기 모의실험: 돈(관계) → 짧은 경로 → 번호 작은 이웃 순으로 골라요. 손님에게 받은 길만 모두에게 알려요.
  const run=memo((alive,orgs,rov,prep,R,spec)=>{ const L=alive.split("").map(Number).map(i=>LK[i]), O=orgs.split("").map(Number), V=rov.split("").filter(Boolean).map(Number);
    let rt=AS.map((_,i)=>O.includes(i)?{path:[],pref:4,org:i,via:-1}:null); const first=AS.map((_,i)=>O.includes(i)?0:-1);
    for(let r=1;r<=R;r++){ const nx=rt.map((cur,n)=>{ if(O.includes(n)) return cur; let best=null;
        for(const l of L){ if(l[0]!==n&&l[1]!==n) continue; const m=l[0]===n?l[1]:l[0], q=rt[m]; if(!q||q.path.includes(n)) continue;
          if(!(q.pref>=3||(l[0]===n&&l[2]==="c"))) continue; if(V.includes(n)&&(spec||q.org!==4)) continue;
          const c={path:[m,...Array(m===4&&n===2?prep:0).fill(m),...q.path],pref:rel(l,n),org:q.org,via:m};
          if(!best||c.pref>best.pref||(c.pref===best.pref&&(c.path.length<best.path.length||(c.path.length===best.path.length&&AS[m]<AS[best.via])))) best=c; }
        return best; });
      const same=JSON.stringify(nx)===JSON.stringify(rt); nx.forEach((v,i)=>{ if(v&&first[i]<0) first[i]=r; }); rt=nx; if(same) break; }
    return {rt,first}; });
  const ALL="0123456", BASE="012345", hops=p=>p.filter((v,i)=>v!==p[i-1]);
  const lk=(a,b)=>LK.find(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a)), km=(n,p)=>{ const h=[n,...hops(p)]; return h.slice(1).reduce((s,b,i)=>s+lk(h[i],b)[3],0); }, rtt=k=>k/100;
  const way=(rt,n)=>rt[n]?[n,...hops(rt[n].path)]:null;
  // 그림
  const box=(i,o={})=>i===4?part("server","a4",POS[4][0],POS[4][1],{w:70,d:60,h:90,m:"sun",...o}):part("hub","a"+i,POS[i][0],POS[i][1],{w:i===1||i===2?118:96,d:i===1||i===2?100:84,h:30,icon:"globe",m:["acc","navy","navy","teal","sun","steel"][i],...o});
  const C=i=>[POS[i][0],POS[i][1],2];
  const road=(l,o={})=>({p:[C(l[0]),C(l[1])],tone:"road",...o});
  const go=(path,tone="sun")=>path?path.slice(1).map((b,i)=>({p:[C(path[i]),C(b)],tone:"acc",flow:go2(1.4,tone,2)})):[];
  const onWay=(paths,l)=>paths.some(p=>p&&p.some((v,i)=>i&&((p[i-1]===l[0]&&v===l[1])||(p[i-1]===l[1]&&v===l[0]))));
  const map=(alive,o={})=>{ const paths=o.paths||[], st=o.st||(()=>({})), B=AS.map((_,i)=>box(i,st(i))), L=AS.map((a,i)=>under(B[i],`${a} ${NM[i]}`,{tone:o.hi?.includes(i)?"sun":"mute"}));
    const W=[...alive.split("").map(Number).filter(k=>!onWay(paths,LK[k])).map(k=>road(LK[k],o.wire?.(k)||{})),...(o.cut>=0?[road(LK[o.cut],{tone:"cut"})]:[]),...paths.flatMap((p,j)=>go(p,o.tones?.[j]||"sun"))];
    return {B,L,W}; };
  const bars=list=>{ const B=[], L=[]; list.forEach(([t,v,on,no="못 가요"],j)=>{ const x=440, y=-250+j*130, b=part("bar","bb"+j,x,y,{w:48,d:48,h:v>0?Math.max(4,v*4.5):4,m:v>0?(on?"sun":"steel"):"bad",grow:1}), tx=t+" "+(v>0?ms(v):no); B.push(b); L.push(j%2?under(b,tx,{tone:on?"sun":"mute",id:"bl"+j}):{id:"bl"+j,x,y,z:b.h,dy:-26,text:tx,tone:on?"sun":"mute"}); }); return {B,L}; };
  const merge=(a,b)=>({B:[...a.B,...b.B],L:[...a.L,...b.L],W:a.W});
  const BAD=["없음","같은 /24를 알림","더 잘게 /25를 알림"], ROV=[["아무도 안 해요",""],["우리 통신사만","0"],["큰 통신사 둘이","12"]], CUT=[["모두 이어짐",-1],["지역–example",4],["큰 B–example",5],["큰 A–큰 B",2]];
  // 잘못된 알림을 따라간 네트워크 (주인과 잘못 알린 곳은 빼요)
  const fooled=(bad,rov)=>{ if(!bad) return []; const r=bad===1?run(ALL,"45",rov,0,50,false).rt:run(ALL,"5",rov,0,50,true).rt; return [0,1,2,3].filter(i=>r[i]&&r[i].org===5); };
  const TB=(h,r)=>table(h,r).replace('class="calc"','class="calc" style="font-size:13px"');
  return {id:"bgp",title:"네트워크들의 약속",sub:"수만 개의 네트워크가 “이 주소는 나를 거쳐 갈 수 있어요”라고 서로 알려요.",legend:"연결과 거리는 설명을 위해 만든 예시예요.",key:"BGP AS 경로 피어링 트랜짓 하이재킹 RPKI ROA",
    init:()=>({step:0,rd:0,prep:0,peer:0,bad:0,b6:1,rov:0,cut:0}),
    enter:S=>{ S.rd=0; },
    acts:{tell:S=>{ if(S.rd<3) S.rd++; }, again:S=>{ S.rd=0; }},
    goals:[["네트워크의 네트워크",0],["갈 수 있는 길 알리기",1],["길을 고르는 기준",2],["사고파는 길과 맞바꾸는 길",3],["잘못 알린 길이 퍼지는 모습",4],["주인 확인표로 막기",5],["끊겨도 돌아가기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["이 그림의 네트워크","6개",0],["실제 인터넷","7만 개 넘게",1]];
      if(s===1){ const f=run(BASE,"4","",0,S.rd,false).first; return [["알린 횟수",S.rd+"번",0],["길을 아는 곳",f.filter(v=>v>=0).length-1+" / 5",1]]; }
      if(s===2){ const r=run(BASE,"4","",S.prep,50,false).rt[2]; return [["붙인 번호",S.prep+"개",0],["큰 통신사 B의 길",hops(r.path).map(i=>AS[i]).join(" "),1]]; }
      if(s===3){ const r=run(S.peer?ALL:BASE,"4","",0,50,false).rt, k=km(0,r[0].path); return [["우리가 쓰는 길",r[0].pref===2?"맞바꾸는 길":"돈 내는 길",1],["왕복",ms(rtt(k)),1]]; }
      if(s===4||s===5){ const f=s===5?fooled(S.b6+1,ROV[S.rov][1]):fooled(S.bad,""); return [["속은 네트워크",f.length+" / 4",1],["주소의 주인","64500",0]]; }
      const a=ALL.replace(String(CUT[S.cut][1]),""), r=run(a,"4","",0,50,false).rt; return [["우리",r[0]?ms(rtt(km(0,r[0].path))):"못 가요",1],["다른 통신사",r[5]?ms(rtt(km(5,r[5].path))):"못 가요",1]]; },
    steps:[
      {n:"네트워크들",k:"개념",h:"인터넷은 네트워크의 네트워크예요",
       b:`<p>인터넷은 하나의 큰 망이 아니에요. 통신사, 회사, 학교가 저마다 꾸린 네트워크가 서로 이어져 있어요. 이런 네트워크 하나를 <b>AS</b>라고 하고, 번호를 붙여요.</p><p>AS끼리 길을 알려 주는 약속이 <b>BGP</b>예요.</p>`,
       r:`지금 인터넷에는 이런 네트워크가 7만 개 넘게 있어요. 그림의 64496~64501은 설명용으로 비워 둔 번호예요.`,
       scene:S=>{ const m=map(BASE); return {...m,L:[...m.L,{id:"own",x:POS[4][0]+90,y:POS[4][1]-90,z:0,dy:0,text:"주소 203.0.113.0/24",tone:"sun"}]}; }},
      {n:"알리기",k:"직접 해보기",h:"“이 주소는 나를 거쳐 와요”",
       b:`<p>example 회사가 “203.0.113.0/24는 나예요”라고 이웃에게 알려요. 받은 곳은 <b>자기 번호를 앞에 붙여</b> 다시 이웃에게 전해요. 이 번호 줄이 <b>AS 경로</b>예요.</p>`,
       c:S=>{ const r=run(BASE,"4","",0,S.rd,false).rt; return ctl(act("tell",S.rd<3?`${S.rd+1}번째로 전하기`:"모두 알았어요")+act("again","처음부터",1))+TB(["네트워크","받은 AS 경로"],[0,1,2,3,5].map(i=>[AS[i],r[i]?hops(r[i].path).map(a=>AS[a]).join(" "):"–"])); },
       scene:S=>{ const R=run(BASE,"4","",0,S.rd,false), m=map(BASE,{st:i=>R.rt[i]?{}:{st:"off"},hi:[0,1,2,3,5].filter(i=>R.rt[i])}); m.W.push(...[0,1,2,3,5].filter(i=>R.first[i]===S.rd&&S.rd).map(i=>({p:[C(R.rt[i].via),C(i)],tone:"acc",flow:go2(1.2,"acc",2)}))); return m; }},
      {n:"고르기",k:"직접 해보기",h:"길이 여럿이면 무엇을 볼까요?",
       b:`<p>큰 통신사 B에 길이 두 개 와요. <b>AS 경로가 짧은 길</b>을 골라요. 길이까지 같으면 여기서는 번호가 작은 이웃을 골라요.</p>`,
       c:S=>{ const r=run(BASE,"4","",S.prep,50,false).rt[2], d=r.via===4; return ctl(range("example 회사가 번호를 더 붙이기","prep",S.prep,0,3,1,S.prep+"개","0개","3개"))+TB(["받은 경로","길이","왕복"],[[Array(1+S.prep).fill(64500).join(" "),1+S.prep,"16ms"],["64499 64500",2,"10ms"]])+`<p>${d?"짧은 직접 길을 골랐어요. <b>더 느린데도요.</b> BGP는 지연을 재지 않아요.":"직접 길이 길어 보여서 지역 통신사를 거치는 길로 바뀌었어요."}</p>`; },
       r:`번호를 여러 번 붙여 들어오는 길을 조절하는 걸 프리펜드라고 해요. 실제 기준은 더 많아요.`,
       scene:S=>{ const R=run(BASE,"4","",S.prep,50,false).rt, p=way(R,2), d=R[2].via===4; return merge(map(BASE,{paths:[p],hi:[2]}),bars([["직접",16,d],["지역 거침",10,!d]])); }},
      {n:"사고팔기",k:"직접 해보기",h:"돈 내는 길과 맞바꾸는 길",
       b:`<p>우리 통신사는 큰 통신사 A에 <b>돈을 내고</b> 세계로 나가요. 지역 통신사와는 서로의 손님 짐을 <b>공짜로 맞바꾸기</b>로 약속할 수 있어요. 돈 문제가 짧은 길보다 먼저예요.</p>`,
       c:S=>ctl(picks("지역 통신사와의 연결","peer",["없음","맞바꾸기 연결"],S.peer))+`<p>${S.peer?"맞바꾸는 길로 가요. 돈도 안 내고 더 빨라요. 다만 지역 통신사는 우리 주소를 큰 통신사에 전하지 않아요. <b>남의 짐을 공짜로 나르지 않으니까요.</b>":"모든 짐이 돈 내는 길로 나가요. 멀리 돌아서 가요."}</p>`,
       r:`돈 내고 쓰는 길을 트랜짓, 맞바꾸는 길을 피어링이라고 해요. 맞바꾸는 연결은 인터넷 교환점(IX)에서 많이 맺어요.`,
       scene:S=>{ const a=S.peer?ALL:BASE, R=run(a,"4","",0,50,false).rt, p=way(R,0), k1=km(0,run(BASE,"4","",0,50,false).rt[0].path), m=map(a,{paths:[p],hi:[0],wire:k=>k===6?{tone:"acc"}:{}}); m.L.push({id:"pay",x:(POS[0][0]+POS[1][0])/2,y:(POS[0][1]+POS[1][1])/2,z:2,dy:0,text:"돈 내는 길",tone:"bad"}); if(S.peer) m.L.push({id:"swap",x:(POS[0][0]+POS[3][0])/2,y:(POS[0][1]+POS[3][1])/2,z:2,dy:0,text:"맞바꾸는 길",tone:"ok"});
         return merge(m,bars([["돈 내는 길",rtt(k1),!S.peer],["맞바꾸는 길",S.peer?rtt(600):0,!!S.peer,"연결 없음"]])); }},
      {n:"잘못 알리면",k:"직접 해보기",h:"남의 주소를 자기 것이라고 하면",
       b:`<p>다른 통신사가 설정 실수로 example 회사의 주소를 <b>자기 것이라고</b> 알렸어요. 이웃들은 진짜인지 알 수 없어서, 고르는 규칙대로 믿어요.</p>`,
       c:S=>{ const f=fooled(S.bad,""); return ctl(picks("잘못된 알림","bad",BAD,S.bad))+`<p>${!S.bad?"아무 문제 없어요. 위에서 하나를 골라 보세요.":S.bad===1?`손님에게 받은 길을 먼저 고르는 큰 통신사 A가 속았어요. <b>${f.length}곳</b>의 짐이 엉뚱한 곳으로 가요.`:`더 잘게 쪼갠 /25는 <b>가장 길게 맞는</b> 줄이라 모두가 그쪽을 써요. <b>${f.length}곳</b> 모두 속았어요.`}</p>`; },
       r:`실수로도, 나쁜 뜻으로도 일어나요. 그래서 많은 통신사가 손님이 알리는 주소를 미리 받은 목록과 견줘 걸러요.`,
       scene:S=>{ const f=fooled(S.bad,""), r=S.bad===1?run(ALL,"45","",0,50,false).rt:S.bad===2?run(ALL,"5","",0,50,true).rt:run(ALL,"4","",0,50,false).rt, paths=[0,1,2,3].map(i=>way(r,i)).filter(Boolean);
         return map(ALL,{paths,tones:paths.map(p=>f.includes(p[0])?"bad":"sun"),st:i=>i===5&&S.bad?{m:"bad"}:f.includes(i)?{st:"bad"}:{},hi:f}); }},
      {n:"확인표",k:"직접 해보기",h:"주소의 주인을 미리 적어 둬요",
       b:`<p>주인이 “203.0.113.0/24는 <b>64500만</b>, /24까지만”이라고 서명한 기록을 올려 둬요. 라우터는 이와 다른 알림을 버려요.</p>`,
       c:S=>{ const f=fooled(S.b6+1,ROV[S.rov][1]); return ctl(picks("잘못된 알림","b6",BAD.slice(1),S.b6)+picks("표로 확인하는 곳","rov",ROV.map(r=>r[0]),S.rov))+`<p>속은 곳 <b>${f.length}곳</b>. ${S.rov===2?"길목에서 걸러서 아예 퍼지지 않았어요.":S.rov===1?"우리만 안전하고, 다른 곳은 속아요.":"아무도 걸러 주지 않았어요."}</p>`; },
       r:`이 기록을 RPKI라고 해요. 출발한 곳만 확인해서, 경로 중간을 확인하는 방법도 넓히고 있어요.`,
       scene:S=>{ const v=ROV[S.rov][1], bad=S.b6+1, f=fooled(bad,v), r=bad===1?run(ALL,"45",v,0,50,false).rt:run(ALL,"5",v,0,50,true).rt, paths=[0,1,2,3].map(i=>way(r,i)).filter(Boolean);
         const m=map(ALL,{paths,tones:paths.map(p=>f.includes(p[0])?"bad":"sun"),st:i=>i===5?{m:"bad"}:f.includes(i)?{st:"bad"}:v.includes(String(i))?{m:"green"}:{},hi:f}), d=part("certO","roa",POS[4][0]+150,POS[4][1]-160,{});
         return {B:[...m.B,d],L:[...m.L,under(d,"주인 확인표",{tone:"ok"})],W:m.W}; }},
      {n:"끊기",k:"직접 해보기",h:"선이 끊기면 다른 길을 찾아요",
       b:`<p>선 하나를 끊어 보세요. 끊긴 소식이 퍼지면 저마다 <b>남은 길</b> 가운데서 다시 골라요. 우리 통신사와 다른 통신사는 어떻게 될까요?</p>`,
       c:S=>{ const a=ALL.replace(String(CUT[S.cut][1]),""), r=run(a,"4","",0,50,false).rt; return ctl(picks("끊을 선","cut",CUT.map(c=>c[0]),S.cut))+`<p>${S.cut===1?"지역 통신사는 이제 큰 통신사 B에게서 받은 길만 있어요. 이 길은 맞바꾸는 상대에게 전하지 않으니, 우리는 <b>돈 내는 길로</b> 돌아가요.":S.cut===2?"우리는 그대로예요. 다른 통신사는 지역 통신사를 거치는 길로 바꿨는데, 오히려 더 빨라요.":S.cut===3?"우리는 맞바꾸는 길이 있어 괜찮아요. 하지만 다른 통신사는 <b>갈 길이 없어졌어요.</b>":"선을 하나 골라 끊어 보세요."}</p>`; },
       r:`끊긴 소식이 퍼지고 새 길이 정해지기까지 몇 초에서 몇 분이 걸리기도 해요. 그래서 큰 회사는 여러 통신사와 이어 둬요.`,
       scene:S=>{ const c=CUT[S.cut][1], a=ALL.replace(String(c),""), r=run(a,"4","",0,50,false).rt, p0=way(r,0), p5=way(r,5); return merge(map(a,{paths:[p0,p5],cut:c,hi:[0,5],st:i=>i===5&&!p5?{st:"off"}:{}}),bars([["우리",p0?rtt(km(0,r[0].path)):0,!!p0],["다른 통신사",p5?rtt(km(5,r[5].path)):0,!!p5]])); }}
    ]};
})();

const CABLE=(()=>{
  const LAYER=[["겉 피복","바닷물이 스며들지 않게 막아요."],["구리 관","중간의 증폭기에 전기를 보내요."],["강철선","무게와 당기는 힘을 버텨요."],["속 관과 젤","유리 실을 물과 충격에서 지켜요."],["유리 실","빛이 지나가는 길이에요. 머리카락만큼 가늘어요."]];
  // 전반사: 가운데 1.47, 감싼 유리 1.46. 축과 이루는 각이 이보다 얕으면 모두 튕겨요.
  const N1=1.47, N2=1.46, MAX=Math.acos(N2/N1)*180/Math.PI, refl=a=>{ if(a<=MAX) return 1; const i=(90-a)*Math.PI/180, st=N1/N2*Math.sin(i), ct=Math.sqrt(1-st*st), ci=Math.cos(i); return ((N1*ci-N2*ct)/(N1*ci+N2*ct))**2; };
  const CN=[1,8,40,96], RATE=[10,100,400], cap=S=>CN[S.cn]*RATE[S.rt]*S.fp/1000, tb=v=>v<1?num(v*1000)+"Gbps":(v>=100?num(v):v>=10?v.toFixed(0):String(Math.round(v*10)/10))+"Tbps";
  const DB=.2, LIM=25, amps=sp=>Math.ceil(6000/sp)-1, left=sp=>Math.pow(10,-sp*DB/10);
  const ZONE=[["바닷가","수십 m"],["얕은 바다","수백 m"],["깊은 바다","수천 m"]], DAY=150;
  const CB=[["A",8000,120],["B",8800,100],["C",11000,60]], NEED=180, CUTS=[[],[0],[0,1]];
  const flow=S=>{ const up=CB.filter((_,i)=>!CUTS[S.cut].includes(i)), c=up.reduce((a,b)=>a+b[2],0), carried=Math.min(NEED,c); return {up,c,u:NEED/c,over:Math.max(0,NEED-c),rtt:up.reduce((a,b)=>a+b[2]/c*2*b[1]/200,0)}; };
  const CITY=[["도쿄",1150],["싱가포르",4670],["런던",8860],["미국 서부",9600]], t3=S=>{ const D=CITY[S.city][1]; return [2*D/300,2*D/200,2*D*S.fr/100/200]; };
  const MS=["bad","sun","green","teal","acc","violet"], FT=["bad","sun","green","acc"];
  const shore=(id,x,o={})=>part("tower",id,x,0,{w:84,d:76,h:96,z:12,...o});
  return {id:"cable",title:"바닷속 케이블",sub:"대륙과 대륙 사이의 짐은 대부분 바다 밑 유리 실 속을 빛으로 달려요.",legend:EX,key:"해저 케이블 광섬유 전반사 파장 분할 다중화 WDM 증폭기 지연",
    init:()=>({step:0,ly:2,ang:4,cn:3,rt:1,fp:16,sp:80,zone:2,len:6000,cut:0,city:2,fr:120}),
    goals:[["케이블 속을 들여다보기",0],["빛이 유리 속에 갇히는 까닭",1],["여러 색으로 한꺼번에",2],["약해진 빛 다시 키우기",3],["바다 밑에 까는 법",4],["끊겼을 때 생기는 일",5],["거리가 정하는 가장 짧은 시간",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["벗긴 겹",S.ly+" / 5",0],["유리 속 빛","1초에 약 20만 km",1]];
      if(s===1) return [["빛의 기울기",S.ang+"°",0],["10번 부딪힌 뒤",pct(Math.pow(refl(S.ang),10)),1]];
      if(s===2) return [["색",CN[S.cn]+"개",0],["모두 합쳐",tb(cap(S)),1]];
      if(s===3) return [["증폭기 사이",S.sp+"km",0],["남은 빛",pct(left(S.sp)),1],["6,000km에",amps(S.sp)+"개",0]];
      if(s===4) return [["물 깊이",ZONE[S.zone][1],0],["까는 데",Math.ceil(S.len/DAY)+"일",1]];
      if(s===5){ const f=flow(S); return [["남은 용량",f.c+"Tbps",0],["차는 정도",Math.round(f.u*100)+"%",1],["평균 왕복",ms(f.rtt),1]]; }
      const t=t3(S); return [["거리",num(CITY[S.city][1])+"km",0],["유리, 실제 길",ms(t[2]),1]]; },
    steps:[
      {n:"유리 실",k:"직접 해보기",h:"케이블을 한 겹씩 벗겨 봐요",
       b:`<p>바다 밑 케이블은 여러 겹이에요. 한가운데 <b>광섬유</b>는 유리로 만든 가는 실이고, 그 속을 빛이 1초에 약 20만 km 달려요.</p>`,
       c:S=>ctl(range("벗겨 보기","ly",S.ly,1,5,1,S.ly+"겹","겉","속"))+`<p><b>${LAYER[S.ly-1][0]}</b>: ${LAYER[S.ly-1][1]}</p>`,
       r:`빛은 유리 속에서 진공보다 3분의 1쯤 느려요. 그래도 1ms에 200km를 가요.`,
       scene:S=>{ const f=part("fiberO","fib",0,0,{w:340,d:110,h:110,layers:S.ly}), i=S.ly-1, x=-170+340*(i?(.34+i*.15):.17); return {B:[f],L:[{id:"ln",x,y:0,z:55+55*(1-i*.19),dy:-26,text:LAYER[i][0],tone:"sun"},under(f,"바다 밑 케이블의 단면")]}; }},
      {n:"갇히기",k:"직접 해보기",h:"빛이 왜 밖으로 새지 않을까요?",legend:"가운데 1.47, 감싼 유리 1.46으로 계산했어요. 그림은 위아래로 늘렸어요.",
       b:`<p>가운데 유리는 감싼 유리보다 빛을 <b>조금 더 느리게</b> 해요. 그래서 얕은 각도로 부딪힌 빛은 밖으로 못 나가고 튕겨 돌아와요. 이걸 <b>전반사</b>라고 해요.</p>`,
       c:S=>{ const r=refl(S.ang); return ctl(range("빛의 기울기","ang",S.ang,1,15,1,S.ang+"°","1°","15°"))+`<p>${S.ang<=MAX?`${MAX.toFixed(1)}°보다 얕아서 <b>모두 튕겨</b> 돌아와요.`:`${MAX.toFixed(1)}°보다 가팔라서 부딪힐 때마다 <b>${pct(1-r)}</b>가 새어 나가요.`}</p>`; },
       r:`먼 길에 쓰는 광섬유는 가운데가 머리카락 굵기의 10분의 1쯤이라, 빛을 똑바로 맞춰 넣어요.`,
       scene:S=>{ const ok=S.ang<=MAX, k=Math.tan(S.ang*Math.PI/180)*5, Z0=24, Z1=84, W=[]; let x=-290, z=54, d=1, hit=0, seg=[[x,32,z]], lost=false;
         while(x<290&&hit<40){ const to=d>0?Z1:Z0, dx=Math.abs(to-z)/k, nx=Math.min(290,x+dx); z=z+(nx-x)*k*d; x=nx; seg.push([x,32,z]); if(x>=290) break; hit++; if(!ok&&!lost){ W.push({p:[[x,32,z],[x+Math.min(60,40/k),32,z+d*40]],tone:"bad",over:1}); lost=true; W.push({p:seg,tone:"sun",over:1}); seg=[[x,32,z]]; } d=-d; }
         W.push({p:seg,tone:ok?"sun":"mute",over:1});
         const lz=part("chip","laser",-345,0,{w:56,d:56,h:26,m:"bad",icon:"bolt"}), dt=part("chip","eye",345,0,{w:56,d:56,h:26,m:Math.pow(refl(S.ang),10)>.5?"green":"off",icon:"eye"});
         return {B:[{id:"cl0",x:-300,y:-30,z:0,w:600,d:60,h:24,tone:""},{id:"core",x:-300,y:-30,z:24,w:600,d:60,h:60,tone:"acc"},{id:"cl1",x:-300,y:-30,z:84,w:600,d:60,h:24,tone:"ghost"},lz,dt],
           L:[under(lz,"레이저"),under(dt,ok?"빛이 도착해요":"빛이 거의 없어요",{tone:ok?"ok":"bad"}),{id:"lc",x:0,y:-30,z:108,dy:-28,text:"감싼 유리 1.46",tone:"mute"},{id:"lk",x:120,y:30,z:0,dy:40,text:"가운데 유리 1.47",tone:"sun"}],W}; }},
      {n:"여러 색",k:"직접 해보기",h:"색마다 따로 실어 한 가닥에",
       b:`<p>빛은 색(파장)이 다르면 섞이지 않아요. 색마다 짐을 실어 한 가닥에 함께 보내요(<b>파장 분할 다중화</b>).</p>`,
       c:S=>ctl(picks("색의 수","cn",CN.map(v=>v+"색"),S.cn)+picks("한 색에 싣는 양","rt",RATE.map(v=>v+"Gbps"),S.rt)+pickN("섬유 쌍","fp",[1,8,16,24],S.fp,"쌍"))+`<p>${CN[S.cn]} × ${RATE[S.rt]}Gbps × ${S.fp}쌍 = <b>${tb(cap(S))}</b>. 5Mbps 영상 ${big(cap(S)*1e6/5)}편 몫이에요.</p>`,
       r:`가는 쪽, 오는 쪽 두 가닥이 한 쌍이에요.`,
       scene:S=>{ const n=Math.min(6,CN[S.cn]), mx=part("hub","mux",-90,0,{w:80,d:80,h:30,icon:"split",m:"navy"}), dm=part("hub","dmx",300,0,{w:80,d:80,h:30,icon:"split",m:"navy"}), f=part("fiberO","fib",105,0,{w:220,d:56,h:56,layers:5}), L=seq(n,i=>part("chip","lz"+i,-300,(i-(n-1)/2)*62,{w:46,d:46,h:16,m:MS[i],icon:"bolt",delay:i*40}));
         return {B:[...L,mx,f,dm],L:[above(mx,"합치기",{tone:"mute"}),under(dm,"나누기",{tone:"mute"}),{id:"nn",x:-300,y:(n-1)/2*62+30,z:0,dy:34,text:CN[S.cn]>6?`레이저 ${CN[S.cn]}개 (6개만 그림)`:`레이저 ${n}개`,tone:"sun"},above(f,tb(cap(S)),{tone:"sun"})],
           W:[...L.map((b,i)=>({p:[[-268,b.y+23,2],[-180,b.y+23,2],[-138,0,2]],tone:"road",flow:go2(1.4,FT[i%4],1)})),{p:[[-42,0,2],[-6,0,2]],tone:"road"},{p:[[216,0,2],[252,0,2]],tone:"road",flow:go2(1,"sun",2)}]}; }},
      {n:"키우기",k:"직접 해보기",h:"약해진 빛을 중간에서 다시 키워요",legend:"1km에 0.2dB씩 줄고, 25dB보다 더 줄면 못 쓴다고 보고 계산했어요.",
       b:`<p>유리 속 빛도 멀리 가면 약해져요. 15km쯤마다 절반으로 줄어요. 그래서 바다 밑에 <b>증폭기</b>를 줄지어 놓고 빛을 다시 키워요.</p>`,
       c:S=>ctl(range("증폭기 사이 거리","sp",S.sp,40,160,10,S.sp+"km","40km","160km"))+`<p>${S.sp}km를 가면 ${num1(S.sp*DB)}dB 줄어 빛이 <b>${pct(left(S.sp))}</b>만 남아요. ${S.sp*DB>LIM?"너무 약해서 <b>잡음에 묻혀요.</b> 더 촘촘히 놓아야 해요.":`6,000km에 증폭기가 <b>${amps(S.sp)}개</b> 필요해요.`}</p>`,
       r:`증폭기는 빛을 전기로 바꾸지 않고 빛인 채로 키워요. 증폭기를 돌릴 전기는 케이블 속 구리로 육지에서 보내요.`,
       scene:S=>{ const B=chart(seq(24,i=>30-DB*((i*20)%S.sp)),{sp:24,w:18,d:40,unit:5,id:"pw",lag:10,tone:i=>DB*((i*20)%S.sp)>LIM?"bad":"acc"}), A=seq(24,i=>i).filter(i=>(i*20)%S.sp===0).map(i=>part("chip","amp"+i,B[i].x+9,74,{w:30,d:30,h:14,m:"sun",icon:"bolt"})), wk=B.reduce((m,b,i)=>b.h<B[m].h?i:m,0);
         return {B:[...B,...A],L:[under(A[A.length>1?1:0],"증폭기",{tone:"sun"}),{id:"wk",x:B[wk].x+9,y:0,z:B[wk].h,dy:-26,text:"가장 약할 때 "+pct(left(S.sp)),tone:S.sp*DB>LIM?"bad":"mute"}],W:[{p:[[-290,74,2],[290,74,2]],tone:"road",flow:go2(2.4,"sun",3)}],V:[[0,0,160]]}; }},
      {n:"깔기",k:"직접 해보기",h:"배가 풀면서 바닥에 내려놓아요",legend:"하루 150km는 어림값이에요.",
       b:`<p>케이블은 배에 감아 싣고 가며 풀어 놓아요. 얕은 곳에서는 그물과 닻을 피해 <b>바닥에 묻고</b>, 깊은 바다에서는 그냥 바닥에 눕혀요.</p>`,
       c:S=>ctl(picks("어디에 깔까요?","zone",ZONE.map(z=>z[0]),S.zone)+range("깔 길이","len",S.len,1000,12000,1000,num(S.len)+"km","1,000km","12,000km"))+`<p>${["육지의 기지로 올라와요. 강철선을 여러 겹 감아 굵고 무거워요.","바닥을 갈며 1m 남짓 묻어요. 그물과 닻이 가장 많이 다니는 곳이에요.","사람 손이 거의 안 닿아서, <b>정원 호스</b>만 한 케이블을 그냥 눕혀요."][S.zone]} 하루 ${DAY}km씩이면 <b>${Math.ceil(S.len/DAY)}일</b>이 걸려요.</p>`,
       r:`깔기 전에 바다 밑 땅 모양을 조사해서, 가파른 곳과 화산이 있는 곳을 피해 길을 정해요.`,
       scene:S=>{ const z=S.zone, H=[60,110,170][z], sh=part("shipO","ship",60,-40,{z:H}), bed=part("pad","bed",0,0,{w:620,d:200,h:10,m:"card"}), sea={id:"sea",x:-310,y:-100,z:10,w:620,d:200,h:H-10,tone:"ghost"}, f=part("fiberO","sec",210,150,{w:[170,140,110][z],d:[60,46,34][z],h:[60,46,34][z],layers:5}), B=[bed,sea,sh,f], L=[above(sh,"까는 배",{tone:"mute"}),{id:"dp",x:-310,y:100,z:H/2,dy:0,text:"깊이 "+ZONE[z][1],tone:"sun"},under(f,["굵은 케이블","묻는 케이블","가는 케이블"][z],{tone:"mute"})], W=[{p:[[-15,-40,H],[-120,-40,12]],tone:"solid"}];
         B.push({id:"cab",x:-300,y:-44,z:z===1?4:10,w:180,d:8,h:z===0?10:6,tone:z===1?"ghost":"dark"});
         if(z===0){ const t=part("tower","st",-250,-40,{w:70,d:64,h:80,z:10}); B.push(t); L.push(under(t,"육지 기지")); } if(z===1){ const p=part("chip","plow",-150,-40,{w:46,d:46,h:20,z:10,m:"steel",icon:"gear",c:"#35445f"}); B.push(p); L.push(under(p,"땅을 가는 쟁기")); } return {B,L,W}; }},
      {n:"끊기면",k:"직접 해보기",h:"한 가닥이 끊기면 짐이 몰려요",
       b:`<p>두 대륙 사이에 케이블 세 가닥이 180Tbps를 나눠 실어요. 케이블은 해마다 백 번 넘게 끊기는데, 대부분 <b>그물과 닻</b> 때문이에요.</p>`,
       c:S=>{ const f=flow(S); return ctl(picks("끊긴 케이블","cut",["없음","A","A와 B"],S.cut))+`<p>${!S.cut?`세 가닥이 ${Math.round(f.u*100)}%씩 차 있어요. 평균 왕복 <b>${ms(f.rtt)}</b>예요.`:`남은 길이 ${f.c}Tbps뿐이라 <b>${f.over}Tbps</b>가 줄을 서거나 버려져요. 평균 왕복은 ${ms(f.rtt)}로 늘어요.`}</p>`; },
       r:`고치는 배가 가서 끊긴 곳을 끌어올려 이어요. 며칠에서 몇 주가 걸려서, 큰 회사는 여러 케이블에 나눠 실어요.`,
       scene:S=>{ const f=flow(S), cut=CUTS[S.cut], la=part("pad","la",-330,0,{w:120,d:300,h:12,m:"green"}), lb=part("pad","lb",330,0,{w:120,d:300,h:12,m:"green"}), ta=shore("ta",-330), tb2=shore("tb",330), Y=[-80,20], P=[[[-270,-80,2],[270,-80,2]],[[-270,20,2],[270,20,2]],[[-270,110,2],[-180,230,2],[180,230,2],[270,110,2]]];
         const W=CB.map((c,i)=>cut.includes(i)?{p:P[i],tone:"cut"}:{p:P[i],tone:"road",flow:go2(1+c[1]/4000,f.u>1?"bad":"sun",2)}), B=[la,lb,ta,tb2], L=[under(ta,"대륙 1",{tone:"mute"}),under(tb2,"대륙 2",{tone:"mute"}),...CB.map((c,i)=>({id:"cb"+i,x:i<2?0:0,y:i<2?Y[i]:230,z:2,dy:0,text:`${c[0]} ${num(c[1])}km`,tone:cut.includes(i)?"bad":"mute"}))];
         if(cut.length){ const sh=part("shipO","fix",-120,-180,{w:140,d:58,h:74}); B.push(sh); L.push(above(sh,"고치는 배",{tone:"sun"})); } const bar=part("bar","rt",150,-200,{w:44,d:44,h:f.rtt*1.2,m:f.u>1?"bad":"sun",grow:1}); B.push(bar); L.push({id:"rtl",x:150,y:-200,z:bar.h,dy:-26,text:"왕복 "+ms(f.rtt),tone:f.u>1?"bad":"sun"}); return {B,L,W}; }},
      {n:"빛의 시간",k:"직접 해보기",h:"거리만으로 정해지는 가장 짧은 시간",legend:"직선거리로 어림했어요. 진공은 1초에 30만 km, 유리는 20만 km로 계산했어요.",
       b:`<p>빛보다 빠른 건 없어서, 거리가 정하는 <b>가장 짧은 시간</b>이 있어요. 케이블은 해안과 섬을 따라 돌아가니 직선보다 길어요.</p>`,
       c:S=>{ const t=t3(S); return ctl(picks("서울에서","city",CITY.map(c=>c[0]),S.city)+range("돌아가는 정도","fr",S.fr,100,150,10,S.fr+"%","곧게","많이 돌아감"))+`<p>${num(CITY[S.city][1])}km × ${S.fr}% × 2 ÷ 20만 km = <b>${ms(t[2])}</b></p>`; },
       r:`실제로는 라우터와 대기 줄 시간이 더해져 더 길어요. 정지 위성을 거치면 0.5초쯤 걸려요(‘위성’ 앱에서 다뤄요).`,
       scene:S=>{ const t=t3(S), k=CITY[S.city][1]/9600, a=part("laptop","me",-300,-250,{w:96,d:72,h:74}), b=part("server","far",-140+k*300,-250,{w:66,d:58,h:84,m:"acc"}), B=t.map((v,i)=>part("bar","t"+i,-130+i*130,290-i*130,{w:50,d:50,h:Math.max(4,v*1.2),m:["steel","acc","sun"][i],grow:1,delay:i*50}));
         return {B:[a,b,...B],L:[under(a,"서울"),above(b,CITY[S.city][0]),...B.map((x,i)=>above(x,["진공 ","유리 곧은 길 ","유리 실제 길 "][i]+ms(t[i]),{tone:i===2?"sun":"mute",dy:i===1?-70:-26}))],W:[{...link(a,b),flow:{n:2,dur:.6+k*2.4,tone:"sun"}}]}; }}
    ]};
})();

const MOBILE_=(()=>{
  const RK=[.5,1,2,3,5], AREA=600, PPL=1e6, cells=r=>Math.ceil(AREA/(2.598*r*r)), hexP=seq(6,k=>[Math.cos(k*Math.PI/3)/2,Math.sin(k*Math.PI/3)/2]);
  // 넘겨주기: 기지국 둘이 2km 떨어져 있어요. 신호 = 거리 + 건물 때문에 흔들리는 값
  const noise=seed=>{ const r=rng(seed), ph=seq(3,()=>r()*6.28); return i=>3*Math.sin(i/6+ph[0])+2*Math.sin(i/2.7+ph[1])+1.2*Math.sin(i/1.3+ph[2]); }, NA=noise(7), NB=noise(19);
  const sig=(k,i)=>{ const d=Math.max(60,(k?100-i:i)*20); return -50-30*Math.log10(d/60)+(k?NB(i):NA(i)); };
  const ho=memo((pos,m)=>{ let sv=0, n=0; for(let i=1;i<=pos;i++){ if(sig(1-sv,i)>sig(sv,i)+m){ sv=1-sv; n++; } } return {sv,n}; });
  const MV=["옆 기지국으로","와이파이 → 이동통신"], ADR=[["192.0.2.77:61021","192.0.2.77:61021"],["198.51.100.7:50432","192.0.2.77:61021"]];
  const wifi=d=>d<=5?300:300*(5/d)**2, LTE=60;
  const IV=[10,30,60,300], TAIL=10, awake=S=>Math.min(1,(1+TAIL)/IV[S.iv]), batt=S=>awake(S)*(S.sg?2:1)/15*100;
  const NU=[1,10,50,100,500,2000], CAP=600, per=S=>Math.min(300,CAP*[1,2,4][S.tw]/NU[S.nu]), use=v=>v>=5?"HD 영상도 잘 나와요.":v>=1.5?"영상 통화 정도는 돼요.":v>=.3?"메시지와 사진 정도예요.":"메시지도 한참 걸려요.";
  const CT=[["도쿄",1150],["파리",8970],["뉴욕",11050]], AIR=20, roam=S=>AIR+(S.rr?1:4*CT[S.ct][1]*1.3/200);
  const me=(x,y,o={})=>part("phone","ph",x,y,{w:40,d:24,h:78,...o}), tow=(id,x,y,o={})=>part("cellO",id,x,y,{w:64,d:64,h:140,...o});
  return {id:"mobile",title:"움직이며 쓰기",sub:"걷고 달리고 나라를 옮겨도 휴대폰의 연결은 이어져요. 그 뒤에서 일어나는 일이에요.",legend:EX,key:"기지국 셀 핸드오버 IP 주소 QUIC 로밍 배터리",
    init:()=>({step:0,rk:2,pos:30,hm:1,mv:1,cn:0,dist:20,pol:0,iv:1,sg:0,nu:3,tw:0,ct:1,rr:0}),
    acts:{drive:(S,dt)=>{ if(S.pos>=100) S.pos=0; S.pos=Math.min(100,S.pos+dt*25); return S.pos<100; }},
    goals:[["기지국과 칸",0],["다른 기지국으로 넘겨주기",1],["주소가 바뀔 때의 연결",2],["와이파이와 이동통신 고르기",3],["배터리를 아끼는 법",4],["붐비면 느린 까닭",5],["외국에서 쓰기",6]],
    hud:S=>{ const s=S.step; if(s===0){ const n=cells(RK[S.rk]); return [["기지국",num(n)+"개",1],["한 칸에",num(PPL/n)+"명",1]]; }
      if(s===1){ const p=Math.round(S.pos), h=ho(p,S.hm?3:0); return [["잡은 기지국",h.sv?"B":"A",1],["바꾼 횟수",h.n+"번",1]]; }
      if(s===2){ const ok=!S.mv||S.cn; return [["서버가 본 주소",ADR[S.mv][1].split(":")[0],0],["연결",ok?"이어져요":"끊겨요",1]]; }
      if(s===3){ const w=wifi(S.dist), u=S.pol&&LTE>w?LTE:w; return [["와이파이",num1(w)+"Mbps",0],["지금 쓰는 속도",num1(u)+"Mbps",1]]; }
      if(s===4) return [["무선이 켜진 시간",pct(awake(S)),1],["한 시간에 배터리",num1(batt(S))+"%",1]];
      if(s===5) return [["함께 쓰는 사람",num(NU[S.nu])+"명",0],["한 사람 몫",num1(per(S))+"Mbps",1]];
      return [["왕복",ms(roam(S)),1],["나간 곳",S.rr?"현지":"서울",0]]; },
    steps:[
      {n:"칸",k:"직접 해보기",h:"땅을 칸으로 나눠 맡아요",legend:"육각형 칸으로 빈틈없이 덮는다고 보고 계산했어요. 넓이 600km², 인구 100만 명의 도시예요.",
       b:`<p>휴대폰은 가까운 <b>기지국</b>과 전파로 이야기해요. 기지국 하나가 맡는 땅을 <b>칸(셀)</b>이라고 해요. 칸을 작게 나누면 같은 전파를 더 많은 사람이 나눠 써요.</p>`,
       c:S=>{ const n=cells(RK[S.rk]); return ctl(range("칸의 반지름","rk",S.rk,0,4,1,RK[S.rk]+"km","0.5km","5km"))+`<p>기지국이 <b>${num(n)}개</b> 필요하고, 한 칸에 ${num(PPL/n)}명쯤 살아요. ${S.rk<2?"사람이 많은 도심은 이렇게 칸이 작아요.":"칸이 크면 기지국은 적지만 한 곳에 사람이 몰려요."}</p>`; },
       r:`그래서 도시는 칸이 작고 시골은 커요. 전파에 글자를 싣는 원리는 ‘신호’ 앱에서 다뤄요.`,
       scene:S=>{ const R=70+S.rk*32, pp=PPL/cells(RK[S.rk]), n=Math.max(3,Math.min(20,Math.round((Math.log10(pp)-2.5)*8))), t=tow("t0",-R*.25,-R*.25,{z:4}), c=part("crowd","cr",R*.3,R*.3,{w:R*.7,d:R*.6,n,z:4});
         return {B:[{id:"cell",x:-R,y:-R,z:0,w:2*R,d:2*R,h:4,axis:"z",p:hexP,tone:"acc thin"},t,c],L:[above(t,"기지국",{tone:"mute"}),{id:"pp",x:R*.3,y:R*.3+R*.3,z:4,dy:34,text:`이 칸에 ${num(pp)}명`,tone:"sun"}],W:[{p:[[-R*.25,-R*.25,4],[R*.3,R*.3,4]],tone:"road",flow:go2(1.2,"acc",2)}]}; }},
      {n:"넘겨주기",k:"직접 해보기",h:"옆 기지국이 더 세지면 넘겨줘요",legend:"신호 세기는 거리와 건물 때문에 흔들리는 값으로 만든 모형이에요.",
       b:`<p>A에서 B 쪽으로 가요. B의 신호가 더 세지면 연결을 B로 <b>넘겨줘요</b>(핸드오버).</p>`,
       c:S=>{ const all=ho(100,S.hm?3:0).n; return ctl(picks("언제 바꿀까요?","hm",["조금만 세져도","3dB 더 셀 때"],S.hm)+range("가는 길","pos",Math.round(S.pos),0,100,1,Math.round(S.pos)*20+"m","A 앞","B 앞")+playBtn("drive","달려 보기",16))+`<p>끝까지 가면 <b>${all}번</b> 바꿔요. ${S.hm?"여유를 두니 한 번에 넘어가요.":"신호가 들쭉날쭉해서 경계에서 <b>왔다 갔다</b> 해요."}</p>`; },
       r:`넘겨받을 기지국을 미리 준비시켜 통화가 안 끊겨요. 왔다 갔다를 핑퐁이라고 해요.`,
       scene:S=>{ const p=Math.round(S.pos), h=ho(p,S.hm?3:0), a=tow("tA",-260,-70), b=tow("tB",260,-70), ph=me(-260+S.pos*5.2,90), sa=sig(0,p), sb=sig(1,p), ba=part("bar","sa",-140,-70,{w:34,d:34,h:Math.max(4,(sa+115)*2.2),m:h.sv?"steel":"sun",grow:1}), bb=part("bar","sb",140,-70,{w:34,d:34,h:Math.max(4,(sb+115)*2.2),m:h.sv?"sun":"steel",grow:1});
         return {B:[a,b,ba,bb,ph],L:[under(a,"기지국 A"),under(b,"기지국 B"),{id:"la",x:-140,y:-70,z:ba.h,dy:-26,text:Math.round(sa)+"dBm",tone:h.sv?"mute":"sun"},{id:"lb",x:140,y:-70,z:bb.h,dy:-26,text:Math.round(sb)+"dBm",tone:h.sv?"sun":"mute"}],W:[{p:[[ph.x+20,90,2],[h.sv?260:-260,-70,2]],tone:"acc",flow:go2(.9,"acc",2)}],V:[[-260,90,0],[260,90,0]]}; }},
      {n:"주소",k:"직접 해보기",h:"주소가 바뀌면 연결은요?",
       b:`<p>서버는 <b>주소와 문 번호</b>로 연결을 알아봐요. 기지국을 옮기면 통신사가 주소를 지켜 주지만, 와이파이를 벗어나면 주소가 바뀌어요.</p>`,
       c:S=>{ const ok=!S.mv||S.cn; return ctl(picks("어디로 옮길까요?","mv",MV,S.mv)+picks("연결 방식","cn",["TCP","QUIC"],S.cn))+`<p>서버가 본 주소: ${ADR[S.mv][0]===ADR[S.mv][1]?"그대로":`${ADR[S.mv][0].split(":")[0]} → <b>${ADR[S.mv][1].split(":")[0]}</b>`}</p><p>${!S.mv?"주소가 그대로라 연결도 그대로예요.":S.cn?"주소는 바뀌었지만 <b>연결 번호</b>로 알아봐서 이어 가요.":"주소가 바뀌어 서버는 <b>다른 손님</b>으로 봐요. 처음부터 다시 연결해요."}</p>`; },
       r:`QUIC은 연결 번호를 따로 붙여서, 서버가 받아 주면 주소가 바뀌어도 이어 가요.`,
       scene:S=>{ const ok=!S.mv||S.cn, l=S.mv?part("routerO","old",-250,-30):tow("old",-250,-30), r=tow("new",250,-30), sv=part("server","sv",0,-230,{w:66,d:58,h:84,m:"acc"}), ph=me(130,110);
         return {B:[l,r,sv,ph],L:[under(l,S.mv?"집 와이파이":"기지국 A",{tone:"mute"}),under(r,S.mv?"기지국":"기지국 B",{tone:"mute"}),above(sv,"203.0.113.10",{tone:"mute"}),above(ph,ok?"연결이 이어져요":"연결이 끊겼어요",{tone:ok?"ok":"bad"})],
           W:[{p:[[-250,-30,2],[0,-230,2]],tone:"mute"},{p:[[130,110,2],[250,-30,2]],tone:"acc",flow:go2(.9,"sun",2)},{p:[[250,-30,2],[0,-230,2]],tone:ok?"acc":"cut",flow:ok?go2(1.2,"sun",2):null}]}; }},
      {n:"갈아타기",k:"직접 해보기",h:"약한 와이파이를 붙잡고 있으면",legend:"와이파이는 거리의 제곱만큼 느려진다고 어림했어요. 이동통신은 60Mbps로 두었어요.",
       b:`<p>집을 나서면 와이파이가 점점 약해져요. 휴대폰이 <b>약한 와이파이를 붙잡고</b> 있으면, 멀쩡한 이동통신을 두고도 느려져요.</p>`,
       c:S=>{ const w=wifi(S.dist), lte=S.pol&&LTE>w; return ctl(range("공유기에서 떨어진 거리","dist",S.dist,0,60,5,S.dist+"m","0m","60m")+picks("휴대폰의 규칙","pol",["와이파이 붙잡기","빠른 쪽 고르기"],S.pol))+`<p>와이파이 ${num1(w)}Mbps, 이동통신 ${LTE}Mbps. 지금은 <b>${lte?"이동통신":"와이파이"}</b>로 ${num1(lte?LTE:w)}Mbps를 써요.</p>`; },
       r:`휴대폰에 따라 와이파이가 약하면 이동통신을 함께 쓰는 기능이 있어요. 데이터 요금이 나갈 수 있으니 설정을 확인해요.`,
       scene:S=>{ const w=wifi(S.dist), lte=S.pol&&LTE>w, rt=part("routerO","rt",-280,-40), tw=tow("tw",250,-200), ph=me(-180+S.dist*7,100), bw=part("bar","bw",-60,-200,{w:40,d:40,h:Math.max(4,Math.min(150,w)),m:lte?"steel":"sun",grow:1}), bl=part("bar","bl",60,-200,{w:40,d:40,h:LTE,m:lte?"sun":"steel",grow:1});
         return {B:[rt,tw,bw,bl,ph],L:[under(rt,"집 공유기",{tone:"mute"}),under(tw,"기지국",{tone:"mute"}),{id:"lw",x:-60,y:-200,z:bw.h,dy:-26,text:"와이파이 "+num1(w)+"Mbps",tone:lte?"mute":"sun"},{id:"ll",x:60,y:-200,z:0,dy:40,text:"이동통신 "+LTE+"Mbps",tone:lte?"sun":"mute"}],
           W:[{p:[[ph.x+20,100,2],[lte?250:-280,lte?-200:-40,2]],tone:"acc",flow:go2(lte?.8:.8+60/Math.max(1,w),"sun",2)}]}; }},
      {n:"배터리",k:"직접 해보기",h:"자주 깨우면 배터리가 닳아요",legend:"한 번에 1초 보내고 10초 더 켜 두며, 1W(약하면 2W)와 15Wh 배터리로 어림했어요.",
       b:`<p>휴대폰은 보낼 게 있으면 무선 장치를 켜고, 다 보낸 뒤에도 <b>몇 초 더</b> 켜 둬요. 신호가 약하면 더 세게, 여러 번 보내야 해서 전기를 더 써요.</p>`,
       c:S=>ctl(picks("새 소식 확인","iv",IV.map(v=>v<60?v+"초마다":v/60+"분마다"),S.iv)+picks("신호","sg",["좋아요","약해요"],S.sg))+`<p>무선 장치가 <b>${pct(awake(S))}</b> 켜져 있어요. 한 시간에 배터리 <b>${num1(batt(S))}%</b>를 써요.</p>`,
       r:`그래서 휴대폰은 앱마다 따로 깨우지 않고, 알림을 한 통로로 모아 받아요.`,
       scene:S=>{ const ph=me(-330,0,{icon:"bolt",c:batt(S)>3?"var(--bad)":"#3b8152"}), tw=tow("tw",S.sg?-330:-330,S.sg?-230:-150,{st:S.sg?"bad":"ok"}), on=seq(24,i=>(i*5)%IV[S.iv]<TAIL+1), B=chart(on.map(v=>v?(S.sg?2:1):.05),{x:-60,y:60,sp:19,w:15,d:40,unit:60,id:"tl",lag:8,tone:i=>on[i]?(S.sg?"bad":"sun"):"steel"});
         return {B:[ph,tw,...B],L:[under(ph,"휴대폰"),above(tw,S.sg?"멀리 있는 기지국":"가까운 기지국",{tone:"mute"}),{id:"t0",x:B[0].x,y:60,z:0,dy:36,text:"0초",tone:"mute"},{id:"t1",x:B[23].x+15,y:60,z:0,dy:36,text:"2분",tone:"mute"},{id:"tt",x:B[12].x,y:60,z:130,dy:-20,text:"무선 장치가 켜진 때",tone:"sun"}],W:[{p:[[-330,0,2],[-330,S.sg?-230:-150,2]],tone:"acc",flow:go2(S.sg?1.6:.9,S.sg?"bad":"acc",2)}]}; }},
      {n:"붐빌 때",k:"직접 해보기",h:"경기장에서 인터넷이 느린 까닭",legend:"기지국 하나가 600Mbps를 나눠 준다고 보고 계산했어요.",
       b:`<p>기지국 하나가 쓰는 전파는 정해져 있어서 <b>함께 쓰는 사람 수로 나눠</b> 가져요. 경기장이나 축제처럼 한곳에 몰리면 한 사람 몫이 확 줄어요.</p>`,
       c:S=>ctl(range("함께 쓰는 사람","nu",S.nu,0,5,1,num(NU[S.nu])+"명","1명","2,000명")+picks("기지국","tw",["1개","2개","4개"],S.tw))+`<p>${num(CAP*[1,2,4][S.tw])}Mbps ÷ ${num(NU[S.nu])}명 = <b>${num1(per(S))}Mbps</b>${NU[S.nu]===1?" (휴대폰 한계 300Mbps)":""}. ${use(per(S))}</p>`,
       r:`그래서 큰 행사장에는 이동식 기지국 차를 세워 칸을 더 나눠요. 신호가 약한 칸 가장자리 사람은 더 느려요.`,
       scene:S=>{ const n=Math.max(1,Math.min(24,Math.round(Math.log10(NU[S.nu])*7))), c=part("crowd","cr",60,0,{w:230,d:200,n}), T=seq([1,2,4][S.tw],i=>tow("tw"+i,-260,(i-([1,2,4][S.tw]-1)/2)*110,{w:54,d:54,h:120,delay:i*60})), bad=per(S)<1.5;
         return {B:[c,...T],L:[under(c,`${num(NU[S.nu])}명`,{tone:"mute"}),{id:"pp",x:60,y:0,z:44,dy:-60,text:`한 사람 ${num1(per(S))}Mbps`,tone:bad?"bad":"sun"}],W:T.map(t=>({p:[[-260,t.y+27,2],[-55,0,2]],tone:"road",flow:go2(1.2,bad?"bad":"sun",2)}))}; }},
      {n:"로밍",k:"직접 해보기",h:"외국에서 쓰면 어디를 거칠까요?",legend:"직선거리의 1.3배 길이와 무선 구간 20ms로 어림했어요.",
       b:`<p>외국에서는 그 나라 통신사의 기지국을 빌려 써요. 그 통신사가 우리 통신사에 “이 손님 맞나요?” 하고 물은 뒤 이어 줘요. 이를 <b>로밍</b>이라고 해요.</p>`,
       c:S=>ctl(picks("있는 곳","ct",CT.map(c=>c[0]),S.ct)+picks("데이터가 나가는 곳","rr",["서울 집 통신사","현지에서 바로"],S.rr))+`<p>왕복 <b>${ms(roam(S))}</b>. ${S.rr?"집에서 쓸 때와 비슷해요.":`${CT[S.ct][0]}의 서버에 가는데도 서울을 오가요.`}</p>`,
       r:`보통은 집 통신사를 거쳐 나가요. 그래야 요금과 규칙을 그대로 쓸 수 있어요. 현지 유심이나 eSIM을 쓰면 현지에서 바로 나가요.`,
       scene:S=>{ const hm=part("tower","home",-290,-40,{w:84,d:76,h:110,icon:"globe"}), lt=tow("lt",150,-120), sv=part("server","sv",310,-150,{w:60,d:54,h:78,m:"acc"}), ph=me(150,90), b=part("bar","rt",60,250,{w:46,d:46,h:Math.max(4,roam(S)*.6),m:S.rr?"sun":"bad",grow:1}), C=[150,-120,2], H=[-290,-40,2], V=[310,-150,2];
         return {B:[hm,lt,sv,ph,b],L:[under(hm,"서울 집 통신사",{tone:"mute"}),above(lt,CT[S.ct][0]+" 통신사",{tone:"mute"}),under(sv,CT[S.ct][0]+" 서버",{tone:"mute"}),{id:"rl",x:60,y:250,z:b.h,dy:-26,text:"왕복 "+ms(roam(S)),tone:S.rr?"sun":"bad"}],
           W:[{p:[[150,90,2],C],tone:"acc",flow:go2(.8,"sun",2)},...(S.rr?[{p:[C,V],tone:"acc",flow:go2(.8,"sun",2)},{p:[C,H],tone:"mute"}]:[{p:[C,H],tone:"acc",flow:go2(2.4,"bad",3)},{p:[H,[-290,-230,2],[310,-230,2],V],tone:"acc",flow:go2(3,"bad",3)}])]}; }}
    ]};
})();
