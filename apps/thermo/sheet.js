"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:단계"를 누르면 그 레슨으로 가요 */
const SHEET=()=>{
  const to=(id,t,s=1)=>`<a data-go="${id}:${s}" role="link" tabindex="0">${t}</a>`;
  const card=(t,b,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${b}</section>`;
  const R=8.314, f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR");
  // 분자 한 개의 제곱평균제곱근 속력 √(3RT/M), 300 K, M은 kg/mol
  const GAS=[["수소 H₂",.002016],["헬륨 He",.004003],["질소 N₂",.02801],["산소 O₂",.032],["이산화탄소 CO₂",.04401]], vrms=M=>Math.sqrt(3*R*300/M);
  const CS=[["물",4.18],["얼음",2.09],["알루미늄",.90],["철",.45],["구리",.385]];
  // 포화 수증기량(g/m³)의 표를 이어서 어림한 값
  const SAT=[[0,4.85],[5,6.8],[10,9.4],[15,12.8],[20,17.3],[25,23],[30,30.4],[35,39.6]];
  const sat=t=>{ const i=Math.max(0,Math.min(SAT.length-2,Math.floor(t/5))), [a,b]=[SAT[i],SAT[i+1]]; return b[1]*(t-a[0])/(b[0]-a[0])+a[1]*(b[0]-t)/(b[0]-a[0]); };
  const dewPt=g=>{ for(let i=0;i<SAT.length-1;i++) if(g<=SAT[i+1][1]) return SAT[i][0]+5*(g-SAT[i][1])/(SAT[i+1][1]-SAT[i][1]); return 35; };
  const hum=[[30,60],[30,40],[20,80]].map(([t,h])=>{ const g=sat(t)*h/100; return [`${t} °C, 상대습도 ${h}%`,f1(g)+" g/m³",f1(dewPt(g))+" °C"]; });
  const heat=[["얼음 1 kg을 0 °C에서 녹여요",334],["물 1 kg을 0 °C에서 100 °C로 데워요",4.18*100],["100 °C 물 1 kg을 수증기로 바꿔요",2256]], tot=heat.reduce((a,b)=>a+b[1],0);
  const eta=h=>1-300/h, KB=1.380649e-23, lan=KB*300*Math.LN2;
  const sci=v=>{ const e=Math.floor(Math.log10(v)), m=v/10**e, S="⁰¹²³⁴⁵⁶⁷⁸⁹"; return m.toFixed(1)+"×10"+(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>S[+c]).join(""); };
  return `<h1>요약표</h1><p class="lead">열과 분자를 공부하며 곁에 두고 보는 표예요. 파란 글씨를 누르면 그 레슨으로 가요.</p>
<div class="sheet">
${card("온도와 분자 속력",table(["바꾸기","값"],[["섭씨 → 켈빈","K = °C + 273.15"],["절대영도","0 K = −273.15 °C"],["물이 얼고 끓는 때","273.15 K, 373.15 K"],["평균 운동에너지","온도(K)에 비례해요"]])+GAP+table(["기체 (300 K)","분자 속력(어림)",""],GAS.map(([n,M])=>[n,num(vrms(M))+" m/s",`<span class="meter" style="width:${Math.round(vrms(M)/14)}px"></span>`]))+`<p>가벼운 분자일수록 빨라요. ${to("motion","온도와 움직임")}, ${to("thermometer","온도 눈금")}, ${to("speeddist","속력 분포")}</p>`)}
${card("열량 계산",table(["물질","비열 kJ/(kg·K)"],CS.map(([n,c])=>[n,String(c)]))+`<p>Q = m × c × ΔT예요. 물 0.5 kg을 20 K 올리면 ${f1(.5*4.18*20)} kJ이에요.</p><p>섞은 온도는 (m₁c₁T₁ + m₂c₂T₂) ÷ (m₁c₁ + m₂c₂)예요. ${to("specific","열량 계산")}, ${to("mixing","섞기")}</p>`)}
${card("기체 법칙",table(["이름","식"],[["보일","온도가 같을 때 PV = 일정"],["샤를","압력이 같을 때 V ÷ T = 일정"],["합친 식","PV ÷ T = 일정"],["이상기체","PV = nRT"]])+`<p>R = 8.314 J/(mol·K), 1 atm = 101,325 Pa, 0 °C 1 atm에서 1 mol ≈ 22.4 L예요. 온도는 꼭 켈빈이에요.</p><p>${to("boyle","보일")}, ${to("charles","샤를")}, ${to("ideal","기체 법칙")}, ${to("mole","몰")}</p>`)}
${card("상태 변화의 열",table(["하는 일","드는 열"],[...heat.map(([a,v])=>[a,num(v)+" kJ"]),["합계",num(tot)+" kJ"]])+`<p>녹거나 끓는 동안에는 열을 넣어도 온도가 그대로예요. ${to("phase","가열 곡선")}, ${to("latentheat","숨은 열")}, ${to("evaporation","증발")}, ${to("freezing","어는점")}</p>`)}
${card("습도와 이슬점",table(["공기","수증기량","이슬점"],hum)+`<p>상대습도 = 지금 수증기량 ÷ 포화 수증기량이에요. 표의 값은 어림이에요. 이슬점까지 식으면 물방울이 맺혀요. ${to("dew","습도와 이슬")}, ${to("phasediagram","물질의 지도")}</p>`)}
${card("열역학 법칙",table(["법칙","내용"],[["0법칙","A=C, B=C이면 A=B (온도의 뜻)"],["1법칙","ΔU = Q − W (에너지 보존)"],["2법칙","열은 저절로 뜨거운 곳에서 찬 곳으로, 전체 엔트로피는 줄지 않아요"],["3법칙","유한한 단계로는 0 K에 닿을 수 없어요"]])+`<p>Q는 받으면 +, W는 기체가 하면 +예요. ${to("laws","열의 규칙 세 가지")}</p>`,1)}
${card("엔트로피와 카르노 효율",table(["뜨거운 쪽","효율 (찬 쪽 300 K)",""],[400,500,600,800,1000].map(h=>[h+" K",f1(eta(h)*100)+"%",`<span class="meter" style="width:${Math.round(eta(h)*120)}px"></span>`]))+`<p>효율 = 1 − Tc ÷ Th (켈빈). 엔트로피 S = k ln W, k = 1.38×10⁻²³ J/K예요. 정보 1비트를 지우는 최소 열은 kT ln 2, 300 K에서 약 ${sci(lan)} J이에요.</p><p>${to("microstate","경우의 수")}, ${to("entropy","되돌아가지 않는 이유")}, ${to("engine","열기관")}, ${to("carnot","카르노")}, ${to("demon","도깨비와 정보")}</p>`,1)}
</div>`;
};
