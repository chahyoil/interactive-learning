"use strict";
/* ═════════ 4장 여럿이 함께 ═════════ */

/* ───── 새 부품 ───── */
// 서류철: 뒤판, 종이, 앞판. st:"off"면 회색(꺼내지 않은 폴더). text는 앞면 이름
ART.git4Folder=(w,d,h,o)=>{ const m=o.st==="off"?MAT.off:MAT[o.m||"card"], y0=d*.2, t=d*.6; let s=cube(0,y0,0,w,t*.16,h*.86,m)+cube(w*.05,y0,h*.86,w*.36,t*.16,h*.1,m);
  if(o.st!=="off") s+=cube(w*.07,y0+t*.24,h*.06,w*.86,t*.2,h*.86,MAT.white)+onF(w*.14,h*.8,w*.5,h*.04,y0+t*.44,"#9fb1c6");
  s+=cube(0,y0+t*.5,0,w,t*.5,h*.64,m); if(o.text) s+=word(o.text,"F",w/2,y0+t,h*.34,o.fs||Math.min(17,h*.24),"#23211d"); return s; };
// 차단기 문: open이면 막대가 서고 초록불, 닫히면 빨강·하양 막대가 가로질러요
ART.git4Gate=(w,d,h,o)=>{ const y=d*.38, op=o.open, z=h*.5; let s=cube(0,0,0,w,d,5,MAT.steel)+cube(w*.03,y,5,14,14,h-5,MAT.navy)+cube(w*.86,y,5,12,12,z-5,MAT.navy);
  if(op) s+=cube(w*.03+14,y+3,z,9,8,h*.62,MAT.green); else for(let i=0;i<6;i++) s+=cube(w*.03+14+i*(w*.83-14)/6,y+3,z,(w*.83-14)/6,8,9,i%2?MAT.white:MAT.bad);
  const [a,b]=P(w*.03+7,y+7,h); return s+`<circle cx="${a.toFixed(1)}" cy="${(b-6).toFixed(1)}" r="7" style="fill:${op?LED.ok:LED.bad}"/>`+(o.icon?cube(w*.3,y,h*.68,w*.4,4,h*.3,MAT.white)+ico(o.icon,"F",w*.5,y+4,h*.83,h*.22,op?"#3b8152":"#d8553f",3):""); };
// 사이트의 한 화면: 제목 띠, 줄마다 표시(ok|bad|busy), 아래 단추(go면 초록)
ART.git4Page=(w,d,h,o)=>{ const Y=d*.62; let s=cube(w*.3,d*.25,0,w*.4,d*.5,4,MAT.steel)+cube(0,d*.42,4,w,d*.2,h-4,MAT.white)+onF(w*.04,h*.85,w*.92,h*.11,Y,"var(--acc)");
  if(o.title) s+=word(o.title,"F",w/2,Y,h*.905,o.fs||14,"#fff"); const rows=o.rows||[], rh=Math.min(h*.15,h*.62/Math.max(1,rows.length));
  rows.forEach(([t,st],i)=>{ const z=h*.82-(i+1)*rh; s+=onF(w*.05,z+rh*.1,w*.9,rh*.8,Y,st==="bad"?"#fbe0da":"#eef2f7"); if(st) s+=ico(st==="ok"?"check":st==="bad"?"x":"clock","F",w*.13,Y,z+rh*.5,rh*.62,st==="ok"?"#3b8152":st==="bad"?"#d8553f":"#b7862c",3); s+=word(t,"F",st?w*.56:w/2,Y,z+rh*.5,o.rs||13,"#23211d"); });
  if(o.btn) s+=onF(w*.2,h*.05,w*.6,h*.11,Y,o.go?"#55a66d":"#adb4bd")+word(o.btn,"F",w/2,Y,h*.105,13,"#fff"); return s; };
SIZE.git4Folder=[110,60,80]; SIZE.git4Gate=[130,40,96]; SIZE.git4Page=[210,40,180];

const [CLONE,PULLREQ,TEAMFLOW,HOOKS,BIGREPO]=(()=>{
  /* ───── 작은 저장소 모형: 커밋은 한 곳(W.db)에, 저장소마다 가진 커밋과 이름표 ───── */
  const NOTE4="연습용 작은 저장소예요. 커밋 번호는 앱이 만든 값이에요.", T_URL="https://git.example.com/team/menu.git", M_URL="https://git.example.com/me/menu.git";
  const mkW=()=>({db:{},n:0}), cid=(W,msg,par)=>{ const n=++W.n, id=hash(n+"|"+msg+"|"+par.join()).toString(16).padStart(8,"0").slice(0,7); W.db[id]={id,msg,par,n}; return id; };
  class Box{
    constructor(W,name,url=""){ Object.assign(this,{W,name,url,heads:{main:null},track:{},rem:{},at:"main",has:new Set(),guard:null,tags:{}}); }
    get head(){ return this.heads[this.at]; }
    past(id){ const s=new Set(), q=[id]; while(q.length){ const x=q.pop(); if(x&&!s.has(x)){ s.add(x); q.push(...this.W.db[x].par); } } return s; }
    commit(msg){ const p=this.head, id=cid(this.W,msg,p?[p]:[]); this.has.add(id); this.heads[this.at]=id; return id; }
    on(b){ if(!this.heads[b]) this.heads[b]=this.head; this.at=b; return this; }
  }
  const fork=(R,name="내 몫",url=M_URL)=>{ const F=new Box(R.W,name,url); F.heads={...R.heads}; R.has.forEach(x=>F.has.add(x)); F.tags={...R.tags}; return F; };
  const fetchR=(L,name,prune)=>{ const R=L.rem[name]||no(`‘${name}’이라는 원격이 없어요. git remote -v로 확인해 보세요.`), out=[];
    for(const [b,id] of Object.entries(R.heads)){ if(!id) continue; const k=name+"/"+b, old=L.track[k]; if(old===id) continue; for(const x of R.past(id)) L.has.add(x); L.track[k]=id; out.push(old?`   ${old.slice(0,4)}..${id.slice(0,4)}  ${b} -> ${k}`:` * [새 갈래]  ${b} -> ${k}`); }
    if(prune) for(const k of Object.keys(L.track)) if(k.startsWith(name+"/")&&!R.heads[k.slice(name.length+1)]){ delete L.track[k]; out.push(` - [지움]  ${k}`); }
    return out.join("\n"); };
  const cloneOf=(R,name="origin")=>{ const L=new Box(R.W,"내 컴퓨터"); L.rem[name]=R; fetchR(L,name); L.heads={main:L.track[name+"/main"]}; L.at="main"; return L; };
  const ahead=(L,a,b)=>{ const x=L.past(a), y=L.past(b); return [[...x].filter(i=>!y.has(i)).length,[...y].filter(i=>!x.has(i)).length]; };

  /* ───── 명령어 ───── */
  const words=s=>(s.match(/"[^"]*"|'[^']*'|[^\s"']+/g)||[]).map(w=>w.replace(/^(["'])(.*)\1$/,"$2"));
  const no=m=>{ throw {m}; };
  const find=(L,t)=>L.heads[t]||L.track[t]||L.tags[t]||(/^[0-9a-f]{4,}$/.test(t)?[...L.has].find(x=>x.startsWith(t)):null)||no(`‘${t}’이라는 갈래나 커밋이 없어요.`);
  const mergeIn=(L,t,label)=>{ const me=L.head; if(L.past(me).has(t)) return "Already up to date. (이미 다 들어 있어요)"; if(L.past(t).has(me)){ L.heads[L.at]=t; return `Fast-forward  ${me.slice(0,4)}..${t.slice(0,4)}\n(이름표만 앞으로 옮겼어요)`; } const id=cid(L.W,label+" 합치기",[me,t]); L.has.add(id); L.heads[L.at]=id; return `Merge made. 부모가 둘인 커밋 ${id}을 만들었어요.`; };
  function gitc(S,line){
    const w=words(line); if(!w.length) return ""; if(w[0]==="clear") return null;
    if(w[0]!=="git") no(`‘${w[0]}’는 이 단계에서 쓸 수 없어요. git 명령을 쳐 보세요.`);
    const c=w[1], a=w.slice(2), pos=a.filter(x=>!x.startsWith("-")), has=f=>a.includes(f);
    if(c==="clone"){ if(S.me) no("이미 받아 왔어요. 이 폴더에는 저장소가 있어요."); const url=pos[0]||no("받아 올 주소를 적어 주세요."), R=Object.values(S.sites).find(b=>b.url===url)||no(`fatal: repository '${url}' not found\n그 주소에는 저장소가 없어요.`); S.me=cloneOf(R); return `Cloning into 'menu'...\n커밋 ${S.me.has.size}개를 모두 받았어요.`; }
    const L=S.me||no("아직 받아 온 저장소가 없어요. 먼저 git clone 하세요.");
    if(c==="status"){ const o=[`On branch ${L.at}`], up=L.up?.[L.at]||"origin", t=L.track[up+"/"+L.at]; if(t){ const [p,q]=ahead(L,L.head,t); o.push(p||q?`${up}/${L.at}보다 ${[p&&p+"개 앞섬",q&&q+"개 뒤처짐"].filter(Boolean).join(", ")}`:`${up}/${L.at}와 같아요.`); } o.push("nothing to commit, working tree clean"); return o.join("\n"); }
    if(c==="log"){ const all=has("--all"), tips=all?[...Object.values(L.heads),...Object.values(L.track)]:[L.head], s=new Set(); for(const t of tips) if(t) for(const x of L.past(t)) s.add(x); const tag=id=>{ const r=[...Object.entries(L.heads).filter(e=>e[1]===id).map(e=>e[0]===L.at?"HEAD -> "+e[0]:e[0]),...Object.entries(L.track).filter(e=>e[1]===id).map(e=>e[0]),...Object.entries(L.tags).filter(e=>e[1]===id).map(e=>"tag: "+e[0])]; return r.length?` (${r.join(", ")})`:""; }; return [...s].sort((x,y)=>L.W.db[y].n-L.W.db[x].n).map(id=>`${id}${tag(id)} ${L.W.db[id].msg}`).join("\n"); }
    if(c==="branch"){ if(!a.length||has("-a")||has("-r")) return [...(has("-r")?[]:Object.keys(L.heads).filter(b=>L.heads[b]).map(b=>(b===L.at?"* ":"  ")+b)),...(has("-a")||has("-r")?Object.keys(L.track).map(b=>"  remotes/"+b):[])].join("\n");
      if(has("-d")||has("-D")){ const b=pos[0]; if(!L.heads[b]) no(`‘${b??""}’ 갈래가 없어요.`); if(b===L.at) no("지금 서 있는 갈래는 지울 수 없어요. 다른 갈래로 옮긴 뒤 지우세요."); if(has("-d")&&!L.past(L.head).has(L.heads[b])) no(`‘${b}’에 아직 합치지 않은 커밋이 있어요.`); delete L.heads[b]; return `Deleted branch ${b}.`; }
      if(L.heads[pos[0]]) no(`‘${pos[0]}’ 갈래가 이미 있어요.`); L.heads[pos[0]]=L.head; return ""; }
    if(c==="switch"||c==="checkout"){ const nw=has("-c")||has("-b"), b=pos[0]||no("어디로 옮길지 적어 주세요."); if(nw){ if(L.heads[b]) no(`‘${b}’ 갈래가 이미 있어요.`); L.heads[b]=L.head; L.at=b; return `Switched to a new branch '${b}'`; }
      if(L.heads[b]){ L.at=b; return `Switched to branch '${b}'`; } const t=Object.keys(L.track).find(k=>k.endsWith("/"+b)); if(t){ L.heads[b]=L.track[t]; L.at=b; return `'${b}' 갈래를 새로 만들어 ${t}를 따라가게 했어요.\nSwitched to a new branch '${b}'`; } no(`‘${b}’ 갈래가 없어요. 새로 만들려면 git switch -c ${b}`); }
    if(c==="commit"){ const k=a.findIndex(x=>/^-a?m$/.test(x)), msg=k>=0?a[k+1]:no('메시지를 -m 뒤에 적어 주세요. 예: git commit -am "가격 고침"'); if(!msg) no("메시지가 비었어요."); const id=L.commit(msg); return `[${L.at} ${id}] ${msg}`; }
    if(c==="remote"){ const sub=pos[0]; if(!a.length) return Object.keys(L.rem).join("\n"); if(has("-v")) return Object.entries(L.rem).flatMap(([n,R])=>[`${n}\t${R.url} (fetch)`,`${n}\t${R.url} (push)`]).join("\n");
      if(sub==="add"){ const [,n,u]=pos; if(!n||!u) no("git remote add 이름 주소 모양으로 적어 주세요."); if(L.rem[n]) no(`‘${n}’ 원격이 이미 있어요.`); L.rem[n]=Object.values(S.sites).find(b=>b.url===u)||no("그 주소에는 저장소가 없어요."); return ""; }
      if(sub==="rename"){ const [,x,y]=pos; if(!y||L.rem[y]) no("사용하지 않은 새 이름이 필요해요."); if(!L.rem[x]) no(`‘${x??""}’ 원격이 없어요.`); for(const k in L.up) if(L.up[k]===x)L.up[k]=y; L.rem[y]=L.rem[x]; delete L.rem[x]; for(const k of Object.keys(L.track)) if(k.startsWith(x+"/")){ L.track[y+k.slice(x.length)]=L.track[k]; delete L.track[k]; } return ""; }
      no("remote 뒤에는 -v, add, rename을 쓸 수 있어요."); }
    if(c==="fetch"){ const n=pos[0]||"origin"; return fetchR(L,n,has("--prune")||has("-p"))||"새로 받을 게 없어요."; }
    if(c==="merge"){ const t=pos[0]||no("무엇을 합칠지 적어 주세요."); return mergeIn(L,find(L,t),t); }
    if(c==="pull"){ const n=L.up?.[L.at]||"origin", f=fetchR(L,n,has("--prune")), t=L.track[n+"/"+L.at]||no(`원격에 ‘${L.at}’ 갈래가 없어요.`); return (f?f+"\n":"")+mergeIn(L,t,n+"/"+L.at); }
    if(c==="push"){ const del=has("--delete"), force=has("--force")||has("-f")||has("--force-with-lease"), rn=pos[0]||L.up?.[L.at]||"origin", R=L.rem[rn]||no(`‘${rn}’이라는 원격이 없어요.`), b=pos[1]||L.at;
      if(force) no("강제 전송은 막혀 있어요. 먼저 받아서 합쳐요.");
      if(R.guard?.includes(b)) no(`! [remote rejected] ${b} -> ${b}\n(지킨 갈래예요. ${force?"강제로 올리기는 막혀 있어요.":del?"지울 수 없어요.":"합치기 부탁으로만 바꿀 수 있어요."})`);
      if(del){ if(!R.heads[b]) no(`원격에 ‘${b}’ 갈래가 없어요.`); delete R.heads[b]; delete L.track[rn+"/"+b]; return ` - [지움]  ${b}`; }
      const id=L.heads[b]||no(`‘${b}’ 갈래가 없어요.`), now=R.heads[b];
      if(!now&&!has("-u")&&!pos[1]) no(`‘${b}’는 처음 올리는 갈래예요.\ngit push -u origin ${b}`);
      if(now===id){ L.track[rn+"/"+b]=id; return "Everything up-to-date"; }
      if(now&&!L.past(id).has(now)) no("! [rejected] (fetch first)\n원격에 내게 없는 커밋이 있어요. 먼저 받아서 합치세요.");
      for(const x of L.past(id)) R.has.add(x); R.heads[b]=id; L.track[rn+"/"+b]=id; if(has("-u")) (L.up??={})[b]=rn; return `${now?`   ${now.slice(0,4)}..${id.slice(0,4)}`:" * [새 갈래]"}  ${b} -> ${b}`; }
    no(`이 연습장에서는 git ${c??""}을 쓸 수 없어요.`);
  }
  // 터미널: 엔터를 치면 sh(S,글)
  const runner=sh=>(S,v)=>{ v=(v||"").trim(); if(!v) return; let o; try{ const r=sh(S,v); if(r===null){ S.log=[]; return; } o=r?[{c:"out",t:r}]:[]; }catch(e){ if(e?.m===undefined) throw e; o=[{c:"err",t:e.m}]; } S.log.push({c:"cmd",t:v},...o); if(S.log.length>60) S.log=S.log.slice(-60); S.hist.push(v); };
  const hands=(S,list,done,hint)=>`<style>#body .term .log{max-height:76px} #body .term{padding:6px 10px;margin-bottom:6px;line-height:1.45} #body .picks.code{gap:4px} #body .picks.code button{padding:4px 7px;overflow-wrap:anywhere} #body p{margin:5px 0;line-height:1.5} #body .real{margin-top:7px;padding:6px 10px;line-height:1.45}</style>${term(S.log,"run")}<div class="picks code">${list.map(t=>`<button type="button" data-run="run" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div><p class="${done?"ok-msg":""}" style="margin-top:10px">${done||hint}</p>`;
  const used=(S,re)=>S.hist.some(c=>re.test(c));
  // 레슨 틀: 단계마다 set()이 처음 상태를 만들어요
  const course=o=>({legend:NOTE4,hud:S=>o.steps[S.step].hud(S),...o,init:()=>({step:0,log:[],hist:[],...(o.vars||{}),...(o.steps[0].set?.()||{})}),enter:S=>{ S.log=[]; S.hist=[]; Object.assign(S,o.vars||{},o.steps[S.step].set?.()||{}); },acts:{run:runner(o.sh||gitc),...(o.acts||{})}});

  /* ───── 그림 도우미 ───── */
  const fit=(t,w,size=16)=>{ if(textW(t,size)<=w) return t; while(t&&textW(t+"…",size)>w) t=t.slice(0,-1); return t+"…"; };
  const depth=W=>{ const m={}, f=id=>m[id]??=Math.max(-1,...W.db[id].par.map(f))+1; return f; };
  // 저장소 하나의 커밋 줄. 열은 깊이, 줄은 갈래. own이면 지금 자리를 노랗게
  function rowG(R,{pre="",y=0,x0=-200,gap=128,own=false,dark=false,lowerGap=58,mark={}}={}){
    const W=R.W, dp=depth(W), tips=[R.heads.main,...Object.entries(R.heads).filter(e=>e[0]!=="main").map(e=>e[1]),...Object.values(R.track)].filter(Boolean), show=new Set();
    for(const t of tips) for(const x of R.past(t)) show.add(x);
    const lane={}, top={}; let nl=0; [...tips,...show].forEach((t,i)=>{ const run=[]; let x=t; while(x&&show.has(x)&&lane[x]===undefined){ run.push(x); x=W.db[x].par[0]; } if(run.length){ const k=Object.keys(top).find(l=>top[l]===x&&x), l=i===0?0:k!==undefined?+k:++nl; for(const r of run) lane[r]=l; top[l]=run[0]; } });
    const B=[], L=[], Wi=[];
    for(const id of show){ const c=W.db[id]; B.push({id:pre+id,x:x0+dp(id)*gap,y:y+lane[id]*100,z:0,w:104,d:64,h:26,top:fit(c.msg,94),ts:16,face:id.slice(0,4),fs:16,tone:mark[id]||(own&&id===R.head?"sun":c.par.length>1?"acc":dark?"dark":"")}); c.par.forEach((p,k)=>{ if(show.has(p)) Wi.push({from:pre+id,to:pre+p,tone:k?"acc":"solid",arrow:1}); }); }
    const ref={}, add=(id,n)=>{ if(id&&show.has(id)) (ref[id]??=[]).push(n); };
    for(const [n,id] of Object.entries(R.heads)) add(id,own&&n===R.at?"HEAD → "+n:n); for(const [n,id] of Object.entries(R.track)) add(id,n); for(const [n,id] of Object.entries(R.tags)) add(id,n);
    // 휴대폰에서는 이름표가 최대 1.5배 커져요. 아랫줄이 있으면 main 오른쪽을 써요.
    const branched=Object.values(lane).some(n=>n>0);
    for(const [id,ns] of Object.entries(ref)){
      const b=B.find(v=>v.id===pre+id), txt=ns.join(", "), half=(textW(txt,15,700)+24)*.75;
      let shift=0, dy=-50;
      if(lane[id]) dy=lowerGap;
      else if(own && !branched){
        dy=100;
        // 다음 커밋의 앞면을 비우도록 긴 이름표의 오른쪽 끝을 맞춰요.
        if(B.some(v=>v.x>b.x)) shift=-Math.max(0,half-20)/(2*C);
      } else if(own){
        dy=12;
        shift=(half+80)/(2*C);
      } else if(dark && half>65){
        dy=-64;
        shift=(half-20)/(2*C);
      }
      L.push({id:pre+"r_"+id,x:b.x+52+shift,y:b.y+32-shift,z:26,dy,text:txt,tone:ns.some(n=>n.startsWith("HEAD"))?"sun":ns.every(n=>n.includes("/"))?"mute":""});
    }
    return {B,L,W:Wi};
  }
  const join=(...s)=>({B:s.flatMap(x=>x.B||[]),L:s.flatMap(x=>x.L||[]),W:s.flatMap(x=>x.W||[]),V:s.flatMap(x=>x.V||[])});
  const site=(id,x,y,o={})=>part("tower",id,x,y,{w:74,d:66,h:96,icon:"globe",...o}), pc=(id,x,y,o={})=>part("laptop",id,x,y,{w:96,d:72,h:72,...o});

  /* ═════════ 기존 레슨: 멀리 있는 저장소와 주고받기에 두 단계 더하기 ═════════ */
  { const R0=KEEP.remote, two=R0.steps[0].scene, base=R0.steps[4].repo, go=R0.acts.run;
    // 기존 저장소와 그림은 유지하고 강제 전송은 실습에서도 막아요.
    R0.acts.run=(S,v)=>{
      const cmd=v.replace(/["']/g,"").trim();
      if(/^git\s+remote\s+-v$/.test(cmd)){
        S.hist.push(v); S.log.push({c:"cmd",t:v},{c:"out",t:"origin  "+T_URL+" (fetch)\norigin  "+T_URL+" (push)"}); return;
      }
      if(/(--force|-f\b)/.test(cmd)&&/push/.test(cmd)){
        const stale=S.R.track["origin/main"]!==S.R.remote.heads.main;
        S.hist.push(v); S.log.push({c:"cmd",t:v},{c:"err",t:stale&&cmd.includes("--force-with-lease")?"원격이 바뀌어 멈췄어요. 먼저 받아서 확인해요.":"함께 쓰는 갈래라 강제 전송을 막았어요."});return;
      }
      go(S,v);
    };
    Object.assign(R0.steps[5],{n:"기록 보호",h:"강제로 덮어쓰지 않아요",
      b:"<p>친구가 먼저 올렸어요. 두 요청을 보내 보고 <b>어디서 막히는지</b> 견줘 봐요.</p>",
      c:S=>hands(S,["git push --force-with-lease","git push --force","git fetch"],false,"lease는 예상과 다른 원격에서 멈춰요. 여기서는 서버도 강제 전송을 막아요."),
      r:"fetch 뒤에는 예상 번호가 바뀌어 lease만으로 친구의 기록을 지키지 못할 수 있어요. 먼저 받아서 합쳐요."});
    const mk=()=>{ const R=base(), T={R,log:[],hist:[]}; for(const c of ['echo 포스터 > 광고.txt','git add .','git commit -m "광고 추가"']) go(T,c); return R; };
    const cnt=(R,a,b)=>{ const x=R.past(a), y=R.past(b); return [[...x].filter(i=>!y.has(i)).length,[...y].filter(i=>!x.has(i)).length]; }, say=([p,q])=>`${p}개 앞섬 · ${q}개 뒤처짐`;
    const hk=hands;
    more(R0,{goals:[["fetch 전후로 앞섬과 뒤처짐 세기",0],["받으며 옮겨 붙이기",1]],steps:[
      {n:"앞뒤 세기",k:"직접 해보기",h:"몇 개 앞서고 몇 개 뒤졌나요?",repo:mk,
       b:`<p>내 main에는 새 커밋이 <b>2개</b>, 원격에는 친구 커밋이 <b>1개</b> 있어요. <code>git status</code>는 origin/main과 견줘서 <b>앞섬</b>과 <b>뒤처짐</b>을 세어 줘요.</p>`,
       c:S=>{ const f=S.R.track["origin/main"]===S.R.remote.heads.main, i=S.hist.findIndex(h=>/fetch/.test(h)); return hk(S,["git remote -v","git status","git fetch"],f&&i>=0&&S.hist.slice(i).some(h=>/status/.test(h))&&"<b>2개 앞섬, 1개 뒤처짐.</b> 받아 오기 전에는 뒤처진 걸 몰랐어요.",f?"받아 왔어요. 이제 status를 다시 쳐 보세요.":"remote -v로 origin을 보고 fetch 전후에 status를 견줘요."); },
       r:`status는 인터넷에 묻지 않고, 마지막으로 받아 온 origin/main과 견줘요. 그래서 세기 전에 fetch해요.`,
       hud:S=>[["origin/main과 견주면",say(cnt(S.R,S.R.heads.main,S.R.track["origin/main"])),1],["지금 원격과 견주면",say(cnt(S.R,S.R.heads.main,S.R.remote.heads.main)),0]],
       scene:two},
      {n:"옮겨 받기",k:"직접 해보기",h:"합치기 커밋 없이 받아요",repo:mk,
       b:`<p><code>git pull --rebase</code>는 받아 온 뒤, 아직 올리지 않은 <b>내 커밋을 원격 끝에 새로 만들어</b> 붙여요. 합치기 커밋 없이 한 줄이 돼요.</p>`,
       c:S=>{ const R=S.R, ok=R.remote.heads.main===R.heads.main&&[...R.past(R.heads.main)].every(i=>R.db[i].parents.length<2)&&R.past(R.heads.main).size>4; return hk(S,["git pull --rebase","git log","git push"],ok&&"<b>한 줄로 올라갔어요.</b> 내 커밋 2개가 친구 커밋 뒤에 붙었어요.",R.past(R.head).has(R.remote.heads.main)?"받아서 옮겨 붙였어요. 점선은 남겨진 옛 커밋이에요. 이제 push 해요.":"먼저 받으며 옮겨 붙여 보세요."); },
       r:`옮겨 붙이면 내 커밋 번호가 바뀌어요. 아직 아무도 안 받아 간 커밋이라 괜찮아요. 늘 이렇게 하려면 pull.rebase 설정을 켜요.`,
       hud:S=>[["아직 안 올린 커밋",cnt(S.R,S.R.heads.main,S.R.remote.heads.main)[0]+"개",1],["합치기 커밋",[...S.R.past(S.R.heads.main)].filter(i=>S.R.db[i].parents.length>1).length+"개",0]],
       scene:two}
    ]});
  }

  /* ═════════ 1. 저장소 복제하기 ═════════ */
  const CLONE_=(()=>{
    const team=(ev=true,more=0)=>{ const W=mkW(), up=new Box(W,"원본",T_URL); up.commit("가게 시작"); up.commit("메뉴 추가"); if(ev){ up.on("event").commit("행사 준비"); up.at="main"; } up.commit("가격 표시"); for(let i=0;i<more;i++) up.commit(["시간 추가","사진 넣기"][i]); return up; };
    const pair=S=>{ const up=S.sites.up, g=rowG(up,{pre:"s_",y:-350,x0:-170,dark:true,lowerGap:100}), t=site("site",-330,-318); const B=[t,...g.B], L=[under(t,"코드 저장소 사이트"),...g.L], Wi=[...g.W];
      const p=pc("me",-330,122,{ui:S.me?"web":"blank"}); B.push(p); L.push(under(p,"내 컴퓨터"));
      if(S.me){ const m=rowG(S.me,{pre:"m_",y:90,x0:-170,own:true,lowerGap:100}); B.push(...m.B); L.push(...m.L); Wi.push(...m.W,{...link(t,p),flow:go2(1.2,"sun",3)}); } else { L.push({id:"empty",x:-60,y:122,z:0,dy:0,text:"아직 비어 있어요",tone:"mute"}); Wi.push(link(t,p)); }
      return {B,L,W:Wi,V:[[230,-250,0],[230,250,0]]}; };
    // 원본, 내 몫, 내 컴퓨터를 세모로
    const tri=(S,o={})=>{ const u=site("up",-250,-130,{m:"white"}), f=site("fk",230,-130,{m:"sun"}), p=pc("me",-10,190), hi=o.hi??-1, pth=[()=>link(u,f),()=>link(f,p,{turn:"y"}),()=>link(f,p,{turn:"y"}),()=>link(u,f),()=>link(u,p,{turn:"y"})], TX=["포크","clone","push","합치기 부탁","원본 받기"];
      const Wi=[link(u,f),link(f,p,{turn:"y"}),...(o.up===false?[]:[link(u,p,{turn:"y"})])], L=[under(u,o.say===false?"원본":"원본 · upstream",{tone:o.upT||"mute"}),under(f,"내 몫 · origin",{tone:"mute"}),under(p,"내 컴퓨터",{tone:"mute"})];
      if(hi>=0){ const q=pth[hi]().p, at=[[-10,-130],[230,60],[230,60],[-10,-130],[-250,60]][hi]; Wi.push({p:q,tone:"road",flow:{...go2(1.1,"sun",3),rev:hi===2||hi===3}}); if(o.say!==false) L.push({id:"act",x:at[0],y:at[1],z:2,dy:-24,text:TX[hi],tone:"sun"}); }
      return {B:[u,f,p,...(o.B||[])],L:[...L,...(o.tags||[])],W:Wi}; };
    const FL=[["포크","사이트 안에서 원본을 <b>내 몫</b>으로 통째로 복사해요. 버튼 하나면 돼요."],["clone","내 몫을 내 컴퓨터로 받아 와요. 이 원격의 이름이 <b>origin</b>이 돼요."],["push","고친 커밋은 내 몫(origin)에 올려요. 원본은 건드리지 못해요."],["합치기 부탁","내 몫의 갈래를 원본에 합쳐 달라고 사이트에서 부탁해요. 다음 레슨에서 배워요."],["원본 받기","원본의 새 커밋은 <b>upstream</b>이라는 원격으로 받아 와요."]];
    const HIS=seq(5000,(()=>{ const r=rng(41); return ()=>expo(r,40); })()), DP=[1,10,100,1000,5000], SNAP=30000, sizeK=d=>SNAP+HIS.slice(0,d-1).reduce((a,b)=>a+b,0), mb=k=>k>=1000?num1(Math.round(k/100)/10)+"MB":Math.round(k)+"KB";
    return course({id:"clone",title:"저장소 복제하기",sub:"남의 저장소를 받아 오고, 내 몫으로 떼어 와서 원본을 따라가요.",key:"clone fork 포크 upstream origin remote depth 얕은 복제 https ssh",vars:{fl:0,dp:1,way:0},
      goals:[["clone은 기록까지 통째로",0],["원격 갈래와 내 갈래",1],["포크와 원격 세 곳",2],["upstream 더하고 따라잡기",3],["얕게 받기와 주소 두 가지",5]],
      steps:[
        {n:"받아 오기",k:"직접 해보기",h:"저장소를 통째로 받아 와요",set:()=>({sites:{up:team()},me:null}),
         b:`<p>사이트에 있는 저장소를 처음 받을 때는 <code>git clone 주소</code>를 써요. 마지막 모습만이 아니라 <b>지난 커밋 모두</b>를 받아 와요.</p>`,
         c:S=>hands(S,[`git clone ${T_URL}`,"git log --oneline --all"],S.me&&`<b>커밋 ${S.me.has.size}개를 모두 받았어요.</b> 이제 인터넷 없이도 기록을 볼 수 있어요.`,"주소 단추를 누르거나 직접 쳐 보세요."),
         r:`받은 폴더 안의 숨은 .git 폴더에 기록이 모두 들어 있어요. 사이트가 멈춰도 내 컴퓨터에서 계속 일할 수 있어요.`,
         hud:S=>[["사이트의 커밋",S.sites.up.has.size+"개",0],["내 컴퓨터의 커밋",(S.me?S.me.has.size:0)+"개",1]],
         scene:pair},
        {n:"원격 갈래",k:"직접 해보기",h:"받아 오면 무엇이 생기나요?",set:()=>{ const up=team(); return {sites:{up},me:cloneOf(up)}; },
         b:`<p>clone하면 <b>내 갈래는 main 하나</b>만 생겨요. 사이트의 갈래는 <b>origin/</b>이 붙은 <b>원격 갈래</b>로 따라와요. 원격 갈래는 사이트의 모습을 적어 둔 쪽지예요.</p>`,
         c:S=>hands(S,["git branch","git branch -a","git switch event","git branch"],S.me.heads.event&&"<b>event 갈래가 생겼어요.</b> origin/event에서 시작한 내 갈래예요.","원격 갈래로는 직접 커밋하지 않아요. 같은 이름으로 옮기면 내 갈래를 만들어 줘요."),
         r:`git switch event는 내 갈래가 없고 origin/event만 있을 때, 그걸 따라가는 갈래를 새로 만들어요.`,
         hud:S=>[["내 갈래",Object.keys(S.me.heads).filter(b=>S.me.heads[b]).length+"개",1],["원격 갈래",Object.keys(S.me.track).length+"개",0]],
         scene:pair},
        {n:"내 몫",k:"직접 해보기",h:"올릴 권한이 없으면 포크해요",set:()=>({}),
         b:`<p>원본에 올릴 권한이 없을 때는, 사이트에서 저장소를 <b>내 몫으로 복사</b>해요. 이걸 <b>포크</b>라고 해요. 그러면 저장소가 원본, 내 몫, 내 컴퓨터 <b>세 곳</b>이 돼요.</p>`,
         c:S=>ctl(picks("어느 길을 볼까요?","fl",FL.map(f=>f[0]),S.fl))+`<p>${FL[S.fl][1]}</p>`,
         r:`포크는 Git 명령이 아니라 코드 저장소 사이트의 기능이에요. 원본을 가진 사람이 허락하지 않아도 공개 저장소면 할 수 있어요.`,
         hud:S=>[["고른 길",FL[S.fl][0],1],["저장소","세 곳",0]],
         scene:S=>tri(S,{hi:S.fl})},
        {n:"원격 더하기",k:"직접 해보기",h:"원본도 원격으로 이어요",set:()=>{ const up=team(false), f=fork(up); return {sites:{up,f},me:cloneOf(f)}; },
         b:`<p>내 몫은 <b>origin</b>이에요. 원본도 <b>upstream</b>으로 더하고 받아 보세요.</p>`,
         c:S=>hands(S,["git remote -v",`git remote add upstream ${T_URL}`,"git fetch upstream","git remote rename upstream team"],S.me.rem.team?"원본의 새 이름은 team이에요.":S.me.rem.upstream&&S.me.track["upstream/main"]&&"<b>받았어요.</b> 이제 원본 이름을 team으로 바꿔 봐요.",S.me.rem.upstream?"이어졌어요. 이제 upstream에서 받아 와 보세요.":"remote -v로 주소를 확인해요."),
         r:`remote rename은 주소를 그대로 두고 별명만 바꿔요.`,
         hud:S=>[["원격",Object.keys(S.me.rem).join(", "),1],["원격 갈래",Object.keys(S.me.track).length+"개",0]],
         scene:S=>{ const m=S.me, on=!!(m.rem.upstream||m.rem.team), got=!!(m.track["upstream/main"]||m.track["team/main"]); return tri(S,{up:on,upT:on?"sun":"mute",W:[],say:false,tags:[{id:"t_o",x:230,y:60,z:2,dy:-24,text:"origin",tone:"sun"},...(on?[{id:"t_u",x:-250,y:60,z:2,dy:-24,text:m.rem.team?"team":"upstream",tone:"sun"}]:[])],hi:got?4:-1}); }},
        {n:"따라잡기",k:"직접 해보기",h:"원본이 앞서 나갔어요",set:()=>{ const up=team(false), f=fork(up), me=cloneOf(f); me.rem.upstream=up; fetchR(me,"upstream"); up.commit("시간 추가"); up.commit("사진 넣기"); return {sites:{up,f},me}; },
         b:`<p>그사이 원본에 커밋 2개가 들어왔어요. 내 몫은 저절로 따라가지 않아요. <b>원본에서 받아 내 main에 합치고, 내 몫에 올려요.</b></p>`,
         c:S=>{ const {up,f}=S.sites, m=S.me, ok=f.heads.main===up.heads.main; return hands(S,["git fetch upstream","git merge upstream/main","git push origin main"],ok&&"<b>내 몫도 원본을 따라잡았어요.</b> 세 곳이 같은 커밋을 가리켜요.",m.past(m.heads.main).has(up.heads.main)?"내 컴퓨터는 따라잡았어요. 이제 내 몫(origin)에 올려요.":m.track["upstream/main"]===up.heads.main?"받아 왔어요. 이제 내 main에 합쳐요.":"먼저 원본에서 받아 와요."); },
         r:`원본이 내 main에서 이어졌다면 빨리 감기로 따라잡아요. 내 일은 따로 갈래를 내서 해요.`,
         hud:S=>{ const {up,f}=S.sites; return [["내 몫이 원본보다",ahead(up,up.heads.main,f.heads.main)[0]+"개 뒤처짐",1],["내 컴퓨터가 원본보다",[...up.past(up.heads.main)].filter(i=>!S.me.past(S.me.heads.main).has(i)).length+"개 뒤처짐",0]]; },
         scene:S=>{ const {up,f}=S.sites, x0=-160, a=rowG(up,{pre:"u_",y:-330,x0,dark:true}), b=rowG(f,{pre:"f_",y:-80,x0,dark:true}), c=rowG(S.me,{pre:"m_",y:170,x0,own:true}), A=site("up",-330,-298,{m:"white"}), F=site("fk",-330,-48,{m:"sun"}), M=pc("me",-330,202); return join(a,b,c,{B:[A,F,M],L:[under(A,"원본"),under(F,"내 몫"),under(M,"내 컴퓨터")]}); }},
        {n:"얕게 받기",k:"직접 해보기",h:"최근 것만 받아도 될 때",legend:"크기는 설명을 위해 만든 예시예요. 마지막 모습 30MB, 커밋마다 바뀐 부분은 평균 40KB로 잡았어요.",set:()=>({}),
         b:`<p>커밋이 <b>5,000개</b> 쌓인 저장소예요. <code>git clone --depth 숫자</code>를 쓰면 최근 커밋 몇 개만 받아요. 깊이를 바꿔 받는 크기를 견줘 보세요.</p>`,
         c:S=>{ const d=DP[S.dp], k=sizeK(d), all=sizeK(5000); return ctl(range("받을 커밋 수(깊이)","dp",S.dp,0,4,1,num(d)+"개","1개","전부"))+`<p>${d===5000?`기록을 모두 받으면 <b>${mb(all)}</b>예요.`:`<b>${mb(k)}</b>만 받아요. 전부 받을 때(${mb(all)})의 <b>${pct(k/all)}</b>예요.`} ${d===1?"자동 검사 기계처럼 기록을 볼 일이 없을 때 알맞아요.":d===5000?"":"그보다 옛 기록은 볼 수 없어요."}</p>`; },
         r:`얕게 받은 저장소에서는 옛 log나 blame을 볼 수 없어요. 나중에 git fetch --unshallow로 나머지를 받을 수 있어요.`,
         hud:S=>[["받는 크기",mb(sizeK(DP[S.dp])),1],["받는 커밋",num(DP[S.dp])+"개",0]],
         scene:S=>{ const d=DP[S.dp], all=sizeK(5000), k=sizeK(d), t=site("site",-260,0), a=part("bar","full",120,-110,{h:Math.max(6,190),m:"steel",grow:1}), b=part("bar","shal",120,110,{h:Math.max(6,k/all*190),m:"sun",grow:1}); return {B:[t,a,b],L:[under(t,"커밋 5,000개"),above(a,"전부 "+mb(all),{tone:"mute"}),above(b,(d===5000?"전부 ":"깊이 "+num(d)+" ")+mb(k),{tone:"sun"})],W:[link(t,a),{...link(t,b),flow:go2(1.2,"sun",2)}],V:[[120,-110,215]]}; }},
        {n:"두 가지 주소",k:"직접 해보기",h:"https와 ssh, 무엇이 다를까요?",set:()=>({}),
         b:`<p>같은 저장소를 두 주소로 부를 수 있어요. <b>연결 방식과 신원 확인 방법</b>을 견줘요.</p>`,
         c:S=>ctl(picks("주소","way",["https","ssh"],S.way))+`<p><code>${S.way?"git@git.example.com:me/menu.git":"https://git.example.com/me/menu.git"}</code></p><p>${S.way?"<b>열쇠 한 쌍</b>을 만들어요. 공개 열쇠는 사이트에 등록하고, 개인 열쇠는 내 컴퓨터에만 둬요.":"이 예에서는 사이트에서 만든 <b>토큰</b>을 비밀번호 대신 내요. 많은 사이트가 계정 비밀번호는 받지 않아요."}</p>`,
         r:`개인 열쇠와 토큰은 비밀번호와 같아요. 남에게 보내거나 저장소에 담지 않아요. 잃어버렸다면 사이트에서 바로 지워요.`,
         hud:S=>[["주소",S.way?"ssh":"https",1],["필요한 것",S.way?"열쇠 한 쌍":"토큰",0]],
         scene:S=>{ const p=pc("me",-230,40), t=site("site",230,40), k=S.way?part("safe","key",-230,-130,{w:62,d:54,h:62,icon:"key",m:"sun"}):part("doc","key",-230,-120,{w:40,d:18,h:52,m:"sun"}), q=S.way?part("safe","pub",230,-130,{w:62,d:54,h:62,icon:"key",m:"white"}):part("safe","pub",230,-130,{w:62,d:54,h:62,icon:"lock",m:"white"}); return {B:[p,t,k,q],L:[under(p,"내 컴퓨터"),under(t,"코드 저장소 사이트"),above(k,S.way?"개인 열쇠":"토큰",{tone:"sun"}),above(q,S.way?"공개 열쇠 등록":"토큰 확인",{tone:"mute"})],W:[{...link(p,t),flow:go2(1.3,"sun",3)}]}; }}
      ]});
  })();

  /* ═════════ 2. 합쳐 달라고 부탁하기 ═════════ */
  const PR_=(()=>{
    const B0="free-label", team=()=>{ const W=mkW(), t=new Box(W,"팀 저장소",T_URL); t.commit("가게 시작"); t.commit("메뉴 추가"); t.commit("가격 표시"); return t; };
    const pushed=(n=1)=>{ const t=team(), me=cloneOf(t); me.on(B0); for(let i=0;i<n;i++) me.commit(["무료 표시","값 없으면 숨김"][i]); t.heads[B0]=me.head; me.has.forEach(x=>t.has.add(x)); me.track["origin/"+B0]=me.head; (me.up??={})[B0]="origin"; return {sites:{t},me}; };
    const pair=S=>{ const t=S.sites.t, x0=-150, g=rowG(t,{pre:"s_",y:-240,x0,dark:true}), m=rowG(S.me,{pre:"m_",y:70,x0,own:true,lowerGap:100}), T=site("site",-320,-208), M=pc("me",-320,102); return join(g,m,{B:[T,M],L:[under(T,"코드 저장소 사이트"),under(M,"내 컴퓨터")],W:[link(T,M)]}); };
    const CM=[["이상해요. 다시 해 주세요.","무엇이 이상한지 몰라서 고칠 수가 없어요.","막연해요"],["값이 비면 ‘원’만 남지 않을까요?","줄을 짚어 구체적으로 물어요. 바로 확인하고 고칠 수 있어요.","구체적인 질문"],["저라면 이렇게 안 짜요.","사람과 취향을 말할 뿐, 무엇을 바꿀지 알려 주지 않아요.","취향 이야기"]];
    const WAY=[["merge","갈래의 커밋 3개를 그대로 두고, <b>부모가 둘인 합치기 커밋</b>을 더해요. 있었던 일이 그대로 남아요."],["squash","3개를 <b>커밋 하나로 뭉쳐</b> main에 붙여요. main이 한 줄로 깔끔하지만 작은 단계는 사라져요."],["rebase","3개를 main 끝에 <b>새로 만들어</b> 한 줄로 이어요. 번호가 바뀐 새 커밋이에요."]];
    const merged=k=>{ const t=team(), W=t.W, base=t.head; t.on(B0); ["무료 표시","값 없으면 숨김","테스트 고침"].forEach(m=>t.commit(m)); t.at="main"; t.commit("시간 추가"); const tip=t.heads[B0];
      if(k===0){ t.heads.main=cid(W,"부탁 #12 합치기",[t.head,tip]); } else if(k===1){ t.commit("0원이면 무료 표시 (#12)"); } else if(k===2){ for(const m of ["무료 표시","값 없으면 숨김","테스트 고침"]) t.commit(m); } t.has=new Set([...t.past(t.heads.main),...t.past(tip)]); void base; return t; };
    const LN=[50,100,200,400,800,1600], EYE=200;
    return course({id:"pr",title:"합쳐 달라고 부탁하기",sub:"갈래를 올리고, 검토와 자동 검사를 거쳐 main에 합쳐요.",key:"pull request 풀 리퀘스트 merge request 코드 리뷰 검토 squash rebase CI",vars:{draft:"",opened:0,cm:0,ci:0,fix:0,way:0,ln:3},
      acts:{open:S=>{S.opened=Number(!!S.draft.trim());},check:S=>{ S.ci=1; }, fix:S=>{ S.fix=1; S.ci=0; }},
      goals:[["갈래를 올리고 부탁 열기",0],["무엇을 왜 바꿨는지 쓰기",1],["좋은 의견 달기",2],["고쳐서 다시 올리기",3],["자동 검사와 합치는 방법",4],["합친 뒤 정리하고 작게 나누기",6]],
      steps:[
        {n:"갈래 올리기",k:"직접 해보기",h:"내 갈래를 사이트에 올려요",set:()=>{ const t=team(); return {sites:{t},me:cloneOf(t)}; },
         b:`<p>main은 여럿이 함께 써요. 새 일은 <b>내 갈래</b>에서 하고, 다 되면 사이트에 올린 뒤 <b>합쳐 달라고 부탁</b>해요. 이 부탁을 <b>풀 리퀘스트</b>(PR)라고 많이 불러요.</p>`,
         c:S=>hands(S,[`git switch -c ${B0}`,'git commit -am "무료 표시"',`git push -u origin ${B0}`],S.sites.t.heads[B0]&&"<b>올라갔어요.</b> 사이트가 ‘합치기 부탁을 열까요?’ 하고 물어봐요.","갈래를 만들고, 커밋하고, 올려요."),
         r:`사이트마다 이름이 조금 달라요. 머지 리퀘스트(MR)라고 부르는 곳도 있어요. 하는 일은 같아요.`,
         hud:S=>[["사이트의 갈래",Object.keys(S.sites.t.heads).filter(b=>S.sites.t.heads[b]).length+"개",1],["서 있는 갈래",S.me.at,0]],
         scene:pair},
        {n:"부탁 글",k:"직접 해보기",h:"무엇을, 왜 바꿨는지 써요",set:()=>pushed(),
         b:`<p>검토하는 사람은 내 머릿속을 몰라요. 제목은 <b>한 줄 요약</b>, 본문에는 <b>무엇을, 왜</b> 바꿨고 <b>어떻게 확인</b>하는지 적어요.</p>`,
         c:S=>ctl(editor("0원 표시를 바꾼 이유와 확인 방법","draft",S.draft,2)+act("open","부탁 열기"))+"<p>"+(S.draft.trim()?(S.opened?"부탁을 열었어요. 내용을 고치면 미리보기도 바뀌어요.":"0원과 일반 가격을 어떻게 시험했는지도 적어 보세요."):"예를 들어 ‘0원을 품절로 오해해서 무료로 바꿨어요’처럼 써요.")+"</p>",
         r:"제목에는 핵심 고침을 적어요. 본문에 관련 문제 번호도 적으면 배경을 찾기 쉬워요.",
         hud:S=>[["부탁",S.draft.trim()&&S.opened?"열림":"작성 중",1]],
         scene:S=>{const msg=S.draft.trim(),pg=panel("코드 저장소 사이트",[["0원이면 무료로 표시"],[fit(msg||"본문을 적어 보세요",155,14)]],msg&&S.opened?"열림":"작성 중",!!msg&&!!S.opened),me=pc("me",-170,0);return {B:[pg,me],L:[under(me,"나"),under(pg,"합치기 부탁")],W:[link(me,pg,msg&&S.opened?{flow:go2()}:{})]}; }},
        {n:"의견 달기",k:"직접 해보기",h:"좋은 의견은 무엇이 다를까요?",set:()=>pushed(),
         b:`<p>리뷰어는 <b>바뀐 줄</b>을 보며 줄마다 의견을 달아요. 어떤 의견이 고치는 사람에게 도움이 될까요?</p>`,
         c:S=>ctl(picks("어떤 의견을 달까요?","cm",CM.map(c=>c[0]),S.cm))+`<p>${S.cm===1?"<b>좋은 의견이에요.</b> ":""}${CM[S.cm][1]}</p>`,
         r:`좋은 의견은 코드를 짚고, 까닭을 말하고, 묻는 말투예요. 잘한 점을 짚어 주는 것도 의견이에요.`,
         hud:S=>[["의견",CM[S.cm][2],1]],
         scene:S=>{ const ln=[["- 가격: 3000원","bad"],["+ 가격: {값}원","acc"],["+ 0원이면 ‘무료’","acc"]].map(([t,m],i)=>({id:"ln"+i,x:-230,y:-120+i*80,z:0,w:300,d:60,h:14,top:t,ts:18,tone:m+" mono",delay:i*60})), rv=part("person","rv",210,0,{w:40,d:40,h:60,m:"sun"}), ok=S.cm===1; return {B:[...ln,rv],L:[above(rv,CM[S.cm][2],{tone:ok?"ok":"bad"}),{id:"cmt",x:160,y:-80,z:14,dy:-102,text:"여기에 의견",tone:"sun"}],W:[{p:[[190,0,30],[80,-10,14]],tone:ok?"acc":"bad",arrow:1}]}; }},
        {n:"다시 올리기",k:"직접 해보기",h:"고친 커밋은 같은 갈래에 올려요",set:()=>pushed(),
         b:`<p>의견을 받고 고쳤어요. 새 부탁을 열 필요 없어요. <b>같은 갈래에 커밋을 더해 올리면</b> 부탁 화면이 저절로 새로 고쳐져요.</p>`,
         c:S=>{ const t=S.sites.t, n=ahead(t,t.heads[B0],t.heads.main)[0]; return hands(S,['git commit -am "값 없으면 숨김"',"git push"],n>=2&&"<b>부탁에 커밋이 더해졌어요.</b> 리뷰어는 새로 바뀐 줄만 골라 볼 수도 있어요.","커밋하고 push 해요. -u로 이어 둬서 갈래 이름은 안 적어도 돼요."); },
         r:`다른 사람이 보는 중에는 올린 커밋을 고쳐 쓰기보다 새 커밋을 더하는 편이 보기 쉬워요. 합칠 때 뭉칠 수 있어요.`,
         hud:S=>{ const t=S.sites.t; return [["부탁 속 커밋",ahead(t,t.heads[B0],t.heads.main)[0]+"개",1]]; },
         scene:S=>{ const t=S.sites.t, l=[...t.past(t.heads[B0])].filter(i=>!t.past(t.heads.main).has(i)).sort((a,b)=>t.W.db[a].n-t.W.db[b].n), pg=part("git4Page","pg",120,0,{w:250,h:200,title:`부탁 #12 · 커밋 ${l.length}개`,rows:l.map(i=>[t.W.db[i].msg+" "+i.slice(0,4),"ok"])}), me=pc("me",-250,0,{}); return {B:[me,pg],L:[under(me,"내 컴퓨터"),under(pg,"합치기 부탁")],W:[{...link(me,pg),flow:S.me.head===t.heads[B0]?null:go2(1.2,"sun",2)}]}; }},
        {n:"자동 검사",k:"직접 해보기",h:"검사가 통과해야 합칠 수 있어요",set:()=>pushed(2),
         b:`<p>부탁을 열거나 새로 올리면, 사이트의 검사 기계가 <b>자동 검사</b>를 돌려요. 결과는 부탁 화면에 ✓와 ✗로 붙어요.</p>`,
         c:S=>ctl(act("check","검사 돌리기")+act("fix","테스트 고친 커밋 올리기",1))+`<p>${!S.ci?(S.fix?"새 커밋이 올라와서 검사를 다시 돌려야 해요.":"아직 검사 전이에요. 돌려 보세요."):S.fix?"<b>모두 통과했어요.</b> 이제 합치기 단추가 켜졌어요.":"테스트 하나가 실패했어요. 합치기 단추가 꺼져 있어요."}</p>`,
         r:`팀이 정하면 검사를 통과하고 검토를 받아야만 합치기 단추가 켜지게 할 수 있어요. 이런 검사를 흔히 CI라고 불러요.`,
         hud:S=>[["검사",!S.ci?"기다리는 중":S.fix?"모두 통과":"1개 실패",1],["합치기",S.ci&&S.fix?"할 수 있어요":"막혀 있어요",0]],
         scene:S=>{ const r=!S.ci?"busy":S.fix?"ok":"bad", pg=part("git4Page","pg",130,0,{w:250,h:200,title:"코드 저장소 사이트",rows:[["빌드",S.ci?"ok":"busy"],["테스트",r],["글 모양",S.ci?"ok":"busy"]],btn:"합치기",go:S.ci&&S.fix}), bot=part("server","ci",-230,0,{w:70,d:62,h:92,m:"acc",st:S.ci?(S.fix?"ok":"bad"):"busy"}); return {B:[bot,pg],L:[under(bot,"검사 기계"),under(pg,"합치기 부탁")],W:[{...link(bot,pg),flow:S.ci?null:go2(1,"sun",2)}]}; }},
        {n:"합치는 법",k:"직접 해보기",h:"합치는 방법은 셋이에요",set:()=>({}),
         b:`<p>갈래에 커밋이 <b>3개</b>, 그사이 main에도 1개가 들어왔어요. 사이트의 합치기 단추는 보통 세 가지 방법을 줘요.</p>`,
         c:S=>ctl(picks("합치는 방법","way",WAY.map(w=>w[0]),S.way))+`<p>${WAY[S.way][1]}</p>`,
         r:`어느 방법을 켤지는 저장소 설정에서 정해요. 팀이 하나로 맞춰 두면 기록이 고르게 쌓여요.`,
         hud:S=>{ const t=merged(S.way), b=team(); return [["main에 더해진 커밋",t.past(t.heads.main).size-b.past(b.heads.main).size-1+"개",1],["합치기 커밋",S.way?"없음":"1개",0]]; },
         scene:S=>{ const t=merged(S.way); return rowG(t,{pre:"w_",y:-60,x0:-330,gap:118,lowerGap:100}); }},
        {n:"정리",k:"직접 해보기",h:"합친 뒤 갈래를 치워요",set:()=>{ const o=pushed(2), t=o.sites.t; t.heads.main=cid(t.W,"부탁 #12 합치기",[t.heads.main,t.heads[B0]]); t.has.add(t.heads.main); delete t.heads[B0]; return o; },
         b:`<p>사이트에서 합치고 갈래도 지웠어요. 내 컴퓨터에는 아직 옛 갈래와 <b>origin/${B0}</b>가 남아 있어요. 하나씩 치워요.</p>`,
         c:S=>{ const m=S.me, ok=!m.heads[B0]&&!m.track["origin/"+B0]&&m.heads.main===S.sites.t.heads.main; return hands(S,["git switch main","git pull","git branch -d "+B0,"git fetch --prune"],ok&&"<b>깔끔해졌어요.</b> 다음 일은 새 main에서 새 갈래로 시작해요.",m.at===B0?"지금 서 있는 갈래는 지울 수 없어요. main으로 먼저 옮겨요.":"pull로 합친 결과를 받아야 -d가 ‘합친 갈래’로 알아봐요."); },
         r:`--prune은 사이트에서 사라진 갈래의 원격 갈래 쪽지를 지워요. 늘 하려면 fetch.prune 설정을 켜요.`,
         hud:S=>[["내 갈래",Object.keys(S.me.heads).filter(b=>S.me.heads[b]).join(", "),1],["원격 갈래",Object.keys(S.me.track).length+"개",0]],
         scene:pair},
        {n:"작게",k:"직접 해보기",h:"부탁은 작을수록 빨리 봐요",legend:"한 번에 꼼꼼히 보는 양을 200줄로 잡은 예시예요.",set:()=>({}),
         b:`<p>사람이 한 번에 꼼꼼히 볼 수 있는 양에는 한계가 있어요. 바뀐 줄 수를 늘려 보며, 하나로 올릴 때와 <b>200줄씩 나눠 올릴 때</b>를 견줘 보세요.</p>`,
         c:S=>{ const n=LN[S.ln], k=Math.ceil(n/EYE); return ctl(range("바뀐 줄 수","ln",S.ln,0,5,1,num(n)+"줄","50줄","1,600줄"))+`<p>${n<=EYE?"이 정도면 하나로 올려도 꼼꼼히 볼 수 있어요.":`하나로 올리면 <b>${pct(EYE/n)}</b>만 꼼꼼히 보고 나머지는 훑어요. <b>${k}개</b>로 나누면 모두 꼼꼼히 봐요.`}</p>`; },
         r:`큰 기능도 ‘준비’, ‘화면’, ‘연결’처럼 나눠 올릴 수 있어요. 덜 된 부분은 스위치로 숨겨 두면 돼요(다음 레슨).`,
         hud:S=>{ const n=LN[S.ln]; return [["하나로 올리면",pct(Math.min(1,EYE/n))+" 꼼꼼히",1],["나누면",Math.ceil(n/EYE)+"개",0]]; },
         scene:S=>{ const n=LN[S.ln], u=.11, k=Math.ceil(n/EYE), g=part("bar","one",-230,0,{w:70,d:60,h:Math.min(n,EYE)*u,m:"green",grow:1}), r=n>EYE?[{...part("bar","rest",-230,0,{w:70,d:60,h:(n-EYE)*u,m:"steel",grow:1}),z:EYE*u}]:[], sp=Math.min(70,320/k), v=seq(k,i=>part("bar","sp"+i,30+i*sp,0,{w:Math.min(50,sp-10),d:50,h:Math.min(EYE,n-i*EYE)*u,m:"green",grow:1,delay:i*30})); return {B:[g,...r,...v],L:[under(g,"하나로"),{id:"two",x:30+(k-1)*sp/2,y:0,z:0,dy:60,text:`${k}개로 나눠서`,tone:"mute"},above(r[0]?{...g,h:n*u}:g,n>EYE?"앞쪽만 꼼꼼히":"모두 꼼꼼히",{tone:n>EYE?"bad":"ok"})],V:[[-230,0,200]]}; }}
      ]});
  })();

  // 선택에 따라 풀이, 계기판, 그림을 같은 값으로 갱신해요.
  function tryIt(n,h,b,label,opts,explain,scene,r,read){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
      c:S=>ctl(Array.isArray(opts)?picks(label,"choice",opts,S.choice):
        range(label,"choice",S.choice,0,opts.max-1,1,(S.choice+1)+opts.unit,"1"+opts.unit,opts.max+opts.unit))+
        "<p>"+(typeof explain==="function"?explain(S.choice):explain[S.choice])+"</p>",
      hud:S=>read?read(S.choice):[[label,opts[S.choice],1]],scene:S=>scene(S.choice)};
  }
  const panel=(title,rows,btn,go)=>part("git4Page","pg",220,0,{title,rows,btn,go});
  const gate=(left,ok,msg,title="코드 저장소 사이트",right=panel(title,[[msg,ok?"ok":"bad"]],ok?"통과":"멈춤",ok))=>{
    const bar=part("git4Gate","gate",0,0,{open:ok,icon:ok?"check":"x"});
    return {B:[left,bar,right],L:[under(left,left.text||(left.id==="worker"?"검사 서버":"내 컴퓨터")),above(bar,msg,{tone:ok?"ok":"bad"}),under(right,title)],
      W:[link(left,bar,{flow:go2()}),link(bar,right,ok?{flow:go2()}:{tone:"mute"})]};
  };
  const folder=(text,m="card")=>part("git4Folder","folder",-210,0,{text,m});
  const columns=(values,names,unit)=>{
    const B=chart(values,{sp:200,w:88,d:78,unit,tone:i=>["acc","green","sun"][i]});
    return {B,L:B.flatMap((b,i)=>[above(b,values[i]+" MB"),under(b,names[i])])};
  };
  const teamFlow=course({id:"teamflow",title:"팀이 갈래 쓰는 법",sub:"가게 문을 열어 둔 채로 새 메뉴를 준비해요.",
    vars:{choice:0},legend:SIM,key:"main release hotfix 보호 갈래 기능 스위치 메시지",
    goals:[["main을 안전하게 지키기",0],["출시와 급한 고침 따라가기",2],["팀에 맞는 약속 고르기",6]],steps:[
    tryIt("열린 가게","main은 언제든 쓸 수 있게","가게 메뉴판을 고치는 동안에도 손님은 주문해요. <b>main</b>에 합칠 후보를 골라 보세요.","합칠 후보",["주문 실패","주문 통과"],
      ["주문이 막혀요. 기능 갈래에서 더 고쳐요.","주문 시험을 통과했어요. 다른 필수 검사와 검토도 확인해요."],
      i=>gate(pc("me",-210,0),!!i,i?"주문 성공":"주문 실패","main",site("server",210,0,{st:i?"ok":"off"})),
      "기준 갈래가 깨지면 거기서 새 갈래를 낸 동료도 같은 문제를 겪어요."),
    tryIt("갈래 수명","며칠이나 따로 일했나요?","하루에 main은 두 번, 메뉴 갈래는 한 번 찍어요. 두 갈래가 갈라진 뒤 <b>한쪽에만 있는 커밋</b>을 세어 봐요.","떨어진 기간",{max:6,unit:"일"},
      i=>"양쪽을 더하면 "+(i+1)*2+" + "+(i+1)+" = <b>"+(i+1)*3+"개</b>예요. 같은 줄을 고쳤는지도 살펴요.",
      i=>{const B=[],L=[]; [2,1].forEach((k,j)=>{const y=j?105:-105;
        const a=seq((i+1)*k,x=>part("pack","c"+j+"_"+x,-220+x*40,y,{w:34,d:34,h:32,m:j?"sun":"acc"}));
        B.push(...a); L.push(above(a[0],j?"메뉴":"main"),under(a.at(-1),a.length+"개"));});return {B,L};},
      "커밋 수가 곧 충돌 수는 아니에요. 작은 일부터 자주 합치면 한 번에 살필 분량이 줄어요.",
      i=>[["서로 다른 커밋",(i+1)*3+"개",1]]),
    tryIt("급한 고침","출시판에만 문제가 생겼어요","새 메뉴가 덜 됐는데 출시판 가격이 틀렸어요. <b>출시 갈래</b>에서 급한 고침 갈래를 내요.","순서",["출시 준비","급한 고침","출시 반영","main 반영"],
      ["출시판을 따로 두고 main에서 새 메뉴를 만들어요.","hotfix에서 가격만 고쳐요.","release에 고침을 합쳐요. 새 메뉴는 빠져 있어요.","다음 판에도 고침이 남도록 main에 합쳐요."],
      i=>{const t=new Box(mkW(),"팀"); t.commit("기준"); t.on("release").commit("출시판"); t.on("main").commit("새 메뉴");
        if(i){t.on("release").on("hotfix").commit("가격 수정");if(i>=2)t.heads.release=t.head;
          if(i===3)t.heads.main=cid(t.W,"고침 반영",[t.heads.main,t.head]);}
        return rowG(t,{y:-65,gap:160,lowerGap:i===3?100:58});},
      "여러 판을 관리한다면 어느 판에 고침이 들어갔는지 출시 기록에 남겨요."),
    tryIt("보호 규칙","바로 올리는 길을 막아요","<b>보호 갈래</b>에는 팀이 정한 문이 있어요. 여기서는 검사를 통과하고 동료가 승인한 부탁만 받아요.","main에 보내기",["직접 push","검사만 통과","승인도 받기","강제 시도"],
      ["직접 올릴 수 없어요. 갈래를 올려 부탁해요.","동료의 승인이 남았어요.","두 조건을 채웠어요. 합칠 수 있어요.","강제로 덮어쓰는 길도 막았어요. 동료의 기록을 지켜요."],
      i=>gate(pc("me",-210,0),i===2,["직접 전송 차단","승인 대기","합치기 허용","강제 전송 차단"][i]),
      "보호 규칙은 코드 저장소 사이트에서 설정해요. 관리자에게도 적용되는지 살펴요."),
    tryIt("스위치","코드와 공개 시점을 나눠요","무대 뒤에서 새 메뉴를 시험해요. <b>기능 스위치</b>로 누구에게 보일지 바꿔 보세요.","공개 범위",["꺼 두기","직원만","손님도"],
      ["두 화면 모두 기존 메뉴만 보여요.","직원이 먼저 주문해 볼 수 있어요.","손님에게도 열렸어요. 문제가 생기면 다시 꺼요."],
      i=>{const B=["직원","손님"].map((t,j)=>part("git4Page","view"+j,j?165:-165,0,{title:t+" 메뉴",rows:[["차"],["빵"],...(i>j?[["새 샌드위치","ok"]]:[])]}));return {B,L:B.map((b,j)=>under(b,i>j?"켜짐":"꺼짐"))};},
      "화면에서 숨겨도 서버의 접근 권한 검사는 필요해요. 공개가 끝나면 낡은 스위치를 치워요."),
    tryIt("제목 약속","목록에서 고침을 찾아봐요","우리 팀은 버그를 고치면 <b>fix:</b> 뒤에 내용을 써요. 가격이 두 번 나오는 문제를 고쳤어요.","커밋 제목",["가격 수정","feat: 가격 중복 제거","fix: 가격 중복 제거"],
      ["어떤 문제였는지 더 적고 앞에 fix:를 붙여요.","feat는 이 팀에서 새 기능을 뜻해요.","목록만 읽어도 어떤 버그를 고쳤는지 보여요."],
      i=>gate(folder("메시지"),i===2,["종류 빠짐","종류 확인","고침 기록"][i],"팀 기록"),
      "Git이 정한 형식은 아니에요. 팀이 정한 예시를 기여 안내에 적어 둬요."),
    tryIt("팀의 선택","출시 주기에 맞춰 골라요","매일 바꾸는 웹 가게와 구판도 고쳐 주는 설치 앱이 있어요. <b>관리할 판</b>을 먼저 세어 봐요.","상황과 방식",["웹 · 짧은 갈래","앱 · main만","앱 · 판별 갈래"],
      ["최신판만 쓰니 짧은 갈래를 자주 합쳐요.","새 기능과 구판 고침을 가려내기 어려워요.","구판용 갈래를 두면 필요한 고침만 따로 시험할 수 있어요."],
      i=>{const t=new Box(mkW(),"팀"); t.commit("첫 출시"); if(i===2)t.on("v1").commit("구판 수정"); t.on("main").commit("새 기능");if(!i)t.on("menu").commit("메뉴");return rowG(t);},
      "갈래가 늘면 검사할 곳도 늘어요. 지원이 끝난 판은 태그와 출시 기록으로 찾을 수 있게 해요.")
  ]});
  const hooks=course({id:"hooks",title:"찍기 전에 저절로 검사",sub:"커밋 전부터 합치기 전까지 실수를 걸러 내요.",vars:{choice:0},
    legend:"검사 결과는 연습용 예시예요.",key:"hook .git/hooks pre-commit commit-msg CI 자동 검사",
    goals:[["내 컴퓨터의 고리 찾기",0],["비밀 파일과 제목 검사하기",2],["팀 검사 연결하기",4]],steps:[
    tryIt("고리 찾기","어디에 검사를 걸까요?","문을 열면 울리는 종처럼, Git이 특정 순간에 부르는 프로그램을 <b>훅(hook)</b>이라고 해요.","기본 위치에서 찾기",["작업 폴더","훅 예제","실행 가능한 훅"],
      ["메뉴 파일 옆에 두기만 하면 Git이 부르지 않아요.","이름 끝에 .sample이 붙은 예제는 실행되지 않아요.","기본 설정에서 .git/hooks/pre-commit을 커밋 전에 불러요."],
      i=>{const a=folder(i?"hooks":"menu"),b=part("git4Page","pg",125,0,{title:i?".git/hooks":"menu",rows:[[[ "menu.txt","pre-commit.sample","pre-commit"][i],i===2?"ok":""]]});return {B:[a,b],L:[under(a,i?".git/hooks":"작업 폴더"),under(b,i===2?"실행 대상":"실행 안 함")],W:[link(a,b)]};},
      "core.hooksPath로 위치를 바꿀 수 있어요. 믿을 수 있는 코드인지 읽고 실행 권한을 설정해요."),
    tryIt("찍기 전","줄 끝 공백이 섞였어요","사진을 찍기 전에 옷매무새를 봐요. <b>pre-commit</b>에서 담은 줄 끝에 공백이 있으면 멈추도록 했어요.","커밋 시도",["공백 남김","폴더만 고침","고쳐 다시 담음"],
      ["검사가 실패해 커밋이 생기지 않아요.","담는 곳에는 아직 공백이 있어요. 다시 add 해요.","검사가 통과해 다음 단계로 가요."],
      i=>gate(folder("담은 줄"),i===2,i===2?"공백 없음":"공백 발견","커밋",part("db","db",210,0,{st:i===2?"ok":"off"})),
      "검사 프로그램이 0이 아닌 종료 값을 돌려주면 Git은 이번 커밋을 중단해요."),
    tryIt("비밀 차단","비밀 설정 파일을 걸러요","팀은 비밀 열쇠를 담을 수 있는 <b>.env</b>를 차단해요. 파일 이름만 보고 연습해요.","담는 곳",[".env 포함","무시 규칙만 추가",".env 빼기"],
      ["검사가 커밋을 막았어요. 비밀 파일을 빼세요.","이미 담은 파일은 무시 규칙을 더해도 남아요.","메뉴만 남았어요. .env가 다시 담기지 않도록 무시 규칙도 확인해요."],
      i=>gate(folder(i===2?"메뉴":".env"),i===2,i===2?"메뉴만":"차단","비밀 검사",part("safe","safe",210,0,{icon:"lock"})),
      "이름 검사만으로는 다른 파일 속 비밀을 못 찾아요. 내용도 검사하고 노출된 열쇠는 즉시 폐기하고 교체해요."),
    tryIt("제목 검사","제목에도 문지기가 있어요","<b>commit-msg</b>는 작성한 메시지 파일을 읽어요. 여기서는 fix: 또는 feat: 뒤에 설명이 있어야 해요.","제목",["가격 고침","fix:","fix: 가격 고침"],
      ["종류가 빠졌어요.","무엇을 고쳤는지 빠졌어요.","형식에 맞아요. 내용이 정확한지는 사람이 읽어 봐요."],
      i=>gate(part("doc","msg",-210,0,{w:70,d:26,h:90,text:"제목"}),i===2,["종류 없음","설명 없음","제목 통과"][i],"commit-msg"),
      "검사가 실패하면 제목을 고쳐 다시 커밋해요. 팀의 형식이 바뀌면 검사도 함께 바꿔요."),
    tryIt("서버 검사","올린 커밋을 다시 시험해요","내 컴퓨터에서 되던 주문이 다른 곳에서도 될까요? <b>지속적 통합(CI)</b>으로 새 커밋마다 시험해요.","검사 순서",["갈래 올림","시험 실패","고쳐 올림","재검사 통과"],
      ["서버가 올린 판을 받아 시험해요.","빈 주문 시험이 실패해 합치기를 막았어요.","새 커밋을 받았어요. 이 판의 결과를 기다려요.","필수 검사가 통과했어요. 승인도 확인해요."],
      i=>gate(site("worker",-210,0,{st:["busy","bad","busy","ok"][i]}),i===3,["시험 중","실패","재검사","통과"][i],"코드 저장소 사이트",panel("코드 저장소 사이트",[["주문 시험",["busy","bad","busy","ok"][i]]],"합치기",i===3)),
      "여기서는 갈래에 올린 뒤 검사해요. 서버가 전송을 받기 전에 거절하는 pre-receive 훅과 시점이 달라요."),
    tryIt("빠진 검사","한 사람만 훅이 없다면?","동료가 새로 복제하고 훅 설치를 잊었어요. 같은 오류를 <b>어디서 발견</b>할지 견줘 봐요.","켜 둔 검사",["둘 다 없음","서버만","양쪽 모두"],
      ["이 오류가 두 곳을 그대로 지나요.","커밋은 됐지만 서버 시험에서 걸려요.","찍기 전에 발견해 고칠 수 있어요."],
      i=>{const a=pc("me",-215,0),b=part("git4Gate","local",0,0,{open:i!==2}),c=site("server",215,0,{st:["ok","bad","off"][i]});return {B:[a,b,c],L:[under(a,"내 컴퓨터"),above(b,i===2?"현장 차단":"검사 없음"),under(c,["그대로 통과","서버 차단","전송 전"][i])],W:[link(a,b,{flow:go2()}),link(b,c,i===2?{}:{flow:go2()})]};},
      "내 컴퓨터의 훅만으로 팀 규칙을 보장할 수 없어요. 중요한 검사는 합치기 조건으로도 걸어요."),
    tryIt("함께 쓰기","검사도 코드처럼 나눠요","도장을 각자 새기면 모양이 다를 수 있어요. <b>공통 검사 파일</b>을 저장소에 넣고 같은 판을 써요.","새 동료의 준비",["복제만","내용 검토","훅 연결"],
      ["공통 파일은 받았지만 내 훅은 아직 연결되지 않았어요.","무슨 명령이 도는지 확인했어요. 이제 설치 안내를 따라요.","새 동료도 같은 검사를 실행해요. 서버에서도 같은 파일을 불러요."],
      i=>{const a=site("team",-225,0),b=part("git4Folder","scripts",0,0,{text:"검사"}),c=pc("me",225,0,{st:i===2?"ok":"off"});return {B:[a,b,c],L:[under(a,"팀 저장소"),above(b,i?"검토 완료":"공통 파일"),under(c,i===2?"연결 완료":"설치 전")],W:[link(a,b,{flow:go2()}),link(b,c,i===2?{flow:go2()}:{})]};},
      "보통 .git/hooks 자체는 복제되지 않아요. 검사 파일과 설치 안내를 함께 관리해요.")
  ]});
  const bigRepo=course({id:"bigrepo",title:"큰 저장소 다루기",sub:"메뉴 사진과 지난 기록이 어디에 자리를 차지하는지 살펴봐요.",vars:{choice:0},
    legend:"크기는 설명용 숫자로 계산했어요. 압축과 부가 정보에 따라 달라져요. 커밋 번호도 연습용이에요.",
    key:"LFS pack sparse-checkout submodule gc 큰 파일",goals:[["큰 파일의 기록 크기 세기",0],["저장 방식과 작업 폴더 구별하기",2],["다른 저장소의 판 고정하기",4],["남는 파일 줄이기",6]],steps:[
    tryIt("사진의 무게","지웠는데도 무거워요","메뉴 사진을 갈아 끼울 때마다 서로 다른 20MB 파일을 찍었어요. 마지막에 사진을 지워도 <b>지난 커밋</b>은 남아요.","사진을 찍은 횟수",{max:8,unit:"번"},
      i=>"20MB × "+(i+1)+" = <b>"+20*(i+1)+"MB</b>예요. 예전 판을 꺼내려면 그때 사진이 필요해요.",
      i=>columns([20*(i+1),0],["지난 기록","현재 사진"],1.25),
      "여기서는 판끼리 겹치는 부분이 없다고 봤어요. 같은 내용을 다시 찍으면 같은 물건을 가리킬 수 있어요.",i=>[["기록 속 사진",20*(i+1)+"MB",1]]),
    tryIt("따로 보관","큰 사진 대신 쪽지를 넣어요","<b>Git LFS</b>는 Git에 작은 쪽지를 두고 큰 파일은 따로 보관해요. 20MB 사진 다섯 판과 글 2MB가 있어요.","저장 방식",["Git에 함께","LFS로 분리"],
      ["Git에서 글과 사진을 합쳐 102MB를 받아요.","쪽지 크기를 빼면 Git 2MB에 지금 사진 20MB를 더 받아요. 지난 사진도 별도 보관소에는 남아요."],
      i=>columns(i?[2,100,22]:[102,0,102],["Git 기록","별도 보관","처음 받기"],1.7),
      "LFS 도구와 서버 지원이 필요해요. 추적 규칙을 새로 더해도 지난 커밋의 큰 파일은 그대로예요.",
      i=>[["처음 받기",(i?22:102)+"MB",1]]),
    tryIt("묶음 파일","비슷한 판은 차이만 담아요","거의 같은 문서 네 판이 있어요. <b>묶음 파일(pack)</b>에 한 판은 통째로, 나머지는 차이로 넣어 봐요.","판마다 다른 양",["1MB","5MB","10MB"],
      i=>"한 판 10MB + 차이 "+[1,5,10][i]+"MB × 3 = <b>"+(10+[1,5,10][i]*3)+"MB</b>예요.",
      i=>columns([40,10+[1,5,10][i]*3],["따로 두기","묶어서"],4),
      "Git은 저장할 때 알맞은 기준을 골라요. 차이로 저장해도 커밋에서 보는 파일은 온전해요."),
    tryIt("일부만 꺼내기","작업대에 필요한 것만 놓아요","<b>sparse-checkout</b>으로 작업 폴더에 펼칠 범위를 골라요. 세 폴더 밖의 파일은 없다고 봐요.","꺼낼 폴더",["전부","메뉴만","메뉴와 글"],
      i=>["세 폴더를 다 펼쳤어요.","git sparse-checkout set menu로 메뉴만 꺼냈어요.","git sparse-checkout set menu docs로 글도 꺼냈어요."][i],
      i=>{const B=["메뉴","글","사진"].map((text,j)=>part("git4Folder","dir"+j,(j-1)*195,0,{text,st:i&&j>=i?"off":"ok"}));return {B,L:B.map((b,j)=>under(b,b.st==="off"?"접어 둠":[5,15,90][j]+"MB"))};},
      "작업 폴더를 줄여도 이미 받은 Git 기록은 남아요. 처음 내려받는 양을 줄이는 부분 복제와 구별해요.",
      i=>[["작업 폴더",[110,5,20][i]+"MB",1]]),
    tryIt("다른 저장소","책갈피로 부품의 판을 정해요","메뉴에서 별도 저장소의 글꼴을 써요. <b>서브모듈</b>은 상위 저장소에 글꼴 커밋 번호 하나를 기록해요.","글꼴이 새로 나왔어요",["기존 번호","새 번호로 커밋"],
      ["글꼴 저장소가 앞서가도 메뉴는 지정한 옛 판을 써요.","새 판을 시험하고 상위 저장소에도 바뀐 번호를 담아 찍었어요."],
      i=>{const a=folder("메뉴"),B=["a31c","b902"].map((text,j)=>part("git4Folder","font"+j,135,j?-130:130,{text,m:i===j?"sun":"card"}));return {B:[a,...B],L:[above(a,"상위 저장소"),under(B[0],"글꼴 구판"),above(B[1],"글꼴 신판")],W:[link(a,B[i],{arrow:1,tone:"acc"})]};},
      "주소와 경로는 .gitmodules에 적어요. 신뢰하는 저장소라면 git submodule update --init으로 지정한 판을 받아요.",
      i=>[["기록한 번호",i?"b902":"a31c",1]]),
    tryIt("기록 청소","어느 물건을 치울 수 있나요?","<b>git gc</b>는 물건을 다시 묶고 오래된 불필요한 물건을 치워요. 다시 묶는 효과는 빼고 계산해요.","정리 시점",["정리 전","보호 기간 중","기간 뒤 정리"],
      ["기록에 연결된 60MB와 끊긴 20MB가 있어요.","최근에 끊긴 물건은 복구할 수 있도록 아직 남겨 둬요.","다른 참조와 reflog에서도 닿지 않는 오래된 20MB를 치운 경우예요."],
      i=>columns([60,i===2?0:20],["연결된 기록","끊긴 물건"],3),
      "정리 시점은 설정에 따라 달라요. 지난 커밋이 여전히 가리키는 사진은 청소해도 남아요.",
      i=>[["남은 크기",(i===2?60:80)+"MB",1]]),
    tryIt("가벼운 습관","무엇을 처음부터 뺄까요?","원본 글 2MB로 30MB짜리 배포 파일을 다시 만들 수 있어요. 서로 다른 세 판을 찍을 때 <b>생성 파일</b>을 어떻게 할까요?","기록할 파일",["매번 둘 다","마지막에 배포본 삭제","처음부터 글만"],
      i=>i===2?"글만 2MB × 3판이에요. 배포본은 따로 보관해요.":"글과 배포본이 (2 + 30) × 3 = 96MB예요. 지난 판도 크기에 들어가요.",
      i=>columns([6,i===2?0:90],["원본 글","지난 배포본"],2),
      "처음 담기 전에 생성 경로를 .gitignore에 넣어요. 다시 만들 수 없는 큰 원본은 별도 보관도 검토해요.",
      i=>[["기록 크기",(i===2?6:96)+"MB",1]])
  ]});
  return [CLONE_,PR_,teamFlow,hooks,bigRepo];
})();
