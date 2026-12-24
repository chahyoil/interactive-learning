"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"plates": ["earth_cutaway"], "quake": ["earth_cutaway", "volcano_cutaway"], "strata": ["ammonite_fossil"]},
{
"ammonite_fossil": {
"t": "암모나이트 화석",
"s": "갈색 돌 안에 소용돌이 모양 껍데기가 있어요. 흰 줄무늬 결이 껍데기의 층을 보여 줘요."
},
"earth_cutaway": {
"t": "지구 단면",
"s": "한 조각을 잘라 낸 곳에서 층을 살펴보세요. 얇은 갈색 지각, 주황 맨틀, 노란 외핵, 흰 내핵 순서예요."
},
"volcano_cutaway": {
"t": "화산 단면",
"s": "아래쪽 빨간 마그마 방에서 가운데 주황색 길이 위로 올라가요. 회색 화산재와 층진 갈색 암석도 보세요."
}
});
