"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"ct": ["ct_scanner"], "ctrecon": ["ct_scanner"], "mri": ["mri_scanner"], "defib": ["aed_defibrillator"], "pacer": ["pacemaker"]},
{
"aed_defibrillator": {
"t": "자동 심장 충격기",
"s": "노란 본체 위의 초록 단추를 찾아보세요. 검은 선으로 이어진 흰 전극 패드 두 장이 있어요."
},
"ct_scanner": {
"t": "CT 촬영기",
"s": "흰 고리 모양 장치 가운데에 파란 구멍이 있어요. 앞쪽에 놓인 회색 침대가 고리 안으로 들어가는 길이에요."
},
"mri_scanner": {
"t": "MRI 촬영기",
"s": "커다란 흰 터널 모양 몸체를 보세요. 가운데 어두운 구멍으로 회색 환자 침대가 들어가요."
},
"pacemaker": {
"t": "심장 박동기",
"s": "작은 은색 본체에 검은 연결부가 있어요. 거기서 나온 가느다란 색깔 선 두 가닥을 따라가 보세요."
}
});
