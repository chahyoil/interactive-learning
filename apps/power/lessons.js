"use strict";
startCourse("power",{chapters:[
  ["전기를 만드는 원리",[KEEP["induction"],GENERATOR,TURBINE,TRANSFORMER,POWERUNIT]],
  ["자연에서 얻는 전기",[KEEP["nature"],HYDRODAM,WINDPOWER,SOLARCELL,SOLARSITE,GEOTHERMAL]],
  ["열로 돌리는 발전소",[KEEP["steam"],CARNOTLIM,GASCOMBO,COGEN,FUELCOMP,KEEP["atom"]]],
  ["전기가 집에 오기까지",[KEEP["grid"],FREQ,TRANSMISSION,STORAGE,DUCK,BLACKOUT]]
],cases:CASES,sheet:SHEET});
