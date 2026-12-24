"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"wafer": ["silicon_wafer"], "dicing": ["silicon_wafer"], "euv": ["euv_machine"]},
{
"euv_machine": {
"t": "노광 장비",
"s": "회색 금속 상자 안에 금빛과 은빛 관이 얽혀 있어요. 오른쪽의 둥근 거울과 아래의 웨이퍼 놓는 판을 찾아보세요."
},
"silicon_wafer": {
"t": "웨이퍼",
"s": "거울처럼 빛나는 둥근 판에 작은 네모 칸이 격자로 가득해요. 왼쪽 아래 가장자리의 납작하게 깎인 부분을 찾아보세요."
}
});
