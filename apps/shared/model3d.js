// 3D 모형 보기. 앱 폴더의 models.js가 M3D.map(레슨→모형, 모형 정보)을 부르고,
// 모형 데이터(models/<id>.js)는 단추를 누를 때 처음 한 번만 불러와요. 바깥 라이브러리 없이 WebGL로 그려요.
const M3D=(()=>{
  let byLesson={}, info={}, shown=null, gl=null, prog=null, cvs=null, box=null, cur3=null, raf=0;
  const loaded={}, waits={}, calm=matchMedia("(prefers-reduced-motion: reduce)");
  const view={yaw:0,pitch:.06,dist:3.1,spin:true};
  const b64=(s,T)=>{ const bin=atob(s), u=new Uint8Array(bin.length); for(let k=0;k<bin.length;k++) u[k]=bin.charCodeAt(k); return new T(u.buffer); };

  function map(lessons,models){ byLesson=lessons; info=models; }
  function data(id,d){
    const p=b64(d.p,Int16Array), c=b64(d.c,Uint8Array), ix=b64(d.i,d.big?Uint32Array:Uint16Array), n=p.length/3;
    const pos=new Float32Array(p.length); for(let k=0;k<p.length;k++) pos[k]=p[k]/32767;
    const nor=new Float32Array(p.length);
    for(let f=0;f<ix.length;f+=3){ const a=ix[f]*3,b=ix[f+1]*3,e=ix[f+2]*3;
      const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[e]-pos[a],vy=pos[e+1]-pos[a+1],vz=pos[e+2]-pos[a+2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx; for(const q of [a,b,e]){ nor[q]+=nx; nor[q+1]+=ny; nor[q+2]+=nz; } }
    loaded[id]={pos,nor,col:c,ix,big:d.big,n,yaw:d.yaw||0,pitch:d.pitch||0}; (waits[id]||[]).forEach(f=>f()); delete waits[id];
  }
  const need=(id,f)=>{ if(loaded[id]) return f(); (waits[id]=waits[id]||[]).push(f); if(waits[id].length>1) return;
    const s=document.createElement("script"); s.src=`models/${id}.js`; s.onerror=()=>{ say("모형 파일을 불러오지 못했어요."); }; document.head.appendChild(s); };

  // 단추와 창
  const css=`#m3dbtn{border-color:var(--acc,#c58b2a);color:var(--ink);font-weight:700}
#m3d{position:fixed;inset:0;z-index:50;background:rgba(20,18,15,.55);display:flex;align-items:center;justify-content:center;padding:16px}
#m3d[hidden]{display:none}
#m3d .win{background:var(--panel,#fff);color:var(--ink);border:1px solid var(--line2,#ccc);border-radius:16px;width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.3)}
#m3d .hd{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line,#ddd)}
#m3d .hd b{font-size:16px;flex:1}
#m3d .tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px 0}
#m3d .tabs button{border:1px solid var(--line2,#ccc);background:var(--panel,#fff);color:var(--ink2);border-radius:999px;padding:4px 12px;font-size:13px}
#m3d .tabs button.on{background:var(--acc-w,#fbeccb);color:var(--ink);font-weight:700}
#m3d canvas{width:100%;aspect-ratio:4/3;max-height:62vh;display:block;touch-action:none;cursor:grab;background:var(--bg,#f6f3ee)}
#m3d .ft{padding:10px 16px 14px;font-size:14px;color:var(--ink2);line-height:1.6}
#m3d .ft small{display:block;color:var(--ink3);margin-top:4px}`;
  function ui(){
    if(box) return true;
    const top=document.getElementById("theme"); if(!top) return false;
    const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
    const b=document.createElement("button"); b.type="button"; b.className="tbtn"; b.id="m3dbtn"; b.hidden=true; b.textContent="3D 모형"; b.title="이 레슨의 물체를 3D로 돌려 보기";
    top.parentNode.insertBefore(b,top); b.onclick=()=>open(byLesson[shown][0]);
    box=document.createElement("div"); box.id="m3d"; box.hidden=true; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-label","3D 모형");
    box.innerHTML=`<div class="win"><div class="hd"><b id="m3dt"></b><button type="button" class="tbtn" id="m3dx">닫기</button></div><div class="tabs" id="m3dtabs"></div><canvas id="m3dc" aria-label="3D 모형 그림"></canvas><div class="ft"><span id="m3ds"></span><small>끌어서 돌리고, 휠이나 두 손가락으로 크기를 바꿔요. 그림을 보고 만든 모형이라 실제와 조금 다를 수 있어요.</small></div></div>`;
    document.body.appendChild(box);
    box.addEventListener("click",e=>{ if(e.target===box) close(); });
    document.getElementById("m3dx").onclick=close;
    addEventListener("keydown",e=>{ if(e.key==="Escape"&&!box.hidden){ e.stopPropagation(); close(); } },true);
    document.getElementById("m3dtabs").addEventListener("click",e=>{ const t=e.target.closest("button"); if(t) open(t.dataset.id); });
    cvs=document.getElementById("m3dc"); drag(); return true;
  }
  const say=t=>{ const s=document.getElementById("m3ds"); if(s) s.textContent=t; };
  function open(id){
    const list=byLesson[shown]||[id]; box.hidden=false; cur3=id;
    document.getElementById("m3dt").textContent=(info[id]&&info[id].t)||"3D 모형";
    document.getElementById("m3dtabs").innerHTML=list.length>1?list.map(m=>`<button type="button" data-id="${m}" class="${m===id?"on":""}">${(info[m]&&info[m].t)||m}</button>`).join(""):"";
    say("불러오는 중이에요…"); view.yaw=0; view.pitch=.06; view.dist=3.1; view.spin=!calm.matches;
    need(id,()=>{ if(cur3!==id) return; view.yaw=loaded[id].yaw; view.pitch=loaded[id].pitch; say((info[id]&&info[id].s)||""); setup(); upload(id); loop(); });
    document.getElementById("m3dx").focus();
  }
  function close(){ box.hidden=true; cancelAnimationFrame(raf); raf=0; document.getElementById("m3dbtn").focus(); }

  // WebGL
  let buf=null;
  function setup(){
    if(gl) return;
    gl=cvs.getContext("webgl",{antialias:true}); if(!gl){ say("이 브라우저에서는 3D 그림을 그릴 수 없어요."); return; }
    gl.getExtension("OES_element_index_uint");
    const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; };
    prog=gl.createProgram();
    gl.attachShader(prog,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 mv;uniform mat4 pr;varying vec3 vn;varying vec3 vc;varying vec3 vp;
void main(){ vec4 q=mv*vec4(p,1.); vp=q.xyz; vn=mat3(mv)*n; vc=c/255.; gl_Position=pr*q; }`));
    gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vn;varying vec3 vc;varying vec3 vp;
void main(){ vec3 n=normalize(vn); if(!gl_FrontFacing) n=-n; vec3 l=normalize(vec3(.5,.8,.6)); vec3 v=normalize(-vp);
 float d=max(dot(n,l),0.), f=max(dot(n,normalize(vec3(-.6,-.2,.4))),0.)*.25, r=pow(1.-max(dot(n,v),0.),2.)*.18, s=pow(max(dot(n,normalize(l+v)),0.),40.)*.25;
 gl_FragColor=vec4(vc*(.38+.62*d+f)+r+s,1.); }`));
    gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
  }
  function upload(id){
    if(!gl) return; const m=loaded[id];
    if(buf) for(const b of Object.values(buf)) if(b instanceof WebGLBuffer) gl.deleteBuffer(b);
    const mk=(arr,type,kind)=>{ const b=gl.createBuffer(); gl.bindBuffer(kind||gl.ARRAY_BUFFER,b); gl.bufferData(kind||gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW); return b; };
    buf={p:mk(m.pos),n:mk(m.nor),c:mk(m.col),i:mk(m.ix,0,gl.ELEMENT_ARRAY_BUFFER),cnt:m.ix.length,big:m.big};
  }
  const mul=(a,b)=>{ const o=new Float32Array(16); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ let s=0; for(let k=0;k<4;k++) s+=a[k*4+j]*b[i*4+k]; o[i*4+j]=s; } return o; };
  function frame(){
    if(!gl||!buf) return;
    const r=cvs.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1), W=Math.round(r.width*dpr), H=Math.round(r.height*dpr);
    if(cvs.width!==W||cvs.height!==H){ cvs.width=W; cvs.height=H; }
    gl.viewport(0,0,W,H); const bg=getComputedStyle(cvs).backgroundColor.match(/\d+/g)||[246,243,238];
    gl.clearColor(bg[0]/255,bg[1]/255,bg[2]/255,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw),cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
    const ry=new Float32Array([cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1]), rx=new Float32Array([1,0,0,0, 0,cp,sp,0, 0,-sp,cp,0, 0,0,0,1]);
    const tr=new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-view.dist,1]);
    const mv=mul(tr,mul(rx,ry)), f=1/Math.tan(.35), a=W/H, nr=.1, fr=20;
    const pr=new Float32Array([f/a,0,0,0, 0,f,0,0, 0,0,(fr+nr)/(nr-fr),-1, 0,0,2*fr*nr/(nr-fr),0]);
    gl.uniformMatrix4fv(gl.getUniformLocation(prog,"mv"),false,mv); gl.uniformMatrix4fv(gl.getUniformLocation(prog,"pr"),false,pr);
    for(const [k,b,sz,t,nm] of [["p",buf.p,3,gl.FLOAT,false],["n",buf.n,3,gl.FLOAT,false],["c",buf.c,3,gl.UNSIGNED_BYTE,false]]){ const L=gl.getAttribLocation(prog,k); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L,sz,t,nm,0,0); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i); gl.drawElements(gl.TRIANGLES,buf.cnt,buf.big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
  }
  function loop(){ cancelAnimationFrame(raf); const t=()=>{ if(box.hidden) return; if(view.spin) view.yaw+=.006; frame(); raf=requestAnimationFrame(t); }; t(); }
  function drag(){
    const pts=new Map(); let pinch=0;
    cvs.addEventListener("pointerdown",e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,[e.clientX,e.clientY]); view.spin=false; cvs.style.cursor="grabbing"; });
    cvs.addEventListener("pointermove",e=>{ const o=pts.get(e.pointerId); if(!o) return;
      if(pts.size===1){ view.yaw+=(e.clientX-o[0])*.01; view.pitch=Math.max(-1.4,Math.min(1.4,view.pitch+(e.clientY-o[1])*.01)); }
      pts.set(e.pointerId,[e.clientX,e.clientY]);
      if(pts.size===2){ const [a,b]=[...pts.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinch) view.dist=Math.max(1.6,Math.min(7,view.dist*pinch/d)); pinch=d; } });
    const up=e=>{ pts.delete(e.pointerId); pinch=0; cvs.style.cursor="grab"; }; cvs.addEventListener("pointerup",up); cvs.addEventListener("pointercancel",up);
    cvs.addEventListener("wheel",e=>{ e.preventDefault(); view.dist=Math.max(1.6,Math.min(7,view.dist*(e.deltaY>0?1.1:.9))); },{passive:false});
  }

  // 지금 레슨에 모형이 있을 때만 단추를 보여 줘요
  setInterval(()=>{ if(!ui()) return; let id=null; try{ id=(typeof MODE==="undefined"||MODE==="learn")&&typeof cur!=="undefined"&&cur?cur.id:null; }catch(e){}
    const has=id&&byLesson[id]&&byLesson[id].length; shown=has?id:null; document.getElementById("m3dbtn").hidden=!has; },300);
  return {map,data};
})();
