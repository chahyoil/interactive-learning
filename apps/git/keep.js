/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const NOTE="연습용 작은 저장소예요. 커밋 번호는 앱이 만든 값이에요.";
const END="~~~~"; // 파일이 없음을 나타내는 표시

/* ═════════ 가상 저장소: Git의 규칙을 작게 옮긴 모형 ═════════
   파일은 한 줄짜리 글이에요. 커밋은 그때의 파일 모두(사진)와 부모를 기억해요. */
class Fail extends Error{}
const fail=m=>{ throw new Fail(m); };
const hex=s=>{ let h=2166136261; for(const c of s){ h^=c.codePointAt(0); h=Math.imul(h,16777619); } h^=h>>>15; h=Math.imul(h,2246822507); h^=h>>>13; h=Math.imul(h,3266489909); h^=h>>>16; return (h>>>0).toString(16).padStart(8,"0").slice(0,7); };
const same=(a,b)=>{ const k=new Set([...Object.keys(a),...Object.keys(b)]); return [...k].every(f=>a[f]===b[f]); };
const names=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x)))].sort();
class Repo{
  constructor(db){ this.db=db||{}; this.heads={main:null}; this.track={}; this.at={b:"main"}; this.index={}; this.work={}; this.ref=[]; this.merging=null; this.remote=null; }
  get head(){ return this.at.b!==undefined?this.heads[this.at.b]:this.at.id; }
  tree(id){ return id?this.db[id].tree:{}; }
  put(msg,tree,parents){ const n=Object.keys(this.db).length+1, id=hex(n+msg+parents.join()); this.db[id]={id,msg,tree:{...tree},parents,n}; return id; }
  move(id,why){ if(this.at.b!==undefined) this.heads[this.at.b]=id; else this.at={id}; this.ref.unshift({id,why}); }
  past(id){ const s=new Set(), q=[id]; while(q.length){ const x=q.pop(); if(x&&!s.has(x)){ s.add(x); q.push(...this.db[x].parents); } } return s; }
  base(a,b){ const A=this.past(a), c=[...this.past(b)].filter(x=>A.has(x)); return c.find(x=>!c.some(y=>y!==x&&this.past(y).has(x)))||null; }
  // 이름 → 커밋
  find(t){
    const m=/^(.+?)((?:~\d*|\^)*)$/.exec(t)||fail(`‘${t}’을 찾을 수 없어요.`), n=m[1]; let id;
    const r=/^HEAD@\{(\d+)\}$/.exec(n);
    if(r) id=this.ref[+r[1]]?.id; else if(n==="HEAD"||n==="@") id=this.head; else if(n in this.heads) id=this.heads[n]; else if(n in this.track) id=this.track[n];
    else if(/^[0-9a-f]{4,}$/.test(n)){ const c=Object.keys(this.db).filter(x=>x.startsWith(n)&&!this.db[x].far); if(c.length===1) id=c[0]; }
    if(!id) fail(`‘${n}’이라는 브랜치나 커밋이 없어요.`);
    for(const p of m[2].match(/~\d*|\^/g)||[]) for(let k=p==="^"?1:p==="~"?1:+p.slice(1);k>0;k--) id=this.db[id].parents[0]||fail(`‘${t}’까지 거슬러 올라갈 커밋이 없어요.`);
    return id;
  }
  dirty(){ const h=this.tree(this.head); return names(h,this.index).filter(f=>this.index[f]!==h[f]||this.work[f]!==this.index[f]); }
  untracked(){ return names(this.work).filter(f=>!(f in this.index)&&!(f in this.tree(this.head))); }
  // 다른 커밋의 파일로 바꾸기. 저장 안 한 변경이 지워질 것 같으면 멈춰요.
  load(id){
    const a=this.tree(this.head), b=this.tree(id), risk=names(a,b,this.index,this.work).filter(f=>a[f]!==b[f]&&(this.index[f]!==a[f]||this.work[f]!==this.index[f])&&!(this.work[f]===b[f]&&this.index[f]===b[f]));
    if(risk.length) fail(`저장하지 않은 변경이 사라질 수 있어요: ${risk.join(", ")}\n먼저 커밋하거나 git restore로 버리세요.`);
    for(const f of names(a,b)) if(a[f]!==b[f]) for(const o of [this.index,this.work]) if(f in b) o[f]=b[f]; else delete o[f];
  }
  clean(what){ if(this.merging) fail("합치는 중이에요. 충돌을 풀고 커밋하거나 git merge --abort로 그만두세요."); if(this.dirty().length) fail(`커밋하지 않은 변경이 있어서 ${what} 수 없어요. 먼저 커밋하세요.`); }
  three(b,o,t){ const tree={}, hit=[]; for(const f of names(b,o,t)){ const v=o[f]===t[f]?o[f]:o[f]===b[f]?t[f]:t[f]===b[f]?o[f]:(hit.push(f),undefined); if(v!==undefined) tree[f]=v; } return {tree,hit}; }
  merge(id,label){
    this.clean("합칠"); const me=this.head; if(this.past(me).has(id)) return "Already up to date. (이미 모두 들어 있어요)";
    if(this.past(id).has(me)){ this.load(id); this.move(id,`merge ${label}: Fast-forward`); return `Fast-forward\n${me.slice(0,7)} → ${id.slice(0,7)} (이름표만 앞으로 옮겼어요)`; }
    const o=this.tree(me), t=this.tree(id), {tree,hit}=this.three(this.tree(this.base(me,id)),o,t), msg=`${label} 합치기`;
    if(hit.length){ this.index={...tree}; this.work={...tree}; for(const f of hit){ if(f in o) this.index[f]=o[f]; this.work[f]=`<<<<<<< HEAD | ${o[f]??"(지움)"} | ======= | ${t[f]??"(지움)"} | >>>>>>> ${label}`; } this.merging={id,msg,files:hit}; fail(`CONFLICT: ${hit.join(", ")}\n양쪽이 같은 곳을 다르게 고쳤어요. 파일을 고친 뒤 git add, git commit 하세요.`); }
    const c=this.put(msg,tree,[me,id]); this.load(c); this.move(c,`merge ${label}`); return `Merge made by the 'ort' strategy.\n[${c}] 부모가 둘인 커밋이 생겼어요.`;
  }
  rebase(id,label){
    this.clean("옮겨 붙일"); const me=this.head; const skip=this.past(id); if(this.past(me).has(id)&&![...this.past(me)].some(x=>!skip.has(x)&&this.db[x].parents.length>1)) return "Current branch is up to date. (이미 그 위에 있어요)";
    const list=[...this.past(me)].filter(x=>!skip.has(x)&&this.db[x].parents.length<2).sort((a,b)=>this.db[a].n-this.db[b].n), n0=Object.keys(this.db), made=[{id,why:"rebase (start): "+label}]; let tip=id;
    for(const x of list){ const c=this.db[x], r=this.three(this.tree(c.parents[0]),this.tree(tip),c.tree); if(r.hit.length){ for(const k of Object.keys(this.db)) if(!n0.includes(k)) delete this.db[k]; fail(`CONFLICT: ${r.hit.join(", ")}\n연습용 저장소라 옮기기를 그만두고 원래대로 돌려 놨어요. git merge로 합쳐 보세요.`); } if(!same(r.tree,this.tree(tip))){ tip=this.put(c.msg,r.tree,[tip]); made.push({id:tip,why:"rebase (pick): "+c.msg}); } }
    this.load(tip); this.ref.unshift(...made.reverse()); if(this.at.b!==undefined) this.move(tip,"rebase (finish)"); else this.at={id:tip}; const cnt=made.filter(x=>x.why.startsWith("rebase (pick)")).length; return list.length?`Successfully rebased.\n커밋 ${cnt}개를 ${label} 위에 새로 만들었어요.`:`Fast-forward`;
  }
  reach(){ const s=new Set(); for(const id of [...Object.values(this.heads),...Object.values(this.track),this.head]) if(id) for(const x of this.past(id)) s.add(x); return s; }
}

/* ───────── 명령어 ───────── */
const words=s=>(s.match(/"[^"]*"|'[^']*'|[^\s"']+/g)||[]).map(w=>w.replace(/^(["'])(.*)\1$/,"$2"));
const CMDS={
  status(R){ const h=R.tree(R.head), a=names(h,R.index).filter(f=>h[f]!==R.index[f]), cf=R.merging?.files||[], b=names(R.index).filter(f=>R.index[f]!==R.work[f]&&!cf.includes(f)), u=R.untracked().filter(f=>!cf.includes(f)), k=(x,f)=>f in x?"":"(지움) ", o=[R.at.b!==undefined?`On branch ${R.at.b}`:`HEAD detached at ${R.head}`];
    if(R.merging) o.push("합치는 중이에요."); if(cf.length) o.push("풀지 않은 충돌: "+cf.join(", ")); const t=R.track["origin/"+R.at.b]; if(t){ const x=R.past(R.head), y=R.past(t), p=[...x].filter(i=>!y.has(i)).length, q=[...y].filter(i=>!x.has(i)).length; if(p||q) o.push(`origin보다 ${[p&&p+"개 앞섬",q&&q+"개 뒤처짐"].filter(Boolean).join(", ")}`); }
    if(a.length) o.push("커밋할 변경: "+a.map(f=>k(R.index,f)+f).join(", ")); if(b.length) o.push("담지 않은 변경: "+b.map(f=>k(R.work,f)+f).join(", ")); if(u.length) o.push("새 파일: "+u.join(", ")); if(!a.length&&!b.length&&!u.length&&!R.merging) o.push("nothing to commit, working tree clean"); return o.join("\n"); },
  add(R,a){ if(!a.length) fail("무엇을 담을지 적어 주세요. 예: git add ."); const all=names(R.work,R.index), l=a.includes(".")||a.includes("-A")?all:a; for(const f of l){ if(!all.includes(f)) fail(`‘${f}’ 파일이 없어요.`); if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f]; } if(R.merging) R.merging.files=R.merging.files.filter(f=>!l.includes(f)); return ""; },
  commit(R,a){
    const all=/^-a/.test(a[0]||""), k=a.findIndex(x=>/^-a?m$/.test(x)), amend=a.includes("--amend"); let msg=k>=0?a[k+1]:undefined;
    if(k>=0&&!msg) fail('메시지를 적어 주세요. 예: git commit -m "메뉴 추가"');
    if(all){ for(const f of names(R.index)) if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f]; if(R.merging) R.merging.files=[]; }
    if(R.merging){ if(R.merging.files.length) fail(`아직 풀지 않은 충돌이 있어요: ${R.merging.files.join(", ")}\n고친 뒤 git add로 알려 주세요.`); const c=R.put(msg||R.merging.msg,R.index,[R.head,R.merging.id]); R.merging=null; R.move(c,"commit (merge): "+R.db[c].msg); return `[${R.at.b??"detached"} ${c}] ${R.db[c].msg}`; }
    if(amend){ const o=R.db[R.head]||fail("고칠 커밋이 없어요."); const c=R.put(msg||o.msg,R.index,o.parents); R.move(c,"commit (amend)"); return `[${R.at.b??"detached"} ${c}] ${R.db[c].msg}`; }
    if(!msg) fail('이 앱에는 편집기가 없어요. -m 뒤에 메시지를 적어 주세요.\n예: git commit -m "메뉴 추가"');
    if(same(R.index,R.tree(R.head))) fail(R.dirty().length||R.untracked().length?"담아 둔 변경이 없어요. 먼저 git add 하세요.":"nothing to commit, working tree clean\n바뀐 게 없어요.");
    const c=R.put(msg,R.index,R.head?[R.head]:[]); R.move(c,"commit: "+msg); return `[${R.at.b??"detached"} ${c}] ${msg}`; },
  log(R,a){ if(!R.head) fail("아직 커밋이 없어요."); const s=a.includes("--all")?R.reach():R.past(R.head), tag=id=>{ const t=[...Object.entries(R.heads),...Object.entries(R.track)].filter(e=>e[1]===id).map(e=>e[0]===R.at.b?"HEAD → "+e[0]:e[0]); if(R.at.b===undefined&&R.head===id) t.unshift("HEAD"); return t.length?` (${t.join(", ")})`:""; }; return [...s].sort((x,y)=>R.db[y].n-R.db[x].n).map(id=>`${id}${tag(id)} ${R.db[id].msg}`).join("\n"); },
  reflog(R){ return R.ref.map((r,i)=>`${r.id} HEAD@{${i}} ${r.why}`).join("\n")||"아직 기록이 없어요."; },
  show(R,a){ const c=R.db[R.find(a[0]||"HEAD")], p=R.tree(c.parents[0]), l=names(p,c.tree).filter(f=>p[f]!==c.tree[f]); return `${c.id} ${c.msg}\n`+l.flatMap(f=>[p[f]!==undefined&&`- ${f}: ${p[f]}`,c.tree[f]!==undefined&&`+ ${f}: ${c.tree[f]}`]).filter(Boolean).join("\n"); },
  diff(R,a){ const st=a.includes("--staged")||a.includes("--cached"), x=st?R.tree(R.head):R.index, y=st?R.index:R.work; return names(x).concat(st?names(y).filter(f=>!(f in x)):[]).filter(f=>x[f]!==y[f]).flatMap(f=>[x[f]!==undefined&&`- ${f}: ${x[f]}`,y[f]!==undefined&&`+ ${f}: ${y[f]}`]).filter(Boolean).join("\n")||"다른 점이 없어요."; },
  branch(R,a){
    if(!a.length||a[0]==="-a"||a[0]==="-v") return [...Object.keys(R.heads).filter(b=>R.heads[b]).map(b=>(b===R.at.b?"* ":"  ")+b),...(a[0]==="-a"?Object.keys(R.track).map(b=>"  "+b):[])].join("\n");
    if(/^-[dD]$/.test(a[0])){ const b=a[1]; if(!(b in R.heads)) fail(`‘${b??""}’ 브랜치가 없어요.`); if(b===R.at.b) fail("지금 서 있는 브랜치는 지울 수 없어요. 다른 브랜치로 옮긴 뒤 지우세요."); if(a[0]==="-d"&&!R.past(R.head).has(R.heads[b])) fail(`‘${b}’에 아직 합치지 않은 커밋이 있어요.\n그래도 지우려면 git branch -D ${b}`); delete R.heads[b]; return `Deleted branch ${b}.`; }
    if(a[0].startsWith("-")) fail(`‘${a[0]}’ 옵션은 여기서 쓸 수 없어요.`); mk(R,a[0],a[1]); return ""; },
  switch(R,a){ const c=/^-[cC]$/.test(a[0]||""), d=a[0]==="--detach"; if(!a.length||(c||d)&&!a[1]&&!d) fail("어디로 옮길지 적어 주세요. 예: git switch main"); if(R.merging) fail("합치는 중에는 옮길 수 없어요.");
    if(c){ const s=a[2]?R.find(a[2]):R.head; mk(R,a[1],a[2]); R.load(s); R.at={b:a[1]}; R.ref.unshift({id:s,why:"switch: "+a[1]}); return `Switched to a new branch '${a[1]}'`; }
    if(d){ const id=R.find(a[1]||"HEAD"); R.load(id); R.at={id}; R.ref.unshift({id,why:"switch: "+id}); return `HEAD is now at ${id} ${R.db[id].msg}`; }
    if(a[0] in R.heads){ if(R.at.b===a[0]){ if(R.head) R.ref.unshift({id:R.head,why:"switch: "+a[0]}); return `Already on '${a[0]}'`; } const id=R.heads[a[0]]; if(!id) fail("아직 커밋이 없는 브랜치예요."); R.load(id); R.at={b:a[0]}; R.ref.unshift({id,why:"switch: "+a[0]}); return `Switched to branch '${a[0]}'`; }
    if("origin/"+a[0] in R.track){ mk(R,a[0],"origin/"+a[0]); return CMDS.switch(R,a); }
    let id; try{ id=R.find(a[0]); }catch(e){} fail(id?"git switch는 브랜치 이름을 받아요. 커밋으로 가려면 git checkout이나 git switch --detach를 쓰세요.":`‘${a[0]}’ 브랜치가 없어요. 새로 만들려면 git switch -c ${a[0]}`); },
  checkout(R,a){ if(!a.length) fail("어디로 옮길지 적어 주세요."); if(a[0]==="-b") return CMDS.switch(R,["-c",...a.slice(1)]); if(a[0]==="--") return CMDS.restore(R,a.slice(1)); if(a[0] in R.heads) return CMDS.switch(R,a); if(!(a[0] in R.track)&&"origin/"+a[0] in R.track) return CMDS.switch(R,a); if(a[0] in R.index&&!/^[0-9a-f]{4,}$/.test(a[0])) return CMDS.restore(R,a);
    if(R.merging) fail("합치는 중에는 옮길 수 없어요."); const o=CMDS.switch(R,["--detach",a[0]]); return o+"\n지금은 브랜치 없이 커밋에 서 있어요. 돌아가려면 git switch main"; },
  restore(R,a){ const st=a.includes("--staged"), l=a.filter(x=>x!=="--staged"&&x!=="--"), h=R.tree(R.head); if(!l.length) fail("되돌릴 파일을 적어 주세요. 예: git restore 메뉴.txt"); const from=st?h:R.index, to=st?R.index:R.work, all=l.includes(".")?names(R.index,st?h:{}):l; for(const f of all){ if(!st&&R.merging?.files.includes(f)) fail(`‘${f}’은 아직 풀지 않은 충돌이에요. 고친 뒤 git add 하세요.`); if(!(f in R.index)&&!(f in h)) fail(`‘${f}’은 Git이 아직 모르는 파일이에요.`); if(f in from) to[f]=from[f]; else if(st) delete to[f]; else fail(`‘${f}’은 담아 둔 내용이 없어요.`); } return ""; },
  merge(R,a){ if(a[0]==="--abort"){ if(!R.merging) fail("합치는 중이 아니에요."); R.merging=null; R.move(R.head,"reset: HEAD"); R.index={...R.tree(R.head)}; R.work={...R.index}; return "합치기 전으로 돌아왔어요."; } if(a.some(x=>x.startsWith("-"))) fail("이 연습용 저장소에서는 옵션 없이 git merge 브랜치 만 쓸 수 있어요."); const n=a.filter(x=>!x.startsWith("-"))[0]; if(!n) fail("무엇을 합칠지 적어 주세요. 예: git merge feature"); return R.merge(R.find(n),n); },
  rebase(R,a){ const n=a.filter(x=>!x.startsWith("-"))[0]; if(a.some(x=>x.startsWith("-"))) fail("이 연습용 저장소에서는 옵션 없이 git rebase 브랜치 만 쓸 수 있어요."); if(!n) fail("어디로 옮겨 붙일지 적어 주세요. 예: git rebase main"); return R.rebase(R.find(n),n); },
  reset(R,a){ const o=a.find(x=>x.startsWith("--"))||"--mixed", n=a.find(x=>!x.startsWith("--"))||"HEAD"; if(!["--soft","--mixed","--hard"].includes(o)) fail("--soft, --mixed, --hard 중에서 고르세요."); if(n in R.index&&!(n in R.heads)) return CMDS.restore(R,["--staged",n]); const id=R.find(n), t=R.tree(id), old={...R.index,...R.tree(R.head)}; if(R.merging){ if(o==="--soft") fail("합치는 중에는 --soft를 쓸 수 없어요."); R.merging=null; } R.move(id,"reset: "+n); if(o!=="--soft") R.index={...t}; if(o==="--hard"){ for(const f of Object.keys(old)) delete R.work[f]; Object.assign(R.work,t); } return o==="--hard"?`HEAD is now at ${id} ${R.db[id].msg}`:`이름표를 ${id}로 옮겼어요.`; },
  revert(R,a){ if(a.some(x=>x.startsWith("-")&&x!=="--no-edit")) fail("이 연습용 저장소에서는 옵션 없이 git revert 커밋 만 쓸 수 있어요."); const n=a.filter(x=>!x.startsWith("-"))[0]; if(!n) fail("되돌릴 커밋을 적어 주세요. 예: git revert HEAD"); R.clean("되돌릴"); const c=R.db[R.find(n)]; if(c.parents.length>1) fail("합친 커밋은 어느 쪽을 남길지 정해야 해서, 이 앱에서는 되돌릴 수 없어요."); const r=R.three(c.tree,R.tree(R.head),R.tree(c.parents[0])); if(r.hit.length) fail(`CONFLICT: ${r.hit.join(", ")}\n뒤의 커밋이 같은 곳을 또 고쳐서 되돌리기를 그만뒀어요.`); if(same(r.tree,R.tree(R.head))) fail("이미 되돌려진 상태라 바뀔 게 없어요."); const id=R.put(`되돌림: ${c.msg}`,r.tree,[R.head]); R.load(id); R.move(id,"revert: "+c.msg); return `[${R.at.b??"detached"} ${id}] 되돌림: ${c.msg}`; },
  fetch(R){ const o=R.remote||fail("연결된 원격 저장소가 없어요."), l=[]; for(const [b,id] of Object.entries(o.heads)) if(id&&R.track["origin/"+b]!==id){ l.push(`${R.track["origin/"+b]?"":"[새 브랜치] "}${b} → origin/${b}`); R.track["origin/"+b]=id; for(const x of R.past(id)) delete R.db[x].far; } return l.join("\n")||"새로 받을 게 없어요."; },
  pull(R,a){ if(R.at.b===undefined) fail("브랜치 위에 서 있을 때만 받을 수 있어요."); if(a.some(x=>x.startsWith("-")&&!["--rebase","--no-rebase","--ff-only"].includes(x))) fail("--rebase나 --no-rebase를 쓸 수 있어요."); if(a.includes("--rebase")) R.clean("받아서 옮겨 붙일"); const f=CMDS.fetch(R), t=R.track["origin/"+R.at.b]||fail(`원격 저장소에 ‘${R.at.b}’ 브랜치가 없어요.`), me=R.head, split=!R.past(me).has(t)&&!R.past(t).has(me);
    if(split&&!a.includes("--rebase")&&!a.includes("--no-rebase")) fail(f+"\nfatal: Need to specify how to reconcile divergent branches.\n양쪽에 다른 커밋이 있어요. 합치려면 git pull --no-rebase,\n옮겨 붙이려면 git pull --rebase"); const n="origin/"+R.at.b; return f+"\n"+(a.includes("--rebase")&&!R.past(t).has(me)?R.rebase(t,n):R.merge(t,n)); },
  push(R,a){ const no=a.find(x=>x.startsWith("-")&&!["-u","--set-upstream","-f","--force","--force-with-lease"].includes(x)); if(no) fail(`‘${no}’ 옵션은 여기서 쓸 수 없어요.`); const o=R.remote||fail("연결된 원격 저장소가 없어요."), force=a.includes("--force")||a.includes("-f"), lease=a.includes("--force-with-lease"), p=a.filter(x=>!x.startsWith("-")), b=p[1]||R.at.b||fail("브랜치 위에 서 있을 때만 올릴 수 있어요."); if(p[0]&&p[0]!=="origin") fail(`‘${p[0]}’이라는 원격 저장소가 없어요. 여기서는 origin이에요.`); const id=R.heads[b]||fail(`‘${b}’ 브랜치가 없어요.`), now=o.heads[b], k="origin/"+b;
    if(!now&&!p[1]) fail(`‘${b}’는 처음 올리는 브랜치예요.\ngit push -u origin ${b}`); if(now===id){ R.track[k]=id; return "Everything up-to-date"; } if(lease&&now!==R.track[k]) fail("! [rejected] (stale info)\n마지막으로 받아 온 뒤에 원격이 바뀌어서 멈췄어요.\ngit fetch로 받아서 살펴보고 먼저 합치세요."); if(now&&!R.past(id).has(now)&&!force&&!lease) fail("! [rejected] (fetch first)\n원격에 내게 없는 커밋이 있어요. 먼저 git pull 하세요."); o.heads[b]=id; R.track[k]=id; return `${now?now:"[새 브랜치]"} → ${id}  ${b} → ${b}`; }
};
const mk=(R,n,from)=>{ if(!n||!/^[^\s~^:?*[\\@{-][^\s~^:?*[\\]*$/.test(n)) fail("쓸 수 없는 브랜치 이름이에요."); if(n in R.heads) fail(`‘${n}’ 브랜치가 이미 있어요.`); R.heads[n]=from?R.find(from):R.head||fail("커밋을 하나 만든 뒤에 브랜치를 만들 수 있어요."); };
const LIST="git status · add · commit · log · show · diff · restore\ngit branch · switch · checkout · merge · rebase\ngit reset · revert · reflog · fetch · pull · push\nls · cat 파일 · rm 파일 · echo 내용 > 파일";
function sh(R,line){ // → [{c,t}]
  const w=words(line.trim()), out=t=>t?[{c:"out",t}]:[]; if(!w.length) return [];
  try{
    const e=/^echo\s+(.*?)\s*>(>?)\s*(\S+)$/.exec(line.trim());
    if(e){ if(e[2]) fail("여기서는 한 줄짜리 파일만 다뤄요. > 하나로 새로 써 주세요."); R.work[e[3]]=words(e[1]).join(" "); return []; }
    if(w[0]==="ls") return out(names(R.work).join("  ")||"(빈 폴더)");
    if(w[0]==="cat") return out(R.work[w[1]]??fail(`‘${w[1]??""}’ 파일이 없어요.`));
    if(w[0]==="rm"){ if(!(w[1] in R.work)) fail(`‘${w[1]??""}’ 파일이 없어요.`); delete R.work[w[1]]; return []; }
    if(w[0]==="echo") return out(w.slice(1).join(" ")); if(w[0]==="clear") return null; if(/^(help|도움말)$/.test(w[0])) return [{c:"note",t:LIST}];
    if(w[0]!=="git") fail(`‘${w[0]}’는 여기서 쓸 수 없어요. ‘도움말’을 쳐 보세요.`); if(!w[1]||w[1]==="help"||w[1]==="--help") return [{c:"note",t:LIST}];
    if(!Object.hasOwn(CMDS,w[1])) fail(`git: '${w[1]}' is not a git command.\n철자를 확인하거나 ‘도움말’을 쳐 보세요.`);
    return out(CMDS[w[1]](R,w.slice(2)));
  }catch(x){ if(!(x instanceof Fail)) throw x; return [{c:"err",t:x.message}]; }
}
const build=(...cmds)=>{ const R=new Repo(); for(const c of cmds) for(const l of sh(R,c)) if(l.c==="err") throw new Error(c+": "+l.t); R.ref=R.ref.slice(); return R; };
// 남이 원격에 직접 올린 커밋
const friend=(R,msg,file,text)=>{ const o=R.remote, p=o.heads.main; o.heads.main=R.put(msg,{...R.tree(p),[file]:text},[p]); R.db[o.heads.main].far=true; }; // far: 아직 안 받아서 내 컴퓨터에 없는 커밋

/* ───────── 그림 ───────── */
const fitT=(t,w,size=16)=>{ if(textW(t,size)<=w) return t; while(t&&textW(t+"…",size)>w) t=t.slice(0,-1); return t+"…"; };
// 커밋마다 (열, 줄)을 정해요. main은 맨 뒷줄, 다른 브랜치는 앞줄.
function place(R,heads,show){
  const col={}, lane={}, used=new Set(), depth=id=>col[id]??=Math.max(-1,...R.db[id].parents.map(depth))+1;
  const tips=[...heads,...[...show].sort((a,b)=>R.db[b].n-R.db[a].n)];
  for(const t of tips){ const run=[]; let x=t; while(x&&show.has(x)&&lane[x]===undefined){ run.push(x); x=R.db[x].parents[0]; } if(!run.length) continue; let l=t===heads[0]?0:x?lane[x]:0; const free=k=>run.every(i=>!used.has(depth(i)+","+k)); while(!free(l)) l++; for(const i of run){ lane[i]=l; used.add(depth(i)+","+l); } }
  return id=>[depth(id),lane[id]];
}
function graph(R,{pre="",y=0,x=0,repo=R,ghost=true,gap=132,span=0}={}){
  const own=repo===R, heads=[repo.heads.main,...Object.entries(repo.heads).filter(e=>e[0]!=="main").map(e=>e[1]),...Object.values(repo.track||{}),own?R.head:null].filter(Boolean), live=new Set(); for(const h of heads) for(const i of R.past(h)) live.add(i);
  const show=new Set(live); if(own&&ghost) for(const r of R.ref) for(const i of R.past(r.id)) show.add(i);
  const at=place(R,heads,show), B=[], L=[], W=[], cols=Math.max(span,...[...show].map(i=>at(i)[0])), x0=x-(cols*gap+104)/2;
  for(const id of show){ const c=R.db[id], [a,b]=at(id); B.push({id:pre+id,x:x0+a*gap,y:y+b*130,z:0,w:104,d:64,h:26,top:c.parents.length>1&&textW(c.msg,16)>94?"합치기":fitT(c.msg,94),ts:16,face:id.slice(0,4),fs:16,tone:live.has(id)?(own&&id===R.head?"sun":c.parents.length>1?"acc":""):"ghost"}); c.parents.forEach((p,k)=>W.push({from:pre+id,to:pre+p,tone:!live.has(id)?"mute":k?"acc":"solid",arrow:1})); }
  const tag={}; for(const [n,id] of [...Object.entries(repo.heads),...Object.entries(repo.track||{})]) if(id) (tag[id]??=[]).push(n);
  if(own&&R.at.b===undefined) (tag[R.head]??=[]).unshift("HEAD");
  // 이름표는 커밋 글자를 가리지 않게, 맨 뒷줄은 오른쪽 위에 앞줄은 왼쪽 아래에 하나씩 쌓아요.
  for(const [id,ns] of Object.entries(tag)){ const b=B.find(v=>v.id===pre+id), back=at(id)[1]===0, cur=n=>own&&(n===R.at.b||n==="HEAD"); ns.sort((p,q)=>cur(q)-cur(p));
    ns.forEach((n,i)=>L.push({id:pre+"ref_"+n,x:b.x+52+(back?32+i*8:-35),y:b.y+32+(back?-32-i*8:35),z:26,dy:back?-50-i*44:75+i*44,text:cur(n)&&n!=="HEAD"?"HEAD → "+n:n,tone:cur(n)?"sun":n.startsWith("origin/")?"mute":""})); }
  return {B,L,W};
}
// 세 자리: 작업 폴더 → 담아 둔 곳 → 저장소
function zones(R,{all=false}={}){
  const h=R.tree(R.head), fs=names(h,R.index,R.work).slice(0,4), Z=[["작업 폴더",R.work,R.index],["담아 둔 곳",R.index,h],["마지막 커밋",h,h]], B=[], L=[];
  Z.forEach(([t,o,ref],i)=>{ const x=-300+i*205; B.push({id:"zone"+i,x,y:-130,z:0,w:184,d:232,h:10,tone:"dark"}); L.push({id:"zl"+i,x:x+92,y:102,z:0,dy:30,text:t,tone:i===2?"":"mute"}); fs.forEach((f,j)=>{ if(f in o) B.push({id:`f${i}_${f}`,x:x+12,y:-122+j*56,z:10,w:160,d:48,h:14,top:fitT(`${f.replace(".txt","")}: ${/^<<</.test(o[f])||i===1&&R.merging?.files.includes(f)?"충돌!":o[f]}`,148,17),ts:17,tone:/^<<</.test(o[f])||i===1&&R.merging?.files.includes(f)?"bad":i<2&&o[f]!==ref[f]?"sun":"",delay:j*40}); }); });
  return {B,L};
}
const join=(...s)=>({B:s.flatMap(x=>x.B||[]),L:s.flatMap(x=>x.L||[]),W:s.flatMap(x=>x.W||[])});

/* ───────── 레슨에서 함께 쓰는 것 ───────── */
// 설명 칸을 짧게 유지하려고 기록 창 높이를 줄여요. 위로 굴리면 지난 기록이 보여요.
const hands=(S,list,done,hint)=>`<style>.term .log{max-height:108px}#body code{white-space:nowrap}</style>${term(S.log,"run")}<div class="picks code">${list.map(t=>`<button type="button" data-run="run" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div><p class="${done?"ok-msg":""}" style="margin-top:10px">${done||hint}</p>`;
const run=(S,v)=>{ if(!v.trim()) return; const o=sh(S.R,v); if(o===null){ S.log=[]; return; } S.log.push({c:"cmd",t:v},...o); if(S.log.length>60) S.log=S.log.slice(-60); S.hist.push(v); };
const lesson=o=>({legend:NOTE,...o,init:()=>({step:0,R:new Repo(),log:[],hist:[],...(o.vars||{})}),enter:S=>{ S.log=[]; S.hist=[]; S.R=(o.steps[S.step].repo||(()=>new Repo()))(); Object.assign(S,o.vars||{}); },acts:{run,...(o.acts||{})}});
const where=R=>R.at.b!==undefined?R.at.b:"커밋 "+(R.head||"").slice(0,4);
const stat=R=>{ const h=R.tree(R.head), a=names(h,R.index).filter(f=>h[f]!==R.index[f]).length, b=names(R.index,R.work).filter(f=>R.index[f]!==R.work[f]).length; return [["서 있는 곳",where(R),0],["안 담은 변경",b+"개",b],["담아 둔 변경",a+"개",a]]; };
const simple=R=>[["서 있는 곳",where(R),1],["커밋",R.reach().size+"개",0]];
const used=(S,re)=>S.hist.some(c=>re.test(c));

/* ═════════ 1. 커밋은 사진 찍기 ═════════ */
const L1=(()=>{
  const A=['echo 김밥 > 메뉴.txt','git add .','git commit -m "메뉴 시작"'], B=['echo 10시 > 시간.txt','git add .','git commit -m "시간 추가"'], C=['echo 김밥,라면 > 메뉴.txt','git add .','git commit -m "라면 추가"'];
  const three=()=>build(...A,...B,...C);
  return lesson({id:"commit",title:"커밋은 사진 찍기",sub:"파일을 담고, 찍고, 예전 모습으로 돌아가 봐요.",vars:{pick:2},
    goals:[["Git이 해결하는 문제",0],["세 자리: 작업 폴더, 담아 둔 곳, 저장소",1],["담고 찍는 방법",2],["커밋에 들어 있는 것",3],["예전 모습 보기와 되돌리기",5]],
    hud:S=>S.step===0?[["커밋","3개",0]]:S.step===3?[["고른 커밋",`${S.pick+1}번째`,1]]:S.step===4?simple(S.R):stat(S.R),
    steps:[
      {n:"왜 쓸까",k:"개념",h:"‘최종_진짜최종’은 이제 그만",repo:three,
       b:`<p>파일을 고칠 때마다 이름을 바꿔 저장하면 무엇이 달라졌는지 알 수 없어요. Git은 원하는 순간마다 파일들의 모습을 <b>사진</b>처럼 찍어 줄줄이 이어 둬요.</p><p>이 사진 한 장이 <b>커밋</b>이에요. 언제든 예전 사진으로 돌아갈 수 있어요.</p>`,
       r:`Git은 2005년에 리눅스를 만든 리누스 토르발스가 처음 만들었어요.`,
       scene:S=>{ const p=["메뉴_최종","메뉴_진짜최종","메뉴_최종2","메뉴_이게최종"].map((t,i)=>({id:"old"+i,x:-70-i*5,y:-230-i*3,z:i*27,w:150,d:84,h:25,face:t,fs:16,delay:i*90})), g=graph(S.R,{y:30}); g.L=[{id:"gl",x:-132,y:62,z:26,dy:-74,text:"Git: 사진이 순서대로 이어져요",tone:"sun"}]; return join({B:p},g); }},
      {n:"세 자리",k:"원리",h:"파일은 세 자리를 지나가요",repo:()=>build(...A,'echo 김밥,라면 > 메뉴.txt','git add .','echo 10시 > 시간.txt'),
       b:`<p><b>작업 폴더</b>에서 파일을 고치고, 찍을 것만 <b>담아 둔 곳</b>에 올리고, 커밋하면 <b>저장소</b>에 남아요.</p><p>왜 두 번에 나눌까요? 여러 파일을 고쳤어도 <b>관련 있는 것만 골라</b> 한 커밋으로 묶기 위해서예요.</p><p>노란 파일은 다음 자리와 내용이 다른 파일이에요.</p>`,
       r:`담아 둔 곳의 이름은 스테이징 영역(staging area) 또는 인덱스예요.`,
       scene:S=>zones(S.R)},
      {n:"담고 찍기",k:"직접 해보기",h:"첫 커밋을 만들어요",
       b:`<p>단추를 차례로 누르거나 직접 쳐 보세요. 엔터를 누르면 실행돼요.</p>`,
       c:S=>hands(S,[A[0],"git add .",'git commit -m "메뉴 시작"',"git status"],S.R.head&&"<b>해냈어요!</b> 내용을 바꿔 한 번 더 찍어 보세요.","파일을 만들고 → 담고 → 찍어요."),
       scene:S=>zones(S.R)},
      {n:"사진 속",k:"직접 해보기",h:"커밋은 바뀐 것만이 아니라 전체예요",repo:three,
       b:`<p>커밋은 그때 담아 둔 곳에 있던 <b>모든 파일</b>을 기억해요. 바뀌지 않은 파일은 전에 저장한 것을 그대로 가리켜서 자리를 낭비하지 않아요.</p>`,
       c:S=>{ const l=[...S.R.past(S.R.head)].reverse(), c=S.R.db[l[S.pick]]; return ctl(picks("어느 커밋을 열어 볼까요?","pick",l.map(i=>S.R.db[i].msg),S.pick))+`<p>번호 <b>${c.id}</b>, 부모 ${c.parents[0]?`<b>${c.parents[0]}</b>`:"없음(첫 커밋)"}.</p><p>커밋마다 <b>부모</b>를 기억해서 줄이 이어져요. 화살표는 부모를 가리켜요.</p>`; },
       r:`번호는 내용과 부모 등을 섞어 계산한 해시예요. 기본 방식에서는 40자인데, 화면에는 보통 앞 7자쯤만 나와요.`,
       scene:S=>{ const g=graph(S.R,{y:-150}), l=[...S.R.past(S.R.head)].reverse(), id=l[S.pick], c=S.R.db[id], p=S.R.tree(c.parents[0]), b=g.B.find(v=>v.id===id); g.B.forEach(v=>v.tone=v.id===id?"sun":""); g.L=[]; const fs=names(c.tree), f=fs.map((n,i)=>({id:"in"+i,x:b.x+52-fs.length*95+i*190+5,y:40,z:0,w:180,d:70,h:16,top:`${n}: ${c.tree[n]}`,ts:18,tone:p[n]!==c.tree[n]?"sun":""})); return join(g,{B:f,L:f.map((v,i)=>({id:"il"+i,x:v.x+90,y:110,z:0,dy:30,text:p[fs[i]]!==c.tree[fs[i]]?"이번에 바뀜":"그대로 재사용",tone:p[fs[i]]!==c.tree[fs[i]]?"":"mute"})),W:[[[b.x+52,b.y+70,2],[b.x+52,34,2]]]}); }},
      {n:"옛날로",k:"직접 해보기",h:"예전 사진으로 가 봐요",repo:three,
       b:`<p><b>HEAD</b>는 ‘지금 내가 서 있는 곳’이에요. 다른 커밋으로 옮기면 커밋해 둔 파일도 그때 모습으로 바뀌어요.</p>`,
       c:S=>hands(S,["git log","git checkout HEAD~1","cat 메뉴.txt","git switch main"],S.R.ref.some(r=>r.why==="switch: "+r.id)&&S.R.at.b==="main"&&"<b>무사히 돌아왔어요.</b> 옛날을 구경해도 최신 커밋은 그대로예요.","<code>HEAD~1</code>은 ‘한 칸 전’이라는 뜻이에요. 다녀온 뒤 main으로 돌아와요."),
       scene:S=>{ const g=graph(S.R,{y:-130}), w=names(S.R.work), y=Math.max(60,Math.max(...g.B.map(b=>b.y))+150), f=w.map((n,i)=>({id:"wf"+n,x:-w.length*95+i*190+5,y,z:0,w:180,d:66,h:16,top:fitT(`${n}: ${S.R.work[n]}`,168,18),ts:18})); return join(g,{B:f,L:[{id:"wl",x:0,y:y+66,z:0,dy:30,text:"지금 폴더 안",tone:"mute"}]}); }},
      {n:"버리기",k:"직접 해보기",h:"고친 걸 되돌려요",repo:()=>{ const R=three(); R.work["메뉴.txt"]="아무거나"; return R; },
       b:`<p>메뉴 파일을 잘못 고쳤어요. <code>git restore</code>는 <b>담아 둔 내용</b>으로 되돌려요. 이미 담았다면 <code>--staged</code>로 먼저 내려놓아요.</p>`,
       c:S=>hands(S,["git add 메뉴.txt","git restore --staged 메뉴.txt","git restore 메뉴.txt"],S.hist.length>0&&!S.R.dirty().length&&S.R.work["메뉴.txt"]==="김밥,라면"&&"<b>원래대로 돌아왔어요.</b>","노란 파일이 모두 사라지면 성공이에요."),
       r:`버린 내용은 되찾기 어려워요. 먼저 git diff(담았다면 git diff --staged)로 확인하세요.`,
       scene:S=>zones(S.R)}
    ]});
})();

/* ═════════ 2. 브랜치와 합치기 ═════════ */
const BASE=['echo 김밥 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"','echo 김밥,라면 > 메뉴.txt','git commit -am "라면 추가"'];
const FORK=[...BASE,'git switch -c event','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','git switch main','echo 9시 > 시간.txt','git commit -am "일찍 열기"'];
const L2=lesson({id:"branch",title:"브랜치와 합치기",sub:"따로 작업하다가 하나로 합치는 과정을 눈으로 봐요.",
  goals:[["브랜치는 움직이는 이름표",0],["브랜치 만들고 옮기기",1],["빨리 감기와 합치기 커밋",3],["충돌을 푸는 순서",4],["다 쓴 브랜치 정리",5]],
  hud:S=>[...simple(S.R),["브랜치",Object.keys(S.R.heads).length+"개",S.step<3]],
  steps:[
    {n:"이름표",k:"개념",h:"브랜치는 커밋에 붙인 이름표예요",repo:()=>build(...BASE,"git branch event"),
     b:`<p>브랜치는 폴더를 통째로 복사한 게 아니에요. <b>커밋 하나를 가리키는 이름표</b>일 뿐이라 만드는 데 시간이 거의 안 들어요.</p><p>새 커밋을 만들면 <b>지금 서 있는 브랜치</b>의 이름표만 앞으로 움직여요. HEAD가 어느 이름표에 서 있는지 알려 줘요.</p>`,
     scene:S=>graph(S.R)},
    {n:"갈라지기",k:"직접 해보기",h:"행사 준비를 따로 해 봐요",repo:()=>build(...BASE),
     b:`<p>main은 그대로 두고 <b>event</b> 브랜치에서 작업해요. <code>-c</code>는 ‘만들면서 옮기기’예요.</p>`,
     c:S=>hands(S,["git switch -c event","echo 반값 > 행사.txt","git add .",'git commit -m "행사 준비"',"git switch main","ls"],S.R.heads.event&&!S.R.past(S.R.heads.main).has(S.R.heads.event)&&!("행사.txt" in S.R.tree(S.R.heads.main))&&"<b>이름표가 따로 움직였어요.</b> main으로 옮겨 ls를 치면 행사.txt가 안 보여요.","event를 만들고, 거기서 커밋해 보세요."),
     scene:S=>graph(S.R)},
    {n:"빨리 감기",k:"직접 해보기",h:"앞서간 이름표를 따라가요",repo:()=>build(...FORK.slice(0,-2)),
     b:`<p>event를 만든 뒤 main에는 새 커밋이 없었어요. 이럴 땐 합치는 커밋 없이 <b>이름표만 앞으로</b> 옮기고, 폴더의 파일도 거기에 맞춰요. 빨리 감기(fast-forward)라고 해요.</p>`,
     c:S=>hands(S,["git merge event","git log"],S.R.heads.main===S.R.heads.event&&"행사.txt" in S.R.tree(S.R.heads.main)&&"<b>main이 event를 따라잡았어요.</b> 새 커밋은 생기지 않았어요.","합칠 때는 <b>받는 쪽</b>(main)에 서서 명령해요."),
     scene:S=>graph(S.R)},
    {n:"합치기",k:"직접 해보기",h:"둘 다 나아갔다면 합친 커밋을 만들어요",repo:()=>build(...FORK),
     b:`<p>이번엔 main도 ‘일찍 열기’로 나아갔어요. Git은 갈라진 지점과 양쪽을 비교해서 <b>부모가 둘인 커밋</b>을 만들어요.</p>`,
     c:S=>hands(S,["git merge event","ls","cat 시간.txt"],S.R.db[S.R.head].parents.length>1&&"<b>합쳐졌어요!</b> 행사.txt도 있고, 시간도 9시예요.","서로 다른 파일을 고쳐서 부딪힐 게 없어요."),
     r:`갈라진 지점, 내 것, 상대 것. 이 셋을 비교해서 3-way 병합이라고 해요.`,
     scene:S=>graph(S.R)},
    {n:"충돌",k:"직접 해보기",h:"같은 곳을 다르게 고쳤다면",repo:()=>build(...BASE,'git switch -c event','echo 김밥,떡볶이 > 메뉴.txt','git commit -am "떡볶이 추가"','git switch main','echo 김밥,우동 > 메뉴.txt','git commit -am "우동으로"'),
     b:`<p>둘 다 메뉴를 고쳤어요. Git은 어느 쪽이 맞는지 <b>모르니까 사람에게 물어봐요.</b></p>`,
     c:S=>hands(S,["git merge event","cat 메뉴.txt","echo 김밥,우동,떡볶이 > 메뉴.txt","git add .","git commit"],[...S.R.past(S.R.head)].some(i=>S.R.db[i].parents.length>1)&&!/<<<<<<</.test(S.R.tree(S.R.head)["메뉴.txt"])&&"<b>충돌을 풀었어요!</b> 고치고, 담고, 커밋하면 끝이에요.",S.R.db[S.R.head].parents.length>1?"충돌 표시가 그대로 커밋됐어요. cat으로 보고 파일을 고쳐서 다시 커밋하세요.":S.R.merging?"파일을 원하는 모습으로 고친 뒤 담고 커밋하세요. 그만두려면 <code>git merge --abort</code>":"먼저 합쳐 보세요. 충돌은 고장이 아니에요."),
     scene:S=>S.R.merging?zones(S.R):graph(S.R)},
    {n:"정리",k:"직접 해보기",h:"다 쓴 이름표는 떼요",repo:()=>build(...FORK,"git merge event"),
     b:`<p>합친 뒤에는 event 이름표가 필요 없어요. 떼어도 <b>커밋은 그대로</b> 남아요. 합치지 않은 브랜치는 <code>-d</code>로 지우려 하면 막아 줘요.</p>`,
     c:S=>hands(S,["git branch","git branch -d event","git log"],!S.R.heads.event&&"<b>깔끔해졌어요.</b> 행사 커밋은 여전히 main에서 이어져요.","지금 서 있는 브랜치는 지울 수 없어요."),
     scene:S=>graph(S.R)}
  ]});

/* ═════════ 3. 옮겨 붙이기와 되돌리기 ═════════ */
const L3=(()=>{
  const ONE=[...FORK,"git switch event"], MIS=[...BASE,'echo 문닫음 > 시간.txt','git commit -am "실수"'];
  return lesson({id:"rewrite",title:"옮겨 붙이기와 되돌리기",sub:"커밋 줄을 다듬고, 실수를 되돌리고, 잃어버린 커밋을 찾아요.",vars:{way:0,kind:0,pub:0},
    goals:[["merge와 rebase의 차이",0],["rebase는 새 커밋을 만들어요",1],["reset의 세 가지 방식",2],["남과 함께 쓸 때의 되돌리기",3],["사라진 커밋 되찾기",4]],
    hud:S=>S.step===0?[["방법",["합치기 전","merge","rebase"][S.way],1]]:S.step===2?stat(S.R):S.step===5?[["올린 커밋인가요?",S.pub?"네":"아니요",1]]:simple(S.R),
    steps:[
      {n:"두 가지 길",k:"직접 해보기",h:"내용은 같고, 줄 모양이 달라요",
       b:`<p>main이 나아가는 동안 event에서 따로 작업했어요. main의 새 내용을 가져오는 방법은 둘이에요.</p>`,
       c:S=>ctl(picks("방법을 골라 보세요","way",["아직","merge","rebase"],S.way))+`<p>${["‘행사 준비’와 ‘일찍 열기’가 갈라져 있어요.","두 줄을 묶는 커밋이 생겨요. <b>실제로 있었던 일</b>이 그대로 남아요.","‘행사 준비’를 main 끝에 <b>새로 만들어</b> 한 줄이 돼요. 점선은 남겨진 옛 커밋이에요."][S.way]}</p>`,
       scene:S=>graph(build(...ONE,...[[],["git merge main"],["git rebase main"]][S.way]))},
      {n:"옮겨 붙이기",k:"직접 해보기",h:"rebase는 커밋을 다시 만들어요",repo:()=>build(...ONE,'echo 포스터 > 광고.txt','git add .','git commit -m "광고 추가"'),
       b:`<p>event의 커밋 두 개를 main 끝으로 옮겨요. 부모가 바뀌어서 <b>번호도 달라져요.</b></p>`,
       c:S=>hands(S,["git rebase main","git log","git switch main","git merge event"],S.R.past(S.R.heads.event).has(S.R.heads.main)&&[...S.R.past(S.R.heads.event)].every(i=>S.R.db[i].parents.length<2)&&(S.R.heads.main===S.R.heads.event?"<b>한 줄로 깔끔하게</b> 이어졌어요.":"<b>옮겨 붙였어요.</b> 이제 main에서 빨리 감기로 합칠 수 있어요."),"event에 서서 명령해요. 옛 커밋은 점선으로 남아요."),
       r:`남이 받아 간 커밋은 rebase하지 마세요.`,
       scene:S=>graph(S.R)},
      {n:"reset",k:"직접 해보기",h:"이름표를 뒤로 옮겨요",repo:()=>build(...MIS),
       b:`<p>마지막 커밋이 실수예요. reset은 이름표를 고른 커밋으로 옮겨요. 파일을 어디까지 되돌릴지에 따라 자주 쓰는 방식이 셋이에요.</p>`,
       c:S=>ctl(picks("방식","kind",["아직","--soft","--mixed","--hard"],S.kind))+`<p>${["마지막 커밋에 ‘문닫음’이 들어가 있어요.","이름표만 옮겨요. 고친 내용은 <b>담아 둔 채로</b> 남아요. 바로 다시 커밋할 수 있어요.","담아 둔 것도 되돌려요. 고친 내용은 <b>작업 폴더에만</b> 남아요. 아무것도 안 적으면 이 방식이에요.","작업 폴더까지 모두 되돌려요. 커밋하지 않은 변경은 <b>되찾을 수 없으니</b> 조심하세요."][S.kind]}</p><p><code>git reset ${["…","--soft","--mixed","--hard"][S.kind]} HEAD~1</code></p>`,
       scene:S=>zones(S.R)},
      {n:"revert",k:"직접 해보기",h:"반대로 고친 커밋을 더해요",repo:()=>{ const R=build(...MIS,'echo 김밥,우동 > 메뉴.txt','git commit -am "우동으로"'); return R; },
       b:`<p>가운데 있는 ‘실수’만 없애고 싶어요. revert는 지우지 않고 <b>거꾸로 되돌리는 새 커밋</b>을 만들어요.</p>`,
       c:S=>hands(S,["git show HEAD~1","git revert HEAD~1","cat 시간.txt","cat 메뉴.txt"],S.R.tree(S.R.head)["시간.txt"]==="10시"&&S.R.tree(S.R.head)["메뉴.txt"]==="김밥,우동"&&"<b>시간만 원래대로 돌아왔어요.</b> 우동은 그대로예요.","지나간 커밋을 바꾸지 않아서, 남과 함께 쓰는 브랜치에서도 안전해요."),
       scene:S=>graph(S.R)},
      {n:"되찾기",k:"직접 해보기",h:"사라진 커밋을 찾아요",repo:()=>build(...BASE,'echo 반값 > 행사.txt','git add .','git commit -m "중요한 일"','git reset --hard HEAD~1'),
       b:`<p>reset으로 ‘중요한 일’을 날렸어요. 커밋했던 것은 <b>한동안 남아요.</b> reflog가 다닌 길을 기억해요.</p>`,
       c:S=>hands(S,["git log","git reflog","git reset --hard HEAD@{1}"],S.R.db[S.R.head].msg==="중요한 일"&&"<b>되찾았어요!</b> 커밋해 둔 건 잘 사라지지 않아요.","<code>HEAD@{1}</code>은 ‘바로 전에 있던 자리’예요."),
       r:`이어지지 않은 커밋은 기본 설정으로 30일쯤 지나면 정리될 수 있어요.`,
       scene:S=>graph(S.R)},
      {n:"고르는 법",k:"개념",h:"이미 올렸나요?",repo:()=>build(...MIS),
       b:`<p>무엇을 쓸지는 질문 하나로 정해요. <b>다른 사람이 이미 받아 간 커밋인가요?</b></p>`,
       c:S=>ctl(picks("이미 올린 커밋인가요?","pub",["아니요, 나만 있어요","네, 올렸어요"],S.pub))+`<p>${S.pub?"지난 커밋을 바꾸면 다른 사람의 줄과 어긋나요. <b>revert</b>로 새 커밋을 더하고, 합칠 때는 <b>merge</b>를 써요.":"마음껏 다듬어도 괜찮아요. <b>reset</b>으로 다시 만들거나 <b>rebase</b>로 줄을 정리해요."}</p>`,
       scene:S=>graph(build(...MIS,S.pub?"git revert HEAD":"git reset --hard HEAD~1"))}
    ],
    changed:(S,k)=>{ if(k==="kind") S.R=build(...MIS,...(S.kind?[`git reset ${["","--soft","--mixed","--hard"][S.kind]} HEAD~1`]:[])); }});
})();

/* ═════════ 4. 멀리 있는 저장소와 주고받기 ═════════ */
const L4=(()=>{
  const linked=(...more)=>{ const R=build(...BASE); R.remote={heads:{main:R.heads.main}}; R.track={"origin/main":R.heads.main}; for(const m of more) typeof m==="string"?sh(R,m):m(R); return R; };
  const mine=['echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"'], his=R=>friend(R,"일찍 열기","시간.txt","9시");
  const two=S=>{ const span=Math.max(...[S.R.heads.main,S.R.track["origin/main"],S.R.remote.heads.main].map(function d(i){ return Math.max(-1,...S.R.db[i].parents.map(d))+1; })), g=graph(S.R,{y:60,span}), o=graph(S.R,{pre:"o_",repo:S.R.remote,y:-210,span}), l=Math.min(...g.B.map(b=>b.x))-95; o.B.forEach(b=>{ if(b.tone==="") b.tone="dark"; }); return join(o,g,{L:[{id:"side0",x:l,y:-178,z:0,dy:0,text:"원격 저장소",tone:"mute"},{id:"side1",x:l,y:92,z:0,dy:0,text:"내 컴퓨터",tone:"mute"}]}); };
  const gapOf=R=>{ const a=R.past(R.heads.main), b=R.past(R.remote.heads.main); return [["아직 안 올린 커밋",[...a].filter(x=>!b.has(x)).length+"개",1],["내 main에 없는 커밋",[...b].filter(x=>!a.has(x)).length+"개",1]]; };
  return lesson({id:"remote",title:"멀리 있는 저장소와 주고받기",sub:"내 컴퓨터와 원격 저장소가 커밋을 주고받는 모습이에요.",vars:{friend:0},
    acts:{his:S=>{ const n=S.friend=(S.friend||0)+1; if(n<=2) friend(S.R,["일찍 열기","전화 추가"][n-1],["시간.txt","전화.txt"][n-1],["9시","777"][n-1]); S.log.push({c:"note",t:n<=2?"(친구가 원격 저장소에 커밋을 올렸어요)":"(친구는 이제 쉬고 있어요)"}); }},
    goals:[["저장소는 양쪽에 하나씩",0],["push로 올리기",1],["fetch와 pull의 차이",3],["올리기가 거절될 때",4],["억지로 올리면 안 되는 이유",5]],
    hud:S=>gapOf(S.R),
    steps:[
      {n:"두 저장소",k:"개념",h:"저장소는 양쪽에 온전히 있어요",repo:()=>linked(),
       b:`<p>GitHub 같은 곳에 있는 저장소를 <b>원격 저장소</b>라고 해요. 보통 <b>origin</b>이라고 불러요.</p><p>clone으로 받아 오면 지난 커밋까지 모두 복사돼서, 인터넷이 없어도 커밋하고 기록을 볼 수 있어요. 주고받을 때만 연결하면 돼요.</p><p><b>origin/main</b>은 ‘마지막으로 확인했을 때 원격의 main’이에요.</p>`,
       scene:two},
      {n:"올리기",k:"직접 해보기",h:"push로 내 커밋을 보내요",repo:()=>linked(),
       b:`<p>커밋은 내 컴퓨터에만 생겨요. 남에게 보이려면 <b>push</b>로 올려야 해요.</p>`,
       c:S=>hands(S,[...mine,"git push"],S.R.remote.heads.main===S.R.heads.main&&S.R.past(S.R.heads.main).size>2&&"<b>올라갔어요!</b> 원격의 main과 origin/main이 함께 움직였어요.","커밋한 뒤 push 하기 전에 위쪽 그림이 그대로인지 보세요."),
       scene:two},
      {n:"소식 받기",k:"직접 해보기",h:"fetch는 받아만 와요",repo:()=>linked(his),
       b:`<p>친구가 커밋을 올렸어요. <b>fetch</b>는 새 커밋을 받아 오고 origin/main만 옮겨요. <b>내 main과 파일은 그대로</b>라 안전하게 먼저 살펴볼 수 있어요.</p>`,
       c:S=>hands(S,["git fetch","git status","git log --all","git merge origin/main"],S.R.heads.main===S.R.remote.heads.main&&S.R.tree(S.R.heads.main)["시간.txt"]==="9시"&&"<b>내 main도 따라잡았어요.</b>",S.R.track["origin/main"]===S.R.remote.heads.main?"받아 왔지만 내 main은 아직 뒤에 있어요.":"받기 전에는 친구의 커밋을 알 수 없어요."),
       scene:two},
      {n:"한 번에",k:"직접 해보기",h:"pull은 받고 합치기예요",repo:()=>linked(),
       b:`<p><code>git pull</code>은 보통 <b>fetch와 merge</b>를 이어서 해요. 친구에게 커밋을 올려 달라고 한 다음 받아 보세요.</p>`,
       c:S=>`<div style="margin-bottom:9px">${act("his","친구가 커밋 올리기")}</div>`+hands(S,["git pull","cat 시간.txt"],used(S,/git pull/)&&S.R.past(S.R.heads.main).size>2&&S.R.heads.main===S.R.remote.heads.main&&"<b>한 번에 받아 합쳤어요.</b>","먼저 친구가 커밋을 올려야 받을 게 생겨요."),
       scene:two},
      {n:"거절",k:"직접 해보기",h:"먼저 받아야 올릴 수 있어요",repo:()=>linked(...mine,his),
       b:`<p>나도 커밋하고 친구도 올렸어요. 이대로 올리면 친구의 커밋이 사라지니까 Git이 <b>거절</b>해요.</p>`,
       c:S=>hands(S,["git push","git pull --no-rebase","git push"].filter((x,i,a)=>a.indexOf(x)===i),S.R.remote.heads.main===S.R.heads.main&&S.R.tree(S.R.heads.main)["시간.txt"]==="9시"&&S.R.tree(S.R.heads.main)["행사.txt"]==="반값"&&"<b>둘의 작업이 모두 올라갔어요!</b>",S.R.remote.heads.main===S.R.heads.main?"억지로 올려서 친구의 커밋이 원격에서 빠졌어요. 받아서 합치는 길로 다시 해 보세요.":S.R.past(S.R.head).has(S.R.remote.heads.main)?"합쳤어요. 이제 다시 push 해 보세요.":"거절되면 당황하지 말고 받아서 합친 뒤 다시 올려요."),
       r:`양쪽이 갈라졌는데 정해 둔 설정이 없으면, git pull은 합칠지(--no-rebase) 옮겨 붙일지(--rebase) 골라 달라고 해요.`,
       scene:two},
      {n:"억지로",k:"직접 해보기",h:"--force는 조심해야 해요",repo:()=>linked(...mine,his),
       b:`<p>거절됐을 때 억지로 밀면 어떻게 될까요? 연습장이니 해 보세요.</p>`,
       c:S=>hands(S,["git push --force-with-lease","git push --force"],!S.R.past(S.R.remote.heads.main).has(Object.values(S.R.db).find(c=>c.msg==="일찍 열기")?.id)&&"<b>친구의 ‘일찍 열기’가 원격에서 사라졌어요.</b> 함께 쓰는 브랜치에는 쓰지 마세요.","<code>--force-with-lease</code>는 마지막으로 받아 온 뒤 원격이 바뀌었으면 멈춰요. 하지만 fetch만 하고 합치지 않으면 그대로 덮어써요."),
       r:`팀에서는 보통 풀 리퀘스트로 확인받고 합쳐요.`,
       scene:two}
    ]});
})();

startApp("git",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
