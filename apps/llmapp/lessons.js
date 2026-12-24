"use strict";
startCourse("llmapp",{chapters:[
  ["잘 부탁하기",[KEEP["prompt"],TOKENS,ROLES,STRUCT,CHAIN]],
  ["뜻으로 찾고 자료 붙이기",[KEEP["embed"],KEYWORD,VINDEX,DOCPREP,KEEP["rag"],QUERYRW]],
  ["모델 고르고 맞추기",[MODELPICK,LONGDOC,MULTIMOD,KEEP["tune"],TUNEDATA]],
  ["재고 지키고 운영하기",[KEEP["eval"],JUDGE,RAGCHECK,GUARD,KEEP["serve"],MONITOR]]
],cases:CASES,sheet:SHEET});
