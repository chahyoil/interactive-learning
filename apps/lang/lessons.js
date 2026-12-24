"use strict";
startCourse("lang",{chapters:[
  ["글자에서 나무로",[KEEP["lexer"],GRAMMAR,PRECED,KEEP["parser"],SYNERR]],
  ["이름과 뜻",[SCOPE,TYPECHK,KEEP["stack-machine"],REGS,OPTIM]],
  ["실행 중인 프로그램",[KEEP["calls"],CTRL,RECUR,CLOSE,THROW,GENER]],
  ["메모리와 빠르게 돌리기",[KEEP["heap"],REFC,GENS,INTERP,JIT,WHOLE]]
],cases:CASES,sheet:SHEET});
