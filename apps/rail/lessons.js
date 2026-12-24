"use strict";
startCourse("rail",{chapters:[
  ["바퀴와 선로",[KEEP["rolling"],GAUGE,TRACKB,THERMAL,ADHES]],
  ["곡선과 경사",[KEEP["curve"],CANT,TRANS,SWITCH,GRADE]],
  ["힘과 멈춤",[TRACTION,POWER_L,KEEP["speed"],BRAKE,AERO,ENERGY]],
  ["안전한 운행",[KEEP["signals"],ATP,TIMETABLE,STATION,MAINT,CROSS]]
],cases:CASES,sheet:SHEET});
