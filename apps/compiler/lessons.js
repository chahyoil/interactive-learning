"use strict";
startCourse("compiler",{chapters:[
  ["글자에서 나무까지",[CALCLANG,LEXER,PARSE,PRECEDE,AST_,SYNERR]],
  ["뜻 확인과 중간 코드",[NAMES,TYPECHECK,IR_,FOLD,DEADCODE,PASSES]],
  ["기계어와 레지스터",[STACKVM,REGS,REGALLOC,ASM,CALLCONV]],
  ["돌리는 법과 메모리",[INTERP,JITC,STACKHEAP,REFCOUNT,MARKSWEEP,GENGC]]
],cases:CASES,sheet:SHEET});
