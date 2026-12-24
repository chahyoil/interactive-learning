"use strict";
/* ═════════ 1장 회로의 기본 ═════════ */
/* 새 부품 셋. kind로 모양을 골라요.
   circuit1Part  작은 부품: fuse(melt) twoway(to 0|1, flip) ldr(lit 0~1) ntc(warm 0~1) probe(c 색)
   circuit1Home  집 물건: outlet washer strip(n) stand cooker dryer heater soil
   circuit1Sheet 종이: fills [[u,v,너비,높이,색]] lines [[색,굵기,[[u,v],…]]] rings [[u,v,반지름,색]] marks [[글자,u,v,크기,색]] (u,v는 0~1) */
{
  const INK="var(--line-art,#23211d)", circ=(x,y,z,r)=>seq(25,i=>P(x,y+Math.cos(i*Math.PI/12)*r,z+Math.sin(i*Math.PI/12)*r));
  const strip=(x0,x1,y,z,r)=>{ const a=seq(11,i=>Math.PI*1.02-i*Math.PI/10*1.16), q=x=>t=>P(x,y+Math.cos(t)*r,z+Math.sin(t)*r); return [...a.map(q(x0)),...a.map(q(x1)).reverse()]; };
  const poly=(A,c,o="")=>`<polygon points="${pts(A)}" style="fill:${c}" ${o}/>`, tube=(x0,x1,y,z,r,c,e)=>poly(strip(x0,x1,y,z,r),c)+poly(circ(x1,y,z,r),e||c);
  const eF=(x,z,r,Y,c,o="")=>pg(seq(28,i=>[x+Math.cos(i*Math.PI/14)*r,Y,z+Math.sin(i*Math.PI/14)*r]),c,o), leg=a=>line(a,INK,5)+line(a,"#c3ccd6",2.6);
  const PART={
    fuse(w,d,h,o){ const y=d/2, z=h*.5, r=h*.42, a=w*.24, b=w*.76; let s=leg([[0,y,z],[w*.1,y,z]])+tube(w*.08,a,y,z,r,"#c7a24a","#e2c77d")+poly(strip(a,b,y,z,r*.92),o.melt?"rgba(150,120,100,.45)":"rgba(205,228,245,.62)"); const m=w*.5;
      s+=o.melt?line([[a,y,z],[m-w*.09,y,z-3]],"#6b5a4a",3)+line([[m+w*.09,y,z-3],[b,y,z]],"#6b5a4a",3):line([[a,y,z],[b,y,z]],o.warm>.5?"#e5542a":"#7d8b9b",3); return s+tube(b,w*.92,y,z,r,"#c7a24a","#e2c77d")+leg([[w*.92,y,z],[w,y,z]]); },
    twoway(w,d,h,o){ const X=x=>o.flip?w-x:x, z=h*.34, box=(x,y)=>cube(X(x)-w*.06,y-d*.09,z,w*.12,d*.18,h*.2,MAT.sun), t=[d*.22,d*.78][o.to||0]; let s=cube(0,0,0,w,d,z,MAT.navy)+box(w*.8,d*.22)+box(w*.16,d*.5)+box(w*.8,d*.78); const A=[[X(w*.16),d*.5,h*.62],[X(w*.8),t,h*.62]]; s+=line(A,INK,10)+line(A,o.on?"#6fc487":"#c3ccd6",6.5); const [a,b]=P(...A[1]); return s+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="6.5" style="fill:${o.on?"#3b8152":"var(--sun)"}"/>`; },
    ldr(w,d,h,o){ const Y=d*.62, r=w*.42, z=h*.62, k=o.lit||0; let s=leg([[w*.34,d*.5,0],[w*.34,d*.5,z]])+leg([[w*.66,d*.5,0],[w*.66,d*.5,z]])+eF(w/2,z,r,d*.36,"#b9835a")+eF(w/2,z,r,Y,`rgb(${Math.round(150+k*105)},${Math.round(110+k*110)},${Math.round(80+k*60)})`); const A=[]; for(let i=0;i<=6;i++){ const u=i%2?1:-1, q=z-r*.6+i*r*.2, e=Math.sqrt(Math.max(0,r*r*.6-(q-z)**2)); A.push([w/2-u*e*.9,Y,q],[w/2+u*e*.9,Y,q]); } return s+line(A,"#7a2f1c",3); },
    ntc(w,d,h,o){ const [a,b]=P(w/2,d/2,h*.7), k=o.warm||0, r=w*.3; return leg([[w*.4,d*.5,0],[w*.44,d*.5,h*.7]])+leg([[w*.6,d*.5,0],[w*.56,d*.5,h*.7]])+(k>0?glow(w/2,d/2,h*.7,r*1.2,"#ff6b3d",k):"")+`<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*1.15).toFixed(1)}" style="fill:${k>.5?"#c4472a":"#2f3f5c"}"/><path class="i" d="M${(a-r*.45).toFixed(1)} ${(b+r*.3).toFixed(1)}V${(b-r*.2).toFixed(1)}" style="stroke:rgba(255,255,255,.7);stroke-width:3;fill:none"/>`; },
    probe(w,d,h,o){ const x=w/2,y=d/2,c=o.c||"#d1382e",A=[[x,y,h*.24],[x+w*.35,y-d*.75,h]]; return line([[x,y,0],[x,y,h*.26]],INK,6)+line([[x,y,0],[x,y,h*.26]],"#dfe6ee",3)+line(A,INK,15)+line(A,c,11); }
  };
  const HOME={
    outlet(w,d,h){ const m=w/2, z=h/2, r=w*.36; return cube(0,0,0,w,d,h,MAT.white)+eF(m,z,r,d,"#dfe6ee")+eF(m,z,r*.82,d,"#f6f9fc",'class="k"')+eF(m-r*.42,z,r*.15,d,"#2b3340",NOL)+eF(m+r*.42,z,r*.15,d,"#2b3340",NOL)+onF(m-r*.16,z+r*.62,r*.32,r*.3,d,"#c79a3b",'class="k"')+onF(m-r*.16,z-r*.92,r*.32,r*.3,d,"#c79a3b",'class="k"'); },
    washer(w,d,h,o){ const m=w*.5, z=h*.4, r=w*.32; return cube(0,0,0,w,d,h,MAT.white)+onF(w*.06,h*.78,w*.88,h*.16,d,"#cbd8e6",'class="k"')+onF(w*.12,h*.82,w*.3,h*.08,d,"#24304a")+eF(w*.72,h*.86,h*.045,d,"#35445f")+eF(m,z,r,d,"#b7c3d1")+eF(m,z,r*.78,d,"#7fb0d6")+eF(m-r*.2,z+r*.2,r*.25,d,"rgba(255,255,255,.55)",NOL)+(o.st==="bad"?ico("bolt","R",w,d/2,h*.55,46,"var(--bad)",2.6,"#ffd35c"):""); },
    strip(w,d,h,o){ const n=o.n||4, r=d*.34; let s=cube(0,0,0,w,d,h,MAT.white)+cube(w*.03,d*.3,h,w*.06,d*.4,5,o.st==="bad"?MAT.bad:MAT.green); for(let i=0;i<n;i++){ const x=w*(.2+i*.76/n), y=d/2; s+=disc(x,y,h,r,"#d5dee8")+disc(x-r*.42,y,h,r*.15,"#2b3340",NOL)+disc(x+r*.42,y,h,r*.15,"#2b3340",NOL)+line([[x,y-r*.95,h],[x,y-r*.6,h]],"#c79a3b",4)+line([[x,y+r*.6,h],[x,y+r*.95,h]],"#c79a3b",4); } return s; },
    stand(w,d,h,o){ const x=w/2,y=d/2,[a,b]=P(x,y,h*.62),k=w*.5; return cyl(x,y,0,w*.3,6,MAT.navy)+line([[x,y,6],[x,y,h*.7]],INK,6)+line([[x,y,6],[x,y,h*.7]],"#b7c3d1",3)+(o.on?glow(x,y,h*.58,w*.42,"#ffcf4d",.9):"")+`<path d="M${(a-k*.45).toFixed(1)} ${(b-h*.34).toFixed(1)}h${(k*.9).toFixed(1)}L${(a+k).toFixed(1)} ${b.toFixed(1)}q${(-k).toFixed(1)} ${(k*.35).toFixed(1)} ${(-2*k).toFixed(1)} 0Z" style="fill:${o.on?"#ffd97a":"var(--acc-l)"}"/>`; },
    cooker(w,d,h,o){ const x=w/2,y=d/2,r=w*.42,[a,b]=P(x,y,h*.35); return cyl(x,y,0,r,h*.62,MAT.white)+cyl(x,y,h*.62,r,h*.14,MAT.bad)+cyl(x,y,h*.76,r*.7,h*.1,MAT.bad)+cyl(x,y,h*.86,r*.2,h*.08,MAT.steel)+`<circle cx="${(a+4).toFixed(1)}" cy="${(b+r*.68).toFixed(1)}" r="6" style="fill:${o.on?LED.busy:"#93a3b6"}"/>`; },
    dryer(w,d,h,o){ const y=d/2,z=h*.74,r=h*.22; return cube(w*.2,y-6,0,w*.2,12,h*.62,MAT.violet)+tube(w*.05,w*.7,y,z,r,"#8e72c9","#cbb9ee")+tube(w*.7,w*.94,y,z,r*.72,"#35445f",o.on?"#ff8d5c":"#16203a"); },
    heater(w,d,h,o){ let s=cube(0,0,0,w,d,h,MAT.steel)+onF(w*.1,h*.14,w*.8,h*.72,d,"#2b3340",'class="k"'); for(let i=0;i<3;i++) s+=onF(w*.16,h*(.22+i*.22),w*.68,h*.1,d,o.on?"#ff7a3d":"#6b7787"); return s; },
    soil(w,d,h,o){ const x=w/2; let s=cube(0,0,0,w,d,h,["#a9c98a","#a57b4f","#8a643e"]); s+=line([[x,d*.5,h],[x,d*.5,h+26]],INK,8)+line([[x,d*.5,h],[x,d*.5,h+26]],"#d8803c",5); for(let i=0;i<3;i++) s+=line([[x-w*(.26-i*.09),d,h*(.66-i*.2)],[x+w*(.26-i*.09),d,h*(.66-i*.2)]],"#fff",3); return s; }
  };
  Object.assign(ART,{
    circuit1Part:(w,d,h,o)=>PART[o.kind](w,d,h,o), circuit1Home:(w,d,h,o)=>HOME[o.kind](w,d,h,o),
    circuit1Sheet(w,d,h,o){ let s=cube(0,0,0,w,d,h,MAT.white); for(const [u,v,a,b,c] of o.fills||[]) s+=onT(u*w,v*d,a*w,b*d,h,c); for(const [u,v,r,c] of o.rings||[]) s+=disc(u*w,v*d,h,r,"#fff",`stroke-width="3"`).replace("fill:#fff",`fill:#fff;stroke:${c}`); for(const [c,k,a] of o.lines||[]) s+=line(a.map(([u,v])=>[u*w,v*d,h]),c,k); for(const [t,u,v,k,c] of o.marks||[]) s+=word(t,"T",u*w,v*d,h,k,c||"#1c2940"); return s; }
  });
  Object.assign(SIZE,{circuit1Part:[110,40,40],circuit1Home:[90,60,100],circuit1Sheet:[300,220,5]});
}

const LOOP=(()=>{
  // 1장 레슨이 함께 쓰는 도우미: 숫자 읽기, 흐름, 전선 길
  const f2=v=>String(+v.toFixed(2)), sig=v=>String(+v.toPrecision(3)), amp=I=>I>=1?sig(I)+"A":I>=1e-3?sig(I*1e3)+"mA":I>1e-9?sig(I*1e6)+"µA":"0A", ohm=R=>R>=1e6?sig(R/1e6)+"MΩ":R>=1e3?sig(R/1e3)+"kΩ":sig(R)+"Ω", clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  // 전류가 셀수록 빠르게 흘러요. ref에서 4초쯤에 한 바퀴
  const fl=(I,ref=.3,n=5,tone)=>I<ref*.004?null:{n,dur:+clamp(4*ref/I,1.1,18).toFixed(1),tone:tone||"sun"};
  // 전지 +(위)에서 나와 한 바퀴 돌아 −(아래)로 오는 길
  const ring=(x0,x1,y0,y1,top=98,by=(y0+y1)/2)=>[[x0,by,top],[x0,y0,top],[x0,y0,2],[x1,y0,2],[x1,y1,2],[x0,y1,2],[x0,by+30,2]];
  const slit=(a,i,u,v)=>{ const at=t=>a[i].map((k,j)=>k+(a[i+1][j]-k)*t); return [[...a.slice(0,i+1),at(u)],[at(v),...a.slice(i+1)],[at(u),at(v)]]; };
  const cells=(n,x,y,o={})=>seq(n,i=>part("battery","cell"+i,x,y,{z:i*46,w:46,d:46,h:49,...o}));
  const kit={f2,sig,amp,ohm,clamp,fl,ring,slit,cells};

  const V0=3, RB=10, X=190, Y=95, path=ring(-X,X,-Y,Y), bat=(o={})=>part("battery","bat",-X,0,o), lamp=(b,o={})=>part("bulb","lamp",X,0,{b,...o});
  const CUT=["없음","스위치 다음","전구 다음","전구 속"], short=S=>{ const E=3,r=.3,w=.1,k=.05, q=S.sh?1/(1/RB+1/k):RB, I=E/(r+w+q), Ib=I*q/RB; return {I,Ib,heat:I*I*w+(S.sh?(I-Ib)**2*k:0),cell:I*I*r}; };
  const melt=I=>I<=1.5?null:-3*Math.log(1-(1.5/I)**2), sec=t=>t>=1?t.toFixed(1)+"초":(t>=.1?t.toFixed(2):t.toFixed(3))+"초";
  const SYM=[["전지","긴 줄이 +, 짧은 줄이 −예요. 여러 개를 이으면 이 모양을 되풀이해 그려요."],["스위치","다리를 들어 올린 모양이에요. 닫힌 상태는 선을 이어서 그려요."],["저항","톱니 모양이에요. 네모 하나로 그리는 책도 많아요."],["전구","동그라미 안에 ×를 그려요. 빛을 내는 부품이라는 뜻이에요."]];
  const sheet=k=>{ const c=i=>i===k?"#d1382e":"#24304a", w=i=>i===k?5:3, L=[]; const ln=(...a)=>L.push(["#24304a",3,a]);
    ln([.12,.42],[.12,.14],[.38,.14]); ln([.6,.14],[.88,.14],[.88,.38]); ln([.88,.62],[.88,.86],[.68,.86]); ln([.36,.86],[.12,.86],[.12,.55]);
    L.push([c(0),w(0),[[.05,.42],[.19,.42]]],[c(0),w(0)+2,[[.085,.55],[.155,.55]]]);
    L.push([c(1),w(1),[[.38,.14],[.57,.02]]]);
    L.push([c(2),w(2),[[.36,.86],[.39,.79],[.44,.93],[.49,.79],[.54,.93],[.59,.79],[.64,.93],[.68,.86]]]);
    const e=.055, g=.075; L.push([c(3),w(3),[[.88-e,.5-g],[.88+e,.5+g]]],[c(3),w(3),[[.88+e,.5-g],[.88-e,.5+g]]]);
    return {lines:L,rings:[[.88,.5,26,c(3)]],marks:[["+",.05,.34,20,c(0)]]}; };
  return {id:"loop",title:"한 바퀴 돌아야 켜져요",sub:"전지에서 나온 전기가 다시 돌아와야 전구가 켜져요.",legend:SIM,key:"회로 폐회로 옴의 법칙 전력 와트 합선 쇼트 퓨즈 회로도 기호 3로 스위치",kit,
    init:()=>({step:0,on:0,cut:0,n:2,r:10,nb:2,sh:0,i:2,sym:0,dn:0,up:1}), enter:S=>{ S.on=0; S.cut=0; S.sh=0; },
    goals:[["한 바퀴 이어진 길",0],["어디가 끊겨도 멈춤",1],["전압, 저항, 전류의 관계",2],["밝기를 정하는 전력",3],["합선이 위험한 까닭",4],["퓨즈가 막는 법",5],["회로도 읽기",6],["두 곳에서 켜는 불",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["전지",V0+"V",0],["전류",S.on?"300mA":"0A",1]]; if(s===1) return [["끊긴 곳",CUT[S.cut],0],["전류",S.cut?"0A":"300mA",1]]; if(s===2) return [["전압",f2(S.n*1.5)+"V",0],["저항",S.r+"Ω",0],["전류",amp(S.n*1.5/S.r),1]]; if(s===3){ const v=S.nb*1.5; return [["전압",f2(v)+"V",0],["전류",amp(v/RB),0],["전력",f2(v*v/RB)+"W",1]]; }
      if(s===4){ const a=short(S); return [["전지에서 나온 전류",amp(a.I),1],["전선에서 나는 열",f2(a.heat)+"W",a.heat>1?1:0]]; } if(s===5){ const t=melt(S.i); return [["전류",f2(S.i)+"A",0],["끊어지기까지",t===null?"안 끊어져요":sec(t),1]]; } if(s===6) return [["기호",SYM[S.sym][0],1]]; const on=S.dn===S.up; return [["전구",on?"켜짐":"꺼짐",1]]; },
    steps:[
      {n:"한 바퀴",k:"직접 해보기",h:"스위치를 닫아 길을 이어 봐요",
       b:`<p>놀이공원의 물길처럼, 전기도 <b>한 바퀴 돌아올 길</b>이 있어야 흘러요. 이렇게 이어진 길을 <b>회로</b>라고 해요.</p>`,
       c:S=>ctl(picks("스위치","on",["열기","닫기"],S.on))+`<p>${S.on?"길이 한 바퀴 이어졌어요. 전지의 +에서 나온 전류가 전구를 지나 −로 돌아와요.":"스위치 다리가 들려 있어요. 길이 한 군데 끊겨서 전구가 꺼져 있어요."}</p>`,
       r:`노란 짐은 전류의 방향을 나타내요. 전선 속 전자는 이와 반대로, −에서 +쪽으로 움직여요.`,
       scene:S=>{ const a=bat(), s=part("sw","sw",0,-Y,{on:S.on,hit:["on",1-S.on]}), l=lamp(S.on); return {B:[a,s,l],W:[{p:path,tone:"road",flow:S.on?fl(.3):null}],L:[under(a,"전지 3V"),above(s,S.on?"닫힘":"열림",{tone:S.on?"ok":"mute"}),under(l,"전구"),{id:"bk",x:0,y:Y,z:0,dy:26,text:"돌아오는 길",tone:"mute"}]}; }},
      {n:"끊긴 곳",k:"직접 해보기",h:"어디를 끊어야 불이 꺼질까요?",
       b:`<p>전구를 지난 <b>뒤쪽</b> 길을 끊으면 어떨까요? 이미 전구를 지나왔으니 괜찮을까요?</p>`,
       c:S=>ctl(picks("끊을 곳","cut",CUT,S.cut))+`<p>${["지금은 길이 모두 이어져 있어요. 한 곳을 끊어 보세요.","전구 앞이 끊겨서 전류가 멈췄어요.","전구 <b>뒤</b>가 끊겨도 꺼져요. 줄줄이 붙은 기차처럼, 한 칸이 막히면 모두 멈춰요.","필라멘트가 끊어지면 전구 안에서 길이 끊겨요. 다 쓴 전구가 이런 상태예요."][S.cut]}</p>`,
       r:`한 줄로 이은 회로에서는 어디서 재도 전류가 같아요. 그래서 스위치를 전구 앞에 둬도, 뒤에 둬도 꺼져요.`,
       scene:S=>{ const a=bat(), on=!S.cut, l=lamp(on?1:0,S.cut===3?{broken:1}:{}), s=part("sw","sw",-100,-Y,{on:1}); const W=S.cut===1?slit(path,2,.5,.64):S.cut===2?slit(path,4,.42,.58):null, m=W&&W[2]; return {B:[a,s,l],W:W?[{p:W[0],tone:"road"},{p:W[1],tone:"road"},{p:m,tone:"cut"}]:[{p:path,tone:"road",flow:on?fl(.3):null}],L:[under(a,"전지 3V"),under(l,on?"켜짐":"꺼짐",{tone:on?"sun":"mute"}),...(W?[{id:"cut",x:(m[0][0]+m[1][0])/2,y:m[0][1],z:0,dy:S.cut===1?-28:28,text:"끊김",tone:"bad"}]:S.cut===3?[above(l,"필라멘트 끊김",{tone:"bad"})]:[])]}; }},
      {n:"옴의 법칙",k:"직접 해보기",h:"밀고 막는 힘이 전류를 정해요",
       b:`<p>전지는 물을 미는 펌프, 저항은 좁은 관이에요. <b>전류 = 전압 ÷ 저항</b>, 이 약속이 <b>옴의 법칙</b>이에요.</p>`,
       c:S=>ctl(range("1.5V 전지","n",S.n,1,4,1,S.n+"개","1개","4개")+range("저항","r",S.r,5,60,5,S.r+"Ω","잘 흐름","막음"))+`<p>${f2(S.n*1.5)}V ÷ ${S.r}Ω = <b>${amp(S.n*1.5/S.r)}</b></p>`,
       r:`금속선은 온도가 그대로면 이 식에 잘 맞아요. LED처럼 이 식을 따르지 않는 부품도 많아요.`,
       scene:S=>{ const v=S.n*1.5, I=v/S.r, C=cells(S.n,-X,0), r=part("resistor","res",0,-Y,{w:170,d:46,h:46,bands:["갈색","검정","검정","금색"].map((b,i)=>i===0?(["검정","갈색","빨강","주황","노랑","초록","파랑"][Math.floor(S.r/10)]):i===1?(S.r%10?"초록":"검정"):i===2?"검정":b),hot:I>.7}), m=part("meter","mt",40,Y,{text:amp(I),fs:17,dial:.75}); return {B:[...C,r,m],W:[{p:ring(-X,X,-Y,Y,S.n*46+3),tone:"road",flow:fl(I,.3)}],L:[under(C[0],`전지 ${f2(v)}V`),above(r,S.r+"Ω",{tone:"sun"}),under(m,"전류계")],V:[[-X,0,200]]}; }},
      {n:"밝기",k:"직접 해보기",h:"전압이 두 배면 네 배 세져요",
       b:`<p>전구의 밝기는 1초에 쓰는 에너지가 정해요. 이걸 <b>전력</b>이라고 하고, 전압 × 전류로 구해요. 이 전구는 <b>6V용</b>이에요.</p>`,
       c:S=>{ const v=S.nb*1.5; return ctl(range("1.5V 전지","nb",S.nb,1,5,1,S.nb+"개","1개","5개"))+`<p>${f2(v)}V × ${amp(v/RB)} = <b>${f2(v*v/RB)}W</b>. ${v>6?"정해진 전압을 넘겼어요. 눈부시지만 금방 끊어질 수 있어요.":v===6?"딱 알맞은 전압이에요.":"전압이 커지면 전류도 같이 커져서, 전력은 더 가파르게 늘어요."}</p>`; },
       r:`전구를 늘 10Ω으로 보고 계산했어요. 진짜 필라멘트는 뜨거워지면 저항이 커져서, 전력이 조금 덜 늘어요.`,
       scene:S=>{ const v=S.nb*1.5, x=-250, C=cells(S.nb,x,40), l=part("bulb","lamp",-60,40,{w:92,d:92,h:156,b:v*v/RB/3.6}), B=chart(seq(5,i=>((i+1)*1.5)**2/RB),{x:80,y:40,sp:56,w:42,d:50,unit:26,id:"pw",tone:i=>i===S.nb-1?(v>6?"bad":"sun"):"steel"}); return {B:[...C,l,...B],W:[{p:ring(x,-60,-50,130,S.nb*46+3,40),tone:"road",flow:fl(v/RB,.4,4)}],L:[under(C[0],f2(v)+"V"),under(l,"6V용 전구"),above(B[S.nb-1],f2(v*v/RB)+"W",{tone:v>6?"bad":"sun"}),{id:"ax",x:140,y:110,z:0,dy:20,text:"전지 1개부터 5개까지",tone:"mute"}],V:[[x,40,240],[304,40,160]]}; }},
      {n:"합선",k:"직접 해보기",h:"지름길이 생기면 왜 위험할까요?",
       b:`<p>전류는 막힘이 적은 길로 많이 흘러요. 전지 양끝이 전선으로 바로 이어지는 걸 <b>합선</b>이라고 해요.</p>`,
       c:S=>{ const a=short(S); return ctl(picks("길","sh",["전구로만","지름길 생김"],S.sh))+`<p>${S.sh?`막는 것이 거의 없어서 <b>${amp(a.I)}</b>나 쏟아져요. 전구는 꺼지다시피 하고, 전지와 전선이 뜨거워져요.`:`전구가 막아 주니 ${amp(a.I)}만 흘러요. 전선에서 나는 열은 아주 적어요.`}</p>`; },
       r:`건전지도 합선하면 델 만큼 뜨거워져요. 리튬 전지나 집 전기는 불이 날 수 있어요. 일부러 해 보면 안 돼요.`,
       scene:S=>{ const q=short(S), a=bat({m:S.sh?"bad":"navy"}), l=lamp(q.Ib*q.Ib*RB/.9), x=20; const W=S.sh?[{p:[[-X,0,98],[-X,-Y,98],[-X,-Y,2],[x,-Y,2],[x,Y,2],[-X,Y,2],[-X,30,2]],tone:"bad thick",flow:fl(q.I,.6,7,"bad")},{p:[[x+6,-Y,2],[X,-Y,2],[X,Y,2],[x+6,Y,2]],tone:"road"}]:[{p:path,tone:"road",flow:fl(q.I)}]; return {B:[a,l],W,L:[under(a,S.sh?"전지도 뜨거워요":"전지",{tone:S.sh?"bad":"mute"}),under(l,S.sh?"거의 꺼짐":"켜짐",{tone:S.sh?"mute":"sun"}),...(S.sh?[{id:"sh",x,y:0,z:0,dy:0,text:"지름길 "+amp(q.I-q.Ib),tone:"bad"}]:[])],V:[[0,Y+30,0]]}; }},
      {n:"퓨즈",k:"직접 해보기",h:"먼저 끊어져서 나머지를 지켜요",
       b:`<p><b>퓨즈</b>는 일부러 약하게 만든 가는 줄이에요. 전류가 지나치면 저 혼자 녹아서 길을 끊어요. 이 퓨즈는 <b>1A용</b>이에요.</p>`,
       c:S=>{ const t=melt(S.i); return ctl(range("전류","i",S.i,.5,10,.5,f2(S.i)+"A","0.5A","10A"))+`<p>${t===null?(S.i<=1?"정해진 만큼이라 끄떡없어요.":"조금 넘은 정도로는 바로 끊어지지 않아요. 열이 생기는 만큼 식어서 버텨요."):`<b>${sec(t)}</b> 만에 녹아 끊어져요. ${S.i>=5?"전선이 뜨거워지기 전이에요.":"전류가 클수록 더 빨리 끊어져요."}`}</p>`; },
       r:`퓨즈마다 끊어지는 빠르기가 달라요. 집의 차단기는 녹는 대신 스위치가 내려가서 다시 쓸 수 있어요. 자꾸 내려가면 까닭부터 찾아요.`,
       scene:S=>{ const t=melt(S.i), f=part("circuit1Part","fuse",0,30,{kind:"fuse",w:250,d:76,h:76,melt:t!==null?1:0,warm:S.i>1?1:0}), a=part("battery","bat",-230,30), l=part("motor","mo",230,30,{off:t!==null?1:0,rot:S.i*.6}), c=part("clock","ck",0,-150,{w:90,d:90,h:104,t:t===null?0:clamp(t/3)}); return {B:[a,f,l,c],W:[{p:[[-190,30,2],[-125,30,2]],tone:"road",flow:t===null?fl(S.i,1,1):null},{p:[[125,30,2],[185,30,2]],tone:"road",flow:t===null?fl(S.i,1,1):null}],L:[under(f,t===null?"이어져 있음":"녹아서 끊김",{tone:t===null?"ok":"bad"}),above(c,t===null?"끊어지지 않음":sec(t),{tone:t===null?"mute":"bad"}),under(a,"전원"),under(l,"기계")]}; }},
      {n:"회로도",k:"직접 해보기",h:"그림 대신 약속한 기호로 그려요",legend:"종이 위의 빨간 기호가 고른 부품이에요.",
       b:`<p>지하철 노선도처럼, 실제 모양은 빼고 <b>무엇이 무엇과 이어지는지</b>만 그린 그림이 <b>회로도</b>예요. 전선은 곧은 줄로 그려요.</p>`,
       c:S=>ctl(picks("부품을 골라요","sym",SYM.map(a=>a[0]),S.sym))+`<p>${SYM[S.sym][1]}</p>`,
       r:`두 줄이 만나는 곳에 검은 점이 있으면 이어진 것이고, 점 없이 엇갈리면 그냥 지나치는 거예요.`,
       scene:S=>{ const p=part("circuit1Sheet","sheet",-90,20,{w:360,d:250,h:6,...sheet(S.sym)}), o=[()=>part("battery","bat",220,-20,{w:76,d:76,h:130}),()=>part("sw","sw",220,-20,{w:150,d:72,h:80,on:0}),()=>part("resistor","res",220,-20,{w:180,d:54,h:54,bands:["갈색","검정","검정","금색"]}),()=>part("bulb","lamp",220,-20,{w:96,d:96,h:156,b:.8})][S.sym](); return {B:[p,o],L:[{id:"o",x:220,y:-20,z:0,dy:74,text:"진짜 "+SYM[S.sym][0],tone:"sun"},{id:"sh",x:-90,y:145,z:0,dy:26,text:"회로도",tone:"mute"}],V:[[220,-20,170]]}; }},
      {n:"계단 전등",k:"직접 해보기",h:"아래층에서 켜고 위층에서 꺼요",
       b:`<p>계단 전등은 스위치가 두 개예요. 두 스위치 사이에 <b>길이 두 줄</b> 있고, 스위치는 둘 중 한 줄을 골라요.</p>`,
       c:S=>ctl(picks("아래층 스위치","dn",["윗줄","아랫줄"],S.dn)+GAP+picks("위층 스위치","up",["윗줄","아랫줄"],S.up))+`<p>${S.dn===S.up?"둘이 <b>같은 줄</b>을 골라서 길이 이어졌어요.":"서로 다른 줄을 골라서 길이 끊겼어요."} 어느 쪽이든 하나만 바꾸면 켜짐과 꺼짐이 뒤집혀요.</p>`,
       r:`이런 스위치를 ‘3로’ 스위치라고 해요. 이어지는 자리가 세 군데라서 붙은 이름이에요.`,
       scene:S=>{ const on=S.dn===S.up, yy=[-107,-23], y0=-65, a=part("battery","bat",-230,110), l=part("bulb","lamp",230,110,{b:on?1:0}), s1=part("circuit1Part","s1",-120,y0,{kind:"twoway",w:120,d:150,h:46,to:S.dn,on,hit:["dn",1-S.dn]}), s2=part("circuit1Part","s2",120,y0,{kind:"twoway",w:120,d:150,h:46,to:S.up,on,flip:1,hit:["up",1-S.up]}); const go=[[-230,110,98],[-230,y0,98],[-230,y0,2],[-170,y0,2]], back=[[170,y0,2],[230,y0,2],[230,110,2],[-196,110,2]], f=on?fl(.3,.3,2):null; return {B:[a,s1,s2,l],W:[{p:go,tone:"road",flow:f},{p:back,tone:"road",flow:on?fl(.3,.3,4):null},...yy.map((y,i)=>({p:[[-60,y,2],[60,y,2]],tone:"road",flow:on&&S.dn===i?{n:1,dur:1.2,tone:"sun"}:null}))],L:[under(a,"전지"),above(s1,"아래층"),above(s2,"위층"),under(l,on?"켜짐":"꺼짐",{tone:on?"sun":"mute"})]}; }}
    ]};
})();

const RESIST=(()=>{
  const {f2,sig,amp,ohm,clamp,fl}=LOOP.kit, COL=["검정","갈색","빨강","주황","노랑","초록","파랑","보라","회색","흰색"], HEX=["#1f1f1f","#7a4a24","#d1382e","#ef8a2b","#f2cf3a","#3f9a55","#2f67c4","#7a4fb0","#8b8f94","#ffffff"];
  // 두 자리 값과 0의 개수로 띠 색 고르기
  const bandOf=(R,last="금색")=>{ const e=Math.floor(Math.log10(R)+1e-9)-1, m=Math.round(R/10**e); return [COL[Math.floor(m/10)],COL[m%10],COL[e]||"검정",last]; };
  const TOL=[["금색",5],["갈색",1],["은색",10]], N=400, factory=memo(t=>{ const r=rng(7+t), a=Array(13).fill(0); for(let i=0;i<N;i++){ let e; do{ e=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())*t/3; }while(Math.abs(e)>t); a[Math.round(e/2)+6]++; } return a; });
  const E12=[10,12,15,18,22,27,33,39,47,56,68,82], near=w=>[...E12.map(v=>v*10),1000].reduce((a,b)=>Math.abs(Math.log(b/w))<Math.abs(Math.log(a/w))?b:a);
  const SZ=[["1/4W",.25,130,34],["1/2W",.5,170,46],["1W",1,220,60]], heat=S=>{ const [,Pr]=SZ[S.sz], P=S.v*S.v/100; return {P,Pr,T:25+P*85/Pr}; };
  const E=9, out=S=>E*S.r2/(S.r1+S.r2);
  const LOAD=[["없음",Infinity],["센서 칩",1e5],["꼬마전구",100],["모터",20]], sag=k=>{ const R=LOAD[k][1], q=R===Infinity?1000:1000*R/(1000+R), v=E*q/(1000+q); return {v,I:R===Infinity?0:v/R,q}; };
  const lux=k=>Math.round(10**(k*.4)), rL=k=>1e4*(10**(k*.4)/10)**-.7, rT=k=>1e4*Math.exp(3950*(1/(k*10+273.15)-1/298.15)), sens=S=>S.kd?rT(S.lv):rL(S.lv);
  // 전지 하나와 저항 둘로 만든 전압 나누기 판
  const divider=(b1,b2,l1,l2)=>{ const X=-230, a=part("battery","bat",X,0), r1=part("resistor","r1",-60,-100,{bands:b1}), r2=part("resistor","r2",-60,100,{bands:b2}); return {B:[a,r1,r2],L:[under(a,"9V"),above(r1,l1,{tone:"mute"}),under(r2,l2)],main:{p:[[X,0,98],[X,-100,98],[X,-100,2],[100,-100,2],[100,100,2],[X,100,2],[X,30,2]],tone:"road"},tap:[[100,0,2],[200,0,2]],ret:[[230,40,2],[230,165,2],[-175,165,2],[-175,104,2]]}; };
  return {id:"resistor",title:"저항 고르기",sub:"색띠를 읽고, 견디는 힘을 따지고, 전압을 나눠 써요.",legend:SIM,key:"저항 색띠 색 코드 허용 오차 E12 정격 전력 와트 전압 분배 분압 부하 가변 저항 CdS 서미스터",
    init:()=>({step:0,c1:4,c2:7,c3:2,tol:0,want:350,sz:0,v:4,r1:4,r2:5,ld:0,t:50,kd:0,lv:5}),
    goals:[["색띠로 값 읽기",0],["허용 오차",1],["파는 값에서 고르기",2],["견디는 전력",3],["전압 나누기",4],["부하가 달리면",5],["돌려서 바꾸는 저항",6],["빛과 온도로 바뀌는 저항",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["저항",ohm((S.c1*10+S.c2)*10**S.c3),1]]; if(s===1){ const t=TOL[S.tol][1]; return [["적힌 값","1,000Ω",0],["실제 값",`${num(1000-10*t)}~${num(1000+10*t)}Ω`,1]]; } if(s===2){ const v=near(S.want); return [["계산한 값",S.want+"Ω",0],["고른 값",num(v)+"Ω",1],["차이",(Math.abs(v/S.want-1)*100).toFixed(1)+"%",0]]; }
      if(s===3){ const h=heat(S); return [["열로 바뀌는 전력",f2(h.P)+"W",0],["온도",h.T>155?"155°C 넘음":"약 "+Math.round(h.T)+"°C",1]]; } if(s===4) return [["전류",amp(E/(S.r1+S.r2)/1e3),0],["나온 전압",f2(out(S))+"V",1]]; if(s===5) return [["아무것도 없을 때","4.5V",0],["지금",f2(sag(S.ld).v)+"V",1]]; if(s===6) return [["돌린 만큼",S.t+"%",0],["나온 전압",f2(S.t*.05)+"V",1]];
      return [[S.kd?"온도":"밝기",S.kd?S.lv*10+"°C":num(lux(S.lv))+"럭스",0],["저항",ohm(+sens(S).toPrecision(2)),1]]; },
    steps:[
      {n:"색띠",k:"직접 해보기",h:"색으로 적은 숫자를 읽어요",legend:"아래 표가 색과 숫자의 약속이에요.",
       b:`<p>저항은 너무 작아서 숫자 대신 <b>색띠</b>를 둘러요. 앞의 두 띠는 숫자, 셋째 띠는 뒤에 붙는 <b>0의 개수</b>예요.</p>`,
       c:S=>ctl(range("첫째 띠","c1",S.c1,1,9,1,COL[S.c1]+" "+S.c1,"갈색 1","흰색 9")+range("둘째 띠","c2",S.c2,0,9,1,COL[S.c2]+" "+S.c2,"검정 0","흰색 9")+range("셋째 띠","c3",S.c3,0,5,1,COL[S.c3]+" 0이 "+S.c3+"개","검정","초록"))+`<p>${S.c1}${S.c2} 뒤에 0을 ${S.c3}개 붙여 <b>${num((S.c1*10+S.c2)*10**S.c3)}Ω</b></p>`,
       scene:S=>{ const r=part("resistor","res",0,-50,{w:360,d:110,h:110,bands:[COL[S.c1],COL[S.c2],COL[S.c3],"금색"]}), use=[S.c1,S.c2,S.c3], p=part("circuit1Sheet","key",0,130,{w:440,d:74,h:5,fills:HEX.map((c,i)=>[.02+i*.097,.12,.085,.46,c]),lines:HEX.map((_,i)=>[use.includes(i)?"#d1382e":"#8391a3",use.includes(i)?4:1.2,[[.02+i*.097,.12],[.105+i*.097,.12],[.105+i*.097,.58],[.02+i*.097,.58],[.02+i*.097,.12]]]),marks:HEX.map((_,i)=>[String(i),.062+i*.097,.8,19])}); return {B:[r,p],L:[above(r,ohm((S.c1*10+S.c2)*10**S.c3),{tone:"sun"}),{id:"gold",x:120,y:-50,z:0,dy:52,text:"금색은 오차",tone:"mute"}]}; }},
      {n:"오차",k:"직접 해보기",h:"적힌 값과 꼭 같지는 않아요",
       b:`<p>붕어빵 무게가 조금씩 다르듯, 저항도 만들 때마다 값이 조금 달라요. 마지막 띠가 <b>허용 오차</b>, 벗어날 수 있는 만큼이에요.</p>`,
       c:S=>{ const t=TOL[S.tol][1]; return ctl(picks("마지막 띠","tol",TOL.map(([c,v])=>`${c} ±${v}%`),S.tol))+`<p>1kΩ짜리 ${N}개를 재어 본 모형이에요. 모두 <b>${num(1000-10*t)}Ω에서 ${num(1000+10*t)}Ω</b> 사이에 있어요.</p>`; },
       r:`대부분의 회로는 5%면 넉넉해요. 센서나 저울처럼 정확해야 하는 곳에 1%짜리를 써요.`,
       scene:S=>{ const a=factory(TOL[S.tol][1]), mx=Math.max(...a), B=chart(a,{x:-216,y:40,sp:36,w:28,d:44,unit:Math.min(.45,170/mx),id:"hs",min:2,tone:i=>a[i]?(i===6?"sun":"acc"):"steel"}), r=part("resistor","res",0,-130,{bands:["갈색","검정","빨강",TOL[S.tol][0]]}); return {B:[...B,r],L:[above(r,"1kΩ ±"+TOL[S.tol][1]+"%"),{id:"m",x:0,y:62,z:0,dy:34,text:"1,000Ω",tone:"mute"},{id:"lo",x:-216,y:62,z:0,dy:34,text:"-12%",tone:"mute"},{id:"hi",x:216,y:62,z:0,dy:34,text:"+12%",tone:"mute"}],V:[[0,40,190]]}; }},
      {n:"파는 값",k:"직접 해보기",h:"계산한 값과 똑같은 건 없어요",
       b:`<p>가게 서랍에는 정해진 값만 있어요. 10부터 82까지 <b>열두 값</b>을 두고, 10배, 100배로 되풀이해요. 가장 가까운 것을 골라 봐요.</p>`,
       c:S=>{ const v=near(S.want), d=Math.abs(v/S.want-1)*100; return ctl(range("계산해서 나온 값","want",S.want,100,1000,10,S.want+"Ω","100Ω","1,000Ω"))+`<p>${d<.05?"마침 똑같은 값이 있어요.":`<b>${num(v)}Ω</b>짜리를 꺼내요. 차이는 ${d.toFixed(1)}%예요. 5% 오차 저항이라면 비슷한 크기라 대개 괜찮아요.`}</p>`; },
       r:`이 묶음을 E12라고 해요. 옆 값과 약 1.2배씩 벌어져서, 10% 오차로도 빈틈이 거의 없어요. 더 촘촘한 E24도 있어요.`,
       scene:S=>{ const v=near(S.want), k=v===1000?0:E12.indexOf(Math.round(v/10)), w=part("drawers","dr",-90,-30,{w:240,d:100,h:170,r:3,c:4,open:k}), r=part("resistor","res",140,90,{w:210,d:60,h:60,bands:bandOf(v)}); return {B:[w,r],L:[above(w,"서랍 열두 칸",{tone:"mute"}),above(r,num(v)+"Ω",{tone:"sun"}),under(r,"꺼낸 저항")]}; }},
      {n:"뜨거움",k:"직접 해보기",h:"작은 저항은 쉽게 뜨거워져요",
       b:`<p>저항은 막은 만큼 <b>열</b>을 내요. 몸집이 클수록 열을 잘 내보내서 더 견뎌요. 100Ω 저항에 전압을 걸어 봐요.</p>`,
       c:S=>{ const h=heat(S), k=h.T>155?3:h.P>h.Pr?2:h.P>h.Pr/2?1:0; return ctl(picks("견디는 전력","sz",SZ.map(a=>a[0]),S.sz)+GAP+range("전압","v",S.v,1,12,1,S.v+"V","1V","12V"))+`<p>${S.v}V × ${amp(S.v/100)} = <b>${f2(h.P)}W</b>. ${["넉넉해요.","정해진 안쪽이지만 꽤 따뜻해요. 여유를 더 두면 좋아요.","정해진 전력을 넘었어요. 더 큰 저항으로 바꿔요.","견디는 온도를 넘어서 <b>타 버릴 수 있어요.</b>"][k]}</p>`; },
       r:`정해진 전력의 절반쯤만 쓰는 게 좋은 습관이에요. 온도는 25°C 방에서 흔한 저항을 기준으로 한 어림값이에요.`,
       scene:S=>{ const h=heat(S), [n,,w,d]=SZ[S.sz], r=part("resistor","res",-70,20,{w:w*1.5,d:d*1.5,h:d*1.5,bands:["갈색","검정","갈색","금색"],hot:h.T>70,c:h.T>155?"#8a5a3c":h.T>110?"#dda06c":"#e3c493"}), T=Math.min(h.T,185), g=part("bar","tm",190,-30,{w:52,d:52,h:T*1.05,m:h.T>155?"bad":h.T>110?"sun":"acc",grow:1}), a=part("knob","kn",-260,20,{w:80,d:80,h:62,t:S.v/12}); return {B:[a,r,g],W:[{p:[[-215,20,2],[-70-w*.75,20,2]],tone:"road"}],L:[under(a,`전원 ${S.v}V`),under(r,n+"짜리"),above(g,h.T>155?"155°C 넘음":`약 ${Math.round(h.T)}°C`,{tone:h.T>155?"bad":"sun"}),under(g,"온도")],V:[[190,-30,215]]}; }},
      {n:"전압 나누기",k:"직접 해보기",h:"저항 둘이면 전압을 덜어 써요",
       b:`<p>9V 전지로 더 낮은 전압을 만들어요. 저항 둘을 한 줄로 이으면 전압이 <b>저항 크기대로</b> 나뉘어요. 가운데에서 꺼내면 돼요.</p>`,
       c:S=>ctl(range("위쪽 저항","r1",S.r1,1,10,1,S.r1+"kΩ","1kΩ","10kΩ")+range("아래쪽 저항","r2",S.r2,1,10,1,S.r2+"kΩ","1kΩ","10kΩ"))+`<p>9V × ${S.r2} ÷ (${S.r1} + ${S.r2}) = <b>${f2(out(S))}V</b></p>`,
       r:`이 방법을 전압 분배라고 해요. 비율이 같으면 나오는 전압도 같아요. 1kΩ과 1kΩ, 10kΩ과 10kΩ 모두 절반이에요.`,
       scene:S=>{ const g=divider(bandOf(S.r1*1e3),bandOf(S.r2*1e3),`위쪽 ${S.r1}kΩ`,`아래쪽 ${S.r2}kΩ`), m=part("meter","mt",245,0,{text:f2(out(S))+"V",fs:18,dial:.25}); return {B:[...g.B,m],W:[{...g.main,flow:fl(E/(S.r1+S.r2),1,4)},{p:g.tap,tone:"acc"},{p:g.ret,tone:"acc"}],L:[...g.L,{id:"tp",x:100,y:0,z:0,dy:-24,text:"꺼내는 곳",tone:"sun"}]}; }},
      {n:"내려앉음",k:"직접 해보기",h:"무엇을 달면 전압이 달라져요",
       b:`<p>1kΩ 둘로 9V를 반으로 나눴어요. 이제 꺼낸 곳에 무언가를 달아 봐요. 전기를 쓰는 물건을 <b>부하</b>라고 해요.</p>`,
       c:S=>{ const q=sag(S.ld); return ctl(picks("무엇을 달까요?","ld",LOAD.map(a=>a[0]),S.ld))+`<p>${["아무것도 안 달면 딱 절반, 4.5V예요.",`${f2(q.v)}V예요. 센서 칩은 전류를 거의 안 써서 <b>그대로예요.</b>`,`${f2(q.v)}V로 뚝 떨어졌어요. 아래쪽에 길이 하나 더 생겨서, 막는 힘이 ${Math.round(q.q)}Ω으로 줄었어요.`,`${f2(q.v)}V뿐이라 모터가 꿈쩍도 안 해요. 위쪽 1kΩ이 전류를 다 막고 있어요.`][S.ld]}</p>`; },
       r:`그래서 전압 나누기는 신호를 만들 때 써요. 모터처럼 힘을 쓰는 부품에는 전압을 지켜 주는 전원 회로를 따로 써요.`,
       scene:S=>{ const q=sag(S.ld), g=divider(bandOf(1e3),bandOf(1e3),"1kΩ","1kΩ"), b=[null,()=>part("ic","ld1",265,0,{w:120,d:74,h:36,text:"센서",fs:22}),()=>part("bulb","ld2",245,0,{b:q.v**2/100/.5}),()=>part("motor","ld3",250,0,{off:1})][S.ld]?.(); return {B:[...g.B,...(b?[b]:[])],W:[{...g.main,flow:fl(E/(1000+q.q),.0045,4)},{p:g.tap,tone:"road",flow:S.ld>1?fl(q.I,.006,1):null},{p:g.ret,tone:"road",flow:S.ld>1?fl(q.I,.006,3):null}],L:[...g.L,{id:"tp",x:100,y:0,z:0,dy:-24,text:f2(q.v)+"V",tone:S.ld>1?"bad":"ok"},...(b?[above(b,LOAD[S.ld][0]+" "+ohm(LOAD[S.ld][1]),{tone:"mute",dy:S.ld===1?-50:-26})]:[])],V:[[245,0,110],[310,0,0]]}; }},
      {n:"손잡이",k:"직접 해보기",h:"돌리면 나누는 자리가 옮겨 가요",
       b:`<p>소리 손잡이 속에는 둥근 저항이 있어요. 가운데 팔이 그 위를 미끄러지며 <b>꺼내는 자리</b>를 바꿔요. 이게 <b>가변 저항</b>이에요.</p>`,
       c:S=>ctl(range("손잡이","t",S.t,0,100,5,S.t+"%","끝까지 왼쪽","끝까지 오른쪽"))+`<p>10kΩ이 ${f2(10-S.t*.1)}kΩ과 ${f2(S.t*.1)}kΩ으로 갈라져서, 5V 가운데 <b>${f2(S.t*.05)}V</b>가 나와요. ${S.t===0?"소리가 나지 않아요.":S.t===100?"가장 큰 소리예요.":""}</p>`,
       r:`귀는 소리 크기를 비율로 느껴요. 그래서 소리 손잡이에는 처음엔 천천히, 나중엔 빨리 변하는 저항을 많이 써요.`,
       scene:S=>{ const at=u=>{ const a=(u*270-225)*Math.PI/180; return [.5+Math.cos(a)*.36,.5+Math.sin(a)*.36]; }, k=S.t/100, arc=(a,b)=>seq(25,i=>at(a+(b-a)*i/24)), kn=part("knob","kn",-230,20,{w:104,d:104,h:82,t:k}), p=part("circuit1Sheet","in",10,20,{w:210,d:210,h:6,lines:[["#24304a",19,arc(0,1)],["#c9ccd2",14,arc(0,1)],...(k>0?[["#f0a93a",14,arc(0,k)]]:[]),["#24304a",8,[[.5,.5],at(k)]],["#d8803c",4,[[.5,.5],at(k)]]],marks:[["0V",.13,.9,18],["5V",.87,.9,18]]}), sp=part("speaker","sp",250,20,{on:k>.02}); return {B:[kn,p,sp],W:[{p:[[120,20,2],[196,20,2]],tone:"road",flow:fl(k,.5,2)}],L:[under(kn,"손잡이"),{id:"in",x:10,y:125,z:0,dy:26,text:"속 모습",tone:"mute"},above(sp,f2(S.t*.05)+"V",{tone:"sun"}),under(sp,"스피커로")]}; }},
      {n:"빛과 열",k:"직접 해보기",h:"둘레에 따라 저항이 바뀌어요",
       b:`<p>어떤 재료는 빛을 받거나 따뜻해지면 전기가 더 잘 흘러요. 이걸로 만든 저항은 <b>느끼는 부품</b>이 돼요.</p>`,
       c:S=>{ const R=sens(S), v=5*1e4/(1e4+R); return ctl(picks("부품","kd",["빛 저항","온도 저항"],S.kd)+GAP+range(S.kd?"온도":"밝기","lv",S.lv,0,10,1,S.kd?S.lv*10+"°C":num(lux(S.lv))+"럭스",S.kd?"얼음물":"캄캄함",S.kd?"끓는 물":"한낮 그늘"))+`<p>10kΩ과 함께 5V를 나누면 <b>${f2(v)}V</b>가 나와요. ${S.kd?"온도":"밝기"}가 전압으로 바뀐 거예요.</p>`; },
       r:`온도 저항은 서미스터라고 불러요. 여기서는 25°C에서 10kΩ, 10럭스에서 10kΩ인 흔한 부품의 식으로 어림했어요.`,
       scene:S=>{ const R=sens(S), k=S.lv/10, a=S.kd?part("circuit1Home","src2",-220,-20,{kind:"heater",w:110,d:50,h:120,on:S.lv>2?1:0}):part("bulb","src",-220,-20,{w:90,d:90,h:150,b:k}), b=S.kd?part("circuit1Part","ntc",0,10,{kind:"ntc",w:90,d:70,h:140,warm:k}):part("circuit1Part","ldr",0,10,{kind:"ldr",w:110,d:60,h:150,lit:k}), m=part("meter","mt",220,20,{text:ohm(+R.toPrecision(2)),fs:17,dial:.9}); return {B:[a,b,m],W:[{p:[[50,10,2],[172,10,2]],tone:"acc"},{p:[[50,30,2],[172,30,2]],tone:"acc"}],L:[under(a,S.kd?S.lv*10+"°C":num(lux(S.lv))+"럭스",{tone:"sun"}),under(b,S.kd?"온도 저항":"빛 저항"),under(m,"저항 재기")]}; }}
    ]};
})();

const SERIES=(()=>{
  const {f2,sig,amp,ohm,clamp,fl,ring,cells}=LOOP.kit, X=-230, H=100;
  // 나란히 이은 길: 위 줄과 아래 줄 사이에 갈래. I는 갈래마다 흐르는 전류
  const rails=(xs,I,ref,o={})=>{ const W=[], t0=o.top??98, sum=I.reduce((a,b)=>a+b,0); let left=sum; const f=(v,n)=>fl(v,ref,n,o.tone); W.push({p:[[X,0,t0],[X,-H,t0],[X,-H,2],[xs[0],-H,2]],tone:"road",flow:f(sum,2)}); W.push({p:[[xs[0],H,2],[X,H,2],[X,30,2]],tone:"road",flow:f(sum,2)});
    xs.forEach((x,i)=>{ W.push({p:[[x,-H,2],[x,H,2]],tone:"road",flow:f(I[i],2)}); left-=I[i]; if(i<xs.length-1) W.push({p:[[x,-H,2],[xs[i+1],-H,2]],tone:"road",flow:f(left,1)},{p:[[xs[i+1],H,2],[x,H,2]],tone:"road",flow:f(left,1)}); }); return W; };
  const duo=S=>{ const n=S.n, I=S.pa?.3*n:.3/n, P=S.pa?.9:.9/n/n; return {I,P}; };
  const GO=[["stand","스탠드",10,[66,66,120]],["tv","텔레비전",100,[110,50,96]],["cooker","전기밥솥",1000,[84,84,76]],["dryer","헤어드라이어",1500,[96,34,92]],["heater","전기난로",2000,[88,46,100]]], watt=n=>GO.slice(0,n).reduce((a,g)=>a+g[2],0), LIM=16*220;
  const pack=S=>{ const n=S.nc, E=S.cp?1.5:1.5*n, r=S.cp?.15/n:.15*n, I=E/(10+r); return {E,I,P:I*I*10,h:2*(S.cp?n:1)/I}; };
  const AGE=[["새 전지",.6,["파랑","검정","은색","금색"]],["쓰던 전지",2,["빨강","검정","금색","금색"]],["오래된 전지",8,["회색","검정","금색","금색"]]], USE=[["벽시계",3000],["전구",20],["모터",5]], drop=S=>{ const r=AGE[S.age][1], R=USE[S.use][1], I=6/(R+r); return {r,R,I,V:I*R}; };
  const HILL=[[-170,100,0,"전지 −"],[-170,-100,6,"전지 +"],[20,-100,5,"10Ω 지나서"],[210,-100,3,"20Ω 지나서"],[210,100,0,"30Ω 지나서"]];
  return {id:"series",title:"한 줄로, 나란히",sub:"똑같은 부품도 잇는 방법에 따라 밝기와 전류가 달라져요.",legend:SIM,key:"직렬 병렬 멀티탭 내부 저항 합성 저항 등가 저항 키르히호프 전류 법칙 전압 법칙",
    init:()=>({step:0,pa:0,n:2,s2:0,dead:0,ap:3,cp:0,nc:2,age:1,use:2,k:0,rm:20,at:0}), enter:S=>{ S.k=0; S.at=0; },
    acts:{less:S=>{ S.k=(S.k+1)%3; }},
    goals:[["직렬과 병렬",0],["하나가 나가면",1],["콘센트가 나란한 까닭",2],["전지를 잇는 두 방법",3],["전지 속의 저항",4],["여러 저항을 하나로",5],["갈림길 규칙",6],["한 바퀴 규칙",7]],
    hud:S=>{ const s=S.step; if(s===0){ const d=duo(S); return [["전지에서 나온 전류",amp(d.I),1],["전구 하나의 전력",f2(d.P)+"W",1]]; } if(s===1){ const n=!S.dead?5:S.s2?4:0; return [["켜진 전구",n+" / 5개",1]]; } if(s===2) return [["합친 전력",num(watt(S.ap))+"W",0],["멀티탭 전류",amp(watt(S.ap)/220),1]]; if(s===3){ const q=pack(S); return [["전압",f2(q.E)+"V",0],["전구 전력",f2(q.P)+"W",0],["켜져 있는 시간","약 "+(q.h<10?q.h.toFixed(1):Math.round(q.h))+"시간",1]]; }
      if(s===4){ const d=drop(S); return [["쉬고 있을 때","6V",0],["쓰는 동안",f2(d.V)+"V",1]]; } if(s===5) return [["남은 저항",3-S.k+"개",0],["전류",S.k===2?"300mA":"아직 몰라요",1]]; if(s===6) return [["들어온 전류",amp(.2+6/S.rm),1],["나간 전류",amp(.2+6/S.rm),1]]; return [["지금 높이",HILL[S.at][2]+"V",1]]; },
    steps:[
      {n:"두 방법",k:"직접 해보기",h:"한 줄로 이을까요, 갈래로 나눌까요?",
       b:`<p>한 줄로 줄줄이 이으면 <b>직렬</b>, 저마다 다른 갈래에 두면 <b>병렬</b>이에요. 3V 전지에 같은 전구를 달아 봐요.</p>`,
       c:S=>{ const d=duo(S); return ctl(picks("잇는 방법","pa",["직렬","병렬"],S.pa)+GAP+pickN("전구 수","n",[1,2,3],S.n,"개"))+`<p>${S.n===1?"전구가 하나면 두 방법이 똑같아요.":S.pa?`전구마다 3V를 다 받아서 <b>밝기가 그대로</b>예요. 대신 전지에서 나오는 전류가 ${S.n}배예요.`:`전압을 ${S.n}개가 나눠 가져요. 하나의 전력이 ${S.n*S.n}분의 1이 되어 <b>어두워져요.</b>`}</p>`; },
       r:`병렬은 밝은 만큼 전지가 빨리 닳아요. 밝기와 시간을 맞바꾸는 셈이에요.`,
       scene:S=>{ const d=duo(S), xs=seq(S.n,i=>-70+i*140), a=part("battery","bat",X,0), B=xs.map((x,i)=>part("bulb","b"+i,x,S.pa?0:-H,{b:d.P/.9})), W=S.pa?rails(xs,xs.map(()=>.3),.3):[{p:ring(X,230,-H,H),tone:"road",flow:fl(d.I,.3,7)}]; return {B:[a,...B],W,L:[under(a,"전지 3V"),{id:"mode",x:0,y:H,z:0,dy:30,text:S.n===1?"전구 하나":S.pa?"병렬":"직렬",tone:"sun"}],V:[[230,-H,0],[230,H,0],[X,H,0]]}; }},
      {n:"전구 줄",k:"직접 해보기",h:"하나가 나가면 나머지는요?",
       b:`<p>축제에 쓰는 전구 줄이에요. 전구 하나를 <b>빼 보세요.</b> 잇는 방법에 따라 결과가 달라요.</p>`,
       c:S=>ctl(picks("잇는 방법","s2",["직렬","병렬"],S.s2)+GAP+range("고장 난 전구","dead",S.dead,0,5,1,S.dead?S.dead+"번":"없음","없음","5번"))+`<p>${!S.dead?"다섯 개가 모두 켜져 있어요.":S.s2?`${S.dead}번만 꺼졌어요. 다른 갈래는 저마다 이어져 있어서 <b>그대로예요.</b>`:`${S.dead}번에서 길이 끊겨 <b>모두 꺼졌어요.</b> 불 꺼진 다섯 개 가운데 범인을 찾기도 어려워요.`}</p>`,
       r:`긴 LED 줄은 몇십 개씩 직렬로 묶고, 묶음끼리 병렬로 잇곤 해요. 그래서 한 구간만 꺼지는 일이 생겨요.`,
       scene:S=>{ const xs=seq(5,i=>-120+i*88), lit=i=>S.dead===i+1?0:S.dead&&!S.s2?0:.9, a=part("battery","bat",X,0), B=xs.map((x,i)=>part("bulb","b"+i,x,S.s2?0:-H,{w:54,d:54,h:92,b:lit(i),broken:S.dead===i+1?1:0,hit:["dead",S.dead===i+1?0:i+1]})), W=S.s2?rails(xs,xs.map((_,i)=>S.dead===i+1?0:.3),.45):[{p:ring(X,xs[4]+50,-H,H),tone:"road",flow:S.dead?null:fl(.3,.3,7)}]; return {B:[a,...B],W,L:[under(a,"전원"),...(S.dead?[above(B[S.dead-1],"고장",{tone:"bad"})]:[]),{id:"mode",x:0,y:H,z:0,dy:30,text:S.s2?"병렬":"직렬",tone:"mute"}],V:[[xs[4]+50,-H,0],[xs[4]+50,H,0]]}; }},
      {n:"콘센트",k:"직접 해보기",h:"집의 콘센트는 모두 나란해요",
       b:`<p>텔레비전을 꺼도 냉장고는 돌아가야 하죠. 그래서 콘센트는 <b>병렬</b>로 이어 저마다 220V를 받아요. 대신 전류는 <b>모두 더해져요.</b></p>`,
       c:S=>{ const w=watt(S.ap); return ctl(range("멀티탭에 켠 물건","ap",S.ap,0,5,1,S.ap+"개","0개","5개"))+`<p>${w>LIM?`${amp(w/220)}가 흘러요. 16A짜리 멀티탭을 넘어서 전선이 <b>위험하게 뜨거워져요.</b>`:S.ap?`${GO[S.ap-1][1]}까지 켜서 모두 ${num(w)}W예요. 16A까지는 ${num(LIM-w)}W 남았어요.`:"하나씩 켜 보세요. 전력이 큰 물건이 무엇인지 살펴보세요."}</p>`; },
       r:`열을 내는 물건이 전기를 많이 써요. 난로나 건조기는 벽 콘센트에 하나만 꽂고, 멀티탭에 적힌 한도를 꼭 확인해요.`,
       scene:S=>{ const w=watt(S.ap), bad=w>LIM, xs=seq(5,i=>-190+i*112), t=part("circuit1Home","tap",30,110,{kind:"strip",w:480,d:52,h:20,n:5,st:bad?"bad":"ok"}), B=GO.map(([k,,,[a,b,c]],i)=>k==="tv"?part("monitor","g"+i,xs[i],-60,{w:a,d:b,h:c,...(i<S.ap?{icon:"photo"}:{})}):part("circuit1Home","g"+i,xs[i],-60,{kind:k,w:a,d:b,h:c,on:i<S.ap?1:0})), W=xs.map((x,i)=>({p:[[x,-20,2],[x,82,2]],tone:"road",flow:i<S.ap?{n:1,dur:1.6,tone:"sun"}:null})); return {B:[...B,t],W:[...W,{p:[[-330,110,4],[-212,110,4]],tone:bad?"bad thick":"road",flow:S.ap?fl(w/220,6,2,bad?"bad":"sun"):null}],L:[...B.map((b,i)=>above(b,num(GO[i][2])+"W",{tone:i<S.ap?"sun":"mute"})),under(t,bad?"한도 16A를 넘었어요":"16A 멀티탭",{tone:bad?"bad":"mute"})]}; }},
      {n:"전지 잇기",k:"직접 해보기",h:"세게 할까요, 오래 할까요?",
       b:`<p>1.5V 전지를 <b>한 줄로</b> 쌓으면 전압이 더해져요. <b>나란히</b> 두면 전압은 그대로이고 담긴 양이 늘어요.</p>`,
       c:S=>{ const q=pack(S); return ctl(picks("전지 잇기","cp",["한 줄로","나란히"],S.cp)+GAP+range("전지 수","nc",S.nc,1,4,1,S.nc+"개","1개","4개"))+`<p>${S.nc===1?"전지 하나예요. 두 방법으로 늘려 가며 견줘 보세요.":S.cp?`여전히 1.5V지만 전지들이 전류를 나눠 내서 <b>${S.nc}배쯤 오래</b> 켜져요.`:`${f2(q.E)}V라 훨씬 밝아요. 그만큼 전류도 커져서 <b>더 빨리</b> 닳아요.`}</p>`; },
       r:`전지 하나에 2,000mAh가 담겼다고 봤어요. 새것과 헌것, 종류가 다른 전지를 섞으면 새거나 뜨거워질 수 있으니 함께 바꿔요.`,
       scene:S=>{ const q=pack(S), n=S.nc, ys=seq(n,i=>(i-(n-1)/2)*62), C=S.cp?ys.map((y,i)=>part("battery","cell"+i,X+20,y,{w:46,d:46,h:49})):cells(n,X+20,0), l=part("bulb","lamp",150,0,{w:92,d:92,h:156,b:q.P/3.6}), top=S.cp?52:n*46+3, y0=S.cp?ys[0]:0, y1=S.cp?ys[n-1]:0, W=[{p:[[X+20,y0,top],[X+20,-140,top],[X+20,-140,2],[150,-140,2],[150,140,2],[X+20,140,2],[X+20,y1+28,2]],tone:"road",flow:fl(q.I,.3,6)}]; if(S.cp&&n>1) W.push({p:[[X+20,y0,51],[X+20,y1,51]],tone:"sun",over:1}); return {B:[...C,l],W,L:[{id:"v",x:X-26,y:20,z:0,dy:44,text:f2(q.E)+"V",tone:"sun"},above(l,f2(q.P)+"W"),under(l,`약 ${q.h<10?q.h.toFixed(1):Math.round(q.h)}시간`)],V:[[X+20,0,215]]}; }},
      {n:"전지 속",k:"직접 해보기",h:"시계는 가는데 모터는 왜 멈출까요?",
       b:`<p>전지 속에도 작은 저항이 숨어 있어요. <b>내부 저항</b>이라고 해요. 전류가 크면 여기서 전압을 깎아 먹어요. 전지가 낡을수록 커져요.</p>`,
       c:S=>{ const d=drop(S); return ctl(picks("6V 전지","age",AGE.map(a=>a[0]),S.age)+GAP+picks("무엇을 켤까요?","use",USE.map(a=>a[0]),S.use))+`<p>속에서 ${f2(6-d.V)}V를 잃고 <b>${f2(d.V)}V</b>가 나와요. ${d.V>5.5?"거의 다 전달돼요.":d.V>4?"조금 약해졌지만 쓸 만해요.":"힘이 모자라 제대로 못 돌아요."}</p>`; },
       r:`그래서 전지는 무언가를 켠 채로 재야 진짜 상태를 알 수 있어요. 안쪽 저항만 바꾸고 전지의 힘은 6V 그대로라고 본 계산이에요.`,
       scene:S=>{ const d=drop(S), pd=part("pad","in",-150,0,{w:290,d:110,h:6}), a=part("battery","bat",-240,0,{z:6,q:[1,.5,.25][S.age]}), r=part("resistor","ri",-95,0,{z:6,w:130,bands:AGE[S.age][2],hot:d.I>.9?1:0}), l=[()=>part("clock","u0",190,0,{w:90,d:90,h:104,t:.2}),()=>part("bulb","u1",190,0,{w:84,d:84,h:140,b:(d.V/6)**2}),()=>part("motor","u2",190,0,{w:110,d:110,h:120,rot:d.V,off:d.V<4?1:0})][S.use](); return {B:[pd,a,r,l],W:[{p:[[-212,0,10],[-158,0,10]],tone:"sun",over:1},{p:[[2,0,4],[190-l.w/2+10,0,4]],tone:"road",flow:fl(d.I,.5,2)},{p:[[190,l.d/2-10,2],[190,130,2],[-240,130,2],[-240,62,2]],tone:"road",flow:fl(d.I,.5,4)}],L:[{id:"in",x:-150,y:-55,z:0,dy:-60,text:"전지 속",tone:"mute"},above(r,ohm(d.r),{tone:"sun"}),above(l,f2(d.V)+"V",{tone:d.V<4?"bad":"ok"}),under(l,USE[S.use][0])]}; }},
      {n:"하나로",k:"직접 해보기",h:"복잡한 회로도 저항 하나로 줄어요",
       b:`<p>나란한 것끼리, 이어진 것끼리 <b>묶어서 하나로</b> 바꿔 가면 돼요. 밖에서 보기에 똑같은 저항을 <b>합성 저항</b>이라고 해요.</p>`,
       c:S=>ctl(act("less",["나란한 둘을 묶기","이어진 둘을 묶기","처음부터"][S.k]))+`<p>${["30Ω과 60Ω이 나란해요. 이 둘은 <b>곱 ÷ 합</b>으로 묶어요.","30 × 60 ÷ 90 = <b>20Ω</b>. 길이 둘이라 작은 쪽 30Ω보다도 작아졌어요.","20 + 20 = <b>40Ω</b>. 이제 12V ÷ 40Ω = 300mA예요."][S.k]}</p>`,
       r:`전체 전류를 알면 거꾸로 풀어 가요. 300mA가 갈림길에서 200mA와 100mA로 나뉜 것도 알 수 있어요.`,
       scene:S=>{ const k=S.k, a=part("battery","bat",X,0), R=(id,x,y,v,o)=>part("resistor",id,x,y,{bands:[COLR[Math.floor(v/10)],"검정","검정","금색"],...o}), B=[a], L=[under(a,"12V")]; const COLR=["검정","갈색","빨강","주황","노랑","초록","파랑"]; const W=[];
         if(k===0){ const r1=R("r1",-90,-H,20), r2=R("r2",130,-H-55,30), r3=R("r3",130,-H+55,60); B.push(r1,r2,r3); L.push(under(r1,"20Ω"),above(r2,"30Ω",{tone:"sun"}),under(r3,"60Ω",{tone:"sun"})); W.push({p:[[X,0,98],[X,-H,98],[X,-H,2],[20,-H,2]],tone:"road",flow:fl(.3,.3,2)},{p:[[20,-H,2],[20,-H-55,2],[240,-H-55,2],[240,-H,2]],tone:"road",flow:fl(.2,.3,2)},{p:[[20,-H,2],[20,-H+55,2],[240,-H+55,2],[240,-H,2]],tone:"road",flow:fl(.1,.3,1)}); }
         if(k===1){ const r1=R("r1",-90,-H,20), r2=R("r2",130,-H,20,{w:180,d:50,h:50}); B.push(r1,r2); L.push(under(r1,"20Ω"),above(r2,"20Ω",{tone:"sun"})); W.push({p:[[X,0,98],[X,-H,98],[X,-H,2],[240,-H,2]],tone:"road",flow:fl(.3,.3,3)}); }
         if(k===2){ const r1=R("r1",20,-H,40,{w:260,d:72,h:72}); B.push(r1); L.push(above(r1,"40Ω",{tone:"sun"})); W.push({p:[[X,0,98],[X,-H,98],[X,-H,2],[240,-H,2]],tone:"road",flow:fl(.3,.3,3)}); }
         W.push({p:[[240,-H,2],[285,-H,2],[285,H,2],[X,H,2],[X,30,2]],tone:"road",flow:fl(.3,.3,4)}); return {B,L,W,V:[[130,-H-55,70],[285,-H,0]]}; }},
      {n:"갈림길",k:"직접 해보기",h:"들어온 만큼 그대로 나가요",
       b:`<p>사거리에 들어온 차가 사라지지 않듯, 전류도 갈림길에서 없어지지 않아요. <b>들어온 전류의 합 = 나간 전류의 합</b>이에요.</p>`,
       c:S=>ctl(range("모터 쪽 저항","rm",S.rm,10,60,5,S.rm+"Ω","잘 흐름","막음"))+`<p>전구 200mA + 모터 ${amp(6/S.rm)} = <b>${amp(.2+6/S.rm)}</b>. ${S.rm<30?"막힘이 적은 모터 쪽으로 더 많이 가요.":S.rm===30?"두 길의 막힘이 같아서 똑같이 나뉘어요.":"이제 전구 쪽으로 더 많이 가요."}</p>`,
       r:`키르히호프의 전류 법칙이에요. 두 갈래의 전류를 알면 나머지 하나는 재지 않아도 계산할 수 있어요.`,
       scene:S=>{ const I=[.2,6/S.rm], xs=[20,205], a=part("battery","bat",X,0), l=part("bulb","lamp",xs[0],0,{w:84,d:84,h:136,b:.85}), m=part("motor","mo",xs[1],0,{w:104,d:104,h:116,rot:I[1]*9}); return {B:[a,l,m],W:rails(xs,I,.3),L:[under(a,"전지 6V"),{id:"in",x:-150,y:-H,z:0,dy:-20,text:amp(I[0]+I[1]),tone:"sun"},{id:"i0",x:xs[0],y:58,z:0,dy:18,text:"200mA"},{id:"i1",x:xs[1],y:62,z:0,dy:20,text:amp(I[1])},{id:"out",x:-105,y:H,z:0,dy:24,text:amp(I[0]+I[1]),tone:"sun"}]}; }},
      {n:"한 바퀴",k:"직접 해보기",h:"오른 만큼 내려와 제자리예요",
       b:`<p>전압을 <b>언덕 높이</b>로 그렸어요. 전지가 6V 높이로 올려 주면, 저항을 지날 때마다 내려와요. 사람을 한 바퀴 걷게 해 봐요.</p>`,
       c:S=>ctl(range("걸어온 곳","at",S.at,0,4,1,HILL[S.at][3],"출발","도착"))+`<p>${["0V에서 출발해요.","전지가 <b>6V</b> 끌어올렸어요.","10Ω에서 <b>1V</b> 내려왔어요.","20Ω에서 <b>2V</b> 더 내려왔어요.","30Ω에서 <b>3V</b>를 마저 내려와 0V예요. 6 − 1 − 2 − 3 = 0"][S.at]}</p>`,
       r:`키르히호프의 전압 법칙이에요. 전류는 6V ÷ 60Ω = 100mA로 어디서나 같고, 저항이 클수록 많이 내려와요.`,
       scene:S=>{ const B=HILL.map(([x,y,v],i)=>part("bar","h"+i,x,y,{w:92,d:92,h:8+v*20,m:i===S.at?"sun":i===0||i===4?"steel":"acc",hit:["at",i]})), [x,y,v]=HILL[S.at], me=part("person","me",x,y,{z:8+v*20,w:40,d:40,h:62}), W=HILL.slice(1).map((h,i)=>({p:[[HILL[i][0],HILL[i][1],2],[h[0],h[1],2]],tone:"road",arrow:0})); W.push({p:[[210,100,2],[-170,100,2]],tone:"road"}); return {B:[...B,me],W,L:HILL.map(([a,b,w],i)=>({id:"v"+i,x:a,y:b,z:0,dy:68,text:w+"V",tone:i===S.at?"sun":"mute"})).concat([{id:"w0",x:20,y:100,z:0,dy:0,text:"제자리로",tone:"mute"}]),V:[[-170,-100,215]]}; }}
    ]};
})();

const METER=(()=>{
  const {f2,sig,amp,ohm,clamp,fl,ring,slit}=LOOP.kit, X=-210, H=110, RED="#d1382e", BLK="#2b2f36";
  const pin=(id,x,y,c,z=0)=>part("circuit1Part",id,x,y,{kind:"probe",w:24,d:24,h:92,c,z});
  // 봉 끝에서 도구의 꽂는 자리까지 늘어진 줄
  const cord=(q,m,red)=>{ const a=[q.x+20.4,q.y-6,q.z+92], b=[m.x+m.w*(red?.75:.25),m.y+m.d,m.z+m.h*.06]; return {p:seq(13,i=>{ const t=i/12, g=1-(2*t-1)**2; return a.map((v,k)=>v+(b[k]-v)*t-(k===2?g*26:0)); }),tone:red?"bad":"solid",over:1}; };
  const tool=(x,y,text,o={})=>part("meter","mt",x,y,{text,fs:18,dial:.25,...o});
  // 6V 전지, 20Ω 저항, 10Ω 전구를 한 줄로 이은 회로
  const base=(o={})=>[part("battery","bat",X,0),part("resistor","res",-10,-H,{bands:["빨강","검정","검정","금색"]}),part("bulb","lamp",190,0,{b:o.b??.75})];
  const loop=ring(X,190,-H,H), N=[[-140,-H],[110,-H],[190,76],[-60,H]], SPOT=[["전지",0,3,6,"전지가 미는 힘 전체, 6V예요."],["저항",0,1,4,"20Ω에서 4V가 쓰여요."],["전구",1,2,2,"10Ω 전구에서 나머지 2V가 쓰여요. 4V + 2V = 6V예요."],["전선",2,3,0,"전선은 막는 힘이 거의 없어서 <b>0V</b>예요. 아무 일도 없는 곳이 0V로 보여요."]];
  const PARTS=["퓨즈","스위치","저항","전구"], HIDE=[2,0,3,1,2,3,0,1], read=S=>S.at<=HIDE[S.no]?6:0;
  const DIV=[.1,.2,.5,1,2], SIGS=[["전지",t=>1.5,1.5,0],["소리",t=>2*Math.sin(2*Math.PI*.5*t),0,2],["깜박임 신호",t=>(t%1+1)%1<.3?5:0,1.5,1]];
  const RS=[1e3,1e4,1e5,1e6,1e7], TOOLS=[["디지털 10MΩ",1e7],["바늘식 200kΩ",2e5]], load=S=>{ const R=RS[S.rk], M=TOOLS[S.tk][1], q=R*M/(R+M); return 9*q/(R+q); };
  const SAFE=[["겉을 살펴요","줄 껍질이 벗겨지거나 봉이 깨졌으면 <b>쓰지 않아요.</b>",0],["꽂는 자리를 봐요","검은 줄은 COM, 빨간 줄은 V 자리예요. 전류(A) 자리에 꽂힌 채 전압을 재면 합선이 돼요.",0],["다이얼을 맞춰요","직류인지 교류인지 고르고, 재려는 값보다 <b>큰 눈금</b>부터 써요.",.25],["아는 것부터 재요","새 건전지에서 1.5V쯤 나오면 도구가 멀쩡한 거예요.",.25],["검은 봉 먼저 대요","검은 봉, 빨간 봉 순서로 대고, 뗄 때는 <b>빨간 봉부터</b> 떼요. 봉의 쇠끝은 만지지 않아요.",.25]];
  return {id:"meter",title:"재는 도구",sub:"보이지 않는 전기를 숫자와 물결로 바꿔 봐요.",legend:SIM,key:"멀티미터 테스터 전압계 전류계 저항계 오실로스코프 입력 저항 고장 진단",
    init:()=>({step:0,w:0,am:0,bad:0,om:0,no:0,at:1,g:0,cnt:0,hit:0,sg:0,dv:3,rk:0,tk:0,sf:0}),
    enter:S=>{ S.no=S.g=S.cnt=S.sf=0; S.at=1; },
    changed:(S,k)=>{ if(k==="at") S.cnt++; },
    acts:{fresh:S=>{ S.no=(S.no+1)%HIDE.length; S.g=0; S.cnt=0; S.at=1; }, safe:S=>{ S.sf=(S.sf+1)%5; }},
    goals:[["전압은 나란히 재기",0],["전류는 끼워서 재기",1],["잘못 끼웠을 때",2],["저항 재기",3],["끊긴 곳 찾기",4],["물결로 보기",5],["도구가 회로를 건드림",6],["안전하게 재는 순서",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["잰 곳",SPOT[S.w][0]+" 양끝",0],["전압",SPOT[S.w][3]+"V",1]]; if(s===1) return [["전류",S.am?amp(6/30.1):"아직 몰라요",1]]; if(s===2) return [["도구를 지나는 전류",["거의 0A","15A","0.6µA"][S.bad],1]]; if(s===3) return [["적힌 값","1kΩ",0],["보이는 값",["1kΩ","500Ω","알 수 없음"][S.om],1]]; if(s===4) return [["잰 곳",S.at+"번",0],["전압",read(S)+"V",1],["옮겨 잰 횟수",S.cnt+"번",0]]; if(s===5){ return [["한 칸",DIV[S.dv]+"ms",0],["보통 도구로 재면",SIGS[S.sg][2]?"1.5V":"0V",1]]; }
      if(s===6){ const v=load(S); return [["진짜 전압","4.5V",0],["보이는 전압",f2(v)+"V",1]]; } return [["순서",`${S.sf+1} / 5`,1]]; },
    steps:[
      {n:"전압 재기",k:"직접 해보기",h:"전압은 두 곳의 차이를 재요",
       b:`<p>계단의 높이를 재려면 위와 아래를 견줘야 하죠. 전압도 <b>두 봉을 양끝에</b> 대요. 회로는 끊지 않고 옆에 나란히 붙여요.</p>`,
       c:S=>ctl(picks("어디의 양끝을 잴까요?","w",SPOT.map(a=>a[0]),S.w))+`<p>${SPOT[S.w][4]}</p>`,
       r:`이 도구를 멀티미터나 테스터라고 불러요. 전압을 재는 동안에는 도구 속 저항이 아주 커서 전류가 거의 새지 않아요.`,
       scene:S=>{ const [,i,j,v]=SPOT[S.w], m=tool(-20,30,v.toFixed(2)+"V"), r=pin("pr",...N[i],RED), b=pin("pb",...N[j],BLK); return {B:[...base(),m,r,b],W:[{p:loop,tone:"road",flow:fl(.2,.3,6)},cord(r,m,1),cord(b,m,0)],L:[{id:"b",x:X,y:0,z:0,dy:48,text:"전지 6V",tone:"mute"},{id:"r",x:10,y:-H,z:40,dy:-26,text:"저항 20Ω",tone:"mute"},{id:"l",x:190,y:0,z:0,dy:56,text:"전구 10Ω",tone:"mute"}],V:[[190,76,100]]}; }},
      {n:"전류 재기",k:"직접 해보기",h:"전류는 길에 끼워 넣어 재요",
       b:`<p>지나가는 차를 세려면 길목에 서야 해요. 전류를 잴 때는 <b>길을 끊고 그 사이에</b> 도구를 끼워요.</p>`,
       c:S=>ctl(picks("도구를 끼울 곳","am",["안 끼움","저항 앞","전구 뒤"],S.am))+`<p>${["전류가 흐르지만 얼마인지는 몰라요. 길목에 도구를 끼워 보세요.","저항 앞에서 199mA예요. 반대쪽에서도 재 보세요.","전구 뒤에서도 똑같이 199mA예요. <b>한 줄에서는 어디서나 같아요.</b>"][S.am]}</p>`,
       r:`전류를 재는 상태에서는 도구 속 저항이 아주 작아요. 여기서는 0.1Ω이라서, 200mA가 199mA로 조금 줄었어요.`,
       scene:S=>{ const I=S.am?6/30.1:.2, B=[part("battery","bat",X,0),part("resistor","res",60,-H,{bands:["빨강","검정","검정","금색"]}),part("bulb","lamp",190,0,{b:.75})]; if(S.am) B.push(tool(S.am===1?-120:0,S.am===1?-H:H,"199mA",{dial:.75,fs:17})); return {B,W:[{p:loop,tone:"road",flow:fl(I,.3,6)}],L:[{id:"b",x:X,y:0,z:0,dy:48,text:"전지 6V",tone:"mute"},{id:"l",x:190,y:0,z:0,dy:56,text:"전구",tone:"mute"},...(S.am?[above(B[3],"끼워 넣음",{tone:"sun"})]:[])],V:[[-120,-H,170]]}; }},
      {n:"잘못 끼우면",k:"직접 해보기",h:"상태를 헷갈리면 무슨 일이 생길까요?",
       b:`<p>전류를 재는 상태는 <b>전선이나 마찬가지</b>예요. 그대로 전지 양끝에 대면 합선이 돼요. 반대로 헷갈리면 어떨까요?</p>`,
       c:S=>ctl(picks("상황","bad",["바르게 재기","전류 상태로 전지에","전압 상태로 줄에"],S.bad))+`<p>${["전압 상태로 전구 양끝에 나란히 댔어요. 전구는 그대로 켜져 있어요.","6V ÷ 0.4Ω = <b>15A</b>. 도구 속 퓨즈가 끊어져요. 퓨즈가 없는 싸구려는 타거나 터질 수 있어요.","도구가 10MΩ으로 길을 막아 전구가 꺼져요. 화면에는 6V가 보이지만 고장은 아니에요."][S.bad]}</p>`,
       r:`전류를 재고 나면 빨간 줄을 바로 전압 자리로 옮겨 꽂아 두세요. 다음 사람의 실수를 막아 줘요.`,
       scene:S=>{ if(S.bad===1){ const a=part("battery","bat",-170,-20,{m:"bad"}), m=tool(60,-20,"----",{dial:.75,m:"sun"}), f=part("circuit1Part","fuse",60,130,{kind:"fuse",w:170,d:50,h:50,melt:1}), r=pin("pr",-170,-20,RED,96), b=pin("pb",-150,24,BLK); return {B:[a,m,f,r,b],W:[cord(r,m,1),cord(b,m,0)],L:[{id:"h",x:-170,y:-20,z:0,dy:52,text:"15A 합선",tone:"bad"},under(f,"도구 속 퓨즈가 끊어짐",{tone:"bad"})],V:[[-170,-20,215]]}; }
         const on=!S.bad, B=base({b:on?.75:0}); if(on){ const m=tool(-20,30,"2.00V"), r=pin("pr",...N[1],RED), b=pin("pb",...N[2],BLK); return {B:[...B,m,r,b],W:[{p:loop,tone:"road",flow:fl(.2,.3,6)},cord(r,m,1),cord(b,m,0)],L:[{id:"l",x:190,y:0,z:0,dy:56,text:"켜짐",tone:"sun"}]}; }
         const m=tool(0,H,"6.00V"); return {B:[...B,m],W:[{p:loop,tone:"road"}],L:[{id:"l",x:190,y:0,z:0,dy:56,text:"꺼짐",tone:"mute"},under(m,"길을 막은 도구",{tone:"bad"})]}; }},
      {n:"저항 재기",k:"직접 해보기",h:"저항은 전원을 끄고 떼어서 재요",
       b:`<p>저항을 잴 때는 도구가 <b>제 전지로</b> 전류를 조금 흘려 봐요. 그래서 다른 전기나 다른 길이 끼어들면 안 돼요.</p>`,
       c:S=>ctl(picks("재는 방법","om",["떼어서","꽂은 채로","전원 켠 채"],S.om))+`<p>${["다른 길이 없어서 제 값 <b>1kΩ</b>이 나와요.","옆에 있는 1kΩ으로도 전류가 새요. 둘이 나란해서 <b>500Ω</b>으로 보여요.","바깥 전기가 섞여 숫자가 엉뚱해요. 도구가 망가질 수도 있어요. <b>꼭 끄고 재요.</b>"][S.om]}</p>`,
       r:`한쪽 다리만 뽑아도 돼요. 삐 소리로 알려 주는 ‘이어짐’ 기능도 저항이 아주 작은지 보는 거라, 똑같이 전원을 끄고 써요.`,
       scene:S=>{ const off=S.om===0, bd=part("board","bd",-70,-30,{w:300,d:180}), r2=part("resistor","r2",-70,-75,{z:14,bands:["갈색","검정","빨강","금색"],w:130,d:32,h:32}), r1=part("resistor","r1",off?-60:-70,off?130:5,{z:off?0:14,bands:["갈색","검정","빨강","금색"],w:130,d:32,h:32}), m=tool(200,60,["1.00k","0.50k","- - -"][S.om],{dial:.9}), z=off?0:14, y=off?130:5, r=pin("pr",r1.x+126,y,RED,z+14), b=pin("pb",r1.x+4,y,BLK,z+14), B=[bd,r2,r1,m,r,b], L=[{id:"t",x:200,y:60,z:0,dy:56,text:["제 값","절반으로 보임","엉뚱한 값"][S.om],tone:S.om?"bad":"ok"}]; if(S.om===2){ B.push(part("battery","bat",-280,-30,{w:50,d:50,h:86})); L.push({id:"bt",x:-280,y:-30,z:0,dy:46,text:"켜진 전원",tone:"bad"}); } return {B,W:[cord(r,m,1),cord(b,m,0),...(S.om===2?[{p:[[-250,-30,2],[-222,-30,2]],tone:"bad"}]:[])],L,V:[[-280,-30,0]]}; }},
      {n:"고장 찾기",k:"직접 해보기",h:"전구가 안 켜져요. 범인을 찾아요",
       b:`<p>검은 봉은 전지의 −에 대고, 빨간 봉을 <b>1번에서 4번으로</b> 옮겨 봐요. 6V가 0V로 바뀌는 곳에 범인이 있어요.</p>`,
       c:S=>{ const f=HIDE[S.no], hit=S.g===f+1; return ctl(range("빨간 봉","at",S.at,1,4,1,S.at+"번","1번","4번")+picks("범인은 누구?","g",["?",...PARTS],S.g)+(hit?GAP+act("fresh","새 고장 내기"):""))+`<p>${hit?`맞아요! <b>${PARTS[f]}</b>에서 길이 끊겼어요. ${f===3?"4번까지 6V가 오는데도 안 켜졌으니까요.":`${f+1}번은 6V인데 ${f+2}번은 0V였어요.`}`:S.g?`${PARTS[S.g-1]}의 앞뒤 전압을 다시 재 보세요.`:read(S)?"6V예요. 여기까지는 전기가 와요.":"0V예요. 전기가 여기까지 못 왔어요."}</p>`; },
       scene:S=>{ const y=-50, xs=[-120,20,160,290], pt=[-196,-50,90,232], f=HIDE[S.no], hit=S.g===f+1, a=part("battery","bat",-270,y), fu=part("circuit1Part","fuse",xs[0],y,{kind:"fuse",w:112,d:40,h:40,melt:hit&&f===0?1:0}), sw=part("sw","sw",xs[1],y,{on:!(hit&&f===1)}), re=part("resistor","res",xs[2],y,{w:112,d:36,h:36,bands:["빨강","검정","검정","금색"],hot:0,c:hit&&f===2?"#8a5a3c":undefined}), l=part("bulb","lamp",xs[3],y,{b:0,...(hit&&f===3?{broken:1}:{})}), m=tool(30,150,read(S).toFixed(2)+"V"), r=pin("pr",pt[S.at-1],y,RED), b=pin("pb",-200,70,BLK), B=[a,fu,sw,re,l,m,r,b]; return {B,W:[{p:[[-270,y,98],[-222,y,98],[-222,y,2],[290,y,2],[290,70,2],[-270,70,2],[-270,y+30,2]],tone:"road"},cord(r,m,1),cord(b,m,0)],L:[...pt.map((x,i)=>({id:"n"+i,x,y,z:0,dy:26,text:String(i+1),tone:i===S.at-1?"sun":"mute"})),...(hit?[above([fu,sw,re,l][f],"범인",{tone:"bad"})]:[])],V:[[-270,y,110]]}; }},
      {n:"물결 보기",k:"직접 해보기",h:"빠르게 바뀌는 전압을 그려 봐요",
       b:`<p>보통 도구는 1초에 몇 번만 숫자를 바꿔요. <b>오실로스코프</b>는 전압이 시간에 따라 바뀌는 모습을 그대로 그려 줘요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","sg",SIGS.map(a=>a[0]),S.sg)+GAP+range("가로 한 칸","dv",S.dv,0,4,1,DIV[S.dv]+"ms","자세히","넓게"))+`<p>${["곧은 줄이에요. 전압이 바뀌지 않아요.","보통 도구로는 0V지만, 실제로는 1초에 500번 출렁이고 있어요.","전지와 똑같이 <b>1.5V로 보이지만</b>, 실제로는 5V와 0V를 1초에 1,000번 오가요."][S.sg]}</p>`,
       r:`보통 도구의 직류 눈금은 평균을 보여 줘요. 오르내림은 물결로 봐야 알 수 있어요.`,
       scene:S=>{ const [n,g,av]=SIGS[S.sg], T=DIV[S.dv]*8, sc=part("monitor","sc",40,-20,{w:270,d:80,h:200,data:seq(401,i=>.45+g(i/400*T)*.09)}), m=tool(-190,20,av?"1.50V":"0.00V"); return {B:[sc,m],W:[],L:[above(sc,n),under(m,"보통 도구"),{id:"t",x:40,y:20,z:0,dy:62,text:`화면 전체 ${f2(T)}ms`,tone:"mute"}]}; }},
      {n:"건드림",k:"직접 해보기",h:"재는 순간 값이 달라지기도 해요",
       b:`<p>차가운 온도계를 넣으면 물이 조금 식죠. 전압을 잴 때도 도구로 전류가 조금 새서 <b>값이 바뀌어요.</b> 똑같은 저항 둘로 9V를 나눠 재 봐요.</p>`,
       c:S=>{ const v=load(S), e=(4.5-v)/4.5*100; return ctl(range("저항 두 개의 값","rk",S.rk,0,4,1,ohm(RS[S.rk]),"1kΩ","10MΩ")+picks("도구","tk",TOOLS.map(a=>a[0]),S.tk))+`<p>${e<.6?"거의 그대로 보여요. 도구의 저항이 훨씬 크니까요.":`진짜보다 <b>${e<10?e.toFixed(1):Math.round(e)}%</b> 낮게 보여요. ${e>25?"재는 도구가 회로를 망쳐 놓은 셈이에요.":"저항이 클수록 더 크게 틀려요."}`}</p>`; },
       r:`디지털 도구는 속 저항이 10MΩ인 것이 많아요. 회로의 저항이 그 100분의 1보다 작으면 걱정하지 않아도 돼요.`,
       scene:S=>{ const v=load(S), k=[["갈색","검정","빨강"],["갈색","검정","주황"],["갈색","검정","노랑"],["갈색","검정","초록"],["갈색","검정","파랑"]][S.rk], bs=[...k,"금색"], a=part("battery","bat",-240,-10), r1=part("resistor","r1",-90,-H,{bands:bs}), r2=part("resistor","r2",-90,90,{bands:bs}), m=tool(70,-10,f2(v)+"V",{dial:S.tk?.4:.25}), t=part("bar","b0",190,-40,{w:46,d:46,h:4.5*32,m:"steel"}), u=part("bar","b1",260,-40,{w:46,d:46,h:Math.max(3,v*32),m:v<4.47?"bad":"acc"}); return {B:[a,r1,r2,m,t,u],W:[{p:[[-240,-10,98],[-240,-H,98],[-240,-H,2],[10,-H,2],[10,90,2],[-240,90,2],[-240,20,2]],tone:"road",flow:fl(.3,.3,5)},{p:[[10,-10,2],[24,-10,2]],tone:"acc"},{p:[[-6,90,2],[-6,130,2],[70,130,2],[70,20,2]],tone:"acc"}],L:[under(a,"9V"),above(r1,ohm(RS[S.rk]),{tone:"mute"}),above(t,"진짜 4.5V",{tone:"mute",dy:-52}),above(u,"보임 "+f2(v)+"V",{tone:v<4.47?"bad":"ok",z:0,dy:62})],V:[[190,-40,210]]}; }},
      {n:"안전 순서",k:"직접 해보기",h:"재기 전에 다섯 가지를 지켜요",legend:"건전지로 연습하는 순서예요.",
       b:`<p>좋은 도구도 순서를 어기면 위험해요. 비행기 조종사처럼 <b>하나씩 확인</b>해요.</p>`,
       c:S=>ctl(act("safe",S.sf===4?"처음부터 다시":"다음 순서"))+`<p><b>${S.sf+1}. ${SAFE[S.sf][0]}.</b> ${SAFE[S.sf][1]}</p>`,
       r:`벽 콘센트와 가전제품 속은 배운 어른이 하는 일이에요. 전원을 꺼도 큰 콘덴서에는 전기가 남아 있을 수 있어요.`,
       scene:S=>{ const k=S.sf, a=part("battery","bat",-150,30,{w:70,d:70,h:120}), m=part("meter","mt",80,-20,{w:120,d:66,h:186,text:k>2?"1.56V":k===2?"0.00V":"꺼짐",fs:24,dial:SAFE[k][2]}), t=k===3||k===4, r=t?pin("pr",-150,30,RED,121):pin("pr",70,150,k===0?"#f0a93a":RED), b=t?pin("pb",-118,66,BLK):pin("pb",10,150,BLK), spot=[{id:"s",x:40,y:150,z:0,dy:36,text:"줄과 봉"},{id:"s",x:80,y:13,z:0,dy:62,text:"검정 COM, 빨강 V"},{id:"s",x:80,y:13,z:186,dy:-34,text:"직류 전압"},{id:"s",x:-150,y:30,z:0,dy:58,text:"새 건전지"},{id:"s",x:-150,y:30,z:0,dy:58,text:"검은 봉 먼저"}][k]; return {B:[a,m,r,b],W:[cord(r,m,1),cord(b,m,0)],L:[{...spot,tone:"sun"}],V:[[-150,30,235],[40,170,0]]}; }}
    ]};
})();

const GROUND=(()=>{
  const {f2,sig,amp,ohm,clamp,fl}=LOOP.kit;
  // 땅 기호: 점점 짧아지는 세 줄
  const gnd=(x,y,z,tone="solid")=>[{p:[[x,y,z],[x,y,z-20]],tone,over:1},...[20,13,6].map((r,i)=>({p:[[x-r,y+r,z-20-i*8],[x+r,y-r,z-20-i*8]],tone,over:1}))];
  const REF=["아래","가운데","위"], level=(S,i)=>(i-S.rf)*9, vt=v=>(v>0?"+":"")+(v<0?"−"+(-v):v)+"V";
  const shift=S=>S.sp?0:S.mi*.1;
  const FOOT=[["신발 신고 마른 바닥",1e4],["젖은 맨발",1e3]], touch=S=>{ const h=FOOT[S.wt][1], q=S.gd?1/(1/h+1/10):h, v=220*q/(1000+q); return {v,I:v/h,leak:220/(1000+q)}; };
  const mA=I=>I*1e3>=10?Math.round(I*1e3)+"mA":(I*1e3).toFixed(1)+"mA";
  // 꼰 줄: 두 줄 사이 넓이가 번갈아 뒤집혀 잡음이 지워져요
  const twist=memo(n=>{ let a=0,b=0; for(let i=0;i<400;i++){ const x=(i+.5)/400, B=1/(1+((x-.4)/.22)**2); a+=B*Math.cos(Math.PI*n*x); b+=B; } return Math.abs(a/b); });
  const AREA=[["다른 벽 콘센트",3],["같은 멀티탭",.2],["신호를 빛으로",0]], hum=k=>2*Math.PI*60*.5e-6*AREA[k][1];
  const zap=S=>({I:S.kv*1e3/1500,E:.5*100e-12*(S.kv*1e3)**2,dead:!S.pr&&S.kv>2});
  // 칩이 전류를 확 당길 때 전원 전압. 긴 전선 100nH, 콘덴서 100nF, 칩 속 1nF
  const surge=memo(k=>{ const L=1e-7,R=.5,C0=1e-9,C=1e-7,Ls=[0,15e-9,1e-9][k],dt=2e-11; let v=5,vc=5,i=0,ic=0,low=5; const out=[]; for(let n=0;n<15000;n++){ const t=n*dt, I=t>5e-8&&t<1.8e-7?.2:0; i+=(5-R*i-v)/L*dt; if(k){ ic+=(vc-.1*ic-v)/Ls*dt; vc-=ic/C*dt; } v+=(i+ic-I)/C0*dt; low=Math.min(low,v); if(n%50===0) out.push(v); } return {low,out}; });
  const CAPS=["없음","멀리","바로 옆"];
  return {id:"ground",title:"땅과 잡음",sub:"0V를 어디로 정하고, 필요 없는 전기를 어디로 보낼까요?",legend:SIM,key:"접지 그라운드 GND 누전 차단기 꼬임선 트위스트 페어 접지 루프 험 정전기 ESD 디커플링 콘덴서",
    init:()=>({step:0,rf:0,mi:2,sp:0,gd:0,wt:1,lk:0,tw:0,ar:0,kv:8,pr:0,cp:0}),
    goals:[["0V 정하기",0],["돌아오는 길 나누기",1],["접지가 막는 감전",2],["누전 차단기",3],["꼬아 놓은 전선",4],["고리와 웅 소리",5],["정전기 막기",6],["칩 옆 작은 콘덴서",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["맨 아래",vt(level(S,0)),0],["가운데",vt(level(S,1)),0],["맨 위",vt(level(S,2)),0]]; if(s===1) return [["센서가 낸 전압","1V",0],["읽은 전압",f2(1+shift(S))+"V",1]]; if(s===2){ const t=touch(S); return [["겉면의 전압",t.v>=10?Math.round(t.v)+"V":t.v.toFixed(1)+"V",0],["사람을 지나는 전류",mA(t.I),1]]; } if(s===3) return [["새어 나간 전류",S.lk+"mA",0],["차단기",S.lk>=30?"내려감":"올라가 있음",1]]; if(s===4) return [["꼬인 횟수",S.tw+"번",0],["남은 잡음",pct(twist(S.tw)),1]]; if(s===5) return [["고리 넓이",AREA[S.ar][1]?AREA[S.ar][1]+"m²":"없음",0],["끼어든 전압",S.ar===2?"0V":Math.round(hum(S.ar)*1e6)+"µV",1]];
      if(s===6){ const z=zap(S); return [["정전기",num(S.kv*1e3)+"V",0],["순간 전류","약 "+amp(+z.I.toPrecision(2)),0],["칩",z.dead?"고장":"멀쩡",1]]; } return [["콘덴서",CAPS[S.cp],0],["가장 낮은 전압",f2(surge(S.cp).low)+"V",1]]; },
    steps:[
      {n:"0V 정하기",k:"직접 해보기",h:"0V는 우리가 고른 기준이에요",
       b:`<p>산의 높이는 바다에서부터 재죠. 전압도 <b>기준</b>이 있어야 말할 수 있어요. 9V 전지 두 개를 쌓고 기준을 옮겨 봐요.</p>`,
       c:S=>ctl(picks("0V로 삼을 곳","rf",REF,S.rf))+`<p>${["모두 0V보다 높아서 +9V와 +18V가 돼요.","위는 +9V, 아래는 <b>−9V</b>가 돼요. 마이너스는 기준보다 낮다는 뜻이에요.","나머지는 모두 마이너스가 돼요."][S.rf]} 두 곳의 차이는 그대로라서 달라지는 부품은 없어요.</p>`,
       r:`이 기준을 그라운드(GND)라고 불러요. 꼭 진짜 땅에 이어진 건 아니에요. 소리 회로는 가운데를 0V로 삼기도 해요.`,
       scene:S=>{ const a=seq(2,i=>part("battery","bt"+i,-170,0,{w:84,d:84,h:112,z:i*106})), xs=[20,130,240], B=xs.map((x,i)=>part("bar","t"+i,x,0,{w:42,d:42,h:16,m:i===S.rf?"steel":"sun",hit:["rf",i]})), zs=[4,108,218], W=xs.map((x,i)=>({p:i?[[-170+(i===1?44:0),0,zs[i]],[-170+(i===1?44:0),-60-i*30,zs[i]],[x,-60-i*30,zs[i]],[x,-60-i*30,2],[x,-22,2]]:[[-126,0,2],[-2,0,2]],tone:"road"})); return {B:[...a,...B],W:[...W,...gnd(xs[S.rf],30,2)],L:xs.map((x,i)=>({id:"v"+i,x,y:0,z:16,dy:-26,text:vt(level(S,i)),tone:i===S.rf?"ok":level(S,i)<0?"mute":"sun"})),V:[[240,80,0],[-170,0,235]]}; }},
      {n:"돌아오는 길",k:"직접 해보기",h:"길을 같이 쓰면 0V도 흔들려요",legend:"전지로 돌아오는 줄만 그렸어요. 함께 쓰는 줄은 0.1Ω이에요.",
       b:`<p>전선에도 작은 저항이 있어요. 모터의 큰 전류가 <b>돌아오는 길</b>을 센서와 함께 쓰면, 센서 자리의 0V가 조금 올라가요.</p>`,
       c:S=>ctl(range("모터 전류","mi",S.mi,0,3,.5,S.mi+"A","멈춤","힘껏")+picks("돌아오는 길","sp",["같이 쓰기","따로 두기"],S.sp))+`<p>${S.sp?"센서의 길에는 큰 전류가 없어서 <b>1V 그대로</b> 읽혀요.":S.mi?`${S.mi}A × 0.1Ω = <b>${f2(S.mi*.1)}V</b>만큼 틀려요. 모터가 돌 때마다 숫자가 흔들려요.`:"모터가 멈춰 있을 때는 맞아요. 전류를 올려 보세요."}</p>`,
       r:`그래서 길을 저마다 두고 한 점에서만 만나게 해요. 모양이 별 같아서 별 접지라고도 불러요.`,
       scene:S=>{ const a=part("battery","bat",-230,0), m=part("motor","mo",170,-90,{w:104,d:104,h:116,rot:S.mi*1.5,off:S.mi?0:1}), c=part("ic","ic",170,100,{text:"센서",fs:20}), bad=!S.sp&&S.mi>0; const W=S.sp?[{p:[[108,-90,2],[-230,-90,2],[-230,-36,2]],tone:"road",flow:fl(S.mi,2,4)},{p:[[104,100,2],[-230,100,2],[-230,36,2]],tone:"road",flow:{n:1,dur:9,tone:"acc"}}]:[{p:[[108,-90,2],[0,-90,2],[0,0,2]],tone:"road",flow:fl(S.mi,2,2)},{p:[[104,100,2],[0,100,2],[0,0,2]],tone:"road",flow:{n:1,dur:7,tone:"acc"}},{p:[[0,0,2],[-194,0,2]],tone:bad?"bad thick":"road",flow:fl(S.mi,2,3,bad?"bad":"sun")}]; return {B:[a,m,c],W,L:[{id:"b",x:-230,y:0,z:0,dy:48,text:"전지 (진짜 0V)",tone:"mute"},above(m,`모터 ${S.mi}A`),under(c,"읽은 값 "+f2(1+shift(S))+"V",{tone:bad?"bad":"ok"}),...(S.sp?[]:[{id:"j",x:-60,y:0,z:0,dy:24,text:bad?f2(shift(S))+"V 차이":"같이 쓰는 길",tone:bad?"bad":"mute"}])]}; }},
      {n:"접지",k:"직접 해보기",h:"세 번째 길이 사람을 지켜요",legend:"몸, 바닥, 땅의 저항은 설명을 위한 어림값이에요.",
       b:`<p>세탁기 속 전선 껍질이 벗겨져 쇠 겉면에 닿았어요. <b>접지선</b>은 겉면을 땅과 이어서, 새는 전기를 사람 대신 데려가요.</p>`,
       c:S=>{ const t=touch(S), k=t.I*1e3; return ctl(picks("접지선","gd",["없음","있음"],S.gd)+GAP+picks("사람","wt",FOOT.map(a=>a[0]),S.wt))+`<p>${k>=30?`<b>${mA(t.I)}</b>가 몸을 지나요. 심장이 멈출 수 있는 <b>아주 위험한</b> 세기예요.`:k>=10?`<b>${mA(t.I)}</b>예요. 근육이 굳어 손을 떼기 어려울 수 있어요.`:`전기는 대부분 접지선으로 가고, 사람에게는 <b>${mA(t.I)}</b>만 가요.${k<1?" 거의 못 느껴요.":" 찌릿한 정도예요."}`}</p>`; },
       r:`만졌을 때 찌릿한 가전제품은 바로 그만 쓰고, 어른에게 알려 점검을 받아요. 접지 자리가 있는 콘센트에 꽂아야 해요.`,
       scene:S=>{ const t=touch(S), dang=t.I>=.01, o=part("circuit1Home","out",-250,-70,{kind:"outlet",w:96,d:26,h:104}), w=part("circuit1Home","ws",-60,-20,{kind:"washer",w:124,d:112,h:160,st:"bad"}), p=part("person","pp",120,-20,{w:60,d:60,h:120,m:dang?"bad":"acc"}), e=part("circuit1Home","so",10,160,{kind:"soil",w:170,d:70,h:50}); return {B:[o,w,p,e],W:[{p:[[-200,-50,2],[-130,-50,2]],tone:"road",flow:fl(t.leak,.2,1)},{p:[[10,-20,2],[90,-20,2]],tone:dang?"bad":"mute",flow:t.I>.0005?fl(t.I,.03,1,dang?"bad":"sun"):null},{p:[[120,14,2],[120,160,2],[102,160,2]],tone:"mute",flow:dang?fl(t.I,.03,2,"bad"):null},...(S.gd?[{p:[[-60,44,2],[-60,160,30],[10,160,72]],tone:"acc",over:1},{p:[[-60,44,2],[-60,112,2]],tone:"road",flow:fl(t.leak,.2,2,"green")}]:[])],L:[under(o,"콘센트"),above(w,"겉면 "+(t.v>=10?Math.round(t.v):t.v.toFixed(1))+"V",{tone:t.v>30?"bad":"ok"}),above(p,mA(t.I),{tone:dang?"bad":"ok"}),under(e,"땅"),...(S.gd?[{id:"gl",x:-60,y:110,z:0,dy:-6,text:"접지선",tone:"ok"}]:[])]}; }},
      {n:"누전 차단기",k:"직접 해보기",h:"나간 만큼 돌아왔는지 세어 봐요",
       b:`<p>가게의 거스름돈처럼, 나간 전류와 돌아온 전류를 <b>견줘 봐요.</b> 차이가 나면 어딘가로 새는 거예요. 그때 곧바로 길을 끊어요.</p>`,
       c:S=>ctl(range("새는 전류","lk",S.lk,0,40,5,S.lk+"mA","안 샘","40mA"))+`<p>${(S.lk>=30?"5.000A가 나가려는데 ":"5.000A가 나가서 ")+(5-S.lk/1e3).toFixed(3)}A가 돌아와요. ${S.lk>=30?"<b>0.03초</b> 안에 차단기가 내려가요.":S.lk>15?"이쯤부터는 먼저 내려가는 것도 있어요.":S.lk?"아직은 내려가지 않는 작은 양이에요.":"딱 맞아요."}</p>`,
       r:`집에는 30mA에 0.03초 안에 끊는 것을 많이 써요. 욕실에는 더 예민한 15mA짜리를 써요. 시험 단추를 눌러 잘 내려가는지 가끔 확인해요.`,
       scene:S=>{ const off=S.lk>=30, b=part("breaker","br",-140,0,{w:120,d:70,h:160,open:off?1:S.lk>15?2:0}), w=part("circuit1Home","ws",170,0,{kind:"washer",w:112,d:104,h:146,st:S.lk?"bad":"ok"}), e=part("circuit1Home","so",250,150,{kind:"soil",w:120,d:60,h:40}), f=off?null:{n:3,dur:2,tone:"sun"}; return {B:[b,w,e],W:[{p:[[-72,-22,2],[106,-22,2]],tone:"road",flow:f},{p:[[106,24,2],[-72,24,2]],tone:"road",flow:f},{p:[[170,60,2],[170,150,2],[184,150,2]],tone:S.lk?"bad":"mute",flow:S.lk&&!off?{n:1,dur:+(60/S.lk).toFixed(1),tone:"bad"}:null}],L:[above(b,off?"내려감":"올라가 있음",{tone:off?"bad":"ok"}),under(b,"누전 차단기"),{id:"go",x:20,y:-22,z:0,dy:-24,text:off?"0A":"나간 5.000A",tone:"mute"},{id:"bk",x:10,y:24,z:0,dy:28,text:off?"끊김":`돌아온 ${(5-S.lk/1e3).toFixed(3)}A`,tone:off?"bad":S.lk?"sun":"mute"},{id:"lk",x:170,y:116,z:0,dy:14,text:S.lk&&!off?S.lk+"mA 새는 중":"땅으로 가는 길",tone:S.lk&&!off?"bad":"mute"}]}; }},
      {n:"꼬인 줄",k:"직접 해보기",h:"꼬기만 해도 잡음이 지워져요",
       b:`<p>모터 옆을 지나는 두 줄에는 잡음이 스며들어요. 두 줄을 <b>꼬면</b> 한 번은 이쪽, 한 번은 저쪽으로 스며들어 서로 지워 줘요.</p>`,
       c:S=>{ const k=twist(S.tw); return ctl(range("꼬인 횟수","tw",S.tw,0,12,1,S.tw+"번","나란히","촘촘히"))+`<p>안 꼰 줄에 견주어 잡음이 <b>${pct(k)}</b> 남았어요. ${!S.tw?"두 줄 사이 넓은 틈으로 잡음이 고스란히 들어와요.":k>.2?"아직 칸이 넓어서 다 지워지지 않아요.":"이웃한 칸끼리 거의 똑같이 받아서 잘 지워져요."}</p>`; },
       r:`랜선 속에는 이렇게 꼰 줄이 네 쌍 들어 있어요. 쌍마다 꼬는 촘촘함을 다르게 해서 쌍끼리도 덜 섞이게 해요.`,
       scene:S=>{ const n=S.tw, k=twist(n), wv=s=>seq(121,i=>{ const u=i/120; return [-230+u*400,60+s*26*Math.cos(Math.PI*n*u),24]; }), m=part("motor","mo",-70,-80,{w:110,d:110,h:120,rot:1}), r=rng(4), sc=part("monitor","sc",260,60,{w:150,d:64,h:134,data:seq(121,i=>.5+Math.sin(i/120*4*Math.PI)*.2+(r()-.5)*.6*k),st:k>.2?"bad":"ok"}); return {B:[m,sc],W:[{p:wv(1),tone:"acc",over:1},{p:wv(-1),tone:"sun",over:1},...[0,1].map(i=>({p:[[-90+i*50,-10,2],[-90+i*50,22,2]],tone:"bad",arrow:1}))],L:[above(m,"잡음을 내는 모터",{tone:"bad"}),{id:"w",x:-60,y:100,z:0,dy:22,text:"신호 줄 두 가닥",tone:"mute"},under(sc,k>.2?"지저분한 신호":"깨끗한 신호",{tone:k>.2?"bad":"ok"})]}; }},
      {n:"웅 소리",k:"직접 해보기",h:"땅으로 가는 길이 고리가 되면",
       b:`<p>컴퓨터와 스피커를 이었더니 ‘웅’ 소리가 나요. 신호 줄과 두 접지선이 <b>커다란 고리</b>를 만들어, 집 전기의 60번 떨림을 받아들인 거예요.</p>`,
       c:S=>ctl(picks("어떻게 이을까요?","ar",AREA.map(a=>a[0]),S.ar))+`<p>${[`고리 넓이가 3m²쯤이면 <b>${Math.round(hum(0)*1e6)}µV</b>가 끼어들어요. 조용할 때 귀에 거슬려요.`,`고리가 작아져서 ${Math.round(hum(1)*1e6)}µV로 줄었어요. 돈도 안 드는 방법이에요.`,"빛으로 보내면 전선이 이어지지 않아 고리가 없어요."][S.ar]}</p>`,
       r:`플러그의 접지 부분을 없애서 고리를 끊으면 안 돼요. 감전을 막는 길까지 사라져요. 집 안 자기장은 0.5µT로 어림했어요.`,
       scene:S=>{ const near=S.ar===1, x1=-160, x2=170, a=part("laptop","pc",x1,-70,{w:120,d:88,h:84}), sp=part("speaker","sp",x2,-70,{on:S.ar<2}), gy=near?70:150, o=near?[part("circuit1Home","tap",5,gy,{kind:"strip",w:230,d:46,h:18,n:3})]:[part("circuit1Home","o1",x1,gy,{kind:"outlet",w:76,d:22,h:80}),part("circuit1Home","o2",x2,gy,{kind:"outlet",w:76,d:22,h:80})], hot=S.ar===0, t=hot?"bad":"road"; const W=near?[{p:[[x1,-20,2],[x1,20,2],[-40,20,2],[-40,44,2]],tone:t},{p:[[x2,-36,2],[x2,20,2],[50,20,2],[50,44,2]],tone:t}]:[{p:[[x1,-20,2],[x1,gy-14,2]],tone:t},{p:[[x2,-36,2],[x2,gy-14,2]],tone:t}]; W.push({p:[[x1+68,-70,2],[x2-52,-70,2]],tone:S.ar===2?"sun":t,flow:{n:2,dur:2,tone:S.ar===2?"acc":"sun"}}); if(!near) W.push({p:[[x1+44,gy,2],[x2-44,gy,2]],tone:hot?"bad":"mute"}); return {B:[a,sp,...o],W,L:[above(a,"컴퓨터",{tone:"mute"}),above(sp,["웅~","거의 조용","조용"][S.ar],{tone:S.ar?"ok":"bad"}),{id:"lp",x:5,y:near?-25:40,z:0,dy:0,text:["넓은 고리 3m²","작은 고리 0.2m²","고리 없음"][S.ar],tone:S.ar?"mute":"bad"},{id:"g",x:5,y:gy,z:0,dy:near?74:30,text:near?"한 멀티탭":"벽 속 접지선",tone:"mute"}]}; }},
      {n:"정전기",k:"직접 해보기",h:"겨울 문고리의 따끔이 칩에게는 벼락",
       b:`<p>마른 날 카펫을 걸으면 몸에 수천 볼트가 쌓여요. 사람은 따끔하고 말지만, 칩 속 얇은 막은 <b>뚫릴 수 있어요.</b></p>`,
       c:S=>{ const z=zap(S); return ctl(range("몸에 쌓인 전압","kv",S.kv,1,15,1,num(S.kv*1e3)+"V","1,000V","15,000V")+picks("보호 부품","pr",["없음","있음"],S.pr))+`<p>${S.pr?"보호 부품이 순간적으로 길을 열어 <b>땅으로 흘려보내요.</b> 칩은 멀쩡해요.":z.dead?`${amp(+z.I.toPrecision(2))}가 칩으로 들이쳐요. 이 칩은 2,000V까지만 견뎌요.`:"칩이 견디는 2,000V 안쪽이에요."} ${S.kv<3?"사람은 거의 못 느껴요.":"사람도 따끔해요."}</p>`; },
       r:`사람을 100pF, 1.5kΩ으로 보는 시험 모형으로 계산했어요. 부품을 만질 땐 접지 손목 띠를 차요.`,
       scene:S=>{ const z=zap(S), p=part("person","pp",-240,-20,{w:64,d:64,h:130}), j=part("bar","jk",-70,-20,{w:60,d:50,h:34,m:"steel"}), c=part("ic","ic",190,-20,{w:130,d:78,h:38,text:z.dead?"×":"칩",fs:28,m:z.dead?"bad":"navy"}), v=part("resistor","tv",60,90,{w:120,d:40,h:40,c:"#2b2f36",bands:["은색"]}), B=[p,j,c,...(S.pr?[v]:[])], bolt={p:[[-222,-20,72],[-180,-26,84],[-172,-10,58],[-130,-26,66],[-122,-12,40],[-86,-20,36]],tone:"sun thick",over:1}; return {B,W:[bolt,{p:[[-36,-20,2],[118,-20,2]],tone:"road",flow:S.pr?null:{n:2,dur:.9,tone:z.dead?"bad":"sun"}},...(S.pr?[{p:[[-10,-20,2],[-10,90,2],[8,90,2]],tone:"road",flow:{n:1,dur:.8,tone:"sun"}},{p:[[112,90,2],[150,90,2]],tone:"road"},...gnd(150,90,2)]:[])],L:[above(p,num(S.kv*1e3)+"V",{tone:"sun"}),under(j,"꽂는 곳"),above(c,z.dead?"고장":"멀쩡",{tone:z.dead?"bad":"ok",dy:-44}),...(S.pr?[under(v,"보호 부품",{tone:"ok"})]:[])],V:[[150,110,-40]]}; }},
      {n:"작은 콘덴서",k:"직접 해보기",h:"칩 바로 옆에 물통을 하나 둬요",
       b:`<p>칩은 전류를 갑자기 확 당겨요. 먼 전원에서는 <b>제때 못 와서</b> 전압이 푹 꺼져요. 그래서 작은 콘덴서를 옆에 두고 먼저 꺼내 써요.</p>`,
       c:S=>{ const q=surge(S.cp); return ctl(picks("0.1µF 콘덴서","cp",CAPS,S.cp))+`<p>가장 낮을 때 <b>${f2(q.low)}V</b>예요. ${["5V가 이만큼 꺼지면 칩이 멈추거나 엉뚱하게 움직여요.","조금 나아졌지만, 콘덴서까지 가는 긴 길이 발목을 잡아요.","거의 흔들리지 않아요. <b>가까울수록</b> 빨리 도와줘요."][S.cp]}</p>`; },
       r:`이 콘덴서를 디커플링 콘덴서라고 해요. 기판에서 칩마다 전원 다리 옆에 붙어 있는 작은 부품이 바로 이거예요.`,
       scene:S=>{ const q=surge(S.cp), a=part("battery","bat",-270,30), c=part("ic","ic",60,30,{w:130,d:80,h:38,text:"칩",fs:28}), k=S.cp?part("cap","cp",[0,-160,-75][S.cp],30,{w:52,d:52,h:84,q:.8}):null, sc=part("monitor","sc",190,-110,{w:220,d:70,h:170,data:q.out.map(v=>(v-1.5)/5),st:["bad","busy","ok"][S.cp]}); return {B:[a,c,sc,...(k?[k]:[])],W:[{p:[[-236,30,2],[-12,30,2]],tone:"road",flow:{n:3,dur:3,tone:"sun"}}],L:[under(a,"5V 전원"),under(c,"전류를 확 당겨요",{tone:"mute"}),...(k?[under(k,CAPS[S.cp],{tone:S.cp===2?"ok":"sun"})]:[]),above(sc,"칩이 받는 전압"),{id:"lo",x:250,y:-70,z:0,dy:70,text:`최저 ${f2(q.low)}V`,tone:["bad","sun","ok"][S.cp]}]}; }}
    ]};
})();
