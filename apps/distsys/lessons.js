"use strict";
startCourse("distsys",{chapters:[
  ["여러 대로 나누는 까닭과 깨지는 세계",[WHYMANY,LATENCY,LOSSY,CLOCKS,LAMPORT]],
  ["복제와 나누기",[REPLICA,REPLAG,LEADERLESS,SHARD,CHASH]],
  ["일관성과 합의",[CAP,LEVELS,QUORUM,RAFT,LOGREP,SPLIT]],
  ["고장을 견디며 일하기",[HEARTBEAT,RETRY,IDEMP,BREAKER,TWOPC,QUEUE]]
],cases:CASES,sheet:SHEET});
