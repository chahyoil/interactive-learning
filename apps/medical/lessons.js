"use strict";
startCourse("medical",{chapters:[
  ["그림자로 속 보기",[KEEP["xray"],XPROTECT,DETECT_,KEEP["ct"],CTRECON,CTPROTO_]],
  ["자석과 소리로 보기",[KEEP["mri"],MRISEQ,KEEP["ultrasound"],DOPPLERUS,ENDOSCOPE,COMPARE_]],
  ["몸의 신호 재기",[ECG,PULSEOX,BPCUFF,THERMO_,GLUCOSE,EEGBASE]],
  ["생명을 돕는 기기",[DEFIB,VENT_,INFUSION,DIALYSIS,PACER,DEVSAFE]]
],cases:CASES,sheet:SHEET});
