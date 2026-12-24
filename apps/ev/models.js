"use strict";
/* 3D 모형: 레슨 id → 모형 id. 모형 데이터는 models/<id>.js (단추를 누를 때 불러와요) */
M3D.map({"motor": ["ev_motor"], "regen": ["ev_motor"], "ions": ["battery_pack"], "motorkind": ["ev_motor"], "pack": ["battery_pack"]},
{
"battery_pack": {
"t": "배터리 팩",
"s": "은색 원통형 셀이 줄지어 있고 금색 띠가 셀들을 이어 줘요. 모두 검은 쟁반 안에 놓여 있어요."
},
"ev_motor": {
"t": "전기 모터",
"s": "구리 코일이 감긴 은색 고정자 안에 빨간 회전자가 있어요. 가운데를 회색 축이 지나가요."
}
});
