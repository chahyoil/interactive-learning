"use strict";
startCourse("dl",{chapters:[
  ["뉴런에서 그물로",[KEEP["neuron"],ACTIV,KEEP["layers"],LOSSFN,CHAINR]],
  ["잘 배우게 하기",[INIT,NORM,DATAPREP,KEEP["overfit"],REGUL,METRICS]],
  ["보고 듣는 눈과 귀",[KEEP["cnn"],DEEPCNN,DETECT,SEQ,SPEECH,VIT]],
  ["만들어 내고 빌려 쓰기",[AUTOENC,KEEP["generate"],DIFFUSE,TRANSFER,TRUST]]
],cases:CASES,sheet:SHEET});
