"use strict";
startCourse("civil",{chapters:[
  ["물을 다루기",[KEEP["dam"],RESERV,SPILL,SEEP,LOCK_]],
  ["땅속과 비탈",[SOIL,FOUND,RETAIN,KEEP["slope"],KEEP["tunnel"],LINING]],
  ["콘크리트와 쇠",[KEEP["concrete"],MIX,REBAR,PRESTR,CORRODE]],
  ["바다와 땅 만들기",[KEEP["coast"],WAVE,TIDE,SETTLE,BREAKW,MONITOR]]
],cases:CASES,sheet:SHEET});
