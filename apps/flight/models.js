"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"quad": ["quadcopter"], "fusion": ["quadcopter"], "failsafe": ["quadcopter"], "propeller": ["propeller"], "axes": ["airliner"], "stall": ["airliner"]},
{
"airliner": {
"t": "여객기",
"s": "흰 동체와 파란 꼬리날개를 보세요. 뒤로 젖혀진 회색 날개 아래에 엔진이 하나씩 달려 있어요."
},
"propeller": {
"t": "프로펠러",
"s": "회색 날개 두 장이 비틀려 있는 모양을 보세요. 금색 허브가 짧은 검은 모터에 이어져 있어요."
},
"quadcopter": {
"t": "쿼드콥터 드론",
"s": "검은 팔 네 개 끝에 빨간 프로펠러가 달려 있어요. 가운데 몸체의 작은 카메라와 착륙 다리도 찾아보세요."
}
});
