"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"windpower": ["wind_turbine"], "nature": ["wind_turbine"], "steam": ["steam_turbine_generator"], "induction": ["steam_turbine_generator"], "atom": ["cooling_tower"], "generator": ["steam_turbine_generator"], "transformer": ["transformer_core"], "carnotlim": ["cooling_tower"]},
{
"cooling_tower": {
"t": "냉각탑",
"s": "연한 회색 콘크리트가 가운데서 잘록하게 굽은 모양이에요. 꼭대기에서 흰 증기가 올라가요."
},
"steam_turbine_generator": {
"t": "증기 터빈 발전기",
"s": "하나의 축에 회색 터빈과 파란 발전기가 이어져 있어요. 빨간 관은 터빈 쪽으로 이어지는 배관이에요."
},
"transformer_core": {
"t": "변압기",
"s": "은색 얇은 철판을 쌓은 철심을 보세요. 철심 두 다리에 구리색 코일이 하나씩 감겨 있어요."
},
"wind_turbine": {
"t": "풍력 터빈",
"s": "높은 흰 기둥 위에 회색 발전실이 있어요. 길게 굽은 날개 세 장이 돌아가는 모습을 살펴보세요."
}
});
