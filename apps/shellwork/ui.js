"use strict";
/* 터미널 화면. lesson.js의 그림 자리(#stage)에 터미널을 얹어요. 확인 문제 단계에서는 원래 그림이 나와요. */
(()=>{
const css=document.createElement("style"); css.textContent=`
.stage.tmode>:not(#tm){display:none!important}
#tm{position:absolute;inset:0;display:flex;flex-direction:column;background:#17181d;color:#d9d7d0;border-radius:inherit;overflow:hidden;font-family:var(--mono)}
#tm[hidden]{display:none}
.tm-bar{display:flex;align-items:center;gap:6px;padding:5px 8px 5px 12px;background:#24262e;font:600 12.5px var(--font);color:#b9b6ae;flex:none}
.tm-bar b{color:#f1eee8;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.tm-bar span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#8f8c85;font-weight:500}
.tm-bar button{border:1px solid #42454f;background:#2e313a;color:#d9d7d0;border-radius:7px;min-width:30px;min-height:28px;padding:2px 8px;font:600 12.5px var(--font);flex:none}
.tm-bar button:hover{border-color:#777b88}
.tm-task{display:none;padding:7px 12px;background:#2b2d25;color:#f5e3b5;font:600 13.5px/1.45 var(--font);flex:none}.tm-task code{font-family:var(--mono);color:#fff}
.tm-task.ok{background:#1f3327;color:#bfe8c9}
#tm.full{position:fixed;inset:0;z-index:60;border-radius:0}#tm.full .tm-task{display:block}
.tm-scr{flex:1;min-height:0;overflow:auto;padding:8px 10px 10px;font-size:var(--tfs,13.5px);line-height:1.42;overscroll-behavior:contain;cursor:text}
.tm-out{white-space:pre-wrap;word-break:break-all;overflow-wrap:anywhere}
.tm-line{display:flex;align-items:flex-start}
.tm-line[hidden]{display:none}
.tm-pr{white-space:pre-wrap;word-break:break-all;flex:none;max-width:70%}
.tm-in{flex:1;min-width:0;border:0;outline:0;background:none;color:#fff;font:inherit;padding:0;margin:0;resize:none;overflow:hidden;caret-color:#7ee08f;height:1.42em;word-break:break-all}
.tm-in.hide{color:transparent}
.tm-full{flex:1;min-height:0;padding:4px 10px;font-size:var(--tfs,13.5px);line-height:1.42;overflow:hidden;position:relative}
.tm-full[hidden],.tm-scr[hidden]{display:none}
.tm-full div{white-space:pre;height:1.42em}
.tm-raw{position:absolute;left:8px;bottom:0;width:60%;height:1.42em;opacity:.01;border:0;padding:0;background:none;color:transparent;caret-color:transparent;resize:none;font-size:16px}
.cur{background:#7ee08f;color:#17181d}
.tm-keys{display:none;gap:5px;padding:6px 6px max(6px,env(safe-area-inset-bottom));background:#24262e;overflow-x:auto;flex:none;scrollbar-width:none}
.tm-keys button{flex:none;min-width:42px;min-height:40px;border:1px solid #42454f;background:#2e313a;color:#f1eee8;border-radius:8px;font:600 14px var(--mono);padding:2px 9px}
.tm-keys button[aria-pressed=true]{background:var(--acc);color:var(--on-acc);border-color:var(--acc)}
@media (pointer:coarse){.tm-keys{display:flex}.tm-in{font-size:max(16px,var(--tfs,16px))}}
.a1{font-weight:700}.a7{background:#d9d7d0;color:#17181d}.a30{color:#6d707b}.a31{color:#ff8c7e}.a32{color:#7ee08f}.a33{color:#f0cb6d}.a34{color:#86aefc}.a35{color:#e29bf0}.a36{color:#6fd6dd}.a37{color:#f1eee8}.a41{background:#b4412f;color:#fff}.a43{background:#eeb04a;color:#17181d}.a42{background:#2f7d46;color:#fff}.a44{background:#2f55a8;color:#fff}
.keys{display:none}
.tm-note{color:#9d9a92;font-family:var(--font)}
.body code{font-family:var(--mono);font-size:.93em;background:var(--stage);border:1px solid var(--line);border-radius:6px;padding:0 5px;word-break:break-all}
.body code.ins{cursor:pointer;border-color:var(--acc-l);background:var(--acc-w);color:var(--ink)}.body code.ins:hover{border-color:var(--acc)}
.body pre{font:12.5px/1.55 var(--mono);background:var(--stage);border:1px solid var(--line);border-radius:9px;padding:9px 11px;overflow:auto;white-space:pre;margin:8px 0}
.body kbd{font:600 12px var(--mono);border:1px solid var(--line2);border-bottom-width:2px;border-radius:5px;padding:0 5px;background:var(--panel)}
.todo{margin-top:12px;border:1.5px solid var(--line2);border-radius:12px;padding:10px 12px}
.todo .lb{font-weight:700;font-size:13.5px;margin:0 0 6px}.todo .lb b{color:var(--acc);margin-left:4px}
.todo ol{list-style:none;margin:0;padding:0;display:grid;gap:7px}.todo li{display:flex;gap:9px;align-items:flex-start}
.todo li>i{font:700 12px var(--mono);width:22px;height:22px;border-radius:50%;border:1.5px solid var(--line2);display:grid;place-items:center;flex:none;margin-top:1px}
.todo li.ok>i{background:var(--acc);border-color:var(--acc);color:var(--on-acc)}.todo li.ok>span{color:var(--ink3)}
.todo .hint{margin-top:9px;padding:8px 10px;background:var(--stage);border-radius:9px;font-size:14px}.todo .hint>b{display:block;font-size:12.5px;margin-bottom:2px}
.todo .hint ul{list-style:none;margin:3px 0 0;padding:0;display:grid;gap:6px}.todo .hint small{display:block;color:var(--ink2);font-size:12.5px;margin-top:2px}
.todo .hb{display:flex;gap:7px;margin-top:9px}.todo .hb:empty{display:none}.todo .hb .btn{width:auto;padding:5px 12px;font-size:13px;min-height:34px;flex:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.btn.go.ready{animation:tmgo 1.1s ease 2}@keyframes tmgo{50%{transform:translateY(-2px);box-shadow:0 5px 14px -4px var(--acc)}}
@media (prefers-reduced-motion:reduce){.btn.go.ready{animation:none}}
@media (max-width:780px){.stage.tmode{height:min(56vh,480px)}}
@media (min-width:1121px){.course .main:has(.tmode){grid-template-columns:212px minmax(0,1fr) 380px}}
@media (min-width:600px){.phone .course .main:has(.tmode){grid-template-columns:minmax(0,1.12fr) minmax(0,1fr)}}
`; document.head.append(css);
{ const v=document.querySelector("meta[name=viewport]"); if(v) v.content+=", interactive-widget=resizes-content"; }

const X=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).replace(/[\ue000-\ue1ff]+/g,m=>"�".repeat(m.length)), wd=c=>/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(c)?2:1;
let sgr=[]; // 색은 줄이 바뀌어도 이어져요
const paint=(s,keep)=>{ if(!keep) sgr=[]; let h=""; for(const t of s.split(/(\x1b\[[\d;]*[A-Za-z])/)){ if(t[0]==="\x1b"){ if(t.endsWith("m")) for(const n of t.slice(2,-1).split(";")){ if(!n||n==="0"||n==="00") sgr=[]; else sgr.push(+n>=90?+n-60:+n); } continue; } if(!t) continue; h+=sgr.length?`<span class="${[...new Set(sgr)].map(n=>"a"+n).join(" ")}">${X(t)}</span>`:X(t); } return h; };
// 한 줄에서 col 칸에 커서를 끼워요
const withCur=(s,col)=>{ let w=0, i=0, out=""; const T=s.match(/\x1b\[[\d;]*m|[\s\S]/g)||[]; for(;i<T.length;i++){ if(T[i][0]==="\x1b"&&T[i].length>1){ out+=T[i]; continue; } if(w>=col) break; w+=wd(T[i]); out+=T[i]; } const c=i<T.length?T[i]:" "; return paint(out)+(w<col?" ".repeat(col-w):"")+`<span class="cur">${X(c)}</span>`+paint(T.slice(i+1).join(""),1); };

/* ───── 뼈대 ───── */
let tm, scr, out, line, pr, inp, full, raw, bar, task, keys, fs=0, W=null, L=null, ST=null, gen=null, screen=null, ask=null, timer=0, buf="", rafO=0, hist=-1, stash="", rs=null, ctrl=false, col0=1, jobs=[];
const q=s=>document.querySelector(s), touch=matchMedia("(pointer:coarse)"), store=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
function mount(){
  tm=document.createElement("div"); tm.id="tm"; tm.hidden=true; tm.innerHTML=`<div class="tm-bar"><b></b><span></span><button type="button" data-t="-" aria-label="글자 작게">가−</button><button type="button" data-t="+" aria-label="글자 크게">가+</button><button type="button" data-t="reset" title="이 단계를 처음부터">↻ 처음</button><button type="button" data-t="full" aria-pressed="false">크게</button></div><div class="tm-task" aria-live="polite"></div><div class="tm-scr"><div class="tm-out" role="log"></div><div class="tm-line"><span class="tm-pr"></span><textarea class="tm-in" rows="1" aria-label="명령어 입력" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></textarea></div></div><div class="tm-full" hidden><pre style="margin:0;font:inherit"></pre><textarea class="tm-raw" aria-label="글쇠 입력" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></div><div class="tm-keys">${["Tab","Esc","Ctrl","↑","↓","|","/","-","~","$",">","*","'",'"',"&","←","→","PgUp","PgDn"].map(k=>`<button type="button" data-k="${X(k)}">${X(k)}</button>`).join("")}</div>`;
  q("#stage").append(tm); [scr,out,line,pr,inp,full,raw,bar,task,keys]=[".tm-scr",".tm-out",".tm-line",".tm-pr",".tm-in",".tm-full",".tm-raw",".tm-bar",".tm-task",".tm-keys"].map(s=>tm.querySelector(s));
  setFs(+(store("il-shellwork-fs")||0)||(touch.matches?13:13.5)); bind();
  new ResizeObserver(()=>{ measure(); if(screen) paintScreen(); }).observe(tm);
}
function setFs(n){ fs=Math.max(10,Math.min(22,n)); tm.style.setProperty("--tfs",fs+"px"); store("il-shellwork-fs",fs); measure(); }
function measure(){ const p=document.createElement("span"); p.style.cssText="position:absolute;visibility:hidden;white-space:pre;font-size:"+fs+"px"; p.textContent="0".repeat(40); tm.append(p); const cw=p.getBoundingClientRect().width/40||8; p.remove(); const box=screen?full:scr; LX.cols=Math.max(36,Math.floor((box.clientWidth-22)/cw)); LX.lines=Math.max(8,Math.floor((box.clientHeight-10)/(fs*1.42))); }

/* ───── 내보내기 ───── */
let bol=true; const MAXL=2500;
const put=s=>{ buf+=s; if(!rafO) rafO=requestAnimationFrame(flush); };
function flush(){ if(rafO) cancelAnimationFrame(rafO); rafO=0; if(!buf) return; let s=buf; buf=""; if(s.length>4e5) s=s.slice(-3e5); const c=s.lastIndexOf("\x1b[2J"); if(c>=0){ out.textContent=""; s=s.slice(c+4).replace(/^\x1b\[[\d;]*[HJ]/g,""); } s=s.replace(/\r\n/g,"\n"); if(s.includes("\r")) s=s.replace(/[^\n]*\r(?!\n|$)/g,""); bol=s?s.endsWith("\n"):bol; const f=document.createElement("span"); f.innerHTML=paint(s,1); out.append(f); while(out.childNodes.length>MAXL) out.firstChild.remove(); if(out.textContent.length>6e5) while(out.childNodes.length>1&&out.textContent.length>4e5) out.firstChild.remove(); down(); }
const down=()=>{ scr.scrollTop=scr.scrollHeight; };
const say=t=>{ put(`${bol&&!buf||buf.endsWith("\n")?"":"\n"}`); flush(); const d=document.createElement("div"); d.className="tm-note"; d.innerHTML=t; out.append(d); bol=true; down(); };

/* ───── 입력 줄 ───── */
const grow=()=>{ inp.style.height="auto"; inp.style.height=Math.max(inp.scrollHeight,fs*1.42)+"px"; };
const setIn=(s,at=s.length)=>{ inp.value=s; inp.setSelectionRange(at,at); grow(); };
const PS=()=>rs?`(reverse-i-search)\`${rs.q}': `:ask?ask.prompt||"":W.term.prompt;
function prompt(){ flush(); line.hidden=!!gen&&!ask; const p=PS(), i=p.lastIndexOf("\n"); if(i>=0&&!rs&&!ask){ put(p.slice(0,i+1)); flush(); } sgr=[]; pr.innerHTML=paint(p.slice(i+1)); sgr=[]; inp.classList.toggle("hide",!!ask?.hide); title(); grow(); down(); }
function title(){ const s=W.term.sh, H=s.v.HOME; bar.querySelector("b").textContent=`${s.user}@${s.h.name}`; bar.querySelector("span").textContent=screen?"":(s.cwd===H?"~":s.cwd)+" · "+LX.fmtTime(s.h.t,"%H:%M"); }
const focus=()=>{ if(tm.hidden) return; (screen?raw:inp).focus({preventScroll:true}); };

/* ───── 명령 돌리기 ───── */
function run(s){ const T=W.term; put(PS()+s+"\n"); flush(); setIn(""); hist=-1; stash=""; rs=null; gen=T.line(s); gen.src=s.trim(); line.hidden=true; pump(); }
function pump(v){ timer=0; const g=gen, T=W.term, w=W; if(!g) return; const t0=performance.now(); try{ for(;;){ const r=g.next(v); v=undefined; if(gen!==g) return; if(r.done) return end(); const e=r.value; if(!e) continue; if(e.t==="sleep"){ g.nap=e.n; T.tick(e.n); flush(); if(g.fast){ if(++g.fast>5000) return end(); continue; } const ms=e.n<=1?e.n*600:Math.min(2600,600+e.n*120); timer=setTimeout(pump,calm.matches?Math.min(ms,500):ms); return; } if(e.t==="tick"){ T.tick(e.n||1); flush(); if(g.fast){ if(++g.fast>5000) return end(); continue; } checkNow(); timer=setTimeout(pump,520); return; } if(e.t==="line"){ ask=e; prompt(); focus(); return; } if(e.t==="screen"){ openScreen(e.scr); return; } if(e.t==="push"){ T.push(e.sh); continue; } if(performance.now()-t0>4000){ timer=setTimeout(pump,0); return; } } }catch(x){ console.error(x); put(`\n(연습 서버에 문제가 생겼어요: ${x.message||x})\n`); end(); } }
function end(){ gen=null; ask=null; closeScreen(); W.term.sh.h.sig=null; flush(); if(!bol){ put("\n"); flush(); } prompt(); checkNow(true); if(jobs.length){ const n=jobs.shift(); setTimeout(()=>run(n),60); return; } focusIf(); }
const focusIf=()=>{ if(!touch.matches||tm.contains(document.activeElement)||tm.dataset.hot) focus(); };
function interrupt(){ if(rs){ rs=null; setIn(""); prompt(); return; } if(!gen){ put(PS()+inp.value+"^C\n"); W.term.buf=""; W.term.sh.st=130; setIn(""); jobs=[]; prompt(); return; } clearTimeout(timer); put("^C\n"); jobs=[]; const g=gen, h=W.term.sh.h, wasAsk=ask; ask=null; closeScreen(); h.sig="INT"; let r; try{ r=g.return(130); }catch(e){ r={done:true}; } W.term.sh.st=130; if(r.done) return end(); g.fast=0; const e=r.value; if(e?.t==="sleep"||e?.t==="tick"){ W.term.tick(e.n||1); timer=setTimeout(pump,120); } else pump(); }
function suspend(){ if(!gen||ask||screen) return; clearTimeout(timer); const g=gen; gen=null; try{ W.term.suspend(g,g.src,g.nap||1); }catch(e){ console.error(e); } end(); }

/* ───── 화면을 통째로 쓰는 프로그램 ───── */
let stick=0;
function openScreen(s){ screen=s; scr.hidden=true; full.hidden=false; measure(); raw.value=""; paintScreen(); title(); focus(); ticking(); }
function ticking(){ clearTimeout(stick); if(!screen||!screen.tick) { stick=screen?setTimeout(ticking,700):0; return; } const s=screen; stick=setTimeout(()=>{ if(screen!==s) return; W.term.tick(s.tick); s.onTick?.(); if(s.done) return doneScreen(); paintScreen(); checkNow(); ticking(); },Math.min(2200,Math.max(500,s.tick*700))); }
function paintScreen(){ if(!screen) return; const R=LX.lines, C=LX.cols, d=screen.draw(R,C); full.firstChild.innerHTML=d.L.slice(0,R).map((l,i)=>`<div>${d.cur&&d.cur[0]===i?withCur(l,d.cur[1]):paint(l)||" "}</div>`).join(""); }
function closeScreen(){ if(!screen) return; clearTimeout(stick); screen=null; full.hidden=true; scr.hidden=false; measure(); }
function doneScreen(){ closeScreen(); pump(); }
function key(k){ if(!screen) return; const s=screen; if(/^[ㄱ-ㅎㅏ-ㅣ가-힣]$/.test(k)&&(s.mode==="n"||s.mode===undefined)&&(s.cl??s.cmd??null)===null){ flash("한글 입력 상태예요. 한/영 키를 눌러 영어로 바꿔 주세요."); return; } s.key(k); if(s.done) return doneScreen(); paintScreen(); ticking(); if(/^<(CR|Esc)>$/.test(k)) checkNow(); }
const flash=t=>{ const o=bar.querySelector("span"); o.textContent=t; clearTimeout(flash.t); flash.t=setTimeout(title,2600); };
const NAMES={Enter:"<CR>",Escape:"<Esc>",Backspace:"<BS>",Tab:"<Tab>",ArrowUp:"<Up>",ArrowDown:"<Down>",ArrowLeft:"<Left>",ArrowRight:"<Right>",PageUp:"<PgUp>",PageDown:"<PgDn>",Home:"<Home>",End:"<End>",Delete:"<Del>"};

/* ───── 줄 편집 ───── */
function search(){ if(gen) return; if(!rs) rs={q:"",i:W.term.sh.hist.length,hit:""}; else rs.i--; find(); }
function find(){ const H=W.term.sh.hist; let i=Math.min(rs.i,H.length-1); while(i>=0&&!H[i].includes(rs.q)) i--; if(i>=0&&rs.q){ rs.i=i; rs.hit=H[i]; } prompt(); pr.innerHTML=paint(`(reverse-i-search)\`${rs.q}': ${rs.hit}`); }
let lastTab="";
function tab(){ if(ask) return; if(gen) return; const at=inp.selectionStart, a=inp.value.slice(0,at), b=inp.value.slice(at), r=LX.complete(W.term.sh,a), L=r.list; if(!L.length) return; let c=L[0]; for(const x of L) while(!x.startsWith(c)) c=c.slice(0,-1); if(L.length===1) c=L[0]+(L[0].endsWith("/")?"":r.end); if(c.length>r.word.length||L.length===1){ setIn(a.slice(0,r.from)+c+b,r.from+c.length); lastTab=""; return; } if(lastTab===a){ put(PS()+inp.value+"\n"); const N=L.map(x=>x.replace(/\/$/,"").includes("/")?x.replace(/^.*\/(?=[^\/]+\/?$)/,""):x), w=Math.max(...N.map(x=>LX.width(x)))+2, n=Math.max(1,Math.floor(LX.cols/w)), R=Math.ceil(N.length/n); if(N.length>120) put(`(${N.length}개나 있어요. 몇 글자 더 쳐 보세요)\n`); else for(let i=0;i<R;i++) put(N.filter((_,k)=>k%R===i).map(x=>LX.padw?LX.padw(x,w):x+" ".repeat(w-LX.width(x))).join("").trimEnd()+"\n"); prompt(); } lastTab=a; }
function histo(d){ const H=W.term.sh.hist; if(!H.length) return; if(hist<0){ if(d>0) return; stash=inp.value; hist=H.length; } hist+=d; if(hist<0) hist=0; if(hist>=H.length){ hist=-1; setIn(stash); return; } setIn(H[hist]); }
function enter(){ const v=inp.value; if(rs){ const s=rs.hit; rs=null; if(s) run(s); else { setIn(""); prompt(); } return; } if(ask){ const a=ask; ask=null; put((a.prompt||"")+(a.hide?"":v)+"\n"); setIn(""); line.hidden=true; pump(v); return; } if(gen) return; const S=v.split("\n"); jobs=S.slice(1).filter((x,i,A)=>i<A.length-1||x); run(S[0]); }
function edit(k,e){ // 처리했으면 true
  const v=inp.value, at=inp.selectionStart; switch(k){ case "<CR>": enter(); return true; case "<Tab>": tab(); return true; case "<Up>": case "<C-p>": if(!ask&&!rs) histo(-1); return true; case "<Down>": case "<C-n>": if(!ask&&!rs) histo(1); return true; case "<C-c>": interrupt(); return true; case "<C-z>": suspend(); return true; case "<C-d>": if(ask){ const a=ask; ask=null; put((a.prompt||"")+"\n"); setIn(""); pump(null); return true; } if(!gen&&!v){ if(W.term.buf){ W.term.buf=""; put("\nbash: syntax error: unexpected end of file\n"); prompt(); } else run("exit"); return true; } if(!gen) setIn(v.slice(0,at)+v.slice(at+1),at); return true; case "<C-l>": out.textContent=""; bol=true; prompt(); return true; case "<C-a>": case "<Home>": inp.setSelectionRange(0,0); return true; case "<C-e>": case "<End>": if(rs){ const s=rs.hit; rs=null; prompt(); setIn(s); return true; } inp.setSelectionRange(v.length,v.length); return true; case "<C-u>": edit.kill=v.slice(0,at); setIn(v.slice(at),0); return true; case "<C-k>": edit.kill=v.slice(at); setIn(v.slice(0,at)); return true; case "<C-w>": { const a=v.slice(0,at).replace(/\S+\s*$/,""); edit.kill=v.slice(a.length,at); setIn(a+v.slice(at),a.length); return true; } case "<C-y>": setIn(v.slice(0,at)+(edit.kill||"")+v.slice(at),at+(edit.kill||"").length); return true; case "<C-r>": search(); return true; case "<C-g>": case "<Esc>": if(rs){ const s=k==="<Esc>"?rs.hit:""; rs=null; prompt(); setIn(s); return true; } return k==="<C-g>"; case "<Left>": if(rs){ edit("<C-e>"); return true; } inp.setSelectionRange(Math.max(0,at-1),Math.max(0,at-1)); return true; case "<Right>": if(rs) return edit("<C-e>"); inp.setSelectionRange(at+1,at+1); return true; case "<BS>": if(rs){ rs.q=rs.q.slice(0,-1); rs.i=W.term.sh.hist.length; find(); return true; } } return false; }
const kname=e=>{ if(e.isComposing||e.keyCode===229) return null; if(e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[a-zA-Z\[\]]$/.test(e.key)) return e.key==="["?"<Esc>":`<C-${e.key.toLowerCase()}>`; if(e.ctrlKey&&/^Key[A-Z]$/.test(e.code||"")) return `<C-${e.code[3].toLowerCase()}>`; return NAMES[e.key]||null; };
function bind(){
  inp.addEventListener("keydown",e=>{ if(e.altKey&&e.key==="."){ const l=W.term.sh.hist.at(-1)?.match(/\S+$/)?.[0]; if(l){ const at=inp.selectionStart; setIn(inp.value.slice(0,at)+l+inp.value.slice(at),at+l.length); } e.preventDefault(); return; } const k=kname(e); if(!k) return; if(k==="<C-v>"||e.shiftKey&&/<(Left|Right|Home|End)>/.test(k)) return; if(k==="<C-c>"&&(String(getSelection())||inp.selectionStart!==inp.selectionEnd)) return; if(/^<(Left|Right|BS|Home|End|Del)>$/.test(k)&&!rs) return; if(edit(k,e)){ e.preventDefault(); e.stopPropagation(); } });
  inp.addEventListener("input",e=>{ if(ctrl){ const c=e.data; if(c&&/^[a-z]$/i.test(c)){ setCtrl(false); const at=inp.selectionStart; setIn(inp.value.slice(0,at-1)+inp.value.slice(at),at-1); edit(`<C-${c.toLowerCase()}>`); return; } } if(rs){ if(!e.isComposing){ rs.q+=inp.value; inp.value=""; rs.i=W.term.sh.hist.length; find(); } return; } if(e.inputType==="insertLineBreak"||e.inputType==="insertText"&&e.data===null&&inp.value.includes("\n")){ inp.value=inp.value.replace(/\n/,""); enter(); return; } if(e.inputType==="insertFromPaste"&&/\n./.test(inp.value)||e.inputType==="insertFromPaste"&&inp.value.endsWith("\n")){ enter(); return; } lastTab=""; grow(); });
  raw.addEventListener("keydown",e=>{ if(!screen) return; const k=kname(e); if(k){ if(k==="<C-c>"&&String(getSelection())) return; e.preventDefault(); e.stopPropagation(); key(k); return; } if(e.key?.length===1&&!e.isComposing&&e.keyCode!==229&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); e.stopPropagation(); key(e.key); } });
  const take=()=>{ const v=raw.value; raw.value=""; for(const c of v){ if(ctrl&&/^[a-z]$/i.test(c)){ setCtrl(false); key(`<C-${c.toLowerCase()}>`); } else key(c==="\n"?"<CR>":c); if(!screen) break; } }; raw.addEventListener("input",e=>{ if(e.inputType==="deleteContentBackward"){ return; } if(!e.isComposing) take(); }); raw.addEventListener("compositionend",()=>setTimeout(take,0)); raw.addEventListener("beforeinput",e=>{ if(e.inputType==="deleteContentBackward"&&!raw.value){ e.preventDefault(); key("<BS>"); } }); raw.addEventListener("paste",e=>{ e.preventDefault(); for(const c of (e.clipboardData.getData("text")||"").replace(/\r/g,"")) key(c==="\n"?"<CR>":c); });
  // 돌고 있을 때는 어디를 보고 있든 Ctrl+C가 먹어요
  addEventListener("keydown",e=>{ if(tm.hidden||!gen||screen||ask) return; const k=kname(e); if((k==="<C-c>"&&!String(getSelection()))||k==="<C-z>"){ e.preventDefault(); e.stopPropagation(); edit(k); } },true);
  scr.addEventListener("pointerup",()=>{ if(!String(getSelection())){ tm.dataset.hot=1; focus(); } }); full.addEventListener("pointerup",()=>focus());
  { let y=0; full.addEventListener("wheel",e=>{ if(!screen) return; e.preventDefault(); for(let i=0;i<3;i++) key(e.deltaY>0?"<Down>":"<Up>"); },{passive:false}); full.addEventListener("touchstart",e=>y=e.touches[0].clientY,{passive:true}); full.addEventListener("touchmove",e=>{ const d=y-e.touches[0].clientY; if(Math.abs(d)>16){ y=e.touches[0].clientY; key(d>0?"<Down>":"<Up>"); } },{passive:true}); }
  bar.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const k=b.dataset.t; if(k==="-"||k==="+") setFs(fs+(k==="+"?1:-1)); if(k==="reset"){ replay(); return; } if(k==="full") setFull(!tm.classList.contains("full")); if(screen) paintScreen(); focusIf(); });
  keys.addEventListener("pointerdown",e=>e.preventDefault()); keys.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const k=b.dataset.k, N={Tab:"<Tab>",Esc:"<Esc>","↑":"<Up>","↓":"<Down>","←":"<Left>","→":"<Right>",PgUp:"<PgUp>",PgDn:"<PgDn>"}[k]; if(k==="Ctrl"){ setCtrl(!ctrl); focus(); return; } if(screen){ key(N||k); focus(); return; } if(N){ if(N==="<Esc>"&&!rs) return focus(); edit(N); focus(); return; } const a=inp.selectionStart; setIn(inp.value.slice(0,a)+k+inp.value.slice(inp.selectionEnd),a+1); focus(); });
  const ins=e=>{ const c=e.target.closest?.("[data-ins]"); if(!c||e.type==="keydown"&&!/^(Enter| )$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); if(screen||gen&&!ask){ flash("지금 도는 명령이 끝난 뒤에 눌러 주세요."); return; } rs=null; prompt(); setIn(c.dataset.ins); tm.dataset.hot=1; focus(); }; q("#body").addEventListener("click",ins); q("#body").addEventListener("keydown",ins); q("#body").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&narrow.matches) return; });
  addEventListener("keydown",e=>{ if(e.key==="Escape"&&tm.classList.contains("full")&&!screen&&!gen&&!tm.contains(document.activeElement)) setFull(false); });
}
const setCtrl=on=>{ ctrl=on; keys.querySelector('[data-k="Ctrl"]').setAttribute("aria-pressed",on); };
const setFull=on=>{ tm.classList.toggle("full",on); const b=bar.querySelector('[data-t="full"]'); b.textContent=on?"작게":"크게"; b.setAttribute("aria-pressed",on); measure(); strip(); if(screen) paintScreen(); down(); };
function strip(){ const s=ST&&L.steps[ST.step]; if(!s?.t) return; const k=ST.tk[ST.step].findIndex(x=>!x); task.classList.toggle("ok",k<0); task.innerHTML=k<0?"다 했어요! ‘작게’를 누르고 다음 단계로 가요.":`${k+1}. ${s.t[k][0].replace(/\{\{([\s\S]+?)\}\}/g,(_,c)=>`<code>${X(c)}</code>`)}`; }

/* ───── 채점 ───── */
const saved=(()=>{ try{ return JSON.parse(store("il-shellwork-tasks")||"{}"); }catch(e){ return {}; } })();
function checkNow(fin){ if(!ST||!L) return; const i=ST.step; if(!L.steps[i]?.t||cur.id!==L.id) return; const was=SW.all(ST,i), now=SW.check(ST,L), r=W.last; if(now.length){ draw(); strip(); if(SW.all(ST,i)&&!was){ say(`<span class="a32">✓ 이 단계를 다 했어요.</span>`); const a=saved[L.id]=saved[L.id]||[]; if(!a.includes(i)) a.push(i); store("il-shellwork-tasks",JSON.stringify(saved)); const n=q("#next"); n.classList.remove("ready"); void n.offsetWidth; n.classList.add("ready"); } else say(`<span class="a32">✓ ${now.map(k=>k+1).join(", ")}번을 했어요.</span>`); prompt(); } else if(fin&&!was&&/^\s*answer\s+\S/.test(r.line||"")&&r.code===0){ say(`<span class="a33">아직 맞는 답이 아니에요. 다시 찾아보세요.</span>`); prompt(); } }

/* ───── 레슨과 잇기 ───── */
SW.onenter=(S,l)=>{ ST=S; L=l; if(!tm) mount(); const fresh=W!==S.w; if(fresh){ if(gen||screen){ clearTimeout(timer); gen=null; ask=null; closeScreen(); } W=S.w; W.write=put; buf=""; out.textContent=""; bol=true; rs=null; jobs=[]; setIn(""); hist=-1; const la=(W.web.wtmp||[]).find(x=>x.u==="dev"); if(S.ff) say("앞 단계까지 끝낸 상태로 서버를 준비했어요."); else { put(la?"":"Last login: Fri Jan  8 17:40:12 2027 from 10.10.10.2\n"); } } if(!gen) prompt(); strip(); q("#next")?.classList.remove("ready"); };
{ const base=apply; apply=function(sc,now){ if(!tm) mount(); const t=!!sc.term; if(tm.hidden===t){ tm.hidden=!t; q("#stage").classList.toggle("tmode",t); if(!t&&tm.classList.contains("full")) setFull(false); if(t){ measure(); wipe(); cam=null; cancelAnimationFrame(raf); raf=0; } } if(!t) return base(sc,now); if(W&&!gen) title(); }; }
{ const base=go; go=function(i){ base(i); if(step().scene(S).term&&!touch.matches&&document.activeElement?.tagName!=="SELECT"){ focus(); down(); } if(step().scene(S).term) $("#replay").textContent="↻ 처음 상태로"; else $("#replay").textContent="↻ 다시 보기"; }; }
// 도는 명령이 있는 채로 단계를 옮기면 멈추고 옮겨요
{ const st0=stop; stop=function(){ st0(); if(gen&&W){ let n=0; interrupt(); while(gen&&n++<50){ clearTimeout(timer); gen.fast=1; pump(); } } }; }
window.SHELL={get w(){ return W; },get busy(){ return !!gen; },run:s=>run(s),key,get screen(){ return screen; },text:()=>{ flush(); return out.textContent; }};
})();
