"use strict";
startCourse("llm",{chapters:[
  ["글이 숫자가 되기까지",[KEEP["next-word"],KEEP["tokenizer"],EMBED,POSITION,DATA]],
  ["트랜스포머 속",[KEEP["attention"],HEADS,FFN,BLOCK,KVCACHE]],
  ["배우기",[KEEP["training"],LOSS,OPTIM,SCALE,PARALLEL]],
  ["대화하는 AI",[KEEP["assistant"],SFT,PREFER,REASON,SAMPLE]],
  ["한계와 속 들여다보기",[HALLU,BIAS,INTERP,QUANT]]
],cases:CASES,sheet:SHEET});
