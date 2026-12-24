"use strict";
const SHEET=()=>{
  const linkTo=(id,t)=>`<a data-go="${id}:1" role="link" tabindex="0">${t}</a>`;
  const card=(title,rows,note,wide=false)=>`<section class="card${wide?" wide":""}"><h3>${title}</h3>${table(["개념","기억할 점"],rows.map(([id,t,s])=>[linkTo(id,t),s]))}<p>${note}</p></section>`;
  return `<h1>요약표</h1><p class="lead">작은 분자에서 쓰고 난 제품까지 따라가요. 파란 글씨를 누르면 해당 레슨의 첫 단계로 가요.</p>
  <div class="sheet">`+[
    card("첨가 중합과 축합 중합",[
      ["addition-polymer","첨가 중합","에틸렌의 이중 결합이 열리며 이어져요."],
      ["condensation-polymer","축합 중합","작용기가 만나 물 같은 작은 분자가 빠져요."]
    ],"질량을 셀 때는 반응한 원료에서 빠져나간 분자의 질량을 빼요."),
    card("중합도와 분자량",[
      ["monomer-chain","중합도 n","사슬 한 줄에 든 반복 단위 수예요."],
      ["polymer-mass","몰 질량","반복 단위 몰 질량 × n으로 어림해요."],
      ["molecular-weight-dist","분자량 분포","긴 사슬은 무게평균에 더 크게 작용해요."]
    ],"폴리에틸렌에서 양 끝의 차이를 무시하면 28 g/mol × 1,000 ≈ 28,000 g/mol이에요."),
    card("결정과 유리 전이",[
      ["polymer-crystal","결정","사슬이 규칙적으로 줄 선 부분이에요."],
      ["glass-melt","유리 전이 Tg","비결정 부분의 사슬 마디가 움직이기 쉬워져요."]
    ],"결정이 녹는 온도는 녹는점 Tm이에요. Tg를 지나도 결정이 남을 수 있어요."),
    card("가교와 고무",[
      ["branching-crosslink","가교","사슬 사이에 다리를 놓아요."],
      ["rubber-elastic","탄성","늘어선 사슬이 다시 구불구불해지려 해요."],
      ["vulcanization","가황","황으로 고무 사슬을 이어요."]
    ],"다리가 알맞게 있으면 사슬이 빠져나가지 않아요. 너무 촘촘하면 늘리기 어려워요."),
    card("열가소성과 열경화성",[
      ["thermoplastic","열가소성","가열하면 흐르고 식히면 다시 굳어요."],
      ["thermoset","열경화성","굳은 그물이 남아 다시 녹이기 어려워요."]
    ],"새 모양을 만들기 전에 가열했을 때 사슬끼리 미끄러질 수 있는지 살펴요."),
    card("섬유 늘리기",[
      ["fiber-spinning","연신","뽑은 실을 늘려 사슬 방향을 맞춰요."],
      ["fiber-spinning","늘림 배수","늘린 뒤 길이 ÷ 처음 길이예요."]
    ],"부피가 같다면 길이가 3배일 때 단면적은 ⅓이에요. 정렬된 방향으로 당기는 힘에 잘 견뎌요."),
    card("재활용과 분해",[
      ["mechanical-recycling","녹여 쓰기","같은 재질을 모아 씻고 말려요. 열로 사슬이 짧아질 수 있어요."],
      ["chemical-recycling","분자로 되돌리기","사슬을 끊어 작은 분자를 얻고 정제해 다시 이어요."],
      ["polymer-degrade","조각 나기","빠져나간 물질이 없으면 조각의 전체 질량은 같아요."],
      ["bioplastic","생분해","원료의 출처와 별개로 미생물, 온도, 습기와 시간을 확인해요."],
      ["plastic-lifecycle","에너지 비교","같은 양을 기준으로 절약하거나 회수한 에너지에서 처리에 쓴 양을 빼요."]
    ],"먼저 쓰는 양을 줄이고 다시 쓸 길을 찾아요. 버릴 때는 지역 배출 안내를 확인해요.",true)
  ].join("")+"</div>";
};
