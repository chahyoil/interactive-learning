"use strict";
/* ═════════ 2장 갈래와 합치기: 충돌 풀기 · 잠깐 치워 두기 · 커밋 하나만 가져오기 · 버전에 이름 붙이기 ═════════
   keep.js 안의 연습용 저장소는 밖에서 부를 수 없어서, 같은 규칙을 옮겨 오고 stash, cherry-pick, tag, merge --abort, branch --merged를 더했어요.
   파일은 여러 줄일 수 있고, 세 판의 줄 수가 같으면 줄마다 따로 합쳐요. 전역 이름은 레슨 상수 넷뿐이에요. */
const [CONFLICT,STASH,PICK,TAGS]=(()=>{
const NOTE="연습용 작은 저장소예요. 커밋 번호는 앱이 만든 값이에요.";
const fitT=(t,w,size=16)=>{ if(textW(t,size)<=w) return t; while(t&&textW(t+"…",size)>w) t=t.slice(0,-1); return t+"…"; };

/* ───────── 새 부품 ───────── */
// 깃발(태그): 커밋 위에 꽂아요. text 이름, note 설명 쪽지, m 색. 막대는 오른쪽 끝, 천은 왼쪽 아래로 날려요.
ART.git2Flag=(w,d,h,o)=>{ const m=MAT[o.m||"sun"], cz=h-34, X=w-.5, dk=!o.m||o.m==="sun"||o.m==="off"; let s=cube(0,0,0,w,5,h,MAT.steel)+disc(w/2,2.5,h,3.6,"#93a3b6");
  s+=pg([[X,5,cz+30],[X,d,cz+30],[X,d-9,cz+15],[X,d,cz],[X,5,cz]],m[1]);
  if(o.note) s+=line([[X,d-26,cz],[X,d-26,cz-5]],"var(--outline)",1.4)+pg([[X,d-34,cz-5],[X,d-15,cz-5],[X,d-15,cz-27],[X,d-34,cz-27]],"#fff")+line([[X,d-31,cz-12],[X,d-18,cz-12]],"#8a99ad",1.6)+line([[X,d-31,cz-19],[X,d-21,cz-19]],"#8a99ad",1.6);
  return s+word(o.text||"","R",X,5+(d-14)/2,cz+15,o.fs||14,dk?"#23211d":"#fff"); };
SIZE.git2Flag=[5,74,96];
// 세워 둔 종이: 파일 내용을 줄마다 보여 줘요. lines=[[글,"ours|theirs|base|add|cut|hi|mark|"],…], title 머리글, hd 머리 색
ART.git2Page=(w,d,h,o)=>{ const Y=d*.7, L=o.lines||[], n=Math.max(4,L.length), top=24, lh=(h-top-10)/n, fs=Math.min(14,lh*.8), BG={ours:"#c7daf6",theirs:"#fbe3a6",base:"#e0d5f5",add:"#c4e8cd",cut:"#f6cfc8",hi:"#ffd166"};
  let s=cube(0,d*.3,0,w,d*.4,h,MAT[o.m||"white"])+onF(0,h-top,w,top,Y,o.hd||"#35445f")+word(fitT(o.title||"",w-14,13),"F",w/2,Y,h-top/2,13,"#fff");
  L.forEach(([t,k],i)=>{ const z=h-top-5-(i+1)*lh; if(BG[k]) s+=onF(5,z+1,w-10,lh-2,Y,BG[k]); const tt=fitT(t,w-22,fs); s+=word(tt,"F",11+textW(tt,fs)/2,Y,z+lh/2,fs,k==="mark"?"#c2412d":"#1c2940"); });
  return s; };
SIZE.git2Page=[200,14,150];
const lineZ=(p,n,i)=>{ const lh=(p.h-34)/Math.max(4,n); return p.z+p.h-29-(i+1)*lh+lh/2; };

/* ═════════ 연습용 저장소 ═════════ */
class Fail extends Error{}
const fail=m=>{ throw new Fail(m); };
const hex=s=>{ let h=2166136261; for(const c of s){ h^=c.codePointAt(0); h=Math.imul(h,16777619); } h^=h>>>15; h=Math.imul(h,2246822507); h^=h>>>13; h=Math.imul(h,3266489909); h^=h>>>16; return (h>>>0).toString(16).padStart(8,"0").slice(0,7); };
const same=(a,b)=>{ const k=new Set([...Object.keys(a),...Object.keys(b)]); return [...k].every(f=>a[f]===b[f]); };
const names=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x)))].sort();
const isCf=v=>/^<<<<<<< /m.test(v??"");
const marks=(o,t,lo,lt)=>["<<<<<<< "+lo,...(o??"(지움)").split("\n"),"=======",...(t??"(지움)").split("\n"),">>>>>>> "+lt].join("\n");
// 한 파일의 세 판(조상 b, 내 것 o, 네 것 t)을 합쳐요 → [합친 글, 충돌?]. 줄 수가 같으면 줄마다 따로 봐요.
const mix=(b,o,t,lo,lt)=>{ if(o===t) return [o,0]; if(o===b) return [t,0]; if(t===b) return [o,0];
  if(b===undefined||o===undefined||t===undefined) return [marks(o,t,lo,lt),1];
  const B=b.split("\n"), O=o.split("\n"), T=t.split("\n"); if(O.length!==B.length||T.length!==B.length) return [marks(o,t,lo,lt),1];
  let hit=0; const out=B.flatMap((x,i)=>O[i]===T[i]||T[i]===x?[O[i]]:O[i]===x?[T[i]]:(hit=1,["<<<<<<< "+lo,O[i],"=======",T[i],">>>>>>> "+lt])); return [out.join("\n"),hit]; };
const diffs=(p,q)=>names(p,q).filter(f=>p[f]!==q[f]).flatMap(f=>{ const A=(p[f]??"").split("\n"), B=(q[f]??"").split("\n"); if(p[f]!==undefined&&q[f]!==undefined&&A.length===B.length) return A.flatMap((x,i)=>x===B[i]?[]:[`- ${f}: ${x}`,`+ ${f}: ${B[i]}`]); return [...(p[f]!==undefined?A.map(x=>`- ${f}: ${x}`):[]),...(q[f]!==undefined?B.map(x=>`+ ${f}: ${x}`):[])]; }).join("\n");
class Repo{
  constructor(){ this.db={}; this.heads={main:null}; this.tags={}; this.track={}; this.at={b:"main"}; this.index={}; this.work={}; this.ref=[]; this.merging=null; this.seq=null; this.stash=[]; this.remote=null; this.last=null; this.k=0; }
  get head(){ return this.at.b!==undefined?this.heads[this.at.b]:this.at.id; }
  tree(id){ return id?this.db[id].tree:{}; }
  put(msg,tree,parents,o={}){ const n=Object.keys(this.db).length+1, id=hex(n+msg+parents.join()); this.db[id]={id,msg,tree:{...tree},parents,n,...o}; return id; }
  move(id,why){ if(this.at.b!==undefined) this.heads[this.at.b]=id; else this.at={id}; this.ref.unshift({id,why}); }
  past(id){ const s=new Set(), q=[id]; while(q.length){ const x=q.pop(); if(x&&!s.has(x)){ s.add(x); q.push(...this.db[x].parents); } } return s; }
  base(a,b){ const A=this.past(a), c=[...this.past(b)].filter(x=>A.has(x)); return c.find(x=>!c.some(y=>y!==x&&this.past(y).has(x)))||null; }
  reach(){ const s=new Set(); for(const id of [...Object.values(this.heads),...Object.values(this.track),...Object.values(this.tags).map(t=>t.id),this.head]) if(id) for(const x of this.past(id)) s.add(x); return s; }
  find(t){
    const m=/^(.+?)((?:~\d*|\^)*)$/.exec(t)||fail(`‘${t}’을 찾을 수 없어요.`), n=m[1]; let id;
    if(n==="HEAD"||n==="@") id=this.head; else if(n in this.heads) id=this.heads[n]; else if(n in this.tags) id=this.tags[n].id; else if(n in this.track) id=this.track[n];
    else if(/^[0-9a-f]{4,}$/.test(n)){ const c=Object.keys(this.db).filter(x=>x.startsWith(n)); if(c.length===1) id=c[0]; }
    if(!id) fail(`‘${n}’이라는 브랜치나 태그, 커밋이 없어요.`);
    for(const p of m[2].match(/~\d*|\^/g)||[]) for(let k=p==="^"||p==="~"?1:+p.slice(1);k>0;k--) id=this.db[id].parents[0]||fail(`‘${t}’까지 거슬러 올라갈 커밋이 없어요.`);
    return id;
  }
  deco(id){ const t=[...Object.entries(this.heads).filter(e=>e[1]===id).map(e=>e[0]===this.at.b?"HEAD -> "+e[0]:e[0]),...Object.entries(this.track).filter(e=>e[1]===id).map(e=>e[0]),...Object.entries(this.tags).filter(e=>e[1].id===id).map(e=>"tag: "+e[0])]; if(this.at.b===undefined&&this.head===id) t.unshift("HEAD"); return t.length?` (${t.join(", ")})`:""; }
  dirty(){ const h=this.tree(this.head); return names(h,this.index).filter(f=>this.index[f]!==h[f]||this.work[f]!==this.index[f]); }
  untracked(){ return names(this.work).filter(f=>!(f in this.index)&&!(f in this.tree(this.head))); }
  loose(){ return Object.fromEntries(this.untracked().map(f=>[f,this.work[f]])); }
  // 다른 커밋의 파일로 바꾸기. 저장 안 한 변경이 지워질 것 같으면 멈춰요.
  load(id){
    const a=this.tree(this.head), b=this.tree(id), risk=names(a,b,this.index,this.work).filter(f=>a[f]!==b[f]&&(this.index[f]!==a[f]||this.work[f]!==this.index[f])&&!(this.work[f]===b[f]&&this.index[f]===b[f]));
    if(risk.length) fail(`error: Your local changes would be overwritten: ${risk.join(", ")}\n옮기면 고친 것이 덮어써져서 멈췄어요.\n먼저 커밋하거나 git stash로 치워 두세요.`);
    for(const f of names(a,b)) if(a[f]!==b[f]) for(const o of [this.index,this.work]) if(f in b) o[f]=b[f]; else delete o[f];
  }
  clean(what){ const M=this.merging; if(M) fail({merge:"합치는 중이에요. 충돌을 풀고 커밋하거나 git merge --abort로 그만두세요.",pick:"가져오는 중이에요. 풀고 git cherry-pick --continue, 그만두려면 --abort예요.",stash:"서랍에서 꺼내다 난 충돌을 먼저 풀고 git add 하세요."}[M.kind]); if(this.dirty().length) fail(`커밋하지 않은 변경이 있어서 ${what} 수 없어요. 먼저 커밋하거나 git stash로 치워 두세요.`); }
  three(b,o,t,lo,lt){ const tree={}, hit=[]; for(const f of names(b,o,t)){ const [v,h]=mix(b[f],o[f],t[f],lo,lt); if(h) hit.push(f); if(v!==undefined) tree[f]=v; } return {tree,hit}; }
  stuck(kind,r,b,o,t,x={}){ const u=this.loose(); this.index={...r.tree}; this.work={...u,...r.tree}; for(const f of r.hit){ if(f in o) this.index[f]=o[f]; else delete this.index[f]; } this.merging={kind,files:[...r.hit],base:b,ours:o,theirs:t,...x}; }
  merge(id,label){
    this.clean("합칠"); const me=this.head; if(this.past(me).has(id)) return "Already up to date.\n이미 모두 들어 있어요.";
    if(this.past(id).has(me)){ this.load(id); this.move(id,`merge ${label}: Fast-forward`); return `Fast-forward\n${me.slice(0,7)} → ${id.slice(0,7)} (이름표만 앞으로 옮겼어요)`; }
    const b=this.tree(this.base(me,id)), o=this.tree(me), t=this.tree(id), r=this.three(b,o,t,"HEAD",label), auto=names(b,o,t).filter(f=>o[f]!==b[f]&&t[f]!==b[f]&&o[f]!==t[f]&&!r.hit.includes(f)).map(f=>"Auto-merging "+f);
    if(r.hit.length){ this.orig=me; this.stuck("merge",r,b,o,t,{id,msg:`${label} 합치기`}); fail([...auto,`CONFLICT: ${r.hit.join(", ")}`,"양쪽이 같은 곳을 다르게 고쳤어요. 파일을 고친 뒤 git add, git commit 하세요."].join("\n")); }
    const c=this.put(`${label} 합치기`,r.tree,[me,id]); this.load(c); this.move(c,`merge ${label}`); return [...auto,"Merge made by the 'ort' strategy.",`[${c}] 부모가 둘인 커밋이 생겼어요.`].join("\n");
  }
  // 커밋들을 차례로 다시 만들어 붙여요
  pick(list,orig=this.head){
    this.clean("가져올"); const out=[];
    for(let i=0;i<list.length;i++){ const x=list[i], c=this.db[x]; if(c.parents.length>1) fail("합친 커밋은 이 앱에서 가져올 수 없어요.");
      const b=this.tree(c.parents[0]), o=this.tree(this.head), r=this.three(b,o,c.tree,"HEAD",`${x} (${c.msg})`);
      if(r.hit.length){ this.stuck("pick",r,b,o,c.tree,{src:x,msg:c.msg,rest:list.slice(i+1),orig}); fail([...out,`CONFLICT: ${r.hit.join(", ")}`,`‘${c.msg}’을 가져오다 부딪혔어요.`,"고친 뒤 git add, git cherry-pick --continue","그만두려면 git cherry-pick --abort"].join("\n")); }
      if(same(r.tree,o)) fail([...out,`‘${c.msg}’의 고침은 이미 들어 있어서 가져올 게 없어요.`].join("\n"));
      const id=this.put(c.msg,r.tree,[this.head],{from:x}); this.load(id); this.move(id,"cherry-pick: "+c.msg); out.push(`[${this.at.b??"detached"} ${id}] ${c.msg}`); }
    return out.join("\n");
  }
  stashPush(u,msg){
    if(this.merging) fail("충돌을 먼저 풀어야 치울 수 있어요."); if(!this.head) fail("아직 커밋이 없어요.");
    const h=this.tree(this.head), ch=this.dirty(), un=u?this.untracked():[];
    if(!ch.length&&!un.length) fail("No local changes to save\n치워 둘 변경이 없어요.");
    const keep=Object.fromEntries(names(h,this.index).filter(f=>f in this.work).map(f=>[f,this.work[f]])); for(const f of un) keep[f]=this.work[f];
    const e={k:this.k++,base:this.head,index:{...this.index},work:keep,un,files:[...ch,...un],label:msg||`WIP · ${this.db[this.head].msg}`,msg:msg?`On ${this.at.b}: ${msg}`:`WIP on ${this.at.b??"(no branch)"}: ${this.head.slice(0,7)} ${this.db[this.head].msg}`};
    const left=Object.fromEntries(this.untracked().filter(f=>!un.includes(f)).map(f=>[f,this.work[f]]));
    this.stash.unshift(e); this.index={...h}; this.work={...h,...left};
    return `Saved working directory and index state ${e.msg}`;
  }
  stashApply(k,drop){
    const e=this.stash[k]||fail(`stash@{${k}}가 없어요.`); if(this.merging) fail("충돌을 먼저 풀어야 해요.");
    const b=this.tree(e.base), o=this.tree(this.head), tr={...e.work}; e.un.forEach(f=>delete tr[f]);
    const touched=names(b,tr).filter(f=>b[f]!==tr[f]), busy=touched.filter(f=>this.work[f]!==o[f]||this.index[f]!==o[f]);
    if(busy.length) fail(`error: Your local changes to the following files would be overwritten: ${busy.join(", ")}\n고친 것을 먼저 커밋하거나 치워 두세요.`);
    const ex=e.un.filter(f=>f in this.work); if(ex.length) fail(`${ex.join(", ")} already exists, no checkout\n같은 이름의 파일이 이미 있어요.`);
    const r=this.three(b,o,tr,"Updated upstream","Stashed changes");
    for(const f of touched){ if(f in r.tree) this.work[f]=r.tree[f]; else delete this.work[f]; }
    for(const f of e.un) this.work[f]=e.work[f];
    for(const f of names(e.index)) if(!(f in b)&&!(f in o)&&!r.hit.includes(f)&&f in r.tree) this.index[f]=r.tree[f];
    const hit=r.hit.filter(f=>touched.includes(f));
    if(hit.length){ this.merging={kind:"stash",files:hit,base:b,ours:o,theirs:tr}; fail(`CONFLICT (content): ${hit.join(", ")}\nThe stash entry is kept in case you need it again.\n충돌이 나서 서랍 칸은 지우지 않고 남겨 뒀어요.`); }
    if(drop) this.stash.splice(k,1);
    return `치워 둔 변경을 폴더에 꺼냈어요: ${e.files.join(", ")}`+(drop?`\nDropped stash@{${k}}`:"");
  }
}

/* ───────── 명령어 ───────── */
const words=s=>(s.match(/"[^"]*"|'[^']*'|[^\s"']+/g)||[]).map(w=>w.replace(/^(["'])(.*)\1$/,"$2"));
const mk=(R,n,from)=>{ if(!n||!/^[^\s~^:?*[\\@{-][^\s~^:?*[\\]*$/.test(n)) fail("쓸 수 없는 이름이에요."); if(n in R.heads) fail(`‘${n}’ 브랜치가 이미 있어요.`); R.heads[n]=from?R.find(from):R.head||fail("커밋을 하나 만든 뒤에 브랜치를 만들 수 있어요."); };
const rrg=(R,t)=>{ const [x,y]=t.split(".."), X=R.past(R.find(x||"HEAD")); return new Set([...R.past(R.find(y||"HEAD"))].filter(i=>!X.has(i))); };
const CMDS={
  status(R){ const h=R.tree(R.head), M=R.merging, cf=M?.files||[], a=names(h,R.index).filter(f=>h[f]!==R.index[f]&&!cf.includes(f)), b=names(R.index).filter(f=>R.index[f]!==R.work[f]&&!cf.includes(f)), u=R.untracked().filter(f=>!cf.includes(f)), k=(x,f)=>f in x?"":"(지움) ", o=[R.at.b!==undefined?`On branch ${R.at.b}`:`HEAD detached at ${R.head.slice(0,7)}`];
    if(M) o.push({merge:"합치는 중이에요.",pick:"커밋을 가져오는 중이에요.",stash:"서랍에서 꺼내다 충돌이 났어요."}[M.kind]); if(cf.length) o.push("Unmerged paths (풀지 않은 충돌): "+cf.join(", ")); else if(M) o.push(M.kind==="pick"?"충돌을 모두 풀었어요. git cherry-pick --continue 하세요.":"충돌을 모두 풀었어요. 이제 커밋하세요.");
    if(a.length) o.push("커밋할 변경: "+a.map(f=>k(R.index,f)+f).join(", ")); if(b.length) o.push("담지 않은 변경: "+b.map(f=>k(R.work,f)+f).join(", ")); if(u.length) o.push("새 파일(Git이 모름): "+u.join(", ")); if(!a.length&&!b.length&&!u.length&&!M) o.push("nothing to commit, working tree clean"); return o.join("\n"); },
  add(R,a){ if(!a.length) fail("무엇을 담을지 적어 주세요. 예: git add ."); const all=names(R.work,R.index), l=a.includes(".")||a.includes("-A")?all:a; for(const f of l){ if(!all.includes(f)) fail(`‘${f}’ 파일이 없어요.`); if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f]; } if(R.merging){ R.merging.files=R.merging.files.filter(f=>!l.includes(f)); if(R.merging.kind==="stash"&&!R.merging.files.length) R.merging=null; } return ""; },
  commit(R,a){
    const all=/^-a/.test(a[0]||""), k=a.findIndex(x=>/^-a?m$/.test(x)); let msg=k>=0?a[k+1]:undefined;
    if(k>=0&&!msg) fail('메시지를 적어 주세요. 예: git commit -m "메뉴 고침"');
    if(all){ for(const f of names(R.index)) if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f]; if(R.merging){ R.merging.files=[]; if(R.merging.kind==="stash") R.merging=null; } }
    const M=R.merging, br=R.at.b??"detached";
    if(M){ if(M.files.length) fail(`아직 풀지 않은 충돌이 있어요: ${M.files.join(", ")}\n고친 뒤 git add로 알려 주세요.`);
      if(M.kind==="merge"){ const c=R.put(msg||M.msg,R.index,[R.head,M.id]); R.merging=null; R.move(c,"commit (merge)"); return `[${br} ${c}] ${R.db[c].msg}`; }
      const c=R.put(msg||M.msg,R.index,[R.head],{from:M.src}); R.merging=null; R.move(c,"commit (cherry-pick)"); if(M.rest.length) R.seq={rest:M.rest,orig:M.orig}; return `[${br} ${c}] ${R.db[c].msg}`+(M.rest.length?"\n남은 커밋은 git cherry-pick --continue로 이어 가요.":""); }
    if(!msg) fail('이 앱에는 편집기가 없어요. -m 뒤에 메시지를 적어 주세요.\n예: git commit -m "메뉴 고침"');
    if(same(R.index,R.tree(R.head))) fail(R.dirty().length||R.untracked().length?"담아 둔 변경이 없어요. 먼저 git add 하세요.":"nothing to commit, working tree clean\n바뀐 게 없어요.");
    const c=R.put(msg,R.index,R.head?[R.head]:[]); R.move(c,"commit: "+msg); return `[${br} ${c}] ${msg}`; },
  log(R,a){ if(!R.head) fail("아직 커밋이 없어요."); const p=a.filter(x=>!x.startsWith("-")), rg=p.find(x=>x.includes("..")), s=a.includes("--all")?R.reach():rg?rrg(R,rg):R.past(p[0]?R.find(p[0]):R.head);
    R.last=rg?s:null; return [...s].sort((x,y)=>R.db[y].n-R.db[x].n).map(id=>`${id}${R.deco(id)} ${R.db[id].msg}`).join("\n")||"(보여 줄 커밋이 없어요)"; },
  "rev-list"(R,a){ const rg=a.find(x=>!x.startsWith("-"))||fail("범위를 적어 주세요. 예: git rev-list --count v1.0..v1.1"), s=rg.includes("..")?rrg(R,rg):R.past(R.find(rg)); R.last=s; return a.includes("--count")?String(s.size):[...s].join("\n"); },
  show(R,a){ const t=a.find(x=>!x.startsWith("-"))||"HEAD", m=/^:([123]):(.+)$/.exec(t);
    if(m){ const M=R.merging||fail("충돌을 푸는 중에만 쓸 수 있어요."), v=[M.base,M.ours,M.theirs][m[1]-1][m[2]]; if(!(m[2] in M.ours)&&!(m[2] in M.theirs)&&!(m[2] in M.base)) fail(`‘${m[2]}’ 파일이 없어요.`); return v??"(이 판에는 이 파일이 없어요)"; }
    const tg=R.tags[t]?.note!==undefined?`tag ${t}\nTagger: 나\n    ${R.tags[t].note}\n\n`:"", c=R.db[R.find(t)], p=R.tree(c.parents[0]);
    return tg+`commit ${c.id}${R.deco(c.id)}\n부모 ${c.parents.join(", ")||"없음(첫 커밋)"}\n    ${c.msg}\n`+(diffs(p,c.tree)||"(바뀐 파일 없음)"); },
  diff(R,a){ const st=a.includes("--staged")||a.includes("--cached"), x=st?R.tree(R.head):R.index, y=st?R.index:Object.fromEntries(names(R.index).filter(f=>f in R.work).map(f=>[f,R.work[f]])); return diffs(x,y)||"다른 점이 없어요."; },
  branch(R,a){
    if(a[0]==="--merged"||a[0]==="--no-merged"){ const P=R.past(R.find(a[1]||"HEAD")), l=Object.keys(R.heads).filter(b=>R.heads[b]&&P.has(R.heads[b])===(a[0]==="--merged")).sort(); R.last=new Set(l.map(b=>R.heads[b])); return l.map(b=>(b===R.at.b?"* ":"  ")+b).join("\n")||"(해당하는 브랜치가 없어요)"; }
    if(!a.length||a[0]==="-a"||a[0]==="-v"||a[0]==="--list") return Object.keys(R.heads).filter(b=>R.heads[b]).sort().map(b=>(b===R.at.b?"* ":"  ")+b).join("\n");
    if(/^-[dD]$/.test(a[0])){ const b=a[1]; if(!(b in R.heads)) fail(`‘${b??""}’ 브랜치가 없어요.`); if(b===R.at.b) fail("지금 서 있는 브랜치는 지울 수 없어요. 다른 브랜치로 옮긴 뒤 지우세요."); if(a[0]==="-d"&&!R.past(R.head).has(R.heads[b])) fail(`error: The branch '${b}' is not fully merged.\n‘${b}’에 아직 합치지 않은 커밋이 있어요.\n그래도 지우려면 git branch -D ${b}`); delete R.heads[b]; R.last=null; return `Deleted branch ${b}.`; }
    if(a[0].startsWith("-")) fail(`‘${a[0]}’ 옵션은 여기서 쓸 수 없어요.`); mk(R,a[0],a[1]); return ""; },
  switch(R,a){ const c=/^-[cC]$/.test(a[0]||""), d=a[0]==="--detach"; if(!a.length||c&&!a[1]) fail("어디로 옮길지 적어 주세요. 예: git switch main"); if(R.merging) fail("충돌을 푸는 중에는 옮길 수 없어요.");
    if(c){ const s=a[2]?R.find(a[2]):R.head; if(a[1] in R.heads) fail(`‘${a[1]}’ 브랜치가 이미 있어요.`); R.load(s); mk(R,a[1],a[2]); R.at={b:a[1]}; R.ref.unshift({id:s,why:"switch: "+a[1]}); return `Switched to a new branch '${a[1]}'`; }
    if(d){ const id=R.find(a[1]||"HEAD"); R.load(id); R.at={id}; R.ref.unshift({id,why:"switch: "+id}); return `HEAD is now at ${id} ${R.db[id].msg}`; }
    if(a[0] in R.heads){ if(R.at.b===a[0]) return `Already on '${a[0]}'`; const id=R.heads[a[0]]; R.load(id); R.at={b:a[0]}; R.ref.unshift({id,why:"switch: "+a[0]}); return `Switched to branch '${a[0]}'`; }
    if(a[0] in R.tags) fail(`‘${a[0]}’은 태그예요. 거기서 고치려면 갈래를 새로 내요.\n예: git switch -c fix ${a[0]}`);
    fail(`‘${a[0]}’ 브랜치가 없어요. 새로 만들려면 git switch -c ${a[0]}`); },
  checkout(R,a){ if(!a.length) fail("어디로 옮길지 적어 주세요.");
    if(a[0]==="--ours"||a[0]==="--theirs"){ const M=R.merging||fail("충돌을 푸는 중에만 쓸 수 있어요."), side=a[0]==="--ours"?M.ours:M.theirs, l=a.slice(1).filter(x=>x!=="--"); if(!l.length) fail("파일 이름을 적어 주세요. 예: git checkout --ours 메뉴.txt"); for(const f of l){ if(!M.files.includes(f)&&!(f in M.ours)&&!(f in M.theirs)) fail(`‘${f}’ 파일이 없어요.`); if(f in side) R.work[f]=side[f]; else delete R.work[f]; } return `Updated ${l.length} path from the index`; }
    if(a[0]==="-b") return CMDS.switch(R,["-c",...a.slice(1)]); if(a[0]==="--") return CMDS.restore(R,a.slice(1)); if(a[0] in R.heads) return CMDS.switch(R,a); if(a[0] in R.index&&!/^[0-9a-f]{4,}$/.test(a[0])) return CMDS.restore(R,a);
    if(R.merging) fail("충돌을 푸는 중에는 옮길 수 없어요."); return CMDS.switch(R,["--detach",a[0]])+"\n지금은 브랜치 없이 커밋에 서 있어요. 돌아가려면 git switch main"; },
  restore(R,a){ const st=a.includes("--staged"), l=a.filter(x=>x!=="--staged"&&x!=="--"), h=R.tree(R.head); if(!l.length) fail("되돌릴 파일을 적어 주세요. 예: git restore 메뉴.txt"); const from=st?h:R.index, to=st?R.index:R.work, all=l.includes(".")?names(R.index,st?h:{}):l; for(const f of all){ if(!st&&R.merging?.files.includes(f)) fail(`‘${f}’은 아직 풀지 않은 충돌이에요. 고친 뒤 git add 하세요.`); if(!(f in R.index)&&!(f in h)) fail(`‘${f}’은 Git이 아직 모르는 파일이에요.`); if(f in from) to[f]=from[f]; else if(st) delete to[f]; else fail(`‘${f}’은 담아 둔 내용이 없어요.`); } return ""; },
  merge(R,a){ if(a[0]==="--abort"){ if(R.merging?.kind!=="merge") fail("fatal: There is no merge to abort.\n합치는 중이 아니에요."); const u=R.loose(); R.merging=null; R.index={...R.tree(R.head)}; R.work={...u,...R.index}; R.ref.unshift({id:R.head,why:"merge --abort"}); return "합치기 전으로 돌아왔어요."; }
    if(a.some(x=>x.startsWith("-"))) fail("이 연습용 저장소에서는 git merge 브랜치와 --abort만 쓸 수 있어요."); const n=a[0]; if(!n) fail("무엇을 합칠지 적어 주세요. 예: git merge event"); return R.merge(R.find(n),n); },
  "cherry-pick"(R,a){
    if(a[0]==="--abort"){ const o=R.merging?.kind==="pick"?R.merging.orig:R.seq?.orig; if(!o) fail("가져오는 중이 아니에요."); const u=R.loose(); R.merging=null; R.seq=null; R.move(o,"cherry-pick --abort"); R.index={...R.tree(o)}; R.work={...u,...R.index}; return "가져오기 전으로 돌아왔어요."; }
    if(a[0]==="--continue"){ const M=R.merging;
      if(M?.kind==="pick"){ if(M.files.length) fail(`아직 풀지 않은 충돌이 있어요: ${M.files.join(", ")}\n고친 뒤 git add 하세요.`); const c=R.put(M.msg,R.index,[R.head],{from:M.src}); R.merging=null; R.move(c,"cherry-pick --continue"); const out=`[${R.at.b??"detached"} ${c}] ${M.msg}`; if(!M.rest.length) return out; try{ return out+"\n"+R.pick(M.rest,M.orig); }catch(e){ if(e instanceof Fail) fail(out+"\n"+e.message); throw e; } }
      if(R.seq){ const s=R.seq; R.seq=null; return R.pick(s.rest,s.orig); } fail("가져오는 중이 아니에요."); }
    if(a.some(x=>x.startsWith("-"))) fail("이 연습용 저장소에서는 --abort와 --continue만 쓸 수 있어요."); if(!a.length) fail("가져올 커밋을 적어 주세요. 예: git cherry-pick 1a2b3c4");
    const list=a.flatMap(t=>t.includes("..")?[...rrg(R,t)].sort((x,y)=>R.db[x].n-R.db[y].n):[R.find(t)]); return R.pick(list); },
  stash(R,a){ const sub=a[0]&&!a[0].startsWith("-")?a[0]:"push", rest=sub===a[0]?a.slice(1):a, at=x=>{ if(x===undefined) return 0; const m=/^(?:stash@\{(\d+)\}|(\d+))$/.exec(x)||fail(`‘${x}’는 서랍 칸 이름이 아니에요. 예: stash@{1}`); return +(m[1]??m[2]); };
    if(sub==="push"||sub==="save"){ const k=rest.indexOf("-m"); if(k>=0&&!rest[k+1]) fail('이름을 적어 주세요. 예: git stash push -m "메뉴 고치던 것"'); return R.stashPush(rest.includes("-u")||rest.includes("--include-untracked"),k>=0?rest[k+1]:undefined); }
    if(sub==="list") return R.stash.map((e,i)=>`stash@{${i}}: ${e.msg}`).join("\n")||"(서랍이 비어 있어요)";
    if(sub==="pop"||sub==="apply") return R.stashApply(at(rest[0]),sub==="pop");
    if(sub==="drop"){ const i=at(rest[0]); if(!R.stash[i]) fail(`stash@{${i}}가 없어요.`); R.stash.splice(i,1); return `Dropped stash@{${i}}`; }
    if(sub==="show"){ const e=R.stash[at(rest[0])]||fail("서랍이 비어 있어요."); return e.files.join("\n"); }
    if(sub==="clear"){ R.stash=[]; return ""; }
    fail(`git stash ${sub}는 여기서 쓸 수 없어요. push, list, pop, apply, drop을 써 보세요.`); },
  tag(R,a){ if(!a.length||a[0]==="-l"||a[0]==="--list"||a[0]==="-n") return Object.keys(R.tags).sort().map(n=>a[0]==="-n"?`${n}  ${R.tags[n].note??R.db[R.tags[n].id].msg}`:n).join("\n")||"(태그가 없어요)";
    if(a[0]==="-d"){ const n=a[1]; if(!(n in R.tags)) fail(`error: tag '${n??""}' not found.`); delete R.tags[n]; return `Deleted tag '${n}'`; }
    const k=a.indexOf("-m"), note=k>=0?a[k+1]:undefined, p=a.filter((x,i)=>!x.startsWith("-")&&!(k>=0&&i===k+1)), force=a.includes("-f");
    if(k>=0&&!note) fail('설명을 적어 주세요. 예: git tag -a v1.0 -m "첫 출시"'); if(a.includes("-a")&&k<0) fail('이 앱에는 편집기가 없어요. -m 뒤에 설명을 적어 주세요.\n예: git tag -a v1.0 -m "첫 출시"');
    const n=p[0]||fail("태그 이름을 적어 주세요. 예: git tag v1.0"); if(!/^[^\s~^:?*[\\@{-][^\s~^:?*[\\]*$/.test(n)) fail("쓸 수 없는 태그 이름이에요."); if(n in R.heads) fail(`‘${n}’은 이미 브랜치 이름이에요.`);
    const old=R.tags[n]; if(old&&!force) fail(`fatal: tag '${n}' already exists`); const id=p[1]?R.find(p[1]):R.head||fail("커밋이 없어요.");
    R.tags[n]={id,...(note!==undefined?{note}:{})}; return old?`Updated tag '${n}' (was ${old.id.slice(0,7)})`:""; },
  push(R,a){ const o=R.remote||fail("연결된 원격 저장소가 없어요."), p=a.filter(x=>!x.startsWith("-")); if(p[0]&&p[0]!=="origin") fail(`‘${p[0]}’이라는 원격 저장소가 없어요. 여기서는 origin이에요.`); if(a.some(x=>/^(-f|--force)$/.test(x))) fail("연습장에서도 억지로 올리기는 막아 뒀어요.");
    if(a.includes("--tags")){ const l=Object.keys(R.tags).filter(n=>!o.tags[n]); for(const n of l) o.tags[n]={...R.tags[n]}; return l.map(n=>` * [new tag]  ${n} -> ${n}`).join("\n")||"Everything up-to-date"; }
    const n=p[1]||R.at.b||fail("브랜치 위에 서 있을 때만 올릴 수 있어요.");
    if(n in R.tags&&!(n in R.heads)){ if(o.tags[n]) return "Everything up-to-date"; o.tags[n]={...R.tags[n]}; return ` * [new tag]  ${n} -> ${n}`; }
    const id=R.heads[n]||fail(`‘${n}’ 브랜치나 태그가 없어요.`), now=o.heads[n]; if(now===id) return "Everything up-to-date"; if(now&&!R.past(id).has(now)) fail("! [rejected] (fetch first)\n원격에 내게 없는 커밋이 있어요."); o.heads[n]=id; R.track["origin/"+n]=id; return `   ${(now||"").slice(0,7)}..${id.slice(0,7)}  ${n} -> ${n}`; }
};
const LIST="git status · add · commit · log · show · diff · restore\ngit branch · switch · checkout · merge\ngit stash · cherry-pick · tag · push · rev-list\nls · cat 파일 · rm 파일 · echo 내용 > 파일";
function sh(R,line){ // → [{c,t}]
  const w=words(line.trim()), out=t=>t?[{c:"out",t}]:[]; if(!w.length) return [];
  try{
    const e=/^echo\s+(.*?)\s*>(>?)\s*(\S+)$/.exec(line.trim());
    if(e){ if(e[2]) fail("여기서는 > 하나로 파일을 새로 써요."); R.work[e[3]]=words(e[1]).join(" "); return []; }
    if(w[0]==="ls") return out(names(R.work).join("  ")||"(빈 폴더)");
    if(w[0]==="cat") return out(R.work[w[1]]??fail(`‘${w[1]??""}’ 파일이 없어요.`));
    if(w[0]==="rm"){ if(!(w[1] in R.work)) fail(`‘${w[1]??""}’ 파일이 없어요.`); delete R.work[w[1]]; return []; }
    if(w[0]==="echo") return out(w.slice(1).join(" ")); if(w[0]==="clear") return null; if(/^(help|도움말)$/.test(w[0])) return [{c:"note",t:LIST}];
    if(w[0]!=="git") fail(`‘${w[0]}’는 여기서 쓸 수 없어요. ‘도움말’을 쳐 보세요.`); if(!w[1]||w[1]==="help"||w[1]==="--help") return [{c:"note",t:LIST}];
    if(!Object.hasOwn(CMDS,w[1])) fail(`git: '${w[1]}' is not a git command.\n철자를 확인하거나 ‘도움말’을 쳐 보세요.`);
    return out(CMDS[w[1]](R,w.slice(2)));
  }catch(x){ if(!(x instanceof Fail)) throw x; return [{c:"err",t:x.message}]; }
}
const W=(f,v)=>R=>{ R.work[f]=v; };
const build=(...cmds)=>{ const R=new Repo(); for(const c of cmds){ if(typeof c==="function"){ c(R); continue; } for(const l of sh(R,c)) if(l.c==="err") throw new Error(c+": "+l.t); } return R; };
const by=(R,msg,copy=false)=>Object.values(R.db).filter(c=>c.msg===msg&&!!c.from===copy).sort((a,b)=>b.n-a.n)[0]?.id;

/* ───────── 그림 ───────── */
function place(R,heads,show){
  const col={}, lane={}, used=new Set(), depth=id=>col[id]??=Math.max(-1,...R.db[id].parents.map(depth))+1;
  const tips=[...heads,...[...show].sort((a,b)=>R.db[b].n-R.db[a].n)];
  for(const t of tips){ const run=[]; let x=t; while(x&&show.has(x)&&lane[x]===undefined){ run.push(x); x=R.db[x].parents[0]; } if(!run.length) continue; let l=t===heads[0]?0:x?lane[x]:0; const free=k=>run.every(i=>!used.has(depth(i)+","+k)); while(!free(l)) l++; for(const i of run){ lane[i]=l; used.add(depth(i)+","+l); } }
  return id=>[depth(id),lane[id]];
}
const flag=(b,n,i,o={})=>{ const [w,d]=SIZE.git2Flag; return part("git2Flag",(o.pre||"")+"tg_"+n,b.x+34+i*14+w/2,b.y-50+d/2,{z:b.z,text:n,note:o.note?1:0,m:o.m||(o.note?"acc":"sun"),h:96-i*22}); };
// 커밋 그래프: mark 칠할 커밋, dup 가져온 커밋과 원래 커밋을 점선으로
function graph(R,{pre="",y=0,x=0,repo=R,ghost=true,gap=132,span=0,mark=null,dup=false}={}){
  const own=repo===R, tg=repo.tags||{}, heads=[repo.heads.main,...Object.entries(repo.heads).filter(e=>e[0]!=="main").map(e=>e[1]),...Object.values(repo.track||{}),...Object.values(tg).map(t=>t.id),own?R.head:null].filter(Boolean), live=new Set(); for(const h of heads) for(const i of R.past(h)) live.add(i);
  const show=new Set(live); if(own&&ghost) for(const r of R.ref) for(const i of R.past(r.id)) show.add(i);
  const at=place(R,heads,show), B=[], L=[], W=[], cols=Math.max(span,...[...show].map(i=>at(i)[0])), x0=x-(cols*gap+104)/2;
  for(const id of show){ const c=R.db[id], [a,b]=at(id); B.push({id:pre+id,x:x0+a*gap,y:y+b*130,z:0,w:104,d:64,h:26,top:c.parents.length>1&&textW(c.msg,16)>94?"합치기":fitT(c.msg,94),ts:16,face:id.slice(0,4),fs:16,tone:!live.has(id)?"ghost":mark?.has(id)?"acc":own&&id===R.head?"sun":c.parents.length>1&&!mark?"acc":""}); c.parents.forEach((p,k)=>{ if(show.has(p)) W.push({from:pre+id,to:pre+p,tone:!live.has(id)?"mute":k?"acc":"solid",arrow:1}); }); }
  if(dup) for(const id of show){ const f=R.db[id].from; if(f&&show.has(f)) W.push({from:pre+id,to:pre+f,z:13}); }
  const tag={}; for(const [n,id] of [...Object.entries(repo.heads),...Object.entries(repo.track||{})]) if(id) (tag[id]??=[]).push(n);
  if(own&&R.at.b===undefined) (tag[R.head]??=[]).unshift("HEAD");
  for(const [id,ns] of Object.entries(tag)){ const b=B.find(v=>v.id===pre+id), back=at(id)[1]===0, cur=n=>own&&(n===R.at.b||n==="HEAD"); ns.sort((p,q)=>cur(q)-cur(p));
    ns.forEach((n,i)=>L.push({id:pre+"ref_"+n,x:b.x+52+(back?32+i*8:-35),y:b.y+32+(back?-32-i*8:35),z:26,dy:back?-50-i*44:75+i*44,text:cur(n)&&n!=="HEAD"?"HEAD → "+n:n,tone:cur(n)?"sun":n.startsWith("origin/")?"mute":""})); }
  const cnt={}; for(const [n,t] of Object.entries(tg)){ const b=B.find(v=>v.id===pre+t.id); if(!b) continue; cnt[t.id]=(cnt[t.id]??-1)+1; B.push(flag(b,n,cnt[t.id],{note:t.note!==undefined,pre})); }
  return {B,L,W};
}
const join=(...s)=>({B:s.flatMap(x=>x.B||[]),L:s.flatMap(x=>x.L||[]),W:s.flatMap(x=>x.W||[]),V:s.flatMap(x=>x.V||[])});
// 세 자리 선반: 작업 폴더 → 담는 곳 → 마지막 커밋
const short=(v,ref)=>{ if(isCf(v)) return "충돌!"; const a=v.split("\n"), b=(ref??"").split("\n"), k=a.findIndex((x,i)=>x!==b[i]); return a[k<0?0:k]+(a.length>1?" …":""); };
function shelves(R,{x=-300,sp=160,y=0}={}){
  const h=R.tree(R.head), fs=names(h,R.index,R.work).slice(0,4), cf=R.merging?.files||[], Z=[["작업 폴더",R.work,R.index],["담는 곳",R.index,h],["마지막 커밋",h,h]], B=[], L=[];
  Z.forEach(([t,o,ref],i)=>{ const cx=x+i*sp, p=part("pad","zone"+i,cx,y,{w:156,d:236,h:8}); B.push(p); L.push(under(p,t,{tone:i===2?"":"mute",dy:118}));
    fs.forEach((f,j)=>{ if(!(f in o)) return; const bad=isCf(o[f])||i===1&&cf.includes(f), nw=i===0&&!(f in R.index)&&!(f in h); B.push({id:`f${i}_${f}`,x:cx-71,y:y-108+j*54,z:8,w:142,d:44,h:14,top:fitT(`${f.split(".")[0]}: ${bad?"충돌!":nw?"새 파일":short(o[f],ref[f])}`,130,15),ts:15,tone:bad?"bad":nw?"acc":i<2&&o[f]!==ref[f]?"sun":"",delay:j*40}); }); });
  return {B,L};
}
// 서랍(stash): 칸이 위로 쌓여요. 맨 위가 stash@{0}
function drawer(R,{x=270,y=-70,pre="",big}={}){
  const n=R.stash.length, w=big?150:120, c=part("drawers","cab",x,y,{w,d:big?110:92,h:big?120:104,r:3,c:1,open:n?0:-1}), top=c.h, B=[c];
  R.stash.forEach((e,i)=>B.push(part("pack","sp"+e.k,x,y,{z:top+(n-1-i)*32,w:w-16,d:big?80:66,h:28,m:e.un.length?"violet":i?"card":"sun",text:`stash@{${i}}`,fs:14})));
  return {B,L:[under(c,n?`서랍 ${n}칸`:"서랍 (비었어요)",{tone:n?"sun":"mute",dy:(w+(big?110:92))/4+22})],V:[[x,y,top+n*32+20]]};
}
const tint=v=>{ let k=""; return (v??"").split("\n").map(t=>{ if(/^<<<<<<< /.test(t)){ k="ours"; return [t,"mark"]; } if(t==="======="){ k="theirs"; return [t,"mark"]; } if(/^>>>>>>> /.test(t)){ k=""; return [t,"mark"]; } return [t,k]; }); };
const vs=(v,ref,tone)=>{ const r=(ref??"").split("\n"); return (v??"").split("\n").map((t,i)=>[t,ref!==undefined&&t!==r[i]?tone:""]); };
const page=(id,cx,cy,title,lines,o={})=>part("git2Page",id,cx,cy,{title,lines,...o});

/* ───────── 레슨에서 함께 쓰는 것 ───────── */
const hands=(S,list,done,hint,name="run")=>`<style>.term .log{max-height:46px}#body code{white-space:nowrap}</style>${term(S.log,name)}<div class="picks code">${list.map(t=>`<button type="button" data-run="${name}" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div><p class="${done?"ok-msg":""}" style="margin-top:10px">${done||hint}</p>`;
const run=(S,v)=>{ if(!v.trim()) return; const o=sh(S.R,v); if(o===null){ S.log=[]; return; } S.log.push({c:"cmd",t:v},...o); if(S.log.length>60) S.log=S.log.slice(-60); S.hist.push(v); };
const used=(S,re)=>S.hist.some(c=>re.test(c));
const where=R=>R.at.b!==undefined?R.at.b:"커밋 "+(R.head||"").slice(0,4);
const stat=R=>{ const h=R.tree(R.head), a=names(h,R.index).filter(f=>h[f]!==R.index[f]).length, b=names(R.index,R.work).filter(f=>R.index[f]!==R.work[f]).length; return [["서 있는 곳",where(R),0],["안 담은 변경",b+"개",b],["담아 둔 변경",a+"개",a]]; };
const simple=R=>[["서 있는 곳",where(R),1],["커밋",R.reach().size+"개",0]];
const lesson=o=>({legend:NOTE,...o,init:()=>({step:0,R:new Repo(),log:[],hist:[],...(o.vars||{})}),
  enter:S=>{ S.log=[]; S.hist=[]; Object.assign(S,o.vars||{}); S.R=(o.steps[S.step].repo||(()=>new Repo()))(S); },
  changed:(S,k)=>o.steps[S.step].changed?.(S,k), hud:S=>(o.steps[S.step].hud||(S=>simple(S.R)))(S), acts:{run,...(o.acts||{})}});

/* 가게 이야기: 메뉴판(4줄), 여는 시간, 홈 화면 */
const MENU=(...ch)=>{ const l=["김밥 3000","라면 4000","우동 5000","어묵 2000"]; for(const [i,t] of ch) l[i]=t; return l.join("\n"); };
const M0=MENU(), B0=[W("메뉴.txt",M0),'echo 10시 > 시간.txt','echo 어서 오세오 > 홈.html','git add .','git commit -m "가게 시작"'];

/* ═════════ 브랜치와 합치기 (기존 레슨에 이어 붙이기) ═════════ */
{ const BASE=['echo 김밥 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"','echo 김밥,라면 > 메뉴.txt','git commit -am "라면 추가"'];
  const R7=()=>build(...BASE,'git switch -c event','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','echo 포스터 > 광고.txt','git add .','git commit -m "포스터"','git switch main','echo 9시 > 시간.txt','git commit -am "일찍 열기"');
  const R8=()=>build(...BASE,'git switch -c event','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','git switch main','git merge event','git switch -c poster','echo 포스터 > 광고.txt','git add .','git commit -m "포스터"','git switch main');
  const gap=R=>{ const a=rrg(R,"main..event").size, b=rrg(R,"event..main").size; return [a,b]; };
  const ls=(R,m)=>{ const P=R.past(R.head), l=Object.keys(R.heads).filter(b=>R.heads[b]&&P.has(R.heads[b])===m&&b!==R.at.b).sort(); return l.join(", ")||"없음"; };
  more(KEEP["branch"],{acts:{run2:run},goals:[["합치기 전에 차이 세기",0],["이미 합친 갈래 찾기",1]],steps:[
    {n:"몇 개 차이",k:"직접 해보기",h:"합치기 전에 차이를 세어 봐요",repo:R7,
     b:`<p><code>git branch</code>의 별표(*)가 지금 서 있는 갈래예요. <code>main..event</code>는 ‘event에는 있고 main에는 없는’ 커밋이에요.</p>`,
     c:S=>{ const [a,b]=gap(S.R); return hands(S,["git branch","git log --oneline main..event","git log --oneline event..main"],used(S,/main\.\.event/)&&used(S,/event\.\.main/)&&`<b>event에만 ${a}개, main에만 ${b}개</b>예요. 양쪽 다 있으니 합치면 합치기 커밋이 생겨요.`,"두 방향을 모두 세어 보세요. 결과로 나온 커밋이 칠해져요.","run2"); },
     r:`<code>git rev-list --count main..event</code>는 목록 대신 개수만 알려 줘요.`,
     hud:S=>{ const [a,b]=gap(S.R); return [["event에만",a+"개",1],["main에만",b+"개",1]]; },
     scene:S=>graph(S.R,{mark:S.R.last,y:-60})},
    {n:"합친 갈래",k:"직접 해보기",h:"지워도 되는 갈래를 찾아요",repo:R8,
     b:`<p>갈래가 쌓이면 무엇을 지울지 헷갈려요. <code>--merged</code>는 지금 갈래에 <b>이미 다 들어온</b> 갈래, <code>--no-merged</code>는 아직 안 들어온 갈래예요.</p>`,
     c:S=>hands(S,["git branch --merged","git branch --no-merged","git branch -d event","git branch -d poster"],!S.R.heads.event&&S.R.heads.poster&&"<b>합친 event만 지웠어요.</b> poster는 -d가 막아 줘서 남았어요.","목록에 나온 갈래의 끝 커밋이 칠해져요.","run2"),
     hud:S=>[["합친 갈래",ls(S.R,true),0],["안 합친 갈래",ls(S.R,false),1]],
     scene:S=>graph(S.R,{mark:S.R.last,y:-60})}
  ]});
}

/* ═════════ 충돌 풀기 ═════════ */
const conflict=(()=>{
  const C0=[...B0,'git switch -c event',W("메뉴.txt",MENU([1,"라면 3500"])),'git commit -am "행사 할인"','git switch main',W("메뉴.txt",MENU([1,"라면 4500"])),'git commit -am "라면 값 올림"'];
  const clash=()=>{ const R=build(...C0); sh(R,"git merge event"); return R; };
  const clash2=()=>{ const R=build(...B0,'git switch -c event',W("메뉴.txt",MENU([1,"라면 3500"])),'echo 행사 중! 라면 3500 > 홈.html','git commit -am "행사 할인"','git switch main',W("메뉴.txt",MENU([1,"라면 4500"])),'echo 어서 오세요! 9시 오픈 > 홈.html','git commit -am "값 올리고 일찍 열기"'); sh(R,"git merge event"); return R; };
  const LN=["&lt;&lt;&lt;&lt;&lt;&lt;&lt;","라면 4500","=======","라면 3500","&gt;&gt;&gt;&gt;&gt;&gt;&gt;"], LH=["여기부터 내 것","main이 고친 줄","칸막이","event가 고친 줄","여기까지 네 것"];
  const LX=["<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code>부터 충돌이에요. HEAD는 지금 서 있는 main, 곧 <b>내 것</b>이에요.","main에서 고친 줄이에요. 라면 값을 <b>4,500원</b>으로 올렸어요.","<code>=======</code>는 칸막이예요. 위는 내 것, 아래는 <b>합치려는 쪽</b>이에요.","event에서 고친 줄이에요. 행사로 <b>3,500원</b>에 팔기로 했어요.","<code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; event</code>에서 충돌이 끝나요. 합치려는 갈래 이름이 붙어요."];
  const HOW=[["내 것",MENU([1,"라면 4500"]),"main 것만 남겨요. 행사 할인은 사라져요."],["네 것",MENU([1,"라면 3500"]),"event 것만 남겨요. 값을 올린 고침이 사라져요."],["둘 다","김밥 3000\n라면 4500\n행사 라면 3500\n우동 5000\n어묵 2000","두 줄을 모두 남겨요. 메뉴판에 라면이 두 번 나와요."],["새로 쓰기",MENU([1,"라면 4500 (행사 날 3500)"]),"두 사람의 뜻을 살려 한 줄로 새로 썼어요."]];
  const CS=[["서로 떨어진 줄",[0,"김밥 2500"],[3,"어묵 2500"],"김밥 할인","어묵 값 올림"],["같은 줄을 다르게",[1,"라면 3500"],[1,"라면 4500"],"행사 할인","라면 값 올림"],["같은 줄을 똑같이",[1,"라면 4500"],[1,"라면 4500"],"라면 값 올림","라면 값 올림"]];
  const caseRepo=k=>{ const [,e,m,em,mm]=CS[k]; return build(...B0,'git switch -c event',W("메뉴.txt",MENU(e)),`git commit -am "${em}"`,'git switch main',W("메뉴.txt",MENU(m)),`git commit -am "${mm}"`); };
  const bits=n=>[0,1,2].filter(i=>n>>i&1).length;
  // 둘이 200줄짜리 파일들을 날마다 서로 다른 2줄씩 고쳐요. d일 동안 따로 일하면 같은 줄을 고칠 확률
  const odds=memo(d=>{ const r=rng(11), N=200, T=4000, two=s=>{ const a=Math.floor(r()*N); let b=Math.floor(r()*(N-1)); if(b>=a) b++; s.add(a); s.add(b); }; let hit=0; for(let t=0;t<T;t++){ const A=new Set(), B=new Set(); for(let k=0;k<d;k++){ two(A); two(B); } for(const x of B) if(A.has(x)){ hit++; break; } } return hit/T; });
  return lesson({id:"conflict",title:"충돌 풀기",sub:"두 갈래가 같은 줄을 고치면 Git이 물어봐요. 표시를 읽고 풀어 봐요.",key:"merge conflict 충돌 표시 ours theirs 공통 조상 diff3 merge --abort",
    vars:{ln:0,how:-1,done:0,cs:0,guess:-1,went:0,got:0,days:3},
    acts:{save:S=>{ if(S.how<0) return; S.R.work["메뉴.txt"]=HOW[S.how][1]; sh(S.R,"git add 메뉴.txt"); sh(S.R,"git commit"); S.done=1; },
      go:S=>{ if(S.went||S.guess<0) return; S.went=1; sh(S.R,"git merge event"); if(S.guess===(S.R.merging?0:1)) S.got|=1<<S.cs; }},
    goals:[["충돌 표시 읽기",0],["푸는 네 가지 길",1],["충돌이 나는 때",2],["세 판 견주기",3],["여러 파일 풀기",4],["그만두고 돌아가기",5],["충돌을 줄이는 습관",6]],
    steps:[
      {n:"표시 읽기",k:"직접 해보기",h:"충돌 난 파일을 읽어 봐요",repo:clash,
       b:`<p>main은 라면 값을 올렸고, event는 행사로 내렸어요. 같은 줄이 부딪히자 Git이 파일에 <b>충돌 표시</b>를 넣었어요.</p>`,
       c:S=>ctl(picks("어느 줄을 볼까요?","ln",LN,S.ln))+`<p>${LX[S.ln]}</p>`,
       r:`아무도 안 고친 김밥, 우동, 어묵 줄은 그대로예요. 표시는 부딪힌 줄 둘레에만 생겨요.`,
       hud:S=>[["지금 보는 줄",LH[S.ln],1],["부딪힌 곳","1군데",0]],
       scene:S=>{ const ls=tint(S.R.work["메뉴.txt"]).map((l,i)=>i===S.ln+1?[l[0],"hi"]:l), p=page("pg",-60,0,"메뉴.txt",ls,{w:220,h:180}); return {B:[p],L:[{id:"pt",x:p.x+p.w+70,y:p.y+p.d*.7,z:lineZ(p,ls.length,S.ln+1),dy:0,text:LH[S.ln],tone:"sun"},above(p,"충돌 난 파일",{tone:"bad"})],V:[[p.x+p.w+150,p.y,lineZ(p,ls.length,S.ln+1)]]}; }},
      {n:"푸는 법",k:"직접 해보기",h:"내 것, 네 것, 둘 다, 새로 쓰기",repo:clash,
       b:`<p>표시 세 줄을 지우고 파일을 <b>원하는 모습</b>으로 고치면 돼요. 한쪽만 고르거나, 둘 다 살리거나, 새로 쓸 수 있어요.</p>`,
       c:S=>ctl(picks("어떻게 고칠까요?","how",HOW.map(h=>h[0]),S.how)+(S.how>=0&&!S.done?GAP+act("save","git add 하고 git commit"):""))+`<p>${S.how<0?"하나를 골라 보세요.":S.done?"<b>충돌이 풀렸어요.</b> 부모가 둘인 합치기 커밋이 생겼어요.":HOW[S.how][2]}</p>`,
       r:`한쪽을 통째로 고를 때는 <code>git checkout --ours 파일</code>이나 <code>--theirs 파일</code>도 써요.`,
       changed:(S,k)=>{ if(k==="how"){ S.done=0; S.R=clash(); } },
       hud:S=>[["고른 방법",S.how<0?"아직":HOW[S.how][0],1],["합치기",S.done?"끝났어요":"하는 중",0]],
       scene:S=>{ const a=page("pg",-150,0,"충돌 난 메뉴.txt",tint(S.R.merging?S.R.work["메뉴.txt"]:clash().work["메뉴.txt"]),{w:200,h:180}), b=page("res",150,0,S.done?"커밋한 메뉴.txt":"고친 메뉴.txt",S.how<0?[]:vs(HOW[S.how][1],M0,"add"),{w:200,h:180,hd:S.done?"#3b8152":undefined}); return {B:[a,b],L:[above(a,"고치기 전",{tone:"bad"}),above(b,S.how<0?"고른 모습":S.done?"합치기 커밋 완료":HOW[S.how][0],{tone:S.done?"ok":"sun"})],W:[{...link(a,b),arrow:1}]}; }},
      {n:"충돌 날까",k:"직접 해보기",h:"늘 충돌이 나지는 않아요",repo:()=>caseRepo(0),
       b:`<p>Git은 <b>줄마다</b> 견줘요. 두 갈래가 고친 곳을 보고, 충돌이 날지 먼저 맞혀 보세요.</p>`,
       c:S=>ctl(picks("두 갈래가 고친 곳","cs",CS.map(c=>c[0]),S.cs)+picks("충돌이 날까요?","guess",["날 거예요","안 날 거예요"],S.guess)+(S.guess>=0&&!S.went?GAP+act("go","git merge event"):""))+`<p>${!S.went?(S.guess<0?"먼저 맞혀 보세요.":"합쳐서 확인해 보세요."):(S.guess===(S.R.merging?0:1)?"<b>맞혔어요!</b> ":"<b>아쉬워요.</b> ")+["고친 줄이 서로 떨어져 있어서 Git이 둘 다 넣었어요.","같은 줄을 다르게 고쳐서 Git이 골라 달라고 해요.","같은 줄이지만 똑같이 고쳐서 부딪힐 게 없어요."][S.cs]}</p>`,
       r:`줄이 달라도 바로 붙어 있는 줄을 함께 고치면 충돌로 보기도 해요.`,
       changed:(S,k)=>{ if(k==="cs"){ S.R=caseRepo(S.cs); S.guess=-1; S.went=0; } },
       hud:S=>[["맞힌 경우",`${bits(S.got)} / 3`,1],["결과",!S.went?"아직":S.R.merging?"충돌":"저절로 합쳐짐",0]],
       scene:S=>{ const g=graph(S.R,{y:-170,x:-40}), [,e,m]=CS[S.cs], P=[]; if(!S.went){ P.push(page("pm",-150,160,"main의 메뉴.txt",vs(MENU(m),M0,"ours"),{h:120}),page("pe",150,160,"event의 메뉴.txt",vs(MENU(e),M0,"theirs"),{h:120})); } else { const v=S.R.work["메뉴.txt"]; P.push(page("pr",0,160,S.R.merging?"충돌 난 메뉴.txt":"합친 메뉴.txt",S.R.merging?tint(v):vs(v,M0,"add"),{w:220,h:S.R.merging?180:120})); }
         return join(g,{B:P}); }},
      {n:"세 판",k:"직접 해보기",h:"공통 조상까지 세 판을 견줘요",repo:clash,
       b:`<p>Git은 <b>공통 조상</b>(갈라진 곳), 내 것, 네 것 세 판을 견줘요. 조상과 비교하면 누가 무엇을 바꿨는지 보여요.</p>`,
       c:S=>hands(S,["git show :1:메뉴.txt","git show :2:메뉴.txt","git show :3:메뉴.txt"],[1,2,3].every(i=>used(S,new RegExp(`:${i}:`)))&&"<b>세 판을 다 봤어요.</b> 조상은 4,000원, main은 올리고 event는 내렸어요. 둘 다 고친 거예요.","1은 공통 조상, 2는 내 것, 3은 네 것이에요."),
       r:`<code>git config merge.conflictStyle diff3</code>를 해 두면 충돌 표시 안에 조상 판도 함께 보여요.`,
       hud:S=>[["본 판",[1,2,3].filter(i=>used(S,new RegExp(`:${i}:`))).length+" / 3",1],["조상의 라면","4,000원",0]],
       scene:S=>{ const M=S.R.merging, T=[["1 공통 조상",M.base,""],["2 내 것 · main",M.ours,"ours"],["3 네 것 · event",M.theirs,"theirs"]], B=T.map(([t,v,k],i)=>page("st"+i,(i-1)*230,0,t.slice(2),used(S,new RegExp(`:${i+1}:`))?vs(v["메뉴.txt"],i?M.base["메뉴.txt"]:undefined,k):[["아직 안 봤어요",""]],{w:190,h:130,m:used(S,new RegExp(`:${i+1}:`))?"white":"off"})); return {B,L:B.map((b,i)=>above(b,T[i][0],{tone:used(S,new RegExp(`:${i+1}:`))?"sun":"mute"}))}; }},
      {n:"여러 파일",k:"직접 해보기",h:"하나씩 풀고 하나씩 담아요",repo:clash2,
       b:`<p>한 파일씩 풀어 <code>git add</code>로 담고 커밋해요.</p>`,
       c:S=>hands(S,["git status","git checkout --theirs 메뉴.txt","git add 메뉴.txt","git checkout --ours 홈.html","git add 홈.html","git commit"],!S.R.merging&&S.R.db[S.R.head].parents.length>1&&!names(S.R.tree(S.R.head)).some(f=>isCf(S.R.tree(S.R.head)[f]))&&"<b>두 파일을 모두 풀고 합쳤어요.</b>",S.R.merging?`남은 충돌: ${S.R.merging.files.join(", ")||"없음, 이제 커밋해요"}`:"충돌 표시째로 커밋됐어요. 다시 해 보려면 ↻를 눌러요."),
       r:`‘Unmerged paths’는 아직 안 푼 파일 목록이에요.`,
       hud:S=>[["안 푼 파일",(S.R.merging?.files.length||0)+"개",1],["합치기",S.R.merging?"하는 중":"끝났어요",0]],
       scene:S=>shelves(S.R)},
      {n:"그만두기",k:"직접 해보기",h:"합치기 전으로 돌아가요",repo:clash,
       b:`<p>지금은 풀 시간이 없나요? <code>git merge --abort</code>는 합치기를 시작하기 <b>전 모습</b>으로 돌려놔요. event의 커밋은 그대로 남아요.</p>`,
       c:S=>hands(S,["git status","git merge --abort","git log --oneline"],!S.R.merging&&used(S,/--abort/)&&"<b>합치기 전으로 돌아왔어요.</b> 준비되면 다시 git merge event 하면 돼요.","충돌 난 파일이 사라지는지 보세요."),
       r:`합치기 전에 커밋하지 않은 변경이 있었다면 제대로 못 돌아갈 수 있어요. 그래서 깨끗한 상태에서 합쳐요.`,
       hud:S=>[["상태",S.R.merging?"합치는 중":"보통",1],["서 있는 곳",where(S.R),0]],
       scene:S=>{ const g=graph(S.R,{y:-200,x:-150}); if(!S.R.merging) return join(g,{L:[{id:"st",x:250,y:190,z:0,dy:0,text:"폴더도 합치기 전 그대로",tone:"ok"}]}); const p=page("pg",250,190,"메뉴.txt",tint(S.R.work["메뉴.txt"]),{w:200,h:170}); return join(g,{B:[p],L:[above(p,"합치는 중",{tone:"bad"})]}); }},
      {n:"습관",k:"직접 해보기",h:"자주 합치면 충돌이 작아요",legend:"하루에 서로 다른 2줄을 아무렇게나 고른다고 보고 4,000번 모의실험한 값이에요.",
       b:`<p>두 사람이 200줄짜리 파일들을 하루에 2줄씩 고쳐요. 합치지 않고 따로 지낸 날이 길수록 <b>같은 줄</b>을 고칠 확률이 커져요.</p>`,
       c:S=>ctl(range("따로 일한 날","days",S.days,1,10,1,S.days+"일","1일","10일"))+`<p>${S.days}일 동안 따로 일하면 충돌이 날 확률이 <b>${pct(odds(S.days))}</b>예요. ${S.days<=2?"작게 자주 합치면 충돌이 나도 금방 풀어요.":S.days<=6?"부딪힌 줄도 늘고, 무엇을 왜 고쳤는지 기억도 흐려져요.":"이쯤이면 충돌이 거의 늘 나요."}</p>`,
       r:`main을 자주 받아 오고, 작게 나눠 합치고, 파일 전체의 줄 맞춤을 한꺼번에 바꾸지 않으면 충돌이 줄어요.`,
       hud:S=>[["따로 일한 날",S.days+"일",0],["충돌 확률",pct(odds(S.days)),1]],
       scene:S=>{ const v=seq(10,i=>odds(i+1)), B=chart(v,{sp:58,w:44,d:60,unit:200,id:"od",tone:i=>i===S.days-1?"sun":v[i]>.5?"bad":"acc"}); return {B,L:[above(B[S.days-1],`${S.days}일 · ${pct(v[S.days-1])}`,{tone:"sun"}),under(B[0],"1일",{tone:"mute"}),under(B[9],"10일",{tone:"mute"})]}; }}
    ]});
})();

/* ═════════ 잠깐 치워 두기 ═════════ */
const stash=(()=>{
  const M1=MENU([1,"라면 3500"]), S0=[...B0,'git switch -c menu',W("메뉴.txt",M1),'git commit -am "행사 메뉴"',W("메뉴.txt",M1+"\n떡볶이 4000")];
  const CH=[["덜 된 채로 커밋",['git commit -am "덜 됨"'],"급한 일은 할 수 있지만, 반쯤 된 메뉴가 <b>기록에 남아요.</b>"],["고친 것 버리기",["git restore ."],"깨끗해졌지만 떡볶이 줄이 <b>영영 사라졌어요.</b>"],["서랍에 넣기",["git stash"],"고친 것을 서랍에 넣고 폴더가 깨끗해졌어요. <b>다녀와서 꺼내면</b> 돼요."]];
  const R4=()=>build(...S0,'git stash',W("홈.html","어서 오세요"),'git stash push -m "홈 오타"');
  const R6=()=>build(...B0,'git switch -c menu',W("메뉴.txt",M1),'git commit -am "행사 메뉴"',W("메뉴.txt",MENU([1,"라면 3500"],[2,"우동 5500"])),'git stash',W("메뉴.txt",MENU([1,"라면 3500"],[2,"우동 6000"])),'git commit -am "우동 값 올림"');
  const box=S=>({B:[],L:[]});
  return lesson({id:"stash",title:"잠깐 치워 두기",sub:"고치던 것을 서랍에 넣어 두고, 급한 일을 하고 돌아와요.",key:"stash pop apply drop list include-untracked 서랍 임시 저장",
    vars:{ch:-1,how:-1},
    goals:[["급할 때 고르는 길",0],["갈래를 못 옮기는 까닭",1],["서랍에 넣고 다녀오기",2],["서랍 목록 읽기",3],["pop과 apply",4],["꺼낼 때 충돌하면",5],["새 파일까지 넣기",6]],
    steps:[
      {n:"급한 일",k:"직접 해보기",h:"고치던 중에 급한 일이 생겼어요",repo:()=>build(...S0),
       b:`<p>menu 갈래에서 메뉴판을 고치는데, 홈 화면 오타를 <b>지금 당장</b> 고쳐 달래요. 오타는 main에서 고쳐야 해요. 고치던 것을 어떻게 할까요?</p>`,
       c:S=>ctl(picks("어떻게 할까요?","ch",CH.map(c=>c[0]),S.ch))+`<p>${S.ch<0?"하나를 골라 보세요.":CH[S.ch][2]}</p>`,
       r:`서랍은 내 컴퓨터의 저장소 안에 따로 있어요. 원격 저장소로 올라가지는 않아요.`,
       changed:(S,k)=>{ if(k==="ch") S.R=build(...S0,...(S.ch<0?[]:CH[S.ch][1])); },
       hud:S=>[["안 담은 변경",stat(S.R)[1][1],1],["서랍",S.R.stash.length+"칸",S.ch===2?1:0]],
       scene:S=>{ const s=shelves(S.R), d=drawer(S.R), L=S.ch===0?[{id:"why",x:20,y:-118,z:60,dy:-30,text:"반쯤 된 커밋",tone:"bad"}]:S.ch===1?[{id:"why",x:-300,y:-118,z:60,dy:-30,text:"떡볶이 줄 사라짐",tone:"bad"}]:S.ch===2?[{id:"why",x:270,y:-70,z:150,dy:-30,text:"여기 보관",tone:"ok"}]:[]; return join(s,d,{L}); }},
      {n:"못 옮겨요",k:"직접 해보기",h:"고친 채로는 왜 못 옮길까요?",repo:()=>build(...S0),
       b:`<p>고친 채로 main에 가 볼까요? main의 메뉴판은 지금 갈래와 달라서, 옮기면 내 고침을 <b>덮어써야</b> 해요.</p>`,
       c:S=>hands(S,["git status","git switch main"],S.log.some(l=>l.c==="err"&&/overwritten/.test(l.t))&&"<b>Git이 막아 줬어요.</b> 옮겼다면 떡볶이 줄이 main의 메뉴판에 덮였을 거예요.","옮겨 보고 나오는 말을 읽어 보세요."),
       r:`고친 파일이 두 갈래에서 똑같다면, Git은 고친 것을 든 채로 옮겨 가요.`,
       hud:S=>stat(S.R),
       scene:S=>{ const s=shelves(S.R), d=drawer(S.R), hit=S.log.some(l=>l.c==="err"&&/overwritten/.test(l.t)); if(!hit) return join(s,d); const g={id:"mainv",x:-371,y:-170,z:90,w:142,d:44,h:14,top:"main: 라면 4000",ts:15,tone:"ghost"}; return join(s,d,{B:[g],L:[{id:"why",x:-300,y:-195,z:100,dy:-30,text:"내 고침과 부딪혀요",tone:"bad"}]}); }},
      {n:"서랍에 넣기",k:"직접 해보기",h:"치워 두고 다녀와요",repo:()=>build(...S0),
       b:`<p><code>git stash</code>는 고친 것을 <b>서랍</b>에 넣고, 폴더를 마지막 커밋 모습으로 돌려요. 이제 마음 놓고 갈래를 옮길 수 있어요.</p>`,
       c:S=>hands(S,["git stash","git switch main","echo 어서 오세요 > 홈.html",'git commit -am "오타 고침"',"git switch menu"],S.R.db[S.R.heads.main].msg==="오타 고침"&&(S.R.at.b==="menu"?"<b>급한 일 끝!</b> menu로 돌아왔어요. 서랍 속 고침은 그대로 기다려요.":"<b>오타를 고쳤어요.</b> 이제 menu로 돌아가요."),S.R.stash.length?"서랍에 넣었으니 main으로 옮길 수 있어요.":"먼저 서랍에 치워요."),
       hud:S=>[["서 있는 곳",where(S.R),1],["안 담은 변경",stat(S.R)[1][1],0],["서랍",S.R.stash.length+"칸",1]],
       scene:S=>join(shelves(S.R),drawer(S.R))},
      {n:"서랍 목록",k:"직접 해보기",h:"서랍은 위로 쌓여요",repo:R4,
       b:`<p>서랍 칸은 위로 쌓여요. 가장 최근에 넣은 것이 <b>stash@{0}</b>, 그 아래가 stash@{1}이에요. 이름을 붙여 넣으면 나중에 찾기 쉬워요.</p>`,
       c:S=>hands(S,["git stash list","echo 9시 > 시간.txt",'git stash push -m "여는 시간"'],S.R.stash.length===3&&used(S,/list/)&&"<b>새로 넣은 것이 stash@{0}</b>이에요. 먼저 넣은 칸은 번호가 하나씩 밀렸어요.","목록을 보고, 하나 더 넣은 뒤 다시 목록을 봐요."),
       r:`꺼낼 칸을 고르려면 <code>git stash pop stash@{1}</code>처럼 번호를 붙여요.`,
       hud:S=>[["서랍",S.R.stash.length+"칸",1],["맨 위",S.R.stash[0]?.label||"없음",0]],
       scene:S=>{ const d=drawer(S.R,{x:0,big:1}), n=S.R.stash.length; return join(d,{L:S.R.stash.map((e,i)=>({id:"sl"+e.k,x:i%2?-150:150,y:0,z:120+(n-1-i)*32+14,dy:0,text:`@{${i}} ${e.label}`,tone:i?"mute":"sun"}))}); }},
      {n:"pop과 apply",k:"직접 해보기",h:"꺼내고 지울까, 꺼내기만 할까",repo:()=>build(...S0,"git stash"),
       b:`<p>서랍에서 꺼내는 방법은 둘이에요. 꺼낸 뒤 서랍 칸이 어떻게 되는지 견줘 보세요.</p>`,
       c:S=>ctl(picks("어떻게 꺼낼까요?","how",["git stash apply","git stash pop"],S.how))+`<p>${S.how<0?"하나를 골라 보세요.":S.how?"꺼내면서 서랍 칸을 <b>지워요.</b> 다 쓴 칸이 바로 비워져요.":"고친 것이 폴더로 돌아왔고, 서랍에도 <b>그대로 남아요.</b> 다른 갈래에 한 번 더 꺼낼 때 좋아요."}</p>`,
       r:`pop은 apply와 drop을 한 번에 해요. apply로 꺼냈다면 다 쓴 뒤 <code>git stash drop</code>으로 지워요.`,
       changed:(S,k)=>{ if(k==="how") S.R=build(...S0,"git stash",...(S.how<0?[]:[["git stash apply","git stash pop"][S.how]])); },
       hud:S=>[["서랍",S.R.stash.length+"칸",1],["폴더의 변경",stat(S.R)[1][1],0]],
       scene:S=>join(shelves(S.R),drawer(S.R),{L:S.how<0?[]:[{id:"why",x:270,y:-70,z:S.R.stash.length?150:112,dy:-34,text:S.how?"서랍에서 빠졌어요":"서랍에도 남아요",tone:S.how?"ok":"sun"}]})},
      {n:"꺼내다 충돌",k:"직접 해보기",h:"꺼낼 때도 부딪힐 수 있어요",repo:R6,
       b:`<p>서랍과 새 커밋의 우동 값이 달라 충돌해요.</p>`,
       c:S=>hands(S,["git stash pop","git checkout --theirs 메뉴.txt","git add 메뉴.txt","git stash list","git stash drop"],!S.R.merging&&!S.R.stash.length&&!isCf(S.R.work["메뉴.txt"])&&"<b>풀고, 서랍도 비웠어요.</b>",S.R.merging?"충돌하면 pop도 칸을 남겨요. 충돌을 풀고 담아요.":used(S,/pop/)&&S.R.stash.length?"다 풀었으면 남은 칸을 직접 지워요.":"꺼내 보세요."),
       r:`Updated upstream은 지금 커밋, Stashed changes는 서랍 속 내용이에요.`,
       hud:S=>[["안 푼 파일",(S.R.merging?.files.length||0)+"개",1],["서랍",S.R.stash.length+"칸",1]],
       scene:S=>{ const v=S.R.work["메뉴.txt"], p=page("pg",-130,0,"폴더의 메뉴.txt",isCf(v)?tint(v):vs(v,S.R.tree(S.R.head)["메뉴.txt"],"add"),{w:240,h:180}); return join(drawer(S.R,{x:210}),{B:[p],L:[above(p,isCf(v)?"충돌":S.R.merging?"표시를 지웠어요":"메뉴판",{tone:isCf(v)?"bad":"mute"})]}); }},
      {n:"새 파일도",k:"직접 해보기",h:"Git이 모르는 파일은 남아요",repo:()=>build(...S0,'echo 라면 500원 할인 > 쿠폰.txt'),
       b:`<p>새로 만든 <b>쿠폰.txt</b>는 아직 Git이 몰라요. 그냥 stash하면 이 파일은 폴더에 그대로 남아요. <code>-u</code>를 붙이면 함께 넣어요.</p>`,
       c:S=>hands(S,["git stash","git status","git stash pop","git stash -u","ls"],S.R.stash.some(e=>e.un.length)&&"<b>새 파일도 서랍에 들어갔어요.</b> ls로 확인하고 pop으로 꺼내 보세요.","보라색 서랍 칸이 새 파일까지 든 칸이에요."),
       r:`-u도 .gitignore로 뺀 파일은 넣지 않아요. 그것까지 넣으려면 -a를 써요.`,
       hud:S=>[["쿠폰.txt","쿠폰.txt" in S.R.work?"폴더에 있어요":"서랍에 있어요",1],["서랍",S.R.stash.length+"칸",0]],
       scene:S=>join(shelves(S.R),drawer(S.R))}
    ]});
})();

/* ═════════ 커밋 하나만 가져오기 ═════════ */
const pick=(()=>{
  const P0=[...B0,'git switch -c event','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','echo 어서 오세요 > 홈.html','git commit -am "오타 고침"','echo 포스터 > 광고.txt','git add .','git commit -m "포스터"','git switch main','echo 9시 > 시간.txt','git commit -am "일찍 열기"'];
  const picked=()=>{ const R=build(...P0); sh(R,"git cherry-pick "+by(R,"오타 고침")); return R; };
  const P4=[...B0,'git switch -c try',W("메뉴.txt",MENU([1,"라면 3000"])),'git commit -am "가격 실험"','echo 김밥 사진 > 사진.txt','git add .','git commit -m "사진 추가"','echo 어서 오세요 > 홈.html','git commit -am "오타 고침"','git switch main'];
  const P5=[...B0,'git switch -c event',W("메뉴.txt",MENU([1,"라면 3500"])),'git commit -am "행사 할인"','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"','git switch main',W("메뉴.txt",MENU([1,"라면 4500"])),'git commit -am "라면 값 올림"'];
  const cp=(...m)=>R=>{ for(const x of m) sh(R,"git cherry-pick "+by(R,x)); };
  const SC=[["출시 갈래에 급한 고침",[...B0,'git branch release','echo 새 기능 > 기능.txt','git add .','git commit -m "새 기능"','echo 어서 오세요 > 홈.html','git commit -am "급한 고침"','git switch release',cp("급한 고침")],1,"출시 갈래에는 새 기능이 들어가면 안 되니, 고침 하나만 옮기기 딱 좋아요."],
    ["기능 커밋 몽땅 옮기기",[...B0,'git switch -c event','echo 1 > 행사.txt','git add .','git commit -m "행사 1"','echo 2 > 행사.txt','git commit -am "행사 2"','echo 3 > 행사.txt','git commit -am "행사 3"','git switch main',cp("행사 1","행사 2","행사 3")],0,"모두 필요하면 합치기가 맞아요. 하나씩 베끼면 같은 커밋이 두 벌 생겨요."],
    ["엉뚱한 갈래에 찍은 커밋",[...B0,'git switch -c event','echo 반값 > 행사.txt','git add .','git commit -m "행사 준비"',W("메뉴.txt",MENU([3,"어묵 2500"])),'git commit -am "메뉴 고침"','git switch main',cp("메뉴 고침")],1,"맞는 갈래로 가져온 뒤, 엉뚱한 갈래에서는 그 커밋을 빼요."],
    ["남이 다듬는 중인 커밋",[...B0,'git switch -c friend','echo 초안 > 가격표.txt','git add .','git commit -m "가격표"','git switch main',cp("가격표"),'git switch friend','echo 확정 > 가격표.txt','git commit -am "가격표 다시"','git switch main'],0,"원래 커밋이 또 바뀌면 내 복사본은 옛것으로 남아요. 다 되면 합쳐요."]];
  const copies=R=>[...R.past(R.head)].filter(i=>R.db[i].from).length;
  return lesson({id:"cherrypick",title:"커밋 하나만 가져오기",sub:"다른 갈래에서 필요한 고침 하나만 골라 내 갈래에 붙여요.",key:"cherry-pick 체리픽 --continue --abort 커밋 복사 골라 가져오기",
    vars:{way:-1,sc:0},
    goals:[["하나만 필요할 때",0],["골라 붙이기",1],["같은 고침, 새 번호",2],["여러 개 차례로",3],["가져오다 충돌하면",4],["나중에 합칠 때",5],["쓸 때와 피할 때",6]],
    steps:[
      {n:"하나만",k:"직접 해보기",h:"필요한 건 커밋 하나뿐이에요",repo:()=>build(...P0),
       b:`<p>event 갈래에서 행사를 준비하다가 홈 화면 오타도 고쳤어요. 오타 고침만 <b>지금 바로</b> main에도 넣고 싶어요.</p>`,
       c:S=>ctl(picks("main에 어떻게 넣을까요?","way",["event를 통째로 합치기","오타 고침만 가져오기"],S.way))+`<p>${S.way<0?"행사와 포스터는 아직 손님에게 보이면 안 돼요.":S.way?"오타 고침 <b>하나만</b> 새 커밋이 되어 main에 붙었어요.":"오타는 고쳤지만 <b>덜 된 행사와 포스터까지</b> main에 들어왔어요."}</p>`,
       r:`합치기는 갈래 끝까지의 커밋을 모두 가져와요. 그중 하나만 고를 수는 없어요.`,
       changed:(S,k)=>{ if(k==="way") S.R=S.way<0?build(...P0):S.way?picked():build(...P0,"git merge event"); },
       hud:S=>[["main에 들어온 고침",S.way<0?"아직":S.way?"1개":"3개",1]],
       scene:S=>{ const R=S.R, t=by(R,"오타 고침"), m=new Set([t]); if(S.way===1) m.add(by(R,"오타 고침",true)); if(S.way===0) for(const x of ["행사 준비","포스터"]) m.add(by(R,x)); return graph(R,{mark:m,dup:1,y:-60}); }},
      {n:"골라 붙이기",k:"직접 해보기",h:"cherry-pick으로 하나만 가져와요",repo:()=>build(...P0),
       b:`<p><b>cherry-pick</b>은 고른 커밋이 바꾼 내용을 지금 갈래 끝에 <b>새 커밋</b>으로 다시 만들어요. 먼저 log로 번호를 찾아요.</p>`,
       c:S=>hands(S,["git log --oneline event",`git cherry-pick ${by(S.R,"오타 고침").slice(0,7)}`,"cat 홈.html"],by(S.R,"오타 고침",true)&&"<b>오타 고침만 main에 붙었어요.</b> 점선이 원래 커밋과 이어 줘요.","main에 서서, 가져올 커밋 번호를 적어요."),
       hud:S=>[...simple(S.R),["가져온 커밋",copies(S.R)+"개",1]],
       scene:S=>graph(S.R,{dup:1,y:-60,mark:new Set([by(S.R,"오타 고침")])})},
      {n:"새 번호",k:"직접 해보기",h:"같은 고침인데 번호는 새로",repo:picked,
       b:`<p>가져온 커밋과 원래 커밋을 <code>git show</code>로 견줘 봐요. 고친 내용은 똑같은데 번호는 어떨까요?</p>`,
       c:S=>{ const a=by(S.R,"오타 고침"), b=by(S.R,"오타 고침",true); return hands(S,[`git show ${a.slice(0,7)}`,`git show ${b.slice(0,7)}`],used(S,new RegExp(a.slice(0,7)))&&used(S,new RegExp(b.slice(0,7)))&&"<b>바꾼 내용은 같고 부모가 달라요.</b> 그래서 번호도 달라요.","두 커밋을 모두 열어 보세요."); },
       r:`<code>cherry-pick -x</code>를 쓰면 메시지에 원래 커밋 번호를 적어 둬서 나중에 찾기 쉬워요.`,
       hud:S=>[["원래 번호",by(S.R,"오타 고침").slice(0,7),0],["새 번호",by(S.R,"오타 고침",true).slice(0,7),1]],
       scene:S=>{ const R=S.R, a=R.db[by(R,"오타 고침")], b=R.db[by(R,"오타 고침",true)], g=graph(R,{dup:1,y:-200,mark:new Set([a.id,b.id])}), L=c=>[["번호 "+c.id,"hi"],["부모 "+c.parents[0],"hi"],["- 홈.html: 어서 오세오","cut"],["+ 홈.html: 어서 오세요","add"]], p=page("pa",-150,170,"원래 커밋 · event",L(a),{h:120}), q=page("pb",150,170,"가져온 커밋 · main",L(b),{h:120}); return join(g,{B:[p,q]}); }},
      {n:"여러 개",k:"직접 해보기",h:"여러 개를 차례로 가져와요",repo:()=>build(...P4),
       b:`<p>try 갈래에서 이것저것 해 봤어요. 가격 실험은 버리고, <b>사진 추가</b>와 <b>오타 고침</b>만 가져와요. 적은 차례대로 하나씩 만들어요.</p>`,
       c:S=>hands(S,["git log --oneline try",`git cherry-pick ${by(S.R,"사진 추가").slice(0,7)} ${by(S.R,"오타 고침").slice(0,7)}`,"git log --oneline"],by(S.R,"사진 추가",true)&&by(S.R,"오타 고침",true)&&"<b>두 커밋을 차례로 가져왔어요.</b> 가격 실험은 main에 없어요.","번호 둘을 띄어 적으면 차례로 가져와요."),
       r:`<code>A..B</code>처럼 범위를 줄 수도 있어요. A는 빼고, A 다음부터 B까지예요.`,
       hud:S=>[["가져온 커밋",copies(S.R)+" / 2개",1],["가격 실험","main에 없음",0]],
       scene:S=>graph(S.R,{dup:1,y:-60,mark:new Set([by(S.R,"사진 추가"),by(S.R,"오타 고침")])})},
      {n:"충돌하면",k:"직접 해보기",h:"가져오다 부딪히면",repo:()=>build(...P5),
       b:`<p>event의 ‘행사 할인’이 main의 라면 값과 같은 줄을 고쳤어요. 풀고 이어 가거나, <code>--abort</code>로 가져오기 전으로 돌아가요.</p>`,
       c:S=>hands(S,[`git cherry-pick ${by(S.R,"행사 할인").slice(0,7)}`,"git status","git checkout --theirs 메뉴.txt","git add 메뉴.txt","git cherry-pick --continue","git cherry-pick --abort"],!S.R.merging&&(by(S.R,"행사 할인",true)?"<b>풀고 이어 갔어요.</b> 행사 할인이 main에 붙었어요.":used(S,/--abort/)&&"<b>가져오기 전으로 돌아왔어요.</b>"),S.R.merging?"풀고 git add 한 뒤 --continue, 그만두려면 --abort예요.":"가져와 보세요."),
       hud:S=>[["상태",S.R.merging?"가져오는 중":"보통",1],["가져온 커밋",copies(S.R)+"개",0]],
       scene:S=>{ const g=graph(S.R,{dup:1,y:-200,x:-150}); if(!S.R.merging) return g; const p=page("pg",260,190,"메뉴.txt",tint(S.R.work["메뉴.txt"]),{w:240,h:170}); return join(g,{B:[p]}); }},
      {n:"두 번 보여요",k:"직접 해보기",h:"나중에 합치면 같은 고침이 둘",repo:picked,
       b:`<p>행사가 끝나 event를 통째로 합쳐요. main에는 이미 가져온 ‘오타 고침’이 있는데, 어떻게 될까요?</p>`,
       c:S=>hands(S,["git merge event","git log --oneline"],S.R.db[S.R.head].parents.length>1&&"<b>같은 고침이 기록에 두 번 남았어요.</b> 내용이 같아서 충돌은 없었어요.","합친 뒤 log에서 ‘오타 고침’을 세어 보세요."),
       r:`같은 고침이라도 Git에게는 번호가 다른 두 커밋이에요. 자주 그러면 기록이 어지러워져요.`,
       hud:S=>[["‘오타 고침’ 커밋",[...S.R.past(S.R.head)].filter(i=>S.R.db[i].msg==="오타 고침").length+"개",1]],
       scene:S=>graph(S.R,{dup:1,y:-60,mark:new Set([by(S.R,"오타 고침"),by(S.R,"오타 고침",true)])})},
      {n:"쓸 때",k:"직접 해보기",h:"쓸 때와 피할 때",legend:"상황마다 연습용 저장소에 실제로 해 본 모습이에요.",
       b:`<p>cherry-pick은 편하지만 같은 고침을 두 벌 만들어요. 상황마다 쓸지 말지 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 상황인가요?","sc",SC.map(s=>s[0]),S.sc))+`<p><b>${SC[S.sc][2]?"써요.":"피해요."}</b> ${SC[S.sc][3]}</p>`,
       changed:(S,k)=>{ if(k==="sc") S.R=build(...SC[S.sc][1]); },
       repo:()=>build(...SC[0][1]),
       hud:S=>[["판단",SC[S.sc][2]?"써요":"피해요",1]],
       scene:S=>{ const g=graph(S.R,{dup:1,y:-60,x:-70}), xs=g.B.filter(b=>!b.art).map(b=>b.x+b.w), v=part("safe","vd",Math.max(...xs)+120,-60,{icon:SC[S.sc][2]?"check":"x",m:SC[S.sc][2]?"green":"bad"}); return join(g,{B:[v],L:[under(v,SC[S.sc][2]?"써요":"피해요",{tone:SC[S.sc][2]?"ok":"bad"})]}); }}
    ]});
})();

/* ═════════ 버전에 이름 붙이기 ═════════ */
const tags=(()=>{
  const T1=[...B0,'echo 주문하기 > 주문.txt','git add .','git commit -m "주문 버튼"'];
  const T3=[...T1,'git tag v1.0','echo 반값 > 행사.txt','git add .','git commit -m "행사 메뉴"'];
  const R4=()=>{ const R=build(...T3,'git tag -a v1.1 -m "행사 메뉴 출시"'); R.remote={heads:{main:R.heads.main},tags:{}}; R.track={"origin/main":R.heads.main}; sh(R,"echo 9시 > 시간.txt"); sh(R,'git commit -am "일찍 열기"'); return R; };
  const T5=[...T1,'git tag v1.0','echo 사진 > 사진.txt','git add .','git commit -m "메뉴 사진"','echo 반값 > 행사.txt','git add .','git commit -m "행사 메뉴"','git tag v1.1','echo 새 소식 > 소식.txt','git add .','git commit -m "새 소식"'];
  const T6=[...B0,'echo 라면 40000 > 가격.txt','git add .','git commit -m "가격표"','git tag v1.1','echo 2.0 준비 > 새판.txt','git add .','git commit -m "2.0 준비"','echo 새 화면 > 홈.html','git commit -am "새 화면"'];
  const T7=[...T1,'git tag v1.2','echo 반값 > 행사.txt','git add .','git commit -m "행사 메뉴"'];
  const VER=[[1,4,2]], BUMP=[["버그만 고침",2,"고침만 했으니 <b>마지막 자리</b>만 올려요."],["새 메뉴 추가 (예전 것도 그대로)",1,"예전 것이 그대로 되면서 기능이 늘었으니 <b>가운데 자리</b>를 올리고, 뒤는 0으로 해요."],["주문 방식이 바뀌어 예전 것과 안 맞음",0,"예전 것과 맞지 않게 바뀌었으니 <b>첫 자리</b>를 올리고, 뒤는 모두 0으로 해요."]];
  const next=k=>{ const v=[...VER[0]]; if(k<0) return v; const i=BUMP[k][1]; v[i]++; for(let j=i+1;j<3;j++) v[j]=0; return v; };
  const two=S=>{ const R=S.R, d=function d(i){ return Math.max(-1,...R.db[i].parents.map(d))+1; }, span=Math.max(...[R.heads.main,R.remote.heads.main].map(d)), g=graph(R,{y:70,span}), o=graph(R,{pre:"o_",repo:R.remote,y:-230,span}), l=Math.min(...g.B.map(b=>b.x))-95; o.B.forEach(b=>{ if(b.tone==="") b.tone="dark"; }); return join(o,g,{L:[{id:"side0",x:l,y:-198,z:0,dy:0,text:"원격 저장소",tone:"mute"},{id:"side1",x:l,y:102,z:0,dy:0,text:"내 컴퓨터",tone:"mute"}]}); };
  return lesson({id:"tag",title:"버전에 이름 붙이기",sub:"출시한 커밋에 움직이지 않는 이름표를 붙여요.",key:"tag 태그 annotated 버전 번호 semver push --tags 릴리스 출시",
    vars:{bump:-1,fx:-1},
    goals:[["움직이지 않는 이름표",0],["버전 번호 세 자리",1],["설명 붙인 태그",2],["태그도 따로 올리기",3],["두 버전 사이 커밋",4],["옛 버전 고치기",5],["태그는 옮기지 않기",6]],
    steps:[
      {n:"박힌 이름표",k:"직접 해보기",h:"태그는 움직이지 않아요",repo:()=>build(...T1),
       b:`<p>“이 커밋이 1.0 버전이에요” 하고 붙이는 이름이 <b>태그</b>예요. 브랜치 이름표는 커밋할 때마다 앞으로 가지만, 태그는 <b>그 자리에</b> 박혀 있어요.</p>`,
       c:S=>hands(S,["git tag v1.0","echo 떡볶이 개시 > 소식.txt","git add .",'git commit -m "소식 추가"',"git log --oneline"],S.R.tags["v1.0"]&&S.R.head!==S.R.tags["v1.0"].id&&"<b>main은 앞으로 갔고, v1.0 깃발은 제자리예요.</b>",S.R.tags["v1.0"]?"이제 커밋을 하나 더 해 보세요.":"먼저 태그를 붙여요."),
       hud:S=>[["main",S.R.head.slice(0,7),0],["v1.0",S.R.tags["v1.0"]?.id.slice(0,7)||"없음",1]],
       scene:S=>graph(S.R,{y:-40})},
      {n:"세 자리",k:"직접 해보기",h:"버전 번호는 세 자리예요",legend:EX,
       b:`<p>버전 번호는 흔히 <b>세 자리</b>로 써요. 앞에서부터 큰 변화, 기능 추가, 고침이에요. 지금 1.4.2인데 무엇이 바뀌었나요?</p>`,
       c:S=>ctl(picks("무엇이 바뀌었나요?","bump",BUMP.map(b=>b[0]),S.bump))+`<p>${S.bump<0?"하나를 골라 보세요.":BUMP[S.bump][2]+` 다음 버전은 <b>${next(S.bump).join(".")}</b>예요.`}</p>`,
       r:`이 약속을 유의적 버전(Semantic Versioning)이라고 해요. 첫 자리가 0인 동안은 무엇이든 바뀔 수 있다고 봐요.`,
       hud:S=>[["지금 버전","1.4.2",0],["다음 버전",S.bump<0?"?":next(S.bump).join("."),1]],
       scene:S=>{ const v=next(S.bump), i=S.bump<0?-1:BUMP[S.bump][1], B=v.map((n,k)=>part("chip","d"+k,(k-1)*190,0,{w:120,d:120,text:String(n),fs:52,m:k===i?"sun":k>i&&i>=0?"acc":"white"})); return {B,L:[...B.map((b,k)=>under(b,["큰 변화","기능 추가","고침"][k],{tone:k===i?"sun":"mute"})),{id:"vv",x:0,y:0,z:60,dy:-80,text:S.bump<0?"1.4.2":`1.4.2 → ${v.join(".")}`,tone:"sun"}]}; }},
      {n:"설명 붙이기",k:"직접 해보기",h:"누가, 언제, 왜를 함께 남겨요",repo:()=>build(...T3),
       b:`<p><code>-a</code>를 붙이면 <b>설명 붙인 태그</b>가 돼요. 누가 언제 왜 붙였는지 함께 남아요. Git 설명서도 출시에는 이쪽을 권해요.</p>`,
       c:S=>hands(S,['git tag -a v1.1 -m "행사 메뉴 출시"',"git show v1.1","git tag -n"],S.R.tags["v1.1"]?.note!==undefined&&used(S,/show v1\.1/)&&"<b>v1.1에는 설명 쪽지가 달렸어요.</b> v1.0은 이름뿐이에요.","파란 깃발에 달린 쪽지가 설명이에요."),
       r:`설명 없는 태그는 커밋을 가리키는 이름뿐이라 가벼워요. 혼자 잠깐 표시해 둘 때 좋아요.`,
       hud:S=>[["태그",Object.keys(S.R.tags).length+"개",0],["설명 붙은 태그",Object.values(S.R.tags).filter(t=>t.note!==undefined).length+"개",1]],
       scene:S=>graph(S.R,{y:-40})},
      {n:"따로 올리기",k:"직접 해보기",h:"태그도 따로 보내야 해요",repo:R4,
       b:`<p><code>git push</code>는 갈래의 커밋만 올려요. 태그는 <b>따로</b> 보내야 해요. 이름을 적어 하나만 보내거나, <code>--tags</code>로 모두 보내요.</p>`,
       c:S=>hands(S,["git push","git push origin v1.1","git push --tags"],S.R.remote.tags["v1.1"]&&"<b>원격에도 v1.1 깃발이 꽂혔어요.</b>",used(S,/^git push$/)&&!S.R.remote.tags["v1.1"]?"커밋은 올라갔는데 깃발은 그대로예요.":"먼저 그냥 push해 보세요."),
       r:`<code>--tags</code>는 실수로 붙인 태그까지 모두 보내요. <code>--follow-tags</code>는 올리는 커밋에 닿는 설명 붙은 태그만 보내요.`,
       hud:S=>[["원격의 태그",Object.keys(S.R.remote.tags).sort().join(", ")||"없음",1],["원격 main",S.R.remote.heads.main.slice(0,7),0]],
       scene:two},
      {n:"두 버전 사이",k:"직접 해보기",h:"버전 사이에 바뀐 것을 모아요",repo:()=>build(...T5),
       b:`<p><code>v1.0..v1.1</code>은 ‘v1.1에는 있고 v1.0에는 없는’ 커밋이에요. 출시 안내문에 무엇을 적을지 모을 때 써요.</p>`,
       c:S=>hands(S,["git log --oneline v1.0..v1.1","git rev-list --count v1.0..v1.1"],S.R.last&&used(S,/v1\.0\.\.v1\.1/)&&`<b>v1.0과 v1.1 사이에 커밋 ${rrg(S.R,"v1.0..v1.1").size}개</b>가 있어요. 안내문에 적을 거리예요.`,"범위의 커밋이 칠해지고, 안내문에 모여요."),
       hud:S=>[["v1.0 → v1.1",rrg(S.R,"v1.0..v1.1").size+"커밋",1],["v1.1 뒤",rrg(S.R,"v1.1..main").size+"커밋",0]],
       scene:S=>{ const g=graph(S.R,{y:-120,mark:S.R.last}), l=S.R.last?[...S.R.last].sort((a,b)=>S.R.db[a].n-S.R.db[b].n).map(i=>["• "+S.R.db[i].msg,"add"]):[], p=page("note",40,150,"v1.1 바뀐 점",l,{w:220,h:120}); return join(g,{B:[p]}); }},
      {n:"옛 버전 고치기",k:"직접 해보기",h:"태그에서 갈래를 내어 고쳐요",repo:()=>build(...T6),
       b:`<p>v1.1에서 가격 오류가 나왔어요. main은 2.0 작업 중이에요. <b>태그에서 갈래를 내어</b> 고쳐요.</p>`,
       c:S=>hands(S,["git switch -c fix-1.1 v1.1","echo 라면 4000 > 가격.txt",'git commit -am "가격 오류 고침"',"git tag v1.1.1"],S.R.tags["v1.1.1"]&&S.R.db[S.R.tags["v1.1.1"].id].parents[0]===S.R.tags["v1.1"].id&&"<b>v1.1.1이 나왔어요.</b> 2.0 작업은 섞이지 않았어요.","v1.1 깃발에서 새 갈래가 자라나요."),
       r:`고친 커밋은 main에도 필요해요. 합치거나 cherry-pick으로 가져와요.`,
       hud:S=>[["서 있는 곳",where(S.R),0],["v1.1.1",S.R.tags["v1.1.1"]?"나왔어요":"아직",1]],
       scene:S=>graph(S.R,{y:-60})},
      {n:"옮기지 않기",k:"직접 해보기",h:"잘못 붙인 태그는 새 이름으로",repo:()=>build(...T7),
       b:`<p>v1.2를 엉뚱한 커밋에 붙여서 이미 올렸고, 친구도 받아 갔어요. 어떻게 바로잡을까요?</p>`,
       c:S=>ctl(picks("어떻게 할까요?","fx",["태그를 옮겨 다시 올리기","새 번호 v1.2.1로 다시 내기"],S.fx))+`<p>${S.fx<0?"v1.2는 행사 메뉴에 붙였어야 했어요.":S.fx?"v1.2는 그대로 두고 <b>v1.2.1</b>을 바른 커밋에 붙여요. 누구에게나 같은 이름은 같은 커밋이에요.":"친구 컴퓨터의 v1.2는 <b>옛 자리 그대로</b>예요. 같은 이름이 서로 다른 커밋을 가리켜요."}</p>`,
       r:`Git 설명서도 이미 내보낸 태그는 옮기지 말고 새 이름을 쓰라고 해요. 받는 쪽은 이미 가진 태그를 보통 바꾸지 않아요.`,
       changed:(S,k)=>{ if(k==="fx") S.R=build(...T7,...(S.fx<0?[]:[S.fx?"git tag v1.2.1":"git tag -f v1.2"])); },
       hud:S=>[["v1.2의 자리",S.fx===0?"둘이 달라요":"하나예요",1]],
       scene:S=>{ const R=S.R, g=graph(R,{y:-60,x:-90}), old=R.heads.main&&by(R,"주문 버튼"), b=g.B.find(v=>v.id===old); if(S.fx===0&&b) g.B.push(flag(b,"v1.2 · 친구",1,{m:"off"})); const me=part("laptop","me",260,-150,{w:96,d:72,h:74}), fr=part("laptop","fr",260,90,{w:96,d:72,h:74}), mine=R.tags["v1.2"].id; return join(g,{B:[me,fr],L:[under(me,`내 v1.2 → ${mine.slice(0,4)}`,{tone:S.fx===0?"sun":"mute"}),under(fr,`친구 v1.2 → ${old.slice(0,4)}`,{tone:S.fx===0?"bad":"mute"})]}); }}
    ]});
})();

return [conflict,stash,pick,tags];
})();
