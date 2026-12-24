"use strict";
startCourse("drug",{chapters:[
  ["약이 몸속을 지나가는 길",[KEEP["route"],ABSORB,DISTRIB,METAB,EXCRETE,FOODINT]],
  ["열쇠와 자물쇠",[KEEP["receptors"],TARGETS,AGON,ENZINH,AFFIN,SELECTIV]],
  ["시간에 따른 약의 양",[KEEP["decay"],CLEAR,STACK,WINDOW,RELEASE,LAG]],
  ["새 약이 만들어지기까지",[KEEP["trials"],DESIGN,SCREEN,BLIND,SAFETYM,RESIST]]
],cases:CASES,sheet:SHEET});
