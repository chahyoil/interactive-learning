"use strict";
/* ═════════ 4장 컴퓨터 속 한글 ═════════
   기존 KEEP["unicode"]에 단계를 이어 붙이고, 글꼴(FONT4, id "font"), ENCODE, COLLATE, JAMOSEARCH, SPEECH를 써요.
   lesson.js가 이미 FONT라는 이름을 쓰고 있어서 글꼴 레슨 상수만 FONT4로 두었어요. */

/* ───────── 새 부품 두 개: 마이크, 스피커 ───────── */
ART.hangul4Mic=(w,d,h,o)=>{ const m=mat(o,"navy"), x=w/2, y=d/2, [a,b]=P(x,y,h*.74), q=v=>v.toFixed(1);
  return cyl(x,y,0,w*.4,5,MAT.steel)+cyl(x,y,5,3,h*.4,MAT.steel)+cyl(x,y,h*.42,w*.3,h*.36,m)+cyl(x,y,h*.6,w*.32,4,MAT.steel)
    +(o.on?[18,30].map(r=>`<path class="i" d="M${q(a+r*.8)} ${q(b-r*.6)}a${r} ${r} 0 0 1 0 ${q(r*1.2)}" style="fill:none;stroke:var(--sun-d);stroke-width:2.200"/>`).join(""):""); };
SIZE.hangul4Mic=[60,60,112];
ART.hangul4Speaker=(w,d,h,o)=>{ const m=mat(o,"navy"), q=v=>v.toFixed(1), [a,b]=P(w,d/2,h*.5),
    ring=(cx,cz,r,f)=>pg(Array.from({length:16},(_,i)=>[cx+r*Math.cos(i/16*6.2832),d,cz+r*Math.sin(i/16*6.2832)]),f,NOL);
  return cube(0,0,0,w,d,h,m)+ring(w/2,h*.76,w*.13,"#16203a")+ring(w/2,h*.34,w*.3,"#16203a")+ring(w/2,h*.34,w*.17,"#46536c")+ring(w/2,h*.34,w*.06,"#16203a")
    +(o.on?[16,28].map(r=>`<path class="i" d="M${q(a+r*.5)} ${q(b-r)}a${r*1.6} ${r*1.6} 0 0 1 0 ${q(r*2)}" style="fill:none;stroke:var(--sun-d);stroke-width:2.200"/>`).join(""):""); };
SIZE.hangul4Speaker=[76,52,104];

const [FONT4,ENCODE,COLLATE,JAMOSEARCH,SPEECH]=(()=>{
/* ───────── 한글 계산 도우미 ───────── */
const CHO=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG=[..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG=["",..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const BASE=0xAC00, isH=ch=>ch>="가"&&ch<="힣", cp=ch=>ch.codePointAt(0);
const split=ch=>{ const n=cp(ch)-BASE; return [Math.floor(n/588),Math.floor(n%588/28),n%28]; };
const mk=(c,v,t="")=>String.fromCharCode(BASE+(CHO.indexOf(c)*21+JUNG.indexOf(v))*28+JONG.indexOf(t));
const cho=ch=>isH(ch)?CHO[split(ch)[0]]:ch, chos=s=>[...s].map(cho).join("");
const hex=n=>n.toString(16).toUpperCase(), hx=n=>hex(n).padStart(2,"0"), won=n=>n.toLocaleString("ko-KR");
const tile=(id,x,y,top,o={})=>({id,x,y,z:0,w:52,d:52,h:20,top,ts:26,...o});
const lab=(id,x,y,z,dy,text,tone)=>({id,x,y,z,dy,text,...(tone?{tone}:{})});
// 윗면 글자가 큰 타일 위의 이름표는 글자보다 더 높이 띄워요
const up=(b,text,o={})=>above(b,text,{dy:-((b.ts||20)*.8+30),...o});
const U8=s=>[...new TextEncoder().encode(s)];
const dec=(lb,b)=>{ try{ return new TextDecoder(lb).decode(Uint8Array.from(b)); }catch(e){ return "?"; } };
// 표 두 개: 완성형(EUC-KR) 2,350자와 확장 11,172자. 브라우저가 가진 표를 읽어서 만들어요.
const TAB=(()=>{ const uhc=new Map(), euc=new Map(); try{ const d=new TextDecoder("euc-kr"); for(let a=0x81;a<=0xFE;a++) for(let b=0x41;b<=0xFE;b++){ const s=d.decode(Uint8Array.of(a,b)); if(s.length===1&&isH(s)){ uhc.set(s,[a,b]); if(a>=0xB0&&a<=0xC8&&b>=0xA1) euc.set(s,[a,b]); } } }catch(e){} return {uhc,euc}; })();
// 문자열을 표 방식대로 바이트로. 표에 없는 글자가 있으면 null
const encB=(s,tb)=>{ if(tb==="utf8") return U8(s); const out=[]; for(const ch of s){ if(cp(ch)<128){ out.push(cp(ch)); continue; } const b=(tb==="uhc"?TAB.uhc:TAB.euc).get(ch); if(!b) return null; out.push(...b); } return out; };
const hexes=b=>b?b.map(hx).join(" "):"없음";

/* 두벌식 조합: 영문 글쇠 → 자모 → 글자 */
const MIX={"ㅘ":"ㅗㅏ","ㅙ":"ㅗㅐ","ㅚ":"ㅗㅣ","ㅝ":"ㅜㅓ","ㅞ":"ㅜㅔ","ㅟ":"ㅜㅣ","ㅢ":"ㅡㅣ"}, CAT=Object.fromEntries(Object.entries(MIX).map(([k,v])=>[v,k]));
const PAIR={"ㄳ":"ㄱㅅ","ㄵ":"ㄴㅈ","ㄶ":"ㄴㅎ","ㄺ":"ㄹㄱ","ㄻ":"ㄹㅁ","ㄼ":"ㄹㅂ","ㄽ":"ㄹㅅ","ㄾ":"ㄹㅌ","ㄿ":"ㄹㅍ","ㅀ":"ㄹㅎ","ㅄ":"ㅂㅅ"}, TWIN=Object.fromEntries(Object.entries(PAIR).map(([k,v])=>[v,k]));
const KB={q:"ㅂ",w:"ㅈ",e:"ㄷ",r:"ㄱ",t:"ㅅ",y:"ㅛ",u:"ㅕ",i:"ㅑ",o:"ㅐ",p:"ㅔ",a:"ㅁ",s:"ㄴ",d:"ㅇ",f:"ㄹ",g:"ㅎ",h:"ㅗ",j:"ㅓ",k:"ㅏ",l:"ㅣ",z:"ㅋ",x:"ㅌ",c:"ㅊ",v:"ㅍ",b:"ㅠ",n:"ㅜ",m:"ㅡ"};
function compose(keys){
  let out="", c="", v="", t=""; const flush=()=>{ out+=c&&v?mk(c,v,t):c||v; c=v=t=""; };
  for(const k of keys){
    if(!JUNG.includes(k)){ if(v&&c&&!t&&JONG.includes(k)) t=k; else if(t&&TWIN[t+k]) t=TWIN[t+k]; else { flush(); c=k; } }
    else if(t){ const p=PAIR[t], go=p?p[1]:t; t=p?p[0]:""; flush(); c=go; v=k; }
    else if(v&&CAT[v+k]) v=CAT[v+k]; else { if(v) flush(); v=k; } }
  flush(); return out;
}
const typeKo=en=>compose([...en].map(k=>KB[k]||k));

/* ═════════ 기존 unicode에 이어 붙이는 두 단계 ═════════ */
{ const U=KEEP["unicode"];
  if(U){
    const JW=["사과","학교","나무","책","바람","물","강","우유"];
    more(U,{init:{ed:0,jw:0},acts:{edA:S=>{ S.ed=0; },edB:S=>{ S.ed=10588; },edC:S=>{ S.ed=11171; }},
      goals:[["처음과 끝 번호",0],["받침이 있는지 알아내기",1]],steps:[
      {n:"처음과 끝",k:"직접 해보기",h:"11,172자는 빈틈없이 이어져요",legend:"유니코드 표대로 실제 계산한 값이에요.",
       b:`<p>한글 글자 번호는 빈틈없이 이어져요. 처음 ‘가’는 44,032번, 끝 ‘힣’은 55,203번이라 모두 11,172자예요.</p>`,
       c:S=>{ const n=S.ed, code=BASE+n; return ctl(range("가에서 몇 칸 떨어졌나요?","ed",n,0,11171,1,won(n)+"칸","가","힣")+act("edA","처음 ‘가’")+act("edB","‘한’",1)+act("edC","끝 ‘힣’",1))+`<p>${won(BASE)} + ${won(n)} = <b>${won(code)}</b>번이 ‘${String.fromCharCode(code)}’예요.</p>`; },
       r:`번호가 이 범위 안이면 한글 글자로 봐요.`,
       hud:S=>[["글자",String.fromCharCode(BASE+S.ed),1],["번호",`${won(BASE+S.ed)} (U+${hex(BASE+S.ed)})`,0]],
       scene:S=>{ const n=S.ed, code=BASE+n, x=-250+n/11171*500, a=tile("uf0",-310,-60,"가",{tone:"sun",h:30}), z=tile("uf1",270,-60,"힣",{tone:"sun",h:30}), m=tile("umk",x-26,40,String.fromCharCode(code),{tone:"acc",h:40,ts:30});
         return {B:[a,z,{id:"urail",x:-250,y:-48,z:0,w:500,d:28,h:6},m],V:[[-310,-60,0],[322,92,0]],L:[above(a,"44,032번",{tone:"sun"}),above(z,"55,203번",{tone:"sun"}),under(m,won(code)+"번",{tone:"sun"})]}; }},
      {n:"받침 있나?",k:"직접 해보기",h:"나머지로 받침을 알아내요",legend:"유니코드 표대로 실제 계산한 값이에요.",
       b:`<p>글자 번호에서 44,032를 빼고 <b>28로 나눈 나머지</b>가 0이면 받침이 없어요. ‘은·는’, ‘이·가’를 고르는 프로그램이 이렇게 해요.</p>`,
       c:S=>{ const w=JW[S.jw], last=w.at(-1), n=cp(last)-BASE, t=n%28; return ctl(picks("낱말","jw",JW,S.jw))+`<p>‘${last}’는 ${won(n)} ÷ 28의 나머지가 <b>${t}</b>이에요. ${t?`받침 ${JONG[t]}이 있어요.`:"받침이 없어요."}</p><p>${w}${t?"은":"는"} · ${w}${t?"이":"가"} · ${w}${t?"을":"를"} · ${w}${!t||t===8?"로":"으로"}</p>`; },
       r:`‘으로·로’는 받침이 없거나 ㄹ일 때 ‘로’를 써요. ㄹ은 끝소리 번호가 8이에요.`,
       hud:S=>{ const last=JW[S.jw].at(-1), t=(cp(last)-BASE)%28; return [["끝 글자 번호",won(cp(last)),0],["28로 나눈 나머지",String(t),1]]; },
       scene:S=>{ const w=JW[S.jw], last=w.at(-1), t=(cp(last)-BASE)%28, a=[...w], josa=w+(t?"은":"는"),
           B=a.map((c,i)=>tile("jw"+i,-250+i*70,-60,c,{tone:i===a.length-1?"sun":"",h:i===a.length-1?34:20,w:56,d:56,ts:30})),
           bar={id:"jbar",x:-50,y:-56,z:0,w:56,d:48,h:Math.max(6,10+t*7),tone:t?"acc":"ghost",grow:1},
           res={id:"jres",x:70,y:-72,z:0,w:200,d:62,h:70,face:josa,fs:44,tone:"sun"};
         return {B:[...B,bar,res],V:[[-250,-60,0],[270,0,100]],W:[{p:[[30,-30,4],[60,-30,4]],tone:"solid",arrow:1}],L:[above(bar,"나머지 "+t,{tone:t?"sun":"mute"}),above(B[a.length-1],"끝 글자",{tone:"mute"})]}; }}
    ]});
    const i1=U.init;
    U.init=()=>{ const s=i1(); Object.defineProperty(s,"key",{set(k){ if(this.free.length<12) this.free+=k; },enumerable:true,configurable:true}); return s; };
  }
}

/* ═════════ 글꼴 속 11,172자 ═════════ */
const FONTL=(()=>{
  const GL=[..."가나다라마바사아자차카타파하한글"], PC=["ㄱ","ㅎ","ㅂ","ㅅ"], PV=["ㅏ","ㅗ","ㅣ"], PJ=["","ㄴ","ㄹ"], VR=[1,2,4,8];
  const gam=(id,x,z,w,h,o={})=>{ const k=Math.max(9,Math.min(w,h)*.2); return prism(id,[[x-100,z+h],[x-100+w,z+h],[x-100+w,z],[x-100+w-k,z],[x-100+w-k,z+h-k],[x-100,z+h-k]],{axis:"y",y:-6,t:12,...o}); };
  const bar=(id,x,z,w,h,o={})=>prism(id,[[x-100,z],[x-100+w,z],[x-100+w,z+h],[x-100,z+h]],{axis:"y",y:-6,t:12,...o});
  // 200×200 칸 안에서 첫소리(ㄱ)가 차지하는 곳. 어림해서 그린 모양이에요.
  const LAY=[{ch:"가",c:[14,14,84,172],v:[[122,14,16,172],[138,90,30,14]]},{ch:"각",c:[14,76,84,110],v:[[122,76,16,110],[138,120,30,14]],t:[50,14,100,46]},
    {ch:"고",c:[14,104,172,82],v:[[14,56,172,16],[92,72,16,30]]},{ch:"곡",c:[14,132,172,54],v:[[14,98,172,14],[92,112,16,18]],t:[50,14,100,50]}];
  const WT=[["가늘게",.06],["보통",.09],["굵게",.13]], gap=S=>{ const st=S.sz*WT[S.wt][1]; return (S.sz-6*st)/5; }, f1=v=>(Math.round(v*10)/10).toFixed(1);
  const TXT=["한글날","iiWW","한i글W"], LW={i:.28,W:.95}, wid=(c,mono)=>isH(c)?1:mono?.5:(LW[c]??.55), CN=[100,2350,11172];
  const fmt=v=>v>=1e6?f1(v/1e6)+"MB":Math.round(v/1e3)+"KB", hrs=(n,S)=>n*S.mn*(S.vr?3:1)/60;
  const steps=[
    {n:"글꼴 서랍",k:"직접 해보기",h:"번호를 주면 모양을 꺼내요",legend:"서랍 하나가 글자 하나예요. 실제 파일은 번호와 모양을 짝지은 표로 되어 있어요.",
     b:`<p>글꼴 파일은 <b>번호마다 글자 모양을 담은 서랍장</b>이에요. 컴퓨터가 번호를 말하면 그 서랍의 모양을 꺼내 화면에 그려요.</p>`,
     c:S=>{ const ch=GL[S.fi]; return ctl(range("어느 글자를 꺼낼까요?","fi",S.fi,0,15,1,ch,"가","글"))+`<p><b>${won(cp(ch))}</b>번을 말하니 ‘${ch}’ 모양이 나왔어요.</p>`; },
     r:`모양은 곡선의 점들로 적혀 있어서, 크게 늘려도 매끈하게 그려져요.`,
     hud:S=>[["글자",GL[S.fi],1],["번호",won(cp(GL[S.fi])),0]],
     scene:S=>{ const ch=GL[S.fi], d=part("drawers","fdw",-200,0,{r:4,c:4,open:S.fi,w:150,d:70,h:130}), m=part("monitor","fmo",170,0,{text:ch,fs:64,w:140,h:116});
       return {B:[d,m],V:[[-200,0,160],[170,0,0]],L:[above(d,"글꼴 파일"),above(m,"화면"),lab("fno",-20,0,40,-34,won(cp(ch))+"번","sun")],W:[{...link(d,m),flow:go2(1.2,"sun",2)}]}; }},
    {n:"따로 그리기",k:"직접 해보기",h:"11,172자를 하나씩 그리면?",legend:EX,
     b:`<p>글자를 하나씩 모두 그리면 11,172장이에요. 한 글자에 걸리는 시간을 늘려 보세요.</p>`,
     c:S=>{ const h1=hrs(11172,S), h2=hrs(67,S); return ctl(range("한 글자를 그리는 시간","mn",S.mn,1,10,1,S.mn+"분","1분","10분")+picks("글꼴 벌 수","vr",["한 벌","세 벌(굵기 셋)"],S.vr))+`<p>11,172 × ${S.mn}분${S.vr?" × 3":""} = <b>${num(h1)}시간</b>이에요. 하루 8시간씩 해도 약 ${num(h1/8)}일이에요.</p>`; },
     r:`그래서 글꼴 회사는 자주 쓰는 글자부터 다듬고, 조각을 합치는 방법을 함께 써요.`,
     hud:S=>[["따로 그리기",num(hrs(11172,S))+"시간",0],["조각 67개만",num1(hrs(67,S))+"시간",1]],
     scene:S=>{ const u=200/5586, h1=hrs(11172,S), h2=hrs(67,S), a=part("bar","fb1",-120,0,{w:90,d:80,h:Math.max(4,h1*u),m:"bad",grow:1}), b=part("bar","fb2",120,0,{w:90,d:80,h:Math.max(4,h2*u),m:"green",grow:1});
       return {B:[a,b],V:[[-120,0,215]],L:[above(a,num(h1)+"시간",{tone:"bad"}),above(b,num1(h2)+"시간",{tone:"ok"}),under(a,"글자마다 따로"),under(b,"조각 67개만")]}; }},
    {n:"조각만 그리기",k:"직접 해보기",h:"조각 67개로 모두 만들어요",legend:"첫소리 19, 가운뎃소리 21, 끝소리 27(‘없음’ 빼고)을 더한 값이에요.",
     b:`<p>글자 대신 <b>소리 조각</b>만 그려요. 첫소리 19 + 가운뎃소리 21 + 끝소리 27 = 67개예요. 조각마다 몇 가지 모양을 그릴까요?</p>`,
     c:S=>{ const k=VR[S.vr3], t=67*k; return ctl(picks("조각 하나당 모양","vr3",VR.map(v=>v+"가지"),S.vr3))+`<p>조각은 모두 <b>${t}개</b>예요. 따로 그릴 때의 ${(t/11172*100).toFixed(1)}%뿐이에요.</p>`; },
     r:`모음에 따라 첫소리 모양을 달리해야 예뻐서, 실제로는 조각마다 여러 가지 모양을 그려요.`,
     hud:S=>[["필요한 조각",67*VR[S.vr3]+"개",1],["따로 그리면","11,172개",0]],
     scene:S=>{ const k=VR[S.vr3], u=.8, a=part("bar","fc1",-280,0,{w:64,d:60,h:19*k*u,m:"sun",grow:1}), b=part("bar","fc2",-160,0,{w:64,d:60,h:21*k*u,m:"acc",grow:1}), c=part("bar","fc3",-40,0,{w:64,d:60,h:27*k*u,m:"violet",grow:1}), t=part("bar","fc4",90,0,{w:64,d:60,h:67*k*u,m:"green",grow:1}), z=part("bar","fc5",230,0,{w:64,d:60,h:215,m:"bad"});
       return {B:[a,b,c,t,z],V:[[-280,0,230],[230,0,0]],L:[above(a,"첫 "+19*k),under(b,"가운데 "+21*k),above(c,"끝 "+27*k),under(t,"합계 "+67*k,{tone:"ok"}),above(z,"따로 11,172",{tone:"bad"})]}; }},
    {n:"조각 모으기",k:"직접 해보기",h:"조각 셋을 겹쳐 글자 하나",
     b:`<p>글꼴은 첫소리, 가운뎃소리, 끝소리 조각을 <b>꺼내 겹쳐 그려서</b> 글자 하나를 만들어요. 조각을 골라 보세요.</p>`,
     c:S=>{ const g=mk(PC[S.pc],PV[S.pv],PJ[S.pj]); return ctl(picks("첫소리","pc",PC,S.pc)+picks("가운뎃소리","pv",PV,S.pv)+picks("끝소리","pj",PJ.map(t=>t||"없음"),S.pj))+`<p>${PC[S.pc]} + ${PV[S.pv]}${PJ[S.pj]?" + "+PJ[S.pj]:""} = <b>${g}</b>, ${won(cp(g))}번 글자예요.</p>`; },
     hud:S=>{ const g=mk(PC[S.pc],PV[S.pv],PJ[S.pj]); return [["만든 글자",g,1],["번호",won(cp(g)),0]]; },
     scene:S=>{ const t=PJ[S.pj], g=mk(PC[S.pc],PV[S.pv],t), o={w:60,d:60,ts:34,h:24}, a=tile("fa",-300,-50,PC[S.pc],{...o,tone:"sun"}), b=tile("fb",-200,-50,PV[S.pv],{...o,tone:"acc"}), c=tile("fc",-100,-50,t||"없음",{...o,tone:t?"":"ghost",ts:t?34:18}), r={id:"fres",x:50,y:-65,z:0,w:140,d:80,h:90,face:g,fs:70,tone:"sun"};
       return {B:[a,b,c,r],V:[[-300,-50,0],[190,0,100]],W:[{p:[[-20,-20,4],[40,-20,4]],tone:"solid",arrow:1}],L:[under(a,"첫소리"),under(b,"가운뎃소리"),under(c,"끝소리"),above(r,won(cp(g))+"번",{tone:"sun"})]}; }},
    {n:"자리 바뀜",k:"직접 해보기",h:"받침이 생기면 칸이 좁아져요",legend:EX,
     b:`<p>같은 첫소리 ㄱ도 글자마다 <b>크기와 모양</b>이 달라요. 모음이 가로로 긴지, 받침이 있는지에 따라 칸이 바뀌어요.</p>`,
     c:S=>{ const l=LAY[S.ly]; return ctl(picks("글자","ly",LAY.map(x=>x.ch),S.ly))+`<p>‘${l.ch}’의 첫소리는 칸의 가로 <b>${l.c[2]/2}%</b>, 세로 <b>${l.c[3]/2}%</b>를 써요.</p>`; },
     r:`그래서 글꼴은 조각을 한 가지 모양으로 찍지 않고, 글자에 맞게 모양을 골라 써요.`,
     hud:S=>[["글자",LAY[S.ly].ch,1],["첫소리 칸",`${LAY[S.ly].c[2]/2}% × ${LAY[S.ly].c[3]/2}%`,0]],
     scene:S=>{ const l=LAY[S.ly], B=[{id:"fem",x:-100,y:-30,z:0,w:200,d:12,h:200,tone:"ghost thin"},gam("fcho",l.c[0],l.c[1],l.c[2],l.c[3],{tone:"sun"}),bar("fv1",...l.v[0],{tone:"acc"}),bar("fv2",...l.v[1],{tone:"acc"})];
       if(l.t) B.push(gam("fjo",...l.t,{tone:""}));
       B.push({id:"fch",x:150,y:-45,z:0,w:100,d:60,h:80,face:l.ch,fs:60,tone:"sun"});
       return {B,V:[[-100,-30,0],[250,-30,200]],L:[lab("fl1",0,-24,200,-34,`첫소리 칸 ${l.c[2]/2}% × ${l.c[3]/2}%`,"sun")]}; }},
    {n:"크기와 굵기",k:"직접 해보기",h:"작게 줄이면 획이 붙어요",legend:"획 두께를 글자 크기의 6~13%로 본 단순한 계산이에요.",
     b:`<p>화면은 작은 점(픽셀)으로 되어 있어요. 가로줄이 여섯 줄 쌓인 글자는 줄 사이 <b>틈</b>이 1픽셀보다 좁으면 붙어 보이기 쉬워요.</p>`,
     c:S=>{ const g=gap(S), st=S.sz*WT[S.wt][1]; return ctl(range("글자 크기","sz",S.sz,8,40,2,S.sz+"px","작게","크게")+picks("굵기","wt",WT.map(w=>w[0]),S.wt))+`<p>획 두께 ${f1(st)}px, 줄 사이 틈 <b>${f1(g)}px</b>. ${g<1?"틈이 좁아서 줄이 붙어 보여요.":"줄이 따로따로 보여요."}</p>`; },
     r:`작은 글자를 또렷하게 보이려고 글꼴 파일에 점 맞추기 정보를 넣기도 해요.`,
     hud:S=>[["글자 크기",S.sz+"px",0],["줄 사이 틈",f1(gap(S))+"px",gap(S)<1?1:0]],
     scene:S=>{ const g=gap(S), st=S.sz*WT[S.wt][1], m=part("monitor","fmo2",-140,0,{text:"한글",fs:Math.round(S.sz*1.2+10),w:150,h:124}), a=part("bar","fs1",110,0,{w:60,d:60,h:Math.max(4,st*30),m:"steel",grow:1}), b=part("bar","fs2",230,0,{w:60,d:60,h:Math.max(4,g*30),m:g<1?"bad":"green",grow:1});
       return {B:[m,a,b],V:[[-140,0,150],[230,0,100]],L:[under(m,"글자 크기 "+S.sz+"px"),above(a,"획 "+f1(st)+"px"),under(b,"틈 "+f1(g)+"px",{tone:g<1?"bad":"ok"})]}; }},
    {n:"칸 맞추기",k:"직접 해보기",h:"한글은 한 칸, 알파벳은 제각각",legend:"알파벳의 폭은 글꼴마다 달라서 어림값으로 그렸어요.",
     b:`<p>한글은 어느 글자나 같은 크기의 네모 칸(<b>1em</b>)에 앉아요. 알파벳은 i처럼 좁은 글자와 W처럼 넓은 글자가 섞여 있어요.</p>`,
     c:S=>{ const t=[...TXT[S.tx]], tot=t.reduce((s,c)=>s+wid(c,S.md),0); return ctl(picks("글","tx",TXT,S.tx)+picks("칸 규칙","md",["글자마다 다른 폭","알파벳은 반 칸"],S.md))+`<p>폭을 모두 더하면 <b>${tot.toFixed(2).replace(/\.?0+$/,"")}em</b>이에요. ${S.md?"알파벳을 반 칸으로 고정하면 줄이 가지런해져요.":"글자마다 폭이 달라서 줄 끝이 들쭉날쭉해요."}</p>`; },
     hud:S=>{ const t=[...TXT[S.tx]]; return [["글",TXT[S.tx],0],["전체 폭",t.reduce((s,c)=>s+wid(c,S.md),0).toFixed(2).replace(/\.?0+$/,"")+"em",1]]; },
     scene:S=>{ const t=[...TXT[S.tx]], U=56, g=6, tot=t.reduce((s,c)=>s+wid(c,S.md)*U+g,-g); let x=-tot/2;
       const B=t.map((c,i)=>{ const w=Math.max(14,wid(c,S.md)*U), b=tile("fw"+i,x,-30,c,{w,d:56,h:24,ts:isH(c)?30:24,tone:isH(c)?"sun":"acc"}); x+=w+g; return b; });
       return {B,V:[[-tot/2,-30,0],[tot/2,26,60]],L:[]}; }},
    {n:"파일 크기",k:"직접 해보기",h:"글자가 많을수록 파일이 커져요",legend:"글자 하나에 점 1개당 4바이트로 어림했어요. 막대 높이는 10배마다 일정하게 올라가요.",
     b:`<p>글꼴 디자이너는 대표 글자부터 그리고 조각을 합쳐 나머지를 만든 뒤 다듬어요. 파일에는 곡선의 점이 적히니, 점이 많고 글자가 많을수록 커져요.</p>`,
     c:S=>{ const n=CN[S.cn], v=n*S.pt*4; return ctl(range("글자 하나의 점 수","pt",S.pt,20,200,20,S.pt+"개","적게","많게")+picks("담는 글자","cn",CN.map(v=>won(v)+"자"),S.cn))+`<p>${won(n)} × ${S.pt}점 × 4바이트 = <b>${fmt(v)}</b>이에요.</p>`; },
     r:`웹 글꼴은 쓰는 글자만 골라 담아 크기를 줄이기도 해요. 실제 파일은 압축 때문에 이 셈보다 작아요.`,
     hud:S=>[["글자 수",won(CN[S.cn])+"자",0],["파일 크기",fmt(CN[S.cn]*S.pt*4),1]],
     scene:S=>{ const B=CN.map((n,i)=>part("bar","fz"+i,-170+i*170,0,{w:80,d:70,h:Math.max(8,(Math.log10(n*S.pt*4)-3)*50+8),m:i===S.cn?"sun":"steel",grow:1}));
       return {B,V:[[0,0,230]],L:[...B.map((b,i)=>above(b,fmt(CN[i]*S.pt*4),{tone:i===S.cn?"sun":"mute"})),...B.map((b,i)=>under(b,won(CN[i])+"자"))]}; }}
  ];
  return {id:"font",title:"글꼴 속 11,172자",sub:"글꼴 파일에는 무엇이 들어 있고, 그 많은 글자를 어떻게 그릴까요?",legend:EX,key:"글꼴 폰트 서체 명조 고딕 조합 완성형 픽셀 em 서브셋",
    init:()=>({step:0,fi:14,mn:5,vr:0,vr3:0,pc:1,pv:0,pj:1,ly:0,sz:16,wt:1,tx:0,md:0,pt:60,cn:1}),enter:S=>{}, acts:{},
    goals:[["번호로 모양 꺼내기",0],["따로 그리기와 조각 그리기",1],["조각을 모아 글자 만들기",3],["받침 따라 달라지는 칸",4],["크기와 파일 크기",5]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ═════════ 깨진 글자 ═════════ */
const ENCL=(()=>{
  const TB=[["UTF-8","utf-8"],["EUC-KR","euc-kr"],["서유럽 표","windows-1252"]], ST=["utf8","euc"], W3=["한글","가나다"];
  const CS=[["안녕하세요",0,1],["한글",1,2],["가나다",0,2]], SAM=["가","한","꽃","똠","뷁","쏘"], SAM5=[..."가한글꽃닭쌀값똠뷁쫑꿇쀍"], CH7=["A","가","한","😀"], TS=()=>[TAB.euc.size||2350,TAB.uhc.size||11172];
  const bl=v=>won(v)+"바이트", rd3=(S)=>{ const w=W3[S.w3], b=encB(w,ST[S.sv]); return {w,b,t:dec(TB[S.rd][1],b)}; };
  const steps=[
    {n:"달랐던 번호표",k:"개념",h:"같은 파일, 다른 글자",legend:"실제 EUC-KR 값을 세 가지 표로 읽은 결과예요.",
     b:`<p>같은 파일이라도 컴퓨터가 <b>어느 번호표로 읽느냐</b>에 따라 다른 글자가 나와요. 예전에는 나라마다, 회사마다 번호표가 달랐어요.</p>`,
     r:`한글만 해도 완성형과 조합형이 맞섰어요. 완성형은 자주 쓰는 글자마다 번호를 붙이고, 조합형은 조각을 이어 붙였어요.`,
     hud:S=>[["파일의 값","C7 D1 B1 DB",0],["읽는 방법","셋",1]],
     scene:S=>{ const by=encB("한글","euc"), d=part("doc","edoc",-290,0,{w:70,d:26,h:90,m:"white"}), L3=[1,2,0].map((r,i)=>part("laptop","elp"+i,70,(i-1)*150,{w:100,d:76,h:78,ui:"blank",text:dec(TB[r][1],by),fs:22}));
       return {B:[d,...L3],V:[[-290,0,0],[70,-170,90],[70,170,0]],L:[under(d,"값 "+hexes(by),{tone:"sun"}),...L3.map((l,i)=>above(l,[TB[1][0],TB[2][0],TB[0][0]][i]+"로 읽기"))],W:L3.map(l=>({...link(d,l,{at:-110}),flow:go2(1.4,"sun",2)}))}; }},
    {n:"2,350자 표",k:"직접 해보기",h:"완성형 표에는 빈칸이 있어요",legend:"브라우저가 가진 EUC-KR 표를 읽어 실제로 센 값이에요.",
     b:`<p>완성형(EUC-KR)은 자주 쓰는 글자 <b>2,350자</b>에만 번호를 줬어요. 글자를 골라 표에 있는지 확인해 보세요.</p>`,
     c:S=>{ const ch=SAM[S.sam], by=TAB.euc.get(ch); return ctl(picks("글자","sam",SAM,S.sam))+`<p>${by?`‘${ch}’는 표에 있어요. 값은 <b>${hexes(by)}</b>이에요.`:`‘${ch}’는 표에 없어서 번호를 못 받아요. <b>저장하면 ?로 바뀌곤 해요.</b>`}</p><p>2,350 ÷ 11,172 = 약 ${Math.round(2350/11172*100)}%만 담겨요.</p>`; },
     r:`그래서 ‘똠방각하’ 같은 이름이나 낱말이 컴퓨터에서 안 써지던 일이 있었어요.`,
     hud:S=>[["표의 크기",won(TS()[0])+"자",0],["이 글자",TAB.euc.get(SAM[S.sam])?"표에 있어요":"표에 없어요",1]],
     scene:S=>{ const ch=SAM[S.sam], by=TAB.euc.get(ch), a=part("bar","eb1",-250,0,{w:80,d:70,h:47,m:"acc",grow:1}), b=part("bar","eb2",-110,0,{w:80,d:70,h:223,m:"steel",grow:1}), t=tile("ech",90,-40,ch,{w:90,d:80,h:by?50:14,ts:56,tone:by?"sun":"bad"});
       return {B:[a,b,t],V:[[-250,0,240],[190,40,0]],L:[above(a,"2,350자"),above(b,"11,172자"),under(a,"완성형 표"),under(b,"한글 전부"),up(t,by?hexes(by):"번호 없음",{tone:by?"sun":"bad"})]}; }},
    {n:"표 바꿔 읽기",k:"직접 해보기",h:"저장한 표와 읽는 표가 달라요",legend:"브라우저가 가진 표로 실제로 읽은 결과예요.",
     b:`<p>같은 값도 <b>읽는 표</b>에 따라 글자가 달라져요. 표를 골라 보세요.</p>`,
     c:S=>{ const r=rd3(S), ok=r.t===r.w; return ctl(picks("낱말","w3",W3,S.w3)+picks("저장한 표","sv",["UTF-8","EUC-KR"],S.sv)+picks("읽는 표","rd",TB.map(t=>t[0]),S.rd))+`<p>${r.b.length}바이트를 ${TB[S.rd][0]}로 읽으면 <b>${r.t}</b>예요.</p>`; },
     r:`� 는 읽을 수 없는 값의 표시예요. 이렇게 저장하면 되돌릴 수 없어요.`,
     hud:S=>{ const r=rd3(S); return [["파일의 값",r.b.length+"바이트",0],["읽은 결과",r.t,1]]; },
     scene:S=>{ const r=rd3(S), ok=r.t===r.w, n=r.b.length, B=r.b.map((v,i)=>tile("ey"+i,-(n*58)/2+i*58,-120,hx(v),{w:50,d:44,h:18,ts:21,tone:S.sv?"sun":"acc"})), len=[...r.t].length, fs=Math.min(48,300/Math.max(1,len)), rw=Math.max(90,len*fs*1.1+30), res={id:"eres",x:-rw/2,y:50,z:0,w:rw,d:60,h:70,face:r.t,fs,tone:ok?"sun":"bad"};
       return {B:[...B,res],V:[[-(n*58)/2,-120,0],[(n*58)/2,50,90]],W:[{p:[[0,-60,4],[0,0,4]],tone:ok?"sun":"bad",arrow:1}],L:[lab("el1",-(n*58)/2+10,-120,20,-34,"저장한 값 ("+TB[S.sv][0]+")","mute"),under(res,TB[S.rd][0]+"로 읽으면",{tone:ok?"ok":"bad"})]}; }},
    {n:"되돌리기",k:"직접 해보기",h:"깨진 글자는 다시 열어서 고쳐요",legend:"브라우저가 가진 표로 실제로 읽은 결과예요.",
     b:`<p>깨진 글자를 만나면 <b>글자를 고치지 말고</b>, 파일을 다른 표로 다시 읽어 보세요. 사례를 고르고 맞는 표를 찾아요.</p>`,
     c:S=>{ const [w,sv,bad]=CS[S.cs], by=encB(w,ST[sv]), g=dec(TB[bad][1],by), t=dec(TB[S.rd4][1],by), ok=t===w; return ctl(picks("사례","cs",["사례 1","사례 2","사례 3"],S.cs)+picks("다시 읽을 표","rd4",TB.map(x=>x[0]),S.rd4))+`<p>처음에는 <b>${g}</b>로 보였어요.</p><p>${TB[S.rd4][0]}로 읽으니 <b>${t}</b>. ${ok?"되돌렸어요!":"아직 달라요. 다른 표를 골라 봐요."}</p>`; },
     r:`파일 이름이나 메일 제목에 �가 이미 들어갔다면 값이 사라진 거라 되돌릴 수 없어요.`,
     hud:S=>{ const [w,sv]=CS[S.cs], t=dec(TB[S.rd4][1],encB(w,ST[sv])); return [["다시 읽은 결과",t,1],["맞는가",t===w?"맞아요":"아직이에요",0]]; },
     scene:S=>{ const [w,sv]=CS[S.cs], by=encB(w,ST[sv]), t=dec(TB[S.rd4][1],by), ok=t===w, len=[...t].length, fs=Math.min(40,260/Math.max(1,len)), d=part("doc","edc",-290,0,{w:70,d:26,h:90,m:"white"}), h=part("hub","ehub",-90,0,{w:90,d:80,h:30,icon:"eye"}), r={id:"eres4",x:50,y:-30,z:0,w:Math.max(100,len*fs*1.1+30),d:60,h:70,face:t,fs,tone:ok?"sun":"bad"};
       return {B:[d,h,r],V:[[-290,0,0],[360,30,100]],L:[under(d,by.length+"바이트"),above(h,TB[S.rd4][0]+"로 읽기"),above(r,ok?"맞아요":"깨졌어요",{tone:ok?"ok":"bad"})],W:[{...link(d,h),flow:go2(1.2,"sun",2)},{p:[[-40,0,4],[40,0,4]],tone:"solid",arrow:1}]}; }},
    {n:"확장 표",k:"직접 해보기",h:"11,172자를 모두 담은 확장",legend:"브라우저가 가진 표를 읽어 실제로 센 값이에요.",
     b:`<p>빈칸을 메우려고 완성형을 <b>확장</b>해 한글 11,172자를 모두 담은 표가 나왔어요. 표를 바꿔 보세요.</p>`,
     c:S=>{ const t=S.tb?TAB.uhc:TAB.euc, n=SAM5.filter(c=>t.has(c)).length; return ctl(picks("쓰는 표","tb",["완성형 2,350자","확장 11,172자"],S.tb))+`<p>글자 12개 가운데 <b>${n}개</b>를 저장할 수 있어요. 표의 글자는 ${won(TS()[S.tb])}자예요.</p>`; },
     r:`웹 브라우저가 ‘EUC-KR’이라고 읽는 표도 사실은 이 확장 표예요.`,
     hud:S=>{ const t=S.tb?TAB.uhc:TAB.euc; return [["표의 크기",won(TS()[S.tb])+"자",0],["저장 가능",SAM5.filter(c=>t.has(c)).length+" / 12",1]]; },
     scene:S=>{ const t=S.tb?TAB.uhc:TAB.euc, B=SAM5.map((c,i)=>{ const ok=t.has(c); return tile("e5"+i,-150+(i%4)*100,-100+Math.floor(i/4)*90,c,{w:64,d:56,h:ok?28:8,ts:36,tone:ok?(S.tb?"sun":"acc"):"bad"}); });
       return {B,V:[[-150,-100,0],[250,150,40]],L:[lab("e5t",0,-100,30,-60,S.tb?"확장 표":"완성형 표",S.tb?"sun":"mute")]}; }},
    {n:"UTF-8 약속",k:"직접 해보기",h:"이름표를 붙이면 안 깨져요",legend:"브라우저가 가진 표로 실제로 읽은 결과예요.",
     b:`<p>웹과 메일은 보내는 쪽이 <b>“UTF-8이에요”라는 이름표</b>를 붙이기로 약속해요. 이름표가 없으면 읽는 쪽이 짐작해야 해요.</p>`,
     c:S=>{ const by=U8("한글 뉴스"), g=S.gs?2:1, t=S.lbl?dec("utf-8",by):dec(TB[g][1],by); return ctl(picks("이름표","lbl",["없어요","UTF-8이라고 적었어요"],S.lbl)+picks("이름표가 없을 때 읽는 쪽의 짐작","gs",["EUC-KR","서유럽 표"],S.gs))+`<p>화면에는 <b>${t}</b>(이)라고 나와요. ${S.lbl?"이름표를 따라 읽어서 짐작은 쓰지 않아요.":"짐작이 틀리면 깨져요."}</p>`; },
     r:`지금은 웹페이지 대부분이 UTF-8이어서, 이름표를 꼭 적도록 권해요.`,
     hud:S=>{ const by=U8("한글 뉴스"); return [["이름표",S.lbl?"UTF-8":"없음",0],["읽은 결과",S.lbl?dec("utf-8",by):dec(TB[S.gs?2:1][1],by),1]]; },
     scene:S=>{ const by=U8("한글 뉴스"), t=S.lbl?dec("utf-8",by):dec(TB[S.gs?2:1][1],by), ok=!!S.lbl, s=part("server","esv",-280,0,{icon:"doc",h:96}), l=part("laptop","elp",150,0,{w:110,d:80,h:84,ui:"blank",text:t,fs:Math.min(20,150/Math.max(1,[...t].length)*1.6)});
       const B=[s,l]; if(S.lbl) B.push(part("pack","elb",-60,-90,{w:90,d:50,h:40,m:"sun",text:"UTF-8"}));
       return {B,V:[[-280,0,0],[150,0,90],[-60,-90,50]],L:[above(s,"서버"),under(l,ok?"UTF-8로 읽어요":"짐작해서 읽어요",{tone:ok?"ok":"bad"}),...(S.lbl?[under(B[2],"이름표")]:[])],W:[{...link(s,l),flow:go2(1.3,ok?"green":"bad",3)}]}; }},
    {n:"바이트 수",k:"직접 해보기",h:"한글 한 글자는 몇 바이트일까요?",legend:"브라우저의 UTF-8 변환으로 실제 센 값이에요.",
     b:`<p>컴퓨터의 저장 단위는 <b>바이트</b>예요. UTF-8은 번호가 클수록 바이트를 더 써요. 글자를 골라 세어 보세요.</p>`,
     c:S=>{ const ch=CH7[S.ch7], n=cp(ch), u=U8(ch), e=encB(ch,"euc"), b=n.toString(2).padStart(16,"0"); return ctl(picks("글자","ch7",CH7,S.ch7))+`<p>‘${ch}’는 ${won(n)}번(U+${hex(n)}), UTF-8로 <b>${u.length}바이트</b>예요.${isH(ch)?` 이진수 ${b.slice(0,4)} ${b.slice(4,10)} ${b.slice(10)}을 세 바이트에 나눠 담아요.`:""}</p><p>EUC-KR로는 ${e?e.length+"바이트":"담을 수 없어요"}.</p>`; },
     r:`UTF-8은 번호가 128 미만이면 1바이트, 2,048 미만이면 2바이트, 65,536 미만이면 3바이트를 써요.`,
     hud:S=>{ const ch=CH7[S.ch7]; return [["번호",`U+${hex(cp(ch))}`,0],["UTF-8",U8(ch).length+"바이트",1]]; },
     scene:S=>{ const ch=CH7[S.ch7], u=U8(ch), e=encB(ch,"euc"), c=tile("ec7",-320,-20,ch,{w:80,d:70,h:44,ts:50,tone:"sun"}), B=[c,...u.map((v,i)=>tile("eu"+i,-190+i*68,-90,hx(v),{w:58,d:50,h:18,ts:24,tone:"acc"}))];
       if(e) e.forEach((v,i)=>B.push(tile("ee"+i,-190+i*68,40,hx(v),{w:58,d:50,h:18,ts:24,tone:"sun"}))); else B.push(tile("ee0",-190,40,"없음",{w:90,d:50,h:8,ts:20,tone:"bad"}));
       return {B,V:[[-320,-20,0],[100,40,60]],L:[above(B[1],"UTF-8 "+u.length+"바이트",{tone:"acc"}),above(B.find(b=>b.id==="ee0"),"EUC-KR",{tone:"sun"})]}; }},
    {n:"파일 크기",k:"직접 해보기",h:"한글이 많을수록 UTF-8이 커져요",legend:"글자 1,000개로 계산했어요. UTF-16은 이 글자들을 2바이트로 적는 방식이에요.",
     b:`<p>글자 1,000개짜리 글이 있어요. 한글 비율을 바꾸면 표마다 <b>파일 크기</b>가 달라져요.</p>`,
     c:S=>{ const h=10*S.hp, e=1000-h, u=3*h+e, k=2*h+e; return ctl(range("한글 비율","hp",S.hp,0,100,10,S.hp+"%","영어만","한글만"))+`<p>UTF-8 <b>${bl(u)}</b>, EUC-KR <b>${bl(k)}</b>, UTF-16 <b>2,000바이트</b>예요. ${S.hp===100?"한글만 있으면 UTF-8이 EUC-KR의 1.5배예요.":S.hp===0?"영어만 있으면 UTF-8과 EUC-KR이 같아요.":"한글이 많을수록 UTF-8이 커져요."}</p>`; },
     r:`요즘은 용량보다 어디서나 똑같이 읽히는 것이 더 중요해서 UTF-8을 많이 써요.`,
     hud:S=>{ const h=10*S.hp, e=1000-h; return [["UTF-8",bl(3*h+e),1],["EUC-KR",bl(2*h+e),0]]; },
     scene:S=>{ const h=10*S.hp, e=1000-h, v=[3*h+e,2*h+e,2000], T=["UTF-8","EUC-KR","UTF-16"], B=v.map((x,i)=>part("bar","ef"+i,-170+i*170,0,{w:80,d:70,h:Math.max(6,x/3000*200),m:["acc","sun","steel"][i],grow:1}));
       return {B,V:[[0,0,230]],L:B.map((b,i)=>(i===1?under:above)(b,T[i]+" "+won(v[i]),{tone:i<2?"sun":"mute"}))}; }}
  ];
  return {id:"encode",title:"깨진 글자",sub:"같은 파일이 컴퓨터마다 다르게 읽히던 까닭과, 바이트로 세는 한글의 크기예요.",legend:"브라우저가 가진 글자 표로 실제 계산한 값이에요.",key:"인코딩 깨짐 모지바케 EUC-KR 완성형 조합형 UTF-8 바이트 확장 완성형 CP949 charset",
    init:()=>({step:0,sam:0,w3:0,sv:0,rd:1,cs:0,rd4:1,tb:0,lbl:0,gs:0,ch7:1,hp:50}),enter:S=>{}, changed:(S,k)=>{ if(k==="cs") S.rd4=CS[S.cs][2]; }, acts:{},
    goals:[["컴퓨터마다 달랐던 번호표",0],["같은 값을 다르게 읽기",2],["깨진 글자 되돌리기",3],["UTF-8이 쓰이는 까닭",5],["글자마다 다른 바이트 수",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ═════════ 가나다순으로 세우기 ═════════ */
const COLL=(()=>{
  const ccmp=(a,b)=>a<b?-1:a>b?1:0;
  // 사전 순서: 첫소리, 가운뎃소리, 끝소리 번호를 차례로 견줘요. 짧은 말이 앞이에요.
  const dcmp=(a,b)=>{ const x=[...a], y=[...b]; for(let i=0;i<Math.min(x.length,y.length);i++){ if(x[i]===y[i]) continue; if(isH(x[i])&&isH(y[i])){ const p=split(x[i]), q=split(y[i]); for(let k=0;k<3;k++) if(p[k]!==q[k]) return p[k]-q[k]; } return cp(x[i])-cp(y[i]); } return x.length-y.length; };
  const ITEMS=["ㅁ","ㄱ","ㅅ","ㄴ","ㅂ","ㅇ"], ORDER=[1,3,0,4,2,5];
  const SET2=[["하늘","가방","나무","다리","사과","바다"],["강","감","각","가","간","갈"]];
  const PAIRS3=[["가구","가게"],["사과","사랑"],["갑","감"],["가게","가"],["바다","바람"]], WHY=["첫소리","가운뎃소리","끝소리"];
  const EX4=["가방","까치","나무","다리","딸기","라면","마음","바다","빵","사람","싸움","아기","자전거","짜장면","차","코","토끼","포도","하늘"], TW=new Set("ㄲㄸㅃㅆㅉ"), AS=new Set("ㅊㅋㅌㅍ");
  const grp=c=>TW.has(c)?"된소리":AS.has(c)?"거센소리":"그 밖의 소리";
  const IT5=["10","9","Zoo","apple","나비","가방","ㄱ"], kind=s=>/^\d+$/.test(s)?0:/^[A-Za-z]/.test(s)?1:2;
  const rcmp=(a,b)=>{ const p=kind(a), q=kind(b); if(p!==q) return p-q; if(p===0) return +a-+b; if(p===1) return ccmp(a.toLowerCase(),b.toLowerCase()); return ccmp(a,b); };
  const NAMES=["최도윤","김하늘","이서준","박지우","김나연","이하은"], CR=["가나다순","거꾸로","성만 보기","마지막 글자만"];
  const byName=(c)=>[...NAMES.keys()].sort((i,j)=>{ const a=NAMES[i], b=NAMES[j], r=c===0?dcmp(a,b):c===1?dcmp(b,a):c===2?dcmp(a[0],b[0]):dcmp(a.at(-1),b.at(-1)); return r||i-j; }).map(i=>NAMES[i]);
  const PAIRS7=[["사과","사자"],["바다","나무"],["하늘","하나"],["책","책상"]], cmpw=(a,b)=>{ const r=dcmp(a,b); return r<0?"<":r>0?">":"="; };
  const diff=(a,b)=>{ const x=[...a], y=[...b]; let i=0; while(i<x.length&&i<y.length&&x[i]===y[i]) i++; return i; };
  const why=(x,y)=>{ const p=split(x), q=split(y), k=[0,1,2].find(i=>p[i]!==q[i]), T=[CHO,JUNG,JONG]; return `${WHY[k]}를 견줘요: ${T[k][p[k]]||"없음"} 대 ${T[k][q[k]]||"없음"}`; };
  const steps=[
    {n:"자음 순서",k:"직접 해보기",h:"사전은 자음 순서대로 세워요",
     b:`<p>사전은 첫소리 순서로 낱말을 세워요. 순서는 ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ이에요. 섞인 자음을 순서대로 눌러 보세요.</p>`,
     c:S=>ctl(act("reset","처음부터",1))+`<p>${S.sq.length===6?"모두 맞게 세웠어요!":`다음에 올 자음을 눌러요. 맞게 놓은 것 <b>${S.sq.length}개</b>, 틀린 횟수 <b>${S.mis}번</b>이에요.`}</p>`,
     hud:S=>[["맞게 놓은 것",S.sq.length+" / 6",1],["틀린 횟수",S.mis+"번",0]],
     scene:S=>{ const B=[...Array(6).keys()].map(k=>({id:"c1p"+k,x:-250+k*95,y:40,z:0,w:70,d:70,h:6,tone:"ghost"}));
       ITEMS.forEach((c,i)=>{ const k=S.sq.indexOf(i), on=k>=0; B.push(tile("c1t"+i,-250+(on?k:i)*95,on?40:-110,c,{w:70,d:70,h:on?30:24,z:on?6:0,ts:38,tone:on?"acc":S.bad===i?"bad":"",hit:["tap",i]})); });
       return {B,V:[[-250,-110,0],[295,110,40]],L:[lab("c1a",-15,-110,24,-44,"섞인 자음","mute"),lab("c1b",-15,40,36,-44,"사전 순서","sun")]}; }},
    {n:"번호 순서",k:"직접 해보기",h:"글자 번호 순서가 사전 순서예요",legend:"글자 번호(유니코드)와 사전 규칙으로 실제 계산했어요.",
     b:`<p>한글 글자 번호는 사전 순서대로 매겨져 있어요. 그래서 <b>번호가 작은 글자가 앞</b>이에요. 섞인 글자를 두 방법으로 세워 봐요.</p>`,
     c:S=>{ const o=SET2[S.set2], a=[...o].sort(ccmp), d=[...o].sort(dcmp), same=a.join()===d.join(); return ctl(picks("글자 묶음","set2",["첫 글자가 다른 낱말","받침만 다른 글자"],S.set2))+`<p>번호 순서: ${a.join(" ")}<br>사전 순서: ${d.join(" ")}</p><p><b>${same?"두 줄이 똑같아요.":"두 줄이 달라요."}</b>${S.set2?" 받침이 없는 ‘가’가 맨 앞이에요.":""}</p>`; },
     r:`현대 한글 낱글자만 있을 때예요. 영어나 숫자가 섞이면 번호 순서만으로는 모자라요.`,
     hud:S=>{ const o=SET2[S.set2]; return [["번호 순서와 사전 순서",[...o].sort(ccmp).join()===[...o].sort(dcmp).join()?"같아요":"달라요",1]]; },
     scene:S=>{ const o=SET2[S.set2], rows=[[...o],[...o].sort(ccmp),[...o].sort(dcmp)], B=rows.flatMap((r,k)=>r.map((w,i)=>tile(`c2${k}_${i}`,-235+i*92,-150+k*120,w,{w:80,d:60,h:24,ts:w.length>1?28:34,face:k?hex(cp(w[0])):"",fs:13,tone:["","acc","sun"][k]})));
       return {B,V:[[-235,-150,0],[300,210,30]],L:["섞인 순서","번호 순서","사전 순서"].map((t,k)=>lab("c2l"+k,-345,-120+k*120,0,0,t,"mute"))}; }},
    {n:"둘째 글자",k:"직접 해보기",h:"첫 글자가 같으면 다음 글자를 봐요",legend:"글자 번호와 사전 규칙으로 실제 계산했어요.",
     b:`<p>첫 글자가 같으면 둘째 글자를, 또 같으면 셋째 글자를 견줘요. 한 글자 안에서도 첫소리, 가운뎃소리, 끝소리 순서로 견줘요.</p>`,
     c:S=>{ const [a,b]=PAIRS3[S.p3], i=diff(a,b), x=[...a][i], y=[...b][i], s=cmpw(a,b), first=x&&y?`${i+1}번째 글자 ‘${x}’(${won(cp(x))})와 ‘${y}’(${won(cp(y))})가 처음 달라요. ${isH(x)&&isH(y)?why(x,y)+".":""}`:"앞 글자가 모두 같고 한쪽이 먼저 끝났어요. 짧은 쪽이 앞이에요."; return ctl(picks("낱말 한 쌍","p3",PAIRS3.map(p=>p.join(" · ")),S.p3))+`<p>${first}</p><p>앞에 오는 말: <b>${s==="<"?a:b}</b></p>`; },
     hud:S=>{ const [a,b]=PAIRS3[S.p3], i=diff(a,b); return [["처음 다른 곳",i<Math.min([...a].length,[...b].length)?(i+1)+"번째 글자":"한쪽이 끝남",0],["앞에 오는 말",cmpw(a,b)==="<"?a:b,1]]; },
     scene:S=>{ const [a,b]=PAIRS3[S.p3], x=[...a], y=[...b], i=diff(a,b), n=Math.max(x.length,y.length), mk2=(arr,id,Y)=>[...Array(n).keys()].map(k=>tile(id+k,-200+k*90,Y,arr[k]||"끝",{w:76,d:62,h:arr[k]?24:8,ts:arr[k]?34:20,tone:!arr[k]?"ghost":k<i?"":k===i?"sun":"ghost thin"})), s=cmpw(a,b);
       return {B:[...mk2(x,"c3a",-90),...mk2(y,"c3b",40),{id:"c3s",x:110,y:-40,z:0,w:80,d:60,h:70,face:s,fs:54,tone:"sun"}],V:[[-200,-90,0],[190,100,70]],L:[]}; }},
    {n:"된소리 자리",k:"직접 해보기",h:"된소리와 거센소리는 어디 올까요?",
     b:`<p>된소리 ㄲ은 ㄱ 바로 뒤에 와요. 그래서 ‘깊다’가 ‘까치’보다 앞이에요. 거센소리 ㅋ은 거의 끝에 와요. 자음을 골라 보세요.</p>`,
     c:S=>ctl(range("자음 고르기","cs",S.cs,0,18,1,CHO[S.cs],"ㄱ","ㅎ"))+`<p><b>${CHO[S.cs]}</b>은 ${grp(CHO[S.cs])}예요. 사전에서 ${S.cs+1}번째 자리이고 예를 들면 ‘${EX4[S.cs]}’가 와요.</p>`,
     hud:S=>[["자음",CHO[S.cs],1],["사전 자리",`${S.cs+1} / 19`,0]],
     scene:S=>{ const B=CHO.map((c,i)=>tile("c4"+i,-290+(i%10)*58,i<10?-70:30,c,{w:48,d:48,h:i===S.cs?28:16,ts:28,tone:TW.has(c)?"sun":AS.has(c)?"acc":"",hit:["cs",i]}));
       return {B,V:[[-290,-70,0],[290,80,50]],L:[lab("c4l",0,125,0,0,`${S.cs+1}번째 · ${grp(CHO[S.cs])}`,"sun")]}; }},
    {n:"섞이면",k:"직접 해보기",h:"숫자와 영어가 섞이면 어색해요",legend:"규칙은 프로그램마다 달라요. 여기서는 한 가지를 골랐어요.",
     b:`<p>번호만 비교하면 숫자, 대문자, 소문자, 한글 순서로 줄이 서요. 규칙을 더하면 사람이 기대하는 순서에 가까워져요.</p>`,
     c:S=>{ const o=[...IT5].sort(S.m5?rcmp:ccmp); return ctl(picks("세우는 방법","m5",["번호만 보고","규칙을 더해서"],S.m5))+`<p>${S.m5?"숫자는 크기로, 알파벳은 대소문자 없이 견주었어요. 한글은 그대로예요.":"‘10’이 ‘9’보다 앞에 오고, 대문자 ‘Zoo’가 ‘apple’보다 앞에 와요."}</p><p>${o.join(" · ")}</p>`; },
     hud:S=>[["방법",S.m5?"규칙을 더함":"번호만",0],["맨 앞 둘",[...IT5].sort(S.m5?rcmp:ccmp).slice(0,2).join(", "),1]],
     scene:S=>{ const o=[...IT5].sort(S.m5?rcmp:ccmp), B=IT5.map((w,i)=>{ const r=o.indexOf(w); return tile("c5"+i,-310+r*90,-30,w,{w:78,d:62,h:26,ts:w.length>3?22:30,face:String(r+1),fs:14,tone:kind(w)===0?"sun":kind(w)===1?"acc":""}); });
       return {B,V:[[-310,-30,0],[308,32,30]],L:[lab("c5a",0,-30,26,-44,S.m5?"규칙을 더한 순서":"번호 순서",S.m5?"sun":"mute")]}; }},
    {n:"이름 세우기",k:"직접 해보기",h:"기준을 바꾸면 줄이 달라져요",legend:"사전 규칙으로 실제 계산했어요. 이름은 예로 만든 것이에요.",
     b:`<p>이름 목록을 기준을 바꿔 세워 봐요. ‘성만 보기’에서 성이 같은 두 사람은 <b>원래 순서</b> 그대로 남아요.</p>`,
     c:S=>ctl(picks("기준","cr",CR,S.cr))+`<p>맨 앞은 <b>${byName(S.cr)[0]}</b>, 맨 뒤는 <b>${byName(S.cr).at(-1)}</b>이에요. ${S.cr===2?"김하늘과 김나연은 처음 줄에 선 순서를 지켜요.":S.cr===3?"끝 글자만 견주면 성은 상관이 없어요.":""}</p>`,
     hud:S=>[["기준",CR[S.cr],0],["맨 앞",byName(S.cr)[0],1]],
     scene:S=>{ const o=byName(S.cr), B=NAMES.map(n=>{ const r=o.indexOf(n); return {id:"c6"+n,x:-70,y:-190+r*70,z:0,w:140,d:40,h:26,face:n,fs:18,top:String(r+1),ts:16,tone:r?"":"sun"}; });
       return {B,V:[[-70,-190,0],[70,170,60]],L:[]}; }},
    {n:"한 쌍씩",k:"직접 해보기",h:"컴퓨터는 두 개씩 견줘요",
     b:`<p>컴퓨터는 낱말 <b>두 개씩</b> 견주어 앞뒤를 정해요. 줄 세우는 요령은 algo 앱에서 배워요.</p>`,
     c:S=>{ const [a,b]=PAIRS7[S.p7], s=cmpw(a,b), n=S.n7; return ctl(picks("낱말 한 쌍","p7",PAIRS7.map(p=>p.join(" · ")),S.p7)+range("이름 수","n7",n,2,30,1,n+"명","2","30"))+`<p>${a} ${s} ${b}, 앞은 <b>${s==="<"?a:s===">"?b:"같아요"}</b>. ${n}명을 모든 쌍으로 견주면 <b>${won(n*(n-1)/2)}번</b>이에요.</p>`; },
     r:`실제 정렬은 모든 쌍을 견주지 않고도 줄을 세워요.`,
     hud:S=>{ const [a,b]=PAIRS7[S.p7]; return [["견줌",`${a} ${cmpw(a,b)} ${b}`,1],["모든 쌍",won(S.n7*(S.n7-1)/2)+"번",0]]; },
     scene:S=>{ const [a,b]=PAIRS7[S.p7], s=cmpw(a,b), t=S.n7*(S.n7-1)/2, w=x=>Math.max(90,[...x].length*44+30), A={id:"c7a",x:-310,y:-40,z:0,w:w(a),d:60,h:70,face:a,fs:40,tone:s==="<"?"sun":""}, Bq={id:"c7b",x:-110,y:-40,z:0,w:w(b),d:60,h:70,face:b,fs:40,tone:s===">"?"sun":""}, bar=part("bar","c7t",230,0,{w:70,d:60,h:Math.max(6,t/435*200),m:"violet",grow:1});
       return {B:[A,{id:"c7s",x:-200,y:-110,z:0,w:60,d:44,h:50,face:s,fs:40,tone:"acc"},Bq,bar],V:[[-310,-40,0],[230,0,220]],L:[above(bar,won(t)+"번",{tone:"sun"}),under(bar,"모든 쌍")]}; }}
  ];
  return {id:"collate",title:"가나다순으로 세우기",sub:"글자 번호 순서가 사전 순서와 같다는 것을 직접 세워 보며 확인해요.",legend:"글자 번호와 사전 규칙으로 실제 계산했어요.",key:"가나다순 정렬 사전순 collation 초성 순서 된소리 거센소리 대소문자 비교",
    init:()=>({step:0,sq:[],mis:0,bad:-1,tap:-1,set2:0,p3:0,cs:1,m5:0,cr:0,p7:0,n7:6}),enter:S=>{},
    changed:(S,k)=>{ if(k==="tap"){ const i=S.tap; if(S.sq.includes(i)) return; if(i===ORDER[S.sq.length]){ S.sq.push(i); S.bad=-1; } else { S.mis++; S.bad=i; } } },
    acts:{reset:S=>{ S.sq=[]; S.mis=0; S.bad=-1; }},
    goals:[["사전의 자음 순서",0],["번호 순서가 곧 사전 순서",1],["된소리와 거센소리의 자리",3],["숫자와 영어가 섞일 때",4],["이름 줄 세우기",5]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ═════════ 초성으로 찾기 ═════════ */
const JAML=(()=>{
  const lev=(a,b)=>{ const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]); for(let j=1;j<=b.length;j++) d[0][j]=j; for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[a.length][b.length]; };
  const fl=s=>[...s].flatMap(ch=>{ const [c,v,t]=split(ch); return [CHO[c],JUNG[v],JONG[t]||"_"]; });
  const W1=["사원","한글","학교","고양이","김치"], LEX2=["사원","사용","소음","서울","시원","새우","사랑","수업","바다","바람","하늘","학교"], Q2=["ㅅㅇ","ㅅㄹ","ㅂㄷ","ㅂㄹ","ㅎㄱ"];
  const LEX3=["가방","가위","감자","강아지","고양이","고기","고추","과자","구름","국수","김밥","김치","기분","거미","거울","나무","나비","사과","사자","시계","서점","바다","바람","버스","하늘","학교","한글","친구","책상","토끼"], Q3=["ㄱㅇㅈ","ㄱㅇㅇ","ㄱㅂ"];
  const C4=[["학교","확교"],["사과","사가"],["감자","강자"],["한글","한국"]], LEX4=["학교","학원","사과","사자","감자","한글","한국","친구","가방","하늘"];
  const ENG5=["gksrmf","dkssud","tkfkd","rkskek","qkfka"], LEX8=["한글","학교","사과","바다","하늘","감자","사랑","친구"], INP8=["gksrmf","ㅎㄱ","확교","qkek","tkrhk","ㅅㄱ"], BIG=n=>big(Math.pow(10,n));
  const run8=s=>{ const en=/^[a-z]+$/.test(s), t=en?typeKo(s):s, isC=[...t].every(c=>CHO.includes(c)), m=isC?LEX8.filter(w=>chos(w)===t):LEX8.filter(w=>lev([...t],[...w])<=1); return {en,t,isC,m}; };
  const steps=[
    {n:"초성 꺼내기",k:"직접 해보기",h:"번호를 588로 나눈 몫이 초성이에요",legend:"유니코드 표대로 실제 계산한 값이에요.",
     b:`<p>글자 번호에서 44,032를 빼고 <b>588로 나눈 몫</b>이 첫소리(초성) 번호예요. 낱말을 골라 글자마다 계산해 보세요.</p>`,
     c:S=>{ const w=W1[S.w1]; return ctl(picks("낱말","w1",W1,S.w1))+`<p>${[...w].map(c=>{ const n=cp(c)-BASE; return `${c}: ${won(n)} ÷ 588 = 몫 ${Math.floor(n/588)} → <b>${cho(c)}</b>`; }).join("<br>")}</p>`; },
     hud:S=>[["낱말",W1[S.w1],0],["초성",chos(W1[S.w1]),1]],
     scene:S=>{ const w=[...W1[S.w1]], n=w.length, x=i=>-45*n+i*90-70, B=[...w.map((c,i)=>tile("j1a"+i,x(i),-110,c,{w:64,d:64,h:22,ts:36})),...w.map((c,i)=>tile("j1b"+i,x(i),20,cho(c),{w:64,d:64,h:22,ts:36,tone:"sun"})),{id:"j1r",x:150,y:-45,z:0,w:40+n*34,d:60,h:60,face:chos(W1[S.w1]),fs:36,tone:"sun"}];
       return {B,V:[[-250,-110,0],[300,84,60]],W:w.map((c,i)=>({p:[[x(i)+32,-40,4],[x(i)+32,14,4]],tone:"solid",arrow:1})),L:[lab("j1l",-70,-110,22,-40,"낱말","mute"),lab("j1m",-70,20,22,-40,"초성만","sun")]}; }},
    {n:"초성 검색",k:"직접 해보기",h:"‘ㅅㅇ’으로 ‘사원’을 찾아요",
     b:`<p>검색어를 초성으로 치면, 낱말마다 초성을 뽑아 <b>똑같은지</b> 견줘요. 검색어를 골라 어느 낱말이 걸리는지 보세요.</p>`,
     c:S=>{ const q=Q2[S.q2], m=LEX2.filter(w=>chos(w)===q); return ctl(picks("검색어","q2",Q2,S.q2))+`<p>초성이 ‘${q}’인 낱말은 <b>${m.length}개</b>예요: ${m.join(", ")}.</p>`; },
     r:`초성은 낱말을 줄여 주지만 하나로 정해 주지는 않아요. 글자를 더 쳐서 좁혀 가요.`,
     hud:S=>[["검색어",Q2[S.q2],0],["찾은 낱말",LEX2.filter(w=>chos(w)===Q2[S.q2]).length+"개",1]],
     scene:S=>{ const q=Q2[S.q2], B=LEX2.map((w,i)=>{ const ok=chos(w)===q; return tile("j2"+i,-200+(i%6)*72,i<6?-60:40,w,{w:62,d:56,h:ok?28:16,ts:26,face:chos(w),fs:14,tone:ok?"sun":"ghost"}); });
       return {B,V:[[-200,-60,0],[240,96,50]],L:[lab("j2q",0,-30,40,-70,"검색어 "+q,"sun")]}; }},
    {n:"자동완성",k:"직접 해보기",h:"치는 도중에도 후보가 줄어요",legend:"낱말 30개의 작은 목록으로 실제 계산했어요.",
     b:`<p>글자를 칠 때마다 <b>지금까지 친 초성으로 시작하는</b> 낱말만 남겨요. 한 글자씩 더 쳐 보세요.</p>`,
     c:S=>{ const q=Q3[S.q3], p=q.slice(0,S.n3), m=LEX3.filter(w=>chos(w).startsWith(p)); return ctl(picks("찾는 낱말의 초성","q3",Q3,S.q3)+range("친 글자","n3",S.n3,0,q.length,1,S.n3+"개","0","끝"))+`<p>‘${p||"아직 안 침"}’까지 쳤어요. 후보가 <b>${m.length}개</b>예요. ${m.length===1?"하나로 정해졌어요.":"더 치면 줄어요."}</p>`; },
     r:`만드는 도중인 마지막 글자는 받침일지 다음 글자의 첫소리일지 몰라서, 둘 다 후보로 둬요.`,
     hud:S=>{ const p=Q3[S.q3].slice(0,S.n3); return [["친 글자",p||"없음",0],["후보",LEX3.filter(w=>chos(w).startsWith(p)).length+"개",1]]; },
     scene:S=>{ const p=Q3[S.q3].slice(0,S.n3), m=LEX3.filter(w=>chos(w).startsWith(p)), lp=part("laptop","j3l",-210,0,{w:120,d:84,h:92,ui:"blank",text:p||"…",fs:26});
       return {B:[lp,...m.slice(0,6).map((w,i)=>tile("j3w"+i,60,-140+i*52,w,{w:110,d:44,h:22,ts:26,tone:"sun"}))],V:[[-210,0,0],[170,190,40]],L:[above(lp,"찾는 글자"),...(m.length>6?[lab("j3m",115,194,0,0,"외 "+(m.length-6)+"개","mute")]:[])]}; }},
    {n:"오타 알아채기",k:"직접 해보기",h:"한 글자 틀려도 찾아요",legend:"고친 횟수를 실제로 세었어요. 낱말 10개의 작은 목록이에요.",
     b:`<p>‘확교’처럼 한 글자만 틀려도 찾고 싶어요. 맞는 낱말로 고치는 <b>횟수</b>가 적은 낱말을 후보로 보여 줘요.</p>`,
     c:S=>{ const [t,x]=C4[S.c4], s=lev([...x],[...t]), j=lev(fl(x),fl(t)), m=LEX4.filter(w=>lev([...x],[...w])<=S.tol); return ctl(picks("틀린 말","c4",C4.map(c=>c[1]),S.c4)+range("허용하는 고친 횟수","tol",S.tol,0,2,1,S.tol+"번","0번","2번"))+`<p>‘${x}’를 ‘${t}’로 고치려면 글자 단위로 <b>${s}번</b>, 소리 조각 단위로 <b>${j}번</b>이에요.</p><p>${S.tol}번까지 허용하면 후보가 <b>${m.length}개</b>예요. ${m.length>3?"너무 많이 허용하면 엉뚱한 낱말이 끼어요.":""}</p>`; },
     hud:S=>{ const [t,x]=C4[S.c4]; return [["글자 단위",lev([...x],[...t])+"번",0],["소리 조각 단위",lev(fl(x),fl(t))+"번",1]]; },
     scene:S=>{ const [t,x]=C4[S.c4], m=LEX4.filter(w=>lev([...x],[...w])<=S.tol), a=[...x], b=[...t], A=a.map((c,i)=>tile("j4a"+i,-290+i*80,-70,c,{w:68,d:60,h:22,ts:36,tone:c===b[i]?"":"bad"})), B=b.map((c,i)=>tile("j4b"+i,-290+i*80,40,c,{w:68,d:60,h:22,ts:36,tone:"sun"})), bar=part("bar","j4c",120,0,{w:70,d:60,h:Math.max(6,m.length*22),m:m.length>3?"bad":"green",grow:1});
       return {B:[...A,...B,bar],V:[[-290,-70,0],[210,100,230]],L:[above(A[0],"친 말",{tone:"mute"}),above(B[0],"맞는 말",{tone:"sun"}),above(bar,"후보 "+m.length+"개",{tone:m.length>3?"bad":"ok"})]}; }},
    {n:"영타 바로잡기",k:"직접 해보기",h:"영어로 잘못 친 한글을 되살려요",legend:"두벌식 자판 위치대로 실제 조합했어요.",
     b:`<p>한/영 글쇠를 안 누르고 치면 ‘gksrmf’처럼 영어로 나와요. 글쇠 <b>위치</b>는 같으니 한글 자판으로 바꿔 읽으면 돼요.</p>`,
     c:S=>{ const en=ENG5[S.e5], p=en.slice(0,S.n5), ko=typeKo(p); return ctl(picks("잘못 친 글","e5",ENG5,S.e5)+range("누른 글쇠","n5",S.n5,0,en.length,1,S.n5+"번","0","끝"))+`<p>‘${p||"…"}’을 한글 자판으로 읽으면 <b>${ko||"…"}</b>예요.</p>`; },
     hud:S=>{ const p=ENG5[S.e5].slice(0,S.n5); return [["누른 글쇠",S.n5+"번",0],["화면",typeKo(p)||"없음",1]]; },
     scene:S=>{ const en=[...ENG5[S.e5]], n=en.length, p=en.slice(0,S.n5).join(""), ko=typeKo(p), x=i=>-32*n+i*64-6,
         A=en.map((c,i)=>tile("j5a"+i,x(i),-140,c,{w:54,d:54,h:i<S.n5?26:8,ts:30,tone:i<S.n5?"acc":"ghost"})), J=en.map((c,i)=>tile("j5b"+i,x(i),-40,KB[c],{w:54,d:54,h:i<S.n5?26:8,ts:30,tone:i<S.n5?"sun":"ghost"}));
       return {B:[...A,...J,{id:"j5r",x:-Math.max(90,ko.length*44+40)/2,y:95,z:0,w:Math.max(90,ko.length*44+40),d:60,h:56,face:ko||"…",fs:42,tone:"sun"}],V:[[x(0),-140,0],[x(n-1)+54,155,60]],L:[lab("j5l",x(0)-130,-113,0,0,"영어로 친 글쇠","mute"),lab("j5m",x(0)-130,-13,0,0,"같은 자리의 자모","sun")]}; }},
    {n:"빨라지는 법",k:"직접 해보기",h:"미리 만들어 두면 빨라요",legend:"세는 횟수는 계산한 값이고, 막대 높이는 10배마다 일정하게 올라가요.",
     b:`<p>낱말이 많으면 매번 초성을 뽑아 훑기가 느려요. 초성을 <b>미리 뽑아 정렬해 둔 목록</b>에서 찾으면 훨씬 적게 견줘요.</p>`,
     c:S=>{ const N=Math.pow(10,S.e6), lg=Math.ceil(Math.log2(N)); return ctl(range("낱말의 수","e6",S.e6,3,7,1,big(N)+"개","1천","1천만")+picks("찾는 방법","ap6",["매번 뽑아 훑기","미리 만든 목록"],S.ap6))+`<p>처음부터 훑으면 최대 <b>${big(N)}번</b>, 미리 만든 목록에서 찾으면 약 <b>${lg}번</b>이에요.</p><p>${S.ap6?"대신 낱말이 늘면 목록도 고쳐야 해요.":"새 낱말은 그냥 더하면 되지만 느려요."}</p>`; },
     r:`목록에서 빨리 찾는 방법은 algo 앱에서 자세히 배워요.`,
     hud:S=>{ const N=Math.pow(10,S.e6); return [["훑기",big(N)+"번",S.ap6?0:1],["미리 만든 목록","약 "+Math.ceil(Math.log2(N))+"번",S.ap6?1:0]]; },
     scene:S=>{ const N=Math.pow(10,S.e6), v=[N,Math.ceil(Math.log2(N))], B=v.map((x,i)=>part("bar","j6"+i,-130+i*260,0,{w:90,d:80,h:(Math.log10(x)+1)*28,m:i===S.ap6?"sun":"steel",grow:1}));
       return {B,V:[[0,0,240]],L:[...B.map((b,i)=>above(b,big(v[i])+"번",{tone:i===S.ap6?"sun":"mute"})),under(B[0],"매번 뽑아 훑기"),under(B[1],"미리 만든 목록")]}; }},
    {n:"개인정보",k:"직접 해보기",h:"기기 안에서 찾으면 안 새요",legend:EX,
     b:`<p>주소록 검색어와 이름, 전화번호는 <b>개인정보</b>예요. 기기 안에서 찾을 수 있으면 밖으로 보내지 않아도 돼요. 어떻게 찾을지 골라 보세요.</p>`,
     c:S=>ctl(picks("찾는 곳","wh7",["내 기기 안","서버에 물어서"],S.wh7)+(S.wh7?picks("서버로 보내는 것","wt7",["친 글자만","주소록 전체"],S.wt7):""))+`<p>${S.wh7?(S.wt7?"이름과 전화번호 <b>600개</b>가 서버로 나가요. 꼭 필요한 만큼만 보내야 해요.":"친 글자 <b>3개</b>가 서버에 보여요. 서버는 내가 무엇을 찾는지 알게 돼요."):"밖으로 나가는 정보가 <b>없어요</b>. 기기 안에서 초성만 견줘요."}</p>`,
     r:`서버로 보낼 때는 무엇을 왜 보내는지 알리고 동의를 받는 것이 기본이에요.`,
     hud:S=>[["나가는 정보",S.wh7?(S.wt7?"600개":"3개"):"없음",S.wh7?1:0],["주소록","300명",0]],
     scene:S=>{ const p=part("phone","j7p",-250,0,{list:4,w:60,d:30,h:110}), v=part("server","j7s",150,0,{h:96,m:"acc",st:S.wh7?"ok":"off"}), bad=S.wh7&&S.wt7;
       return {B:[p,v],V:[[-250,0,120],[150,0,0]],L:[above(p,"주소록 300명"),above(v,S.wh7?"서버":"쓰지 않아요",{tone:S.wh7?"":"mute"})],W:S.wh7?[{...link(p,v),flow:go2(bad?0.8:1.6,bad?"bad":"sun",bad?5:1)}]:[]}; }},
    {n:"함께 쓰기",k:"직접 해보기",h:"영타, 초성, 오타를 한꺼번에",legend:"낱말 8개의 작은 목록으로 실제 계산했어요.",
     b:`<p>검색창은 입력을 먼저 <b>다듬고</b>, 초성이면 초성으로, 아니면 오타를 허용해서 찾아요. 입력을 골라 따라가 보세요.</p>`,
     c:S=>{ const s=INP8[S.in8], r=run8(s); return ctl(picks("입력","in8",INP8,S.in8))+`<p>${r.en?`영어를 한글 자판으로 읽어 ‘${r.t}’로 고쳤어요. `:""}${r.isC?"초성만 있어서 초성으로 견줬어요.":"고친 횟수 1번까지 허용해서 견줬어요."}</p><p>찾은 낱말: <b>${r.m.length?r.m.join(", "):"없어요"}</b></p>`; },
     hud:S=>[["입력",INP8[S.in8],0],["찾은 낱말",run8(INP8[S.in8]).m.length+"개",1]],
     scene:S=>{ const s=INP8[S.in8], r=run8(s), i=tile("j8i",-310,-35,s,{w:130,d:70,h:34,ts:s.length>4?24:34,tone:"acc"}), h=part("hub","j8h",-80,0,{w:90,d:80,h:30,icon:"search"});
       return {B:[i,h,...r.m.slice(0,4).map((w,k)=>tile("j8r"+k,110,-110+k*58,w,{w:110,d:48,h:24,ts:28,tone:"sun"}))],V:[[-310,-40,0],[220,130,40]],L:[up(i,"입력"),above(h,r.en?"영→한 먼저":r.isC?"초성 견주기":"오타 1번까지",{tone:"sun"}),...(r.m.length?[]:[lab("j8n",165,-85,0,0,"찾은 낱말 없음","bad")])],W:[{...link(i,h),flow:go2(1.2,"sun",2)},{p:[[-30,0,4],[90,0,4]],tone:"solid",arrow:1}]}; }}
  ];
  return {id:"jamosearch",title:"초성으로 찾기",sub:"글자에서 초성을 꺼내 낱말을 찾고, 자동완성과 오타까지 다뤄 봐요.",legend:"유니코드 표와 두벌식 자판 위치대로 실제 계산했어요.",key:"초성 검색 자동완성 오타 편집 거리 영타 두벌식 개인정보 색인",
    init:()=>({step:0,w1:0,q2:0,q3:0,n3:2,c4:0,tol:1,e5:0,n5:6,e6:5,ap6:0,wh7:0,wt7:0,in8:0}),enter:S=>{},
    changed:(S,k)=>{ if(k==="q3") S.n3=Math.min(S.n3,Q3[S.q3].length); if(k==="e5") S.n5=ENG5[S.e5].length; },acts:{},
    goals:[["글자에서 초성 꺼내기",0],["초성으로 낱말 찾기",1],["입력 도중 후보 줄이기",2],["한 글자 틀린 말 찾기",3],["영어로 잘못 친 한글",4],["개인정보 지키기",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

/* ═════════ 말을 알아듣고 읽어 주는 컴퓨터 ═════════ */
const SPEL=(()=>{
  // 글을 소리 나는 대로 바꾸는 작은 규칙표: 받침의 대표 소리, 연음, 비음화, 구개음화, 된소리되기, 거센소리되기
  const REPR=Object.fromEntries([["ㄱ","ㄱㄲㅋㄳㄺ"],["ㄴ","ㄴㄵㄶ"],["ㄷ","ㄷㅅㅆㅈㅊㅌㅎ"],["ㄹ","ㄹㄼㄽㄾㅀ"],["ㅁ","ㅁㄻ"],["ㅂ","ㅂㅍㅄㄿ"],["ㅇ","ㅇ"]].flatMap(([r,a])=>[...a].map(c=>[c,r])));
  const PUFF={"ㄱ":"ㅋ","ㄷ":"ㅌ","ㅂ":"ㅍ","ㅈ":"ㅊ"}, HARD={"ㄱ":"ㄲ","ㄷ":"ㄸ","ㅂ":"ㅃ","ㅅ":"ㅆ","ㅈ":"ㅉ"}, NOSE={"ㄱ":"ㅇ","ㄷ":"ㄴ","ㅂ":"ㅁ"};
  const open3=ch=>{ const [c,v,t]=split(ch); return {c:CHO[c],v:JUNG[v],t:JONG[t]}; };
  function speak(word){
    const a=[...word].map(ch=>open3(ch)), log=[], now=()=>a.map(s=>mk(s.c,s.v,s.t)).join(""), note=n=>log.push(n);
    for(let i=0;i<a.length;i++){ const s=a[i], n=a[i+1], two=PAIR[s.t], last=two?two[1]:s.t, rest=two?two[0]:"", move=c=>{ n.c=c; s.t=rest; };
      if(!s.t) continue;
      if(n&&last==="ㅎ"&&PUFF[n.c]){ n.c=PUFF[n.c]; s.t=rest; note("거센소리되기"); continue; }
      if(n&&n.c==="ㅎ"&&PUFF[last]){ move(PUFF[last]); note("거센소리되기"); continue; }
      if(n&&n.c==="ㅇ"&&s.t!=="ㅇ"&&last!=="ㅎ"){ const y=n.v==="ㅣ"&&{"ㄷ":"ㅈ","ㅌ":"ㅊ"}[last]; move(y||(two&&last==="ㅅ"?"ㅆ":last)); note(y?"구개음화":"연음"); continue; }
      const r=REPR[s.t]; if(r!==s.t){ s.t=r; note("받침의 대표 소리"); }
      if(n&&NOSE[r]&&HARD[n.c]){ n.c=HARD[n.c]; note("된소리되기"); } else if(n&&NOSE[r]&&/[ㄴㅁ]/.test(n.c)){ s.t=NOSE[r]; note("비음화"); }
    }
    return {log,out:now()};
  }
  const SPC=[4,8,16,32], WIN=[10,25,50], FIN=[["ㅁ",0,0],["ㅂ",0,1],["ㄴ",1,0],["ㄹ",1,2],["ㅇ",2,0],["ㄱ",2,1]], PL=["입술","혀끝","여린입천장","모르겠어요"], MT=["콧소리","막는 소리","흐르는 소리","모르겠어요"];
  const CTX=[{snd:"가치",o:["같이","가치"],nx:["가요","있어요"],c:[[90,5],[2,70]]},{snd:"꼬치",o:["꽃이","꼬치"],nx:["피었어요","먹었어요"],c:[[80,1],[2,60]]},{snd:"반드시",o:["반드시","반듯이"],nx:["오세요","앉았어요"],c:[[85,3],[2,40]]}];
  const prob=S=>{ const c=CTX[S.cx], n=S.nx, t=c.c[0][n]+c.c[1][n]; return [c.c[0][n]/t,c.c[1][n]/t]; };
  const WD5=["국물","꽃이","좋다","입학","같이","합니다"], SYL=[..."밥먹었어"], pit=S=>{ const b=[150,142,134,126]; b[3]+=S.tn?50:-20; return b; };
  const acc=S=>Math.round(100-(S.env?14:4)-30*Math.exp(-S.sh/8)), SC8=["안부 전화","돈 보내라는 전화","인증번호 전화","새 번호 메시지"], RISK=[0,1,1,1], AC8=["바로 따라 해요","끊고 직접 걸어요","가족만 아는 질문","가족에게 알려요"], SAFE=[0,1,1,1];
  const err=n=>{ let m=0; for(let k=0;k<=400;k++){ const t=k/400; m=Math.max(m,Math.abs(Math.sin(4*Math.PI*t)-Math.sin(4*Math.PI*(Math.min(n-1,Math.floor(t*n))+.5)/n))); } return Math.round(m*100); };
  const steps=[
    {n:"소리를 숫자로",k:"직접 해보기",h:"소리는 숫자 줄이 돼요",legend:"사인파를 실제로 재어 계산한 값이에요.",
     b:`<p>소리는 공기의 떨림이에요. 마이크는 이 떨림의 세기를 아주 짧은 간격마다 재어 <b>숫자 줄</b>로 바꿔요. 자주 잴수록 원래 모양에 가까워요.</p>`,
     c:S=>{ const n=SPC[S.sp1]; return ctl(picks("파동 한 번에 재는 횟수","sp1",SPC.map(v=>v+"번"),S.sp1))+`<p>파동 두 번에 숫자 <b>${2*n}개</b>가 나와요. 원래 모양과 가장 크게 다른 곳은 높이의 약 <b>${err(2*n)}%</b>예요.</p>`; },
     r:`음성 인식에서는 1초에 16,000번쯤 재는 일이 많아요. 파동과 주파수는 signal 앱에서 배워요.`,
     hud:S=>[["재는 횟수",SPC[S.sp1]+"번 / 파동 한 번",0],["가장 큰 차이","약 "+err(2*SPC[S.sp1])+"%",1]],
     scene:S=>{ const n=2*SPC[S.sp1], X0=-260, X1=260, w=(X1-X0)/n, B=[...Array(n).keys()].map(i=>({id:"s1b"+i,x:X0+i*w,y:-20,z:0,w:Math.max(2,w-2),d:40,h:Math.round(110+95*Math.sin(4*Math.PI*(i+.5)/n)),tone:"acc",grow:1,delay:Math.min(i*8,300)})), line=[...Array(81).keys()].map(k=>[X0+k/80*(X1-X0),0,110+95*Math.sin(4*Math.PI*k/80)]);
       return {B,V:[[X0,-20,0],[X1,20,215]],W:[{p:line,tone:"sun",over:1}],L:[lab("s1l",0,0,215,-30,`파동 한 번에 ${SPC[S.sp1]}번 재요`,"sun")]}; }},
    {n:"소리 조각",k:"직접 해보기",h:"짧은 조각으로 잘라 봐요",legend:EX,
     b:`<p>숫자 줄을 아주 짧은 <b>조각</b>으로 잘라 한 조각씩 살펴요. 조각은 조금씩 겹치게 밀며 자르고, 조각마다 어떤 소리와 닮았는지 계산해요.</p>`,
     c:S=>{ const w=WIN[S.wi], f=Math.floor((S.sec*1000-w)/10)+1; return ctl(range("말한 길이","sec",S.sec,1,5,1,S.sec+"초","1초","5초")+picks("조각 하나의 길이","wi",WIN.map(v=>v+"ms"),S.wi))+`<p>${S.sec*1000}ms를 ${w}ms 조각으로 10ms씩 밀며 자르면 <b>${won(f)}개</b>예요.</p>`; },
     r:`음성 인식에서는 조각 길이 25ms, 간격 10ms쯤을 많이 써요. 모델마다 달라요.`,
     hud:S=>[["조각 수",won(Math.floor((S.sec*1000-WIN[S.wi])/10)+1)+"개",1],["조각 길이",WIN[S.wi]+"ms",0]],
     scene:S=>{ const wp=WIN[S.wi]/100*560, B=[{id:"s2pad",x:-280,y:60,z:0,w:560,d:40,h:6},...[0,1,2].map(k=>({id:"s2w"+k,x:-280+k*56,y:-150+k*70,z:0,w:wp,d:50,h:14,tone:["sun","acc","violet"][k]}))];
       return {B,V:[[-280,-150,0],[280,100,20]],L:[...[0,1,2].map(k=>above(B[k+1],"조각 "+(k+1))),under(B[0],"처음 100ms를 확대했어요",{tone:"mute"})]}; }},
    {n:"비슷한 소리",k:"직접 해보기",h:"끝소리가 흐릿해도 좁힐 수 있어요",
     b:`<p>시끄러우면 ‘바_’의 끝소리를 정확히 못 알아듣기도 해요. 그래도 <b>소리 나는 자리와 방법</b>을 안다면 후보를 줄일 수 있어요.</p>`,
     c:S=>{ const m=FIN.filter(f=>(S.pl3===3||f[1]===S.pl3)&&(S.mt3===3||f[2]===S.mt3)).map(f=>mk("ㅂ","ㅏ",f[0])); return ctl(picks("들린 자리","pl3",PL,S.pl3)+picks("들린 방법","mt3",MT,S.mt3))+`<p>후보는 <b>${m.length}개</b>예요: ${m.join(", ")||"없어요"}.</p>`; },
     r:`남은 후보 가운데서 고르는 일은 다음 단계처럼 앞뒤 낱말이 맡아요.`,
     hud:S=>{ const n=FIN.filter(f=>(S.pl3===3||f[1]===S.pl3)&&(S.mt3===3||f[2]===S.mt3)).length; return [["들린 소리",`${PL[S.pl3]} · ${MT[S.mt3]}`,0],["후보",n+"개",1]]; },
     scene:S=>{ const B=FIN.map(f=>{ const ok=(S.pl3===3||f[1]===S.pl3)&&(S.mt3===3||f[2]===S.mt3); return tile("s3"+f[0],-190+f[1]*190,-120+f[2]*100,mk("ㅂ","ㅏ",f[0]),{w:64,d:60,h:ok?40:24,ts:32,face:f[0],fs:14,tone:ok?"sun":"ghost"}); });
       return {B,V:[[-320,-150,0],[250,90,40]],L:[...[0,1,2].map(p=>lab("s3c"+p,-160+p*190,-235,0,0,PL[p],"mute")),...[0,1,2].map(m=>lab("s3r"+m,-320,-90+m*100,0,0,MT[m],"mute"))]}; }},
    {n:"문맥 보기",k:"직접 해보기",h:"같은 소리, 다른 글자",legend:"개수는 설명을 위해 만든 예시예요.",
     b:`<p>소리가 같아도 글자가 다른 낱말이 있어요. 컴퓨터는 <b>앞뒤 낱말</b>을 보고 어느 글자가 더 알맞은지 확률로 골라요.</p>`,
     c:S=>{ const c=CTX[S.cx], p=prob(S), b=p[0]>=p[1]?0:1; return ctl(picks("들린 소리","cx",CTX.map(x=>"["+x.snd+"]"),S.cx)+picks("뒤에 온 말","nx",c.nx,S.nx))+`<p>‘${c.nx[S.nx]}’가 뒤에 오면 <b>${c.o[b]}</b>일 가능성이 ${pct(p[b])}예요.</p>`; },
     r:`실제 음성 인식은 문장 전체를 보고 점수를 매겨요. 그래도 틀릴 수 있어서 중요한 글은 다시 확인해요.`,
     hud:S=>{ const c=CTX[S.cx], p=prob(S); return [["들린 소리","["+c.snd+"]",0],["더 알맞은 글자",c.o[p[0]>=p[1]?0:1],1]]; },
     scene:S=>{ const c=CTX[S.cx], p=prob(S), pod=podium(c.o,p,{right:260,y:-30,id:"s4",label:(t,i)=>`${t} ${pct(p[i])}`}), m=part("hangul4Mic","s4m",-290,0,{on:1});
       return {B:[m,tile("s4n",-180,-55,c.nx[S.nx],{w:120,d:50,h:24,ts:26,tone:"acc"}),...pod.B],V:[[-290,0,120],[300,40,230]],L:[above(m,"["+c.snd+"]",{tone:"sun"}),...pod.L]}; }},
    {n:"글을 소리로",k:"직접 해보기",h:"글자를 소리 나는 대로 바꿔요",legend:"표준 발음법의 규칙으로 실제 계산했어요.",
     b:`<p>글을 읽어 주는 컴퓨터는 먼저 글을 <b>소리 나는 대로</b> 바꿔요. 받침과 이웃 소리를 보고 발음 규칙을 차례로 적용해요.</p>`,
     c:S=>{ const w=WD5[S.w5], r=speak(w); return ctl(picks("낱말","w5",WD5,S.w5))+`<p>‘${w}’ → <b>[${r.out}]</b></p><p>적용한 규칙: ${r.log.length?r.log.join(", "):"없어요. 적은 대로 읽어요."}</p>`; },
     r:`실제 프로그램은 규칙만으로 모자라서 낱말 사전과 예외 표를 함께 써요.`,
     hud:S=>[["적은 글",WD5[S.w5],0],["읽는 소리","["+speak(WD5[S.w5]).out+"]",1]],
     scene:S=>{ const w=[...WD5[S.w5]], r=speak(WD5[S.w5]), o=[...r.out], n=w.length, x=i=>-n*46+i*92, A=w.map((c,i)=>tile("s5a"+i,x(i),-110,c,{w:70,d:64,h:22,ts:38})), B=o.map((c,i)=>tile("s5b"+i,x(i),20,c,{w:70,d:64,h:22,ts:38,tone:c!==w[i]?"sun":""}));
       return {B:[...A,...B],V:[[x(0),-110,0],[x(n-1)+70,84,50]],W:w.map((c,i)=>({p:[[x(i)+35,-40,4],[x(i)+35,14,4]],tone:"solid",arrow:1})),L:[lab("s5l",x(0)+35,-110,22,-40,"적은 글","mute"),lab("s5m",x(0)+35,20,22,-40,"읽는 소리","sun")]}; }},
    {n:"높낮이와 쉼",k:"직접 해보기",h:"끝을 올리면 물음이 돼요",legend:"높낮이와 시간은 설명을 위해 만든 예시예요.",
     b:`<p>같은 글자도 <b>높낮이</b>와 쉬는 곳이 달라지면 다르게 들려요. 읽어 주는 컴퓨터는 문장 부호를 보고 높낮이와 쉼을 정해요.</p>`,
     c:S=>ctl(picks("끝을","tn",["내려요 (밥 먹었어.)","올려요 (밥 먹었어?)"],S.tn)+range("쉬는 시간","ps",S.ps,0,600,100,S.ps+"ms","없음","길게"))+`<p>${S.tn?"끝을 올리면 묻는 말로 들려요.":"끝을 내리면 말하는 글로 들려요."} 전체 시간은 <b>${720+S.ps}ms</b>예요.</p>`,
     r:`쉼표는 짧게, 마침표는 길게 쉬도록 정해 두는 프로그램이 많아요.`,
     hud:S=>[["끝 높이",S.tn?"올라요":"내려요",1],["걸리는 시간",720+S.ps+"ms",0]],
     scene:S=>{ const p=pit(S), gap=S.ps/600*60, B=SYL.map((c,i)=>tile("s6"+i,-200+i*100+(i?gap:0),-30,c,{w:70,d:60,h:Math.round(p[i]/2.2),ts:36,tone:i===3?"sun":""})), sp=part("hangul4Speaker","s6s",290,0,{on:1});
       return {B:[...B,sp],V:[[-200,-30,0],[330,30,120]],L:[under(B[3],S.tn?"올라가요":"내려가요",{tone:"sun"}),above(sp,"소리")]}; }},
    {n:"말투 차이",k:"직접 해보기",h:"낯선 말투는 더 틀려요",legend:"만든 예시 계산이에요. 실제 정확도가 아니에요.",
     b:`<p>컴퓨터는 많이 들어 본 말투를 더 잘 알아들어요. 방언이나 억양이 다른 것은 틀린 게 아니에요. 자료에 적어서 낯설 뿐이에요.</p>`,
     c:S=>ctl(range("내 말투가 든 자료","sh",S.sh,5,60,5,S.sh+"%","적게","많게")+picks("말하는 곳","env",["조용한 곳","시끄러운 곳"],S.env))+`<p>자료의 ${S.sh}%가 내 말투와 비슷하면 알아듣는 비율은 약 <b>${acc(S)}%</b>예요.</p>`,
     r:`그래서 여러 지역과 나이의 목소리를 고르게 모으는 일이 중요해요.`,
     hud:S=>[["내 말투가 든 자료",S.sh+"%",0],["알아듣는 비율","약 "+acc(S)+"%",1]],
     scene:S=>{ const c=part("crowd","s7c",-240,0,{w:150,d:120,n:20,gray:Math.round(20*S.sh/100)}), l=part("laptop","s7l",120,0,{w:120,d:84,h:92,ui:"blank",text:acc(S)+"%",fs:30});
       return {B:[c,l],V:[[-240,0,50],[120,0,100]],L:[under(c,"학습한 목소리"),above(l,"알아듣기",{tone:S.sh<20?"bad":"ok"})],W:[{...link(c,l),flow:go2(1.4,S.sh<20?"bad":"green",3)}]}; }},
    {n:"가짜 목소리",k:"직접 해보기",h:"목소리만 믿지 않아요",legend:EX,
     b:`<p>사람 목소리를 흉내 내는 <b>가짜 소리</b>가 있어요. 낯익은 목소리도 믿으면 안 될 때가 있어요.</p>`,
     c:S=>{ const risk=RISK[S.sc], safe=SAFE[S.ac]; return ctl(picks("받은 전화","sc",SC8,S.sc)+picks("내가 하는 일","ac",AC8,S.ac))+`<p>${!risk?"평범한 안부예요. 걱정 없어요.":safe?"좋아요! 다른 길로 확인했어요.":"위험해요. 목소리가 같아도 가짜일 수 있어요."}</p>`; },
     r:`급히 돈이나 인증번호를 달라면 끊고 알던 번호로 전화해요.`,
     hud:S=>[["위험 신호",RISK[S.sc]?"있어요":"없어요",RISK[S.sc]],["결과",!RISK[S.sc]?"문제없어요":SAFE[S.ac]?"안전해요":"위험해요",1]],
     scene:S=>{ const risk=RISK[S.sc], safe=SAFE[S.ac], good=!risk||safe, p=part("phone","s8p",-250,0,{icon:"bell",st:risk?"bad":"ok",w:56,d:30,h:104}), s=part("safe","s8s",150,0,{m:good?"green":"bad",icon:good?"check":"x",w:80,d:70,h:80});
       return {B:[p,s],V:[[-250,0,110],[150,0,0]],L:[above(p,SC8[S.sc]),above(s,!risk?"문제없어요":safe?"안전해요":"위험해요",{tone:good?"ok":"bad"})],W:[{...link(p,s),flow:go2(1.4,good?"green":"bad",2)}]}; }}
  ];
  return {id:"speech",title:"말을 알아듣고 읽어 주는 컴퓨터",sub:"소리를 숫자로 바꿔 알아듣고, 글자를 소리로 바꿔 읽어 주는 원리를 직접 만져 봐요.",legend:EX,key:"음성 인식 음성 합성 소리 조각 프레임 문맥 발음 규칙 높낮이 억양 사투리 가짜 목소리 딥페이크",
    init:()=>({step:0,sp1:2,sec:2,wi:1,pl3:3,mt3:3,cx:0,nx:0,w5:0,tn:0,ps:200,sh:30,env:0,sc:1,ac:0}),enter:S=>{}, acts:{},
    goals:[["소리를 숫자로 바꾸기",0],["소리를 조각내기",1],["앞뒤 낱말로 글자 고르기",3],["글자를 소리로 바꾸기",4],["높낮이와 말투",5],["가짜 목소리 가려내기",7]],
    hud:S=>steps[S.step].hud(S), steps};
})();

return [FONTL,ENCL,COLL,JAML,SPEL];
})();
