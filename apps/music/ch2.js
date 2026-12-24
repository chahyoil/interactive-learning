"use strict";
/* ═════════ 2장 음과 화음 ═════════
   새 부품 세 개: music2Fork(소리굽쇠), music2Staff(오선), music2Tuner(튜너). 공용 도구는 music2Staff.kit에 숨겨 둬요. */
ART.music2Fork=(w,d,h,o)=>{ const m=mat(o,"steel"), a=o.sw||0, t=h*.2; let s=cube(0,0,0,w,d,t,MAT.card)+onF(w*.1,t*.22,w*.8,t*.56,d,"rgba(255,255,255,.35)",NOL);
  s+=cube(w*.43,d*.32,t,w*.14,d*.36,h*.2,m);
  for(const k of [0,1]) s+=cube(w*(k?.63:.22)+(k?a:-a),d*.3,t+h*.2,w*.15,d*.4,h*.6,m);
  return s+(o.text?word(o.text,"F",w/2,d,t*.5,o.fs||15,"#23211d"):""); };
SIZE.music2Fork=[70,50,120];
ART.music2Staff=(w,d,h,o)=>{ const g=h*.1, z0=h*.3, Y=d, zz=p=>z0+p*g/2, ns=o.notes||[], x0=w*.2, sp=ns.length>1?Math.min(34,(w*.93-x0)/(ns.length-1)):0, q=v=>v.toFixed(1);
  let s=cube(0,0,0,w,d,h,MAT.white);
  for(let k=0;k<5;k++) s+=line([[w*.04,Y,zz(k*2)],[w*.97,Y,zz(k*2)]],"#35445f",1.4);
  s+=word("높은음자리","F",w*.13,Y,zz(11),11,"#6b7a90");
  ns.forEach((n,i)=>{ const x=x0+i*sp, z=zz(n.p), [a,b]=P(x,Y,z), up=n.p<4;
    for(let k=0;k>=n.p;k-=2) s+=line([[x-11,Y,zz(k)],[x+11,Y,zz(k)]],"#35445f",1.4);
    for(let k=10;k<=n.p;k+=2) s+=line([[x-11,Y,zz(k)],[x+11,Y,zz(k)]],"#35445f",1.4);
    s+=line([[x+(up?g*.52:-g*.52),Y,z],[x+(up?g*.52:-g*.52),Y,z+(up?g*3.2:-g*3.2)]],"#23211d",1.5);
    s+=`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(g*.58)}" style="fill:${n.hot?"var(--sun)":"#23211d"};stroke:#23211d;stroke-width:1.4"/>`;
    if(n.a) s+=word(n.a>0?"♯":"♭","F",x-g*1.5,Y,z-g*.3,13,"#23211d"); });
  return s; };
SIZE.music2Staff=[300,16,120];
ART.music2Tuner=(w,d,h,o)=>{ const Y=d, cx=w/2, cz=h*.3, R=h*.52, c=Math.max(-50,Math.min(50,o.cents||0)), ok=Math.abs(o.cents||0)<=5, ang=v=>v/50*Math.PI*.38, pt=(v,r)=>[cx+Math.sin(ang(v))*r,Y,cz+Math.cos(ang(v))*r], q=v=>v.toFixed(1);
  const arc=(a,b,col,wd)=>line(Array.from({length:13},(_,i)=>pt(a+(b-a)*i/12,R)),col,wd);
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(w*.06,h*.07,w*.88,h*.86,Y,"#f7fafd",NOL)+arc(-50,50,"#9fb1c6",3)+arc(-5,5,"#3b8152",5);
  for(const v of [-50,-25,0,25,50]) s+=line([pt(v,R*.86),pt(v,R*1.08)],"#35445f",2);
  const [a,b]=P(cx,Y,cz), [e,f]=P(w*.86,Y,h*.84);
  s+=line([[cx,Y,cz],pt(c,R*.98)],ok?"#3b8152":"#d9482f",3.2)+`<circle class="n" cx="${q(a)}" cy="${q(b)}" r="3.5" style="fill:#24304a"/><circle class="n" cx="${q(e)}" cy="${q(f)}" r="3.6" style="fill:${ok?"#5fe08a":"#ffc94d"}"/>`;
  return s+(o.text?word(o.text,"F",cx,Y,h*.13,o.fs||15,"#1c2940"):""); };
SIZE.music2Tuner=[130,40,100];

ART.music2Staff.kit=(()=>{
  const TAU=2*Math.PI, DO=261.6256, hz=s=>DO*2**(s/12), mhz=m=>440*2**((m-69)/12), cents=r=>1200*Math.log2(r);
  const NAME=["도","도#","레","레#","미","파","파#","솔","솔#","라","라#","시"], FL=["도","레♭","레","미♭","미","파","솔♭","솔","라♭","라","시♭","시"], BLK=[1,3,6,8,10];
  const LET=["도","레","미","파","솔","라","시"], NAT=[0,2,4,5,7,9,11], MAJS=[0,2,4,5,7,9,11], MAJ=[2,2,1,2,2,2,1], MIN=[2,1,2,2,1,2,2], PEN=[2,2,3,2,3];
  const mod=(a,n)=>((a%n)+n)%n, f1=v=>(Math.round(v*10)/10).toFixed(1), f2=v=>(Math.round(v*100)/100).toFixed(2);
  // 글자를 따라 이름 붙이기: 으뜸 글자 번호 l, 으뜸 반음 r, 쌓은 간격(반음)과 글자 건너뛴 수
  const spell=(l,r,semis,skips)=>semis.map((s,i)=>{ const li=(l+skips[i])%7, d=mod(r+s-NAT[li],12); return LET[li]+(d===0?"":d===1?"#":d===11?"♭":d===2?"##":d===10?"♭♭":""); });
  const stairs=(r,p)=>{ const a=[r]; for(const v of p) a.push(a.at(-1)+v); return a; };
  // 건반: from(반음 번호)부터 n개. on(s)는 색, hit는 눌렀을 때 바뀌는 값 이름, face(s)는 흰 건반 글자
  const keys=(o={})=>{ const {from=0,n=13,x0=-230,y=-90,w=30,dd=150,id="k",hit,on=()=>"",face=s=>NAME[mod(s,12)]}=o, B=[], bk=[]; let wi=0;
    for(let s=from;s<from+n;s++){ if(BLK.includes(mod(s,12))) bk.push([s,wi]); else { B.push({id:id+s,x:x0+wi*w,y,z:0,w:w-1,d:dd,h:24,tone:on(s),face:face(s),fs:o.fs||14,...(hit?{hit:[hit,s]}:{})}); wi++; } }
    for(const [s,at] of bk) B.push({id:id+s,x:x0+at*w-8,y,z:24,w:16,d:dd*.6,h:14,tone:on(s)||"dark",...(hit?{hit:[hit,s]}:{})});
    return B; };
  const at=(B,s,id="k")=>{ const b=B.find(q=>q.id===id+s); return [b.x+b.w/2,b.y+b.d/2,b.z+b.h]; };
  // 간격 줄: 반음 수만큼 넓은 칸. 온(2) 반(1)
  const strip=(ints,o={})=>{ const {x=-230,y=100,u=26,lit=ints.length,id="iv"}=o; let c=x; return ints.map((n,i)=>{ const b={id:id+i,x:c,y,z:0,w:n*u-4,d:30,h:20,face:n===2?"온":n===1?"반":String(n),fs:12,tone:i<lit?"acc":"ghost"}; c+=n*u; return b; }); };
  // 소리: 단추로 재생 중일 때만 이어서 울리고, 건반을 누르면 짧게 울려요. 소리 장치가 없으면 그림만 움직여요.
  const SND=(()=>{ let ac=null, bus=null, vs=[], me=null, timer=0;
    const ctx=()=>{ if(typeof AudioContext==="undefined") return null; try{ ac=ac||new AudioContext(); if(ac.state==="suspended") ac.resume(); }catch(e){ ac=null; } return ac; };
    const hush=()=>{ if(timer) clearInterval(timer); timer=0; me=null; if(!bus) return; const t=ac.currentTime, b=bus, v=vs; bus=null; vs=[]; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0,t,.015); for(const o of v) o.osc.stop(t+.12); setTimeout(()=>b.disconnect(),160); };
    const open=()=>{ if(!playing||me===playing) return false; hush(); me=playing; if(ctx()){ try{ bus=ac.createGain(); bus.gain.value=1; bus.connect(ac.destination); timer=setInterval(()=>{ if(playing!==me||document.hidden) hush(); },40); }catch(e){ bus=null; } } return true; };
    const hold=list=>{ open(); if(!bus) return; const t=ac.currentTime; while(vs.length<list.length){ const osc=ac.createOscillator(), g=ac.createGain(); osc.type="triangle"; osc.frequency.value=list[vs.length][0]; g.gain.value=0; osc.connect(g); g.connect(bus); osc.start(); vs.push({osc,g}); }
      vs.forEach((v,i)=>{ const [f,a]=list[i]||[0,0]; if(f) v.osc.frequency.setTargetAtTime(f,t,.015); v.g.gain.setTargetAtTime(a,t,.02); }); };
    const note=(f,len=.45,vol=.08)=>{ if(!ctx()) return; try{ const t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain(); o.type="triangle"; o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.02); g.gain.exponentialRampToValueAtTime(.0004,t+len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+len+.03); }catch(e){} };
    // starts(초) 목록의 때가 되면 fn(번호)를 불러요. end(초)가 지나면 false
    const timed=(S,dt,starts,end,fn)=>{ if(open()){ S.t=0; S.bi=-1; } S.t+=dt; let i=-1; starts.forEach((s,k)=>{ if(s<=S.t) i=k; }); if(i!==S.bi){ S.bi=i; if(i>=0) fn(i); } return S.t<end; };
    const beat=(S,dt,sec,n,fn)=>timed(S,dt,Array.from({length:n},(_,i)=>i*sec),n*sec+sec*.4,fn);
    return {hush,hold,note,timed,beat};
  })();
  return {TAU,DO,hz,mhz,cents,NAME,FL,LET,NAT,MAJS,MAJ,MIN,PEN,mod,f1,f2,spell,stairs,keys,at,strip,SND};
})();

/* ═════════ 기존 harmony 레슨에 두 단계 더하기 ═════════ */
{ const {hz,NAME,keys,at,SND,f1}=ART.music2Staff.kit;
  const OC=[["한 옥타브",2,1],["완전5도",3,2],["장3도",5,4],["반음",16,15]];
  const meet=([,p,q])=>{ let n=0; for(let k=1;k<=6;k++) if((k*p)%q===0&&k*p/q<=12) n++; return n; };
  const IVN=["완전1도","단2도","장2도","단3도","장3도","완전4도","증4도","완전5도","단6도","장6도","단7도","장7도","완전8도"], DEG=[1,2,2,3,3,4,4,5,6,6,7,7,8], JR=[[1,1],[16,15],[9,8],[6,5],[5,4],[4,3],[45,32],[3,2],[8,5],[5,3],[9,5],[15,8],[2,1]];
  const lx=n=>-224+Math.log2(n)*104;
  const H=KEEP["harmony"];
  H.changed=(S,k)=>{ if(k==="ni") SND.note(hz(S.ni),.5); };
  more(H,{init:{oc:0,ni:7},
    acts:{oct:(S,dt)=>{ const [,p,q]=OC[S.oc]; SND.hold([[220,.06],[220*p/q,.06]]); S.t+=dt; },
      ivl:(S,dt)=>{ SND.hold([[hz(0),.06],[hz(S.ni),.06]]); S.t+=dt; }},
    goals:[["옥타브가 같게 들리는 까닭",0],["음정에 이름 붙이기",1]],
    steps:[
    {n:"옥타브",k:"직접 해보기",h:"왜 높은 도도 ‘도’일까요",legend:"각 음의 배음(1배, 2배, …)을 실제로 곱해서 겹침을 셌어요.",
     b:`<p>한 옥타브 위의 도는 이름이 같아요. 진동수가 <b>정확히 2배</b>라서, 위 음의 배음이 모두 아래 음의 배음과 겹치기 때문이에요.</p>`,
     c:S=>{ const o=OC[S.oc], m=meet(o); return ctl(picks("위 음","oc",OC.map(v=>v[0]),S.oc)+GAP+playBtn("oct","함께 듣기",16))+`<p>${o[0]}(${o[1]} : ${o[2]})은 위 음의 여섯 배음 중 <b>${m}개</b>가 겹쳐요. ${m===6?"모두 겹쳐서 한 음처럼 들려요.":m>=3?"절반쯤 겹쳐서 잘 어울려요.":m?"조금만 겹쳐요.":"하나도 겹치지 않아요."}</p>`; },
     r:`겹치는 배음이 많을수록 두 소리가 한 소리처럼 녹아들어요. 그래서 옥타브는 이름이 같아요.`,
     hud:S=>[["겹치는 배음",meet(OC[S.oc])+" / 6",1],["위 음 비율",`${OC[S.oc][1]} : ${OC[S.oc][2]}`,0]],
     scene:S=>{ const [,p,q]=OC[S.oc], r=p/q, B=[], W=[], hit=k=>(k*p)%q===0&&k*p/q<=12;
       for(let k=1;k<=12;k++) B.push({id:"lo"+k,x:lx(k),y:-90,z:0,w:14,d:40,h:8+60/k,tone:[1,2,3,4,5,6].some(j=>j*p===k*q)?"sun":"",grow:1});
       for(let k=1;k<=6;k++){ B.push({id:"up"+k,x:lx(k*r),y:40,z:0,w:14,d:40,h:8+60/k,tone:hit(k)?"sun":"acc",grow:1}); if(hit(k)) W.push({p:[[lx(k*r)+7,-50,2],[lx(k*r)+7,40,2]],tone:"sun"}); }
       return {B,W,L:[{id:"l1",x:-224,y:-90,z:70,dy:-30,text:"아래 음의 배음",tone:"mute"},{id:"l2",x:-224,y:40,z:70,dy:-30,text:"위 음의 배음",tone:"mute"}],V:[[-240,-100,0],[180,70,0]]}; }},
    {n:"음정 이름",k:"직접 해보기",h:"도에서 몇 번째 음일까요",legend:"평균율은 2의 12제곱근으로, 순정률은 간단한 분수로 계산했어요.",
     b:`<p>두 음 사이의 거리를 <b>음정</b>이라고 하고 ‘도’라는 말로 세어요. 도에서 솔은 도·레·미·파·솔이니 <b>5도</b>예요. 건반을 눌러 보세요.</p>`,
     c:S=>{ const n=S.ni, [p,q]=JR[n]; return ctl(playBtn("ivl","두 음 함께 듣기",16))+`<p><b>${IVN[n]}</b> (${DEG[n]}도, 반음 ${n}개)<br>순정률 ${p} : ${q} = ${(p/q).toFixed(4)}<br>평균율 2<sup>${n}/12</sup> = ${(2**(n/12)).toFixed(4)}</p>`; },
     r:`두 값은 거의 같지만 조금 달라요. 5도는 1.5와 1.4983으로 약 2센트 차이예요.`,
     hud:S=>[["음정",IVN[S.ni],1],["진동수",`${f1(hz(0))} · ${f1(hz(S.ni))}Hz`,0]],
     scene:S=>{ const n=S.ni, B=keys({n:13,x0:-160,w:40,face:s=>{ const i=[0,2,4,5,7,9,11,12].indexOf(s); return i<0?"":String(i+1); },on:s=>s===n?"acc":s===0?"sun":"",hit:"ni",fs:18}); return {B,L:[{...above(B.find(b=>b.id==="k"+n),IVN[n],{tone:"sun",dy:-36})}],V:[[-170,-100,0],[170,70,60]]}; }}
  ]});
}

/* ═════════ 음계란 무엇일까 ═════════ */
const SCALE_=(()=>{
  const {TAU,DO,hz,cents,NAME,FL,MAJ,MIN,PEN,MAJS,mod,f1,f2,stairs,keys,at,strip,SND}=ART.music2Staff.kit;
  const nm=(s,fl)=>(fl?FL:NAME)[mod(s,12)];
  const ROOTS=[["도",0],["레",2],["솔",7],["파",5]], MROOT=[["도",0],["레",2],["미",4],["라",9]];
  const flatOf=(md,r)=>md?(r===0||r===2):r===5, scaleOf=(md,r)=>stairs(r,md?MIN:MAJ);
  const PN=[["오음계 (도 레 미 솔 라)",[0,2,4,7,9]],["검은 건반 오음계",[1,3,6,8,10]],["장음계 (일곱 음)",MAJS]];
  const close=ns=>{ const a=[...ns,ns[0]+12], r=new Set(); for(let i=1;i<a.length;i++) if(a[i]-a[i-1]===1){ r.add(a[i-1]); r.add(a[i]); } return r; };
  const EQM=[0,2,4,5,7,9,11,12], JU=[[1,1],[9,8],[5,4],[4,3],[3,2],[5,3],[15,8],[2,1]], NMS=["도","레","미","파","솔","라","시","높은 도"];
  const SC=[["장음계",[0,200,400,500,700,900,1100],"서양 음악에서 가장 흔한 음계예요."],["오음계",[0,200,400,700,900],"여러 나라의 민요에서 널리 쓰여요."],["가믈란 슬렌드로(어림)",[0,240,480,720,960],"한 옥타브를 거의 다섯으로 나눠요. 피아노로는 못 쳐요."],["아랍 라스트(어림)",[0,200,350,500,700,900,1050],"셋째와 일곱째 음이 반음의 반쯤 더 낮아요."]];
  const PAT=[["장음계",MAJ],["단음계",MIN],["오음계",PEN],["온음음계",[2,2,2,2,2,2]],["블루스 음계",[3,2,1,1,3,2]],["반음계",Array(12).fill(1)]];
  const PRE=[["장음계",[0,2,4,5,7,9,11]],["단음계",[0,2,3,5,7,8,10]],["오음계",[0,2,4,7,9]],["온음음계",[0,2,4,6,8,10]],["블루스",[0,3,5,6,7,10]]];
  const pick=S=>S.mk.flatMap((v,i)=>v?[i]:[]), ints=sel=>sel.length<2?[]:sel.map((s,i)=>(i+1<sel.length?sel[i+1]:sel[0]+12)-s);
  const kind=S=>{ const a=ints(pick(S)), p=PAT.find(([,x])=>JSON.stringify(x)===JSON.stringify(a)); return p?p[0]:"나만의 음계"; };
  const cur=S=>S.step===2?scaleOf(0,ROOTS[S.rt][1]):scaleOf(S.md,MROOT[S.r4][1]);
  const ring=(c,r=150)=>{ const a=c/1200*TAU-TAU*3/8; return [r*Math.cos(a),r*Math.sin(a)]; };
  return {id:"scale",title:"음계란 무엇일까",sub:"음을 높이 순서로 늘어놓는 규칙을 건반에서 직접 찾아봐요.",legend:SIM,key:"음계 온음 반음 장음계 단음계 오음계 순정률 평균율 건반",
    init:()=>({step:0,t:0,bi:-1,nt:0,wh:0,rt:0,up:7,md:0,r4:0,pn:0,tm:0,fd:260,dg:4,sc:0,mk:[1,0,1,0,1,1,0,1,0,1,0,1],tg:-1}),
    enter:S=>{ SND.hush(); S.t=0; S.bi=-1; if(S.step===0||S.step===1) S.nt=Math.min(S.nt,22); },
    changed:(S,k)=>{ if(k==="nt") SND.note(hz(S.nt)); else if(k==="dg") SND.note(S.fd*(S.tm?JU[S.dg][0]/JU[S.dg][1]:2**(EQM[S.dg]/12)),.5); else if(k==="tg"){ if(S.tg<12) S.mk[S.tg]=1-S.mk[S.tg]; SND.note(hz(S.tg)); } },
    acts:{climb:(S,dt)=>SND.beat(S,dt,.3,13,i=>{ S.nt=i; SND.note(hz(i),.4); }),
      pair:(S,dt)=>{ const k=S.wh?2:1, a=S.nt+k>24?S.nt-k:S.nt; return SND.beat(S,dt,.6,6,i=>SND.note(hz(i%2?a+k:a),.5)); },
      sc3:(S,dt)=>{ const n=cur(S); return SND.beat(S,dt,.32,8,i=>{ S.up=i; SND.note(hz(n[i]),.45); }); },
      pent:(S,dt)=>{ const n=PN[S.pn][1]; return SND.beat(S,dt,.4,n.length+1,i=>SND.note(hz(i<n.length?n[i]:n[0]+12),.45)); },
      tone6:(S,dt)=>{ const [p,q]=JU[S.dg]; SND.hold([[S.fd*(S.tm?p/q:2**(EQM[S.dg]/12)),.09]]); S.t+=dt; },
      world:(S,dt)=>{ const c=[...SC[S.sc][1],1200]; return SND.beat(S,dt,.45,c.length,i=>SND.note(DO*2**(c[i]/1200),.5)); },
      mine:(S,dt)=>{ const p=pick(S); if(!p.length) return false; const n=[...p,p[0]+12]; return SND.beat(S,dt,.32,n.length,i=>SND.note(hz(n[i]),.45)); },
      clr:S=>{ S.mk=Array(12).fill(0); },
      ...Object.fromEntries(PRE.map((p,i)=>["m"+i,S=>{ S.mk=Array.from({length:12},(_,k)=>p[1].includes(k)?1:0); }]))},
    goals:[["음을 높이 순서로 놓기",0],["온음과 반음",1],["장음계의 규칙",2],["단음계의 느낌",3],["다섯 음만 쓰는 음계",4],["음 사이의 비율",5],["나라마다 다른 음계",6],["내 음계 만들기",7]],
    hud:S=>{ const n=cur(S), nt=S.nt, k=S.wh?2:1, P=PN[S.pn][1], f=S.fd, [p,q]=JU[S.dg], eq=f*2**(EQM[S.dg]/12), ju=f*p/q, sc=SC[S.sc], pk=pick(S); return [
      [["누른 음",NAME[mod(nt,12)],1],["진동수",Math.round(hz(nt))+"Hz",1],["처음 도의",(2**(nt/12)).toFixed(3)+"배",0]],
      [["간격",S.wh?"온음 (2칸)":"반음 (1칸)",1],["비율",(2**(k/12)).toFixed(4),0]],
      [["음계",ROOTS[S.rt][0]+" 장음계",1],["소리 낸 음",S.up+1+"개",0]],
      [["음계",MROOT[S.r4][0]+(S.md?" 단음계":" 장음계"),1],["셋째 음",n[2]-n[0]+"칸 위",1]],
      [["음 개수",P.length+"개",1],["부딪히는 곳",close(P).size/2+"곳",1]],
      [[NMS[S.dg],Math.round(S.tm?ju:eq)+"Hz",1],["평균율과 순정률",`${Math.round(eq)} · ${Math.round(ju)}Hz`,0]],
      [["음 개수",sc[1].length+"개",1],["건반에 없는 음",sc[1].filter(c=>c%100).length+"개",1]],
      [["고른 음",pk.length+"개",1],["이름",kind(S),1]]][S.step]; },
    steps:[
      {n:"음 줄 세우기",k:"직접 해보기",h:"건반은 음을 높이 순서로 늘어놓아요",
       b:`<p>건반은 왼쪽이 낮은 음, 오른쪽이 높은 음이에요. 이렇게 음을 높이 순서로 늘어놓은 줄이 <b>음계</b>의 바탕이에요. 건반을 눌러 보세요.</p>`,
       c:S=>ctl(playBtn("climb","한 칸씩 올라가기",16))+`<p><b>${NAME[mod(S.nt,12)]}</b>은 ${f1(hz(S.nt))}Hz예요. 한 칸 오를 때마다 진동수가 약 6%씩 늘어요(×1.0595).</p>`,
       r:`건반 열두 칸을 오르면 진동수가 정확히 2배가 되어 같은 이름의 음으로 돌아와요.`,
       scene:S=>{ const B=keys({n:25,x0:-225,w:30,on:s=>s===S.nt?"acc":"",hit:"nt"}); return {B,L:[above(B.find(b=>b.id==="k"+S.nt),`${NAME[mod(S.nt,12)]} ${Math.round(hz(S.nt))}Hz`,{tone:"sun",dy:-34})],V:[[-230,-90,0],[225,70,60]]}; }},
      {n:"온음과 반음",k:"직접 해보기",h:"바로 옆은 반음, 하나 건너면 온음",
       b:`<p>건반에서 바로 이웃한 두 음(검은 건반 포함)의 간격이 <b>반음</b>이에요. 한 칸 건너뛰면 반음 둘, 즉 <b>온음</b>이에요.</p>`,
       c:S=>{ const k=S.wh?2:1, a=S.nt+k>24?S.nt-k:S.nt, b=a+k, wa=!NAME[mod(a,12)].includes("#"), wb=!NAME[mod(b,12)].includes("#"); return ctl(picks("간격","wh",["반음","온음"],S.wh)+GAP+playBtn("pair","두 음 듣기",16))+`<p>${NAME[mod(a,12)]} → ${NAME[mod(b,12)]}: ${f1(hz(a))}Hz → ${f1(hz(b))}Hz, 비율 <b>${(2**(k/12)).toFixed(4)}</b>배예요.${k===1&&wa&&wb?" 검은 건반이 없어도 반음이에요.":""}</p>`; },
       r:`미와 파, 시와 도는 사이에 검은 건반이 없어요. 둘은 이웃해 있어서 반음이에요.`,
       scene:S=>{ const k=S.wh?2:1, a=S.nt+k>24?S.nt-k:S.nt, b=a+k, B=keys({n:25,x0:-225,w:30,on:s=>s===a?"sun":s===b?"acc":"",hit:"nt"}), [ax,ay]=at(B,a), [bx]=at(B,b); return {B,W:[{p:[[ax,ay,60],[bx,ay,60]],tone:"sun thick",arrow:1,over:1}],L:[{id:"gap",x:(ax+bx)/2,y:ay,z:60,dy:-24,text:S.wh?"온음 (2칸)":"반음 (1칸)",tone:"sun"}],V:[[-230,-90,0],[225,70,60]]}; }},
      {n:"장음계",k:"직접 해보기",h:"온·온·반·온·온·온·반으로 올라가요",
       b:`<p>한 음에서 <b>온 온 반 온 온 온 반</b> 간격으로 올라가면 <b>장음계</b>(도레미파솔라시도)예요. 시작음이 바뀌어도 간격 규칙은 같아요.</p>`,
       c:S=>{ const n=cur(S), fl=flatOf(0,ROOTS[S.rt][1]); return ctl(picks("시작음","rt",ROOTS.map(r=>r[0]),S.rt)+range("올라간 칸","up",S.up,0,7,1,S.up+"칸","시작음","한 옥타브")+playBtn("sc3","음계 듣기",16))+`<p>${n.slice(0,S.up+1).map(s=>nm(s,fl)).join(" ")}${S.up>=7?"<br>"+ROOTS[S.rt][0]+"에서 시작해도 규칙은 그대로예요.":""}</p>`; },
       scene:S=>{ const n=cur(S), B=keys({n:25,x0:-225,y:-100,w:30,on:s=>{ const i=n.indexOf(s); return i<0||i>S.up?"":i===0||i===S.up&&S.up===7?"sun":"acc"; }}); return {B:[...B,...strip(MAJ,{x:-225,y:90,lit:S.up})],V:[[-230,-100,0],[225,125,60]]}; }},
      {n:"단음계",k:"직접 해보기",h:"셋째 음이 낮아지면 어두워져요",
       b:`<p>간격을 <b>온 반 온 온 반 온 온</b>으로 바꾸면 <b>단음계</b>예요. 장음계보다 셋째 음이 반음 낮아서 어둡고 차분하게 들려요.</p>`,
       c:S=>{ const n=cur(S), fl=flatOf(S.md,MROOT[S.r4][1]); return ctl(picks("음계","md",["장음계","단음계"],S.md)+GAP+picks("시작음","r4",MROOT.map(r=>r[0]),S.r4)+playBtn("sc3","음계 듣기",16))+`<p>${n.map(s=>nm(s,fl)).join(" ")}<br>빨간 건반이 셋째 음이에요. 시작음에서 반음 <b>${n[2]-n[0]}개</b> 위에 있어요.</p>`; },
       scene:S=>{ const n=cur(S), p=playing?.name==="sc3"?S.up:-1, B=keys({n:25,x0:-225,y:-110,w:30,on:s=>{ const i=n.indexOf(s); return i<0?"":i===2?"bad":i===0||i===7?"sun":i===p?"sun":"acc"; }}); return {B:[...B,...strip(MAJ,{x:-225,y:76,id:"iv",lit:S.md?0:7}),...strip(MIN,{x:-225,y:150,id:"jv",lit:S.md?7:0})],V:[[-230,-110,0],[225,185,60]]}; }},
      {n:"오음계",k:"직접 해보기",h:"반음 없이 다섯 음만 써요",
       b:`<p>일곱 음에서 서로 부딪히기 쉬운 음을 빼고 다섯 음만 쓰는 <b>오음계</b>가 있어요. 반음 간격이 없어서 어떻게 눌러도 잘 어울려요.</p>`,
       c:S=>{ const P=PN[S.pn][1], k=close(P).size/2; return ctl(picks("음계","pn",PN.map(p=>p[0]),S.pn)+GAP+playBtn("pent","음계 듣기",16))+`<p>음은 <b>${P.length}개</b>예요. 반음으로 이웃한 곳이 <b>${k}곳</b>${k?"이라 빨간 건반끼리 조금 부딪혀요.":"이라 부딪히는 곳이 없어요."}</p>`; },
       r:`한국, 중국, 스코틀랜드 같은 여러 곳의 옛 노래에서 오음계를 많이 찾을 수 있어요.`,
       scene:S=>{ const P=PN[S.pn][1], cl=close(P), p=playing?.name==="pent"?S.bi:-1, B=keys({n:13,x0:-160,w:40,y:-80,fs:16,hit:"nt",on:s=>{ const i=P.indexOf(s===12?0:s); if(i<0||(s===12&&P[0]!==0)) return ""; return i===p||(s===12&&p===P.length)?"sun":cl.has(s)?"bad":"acc"; }}); return {B,V:[[-170,-90,0],[170,80,60]]}; }},
      {n:"음 사이 비율",k:"직접 해보기",h:"음의 진동수는 곱셈으로 정해져요",legend:"평균율은 2의 12제곱근, 순정률은 분수로 직접 곱했어요.",
       b:`<p>음계의 음은 기준 도에 일정한 수를 곱해서 얻어요. <b>평균율</b>은 한 칸마다 2<sup>1/12</sup>배, <b>순정률</b>은 9:8, 5:4, 3:2 같은 간단한 비율이에요.</p>`,
       c:S=>{ const [p,q]=JU[S.dg], e=2**(EQM[S.dg]/12), eq=S.fd*e, ju=S.fd*p/q, d=cents(ju/eq); return ctl(picks("방식","tm",["평균율","순정률"],S.tm)+range("기준 도","fd",S.fd,220,330,10,S.fd+"Hz","낮게","높게")+playBtn("tone6","이 음 듣기",16))+`<p>막대를 눌러 음을 골라요. <b>${NMS[S.dg]}</b>: 평균율 ${S.fd} × ${e.toFixed(4)} = ${f1(eq)}Hz, 순정률 ${S.fd} × ${p}/${q} = ${f1(ju)}Hz${Math.abs(d)<.05?"로 같아요.":`로 ${Math.abs(d).toFixed(1)}센트 ${d>0?"높아요":"낮아요"}.`}</p>`; },
       scene:S=>{ const B=JU.map(([p,q],i)=>{ const f=S.fd*(S.tm?p/q:2**(EQM[i]/12)); return {id:"fb"+i,x:-208+i*52,y:-20,z:0,w:40,d:50,h:f*.28,face:NMS[i].replace("높은 ",""),fs:17,top:String(Math.round(f)),ts:14,tone:i===S.dg?"acc":"",hit:["dg",i]}; }); return {B,V:[[-215,-30,0],[200,40,200]]}; }},
      {n:"나라마다",k:"직접 해보기",h:"음계는 나라마다 달라요",legend:"가믈란과 라스트의 음 위치는 대표적인 어림값이에요. 실제 연주는 조금씩 달라요.",
       b:`<p>일곱 음 말고도 많은 음계가 있어요. 한 옥타브를 자르는 방법이 다르기 때문이에요. 둥근 판에서 음의 자리를 보세요. 숫자는 센트(반음이 100)예요.</p>`,
       c:S=>{ const s=SC[S.sc], off=s[1].filter(c=>c%100).length; return ctl(picks("음계","sc",SC.map(x=>x[0].split("(")[0]),S.sc)+GAP+playBtn("world","음계 듣기",16))+`<p>${s[2]} 음은 <b>${s[1].length}개</b>예요.${off?` 빨간 음 ${off}개는 피아노 건반 사이에 있어요.`:" 모두 건반으로 칠 수 있어요."}</p>`; },
       scene:S=>{ const c=SC[S.sc][1], p=playing?.name==="world"?S.bi:-1, B=[]; for(let i=0;i<12;i++) if(!c.includes(i*100)){ const [x,y]=ring(i*100); B.push({id:"g"+i,x:x-9,y:y-9,z:0,w:18,d:18,h:6,...CYL,tone:"ghost"}); } c.forEach((v,i)=>{ const [x,y]=ring(v); B.push({id:"n"+i,x:x-20,y:y-20,z:0,w:40,d:40,h:22,...CYL,tone:i===p?"sun":v%100?"bad":"acc",top:String(v),ts:12}); }); return {B,V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,0]]}; }},
      {n:"음계 만들기",k:"직접 해보기",h:"건반을 눌러 나만의 음계를 만들어요",
       b:`<p>한 옥타브 안에서 음을 골라 보세요. 고른 음 사이의 간격이 정해진 규칙이 되면 그것이 곧 <b>음계</b>예요. 밑의 단추로 잘 알려진 음계를 불러올 수도 있어요.</p>`,
       c:S=>{ const p=pick(S), a=ints(p); return ctl(`<div class="picks">${PRE.map((x,i)=>`<button type="button" data-act="m${i}">${x[0]}</button>`).join("")}<button type="button" data-act="clr">비우기</button></div>`+GAP+playBtn("mine","내 음계 듣기",16))+`<p>${p.length<2?"건반을 눌러 음을 두 개 이상 골라 보세요.":`간격 ${a.join(" ")} → <b>${kind(S)}</b>`}</p>`; },
       r:`같은 간격 규칙으로 12개의 시작음 어디에서든 음계를 만들 수 있어요.`,
       scene:S=>{ const p=pick(S), a=ints(p), q=playing?.name==="mine"?S.bi:-1, B=keys({n:13,x0:-160,w:40,y:-90,fs:16,hit:"tg",on:s=>{ const i=p.indexOf(s); if(s===12&&p.length&&p[0]===0) return q===p.length?"sun":"acc"; return i<0?"":i===q||i===0?"sun":"acc"; }}); return {B:[...B,...strip(a,{x:-160,y:110,u:26,id:"mv"})],V:[[-170,-90,0],[170,150,60]]}; }}
    ]};
})();

/* ═════════ 코드가 쌓이는 법 ═════════ */
const CHORD=(()=>{
  const {hz,NAME,LET,NAT,mod,f1,spell,keys,at,SND}=ART.music2Staff.kit;
  const WT=[0,1,.6,.2,.12,.08,.9];   // 두 음의 거리(반음 0~6)마다 정한 부딪힘 값
  const clash=ps=>{ let t=0; for(let i=0;i<ps.length;i++) for(let j=0;j<i;j++){ let d=Math.abs(ps[i]-ps[j])%12; if(d>6) d=12-d; t+=WT[d]; } return t; };
  const LAD=["도","레","미","파","솔","라","시","도","레","미","파"], LADS=[0,2,4,5,7,9,11,12,14,16,17];
  const QT=[["장3화음 (밝아요)",[0,4,7],"4 : 5 : 6"],["단3화음 (어두워요)",[0,3,7],"10 : 12 : 15"],["감3화음 (불안해요)",[0,3,6],""],["증3화음 (떠 있어요)",[0,4,8],""]];
  const LATIN=["C","D","E","F","G","A","B"], LAT12=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  const CQ=[["",[0,4,7],[0,2,4],"장3화음"],["m",[0,3,7],[0,2,4],"단3화음"],["dim",[0,3,6],[0,2,4],"감3화음"],["7",[0,4,7,10],[0,2,4,6],"딸림7화음"]];
  const FN=[["으뜸화음 (I)","C",[0,4,7],"집이에요. 여기서 끝나면 마무리된 느낌이 나요.",18,"안정"],["버금딸림화음 (IV)","F",[5,9,12],"집을 떠나는 길이에요. 열린 느낌이 나요.",64,"열림"],["딸림화음 (V)","G",[7,11,14],"집으로 돌아가고 싶어져요. 긴장이 가장 커요.",110,"긴장"]];
  const CH6=[["C",0,[0,4,7]],["Dm",2,[0,3,7]],["Em",4,[0,3,7]],["F",5,[0,4,7]],["G",7,[0,4,7]],["Am",9,[0,3,7]]];
  const PRE=[["C G Am F",[0,4,5,3]],["C F G C",[0,3,4,0]],["Am F C G",[5,3,0,4]],["Dm G C C",[1,4,0,0]]];
  const END=[()=>"으뜸으로 끝나서 <b>마친 느낌</b>이에요.",null,null,null,()=>"딸림으로 끝나서 <b>이어질 것 같은</b> 느낌이에요.",()=>"으뜸과 닮은 라 단조라서 조금 슬프게 <b>마친 느낌</b>이에요."];
  const RS=[[7,11,14,17],[7,12,14,17],[7,12,14,16],[7,12,12,16]], HOME=[0,4,7], loose=v=>v.filter(s=>!HOME.includes(mod(s,12))).length;
  const TET=[["장3화음",[0,4,7],"","밝고 곧아요."],["장7화음",[0,4,7,11],"maj7","맑고 부드러워요. 조금 몽환적이에요."],["딸림7화음",[0,4,7,10],"7","뭔가 이어질 듯 긴장돼요."],["단7화음",[0,3,7,10],"m7","차분하고 부드러워요."]];
  const TGT=[["F",[5,9,12]],["G",[7,11,14]],["Am",[9,12,16]]], BASE=[12,16,19];
  const names=(root,semis,skips)=>{ const li=NAT.indexOf(mod(root,12)); return li>=0?spell(li,mod(root,12),semis,skips):semis.map(s=>NAME[mod(root+s,12)]); };
  const voice=(tg,iv)=>{ const p=TGT[tg][1], n=[[p[0],p[1],p[2]],[p[1],p[2],p[0]+12],[p[2],p[0]+12,p[1]+12]][iv]; let best=null; for(const k of [-12,0,12]){ const m=n.map(v=>v+k); if(m[0]<0||m[2]>24) continue; const d=m.reduce((a,v,i)=>a+Math.abs(v-BASE[i]),0); if(!best||d<best[1]) best=[m,d]; } return best; };
  const seg=(a,b)=>{ const ax=a.x+a.w/2, ay=a.y+a.d/2, bx=b.x+b.w/2, by=b.y+b.d/2, dx=bx-ax, dy=by-ay, u=48/Math.hypot(dx,dy); return {p:[[ax+dx*u,ay+dy*u,3],[bx-dx*u,by-dy*u,3]],tone:"road",flow:go2(2.2,"sun",2)}; };
  const chordNow=S=>{ const s=S.step; return s===0?[LADS[S.rt],LADS[S.rt+2],LADS[S.rt+4]].slice(0,S.ly):s===1?QT[S.q2][1].map(v=>S.rk+v):s===2?CQ[S.cq][1].map(v=>NAT[S.rl]+v):s===3?FN[S.fn][2]:s===6?TET[S.q7][1].map(v=>S.rk+v):[]; };
  return {id:"chord",title:"코드가 쌓이는 법",sub:"세 음을 쌓아 화음을 만들고, 코드가 이어지며 만드는 이야기를 들어요.",legend:SIM,key:"코드 화음 3화음 장3화음 단3화음 으뜸 딸림 코드 진행 전위 7화음",
    init:()=>({step:0,t:0,bi:-1,rt:0,ly:3,rk:0,q2:0,rl:0,cq:0,fn:0,pr:[0,4,5,3],sl:0,cd:0,pre:0,rs:0,q7:0,tg:1,iv:1}),
    enter:S=>{ SND.hush(); S.t=0; S.bi=-1; },
    changed:(S,k)=>{ if(k==="rk"){ S.rk=mod(S.rk,12); SND.note(hz(S.rk),.5); } else if(k==="pre"){ S.pr=[...PRE[S.pre][1]]; S.cd=S.pr[S.sl]; } else if(k==="sl") S.cd=S.pr[S.sl]; else if(k==="cd"){ S.pr[S.sl]=S.cd; S.pre=-1; CH6[S.cd][2].forEach(s=>SND.note(hz(CH6[S.cd][1]+s),.7,.05)); } },
    acts:{tri:(S,dt)=>{ const L=chordNow(S); SND.hold(L.map(s=>[hz(s),.1/Math.sqrt(L.length)])); S.t+=dt; },
      prog:(S,dt)=>SND.beat(S,dt,.9,8,i=>{ const c=CH6[S.pr[i%4]]; c[2].forEach(s=>SND.note(hz(c[1]+s),1,.05)); }),
      res:(S,dt)=>SND.beat(S,dt,1,5,i=>{ S.rs=Math.min(3,i); RS[S.rs].forEach(s=>SND.note(hz(s),1.1,.05)); }),
      inv:(S,dt)=>SND.beat(S,dt,1,3,i=>(i%2?voice(S.tg,S.iv)[0]:BASE).forEach(s=>SND.note(hz(s-12),1,.05)))},
    goals:[["세 음을 쌓은 3화음",0],["장3화음과 단3화음",1],["코드 이름 읽기",2],["으뜸·버금딸림·딸림",3],["코드 진행 짜기",4],["불안정한 소리가 풀려요",5],["4화음의 색깔",6],["뒤집어 쌓기",7]],
    hud:S=>{ const L=chordNow(S), q=QT[S.q2], c=CQ[S.cq], f=FN[S.fn], t=TET[S.q7], v=voice(S.tg,S.iv), pr=S.pr.map(i=>CH6[i][0]).join(" "); return [
      [["쌓은 음",L.map(s=>LAD[LADS.indexOf(s)]).join(" "),1],["건너뛴 칸","한 칸씩 걸러요",0]],
      [["근음",NAME[S.rk],1],["간격",`${q[1][1]} + ${q[1][2]-q[1][1]}반음`,1]],
      [["코드",LATIN[S.rl]+c[0],1],["이름",c[3],0]],
      [["화음",f[1],1],["성격",f[5],1]],
      [["진행",pr,1],["끝",S.pr[3]===0||S.pr[3]===5?"마침":"이어짐",0]],
      [["풀리지 않은 음",loose(RS[S.rs])+"개",1],["시와 파",RS[S.rs].includes(11)&&RS[S.rs].includes(17)?"함께 있어요":"풀렸어요",0]],
      [["코드",(LAT12[S.rk]||"")+t[2],1],["부딪힘 점수",clash(t[1]).toFixed(2),1]],
      [["손가락 움직임",v[1]+"칸",1],["옮겨 간 화음",TGT[S.tg][0],0]]][S.step]; },
    steps:[
      {n:"세 음 쌓기",k:"직접 해보기",h:"한 칸씩 건너뛰며 쌓아요",legend:"계단 하나가 음 하나예요. 높이는 소리 높이를 닮게 그렸어요.",
       b:`<p>도 위에 한 칸 건너 미, 또 한 칸 건너 솔을 쌓으면 <b>3화음</b>이에요. 처음 음을 <b>근음</b>이라고 해요. 시작하는 음을 바꿔 보세요.</p>`,
       c:S=>{ const r=S.rt, a=LADS[r+2]-LADS[r], b=LADS[r+4]-LADS[r+2], q=a===4&&b===3?"장3화음":a===3&&b===4?"단3화음":"감3화음"; return ctl(picks("근음","rt",LAD.slice(0,7),S.rt)+range("쌓는 음","ly",S.ly,1,3,1,S.ly+"개","한 음","세 음")+playBtn("tri","소리 듣기",16))+`<p>${[0,2,4].slice(0,S.ly).map(k=>LAD[r+k]).join(" · ")}${S.ly===3?`: 반음으로 ${a}칸 + ${b}칸이라 <b>${q}</b>예요.`:" 위에 한 칸 건너 계속 쌓아요."}</p>`; },
       scene:S=>{ const on=k=>[0,2,4].slice(0,S.ly).map(j=>S.rt+j).includes(k), B=LAD.map((t,i)=>({id:"ld"+i,x:-225+i*40,y:-30,z:0,w:36,d:60,h:18+i*11,face:t,fs:17,tone:i===S.rt&&on(i)?"sun":on(i)?"acc":""})); return {B,V:[[-230,-40,0],[225,40,160]]}; }},
      {n:"장과 단",k:"직접 해보기",h:"가운데 음이 밝고 어두움을 정해요",legend:"진동수 비율은 평균율로 계산했어요. 간단한 비율은 순정률이에요.",
       b:`<p>근음에서 반음 4칸 위에 3칸을 쌓으면 <b>장3화음</b>(밝음), 3칸 위에 4칸을 쌓으면 <b>단3화음</b>(어두움)이에요. 건반을 눌러 근음을 바꿔요.</p>`,
       c:S=>{ const q=QT[S.q2], [a,b]=[q[1][1],q[1][2]], nn=names(S.rk,q[1],[0,2,4]); return ctl(picks("종류","q2",QT.map(x=>x[0]),S.q2)+GAP+playBtn("tri","소리 듣기",16))+`<p><b>${nn.join(" ")}</b>: ${a}칸 + ${b-a}칸. 진동수는 1 : ${(2**(a/12)).toFixed(3)} : ${(2**(b/12)).toFixed(3)}${q[2]?`으로 ${q[2]}에 가까워요.`:"이에요."}</p>`; },
       scene:S=>{ const q=QT[S.q2][1], on=s=>s===S.rk?"sun":q.some(v=>v+S.rk===s)?"acc":"", B=keys({n:25,x0:-225,w:30,on,hit:"rk"}); return {B,V:[[-230,-90,0],[225,70,60]]}; }},
      {n:"코드 이름",k:"직접 해보기",h:"C, Am, G7은 무슨 뜻일까요",
       b:`<p>코드 이름은 <b>근음 글자</b> 뒤에 색깔 표시를 붙여요. 아무것도 없으면 장, <b>m</b>은 단, <b>dim</b>은 감, <b>7</b>은 일곱째 음을 더한 거예요.</p>`,
       c:S=>{ const c=CQ[S.cq], sym=LATIN[S.rl]+c[0], nn=names(NAT[S.rl],c[1],c[2]); return ctl(picks("근음 글자","rl",LATIN,S.rl)+GAP+picks("색깔 표시","cq",["없음","m","dim","7"],S.cq)+playBtn("tri","소리 듣기",16))+`<p><b>${sym}</b> = ${nn.join(" · ")}<br>${c[3]}이에요. C=도, D=레, E=미, F=파, G=솔, A=라, B=시예요.</p>`; },
       scene:S=>{ const c=CQ[S.cq], sym=LATIN[S.rl]+c[0], B=[{id:"sym",x:-225,y:-170,z:0,w:150,d:70,h:30,top:sym,ts:36,tone:"sun"},...keys({n:25,x0:-225,y:-80,w:30,on:s=>c[1].some(v=>NAT[S.rl]+v===s)?(s===NAT[S.rl]?"sun":"acc"):""})]; return {B,V:[[-230,-170,0],[225,70,60]]}; }},
      {n:"세 가지 역할",k:"직접 해보기",h:"집, 떠나는 길, 돌아오는 길",legend:"기둥 높이는 긴장의 정도를 보여 주는 예시예요.",
       b:`<p>도 장조에서 도 미 솔은 <b>으뜸화음</b>(집), 파 라 도는 <b>버금딸림화음</b>(떠나는 길), 솔 시 레는 <b>딸림화음</b>(돌아오는 길)이에요.</p>`,
       c:S=>{ const f=FN[S.fn]; return ctl(picks("화음","fn",FN.map(x=>x[0].split(" ")[0]),S.fn)+GAP+playBtn("tri","소리 듣기",16))+`<p><b>${f[1]}</b> ${f[2].map(s=>NAME[mod(s,12)]).join(" ")}: ${f[3]}</p>`; },
       r:`노래는 으뜸에서 떠나 딸림을 지나 으뜸으로 돌아오는 경우가 많아요.`,
       scene:S=>{ const P=[[-170,30],[-20,-100],[130,30]], B=FN.map((f,i)=>({id:"fn"+i,x:P[i][0]-32,y:P[i][1]-32,z:0,w:64,d:64,h:f[4],...CYL,top:f[1],ts:24,tone:i===S.fn?"acc":""})), k=keys({n:15,x0:-180,y:110,w:40,dd:80,fs:16,on:s=>FN[S.fn][2].includes(s)?"sun":""}); return {B:[...B,...k],L:B.map((b,i)=>above(b,["으뜸 (I)","버금딸림 (IV)","딸림 (V)"][i],{tone:i===S.fn?"sun":"mute"})),W:[seg(B[0],B[1]),seg(B[1],B[2]),seg(B[2],B[0])],V:[[-180,-130,0],[190,190,60]]}; }},
      {n:"코드 진행",k:"직접 해보기",h:"네 칸에 코드를 놓아요",legend:"기둥은 각 음의 높이예요.",
       b:`<p>코드가 이어지는 순서를 <b>코드 진행</b>이라고 해요. 마지막 칸을 눌러 코드를 바꿔 들어 보세요.</p>`,
       c:S=>ctl(picks("코드","cd",CH6.map(c=>c[0]),S.cd)+GAP+picks("예시","pre",PRE.map(p=>p[0]),S.pre)+playBtn("prog","진행 듣기",16))+`<p>${END[S.pr[3]]?.()??"<b>열려 있는</b> 느낌이에요."}</p>`,
       scene:S=>{ const p=playing?.name==="prog"?S.bi%4:-1, B=[], L=[]; S.pr.forEach((ci,i)=>{ const c=CH6[ci], x=-240+i*120, base={id:"sb"+i,x,y:-45,z:0,w:100,d:90,h:10,tone:i===p?"acc":i===S.sl?"sun":"dark",hit:["sl",i]}; B.push(base); c[2].forEach((s,j)=>B.push({id:`sn${i}_${j}`,x:x+10+j*28,y:-20,z:10,w:24,d:40,h:8+(c[1]+s)*5,tone:i===p?"sun":"acc",grow:1})); L.push({id:"cn"+i,x:x+50,y:0,z:92,dy:-20,text:c[0],tone:i===S.sl?"sun":"mute"}); }); return {B,L,V:[[-250,-60,0],[230,60,100]]}; }},
      {n:"풀리는 순간",k:"직접 해보기",h:"불안한 소리가 집으로 돌아가요",legend:"으뜸 화음(도 미 솔)에 들어 있지 않은 음의 수를 세었어요.",
       b:`<p>솔 시 레 파(<b>딸림7화음</b>)는 시와 파가 부딪혀 불안해요. 시는 도로 올라가고, 파는 미로 내려가면 편안한 도 화음으로 <b>풀려요</b>.</p>`,
       c:S=>ctl(picks("풀리는 과정","rs",["시작","시가 올라가요","파가 내려가요","레가 내려가요"],S.rs)+GAP+playBtn("res","풀리는 과정 듣기",16))+`<p>${["솔 시 레 파예요. 시와 파는 반음 6칸 떨어진 불안한 사이예요.","시가 반음 올라 도가 됐어요. 한 가지가 풀렸어요.","파가 반음 내려 미가 됐어요. 거의 다 풀렸어요.","레가 도로 내려갔어요. 도 미 솔 화음, 집에 왔어요."][S.rs]}</p>`,
       scene:S=>{ const v=RS[S.rs], B=[]; v.forEach((s,j)=>{ const x=-200+j*72; B.push({id:"gh"+j,x,y:-100,z:0,w:46,d:46,h:10+RS[0][j]*6,...CYL,tone:"ghost",top:NAME[mod(RS[0][j],12)],ts:15},{id:"vc"+j,x,y:10,z:0,w:46,d:46,h:10+s*6,...CYL,tone:HOME.includes(mod(s,12))?"acc":"bad",top:NAME[mod(s,12)],ts:17}); }); B.push({id:"lo",x:120,y:10,z:0,w:50,d:50,h:8+loose(v)*34,tone:loose(v)?"bad":"acc"}); return {B,L:[{id:"lt",x:-130,y:-100,z:112,dy:-20,text:"처음",tone:"mute"},{id:"ln",x:145,y:35,z:8+loose(v)*34,dy:-26,text:`풀리지 않은 음 ${loose(v)}개`,tone:loose(v)?"bad":"sun"}],V:[[-210,-110,0],[170,60,120]]}; }},
      {n:"4화음",k:"직접 해보기",h:"음 하나를 더하면 색깔이 변해요",legend:"부딪힘 점수는 두 음의 거리마다 정한 값을 더해 어림했어요.",
       b:`<p>3화음 위에 한 음을 더하면 <b>4화음</b>이에요. 같은 도 화음도 더하는 음에 따라 맑거나, 부드럽거나, 이어질 듯한 색깔이 돼요.</p>`,
       c:S=>{ const t=TET[S.q7], nn=names(S.rk,t[1],[0,2,4,6].slice(0,t[1].length)), sym=(LAT12[S.rk])+t[2]; return ctl(picks("색깔","q7",TET.map(x=>x[0]),S.q7)+GAP+playBtn("tri","소리 듣기",16))+`<p><b>${sym}</b> = ${nn.join(" ")}<br>${t[3]}</p>`; },
       scene:S=>{ const t=TET[S.q7][1], B=[...keys({n:25,x0:-225,y:-150,dd:110,w:30,hit:"rk",on:s=>s===S.rk?"sun":t.some(v=>v+S.rk===s)?"acc":""}),...TET.map((q,i)=>({id:"tb"+i,x:-185+i*110,y:75,z:0,w:50,d:50,h:8+clash(q[1])*20,top:["장3","maj7","7","m7"][i],ts:16,tone:i===S.q7?"acc":""}))]; return {B,V:[[-230,-155,0],[225,125,60]]}; }},
      {n:"뒤집어 쌓기",k:"직접 해보기",h:"같은 코드도 모양이 여럿이에요",
       b:`<p>코드의 음을 그대로 두고 맨 아래 음만 바꿔 쌓는 것을 <b>뒤집기</b>(전위)라고 해요. 도 화음에서 옮겨 갈 때 손가락이 덜 움직이는 모양을 찾아보세요.</p>`,
       c:S=>{ const [m,d]=voice(S.tg,S.iv), best=Math.min(...[0,1,2].map(i=>voice(S.tg,i)[1])); return ctl(picks("옮겨 갈 화음","tg",TGT.map(x=>x[0]),S.tg)+GAP+picks("뒤집기","iv",["기본형","1전위","2전위"],S.iv)+playBtn("inv","도에서 옮겨 듣기",16))+`<p>${m.map(s=>NAME[mod(s,12)]).join(" ")} (맨 아래 ${NAME[mod(m[0],12)]}), 손가락이 모두 <b>${d}칸</b> 움직여요.${d===best?" 셋 중 가장 가까워요.":""}</p>`; },
       r:`피아노나 기타 반주에서는 손이 덜 움직이도록 뒤집은 모양을 자주 골라요.`,
       scene:S=>{ const [m]=voice(S.tg,S.iv), B=keys({n:25,x0:-225,w:30,on:s=>m.includes(s)&&BASE.includes(s)?"sun":m.includes(s)?"acc":BASE.includes(s)?"sun thin":""}), W=BASE.flatMap((b,k)=>{ if(b===m[k]) return []; const [ax,ay]=at(B,b), [bx]=at(B,m[k]); return [{p:[[ax,ay+(k-1)*16,56+k*6],[bx,ay+(k-1)*16,56+k*6]],tone:"sun",arrow:1,over:1}]; }); return {B,W,L:[{id:"b0",x:at(B,12)[0],y:-15,z:70,dy:-34,text:"처음 도 화음",tone:"mute"}],V:[[-230,-90,0],[225,70,80]]}; }}
    ]};
})();

/* ═════════ 조 바꾸기 ═════════ */
const KEY_=(()=>{
  const {TAU,hz,mhz,NAME,LET,MAJS,MAJ,MIN,mod,f1,spell,stairs,SND}=ART.music2Staff.kit;
  const MEL=[0,0,7,7,9,9,7];   // 도 도 솔 솔 라 라 솔
  const KSN={0:"도",1:"솔",2:"레",3:"라",4:"미","-1":"파","-2":"시♭","-3":"미♭","-4":"라♭"}, KSL={0:0,1:4,2:1,3:5,4:2,"-1":3,"-2":6,"-3":2,"-4":5};
  const SHP=[3,0,4,1,5,2,6], FLT=[6,2,5,1,4,0,3];
  const RN=["도","솔","레","라","미","시","파#","레♭","라♭","미♭","시♭","파"], KS5=[0,1,2,3,4,5,6,-5,-4,-3,-2,-1], RM=["라","미","시","파#","도#","솔#","레#","시♭","파","도","솔","레"];
  const VR=[["낮은 목소리",43,67],["보통 목소리",48,72],["높은 목소리",55,79]], SEC=["절 1","절 2","후렴","마지막 후렴"], LMN=["도","레♭","레","미♭","미"];
  const pn=m=>NAME[mod(m,12)]+(Math.floor(m/12)-1), acc=k=>k===0?"샤프도 플랫도 없어요":k>0?`샤프 ${k}개`:`플랫 ${-k}개`, tonic=i=>mod(7*i,12);
  const pcs=i=>new Set(MAJS.map(s=>mod(tonic(i)+s,12))), ring=(c,r=150)=>{ const a=c/1200*TAU-TAU*3/8; return [r*Math.cos(a),r*Math.sin(a)]; };
  const slot=(i,S)=>mod(i-S.rot,12)*100;
  const disc=(id,i,S,r,w,h,o)=>{ const [x,y]=ring(slot(i,S),r); return {id,x:x-w/2,y:y-w/2,z:0,w,d:w,h,...CYL,...o}; };
  const X6=m=>-230+(m-36)*9.3, vsong=S=>[60+S.vs,72+S.vs];
  const bars=(S,mode)=>MEL.map((p,i)=>{ const q=p+S.sh, f=hz(q), h=mode?f*.3:14+(q+12)*6; return {id:"n"+i,x:-200+i*60,y:20,z:0,w:44,d:44,h,top:mode?String(Math.round(f)):NAME[mod(q,12)],ts:14,tone:playing?.name==="tune"&&S.bi===i?"sun":"acc"}; });
  return {id:"key",title:"조 바꾸기",sub:"같은 노래를 높거나 낮게 옮기는 방법과 조표, 5도권을 알아봐요.",legend:SIM,key:"조 이조 전조 조표 샤프 플랫 5도권 장조 단조 나란한조",
    init:()=>({step:0,t:0,bi:-1,sh:2,ks:1,rot:0,ka:0,kb:1,vr:1,vs:0,lm:2,mm:0}),
    enter:S=>{ SND.hush(); S.t=0; S.bi=-1; },
    changed:(S,k)=>{ if(k==="rot") SND.note(hz(tonic(S.rot)),.5); },
    acts:{tune:(S,dt)=>SND.beat(S,dt,.45,8,i=>{ if(i<7) SND.note(hz(MEL[i]+S.sh),.5); }),
      kscale:(S,dt)=>{ const n=stairs(S.step===2?mod(7*S.ks,12):tonic(S.rot),MAJ); return SND.beat(S,dt,.32,8,i=>SND.note(hz(n[i]),.45)); },
      range:(S,dt)=>{ const [lo,hi]=vsong(S); return SND.beat(S,dt,.8,2,i=>SND.note(mhz(i?hi:lo),.8)); },
      mod:(S,dt)=>SND.beat(S,dt,.42,14,i=>{ if(i<14) SND.note(hz(MEL[i%7]+(i<7?0:S.lm)),.45); }),
      rel:(S,dt)=>{ const n=stairs(S.mm?mod(tonic(S.rot)-3,12):tonic(S.rot),S.mm?MIN:MAJ); return SND.beat(S,dt,.32,8,i=>SND.note(hz(n[i]),.45)); }},
    goals:[["같은 노래를 다른 높이로",0],["진동수에 같은 수 곱하기",1],["조표 읽기",2],["5도권 돌려 보기",3],["가까운 조와 먼 조",4],["부르기 편한 조 찾기",5],["한 곡 안에서 조 바꾸기",6],["나란한 단조",7]],
    hud:S=>{ const q=S.ks, [lo,hi]=vsong(S), v=VR[S.vr], A=pcs(S.ka), Bs=pcs(S.kb), both=[...A].filter(x=>Bs.has(x)).length; return [
      [["옮긴 정도",S.sh?(S.sh>0?"위로 ":"아래로 ")+Math.abs(S.sh)+"칸":"그대로",1],["첫 음",NAME[mod(S.sh,12)],0]],
      [["곱하는 수","× "+(2**(S.sh/12)).toFixed(4),1],["첫 음",Math.round(hz(S.sh))+"Hz",0]],
      [["조",KSN[q]+" 장조",1],["조표",acc(q),1]],
      [["맨 위의 조",RN[S.rot]+" 장조",1],["조표",acc(KS5[S.rot]),1]],
      [["같은 음",both+"개",1],["바뀌는 음",7-both+"개",0]],
      [["가장 낮은 음",pn(lo)+" "+Math.round(mhz(lo))+"Hz",1],["가장 높은 음",pn(hi)+" "+Math.round(mhz(hi))+"Hz",1]],
      [["끝 후렴의 조",LMN[S.lm]+" 장조",1],["가장 높은 음",Math.round(hz(9))+" → "+Math.round(hz(9+S.lm))+"Hz",0]],
      [["장조",RN[S.rot],1],["나란한 단조",RM[S.rot],1]]][S.step]; },
    steps:[
      {n:"높이 옮기기",k:"직접 해보기",h:"같은 노래를 높거나 낮게 불러요",legend:"반짝반짝 작은 별의 첫 줄(도 도 솔 솔 라 라 솔)이에요.",
       b:`<p>같은 노래를 더 높게 또는 낮게 부르는 것을 <b>조 바꾸기</b>(이조)라고 해요. 모든 음이 같은 만큼 움직이면 노래의 모양은 그대로예요.</p>`,
       c:S=>ctl(range("옮기는 정도","sh",S.sh,-5,7,1,S.sh?(S.sh>0?`반음 ${S.sh}개 위`:`반음 ${-S.sh}개 아래`):"그대로","낮게","높게")+playBtn("tune","노래 듣기",16))+`<p>첫 음이 <b>${NAME[mod(S.sh,12)]}</b>이 되고, 다른 음도 모두 반음 ${Math.abs(S.sh)}개씩 움직여요. 위 줄은 처음, 아래 줄은 옮긴 노래예요.</p>`,
       scene:S=>{ const A=MEL.map((p,i)=>({id:"o"+i,x:-200+i*60,y:-100,z:0,w:44,d:44,h:14+(p+12)*6,top:NAME[mod(p,12)],ts:14,tone:"ghost"})); return {B:[...A,...bars(S,0)],V:[[-210,-110,0],[160,60,190]]}; }},
      {n:"곱해서 옮기기",k:"직접 해보기",h:"모든 진동수에 같은 수를 곱해요",legend:"평균율로 계산한 진동수예요. 막대 높이가 진동수에 비례해요.",
       b:`<p>반음 하나를 올리는 것은 진동수에 <b>2<sup>1/12</sup> ≈ 1.0595</b>를 곱하는 일이에요. 반음 n개를 옮기면 모든 음에 2<sup>n/12</sup>를 곱해요.</p>`,
       c:S=>{ const r=2**(S.sh/12); return ctl(range("옮기는 정도","sh",S.sh,-5,7,1,S.sh?(S.sh>0?`반음 ${S.sh}개 위`:`반음 ${-S.sh}개 아래`):"그대로","낮게","높게")+playBtn("tune","노래 듣기",16))+`<p>도 ${Math.round(hz(0))}Hz × ${r.toFixed(3)} = <b>${Math.round(hz(S.sh))}Hz</b>예요. 솔 ÷ 도는 처음에도 지금도 <b>${(hz(7)/hz(0)).toFixed(3)}</b>로 같아요.</p>`; },
       scene:S=>{ const A=MEL.map((p,i)=>({id:"o"+i,x:-200+i*60,y:-100,z:0,w:44,d:44,h:hz(p)*.3,top:String(Math.round(hz(p))),ts:13,tone:"ghost"})), N=bars(S,1), W=N.map((b,i)=>({p:[[b.x+22,-78,A[i].h],[b.x+22,42,b.h]],tone:"sun",arrow:1,over:1})); return {B:[...A,...N],W,V:[[-210,-110,0],[160,60,240]]}; }},
      {n:"조표",k:"직접 해보기",h:"샤프와 플랫으로 조를 알아요",
       b:`<p>악보 맨 앞의 <b>조표</b>는 반음 올리거나 내릴 음을 미리 알려 줘요. 샤프는 파 도 솔 레 라 미 시, 플랫은 시 미 라 레 솔 도 파 순서로 붙어요.</p>`,
       c:S=>{ const q=S.ks, li=KSL[q], t=mod(7*q,12), nn=spell(li,t,MAJS,[0,1,2,3,4,5,6]), al=q>0?SHP.slice(0,q):q<0?FLT.slice(0,-q):[]; return ctl(range("조표","ks",S.ks,-4,4,1,q>0?`샤프 ${q}개`:q<0?`플랫 ${-q}개`:"없음","플랫 4개","샤프 4개")+playBtn("kscale","음계 듣기",16))+`<p><b>${KSN[q]} 장조</b>: ${nn.join(" ")}${al.length?`<br>${q>0?"♯":"♭"}이 붙는 음: ${al.map(i=>LET[i]).join(" ")}`:""}</p>`; },
       r:`샤프 조표는 맨 끝 샤프의 바로 위 음이 으뜸음이에요. 솔 장조는 파#이 끝이라 그 위의 솔이에요.`,
       scene:S=>{ const q=S.ks, al=q>0?SHP.slice(0,q):q<0?FLT.slice(0,-q):[], B=LET.map((t,i)=>({id:"ls"+i,x:-190+i*56,y:-10,z:0,w:48,d:60,h:al.includes(i)?64:30,face:t,fs:19,top:al.includes(i)?(q>0?"♯":"♭"):"",ts:24,tone:al.includes(i)?"sun":""})); B.push({id:"kc",x:-60,y:-175,z:0,w:120,d:60,h:26,top:KSN[q]+" 장조",ts:25,tone:"acc"}); return {B,V:[[-200,-180,0],[200,60,90]]}; }},
      {n:"5도권",k:"직접 해보기",h:"조들이 동그랗게 이어져 있어요",legend:"12개의 조를 5도씩 올라가는 순서로 놓은 둥근 판이에요.",
       b:`<p>도에서 5도(솔)씩 올라가며 조를 늘어놓으면 열두 조가 동그랗게 이어져요. 이것이 <b>5도권</b>이에요. 돌려서 맨 위의 조를 바꿔 보세요.</p>`,
       c:S=>ctl(range("맨 위의 조","rot",S.rot,0,11,1,RN[S.rot]+" 장조","도","파")+playBtn("kscale","음계 듣기",16))+`<p><b>${RN[S.rot]} 장조</b>: ${acc(KS5[S.rot])}. 옆으로 한 칸 이웃한 조는 조표가 하나만 달라요.</p>`,
       scene:S=>{ const B=RN.map((n,i)=>disc("o"+i,i,S,150,52,i===S.rot?36:22,{top:n,ts:19,tone:i===S.rot?"sun":KS5[i]>0?"acc":KS5[i]<0?"dark":"",hit:["rot",i]})); B.push({id:"cc",x:-60,y:-35,z:0,w:120,d:70,h:14,top:acc(KS5[S.rot]).replace("샤프도 플랫도 없어요","없음"),ts:20,tone:"ghost"}); return {B,V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,0]]}; }},
      {n:"가까운 조",k:"직접 해보기",h:"조를 바꿀 때 몇 음이 바뀔까요",legend:"노랑은 처음 조에만, 빨강은 새 조에만, 파랑은 둘 다 쓰는 음이에요. 직접 비교해서 세었어요.",
       b:`<p>5도권에서 가까운 조끼리는 쓰는 음이 거의 같아요. 멀수록 바뀌는 음이 많아서 어색하게 느껴질 수 있어요.</p>`,
       c:S=>{ const A=pcs(S.ka), Bs=pcs(S.kb), both=[...A].filter(x=>Bs.has(x)).length, d=Math.min(Math.abs(S.ka-S.kb),12-Math.abs(S.ka-S.kb)); return ctl(range("처음 조","ka",S.ka,0,11,1,RN[S.ka],"도","파")+range("옮겨 갈 조","kb",S.kb,0,11,1,RN[S.kb],"도","파"))+`<p>${RN[S.ka]}에서 ${RN[S.kb]}로: 5도권에서 <b>${d}칸</b>, 같은 음 <b>${both}개</b>예요. ${both===7?"같은 조예요.":both>=6?"아주 가까워서 한 음만 바뀌어요.":both>=4?"조금 멀어요.":"아주 멀어서 거의 다 바뀌어요."}</p>`; },
       scene:S=>{ const A=pcs(S.ka), Bs=pcs(S.kb), B=NAME.map((n,pc)=>{ const [x,y]=ring(pc*100), a=A.has(pc), b=Bs.has(pc); return {id:"pc"+pc,x:x-22,y:y-22,z:0,w:44,d:44,h:a&&b?30:a||b?22:8,...CYL,top:n,ts:15,tone:a&&b?"acc":a?"sun":b?"bad":"ghost"}; }); return {B,V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,0]]}; }},
      {n:"편한 조",k:"직접 해보기",h:"내 목소리에 맞는 조를 찾아요",legend:"목소리 범위는 어림값이에요. 사람마다 많이 달라요.",
       b:`<p>같은 노래도 조에 따라 부르기 쉽고 어려워요. 노래의 <b>가장 낮은 음과 높은 음</b>이 내 목소리 범위 안에 들어와야 편해요.</p>`,
       c:S=>{ const [lo,hi]=vsong(S), v=VR[S.vr], ok=lo>=v[1]&&hi<=v[2]; return ctl(picks("목소리","vr",VR.map(x=>x[0]),S.vr)+range("조 옮기기","vs",S.vs,-12,12,1,S.vs?(S.vs>0?`반음 ${S.vs}개 위`:`반음 ${-S.vs}개 아래`):"처음 그대로","낮게","높게")+playBtn("range","두 끝 음 듣기",16))+`<p>노래는 <b>${pn(lo)}</b>(${Math.round(mhz(lo))}Hz)에서 <b>${pn(hi)}</b>(${Math.round(mhz(hi))}Hz)까지예요. ${ok?"편하게 부를 수 있어요.":hi>v[2]?"높은 음이 범위를 넘어요. 조를 낮춰 보세요.":"낮은 음이 모자라요. 조를 올려 보세요."}</p>`; },
       scene:S=>{ const [lo,hi]=vsong(S), v=VR[S.vr], ok=lo>=v[1]&&hi<=v[2], R=[36,48,60,72,84].map((m,i)=>({id:"rl"+i,x:X6(m)-12,y:125,z:0,w:24,d:24,h:10,top:pn(m),ts:11,tone:"dark"})); return {B:[{id:"vb",x:X6(v[1]),y:-10,z:0,w:(v[2]-v[1])*9.3,d:34,h:14,tone:"acc"},{id:"mb",x:X6(lo),y:-80,z:0,w:(hi-lo)*9.3,d:34,h:26,tone:ok?"sun":"bad"},...R],L:[{id:"p1",x:X6((lo+hi)/2),y:-63,z:26,dy:-24,text:`곡 ${pn(lo)} ~ ${pn(hi)}`,tone:ok?"sun":"bad"},{id:"p2",x:X6((v[1]+v[2])/2),y:24,z:0,dy:26,text:v[0],tone:"mute"}],V:[[-240,-90,0],[220,150,40]]}; }},
      {n:"조가 바뀌면",k:"직접 해보기",h:"마지막 후렴을 높여 불러요",legend:"곡의 짜임새는 4장 ‘곡의 짜임새’에서 이어서 배워요.",
       b:`<p>한 곡 안에서 조가 바뀌는 것을 <b>전조</b>라고 해요. 마지막 후렴을 조금 높이면 같은 노래가 더 힘차게 들려요.</p>`,
       c:S=>ctl(range("마지막 후렴을 올려요","lm",S.lm,0,4,1,S.lm?`반음 ${S.lm}개`:"그대로","그대로","반음 4개")+playBtn("mod","앞과 뒤 듣기",16))+`<p>${S.lm?`도 장조에서 <b>${LMN[S.lm]} 장조</b>로 바뀌어요. 진동수가 ${(2**(S.lm/12)).toFixed(3)}배가 되어 가장 높은 음이 ${Math.round(hz(9))}Hz에서 <b>${Math.round(hz(9+S.lm))}Hz</b>가 돼요.`:"조가 그대로라서 느낌이 바뀌지 않아요."}</p>`,
       scene:S=>{ const B=SEC.map((t,i)=>{ const s=i===3?S.lm:0; return {id:"sec"+i,x:-240+i*120,y:-40,z:0,w:100,d:80,h:24+s*16,top:i===3?LMN[S.lm]:"도",ts:22,tone:i===3&&S.lm?"sun":"acc"}; }); return {B,L:B.map((b,i)=>under(b,SEC[i],{tone:i===3&&S.lm?"sun":"mute"})),V:[[-250,-50,0],[230,50,110]]}; }},
      {n:"나란한 단조",k:"직접 해보기",h:"조표가 같은 장조와 단조가 있어요",legend:"안쪽 둥근 판이 단조예요. 장조와 같은 칸에 놓인 단조가 짝이에요.",
       b:`<p>도 장조와 라 단조는 쓰는 음이 같고 <b>으뜸음</b>만 달라요. 이런 짝을 <b>나란한 조</b>라고 해요. 단조의 으뜸음은 장조보다 반음 3칸 아래예요.</p>`,
       c:S=>ctl(range("맨 위의 조","rot",S.rot,0,11,1,RN[S.rot]+" 장조","도","파")+picks("들어 볼 음계","mm",["장음계","단음계"],S.mm)+playBtn("rel","음계 듣기",16))+`<p><b>${RN[S.rot]} 장조</b>와 <b>${RM[S.rot]} 단조</b>는 ${acc(KS5[S.rot])}라서 조표가 같아요. 같은 음으로 시작음만 다르게 쓴 거예요.</p>`,
       scene:S=>{ const B=[...RN.map((n,i)=>disc("o"+i,i,S,150,52,i===S.rot?36:22,{top:n,ts:19,tone:i===S.rot?"sun":KS5[i]>0?"acc":KS5[i]<0?"dark":"",hit:["rot",i]})),...RM.map((n,i)=>disc("m"+i,i,S,82,38,i===S.rot?30:18,{top:n,ts:13,tone:i===S.rot?"sun":"ghost",hit:["rot",i]}))]; return {B,V:[[-200,0,0],[200,0,0],[0,200,0],[0,-200,0]]}; }}
    ]};
})();

/* ═════════ 멜로디의 모양 ═════════ */
const MELODY=(()=>{
  const {TAU,hz,NAME,LET,NAT,MAJS,mod,f1,SND}=ART.music2Staff.kit;
  const MELS=[["올라가요",[0,2,4,5,7,9,11,12],"한 음씩 계속 올라가요. 끝으로 갈수록 기대가 커져요."],["산 모양",[0,4,7,12,9,7,4,0],"올라갔다가 내려와요. 문장이 마무리되는 느낌이 나요."],["물결 모양",[4,7,5,9,7,11,9,12],"오르내리며 조금씩 올라가요. 부드럽게 흘러가요."]];
  const PT=[["차근차근",[0,2,4,5,7,5,4,2]],["훌쩍훌쩍",[0,7,2,9,4,12,5,0]],["섞어서",[0,2,4,9,7,5,4,2]]];
  const VAR=[["그대로",[0,1,2,1],"똑같이 되풀이해서 귀에 익어요."],["한 칸 위로",[1,2,3,2],"같은 모양을 한 음씩 높여 되풀이해요. 이어지는 느낌이 생겨요."],["뒤집어서",[0,-1,-2,-1],"오르내림을 거꾸로 해요. 같은 재료로 다른 표정을 만들어요."],["거꾸로 읽기",[1,2,1,0],"음을 반대 순서로 불러요."]];
  const deg=d=>Math.floor(d/7)*12+MAJS[mod(d,7)];
  const PENT=[0,2,4,7,9,12], PN=["도","레","미","솔","라","높은 도"], DEF=[2,3,4,3,2,1,2,0];
  const NM7=["도","레","미","파","솔","라","시"], ST=[100,30,70,35,75,40,15], PH=[0,2,4,5,7,5,4];
  const PIT=[0,2,4,5,7,5,4,2], RH=[["고른 박",[1,1,1,1,1,1,1,1]],["길고 짧게",[1.5,.5,1.5,.5,1.5,.5,1.5,.5]],["빠르게 가다 길게",[.5,.5,.5,.5,1,1,1,3]]];
  const starts=a=>a.reduce((r,v)=>[...r,r.at(-1)+v],[0]).slice(0,-1);
  const TG=[0,4,7,4], RR=(()=>{ const r=rng(21); return seq(4,()=>r()*2-1); })();
  const stat=a=>{ const d=a.slice(1).map((v,i)=>Math.abs(v-a[i])); return [d.filter(x=>x>=3).length,Math.max(...d),d]; };
  const end5=S=>{ const r=S.mn[7]; return r===0||r===5?"도로 끝나서 <b>끝난 느낌</b>이에요.":r===3?"솔로 끝나서 거의 끝난 느낌이에요.":r===2?"미로 끝나서 편안히 쉬는 느낌이에요.":"끝이 열려 있어서 <b>이어질 느낌</b>이에요."; };
  const sing=(S,i,t)=>TG[i]*100+RR[i]*S.er+S.vb*Math.sin(TAU*5.5*t);
  return {id:"melody",title:"멜로디의 모양",sub:"음의 높낮이가 그리는 모양을 보고, 직접 짧은 노래를 만들어요.",legend:EX,key:"멜로디 선율 오선 순차 도약 반복 변주 모티프 리듬 음높이",
    init:()=>({step:0,t:0,bi:-1,ml:0,dn:4,pt:0,vr:1,mn:[...DEF],tap:-1,en:0,rh:1,bpm:100,er:25,vb:15}),
    enter:S=>{ SND.hush(); S.t=0; S.bi=-1; },
    changed:(S,k)=>{ if(k==="dn") SND.note(hz(Math.floor(S.dn/7)*12+NAT[S.dn%7]),.5); else if(k==="tap"){ const c=Math.floor(S.tap/6), r=S.tap%6; S.mn[c]=r; SND.note(hz(PENT[r]),.4); } else if(k==="en") SND.note(hz(MAJS[S.en]),.7); },
    acts:{line:(S,dt)=>{ const m=MELS[S.ml][1]; return SND.beat(S,dt,.38,m.length,i=>SND.note(hz(m[i]),.4)); },
      pitch:(S,dt)=>{ SND.hold([[hz(Math.floor(S.dn/7)*12+NAT[S.dn%7]),.09]]); S.t+=dt; },
      walk:(S,dt)=>{ const m=PT[S.pt][1]; return SND.beat(S,dt,.35,m.length,i=>SND.note(hz(m[i]),.35)); },
      motif:(S,dt)=>{ const a=VAR[0][1], b=VAR[S.vr][1], n=[...a,...b]; return SND.beat(S,dt,.4,8,i=>SND.note(hz(deg(n[i])),.4)); },
      melo:(S,dt)=>SND.beat(S,dt,.35,16,i=>{ SND.note(hz(PENT[S.mn[i%8]]),.35); }),
      ex:S=>{ S.mn=[...DEF]; }, low:S=>{ S.mn=Array(8).fill(0); },
      endnote:(S,dt)=>SND.beat(S,dt,.4,9,i=>{ if(i<7) SND.note(hz(PH[i]),.4); else if(i===7) SND.note(hz(MAJS[S.en]),1.3); }),
      beatseq:(S,dt)=>{ const r=RH[S.rh][1], sp=60/S.bpm; return SND.timed(S,dt,starts(r).map(v=>v*sp),8*sp+.2,i=>SND.note(hz(PIT[i]),Math.max(.25,r[i]*sp*.9))); },
      sing:(S,dt)=>{ const go=SND.timed(S,dt,[0],4,()=>{}), i=Math.min(3,Math.floor(S.t)); SND.hold([[hz(0)*2**(sing(S,i,S.t)/1200),.08]]); return go; }},
    goals:[["높낮이를 그래프로 보기",0],["오선 위의 음",1],["순차 진행과 도약",2],["반복과 변주",3],["짧은 노래 만들기",4],["끝나는 음의 느낌",5],["리듬과 합치기",6],["노래를 따라 부르는 모습",7]],
    hud:S=>{ const m=MELS[S.ml][1], dn=S.dn, [lp,mx]=stat(PT[S.pt][1]), g=S.mn.map(r=>PENT[r]), r=RH[S.rh][1], sp=60/S.bpm; return [
      [["음 개수",m.length+"개",0],["가장 높은 음",NAME[mod(Math.max(...m),12)],1]],
      [["음",LET[dn%7]+(4+Math.floor(dn/7)),1],["진동수",Math.round(hz(Math.floor(dn/7)*12+NAT[dn%7]))+"Hz",1]],
      [["큰 뜀",lp+"번",1],["가장 큰 뜀","반음 "+mx+"칸",1]],
      [["둘째 마디",VAR[S.vr][0],1],["첫 음",NAME[mod(deg(VAR[S.vr][1][0]),12)],0]],
      [["높이 폭","반음 "+(Math.max(...g)-Math.min(...g))+"칸",1],["끝 음",PN[S.mn[7]],1]],
      [["끝 음",NM7[S.en],1],["안정감",ST[S.en]+"점",0]],
      [["빠르기",S.bpm+"BPM",0],["한 박",(sp).toFixed(2)+"초",1],["8박",(8*sp).toFixed(1)+"초",1]],
      [["음정 어긋남","±"+Math.round(S.er)+"센트",1],["떨림",S.vb+"센트",1]]][S.step]; },
    steps:[
      {n:"높낮이 그래프",k:"직접 해보기",h:"멜로디는 높낮이가 그리는 그림이에요",legend:"예시로 만든 짧은 멜로디예요.",
       b:`<p>멜로디는 시간에 따라 음의 높낮이가 바뀌는 모양이에요. 가로는 시간, 세로는 높이로 그리면 <b>멜로디의 윤곽</b>이 보여요.</p>`,
       c:S=>ctl(picks("멜로디","ml",MELS.map(x=>x[0]),S.ml)+GAP+playBtn("line","듣기",16))+`<p>${MELS[S.ml][2]}</p>`,
       scene:S=>{ const m=MELS[S.ml][1], p=playing?.name==="line"?S.bi:-1, B=[{id:"bd",x:-230,y:-60,z:0,w:440,d:60,h:8,tone:"dark"}], pts=[]; m.forEach((q,i)=>{ const x=-210+i*58, z=12+q*9; B.push({id:"ps"+i,x:x+12,y:-33,z:8,w:6,d:6,h:z-6,tone:"thin"},{id:"dt"+i,x,y:-45,z,w:30,d:30,h:14,...CYL,top:NAME[mod(q,12)],ts:12,tone:i===p?"sun":"acc"}); pts.push([x+15,-30,z+14]); }); return {B,W:[{p:pts,tone:"acc thick",over:1}],V:[[-230,-70,0],[210,0,150]]}; }},
      {n:"오선 위의 음",k:"직접 해보기",h:"음의 높이를 줄과 칸으로 적어요",legend:"높은음자리표 기준의 오선이에요.",
       b:`<p>악보는 다섯 줄 <b>오선</b> 위에 음을 놓아 높이를 적어요. 위로 올라갈수록 높은 음이에요. 슬라이더로 음을 올려 보세요.</p>`,
       c:S=>{ const dn=S.dn, s=Math.floor(dn/7)*12+NAT[dn%7], on=(dn-2)%2===0; return ctl(range("음의 높이","dn",dn,0,14,1,LET[dn%7]+(4+Math.floor(dn/7)),"도4","도6")+playBtn("pitch","소리 듣기",16))+`<p><b>${LET[dn%7]}</b>은 ${on?"줄 위":"줄 사이"}에 있고 ${Math.round(hz(s))}Hz예요. 한 칸 올라갈 때마다 도레미 순서로 한 음씩 높아져요.</p>`; },
       scene:S=>{ const st=S.dn>7?S.dn-7:0, ns=seq(8,i=>({p:st+i-2,hot:st+i===S.dn})), p=part("music2Staff","st",0,0,{notes:ns}); return {B:[p],L:[above(p,LET[S.dn%7]+(4+Math.floor(S.dn/7)),{tone:"sun"}),under(p,"오선",{tone:"mute"})],V:[[-150,-20,0],[150,40,130]]}; }},
      {n:"순차와 도약",k:"직접 해보기",h:"차근차근 걸을까, 훌쩍 뛸까",legend:"선이 굵을수록 큰 도약이에요.",
       b:`<p>이웃한 음으로 움직이면 <b>순차 진행</b>, 멀리 건너뛰면 <b>도약</b>이에요. 순차 진행은 부르기 쉽고, 도약은 눈길을 끌어요.</p>`,
       c:S=>{ const [lp,mx]=stat(PT[S.pt][1]); return ctl(picks("움직임","pt",PT.map(x=>x[0]),S.pt)+GAP+playBtn("walk","듣기",16))+`<p>큰 뜀 <b>${lp}번</b>, 가장 큰 뜀은 반음 <b>${mx}칸</b>이에요. ${lp===0?"모두 이웃한 음이라 차분하게 흘러요.":lp>=5?"자꾸 크게 뛰어서 부르기 어려워요.":"대부분 차근차근이고 한 번만 뛰어서 눈길을 끌어요."}</p>`; },
       scene:S=>{ const m=PT[S.pt][1], d=stat(m)[2], p=playing?.name==="walk"?S.bi:-1, B=m.map((q,i)=>({id:"c"+i,x:-225+i*58,y:-17,z:0,w:34,d:34,h:14+q*8,...CYL,top:NAME[mod(q,12)],ts:13,tone:i===p?"sun":"acc"})); return {B,A:d.map((v,i)=>({from:"c"+i,to:"c"+(i+1),w:Math.min(1,v/12)})),V:[[-230,-20,0],[190,20,190]]}; }},
      {n:"반복과 변주",k:"직접 해보기",h:"같은 재료를 조금씩 바꿔요",legend:"위 줄이 처음 마디, 아래 줄이 이어지는 마디예요.",
       b:`<p>노래는 짧은 동기를 <b>반복</b>하면서 조금씩 바꾸는 <b>변주</b>로 자라요. 도 레 미 레를 어떻게 바꿀 수 있을까요?</p>`,
       c:S=>ctl(picks("이어지는 마디","vr",VAR.map(x=>x[0]),S.vr)+GAP+playBtn("motif","듣기",16))+`<p>${VAR[S.vr][2]}</p>`,
       scene:S=>{ const p=playing?.name==="motif"?S.bi:-1, mk=(row,arr,y,base)=>arr.map((d,i)=>({id:row+i,x:-150+i*80,y,z:0,w:44,d:44,h:18+(deg(d)+4)*9,top:NAME[mod(deg(d),12)],ts:14,tone:(row==="a"?i:i+4)===p?"sun":base})); return {B:[...mk("a",VAR[0][1],-80,"acc"),...mk("b",VAR[S.vr][1],30,"ghost")],V:[[-160,-90,0],[110,70,140]]}; }},
      {n:"음 찍기",k:"직접 해보기",h:"칸을 눌러 여덟 박 노래를 만들어요",legend:"위로 갈수록 높은 음이에요. 도 레 미 솔 라를 썼어요.",
       b:`<p>한 줄이 한 박이에요. 세로 칸을 눌러 음을 하나씩 정해요. 이 다섯 음(오음계)은 어떻게 이어도 잘 어울려요. 나만의 <b>한 문장</b>을 만들어 보세요.</p>`,
       c:S=>{ const g=S.mn.map(r=>PENT[r]), lp=stat(g)[2].filter(x=>x>=5).length; return ctl(playBtn("melo","내 노래 듣기",16)+" "+act("ex","예시로",1)+" "+act("low","모두 도로",1))+`<p>높이 폭은 반음 <b>${Math.max(...g)-Math.min(...g)}칸</b>, 큰 뜀은 <b>${lp}번</b>이에요. ${end5(S)}</p>`; },
       scene:S=>{ const c=playing?.name==="melo"?S.bi%8:-1, B=[]; for(let r=0;r<6;r++){ B.push({id:"rn"+r,x:-232,y:-110+(5-r)*30,z:0,w:40,d:26,h:12,top:PN[r].replace("높은 ",""),ts:14,tone:"dark"}); for(let k=0;k<8;k++){ const on=S.mn[k]===r; B.push({id:`g${k}_${r}`,x:-182+k*50,y:-110+(5-r)*30,z:0,w:44,d:26,h:on?26:5,tone:on?(k===c?"sun":"acc"):"",hit:["tap",k*6+r]}); } } return {B,V:[[-235,-115,0],[220,60,50]]}; }},
      {n:"끝나는 음",k:"직접 해보기",h:"마지막 음이 느낌을 정해요",legend:EX,
       b:`<p>같은 멜로디도 끝나는 음에 따라 느낌이 달라요. 도에서 끝나면 집에 온 듯하고, 시에서 끝나면 도로 가고 싶어져요. 끝 음을 골라 들어 보세요.</p>`,
       c:S=>{ const v=ST[S.en]; return ctl(picks("끝 음","en",NM7,S.en)+GAP+playBtn("endnote","듣기",16))+`<p><b>${NM7[S.en]}</b>으로 끝내면 ${v>=70?"마무리된 느낌이에요.":S.en===6?"도로 올라가고 싶어하는 음이라 이어질 느낌이에요.":v>=30?"끝났지만 조금 더 이어질 듯해요.":"다음 음이 필요한 느낌이에요."}</p>`; },
       r:`이렇게 도로 돌아가고 싶게 하는 시를 이끎음이라고 해요. 시에서 끝난 노래는 이어질 것처럼 들려요.`,
       scene:S=>{ const t=part("tower","home",-250,0,{w:70,d:64,h:100}), B=ST.map((v,i)=>({id:"sb"+i,x:-150+i*52,y:-25,z:0,w:40,d:50,h:8+v*1.1,top:NM7[i],ts:16,tone:i===S.en?"acc":"",hit:["en",i]})); return {B:[t,...B],L:[under(t,"집 (도)",{tone:"sun"}),above(B[S.en],ST[S.en]+"점",{tone:"sun"})],V:[[-270,-40,0],[210,40,140]]}; }},
      {n:"리듬과 합치기",k:"직접 해보기",h:"같은 음도 길이로 표정이 달라요",legend:"폭이 음의 길이, 높이가 음높이예요.",
       b:`<p>멜로디는 음높이에 <b>리듬</b>(음의 길이)이 더해져 완성돼요. 같은 여덟 음을 길이만 바꿔 불러 보세요.</p>`,
       c:S=>{ const sp=60/S.bpm; return ctl(picks("리듬","rh",RH.map(x=>x[0]),S.rh)+range("빠르기","bpm",S.bpm,60,160,5,S.bpm+"BPM","느리게","빠르게")+playBtn("beatseq","듣기",16))+`<p>한 박은 ${sp.toFixed(2)}초라서 여덟 박은 <b>${(8*sp).toFixed(1)}초</b>예요. 음높이는 같고 길이만 달라졌어요.</p>`; },
       scene:S=>{ const r=RH[S.rh][1], st=starts(r), p=playing?.name==="beatseq"?S.bi:-1, B=r.map((d,i)=>({id:"rb"+i,x:-230+st[i]*50,y:-40,z:0,w:d*50-4,d:50,h:14+PIT[i]*9,top:d>=1?NAME[mod(PIT[i],12)]:"",ts:14,tone:i===p?"sun":"acc"})); for(let k=0;k<8;k++) B.push({id:"bt"+k,x:-230+k*50,y:30,z:0,w:46,d:24,h:6,top:String(k+1),ts:13,tone:"ghost"}); return {B,V:[[-235,-45,0],[190,60,140]]}; }},
      {n:"따라 부르기",k:"직접 해보기",h:"앱은 내 노래를 이렇게 알아들어요",legend:"어긋남은 시드가 고정된 값으로 흉내 냈어요. 센트는 반음의 100분의 1이에요.",
       b:`<p>노래를 따라 불러 주는 앱은 목소리 높이를 계속 재서 가장 가까운 음으로 바꿔 보여 줘요. 사람 목소리는 조금씩 <b>어긋나고 떨려요</b>.</p>`,
       c:S=>{ const h=TG.map((t,i)=>{ const o=RR[i]*S.er, k=Math.round(o/100); return [t+k,o-100*k]; }), bad=h.filter((x,i)=>x[0]!==TG[i]).length; return ctl(range("음정 어긋남","er",S.er,0,80,5,"±"+S.er+"센트","정확","많이")+range("목소리 떨림","vb",S.vb,0,50,5,S.vb+"센트","없음","많이")+playBtn("sing","목소리 듣기",16))+`<p>${bad?`<b>${bad}개</b> 음이 옆 음으로 들려요. 어긋남이 50센트를 넘으면 앱이 다른 음으로 읽어요.`:"모든 음을 제대로 알아들어요. 떨림은 평균을 내면 사라져요."}</p>`; },
       scene:S=>{ const B=[], L=[], pts=[]; TG.forEach((t,i)=>{ const o=RR[i]*S.er, k=Math.round(o/100), heard=t+k, z=14+t*9; B.push({id:"tg"+i,x:-210+i*105,y:-40,z,w:100,d:40,h:6,tone:"ghost"}); L.push({id:"dn"+i,x:-160+i*105,y:-20,z:z+6,dy:-26,text:`${NAME[mod(heard,12)]} ${o-100*k>=0?"+":""}${Math.round(o-100*k)}`,tone:heard===t?"mute":"bad"}); for(let j=0;j<=24;j++){ const u=j/24; pts.push([-210+(i+u)*105,-20,z+3+(sing(S,i,u)-t*100)/100*9]); } }); const run=playing?.name==="sing", i=Math.min(3,Math.floor(S.t)); if(run) B.push({id:"cur",x:-210+S.t*105-6,y:-26,z:14+TG[i]*9+(sing(S,i,S.t%1)-TG[i]*100)/100*9,w:12,d:12,h:12,...CYL,tone:"sun"}); return {B,L,W:[{p:pts,tone:"acc thick",over:1}],V:[[-220,-50,0],[200,10,110]]}; }}
    ]};
})();

/* ═════════ 악기 맞추기 ═════════ */
const TUNING=(()=>{
  const {TAU,hz,cents,NAME,MAJS,mod,f1,SND}=ART.music2Staff.kit;
  const REF=[415,430,440,442], NM8=["도","레","미","파","솔","라","시","도"], BF=[110,220,440,880], PURE5=1200*Math.log2(1.5);
  const STR=[["6번 줄",82.41],["5번 줄",110],["4번 줄",146.83],["3번 줄",196],["2번 줄",246.94],["1번 줄",329.63]], PL=[["첼로",-14],["바이올린",9],["플루트",18],["클라리넷",-6],["트럼펫",22]];
  const v=t=>331.3+.606*t, near=f=>{ const m=69+12*Math.log2(f/440), n=Math.round(m); return [n,(m-n)*100,440*2**((n-69)/12)]; }, pname=n=>NAME[mod(n,12)]+(Math.floor(n/12)-1);
  const left=sg=>12*(PURE5-sg)-8400, third=sg=>4*(PURE5-sg)-2400, fr=k=>-240+1100*(1-2**(-k/12));
  const off=(S,i)=>i<S.tn?0:PL[i][1];
  const vib=(S,k=3)=>playing?k*Math.sin(S.t*60):0;
  return {id:"tuning",title:"악기 맞추기",sub:"기준음과 맥놀이, 센트로 악기를 맞추는 방법을 알아봐요.",legend:SIM,key:"조율 튜닝 기준음 440Hz 맥놀이 센트 평균율 튜너 소리굽쇠 합주",
    init:()=>({step:0,t:0,bi:-1,rf:2,fb:436,bf:2,dh:1,sg:0,ins:0,lo:0,tc:20,fq:225,sd:0,dt:12,tn:0}),
    enter:S=>{ SND.hush(); S.t=0; S.bi=-1; },
    acts:{fork:(S,dt)=>{ SND.hold([[REF[S.rf],.09]]); S.t+=dt; }, beat2:(S,dt)=>{ SND.hold([[440,.06],[S.fb,.06]]); S.t+=dt; },
      fifth:(S,dt)=>{ SND.hold([[220,.06],[220*2**((PURE5-S.sg)/1200),.06]]); S.t+=dt; },
      inst:(S,dt)=>{ SND.hold([[S.ins?440*v(S.tc)/v(20):440*Math.sqrt(1-S.lo/100),.08],[440,.04]]); S.t+=dt; },
      tone:(S,dt)=>{ SND.hold([[S.fq,.07]]); S.t+=dt; },
      pair:(S,dt)=>{ const i=S.sd, f=STR[i][1]*2**((i===3?4:5)/12); SND.hold([[f,.06],[STR[i+1][1]*2**(S.dt/1200),.06]]); S.t+=dt; },
      ens:(S,dt)=>{ SND.hold(PL.map((p,i)=>[440*2**(off(S,i)/1200),.04])); S.t+=dt; },
      next:S=>{ S.tn=Math.min(5,S.tn+1); }, reset:S=>{ S.tn=0; }},
    goals:[["기준음 440Hz",0],["맥놀이로 음 맞추기",1],["센트로 재기",2],["5도를 줄여 맞추는 까닭",3],["음이 내려가는 까닭",4],["튜너가 음을 듣는 법",5],["기타 줄 맞추기",6],["합주에서 기준음 맞추기",7]],
    hud:S=>{ const r=REF[S.rf], d=Math.abs(S.fb-440), f=BF[S.bf], c=1200*Math.log2((f+S.dh)/f), [n,cc]=near(S.fq), i=S.sd, fp=STR[i][1]*2**((i===3?4:5)/12), fu=STR[i+1][1]*2**(S.dt/1200), sp=Math.max(...PL.map((p,k)=>off(S,k)))-Math.min(...PL.map((p,k)=>off(S,k))); return [
      [["기준음(라)",r+"Hz",1],["가운데 도",f1(r*2**(-9/12))+"Hz",1],["440Hz와",f1(cents(r/440))+"센트",0]],
      [["두 소리",`440 · ${S.fb}Hz`,0],["맥놀이",d?`1초에 ${f1(d)}번`:"없어요",1]],
      [["센트",f1(c)+"센트",1],["1Hz 차이",f1(1200*Math.log2((f+1)/f))+"센트",0]],
      [["5도의 크기",f1(PURE5-S.sg)+"센트",1],["12번 쌓은 틈",f1(left(S.sg))+"센트",1],["장3도",f1(third(S.sg))+"센트",0]],
      [["어긋남",f1(S.ins?1200*Math.log2(v(S.tc)/v(20)):600*Math.log2(1-S.lo/100))+"센트",1],["진동수",Math.round(S.ins?440*v(S.tc)/v(20):440*Math.sqrt(1-S.lo/100))+"Hz",0]],
      [["한 번 떠는 시간",(1000/S.fq).toFixed(2)+"ms",1],["가까운 음",pname(n)+" "+(cc>=0?"+":"")+Math.round(cc),1]],
      [["누르는 곳",(i===3?4:5)+"프렛",0],["맥놀이",`1초에 ${f1(Math.abs(fp-fu))}번`,1]],
      [["맞춘 악기",S.tn+" / 5",1],["가장 먼 두 소리",sp+"센트",1]]][S.step]; },
    steps:[
      {n:"기준음",k:"직접 해보기",h:"모두가 같은 라를 약속해요",legend:"기준음을 바꾸면 모든 음의 진동수가 같은 비율로 바뀌어요.",
       b:`<p>악기를 맞추려면 먼저 모두가 약속한 <b>기준음</b>이 필요해요. 오늘날은 가운데 도 위의 라를 <b>440Hz</b>로 맞추는 일이 많아요.</p>`,
       c:S=>{ const r=REF[S.rf], c=cents(r/440); return ctl(picks("라의 진동수","rf",REF.map(x=>x+"Hz"),S.rf)+GAP+playBtn("fork","소리 듣기",16))+`<p>라가 ${r}Hz이면 가운데 도는 <b>${f1(r*2**(-9/12))}Hz</b>예요. 440Hz보다 ${Math.abs(c)<.5?"같아요.":`${Math.abs(c).toFixed(0)}센트 ${c<0?"낮아요":"높아요"}.`}</p>`; },
       r:`옛 악기로 옛 음악을 연주할 때는 415Hz 근처를, 일부 오케스트라는 442Hz 근처를 쓰기도 해요.`,
       scene:S=>{ const r=REF[S.rf], fk=part("music2Fork","fk",-200,0,{text:String(r),sw:vib(S)}), B=MAJS.concat(12).map((m,i)=>{ const f=r*2**((m-9)/12); return {id:"nb"+i,x:-120+i*50,y:-20,z:0,w:38,d:40,h:f*.28,face:NM8[i],fs:15,top:String(Math.round(f)),ts:13,tone:i===5?"acc":""}; }); return {B:[fk,...B],L:[under(fk,"소리굽쇠",{tone:"mute"})],V:[[-240,-30,0],[260,30,190]]}; }},
      {n:"맥놀이로 맞추기",k:"직접 해보기",h:"웅웅거림이 사라지면 맞은 거예요",
       b:`<p>기준음과 내 소리를 함께 울리면 진동수가 다를 때 <b>맥놀이</b>가 생겨요. 슬라이더로 내 소리를 움직여 웅웅거림이 사라지는 곳을 찾아 보세요.</p>`,
       c:S=>{ const d=Math.abs(S.fb-440); return ctl(range("내 소리","fb",S.fb,430,450,.5,S.fb+"Hz","낮게","높게")+playBtn("beat2","함께 듣기",16))+`<p>${d<.2?"<b>맥놀이가 사라졌어요.</b> 소리가 맞았어요!":`차이 ${d}Hz라서 1초에 <b>${d}번</b> 웅웅거려요. ${S.fb>440?"내 소리가 높아요. 줄을 풀어요.":"내 소리가 낮아요. 줄을 조여요."}`}</p>`; },
       r:`악기를 맞출 때 귀로 가장 쉽게 찾는 신호가 맥놀이예요. 느려질수록 거의 다 맞은 거예요.`,
       scene:S=>{ const d=Math.abs(S.fb-440), ok=d<.2, a=part("music2Fork","fa",-250,0,{text:"440",sw:vib(S),m:"steel"}), b=part("music2Fork","fb",190,0,{text:String(S.fb),sw:vib(S),m:ok?"green":"steel"}), env=s=>Array.from({length:161},(_,i)=>{ const u=i/160; return [-170+u*320,0,70+s*40*Math.abs(Math.cos(Math.PI*d*u))]; }); return {B:[a,b],L:[above(a,"기준 440Hz",{tone:"mute"}),above(b,S.fb+"Hz",{tone:ok?"sun":"mute"}),{id:"bn",x:-10,y:0,z:35,dy:-8,text:ok?"맥놀이 없음":`1초에 ${d}번`,tone:ok?"sun":"bad"}],W:[{p:env(1),tone:"sun thick",over:1},{p:env(-1),tone:"sun thick",over:1},{p:[[-170,0,70],[150,0,70]],tone:"mute"}],V:[[-260,-30,0],[230,30,130]]}; }},
      {n:"센트",k:"직접 해보기",h:"반음의 100분의 1로 어긋남을 재요",legend:"센트 = 1200 × log₂(진동수 비)로 직접 계산했어요.",
       b:`<p>두 소리의 높이 차이는 <b>센트</b>로 재요. 반음이 <b>100센트</b>, 한 옥타브가 1200센트예요. 같은 1Hz 차이도 높은 음에서는 훨씬 작게 들려요.</p>`,
       c:S=>{ const f=BF[S.bf], c=1200*Math.log2((f+S.dh)/f); return ctl(picks("기준 소리","bf",BF.map(x=>x+"Hz"),S.bf)+range("차이","dh",S.dh,-10,10,.5,(S.dh>0?"+":"")+S.dh+"Hz","낮게","높게"))+`<p>${f}Hz에서 ${S.dh>0?"+":""}${S.dh}Hz는 <b>${c.toFixed(1)}센트</b>예요. ${Math.abs(c)<5?"대부분 알아채기 어려워요.":Math.abs(c)<20?"귀 밝은 사람은 알아채요.":"누구나 어긋났다고 느껴요."}</p>`; },
       scene:S=>{ const f=BF[S.bf], c=1200*Math.log2((f+S.dh)/f), cl=Math.max(-100,Math.min(100,c)), mx=-220+(cl+100)/200*440, B=[{id:"rl",x:-220,y:-100,z:0,w:440,d:30,h:8,tone:"dark"}]; for(let i=0;i<9;i++) B.push({id:"tk"+i,x:-222+i*55,y:-100,z:8,w:4,d:30,h:i===4?16:8,tone:"thin"}); B.push({id:"mk",x:mx-14,y:-107,z:8,w:28,d:28,h:34,...CYL,tone:Math.abs(c)>100?"bad":"sun"}); BF.forEach((x,i)=>{ const q=1200*Math.log2((x+1)/x); B.push({id:"cb"+i,x:-160+i*100,y:40,z:0,w:50,d:50,h:8+q*5,face:x+"Hz",fs:12,top:q.toFixed(1),ts:14,tone:i===S.bf?"acc":""}); }); return {B,L:[{id:"m1",x:-220,y:-85,z:8,dy:34,text:"−100",tone:"mute"},{id:"m2",x:0,y:-85,z:8,dy:34,text:"0",tone:"mute"},{id:"m3",x:220,y:-85,z:8,dy:34,text:"+100",tone:"mute"},{id:"m4",x:-60,y:65,z:0,dy:96,text:"1Hz 차이의 센트 (위 숫자)",tone:"mute"}],V:[[-240,-110,0],[240,100,100],[-60,170,0]]}; }},
      {n:"5도 줄이기",k:"직접 해보기",h:"모든 5도를 조금씩 좁혀서 맞춰요",legend:"5도를 12번 쌓은 값과 장3도는 센트로 직접 계산했어요.",
       b:`<p>순수한 5도(3:2)는 701.96센트라서 12번 쌓으면 7옥타브보다 <b>23.5센트</b> 남아요. 5도를 조금씩 줄여 이 틈을 없앤 것이 <b>평균율</b>이에요.</p>`,
       c:S=>{ const l=left(S.sg), t=third(S.sg); return ctl(range("5도를 줄이는 양","sg",S.sg,0,3,.05,S.sg.toFixed(2)+"센트","그대로","3센트")+playBtn("fifth","5도 듣기",16))+`<p>5도가 <b>${(PURE5-S.sg).toFixed(2)}센트</b>일 때 남는 틈은 <b>${l.toFixed(1)}센트</b>예요. ${Math.abs(l)<.5?"틈이 거의 사라졌어요.":l>0?"아직 높아요.":"너무 많이 줄였어요."} 이때 장3도는 ${t.toFixed(1)}센트예요.</p>`; },
       r:`평균율의 5도는 700센트로 순수한 5도보다 약 2센트 좁아요. 장3도는 순수한 386센트보다 14센트쯤 넓어요.`,
       scene:S=>{ const l=left(S.sg), tn=part("music2Tuner","tn",0,-110,{cents:l,text:`틈 ${l.toFixed(1)}`}), B=seq(13,k=>{ const d=k*(PURE5-S.sg-700); return {id:"sk"+k,x:-215+k*34,y:20,z:0,w:26,d:40,h:4+Math.abs(d)*5,tone:Math.abs(d)>5?"bad":"acc"}; }); const g12=12*(PURE5-S.sg-700); return {B:[tn,...B],L:[above(tn,"12번 쌓은 뒤 남는 틈(센트)",{tone:"mute"}),above(B[12],f1(g12),{tone:Math.abs(g12)>5?"bad":"sun"}),{id:"sl",x:-215,y:20,z:20,dy:30,text:"5도를 쌓을 때마다 어긋남이 커져요",tone:"mute"}],V:[[-230,-120,0],[220,70,130]]}; }},
      {n:"내려가는 음",k:"직접 해보기",h:"줄은 풀리고 관은 온도를 타요",legend:"줄은 진동수 ∝ √장력, 관은 소리 속도 331.3+0.606×온도(°C)로 계산했어요.",
       b:`<p>시간이 지나면 음이 틀어져요. 줄이 느슨해지면 음이 <b>낮아지고</b>, 관악기는 따뜻해져 소리가 빨라지면 음이 높아져요.</p>`,
       c:S=>{ const f=S.ins?440*v(S.tc)/v(20):440*Math.sqrt(1-S.lo/100), c=1200*Math.log2(f/440); return ctl(picks("악기","ins",["기타 줄","플루트"],S.ins)+(S.ins?range("방 온도","tc",S.tc,10,35,1,S.tc+"°C","춥게","덥게"):range("풀린 정도(장력)","lo",S.lo,0,10,.5,S.lo+"% 줄어요","그대로","10%"))+playBtn("inst","440Hz와 견주기",16))+`<p>${S.ins?`${S.tc}°C에서 소리 속도는 ${v(S.tc).toFixed(1)}m/s예요.`:`장력이 ${S.lo}% 줄었어요.`} 진동수 <b>${Math.round(f)}Hz</b>, 440Hz보다 <b>${Math.abs(c).toFixed(1)}센트</b> ${Math.abs(c)<.05?"같아요":c>0?"높아요":"낮아요"}.</p>`; },
       scene:S=>{ const f=S.ins?440*v(S.tc)/v(20):440*Math.sqrt(1-S.lo/100), c=1200*Math.log2(f/440), tn=part("music2Tuner","tn",190,0,{cents:c,text:Math.round(f)+"Hz"}), B=[tn], W=[], L=[under(tn,"튜너",{tone:"mute"})]; if(S.ins){ B.push({id:"pp",x:-240,y:-20,z:10,w:250,d:40,h:36,tone:"acc"},part("bar","th",90,0,{h:20+S.tc*3,w:34,d:34,m:S.tc>26?"bad":"acc"})); L.push({id:"tp",x:90,y:0,z:20+S.tc*3,dy:-26,text:S.tc+"°C",tone:"sun"}); } else { const sag=S.lo*3; B.push({id:"p1",x:-240,y:-20,z:0,w:14,d:40,h:70,tone:"dark"},{id:"p2",x:10,y:-20,z:0,w:14,d:40,h:70,tone:"dark"}); W.push({p:[[-226,0,64],[10,0,64]],tone:"mute"},{p:Array.from({length:41},(_,i)=>[-226+236*i/40,0,64-sag*Math.sin(Math.PI*i/40)]),tone:"acc thick",over:1}); L.push({id:"sg",x:-108,y:0,z:90,dy:-20,text:S.lo?`장력 ${S.lo}% 줄어요`:"팽팽해요",tone:S.lo?"bad":"mute"}); } return {B,W,L,V:[[-250,-30,0],[260,40,100]]}; }},
      {n:"튜너",k:"직접 해보기",h:"튜너는 되풀이되는 길이를 재요",legend:"20ms 동안의 파형이에요. 노란 선 사이가 한 번 떠는 시간이에요.",
       b:`<p>튜너는 마이크로 들은 소리에서 파형이 <b>한 바퀴 되풀이되는 시간</b>을 재요. 그 시간의 역수가 진동수예요. 가까운 음 이름과 센트 차이를 보여 줘요.</p>`,
       c:S=>{ const [n,c,nf]=near(S.fq), p=1000/S.fq; return ctl(range("소리의 진동수","fq",S.fq,100,500,1,S.fq+"Hz","낮게","높게")+playBtn("tone","소리 듣기",16))+`<p>한 번 떠는 데 <b>${p.toFixed(2)}ms</b>, 1000 ÷ ${p.toFixed(2)} = ${S.fq}Hz예요. 가장 가까운 음은 <b>${pname(n)}</b>(${f1(nf)}Hz)이고 ${Math.abs(c)<1?"딱 맞아요.":`${Math.abs(c).toFixed(0)}센트 ${c>0?"높아요":"낮아요"}.`}</p>`; },
       scene:S=>{ const [n,c]=near(S.fq), p=1000/S.fq, x1=-232+232*p/20, tn=part("music2Tuner","tn",190,0,{cents:c,text:pname(n)}); return {B:[{id:"bd",x:-240,y:-40,z:0,w:250,d:60,h:8,tone:"dark"},tn],W:[{p:Array.from({length:301},(_,i)=>[-232+232*i/300,-10,50+28*Math.sin(TAU*S.fq*.02*i/300)]),tone:"acc thick",over:1},{p:[[-232,-10,15],[-232,-10,95]],tone:"sun",over:1},{p:[[x1,-10,15],[x1,-10,95]],tone:"sun",over:1},{p:[[-232,-10,95],[x1,-10,95]],tone:"sun thick",arrow:1,over:1}],L:[{id:"pr",x:(-232+x1)/2,y:-10,z:95,dy:-22,text:p.toFixed(1)+"ms",tone:"sun"},under(tn,"튜너",{tone:"mute"})],V:[[-250,-50,0],[260,30,110]]}; }},
      {n:"기타 맞추기",k:"직접 해보기",h:"5프렛과 다음 줄을 견줘요",legend:"기타 개방현 진동수(82.41~329.63Hz)로 직접 계산했어요.",
       b:`<p>기타는 낮은 줄의 <b>5프렛</b>을 누른 소리가 바로 위 줄의 개방 소리와 같아요. 3번 줄만 4프렛이에요. 둘을 함께 울려 맥놀이를 지워요.</p>`,
       c:S=>{ const i=S.sd, k=i===3?4:5, fp=STR[i][1]*2**(k/12), fu=STR[i+1][1]*2**(S.dt/1200), bt=Math.abs(fp-fu); return ctl(picks("맞출 줄","sd",STR.slice(1).map(x=>x[0]),S.sd)+range("그 줄의 어긋남","dt",S.dt,-40,40,1,(S.dt>0?"+":"")+S.dt+"센트","낮게","높게")+playBtn("pair","두 소리 듣기",16))+`<p>${STR[i][0]} ${k}프렛 ${f1(fp)}Hz, ${STR[i+1][0]} ${f1(fu)}Hz: <b>1초에 ${f1(bt)}번</b> 웅웅거려요. ${Math.abs(S.dt)<2?"거의 맞았어요!":S.dt>0?"위 줄이 높아요. 풀어요.":"위 줄이 낮아요. 조여요."}</p>`; },
       scene:S=>{ const i=S.sd, k=i===3?4:5, ys=j=>-52+j*17, B=[{id:"nk",x:-240,y:-60,z:0,w:480,d:100,h:20,tone:"dark"},{id:"fr0",x:-244,y:-60,z:20,w:6,d:100,h:4,tone:"sun"}]; for(let q=1;q<=7;q++) B.push({id:"fr"+q,x:fr(q)-2,y:-60,z:20,w:3,d:100,h:3,tone:"thin"}); const fx=(fr(k-1)+fr(k))/2; B.push({id:"fg",x:fx-8,y:ys(i)-8,z:22,w:16,d:16,h:20,...CYL,tone:"bad"}); return {B,W:STR.map((s,j)=>({p:[[-240,ys(j),24],[210,ys(j),24]],tone:j===i?"acc thick":j===i+1?"sun thick":"mute",over:1})),L:[{id:"f5",x:fx,y:ys(i),z:42,dy:-28,text:k+"프렛",tone:"bad"},{id:"up",x:210,y:ys(i+1),z:24,dy:-14,text:STR[i+1][0]+" 개방",tone:"sun"}],V:[[-250,-70,0],[250,50,60]]}; }},
      {n:"함께 맞추기",k:"직접 해보기",h:"합주는 한 소리에 맞추며 시작해요",legend:"악기별 어긋남은 설명을 위한 예시예요.",
       b:`<p>오케스트라에서는 보통 오보에가 먼저 <b>라</b>를 내고 모두가 거기에 맞춰요. 한 명씩 맞출 때마다 소리가 어떻게 모이는지 들어 보세요.</p>`,
       c:S=>{ const o=PL.map((p,i)=>off(S,i)), mx=Math.max(...o), mn=Math.min(...o), bt=440*(2**(mx/1200)-2**(mn/1200)); return ctl(act("next","한 명 더 맞추기")+" "+act("reset","처음으로",1)+GAP+playBtn("ens","함께 소리 내기",16))+`<p>${S.tn>=5?"<b>모두 맞췄어요!</b> 웅웅거림이 없어요.":`가장 높은 소리와 낮은 소리가 <b>${mx-mn}센트</b> 차이라서 1초에 약 <b>${bt.toFixed(1)}번</b> 웅웅거려요.`}</p>`; },
       r:`연주 중에 악기가 따뜻해지면 음이 달라져서, 합주에서는 중간에도 다시 맞춰요.`,
       scene:S=>{ const rf=part("music2Fork","ref",0,-110,{text:"라 440",sw:vib(S)}), P=PL.map((p,i)=>part("person","p"+i,-240+i*120,50,{m:i<S.tn?"green":"sun",w:34,d:34,h:60}));  return {B:[rf,...P],L:[above(rf,"오보에가 낸 기준음",{tone:"sun"}),...P.map((b,i)=>(i%2?under:above)(b,`${PL[i][0]} ${off(S,i)>0?"+":""}${off(S,i)}`,{tone:i<S.tn?"ok":"mute"}))],V:[[-250,-120,0],[250,70,100]]}; }}
    ]};
})();
