"use strict";
startCourse("analysis",{chapters:[
  ["섞인 것 나누기",[KEEP["paper"],SAMPLE,FILTER,EXTRACT,CHROMCOL,RETENT]],
  ["빛으로 재기",[KEEP["beer"],CALIB,UVVIS,KEEP["spectra"],FLUOR,NMR_]],
  ["무게와 모양으로 정체 밝히기",[KEEP["mass"],ISOPAT,FRAG,ELEMAN,KEEP["bragg"],SOLVE]],
  ["얼마나 정확할까",[ERRORS,STDDEV,LOD,ELECTRODE,REALTEST]]
],cases:CASES,sheet:SHEET});
