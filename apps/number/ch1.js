"use strict";
/* ═════════ 1장 수의 뼈대 ═════════
   수를 칸과 타일로 놓아 약수, 소수, 나눔을 눈으로 봐요. */

// 새 부품: 구슬 막대판(자리값), 양팔 저울
ART.number1Rods=(w,d,h,o)=>{
  const c=o.cols||[], n=Math.max(1,c.length), mx=Math.max(1,o.mx||9), g=w/n, r=Math.min(24,g*.36), bh=Math.min(12,(h-26)/mx), m=MAT[o.m||"sun"];
  let s=cube(0,0,0,w,d,10,MAT.card);
  for(let i=0;i<n;i++){
    const x=g*(i+.5), y=d*.36;
    s+=cyl(x,y,10,3.5,h-12,MAT.steel);
    for(let k=0;k<(c[i]||0);k++) s+=cyl(x,y,11+k*bh,r,bh-1.5,i===o.hot?MAT.acc:m);
    if(o.names) s+=word(String(o.names[i]),"T",x,d*.86,10,14,"#35445f");
  }
  return s;
};
SIZE.number1Rods=[300,78,150];
ART.number1Scale=(w,d,h,o)=>{
  const L=110, cx=w/2, cy=d/2, t=(o.lean||0)*14, zl=118+t*-1, zr=118+t, q=v=>v.toFixed(1);
  let s=cube(cx-60,cy-26,0,120,52,8,MAT.navy)+cyl(cx,cy,8,9,100,MAT.steel);
  // 가로대: 왼쪽이 무거우면(lean 1) 왼쪽이 내려가요
  s+=pg([[cx-L,cy-4,zl+5],[cx+L,cy-4,zr+5],[cx+L,cy-4,zr-5],[cx-L,cy-4,zl-5]],MAT.sun[1])+pg([[cx-L,cy+4,zl+5],[cx+L,cy+4,zr+5],[cx+L,cy+4,zr-5],[cx-L,cy+4,zl-5]],MAT.sun[0]);
  s+=cyl(cx,cy,114,8,12,MAT.sun);
  for(const [x,z] of [[cx-L,zl],[cx+L,zr]]){
    s+=line([[x,cy,z],[x-34,cy,z-36]],"var(--outline)",1.4)+line([[x,cy,z],[x+34,cy,z-36]],"var(--outline)",1.4)+cyl(x,cy,z-42,46,5,MAT.steel);
  }
  return s;
};
SIZE.number1Scale=[280,80,150];

// 소수 레슨에 이어 붙이는 두 단계
{
  const isP=n=>{ if(n<2) return false; for(let i=2;i*i<=n;i++) if(n%i===0) return false; return true; };
  const twins=N=>{ const a=[]; for(let p=3;p+2<=N;p++) if(isP(p)&&isP(p+2)) a.push([p,p+2]); return a; };
  const CAND=[91,143,221,391,397,503];
  const trial=n=>{ const t=[]; for(let p=2;p*p<=n;p++) if(isP(p)){ t.push(p); if(n%p===0) return {t,hit:p}; } return {t,hit:0}; };
  const pk=(id,cx,cy,r,h,tone,top="",z=0)=>({...CYL,id,x:cx-r,y:cy-r,z,w:r*2,d:r*2,h,tone,top:String(top),ts:Math.max(14,r*.72)});
  more(KEEP["prime"],{init:{tw:100,cand:391},goals:[["쌍둥이 소수",0],["루트까지만 나누기",1]],steps:[
    {n:"쌍둥이",k:"직접 해보기",h:"2 차이로 붙은 소수 짝",legend:SIM,
     b:"<p>3과 5, 11과 13처럼 <b>2 차이</b>로 붙어 있는 소수 짝이 있어요. 이런 짝을 <b>쌍둥이 소수</b>라고 불러요.</p>",
     c:S=>{ const t=twins(S.tw); return ctl(range("어디까지 찾을까요?","tw",S.tw,20,100,10,S.tw+"까지","20","100"))+"<p><b>"+t.length+"쌍</b>이에요.<br>"+t.map(p=>p.join("·")).join(", ")+"</p>"; },
     r:"쌍둥이 소수가 끝없이 많은지는 아직 아무도 몰라요. 풀리지 않은 문제예요.",
     hud:S=>[["쌍둥이 소수",twins(S.tw).length+"쌍",1],["소수",seq(S.tw,i=>i+1).filter(isP).length+"개"]],
     scene:S=>{ const tw=new Set(twins(S.tw).flat());
       return {B:seq(100,i=>{ const n=i+1, p=isP(n), t=tw.has(n), out=n>S.tw;
         return {id:"t"+n,x:(i%10)*36-180,y:Math.floor(i/10)*36-180,z:0,w:32,d:32,h:t?10:p?7:5,top:String(n),ts:13,tone:out?"ghost thin":t?"sun":p?"acc":""}; })}; }},
    {n:"루트까지",k:"직접 해보기",h:"큰 수는 √까지만 나눠 봐요",legend:SIM,
     b:"<p>큰 수를 다 나눠 볼 필요는 없어요. 약수는 짝으로 있어서 작은 쪽은 <b>√n</b> 이하예요. 그 안의 소수로만 나눠 봐요.</p>",
     c:S=>{ const n=S.cand, {t,hit}=trial(n); return ctl(pickN("검사할 수","cand",CAND,n,""))+"<p>√"+n+" ≈ "+Math.sqrt(n).toFixed(1)+"이에요. 소수 "+t.length+"개만 나눠 봤어요.<br>"+(hit?n+" ÷ "+hit+" = "+(n/hit)+" → <b>합성수</b>예요.":"나누어떨어지는 소수가 없어요 → <b>소수</b>예요.")+"</p>"; },
     r:"1000 이하는 31 이하의 소수만 나눠 보면 돼요. 큰 수일수록 아낀 계산이 어마어마해요.",
     hud:S=>{ const {t,hit}=trial(S.cand); return [["나눠 본 소수",t.length+"개"],["판정",hit?"합성수":"소수",1]]; },
     scene:S=>{ const n=S.cand, {t,hit}=trial(n), B=[pk("big",-250,0,52,42,hit?"sun":"acc",n)];
       t.forEach((p,i)=>B.push({id:"d"+p,x:-130+i*58,y:-24,z:0,w:48,d:48,h:p===hit?14:8,top:String(p),ts:20,tone:p===hit?"sun":"",delay:i*40}));
       const hb=B.find(b=>b.id==="d"+hit)||B.at(-1);
       return {B,L:[above(B[0],hit?"합성수":"소수예요",{dy:-96,tone:hit?"sun":"ok"}),under(hb,hit?"나누어떨어져요":"√ 이하는 여기까지",{tone:hit?"bad":"mute",dy:64})],V:[[-300,-60,0],[250,60,0]]}; }}
  ]});
}

// ═════════ 나누어떨어지는 수 ═════════
const DIVIS=(()=>{
  const divs=n=>seq(n,i=>i+1).filter(d=>n%d===0);
  const pk=(id,cx,cy,r,h,tone,top="",z=0)=>({...CYL,id,x:cx-r,y:cy-r,z,w:r*2,d:r*2,h,tone,top:String(top),ts:Math.max(14,r*.72)});
  const grid=(n,cols,pitch,s,x0,y0,f)=>seq(n,i=>({id:"g"+(i+1),x:x0+(i%cols)*pitch,y:y0+Math.floor(i/cols)*pitch,z:0,w:s,d:s,top:String(i+1),ts:Math.round(s*.5),...f(i+1)}));
  const NOTE={2:"끝자리가 0, 2, 4, 6, 8인 세로 줄 다섯 개예요.",3:"비스듬한 줄이 여러 개 생겨요.",4:"2의 배수 가운데 하나씩 걸러서 칠해져요.",5:"끝자리가 0과 5인 세로 줄 두 개예요.",6:"2의 배수이면서 3의 배수인 칸이에요.",9:"비스듬한 한 줄로 내려와요.",11:"9의 배수와 반대쪽으로 비스듬히 내려와요."};
  const KM=[2,3,4,5,6,9,11];
  const digs=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
  const mod=(a,m)=>((a%m)+m)%m;
  const o=v=>v?"○":"✕";
  const proper=n=>divs(n).filter(d=>d<n);
  const sq=n=>Math.round(Math.sqrt(n))**2===n;
  const shapes=n=>divs(n).filter(d=>d*d<=n).map(d=>[d,n/d]);
  const NS=[6,12,20,28,100,496];
  const kind=(S,v)=>v%2?"홀수":"짝수";
  return {id:"divis",title:"나누어떨어지는 수",sub:"약수와 배수를 칸 위에 놓고, 나눔의 규칙을 찾아봐요.",legend:SIM,key:"약수 배수 공약수 완전수 3의 배수 9의 배수 11의 배수 짝수 홀수 약수의 개수",
    init:()=>({step:0,d:4,k:3,dn:396,n12:12,n28:28,pa:5,pb:3,tn:12}),
    enter:S=>{},
    goals:[["약수를 짝으로 찾기",0],["배수의 모양과 판정법",2],["약수의 개수와 완전수",4],["짝수와 홀수의 규칙",5],["타일로 보는 약수",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const d=S.d, ok=36%d===0; return [["나눌 수",d],[ok?"짝":"나머지",ok?36/d:36%d,1]]; }
      if(s===1) return [["배수",S.k+"의 배수"],["100 이하",Math.floor(100/KM[S.k])+"개",1]];
      if(s===2){ const [a,b,c]=digs(S.dn); return [["자릿수의 합",a+b+c],["번갈아 더한 값",a-b+c,1]]; }
      if(s===3) return [["약수",divs(S.n12).length+"개",1],["종류",sq(S.n12)?"제곱수":"그 밖의 수"]];
      if(s===4){ const p=proper(S.n28).reduce((a,b)=>a+b,0); return [["약수의 합(자기 제외)",p,1],["판정",p===S.n28?"완전수":p<S.n28?"모자라요":"넘쳐요"]]; }
      if(s===5) return [["합",S.pa+S.pb,1],["종류",kind(S,S.pa+S.pb)]];
      return [["사각형 모양",Math.ceil(divs(S.tn).length/2)+"가지",1],["약수",divs(S.tn).length+"개"]]; },
    steps:[
      {n:"약수 짝",k:"직접 해보기",h:"곱해서 36이 되는 두 수",
       b:"<p>36을 나누어떨어지게 하는 수가 <b>약수</b>예요. 나눈 몫도 약수라서, 약수는 곱해서 36이 되는 <b>짝</b>으로 나와요.</p>",
       c:S=>{ const d=S.d, ok=36%d===0; return ctl(range("나눌 수","d",d,1,36,1,d,"1","36"))+"<p>"+(ok?"36 ÷ "+d+" = "+36/d+" → <b>"+d+" × "+36/d+" = 36</b>. 두 수 모두 약수예요.":"36 ÷ "+d+" = "+Math.floor(36/d)+" 나머지 "+36%d+" → 약수가 아니에요.")+"</p>"; },
       r:"약수는 작은 쪽만 찾아도 돼요. 짝을 지으면 큰 쪽이 저절로 나와요.",
       scene:S=>{ const d=S.d, ok=36%d===0, q=36/d;
         const B=grid(36,6,52,44,-156,-156,n=>({h:8,tone:n===d?(ok?"sun":"bad"):n===q&&ok?"sun":36%n===0?"acc":""}));
         // 이름표는 격자 뒤쪽 바깥에 두어 칸의 글자를 가리지 않아요. 두 번째는 더 멀리 둬요.
         const back=(b,text,far,o)=>({id:"p_"+b.id,x:b.x+b.w/2,y:-156-70-far,z:0,dy:0,text,...o});
         const L=[back(B[d-1],ok?"나눌 수 "+d:"나머지 "+36%d,0,{tone:ok?"sun":"bad"})];
         if(ok&&q!==d) L.push(back(B[q-1],"짝 "+q,80,{tone:"sun"}));
         return {B,L}; }},
      {n:"배수 칠하기",k:"직접 해보기",h:"배수를 칠하면 모양이 나와요",
       b:"<p><b>배수</b>는 어떤 수를 1배, 2배, 3배… 한 수예요. 100칸 격자에서 배수만 칠해 보세요. 수마다 다른 모양이 생겨요.</p>",
       c:S=>{ const k=KM[S.k]; return ctl(picks("몇의 배수?","k",KM.map(v=>v+"의 배수"),S.k))+"<p>"+k+", "+2*k+", "+3*k+", … 100 이하는 <b>"+Math.floor(100/k)+"개</b>예요.<br>"+NOTE[k]+"</p>"; },
       r:"두 수의 배수가 겹친 칸이 <b>공배수</b>예요. 6의 배수는 2와 3의 공배수예요.",
       scene:S=>{ const k=KM[S.k]; return {B:grid(100,10,36,32,-180,-180,n=>({h:n%k===0?9:5,ts:n>99?11:15,tone:n%k===0?"sun":""}))}; }},
      {n:"나눔 판정",k:"직접 해보기",h:"자릿수만 보고 나눠 봐요",
       b:"<p>3과 9는 <b>자릿수를 더한 값</b>을 봐요. 11은 자릿수를 <b>번갈아 더하고 빼요.</b> 나눗셈 없이 알 수 있어요.</p>",
       c:S=>{ const [a,b,c]=digs(S.dn), s=a+b+c, t=a-b+c; return ctl(range("세 자리 수","dn",S.dn,100,999,1,S.dn,"100","999"))+"<p>"+a+" + "+b+" + "+c+" = <b>"+s+"</b> → 3의 배수 "+o(s%3===0)+", 9의 배수 "+o(s%9===0)+"<br>"+a+" − "+b+" + "+c+" = <b>"+t+"</b> → 11의 배수 "+o(mod(t,11)===0)+"</p>"; },
       r:"10과 100은 9로 나누면 1이 남아요. 그래서 자릿수의 합만 봐도 돼요.",
       scene:S=>{ const dg=digs(S.dn), s=dg[0]+dg[1]+dg[2], t=dg[0]-dg[1]+dg[2], ok=[s%3===0,s%9===0,mod(t,11)===0];
         const B=dg.map((v,i)=>({id:"dg"+i,x:-250+i*84,y:-34,z:0,w:68,d:68,h:26+v*7,top:String(v),ts:34,face:["백","십","일"][i],fs:14,tone:"acc"}));
         ["3","9","11"].forEach((t2,i)=>B.push(pk("r"+i,90,-120+i*120,38,ok[i]?40:10,ok[i]?"sun":"ghost thin",t2)));
         return {B,L:[{id:"nl",x:-166,y:110,z:0,dy:0,text:"세 자리 수 "+S.dn},...["3","9","11"].map((t2,i)=>({id:"ok"+i,x:230,y:-120+i*120,z:0,dy:0,text:t2+"의 배수 "+o(ok[i]),tone:ok[i]?"sun":"mute"}))],W:[{p:[[-150,-34,6],[40,-34,6]],tone:"road",arrow:1}],V:[[-300,-60,0],[160,100,0]]}; }},
      {n:"약수 개수",k:"직접 해보기",h:"약수는 대개 짝수 개예요",
       b:"<p>약수는 짝으로 나오니 개수가 보통 <b>짝수</b>예요. 그런데 짝이 자기 자신인 수가 있어요. 막대에서 초록 막대를 찾아보세요.</p>",
       c:S=>{ const n=S.n12, l=divs(n); return ctl(range("수","n12",n,1,36,1,n,"1","36"))+"<p>"+n+"의 약수: "+l.join(", ")+"<br><b>"+l.length+"개</b>예요. "+(sq(n)?"√"+n+" = "+Math.sqrt(n)+"이 혼자 짝이라 홀수예요.":"모두 짝이 있어서 짝수예요.")+"</p>"; },
       r:"약수가 홀수 개인 수는 제곱수뿐이에요. 1, 4, 9, 16, 25, 36이 그래요.",
       scene:S=>{ const B=chart(seq(36,i=>divs(i+1).length),{sp:17,w:14,d:50,unit:14,id:"c",tone:i=>i+1===S.n12?"sun":sq(i+1)?"green":"acc"}); return {B,L:[above(B[S.n12-1],S.n12+" → "+divs(S.n12).length+"개",{tone:"sun"})]}; }},
      {n:"완전수",k:"직접 해보기",h:"자기 자신을 뺀 약수의 합",
       b:"<p>6의 약수 중 자기를 뺀 1, 2, 3을 더하면 6이에요. 이렇게 합이 자기와 같은 수가 <b>완전수</b>예요.</p>",
       c:S=>{ const n=S.n28, p=proper(n), s=p.reduce((a,b)=>a+b,0); return ctl(pickN("수 고르기","n28",NS,n,""))+"<p>"+p.join(" + ")+" = <b>"+s+"</b><br>"+(s===n?n+"과 같아요. <b>완전수</b>예요!":s<n?n+"보다 모자라요.":n+"보다 넘쳐요.")+"</p>"; },
       r:"지금까지 찾은 완전수는 모두 짝수예요. 홀수 완전수가 있는지는 아직 몰라요.",
       scene:S=>{ const n=S.n28, p=proper(n), s=p.reduce((a,b)=>a+b,0), u=190/Math.max(n,s); let z=0;
         const st=p.map((d,i)=>{ const h=Math.max(3,d*u), b={id:"s"+i,x:60,y:-30,z,w:60,d:60,h,tone:i%2?"":"sun"}; z+=h; return b; });
         const bar={id:"bar",x:-130,y:-30,z:0,w:60,d:60,h:Math.max(3,n*u),tone:s===n?"sun":"acc"};
         return {B:[bar,...st],L:[above(bar,"자기 자신 "+n),{id:"sumL",x:90,y:0,z:z,dy:-26,text:"약수의 합 "+s,tone:s===n?"ok":"mute"}],V:[[0,0,230]]}; }},
      {n:"짝수와 홀수",k:"직접 해보기",h:"더하면 짝수일까요, 홀수일까요?",
       b:"<p>2칸씩 짝을 지어 보세요. <b>짝수</b>는 남는 칸이 없고 <b>홀수</b>는 하나가 남아요. 두 수를 이어 붙이면 어떻게 될까요?</p>",
       c:S=>{ const a=S.pa, b=S.pb, t=a+b; return ctl(pickN("앞 수","pa",[4,5,6,7],a,"")+pickN("뒤 수","pb",[2,3,8,9],b,""))+"<p>"+a+"("+kind(S,a)+") + "+b+"("+kind(S,b)+") = "+t+" → <b>"+kind(S,t)+"</b><br>"+(a%2&&b%2?"남은 하나끼리 짝이 되어요.":a%2||b%2?"남은 하나가 그대로 남아요.":"둘 다 남는 칸이 없어요.")+"</p>"; },
       scene:S=>{ const a=S.pa, t=a+S.pb, B=seq(t,i=>({id:"q"+i,x:(i%2)*40-20,y:Math.floor(i/2)*40-(Math.ceil(t/2)-1)*20-20,z:0,w:36,d:36,h:i===t-1&&t%2?8:20,tone:i===t-1&&t%2?"bad":i<a?"acc":"sun",top:String(i+1),ts:14}));
         // 이름표는 쌓은 칸 옆(왼쪽·오른쪽)에 둬서 칸 글자를 가리지 않아요.
         const L=[{id:"pa",x:-215,y:B[a-1].y+18,z:20,dy:0,text:"여기까지 앞 수 "+a,tone:"mute"}]; if(t%2) L.push({id:"pb",x:230,y:B[t-1].y+18,z:20,dy:0,text:"짝이 없어요",tone:"bad"});
         return {B,L}; }},
      {n:"사각형 타일",k:"직접 해보기",h:"칸을 사각형으로 깔아 봐요",
       b:"<p>같은 칸 수를 직사각형으로 깔 수 있는 방법이 <b>약수 짝</b>의 수예요. 소수는 한 줄로만 깔려요.</p>",
       c:S=>{ const n=S.tn, sh=shapes(n); return ctl(range("타일 수","tn",n,2,30,1,n+"칸","2","30"))+"<p><b>"+sh.length+"가지</b>: "+sh.map(p=>p[0]+"×"+p[1]).join(", ")+"<br>"+(sh.length===1?"한 줄뿐이에요. <b>소수</b>예요.":sq(n)?"정사각형이 되어요. 제곱수예요.":"약수가 많을수록 모양이 다양해요.")+"</p>"; },
       r:"정사각형이 되는 수가 제곱수예요. 약수 개수가 홀수인 까닭이 여기 있어요.",
       scene:S=>{ const n=S.tn, sh=shapes(n), s=Math.min(18,Math.floor(340/n)), B=[]; let y=-(sh.reduce((a,p)=>a+p[0]*s+22,-22))/2;
         sh.forEach(([r,c],k)=>{ for(let i=0;i<n;i++) B.push({id:"u"+k+"_"+i,x:-(c*(s+3))/2+(i%c)*(s+3),y:y+Math.floor(i/c)*(s+3),z:0,w:s,d:s,h:r===c?20:12,tone:r===c?"sun":k%2?"":"acc",delay:k*30}); y+=r*(s+3)+22; });
         return {B}; }}
    ]};
})();

// ═════════ 공통 약수 빨리 찾기 ═════════
const EUCLID=(()=>{
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  // 직사각형을 큰 정사각형부터 잘라 내요. st는 자를 때마다 남는 가로, 세로예요.
  const cut=(a,b)=>{ const sq=[], st=[[a,b]]; let x=0,y=0,w=a,h=b; while(w>0&&h>0){ if(w>=h){ sq.push({x,y,s:h}); x+=h; w-=h; } else { sq.push({x,y,s:w}); y+=w; h-=w; } st.push([w,h]); } return {sq,st}; };
  const lines=(a,b)=>{ const l=[]; while(b){ const q=Math.floor(a/b), r=a%b; l.push({a,b,q,r}); a=b; b=r; } return l; };
  const A1=[48,18], PR=[[48,18],[252,198],[462,315]], CT=[[1000,7],[840,252],[987,610],[900,35]], LC=[[12,18],[8,20],[30,42],[48,18]], FR=[[18,24],[42,56],[30,45],[35,48],[36,60]], CL=[[6,8],[9,12],[12,15]];
  const lcm=(a,b)=>a/gcd(a,b)*b;
  const subs=(a,b)=>lines(a,b).reduce((x,l)=>x+l.q,0);
  const tone=(j,ds)=>j<ds?(j%2?"":"acc"):j===ds?"sun":"ghost thin";
  const tile=(id,x,y,s,u,h,tn,delay=0)=>({id,x,y,z:0,w:s*u-2,d:s*u-2,h,tone:tn,top:s*u>=34?String(s):"",ts:Math.min(30,Math.round(s*u*.4)),delay});
  return {id:"euclid",title:"공통 약수 빨리 찾기",sub:"사각형 바닥을 정사각형 타일로 채우며 최대공약수를 구해요.",legend:SIM,key:"최대공약수 최소공배수 유클리드 호제법 약분 공약수 나머지 기약분수",
    init:()=>({step:0,s:4,es:0,pp:0,ds:0,cp:0,lp:0,fp:0,ck:0,t:0}),
    enter:S=>{ S.es=0; S.ds=0; S.t=0; },
    changed:(S,k)=>{ if(k==="pp") S.ds=0; if(k==="ck") S.t=0; },
    acts:{ peel:S=>{ S.es=S.es<cut(...A1).sq.length?S.es+1:0; }, next:S=>{ S.ds=S.ds<lines(...PR[S.pp]).length?S.ds+1:0; } },
    goals:[["타일로 공통 약수 찾기",0],["나머지로 줄이는 방법",2],["몇 번이면 끝나는지",3],["최소공배수와의 관계",4],["약분과 시계 문제",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const t=S.s, n=Math.floor(30/t), m=Math.floor(12/t); return [["타일 한 변",t+"칸"],["남는 칸",360-n*m*t*t+"칸",1]]; }
      if(s===1){ const {sq,st}=cut(...A1); return [["지금 두 수",st[S.es].join(", ")],["뗀 정사각형",S.es+"개",1]]; }
      if(s===2){ const l=lines(...PR[S.pp]); return [["나눈 횟수",S.ds+" / "+l.length],["최대공약수",S.ds===l.length?l.at(-1).b:"?",1]]; }
      if(s===3){ const [a,b]=CT[S.cp]; return [["빼기만 쓰면",subs(a,b)+"번"],["나눗셈으로",lines(a,b).length+"번",1]]; }
      if(s===4){ const [a,b]=LC[S.lp], g=gcd(a,b); return [["최대공약수",g],["최소공배수",lcm(a,b),1]]; }
      if(s===5){ const [a,b]=FR[S.fp]; return [["최대공약수",gcd(a,b)],["줄인 분수",a/gcd(a,b)+"/"+b/gcd(a,b),1]]; }
      const [a,b]=CL[S.ck]; return [["지난 시간",S.t+"분"],["다시 만나는 때",lcm(a,b)+"분",1]]; },
    steps:[
      {n:"타일 깔기",k:"직접 해보기",h:"틈 없이 깔리는 큰 타일은?",
       b:"<p>가로 30, 세로 12인 바닥에 정사각형 타일을 틈 없이 깔려고 해요. 타일 한 변은 30과 12를 모두 나누어야 해요. 이런 수가 <b>공약수</b>예요.</p>",
       c:S=>{ const t=S.s, n=Math.floor(30/t), m=Math.floor(12/t), ok=30%t===0&&12%t===0; return ctl(range("타일 한 변","s",t,2,12,1,t+"칸","2","12"))+"<p>가로 "+n+"개 × 세로 "+m+"개 = "+n*m+"개. "+(ok?"<b>딱 맞아요!</b>"+(t===6?" 가장 큰 6이 <b>최대공약수</b>예요.":""):"빨간 곳이 남아요.")+"</p>"; },
       r:"타일이 클수록 쓰는 개수가 적어요. 틈 없이 깔리는 가장 큰 타일이 최대공약수예요.",
       scene:S=>{ const t=S.s, u=10, n=Math.floor(30/t), m=Math.floor(12/t), ok=30%t===0&&12%t===0, B=[{id:"base",x:-150,y:-60,z:0,w:300,d:120,h:3,tone:"dark"}];
         for(let i=0;i<n;i++) for(let j=0;j<m;j++) B.push({id:"t"+i+"_"+j,x:-150+i*t*u+1,y:-60+j*t*u+1,z:3,w:t*u-2,d:t*u-2,h:12,tone:ok?"sun":"acc"});
         if(n*t<30) B.push({id:"re",x:-150+n*t*u,y:-60,z:3,w:(30-n*t)*u,d:120,h:5,tone:"bad"});
         if(m*t<12) B.push({id:"be",x:-150,y:-60+m*t*u,z:3,w:n*t*u,d:(12-m*t)*u,h:5,tone:"bad"});
         return {B,L:[above(B[0],"바닥 30 × 12",{x:0,y:-60,dy:-20,tone:"mute"})],V:[[-170,-80,0],[170,80,0]]}; }},
      {n:"빼서 줄이기",k:"직접 해보기",h:"큰 수에서 작은 수를 빼요",
       b:"<p>48 × 18 바닥에서 18 × 18 정사각형을 떼어 내도, 남은 바닥을 재는 눈금은 그대로예요. 계속 떼어 내다 보면 마지막 정사각형이 남아요.</p>",
       c:S=>{ const {sq,st}=cut(...A1), e=S.es, n=sq.length, [w,h]=st[e]; return ctl(act("peel",e<n?"정사각형 하나 떼기":"처음부터 다시"))+"<p>"+(e<n?"지금 <b>"+w+"</b>과 <b>"+h+"</b>. "+Math.max(w,h)+" − "+Math.min(w,h)+" = "+(Math.max(w,h)-Math.min(w,h))+"이에요.":"마지막 정사각형 한 변 <b>"+sq.at(-1).s+"</b>이 최대공약수예요.")+"</p>"; },
       r:"큰 수에서 작은 수를 빼도 최대공약수는 그대로예요. 줄이다 보면 두 수가 같아져요.",
       scene:S=>{ const {sq}=cut(...A1), u=6, e=S.es;
         return {B:sq.map((q,i)=>({id:"q"+i,x:-144+q.x*u+1,y:-54+q.y*u+1,z:0,w:q.s*u-2,d:q.s*u-2,h:i<e?4:i===e?9:6,tone:i<e?"":i===e?"sun":"acc",top:String(q.s),ts:Math.min(34,q.s*u*.4)})),V:[[-160,-70,0],[160,70,0]]}; }},
      {n:"나머지로",k:"직접 해보기",h:"여러 번 빼는 걸 한 번에",
       b:"<p>같은 수를 여러 번 빼는 일은 <b>나눗셈의 나머지</b>와 같아요. 나머지로 바꿔 가며 0이 될 때까지 줄여요. 이게 <b>유클리드 호제법</b>이에요.</p>",
       c:S=>{ const l=lines(...PR[S.pp]), d=S.ds; return ctl(picks("두 수","pp",PR.map(p=>p.join(", ")),S.pp)+act("next",d<l.length?"다음 줄":"처음부터"))+"<p>"+l.slice(0,d).map(x=>x.a+" = "+x.b+" × "+x.q+" + "+x.r).join("<br>")+(d===l.length?"<br><b>나머지가 0 → 최대공약수 "+l.at(-1).b+"</b>":"")+"</p>"; },
       scene:S=>{ const [a,b]=PR[S.pp], {sq}=cut(a,b), l=lines(a,b), u=280/a, grp=[]; l.forEach((x,j)=>{ for(let i=0;i<x.q;i++) grp.push(j); });
         return {B:sq.map((q,i)=>tile("q"+i,-140+q.x*u+1,-b*u/2+q.y*u+1,q.s,u,grp[i]<S.ds?16:grp[i]===S.ds?24:4,tone(grp[i],S.ds),i*20)),V:[[-170,-100,0],[170,100,0]]}; }},
      {n:"몇 번이면",k:"직접 해보기",h:"큰 수도 금방 끝나요",
       b:"<p>빼기만 하면 큰 수는 오래 걸려요. 나눗셈의 나머지를 쓰면 천 안팎의 수도 몇 번 만에 끝나요. 두 방법의 횟수를 견줘 봐요.</p>",
       c:S=>{ const [a,b]=CT[S.cp], l=lines(a,b); return ctl(picks("두 수","cp",CT.map(p=>p.join(", ")),S.cp))+"<p>빼기만 쓰면 <b>"+subs(a,b)+"번</b>, 나눗셈으로는 <b>"+l.length+"번</b>. 최대공약수는 "+l.at(-1).b+"이에요.</p>"; },
       r:"나눗셈 횟수는 작은 수 자릿수의 5배를 넘지 않아요(라메의 정리). 세 자리 수면 15번 안이에요.",
       scene:S=>{ const [a,b]=CT[S.cp], s=subs(a,b), n=lines(a,b).length, u=180/Math.max(s,n), B=[{id:"bs",x:-130,y:-35,z:0,w:70,d:70,h:Math.max(5,s*u),tone:"bad"},{id:"bd",x:60,y:-35,z:0,w:70,d:70,h:Math.max(5,n*u),tone:"acc"}];
         return {B,L:[above(B[0],"빼기만 "+s+"번",{tone:"bad"}),above(B[1],"나눗셈 "+n+"번",{tone:"ok"})],V:[[0,0,230]]}; }},
      {n:"최소공배수",k:"직접 해보기",h:"두 줄이 처음 만나는 곳",
       b:"<p>12칸 막대와 18칸 막대를 각각 이어 붙이면 어느 길이에서 처음 끝이 만나요. 그 길이가 <b>최소공배수</b>예요.</p>",
       c:S=>{ const [a,b]=LC[S.lp], g=gcd(a,b), l=lcm(a,b); return ctl(picks("두 수","lp",LC.map(p=>p.join(", ")),S.lp))+"<p>"+a+"씩 "+l/a+"번, "+b+"씩 "+l/b+"번 가면 "+l+"에서 만나요.<br>"+g+" × "+l+" = <b>"+g*l+"</b> = "+a+" × "+b+"</p>"; },
       r:"최대공약수 × 최소공배수 = 두 수의 곱이에요. 최대공약수를 알면 최소공배수는 곱해서 나누면 끝이에요.",
       scene:S=>{ const [a,b]=LC[S.lp], l=lcm(a,b), u=300/l, B=[];
         [[a,-50],[b,30]].forEach(([k,y],r)=>{ for(let i=0;i<l/k;i++) B.push({id:"r"+r+"_"+i,x:-150+i*k*u+1,y,z:0,w:k*u-2,d:34,h:i===l/k-1?18:14,tone:i===l/k-1?"sun":i%2?"":"acc",top:String((i+1)*k),ts:Math.min(22,k*u*.35)}); });
         return {B,L:[{id:"la",x:-240,y:-33,z:0,dy:0,text:a+"씩",tone:"mute"},{id:"lb",x:-240,y:47,z:0,dy:0,text:b+"씩",tone:"mute"},{id:"lm",x:150,y:-130,z:0,dy:0,text:l+"에서 만나요",tone:"sun"}],V:[[-200,-60,0],[170,60,0]]}; }},
      {n:"약분",k:"직접 해보기",h:"분수를 가장 간단하게",
       b:"<p>분자와 분모를 둘의 <b>최대공약수</b>로 나누면 크기는 그대로인 가장 간단한 분수가 돼요. 이걸 <b>약분</b>이라고 해요.</p>",
       c:S=>{ const [a,b]=FR[S.fp], g=gcd(a,b); return ctl(picks("분수","fp",FR.map(p=>p.join("/")),S.fp))+"<p>"+(g>1?"최대공약수 "+g+"로 나눠요. "+a+"/"+b+" = <b>"+a/g+"/"+b/g+"</b>":"최대공약수가 1이라 더 줄일 수 없어요. 이미 <b>기약분수</b>예요.")+"</p>"; },
       r:"막대에서 칠한 길이가 같아요. 칸을 묶어 세었을 뿐이에요.",
       scene:S=>{ const [a,b]=FR[S.fp], g=gcd(a,b), B=[];
         [[b,a,-60],[b/g,a/g,30]].forEach(([n,k,y],r)=>{ for(let i=0;i<n;i++) B.push({id:"f"+r+"_"+i,x:-150+i*300/n+1,y,z:0,w:300/n-2,d:34,h:i<k?18:6,tone:i<k?(r?"sun":"acc"):"",top:r&&n<=12?String(i+1):"",ts:16}); });
         return {B,L:[{id:"f0",x:-185,y:-43,z:0,dy:0,text:a+"/"+b,tone:"mute"},{id:"f1",x:-185,y:47,z:0,dy:0,text:a/g+"/"+b/g,tone:"sun"}],V:[[-200,-70,0],[170,70,0]]}; }},
      {n:"시계 두 개",k:"직접 해보기",h:"둘이 다시 12시에 만날 때",
       b:"<p>시계 둘이 12시에서 동시에 출발해요. 한 바퀴 도는 시간이 서로 달라요. 지난 시간을 늘려 가며 둘이 다시 12시에서 만나는 때를 찾아봐요.</p>",
       c:S=>{ const [a,b]=CL[S.ck], l=lcm(a,b), t=S.t, meet=t>0&&t%l===0; return ctl(picks("시계 둘","ck",CL.map(p=>p.join("분, ")+"분"),S.ck)+range("지난 시간","t",t,0,l,1,t+"분","0분",l+"분"))+"<p>"+(meet?"둘 다 12시예요! <b>"+l+"분</b>이 최소공배수예요.":"가는 "+t%a+"분 자리, 나는 "+t%b+"분 자리예요.")+"</p>"; },
       scene:S=>{ const [a,b]=CL[S.ck], t=S.t, meet=t>0&&t%lcm(a,b)===0, c1=part("clock","ca",-130,0,{w:110,d:110,h:130,t:(t%a)/a,st:meet?"ok":""}), c2=part("clock","cb",130,0,{w:110,d:110,h:130,t:(t%b)/b,st:meet?"ok":""});
         return {B:[c1,c2],L:[under(c1,a+"분 시계 · "+Math.floor(t/a)+"바퀴"),under(c2,b+"분 시계 · "+Math.floor(t/b)+"바퀴"),...(meet?[above(c1,"함께 12시",{tone:"sun",x:0,y:0,dy:-60})]:[])],V:[[0,0,150]]}; }}
    ]};
})();

// ═════════ 소수로 쪼개기 ═════════
const FACTOR_=(()=>{
  const fac=n=>{ const a=[]; for(let p=2;p*p<=n;p++) while(n%p===0){ a.push(p); n/=p; } if(n>1) a.push(n); return a; };
  const exps=n=>{ const m=new Map(); fac(n).forEach(p=>m.set(p,(m.get(p)||0)+1)); return m; };
  const expr=n=>[...exps(n)].map(([p,e])=>e>1?p+"<sup>"+e+"</sup>":p).join(" × ");
  const pk=(id,cx,cy,r,h,tone,top="",z=0)=>({...CYL,id,x:cx-r,y:cy-r,z,w:r*2,d:r*2,h,tone,top:String(top),ts:Math.max(14,r*.72)});
  const isP=n=>fac(n).length===1&&n>1;
  const FN=[36,60,72,126,210], F2=[[2,30],[3,20],[4,15],[5,12],[6,10]], GP=[[36,90],[84,126],[120,300]], SQN=[36,72,100,180,196,324], PQ=[[11,13],[31,37],[53,59],[89,97]], PR4=[2,3,5,7];
  const DG=seq(17,i=>8+i*2), secs=d=>Math.pow(10,d/2-9);
  const tstr=s=>s<1?"1초 미만":s<60?Math.round(s)+"초":s<3600?Math.round(s/60)+"분":s<86400?Math.round(s/3600)+"시간":s<3.15e7?Math.round(s/86400)+"일":big(Math.round(s/3.15e7))+"년";
  // 가장 작은 소수로 한 번씩 쪼갠 기록
  const chain=n=>{ const f=fac(n), out=[]; let cur=n; for(let i=0;i<f.length-1;i++){ out.push({from:cur,p:f[i],rest:cur/f[i]}); cur/=f[i]; } return out; };
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const odd=n=>[...exps(n)].filter(([,e])=>e%2).map(([p])=>p);
  const fit=n=>{ let r=1; for(let d=1;d*d<=n;d++) if(n%d===0) r=d; return [n/r,r]; };
  return {id:"factor",title:"소수로 쪼개기",sub:"수를 소수의 곱으로 쪼개면 약수와 공약수가 한눈에 보여요.",legend:SIM,key:"소인수분해 인수 나무 약수의 개수 지수 제곱수 최대공약수 암호 쪼개기",
    init:()=>({step:0,fn:60,fs:0,f2:0,ea:3,eb:2,gp:0,dg:20,sq:0,pq:1}),
    enter:S=>{ S.fs=0; },
    changed:(S,k)=>{ if(k==="fn") S.fs=0; },
    acts:{ split:S=>{ const n=chain(S.fn).length; S.fs=S.fs<n?S.fs+1:0; } },
    goals:[["소인수분해 해 보기",0],["어떻게 쪼개도 같은 결과",1],["지수로 약수 세기",2],["지수로 최대공약수",3],["큰 수가 어려운 까닭",4]],
    hud:S=>{ const s=S.step;
      if(s===0){ const ch=chain(S.fn), cur=S.fs?ch[S.fs-1].rest:S.fn; return [["남은 수",cur],["소수 조각",S.fs+(isP(cur)?1:0)+"개",1]]; }
      if(s===1){ const [a,b]=F2[S.f2]; return [["처음 쪼갬",a+" × "+b],["소수의 곱",fac(60).join(" × "),1]]; }
      if(s===2){ const n=Math.pow(2,S.ea)*Math.pow(3,S.eb); return [["수",n],["약수의 개수",(S.ea+1)*(S.eb+1)+"개",1]]; }
      if(s===3){ const [a,b]=GP[S.gp], g=gcd(a,b); return [["최대공약수",g,1],["최소공배수",a/g*b]]; }
      if(s===4){ const d=S.dg; return [["나누는 횟수","10^"+d/2],["걸리는 시간",tstr(secs(d)),1]]; }
      if(s===5){ const n=SQN[S.sq]; return [["수",n],["판정",odd(n).length?"제곱수 아님":"제곱수",1]]; }
      const [p,q]=PQ[S.pq]; return [["곱하기","1번"],["쪼개기",(p-1)+"번",1]]; },
    steps:[
      {n:"인수 나무",k:"직접 해보기",h:"가장 작은 소수로 계속 나눠요",
       b:"<p>수를 곱으로 쪼개는 일을 <b>인수분해</b>라고 해요. 소수가 될 때까지 쪼개면 <b>소인수분해</b>예요. 단추를 눌러 한 번씩 쪼개 봐요.</p>",
       c:S=>{ const ch=chain(S.fn), n=S.fs, cur=n?ch[n-1].rest:S.fn, leaves=ch.slice(0,n).map(x=>x.p), done=isP(cur);
         return ctl(pickN("수 고르기","fn",FN,S.fn,"")+GAP+act("split",n<ch.length?"가장 작은 소수로 쪼개기":"처음부터 다시"))+"<p>"+S.fn+" = "+[...leaves,cur].join(" × ")+"<br>"+(done?"모두 소수예요. 더 쪼갤 수 없어요.":cur+"은 아직 합성수예요. "+ch[n].p+"로 나눠요.")+"</p>"; },
       scene:S=>{ const ch=chain(S.fn), n=S.fs, cur=n?ch[n-1].rest:S.fn, B=[pk("n0",-270,0,34,26,n===0&&!isP(cur)?"sun":n===0?"acc":"",S.fn)], W=[];
         for(let j=0;j<n;j++){ const x=-270+(j+1)*120, px=-270+j*120, last=j===n-1;
           B.push(pk("l"+j,x,95,32,26,"acc",ch[j].p,0),pk("r"+(j+1),x,0,34,26,last?(isP(cur)?"acc":"sun"):"",ch[j].rest));
           W.push({p:[[px,0,2],[x,0,2]],tone:"road"},{p:[[px,0,2],[px,95,2],[x,95,2]],tone:"road"}); }
         return {B,W,V:[[-300,-60,0],[250,130,0]]}; }},
      {n:"같은 결과",k:"직접 해보기",h:"어떻게 쪼개도 소수는 같아요",
       b:"<p>60을 2 × 30, 3 × 20, 6 × 10…으로 먼저 쪼개 보세요. 끝까지 소수로 쪼개면 <b>같은 소수들</b>이 나와요.</p>",
       c:S=>{ const [a,b]=F2[S.f2], all=fac(60); return ctl(picks("처음 쪼개기","f2",F2.map(p=>p.join(" × ")),S.f2))+"<p>60 = "+a+" × "+b+"<br>"+fac(a).concat(fac(b)).sort((x,y)=>x-y).join(" × ")+" → 늘 <b>"+all.join(" × ")+"</b>이에요.</p>"; },
       r:"이 성질 덕에 소인수분해는 하나뿐이에요. 어느 소수가 몇 번 들었는지가 그 수의 지문이에요.",
       scene:S=>{ const [a,b]=F2[S.f2], B=[pk("root",-270,0,38,28,"sun",60)], W=[];
         [[a,-95],[b,95]].forEach(([v,y],r)=>{ const f=fac(v), isLeaf=f.length===1; B.push(pk("c"+r,-110,y,34,24,isLeaf?"acc":"",v)); W.push({p:[[-270,0,2],[-270,y,2],[-110,y,2]],tone:"road"});
           if(!isLeaf) f.forEach((p,i)=>{ B.push(pk("m"+r+"_"+i,30+i*85,y,28,22,"acc",p)); W.push({p:[[-110,y,2],[30+i*85,y,2]],tone:"road"}); }); });
         return {B,W,V:[[-310,-120,0],[250,120,0]]}; }},
      {n:"약수 개수",k:"직접 해보기",h:"지수에 1을 더해 곱해요",
       b:"<p>수가 2<sup>a</sup> × 3<sup>b</sup>이면 약수는 2를 0~a번, 3을 0~b번 곱한 수예요. 아래 칸 하나가 약수 하나예요.</p>",
       c:S=>{ const n=Math.pow(2,S.ea)*Math.pow(3,S.eb); return ctl(range("2의 지수 a","ea",S.ea,0,4,1,S.ea,"0","4")+range("3의 지수 b","eb",S.eb,0,3,1,S.eb,"0","3"))+"<p>"+n+" = 2<sup>"+S.ea+"</sup> × 3<sup>"+S.eb+"</sup><br>약수는 ("+S.ea+"+1) × ("+S.eb+"+1) = <b>"+(S.ea+1)*(S.eb+1)+"개</b>예요.</p>"; },
       scene:S=>{ const n=Math.pow(2,S.ea)*Math.pow(3,S.eb), B=[], w=(S.ea+1)*66, d=(S.eb+1)*66;
         for(let i=0;i<=S.ea;i++) for(let j=0;j<=S.eb;j++){ const v=Math.pow(2,i)*Math.pow(3,j); B.push({id:"v"+i+"_"+j,x:-w/2+i*66,y:-d/2+j*66,z:0,w:58,d:58,h:v===n?30:v===1?22:14,top:String(v),ts:v>99?20:24,tone:v===n?"sun":v===1?"dark":"acc"}); }
         // 이름표는 판 바깥, 위쪽 모서리와 왼쪽 모서리 밖에 둬요.
         return {B,L:[{id:"lx",x:-w/2,y:-d/2,z:30,dy:-48,text:"2를 곱할수록 오른쪽으로",tone:"mute"},{id:"ly",x:-w/2-80,y:d/2+80,z:0,dy:0,text:"3을 곱할수록 아래로",tone:"mute"}]}; }},
      {n:"지수 견주기",k:"직접 해보기",h:"작은 지수만 모으면 최대공약수",
       b:"<p>두 수를 소인수분해해서 같은 소수의 지수를 견줘요. <b>작은 쪽 지수</b>만 모아 곱하면 최대공약수예요.</p>",
       c:S=>{ const [a,b]=GP[S.gp], g=gcd(a,b); return ctl(picks("두 수","gp",GP.map(p=>p.join(", ")),S.gp))+"<p>"+a+" = "+expr(a)+"<br>"+b+" = "+expr(b)+"<br>작은 지수만: <b>"+expr(g)+" = "+g+"</b></p>"; },
       r:"큰 지수를 모으면 최소공배수가 돼요. 유클리드 호제법은 쪼개지 않고도 같은 답을 줘요.",
       scene:S=>{ const [a,b]=GP[S.gp], g=gcd(a,b), ea=exps(a), eb=exps(b), eg=exps(g), B=[], L=[];
         PR4.forEach((p,i)=>{ const x=-170+i*115; [[ea,-90,"acc"],[eb,0,"sun"],[eg,90,"dark"]].forEach(([e,y,t],r)=>B.push({id:"b"+i+"_"+r,x,y:y-20,z:0,w:48,d:40,h:(e.get(p)||0)*30+4,tone:t,top:e.get(p)?String(e.get(p)):"",ts:20})); L.push({id:"pr"+i,x:x+24,y:140,z:0,dy:0,text:"소수 "+p,tone:"mute"}); });
         L.push({id:"ra",x:-250,y:-110,z:0,dy:0,text:String(a),tone:"mute"},{id:"rb",x:-250,y:-20,z:0,dy:0,text:String(b),tone:"mute"},{id:"rg",x:-250,y:70,z:0,dy:0,text:"공통 "+g,tone:"sun"});
         return {B,L,V:[[-290,-120,0],[260,170,0]]}; }},
      {n:"쪼개기 어려움",k:"직접 해보기",h:"수가 커지면 시간이 폭발해요",legend:"1초에 10억 번 나눈다고 보고 어림한 값이에요.",
       b:"<p>곱하기는 쉬운데 곱을 다시 쪼개기는 어려워요. 두 소수가 비슷한 크기인 수를 나눠 보며 쪼갠다면 얼마나 걸릴까요?</p>",
       c:S=>{ const d=S.dg; return ctl(range("자릿수","dg",d,8,40,2,d+"자리","8자리","40자리"))+"<p>약 <b>10<sup>"+d/2+"</sup>번</b> 나누어야 해서 <b>"+tstr(secs(d))+"</b>이 걸려요.</p>"; },
       r:"더 빠른 방법이 있어도 수가 커지면 시간이 가파르게 늘어요. 3장에서 이 성질을 열쇠에 써요.",
       scene:S=>{ const B=chart(DG.map(d=>Math.max(4,(Math.log10(secs(d))+5)*12)),{sp:24,w:18,d:48,unit:1,id:"t",tone:i=>DG[i]===S.dg?"sun":secs(DG[i])<1?"green":secs(DG[i])<3.15e7?"acc":"bad"}), sv=part("server","srv",-400,40,{h:96,m:"acc",st:secs(S.dg)<1?"ok":secs(S.dg)<3.15e7?"busy":"bad"});
         return {B:[sv,...B],L:[above(B[DG.indexOf(S.dg)],S.dg+"자리 · "+tstr(secs(S.dg)),{tone:"sun"}),under(sv,"초당 10억 번",{dy:70})],V:[[0,0,230]]}; }},
      {n:"제곱수 판정",k:"직접 해보기",h:"지수가 모두 짝수면 제곱수",
       b:"<p>제곱수는 같은 수를 두 번 곱한 수예요. 소인수분해에서 <b>모든 지수가 짝수</b>이면 제곱수예요.</p>",
       c:S=>{ const n=SQN[S.sq], o=odd(n), m=o.reduce((a,b)=>a*b,1); return ctl(picks("수 고르기","sq",SQN,S.sq))+"<p>"+n+" = "+expr(n)+"<br>"+(o.length?"지수가 홀수인 소수 "+o.join(", ")+" → 제곱수가 아니에요. "+m+"를 곱하면 "+n*m+" = "+Math.sqrt(n*m)+"²이 돼요.":"지수가 모두 짝수 → <b>"+Math.sqrt(n)+"²</b>, 제곱수예요.")+"</p>"; },
       scene:S=>{ const n=SQN[S.sq], [c,r]=fit(n), sq=c===r, u=300/Math.max(c,r), B=seq(r,j=>({id:"rw"+j,x:-c*u/2,y:-r*u/2+j*u,z:0,w:c*u-2,d:u-2,h:sq?20:12,tone:sq?"sun":j%2?"":"acc"}));
         return {B,L:[above(B[0],c+" × "+r+(sq?" 정사각형":""),{tone:sq?"sun":"mute",x:0,y:-r*u/2,dy:-20})],V:[[-170,-170,0],[170,170,0]]}; }},
      {n:"암호 맛보기",k:"개념",h:"곱하기는 쉽고 쪼개기는 어려워요",
       b:"<p>두 소수를 곱하기는 한 번이면 돼요. 곱한 수만 보고 두 소수를 알아내려면 나눠 보며 찾아야 해요. 공개 열쇠 암호는 이 차이에 기대요.</p>",
       c:S=>{ const [p,q]=PQ[S.pq]; return ctl(picks("두 소수","pq",PQ.map(x=>x.join(" × ")),S.pq))+"<p>"+p+" × "+q+" = <b>"+p*q+"</b>은 한 번이면 돼요.<br>거꾸로 2부터 나누면 "+p+"에서야 걸려요(<b>"+(p-1)+"번</b>).</p>"; },
       r:"실제 암호는 이보다 훨씬 큰 수를 써요. 여기 수는 작은 예시라서 안전하지 않아요.",
       scene:S=>{ const [p,q]=PQ[S.pq], a=pk("p",-250,-90,34,26,"acc",p), b=pk("q",-250,90,34,26,"acc",q), n=pk("n",0,0,50,34,"sun",p*q), x=pk("x",250,-90,34,26,"ghost thin","?"), y=pk("y",250,90,34,26,"ghost thin","?");
         return {B:[a,b,n,x,y],L:[{id:"m1",x:-125,y:0,z:8,dy:-8,text:"곱하기 1번",tone:"ok"},{id:"m2",x:125,y:0,z:8,dy:-8,text:"나누기 "+(p-1)+"번",tone:"bad"}],W:[{...link(a,n,{at:-125}),flow:go2(1.2,"sun",2)},{...link(b,n,{at:-125}),flow:go2(1.2,"sun",2)},{...link(n,x,{at:125}),flow:go2(2.4,"bad",1)},{...link(n,y,{at:125}),flow:go2(2.4,"bad",1)}]}; }}
    ]};
})();

// ═════════ 소수는 얼마나 드물까 ═════════
const PRIMEDIST=(()=>{
  const isP=n=>{ if(n<2) return false; for(let i=2;i*i<=n;i++) if(n%i===0) return false; return true; };
  const PL=seq(999,i=>i+2).filter(isP);
  const cnt=N=>PL.filter(p=>p<=N).length;
  const HUN=seq(10,i=>cnt(100*(i+1))-cnt(100*i));
  const gapsTo=N=>{ const p=PL.filter(x=>x<=N), g=[]; for(let i=0;i+1<p.length;i++) g.push([p[i],p[i+1],p[i+1]-p[i]]); return g; };
  const fact=n=>n<2?1:n*fact(n-1);
  const runFrom=n=>{ for(let i=2;;i++){ let ok=true; for(let k=0;k<n;k++) if(isP(i+k)){ ok=false; break; } if(ok) return i; } };
  const END=[1,3,7,9];
  const ends=N=>END.map(d=>PL.filter(p=>p<=N&&p>5&&p%10===d).length);
  const pairs=e=>{ const a=[]; for(const p of PL) if(p<=e/2&&isP(e-p)) a.push([p,e-p]); return a; };
  const GD={3:100,4:1000,5:10000,6:100000};
  const GN=[1,2,3,4,5,6,7,8,9,10].map(i=>i*100);
  const ap=n=>n/Math.log(n);
  return {id:"primedist",title:"소수는 얼마나 드물까",sub:"소수를 세고, 간격을 재고, 숫자가 커질수록 얼마나 드물어지는지 봐요.",legend:SIM,key:"소수의 개수 소수 정리 소수 간격 연속 합성수 골드바흐 추측 끝자리",
    init:()=>({step:0,pn:3,gn:300,an:5,rn:5,gd:3,en:1000,ge:100}),
    enter:S=>{},
    goals:[["소수 개수 세기",0],["소수 사이 간격",1],["어림식 n÷ln n",2],["소수 사막 만들기",3],["큰 소수 찾기",4],["풀리지 않은 추측",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [[100*S.pn+" 이하",cnt(100*S.pn)+"개",1],["소수의 비율","약 "+(100*S.pn/cnt(100*S.pn)).toFixed(1)+"개 중 1개"]];
      if(s===1){ const g=gapsTo(S.gn), m=Math.max(...g.map(x=>x[2])); return [["가장 큰 간격",m,1],["소수",g.length+1+"개"]]; }
      if(s===2){ const n=100*S.an; return [["진짜 개수",cnt(n)+"개"],["n÷ln n",(ap(n)).toFixed(1),1]]; }
      if(s===3){ const n=S.rn; return [["연속 합성수",n+"개",1],["처음 나오는 곳",runFrom(n)]]; }
      if(s===4){ const st=GD[S.gd], c=seq(100,i=>st+i).filter(isP).length; return [["100개 중 소수",c+"개",1],["평균 후보 수","약 "+Math.log(st).toFixed(1)+"개"]]; }
      if(s===5){ const c=ends(S.en); return [["끝자리 1, 3, 7, 9",c.join(" · ")+"개",1],["합",c.reduce((a,b)=>a+b,0)+"개"]]; }
      const p=pairs(S.ge); return [[S.ge+"의 짝",p.length+"가지",1],["처음 짝",p[0].join(" + ")]]; },
    steps:[
      {n:"개수 세기",k:"직접 해보기",h:"100 이하에 25개, 1000 이하에 168개",
       b:"<p>소수를 백 단위 구간마다 세어 봤어요. 100 이하에는 25개, 1000 이하에는 168개예요. 수가 커져도 구간마다 소수가 줄어드는 게 보이나요?</p>",
       c:S=>{ const n=100*S.pn, c=cnt(n); return ctl(range("몇 백까지","pn",S.pn,1,10,1,n,"100","1000"))+"<p>"+n+" 이하 소수는 <b>"+c+"개</b>, 약 "+(n/c).toFixed(1)+"개 중 1개예요.<br>구간별: "+HUN.slice(0,S.pn).join(", ")+"</p>"; },
       r:"작은 수에는 소수가 많이 몰려 있고, 커질수록 듬성듬성해져요.",
       scene:S=>{ const B=chart(HUN,{sp:58,w:44,d:60,unit:5,id:"h",tone:i=>i===S.pn-1?"sun":i<S.pn?"acc":"off"}); return {B,L:[above(B[S.pn-1],HUN[S.pn-1]+"개",{tone:"sun"}),under(B[0],"100 이하",{tone:"mute"}),under(B[9],"901~1000",{tone:"mute"})]}; }},
      {n:"벌어지는 간격",k:"직접 해보기",h:"소수 사이가 점점 넓어져요",
       b:"<p>이웃한 소수 사이의 거리를 <b>간격</b>이라고 해요. 막대 하나가 간격 하나예요. 어디까지 찾느냐에 따라 가장 큰 간격이 달라져요.</p>",
       c:S=>{ const g=gapsTo(S.gn), m=g.reduce((a,x)=>x[2]>a[2]?x:a), avg=(PL.filter(p=>p<=S.gn).at(-1)-2)/g.length; return ctl(range("어디까지","gn",S.gn,100,1000,100,S.gn,"100","1000"))+"<p>가장 큰 간격은 <b>"+m[2]+"</b>("+m[0]+" → "+m[1]+")이고, 평균은 약 "+avg.toFixed(1)+"이에요.</p>"; },
       r:"간격은 들쭉날쭉해요. 평균은 커지지만 2 차이의 쌍둥이 소수도 계속 나와요.",
       scene:S=>{ const g=gapsTo(S.gn), v=g.map(x=>x[2]), m=Math.max(...v), sp=Math.min(24,560/v.length), B=chart(v,{sp,w:sp*.7,d:50,unit:9,id:"g",tone:i=>v[i]===m?"sun":"acc"}), at=v.indexOf(m); return {B,L:[above(B[at],"간격 "+m,{tone:"sun"})]}; }},
      {n:"어림식",k:"직접 해보기",h:"개수는 n ÷ ln n쯤이에요",
       b:"<p>1000 이하의 소수는 대략 6개 중 1개예요. ln n은 n이 커져도 천천히 커지는 수예요(ln 1000 ≈ 6.9). 소수의 개수는 대략 <b>n ÷ ln n</b>이에요.</p>",
       c:S=>{ const n=100*S.an, a=cnt(n), b=ap(n); return ctl(range("n","an",S.an,1,10,1,n,"100","1000"))+"<p>진짜 "+a+"개, "+n+" ÷ "+Math.log(n).toFixed(2)+" ≈ <b>"+b.toFixed(1)+"</b>. 진짜가 "+(a/b).toFixed(2)+"배예요.</p>"; },
       r:"수가 클수록 비율이 1에 가까워져요(소수 정리). 아직은 조금 모자라게 어림해요.",
       scene:S=>{ const k=S.an-1, B=[]; GN.forEach((n,i)=>{ const x=-270+i*58; B.push({id:"ra"+i,x,y:-70,z:0,w:42,d:50,h:Math.max(4,cnt(n)*1.1),tone:i===k?"sun":"acc"},{id:"rb"+i,x,y:10,z:0,w:42,d:50,h:Math.max(4,ap(n)*1.1),tone:i===k?"teal":"steel"}); });
         return {B,L:[above(B[2*k],"진짜 "+cnt(100*S.an),{tone:"sun"}),above(B[2*k+1],"어림 "+ap(100*S.an).toFixed(0),{tone:"mute",dy:-24})],V:[[0,0,220]]}; }},
      {n:"소수 사막",k:"직접 해보기",h:"소수 없는 구간은 얼마든지 길어요",
       b:"<p>(n+1)!은 1부터 n+1까지의 곱이에요. 여기에 2, 3, …, n+1을 더한 수는 차례로 2, 3, …의 배수라서 <b>합성수가 n개 연달아</b> 나와요.</p>",
       c:S=>{ const n=S.rn, f=fact(n+1); return ctl(range("연달아 몇 개?","rn",n,2,6,1,n+"개","2개","6개"))+"<p>"+(n+1)+"! = "+f+"이니까 "+(f+2)+"부터 "+n+"개는 모두 합성수예요.<br>실제로는 "+runFrom(n)+"부터 처음 나와요.</p>"; },
       r:"n을 얼마든지 키울 수 있으니, 소수 없는 구간도 얼마든지 길어져요.",
       scene:S=>{ const n=S.rn, f=fact(n+1), first=runFrom(n), B=[];
         seq(n,i=>{ B.push({id:"a"+i,x:-140+i*70,y:-60,z:0,w:60,d:60,h:18,tone:"acc",top:String(f+2+i),ts:f>999?16:20},{id:"b"+i,x:-140+i*70,y:60,z:0,w:60,d:60,h:18,tone:"sun",top:String(first+i),ts:20}); });
         return {B,L:[{id:"la",x:-210,y:-30,z:0,dy:0,text:"만든 수",tone:"mute"},{id:"lb",x:-210,y:90,z:0,dy:0,text:"처음 나오는 곳",tone:"sun"}],V:[[-250,-100,0],[250,120,0]]}; }},
      {n:"큰 소수 찾기",k:"직접 해보기",h:"자릿수가 커져도 찾을 만해요",
       b:"<p>소수는 드물어도 아주 사라지지는 않아요. 100개씩 모아 소수를 칠해 보세요. 자릿수가 늘수록 듬성하지만 계속 나와요.</p>",
       c:S=>{ const st=GD[S.gd], c=seq(100,i=>st+i).filter(isP).length; return ctl(range("자릿수","gd",S.gd,3,6,1,S.gd+"자리","3자리","6자리"))+"<p>"+st+"부터 100개 중 소수 <b>"+c+"개</b>. 비율은 대략 1 ÷ (2.3 × 자릿수)예요.</p>"; },
       r:"300자리 수는 700번쯤 뽑으면 소수가 나와요. 홀수만 뽑으면 350번쯤이에요.",
       scene:S=>{ const st=GD[S.gd]; return {B:seq(100,i=>{ const p=isP(st+i); return {id:"g"+i,x:(i%10)*36-180,y:Math.floor(i/10)*36-180,z:0,w:32,d:32,h:p?26:5,tone:p?"sun":"",top:p?String((st+i)%100):"",ts:13}; }),L:[{id:"st",x:0,y:250,z:0,dy:0,text:st+"부터 "+(st+99)+"까지",tone:"mute"}]}; }},
      {n:"끝자리",k:"직접 해보기",h:"끝자리는 1, 3, 7, 9가 고르게",
       b:"<p>2와 5로 나누어떨어지는 수는 소수가 될 수 없어요. 그래서 2와 5를 뺀 소수의 끝자리는 1, 3, 7, 9 중 하나예요. 누가 많을까요?</p>",
       c:S=>{ const c=ends(S.en); return ctl(range("어디까지","en",S.en,100,1000,100,S.en,"100","1000"))+"<p>끝자리 1, 3, 7, 9인 소수는 <b>"+c.join(", ")+"개</b>예요. 거의 비슷하게 나뉘어요.</p>"; },
       r:"큰 수로 갈수록 네 끝자리가 거의 같은 몫을 가진다고 증명되어 있어요.",
       scene:S=>{ const c=ends(S.en), B=chart(c,{sp:120,w:80,d:70,unit:5,id:"e",tone:i=>["acc","sun","green","violet"][i]}); return {B,L:[...B.map((b,i)=>above(b,c[i]+"개",{tone:"mute"})),...B.map((b,i)=>under(b,"끝자리 "+END[i],{tone:"mute"}))]}; }},
      {n:"골드바흐",k:"직접 해보기",h:"짝수는 소수 둘의 합일까요?",
       b:"<p>4 = 2 + 2, 6 = 3 + 3, 8 = 3 + 5… 짝수가 <b>소수 두 개의 합</b>이 되는 방법을 찾아봐요. 막대 하나가 합 하나예요.</p>",
       c:S=>{ const p=pairs(S.ge); return ctl(range("짝수","ge",S.ge,4,200,2,S.ge,"4","200"))+"<p>"+S.ge+" = "+p.slice(0,4).map(x=>x.join(" + ")).join(", ")+(p.length>4?" …":"")+"<br>모두 <b>"+p.length+"가지</b>예요.</p>"; },
       r:"아주 큰 수까지 컴퓨터로 확인했지만, 모든 짝수가 그런지는 증명되지 않았어요(골드바흐 추측).",
       scene:S=>{ const e=S.ge, p=pairs(e).slice(0,8), u=300/e, B=[]; p.forEach(([a,b],i)=>{ const y=-150+i*42; B.push({id:"p"+i,x:-150,y,z:0,w:a*u,d:34,h:16,tone:"acc"},{id:"q"+i,x:-150+a*u,y,z:0,w:b*u,d:34,h:16,tone:"sun"}); });
         return {B,L:[{id:"ge",x:0,y:-190,z:0,dy:0,text:e+"을 만드는 짝 "+pairs(e).length+"가지",tone:"mute"}],V:[[-170,-200,0],[170,200,0]]}; }}
    ]};
})();

// ═════════ 수를 쓰는 다른 방법 ═════════
const BASE_=(()=>{
  const DGT="0123456789ABCDEF";
  const toB=(n,b)=>{ if(n===0) return "0"; let s=""; while(n>0){ s=DGT[n%b]+s; n=Math.floor(n/b); } return s; };
  const PM=[347,374,437,473,734,743], WTS=[1,3,9,27], BS=[2,3,10], D6=[3,6,7,8,11,13], XB=[2,3,8,16], LB=[2,3,8,10,16];
  // 저울 맞추기: 자리마다 +1은 반대쪽, −1은 같은 쪽에 추를 올려요.
  const bt=w=>{ let n=w; const d=[]; for(let i=0;i<4;i++){ const r=n%3; if(r===2){ d.push(-1); n=(n+1)/3; } else { d.push(r); n=(n-r)/3; } } return d; };
  const SLOT=[[-34,-28],[34,-28],[-34,28],[34,28]];
  // 1 ÷ d의 나머지 기록
  const longdiv=d=>{ const R=[1], dg=[], pos={1:0}; let cyc=-1, end=false; for(let i=0;i<40;i++){ const x=R.at(-1)*10; dg.push(Math.floor(x/d)); const r=x%d; if(r===0){ R.push(0); end=true; break; } if(pos[r]!==undefined){ cyc=pos[r]; R.push(r); break; } pos[r]=R.length; R.push(r); } return {R,dg,cyc,end}; };
  const ladder=(n,b)=>{ const rows=[]; while(n>0){ rows.push({n,q:Math.floor(n/b),r:n%b}); n=Math.floor(n/b); } return rows; };
  const carries=(n,b)=>{ let c=0; while(n%b===b-1&&c<4){ c++; n=Math.floor(n/b); } return c; };
  const pw=(b,e)=>Math.pow(b,e);
  const pk=(id,cx,cy,r,h,tone,top="",z=0)=>({...CYL,id,x:cx-r,y:cy-r,z,w:r*2,d:r*2,h,tone,top:String(top),ts:Math.max(12,r*.8)});
  return {id:"base",title:"수를 쓰는 다른 방법",sub:"10진법 말고도 2진법, 16진법, 3진법으로 수를 쓸 수 있어요.",legend:SIM,key:"2진법 16진법 3진법 자리값 자리 올림 순환소수 이진수 진법 변환",
    init:()=>({step:0,pm:2,n8:202,w:11,bw:0,bs:2,cn:7,car:0,mv:0,xb:0,xn:100,dv:2,ln:1000}),
    enter:S=>{ S.bw=0; S.mv=0; S.car=0; },
    changed:(S,k)=>{ if(k==="bs"){ S.cn=7; S.car=0; S.mv=0; } },
    acts:{ weigh:S=>{ S.bw=S.bw?0:1; }, plus:S=>{ const b=BS[S.bs], m=pw(b,4); S.car=carries(S.cn,b); S.cn=(S.cn+1)%m; S.mv=1; } },
    goals:[["자리값으로 수 읽기",0],["2진수와 16진수",1],["3진법과 저울",2],["자리 올림",3],["나머지로 자릿수 뽑기",4],["분수가 반복하는 까닭",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const n=PM[S.pm]; return [["값",n,1],["자리값","100 · 10 · 1"]]; }
      if(s===1) return [["10진수",S.n8],["16진수",toB(S.n8,16),1]];
      if(s===2) return [["물건",S.w],["추",S.bw?"양쪽에 올렸어요":"선반에 있어요",1]];
      if(s===3) return [["10진수",S.cn],["방금 올림",S.mv?S.car+"번":"–",1]];
      if(s===4){ const b=XB[S.xb]; return [["10진수",S.xn],[b+"진법",toB(S.xn,b),1]]; }
      if(s===5){ const L=longdiv(D6[S.dv]); return [["분모",D6[S.dv]],["반복되는 길이",L.cyc<0?"없음":L.R.length-1-L.cyc+"자리",1]]; }
      return [["10진법",toB(S.ln,10).length+"자리"],["2진법",toB(S.ln,2).length+"자리",1]]; },
    steps:[
      {n:"자리값",k:"직접 해보기",h:"같은 숫자도 자리가 다르면 값이 달라요",
       b:"<p>10진법은 한 자리가 열 개가 되면 윗자리로 올라가요. 구슬 막대에서 오른쪽부터 <b>1, 10, 100</b>이 한 알의 값이에요.</p>",
       c:S=>{ const n=PM[S.pm], d=String(n).split("").map(Number); return ctl(picks("숫자 3, 4, 7을 놓는 순서","pm",PM,S.pm))+"<p>"+d[0]+" × 100 + "+d[1]+" × 10 + "+d[2]+" × 1 = <b>"+n+"</b><br>숫자는 같아도 자리가 바뀌면 값이 바뀌어요.</p>"; },
       r:"0은 비어 있는 자리를 지켜 줘요. 205에서 0이 없으면 25와 구별되지 않아요.",
       scene:S=>{ const d=String(PM[S.pm]).split("").map(Number), rd=part("number1Rods","rd",0,0,{cols:d,names:["100","10","1"],mx:9,m:"sun"}); return {B:[rd],L:[above(rd,String(PM[S.pm]),{tone:"sun",dy:-20})],V:[[0,0,180]]}; }},
      {n:"2진 · 16진",k:"직접 해보기",h:"켜진 칸의 자리값을 더해요",
       b:"<p><b>2진법</b>은 0과 1만, <b>16진법</b>은 0~9와 A~F를 써요. 아래 칸이 켜지면 1이에요. 칸 네 개를 묶으면 16진수 한 자리가 돼요.</p>",
       c:S=>{ const n=S.n8, on=seq(8,i=>128>>i).filter(v=>n&v); return ctl(range("수","n8",n,0,255,1,n,"0","255"))+"<p>"+n+" = "+(on.join(" + ")||"0")+"<br>2진수 <b>"+toB(n,2).padStart(8,"0")+"</b>, 16진수 <b>"+toB(n,16).padStart(2,"0")+"</b></p>"; },
       r:"컴퓨터는 켜짐과 꺼짐으로 수를 다뤄서 2진수를 써요. 16진수는 긴 0과 1을 짧게 적는 방법이에요.",
       scene:S=>{ const n=S.n8, B=seq(8,i=>{ const v=128>>i, on=n&v; return {id:"bit"+i,x:-200+i*58,y:-70,z:0,w:44,d:44,h:on?28:20,top:on?"1":"0",ts:22,face:String(v),fs:12,tone:on?"sun":""}; });
         [0,1].forEach(j=>B.push({id:"hx"+j,x:-165+j*200,y:30,z:0,w:144,d:48,h:30,top:DGT[(n>>(4-4*j))&15],ts:34,tone:"acc"}));
         return {B,L:[{id:"l2",x:-250,y:-45,z:0,dy:0,text:"2진수",tone:"mute"},{id:"l16",x:-250,y:55,z:0,dy:0,text:"16진수",tone:"mute"}],V:[[-260,-100,0],[200,70,0]]}; }},
      {n:"3진법 저울",k:"직접 해보기",h:"추 네 개로 1~40을 달아요",
       b:"<p>추가 1, 3, 9, 27 네 개뿐인데 저울 양쪽에 올리면 1부터 40까지 달 수 있어요. 3으로 자리가 올라가는 <b>3진법</b>의 힘이에요.</p>",
       c:S=>{ const d=bt(S.w), r=d.map((x,i)=>x>0?WTS[i]:0).filter(Boolean), l=d.map((x,i)=>x<0?WTS[i]:0).filter(Boolean); return ctl(range("물건의 무게","w",S.w,1,40,1,S.w,"1","40")+act("weigh",S.bw?"추 내려놓기":"추 올리기"))+"<p>"+(S.bw?[S.w,...l].join(" + ")+" = "+r.join(" + ")+"<br>양쪽이 같아서 저울이 <b>평평</b>해요.":"추를 올리기 전이에요. 물건 쪽이 무거워 기울어요.")+"</p>"; },
       scene:S=>{ const d=bt(S.w), lean=S.bw?0:1, t=lean*14, top=81, sc=part("number1Scale","sc",0,0,{lean}), cnt={L:0,R:0}, B=[sc];
         B.push({id:"obj",x:-125,y:-15,z:top-t,w:30,d:30,h:34,tone:"sun",top:String(S.w),ts:18});
         WTS.forEach((v,i)=>{ const h=10+i*6; if(S.bw&&d[i]!==0){ const side=d[i]>0?"R":"L", cx=side==="R"?110:-110, sl=SLOT[cnt[side]++]; B.push(pk("w"+v,cx+sl[0],sl[1],14,h,"acc",v,top)); } else B.push(pk("w"+v,-120+i*80,150,14,h,"acc",v,0)); });
         return {B,L:[above(B[1],"물건 "+S.w,{dy:-52,tone:"sun"}),{id:"sh",x:-80,y:150,z:0,dy:34,text:"추 1, 3, 9, 27",tone:"mute"}],V:[[-200,-60,0],[200,190,0]]}; }},
      {n:"자리 올림",k:"직접 해보기",h:"가득 차면 윗자리로 넘겨요",
       b:"<p>한 자리가 가득 차면 0으로 돌아가고 윗자리가 하나 늘어요. 이게 <b>자리 올림</b>이에요. 2진법은 2, 3진법은 3, 10진법은 10이 되면 올려요.</p>",
       c:S=>{ const b=BS[S.bs], str=toB(S.cn,b).padStart(4,"0"); return ctl(picks("몇 진법?","bs",BS.map(x=>x+"진법"),S.bs)+act("plus","1 더하기"))+"<p>"+(S.mv?b+"진법 <b>"+str+"</b> (10진수 "+S.cn+")<br>"+(S.car?"자리 올림이 <b>"+S.car+"번</b> 일어났어요.":"올림 없이 한 자리만 늘었어요."):"단추를 눌러 1씩 더해 보세요. 지금은 <b>"+str+"</b>이에요.")+"</p>"; },
       scene:S=>{ const b=BS[S.bs], d=toB(S.cn,b).padStart(4,"0").split("").map(x=>parseInt(x,16)), rd=part("number1Rods","rd",0,0,{cols:d,names:seq(4,i=>pw(b,3-i)),mx:b-1,m:"sun",hot:S.mv&&S.car<4?3-S.car:-1});
         return {B:[rd],L:[above(rd,S.mv&&S.car?"올림 "+S.car+"번":b+"진법",{tone:S.mv&&S.car?"bad":"mute",dy:-20})],V:[[0,0,180]]}; }},
      {n:"자릿수 뽑기",k:"직접 해보기",h:"나머지를 모으면 자리가 나와요",
       b:"<p>수를 진법 수로 나눈 나머지가 가장 아래 자리예요. 몫을 다시 나누기를 몫이 0이 될 때까지 해서, 나머지를 아래에서 위로 읽어요.</p>",
       c:S=>{ const b=XB[S.xb], n=S.xn; return ctl(picks("몇 진법?","xb",XB.map(x=>x+"진법"),S.xb)+range("수","xn",n,1,255,1,n,"1","255"))+"<p>나머지를 아래에서 위로 읽으면 <b>"+toB(n,b)+"</b>이에요. ("+b+"진법)</p>"; },
       scene:S=>{ const b=XB[S.xb], rows=ladder(S.xn,b), m=rows.length, B=[];
         rows.forEach((r,i)=>{ const y=-(m-1)*25+i*50-22; B.push({id:"dv"+i,x:-250,y,z:0,w:90,d:44,h:14,top:r.n+"÷"+b,ts:18,tone:"acc"},{id:"qq"+i,x:-150,y,z:0,w:80,d:44,h:14,top:"몫 "+r.q,ts:18,tone:""},{id:"rr"+i,x:-60,y,z:0,w:110,d:44,h:14,top:"나머지 "+DGT[r.r],ts:18,tone:i===m-1?"sun":"acc"}); });
         return {B,L:[{id:"rd",x:170,y:0,z:0,dy:0,text:"아래에서 위로 읽어요",tone:"sun"}],V:[[-220,-(m-1)*25-60,0],[150,(m-1)*25+40,0]]}; }},
      {n:"반복하는 소수",k:"직접 해보기",h:"나머지가 돌아오면 반복돼요",
       b:"<p>1 ÷ 7을 계산하면 소수점 아래가 끝나지 않고 반복해요. 나누고 남은 나머지를 보세요. 7보다 작은 수뿐이라 곧 같은 나머지가 또 나와요.</p>",
       c:S=>{ const d=D6[S.dv], L=longdiv(d), pre=L.dg.slice(0,Math.max(0,L.cyc)).join(""), cy=L.dg.slice(Math.max(0,L.cyc)).join(""); return ctl(picks("분모","dv",D6,S.dv))+"<p>1 ÷ "+d+" = 0."+(L.end?L.dg.join("")+" (나머지가 0이라 끝나요)":pre+"<b>"+cy+"</b>"+cy+"…<br>굵은 "+cy.length+"자리가 계속 반복해요.")+"</p>"; },
       r:"나머지는 0부터 분모−1까지뿐이라 길어야 분모−1자리에서 반복해요. 분모가 2와 5뿐이면 끝나요.",
       scene:S=>{ const d=D6[S.dv], L=longdiv(d), m=L.R.length, x0=-(m-1)*36, B=[], A=[];
         L.R.forEach((r,i)=>{ const rep=!L.end&&i===m-1, inC=L.cyc>=0&&i>=L.cyc; B.push({id:"m"+i,x:x0+i*72-30,y:-70,z:0,w:60,d:60,h:rep?12:20,top:String(r),ts:24,tone:rep?"ghost thin":inC?"sun":"acc"}); });
         L.dg.forEach((g,i)=>B.push({id:"g"+i,x:x0+i*72-30,y:30,z:0,w:60,d:60,h:20,top:String(g),ts:28,tone:L.cyc>=0&&i>=L.cyc?"sun":"acc"}));
         if(!L.end&&L.cyc>=0) A.push({id:"cy",from:"m"+(m-1),to:"m"+L.cyc,w:.4});
         return {B,A,L:[{id:"la",x:x0-80,y:-40,z:0,dy:0,text:"나머지",tone:"mute"},{id:"lb",x:x0-80,y:60,z:0,dy:0,text:"소수 아래",tone:"mute"}],V:[[x0-100,-110,0],[-x0+60,100,0]]}; }},
      {n:"자릿수 비교",k:"직접 해보기",h:"진법이 클수록 자리는 짧아져요",
       b:"<p>같은 수도 진법에 따라 자릿수가 달라요. 큰 진법일수록 짧게 쓰지만 외울 숫자가 많아져요. 수를 바꿔 가며 견줘 봐요.</p>",
       c:S=>{ const n=S.ln; return ctl(range("수","ln",n,1,1000,1,n,"1","1000"))+"<p>2진법 "+toB(n,2)+" → "+toB(n,2).length+"자리<br>16진법 "+toB(n,16)+" → "+toB(n,16).length+"자리</p>"; },
       r:"전기가 켜짐과 꺼짐 둘뿐이라 회로는 2진수가 편해요. 2진수를 회로로 계산하는 이야기는 logic 앱에서 이어져요.",
       scene:S=>{ const n=S.ln, B=chart(LB.map(b=>toB(n,b).length),{sp:105,w:70,d:70,unit:17,id:"l",tone:i=>["sun","violet","green","acc","teal"][i]}); return {B,L:[...B.map((b,i)=>above(b,toB(n,LB[i]).length+"자리",{tone:"mute"})),...B.map((b,i)=>under(b,LB[i]+"진법",{tone:"mute"}))]}; }}
    ]};
})();
