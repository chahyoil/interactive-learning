"use strict";
startCourse("kernel",{chapters:[
  ["전원을 켜고 커널이 깨어나기까지",[BOOTLOAD,MODES,DECOMP,STARTK,PID1]],
  ["주소와 특권, 메모리 맡기",[RING_,GDT_,WALK,PAGEALLOC]],
  ["인터럽트와 예외, 그리고 시간",[IDTLOOK,EXCEPT,IRQ_,BOTTOM,CLOCK]],
  ["시스템 콜과 프로그램 실행",[SYSCALL,SYSTAB,EXECVE,OPENPATH,CGROUP]],
  ["여러 코어를 위한 동기화와 커널 도구",[SPIN,SLEEPLOCK,SEQRCU,PERCPU,KDS]]
],cases:CASES,sheet:SHEET});
