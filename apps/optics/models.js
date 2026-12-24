"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"focus": ["camera_lens"], "aberr": ["camera_lens"], "autofocus": ["camera_lens"], "magnify": ["microscope"]},
{
"camera_lens": {
"t": "카메라 렌즈",
"s": "단면 속에 여러 장의 유리 렌즈가 줄지어 있어요. 금색 조리개 링과 검은 경통도 찾아보세요."
},
"microscope": {
"t": "현미경",
"s": "위쪽 은색 대안렌즈 통과 금색 대물렌즈 회전판을 보세요. 아래에 회색 재물대와 받침이 있어요."
}
});
