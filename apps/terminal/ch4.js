"use strict";
/* ═════════ 4장 전용 부품 (terminal4로 시작, 3개) ═════════ */
ART.terminal4Card=(w,d,h,o)=>{
  const m=mat(o,"navy"), st=o.st||"ok", Y=d*.85, topH=20, bodyZ=7;
  let s=cube(w*.12,0,0,w*.76,d,bodyZ,MAT.steel)+cube(0,d*.15,bodyZ,w,d*.7,h-bodyZ,m);
  s+=onF(w*.04,h-topH-2,w*.92,topH,Y,"#16203a",'class="k"');
  for(let i=0;i<3;i++) s+=onF(w*(.08+i*.06),h-topH*.62-2,w*.038,topH*.34,Y,["#ef7a68","#f2bd55","#6cc287"][i]);
  if(o.head) s+=word(o.head,"F",w*.58,Y,h-topH*.52-2,11.5,"#e6ecf3",1);
  const scrZ=bodyZ+6, scrH=h-bodyZ-topH-12;
  s+=onF(w*.05,scrZ,w*.9,scrH,Y,"#101a30",'class="k"');
  const rows=o.rows||[], n=Math.max(1,rows.length), rh=scrH/Math.max(4,n);
  rows.slice(0,6).forEach((row,i)=>{
    const it=typeof row==="string"?{t:row,st:""}:row;
    const rz=scrZ+scrH-(i+1)*rh+rh*.14, bh=rh*.72;
    const c=it.st==="ok"?"#5fe08a":it.st==="sun"?"#ffc94d":it.st==="bad"?"#ff6b57":it.st==="dim"?"#475569":"#64748b";
    const bg=it.st==="bad"?"rgba(255,107,87,.22)":it.st==="ok"?"rgba(95,224,138,.16)":it.st==="sun"?"rgba(255,201,77,.18)":"transparent";
    if(bg!=="transparent") s+=onF(w*.07,rz,w*.86,bh,Y,bg);
    s+=onF(w*.08,rz+bh*.18,w*.045,bh*.64,Y,c);
    s+=word(it.t,"F",w*.54,Y,rz+bh*.5,10.5,it.st==="dim"?"#6c7a93":"#f1f5f9",1);
  });
  if(o.badge) s+=onT(w*.62,d*.22,w*.32,d*.56,h,"var(--sun)")+word(o.badge,"T",w*.78,d*.5,h,12,"#23211d",1);
  if(st==="bad") s+=ico("x","S",w*.85,d*.5,h*.82,28,"#ff6b57",4);
  return s;
};
SIZE.terminal4Card=[152,22,136];

ART.terminal4Gate=(w,d,h,o)=>{
  const m=mat(o,"navy"), br=o.branch??-1, st=o.st||"ok";
  let s=cube(0,0,0,w,d,h*.44,MAT.steel)+cube(w*.1,d*.1,h*.44,w*.8,d*.8,h*.56,m);
  s+=onT(w*.16,d*.16,w*.68,d*.68,h,"#16203a",'class="k"');
  const cx=w*.5, cy=d*.5, targets=[[w*.8,d*.24],[w*.8,d*.5],[w*.8,d*.76]];
  s+=line([[w*.2,cy,h],[cx,cy,h]],"#7cc4ff",3);
  targets.forEach(([tx,ty],i)=>{
    const on=br===i;
    s+=line([[cx,cy,h],[tx,ty,h]],on?(st==="bad"?"#ff6b57":"#5fe08a"):"rgba(255,255,255,.22)",on?3.8:1.8);
  });
  s+=disc(cx,cy,h,6,br>=0?"#ffc94d":"#94a3b8");
  const tag=o.inv?"!":(o.label||"if");
  s+=onF(w*.18,h*.52,w*.64,h*.36,d*.9,o.inv?"var(--sun)":"#16203a",'class="k"');
  s+=word(tag,"F",w*.5,d*.9,h*.7,14,o.inv?"#23211d":"#fff",1);
  return s;
};
SIZE.terminal4Gate=[96,86,48];

ART.terminal4Tank=(w,d,h,o)=>{
  const r=Math.min(w,d)/2-3, x=w/2, y=d/2, f=Math.max(.02,Math.min(1,o.fill??.5));
  const [a,b]=P(x,y,10), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1), H=h-18;
  const fm=f>=.85?MAT.bad:f>=.65?MAT.sun:MAT.green;
  let s=cyl(x,y,0,r,10,MAT.steel)+cyl(x,y,10,r*.84,Math.max(4,H*f),fm);
  s+=`<path d="M${q(a-rx)} ${q(b-H)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-H)}" style="fill:rgba(160,198,238,.22)"/>`;
  s+=`<ellipse cx="${q(a)}" cy="${q(b-H)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.18)"/>`;
  s+=`<path class="i" d="M${q(a-rx*.72)} ${q(b-H*.82)}V${q(b-H*.14)}" style="stroke:rgba(255,255,255,.72);stroke-width:3.5"/>`;
  if(o.pctText){
    const [px,py]=P(x,y,h*.54);
    s+=`<rect class="n" x="${q(px-27)}" y="${q(py-13)}" width="54" height="26" rx="13" style="fill:#16203a;opacity:.88"/>`;
    s+=word(o.pctText,"S",x,y,h*.54,15,f>=.85?"#ff9c8a":f>=.65?"#f8d493":"#8fd6a4",1);
  }
  return s;
};
SIZE.terminal4Tank=[96,96,124];

/* ═════════ 4장: 스크립트로 일 맡기기 ═════════ */
const {SCRIPTS,IFTEST,LOOPS,CRONJOB,SERVERCASE}=(()=>{
  /*SHELL*/
  /* ───── 연습용 셸: 명령 한 줄부터 스크립트(if, for, while, case, 함수, $1, set -e)까지 실제로 돌려요 ───── */
  let uid=0;
  const F=(text="",mode=0o644,o={})=>({u:++uid,text,mode,owner:o.owner||"me",size:o.size});
  const D=(kids={},mode=0o755,owner="me")=>({u:++uid,d:1,kids:Object.assign(Object.create(null),kids),mode,owner});
  const HOME="/home/me", KB=1024, MB=KB*KB, GB=MB*KB;
  const linesOf=t=>t===""?[]:t.replace(/\n$/,"").split("\n");
  const blen=t=>new TextEncoder().encode(t).length;
  const sizeOf=n=>n.d?4096:n.size??blen(n.text);
  const byCode=(a,b)=>a<b?-1:a>b?1:0;
  const modeText=n=>(n.d?"d":"-")+[6,3,0].map(s=>"rwx".split("").map((c,i)=>(n.mode>>s)&(4>>i)?c:"-").join("")).join("");
  const human=b=>{ if(b<1024) return String(b); let v=b, i=-1; do{ v/=1024; i++; }while(v>=1024&&i<3); const r=v<10?Math.ceil(v*10)/10:Math.ceil(v); return (r<10&&v<10?r.toFixed(1):String(r))+"KMGT"[i]; };
  const MAN={pwd:"지금 있는 폴더의 주소를 보여 줘요.",ls:"폴더 안을 보여 줘요. -a 숨은 것까지, -l 자세히, -h 크기를 읽기 쉽게",cd:"폴더를 옮겨요.",cat:"파일 내용을 모두 보여 줘요.",head:"앞부분만 보여 줘요. -n 3 처음 3줄",tail:"뒷부분만 보여 줘요. -n 3 마지막 3줄",mkdir:"폴더를 만들어요. -p 중간 폴더까지",touch:"빈 파일을 만들어요.",cp:"복사해요.",mv:"옮기거나 이름을 바꿔요.",rm:"지워요. 휴지통이 없어요!",echo:"뒤에 적은 글을 그대로 내보내요.",grep:"글자가 들어 있는 줄만 골라요. -c 개수, -q 조용히 결과만",find:"이름으로 파일을 찾아요.",wc:"세어요. -l 줄, -w 단어, -c 바이트",sort:"줄을 순서대로 놓아요. -n 숫자로, -h 4K·2G처럼 단위 붙은 숫자로",chmod:"권한을 바꿔요. chmod +x 파일",ps:"돌고 있는 프로그램을 보여 줘요. ps aux 모두",kill:"프로그램에 멈추라는 신호를 보내요.",bash:"스크립트를 실행해요. -x 한 줄씩 보여 주며",seq:"숫자를 차례로 늘어놓아요. seq 1 5",xargs:"앞에서 받은 낱말을 뒤 명령에 붙여 실행해요.",read:"한 줄을 읽어 변수에 넣어요.",test:"조건을 따져요. [ 조건 ]과 같아요.",df:"디스크마다 남은 자리를 보여 줘요. -h 읽기 쉽게",du:"폴더가 차지한 크기를 보여 줘요. -s 합계만, -h 읽기 쉽게",tar:"여러 파일을 하나로 묶어요. -c 묶기, -t 속 보기, -x 풀기, -z 줄이기, -f 파일 이름",gzip:"파일을 줄여요. 이름 끝에 .gz가 붙어요.",crontab:"정해진 때 돌릴 일을 적어요. -l 보기, crontab 파일 넣기",which:"명령이 어디 있는지 알려 줘요.",date:"지금 날짜와 시각을 보여 줘요. +%F 2026-03-02 모양",pgrep:"이름으로 프로그램 번호를 찾아요."};
  const HINTS=[[/command not found/,"그런 명령어가 없어요. 철자나 주소(./)를 확인해 보세요."],[/No such file or directory/,"그 이름이 없어요. ls로 이름을 확인해 보세요."],[/Permission denied/,"권한이 없어요. ls -l로 권한을 확인해 보세요."],[/unary operator expected/,"비어 있는 변수가 사라지면서 [ ] 모양이 깨졌어요. \"$1\"처럼 따옴표로 감싸요."],[/integer expression expected/,"-gt, -lt는 숫자끼리만 견줘요."],[/missing `\]'/,"[ 뒤에는 ]가 있어야 하고, 둘 다 앞뒤에 칸을 띄워요."],[/syntax error/,"모양이 덜 끝났어요. if는 fi, for는 done, case는 esac로 닫아요."],[/No space left/,"디스크가 가득 찼어요."],[/No such process/,"그 번호의 프로그램이 없어요. ps aux로 번호를 확인해 보세요."],[/invalid option/,"이 연습장에는 없는 옵션이에요."]];
  class Bad extends Error{}
  class Syn extends Bad{ constructor(m,ln){ super(m); this.ln=ln; } }
  class Exit{ constructor(c){ this.c=c; } }
  class Ret{ constructor(c){ this.c=c; } }
  class Brk{ constructor(cont){ this.cont=cont; } }
  const BUILTIN=new Set(["cd","[","test","read","exit","return","set","shift","export","unset","local","break","continue","kill","source",".","echo","printf"]);
  const T0=Date.UTC(2026,2,2,9,7); // 2026년 3월 2일 월요일 9시 7분
  const KDAY=["일","월","화","수","목","금","토"], EDAY=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], EMON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const p2=v=>String(v).padStart(2,"0");
  const fmtDate=(t,f)=>{ const d=new Date(t), m={F:`${d.getUTCFullYear()}-${p2(d.getUTCMonth()+1)}-${p2(d.getUTCDate())}`,Y:d.getUTCFullYear(),m:p2(d.getUTCMonth()+1),d:p2(d.getUTCDate()),H:p2(d.getUTCHours()),M:p2(d.getUTCMinutes()),S:p2(d.getUTCSeconds()),a:EDAY[d.getUTCDay()],T:`${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`,"%":"%"}; return f.replace(/%([FYmdHMSaT%])/g,(_,k)=>m[k]); };
  const ratioOf=t=>{ if(!t) return 1; let n=0; const seen=new Set(); for(const l of linesOf(t)) for(let i=0;i+4<=l.length;i+=2){ seen.add(l.slice(i,i+4)); n++; } return Math.min(.9,Math.max(.05,seen.size/Math.max(1,n))); };

  const CF=[[0,59,"분"],[0,23,"시"],[1,31,"일"],[1,12,"월"],[0,7,"요일"]], CNAME={sun:0,mon:1,tue:2,wed:3,thu:4,fri:5,sat:6,jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
  function cronField(s0,k){ const [lo,hi,nm]=CF[k], s=s0.toLowerCase().replace(/[a-z]{3}/g,w=>w in CNAME?CNAME[w]:w), out=new Set();
    for(const part of s.split(",")){ const m=part.match(/^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/); if(!m) throw new Bad(`${nm} 칸 '${s0}'을 읽을 수 없어요.`); let a=lo, b=hi; if(m[1]!=="*"){ const [x,y]=m[1].split("-").map(Number); a=x; b=y??(m[2]?hi:x); } const st=m[2]?+m[2]:1;
      if(a<lo||b>hi||a>b||st<1) throw new Bad(`${nm} 칸은 ${lo}~${hi}만 쓸 수 있어요.`); for(let v=a;v<=b;v+=st) out.add(k===4&&v===7?0:v); } return out; }
  function cronParse(line){ const f=line.trim().split(/\s+/); if(f.length<5||!f[0]) throw new Bad("칸이 다섯 개 있어야 해요: 분 시 일 월 요일"); const sets=f.slice(0,5).map((s,k)=>cronField(s,k)); return {sets,f:f.slice(0,5),star:[f[2][0]==="*",f[4][0]==="*"],cmd:f.slice(5).join(" ")}; }
  const cronHit=(c,t)=>{ const d=new Date(t), [M,H,Dm,Mo,Dw]=c.sets; if(!M.has(d.getUTCMinutes())||!H.has(d.getUTCHours())||!Mo.has(d.getUTCMonth()+1)) return false; const a=Dm.has(d.getUTCDate()), b=Dw.has(d.getUTCDay()); return c.star[0]&&c.star[1]?true:c.star[0]?b:c.star[1]?a:a||b; };
  const cronRuns=(c,from,minutes,max=400)=>{ const out=[]; const s=Math.ceil(from/60000)*60000; for(let t=s;t<from+minutes*60000&&out.length<max;t+=60000) if(cronHit(c,t)) out.push(t); return out; };

  function makeShell(root,{cwd=HOME,procs=[],cron=[],mounts=[["/",20*GB,"/dev/sda1"]],now=T0,vars={}}={}){
    const sh={root,cwd,prev:cwd,procs:procs.map(p=>({...p})),hist:[],code:0,last:null,known:new Set([HOME]),ran:[],vars:{HOME,USER:"me",PATH:"/home/me/bin:/usr/bin:/bin",PWD:cwd,...vars},exp:new Set(["HOME","USER","PATH","PWD"]),funcs:Object.create(null),opt:{e:0,x:0},pos:[],arg0:"bash",cron:[...cron],mounts,now,steps:0,depth:0};
    const abs=p=>{ const out=[]; for(const s of (p[0]==="/"?p:sh.cwd+"/"+p).split("/")) if(s==="..") out.pop(); else if(s&&s!==".") out.push(s); return "/"+out.join("/"); };
    const can=(n,w)=>!!(((n.owner==="me"?n.mode>>6:n.mode)&7)&({r:4,w:2,x:1})[w]);
    const get=p=>{ if(p==="") return null; let n=root; for(const s of abs(p).split("/").filter(Boolean)){ if(!n||!n.d||!can(n,"x")) return null; n=n.kids[s]; } return n||null; };
    const split=p=>{ const a=abs(p), i=a.lastIndexOf("/"); return [a.slice(0,i)||"/",a.slice(i+1)]; };
    const join=(d,n)=>d==="/"?"/"+n:d+"/"+n, touch=(p,label)=>{ sh.last?.touch.set(abs(p),label); sh.known.add(abs(p)); };
    const tilde=p=>p===HOME?"~":p.startsWith(HOME+"/")?"~"+p.slice(HOME.length):p;
    const names=n=>Object.keys(n.kids).sort(byCode);
    const walk=(p,n,f)=>{ f(p,n); if(n.d) for(const k of names(n)) walk(p==="/"?"/"+k:p.replace(/\/$/,"")+"/"+k,n.kids[k],f); };
    const inp=io=>io.rd?io.rd.rest():null;
    const reader=s=>({s,i:0,line(){ if(this.i>=this.s.length) return null; const e=this.s.indexOf("\n",this.i), l=e<0?this.s.slice(this.i):this.s.slice(this.i,e); this.i=e<0?this.s.length:e+1; return {l,nl:e>=0}; },rest(){ const r=this.s.slice(this.i); this.i=this.s.length; return r; }});
    const opt=(a,flags,vals="")=>{ const o={}, r=[]; let end=false; for(let i=0;i<a.length;i++){ const t=a[i]; if(end||t[0]!=="-"||t==="-"||/^-\d/.test(t)&&!flags.includes(t[1])){ r.push(t); continue; } if(t==="--"){ end=true; continue; }
      for(let j=1;j<t.length;j++){ const c=t[j]; if(vals.includes(c)){ o[c]=t.slice(j+1)||a[++i]; if(o[c]===undefined) throw new Bad(`option requires an argument -- '${c}'`); break; } if(!flags.includes(c)) throw new Bad(`invalid option -- '${c}'`); o[c]=true; } } return {o,r}; };
    const usage=()=>{ const ms=sh.mounts.map(([path,size,dev])=>({path,size,dev,used:0})); walk("/",root,(p,n)=>{ if(n.d) return; const m=ms.filter(m=>p===m.path||p.startsWith(m.path==="/"?"/":m.path+"/")).sort((a,b)=>b.path.length-a.path.length)[0]; if(m) m.used+=sizeOf(n); }); return ms; };
    const room=p=>{ const a=abs(p), m=usage().filter(m=>a.startsWith(m.path==="/"?"/":m.path+"/")).sort((x,y)=>y.path.length-x.path.length)[0]; return m?m.size-m.used:Infinity; };
    function put(p,text,append){
      if(abs(p)==="/dev/null") return; const [d,n]=split(p), dir=get(d), old=get(p); if(!dir) throw new Bad(`${p}: No such file or directory`); if(!dir.d) throw new Bad(`${p}: Not a directory`); if(old?.d) throw new Bad(`${p}: Is a directory`);
      if(old?!can(old,"w"):!can(dir,"w")) throw new Bad(`${p}: Permission denied`);
      if(old){ const had=old.text!==""||old.size; if(append){ old.text+=text; if(old.size!==undefined) old.size+=blen(text); } else { old.text=text; old.size=undefined; } touch(p,append?"줄을 더했어요":had?"덮어썼어요":"글을 썼어요"); } else { dir.kids[n]=F(text); touch(p,"새 파일"); }
    }
    const sink=(p,append)=>{ if(abs(p)==="/dev/null") return ()=>{}; put(p,"",append); const n=get(p); return s=>{ if(!s) return; n.text+=s; if(n.size!==undefined) n.size+=blen(s); }; };
    const read=(io,cmd,r)=>{
      if(!r.length||(r.length===1&&r[0]==="-")){ const t=inp(io); if(t===null) throw new Bad("읽을 파일 이름을 적어 주세요. (진짜 터미널에서는 입력을 기다려요. Ctrl+C로 빠져나와요)"); return [{name:"",text:t}]; }
      const out=[]; for(const p of r){ const n=get(p); if(!n) io.err(`${cmd}: ${cmd==="head"||cmd==="tail"?`cannot open '${p}' for reading`:p}: No such file or directory`); else if(n.d) io.err(`${cmd}: ${p}: Is a directory`); else if(!can(n,"r")) io.err(`${cmd}: ${p}: Permission denied`); else { out.push({name:p,text:n.text}); touch(p,"읽었어요"); } }
      return out; };
    const rx=(pat,o)=>{ let s=""; if(o.F) s=pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); else if(o.E) s=pat; else for(let i=0;i<pat.length;i++){ const c=pat[i]; if(c==="\\"&&i+1<pat.length){ const n=pat[++i]; s+="+?(){}|".includes(n)?n:"\\"+n; } else s+="+?(){}|".includes(c)?"\\"+c:c; } try{ return new RegExp(s,o.i?"iu":"u"); }catch(e){ throw new Bad("찾을 글자의 괄호나 기호가 짝이 맞지 않아요."); } };
    const copy=n=>n.d?D(Object.fromEntries(Object.entries(n.kids).map(([k,v])=>[k,copy(v)])),n.mode):F(n.text,n.mode,{size:n.size});
    const ends=(io,cmd,a,pick)=>{ const b=[]; for(let i=0;i<a.length;i++) /^-\d+$/.test(a[i])?b.push("-n",a[i].slice(1)):b.push(a[i]); const {o,r}=opt(b,"","n"), raw=o.n??"10"; if(!/^\+?\d+$/.test(raw)) throw new Bad(`invalid number of lines: '${raw}'`); const fs=read(io,cmd,r); fs.forEach((f,i)=>{ if(fs.length>1) io.out(`${i?"\n":""}==> ${f.name} <==\n`); const l=pick(linesOf(f.text),raw); if(l.length) io.out(l.join("\n")+"\n"); }); return fs.length<r.length?1:0; };
    function move(cmd,r,io,f){ if(!r.length) throw new Bad("missing file operand"); if(r.length<2) throw new Bad(`missing destination file operand after '${r[0]}'`); const to=r.at(-1), dst=get(to); let code=0;
      if(r.length>2&&!dst?.d) throw new Bad(`target '${to}': ${dst?"Not a directory":"No such file or directory"}`);
      for(const s of r.slice(0,-1)){ const n=get(s); if(!n){ io.err(`${cmd}: cannot stat '${s}': No such file or directory`); code=1; continue; } const path=dst?.d?join(abs(to),split(s)[1]):abs(to), [d,name]=split(path), dir=get(d);
        if(!dir?.d){ io.err(`${cmd}: cannot ${cmd==="cp"?"create regular file":"move '"+s+"' to"} '${to}': No such file or directory`); code=1; continue; }
        if(path===abs(s)){ io.err(`${cmd}: '${s}' and '${to}' are the same file`); code=1; continue; }
        if(!can(dir,"w")){ io.err(`${cmd}: cannot create regular file '${path}': Permission denied`); code=1; continue; }
        if(f(n,s,dir,name,path)===false) code=1; } return code; }
    const humanKey=s=>{ const m=s.match(/^\s*(-?[\d.]+)([KMGTP]?)/i); return m?+m[1]*Math.pow(1024,"KMGTP".indexOf(m[2].toUpperCase())+1||0):0; };
    const CMD={
      pwd:(a,io)=>io.out(sh.cwd+"\n"),
      whoami:(a,io)=>io.out("me\n"),
      clear:(a,io)=>{ io.clear?.(); },
      echo:(a,io)=>{ let n=false, e=false; while(/^-[ne]+$/.test(a[0]||"")){ if(a[0].includes("n")) n=true; if(a[0].includes("e")) e=true; a=a.slice(1); } let t=a.join(" "); if(e) t=t.replace(/\\n/g,"\n").replace(/\\t/g,"\t"); io.out(t+(n?"":"\n")); },
      printf:(a,io)=>{ if(!a.length) throw new Bad("usage: printf format [arguments]"); const f=a[0].replace(/\\n/g,"\n").replace(/\\t/g,"\t"); let rest=a.slice(1); do{ let used=0; io.out(f.replace(/%(-?\d*)([sd%])/g,(m,w,k)=>{ if(k==="%") return "%"; const v=rest[used++]??(k==="d"?"0":""); const s=k==="d"?String(parseInt(v,10)||0):v; return w?(w[0]==="-"?s.padEnd(+w.slice(1)):s.padStart(+w)):s; })); rest=rest.slice(used); if(!used) break; }while(rest.length); },
      true:()=>0, false:()=>1, ":":()=>0,
      cd:(a,io)=>{ if(a.length>1) throw new Bad("too many arguments"); let t=a[0]??HOME; const dash=t==="-"; if(dash) t=sh.prev; const n=get(t); if(!n) throw new Bad(`${t}: No such file or directory`); if(!n.d) throw new Bad(`${t}: Not a directory`); if(!can(n,"x")) throw new Bad(`${t}: Permission denied`); const p=abs(t); sh.prev=sh.cwd; sh.cwd=p; sh.vars.PWD=p; for(let q=p;q.length>1;q=split(q)[0]) sh.known.add(q); if(dash) io.out(p+"\n"); },
      ls:(a,io)=>{ const {o,r}=opt(a,"al1AhrRSd"); let code=0; const list=r.length?r:["."], files=[], dirs=[]; for(const p of list){ const n=get(p); if(!n){ io.err(`ls: cannot access '${p}': No such file or directory`); code=2; } else (n.d?dirs:files).push([p,n]); }
        const show=es=>{ if(o.S) es.sort((x,y)=>sizeOf(y[1])-sizeOf(x[1])); if(o.r) es.reverse(); if(o.l) es.forEach(([k,n])=>io.out(`${modeText(n)} 1 ${n.owner.padEnd(4)} ${(o.h?human(sizeOf(n)):String(sizeOf(n))).padStart(o.h?5:6)} ${k}\n`)); else if(es.length) io.out(es.map(e=>/\s/.test(e[0])?`'${e[0]}'`:e[0]).join(io.tty&&!o[1]?"  ":"\n")+"\n"); };
        files.sort((x,y)=>byCode(x[0],y[0])); dirs.sort((x,y)=>byCode(x[0],y[0])); show(files); files.forEach(([p])=>touch(p,"여기 있어요"));
        let first=!files.length; const one=(p,n,head)=>{ if(!can(n,"r")){ io.err(`ls: cannot open directory '${p}': Permission denied`); code=2; return; } const ks=names(n).filter(k=>k[0]!=="."||o.a||o.A); if(head) io.out(`${first?"":"\n"}${p}:\n`); first=false; ks.forEach(k=>sh.known.add(join(abs(p),k))); sh.known.add(abs(p)); sh.looked=abs(p);
          show([...(o.a?[[".",n],["..",get(p+"/..")||n]]:[]),...ks.map(k=>[k,n.kids[k]])]); if(o.R) ks.filter(k=>n.kids[k].d).forEach(k=>one(p.replace(/\/$/,"")+"/"+k,n.kids[k],true)); };
        dirs.forEach(([p,n])=>one(p,n,list.length>1||o.R)); return code; },
      cat:(a,io)=>{ const {o,r}=opt(a,"n"), fs=read(io,"cat",r); let i=0; fs.forEach(f=>io.out(o.n?linesOf(f.text).map(l=>`${String(++i).padStart(6)}\t${l}\n`).join(""):f.text)); return fs.length<r.length?1:0; },
      head:(a,io)=>ends(io,"head",a,(l,n)=>l.slice(0,+n)),
      tail:(a,io)=>ends(io,"tail",a,(l,n)=>n[0]==="+"?l.slice(Math.max(0,+n-1)):+n?l.slice(-n):[]),
      mkdir:(a,io)=>{ const {o,r}=opt(a,"p"); if(!r.length) throw new Bad("missing operand"); let code=0; for(const p of r){ if(get(p)){ if(!(o.p&&get(p).d)){ io.err(`mkdir: cannot create directory '${p}': File exists`); code=1; } continue; }
        const parts=abs(p).split("/").filter(Boolean); let at="", bad=""; parts.forEach((s,i)=>{ if(bad) return; const par=get(at||"/"), path=at+"/"+s; if(!par?.d) bad="Not a directory"; else if(!par.kids[s]){ if(i<parts.length-1&&!o.p) bad="No such file or directory"; else if(!can(par,"w")) bad="Permission denied"; else { par.kids[s]=D(); touch(path,"새 폴더"); } } at=path; }); if(bad){ io.err(`mkdir: cannot create directory '${p}': ${bad}`); code=1; } } return code; },
      touch:(a,io)=>{ const {r}=opt(a,""); if(!r.length) throw new Bad("missing file operand"); let code=0; for(const p of r){ if(get(p)){ touch(p,"시각만 새로"); continue; } const [d,n]=split(p), dir=get(d); if(!dir?.d){ io.err(`touch: cannot touch '${p}': No such file or directory`); code=1; } else if(!can(dir,"w")){ io.err(`touch: cannot touch '${p}': Permission denied`); code=1; } else { dir.kids[n]=F(); touch(p,"빈 파일"); } } return code; },
      cp:(a,io)=>{ const {o,r}=opt(a,"rRa"); return move("cp",r,io,(n,s,dir,name,path)=>{ if(n.d&&!(o.r||o.R||o.a)){ io.err(`cp: -r not specified; omitting directory '${s}'`); return false; } const old=dir.kids[name]; if(old&&!old.d&&!can(old,"w")){ io.err(`cp: cannot create regular file '${path}': Permission denied`); return false; } dir.kids[name]=copy(n); touch(path,"복사본"); }); },
      mv:(a,io)=>{ const {r}=opt(a,"fi"); return move("mv",r,io,(n,s,dir,name,path)=>{ const [d,k]=split(s); if(!can(get(d),"w")){ io.err(`mv: cannot move '${s}' to '${path}': Permission denied`); return false; } const had=!!dir.kids[name]; delete get(d).kids[k]; dir.kids[name]=n; touch(path,had?"덮어썼어요":d===split(path)[0]?"이름이 바뀌었어요":"옮겨 왔어요"); }); },
      rm:(a,io)=>{ const {o,r}=opt(a,"rRfi"); if(!r.length){ if(o.f) return 0; throw new Bad("missing operand"); } let code=0; for(const p of r){ if(/(^|\/)\.\.?\/?$/.test(p)){ io.err(`rm: refusing to remove '.' or '..' directory: skipping '${p}'`); code=1; continue; } const n=get(p), q=abs(p); if(q==="/"){ io.err("rm: it is dangerous to operate recursively on '/'"); code=1; continue; } if(!n){ if(!o.f){ io.err(`rm: cannot remove '${p}': No such file or directory`); code=1; } continue; } if(n.d&&!(o.r||o.R)){ io.err(`rm: cannot remove '${p}': Is a directory`); code=1; continue; } const [d,k]=split(p); if(!can(get(d),"w")){ io.err(`rm: cannot remove '${p}': Permission denied`); code=1; continue; } delete get(d).kids[k]; sh.last?.gone.push(q); } return code; },
      rmdir:(a,io)=>{ if(!a.length) throw new Bad("missing operand"); let code=0; for(const p of a){ const n=get(p), why=!n?"No such file or directory":!n.d?"Not a directory":names(n).length?"Directory not empty":""; if(why){ io.err(`rmdir: failed to remove '${p}': ${why}`); code=1; } else { const [d,k]=split(p); delete get(d).kids[k]; } } return code; },
      grep:(a,io)=>{ const {o,r}=opt(a,"ivncrRlEFqhw"); if(!r.length) throw new Bad("찾을 글자를 적어 주세요. 예) grep 빵 menu.txt"); let re=rx(r[0],o); if(o.w) re=new RegExp(`(?<![\\p{L}\\p{N}_])(?:${re.source})(?![\\p{L}\\p{N}_])`,re.flags); let hit=false, code=0; const deep=o.r||o.R; let fs=[];
        if(deep){ const t=r.slice(1), bare=!t.length; (bare?["."]:t).forEach(p=>{ const n=get(p); if(!n){ io.err(`grep: ${p}: No such file or directory`); code=2; return; } walk(p,n,(q,m)=>{ if(m.d) return; const nm=bare?q.replace(/^\.\//,""):q.replace(/\/\//g,"/"); if(!can(m,"r")){ io.err(`grep: ${nm}: Permission denied`); code=2; } else fs.push({name:nm,text:m.text}); }); }); }
        else { const t=r.slice(1); if(!t.length&&!io.rd) throw new Bad("어느 파일에서 찾을지도 적어 주세요. 예) grep 빵 menu.txt"); fs=read(io,"grep",t); if(fs.length<t.length) code=2; }
        const many=(deep||r.length>2)&&!o.h; fs.forEach(f=>{ const ls=linesOf(f.text).map((l,i)=>[l,i+1]).filter(([l])=>re.test(l)!==!!o.v); if(ls.length){ hit=true; if(f.name) touch(f.name,"찾았어요"); } if(o.q) return; if(o.l){ if(ls.length) io.out(f.name+"\n"); } else if(o.c) io.out((many?f.name+":":"")+ls.length+"\n"); else ls.forEach(([l,i])=>io.out((many?f.name+":":"")+(o.n?i+":":"")+l+"\n")); }); return code||(hit?0:1); },
      find:(a,io)=>{ const at=[]; let i=0; while(i<a.length&&a[i][0]!=="-") at.push(a[i++]); let nm=null, ty=null, ic=false, sz=null; for(;i<a.length;i+=2){ const v=a[i+1]; if(a[i]==="-name"||a[i]==="-iname"){ if(v===undefined) throw new Bad(`missing argument to '${a[i]}'`); nm=v; ic=a[i]==="-iname"; } else if(a[i]==="-type"){ if(!/^[fd]$/.test(v||"")) throw new Bad("-type 뒤에는 f(파일)나 d(폴더)를 적어 주세요."); ty=v; } else if(a[i]==="-size"){ const m=(v||"").match(/^([+-]?)(\d+)([kMG]?)$/); if(!m) throw new Bad(`invalid -size argument '${v}'`); sz=[m[1],+m[2]*({"":512,k:KB,M:MB,G:GB})[m[3]]]; } else throw new Bad(`unknown predicate '${a[i]}'`); }
        const re=nm!==null&&new RegExp("^"+nm.replace(/[.+^${}()|\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$",ic?"iu":"u"); let code=0;
        for(const p of at.length?at:["."]){ const n=get(p); if(!n){ io.err(`find: '${p}': No such file or directory`); code=1; continue; } walk(p.replace(/(.)\/$/,"$1"),n,(q,m)=>{ const base=q==="."?".":q.split("/").at(-1)||q; const s=sizeOf(m); if((!re||re.test(base))&&(!ty||(ty==="d")===!!m.d)&&(!sz||(sz[0]==="+"?s>sz[1]:sz[0]==="-"?s<sz[1]:Math.ceil(s/sz[1])===Math.ceil(sz[1]/sz[1])))){ io.out(q+"\n"); touch(q,"찾았어요"); } }); } return code; },
      wc:(a,io)=>{ const {o,r}=opt(a,"lwc"), keys=["l","w","c"].filter(k=>o[k]), ks=keys.length?keys:["l","w","c"], fs=read(io,"wc",r); if(!fs.length) return 1; const ct=f=>({l:(f.text.match(/\n/g)||[]).length,w:(f.text.match(/\S+/g)||[]).length,c:blen(f.text)}), all=fs.map(ct), tot={l:0,w:0,c:0}; all.forEach(x=>{ for(const k in tot) tot[k]+=x[k]; });
        const W=ks.length===1&&fs.length===1?1:r.length?String(tot.c).length:7, pr=(x,n)=>io.out(ks.map(k=>String(x[k]).padStart(W)).join(" ")+(n?" "+n:"")+"\n"); all.forEach((x,i)=>pr(x,fs[i].name)); if(fs.length>1) pr(tot,"total"); return fs.length<r.length?1:0; },
      sort:(a,io)=>{ const {o,r}=opt(a,"rnuh","kt"), ls=read(io,"sort",r).flatMap(f=>linesOf(f.text)), num=s=>{ const m=s.match(/^\s*(-?\d*\.?\d+)/); return m?+m[1]:0; }; const kn=o.k?parseInt(o.k):0, n=o.n||/n/.test(o.k||""), hh=o.h||/h/.test(o.k||""), rev=o.r||/r/.test(o.k||""); const key=s=>{ if(!kn) return s; if(o.t) return s.split(o.t).slice(kn-1).join(o.t); const m=s.match(/\s*\S+/g)||[]; return m.slice(kn-1).join(""); };
        const main=(x,y)=>hh?humanKey(key(x))-humanKey(key(y)):n?num(key(x))-num(key(y)):byCode(key(x),key(y)); ls.sort((x,y)=>{ const m=main(x,y); return m?(rev?-m:m):o.u?0:(rev?-1:1)*byCode(x,y); }); const out=o.u?ls.filter((l,i)=>!i||main(l,ls[i-1])!==0):ls; if(out.length) io.out(out.join("\n")+"\n"); },
      uniq:(a,io)=>{ const {o,r}=opt(a,"cdu"), g=[]; read(io,"uniq",r.slice(0,1)).flatMap(f=>linesOf(f.text)).forEach(l=>g.length&&g.at(-1)[0]===l?g.at(-1)[1]++:g.push([l,1])); g.filter(x=>(!o.d||x[1]>1)&&(!o.u||x[1]===1)).forEach(([l,n])=>io.out((o.c?String(n).padStart(7)+" ":"")+l+"\n")); },
      cut:(a,io)=>{ const {o,r}=opt(a,"","df"); if(!o.f) throw new Bad("몇 번째 칸인지 -f로 적어 주세요."); const d=o.d??"\t", want=o.f.split(",").flatMap(x=>{ const [s,e]=x.split("-"); return x.includes("-")?Array.from({length:(+e||99)-(+s||1)+1},(_,i)=>(+s||1)+i):[+s]; }); read(io,"cut",r).flatMap(f=>linesOf(f.text)).forEach(l=>io.out((l.includes(d)?l.split(d).filter((_,i)=>want.includes(i+1)).join(d):l)+"\n")); },
      chmod:(a,io)=>{ const [m,...r]=a; if(!m) throw new Bad("missing operand"); if(!r.length) throw new Bad(`missing operand after '${m}'`); let code=0; for(const p of r){ const n=get(p); if(!n){ io.err(`chmod: cannot access '${p}': No such file or directory`); code=1; continue; } if(n.owner!=="me"){ io.err(`chmod: changing permissions of '${p}': Operation not permitted`); code=1; continue; }
        if(/^[0-7]{3,4}$/.test(m)) n.mode=parseInt(m.slice(-3),8); else for(const part of m.split(",")){ const q=part.match(/^([ugoa]*)([+=-])([rwx]*)$/); if(!q) throw new Bad(`invalid mode: '${m}'`); const bits=[...q[3]].reduce((b,c)=>b|({r:4,w:2,x:1})[c],0), who=!q[1]||q[1].includes("a")?"ugo":q[1]; for(const w of who){ const s=({u:6,g:3,o:0})[w], b=(!q[1]&&q[2]==="+"&&w!=="u"?bits&5:bits)<<s; n.mode=q[2]==="+"?n.mode|b:q[2]==="-"?n.mode&~b:(n.mode&~(7<<s))|b; } } touch(p,"권한 "+n.mode.toString(8).padStart(3,"0")); } return code; },
      ps:(a,io)=>{ const all=/a|e/.test(a[0]||""); if(all){ io.out("USER     PID %CPU COMMAND\n"); sh.procs.forEach(p=>io.out(`${p.user.padEnd(5)}${String(p.pid).padStart(7)} ${p.cpu.toFixed(1).padStart(4)} ${p.cmd}\n`)); } else { io.out("  PID CMD\n"); sh.procs.filter(p=>p.cmd==="bash").forEach(p=>io.out(`${String(p.pid).padStart(5)} ${p.cmd}\n`)); io.out(" 1200 ps\n"); } },
      pgrep:(a,io)=>{ const n=a.filter(t=>t[0]!=="-")[0]; if(!n) throw new Bad("찾을 이름을 적어 주세요."); const m=sh.procs.filter(p=>p.cmd.split(/[ /]/).some(w=>w.includes(n))&&p.cmd!=="bash"); m.forEach(p=>io.out(p.pid+"\n")); return m.length?0:1; },
      kill:(a,io)=>{ let sig="15"; const r=a.filter(t=>/^-\w+$/.test(t)?(sig=t.slice(1).replace(/^SIG/,""),false):true), hard=/^(9|KILL)$/.test(sig); if(!/^(0|1|HUP|2|INT|9|KILL|15|TERM)$/.test(sig)) throw new Bad("이 연습장에는 없는 신호예요."); if(!r.length) throw new Bad("멈출 프로그램의 번호(PID)를 적어 주세요. 예) kill 934"); let code=0; for(const t of r){ const p=sh.procs.find(p=>String(p.pid)===t); if(!/^\d+$/.test(t)){ io.err(`bash: kill: ${t}: arguments must be process or job IDs`); code=1; } else if(!p){ io.err(`bash: kill: (${t}) - No such process`); code=1; } else if(p.user!=="me"){ io.err(`bash: kill: (${t}) - Operation not permitted`); code=1; } else if(sig==="0") continue; else if(p.cmd==="bash") io.note("지금 쓰고 있는 셸이에요. 연습을 위해 그대로 둘게요."); else if(p.deaf&&!hard) io.note(`${p.cmd}: 신호를 무시했어요. 강제로 멈추려면 kill -9 ${t}`); else { sh.procs=sh.procs.filter(q=>q!==p); sh.last&&(sh.last.killed=p); } } return code; },
      history:(a,io)=>sh.hist.forEach((l,i)=>io.out(`${String(i+1).padStart(5)}  ${l}\n`)),
      help:(a,io)=>io.out("쓸 수 있는 명령어:\n"+Object.keys(MAN).join(" ")+"\n자세히: man 명령어\n"),
      man:(a,io)=>{ if(!a[0]) throw new Bad("어떤 명령어가 궁금한지 적어 주세요. 예) man ls"); if(!MAN[a[0]]){ io.err(`No manual entry for ${a[0]}`); return 16; } io.out(`${a[0]}: ${MAN[a[0]]}\n`); },
      sudo:(a,io)=>{ io.note("sudo는 관리자 권한으로 실행하는 명령이에요. 이 연습장에서는 쓸 수 없어요."); return 1; },
      seq:(a,io)=>{ const v=a.map(Number); if(!a.length||v.some(isNaN)) throw new Bad(a.length?`invalid floating point argument: '${a[v.findIndex(isNaN)]}'`:"missing operand"); const [s,st,e]=a.length===1?[1,1,v[0]]:a.length===2?[v[0],1,v[1]]:v; if(!st) throw new Bad("invalid Zero increment value: '0'"); const out=[]; for(let i=s;st>0?i<=e:i>=e;i+=st){ out.push(i); if(out.length>5000) break; } if(out.length) io.out(out.join("\n")+"\n"); },
      basename:(a,io)=>{ if(!a[0]) throw new Bad("missing operand"); let b=a[0].replace(/\/+$/,"").split("/").at(-1); if(a[1]&&b.endsWith(a[1])&&b!==a[1]) b=b.slice(0,-a[1].length); io.out(b+"\n"); },
      date:(a,io)=>{ const f=a.find(t=>t[0]==="+"); io.out((f?fmtDate(sh.now,f.slice(1)):fmtDate(sh.now,"%a ")+EMON[new Date(sh.now).getUTCMonth()]+fmtDate(sh.now," %d %T KST %Y"))+"\n"); },
      sleep:()=>0,
      which:(a,io)=>{ let code=0; for(const n of a){ const p=Object.hasOwn(CMD,n)&&!BUILTIN.has(n)?"/usr/bin/"+n:look(n); if(p) io.out(p+"\n"); else code=1; } return code; },
      df:(a,io)=>{ const {o}=opt(a,"hT"); io.out(o.h?"Filesystem      Size  Used Avail Use% Mounted on\n":"Filesystem     1K-blocks      Used Available Use% Mounted on\n"); for(const m of usage()){ const av=Math.max(0,m.size-m.used), f=(v,w)=>(o.h?human(v):String(Math.ceil(v/KB))).padStart(w); io.out(`${m.dev.padEnd(14)}${f(m.size,o.h?5:10)} ${f(m.used,o.h?5:9)} ${f(av,o.h?5:9)} ${String(Math.ceil(m.used/m.size*100)).padStart(3)}% ${m.path}\n`); } },
      du:(a,io)=>{ const {o,r}=opt(a,"shac"); let code=0, tot=0; const blk=n=>n.d?4096:Math.ceil(sizeOf(n)/4096)*4096, pr=(s,q)=>io.out(`${o.h?human(s):Math.ceil(s/KB)}\t${q}\n`);
        for(const p of r.length?r:["."]){ const n=get(p); if(!n){ io.err(`du: cannot access '${p}': No such file or directory`); code=1; continue; }
          const go=(q,m)=>{ let s=blk(m); if(m.d&&can(m,"r")) for(const k of names(m)) s+=go(q.replace(/\/$/,"")+"/"+k,m.kids[k]); if(!o.s&&(m.d||o.a)) pr(s,q); return s; }; const s=go(p,n); if(o.s||!n.d) pr(s,p); tot+=s; touch(p,"크기를 쟀어요"); }
        if(o.c) pr(tot,"total"); return code; },
      tar:(a,io)=>{ const b=[...a]; if(b[0]&&b[0][0]!=="-") b[0]="-"+b[0]; const {o,r}=opt(b,"ctxzvj","fC"); if(!o.c&&!o.t&&!o.x) throw new Bad("-c(묶기), -t(속 보기), -x(풀기) 가운데 하나를 골라 주세요.");
        if(!o.f) throw new Bad("묶음 파일 이름을 -f 뒤에 적어 주세요.");
        if(o.c){ const items=[]; let code=0; for(const p of r){ const n=get(p); if(!n){ io.err(`tar: ${p}: Cannot stat: No such file or directory`); code=2; continue; } walk(p.replace(/(.)\/$/,"$1"),n,(q,m)=>items.push({q:q.replace(/^\//,""),d:!!m.d,size:sizeOf(m),text:m.d?null:m.text,mode:m.mode})); }
          if(!items.length){ io.err("tar: Cowardly refusing to create an empty archive"); return 2; }
          const raw=items.reduce((s,e)=>s+512+(e.d?0:Math.ceil(e.size/512)*512),0)+1024, size=o.z?Math.round(items.reduce((s,e)=>s+(e.d?0:e.size*ratioOf(e.text)),0)+items.length*60+40):raw;
          if(size>room(o.f)){ io.err(`tar: ${o.f}: Cannot write: No space left on device`); io.err("tar: Error is not recoverable: exiting now"); return 2; }
          put(o.f,""); const n=get(o.f); n.size=size; n.tar=items; touch(o.f,"묶었어요"); if(o.v) items.forEach(e=>io.out(e.q+(e.d?"/":"")+"\n")); return code; }
        const n=get(o.f); if(!n){ io.err(`tar: ${o.f}: Cannot open: No such file or directory`); return 2; } if(!n.tar){ io.err("tar: This does not look like a tar archive"); return 2; }
        if(o.t){ n.tar.forEach(e=>io.out((o.v?`${e.d?"d":"-"}rw-r--r-- me/me ${String(e.size).padStart(10)} `:"")+e.q+(e.d?"/":"")+"\n")); return 0; }
        const to=o.C||"."; if(!get(to)?.d){ io.err(`tar: ${to}: Cannot open: No such file or directory`); return 2; } for(const e of n.tar){ const p=join(abs(to),e.q); if(e.d){ if(!get(p)) CMD.mkdir(["-p",p],io); } else { CMD.mkdir(["-p",split(p)[0]],io); put(p,e.text||""); const m=get(p); if(e.size!==blen(e.text||"")) m.size=e.size; m.mode=e.mode; } if(o.v) io.out(e.q+"\n"); } return 0; },
      gzip:(a,io)=>{ const {o,r}=opt(a,"kdv"); if(!r.length) throw new Bad("줄일 파일 이름을 적어 주세요."); let code=0; for(const p of r){ const n=get(p); if(!n){ io.err(`gzip: ${p}: No such file or directory`); code=1; continue; } if(n.d){ io.err(`gzip: ${p} is a directory -- ignored`); code=2; continue; } if(/\.gz$/.test(p)){ io.err(`gzip: ${p} already has .gz suffix -- unchanged`); code=2; continue; }
          const size=Math.round(sizeOf(n)*ratioOf(n.text))+30; if(size>room(p)){ io.err(`gzip: ${p}.gz: No space left on device`); code=1; continue; } put(p+".gz",""); const z=get(p+".gz"); z.size=size; z.gz={text:n.text,size:sizeOf(n),mode:n.mode}; touch(p+".gz","줄였어요"); if(o.v) io.err(`${p}:\t${(100-size/sizeOf(n)*100).toFixed(1)}% -- replaced with ${p}.gz`); if(!o.k){ const [d,k]=split(p); delete get(d).kids[k]; sh.last?.gone.push(abs(p)); } } return code; },
      crontab:(a,io)=>{ if(a[0]==="-l"){ if(!sh.cron.length){ io.err("no crontab for me"); return 1; } io.out(sh.cron.join("\n")+"\n"); return 0; } if(a[0]==="-r"){ sh.cron=[]; return 0; } if(a[0]==="-e"){ io.note("진짜 터미널에서는 편집기가 열려요. 여기서는 파일에 적은 뒤 crontab 파일이름 으로 넣어요."); return 1; }
        if(!a[0]) throw new Bad("넣을 파일 이름을 적어 주세요. 예) crontab my.cron"); const t=a[0]==="-"?inp(io)??"":get(a[0])?.text; if(t===undefined){ io.err(`crontab: ${a[0]}: No such file or directory`); return 1; }
        const ls=linesOf(t); for(let i=0;i<ls.length;i++){ const l=ls[i]; if(!l.trim()||/^\s*#/.test(l)||/^\s*[A-Z_]+=/.test(l)) continue; try{ const c=cronParse(l); if(!c.cmd) throw new Bad("돌릴 명령이 없어요"); }catch(e){ if(!(e instanceof Bad)) throw e; io.err(`"${a[0]}":${i+1}: ${e.message}`); io.err("errors in crontab file, can't install."); return 1; } }
        sh.cron=ls; sh.last&&(sh.last.cron=1); return 0; },
      bash:(a,io,x)=>{ const {o,r}=opt(a,"xn"); if(!r.length){ io.note("이미 bash 안에 있어요. 스크립트 파일 이름을 적어 주세요."); return 0; } const n=get(r[0]); if(!n) throw new Bad(`${r[0]}: No such file or directory`); if(n.d) throw new Bad(`${r[0]}: Is a directory`); if(!can(n,"r")) throw new Bad(`${r[0]}: Permission denied`); return script(n,r[0],r.slice(1),x,o.x,o.n); },
      "[":(a)=>{ if(a.at(-1)!=="]") throw new Bad("missing `]'"); return test(a.slice(0,-1))?0:1; },
      test:a=>test(a)?0:1,
      read:(a,io)=>{ const {r}=opt(a,"r","p"); const ns=r.length?r:["REPLY"]; if(!io.rd) throw new Bad("키보드 입력을 기다려요. 이 연습장에서는 < 파일이름 으로 넣어 주세요."); const L=io.rd.line(); if(!L){ ns.forEach(n=>setVar(n,"")); return 1; } const w=L.l.trim().split(/\s+/); ns.forEach((n,i)=>setVar(n,i===ns.length-1?w.slice(i).join(" "):w[i]??"")); return L.nl?0:1; },
      exit:a=>{ throw new Exit(a[0]===undefined?sh.code:(parseInt(a[0],10)&255)); },
      return:a=>{ throw new Ret(a[0]===undefined?sh.code:parseInt(a[0],10)); },
      break:()=>{ throw new Brk(false); }, continue:()=>{ throw new Brk(true); },
      set:a=>{ for(const t of a){ const m=t.match(/^([-+])([ex]+)$/); if(!m) throw new Bad(`${t}: 이 연습장의 set은 -e와 -x만 알아요`); for(const c of m[2]) sh.opt[c]=m[1]==="-"?1:0; } },
      shift:a=>{ const n=a[0]?+a[0]:1; if(n>sh.pos.length) return 1; sh.pos=sh.pos.slice(n); },
      export:a=>{ for(const t of a){ const k=t.split("=")[0]; if(t.includes("=")) setVar(k,t.slice(k.length+1)); sh.exp.add(k); } },
      unset:a=>{ for(const k of a){ delete sh.vars[k]; delete sh.funcs[k]; } },
      local:a=>{ for(const t of a){ const k=t.split("=")[0]; setVar(k,t.includes("=")?t.slice(k.length+1):""); } },
      xargs:(a,io,x)=>{ let n=0; const b=[...a]; if(b[0]==="-n"){ n=+b[1]; b.splice(0,2); } else if(/^-n\d+$/.test(b[0]||"")){ n=+b[0].slice(2); b.shift(); } const ws=(inp(io)||"").split(/\s+/).filter(Boolean); if(!ws.length) return 0; const cmd=b.length?b:["echo"]; let code=0; for(let i=0;i<ws.length;i+=n||ws.length) if(call([...cmd,...ws.slice(i,i+(n||ws.length))],x,0)) code=123; return code; }
    };
    CMD.sh=CMD.bash; CMD.source=CMD["."]=(a,io,x)=>{ const n=get(a[0]||""); if(!n) throw new Bad(`${a[0]}: No such file or directory`); return script(n,a[0],a.slice(1),x,false,false,true); };
    const setVar=(k,v)=>{ if(!/^[A-Za-z_]\w*$/.test(k)) throw new Bad(`\`${k}': not a valid identifier`); sh.vars[k]=v; };
    const look=n=>{ for(const d of (sh.vars.PATH||"").split(":")){ if(!d) continue; const p=join(d,n), f=get(p); if(f&&!f.d&&can(f,"x")) return p; } return null; };
    function test(a){
      const num=v=>{ if(!/^\s*-?\d+\s*$/.test(v)) throw new Bad(`${v}: integer expression expected`); return parseInt(v,10); };
      const UN={"-f":v=>{ const n=get(v); return !!n&&!n.d; },"-d":v=>!!get(v)?.d,"-e":v=>!!get(v),"-s":v=>{ const n=get(v); return !!n&&sizeOf(n)>0; },"-r":v=>{ const n=get(v); return !!n&&can(n,"r"); },"-w":v=>{ const n=get(v); return !!n&&can(n,"w"); },"-x":v=>{ const n=get(v); return !!n&&can(n,"x"); },"-z":v=>v==="","-n":v=>v!==""};
      const BIN={"=":(l,r)=>l===r,"==":(l,r)=>l===r,"!=":(l,r)=>l!==r,"-eq":(l,r)=>num(l)===num(r),"-ne":(l,r)=>num(l)!==num(r),"-gt":(l,r)=>num(l)>num(r),"-ge":(l,r)=>num(l)>=num(r),"-lt":(l,r)=>num(l)<num(r),"-le":(l,r)=>num(l)<=num(r)};
      const one=a=>{ if(!a.length) return false; if(a.length===1) return a[0]!==""; if(a.length===2){ if(a[0]==="!") return !one(a.slice(1)); if(UN[a[0]]) return UN[a[0]](a[1]); throw new Bad(`${a[0]}: unary operator expected`); }
        if(a.length===3){ if(BIN[a[1]]) return BIN[a[1]](a[0],a[2]); if(a[0]==="!") return !one(a.slice(1)); throw new Bad(`${a[1]}: binary operator expected`); }
        if(a[0]==="!") return !one(a.slice(1)); throw new Bad("too many arguments"); };
      return one(a); }

    const OP2=[";;","&&","||",">>","&>",">&"];
    function lex(src){
      const T=[]; let i=0, ln=1, w=null;
      const add=p=>{ if(!w) w={k:"w",parts:[],ln}; const l=w.parts.at(-1); if(p.t==="l"&&l&&l.t==="l"&&l.q===p.q) l.s+=p.s; else w.parts.push(p); };
      const flush=()=>{ if(!w) return; w.plain=w.parts.length===1&&w.parts[0].t==="l"&&!w.parts[0].q?w.parts[0].s:null; T.push(w); w=null; };
      const close=j=>{ let d=1; for(;j<src.length;j++){ const c=src[j]; if(c==="\\"){ j++; continue; } if(c==="'"){ const e=src.indexOf("'",j+1); if(e<0) break; j=e; continue; } if(c==='"'){ j++; while(j<src.length&&src[j]!=='"'){ if(src[j]==="\\") j++; j++; } continue; } if(c==="(") d++; else if(c===")"&&--d===0) return j; } throw new Syn("괄호 ( 를 ) 로 닫아 주세요.",ln); };
      const dollar=q=>{ const r=src.slice(i);
        if(r.startsWith("$((")){ const e=close(i+2); if(src[e-1]===")"){ add({t:"a",e:src.slice(i+3,e-1),q}); i=e; return; } }
        if(r.startsWith("$(")){ const e=close(i+2); add({t:"c",src:src.slice(i+2,e),q}); i=e; return; }
        if(r.startsWith("${")){ const e=src.indexOf("}",i+2); if(e<0) throw new Syn("${ 를 } 로 닫아 주세요.",ln); const b=src.slice(i+2,e); let m=b.match(/^#([A-Za-z_]\w*|[@#*\d])$/); if(m) add({t:"v",n:m[1],len:1,q}); else if((m=b.match(/^([A-Za-z_]\w*|[@#?*\d])(?:(:-|:=|:\+|%%|%|##|#)([\s\S]*))?$/))) add({t:"v",n:m[1],op:m[2],arg:m[3],q}); else throw new Bad(`\${${b}}: bad substitution`); i=e; return; }
        const m=r.match(/^\$([A-Za-z_]\w*|[0-9#?@*$!])/); if(m){ add({t:"v",n:m[1],q}); i+=m[0].length-1; return; }
        add({t:"l",s:"$",q:true}); };
      for(;i<src.length;i++){ const c=src[i];
        if(c==="\n"){ flush(); T.push({k:"op",v:"\n",ln}); ln++; continue; }
        if(c===" "||c==="\t"||c==="\r"){ flush(); continue; }
        if(c==="\\"){ if(src[i+1]==="\n"){ i++; ln++; continue; } add({t:"l",s:src[++i]??"",q:true}); continue; }
        if(c==="'"){ const e=src.indexOf("'",i+1); if(e<0) throw new Syn("따옴표(')를 닫아 주세요.",ln); const s=src.slice(i+1,e); add({t:"l",s,q:true}); ln+=(s.match(/\n/g)||[]).length; i=e; continue; }
        if(c==='"'){ add({t:"l",s:"",q:true}); for(i++;;i++){ if(i>=src.length) throw new Syn('따옴표(")를 닫아 주세요.',ln); const d=src[i]; if(d==='"') break; if(d==="\\"&&'$`"\\'.includes(src[i+1])){ add({t:"l",s:src[++i],q:true}); continue; } if(d==="$"){ dollar(true); continue; } if(d==="\n") ln++; add({t:"l",s:d,q:true}); } continue; }
        if(c==="$"){ dollar(false); continue; }
        if(c==="#"&&!w){ while(i+1<src.length&&src[i+1]!=="\n") i++; continue; }
        if("|&;<>()".includes(c)){
          if((c===">"||c==="<")&&w&&w.parts.length===1&&w.parts[0].t==="l"&&!w.parts[0].q&&/^[12]$/.test(w.parts[0].s)){ const fd=w.parts[0].s; w=null; let v=c; if(c===">"&&src[i+1]===">"){ v=">>"; i++; } else if(c===">"&&src[i+1]==="&"){ v=">&"; i++; } T.push({k:"op",v:fd==="2"&&c===">"?"2"+v:v,ln}); continue; }
          flush(); let v=c; const two=src.slice(i,i+2); if(OP2.includes(two)){ v=two; i++; } T.push({k:"op",v,ln}); continue; }
        if(c==="~"&&!w&&(i+1>=src.length||/[\s/;|&)]/.test(src[i+1]))){ add({t:"l",s:HOME,q:true}); continue; }
        add({t:"l",s:c,q:false}); }
      flush(); return T; }

    const REDIR=new Set([">",">>","<","2>","2>>",">&","2>&","&>"]), STOPW=new Set(["then","elif","else","fi","do","done","esac","}"]);
    function parse(T){
      let i=0;
      const pk=()=>T[i], isOp=v=>T[i]?.k==="op"&&T[i].v===v, isKw=v=>T[i]?.k==="w"&&T[i].plain===v, nl=()=>{ while(isOp("\n")) i++; };
      const show=t=>!t?null:t.k==="op"?(t.v==="\n"?"newline":t.v):t.parts.map(p=>p.t==="l"?p.s:"$…").join("");
      const syn=t=>new Syn(t?`syntax error near unexpected token \`${show(t)}'`:"syntax error: unexpected end of file",t?.ln??T.at(-1)?.ln??1);
      const need=v=>{ if(isKw(v)||isOp(v)){ i++; return; } throw syn(pk()); };
      function list(){ const items=[]; for(;;){ nl(); const t=pk(); if(!t||t.k==="op"&&(t.v===";;"||t.v===")")||t.k==="w"&&STOPW.has(t.plain)) break; items.push(andor()); if(isOp("&")) throw new Bad("&(뒤에서 실행)는 이 장에서 쓰지 않아요."); if(isOp(";")||isOp("\n")){ i++; continue; } break; } return {t:"list",items}; }
      function andor(){ let n=pipeline(); while(isOp("&&")||isOp("||")){ const o=T[i++].v; nl(); n={t:"ao",o,a:n,b:pipeline()}; } return n; }
      function pipeline(){ let neg=false; if(isKw("!")){ i++; neg=true; } const cs=[command()]; while(isOp("|")){ i++; nl(); cs.push(command()); } return {t:"pipe",cs,neg}; }
      function redirs(){ const r=[]; while(T[i]?.k==="op"&&REDIR.has(T[i].v)){ const o=T[i++].v, f=T[i++]; if(!f||f.k!=="w") throw syn(f); r.push([o,f]); } return r; }
      function command(){ const t=pk(); if(!t) throw syn(null); let c; const ln=t.ln;
        if(t.k==="op"&&!REDIR.has(t.v)&&t.v!=="(") throw syn(t);
        if(isOp("(")){ i++; const b=list(); need(")"); c={t:"sub",b,ln}; }
        else if(isKw("if")){ i++; const arms=[]; let els=null; let cnd=list(); need("then"); arms.push([cnd,list()]); while(isKw("elif")){ i++; cnd=list(); need("then"); arms.push([cnd,list()]); } if(isKw("else")){ i++; els=list(); } need("fi"); c={t:"if",arms,els,ln}; }
        else if(isKw("for")){ i++; const v=T[i++]; if(!v?.plain||!/^[A-Za-z_]\w*$/.test(v.plain)) throw new Syn("for 뒤에는 변수 이름을 적어요. 예) for f in *.txt",ln); let ws=null; if(isKw("in")){ i++; ws=[]; while(T[i]?.k==="w") ws.push(T[i++]); } if(isOp(";")) i++; nl(); need("do"); const b=list(); need("done"); c={t:"for",v:v.plain,ws,b,ln}; }
        else if(isKw("while")||isKw("until")){ const u=t.plain==="until"; i++; const cnd=list(); need("do"); const b=list(); need("done"); c={t:"while",u,c:cnd,b,ln}; }
        else if(isKw("case")){ i++; const w=T[i++]; if(!w||w.k!=="w") throw syn(w); nl(); need("in"); const arms=[]; nl(); while(!isKw("esac")){ if(!pk()) throw syn(null); if(isOp("(")) i++; const ps=[T[i++]]; if(ps[0]?.k!=="w") throw syn(ps[0]); while(isOp("|")){ i++; ps.push(T[i++]); } need(")"); const b=list(); arms.push({ps,b,ln:ps[0].ln}); if(isOp(";;")) i++; nl(); } i++; c={t:"case",w,arms,ln}; }
        else if(isKw("{")){ i++; const b=list(); need("}"); c={t:"group",b,ln}; }
        else if(isKw("function")){ i++; const name=T[i++]?.plain; if(!name) throw syn(pk()); if(isOp("(")){ i++; need(")"); } nl(); return {t:"fn",name,body:command(),ln}; }
        else if(t.k==="w"&&t.plain&&/^[A-Za-z_][\w-]*$/.test(t.plain)&&T[i+1]?.k==="op"&&T[i+1].v==="("){ i+=2; need(")"); nl(); return {t:"fn",name:t.plain,body:command(),ln}; }
        else { c={t:"cmd",as:[],ws:[],r:[],ln}; for(;;){ const u=pk(); if(!u) break; if(u.k==="op"&&REDIR.has(u.v)){ i++; const f=T[i++]; if(!f||f.k!=="w") throw syn(f); c.r.push([u.v,f]); continue; } if(u.k!=="w") break; const p0=u.parts[0]; if(!c.ws.length&&p0?.t==="l"&&!p0.q&&/^[A-Za-z_]\w*=/.test(p0.s)){ c.as.push(u); i++; continue; } c.ws.push(u); i++; } if(!c.as.length&&!c.ws.length&&!c.r.length) throw syn(pk()); return c; }
        c.r=redirs(); return c; }
      const ast=list(); if(i<T.length) throw syn(T[i]); return ast; }
    const codeLines=(n,out=new Set())=>{ if(!n||typeof n!=="object") return out; if(n.ln&&/^(cmd|if|for|while|case|fn|group|sub)$/.test(n.t)) out.add(n.ln); for(const k of ["items","cs","a","b","c","els","body","arms"]){ const v=n[k]; if(Array.isArray(v)) v.forEach(x=>Array.isArray(x)?x.forEach(y=>codeLines(y,out)):codeLines(x.b?x:x,out)); else if(v) codeLines(v,out); } return out; };

    function getVar(n){ if(/^\d$/.test(n)) return n==="0"?sh.arg0:sh.pos[n-1]??""; if(n==="#") return String(sh.pos.length); if(n==="?") return String(sh.code); if(n==="@"||n==="*") return sh.pos.join(" "); if(n==="$") return "4242"; if(n==="!") return ""; return sh.vars[n]??""; }
    const patRe=(cs,whole=true)=>{ let s=""; for(let i=0;i<cs.length;i++){ const [c,g]=cs[i]; if(g&&c==="*") s+=".*"; else if(g&&c==="?") s+="."; else if(g&&c==="["){ let j=i+1, neg=false; if(cs[j]&&(cs[j][0]==="!"||cs[j][0]==="^")){ neg=true; j++; } let body=""; if(cs[j]?.[0]==="]"){ body+="\\]"; j++; } while(j<cs.length&&cs[j][0]!=="]"){ body+=cs[j][0]==="\\"?"\\\\":cs[j][0]; j++; } if(j>=cs.length){ s+="\\["; continue; } s+=`[${neg?"^":""}${body}]`; i=j; } else s+=c.replace(/[.*+?^${}()|[\]\\/]/g,"\\$&"); } return new RegExp(whole?"^"+s+"$":s,"su"); };
    const strip=(v,pat,mode)=>{ const cs=[...expandPat(pat)], re=patRe(cs), L=v.length; if(mode==="%"){ for(let k=L;k>=0;k--) if(re.test(v.slice(k))) return v.slice(0,k); } if(mode==="%%"){ for(let k=0;k<=L;k++) if(re.test(v.slice(k))) return v.slice(0,k); } if(mode==="#"){ for(let k=0;k<=L;k++) if(re.test(v.slice(0,k))) return v.slice(k); } if(mode==="##"){ for(let k=L;k>=0;k--) if(re.test(v.slice(0,k))) return v.slice(k); } return v; };
    const expandPat=s=>{ const w=lex(s)[0]; if(!w) return []; const out=[]; for(const p of w.parts){ if(p.t==="l") for(const c of p.s) out.push([c,!p.q]); else for(const c of val(p,curX)) out.push([c,!p.q]); } return out; };
    let curX=null;
    function val(p,x){ if(p.t==="a") return String(arith(p.e)); if(p.t==="c") return subst(p.src,x);
      let v=getVar(p.n); if(p.len) return String([...v].length);
      if(p.op===":-") return v===""?wordStr(p.arg,x):v; if(p.op===":="){ if(v===""){ v=wordStr(p.arg,x); setVar(p.n,v); } return v; } if(p.op===":+") return v===""?"":wordStr(p.arg,x);
      if(p.op) return strip(v,p.arg,p.op); return v; }
    const wordStr=(s,x)=>{ const w=lex(s)[0]; return w?str(w,x):""; };
    function str(w,x){ return w.parts.map(p=>p.t==="l"?p.s:p.t==="v"&&(p.n==="@"||p.n==="*")&&!p.op?sh.pos.join(" "):val(p,x)).join(""); }
    function expand(w,x){
      const fields=[]; let f=null; const start=()=>{ if(!f){ f={c:[],q:false}; fields.push(f); } return f; };
      for(const p of w.parts){
        if(p.t==="l"){ const g=start(); if(p.q) g.q=true; for(const c of p.s) g.c.push([c,!p.q]); continue; }
        if(p.t==="v"&&p.n==="@"&&!p.op&&!p.len&&p.q){ sh.pos.forEach((a,k)=>{ if(k) f=null; const g=start(); g.q=true; for(const c of a) g.c.push([c,false]); }); continue; }
        const v=val(p,x); if(p.q){ const g=start(); g.q=true; for(const c of v) g.c.push([c,false]); continue; }
        v.split(/[ \t\n]+/).forEach((s,k)=>{ if(k) f=null; if(s==="") return; const g=start(); for(const c of s) g.c.push([c,true]); }); if(/[ \t\n]$/.test(v)) f=null; }
      return fields.flatMap(g=>g.c.some(([c,a])=>a&&"*?[".includes(c))?glob(g.c):[g.c.map(c=>c[0]).join("")]); }
    function glob(cs){ const segs=[[]]; for(const c of cs) c[0]==="/"?segs.push([]):segs.at(-1).push(c);
      const rootd=cs[0]?.[0]==="/"; let cur=[rootd?"/":""];
      segs.forEach((seg,si)=>{ if(si===0&&rootd&&!seg.length) return; const nx=[]; const lit=!seg.some(([c,a])=>a&&"*?[".includes(c)); const name=seg.map(c=>c[0]).join("");
        for(const b of cur){ if(lit){ const q=b+name; if(get(q||".")) nx.push(q+(si<segs.length-1?"/":"")); continue; } const n=get(b||"."); if(!n?.d||!can(n,"r")) continue; const re=patRe(seg); names(n).forEach(k=>{ if((k[0]!=="."||seg[0]?.[0]===".")&&re.test(k)) nx.push(b+k+(si<segs.length-1?"/":"")); }); }
        cur=nx; });
      const r=cur.filter(Boolean).sort(byCode); return r.length?r:[cs.map(c=>c[0]).join("")]; }
    function arith(src){ const s=src.replace(/\$\{?([A-Za-z_]\w*|\d|#|\?)\}?/g,(m,n)=>getVar(n)||"0"), t=s.match(/\d+|[A-Za-z_]\w*|<=|>=|==|!=|&&|\|\||[-+*/%()<>!]/g)||[];
      if(t.join("")!==s.replace(/\s+/g,"")) throw new Bad(`${src.trim()}: 계산식에 쓸 수 없는 글자가 있어요 (정수와 + - * / %만 돼요)`);
      let i=0; const P={"||":1,"&&":2,"==":3,"!=":3,"<":4,">":4,"<=":4,">=":4,"+":5,"-":5,"*":6,"/":6,"%":6};
      const prim=()=>{ const k=t[i++]; if(k===undefined) throw new Bad(`${src.trim()}: 계산식이 덜 끝났어요`); if(k==="("){ const v=ex(0); if(t[i++]!==")") throw new Bad("괄호 짝이 맞지 않아요"); return v; } if(k==="-") return -prim(); if(k==="+") return prim(); if(k==="!") return prim()?0:1; if(/^\d/.test(k)) return parseInt(k,10); if(/^[A-Za-z_]/.test(k)) return parseInt(sh.vars[k],10)||0; throw new Bad(`${src.trim()}: 계산식 모양이 이상해요`); };
      const ex=m=>{ let a=prim(); for(;;){ const o=t[i], p=P[o]; if(!p||p<m) break; i++; const b=ex(p+1); if((o==="/"||o==="%")&&b===0) throw new Bad("division by 0"); a=({"+":a+b,"-":a-b,"*":a*b,"/":Math.trunc(a/b),"%":a%b,"<":+(a<b),">":+(a>b),"<=":+(a<=b),">=":+(a>=b),"==":+(a===b),"!=":+(a!==b),"&&":+(a&&b),"||":+(a||b)})[o]; } return a; };
      const v=ex(0); if(i<t.length) throw new Bad(`${src.trim()}: 계산식 모양이 이상해요`); return v; }
    const snap=()=>({cwd:sh.cwd,prev:sh.prev,vars:{...sh.vars},exp:new Set(sh.exp),funcs:{...sh.funcs},opt:{...sh.opt},pos:[...sh.pos],arg0:sh.arg0,now:sh.now});
    const restore=s=>Object.assign(sh,s);
    function subst(src,x){ let buf=""; const s=snap(); try{ run(parse(lex(src)),{...x,cond:false,io:{...x.io,rd:x.io.rd,out:t=>{ buf+=t; },tty:false}}); }catch(e){ if(e instanceof Bad) x.io.err(where(x,e.ln)+e.message); else if(!(e instanceof Exit)) throw e; } finally{ restore(s); } return buf.replace(/\n+$/,""); }

    const LIMIT=20000, where=(x,ln)=>x.file?`${x.file}: line ${ln??x.ln}: `:"bash: ";
    const mark=(x,ln,code)=>{ if(!x.path||!sh.last) return; const L=sh.last.lines[x.path]??={}, e=L[ln]??={n:0,bad:0,no:0}; e.n++; if(code){ if(x.cond) e.no++; else e.bad++; } };
    function run(n,x){
      switch(n.t){
        case "list": { let c=0; for(const it of n.items){ c=run(it,x); sh.code=c; } return c; }
        case "ao": { let c=run(n.a,{...x,cond:true}); sh.code=c; if(n.o==="&&"?c===0:c!==0) c=run(n.b,x); return c; }
        case "pipe": { let c;
          if(n.cs.length===1) c=cmd(n.cs[0],n.neg?{...x,cond:true}:x);
          else { let data=null; n.cs.forEach((cm,k)=>{ let buf=""; const last=k===n.cs.length-1, s=snap(); try{ c=cmd(cm,{...x,cond:true,io:{...x.io,rd:k?reader(data):x.io.rd,out:last?x.io.out:t=>{ buf+=t; },tty:last?x.io.tty:false}}); }catch(e){ if(e instanceof Exit) c=e.c; else throw e; } finally{ restore(s); } data=buf; }); }
          if(n.neg) c=c?0:1; sh.code=c; if(c&&sh.opt.e&&!x.cond&&!n.neg) throw new Exit(c); return c; }
        default: return cmd(n,x); } }
    function cmd(c,x){
      if(++sh.steps>LIMIT) throw new Bad("너무 오래 돌아서 멈췄어요. 진짜 터미널이라면 Ctrl+C로 멈춰요.");
      if(c.t==="cmd") return simple(c,x);
      if(c.t==="fn"){ sh.funcs[c.name]=c.body; mark(x,c.ln,0); return 0; }
      return redir(c.r||[],{...x,ln:c.ln},xx=>{ switch(c.t){
        case "group": return run(c.b,xx);
        case "sub": { const s=snap(); try{ return run(c.b,xx); }catch(e){ if(e instanceof Exit) return e.c; throw e; } finally{ restore(s); } }
        case "if": { for(const [cnd,b] of c.arms) if(run(cnd,{...xx,cond:true})===0) return run(b,xx); return c.els?run(c.els,xx):0; }
        case "for": { mark(xx,c.ln,0); const vs=c.ws?c.ws.flatMap(w=>expand(w,xx)):[...sh.pos]; let r=0; for(const v of vs){ setVar(c.v,v); try{ r=run(c.b,xx); }catch(e){ if(e instanceof Brk){ if(e.cont) continue; break; } throw e; } } return r; }
        case "while": { mark(xx,c.ln,0); let r=0, k=0; for(;;){ const t=run(c.c,{...xx,cond:true}); if(c.u?t===0:t!==0) break; if(++k>2000) throw new Bad("끝나지 않는 되풀이 같아서 멈췄어요. 진짜 터미널이라면 Ctrl+C로 멈춰요."); try{ r=run(c.b,xx); }catch(e){ if(e instanceof Brk){ if(e.cont) continue; break; } throw e; } } return r; }
        case "case": { mark(xx,c.ln,0); const v=str(c.w,xx); for(const a of c.arms) for(const p of a.ps){ curX=xx; if(patRe(pcs(p,xx)).test(v)){ return run(a.b,xx); } } return 0; } } }); }
    const pcs=(w,x)=>w.parts.flatMap(p=>p.t==="l"?[...p.s].map(c=>[c,!p.q]):[...val(p,x)].map(c=>[c,!p.q]));
    function simple(c,x){
      curX=x; const xl={...x,ln:c.ln}; let argv;
      try{ argv=c.ws.flatMap(w=>expand(w,xl)); }catch(e){ if(!(e instanceof Bad)) throw e; xl.io.err(where(xl)+e.message); mark(xl,c.ln,1); return 1; }
      const as=c.as.map(a=>{ const s=a.parts[0].s, k=s.indexOf("="); return [s.slice(0,k),str({parts:[{t:"l",s:s.slice(k+1),q:false},...a.parts.slice(1)]},xl)]; });
      if(!argv.length){ as.forEach(([k,v])=>setVar(k,v)); if((sh.opt.x||x.trace)&&as.length) xl.io.err("+ "+as.map(([k,v])=>`${k}=${/\s/.test(v)?`'${v}'`:v}`).join(" ")); const r=redir(c.r,xl,()=>0); mark(xl,c.ln,r); return r; }
      const old=as.map(([k])=>[k,sh.vars[k]]); as.forEach(([k,v])=>setVar(k,v));
      if(sh.opt.x||x.trace) xl.io.err("+ "+argv.map(a=>a===""||/[\s'"]/.test(a)?`'${a}'`:a).join(" "));
      let r; try{ r=redir(c.r,xl,xx=>call(argv,xx,c.ln)); }catch(e){ if(e instanceof Exit||e instanceof Ret||e instanceof Brk) mark(xl,c.ln,0); throw e; } finally{ old.forEach(([k,v])=>v===undefined?delete sh.vars[k]:sh.vars[k]=v); }
      mark(xl,c.ln,r); return r; }
    function redir(rs,x,f){
      if(!rs.length) return f(x);
      let out=x.io.out, err=x.io.err, rd=x.io.rd, tty=x.io.tty;
      for(const [o,w] of rs){ let t; try{ t=str(w,x); }catch(e){ if(e instanceof Bad){ x.io.err(where(x)+e.message); return 1; } throw e; }
        if(o===">&"||o==="2>&"){ if(o===">&"&&t==="2"){ const e=err; out=s=>linesOf(s).forEach(l=>e(l)); tty=false; } else if(o==="2>&"&&t==="1"){ const u=out; err=m=>u(m+"\n"); } else if(!/^[12]$/.test(t)){ try{ const k=sink(t,false); out=k; err=m=>k(m+"\n"); tty=false; }catch(e){ if(e instanceof Bad){ x.io.err(where(x)+e.message); return 1; } throw e; } } continue; }
        if(o==="<"){ const n=get(t); const bad=!n?"No such file or directory":n.d?"Is a directory":!can(n,"r")?"Permission denied":""; if(bad){ x.io.err(`${where(x)}${t}: ${bad}`); return 1; } rd=reader(n.text); touch(t,"읽었어요"); continue; }
        let k; try{ k=sink(t,o.endsWith(">>")); }catch(e){ if(e instanceof Bad){ x.io.err(where(x)+e.message); return 1; } throw e; }
        if(o[0]==="2") err=m=>k(m+"\n"); else if(o==="&>"){ out=k; err=m=>k(m+"\n"); tty=false; } else { out=k; tty=false; } }
      return f({...x,io:{...x.io,out,err,rd,tty}}); }
    function call(argv,x,ln){
      const [name,...args]=argv; sh.ran.push(name); if(sh.last&&!x.file) sh.last.argv=argv;
      if(sh.funcs[name]){ const s=sh.pos; sh.pos=args; try{ return run(sh.funcs[name],{...x}); }catch(e){ if(e instanceof Ret) return e.c; throw e; } finally{ sh.pos=s; } }
      if(name.includes("/")){ const n=get(name); if(!n){ x.io.err(`${where(x,ln)}${name}: No such file or directory`); return 127; } if(n.d){ x.io.err(`${where(x,ln)}${name}: Is a directory`); return 126; } if(!can(n,"x")||!can(n,"r")){ x.io.err(`${where(x,ln)}${name}: Permission denied`); return 126; } return script(n,name,args,x); }
      if(name==="[["){ x.io.err(`${where(x,ln)}[[: 이 연습장에는 없어요. [ ]를 써 주세요.`); return 127; }
      if(Object.hasOwn(CMD,name)&&(BUILTIN.has(name)||(sh.vars.PATH||"").split(":").some(d=>d==="/usr/bin"||d==="/bin"))){ try{ return CMD[name](args,x.io,x)||0; }catch(e){ if(e instanceof Bad){ x.io.err((BUILTIN.has(name)?where(x,ln)+name+": ":name+": ")+e.message); return name==="["||name==="test"?2:1; } throw e; } }
      const p=look(name); if(p){ const n=get(p); touch(p,"실행했어요"); return script(n,name,args,x); }
      x.io.err(`${where(x,ln)}${name}: command not found`); return 127; }
    function script(n,name,args,x,trace,dry,same){
      if(sh.depth>6) throw new Bad("스크립트가 자기 자신을 계속 불러서 멈췄어요.");
      const path=findPath(n), text=n.text; if(sh.last) sh.last.scripts.push({path,name,args}); touch(path||name,"실행했어요");
      let ast; try{ ast=parse(lex(text)); }catch(e){ if(e instanceof Bad){ x.io.err(`${name}: line ${e.ln??1}: ${e.message}`); return 2; } throw e; }
      if(sh.last&&path) sh.last.lnset[path]=codeLines(ast);
      if(dry) return 0;
      const s=snap(); if(!same){ sh.vars=Object.fromEntries(Object.entries(sh.vars).filter(([k])=>sh.exp.has(k))); sh.funcs=Object.create(null); sh.opt={e:0,x:0}; sh.pos=args; sh.arg0=name; }
      sh.depth++; let c=0;
      try{ c=run(ast,{io:x.io,cond:false,file:name,path,trace:trace||(same&&x.trace)}); }catch(e){ if(e instanceof Exit) c=e.c; else if(e instanceof Ret&&same) c=e.c; else if(e instanceof Bad){ x.io.err(where({file:name},e.ln)+e.message); c=1; } else throw e; }
      finally{ sh.depth--; if(!same) restore(s); }
      return c; }
    const findPath=n=>{ let r=null; walk("/",root,(p,m)=>{ if(m===n) r=p; }); return r; };
    sh.cronRun=(line,t)=>{ const s=snap(); let out=""; sh.now=t; sh.cwd=HOME; sh.vars={HOME,USER:"me",PATH:"/usr/bin:/bin",SHELL:"/bin/sh"}; sh.funcs=Object.create(null); sh.opt={e:0,x:0}; sh.pos=[];
      const io={rd:null,out:t=>{ out+=t; },err:m=>{ out+=m+"\n"; },note:()=>{},tty:false};
      try{ run(parse(lex(line)),{io,cond:false,file:null}); }catch(e){ if(e instanceof Bad) out+="/bin/sh: 1: "+e.message+"\n"; else if(!(e instanceof Exit||e instanceof Ret||e instanceof Brk)) throw e; } finally{ restore(s); } return out.replace(/bash: (\S+): command not found/g,"/bin/sh: 1: $1: not found").replace(/bash: /g,"/bin/sh: 1: "); };
    sh.run=line=>{ const log=[]; let wiped=false; sh.hist.push(line); sh.last={line,touch:new Map(),gone:[],lines:{},lnset:{},scripts:[],argv:null}; sh.looked=null; sh.steps=0; let out="";
      const flush=()=>{ if(out) log.push({c:"out",t:out.replace(/\n$/,"")}); out=""; };
      const io={rd:null,tty:true,out:s=>{ out+=s; },err:s=>{ flush(); log.push({c:"err",t:String(s).replace(/\n$/,"")}); },note:s=>{ flush(); log.push({c:"note",t:s}); },clear:()=>{ wiped=true; out=""; log.length=0; }};
      try{ run(parse(lex(line)),{io,cond:false,file:null}); }catch(e){ if(e instanceof Exit){ io.note(sh.opt.e?"set -e가 켜진 셸에서 명령이 실패하면 창이 닫혀요. 연습장에서는 그대로 둘게요.":"진짜 터미널이라면 창이 닫혀요. 연습장에서는 그대로 둘게요."); sh.opt.e=0; } else if(e instanceof Brk||e instanceof Ret){ io.err("bash: break, continue, return은 되풀이나 함수 안에서만 써요."); } else if(e instanceof Bad){ sh.code=2; io.err("bash: "+e.message); } else throw e; }
      flush();
      const er=log.filter(l=>l.c==="err").at(-1), h=er&&HINTS.find(([r])=>r.test(er.t)); if(h) log.push({c:"note",t:h[1]});
      while(!get(sh.cwd)){ sh.cwd=split(sh.cwd)[0]; if(get(sh.cwd)) log.push({c:"note",t:"있던 폴더가 사라져서 위 폴더로 나왔어요."}); }
      sh.last.out=log.filter(l=>l.c==="out").map(l=>l.t).join("\n"); sh.last.err=!!er; return {log,wiped}; };
    Object.assign(sh,{get,abs,tilde,split,join,names,usage,sizeOf,walk});
    return sh; }
  /*SHELL-END*/

  /* ───── 공통 도우미 ───── */
  const LEGEND="연습용 가상 컴퓨터예요. 내 컴퓨터의 파일은 바뀌지 않아요.";
  const CASE_LEGEND="지어낸 이야기예요. 내 컴퓨터의 파일은 바뀌지 않아요.";
  const prompt=S=>S.sh.tilde(S.sh.cwd)+" $";
  const out=S=>S.sh.last?.out||"";
  const did=(S,re)=>S.sh.hist.some(l=>re.test(l));
  const saw=(S,re)=>S.log.some(l=>l.c==="out"&&re.test(l.t));
  const cut=(t,n=18)=>t.length>n?t.slice(0,n-1)+"…":t;
  const lineRows=(S,path,fallback)=>{
    const n=S.sh.get(path), ls=n?linesOf(n.text):fallback;
    const ran=S.sh.last?.lines?.[path]||{}, ranAny=Object.keys(ran).length>0;
    return ls.slice(0,6).map((t,i)=>{
      const ln=i+1, r=ran[ln];
      const st=/^\s*#/.test(t)?"dim":r?(r.bad?"bad":r.no?"sun":"ok"):(ranAny?"dim":"");
      return {t:cut(t.trim(),17),st};
    });
  };
  const makeLabLesson=({world,procs,at,mounts,extraInit,extraActs,hudFn,...o})=>({
    legend:LEGEND,real:"실제로는",
    init:()=>({step:0,sh:null,log:[],ok:false,...extraInit}),
    enter:S=>{
      const s=o.steps[S.step];
      S.sh=makeShell((s.world||world)(),{cwd:s.at||at||HOME,procs:s.procs||procs||[],mounts:s.mounts||mounts});
      S.log=[]; S.ok=false; s.onEnter?.(S);
    },
    acts:{
      run:(S,v)=>{
        if(!v.trim()) return;
        const p=prompt(S), r=S.sh.run(v.trim());
        S.log=r.wiped?[]:[...S.log,{c:"cmd",t:v.trim(),p},...r.log].slice(-48);
        if(!S.ok&&o.steps[S.step].ok?.(S)) S.ok=true;
      },
      ...extraActs
    },
    hud:S=>o.steps[S.step].hud?o.steps[S.step].hud(S):hudFn?hudFn(S):[
      ["지금 있는 곳",S.sh.tilde(S.sh.cwd),0],
      ["끝 번호 ($?)",String(S.sh.code),S.sh.code?1:0],
      ...(o.steps[S.step].ok?[["목표",S.ok?"달성!":"도전 중",S.ok]]:[])
    ],
    ...o
  });
  const lab=o=>({k:"직접 해보기",...o,
    c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt(S))}${ctl(chips("눌러서 실행하기","run",o.chips))}`
  });

  /* ═════════ 1. 명령을 파일에 적기 (SCRIPTS) ═════════ */
  const W_SCRIPT=()=>D({home:D({me:D({
    "hello.sh":F('#!/bin/bash\necho "달빛 빵집 영업 시작!"\n',0o644),
    "greet.sh":F('#!/bin/bash\necho "$1님, $2 준비됐어요!"\n',0o755),
    "count.sh":F('#!/bin/bash\necho "받은 빵: $#개"\necho "첫째: $1"\n',0o755),
    "note.sh":F('#!/bin/bash\n# 아침 인사 메모\necho "좋은 아침!"\n# echo "쉬는 날"\necho "빵 굽기 시작"\n',0o755),
    "backup.sh":F('#!/bin/bash\ncp secret.txt backup.txt\necho "백업 끝! 이제 지워요"\n',0o755),
    "safe.sh":F('#!/bin/bash\nset -e\ncp secret.txt backup.txt\necho "백업 끝! 이제 지워요"\n',0o755),
    "bad.sh":F('#!/bin/bash\ncat $1\n',0o755),
    "good.sh":F('#!/bin/bash\ncat "$1"\n',0o755),
    "sweet bread.txt":F("달콤한 소금빵 레시피\n")
  })})});
  const SCRIPTS=makeLabLesson({
    id:"script",title:"명령을 파일에 적기",sub:"매일 치는 명령을 파일에 모아 한 번에 맡겨요.",world:W_SCRIPT,
    key:"스크립트 셔뱅 #! chmod ./ $1 $# 주석 set -e 따옴표",
    goals:[["첫 줄 #!의 뜻",0],["실행 권한과 ./ 실행",1],["값 넘기기 $1·$2와 개수 $#",2],["주석 #과 set -e",4],["따옴표로 이름 지키기",6]],
    steps:[
      {n:"첫 줄 #!",k:"개념",h:"명령을 종이에 적어 맡겨요",
       b:`<p>매일 아침 같은 명령을 치는 대신 파일에 적어 두는 게 <b>셸 스크립트</b>예요. 맨 첫 줄 <b>#!/bin/bash</b>는 “이 파일은 bash가 읽어 줘”라는 안내표예요.</p>`,
       r:`이 첫 줄을 셔뱅(shebang)이라고 해요. 파이썬 파일이면 #!/usr/bin/env python3처럼 다른 프로그램을 적어요.`,
       hud:()=>[["첫 줄","#!/bin/bash",1],["읽는 프로그램","bash",0]],
       scene:()=>{
         const c=part("terminal4Card","sc",-210,0,{head:"open.sh",badge:"#!",rows:[{t:"#!/bin/bash",st:"sun"},{t:"echo 문 열기",st:"ok"},{t:"ls menu.txt",st:"ok"}]}),
               h=part("hub","sh",10,0,{m:"acc",icon:"gear"}), s=part("server","pc",220,0,{m:"navy"});
         return {B:[c,h,s],L:[under(c,"스크립트 파일"),above(h,"bash가 읽어요",{tone:"sun"}),under(s,"빵집 컴퓨터")],W:[{...link(c,h),flow:go2(1.4,"sun")},{...link(h,s),flow:go2(1.4,"green")}]};
       }},
      lab({n:"실행 권한",h:"x를 켜고 ./로 실행해요",
       b:`<p>새 파일은 실행 권한이 꺼져 있어요. <b>chmod +x</b>로 켠 뒤, 지금 폴더라는 뜻의 <b>./</b>를 붙여 불러요.</p>`,
       goal:"hello.sh에 실행 권한을 주고 ./hello.sh로 실행해요.",
       yes:"권한을 켜니 바로 실행됐어요. ./ 없이 이름만 치면 PATH에서만 찾아요.",
       chips:["./hello.sh","chmod +x hello.sh","ls -l hello.sh"],
       ok:S=>S.sh.hist.at(-1)?.trim()==="./hello.sh"&&out(S).includes("영업 시작"),
       hud:S=>{ const x=!!((S.sh.get(HOME+"/hello.sh")?.mode||0)&0o100); return [["hello.sh",x?"실행 가능 (+x)":"막힘 (-x)",x?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const x=!!((S.sh.get(HOME+"/hello.sh")?.mode||0)&0o100), ran=S.ok;
         const c=part("terminal4Card","sc",-210,0,{head:"hello.sh",rows:lineRows(S,HOME+"/hello.sh",["#!/bin/bash","echo 영업 시작!"])}),
               g=part("safe","lk",10,0,{icon:x?"check":"lock",m:x?"green":"bad"}),
               m=part("monitor","mon",220,0,{st:ran?"ok":S.sh.last?.err?"bad":"off",text:ran?"영업 시작!":S.sh.last?.err?"막힘":"대기",fs:15});
         return {B:[c,g,m],L:[under(c,"hello.sh"),above(g,x?"실행 가능 (+x)":"권한 없음",{tone:x?"ok":"bad"}),under(m,"실행 화면")],W:[link(c,g),{...link(g,m),tone:x?"road":"cut",flow:ran?go2(1.3,"green"):null}]};
       }}),
      lab({n:"$1과 $2",h:"실행할 때 값을 넘겨줘요",
       b:`<p>스크립트 뒤에 적은 낱말은 차례로 <b>$1</b>, <b>$2</b>에 담겨요. 파일은 그대로 두고 값만 바꿔 여러 번 써요.</p>`,
       goal:"./greet.sh 뒤에 이름과 빵을 넣어 불러요.",
       yes:"넘겨준 값이 $1과 $2 자리에 쏙 들어갔어요.",
       chips:["cat greet.sh","./greet.sh 미나 소금빵","./greet.sh 하준 크림빵"],
       ok:S=>S.sh.last?.scripts?.some(x=>x.name.includes("greet.sh")&&x.args.length>=2)&&out(S).includes("준비됐어요"),
       scene:S=>{
         const a=S.sh.last?.scripts?.at(-1)?.args||[];
         const p1=part("pack","a1",-250,-85,{w:84,d:44,h:34,m:"sun",text:cut(a[0]||"$1",8),fs:14}),
               p2b=part("pack","a2",-250,85,{w:84,d:44,h:34,m:"acc",text:cut(a[1]||"$2",8),fs:14}),
               c=part("terminal4Card","sc",0,0,{head:"greet.sh",rows:lineRows(S,HOME+"/greet.sh",["#!/bin/bash","echo $1 $2"])}),
               m=part("monitor","mon",240,0,{st:a.length>=2?"ok":"off",text:a.length>=2?cut(a[0]+" "+a[1],10):"대기",fs:14});
         return {B:[p1,p2b,c,m],L:[above(p1,"$1 자리",{tone:"sun"}),under(p2b,"$2 자리"),under(c,"greet.sh"),above(m,a.length>=2?"인사 완료":"값 기다림",{tone:a.length>=2?"ok":"mute"})],W:[{...link(p1,c,{at:-135}),flow:a[0]?go2(1.4,"sun",1):null},{...link(p2b,c,{at:-135}),flow:a[1]?go2(1.4,"acc",1):null},{...link(c,m),flow:a.length>=2?go2(1.3,"green"):null}]};
       }}),
      lab({n:"개수 $#",h:"몇 개 받았는지 $#로 세요",
       b:`<p><b>$#</b>은 넘겨받은 값이 몇 개인지 숫자로 알려 줘요. 아무것도 안 넘기면 0이 돼요.</p>`,
       goal:"./count.sh에 빵 3개를 넘겨 3개가 나오게 해요.",
       yes:"$#이 3을 알려 줬어요. 값이 모자란지 검사할 때 자주 써요.",
       chips:["cat count.sh","./count.sh","./count.sh 식빵","./count.sh 식빵 크림빵 소금빵"],
       ok:S=>out(S).includes("받은 빵: 3개"),
       hud:S=>{ const n=S.sh.last?.scripts?.at(-1)?.args?.length??0; return [["받은 개수 ($#)",n+"개",1],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const a=S.sh.last?.scripts?.at(-1)?.args||[], n=a.length;
         const ps=seq(Math.min(4,Math.max(1,n)),i=>part("pack","p"+i,-240,(i-(Math.min(4,Math.max(1,n))-1)/2)*66,{w:76,d:40,h:30,m:n?"sun":"off",text:n?cut(a[i],7):"없음",fs:13}));
         const c=part("terminal4Card","sc",0,0,{head:"count.sh",rows:lineRows(S,HOME+"/count.sh",["#!/bin/bash","echo $#개"])}),
               b=part("bar","cnt",230,0,{w:76,d:64,h:Math.max(10,n*44),m:n===3?"green":"acc",grow:1});
         return {B:[...ps,c,b],L:[under(c,"count.sh"),above(b,`# = ${n}개`,{tone:n===3?"ok":"sun"})],W:[link(ps[0],c,{at:-130}),{...link(c,b),flow:n?go2(1.4,"sun"):null}],V:[[230,0,150]]};
       }}),
      lab({n:"설명 달기",h:"# 뒤에는 셸이 건너뛰어요",
       b:`<p><b>#</b>으로 시작하는 줄은 사람을 위한 메모(<b>주석</b>)예요. 셸은 이 줄을 건너뛰고 나머지만 실행해요.</p>`,
       goal:"./note.sh를 실행해 # 줄이 건너뛰어지는지 확인해요.",
       yes:"5줄 가운데 #으로 시작한 3줄은 건너뛰고 2줄만 돌았어요.",
       chips:["cat note.sh","./note.sh","bash -x note.sh"],
       ok:S=>did(S,/note\.sh/)&&out(S).includes("빵 굽기 시작"),
       scene:S=>{
         const ran=did(S,/note\.sh/)&&!S.sh.last?.err;
         const c=part("terminal4Card","sc",-150,0,{head:"note.sh",rows:lineRows(S,HOME+"/note.sh",["#!/bin/bash","# 메모","echo 좋은 아침!"])}),
               m=part("monitor","mon",170,0,{st:ran?"ok":"off",text:ran?"2줄만 실행":"대기",fs:16});
         return {B:[c,m],L:[under(c,"흐린 줄 = # 주석"),above(m,ran?"메모는 건너뜀":"실행해 봐요",{tone:ran?"ok":"mute"})],W:[{...link(c,m),flow:ran?go2(1.4,"green"):null}]};
       }}),
      lab({n:"set -e",h:"실패하면 그 자리에서 멈춰요",
       b:`<p>기본 셸은 중간에 실패해도 <b>다음 줄을 그냥 실행해요.</b> 맨 위에 <b>set -e</b>를 적으면 실패하는 순간 바로 멈춰요.</p>`,
       goal:"./backup.sh와 ./safe.sh를 둘 다 실행해 차이를 봐요.",
       yes:"safe.sh는 복사가 실패하자 바로 멈춰서 위험한 다음 줄을 막았어요.",
       chips:["./backup.sh","./safe.sh","cat safe.sh"],
       ok:S=>did(S,/backup\.sh/)&&did(S,/safe\.sh/),
       hud:S=>{ const nm=S.sh.last?.scripts?.at(-1)?.name||""; return [["방금 실행",nm||"없음",0],["끝 번호 ($?)",String(S.sh.code),S.sh.code?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const nm=S.sh.last?.scripts?.at(-1)?.name||"", isSafe=nm.includes("safe"), isBad=nm.includes("backup");
         const path=isSafe?HOME+"/safe.sh":HOME+"/backup.sh";
         const c=part("terminal4Card","sc",-210,0,{head:isSafe?"safe.sh":"backup.sh",badge:isSafe?"-e":"",rows:lineRows(S,path,["#!/bin/bash","cp secret...","echo 이제 지워요"])}),
               br=part("breaker","bk",10,0,{open:isSafe?1:0}),
               sv=part("server","sv",220,0,{m:isBad?"bad":"navy",st:isBad?"bad":isSafe?"ok":"off"});
         return {B:[c,br,sv],L:[under(c,isSafe?"set -e 켜짐":"set -e 없음"),above(br,isSafe?"오류에 바로 차단!":"그냥 통과",{tone:isSafe?"ok":isBad?"bad":"mute"}),above(sv,isBad?"지우기까지 실행됨!":isSafe?"안전하게 지킴":"대기",{tone:isBad?"bad":isSafe?"ok":"mute"})],W:[link(c,br),{...link(br,sv),tone:isSafe?"cut":"road",flow:isBad?go2(1.1,"bad"):null}]};
       }}),
      lab({n:"따옴표 습관",h:"칸이 있는 이름은 따옴표로 감싸요",
       b:`<p>이름에 칸이 있으면 <b>$1</b>이 두 조각으로 쪼개져요. 변수는 늘 <b>"$1"</b>처럼 큰따옴표로 감싸요.</p>`,
       goal:"./bad.sh로 깨지는 걸 보고 ./good.sh로 무사히 읽어요.",
       yes:"\"$1\"로 감싸면 띄어쓰기가 있는 이름도 한 덩어리로 지켜요.",
       chips:['./bad.sh "sweet bread.txt"','./good.sh "sweet bread.txt"',"cat good.sh"],
       ok:S=>did(S,/bad\.sh/)&&out(S).includes("달콤한 소금빵"),
       scene:S=>{
         const nm=S.sh.last?.scripts?.at(-1)?.name||"", bad=nm.includes("bad"), good=nm.includes("good");
         const c=part("terminal4Card","sc",-210,0,{head:bad?"bad.sh":"good.sh",rows:lineRows(S,HOME+(bad?"/bad.sh":"/good.sh"),["#!/bin/bash",'cat "$1"'])});
         const mid=bad?[part("pack","k1",10,-65,{w:92,d:44,h:32,m:"bad",text:"sweet",fs:14}),part("pack","k2",10,65,{w:104,d:44,h:32,m:"bad",text:"bread.txt",fs:13})]:[part("pack","k1",10,0,{w:136,d:50,h:38,m:good?"green":"sun",text:"sweet bread.txt",fs:12})];
         const m=part("monitor","mon",235,0,{st:good?"ok":bad?"bad":"off",text:good?"읽기 성공":bad?"못 찾음":"대기",fs:14});
         return {B:[c,...mid,m],L:[above(c,bad?"cat $1":"cat \"$1\""),under(mid.at(-1),bad?"두 조각으로 갈라짐":"한 파일로 유지",{tone:bad?"bad":good?"ok":"sun"}),above(m,"cat 결과",{tone:good?"ok":bad?"bad":"mute"})],W:[...mid.map(k=>link(c,k,{at:-100})),...mid.map(k=>({...link(k,m,{at:125}),tone:bad?"cut":"road",flow:good?go2(1.3,"green"):null}))]};
       }})
    ]
  });

  /* ═════════ 2. 조건 따라 다르게 (IFTEST) ═════════ */
  const W_IF=()=>D({home:D({me:D({
    "menu.txt":F("소금빵 2000원\n크림빵 2500원\n"),
    recipes:D({"bread.txt":F("밀가루 500g\n")}),
    "kind.sh":F('#!/bin/bash\nif [ -f "$1" ]; then\n  echo "$1: 파일이에요"\nelif [ -d "$1" ]; then\n  echo "$1: 폴더예요"\nelse\n  echo "$1: 없어요"\nfi\n',0o755),
    "oven.sh":F('#!/bin/bash\nif [ "$1" -gt 200 ]; then\n  echo "너무 뜨거워요! ($1도)"\nelif [ "$1" -lt 150 ]; then\n  echo "아직 덜 데워졌어요 ($1도)"\nelse\n  echo "굽기 딱 좋아요! ($1도)"\nfi\n',0o755),
    "bake.sh":F('#!/bin/bash\nif [ "$1" = "소금빵" ]; then\n  echo "소금빵: 12분 구워요"\nelse\n  echo "$1: 기본 15분 구워요"\nfi\n',0o755),
    "price.sh":F('#!/bin/bash\ncase "$1" in\n  소금빵) echo "2000원" ;;\n  크림빵|단팥빵) echo "2500원" ;;\n  식빵) echo "4000원" ;;\n  *) echo "메뉴에 없는 빵이에요" ;;\nesac\n',0o755),
    "open.sh":F('#!/bin/bash\nif [ "$#" -lt 1 ]; then\n  echo "쓰는 법: ./open.sh 빵이름"\n  exit 1\nfi\necho "$1 진열 완료!"\n',0o755),
    "need.sh":F('#!/bin/bash\nif [ ! -f "backup.txt" ]; then\n  echo "backup.txt가 없어 새로 만들어요"\n  echo "초기 백업" > backup.txt\nelse\n  echo "이미 backup.txt가 있어요"\nfi\n',0o755)
  })})});
  const IFTEST=makeLabLesson({
    id:"iftest",title:"조건 따라 다르게",sub:"파일이 있는지, 숫자가 큰지 따져서 갈래를 나눠요.",world:W_IF,
    key:"if elif else fi [ ] -f -d -gt -lt = case esac exit !",
    goals:[["if와 [ ] 모양 익히기",0],["파일(-f)·폴더(-d) 확인하기",1],["숫자(-gt·-lt)와 글자(=) 견주기",2],["case로 여러 갈래 나누기",4],["잘못된 입력 막기와 ! 뒤집기",5]],
    steps:[
      {n:"if와 [ ]",k:"개념",h:"조건이 맞을 때만 실행해요",
       b:`<p>비가 오면 우산을 챙기듯, <b>if [ 조건 ]; then … fi</b>로 갈림길을 만들어요. <b>[</b>와 <b>]</b> 안팎은 꼭 한 칸씩 띄워야 해요.</p>`,
       r:`셸은 끝 번호가 0이면 참, 0이 아니면 거짓으로 봐요. if는 거꾸로 쓴 fi로 닫아요.`,
       hud:()=>[["참 (성공)","0",1],["거짓 (실패)","1 이상",0]],
       scene:()=>{
         const c=part("terminal4Card","sc",-220,0,{head:"check.sh",rows:[{t:"if [ 조건 ]; then",st:"sun"},{t:"  echo 참",st:"ok"},{t:"else",st:"dim"},{t:"  echo 거짓",st:"dim"},{t:"fi",st:"sun"}]}),
               g=part("terminal4Gate","gt",0,0,{branch:0,label:"[ ]"}),
               y=part("pack","yes",220,-90,{w:102,d:48,h:38,m:"green",text:"then 실행",fs:14}),
               n=part("pack","no",220,90,{w:102,d:48,h:38,m:"off",text:"else 건너뜀",fs:13});
         return {B:[c,g,y,n],L:[under(c,"if 조건문"),above(g,"조건 검사",{tone:"sun"}),above(y,"참(0)",{tone:"ok"}),under(n,"거짓(1)")],W:[{...link(c,g),flow:go2(1.4,"sun")},{...link(g,y,{at:110}),flow:go2(1.4,"green")},{...link(g,n,{at:110}),tone:"mute"}]};
       }},
      lab({n:"파일·폴더",h:"-f는 파일, -d는 폴더인지 봐요",
       b:`<p><b>-f</b>는 파일인지, <b>-d</b>는 폴더인지 물어요. 둘 다 아니면 <b>else</b>로 빠져요.</p>`,
       goal:"./kind.sh에 menu.txt와 recipes를 넣어 두 갈래를 봐요.",
       yes:"파일이면 -f, 폴더면 -d 갈래로 정확히 나뉘었어요.",
       chips:["./kind.sh menu.txt","./kind.sh recipes","./kind.sh ghost.txt","cat kind.sh"],
       ok:S=>saw(S,/파일이에요/)&&saw(S,/폴더예요/),
       scene:S=>{
         const o=out(S), br=o.includes("파일")?0:o.includes("폴더")?1:o.includes("없어요")?2:-1;
         const c=part("terminal4Card","sc",-220,0,{head:"kind.sh",rows:lineRows(S,HOME+"/kind.sh",["if [ -f $1 ]","elif [ -d $1 ]","else 없어요"])}),
               g=part("terminal4Gate","gt",0,0,{branch:br,label:"-f / -d"}),
               b0=part("doc","d0",225,-125,{w:52,d:22,h:58,m:br===0?"green":"white"}),
               b1=part("drawers","d1",225,0,{w:68,d:44,h:58,r:2,c:2,m:br===1?"sun":"card"}),
               b2=part("pack","d2",225,125,{w:68,d:44,h:34,m:br===2?"bad":"off",text:"없음",fs:14});
         return {B:[c,g,b0,b1,b2],L:[under(c,"kind.sh"),above(b0,"-f 파일",{tone:br===0?"ok":"mute"}),above(b1,"-d 폴더",{tone:br===1?"sun":"mute"}),under(b2,"else 없음",{tone:br===2?"bad":"mute"})],W:[link(c,g),...[b0,b1,b2].map((b,i)=>({...link(g,b,{at:115}),flow:br===i?go2(1.2,i===2?"bad":"green"):null}))]};
       }}),
      lab({n:"숫자 견주기",h:"숫자는 -gt, -lt로 견줘요",
       b:`<p>셸에서 &gt;는 파일에 저장하는 기호예요. 그래서 숫자를 견줄 때는 <b>-gt</b>(크다), <b>-lt</b>(작다), <b>-eq</b>(같다)를 써요.</p>`,
       goal:"온도를 바꿔 넣어 ‘너무 뜨거워요’와 ‘딱 좋아요’를 모두 봐요.",
       yes:"숫자 비교는 -gt, -lt를 써야 셸이 헷갈리지 않아요.",
       chips:["./oven.sh 220","./oven.sh 180","./oven.sh 120","cat oven.sh"],
       ok:S=>saw(S,/뜨거워요/)&&saw(S,/딱 좋아요/),
       scene:S=>{
         const v=parseInt(S.sh.last?.scripts?.at(-1)?.args?.[0]||"180",10)||180;
         const br=v>200?0:v<150?2:1;
         const b=part("bar","tmp",-220,0,{w:64,d:64,h:Math.max(20,Math.min(180,v*.7)),m:br===0?"bad":br===1?"green":"acc",grow:1}),
               g=part("terminal4Gate","gt",0,0,{branch:br,label:"-gt/-lt",st:br===0?"bad":"ok"}),
               s=part("server","ov",220,0,{m:br===0?"bad":br===1?"green":"navy",st:br===0?"bad":br===1?"ok":"off"});
         return {B:[b,g,s],L:[above(b,v+"도",{tone:br===0?"bad":"sun"}),under(g,"기준 150~200도"),above(s,br===0?"너무 뜨거워요":br===1?"굽기 딱 좋아요":"덜 데워졌어요",{tone:br===0?"bad":br===1?"ok":"mute"})],W:[link(b,g),{...link(g,s),flow:go2(1.3,br===0?"bad":"green")}],V:[[-220,0,185]]};
       }}),
      lab({n:"글자 비교",h:"글자가 같은지는 =로 봐요",
       b:`<p>글자가 똑같은지는 <b>=</b>, 다른지는 <b>!=</b>로 따져요. <b>=</b> 앞뒤는 꼭 띄워 써야 비교가 돼요.</p>`,
       goal:"./bake.sh에 소금빵과 다른 빵을 둘 다 넣어 견줘요.",
       yes:"소금빵일 때만 12분, 나머지 빵은 15분 갈래로 갔어요.",
       chips:["./bake.sh 소금빵","./bake.sh 식빵","cat bake.sh"],
       ok:S=>saw(S,/12분/)&&saw(S,/15분/),
       scene:S=>{
         const arg=S.sh.last?.scripts?.at(-1)?.args?.[0]||"";
         const hit=arg==="소금빵", ran=!!arg;
         const p=part("pack","in",-220,0,{w:92,d:48,h:36,m:ran?"sun":"off",text:cut(arg||"빵 이름",7),fs:14}),
               g=part("terminal4Gate","gt",0,0,{branch:ran?(hit?0:2):-1,label:"= 소금빵"}),
               k1=part("clock","c1",220,-95,{t:12/60,w:68,d:68,h:78}),
               k2=part("clock","c2",220,95,{t:15/60,w:68,d:68,h:78});
         return {B:[p,g,k1,k2],L:[under(p,"$1 값"),above(k1,"12분 (참)",{tone:ran&&hit?"ok":"mute"}),under(k2,"15분 (거짓)",{tone:ran&&!hit?"sun":"mute"})],W:[link(p,g),{...link(g,k1,{at:110}),flow:ran&&hit?go2(1.2,"green"):null},{...link(g,k2,{at:110}),flow:ran&&!hit?go2(1.2,"sun"):null}]};
       }}),
      lab({n:"case 갈래",h:"갈래가 많으면 case가 깔끔해요",
       b:`<p><b>case</b>는 값에 맞는 칸으로 바로 가요. <b>|</b>로 여러 값을 묶고, <b>*)</b>는 나머지 모두예요. <b>esac</b>로 닫아요.</p>`,
       goal:"./price.sh에 있는 빵과 없는 빵을 넣어 갈래를 확인해요.",
       yes:"메뉴에 있으면 값을, 없으면 *) 갈래로 안내를 돌려줬어요.",
       chips:["./price.sh 소금빵","./price.sh 크림빵","./price.sh 피자","cat price.sh"],
       ok:S=>saw(S,/원/)&&saw(S,/없는 빵/),
       scene:S=>{
         const arg=S.sh.last?.scripts?.at(-1)?.args?.[0]||"";
         const idx=arg==="소금빵"?0:(arg==="크림빵"||arg==="단팥빵")?1:arg==="식빵"?2:arg?3:-1;
         const g=part("terminal4Gate","gt",-180,0,{branch:idx<0?-1:Math.min(2,idx),label:"case"});
         const items=[["소금빵","2000원"],["크림|단팥","2500원"],["식빵","4000원"],["* 나머지","없어요"]];
         const ps=items.map(([k,v],i)=>part("pack","cs"+i,140,(i-1.5)*95,{w:118,d:44,h:34,m:idx===i?(i===3?"bad":"green"):"card",text:`${k} ${v}`,fs:12}));
         return {B:[g,...ps],L:[above(g,arg?`$1 = ${cut(arg,8)}`:"case 분기",{tone:"sun"})],W:ps.map((p,i)=>({...link(g,p,{at:-30}),flow:idx===i?go2(1.1,i===3?"bad":"green"):null})),V:[[140,-170,0],[140,170,0]]};
       }}),
      lab({n:"입력 막기",h:"잘못 넣은 값은 입구에서 막아요",
       b:`<p>값이 비어 있으면 뒷줄이 망가져요. 맨 앞에서 <b>$#</b>을 확인하고 <b>exit 1</b>로 끝내면 안전해요.</p>`,
       goal:"값 없이 불러 안내를 보고, 빵 이름을 넣어 실행해요.",
       yes:"값이 없을 땐 exit 1로 끝내고, 값이 있을 땐 0으로 성공했어요.",
       chips:["./open.sh","echo $?","./open.sh 바게트","echo $?"],
       ok:S=>saw(S,/쓰는 법/)&&saw(S,/진열 완료/),
       scene:S=>{
         const good=out(S).includes("진열 완료"), blocked=out(S).includes("쓰는 법");
         const c=part("terminal4Card","sc",-215,0,{head:"open.sh",rows:lineRows(S,HOME+"/open.sh",["if [ $# -lt 1 ]","  exit 1","echo 진열 완료"])}),
               br=part("breaker","bk",10,0,{open:blocked?1:0}),
               sv=part("server","sv",220,0,{m:good?"green":"navy",st:good?"ok":"off"});
         return {B:[c,br,sv],L:[under(c,"open.sh"),above(br,blocked?"exit 1 (막음)":good?"통과 (exit 0)":"입구 검사",{tone:blocked?"bad":good?"ok":"mute"}),under(sv,"진열 작업")],W:[link(c,br),{...link(br,sv),tone:blocked?"cut":"road",flow:good?go2(1.2,"green"):null}]};
       }}),
      lab({n:"! 뒤집기",h:"느낌표 !는 조건을 거꾸로 뒤집어요",
       b:`<p>조건 앞에 <b>!</b>를 붙이면 참과 거짓이 뒤바뀌어요. <b>[ ! -f 파일 ]</b>은 ‘파일이 없으면’이라는 뜻이에요.</p>`,
       goal:"./need.sh를 두 번 실행해 처음과 두 번째 결과를 견줘요.",
       yes:"처음엔 파일이 없어 새로 만들고, 두 번째엔 이미 있어 건너뛰었어요.",
       chips:["./need.sh","ls","cat need.sh"],
       ok:S=>saw(S,/새로 만들어요/)&&saw(S,/이미 backup\.txt/),
       scene:S=>{
         const has=!!S.sh.get(HOME+"/backup.txt");
         const c=part("terminal4Card","sc",-215,0,{head:"need.sh",rows:lineRows(S,HOME+"/need.sh",["if [ ! -f backup ]","  새로 만들기","else 이미 있음"])}),
               g=part("terminal4Gate","gt",5,0,{inv:1,branch:has?2:0}),
               d=part("doc","bk",220,0,{w:58,d:24,h:68,m:has?"green":"off"});
         return {B:[c,g,d],L:[under(c,"! -f 조건"),above(g,has?"있음 → 거짓":"없음 → 참",{tone:has?"mute":"sun"}),under(d,has?"backup.txt 있음":"아직 없음",{tone:has?"ok":"mute"})],W:[link(c,g),{...link(g,d),flow:has?null:go2(1.3,"sun")}]};
       }})
    ]
  });

  /* ═════════ 3. 되풀이로 한꺼번에 (LOOPS) ═════════ */
  const W_LOOPS_BASE=()=>{
    const photos={};
    for(let i=1;i<=100;i++) photos[`photo_${String(i).padStart(3,"0")}.jpg`]=F("빵 사진\n");
    return D({home:D({me:D({
      "bread.txt":F("식빵\n"),"cake.txt":F("딸기 케이크\n"),"tart.txt":F("복숭아 타르트\n"),
      "tag.sh":F('#!/bin/bash\nfor f in *.txt; do\n  echo "확인: $f"\ndone\n',0o755),
      "box.sh":F('#!/bin/bash\nfor i in $(seq 1 "$1"); do\n  echo "${i}번 빵 상자 포장"\ndone\n',0o755),
      "orders.txt":F("크림빵 3\n소금빵 5\n식빵 2\n"),
      "read.sh":F('#!/bin/bash\nwhile read bread cnt; do\n  echo "$bread ${cnt}개 굽기"\ndone < orders.txt\n',0o755),
      photos:D(photos),
      "dry.sh":F('#!/bin/bash\nfor f in photos/*.jpg; do\n  echo mv "$f" "${f%.jpg}.bak"\ndone\n',0o755),
      "apply.sh":F('#!/bin/bash\nfor f in photos/*.jpg; do\n  mv "$f" "${f%.jpg}.bak"\ndone\necho "100개 이름 바꾸기 끝!"\n',0o755),
      "draft1.tmp":F("초안 1\n메모\n"),"draft2.tmp":F("초안 2\n"),"draft3.tmp":F("초안 3\n메모\n더 적기\n"),
      "sales.txt":F("크림빵 2500\n소금빵 2000\n크림빵 2500\n식빵 4000\n소금빵 2000\n"),
      "sum.sh":F('#!/bin/bash\nn=0\ntotal=0\nwhile read name price; do\n  n=$((n + 1))\n  total=$((total + price))\ndone < sales.txt\necho "처리: ${n}건, 합계: ${total}원"\n',0o755),
      "bake.sh":F('#!/bin/bash\nbake() {\n  echo "[굽기] $1 오븐에 넣기"\n  echo "[완료] $1 꺼내기"\n}\nbake 소금빵\nbake 크림빵\n',0o755)
    })})});
  };
  const LOOPS=makeLabLesson({
    id:"loops",title:"되풀이로 한꺼번에",sub:"파일 100개도 되풀이와 함수로 한 번에 처리해요.",world:W_LOOPS_BASE,
    key:"for seq while read echo 미리보기 xargs 개수 계산 함수",
    goals:[["파일마다 돌리는 for",0],["숫자 seq와 while read",1],["echo로 먼저 확인하기",3],["xargs와 개수 세기",4],["묶음을 함수로 만들기",6]],
    steps:[
      lab({n:"for 파일",h:"파일마다 같은 일을 되풀이해요",
       b:`<p><b>for f in *.txt; do … done</b>은 맞는 파일을 하나씩 꺼내 같은 일을 되풀이해요.</p>`,
       goal:"./tag.sh를 실행해 .txt 파일들을 한꺼번에 확인해요.",
       yes:"*.txt에 걸린 파일들이 차례로 f에 들어가 처리됐어요.",
       chips:["ls *.txt","cat tag.sh","./tag.sh"],
       ok:S=>out(S).includes("확인: bread.txt")&&out(S).includes("확인: tart.txt"),
       scene:S=>{
         const ran=S.ok, belt=part("belt","bl",-80,30,{w:270,d:56,h:30});
         const ds=["bread","cake","tart"].map((t,i)=>part("doc","d"+i,-175+i*85,30,{z:30,w:36,d:16,h:42,m:ran?"sun":"white",delay:i*70}));
         const c=part("terminal4Card","sc",195,0,{head:"tag.sh",rows:lineRows(S,HOME+"/tag.sh",["for f in *.txt; do","  echo 확인: $f","done"])});
         return {B:[belt,...ds,c],L:[under(belt,"*.txt 차례로 전달"),under(c,"for 되풀이")],W:[{...link(belt,c),flow:ran?go2(1.1,"sun",3):null}]};
       }}),
      lab({n:"숫자 seq",h:"정해진 횟수만큼 숫자로 돌려요",
       b:`<p><b>seq 1 4</b>는 1부터 4까지 숫자를 만들어요. <b>$( )</b>로 감싸 for에 넣으면 원하는 횟수만큼 돌려요.</p>`,
       goal:"seq 1 4를 쳐 보고 ./box.sh 4로 상자 4개를 포장해요.",
       yes:"$(seq 1 4) 자리에 1 2 3 4가 펼쳐져 4번 돌았어요.",
       chips:["seq 1 4","./box.sh 4","cat box.sh"],
       ok:S=>out(S).includes("4번 빵 상자 포장"),
       scene:S=>{
         const n=Math.min(6,Math.max(1,parseInt(S.sh.last?.scripts?.at(-1)?.args?.[0]||"1",10)||1));
         const ran=out(S).includes("상자 포장");
         const c=part("terminal4Card","sc",-210,0,{head:"box.sh",rows:lineRows(S,HOME+"/box.sh",["for i in $(seq 1 $1)","  echo 포장","done"])});
         const ps=seq(ran?n:1,i=>part("pack","bx"+i,40+(i%3)*90,-50+Math.floor(i/3)*95,{w:64,d:48,h:38,m:ran?"sun":"off",text:ran?`${i+1}번`:"대기",fs:15,delay:i*50}));
         return {B:[c,...ps],L:[under(c,"seq 1 "+n),above(ps[0],ran?`${n}개 포장 완료`:"실행해 봐요",{tone:ran?"ok":"mute"})],W:[{...link(c,ps[0],{at:-80}),flow:ran?go2(1.2,"sun",2):null}]};
       }}),
      lab({n:"while read",h:"파일을 한 줄씩 꺼내 읽어요",
       b:`<p><b>while read</b>는 파일을 <b>한 줄씩</b> 읽어 변수에 나눠 담아요. 끝에 <b>&lt; 파일</b>로 읽을 파일을 연결해요.</p>`,
       goal:"./read.sh로 orders.txt를 한 줄씩 읽어 처리해요.",
       yes:"한 줄의 빵 이름과 개수가 bread, cnt에 차례로 들어갔어요.",
       chips:["cat orders.txt","cat read.sh","./read.sh"],
       ok:S=>out(S).includes("크림빵 3개")&&out(S).includes("식빵 2개"),
       scene:S=>{
         const ran=S.ok;
         const d=part("doc","ord",-235,0,{w:62,d:24,h:76,m:"white"}),
               c=part("terminal4Card","sc",-20,0,{head:"read.sh",rows:lineRows(S,HOME+"/read.sh",["while read bread cnt","  echo $bread $cnt","done < orders.txt"])});
         const ps=[["크림빵 3","sun"],["소금빵 5","acc"],["식빵 2","green"]].map(([t,m],i)=>part("pack","o"+i,220,(i-1)*92,{w:98,d:44,h:32,m:ran?m:"off",text:t,fs:13,delay:i*60}));
         return {B:[d,c,...ps],L:[under(d,"orders.txt"),under(c,"한 줄씩 읽기")],W:[{...link(d,c),flow:ran?go2(1.3,"sun"):null},...ps.map(p=>({...link(c,p,{at:110}),flow:ran?go2(1.3,"green",1):null}))]};
       }}),
      lab({n:"echo 미리보기",h:"바꾸기 전에 echo로 먼저 봐요",
       b:`<p>photos 폴더에 사진이 <b>100개</b> 있어요. <b>mv</b> 앞에 <b>echo</b>를 붙여 먼저 확인한 뒤 진짜로 바꿔요.</p>`,
       goal:"./dry.sh로 미리 본 뒤 ./apply.sh로 100개 이름을 바꿔요.",
       yes:"echo로 실수가 없는지 확인하고 100개를 한 번에 바꿨어요.",
       chips:["./dry.sh | head -n 4","./apply.sh","ls photos/*.bak | wc -l"],
       ok:S=>did(S,/dry\.sh/)&&!!S.sh.get(HOME+"/photos/photo_100.bak"),
       hud:S=>{ const dir=S.sh.get(HOME+"/photos"), bak=dir?Object.keys(dir.kids).filter(k=>k.endsWith(".bak")).length:0; return [["미리보기",did(S,/dry\.sh/)?"확인함":"아직",did(S,/dry\.sh/)?1:0],["바뀐 파일",`${bak} / 100개`,bak?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const dir=S.sh.get(HOME+"/photos"), bak=dir?Object.keys(dir.kids).filter(k=>k.endsWith(".bak")).length:0, dry=did(S,/dry\.sh/);
         const dr=part("drawers","ph",-220,0,{w:116,d:60,h:104,m:bak?"green":"card",open:dry&&!bak?1:-1}),
               c=part("terminal4Card","sc",10,0,{head:bak?"apply.sh":"dry.sh",rows:lineRows(S,HOME+(bak?"/apply.sh":"/dry.sh"),["for f in photos/*","  echo mv $f ...","done"])}),
               m=part("monitor","mon",235,0,{st:bak?"ok":dry?"busy":"off",text:bak?"100개 완료":dry?"미리보기 안전":"대기",fs:14});
         return {B:[dr,c,m],L:[under(dr,bak?".bak 100개":".jpg 100개"),above(c,bak?"진짜 실행":"echo 미리보기",{tone:bak?"ok":"sun"}),under(m,"결과")],W:[{...link(dr,c),flow:dry||bak?go2(1.2,"sun"):null},{...link(c,m),flow:bak?go2(1.1,"green",3):dry?go2(1.6,"sun",1):null}]};
       }}),
      lab({n:"xargs 넘기기",h:"찾은 목록을 다음 명령에 붙여요",
       b:`<p>find가 찾은 파일 이름들을 <b>wc</b>나 <b>rm</b> 뒤에 이어 붙일 때 <b>xargs</b>를 써요.</p>`,
       goal:"find와 xargs를 이어 .tmp 파일들의 줄 수를 세어요.",
       yes:"찾은 3개 파일 이름이 wc -l 뒤에 자동으로 붙어 합계까지 나왔어요.",
       chips:['find . -name "*.tmp"','find . -name "*.tmp" | xargs wc -l','find . -name "*.tmp" | xargs echo'],
       ok:S=>S.sh.ran.includes("xargs")&&/total/.test(out(S)),
       scene:S=>{
         const ran=S.ok;
         const h=part("hub","fn",-230,0,{m:"acc",icon:"search"}),
               b=part("belt","xa",0,0,{w:190,d:54,h:30}),
               s=part("server","wc",230,0,{m:ran?"green":"navy",st:ran?"ok":"off"});
         const ds=[0,1,2].map(i=>part("doc","t"+i,-55+i*55,0,{z:30,w:32,d:14,h:36,m:ran?"sun":"white"}));
         return {B:[h,b,...ds,s],L:[above(h,"find *.tmp"),under(b,"xargs로 뒤에 붙이기",{tone:"sun"}),above(s,ran?"wc -l 합계 6줄":"wc -l",{tone:ran?"ok":"mute"})],W:[{...link(h,b),flow:ran?go2(1.2,"sun"):null},{...link(b,s),flow:ran?go2(1.2,"green"):null}]};
       }}),
      lab({n:"개수 세기",h:"돌 때마다 숫자를 더해 세어요",legend:SIM,
       b:`<p>되풀이 안에서 <b>$((n + 1))</b>처럼 계산하면 처리한 개수와 합계를 구해요. 시작 전에 0으로 비워 둬요.</p>`,
       goal:"./sum.sh를 돌려 주문 건수와 매출 합계를 계산해요.",
       yes:"5건을 돌며 건수와 합계 13,000원을 정확히 계산했어요.",
       chips:["cat sales.txt","cat sum.sh","./sum.sh"],
       ok:S=>out(S).includes("처리: 5건, 합계: 13000원"),
       hud:S=>[["건수",S.ok?"5건":"–",S.ok?1:0],["합계",S.ok?"13,000원":"–",S.ok?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         const ran=S.ok;
         const c=part("terminal4Card","sc",-200,0,{head:"sum.sh",rows:lineRows(S,HOME+"/sum.sh",["n=0; total=0","n=$((n+1))","total=$((total+p))"])}),
               b1=part("bar","b1",60,0,{w:68,d:60,h:ran?85:10,m:"acc",grow:1}),
               b2=part("bar","b2",220,0,{w:68,d:60,h:ran?155:10,m:"sun",grow:1});
         return {B:[c,b1,b2],L:[under(c,"sum.sh"),above(b1,ran?"5건":"0건"),above(b2,ran?"13,000원":"0원",{tone:"sun"})],W:[{...link(c,b1,{at:-50}),flow:ran?go2(1.3,"sun"):null}],V:[[220,0,170]]};
       }}),
      lab({n:"함수 묶기",h:"자주 쓰는 묶음에 이름을 붙여요",
       b:`<p>비슷한 명령 묶음을 <b>이름() { … }</b>으로 정해 두면 작은 명령처럼 여러 번 부를 수 있어요. 이걸 <b>함수</b>라고 해요.</p>`,
       goal:"./bake.sh를 실행해 bake 함수가 두 번 불리는 걸 봐요.",
       yes:"bake()를 한 번 적어 두고 소금빵과 크림빵에 두 번 불러 썼어요.",
       chips:["cat bake.sh","./bake.sh","bash -x bake.sh"],
       ok:S=>out(S).includes("[완료] 소금빵")&&out(S).includes("[완료] 크림빵"),
       scene:S=>{
         const ran=S.ok;
         const p1=part("pack","a1",-235,-85,{w:86,d:44,h:34,m:"sun",text:"소금빵",fs:14}),
               p2b=part("pack","a2",-235,85,{w:86,d:44,h:34,m:"acc",text:"크림빵",fs:14}),
               fn=part("chip","fn",0,0,{w:104,d:104,m:ran?"green":"sun",icon:"gear"}),
               m=part("monitor","mon",235,0,{st:ran?"ok":"off",text:ran?"2번 실행 완료":"대기",fs:14});
         return {B:[p1,p2b,fn,m],L:[under(p1,"첫째 호출"),under(p2b,"둘째 호출"),above(fn,"bake() 함수",{tone:"sun"}),under(m,"출력 4줄")],W:[{...link(p1,fn,{at:-125}),flow:ran?go2(1.2,"sun",1):null},{...link(p2b,fn,{at:-125}),flow:ran?go2(1.2,"acc",1):null},{...link(fn,m),flow:ran?go2(1.1,"green",2):null}]};
       }})
    ]
  });

  /* ═════════ 4. 정해진 때 저절로 (CRONJOB) ═════════ */
  const CRON_EX=[
    ["0 9 * * *","매일 오전 9시 0분"],
    ["30 18 * * 5","매주 금요일 오후 6시 30분"],
    ["0 0 1 * *","매달 1일 밤 12시 0분"],
    ["*/10 * * * *","10분마다 (0, 10, 20, 30, 40, 50분)"]
  ];
  const CRON_INT=[["*/5 * * * *","5분마다",5],["*/10 * * * *","10분마다",10],["*/15 * * * *","15분마다",15],["*/30 * * * *","30분마다",30]];
  const fmtKT=t=>{ const d=new Date(t); return `${d.getUTCMonth()+1}/${d.getUTCDate()}(${KDAY[d.getUTCDay()]}) ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const fmtHM=t=>{ const d=new Date(t); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const nextCron=(expr,from)=>{ const c=cronParse(expr), r=cronRuns(c,from,60*24*35,1); return r[0]||from; };
  const W_CRON=()=>D({home:D({me:D({
    bin:D({
      "backup.sh":F('#!/bin/bash\necho "백업 완료!"\n',0o755),
      "open.sh":F('#!/bin/bash\necho "빵집 문 열기!"\n',0o755),
      "check.sh":F('#!/bin/bash\necho "$(date +%T) 상태 정상"\n',0o755)
    }),
    "check.log":F("")
  })})});
  const CRONJOB=makeLabLesson({
    id:"cron",title:"정해진 때 저절로",sub:"다섯 칸 시간표로 컴퓨터에게 정기 숙제를 맡겨요.",world:W_CRON,
    key:"cron crontab 분 시 일 월 요일 */15 평일 >> PATH flock",
    extraInit:{cex:0,cint:2,cmin:0,cpath:0,cout:"",cdur:7,clock:0},
    changed:(S,k)=>{ if(k==="cpath") S.cout=S.sh.cronRun(S.cpath?"/home/me/bin/backup.sh":"backup.sh",T0).trim(); },
    extraActs:{
      testCron:S=>{
        const cmd=S.cpath?"/home/me/bin/backup.sh":"backup.sh";
        S.cout=S.sh.cronRun(cmd,T0).trim();
      }
    },
    goals:[["다섯 칸 시간표 읽기",0],["매일 새벽 3시·15분마다",1],["평일만 돌리기와 기록 쌓기",3],["전체 주소와 겹침 막기",5]],
    steps:[
      {n:"다섯 칸",k:"직접 해보기",h:"분·시·일·월·요일 다섯 칸으로 적어요",legend:SIM,
       b:`<p>정해진 때 저절로 명령을 돌리는 시계가 <b>크론(cron)</b>이에요. 왼쪽부터 <b>분·시·일·월·요일</b>이고 <b>*</b>은 ‘매번’이에요.</p>`,
       c:S=>{ const [ex,mean]=CRON_EX[S.cex], nx=nextCron(ex,T0);
         return ctl(picks("시간표 고르기","cex",CRON_EX.map(e=>e[0]),S.cex))+`<p>뜻: <b>${mean}</b><br>지금(3/2 월 09:07) 기준 다음 실행은 <b>${fmtKT(nx)}</b>예요.</p>`; },
       r:`요일은 0이 일요일, 1이 월요일, 6이 토요일이에요. 7도 일요일로 알아들어요.`,
       hud:S=>{ const [ex]=CRON_EX[S.cex]; return [["지금 시각","3/2(월) 09:07",0],["다음 실행",fmtKT(nextCron(ex,T0)),1]]; },
       scene:S=>{
         const fs=CRON_EX[S.cex][0].split(" "), nm=["분","시","일","월","요일"];
         const bs=fs.map((v,i)=>part("pack","f"+i,-240+i*120,20,{w:84,d:58,h:44,m:v==="*"?"card":"sun",text:v,fs:18}));
         const ck=part("clock","ck",0,-125,{t:(S.cex+1)/4,w:72,d:72,h:84});
         return {B:[ck,...bs],L:[above(ck,CRON_EX[S.cex][1],{tone:"sun"}),...bs.map((b,i)=>(i%2?above:under)(b,nm[i],{tone:fs[i]==="*"?"mute":"sun"}))]};
       }},
      lab({n:"새벽 3시",h:"매일 새벽 3시로 직접 걸어요",
       b:`<p><b>crontab</b>으로 크론 시간표를 등록해요. 매일 새벽 3시 0분은 <b>0 3 * * *</b>이에요.</p>`,
       goal:"매일 새벽 3시에 /home/me/bin/backup.sh가 돌게 등록해요.",
       yes:"crontab -l에 등록됐어요. 이제 매일 03:00마다 저절로 돌아요.",
       chips:["echo '0 3 * * * /home/me/bin/backup.sh' > my.cron","crontab my.cron","crontab -l"],
       ok:S=>S.sh.cron.some(l=>{ try{ const c=cronParse(l); return c.f.join(" ")==="0 3 * * *"&&c.cmd.includes("backup.sh"); }catch{ return false; } }),
       hud:S=>[["등록된 크론",S.sh.cron.length+"개",S.sh.cron.length?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         const on=S.ok;
         const ck=part("clock","ck",-215,0,{t:3/12,w:84,d:84,h:96}),
               cd=part("terminal4Card","sc",0,0,{head:"crontab",rows:S.sh.cron.length?S.sh.cron.map(l=>({t:cut(l,17),st:"ok"})):[{t:"(비어 있어요)",st:"dim"}]}),
               sv=part("server","sv",220,0,{m:on?"green":"navy",st:on?"ok":"off"});
         return {B:[ck,cd,sv],L:[under(ck,"매일 03:00"),above(cd,on?"등록 완료":"crontab 등록",{tone:on?"ok":"mute"}),under(sv,"backup.sh")],W:[link(ck,cd),{...link(cd,sv),flow:on?go2(1.4,"green"):null}]};
       }}),
      {n:"시계 돌리기",k:"직접 해보기",h:"*/15로 15분마다 돌려 봐요",legend:SIM,
       b:`<p><b>*/15</b>는 15분마다(0, 15, 30, 45분)라는 뜻이에요. <b>시계 빨리 돌리기</b> 슬라이더로 다음 실행 시각을 확인해요.</p>`,
       c:S=>{
         const [expr,label,step]=CRON_INT[S.cint], c=cronParse(expr), now=T0+S.cmin*60000;
         const ran=cronRuns(c,T0,S.cmin+1), nx=nextCron(expr,now+60000);
         return ctl(picks("간격","cint",CRON_INT.map(x=>x[1]),S.cint)+GAP+range("시계 빨리 돌리기","cmin",S.cmin,0,120,5,fmtHM(now),"09:07","11:07"))+`<p>시간표 <b>${expr}</b>: 지금까지 <b>${ran.length}번</b> 돌았고, 다음 실행은 <b>${fmtHM(nx)}</b>예요.</p>`;
       },
       r:`*/15는 정각 0분부터 15분 간격으로 계산해요. 지금 9시 7분이라도 다음 실행은 9시 15분이에요.`,
       hud:S=>{
         const [expr]=CRON_INT[S.cint], c=cronParse(expr), now=T0+S.cmin*60000;
         const ran=cronRuns(c,T0,S.cmin+1), nx=nextCron(expr,now+60000);
         return [["지금 시각",fmtHM(now),0],["실행 횟수",ran.length+"번",1],["다음 실행",fmtHM(nx),1]];
       },
       scene:S=>{
         const [expr,,step]=CRON_INT[S.cint], c=cronParse(expr), now=T0+S.cmin*60000;
         const ran=cronRuns(c,T0,S.cmin+1), hit=cronHit(c,now);
         const ck=part("clock","ck",-220,0,{t:((now/60000)%60)/60,w:92,d:92,h:106,st:hit?"ok":"ok"}),
               sv=part("server","sv",220,0,{m:hit?"sun":ran.length?"green":"navy",st:hit?"busy":ran.length?"ok":"off"}),
               cnt=part("bar","cnt",0,0,{w:76,d:64,h:Math.max(12,Math.min(170,ran.length*7)),m:hit?"sun":"acc",grow:1});
         return {B:[ck,cnt,sv],L:[under(ck,fmtHM(now)),above(cnt,`실행 ${ran.length}번`,{tone:"sun"}),under(sv,hit?"지금 실행!":step+"분마다")],W:[{...link(ck,cnt),flow:ran.length?go2(1.4,"sun"):null},{...link(cnt,sv),flow:hit?go2(.9,"green"):null}],V:[[0,0,175]]};
       }},
      lab({n:"평일에만",h:"요일 칸에 1-5를 적으면 평일이에요",
       b:`<p>다섯째 칸 요일에 <b>1-5</b>를 적으면 월요일부터 금요일까지만 돌아요. 주말(0, 6)에는 쉬어요.</p>`,
       goal:"평일 아침 8시 30분에 /home/me/bin/open.sh가 돌게 등록해요.",
       yes:"월~금 아침 8시 30분만 불이 켜졌어요. 토·일은 건너뛰어요.",
       chips:["echo '30 8 * * 1-5 /home/me/bin/open.sh' > week.cron","crontab week.cron","crontab -l"],
       ok:S=>S.sh.cron.some(l=>{ try{ const c=cronParse(l); return c.f.join(" ")==="30 8 * * 1-5"&&c.cmd.includes("open.sh"); }catch{ return false; } }),
       hud:S=>[["주간 실행",S.ok?"월~금 (주 5회)":"아직 없음",S.ok?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         let parsed=null;
         for(const l of S.sh.cron){ try{ parsed=cronParse(l); break; }catch{} }
         const bs=KDAY.map((d,i)=>{
           const t=Date.UTC(2026,2,1+i,8,30), on=parsed?cronHit(parsed,t):false;
           return part("pack","dy"+i,-270+i*90,0,{w:68,d:58,h:on?56:20,m:on?"sun":(i===0||i===6)?"off":"card",text:d,fs:17});
         });
         return {B:bs,L:[above(bs[3],S.ok?"월~금 08:30 실행":"요일 칸 1-5 등록하기",{tone:S.ok?"ok":"mute"})]};
       }}),
      lab({n:"기록 남기기",h:"화면이 없으니 >>로 파일에 쌓아요",
       b:`<p>크론은 화면 없이 뒤에서 돌아요. 끝에 <b>&gt;&gt; 파일 2&gt;&amp;1</b>을 붙이면 출력과 오류를 모두 기록에 쌓아요.</p>`,
       goal:"check.sh 결과를 check.log에 두 줄 이상 쌓아요.",
       yes:"기록이 차곡차곡 쌓였어요. > 대신 >>를 써야 옛 기록이 남아요.",
       chips:["/home/me/bin/check.sh >> check.log 2>&1","cat check.log"],
       ok:S=>linesOf(S.sh.get(HOME+"/check.log")?.text||"").length>=2,
       hud:S=>{ const n=linesOf(S.sh.get(HOME+"/check.log")?.text||"").length; return [["check.log",n+"줄",n?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const n=linesOf(S.sh.get(HOME+"/check.log")?.text||"").length;
         const ck=part("clock","ck",-215,0,{t:.25,w:78,d:78,h:90}),
               sv=part("server","sv",0,0,{m:"acc",st:n?"ok":"off"}),
               lg=part("bar","lg",220,0,{w:74,d:64,h:18+Math.min(130,n*36),m:n>=2?"green":"sun",grow:1});
         return {B:[ck,sv,lg],L:[under(ck,"크론 실행"),above(sv,">> check.log",{tone:"sun"}),above(lg,`기록 ${n}줄`,{tone:n>=2?"ok":"mute"})],W:[link(ck,sv),{...link(sv,lg),flow:n?go2(1.2,"green"):null}],V:[[220,0,160]]};
       }}),
      {n:"전체 주소",k:"직접 해보기",h:"크론은 PATH가 짧아 전체 주소를 써요",legend:SIM,
       onEnter:S=>{ S.cout=S.sh.cronRun("backup.sh",T0).trim(); },
       b:`<p>내 터미널에서는 되던 명령이 크론에서는 <b>not found</b>로 실패하곤 해요. 크론의 <b>PATH</b>가 <code>/usr/bin:/bin</code>뿐이라서요.</p>`,
       c:S=>ctl(picks("크론에 적은 명령","cpath",["backup.sh (이름만)","/home/me/bin/backup.sh (전체 주소)"],S.cpath)+GAP+act("testCron","크론으로 시험 실행"))+`<p>실행 결과: <b>${esc(S.cout||"시험 실행을 눌러 보세요")}</b></p>`,
       r:`which 명령어로 전체 주소를 확인해 그대로 적으면 크론에서도 안전하게 돌아요.`,
       hud:S=>{ const ok=S.cout.includes("완료"); return [["크론 PATH","/usr/bin:/bin",0],["결과",ok?"성공!":"못 찾음",1]]; },
       scene:S=>{
         const ok=S.cout.includes("완료");
         const ck=part("clock","ck",-220,0,{t:.5,w:78,d:78,h:90}),
               br=part("breaker","bk",0,0,{open:ok?0:1}),
               sv=part("server","sv",220,0,{m:ok?"green":"bad",st:ok?"ok":"bad"});
         return {B:[ck,br,sv],L:[under(ck,S.cpath?"전체 주소":"/home/me/bin 없음"),above(br,ok?"바로 찾음!":"not found",{tone:ok?"ok":"bad"}),under(sv,"backup.sh")],W:[link(ck,br),{...link(br,sv),tone:ok?"road":"cut",flow:ok?go2(1.2,"green"):null}]};
       }},
      {n:"겹쳐 돌면",k:"직접 해보기",h:"앞의 일이 안 끝났는데 또 돌면요?",legend:SIM,
       b:`<p>5분마다 도는 백업이 어느 날 더 오래 걸리면 <b>앞의 일과 새 일이 겹쳐요.</b> 둘이 같은 파일을 쓰면 망가져요.</p>`,
       c:S=>{
         const overlap=S.cdur>5, sim=S.clock?1:Math.ceil(S.cdur/5);
         return ctl(range("일 하나가 걸리는 시간","cdur",S.cdur,2,12,1,S.cdur+"분","2분","12분")+GAP+picks("겹침 막기","clock",["그냥 두기","잠금 파일(flock) 쓰기"],S.clock))+`<p>${!overlap?"5분 안에 끝나서 겹치지 않아요.":S.clock?"잠금 파일 덕분에 앞의 일이 끝날 때까지 새 실행을 건너뛰어요.":`최대 <b>${sim}개</b>가 한꺼번에 돌아 파일이 꼬일 수 있어요.`}</p>`;
       },
       r:`리눅스에서는 flock으로 잠금 파일을 걸어, 앞의 일이 도는 동안은 다음 실행을 기다리거나 건너뛰게 해요.`,
       hud:S=>{ const sim=S.clock?1:Math.ceil(S.cdur/5); return [["실행 간격","5분마다",0],["동시 실행",sim+"개",sim>1?1:0]]; },
       scene:S=>{
         const sim=S.clock?1:Math.ceil(S.cdur/5), bad=sim>1;
         const ck=part("clock","ck",-225,0,{t:S.cdur/12,w:78,d:78,h:90}),
               lk=part("safe","lk",-20,0,{icon:S.clock?"lock":"bolt",m:S.clock?"green":"steel"}),
               svs=seq(sim,i=>part("server","s"+i,205,(i-(sim-1)/2)*115,{h:74,w:72,d:62,m:bad?"bad":"green",st:bad?"bad":"ok",delay:i*40}));
         return {B:[ck,lk,...svs],L:[under(ck,`작업 ${S.cdur}분`),above(lk,S.clock?"잠금 켜짐":"잠금 없음",{tone:S.clock?"ok":"mute"}),above(svs[0],bad?`${sim}개 겹침!`:"1개만 안전 실행",{tone:bad?"bad":"ok"})],W:[link(ck,lk),...svs.map(s=>({...link(lk,s,{at:95}),flow:go2(1.3,bad?"bad":"green",1)}))]};
       }}
    ]
  });

  /* ═════════ 5. 기존 KEEP["case"] 확장 (7 → 8단계) ═════════ */
  {
    const CASE_DIR="/home/me/case";
    more(KEEP["case"],{
      init:{},
      goals:[["단서 모으기를 스크립트로",0]],
      steps:[{
        n:"단서 스크립트",k:"직접 해보기",h:"단서를 스크립트로 묶어요",
        legend:CASE_LEGEND,
        b:`<p>명령을 <b>clue.sh</b>에 담아 한 번에 돌려요.</p>`,
        c:S=>`${S.ok?`<p class="ok-msg goal">✓ 단서와 22시 기록을 모았어요!</p>`:`<p class="goal"><b>목표:</b> clue.sh를 만들어 실행해요.</p>`}${term(S.log,"run",S.sh.tilde(S.sh.cwd)+" $")}${ctl(chips("눌러서 실행하기","run",["echo 'grep -r 단서 shop' > clue.sh","echo 'grep \"^22\" door.log' >> clue.sh","chmod +x clue.sh","./clue.sh"]))}`,
        ok:S=>!!S.sh.hist.at(-1)?.includes("clue.sh")&&(S.sh.last?.out||"").includes("265")&&(S.sh.last?.out||"").includes("22:14"),
        hud:S=>{
          const f=S.sh.get(CASE_DIR+"/clue.sh"), ex=f&&!!(f.mode&0o100);
          return [["clue.sh",!f?"아직 없음":ex?"실행 가능 (+x)":"권한 필요",ex?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]];
        },
        scene:S=>{
          const f=S.sh.get(CASE_DIR+"/clue.sh"), ls=f?linesOf(f.text):[], ex=f&&!!(f.mode&0o100);
          const s1=part("drawers","sh",-225,-75,{w:84,d:54,h:64,r:2,c:2,m:S.ok?"sun":"card"}),
                s2=part("doc","dr",-225,85,{w:54,d:24,h:64,m:S.ok?"sun":"white"}),
                cd=part("terminal4Card","sc",0,0,{head:"clue.sh",rows:ls.length?ls.map(t=>({t:cut(t,17),st:S.ok?"ok":"sun"})):[{t:"(clue.sh 만들기)",st:"dim"}]}),
                m=part("monitor","mon",225,0,{st:S.ok?"ok":ex?"busy":"off",text:S.ok?"단서 수집 끝!":ex?"실행 준비":"대기",fs:14});
          return {B:[s1,s2,cd,m],L:[above(s1,"shop 단서"),under(s2,"door.log 22시"),under(cd,ex?"실행 가능":"clue.sh"),above(m,S.ok?"265 · 22:14 하준":"결과 화면",{tone:S.ok?"ok":"mute"})],W:[{...link(s1,cd,{at:-115}),flow:S.ok?go2(1.3,"sun",1):null},{...link(s2,cd,{at:-115}),flow:S.ok?go2(1.3,"acc",1):null},{...link(cd,m),flow:S.ok?go2(1.2,"green"):null}]};
        }
      }]
    });
  }

  /* ═════════ 6. 느려진 주문 컴퓨터 사건 (SERVERCASE) ═════════ */
  const CASE2=HOME+"/orderbox";
  const ERR_LOG=Array.from({length:18},(_,i)=>i%3===0?`2026-03-02 08:${p2(10+i)} INFO 주문 확인 중`:`2026-03-02 08:${p2(10+i)} ERROR DB_RETRY 저장 실패 (disk full)`).join("\n")+"\n";
  const OLD_LOG="2025-12-01 INFO 달빛 빵집 일일 주문 기록 정상 저장 완료\n".repeat(40);
  const PROCS2=[
    {pid:1,user:"root",cmd:"init",cpu:0},
    {pid:812,user:"me",cmd:"bash",cpu:.1},
    {pid:1402,user:"me",cmd:"order-web",cpu:4.2},
    {pid:1588,user:"me",cmd:"log-writer",cpu:94.5}
  ];
  const W_CASE2=(clean=false)=>D({home:D({me:D({orderbox:D({
    "README.txt":F("[달빛 빵집 긴급 알림]\n아침부터 온라인 빵 주문이 저장되지 않아요!\n디스크 공간, 기록 파일, 돌고 있는 프로그램을 차례로 점검해 주세요.\n모든 조치를 마친 뒤 ./check.sh로 확인하세요.\n"),
    app:D({"server.txt":F("order-web 설정\n",0o644,{size:120*MB})}),
    data:D({"orders.csv":F("날짜,빵,개수\n2026-03-02,소금빵,5\n",0o644,{size:380*MB})}),
    logs:D(clean?{"access.log":F("2026-03-02 09:00 OK\n",0o644,{size:200*MB})}:{
      "error.log":F(ERR_LOG,0o644,{size:13.5*GB}),
      "old-2025.log":F(OLD_LOG,0o644,{size:4.9*GB}),
      "access.log":F("2026-03-02 09:00 OK\n",0o644,{size:200*MB})
    }),
    archive:D(clean?{"old.tar.gz":F("",0o644,{size:290*MB})}:{}),
    bin:D({"clean-logs.sh":F('#!/bin/bash\nrm -f /home/me/orderbox/logs/*.tmp\necho "자동 정리 완료"\n',0o755)}),
    "check.sh":F('#!/bin/bash\nif crontab -l | grep -q "clean-logs.sh"; then\n  echo "사건 해결! 주문 컴퓨터가 숨을 돌렸고 매일 자동 정리도 걸렸어요."\nelse\n  echo "아직 매일 정리 크론이 없어요. crontab으로 clean-logs.sh를 걸어 주세요."\n  exit 1\nfi\n',0o755)
  })})})});
  const pctDisk=S=>{ const u=S.sh.usage()[0]; return Math.min(100,Math.ceil(u.used/u.size*100)); };
  const SERVERCASE=makeLabLesson({
    id:"case2",title:"느려진 주문 컴퓨터 사건",sub:"주문이 멈춘 빵집 컴퓨터를 진단하고 고쳐요.",
    world:()=>W_CASE2(false),at:CASE2,procs:PROCS2,mounts:[["/",20*GB,"/dev/sda1"]],
    legend:CASE_LEGEND,
    key:"사건 df du sort grep wc ps kill tar gzip crontab check.sh",
    goals:[["디스크 공간 확인(df)",1],["큰 폴더와 오류 세기(du·grep)",2],["폭주 프로그램 멈추기(ps·kill)",4],["묶고 비우기(tar·rm)",5],["매일 정리 걸고 확인(cron)",6]],
    steps:[
      lab({n:"사건 접수",h:"손님 주문이 안 들어가요",
       b:`<p>달빛 빵집 온라인 주문 컴퓨터가 갑자기 먹통이에요. 새 주문이 저장되지 않는대요. <b>README.txt</b>부터 읽어요.</p>`,
       goal:"README.txt를 읽어 사건 내용을 확인해요.",
       yes:"디스크, 기록 파일, 프로그램을 차례로 점검해야 해요.",
       chips:["ls","cat README.txt"],
       ok:S=>out(S).includes("온라인 빵 주문"),
       scene:S=>{
         const u=part("crowd","cr",-225,0,{n:6,w:116,d:96}),
               sv=part("server","sv",0,0,{m:"bad",st:"bad"}),
               tk=part("terminal4Tank","dk",220,0,{fill:pctDisk(S)/100,pctText:pctDisk(S)+"%"});
         return {B:[u,sv,tk],L:[under(u,"주문 손님"),above(sv,"주문 저장 실패!",{tone:"bad"}),under(tk,"디스크 상태")],W:[{...link(u,sv),tone:"cut"},link(sv,tk)]};
       }}),
      lab({n:"공간 확인",h:"디스크가 꽉 찼는지 df로 봐요",
       b:`<p>파일이 안 써질 때 가장 먼저 볼 건 남은 자리예요. <b>df -h</b>는 디스크 크기와 사용률을 읽기 쉽게 보여 줘요.</p>`,
       goal:"df -h로 디스크 사용률을 확인해요.",
       yes:"20G 가운데 96%가 차서 주문 파일이 들어갈 틈이 없었어요.",
       chips:["df","df -h"],
       ok:S=>S.sh.ran.includes("df")&&out(S).includes("%"),
       hud:S=>[["디스크 사용률",pctDisk(S)+"%",1],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         const p=pctDisk(S);
         const tk=part("terminal4Tank","dk",-120,0,{fill:p/100,pctText:p+"%"}),
               m=part("monitor","mon",150,0,{st:"bad",text:S.ok?"96% 가득 참":"df -h 확인",fs:15});
         return {B:[tk,m],L:[under(tk,"/dev/sda1 (20G)"),above(m,S.ok?"여유 공간 부족!":"점검 중",{tone:S.ok?"bad":"mute"})],W:[{...link(tk,m),flow:S.ok?go2(1.4,"bad"):null}]};
       }}),
      lab({n:"범인 폴더",h:"어느 폴더가 큰지 du로 찾아요",
       b:`<p><b>du -sh *</b>로 폴더마다 크기를 재고, <b>sort -hr</b>로 큰 것부터 줄 세워 범인 폴더를 찾아요.</p>`,
       goal:"du -sh * | sort -hr로 가장 큰 폴더를 찾아요.",
       yes:"logs 폴더가 무려 18.6G를 차지하고 있었어요!",
       chips:["du -sh *","du -sh * | sort -hr","ls -lh logs"],
       ok:S=>S.sh.ran.includes("du")&&out(S).includes("logs"),
       scene:S=>{
         const dirs=[["logs",18.6,"bad"],["data",.38,"acc"],["app",.12,"steel"]];
         const bs=dirs.map(([nm,g,m],i)=>part("bar","d"+i,-180+i*180,0,{w:76,d:66,h:S.ok?Math.max(12,g*9):30,m:S.ok?m:"steel",grow:1,delay:i*60}));
         return {B:bs,L:bs.map((b,i)=>above(b,S.ok?`${dirs[i][0]} ${dirs[i][1]>=1?dirs[i][1]+"G":Math.round(dirs[i][1]*1000)+"M"}`:dirs[i][0],{tone:S.ok&&i===0?"bad":"mute"})),V:[[0,0,185]]};
       }}),
      lab({n:"오류 세기",h:"기록 속 오류가 몇 줄인지 세요",legend:SIM,
       b:`<p><code>logs/error.log</code>에 같은 오류가 계속 쌓였어요. <b>grep</b>과 <b>wc -l</b>로 <code>ERROR</code> 줄 수를 세어요.</p>`,
       goal:"logs/error.log에서 ERROR 줄이 몇 개인지 세어요.",
       yes:"샘플 18줄 중 12줄이 ERROR예요. 지금도 계속 쌓이는 중이에요.",
       chips:["head -n 5 logs/error.log","grep ERROR logs/error.log | wc -l","grep -c ERROR logs/error.log"],
       ok:S=>out(S).trim()==="12"&&S.sh.ran.includes("grep"),
       hud:S=>[["ERROR 줄 수",S.ok?"12줄":"–",S.ok?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         const d=part("doc","el",-220,0,{w:62,d:24,h:76,m:"bad"}),
               h=part("hub","gr",0,0,{m:"acc",icon:"search"}),
               b=part("bar","cnt",215,0,{w:72,d:62,h:S.ok?135:14,m:"bad",grow:1});
         return {B:[d,h,b],L:[under(d,"error.log"),above(h,"grep ERROR"),above(b,S.ok?"12줄 발견":"세기 전",{tone:S.ok?"bad":"mute"})],W:[link(d,h),{...link(h,b),flow:S.ok?go2(1.2,"bad"):null}],V:[[215,0,155]]};
       }}),
      lab({n:"범인 멈추기",h:"기록을 쏟아내는 프로그램을 멈춰요",
       b:`<p>파일을 지워도 쏟아내는 프로그램이 살아 있으면 또 차요. <b>ps aux</b>로 번호(PID)를 찾아 <b>kill</b>로 멈춰요.</p>`,
       goal:"log-writer(1588번)를 멈추고 order-web은 살려 둬요.",
       yes:"폭주하던 log-writer를 멈췄어요. 이제 안심하고 기록을 정리할 수 있어요.",
       chips:["ps aux","kill 1588","ps aux"],
       ok:S=>!S.sh.procs.some(p=>p.pid===1588)&&S.sh.procs.some(p=>p.pid===1402),
       hud:S=>{ const bad=S.sh.procs.some(p=>p.pid===1588); return [["돌고 있는 프로그램",S.sh.procs.length+"개",0],["log-writer",bad?"폭주 중 (94.5%)":"멈춤",1],["목표",S.ok?"달성!":"도전 중",S.ok]]; },
       scene:S=>{
         const list=PROCS2.slice(1);
         const bs=list.map((p,i)=>{
           const live=S.sh.procs.some(q=>q.pid===p.pid), bad=p.pid===1588;
           return part("server","p"+p.pid,-220+i*220,0,{w:84,d:70,h:live?(bad?136:74):68,m:!live?"off":bad?"bad":"green",st:!live?"off":bad?"bad":"ok"});
         });
         return {B:bs,L:bs.map((b,i)=>{ const p=list[i], live=S.sh.procs.some(q=>q.pid===p.pid); return (i%2?under:above)(b,`${p.cmd} ${live?p.pid+"번":"(멈춤)"}`,{tone:!live?"mute":p.pid===1588?"bad":"ok"}); }),V:[[0,0,150]]};
       }}),
      lab({n:"묶고 비우기",h:"옛 기록은 묶고 자리를 비워요",
       b:`<p>옛 기록은 <b>tar -czf</b>로 작게 묶어 <code>archive/</code>에 보관하고, 큰 원본 기록을 지워 공간을 비워요.</p>`,
       goal:"old-2025.log를 archive/old.tar.gz로 묶고 큰 로그를 지워 사용률을 50% 아래로 낮춰요.",
       yes:"96%였던 디스크가 5%로 확 줄었어요! 옛 기록도 작게 보관했어요.",
       chips:["tar -czf archive/old.tar.gz logs/old-2025.log","rm logs/old-2025.log logs/error.log","df -h"],
       ok:S=>!!S.sh.get(CASE2+"/archive/old.tar.gz")&&pctDisk(S)<50,
       hud:S=>[["디스크 사용률",pctDisk(S)+"%",1],["보관 묶음",S.sh.get(CASE2+"/archive/old.tar.gz")?"old.tar.gz":"아직 없음",S.sh.get(CASE2+"/archive/old.tar.gz")?1:0],["목표",S.ok?"달성!":"도전 중",S.ok]],
       scene:S=>{
         const p=pctDisk(S), hasTar=!!S.sh.get(CASE2+"/archive/old.tar.gz");
         const ar=part("pack","ar",-195,0,{w:76,d:60,h:48,m:hasTar?"green":"off",text:hasTar?".tar.gz":"비어 있음",fs:14}),
               tk=part("terminal4Tank","dk",35,0,{fill:p/100,pctText:p+"%"}),
               sv=part("server","sv",240,0,{m:p<50?"green":"bad",st:p<50?"ok":"bad"});
         return {B:[ar,tk,sv],L:[under(ar,"archive/old.tar.gz"),above(tk,`사용률 ${p}%`,{tone:p<50?"ok":"bad"}),under(sv,p<50?"여유 생김":"아직 꽉 참")],W:[{...link(ar,tk),flow:hasTar?go2(1.4,"green"):null},link(tk,sv)]};
       }}),
      lab({n:"매일 정리",h:"자동 정리를 걸고 확인해요",
       world:()=>W_CASE2(true),procs:PROCS2.filter(p=>p.pid!==1588),
       b:`<p>매일 새벽 4시 <b>clean-logs.sh</b>를 크론에 걸고 <b>./check.sh</b>로 확인해요.</p>`,
       goal:"새벽 4시 크론을 등록하고 ./check.sh를 돌려요.",
       yes:"사건 해결! 자동 정리도 걸렸어요.",
       chips:["echo '0 4 * * * /home/me/orderbox/bin/clean-logs.sh' > clean.cron","crontab clean.cron","./check.sh"],
       ok:S=>S.sh.last?.scripts?.some(x=>x.name.includes("check.sh"))&&out(S).startsWith("사건 해결!"),
       hud:S=>[["자동 정리 크론",S.sh.cron.length?"등록됨":"없음",S.sh.cron.length?1:0],["목표",S.ok?"사건 해결!":"도전 중",S.ok]],
       scene:S=>{
         const hasC=S.sh.cron.length>0;
         const ck=part("clock","ck",-220,0,{t:4/12,w:78,d:78,h:90}),
               sv=part("server","sv",0,0,{m:S.ok?"green":hasC?"acc":"navy",st:S.ok?"ok":"busy"}),
               tk=part("terminal4Tank","dk",220,0,{fill:pctDisk(S)/100,pctText:pctDisk(S)+"%"});
         return {B:[ck,sv,tk],L:[under(ck,"매일 04:00 정리"),above(sv,S.ok?"사건 해결!":hasC?"check.sh 실행":"크론 대기",{tone:S.ok?"ok":"sun"}),under(tk,"디스크 여유")],W:[{...link(ck,sv),flow:hasC?go2(1.3,"sun"):null},{...link(sv,tk),flow:S.ok?go2(1.2,"green"):null}]};
       }})
    ]
  });

  return {SCRIPTS,IFTEST,LOOPS,CRONJOB,SERVERCASE};
})();
