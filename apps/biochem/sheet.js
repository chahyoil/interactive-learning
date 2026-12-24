"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:단계"를 누르면 그 레슨으로 가요 */
const SHEET=()=>{
  const to=(id,t)=>`<a data-go="${id}:1" role="link" tabindex="0">${t}</a>`;
  const card=(t,b,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${b}</section>`;
  const foot=(...a)=>`<p>${a.map(([id,t])=>to(id,t)).join(", ")}</p>`;
  return `<h1>요약표</h1><p class="lead">숫자를 셀 때 곁에 두고 보는 표예요. 파란 글씨를 누르면 그 레슨으로 가요. 값은 보통 값이고 교과서마다 달라요.</p>
<div class="sheet">
${card("효소 속도와 Km",table(["알고 싶은 것","기억할 것"],[["속도","v = Vmax[S] / (Km + [S])"],["Km","속도가 Vmax의 절반일 때 기질 농도"],["Km이 작으면","적은 기질에도 잘 붙어요"],["효소를 2배로","Vmax 2배, Km은 그대로"],["역수 그래프","y절편 1/Vmax, x절편 −1/Km"]])+foot(["michaelis-menten","기질과 속도"],["lineweaver-burk","그래프 읽기"],["enzyme-conditions","온도와 산성도"]))}
${card("억제와 되먹임",table(["방식","Km","Vmax"],[["경쟁 억제","커 보여요","그대로"],["순수한 비경쟁 억제","그대로","줄어요"]])+`<p>되먹임은 마지막 산물이 앞쪽 효소를 막는 일이에요. 쌓이면 멈추고 줄면 다시 돌아요.</p>`+foot(["inhibitor-kinetics","억제 읽기"],["allostery-feedback","스스로 조절"]))}
${card("단백질 접힘 에너지",table(["항목","뜻"],[["ΔG = ΔH − TΔS","음수면 접힌 쪽이 유리해요"],["물을 싫어하는 곁가지","안쪽으로 숨어요"],["안정한 정도","보통 수십 kJ/mol의 작은 차이"],["열·산","풀려요(변성)"],["접힘 네 단계","서열, 나선·병풍, 전체, 모임"]])+foot(["protein-levels","네 단계"],["fold-energy","접힘 에너지"],["misfold-chaperone","잘못 접히면"]))}
${card("ATP와 에너지 동전",table(["항목","값"],[["ATP → ADP + 인산","약 30 kJ/mol이 나와요"],["몸에 있는 ATP","몇 초 분이라 계속 만들어요"],["NADH 하나","ATP 약 2.5개"],["FADH₂ 하나","ATP 약 1.5개"],["포도당 하나(호흡)","ATP 약 30~32개"]])+foot(["atp-energy","에너지 동전"],["atp-budget","ATP 합산"]))}
${card("해당 과정과 회로",table(["길 (포도당 1개)","얻는 것"],[["해당 과정","ATP 2(순이익), NADH 2"],["피루브산 → 아세틸","NADH 2, CO₂ 2"],["회로 두 바퀴","NADH 6, FADH₂ 2, GTP 2, CO₂ 4"]])+foot(["glycolysis","반으로 쪼개기"],["krebs-cycle","도는 회로"]))}
${card("전자전달과 ATP 합성효소",table(["순서","하는 일"],[["NADH·FADH₂","전자를 내놓아요"],["막 단백질 복합체","전자가 내려가며 H⁺를 퍼내요"],["산소","전자를 받아 물이 돼요"],["ATP 합성효소","H⁺가 돌아오며 ATP를 만들어요"],["에너지 계산","ΔG = −nFΔE"]])+foot(["electron-chain","전자 줄"],["atp-synthase","ATP 합성효소"]))}
${card("광합성과 발효",table(["반응","들어가는 것","나오는 것"],[["명반응 (O₂ 1개당)","빛, 물 2","O₂ 1, NADPH 2, ATP 약 3"],["캘빈 회로 (포도당 1개당)","CO₂ 6, ATP 18, NADPH 12","포도당 만큼의 당 재료"],["젖산 발효","포도당 1","젖산 2, ATP 2"],["에탄올 발효","포도당 1","에탄올 2, CO₂ 2, ATP 2"],["산소 호흡","포도당 1, O₂ 6","CO₂ 6, 물, ATP 약 30~32"]])+foot(["light-reaction","명반응"],["calvin-cycle","캘빈 회로"],["photo-efficiency","효율"],["fermentation","발효"],["aerobic-vs-fermentation","호흡과 발효"]),1)}
</div>`;
};
