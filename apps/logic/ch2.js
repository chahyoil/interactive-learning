"use strict";
/* ═════════ 2장 셈하고 고르는 회로 ═════════
   모든 값은 아래 nand()를 이어 붙인 회로 함수로 계산해요. */

/* ───── 새 부품 ───── */
{
  // x-y 평면의 윤곽을 높이 h로 세운 판. 보이는 옆면만 뒤에서부터 그려요.
  const slab=(pl,h,m)=>{ let a=pl.slice(), ar=0; a.forEach((p,i)=>{ const q=a[(i+1)%a.length]; ar+=p[0]*q[1]-q[0]*p[1]; }); if(ar<0) a.reverse();
    const f=[]; a.forEach((p,i)=>{ const q=a[(i+1)%a.length], nx=q[1]-p[1], ny=p[0]-q[0]; if(nx+ny>1e-6) f.push({k:p[0]+q[0]+p[1]+q[1],s:pg([[p[0],p[1],h],[q[0],q[1],h],[q[0],q[1],0],[p[0],p[1],0]],ny>=nx?m[1]:m[2])}); });
    return f.sort((x,y)=>x.k-y.k).map(x=>x.s).join("")+pg(a.map(p=>[p[0],p[1],h]),m[0]); };
  // MUX(고르개): n개 입력 중 sel번 길이 노랗게 이어져요. rev:1이면 하나를 n곳 중 하나로 보내는 디멀티플렉서.
  ART.logic2Mux=(w,d,h,o)=>{ const n=o.n||4, t=d*.2, rv=o.rev, sel=o.sel??-1, H=h+.5, c=d/2, yi=i=>d*.08+(i+.5)*d*.84/n;
    let s=slab(rv?[[0,t],[w,0],[w,d],[0,d-t]]:[[0,0],[w,t],[w,d-t],[0,d]],h,mat(o,"steel"));
    const way=i=>rv?[[0,c,H],[w*.2,c,H],[w*.62,yi(i),H],[w,yi(i),H]]:[[0,yi(i),H],[w*.38,yi(i),H],[w*.8,c,H],[w,c,H]];
    for(let i=0;i<n;i++) if(i!==sel) s+=line(way(i),"rgba(35,33,29,.38)",1.6);
    if(sel>=0&&sel<n) s+=line(way(sel),"#23211d",6.4)+line(way(sel),"var(--sun)",3.8);
    if(n<=8) for(let i=0;i<n;i++) s+=word(String(i),"T",rv?w*.9:w*.1,yi(i)-d*.03,H,Math.min(15,d*.5/n),"#35445f");
    return s; };
  // ALU: 가운데가 파인 V 모양 계산 상자. 윗면에 text
  ART.logic2Alu=(w,d,h,o)=>{ const m=mat(o,"acc"); let s=slab([[0,0],[w,d*.28],[w,d*.72],[0,d],[0,d*.62],[w*.24,d*.5],[0,d*.38]],h,m);
    s+=word("ALU","T",w*.6,d*.5-d*.08,h,Math.min(22,w*.15),"#fff"); if(o.text) s+=word(o.text,"T",w*.6,d*.5+d*.12,h,o.fs||Math.min(17,w*.11),"#fff"); return s; };
  // 숫자판: 막대 일곱 개(a~g). on은 켜진 막대 비트(a가 맨 아래 비트)
  ART.logic2Seg=(w,d,h,o)=>{ const on=o.on||0, Y=d*.7, L=w*.24, R=w*.76, T=h*.86, B=h*.14, M=h*.5, th=w*.085, g=th*.55;
    let s=cube(0,d*.3,0,w,d*.4,h,MAT.navy)+onF(w*.07,h*.04,w*.86,h*.92,Y,"#141c30");
    const seg=[[L+g,T-th,R-L-2*g,th],[R-th,M+g,th,T-M-2*g],[R-th,B+g,th,M-B-2*g],[L+g,B,R-L-2*g,th],[L,B+g,th,M-B-2*g],[L,M+g,th,T-M-2*g],[L+g,M-th/2,R-L-2*g,th]];
    seg.forEach(([x,z,ww,hh],i)=>{ s+=onF(x,z,ww,hh,Y,on>>i&1?"#ff6b57":"#2c3752"); }); return s; };
  SIZE.logic2Mux=[120,420,30]; SIZE.logic2Alu=[170,220,40]; SIZE.logic2Seg=[130,40,190];
}

const [COMPARE,MUXDEC,SHIFTER,ALU,MULT]=(()=>{
  /* ───── NAND로 만든 회로 ───── */
  const nand=(a,b)=>a&b?0:1, not=a=>nand(a,a), and=(a,b)=>not(nand(a,b)), or=(a,b)=>nand(not(a),not(b));
  const xor=(a,b)=>{ const n=nand(a,b); return nand(nand(a,n),nand(n,b)); };
  const mux2=(a,b,s)=>nand(nand(a,not(s)),nand(s,b));
  // 입력 여러 개 중 sel번: MUX 두 개짜리를 나무처럼 쌓아요
  const muxN=(ins,sel)=>{ let v=ins.slice(); for(let k=0;v.length>1;k++){ const s=sel>>k&1, nx=[]; for(let i=0;i<v.length;i+=2) nx.push(mux2(v[i],v[i+1]??0,s)); v=nx; } return v[0]; };
  const muxW=(words,sel,n)=>{ let o=0; for(let i=0;i<n;i++) o|=muxN(words.map(x=>x>>i&1),sel)<<i; return o; };
  const fullAdd=(a,b,c)=>{ const p=xor(a,b); return [xor(p,c),or(and(a,b),and(p,c))]; };
  function addBits(a,b,n,cin=0){ let out=0; const carry=[cin]; for(let i=0;i<n;i++){ const [s,c]=fullAdd(a>>i&1,b>>i&1,carry[i]); out|=s<<i; carry.push(c); } return {out,carry,c:carry[n],v:xor(carry[n],carry[n-1])}; }
  const invBits=(b,n,on=1)=>{ let o=0; for(let i=0;i<n;i++) o|=xor(b>>i&1,on)<<i; return o; };
  const subBits=(a,b,n)=>addBits(a,invBits(b,n),n,1);
  const each=(f,a,b,n)=>{ let o=0; for(let i=0;i<n;i++) o|=f(a>>i&1,b>>i&1)<<i; return o; };
  const isZero=(v,n)=>{ let o=0; for(let i=0;i<n;i++) o=or(o,v>>i&1); return not(o); };
  // 칸 하나 밀기 층: 칸마다 MUX 두 개짜리. s가 1이면 sh칸 왼쪽(+)·오른쪽(−)에서 가져와요
  const layer=(v,n,sh,s,fill=0)=>{ let o=0; for(let i=0;i<n;i++){ const j=i-sh, src=j>=0&&j<n?v>>j&1:fill; o|=mux2(v>>i&1,src,s)<<i; } return o; };
  const M=n=>(1<<n)-1, sg=(v,n)=>(v&M(n))>=1<<(n-1)?(v&M(n))-(1<<n):v&M(n);
  const bin=(v,n)=>(v&M(n)).toString(2).padStart(n,"0"), bin8=v=>{ const s=bin(v,8); return s.slice(0,4)+" "+s.slice(4); };
  const mn=v=>String(v).replace("-","−");
  const flagsOf=(r,n)=>({z:isZero(r.out,n),n:r.out>>(n-1)&1,c:r.c??0,v:r.v??0});

  /* ───── 그리기 도우미 ───── */
  const wr=(on,...p)=>({p:p.map(([x,y])=>[x,y,2]),tone:on?"sun":"solid"}), lit=W=>W.sort((a,b)=>(a.tone==="sun")-(b.tone==="sun"));
  const sw=(label,list)=>`<div class="lb">${label}</div><div class="picks">${list.map(([key,name,v])=>`<button type="button" data-set="${key}" data-val="${v?0:1}" aria-pressed="${!!v}">${name} = ${v?1:0}</button>`).join("")}</div>`;
  const swB=(id,name,x,y,v,hit,w=56)=>({id,x:x-w/2,y:y-w/2,z:0,w,d:w,h:32,face:name,fs:name.length>2?16:20,top:String(v),tone:v?"sun":"",hit});
  const gate=(id,name,x,y,v,w=90)=>({id,x:x-w/2,y:y-30,z:0,w,d:60,h:36,face:name,fs:name.length>3?17:21,top:v===undefined?"":String(v),tone:v?"acc":""});
  const lamp=(id,name,x,y,v)=>({id,x:x-31,y:y-31,z:0,w:62,d:62,h:30,...CYL,face:name,fs:name.length>2?16:20,top:String(v),tone:v?"sun":"dark"});
  const box=(id,face,x,y,w,d,o={})=>({id,x:x-w/2,y:y-d/2,z:0,w,d,h:34,face,fs:20,tone:"dark",...o});
  const tag=(id,x,y,text,o={})=>{ const ts=o.ts||17, w=Math.ceil(textW(text,ts))+28; return {id,x:x-w/2,y:y-19,z:0,w,d:38,h:8,top:text,ts,tone:"dark",...o}; };
  // 비트 칸 n개를 한 줄로. 맨 왼쪽이 가장 큰 자리예요. o={x,y,sp,w,pre,on,hit:[key,지금 값],face:i=>글자,more:i=>{…}}
  const rowOf=(v,n,o={})=>{ const {x=0,y=0,sp=60,w=46,pre="c",on="sun"}=o; return seq(n,j=>{ const i=n-1-j, b=v>>i&1, cx=x+(j-(n-1)/2)*sp; return {id:pre+i,x:cx-w/2,y:y-w/2,z:0,w,d:w,h:b?28:16,top:String(b),ts:w<40?18:22,tone:b?on:"",...(o.face?{face:o.face(i),fs:o.fs||15}:{}),...(o.hit?{hit:[o.hit[0],o.hit[1]^(1<<i)]}:{}),...(o.more?.(i,b)||{})}; }); };
  const colX=(i,n,o={})=>(o.x||0)+((n-1-i)-(n-1)/2)*(o.sp||60);
  const W8=(y,signed,v,pre="wt")=>seq(8,j=>{ const i=7-j, b=v>>i&1, t=(i===7&&signed?"−":"")+(1<<i); return {id:pre+i,x:-210+j*60-27,y:y-17,z:0,w:54,d:34,h:b?12:5,top:t,ts:15,tone:b?(i===7&&signed?"bad":"acc"):""}; });

  /* ═════════ 더하는 회로에 이어 붙이기 ═════════ */
  { const L=KEEP["adder"];
    // 게이트 하나에 1ns. 칸마다 답이 나오는 때를 세어요.
    const ripple=n=>{ const c=[0], s=[]; for(let i=0;i<n;i++){ s.push(Math.max(1,c[i])+1); c.push(Math.max(1,Math.max(1,c[i])+1)+1); } return {c,s,gates:5*n,end:Math.max(...s)}; };
    const ahead=n=>{ const c=[0], s=[]; let gates=0; for(let k=0;k<n/4;k++){ const t=Math.max(1,c[4*k])+2; for(let j=1;j<=4;j++){ c.push(t); gates+=j+1; } } for(let i=0;i<n;i++){ s.push(Math.max(1,c[i])+1); gates+=3; } return {c,s,gates,end:Math.max(...s)}; };
    const tim=(w,n)=>w?ahead(n):ripple(n), EXA=127, EXB=1, exr=addBits(EXA,EXB,8);
    const ang=k=>(k/16)*2*Math.PI-Math.PI/4, RR=178, at=(k,r=RR)=>[r*Math.sin(ang(k)),-r*Math.cos(ang(k))];
    const lab=(S,v)=>`${bin(v,4)} (${S.rd?mn(sg(v,4)):v})`;
    more(L,{init:{ring:15,rb:1,rd:0,cw:0,cn:8,ct:0},
      acts:{carry:S=>{ const e=tim(S.cw,8).end; if(S.ct>=e){ S.ct=0; return; } S.ct++; if(S.ct>=e) return false; }, carry0:S=>{ S.ct=0; }},
      goals:[["넘침과 수의 원",0],["올림을 기다리는 시간",1]],
      steps:[
      {n:"수의 원",k:"직접 해보기",h:"네 칸 수는 원을 따라 돌아요",legend:"빨간 선이 넘치는 자리예요. 원의 칸을 눌러 A를 골라도 돼요.",
       b:`<p>네 칸에서 15에 1을 더하면 <b>넘침</b>이 생겨 0으로 돌아와요. <b>2의 보수</b>로 읽으면 1111은 −1이에요.</p>`,
       c:S=>{ const r=addBits(S.ring,S.rb,4), a=sg(S.ring,4), b=sg(S.rb,4), o=sg(r.out,4); return ctl(picks("읽는 법","rd",["0~15로","−8~7로"],S.rd)+`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:10px"><div>`+range("A","ring",S.ring,0,15,1,lab(S,S.ring),"0000","1111")+`</div><div>`+range("B","rb",S.rb,0,15,1,lab(S,S.rb),"0000","1111")+`</div></div>`)
         +`<p>${S.rd?(r.v?`${mn(a)} + ${mn(b)} = ${mn(a+b)}인데 원에서는 <b>${mn(o)}</b>예요. −8~7을 벗어나 값이 달라졌어요.`:`${mn(a)} + ${mn(b)} = <b>${mn(o)}</b>. 음수도 같은 더하기 회로로 맞게 나와요.`):(r.c?`${S.ring} + ${S.rb} = ${S.ring+S.rb}인데 네 칸에는 <b>${r.out}</b>만 남아요. 16자리 올림이 넘쳐 나갔어요.`:`${S.ring} + ${S.rb} = <b>${r.out}</b>. 원을 ${S.rb}칸 돌았어요.`)}</p>`; },
       r:`CPU는 같은 덧셈기로 양수와 음수를 더해요.`,
       hud:S=>{ const r=addBits(S.ring,S.rb,4), bad=S.rd?r.v:r.c; return [["결과 네 칸",bin(r.out,4),0],["읽은 값",S.rd?mn(sg(r.out,4)):r.out,1],["넘침",bad?"났어요":"없어요",bad]]; },
       scene:S=>{ const r=addBits(S.ring,S.rb,4), B=[], on=k=>((k-S.ring)&15)<=S.rb;
         for(let k=0;k<16;k++){ const [x,y]=at(k), me=k===S.ring, out=k===r.out, pass=on(k)&&S.rb>0; B.push({id:"rg"+k,x:x-23,y:y-23,z:0,w:46,d:46,h:out?24:me?21:pass?18:14,top:S.rd?mn(sg(k,4)):String(k),ts:19,tone:out?"sun":me?"acc":"",hit:["ring",k],delay:k*15}); }
         B.push(...rowOf(r.out,4,{pre:"ro",sp:50,w:40}));
         const seam=S.rd?8:0, [x1,y1]=at(seam-.5,RR-34), [x2,y2]=at(seam-.5,RR+34);
         return {B,W:[{p:[[x1,y1,2],[x2,y2,2]],tone:"bad"}],L:[]}; }},
      {n:"올림 기다리기",k:"직접 해보기",h:"올림이 줄줄이 기다려요",legend:"게이트 하나를 지나는 데 1ns라고 잡은 설명용 값이에요.",
       b:`<p>0111 1111 + 1에서 네 칸씩 <b>올림을 미리 계산</b>하면 더 빨라요.</p>`,
       c:S=>{ const a=tim(S.cw,S.cn);
         const row=html=>`<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${html}</div>`;
         return ctl(row(picks("방식","cw",["줄줄이 잇기","4칸씩 미리 보기"],S.cw))+GAP+row(pickN("칸 수","cn",[8,16,32,64],S.cn,"칸"))+GAP+playBtn("carry","올림 흘려 보기",160)+act("carry0","처음부터",1))
         +`<p>${S.cn}칸에 <b>${a.end}ns</b>, 게이트 ${a.gates}개예요.</p>`; },
       r:`입력이 여럿인 게이트도 하나로 세요.`,
       hud:S=>[["지난 시간",S.ct+"ns",1],["그림의 8칸 끝",tim(S.cw,8).end+"ns",0],[S.cn+"칸 끝",tim(S.cw,S.cn).end+"ns",0]],
       scene:S=>{ const t=tim(S.cw,8), X=i=>245-i*70, B=[], W=[];
         for(let i=0;i<8;i++){ const ok=S.ct>=t.s[i], b=exr.out>>i&1; B.push({id:"ad"+i,x:X(i)-23,y:-23,z:0,w:46,d:46,h:ok?34:20,face:"+",fs:20,top:ok?String(b):"?",ts:22,tone:ok?(b?"sun":"acc"):""});
           if(i<7){ const on=S.ct>=t.c[i+1]&&exr.carry[i+1]; W.push(wr(on,[X(i),40],[X(i+1),40])); } }
         if(S.cw) for(let k=0;k<2;k++){ const cx=(X(4*k)+X(4*k+3))/2, ok=S.ct>=t.c[4*k+4]; B.push({id:"la"+k,x:cx-125,y:-120,z:0,w:250,d:46,h:ok?22:12,top:"미리 보기",ts:17,tone:ok?"acc":""}); for(let j=0;j<4;j++) W.push({p:[[X(4*k+j),-97,2],[X(4*k+j),-23,2]],tone:"mute"}); }
         if(S.cw) W.push(wr(S.ct>=t.c[4],[X(4)+48,-120],[X(3)-48,-120]));
         return {B,W:lit(W),L:[],V:[[-300,-150,0],[300,80,0]]}; }}
      ]});
    L.changed=(S,k)=>{ if(k==="cw") S.ct=0; };
    const e0=L.enter; L.enter=S=>{ e0?.(S); S.ct=0; };
  }

  /* ═════════ 크기 견주기 ═════════ */
  const COMPARE=(()=>{
    const QS=[[6,3],[5,11],[14,3],[12,12],[10,11],[2,3]], FL=["z","n","c","v"], FN=["Z","N","C","V"];
    const EXF=[[3,4],[7,1],[9,7],[12,12],[10,11]];
    const why=(f,r)=>[f.z?"결과가 0000이라 Z":"",f.n?"맨 왼쪽 칸이 1이라 N":"",f.c?"16자리로 올림이 나가서 C":"",f.v?"부호 있게 보면 틀린 답이라 V":""].filter(Boolean);
    const say=(a,b)=>`${bin(a,4)} + ${bin(b,4)}`;
    const sumScene=(S,a,b,o={})=>{ const r=addBits(a,b,4), f=flagsOf(r,4), B=[...rowOf(a,4,{x:-80,y:-175,pre:"qa",sp:60,face:i=>i===3?"A":"",fs:16}),...rowOf(b,4,{x:-80,y:-85,pre:"qb",sp:60,face:i=>i===3?"B":"",fs:16}),box("qadd","더하기",-80,10,260,50,{h:26}),
        ...(o.hide?seq(4,j=>({id:"qr"+(3-j),x:-80+(j-1.5)*60-23,y:110-23,z:0,w:46,d:46,h:14,top:"?",ts:22,tone:"ghost"})):rowOf(r.out,4,{x:-80,y:110,pre:"qr",sp:60}))], W=[wr(0,[-80,-62],[-80,-15]),wr(0,[-80,35],[-80,87])];
      FL.forEach((k,i)=>{ const y=-150+i*100, v=o.lamp?o.lamp(k,f[k]):f[k]; B.push({...lamp("f"+k,FN[i],210,y,v),...(o.tone?{tone:o.tone(k,f[k])}:{})}); W.push(wr(o.hide?0:f[k],[45,110],[110,110],[110,y],[179,y])); });
      return {B,W:lit(W),L:[],r,f}; };
    return {id:"compare",title:"크기 견주기",sub:"두 수가 같은지, 어느 쪽이 큰지 회로로 알아봐요.",legend:"회로를 실제로 계산한 값이에요.",key:"비교기 comparator 깃발 flag 제로 음수 올림 오버플로 부호 2의 보수",
      init:()=>({step:0,a:9,b:11,x:6,zn:4,p:3,q:5,w:128,rd:0,sa:5,sb:4,fi:0,qi:0,gz:0,gn:0,gc:0,gv:0,shown:0}),
      enter:S=>{ S.shown=0; },
      changed:(S,k)=>{ if(/^g[zncv]$/.test(k)) S.shown=0; },
      acts:{check:S=>{ S.shown=1; }, nextq:S=>{ S.qi=(S.qi+1)%QS.length; S.gz=S.gn=S.gc=S.gv=0; S.shown=0; }},
      goals:[["같은지 알아보기",0],["0인지 알아보기",1],["빼서 크기 견주기",2],["같은 칸, 다른 뜻",3],["넘침 알아보기",4],["깃발 네 개",5]],
      hud:S=>{ const s=S.step;
        if(s===0){ const d=each(xor,S.a,S.b,4); return [["XOR 결과",bin(d,4),0],["같음",isZero(d,4),1]]; }
        if(s===1){ let L=0; for(let r=S.zn;r>1;r=Math.ceil(r/2)) L++; return [["값",bin(S.x,4),0],["Z 램프",isZero(S.x,4),1],[S.zn+"칸이면",`OR ${S.zn-1}개, ${L}층`,0]]; }
        if(s===2){ const r=subBits(S.p,S.q,4); return [["A − B",bin(r.out,4),0],["부호 칸",r.out>>3&1,1]]; }
        if(s===3) return [["부호 없이",S.w,!S.rd],["부호 있게",mn(sg(S.w,8)),S.rd]];
        if(s===4){ const r=addBits(S.sa&15,S.sb&15,4); return [["네 칸",bin(r.out,4),0],["읽은 값",mn(sg(r.out,4)),1],["넘침",r.v,r.v]]; }
        if(s===5){ const [a,b]=EXF[S.fi], f=flagsOf(addBits(a,b,4),4); return [["켜진 깃발",FN.filter((_,i)=>f[FL[i]]).join(" ")||"없음",1]]; }
        const [a,b]=QS[S.qi]; return [["문제",`${S.qi+1} / ${QS.length}`,0],["두 수",`${bin(a,4)} + ${bin(b,4)}`,1]]; },
      steps:[
        {n:"같은지",k:"직접 해보기",h:"칸마다 XOR, 모두 0이면 같아요",
         b:`<p>두 줄의 전구를 맞춰 보듯, 두 수가 같으려면 <b>모든 칸이 같아야</b> 해요. 칸마다 XOR를 걸면 서로 다른 칸에서만 1이 나와요.</p><p>XOR 결과를 OR로 모은 뒤 뒤집으면 ‘같음’ 램프가 돼요.</p>`,
         c:S=>{ const d=each(xor,S.a,S.b,4), n=[0,1,2,3].filter(i=>d>>i&1).length; return ctl(range("A","a",S.a,0,15,1,`${S.a} (${bin(S.a,4)})`,"0","15")+range("B","b",S.b,0,15,1,`${S.b} (${bin(S.b,4)})`,"0","15"))+`<p>${n?`XOR가 1인 칸이 ${n}개라서 <b>달라요.</b>`:"네 칸이 모두 같아서 XOR가 모두 0이에요. <b>같아요.</b>"} 블록을 눌러 칸을 바꿔도 돼요.</p>`; },
         scene:S=>{ const d=each(xor,S.a,S.b,4), any=not(isZero(d,4)), eq=not(any), B=[], W=[];
           for(let j=0;j<4;j++){ const i=3-j, x=-200+j*130, a=S.a>>i&1, b=S.b>>i&1;
             B.push({id:"ea"+i,x:x-51,y:-193,z:0,w:46,d:46,h:a?28:16,face:"A",fs:15,top:String(a),ts:22,tone:a?"sun":"",hit:["a",S.a^(1<<i)]},{id:"eb"+i,x:x+5,y:-193,z:0,w:46,d:46,h:b?28:16,face:"B",fs:15,top:String(b),ts:22,tone:b?"sun":"",hit:["b",S.b^(1<<i)]},gate("x"+i,"XOR",x,-40,d>>i&1));
             W.push(wr(a,[x-28,-147],[x-28,-70]),wr(b,[x+28,-147],[x+28,-70]),wr(d>>i&1,[x,-10],[x,50])); }
           B.push({...box("or","OR",-5,80,440,60,{h:36,tone:any?"acc":""}),top:String(any),ts:22},gate("nt","NOT",290,80,eq,70),lamp("eq","같음",290,200,eq));
           W.push(wr(any,[215,80],[255,80]),wr(eq,[290,110],[290,169])); return {B,W:lit(W),L:[]}; }},
        {n:"0인지",k:"직접 해보기",h:"모두 0인지 한 번에 알아봐요",
         b:`<p>모든 칸을 <b>OR</b>로 모으면 1이 하나만 있어도 결과가 1이에요. 이를 뒤집으면 값이 0일 때만 <b>Z</b> 램프가 켜져요.</p>`,
         c:S=>{ let L=0; for(let r=S.zn;r>1;r=Math.ceil(r/2)) L++; return ctl(range("값","x",S.x,0,15,1,`${S.x} (${bin(S.x,4)})`,"0","15")+pickN("칸 수가 늘면","zn",[4,8,16,32,64],S.zn,"칸"))+`<p>${S.x?"1인 칸이 있어서 Z가 꺼져요.":"모두 0이라 <b>Z가 켜졌어요.</b>"} ${S.zn}칸이면 OR ${S.zn-1}개를 <b>${L}층</b>으로 쌓아요.</p>`; },
         r:`64칸을 둘씩 묶으면 OR가 63층에서 6층으로 줄어요.`,
         scene:S=>{ const X=j=>-195+j*130, bt=i=>S.x>>i&1, o1=or(bt(3),bt(2)), o2=or(bt(1),bt(0)), o3=or(o1,o2), z=not(o3), B=[], W=[];
           for(let j=0;j<4;j++){ const i=3-j, b=bt(i); B.push({id:"zx"+i,x:X(j)-24,y:-184,z:0,w:48,d:48,h:b?28:16,top:String(b),ts:22,tone:b?"sun":"",hit:["x",S.x^(1<<i)]}); W.push(wr(b,[X(j),-136],[X(j),-95],[j%2?(j<2?-110:150):(j<2?-150:110),-95],[j%2?(j<2?-110:150):(j<2?-150:110),-60])); }
           B.push(gate("o1","OR",-130,-30,o1),gate("o2","OR",130,-30,o2),gate("o3","OR",0,100,o3),gate("nz","NOT",160,100,z,70),lamp("zl","Z",290,100,z));
           W.push(wr(o1,[-130,0],[-130,40],[-20,40],[-20,70]),wr(o2,[130,0],[130,40],[20,40],[20,70]),wr(o3,[45,100],[125,100]),wr(z,[195,100],[259,100])); return {B,W:lit(W),L:[]}; }},
        {n:"빼서 견주기",k:"직접 해보기",h:"빼 보면 누가 큰지 보여요",
         b:`<p>A − B를 계산해요. 결과가 <b>음수면 A가 작고</b>, 0이면 같고, 양수면 A가 커요. 네 칸 결과는 맨 왼쪽 칸이 1이면 음수예요.</p>`,
         c:S=>{ const r=subBits(S.p,S.q,4), s=r.out>>3&1, z=isZero(r.out,4); return ctl(range("A","p",S.p,0,7,1,S.p,"0","7")+range("B","q",S.q,0,7,1,S.q,"0","7"))+`<p>${S.p} − ${S.q} = ${mn(S.p-S.q)} → 네 칸 ${bin(r.out,4)}. ${s?"맨 왼쪽이 1이라 음수, <b>A가 작아요.</b>":z?"모두 0이라 <b>같아요.</b>":"맨 왼쪽이 0이고 0이 아니라서 <b>A가 커요.</b>"}</p><p>0~7만 골라요. 큰 수에서 왜 틀리는지는 5단계에서 봐요.</p>`; },
         scene:S=>{ const r=subBits(S.p,S.q,4), s=r.out>>3&1, z=isZero(r.out,4), v=s?"A가 작아요":z?"같아요":"A가 커요";
           return {B:[...rowOf(S.p,4,{x:-190,y:-150,pre:"pa",sp:56,face:i=>i===3?"A":"",fs:16}),...rowOf(S.q,4,{x:190,y:-150,pre:"pb",sp:56,face:i=>i===3?"B":"",fs:16}),box("sub","빼기 A − B",0,-20,520,60),...rowOf(r.out,4,{y:110,pre:"pr",sp:56,more:i=>i===3?{face:"부호",fs:13,tone:s?"bad":""}:{}}),tag("verdict",270,110,v,{ts:19,tone:s?"bad":z?"acc":"sun",h:14})],
             W:[wr(0,[-190,-126],[-190,-50]),wr(0,[190,-126],[190,-50]),wr(0,[0,10],[0,86])],L:[]}; }},
        {n:"다른 뜻",k:"직접 해보기",h:"맨 왼쪽은 128일까요, −128일까요?",
         b:`<p>맨 왼쪽 칸은 부호 없이 읽으면 <b>128</b>, 부호 있게 읽으면 <b>−128</b>이에요. 블록을 눌러 합을 바꿔 보세요.</p>`,
         c:S=>{ const ws=[7,6,5,4,3,2,1,0].filter(i=>S.w>>i&1).map(i=>(i===7&&S.rd?"−":"")+(1<<i)), v=S.rd?sg(S.w,8):S.w; return ctl(picks("읽는 법","rd",["부호 없이","부호 있게"],S.rd)+range("여덟 칸","w",S.w,0,255,1,bin8(S.w),"0000 0000","1111 1111"))+`<p>${ws.length?ws.join(" + ").replace(/\+ −/g,"− "):"0"} = <b>${mn(v)}</b></p>`; },
         r:`여덟 칸의 범위는 부호가 없으면 0~255, 있으면 −128~127이에요.`,
         scene:S=>{ const v=S.rd?sg(S.w,8):S.w; return {B:[...rowOf(S.w,8,{y:-40,pre:"dw",sp:60,w:48,hit:["w",S.w]}),...W8(60,S.rd,S.w),tag("tot",0,170,"합 "+mn(v),{ts:21,tone:"sun",h:14})],L:[]}; }},
        {n:"넘침",k:"직접 해보기",h:"양수 둘을 더했는데 음수가 나와요",
         b:`<p>부호 있는 네 칸의 범위는 −8~7이에요. 맨 왼쪽 칸에 들어온 올림과 나간 올림이 다르면 <b>넘침</b>이에요. XOR로 확인해요.</p>`,
         c:S=>{ const r=addBits(S.sa&15,S.sb&15,4), o=sg(r.out,4); return ctl(range("A","sa",S.sa,-8,7,1,`${mn(S.sa)} (${bin(S.sa,4)})`,"−8","7")+range("B","sb",S.sb,-8,7,1,`${mn(S.sb)} (${bin(S.sb,4)})`,"−8","7"))+`<p>${mn(S.sa)} + ${mn(S.sb)} = ${mn(S.sa+S.sb)}. 네 칸에는 ${bin(r.out,4)} = <b>${mn(o)}</b>${r.v?". 틀렸어요! 넘침 램프가 켜졌어요.":"라서 맞아요."}</p>`; },
         r:`넘침을 알리는 깃발을 V(overflow)라고 해요. 부호 없는 넘침은 16자리 올림 C로 알아봐요.`,
         scene:S=>{ const a=S.sa&15, b=S.sb&15, r=addBits(a,b,4), X=i=>250-i*140, B=[], W=[];
           for(let i=0;i<4;i++){ const x=X(i), ai=a>>i&1, bi=b>>i&1, s=r.out>>i&1;
             B.push({id:"va"+i,x:x-48,y:-152,z:0,w:44,d:44,h:ai?26:14,face:"A",fs:14,top:String(ai),ts:20,tone:ai?"sun":""},{id:"vb"+i,x:x+4,y:-152,z:0,w:44,d:44,h:bi?26:14,face:"B",fs:14,top:String(bi),ts:20,tone:bi?"sun":""},
               {id:"vf"+i,x:x-48,y:-28,z:0,w:96,d:56,h:34,face:"더하기",fs:18,tone:s|r.carry[i+1]?"acc":""},{id:"vs"+i,x:x-24,y:96,z:0,w:48,d:48,h:s?28:16,top:String(s),ts:22,tone:s?(i===3&&r.v?"bad":"sun"):""});
             W.push(wr(ai,[x-26,-108],[x-26,-28]),wr(bi,[x+26,-108],[x+26,-28]),wr(s,[x,28],[x,72]));
             if(i<3) W.push(wr(r.carry[i+1],[x-48,0],[X(i+1)+48,0])); }
           W.push(wr(r.carry[4],[X(3)-48,0],[-255,0]),wr(r.carry[3],[-100,0],[-100,-66],[-285,-66],[-285,-30]),wr(r.v,[-300,30],[-300,109]));
           B.push(gate("vx","XOR",-300,0,r.v),lamp("vl","넘침",-300,140,r.v)); return {B,W:lit(W),L:[]}; }},
        {n:"깃발 넷",k:"직접 해보기",h:"계산 뒤에 깃발 네 개를 세워요",
         b:`<p>이 회로는 더할 때마다 <b>깃발</b>을 함께 세워요. <b>Z</b>는 0, <b>N</b>은 음수, <b>C</b>는 맨 앞 올림, <b>V</b>는 부호 넘침이에요.</p><p>다음 명령이 깃발을 보고 할 일을 골라요.</p>`,
         c:S=>{ const [a,b]=EXF[S.fi], r=addBits(a,b,4), f=flagsOf(r,4), w=why(f,r); return ctl(picks("더해 볼 두 수","fi",EXF.map(([x,y])=>say(x,y)),S.fi))+`<p>결과는 <b>${bin(r.out,4)}</b>예요. ${w.length?w.join(", ")+"가 켜졌어요.":"켜진 깃발이 없어요."}</p>`; },
         r:`4장 ‘건너뛰고 되풀이하기’에서 CPU가 이 깃발을 보고 건너뛰는 명령을 만들어요.`,
         scene:S=>{ const [a,b]=EXF[S.fi], s=sumScene(S,a,b); return {B:s.B,W:s.W,L:[]}; }},
        {n:"깃발 맞히기",k:"직접 해보기",h:"깃발이 어떻게 설지 맞혀 봐요",
         b:`<p>두 수를 더하기 전에 깃발 네 개를 먼저 짐작해 보세요. 단추로 켜고 끈 뒤 ‘확인’을 눌러요.</p>`,
         c:S=>{ const [a,b]=QS[S.qi], r=addBits(a,b,4), f=flagsOf(r,4), g={z:S.gz,n:S.gn,c:S.gc,v:S.gv}, bad=FL.filter(k=>g[k]!==f[k]).map(k=>FN[FL.indexOf(k)]);
           return ctl(sw(`${bin(a,4)} + ${bin(b,4)}의 깃발은?`,[["gz","Z",S.gz],["gn","N",S.gn],["gc","C",S.gc],["gv","V",S.gv]])+GAP+act("check","확인")+act("nextq","다른 문제",1))
             +(S.shown?(bad.length?`<p>${bad.join(", ")} 깃발이 달라요. 결과는 ${bin(r.out,4)}이고, ${why(f,r).join(", ")||"켜질 깃발이 없어요"}.</p>`:`<p class="ok-msg">모두 맞았어요! 결과는 <b>${bin(r.out,4)}</b>예요.</p>`):`<p>부호 있게 읽으면 ${mn(sg(a,4))} + ${mn(sg(b,4))}예요.</p>`); },
         scene:S=>{ const [a,b]=QS[S.qi], g={z:S.gz,n:S.gn,c:S.gc,v:S.gv}, s=sumScene(S,a,b,{hide:!S.shown,lamp:k=>g[k],tone:(k,v)=>S.shown&&g[k]!==v?"bad":g[k]?"sun":"dark"}); return {B:s.B,W:s.W,L:[]}; }}
      ]};
  })();

  const slider=(S,k,t,max=15,min=0)=>range(t,k,S[k],min,max,1,S[k],String(min),String(max));
  const choose=(S,k,t,opts)=>picks(t,k,opts,S[k]);
  const width=n=>Math.ceil(Math.log2(n));
  const step=(n,h,b,run,r)=>({
    n,h,k:"직접 해보기",b:`<p>${b}</p>`,r,
    c:S=>{const [controls,answer]=run(S); return ctl(controls)+(answer.startsWith("<table")?answer:`<p>${answer}</p>`);},
    hud:S=>run(S)[2],scene:S=>run(S)[3]
  });
  const lesson=(id,title,sub,key,defaults,steps,extra={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts:{},steps,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),...extra
  });
  const board=(B,W=[])=>({B,W:lit(W),L:[]});
  // 비트 줄의 왼쪽에 역할을 새겨요.
  const strip=(name,v,y,pre,n=4,opts={})=>{
    const sp=n===8?52:64;
    return [tag(pre+"name",-n*sp/2-62,y,name,{ts:16}),
      ...rowOf(v,n,{y,sp,w:n===8?41:48,pre,...opts})];
  };
  const lanes=(rows,n=4)=>board(rows.flatMap(([name,v,pre,o],j)=>strip(name,v,(j-(rows.length-1)/2)*104,pre,n,o)));
  const decode=(sel,i)=>and(not(xor(sel&1,i&1)),not(xor(sel>>1,i>>1)));
  const address=S=>choose(S,"sel","선택 번호",["00","01","10","11"]);
  const paths=(sel,values,rev=false,input=1,names=null)=>{
    const B=[part("logic2Mux","router",0,0,{sel,rev})], W=[];
    values.forEach((v,i)=>{
      const y=(i-1.5)*88.2, x=rev?185:-185;
      B.push(gate("pin"+i,names?.[i]??i+"번",x,y,v,102));
      W.push(wr(i===sel,[rev?60:-134,y],[rev?134:-60,y]));
    });
    B.push(rev?swB("src","입력",-190,0,input,["data",1-input]):lamp("out","출력",190,0,muxN(values,sel)));
    W.push(rev?wr(input,[-162,0],[-60,0]):wr(muxN(values,sel),[60,0],[159,0]));
    return board(B,W);
  };
  const countScene=(n,sel)=>{
    const bits=width(n), m=2**bits;
    return board([part("logic2Mux","router",0,0,{n:m,sel,d:320}),
      ...rowOf(sel,bits,{pre:"sel",y:216,sp:54}),
      ...seq(m,i=>tag("port"+i,-155,(i-(m-1)/2)*268.8/m,i<n?String(i):"빈칸",{tone:i===sel?"sun":i<n?"acc":"ghost",ts:15})),
      gate("chosen","선택",165,0,sel)], [wr(1,[60,0],[120,0])]);
  };
  const MUXDEC=(()=>{
    const digits=[63,6,91,79,102,109,125,7,127,111];
    const inputs=S=>seq(4,i=>S["u"+i]);
    const switches=S=>sw("0번부터 차례로",inputs(S).map((v,i)=>["u"+i,i+"번",v]));
    return lesson("mux","고르고 나눠 주기","여러 갈래의 신호를 번호로 골라 보내요.","MUX 디코더 디멀티플렉서 우선순위 인코더 7세그먼트 진리표",
      {sel:2,u0:0,u1:1,u2:1,u3:0,count:5,data:1,digit:2},[
      step("넷 중 하나","두 선으로 길을 골라요","철길의 갈림길처럼 <b>멀티플렉서(MUX)</b>는 한 길만 이어요. 노란 길은 선택한 입력이 0일 때도 보여요.",S=>{
        const v=inputs(S),out=muxN(v,S.sel);
        return [address(S)+switches(S),`${bin(S.sel,2)}는 ${S.sel}번이에요. 그 길의 <b>${out}</b>이 나와요.`,[["번호",S.sel,0],["출력",out,1]],paths(S.sel,v)];
      }),
      step("선 세기","선 하나마다 경우가 두 배예요","고를 길보다 번호가 적으면 안 돼요. <b>선택선</b>을 하나 늘릴 때마다 쓸 수 있는 번호가 두 배가 돼요.",S=>{
        const n=S.count,k=width(n);
        return [slider(S,"count","입력 수",8,2),`선 ${k}개로 ${2**k}곳을 골라요. 마지막 입력의 번호는 ${bin(n-1,k)}예요.`,[["선택선",k,1],["빈 번호",2**k-n,0]],countScene(n,n-1)];
      }),
      step("한 줄 켜기","번호와 맞는 줄만 켜요","엘리베이터의 층 표시처럼 <b>디코더</b>는 번호를 받아 한 줄만 켜요. 각 줄은 두 비트가 제 번호와 맞는지 AND로 확인해요.",S=>{
        const v=seq(4,i=>decode(S.sel,i));
        return [address(S),`${bin(S.sel,2)}와 두 칸이 다 맞는 ${S.sel}번만 켜져요.`,[["입력",bin(S.sel,2),0],["켜진 줄",S.sel+"번",1]],
          board([...rowOf(S.sel,2,{x:-205}),box("dec","디코더",-30,0,112,310),...v.map((b,i)=>lamp("d"+i,i+"번",150,(i-1.5)*92,b))],
            [wr(1,[-150,0],[-86,0]),...v.map((b,i)=>wr(b,[26,(i-1.5)*92],[119,(i-1.5)*92]))])];
      }),
      step("한 곳으로","받은 값을 한 곳으로 보내요","<b>디멀티플렉서</b>는 디코더의 각 줄과 입력을 AND로 묶어요. 선택한 곳만 입력을 따라가고 나머지는 0이에요.",S=>{
        const v=seq(4,i=>and(S.data,decode(S.sel,i)));
        return [address(S)+choose(S,"data","보낼 값",["0","1"]),S.data?`${S.sel}번으로 1이 가요.`:"길은 열려 있어도 네 출력이 다 0이에요.",[["목적지",S.sel+"번",0],["출력 3~0",v.slice().reverse().join(""),1]],paths(S.sel,v,true,S.data)];
      }),
      step("먼저 고르기","여럿이 손을 들면 누가 먼저일까요?","<b>우선순위 인코더</b>는 눌린 단추 중 하나의 번호를 내요. 여기선 큰 번호가 먼저예요. 요청이 있는지도 따로 알려 줘요.",S=>{
        const v=inputs(S); let winner=0,valid=0;
        v.forEach((b,i)=>{winner=muxW([winner,i],b,2);valid=or(valid,b);});
        const B=[box("enc","우선순위",0,0,120,330),lamp("valid","요청",175,-90,valid),...rowOf(winner,2,{x:175,y:70})],W=[];
        v.forEach((b,i)=>{const y=(i-1.5)*96; B.push(swB("key"+i,i+"번",-180,y,b,["u"+i,1-b]));W.push(wr(b,[-152,y],[-60,y]));});
        return [switches(S),valid?`가장 큰 ${winner}번이 이겨서 ${bin(winner,2)}가 나와요.`:"요청이 없으면 번호 00을 무시해요.",[["요청",valid,0],["선택",valid?winner+"번":"없음",1]],board(B,W)];
      }),
      step("숫자판","막대 일곱 개로 숫자를 써요","전자시계처럼 막대를 골라 켜요. <b>7세그먼트</b> 숫자판은 숫자마다 켤 막대 일곱 개의 조합이 달라요.",S=>{
        const v=muxW(digits,S.digit,7),bits=bin(v,7);
        return [slider(S,"digit","띄울 숫자",9),`숫자 ${S.digit}의 무늬는 ${bits}예요. 맨 왼쪽 비트가 가운데 막대를 맡아요.`,[["켜진 막대",bits.split("1").length-1+"개",1]],
          board([...rowOf(S.digit,4,{x:-180,y:-120}),box("conv","숫자 변환",-180,0,195,60),...rowOf(v,7,{x:-100,y:122,w:38,sp:46,pre:"seg"}),part("logic2Seg","digit",196,0,{on:v})],[wr(1,[-82,0],[131,0])])];
      }),
      step("표 만들기","표의 답을 입력에 꽂아요","두 입력 A와 B를 선택선에 연결해요. <b>진리표</b> 네 줄의 답을 단추에 적으면 MUX가 해당 줄을 읽어요. 0110 순서로 놓으면 XOR예요.",S=>{
        const v=inputs(S),out=muxN(v,S.sel);
        return [sw("각 줄의 답",v.map((b,i)=>["u"+i,bin(i,2),b]))+address(S),`A=${S.sel>>1}, B=${S.sel&1}일 때 답은 ${out}이에요. 네 단추로 표 ${2**v.length}가지를 만들 수 있어요.`,[["표",v.join(""),0],["답",out,1]],paths(S.sel,v,false,1,seq(4,i=>bin(i,2)))];
      })
    ]);
  })();

  const shiftScene=(v,n,k,out,rotate=false)=>{
    // 목적지 대신 원래 자리로 블록을 식별해 이동을 보여 줘요.
    const moved=strip("결과",out,78,"moving",n,{more:i=>{
      const j=i-k;
      return {id:rotate?"bit"+((j+n)%n):j<0||j>=n?"fill"+i:"bit"+j,
        face:!rotate&&(j<0||j>=n)?"새칸":"",fs:12};
    }});
    const B=[...strip("처음",v,-90,"origin",n,{on:"acc"}),...moved];
    const W=seq(n,i=>{
      const j=rotate?(i+k+n)%n:i+k, x=t=>colX(t,n,{sp:n===8?52:64});
      if(j<0||j>=n)return null;
      return {...wr(v>>i&1,[x(i),-65],[x(j),53]),arrow:1};
    }).filter(Boolean);
    return board(B,W);
  };
  const SHIFTER=(()=>{
    const move=(right)=>S=>{
      const k=right?-S.dist:S.dist,v=S.val,o=layer(v,4,k,1),lost=right?v&M(-k):v>>(4-k);
      return [slider(S,"val","처음 값")+choose(S,"dist","몇 칸",["0","1","2","3"]),
        right?`${v} ÷ ${2**(-k)}의 몫은 ${o}, 떨어진 칸에 담긴 나머지는 ${lost}예요.`:
        `${v} × ${2**k} = ${v*2**k}. ${lost?`네 칸을 넘어 ${o}만 남아요.`:"네 칸에 들어가요."}`,
        [["결과",bin(o,4),1],[right?"나머지":"넘친 값",lost,0]],shiftScene(v,4,k,o)];
    };
    return lesson("shift","자리 옮기기","비트 줄을 옮겨 곱하고 나누고, 원하는 칸만 바꿔요.","시프트 산술 논리 회전 배럴 시프터 마스크",
      {val:5,dist:1,neg:-5,sign:1,rot:1,amount:5,factor:9,mask:4,set:0},[
      step("왼쪽","왼쪽 한 칸은 두 배예요","줄을 선 아이들처럼 비트가 나란히 자리를 옮겨요. <b>왼쪽 밀기</b>는 오른쪽을 0으로 채워요. 왼쪽 끝을 벗어난 칸은 사라져요.",move(false)),
      step("오른쪽","오른쪽으로 밀면 몫이 남아요","부호 없는 수를 한 칸 밀면 2로 나눈 몫이에요. 두 칸이면 4로 나눈 몫이고, 잘려 나간 칸을 읽으면 <b>나머지</b>예요.",move(true)),
      step("부호 복사","음수는 왼쪽에 1을 채워요","<b>산술 오른쪽 밀기</b>는 부호 칸을 복사해요. 음수를 반으로 나눠 소수가 생기면 더 작은 정수로 내려가요.",S=>{
        const v=S.neg&15,o=layer(v,4,-1,1,and(v>>3,S.sign));
        return [slider(S,"neg","음수",-1,-8)+choose(S,"sign","빈칸",["0 넣기","부호 복사"]),S.sign?`${S.neg}의 절반은 ${S.neg/2}, 내림한 값은 ${sg(o,4)}예요.`:`0을 넣으면 ${o}로 부호가 바뀌어요.`,[["결과",bin(o,4),0],["읽은 값",sg(o,4),1]],shiftScene(v,4,-1,o)];
      }),
      step("회전","끝에서 빠진 칸을 되돌려요","목걸이 구슬처럼 양 끝을 이어 보세요. <b>회전</b>은 밀려난 칸을 반대쪽에 끼워서 원래 비트를 다 보존해요.",S=>{
        const k=S.rot,v=S.val,o=each(or,layer(v,4,k,1),layer(v,4,k-4,1),4);
        return [slider(S,"val","처음 값")+slider(S,"rot","왼쪽 회전",4),`${bin(v,4)} → ${bin(o,4)}. 네 칸을 돌리면 제자리예요.`,[["회전",k+"칸",0],["결과",o,1]],shiftScene(v,4,k,o,true)];
      }),
      step("MUX 층","세 번 고르면 일곱 칸도 밀어요","<b>배럴 시프터</b>는 한 박자 안에 여러 층을 거쳐요. 각 층에서 1칸, 2칸, 4칸씩 밀지 그대로 둘지 골라요.",S=>{
        const k=S.amount,rows=[["입력",13,"in"]];let v=13;
        for(let i=0;i<width(8);i++){const b=k>>i&1;v=layer(v,8,1<<i,b);rows.push([b?`+${1<<i}칸`:"그대로",v,"layer"+i+"_",{on:b?"sun":"acc"}]);}
        return [slider(S,"amount","왼쪽 이동",7),`${bin(k,3)}에서 1인 층만 밀어요. 여덟 자리마다 MUX가 ${width(8)}개씩 필요해요.`,[["층",width(8),0],["MUX",8*width(8),0],["결과",v,1]],lanes(rows,8)];
      }),
      step("열 배","여덟 배와 두 배를 더해요","열 묶음을 여덟 묶음과 두 묶음으로 나눠요. 여덟 칸에 수를 담고 왼쪽으로 세 칸, 한 칸 민 값을 더해요.",S=>{
        const x=S.factor,a=layer(x,8,3,1),b=layer(x,8,1,1),o=addBits(a,b,8).out;
        return [slider(S,"factor","처음 값"),`${a} + ${b} = <b>${o}</b>. 덧셈은 한 번이면 돼요.`,[["열 배",bin8(o),1]],lanes([["처음",x,"in"],["×8",a,"eight"],["×2",b,"two"],["합",o,"total"]],8)];
      }),
      step("가리개","골라 둔 칸만 끄거나 켜요","스텐실처럼 바꿀 자리를 <b>마스크</b>에 1로 표시해요. 켤 때는 OR, 끌 때는 마스크를 뒤집고 AND를 써요.",S=>{
        const m=S.set?S.mask:invBits(S.mask,4),o=each(S.set?or:and,S.val,m,4);
        return [choose(S,"set","표시한 칸",["끄기","켜기"])+slider(S,"mask","표시할 자리"),`표시 줄을 눌러 보세요. ${bin(S.val,4)} ${S.set?"OR":"AND"} ${bin(m,4)} = ${bin(o,4)}예요.`,[["마스크",bin(S.mask,4),0],["결과",o,1]],lanes([["처음",S.val,"origin"],["표시",S.mask,"mask",{hit:["mask",S.mask]}],[S.set?"OR":"AND",m,"operand"],["결과",o,"res"]])];
      })
    ]);
  })();

  const ALU=(()=>{
    const names=["더하기","빼기","AND","OR","XOR"], codes=["00","01","10","11"];
    const calc=(a,b,k)=>{
      const r=addBits(a,invBits(b,4,k===1?1:0),4,k===1?1:0);
      const out=muxW([r.out,r.out,each(and,a,b,4),each(or,a,b,4),each(xor,a,b,4)],k,4);
      return {out,...flagsOf(k<2?r:{out},4)};
    };
    const op=S=>choose(S,"op","연산 번호",codes);
    const core=(a,b,k,flags=false)=>{
      const r=calc(a,b,k),B=[part("logic2Alu","alu",0,0,{text:names[k]}),
        ...rowOf(a,4,{pre:"aa",x:-225,y:-75,w:36,sp:44}),...rowOf(b,4,{pre:"bb",x:-225,y:75,w:36,sp:44}),
        ...rowOf(r.out,4,{pre:"out",x:225,w:36,sp:44})],W=[wr(1,[-141,-75],[-85,-75]),wr(1,[-141,75],[-85,75]),wr(1,[85,0],[141,0])];
      if(flags)["z","n","c","v"].forEach((key,i)=>{
        const x=(i-1.5)*110;B.push(lamp("flag"+key,key.toUpperCase(),x,215,r[key]));W.push(wr(r[key],[0,108],[x,184]));
      });
      return board(B,W);
    };
    return lesson("alu","만능 계산 상자","한 쌍의 입력으로 여러 계산을 해 보고 답을 골라요.","산술 논리 장치 ALU 연산 번호 올림 깃발",
      {a:6,b:3,op:0,sub:1,filled:0,wide:47,other:17,num:5},[
      step("한 상자","같은 두 수로 네 가지 일을 해요","여러 도구가 달린 주머니칼처럼 <b>산술 논리 장치(ALU)</b>는 셈과 논리 연산을 함께 맡아요. AND와 OR는 같은 자리끼리만 만나요.",S=>{
        const r=calc(S.a,S.b,S.op);
        return [choose(S,"op","할 일",names.slice(0,4))+slider(S,"a","A"),`A는 ${bin(S.a,4)}, B는 ${bin(S.b,4)}예요. 결과는 아래 네 칸만 읽어요.`,[["연산",names[S.op],0],["결과",bin(r.out,4),1]],core(S.a,S.b,S.op)];
      }),
      step("연산 번호","결과를 고르는 번호를 보내요","각 계산의 답을 MUX에 넣고 <b>연산 번호</b>로 한 줄을 골라요. 네 줄이라 두 비트면 돼요.",S=>{
        const v=codes.map((_,i)=>calc(S.a,S.b,i).out),o=muxW(v,S.op,4);
        const scene=paths(S.op,v,false,1,names);
        scene.B.slice(1,5).forEach((b,i)=>{b.top=bin(v[i],4);b.ts=17;b.tone=i===S.op?"sun":"";});
        scene.B.pop();scene.B.push(...rowOf(o,4,{x:222,w:36,sp:44,pre:"out"}));scene.W=[...scene.W.filter(w=>w.p[0][0]!==60),wr(1,[60,0],[138,0])];
        return [op(S),`${codes[S.op]}가 ${names[S.op]} 줄을 열어요. 네 비트가 함께 나와요.`,[["A",S.a,0],["B",S.b,0],["결과",bin(o,4),1]],scene];
      }),
      step("뒤집기","덧셈기로 빼기도 해요","스위치 하나를 B의 각 칸과 XOR에 연결해요. 1로 놓으면 B가 뒤집히고 첫 올림도 1이 돼서 <b>2의 보수</b>를 더해요.",S=>{
        const m=invBits(S.b,4,S.sub),r=addBits(S.a,m,4,S.sub);
        return [choose(S,"sub","스위치",["0 더하기","1 빼기"])+slider(S,"b","B"),`${S.a} + ${m} + ${S.sub}에서 네 칸에 ${r.out}이 남아요.`,[["첫 올림",S.sub,0],["결과",bin(r.out,4),1]],lanes([["A",S.a,"aa"],["B",S.b,"bb"],["XOR",m,"inv"],["합",r.out,"out"]])];
      }),
      step("깃발","답 옆에 신호 네 개를 달아요","이 ALU에서 Z는 결과 0, N은 맨 왼쪽 비트예요. 셈에서는 올림 C와 부호 넘침 V도 봐요. 논리 연산은 C와 V를 0으로 둬요.",S=>{
        const r=calc(S.a,S.b,S.op);
        return [op(S)+slider(S,"a","A"),`B는 ${S.b}예요. ${S.op===1?"빼기에서 C가 1이면 빌릴 필요가 없어요.":"결과의 맨 왼쪽과 N을 견줘 보세요."}`,[["결과",bin(r.out,4),1],["Z N C V",[r.z,r.n,r.c,r.v].join(" "),0]],core(S.a,S.b,S.op,true)];
      }),
      step("결과 표","연산 결과를 비교해요","6과 3으로 연산해요. 번호를 고르고 실행하세요.",S=>{
        const rows=codes.map((c,i)=>[c,names[i],S.filled>>i&1?bin(calc(6,3,i).out,4):"·"]);
        return [`<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">`+op(S)+`</div>`+act("record","실행")+act("clear","표 지우기",1),table(["번호","연산","답"],rows),[["기록",rows.filter(r=>r[2]!=="·").length+"/4",1]],core(6,3,S.op)];
      }),
      step("여덟 칸","아래쪽 올림을 위쪽에 건네요","네 칸짜리 ALU 두 개를 이어요. 오른쪽 네 칸의 올림을 왼쪽 네 칸의 첫 올림으로 보내요.",S=>{
        const a=S.wide,b=S.other,lo=addBits(a,b,4),hi=addBits(a>>4,b>>4,4,lo.c),o=hi.out*16+lo.out;
        return [slider(S,"wide","A",255)+slider(S,"other","B",255),`윗부분은 ${a>>4} + ${b>>4} + ${lo.c}예요. ${hi.c?"여덟 칸 밖에도 올림이 나갔어요.":"합이 여덟 칸에 들어가요."}`,[["중간 올림",lo.c,0],["결과",o,1]],board([...strip("A",a,-195,"aa",8),...strip("B",b,-118,"bb",8),...[-110,110].map((x,i)=>part("logic2Alu","half"+i,x,0,{w:130,d:120,text:i?"아래":"위"})),...strip("합",o,135,"out",8),tag("carry",0,63,"C "+lo.c,{tone:lo.c?"sun":""})],[{...wr(lo.c,[45,0],[-45,0]),arrow:1}])];
      }),
      step("하나 더","XOR를 넣을 자리가 있을까요?","네 연산에 XOR를 더하면 두 비트 번호가 모자라요. 쓸 수 있는 번호와 비어 있는 번호를 세어 보세요.",S=>{
        const k=width(S.num),i=S.num-1,o=calc(6,3,i).out;
        return [pickN("연산 수","num",[4,5],S.num,"개"),`마지막 번호 ${bin(i,k)}는 ${names[i]}예요. 6과 3을 넣으면 ${bin(o,4)}가 나와요.`,[["선택선",k,1],["빈 번호",2**k-S.num,0]],countScene(S.num,i)];
      })
    ],{acts:{record:S=>{S.filled|=1<<S.op;},clear:S=>{S.filled=0;}}});
  })();

  const MULT=(()=>{
    function multiply(a,b,n=4){
      let out=0;
      const rows=[],sums=[0];
      for(let i=0;i<n;i++){
        const v=each(and,a,muxW([0,15],b>>i&1,4),4);
        rows.push(layer(v,8,i,1));
        out=addBits(out,rows[i],8).out;
        sums.push(out);
      }
      return {rows,sums,out};
    }
    // 매번 빼 본 뒤 올림이 없으면 직전 나머지를 그대로 둬요.
    function divide(a,b){
      let q=0,r=a;
      const trace=[a];
      if(!b) throw new RangeError("0으로 나눌 수 없어요.");
      for(;;){
        const trial=subBits(r,b,4);
        if(!trial.c)break;
        r=trial.out;q=addBits(q,1,4).out;trace.push(r);
      }
      return {q,r,trace};
    }
    const pair=S=>slider(S,"a","위 수")+slider(S,"b","아래 수");
    const divPair=S=>slider(S,"d","나눌 수")+slider(S,"by","한 묶음",15,1);
    return lesson("multiply","곱하기와 나누기","밀고 더해서 곱하고, 빼면서 몫과 나머지를 찾아요.","부분곱 AND 배열 곱셈기 나눗셈기 반복 뺄셈 몫 나머지",
      {a:5,b:11,size:4,tick:0,power:2,d:13,by:3,take:0},[
      step("종이 곱셈","한 줄씩 밀어서 더해요","종이 곱셈처럼 아래 수의 오른쪽부터 한 칸씩 봐요. 1이면 위 수를 그만큼 밀고 0이면 0을 적어요. 이 줄을 <b>부분곱</b>이라고 해요.",S=>{
        const m=multiply(S.a,S.b);
        return [pair(S),`${bin(S.b,4)}를 오른쪽부터 읽어요. ${m.rows.join(" + ")} = <b>${m.out}</b>예요.`,[["곱",S.a+" × "+S.b,0],["결과",bin8(m.out),1]],lanes([...m.rows.map((v,i)=>[(1<<i)+"자리",v,"pp"+i+"_",{on:"acc"}]),["합",m.out,"prod"]],8)];
      }),
      step("AND 격자","작은 곱을 한꺼번에 만들어요","한 칸끼리 곱하면 둘 다 1일 때만 1이에요. 두 수의 각 칸이 한 번씩 만나도록 <b>AND</b>를 놓아요. 줄을 더할 회로도 따로 필요해요.",S=>{
        const n=S.size,a=S.a&M(n),b=S.b&M(n),B=[],pos=i=>((n-1)/2-i)*94;
        for(let i=0;i<n;i++){
          B.push(swB("ma"+i,"A",pos(i),-232,a>>i&1,["a",a^(1<<i)]),swB("mb"+i,"B",-242,pos(i),b>>i&1,["b",b^(1<<i)]));
          for(let j=0;j<n;j++)B.push(gate("and"+i+j,"AND",pos(i),pos(j),and(a>>i&1,b>>j&1),72));
        }
        return [pickN("각 수에서 쓸 아래 자리","size",[2,3,4],n,"칸"),`가로 ${n}칸 × 세로 ${n}칸이라 AND가 ${n*n}개예요. A와 B 블록을 눌러 보세요.`,[["A",a,0],["B",b,0],["곱",multiply(a,b).out,1]],board(B)];
      }),
      step("한 줄씩","같은 덧셈기를 다시 써요","한 박자마다 부분곱 한 줄을 만들고 누적한 값에 더해요. 0인 줄도 한 박자를 써요. AND 네 개와 여덟 칸 덧셈기 하나를 돌려 써요.",S=>{
        const m=multiply(S.a,S.b),i=S.tick;
        return [act("advance",i===4?"다시 시작":"한 박자")+act("reset","처음으로",1),i?`${m.sums[i-1]} + ${m.rows[i-1]} = ${m.sums[i]}예요. ${i===4?"네 줄을 다 더했어요.":4-i+"줄 남았어요."}`:`${S.a} × ${S.b}을 계산해요. AND를 ${4*4-4}개 덜 써요.`,[["박자",i+"/4",0],["누적",m.sums[i],1]],lanes([["직전",m.sums[Math.max(0,i-1)],"prev"],["이번 줄",m.rows[i-1]??0,"part"],["누적",m.sums[i],"prod"]],8)];
      }),
      step("두 배씩","1이 한 칸뿐이면 밀기만 해요","2, 4, 8처럼 <b>2의 거듭제곱</b>은 이진수에서 한 칸만 1이에요. 더할 다른 줄이 없으니 그 자리까지 밀면 끝이에요.",S=>{
        const k=S.power,o=layer(S.a,8,k,1);
        return [slider(S,"a","처음 값")+choose(S,"power","곱할 수",["1","2","4","8"]),`${bin(1<<k,4)}에서 1의 위치만큼 왼쪽으로 ${k}칸 밀어요.`,[["곱",`${S.a} × ${1<<k}`,0],["결과",o,1]],shiftScene(S.a,8,k,o)];
      }),
      step("몫 찾기","한 묶음씩 빼 보세요","사탕을 같은 수씩 봉지에 담아요. 한 묶음을 뺄 때마다 <b>몫</b>이 1 늘어요. 빼기 올림 C가 0이면 부족해서 멈춰요.",S=>{
        const m=divide(S.d,S.by),i=Math.min(S.take,m.q),v=m.trace[i],r=subBits(v,S.by,4);
        return [divPair(S)+act("subtract",r.c?"한 묶음 빼기":"처음부터"),r.c?`${v}에서 ${S.by}만큼 더 뺄 수 있어요.`:`${v}은 한 묶음보다 작아요. 몫은 ${i}예요.`,[["몫",i,1],["남은 수",v,0],["다음 C",r.c,0]],lanes([["남은 수",v,"left"],["한 묶음",S.by,"unit"],["몫",i,"quot"]])];
      }),
      step("나머지","몫을 다시 곱해 확인해요","다 담고 남은 사탕이 <b>나머지</b>예요. 묶음 크기보다 작아야 해요. 가득 찬 봉지의 사탕과 나머지를 더해 처음 수를 확인해요.",S=>{
        const {q,r}=divide(S.d,S.by),p=multiply(q,S.by).out,total=addBits(p,r,4).out;
        return [divPair(S),`${S.by} × ${q} + ${r} = ${total}. ${r?"한 묶음을 채우기엔 모자라요.":"딱 나누어떨어져요."}`,[["몫",q,0],["나머지",r,1]],lanes([["몫",q,"quot"],["묶은 수",p,"packed"],["나머지",r,"left"],["확인",total,"check"]])];
      }),
      step("박자 비교","어느 쪽이 더 오래 걸릴까요?","곱셈은 네 줄을 한 박자에 한 줄씩 더해요. 나눗셈은 직전 결과로 다시 빼야 해요. 여기서는 마지막 실패까지 한 번에 한 박자로 세요.",S=>{
        const {q}=divide(S.d,S.by),mul=multiply(S.d,S.by).rows.length,div=q+1;
        const B=[part("clock","clock",-290,0,{t:div/16}),tag("m",-180,-86,"곱하기"),tag("d",-180,86,"나누기")];
        [mul,div].forEach((count,j)=>{for(let i=0;i<count;i++)B.push(part("bar","tick"+j+"_"+i,-110+i*29,j?86:-86,{w:24,d:55,h:36,m:j?"sun":"acc",delay:i*40}));});
        return [slider(S,"d","첫 수")+slider(S,"by","둘째 수",15,1),`${S.d} ÷ ${S.by}는 ${q}번 성공하고 한 번 실패해요. ${div===mul?"두 셈의 박자가 같아요.":`${div>mul?"나눗셈":"곱셈"}이 ${Math.abs(div-mul)}박자 더 걸려요.`}`,[["곱셈",mul+"박자",0],["나눗셈",div+"박자",1]],board(B)];
      },"설명용 모형의 박자 수예요. 실제 회로는 몫을 여러 비트씩 구하기도 해요.")
    ],{changed:(S,k)=>{if(k==="d"||k==="by")S.take=0;if(k==="a"||k==="b")S.tick=0;},
      acts:{advance:S=>{S.tick=(S.tick+1)%5;},reset:S=>{S.tick=0;},subtract:S=>{S.take=(S.take+1)%divide(S.d,S.by).trace.length;}}});
  })();
  return [COMPARE,MUXDEC,SHIFTER,ALU,MULT];

})();
