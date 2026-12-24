/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 터미널 모험: 브라우저 안에서만 도는 연습용 셸과 레슨 5개.
   진짜 컴퓨터의 파일은 건드리지 않아요. */
document.head.insertAdjacentHTML("beforeend","<style>.term{border:1px solid var(--line2)}.term .log{max-height:clamp(100px,calc(100vh - 800px),260px)}.goal{margin:0 0 8px!important}.ctl{margin:8px 0;padding:9px 11px}@media(max-width:780px){.term .log{max-height:190px}}</style>");

/* ═════════ 작은 셸 ═════════ */
let uid=0;
const F=(text="",mode=0o644,owner="me")=>({u:++uid,text,mode,owner});
const D=(kids={},mode=0o755,owner="me")=>({u:++uid,d:1,kids:Object.assign(Object.create(null),kids),mode,owner});
const HOME="/home/me";
const linesOf=t=>t===""?[]:t.replace(/\n$/,"").split("\n");
const bytes=t=>new TextEncoder().encode(t).length;
const byCode=(a,b)=>a<b?-1:a>b?1:0;
const modeText=n=>(n.d?"d":"-")+[6,3,0].map(s=>"rwx".split("").map((c,i)=>(n.mode>>s)&(4>>i)?c:"-").join("")).join("");
const MAN={pwd:"지금 있는 폴더의 주소를 보여 줘요.",ls:"폴더 안을 보여 줘요. -a 숨은 것까지, -l 자세히",cd:"폴더를 옮겨요. cd .. 위로, cd 집으로, cd - 방금 있던 곳으로",cat:"파일 내용을 모두 보여 줘요. -n 줄 번호",head:"앞부분만 보여 줘요. -n 3 처음 3줄",tail:"뒷부분만 보여 줘요. -n 3 마지막 3줄",mkdir:"폴더를 만들어요. -p 중간 폴더까지",touch:"빈 파일을 만들어요. 이미 있으면 시각만 바꿔요.",cp:"복사해요. cp 원본 새이름, 폴더는 -r",mv:"옮기거나 이름을 바꿔요. mv 원본 새이름",rm:"지워요. 휴지통이 없어요! 폴더는 -r",rmdir:"빈 폴더를 지워요.",echo:"뒤에 적은 글을 그대로 내보내요.",grep:"글자가 들어 있는 줄만 골라요. -i 대소문자 무시, -v 반대로, -n 줄 번호, -c 개수, -r 폴더 속까지, -l 파일 이름만",find:"이름으로 파일을 찾아요. find . -name \"*.txt\"",wc:"세어요. -l 줄, -w 단어, -c 바이트",sort:"줄을 순서대로 놓아요. -n 숫자로, -r 거꾸로",uniq:"이어진 같은 줄을 하나로 합쳐요. -c 몇 번인지도",cut:"칸을 잘라 내요. -d 구분 글자, -f 칸 번호",chmod:"권한을 바꿔요. chmod +x 파일, chmod 644 파일",ps:"돌고 있는 프로그램을 보여 줘요. ps aux 모두",kill:"프로그램에 멈추라는 신호를 보내요. -9는 강제로",pkill:"이름으로 찾아 멈추라는 신호를 보내요.",whoami:"내 사용자 이름을 보여 줘요.",history:"지금까지 친 명령을 보여 줘요.",man:"명령어 설명을 보여 줘요.",clear:"화면을 비워요.",bash:"스크립트 파일을 실행해요."};
const HINTS=[[/command not found/,"그런 명령어는 없어요. 철자를 확인하거나 help를 쳐 보세요."],[/No such file or directory/,"그 이름이 여기 없어요. ls로 이름을 확인해 보세요."],[/Permission denied/,"권한이 없어요. ls -l로 권한을 확인해 보세요."],[/Is a directory|omitting directory/,"파일이 아니라 폴더예요."],[/Not a directory/,"폴더가 아니라 파일이에요."],[/File exists/,"같은 이름이 벌써 있어요."],[/missing (file )?operand|missing destination/,"무엇을 할지 이름을 더 적어 주세요."],[/not empty/,"안에 무언가 들어 있어요. 폴더째 지우려면 rm -r을 써요."],[/No such process/,"그 번호의 프로그램이 없어요. ps aux로 번호를 확인해 보세요."],[/invalid option/,"이 연습장에는 없는 옵션이에요. man 뒤에 명령어를 적어 보세요."],[/dangerous/,"컴퓨터 전체를 지우는 명령이라 막아 뒀어요."]];
class Bad extends Error{}

function makeShell(root,{cwd=HOME,procs=[]}={}){
  const sh={root,cwd,prev:cwd,procs:procs.map(p=>({...p})),hist:[],code:0,last:null,known:new Set([HOME]),ran:[]};
  const abs=p=>{ const out=[]; for(const s of (p[0]==="/"?p:sh.cwd+"/"+p).split("/")) if(s==="..") out.pop(); else if(s&&s!==".") out.push(s); return "/"+out.join("/"); };
  const get=p=>{ let n=root; for(const s of abs(p).split("/").filter(Boolean)){ if(!n||!n.d||!can(n,"x")) return null; n=n.kids[s]; } return n||null; };
  const can=(n,w)=>!!(((n.owner==="me"?n.mode>>6:n.mode)&7)&({r:4,w:2,x:1})[w]);
  const split=p=>{ const a=abs(p), i=a.lastIndexOf("/"); return [a.slice(0,i)||"/",a.slice(i+1)]; };
  const join=(d,n)=>d==="/"?"/"+n:d+"/"+n, touch=(p,label)=>{ sh.last.touch.set(abs(p),label); sh.known.add(abs(p)); };
  const tilde=p=>p===HOME?"~":p.startsWith(HOME+"/")?"~"+p.slice(HOME.length):p;
  const names=n=>Object.keys(n.kids).sort(byCode);
  const opt=(a,flags,vals="")=>{ const o={}, r=[]; let end=false; for(let i=0;i<a.length;i++){ const t=a[i]; if(end||t[0]!=="-"||t==="-"){ r.push(t); continue; } if(t==="--"){ end=true; continue; }
    for(let j=1;j<t.length;j++){ const c=t[j]; if(vals.includes(c)){ o[c]=t.slice(j+1)||a[++i]; if(o[c]===undefined) throw new Bad(`option requires an argument -- '${c}'`); break; } if(!flags.includes(c)) throw new Bad(`invalid option -- '${c}'`); o[c]=true; } } return {o,r}; };
  function put(p,text,append){ // 파일 쓰기
    if(abs(p)==="/dev/null") return; const [d,n]=split(p), dir=get(d), old=get(p); if(!dir) throw new Bad(`${p}: No such file or directory`); if(!dir.d) throw new Bad(`${p}: Not a directory`); if(old?.d) throw new Bad(`${p}: Is a directory`);
    if(old?!can(old,"w"):!can(dir,"w")) throw new Bad(`${p}: Permission denied`);
    if(old){ const had=old.text!==""; old.text=append?old.text+text:text; touch(p,append?"줄을 더했어요":had?"덮어썼어요":"글을 썼어요"); } else { dir.kids[n]=F(text); touch(p,"새 파일"); }
  }
  const read=(io,cmd,r)=>{ // 파일들 또는 앞 명령에서 온 글
    if(!r.length||(r.length===1&&r[0]==="-")){ if(io.in===null) throw new Bad("읽을 파일 이름을 적어 주세요. (진짜 터미널에서는 입력을 기다려요. Ctrl+C로 빠져나와요)"); return [{name:"",text:io.in}]; }
    const out=[]; for(const p of r){ const n=get(p); if(!n) io.err(`${cmd}: ${cmd==="sort"?"cannot read: ":""}${cmd==="head"||cmd==="tail"?`cannot open '${p}' for reading`:p}: No such file or directory`); else if(n.d) io.err(`${cmd}: ${cmd==="head"||cmd==="tail"?`error reading '${p}'`:p}: Is a directory`); else if(!can(n,"r")) io.err(`${cmd}: ${cmd==="head"||cmd==="tail"?`cannot open '${p}' for reading`:p}: Permission denied`); else { out.push({name:p,text:n.text}); touch(p,"읽었어요"); io.src.push({name:p,lines:linesOf(n.text)}); } }
    return out;
  };
  const rx=(pat,o)=>{ let s=""; if(o.F) s=pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); else if(o.E) s=pat; else for(let i=0;i<pat.length;i++){ const c=pat[i]; if(c==="\\"&&i+1<pat.length){ const n=pat[++i]; s+="+?(){}|".includes(n)?n:"\\"+n; } else s+="+?(){}|".includes(c)?"\\"+c:c; } try{ return new RegExp(s,o.i?"iu":"u"); }catch(e){ throw new Bad("찾을 글자의 괄호나 기호가 짝이 맞지 않아요."); } };
  const copy=n=>n.d?D(Object.fromEntries(Object.entries(n.kids).map(([k,v])=>[k,copy(v)])),n.mode):F(n.text,n.mode);
  const walk=(p,n,f)=>{ f(p,n); if(n.d) for(const k of names(n)) walk(p==="/"?"/"+k:p+"/"+k,n.kids[k],f); };
  const ends=(io,cmd,a,pick)=>{ const b=[]; for(let i=0;i<a.length;i++) /^-\d+$/.test(a[i])?b.push("-n",a[i].slice(1)):b.push(a[i]); const {o,r}=opt(b,"","n"), raw=o.n??"10"; if(!/^\+?\d+$/.test(raw)) throw new Bad(`invalid number of lines: '${raw}'`); const fs=read(io,cmd,r); fs.forEach((f,i)=>{ if(fs.length>1) io.out(`${i?"\n":""}==> ${f.name} <==\n`); const l=pick(linesOf(f.text),raw); if(l.length) io.out(l.join("\n")+"\n"); }); return fs.length<r.length?1:0; };
  function move(cmd,r,io,f){ if(!r.length) throw new Bad("missing file operand"); if(r.length<2) throw new Bad(`missing destination file operand after '${r[0]}'`); const to=r.at(-1), dst=get(to); let code=0;
    if(r.length>2&&!dst?.d) throw new Bad(`target '${to}': No such file or directory`.replace("No such file or directory",dst?"Not a directory":"No such file or directory"));
    for(const s of r.slice(0,-1)){ const n=get(s); if(!n){ io.err(`${cmd}: cannot stat '${s}': No such file or directory`); code=1; continue; } const path=dst?.d?join(abs(to),split(s)[1]):abs(to), [d,name]=split(path), dir=get(d);
      if(!dir?.d){ io.err(`${cmd}: cannot ${cmd==="cp"?"create regular file":"move '"+s+"' to"} '${to}': No such file or directory`); code=1; continue; }
      if(path===abs(s)){ io.err(`${cmd}: '${s}' and '${dst?.d?to.replace(/\/$/,"")+"/"+split(s)[1]:to}' are the same file`); code=1; continue; }
      if(n.d&&(path+"/").startsWith(abs(s)+"/")){ io.err(`${cmd}: cannot ${cmd==="cp"?`copy a directory, '${s}', into itself`:`move '${s}' to a subdirectory of itself`}, '${dst?.d?to+"/"+split(s)[1]:to}'`); code=1; continue; }
      if(!can(dir,"w")){ io.err(`${cmd}: cannot create regular file '${path}': Permission denied`); code=1; continue; }
      if(f(n,s,dir,name,path)===false) code=1; } return code; }
  const clash=(io,cmd,s,path,n,old)=>{ if(!old||!!old.d===!!n.d) return false; io.err(`${cmd}: cannot overwrite ${old.d?"directory":"non-directory"} '${path}' with ${n.d?"directory":"non-directory"}${n.d?` '${s}'`:""}`); return true; };
  const CMD={
    pwd:(a,io)=>io.out(sh.cwd+"\n"),
    whoami:(a,io)=>io.out("me\n"),
    clear:(a,io)=>{ io.clear(); },
    echo:(a,io)=>{ const n=a[0]==="-n"; io.out((n?a.slice(1):a).join(" ")+(n?"":"\n")); },
    true:()=>0, false:()=>1,
    cd:(a,io)=>{ if(a.length>1) throw new Bad("too many arguments"); let t=a[0]??HOME; const dash=t==="-"; if(dash) t=sh.prev; const n=get(t); if(!n) throw new Bad(`${t}: No such file or directory`); if(!n.d) throw new Bad(`${t}: Not a directory`); if(!can(n,"x")) throw new Bad(`${t}: Permission denied`); const p=abs(t); sh.prev=sh.cwd; sh.cwd=p; for(let q=p;q.length>1;q=split(q)[0]) sh.known.add(q); if(dash) io.out(p+"\n"); },
    ls:(a,io)=>{ const {o,r}=opt(a,"al1AhrR"); let code=0; const list=r.length?r:["."], files=[], dirs=[]; for(const p of list){ const n=get(p); if(!n){ io.err(`ls: cannot access '${p}': No such file or directory`); code=2; } else (n.d?dirs:files).push([p,n]); }
      const show=es=>{ if(o.r) es.reverse(); if(o.l) es.forEach(([k,n])=>io.out(`${modeText(n)} 1 ${n.owner.padEnd(4)} ${String(n.d?4096:bytes(n.text)).padStart(5)} ${k}\n`)); else if(es.length) io.out(es.map(e=>e[0]).join(io.tty&&!o[1]?"  ":"\n")+"\n"); };
      files.sort((x,y)=>byCode(x[0],y[0])); dirs.sort((x,y)=>byCode(x[0],y[0])); show(files); files.forEach(([p])=>touch(p,"여기 있어요"));
      let first=!files.length; const one=(p,n,head)=>{ if(!can(n,"r")){ io.err(`ls: cannot open directory '${p}': Permission denied`); code=2; return; } const ks=names(n).filter(k=>k[0]!=="."||o.a||o.A); if(head) io.out(`${first?"":"\n"}${p}:\n`); first=false; ks.forEach(k=>sh.known.add(join(abs(p),k))); sh.known.add(abs(p)); sh.looked=abs(p);
        show([...(o.a?[[".",n],["..",get(p+"/..")||n]]:[]),...ks.map(k=>[k,n.kids[k]])]); if(o.R) ks.filter(k=>n.kids[k].d).forEach(k=>one(p.replace(/\/$/,"")+"/"+k,n.kids[k],true)); };
      dirs.forEach(([p,n])=>one(p,n,list.length>1||o.R)); return code; },
    cat:(a,io)=>{ const {o,r}=opt(a,"n"), fs=read(io,"cat",r); let i=0; fs.forEach(f=>io.out(o.n?linesOf(f.text).map(l=>`${String(++i).padStart(6)}\t${l}\n`).join(""):f.text)); return fs.length<r.length?1:0; },
    less:(a,io)=>CMD.cat(a,io),
    head:(a,io)=>ends(io,"head",a,(l,n)=>l.slice(0,+n)),
    tail:(a,io)=>ends(io,"tail",a,(l,n)=>n[0]==="+"?l.slice(Math.max(0,+n-1)):+n?l.slice(-n):[]),
    mkdir:(a,io)=>{ const {o,r}=opt(a,"p"); if(!r.length) throw new Bad("missing operand"); let code=0; for(const p of r){ if(get(p)){ if(!(o.p&&get(p).d)){ io.err(`mkdir: cannot create directory '${p}': File exists`); code=1; } continue; }
      const parts=abs(p).split("/").filter(Boolean); let at="", bad=""; parts.forEach((s,i)=>{ if(bad) return; const par=get(at||"/"), path=at+"/"+s; if(!par?.d) bad="Not a directory"; else if(!par.kids[s]){ if(i<parts.length-1&&!o.p) bad="No such file or directory"; else if(!can(par,"w")) bad="Permission denied"; else { par.kids[s]=D(); touch(path,"새 폴더"); } } at=path; }); if(bad){ io.err(`mkdir: cannot create directory '${p}': ${bad}`); code=1; } } return code; },
    touch:(a,io)=>{ const {r}=opt(a,""); if(!r.length) throw new Bad("missing file operand"); let code=0; for(const p of r){ if(get(p)){ touch(p,"시각만 새로"); continue; } const [d,n]=split(p), dir=get(d); if(!dir?.d){ io.err(`touch: cannot touch '${p}': No such file or directory`); code=1; } else if(!can(dir,"w")){ io.err(`touch: cannot touch '${p}': Permission denied`); code=1; } else { dir.kids[n]=F(); touch(p,"빈 파일"); } } return code; },
    cp:(a,io)=>{ const {o,r}=opt(a,"rRa"); return move("cp",r,io,(n,s,dir,name,path)=>{ if(n.d&&!(o.r||o.R||o.a)){ io.err(`cp: -r not specified; omitting directory '${s}'`); return false; } if(!can(n,"r")){ io.err(`cp: cannot open '${s}' for reading: Permission denied`); return false; } const old=dir.kids[name]; if(clash(io,"cp",s,path,n,old)) return false; if(old&&!old.d&&!can(old,"w")){ io.err(`cp: cannot create regular file '${path}': Permission denied`); return false; } const fill=(a,b)=>{ for(const k of names(a)){ const x=a.kids[k], y=b.kids[k]; if(x.d&&y?.d) fill(x,y); else if(y&&!x.d&&!y.d) y.text=x.text; else if(!y) b.kids[k]=copy(x); } }; if(!old) dir.kids[name]=copy(n); else if(n.d) fill(n,old); else old.text=n.text; touch(path,"복사본"); }); },
    mv:(a,io)=>{ const {r}=opt(a,"f"); return move("mv",r,io,(n,s,dir,name,path)=>{ const [d,k]=split(s), old=dir.kids[name]; if(clash(io,"mv",s,path,n,old)) return false; if(old?.d&&names(old).length){ io.err(`mv: cannot move '${s}' to '${path}': Directory not empty`); return false; } if(!can(get(d),"w")){ io.err(`mv: cannot move '${s}' to '${path}': Permission denied`); return false; } delete get(d).kids[k]; dir.kids[name]=n; touch(path,d===split(path)[0]?"이름이 바뀌었어요":"옮겨 왔어요"); }); },
    rm:(a,io)=>{ const {o,r}=opt(a,"rRf"); if(!r.length){ if(o.f) return 0; throw new Bad("missing operand"); } let code=0; for(const p of r){ if(/(^|\/)\.\.?\/?$/.test(p)){ io.err(`rm: refusing to remove '.' or '..' directory: skipping '${p}'`); code=1; continue; } const n=get(p), q=abs(p); if(q==="/"){ io.err("rm: it is dangerous to operate recursively on '/'"); code=1; continue; } if(!n){ if(!o.f){ io.err(`rm: cannot remove '${p}': No such file or directory`); code=1; } continue; } if(n.d&&!(o.r||o.R)){ io.err(`rm: cannot remove '${p}': Is a directory`); code=1; continue; } const [d,k]=split(p); if(!can(get(d),"w")){ io.err(`rm: cannot remove '${p}': Permission denied`); code=1; continue; } delete get(d).kids[k]; sh.last.gone=q; } return code; },
    rmdir:(a,io)=>{ if(!a.length) throw new Bad("missing operand"); let code=0; for(const p of a){ const n=get(p), why=!n?"No such file or directory":!n.d?"Not a directory":names(n).length?"Directory not empty":""; if(why){ io.err(`rmdir: failed to remove '${p}': ${why}`); code=1; } else { const [d,k]=split(p); delete get(d).kids[k]; } } return code; },
    grep:(a,io)=>{ const {o,r}=opt(a,"ivncrRlEFqhw"); if(!r.length) throw new Bad("찾을 글자를 적어 주세요. 예) grep 빵 menu.txt"); let re=rx(r[0],o); if(o.w) re=new RegExp(`(?<![\\p{L}\\p{N}_])(?:${re.source})(?![\\p{L}\\p{N}_])`,re.flags); let hit=false, code=0; const deep=o.r||o.R; let fs=[];
      if(deep){ const t=r.slice(1), bare=!t.length; (bare?["."]:t).forEach(p=>{ const n=get(p); if(!n){ io.err(`grep: ${p}: No such file or directory`); code=2; return; } walk(p,n,(q,m)=>{ if(m.d) return; const nm=bare?q.replace(/^\.\//,""):q.replace(/\/\//g,"/"); if(!can(m,"r")){ io.err(`grep: ${nm}: Permission denied`); code=2; } else fs.push({name:nm,text:m.text}); }); }); io.src.push({name:`파일 ${fs.length}개`,lines:fs.map(f=>f.name.split("/").at(-1))}); }
      else { const t=r.slice(1); if(!t.length&&io.in===null) throw new Bad("어느 파일에서 찾을지도 적어 주세요. 예) grep 빵 menu.txt"); fs=read(io,"grep",t); if(fs.length<t.length) code=2; }
      const many=(deep||r.length>2)&&!o.h; fs.forEach(f=>{ const ls=linesOf(f.text).map((l,i)=>[l,i+1]).filter(([l])=>re.test(l)!==!!o.v); if(ls.length){ hit=true; if(deep) touch(f.name,"찾았어요"); } if(o.q) return; if(o.l){ if(ls.length) io.out(f.name+"\n"); } else if(o.c) io.out((many?f.name+":":"")+ls.length+"\n"); else ls.forEach(([l,i])=>io.out((many?f.name+":":"")+(o.n?i+":":"")+l+"\n")); }); return code||(hit?0:1); },
    find:(a,io)=>{ const at=[]; let i=0; while(i<a.length&&a[i][0]!=="-") at.push(a[i++]); let nm=null, ty=null, ic=false; for(;i<a.length;i+=2){ const v=a[i+1]; if(a[i]==="-name"||a[i]==="-iname"){ if(v===undefined) throw new Bad(`missing argument to '${a[i]}'`); nm=v; ic=a[i]==="-iname"; } else if(a[i]==="-type"){ if(!/^[fd]$/.test(v||"")) throw new Bad("-type 뒤에는 f(파일)나 d(폴더)를 적어 주세요."); ty=v; } else throw new Bad(`unknown predicate '${a[i]}'`); }
      const re=nm!==null&&new RegExp("^"+nm.replace(/[.+^${}()|\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$",ic?"iu":"u"); let code=0;
      for(const p of at.length?at:["."]){ const n=get(p); if(!n){ io.err(`find: '${p}': No such file or directory`); code=1; continue; } walk(p.replace(/(.)\/$/,"$1"),n,(q,m)=>{ for(let k=abs(q);k.length>1;k=split(k)[0]) sh.known.add(k); const base=q==="."?".":q.split("/").at(-1)||q; if((!re||re.test(base))&&(!ty||(ty==="d")===!!m.d)){ io.out(q+"\n"); if(re) touch(q,"찾았어요"); } }); } return code; },
    wc:(a,io)=>{ const {o,r}=opt(a,"lwc"), keys=["l","w","c"].filter(k=>o[k]), ks=keys.length?keys:["l","w","c"], fs=read(io,"wc",r); if(!fs.length) return 1; const ct=f=>({l:(f.text.match(/\n/g)||[]).length,w:(f.text.match(/\S+/g)||[]).length,c:bytes(f.text)}), all=fs.map(ct), tot={l:0,w:0,c:0}; all.forEach(x=>{ for(const k in tot) tot[k]+=x[k]; });
      const W=ks.length===1&&fs.length===1?1:r.length?String(tot.c).length:7, pr=(x,n)=>io.out(ks.map(k=>String(x[k]).padStart(W)).join(" ")+(n?" "+n:"")+"\n"); all.forEach((x,i)=>pr(x,fs[i].name)); if(fs.length>1) pr(tot,"total"); return fs.length<r.length?1:0; },
    sort:(a,io)=>{ const {o,r}=opt(a,"rnu","kt"), ls=read(io,"sort",r).flatMap(f=>linesOf(f.text)), num=s=>{ const m=s.match(/^\s*(-?\d*\.?\d+)/); return m?+m[1]:0; }; const kn=o.k?parseInt(o.k):0, n=o.n||/n/.test(o.k||""), rev=o.r||/r/.test(o.k||""); const key=s=>{ if(!kn) return s; if(o.t) return s.split(o.t).slice(kn-1).join(o.t); const m=s.match(/\s*\S+/g)||[]; return m.slice(kn-1).join(""); };
      const main=(x,y)=>n?num(key(x))-num(key(y)):byCode(key(x),key(y)); ls.sort((x,y)=>{ const m=main(x,y); return m?(rev?-m:m):o.u?0:(o.r?-1:1)*byCode(x,y); }); const out=o.u?ls.filter((l,i)=>!i||main(l,ls[i-1])!==0):ls; if(out.length) io.out(out.join("\n")+"\n"); },
    uniq:(a,io)=>{ const {o,r}=opt(a,"cdu"), g=[]; read(io,"uniq",r.slice(0,1)).flatMap(f=>linesOf(f.text)).forEach(l=>g.length&&g.at(-1)[0]===l?g.at(-1)[1]++:g.push([l,1])); g.filter(x=>(!o.d||x[1]>1)&&(!o.u||x[1]===1)).forEach(([l,n])=>io.out((o.c?String(n).padStart(7)+" ":"")+l+"\n")); },
    cut:(a,io)=>{ const {o,r}=opt(a,"","df"); if(!o.f) throw new Bad("몇 번째 칸인지 -f로 적어 주세요. 예) cut -d' ' -f1"); const d=o.d??"\t", want=o.f.split(",").flatMap(x=>{ const [s,e]=x.split("-"); return x.includes("-")?Array.from({length:(+e||99)-(+s||1)+1},(_,i)=>(+s||1)+i):[+s]; }); read(io,"cut",r).flatMap(f=>linesOf(f.text)).forEach(l=>io.out((l.includes(d)?l.split(d).filter((_,i)=>want.includes(i+1)).join(d):l)+"\n")); },
    chmod:(a,io)=>{ const [m,...r]=a; if(!m) throw new Bad("missing operand"); if(!r.length) throw new Bad(`missing operand after '${m}'`); let code=0; for(const p of r){ const n=get(p); if(!n){ io.err(`chmod: cannot access '${p}': No such file or directory`); code=1; continue; } if(n.owner!=="me"){ io.err(`chmod: changing permissions of '${p}': Operation not permitted`); code=1; continue; }
      if(/^[0-7]{3,4}$/.test(m)) n.mode=parseInt(m.slice(-3),8); else for(const part of m.split(",")){ const q=part.match(/^([ugoa]*)([+=-])([rwx]*)$/); if(!q) throw new Bad(`invalid mode: '${m}'`); const bits=[...q[3]].reduce((b,c)=>b|({r:4,w:2,x:1})[c],0), who=!q[1]||q[1].includes("a")?"ugo":q[1]; for(const w of who){ const s=({u:6,g:3,o:0})[w], b=(!q[1]&&q[2]==="+"&&w!=="u"?bits&5:bits)<<s; n.mode=q[2]==="+"?n.mode|b:q[2]==="-"?n.mode&~b:(n.mode&~(7<<s))|b; } } touch(p,"권한 "+n.mode.toString(8).padStart(3,"0")); } return code; },
    ps:(a,io)=>{ const all=/a|e/.test(a[0]||""); if(all){ io.out("USER   PID %CPU COMMAND\n"); sh.procs.forEach(p=>io.out(`${p.user.padEnd(5)}${String(p.pid).padStart(5)} ${p.cpu.toFixed(1).padStart(4)} ${p.cmd}\n`)); } else { io.out("  PID CMD\n"); sh.procs.filter(p=>p.cmd==="bash").forEach(p=>io.out(`${String(p.pid).padStart(5)} ${p.cmd}\n`)); io.out(" 1200 ps\n"); } },
    kill:(a,io)=>{ let sig="15"; const r=a.filter(t=>/^-\w+$/.test(t)?(sig=t.slice(1).replace(/^SIG/,""),false):true), hard=/^(9|KILL)$/.test(sig); if(!/^(0|1|HUP|2|INT|9|KILL|15|TERM)$/.test(sig)) throw new Bad("이 연습장에는 없는 신호예요. kill 번호나 kill -9 번호를 써 주세요."); if(!r.length) throw new Bad("멈출 프로그램의 번호(PID)를 적어 주세요. 예) kill 934"); let code=0; for(const t of r){ const p=sh.procs.find(p=>String(p.pid)===t); if(!/^\d+$/.test(t)){ io.err(`bash: kill: ${t}: arguments must be process or job IDs`); code=1; } else if(!p){ io.err(`bash: kill: (${t}) - No such process`); code=1; } else if(p.user!=="me"){ io.err(`bash: kill: (${t}) - Operation not permitted`); code=1; } else if(sig==="0") continue; else if(p.cmd==="bash") io.note("지금 쓰고 있는 셸이에요. 연습을 위해 그대로 둘게요."); else if(p.deaf&&!hard) io.note(`${p.cmd}: 신호를 무시했어요. 강제로 멈추려면 kill -9 ${t}`); else sh.procs=sh.procs.filter(q=>q!==p); } return code; },
    pkill:(a,io)=>{ const hard=a.includes("-9"), n=a.filter(t=>t[0]!=="-")[0]; if(!n) throw new Bad("이름을 적어 주세요. 예) pkill mixer"); const m=sh.procs.filter(p=>p.cmd.includes(n)&&p.user==="me"&&p.cmd!=="bash"); if(!m.length) return 1; return CMD.kill([...(hard?["-9"]:[]),...m.map(p=>String(p.pid))],io)||0; },
    history:(a,io)=>sh.hist.forEach((l,i)=>io.out(`${String(i+1).padStart(5)}  ${l}\n`)),
    help:(a,io)=>io.out("쓸 수 있는 명령어:\n"+Object.keys(MAN).join(" ")+"\n자세히: man 명령어\n"),
    man:(a,io)=>{ if(!a[0]) throw new Bad("어떤 명령어가 궁금한지 적어 주세요. 예) man ls"); if(!MAN[a[0]]) { io.err(`No manual entry for ${a[0]}`); return 16; } io.out(`${a[0]}: ${MAN[a[0]]}\n`); },
    sudo:(a,io)=>{ io.note("sudo는 관리자 권한으로 실행하는 명령이에요. 이 연습장에서는 쓸 수 없어요."); return 1; },
    bash:(a,io)=>{ const n=get(a[0]||""); if(!a[0]) throw new Bad("스크립트 파일 이름을 적어 주세요."); if(!n) throw new Bad(`${a[0]}: No such file or directory`); if(n.d) throw new Bad(`${a[0]}: Is a directory`); if(!can(n,"r")) throw new Bad(`${a[0]}: Permission denied`); return script(n,io); }
  };
  let depth=0;
  function script(n,io){ if(depth>4) throw new Bad("스크립트가 자기 자신을 계속 불러서 멈췄어요."); depth++; try{ for(const l of linesOf(n.text)) exec(l,io,true); } finally { depth--; } return sh.code; }
  // 글을 단어와 기호로 나누기. 따옴표 밖의 * ? 는 따로 표시해 둬요.
  function lex(s){ const T=[]; let w=null, g=false, v0=0; const put=(c)=>{ w=(w??"")+c; }, flush=()=>{ if(w!==null) T.push({w,g}); w=null; g=false; };
    const vari=i=>{ const m=s.slice(i).match(/^\$([A-Za-z_]\w*|\?)/); if(!m) return 0; const v={HOME,USER:"me",PWD:sh.cwd,"?":"\ue002"}[m[1]]; if(v) put(v); return m[0].length; };
    for(let i=0;i<s.length;i++){ const c=s[i];
      if(c==="'"){ const e=s.indexOf("'",i+1); if(e<0) throw new Bad("따옴표(')를 닫아 주세요."); put(s.slice(i+1,e)); i=e; }
      else if(c==='"'){ put(""); for(i++;s[i]!=='"';i++){ if(i>=s.length) throw new Bad('따옴표(")를 닫아 주세요.'); if(s[i]==="\\"&&/["\\$]/.test(s[i+1])){ put(s[++i]); continue; } const v=s[i]==="$"&&vari(i); if(v) i+=v-1; else put(s[i]); } }
      else if(c==="\\"){ put(s[++i]??""); } else if(/\s/.test(c)) flush();
      else if(c==="#"&&w===null) break;
      else if(c==="$"&&(v0=vari(i))) i+=v0-1;
      else if("|&;<>".includes(c)){ let op=c; if(c==="&"&&s[i+1]!=="&") throw new Bad("&(뒤에서 실행)는 이 연습장에 없어요."); if(s[i+1]===c&&c!=="<"&&c!==";") { op+=c; i++; } if(c===">"&&w==="2"){ w=null; op="2"+op; } flush(); T.push({op}); }
      else if(c==="~"&&w===null&&(!s[i+1]||/[\s/]/.test(s[i+1]))) put(HOME);
      else { if("*?".includes(c)){ g=true; put(c==="*"?"\ue000":"\ue001"); } else put(c); } }
    flush(); return T; }
  const plain=s=>s.replace(/\ue000/g,"*").replace(/\ue001/g,"?");
  function glob(t){ if(!t.g) return [t.w]; const rootd=t.w[0]==="/", ps=t.w.split("/").filter((x,i)=>x||i===0&&!rootd); let cur=[rootd?"/":""]; for(const seg of ps){ const nx=[]; for(const b of cur){ if(!/[\ue000\ue001]/.test(seg)){ const q=b+seg; if(get(q||".")) nx.push(q+"/"); continue; } const n=get(b||"."); if(!n?.d||!can(n,"r")) continue; const re=new RegExp("^"+seg.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\ue000/g,".*").replace(/\ue001/g,".")+"$","u"); names(n).forEach(k=>{ if((k[0]!=="."||seg[0]===".")&&re.test(k)) nx.push(b+k+"/"); }); } cur=nx; } const r=cur.map(x=>x.replace(/\/$/,"")).sort(byCode); return r.length?r:[plain(t.w)]; }
  function exec(line,io){
    const T=lex(line), list=[]; let pipe=[], cmd={w:[],r:[]}, op=";"; const endCmd=()=>{ if(!cmd.w.length&&!cmd.r.length) throw new Bad("기호 앞뒤에 명령어가 있어야 해요."); pipe.push(cmd); cmd={w:[],r:[]}; };
    if(!T.length) return;
    for(let i=0;i<T.length;i++){ const t=T[i]; if(!t.op){ cmd.w.push(...glob(t)); continue; } if(/>|</.test(t.op)){ const f=T[++i]; if(!f||f.op) throw new Bad(`${t.op} 뒤에 파일 이름을 적어 주세요.`); cmd.r.push([t.op,glob(f)[0]]); } else if(t.op==="|") endCmd(); else { endCmd(); list.push([op,pipe]); pipe=[]; op=t.op; } }
    if(cmd.w.length||cmd.r.length){ endCmd(); list.push([op,pipe]); } else if(op!==";"||pipe.length) throw new Bad("기호 뒤에 명령어를 더 적어 주세요.");
    for(const [o,p] of list){ if(o==="&&"&&sh.code!==0||o==="||"&&sh.code===0) continue; runPipe(p,io); }
  }
  function runPipe(p,io){
    let data=io.sub?io.in??null:null; const top=!io.sub; if(top) sh.last.stages=[];
    const code0=String(sh.code); p.forEach(c=>{ c.w=c.w.map(w=>w.replace(/\ue002/g,code0)); });
    p.forEach((c,i)=>{
      let out="", redir=null, quiet=false; const st={argv:c.w,src:[]}, me={in:data,src:st.src,sub:true,clear:io.clear,note:io.note,out:s=>{ out+=s; },err:s=>{ if(!quiet) io.err(s); },tty:i===p.length-1&&!c.r.some(r=>r[0][0]===">")&&io.tty!==false};
      const name=c.w[0]; sh.code=0;
      try{
        for(const [o,f] of c.r){ if(o==="<"){ const n=get(f); if(!n) throw new Bad(`\0bash: ${f}: No such file or directory`); if(n.d) throw new Bad(`\0bash: ${f}: Is a directory`); if(!can(n,"r")) throw new Bad(`\0bash: ${f}: Permission denied`); me.in=n.text; st.src.push({name:f,lines:linesOf(n.text)}); } else if(o[0]==="2") quiet=true; else { try{ put(f,"",o===">>"); }catch(e){ throw new Bad("\0bash: "+e.message); } redir=[f]; } }
        if(name!==undefined){ sh.ran.push(name);
          if(name.includes("/")){ const n=get(name); if(!n) throw new Bad(`\0bash: ${name}: No such file or directory`); if(n.d) throw new Bad(`\0bash: ${name}: Is a directory`); if(!can(n,"x")||!can(n,"r")) throw new Bad(`\0bash: ${name}: Permission denied`); touch(name,"실행했어요"); sh.code=script(n,me)||0; }
          else if(Object.hasOwn(CMD,name)) sh.code=CMD[name](c.w.slice(1),me)||0;
          else { sh.code=127; me.err(`bash: ${name}: command not found`); } }
      }catch(e){ if(!(e instanceof Bad)) throw e; sh.code=sh.code||1; const m=e.message; me.err(m[0]==="\0"?m.slice(1):`${name==="cd"?"bash: cd":name}: ${m}`); }
      if(redir){ const n=get(redir[0]); if(n&&!n.d) n.text+=out; st.to=redir[0]; st.file=n?linesOf(n.text):[]; st.out=linesOf(out); data=""; } else { st.out=linesOf(out); data=out; }
      if(top) sh.last.stages.push(st);
    });
    if(!p.at(-1).r.some(r=>r[0][0]===">")&&data) io.out(data);
  }
  // 한 줄 실행 → 화면에 보일 줄들
  sh.run=line=>{ const log=[]; let wiped=false; sh.hist.push(line); sh.last={line,stages:[],touch:new Map(),gone:null}; sh.looked=null; let out="";
    const flush=()=>{ if(out) log.push({c:"out",t:out.replace(/\n$/,"")}); out=""; };
    const io={in:null,out:s=>{ out+=s; },err:s=>{ flush(); log.push({c:"err",t:s}); },note:s=>{ flush(); log.push({c:"note",t:s}); },clear:()=>{ wiped=true; out=""; log.length=0; }};
    try{ exec(line,io); }catch(e){ if(!(e instanceof Bad)) throw e; sh.code=2; io.err(e.message.replace("\0","")); } flush();
    const er=log.filter(l=>l.c==="err").at(-1), h=er&&HINTS.find(([r])=>r.test(er.t)); if(h) log.push({c:"note",t:h[1]});
    while(!get(sh.cwd)){ sh.cwd=split(sh.cwd)[0]; if(get(sh.cwd)) log.push({c:"note",t:"있던 폴더가 사라져서 위 폴더로 나왔어요."}); }
    sh.last.out=log.filter(l=>l.c==="out").map(l=>l.t).join("\n"); sh.last.err=!!er; return {log,wiped}; };
  Object.assign(sh,{get,abs,tilde,split,join,names}); return sh;
}

/* ═════════ 그림 ═════════ */
const MONO='"JetBrains Mono","D2Coding",Consolas,ui-monospace,monospace';
const monoW=(t,s=16)=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)<256?.62:1.12)*s,0);
const cutText=(t,n)=>{ let w=0, o=""; for(const c of t){ w+=c.charCodeAt(0)<256?.6:1; if(w>n) return o+"…"; o+=c; } return o; };
const me=(x,y,z)=>({id:"me",x,y,z,w:30,d:24,h:38,face:"나",fs:16,tone:"sun"});

// 폴더 나무: 지금까지 본 것만 그려요.
function treeScene(S,{all}={}){
  const sh=S.sh, B=[], W=[], L=[], base=sh.cwd===HOME||sh.cwd.startsWith(HOME+"/")?HOME:"/"; let slot=0, n=0;
  const go=(path,node,depth,parent)=>{
    const id="n"+node.u, kids=node.d?sh.names(node).filter(k=>(all&&k[0]!==".")||sh.known.has(sh.join(path,k))):[], from=slot; n++;
    const label=path===HOME?"~ (me)":path==="/"?"/":path.split("/").at(-1), b={id,x:depth*184,y:0,z:0,w:Math.max(112,monoW(label)+(path===sh.cwd?78:24)),d:58,h:node.d?14:8,top:label,ts:16,delay:Math.min(n,12)*50};
    B.push(b); if(parent) W.push({from:parent,to:id,tone:"solid"});
    if(kids.length) kids.forEach(k=>go(sh.join(path,k),node.kids[k],depth+1,id)); else slot++;
    b.y=(from+slot-1)/2*80; const mark=sh.last?.touch.get(path); b.tone="mono "+(path===sh.cwd?"sun":mark?"sun":node.d?"acc":"");
    if(path===sh.cwd) B.push(me(b.x+4,b.y+31,b.h));
  };
  go(base,sh.get(base),0,null); return {B,W,L};
}
// 지금 폴더 안: 큰 판이 폴더, 위에 놓인 것이 안에 든 것
function roomScene(S){
  const sh=S.sh, node=sh.get(sh.cwd), list=sh.names(node).filter(k=>k[0]!=="."||sh.known.has(sh.join(sh.cwd,k))), B=[], L=[], W=[];
  const cols=list.length>6?4:3, TW=Math.max(116,...list.map(k=>monoW(k)+22)), rows=Math.max(1,Math.ceil(list.length/cols)), sw=cols*(TW+14)+14, sd=rows*84+62, x0=-sw/2, y0=-sd/2;
  B.push({id:"n"+node.u,x:x0,y:y0,z:0,w:sw,d:sd,h:24,face:sh.cwd===HOME?"~ (내 집 폴더)":sh.tilde(sh.cwd),fs:17,tone:"dark mono"}, me(x0+14,y0+sd-36,24));
  list.forEach((k,i)=>{ const n=node.kids[k], path=sh.join(sh.cwd,k), mark=sh.last?.touch.get(path), lock=!(n.mode&0o400)||n.owner!=="me"&&!(n.mode&4);
    const b={id:"n"+n.u,x:x0+14+i%cols*(TW+14),y:y0+14+Math.floor(i/cols)*84,z:24,w:TW,d:60,h:n.d?26:8+Math.min(18,linesOf(n.text).length*1.5),top:k,ts:16,tone:"mono "+(mark?"sun":lock?"bad":n.d?"acc":""),delay:i*45}; B.push(b); });
  const chain=[]; if(sh.cwd!==HOME) for(let p=sh.split(sh.cwd)[0];;p=sh.split(p)[0]){ chain.unshift(p); if(p===HOME||p==="/") break; }
  chain.forEach((p,i)=>{ const n=sh.get(p), t=p===HOME?"~":p==="/"?"/":p.split("/").at(-1); B.push({id:"n"+n.u,x:x0+i*150,y:y0-125,z:0,w:112,d:58,h:14,top:t,ts:16,tone:"mono acc"}); });
  chain.forEach((p,i)=>{ const a=x0+i*150+56; W.push(i<chain.length-1?{p:[[a+56,y0-96,2],[a+94,y0-96,2]],tone:"solid"}:{p:[[a,y0-66,2],[a,y0-6,2]],tone:"solid",arrow:1}); });
  return {B,L,W};
}
// 파이프: 명령어마다 나온 줄을 앞에 늘어놓아요.
function pipeScene(S){
  const st=S.sh.last.stages, cols=[], B=[], L=[], W=[], MAX=10;
  st.forEach((s,i)=>{ const names=s.src.map(f=>f.name); if(i===0) s.src.slice(0,2).forEach(f=>cols.push({h:f.name.split("/").at(-1),l:f.lines,tone:""}));
    cols.push({h:s.argv.filter(a=>!names.includes(a)).join(" "),l:s.out,tone:"acc"}); if(s.to) cols.push({h:s.to,l:s.file,tone:"sun"}); });
  let x=0; cols.forEach((c,i)=>{
    const head=cutText(c.h,14), rows=c.l.slice(0,c.l.length>MAX?MAX-1:MAX).map(t=>cutText(t.trim().replace(/\t/g," "),i===cols.length-1?17:11)); if(c.l.length>MAX) rows.push(`… ${c.l.length-MAX+1}줄 더`);
    const w=Math.max(86,monoW(head)+24,...rows.map(t=>monoW(t,15)+20)), b={id:"h"+i+"_"+c.h,x,y:-66,z:0,w,d:40,h:44,face:head,fs:16,tone:"mono "+c.tone,delay:i*160};
    B.push(b); L.push(above(b,c.l.length+"줄",{tone:i===cols.length-1?"":"mute",dy:-20}));
    rows.forEach((t,j)=>B.push({id:`r${i}_${j}_${t}`,x,y:j*36,z:0,w,d:30,h:7,top:t,ts:15,tone:"mono"+(i===cols.length-1?" sun":""),delay:i*160+80+j*35}));
    if(i) W.push({p:[[x-44,-46,2],[x-5,-46,2]],tone:"solid",arrow:1}); x+=w+50; });
  return {B,L,W};
}
const FILTER=/^(grep|sort|uniq|wc|head|tail|cut)$/;
const autoScene=S=>{ const l=S.sh.last; return l&&l.stages.length&&!l.err&&(l.stages.length>1||FILTER.test(l.stages[0].argv[0])&&l.stages[0].out.length)?pipeScene(S):roomScene(S); };

/* ═════════ 레슨 틀 ═════════ */
const LEGEND="연습용 가상 컴퓨터예요. 내 컴퓨터의 파일은 바뀌지 않아요.";
// 방금 한 일을 한마디로: 노란색으로 칠한 파일이 무엇인지 알려 줘요.
const justNow=S=>{ const l=S.sh.last, t=l?[...l.touch]:[]; if(!l) return ["친 명령","아직 없어요",0]; if(l.err) return ["방금","오류가 났어요",0]; if(t.length) return ["방금",(t.length>1&&t.every(x=>x[1]===t[0][1])?`${t.length}개`:t.at(-1)[0].split("/").at(-1))+" · "+t.at(-1)[1],1]; return l.gone?["방금",l.gone.split("/").at(-1)+" · 지웠어요",1]:["친 명령",S.sh.hist.length+"개",0]; };
const prompt=S=>S.sh.tilde(S.sh.cwd)+" $";
function lesson({world,procs,at,...o}){
  return {legend:LEGEND,real:"실제로는",init:()=>({step:0,sh:null,log:[],ok:false,mode:0o644,who:0,file:0}),
    enter:S=>{ const s=o.steps[S.step]; S.sh=makeShell((s.world||world)(),{cwd:s.at||at||HOME,procs}); (s.known||[]).forEach(p=>S.sh.known.add(p)); S.log=[]; S.ok=false; },
    acts:{run:(S,v)=>{ if(!v.trim()) return; const p=prompt(S), r=S.sh.run(v.trim()); S.log=r.wiped?[]:[...S.log,{c:"cmd",t:v.trim(),p},...r.log].slice(-60); if(!S.ok&&cur.steps[S.step].ok?.(S)) S.ok=true; }},
    hud:S=>[["지금 있는 곳",S.sh.tilde(S.sh.cwd),0],justNow(S),...(o.steps[S.step].ok?[["목표",S.ok?"달성!":"도전 중",S.ok]]:[])],...o};
}
const lab=o=>({k:"직접 해보기",scene:autoScene,...o,
  c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run",prompt(S))}${ctl(chips("눌러서 실행하기","run",o.chips))}`});
const out=S=>S.sh.last?.out||"", did=(S,re)=>S.sh.hist.some(l=>re.test(l));
// 위 화살표로 앞서 친 명령 다시 꺼내기
let hpos=0; document.addEventListener("keydown",e=>{ if(!e.target.closest?.(".term")) return; const h=S.sh?.hist||[]; if(e.key==="ArrowUp"||e.key==="ArrowDown"){ e.preventDefault(); hpos=Math.max(0,Math.min(h.length,hpos+(e.key==="ArrowUp"?1:-1))); e.target.value=h[h.length-hpos]||""; } else if(e.key==="Enter") hpos=0; });

/* ═════════ 1. 폴더 속 돌아다니기 ═════════ */
const W1=()=>D({home:D({me:D({
  kitchen:D({oven:D({"bread.txt":F("노릇노릇 구워지는 중\n")}),"menu.txt":F("크림빵\n소금빵\n")}),
  garden:D({"herbs.txt":F("바질\n로즈마리\n"),".key":F("다락방 열쇠는 화분 밑에!\n")}),
  attic:D({box:D({"map.txt":F("보물은 빵집 지하에 있다.\n")})})})})});
const T1=lesson({id:"move",title:"폴더 속 돌아다니기",sub:"글자만으로 컴퓨터 속 폴더를 걸어 다녀 봐요.",world:W1,
  goals:[["터미널과 셸이 하는 일",0],["지금 위치 확인하기",1],["둘러보고 들어가기",3],["주소로 한 번에 가기",5],["숨은 파일 보기",6]],
  steps:[
    {n:"터미널",k:"개념",h:"글로 부탁하는 창이에요",
     b:`<p>터미널은 마우스 대신 <b>글로 컴퓨터에 부탁하는 창</b>이에요. 내가 친 글을 읽고 실행해 주는 프로그램을 <b>셸</b>이라고 해요.</p><p>명령어는 보통 ‘무엇을 할지’와 ‘무엇에게 할지’로 이루어져요. <b>cat menu.txt</b>는 ‘menu.txt를 보여 줘’예요.</p>`,
     r:`리눅스에서는 bash, 요즘 맥에서는 zsh라는 셸을 기본으로 많이 써요.`,
     scene:()=>({B:[{id:"i",x:-270,y:-50,z:0,w:100,d:100,h:60,face:"나",fs:26,tone:"sun"},{id:"cm",x:-120,y:-28,z:0,w:134,d:56,h:40,face:"cat menu.txt",fs:15,tone:"mono",delay:150},{id:"s",x:70,y:-60,z:0,w:120,d:120,h:100,face:"셸",fs:32,tone:"acc",delay:300},{id:"c",x:260,y:-60,z:0,w:130,d:120,h:80,face:"컴퓨터",fs:26,tone:"dark",delay:450}],
       W:[{p:[[-165,0,2],[-125,0,2]],tone:"solid",arrow:1},{p:[[19,0,2],[65,0,2]],tone:"solid",arrow:1},{p:[[194,0,2],[255,0,2]],tone:"solid",arrow:1}],L:[{id:"l1",x:-52,y:0,z:40,dy:-30,text:"글로 부탁"},{id:"l2",x:130,y:0,z:100,dy:-40,text:"읽고 실행"}]})},
    lab({n:"여기가 어디",h:"지금 어디인지 물어봐요",b:`<p>터미널에서는 늘 <b>어떤 폴더 안에 서 있어요.</b> 노란 ‘나’가 있는 곳이에요. <b>pwd</b>로 주소를 물어봐요.</p>`,
     goal:"지금 있는 폴더의 주소를 알아내요.",yes:"/home/me에 있어요. 내 집 폴더라서 짧게 ~라고도 써요.",chips:["pwd","whoami"],ok:S=>S.sh.last.stages[0]?.argv[0]==="pwd"&&S.sh.cwd===HOME,scene:S=>treeScene(S)}),
    lab({n:"둘러보기",h:"무엇이 있는지 봐요",b:`<p><b>ls</b>는 폴더 안에 든 것을 보여 줘요. 그림에도 찾은 것만 나타나요.</p>`,
     goal:"집 폴더 안에 무엇이 있는지 봐요.",yes:"집 폴더 안에는 폴더가 세 개 있어요.",chips:["ls","ls kitchen","ls -l"],ok:S=>S.sh.looked===HOME,scene:S=>treeScene(S)}),
    lab({n:"들어가기",h:"폴더 안으로 들어가요",b:`<p><b>cd 폴더이름</b>으로 옮겨 가요. 들어간 다음 ls로 다시 둘러보세요.</p>`,known:["kitchen","garden","attic"].map(k=>HOME+"/"+k),
     goal:"kitchen에 들어가서 둘러봐요.",yes:"kitchen에 들어왔어요. 앞에 나오는 주소도 바뀌었죠?",chips:["cd kitchen","ls","pwd"],ok:S=>S.sh.cwd===HOME+"/kitchen"&&S.sh.known.has(HOME+"/kitchen/oven"),scene:S=>treeScene(S)}),
    lab({n:"돌아가기",h:"한 칸 위로, 또는 집으로",b:`<p><b>..</b>은 한 칸 위 폴더예요. 이름 없이 <b>cd</b>만 치면 어디서든 집으로 가고, <b>cd -</b>는 방금 있던 곳으로 돌아가요.</p>`,at:HOME+"/kitchen/oven",known:["kitchen","kitchen/oven","garden","attic"].map(k=>HOME+"/"+k),
     goal:"oven에서 나와 집(~)까지 돌아가요.",yes:"집에 도착했어요. cd만 쳐도 한 번에 올 수 있어요.",chips:["cd ..","cd","cd -"],ok:S=>S.sh.cwd===HOME,scene:S=>treeScene(S)}),
    lab({n:"주소로 가기",h:"주소를 이어 쓰면 한 번에 가요",b:`<p>폴더 사이를 <b>/</b>로 이어요. <b>attic/box</b>는 지금 자리에서 찾는 주소, <b>/home/me/attic</b>처럼 /로 시작하면 맨 위에서 찾는 주소예요.</p>`,known:["kitchen","garden","attic"].map(k=>HOME+"/"+k),
     goal:"attic 안의 box로 가서 파일을 찾아요.",yes:"두 칸을 한 번에 내려왔어요. cat map.txt로 읽어 볼 수도 있어요.",chips:["cd attic/box","ls","cat map.txt","cd /home/me/kitchen"],ok:S=>S.sh.cwd===HOME+"/attic/box"&&S.sh.known.has(HOME+"/attic/box/map.txt"),scene:S=>treeScene(S)}),
    lab({n:"숨은 파일",h:"점으로 시작하면 숨어요",b:`<p>이름이 <b>.</b>으로 시작하는 파일은 ls에 나오지 않아요. <b>ls -a</b>로 모두 봐요. -a처럼 뒤에 붙이는 걸 <b>옵션</b>이라고 해요.</p>`,at:HOME+"/garden",known:["kitchen","garden","attic"].map(k=>HOME+"/"+k),
     goal:"garden에 숨은 파일을 찾아요.",yes:".key를 찾았어요! .은 지금 폴더, ..은 위 폴더를 뜻해요.",chips:["ls","ls -a","cat .key"],ok:S=>S.sh.known.has(HOME+"/garden/.key"),scene:S=>treeScene(S)})
  ]});

/* ═════════ 2. 파일 읽고 만들기 ═════════ */
const MENU="크림빵 2500원\n소금빵 2000원\n단팥빵 1800원\n식빵 4000원\n바게트 3500원\n";
const DIARY=Array.from({length:30},(_,i)=>`${i+1}일째: ${["반죽을 망쳤다","소금을 두 번 넣었다","드디어 부풀었다","손님이 웃었다","새 오븐이 왔다"][i%5]}`).join("\n")+"\n";
const OLD="여름 한정: 복숭아 타르트\n";
const W2=()=>D({home:D({me:D({"menu.txt":F(MENU),"diary.txt":F(DIARY),"old.txt":F(OLD),"junk.tmp":F("쓸모없는 임시 파일\n"),recipes:D({"bread.txt":F("밀가루 500g\n물 320g\n소금 10g\n")})})})});
const T2=lesson({id:"files",title:"파일 읽고 만들기",sub:"파일을 읽고, 만들고, 옮기고, 지워 봐요.",world:W2,
  goals:[["파일 내용 보기",1],["폴더와 파일 만들기",2],["> 와 >>의 차이",3],["복사와 이름 바꾸기",4],["조심해서 지우기",5]],
  steps:[
    lab({n:"읽기",h:"파일 내용을 봐요",b:`<p>검은 판이 지금 폴더, 위에 놓인 것이 그 안에 든 파일과 폴더예요. <b>cat 파일이름</b>으로 내용을 봐요.</p>`,
     goal:"menu.txt를 읽고 소금빵 값을 알아내요.",yes:"소금빵은 2000원이에요. 읽은 파일은 노란색이 돼요.",chips:["ls","cat menu.txt","cat recipes"],ok:S=>out(S).includes("소금빵 2000원")}),
    lab({n:"앞뒤만 보기",h:"긴 파일은 앞이나 뒤만 봐요",b:`<p>diary.txt는 30줄이에요. <b>head</b>는 앞부분, <b>tail</b>은 뒷부분만 보여 줘요. <b>-n 3</b>은 3줄이라는 뜻이에요.</p>`,
     goal:"diary.txt의 마지막 3줄만 봐요.",yes:"마지막 3줄만 나왔어요. 새 글이 뒤에 쌓이는 기록을 볼 때 편해요.",chips:["head -n 3 diary.txt","tail -n 3 diary.txt"],ok:S=>/^28일째.*\n29일째.*\n30일째.*$/.test(out(S))}),
    lab({n:"만들기",h:"폴더와 빈 파일을 만들어요",b:`<p><b>mkdir</b>은 폴더를, <b>touch</b>는 빈 파일을 만들어요. 이미 있는 파일이면 내용은 두고 시각만 바꿔요. 주소를 쓰면 다른 폴더 안에도 만들 수 있어요.</p>`,
     goal:"cakes 폴더를 만들고, 그 안에 choco.txt를 만들어요.",yes:"폴더와 파일이 생겼어요.",chips:["mkdir cakes","touch cakes/choco.txt","cd cakes"],ok:S=>S.sh.get(HOME+"/cakes")?.d&&S.sh.get(HOME+"/cakes/choco.txt")?.text!==undefined}),
    lab({n:"글 써넣기",h:"나온 글을 파일에 담아요",b:`<p><b>echo</b>는 글을 화면에 내보내요. 뒤에 <b>&gt;</b>를 붙이면 화면 대신 파일에 들어가요. <b>&gt;</b>는 <b>덮어쓰고</b>, <b>&gt;&gt;</b>는 끝에 더해요.</p>`,
     goal:"shop.txt에 두 줄 이상 적어요.",yes:"두 줄 이상 들어갔어요.",chips:["echo 우유 > shop.txt","echo 버터 >> shop.txt","cat shop.txt"],ok:S=>linesOf(S.sh.get(HOME+"/shop.txt")?.text||"").length>=2,scene:roomScene}),
    lab({n:"복사와 이동",h:"복사하고, 이름을 바꿔요",b:`<p><b>cp 원본 새것</b>은 복사, <b>mv 원본 새것</b>은 옮기기예요. 같은 폴더 안에서 옮기면 이름 바꾸기가 돼요.</p>`,
     goal:"menu.txt를 recipes에 복사하고, old.txt의 이름을 summer.txt로 바꿔요.",yes:"복사본은 새로 생겼고, old.txt는 이름만 바뀌었어요.",chips:["cp menu.txt recipes","mv old.txt summer.txt","ls recipes"],ok:S=>S.sh.get(HOME+"/recipes/menu.txt")?.text===MENU&&!!S.sh.get(HOME+"/menu.txt")&&S.sh.get(HOME+"/summer.txt")?.text===OLD&&!S.sh.get(HOME+"/old.txt")}),
    lab({n:"지우기",h:"rm에는 휴지통이 없어요",b:`<p><b>rm</b>으로 지운 파일은 <b>되돌릴 수 없어요.</b> 지우기 전에 ls로 이름을 먼저 확인해요. 폴더는 rm -r로 지워요.</p>`,
     goal:"junk.tmp만 지우고 나머지는 지켜요.",yes:"*.tmp의 *는 ‘어떤 글자든, 몇 글자든’이에요.",chips:["ls *.tmp","rm junk.tmp","rm recipes"],ok:S=>!S.sh.get(HOME+"/junk.tmp")&&["menu.txt","diary.txt","old.txt","recipes/bread.txt"].every(f=>S.sh.get(HOME+"/"+f))})
  ]});

/* ═════════ 3. 찾아내고 이어 붙이기 ═════════ */
const ORDERS="크림빵\n소금빵\n크림빵\n단팥빵\n소금빵\n크림빵\n식빵\n단팥빵\n소금빵\n크림빵\n";
const W3=()=>D({home:D({me:D({"orders.txt":F(ORDERS),"menu.txt":F(MENU),shelf:D({flour:D({"wheat.txt":F("강력분\n")}),jars:D({"jam.txt":F("딸기잼\n"),"lost-key.txt":F("창고 열쇠 번호는 0427\n")}),"list.md":F("선반 정리 목록\n")})})})});
const T3=lesson({id:"pipe",title:"찾아내고 이어 붙이기",sub:"작은 명령을 이어 붙여 큰 질문에 답해요.",world:W3,
  goals:[["원하는 줄만 골라내기",0],["명령을 이어 붙이는 파이프",1],["세어서 순위 매기기",3],["결과를 파일로 남기기",4],["이름으로 파일 찾기",5]],
  steps:[
    lab({n:"골라내기",h:"원하는 줄만 골라요",b:`<p>orders.txt에는 오늘 주문이 한 줄에 하나씩 있어요. <b>grep 글자 파일</b>은 그 글자가 든 줄만 골라내요.</p>`,
     goal:"크림빵 주문만 골라내요.",yes:"크림빵 줄 4개만 남았어요.",chips:["cat orders.txt","grep 크림빵 orders.txt","grep -n 식빵 orders.txt"],ok:S=>out(S)==="크림빵\n크림빵\n크림빵\n크림빵",scene:S=>S.sh.last?.stages[0]?.out.length?pipeScene(S):roomScene(S)}),
    lab({n:"이어 붙이기",h:"|로 다음 명령에 넘겨요",b:`<p><b>|</b>(파이프)는 앞 명령에서 나온 줄을 <b>화면 대신 다음 명령</b>에 넘겨요. <b>wc -l</b>은 줄 수를 세요.</p>`,
     goal:"grep과 wc를 이어 소금빵 주문이 몇 개인지 알아내요.",yes:"3개예요. grep이 고른 줄을 wc가 받아서 셌어요.",chips:["wc -l orders.txt","grep 소금빵 orders.txt | wc -l"],ok:S=>out(S).trim()==="3"&&S.sh.last.stages.length>1&&/grep.*소금빵/.test(S.sh.last.line)}),
    lab({n:"묶어서 세기",h:"줄을 세우면 셀 수 있어요",b:`<p><b>uniq -c</b>는 <b>나란히 붙은</b> 같은 줄을 묶어 세요. 그래서 먼저 <b>sort</b>로 같은 줄끼리 모아야 해요.</p>`,
     goal:"빵마다 주문이 몇 개인지 세요.",yes:"빵 4가지가 한 번씩만 나오고, 앞에 개수가 붙었어요.",chips:["uniq -c orders.txt","sort orders.txt","sort orders.txt | uniq -c"],ok:S=>linesOf(out(S)).length===4&&/4 크림빵/.test(out(S))&&/3 소금빵/.test(out(S))}),
    lab({n:"순위 매기기",h:"네 개를 이어 순위를 만들어요",b:`<p><b>sort -rn</b>은 숫자가 큰 것부터, <b>head</b>는 앞에서 몇 줄만 남겨요.</p>`,
     goal:"가장 많이 팔린 빵 2가지를 뽑아요.",yes:"크림빵 4개, 소금빵 3개! 작은 명령 네 개로 순위표를 만들었어요.",chips:["sort orders.txt | uniq -c | sort -rn","sort orders.txt | uniq -c | sort -rn | head -n 2"],ok:S=>/^4 크림빵\n\s*3 소금빵$/.test(out(S).trim())}),
    lab({n:"파일로 남기기",h:"결과를 파일에 담아요",b:`<p>맨 뒤에 <b>&gt; 파일이름</b>을 붙이면 마지막 결과가 파일로 들어가요. 화면에는 아무것도 안 나오는 게 정상이에요.</p>`,
     goal:"빵 종류를 정리해서 kinds.txt에 담아요.",yes:"kinds.txt에 4줄이 담겼어요.",chips:["sort orders.txt | uniq","sort orders.txt | uniq > kinds.txt","cat kinds.txt"],ok:S=>linesOf(S.sh.get(HOME+"/kinds.txt")?.text||"").map(l=>l.trim().replace(/^\d+ /,"")).sort().join()==="단팥빵,소금빵,식빵,크림빵",scene:S=>S.sh.last?.stages[0]?.out.length?pipeScene(S):roomScene(S)}),
    lab({n:"파일 찾기",h:"어디 있는지 모를 때는 find",b:`<p>grep은 파일 <b>안의 글</b>을, <b>find</b>는 파일의 <b>이름</b>을 찾아요. <b>.</b>은 지금 폴더예요. find는 거기서 시작해 아래 폴더까지 모두 찾아요.</p>`,
     goal:"이름에 key가 들어간 파일을 찾아서 읽어요.",yes:"창고 열쇠 번호는 0427이에요.",chips:["find . -name \"*.txt\"","find . -name \"*key*\"","cat shelf/jars/lost-key.txt"],ok:S=>out(S).includes("0427"),scene:S=>treeScene(S,{all:S.sh.hist.some(l=>/^find/.test(l))})})
  ]});

/* ═════════ 4. 권한과 프로세스 ═════════ */
const W4=()=>D({home:D({me:D({"open.sh":F("#!/bin/bash\necho 빵집 문이 열렸어요!\n"),"menu.txt":F(MENU),"diary.txt":F(DIARY,0o600)})}),vault:D({"gold.txt":F("금고 비밀번호\n",0o600,"root")},0o755,"root")});
const PROCS=[{pid:1,user:"root",cmd:"init",cpu:0},{pid:812,user:"me",cmd:"bash",cpu:.1},{pid:934,user:"me",cmd:"mixer",cpu:97},{pid:1021,user:"me",cmd:"timer",cpu:1.2},{pid:1100,user:"me",cmd:"radio",cpu:6,deaf:1}];
const PF=[["menu.txt",0o644],["diary.txt",0o600],["open.sh",0o755]], WHO=["주인","그룹","나머지"], RWX=[["r","읽기"],["w","쓰기"],["x","실행"]];
const bitsText=m=>[6,3,0].map(s=>"rwx".split("").map((c,i)=>(m>>s)&(4>>i)?c:"-").join("")).join("");
function bitScene(mode,hit){ const B=[], L=[]; WHO.forEach((w,g)=>{ const s=6-g*3, x=-330+g*230; RWX.forEach(([c],i)=>{ const on=(mode>>s)&(4>>i); B.push({id:`b${g}${i}`,x:x+i*64,y:-32,z:0,w:56,d:64,h:on?24:8,top:c,ts:26,tone:"mono "+(on?"acc":""),...(hit?{hit:["mode",mode^((4>>i)<<s)]}:{})}); });
    const n={id:"g"+g,x,y:56,z:0,w:184,d:50,h:8,top:w,ts:19,tone:"sun"}; B.push(n); L.push({id:"v"+g,x:x+92,y:0,z:24,dy:-76,text:`${[0,1,2].map(i=>(mode>>s)&(4>>i)||0).join(" + ")} = ${(mode>>s)&7}`}); }); return {B,L}; }
function procScene(S){ const B=[], L=[], ps=S.sh.procs, see=S.sh.ran.includes("ps")||S.sh.ran.includes("kill")||S.sh.ran.includes("pkill"); PROCS.forEach((p,i)=>{ const live=ps.some(q=>q.pid===p.pid), x=-330+i*132, b={id:"p"+p.pid,x,y:-45,z:0,w:100,d:90,h:live?34+p.cpu*1.5:8,face:live?p.cmd:"",top:live?"":"멈춤",ts:18,fs:18,tone:(live?p.cpu>50?"bad":p.user==="root"?"dark":"acc":"ghost")+" mono",delay:i*70,grow:1}; B.push(b); if(live) L.push(above(b,see?`${p.pid}번 · ${p.cpu}%`:"?",{tone:p.cpu>50?"bad":"mute"})); }); return {B,L}; }
const T4=lesson({id:"perm",title:"권한과 프로세스",sub:"누가 무엇을 할 수 있는지, 지금 무엇이 돌고 있는지 봐요.",world:W4,procs:PROCS,
  goals:[["rwx 읽는 법",0],["권한을 숫자로 쓰기",1],["스크립트 실행하기",2],["돌고 있는 프로그램 보기",3],["멈추라고 신호 보내기",4]],
  hud:S=>{ const s=S.step; if(s<2){ const m=s?S.mode:PF[S.file][1]; return [["글자로",bitsText(m),1],["숫자로",m.toString(8).padStart(3,"0"),1]]; } if(s===5) return [["나는",S.who?"root (관리자)":"me",1],["금고 파일",S.who?"읽을 수 있어요":"막혔어요",1]];
    return [...(s>2?[["돌고 있는 것",S.sh.procs.length+"개",1],["가장 바쁜 것",S.sh.ran.includes("ps")?Math.max(...S.sh.procs.map(p=>p.cpu))+"%":"–",0]]:[["open.sh 권한",bitsText(S.sh.get(HOME+"/open.sh")?.mode||0),1]]),["목표",S.ok?"달성!":"도전 중",S.ok]]; },
  steps:[
    {n:"rwx 읽기",k:"직접 해보기",h:"파일마다 출입 규칙이 있어요",b:`<p>파일에는 <b>주인, 그룹, 나머지 사람</b>이 각각 무엇을 할 수 있는지 적혀 있어요. <b>r</b>은 읽기, <b>w</b>는 쓰기, <b>x</b>는 실행이에요.</p>`,
     c:S=>ctl(picks("어떤 파일을 볼까요?","file",PF.map(f=>f[0]),S.file))+`<p>ls -l에서는 <b>-${bitsText(PF[S.file][1])}</b>로 보여요. ${["누구나 읽지만, 고치는 건 주인만 할 수 있어요.","주인만 읽고 쓸 수 있어요. 일기장이니까요.","주인은 모두 할 수 있고, 다른 사람은 읽고 실행만 해요."][S.file]}</p>`,
     r:`맨 앞 글자는 종류예요. -는 파일, d는 폴더를 뜻해요.`,scene:S=>bitScene(PF[S.file][1])},
    {n:"숫자로 쓰기",k:"직접 해보기",h:"세 칸을 더하면 숫자가 돼요",b:`<p>r은 4, w는 2, x는 1이에요. 켜진 것만 더하면 한 자리 숫자가 되고, 세 사람 몫을 이어 쓰면 <b>644</b> 같은 숫자가 돼요.</p><p>그림의 블록을 눌러 권한을 켜고 꺼 보세요.</p>`,
     c:S=>ctl(`<div class="lb">자주 쓰는 권한</div><div class="picks code">${[0o644,0o755,0o600,0o777].map(m=>`<button type="button" data-set="mode" data-val="${m}" aria-pressed="${S.mode===m}">${m.toString(8)}</button>`).join("")}</div>`)+`<p>명령으로 쓰면 <b>chmod ${S.mode.toString(8).padStart(3,"0")} 파일이름</b>이에요.${S.mode===0o777?" 777은 누구나 고칠 수 있어서 위험해요.":""}</p>`,scene:S=>bitScene(S.mode,true)},
    lab({n:"실행 권한",h:"실행하려면 x가 필요해요",b:`<p><b>open.sh</b>에는 명령어가 적혀 있어요. <b>./이름</b>으로 실행하는데, 처음에는 막혀요. <b>chmod +x</b>로 실행 권한을 주세요.</p>`,
     goal:"open.sh를 실행해서 빵집 문을 열어요.",yes:"문이 열렸어요! ls -l로 x가 생긴 것도 확인해 보세요.",chips:["./open.sh","ls -l open.sh","chmod +x open.sh"],ok:S=>out(S).includes("문이 열렸어요")&&S.sh.hist.at(-1).startsWith("./"),scene:roomScene}),
    lab({n:"프로세스",h:"지금 무엇이 돌고 있을까요",b:`<p>실행 중인 프로그램을 <b>프로세스</b>라고 해요. 저마다 번호(<b>PID</b>)가 있어요. 컴퓨터가 느려졌다면 누가 CPU를 많이 쓰는지 봐요.</p>`,
     goal:"CPU를 가장 많이 쓰는 프로그램의 번호를 찾아요.",yes:"mixer(934번)가 97%로 가장 많이 썼어요. 지금 바뀌는 모습은 top으로 봐요.",chips:["ps","ps aux","ps aux | grep mixer"],ok:S=>/934.*mixer/.test(out(S)),scene:procScene}),
    lab({n:"멈추기",h:"멈추라고 신호를 보내요",b:`<p><b>kill 번호</b>는 정리하고 끝내라는 신호를 보내요. 신호를 무시하면 <b>kill -9</b>로 강제로 끝내요. 저장할 틈이 없으니 마지막에만 써요.</p>`,
     goal:"mixer를 멈추고 timer는 그대로 둬요.",yes:"mixer가 멈췄어요. 고집 센 radio도 멈춰 보세요.",chips:["ps aux","kill 934","kill 1100","kill -9 1100"],ok:S=>!S.sh.procs.some(p=>p.pid===934)&&S.sh.procs.some(p=>p.pid===1021),scene:procScene}),
    {n:"관리자",k:"직접 해보기",h:"root는 모든 문을 열어요",b:`<p>리눅스에는 <b>root</b>라는 관리자 계정이 있어요. 거의 모든 파일을 읽고 바꿀 수 있어요. 평소에는 내 계정으로 일하고, 필요할 때만 명령 앞에 <b>sudo</b>를 붙여요.</p>`,
     c:S=>ctl(picks("누구로 열어 볼까요?","who",["me","root"],S.who))+`<p>${S.who?"root는 열 수 있어요. 그만큼 실수하면 컴퓨터 전체가 망가질 수도 있어요.":"gold.txt의 주인은 root이고 권한은 600이에요. 나머지 사람인 나는 읽을 수 없어요."}</p>`,
     scene:S=>({B:[{id:"u"+S.who,x:-230,y:-45,z:0,w:100,d:90,h:60,face:S.who?"root":"me",fs:24,tone:"mono "+(S.who?"dark":"sun")},{id:"gate",x:-10,y:-70,z:0,w:26,d:140,h:S.who?8:120,tone:S.who?"acc":"bad"},{id:"gold",x:130,y:-50,z:0,w:140,d:100,h:50,face:"gold.txt",fs:20,tone:"mono"}],W:[{p:[[-124,0,2],[S.who?124:-18,0,2]],tone:S.who?"acc":"bad",arrow:1}],L:[{id:"g",x:3,y:0,z:S.who?8:120,dy:-40,text:S.who?"통과":"권한 없음",tone:S.who?"sun":"bad"},{id:"gg",x:200,y:0,z:50,dy:-48,text:"주인 root · 600",tone:"mute"}]})}
  ]});

/* ═════════ 5. 사라진 레시피 사건 ═════════ */
const PEOPLE=[["mina","미나","계산",240,"9시 반에 집에 갔다고 말함"],["hajun","하준","반죽",265,"9시에 나가서 다시 오지 않았다고 말함"],["sora","소라","장식",265,"10시 20분에 앞치마를 가지러 잠깐 들렀다고 말함"],["doyun","도윤","배달",280,"10시쯤 배달 상자를 두고 갔다고 말함"],["jiwoo","지우","청소",235,"8시에 청소를 마쳤다고 말함"],["hyunwoo","현우","굽기",265,"9시 전에 오븐을 끄고 나갔다고 말함"]];
const DOOR="18:02 미나 들어옴\n18:10 하준 들어옴\n18:15 현우 들어옴\n19:30 지우 들어옴\n20:01 지우 나감\n20:52 현우 나감\n21:03 하준 나감\n21:31 미나 나감\n22:02 도윤 들어옴\n22:06 도윤 나감\n22:14 하준 들어옴\n22:20 소라 들어옴\n22:24 소라 나감\n23:01 하준 나감\n";
const CASE=HOME+"/case";
const W5=()=>D({home:D({me:D({case:D({
  "README.txt":F("[달빛 빵집 사건 기록]\n대회 전날 밤, 비밀 레시피가 사라졌다.\n기록 곳곳에 '단서'라고 적어 두었다.\n먼저 단서부터 모을 것!\n"),"door.log":F(DOOR),
  staff:D(Object.fromEntries(PEOPLE.map(([f,n,j,s,a])=>[f+".txt",F(`이름: ${n}\n맡은 일: ${j}\n신발: ${s}\n그날 밤: ${a}\n`)]))),
  shop:D({kitchen:D({"floor.txt":F("바닥에 물기가 조금 있다.\n단서: 밀가루 위에 265 신발 자국\n"),"oven.txt":F("오븐은 꺼져 있었다.\n")}),counter:D({"memo.txt":F("내일 쓸 잔돈을 챙길 것\n단서: 밤 10시가 넘어 주방 불이 켜짐\n")}),attic:D({".box":D({"recipe.txt":F("달빛 케이크\n밀가루 200g, 달걀 3개\n설탕 200g → 20g\n하준 메모: 설탕이 잘못 적혀 있어서 고쳤다. 아침에 몰래 돌려놓자!\n")}),"dust.txt":F("먼지뿐이다.\n")})}),
  "check.sh":F("#!/bin/bash\ngrep -q '^하준$' answer.txt && echo \"사건 해결! 하준은 훔친 게 아니라 틀린 설탕 양을 고치고 있었어요.\" || echo \"증거와 맞지 않아요. 단서를 다시 보세요.\"\n",0o755)})})})});
function board(level){ const B=[], L=[], keep=[()=>true,p=>["하준","소라","도윤"].includes(p[1]),p=>["하준","소라"].includes(p[1]),p=>p[1]==="하준"][level], why=["",{하준:"22:14 들어옴",소라:"22:20 들어옴",도윤:"22:02 들어옴"},{하준:"신발 265",소라:"신발 265"},{하준:"말과 기록이 달라요"}][level];
  PEOPLE.forEach((p,i)=>{ const on=keep(p), b={id:"who"+i,x:-215+i%3*150,y:-110+Math.floor(i/3)*130,z:0,w:110,d:80,h:on?30+level*12:8,face:on?p[1]:"",top:on?"":p[1],fs:22,tone:on?level===3?"bad":level?"sun":"":"ghost"}; B.push(b); if(on&&why) L.push(above(b,why[p[1]],{tone:level===3?"bad":""})); }); return {B,L}; }
const clue=(lv,S)=>S.ok?board(lv):S.sh.last&&!S.sh.last.err?autoScene(S):board(lv-1);
const T5=lesson({id:"case",title:"사라진 레시피 사건",sub:"지금까지 배운 명령어로 달빛 빵집의 사건을 풀어요.",world:W5,at:CASE,legend:"지어낸 이야기예요. 내 컴퓨터의 파일은 바뀌지 않아요.",
  goals:[["기록에서 단서 모으기",1],["시각으로 좁히기",2],["증거로 좁히기",3],["말과 기록 비교하기",4],["숨은 파일 찾기",5]],
  steps:[
    lab({n:"사건 접수",h:"레시피가 사라졌어요",b:`<p>대회 전날 밤, 달빛 빵집의 비밀 레시피가 없어졌어요. 사건 폴더에 기록이 모여 있어요.</p>`,goal:"README.txt를 읽어요.",yes:"기록 곳곳에 ‘단서’라고 적혀 있대요.",chips:["ls","cat README.txt"],ok:S=>out(S).includes("비밀 레시피가 사라졌다")}),
    lab({n:"단서 모으기",h:"모든 폴더에서 단서를 찾아요",b:`<p>폴더가 여러 개라 하나씩 열어 보기 힘들어요. <b>grep -r</b>은 폴더 속 파일까지 모두 뒤져요.</p>`,goal:"shop 폴더에서 ‘단서’가 적힌 줄을 모두 찾아요.",yes:"밤 10시가 넘은 시각, 265 신발. 단서가 두 개예요.",chips:["ls shop","grep -r 단서 shop"],ok:S=>/265/.test(out(S))&&/10시가 넘어/.test(out(S))}),
    lab({n:"시각",h:"밤 10시에 누가 있었을까요",b:`<p>door.log에는 문을 드나든 기록이 있어요. <b>^</b>는 ‘줄의 맨 앞’이라는 뜻이라 <b>"^22"</b>는 22시 기록만 골라요.</p>`,goal:"22시대에 드나든 사람을 찾아요.",yes:"도윤, 하준, 소라. 세 사람으로 좁혀졌어요.",chips:["head -n 4 door.log","grep \"^22\" door.log"],ok:S=>{ const o=linesOf(out(S)); return o.length===5&&o.every(l=>l.startsWith("22")); },scene:S=>clue(1,S)}),
    lab({n:"신발",h:"265를 신는 사람은?",b:`<p>staff 폴더에는 직원마다 파일이 있어요. <b>*</b>로 한꺼번에 뒤지고, <b>-l</b>로 파일 이름만 봐요.</p>`,goal:"신발이 265인 직원의 파일을 찾아요.",yes:"하준, 소라, 현우가 265예요. 그중 22시에 있던 사람은 하준과 소라예요.",chips:["cat staff/mina.txt","grep -l 265 staff/*"],ok:S=>["hajun","sora","hyunwoo"].every(n=>out(S).includes(n))&&!out(S).includes("mina"),scene:S=>clue(2,S)}),
    lab({n:"거짓말",h:"말과 기록을 비교해요",b:`<p>두 사람이 그날 밤에 대해 한 말을 문 기록과 맞춰 봐요. 누구 말이 다를까요?</p>`,goal:"하준과 소라의 말을 모두 확인해요.",yes:"하준은 ‘다시 오지 않았다’고 했는데, 기록에는 22:14에 들어왔어요!",chips:["grep 밤 staff/hajun.txt staff/sora.txt","grep 하준 door.log"],ok:S=>{ const a=S.log.filter(l=>l.c==="out").map(l=>l.t).join("\n"); return a.includes("다시 오지 않았다")&&a.includes("앞치마"); },scene:S=>clue(3,S)}),
    lab({n:"레시피 찾기",h:"숨은 폴더까지 뒤져요",b:`<p>레시피는 어딘가에 아직 있을 거예요. <b>find</b>는 점으로 시작하는 숨은 폴더 속까지 찾아요.</p>`,goal:"이름에 recipe가 들어간 파일을 찾아 읽어요.",yes:"찾았어요! 그런데 하준의 메모가 있네요…",chips:["find . -name \"*recipe*\"","cat shop/attic/.box/recipe.txt"],ok:S=>out(S).includes("하준 메모"),scene:S=>{ S.sh.known.delete(CASE); const t=treeFrom(S,CASE+"/shop"); return t; }}),
    lab({n:"결론",h:"답을 적고 확인해요",b:`<p>범인의 이름을 answer.txt에 적고, 확인 스크립트를 실행해요.</p>`,goal:"answer.txt에 이름을 적고 ./check.sh를 실행해요.",yes:"사건 해결! 덕분에 달빛 케이크는 훨씬 맛있어졌대요.",chips:["echo 소라 > answer.txt","echo 하준 > answer.txt","./check.sh"],ok:S=>/^(\.\/|bash$)/.test(S.sh.last.stages.at(-1)?.argv[0])&&out(S).startsWith("사건 해결!"),scene:S=>S.ok?board(3):roomScene(S)})
  ]});
// 어느 폴더부터 아래 전부 (숨은 것은 찾은 뒤에만)
function treeFrom(S,base){ const sh=S.sh, B=[], W=[], L=[]; let slot=0; const go=(path,node,depth,parent)=>{ const id="n"+node.u, kids=node.d?sh.names(node).filter(k=>k[0]!=="."||sh.known.has(sh.join(path,k))):[], from=slot, label=path.split("/").at(-1), b={id,x:depth*184,y:0,z:0,w:Math.max(112,monoW(label)+24),d:58,h:node.d?14:8,top:label,ts:16}; B.push(b); if(parent) W.push({from:parent,to:id,tone:"solid"}); if(kids.length) kids.forEach(k=>go(sh.join(path,k),node.kids[k],depth+1,id)); else slot++; b.y=(from+slot-1)/2*80; const mark=sh.last?.touch.get(path); b.tone="mono "+(mark?"sun":node.d?"acc":""); }; go(base,sh.get(base),0,null); return {B,W,L}; }

startApp("terminal",[T1,T2,T3,T4,T5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
