"use strict";
startCourse("flight",{chapters:[
  ["뜨는 힘",[KEEP["propeller"],PROPS,BATTERY_,PAYLOAD,AIRDEN]],
  ["드론 몸 가누기",[KEEP["quad"],IMU,PID,MIXER,GUST]],
  ["비행기 날개",[WING,DRAG,KEEP["axes"],KEEP["stall"],TURN,GLIDE]],
  ["스스로 나는 비행",[KEEP["navigation"],FUSION,PATH_,LAND,FAILS,AIRSPACE]]
],cases:CASES,sheet:SHEET});
