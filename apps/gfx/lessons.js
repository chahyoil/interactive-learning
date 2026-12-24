"use strict";
startCourse("gfx",{chapters:[
  ["모양과 움직임",[KEEP["vertices"],MESH,XFORM,MATRIX,ROTATION]],
  ["화면에 옮기기",[KEEP["projection"],CAMERA,CLIP,RASTER,ALIAS]],
  ["가리고 칠하기",[KEEP["depth"],CULL,TEXTURE,MIPMAP,BLEND,ZFIGHT]],
  ["빛과 그림자",[KEEP["lighting"],SPECULAR,SHADOW,KEEP["rays"],BOUNCE,GPU]]
],cases:CASES,sheet:SHEET});
