"use strict";
startCourse("circuit",{chapters:[
  ["회로의 기본",[LOOP,RESIST,SERIES,METER,GROUND]],
  ["반도체",[KEEP["diode"],KEEP["mosfet"],LEDS,BJT,SENSOR]],
  ["물결 다루기",[KEEP["amplifier"],KEEP["storage"],FILTER,OSC,OPAMP]],
  ["전기 공급하기",[KEEP["supply"],REGUL,BATT,CHARGE]],
  ["하나로 만들기",[ADC,MCU,BUS,PCB,FAULT]]
],cases:CASES,sheet:SHEET});
