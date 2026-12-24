"use strict";
/* ═════════ 1장: 사진 찍기 (KEEP["commit"] 확장 + DIFFS, MESSAGE, IGNORE, HISTORY, OBJECTS) ═════════ */

/* ───────── 1장 전용 부품 (최대 3개, git1로 시작) ───────── */
ART.git1Shelf=(w,d,h,o)=>{
  const m=mat(o,"steel"), rail=MAT[o.rail||"navy"], st=o.st||"ok";
  let s=cube(0,0,0,w,d,h,m);
  s+=onT(8,12,w-16,d-18,h,o.bed||"rgba(255,255,255,.32)",'class="k"');
  s+=cube(2,0,h,w-4,6,7,rail);
  s+=onF(w*.06,h*.22,w*.88,h*.56,d,o.bar||"#2c3952",'class="k"');
  s+=onF(w*.1,h*.36,w*.055,h*.28,d,LED[st],'class="n led"');
  if(o.tag) s+=word(o.tag,"F",w*.54,d,h*.5,11.5,"#f4f7fb");
  return s;
};
SIZE.git1Shelf=[186,226,16];

ART.git1File=(w,d,h,o)=>{
  const m=mat(o,"white"), tab=MAT[o.tab||o.m||"acc"], darkTop=(o.m==="navy");
  const ink=darkTop?"#fff":"#1c2940", subInk=darkTop?"#dbe5f2":"#35445f";
  let s=cube(0,0,0,w,d,h,m);
  s+=cube(0,0,0,12,d,h+1,tab);
  s+=pg([[w-16,0,h],[w,0,h],[w,14,h]],m[2],'class="n"');
  s+=pg([[w-16,0,h],[w-16,14,h],[w,14,h]],m[1],'class="k"');
  if(o.ruled){
    for(let i=0;i<3;i++) s+=line([[20,10+i*11,h],[w-22,10+i*11,h]],"rgba(35,33,29,.16)",1.2);
  }
  if(o.title) s+=word(o.title,"T",w*.52,d*.52,h,o.fs||14.5,ink,o.mono);
  if(o.sub) s+=word(o.sub,"F",w*.54,d,h*.5,11.5,subInk,o.mono);
  if(o.icon) s+=ico(o.icon,"T",w-20,d*.52,h,16,o.ic||"#24304a",2.2);
  return s;
};
SIZE.git1File=[162,46,20];

ART.git1Commit=(w,d,h,o)=>{
  const faded=!!o.faded, m=faded?MAT.off:mat(o,"navy"), st=o.st||(o.m==="bad"?"bad":o.m==="sun"?"busy":"ok");
  const darkTop=!faded&&(!o.m||o.m==="navy");
  let s=cube(0,0,0,w,d,h,m);
  s+=onT(8,7,w-16,d-14,h,faded?"rgba(255,255,255,.15)":"rgba(255,255,255,.24)",faded?'class="dash"':'class="k"');
  s+=onF(w*.07,h*.18,w*.86,h*.64,d,faded?"#6b7280":"#16203a",'class="k"');
  s+=onF(w*.12,h*.38,w*.07,h*.24,d,faded?"#9ca3af":LED[st],faded?NOL:'class="n led"');
  if(o.code) s+=word(o.code,"F",w*.56,d,h*.5,12.5,"#eef2f8",1);
  if(o.title) s+=word(o.title,"T",w*.5,d*.5,h,o.fs||13.5,darkTop?"#fff":"#1c2940");
  if(o.icon) s+=ico(o.icon,"R",w,d*.5,h*.52,18,"#fff",2.2);
  return s;
};
SIZE.git1Commit=[108,68,34];

const [DIFFS,MESSAGE,IGNORE,HISTORY,OBJECTS]=(()=>{
  const NOTE="연습용 작은 저장소예요. 번호는 앱의 hex()로 만든 값이라 진짜 Git 번호와 달라요.";
  const fit=(t,w,size=14.5)=>{ if(textW(t,size)<=w) return t; while(t&&textW(t+"…",size)>w) t=t.slice(0,-1); return t+"…"; };
  const hex=s=>{ let h=2166136261; for(const c of s){ h^=c.codePointAt(0); h=Math.imul(h,16777619); } h^=h>>>15; h=Math.imul(h,2246822507); h^=h>>>13; h=Math.imul(h,3266489909); return ((h^h>>>16)>>>0).toString(16).padStart(8,"0").slice(0,7); };
  const same=(a,b)=>{ const k=new Set([...Object.keys(a),...Object.keys(b)]); return [...k].every(f=>a[f]===b[f]); };
  const names=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x||{})))].sort();
  const linesOf=t=>t===undefined?[]:t===""?[]:String(t).split("\n");
  const blobHash=t=>hex("blob:"+t);
  const treeHash=tr=>hex("tree:"+names(tr).map(f=>f+":"+blobHash(tr[f])).join("|"));

  // 줄 단위 LCS 비교
  function diffLines(oldText,newText){
    const a=linesOf(oldText), b=linesOf(newText), m=a.length, n=b.length;
    const dp=Array.from({length:m+1},()=>Array(n+1).fill(0));
    for(let i=m-1;i>=0;i--) for(let j=n-1;j>=0;j--) dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
    const out=[]; let i=0, j=0;
    while(i<m&&j<n){
      if(a[i]===b[j]){ out.push({k:" ",t:a[i]}); i++; j++; }
      else if(dp[i+1][j]>=dp[i][j+1]){ out.push({k:"-",t:a[i]}); i++; }
      else { out.push({k:"+",t:b[j]}); j++; }
    }
    while(i<m) out.push({k:"-",t:a[i++]});
    while(j<n) out.push({k:"+",t:b[j++]});
    return out;
  }

  // .gitignore 무늬 검사 (! 예외 지원, 위에서 아래로 적용)
  const patRe=p=>{
    const dir=p.endsWith("/"), raw=dir?p.slice(0,-1):p;
    const body=raw.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,"[^/]*").replace(/\?/g,"[^/]");
    if(dir) return new RegExp(`(^|/)${body}/`);
    if(raw.includes("/")) return new RegExp(`^${body}$`);
    return new RegExp(`(^|/)${body}$`);
  };
  function isIgnored(file,work){
    const gi=work[".gitignore"]; if(!gi||file===".gitignore") return false;
    let ig=false;
    for(const raw of linesOf(gi)){
      const t=raw.trim(); if(!t||t.startsWith("#")) continue;
      const neg=t.startsWith("!"), pat=neg?t.slice(1):t;
      if(!pat) continue;
      if(patRe(pat).test(file)) ig=!neg;
    }
    return ig;
  }

  // 이름 바꿈 감지 (같은 내용의 삭제 + 추가)
  function pairRenames(a,b){
    const del=names(a).filter(f=>!(f in b)), add=names(b).filter(f=>!(f in a)), ren=[], used=new Set();
    for(const d of del){
      const hit=add.find(x=>!used.has(x)&&a[d]===b[x]);
      if(hit){ ren.push([d,hit]); used.add(hit); }
    }
    return ren;
  }

  class Fail extends Error{}
  const fail=m=>{ throw new Fail(m); };

  class Repo1{
    constructor(opts={}){
      this.db={}; this.objs={}; this.heads={main:null}; this.at={b:"main"};
      this.index={}; this.work={}; this.dirs=new Set(); this.ref=[];
      this.config={name:opts.noConfig?"":"새봄",email:opts.noConfig?"":"saebom@example.com"};
      this.needConfig=!!opts.noConfig; this.dateNow=opts.date||"2026-11-10";
      this.lastDiff=null; // 최근 실행한 diff 대상 표시용 ("work"|"staged"|"commits")
    }
    get head(){ return this.at.b!==undefined?this.heads[this.at.b]:this.at.id; }
    tree(id){ return id?this.db[id].tree:{}; }
    put(msg,tree,parents,meta={}){
      const author=meta.author||this.config.name||"새봄", email=meta.email||this.config.email||"saebom@example.com", date=meta.date||this.dateNow;
      const blobs={}; for(const f of names(tree)){ const bh=blobHash(tree[f]); blobs[f]=bh; this.objs[bh]={type:"blob",data:tree[f]}; }
      const th=treeHash(tree); this.objs[th]={type:"tree",entries:{...blobs}};
      const n=Object.keys(this.db).length+1;
      const id=hex(`commit:${th}|${parents.join(",")}|${author}|${date}|${msg}|${meta.salt||""}`);
      const c={id,msg,body:meta.body||"",tree:{...tree},treeHash:th,blobs,parents:[...parents],n,author,email,date};
      this.db[id]=c; this.objs[id]={type:"commit",...c};
      return id;
    }
    move(id,why){ if(this.at.b!==undefined) this.heads[this.at.b]=id; else this.at={id}; this.ref.unshift({id,why}); }
    past(id){ const s=new Set(), q=[id]; while(q.length){ const x=q.pop(); if(x&&!s.has(x)){ s.add(x); q.push(...this.db[x].parents); } } return s; }
    find(t){
      const m=/^(.+?)((?:~\d*|\^)*)$/.exec(t)||fail(`‘${t}’을 찾을 수 없어요.`), n=m[1]; let id;
      if(n==="HEAD"||n==="@") id=this.head; else if(n in this.heads) id=this.heads[n];
      else if(/^[0-9a-f]{4,}$/.test(n)){ const c=Object.keys(this.db).filter(x=>x.startsWith(n)); if(c.length===1) id=c[0]; }
      if(!id) fail(`‘${n}’이라는 브랜치나 커밋이 없어요.`);
      for(const p of m[2].match(/~\d*|\^/g)||[]) for(let k=p==="^"?1:p==="~"?1:+p.slice(1);k>0;k--) id=this.db[id].parents[0]||fail(`‘${t}’까지 거슬러 올라갈 커밋이 없어요.`);
      return id;
    }
    stagedList(){ const h=this.tree(this.head); return names(h,this.index).filter(f=>h[f]!==this.index[f]); }
    unstagedList(){ return names(this.index).filter(f=>this.index[f]!==this.work[f]); }
    untrackedList(){ return names(this.work).filter(f=>!(f in this.index)&&!isIgnored(f,this.work)); }
    ignoredList(){ return names(this.work).filter(f=>!(f in this.index)&&isIgnored(f,this.work)); }
    reach(){ const s=new Set(); for(const id of [...Object.values(this.heads),this.head]) if(id) for(const x of this.past(id)) s.add(x); return s; }
  }

  function diffTrees(a,b,{stat=false,rename=true}={}){
    const rens=rename?pairRenames(a,b):[], renDel=new Set(rens.map(r=>r[0])), renAdd=new Set(rens.map(r=>r[1]));
    const fs=names(a,b).filter(f=>a[f]!==b[f]&&!renDel.has(f)&&!renAdd.has(f));
    if(stat){
      const rows=[]; let addTot=0, delTot=0;
      for(const [o,n] of rens) rows.push({file:`${o} -> ${n}`,add:0,del:0,ren:1});
      for(const f of fs){
        const dl=diffLines(a[f],b[f]), add=dl.filter(x=>x.k==="+").length, del=dl.filter(x=>x.k==="-").length;
        addTot+=add; delTot+=del; rows.push({file:f,add,del,ren:0});
      }
      return {rows,addTot,delTot,count:rows.length};
    }
    const out=[];
    for(const [o,n] of rens) out.push(`이름 바꿈: ${o} -> ${n} (유사도 100%)`);
    for(const f of fs){
      out.push(`--- ${f in a?f:"(없음)"} / +++ ${f in b?f:"(지움)"}`);
      for(const x of diffLines(a[f],b[f])) if(x.k!==" ") out.push(`${x.k} ${x.t}`);
    }
    return out.join("\n")||"다른 점이 없어요.";
  }

  function blameFile(R,file){
    if(!R.head) fail("아직 커밋이 없어요.");
    const cur=R.tree(R.head); if(!(file in cur)) fail(`‘${file}’ 파일이 마지막 커밋에 없어요.`);
    // 첫 부모 사슬을 오래된 순으로 따라가며 각 줄의 최초/최근 작성 커밋 추적
    const chain=[]; let p=R.head; while(p){ chain.unshift(R.db[p]); p=R.db[p].parents[0]; }
    let owners=[]; // [{line,id,author,date}]
    let prevText=undefined;
    for(const c of chain){
      const nextText=c.tree[file];
      if(nextText===prevText) continue;
      const dl=diffLines(prevText,nextText), nextOwners=[]; let oi=0;
      for(const d of dl){
        if(d.k===" "){ nextOwners.push(owners[oi++]); }
        else if(d.k==="-"){ oi++; }
        else { nextOwners.push({line:d.t,id:c.id,author:c.author,date:c.date}); }
      }
      owners=nextOwners; prevText=nextText;
    }
    return owners;
  }

  const words=s=>(s.match(/(?:[^\s"']*(?:"[^"]*"|'[^']*'))+[^\s"']*|[^\s"']+/g)||[]).map(w=>w.replace(/^(["'])(.*)\1$/,"$2").replace(/=(["'])(.*)\1$/,"=$2"));
  const CMDS={
    config(R,a){
      if(a[0]==="--list"||a[0]==="-l") return `user.name=${R.config.name||"(비어 있음)"}\nuser.email=${R.config.email||"(비어 있음)"}`;
      const p=a.filter(x=>x!=="--global"&&x!=="--local");
      if(p[0]==="user.name"){ if(p[1]){ R.config.name=p.slice(1).join(" "); return `작성자 이름을 ‘${R.config.name}’로 적었어요.`; } return R.config.name||"(비어 있음)"; }
      if(p[0]==="user.email"){ if(p[1]){ R.config.email=p[1]; return `이메일을 ‘${R.config.email}’로 적었어요.`; } return R.config.email||"(비어 있음)"; }
      fail('user.name이나 user.email을 적어 주세요. 예: git config user.name "새봄"');
    },
    status(R){
      const h=R.tree(R.head), st=R.stagedList(), un=R.unstagedList(), ut=R.untrackedList();
      const rens=pairRenames(h,R.index), renDel=new Set(rens.map(r=>r[0])), renAdd=new Set(rens.map(r=>r[1]));
      const o=[`On branch ${R.at.b||"detached"}`];
      if(st.length){
        const items=[...rens.map(([x,y])=>`이름 바꿈: ${x} -> ${y}`),...st.filter(f=>!renDel.has(f)&&!renAdd.has(f)).map(f=>(!(f in h)?"새 파일: ":!(f in R.index)?"지움: ":"고침: ")+f)];
        o.push("커밋할 변경: "+items.join(", "));
      }
      if(un.length) o.push("담지 않은 변경: "+un.map(f=>(f in R.work?"고침: ":"지움: ")+f).join(", "));
      if(ut.length) o.push("새 파일(추적 안 함): "+ut.join(", "));
      if(!st.length&&!un.length&&!ut.length) o.push("nothing to commit, working tree clean");
      return o.join("\n");
    },
    add(R,a){
      if(!a.length) fail("무엇을 담을지 적어 주세요. 예: git add 메뉴.txt");
      const all=names(R.work,R.index), dot=a.includes(".")||a.includes("-A");
      const list=dot?all.filter(f=>(f in R.index)||!isIgnored(f,R.work)):a.filter(x=>!x.startsWith("-"));
      for(const f of list){
        if(!all.includes(f)) fail(`‘${f}’ 파일이 없어요.`);
        if(!dot&&!(f in R.index)&&isIgnored(f,R.work)) fail(`‘${f}’은 .gitignore에 적혀 있어 담기지 않았어요.`);
        if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f];
      }
      return "";
    },
    rm(R,a){
      const cached=a.includes("--cached"), fs=a.filter(x=>!x.startsWith("-"));
      if(!fs.length) fail("뺄 파일 이름을 적어 주세요. 예: git rm --cached .env");
      for(const f of fs){
        if(!(f in R.index)) fail(`‘${f}’은 Git이 추적하고 있지 않아요.`);
        delete R.index[f]; if(!cached) delete R.work[f];
      }
      return fs.map(f=>`rm '${f}'`).join("\n")+(cached?"\n(내 폴더의 파일은 그대로 남겼어요)":"");
    },
    restore(R,a){
      const st=a.includes("--staged"), l=a.filter(x=>x!=="--staged"&&x!=="--"), h=R.tree(R.head);
      if(!l.length) fail("되돌릴 파일을 적어 주세요. 예: git restore --staged 메뉴.txt");
      const from=st?h:R.index, to=st?R.index:R.work, all=l.includes(".")?names(R.index,st?h:{}):l;
      for(const f of all){
        if(!(f in R.index)&&!(f in h)) fail(`‘${f}’은 Git이 아직 모르는 파일이에요.`);
        if(f in from) to[f]=from[f]; else if(st) delete to[f]; else fail(`‘${f}’은 담아 둔 내용이 없어요.`);
      }
      return "";
    },
    commit(R,a){
      if(R.needConfig&&(!R.config.name||!R.config.email)) fail('먼저 이름과 이메일을 적어 주세요.\n예: git config user.name "새봄"');
      const all=/^-a/.test(a[0]||""), amend=a.includes("--amend"), noEdit=a.includes("--no-edit");
      const msgs=[]; for(let i=0;i<a.length;i++) if(/^-a?m$/.test(a[i])&&a[i+1]) msgs.push(a[i+1]);
      if(all) for(const f of names(R.index)) if(f in R.work) R.index[f]=R.work[f]; else delete R.index[f];
      if(amend){
        const o=R.db[R.head]||fail("고칠 커밋이 없어요.");
        const title=msgs[0]||(noEdit?o.msg:undefined); if(!title) fail('새 메시지를 적거나 --no-edit을 붙여 주세요.');
        const c=R.put(title,R.index,o.parents,{body:msgs[1]||o.body,salt:"amend"+R.ref.length});
        R.move(c,"commit (amend)"); return `[${R.at.b||"detached"} ${c}] ${title}`;
      }
      const msg=msgs[0]; if(!msg) fail('메시지를 적어 주세요. 예: git commit -m "메뉴 추가"');
      if(same(R.index,R.tree(R.head))) fail("담아 둔 변경이 없어요. 먼저 git add 하세요.");
      const c=R.put(msg,R.index,R.head?[R.head]:[],{body:msgs[1]||""});
      R.move(c,"commit: "+msg); return `[${R.at.b||"detached"} ${c}] ${msg}`;
    },
    diff(R,a){
      const st=a.includes("--staged")||a.includes("--cached"), stat=a.includes("--stat");
      const pos=a.filter(x=>!x.startsWith("-"));
      let x, y;
      if(pos.length>=2){ x=R.tree(R.find(pos[0])); y=R.tree(R.find(pos[1])); R.lastDiff="commits"; }
      else if(st){ x=R.tree(R.head); y=R.index; R.lastDiff="staged"; }
      else { x=R.index; y=R.work; R.lastDiff="work"; }
      if(stat){
        const s=diffTrees(x,y,{stat:true});
        if(!s.count) return "다른 점이 없어요.";
        const lines=s.rows.map(r=>r.ren?` ${r.file} | 이름 바꿈 (0줄)`:` ${r.file} | ${r.add+r.del} ${"+".repeat(Math.min(8,r.add))}${"-".repeat(Math.min(8,r.del))}`);
        lines.push(` 파일 ${s.count}개 바뀜, +${s.addTot}줄, -${s.delTot}줄`);
        return lines.join("\n");
      }
      return diffTrees(x,y,{stat:false});
    },
    log(R,a){
      if(!R.head) fail("아직 커밋이 없어요.");
      const oneline=a.includes("--oneline"), graphOn=a.includes("--graph");
      let grep=null, since=null, lim=99, file=null;
      for(let i=0;i<a.length;i++){
        if(a[i]==="--grep"&&a[i+1]) grep=a[++i];
        else if(a[i].startsWith("--grep=")) grep=a[i].slice(7).replace(/^["']|["']$/g,"");
        else if(a[i]==="--since"&&a[i+1]) since=a[++i];
        else if(a[i].startsWith("--since=")) since=a[i].slice(8).replace(/^["']|["']$/g,"");
        else if(a[i]==="-n"&&a[i+1]) lim=+a[++i];
        else if(/^-\d+$/.test(a[i])) lim=+a[i].slice(1);
        else if(a[i]==="--"&&a[i+1]) file=a[++i];
        else if(!a[i].startsWith("-")&&!file) file=a[i];
      }
      let list=[...R.past(R.head)].sort((x,y)=>R.db[y].n-R.db[x].n).map(id=>R.db[id]);
      if(file) list=list.filter(c=>c.tree[file]!==R.tree(c.parents[0])[file]);
      if(grep) list=list.filter(c=>(c.msg+" "+c.body).includes(grep));
      if(since) list=list.filter(c=>c.date>=since);
      list=list.slice(0,lim);
      if(!list.length) return "조건에 맞는 커밋이 없어요.";
      return list.map(c=>{
        const pre=graphOn?(c.parents.length>1?"* ":c.id===R.head?"* ":"| * "):"";
        if(oneline) return `${pre}${c.id} ${c.msg}`;
        return `commit ${c.id}\nAuthor: ${c.author} <${c.email}>\nDate:   ${c.date}\n    ${c.msg}${c.body?"\n    "+c.body:""}`;
      }).join(oneline?"\n":"\n\n");
    },
    show(R,a){
      const c=R.db[R.find(a[0]||"HEAD")], p=R.tree(c.parents[0]);
      return `commit ${c.id}\nAuthor: ${c.author} <${c.email}>\nDate:   ${c.date}\n    ${c.msg}\n${diffTrees(p,c.tree)}`;
    },
    blame(R,a){
      if(!a[0]) fail("확인할 파일을 적어 주세요. 예: git blame 메뉴.txt");
      const rows=blameFile(R,a[0]);
      return rows.map((r,i)=>`${r.id} (${r.author} ${r.date} ${i+1}) ${r.line}`).join("\n");
    }
  };

  function sh1(R,line){
    const raw=line.trim(), w=words(raw), out=t=>t?[{c:"out",t}]:[]; if(!w.length) return [];
    try{
      const e=/^echo\s+(.*?)\s*(>>?)\s*(\S+)$/.exec(raw);
      if(e){
        const val=words(e[1]).join(" "), f=e[3];
        if(e[2]===">>"&&f in R.work&&R.work[f]!=="") R.work[f]=R.work[f]+"\n"+val; else R.work[f]=val;
        return [];
      }
      if(w[0]==="touch"){ if(!w[1]) fail("파일 이름을 적어 주세요."); if(!(w[1] in R.work)) R.work[w[1]]=""; return []; }
      if(w[0]==="mkdir"){ if(!w[1]) fail("폴더 이름을 적어 주세요."); R.dirs.add(w[1].replace(/\/$/,"")); return []; }
      if(w[0]==="mv"){ if(!w[1]||!w[2]) fail("예: mv 옛이름 새이름"); if(!(w[1] in R.work)) fail(`‘${w[1]}’ 파일이 없어요.`); R.work[w[2]]=R.work[w[1]]; delete R.work[w[1]]; return []; }
      if(w[0]==="ls"){ const all=[...names(R.work),...[...R.dirs].filter(d=>!names(R.work).some(f=>f.startsWith(d+"/"))).map(d=>d+"/")].sort(); return out(all.join("  ")||"(빈 폴더)"); }
      if(w[0]==="cat") return out(R.work[w[1]]??fail(`‘${w[1]??""}’ 파일이 없어요.`));
      if(w[0]==="rm"){ if(!(w[1] in R.work)) fail(`‘${w[1]??""}’ 파일이 없어요.`); delete R.work[w[1]]; return []; }
      if(w[0]==="clear") return null;
      if(w[0]!=="git") fail(`‘${w[0]}’는 여기서 쓸 수 없어요.`);
      if(!w[1]||!Object.hasOwn(CMDS,w[1])) fail(`git: '${w[1]||""}' 명령은 이 레슨에서 쓰지 않아요.`);
      return out(CMDS[w[1]](R,w.slice(2)));
    }catch(x){ if(!(x instanceof Fail)) throw x; return [{c:"err",t:x.message}]; }
  }

  const makeRepo=(opts,...cmds)=>{ const R=new Repo1(opts); for(const c of cmds){ if(typeof c==="function") c(R); else for(const l of sh1(R,c)) if(l.c==="err") throw new Error(c+": "+l.t); } return R; };
  const run1=(S,v)=>{ if(!v.trim()) return; const o=sh1(S.R,v); if(o===null){ S.log=[]; return; } S.log.push({c:"cmd",t:v},...o); if(S.log.length>50) S.log=S.log.slice(-50); S.hist.push(v); S.lastCmd=v.trim(); };
  const used1=(S,re)=>S.hist.some(c=>re.test(c));
  const hands1=(S,list,done,hint,actName="run1")=>`<style>.term .log{max-height:74px}.picks.code button{padding:4px 8px;font-size:12.5px}#body code{white-space:nowrap}</style>${term(S.log,actName)}<div class="picks code">${list.map(t=>`<button type="button" data-run="${actName}" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div><p class="${done?"ok-msg":""}" style="margin-top:8px">${done||hint}</p>`;

  /* ───────── 공통 장면: 세 자리 선반(파일 블록이 선반 사이를 이동!) ───────── */
  function shelvesScene(R,{highlight=null,gate=false,bridge=null,extraB=[],extraL=[]}={}){
    const h=R.tree(R.head), all=names(h,R.index,R.work).slice(0,4);
    const XS=[-230,0,230], namesZ=["작업 폴더","담는 곳","저장소"], ms=["steel","sun","acc"], bars=["#35445f","#8a5a14","#24304a"];
    const B=[], L=[], W=[];
    const sh=XS.map((cx,i)=>{ const b=part("git1Shelf","sh"+i,cx,0,{m:ms[i],bar:bars[i],st:i===1&&R.stagedList().length?"busy":"ok"}); B.push(b); L.push(under(b,namesZ[i],{tone:i===2?"":"mute"})); return b; });
    const hasStaged=R.stagedList().length>0, hasUn=R.unstagedList().length>0||R.untrackedList().length>0;
    W.push({...link(sh[0],sh[1]),tone:bridge==="work"?"sun":"road",flow:hasUn?go2(1.8,"sun",1):null});
    W.push({...link(sh[1],sh[2]),tone:bridge==="staged"?"acc":"road",flow:hasStaged?go2(1.8,"acc",1):null});
    if(gate){
      const g=part("safe","gate",-115,-145,{w:54,d:46,h:54,icon:"shield",m:"sun"});
      B.push(g); L.push(above(g,".gitignore",{tone:"sun",dy:-20}));
    }
    all.forEach((f,j)=>{
      const inW=f in R.work, inI=f in R.index, inH=f in h, ig=!inI&&inW&&isIgnored(f,R.work);
      const stg=inI!==inH||(inI&&inH&&R.index[f]!==h[f]);
      const wrk=inW!==inI||(inW&&inI&&R.work[f]!==R.index[f]);
      const y=-78+j*54, short=fit(f,118,14), preview=inW?fit(linesOf(R.work[f])[0]||"(빈 파일)",118,11):"(지움)";
      // 핵심 파일 블록: 같은 id("mv_"+f)가 작업 폴더 → 담는 곳 → 저장소 사이를 실제로 이동해요
      let shelfIdx=2, m="green", tab="green", icon=null, sub=preview;
      if(ig){ shelfIdx=0; m="off"; tab="off"; icon="lock"; sub="무시됨"; }
      else if(wrk&&!stg){ shelfIdx=0; m="sun"; tab="sun"; sub=inI?"고침":"새 파일"; }
      else if(stg){ shelfIdx=1; m="acc"; tab="acc"; sub=!inH?"새로 담음":!inI?"지움 담음":"담아 둠"; }
      else { shelfIdx=2; m="white"; tab="green"; sub="저장됨"; }
      if(highlight===f){ m="sun"; tab="bad"; }
      const hit=highlight!==null?["fidx",j]:undefined;
      B.push(part("git1File","mv_"+f,XS[shelfIdx],y,{z:16,m,tab,title:short,sub,icon,hit}));
      // 이미 저장된 옛 판이 따로 있으면 저장소에 옅은 사본 유지
      if(inH&&shelfIdx<2){
        B.push(part("git1File","hd_"+f,XS[2],y,{z:16,m:"off",tab:"steel",title:short,sub:"이전 판"}));
      }
      // 담고 나서 또 고친 경우 작업 폴더에 새 고침 표시
      if(stg&&wrk&&inW){
        B.push(part("git1File","wk_"+f,XS[0],y,{z:16,m:"sun",tab:"sun",title:short,sub:"또 고침"}));
      }
    });
    // 빈 폴더 표시
    let di=0;
    for(const d of R.dirs){
      if(!names(R.work).some(f=>f.startsWith(d+"/"))){
        const y=-78+(all.length+di++)*54;
        B.push(part("pad","dir_"+d,XS[0],y,{z:16,w:156,d:42,h:12,m:"off",text:d+"/ (빈 폴더)"}));
      }
    }
    return {B:[...B,...extraB],L:[...L,...extraL],W,V:[[-310,-120,0],[310,130,60]]};
  }

  /* ───────── 커밋 블록 사슬 ───────── */
  function chainScene(commits,{y=0,sp=140,pick=-1,pick2=-1,marks={},labelFn,hitKey,byIndex=false}={}){
    const n=commits.length, x0=-(n-1)*sp/2, B=[], L=[], W=[];
    const bs=commits.map((c,i)=>{
      const isP=i===pick, isP2=i===pick2, mk=marks[c.id];
      const m=mk?.m||(isP?"sun":isP2?"acc":i===n-1?"navy":"steel");
      const b=part("git1Commit",byIndex?"cm_"+i:"cm_"+c.id,x0+i*sp,y,{m,code:c.id,title:fit(c.msg,82,13),faded:mk?.faded,st:mk?.st,hit:hitKey?[hitKey,i]:undefined});
      B.push(b);
      if(labelFn){ const lb=labelFn(c,i,b); if(lb) L.push(lb); }
      return b;
    });
    for(let i=1;i<bs.length;i++) W.push({...link(bs[i],bs[i-1]),arrow:1,tone:i===pick||i===pick2?"sun":"solid"});
    return {B,L,W,bs};
  }

  const mkLesson=o=>({legend:NOTE,...o,init:()=>({step:0,R:new Repo1(),log:[],hist:[],lastCmd:"",...(o.vars||{})}),enter:S=>{ S.log=[]; S.hist=[]; S.lastCmd=""; S.R=(o.steps[S.step].repo||(()=>new Repo1()))(); Object.assign(S,o.vars||{}); },acts:{run1,...(o.acts||{})}});

  /* ═══════════════════════════════════════════════════════
     0. 기존 KEEP["commit"] 확장 (6단계 → 8단계)
     ═══════════════════════════════════════════════════════ */
  {
    const baseCommit=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"','echo 김밥 3500 > 메뉴.txt','echo 9시 > 시간.txt','echo 장보기 > 메모.txt');
    const noCfgRepo=()=>makeRepo({noConfig:true},'echo 어서오세요 > 인사.txt','git add 인사.txt');
    more(KEEP["commit"],{
      acts:{run1},
      goals:[["원하는 파일만 골라 담고 빼기",0],["작성자 이름과 이메일 적기",1]],
      steps:[
        {n:"골라 담기",k:"직접 해보기",h:"원하는 파일만 골라 담고 빼요",legend:NOTE,repo:baseCommit,
         b:`<p><b>메뉴.txt</b>만 골라 담아요. <b>메모.txt</b>는 <code>restore --staged</code>로 빼고 커밋해요.</p>`,
         c:S=>{
           const h=S.R.tree(S.R.head), ok=S.R.head&&h["메뉴.txt"]==="김밥 3500"&&h["시간.txt"]==="10시"&&!("메모.txt" in h);
           return hands1(S,["git add 메뉴.txt","git add 메모.txt","git restore --staged 메모.txt",'git commit -m "가격 수정"'],ok&&"<b>성공!</b> 메뉴.txt만 찍었어요.","메뉴.txt만 남기고 커밋해 보세요.");
         },
         r:`파일 이름으로 골라 담으면 관련 없는 파일이 섞이지 않아요.`,
         hud:S=>[["안 담은 변경",S.R.unstagedList().length+S.R.untrackedList().length+"개",0],["담아 둔 변경",S.R.stagedList().length+"개",1],["커밋",S.R.reach().size+"개",0]],
         scene:S=>shelvesScene(S.R)},
        {n:"누가 찍었나",k:"직접 해보기",h:"이름과 이메일을 먼저 적어요",legend:NOTE,repo:noCfgRepo,
         b:`<p>처음 커밋하려면 <b>이름과 이메일</b>을 적어야 해요. 커밋 사진마다 누가 찍었는지 서명이 남아요.</p>`,
         c:S=>{
           const ok=!!S.R.head&&!!S.R.config.name&&!!S.R.config.email;
           return hands1(S,['git config user.name "새봄"','git config user.email "a@b.kr"','git commit -m "인사 추가"',"git log"],ok&&"<b>작성자가 찍혔어요!</b> <code>git log</code>에 이름과 날짜가 나와요.","이름과 이메일을 적은 뒤 커밋해 보세요.");
         },
         r:`새 컴퓨터에서 <code>--global</code>로 한 번만 적어 두면 모든 저장소에 쓰여요.`,
         hud:S=>[["작성자",S.R.config.name||"비어 있음",S.R.config.name?0:1],["이메일",S.R.config.email||"비어 있음",0],["커밋",S.R.reach().size+"개",1]],
         scene:S=>{
           const hasName=!!S.R.config.name, hasMail=!!S.R.config.email, committed=!!S.R.head;
           const me=part("person","me",-260,0,{h:68,m:hasName?"acc":"off"}), lap=part("laptop","lap",-80,0,{ui:hasName&&hasMail?"web":"wait",text:hasName?S.R.config.name:"?",fs:17});
           const cm=part("git1Commit","cm",165,0,{m:committed?"sun":"off",faded:!committed,code:committed?S.R.head:"-------",title:committed?"인사말 추가":"커밋 대기",st:committed?"ok":"off"});
           const ck=part("clock","ck",165,-135,{t:committed?.35:0,w:62,d:62,h:74});
           return {B:[me,lap,cm,ck],L:[under(me,hasName?S.R.config.name:"이름 없음",{tone:hasName?"ok":"bad"}),above(lap,hasMail?S.R.config.email:"이메일 비어 있음",{tone:hasMail?"sun":"mute"}),under(cm,committed?"작성자 서명 완료":"설정 후 커밋 가능",{tone:committed?"ok":"mute"})],W:[{...link(me,lap),flow:hasName?go2(1.4,"sun",1):null},{...link(lap,cm),arrow:1,flow:committed?go2(1.2,"green",2):null}]};
         }}
      ]
    });
  }

  /* ═══════════════════════════════════════════════════════
     1. DIFFS (id: "diff", title: "무엇이 바뀌었나"), 7단계
     ═══════════════════════════════════════════════════════ */
  const DIFFS=(()=>{
    const rStatus=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"','echo 김밥 3500 > 메뉴.txt','git add 메뉴.txt','echo 9시 > 시간.txt','echo 식혜 2000 > 후식.txt');
    const rDiff=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','echo 우동 5000 >> 메뉴.txt','git add .','git commit -m "메뉴 작성"','echo 김밥 3500 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','echo 우동 5000 >> 메뉴.txt','echo 떡볶이 4000 >> 메뉴.txt');
    const rStaged=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','git add .','git commit -m "메뉴 시작"','echo 김밥 3500 > 메뉴.txt');
    const rFour=()=>makeRepo({},
      'echo 김밥 3000 > 메뉴.txt','git add .','git commit -m "김밥 시작"',
      'echo 라면 4500 >> 메뉴.txt','git add .','git commit -m "라면 추가"',
      'echo 10시 > 시간.txt','git add .','git commit -m "시간 등록"',
      'echo 김밥 3500 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','echo 9시 > 시간.txt','git add .','git commit -m "가격과 시간 수정"'
    );
    const rStat=()=>makeRepo({},
      'echo 김밥 3000 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','echo 10시 > 시간.txt','echo 어서오세요 > 안내.txt','git add .','git commit -m "가게 기본"',
      'echo 김밥 3500 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','echo 떡볶이 4000 >> 메뉴.txt','echo 9시 > 시간.txt','echo 어서오세요 > 안내.txt','echo 포장 가능 >> 안내.txt','echo 배달 가능 >> 안내.txt'
    );
    const rRename=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','git add .','git commit -m "메뉴 등록"');
    const ST_FILES=["메뉴.txt","시간.txt","후식.txt"];
    const ST_INFO=[
      ["담은 변경","이미 <code>git add</code>로 담는 곳에 올려 뒀어요. 지금 커밋하면 이 고침이 저장돼요."],
      ["안 담은 변경","작업 폴더에서만 고쳤어요. 아직 담지 않아서 커밋해도 빠지게 돼요."],
      ["새 파일","Git이 한 번도 추적한 적 없는 파일이에요. 담기 전에는 기록에 들어가지 않아요."]
    ];
    return mkLesson({id:"diff",title:"무엇이 바뀌었나",sub:"커밋하기 전에 어떤 파일의 어느 줄이 달라졌는지 꼼꼼히 견줘 봐요.",key:"status diff staged cached stat rename 변경 비교",
      vars:{fidx:0,c1:0,c2:3},
      goals:[["status 세 갈래 읽기",0],["+와 -로 바뀐 줄 읽기",1],["담은 변경만 견주기(--staged)",2],["두 커밋 사이 비교",3],["줄 수 합계와 이름 바꿈",5]],
      hud:S=>{
        if(S.step===0) return [["고른 파일",ST_FILES[S.fidx],1],["상태",ST_INFO[S.fidx][0],1]];
        if(S.step===1){ const s=diffTrees(S.R.index,S.R.work,{stat:true}); return [["더한 줄",`+${s.addTot}줄`,1],["뺀 줄",`-${s.delTot}줄`,1]]; }
        if(S.step===2){ const u=diffTrees(S.R.index,S.R.work,{stat:true}), st=diffTrees(S.R.tree(S.R.head),S.R.index,{stat:true}); return [["안 담은 줄",`+${u.addTot} -${u.delTot}`,0],["담아 둔 줄",`+${st.addTot} -${st.delTot}`,1]]; }
        if(S.step===3){ const cs=[...S.R.past(S.R.head)].reverse(), a=Math.min(S.c1,S.c2), b=Math.max(S.c1,S.c2), s=diffTrees(S.R.tree(cs[a]),S.R.tree(cs[b]),{stat:true}); return [["견주는 구간",`${a+1}번 → ${b+1}번`,0],["더한 / 뺀 줄",`+${s.addTot} / -${s.delTot}`,1]]; }
        if(S.step===4) return [["비교 단위","줄(Line)",1]];
        if(S.step===5){ const s=diffTrees(S.R.index,S.R.work,{stat:true}), s2=diffTrees(S.R.tree(S.R.head),S.R.index,{stat:true}); return [["안 담은 합계",`+${s.addTot} -${s.delTot}`,0],["담은 합계",`+${s2.addTot} -${s2.delTot}`,1]]; }
        const rens=pairRenames(S.R.tree(S.R.head),S.R.index);
        return [["이름 바꿈 감지",rens.length?`${rens[0][0]} → ${rens[0][1]}`:"아직 없음",1]];
      },
      steps:[
        {n:"세 갈래",k:"직접 해보기",h:"status는 파일을 세 갈래로 나눠요",repo:rStatus,
         b:`<p><code>git status</code>는 지금 폴더의 변화를 <b>담은 변경</b>, <b>안 담은 변경</b>, <b>새 파일</b> 세 묶음으로 알려 줘요. 파일을 골라 자리를 확인해 봐요.</p>`,
         c:S=>ctl(picks("어느 파일을 짚어 볼까요?","fidx",ST_FILES,S.fidx))+`<p><b>${ST_FILES[S.fidx]}</b>: <b>${ST_INFO[S.fidx][0]}</b>이에요. ${ST_INFO[S.fidx][1]}</p>`,
         r:`<code>git status -s</code>를 치면 짧게 한 줄씩 나와요. A는 새로 담음, M은 고침, ??는 새 파일이에요.`,
         scene:S=>shelvesScene(S.R,{highlight:ST_FILES[S.fidx]})},
        {n:"줄 비교",k:"직접 해보기",h:"+와 -로 바뀐 줄을 읽어요",repo:rDiff,
         b:`<p><code>git diff</code>는 아직 담지 않은 바뀐 줄을 보여 줘요. <code>-</code>는 빠진 옛 줄, <code>+</code>는 들어온 새 줄이에요.</p>`,
         c:S=>hands1(S,["git diff","echo 우동 5500 >> 메뉴.txt","git diff","git status"],used1(S,/git diff/)&&"<b>줄마다 바뀐 곳이 한눈에 보여요!</b> -는 사라진 줄, +는 새로 생긴 줄이에요.","먼저 <code>git diff</code>를 쳐서 바뀐 줄을 읽어 보세요."),
         scene:S=>{
           const dl=diffLines(S.R.index["메뉴.txt"],S.R.work["메뉴.txt"]), add=dl.filter(x=>x.k==="+").length, del=dl.filter(x=>x.k==="-").length;
           const a=part("git1File","old",-240,0,{w:162,d:68,h:24,m:"steel",tab:"navy",title:"메뉴.txt (담은 판)",sub:`${linesOf(S.R.index["메뉴.txt"]).length}줄`});
           const b=part("git1File","new",240,0,{w:162,d:68,h:24,m:"sun",tab:"sun",title:"메뉴.txt (폴더 판)",sub:`${linesOf(S.R.work["메뉴.txt"]).length}줄`});
           const m=part("monitor","mon",0,-20,{w:148,d:64,h:118,text:`+${add} / -${del}`,fs:22,st:add||del?"busy":"ok"});
           const ba=part("bar","ba",-42,105,{w:44,d:44,h:Math.max(8,add*30),m:"green",grow:1}), bd=part("bar","bd",42,105,{w:44,d:44,h:Math.max(8,del*30),m:"bad",grow:1});
           return {B:[a,m,b,ba,bd],L:[under(a,"담아 둔 내용"),above(m,"git diff 결과",{tone:"sun"}),under(b,"작업 폴더 내용"),under(ba,`+${add}줄`,{tone:"ok"}),under(bd,`-${del}줄`,{tone:"bad"})],W:[{...link(a,m),flow:go2(1.6,"acc",1)},{...link(b,m,{back:1}),flow:go2(1.6,"sun",1)}]};
         }},
        {n:"담은 차이",k:"직접 해보기",h:"담은 것은 --staged로 견줘요",repo:rStaged,
         b:`<p><code>git add</code>로 담으면 그냥 <code>git diff</code>에는 안 나와요. 담은 내용과 마지막 커밋은 <code>--staged</code>로 견줘요.</p>`,
         c:S=>hands1(S,["git diff","git add 메뉴.txt","git diff","git diff --staged"],used1(S,/git add/)&&used1(S,/--staged|--cached/)&&"<b>차이를 확인했어요!</b> 커밋 전에는 <code>--staged</code>로 점검해요.","파일을 담은 뒤 <code>git diff</code>와 <code>--staged</code>를 견줘 보세요."),
         r:`<code>--cached</code>도 같은 뜻이에요. 담는 곳을 인덱스(캐시)라고도 불러요.`,
         scene:S=>shelvesScene(S.R,{bridge:S.R.lastDiff==="staged"?"staged":S.R.lastDiff==="work"?"work":null})},
        {n:"두 커밋",k:"직접 해보기",h:"두 커밋 사이를 바로 견줘요",repo:rFour,
         b:`<p><code>git diff 커밋1 커밋2</code>처럼 두 시점을 고르면 그사이에 쌓인 모든 변화를 한 번에 보여 줘요.</p>`,
         c:S=>{
           const cs=[...S.R.past(S.R.head)].reverse(), labels=["1. 김밥","2. 라면","3. 시간","4. 수정"];
           const a=Math.min(S.c1,S.c2), b=Math.max(S.c1,S.c2), out=diffTrees(S.R.tree(cs[a]),S.R.tree(cs[b]));
           return ctl(picks("앞 커밋","c1",labels,S.c1)+picks("뒤 커밋","c2",labels,S.c2))+`<div class="term" style="margin-top:8px"><div class="log" style="max-height:76px"><div class="cmd"><i>$</i> git diff ${cs[a]} ${cs[b]}</div><div class="out">${esc(out)}</div></div></div>`;
         },
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]);
           const a=Math.min(S.c1,S.c2), b=Math.max(S.c1,S.c2), s=diffTrees(cs[a].tree,cs[b].tree,{stat:true});
           const ch=chainScene(cs,{sp:155,pick:b,pick2:a,labelFn:(c,i,box)=>i===a?above(box,"기준",{tone:"sun"}):i===b?above(box,"견줄 곳",{tone:"ok"}):under(box,`${i+1}번`)});
           const A=a!==b?[{id:"cmp",from:ch.bs[a].id,to:ch.bs[b].id,w:.22}]:[];
           return {B:ch.B,L:[...ch.L,{id:"sum",x:0,y:-125,z:60,dy:0,text:a===b?"같은 커밋이에요":`바뀐 파일 ${s.count}개 · +${s.addTot} -${s.delTot}`,tone:"sun"}],W:ch.W,A,V:[[-260,-130,0],[260,90,90]]};
         }},
        {n:"줄 단위",k:"개념",h:"Git은 글자를 줄 단위로 견줘요",
         b:`<p>Git은 글자 하나가 아니라 <b>줄마다</b> 비교해요. 한 줄 속 글자 하나만 고쳐도 그 줄 전체가 빠지고 새 줄이 들어온 것으로 보여요.</p><p>그래서 코드를 여러 줄로 잘 나눠 두면 바뀐 곳을 훨씬 쉽게 찾고, 여럿이 고쳐도 덜 부딪혀요.</p>`,
         r:`사진이나 압축 파일 같은 이진 파일은 줄이 없어서 diff로 읽기 어렵고, 고칠 때마다 새 파일처럼 저장돼요.`,
         scene:()=>{
           const a=part("git1Shelf","g0",-175,0,{w:210,d:185,m:"steel",bar:"#2f7d46"}), b=part("git1Shelf","g1",175,0,{w:210,d:185,m:"steel",bar:"#b4412f"});
           const fA=[part("git1File","la0",-175,-50,{z:16,w:176,d:36,h:14,m:"white",tab:"green",title:"1줄: 김밥 3000"}),part("git1File","la1",-175,0,{z:16,w:176,d:36,h:14,m:"sun",tab:"sun",title:"2줄: 라면 4500 → 5000"}),part("git1File","la2",-175,50,{z:16,w:176,d:36,h:14,m:"white",tab:"green",title:"3줄: 우동 5000"})];
           const fB=[part("git1File","lb0",175,0,{z:16,w:176,d:76,h:20,m:"bad",tab:"bad",title:"한 줄에 모두 몰아 씀",sub:"한 글자 고쳐도 전체 바뀜"})];
           return {B:[a,b,...fA,...fB],L:[under(a,"여러 줄: 1줄만 바뀜",{tone:"ok"}),under(b,"한 줄: 전체가 바뀜",{tone:"bad"})]};
         }},
        {n:"줄 수 합계",k:"직접 해보기",h:"--stat으로 바뀐 크기를 재요",legend:SIM,repo:rStat,
         b:`<p>파일이 여러 개 바뀌었을 때 <code>--stat</code>을 붙이면 파일마다 <b>더한 줄과 뺀 줄 합계</b>를 한눈에 요약해 줘요.</p>`,
         c:S=>hands1(S,["git diff --stat","git add 안내.txt","git diff --staged --stat","git diff --stat"],used1(S,/--stat/)&&"<b>바뀐 크기가 숫자로 정리됐어요!</b> 큰 변경을 훑을 때 아주 편해요.","<code>git diff --stat</code>으로 세 파일의 변경 합계를 계산해 보세요."),
         scene:S=>{
           const s=S.R.lastDiff==="staged"?diffTrees(S.R.tree(S.R.head),S.R.index,{stat:true}):diffTrees(S.R.index,S.R.work,{stat:true});
           const fs=["메뉴.txt","시간.txt","안내.txt"], map=Object.fromEntries(s.rows.map(r=>[r.file,r]));
           const B=[], L=[];
           fs.forEach((f,i)=>{
             const r=map[f]||{add:0,del:0}, cx=-190+i*190;
             const p=part("pad","p"+i,cx,10,{w:140,d:100,h:8});
             const b1=part("bar","a"+i,cx-28,10,{z:8,w:42,d:44,h:Math.max(4,r.add*36),m:"green",grow:1});
             const b2=part("bar","d"+i,cx+28,10,{z:8,w:42,d:44,h:Math.max(4,r.del*36),m:"bad",grow:1});
             B.push(p,b1,b2);
             L.push(under(p,f,{tone:r.add||r.del?"":"mute"}),{id:"st_"+i,x:cx,y:10,z:8+Math.max(b1.h,b2.h),dy:-26,text:`+${r.add} -${r.del}`,tone:r.add||r.del?"sun":"mute"});
           });
           return {B,L,V:[[0,0,150]]};
         }},
        {n:"이름 바꿈",k:"직접 해보기",h:"내용이 같으면 이름 바꿈으로 알아요",repo:rRename,
         b:`<p>이름을 바꾸고 <code>git add .</code>로 담으면, Git이 같은 내용을 알아보고 <b>이름 바꿈</b>으로 묶어요.</p>`,
         c:S=>{
           const ren=pairRenames(S.R.tree(S.R.head),S.R.index).length>0;
           return hands1(S,["mv 메뉴.txt 차림표.txt","git add .","git status","git diff --staged --stat"],ren&&"<b>이름 바꿈으로 알아봤어요!</b> 유사도 100%로 묶였어요.","이름을 바꾼 뒤 <code>git add .</code>와 <code>git status</code>를 쳐 보세요.");
         },
         r:`이름 바꾸기와 내용 고치기는 따로 커밋해야 기록이 깔끔해요.`,
         scene:S=>{
           const moved=!("메뉴.txt" in S.R.work)&&("차림표.txt" in S.R.work), ren=pairRenames(S.R.tree(S.R.head),S.R.index).length>0;
           const sh=shelvesScene(S.R);
           if(ren) sh.L.push({id:"rn",x:0,y:-145,z:40,dy:0,text:"메뉴.txt → 차림표.txt (유사도 100%)",tone:"ok"});
           else if(moved) sh.L.push({id:"rn",x:-115,y:-145,z:40,dy:0,text:"아직 담기 전: 지움 + 새 파일",tone:"sun"});
           return sh;
         }}
      ]
    });
  })();

  /* ═══════════════════════════════════════════════════════
     2. MESSAGE (id: "message", title: "좋은 커밋 만들기"), 7단계
     ═══════════════════════════════════════════════════════ */
  const MESSAGE=(()=>{
    const rSplit=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 어서오세요 > 안내.txt','git add .','git commit -m "가게 시작"','echo 김밥 3000 > 메뉴.txt','echo 냉면 7000 >> 메뉴.txt','echo 어서 오세요 > 안내.txt');
    const rAmend=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','git add .','git commit -m "김밥 시작"','echo 라면 4500 >> 메뉴.txt','git add .','git commit -m "라먄 추가"','echo 라면 4500원 > 가격표.txt');
    const WHY_OPTS=["수정함","시간.txt를 9시로 바꿈","아침 손님이 많아 여는 시간을 9시로 당김"];
    const WHY_DESC=["무엇을 왜 고쳤는지 알 수 없어요. 기록을 뒤져도 도움이 안 돼요.","바뀐 값은 <code>git diff</code>로 이미 보여요. 이유를 더 적으면 좋아요.","<b>좋은 메시지예요!</b> 몇 달 뒤에 봐도 왜 바꿨는지 바로 떠올릴 수 있어요."];
    const CASES_MSG=[
      {diff:"- 배달비 2000\n+ 배달비 3000",opts:["고침","배달비 3000으로 변경","물가 상승에 맞춰 배달비를 3천 원으로 올림"],ans:2},
      {diff:"- 평일 할인 없음\n+ 평일 10% 할인",opts:["할인 추가함","한가한 평일 손님을 늘리려 10% 할인 추가","파일 업데이트"],ans:1},
      {diff:"- 마감 22시\n+ 마감 21시",opts:["야간 손님이 적어 마감 시간을 21시로 앞당김","21시로 수정","시간 바꿈"],ans:0}
    ];
    return mkLesson({id:"message",title:"좋은 커밋 만들기",sub:"나중에 돌아봐도 단번에 이해되는 커밋 크기와 메시지를 익혀요.",key:"커밋 메시지 amend add -p hunk 제목 본문",
      vars:{why:0,h1:1,h2:0,pDone:0,mi:0,m0:-1,m1:-1,m2:-1,mPick:-1},
      acts:{
        pCommit:S=>{
          if(!S.h1&&!S.h2){ S.pDone=-1; return; }
          const lines=["김밥 "+(S.h1?"3500":"3000"),"라면 4500",...(S.h2?["냉면 7000"]:[])];
          S.R.index["메뉴.txt"]=lines.join("\n");
          const msg=S.h1&&S.h2?"가격 수정과 냉면 추가(섞임)":S.h1?"김밥 가격을 3500원으로 수정":"여름 냉면 메뉴 추가";
          const c=S.R.put(msg,S.R.index,[S.R.head]); S.R.move(c,"commit: "+msg); S.pDone=S.h1&&S.h2?2:1;
        },
        pReset:S=>{ S.R=makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','git add .','git commit -m "메뉴 기본"'); S.R.work["메뉴.txt"]="김밥 3500\n라면 4500\n냉면 7000"; S.h1=1; S.h2=0; S.pDone=0; }
      },
      changed:(S,k)=>{
        if(k==="mPick"){ S["m"+S.mi]=S.mPick; }
      },
      goals:[["한 커밋에 한 가지 일만",0],["제목, 빈 줄, 본문 구조",1],["무엇보다 ‘왜’를 적기",2],["--amend와 일부 줄 담기(-p)",3],["작게 자주 찍기와 메시지 다듬기",5]],
      hud:S=>{
        if(S.step===0) return [["커밋 수",S.R.reach().size+"개",1],["안 담은 파일",S.R.unstagedList().length+"개",0]];
        if(S.step===1) return [["제목 권장 길이","25~30자 안팎",0]];
        if(S.step===2) return [["이유 설명",["없음","부족","분명함"][S.why],1]];
        if(S.step===3) return [["마지막 커밋",S.R.head,1],["메시지",fit(S.R.db[S.R.head].msg,110,13),0]];
        if(S.step===4) return [["조각 1 (오타)",S.h1?"담기(y)":"건너뜀(n)",S.h1],["조각 2 (신메뉴)",S.h2?"담기(y)":"건너뜀(n)",S.h2]];
        if(S.step===5) return [["추천 습관","작게 자주",1]];
        const mp=[S.m0,S.m1,S.m2], ok=CASES_MSG.filter((c,i)=>mp[i]===c.ans).length;
        return [["고른 상황",`${S.mi+1} / 3`,0],["좋은 메시지",`${ok} / 3`,1]];
      },
      steps:[
        {n:"하나씩",k:"직접 해보기",h:"한 커밋에는 한 가지 일만 담아요",repo:rSplit,
         b:`<p><b>안내.txt</b>(띄어쓰기 오타)와 <b>메뉴.txt</b>(냉면 추가)를 같이 고쳤어요. 둘을 파일별로 나눠 커밋 두 개로 찍어 봐요.</p>`,
         c:S=>{
           const ok=S.R.reach().size>=3&&!S.R.unstagedList().length&&!S.R.stagedList().length;
           return hands1(S,["git add 안내.txt",'git commit -m "안내 문구 오타 수정"',"git add 메뉴.txt",'git commit -m "냉면 메뉴 추가"'],ok&&"<b>두 일을 깔끔하게 나눠 찍었어요!</b> 나중에 냉면만 되돌리기도 쉬워요.","파일을 하나씩 담아 커밋 두 개로 나눠 보세요.");
         },
         scene:S=>shelvesScene(S.R)},
        {n:"제목과 본문",k:"개념",h:"제목 한 줄, 빈 줄, 그리고 본문",
         b:`<p>커밋 메시지는 맨 위 <b>제목 한 줄</b>로 핵심을 적고, 한 줄 비운 뒤 <b>본문</b>에 자세한 배경을 적어요. 목록을 짧게 볼 때는 제목 한 줄만 나와요.</p>`,
         r:`제목은 25~30자(영문 50자) 안팎으로 짧게 써야 목록에서 잘리지 않아요.`,
         scene:()=>{
           const t=part("git1File","tit",-165,-40,{w:220,d:48,h:24,m:"sun",tab:"sun",title:"제목: 아침 여는 시간 9시로 당김"});
           const g=part("pad","gap",-165,16,{w:220,d:28,h:6,m:"off",text:"(빈 줄 한 칸)"});
           const bd=part("git1File","bod",-165,86,{w:220,d:76,h:24,m:"white",tab:"acc",title:"본문: 출근길 손님 요청이 늘어",sub:"평일 영업 시작을 1시간 앞당김"});
           const m=part("monitor","mon",195,10,{w:156,d:66,h:118,text:"a1f9c2d 제목만!",fs:16,st:"ok"});
           return {B:[t,g,bd,m],L:[above(t,"1. 핵심 제목 한 줄",{tone:"sun"}),under(bd,"3. 자세한 배경과 이유"),above(m,"--oneline 화면",{tone:"ok"})],W:[{...link(t,m),arrow:1,flow:go2(1.6,"sun",2)}]};
         }},
        {n:"왜를 적기",k:"직접 해보기",h:"무엇보다 ‘왜’ 바꿨는지 적어요",
         b:`<p><code>시간.txt</code>를 10시에서 9시로 고쳤어요. 세 메시지 가운데 몇 달 뒤의 동료에게 가장 도움이 되는 건 무엇일까요?</p>`,
         c:S=>ctl(picks("커밋 메시지 고르기","why",WHY_OPTS,S.why))+`<p>${WHY_DESC[S.why]}</p>`,
         r:`무엇을 고쳤는지는 <code>git show</code>가 이미 보여 줘요. 코드에 안 적힌 ‘결정 이유’를 메시지에 남겨요.`,
         scene:S=>{
           const df=part("git1File","df",-220,0,{w:162,d:66,h:24,m:"steel",tab:"navy",title:"시간.txt (-10시/+9시)",sub:"diff가 보여 줌"});
           const cm=part("git1Commit","cm",15,0,{m:["bad","sun","green"][S.why],code:hex("why"+S.why),title:fit(WHY_OPTS[S.why],84,13),st:["bad","busy","ok"][S.why]});
           const br=part("bar","br",225,0,{w:58,d:58,h:[30,90,165][S.why],m:["bad","sun","green"][S.why],grow:1});
           return {B:[df,cm,br],L:[under(df,"바뀐 내용"),above(cm,["알 수 없음","diff 반복","이유가 분명함"][S.why],{tone:["bad","sun","ok"][S.why]}),under(br,"이해하기 쉬움")],W:[{...link(df,cm),arrow:1},{...link(cm,br),arrow:1}]};
         }},
        {n:"고쳐 찍기",k:"직접 해보기",h:"방금 커밋은 --amend로 고쳐요",repo:rAmend,
         b:`<p>방금 커밋에 오타(<b>라먄</b>)가 있고 <code>가격표.txt</code>도 빼먹었어요. <code>--amend</code>로 다시 찍어 봐요.</p>`,
         c:S=>{
           const c=S.R.db[S.R.head], ok=c.msg!=="라먄 추가"&&("가격표.txt" in c.tree);
           return hands1(S,["git add 가격표.txt",'git commit --amend -m "라면과 가격표 추가"',"git log --oneline"],ok&&"<b>새 번호로 고쳐 찍었어요!</b> 옛 커밋은 사슬에서 빠졌어요.","가격표.txt를 담고 <code>--amend</code>로 고쳐 보세요.");
         },
         r:`<code>--amend</code>는 새 번호 커밋으로 바꿔치기해요. 이미 올린 커밋에는 쓰지 마세요.`,
         scene:S=>{
           const live=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]);
           const amended=live.at(-1).msg!=="라먄 추가", oldC=Object.values(S.R.db).find(c=>c.msg==="라먄 추가");
           const ch=chainScene(live,{y:20,sp:165,pick:live.length-1,labelFn:(c,i,b)=>i===live.length-1?above(b,amended?"새 번호로 교체!":"오타 난 커밋",{tone:amended?"ok":"bad"}):under(b,"1번 커밋")});
           const B=[...ch.B], L=[...ch.L], W=[...ch.W];
           if(amended&&oldC){
             const gh=part("git1Commit","gh_old",ch.bs.at(-1).x+54,-115,{faded:1,code:oldC.id,title:"라먄 추가"});
             B.push(gh); L.push(above(gh,"버려진 옛 커밋",{tone:"mute"}));
           }
           if(!("가격표.txt" in S.R.tree(S.R.head))){
             const fg=part("git1File","fg",255,20,{w:144,d:46,h:20,m:"sun",tab:"sun",title:"가격표.txt",sub:("가격표.txt" in S.R.index)?"담아 둠":"빼먹은 파일"});
             B.push(fg); L.push(under(fg,"가격표.txt"));
           }
           return {B,L,W,V:[[-220,-145,0],[320,90,60]]};
         }},
        {n:"줄만 골라",k:"직접 해보기",h:"한 파일 속 일부 줄만 담아요",
         repo:()=>{ const R=makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 라면 4500 >> 메뉴.txt','git add .','git commit -m "메뉴 기본"'); R.work["메뉴.txt"]="김밥 3500\n라면 4500\n냉면 7000"; return R; },
         b:`<p>한 파일에 두 고침이 섞였어요. <code>git add -p</code>처럼 조각마다 y·n을 골라 찍어요.</p>`,
         c:S=>ctl(picks("조각 1: 김밥 3000 → 3500","h1",["n 건너뛰기","y 담기"],S.h1)+picks("조각 2: + 냉면 7000","h2",["n 건너뛰기","y 담기"],S.h2)+`<div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:10px"><div>${act("pCommit","고른 조각 커밋")}</div><div>${act("pReset","처음부터",1)}</div></div>`)+`<p>${S.pDone===-1?"한 조각 이상 y로 골라야 해요.":S.pDone===1?"<b>한 조각만 찍었어요!</b> 나머지는 폴더에 남아요.":S.pDone===2?"둘 다 담겼어요. 하나만 y로 나눠 보세요.":"하나만 y로 골라 커밋해 보세요."}</p>`,
         r:`터미널에서 <code>git add -p</code>로 조각마다 y(담기), n(넘기기)을 골라요.`,
         scene:S=>{
           const sh0=part("git1Shelf","s0",-185,0,{w:196,d:195,m:"steel",bar:"#35445f"}), sh1=part("git1Shelf","s1",185,0,{w:196,d:195,m:S.pDone>0?"acc":"sun",bar:"#24304a"});
           const k1=part("git1File","hk1",S.h1?185:-185,-42,{z:16,w:168,d:48,h:20,m:S.h1?"acc":"sun",tab:S.h1?"acc":"sun",title:"조각 1: 김밥 3500",sub:S.h1?"y 담김":"n 폴더에 남음"});
           const k2=part("git1File","hk2",S.h2?185:-185,42,{z:16,w:168,d:48,h:20,m:S.h2?"acc":"sun",tab:S.h2?"acc":"sun",title:"조각 2: + 냉면",sub:S.h2?"y 담김":"n 폴더에 남음"});
           return {B:[sh0,sh1,k1,k2],L:[under(sh0,"작업 폴더"),under(sh1,S.pDone>0?"커밋 완료!":"담는 곳 (add -p)",{tone:S.pDone===1?"ok":"sun"})],W:[{...link(sh0,sh1),arrow:1,flow:S.h1||S.h2?go2(1.4,"sun",2):null}]};
         }},
        {n:"작게 자주",k:"개념",h:"작게 자주 찍으면 찾기 쉬워요",
         b:`<p>하루 치 일을 커밋 하나에 몰아 찍으면 버그가 났을 때 수백 줄을 뒤져야 해요. <b>작게 자주</b> 찍으면 문제 있는 커밋 하나만 콕 집어 되돌릴 수 있어요.</p>`,
         r:`로컬에서 작게 자주 찍어 두고, 올리기 전에 여러 커밋을 하나로 다듬을 수도 있어요(3장에서 배워요).`,
         scene:()=>{
           const bigC=part("git1Commit","big",0,-110,{w:152,d:92,h:56,m:"bad",code:"9c2f10a",title:"기능 4개 섞임",st:"bad"});
           const sm=seq(4,i=>part("git1Commit","sm"+i,-210+i*140,85,{w:100,d:62,h:32,m:i===2?"bad":"green",code:hex("sm"+i),title:["메뉴","시간","할인!","안내"][i],st:i===2?"bad":"ok"}));
           return {B:[bigC,...sm],L:[above(bigC,"큰 커밋: 어디가 고장일까?",{tone:"bad"}),under(sm[2],"이 커밋만 되돌리면 끝!",{tone:"ok"})],W:seq(3,i=>({...link(sm[i+1],sm[i]),arrow:1,tone:"solid"}))};
         }},
        {n:"고쳐 쓰기",k:"직접 해보기",h:"알아보기 힘든 메시지를 다듬어요",
         b:`<p>세 가지 바뀐 줄을 보고, 나중에 기록을 훑을 때 가장 좋은 메시지를 골라 보세요.</p>`,
         c:S=>{
           const mp=[S.m0,S.m1,S.m2], curC=CASES_MSG[S.mi], picked=mp[S.mi];
           return ctl(picks("상황 고르기","mi",["상황 1","상황 2","상황 3"],S.mi)+`<div class="term" style="margin:8px 0"><div class="log" style="max-height:52px"><div class="out">${esc(curC.diff)}</div></div></div>`+picks("가장 좋은 메시지는?","mPick",curC.opts,picked))+`<p class="${picked===curC.ans?"ok-msg":""}">${picked<0?"바뀐 이유까지 드러나는 문장을 골라 보세요.":picked===curC.ans?"<b>딱 좋아요!</b> 왜 바꿨는지 한눈에 들어와요.":"무엇을 바꿨는지만 적혀 있거나 너무 막연해요. 이유를 담은 쪽을 골라 보세요."}</p>`;
         },
         scene:S=>{
           const mp=[S.m0,S.m1,S.m2], curC=CASES_MSG[S.mi], picked=mp[S.mi], ok=picked===curC.ans;
           const df=part("git1File","df",-210,0,{w:168,d:68,h:24,m:"steel",tab:"navy",title:`상황 ${S.mi+1} diff`,sub:curC.diff.split("\n")[1]});
           const cm=part("git1Commit","cm",10,0,{m:picked<0?"navy":ok?"green":"bad",code:hex("msg"+S.mi+picked),title:picked<0?"메시지 고르기":ok?"좋은 메시지!":"다시 골라요",st:picked<0?"busy":ok?"ok":"bad"});
           const ps=CASES_MSG.map((c,i)=>part("bar","sc"+i,175+i*56,0,{w:40,d:44,h:mp[i]===c.ans?110:32,m:mp[i]===c.ans?"green":mp[i]<0?"steel":"bad",grow:1}));
           return {B:[df,cm,...ps],L:[under(df,"바뀐 내용"),above(cm,picked<0?"어느 게 좋을까요?":ok?"통과!":"이유가 빠져 있어요",{tone:picked<0?"sun":ok?"ok":"bad"}),under(ps[1],"3가지 상황 점수")],W:[{...link(df,cm),arrow:1}]};
         }}
      ]
    });
  })();

  /* ═══════════════════════════════════════════════════════
     3. IGNORE (id: "ignore", title: "담지 말아야 할 것"), 7단계
     ═══════════════════════════════════════════════════════ */
  const IGNORE=(()=>{
    const rPat=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 실행기록 > run.log','echo 오류기록 > err.log');
    const rTracked=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','echo 비공개설정 > .env','git add .','git commit -m "실수로 .env 포함"');
    const rEmpty=()=>makeRepo({},'echo 김밥 3000 > 메뉴.txt','git add .','git commit -m "시작"');
    const rNeg=()=>makeRepo({},'echo "*.log" > .gitignore','echo 기록1 > run.log','echo 기록2 > err.log','echo 중요기록 > important.log','git add .gitignore','git commit -m "로그 무시 설정"');
    const GEN=[
      {name:"app.js",kind:"직접 쓴 코드",kb:12,keep:1},
      {name:"dist/bundle.js",kind:"빌드 결과물",kb:2400,keep:0},
      {name:"debug.log",kind:"실행 로그",kb:800,keep:0},
      {name:"node_modules/pkg",kind:"내려받은 묶음",kb:42000,keep:0}
    ];
    return mkLesson({id:"ignore",title:"담지 말아야 할 것",sub:"저장소에 넣지 말아야 할 파일과 .gitignore 규칙을 익혀요.",key:"gitignore rm cached 비밀 env gitkeep 예외",
      vars:{g0:1,g1:1,g2:1,g3:0},
      goals:[["무시 무늬(.gitignore) 적기",0],["생성 파일과 비밀 파일 구분",1],["이미 담긴 파일 추적 빼기(rm --cached)",3],["빈 폴더와 예외 무늬(!)",4],["비밀 유출 시 대처 순서",6]],
      hud:S=>{
        if(S.step===0) return [["추적 안 함",S.R.untrackedList().length+"개",0],["무시된 파일",S.R.ignoredList().length+"개",1]];
        if(S.step===1){
          const picksArr=[S.g0,S.g1,S.g2,S.g3], tot=GEN.reduce((a,g,i)=>a+(picksArr[i]?g.kb:0),0);
          return [["저장소 크기",tot>=1000?(tot/1000).toFixed(1)+"MB":tot+"KB",1],["맞춘 항목",GEN.filter((g,i)=>picksArr[i]===g.keep).length+" / 4",1]];
        }
        if(S.step===2) return [[".env","절대 금지",1],[".env.example","빈 틀만 OK",0]];
        if(S.step===3) return [[".env 추적 중",(".env" in S.R.index)?"예":"아니요(끊김)",1],["폴더에 남음",(".env" in S.R.work)?"예":"없음",0]];
        if(S.step===4) return [["빈 폴더",S.R.dirs.size+"개",0],["담긴 파일",S.R.stagedList().length+"개",1]];
        if(S.step===5) return [["무시된 로그",S.R.ignoredList().length+"개",0],["다시 살린 로그",S.R.stagedList().includes("important.log")||S.R.untrackedList().includes("important.log")?"important.log":"없음",1]];
        return [["가장 먼저 할 일","열쇠 폐기·교체",1]];
      },
      steps:[
        {n:"무시 목록",k:"직접 해보기",h:".gitignore에 뺄 무늬를 적어요",repo:rPat,
         b:`<p>로그 파일은 실행할 때마다 바뀌어 저장소를 어지럽혀요. <code>.gitignore</code>에 <code>*.log</code>를 적으면 끝이 <code>.log</code>인 파일은 모두 무시돼요.</p>`,
         c:S=>{
           const ok=S.R.ignoredList().includes("run.log")&&S.R.stagedList().includes("메뉴.txt");
           return hands1(S,['echo "*.log" > .gitignore',"git status","git add .","git status"],ok&&"<b>로그 파일은 빼고 메뉴.txt만 담겼어요!</b> 회색 파일은 담는 곳으로 가지 않아요.","<code>.gitignore</code>에 <code>*.log</code>를 적고 <code>git add .</code>를 쳐 보세요.");
         },
         scene:S=>shelvesScene(S.R,{gate:true})},
        {n:"만든 파일",k:"직접 해보기",h:"코드로 다시 만들 수 있으면 빼요",legend:EX,
         b:`<p>다시 만들 수 있는 파일은 크고 자주 바뀌어요. 원본 코드만 남기고 빼 보세요.</p>`,
         c:S=>{
           const arr=[S.g0,S.g1,S.g2,S.g3], good=GEN.every((g,i)=>arr[i]===g.keep);
           return `<style>.g4 .lb{margin:7px 0 3px}.g4 .lb:first-child{margin-top:0}.g4 .picks button{padding:2px 11px;font-size:13.5px}</style><div class="ctl g4">${GEN.map((g,i)=>picks(`${g.name} (${g.kind})`,"g"+i,["빼기","담기"],arr[i])).join("")}</div><p class="${good?"ok-msg":""}">${good?"<b>딱 맞아요!</b> 12KB 원본 코드만 남겼어요.":"직접 쓴 코드만 담고 나머지는 빼 보세요."}</p>`;
         },
         scene:S=>{
           const arr=[S.g0,S.g1,S.g2,S.g3], tot=GEN.reduce((a,g,i)=>a+(arr[i]?g.kb:0),0);
           const sh=part("git1Shelf","sh",-85,0,{w:204,d:215,m:"acc",bar:"#24304a"});
           const fs=GEN.map((g,i)=>part("git1File","gf"+i,arr[i]?-85:-305,-72+i*48,{z:arr[i]?16:0,w:156,d:38,h:16,m:arr[i]?(g.keep?"green":"bad"):"off",tab:arr[i]?(g.keep?"green":"bad"):"off",title:g.name}));
           const br=part("bar","sz",215,0,{w:74,d:68,h:Math.max(12,Math.log10(Math.max(10,tot))*40),m:tot>100?"bad":"green",grow:1});
           return {B:[sh,...fs,br],L:[under(sh,"저장소로 갈 파일"),above(br,tot>=1000?(tot/1000).toFixed(1)+"MB":tot+"KB",{tone:tot>100?"bad":"ok"}),under(br,"저장소 크기")],V:[[-340,-110,0],[270,120,180]]};
         }},
        {n:"비밀 금지",k:"개념",h:"비밀번호와 열쇠 파일은 절대 안 돼요",
         b:`<p><code>.env</code>처럼 비밀번호나 접속 열쇠가 든 파일은 저장소에 절대 담으면 안 돼요. 공개 저장소에 올라가면 자동 봇이 순식간에 찾아가요.</p><p>대신 값 없는 빈 틀인 <b>.env.example</b>만 저장소에 두고, 진짜 <code>.env</code>는 무시 목록에 적어요.</p>`,
         r:`비밀 열쇠를 안전하게 다루는 법은 보안(sec) 앱에서도 자세히 살펴봐요.`,
         scene:()=>{
           const env=part("git1File","env",-245,-65,{w:160,d:48,h:22,m:"bad",tab:"bad",title:".env (비밀 설정)",icon:"lock",ic:"#fff"});
           const ex=part("git1File","ex",-245,70,{w:160,d:48,h:22,m:"green",tab:"green",title:".env.example",sub:"이름만 적은 빈 틀"});
           const sh=part("safe","sh",0,-65,{w:68,d:58,h:68,icon:"shield",m:"sun"});
           const gl=part("globe","gl",235,5,{w:92,d:92,h:118});
           return {B:[env,ex,sh,gl],L:[under(env,"절대 담지 않기",{tone:"bad"}),above(sh,".gitignore 방패",{tone:"sun"}),under(ex,"빈 틀만 공유",{tone:"ok"}),under(gl,"원격 저장소")],W:[{...link(env,sh),tone:"cut"},{...link(ex,gl),arrow:1,flow:go2(1.5,"green",2)}]};
         }},
        {n:"이미 담겼다면",k:"직접 해보기",h:"담긴 파일은 추적만 빼요",repo:rTracked,
         b:`<p>이미 담긴 <code>.env</code>는 <code>rm --cached</code>로 <b>추적만 끊고</b> <code>.gitignore</code>에 적어요.</p>`,
         c:S=>{
           const ok=!(".env" in S.R.index)&&(".env" in S.R.work)&&(".gitignore" in S.R.work);
           return hands1(S,['echo ".env" > .gitignore',"git rm --cached .env",'git commit -m ".env 제외"',"ls"],ok&&!(".env" in S.R.tree(S.R.head))&&"<b>추적만 끊고 폴더에 남겼어요!</b>","<code>.gitignore</code>에 적고 <code>rm --cached</code> 후 커밋해요.");
         },
         r:`<code>--cached</code> 없이 <code>git rm</code>하면 폴더 파일까지 지워져요.`,
         scene:S=>shelvesScene(S.R,{gate:true})},
        {n:"빈 폴더",k:"직접 해보기",h:"Git은 빈 폴더를 담지 않아요",repo:rEmpty,
         b:`<p>Git은 파일 내용만 기록해서 <b>빈 폴더</b>는 안 보여요. 빈 파일 <code>.gitkeep</code>을 넣어 차이를 봐요.</p>`,
         c:S=>{
           const ok="uploads/.gitkeep" in S.R.index;
           return hands1(S,["mkdir uploads","git status","touch uploads/.gitkeep","git add ."],ok&&"<b>파일이 생기니 폴더도 담겼어요!</b> 빈 폴더를 남길 때 써요.","빈 폴더를 만든 뒤 <code>.gitkeep</code>을 넣어 보세요.");
         },
         r:`<code>.gitkeep</code>은 공식 기능이 아니라 빈 폴더를 지키려는 관습이에요.`,
         scene:S=>shelvesScene(S.R)},
        {n:"예외 두기",k:"직접 해보기",h:"!로 뺀 무늬 중 하나만 살려요",repo:rNeg,
         b:`<p><code>*.log</code>로 로그를 모두 뺐어요. <b>important.log</b>만 다시 넣으려면 아래 줄에 <code>!important.log</code>를 덧붙여요.</p>`,
         c:S=>{
           const ok=S.R.stagedList().includes("important.log")&&S.R.ignoredList().includes("run.log");
           return hands1(S,['echo "!important.log" >> .gitignore',"git add .","git status"],ok&&"<b>important.log만 예외로 담겼어요!</b> 다른 로그는 그대로 무시돼요.","<code>!important.log</code>를 덧붙이고 <code>git add .</code>를 쳐 보세요.");
         },
         r:`위에서 아래로 읽어요. 다만 부모 폴더째로 뺐다면 안의 파일은 못 살려요.`,
         scene:S=>shelvesScene(S.R,{gate:true})},
        {n:"올렸다면",k:"개념",h:"비밀을 올려 버렸다면 열쇠부터 바꿔요",
         b:`<p>실수로 비밀 파일을 원격에 올렸다면, 새 커밋으로 파일을 지워도 <b>옛 커밋 기록에 그대로</b> 남아요. 이미 누군가 복사했을 수도 있어요.</p><p>그래서 기록을 지우기 전에 <b>가장 먼저 그 열쇠를 폐기하고 새 열쇠를 발급</b>해야 해요.</p>`,
         r:`열쇠를 바꾼 뒤에야 <code>.gitignore</code>를 고치고, 필요하면 옛 기록 청소 도구를 써요.`,
         scene:()=>{
           const s1=part("safe","st1",-245,0,{w:94,d:78,h:90,icon:"key",m:"bad"});
           const s2=part("doc","st2",0,0,{w:64,d:28,h:84,m:"sun"});
           const s3=part("drawers","st3",235,0,{w:112,d:64,h:96,m:"steel",open:1});
           return {B:[s1,s2,s3],L:[above(s1,"1. 열쇠 폐기·재발급",{tone:"bad"}),under(s1,"가장 먼저!"),above(s2,"2. 무시 목록 추가",{tone:"sun"}),under(s2,".gitignore"),above(s3,"3. 옛 기록 정리",{tone:"mute"}),under(s3,"마지막 단계")],W:[{...link(s1,s2),arrow:1,flow:go2(1.4,"bad",2)},{...link(s2,s3),arrow:1,flow:go2(1.4,"sun",1)}]};
         }}
      ]
    });
  })();

  /* ═══════════════════════════════════════════════════════
     4. HISTORY (id: "log", title: "지난 기록 읽기"), 7단계
     ═══════════════════════════════════════════════════════ */
  const HISTORY=(()=>{
    function rHist(){
      const R=new Repo1({date:"2026-10-05"});
      const c1=R.put("가게 메뉴 시작",{"메뉴.txt":"김밥 3000\n라면 4500","시간.txt":"10시 오픈","안내.txt":"포장 가능"},[],{author:"새봄",email:"saebom@example.com",date:"2026-10-05"});
      R.move(c1,"commit");
      const c2=R.put("평일 할인 추가",{"메뉴.txt":"김밥 3000\n라면 4500\n평일 10% 할인","시간.txt":"10시 오픈","안내.txt":"포장 가능"},[c1],{author:"민수",email:"minsu@example.com",date:"2026-10-18"});
      R.move(c2,"commit");
      const c3=R.put("여는 시간 9시로 조정",{"메뉴.txt":"김밥 3000\n라면 4500\n평일 10% 할인","시간.txt":"9시 오픈","안내.txt":"포장 가능"},[c2],{author:"새봄",email:"saebom@example.com",date:"2026-10-28"});
      R.move(c3,"commit");
      const c4=R.put("김밥 가격 인상",{"메뉴.txt":"김밥 3500\n라면 4500\n평일 10% 할인","시간.txt":"9시 오픈","안내.txt":"포장 가능"},[c3],{author:"민수",email:"minsu@example.com",date:"2026-11-05"});
      R.move(c4,"commit");
      const c5=R.put("배달 안내 문구 추가",{"메뉴.txt":"김밥 3500\n라면 4500\n평일 10% 할인","시간.txt":"9시 오픈","안내.txt":"포장 가능\n배달 가능"},[c4],{author:"새봄",email:"saebom@example.com",date:"2026-11-12"});
      R.move(c5,"commit");
      R.index={...R.tree(c5)}; R.work={...R.tree(c5)};
      return R;
    }
    const DATES=[["2026-10-01","전체"],["2026-10-20","10/20~"],["2026-11-01","11/01~"],["2026-11-10","11/10~"]];
    return mkLesson({id:"log",title:"지난 기록 읽기",sub:"쌓인 커밋 속에서 원하는 파일, 사람, 낱말, 날짜를 빠르게 찾아요.",key:"log oneline graph blame grep since HEAD",
      vars:{back:0,dt:1},
      goals:[["한 줄 목록과 갈래 그림(--oneline, --graph)",0],["파일 하나의 역사 보기",2],["줄마다 쓴 사람 찾기(blame)",3],["낱말로 찾기(--grep)",4],["HEAD~N과 날짜 좁히기(--since)",5]],
      hud:S=>{
        const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]);
        if(S.step===0) return [["전체 커밋",cs.length+"개",0],["보기 형식",used1(S,/--oneline/)?"한 줄씩":"길게",1]];
        if(S.step===1) return [["갈래","main + event",0],["옵션","--graph",1]];
        if(S.step===2){
          const f=/시간\.txt/.test(S.lastCmd)?"시간.txt":/안내\.txt/.test(S.lastCmd)?"안내.txt":/메뉴\.txt/.test(S.lastCmd)?"메뉴.txt":null;
          const cnt=f?cs.filter(c=>c.tree[f]!==S.R.tree(c.parents[0])[f]).length:cs.length;
          return [["살피는 파일",f||"전체",1],["찾은 커밋",cnt+"개",1]];
        }
        if(S.step===3){
          const f=/시간\.txt/.test(S.lastCmd)?"시간.txt":/안내\.txt/.test(S.lastCmd)?"안내.txt":"메뉴.txt";
          return [["파일",f,0],["줄 수",linesOf(S.R.tree(S.R.head)[f]).length+"줄",1]];
        }
        if(S.step===4){
          const m=/--grep[=\s]+"?([^"\s]+)"?/.exec(S.lastCmd), q=m?m[1]:"";
          const cnt=q?cs.filter(c=>c.msg.includes(q)).length:cs.length;
          return [["찾은 낱말",q||"없음",1],["일치 커밋",cnt+"개",1]];
        }
        if(S.step===5){
          const target=cs[cs.length-1-S.back];
          return [["표기",S.back?`HEAD~${S.back}`:"HEAD",1],["커밋 번호",target.id,1]];
        }
        const cut=DATES[S.dt][0], cnt=cs.filter(c=>c.date>=cut).length;
        return [["기준 날짜",cut,0],["남은 커밋",cnt+"개",1]];
      },
      steps:[
        {n:"한 줄 목록",k:"직접 해보기",h:"log --oneline으로 한눈에 훑어요",repo:rHist,
         b:`<p>그냥 <code>git log</code>는 정보가 길어 화면을 금방 채워요. <code>--oneline</code>은 커밋 하나를 <b>짧은 번호 + 제목 한 줄</b>로 줄여 줘요.</p>`,
         c:S=>hands1(S,["git log","git log --oneline","git log --oneline -3"],used1(S,/--oneline/)&&"<b>다섯 커밋이 한눈에 들어와요!</b> <code>-3</code>처럼 개수도 줄일 수 있어요.","<code>git log</code>와 <code>git log --oneline</code>을 견줘 보세요."),
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), lim=/-3/.test(S.lastCmd)?3:5, compact=/--oneline/.test(S.lastCmd);
           const marks={}; cs.forEach((c,i)=>{ if(i<cs.length-lim) marks[c.id]={faded:1}; else if(compact) marks[c.id]={m:"sun"}; });
           const ch=chainScene(cs,{sp:128,marks,labelFn:(c,i,b)=>i===cs.length-1?above(b,"HEAD",{tone:"sun"}):i%2===0?under(b,c.date.slice(5)):null});
           return {B:ch.B,L:ch.L,W:ch.W};
         }},
        {n:"갈래 그림",k:"개념",h:"--graph로 갈라지고 합쳐진 길을 봐요",repo:rHist,
         b:`<p>갈래가 여럿이면 시간순 목록만으로는 줄기가 헷갈려요. <code>git log --graph --oneline</code>은 선으로 <b>갈라지고 합쳐진 모양</b>을 그려 줘요.</p>`,
         r:`<code>--all</code>을 함께 붙이면 다른 브랜치의 끝까지 한꺼번에 볼 수 있어요. 그래프 탐색은 알고리즘(algo) 앱에서 다뤄요.`,
         scene:()=>{
           const c1=part("git1Commit","g1",-250,0,{m:"steel",code:hex("gr1"),title:"가게 시작"});
           const c2=part("git1Commit","g2",-80,-75,{m:"acc",code:hex("gr2"),title:"시간 조정"});
           const c3=part("git1Commit","g3",-80,95,{m:"sun",code:hex("gr3"),title:"행사 준비"});
           const c4=part("git1Commit","g4",95,0,{m:"green",code:hex("gr4"),title:"행사 합치기"});
           const mon=part("monitor","mon",265,0,{w:116,d:58,h:104,text:"* |\\ *",fs:18,st:"ok"});
           return {B:[c1,c2,c3,c4,mon],L:[above(c2,"main 줄기",{tone:"mute"}),under(c3,"event 갈래",{tone:"sun"}),above(c4,"합치기 커밋",{tone:"ok"}),under(mon,"--graph 출력")],W:[{...link(c2,c1),arrow:1,tone:"solid"},{...link(c3,c1),arrow:1,tone:"sun"},{...link(c4,c2),arrow:1,tone:"solid"},{...link(c4,c3),arrow:1,tone:"acc"}]};
         }},
        {n:"파일 역사",k:"직접 해보기",h:"파일 하나가 바뀐 기록만 모아 봐요",repo:rHist,
         b:`<p><code>git log -- 파일이름</code>을 치면 여러 커밋 가운데 <b>그 파일을 건드린 커밋</b>만 골라 보여 줘요.</p>`,
         c:S=>hands1(S,["git log --oneline -- 메뉴.txt","git log --oneline -- 시간.txt","git log --oneline -- 안내.txt"],used1(S,/--\s+\S+/)&&"<b>원하는 파일의 역사만 쏙 뽑아 봤어요!</b> 언제 값이 바뀌었는지 금방 찾아요.","파일 이름을 붙여 그 파일이 바뀐 커밋만 추려 보세요."),
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]);
           const f=/시간\.txt/.test(S.lastCmd)?"시간.txt":/안내\.txt/.test(S.lastCmd)?"안내.txt":/메뉴\.txt/.test(S.lastCmd)?"메뉴.txt":null;
           const marks={}; cs.forEach(c=>{ if(f){ const hit=c.tree[f]!==S.R.tree(c.parents[0])[f]; marks[c.id]=hit?{m:"sun"}:{faded:1}; } });
           const ch=chainScene(cs,{sp:130,marks,labelFn:(c,i,b)=>f&&c.tree[f]!==S.R.tree(c.parents[0])[f]?above(b,f+" 바뀜",{tone:"sun"}):under(b,`${i+1}번`)});
           return {B:ch.B,L:ch.L,W:ch.W};
         }},
        {n:"누가 썼나",k:"직접 해보기",h:"blame으로 줄마다 쓴 사람을 찾아요",repo:rHist,
         b:`<p><code>git blame 파일</code>은 파일의 각 줄을 마지막으로 고친 <b>커밋 번호와 작성자</b>를 나란히 보여 줘요.</p>`,
         c:S=>hands1(S,["git blame 메뉴.txt","git blame 시간.txt","git show HEAD~1"],used1(S,/git blame/)&&"<b>줄마다 작성자와 커밋이 나왔어요!</b> <code>git show</code>로 이유도 읽어요.","<code>git blame 메뉴.txt</code>로 세 줄을 누가 썼는지 확인해 보세요."),
         r:`탓하기보다 맥락을 묻기 위한 도구예요. 커밋 메시지와 함께 읽어 보세요.`,
         scene:S=>{
           const f=/시간\.txt/.test(S.lastCmd)?"시간.txt":/안내\.txt/.test(S.lastCmd)?"안내.txt":"메뉴.txt";
           const rows=blameFile(S.R,f), B=[], L=[];
           const base=part("pad","bp",0,0,{w:420,d:Math.max(110,rows.length*62+36),h:10}); B.push(base); L.push(under(base,`git blame ${f}`,{tone:"sun"}));
           rows.forEach((r,i)=>{
             const y=(i-(rows.length-1)/2)*58;
             const fl=part("git1File","bl"+i,-65,y,{z:10,w:210,d:44,h:18,m:r.author==="새봄"?"acc":"sun",tab:r.author==="새봄"?"acc":"sun",title:`${i+1}줄: ${r.line}`});
             const cm=part("git1Commit","bc"+i,135,y,{z:10,w:104,d:44,h:22,m:r.author==="새봄"?"navy":"steel",code:r.id,title:r.author});
             B.push(fl,cm);
           });
           return {B,L,V:[[-220,-100,0],[220,120,60]]};
         }},
        {n:"낱말 찾기",k:"직접 해보기",h:"--grep으로 메시지의 낱말을 찾아요",repo:rHist,
         b:`<p>할인이나 가격을 바꾼 커밋이 언제였는지 기억나지 않아요. <code>git log --grep="낱말"</code>은 메시지에서 그 낱말이 들어간 커밋만 찾아요.</p>`,
         c:S=>hands1(S,['git log --oneline --grep="할인"','git log --oneline --grep="가격"','git log --oneline --grep="시간"'],used1(S,/--grep/)&&"<b>원하는 커밋을 바로 찾았어요!</b> 평소 메시지를 잘 적어 둘수록 검색이 잘 돼요.","<code>--grep</code>으로 원하는 낱말이 든 커밋을 찾아 보세요."),
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]);
           const m=/--grep[=\s]+"?([^"\s]+)"?/.exec(S.lastCmd), q=m?m[1]:"";
           const marks={}; cs.forEach(c=>{ if(q) marks[c.id]=c.msg.includes(q)?{m:"sun"}:{faded:1}; });
           const ch=chainScene(cs,{y:25,sp:130,marks,labelFn:(c,i,b)=>q&&c.msg.includes(q)?above(b,"찾았어요!",{tone:"ok"}):under(b,fit(c.msg,70,12))});
           const sr=part("monitor","sr",0,-125,{w:130,d:54,h:92,icon:"search",text:q?`“${q}”`:"",fs:18,st:q?"ok":"busy"});
           return {B:[sr,...ch.B],L:ch.L,W:ch.W,V:[[-300,-165,0],[300,105,60]]};
         }},
        {n:"거슬러 세기",k:"직접 해보기",h:"HEAD~2는 두 칸 전 커밋이에요",repo:rHist,
         b:`<p>매번 커밋 번호를 외우지 않아도 돼요. 지금 자리 <code>HEAD</code>에서 부모 쪽으로 몇 칸 거슬러 갈지 <code>~숫자</code>로 적을 수 있어요.</p>`,
         c:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), t=cs[cs.length-1-S.back];
           const sym=S.back?`HEAD~${S.back}`:"HEAD";
           return ctl(range("거슬러 갈 칸 수","back",S.back,0,4,1,sym,"지금(HEAD)","4칸 전"))+`<p><code>${sym}</code>은 <b>${t.id}</b> ‘${t.msg}’ (${t.author}, ${t.date})예요.</p>`;
         },
         r:`<code>HEAD^</code>는 <code>HEAD~1</code>과 같아요. 부모가 둘인 합치기 커밋에서는 <code>^2</code>로 두 번째 부모를 고를 수 있어요.`,
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), idx=cs.length-1-S.back;
           const ch=chainScene(cs,{sp:132,pick:idx,pick2:cs.length-1,labelFn:(c,i,b)=>i===idx?above(b,S.back?`HEAD~${S.back}`:"HEAD",{tone:"sun"}):i===cs.length-1?under(b,"HEAD",{tone:"mute"}):under(b,c.id,{tone:"mute"})});
           return {B:ch.B,L:ch.L,W:ch.W};
         }},
        {n:"날짜 좁히기",k:"직접 해보기",h:"--since로 원하는 기간만 추려요",repo:rHist,
         b:`<p><code>--since</code>에 날짜를 적으면 <b>그날 이후 커밋</b>만 추려 볼 수 있어요.</p>`,
         c:S=>{
           const [cut]=DATES[S.dt], out=CMDS.log(S.R,["--oneline","--since="+cut]);
           return ctl(picks("언제 이후를 볼까요?","dt",DATES.map(d=>d[1]),S.dt))+`<div class="term" style="margin-top:8px"><div class="log" style="max-height:66px"><div class="cmd"><i>$</i> git log --oneline --since="${cut}"</div><div class="out">${esc(out)}</div></div></div>`;
         },
         r:`<code>--since="2 weeks ago"</code>나 <code>--until</code>로 끝 날짜도 적을 수 있어요.`,
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), cut=DATES[S.dt][0];
           const marks={}; cs.forEach(c=>{ marks[c.id]=c.date>=cut?{m:"acc"}:{faded:1}; });
           const ch=chainScene(cs,{y:20,sp:132,marks,labelFn:(c,i,b)=>(i%2?above:under)(b,c.date.slice(5),{tone:c.date>=cut?"sun":"mute"})});
           const firstIn=cs.findIndex(c=>c.date>=cut), gx=firstIn<=0?-330:ch.bs[firstIn].x-14;
           const ck=part("clock","ck",gx,-115,{w:66,d:66,h:78,t:(S.dt+1)/4});
           return {B:[ck,...ch.B],L:[above(ck,cut+"~",{tone:"sun"}),...ch.L],W:ch.W,V:[[-340,-160,0],[320,100,60]]};
         }}
      ]
    });
  })();

  /* ═══════════════════════════════════════════════════════
     5. OBJECTS (id: "objects", title: "Git 속 들여다보기"), 7단계
     ═══════════════════════════════════════════════════════ */
  const OBJECTS=(()=>{
    const PRESETS=["김밥 3000","김밥 3001","김밥 3000 ","라면 4500"];
    const baseBlob=blobHash("김밥 3000");
    const diffDigits=(a,b)=>{ let k=0; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) k++; return k; };
    const rObj=()=>makeRepo({},
      'echo 김밥 3000 > 메뉴.txt','echo 10시 > 시간.txt','git add .','git commit -m "가게 시작"',
      'echo 김밥 3000 > 메뉴.txt','echo 9시 > 시간.txt','git add .','git commit -m "일찍 열기"',
      'echo 김밥 3500 > 메뉴.txt','echo 9시 > 시간.txt','git add .','git commit -m "가격 수정"',
      'echo 포장 가능 > 안내.txt','git add .','git commit -m "안내 추가"'
    );
    function tamperChain(mode){
      const msgs=["가게 시작","일찍 열기","가격 수정","안내 추가"];
      const f0=mode===1?"김밥 3500":"김밥 3000";
      if(mode===2) msgs[0]="가게 시작!";
      const trees=[
        {"메뉴.txt":f0,"시간.txt":"10시"},
        {"메뉴.txt":f0,"시간.txt":"9시"},
        {"메뉴.txt":"김밥 4000","시간.txt":"9시"},
        {"메뉴.txt":"김밥 4000","시간.txt":"9시","안내.txt":"포장 가능"}
      ];
      const out=[]; let parent=[];
      for(let i=0;i<4;i++){
        const th=treeHash(trees[i]);
        const id=hex(`commit:${th}|${parent.join(",")}|새봄|2026-11-0${i+1}|${msgs[i]}|`);
        out.push({id,msg:msgs[i],parent:parent[0]||"",tree:trees[i]});
        parent=[id];
      }
      return out;
    }
    const ORIG_CHAIN=tamperChain(0);
    return mkLesson({id:"objects",title:"Git 속 들여다보기",sub:"파일, 폴더, 커밋이 번호 하나로 이어지는 Git의 속 구조를 살펴봐요.",key:"objects blob tree commit hash SHA HEAD refs",
      vars:{pr:0,txt:"김밥 3000",nc:6,dup:0,obj:0,hop:0,tamper:0},
      changed:(S,k)=>{ if(k==="pr") S.txt=PRESETS[S.pr]; },
      acts:{hopNext:S=>{ S.hop=(S.hop+1)%4; }},
      goals:[["내용으로 만드는 번호(해시)",0],["같은 내용은 한 번만 저장",1],["블롭·트리·커밋 세 물건",2],["부모 사슬과 이름표·HEAD 쪽지",3],["앞 커밋 수정 시 번호 연쇄 변화",6]],
      hud:S=>{
        if(S.step===0){ const h=blobHash(S.txt); return [["원래 번호",baseBlob,0],["지금 번호",h,1],["달라진 자리",`${diffDigits(baseBlob,h)} / 7자리`,1]]; }
        if(S.step===1){ const naive=S.nc*50, dedup=50+(S.nc-1)*(S.dup?50:10); return [["매번 통째 복사",naive+"KB",0],["Git 중복 제거",dedup+"KB",1]]; }
        if(S.step===2) return [["고른 물건",["커밋(Commit)","폴더(Tree)","파일(Blob)"][S.obj],1]];
        if(S.step===3){ const cs=[...S.R.past(S.R.head)].reverse(), c=S.R.db[cs[cs.length-1-S.hop]]; return [["지금 커밋",c.id,1],["부모 번호",c.parents[0]||"없음(처음)",0]]; }
        if(S.step===4) return [["브랜치 크기","번호 한 줄",1]];
        if(S.step===5) return [["HEAD 내용","ref: refs/heads/main",1]];
        const ch=tamperChain(S.tamper), chg=ch.filter((c,i)=>c.id!==ORIG_CHAIN[i].id).length;
        return [["원래 4번 커밋",ORIG_CHAIN[3].id,0],["지금 4번 커밋",ch[3].id,1],["바뀐 커밋",chg+"개",chg?1:0]];
      },
      steps:[
        {n:"내용이 이름",k:"직접 해보기",h:"내용으로 번호를 만들어요",
         b:`<p>내용을 섞어 만든 <b>해시 번호</b>가 이름이에요. 공백 하나만 바뀌어도 달라져요.</p>`,
         c:S=>{
           const h=blobHash(S.txt), d=diffDigits(baseBlob,h);
           return `<style>.c61 textarea{margin-bottom:0}.c61 .picks button{padding:3px 10px;font-size:13.5px}</style><div class="ctl c61">${picks("미리 준비한 글","pr",["김밥 3000","김밥 3001","공백 추가","라면 4500"],S.pr)+editor("직접 고쳐 보기","txt",S.txt,1)}</div><p><b>${baseBlob}</b> → <b>${h}</b> · ${d===0?"내용이 같아 그대로예요!":`${d}자리 달라졌어요.`}</p>`;
         },
         r:`앱의 <code>hex()</code> 값이라 진짜 Git 번호와 달라요. 해시 원리는 algo·sec 앱에서 다뤄요.`,
         scene:S=>{
           const h=blobHash(S.txt), sameH=h===baseBlob;
           const f=part("git1File","in",-245,0,{w:168,d:62,h:24,m:sameH?"white":"sun",tab:sameH?"green":"sun",title:fit(S.txt||"(빈 글)",126,14),sub:"파일 내용"});
           const c=part("chip","ha",0,0,{icon:"hash",m:"acc",c:"#fff"});
           const o=part("git1Commit","out",235,0,{m:sameH?"green":"bad",code:h,title:sameH?"번호 같음":"번호 다름!",st:sameH?"ok":"bad"});
           return {B:[f,c,o],L:[under(f,"입력 글"),above(c,"hex() 계산",{tone:"sun"}),under(o,`원본 ${baseBlob}`)],W:[{...link(f,c),arrow:1,flow:go2(1.4,"sun",2)},{...link(c,o),arrow:1,flow:go2(1.4,sameH?"green":"bad",2)}]};
         }},
        {n:"중복 없이",k:"직접 해보기",h:"같은 내용은 한 번만 저장해요",legend:SIM,
         b:`<p>파일 5개(각 10KB)가 있는 저장소에서 커밋을 여러 번 찍어요. 내용이 그대로인 파일은 <b>번호가 같아 한 번만</b> 저장해요.</p>`,
         c:S=>{
           const naive=S.nc*50, dedup=50+(S.nc-1)*(S.dup?50:10), save=Math.round((1-dedup/naive)*100);
           return ctl(range("커밋 수","nc",S.nc,1,10,1,S.nc+"번","1번","10번")+picks("커밋마다 바꾸는 파일","dup",["1개만 고침 (4개 그대로)","5개 모두 고침"],S.dup))+`<p>통째로 복사하면 <b>${naive}KB</b>, Git은 <b>${dedup}KB</b>예요. ${save>0?`<b>${save}%</b>를 아꼈어요!`:"모든 파일이 매번 바뀌면 아낄 중복이 없어요."}</p>`;
         },
         r:`그래서 커밋마다 폴더 전체 사진을 찍어도 저장소 용량이 금방 불어나지 않아요.`,
         scene:S=>{
           const naive=S.nc*50, dedup=50+(S.nc-1)*(S.dup?50:10), u=5+(S.nc-1)*(S.dup?5:1);
           const b1=part("bar","nv",-165,0,{w:76,d:70,h:Math.max(10,naive*.36),m:"bad",grow:1});
           const b2=part("bar","gd",0,0,{w:76,d:70,h:Math.max(10,dedup*.36),m:"green",grow:1});
           const db=part("db","db",205,0,{w:102,d:102,h:96,m:"violet",text:u+"개",fs:20});
           return {B:[b1,b2,db],L:[above(b1,`${naive}KB`,{tone:"bad"}),under(b1,"통째 복사"),above(b2,`${dedup}KB`,{tone:"ok"}),under(b2,"Git 중복 제거"),under(db,"저장된 고유 블롭")],V:[[0,0,200]]};
         }},
        {n:"세 물건",k:"직접 해보기",h:"파일, 폴더, 커밋 세 가지 물건이에요",repo:rObj,
         b:`<p><code>.git/objects</code> 안에는 크게 세 물건이 살아요. 파일 내용(<b>블롭</b>), 파일 이름표(<b>트리</b>), 설명과 부모를 묶은 <b>커밋</b>이에요.</p>`,
         c:S=>{
           const c=S.R.db[S.R.head];
           const info=[
             `<b>커밋 (${c.id})</b>: 트리 <code>${c.treeHash}</code>, 부모 <code>${c.parents[0]}</code>, 메시지 ‘${c.msg}’를 담아요.`,
             `<b>트리 (${c.treeHash})</b>: <code>메뉴.txt → ${c.blobs["메뉴.txt"]}</code>처럼 파일 이름과 블롭 번호를 짝지어요.`,
             `<b>블롭 (${c.blobs["메뉴.txt"]})</b>: 파일 이름 없이 오직 내용 <code>김밥 3500</code>만 담아요.`
           ];
           return ctl(picks("어느 물건을 열어 볼까요?","obj",["커밋","트리(폴더)","블롭(파일)"],S.obj))+`<p>${info[S.obj]}</p>`;
         },
         r:`파일 이름은 블롭이 아니라 트리에 적혀 있어요. 그래서 파일 이름만 바꿔도 블롭 번호는 그대로 남아요.`,
         scene:S=>{
           const c=S.R.db[S.R.head];
           const cm=part("git1Commit","o0",-245,0,{m:S.obj===0?"sun":"navy",code:c.id,title:"커밋",hit:["obj",0]});
           const tr=part("drawers","o1",0,0,{w:110,d:62,h:96,m:S.obj===1?"sun":"card",open:S.obj===1?1:-1,hit:["obj",1]});
           const bl1=part("git1File","o2",235,-58,{w:150,d:44,h:20,m:S.obj===2?"sun":"white",tab:"green",title:"메뉴.txt 블롭",sub:c.blobs["메뉴.txt"],hit:["obj",2]});
           const bl2=part("git1File","o3",235,58,{w:150,d:44,h:20,m:S.obj===2?"sun":"white",tab:"acc",title:"시간.txt 블롭",sub:c.blobs["시간.txt"],hit:["obj",2]});
           return {B:[cm,tr,bl1,bl2],L:[above(cm,"Commit",{tone:S.obj===0?"sun":"mute"}),under(tr,`Tree ${c.treeHash}`,{tone:S.obj===1?"sun":"mute"}),above(bl1,"Blob 1",{tone:S.obj===2?"sun":"mute"}),under(bl2,"Blob 2")],W:[{...link(cm,tr),arrow:1,flow:go2(1.6,"sun",1)},{...link(tr,bl1,{at:115}),arrow:1},{...link(tr,bl2,{at:115}),arrow:1}]};
         }},
        {n:"부모 사슬",k:"직접 해보기",h:"커밋은 바로 앞 부모를 가리켜요",repo:rObj,
         b:`<p>커밋은 자기 바로 앞 <b>부모 커밋의 번호</b>만 적고 있어요. 최신 커밋에서 부모를 계속 따라가면 첫 커밋까지 사슬처럼 이어져요.</p>`,
         c:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), c=cs[cs.length-1-S.hop];
           return ctl(act("hopNext",S.hop<3?"부모 따라 한 칸 가기":"최신 커밋으로 돌아가기"))+`<p>지금 <b>${c.id}</b> ‘${c.msg}’. ${c.parents[0]?`부모 번호 <b>${c.parents[0]}</b>을 가리키고 있어요.`:"<b>부모가 없는 첫 커밋</b>이에요. 사슬의 끝이에요!"}</p>`;
         },
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().map(id=>S.R.db[id]), idx=cs.length-1-S.hop;
           const ch=chainScene(cs,{sp:148,pick:idx,labelFn:(c,i,b)=>i===idx?above(b,c.parents[0]?"부모 → "+c.parents[0]:"첫 커밋!",{tone:"sun"}):under(b,c.id,{tone:"mute"})});
           return {B:ch.B,L:ch.L,W:ch.W};
         }},
        {n:"이름표 쪽지",k:"개념",h:"브랜치는 번호 하나 적힌 쪽지예요",repo:rObj,
         b:`<p>브랜치는 폴더를 복사한 게 아니에요. <code>.git/refs/heads/main</code> 파일 안에 <b>커밋 번호 한 줄</b>만 적혀 있을 뿐이에요.</p><p>새 커밋을 찍으면 이 쪽지의 번호만 새 번호로 고쳐 써요.</p>`,
         r:`기본 SHA-1 방식에서는 번호 40자와 줄바꿈을 합쳐 41바이트뿐이라 브랜치가 아주 가벼워요.`,
         scene:S=>{
           const cs=[...S.R.past(S.R.head)].reverse().slice(-3).map(id=>S.R.db[id]);
           const ch=chainScene(cs,{y:55,sp:155,pick:2,labelFn:(c,i,b)=>under(b,c.id,{tone:"mute"})});
           const ref=part("doc","ref",ch.bs[2].x+54,-115,{w:66,d:28,h:82,m:"sun"});
           return {B:[...ch.B,ref],L:[...ch.L,above(ref,`refs/heads/main: ${cs[2].id}`,{tone:"sun"})],W:[...ch.W,{...link(ref,ch.bs[2]),arrow:1,flow:go2(1.4,"sun",2)}],V:[[-260,-155,0],[260,120,60]]};
         }},
        {n:"HEAD 쪽지",k:"개념",h:"HEAD는 이름표를 가리키는 쪽지예요",repo:rObj,
         b:`<p><code>.git/HEAD</code>는 ‘지금 내가 어느 브랜치에 서 있는지’ 적어 둔 쪽지예요. 보통 <b>브랜치 이름표</b>를 가리키고, 브랜치가 <b>커밋</b>을 가리켜요.</p>`,
         r:`브랜치가 아니라 커밋 번호를 HEAD에 직접 적으면 ‘분리된 HEAD(detached HEAD)’ 상태가 돼요.`,
         scene:S=>{
           const h=part("doc","hd",-245,0,{w:68,d:28,h:86,m:"sun"});
           const br=part("doc","br",0,0,{w:68,d:28,h:86,m:"acc"});
           const cm=part("git1Commit","cm",235,0,{m:"navy",code:S.R.head,title:"최신 커밋"});
           return {B:[h,br,cm],L:[above(h,"HEAD",{tone:"sun"}),under(h,"ref: refs/heads/main"),above(br,"main 브랜치",{tone:"ok"}),under(br,S.R.head),under(cm,"커밋 물건")],W:[{...link(h,br),arrow:1,flow:go2(1.4,"sun",2)},{...link(br,cm),arrow:1,flow:go2(1.4,"acc",2)}]};
         }},
        {n:"도미노 번호",k:"직접 해보기",h:"앞 커밋을 고치면 뒤 번호가 다 바뀌어요",
         b:`<p>커밋 번호는 <b>부모 번호까지 섞어</b> 계산해요. 1번 커밋의 내용이나 메시지를 고치면 뒤의 커밋 번호들이 어떻게 될까요?</p>`,
         c:S=>{
           const ch=tamperChain(S.tamper), chg=ch.filter((c,i)=>c.id!==ORIG_CHAIN[i].id).length;
           return ctl(picks("1번 커밋을 고쳐 볼까요?","tamper",["원래대로","1번 메뉴 가격 고침","1번 메시지만 고침"],S.tamper))+`<p>${chg?`1번 번호가 <b>${ORIG_CHAIN[0].id} → ${ch[0].id}</b>로 바뀌자, 부모 번호가 달라진 2·3·4번까지 <b>4개 모두</b> 번호가 바뀌었어요!`:"아직 바꾼 게 없어 네 커밋 모두 원래 번호 그대로예요."}</p>`;
         },
         r:`이 사슬 구조 덕분에 옛 기록을 몰래 고치면 번호가 어긋나 바로 들켜요. 블록체인의 원리와도 닮았어요.`,
         scene:S=>{
           const ch=tamperChain(S.tamper), marks={};
           ch.forEach((c,i)=>{ const diff=c.id!==ORIG_CHAIN[i].id; marks[c.id]=diff?{m:i===0?"bad":"sun",st:i===0?"bad":"busy"}:{m:"green",st:"ok"}; });
           const sc=chainScene(ch,{sp:155,marks,byIndex:true,labelFn:(c,i,b)=>{ const diff=c.id!==ORIG_CHAIN[i].id; return (i%2?above:under)(b,diff?`${ORIG_CHAIN[i].id}→${c.id}`:"그대로",{tone:diff?(i===0?"bad":"sun"):"ok"}); }});
           return {B:sc.B,L:sc.L,W:sc.W};
         }}
      ]
    });
  })();

  return [DIFFS,MESSAGE,IGNORE,HISTORY,OBJECTS];
})();
