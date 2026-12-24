"use strict";
startCourse("robot",{chapters:[
  ["팔이 움직이는 법",[KEEP["arm"],DOF,ACTUATOR,INVKIN,TRAJ,GRIPPER]],
  ["재고 느끼기",[KEEP["sense"],ENCODER,DISTANCE,IMU,CAMVIS,KALMAN]],
  ["목표를 맞추는 제어",[KEEP["pid"],RESPONSE,TUNING,FEEDFWD,CASCADE,KEEP["balance"]]],
  ["스스로 움직이는 로봇",[KEEP["path"],DIFFDRIVE,ODOM,LOCALIZE,AVOID,BEHAVIOR_]]
],cases:CASES,sheet:SHEET});
