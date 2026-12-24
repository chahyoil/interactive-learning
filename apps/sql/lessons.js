"use strict";
startCourse("sql",{chapters:[
  ["표에서 꺼내기",[KEEP["select"],WHEREPLUS,SORTPAGE,CALCCOL,TYPES,NULLS]],
  ["묶고 잇고 겹치기",[KEEP["group"],KEEP["join"],SUBQ,SETOPS,SELFJOIN,WINDOW_]],
  ["표를 만들고 고치기",[CREATETBL,INSERTROW,UPDEL,FKEYS,NORMAL,ERD]],
  ["빠르고 안전하게",[INDEX_,EXPLAIN_,TXN,CONCUR,SAFESQL,KEEP["shop"]]]
],cases:CASES,sheet:SHEET});
