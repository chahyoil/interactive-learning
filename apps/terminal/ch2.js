"use strict";
/* ═════════ 2장 글 다루기 ═════════
   연습용 셸을 새로 만들어 2>, 2>&1, <, $?, &&, ||, grep -E, tr, sed, paste, column, awk, tee를 실제로 돌려요.
   그림은 명령 블록 사이를 흐르는 관이에요. 노란 짐은 출력(1번), 빨간 짐은 오류(2번)예요. */

// 명령 블록: 뒤에서 받아 오른쪽 노란 구멍(1번)으로 내보내고, 앞쪽 구멍(2번)으로 오류를 내보내요. text 이름, e 오류가 나오면 1
ART.terminal2Cmd=(w,d,h,o)=>{ const m=mat(o,"navy"); let s=cube(0,0,0,w,d,h,m)+onT(w*.08,d*.12,w*.84,d*.76,h,"rgba(255,255,255,.13)");
  s+=onR(d*.28,h*.26,d*.44,h*.46,w,o.st==="off"?"#8c949f":"var(--sun)")+word("1","R",w,d*.5,h*.49,13,"#23211d",1);
  s+=onF(w*.76,h*.14,w*.17,h*.34,d,o.e?"var(--bad)":"#5b6577")+word("2","F",w*.845,d,h*.31,12,"#fff",1);
  if(o.text) s+=word(o.text,"F",w*.39,d,h*.6,o.fs||17,"#fff",1); return s; };
SIZE.terminal2Cmd=[100,74,62];
// 쉼표로 나눈 표: head 칸 이름, rows 칸 글자, sel 빛나는 칸 번호(0부터)
ART.terminal2Table=(w,d,h,o)=>{ const H=o.head||[], R=o.rows||[], nc=Math.max(1,H.length), cw=w/nc, rh=d/(R.length+1); let s=cube(0,0,0,w,d,h,MAT.white);
  (o.sel||[]).forEach(c=>{ if(c<nc) s+=onT(c*cw+1,rh,cw-2,d-rh-1,h,"var(--sun-l)"); });
  s+=onT(0,0,w,rh,h,"#35445f"); for(let c=1;c<nc;c++) s+=line([[c*cw,0,h],[c*cw,d,h]],"#9fb1c6",1); for(let r=2;r<=R.length;r++) s+=line([[0,r*rh,h],[w,r*rh,h]],"#cbd5e1",1);
  H.forEach((t,c)=>s+=word(t,"T",c*cw+cw/2,rh/2,h,13,(o.sel||[]).includes(c)?"var(--sun-l)":"#fff"));
  R.forEach((row,r)=>row.slice(0,nc).forEach((t,c)=>s+=word(t,"T",c*cw+cw/2,(r+1.5)*rh,h,13,"#1c2940",1))); return s; };
SIZE.terminal2Table=[280,216,8];
// /dev/null: 무엇이든 빠져 사라지는 배수구
ART.terminal2Null=(w,d,h,o)=>{ const r=Math.min(w,d)*.36; return cube(0,0,0,w,d,h,MAT.steel)+disc(w/2,d/2,h,r,"#35445f")+disc(w/2,d/2,h,r*.62,"#0d1322")+line([[w/2-r*.9,d/2,h],[w/2+r*.9,d/2,h]],"#93a3b6",2.6)+line([[w/2,d/2-r*.9,h],[w/2,d/2+r*.9,h]],"#93a3b6",2.6); };
SIZE.terminal2Null=[80,80,10];

const [STREAMS,REGEX,COLUMNS,SEDTR]=(()=>{
/* ───────── 연습용 셸 ───────── */
const HOME="/home/me", Q="\ue002";
class Bad extends Error{ constructor(m,code){ super(m); this.code=code; } }
const lines=t=>t===""?[]:t.replace(/\n$/,"").split("\n");
const byCode=(a,b)=>a<b?-1:a>b?1:0;
const wide=c=>/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3\uff00-\uffef]/.test(c);
const wid=t=>[...t].reduce((a,c)=>a+(wide(c)?2:1),0);
const enc=t=>new TextEncoder().encode(t).length;
// grep, sed, awk가 함께 쓰는 정규식 바꾸기 (기본 정규식과 확장 정규식)
const toRe=(p,ere,flags="")=>{ let s="";
  for(let i=0;i<p.length;i++){ const c=p[i];
    if(c==="["){ let j=i+1; if(p[j]==="^") j++; if(p[j]==="]") j++; while(j<p.length&&p[j]!=="]"){ if(p[j]==="["&&p[j+1]===":"){ const e=p.indexOf(":]",j+2); if(e>0){ j=e+2; continue; } } j++; }
      if(j>=p.length) throw new Bad("대괄호 [ ]의 짝이 맞지 않아요.",2);
      const inner=p.slice(i+1,j).replace(/\\/g,"\\\\").replace(/\[:(\w+):\]/g,(m,k)=>({digit:"0-9",alpha:"A-Za-z가-힣",upper:"A-Z",lower:"a-z",space:" \\t",alnum:"0-9A-Za-z가-힣"})[k]??m);
      s+="["+inner.replace(/^(\^?)\]/,"$1\\]")+"]"; i=j; continue; }
    if(c==="\\"){ const n=p[++i]; if(n===undefined){ s+="\\\\"; break; }
      if(!ere&&"(){}|+?".includes(n)) s+=n; else if("wWsSbB".includes(n)) s+="\\"+n; else if(n==="<"||n===">") s+="\\b"; else if(/[1-9]/.test(n)) s+="\\"+n; else if(/[A-Za-z0-9]/.test(n)) s+=n; else s+="\\"+n; continue; }
    if(!ere&&"(){}|+?".includes(c)){ s+="\\"+c; continue; }
    if(c==="*"&&(s===""||s==="^")){ s+="\\*"; continue; }
    if(c==="/"){ s+="\\/"; continue; }
    s+=c; }
  try{ return new RegExp(s,flags); }catch(e){ throw new Bad("무늬의 괄호나 기호가 짝이 맞지 않아요.",2); } };

/* awk: 칸 나누기, 조건, 더하기, print, BEGIN·END만 하는 작은 awk */
function awkRun(prog,FS,files,io){
  const T=[]; { let i=0; const reOK=()=>{ const p=T.at(-1); return !p||["{","}",";","(",",","!","~","!~","&&","||"].includes(p.t); };
    while(i<prog.length){ const c=prog[i];
      if(c==="\n"||c===";"){ T.push({t:";"}); i++; continue; } if(/\s/.test(c)){ i++; continue; }
      if(c==='"'){ let j=i+1, s=""; while(j<prog.length&&prog[j]!=='"'){ if(prog[j]==="\\"){ const n=prog[++j]; s+=n==="n"?"\n":n==="t"?"\t":n??""; } else s+=prog[j]; j++; } if(j>=prog.length) throw new Bad('따옴표(")를 닫아 주세요.',2); T.push({t:"str",v:s}); i=j+1; continue; }
      if(c==="/"&&reOK()){ let j=i+1; while(j<prog.length&&prog[j]!=="/"){ if(prog[j]==="\\") j++; j++; } if(j>=prog.length) throw new Bad("정규식 /…/의 짝이 맞지 않아요.",2); T.push({t:"re",v:toRe(prog.slice(i+1,j),1)}); i=j+1; continue; }
      const m=prog.slice(i).match(/^(\d+(?:\.\d+)?|[A-Za-z_]\w*|\+\+|--|[+\-*\/%]=|==|!=|<=|>=|!~|&&|\|\||[{}(),$+\-*\/%<>!=~?:])/);
      if(!m) throw new Bad(`syntax error at '${c}'`,2); const v=m[0]; T.push(/^\d/.test(v)?{t:"num",v:+v}:/^[A-Za-z_]/.test(v)?{t:"id",v}:{t:v}); i+=v.length; } }
  let k=0; const is=t=>T[k]?.t===t, isId=v=>T[k]?.t==="id"&&T[k].v===v, need=t=>{ if(!is(t)) throw new Bad(`syntax error near '${T[k]?.v??T[k]?.t??"끝"}'`,2); return T[k++]; }, skip=()=>{ while(is(";")) k++; };
  const fieldOf=()=>{ const t=T[k++]; if(!t) throw new Bad("syntax error: $ 뒤가 비었어요",2); if(t.t==="num") return {k:"num",v:t.v}; if(t.t==="id") return {k:"var",n:t.v}; if(t.t==="(") { const e=expr(); need(")"); return e; } if(t.t==="$") return {k:"fld",e:fieldOf()}; throw new Bad(`syntax error near '$'`,2); };
  const primary=()=>{ const t=T[k++]; if(!t) throw new Bad("syntax error: 식이 끝나지 않았어요",2);
    if(t.t==="num") return {k:"num",v:t.v}; if(t.t==="str") return {k:"str",v:t.v}; if(t.t==="re") return {k:"match",a:{k:"fld",e:{k:"num",v:0}},re:t.v};
    if(t.t==="$") return {k:"fld",e:fieldOf()}; if(t.t==="(") { const e=expr(); need(")"); return e; }
    if(t.t==="id"){ if(is("(")) throw new Bad(`${t.v}() 같은 함수는 이 연습장의 awk에 없어요.`,2); return {k:"var",n:t.v}; }
    throw new Bad(`syntax error near '${t.v??t.t}'`,2); };
  const unary=()=>{ if(is("-")){ k++; return {k:"neg",a:unary()}; } if(is("!")){ k++; return {k:"not",a:unary()}; } if(is("+")){ k++; return unary(); } if(is("++")||is("--")){ const d=T[k++].t==="++"?1:-1; return {k:"inc",l:primary(),d,pre:1}; } const p=primary(); if((p.k==="var"||p.k==="fld")&&(is("++")||is("--"))) return {k:"inc",l:p,d:T[k++].t==="++"?1:-1}; return p; };
  const bin=(next,ops,kind="bin")=>()=>{ let a=next(); while(T[k]&&ops.includes(T[k].t)){ const op=T[k++].t; a={k:kind,op,a,b:next()}; } return a; };
  const mul=bin(unary,["*","/","%"]), add=bin(mul,["+","-"]);
  const cat=()=>{ let a=add(); while(T[k]&&["num","str","id","$","(","!","++","--"].includes(T[k].t)&&!(T[k].t==="id"&&["BEGIN","END"].includes(T[k].v))) a={k:"cat",a,b:add()}; return a; };
  const rel=()=>{ const a=cat(); if(T[k]&&["<","<=",">",">=","==","!="].includes(T[k].t)){ const op=T[k++].t; return {k:"rel",op,a,b:cat()}; } return a; };
  const match=()=>{ let a=rel(); while(is("~")||is("!~")){ const neg=T[k++].t==="!~", b=rel(); a={k:"match",a,re:b.k==="match"&&!b.b?b.re:null,b,neg}; } return a; };
  const and=bin(match,["&&"],"and"), or=bin(and,["||"],"or");
  const tern=()=>{ const c=or(); if(is("?")){ k++; const a=tern(); need(":"); return {k:"tern",c,a,b:tern()}; } return c; };
  const expr=()=>{ const l=tern(); if((l.k==="var"||l.k==="fld")&&T[k]&&["=","+=","-=","*=","/=","%="].includes(T[k].t)){ const op=T[k++].t; return {k:"asg",op,l,r:expr()}; } return l; };
  const stmt=()=>{ if(isId("print")){ k++; const args=[]; if(!is(";")&&!is("}")){ args.push(expr()); while(is(",")){ k++; args.push(expr()); } } return {k:"print",args}; }
    if(isId("next")){ k++; return {k:"next"}; } for(const w of ["printf","if","for","while"]) if(isId(w)) throw new Bad(`${w}는 이 연습장의 awk에 없어요. print와 조건 { }를 써 주세요.`,2);
    return {k:"expr",e:expr()}; };
  const block=()=>{ need("{"); const L=[]; skip(); while(!is("}")){ if(k>=T.length) throw new Bad("{ }의 짝이 맞지 않아요.",2); L.push(stmt()); if(!is("}")) need(";"); skip(); } k++; return L; };
  const rules=[]; skip(); while(k<T.length){ let kind="main", pat=null; if(isId("BEGIN")||isId("END")) kind=T[k++].v; else if(!is("{")) pat=expr(); const act=is("{")?block():null; if(kind!=="main"&&!act) throw new Bad(`${kind} 뒤에는 { }가 있어야 해요.`,2); rules.push({kind,pat,act}); skip(); }
  // 실행
  const V={}; let F=[""], NR=0;
  const isNum=v=>typeof v==="number"||/^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(v), N=v=>typeof v==="number"?v:parseFloat(v)||0;
  const Str=v=>typeof v==="number"?(Number.isInteger(v)?String(v):String(+v.toPrecision(6))):v, truth=v=>isNum(v)?N(v)!==0:v!=="";
  const set=(l,v)=>{ if(l.k==="var"){ if(l.n!=="NR"&&l.n!=="NF") V[l.n]=v; return; } const i=Math.trunc(N(ev(l.e))); if(i===0){ split(Str(v)); return; } while(F.length<=i) F.push(""); F[i]=Str(v); F[0]=F.slice(1).join(" "); };
  const ev=n=>{ switch(n.k){
    case "num": case "str": return n.v;
    case "fld": { const i=Math.trunc(N(ev(n.e))); return i<0?"":F[i]??""; }
    case "var": return n.n==="NR"?NR:n.n==="NF"?F.length-1:V[n.n]??"";
    case "neg": return -N(ev(n.a)); case "not": return truth(ev(n.a))?0:1;
    case "bin": { const a=N(ev(n.a)), b=N(ev(n.b)); if((n.op==="/"||n.op==="%")&&b===0) throw new Bad("division by zero",2); return n.op==="+"?a+b:n.op==="-"?a-b:n.op==="*"?a*b:n.op==="/"?a/b:a%b; }
    case "cat": return Str(ev(n.a))+Str(ev(n.b));
    case "rel": { const a=ev(n.a), b=ev(n.b), nn=isNum(a)&&isNum(b)&&n.a.k!=="str"&&n.b.k!=="str", x=nn?N(a):Str(a), y=nn?N(b):Str(b); return ({"<":x<y,"<=":x<=y,">":x>y,">=":x>=y,"==":x===y,"!=":x!==y})[n.op]?1:0; }
    case "match": { const re=n.re||toRe(Str(ev(n.b)),1); return re.test(Str(ev(n.a)))!==!!n.neg?1:0; }
    case "and": return truth(ev(n.a))&&truth(ev(n.b))?1:0; case "or": return truth(ev(n.a))||truth(ev(n.b))?1:0;
    case "tern": return truth(ev(n.c))?ev(n.a):ev(n.b);
    case "asg": { let v=ev(n.r); if(n.op!=="="){ const o=N(ev(n.l)), b=N(v); if((n.op==="/="||n.op==="%=")&&b===0) throw new Bad("division by zero",2); v=n.op==="+="?o+b:n.op==="-="?o-b:n.op==="*="?o*b:n.op==="/="?o/b:o%b; } set(n.l,v); return v; }
    case "inc": { const o=N(ev(n.l)); set(n.l,o+n.d); return n.pre?o+n.d:o; } } };
  const NEXT={};
  const exec=L=>{ for(const s of L){ if(s.k==="next") throw NEXT; if(s.k==="print") io.out((s.args.length?s.args.map(a=>Str(ev(a))).join(" "):F[0])+"\n"); else ev(s.e); } };
  const split=l=>{ F=[l,...(l===""?[]:FS===" "?l.trim().split(/\s+/).filter(Boolean):l.split(FS))]; };
  const used=new Set(); T.forEach((t,i)=>{ if(t.t==="$"&&T[i+1]?.t==="num"&&T[i+1].v>0) used.add(T[i+1].v-1); });
  rules.filter(r=>r.kind==="BEGIN").forEach(r=>exec(r.act));
  if(rules.some(r=>r.kind!=="BEGIN")){ const src=files(); for(const f of src){ io.mark(f.name,{cols:[...used]}); for(const l of lines(f.text)){ NR++; split(l); try{ for(const r of rules) if(r.kind==="main"&&(!r.pat||truth(ev(r.pat)))) r.act?exec(r.act):io.out(F[0]+"\n"); }catch(e){ if(e!==NEXT) throw e; } } } rules.filter(r=>r.kind==="END").forEach(r=>exec(r.act)); }
}

/* sed: [주소]s/옛/새/[g], [주소]d, [주소]p */
const sedParse=(sc,ere)=>{ let i=0; const sp=()=>{ while(/\s/.test(sc[i]||"")) i++; };
  const addr=()=>{ sp(); if(/\d/.test(sc[i]||"")){ let j=i; while(/\d/.test(sc[j]||"")) j++; const n=+sc.slice(i,j); i=j; return {n}; } if(sc[i]==="$"){ i++; return {last:1}; }
    if(sc[i]==="/"){ let j=i+1; while(j<sc.length&&sc[j]!=="/"){ if(sc[j]==="\\") j++; j++; } if(j>=sc.length) throw new Bad("-e expression #1: unterminated address regex"); const re=toRe(sc.slice(i+1,j).replace(/\\\//g,"/"),ere); i=j+1; return {re}; } return null; };
  const a1=addr(); let a2=null; if(a1){ sp(); if(sc[i]===","){ i++; a2=addr(); if(!a2) throw new Bad("-e expression #1: unexpected `,'"); } } sp(); const c=sc[i++];
  if(c==="s"){ const d=sc[i++]; if(!d||/[\s\\]/.test(d)) throw new Bad("-e expression #1: unterminated `s' command");
    const part=()=>{ let s=""; while(i<sc.length&&sc[i]!==d){ if(sc[i]==="\\"&&sc[i+1]===d){ s+=d==="/"?"/":"\\"+d; i+=2; continue; } if(sc[i]==="\\"){ s+=sc[i]+(sc[i+1]??""); i+=2; continue; } s+=sc[i++]; } if(i>=sc.length) throw new Bad("-e expression #1: unterminated `s' command"); i++; return s; };
    const pat=part(), rep=part(); let fl=""; while(i<sc.length&&/[gip0-9]/.test(sc[i])) fl+=sc[i++]; sp(); if(i<sc.length) throw new Bad("-e expression #1: unknown option to `s'");
    return {a1,a2,c,re:toRe(pat,ere,fl.includes("i")?"i":""),rep,g:fl.includes("g"),p:fl.includes("p"),nth:+(fl.match(/\d+/)||[0])[0]}; }
  if(c==="d"||c==="p"){ sp(); if(i<sc.length) throw new Bad("-e expression #1: extra characters after command"); return {a1,a2,c}; }
  throw new Bad(c===undefined?"-e expression #1: missing command":`-e expression #1: unknown command: \`${c}'`); };
const subst=(rep,m)=>{ let s=""; for(let i=0;i<rep.length;i++){ const c=rep[i]; if(c==="\\"){ const n=rep[++i]; s+=/\d/.test(n||"")?m[+n]??"":n==="n"?"\n":n==="t"?"\t":n??""; } else s+=c==="&"?m[0]:c; } return s; };
const sedRun=(P,L,quiet)=>{ const out=[], hitL=[]; let on=false; const hit=(a,i,l)=>a.n?i+1===a.n:a.last?i===L.length-1:a.re.test(l);
  L.forEach((l,i)=>{ let sel=!P.a1; if(P.a1&&!P.a2) sel=hit(P.a1,i,l); else if(P.a2){ if(on){ sel=true; if(P.a2.n?i+1>=P.a2.n:hit(P.a2,i,l)) on=false; } else if(hit(P.a1,i,l)){ sel=true; on=P.a2.n?i+1<P.a2.n:P.a2.last?i<L.length-1:true; } }
    let del=false, extra=null;
    if(sel){ if(P.c==="d") del=true; else if(P.c==="p") extra=l; else { let n=0, did=false; l=l.replace(new RegExp(P.re.source,P.re.flags+"g"),(...a)=>{ n++; const m=a.slice(0,-2), go=P.nth?(P.g?n>=P.nth:n===P.nth):(P.g||n===1); if(!go) return m[0]; did=true; return subst(P.rep,m); }); if(did){ hitL.push(i); if(P.p) extra=l; } } }
    if(!del){ if(extra!==null) out.push(extra+"\n"); if(!quiet) out.push(l+"\n"); } });
  return {text:out.join(""),hit:hitL}; };

const MAN={cat:"파일 내용을 보여 줘요. -n 줄 번호",echo:"뒤에 적은 글을 내보내요.",ls:"파일 이름을 보여 줘요.",head:"앞부분만 보여 줘요. -n 3 처음 3줄",tail:"뒷부분만 보여 줘요. -n 3 마지막 3줄, -n +2 둘째 줄부터",wc:"세어요. -l 줄, -w 낱말, -c 바이트",
  grep:"무늬에 맞는 줄을 골라요. -v 반대로, -i 대소문자 무시, -c 개수, -n 줄 번호, -o 맞은 부분만, -E 확장 정규식, -q 조용히 끝 번호만",sort:"줄을 세워요. -n 숫자로, -r 거꾸로, -t 칸 나누는 글자, -k 칸 번호, -u 같은 줄 하나만",uniq:"이어진 같은 줄을 하나로. -c 몇 번인지",
  cut:"칸을 잘라 내요. -d 칸 나누는 글자, -f 칸 번호",tr:"글자를 짝지어 바꿔요. tr a-z A-Z, -d 지우기. 파일은 < 로 넣어요",sed:"흐르는 글을 고쳐요. 's/옛/새/g', 2s/…/ 그 줄만, -i 원본 고치기",paste:"파일을 나란히 붙여요. -d 사이에 넣을 글자",
  column:"칸을 맞춰 보여 줘요. -t 표로, -s 칸 나누는 글자",awk:"칸으로 계산해요. -F 칸 나누는 글자, '{s+=$4} END {print s}'",tee:"받은 글을 파일에 적고 그대로 넘겨요. -a 끝에 더하기",pwd:"지금 폴더 주소",true:"끝 번호 0을 남겨요.",false:"끝 번호 1을 남겨요.",man:"명령어 설명",history:"친 명령 목록",clear:"화면 비우기"};
const HINT=[[/command not found/,"그런 명령어는 없어요. 철자를 확인하거나 help를 쳐 보세요."],[/No such file or directory|can't read|cannot open/,"그 이름의 파일이 없어요. ls로 이름을 확인해 보세요."],[/extra operand/,"tr은 파일 이름을 받지 않아요. tr … < 파일처럼 넣어 주세요."],[/invalid option|unrecognized option|requires an argument/,"이 연습장에는 없는 옵션이에요. man 뒤에 명령어를 적어 보세요."],[/unterminated|unknown option to|unknown command|missing command/,"sed 규칙 모양을 확인해 보세요. 예) 's/옛/새/g'"],[/syntax error/,"기호나 따옴표의 짝을 확인해 보세요."]];

function mk(files){
  const fs=new Map(Object.entries(files));
  const sh={fs,cwd:HOME,hist:[],code:0,last:null,tilde:p=>p===HOME?"~":p};
  const isNull=p=>p==="/dev/null", norm=p=>p.replace(/^\.\//,"").replace(/^~\//,"").replace(HOME+"/","");
  const get=p=>isNull(p)?"":fs.get(norm(p));
  const opt=(a,flags,vals="")=>{ const o={}, r=[]; let end=false; for(let i=0;i<a.length;i++){ const t=a[i]; if(end||t[0]!=="-"||t==="-"){ r.push(t); continue; } if(t==="--"){ end=true; continue; } if(t.startsWith("--")) throw new Bad(`unrecognized option '${t}'`,2);
    for(let j=1;j<t.length;j++){ const c=t[j]; if(vals.includes(c)){ const v=t.slice(j+1)||a[++i]; if(v===undefined) throw new Bad(`option requires an argument -- '${c}'`,2); o[c]=v; break; } if(!flags.includes(c)) throw new Bad(`invalid option -- '${c}'`,2); o[c]=true; } } return {o,r}; };
  // 파일들 또는 앞에서 흘러온 글
  const src=(io,cmd,args,msg=x=>`${cmd}: ${x}: No such file or directory`)=>{
    if(!args.length){ if(io.in===null) throw new Bad("읽을 파일 이름을 적어 주세요. (진짜 터미널이라면 키보드 입력을 기다려요. Ctrl+C로 빠져나와요)"); return [{name:"",text:io.in,std:1}]; }
    const out=[]; for(const p of args){ if(p==="-"){ out.push({name:"-",text:io.in??"",std:1}); continue; } const t=get(p); if(t===undefined){ io.err(msg(p)); io.bad=1; } else { out.push({name:p,text:t}); io.read(p); } } return out; };
  const ends=(cmd,pick)=>(a,io)=>{ a=a.flatMap(t=>/^-\d+$/.test(t)?["-n",t.slice(1)]:[t]); const {o,r}=opt(a,"","n"), raw=o.n??"10"; if(!/^[+-]?\d+$/.test(raw)) throw new Bad(`invalid number of lines: '${raw}'`);
    const fs=src(io,cmd,r,x=>`${cmd}: cannot open '${x}' for reading: No such file or directory`); fs.forEach((f,i)=>{ if(fs.length>1) io.out(`${i?"\n":""}==> ${f.name} <==\n`); const l=pick(lines(f.text),raw); if(l.length) io.out(l.join("\n")+"\n"); }); return io.bad?1:0; };
  const list=s=>{ if(!/^[\d,-]+$/.test(s)) throw new Bad(`invalid field value '${s}'`); const v=s.split(",").flatMap(x=>{ if(!x.includes("-")) return [+x]; const [p,q]=x.split("-"), a=+p||1, b=q===""?99:+q; return seq(Math.max(0,b-a+1),i=>a+i); }); if(v.includes(0)) throw new Bad("fields are numbered from 1"); return v; };
  const set=s=>{ s=s.replace(/\[:(lower|upper|digit):\]/g,(m,k)=>({lower:"a-z",upper:"A-Z",digit:"0-9"})[k]).replace(/\\n/g,"\n").replace(/\\t/g,"\t").replace(/\\\\/g,"\\"); const a=[...s], o=[]; for(let i=0;i<a.length;i++){ if(a[i+1]==="-"&&i+2<a.length){ const x=a[i].codePointAt(0), y=a[i+2].codePointAt(0); if(y<x) throw new Bad(`range-endpoints of '${a[i]}-${a[i+2]}' are in reverse collating sequence order`); for(let c=x;c<=y;c++) o.push(String.fromCodePoint(c)); i+=2; } else o.push(a[i]); } return o; };
  const CMD={
    pwd:(a,io)=>{ io.out(sh.cwd+"\n"); return 0; }, true:()=>0, false:()=>1, clear:(a,io)=>{ io.clear(); return 0; },
    echo:(a,io)=>{ const n=a[0]==="-n"; io.out((n?a.slice(1):a).join(" ")+(n?"":"\n")); return 0; },
    help:(a,io)=>{ io.out("쓸 수 있는 명령어:\n"+Object.keys(MAN).join(" ")+"\n자세히: man 명령어\n"); return 0; },
    man:(a,io)=>{ if(!a[0]) throw new Bad("어떤 명령어가 궁금한지 적어 주세요. 예) man sed"); if(!MAN[a[0]]){ io.err(`No manual entry for ${a[0]}`); return 16; } io.out(`${a[0]}: ${MAN[a[0]]}\n`); return 0; },
    history:(a,io)=>{ sh.hist.forEach((l,i)=>io.out(`${String(i+1).padStart(5)}  ${l}\n`)); return 0; },
    ls:(a,io)=>{ const {o,r}=opt(a,"la1"); let code=0, L=[]; if(!r.length) L=[...fs.keys()]; for(const p of r){ if(get(p)!==undefined) L.push(isNull(p)?p:norm(p)); else { io.err(`ls: cannot access '${p}': No such file or directory`); code=2; } } L.sort(byCode);
      if(o.l) L.forEach(k=>io.out(`-rw-r--r-- 1 me me ${String(enc(get(k))).padStart(5)} ${k}\n`)); else if(L.length) io.out(L.join(io.tty&&!o[1]?"  ":"\n")+"\n"); return code; },
    cat:(a,io)=>{ const {o,r}=opt(a,"n"), fs=src(io,"cat",r); let k=0; fs.forEach(f=>io.out(o.n?lines(f.text).map(l=>`${String(++k).padStart(6)}\t${l}\n`).join(""):f.text)); return io.bad?1:0; },
    head:ends("head",(l,n)=>+n<0?l.slice(0,+n):l.slice(0,+n)),
    tail:ends("tail",(l,n)=>n[0]==="+"?l.slice(Math.max(0,+n-1)):+n?l.slice(-Math.abs(+n)):[]),
    wc:(a,io)=>{ const {o,r}=opt(a,"lwc"), ks=["l","w","c"].filter(k=>o[k]), K=ks.length?ks:["l","w","c"], fs=src(io,"wc",r), ct=t=>({l:(t.match(/\n/g)||[]).length,w:(t.match(/\S+/g)||[]).length,c:enc(t)}), all=fs.map(f=>ct(f.text)), tot={l:0,w:0,c:0};
      all.forEach(x=>{ for(const k in tot) tot[k]+=x[k]; }); const W=K.length===1&&fs.length<=1?1:r.length?String(tot.c).length:7, pr=(x,n)=>io.out(K.map(k=>String(x[k]).padStart(W)).join(" ")+(n?" "+n:"")+"\n");
      all.forEach((x,i)=>pr(x,fs[i].std?"":fs[i].name)); if(fs.length>1) pr(tot,"total"); return io.bad?1:0; },
    grep:(a,io)=>{ const {o,r}=opt(a,"ivcnEFqowlhHx","e"); const pat=o.e??r.shift(); if(pat===undefined) throw new Bad("찾을 무늬를 적어 주세요. 예) grep 빵 menu.txt",2);
      let re=o.F?new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),o.i?"i":""):toRe(pat,o.E,o.i?"i":"");
      if(o.w) re=new RegExp(`(?<![A-Za-z0-9_가-힣])(?:${re.source})(?![A-Za-z0-9_가-힣])`,re.flags); if(o.x) re=new RegExp(`^(?:${re.source})$`,re.flags);
      if(!r.length&&io.in===null) throw new Bad("어느 파일에서 찾을지도 적어 주세요. 예) grep 빵 menu.txt",2);
      const fs=src(io,"grep",r), many=(r.length>1&&!o.h)||o.H; let hit=0;
      for(const f of fs){ const L=lines(f.text), sel=[]; L.forEach((l,i)=>{ if(re.test(l)!==!!o.v) sel.push(i); }); if(sel.length) hit=1; io.mark(f.name,{sel}); if(o.q){ if(hit) break; continue; } const pre=many?f.name+":":"";
        if(o.l){ if(sel.length) io.out(f.name+"\n"); } else if(o.c) io.out(pre+sel.length+"\n"); else sel.forEach(i=>{ if(o.o){ if(!o.v) for(const m of L[i].matchAll(new RegExp(re.source,re.flags+"g"))) if(m[0]) io.out(pre+(o.n?i+1+":":"")+m[0]+"\n"); } else io.out(pre+(o.n?i+1+":":"")+L[i]+"\n"); }); }
      return o.q&&hit?0:io.bad?2:hit?0:1; },
    sort:(a,io)=>{ const {o,r}=opt(a,"rnufb","tk"), fs=src(io,"sort",r,x=>`sort: cannot read: ${x}: No such file or directory`); if(io.bad) return 2; const L=fs.flatMap(f=>lines(f.text));
      let k1=0,k2=0,kf=""; if(o.k){ const m=o.k.match(/^(\d+)([a-z]*)(?:,(\d+)([a-z]*))?$/); if(!m||+m[1]===0) throw new Bad(`invalid number at field start: invalid count at start of '${o.k}'`,2); k1=+m[1]; k2=m[3]?+m[3]:0; kf=m[2]+(m[4]||""); }
      const t=o.t; if(t!==undefined&&[...t].length!==1) throw new Bad(`multi-character tab '${t}'`,2);
      const key=s=>{ if(!k1) return s; const f=t!==undefined?s.split(t):(s.match(/\s*\S+/g)||[]), sl=f.slice(k1-1,k2||undefined); return sl.join(t!==undefined?t:""); };
      const n=o.n||kf.includes("n"), rv=o.r||kf.includes("r"), fo=o.f||kf.includes("f"), nm=s=>{ const m=s.match(/^\s*(-?\d*\.?\d+)/); return m?+m[1]:0; };
      const cmp=(x,y)=>{ const a=key(x), b=key(y); return n?nm(a)-nm(b):fo?byCode(a.toUpperCase(),b.toUpperCase()):byCode(a,b); };
      if(k1) fs.forEach(f=>io.mark(f.name,{cols:seq((k2||k1)-k1+1,i=>k1-1+i)}));
      L.sort((x,y)=>{ const m=cmp(x,y); return m?(rv?-m:m):o.u?0:(rv?-1:1)*byCode(x,y); }); const out=o.u?L.filter((l,i)=>!i||cmp(l,L[i-1])!==0):L; if(out.length) io.out(out.join("\n")+"\n"); return 0; },
    uniq:(a,io)=>{ const {o,r}=opt(a,"cdui"), g=[]; src(io,"uniq",r.slice(0,1)).flatMap(f=>lines(f.text)).forEach(l=>g.length&&(o.i?g.at(-1)[0].toLowerCase()===l.toLowerCase():g.at(-1)[0]===l)?g.at(-1)[1]++:g.push([l,1]));
      g.filter(x=>(!o.d||x[1]>1)&&(!o.u||x[1]===1)).forEach(([l,n])=>io.out((o.c?String(n).padStart(7)+" ":"")+l+"\n")); return io.bad?1:0; },
    cut:(a,io)=>{ const {o,r}=opt(a,"s","dfc"); if(!o.f&&!o.c) throw new Bad("you must specify a list of bytes, characters, or fields"); const want=list(o.f||o.c), d=o.d??"\t"; if([...d].length!==1) throw new Bad("the delimiter must be a single character");
      src(io,"cut",r).forEach(f=>{ if(o.f) io.mark(f.name,{cols:want.map(x=>x-1)}); lines(f.text).forEach(l=>{ if(o.c){ io.out([...l].filter((_,i)=>want.includes(i+1)).join("")+"\n"); return; } if(!l.includes(d)){ if(!o.s) io.out(l+"\n"); return; } io.out(l.split(d).filter((_,i)=>want.includes(i+1)).join(d)+"\n"); }); }); return io.bad?1:0; },
    tr:(a,io)=>{ const {o,r}=opt(a,"ds"); if(!r.length) throw new Bad("missing operand"); const max=o.d&&!o.s?1:2; if(r.length>max) throw new Bad(`extra operand '${r[max]}'`); if(!o.d&&!o.s&&r.length<2) throw new Bad(`missing operand after '${r[0]}'`);
      if(io.in===null) throw new Bad("바꿀 글이 들어오지 않았어요. tr은 파일 이름을 받지 않아서 < 파일이나 | 로 넣어 줘요.");
      const A=set(r[0]), B=r[1]!==undefined&&!o.d?set(r[1]):[]; let t=[...io.in];
      if(o.d) t=t.filter(c=>!A.includes(c)); else if(B.length) t=t.map(c=>{ const i=A.lastIndexOf(c); return i<0?c:B[Math.min(i,B.length-1)]; });
      if(o.s){ const q=o.d?(r[1]!==undefined?set(r[1]):[]):B.length?B:A; t=t.filter((c,i)=>!(i&&c===t[i-1]&&q.includes(c))); } io.out(t.join("")); return 0; },
    sed:(a,io)=>{ const {o,r}=opt(a,"nEri","e"), sc=o.e??r.shift(); if(sc===undefined) throw new Bad("고칠 규칙을 적어 주세요. 예) sed 's/옛/새/' menu.txt"); const P=sedParse(sc,o.E||o.r);
      if(o.i){ if(!r.length) throw new Bad("no input files"); for(const p of r){ const t=get(p); if(t===undefined){ io.err(`sed: can't read ${p}: No such file or directory`); io.bad=1; continue; } io.read(p); const res=sedRun(P,lines(t),o.n); io.mark(p,{sel:res.hit}); fs.set(norm(p),res.text); io.wrote(p,"i"); } return io.bad?2:0; }
      const fs2=src(io,"sed",r,x=>`sed: can't read ${x}: No such file or directory`); for(const f of fs2){ const res=sedRun(P,lines(f.text),o.n); io.mark(f.name,{sel:res.hit}); io.out(res.text); } return io.bad?2:0; },
    paste:(a,io)=>{ const {o,r}=opt(a,"","d"); if(!r.length) r.push("-"); const D=[...(o.d??"\t").replace(/\\t/g,"\t")], F=[];
      for(const p of r){ if(p==="-"){ if(io.in===null) throw new Bad("붙일 파일 이름을 적어 주세요."); F.push(lines(io.in)); continue; } const t=get(p); if(t===undefined){ io.err(`paste: ${p}: No such file or directory`); return 1; } io.read(p); F.push(lines(t)); }
      const n=Math.max(0,...F.map(f=>f.length)); for(let i=0;i<n;i++) io.out(F.map(f=>f[i]??"").reduce((s,x,k)=>k?s+(D.length?D[(k-1)%D.length]:"")+x:x,"")+"\n"); return 0; },
    column:(a,io)=>{ const {o,r}=opt(a,"tn","s"), L=src(io,"column",r).flatMap(f=>lines(f.text)); if(!o.t){ if(L.length) io.out(L.join("\n")+"\n"); return io.bad?1:0; }
      const sp=o.s?new RegExp("["+o.s.replace(/[\]\\^-]/g,"\\$&")+"]"):null, R=L.map(l=>sp?l.split(sp):l.trim().split(/\s+/)), W=[]; R.forEach(w=>w.forEach((c,i)=>W[i]=Math.max(W[i]||0,wid(c))));
      R.forEach(w=>io.out(w.map((c,i)=>i<w.length-1?c+" ".repeat(W[i]-wid(c)+2):c).join("")+"\n")); return io.bad?1:0; },
    tee:(a,io)=>{ const {o,r}=opt(a,"a"); if(io.in===null) throw new Bad("받을 글이 없어요. tee는 파이프 가운데에 두어요. 예) sort a | tee b | wc -l"); for(const p of r){ if(!isNull(p)) fs.set(norm(p),(o.a?get(p)??"":"")+io.in); io.wrote(p,"tee"); } io.out(io.in); return 0; },
    awk:(a,io)=>{ const {o,r}=opt(a,"","Fv"), prog=r.shift(); if(prog===undefined) throw new Bad("쓰는 법: awk -F, '{print $1}' 파일",2); const FS=(o.F??" ").replace(/^\\t$/,"\t");
      awkRun(prog,FS,()=>src(io,"awk",r,x=>`awk: cannot open "${x}" (No such file or directory)`),io); return io.bad?2:0; }
  };
  // 한 줄을 낱말과 기호로
  function lex(s){ const T=[]; let w=null, g=false, q=false; const put=c=>{ w=(w??"")+c; }, flush=()=>{ if(w!==null) T.push({w,g}); w=null; g=false; q=false; };
    for(let i=0;i<s.length;i++){ const c=s[i];
      if(c==="'"){ const e=s.indexOf("'",i+1); if(e<0) throw new Bad("따옴표(')를 닫아 주세요."); put(s.slice(i+1,e)); q=true; i=e; }
      else if(c==='"'){ put(""); q=true; for(i++;s[i]!=='"';i++){ if(i>=s.length) throw new Bad('따옴표(")를 닫아 주세요.'); if(s[i]==="\\"&&/["\\$`]/.test(s[i+1])){ put(s[++i]); continue; } if(s[i]==="$"&&s[i+1]==="?"){ put(Q); i++; continue; } put(s[i]); } }
      else if(c==="\\"){ put(s[++i]??""); q=true; }
      else if(/\s/.test(c)) flush();
      else if(c==="#"&&w===null) break;
      else if(c==="$"&&s[i+1]==="?"){ put(Q); i++; }
      else if(c==="$"&&/[A-Za-z_]/.test(s[i+1]||"")){ const m=s.slice(i+1).match(/^\w+/)[0]; put({HOME,USER:"me",PWD:sh.cwd}[m]??""); i+=m.length; }
      else if(c==="&"&&s[i+1]===">"){ flush(); i++; if(s[i+1]===">"){ i++; T.push({op:"&>>"}); } else T.push({op:"&>"}); }
      else if(c==="&"&&s[i+1]!=="&") throw new Bad("&(뒤에서 돌리기)는 이 연습장에서 쓸 수 없어요.");
      else if("|&;<>".includes(c)){ let fd="1"; if(c===">"&&(w==="1"||w==="2")&&!q&&!g){ fd=w; w=null; } flush();
        if(c===">"){ if(s[i+1]===">"){ i++; T.push({op:fd+">>"}); } else if(s[i+1]==="&"&&/[12]/.test(s[i+2]||"")){ T.push({op:fd+">&"+s[i+2]}); i+=2; } else T.push({op:fd+">"}); }
        else if(c==="<") T.push({op:"<"}); else if(c===";") T.push({op:";"}); else if(s[i+1]===c){ T.push({op:c+c}); i++; } else T.push({op:"|"}); }
      else if((c==="*"||c==="?")&&true){ put(c==="*"?"\ue000":"\ue001"); g=true; }
      else put(c); }
    flush(); return T; }
  const plain=s=>s.replace(/\ue000/g,"*").replace(/\ue001/g,"?");
  const expand=t=>{ const w=t.w.split(Q).join(String(sh.code)); if(!t.g) return [w]; const re=new RegExp("^"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\ue000/g,".*").replace(/\ue001/g,".")+"$"); const m=[...fs.keys()].filter(k=>k[0]!=="."&&re.test(k)).sort(byCode); return m.length?m:[plain(w)]; };
  function parse(T){ const L=[]; let pipe=[], cmd={w:[],r:[]}, op=";";
    const endCmd=()=>{ if(!cmd.w.length&&!cmd.r.length) throw new Bad("기호 앞뒤에 명령어가 있어야 해요."); pipe.push(cmd); cmd={w:[],r:[]}; };
    for(let i=0;i<T.length;i++){ const t=T[i]; if(t.w!==undefined){ cmd.w.push(t); continue; }
      if(/[<>]/.test(t.op)){ if(/&\d$/.test(t.op)){ cmd.r.push([t.op]); continue; } const f=T[++i]; if(!f||f.w===undefined) throw new Bad(`${t.op} 뒤에 파일 이름을 적어 주세요.`); cmd.r.push([t.op,f]); }
      else if(t.op==="|") endCmd(); else { endCmd(); L.push([op,pipe]); pipe=[]; op=t.op; } }
    if(cmd.w.length||cmd.r.length){ endCmd(); L.push([op,pipe]); } else if(pipe.length||op!==";") throw new Bad("기호 뒤에 명령어를 더 적어 주세요."); return L; }
  function runPipe(p,o0){ let data=null; const stages=[];
    p.forEach((c,i)=>{ const fd={1:{t:i<p.length-1?"pipe":"tty"},2:{t:"tty"}}, st={argv:[],src:[],marks:{},n1:0,n2:0,o1:null,o2:null,tee:[],code:0}; let buf=""; stages.push(st);
      const write=(k,s)=>{ if(!s) return; const t=fd[k], n=lines(s).length; if(k===1) st.n1+=n; else st.n2+=n; if(t.t==="tty") o0.emit(k===1?"out":"err",s); else if(t.t==="pipe") buf+=s; else if(t.t==="file") fs.set(t.f,(fs.get(t.f)??"")+s); };
      let inText=i?data:null, name;
      try{ for(const [op,f] of c.r){ const fn=f?expand(f)[0]:null;
          if(op==="<"){ const t=get(fn); if(t===undefined) throw new Bad(`\0bash: ${fn}: No such file or directory`); inText=t; st.src.push(fn); continue; }
          if(op==="2>&1"){ fd[2]=fd[1]; continue; } if(op==="1>&2"){ fd[1]=fd[2]; continue; }
          const app=op.endsWith(">>"), tg=isNull(fn)?{t:"null",f:fn}:{t:"file",f:norm(fn)}; if(tg.t==="file"&&(!app||!fs.has(tg.f))) fs.set(tg.f,"");
          if(op[0]==="&"){ fd[1]=tg; fd[2]=tg; } else fd[op[0]==="2"?2:1]=tg; }
        const argv=c.w.flatMap(expand); st.argv=argv; name=argv[0];
        if(name!==undefined){ const io={in:inText,bad:0,tty:fd[1].t==="tty",out:s=>write(1,s),err:s=>write(2,s.endsWith("\n")?s:s+"\n"),read:f=>{ if(!st.src.includes(f)) st.src.push(f); },mark:(f,m)=>{ st.marks[f||"-"]={...st.marks[f||"-"],...m}; },wrote:(f,how)=>st.tee.push({f,how}),clear:()=>o0.clear()};
          if(Object.hasOwn(CMD,name)) st.code=CMD[name](argv.slice(1),io)||0; else { st.code=127; io.err(`bash: ${name}: command not found`); } } }
      catch(e){ if(!(e instanceof Bad)) throw e; st.code=e.code||1; const m=e.message; write(2,(m[0]==="\0"?m.slice(1):`${name}: ${m}`)+"\n"); }
      st.o1=fd[1]; st.o2=fd[2]; data=buf; });
    sh.code=stages.at(-1).code; return stages; }
  sh.run=line=>{ sh.hist.push(line); const L={line,runs:[],out:"",err:""}; sh.last=L; const log=[]; let buf="", kind=null, wiped=false;
    const flush=()=>{ if(buf) log.push({c:kind,t:buf.replace(/\n$/,"")}); buf=""; };
    const o0={emit:(k,s)=>{ if(kind!==k){ flush(); kind=k; } buf+=s; L[k]+=s; },clear:()=>{ wiped=true; log.length=0; buf=""; }};
    try{ for(const [op,p] of parse(lex(line))){ if(op==="&&"&&sh.code!==0||op==="||"&&sh.code===0){ L.runs.push({op,skip:1,stages:p.map(c=>({argv:c.w.map(t=>plain(t.w)),src:[],marks:{},n1:0,n2:0,o1:{t:"tty"},o2:{t:"tty"},tee:[],code:null}))}); continue; } L.runs.push({op,stages:runPipe(p,o0)}); } }
    catch(e){ if(!(e instanceof Bad)) throw e; sh.code=2; o0.emit("err",e.message.replace("\0","")+"\n"); }
    flush(); L.out=L.out.replace(/\n$/,""); L.err=L.err.replace(/\n$/,""); L.code=sh.code;
    const er=log.filter(l=>l.c==="err").at(-1), h=er&&HINT.find(([r])=>r.test(er.t)); if(h) log.push({c:"note",t:h[1]}); return {log,wiped}; };
  return sh;
}

/* ───────── 자료 (지어낸 달빛 빵집 기록) ───────── */
const MENU="크림빵 2500원\n소금빵 2000원\n단팥빵 1800원\n식빵 4000원\n바게트 3500원\n";
const ORDERS="크림빵\n소금빵\n크림빵\n단팥빵\n소금빵\n크림빵\n식빵\n단팥빵\n소금빵\n크림빵\n";
const SALES="12-01,크림빵,3,7500\n12-01,소금빵,5,10000\n12-02,단팥빵,2,3600\n12-02,크림빵,4,10000\n12-03,식빵,1,4000\n12-03,소금빵,10,20000\n12-04,바게트,2,7000\n12-04,크림빵,9,22500\n";
const HEAD=["날짜","빵","개수","값"], ROWS=lines(SALES).map(l=>l.split(",")), TOTAL=ROWS.reduce((a,r)=>a+ +r[3],0), CREAM=ROWS.filter(r=>r[1]==="크림빵").reduce((a,r)=>a+ +r[3],0);
const SMENU="크림빵 2500원\n소금빵 2000원\n단팥빵 1800원\n우유빵 2000원\n바게트 3500원\n";

/* ───────── 그림 ───────── */
const mw=(t,s=15)=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)<256?.62:1.12)*s,0);
const short=(t,n=12)=>{ let w=0, o=""; for(const c of t){ w+=c.charCodeAt(0)<256?.6:1; if(w>n) return o+"…"; o+=c; } return o; };
const FW=54, doc=(id,x,y,m="white")=>part("doc",id,x,y,{w:FW,d:22,h:66,m});
const box=(id,x,y,s,o={})=>part("terminal2Cmd",id,x,y,{text:s.argv[0]||"?",e:s.n2?1:0,...(s.code===null?{st:"off"}:{}),...o});
const screen=(id,x,y,t)=>part("monitor",id,x,y,{w:118,d:56,h:100,text:t,fs:wid(t)>7?14:19});
const shot=t=>{ const l=lines(t); return !l.length?"빈 화면":l.length===1&&wid(l[0])<=9?l[0]:l.length+"줄"; };
const tableP=(id,x,y,text,sel=[],name="")=>{ const R=lines(text).slice(0,9).map(l=>l.split(",")), nc=Math.max(1,...R.map(r=>r.length)); return part("terminal2Table",id,x,y,{w:Math.max(160,nc*70),d:(R.length+1)*24,h:8,head:name==="sales.csv"?HEAD:seq(nc,i=>i+1+"번"),rows:R,sel}); };
const colW=R=>Math.max(90,...R.slice(0,9).map(t=>mw(short(t.replace(/\t/g," "),24))+24));
const colRows=(pre,R,cx,hl=[],tone="")=>{ const T=R.slice(0,9).map(t=>short(t.replace(/\t/g," "),24)); if(R.length>9) T[8]=`… ${R.length-8}줄 더`; const w=colW(R), n=T.length;
  return {w,top:-(n-1)/2*38-15,B:T.map((t,j)=>({id:pre+j,x:cx-w/2,y:(j-(n-1)/2)*38-15,z:0,w,d:30,h:hl.includes(j)?16:7,top:t,ts:15,tone:"mono"+(hl.includes(j)?" sun":tone),delay:j*30}))}; };
const stepOf=S=>cur.steps[S.step]||{};
// 아직 아무것도 안 했을 때: 이번 단계의 파일
function desk(S){ const sh=S.sh, f=(stepOf(S).files||[...sh.fs.keys()]).filter(k=>sh.fs.has(k)).slice(0,4);
  if(f.length===1){ const t=sh.fs.get(f[0]); if(/\.csv$/.test(f[0])){ const b=tableP("src0",0,0,t,[],f[0]); return {B:[b],L:[under(b,f[0])]}; } const c=colRows("a",lines(t),0); return {B:c.B,L:[{id:"hl",x:0,y:c.top-64,z:0,dy:-6,text:f[0],tone:"mute"}]}; }
  const B=f.map((k,i)=>doc("f"+i,(i-(f.length-1)/2)*150,0)); return {B,L:B.map((b,i)=>(i%2?under:above)(b,f[i]))}; }
// 여러 명령이 이어진 관
function tube(S,sh=S.sh){ const R=sh.last?.runs.find(r=>!r.skip); if(!R) return desk(S); const st=R.stages, B=[], L=[], W=[], at={};
  const s0=st[0], srcs=s0.src.slice(0,2), tb=srcs.length===1&&/\.csv$/.test(srcs[0])&&!!sh.fs.get(srcs[0]), last=st.at(-1), o1=last.o1, cols=[];
  if(srcs.length) cols.push({k:"src",w:tb?Math.max(160,4*70):FW}); st.forEach((s,i)=>cols.push({k:"cmd",i,w:100})); cols.push({k:"dst",w:o1.t==="tty"?118:o1.t==="null"?80:FW});
  const GAP=st.length>2?70:92; let x=0; cols.forEach(c=>{ c.x=x+c.w/2; x+=c.w+GAP; }); const mid=(x-GAP)/2; cols.forEach(c=>c.x-=mid);
  for(const c of cols){
    if(c.k==="src"){ if(tb){ const b=tableP("src0",c.x,0,sh.fs.get(srcs[0]),s0.marks[srcs[0]]?.cols||[],srcs[0]); B.push(b); L.push(under(b,srcs[0])); at.src=[b]; } else at.src=srcs.map((f,j)=>{ const b=doc("src"+j,c.x,srcs.length>1?(j?80:-80):0); B.push(b); L.push((j?under:above)(b,f)); return b; }); }
    else if(c.k==="cmd"){ const s=st[c.i], b=box("c"+c.i,c.x,0,s); B.push(b); at[c.i]=b; const arg=s.argv.slice(1).join(" "); if(arg) L.push(under(b,short(arg,s.n2?4:st.length>2?9:10),{tone:""})); if(c.i<st.length-1&&!s.tee.length) L.push(above(b,s.n1+"줄",{tone:"sun"})); }
    else { let b; if(o1.t==="tty"){ b=screen("dst",c.x,0,shot(sh.last.out)); L.push(under(b,"화면")); } else if(o1.t==="null"){ b=part("terminal2Null","dst",c.x,0); L.push(under(b,"/dev/null")); } else { b=doc("dst",c.x,0,"sun"); L.push(under(b,o1.f,{tone:"sun"})); } at.dst=b; } }
  (at.src||[]).forEach(b=>W.push({...link(b,at[0]),flow:go2(1.6,"sun",2)}));
  st.forEach((s,i)=>W.push({...link(at[i],at[i+1]||at.dst),flow:s.n1&&s.o1.t!=="file"||s.n1&&i===st.length-1?go2(1.6,"sun",2):null}));
  let ey=0, escr=null;
  st.forEach((s,i)=>{ const b=at[i], cx=b.x+b.w/2, o2=s.o2, fl=s.n2?go2(1.4,"bad",1):null, down=b.y+b.d+9; if(!s.n2&&o2.t==="tty") return;
    if(o2.t==="pipe"){ if(at[i+1]) W.push({...link(b,at[i+1],{off:18}),flow:fl}); return; }
    if(o2===o1&&i===st.length-1||o2.t==="tty"&&o1.t==="tty"){ const y=150+ey*36, d=at.dst, tx=d.x+d.w/2; ey++; W.push({p:[[cx,down,2],[cx,y,2],[tx,y,2],[tx,d.y+d.d+9,2]],tone:"road",flow:fl}); if(s.n2) L.push({id:"el"+i,x:(cx+3*tx)/4,y,z:0,dy:12,text:`오류 ${s.n2}줄`,tone:"bad"}); return; }
    if(o2.t==="tty"){ if(!escr){ escr=screen("escr",at.dst.x+at.dst.w/2,200,shot(sh.last.err)); B.push(escr); L.push(under(escr,"화면",{dy:72})); } W.push({p:[[cx,down,2],[cx,200,2],[escr.x-9,200,2]],tone:"road",flow:fl}); L.push({id:"el"+i,x:cx,y:150,z:0,dy:-10,text:`오류 ${s.n2}줄`,tone:"bad"}); return; }
    const e=o2.t==="null"?part("terminal2Null","e"+i,cx,190):doc("e"+i,cx,190,"bad"); B.push(e); W.push({...link(b,e),flow:fl}); L.push(under(e,o2.t==="null"?"/dev/null":o2.f,{tone:"bad"})); });
  st.forEach((s,i)=>s.tee.slice(0,1).forEach(({f,how})=>{ const b=at[i], t=doc("t"+i,b.x+b.w/2,-160,how==="i"?"bad":"sun"); B.push(t); W.push({...link(b,t),flow:go2(1.6,how==="i"?"bad":"sun",1)}); L.push(above(t,how==="i"?f+" 원본을 고침":f,{tone:how==="i"?"bad":"sun"})); }));
  return {B,L,W}; }
// 명령 하나, 파일 하나: 왼쪽은 원본 줄, 오른쪽은 나온 줄
function rows(S){ const sh=S.sh, R=sh.last?.runs.find(r=>!r.skip); if(!R) return desk(S); const s=R.stages[0];
  if(R.stages.length>1||s.src.length!==1||s.n2||s.o1.t!=="tty"||s.tee.length) return tube(S);
  const name=s.src[0], text=sh.fs.get(name)??"", csv=/\.csv$/.test(name), inL=lines(text), outL=lines(sh.last.out), mk=s.marks[name]||{};
  if(inL.length>9||outL.length>9) return tube(S);
  const GX=96, wl=csv?Math.max(160,4*70):colW(inL), wr=outL.length?colW(outL):118, xl=-(wl/2+50+GX), xr=50+GX+wr/2, B=[], L=[], W=[];
  if(csv){ const b=tableP("src0",xl,0,text,mk.cols||[],name); B.push(b); L.push(under(b,name)); }
  else { const c=colRows("a",inL,xl,mk.sel||[]); B.push(...c.B); L.push({id:"hl",x:xl,y:c.top-64,z:0,dy:-6,text:name,tone:"mute"}); }
  const b=box("c0",0,0,s); B.push(b); const arg=s.argv.slice(1).join(" "); if(arg) L.push(under(b,short(arg,9),{tone:""}));
  if(outL.length){ const c=colRows("b",outL,xr,[]," sun"); B.push(...c.B); L.push({id:"hr",x:xr,y:c.top-64,z:0,dy:-6,text:`화면 · ${outL.length}줄`,tone:"sun"}); }
  else { const m=screen("dst",xr,0,"빈 화면"); B.push(m); L.push(under(m,"나온 줄 없음")); }
  W.push({p:[[xl+wl/2+8,0,2],[-59,0,2]],tone:"road",flow:go2(1.5,"sun",2)},{p:[[59,0,2],[xr-wr/2-8,0,2]],tone:"road",flow:outL.length?go2(1.5,"sun",2):null});
  return {B,L,W}; }
// ;, &&, ||로 이은 명령들
function chain(S){ const sh=S.sh, R=sh.last.runs.slice(0,3), n=R.length, B=[], L=[], W=[], X=i=>(i-(n-1)/2)*250-70;
  R.forEach((r,i)=>{ const s=r.stages[0], e=r.stages.at(-1), b=box("k"+i,X(i),0,s,{text:s.argv[0]+(r.stages.length>1?"…":"")}); B.push(b); const arg=s.argv.slice(1).join(" "); if(arg) L.push(under(b,short(arg,13),{tone:r.skip?"mute":""}));
    L.push(above(b,r.skip?"건너뜀":"끝 번호 "+e.code,{tone:r.skip?"mute":e.code?"bad":"ok"}));
    if(i){ const a=B[i-1]; W.push({...link(a,b),tone:r.skip?"cut":"road",flow:r.skip?null:go2(1.3,"green",1)}); L.push({id:"op"+i,x:(a.x+a.w/2+b.x+b.w/2)/2,y:0,z:30,dy:-30,text:r.op,tone:"sun"}); } });
  const m=screen("dst",X(n-1)+250,0,shot(sh.last.out)); B.push(m); L.push(under(m,"화면"));
  R.forEach((r,i)=>{ if(r.skip||!r.stages.at(-1).n1) return; const b=B[i]; if(i===n-1) W.push({...link(b,m),flow:go2(1.4,"sun",2)}); else { const cx=b.x+b.w/2, tx=m.x+m.w/2; W.push({p:[[cx,b.y-9,2],[cx,-120,2],[tx,-120,2],[tx,m.y-9,2]],tone:"road",flow:go2(1.4,"sun",1)}); } });
  return {B,L,W}; }
const auto=S=>{ const l=S.sh?.last; if(!l||!l.runs.length) return desk(S); return l.runs.length>1?chain(S):rows(S); };

/* ───────── 레슨 틀 ───────── */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:".term .log{max-height:44px}.term{padding:6px 10px;margin:0 0 6px;font-size:12px;line-height:1.45}.ctl{padding:7px 11px;margin:8px 0}.real{padding:7px 11px;margin-top:8px;font-size:13px;line-height:1.5}.ctl .lb{margin-bottom:4px}"}));
const LEG="연습용 가상 컴퓨터예요. 내 컴퓨터의 파일은 바뀌지 않아요.";
const out=S=>S.sh.last?.out??"", line=S=>S.sh.last?.line??"", fileOf=(S,f)=>S.sh.fs.get(f);
const run=(S,v)=>{ v=v.trim(); if(!v) return; const r=S.sh.run(v); S.log=r.wiped?[]:[...S.log,{c:"cmd",t:v,p:"~ $"},...r.log].slice(-60); if(!S.ok&&cur.steps[S.step].ok?.(S)) S.ok=true; };
const goalHud=S=>["목표",S.ok?"달성!":"도전 중",S.ok?1:0];
const job=o=>({k:"직접 해보기",scene:auto,...o,
  c:S=>`${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}</p>`}${term(S.log,"run","~ $")}${ctl(chips("눌러서 실행하기","run",o.chips))}${o.after?.(S)?`<p>${o.after(S)}</p>`:""}`,
  hud:S=>[["끝 번호",S.sh.last?String(S.sh.code):"–",0],...(o.more?o.more(S):[]),goalHud(S)]});
const lesson=({world,...o})=>{ const L={legend:LEG,real:"실제로는",...o,
  init:()=>({step:0,sh:null,log:[],ok:false,k:0,col:1,q:0}),
  enter:S=>{ const s=L.steps[S.step]; S.sh=mk((s.world||world)()); S.log=[]; S.ok=false; },
  acts:{run}, hud:S=>L.steps[S.step].hud(S)}; return L; };

/* ═════════ 찾아내고 이어 붙이기: 두 단계 더 ═════════ */
{ const K=KEEP["pipe"], n0=K.steps.length, e0=K.enter, W=()=>({"orders.txt":ORDERS,"drinks.txt":"Latte\nlatte\nMilk Tea\nLATTE\nAmericano\n"});
  more(K,{goals:[["빼고 고르기와 대소문자",0],["흐름을 둘로 나누는 tee",1]],steps:[
    job({n:"빼고 고르기",h:"들어 있지 않은 줄만 골라요",world:W,files:["orders.txt"],
      b:`<p><b>grep -v</b>는 거꾸로, 그 글자가 <b>없는</b> 줄만 남겨요. <b>-i</b>를 붙이면 Latte와 latte처럼 대문자와 소문자를 가리지 않아요.</p>`,
      goal:"크림빵이 아닌 주문이 몇 개인지 세요.",yes:"6개예요. 전체 10개에서 크림빵 4개를 뺀 수와 같아요.",chips:["grep -v 크림빵 orders.txt","grep -v 크림빵 orders.txt | wc -l","grep -i latte drinks.txt"],
      ok:S=>out(S).trim()==="6"&&/-\w*v/.test(line(S)),r:`-vc처럼 옵션을 붙여 쓸 수 있어요. -c를 붙이면 wc 없이 개수만 나와요.`}),
    job({n:"보면서 저장",h:"흐름을 둘로 나눠 파일에도 남겨요",world:W,files:["orders.txt"],
      b:`<p><b>tee</b>는 T자 관이에요. 받은 글을 파일에 적으면서 똑같은 글을 다음 명령에도 넘겨요. &gt;는 파일로만 보내서 뒤로 넘길 게 없어요.</p>`,
      goal:"빵별 개수를 counts.txt에 남기면서, 화면에는 많은 차례로 봐요.",yes:"counts.txt에는 가나다 차례의 개수가, 화면에는 순위가 나왔어요.",chips:["sort orders.txt | uniq -c | tee counts.txt | sort -rn","cat counts.txt"],
      ok:S=>lines(fileOf(S,"counts.txt")||"").length===4&&/^\s*4 크림빵/.test(out(S))&&/tee/.test(line(S)),more:S=>[["counts.txt",fileOf(S,"counts.txt")!==undefined?lines(fileOf(S,"counts.txt")).length+"줄":"없음",1]],
      r:`오래 걸리는 명령의 결과를 지켜보면서 기록도 남길 때 tee를 자주 써요.`})]});
  K.enter=S=>{ if(S.step<n0) return e0(S); S.sh=mk(K.steps[S.step].world()); S.log=[]; S.ok=false; }; }

/* ═════════ 세 갈래 물줄기 ═════════ */
const WS=()=>({"menu.txt":MENU,"orders.txt":ORDERS});
const PIPE3=["0번 입력","1번 출력","2번 오류"];
const STREAMS=lesson({id:"streams",title:"세 갈래 물줄기",sub:"명령에는 들어오는 관 하나와 나가는 관 두 개가 있어요. 물줄기를 원하는 곳으로 돌려 봐요.",world:WS,
  key:"stdin stdout stderr 표준 입력 표준 출력 표준 오류 리다이렉션 2> 2>&1 /dev/null $? 종료 코드 && ||",
  goals:[["입력·출력·오류 세 갈래",0],["오류만 따로 담기",1],["필요 없는 글 버리기",2],["출력과 오류를 한 파일에",3],["파일을 입력으로 넣기",4],["끝 번호 읽기",5],["성공과 실패로 갈라 가기",6]],
  steps:[
    {n:"세 갈래",k:"개념",h:"명령마다 관이 세 개 달려 있어요",
     b:`<p>명령을 물을 거르는 기계라고 생각해요. 글은 <b>표준 입력</b>(0번)으로 들어오고, 결과는 <b>표준 출력</b>(1번), 문제는 <b>표준 오류</b>(2번)로 나가요.</p>`,
     c:S=>ctl(picks("어느 관을 볼까요?","k",PIPE3,S.k))+`<p>${["cat menu.txt nope.txt에서 cat은 0번 쪽으로 파일 내용을 받아요. 키보드로 친 글도 이 관으로 들어와요.","읽은 메뉴는 1번으로 나가 화면에 보여요.","nope.txt는 없어서, 그 사실을 2번으로 따로 알려요. 평소에는 2번도 화면으로 가요."][S.k]}</p>`,
     r:`0·1·2는 프로그램이 켜질 때부터 열려 있는 통로의 번호예요. 따로 정하지 않으면 1번과 2번 모두 화면으로 가요.`,
     hud:S=>[["보는 관",PIPE3[S.k],1]],
     scene:S=>{ const k=S.k, d=doc("src0",-290,0), c=box("c0",-40,0,{argv:["cat"],n2:1}), m=screen("dst",230,0,"6줄"); return {B:[d,c,m],
       W:[{...link(d,c),tone:k===0?"acc":"road",flow:go2(1.6,"sun",2)},{...link(c,m),tone:k===1?"acc":"road",flow:go2(1.6,"sun",2)},{p:[[-40,46,2],[-40,150,2],[230,150,2],[230,37,2]],tone:k===2?"bad":"road",flow:go2(1.6,"bad",1)}],
       L:[under(d,"menu.txt"),under(c,"두 파일",{tone:""}),under(m,"화면"),{id:"l0",x:-118,y:0,z:0,dy:-52,text:PIPE3[0],tone:k===0?"sun":"mute"},{id:"l1",x:95,y:0,z:0,dy:-30,text:PIPE3[1],tone:k===1?"sun":"mute"},{id:"l2",x:95,y:150,z:0,dy:-18,text:PIPE3[2],tone:k===2?"bad":"mute"}]}; }},
    job({n:"오류만 담기",h:"오류는 다른 관으로 나와요",
      b:`<p><b>&gt;</b>는 <b>1&gt;</b>의 줄임말이라 1번만 옮겨요. 오류는 <b>2&gt;</b>로 담아요.</p>`,
      goal:"오류만 err.txt에 담아요.",yes:"메뉴는 화면에, 오류는 err.txt로 갔어요.",chips:["cat menu.txt nope.txt","cat menu.txt nope.txt > out.txt","cat menu.txt nope.txt 2> err.txt","cat err.txt"],
      ok:S=>/No such file/.test(fileOf(S,"err.txt")||"")&&/크림빵/.test(out(S))&&!S.sh.last.err,
      after:S=>/>\s*out\.txt/.test(line(S))&&!/2>/.test(line(S))?"오류는 여전히 화면에 나왔어요.":"",
      r:`오류 파일을 따로 두면 문제를 찾기 쉬워요.`}),
    job({n:"버리기",h:"보기 싫은 글은 버려요",
      b:`<p><b>/dev/null</b>은 무엇을 넣어도 사라지는 특별한 파일이에요. 아는 오류가 화면을 가리면 2번을 여기로 보내요.</p>`,
      goal:"없는 파일 오류는 버리고 메뉴만 봐요.",yes:"오류 두 줄이 사라졌어요. 그래도 끝 번호는 1이라 무언가 실패한 건 알 수 있어요.",chips:["cat menu.txt memo.txt note.txt","cat menu.txt memo.txt note.txt 2> /dev/null"],
      ok:S=>/2>\s*\/dev\/null/.test(line(S))&&/크림빵/.test(out(S))&&!S.sh.last.err,
      r:`오류를 버리면 진짜 문제도 함께 못 봐요. 무슨 오류인지 한 번 읽어 본 뒤에 버려요.`}),
    job({n:"한 파일에",h:"출력과 오류를 한곳에 모아요",
      b:`<p><b>2&gt;&amp;1</b>은 ‘2번도 1번이 가는 곳으로’예요. 1번을 먼저 돌려놓고 써요.</p>`,
      goal:"출력과 오류를 모두 all.txt에 담아요.",yes:"all.txt 하나에 메뉴와 오류가 나온 차례대로 담겼어요.",chips:["cat menu.txt nope.txt 2>&1 > all.txt","cat menu.txt nope.txt > all.txt 2>&1","cat all.txt"],
      ok:S=>/크림빵/.test(fileOf(S,"all.txt")||"")&&/No such/.test(fileOf(S,"all.txt")||""),
      after:S=>/2>&1\s*>/.test(line(S))?"차례가 거꾸로면 2번은 그때의 1번, 곧 화면으로 가요.":"",
      more:S=>[["all.txt",fileOf(S,"all.txt")!==undefined?lines(fileOf(S,"all.txt")).length+"줄":"없음",1]],
      r:`bash에서는 &amp;&gt; all.txt처럼 줄여 쓸 수도 있어요.`}),
    job({n:"넣어 주기",h:"파일을 입력 관에 부어요",files:["orders.txt"],
      b:`<p><b>&lt;</b>는 파일을 0번 관에 부어 줘요. 명령은 파일 이름을 모른 채, 흘러 들어온 글만 받아요.</p>`,
      goal:"파일 이름 없이 주문 수만 나오게 세요.",yes:"10만 나왔어요. wc가 파일 이름을 몰라서 숫자만 적었어요.",chips:["wc -l orders.txt","wc -l < orders.txt","sort < orders.txt"],
      ok:S=>out(S)==="10"&&/</.test(line(S)),
      r:`tr처럼 파일 이름을 받지 않는 명령에는 꼭 &lt;나 |로 글을 넣어 줘야 해요.`}),
    job({n:"끝 번호",h:"성공했는지 번호로 알려 줘요",files:["orders.txt"],
      b:`<p>명령은 끝날 때 <b>끝 번호</b>를 남겨요. 0이면 성공, 아니면 실패예요. <b>echo $?</b>로 봐요.</p>`,
      goal:"찾는 빵이 없을 때 grep이 남기는 번호를 알아내요.",yes:"1이에요. grep은 찾으면 0, 못 찾으면 1을 남겨요.",chips:["grep 크림빵 orders.txt > /dev/null; echo $?","grep 바게트 orders.txt; echo $?","cat nope.txt; echo $?"],
      ok:S=>{ const R=S.sh.last.runs; return R.length>1&&R[0].stages[0].argv[0]==="grep"&&R[0].stages.at(-1).code===1&&/(^|\n)1$/.test(out(S)); },
      r:`오류가 나면 grep은 2를, 없는 명령은 127을 남겨요.`}),
    job({n:"갈림길",h:"끝 번호를 보고 길을 골라요",files:["orders.txt"],
      b:`<p><b>&amp;&amp;</b>는 앞이 성공(0)일 때만, <b>||</b>는 실패일 때만 뒤를 해요.</p>`,
      goal:"바게트가 없으면 ‘없어요’를 내요.",yes:"1이라 &&는 건너뛰고 ||가 했어요.",chips:["grep -q 크림빵 orders.txt && echo 있어요","grep -q 바게트 orders.txt && echo 있어요","grep -q 바게트 orders.txt && echo 있어요 || echo 없어요"],
      ok:S=>/없어요/.test(out(S))&&/\|\|/.test(line(S))&&/바게트/.test(line(S)),
      r:`-q는 끝 번호만 남겨요.`})
  ]});

/* ═════════ 글자 무늬로 찾기 ═════════ */
const WR=()=>({"memo.txt":"주문: 크림빵 3개\n크림빵 반죽 시작\n내일 주문\n소금빵 주문\n주문 취소: 단팥빵\n","words.txt":"빵\n밤빵\n크림빵\n팥빵\n소금빵\n빵빵\n우유\n","stock.txt":"크림빵 3개\n소금빵 없음\n단팥빵 12개\n식빵 품절\n바게트 7개\n",
  "reviews.txt":"맛있어요\n맛있어요!\n맛있어요!!!\n또 올게요\n최고!\n","orders.txt":ORDERS,"log.txt":"12:01 주문 KR-2041 크림빵\n12:05 전화 문의\n12:09 주문 KR-317 소금빵\n12:14 주문 KR-5520 식빵\n12:20 쿠폰 kr-1111\n12:31 주문 KR-7788 바게트\n"});
const REGEX=lesson({id:"regex",title:"글자 무늬로 찾기",sub:"글자 그대로가 아니라 ‘이런 모양’을 찾는 법을 배워요.",world:WR,
  key:"정규식 정규 표현식 regex grep -E ^ $ 점 대괄호 별표 더하기 또는 -o",
  goals:[["줄의 처음과 끝",0],["아무 한 글자",1],["숫자 칸 [0-9]",2],["되풀이 *와 +",3],["둘 중 하나 |",4],["무늬 직접 짜기",5],["셸의 *와 정규식의 *",6]],
  steps:[
    job({n:"처음과 끝",h:"줄의 맨 앞과 맨 끝을 붙잡아요",files:["memo.txt"],
      b:`<p>글자 모양을 적은 무늬를 <b>정규식</b>이라고 해요. 무늬에서 <b>^</b>는 줄의 맨 앞, <b>$</b>는 줄의 맨 끝을 뜻해요.</p>`,
      goal:"‘주문’으로 끝나는 줄만 골라요.",yes:"‘내일 주문’과 ‘소금빵 주문’, 두 줄이에요.",chips:["grep 주문 memo.txt","grep '^주문' memo.txt","grep '주문$' memo.txt"],
      ok:S=>out(S)==="내일 주문\n소금빵 주문",more:S=>[["고른 줄",lines(out(S)).length+"줄",1]],
      r:`무늬에 $나 *가 들어가면 셸이 먼저 건드리지 않게 작은따옴표로 감싸요.`}),
    job({n:"아무 글자",h:"점은 아무 글자 하나예요",files:["words.txt"],
      b:`<p>점(<b>.</b>)은 아무 글자 하나와 맞아요. 그래서 <b>^.빵$</b>는 ‘아무 글자 하나 + 빵’으로 된 두 글자짜리 줄이에요.</p>`,
      goal:"두 글자짜리 ‘○빵’만 골라요.",yes:"밤빵, 팥빵, 빵빵. 크림빵은 세 글자라 빠졌어요.",chips:["grep '.빵' words.txt","grep '^.빵$' words.txt","grep '^..빵$' words.txt"],
      ok:S=>out(S)==="밤빵\n팥빵\n빵빵",more:S=>[["고른 줄",lines(out(S)).length+"줄",1]],
      after:S=>/'\.빵'/.test(line(S))?"‘빵’만 있는 줄은 빠졌어요.":"",
      r:`진짜 점은 \\.로 써요.`}),
    job({n:"숫자 칸",h:"대괄호는 이 중 한 글자예요",files:["stock.txt"],
      b:`<p>대괄호는 <b>‘이 중 한 글자’</b>예요. [0-9]는 숫자 하나, [밤팥]은 둘 중 하나예요. 두 개를 이어 쓰면 숫자가 두 개 이어진 곳이에요.</p>`,
      goal:"개수가 두 자리 수인 줄만 골라요.",yes:"단팥빵 12개 한 줄이에요.",chips:["grep '[0-9]' stock.txt","grep '[0-9][0-9]' stock.txt","grep -c '[0-9]' stock.txt"],
      ok:S=>out(S)==="단팥빵 12개",more:S=>[["고른 줄",lines(out(S)).length+"줄",1]],
      r:`[^0-9]처럼 대괄호 안 맨 앞에 ^를 쓰면 ‘숫자가 아닌 글자 하나’가 돼요.`}),
    job({n:"되풀이",h:"같은 글자가 여러 번 나와도",files:["reviews.txt"],
      b:`<p><b>*</b>는 앞 글자 0번 이상, <b>+</b>는 1번 이상이에요. +를 쓰려면 <b>grep -E</b>를 켜요.</p>`,
      goal:"‘요’ 뒤에 느낌표가 하나 이상 붙은 줄만 골라요.",yes:"느낌표 붙은 두 줄만 남았어요.",chips:["grep '요!*' reviews.txt","grep '요!+' reviews.txt","grep -E '요!+' reviews.txt"],
      ok:S=>out(S)==="맛있어요!\n맛있어요!!!",more:S=>[["고른 줄",lines(out(S)).length+"줄",1]],
      after:S=>/'요!\*'/.test(line(S))?"!*는 0개도 돼서 ‘요’ 줄이 모두 걸렸어요.":/grep '요!\+'/.test(line(S))?"-E가 없어 +를 보통 글자로 봤어요.":"",
      r:`-E 없이 쓰면 +는 그냥 더하기 글자예요.`}),
    job({n:"둘 중 하나",h:"이것 또는 저것",files:["orders.txt"],
      b:`<p><b>|</b>는 ‘또는’이에요. <b>'크림빵|소금빵'</b>은 둘 중 하나라도 든 줄과 맞아요. 꼭 따옴표로 감싸요.</p>`,
      goal:"크림빵과 소금빵 주문을 세요.",yes:"크림빵 4개와 소금빵 3개, 모두 7개예요.",chips:["grep -E '크림빵|소금빵' orders.txt","grep -E '크림빵|소금빵' orders.txt | wc -l","grep -E 크림빵|소금빵 orders.txt"],
      ok:S=>out(S).trim()==="7",
      r:`따옴표가 없으면 셸이 |를 파이프로 읽어서, 소금빵을 명령어로 실행하려고 해요.`}),
    job({n:"무늬 짜기",h:"주문 번호 모양을 무늬로 적어요",files:["log.txt"],
      b:`<p>주문 번호는 <b>KR-</b> 뒤에 숫자가 딱 4개예요. <b>{4}</b>는 앞 글자를 딱 4번, <b>-o</b>는 줄 전체 대신 맞은 부분만 꺼내요.</p>`,
      goal:"주문 번호(KR-와 숫자 4개)만 뽑아요.",yes:"KR-2041, KR-5520, KR-7788. 숫자가 3개인 KR-317과 소문자 kr은 빠졌어요.",chips:["grep KR log.txt","grep -o 'KR-[0-9]*' log.txt","grep -oE 'KR-[0-9]{4}' log.txt"],
      ok:S=>out(S)==="KR-2041\nKR-5520\nKR-7788",more:S=>[["뽑은 것",lines(out(S)).length+"개",1]],
      r:`무늬는 처음부터 완벽하게 짜기 어려워요. 넓게 찾아본 뒤 조금씩 좁혀 가요.`}),
    job({n:"두 가지 *",h:"셸의 별표와 정규식의 별표",world:()=>({"bread.txt":"식빵\n","memo.txt":"내일 주문\n","menu.txt":MENU,"milk.csv":"우유,2\n","orders.txt":ORDERS}),files:["bread.txt","memo.txt","menu.txt","milk.csv"],
      b:`<p>셸의 <b>*</b>는 파일 이름에서 ‘아무 글자 여러 개’예요. 정규식의 *는 ‘앞 글자 0번 이상’이라, 아무 글자 여러 개는 <b>.*</b>로 써요.</p>`,
      goal:"grep으로 m으로 시작하는 이름만 골라요.",yes:"^m은 ‘맨 앞이 m’이에요. 셸의 m*와 같은 결과예요.",chips:["ls m*","ls | grep 'm*'","ls | grep '^m'"],
      ok:S=>{ const R=S.sh.last.runs[0]; return R?.stages.at(-1).argv[0]==="grep"&&out(S)==="memo.txt\nmenu.txt\nmilk.csv"; },
      after:S=>/grep 'm\*'/.test(line(S))?"m*는 ‘m이 0개 이상’이라 모든 줄과 맞았어요.":"",
      r:`ls m*는 셸이 먼저 이름을 펼쳐서 ls에 넘겨요. grep의 무늬는 따옴표로 감싸야 셸이 펼치지 않아요.`})
  ]});

/* ═════════ 칸으로 나눈 표 ═════════ */
const WC=()=>({"sales.csv":SALES,"names.txt":"크림빵\n소금빵\n단팥빵\n식빵\n바게트\n","prices.txt":"2500\n2000\n1800\n4000\n3500\n"});
const QS=[["크림빵 개수 합","grep 크림빵 sales.csv | awk -F, '{s+=$3} END {print s}'"],["12월 3일 매출","grep '^12-03' sales.csv | awk -F, '{s+=$4} END {print s}'"],["주문이 가장 많은 빵","cut -d, -f2 sales.csv | sort | uniq -c | sort -rn | head -n 1"]];
const ask=memo(q=>{ const sh=mk(WC()); sh.run(QS[q][1]); return sh; });
const COLUMNS=lesson({id:"columns",title:"칸으로 나눈 표",sub:"쉼표로 칸을 나눈 주문표를 자르고, 세우고, 더해 봐요.",world:WC,legend:"주문표는 지어낸 자료예요. 합계는 연습용 셸이 직접 계산했어요.",
  key:"CSV 쉼표 cut sort -t -k -n paste awk column 합계 구분자 SQL",
  goals:[["쉼표로 나눈 표 읽기",0],["칸 잘라 내기",1],["칸을 골라 줄 세우기",2],["글자 순서와 숫자 순서",3],["두 파일 나란히 붙이기",4],["칸 합계 내기",5],["줄 맞춰 보기",6],["더 깊은 질문은 SQL로",7]],
  steps:[
    {n:"쉼표 표",k:"개념",h:"쉼표가 칸을 나눠요",
     b:`<p>한 줄이 주문 하나, 쉼표가 칸을 나눠요. 이런 파일을 <b>CSV</b>라고 해요. 칸은 왼쪽부터 1번 날짜, 2번 빵, 3번 개수, 4번 값이에요.</p>`,
     c:S=>ctl(picks("몇 번 칸을 볼까요?","col",["1번","2번","3번","4번"],S.col))+`<p>${S.col+1}번 칸은 ${["날짜","빵 이름","개수","값(원)"][S.col]}이에요. 첫 줄의 이 칸: <b>${ROWS[0][S.col]}</b>. 셸 명령은 이 번호로 칸을 불러요.</p>`,
     r:`첫 줄에 칸 이름을 적은 CSV도 많아요. 그때는 tail -n +2로 첫 줄을 빼고 다뤄요.`,
     hud:S=>[["줄 수",ROWS.length+"줄",0],["칸 수","4칸",0],["고른 칸",HEAD[S.col],1]],
     scene:S=>{ const b=tableP("src0",0,0,SALES,[S.col],"sales.csv"), cw=b.w/4; return {B:[b],L:[under(b,"sales.csv"),{id:"cl",x:b.x+cw*(S.col+.5),y:b.y,z:8,dy:-22,text:`${S.col+1}번 칸 · ${HEAD[S.col]}`,tone:"sun"}]}; }},
    job({n:"칸 자르기",h:"원하는 칸만 잘라 내요",files:["sales.csv"],
      b:`<p><b>cut -d, -f2</b>는 쉼표(-d)로 나눈 칸 가운데 2번째(-f)만 남겨요. -f2,3처럼 여러 칸도 골라요.</p>`,
      goal:"빵 이름과 개수, 두 칸만 잘라 내요.",yes:"‘크림빵,3’처럼 두 칸만 남았어요.",chips:["cut -d, -f2 sales.csv","cut -d, -f2,3 sales.csv","cut -d, -f2 sales.csv | sort | uniq -c"],
      ok:S=>lines(out(S))[0]==="크림빵,3"&&lines(out(S)).length===8,
      r:`칸 안에 쉼표가 든 CSV(따옴표로 감싼 칸)는 cut이 잘못 자를 수 있어요. 그럴 땐 CSV를 아는 도구를 써요.`}),
    job({n:"칸으로 세우기",h:"고른 칸을 기준으로 줄 세워요",files:["sales.csv"],
      b:`<p><b>sort -t,</b>는 쉼표로 칸을 나누고, <b>-k2</b>는 2번 칸부터 견줘서 줄을 세워요. -t를 빼면 띄어쓰기로 칸을 나눠요.</p>`,
      goal:"빵 이름 가나다 차례로 줄 세워요.",yes:"단팥빵, 바게트, 소금빵… 가나다 차례가 됐어요.",chips:["sort sales.csv","sort -k2 sales.csv","sort -t, -k2 sales.csv"],
      ok:S=>/-t,/.test(line(S))&&/-k2/.test(line(S))&&lines(out(S))[0]==="12-02,단팥빵,2,3600",
      after:S=>/^sort -k2 /.test(line(S))?"띄어쓰기가 없어서 줄 전체가 한 칸이에요. 2번 칸이 비어서 날짜 차례 그대로예요.":"",
      r:`-k2는 2번 칸부터 줄 끝까지를 봐요. 딱 2번 칸만 보려면 -k2,2라고 써요.`}),
    job({n:"10과 9",h:"글자 차례와 숫자 차례는 달라요",files:["sales.csv"],
      b:`<p>글자 차례로 견주면 맨 앞 글자부터 봐서 <b>10</b>이 2보다 앞에 와요. 숫자 크기로 견주려면 <b>-n</b>을 붙여요. -r은 거꾸로예요.</p>`,
      goal:"개수가 많은 주문부터 줄 세워요.",yes:"10개짜리 소금빵이 맨 위예요. -n이 없으면 9가 맨 위에 와요.",chips:["sort -t, -k3 sales.csv","sort -t, -k3 -r sales.csv","sort -t, -k3 -nr sales.csv"],
      ok:S=>lines(out(S))[0]==="12-03,소금빵,10,20000"&&/-\w*n/.test(line(S)),more:S=>[["맨 위 개수",S.sh.last?(lines(out(S))[0]||"").split(",")[2]??"–":"–",1]],
      r:`숫자 칸을 세울 때 -n을 빼먹는 실수가 아주 흔해요. 결과의 맨 위와 맨 아래를 꼭 확인해요.`}),
    job({n:"나란히",h:"두 파일을 옆으로 붙여요",files:["names.txt","prices.txt"],
      b:`<p><b>paste</b>는 두 파일을 한 줄씩 나란히 붙여요. 지퍼를 올리듯 첫 줄끼리, 둘째 줄끼리 이어요. -d,로 사이에 쉼표를 넣어요.</p>`,
      goal:"빵 이름과 값을 쉼표로 이어 price.csv에 담아요.",yes:"price.csv에 5줄이 생겼어요.",chips:["paste names.txt prices.txt","paste -d, names.txt prices.txt","paste -d, names.txt prices.txt > price.csv"],
      ok:S=>fileOf(S,"price.csv")==="크림빵,2500\n소금빵,2000\n단팥빵,1800\n식빵,4000\n바게트,3500\n",more:S=>[["price.csv",fileOf(S,"price.csv")!==undefined?lines(fileOf(S,"price.csv")).length+"줄":"없음",1]],
      r:`두 파일의 줄 수와 차례가 맞아야 해요. 한 줄만 밀려도 모든 값이 엉뚱한 빵에 붙어요.`}),
    job({n:"합계",h:"칸의 값을 모두 더해요",files:["sales.csv"],
      b:`<p><b>awk</b>는 줄마다 칸을 $1, $2…로 나눠 주는 계산기예요. <b>{s+=$4}</b>로 4번 칸을 더하고 끝(END)에 보여 줘요.</p>`,
      goal:"나흘 매출을 모두 더해요.",yes:`모두 ${num(TOTAL)}원이에요.`,chips:["awk -F, '{print $4}' sales.csv","awk -F, '{s+=$4} END {print s}' sales.csv","awk -F, '$2==\"크림빵\"{s+=$4}END{print s}' sales.csv"],
      ok:S=>out(S)===String(TOTAL),more:S=>[["나온 값",S.sh.last&&lines(out(S)).length===1?out(S):"–",1]],
      r:`조건을 달면 크림빵만 ${num(CREAM)}원이에요.`}),
    job({n:"줄 맞추기",h:"사람이 읽기 좋게 칸을 맞춰요",files:["sales.csv"],
      b:`<p><b>column -t</b>는 칸마다 폭을 맞춰 표처럼 보여 줘요. <b>-s,</b>는 쉼표가 칸을 나눈다는 뜻이에요.</p>`,
      goal:"값이 큰 차례로 세운 표를 칸 맞춰 봐요.",yes:"맨 위가 22500원인 표가 칸이 맞춰져 나왔어요.",chips:["column -t -s, sales.csv","sort -t, -k4 -nr sales.csv | column -t -s,"],
      ok:S=>{ const R=S.sh.last.runs[0]; return R?.stages.length===2&&R.stages[1].argv[0]==="column"&&/^12-04\s+크림빵\s+9\s+22500$/.test(lines(out(S))[0]||""); },
      r:`칸을 맞춘 결과는 쉼표가 사라져서 다른 명령에 넘기기 불편해요. 눈으로 볼 때만 써요.`}),
    {n:"더 깊이",k:"개념",h:"표가 커지면 데이터베이스로",
     b:`<p>셸 도구는 작은 표를 빨리 훑을 때 좋아요. 표가 여러 개이고 서로 이어 봐야 하면, 데이터베이스에 넣고 <b>SQL</b>로 물어요.</p>`,
     c:S=>{ const sh=ask(S.q); return ctl(picks("셸로 물어볼까요?","q",QS.map(q=>q[0]),S.q))+`<div class="term"><div class="log"><div class="cmd"><i>~ $</i> ${esc(QS[S.q][1])}</div><div>${esc(sh.last.out)}</div></div></div>`; },
     r:`여러 표를 이어 묻거나 아주 큰 표를 다루는 법은 sql 앱에서 이어서 배워요.`,
     hud:S=>[["답",ask(S.q).last.out.trim(),1]],
     scene:S=>tube(S,ask(S.q))}
  ]});

/* ═════════ 바꾸고 고치기 ═════════ */
const WT=()=>({"sign.txt":"moon bakery\nopen 8am - 8pm\n","price.txt":"크림빵 2,500원\n소금빵 2,000원\n식빵 4,000원\n","menu.txt":SMENU,"today.txt":"크림빵 소금빵 크림빵 식빵 크림빵\n"});
const SEDTR=lesson({id:"replace",title:"바꾸고 고치기",sub:"흐르는 글의 글자와 낱말을 바꿔요. 원본은 지키면서요.",world:WT,
  key:"tr sed s/// g 바꾸기 치환 -i 대문자 소문자 지우기",
  goals:[["글자 하나씩 바꾸기",0],["글자 지우기",1],["낱말 바꾸기",2],["한 줄의 것을 모두",3],["정한 줄에서만",4],["원본을 지키는 습관",5],["무늬로 바꾸기",6]],
  steps:[
    job({n:"한 글자씩",h:"글자를 짝지어 바꿔요",files:["sign.txt"],
      b:`<p><b>tr</b>은 글자 짝꿍표 같아요. <b>tr a-z A-Z</b>는 a는 A로, b는 B로… 첫째 묶음의 글자를 둘째 묶음의 같은 자리 글자로 바꿔요.</p>`,
      goal:"간판 글자를 모두 대문자로 바꿔요.",yes:"MOON BAKERY로 바뀌었어요. tr은 파일 이름을 받지 않아서 &lt;나 |로 넣어 줘요.",chips:["tr a-z A-Z sign.txt","tr a-z A-Z < sign.txt","cat sign.txt | tr a-z A-Z"],
      ok:S=>out(S)==="MOON BAKERY\nOPEN 8AM - 8PM",
      r:`tr은 영어, 숫자, 기호처럼 한 바이트짜리 글자에 맞춰 만들어졌어요. 한글을 바꿀 때는 sed를 써요.`}),
    job({n:"지우기",h:"필요 없는 글자를 지워요",files:["price.txt"],
      b:`<p><b>tr -d</b>는 적은 글자를 모두 지워요. 값 속 쉼표처럼 계산을 방해하는 글자를 없앨 때 좋아요.</p>`,
      goal:"값에서 쉼표를 지워요.",yes:"2,500이 2500이 됐어요. 이제 숫자로 더할 수 있어요.",chips:["cat price.txt","tr -d , < price.txt","tr -d ',0' < price.txt"],
      ok:S=>out(S)==="크림빵 2500원\n소금빵 2000원\n식빵 4000원",
      after:S=>/',0'/.test(line(S))?"-d는 글자 하나하나를 지워요. ‘,0’은 쉼표와 0을 모두 지워서 값이 망가졌어요.":"",
      r:`tr은 글자 하나 단위로 다뤄요. ‘원’ 같은 낱말을 지우거나 바꾸려면 다음에 배우는 sed가 알맞아요.`}),
    job({n:"낱말 바꾸기",h:"흐르는 글 속 낱말을 바꿔요",files:["menu.txt"],
      b:`<p><b>sed</b>는 흘러가는 글을 고치는 편집기예요. <b>s/옛/새/</b>는 줄마다 처음 나온 ‘옛’을 ‘새’로 바꿔요. 파일은 그대로예요.</p>`,
      goal:"소금빵을 ‘버터 소금빵’으로 바꿔 보여 줘요.",yes:"화면에는 버터 소금빵이 나왔지만, menu.txt는 그대로예요.",chips:["sed 's/소금빵/버터 소금빵/' menu.txt","cat menu.txt"],
      ok:S=>/버터 소금빵 2000원/.test(out(S)),
      r:`s 뒤의 / 대신 다른 글자를 써도 돼요. /가 든 주소를 바꿀 때는 s|옛|새|처럼 써요.`}),
    job({n:"모두 바꾸기",h:"한 줄에 여러 개 있으면요?",files:["today.txt"],
      b:`<p>s///는 한 줄에서 <b>처음 하나만</b> 바꿔요. 끝에 <b>g</b>를 붙이면 그 줄에 있는 것을 모두 바꿔요.</p>`,
      goal:"오늘 주문 줄의 크림빵을 모두 슈크림빵으로 바꿔요.",yes:"크림빵 세 개가 모두 슈크림빵이 됐어요.",chips:["cat today.txt","sed 's/크림빵/슈크림빵/' today.txt","sed 's/크림빵/슈크림빵/g' today.txt"],
      ok:S=>out(S)==="슈크림빵 소금빵 슈크림빵 식빵 슈크림빵",more:S=>[["바뀐 크림빵",(out(S).match(/슈크림빵/g)||[]).length+"개",1]],
      r:`g는 한 줄 안에서의 이야기예요. 줄이 여러 개면 g가 없어도 줄마다 하나씩은 바뀌어요.`}),
    job({n:"정한 줄만",h:"줄 번호로 바꿀 곳을 정해요",files:["menu.txt"],
      b:`<p>s 앞에 줄 번호를 적으면 그 줄에서만 바꿔요. <b>2s/2000/2200/</b>은 2번째 줄의 2000만 2200으로 바꿔요.</p>`,
      goal:"소금빵(2번째 줄) 값만 2200원으로 올려요.",yes:"우유빵은 2000원 그대로, 소금빵만 2200원이 됐어요.",chips:["sed 's/2000/2200/' menu.txt","sed '2s/2000/2200/' menu.txt","sed -n '2p' menu.txt"],
      ok:S=>/소금빵 2200원/.test(out(S))&&/우유빵 2000원/.test(out(S)),
      after:S=>/^sed 's\/2000/.test(line(S))?"번호 없이 쓰면 2000이 든 두 줄이 모두 바뀌어요.":"",
      r:`2,4s처럼 쓰면 2~4번째 줄에서 바꿔요. 줄 번호는 파일이 바뀌면 달라지니 조심해요.`}),
    job({n:"원본 지키기",h:"고친 것은 새 파일에 받아요",files:["menu.txt"],
      b:`<p>sed는 결과를 화면에 낼 뿐이에요. 남기려면 <b>&gt; 새 파일</b>로 받아요. <b>-i</b>는 원본을 고쳐요.</p>`,
      goal:"원본은 두고 new.txt에 담아요.",yes:"menu.txt는 그대로예요.",chips:["sed 's/2000/2200/g' menu.txt > new.txt","cat new.txt","sed 's/2000/2200/g' menu.txt > menu.txt"],
      ok:S=>/2200/.test(fileOf(S,"new.txt")||"")&&fileOf(S,"menu.txt")===SMENU,
      more:S=>[["menu.txt",lines(fileOf(S,"menu.txt")||"").length+"줄",1]],
      after:S=>fileOf(S,"menu.txt")===""?"menu.txt가 비었어요! &gt;가 먼저 비웠어요.":"",
      r:`-i는 되돌릴 수 없어요. 먼저 화면으로 봐요.`}),
    job({n:"무늬로 바꾸기",h:"정규식으로 찾아 바꿔요",files:["menu.txt"],
      b:`<p>‘옛’ 자리에 정규식을 써도 돼요. <b>[0-9]*원</b>은 ‘숫자 여러 개 + 원’이라 어떤 값이든 붙잡아요. 앞에 <b>/소금빵/</b>을 쓰면 그 줄만이에요.</p>`,
      goal:"소금빵 줄의 값만 ‘품절’로 바꿔요.",yes:"소금빵 줄만 ‘품절’이 됐어요. 무늬로 줄을 고르고, 무늬로 바꿨어요.",chips:["sed 's/[0-9]*원/품절/' menu.txt","sed '/소금빵/s/[0-9]*원/품절/' menu.txt"],
      ok:S=>out(S)===SMENU.replace("2000원","품절").trim(),
      r:`sed -E를 켜면 grep -E처럼 +나 |도 쓸 수 있어요. 앞 레슨의 정규식이 여기서도 그대로 통해요.`})
  ]});

STREAMS._mk=mk;
return [STREAMS,REGEX,COLUMNS,SEDTR];
})();
