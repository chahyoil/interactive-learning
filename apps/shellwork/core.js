"use strict";
/* 가상 리눅스 ①: 파일 시스템과 셸(bash). 화면 없이 돌아가요(node로도 시험해요).
   명령은 LX.cmd[이름]=c=>종료코드, 셸 안의 명령은 LX.bi[이름]. 기다려야 하는 명령은 function*으로 쓰고
   yield {t:"sleep",n} · {t:"line",prompt,hide} · {t:"screen",scr} · {t:"push",sh} 로 터미널에 부탁해요. */
const LX={cmd:{},bi:{},man:{},prog:{},sbin:new Set()};
(()=>{
class Err extends Error{ constructor(m,code=1){ super(m); this.code=code; } }
class Flow{ constructor(k,v=0,n=1){ this.k=k; this.v=v; this.n=n; } } // exit · return · break · continue
const enc=new TextEncoder(), blen=s=>/^[\x00-\x7f]*$/.test(s)?s.length:enc.encode(s).length;
let INO=262144;
const node=(k,o={})=>({k,mode:k==="d"?0o755:k==="l"?0o777:0o644,u:"root",g:"root",mt:0,ino:++INO,...(k==="d"?{kids:new Map()}:k==="f"?{s:""}:{}),...o});
const text=n=>n.fn?n.fn():n.s||"", size=n=>n.k==="d"?Math.max(6,Math.min(4096,[...n.kids?.keys()||[]].reduce((a,k)=>a+k.length+12,6))):n.k==="l"?n.to.length:n.k==="f"?blen(text(n))+(n.big||0):0;
const MSG={ENOENT:"No such file or directory",EACCES:"Permission denied",ENOTDIR:"Not a directory",EISDIR:"Is a directory",EEXIST:"File exists",ENOSPC:"No space left on device",EPERM:"Operation not permitted",ELOOP:"Too many levels of symbolic links",EROFS:"Read-only file system"};
const join=(cwd,p)=>{ const out=[]; for(const s of (p[0]==="/"?p:cwd+"/"+p).split("/")) if(s==="..") out.pop(); else if(s&&s!==".") out.push(s); return "/"+out.join("/"); };
const pad=(n,w=2)=>String(n).padStart(w,"0");

/* ───────── 서버 한 대 ───────── */
class Host{
  constructor(name,net){ Object.assign(this,{name,net,root:node("d"),t:0,procs:[],jobs:[],mounts:[],disks:[],pkgs:new Map(),units:new Map(),journal:[],fw:null,pid:1200,boot:0,env:{},seq:0,rs:20261231,sig:null}); }
  rnd(n){ this.rs=(this.rs*1103515245+12345)%2147483648; return Math.floor(this.rs/65536)%n; }
  kids(n){ return n.dyn?n.dyn():n.kids; }
  users(){ return text(this.find("/etc/passwd").n||{}).split("\n").filter(l=>l.split(":").length>6).map(l=>{ const f=l.split(":"); return {name:f[0],uid:+f[2],gid:+f[3],full:f[4],home:f[5],sh:f[6]}; }); }
  groups(){ return text(this.find("/etc/group").n||{}).split("\n").filter(l=>l.split(":").length>3).map(l=>{ const f=l.split(":"); return {name:f[0],gid:+f[2],m:f[3]?f[3].split(","):[]}; }); }
  user(n){ return this.users().find(u=>u.name===n); }
  groupsOf(n){ const u=this.user(n), g=this.groups(); return u?[...new Set([g.find(x=>x.gid===u.gid)?.name||String(u.gid),...g.filter(x=>x.m.includes(n)).map(x=>x.name)])]:[]; }
  may(user,n,bit){ if(!user||user==="root") return bit!==1||n.k==="d"||!!(n.mode&0o111); const s=user===n.u?6:this.groupsOf(user).includes(n.g)?3:0; return !!((n.mode>>s)&bit); }
  // 경로 → {n,parent,name,path} 또는 {err,parent,name,path}
  find(path,{cwd="/",user,follow=true}={}){
    let seg=(path[0]==="/"?path:cwd+"/"+path).split("/").filter(x=>x&&x!=="."), st=[{n:this.root,name:""}], loop=0; const where=()=>"/"+st.slice(1).map(x=>x.name).join("/");
    if(path==="") return {err:"ENOENT"};
    for(let i=0;i<seg.length;i++){
      const s=seg[i], last=i===seg.length-1, cur=st.at(-1).n;
      if(cur.k!=="d") return {err:"ENOTDIR"};
      if(s===".."){ if(st.length>1) st.pop(); continue; }
      if(!this.may(user,cur,1)) return {err:"EACCES"};
      const c=this.kids(cur).get(s);
      if(!c) return {err:"ENOENT",parent:last?cur:null,name:s,path:join(where(),s)};
      if(c.k==="l"&&(!last||follow||path.endsWith("/"))){ if(++loop>20) return {err:"ELOOP"}; seg=[...c.to.split("/").filter(x=>x&&x!=="."),...seg.slice(i+1)]; if(c.to[0]==="/") st=[st[0]]; i=-1; continue; }
      st.push({n:c,name:s});
    }
    if(path.endsWith("/")&&st.at(-1).n.k!=="d") return {err:"ENOTDIR"};
    return {n:st.at(-1).n,parent:st.at(-2)?.n||this.root,name:st.at(-1).name,path:where()};
  }
  get(p){ return this.find(p).n; }
  has(p){ return !!this.get(p); }
  cat(p){ const n=this.get(p); return n&&n.k==="f"?text(n):null; }
  mountOf(path){ return this.mounts.filter(m=>path===m.dir||path.startsWith(m.dir==="/"?"/":m.dir+"/")).sort((a,b)=>b.dir.length-a.dir.length)[0]; }
  du(n,skip=new Set()){ let t=0; const go=x=>{ if(skip.has(x)) return; if(x.k==="d"){ if(!x.dyn) for(const c of x.kids.values()) go(c); } else if(x.k==="f"&&!x.fn) t+=size(x); }; go(n); return t; }
  used(m){ const top=this.get(m.dir), others=new Set(this.mounts.filter(x=>x!==m&&x.dir!==m.dir).map(x=>this.get(x.dir))); let t=(m.base||0)+this.du(top,others); for(const p of this.procs) for(const f of p.fds||[]) if(f.gone&&this.mountOf(f.path)===m) t+=size(f.n); return Math.min(t,m.size); }
  full(path){ const m=this.mountOf(path); return !!m&&this.used(m)>=m.size; }
  inodes(m){ let n=m.ibase||0; const top=this.get(m.dir), others=new Set(this.mounts.filter(x=>x!==m).map(x=>this.get(x.dir))); const go=x=>{ n+=1+(x.many||0); if(x.k==="d"&&!x.dyn) for(const c of x.kids.values()) if(!others.has(c)) go(c); }; go(top); return n; }
  ifull(path){ const m=this.mountOf(path); return !!m?.imax&&this.inodes(m)>=m.imax; }
  // 시작할 때 파일 놓기(권한을 따지지 않아요)
  put(path,s,o={}){ const parts=path.split("/").filter(Boolean), nm=parts.pop(); let d=this.root; for(const p of parts){ let c=d.kids.get(p); if(!c) d.kids.set(p,c=node("d",{mt:o.mt??this.t})); while(c.k==="l") c=this.get(c.to); d=c; }
    const old=d.kids.get(nm), n=s===null?(old?.k==="d"?old:node("d")):s?.to?node("l"):node("f",{s}); Object.assign(n,{mt:this.t},o,s?.to?{to:s.to}:{}); d.kids.set(nm,n); return n; }
  link(p,to,o){ return this.put(p,{to},o); }
  del(p){ const r=this.find(p,{follow:false}); if(r.n) this.kids(r.parent).delete(r.name); }
  // 파일 쓰기: 없으면 만들고, 권한과 남은 자리를 봐요
  open(path,{cwd,user,append,umask=0o022,trunc=true}={}){
    const r=this.find(path,{cwd,user}); let n=r.n;
    if(n){ if(n.k==="d") throw new Err(MSG.EISDIR); if(n.k==="c") return n; if(!this.may(user,n,2)) throw new Err(MSG.EACCES); if(n.fn) { if(!n.set) throw new Err(MSG.EACCES); return n; } if(this.ro(r.path)) throw new Err(MSG.EROFS); if(!append&&trunc){ n.s=""; delete n.big; n.mt=this.t; } }
    else { if(r.err!=="ENOENT"||!r.parent) throw new Err(MSG[r.err]); if(!this.may(user,r.parent,2)) throw new Err(MSG.EACCES); if(this.ro(r.path)) throw new Err(MSG.EROFS); if(this.full(r.path)||this.ifull(r.path)) throw new Err(MSG.ENOSPC);
      n=node("f",{u:user||"root",g:r.parent.mode&0o2000?r.parent.g:this.groupsOf(user||"root")[0]||"root",mode:0o666&~umask,mt:this.t}); r.parent.kids.set(r.name,n); r.parent.mt=this.t; }
    n._p=r.path; return n;
  }
  ro(path){ return !!this.mountOf(path)?.opts?.includes("ro"); }
  write(n,s){ if(n.k==="c"){ if(n.w) n.w(s); return; } if(n.set) return n.set(s); if(s&&n._p&&this.full(n._p)) throw new Err("write error: "+MSG.ENOSPC); n.s+=s; n.mt=this.t; }
  log(id,msg,o={}){ const e={t:this.t,id,msg,pid:o.pid||0,p:o.p??6,unit:o.unit}; this.journal.push(e); if(o.file!==false){ const f=this.get("/var/log/messages"); if(f) f.s+=`${LX.syslogTime(this.t)} ${this.name} ${id}${e.pid?`[${e.pid}]`:""}: ${msg}\n`; } return e; }
  spawn(o){ const p={pid:o.pid||(this.pid+=1+(this.seq++*7)%5),ppid:1,user:"root",cpu:0,rss:4200,vsz:22000,stat:"S",tty:"?",start:this.t,cmd:"",ports:[],fds:[],...o}; this.procs.push(p); return p; }
  kill(p,sig=15){ const i=this.procs.indexOf(p); if(i<0) return; if(sig===19||sig===20){ p.stat="T"; if(p.job) p.job.st="Stopped"; return; } if(sig===18){ p.stat="S"; if(p.job){ if(p.job.rem) p.job.wake=this.t+p.job.rem; p.job.rem=0; } if(p.job) p.job.st="Running"; return; } if(sig===1&&p.hup){ p.hup(p); return; } if(sig===15&&p.deaf) return; if((sig===1)&&p.nohup) return;
    this.procs.splice(i,1); if(p.job){ p.job.st=sig===9?"Killed":sig===1?"Hangup":sig===2?"Interrupt":"Terminated"; p.job.sig=sig; const g=p.job.gen; p.job.gen=null; if(g&&sig!==9){ this.sig={2:"INT",15:"TERM",1:"HUP"}[sig]; let r=g.return(), k=0; while(!r.done&&k++<200) r=g.next(); this.sig=null; } } if(p.unit) LX.unitDied?.(this,p,sig); for(const c of this.procs.filter(x=>x.ppid===p.pid)){ if(p.unit||p.killKids) this.kill(c,sig); else c.ppid=1; } }
  // 시간이 흐르면 뒤에서 도는 작업을 이어 돌려요
  advance(sec){ const end=this.t+sec*1000, MIN=6e4; let guard=0; for(;;){ const j=this.jobs.filter(j=>j.gen&&j.st==="Running"&&j.wake<=end).sort((a,b)=>a.wake-b.wake)[0], m=LX.onMinute&&sec<2e5?(Math.floor(this.t/MIN)+1)*MIN:Infinity; if(++guard>8000) break; if(j&&j.wake<=m){ this.to(j.wake); j.step(); } else if(m<=end){ this.to(m); LX.onMinute(this); } else break; } this.to(end); this.jobs=this.jobs.filter(j=>j.gen); }
  to(t){ if(t<=this.t) return; const a=this.t; this.t=t; for(const e of this.every||[]){ const p=e.n*1000; let k=Math.floor(a/p), z=Math.floor(t/p); if(z-k>40) k=z-40; for(;k<z;k++) e.fn(this,(k+1)*p,k+1); } }
  after(sec,fn){ const j={st:"Running",wake:this.t+Math.max(1,sec*1000),step(){ j.gen=null; fn(); }}; j.gen=j; j.return=()=>({done:true}); this.jobs.push(j); return j; }
}

/* ───────── 셸 문법 읽기 ───────── */
class More extends Error{}
const syn=t=>new Err(`syntax error near unexpected token \`${t==="\n"||t===undefined||t===""?"newline":t}'`,2);
function parser(src,sh){
  let i=0, busy=new Set(); const hd=[];
  const at=s=>src.startsWith(s,i), eof=()=>i>=src.length;
  const ws=()=>{ for(;;){ while(src[i]===" "||src[i]==="\t"||src[i]==="\r") i++; if(at("\\\n")){ i+=2; continue; } if(src[i]==="#"&&(i===0||/[\s;&|()]/.test(src[i-1]))) while(!eof()&&src[i]!=="\n") i++; break; } };
  const nl=()=>{ i++; while(hd.length){ const h=hd.shift(), out=[]; for(;;){ if(eof()) throw new More(); let e=src.indexOf("\n",i), line=src.slice(i,e<0?src.length:e); const done=(h.strip?line.replace(/^\t+/,""):line)===h.end; if(e<0&&!done) throw new More(); i=e<0?src.length:e+1; if(done) break; out.push(h.strip?line.replace(/^\t+/,""):line); } const s=out.map(l=>l+"\n").join(""); h.r.w=h.q?{p:[{t:"q",v:s}]}:dqWord(s); } };
  const lines=()=>{ for(;;){ ws(); if(src[i]==="\n") nl(); else break; } };
  // 짝이 맞는 닫는 괄호 자리
  const close=(j,open,shut)=>{ let d=1; for(;j<src.length;j++){ const c=src[j]; if(c==="\\"){ j++; continue; } if(c==="'"){ j=src.indexOf("'",j+1); if(j<0) throw new More(); continue; } if(c==='"'){ for(j++;src[j]!=='"';j++){ if(j>=src.length) throw new More(); if(src[j]==="\\") j++; else if(src[j]==="$"&&src[j+1]==="(") j=close(j+2,"(",")"); } continue; } if(c===open) d++; else if(c===shut&&!--d) return j; } throw new More(); };
  function dollar(q){
    if(at("$((")){ let e=close(i+3,"(",")"); if(src[e+1]!==")") throw syn("("); const s=src.slice(i+3,e); i=e+2; return {t:"a",s:dqWord(s),q}; }
    if(at("$(")){ const e=close(i+2,"(",")"), s=src.slice(i+2,e); i=e+1; return {t:"c",s,q}; }
    if(at("${")){ const e=close(i+2,"{","}"), s=src.slice(i+2,e); i=e+1; return param(s,q); }
    const m=src.slice(i+1).match(/^(?:[A-Za-z_]\w*|[0-9@*#?$!-])/); if(!m){ i++; return {t:q?"q":"l",v:"$"}; } i+=1+m[0].length; return {t:"v",n:m[0],q};
  }
  function param(s,q){
    let m=s.match(/^#([A-Za-z_]\w*|[@*0-9])(?:\[([^\]]*)\])?$/); if(m) return {t:"v",n:m[1],i:m[2],len:1,q};
    m=s.match(/^(!?)([A-Za-z_]\w*|\d+|[@*#?$!-])(?:\[([^\]]*)\])?/); if(!m) throw new Err("${"+s+"}: bad substitution");
    const o={t:"v",n:m[2],i:m[3],ind:!!m[1],q}, r=s.slice(m[0].length); if(!r) return o;
    const k=r.match(/^(:?[-=?+]|##?|%%?|\/\/|\/#|\/%|\/|\^\^?|,,?|:)/); if(!k) throw new Err("${"+s+"}: bad substitution");
    o.op=k[0]; let a=r.slice(k[0].length);
    if(o.op[0]==="/"){ let d=0,j=0; for(;j<a.length;j++){ if(a[j]==="\\") j++; else if(a[j]==="/") break; } o.a=sub(a.slice(0,j)); o.b=sub(a.slice(j+1)); }
    else if(o.op===":"){ const [x,y]=a.split(/:(?![^(]*\))/); o.a=dqWord(x); o.b=y===undefined?null:dqWord(y); }
    else o.a=sub(a);
    return o;
  }
  const sub=s=>parser(s,sh).word(/$^/), dqWord=s=>parser(s,sh).dq();
  function tick(q){ let e=i+1; for(;src[e]!=="`";e++){ if(e>=src.length) throw new More(); if(src[e]==="\\") e++; } const s=src.slice(i+1,e).replace(/\\([`\\$])/g,"$1"); i=e+1; return {t:"c",s,q}; }
  function dqIn(p,end){ let v=""; const flush=()=>{ if(v) p.push({t:"q",v}); v=""; }; for(;;){ if(eof()){ if(end) throw new More(); break; } const c=src[i]; if(c===end){ i++; break; } if(c==="\\"&&/[$`"\\\n]/.test(src[i+1]||"")){ if(src[i+1]!=="\n") v+=(!end&&src[i+1]==='"'?"\\":"")+src[i+1]; i+=2; continue; } if(c==="$"){ flush(); p.push(dollar(true)); continue; } if(c==="`"){ flush(); p.push(tick(true)); continue; } v+=c; i++; } flush(); }
  function word(stop=/[\s;&|<>()]/){
    const p=[], st=i;
    while(!eof()){ const c=src[i];
      if((c==="<"||c===">")&&src[i+1]==="("&&i===st){ const e=close(i+2,"(",")"); p.push({t:"p",s:src.slice(i+2,e)}); i=e+1; continue; }
      if(stop.test(c)) break;
      if(c==="\\"){ if(i+1>=src.length) throw new More(); if(src[i+1]!=="\n") p.push({t:"q",v:src[i+1]}); i+=2; continue; }
      if(c==="'"){ const e=src.indexOf("'",i+1); if(e<0) throw new More(); p.push({t:"q",v:src.slice(i+1,e)}); i=e+1; continue; }
      if(c==='"'){ i++; p.push({t:"q",v:""}); dqIn(p,'"'); continue; }
      if(c==="$"&&src[i+1]==="'"){ let e=i+2; for(;src[e]!=="'";e++){ if(e>=src.length) throw new More(); if(src[e]==="\\") e++; } p.push({t:"q",v:LX.unesc(src.slice(i+2,e))}); i=e+1; continue; }
      if(c==="$"&&src[i+1]==='"'){ i++; continue; }
      if(c==="$"){ p.push(dollar(false)); continue; } if(c==="`"){ p.push(tick(false)); continue; }
      p.push({t:"l",v:c}); i++; }
    return {p,raw:src.slice(st,i)};
  }
  const kw=()=>{ ws(); return src.slice(i).match(/^(?:if|then|elif|else|fi|for|while|until|do|done|case|esac|function|select|in|time|\{|\}|\[\[|!)(?=[\s;&|()]|$)/)?.[0]; };
  const need=k=>{ lines(); if(kw()!==k){ if(eof()) throw new More(); throw syn(tok()); } i+=k.length; };
  const tok=()=>src.slice(i).match(/^(?:;;|&&|\|\||[;&|()<>\n]|[^\s;&|()<>]+)/)?.[0];
  function redirs(l){ for(;;){ ws(); const m=src.slice(i).match(/^(\d*)(<<<|<<-|<<|<&|>&|&>>|&>|>>|>\||<(?!\()|>(?!\())/); if(!m) return; i+=m[0].length; ws(); const fd=m[1]===""?null:+m[1]; if(m[2]==="<<"||m[2]==="<<-"){ const w=word(), r={fd:fd??0,op:"<<"}; hd.push({r,end:w.p.map(x=>x.v).join(""),q:w.p.some(x=>x.t==="q"),strip:m[2]==="<<-"}); l.push(r); continue; } const w=word(); if(!w.p.length){ if(eof()&&0) throw new More(); throw syn(tok()); } l.push({fd,op:m[2],w}); } }
  function list(stop){ const out=[]; for(;;){ lines(); if(eof()) break; const k=kw(); if(stop.includes(k)||src[i]===")"&&stop.includes(")")||at(";;")&&stop.includes(";;")) break; if(k&&["then","do","done","fi","else","elif","esac","}"].includes(k)||/[;&|)]/.test(src[i])) throw syn(tok()); const n=andor(); ws(); let bg=false; if(at(";;")) ; else if(src[i]===";") i++; else if(src[i]==="&"){ i++; bg=true; } else if(!eof()&&src[i]!=="\n"&&src[i]!==")") throw syn(tok()); out.push({n,bg}); } return {t:"list",l:out}; }
  const body=(...stop)=>{ const l=list(stop); if(eof()) throw new More(); if(!l.l.length) throw syn(tok()); return l; };
  function andor(){ const st=i, a=[pipe()], ops=[]; for(;;){ ws(); if(at("&&")||at("||")){ ops.push(src.slice(i,i+2)); i+=2; lines(); if(eof()) throw new More(); a.push(pipe()); } else break; } return {t:"and",a,ops,src:src.slice(st,i).trim()}; }
  function pipe(){ let neg=false,time=false; for(let k;(k=kw())==="!"||k==="time";){ i+=k.length; if(k==="!") neg=!neg; else time=true; } const st=i, l=[command()]; for(;;){ ws(); if(src[i]==="|"&&src[i+1]!=="|"){ i++; if(src[i]==="&"){ i++; l.at(-1).both=true; } lines(); if(eof()) throw new More(); l.push(command()); } else break; } return {t:"pipe",l,neg,time,src:src.slice(st,i).trim()}; }
  function command(){
    ws(); const st=i, k=kw(); let n;
    const fin=n=>{ if(/^(?:arith|cond|c?for|case)$/.test(n.t)) n.ln=src.slice(0,st).split("\n").length; n.r=[]; redirs(n.r); n.src=src.slice(st,i).trim(); return n; };
    if(at("((")){ const e=close(i+2,"(",")"), s=src.slice(i+2,e); if(src[e+1]===")"){ i=e+2; return fin({t:"arith",s:dqWord(s)}); } }
    if(src[i]==="("){ i++; const b=body(")"); i++; return fin({t:"subsh",b}); }
    if(k==="{"){ i++; const b=body("}"); i++; return fin({t:"group",b}); }
    if(k==="if"){ i+=2; const c=[]; let els=null; c.push([body("then")]); need("then"); c[0].push(body("elif","else","fi")); for(let x;(x=kw())!=="fi";){ i+=x.length; if(x==="elif"){ const q=body("then"); need("then"); c.push([q,body("elif","else","fi")]); } else els=body("fi"); } i+=2; return fin({t:"if",c,els}); }
    if(k==="while"||k==="until"){ i+=5; const c=body("do"); need("do"); const b=body("done"); need("done"); return fin({t:"while",c,b,not:k==="until"}); }
    if(k==="for"){ i+=3; ws(); if(at("((")){ const e=close(i+2,"(",")"), s=src.slice(i+2,e).split(";"); i=e+2; ws(); if(src[i]===";") i++; need("do"); const b=body("done"); need("done"); return fin({t:"cfor",s:s.map(dqWord),b}); }
      const v=word(); if(!/^[A-Za-z_]\w*$/.test(v.raw)) throw new Err(`\`${v.raw}': not a valid identifier`); lines(); let l=null; if(kw()==="in"){ i+=2; l=[]; for(;;){ ws(); if(eof()) throw new More(); if(/[;\n]/.test(src[i])) break; if(/[&|()<>]/.test(src[i])) throw syn(tok()); l.push(word()); } } if(src[i]===";") i++; need("do"); const b=body("done"); need("done"); return fin({t:"for",v:v.raw,l,b}); }
    if(k==="case"){ i+=4; ws(); const w=word(); need("in"); const c=[]; for(;;){ lines(); if(eof()) throw new More(); if(kw()==="esac") break; if(src[i]==="(") i++; const ps=[]; for(;;){ ws(); ps.push(word()); ws(); if(src[i]==="|"){ i++; continue; } if(src[i]===")"){ i++; break; } if(eof()) throw new More(); throw syn(tok()); } const b=list([";;","esac"]); c.push([ps,b]); if(at(";;")) i+=2; } i+=4; return fin({t:"case",w,c}); }
    if(k==="[["){ i+=2; const l=[]; let re=false; for(;;){ ws(); if(eof()) throw new More(); if(src[i]==="\n"){ i++; continue; } if(at("]]")){ i+=2; break; } const m=!re&&src.slice(i).match(/^(&&|\|\||[()<>]|!(?=\s))/); if(m){ l.push(m[0]); i+=m[0].length; continue; } const w=word(re?/\s/:/[\s()]/); if(!w.p.length) throw syn(tok()); l.push(w); re=w.raw==="=~"; } return fin({t:"cond",l}); }
    const f=src.slice(i).match(/^(?:function\s+([\w.-]+)\s*(?:\(\s*\))?|([\w.-]+)\s*\(\s*\))/); if(f){ i+=f[0].length; lines(); if(eof()) throw new More(); const s0=i, b=command(); return {t:"func",name:f[1]||f[2],b,src:src.slice(s0,i)}; }
    if(k&&k!=="in") throw syn(k);
    n={t:"cmd",as:[],w:[],r:[],ln:src.slice(0,i).split("\n").length};
    for(;;){ redirs(n.r); if(eof()||/[\s;&|()]/.test(src[i])) break;
      if(!n.w.length){ const m=src.slice(i).match(/^([A-Za-z_]\w*)(?:\[([^\]]*)\])?(\+?)=/); if(m){ i+=m[0].length; if(src[i]==="("){ i++; const l=[]; for(;;){ lines(); if(eof()) throw new More(); if(src[i]===")"){ i++; break; } l.push(word()); } n.as.push({n:m[1],l,add:!!m[3]}); } else n.as.push({n:m[1],i:m[2],w:word(),add:!!m[3]}); continue; }
        const a=src.slice(i).match(/^[\w.-]+(?=[\s;&|()<>]|$)/)?.[0]; if(a&&sh?.alias[a]!==undefined&&!busy.has(a)){ busy.add(a); src=src.slice(0,i)+sh.alias[a]+src.slice(i+a.length); continue; } }
      const dm=n.w.length&&/^(?:declare|typeset|local|readonly|export)$/.test(n.w[0].raw)&&src.slice(i).match(/^([A-Za-z_]\w*)=\(/); if(dm){ i+=dm[0].length; const l=[]; for(;;){ lines(); if(eof()) throw new More(); if(src[i]===")"){ i++; break; } l.push(word()); } (n.dl=n.dl||[]).push({n:dm[1],l}); n.w.push({p:[{t:"q",v:dm[1]}],raw:dm[1]}); continue; }
      n.w.push(word()); }
    if(!n.w.length&&!n.as.length&&!n.r.length){ if(eof()) throw new More(); throw syn(tok()); }
    n.src=src.slice(st,i).trim(); return n;
  }
  return {all(){ const l=list([]); if(hd.length) throw new More(); return l; },word,dq(){ const p=[]; dqIn(p,null); if(!p.length) p.push({t:"q",v:""}); return {p,raw:src}; }};
}
const parse=(src,sh)=>parser(src,sh).all();

/* ───────── 이름 무늬와 계산 ───────── */
const CLS={digit:"0-9",alpha:"A-Za-z",alnum:"A-Za-z0-9",upper:"A-Z",lower:"a-z",space:"\\s",blank:" \\t",punct:"!-\\/:-@\\[-`{-~",xdigit:"0-9A-Fa-f",cntrl:"\\x00-\\x1f",print:"\\x20-\\x7e",graph:"\\x21-\\x7e"};
const bracket=(p,i)=>{ let j=i+1, s="["; if(p[j]==="!"||p[j]==="^"){ s+="^"; j++; } if(p[j]==="]"){ s+="\\]"; j++; } for(;j<p.length&&p[j]!=="]";j++){ const m=p.slice(j).match(/^\[:(\w+):\]/); if(m){ s+=CLS[m[1]]||""; j+=m[0].length-1; } else s+=/[\\\[\]^]/.test(p[j])?"\\"+p[j]:p[j]; } return j<p.length?[s+"]",j]:null; };
// 무늬에서 따옴표로 감싼 글자는 \로 막아 뒀어요
function globRe(p,{slash=true,part}={}){ let s=""; for(let i=0;i<p.length;i++){ const c=p[i]; if(c==="\\"&&i+1<p.length) s+=p[++i].replace(/[^\w\s가-힣]/g,"\\$&"); else if(c==="*") s+=slash?".*":"[^/]*"; else if(c==="?") s+=slash?".":"[^/]"; else if(c==="["){ const b=bracket(p,i); if(b){ s+=b[0]; i=b[1]; } else s+="\\["; } else s+=c.replace(/[^\w\s가-힣]/g,"\\$&"); } return part?s:new RegExp("^(?:"+s+")$","s"); }
const isGlob=p=>/(^|[^\\])(\\\\)*[*?[]/.test(p), unq=p=>p.replace(/\\(.)/gs,"$1");
function glob(h,p,cwd,user){ const segs=p.split("/"), abs=p[0]==="/"; let l=[abs?"/":""]; const S=segs.filter((s,i)=>s||i===segs.length-1&&p.endsWith("/"));
  S.forEach((s,k)=>{ const next=[]; for(const b of l){ if(s===""){ if(h.find(b,{cwd,user}).n?.k==="d") next.push(b+"/"); continue; } const j=n=>b===""?n:b==="/"?"/"+n:b+"/"+n; if(!isGlob(s)){ const x=j(unq(s)); if(k<S.length-1||h.find(x,{cwd,user,follow:false}).n) next.push(x); continue; } const d=h.find(b||".",{cwd,user}).n; if(d?.k!=="d"||!h.may(user,d,4)) continue; const re=globRe(s); for(const n of [...h.kids(d).keys()].sort()) if(re.test(n)&&(n[0]!=="."||s[0]===".")) next.push(j(n)); } l=next; });
  return l; }
function arith(src,sh){
  const T=src.match(/\s+|0x[\da-fA-F]+|\d+#\w+|\d+|[A-Za-z_]\w*(?:\[[^\]]*\])?|\*\*|<<=?|>>=?|[-+*\/%&|^=!<>]=|&&|\|\||\+\+|--|[-+*\/%&|^!~<>=?:(),]/g)?.filter(x=>x.trim())||[]; if(T.join("")!==src.replace(/\s+/g,"")) throw new Err(`${src.trim()}: syntax error: invalid arithmetic operator (error token is "${src.trim().replace(/^[\w\s+*\/-]+/,"")}")`);
  let k=0; const val=n=>{ const v=sh.getv(n); if(v===undefined||v==="") return 0; if(/^-?\d+$/.test(v)) return /^-?0\d/.test(v)?num(v.replace("-",""))*(v[0]==="-"?-1:1):parseInt(v,10); if((sh._deep=(sh._deep||0)+1)>50){ sh._deep=0; throw new Err(`${v}: expression recursion level exceeded (error token is "${v}")`); } const r=arith(v,sh); sh._deep=0; return r; }, num=t=>{ if(/^0\d+$/.test(t)&&/[89]/.test(t)) throw new Err(`${t}: value too great for base (error token is "${t}")`); if(t.includes("#")){ const [b,x]=t.split("#"); return parseInt(x,+b); } return /^0x/i.test(t)?parseInt(t,16):/^0\d/.test(t)?parseInt(t,8):+t; };
  const P=[["||"],["&&"],["|"],["^"],["&"],["==","!="],["<","<=",">",">="],["<<",">>"],["+","-"],["*","/","%"]], F={"||":(a,b)=>+(a!==0||b!==0),"&&":(a,b)=>+(a!==0&&b!==0),"|":(a,b)=>a|b,"^":(a,b)=>a^b,"&":(a,b)=>a&b,"==":(a,b)=>+(a===b),"!=":(a,b)=>+(a!==b),"<":(a,b)=>+(a<b),"<=":(a,b)=>+(a<=b),">":(a,b)=>+(a>b),">=":(a,b)=>+(a>=b),"<<":(a,b)=>a*2**b,">>":(a,b)=>Math.floor(a/2**b),"+":(a,b)=>a+b,"-":(a,b)=>a-b,"*":(a,b)=>a*b,"/":(a,b)=>{ if(!b) throw new Err(`${src.trim()}: division by 0 (error token is "${T.slice(k-1).join(" ")}")`); return Math.trunc(a/b); },"%":(a,b)=>{ if(!b) throw new Err(`${src.trim()}: division by 0 (error token is "${T.slice(k-1).join(" ")}")`); return a%b; }};
  const comma=()=>{ let v=asg(); while(T[k]===","){ k++; v=asg(); } return v; };
  const asg=()=>{ const n=T[k], o=T[k+1]; if(/^[A-Za-z_]/.test(n||"")&&/^(?:[-+*\/%&|^]|<<|>>)?=$/.test(o||"")){ k+=2; const r=asg(), v=o==="="?r:F[o.slice(0,-1)](val(n),r); sh.setv(n,String(v)); return v; } return tern(); };
  const tern=()=>{ const c=bin(0); if(T[k]!=="?") return c; k++; const a=asg(); if(T[k++]!==":") throw new Err(`${src}: syntax error in expression`); const b=asg(); return c?a:b; };
  const bin=l=>{ if(l===P.length) return pow(); let a=bin(l+1); while(P[l].includes(T[k])){ const o=T[k++], b=bin(l+1); a=F[o](a,b); } return a; };
  const pow=()=>{ const a=un(); if(T[k]==="**"){ k++; return a**pow(); } return a; };
  const un=()=>{ const t=T[k]; if(t==="!"){ k++; return +!un(); } if(t==="-"){ k++; return -un(); } if(t==="+"){ k++; return un(); } if(t==="~"){ k++; return ~un(); } if(t==="++"||t==="--"){ k++; const n=T[k++], v=val(n)+(t==="++"?1:-1); sh.setv(n,String(v)); return v; } return prim(); };
  const prim=()=>{ const t=T[k++]; if(t==="("){ const v=comma(); if(T[k++]!==")") throw new Err(`${src}: syntax error: operand expected`); return v; } if(t===undefined) throw new Err(`${src.trim()}: syntax error: operand expected (error token is "${T.at(-1)||""}")`); if(/^\d/.test(t)) return num(t); if(/^[A-Za-z_]/.test(t)){ const v=val(t); if(T[k]==="++"||T[k]==="--"){ sh.setv(t,String(v+(T[k++]==="++"?1:-1))); } return v; } throw new Err(`${src.trim()}: syntax error: operand expected (error token is "${t}")`); };
  if(!T.length) return 0; const v=comma(); if(k<T.length) throw new Err(`${src.trim()}: syntax error in expression (error token is "${T.slice(k).join(" ")}")`); return v;
}

/* ───────── 셸 한 개 ───────── */
const squote=s=>"'"+s.replace(/'/g,"'\\''")+"'", xq=s=>s===""?"''":/[\s'"\\|&;()<>!{}*[\]?^$`]|^[~#]/.test(s)?squote(s):s;
const DYN={RANDOM:s=>String(s.h.rnd(32768)),SECONDS:s=>String(Math.round((s.h.t-(s.t0??s.h.t))/1000)),LINENO:s=>String(s.ln||1),EPOCHSECONDS:s=>String(Math.floor(s.h.t/1000)),UID:s=>String(s.h.user(s.user)?.uid??0),EUID:s=>String(s.h.user(s.user)?.uid??0),PPID:s=>String(s.pid-7),BASHPID:s=>String(s.pid),BASH_VERSION:()=>"5.1.8(1)-release",BASH_SOURCE:s=>s.script?s.name:undefined,FUNCNAME:s=>s.fname,BASH_COMMAND:s=>/['"]/.test(s.csrc||"")?s.csrc:s.csrc?.replace(/(>>?|<)(?=[^\s&<>(|])/g,"$1 "),HOSTTYPE:()=>"x86_64",OSTYPE:()=>"linux-gnu"};
class Shell{
  constructor(h,user,o={}){ const u=h.user(user); Object.assign(this,{h,user,t0:h.t,cwd:u?.home||"/",v:Object.create(null),ex:new Set(),fn:Object.create(null),alias:Object.create(null),opt:{},st:0,pos:[],name:"bash",jobs:[],hist:[],umask:0o022,pid:h.pid+=3,last:0,depth:0,trap:{},...o});
    if(!o.v){ for(const [k,v] of Object.entries({HOME:u?.home||"/",USER:user,LOGNAME:user,SHELL:u?.sh||"/bin/bash",PATH:user==="root"?"/root/.local/bin:/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin":`${u?.home}/.local/bin:${u?.home}/bin:/usr/local/bin:/usr/bin:/usr/local/sbin:/usr/sbin`,LANG:"en_US.UTF-8",TERM:"xterm-256color",HOSTNAME:h.name,HISTSIZE:"1000",PWD:this.cwd})){ this.v[k]=v; this.ex.add(k); } this.v.PS1="[\\u@\\h \\W]\\$ "; this.v.IFS=" \t\n"; if(h.find(this.cwd,{user}).err){ this.cwd="/"; this.v.PWD="/"; } } }
  clone(o={}){ const v=Object.assign(Object.create(null),this.v); for(const k in v) if(typeof v[k]==="object"&&v[k]) v[k]=v[k].map===1?Object.assign(Object.defineProperty({},"map",{value:1}),v[k]):v[k].slice(); return Object.assign(Object.create(Shell.prototype),this,{v,ex:new Set(this.ex),fn:Object.assign(Object.create(null),this.fn),alias:{...this.alias},opt:{...this.opt},jobs:[],trap:{},depth:this.depth+1,sub:true},o); }
  // 새 bash(스크립트): 내보낸 변수만 물려받아요
  child(o={}){ const v=Object.create(null); for(const k of this.ex) if(this.v[k]!==undefined) v[k]=this.v[k]; v.IFS=" \t\n"; v.PS1="[\\u@\\h \\W]\\$ "; return Object.assign(Object.create(Shell.prototype),this,{v,ex:new Set(this.ex),fn:Object.create(null),alias:Object.create(null),opt:{},jobs:[],trap:{},pid:this.h.pid+=2,t0:this.h.t,fname:undefined,fst:null,xl:0,lb:0,csrc:"",_err:0,depth:this.depth+1,sub:false,script:true,loc:null},o); }
  getv(n){ const m=n.match(/^(\w+)\[(.*)\]$/); let v=this.v[m?m[1]:n]; if(m){ if(v&&v.map===1) return v[m[2].replace(/^(["'])(.*)\1$/,"$2").replace(/^\$\{?(\w+)\}?$/,(_,k)=>this.special(k)??"")]; if(v===undefined&&DYN[m[1]]){ const k=+m[2]; return m[1]==="FUNCNAME"?this.fst?.[k]:k===0?DYN[m[1]](this):undefined; } if(!Array.isArray(v)) return v; const i=arith(m[2].replace(/\$\{?(\w+|#)\}?/g,(_,k)=>this.special(k)??0),this); return v[i<0?v.length+i:i]; } if(v===undefined){ const f=DYN[n]; if(f) return f(this); } return Array.isArray(v)?v[0]:v; }
  setv(n,x){ const m=n.match(/^(\w+)\[(.*)\]$/); if(m){ if(this.v[m[1]]?.map&&!Array.isArray(this.v[m[1]])){ this.v[m[1]][m[2].replace(/^(["'])(.*)\1$/,"$2").replace(/\$\{?(\w+)\}?/g,(_,k)=>this.special(k)??"")]=x; return; } if(!Array.isArray(this.v[m[1]])) this.v[m[1]]=this.v[m[1]]===undefined?[]:[this.v[m[1]]]; this.v[m[1]][arith(m[2].replace(/\$\{?(\w+)\}?/g,(_,k)=>this.special(k)??0),this)]=x; return; } if(this.ints?.has(n)) x=String(arith(x,this)); if(this.rdo?.has(n)) throw new Err(`${n}: readonly variable`); if(Array.isArray(this.v[n])) this.v[n][0]=x; else this.v[n]=x; }
  env(){ const e={}; for(const k of this.ex) if(this.v[k]!==undefined) e[k]=this.v[k]; return e; }
  prompt(k="PS1"){ const p=this.v[k]??(k==="PS2"?"> ":"$ "), H=this.v.HOME, w=this.cwd===H?"~":this.cwd.startsWith(H+"/")&&H!=="/"?"~"+this.cwd.slice(H.length):this.cwd; return p.replace(/\\\[|\\\]/g,"").replace(/\\(u|h|H|w|W|\$|n|t|d|e|A|j|!|0?33)/g,(m,c)=>({u:this.user,h:this.h.name,H:this.h.name,w,W:w==="~"||w==="/"?w:w.split("/").at(-1),"$":this.user==="root"?"#":"$",n:"\n",t:LX.fmtTime(this.h.t,"%H:%M:%S"),A:LX.fmtTime(this.h.t,"%H:%M"),d:LX.fmtTime(this.h.t,"%a %b %d"),e:"\x1b","033":"\x1b","33":"\x1b",j:String(this.jobs.length),"!":String(this.hist.length+1)}[c])); }
  find(p,o={}){ return this.h.find(p,{cwd:this.cwd,user:this.user,...o}); }
  special(n){ return n==="?"?String(this.st):n==="$"?String(this.pid):n==="#"?String(this.pos.length):n==="!"?this.last?String(this.last):"":n==="0"?this.name:n==="-"?"himBHs":/^\d+$/.test(n)?this.pos[n-1]:this.getv(n); }

  /* 낱말 펼치기 → 여러 낱말 */
  *param(x,io){
    if((x.n==="@"||x.n==="*")&&!x.len&&!x.op) return this.pos.slice();
    let v, all=null; if(x.n==="@"||x.n==="*") all=this.pos; else if(x.i==="@"||x.i==="*"){ const q=this.v[x.n]??(x.n==="FUNCNAME"&&this.fst?this.fst.filter(f=>this.script||f!=="main"):undefined); all=q?.map&&!Array.isArray(q)?Object.keys(q).filter(k=>k!=="map").map(k=>x.ind?k:q[k]):[].concat(q??[]).map((y,i)=>x.ind?String(i):y).filter((y,i)=>[].concat(q)[i]!==undefined); if(x.ind) return all; }
    if(x.len) return String(all?all.length:x.i?(this.getv(`${x.n}[${x.i}]`)||"").length:(this.special(x.n)??"").length);
    v=all?null:x.i!==undefined?this.getv(`${x.n}[${x.i}]`):this.special(x.n); if(x.ind) v=this.getv(v||"_");
    const op=x.op; if(!op){ if(all) return all.slice(); if(v===undefined&&this.opt.u&&!/^[?$!#-]$/.test(x.n)) throw Object.assign(new Err(`${x.n}: unbound variable`),{fatal:1}); return v??""; }
    const one=function*(w){ return (yield* this.one(w,io)); }.bind(this), miss=all?!all.length:op[0]===":"?!v:v===undefined, k=op.replace(/^:(?=.)/,"");
    if(k==="-") return miss?yield* one(x.a):all||v; if(k==="+") return miss?"":yield* one(x.a); if(k==="="){ if(miss){ v=yield* one(x.a); this.setv(x.n,v); } return v; } if(k==="?"){ if(miss) throw Object.assign(new Err(`${x.n}: ${(yield* one(x.a))||"parameter null or not set"}`),{fatal:1}); return v; }
    const map=f=>all?all.map(f):f(v??"");
    if(op===":"){ let a=arith((yield* one(x.a))||"0",this); if(all&&all===this.pos){ all=[this.name,...all]; } const b=x.b?arith((yield* one(x.b))||"0",this):null, cut=s=>{ const st=a<0?Math.max(0,s.length+a):a; return s.slice(st,b===null?undefined:b<0?s.length+b:st+b); }; return all?cut(all):map(cut); }
    if(op[0]==="^"||op[0]===","){ const up=op[0]==="^", f=s=>up?s.toUpperCase():s.toLowerCase(); return map(s=>op.length>1?f(s):f(s.slice(0,1))+s.slice(1)); }
    const p=yield* this.pat(x.a,io);
    if(op[0]==="#"||op[0]==="%"){ const re=globRe(p); return map(s=>{ const n=s.length, big=op.length>1; if(op[0]==="#"){ for(let i=big?n:0;big?i>=0:i<=n;i+=big?-1:1) if(re.test(s.slice(0,i))) return s.slice(i); } else for(let i=big?0:n;big?i<=n:i>=0;i+=big?1:-1) if(re.test(s.slice(i))) return s.slice(0,i); return s; }); }
    const r=x.b?yield* one(x.b):"", g=globRe(p,{part:1}); return p===""?map(s=>op==="/#"?r+s:op==="/%"?s+r:s):map(s=>s.replace(new RegExp(op==="/#"?"^(?:"+g+")":op==="/%"?"(?:"+g+")$":g,op==="//"?"gs":"s"),()=>r));
  }
  *subst(src,io){ const s=[]; const sh=this.clone({xl:(this.xl||0)+1,lb:(this.ln||1)-1}), f={w:t=>s.push(t)}; sh.opt.e=0; io={...io,cond:0}; try{ const m=src.trim().match(/^<\s*(\S+)$/); if(m) s.push(text(this.need(yield* this.one(parser(m[1],this).word(),io)))); else yield* sh.list(parse(src,sh),{...io,1:f}); this.subst_=sh.st; }catch(e){ if(e instanceof Flow){ this.subst_=e.k==="exit"?e.v:0; } else throw e; } return s.join("").replace(/\n+$/,"").replace(/\0/g,""); }
  need(p){ const r=this.find(p); if(r.err) throw new Err(`${p}: ${MSG[r.err]}`); if(r.n.k==="d") throw new Err(`${p}: ${MSG.EISDIR}`); if(!this.h.may(this.user,r.n,4)) throw new Err(`${p}: ${MSG.EACCES}`); return r.n; }
  brace(p){ // 글자마다 나눠 둔 조각에서 {a,b}와 {1..5} 펼치기
    for(let i=0;i<p.length;i++){ if(p[i].t!=="l"||p[i].v!=="{") continue; let d=0, cuts=[i], e=-1; for(let j=i;j<p.length;j++){ if(p[j].t!=="l") continue; if(p[j].v==="{") d++; else if(p[j].v===","&&d===1) cuts.push(j); else if(p[j].v==="}"&&!--d){ e=j; break; } } if(e<0) continue;
      let alts; if(cuts.length>1){ cuts.push(e); alts=cuts.slice(1).map((c,k)=>p.slice(cuts[k]+1,c)); } else { const s=p.slice(i+1,e).every(x=>x.t==="l")&&p.slice(i+1,e).map(x=>x.v).join(""), m=s&&s.match(/^(-?\d+|[a-zA-Z])\.\.(-?\d+|[a-zA-Z])(?:\.\.(-?\d+))?$/); if(!m) continue; const num=/\d/.test(m[1]), a=num?+m[1]:m[1].charCodeAt(0), b=num?+m[2]:m[2].charCodeAt(0), st=Math.max(1,Math.abs(+m[3]||1)), w=num&&/^-?0\d|^-?0\d/.test(m[1]+" "+m[2])||/^0\d/.test(m[2])?Math.max(m[1].length,m[2].length):0; alts=[]; for(let x=a;a<=b?x<=b:x>=b;x+=a<=b?st:-st){ alts.push([{t:"l",v:num?String(x).padStart(w,"0"):String.fromCharCode(x)}]); if(alts.length>5000) break; } }
      const rest=this.brace(p.slice(e+1)), pre=p.slice(0,i); return alts.flatMap(a=>this.brace(a)).flatMap(a=>rest.map(r=>[...pre,...a,...r])); }
    return [p]; }
  tilde(p){ if(p[0]?.t!=="l"||p[0].v!=="~") return p; let j=1; while(p[j]?.t==="l"&&/[\w.-]/.test(p[j].v)) j++; if(p[j]&&(p[j].t!=="l"||!/[\/:]/.test(p[j].v))) return p; const n=p.slice(1,j).map(x=>x.v).join(""), h=n===""?this.v.HOME:n==="-"?this.v.OLDPWD:n==="+"?this.cwd:this.h.user(n)?.home; return h===undefined?p:[{t:"q",v:h},...p.slice(j)]; }
  *words(l,io){ const out=[]; for(const w of l) for(const b of this.brace(w.p)) out.push(...yield* this.fields(this.tilde(b),io)); return out; }
  *fields(p,io){
    const F=[]; let f=null, none=0; const add=(s,pat)=>{ f=f||{s:"",p:""}; f.s+=s; f.p+=pat; }, q=s=>s.replace(/[\\*?[\]]/g,"\\$&"), cut=()=>{ if(f) F.push(f); f=null; }, ifs=this.v.IFS??" \t\n";
    const split=s=>{ const w=[...ifs].filter(c=>/\s/.test(c)).join(""), o=[...ifs].filter(c=>!/\s/.test(c)).join(""); if(!ifs){ if(s) add(s,s); return; } let b=""; const push=()=>{ if(b) add(b,b.replace(/\\/g,"\\\\")); b=""; }; for(let i=0;i<s.length;i++){ if(w.includes(s[i])){ push(); cut(); } else if(o.includes(s[i])){ push(); if(!f&&!(i&&w.includes(s[i-1]))) add("",""); cut(); } else b+=s[i]; } push(); };
    for(const x of p){
      if(x.t==="q") add(x.v,q(x.v)); else if(x.t==="l") add(x.v,x.v);
      else if(x.t==="p"){ const s=(yield* this.subst(x.s,io)), n="/dev/fd/"+(this.h._fd=(this.h._fd||63)===40?63:(this.h._fd||64)-1); this.h.put(n,s?s+"\n":"",{u:this.user}); add(n,n); }
      else { let v=x.t==="v"?yield* this.param(x,io):x.t==="c"?yield* this.subst(x.s,io):String(arith(yield* this.one(x.s,io),this));
        if(Array.isArray(v)){ if(x.q&&!v.length&&(x.n==="@"||x.i==="@")) none++; if(x.q&&(x.n==="*"||x.i==="*")){ v=v.join(ifs[0]??""); add(v,q(v)); } else v.forEach((s,i)=>{ if(i) cut(); if(x.q) add(s,q(s)); else split(s); }); }
        else if(x.q) add(v,q(v)); else split(v); } }
    cut(); if(none&&F.length===1&&F[0].s===""&&p.filter(x=>x.t==="q").length===none) return []; return F.flatMap(f=>{ if(isGlob(f.p)&&!this.opt.f){ const g=glob(this.h,f.p,this.cwd,this.user); if(g.length) return g; if(this.opt.nullglob) return []; } return [f.s]; });
  }
  *one(w,io){ let s=""; for(const x of this.tilde(w.p)){ if(x.t==="q"||x.t==="l") s+=x.v; else if(x.t==="p") s+=(yield* this.fields([x],io))[0]; else { const v=x.t==="v"?yield* this.param(x,io):x.t==="c"?yield* this.subst(x.s,io):String(arith(yield* this.one(x.s,io),this)); s+=Array.isArray(v)?v.join(x.n==="*"||x.i==="*"?(this.v.IFS??" ")[0]??"":" "):v; } } return s; }
  *pat(w,io){ let s=""; for(const x of this.tilde(w.p)){ if(x.t==="l") s+=x.v; else if(x.t==="q") s+=x.v.replace(/[\\*?[\]]/g,"\\$&"); else { let v=x.t==="v"?yield* this.param(x,io):yield* this.subst(x.s,io); if(Array.isArray(v)) v=v.join(" "); s+=x.q?v.replace(/[\\*?[\]]/g,"\\$&"):v; } } return s; }

  /* 실행 */
  *list(n,io){ for(const {n:a,bg} of n.l){ if(bg) this.bg(a,io); else yield* this.andor(a,io); } return this.st; }
  *andor(n,io){ const cio=n.ops.length?{...io,cond:1,par:io}:io; let st=yield* this.pipe(n.a[0],cio), ran=0; for(let i=0;i<n.ops.length;i++) if((n.ops[i]==="&&")===(st===0)){ st=yield* this.pipe(n.a[i+1],i+1<n.ops.length?cio:io); ran=i+1; } if(st&&!io.cond&&ran===n.a.length-1&&!n.a[ran].neg&&!(n.a[ran].l.length===1&&/^(?:for|cfor|while|if|case|group)$/.test(n.a[ran].l[0].t))){ if(this.trap.ERR&&(!this.fname||this.opt.E)&&!this._err){ this._err=1; this.st=st; try{ yield* this.trapped(this.trap.ERR,io); }finally{ this._err=0; } this.st=st; } if(this.opt.e) throw new Flow("exit",st); } return st; }
  *pipe(n,io){
    const l=n.l, t0=this.h.t; let st=0; if(n.neg) io={...io,cond:1,par:io};
    if(l.length===1) st=yield* this.cmd(l[0],io);
    else { let feed=io[0]; const sts=[];
      // tail -f | grep 처럼 끝나지 않는 명령이 앞에 있으면, 새로 나온 줄만 뒤로 흘려 보내요
      const live=l[0].t==="cmd"&&/^(?:sudo\s+)?(?:tail\s.*-\w*[fF]|tail\s+-\w*[fF]|journalctl\s(?:.*\s)?-\w*f)/.test(l[0].src)&&!io.bg;
      if(live){ const rest={t:"pipe",l:l.slice(1),src:n.src}, self=this; const sink={w:s=>{ sink.q+=s; },q:"",*flush(){ if(!sink.q) return; const s=sink.q; sink.q=""; yield* self.clone().pipe(rest,{...io,0:{s,i:0}}); }}; return this.st=yield* this.clone().cmd(l[0],{...io,1:sink}); }
      for(let i=0;i<l.length;i++){ const last=i===l.length-1, buf=[]; const o={...io,0:feed,1:last?io[1]:{w:s=>buf.push(s)},after:l.slice(i+1).map(x=>x.src||"")}; if(l[i].both) o[2]=o[1]; const sh=this.clone(); try{ sts.push(yield* sh.cmd(l[i],o)); }catch(e){ if(e instanceof Flow&&e.k==="exit") sts.push(e.v); else if(e instanceof Flow) sts.push(0); else throw e; } if(!last) feed={s:buf.join(""),i:0}; }
      this.v.PIPESTATUS=sts.map(String); st=this.opt.pipefail?sts.filter(Boolean).at(-1)||0:sts.at(-1); }
    if(n.neg) st=st?0:1; if(n.time){ const r=(this.h.t-t0)/1000, f=x=>`${Math.floor(x/60)}m${(x%60).toFixed(3)}s`; io[2].w(`\nreal\t${f(r+.004)}\nuser\t0m0.002s\nsys\t0m0.002s\n`); } if(l.length===1&&l[0].t==="cmd") this.v.PIPESTATUS=[String(st)]; return this.st=st;
  }
  // 뒤에서 돌리기: 만들어 둔 흐름을 시계가 이어 돌려요
  bg(a,io,o={}){ const sh=this.clone({bgjob:true}), h=this.h, src=o.src||a.src; const gen=o.gen||(function*(){ try{ return yield* sh.andor(a,{...io,0:io[0]?.tty?{s:"",i:0}:io[0],bg:1}); }catch(e){ if(e instanceof Flow) return e.v; throw e; } })(); const p=h.spawn({user:this.user,cmd:src.replace(/\s*(?:\d?>>?|&>|<).*$/,"").replace(/^(?:nohup|time)\s+/,"")||src,tty:this.tty||"pts/0",ppid:this.pid,stat:"S",nohup:/^nohup\b/.test(src)||undefined}); return this.job(gen,src,p,io,o); }
  job(gen,src,p,io,{stop,quiet}={}){ const h=this.h, n=Math.max(0,...this.jobs.map(j=>j.n))+1, j={n,gen,src,p,st:stop?"Stopped":"Running",wake:h.t+20,sh:this,step(v){ if(j.busy) return; let r; j.busy=1; try{ r=j.gen.next(v); }catch(e){ if(e instanceof Flow) r={done:1,value:e.v}; else { io?.[2]?.w?.("bash: "+e.message+"\n"); r={done:1,value:1}; } } finally{ j.busy=0; } if(r.done){ j.gen=null; j.st="Done"; j.code=r.value||0; h.procs=h.procs.filter(x=>x!==p); j.onend?.(j.code); return; } if(r.value.t==="sleep") j.wake=h.t+Math.max(1,r.value.n*1000); else if(r.value.t==="tick") j.wake=h.t+1000; else { j.st="Stopped"; p.stat="T"; } }}; p.job=j; this.jobs.push(j); h.jobs.push(j); this.last=p.pid; if(!quiet&&!this.script&&!this.sub) io[2].w(`[${n}] ${p.pid}\n`); if(stop) p.stat="T"; return j; }
  get who(){ return this.script?`${this.name}: line ${this.ln||1}: `:"bash: "; }
  err(io,m){ io[2].w(`${/^line \d+: /.test(m)?this.name+": ":this.who}${m}\n`); }
  *redir(l,io){ const o={...io,par:null}; for(const r of l){ const h=this.h, fd=r.fd??(r.op[0]==="<"?0:1);
      if(r.op==="<<"){ o[fd]={s:yield* this.one(r.w,io),i:0}; continue; } if(r.op==="<<<"){ o[fd]={s:(yield* this.one(r.w,io))+"\n",i:0}; continue; }
      const f=(yield* this.words([r.w],io)); if(f.length!==1) throw new Err(`${r.w.raw}: ambiguous redirect`); const p=f[0];
      if((r.op===">&"||r.op==="<&")&&/^\d+$|^-$/.test(p)){ if(p==="-") o[fd]={w(){},s:"",i:0}; else { if(!o[p]) throw new Err(`${p}: Bad file descriptor`); o[fd]=o[p]; } continue; }
      const tcp=p.match(/^\/dev\/(tcp|udp)\/([^\/]+)\/(\d+)$/); if(tcp){ const e=yield* LX.net.dial(h,tcp[2],+tcp[3]); if(e){ this.err(io,`connect: ${e}`); throw new Err(`${p}: ${e}`); } o[fd]={w(){},s:"",i:0}; continue; }
      if(r.op==="<"){ const n=this.need(p); o[fd]={s:text(n),i:0}; continue; }
      let n; try{ if(this.opt.C&&r.op===">"&&this.find(p).n?.k==="f") throw new Err("cannot overwrite existing file"); n=h.open(p,{cwd:this.cwd,user:this.user,append:r.op.includes(">>"),umask:this.umask}); }catch(e){ throw new Err(`${p}: ${e.message}`); }
      const s=n.k==="c"&&n.null?{w(){},null:1}:n.k==="c"&&n.tty?io.tty||io[1]:{w:t=>h.write(n,t),n,file:p}; if(r.op[0]==="&"||r.op===">&"){ o[1]=s; o[2]=s; } else o[fd]=s; }
    return o; }
  *assign(a,io,into,tr){ const T=function*(self,x,v){ if(tr&&self.opt.x) yield* self.trace(`${x.i!==undefined?`${x.n}[${x.i}]`:x.n}${x.add?"+":""}=${v}`,io); }; for(const x of a){ if(x.l) yield* T(this,x,`(${x.l.map(w=>w.raw).join(" ")})`); if(x.l){ if(this.v[x.n]?.map&&!Array.isArray(this.v[x.n])||x.l.length&&x.l.every(w=>/^\[/.test(w.raw))){ if(!this.v[x.n]?.map||Array.isArray(this.v[x.n])) this.v[x.n]=[]; for(const w of x.l){ const s=yield* this.one(w,io), m=s.match(/^\[([^\]]*)\]=(.*)$/s); if(m) this.setv(`${x.n}[${m[1]}]`,m[2]); } continue; } const w=yield* this.words(x.l,io); this.v[x.n]=x.add?[].concat(this.v[x.n]??[],w):w; continue; } const s=yield* this.one(x.w,io), k=x.i!==undefined?`${x.n}[${x.i}]`:x.n, v=x.add?(this.getv(k)||"")+s:s; yield* T(this,x,s&&xq(s)); if(into) into[k]=v; else this.setv(k,v); if(!into&&this.opt.a) this.ex.add(k); } }
  *cmd(n,io){
    try{ return this.st=yield* this.cmd1(n,io); }
    catch(e){ if(e instanceof Flow||e instanceof More) throw e; if(!(e instanceof Err)){ if(LX.debug) throw e; this.err(io,"내부 오류: "+e.message); return this.st=1; } this.err(io,e.message); this.st=e.code; if(e.fatal&&(this.script||this.sub)) throw new Flow("exit",1); if(this.opt.e&&!io.cond) throw new Flow("exit",e.code); return e.code; }
  }
  *cmd1(n,io){
    if(n.t==="cmd"||!n.r?.length||n._u) return yield* this.cmd2(n,io);
    const seen=this._open; this._open=[]; try{ return yield* this.cmd2(n,io); }finally{ this.unlock(this._open||[]); this._open=seen; }
  }
  *cmd2(n,io){
    if(n.t==="func"){ this.fn[n.name]=n; return 0; }
    if(n.t!=="cmd"){ const o=n.r.length?yield* this.redir(n.r,io):io; if(n.r.length) this._open=n.r.map(r=>o[r.fd??(r.op[0]==="<"?0:1)]).filter(f=>f&&!Object.values(io).includes(f)); const C={...o,cond:1,par:o}; const loop=function*(sh,b){ try{ yield* sh.list(b,o); }catch(e){ if(e instanceof Flow&&(e.k==="break"||e.k==="continue")){ if(e.n>1) throw new Flow(e.k,0,e.n-1); sh.st=0; return e.k; } throw e; } };
      switch(n.t){
        case "group": return yield* this.list(n.b,o);
        case "subsh": { const s=this.clone(); try{ return yield* s.list(n.b,o); }catch(e){ if(e instanceof Flow&&e.k==="exit") return e.v; throw e; } }
        case "if": for(const [c,b] of n.c) if((yield* this.list(c,C))===0) return yield* this.list(b,o); return n.els?yield* this.list(n.els,o):0;
        case "while": { let g=0; this.st=0; let r=0; while(((yield* this.list(n.c,C))===0)!==n.not){ if((yield* loop(this,n.b))==="break"){ r=0; break; } r=this.st; if(++g>20000) throw new Err("너무 오래 돌아서 멈췄어요"); if(g%200===0) yield {t:"sleep",n:.01}; } return r; }
        case "for": { const l=n.l?yield* this.words(n.l,o):this.pos.slice(); let r=0; for(const x of l){ if(this.opt.x){ this.mark(n); yield* this.trace(`for ${n.v} in ${n.l?n.l.map(w=>w.raw).join(" "):'"$@"'}`,io); } this.setv(n.v,x); const k=yield* loop(this,n.b); r=this.st; if(k==="break") break; } return r; }
        case "cfor": { const [a,b,c]=n.s, self=this, ev=function*(w,d){ const s=(yield* self.one(w,o)).trim(); if(self.opt.x){ self.mark(n); yield* self.trace(`(( ${s||"1"} ))`,io); } return arith(s||d,self); }; let r=0,g=0; yield* ev(a,"0"); while(yield* ev(b,"1")){ const k=yield* loop(this,n.b); r=this.st; if(k==="break") break; yield* ev(c,"0"); if(++g>20000) throw new Err("너무 오래 돌아서 멈췄어요"); } return r; }
        case "case": { if(this.opt.x){ this.mark(n); yield* this.trace(`case ${n.w.raw} in`,io); } const s=yield* this.one(n.w,o); for(const [ps,b] of n.c) for(const p of ps) if(globRe(yield* this.pat(p,o)).test(s)) return b.l.length?yield* this.list(b,o):0; return 0; }
        case "arith": { this.mark(n); const s=yield* this.one(n.s,o); if(this.opt.x) yield* this.trace(`(( ${s} ))`,io); return arith(s,this)?0:1; }
        case "cond": this.mark(n); return (yield* this.cond(n.l,o,io))?0:1;
      } }
    this.mark(n); const env={}; let w=yield* this.words(n.w,io);
    if(!w.length){ this.subst_=0; yield* this.assign(n.as,io,undefined,1); if(n.r.length) yield* this.redir(n.r,io); return this.subst_||0; }
    if(n.as.length) yield* this.assign(n.as,io,env,1);
    if(this.opt.x){ yield* this.trace(w.map(xq).join(" "),io); if(w[0]==="export"||w[0]==="readonly") for(const s of w.slice(1)) if(/^\w+=/.test(s)) yield* this.trace(s.replace(/=([^]*)$/,(_,v)=>"="+(v&&xq(v))),io); }
    const o=yield* this.redir(n.r,io); if(w[0]==="exec"&&w.length===1){ for(const k in o) if(io[k]&&io[k]!==o[k]&&!Object.entries(o).some(([q,f])=>f===io[k])) this.unlock([io[k]]); const ch=Object.fromEntries(Object.entries(o).filter(([k,f])=>/^\d+$/.test(k)&&io[k]!==f)); for(let q=io;q;q=q.par) Object.assign(q,ch); if(!this.script&&!this.sub) this.fds={...this.fds,...ch}; return 0; }
    const rc=yield* this.call(w,o,env); if(n.dl) yield* this.assign(n.dl,io); return rc;
  }
  *trapped(t,io){ this.xl=(this.xl||0)+1; try{ yield* this.list(parse(t,this),io); }finally{ this.xl--; } }
  mark(n){ if(this._err) return; this.ln=n.ln+(this.lb||0); this.csrc=n.src; }
  // bash -x 가 보여 주는 줄. PS4 의 첫 글자는 $( ) 깊이만큼 되풀이돼요
  *trace(s,io){ let p=this.v.PS4??"+ "; if(/[$`]/.test(p)){ this.opt.x=0; try{ p=yield* this.one(parser(p,this).dq(),io); }finally{ this.opt.x=1; } } io[2].w(p.slice(0,1).repeat((this.xl||0)+1)+p.slice(1)+s+"\n"); }
  // 이 파일 손잡이로 잡은 flock 잠금을 풀어요
  unlock(l){ const L=this.h.locks; if(L?.size) for(const [n,k] of L) if(k.f&&l.includes(k.f)) L.delete(n); }
  // 낱말 목록을 명령으로 실행
  *call(w,io,env={},{noFn,ext}={}){
    const [name,...a]=w; let sh=this; const f=!noFn&&this.fn[name];
    if(f){ if(this.depth>60) throw new Err(`${name}: maximum function nesting level exceeded`); const old=this.pos, loc=this.loc, fnm=this.fname; const lb=this.lb; this.lb=0; const fst=this.fst; this.fst=[name,...(fst||["main"])]; this.fname=name; this.pos=a; this.loc={}; this.depth++; const back=Object.keys(env).map(k=>[k,this.v[k]]); Object.assign(this.v,env); try{ yield* this.cmd(f.b,io); return this.st; }catch(e){ if(e instanceof Flow&&e.k==="return") return e.v; throw e; }finally{ for(const [k,v] of Object.entries(this.loc)) if(v===undefined) delete this.v[k]; else this.v[k]=v; for(const [k,v] of back) if(v===undefined) delete this.v[k]; else this.v[k]=v; this.pos=old; this.loc=loc; this.fname=fnm; this.fst=fst; this.lb=lb; this.depth--; } }
    const c=new Ctx(this,name,a,io,env);
    if(LX.bi[name]&&!ext) return yield* c.go(LX.bi[name]);
    let path=name, r;
    if(!name.includes("/")){ path=null; for(const d of (env.PATH??this.v.PATH??"").split(":")){ const x=(d||".")+"/"+name, q=this.find(x); if(q.n?.k==="f"&&(q.n.mode&0o111)){ path=x; r=q; break; } } if(!path){ if(name==="") throw new Err(": command not found",127); throw new Err(`${name}: ${LX.nocmd?.(this,name)||"command not found"}${LX.nocmd?.(this,name)?"":"..."}`.replace(/\.\.\.$/,""),127); } }
    else { r=this.find(name); if(r.err) throw new Err(`${name}: ${MSG[r.err]}`,r.err==="EACCES"?126:127); if(r.n.k==="d") throw new Err(`${name}: Is a directory`,126); }
    if(!this.h.may(this.user,r.n,1)) throw new Err(`${name}: Permission denied`,126);
    return yield* this.execNode(r.n,path,c);
  }
  *execNode(n,path,c){
    if(n.exe){ const f=LX.cmd[n.exe]; c.exe=n.exe; return yield* c.go(f); }
    const s=text(n), m=s.match(/^#![ \t]*([^\s]+)(?:[ \t]+([^\s]+))?[ \t]*(\r?)/);
    if(/^\x7fELF/.test(s)){ const p=LX.prog[path]||LX.prog[path.split("/").at(-1)]; if(p) return yield* c.go(p); throw new Err(`${path}: cannot execute binary file: Exec format error`,126); }
    if(/[\x00-\x08]/.test(s.slice(0,80))) throw new Err(`${path}: cannot execute binary file: Exec format error`,126);
    if(m){ const it=(m[1].endsWith("/env")?m[2]:m[1].split("/").at(-1)); if(m[3]) throw new Err(`${path}: ${m[1]}^M: bad interpreter: No such file or directory`,126); if(!/^(?:ba|da)?sh$/.test(it)){ if(!m[1].endsWith("/env")&&!this.h.has(m[1])) throw new Err(`${path}: ${m[1]}: bad interpreter: No such file or directory`,126); if(/^g?awk$/.test(it)){ const sa=(s.match(/^#!\s*\S+(?:\/env)?\s*(.*)/)||[])[1].replace(/^g?awk\s*/,"").split(/\s+/).filter(Boolean); return yield* this.call(["awk",...sa,path,...c.a],c.io,c.env,{noFn:1,ext:1}); } if(LX.interp?.[it]) return yield* c.go(LX.interp[it](s,path)); throw new Err(`${path}: 이 연습 서버에서는 ${it} 프로그램을 돌릴 수 없어요`,126); } }
    if(!this.h.may(this.user,n,4)) throw new Err(`${path}: Permission denied`,126);
    return yield* this.script_(s,path,c.a,c.io,{env:c.env,x:/^#!.*\s-\w*x/.test(s),e:/^#!.*\s-\w*e/.test(s)});
  }
  *script_(s,name,a,io,{env={},x,e,u}={}){ if(this.depth>40) throw new Err("너무 깊게 불렀어요"); const sh=this.child({name,pos:a}); Object.assign(sh.v,env); for(const k in env) sh.ex.add(k); if(x) sh.opt.x=1; if(e) sh.opt.e=1; if(u) sh.opt.u=1; return yield* sh.run(s,{...io}); }
  // 스크립트: 문장 하나씩 읽고 실행(중간까지는 돌고 나서 문법 오류가 나요)
  *run(s,io){ const io0=Object.values(io); if(io.cond&&this.script&&!this.sub) io={...io,cond:0}; let st=0; try{ let l; try{ l=parse(s,this); }catch(e){ if(e instanceof More) e=new Err("syntax error: unexpected end of file",2); if(e instanceof Err){ const nn=s.split("\n").length; this.err(io,(e.message.startsWith("syntax")?`line ${e.line||nn}: `:"")+e.message); return 2; } throw e; } st=yield* this.list(l,io); }catch(e){ if(e instanceof Flow){ st=e.v; } else throw e; } finally{ this._err=1; const sg=this.h.sig; if(sg&&this.trap[sg]){ const t=this.trap[sg]; this.trap[sg]=null; try{ yield* this.trapped(t,io); }catch(e){ if(!(e instanceof Flow)) throw e; } } if(this.script&&!this.sub) this.unlock(Object.values(io).filter(f=>!io0.includes(f))); if(this.trap.EXIT){ const t=this.trap.EXIT; this.trap.EXIT=null; this.st=st; try{ yield* this.list(parse(t,this),io); }catch(e){ if(!(e instanceof Flow)) throw e; } } } return this.st=st; }
  *cond(l,io,io0=io){ let k=0, neg=""; const self=this, X=function*(...a){ if(self.opt.x) yield* self.trace(`[[ ${neg}${a.map(s=>s===""?"''":s).join(" ")} ]]`,io0); neg=""; }, shown=function*(y){ let s=""; for(const p of y.p){ const v=p.t==="l"||p.t==="q"?p.v:yield* self.one({p:[p]},io); s+=p.t==="q"||p.q?v.replace(/[^]/g,"\\$&"):v; } return s; }, or=function*(){ let a=yield* and(); while(l[k]==="||"){ k++; const b=yield* and(); a=a||b; } return a; }, and=function*(){ let a=yield* un(); while(l[k]==="&&"){ k++; const b=yield* un(); a=a&&b; } return a; };
    const un=function*(){ if(l[k]==="!"){ k++; if(typeof l[k]!=="string") neg="! "; return !(yield* un()); } if(l[k]==="("){ k++; const v=yield* or(); k++; return v; } const x=l[k++]; if(!x||typeof x==="string") throw new Err("syntax error in conditional expression",2);
      if(/^-[a-zA-Z]$/.test(x.raw)&&l[k]&&typeof l[k]!=="string"&&!/^(==?|!=|=~|-\w\w)$/.test(l[k].raw)) { const v=yield* self.one(l[k++],io); yield* X(x.raw,v); return testEval(self,[x.raw,v]); }
      const a=yield* self.one(x,io), op=l[k]; if(op===undefined||op==="&&"||op==="||"||op===")"){ yield* X("-n",a); return a!==""; } k++; const y=l[k++]; if(y===undefined) throw new Err("syntax error in conditional expression",2); const o=typeof op==="string"?op:op.raw; if(self.opt.x) yield* X(a,o==="="?"=":o,/^(?:==?|!=|=~)$/.test(o)?yield* shown(y):yield* self.one(y,io));
      if(o==="=="||o==="="||o==="!=") return globRe(yield* self.pat(y,io)).test(a)===(o!=="!=");
      if(o==="=~"){ let re=""; for(const p of y.p) re+=p.t==="l"?p.v:p.t==="q"?p.v.replace(/[^\w\s]/g,"\\$&"):yield* self.one({p:[p]},io); const m=a.match(LX.regex(re,{ere:1})); self.v.BASH_REMATCH=m?[...m].map(z=>z??""):[]; return !!m; }
      const b=yield* self.one(y,io); if(/^-(eq|ne|lt|le|gt|ge)$/.test(o)) return testEval(self,[String(arith(a||"0",self)),o,String(arith(b||"0",self))]); return testEval(self,[a,o,b]); };
    return yield* or(); }
}
// test와 [ ]
function testEval(sh,a){
  const f=(p,l)=>sh.find(p,{follow:!l}).n, n=s=>{ if(!/^\s*-?\d+\s*$/.test(s)) throw new Err(`${s}: integer expression expected`,2); return +s; };
  const U={"-e":p=>!!f(p),"-a":p=>!!f(p),"-f":p=>f(p)?.k==="f","-d":p=>f(p)?.k==="d","-L":p=>f(p,1)?.k==="l","-h":p=>f(p,1)?.k==="l","-s":p=>{ const x=f(p); return !!x&&size(x)>0; },"-r":p=>{ const x=f(p); return !!x&&sh.h.may(sh.user,x,4); },"-w":p=>{ const x=f(p); return !!x&&sh.h.may(sh.user,x,2); },"-x":p=>{ const x=f(p); return !!x&&sh.h.may(sh.user,x,1); },"-z":s=>s==="","-n":s=>s!=="","-v":s=>sh.getv(s)!==undefined,"-t":()=>!sh.script,"-b":p=>f(p)?.k==="c","-c":p=>f(p)?.k==="c","-p":()=>false,"-S":p=>!!f(p)?.sock,"-O":p=>f(p)?.u===sh.user,"-u":p=>!!((f(p)?.mode||0)&0o4000),"-g":p=>!!((f(p)?.mode||0)&0o2000),"-k":p=>!!((f(p)?.mode||0)&0o1000)};
  const B={"=":(x,y)=>x===y,"==":(x,y)=>x===y,"!=":(x,y)=>x!==y,"<":(x,y)=>x<y,">":(x,y)=>x>y,"-eq":(x,y)=>n(x)===n(y),"-ne":(x,y)=>n(x)!==n(y),"-lt":(x,y)=>n(x)<n(y),"-le":(x,y)=>n(x)<=n(y),"-gt":(x,y)=>n(x)>n(y),"-ge":(x,y)=>n(x)>=n(y),"-nt":(x,y)=>(f(x)?.mt??-1)>(f(y)?.mt??-1),"-ot":(x,y)=>(f(x)?.mt??-1)<(f(y)?.mt??-1),"-ef":(x,y)=>!!f(x)&&f(x)===f(y)};
  let k=0; const or=()=>{ let v=and(); while(a[k]==="-o"){ k++; const w=and(); v=v||w; } return v; }, and=()=>{ let v=un(); while(a[k]==="-a"){ k++; const w=un(); v=v&&w; } return v; };
  const un=()=>{ if(B[a[k+1]]&&a.length-k>=3){ const r=B[a[k+1]](a[k],a[k+2]); k+=3; return r; } if(a[k]==="!"){ k++; return !un(); } if(a[k]==="("){ k++; const v=or(); if(a[k++]!==")") throw new Err("`)' expected",2); return v; } if(U[a[k]]&&k+1<a.length){ const r=U[a[k]](a[k+1]); k+=2; return r; } if(k+1<a.length&&!["-a","-o",")"].includes(a[k+1])){ if(a.length-k===2) throw new Err(`${a[k]}: unary operator expected`,2); throw new Err(a.length-k===3?`${a[k+1]}: binary operator expected`:"too many arguments",2); } return a[k++]!==""; };
  if(!a.length) return false; const v=or(); if(k<a.length) throw new Err("too many arguments",2); return v;
}

/* ───────── 명령이 쓰는 도우미 ───────── */
class Ctx{
  constructor(sh,name,a,io,env){ Object.assign(this,{sh,name,a,io,env,h:sh.h,user:sh.user,cwd:sh.cwd,code:0}); }
  *go(f){ try{ let r=f(this); if(r&&typeof r.next==="function") r=yield* r; return r===undefined||r===true?this.code:r===false?1:r; }catch(e){ if(e instanceof Err){ const bi=LX.bi[this.name]; this.io[2].w(`${bi?this.sh.who:""}${e.raw?"":this.name+": "}${e.message}\n`); return e.code; } throw e; } }
  out(s){ if(s) this.io[1].w(s); } say(s=""){ this.io[1].w(s+"\n"); } err(s){ this.io[2].w(s+"\n"); } warn(m,code=1){ this.err(`${this.name}: ${m}`); this.code=code; }
  fail(m,code=1){ throw new Err(m,code); } raw(m,code=1){ throw Object.assign(new Err(m,code),{raw:1}); }
  get tty(){ return !!this.io[1].tty; }
  stdin(){ const i=this.io[0]; if(!i||i.tty) return ""; const s=i.s.slice(i.i); i.i=i.s.length; return s; }
  *input(){ const i=this.io[0]; if(!i?.tty) return this.stdin(); let s=""; for(;;){ const l=yield {t:"line",prompt:"",eof:1}; if(l===null) return s; s+=l+"\n"; } }
  getenv(k){ return this.env[k]??(this.sh.ex.has(k)?this.sh.v[k]:undefined); }
  find(p,o){ return this.sh.find(p,o); }
  // 파일 내용(권한까지 확인). 안 되면 알리고 null
  read(p,{q}={}){ const r=this.find(p); const bad=m=>{ if(!q) this.warn(`${p}: ${m}`); this.code=this.code||1; return null; }; if(r.err) return bad(MSG[r.err]); if(r.n.k==="d") return bad(MSG.EISDIR); if(!this.h.may(this.user,r.n,4)) return bad(MSG.EACCES); if(r.n.k==="c") return ""; return text(r.n); }
  *inputs(l,o){ const out=[]; for(const f of l.length?l:["-"]){ const s=f==="-"?yield* this.input():this.read(f,o); if(s!==null) out.push({f,s}); } return out; }
  create(p,s,o={}){ const n=this.h.open(p,{cwd:this.cwd,user:this.user,umask:this.sh.umask,...o}); if(s) this.h.write(n,s); return n; }
  // opt("alhn:",{all:"a",number:"n:"}) → {a:true,n:"3",_:[나머지],all_n:[여러 번 쓴 값]}
  opt(spec,long={},{stop,num}={}){ const o={_:[]}, S={}; for(let i=0;i<spec.length;i++){ const c=spec[i]; S[c]=spec[i+1]===":"?(spec[i+2]===":"?2:1):0; while(spec[i+1]===":") i++; }
    const set=(k,v)=>{ o[k]=v; (o["all_"+k]=o["all_"+k]||[]).push(v); }; const a=this.a;
    for(let i=0;i<a.length;i++){ const x=a[i]; if(x==="--"){ o._.push(...a.slice(i+1)); break; } if(x==="-"||x[0]!=="-"||x===""){ if(stop){ o._.push(...a.slice(i)); break; } o._.push(x); continue; }
      if(num&&/^-\d+$/.test(x)){ set(num,x.slice(1)); continue; }
      if(x.startsWith("--")){ const e=x.indexOf("="), k=x.slice(2,e<0?undefined:e); let t=long[k]; if(t===undefined){ const m=Object.keys(long).filter(y=>y.startsWith(k)); if(m.length===1) t=long[m[0]]; else if(k==="help"){ throw Object.assign(new Err(LX.help(this.name)),{raw:1,code:0}); } else if(k==="version"){ this.say(`${this.name} (GNU) 8.32`); throw Object.assign(new Err("",0),{raw:1,code:0}); } else { this.err(`${this.name}: unrecognized option '${x}'`); throw Object.assign(new Err(`Try '${this.name} --help' for more information.`,2),{raw:1}); } } const v=t.endsWith(":"); const n=v?t.replace(/:+$/,""):t; if(v){ if(e>=0) set(n,x.slice(e+1)); else if(t.endsWith("::")) set(n,true); else { if(++i>=a.length) this.fail(`option '${x}' requires an argument`,2); set(n,a[i]); } } else set(n,true); continue; }
      for(let j=1;j<x.length;j++){ const c=x[j]; if(S[c]===undefined){ this.err(`${this.name}: invalid option -- '${c}'`); throw Object.assign(new Err(`Try '${this.name} --help' for more information.`,2),{raw:1}); } if(S[c]){ const r=x.slice(j+1); if(r||S[c]===2) set(c,r||true); else { if(++i>=a.length) this.fail(`option requires an argument -- '${c}'`,2); set(c,a[i]); } break; } set(c,true); } }
    return o; }
}

/* ───────── 셸 안의 명령 ───────── */
const B=LX.bi;
B[":"]=B.true=()=>0; B.false=()=>1;
B.cd=c=>{ const sh=c.sh; let p=c.a.filter(x=>!/^-[LP]$/.test(x))[0], show=false; if(c.a.length>1&&!/^-/.test(c.a[0])) c.fail("too many arguments"); if(p===undefined) p=sh.v.HOME; if(p==="-"){ if(!sh.v.OLDPWD) c.fail("OLDPWD not set"); p=sh.v.OLDPWD; show=true; } const r=c.find(p); if(r.err) c.fail(`${p}: ${MSG[r.err]}`); if(r.n.k!=="d") c.fail(`${p}: ${MSG.ENOTDIR}`); if(!c.h.may(c.user,r.n,1)) c.fail(`${p}: ${MSG.EACCES}`); sh.v.OLDPWD=sh.cwd; sh.cwd=join(sh.cwd,p); sh.v.PWD=sh.cwd; sh.ex.add("OLDPWD"); if(show) c.say(sh.cwd); };
B.pwd=c=>c.say(c.a[0]==="-P"?c.find(c.cwd).path:c.cwd);
B.echo=c=>{ let a=c.a, n=false, e=false; while(a.length&&/^-[neE]+$/.test(a[0])){ if(a[0].includes("n")) n=true; if(a[0].includes("e")) e=true; if(a[0].includes("E")) e=false; a=a.slice(1); } let s=a.join(" "); if(e){ const k=s.indexOf("\\c"); if(k>=0){ s=s.slice(0,k); n=true; } s=LX.unesc(s); } c.io[1].w(s+(n?"":"\n")); };
B.printf=c=>{ let a=c.a.slice(), v; if(a[0]==="-v"){ v=a[1]; a=a.slice(2); } if(!a.length) c.fail("usage: printf [-v var] format [arguments]",2); if(a[0]==="--") a.shift(); const s=LX.printf(a[0],a.slice(1),{shell:1}); if(v) c.sh.setv(v,s); else c.out(s); };
B.exit=c=>{ if(c.a[0]!==undefined&&!/^-?\d+$/.test(c.a[0])){ c.err(`bash: exit: ${c.a[0]}: numeric argument required`); throw new Flow("exit",2); } throw new Flow("exit",c.a[0]!==undefined?(+c.a[0]&255):c.sh.st); }; B.logout=B.exit;
B.return=c=>{ throw new Flow("return",c.a[0]!==undefined?+c.a[0]&255:c.sh.st); }; B.break=c=>{ throw new Flow("break",0,+c.a[0]||1); }; B.continue=c=>{ throw new Flow("continue",0,+c.a[0]||1); };
B.shift=c=>{ const n=+(c.a[0]??1); if(n>c.sh.pos.length) return 1; c.sh.pos=c.sh.pos.slice(n); };
const vname=(c,x)=>{ const m=x.match(/^([A-Za-z_]\w*)(?:(\+?)=(.*))?$/s); if(!m) c.fail(`\`${x}': not a valid identifier`); return m; };
B.export=c=>{ const sh=c.sh; let a=c.a; if(!a.length||a[0]==="-p"){ [...sh.ex].sort().forEach(k=>c.say(`declare -x ${k}${sh.v[k]===undefined?"":`="${sh.v[k]}"`}`)); return; } if(a[0]==="-n"){ a.slice(1).forEach(k=>sh.ex.delete(k)); return; } for(const x of a){ const m=vname(c,x); if(m[3]!==undefined) sh.setv(m[1],m[2]?(sh.getv(m[1])||"")+m[3]:m[3]); sh.ex.add(m[1]); } };
B.local=c=>{ const sh=c.sh; if(!sh.loc) c.fail("can only be used in a function"); for(const x of c.a){ if(x[0]==="-") continue; const m=vname(c,x); if(!(m[1] in sh.loc)) sh.loc[m[1]]=sh.v[m[1]]; if(m[3]!==undefined) sh.v[m[1]]=m[3]; else if(sh.loc[m[1]]===sh.v[m[1]]) sh.v[m[1]]=""; } };
B.declare=B.typeset=c=>{ const sh=c.sh, f=c.a.filter(x=>/^[-+]/.test(x)).join(""), a=c.a.filter(x=>!/^[-+]/.test(x)); if(f.includes("F")){ Object.keys(sh.fn).sort().forEach(k=>c.say(`declare -f ${k}`)); return; } if(f.includes("f")){ for(const k of a.length?a:Object.keys(sh.fn)) if(sh.fn[k]) c.say(`${k} () \n${sh.fn[k].src}`); else c.code=1; return; } if(f.includes("p")){ for(const k of a) if(sh.v[k]===undefined) c.warn(`${k}: not found`); else c.say(Array.isArray(sh.v[k])?`declare -a ${k}=(${sh.v[k].map((v,i)=>`[${i}]="${v}"`).join(" ")})`:`declare ${sh.ex.has(k)?"-x":"--"} ${k}="${sh.v[k]}"`); return; } for(const x of a){ const m=vname(c,x); if(sh.loc&&!(m[1] in sh.loc)) sh.loc[m[1]]=sh.v[m[1]]; if(f.includes("i")) (sh.ints=sh.ints||new Set()).add(m[1]); if(f.includes("A")&&!sh.v[m[1]]?.map) sh.v[m[1]]=Object.defineProperty({},"map",{value:1}); else if(m[3]!==undefined) sh.v[m[1]]=f.includes("i")?String(arith(m[3],sh)):m[3]; else if(/[a]/.test(f)&&sh.v[m[1]]===undefined) sh.v[m[1]]=[]; if(f.includes("x")) sh.ex.add(m[1]); if(f.includes("r")) (sh.rdo=sh.rdo||new Set()).add(m[1]); } };
B.readonly=c=>{ for(const x of c.a){ const m=vname(c,x); if(m[3]!==undefined) c.sh.setv(m[1],m[3]); (c.sh.rdo=c.sh.rdo||new Set()).add(m[1]); } };
B.unset=c=>{ for(const x of c.a) if(x==="-f"||x==="-v") continue; else if(c.a[0]==="-f"||c.sh.v[x]===undefined&&c.sh.fn[x]) delete c.sh.fn[x]; else { if(c.sh.rdo?.has(x)) c.fail(`${x}: cannot unset: readonly variable`); const m=x.match(/^(\w+)\[(.+)\]$/); if(m){ const v=c.sh.v[m[1]]; if(v) delete v[Array.isArray(v)?+m[2]:m[2].replace(/^["']|["']$/g,"")]; continue; } delete c.sh.v[x]; c.sh.ex.delete(x); } };
B.set=c=>{ const sh=c.sh, a=c.a; if(!a.length){ Object.keys(sh.v).sort().forEach(k=>c.say(`${k}=${Array.isArray(sh.v[k])?`(${sh.v[k].map((v,i)=>`[${i}]="${v}"`).join(" ")})`:/^[\w\/.:@%+-]*$/.test(sh.v[k])?sh.v[k]:squote(sh.v[k])}`)); return; } for(let i=0;i<a.length;i++){ const x=a[i]; if(x==="--"){ sh.pos=a.slice(i+1); return; } if(!/^[-+]/.test(x)){ sh.pos=a.slice(i); return; } const on=x[0]==="-"; for(const f of x.slice(1)){ if(f==="o"){ const n=a[++i]; if(n===undefined){ for(const [k,q] of Object.entries({allexport:"a",errexit:"e",noclobber:"C",noglob:"f",nounset:"u",pipefail:"pipefail",xtrace:"x"})) c.say(k.padEnd(15)+"\t"+(sh.opt[q]?"on":"off")); return; } const k={errexit:"e",nounset:"u",xtrace:"x",pipefail:"pipefail",noclobber:"C",noglob:"f",allexport:"a",vi:"vi",emacs:"emacs"}[n]; if(!k) c.fail(`${n}: invalid option name`); sh.opt[k]=on; } else if("euxfCahBmvET".includes(f)) sh.opt[f]=on; else c.fail(`-${f}: invalid option`,2); } } };
B.shopt=c=>{ const on=c.a[0]==="-s"; for(const k of c.a.slice(1)) c.sh.opt[k]=on; };
B.alias=c=>{ const A=c.sh.alias; if(!c.a.length||c.a[0]==="-p"){ Object.keys(A).sort().forEach(k=>c.say(`alias ${k}=${squote(A[k])}`)); return; } for(const x of c.a){ const i=x.indexOf("="); if(i<0){ if(A[x]===undefined) c.warn2?.(x)||(c.err(`bash: alias: ${x}: not found`),c.code=1); else c.say(`alias ${x}=${squote(A[x])}`); } else A[x.slice(0,i)]=x.slice(i+1); } };
B.unalias=c=>{ if(c.a[0]==="-a"){ for(const k in c.sh.alias) delete c.sh.alias[k]; return; } for(const x of c.a){ if(c.sh.alias[x]===undefined) c.fail(`${x}: not found`); delete c.sh.alias[x]; } };
B.source=B["."]=function*(c){ if(!c.a.length) c.fail("filename argument required",2); const p=c.a[0], n=c.find(p); if(n.err) c.raw(`${p}: ${MSG[n.err]}`); if(n.n.k==="d") c.fail(`${p}: is a directory`); if(!c.h.may(c.user,n.n,4)) c.raw(`${p}: ${MSG.EACCES}`); const old=c.sh.pos; if(c.a.length>1) c.sh.pos=c.a.slice(1); try{ return yield* c.sh.list(parse(text(n.n),c.sh),c.io); }catch(e){ if(e instanceof Flow&&e.k==="return") return e.v; if(e instanceof More) c.raw(`${p}: syntax error: unexpected end of file`,2); throw e; }finally{ c.sh.pos=old; } };
B.eval=function*(c){ let l; try{ l=parse(c.a.join(" "),c.sh); }catch(e){ if(e instanceof More) c.fail("unexpected EOF while looking for matching quote"); throw e; } return yield* c.sh.list(l,c.io); };
B.exec=function*(c){ const st=yield* c.sh.call(c.a,c.io,c.env); throw new Flow("exit",st); };
B.command=function*(c){ if(/^-[vV]$/.test(c.a[0])) return yield* B.type({...c,out:c.out.bind(c),say:c.say.bind(c),find:c.find.bind(c),err:c.err.bind(c),a:c.a.slice(1),v:c.a[0]}); return yield* c.sh.call(c.a,c.io,c.env,{noFn:1}); }; B.builtin=B.command;
const which=(sh,x)=>{ for(const d of (sh.v.PATH||"").split(":")){ const r=sh.find(d+"/"+x); if(r.n?.k==="f"&&r.n.mode&0o111) return d+"/"+x; } };
B.type=function*(c){ let code=0; const t=c.a[0]==="-t", all=c.a[0]==="-a"; if(c.a[0]==="-p"||c.a[0]==="-P"){ for(const x of c.a.slice(1)){ const p=which(c.sh,x); if(p&&(c.a[0]==="-P"||!B[x]&&!c.sh.fn[x]&&c.sh.alias[x]===undefined)) c.say(p); else if(!p) code=1; } return code; } for(const x of c.a.filter(y=>!/^-[ta]$/.test(y))){ const sh=c.sh, v=c.v==="-v"; let hit=0; if(sh.alias[x]!==undefined){ c.say(v?`alias ${x}='${sh.alias[x]}'`:t?"alias":`${x} is aliased to \`${sh.alias[x]}'`); hit=1; } if((!hit||all)&&/^(if|then|else|fi|for|while|do|done|case|esac|function|\[\[)$/.test(x)){ c.say(v?x:t?"keyword":`${x} is a shell keyword`); hit=1; } if((!hit||all)&&sh.fn[x]){ c.say(v?x:t?"function":`${x} is a function\n${x} () \n${sh.fn[x].src}`); hit=1; } if((!hit||all)&&B[x]){ c.say(v?x:t?"builtin":`${x} is a shell builtin`); hit=1; } if(!hit||all){ const p=which(sh,x); if(p){ c.say(v?p:t?"file":`${x} is ${p}`); hit=1; } } if(!hit){ if(!v&&!t) c.err(`bash: type: ${x}: not found`); code=1; } } return code; };
B.hash=()=>0; B.times=c=>c.say("0m0.031s 0m0.012s\n0m0.120s 0m0.044s"); B.ulimit=c=>{ const L=c.sh.lim=c.sh.lim||{n:1024,u:14932,s:8192,c:0,f:"unlimited",v:"unlimited",l:8192,m:"unlimited",t:"unlimited"}, a=c.a.filter(x=>!/^-[HS]$/.test(x)); if(a[0]==="-a"){ c.say(`core file size              (blocks, -c) ${L.c}\nfile size                   (blocks, -f) ${L.f}\nmax locked memory           (kbytes, -l) ${L.l}\nmax memory size             (kbytes, -m) ${L.m}\nopen files                          (-n) ${L.n}\nstack size                  (kbytes, -s) ${L.s}\ncpu time                   (seconds, -t) ${L.t}\nmax user processes                  (-u) ${L.u}\nvirtual memory              (kbytes, -v) ${L.v}`); return; } const k=(a.find(x=>/^-\w$/.test(x))||"-f")[1], v=a.find(x=>!/^-/.test(x)); if(v===undefined){ c.say(c.a.includes("-H")&&k==="n"?"524288":String(L[k])); return; } if(k==="n"&&+v>524288&&c.user!=="root") c.fail("open files: cannot modify limit: Operation not permitted"); L[k]=v; };
B.umask=c=>{ if(!c.a.length) return c.say(pad(c.sh.umask.toString(8),4)); if(c.a[0]==="-S"){ const m=~c.sh.umask&0o777, r=b=>["r","w","x"].filter((_,i)=>b&(4>>i)).join(""); return c.say(`u=${r(m>>6)},g=${r(m>>3&7)},o=${r(m&7)}`); } if(!/^[0-7]{1,4}$/.test(c.a[0])) c.fail(`${c.a[0]}: octal number out of range`); c.sh.umask=parseInt(c.a[0],8); };
B.test=c=>testEval(c.sh,c.a)?0:1; B["["]=c=>{ if(c.a.at(-1)!=="]") c.fail("missing `]'",2); return testEval(c.sh,c.a.slice(0,-1))?0:1; };
B.let=c=>arith(c.a.join(","),c.sh)?0:1;
B.read=function*(c){ const o=c.opt("rp:st:n:a:d:u:"), names=o._.length?o._:["REPLY"]; let s; const i=c.io[0]; if(i?.tty||!i){ s=yield {t:"line",prompt:o.p||"",hide:!!o.s,eof:1}; if(s===null) return 1; if(o.s) c.io[2].w(""); } else { if(i.i>=i.s.length){ for(const n of names) c.sh.v[n]=""; return 1; } const d=o.d===""?"\0":o.d||"\n"; const e=i.s.indexOf(d,i.i); s=i.s.slice(i.i,e<0?undefined:e); i.i=e<0?i.s.length:e+1; if(e<0) c.code=s?1:1; } if(!o.r) s=s.replace(/\\(.)/g,"$1"); if(o.n) s=s.slice(0,+o.n); const ifs=c.env.IFS??c.sh.v.IFS??" \t\n", W=[...ifs].filter(x=>/\s/.test(x)).join(""), O=[...ifs].filter(x=>!/\s/.test(x)), e=x=>x.replace(/[\]\\^-]/g,"\\$&"); if(o.a){ c.sh.v[o.a]=ifs?s.split(new RegExp(`[${e(ifs)}]+`)).filter(Boolean):[s]; return c.code; } if(ifs&&W) s=s.replace(new RegExp(`^[${W}]+|[${W}]+$`,"g"),""); const sep=ifs?new RegExp(O.length?`^(?:[${W}]*[${e(O.join(""))}][${W}]*${W?`|[${W}]+`:""})`.replace(/\[\]\*/g,""):`^[${W}]+`):null; names.forEach((n,k)=>{ if(k===names.length-1||!sep){ c.sh.setv(n,k===names.length-1||!k?s:""); if(!sep) s=""; return; } let j=0; while(j<s.length&&!sep.test(s.slice(j))) j++; c.sh.setv(n,s.slice(0,j)); s=s.slice(j).replace(sep,""); }); return c.code; };
B.mapfile=B.readarray=c=>{ const o=c.opt("tn:"); c.sh.v[o._[0]||"MAPFILE"]=c.stdin().replace(/\n$/,"").split("\n").map(l=>o.t?l:l+"\n"); };
B.trap=c=>{ if(!c.a.length||c.a[0]==="-p"){ const K=c.a.slice(1).map(x=>x.replace(/^SIG/,"").replace(/^0$/,"EXIT")); for(const k in c.sh.trap) if(c.sh.trap[k]!=null&&(!K.length||K.includes(k))) c.say(`trap -- ${squote(c.sh.trap[k])} ${/^(?:EXIT|ERR|DEBUG|RETURN)$/.test(k)?k:"SIG"+k}`); return; } if(c.a[0]==="--") c.a.shift(); if(c.a[0]==="-l") return c.say(" 1) SIGHUP\t 2) SIGINT\t 9) SIGKILL\t15) SIGTERM"); const [t,...s]=c.a; for(const x of s) c.sh.trap[x.replace(/^SIG/,"").replace(/^0$/,"EXIT")]=t==="-"?null:t; };
B.history=c=>{ const H=c.sh.hist; if(c.a[0]==="-c"){ H.length=0; return; } if(c.a[0]==="-w"||c.a[0]==="-a"){ c.create(c.sh.v.HOME+"/.bash_history",H.join("\n")+"\n"); return; } if(c.a[0]==="-d"){ H.splice(+c.a[1]-1,1); return; } const n=c.a[0]?+c.a[0]:H.length; if(isNaN(n)) c.fail(`${c.a[0]}: numeric argument required`); H.slice(-n||H.length).forEach((l,i,a)=>c.say(`${String(H.length-a.length+i+1).padStart(5)}  ${c.sh.v.HISTTIMEFORMAT?LX.fmtTime(c.h.t-(H.length-i)*41000,c.sh.v.HISTTIMEFORMAT):""}${l}`)); };
const jobOf=(c,s)=>{ const J=c.sh.jobs.filter(j=>j.st==="Running"||j.st==="Stopped"); if(!s||s==="%+"||s==="%%") return J.filter(j=>j.st==="Stopped").at(-1)||J.at(-1); if(s==="%-") return J.at(-2); const m=s.match(/^%?(\d+)$/); return m?J.find(j=>j.n===+m[1]):/^%\?/.test(s)?J.find(j=>j.src.includes(s.slice(2))):J.find(j=>j.src.startsWith(s.replace(/^%/,""))); };
const jline=(j,J,l)=>{ const live=J.filter(x=>x.st==="Running"||x.st==="Stopped"), k=live.at(-1)===j?"+":live.at(-2)===j?"-":" "; return `[${j.n}]${k}  ${l?j.p.pid+" ":""}${(j.st==="Done"&&j.code?`Exit ${j.code}`:j.st).padEnd(24)}${j.src}${j.st==="Running"?" &":""}`; };
B.jobs=c=>{ const l=c.a.includes("-l"), J=c.sh.jobs; if(c.a.includes("-p")) return J.forEach(j=>c.say(String(j.p.pid))); J.forEach(j=>c.say(jline(j,J,l))); c.sh.jobs=J.filter(j=>j.st==="Running"||j.st==="Stopped"); };
B.bg=c=>{ const j=jobOf(c,c.a[0]); if(!j) c.fail(`${c.a[0]||"current"}: no such job`); if(j.st==="Running") c.fail(`job ${j.n} already in background`); j.st="Running"; j.p.stat="S"; j.wake=j.rem?c.h.t+j.rem:Math.max(j.wake,c.h.t); j.rem=0; c.say(`[${j.n}]+ ${j.src} &`); };
B.fg=function*(c){ const j=jobOf(c,c.a[0]); if(!j) c.fail(`${c.a[0]||"current"}: no such job`); c.say(j.src); j.st="Running"; j.p.stat="S"; j.fg=true; if(j.rem) j.wake=c.h.t+j.rem; j.rem=0; c.sh.jobs=c.sh.jobs.filter(x=>x!==j); while(j.gen){ const w=Math.max(0,(j.wake-c.h.t)/1000); if(w>0) yield {t:"sleep",n:w,job:j}; else j.step(); } return j.code||0; };
B.disown=c=>{ const l=c.a.filter(x=>x[0]!=="-"); const js=c.a.includes("-a")?c.sh.jobs.slice():[jobOf(c,l[0])]; if(!js[0]) c.fail(`${l[0]||"current"}: no such job`); for(const j of js){ j.p.nohup=true; if(!c.a.includes("-h")) c.sh.jobs=c.sh.jobs.filter(x=>x!==j); } };
B.wait=function*(c){ const id=c.a[0]; const J=id?[c.sh.jobs.find(j=>String(j.p.pid)===id||"%"+j.n===id)||c.h.jobs.find(j=>String(j.p.pid)===id)]:c.sh.jobs.slice(); if(id&&!J[0]) c.fail(`pid ${id} is not a child of this shell`,127); let g=0; for(const j of J) while(j.gen&&j.st==="Running"&&g++<5000) yield {t:"sleep",n:Math.max(.02,(j.wake-c.h.t)/1000)}; c.sh.jobs=c.sh.jobs.filter(j=>!J.includes(j)||j.gen); return id?J[0].code||(J[0].sig?128+J[0].sig:0):0; };
B.pushd=c=>{ const sh=c.sh; sh.ds=sh.ds||[]; const old=sh.cwd; let p=c.a[0]; if(!p){ if(!sh.ds.length) c.fail("no other directory"); p=sh.ds.shift(); } const r=c.find(p); if(r.err) c.fail(`${p}: ${MSG[r.err]}`); sh.ds.unshift(old); sh.v.OLDPWD=old; sh.cwd=sh.v.PWD=join(sh.cwd,p); B.dirs(c); };
B.popd=c=>{ const sh=c.sh; if(!sh.ds?.length) c.fail("directory stack empty"); sh.v.OLDPWD=sh.cwd; sh.cwd=sh.v.PWD=sh.ds.shift(); B.dirs(c); }; B.dirs=c=>{ const H=c.sh.v.HOME; c.say([c.sh.cwd,...(c.sh.ds||[])].map(d=>d===H?"~":d.startsWith(H+"/")?"~"+d.slice(H.length):d).join(" ")); };
B.getopts=c=>{ const [spec,name,...r]=c.a, a=r.length?r:c.sh.pos, sh=c.sh; let i=+(sh.v.OPTIND||1), k=sh._ok||1; const w=a[i-1]; if(!w||w[0]!=="-"||w==="-"||w==="--"){ if(w==="--") sh.v.OPTIND=String(i+1); else sh.v.OPTIND=String(i); sh._ok=1; sh.v[name]="?"; return 1; } const ch=w[k], at=spec.replace(/^:/,"").indexOf(ch), arg=spec.replace(/^:/,"")[at+1]===":"; const nextw=()=>{ i++; k=1; }; if(at<0||ch===":"){ sh.v[name]="?"; if(spec[0]===":") sh.v.OPTARG=ch; else c.err(`${sh.name}: illegal option -- ${ch}`); if(++k>=w.length) nextw(); } else if(arg){ if(w.length>k+1){ sh.v.OPTARG=w.slice(k+1); nextw(); } else if(a[i]===undefined){ if(spec[0]===":"){ sh.v[name]=":"; sh.v.OPTARG=ch; } else { sh.v[name]="?"; c.err(`${sh.name}: option requires an argument -- ${ch}`); } nextw(); sh.v.OPTIND=String(i); sh._ok=k; return 0; } else { sh.v.OPTARG=a[i]; i+=2; k=1; } sh.v[name]=ch; } else { sh.v[name]=ch; delete sh.v.OPTARG; if(++k>=w.length) nextw(); } sh.v.OPTIND=String(i); sh._ok=k; return 0; };
B.help=c=>{ if(!c.a.length) return c.say("GNU bash, version 5.1.8(1)-release (x86_64-redhat-linux-gnu)\n셸 안에 들어 있는 명령이에요. `help 이름'으로 하나씩 볼 수 있어요.\n\n"+Object.keys(B).filter(k=>/^\w+$/.test(k)).sort().map(k=>k.padEnd(12)).join("").replace(/(.{72})/g,"$1\n").trimEnd()); for(const x of c.a){ if(!B[x]) c.fail(`no help topics match \`${x}'.  Try \`help help' or \`man -k ${x}' or \`info ${x}'.`); c.say(LX.help(x)); } };

/* ───────── 터미널: 로그인한 셸을 쌓아 두고 한 줄씩 받아요 ───────── */
class Term{
  constructor(sh,write){ this.stack=[sh]; this.write=write; this.buf=""; this.cmds=[]; sh.tty="pts/0"; }
  get sh(){ return this.stack.at(-1); }
  get prompt(){ return this.buf?this.sh.prompt("PS2"):this.sh.prompt(); }
  io(){ const tty={tty:1,see:s=>{ this.cap&&this.cap(s); },w:s=>{ this.cap&&this.cap(s); this.write(s); }}; return {0:{tty:1},1:tty,2:{tty:1,w:s=>{ this.capE&&this.capE(s); this.write(s); }},tty,...this.sh.fds}; }
  // !! · !$ · !문자열 · ^옛^새
  history(line){ const H=this.sh.hist; let ch=false; if(/^\^/.test(line)){ const [,a,b=""]=line.split("^"); if(!H.length) throw new Err("event not found"); return [H.at(-1).replace(a,()=>b),true]; } let q=false; const out=line.replace(/\\!|'|!(!|\$|\^|\*|-?\d+|\?[^?]+\??|[A-Za-z.\/][\w.\/-]*)(:[pts0-9$^*]+)?/g,(m,e,mod)=>{ if(m==="'"){ q=!q; return m; } if(q||m==="\\!") return m; const last=H.at(-1), W=s=>s.match(/(?:"[^"]*"|'[^']*'|\S)+/g)||[]; let r; if(e==="!") r=last; else if(e==="$") r=last&&W(last).at(-1); else if(e==="^") r=last&&W(last)[1]; else if(e==="*") r=last&&W(last).slice(1).join(" "); else if(/^-?\d+$/.test(e)) r=+e<0?H.at(+e):H[e-1]; else if(e[0]==="?") r=[...H].reverse().find(x=>x.includes(e.replace(/\?/g,""))); else r=[...H].reverse().find(x=>x.startsWith(e)); if(r===undefined) throw new Err(`${m}: event not found`); ch=true; if(mod){ if(/:\$/.test(mod)) r=W(r).at(-1); else if(/:\d/.test(mod)) r=W(r)[+mod.slice(1)]; } return r; }); return [out,ch]; }
  *line(l){ // 한 줄 입력 → 실행
    const sh=this.sh, io=this.io(); let src=l;
    if(!this.buf){ try{ const nl=l.indexOf("\n"), [x0,ch]=this.history(nl<0?l:l.slice(0,nl)), x=nl<0?x0:x0+l.slice(nl); if(ch){ this.write(x+"\n"); src=x; } }catch(e){ this.write("bash: "+e.message+"\n"); return; } }
    const all=this.buf?this.buf+"\n"+src:src; let ast; const hist=()=>{ const t=all.replace(/\n$/,""); if(t.trim()&&t[0]!==" "&&sh.hist.at(-1)!==t) sh.hist.push(t); };
    try{ ast=parse(all,sh); }catch(e){ if(e instanceof More){ this.buf=all; return; } this.buf=""; hist(); sh.st=e.code||2; this.write("bash: "+e.message+"\n"); return; }
    this.buf=""; hist(); if(!all.trim()) { this.notice(sh); return; }
    const rec={line:all,out:"",err:"",cwd:sh.cwd,user:sh.user,host:sh.h.name}; this.cap=s=>{ if(rec.out.length<4e5) rec.out+=s.replace(/\x1b\[[\d;]*m/g,""); }; this.capE=s=>rec.err+=s; this.now=rec;
    
    try{ yield* sh.list(ast,io); }catch(e){ if(e instanceof Flow){ if(e.k==="exit"){ sh.st=e.v; yield* this.pop(); } else if(e.k==="return") this.write("bash: return: can only `return' from a function or sourced script\n"); } else throw e; }
    finally{ if(sh.h.sig==="INT") sh.st=130; rec.code=sh.st; this.cap=this.capE=null; this.cmds.push(rec); this.tick(1); this.notice(this.sh); }
  }
  tick(sec){ const n=this.sh.h.net; for(const h of n?.hosts||[this.sh.h]) h.advance(sec); }
  notice(sh){ for(const j of sh.jobs.filter(j=>!j.gen&&j.st!=="Running"&&j.st!=="Stopped"||j.st==="Stopped"&&!j.told)){ if(j.st==="Stopped"){ j.told=1; continue; } this.write(jline(j,sh.jobs)+"\n"); } sh.jobs=sh.jobs.filter(j=>j.st==="Running"||j.st==="Stopped"); }
  *pop(){ const sh=this.sh; if(sh.jobs.some(j=>j.st==="Stopped")&&!sh.warned){ sh.warned=1; this.write("There are stopped jobs.\n"); return; } if(this.stack.length===1){ this.write("logout\n(여기가 처음 접속한 서버라서 더 나갈 곳이 없어요)\n"); return; } this.stack.pop(); sh.onexit?.(); if(sh.kind==="ssh"){ for(const j of sh.jobs) if(!j.p.nohup) sh.h.kill(j.p,1); this.write(`logout\nConnection to ${sh.h.name} closed.\n`); } else this.write("exit\n"); sh.h.procs=sh.h.procs.filter(p=>p!==sh.proc); }
  push(sh){ sh.tty=sh.tty||this.sh.tty; sh.script=sh.sub=false; sh.jobs=[]; this.stack.push(sh); }
  // Ctrl+Z: 돌던 흐름을 멈춘 작업으로
  suspend(gen,src,rem=5){ const sh=this.sh, io=this.io(); const p=sh.h.spawn({user:sh.user,cmd:src,tty:"pts/0",ppid:sh.pid}); const j=sh.job(gen,src,p,io,{stop:true,quiet:true}); j.told=1; j.rem=rem*1000; this.write(`^Z\n[${j.n}]+  Stopped                 ${src}\n`); sh.st=148; return j; }
}
Object.assign(LX,{Err,Flow,More,Host,Shell,Ctx,Term,parse,node,text,size,blen,MSG,join,pad,globRe,arith,which,squote,CLS,bracket});
})();
if(typeof module!=="undefined") module.exports=LX;
