"use strict";
/* 할 일과 채점. 레슨 하나는 SW.lesson({...}) 로 만들어요.
   레슨 {id,title,sub,goals:[[글,단계]],key 검색 낱말, setup(w) 서버 꾸미기, steps}
   단계 {n 짧은 이름, h 제목, b 설명, t:[[할 일, w=>참/거짓],…], hint, sol:[정답 명령,…], r 현업 이야기, pre(w) 이 단계에 들어올 때 꾸미기}
   글 속 {{df -h}} 는 누르면 터미널에 적히는 명령이 돼요. sol 은 화면 없이도 돌려서 시험해요(node test.mjs).
   sol 한 줄에서 ⌨ 뒤는 그 명령이 떠 있는 동안 치는 글쇠나 답이에요: "vi a ⌨ ihi<Esc>:wq<CR>" · "ssh db01 ⌨ yes ⌨ 비밀번호" · "tail -f x ⌨ 20s"(20초 보다가 Ctrl+C) */
if(typeof module!=="undefined") global.LX=require("./world.js");
const SW={};
(()=>{
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
LX.bi.answer=c=>{ const v=c.a.join(" ").trim(); if(!v){ c.err("쓰는 법: answer 찾은값   (예: answer 42)"); return 1; } if(SW.w) SW.w.ans=v; c.say(`답을 냈어요: ${v}`); };
const LOGS=["/var/log/nginx/access.log","/var/log/nginx/error.log","/app/order/logs/app.log","/var/log/audit/audit.log","/var/log/secure","/var/log/messages"];
// 검사하느라 부른 명령이 로그와 시계에 남지 않게
const quietly=(w,f)=>{ const L=[], T=w.net.hosts.map(h=>[h,h.t,h.journal.length,h.pid,h.rs,h.nxn]); for(const h of w.net.hosts) for(const p of LOGS){ const n=h.get(p); if(n) L.push([n,n.s,n.mt]); } try{ return f(); }finally{ for(const [n,s,m] of L){ n.s=s; n.mt=m; } for(const [h,t,k,pid,rs,nx] of T){ h.t=t; h.journal.length=Math.min(h.journal.length,k); h.pid=pid; h.rs=rs; h.nxn=nx; } } };
const norm=s=>String(s??"").trim().toLowerCase().replace(/^["'](.*)["']$/,"$1").replace(/,(?=\d{3}\b)/g,"");
/* 검사 도우미를 세계 w에 붙여요 */
const tools=w=>{ w.mark=0; w.ans=null; const h0=h=>h||w.web;
  Object.defineProperties(w,{recs:{get:()=>w.term.cmds.slice(w.mark)},last:{get:()=>w.recs.at(-1)||{line:"",out:"",err:"",code:1}}});
  return Object.assign(w,{
    // 이 단계에서 이런 명령을 쳤나요? o.out 나온 글 · o.any 실패해도 됨 · o.host · o.user
    ran:(re,o={})=>w.recs.some(r=>re.test(r.line)&&(o.any||r.code===0)&&(!o.out||o.out.test(r.out))&&(!o.err||o.err.test(r.err))&&(!o.host||r.host===o.host)&&(!o.user||r.user===o.user)),
    // 명령과 상관없이 이런 결과가 화면에 나왔나요?
    saw:(re,o={})=>w.recs.some(r=>re.test(r.out)&&(!o.line||o.line.test(r.line))),
    // answer 로 낸 답
    is:(...v)=>w.ans!==null&&v.some(x=>x instanceof RegExp?x.test(norm(w.ans)):norm(x)===norm(w.ans)),
    txt:(p,h)=>h0(h).cat(p)??"", has:(p,h)=>h0(h).has(p), node:(p,h)=>h0(h).get(p), mode:(p,h)=>{ const n=h0(h).get(p); return n?LX.oct(n):""; }, own:(p,h)=>{ const n=h0(h).get(p); return n?n.u+":"+n.g:""; }, to:(p,h)=>h0(h).find(p,{follow:false}).n?.to, ls:(p,h)=>[...(h0(h).get(p)?.kids?.keys()||[])],
    svc:(n,h)=>LX.unit(h0(h),n)?.act||"none", on:(n,h)=>LX.enabled(h0(h),n)==="enabled", ps:(re,h)=>h0(h).procs.filter(p=>re.test(p.cmd)),
    // 조용히 돌려 보기: {out,code}
    sh:(cmd,{h,user="root",cwd="/"}={})=>quietly(w,()=>{ const s=new LX.Shell(h0(h),user,{script:true,name:"bash"}); s.cwd=cwd; const r=LX.runSync(s,cmd); return {out:r.o,code:r.code}; }),
    http:(url,h,o={})=>quietly(w,()=>{ const g=LX.http(h0(h),{url,timeout:5,...o}); let r=g.next(), k=0; while(!r.done&&k++<500) r=g.next(); return r.value.err?0:r.value.status; }),
    // 꾸미기: 파일 놓기(주인은 dev), 명령을 관리자로 조용히 실행하기
    put:(p,s,o={})=>h0(o.h).put(p,s,{u:o.u||"dev",g:o.g||o.u||"dev",mode:o.mode||(s===null?0o755:0o644),mt:o.mt||h0(o.h).t-36e5}), root:(cmd,h)=>{ const s=new LX.Shell(h0(h),"root",{script:true,name:"bash"}); return LX.runSync(s,cmd); }
  }); };
SW.build=l=>{ const w=tools(LX.world()); l.setup?.(w); SW.w=w; return w; };

/* ───── 단계 맞추기 ───── */
const all=(S,i)=>!!S.tk[i]&&S.tk[i].every(Boolean); SW.all=all;
SW.check=(S,l,i=S.step)=>{ const s=l.steps[i], now=[]; if(!s?.t) return now; s.t.forEach(([,f],k)=>{ if(S.tk[i][k]) return; let ok=false; try{ ok=!!f(S.w); }catch(e){ if(SW.debug) throw e; } if(ok){ S.tk[i][k]=true; now.push(k); } }); return now; };
const begin=(S,l,i)=>{ const w=S.w; w.mark=w.term.cmds.length; w.ans=null; SW.w=w; if(!S.pre[i]){ S.pre[i]=true; l.steps[i].pre?.(w); } };
const fresh=(S,l)=>{ S.w=SW.build(l); S.tk=l.steps.map(s=>(s.t||[]).map(()=>false)); S.pre=[]; S.gen=(S.gen||0)+1; };
SW.solve=(S,l,i,each)=>{ for(const c of l.steps[i].sol||[]){ LX.drive(S.w,c); if(each) SW.check(S,l,i); } };
SW.enter=(S,l)=>{ const i=S.step; if(!l.steps[i]?.t) return; S.hint=0; S.ff=false; let j=0; while(j<i&&all(S,j)) j++; if(j<i){ fresh(S,l); for(let k=0;k<i;k++){ begin(S,l,k); SW.solve(S,l,k); SW.check(S,l,k); S.tk[k]=S.tk[k].map(()=>true); } S.w.out=""; S.ff=true; } begin(S,l,i); };

/* ───── 레슨 모양으로 바꾸기 ───── */
SW.fmt=s=>String(s).replace(/\{\{([\s\S]+?)\}\}/g,(_,c)=>`<code class="ins" role="button" tabindex="0" data-ins="${E(c)}">${E(c)}</code>`);
const sol=c=>{ const [a,...k]=c.split(/\s*⌨\s?/); return `<li><code class="ins" role="button" tabindex="0" data-ins="${E(a)}">${E(a)}</code>${k.length?`<small>그다음 ${k.map(x=>/^\d+s$/.test(x)?`${x.slice(0,-1)}초쯤 보다가 <kbd>Ctrl+C</kbd>`:x===""?"<kbd>Enter</kbd>":LX.keys(x).join("").split(/(<[^>]+>|\n)/).filter(Boolean).map(q=>/^<.+>$/.test(q)?`<kbd>${{"<CR>":"Enter","<Esc>":"Esc","<BS>":"Backspace"}[q]||q.slice(1,-1).replace("C-","Ctrl+")}</kbd>`:`<code>${E(q)}</code>`).join(" ")).join(" → ")}</small>`:""}</li>`; };
SW.lesson=l=>({ src:l, real:"회사에서는", legend:"명령을 직접 쳐 보세요.", key:"", ...l, hud:()=>[], init:()=>{ const S={}; fresh(S,l); return S; }, enter:S=>{ SW.enter(S,l); SW.onenter?.(S,l); },
  acts:{ hint:S=>{ S.hint=Math.max(S.hint,1); }, sol:S=>{ S.hint=2; } },
  steps:l.steps.map((s,i)=>({...s,b:SW.fmt(s.b),r:s.r&&SW.fmt(s.r),k:"직접 해보기",scene:()=>({term:1,B:[]}),c:S=>{ const ok=all(S,i), t=S.tk[i]; return `<div class="todo"><div class="lb">할 일${ok?" <b>다 했어요!</b>":""}</div><ol>${s.t.map(([x],k)=>`<li class="${t[k]?"ok":""}"><i aria-hidden="true">${t[k]?"✓":k+1}</i><span>${SW.fmt(x)}${t[k]?'<span class="sr"> 완료</span>':""}</span></li>`).join("")}</ol>${S.hint>0?`<div class="hint"><b>힌트</b>${SW.fmt(s.hint||"설명 속 명령을 눌러 보세요.")}</div>`:""}${S.hint>1?`<div class="hint"><b>이렇게 하면 돼요</b><ul>${(s.sol||[]).map(sol).join("")}</ul></div>`:""}<div class="hb">${S.hint<1?'<button type="button" class="btn" data-act="hint">힌트 보기</button>':S.hint<2?'<button type="button" class="btn" data-act="sol">정답 보기</button>':""}</div></div>`; }})) });

/* ───── 시험: 모든 단계가 "하기 전에는 거짓, 정답 뒤에는 참"인지 ───── */
SW.test=l=>{ const bad=[], S={}; SW.debug=true; try{ fresh(S,l); }catch(e){ return [`${l.id} setup 오류: ${e.stack}`]; } l.steps.forEach((s,i)=>{ const at=`${l.id} ${i+1}단계(${s.n})`; if(!s.t?.length||!s.sol?.length){ bad.push(at+": 할 일이나 정답이 없어요"); return; } try{ S.step=i; begin(S,l,i); const pre=SW.check(S,l,i); if(pre.length) bad.push(`${at}: 하기 전부터 참이에요 → ${pre.map(k=>s.t[k][0]).join(" / ")}`); S.w.out=""; SW.solve(S,l,i,1); SW.check(S,l,i); if(!all(S,i)) bad.push(`${at}: 정답 뒤에도 거짓이에요 → ${s.t.filter((_,k)=>!S.tk[i][k]).map(x=>x[0]).join(" / ")}\n${S.w.out.replace(/\x1b\[[\d;]*m/g,"").split("\n").slice(-30).join("\n")}`); S.tk[i]=S.tk[i].map(()=>true); }catch(e){ bad.push(`${at}: 오류 ${e.stack||JSON.stringify(e)}`.slice(0,900)); } }); return bad; };

/* ───── Tab 완성 ───── */
LX.complete=(sh,line)=>{ const m=line.match(/(?:[^\s\\|;&()<>=]|\\.|=(?=[^\/~.]))*$/), word=m[0], from=line.length-word.length, pre=line.slice(0,from), raw=word.replace(/\\(.)/g,"$1"), cmdPos=/(^|[|;&(]|\b(?:sudo|then|do|else|xargs|nohup|time|watch|exec)\s)\s*$/.test(pre)&&!/[<>]\s*$/.test(pre); const q=s=>s.replace(/([ '"$&()\\;|<>*?!])/g,"\\$1"), one=(L,end=" ")=>({from,word,list:[...new Set(L)].sort(),end}); if(/^\$\w*$/.test(raw)) return one(Object.keys(sh.v).filter(k=>k.startsWith(raw.slice(1))).map(k=>"$"+k),""); const first=(pre.replace(/^.*[|;&]\s*/,"").trim().match(/^(?:sudo\s+)?(\S+)/)||[])[1];
  if(cmdPos&&!raw.includes("/")){ const L=[...Object.keys(sh.alias),...Object.keys(sh.fn),...Object.keys(LX.bi)]; for(const d of (sh.v.PATH||"").split(":")) for(const [k,n] of sh.find(d).n?.kids||[]) if(n.k!=="d") L.push(k); return one(L.filter(k=>k.startsWith(raw)&&raw)); }
  if(first==="systemctl"||first==="journalctl"&&/-\w*u\s+$/.test(pre)){ const verbs=["start","stop","restart","reload","status","enable","disable","is-active","is-enabled","daemon-reload","list-units","list-timers","cat","edit","show","mask","unmask","reset-failed"]; if(first==="systemctl"&&/systemctl\s+$/.test(pre)) return one(verbs.filter(v=>v.startsWith(raw))); const U=new Set(); for(const d of ["/etc/systemd/system","/usr/lib/systemd/system"]) for(const k of sh.h.get(d)?.kids.keys()||[]) if(/\.(service|timer)$/.test(k)) U.add(k); return one([...U].filter(k=>k.startsWith(raw))); }
  if(/^(ssh|scp|ping|rsync|ssh-copy-id)$/.test(first)&&!raw.includes("/")&&raw){ const at=raw.lastIndexOf("@")+1, L=[...(sh.h.cat("/etc/hosts")||"").matchAll(/^\d\S+\s+(.*)$/gm)].flatMap(x=>x[1].split(/\s+/)).filter(k=>k.startsWith(raw.slice(at))); if(L.length) return one(L.map(k=>raw.slice(0,at)+k)); }
  const i=raw.lastIndexOf("/")+1, D=raw.slice(0,i), b=raw.slice(i), dir=sh.find(D.replace(/^~(?=\/)/,sh.v.HOME)||"."); if(!dir.n||dir.n.k!=="d"||!sh.h.may(sh.user,dir.n,4)) return one([]); const L=[]; for(const [k,n] of sh.h.kids(dir.n)){ if(!k.startsWith(b)||k[0]==="."&&b[0]!==".") continue; const t=n.k==="l"?sh.find(D.replace(/^~(?=\/)/,sh.v.HOME)+k).n:n; if(cmdPos&&t?.k==="f"&&!(t.mode&0o111)) continue; if(/^(cd|rmdir|pushd)$/.test(first)&&t?.k!=="d") continue; L.push(q(D+k)+(t?.k==="d"?"/":"")); } return one(L); };
})();
if(typeof module!=="undefined") module.exports=SW;
