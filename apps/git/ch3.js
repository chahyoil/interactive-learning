"use strict";
/* ═════════ 3장 고치고 되돌리기 ═════════
   rewrite에 두 단계를 잇고, 실수별 되돌리기 · reset 세 가지 · 커밋 줄 다듬기 · bisect 레슨을 더해요.
   keep.js 안의 저장소 모형은 밖에서 쓸 수 없어서, 이 장에서 쓸 작은 저장소 모형을 새로 만들었어요. */

// 선반: 작업 폴더 · 담는 곳 · 저장소. 다리 넷 위에 판 하나예요. m으로 판 색을 바꿔요(바뀐 선반은 sun).
ART.git3Shelf=(w,d,h,o)=>{ const t=14, m=MAT[o.m||"card"]; let s=""; for(const [x,y] of [[8,8],[w-20,8],[8,d-20],[w-20,d-20]]) s+=cube(x,y,0,12,12,h-t,MAT.navy);
  return s+cube(0,0,h-t,w,d,t,m)+onT(7,7,w-14,d-14,h,"rgba(255,255,255,.22)")+onF(10,h-t+4,w-20,3,d,"rgba(0,0,0,.14)"); };
SIZE.git3Shelf=[190,160,50];

const [UNDOMAP,RESETMODE,SQUASH,BISECT]=(()=>{
const NOTE="연습용 작은 저장소예요. 커밋 번호는 앱이 만든 값이라 진짜 Git의 번호와 달라요.";

/* ───────── 작은 저장소 모형 ───────── */
class Fail extends Error{}
const fail=m=>{ throw new Fail(m); };
const hx=s=>hash(s).toString(16).padStart(8,"0").slice(0,7), short=id=>String(id).slice(0,7);
const nm=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x)))].sort(), same=(a,b)=>nm(a,b).every(f=>a[f]===b[f]);
const MARK=/^<<<<<<</;
// 세 판 견주기: 공통 조상 b, 내 것 o, 상대 것 t
const three=(b,o,t)=>{ const tree={}, hit=[]; for(const f of nm(b,o,t)){ const v=o[f]===t[f]?o[f]:o[f]===b[f]?t[f]:t[f]===b[f]?o[f]:(hit.push(f),undefined); if(v!==undefined) tree[f]=v; } return {tree,hit}; };
class Repo{
  constructor(){ Object.assign(this,{db:{},heads:{main:null},at:{b:"main"},index:{},work:{},ref:[],k:0,orig:null,origin:null,rb:null,ti:null,bi:null,test:null,last:null,ask:null,asked:null,cmd:"",warn:null,prev:null,force:false}); }
  get head(){ return this.at.b!==undefined?this.heads[this.at.b]:this.at.id; }
  tree(id){ return id?this.db[id].tree:{}; }
  put(msg,tree,parents){ const n=++this.k, id=hx(n+"|"+msg+"|"+parents.join()); this.db[id]={id,msg,tree:{...tree},parents,n}; return id; }
  move(id,why){ if(this.at.b!==undefined) this.heads[this.at.b]=id; else this.at={id}; this.ref.unshift({id,why}); }
  past(id){ const s=new Set(), q=[id]; while(q.length){ const x=q.pop(); if(x&&!s.has(x)){ s.add(x); q.push(...this.db[x].parents); } } return s; }
  chain(id){ const a=[]; while(id){ a.unshift(id); id=this.db[id].parents[0]; } return a; }
  reach(){ const s=new Set(); for(const id of [...Object.values(this.heads),this.origin,this.head]) if(id) for(const x of this.past(id)) s.add(x); return s; }
  find(t){
    const m=/^(.+?)((?:~\d*|\^)*)$/.exec(t)||fail(`‘${t}’을 찾을 수 없어요.`), n=m[1], r=/^HEAD@\{(\d+)\}$/.exec(n); let id;
    if(r) id=this.ref[+r[1]]?.id; else if(n==="HEAD"||n==="@") id=this.head; else if(n==="ORIG_HEAD") id=this.orig||fail("ORIG_HEAD가 아직 없어요.");
    else if(n==="origin/main") id=this.origin; else if(n in this.heads) id=this.heads[n];
    else if(/^[0-9a-f]{4,}$/.test(n)){ const c=Object.keys(this.db).filter(x=>x.startsWith(n)); if(c.length===1) id=c[0]; }
    if(!id) fail(`‘${n}’이라는 브랜치나 커밋이 없어요.`);
    for(const p of m[2].match(/~\d*|\^/g)||[]) for(let k=p.length>1?+p.slice(1):1;k>0;k--) id=this.db[id].parents[0]||fail(`‘${t}’까지 거슬러 갈 커밋이 없어요.`);
    return id;
  }
  changed(){ const h=this.tree(this.head); return {staged:nm(h,this.index).filter(f=>h[f]!==this.index[f]),unstaged:nm(this.index).filter(f=>this.index[f]!==this.work[f]),fresh:nm(this.work).filter(f=>!(f in this.index))}; }
  dirty(){ const c=this.changed(); return [...new Set([...c.staged,...c.unstaged])].sort(); }
  // 커밋의 모습으로 담는 곳과 폴더를 맞춰요. Git이 모르는 새 파일은 그대로 둬요.
  to(id){ const keep=this.changed().fresh.map(f=>[f,this.work[f]]); this.index={...this.tree(id)}; this.work={...this.index}; for(const [f,v] of keep) if(!(f in this.work)) this.work[f]=v; }
}
const where=R=>R.at.b!==undefined?R.at.b:"detached HEAD";
const snap=R=>({head:R.head,index:{...R.index},work:{...R.work}});
const tags=(R,id)=>{ const t=Object.entries(R.heads).filter(e=>e[1]===id).map(e=>e[0]===R.at.b?"HEAD → "+e[0]:e[0]); if(R.origin===id) t.push("origin/main"); if(R.at.b===undefined&&R.head===id) t.unshift("HEAD"); return t.length?` (${t.join(", ")})`:""; };
// --hard가 지우는 것: 커밋 안 한 고침, 다른 이름표가 붙잡지 않은 커밋
const loss=(R,id)=>{ const keep=R.past(id), other=new Set(); for(const [b,h] of Object.entries(R.heads)) if(b!==R.at.b&&h) for(const x of R.past(h)) other.add(x); return {files:R.dirty(),commits:[...R.past(R.head)].filter(x=>!keep.has(x)&&!other.has(x))}; };
const warnText=w=>["⚠ 실행하기 전에 확인해요. (진짜 Git은 묻지 않고 바로 해요)",w.files.length&&`· 커밋 안 한 고침은 영영 사라져요: ${w.files.join(", ")}`,w.commits.length&&`· 커밋 ${w.commits.length}개가 갈래에서 빠져요 (reflog로 찾을 수 있어요)`,"그래도 하려면 같은 명령을 한 번 더 치세요."].filter(Boolean).join("\n");

/* rebase: 할 일 목록을 위에서부터 하나씩 다시 쌓아요 */
const rbStart=(R,onto,todo,label)=>{ const f=todo.find(t=>t.a!=="drop"); if(f&&(f.a==="squash"||f.a==="fixup")) fail(`첫 줄은 ${f.a}로 할 수 없어요. 합칠 앞 커밋이 없어요.`);
  R.orig=R.head; R.rb={onto,todo:todo.map(t=>({...t})),branch:R.at.b,orig:R.head,label,stop:null}; R.to(onto); R.at={id:onto}; R.ref.unshift({id:onto,why:`rebase (start): checkout ${label}`}); return rbGo(R); };
const rbPick=(R,it,tree)=>{ const c=R.db[it.id], p=R.db[R.head], sq=it.a==="squash"||it.a==="fixup", id=sq?R.put(it.a==="squash"?`${p.msg} + ${c.msg}`:p.msg,tree,p.parents):R.put(it.a==="reword"&&it.msg?it.msg:c.msg,tree,[R.head]); R.to(id); R.at={id}; R.ref.unshift({id,why:`rebase (${it.a}): ${R.db[id].msg}`}); };
const rbGo=R=>{ const rb=R.rb;
  while(rb.todo.length){ const it=rb.todo.shift(), c=R.db[it.id], tip=R.head; if(it.a==="drop") continue;
    if((it.a==="pick"||it.a==="edit")&&c.parents[0]===tip){ R.to(c.id); R.at={id:c.id}; R.ref.unshift({id:c.id,why:`rebase (${it.a}): ${c.msg}`}); }
    else{ const r=three(R.tree(c.parents[0]),R.tree(tip),c.tree);
      if(r.hit.length){ const o=R.tree(tip); R.index={...r.tree}; R.work={...r.tree}; for(const f of r.hit){ if(f in o) R.index[f]=o[f]; R.work[f]=`<<<<<<< HEAD | ${o[f]??"(지움)"} | ======= | ${c.tree[f]??"(지움)"} | >>>>>>> ${short(c.id)} (${c.msg})`; }
        rb.stop={kind:"conflict",it,left:[...r.hit]}; return {err:`CONFLICT (content): ${r.hit.join(", ")}\n${josa(c.msg,"을","를")} 옮기다 멈췄어요. 고치고 git add 한 뒤\ngit rebase --continue (그만두려면 git rebase --abort)`}; }
      rbPick(R,it,r.tree); }
    if(it.a==="edit"){ rb.stop={kind:"edit",it}; return {note:`Stopped at ${short(R.head)} ${R.db[R.head].msg}\n고친 뒤 git commit -a --amend, 다 되면 git rebase --continue`}; }
  }
  const tip=R.head; R.heads[rb.branch]=tip; R.at={b:rb.branch}; R.ref.unshift({id:tip,why:`rebase (finish): returning to refs/heads/${rb.branch}`}); R.rb=null; return `Successfully rebased and updated refs/heads/${rb.branch}.`; };
const rbCont=R=>{ const rb=R.rb||fail("rebase 하는 중이 아니에요."), st=rb.stop;
  if(st?.kind==="conflict"){ if(st.left.length) fail(`아직 풀었다고 알리지 않은 파일이 있어요: ${st.left.join(", ")}\n고친 뒤 git add 하세요.`); if(Object.values(R.index).some(v=>MARK.test(v))) fail("충돌 표시(<<<<<<<)가 그대로 담겼어요.\n이 연습장은 표시를 지운 뒤에 넘어가게 했어요."); rb.stop=null; if(!same(R.index,R.tree(R.head))) rbPick(R,st.it,R.index); }
  else if(st?.kind==="edit"){ if(R.dirty().length) fail("고친 내용이 아직 커밋에 없어요. 먼저 git commit -a --amend 하세요."); rb.stop=null; }
  return rbGo(R); };
const rbAbort=R=>{ const rb=R.rb||fail("rebase 하는 중이 아니에요."); R.at={b:rb.branch}; R.heads[rb.branch]=rb.orig; R.to(rb.orig); R.ref.unshift({id:rb.orig,why:"rebase (abort)"}); R.rb=null; return "rebase를 그만뒀어요. 시작하기 전 모습 그대로예요."; };
// fixup! 커밋을 고칠 커밋 바로 아래로 옮겨요
const autoSq=(R,todo)=>{ const fx=todo.filter(t=>/^fixup! /.test(R.db[t.id].msg)), out=[]; for(const t of todo){ if(fx.includes(t)) continue; out.push(t); for(const f of fx) if(R.db[f.id].msg.slice(7)===R.db[t.id].msg) out.push({...f,a:"fixup"}); } for(const f of fx) if(!out.some(o=>o.id===f.id)) out.push(f); return out; };

/* bisect: 후보를 반씩 줄여요. 줄은 첫 부모를 따라간 한 줄이에요. */
const bNext=R=>{ const B=R.bi; if(B.hi<0) return "나쁜 커밋을 알려 주세요: git bisect bad"; if(B.lo<0) return "좋은 커밋을 알려 주세요: git bisect good 커밋번호";
  const cand=B.line.slice(B.lo+1,B.hi+1); if(cand.length===1){ B.found=cand[0]; B.cur=null; const c=R.db[cand[0]]; return `${short(c.id)} is the first bad commit\n${josa(c.msg,"에서","에서")} 처음 나빠졌어요.`; }
  const id=cand[Math.floor((cand.length-1)/2)]; B.cur=id; R.to(id); R.at={id}; R.ref.unshift({id,why:"checkout: bisect"}); return `Bisecting: 후보 ${cand.length}개. 가운데 커밋 ${short(id)} ‘${R.db[id].msg}’에 섰어요.\n앞으로 많아야 ${Math.ceil(Math.log2(cand.length))}번 더 검사해요.`; };
const mark=(R,id,how)=>{ const B=R.bi, i=B.line.indexOf(id); if(i<0) fail("이 줄에 없는 커밋이에요.");
  if(how==="good"){ if(B.hi>=0&&i>=B.hi) fail("나쁜 커밋과 같거나 뒤에 있는 커밋은 good이 될 수 없어요."); B.lo=Math.max(B.lo,i); } else { if(i<=B.lo) fail("좋은 커밋과 같거나 앞에 있는 커밋은 bad가 될 수 없어요."); B.hi=B.hi<0?i:Math.min(B.hi,i); }
  if(id===B.cur){ B.tests++; B.order.push(id); } };

/* ───────── 명령 ───────── */
const G={
  status(R){ const c=R.changed(), left=R.rb?.stop?.left||[], o=[R.rb?`rebase 하는 중이에요 (${R.rb.label} 위에 다시 쌓는 중)`:R.bi?`bisect 하는 중이에요 (HEAD detached at ${short(R.head)})`:R.at.b!==undefined?`On branch ${R.at.b}`:`HEAD detached at ${short(R.head)}`], k=(x,f)=>f in x?"":"(지움) ";
    if(left.length) o.push("풀지 않은 충돌: "+left.join(", ")); if(c.staged.length) o.push("커밋할 변경: "+c.staged.map(f=>k(R.index,f)+f).join(", ")); const u=c.unstaged.filter(f=>!left.includes(f)); if(u.length) o.push("담지 않은 변경: "+u.map(f=>k(R.work,f)+f).join(", ")); if(c.fresh.length) o.push("새 파일: "+c.fresh.join(", "));
    if(!c.staged.length&&!u.length&&!c.fresh.length&&!left.length) o.push("nothing to commit, working tree clean"); return o.join("\n"); },
  add(R,a){ if(!a.length) fail("무엇을 담을지 적어 주세요. 예: git add 메뉴.txt"); const all=nm(R.work,R.index), l=a.includes(".")?all:a; for(const f of l){ if(!all.includes(f)) fail(`‘${f}’ 파일이 없어요.`); if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f]; if(R.rb?.stop?.left) R.rb.stop.left=R.rb.stop.left.filter(x=>x!==f); } return ""; },
  commit(R,a){ const am=a.includes("--amend"), fx=a.indexOf("--fixup"), k=a.findIndex(x=>/^-a?m$/.test(x)); let msg=k>=0?a[k+1]:undefined;
    if(k>=0&&!msg) fail('메시지를 적어 주세요. 예: git commit -m "메뉴 추가"'); if(R.rb?.stop?.kind==="conflict") fail("충돌을 푸는 중이에요. 고치고 git add 한 뒤 git rebase --continue 하세요.");
    if(a.some(x=>/^-a/.test(x))) for(const f of nm(R.index)) if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f];
    if(am){ const o=R.db[R.head]||fail("고칠 커밋이 없어요."); const c=R.put(msg||o.msg,R.index,o.parents); R.move(c,"commit (amend): "+R.db[c].msg); return `[${where(R)} ${short(c)}] ${R.db[c].msg}`; }
    if(fx>=0) msg="fixup! "+R.db[R.find(a[fx+1]||fail("어느 커밋을 고칠지 적어 주세요."))].msg;
    if(!msg) fail('이 앱에는 편집기가 없어요. -m 뒤에 메시지를 적어 주세요.');
    if(same(R.index,R.tree(R.head))) fail(R.dirty().length||R.changed().fresh.length?"담아 둔 변경이 없어요. 먼저 git add 하세요.":"nothing to commit, working tree clean");
    const c=R.put(msg,R.index,R.head?[R.head]:[]); R.move(c,"commit: "+msg); return `[${where(R)} ${short(c)}] ${msg}`; },
  log(R,a){ const n=a.find(x=>!x.startsWith("-")), from=n?R.find(n):R.head; if(!from) fail("아직 커밋이 없어요."); const s=a.includes("--all")?R.reach():R.past(from); return [...s].sort((x,y)=>R.db[y].n-R.db[x].n).map(id=>short(id)+tags(R,id)+" "+R.db[id].msg).join("\n"); },
  reflog(R){ return R.ref.slice(0,9).map((r,i)=>`${short(r.id)} HEAD@{${i}}: ${r.why}`).join("\n")||"아직 기록이 없어요."; },
  show(R,a){ const c=R.db[R.find(a[0]||"HEAD")], p=R.tree(c.parents[0]), l=nm(p,c.tree).filter(f=>p[f]!==c.tree[f]); return `${short(c.id)} ${c.msg}\n`+l.flatMap(f=>[p[f]!==undefined&&`- ${f}: ${p[f]}`,c.tree[f]!==undefined&&`+ ${f}: ${c.tree[f]}`]).filter(Boolean).join("\n"); },
  diff(R,a){ const st=a.includes("--staged"), x=st?R.tree(R.head):R.index, y=st?R.index:R.work; return nm(x,st?y:{}).filter(f=>x[f]!==y[f]).flatMap(f=>[x[f]!==undefined&&`- ${f}: ${x[f]}`,y[f]!==undefined&&`+ ${f}: ${y[f]}`]).filter(Boolean).join("\n")||"다른 점이 없어요."; },
  restore(R,a){ const st=a.includes("--staged"), sa=a.find(x=>x.startsWith("--source=")), l=a.filter(x=>!x.startsWith("--")); if(!l.length) fail("되돌릴 파일을 적어 주세요. 예: git restore 메뉴.txt");
    const from=sa?R.tree(R.find(sa.slice(9))):st?R.tree(R.head):R.index, to=st?R.index:R.work;
    for(const f of l){ if(f in from) to[f]=from[f]; else if(st&&!sa&&f in to) delete to[f]; else fail(`‘${f}’ 파일을 거기서 찾을 수 없어요.`); } return ""; },
  reset(R,a){ if(R.rb||R.bi) fail("rebase나 bisect를 끝낸 뒤에 쓰세요."); const o=a.find(x=>x.startsWith("--"))||"--mixed", n=a.find(x=>!x.startsWith("--"))||"HEAD";
    if(!["--soft","--mixed","--hard"].includes(o)) fail("--soft, --mixed, --hard 가운데 하나를 고르세요."); const id=R.find(n), t=R.tree(id);
    if(o==="--hard"&&!R.force){ const w=loss(R,id); if((w.files.length||w.commits.length)&&R.asked!==R.cmd){ R.ask=R.cmd; R.warn=w; return {note:warnText(w)}; } }
    R.prev=snap(R); R.orig=R.head; R.move(id,`reset: moving to ${n}`); if(o!=="--soft") R.index={...t};
    if(o==="--hard"){ for(const f of nm(R.prev.index,R.tree(R.prev.head))) delete R.work[f]; Object.assign(R.work,t); return `HEAD is now at ${short(id)} ${R.db[id].msg}`; }
    const u=R.changed().unstaged; return o==="--mixed"&&u.length?"Unstaged changes after reset:\n"+u.map(f=>"M\t"+f).join("\n"):""; },
  revert(R,a){ const n=a.find(x=>!x.startsWith("-"))||fail("되돌릴 커밋을 적어 주세요. 예: git revert HEAD"); if(R.rb) fail("rebase를 끝낸 뒤에 쓰세요."); if(R.bi) fail("bisect를 끝낸 뒤(git bisect reset) 되돌리세요.");
    if(R.dirty().length) fail("커밋하지 않은 변경이 있어서 되돌릴 수 없어요.\n먼저 커밋하거나 버리세요."); const c=R.db[R.find(n)], r=three(c.tree,R.tree(R.head),R.tree(c.parents[0]));
    if(r.hit.length) fail(`CONFLICT: ${r.hit.join(", ")}\n뒤의 커밋이 같은 곳을 또 고쳤어요.`); if(same(r.tree,R.tree(R.head))) fail("이미 되돌려진 상태라 바뀔 게 없어요.");
    const msg=c.msg.startsWith("되돌림: ")?"다시 넣음: "+c.msg.slice(5):"되돌림: "+c.msg, id=R.put(msg,r.tree,[R.head]); R.to(id); R.move(id,"revert: "+msg); return `[${where(R)} ${short(id)}] ${msg}`; },
  branch(R,a){ if(!a.length) return Object.keys(R.heads).filter(b=>R.heads[b]).map(b=>(b===R.at.b?"* ":"  ")+b).join("\n");
    if(/^-[dD]$/.test(a[0])){ const b=a[1]; if(!(b in R.heads)) fail(`‘${b??""}’ 브랜치가 없어요.`); if(b===R.at.b) fail("지금 서 있는 브랜치는 지울 수 없어요."); if(a[0]==="-d"&&!R.past(R.head).has(R.heads[b])) fail(`‘${b}’에 아직 합치지 않은 커밋이 있어요.\n그래도 지우려면 git branch -D ${b}`); const was=R.heads[b]; delete R.heads[b]; return `Deleted branch ${b} (was ${short(was)}).`; }
    if(a[0].startsWith("-")) fail(`‘${a[0]}’ 옵션은 여기서 쓸 수 없어요.`); if(a[0] in R.heads) fail(`‘${a[0]}’ 브랜치가 이미 있어요.`); R.heads[a[0]]=a[1]?R.find(a[1]):R.head; return ""; },
  switch(R,a){ if(R.rb||R.bi) fail("rebase나 bisect를 끝낸 뒤에 옮길 수 있어요."); const c=a[0]==="-c", n=c?a[1]:a[0], from=where(R); if(!n) fail("어디로 옮길지 적어 주세요.");
    if(c){ if(n in R.heads) fail(`‘${n}’ 브랜치가 이미 있어요.`); R.heads[n]=R.head; R.at={b:n}; R.ref.unshift({id:R.head,why:`checkout: moving from ${from} to ${n}`}); return `Switched to a new branch '${n}'`; }
    if(!(n in R.heads)) fail(`‘${n}’ 브랜치가 없어요.`); if(R.dirty().length) fail("커밋하지 않은 변경이 있어요. 먼저 정리하세요."); R.to(R.heads[n]); R.at={b:n}; R.ref.unshift({id:R.heads[n],why:`checkout: moving from ${from} to ${n}`}); return `Switched to branch '${n}'`; },
  rebase(R,a){ if(a[0]==="--continue") return rbCont(R); if(a[0]==="--abort") return rbAbort(R);
    if(R.rb) fail("이미 rebase 하는 중이에요. 이어 가려면 git rebase --continue, 그만두려면 git rebase --abort"); if(R.bi) fail("bisect를 끝낸 뒤에 쓰세요.");
    const n=a.find(x=>!x.startsWith("-"))||fail("어디 위에 다시 쌓을지 적어 주세요. 예: git rebase main"); if(R.dirty().length) fail("커밋하지 않은 변경이 있어요. 먼저 커밋하거나 버리세요.");
    const onto=R.find(n), skip=R.past(onto), list=R.chain(R.head).filter(x=>!skip.has(x)).map(id=>({a:"pick",id}));
    if(a.includes("-i")){ if(!list.length) fail("다듬을 커밋이 없어요."); R.ti={base:onto,label:n,todo:a.includes("--autosquash")?autoSq(R,list):list}; return {note:`할 일 목록을 열었어요. 커밋 ${list.length}개가 오래된 것부터 적혀 있어요.`}; }
    return list.length?rbStart(R,onto,list,n):"Current branch is up to date."; },
  bisect(R,a){ const c=a[0], B=R.bi;
    if(c==="start"){ if(B) fail("이미 bisect 하는 중이에요."); if(R.dirty().length) fail("커밋하지 않은 변경이 있어요. 먼저 정리하세요."); R.bi={from:R.at.b,orig:R.head,line:R.chain(R.head),lo:-1,hi:-1,cur:null,tests:0,order:[],found:null}; return "status: waiting for both good and bad commits"; }
    if(!B) fail("먼저 git bisect start 하세요.");
    if(c==="reset"){ R.bi=null; R.at={b:B.from}; R.to(B.orig); R.ref.unshift({id:B.orig,why:`checkout: moving to ${B.from}`}); return `처음 서 있던 ${B.from} 브랜치로 돌아왔어요.`; }
    if(c==="good"||c==="bad"){ if(B.found) fail("이미 찾았어요. git bisect reset으로 끝내세요."); mark(R,a[1]?R.find(a[1]):R.head,c); return bNext(R); }
    if(c==="run"){ if(!R.test) fail("검사 프로그램이 없어요."); if(B.lo<0||B.hi<0) fail("먼저 good과 bad를 하나씩 알려 주세요."); const out=[`running ${a[1]||"./검사.sh"}`];
      while(!B.found){ const id=R.head, ok=R.test(R.work); R.last={ok}; mark(R,id,ok?"good":"bad"); out.push(`${short(id)} ${ok?"통과 → good":"실패 → bad"}`); const m=bNext(R); if(B.found) out.push(m); } return out.join("\n"); }
    fail("start, good, bad, run, reset 가운데 하나를 써 주세요."); }
};
const words=s=>(s.match(/"[^"]*"|'[^']*'|[^\s"']+/g)||[]).map(w=>w.replace(/^(["'])(.*)\1$/,"$2"));
const HELP="git status · add · commit · log · show · diff · restore\ngit reset · revert · reflog · branch · switch\ngit rebase (-i, --continue, --abort) · git bisect\nls · cat 파일 · rm 파일 · echo 내용 > 파일";
function sh(R,line){ // → [{c,t}]
  const t=line.trim(), w=words(t); R.asked=R.ask; R.ask=null; R.warn=null; R.cmd=t; if(!w.length) return [];
  try{
    const e=/^echo\s+(.*?)\s*>(>?)\s*(\S+)$/.exec(t);
    if(e){ if(e[2]) fail("여기서는 한 줄짜리 파일만 다뤄요. > 하나로 새로 써 주세요."); R.work[e[3]]=words(e[1]).join(" "); return []; }
    if(w[0]==="ls") return [{c:"out",t:nm(R.work).join("  ")||"(빈 폴더)"}];
    if(w[0]==="cat") return [{c:"out",t:R.work[w[1]]??fail(`‘${w[1]??""}’ 파일이 없어요.`)}];
    if(w[0]==="rm"){ if(!(w[1] in R.work)) fail(`‘${w[1]??""}’ 파일이 없어요.`); delete R.work[w[1]]; return []; }
    if(w[0]==="clear") return null;
    if(/^(\.\/)?검사\.sh$/.test(w[0])){ if(!R.test) fail("검사 프로그램이 없어요."); const ok=R.test(R.work); R.last={ok}; return [{c:ok?"out":"err",t:ok?"통과: 합계가 맞아요 (끝 코드 0)":"실패: 합계가 틀려요 (끝 코드 1)"}]; }
    if(/^(help|도움말)$/.test(w[0])||w[0]==="git"&&(!w[1]||w[1]==="help")) return [{c:"note",t:HELP}];
    if(w[0]!=="git") fail(`‘${w[0]}’는 여기서 쓸 수 없어요. ‘도움말’을 쳐 보세요.`);
    if(!Object.hasOwn(G,w[1])) fail(`git: '${w[1]}' is not a git command.\n철자를 확인하거나 ‘도움말’을 쳐 보세요.`);
    const r=G[w[1]](R,w.slice(2)); if(r&&typeof r==="object") return r.note?[{c:"note",t:r.note}]:[{c:"err",t:r.err}]; return r?[{c:"out",t:r}]:[];
  }catch(x){ if(!(x instanceof Fail)) throw x; return [{c:"err",t:x.message}]; }
}
const build=(...cmds)=>{ const R=new Repo(); R.force=true; for(const c of cmds){ const e=(sh(R,c)||[]).find(l=>l.c==="err"); if(e&&!/^CONFLICT/.test(e.t)) throw new Error(c+": "+e.t); } R.force=false; R.ask=R.warn=null; return R; };
const cm=(f,v,m)=>[`echo ${v} > ${f}`,`git add ${f}`,`git commit -m "${m}"`];
const START=['echo 김밥 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"'];

/* ───────── 그림 ───────── */
const fitT=(t,w,size=16)=>{ if(textW(t,size)<=w) return t; while(t&&textW(t+"…",size)>w) t=t.slice(0,-1); return t+"…"; };
// 커밋마다 (열, 줄). main은 맨 뒷줄, 다른 갈래는 앞줄이에요.
function place(R,heads,show){
  const col={}, lane={}, used=new Set(), depth=id=>col[id]??=Math.max(-1,...R.db[id].parents.map(depth))+1, tips=[...heads,...[...show].sort((a,b)=>R.db[b].n-R.db[a].n)];
  for(const t of tips){ const run=[]; let x=t; while(x&&show.has(x)&&lane[x]===undefined){ run.push(x); x=R.db[x].parents[0]; } if(!run.length) continue; let l=t===heads[0]?0:x?lane[x]:0; const free=k=>run.every(i=>!used.has(depth(i)+","+k)); while(!free(l)) l++; for(const i of run){ lane[i]=l; used.add(depth(i)+","+l); } }
  return id=>[depth(id),lane[id]];
}
function graph(R,{y=0,x=0,ghost=true,gap=132,orig=false}={}){
  const heads=[R.heads.main,...Object.entries(R.heads).filter(e=>e[0]!=="main").map(e=>e[1]),R.origin,R.head,R.rb?.orig].filter(Boolean), live=new Set(); for(const h of heads) for(const i of R.past(h)) live.add(i);
  const show=new Set(live); if(ghost) for(const r of R.ref) for(const i of R.past(r.id)) show.add(i);
  const at=place(R,heads,show), B=[], L=[], W=[], cols=Math.max(0,...[...show].map(i=>at(i)[0])), x0=x-(cols*gap+104)/2;
  for(const id of show){ const c=R.db[id], [a,b]=at(id); B.push({id,x:x0+a*gap,y:y+b*130,z:0,w:104,d:64,h:26,top:fitT(c.msg,94),ts:16,face:id.slice(0,4),fs:16,tone:live.has(id)?(id===R.head?"sun":""):"ghost"}); c.parents.forEach((p,k)=>W.push({from:id,to:p,tone:!live.has(id)?"mute":k?"acc":"solid",arrow:1})); }
  const tag={}; for(const [n,id] of Object.entries(R.heads)) if(id) (tag[id]??=[]).push(n); if(R.origin) (tag[R.origin]??=[]).push("origin/main"); if(R.at.b===undefined&&R.head) (tag[R.head]??=[]).unshift("HEAD"); if(orig&&R.orig&&show.has(R.orig)) (tag[R.orig]??=[]).push("ORIG_HEAD");
  for(const [id,ns] of Object.entries(tag)){ const b=B.find(v=>v.id===id); if(!b) continue; const back=at(id)[1]===0, cur=n=>n===R.at.b||n==="HEAD"; ns.sort((p,q)=>cur(q)-cur(p));
    ns.forEach((n,i)=>L.push({id:"ref_"+n,x:b.x+52+(back?32+i*8:-35),y:b.y+32+(back?-32-i*8:35),z:26,dy:back?-50-i*44:75+i*44,text:cur(n)&&n!=="HEAD"?"HEAD → "+n:n,tone:cur(n)?"sun":n==="origin/main"||n==="ORIG_HEAD"?"mute":""})); }
  return {B,L,W};
}
const join=(...s)=>({B:s.flatMap(x=>x.B||[]),L:s.flatMap(x=>x.L||[]),W:s.flatMap(x=>x.W||[]),V:s.flatMap(x=>x.V||[])});
// 세 선반: 작업 폴더 → 담는 곳 → 저장소(HEAD가 가리키는 커밋). chg는 선반마다 바뀌었는지, tops는 선반 위 쪽지 글.
const ZN=["작업 폴더","담는 곳","저장소"];
function shelves(R,{y=0,chg=null,tops=null,lost=[]}={}){
  const h=R.tree(R.head), fs=nm(h,R.index,R.work).slice(0,4), Z=[[R.work,R.index],[R.index,h],[h,h]], B=[], L=[], d=Math.max(1,fs.length)*52+24;
  Z.forEach(([o,ref],i)=>{ const cx=-215+i*215, s=part("git3Shelf","shelf"+i,cx,y,{w:190,d,h:50,m:(chg?chg[i]:tops?.[i]?.[1])?"sun":"card"}); B.push(s); L.push(under(s,i===2?"저장소 (HEAD)":ZN[i],{tone:i===2?"":"mute"}));
    const top=chg?[chg[i]?"바뀜":"그대로",chg[i]]:tops?.[i]; if(top) L.push({id:"chg"+i,x:cx,y:y-d/2,z:62,dy:-56,text:top[0],tone:top[1]?"sun":"mute"});
    fs.forEach((f,j)=>{ const v=o[f], gone=!(f in o), conf=MARK.test(v??""), bad=conf||i<2&&lost.includes(f)&&!gone; if(gone&&!(f in ref)) return;
      B.push({id:`f${i}_${f}`,x:cx-83,y:y-d/2+14+j*52,z:50,w:166,d:42,h:12,top:fitT(`${f.replace(".txt","")}: ${gone?"(지움)":conf?"충돌!":v}`,154,17),ts:17,tone:gone?"ghost":bad?"bad":i<2&&v!==ref[f]?"sun":"",delay:j*40}); }); });
  return {B,L};
}
const both=(R,o={})=>join(graph(R,{y:-270,...o.g}),shelves(R,{y:70,...o.s}));
const chgOf=R=>R.prev?[!same(R.work,R.prev.work),!same(R.index,R.prev.index),R.head!==R.prev.head]:null;

/* ───────── 레슨 틀 ───────── */
const run3=(S,v)=>{ if(!v.trim()||!S.G) return; const o=sh(S.G,v); if(o===null){ S.log=[]; return; } S.log.push({c:"cmd",t:v},...o); if(S.log.length>60) S.log=S.log.slice(-60); S.hist.push(v.trim()); };
const used=(S,re)=>S.hist.some(c=>re.test(c));
const hands=(S,list,done,hint,h=44)=>`<style>.term .log{max-height:${h}px}#body code{white-space:nowrap}</style>${term(S.log,"run3")}<div class="picks code">${list.map(t=>`<button type="button" data-run="run3" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div><p class="${done?"ok-msg":""}" style="margin-top:10px">${done||hint}</p>`;
const lesson3=o=>({legend:NOTE,...o,init:()=>({step:0,G:null,log:[],hist:[],...(o.vars||{})}),enter:S=>{ const st=o.steps[S.step]; S.log=[]; S.hist=[]; Object.assign(S,o.vars||{}); S.G=st?.repo?st.repo():null; o.enter?.(S); },hud:S=>o.steps[S.step].hud(S),acts:{run3,...(o.acts||{})}});
const head=R=>R.db[R.head]?.msg??"없음", msgs=R=>R.chain(R.head).map(id=>R.db[id].msg);
const memoR=f=>{ const m=new Map(); return k=>{ if(!m.has(k)) m.set(k,f(k)); return m.get(k); }; };

/* ═════════ rewrite에 이어 붙이는 두 단계 ═════════ */
{ const RW=KEEP["rewrite"], n0=RW.steps.length, e0=RW.enter;
  RW.enter=S=>{ e0(S); const st=RW.steps[S.step]; if(S.step>=n0&&st?.repo3){ S.G=st.repo3(); S.log=[]; S.hist=[]; } };
  const FK=()=>build(...START,'git switch -c event','echo 김밥,떡볶이 > 메뉴.txt','git commit -am "떡볶이 추가"','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','git switch main','echo 김밥,우동 > 메뉴.txt','git commit -am "우동 추가"','git switch event');
  const RV=()=>build(...START,'echo 반값 > 행사.txt','git add .','git commit -m "행사 추가"','git revert HEAD','echo 9시 > 시간.txt','git commit -am "일찍 열기"');
  more(RW,{init:{},acts:{run3},goals:[["옮기다 충돌하면 이어 가거나 그만두기",0],["되돌리기를 또 되돌리기",1]],steps:[
    {n:"충돌 나면",k:"직접 해보기",h:"옮겨 붙이다 부딪히면",repo3:FK,
     b:`<p>main은 우동, event는 떡볶이를 메뉴에 넣었어요. 옮기면 <b>충돌</b>이 나요.</p>`,
     c:S=>{ const R=S.G, ev=R.heads.event, ok=!R.rb&&R.past(ev).has(R.heads.main)&&R.tree(ev)["메뉴.txt"]==="김밥,우동,떡볶이"; return hands(S,["git rebase main","echo 김밥,우동,떡볶이 > 메뉴.txt","git add 메뉴.txt","git rebase --continue","git rebase --abort"],ok&&"<b>둘 다 살려서 옮겼어요.</b>",R.rb?"add 한 뒤 continue예요. 그만두려면 <code>--abort</code>":used(S,/--abort/)?"그만둬서 처음 모습이에요. ↻로 다시 해요.":"event에 서서 시작해요."); },
     r:`--abort는 시작 전 자리로 돌아가요.`,
     hud:S=>{ const R=S.G; return [["서 있는 곳",R.rb?"rebase 하는 중":where(R),1],["풀지 않은 충돌",(R.rb?.stop?.left?.length||0)+"개",R.rb?1:0]]; },
     scene:S=>graph(S.G,{y:-60})},
    {n:"다시 넣기",k:"직접 해보기",h:"되돌린 것을 또 되돌려요",repo3:RV,
     b:`<p>행사를 미뤄서 ‘행사 추가’를 revert 했어요. 이제 다시 하기로 했어요. <b>되돌림 커밋을 revert</b>하면 행사가 돌아와요.</p>`,
     c:S=>{ const R=S.G, ok="행사.txt" in R.tree(R.head); return hands(S,["git log","git revert HEAD~1","ls"],ok&&"<b>행사.txt가 돌아왔어요.</b> 기록에는 넣고, 빼고, 다시 넣은 일이 모두 남아요.","<code>HEAD~1</code>이 ‘되돌림: 행사 추가’예요."); },
     r:`합쳤던 갈래를 되돌렸다면, 같은 갈래를 다시 merge 해도 이미 합친 커밋이라 안 들어와요. 그때 이 방법을 써요.`,
     hud:S=>[["행사.txt","행사.txt" in S.G.tree(S.G.head)?"있어요":"없어요",1],["커밋",S.G.chain(S.G.head).length+"개",0]],
     scene:S=>graph(S.G,{y:-40})}
  ]});
}

/* ═════════ 실수별 되돌리기 고르기 ═════════ */
const U=(()=>{
  const BASE=[...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("가격.txt","김밥 3000","가격표")];
  const OPT1=["git restore 메뉴.txt","git reset --hard","git revert HEAD"];
  const try1=memoR(k=>{ const R=build(...BASE,'echo 아무거나 > 메뉴.txt','echo 9시 > 시간.txt'); const o=k>=0?sh(R,OPT1[k]):[]; return {R,o}; });
  const OPT5=["git revert HEAD","git reset --hard HEAD~1","git commit --amend"];
  const try5=memoR(k=>{ const R=build(...BASE,...cm("가격.txt","김밥 9000","가격 올림")); R.origin=R.head; R.force=true; if(k===0) sh(R,"git revert HEAD"); if(k===1) sh(R,"git reset --hard HEAD~1"); if(k===2){ sh(R,"echo 김밥 3000 > 가격.txt"); sh(R,'git commit -a --amend -m "가격 그대로"'); } R.force=false; return R; });
  const rel=R=>R.past(R.head).has(R.origin)?"이어져요":R.past(R.origin).has(R.head)?"뒤처졌어요":"갈라졌어요";
  const SIT=[["메뉴.txt를 망쳤어요. 아직 안 담았어요.",0,"restore",["git restore 메뉴.txt","git revert HEAD","git reset --soft HEAD~1"]],["엉뚱한 파일까지 담아 버렸어요.",1,"restore --staged",["git restore --staged 파일","git rm 파일","git revert HEAD"]],["방금 커밋한 메시지에 오타가 있어요. 안 올렸어요.",2,"commit --amend",["git commit --amend","git revert HEAD","git restore 파일"]],["안 올린 마지막 커밋 둘을 하나로 다시 찍고 싶어요.",2,"reset --soft",["git reset --soft HEAD~2","git revert HEAD~2","git restore --staged ."]],["어제 올린 커밋이 버그를 만들었어요.",3,"revert",["git revert 그 커밋","git reset --hard HEAD~1","git commit --amend"]],["reset --hard로 커밋을 날렸어요.",2,"reflog",["reflog에서 찾아 되돌리기","포기하고 다시 쓰기","git revert HEAD"]]];
  const ST=[["작업 폴더","git3Shelf",{w:130,d:100,h:50}],["담는 곳","git3Shelf",{w:130,d:100,h:50}],["내 커밋","drawers",{w:110,d:60,h:110,r:3,c:2}],["올린 커밋","server",{w:80,d:66,h:104,m:"acc",icon:"globe"}]];
  return lesson3({id:"undo",title:"실수별 되돌리기 고르기",sub:"실수가 어디까지 갔는지 보면 쓸 명령이 보여요.",key:"restore reset revert reflog 되돌리기 실수 지운 파일 --source amend",vars:{pick:-1,sit:0,ans:-1},
    enter:S=>{ S.got=Array(SIT.length).fill(-1); },
    changed:(S,k)=>{ if(k==="ans") S.got[S.sit]=S.ans; },
    goals:[["안 담은 고침 버리기",0],["파일 하나만 옛 모습으로",1],["지운 파일 되살리기",2],["안 올린 커밋 없애기",3],["올린 커밋은 revert로",4],["지운 갈래 되살리기",5],["상황별 지도",6]],
    steps:[
      {n:"안 담은 고침",k:"직접 해보기",h:"망친 파일 하나만 버려요",
       b:`<p>메뉴.txt는 망쳤고, 시간.txt는 9시로 <b>잘</b> 고쳤어요. 둘 다 아직 담지 않았어요. 망친 것만 버리려면 무엇을 쓸까요?</p>`,
       c:S=>{ const {R,o}=try1(S.pick); return ctl(picks("명령을 골라 보세요","pick",OPT1,S.pick))+`<p>${S.pick<0?"고르면 그 명령을 친 뒤의 선반을 보여 줘요.":["메뉴.txt만 담는 곳의 모습(김밥,라면)으로 돌아왔어요. 9시로 고친 시간은 <b>그대로</b>예요.","메뉴는 돌아왔지만 <b>9시로 고친 시간까지</b> 사라졌어요. 커밋한 적이 없어서 되찾을 수 없어요.",`Git이 멈췄어요. revert는 <b>커밋</b>을 되돌리는 명령이라 여기엔 맞지 않아요.`][S.pick]}</p>`; },
       r:`restore는 담는 곳의 내용으로 폴더의 파일을 덮어써요. 버린 고침은 Git 어디에도 남지 않아요.`,
       hud:S=>{ const R=try1(S.pick).R; return [["메뉴.txt",R.work["메뉴.txt"],0],["시간.txt",R.work["시간.txt"]==="9시"?"9시 (살았어요)":"10시 (고침이 사라짐)",1]]; },
       scene:S=>shelves(try1(S.pick).R,{lost:S.pick===1?[]:[]})},
      {n:"옛 모습으로",k:"직접 해보기",h:"파일 하나만 예전 커밋에서 꺼내요",repo:()=>build(...BASE,...cm("메뉴.txt","떡볶이","메뉴 바꿈")),
       b:`<p>‘메뉴 바꿈’에서 메뉴를 떡볶이로 바꿨는데, 앞 커밋의 메뉴가 더 좋았어요. 커밋은 그대로 두고 <b>파일 하나만</b> 예전 모습으로 꺼내요.</p>`,
       c:S=>hands(S,["git log --oneline","git restore --source=HEAD~1 메뉴.txt","cat 메뉴.txt","git status"],S.G.work["메뉴.txt"]==="김밥,라면"&&"<b>메뉴만 돌아왔어요.</b> 커밋은 그대로예요. 마음에 들면 담아서 새로 커밋해요.","<code>--source</code>는 ‘어느 커밋에서 꺼낼까’예요."),
       r:`--staged까지 붙이면 담는 곳도 그 모습으로 바꿔요. 이름표는 어느 쪽이든 움직이지 않아요.`,
       hud:S=>[["폴더의 메뉴.txt",S.G.work["메뉴.txt"],1],["마지막 커밋",head(S.G),0]],
       scene:S=>both(S.G)},
      {n:"지운 파일",k:"직접 해보기",h:"실수로 지운 파일을 되살려요",repo:()=>build(...BASE,"rm 시간.txt"),
       b:`<p>정리하다가 시간.txt를 <b>지워 버렸어요.</b> 아직 커밋하지 않았으니, 담는 곳에 남은 내용으로 되살릴 수 있어요.</p>`,
       c:S=>hands(S,["ls","git status","git restore 시간.txt","cat 시간.txt"],"시간.txt" in S.G.work&&"<b>되살아났어요.</b> 지운 것도 고친 것의 한 가지라 restore로 버릴 수 있어요.","status에는 ‘(지움) 시간.txt’로 보여요."),
       r:`지운 채로 커밋까지 했다면 git restore --source=HEAD~1 시간.txt처럼 지우기 전 커밋에서 꺼내요.`,
       hud:S=>[["시간.txt","시간.txt" in S.G.work?"있어요":"지워졌어요",1]],
       scene:S=>shelves(S.G,{y:0})},
      {n:"마지막 커밋",k:"직접 해보기",h:"안 올린 커밋을 없애요",repo:()=>build(...BASE,...cm("연습.txt","아무 글","시험 글")),
       b:`<p>방금 찍은 ‘시험 글’은 필요 없어요. 아직 <b>올리지 않았고</b> 나만 쓰는 갈래라 기록에서 없애도 돼요.</p>`,
       c:S=>{ const R=S.G, gone=head(R)==="가격표", kept="연습.txt" in R.index; return hands(S,["git log --oneline","git reset --soft HEAD~1","git reset --hard HEAD~1","git status"],gone&&(kept?"<b>커밋만 없어졌어요.</b> 연습.txt는 담는 곳에 남아서 고쳐 다시 찍을 수 있어요.":"<b>커밋도 파일도 사라졌어요.</b> 커밋은 reflog로 아직 찾을 수 있어요."),R.warn?"빨간 파일이 사라질 거예요. 같은 명령을 한 번 더 치면 실행해요.":"남길 게 있으면 --soft, 모두 버릴 거면 --hard예요."); },
       r:`reset은 기록을 고쳐 써요. 내 컴퓨터에만 있는 커밋이라 괜찮은 거예요.`,
       hud:S=>[["마지막 커밋",head(S.G),1],["연습.txt","연습.txt" in S.G.work?("연습.txt" in S.G.tree(S.G.head)?"커밋에 있어요":"담는 곳에 있어요"):"없어요",0]],
       scene:S=>both(S.G,{s:{lost:S.G.warn?.files||[]}})},
      {n:"올린 커밋",k:"직접 해보기",h:"이미 올렸다면 새 커밋으로 되돌려요",
       b:`<p>‘가격 올림’이 실수였는데 이미 <b>올렸고</b> 친구도 받아 갔어요. 어떻게 되돌릴까요? 골라서 줄 모양을 보세요.</p>`,
       c:S=>ctl(picks("어떻게 할까요?","pick",OPT5,S.pick))+`<p>${S.pick<0?"고르면 내 줄과 원격(origin/main)이 어떻게 되는지 보여요.":["되돌리는 <b>새 커밋</b>이 생겨요. 기록이 앞으로만 늘어서, 올리면 친구도 그대로 받아요.","내 main만 뒤로 갔어요. 친구 컴퓨터에는 그대로 있고, 올리려면 <b>강제로 덮어써야</b> 해요.","번호가 다른 커밋으로 바뀌었어요. 원격과 <b>갈라져서</b> 그냥은 올라가지 않아요."][S.pick]}</p>`,
       r:`이미 나눈 기록을 고쳐 쓰면 친구 쪽에서 같은 고침이 두 번 섞이기 쉬워요. 그래서 올린 뒤에는 revert를 써요.`,
       hud:S=>{ const R=try5(S.pick); return [["내 main 끝",head(R),0],["원격과",rel(R),1]]; },
       scene:S=>{ const R=try5(S.pick), g=graph(R,{y:-60}), p=part("laptop","pal",-290,170,{w:96,d:72,h:74,ui:S.pick>0?"err":"web"}); return join(g,{B:[p],L:[under(p,"친구 컴퓨터",{tone:"mute"}),above(p,S.pick>0?"옛 줄을 들고 있어요":"그대로 받으면 돼요",{tone:S.pick>0?"bad":"ok"})]}); }},
      {n:"지운 갈래",k:"직접 해보기",h:"지운 브랜치를 reflog로 찾아요",repo:()=>build(...START,...cm("메뉴.txt","김밥,라면","라면 추가"),'git switch -c event',...cm("행사.txt","반값","행사 포스터"),...cm("행사.txt","반값,음료","행사 더하기"),'git switch main','git branch -D event'),
       b:`<p>다 합친 줄 알고 <code>-D</code>로 event를 지웠는데 아니었어요! reflog에는 <b>HEAD가 다닌 길</b>이 남아 있어요.</p>`,
       c:S=>{ const R=S.G, e=R.heads.event; return hands(S,["git reflog","git branch event HEAD@{1}","git log event"],e&&R.db[e].msg==="행사 더하기"&&"<b>event가 돌아왔어요.</b> 이름표만 다시 붙였을 뿐, 커밋은 그대로 있었어요.",e?"이름표가 다른 커밋에 붙었어요. ↻로 다시 해 봐요.":"<code>HEAD@{1}</code>은 ‘한 번 전에 HEAD가 있던 곳’이에요."); },
       r:`-D는 합치지 않은 갈래도 묻지 않고 지워요. 그때 나오는 (was 번호)를 적어 두면 더 쉽게 되살려요.`,
       hud:S=>[["갈래",Object.keys(S.G.heads).filter(b=>S.G.heads[b]).join(", "),1]],
       scene:S=>graph(S.G,{y:-40})},
      {n:"상황별 지도",k:"직접 해보기",h:"어디까지 갔는지 보고 골라요",legend:"실수가 오른쪽으로 갈수록 남과 나눈 기록에 가까워요.",
       b:`<p>쓸 명령은 <b>실수가 어디까지 갔는지</b>로 정해요. 상황을 하나씩 골라 맞혀 보세요.</p>`,
       c:S=>{ const s=SIT[S.sit], a=S.got[S.sit]; return ctl(picks("상황","sit",SIT.map((_,i)=>`${i+1}${S.got[i]<0?"":S.got[i]===0?" ✓":" ✗"}`),S.sit))+`<p class="sentence">${s[0]}</p><div class="opts">${mixed(s[0],s[3]).map(i=>`<button type="button" data-set="ans" data-val="${i}" aria-pressed="${a===i}" class="${a===i?(i?"no":"yes"):""}">${s[3][i]}</button>`).join("")}</div>${a<0?"":`<p style="margin-top:8px">${a?"다시 골라 보세요. 그림에서 실수가 있는 곳을 보세요.":`<b>맞아요.</b> ${ST[s[1]][0]}의 일이에요.`}</p>`}`; },
       hud:S=>[["맞힌 상황",`${S.got.filter(v=>v===0).length} / ${SIT.length}`,1]],
       scene:S=>{ const s=SIT[S.sit], B=ST.map(([t,a,o],i)=>part(a,"st"+i,-300+i*200,0,{...o,m:i===s[1]?"sun":o.m})), L=B.map((b,i)=>under(b,ST[i][0],{tone:i===s[1]?"":"mute"})), cmd=i=>i===s[1]?(S.got[S.sit]===0?s[2]:"?"):["restore","restore --staged","reset · amend","revert"][i]; B.forEach((b,i)=>L.push({id:"cmd"+i,x:b.x+b.w/2,y:b.y+b.d/2,z:b.h,dy:-30,text:cmd(i),tone:i===s[1]?"sun":"mute"})); return {B,L,W:B.slice(1).map((b,i)=>({...link(B[i],b),arrow:1}))}; }}
    ]});
})();

/* ═════════ reset 세 가지 ═════════ */
const RS=(()=>{
  const R0=[...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("시간.txt","9시","9시 열기")];
  const MODES=["--soft","--mixed","--hard"], ANS=[0,0,1, 0,1,1, 1,1,1];
  const look=S=>both(S.G,{s:{chg:chgOf(S.G),lost:S.G.warn?.files||[]}});
  const st3=R=>{ const c=R.changed(); return [["이름표 자리",head(R),1],["담아 둔 변경",c.staged.length+"개",c.staged.length],["안 담은 변경",c.unstaged.length+"개",c.unstaged.length]]; };
  return lesson3({id:"reset",title:"reset 세 가지 세기",sub:"이름표, 담는 곳, 작업 폴더. 어디까지 되돌릴지 골라요.",key:"reset soft mixed hard ORIG_HEAD 되돌리기 커밋 합치기 squash",vars:{mode:1,cell:0},
    enter:S=>{ S.cells=Array(9).fill(-1); },
    changed:(S,k)=>{ if(k==="cell") S.cells[S.cell]=S.cells[S.cell]===1?0:1; },
    goals:[["reset이 일하는 세 단계",0],["--soft, --mixed, --hard",1],["여러 커밋을 하나로",4],["세 가지 표로 견주기",5],["방금 한 reset 무르기",6],["--hard 전에 확인하기",7]],
    steps:[
      {n:"세 단계",k:"개념",h:"reset은 세 단계로 일해요",repo:()=>build(...R0),
       b:`<p>reset은 차례가 정해져 있어요. ① 갈래 이름표를 옮기고, ② 담는 곳을 그 커밋처럼 맞추고, ③ 작업 폴더도 맞춰요. 옵션은 <b>어디서 멈출지</b>예요.</p>`,
       c:S=>ctl(picks("어디서 멈출까요?","mode",MODES,S.mode))+`<p>${["①에서 멈춰요. 저장소 선반만 바뀌어요.","②까지 해요. 옵션을 안 쓰면 이 방식이에요.","③까지 해요. 폴더의 고침까지 덮어써요."][S.mode]}</p>`,
       hud:S=>[["옵션",MODES[S.mode],1],["바뀌는 선반",S.mode+1+"개",0]],
       scene:S=>both(S.G,{s:{tops:[["③ 폴더 맞추기",S.mode>=2],["② 담는 곳 맞추기",S.mode>=1],["① 이름표 옮기기",1]]}})},
      {n:"--soft",k:"직접 해보기",h:"이름표만 옮겨요",repo:()=>build(...R0),
       b:`<p>마지막 커밋 ‘9시 열기’를 무르고 싶어요. <b>--soft</b>는 이름표만 한 칸 뒤로 옮겨요. 선반 셋 중 무엇이 바뀌는지 보세요.</p>`,
       c:S=>hands(S,["git reset --soft HEAD~1","git status","git log --oneline"],head(S.G)==="라면 추가"&&"<b>저장소 선반만 바뀌었어요.</b> 9시는 담는 곳에 그대로라 바로 다시 커밋할 수 있어요.","선반 위의 ‘바뀜’ 쪽지를 보세요."),
       hud:S=>st3(S.G), scene:look},
      {n:"--mixed",k:"직접 해보기",h:"담는 곳까지 비워요",repo:()=>build(...R0),
       b:`<p>옵션 없이 쓰면 <b>--mixed</b>예요. 이름표를 옮기고 담는 곳도 그 커밋처럼 맞춰요. 고친 내용은 폴더에만 남아요.</p>`,
       c:S=>hands(S,["git reset HEAD~1","git status","git diff"],head(S.G)==="라면 추가"&&S.G.index["시간.txt"]==="10시"&&"<b>두 선반이 바뀌었어요.</b> 9시는 ‘담지 않은 변경’이 됐어요.","무엇이 담는 곳에서 빠지는지 보세요."),
       r:`여러 고침을 한 커밋에 섞었을 때 좋아요. mixed로 풀고, add로 골라 담아 여러 커밋으로 다시 찍어요.`,
       hud:S=>st3(S.G), scene:look},
      {n:"--hard",k:"직접 해보기",h:"폴더까지 되돌려요",repo:()=>build(...R0,"echo 김밥,라면,우동 > 메뉴.txt"),
       b:`<p><b>--hard</b>는 폴더까지 그 커밋처럼 덮어써요. 지금 폴더에는 아직 커밋 안 한 ‘우동’ 고침이 있어요.</p>`,
       c:S=>{ const R=S.G; return hands(S,["git status","git reset --hard HEAD~1","cat 메뉴.txt"],head(R)==="라면 추가"&&R.work["메뉴.txt"]==="김밥,라면"&&"<b>세 선반이 모두 바뀌었어요.</b> 우동 고침은 커밋한 적이 없어서 되찾을 수 없어요.",R.warn?"빨간 파일이 사라질 거예요. 같은 명령을 한 번 더 치면 실행해요.":"한 번 치면 이 연습장이 무엇이 사라지는지 먼저 알려 줘요."); },
       r:`물린 커밋은 reflog로 되찾을 수 있지만, 커밋 안 한 고침은 Git 어디에도 없어요.`,
       hud:S=>st3(S.G), scene:look},
      {n:"하나로",k:"직접 해보기",h:"커밋 셋을 하나로 다시 찍어요",repo:()=>build(...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("메뉴.txt","김밥,라면,우둥","우동 추가"),...cm("메뉴.txt","김밥,라면,우동","오타 고침"),...cm("가격.txt","우동 4000","우동 가격")),
       b:`<p>‘우동 추가’, ‘오타 고침’, ‘우동 가격’을 하나로 합치고 싶어요. --soft로 세 칸 물리면 셋의 고침이 모두 <b>담긴 채</b> 남아요.</p>`,
       c:S=>{ const R=S.G, p=R.db[R.head]?.parents[0]; return hands(S,["git log --oneline","git reset --soft HEAD~3","git status",'git commit -m "우동 메뉴 추가"'],head(R)==="우동 메뉴 추가"&&p&&R.db[p].msg==="라면 추가"&&"<b>세 커밋이 하나가 됐어요.</b> 올리기 전에만 이렇게 다듬어요.","물린 뒤 status를 보면 셋의 고침이 다 담겨 있어요."); },
       r:`다음 레슨의 rebase -i로도 같은 일을 해요. 가운데 커밋만 합칠 때는 그쪽이 편해요.`,
       hud:S=>[["커밋",S.G.chain(S.G.head).length+"개",1],["마지막 커밋",head(S.G),0]], scene:S=>both(S.G,{g:{y:-380},s:{chg:chgOf(S.G),lost:[]}})},
      {n:"표 채우기",k:"직접 해보기",h:"세 가지를 표로 견줘요",legend:"칸을 누를 때마다 바뀜과 그대로가 번갈아 나와요.",
       b:`<p>칸을 눌러 <b>바뀜</b>과 <b>그대로</b>를 정해 보세요. 아홉 칸을 다 채우면 맞았는지 알려 줘요.</p>`,
       c:S=>{ const all=S.cells.every(v=>v>=0), ok=S.cells.filter((v,i)=>v===ANS[i]).length; return `<style>.cell3{border:1.5px solid var(--line2);background:var(--panel);border-radius:8px;padding:3px 8px;font-weight:700;font-size:13px;color:inherit;cursor:pointer}.cell3[aria-pressed=true]{background:var(--sun);color:#23211d}</style><table class="calc"><tr><th></th>${ZN.map(z=>`<th>${z}</th>`).join("")}</tr>${MODES.map((m,r)=>`<tr><td><b>${m}</b></td>${[0,1,2].map(k=>{ const i=r*3+k, v=S.cells[i]; return `<td><button type="button" class="cell3" data-set="cell" data-val="${i}" aria-pressed="${v===1}">${v<0?"?":v?"바뀜":"그대로"}${all?(v===ANS[i]?" ✓":" ✗"):""}</button></td>`; }).join("")}</tr>`).join("")}</table><p>${!all?"남은 칸을 채워 보세요.":ok===9?"<b>모두 맞았어요!</b> 오른쪽으로 갈수록 덜 위험해요. 저장소는 셋 다 바뀌고, 폴더는 --hard만 바꿔요.":`${9-ok}칸이 틀렸어요. ✗ 칸을 다시 눌러 보세요.`}</p>`; },
       hud:S=>[["채운 칸",S.cells.filter(v=>v>=0).length+" / 9",0],["맞은 칸",S.cells.every(v=>v>=0)?S.cells.filter((v,i)=>v===ANS[i]).length+" / 9":"–",1]],
       scene:S=>{ const all=S.cells.every(v=>v>=0), B=S.cells.map((v,i)=>({id:"cl"+i,x:-215+(i%3)*215-75,y:-150+Math.floor(i/3)*150-50,z:0,w:150,d:100,h:v===1?44:14,face:"",top:v<0?"?":v?"바뀜":"그대로",ts:20,tone:all&&v!==ANS[i]?"bad":v<0?"ghost":v?"sun":"",delay:i*20})); return {B,L:[...ZN.map((z,k)=>({id:"zh"+k,x:-215+k*215,y:-250,z:0,dy:-14,text:z,tone:"mute"})),...MODES.map((m,r)=>({id:"mh"+r,x:-345,y:-150+r*150,z:0,dy:0,text:m,tone:"sun"}))]}; }},
      {n:"무르기",k:"직접 해보기",h:"방금 한 reset을 물러요",repo:()=>build(...R0,"git reset --hard HEAD~2"),
       b:`<p>앗, <code>reset --hard HEAD~2</code>로 너무 많이 물렸어요. reset은 옮기기 전 자리를 <b>ORIG_HEAD</b>라는 쪽지에 적어 둬요.</p>`,
       c:S=>hands(S,["git log --oneline","git reflog","git reset --hard ORIG_HEAD"],head(S.G)==="9시 열기"&&"<b>제자리로 왔어요.</b> 커밋은 지워진 게 아니라 이름표만 떠났던 거예요.","점선 커밋에 ORIG_HEAD 쪽지가 붙어 있어요."),
       r:`ORIG_HEAD는 reset, rebase, merge가 직전 자리를 적는 쪽지예요. 다음 명령이 덮어쓰니, 더 옛날 자리는 reflog에서 찾아요.`,
       hud:S=>[["이름표 자리",head(S.G),1],["ORIG_HEAD",S.G.orig?S.G.db[S.G.orig].msg:"없음",0]],
       scene:S=>graph(S.G,{y:-40,orig:true})},
      {n:"확인 먼저",k:"직접 해보기",h:"--hard 전에 확인할 것",repo:()=>build(...R0),
       b:`<p>‘9시 열기’를 버리려 해요. --hard 전에 <b>status로 남은 고침</b>이 없는지 보고, 커밋이 아까우면 <b>백업 갈래</b>를 붙여 둬요.</p>`,
       c:S=>{ const R=S.G; return hands(S,["git status","git branch 백업","git reset --hard HEAD~1","git log --all"],R.heads["백업"]&&head(R)==="라면 추가"&&"<b>안전하게 물렸어요.</b> ‘백업’ 이름표가 커밋을 붙잡고 있어서 언제든 돌아갈 수 있어요.",R.warn?"확인이 떴어요. 백업 갈래를 먼저 만들면 사라질 커밋이 없어져요.":"백업을 만든 뒤 --hard를 치면 확인할 게 없어요."); },
       r:`커밋 안 한 고침이 아까우면 2장에서 배운 git stash로 잠깐 치워 두고 해요.`,
       hud:S=>[["갈래",Object.keys(S.G.heads).join(", "),1],["이름표 자리",head(S.G),0]],
       scene:S=>graph(S.G,{y:-40})}
    ]});
})();

/* ═════════ 커밋 줄 다듬기 (rebase -i) ═════════ */
const SQ=(()=>{
  const ACTS=["pick","reword","edit","squash","fixup","drop"], TONE={pick:"",reword:"acc",edit:"sun",squash:"sun",fixup:"sun",drop:"ghost"};
  const L4=[...START,...cm("메뉴.txt","김밥,라멘","라면 추가"),...cm("가격.txt","김밥 3000","가격표"),...cm("메뉴.txt","김밥,라면","라면 철자"),...cm("연습.txt","아무 글","시험 글")];
  const open=(...c)=>()=>build(...c,"git rebase -i HEAD~4");
  const CSS=`.todo3{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:5px}.todo3 li{display:flex;align-items:center;gap:6px;border:1.5px solid var(--line2);border-radius:9px;padding:3px 6px;background:var(--panel);font:600 13px var(--mono);cursor:grab}.todo3 li.over{border-color:var(--acc)}.todo3 select{font:inherit;border:1px solid var(--line2);border-radius:6px;background:var(--panel);color:inherit;padding:1px 2px}.todo3 .m{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.todo3 button{border:0;background:none;color:inherit;font-size:15px;padding:0 5px;cursor:pointer}.todo3 button:disabled{opacity:.25}.todo3 .grip{opacity:.45}.todo3 .a-drop .m{text-decoration:line-through;opacity:.55}.todo3 .a-squash,.todo3 .a-fixup{margin-left:18px}#body textarea{min-height:0}`;
  const todoBox=S=>{ const R=S.G, T=R.ti; return `<style>${CSS}</style><ol class="todo3" aria-label="할 일 목록. 끌어서 순서를 바꿔요">${T.todo.map((t,i)=>`<li draggable="true" data-i="${i}" class="a-${t.a}"><span class="grip" aria-hidden="true">⠿</span><select data-key="ta${i}" aria-label="${i+1}번째 줄이 할 일">${ACTS.map(a=>`<option${a===t.a?" selected":""}>${a}</option>`).join("")}</select><span>${short(t.id)}</span><span class="m">${esc(t.a==="reword"&&t.msg?t.msg:R.db[t.id].msg)}</span><button type="button" data-set="up" data-val="${i}" aria-label="${i+1}번째 줄을 위로" ${i?"":"disabled"}>↑</button></li>`).join("")}</ol>`; };
  const lostOf=R=>R.ti.todo.filter(t=>t.a==="drop").map(t=>{ const c=R.db[t.id], p=R.tree(c.parents[0]); return `‘${c.msg}’ (${nm(p,c.tree).filter(f=>p[f]!==c.tree[f]).join(", ")})`; });
  const runBox=S=>{ const R=S.G; return todoBox(S)+(S.sure?`<div class="real"><b>실행 전에 확인해요</b>${lostOf(R).join(", ")}의 고침이 줄에서 사라져요. 다시 누르면 실행해요.</div>`:"")+`<div style="margin-top:8px">${act("go",S.sure?"정말 실행":"목록대로 실행")}</div>`; };
  // 목록이 열려 있으면 목록을, 아니면 터미널을 보여요
  const panel3=(S,chips,done,hint)=>S.G.ti?runBox(S)+`<p style="margin-top:8px">${hint}</p>`:hands(S,S.G.rb?.stop?.kind==="conflict"?["git status","git rebase --abort"]:chips,done,hint,44);
  const preview=R=>{ const g=graph(R,{y:-150}), T=R.ti; if(!T) return g; const base=g.B.find(b=>b.id===T.base), y=Math.max(...g.B.map(b=>b.y))+210, B=[]; let col=-1, k=0, drop=0;
    T.todo.forEach(t=>{ const c=R.db[t.id]; if(t.a==="drop"){ B.push({id:"pv"+t.id,x:base.x+(T.todo.length+.2)*132,y:y+drop++*80,z:0,w:104,d:64,h:22,top:fitT(c.msg,94),ts:16,face:"drop",fs:15,tone:"ghost"}); return; }
      if((t.a==="squash"||t.a==="fixup")&&col>=0&&false) k++; else { col++; k=0; } B.push({id:"pv"+t.id,x:base.x+(col+1)*132,y,z:k*30,w:104,d:64,h:26,top:fitT(t.a==="reword"&&t.msg?t.msg:t.a==="fixup"?"(메시지 버림)":c.msg,94),ts:16,face:t.a,fs:15,tone:TONE[t.a]}); });
    return join(g,{B,L:[{id:"pvl",x:base.x-40,y:y+60,z:0,dy:-10,text:"다듬은 뒤 미리 보기",tone:"mute"}]}); };
  const mv=(a,i,j)=>{ if(j<0||j>=a.length||i===j) return; const [x]=a.splice(i,1); a.splice(j,0,x); };
  // 목록 줄을 끌어서 옮겨요 (휴대폰에서는 ↑ 단추)
  let dragI=-1; const li=e=>e.target.closest?.(".todo3 li");
  addEventListener("dragstart",e=>{ const l=li(e); if(!l) return; dragI=+l.dataset.i; e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",String(dragI)); });
  addEventListener("dragover",e=>{ const l=li(e); if(dragI<0||!l) return; e.preventDefault(); document.querySelectorAll(".todo3 li.over").forEach(x=>x!==l&&x.classList.remove("over")); l.classList.add("over"); });
  addEventListener("drop",e=>{ const l=li(e); if(dragI<0||!l||!S.G?.ti) return; e.preventDefault(); mv(S.G.ti.todo,dragI,+l.dataset.i); dragI=-1; S.sure=0; draw(); });
  addEventListener("dragend",()=>{ dragI=-1; document.querySelectorAll(".todo3 li.over").forEach(x=>x.classList.remove("over")); });
  const go=S=>{ const R=S.G, T=R.ti; if(!T) return; if(T.todo.some(t=>t.a==="drop")&&!S.sure){ S.sure=1; return; } S.sure=0; let o; try{ R.ti=null; const r=rbStart(R,T.base,T.todo,T.label); o=typeof r==="string"?[{c:"out",t:r}]:r.note?[{c:"note",t:r.note}]:[{c:"err",t:r.err}]; }catch(x){ if(!(x instanceof Fail)) throw x; R.ti=T; o=[{c:"err",t:x.message}]; } S.log.push({c:"cmd",t:"(목록을 저장하고 닫았어요)"},...o); S.hist.push("go"); };
  const hud3=S=>{ const R=S.G; return [["목록",R.ti?R.ti.todo.length+"줄":"닫힘",R.ti?1:0],["커밋",R.chain(R.head).length+"개",0],["상태",R.rb?(R.rb.stop?.kind==="edit"?"멈춰서 고치는 중":"충돌로 멈춤"):"보통",R.rb?1:0]]; };
  const scene3=S=>preview(S.G);
  return lesson3({id:"squash",title:"커밋 줄 다듬기",sub:"올리기 전에 커밋을 합치고, 고치고, 순서를 바꿔요.",key:"rebase -i interactive squash fixup reword drop edit autosquash 커밋 정리",vars:{up:0,rw:"가격표 추가",sure:0},
    acts:{go},
    changed:(S,k)=>{ const T=S.G?.ti; if(!T) return; if(/^ta\d+$/.test(k)){ const t=T.todo[+k.slice(2)]; t.a=S[k]; if(t.a==="reword") t.msg=S.rw.trim(); S.sure=0; } if(k==="up"){ mv(T.todo,S.up,S.up-1); S.sure=0; } if(k==="rw") T.todo.forEach(t=>{ if(t.a==="reword") t.msg=S.rw.trim(); }); },
    goals:[["다듬을 목록 열기",0],["순서 바꾸기",1],["squash와 fixup",2],["메시지만 고치기",3],["커밋 빼기",4],["멈춰서 고치기",5],["미리 표시해 두면 저절로",6]],
    steps:[
      {n:"목록 열기",k:"직접 해보기",h:"다듬을 목록을 열어요",repo:()=>build(...L4),
       b:`<p>올리기 전에 커밋 넷을 다듬으려 해요. <code>git rebase -i HEAD~4</code>는 마지막 네 커밋의 <b>할 일 목록</b>을 열어요.</p>`,
       c:S=>panel3(S,["git log --oneline","git rebase -i HEAD~4"],used(S,/^go$/)&&"<b>모두 pick이면 번호도 그대로예요.</b> 고칠 게 없으면 다시 쌓지 않고 그대로 써요.",S.G.ti?"log는 최신이 위인데, 목록은 <b>오래된 것이 위</b>예요. 위에서부터 다시 쌓아요.":"log를 먼저 보고 목록을 열어 순서를 견줘 보세요."),
       r:`진짜 Git은 편집기에 이 목록을 글로 열어요. 줄 맨 앞 낱말을 바꾸고 저장하면 그대로 해요.`,
       hud:hud3, scene:scene3},
      {n:"순서 바꾸기",k:"직접 해보기",h:"끌어서 순서를 바꿔요",repo:open(...L4),
       b:`<p>‘라면 철자’는 ‘라면 추가’의 오타를 고친 커밋이에요. 줄을 <b>끌거나 ↑로</b> 옮겨 둘을 붙여 놓고 실행하세요.</p>`,
       c:S=>{ const R=S.G, m=msgs(R), ok=!R.ti&&!R.rb&&m.indexOf("라면 철자")===m.indexOf("라면 추가")+1; return panel3(S,["git log --oneline"],ok&&"<b>둘이 나란히 섰어요.</b> 옮긴 줄부터 뒤로는 부모가 바뀌어 번호가 새로 생겼어요.",R.rb?"‘라면 철자’를 ‘라면 추가’보다 앞에 두면 고칠 글자가 아직 없어서 충돌해요. <code>--abort</code>로 물러요.":!R.ti?"목록대로 다시 쌓았어요. ↻로 다시 해 봐요.":"‘라면 철자’ 줄을 한 칸 위로 올려 보세요."); },
       r:`같은 파일을 고친 커밋끼리 순서를 바꾸면 충돌할 수 있어요. 순서를 바꾼 줄 뒤로는 모두 새 커밋이에요.`,
       hud:hud3, scene:scene3},
      {n:"합치기",k:"직접 해보기",h:"squash와 fixup",repo:open(...START,...cm("메뉴.txt","김밥,라멘","라면 추가"),...cm("메뉴.txt","김밥,라면","라면 철자"),...cm("가격.txt","김밥 3000","가격표"),...cm("연습.txt","아무 글","시험 글")),
       b:`<p>‘라면 철자’를 앞 커밋에 합쳐요. <b>squash</b>는 두 메시지를 이어 쓰고, <b>fixup</b>은 앞 커밋 메시지만 남겨요.</p>`,
       c:S=>{ const R=S.G, m=msgs(R), ok=!R.ti&&!m.includes("라면 철자"); return panel3(S,["git log --oneline"],ok&&(m.includes("라면 추가")?"<b>fixup으로 합쳤어요.</b> 메시지는 ‘라면 추가’ 그대로예요. 남길 말이 없는 고침에 좋아요.":"<b>squash로 합쳤어요.</b> 두 메시지가 이어졌어요. 진짜 Git은 편집기를 열어 다듬게 해요."),R.ti?"‘라면 철자’ 줄의 pick을 squash나 fixup으로 바꿔 보세요. 미리 보기에서 위로 쌓여요.":"↻로 다시 해서 다른 쪽도 해 봐요."); },
       hud:hud3, scene:scene3},
      {n:"메시지",k:"직접 해보기",h:"메시지만 고쳐요",repo:open(...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("가격.txt","김밥 3000","고침"),...cm("소개.txt","동네 분식","소개 글"),...cm("연습.txt","아무 글","시험 글")),
       b:`<p>‘고침’이라는 메시지로는 무엇을 했는지 몰라요. <b>reword</b>로 고르면 내용은 두고 메시지만 바꿔요.</p>`,
       c:S=>{ const R=S.G, m=msgs(R), ok=!R.ti&&!m.includes("고침"); return (R.ti&&R.ti.todo.some(t=>t.a==="reword")?`<style>#e_rw{height:34px}</style>`+editor("새 메시지","rw",S.rw,1):"")+panel3(S,["git log --oneline"],ok&&`<b>메시지만 바뀌었어요.</b> 내용이 같아도 메시지가 다르면 새 번호예요.`,R.ti?"‘고침’ 줄을 reword로 바꾸고 새 메시지를 적어요.":"↻로 다시 해 봐요."); },
       hud:hud3, scene:scene3},
      {n:"빼기",k:"직접 해보기",h:"필요 없는 커밋을 빼요",repo:open(...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("가격.txt","김밥 3000","가격표"),...cm("연습.txt","아무 글","시험 글"),...cm("소개.txt","동네 분식","소개 글")),
       b:`<p>‘시험 글’은 연습으로 만든 커밋이에요. <b>drop</b>으로 고르면 목록에서 빠지고, 그 커밋의 고침도 사라져요.</p>`,
       c:S=>{ const R=S.G, ok=!R.ti&&!msgs(R).includes("시험 글"); return panel3(S,["git log --oneline","ls"],ok&&"<b>깔끔해졌어요.</b> 연습.txt도 사라졌어요. 빠진 커밋은 한동안 reflog에 남아요.",R.ti?(S.sure?"무엇이 사라지는지 읽고 다시 눌러요.":"‘시험 글’을 drop으로 바꾸고 실행해요."):"↻로 다시 해 봐요."); },
       r:`drop 대신 줄을 지워도 같아요. 실수로 지우는 일이 잦아서, 빠진 줄을 알려 주는 설정(rebase.missingCommitsCheck)도 있어요.`,
       hud:hud3, scene:scene3},
      {n:"멈춰 고치기",k:"직접 해보기",h:"중간에 멈춰서 고쳐요",repo:open(...START,...cm("메뉴.txt","김밥,라면","라면 추가"),...cm("가격.txt","김밥 3000","가격표"),...cm("소개.txt","동네 분식","소개 글"),...cm("시간.txt","9시","일찍 열기")),
       b:`<p>‘가격표’에 라면 값을 빠뜨렸어요. <b>edit</b>로 고르면 그 커밋에서 멈춰요. <code>--amend</code>로 고친 뒤 이어 가요.</p>`,
       c:S=>{ const R=S.G, c=R.chain(R.head).map(i=>R.db[i]).find(x=>x.msg==="가격표"), ok=!R.ti&&!R.rb&&/라면/.test(c?.tree["가격.txt"]||""); return panel3(S,["echo 김밥 3000,라면 3500 > 가격.txt","git commit -a --amend","git rebase --continue"],ok&&"<b>지난 커밋을 고쳤어요.</b> 뒤의 커밋들도 새 번호로 다시 쌓였어요.",R.rb?.stop?.kind==="edit"?"멈췄어요. 가격을 고치고 amend, 그다음 continue예요.":R.ti?"‘가격표’ 줄을 edit로 바꾸고 실행해요.":"↻로 다시 해 봐요."); },
       r:`멈춘 동안 reset HEAD~1로 풀고 나눠 담아 커밋을 둘로 쪼갤 수도 있어요.`,
       hud:hud3, scene:scene3},
      {n:"미리 표시",k:"직접 해보기",h:"고칠 커밋을 미리 표시해요",repo:()=>build(...START,...cm("메뉴.txt","김밥,라멘","라면 추가"),...cm("가격.txt","김밥 3000","가격표"),...cm("소개.txt","동네 분식","소개 글")),
       b:`<p>‘라면 추가’에 오타가 있어요. <code>--fixup</code>으로 고칠 커밋을 적어 찍어 두면, <b>--autosquash</b>가 목록을 알아서 정리해요.</p>`,
       c:S=>{ const R=S.G, m=msgs(R), ok=!R.ti&&!R.rb&&m.includes("라면 추가")&&!m.some(x=>/^fixup!/.test(x))&&R.tree(R.head)["메뉴.txt"]==="김밥,라면"; return panel3(S,["echo 김밥,라면 > 메뉴.txt","git commit -a --fixup HEAD~2","git log --oneline","git rebase -i --autosquash HEAD~4"],ok&&"<b>저절로 제자리에 합쳐졌어요.</b> 고칠 거리를 그때그때 표시해 두면 편해요.",R.ti?"fixup! 줄이 ‘라면 추가’ 바로 아래로 옮겨졌어요. 실행해요.":"고치고, 표시해서 찍고, 목록을 열어요."); },
       r:`git config rebase.autoSquash true로 두면 rebase -i를 열 때마다 저절로 정리해요.`,
       hud:hud3, scene:scene3}
    ]});
})();

/* ═════════ 버그가 생긴 커밋 찾기 (bisect) ═════════ */
const BI=(()=>{
  const OK="합계 = 가격 × 수량", BAD="합계 = 가격 + 수량", CUL=9;
  const PLAN=[["가게 시작",null],["라면 추가","메뉴.txt","김밥,라면"],["가격표","가격.txt","김밥 3000"],["소개 글","소개.txt","동네 분식"],["색 바꾸기","색.txt","노랑"],["사진 넣기","사진.txt","김밥 사진"],["주문 단추","주문.txt","단추"],["주문 목록","주문.txt","단추,목록"],["배달 안내","배달.txt","2km까지"],["합계 정리","계산.txt",BAD],["영업 시간","시간.txt","10시"],["후기 칸","후기.txt","별점"],["글씨 크기","글씨.txt","크게"],["지도 넣기","지도.txt","역 앞"],["전화번호","전화.txt","가게 전화"],["할인 안내","할인.txt","월요일"]];
  const B16=()=>{ const R=build(`echo ${OK} > 계산.txt`,"echo 김밥 > 메뉴.txt","git add .",'git commit -m "가게 시작"',...PLAN.slice(1).flatMap(([m,f,v])=>cm(f,v,m))); R.test=w=>w["계산.txt"]===OK; return R; };
  const at=(R,i)=>short(R.chain(R.heads.main)[i]);
  const begun=()=>{ const R=B16(); for(const c of ["git bisect start","git bisect bad",`git bisect good ${at(R,0)}`]) sh(R,c); return R; };
  const NK=[16,100,1000,1e4,1e6], rem=N=>{ const a=[N]; while(a.at(-1)>1) a.push(Math.ceil(a.at(-1)/2)); return a; };
  const SZ=[20,50,100,250,500,1000], tests=N=>Math.max(1,Math.ceil(Math.log2(N)));
  // 커밋 줄: 후보는 노란 판 위에, 빠진 커밋은 점선
  const row=(R,{y=0,ord=false,ends=false,diff=false}={})=>{
    const Bi=R.bi, ln=Bi?Bi.line:R.chain(R.heads.main), n=ln.length, sp=44, x0=-(n-1)*sp/2, live=Bi&&Bi.lo>=0&&Bi.hi>=0&&!Bi.found, B=[], L=[];
    if(live) B.push(part("pad","cand",x0+(Bi.lo+1+Bi.hi)/2*sp,y,{w:(Bi.hi-Bi.lo)*sp+8,d:84,h:8,m:"sun"}));
    ln.forEach((id,i)=>{ const inC=live&&i>Bi.lo&&i<=Bi.hi, t=Bi?Bi.order.indexOf(id):-1, tone=Bi?(Bi.found===id?"bad":id===Bi.cur?"sun":i===Bi.lo?"acc":i===Bi.hi&&live?"bad":inC||Bi.lo<0||Bi.hi<0?"":"ghost"):ends&&i===0?"acc":ends&&i===n-1?"bad":diff&&i===CUL?"bad":"";
      B.push({id:"bc"+i,x:x0+i*sp-17,y:y-28,z:inC?8:0,w:34,d:56,h:inC||!Bi?24:16,top:String(i+1),ts:15,face:ord&&t>=0?`${t+1}차`:"",fs:10,tone,delay:i*15}); });
    const box=i=>B.find(b=>b.id==="bc"+i);
    if(Bi){ if(Bi.lo>=0) L.push(under(box(Bi.lo),"good",{id:"lgood",tone:"ok",dy:diff?42:70})); if(Bi.found) L.push(above(box(ln.indexOf(Bi.found)),"범인!",{id:"lbad",tone:"bad",dy:-52})); else if(Bi.hi>=0) L.push(above(box(Bi.hi),"bad",{id:"lbad",tone:"bad",dy:-52})); if(Bi.cur) L.push(above(box(ln.indexOf(Bi.cur)),"지금 검사",{id:"lcur",tone:"sun",dy:-86})); }
    else if(ends){ L.push(under(box(0),"어제: 잘 됨",{id:"lgood",tone:"ok"}),above(box(n-1),"오늘: 틀림",{id:"lbad",tone:"bad",dy:-52})); }
    else if(diff) L.push(above(box(CUL),"합계 정리",{id:"lbad",tone:"bad",dy:-52}));
    if(R.last){ const m=part("monitor","mon",x0+n*sp+60,y,{w:100,d:50,h:90,icon:R.last.ok?"check":"x",c:R.last.ok?"#5fe08a":"#ff6b57",st:R.last.ok?"ok":"bad"}); B.push(m); L.push(under(m,R.last.ok?"검사 통과":"검사 실패",{tone:R.last.ok?"ok":"bad"})); }
    if(diff){ const c=box(CUL), p={id:"dv0",x:c.x-150,y:y+90,z:0,w:150,d:46,h:12,top:"전: 가격 × 수량",ts:16,tone:""}, q={...p,id:"dv1",x:c.x+30,top:"후: 가격 + 수량",tone:"bad"}; B.push(p,q); L.push(under({...p,w:330,x:c.x-150},"계산.txt",{id:"dvl",tone:"mute"})); }
    return {B,L};
  };
  const tested=R=>R.bi?R.bi.tests:0, cands=R=>{ const B=R.bi; return !B||B.lo<0||B.hi<0?"–":B.found?"1개 (찾음)":B.hi-B.lo+"개"; };
  return lesson3({id:"bisect",title:"버그가 생긴 커밋 찾기",sub:"반씩 나눠 검사하면 몇 번 만에 범인 커밋을 찾아요.",key:"bisect good bad run 이진 탐색 반씩 찾기 버그 회귀",vars:{nk:0,sz:2},
    goals:[["언제 망가졌는지 모를 때",0],["반씩 나누면 몇 번?",1],["good과 bad 표시하기",2],["범인 커밋 읽기",3],["검사를 맡기기",4],["찾은 뒤 되돌리기",5],["작은 커밋의 힘",6]],
    steps:[
      {n:"어제는 됐는데",k:"개념",h:"어제는 됐는데 오늘은 안 돼요",repo:B16,
       b:`<p>어제까지 주문 합계가 맞았는데 오늘은 틀려요. 그사이 커밋이 15개 쌓였어요. <b>어느 커밋</b>이 망가뜨렸을까요?</p><p>하나씩 거슬러 검사하면 많으면 14번 해야 해요.</p>`,
       r:`망가진 줄 몰랐던 고장을 나중에 발견하는 일은 흔해요. 이럴 때 쓰는 명령이 git bisect예요.`,
       hud:()=>[["커밋","16개",0],["의심되는 커밋","15개",1]], scene:S=>row(S.G,{ends:true})},
      {n:"반씩 나누기",k:"직접 해보기",h:"몇 번 만에 찾을까요?",legend:"반씩 나눌 때 가장 많이 걸리는 횟수를 계산했어요.",
       b:`<p>후보 가운데 커밋 하나를 검사하면, 결과가 어떻든 후보가 <b>반</b>으로 줄어요. 후보 수를 바꿔 보세요.</p>`,
       c:S=>{ const N=NK[S.nk], t=rem(N).length-1; return ctl(range("의심되는 커밋","nk",S.nk,0,4,1,num(N)+"개","16개","100만 개"))+`<p>⌈log₂ ${num(N)}⌉ = <b>${t}번</b>이면 찾아요. 하나씩이면 많으면 ${num(N-1)}번이에요. ${S.nk>2?"후보가 100배 늘어도 검사는 7번쯤만 늘어요.":"막대는 검사할 때마다 남는 후보예요."}</p>`; },
       r:`반씩 찾기의 원리는 ‘알고리즘’ 앱의 ‘빠르게 찾는 법’ 레슨에서 자세히 봐요.`,
       hud:S=>[["반씩 찾기",rem(NK[S.nk]).length-1+"번",1],["하나씩 찾기",num(NK[S.nk]-1)+"번",0]],
       scene:S=>{ const a=rem(NK[S.nk]), B=chart(a.map(v=>v/a[0]),{sp:a.length>12?30:52,w:a.length>12?24:40,d:56,unit:200,id:"hv",lag:30,tone:i=>i===a.length-1?"bad":i?"acc":"sun"}); return {B,L:[above(B[0],num(a[0])+"개",{tone:"sun"}),above(B.at(-1),`${a.length-1}번째 검사 뒤 1개`,{tone:"bad",dy:-40})]}; }},
      {n:"표시하기",k:"직접 해보기",h:"좋음과 나쁨을 알려 줘요",repo:B16,
       b:`<p>시작하고, 지금은 <b>bad</b>, 어제 커밋은 <b>good</b>이라고 알려요. Git이 가운데로 옮겨 주면 검사하고 결과대로 표시해요.</p>`,
       c:S=>{ const R=S.G, B=R.bi, f=B?.found; return hands(S,["git bisect start","git bisect bad",`git bisect good ${at(R,0)}`,"./검사.sh","git bisect good","git bisect bad"],f&&(R.db[f].msg==="합계 정리"?`<b>${B.tests}번 검사로 찾았어요!</b> 후보 15개라 많아야 4번이에요.`:"검사 결과와 다르게 표시해서 엉뚱한 커밋이 나왔어요. ↻로 다시 해 봐요."),!B?"git bisect start부터 눌러요.":B.lo<0||B.hi<0?"bad와 good을 하나씩 알려 줘요.":"<code>./검사.sh</code>로 검사하고, 통과면 good, 실패면 bad예요.",44); },
       hud:S=>[["검사",tested(S.G)+"번",1],["남은 후보",cands(S.G),1]], scene:S=>row(S.G)},
      {n:"범인 읽기",k:"직접 해보기",h:"찾은 커밋을 살펴봐요",repo:()=>{ const R=begun(); sh(R,"git bisect run ./검사.sh"); R.last=null; return R; },
       b:`<p>Git이 범인을 찾았어요. <code>git show</code>로 무엇을 바꿨는지 읽고, <code>bisect reset</code>으로 원래 자리로 돌아가요.</p>`,
       c:S=>{ const R=S.G; return hands(S,[`git show ${at(R,CUL)}`,"git bisect reset","git status"],!R.bi&&used(S,/show/)&&"<b>범인은 ‘합계 정리’예요.</b> 곱하기가 더하기로 바뀌었어요.","bisect 하는 동안은 커밋에 떼어 놓인(detached) 채로 서 있어요."); },
       r:`범인 커밋이 작을수록 원인을 금방 찾아요. 마지막 단계에서 다시 볼게요.`,
       hud:S=>[["범인",`${at(S.G,CUL)} 합계 정리`,1],["서 있는 곳",S.G.bi?"범인 커밋":where(S.G),0]], scene:S=>row(S.G,{diff:true})},
      {n:"맡기기",k:"직접 해보기",h:"검사를 맡겨 저절로 찾아요",repo:begun,
       b:`<p>검사를 프로그램으로 만들어 두면 <code>git bisect run</code>이 검사와 표시를 <b>혼자</b> 되풀이해요.</p>`,
       c:S=>{ const R=S.G; return hands(S,["git bisect run ./검사.sh","git bisect reset"],R.bi?.found&&`<b>${R.bi.tests}번 만에 혼자 찾았어요.</b> 커밋 위의 숫자는 검사한 차례예요.`,"사람이 할 일은 good과 bad를 하나씩 알려 주는 것뿐이에요."); },
       r:`검사가 0으로 끝나면 good, 1~127(125 빼고)이면 bad로 봐요. 125는 ‘검사할 수 없는 커밋’이라 건너뛰어요.`,
       hud:S=>[["검사",tested(S.G)+"번",1],["남은 후보",cands(S.G),0]], scene:S=>row(S.G,{ord:true})},
      {n:"되돌리기",k:"직접 해보기",h:"범인 커밋을 되돌려요",repo:B16,
       b:`<p>이미 올린 커밋이라 지우지 않고 <b>revert</b>로 되돌리는 커밋을 더해요. 그다음 검사로 확인해요.</p>`,
       c:S=>{ const R=S.G; return hands(S,[`git revert ${at(R,CUL)}`,"./검사.sh","git log --oneline"],R.test(R.work)&&"<b>합계가 다시 맞아요.</b> 범인 뒤의 커밋 여섯 개는 그대로 살아 있어요.","범인 번호는 앞 단계에서 찾은 것과 같아요."); },
       r:`고친 뒤에는 이 버그를 잡는 검사를 남겨 두세요. 같은 고장이 다시 생기면 바로 알 수 있어요.`,
       hud:S=>[["커밋",S.G.chain(S.G.head).length+"개",0],["검사",S.G.test(S.G.work)?"통과":"실패",1]], scene:S=>row(S.G,{diff:!S.G.test(S.G.work)})},
      {n:"작은 커밋",k:"직접 해보기",h:"작은 커밋이 찾기를 쉽게 해요",legend:"2,000줄과 커밋 크기는 설명을 위해 만든 예시예요. 검사 횟수는 계산한 값이에요.",
       b:`<p>한 주에 2,000줄을 고쳤어요. 몇 줄씩 나눠 커밋했느냐에 따라 <b>검사 횟수</b>와 찾은 뒤 <b>읽을 줄</b>이 달라져요.</p>`,
       c:S=>{ const z=SZ[S.sz], N=2000/z, t=tests(N); return ctl(range("커밋 하나의 크기","sz",S.sz,0,5,1,num(z)+"줄","20줄","1,000줄"))+`<p>커밋 ${N}개 → 검사 <b>${t}번</b>, 범인 커밋에서 읽을 줄 <b>${num(z)}줄</b>. ${z<=50?"검사가 몇 번 느는 대신, 읽을 게 확 줄어요.":z>=500?"검사는 적지만 범인 안에서 한참 뒤져야 해요.":"커밋을 더 작게도 나눠 보세요."}</p>`; },
       hud:S=>[["검사",tests(2000/SZ[S.sz])+"번",1],["읽을 줄",num(SZ[S.sz])+"줄",1]],
       scene:S=>{ const z=SZ[S.sz], N=2000/z, w=600/N, bad=Math.floor(N*.6), B=seq(N,i=>({id:"sc"+i,x:-300+i*w,y:-30,z:0,w:Math.max(2,w-(N>40?1.5:5)),d:60,h:i===bad?44:22,tone:i===bad?"bad":"",delay:i*4})), m=part("monitor","mon",420,0,{w:110,d:50,h:96,text:`검사 ${tests(N)}번`,fs:17}); return {B:[...B,m],L:[above(B[bad],`범인: ${num(z)}줄`,{id:"lsc",tone:"bad"}),{id:"lall",x:0,y:30,z:0,dy:34,text:`커밋 ${N}개, 모두 2,000줄`,tone:"mute"}]}; }}
    ]});
})();

return [U,RS,SQ,BI];
})();
