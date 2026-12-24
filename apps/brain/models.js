"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"nerve": ["human_brain"], "memory": ["human_brain"], "eye": ["human_eye"], "ear": ["inner_ear_cochlea"]},
{
"human_brain": {
"t": "뇌",
"s": "분홍색 주름진 큰 덩어리가 대뇌예요. 아래쪽 보라색이 소뇌이고, 노란 부분이 뇌줄기예요."
},
"human_eye": {
"t": "눈",
"s": "바깥의 흰 막이 공막이고 앞쪽의 파란 부분이 홍채예요. 투명한 수정체와 뒤쪽 분홍 망막, 노란 시신경도 찾아보세요."
},
"inner_ear_cochlea": {
"t": "속귀(달팽이관)",
"s": "크림색 소용돌이가 달팽이관이에요. 주황색 반고리관 세 개와 작은 회색 귓속뼈 세 개도 찾아보세요."
}
});
