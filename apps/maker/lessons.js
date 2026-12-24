"use strict";
startCourse("maker",{chapters:[
  ["쌓아서 만들기",[KEEP["print"],FILAMENT,SLICER,SUPPORT,POSTPRO,RESIN]],
  ["깎아서 만들기",[KEEP["cut"],TOOLMAT,CNCPATH,LATHE,MILLSET,SURFACE]],
  ["찍어서 만들기",[KEEP["mold"],INJECT,MOLDCOOL,SANDCAST,PRESS_]],
  ["정확하게 맞추기",[KEEP["fit"],TOLSTACK,MEASURE,PICKWAY,COSTCOMP]]
],cases:CASES,sheet:SHEET});
