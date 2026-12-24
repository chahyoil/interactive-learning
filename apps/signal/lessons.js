"use strict";
startCourse("signal",{chapters:[
  ["소리와 그림을 숫자로",[KEEP["pcm"],ALIAS,QUANTBITS,SOUNDZIP,PICZIP,VIDEO_]],
  ["주파수로 보기",[KEEP["fourier"],FILTER,SPECTRO,ECHO,FASTFT]],
  ["전파로 보내기",[KEEP["radio"],ANTENNA,PROPAG,QAM,CAPACITY,OFDM]],
  ["잡음과 오류를 이기는 법",[BER,KEEP["code"],CRC,KEEP["cell"],MULTIACC,RADAR]]
],cases:CASES,sheet:SHEET});
