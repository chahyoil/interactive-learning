"use strict";
startCourse("city",{chapters:[
  ["길과 이동",[KEEP["lights"],KEEP["jam"],WALK_,ROUNDABOUT,BUS,PARKING]],
  ["물과 쓰레기",[KEEP["water"],PIPE_,RAIN,SEWER,TRASH]],
  ["전기와 불빛",[KEEP["power"],DEMAND,STREETLIGHT,SOLAR_,CHARGER]],
  ["도시를 설계하기",[KEEP["metro"],ZONING,DENSITY,WALKABLE,HEATISLAND,GREEN]]
],cases:CASES,sheet:SHEET});
