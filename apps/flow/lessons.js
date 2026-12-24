"use strict";
startCourse("flow",{chapters:[
  ["흐름의 기본",[PRESSURE,FLOWRATE,KEEP["bernoulli"],VISC,REYNOLDS]],
  ["관 속의 흐름",[KEEP["friction"],PIPENET,VALVE,SIPHON,HAMMER,METER]],
  ["펌프와 팬",[KEEP["pump"],PUMPCURVE,CAVIT,FAN,HYDRAUL]],
  ["바깥을 흐르는 공기와 물",[KEEP["vortex"],KEEP["drag"],BOUNDARY,WING,WINDLOAD,TUNNEL]]
],cases:CASES,sheet:SHEET});
