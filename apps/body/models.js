"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"heart": ["human_heart"], "lung": ["human_lungs"], "reflex": ["human_brain"], "sleep": ["human_brain"], "digestion": ["stomach_intestines"], "energy": ["stomach_intestines"], "kidney": ["kidney"], "bone": ["human_skull", "knee_joint"], "joint": ["knee_joint"], "muscle": ["knee_joint"], "baby": ["fetus_womb"]},
{
"fetus_womb": {
"t": "자궁 속 아기",
"s": "웅크린 아기가 주황색 주머니 안에 있어요. 탯줄이 빨간 태반으로 이어지는 길을 따라가 보세요."
},
"human_brain": {
"t": "뇌",
"s": "분홍색 주름진 큰 덩어리가 대뇌예요. 아래쪽 보라색이 소뇌이고, 노란 부분이 뇌줄기예요."
},
"human_heart": {
"t": "심장",
"s": "색은 피의 종류를 나타내요. 파란 쪽은 산소가 적은 피, 빨간 쪽은 산소가 많은 피가 지나는 길이에요. 위로 솟은 굵은 관들이 대동맥과 폐동맥이에요."
},
"human_lungs": {
"t": "허파와 기관지",
"s": "위에서 내려온 연한 노란 기관이 양쪽으로 나뉘고, 다시 여러 갈래의 기관지로 갈라져요. 양옆의 분홍색 덩어리가 허파예요."
},
"human_skull": {
"t": "두개골",
"s": "크림색 머리뼈와 턱뼈를 보세요. 조금 더 어두운 눈구멍과 이빨 부분도 찾아보세요."
},
"kidney": {
"t": "콩팥",
"s": "짙은 붉은색의 콩 모양을 보세요. 오목한 곳에 빨강·파랑 혈관 토막이 있고 연한 요관이 이어져요."
},
"knee_joint": {
"t": "무릎 관절과 긴뼈",
"s": "넙다리뼈와 정강이뼈 사이에 무릎뼈가 있어요. 황갈색 인대와 뼈 끝의 파란 연골 덮개를 찾아보세요."
},
"stomach_intestines": {
"t": "위와 창자",
"s": "분홍색 J자 모양이 위예요. 베이지색으로 꼬불꼬불한 소장을 굵은 갈색 대장이 둘러싸고 있어요."
}
});
