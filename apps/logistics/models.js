"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"teu": ["container_ship"], "hubspoke": ["container_ship"], "container": ["shipping_container"], "cranes": ["gantry_crane"], "cold-zones": ["reefer_truck"], "insulate": ["reefer_truck"]},
{
"container_ship": {
"t": "컨테이너선",
"s": "갑판 위에 여러 색 컨테이너가 높이 쌓여 있어요. 선체 아래는 붉은색이고, 뒤쪽에 흰 조종탑이 있어요."
},
"gantry_crane": {
"t": "컨테이너 크레인",
"s": "파란 철골 다리 위로 긴 팔이 바다 쪽으로 뻗어 있어요. 팔 아래 줄에 매달린 집게 틀을 찾아보세요."
},
"reefer_truck": {
"t": "냉장 트럭",
"s": "파란 운전석 뒤로 하얀 단열 상자가 붙어 있어요. 상자 앞 위쪽의 작은 냉동 장치를 찾아보세요."
},
"shipping_container": {
"t": "컨테이너",
"s": "청회색 철판 옆면에 세로 주름이 나 있어요. 끝쪽 두 짝 문의 긴 잠금 막대와 모서리 부품을 찾아보세요."
}
});
