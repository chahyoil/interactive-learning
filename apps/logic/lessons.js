"use strict";
startCourse("logic",{chapters:[
  ["0과 1과 게이트",[BITS,KEEP["nand"],KEEP["gates"],TRUTH,SIMPLIFY,DELAY]],
  ["셈하고 고르는 회로",[KEEP["adder"],COMPARE,MUXDEC,SHIFTER,ALU,MULT]],
  ["기억하고 박자 맞추기",[KEEP["memory"],CLOCK,COUNTER,FSM,RAM]],
  ["CPU 만들기",[KEEP["cpu"],ISA,JUMP,DEVICE,PIPELINE,FASTER]]
],cases:CASES,sheet:SHEET});
